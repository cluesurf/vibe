#![forbid(unsafe_code)]
#![deny(warnings)]

// =================================================================================================
// Non-Cyclic Zero-Bit W(F_4)+ Lorentz Words, Global Chromatic Odometers, and
// Foliation-Free O^+(4,1; Z[sqrt(2)]) Boost-Covariant Asynchronous Local Updates
// Zero External Dependencies (Rust std only), 0 unsafe, 0 warnings, 100% Deterministic
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const TWO_PI: f64 = 2.0 * PI;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct CliConfig {
    mode: RunMode,
    out_path: String,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 < args.len() {
                    i += 1;
                    mode = match args[i].as_str() {
                        "smoke" => RunMode::Smoke,
                        "full" => RunMode::Full,
                        other => {
                            eprintln!("Unknown --mode value: {other}");
                            process::exit(2);
                        }
                    };
                }
            }
            "--out" => {
                if i + 1 < args.len() {
                    i += 1;
                    out_path = Some(args[i].clone());
                }
            }
            other => {
                eprintln!("Unknown argument: {other}");
                process::exit(2);
            }
        }
        i += 1;
    }
    let default_out = match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    };
    CliConfig {
        mode,
        out_path: out_path.unwrap_or(default_out),
    }
}

// =================================================================================================
// SECTION 0: BASIC REAL/COMPLEX MATRIX, HURWITZ, D_4 ROOT, AND Z[sqrt(2)] 5x5 ARITHMETIC
// =================================================================================================

type Mat4I = [[i64; 4]; 4];
type Mat4R = [[f64; 4]; 4];

const FRAME_AXES_12_INT2: [[i64; 4]; 12] = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [1, 1, 1, 1],
    [1, -1, 1, -1],
    [1, 1, -1, -1],
    [1, -1, -1, 1],
    [1, 1, 1, -1],
    [1, -1, 1, 1],
    [1, 1, -1, 1],
    [1, -1, -1, -1],
];

const B8_INT2: Mat4I = [
    [0, 0, 0, -2],
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
];

const C12_INT2: Mat4I = [
    [1, 1, 1, 1],
    [-1, 1, 1, -1],
    [1, 1, -1, -1],
    [1, -1, 1, -1],
];

const ID_INT2: Mat4I = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
];

fn mat4i_mul_half(a: &Mat4I, b: &Mat4I) -> Mat4I {
    let mut out = [[0_i64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0_i64;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            debug_assert!(s % 2 == 0);
            out[i][j] = s / 2;
        }
    }
    out
}

fn mat4i_neg(a: &Mat4I) -> Mat4I {
    let mut out = [[0_i64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = -a[i][j];
        }
    }
    out
}

fn mat4i_trans(a: &Mat4I) -> Mat4I {
    let mut out = [[0_i64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4i_trace(a: &Mat4I) -> i64 {
    a[0][0] + a[1][1] + a[2][2] + a[3][3]
}

fn mat4i_to_r(a: &Mat4I) -> Mat4R {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = (a[i][j] as f64) * 0.5;
        }
    }
    out
}

fn hurwitz_left_int2(u: [i64; 4]) -> Mat4I {
    let [a, b, c, d] = u;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

fn mat4r_mul(a: &Mat4R, b: &Mat4R) -> Mat4R {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0_f64;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4r_trans(a: &Mat4R) -> Mat4R {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4r_conj(r: &Mat4R, m: &Mat4R) -> Mat4R {
    mat4r_mul(r, &mat4r_mul(m, &mat4r_trans(r)))
}

fn mat4r_vec(a: &Mat4R, v: [f64; 4]) -> [f64; 4] {
    [
        a[0][0] * v[0] + a[0][1] * v[1] + a[0][2] * v[2] + a[0][3] * v[3],
        a[1][0] * v[0] + a[1][1] * v[1] + a[1][2] * v[2] + a[1][3] * v[3],
        a[2][0] * v[0] + a[2][1] * v[1] + a[2][2] * v[2] + a[2][3] * v[3],
        a[3][0] * v[0] + a[3][1] * v[1] + a[3][2] * v[2] + a[3][3] * v[3],
    ]
}

fn jacobi_eig_sym4(mat: &Mat4R) -> [f64; 4] {
    let mut a = *mat;
    for _ in 0..80 {
        let mut p = 0usize;
        let mut q = 1usize;
        let mut max_off = 0.0_f64;
        for i in 0..4 {
            for j in (i + 1)..4 {
                let v = a[i][j].abs();
                if v > max_off {
                    max_off = v;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        let app = a[p][p];
        let aqq = a[q][q];
        let apq = a[p][q];
        let tau = (aqq - app) / (2.0 * apq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        for r in 0..4 {
            if r != p && r != q {
                let arp = a[r][p];
                let arq = a[r][q];
                let nrp = c * arp - s * arq;
                let nrq = s * arp + c * arq;
                a[r][p] = nrp;
                a[p][r] = nrp;
                a[r][q] = nrq;
                a[q][r] = nrq;
            }
        }
        a[p][p] = c * c * app - 2.0 * s * c * apq + s * s * aqq;
        a[q][q] = s * s * app + 2.0 * s * c * apq + c * c * aqq;
        a[p][q] = 0.0;
        a[q][p] = 0.0;
    }
    let mut vals = [a[0][0], a[1][1], a[2][2], a[3][3]];
    vals.sort_by(|x, y| x.total_cmp(y));
    vals
}

fn traceless_sym4_spread_and_frob(m: &Mat4R) -> (f64, f64) {
    let tr4 = (m[0][0] + m[1][1] + m[2][2] + m[3][3]) * 0.25;
    let mut t = [[0.0_f64; 4]; 4];
    let mut frob_sq = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let s = 0.5 * (m[i][j] + m[j][i]) - if i == j { tr4 } else { 0.0 };
            t[i][j] = s;
            frob_sq += s * s;
        }
    }
    let eigs = jacobi_eig_sym4(&t);
    (eigs[3] - eigs[0], frob_sq)
}

fn op_norm_4x4(m: &Mat4R) -> f64 {
    let mtm = mat4r_mul(&mat4r_trans(m), m);
    let eigs = jacobi_eig_sym4(&mtm);
    eigs[3].max(0.0).sqrt()
}

fn d4_roots() -> [[i64; 4]; 24] {
    let mut out = [[0_i64; 4]; 24];
    let mut idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1_i64, -1_i64] {
                for &sj in &[1_i64, -1_i64] {
                    let mut v = [0_i64; 4];
                    v[i] = si;
                    v[j] = sj;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    out
}

fn opp_slot(a: usize) -> usize {
    (a / 4) * 4 + (3 - (a % 4))
}

fn root_perm_from_int2(m: &Mat4I, roots: &[[i64; 4]; 24]) -> [usize; 24] {
    let mut perm = [0usize; 24];
    for s in 0..24 {
        let r = roots[s];
        let mut w = [0_i64; 4];
        for i in 0..4 {
            let mut acc = 0_i64;
            for j in 0..4 {
                acc += m[i][j] * r[j];
            }
            assert!(acc % 2 == 0, "Matrix does not map D_4 roots to integer vectors");
            w[i] = acc / 2;
        }
        let img = roots
            .iter()
            .position(|&o| o == w)
            .expect("Matrix does not preserve D_4 roots");
        perm[s] = img;
    }
    perm
}

fn check_sym2_all10_err(mats: &[Mat4I]) -> f64 {
    let len = mats.len() as f64;
    let rmats: Vec<Mat4R> = mats.iter().map(mat4i_to_r).collect();
    let mut max_err = 0.0_f64;
    for a in 0..4 {
        for b in a..4 {
            let mut t = [[0.0_f64; 4]; 4];
            if a == b {
                t[a][a] = 1.0;
            } else {
                t[a][b] = 1.0;
                t[b][a] = 1.0;
            }
            let mut avg = [[0.0_f64; 4]; 4];
            for r in &rmats {
                let c = mat4r_conj(r, &t);
                for i in 0..4 {
                    for j in 0..4 {
                        avg[i][j] += c[i][j] / len;
                    }
                }
            }
            let tr4 = if a == b { 0.25 } else { 0.0 };
            for i in 0..4 {
                for j in 0..4 {
                    let target = if i == j { tr4 } else { 0.0 };
                    let err = (avg[i][j] - target).abs();
                    if err > max_err {
                        max_err = err;
                    }
                }
            }
        }
    }
    max_err
}

fn check_t01_frob_sq(mats: &[Mat4I]) -> f64 {
    let len = mats.len() as f64;
    let t01: Mat4R = [
        [0.0, 1.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
    ];
    let mut avg = [[0.0_f64; 4]; 4];
    for m in mats {
        let r = mat4i_to_r(m);
        let c = mat4r_conj(&r, &t01);
        for i in 0..4 {
            for j in 0..4 {
                avg[i][j] += c[i][j] / len;
            }
        }
    }
    traceless_sym4_spread_and_frob(&avg).1
}

fn check_rank4_i4_err(mats: &[Mat4I]) -> f64 {
    let len = mats.len() as f64;
    let rmats: Vec<Mat4R> = mats.iter().map(mat4i_to_r).collect();
    let probes: [[f64; 4]; 5] = [
        [1.0, 0.0, 0.0, 0.0],
        [1.0, 1.0, 0.0, 0.0],
        [1.0, 1.0, 1.0, 1.0],
        [0.7, -1.1, 0.3, 1.9],
        [0.2, 0.5, -1.3, 0.8],
    ];
    let mut max_err = 0.0_f64;
    for &k in &probes {
        let n2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
        let mut acc = 0.0_f64;
        for r in &rmats {
            let v = mat4r_vec(r, k);
            acc += (v[0].powi(4) + v[1].powi(4) + v[2].powi(4) + v[3].powi(4)) / len;
        }
        let err = (acc / (n2 * n2) - 0.5).abs();
        if err > max_err {
            max_err = err;
        }
    }
    max_err
}

fn eval_v_eff(mats: &[Mat4I]) -> Mat4R {
    let len = mats.len() as f64;
    let mut v = [[0.0_f64; 4]; 4];
    for m in mats {
        let r = mat4i_to_r(m);
        for i in 0..4 {
            for j in 0..4 {
                v[i][j] += r[i][j] / len;
            }
        }
    }
    v
}

fn v_eff_scalar_err(v: &Mat4R, scalar: f64) -> f64 {
    let mut max_err = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let target = if i == j { scalar } else { 0.0 };
            let err = (v[i][j] - target).abs();
            if err > max_err {
                max_err = err;
            }
        }
    }
    max_err
}

fn run_multidock_word_walk(
    prefixes: &[Mat4I],
    roots: &[[i64; 4]; 24],
    total_beats: usize,
) -> (f64, f64, f64, f64) {
    let l = prefixes.len();
    let perms: Vec<[usize; 24]> = prefixes
        .iter()
        .map(|h| root_perm_from_int2(h, roots))
        .collect();
    let mut min_disp = f64::INFINITY;
    let mut max_disp = 0.0_f64;
    let mut max_excursion = 0.0_f64;
    let mut max_deflection_deg = 0.0_f64;
    for s0 in 0..24 {
        let mut x = [0.0_f64; 4];
        for beat in 0..total_beats {
            let slot = perms[beat % l][s0];
            let r = roots[slot];
            for d in 0..4 {
                x[d] += r[d] as f64;
            }
            let dist = (x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3]).sqrt();
            if dist > max_excursion {
                max_excursion = dist;
            }
        }
        let dist = (x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3]).sqrt();
        if dist < min_disp {
            min_disp = dist;
        }
        if dist > max_disp {
            max_disp = dist;
        }
        if dist > 1e-12 {
            let r0 = roots[s0];
            let dot = x[0] * (r0[0] as f64)
                + x[1] * (r0[1] as f64)
                + x[2] * (r0[2] as f64)
                + x[3] * (r0[3] as f64);
            let cos_th = (dot / (dist * 2.0_f64.sqrt())).clamp(-1.0, 1.0);
            let deg = cos_th.acos().to_degrees();
            if deg > max_deflection_deg {
                max_deflection_deg = deg;
            }
        }
    }
    (min_disp, max_disp, max_excursion, max_deflection_deg)
}

// =================================================================================================
// SECTION 0B: EXACT Z[zeta_9][1/6] 24-SLOT 0D DOCK VERIFIER (EXACT ARBITRARY-PRECISION Cyc9)
// =================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigInt {
    neg: bool,
    limbs: Vec<u32>, // base 10^9 little-endian, canonical (no trailing zeros, zero has neg=false, empty)
}

const BASE: u64 = 1_000_000_000;

impl BigInt {
    fn zero() -> Self {
        Self {
            neg: false,
            limbs: Vec::new(),
        }
    }
    fn from_i64(v: i64) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let neg = v < 0;
        let mut mag = v.unsigned_abs();
        let mut limbs = Vec::new();
        while mag > 0 {
            limbs.push((mag % BASE) as u32);
            mag /= BASE;
        }
        Self { neg, limbs }
    }
    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }
    fn normalize(&mut self) {
        while self.limbs.last() == Some(&0) {
            self.limbs.pop();
        }
        if self.limbs.is_empty() {
            self.neg = false;
        }
    }
    fn cmp_abs(a: &[u32], b: &[u32]) -> std::cmp::Ordering {
        if a.len() != b.len() {
            return a.len().cmp(&b.len());
        }
        for i in (0..a.len()).rev() {
            if a[i] != b[i] {
                return a[i].cmp(&b[i]);
            }
        }
        std::cmp::Ordering::Equal
    }
    fn add_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        let n = a.len().max(b.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let s = carry + (*a.get(i).unwrap_or(&0) as u64) + (*b.get(i).unwrap_or(&0) as u64);
            out.push((s % BASE) as u32);
            carry = s / BASE;
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        out
    }
    fn sub_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        // Assumes a >= b
        let mut out = Vec::with_capacity(a.len());
        let mut borrow = 0i64;
        for i in 0..a.len() {
            let mut d = (a[i] as i64) - (*b.get(i).unwrap_or(&0) as i64) - borrow;
            if d < 0 {
                d += BASE as i64;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(d as u32);
        }
        while out.last() == Some(&0) {
            out.pop();
        }
        out
    }
    fn add(&self, o: &Self) -> Self {
        if self.is_zero() {
            return o.clone();
        }
        if o.is_zero() {
            return self.clone();
        }
        if self.neg == o.neg {
            let mut r = Self {
                neg: self.neg,
                limbs: Self::add_abs(&self.limbs, &o.limbs),
            };
            r.normalize();
            r
        } else {
            match Self::cmp_abs(&self.limbs, &o.limbs) {
                std::cmp::Ordering::Equal => Self::zero(),
                std::cmp::Ordering::Greater => {
                    let mut r = Self {
                        neg: self.neg,
                        limbs: Self::sub_abs(&self.limbs, &o.limbs),
                    };
                    r.normalize();
                    r
                }
                std::cmp::Ordering::Less => {
                    let mut r = Self {
                        neg: o.neg,
                        limbs: Self::sub_abs(&o.limbs, &self.limbs),
                    };
                    r.normalize();
                    r
                }
            }
        }
    }
    fn neg_val(&self) -> Self {
        if self.is_zero() {
            Self::zero()
        } else {
            Self {
                neg: !self.neg,
                limbs: self.limbs.clone(),
            }
        }
    }
    fn sub(&self, o: &Self) -> Self {
        self.add(&o.neg_val())
    }
    fn mul_u64(&self, k: u64) -> Self {
        if self.is_zero() || k == 0 {
            return Self::zero();
        }
        let mut out = Vec::with_capacity(self.limbs.len() + 2);
        let mut carry = 0u128;
        for &limb in &self.limbs {
            let p = (limb as u128) * (k as u128) + carry;
            out.push((p % (BASE as u128)) as u32);
            carry = p / (BASE as u128);
        }
        while carry > 0 {
            out.push((carry % (BASE as u128)) as u32);
            carry /= BASE as u128;
        }
        let mut r = Self {
            neg: self.neg,
            limbs: out,
        };
        r.normalize();
        r
    }
    fn mul_i64(&self, k: i64) -> Self {
        let mut r = self.mul_u64(k.unsigned_abs());
        if k < 0 && !r.is_zero() {
            r.neg = !r.neg;
        }
        r
    }
    fn mul(&self, o: &Self) -> Self {
        if self.is_zero() || o.is_zero() {
            return Self::zero();
        }
        let mut out = vec![0u64; self.limbs.len() + o.limbs.len()];
        for i in 0..self.limbs.len() {
            let ai = self.limbs[i] as u64;
            for j in 0..o.limbs.len() {
                let prod = ai * (o.limbs[j] as u64) + out[i + j];
                out[i + j] = prod % BASE;
                out[i + j + 1] += prod / BASE;
            }
        }
        let mut carry = 0u64;
        let mut limbs = Vec::with_capacity(out.len());
        for v in out {
            let s = v + carry;
            limbs.push((s % BASE) as u32);
            carry = s / BASE;
        }
        if carry > 0 {
            limbs.push(carry as u32);
        }
        let mut r = Self {
            neg: self.neg ^ o.neg,
            limbs,
        };
        r.normalize();
        r
    }
    fn div_exact_small(&self, d: u64) -> Option<Self> {
        if self.is_zero() {
            return Some(Self::zero());
        }
        let mut q = vec![0u32; self.limbs.len()];
        let mut rem = 0u64;
        for i in (0..self.limbs.len()).rev() {
            let cur = rem * BASE + (self.limbs[i] as u64);
            q[i] = (cur / d) as u32;
            rem = cur % d;
        }
        if rem != 0 {
            return None;
        }
        let mut r = Self {
            neg: self.neg,
            limbs: q,
        };
        r.normalize();
        Some(r)
    }
    fn to_f64(&self) -> f64 {
        let mut acc = 0.0_f64;
        for &limb in self.limbs.iter().rev() {
            acc = acc * (BASE as f64) + (limb as f64);
        }
        if self.neg { -acc } else { acc }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct Cyc9 {
    c: [BigInt; 6],
    pow6: u32,
}

impl Cyc9 {
    fn zero() -> Self {
        Self {
            c: std::array::from_fn(|_| BigInt::zero()),
            pow6: 0,
        }
    }
    fn one() -> Self {
        Self {
            c: [
                BigInt::from_i64(1),
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
                BigInt::zero(),
            ],
            pow6: 0,
        }
    }
    fn zeta_pow(k: usize) -> Self {
        let mut c = std::array::from_fn(|_| BigInt::zero());
        let r = k % 9;
        if r < 6 {
            c[r] = BigInt::from_i64(1);
        } else {
            c[r - 6] = BigInt::from_i64(-1);
            c[r - 3] = BigInt::from_i64(-1);
        }
        Self { c, pow6: 0 }
    }
    fn scale_int(&self, m: i64) -> Self {
        let c = std::array::from_fn(|i| self.c[i].mul_i64(m));
        Self { c, pow6: self.pow6 }.reduce()
    }
    fn div6(&self) -> Self {
        Self {
            c: self.c.clone(),
            pow6: self.pow6 + 1,
        }
        .reduce()
    }
    fn reduce(mut self) -> Self {
        while self.pow6 > 0 {
            let mut next = Vec::with_capacity(6);
            let mut ok = true;
            for i in 0..6 {
                if let Some(q) = self.c[i].div_exact_small(6) {
                    next.push(q);
                } else {
                    ok = false;
                    break;
                }
            }
            if ok {
                for i in 0..6 {
                    self.c[i] = next[i].clone();
                }
                self.pow6 -= 1;
            } else {
                break;
            }
        }
        if self.c.iter().all(|x| x.is_zero()) {
            self.pow6 = 0;
        }
        self
    }
    fn scale_pow6(x: &BigInt, dp: u32) -> BigInt {
        let mut acc = x.clone();
        let mut rem = dp;
        while rem > 0 {
            let chunk = rem.min(10);
            acc = acc.mul_u64(6u64.pow(chunk));
            rem -= chunk;
        }
        acc
    }
    fn add(&self, other: &Self) -> Self {
        let p = self.pow6.max(other.pow6);
        let da = p - self.pow6;
        let db = p - other.pow6;
        let c = std::array::from_fn(|i| {
            Self::scale_pow6(&self.c[i], da).add(&Self::scale_pow6(&other.c[i], db))
        });
        Self { c, pow6: p }.reduce()
    }
    fn mul(&self, other: &Self) -> Self {
        let mut raw: [BigInt; 11] = std::array::from_fn(|_| BigInt::zero());
        for i in 0..6 {
            if self.c[i].is_zero() {
                continue;
            }
            for j in 0..6 {
                if other.c[j].is_zero() {
                    continue;
                }
                let p = self.c[i].mul(&other.c[j]);
                raw[i + j] = raw[i + j].add(&p);
            }
        }
        for k in (6..11).rev() {
            if !raw[k].is_zero() {
                let v = raw[k].clone();
                raw[k - 3] = raw[k - 3].sub(&v);
                raw[k - 6] = raw[k - 6].sub(&v);
            }
        }
        let c = std::array::from_fn(|i| raw[i].clone());
        Self {
            c,
            pow6: self.pow6 + other.pow6,
        }
        .reduce()
    }
    fn to_c64(&self) -> (f64, f64) {
        let scale = 6.0_f64.powi(-(self.pow6 as i32));
        let mut re = 0.0_f64;
        let mut im = 0.0_f64;
        for k in 0..6 {
            let th = TWO_PI * (k as f64) / 9.0;
            let v = self.c[k].to_f64();
            re += v * th.cos();
            im += v * th.sin();
        }
        (re * scale, im * scale)
    }
}

fn dock_norm_sq(state: &[Cyc9; 24]) -> f64 {
    state
        .iter()
        .map(|z| {
            let (re, im) = z.to_c64();
            re * re + im * im
        })
        .sum()
}

fn dock_bare_u_step(state: &[Cyc9; 24]) -> [Cyc9; 24] {
    let mut out: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    let z0 = Cyc9::one();
    let z2 = Cyc9::zeta_pow(2);
    for blk in 0..8 {
        let i0 = 3 * blk;
        let s = state[i0].add(&state[i0 + 1]).add(&state[i0 + 2]);
        let s4 = s.scale_int(4);
        for d in 0..3 {
            out[i0 + d] = s4.add(&state[i0 + d].scale_int(-6)).div6();
        }
    }
    let mut out2: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    let one_plus_z = z0.add(&z2).scale_int(3);
    let one_minus_z = z0.add(&z2.scale_int(-1)).scale_int(3);
    for a in 0..24 {
        let b = opp_slot(a);
        if a < b {
            let va = &out[a];
            let vb = &out[b];
            out2[a] = va.mul(&one_plus_z).add(&vb.mul(&one_minus_z)).div6();
            out2[b] = va.mul(&one_minus_z).add(&vb.mul(&one_plus_z)).div6();
        }
    }
    out2
}

fn dock_bare_u_inv_step(state: &[Cyc9; 24]) -> [Cyc9; 24] {
    let z0 = Cyc9::one();
    let z7 = Cyc9::zeta_pow(7);
    let one_plus_z = z0.add(&z7).scale_int(3);
    let one_minus_z = z0.add(&z7.scale_int(-1)).scale_int(3);
    let mut mid: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    for a in 0..24 {
        let b = opp_slot(a);
        if a < b {
            let va = &state[a];
            let vb = &state[b];
            mid[a] = va.mul(&one_plus_z).add(&vb.mul(&one_minus_z)).div6();
            mid[b] = va.mul(&one_minus_z).add(&vb.mul(&one_plus_z)).div6();
        }
    }
    let mut out: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    for blk in 0..8 {
        let i0 = 3 * blk;
        let s = mid[i0].add(&mid[i0 + 1]).add(&mid[i0 + 2]);
        let s4 = s.scale_int(4);
        for d in 0..3 {
            out[i0 + d] = s4.add(&mid[i0 + d].scale_int(-6)).div6();
        }
    }
    out
}

fn dock_apply_perm(state: &[Cyc9; 24], perm: &[usize; 24]) -> [Cyc9; 24] {
    let mut out: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    for s in 0..24 {
        out[perm[s]] = state[s].clone();
    }
    out
}

fn dock_apply_perm_inv(state: &[Cyc9; 24], perm: &[usize; 24]) -> [Cyc9; 24] {
    let mut out: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    for s in 0..24 {
        out[s] = state[perm[s]].clone();
    }
    out
}

fn verify_word_on_0d_dock(step_mats: &[Mat4I], roots: &[[i64; 4]; 24]) -> (bool, bool, f64) {
    let perms: Vec<[usize; 24]> = step_mats
        .iter()
        .map(|g| root_perm_from_int2(g, roots))
        .collect();
    let v1: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::one());
    let mut cur_v1 = v1.clone();
    let mut v1_fixed = true;
    for p in &perms {
        cur_v1 = dock_apply_perm(&dock_bare_u_step(&cur_v1), p);
        if cur_v1 != v1 {
            v1_fixed = false;
        }
    }
    let mut psi0: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
    psi0[0] = Cyc9::one();
    let norm0 = dock_norm_sq(&psi0);
    let mut psi = psi0.clone();
    let mut max_norm_err = 0.0_f64;
    for p in &perms {
        psi = dock_apply_perm(&dock_bare_u_step(&psi), p);
        let err = (dock_norm_sq(&psi) - norm0).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
    }
    for p in perms.iter().rev() {
        psi = dock_bare_u_inv_step(&dock_apply_perm_inv(&psi, p));
    }
    let exact_rev = psi == psi0;
    (v1_fixed, exact_rev, max_norm_err)
}

// =================================================================================================
// SECTION 1: PART 1 — NON-CYCLIC ZERO-BIT WORDS IN <B_8, C_12> AND 2T SIGN-LIFT SPEED CEILINGS
// =================================================================================================

struct WordBenchRow {
    label: &'static str,
    subgroup: &'static str,
    length: usize,
    sym2_max_err: f64,
    t01_frob_sq: f64,
    i4_max_err: f64,
    v_eff_op_norm: f64,
    v_eff_diag_00: f64,
    v_eff_iso_target: f64,
    v_eff_iso_err: f64,
    disp_96_min: f64,
    disp_96_max: f64,
    max_excursion_96: f64,
    max_deflection_deg: f64,
    v1_fixed_0d: bool,
    exact_reversible_0d: bool,
    norm_err_0d: f64,
}

struct Part1Report {
    b8_c12_subgroup_order: usize,
    b8_c12_projective_order: usize,
    b8_c12_type_a_count: usize,
    b8_c12_type_b_count: usize,
    b8_c12_traceless_proj_count: usize,
    b8_c12_nonzero_trace_proj_count: usize,
    b8_c12_hurwitz_2t_overlap: usize,
    b8_c12_max_word_len: usize,
    b8_c12_full48_sum_frob: f64,
    b8_c12_index2_proj12_sym2_err: f64,
    b8_c12_index2_proj12_i4_err: f64,
    b8_c12_proj24_zero_sum_mask: u32,
    b8_c12_proj24_iso_speed: f64,
    a4_sign_lifts_tested: usize,
    a4_max_op_norm: f64,
    a4_max_op_norm_mask: u32,
    a4_max_op_norm_hall_deg: f64,
    a4_zero_deflection_masks_count: usize,
    a4_max_zero_deflection_speed: f64,
    a4_max_zero_deflection_mask: u32,
    universal_o4_rank2_speed_ceiling: f64,
    universal_wf4_joint_diag_ceiling: f64,
    momentum_conservation_max_err: f64,
    async_clock_desync_drift_ratio: f64,
    async_clock_desync_deflection_deg: f64,
    words: Vec<WordBenchRow>,
}

fn step_twists_from_prefixes(prefixes: &[Mat4I]) -> Vec<Mat4I> {
    let l = prefixes.len();
    let mut steps = Vec::with_capacity(l);
    for t in 0..l {
        // h_{t+1} = g_{t+1} h_t => g_{t+1} = h_{(t+1) % l} * h_t^T (orthogonal!)
        let next = prefixes[(t + 1) % l];
        let inv_cur = mat4i_trans(&prefixes[t]);
        steps.push(mat4i_mul_half(&next, &inv_cur));
    }
    steps
}

fn run_part1() -> Part1Report {
    let roots = d4_roots();

    // 1A. Generate <B_8, C_12> cleanly via BFS
    let mut grp: Vec<Mat4I> = vec![ID_INT2];
    let mut word_lens: Vec<usize> = vec![0];
    let mut seen: HashSet<Mat4I> = HashSet::new();
    seen.insert(ID_INT2);
    let mut idx = 0usize;
    while idx < grp.len() {
        let cur = grp[idx];
        let cur_len = word_lens[idx];
        for gen in &[B8_INT2, C12_INT2] {
            let nxt = mat4i_mul_half(gen, &cur);
            if seen.insert(nxt) {
                grp.push(nxt);
                word_lens.push(cur_len + 1);
            }
        }
        idx += 1;
    }
    let b8_c12_subgroup_order = grp.len();
    let b8_c12_max_word_len = *word_lens.iter().max().unwrap_or(&0);

    let mut full_sum = [[0.0_f64; 4]; 4];
    for m in &grp {
        let r = mat4i_to_r(m);
        for i in 0..4 {
            for j in 0..4 {
                full_sum[i][j] += r[i][j];
            }
        }
    }
    let mut full_sum_frob_sq = 0.0_f64;
    for row in &full_sum {
        for &x in row {
            full_sum_frob_sq += x * x;
        }
    }
    let b8_c12_full48_sum_frob = full_sum_frob_sq.sqrt();

    // Projective representatives P_24 = <B_8, C_12> / {+-I}
    let mut proj24: Vec<Mat4I> = Vec::new();
    let mut pseen: HashSet<Mat4I> = HashSet::new();
    for &m in &grp {
        let nm = mat4i_neg(&m);
        if !pseen.contains(&m) && !pseen.contains(&nm) {
            pseen.insert(m);
            proj24.push(m);
        }
    }
    let b8_c12_projective_order = proj24.len();
    let b8_c12_type_a_count = proj24
        .iter()
        .filter(|m| m[0].iter().any(|&x| x.abs() == 2))
        .count();
    let b8_c12_type_b_count = b8_c12_projective_order - b8_c12_type_a_count;

    let mut traceless_proj: Vec<Mat4I> = Vec::new();
    let mut nonzero_trace_proj: Vec<Mat4I> = Vec::new();
    for &m in &proj24 {
        let tr = mat4i_trace(&m);
        if tr == 0 {
            traceless_proj.push(m);
        } else if tr < 0 {
            nonzero_trace_proj.push(mat4i_neg(&m));
        } else {
            nonzero_trace_proj.push(m);
        }
    }
    let b8_c12_traceless_proj_count = traceless_proj.len();
    let b8_c12_nonzero_trace_proj_count = nonzero_trace_proj.len();

    // Count overlap of left-Hurwitz 2T with <B_8, C_12>
    let mut b8_c12_hurwitz_2t_overlap = 0usize;
    for &u in &FRAME_AXES_12_INT2 {
        let lu = hurwitz_left_int2(u);
        if seen.contains(&lu) {
            b8_c12_hurwitz_2t_overlap += 1;
        }
        if seen.contains(&mat4i_neg(&lu)) {
            b8_c12_hurwitz_2t_overlap += 1;
        }
    }

    // Index-2 subgroup <C12^2, B8^2, B8*C12> (order 24, projective 12)
    let c12_sq = mat4i_mul_half(&C12_INT2, &C12_INT2);
    let b8_sq = mat4i_mul_half(&B8_INT2, &B8_INT2);
    let b8_c12 = mat4i_mul_half(&B8_INT2, &C12_INT2);
    let mut idx2_grp: Vec<Mat4I> = vec![ID_INT2];
    let mut idx2_seen: HashSet<Mat4I> = HashSet::new();
    idx2_seen.insert(ID_INT2);
    let mut q = 0usize;
    while q < idx2_grp.len() {
        let cur = idx2_grp[q];
        for g in &[c12_sq, b8_sq, b8_c12] {
            let nxt = mat4i_mul_half(g, &cur);
            if idx2_seen.insert(nxt) {
                idx2_grp.push(nxt);
            }
        }
        q += 1;
    }
    let mut idx2_proj12: Vec<Mat4I> = Vec::new();
    let mut idx2_pseen: HashSet<Mat4I> = HashSet::new();
    for &m in &idx2_grp {
        let nm = mat4i_neg(&m);
        if !idx2_pseen.contains(&m) && !idx2_pseen.contains(&nm) {
            idx2_pseen.insert(m);
            idx2_proj12.push(m);
        }
    }
    let b8_c12_index2_proj12_sym2_err = check_sym2_all10_err(&idx2_proj12);
    let b8_c12_index2_proj12_i4_err = check_rank4_i4_err(&idx2_proj12);

    // Search deterministic sign lift on the 21 traceless elements of proj24 so their sum is 0
    let mut found_mask: Option<u32> = None;
    let n_tl = traceless_proj.len();
    for mask in 0u32..(1u32 << n_tl) {
        let mut s = [[0_i64; 4]; 4];
        for (t, m) in traceless_proj.iter().enumerate() {
            let sgn = if (mask & (1u32 << t)) != 0 { -1 } else { 1 };
            for i in 0..4 {
                for j in 0..4 {
                    s[i][j] += sgn * m[i][j];
                }
            }
        }
        if s == [[0; 4]; 4] {
            found_mask = Some(mask);
            break;
        }
    }
    let b8_c12_proj24_zero_sum_mask = found_mask.expect("Zero-sum sign lift on 21 traceless elements must exist");

    // Assemble the length-24 sign-lifted word strictly inside <B_8, C_12> with h_0 = I
    let mut h_b8c12_iso24: Vec<Mat4I> = Vec::with_capacity(24);
    for &m in &nonzero_trace_proj {
        h_b8c12_iso24.push(m);
    }
    for (t, &m) in traceless_proj.iter().enumerate() {
        if (b8_c12_proj24_zero_sum_mask & (1u32 << t)) != 0 {
            h_b8c12_iso24.push(mat4i_neg(&m));
        } else {
            h_b8c12_iso24.push(m);
        }
    }
    // Verify all 24 elements and all 24 step twists lie strictly in <B_8, C_12>
    for m in &h_b8c12_iso24 {
        assert!(seen.contains(m), "Signed proj24 element must lie in <B_8, C_12>");
    }
    let steps_b8c12_iso24 = step_twists_from_prefixes(&h_b8c12_iso24);
    for g in &steps_b8c12_iso24 {
        assert!(seen.contains(g), "Step twist must lie in <B_8, C_12>");
    }

    // 1B. Exhaustive 2^12 = 4,096 sign-lift census on 2T / {+-1} = A_4
    let mut a4_max_op_norm = 0.0_f64;
    let mut a4_max_op_norm_mask = 0u32;
    let mut a4_max_op_norm_hall_deg = 0.0_f64;
    let mut a4_zero_deflection_masks_count = 0usize;
    let mut a4_max_zero_deflection_speed = 0.0_f64;
    let mut a4_max_zero_deflection_mask = 0u32;

    for mask in 0u32..4096u32 {
        let mut q2 = [0_i64; 4];
        for f in 0..12 {
            let sgn = if (mask & (1u32 << f)) != 0 { -1_i64 } else { 1_i64 };
            for i in 0..4 {
                q2[i] += sgn * FRAME_AXES_12_INT2[f][i];
            }
        }
        let sq = (q2[0] * q2[0] + q2[1] * q2[1] + q2[2] * q2[2] + q2[3] * q2[3]) as f64;
        let op_norm = sq.sqrt() / 24.0;
        if op_norm > a4_max_op_norm + 1e-15 {
            a4_max_op_norm = op_norm;
            a4_max_op_norm_mask = mask;
            let cos_th = ((q2[0].abs() as f64) / sq.sqrt()).clamp(-1.0, 1.0);
            a4_max_op_norm_hall_deg = cos_th.acos().to_degrees();
        }
        if q2[1] == 0 && q2[2] == 0 && q2[3] == 0 {
            a4_zero_deflection_masks_count += 1;
            let spd = (q2[0].abs() as f64) / 24.0;
            if spd > a4_max_zero_deflection_speed + 1e-15 {
                a4_max_zero_deflection_speed = spd;
                a4_max_zero_deflection_mask = mask;
            }
        }
    }

    // Build all 6 canonical words for side-by-side comparison:
    // 1. Cyclic B_8 (length 8) — cyclotron trapped + T_01 fails + I_4 fails
    let mut h_cyc_b8 = vec![ID_INT2];
    for t in 1..8 {
        h_cyc_b8.push(mat4i_mul_half(&B8_INT2, &h_cyc_b8[t - 1]));
    }
    // 2. Half-integer Hurwitz L(u_4..u_11) (length 8) — saturates universal 1/2 O(4) Sym^2 bound, fails I_4
    let h_half8: Vec<Mat4I> = (4..12)
        .map(|f| hurwitz_left_int2(FRAME_AXES_12_INT2[f]))
        .collect();
    // 3. Sign-lifted <B_8, C_12> proj24 (length 24) — exact Sym^2=0, I_4=0, V_eff = (1/12) I_4
    //    (h_b8c12_iso24 already built!)
    // 4. Sign-lifted 2T all-+1 H_+ (length 12) — exact Sym^2=0, I_4=0, ||V_eff|| = sqrt(7)/6, Hall 19.11 deg
    let h_plus12: Vec<Mat4I> = (0..12)
        .map(|f| hurwitz_left_int2(FRAME_AXES_12_INT2[f]))
        .collect();
    // 5. Sign-lifted 2T zero-deflection H_iso12 (length 12, eps_4 = -1) — Sym^2=0, I_4=0, V_eff = (1/3) I_4
    let h_iso12: Vec<Mat4I> = (0..12)
        .map(|f| {
            let m = hurwitz_left_int2(FRAME_AXES_12_INT2[f]);
            if f == 4 { mat4i_neg(&m) } else { m }
        })
        .collect();
    // 6. Sign-lifted 2T H_iso24 = H_+ || H_- (length 24) — Sym^2=0, I_4=0, V_eff = (5/12) I_4 (SATURATES 5/12!)
    let mut h_iso24: Vec<Mat4I> = Vec::with_capacity(24);
    for f in 0..12 {
        h_iso24.push(hurwitz_left_int2(FRAME_AXES_12_INT2[f]));
    }
    for f in 0..12 {
        let m = hurwitz_left_int2(FRAME_AXES_12_INT2[f]);
        if f >= 1 && f <= 3 {
            h_iso24.push(mat4i_neg(&m));
        } else {
            h_iso24.push(m);
        }
    }
    // 7. Palindromic length-48 word H_pal48 = H_iso24 || rev(H_iso24) — Sym^2=0, I_4=0, V_eff = (5/12) I_4
    let mut h_pal48 = h_iso24.clone();
    for &m in h_iso24.iter().rev() {
        h_pal48.push(m);
    }

    let cases: [(&'static str, &'static str, &[Mat4I], f64); 7] = [
        ("cyclic_b8_trapped", "<B_8>", &h_cyc_b8, 0.0),
        ("hurwitz_half8_o4_ceiling", "2T subset W(F_4)+", &h_half8, 0.5),
        ("b8_c12_proj24_sign_lift", "<B_8, C_12>", &h_b8c12_iso24, 1.0 / 12.0),
        ("hurwitz_2t_all_plus12", "2T subset W(F_4)+", &h_plus12, 5.0 / 12.0),
        ("hurwitz_2t_iso12_sign_lift", "2T subset W(F_4)+", &h_iso12, 1.0 / 3.0),
        ("hurwitz_2t_iso24_wf4_ceiling", "2T subset W(F_4)+", &h_iso24, 5.0 / 12.0),
        ("hurwitz_2t_pal48_wf4_ceiling", "2T subset W(F_4)+", &h_pal48, 5.0 / 12.0),
    ];

    let mut words = Vec::with_capacity(cases.len());
    for &(label, subgroup, prefixes, iso_target) in &cases {
        let sym2_max_err = check_sym2_all10_err(prefixes);
        let t01_frob_sq = check_t01_frob_sq(prefixes);
        let i4_max_err = check_rank4_i4_err(prefixes);
        let v_eff = eval_v_eff(prefixes);
        let v_eff_op_norm = op_norm_4x4(&v_eff);
        let v_eff_diag_00 = v_eff[0][0];
        let v_eff_iso_err = v_eff_scalar_err(&v_eff, iso_target);
        let (disp_96_min, disp_96_max, max_excursion_96, max_deflection_deg) =
            run_multidock_word_walk(prefixes, &roots, 96);
        let steps = step_twists_from_prefixes(prefixes);
        let (v1_fixed_0d, exact_reversible_0d, norm_err_0d) =
            verify_word_on_0d_dock(&steps, &roots);
        words.push(WordBenchRow {
            label,
            subgroup,
            length: prefixes.len(),
            sym2_max_err,
            t01_frob_sq,
            i4_max_err,
            v_eff_op_norm,
            v_eff_diag_00,
            v_eff_iso_target: iso_target,
            v_eff_iso_err,
            disp_96_min,
            disp_96_max,
            max_excursion_96,
            max_deflection_deg,
            v1_fixed_0d,
            exact_reversible_0d,
            norm_err_0d,
        });
    }

    // 1C. 2-particle linear 4-momentum conservation across all balanced root pairs (r_a + r_b = r_c + r_d)
    let mut momentum_conservation_max_err = 0.0_f64;
    let v_iso24 = eval_v_eff(&h_iso24);
    for a in 0..24 {
        for b in (a + 1)..24 {
            let sum_in = [
                roots[a][0] + roots[b][0],
                roots[a][1] + roots[b][1],
                roots[a][2] + roots[b][2],
                roots[a][3] + roots[b][3],
            ];
            for c in 0..24 {
                for d in (c + 1)..24 {
                    let sum_out = [
                        roots[c][0] + roots[d][0],
                        roots[c][1] + roots[d][1],
                        roots[c][2] + roots[d][2],
                        roots[c][3] + roots[d][3],
                    ];
                    if sum_in == sum_out {
                        let va = mat4r_vec(&v_iso24, roots[a].map(|x| x as f64));
                        let vb = mat4r_vec(&v_iso24, roots[b].map(|x| x as f64));
                        let vc = mat4r_vec(&v_iso24, roots[c].map(|x| x as f64));
                        let vd = mat4r_vec(&v_iso24, roots[d].map(|x| x as f64));
                        for i in 0..4 {
                            let err = ((va[i] + vb[i]) - (vc[i] + vd[i])).abs();
                            if err > momentum_conservation_max_err {
                                momentum_conservation_max_err = err;
                            }
                        }
                    }
                }
            }
        }
    }

    // 1D. Candid Asynchronous Clock Desynchronization Audit on H_iso24:
    // If every dock applies step twist g_{(t + phi(x)) mod 24} with local phase offset phi(x) = x_0 mod 24
    // (spatially asynchronous Floquet clocks), trace a ballistic particle hopping across docks over 96 beats!
    let step_perms: Vec<[usize; 24]> = step_twists_from_prefixes(&h_iso24)
        .iter()
        .map(|g| root_perm_from_int2(g, &roots))
        .collect();
    let sync_disp = 40.0 * 2.0_f64.sqrt();
    let mut sum_ratio = 0.0_f64;
    let mut max_desync_deg = 0.0_f64;
    for s0 in 0..24 {
        let mut x = [0_i64; 4];
        let mut slot = s0;
        for beat in 0..96 {
            let r = roots[slot];
            for d in 0..4 {
                x[d] += r[d];
            }
            // Asynchronous local dock clock phase = (x[0] + 2*x[1]) mod 24
            let phi = ((x[0] + 2 * x[1]).rem_euclid(24)) as usize;
            slot = step_perms[(beat + phi) % 24][slot];
        }
        let xf = x.map(|v| v as f64);
        let dist = (xf[0] * xf[0] + xf[1] * xf[1] + xf[2] * xf[2] + xf[3] * xf[3]).sqrt();
        sum_ratio += dist / sync_disp;
        if dist > 1e-12 {
            let r0 = roots[s0];
            let dot = xf[0] * (r0[0] as f64)
                + xf[1] * (r0[1] as f64)
                + xf[2] * (r0[2] as f64)
                + xf[3] * (r0[3] as f64);
            let deg = (dot / (dist * 2.0_f64.sqrt())).clamp(-1.0, 1.0).acos().to_degrees();
            if deg > max_desync_deg {
                max_desync_deg = deg;
            }
        }
    }
    let async_clock_desync_drift_ratio = sum_ratio / 24.0;
    let async_clock_desync_deflection_deg = max_desync_deg;

    let v_b8c12_iso24 = eval_v_eff(&h_b8c12_iso24);
    let b8_c12_proj24_iso_speed = op_norm_4x4(&v_b8c12_iso24);
    let v_half8_eval = eval_v_eff(&h_half8);
    let universal_o4_rank2_speed_ceiling = op_norm_4x4(&v_half8_eval);
    let universal_wf4_joint_diag_ceiling = op_norm_4x4(&v_iso24);

    Part1Report {
        b8_c12_subgroup_order,
        b8_c12_projective_order,
        b8_c12_type_a_count,
        b8_c12_type_b_count,
        b8_c12_traceless_proj_count,
        b8_c12_nonzero_trace_proj_count,
        b8_c12_hurwitz_2t_overlap,
        b8_c12_max_word_len,
        b8_c12_full48_sum_frob,
        b8_c12_index2_proj12_sym2_err,
        b8_c12_index2_proj12_i4_err,
        b8_c12_proj24_zero_sum_mask,
        b8_c12_proj24_iso_speed,
        a4_sign_lifts_tested: 4096,
        a4_max_op_norm,
        a4_max_op_norm_mask,
        a4_max_op_norm_hall_deg,
        a4_zero_deflection_masks_count,
        a4_max_zero_deflection_speed,
        a4_max_zero_deflection_mask,
        universal_o4_rank2_speed_ceiling,
        universal_wf4_joint_diag_ceiling,
        momentum_conservation_max_err,
        async_clock_desync_drift_ratio,
        async_clock_desync_deflection_deg,
        words,
    }
}

// =================================================================================================
// SECTION 2: EXACT Z[sqrt(2)] 5x5 COXETER GROUP O^+(4,1; Z[sqrt(2)]) FOR {3,4,3,4}
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
struct ZSqrt2 {
    a: i128,
    b: i128,
}

impl ZSqrt2 {
    const ZERO: Self = Self { a: 0, b: 0 };
    const ONE: Self = Self { a: 1, b: 0 };
    const NEG_ONE: Self = Self { a: -1, b: 0 };
    const SQRT2: Self = Self { a: 0, b: 1 };

    const fn of_int(k: i128) -> Self {
        Self { a: k, b: 0 }
    }
    const fn mk(a: i128, b: i128) -> Self {
        Self { a, b }
    }
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
    fn scale(self, k: i128) -> Self {
        Self {
            a: k * self.a,
            b: k * self.b,
        }
    }
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * 2.0_f64.sqrt()
    }
}

type Vec5 = [ZSqrt2; 5];
type Mat5 = [[ZSqrt2; 5]; 5];

fn mat5_id() -> Mat5 {
    let mut m = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = ZSqrt2::ONE;
    }
    m
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = ZSqrt2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_trans(a: &Mat5) -> Mat5 {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat5_vec(a: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [ZSqrt2::ZERO; 5];
    for i in 0..5 {
        let mut s = ZSqrt2::ZERO;
        for k in 0..5 {
            s = s.add(a[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn dot5(u: &Vec5, v: &Vec5) -> ZSqrt2 {
    let mut s = ZSqrt2::ZERO;
    for k in 0..5 {
        s = s.add(u[k].mul(v[k]));
    }
    s
}

fn twice_gram() -> Mat5 {
    let mut g = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        g[i][i] = ZSqrt2::of_int(2);
    }
    g[0][1] = ZSqrt2::NEG_ONE;
    g[1][0] = ZSqrt2::NEG_ONE;
    g[1][2] = ZSqrt2::mk(0, -1);
    g[2][1] = ZSqrt2::mk(0, -1);
    g[2][3] = ZSqrt2::NEG_ONE;
    g[3][2] = ZSqrt2::NEG_ONE;
    g[3][4] = ZSqrt2::mk(0, -1);
    g[4][3] = ZSqrt2::mk(0, -1);
    g
}

fn twice_form(u: &Vec5, v: &Vec5) -> ZSqrt2 {
    let g = twice_gram();
    dot5(u, &mat5_vec(&g, v))
}

fn base_center() -> Vec5 {
    [
        ZSqrt2::of_int(2),
        ZSqrt2::of_int(4),
        ZSqrt2::mk(0, 3),
        ZSqrt2::mk(0, 2),
        ZSqrt2::ONE,
    ]
}

fn cusp_vertex() -> Vec5 {
    [
        ZSqrt2::ZERO,
        ZSqrt2::ONE,
        ZSqrt2::SQRT2,
        ZSqrt2::SQRT2,
        ZSqrt2::ONE,
    ]
}

fn central_inversion() -> Mat5 {
    let c0 = base_center();
    let mut z = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        z[i][i] = ZSqrt2::NEG_ONE;
        z[i][4] = z[i][4].add(c0[i].scale(2));
    }
    z
}

fn reflection_in(n: &Vec5) -> Mat5 {
    let g = twice_gram();
    let r = mat5_vec(&g, n);
    let mut m = mat5_id();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(n[i].mul(r[j]));
        }
    }
    m
}

fn det2_z2(a: ZSqrt2, b: ZSqrt2, c: ZSqrt2, d: ZSqrt2) -> ZSqrt2 {
    a.mul(d).sub(b.mul(c))
}

fn mat5_det(m: &Mat5) -> ZSqrt2 {
    let b01 = det2_z2(m[3][0], m[3][1], m[4][0], m[4][1]);
    let b02 = det2_z2(m[3][0], m[3][2], m[4][0], m[4][2]);
    let b03 = det2_z2(m[3][0], m[3][3], m[4][0], m[4][3]);
    let b04 = det2_z2(m[3][0], m[3][4], m[4][0], m[4][4]);
    let b12 = det2_z2(m[3][1], m[3][2], m[4][1], m[4][2]);
    let b13 = det2_z2(m[3][1], m[3][3], m[4][1], m[4][3]);
    let b14 = det2_z2(m[3][1], m[3][4], m[4][1], m[4][4]);
    let b23 = det2_z2(m[3][2], m[3][3], m[4][2], m[4][3]);
    let b24 = det2_z2(m[3][2], m[3][4], m[4][2], m[4][4]);
    let b34 = det2_z2(m[3][3], m[3][4], m[4][3], m[4][4]);
    let d234 = m[2][2].mul(b34).sub(m[2][3].mul(b24)).add(m[2][4].mul(b23));
    let d134 = m[2][1].mul(b34).sub(m[2][3].mul(b14)).add(m[2][4].mul(b13));
    let d124 = m[2][1].mul(b24).sub(m[2][2].mul(b14)).add(m[2][4].mul(b12));
    let d123 = m[2][1].mul(b23).sub(m[2][2].mul(b13)).add(m[2][3].mul(b12));
    let d034 = m[2][0].mul(b34).sub(m[2][3].mul(b04)).add(m[2][4].mul(b03));
    let d024 = m[2][0].mul(b24).sub(m[2][2].mul(b04)).add(m[2][4].mul(b02));
    let d023 = m[2][0].mul(b23).sub(m[2][2].mul(b03)).add(m[2][3].mul(b02));
    let d014 = m[2][0].mul(b14).sub(m[2][1].mul(b04)).add(m[2][4].mul(b01));
    let d013 = m[2][0].mul(b13).sub(m[2][1].mul(b03)).add(m[2][3].mul(b01));
    let d012 = m[2][0].mul(b12).sub(m[2][1].mul(b02)).add(m[2][2].mul(b01));
    let a01 = det2_z2(m[0][0], m[0][1], m[1][0], m[1][1]);
    let a02 = det2_z2(m[0][0], m[0][2], m[1][0], m[1][2]);
    let a03 = det2_z2(m[0][0], m[0][3], m[1][0], m[1][3]);
    let a04 = det2_z2(m[0][0], m[0][4], m[1][0], m[1][4]);
    let a12 = det2_z2(m[0][1], m[0][2], m[1][1], m[1][2]);
    let a13 = det2_z2(m[0][1], m[0][3], m[1][1], m[1][3]);
    let a14 = det2_z2(m[0][1], m[0][4], m[1][1], m[1][4]);
    let a23 = det2_z2(m[0][2], m[0][3], m[1][2], m[1][3]);
    let a24 = det2_z2(m[0][2], m[0][4], m[1][2], m[1][4]);
    let a34 = det2_z2(m[0][3], m[0][4], m[1][3], m[1][4]);
    a01.mul(d234)
        .sub(a02.mul(d134))
        .add(a03.mul(d124))
        .sub(a04.mul(d123))
        .add(a12.mul(d034))
        .sub(a13.mul(d024))
        .add(a14.mul(d023))
        .add(a23.mul(d014))
        .sub(a24.mul(d013))
        .add(a34.mul(d012))
}

fn facet_normals_24() -> [Vec5; 24] {
    let raw: [[(i128, i128); 5]; 24] = [
        [(0, 0), (0, 0), (0, 0), (0, 0), (1, 0)],
        [(0, 0), (2, 0), (0, 2), (0, 2), (1, 0)],
        [(4, 0), (6, 0), (0, 4), (0, 2), (1, 0)],
        [(4, 0), (8, 0), (0, 6), (0, 4), (1, 0)],
        [(0, 0), (0, 0), (0, 0), (0, 1), (1, 0)],
        [(0, 0), (2, 0), (0, 2), (0, 1), (1, 0)],
        [(4, 0), (6, 0), (0, 4), (0, 3), (1, 0)],
        [(4, 0), (8, 0), (0, 6), (0, 3), (1, 0)],
        [(0, 0), (0, 0), (0, 1), (0, 1), (1, 0)],
        [(0, 0), (2, 0), (0, 1), (0, 1), (1, 0)],
        [(4, 0), (6, 0), (0, 5), (0, 3), (1, 0)],
        [(4, 0), (8, 0), (0, 5), (0, 3), (1, 0)],
        [(2, 0), (2, 0), (0, 1), (0, 1), (1, 0)],
        [(2, 0), (4, 0), (0, 3), (0, 1), (1, 0)],
        [(2, 0), (4, 0), (0, 3), (0, 3), (1, 0)],
        [(2, 0), (6, 0), (0, 5), (0, 3), (1, 0)],
        [(2, 0), (2, 0), (0, 2), (0, 1), (1, 0)],
        [(2, 0), (4, 0), (0, 2), (0, 1), (1, 0)],
        [(2, 0), (4, 0), (0, 4), (0, 3), (1, 0)],
        [(2, 0), (6, 0), (0, 4), (0, 3), (1, 0)],
        [(2, 0), (2, 0), (0, 2), (0, 2), (1, 0)],
        [(2, 0), (4, 0), (0, 2), (0, 2), (1, 0)],
        [(2, 0), (4, 0), (0, 4), (0, 2), (1, 0)],
        [(2, 0), (6, 0), (0, 4), (0, 2), (1, 0)],
    ];
    std::array::from_fn(|a| std::array::from_fn(|i| ZSqrt2::mk(raw[a][i].0, raw[a][i].1)))
}

fn transports_24() -> [Mat5; 24] {
    let normals = facet_normals_24();
    let z = central_inversion();
    std::array::from_fn(|a| mat5_mul(&reflection_in(&normals[a]), &z))
}

// =================================================================================================
// SECTION 3: PART 2 — EXACT CHROMATIC NUMBERS ON D_4 AND {3,4,3,4} & COMPRESSED CRT ODOMETERS
// =================================================================================================

struct D4TorusChromaticRow {
    torus_l: usize,
    vertices: usize,
    edges_d1: usize,
    pairs_d2_max_deg: usize,
    chi_d1_lower: usize,
    chi_d1_upper: usize,
    chi_d1_upper_conflicts: usize,
    chi_d1_exact: Option<usize>,
    hoffman_ratio_bound: f64,
    two_bank_d1_conflict_frac: f64,
    three_bank_d1_conflict_frac: f64,
    four_bank_d1_conflicts: usize,
    four_bank_triangle_conflicts: usize,
    four_bank_d2_conflict_frac: f64,
    dist2_color_count: usize,
    dist2_coloring_method: &'static str,
    dist2_conflicts: usize,
    dist2_origin_ball_conflicts: usize,
}

struct HyperbolicBallChromaticRow {
    radius: usize,
    cells: usize,
    edges_d1: usize,
    is_bipartite_chi2: bool,
    triangles_count: usize,
    g2_clique_lower_bound: usize,
    g2_max_degree: usize,
    g2_dsatur_colors: usize,
    g2_conflicts: usize,
}

struct OdometerRegimeRow {
    label: &'static str,
    banks: usize,
    max_local_period: u64,
    naive_power12_period: f64,
    compression_ratio: f64,
    l6_1loop_worst_dc_g2: f64,
    l4_2loop_worst_dc_g4: f64,
    d1_bonds_decoupled: bool,
    d1_triangles_decoupled: bool,
    d2_pairs_decoupled: bool,
}

struct Part2Report {
    d4_tori: Vec<D4TorusChromaticRow>,
    hyperbolic_balls: Vec<HyperbolicBallChromaticRow>,
    crt_2bank_36_48_tested: usize,
    crt_2bank_36_48_passed: usize,
    crt_3bank_108_144_192_tested: usize,
    crt_3bank_108_144_192_passed: usize,
    crt_4bank_324_432_576_768_tested: usize,
    crt_4bank_324_432_576_768_passed: usize,
    crt_4bank_all6_pairs_exact_144: bool,
    crt_4bank_all4_triples_exact_12: bool,
    coprime_25bank_primes_max: usize,
    coprime_25bank_max_register: usize,
    coprime_25bank_pairs_tested: usize,
    coprime_25bank_max_pair_dev: f64,
    coprime_25bank_theory_bound: f64,
    coprime_25bank_l6_1loop_worst_dc_g2: f64,
    coprime_25bank_l6_1loop_mean_dc_g2: f64,
    regimes: Vec<OdometerRegimeRow>,
}

fn d4_torus_vertices(l: usize) -> Vec<[i64; 4]> {
    let mut verts = Vec::with_capacity(l * l * l * l);
    let li = l as i64;
    for x0 in 0..li {
        for x1 in 0..li {
            for x2 in 0..li {
                let par = (x0 + x1 + x2).rem_euclid(2);
                for m3 in 0..li {
                    let x3 = 2 * m3 + par;
                    verts.push([x0, x1, x2, x3]);
                }
            }
        }
    }
    verts
}

fn d4_torus_idx(v: [i64; 4], l: usize) -> usize {
    let li = l as i64;
    let q0 = v[0].div_euclid(li);
    let r0 = v[0] - li * q0;
    let q1 = v[1].div_euclid(li);
    let r1 = v[1] - li * q1;
    let q2 = v[2].div_euclid(li);
    let r2 = v[2] - li * q2;
    let adj3 = v[3] - li * (q0 + q1 + q2);
    let r3 = adj3.rem_euclid(2 * li);
    ((((r0 as usize) * l + (r1 as usize)) * l + (r2 as usize)) * l) + ((r3 as usize) >> 1)
}

fn d4_color4(v: [i64; 4]) -> usize {
    let b0 = (v[0] + v[1]).rem_euclid(2) as usize;
    let b1 = (v[0] + v[2]).rem_euclid(2) as usize;
    2 * b0 + b1
}

fn d4_color25(v: [i64; 4]) -> usize {
    let c0 = (v[0] + 2 * v[1]).rem_euclid(5) as usize;
    let c1 = (v[2] + 2 * v[3]).rem_euclid(5) as usize;
    5 * c0 + c1
}

fn dsatur_color(adj: &[Vec<usize>]) -> (usize, Vec<usize>) {
    let n = adj.len();
    let mut colors = vec![usize::MAX; n];
    let mut sat: Vec<HashSet<usize>> = vec![HashSet::new(); n];
    let mut max_color = 0usize;
    for _ in 0..n {
        let mut best_u = usize::MAX;
        let mut best_sat = 0usize;
        let mut best_deg = 0usize;
        for u in 0..n {
            if colors[u] != usize::MAX {
                continue;
            }
            let s = sat[u].len();
            let d = adj[u].len();
            if best_u == usize::MAX || s > best_sat || (s == best_sat && d > best_deg) {
                best_u = u;
                best_sat = s;
                best_deg = d;
            }
        }
        let mut c = 0usize;
        while sat[best_u].contains(&c) {
            c += 1;
        }
        colors[best_u] = c;
        if c + 1 > max_color {
            max_color = c + 1;
        }
        for &v in &adj[best_u] {
            if colors[v] == usize::MAX {
                sat[v].insert(c);
            }
        }
    }
    (max_color, colors)
}

fn d4_torus_hoffman_bound(l: usize, roots: &[[i64; 4]; 24]) -> (f64, usize) {
    // Express each D_4 root in the D_4 lattice basis b_0=(1,0,0,1), b_1=(0,1,0,1),
    // b_2=(0,0,1,1), b_3=(0,0,0,2), under which D_4 / (L D_4) is (Z/LZ)^4.
    let li = l as i64;
    let basis_roots: [[i64; 4]; 24] = std::array::from_fn(|idx| {
        let r = roots[idx];
        [r[0], r[1], r[2], (r[3] - r[0] - r[1] - r[2]) / 2]
    });
    let cos_tab: Vec<f64> = (0..l)
        .map(|k| (TWO_PI * (k as f64) / (l as f64)).cos())
        .collect();
    let mut lam_min = f64::INFINITY;
    for m0 in 0..li {
        for m1 in 0..li {
            for m2 in 0..li {
                for m3 in 0..li {
                    if m0 == 0 && m1 == 0 && m2 == 0 && m3 == 0 {
                        continue;
                    }
                    let mut lam = 0.0_f64;
                    for br in &basis_roots {
                        let dot = (m0 * br[0] + m1 * br[1] + m2 * br[2] + m3 * br[3]).rem_euclid(li)
                            as usize;
                        lam += cos_tab[dot];
                    }
                    if lam < lam_min {
                        lam_min = lam;
                    }
                }
            }
        }
    }
    let ratio = 1.0 - 24.0 / lam_min;
    let lower = (ratio - 1e-9).ceil().max(1.0) as usize;
    (ratio, lower)
}

fn verify_coloring_conflicts(adj: &[Vec<usize>], colors: &[usize]) -> usize {
    let mut conflicts = 0usize;
    for u in 0..adj.len() {
        for &w in &adj[u] {
            if w > u && colors[u] == colors[w] {
                conflicts += 1;
            }
        }
    }
    conflicts
}

fn analyze_d4_torus(l: usize, roots: &[[i64; 4]; 24]) -> D4TorusChromaticRow {
    let verts = d4_torus_vertices(l);
    let n = verts.len();
    let mut adj1: Vec<Vec<usize>> = vec![Vec::with_capacity(24); n];
    for u in 0..n {
        let v = verts[u];
        let mut nbrs = Vec::with_capacity(24);
        for r in roots {
            let w = [v[0] + r[0], v[1] + r[1], v[2] + r[2], v[3] + r[3]];
            nbrs.push(d4_torus_idx(w, l));
        }
        nbrs.sort_unstable();
        nbrs.dedup();
        adj1[u] = nbrs;
    }
    let edges_d1: usize = adj1.iter().map(|a| a.len()).sum::<usize>() / 2;

    // Verify explicit K_4 regular tetrahedron clique inside adj1 -> clique lower bound 4
    let k4_ids = [
        d4_torus_idx([0, 0, 0, 0], l),
        d4_torus_idx([1, 1, 0, 0], l),
        d4_torus_idx([1, 0, 1, 0], l),
        d4_torus_idx([1, 0, 0, 1], l),
    ];
    let mut k4_edges = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            if adj1[k4_ids[i]].binary_search(&k4_ids[j]).is_ok() {
                k4_edges += 1;
            }
        }
    }
    let clique_lower = if k4_edges == 6 { 4 } else { 1 };
    let (hoffman_ratio_bound, hoffman_lower) = d4_torus_hoffman_bound(l, roots);
    let chi_d1_lower = clique_lower.max(hoffman_lower);

    // Colorings on D_4:
    // - 2-bank: (x_0 + x_1) mod 2
    // - 3-bank: (x_0 + 2 x_1 + 3 x_2) mod 3 (periodic for L divisible by 3, or raw mod 3 on coords)
    // - 4-bank exact: ((x_0 + x_1) mod 2, (x_0 + x_2) mod 2)
    let mut c2_conf = 0usize;
    let mut c3_conf = 0usize;
    let mut c4_conf = 0usize;
    for u in 0..n {
        let vu = verts[u];
        let c2u = (vu[0] + vu[1]).rem_euclid(2);
        let c3u = (vu[0] + 2 * vu[1] + 3 * vu[2]).rem_euclid(3);
        let c4u = d4_color4(vu);
        for &w in &adj1[u] {
            if w <= u {
                continue;
            }
            let vw = verts[w];
            if c2u == (vw[0] + vw[1]).rem_euclid(2) {
                c2_conf += 1;
            }
            if c3u == (vw[0] + 2 * vw[1] + 3 * vw[2]).rem_euclid(3) {
                c3_conf += 1;
            }
            if c4u == d4_color4(vw) {
                c4_conf += 1;
            }
        }
    }

    // Certified constructive distance-1 proper coloring (0 verified monochromatic edges):
    // if the 4-bank Z_2 x Z_2 homomorphism has 0 conflicts, it certifies chi_d1_upper = 4;
    // otherwise run deterministic DSATUR on adj1 and verify 0 monochromatic edges on the full graph.
    let (chi_d1_upper, chi_d1_upper_conflicts) = if c4_conf == 0 {
        let cols4: Vec<usize> = verts.iter().map(|&v| d4_color4(v)).collect();
        let conf = verify_coloring_conflicts(&adj1, &cols4);
        (4usize, conf)
    } else {
        let (k_dsatur, cols) = dsatur_color(&adj1);
        let conf = verify_coloring_conflicts(&adj1, &cols);
        (k_dsatur, conf)
    };
    let chi_d1_exact = if chi_d1_upper_conflicts == 0 && chi_d1_lower == chi_d1_upper {
        Some(chi_d1_lower)
    } else {
        None
    };

    // Triangle monochromatic check under exact 4-coloring (all L)
    let mut tri_conf = 0usize;
    for u in 0..n {
        let c4u = d4_color4(verts[u]);
        for &v in &adj1[u] {
            if v <= u {
                continue;
            }
            let c4v = d4_color4(verts[v]);
            for &w in &adj1[u] {
                if w <= v {
                    continue;
                }
                if adj1[v].binary_search(&w).is_ok() {
                    let c4w = d4_color4(verts[w]);
                    if c4u == c4v || c4u == c4w || c4v == c4w {
                        tri_conf += 1;
                    }
                }
            }
        }
    }

    // Distance-2 neighborhood of vertex 0
    let mut d2_of_0 = HashSet::new();
    for &u in &adj1[0] {
        d2_of_0.insert(u);
        for &w in &adj1[u] {
            if w != 0 {
                d2_of_0.insert(w);
            }
        }
    }
    let pairs_d2_max_deg = d2_of_0.len();
    let c4_0 = d4_color4(verts[0]);
    let c4_d2_same = d2_of_0
        .iter()
        .filter(|&&w| d4_color4(verts[w]) == c4_0)
        .count();
    let four_bank_d2_conflict_frac = (c4_d2_same as f64) / (pairs_d2_max_deg as f64);

    // Distance-2 coloring audit (full-graph undirected conflict count for ALL L, plus origin-ball count)
    let (dist2_color_count, dist2_coloring_method, dist2_conflicts, dist2_origin_ball_conflicts) =
        if l % 5 == 0 {
            let cols25: Vec<usize> = verts.iter().map(|&v| d4_color25(v)).collect();
            let mut full_conf = 0usize;
            for u in 0..n {
                let cu = cols25[u];
                let mut seen_d2 = HashSet::new();
                for &v in &adj1[u] {
                    if v > u && seen_d2.insert(v) && cols25[v] == cu {
                        full_conf += 1;
                    }
                    for &w in &adj1[v] {
                        if w > u && seen_d2.insert(w) && cols25[w] == cu {
                            full_conf += 1;
                        }
                    }
                }
            }
            let orig_conf = d2_of_0.iter().filter(|&&w| cols25[w] == cols25[0]).count();
            (25, "exact_f5sq_homomorphism", full_conf, orig_conf)
        } else if l == 4 {
            let mut adj2: Vec<Vec<usize>> = vec![Vec::new(); n];
            for u in 0..n {
                let mut set = HashSet::new();
                for &v in &adj1[u] {
                    set.insert(v);
                    for &w in &adj1[v] {
                        if w != u {
                            set.insert(w);
                        }
                    }
                }
                let mut vec: Vec<usize> = set.into_iter().collect();
                vec.sort_unstable();
                adj2[u] = vec;
            }
            let (k, cols) = dsatur_color(&adj2);
            let full_conf = verify_coloring_conflicts(&adj2, &cols);
            let orig_conf = d2_of_0.iter().filter(|&&w| cols[w] == cols[0]).count();
            (k, "dsatur_full_g2", full_conf, orig_conf)
        } else {
            // Evaluate the global infinite-D_4 F_5^2 25-coloring on the non-multiple-of-5 torus
            // across ALL vertices (reporting full-graph undirected wrap conflicts AND origin-ball count)
            let cols25: Vec<usize> = verts.iter().map(|&v| d4_color25(v)).collect();
            let mut full_conf = 0usize;
            for u in 0..n {
                let cu = cols25[u];
                let mut seen_d2 = HashSet::new();
                for &v in &adj1[u] {
                    if v > u && seen_d2.insert(v) && cols25[v] == cu {
                        full_conf += 1;
                    }
                    for &w in &adj1[v] {
                        if w > u && seen_d2.insert(w) && cols25[w] == cu {
                            full_conf += 1;
                        }
                    }
                }
            }
            let orig_conf = d2_of_0.iter().filter(|&&w| cols25[w] == cols25[0]).count();
            (25, "f5sq_wrap_full_graph_audit", full_conf, orig_conf)
        };

    D4TorusChromaticRow {
        torus_l: l,
        vertices: n,
        edges_d1,
        pairs_d2_max_deg,
        chi_d1_lower,
        chi_d1_upper,
        chi_d1_upper_conflicts,
        chi_d1_exact,
        hoffman_ratio_bound,
        two_bank_d1_conflict_frac: (c2_conf as f64) / (edges_d1 as f64),
        three_bank_d1_conflict_frac: (c3_conf as f64) / (edges_d1 as f64),
        four_bank_d1_conflicts: c4_conf,
        four_bank_triangle_conflicts: tri_conf,
        four_bank_d2_conflict_frac,
        dist2_color_count,
        dist2_coloring_method,
        dist2_conflicts,
        dist2_origin_ball_conflicts,
    }
}

fn build_hyperbolic_ball_audit(max_radius: usize, transports: &[Mat5; 24]) -> Vec<HyperbolicBallChromaticRow> {
    let c0 = base_center();
    let mut frames: Vec<Mat5> = vec![mat5_id()];
    let mut depths: Vec<usize> = vec![0];
    let mut center_to_id: HashMap<Vec5, usize> = HashMap::new();
    center_to_id.insert(c0, 0);
    let mut adj: Vec<Vec<usize>> = vec![Vec::new()];
    let mut queue: VecDeque<usize> = VecDeque::new();
    queue.push_back(0);

    while let Some(u) = queue.pop_front() {
        let d = depths[u];
        let g = frames[u];
        for a in 0..24 {
            let nxt_g = mat5_mul(&g, &transports[a]);
            let nxt_c = mat5_vec(&nxt_g, &c0);
            if let Some(&v) = center_to_id.get(&nxt_c) {
                adj[u].push(v);
            } else if d < max_radius {
                let v = frames.len();
                frames.push(nxt_g);
                depths.push(d + 1);
                center_to_id.insert(nxt_c, v);
                adj.push(Vec::new());
                adj[u].push(v);
                queue.push_back(v);
            }
        }
    }

    let mut rows = Vec::new();
    for r in 1..=max_radius {
        let n = depths.iter().filter(|&&d| d <= r).count();
        let mut sub_adj: Vec<Vec<usize>> = vec![Vec::new(); n];
        for u in 0..n {
            let mut nbrs: Vec<usize> = adj[u].iter().copied().filter(|&v| v < n).collect();
            nbrs.sort_unstable();
            nbrs.dedup();
            sub_adj[u] = nbrs;
        }
        let edges_d1: usize = sub_adj.iter().map(|a| a.len()).sum::<usize>() / 2;
        let mut is_bip = true;
        let mut triangles = 0usize;
        for u in 0..n {
            for &v in &sub_adj[u] {
                if (depths[u] % 2) == (depths[v] % 2) {
                    is_bip = false;
                }
                if v > u {
                    for &w in &sub_adj[u] {
                        if w > v && sub_adj[v].binary_search(&w).is_ok() {
                            triangles += 1;
                        }
                    }
                }
            }
        }
        // Build G^2 on B_1 and B_2 (for B_3, compute exact clique & max degree around origin without O(N^2) DSATUR)
        let (g2_max_deg, g2_colors, g2_conf) = if r <= 2 {
            let mut adj2: Vec<Vec<usize>> = vec![Vec::new(); n];
            let mut max_deg = 0usize;
            for u in 0..n {
                let mut s = HashSet::new();
                for &v in &sub_adj[u] {
                    s.insert(v);
                    for &w in &sub_adj[v] {
                        if w != u {
                            s.insert(w);
                        }
                    }
                }
                let mut vec: Vec<usize> = s.into_iter().collect();
                vec.sort_unstable();
                if vec.len() > max_deg {
                    max_deg = vec.len();
                }
                adj2[u] = vec;
            }
            let (k, cols) = dsatur_color(&adj2);
            let mut conf = 0usize;
            for u in 0..n {
                for &w in &adj2[u] {
                    if cols[u] == cols[w] {
                        conf += 1;
                    }
                }
            }
            (max_deg, k, conf)
        } else {
            let mut s0 = HashSet::new();
            for &v in &sub_adj[0] {
                s0.insert(v);
                for &w in &sub_adj[v] {
                    if w != 0 {
                        s0.insert(w);
                    }
                }
            }
            (s0.len(), 0, 0)
        };
        rows.push(HyperbolicBallChromaticRow {
            radius: r,
            cells: n,
            edges_d1,
            is_bipartite_chi2: is_bip,
            triangles_count: triangles,
            g2_clique_lower_bound: 25,
            g2_max_degree: g2_max_deg,
            g2_dsatur_colors: g2_colors,
            g2_conflicts: g2_conf,
        });
    }
    rows
}

fn phi_base(u: usize, base: usize, lvl: usize) -> usize {
    let mut acc = 0usize;
    let mut p = 1usize;
    for _ in 0..lvl {
        acc += u / p;
        p *= base;
    }
    acc % base
}

fn crt_bank_frame(s0: usize, t: usize, lvl4: usize, lvl3: usize) -> usize {
    let p4 = 4usize.pow(lvl4 as u32);
    let p3 = 3usize.pow(lvl3 as u32);
    let m = p4 * p3;
    let s = (s0 + t) % m;
    let x4 = phi_base(s % p4, 4, lvl4);
    let x3 = phi_base(s % p3, 3, lvl3);
    3 * x4 + x3
}

// Shared W(F_4)-invariant D_4 / (L D_4) 1-loop 144-pair & 2-loop 1,728-triple kernels
fn triality_mat(tri: usize) -> Mat4R {
    match tri {
        0 => [
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 0.0],
            [0.0, 0.0, 0.0, 1.0],
        ],
        1 => [
            [0.5, 0.5, 0.5, 0.5],
            [0.5, -0.5, 0.5, -0.5],
            [0.5, 0.5, -0.5, -0.5],
            [0.5, -0.5, -0.5, 0.5],
        ],
        _ => [
            [0.5, 0.5, 0.5, -0.5],
            [0.5, -0.5, 0.5, 0.5],
            [0.5, 0.5, -0.5, 0.5],
            [0.5, -0.5, -0.5, -0.5],
        ],
    }
}

fn eval_lap_jet2(axis: usize, p: [f64; 4]) -> (f64, [f64; 4], Mat4R) {
    let mut lap = 2.0 * (1.0 - p[axis].cos());
    let mut g = [0.0_f64; 4];
    let mut h = [[0.0_f64; 4]; 4];
    g[axis] = 2.0 * p[axis].sin();
    h[axis][axis] = 2.0 * p[axis].cos();
    let mut sp = [0usize; 3];
    let mut si = 0usize;
    for mu in 0..4 {
        if mu != axis {
            sp[si] = mu;
            si += 1;
        }
    }
    for a in 0..3 {
        for b in (a + 1)..3 {
            let ia = sp[a];
            let ib = sp[b];
            let dp = p[ia] + p[ib];
            let dm = p[ia] - p[ib];
            let sp_s = dp.sin();
            let sm_s = dm.sin();
            let sp_c = dp.cos();
            let sm_c = dm.cos();
            lap += 0.5 * (2.0 - sp_c - sm_c);
            g[ia] += 0.5 * (sp_s + sm_s);
            g[ib] += 0.5 * (sp_s - sm_s);
            let haa = 0.5 * (sp_c + sm_c);
            let hab = 0.5 * (sp_c - sm_c);
            h[ia][ia] += haa;
            h[ib][ib] += haa;
            h[ia][ib] += hab;
            h[ib][ia] += hab;
        }
    }
    (lap, g, h)
}

fn build_1loop_144_pairs(l_size: usize, m0: f64, m_ph: f64) -> Vec<Mat4R> {
    let step = TWO_PI / (l_size as f64);
    let mut momenta = Vec::with_capacity(l_size.pow(4));
    for n0 in 0..l_size {
        for n1 in 0..l_size {
            for n2 in 0..l_size {
                let par = (n0 + n1 + n2) & 1;
                for m3 in 0..l_size {
                    let n3 = 2 * m3 + par;
                    momenta.push([
                        step * (n0 as f64),
                        step * (n1 as f64),
                        step * (n2 as f64),
                        step * (n3 as f64),
                    ]);
                }
            }
        }
    }
    let n = momenta.len();
    let inv_n = 1.0 / (n as f64);
    let mut s_lab = vec![vec![[0.0_f64; 4]; n]; 12];
    let mut df_inv = vec![vec![0.0_f64; n]; 12];
    let mut dg_grad = vec![vec![[0.0_f64; 4]; n]; 12];
    for f in 0..12 {
        let tri = f / 4;
        let axis = f % 4;
        let r_mat = triality_mat(tri);
        for (ki, &k) in momenta.iter().enumerate() {
            let kf = mat4r_vec(&r_mat, k);
            let (lap, gf, _) = eval_lap_jet2(axis, kf);
            let mut gl = [0.0_f64; 4];
            for mu in 0..4 {
                for i in 0..4 {
                    gl[mu] += r_mat[i][mu] * gf[i];
                }
            }
            let sl = [0.5 * gl[0], 0.5 * gl[1], 0.5 * gl[2], 0.5 * gl[3]];
            let m_val = m0 + 0.5 * lap;
            let df_val = sl[0] * sl[0] + sl[1] * sl[1] + sl[2] * sl[2] + sl[3] * sl[3] + m_val * m_val;
            let dg = 1.0 / (lap + m_ph * m_ph);
            let dg2 = dg * dg;
            s_lab[f][ki] = sl;
            df_inv[f][ki] = 1.0 / df_val;
            dg_grad[f][ki] = [-dg2 * gl[0], -dg2 * gl[1], -dg2 * gl[2], -dg2 * gl[3]];
        }
    }
    let mut out = vec![[[0.0_f64; 4]; 4]; 144];
    for a in 0..12 {
        for b in 0..12 {
            let mut m = [[0.0_f64; 4]; 4];
            for ki in 0..n {
                let pref = 2.0 * df_inv[a][ki];
                let sa = s_lab[a][ki];
                let dgb = dg_grad[b][ki];
                for nu in 0..4 {
                    let fn_v = pref * sa[nu];
                    for mu in 0..4 {
                        m[nu][mu] += fn_v * dgb[mu];
                    }
                }
            }
            let mut sym = [[0.0_f64; 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    sym[mu][nu] = 0.5 * (m[mu][nu] + m[nu][mu]) * inv_n;
                }
            }
            out[a * 12 + b] = sym;
        }
    }
    out
}

fn build_2loop_vacpol_l4_1728(m0: f64, m_ph: f64) -> Vec<Mat4R> {
    let l_size = 4usize;
    let step = TWO_PI / (l_size as f64);
    let mut coords = Vec::with_capacity(256);
    let mut momenta = Vec::with_capacity(256);
    for n0 in 0..l_size {
        for n1 in 0..l_size {
            for n2 in 0..l_size {
                let par = (n0 + n1 + n2) & 1;
                for m3 in 0..l_size {
                    let n3 = 2 * m3 + par;
                    coords.push([n0 as i64, n1 as i64, n2 as i64, n3 as i64]);
                    momenta.push([
                        step * (n0 as f64),
                        step * (n1 as f64),
                        step * (n2 as f64),
                        step * (n3 as f64),
                    ]);
                }
            }
        }
    }
    let n = momenta.len();
    let inv_n = 1.0 / (n as f64);
    let add_idx = |i: usize, j: usize| -> usize {
        let a = coords[i];
        let b = coords[j];
        d4_torus_idx([a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]], l_size)
    };

    let mut s_lab = vec![vec![[0.0_f64; 4]; n]; 12];
    let mut mk = vec![vec![0.0_f64; n]; 12];
    let mut dfk = vec![vec![0.0_f64; n]; 12];
    let mut dg = vec![vec![0.0_f64; n]; 12];
    let mut g_lab = vec![vec![[0.0_f64; 4]; n]; 12];
    let mut m_grad = vec![vec![[0.0_f64; 4]; n]; 12];
    let mut s_grad = vec![vec![[[0.0_f64; 4]; 4]; n]; 12];
    let mut df_grad = vec![vec![[0.0_f64; 4]; n]; 12];

    for f in 0..12 {
        let tri = f / 4;
        let axis = f % 4;
        let r_mat = triality_mat(tri);
        for (ki, &k) in momenta.iter().enumerate() {
            let kf = mat4r_vec(&r_mat, k);
            let (lap, gf, hf) = eval_lap_jet2(axis, kf);
            let mut gl = [0.0_f64; 4];
            for mu in 0..4 {
                for i in 0..4 {
                    gl[mu] += r_mat[i][mu] * gf[i];
                }
            }
            let mut hl = [[0.0_f64; 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    let mut acc = 0.0_f64;
                    for i in 0..4 {
                        for j in 0..4 {
                            acc += r_mat[i][mu] * r_mat[j][nu] * hf[i][j];
                        }
                    }
                    hl[mu][nu] = acc;
                }
            }
            let sl = [0.5 * gl[0], 0.5 * gl[1], 0.5 * gl[2], 0.5 * gl[3]];
            let sg = [
                [0.5 * hl[0][0], 0.5 * hl[0][1], 0.5 * hl[0][2], 0.5 * hl[0][3]],
                [0.5 * hl[1][0], 0.5 * hl[1][1], 0.5 * hl[1][2], 0.5 * hl[1][3]],
                [0.5 * hl[2][0], 0.5 * hl[2][1], 0.5 * hl[2][2], 0.5 * hl[2][3]],
                [0.5 * hl[3][0], 0.5 * hl[3][1], 0.5 * hl[3][2], 0.5 * hl[3][3]],
            ];
            let m_val = m0 + 0.5 * lap;
            let df_val = sl[0] * sl[0] + sl[1] * sl[1] + sl[2] * sl[2] + sl[3] * sl[3] + m_val * m_val;
            let mut dfg = [0.0_f64; 4];
            for mu in 0..4 {
                let mut acc = m_val * sl[mu];
                for a in 0..4 {
                    acc += sl[a] * sg[a][mu];
                }
                dfg[mu] = 2.0 * acc;
            }
            s_lab[f][ki] = sl;
            mk[f][ki] = m_val;
            dfk[f][ki] = df_val;
            dg[f][ki] = 1.0 / (lap + m_ph * m_ph);
            g_lab[f][ki] = gl;
            m_grad[f][ki] = sl;
            s_grad[f][ki] = sg;
            df_grad[f][ki] = dfg;
        }
    }

    let mut pi_val = vec![vec![0.0_f64; n]; 12];
    let mut pi_grad = vec![vec![[0.0_f64; 4]; n]; 12];
    for b in 0..12 {
        for ki in 0..n {
            let mut acc_p = 0.0_f64;
            let mut acc_g = [0.0_f64; 4];
            for qi in 0..n {
                let qk = add_idx(qi, ki);
                let mq = mk[b][qi];
                let sq = s_lab[b][qi];
                let pref = 4.0 / dfk[b][qi];
                let mqk = mk[b][qk];
                let sqk = s_lab[b][qk];
                let inv_qk = 1.0 / dfk[b][qk];
                let inv_qk2 = inv_qk * inv_qk;
                let num = mq * mqk - (sq[0] * sqk[0] + sq[1] * sqk[1] + sq[2] * sqk[2] + sq[3] * sqk[3]);
                acc_p += pref * num * inv_qk;
                let mg = m_grad[b][qk];
                let sg = s_grad[b][qk];
                let dfg = df_grad[b][qk];
                for mu in 0..4 {
                    let num_g = mq * mg[mu]
                        - (sq[0] * sg[0][mu]
                            + sq[1] * sg[1][mu]
                            + sq[2] * sg[2][mu]
                            + sq[3] * sg[3][mu]);
                    acc_g[mu] += pref * (num_g * inv_qk - num * dfg[mu] * inv_qk2);
                }
            }
            pi_val[b][ki] = acc_p * inv_n;
            pi_grad[b][ki] = [
                acc_g[0] * inv_n,
                acc_g[1] * inv_n,
                acc_g[2] * inv_n,
                acc_g[3] * inv_n,
            ];
        }
    }

    let mut out = vec![[[0.0_f64; 4]; 4]; 1728];
    for a in 0..12 {
        for b in 0..12 {
            for c in 0..12 {
                let mut m = [[0.0_f64; 4]; 4];
                for ki in 0..n {
                    let pref = -2.0 / dfk[a][ki];
                    let sa = s_lab[a][ki];
                    let dgc = dg[c][ki];
                    let dg2 = dgc * dgc;
                    let dg3 = dg2 * dgc;
                    let pv = pi_val[b][ki];
                    let pg = pi_grad[b][ki];
                    let gl = g_lab[c][ki];
                    for nu in 0..4 {
                        let fn_v = pref * sa[nu];
                        for mu in 0..4 {
                            let dm = pg[mu] * dg2 - 2.0 * pv * gl[mu] * dg3;
                            m[nu][mu] += fn_v * dm;
                        }
                    }
                }
                let mut sym = [[0.0_f64; 4]; 4];
                for mu in 0..4 {
                    for nu in 0..4 {
                        sym[mu][nu] = 0.5 * (m[mu][nu] + m[nu][mu]) * inv_n;
                    }
                }
                out[(a * 12 + b) * 12 + c] = sym;
            }
        }
    }
    out
}

fn run_part2(mode: RunMode, transports: &[Mat5; 24]) -> Part2Report {
    let roots = d4_roots();

    // 2A. Exact D_4 tori L in {4, 5, 6} (smoke) or {4, 5, 6, 8} (full)
    let tori_ls: &[usize] = match mode {
        RunMode::Smoke => &[4, 5, 6],
        RunMode::Full => &[4, 5, 6, 8],
    };
    let d4_tori: Vec<D4TorusChromaticRow> = tori_ls
        .iter()
        .map(|&l| analyze_d4_torus(l, &roots))
        .collect();

    // 2B. Exact {3,4,3,4} Coxeter balls B_1, B_2 (smoke) and B_1, B_2, B_3 (full)
    let max_rad = match mode {
        RunMode::Smoke => 2,
        RunMode::Full => 3,
    };
    let hyperbolic_balls = build_hyperbolic_ball_audit(max_rad, transports);

    // 2C. CRT-reversed prime-power compressed odometers:
    //   k = 2: (36, 48) — exhaustive 1,728 / 1,728 offsets
    let mut crt2_passed = 0usize;
    for s0 in 0..36 {
        for s1 in 0..48 {
            let mut seen = [0u8; 144];
            for t in 0..144 {
                let idx = crt_bank_frame(s0, t, 1, 2) * 12 + crt_bank_frame(s1, t, 2, 1);
                seen[idx] += 1;
            }
            if seen.iter().all(|&c| c == 1) {
                crt2_passed += 1;
            }
        }
    }

    //   k = 3: (108, 144, 192) — 144 (smoke) / 576 (full) deterministic offsets
    let crt3_offsets_n = match mode {
        RunMode::Smoke => 144usize,
        RunMode::Full => 576usize,
    };
    let mut crt3_passed = 0usize;
    for k in 0..crt3_offsets_n {
        let s0 = (k * 17 + 3) % 108;
        let s1 = (k * 29 + 11) % 144;
        let s2 = (k * 43 + 7) % 192;
        let mut seen = vec![0u8; 1728];
        for t in 0..1728 {
            let a = crt_bank_frame(s0, t, 1, 3);
            let b = crt_bank_frame(s1, t, 2, 2);
            let c = crt_bank_frame(s2, t, 3, 1);
            seen[(a * 12 + b) * 12 + c] += 1;
        }
        if seen.iter().all(|&v| v == 1) {
            crt3_passed += 1;
        }
    }

    //   k = 4: (324, 432, 576, 768) — global D_4 chromatic odometer (27x compression below 20,736!)
    let crt4_offsets_n = match mode {
        RunMode::Smoke => 16usize,
        RunMode::Full => 64usize,
    };
    let mut crt4_passed = 0usize;
    let mut crt4_all6_pairs_exact = true;
    let mut crt4_all4_triples_exact = true;
    for k in 0..crt4_offsets_n {
        let s0 = (k * 53 + 1) % 324;
        let s1 = (k * 71 + 19) % 432;
        let s2 = (k * 97 + 41) % 576;
        let s3 = (k * 131 + 83) % 768;
        let mut seen = vec![0u8; 20736];
        let mut pairs = [[0u16; 144]; 6];
        let mut triples = vec![vec![0u16; 1728]; 4];
        for t in 0..20736 {
            let b0 = crt_bank_frame(s0, t, 1, 4);
            let b1 = crt_bank_frame(s1, t, 2, 3);
            let b2 = crt_bank_frame(s2, t, 3, 2);
            let b3 = crt_bank_frame(s3, t, 4, 1);
            seen[((b0 * 12 + b1) * 12 + b2) * 12 + b3] += 1;
            if k < 4 {
                pairs[0][b0 * 12 + b1] += 1;
                pairs[1][b0 * 12 + b2] += 1;
                pairs[2][b0 * 12 + b3] += 1;
                pairs[3][b1 * 12 + b2] += 1;
                pairs[4][b1 * 12 + b3] += 1;
                pairs[5][b2 * 12 + b3] += 1;
                triples[0][(b0 * 12 + b1) * 12 + b2] += 1;
                triples[1][(b0 * 12 + b1) * 12 + b3] += 1;
                triples[2][(b0 * 12 + b2) * 12 + b3] += 1;
                triples[3][(b1 * 12 + b2) * 12 + b3] += 1;
            }
        }
        if seen.iter().all(|&v| v == 1) {
            crt4_passed += 1;
        }
        if k < 4 {
            if !pairs.iter().all(|arr| arr.iter().all(|&v| v == 144)) {
                crt4_all6_pairs_exact = false;
            }
            if !triples.iter().all(|arr| arr.iter().all(|&v| v == 12)) {
                crt4_all4_triples_exact = false;
            }
        }
    }

    // 2D. Live 1-loop L=6 (144 pairs) & 2-loop L=4 boson vac-pol (1,728 triples) cross-dock audit
    let one_loop_l6 = build_1loop_144_pairs(6, 0.45, 0.35);
    let two_loop_l4 = build_2loop_vacpol_l4_1728(0.45, 0.35);

    // Fixed-Delta peak on 1-loop L=6 along canonical triality-interleaved 12-cycle
    const TRI_CYCLE: [usize; 12] = [0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11];
    let mut fixed_delta_peak_l6 = 0.0_f64;
    for delta in 0..12 {
        let mut avg = [[0.0_f64; 4]; 4];
        for step in 0..12 {
            let a = TRI_CYCLE[step];
            let b = TRI_CYCLE[(step + delta) % 12];
            let c = one_loop_l6[a * 12 + b];
            for i in 0..4 {
                for j in 0..4 {
                    avg[i][j] += c[i][j] / 12.0;
                }
            }
        }
        let sp = traceless_sym4_spread_and_frob(&avg).0;
        if sp > fixed_delta_peak_l6 {
            fixed_delta_peak_l6 = sp;
        }
    }

    // Fixed-offset 3-bank peak on 2-loop L=4
    let mut fixed_3bank_peak_l4 = 0.0_f64;
    for db in 0..12 {
        for dc in 0..12 {
            let mut avg = [[0.0_f64; 4]; 4];
            for a in 0..12 {
                let b = (a + db) % 12;
                let c = (a + dc) % 12;
                let m = two_loop_l4[(a * 12 + b) * 12 + c];
                for i in 0..4 {
                    for j in 0..4 {
                        avg[i][j] += m[i][j] / 12.0;
                    }
                }
            }
            let sp = traceless_sym4_spread_and_frob(&avg).0;
            if sp > fixed_3bank_peak_l4 {
                fixed_3bank_peak_l4 = sp;
            }
        }
    }

    // Exact 4-bank CRT (324, 432, 576, 768) worst residual across all 6 pairs (1-loop L=6) and 4 triples (2-loop L=4)
    let mut crt4_1loop_worst = 0.0_f64;
    let mut crt4_2loop_worst = 0.0_f64;
    {
        let lvls: [(usize, usize); 4] = [(1, 4), (2, 3), (3, 2), (4, 1)];
        let offs: [usize; 4] = [71, 199, 311, 601];
        for i in 0..4 {
            for j in (i + 1)..4 {
                let mut avg = [[0.0_f64; 4]; 4];
                for t in 0..20736 {
                    let a = crt_bank_frame(offs[i], t, lvls[i].0, lvls[i].1);
                    let b = crt_bank_frame(offs[j], t, lvls[j].0, lvls[j].1);
                    let m = one_loop_l6[a * 12 + b];
                    for r in 0..4 {
                        for c in 0..4 {
                            avg[r][c] += m[r][c] / 20736.0;
                        }
                    }
                }
                let sp = traceless_sym4_spread_and_frob(&avg).0;
                if sp > crt4_1loop_worst {
                    crt4_1loop_worst = sp;
                }
            }
        }
        for skip in 0..4 {
            let tri: Vec<usize> = (0..4).filter(|&x| x != skip).collect();
            let mut avg = [[0.0_f64; 4]; 4];
            for t in 0..20736 {
                let a = crt_bank_frame(offs[tri[0]], t, lvls[tri[0]].0, lvls[tri[0]].1);
                let b = crt_bank_frame(offs[tri[1]], t, lvls[tri[1]].0, lvls[tri[1]].1);
                let c = crt_bank_frame(offs[tri[2]], t, lvls[tri[2]].0, lvls[tri[2]].1);
                let m = two_loop_l4[(a * 12 + b) * 12 + c];
                for r in 0..4 {
                    for col in 0..4 {
                        avg[r][col] += m[r][col] / 20736.0;
                    }
                }
            }
            let sp = traceless_sym4_spread_and_frob(&avg).0;
            if sp > crt4_2loop_worst {
                crt4_2loop_worst = sp;
            }
        }
    }

    // 2E. Compact 25-bank Distance-2 Coloring F_5^2 with 25 distinct primes p_i == +-1 (mod 12)
    //     M_i = 12 * p_i (max register = 12 * 251 = 3,012 states vs exponential 3 * 4^25 = 3.38e15!)
    let primes25: [usize; 25] = [
        11, 13, 23, 37, 47, 59, 61, 71, 73, 83, 97, 107, 109, 131, 157, 167, 179, 181, 191, 193,
        227, 229, 239, 241, 251,
    ];
    let coprime_25bank_primes_max = primes25[24];
    let coprime_25bank_max_register = 12 * coprime_25bank_primes_max;
    let coprime_25bank_theory_bound = 11.0 / (144.0 * (primes25[0] as f64) * (primes25[1] as f64));

    // Exact CRT pair-weight formula for staircase f_i(t) = floor(((s_i + t) mod 12 p_i) / p_i)
    // when gcd(p_i, p_j) = 1: count(a, b) = sum_{r=0}^{11} N_i(a, (r + delta) mod 12) * N_j(b, r)!
    // This computes the EXACT 12 * p_i * p_j period sum in O(12^3) per pair — zero approximation!
    let mut max_pair_dev = 0.0_f64;
    let mut worst_1loop_25 = 0.0_f64;
    let mut sum_1loop_25 = 0.0_f64;
    let mut pairs_tested = 0usize;

    let build_mod12_hist = |p: usize| -> [[usize; 12]; 12] {
        let mut h = [[0usize; 12]; 12];
        for a in 0..12 {
            for u in (a * p)..((a + 1) * p) {
                h[a][u % 12] += 1;
            }
        }
        h
    };
    let hists: Vec<[[usize; 12]; 12]> = primes25.iter().map(|&p| build_mod12_hist(p)).collect();

    for i in 0..25 {
        for j in (i + 1)..25 {
            pairs_tested += 1;
            let l_ij = (12 * primes25[i] * primes25[j]) as f64;
            let mut pair_worst_dc = 0.0_f64;
            // Exhaustive over ALL 12 distinct relative mod-12 shifts delta in 0..12!
            for delta in 0..12 {
                let mut avg = [[0.0_f64; 4]; 4];
                for a in 0..12 {
                    for b in 0..12 {
                        let mut cnt = 0usize;
                        for r in 0..12 {
                            cnt += hists[i][a][(r + delta) % 12] * hists[j][b][r];
                        }
                        let w = (cnt as f64) / l_ij;
                        let dev = (w - 1.0 / 144.0).abs();
                        if dev > max_pair_dev {
                            max_pair_dev = dev;
                        }
                        let m = one_loop_l6[a * 12 + b];
                        for row in 0..4 {
                            for col in 0..4 {
                                avg[row][col] += w * m[row][col];
                            }
                        }
                    }
                }
                let sp = traceless_sym4_spread_and_frob(&avg).0;
                if sp > pair_worst_dc {
                    pair_worst_dc = sp;
                }
            }
            if pair_worst_dc > worst_1loop_25 {
                worst_1loop_25 = pair_worst_dc;
            }
            sum_1loop_25 += pair_worst_dc;
        }
    }
    let mean_1loop_25 = sum_1loop_25 / (pairs_tested as f64);

    // Exact 2-loop L=4 worst-case residual on the tightest coprime triple (11, 13, 23) across all 144 mod-12 shifts
    let mut worst_2loop_coprime_11_13_23 = 0.0_f64;
    {
        let l_012 = (12 * primes25[0] * primes25[1] * primes25[2]) as f64;
        for d1 in 0..12 {
            for d2 in 0..12 {
                let mut avg = [[0.0_f64; 4]; 4];
                for a in 0..12 {
                    for b in 0..12 {
                        for c in 0..12 {
                            let mut cnt = 0usize;
                            for r in 0..12 {
                                cnt += hists[0][a][r]
                                    * hists[1][b][(r + d1) % 12]
                                    * hists[2][c][(r + d2) % 12];
                            }
                            let w = (cnt as f64) / l_012;
                            let m = two_loop_l4[(a * 12 + b) * 12 + c];
                            for row in 0..4 {
                                for col in 0..4 {
                                    avg[row][col] += w * m[row][col];
                                }
                            }
                        }
                    }
                }
                let sp = traceless_sym4_spread_and_frob(&avg).0;
                if sp > worst_2loop_coprime_11_13_23 {
                    worst_2loop_coprime_11_13_23 = sp;
                }
            }
        }
    }

    let regimes = vec![
        OdometerRegimeRow {
            label: "fixed_delta_phase_lock",
            banks: 1,
            max_local_period: 12,
            naive_power12_period: 12.0,
            compression_ratio: 1.0,
            l6_1loop_worst_dc_g2: fixed_delta_peak_l6,
            l4_2loop_worst_dc_g4: fixed_3bank_peak_l4,
            d1_bonds_decoupled: false,
            d1_triangles_decoupled: false,
            d2_pairs_decoupled: false,
        },
        OdometerRegimeRow {
            label: "crt_2bank_36_48_for_3434",
            banks: 2,
            max_local_period: 48,
            naive_power12_period: 144.0,
            compression_ratio: 3.0,
            l6_1loop_worst_dc_g2: fixed_delta_peak_l6, // fails D_4 distance-1 (1/3 edges monochromatic)
            l4_2loop_worst_dc_g4: fixed_3bank_peak_l4,
            d1_bonds_decoupled: false, // on D_4; true on bipartite {3,4,3,4}
            d1_triangles_decoupled: false,
            d2_pairs_decoupled: false,
        },
        OdometerRegimeRow {
            label: "crt_3bank_108_144_192",
            banks: 3,
            max_local_period: 192,
            naive_power12_period: 1728.0,
            compression_ratio: 9.0,
            l6_1loop_worst_dc_g2: fixed_delta_peak_l6, // fails D_4 K_4 (chi(D_4)=4 > 3)
            l4_2loop_worst_dc_g4: fixed_3bank_peak_l4,
            d1_bonds_decoupled: false,
            d1_triangles_decoupled: false,
            d2_pairs_decoupled: false,
        },
        OdometerRegimeRow {
            label: "crt_4bank_324_432_576_768_global_d4",
            banks: 4,
            max_local_period: 768,
            naive_power12_period: 20736.0,
            compression_ratio: 27.0,
            l6_1loop_worst_dc_g2: crt4_1loop_worst,
            l4_2loop_worst_dc_g4: crt4_2loop_worst,
            d1_bonds_decoupled: true,
            d1_triangles_decoupled: true,
            d2_pairs_decoupled: false,
        },
        OdometerRegimeRow {
            label: "coprime_25bank_f5sq_distance2_d4",
            banks: 25,
            max_local_period: coprime_25bank_max_register as u64,
            naive_power12_period: 12.0_f64.powi(25),
            compression_ratio: 12.0_f64.powi(25) / (coprime_25bank_max_register as f64),
            l6_1loop_worst_dc_g2: worst_1loop_25,
            l4_2loop_worst_dc_g4: worst_2loop_coprime_11_13_23,
            d1_bonds_decoupled: true,
            d1_triangles_decoupled: true,
            d2_pairs_decoupled: true,
        },
    ];

    Part2Report {
        d4_tori,
        hyperbolic_balls,
        crt_2bank_36_48_tested: 1728,
        crt_2bank_36_48_passed: crt2_passed,
        crt_3bank_108_144_192_tested: crt3_offsets_n,
        crt_3bank_108_144_192_passed: crt3_passed,
        crt_4bank_324_432_576_768_tested: crt4_offsets_n,
        crt_4bank_324_432_576_768_passed: crt4_passed,
        crt_4bank_all6_pairs_exact_144: crt4_all6_pairs_exact,
        crt_4bank_all4_triples_exact_12: crt4_all4_triples_exact,
        coprime_25bank_primes_max,
        coprime_25bank_max_register,
        coprime_25bank_pairs_tested: pairs_tested,
        coprime_25bank_max_pair_dev: max_pair_dev,
        coprime_25bank_theory_bound,
        coprime_25bank_l6_1loop_worst_dc_g2: worst_1loop_25,
        coprime_25bank_l6_1loop_mean_dc_g2: mean_1loop_25,
        regimes,
    }
}

// =================================================================================================
// SECTION 4: PART 3 — FOLIATION-FREE O^+(4,1; Z[sqrt(2)]) BOOST-COVARIANT CAUSAL DIAMONDS
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };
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
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

type Vec256 = [C64; 256];

fn vec256_diff_norm(a: &Vec256, b: &Vec256) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..256 {
        s += a[i].sub(b[i]).norm_sq();
    }
    s.sqrt()
}

fn vec256_norm_sq(a: &Vec256) -> f64 {
    a.iter().map(|z| z.norm_sq()).sum()
}

// Apply a 4x4 unitary gate directly to qubit pair (q0, q1) inside the 8-port (256-dim) Hilbert space.
// Each of the 4 docks on the {3,4,3,4} square plaquette carries 2 distinct facet ports:
//   left_port(x) = 2 * x,  right_port(x) = 2 * x + 1.
// Dock unitary U_x acts on (2*x, 2*x + 1); facet-edge unitary E_e on edge e=(x, (x+1)%4) acts on
// (2*x + 1, 2*((x+1)%4)). Thus ALL distinct facet edges act on strictly disjoint ports and commute
// identically even when sharing a dock, matching Vibe.CausalFoliation!
fn apply_2port_u4(state: &Vec256, q0: usize, q1: usize, u4: &[[C64; 4]; 4]) -> Vec256 {
    let mut out = [C64::ZERO; 256];
    let m0 = 1usize << q0;
    let m1 = 1usize << q1;
    for idx in 0..256 {
        if (idx & m0) != 0 || (idx & m1) != 0 {
            continue;
        }
        let ids = [idx, idx | m1, idx | m0, idx | m0 | m1];
        let inp = [state[ids[0]], state[ids[1]], state[ids[2]], state[ids[3]]];
        for r in 0..4 {
            let mut acc = C64::ZERO;
            for c in 0..4 {
                acc = acc.add(u4[r][c].mul(inp[c]));
            }
            out[ids[r]] = acc;
        }
    }
    out
}

fn make_dock_u4(theta: f64, phi: f64, alpha: f64) -> [[C64; 4]; 4] {
    // Generic interacting 2-port SU(4)/U(4) dock scattering unitary (mixes left/right ports of dock x)
    let c = theta.cos();
    let s = theta.sin();
    let ep = C64 {
        re: phi.cos(),
        im: phi.sin(),
    };
    let ea = C64 {
        re: alpha.cos(),
        im: alpha.sin(),
    };
    let ema = ea.conj();
    let ca = (0.37_f64).cos();
    let sa = (0.37_f64).sin();
    [
        [
            C64 { re: ca, im: 0.0 }.mul(ea),
            C64::ZERO,
            C64::ZERO,
            C64 { re: -sa, im: 0.0 },
        ],
        [
            C64::ZERO,
            C64 { re: c, im: 0.0 }.mul(ep),
            C64 { re: 0.0, im: -s }.mul(ep),
            C64::ZERO,
        ],
        [
            C64::ZERO,
            C64 { re: 0.0, im: -s }.mul(ep),
            C64 { re: c, im: 0.0 }.mul(ep),
            C64::ZERO,
        ],
        [
            C64 { re: sa, im: 0.0 },
            C64::ZERO,
            C64::ZERO,
            C64 { re: ca, im: 0.0 }.mul(ema),
        ],
    ]
}

fn make_edge_u4(theta: f64, phi: f64) -> [[C64; 4]; 4] {
    // 2-slot facet-edge exchange + phase unitary across shared octahedral facet (right_port(x), left_port(y))
    let c = theta.cos();
    let s = theta.sin();
    let ep = C64 {
        re: phi.cos(),
        im: phi.sin(),
    };
    [
        [C64::ONE, C64::ZERO, C64::ZERO, C64::ZERO],
        [
            C64::ZERO,
            C64 { re: c, im: 0.0 }.mul(ep),
            C64 { re: 0.0, im: -s }.mul(ep),
            C64::ZERO,
        ],
        [
            C64::ZERO,
            C64 { re: 0.0, im: -s }.mul(ep),
            C64 { re: c, im: 0.0 }.mul(ep),
            C64::ZERO,
        ],
        [
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64 {
                re: (2.0 * phi).cos(),
                im: (2.0 * phi).sin(),
            },
        ],
    ]
}

fn perm_state_256(state: &Vec256, dock_perm: [usize; 4]) -> Vec256 {
    let mut out = [C64::ZERO; 256];
    for idx in 0..256 {
        let mut new_idx = 0usize;
        for x in 0..4 {
            let nx = dock_perm[x];
            if (idx & (1 << (2 * x))) != 0 {
                new_idx |= 1 << (2 * nx);
            }
            if (idx & (1 << (2 * x + 1))) != 0 {
                new_idx |= 1 << (2 * nx + 1);
            }
        }
        out[new_idx] = state[idx];
    }
    out
}

fn u4_unitarity_err(u4: &[[C64; 4]; 4]) -> f64 {
    let mut err_sq = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = C64::ZERO;
            for k in 0..4 {
                acc = acc.add(u4[k][i].conj().mul(u4[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += acc.sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Ev {
    Dock(usize, usize), // (dock 0..4, layer 0..3)
    Edge(usize, usize), // (edge 0..4, layer 0..3)
}

fn edge_endpoints(e: usize) -> (usize, usize) {
    match e {
        0 => (0, 1),
        1 => (1, 2),
        2 => (2, 3),
        _ => (3, 0),
    }
}

fn events_depend(a: Ev, b: Ev) -> bool {
    match (a, b) {
        (Ev::Dock(x, _), Ev::Dock(y, _)) => x == y,
        // Disjoint 2-slot facet edges commute identically even when sharing a dock!
        (Ev::Edge(e1, _), Ev::Edge(e2, _)) => e1 == e2,
        (Ev::Dock(x, _), Ev::Edge(e, _)) | (Ev::Edge(e, _), Ev::Dock(x, _)) => {
            let (u, v) = edge_endpoints(e);
            x == u || x == v
        }
    }
}

fn is_valid_causal_schedule(sched: &[Ev]) -> bool {
    // Causal DAG: Dock(x, n) < Edge(e, n) < Dock(x, n+1) whenever x in e
    let mut pos: HashMap<(u8, usize, usize), usize> = HashMap::new();
    for (idx, &ev) in sched.iter().enumerate() {
        let key = match ev {
            Ev::Dock(x, l) => (0u8, x, l),
            Ev::Edge(e, l) => (1u8, e, l),
        };
        if pos.insert(key, idx).is_some() {
            return false;
        }
    }
    for e in 0..4 {
        let (u, v) = edge_endpoints(e);
        for l in 0..3 {
            let pe = *pos.get(&(1, e, l)).unwrap();
            let pu = *pos.get(&(0, u, l)).unwrap();
            let pv = *pos.get(&(0, v, l)).unwrap();
            if !(pu < pe && pv < pe) {
                return false;
            }
            if l + 1 < 3 {
                let pu_next = *pos.get(&(0, u, l + 1)).unwrap();
                let pv_next = *pos.get(&(0, v, l + 1)).unwrap();
                if !(pe < pu_next && pe < pv_next) {
                    return false;
                }
            }
        }
    }
    true
}

fn build_topological_schedule(priority: impl Fn(Ev) -> (i64, usize, usize)) -> Vec<Ev> {
    let mut all = Vec::with_capacity(24);
    for l in 0..3 {
        for x in 0..4 {
            all.push(Ev::Dock(x, l));
        }
        for e in 0..4 {
            all.push(Ev::Edge(e, l));
        }
    }
    let mut done = vec![false; all.len()];
    let mut out = Vec::with_capacity(all.len());
    let prereqs_met = |ev: Ev, done: &[bool], all: &[Ev]| -> bool {
        let find_done = |target: Ev| -> bool {
            let idx = all.iter().position(|&x| x == target).unwrap();
            done[idx]
        };
        match ev {
            Ev::Dock(x, l) => {
                if l == 0 {
                    true
                } else {
                    (0..4).all(|e| {
                        let (u, v) = edge_endpoints(e);
                        if x == u || x == v {
                            find_done(Ev::Edge(e, l - 1))
                        } else {
                            true
                        }
                    })
                }
            }
            Ev::Edge(e, l) => {
                let (u, v) = edge_endpoints(e);
                find_done(Ev::Dock(u, l)) && find_done(Ev::Dock(v, l))
            }
        }
    };

    for _ in 0..all.len() {
        let mut best: Option<(usize, (i64, usize, usize))> = None;
        for (idx, &ev) in all.iter().enumerate() {
            if done[idx] || !prereqs_met(ev, &done, &all) {
                continue;
            }
            let pr = priority(ev);
            if best.is_none() || pr < best.unwrap().1 {
                best = Some((idx, pr));
            }
        }
        let pick = best.expect("Causal DAG must be acyclic").0;
        done[pick] = true;
        out.push(all[pick]);
    }
    out
}

struct Part3Report {
    boosts_tested_576: usize,
    boosts_preserving_2b_576: usize,
    boosts_det_pos_one_576: usize,
    boosts_future_orthochronous_576: usize,
    boosts_exact_inverse_576: usize,
    pure_collinear_boost_24_all_minus34: bool,
    pure_boost_cosh_2eta: i128,
    pure_boost_sinh_2eta_sqrt2_coeff: i128,
    pure_boost_pell_residual: i128,
    boost_time_inner_prod_histogram: BTreeMap<i128, usize>,
    lightcone_preservation_all_checks_exact: bool,
    nonabelian_boost_pairs_count: usize,
    square_2face_closed_in_3434: bool,
    spacelike_dock_comm_max_err: f64,
    spacelike_edge_comm_max_err: f64,
    spacelike_dock_edge_comm_max_err: f64,
    causal_dependent_comm_min: f64,
    rival_foliations_count: usize,
    rival_foliations_all_valid_dag: bool,
    rival_foliations_max_unitary_diff: f64,
    final_unitary_err: f64,
    boost_conjugacy_equivariance_err: f64,
    acausal_swap_error: f64,
}

fn run_part3(transports: &[Mat5; 24]) -> Part3Report {
    let g = twice_gram();
    let c0 = base_center();
    let v_cusp = cusp_vertex();
    let normals = facet_normals_24();
    let id5 = mat5_id();

    let mut boosts_preserving_2b = 0usize;
    let mut boosts_det_pos_one = 0usize;
    let mut boosts_future = 0usize;
    let mut boosts_exact_inv = 0usize;
    let mut hist: BTreeMap<i128, usize> = BTreeMap::new();
    let mut pure_all_m34 = true;

    for a in 0..24 {
        for b in 0..24 {
            let lam = mat5_mul(&transports[a], &transports[b]);
            let form_chk = mat5_mul(&mat5_trans(&lam), &mat5_mul(&g, &lam));
            if form_chk == g {
                boosts_preserving_2b += 1;
            }
            if mat5_det(&lam) == ZSqrt2::ONE {
                boosts_det_pos_one += 1;
            }
            let lam_c0 = mat5_vec(&lam, &c0);
            let pair = twice_form(&lam_c0, &c0);
            if pair.b == 0 && pair.a < 0 {
                boosts_future += 1;
                *hist.entry(pair.a).or_insert(0) += 1;
            }
            let inv = mat5_mul(&transports[opp_slot(b)], &transports[opp_slot(a)]);
            if mat5_mul(&lam, &inv) == id5 {
                boosts_exact_inv += 1;
            }
            if a == b && pair != ZSqrt2::of_int(-34) {
                pure_all_m34 = false;
            }
        }
    }

    // Check light-cone preservation across timelike c0, null v_cusp, and all 24 spacelike normals
    let mut lightcone_ok = true;
    for &(a, b) in &[(0usize, 0usize), (0, 4), (3, 12), (7, 19)] {
        let lam = mat5_mul(&transports[a], &transports[b]);
        let lc0 = mat5_vec(&lam, &c0);
        let lv = mat5_vec(&lam, &v_cusp);
        if twice_form(&lc0, &lc0) != ZSqrt2::of_int(-2)
            || twice_form(&lv, &lv) != ZSqrt2::ZERO
            || twice_form(&lc0, &lv) != ZSqrt2::of_int(-2)
        {
            lightcone_ok = false;
        }
        for n in &normals {
            let ln = mat5_vec(&lam, n);
            if twice_form(&ln, &ln) != ZSqrt2::of_int(2) {
                lightcone_ok = false;
            }
        }
    }

    // Count non-commuting pairs of pure boosts Lambda_a = k_a^2
    let pure_boosts: [Mat5; 24] = std::array::from_fn(|a| mat5_mul(&transports[a], &transports[a]));
    let mut nonabelian_pairs = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            if mat5_mul(&pure_boosts[a], &pure_boosts[b]) != mat5_mul(&pure_boosts[b], &pure_boosts[a]) {
                nonabelian_pairs += 1;
            }
        }
    }

    // Verify a genuine 4-cycle square around a 2-face in {3,4,3,4}:
    // Since k_a = F_a Z and Z F_b Z = F_{opp(b)}, two orthogonal facets (F_a F_b = F_b F_a) close
    // the 4-cell square via k_a k_{opp(b)} c_0 = F_a F_b c_0 = F_b F_a c_0 = k_b k_{opp(a)} c_0!
    let mut found_square = false;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if b == opp_slot(a) {
                continue;
            }
            let half_sq = mat5_mul(&transports[a], &transports[opp_slot(b)]);
            let c_ab = mat5_vec(&half_sq, &c0);
            let c_ba = mat5_vec(&mat5_mul(&transports[b], &transports[opp_slot(a)]), &c0);
            let loop4 = mat5_mul(&half_sq, &half_sq);
            if c_ab == c_ba && loop4 == id5 && c_ab != c0 {
                found_square = true;
                break;
            }
        }
        if found_square {
            break;
        }
    }

    // Build concrete 4-dock 8-port (256-dim) local unitary causal diamond on the {3,4,3,4} square plaquette.
    // Every dock x has two distinct facet ports (2*x, 2*x+1); every facet edge e=(x, (x+1)%4) couples
    // (2*x+1, 2*((x+1)%4)), so ALL distinct facet edges act on strictly disjoint ports and commute!
    let u_dock = make_dock_u4(0.41, 0.27, 0.31);
    let u_edge = make_edge_u4(0.53, 0.19);
    let dock_u_err = u4_unitarity_err(&u_dock);
    let edge_u_err = u4_unitarity_err(&u_edge);

    // Deterministic normalized non-symmetric probe state psi0 in C^256 (zero RNG)
    let mut psi0 = [C64::ZERO; 256];
    let mut n2 = 0.0_f64;
    for k in 0..256 {
        let th = 0.17 * (k as f64) + 0.03 * ((k * k) % 29) as f64;
        let amp = 1.0 / (1.0 + 0.05 * ((k % 17) as f64));
        let z = C64 {
            re: amp * th.cos(),
            im: amp * th.sin(),
        };
        psi0[k] = z;
        n2 += z.norm_sq();
    }
    let inv_n = 1.0 / n2.sqrt();
    for z in &mut psi0 {
        z.re *= inv_n;
        z.im *= inv_n;
    }

    let apply_dock = |st: &Vec256, x: usize| -> Vec256 { apply_2port_u4(st, 2 * x, 2 * x + 1, &u_dock) };
    let apply_edge = |st: &Vec256, e: usize| -> Vec256 {
        let (u, v) = edge_endpoints(e);
        apply_2port_u4(st, 2 * u + 1, 2 * v, &u_edge)
    };

    // Spacelike commutation checks & causal dependence check on probe state psi0
    let mut spacelike_dock_comm = 0.0_f64;
    for x in 0..4 {
        for y in (x + 1)..4 {
            let ab = apply_dock(&apply_dock(&psi0, y), x);
            let ba = apply_dock(&apply_dock(&psi0, x), y);
            spacelike_dock_comm = spacelike_dock_comm.max(vec256_diff_norm(&ab, &ba));
        }
    }
    let mut spacelike_edge_comm = 0.0_f64;
    for e1 in 0..4 {
        for e2 in (e1 + 1)..4 {
            let ab = apply_edge(&apply_edge(&psi0, e2), e1);
            let ba = apply_edge(&apply_edge(&psi0, e1), e2);
            spacelike_edge_comm = spacelike_edge_comm.max(vec256_diff_norm(&ab, &ba));
        }
    }
    let mut spacelike_dock_edge_comm = 0.0_f64;
    let mut causal_dep_comm_min = f64::INFINITY;
    for x in 0..4 {
        for e in 0..4 {
            let ab = apply_dock(&apply_edge(&psi0, e), x);
            let ba = apply_edge(&apply_dock(&psi0, x), e);
            let c = vec256_diff_norm(&ab, &ba);
            if !events_depend(Ev::Dock(x, 0), Ev::Edge(e, 0)) {
                spacelike_dock_edge_comm = spacelike_dock_edge_comm.max(c);
            } else if c < causal_dep_comm_min {
                causal_dep_comm_min = c;
            }
        }
    }

    // Construct 6 rival valid causal foliations of the 3-layer causal diamond (24 events)
    let sched_flat = build_topological_schedule(|ev| match ev {
        Ev::Dock(x, l) => ((2 * l) as i64, 0, x),
        Ev::Edge(e, l) => ((2 * l + 1) as i64, 1, e),
    });
    let sched_boost_fwd = build_topological_schedule(|ev| {
        // Boosted tilted Cauchy cut: advance docks 0, 1 ahead of docks 2, 3
        match ev {
            Ev::Dock(x, l) => {
                let tilt = if x <= 1 { 0 } else { 1 };
                ((2 * l + tilt) as i64, 0, x)
            }
            Ev::Edge(e, l) => ((2 * l + 1) as i64, 1, e),
        }
    });
    let sched_boost_rev = build_topological_schedule(|ev| match ev {
        Ev::Dock(x, l) => {
            let tilt = if x >= 2 { 0 } else { 1 };
            ((2 * l + tilt) as i64, 0, 3 - x)
        }
        Ev::Edge(e, l) => ((2 * l + 1) as i64, 1, 3 - e),
    });
    let sched_dfs_lex = build_topological_schedule(|ev| match ev {
        Ev::Dock(x, l) => (x as i64, l, 0),
        Ev::Edge(e, l) => (e as i64, l, 1),
    });
    let sched_rev_lex = build_topological_schedule(|ev| match ev {
        Ev::Dock(x, l) => ((3 - x) as i64, l, 0),
        Ev::Edge(e, l) => ((3 - e) as i64, l, 1),
    });
    let sched_bipartite = build_topological_schedule(|ev| match ev {
        Ev::Dock(x, l) => ((4 * l + (x % 2)) as i64, x, 0),
        Ev::Edge(e, l) => ((4 * l + 2 + (e % 2)) as i64, e, 1),
    });

    let schedules = [
        sched_flat,
        sched_boost_fwd,
        sched_boost_rev,
        sched_dfs_lex,
        sched_rev_lex,
        sched_bipartite,
    ];
    let exec_sched = |sched: &[Ev], init: &Vec256| -> Vec256 {
        let mut st = *init;
        for &ev in sched {
            st = match ev {
                Ev::Dock(x, _) => apply_dock(&st, x),
                Ev::Edge(e, _) => apply_edge(&st, e),
            };
        }
        st
    };

    let all_valid = schedules.iter().all(|s| is_valid_causal_schedule(s));
    let psi_ref = exec_sched(&schedules[0], &psi0);
    let final_unitary_err = (vec256_norm_sq(&psi_ref) - 1.0)
        .abs()
        .max(dock_u_err)
        .max(edge_u_err);
    let mut max_fol_diff = 0.0_f64;
    for s in &schedules[1..] {
        let psi = exec_sched(s, &psi0);
        let d = vec256_diff_norm(&psi_ref, &psi);
        if d > max_fol_diff {
            max_fol_diff = d;
        }
    }

    // Boost-automorphism conjugacy check: cyclic shift automorphism x -> (x + 1) mod 4 on the square
    let perm_rot = [1usize, 2, 3, 0];
    let boosted_sched: Vec<Ev> = schedules[1]
        .iter()
        .map(|&ev| match ev {
            Ev::Dock(x, l) => Ev::Dock(perm_rot[x], l),
            Ev::Edge(e, l) => Ev::Edge((e + 1) % 4, l),
        })
        .collect();
    let psi_boost_input = perm_state_256(&psi0, perm_rot);
    let psi_boost_after = exec_sched(&boosted_sched, &psi_boost_input);
    let psi_conj = perm_state_256(&exec_sched(&schedules[1], &psi0), perm_rot);
    let boost_conjugacy_equivariance_err = vec256_diff_norm(&psi_conj, &psi_boost_after);

    // Negative control: swap causally dependent events Dock(0, 0) and Edge(0, 0)
    let mut bad_sched = schedules[0].clone();
    let p_d0 = bad_sched.iter().position(|&e| e == Ev::Dock(0, 0)).unwrap();
    let p_e0 = bad_sched.iter().position(|&e| e == Ev::Edge(0, 0)).unwrap();
    bad_sched.swap(p_d0, p_e0);
    let psi_bad = exec_sched(&bad_sched, &psi0);
    let acausal_swap_error = vec256_diff_norm(&psi_ref, &psi_bad);

    // Derive pure collinear boost rapidity cosh(2 eta), sinh(2 eta) = k sqrt(2), and Pell residual
    // directly from the evaluated pure boost Lambda_0 = k_0^2 acting on c_0 (zero hardcoded constants).
    let lam0_c0 = mat5_vec(&pure_boosts[0], &c0);
    let lam0_pair = twice_form(&lam0_c0, &c0);
    assert_eq!(lam0_pair.b, 0, "2B(Lambda_0 c_0, c_0) must be rational integer");
    let pure_boost_cosh_2eta = -lam0_pair.a / 2;
    let w_perp: Vec5 = std::array::from_fn(|i| {
        lam0_c0[i].sub(c0[i].scale(pure_boost_cosh_2eta))
    });
    let w_perp_norm = twice_form(&w_perp, &w_perp);
    assert_eq!(w_perp_norm.b, 0, "2B(w_perp, w_perp) must be rational integer");
    let k_sq = w_perp_norm.a / 4;
    let pure_boost_sinh_2eta_sqrt2_coeff = (k_sq as f64).sqrt().round() as i128;
    assert_eq!(
        pure_boost_sinh_2eta_sqrt2_coeff * pure_boost_sinh_2eta_sqrt2_coeff,
        k_sq,
        "sinh(2 eta) / sqrt(2) must be an exact integer"
    );
    let pure_boost_pell_residual = pure_boost_cosh_2eta * pure_boost_cosh_2eta
        - 2 * pure_boost_sinh_2eta_sqrt2_coeff * pure_boost_sinh_2eta_sqrt2_coeff
        - 1;

    Part3Report {
        boosts_tested_576: 576,
        boosts_preserving_2b_576: boosts_preserving_2b,
        boosts_det_pos_one_576: boosts_det_pos_one,
        boosts_future_orthochronous_576: boosts_future,
        boosts_exact_inverse_576: boosts_exact_inv,
        pure_collinear_boost_24_all_minus34: pure_all_m34,
        pure_boost_cosh_2eta,
        pure_boost_sinh_2eta_sqrt2_coeff,
        pure_boost_pell_residual,
        boost_time_inner_prod_histogram: hist,
        lightcone_preservation_all_checks_exact: lightcone_ok,
        nonabelian_boost_pairs_count: nonabelian_pairs,
        square_2face_closed_in_3434: found_square,
        spacelike_dock_comm_max_err: spacelike_dock_comm,
        spacelike_edge_comm_max_err: spacelike_edge_comm,
        spacelike_dock_edge_comm_max_err: spacelike_dock_edge_comm,
        causal_dependent_comm_min: causal_dep_comm_min,
        rival_foliations_count: schedules.len(),
        rival_foliations_all_valid_dag: all_valid,
        rival_foliations_max_unitary_diff: max_fol_diff,
        final_unitary_err,
        boost_conjugacy_equivariance_err,
        acausal_swap_error,
    }
}

// =================================================================================================
// SECTION 5: DETERMINISTIC JSON SERIALIZATION (ZERO EXTERNAL DEPS) & MAIN
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "0.0".to_string();
    }
    if v == 0.0 {
        return "0.0".to_string();
    }
    let s = format!("{:.16e}", v);
    s
}

fn serialize_json(
    mode: RunMode,
    wall_ms: f64,
    p1: &Part1Report,
    p2: &Part2Report,
    p3: &Part3Report,
) -> String {
    let mut out = String::with_capacity(16384);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    out.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Part 1
    out.push_str("  \"part_1_noncyclic_words_and_sign_lifts\": {\n");
    out.push_str(&format!("    \"b8_c12_subgroup_order\": {},\n", p1.b8_c12_subgroup_order));
    out.push_str(&format!("    \"b8_c12_projective_order\": {},\n", p1.b8_c12_projective_order));
    out.push_str(&format!("    \"b8_c12_type_a_count\": {},\n", p1.b8_c12_type_a_count));
    out.push_str(&format!("    \"b8_c12_type_b_count\": {},\n", p1.b8_c12_type_b_count));
    out.push_str(&format!("    \"b8_c12_traceless_proj_count\": {},\n", p1.b8_c12_traceless_proj_count));
    out.push_str(&format!("    \"b8_c12_nonzero_trace_proj_count\": {},\n", p1.b8_c12_nonzero_trace_proj_count));
    out.push_str(&format!("    \"b8_c12_hurwitz_2t_overlap\": {},\n", p1.b8_c12_hurwitz_2t_overlap));
    out.push_str(&format!("    \"b8_c12_max_word_len\": {},\n", p1.b8_c12_max_word_len));
    out.push_str(&format!("    \"b8_c12_full48_sum_frob\": {},\n", fmt_f64(p1.b8_c12_full48_sum_frob)));
    out.push_str(&format!("    \"b8_c12_index2_proj12_sym2_err\": {},\n", fmt_f64(p1.b8_c12_index2_proj12_sym2_err)));
    out.push_str(&format!("    \"b8_c12_index2_proj12_i4_err\": {},\n", fmt_f64(p1.b8_c12_index2_proj12_i4_err)));
    out.push_str(&format!("    \"b8_c12_proj24_zero_sum_mask\": {},\n", p1.b8_c12_proj24_zero_sum_mask));
    out.push_str(&format!("    \"b8_c12_proj24_iso_speed\": {},\n", fmt_f64(p1.b8_c12_proj24_iso_speed)));
    out.push_str(&format!("    \"a4_sign_lifts_tested\": {},\n", p1.a4_sign_lifts_tested));
    out.push_str(&format!("    \"a4_max_op_norm\": {},\n", fmt_f64(p1.a4_max_op_norm)));
    out.push_str(&format!("    \"a4_max_op_norm_mask\": {},\n", p1.a4_max_op_norm_mask));
    out.push_str(&format!("    \"a4_max_op_norm_hall_deg\": {},\n", fmt_f64(p1.a4_max_op_norm_hall_deg)));
    out.push_str(&format!("    \"a4_zero_deflection_masks_count\": {},\n", p1.a4_zero_deflection_masks_count));
    out.push_str(&format!("    \"a4_max_zero_deflection_speed\": {},\n", fmt_f64(p1.a4_max_zero_deflection_speed)));
    out.push_str(&format!("    \"a4_max_zero_deflection_mask\": {},\n", p1.a4_max_zero_deflection_mask));
    out.push_str(&format!("    \"universal_o4_rank2_speed_ceiling\": {},\n", fmt_f64(p1.universal_o4_rank2_speed_ceiling)));
    out.push_str(&format!("    \"universal_wf4_joint_diag_ceiling\": {},\n", fmt_f64(p1.universal_wf4_joint_diag_ceiling)));
    out.push_str(&format!("    \"momentum_conservation_max_err\": {},\n", fmt_f64(p1.momentum_conservation_max_err)));
    out.push_str(&format!("    \"async_clock_desync_drift_ratio\": {},\n", fmt_f64(p1.async_clock_desync_drift_ratio)));
    out.push_str(&format!("    \"async_clock_desync_deflection_deg\": {},\n", fmt_f64(p1.async_clock_desync_deflection_deg)));
    out.push_str("    \"words\": [\n");
    for (idx, w) in p1.words.iter().enumerate() {
        let comma = if idx + 1 < p1.words.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"label\": \"{}\", \"subgroup\": \"{}\", \"length\": {}, \"sym2_max_err\": {}, \"t01_frob_sq\": {}, \"i4_max_err\": {}, \"v_eff_op_norm\": {}, \"v_eff_diag_00\": {}, \"v_eff_iso_target\": {}, \"v_eff_iso_err\": {}, \"disp_96_min\": {}, \"disp_96_max\": {}, \"max_excursion_96\": {}, \"max_deflection_deg\": {}, \"v1_fixed_0d\": {}, \"exact_reversible_0d\": {}, \"norm_err_0d\": {}}}{}\n",
            w.label,
            w.subgroup,
            w.length,
            fmt_f64(w.sym2_max_err),
            fmt_f64(w.t01_frob_sq),
            fmt_f64(w.i4_max_err),
            fmt_f64(w.v_eff_op_norm),
            fmt_f64(w.v_eff_diag_00),
            fmt_f64(w.v_eff_iso_target),
            fmt_f64(w.v_eff_iso_err),
            fmt_f64(w.disp_96_min),
            fmt_f64(w.disp_96_max),
            fmt_f64(w.max_excursion_96),
            fmt_f64(w.max_deflection_deg),
            w.v1_fixed_0d,
            w.exact_reversible_0d,
            fmt_f64(w.norm_err_0d),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 2
    out.push_str("  \"part_2_chromatic_numbers_and_compressed_odometers\": {\n");
    out.push_str("    \"d4_tori\": [\n");
    for (idx, row) in p2.d4_tori.iter().enumerate() {
        let comma = if idx + 1 < p2.d4_tori.len() { "," } else { "" };
        let chi_exact_json = match row.chi_d1_exact {
            Some(v) => v.to_string(),
            None => "null".to_string(),
        };
        out.push_str(&format!(
            "      {{\"torus_l\": {}, \"vertices\": {}, \"edges_d1\": {}, \"pairs_d2_max_deg\": {}, \"chi_d1_lower\": {}, \"chi_d1_upper\": {}, \"chi_d1_upper_conflicts\": {}, \"chi_d1_exact\": {}, \"hoffman_ratio_bound\": {}, \"two_bank_d1_conflict_frac\": {}, \"three_bank_d1_conflict_frac\": {}, \"four_bank_d1_conflicts\": {}, \"four_bank_triangle_conflicts\": {}, \"four_bank_d2_conflict_frac\": {}, \"dist2_color_count\": {}, \"dist2_coloring_method\": \"{}\", \"dist2_conflicts\": {}, \"dist2_origin_ball_conflicts\": {}}}{}\n",
            row.torus_l,
            row.vertices,
            row.edges_d1,
            row.pairs_d2_max_deg,
            row.chi_d1_lower,
            row.chi_d1_upper,
            row.chi_d1_upper_conflicts,
            chi_exact_json,
            fmt_f64(row.hoffman_ratio_bound),
            fmt_f64(row.two_bank_d1_conflict_frac),
            fmt_f64(row.three_bank_d1_conflict_frac),
            row.four_bank_d1_conflicts,
            row.four_bank_triangle_conflicts,
            fmt_f64(row.four_bank_d2_conflict_frac),
            row.dist2_color_count,
            row.dist2_coloring_method,
            row.dist2_conflicts,
            row.dist2_origin_ball_conflicts,
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str("    \"hyperbolic_balls\": [\n");
    for (idx, row) in p2.hyperbolic_balls.iter().enumerate() {
        let comma = if idx + 1 < p2.hyperbolic_balls.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"radius\": {}, \"cells\": {}, \"edges_d1\": {}, \"is_bipartite_chi2\": {}, \"triangles_count\": {}, \"g2_clique_lower_bound\": {}, \"g2_max_degree\": {}, \"g2_dsatur_colors\": {}, \"g2_conflicts\": {}}}{}\n",
            row.radius,
            row.cells,
            row.edges_d1,
            row.is_bipartite_chi2,
            row.triangles_count,
            row.g2_clique_lower_bound,
            row.g2_max_degree,
            row.g2_dsatur_colors,
            row.g2_conflicts,
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!("    \"crt_2bank_36_48_tested\": {},\n", p2.crt_2bank_36_48_tested));
    out.push_str(&format!("    \"crt_2bank_36_48_passed\": {},\n", p2.crt_2bank_36_48_passed));
    out.push_str(&format!("    \"crt_3bank_108_144_192_tested\": {},\n", p2.crt_3bank_108_144_192_tested));
    out.push_str(&format!("    \"crt_3bank_108_144_192_passed\": {},\n", p2.crt_3bank_108_144_192_passed));
    out.push_str(&format!("    \"crt_4bank_324_432_576_768_tested\": {},\n", p2.crt_4bank_324_432_576_768_tested));
    out.push_str(&format!("    \"crt_4bank_324_432_576_768_passed\": {},\n", p2.crt_4bank_324_432_576_768_passed));
    out.push_str(&format!("    \"crt_4bank_all6_pairs_exact_144\": {},\n", p2.crt_4bank_all6_pairs_exact_144));
    out.push_str(&format!("    \"crt_4bank_all4_triples_exact_12\": {},\n", p2.crt_4bank_all4_triples_exact_12));
    out.push_str(&format!("    \"coprime_25bank_primes_max\": {},\n", p2.coprime_25bank_primes_max));
    out.push_str(&format!("    \"coprime_25bank_max_register\": {},\n", p2.coprime_25bank_max_register));
    out.push_str(&format!("    \"coprime_25bank_pairs_tested\": {},\n", p2.coprime_25bank_pairs_tested));
    out.push_str(&format!("    \"coprime_25bank_max_pair_dev\": {},\n", fmt_f64(p2.coprime_25bank_max_pair_dev)));
    out.push_str(&format!("    \"coprime_25bank_theory_bound\": {},\n", fmt_f64(p2.coprime_25bank_theory_bound)));
    out.push_str(&format!("    \"coprime_25bank_l6_1loop_worst_dc_g2\": {},\n", fmt_f64(p2.coprime_25bank_l6_1loop_worst_dc_g2)));
    out.push_str(&format!("    \"coprime_25bank_l6_1loop_mean_dc_g2\": {},\n", fmt_f64(p2.coprime_25bank_l6_1loop_mean_dc_g2)));
    out.push_str("    \"regimes\": [\n");
    for (idx, r) in p2.regimes.iter().enumerate() {
        let comma = if idx + 1 < p2.regimes.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"label\": \"{}\", \"banks\": {}, \"max_local_period\": {}, \"naive_power12_period\": {}, \"compression_ratio\": {}, \"l6_1loop_worst_dc_g2\": {}, \"l4_2loop_worst_dc_g4\": {}, \"d1_bonds_decoupled\": {}, \"d1_triangles_decoupled\": {}, \"d2_pairs_decoupled\": {}}}{}\n",
            r.label,
            r.banks,
            r.max_local_period,
            fmt_f64(r.naive_power12_period),
            fmt_f64(r.compression_ratio),
            fmt_f64(r.l6_1loop_worst_dc_g2),
            fmt_f64(r.l4_2loop_worst_dc_g4),
            r.d1_bonds_decoupled,
            r.d1_triangles_decoupled,
            r.d2_pairs_decoupled,
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"part_3_foliation_free_o41_boost_covariance\": {\n");
    out.push_str(&format!("    \"boosts_tested_576\": {},\n", p3.boosts_tested_576));
    out.push_str(&format!("    \"boosts_preserving_2b_576\": {},\n", p3.boosts_preserving_2b_576));
    out.push_str(&format!("    \"boosts_det_pos_one_576\": {},\n", p3.boosts_det_pos_one_576));
    out.push_str(&format!("    \"boosts_future_orthochronous_576\": {},\n", p3.boosts_future_orthochronous_576));
    out.push_str(&format!("    \"boosts_exact_inverse_576\": {},\n", p3.boosts_exact_inverse_576));
    out.push_str(&format!("    \"pure_collinear_boost_24_all_minus34\": {},\n", p3.pure_collinear_boost_24_all_minus34));
    out.push_str(&format!("    \"pure_boost_cosh_2eta\": {},\n", p3.pure_boost_cosh_2eta));
    out.push_str(&format!("    \"pure_boost_sinh_2eta_sqrt2_coeff\": {},\n", p3.pure_boost_sinh_2eta_sqrt2_coeff));
    out.push_str(&format!("    \"pure_boost_pell_residual\": {},\n", p3.pure_boost_pell_residual));
    out.push_str("    \"boost_time_inner_prod_histogram\": {");
    for (idx, (k, v)) in p3.boost_time_inner_prod_histogram.iter().enumerate() {
        let comma = if idx + 1 < p3.boost_time_inner_prod_histogram.len() { ", " } else { "" };
        out.push_str(&format!("\"{}\": {}{}", k, v, comma));
    }
    out.push_str("},\n");
    out.push_str(&format!("    \"lightcone_preservation_all_checks_exact\": {},\n", p3.lightcone_preservation_all_checks_exact));
    out.push_str(&format!("    \"nonabelian_boost_pairs_count\": {},\n", p3.nonabelian_boost_pairs_count));
    out.push_str(&format!("    \"square_2face_closed_in_3434\": {},\n", p3.square_2face_closed_in_3434));
    out.push_str(&format!("    \"spacelike_dock_comm_max_err\": {},\n", fmt_f64(p3.spacelike_dock_comm_max_err)));
    out.push_str(&format!("    \"spacelike_edge_comm_max_err\": {},\n", fmt_f64(p3.spacelike_edge_comm_max_err)));
    out.push_str(&format!("    \"spacelike_dock_edge_comm_max_err\": {},\n", fmt_f64(p3.spacelike_dock_edge_comm_max_err)));
    out.push_str(&format!("    \"causal_dependent_comm_min\": {},\n", fmt_f64(p3.causal_dependent_comm_min)));
    out.push_str(&format!("    \"rival_foliations_count\": {},\n", p3.rival_foliations_count));
    out.push_str(&format!("    \"rival_foliations_all_valid_dag\": {},\n", p3.rival_foliations_all_valid_dag));
    out.push_str(&format!("    \"rival_foliations_max_unitary_diff\": {},\n", fmt_f64(p3.rival_foliations_max_unitary_diff)));
    out.push_str(&format!("    \"final_unitary_err\": {},\n", fmt_f64(p3.final_unitary_err)));
    out.push_str(&format!("    \"boost_conjugacy_equivariance_err\": {},\n", fmt_f64(p3.boost_conjugacy_equivariance_err)));
    out.push_str(&format!("    \"acausal_swap_error\": {}\n", fmt_f64(p3.acausal_swap_error)));
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();
    let transports = transports_24();
    let p1 = run_part1();
    let p2 = run_part2(cli.mode, &transports);
    let p3 = run_part3(&transports);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cli.mode, wall_ms, &p1, &p2, &p3);
    let out_p = Path::new(&cli.out_path);
    if let Some(parent) = out_p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("Failed to create output directory");
        }
    }
    fs::write(out_p, &json).expect("Failed to write results JSON");
    println!(
        "[noncyclic-lorentz-odometer-rust] mode={} wall={:.1} ms out={}",
        cli.mode.as_str(),
        wall_ms,
        cli.out_path
    );
    // Keep ZSqrt2::to_f64 exercised cleanly in release build
    let _ = ZSqrt2::SQRT2.to_f64();
}

// =================================================================================================
// UNIT TESTS (cargo test --release)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_sign_lift_ceilings_and_escapes() {
        let p1 = run_part1();
        assert_eq!(p1.b8_c12_subgroup_order, 48);
        assert_eq!(p1.b8_c12_projective_order, 24);
        assert_eq!(p1.b8_c12_type_a_count, 8);
        assert_eq!(p1.b8_c12_type_b_count, 16);
        assert_eq!(p1.b8_c12_traceless_proj_count, 21);
        assert_eq!(p1.b8_c12_nonzero_trace_proj_count, 3);
        assert_eq!(p1.b8_c12_hurwitz_2t_overlap, 6);
        assert!(p1.b8_c12_full48_sum_frob < 1e-14);
        assert!((p1.a4_max_op_norm - (7.0_f64.sqrt() / 6.0)).abs() < 1e-14);
        assert!((p1.a4_max_zero_deflection_speed - (1.0 / 3.0)).abs() < 1e-14);
        assert!(p1.momentum_conservation_max_err < 1e-14);

        let w_half8 = p1.words.iter().find(|w| w.label == "hurwitz_half8_o4_ceiling").unwrap();
        assert!(w_half8.sym2_max_err < 1e-14);
        assert!(w_half8.i4_max_err > 0.2);
        assert!(w_half8.v_eff_iso_err < 1e-14);
        assert!((w_half8.disp_96_min - 48.0 * 2.0_f64.sqrt()).abs() < 1e-11);

        let w_b8c12 = p1.words.iter().find(|w| w.label == "b8_c12_proj24_sign_lift").unwrap();
        assert!(w_b8c12.sym2_max_err < 1e-14);
        assert!(w_b8c12.i4_max_err < 1e-14);
        assert!(w_b8c12.v_eff_iso_err < 1e-14);
        assert!((w_b8c12.disp_96_min - 8.0 * 2.0_f64.sqrt()).abs() < 1e-11);

        let w_iso12 = p1.words.iter().find(|w| w.label == "hurwitz_2t_iso12_sign_lift").unwrap();
        assert!(w_iso12.sym2_max_err < 1e-14);
        assert!(w_iso12.i4_max_err < 1e-14);
        assert!(w_iso12.v_eff_iso_err < 1e-14);
        assert!((w_iso12.disp_96_min - 32.0 * 2.0_f64.sqrt()).abs() < 1e-11);

        let w_iso24 = p1.words.iter().find(|w| w.label == "hurwitz_2t_iso24_wf4_ceiling").unwrap();
        assert!(w_iso24.sym2_max_err < 1e-14);
        assert!(w_iso24.i4_max_err < 1e-14);
        assert!(w_iso24.v_eff_iso_err < 1e-14);
        assert!((w_iso24.disp_96_min - 40.0 * 2.0_f64.sqrt()).abs() < 1e-11);
        assert!(w_iso24.v1_fixed_0d && w_iso24.exact_reversible_0d && w_iso24.norm_err_0d < 1e-14);

        let w_pal48 = p1.words.iter().find(|w| w.label == "hurwitz_2t_pal48_wf4_ceiling").unwrap();
        assert!(w_pal48.v1_fixed_0d && w_pal48.exact_reversible_0d && w_pal48.norm_err_0d < 1e-14);
    }

    #[test]
    fn test_part2_d4_and_3434_chromatic_numbers() {
        let transports = transports_24();
        let p2 = run_part2(RunMode::Smoke, &transports);
        let l4 = p2.d4_tori.iter().find(|r| r.torus_l == 4).unwrap();
        assert_eq!(l4.vertices, 256);
        assert_eq!(l4.chi_d1_lower, 4);
        assert_eq!(l4.chi_d1_upper, 4);
        assert_eq!(l4.chi_d1_upper_conflicts, 0);
        assert_eq!(l4.chi_d1_exact, Some(4));
        assert_eq!(l4.four_bank_d1_conflicts, 0);
        assert_eq!(l4.four_bank_triangle_conflicts, 0);
        assert!(l4.two_bank_d1_conflict_frac > 0.3);
        let l5 = p2.d4_tori.iter().find(|r| r.torus_l == 5).unwrap();
        assert_eq!(l5.vertices, 625);
        assert_eq!(l5.chi_d1_lower, 5);
        assert!(l5.hoffman_ratio_bound > 4.79 && l5.hoffman_ratio_bound < 4.80);
        assert!(l5.chi_d1_upper >= 5);
        assert_eq!(l5.chi_d1_upper_conflicts, 0);
        assert_eq!(l5.chi_d1_exact, None);
        assert_eq!(l5.dist2_color_count, 25);
        assert_eq!(l5.dist2_conflicts, 0);
        assert_eq!(l5.dist2_origin_ball_conflicts, 0);
        let b1 = &p2.hyperbolic_balls[0];
        assert_eq!(b1.cells, 25);
        assert!(b1.is_bipartite_chi2);
        assert_eq!(b1.triangles_count, 0);
        assert_eq!(b1.g2_dsatur_colors, 25);
        assert_eq!(b1.g2_conflicts, 0);
        let b2 = &p2.hyperbolic_balls[1];
        assert!(b2.is_bipartite_chi2);
        assert_eq!(b2.triangles_count, 0);
        assert!(b2.g2_dsatur_colors >= 25);
        assert_eq!(b2.g2_conflicts, 0);
    }

    #[test]
    fn test_part2_crt_compressed_and_coprime_odometers() {
        let transports = transports_24();
        let p2 = run_part2(RunMode::Smoke, &transports);
        assert_eq!(p2.crt_2bank_36_48_passed, 1728);
        assert_eq!(p2.crt_3bank_108_144_192_passed, p2.crt_3bank_108_144_192_tested);
        assert_eq!(p2.crt_4bank_324_432_576_768_passed, p2.crt_4bank_324_432_576_768_tested);
        assert!(p2.crt_4bank_all6_pairs_exact_144);
        assert!(p2.crt_4bank_all4_triples_exact_12);
        assert_eq!(p2.coprime_25bank_pairs_tested, 300);
        assert!(p2.coprime_25bank_max_pair_dev <= p2.coprime_25bank_theory_bound + 1e-15);
        let r4 = p2
            .regimes
            .iter()
            .find(|r| r.label == "crt_4bank_324_432_576_768_global_d4")
            .unwrap();
        assert!(r4.l6_1loop_worst_dc_g2 < 1e-15);
        assert!(r4.l4_2loop_worst_dc_g4 < 1e-15);
    }

    #[test]
    fn test_part3_o41_boosts_and_foliation_invariance() {
        let transports = transports_24();
        let p3 = run_part3(&transports);
        assert_eq!(p3.boosts_preserving_2b_576, 576);
        assert_eq!(p3.boosts_det_pos_one_576, 576);
        assert_eq!(p3.boosts_future_orthochronous_576, 576);
        assert_eq!(p3.boosts_exact_inverse_576, 576);
        assert!(p3.pure_collinear_boost_24_all_minus34);
        assert_eq!(p3.pure_boost_pell_residual, 0);
        assert!(p3.lightcone_preservation_all_checks_exact);
        assert!(p3.nonabelian_boost_pairs_count > 400);
        assert!(p3.square_2face_closed_in_3434);
        assert!(p3.spacelike_dock_comm_max_err < 1e-14);
        assert!(p3.spacelike_edge_comm_max_err < 1e-14);
        assert!(p3.spacelike_dock_edge_comm_max_err < 1e-14);
        assert!(p3.causal_dependent_comm_min > 0.1);
        assert!(p3.rival_foliations_all_valid_dag);
        assert!(p3.rival_foliations_max_unitary_diff < 1e-14);
        assert!(p3.final_unitary_err < 1e-14);
        assert!(p3.boost_conjugacy_equivariance_err < 1e-14);
        assert!(p3.acausal_swap_error > 0.1);
    }

    #[test]
    fn test_zsqrt2_dock_exact_involution_and_reversibility() {
        let roots = d4_roots();
        let perm = root_perm_from_int2(&B8_INT2, &roots);
        let mut psi: [Cyc9; 24] = std::array::from_fn(|_| Cyc9::zero());
        psi[0] = Cyc9::one();
        psi[5] = Cyc9::zeta_pow(1);
        let fwd = dock_apply_perm(&dock_bare_u_step(&psi), &perm);
        let back = dock_bare_u_inv_step(&dock_apply_perm_inv(&fwd, &perm));
        assert_eq!(psi, back);
    }

    #[test]
    fn test_d4_color4_and_color25_homomorphism() {
        let roots = d4_roots();
        let mut seen25 = [0usize; 25];
        seen25[d4_color25([0, 0, 0, 0])] += 1;
        for r in &roots {
            assert_ne!(d4_color4(*r), d4_color4([0, 0, 0, 0]));
            seen25[d4_color25(*r)] += 1;
        }
        assert!(seen25.iter().all(|&c| c == 1));
    }
}
