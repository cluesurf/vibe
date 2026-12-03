// Deterministic Euclidean EPRL SU(2) x SU(2) 4-Simplex Spin-Foam Amplitude Engine,
// Indefinite 24-Cell 4D Regge Einstein-Hilbert Hessian and Inertia-Preserving Schur RG,
// and Finite-Qubit Unitary Scrambling-and-Evaporation Hayden-Preskill Page Curve,
// Kinematic QES Ceiling, and Petz Transpose Interior Decoding Engine.
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, FORMATTING, COMPLEX ARITHMETIC & EXACT BIGINT PRIMITIVES
// =========================================================================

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
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = RunMode::Smoke;
            }
            "--full" => {
                mode = RunMode::Full;
            }
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

/// Fail-closed scientific formatter snapping sub-1e-15 residuals to clean "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

/// Fail-closed scientific formatter preserving genuinely tiny non-zero physical amplitudes.
fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn zero() -> Self {
        C64 { re: 0.0, im: 0.0 }
    }

    #[inline]
    fn one() -> Self {
        C64 { re: 1.0, im: 0.0 }
    }

    #[inline]
    fn cis(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }

    fn pow_u32(self, mut e: u32) -> Self {
        let mut base = self;
        let mut acc = C64::one();
        while e > 0 {
            if (e & 1) == 1 {
                acc = acc.mul(base);
            }
            base = base.mul(base);
            e >>= 1;
        }
        acc
    }
}

/// Exact arbitrary-precision unsigned integer in base 10^9 for cancellation-free Racah sums.
#[derive(Clone, Debug, PartialEq, Eq)]
struct BigUint {
    limbs: Vec<u32>,
}

const BIG_BASE: u64 = 1_000_000_000;

impl BigUint {
    fn zero() -> Self {
        BigUint { limbs: Vec::new() }
    }

    fn from_u64(mut v: u64) -> Self {
        let mut limbs = Vec::new();
        while v > 0 {
            limbs.push((v % BIG_BASE) as u32);
            v /= BIG_BASE;
        }
        BigUint { limbs }
    }

    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn trim(&mut self) {
        while let Some(&0) = self.limbs.last() {
            self.limbs.pop();
        }
    }

    fn mul_u64(&mut self, m: u64) {
        if m == 0 || self.is_zero() {
            self.limbs.clear();
            return;
        }
        if m == 1 {
            return;
        }
        let mut carry: u128 = 0;
        let m128 = m as u128;
        let base128 = BIG_BASE as u128;
        for limb in &mut self.limbs {
            let cur = (*limb as u128) * m128 + carry;
            *limb = (cur % base128) as u32;
            carry = cur / base128;
        }
        while carry > 0 {
            self.limbs.push((carry % base128) as u32);
            carry /= base128;
        }
    }

    fn cmp_mag(&self, other: &Self) -> std::cmp::Ordering {
        if self.limbs.len() != other.limbs.len() {
            return self.limbs.len().cmp(&other.limbs.len());
        }
        for i in (0..self.limbs.len()).rev() {
            if self.limbs[i] != other.limbs[i] {
                return self.limbs[i].cmp(&other.limbs[i]);
            }
        }
        std::cmp::Ordering::Equal
    }

    fn add(&self, other: &Self) -> Self {
        let n = self.limbs.len().max(other.limbs.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let a = self.limbs.get(i).copied().unwrap_or(0) as u64;
            let b = other.limbs.get(i).copied().unwrap_or(0) as u64;
            let s = a + b + carry;
            out.push((s % BIG_BASE) as u32);
            carry = s / BIG_BASE;
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        let mut res = BigUint { limbs: out };
        res.trim();
        res
    }

    fn sub_ge(&self, other: &Self) -> Self {
        let mut out = Vec::with_capacity(self.limbs.len());
        let mut borrow = 0i64;
        for i in 0..self.limbs.len() {
            let a = self.limbs[i] as i64;
            let b = other.limbs.get(i).copied().unwrap_or(0) as i64;
            let mut diff = a - b - borrow;
            if diff < 0 {
                diff += BIG_BASE as i64;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(diff as u32);
        }
        assert_eq!(borrow, 0, "BigUint::sub_ge underflow");
        let mut res = BigUint { limbs: out };
        res.trim();
        res
    }

    /// Exact natural logarithm ln(self) accurate to full 53-bit f64 precision.
    fn to_ln_f64(&self) -> f64 {
        assert!(!self.is_zero(), "ln(0) undefined");
        let n = self.limbs.len();
        let top = self.limbs[n - 1] as f64;
        let mut mant = top;
        let mut scale = 1.0_f64;
        let base_f = BIG_BASE as f64;
        let take = n.min(3);
        for k in 1..take {
            scale /= base_f;
            mant += (self.limbs[n - 1 - k] as f64) * scale;
        }
        mant.ln() + ((n - 1) as f64) * base_f.ln()
    }
}

#[derive(Clone, Debug)]
struct BigInt {
    neg: bool,
    mag: BigUint,
}

impl BigInt {
    fn zero() -> Self {
        BigInt {
            neg: false,
            mag: BigUint::zero(),
        }
    }

    fn add_signed(&mut self, neg: bool, mag: &BigUint) {
        if mag.is_zero() {
            return;
        }
        if self.mag.is_zero() {
            self.neg = neg;
            self.mag = mag.clone();
            return;
        }
        if self.neg == neg {
            self.mag = self.mag.add(mag);
        } else {
            match self.mag.cmp_mag(mag) {
                std::cmp::Ordering::Greater => {
                    self.mag = self.mag.sub_ge(mag);
                }
                std::cmp::Ordering::Less => {
                    self.mag = mag.sub_ge(&self.mag);
                    self.neg = neg;
                }
                std::cmp::Ordering::Equal => {
                    self.mag = BigUint::zero();
                    self.neg = false;
                }
            }
        }
    }
}

// =========================================================================
// PART 1: EXACT EUCLIDEAN EPRL SU(2)_+ x SU(2)_- 4-SIMPLEX SPIN-FOAM ENGINE
// =========================================================================

fn build_ln_fact(n_max: usize) -> Vec<f64> {
    let mut t = vec![0.0_f64; n_max + 1];
    for n in 1..=n_max {
        t[n] = t[n - 1] + (n as f64).ln();
    }
    t
}

#[inline]
fn tri_ok(a: usize, b: usize, c: usize) -> bool {
    ((a + b + c) & 1) == 0 && a + b >= c && b + c >= a && c + a >= b
}

#[inline]
fn ln_delta_tri(a: usize, b: usize, c: usize, ln_fact: &[f64]) -> f64 {
    let s = (a + b + c) / 2;
    0.5 * (ln_fact[s - a] + ln_fact[s - b] + ln_fact[s - c] - ln_fact[s + 1])
}

/// Exact BigInt SU(2) Wigner 3j symbol (j1 j2 j3 / m1 m2 m3) with doubled integer arguments.
fn wigner_3j_exact(
    j1_2: usize,
    j2_2: usize,
    j3_2: usize,
    m1_2: isize,
    m2_2: isize,
    m3_2: isize,
    ln_fact: &[f64],
) -> f64 {
    if !tri_ok(j1_2, j2_2, j3_2) {
        return 0.0;
    }
    if m1_2 + m2_2 + m3_2 != 0 {
        return 0.0;
    }
    let j1i = j1_2 as isize;
    let j2i = j2_2 as isize;
    let j3i = j3_2 as isize;
    if m1_2.abs() > j1i || m2_2.abs() > j2i || m3_2.abs() > j3i {
        return 0.0;
    }
    if ((j1i + m1_2) & 1) != 0 || ((j2i + m2_2) & 1) != 0 || ((j3i + m3_2) & 1) != 0 {
        return 0.0;
    }

    let a1 = ((j1i + m1_2) / 2) as usize;
    let a2 = ((j1i - m1_2) / 2) as usize;
    let b1 = ((j2i + m2_2) / 2) as usize;
    let b2 = ((j2i - m2_2) / 2) as usize;
    let c1 = ((j3i + m3_2) / 2) as usize;
    let c2 = ((j3i - m3_2) / 2) as usize;
    let s = (j1_2 + j2_2 + j3_2) / 2;
    let d3 = s - j3_2;

    let e1 = (j3i - j2i + m1_2) / 2;
    let e2 = (j3i - j1i - m2_2) / 2;
    let t_min = 0isize.max(-e1).max(-e2) as usize;
    let t_max = d3.min(a2).min(b1);
    if t_min > t_max {
        return 0.0;
    }

    let h1 = (e1 + t_max as isize) as usize;
    let h2 = (e2 + t_max as isize) as usize;
    let h3 = d3 - t_min;
    let h4 = a2 - t_min;
    let h5 = b1 - t_min;

    let mut acc = BigInt::zero();
    for t in t_min..=t_max {
        let mut term = BigUint::from_u64(1);
        let d_e1 = (e1 + t as isize) as usize;
        let d_e2 = (e2 + t as isize) as usize;
        for &(hi, lo) in &[
            (t_max, t),
            (h1, d_e1),
            (h2, d_e2),
            (h3, d3 - t),
            (h4, a2 - t),
            (h5, b1 - t),
        ] {
            for x in (lo + 1)..=hi {
                term.mul_u64(x as u64);
            }
        }
        acc.add_signed((t & 1) == 1, &term);
    }

    if acc.mag.is_zero() {
        return 0.0;
    }

    let ln_pref = ln_delta_tri(j1_2, j2_2, j3_2, ln_fact)
        + 0.5
            * (ln_fact[a1]
                + ln_fact[a2]
                + ln_fact[b1]
                + ln_fact[b2]
                + ln_fact[c1]
                + ln_fact[c2]);
    let ln_m = ln_fact[t_max] + ln_fact[h1] + ln_fact[h2] + ln_fact[h3] + ln_fact[h4] + ln_fact[h5];
    let mag_val = (ln_pref + acc.mag.to_ln_f64() - ln_m).exp();
    let phase_neg = (((j1i - j2i - m3_2) / 2).rem_euclid(2)) == 1;
    if acc.neg ^ phase_neg {
        -mag_val
    } else {
        mag_val
    }
}

/// Exact BigInt SU(2) Wigner 6j symbol {a/2 b/2 c/2 | d/2 e/2 f/2}.
fn wigner_6j_exact(
    a: usize,
    b: usize,
    c: usize,
    d: usize,
    e: usize,
    f: usize,
    ln_fact: &[f64],
) -> f64 {
    if !tri_ok(a, b, c) || !tri_ok(a, e, f) || !tri_ok(d, b, f) || !tri_ok(d, e, c) {
        return 0.0;
    }
    let k1 = (a + b + c) / 2;
    let k2 = (a + e + f) / 2;
    let k3 = (d + b + f) / 2;
    let k4 = (d + e + c) / 2;
    let m1 = (a + b + d + e) / 2;
    let m2 = (b + c + e + f) / 2;
    let m3 = (c + a + f + d) / 2;

    let t_min = k1.max(k2).max(k3).max(k4);
    let t_max = m1.min(m2).min(m3);
    if t_min > t_max {
        return 0.0;
    }

    let mut acc = BigInt::zero();
    for t in t_min..=t_max {
        let mut term = BigUint::from_u64(1);
        for x in 2..=(t + 1) {
            term.mul_u64(x as u64);
        }
        for &(hi, lo) in &[
            (t_max - k1, t - k1),
            (t_max - k2, t - k2),
            (t_max - k3, t - k3),
            (t_max - k4, t - k4),
            (m1 - t_min, m1 - t),
            (m2 - t_min, m2 - t),
            (m3 - t_min, m3 - t),
        ] {
            for x in (lo + 1)..=hi {
                term.mul_u64(x as u64);
            }
        }
        acc.add_signed((t & 1) == 1, &term);
    }

    if acc.mag.is_zero() {
        return 0.0;
    }

    let ln_delta = ln_delta_tri(a, b, c, ln_fact)
        + ln_delta_tri(a, e, f, ln_fact)
        + ln_delta_tri(d, b, f, ln_fact)
        + ln_delta_tri(d, e, c, ln_fact);
    let ln_m = ln_fact[t_max - k1]
        + ln_fact[t_max - k2]
        + ln_fact[t_max - k3]
        + ln_fact[t_max - k4]
        + ln_fact[m1 - t_min]
        + ln_fact[m2 - t_min]
        + ln_fact[m3 - t_min];
    let mag_val = (ln_delta + acc.mag.to_ln_f64() - ln_m).exp();
    if acc.neg {
        -mag_val
    } else {
        mag_val
    }
}

/// Exact SU(2) Wigner 9j symbol via exact BigInt-6j triple contraction (Varshalovich 10.2.4.20).
#[allow(clippy::too_many_arguments)]
fn wigner_9j_exact(
    j11: usize,
    j12: usize,
    j13: usize,
    j21: usize,
    j22: usize,
    j23: usize,
    j31: usize,
    j32: usize,
    j33: usize,
    ln_fact: &[f64],
) -> f64 {
    if !tri_ok(j11, j12, j13)
        || !tri_ok(j21, j22, j23)
        || !tri_ok(j31, j32, j33)
        || !tri_ok(j11, j21, j31)
        || !tri_ok(j12, j22, j32)
        || !tri_ok(j13, j23, j33)
    {
        return 0.0;
    }
    // Exact row/column-swap antisymmetry: swapping two rows or columns multiplies by (-1)^S,
    // so identical rows or columns with odd total spin sum S = sum2 / 2 vanish identically.
    let sum2 = j11 + j12 + j13 + j21 + j22 + j23 + j31 + j32 + j33;
    if ((sum2 / 2) & 1) == 1 {
        let dup_row = (j11 == j21 && j12 == j22 && j13 == j23)
            || (j11 == j31 && j12 == j32 && j13 == j33)
            || (j21 == j31 && j22 == j32 && j23 == j33);
        let dup_col = (j11 == j12 && j21 == j22 && j31 == j32)
            || (j11 == j13 && j21 == j23 && j31 == j33)
            || (j12 == j13 && j22 == j23 && j32 == j33);
        if dup_row || dup_col {
            return 0.0;
        }
    }
    let lo1 = j11.abs_diff(j33);
    let hi1 = j11 + j33;
    let lo2 = j21.abs_diff(j32);
    let hi2 = j21 + j32;
    let lo3 = j12.abs_diff(j23);
    let hi3 = j12 + j23;

    let parity = (j11 + j33) & 1;
    if ((j21 + j32) & 1) != parity || ((j12 + j23) & 1) != parity {
        return 0.0;
    }
    let mut x_min = lo1.max(lo2).max(lo3);
    let x_max = hi1.min(hi2).min(hi3);
    if x_min > x_max {
        return 0.0;
    }
    if (x_min & 1) != parity {
        x_min += 1;
    }

    let mut total = 0.0_f64;
    let mut x = x_min;
    while x <= x_max {
        let a = wigner_6j_exact(j11, j21, j31, j32, j33, x, ln_fact);
        if a != 0.0 {
            let b = wigner_6j_exact(j12, j22, j32, j21, x, j23, ln_fact);
            if b != 0.0 {
                let c = wigner_6j_exact(j13, j23, j33, x, j11, j12, ln_fact);
                if c != 0.0 {
                    let sign = if (x & 1) == 1 { -1.0 } else { 1.0 };
                    total += sign * ((x + 1) as f64) * a * b * c;
                }
            }
        }
        x += 2;
    }
    total
}

/// Exact Euclidean EPRL 4-valent tetrahedral booster fusion coefficient f_gamma(j | i^+, i^- | i)
/// using exact 9j x 9j algebraic contraction of Y_gamma^{\otimes 4} on orthonormal intertwiners.
#[allow(clippy::too_many_arguments)]
fn eprl_booster_fusion(
    jp: [usize; 4],
    jm: [usize; 4],
    j: [usize; 4],
    ip: usize,
    im: usize,
    i_tot: usize,
    ln_fact: &[f64],
) -> f64 {
    if !tri_ok(ip, im, i_tot)
        || !tri_ok(jp[0], jp[1], ip)
        || !tri_ok(jp[2], jp[3], ip)
        || !tri_ok(jm[0], jm[1], im)
        || !tri_ok(jm[2], jm[3], im)
        || !tri_ok(j[0], j[1], i_tot)
        || !tri_ok(j[2], j[3], i_tot)
    {
        return 0.0;
    }
    let n1 = wigner_9j_exact(jp[0], jm[0], j[0], jp[1], jm[1], j[1], ip, im, i_tot, ln_fact);
    if n1 == 0.0 {
        return 0.0;
    }
    let n2 = wigner_9j_exact(jp[2], jm[2], j[2], jp[3], jm[3], j[3], ip, im, i_tot, ln_fact);
    if n2 == 0.0 {
        return 0.0;
    }
    let dim_prod = ((j[0] + 1) as f64)
        * ((j[1] + 1) as f64)
        * ((j[2] + 1) as f64)
        * ((j[3] + 1) as f64)
        * ((ip + 1) as f64)
        * ((im + 1) as f64)
        * ((i_tot + 1) as f64);
    dim_prod.sqrt() * n1 * n2
}

/// Exact unnormalized Moebius-ladder 5-6j sum S(j2 | i2) = sum_x (2x+1) prod_{k=0}^4 f_k(x).
/// With cyclic tetrahedral face order [(a+4)%5, (a+2)%5, (a+1)%5, (a+3)%5], the exact K_5
/// contraction of 5 orthonormal 4-valent 3j intertwiners equals +/- [prod_a sqrt(i2[a]+1)] * S.
fn wigner_15j_sum_raw(j2: &[[usize; 5]; 5], i2: &[usize; 5], ln_fact: &[f64]) -> f64 {
    let e = [
        i2[0],    // e0
        j2[0][1], // e1
        i2[1],    // e2
        j2[1][2], // e3
        i2[2],    // e4
        j2[2][3], // e5
        i2[3],    // e6
        j2[3][4], // e7
        i2[4],    // e8
        j2[0][4], // e9
    ];
    let r = [j2[0][2], j2[0][3], j2[1][3], j2[1][4], j2[2][4]];

    let mut x2_min = 0usize;
    let mut x2_max = usize::MAX;
    let parity = (e[0] + e[5]) & 1;
    for k in 0..5 {
        let a = e[k];
        let b = e[k + 5];
        if ((a + b) & 1) != parity {
            return 0.0;
        }
        x2_min = x2_min.max(a.abs_diff(b));
        x2_max = x2_max.min(a + b);
    }
    if x2_min > x2_max {
        return 0.0;
    }
    if (x2_min & 1) != parity {
        x2_min += 1;
    }

    let mut total = 0.0_f64;
    let mut x2 = x2_min;
    while x2 <= x2_max {
        let f0 = wigner_6j_exact(e[9], e[0], r[0], e[5], e[4], x2, ln_fact);
        if f0 != 0.0 {
            let f1 = wigner_6j_exact(e[0], e[1], r[1], e[6], e[5], x2, ln_fact);
            if f1 != 0.0 {
                let f2 = wigner_6j_exact(e[1], e[2], r[2], e[7], e[6], x2, ln_fact);
                if f2 != 0.0 {
                    let f3 = wigner_6j_exact(e[2], e[3], r[3], e[8], e[7], x2, ln_fact);
                    if f3 != 0.0 {
                        let f4 = wigner_6j_exact(e[3], e[4], r[4], e[9], e[8], x2, ln_fact);
                        if f4 != 0.0 {
                            total += ((x2 + 1) as f64) * f0 * f1 * f2 * f3 * f4;
                        }
                    }
                }
            }
        }
        x2 += 2;
    }
    total
}

/// Cyclic face-order table for each tetrahedron a = 0..4 matching wigner_15j_sum_raw:
/// tet a couples (f0, f1) -- i_a -- (f2, f3) with [ (a+4)%5, (a+2)%5, (a+1)%5, (a+3)%5 ].
const TET_FACE_ORDER: [[usize; 4]; 5] = [
    [4, 2, 1, 3],
    [0, 3, 2, 4],
    [1, 4, 3, 0],
    [2, 0, 4, 1],
    [3, 1, 0, 2],
];

/// Compute SU(2) coherent state |j, n> components for m2 = -j2, -j2+2, ..., +j2.
fn su2_coherent_ket(j2: usize, n: [f64; 3], ln_fact: &[f64]) -> Vec<C64> {
    let nz = n[2].clamp(-1.0, 1.0);
    let theta = nz.acos();
    let phi = n[1].atan2(n[0]);
    let u = C64::cis(-0.5 * phi).scale((0.5 * theta).cos());
    let v = C64::cis(0.5 * phi).scale((0.5 * theta).sin());
    let mut ket = Vec::with_capacity(j2 + 1);
    for idx in 0..=j2 {
        // idx = j + m, so j - m = j2 - idx
        let ln_binom = ln_fact[j2] - ln_fact[idx] - ln_fact[j2 - idx];
        let pref = (0.5 * ln_binom).exp();
        let val = u.pow_u32(idx as u32).mul(v.pow_u32((j2 - idx) as u32)).scale(pref);
        ket.push(val);
    }
    ket
}

/// Admissible doubled intertwiner values i2 for 4 spins (j0, j1) -- i -- (j2, j3).
fn intertwiner_values(j: [usize; 4]) -> Vec<usize> {
    let p1 = (j[0] + j[1]) & 1;
    let p2 = (j[2] + j[3]) & 1;
    if p1 != p2 {
        return Vec::new();
    }
    let lo = j[0].abs_diff(j[1]).max(j[2].abs_diff(j[3]));
    let hi = (j[0] + j[1]).min(j[2] + j[3]);
    let mut out = Vec::new();
    let mut i2 = lo;
    if (i2 & 1) != p1 {
        i2 += 1;
    }
    while i2 <= hi {
        out.push(i2);
        i2 += 2;
    }
    out
}

/// Compute unnormalized and normalized Livine-Speziale coherent intertwiner overlaps
/// c_raw(i) = <I^{(i)} | (j0,n0), (j1,n1), (j2,n2), (j3,n3)> and norm N = sqrt(sum |c_raw|^2).
fn coherent_intertwiner(
    j: [usize; 4],
    normals: [[f64; 3]; 4],
    ln_fact: &[f64],
) -> (Vec<usize>, Vec<C64>, Vec<C64>, f64) {
    let ivals = intertwiner_values(j);
    let kets: [Vec<C64>; 4] = [
        su2_coherent_ket(j[0], normals[0], ln_fact),
        su2_coherent_ket(j[1], normals[1], ln_fact),
        su2_coherent_ket(j[2], normals[2], ln_fact),
        su2_coherent_ket(j[3], normals[3], ln_fact),
    ];

    let mut raw = Vec::with_capacity(ivals.len());
    let mut norm_sq = 0.0_f64;

    for &i2 in &ivals {
        let mut ci = C64::zero();
        let i_max = i2 as isize;
        let mut m2 = -i_max;
        while m2 <= i_max {
            // Pair (0, 1): m0 + m1 = -m
            let mut p12 = C64::zero();
            let j0i = j[0] as isize;
            let j1i = j[1] as isize;
            let mut m0 = -j0i;
            while m0 <= j0i {
                let m1 = -m2 - m0;
                if m1.abs() <= j1i && ((j1i + m1) & 1) == 0 {
                    let w = wigner_3j_exact(j[0], j[1], i2, m0, m1, m2, ln_fact);
                    if w != 0.0 {
                        let idx0 = ((j0i + m0) / 2) as usize;
                        let idx1 = ((j1i + m1) / 2) as usize;
                        p12 = p12.add(kets[0][idx0].mul(kets[1][idx1]).scale(w));
                    }
                }
                m0 += 2;
            }
            // Pair (2, 3): m2_leg + m3_leg = +m
            let mut p34 = C64::zero();
            let j2i = j[2] as isize;
            let j3i = j[3] as isize;
            let mut ma = -j2i;
            while ma <= j2i {
                let mb = m2 - ma;
                if mb.abs() <= j3i && ((j3i + mb) & 1) == 0 {
                    let w = wigner_3j_exact(j[2], j[3], i2, ma, mb, -m2, ln_fact);
                    if w != 0.0 {
                        let idx2 = ((j2i + ma) / 2) as usize;
                        let idx3 = ((j3i + mb) / 2) as usize;
                        p34 = p34.add(kets[2][idx2].mul(kets[3][idx3]).scale(w));
                    }
                }
                ma += 2;
            }
            let sign = if (((i_max - m2) / 2) & 1) == 1 {
                -1.0
            } else {
                1.0
            };
            ci = ci.add(p12.mul(p34).scale(sign));
            m2 += 2;
        }
        ci = ci.scale(((i2 + 1) as f64).sqrt());
        norm_sq += ci.norm_sq();
        raw.push(ci);
    }

    let norm = norm_sq.sqrt();
    let unit = if norm > 1e-30 {
        raw.iter().map(|z| z.scale(1.0 / norm)).collect()
    } else {
        raw.clone()
    };
    (ivals, raw, unit, norm)
}

/// Exact 4D Hodge cross product of three 4-vectors (orthogonal to all three).
fn cross4(a: [f64; 4], b: [f64; 4], c: [f64; 4]) -> [f64; 4] {
    let det3 = |cols: [usize; 3]| -> f64 {
        let m00 = a[cols[0]];
        let m01 = a[cols[1]];
        let m02 = a[cols[2]];
        let m10 = b[cols[0]];
        let m11 = b[cols[1]];
        let m12 = b[cols[2]];
        let m20 = c[cols[0]];
        let m21 = c[cols[1]];
        let m22 = c[cols[2]];
        m00 * (m11 * m22 - m12 * m21)
            - m01 * (m10 * m22 - m12 * m20)
            + m02 * (m10 * m21 - m11 * m20)
    };
    [
        det3([1, 2, 3]),
        -det3([0, 2, 3]),
        det3([0, 1, 3]),
        -det3([0, 1, 2]),
    ]
}

fn dot4(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4(a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn det4(rows: [[f64; 4]; 4]) -> f64 {
    let c = cross4(rows[1], rows[2], rows[3]);
    dot4(rows[0], c)
}

/// Geometric 4-simplex boundary data extracted from 5 vertices in R^4:
/// outward 3D unit normals n[a][b] in right-handed local frame of tet a, triangle areas,
/// and interior dihedral angles theta[a][b].
struct FourSimplexBoundary {
    normals: [[[f64; 3]; 5]; 5],
    areas: [[f64; 5]; 5],
    dihedrals: [[f64; 5]; 5],
    closure_max_err: f64,
}

fn build_4simplex_boundary(verts: &[[f64; 4]; 5]) -> FourSimplexBoundary {
    let mut big_n = [[0.0_f64; 4]; 5];
    for a in 0..5 {
        let others: Vec<usize> = (0..5).filter(|&k| k != a).collect();
        let p0 = verts[others[0]];
        let u1 = sub4(verts[others[1]], p0);
        let u2 = sub4(verts[others[2]], p0);
        let u3 = sub4(verts[others[3]], p0);
        let mut w = cross4(u1, u2, u3);
        let to_a = sub4(verts[a], p0);
        if dot4(w, to_a) > 0.0 {
            for x in &mut w {
                *x = -*x;
            }
        }
        let nrm = dot4(w, w).sqrt();
        assert!(nrm > 1e-12, "degenerate 4-simplex tetrahedron");
        for k in 0..4 {
            big_n[a][k] = w[k] / nrm;
        }
    }

    let mut areas = [[0.0_f64; 5]; 5];
    let mut dihedrals = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let tri_v: Vec<usize> = (0..5).filter(|&k| k != a && k != b).collect();
            let e1 = sub4(verts[tri_v[1]], verts[tri_v[0]]);
            let e2 = sub4(verts[tri_v[2]], verts[tri_v[0]]);
            let area = 0.5 * (dot4(e1, e1) * dot4(e2, e2) - dot4(e1, e2).powi(2)).max(0.0).sqrt();
            areas[a][b] = area;
            areas[b][a] = area;
            let th = (-dot4(big_n[a], big_n[b])).clamp(-1.0, 1.0).acos();
            dihedrals[a][b] = th;
            dihedrals[b][a] = th;
        }
    }

    let mut normals = [[[0.0_f64; 3]; 5]; 5];
    let mut closure_max_err = 0.0_f64;
    for a in 0..5 {
        // Right-handed orthonormal basis {e1, e2, e3} of big_n[a]^perp
        let na = big_n[a];
        let mut drop_axis = 0usize;
        for k in 1..4 {
            if na[k].abs() > na[drop_axis].abs() {
                drop_axis = k;
            }
        }
        let mut basis = [[0.0_f64; 4]; 3];
        let mut b_idx = 0usize;
        for axis in 0..4 {
            if axis == drop_axis {
                continue;
            }
            let mut v = [0.0_f64; 4];
            v[axis] = 1.0;
            let proj_n = dot4(v, na);
            for k in 0..4 {
                v[k] -= proj_n * na[k];
            }
            for prev in 0..b_idx {
                let p = dot4(v, basis[prev]);
                for k in 0..4 {
                    v[k] -= p * basis[prev][k];
                }
            }
            let nrm = dot4(v, v).sqrt();
            for k in 0..4 {
                basis[b_idx][k] = v[k] / nrm;
            }
            b_idx += 1;
        }
        if det4([na, basis[0], basis[1], basis[2]]) < 0.0 {
            for k in 0..4 {
                basis[2][k] = -basis[2][k];
            }
        }

        let mut closure = [0.0_f64; 3];
        for b in 0..5 {
            if b == a {
                continue;
            }
            let nb = big_n[b];
            let dot_ab = dot4(na, nb);
            let mut proj = [0.0_f64; 4];
            for k in 0..4 {
                proj[k] = nb[k] - dot_ab * na[k];
            }
            let pnrm = dot4(proj, proj).sqrt();
            for k in 0..4 {
                proj[k] /= pnrm;
            }
            let n3 = [dot4(proj, basis[0]), dot4(proj, basis[1]), dot4(proj, basis[2])];
            normals[a][b] = n3;
            for c in 0..3 {
                closure[c] += areas[a][b] * n3[c];
            }
        }
        let cerr = (closure[0].powi(2) + closure[1].powi(2) + closure[2].powi(2)).sqrt();
        if cerr > closure_max_err {
            closure_max_err = cerr;
        }
    }

    FourSimplexBoundary {
        normals,
        areas,
        dihedrals,
        closure_max_err,
    }
}

fn equilateral_4simplex_verts() -> [[f64; 4]; 5] {
    [
        [0.0, 0.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.5, 3.0_f64.sqrt() * 0.5, 0.0, 0.0],
        [0.5, 1.0 / (2.0 * 3.0_f64.sqrt()), (2.0_f64 / 3.0).sqrt(), 0.0],
        [
            0.5,
            1.0 / (2.0 * 3.0_f64.sqrt()),
            1.0 / (2.0 * 6.0_f64.sqrt()),
            (5.0_f64 / 8.0).sqrt(),
        ],
    ]
}

/// Non-equilateral 4-simplex with exact 2:1 triangle area ratio (6 side faces = 2 * 4 base faces).
fn stretched_2to1_4simplex_verts() -> [[f64; 4]; 5] {
    [
        [0.0, 0.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.5, 3.0_f64.sqrt() * 0.5, 0.0, 0.0],
        [0.5, 1.0 / (2.0 * 3.0_f64.sqrt()), (2.0_f64 / 3.0).sqrt(), 0.0],
        [
            0.5,
            1.0 / (2.0 * 3.0_f64.sqrt()),
            1.0 / (2.0 * 6.0_f64.sqrt()),
            (23.0_f64 / 8.0).sqrt(),
        ],
    ]
}

fn permute_verts(verts: &[[f64; 4]; 5], perm: [usize; 5]) -> [[f64; 4]; 5] {
    [
        verts[perm[0]],
        verts[perm[1]],
        verts[perm[2]],
        verts[perm[3]],
        verts[perm[4]],
    ]
}

/// Exact O(j^4) 5-matrix-trace evaluation of the SU(2) coherent Livine-Speziale 4-simplex
/// vertex amplitude A_{SU(2)}(j2, normals) = sum_{i_0..i_4} [prod_a c_a(i_a) sqrt(2i_a+1)] S(j2 | i).
/// Uses exact pentagram trace order 0 -> 3 -> 1 -> 4 -> 2 -> 0 over admissible x2.
fn su2_coherent_4simplex_amplitude(
    j2: &[[usize; 5]; 5],
    bdy: &FourSimplexBoundary,
    use_unit_intertwiners: bool,
    ln_fact: &[f64],
) -> (C64, f64) {
    let mut ivals: [Vec<usize>; 5] = Default::default();
    let mut weights: [Vec<C64>; 5] = Default::default();
    let mut max_norm_err = 0.0_f64;

    for a in 0..5 {
        let ord = TET_FACE_ORDER[a];
        let jf = [j2[a][ord[0]], j2[a][ord[1]], j2[a][ord[2]], j2[a][ord[3]]];
        let nf = [
            bdy.normals[a][ord[0]],
            bdy.normals[a][ord[1]],
            bdy.normals[a][ord[2]],
            bdy.normals[a][ord[3]],
        ];
        let (iv, raw, unit, _norm) = coherent_intertwiner(jf, nf, ln_fact);
        let norm_check: f64 = unit.iter().map(|z| z.norm_sq()).sum();
        if !unit.is_empty() {
            let err = (norm_check - 1.0).abs();
            if err > max_norm_err {
                max_norm_err = err;
            }
        }
        let chosen = if use_unit_intertwiners { unit } else { raw };
        let w: Vec<C64> = iv
            .iter()
            .zip(chosen.iter())
            .map(|(&i2, &z)| z.scale(((i2 + 1) as f64).sqrt()))
            .collect();
        ivals[a] = iv;
        weights[a] = w;
    }

    if ivals.iter().any(|v| v.is_empty()) {
        return (C64::zero(), max_norm_err);
    }

    // Global bounds on x2 across all 5 triangles (e_k, e_{k+5}, x2)
    let j_cycle = [j2[0][1], j2[1][2], j2[2][3], j2[3][4], j2[0][4]];
    let r = [j2[0][2], j2[0][3], j2[1][3], j2[1][4], j2[2][4]];
    let parity = (ivals[0][0] + j_cycle[2]) & 1;

    let mut x_hi = usize::MAX;
    let hi_bounds = [
        ivals[0].last().copied().unwrap() + j_cycle[2],
        j_cycle[0] + ivals[3].last().copied().unwrap(),
        ivals[1].last().copied().unwrap() + j_cycle[3],
        j_cycle[1] + ivals[4].last().copied().unwrap(),
        ivals[2].last().copied().unwrap() + j_cycle[4],
    ];
    for &hb in &hi_bounds {
        x_hi = x_hi.min(hb);
    }
    let mut x_lo = 0usize;
    if (x_lo & 1) != parity {
        x_lo += 1;
    }

    let n0 = ivals[0].len();
    let n1 = ivals[1].len();
    let n2 = ivals[2].len();
    let n3 = ivals[3].len();
    let n4 = ivals[4].len();

    let mat_mul = |a_mat: &[C64], ar: usize, ac: usize, b_mat: &[C64], bc: usize| -> Vec<C64> {
        let mut out = vec![C64::zero(); ar * bc];
        for i in 0..ar {
            for k in 0..ac {
                let aik = a_mat[i * ac + k];
                if aik.re == 0.0 && aik.im == 0.0 {
                    continue;
                }
                for j in 0..bc {
                    out[i * bc + j] = out[i * bc + j].add(aik.mul(b_mat[k * bc + j]));
                }
            }
        }
        out
    };

    let mut total = C64::zero();
    let mut x2 = x_lo;
    while x2 <= x_hi {
        // Pentagram cycle: i0 --(f1)--> i3 --(f2)--> i1 --(f3)--> i4 --(f4)--> i2 --(f0)--> i0
        let mut m0 = vec![C64::zero(); n0 * n3];
        let mut any0 = false;
        for a0 in 0..n0 {
            let e0 = ivals[0][a0];
            for a3 in 0..n3 {
                let e6 = ivals[3][a3];
                let f1 = wigner_6j_exact(e0, j_cycle[0], r[1], e6, j_cycle[2], x2, ln_fact);
                if f1 != 0.0 {
                    m0[a0 * n3 + a3] = weights[3][a3].scale(f1);
                    any0 = true;
                }
            }
        }
        if !any0 {
            x2 += 2;
            continue;
        }

        let mut m1 = vec![C64::zero(); n3 * n1];
        let mut any1 = false;
        for a3 in 0..n3 {
            let e6 = ivals[3][a3];
            for a1 in 0..n1 {
                let e2 = ivals[1][a1];
                let f2 = wigner_6j_exact(j_cycle[0], e2, r[2], j_cycle[3], e6, x2, ln_fact);
                if f2 != 0.0 {
                    m1[a3 * n1 + a1] = weights[1][a1].scale(f2);
                    any1 = true;
                }
            }
        }
        if !any1 {
            x2 += 2;
            continue;
        }

        let mut m2 = vec![C64::zero(); n1 * n4];
        let mut any2 = false;
        for a1 in 0..n1 {
            let e2 = ivals[1][a1];
            for a4 in 0..n4 {
                let e8 = ivals[4][a4];
                let f3 = wigner_6j_exact(e2, j_cycle[1], r[3], e8, j_cycle[3], x2, ln_fact);
                if f3 != 0.0 {
                    m2[a1 * n4 + a4] = weights[4][a4].scale(f3);
                    any2 = true;
                }
            }
        }
        if !any2 {
            x2 += 2;
            continue;
        }

        let mut m3 = vec![C64::zero(); n4 * n2];
        let mut any3 = false;
        for a4 in 0..n4 {
            let e8 = ivals[4][a4];
            for a2 in 0..n2 {
                let e4 = ivals[2][a2];
                let f4 = wigner_6j_exact(j_cycle[1], e4, r[4], j_cycle[4], e8, x2, ln_fact);
                if f4 != 0.0 {
                    m3[a4 * n2 + a2] = weights[2][a2].scale(f4);
                    any3 = true;
                }
            }
        }
        if !any3 {
            x2 += 2;
            continue;
        }

        let mut m4 = vec![C64::zero(); n2 * n0];
        let mut any4 = false;
        for a2 in 0..n2 {
            let e4 = ivals[2][a2];
            for a0 in 0..n0 {
                let e0 = ivals[0][a0];
                let f0 = wigner_6j_exact(j_cycle[4], e0, r[0], j_cycle[2], e4, x2, ln_fact);
                if f0 != 0.0 {
                    m4[a2 * n0 + a0] = weights[0][a0].scale(f0);
                    any4 = true;
                }
            }
        }
        if !any4 {
            x2 += 2;
            continue;
        }

        let p01 = mat_mul(&m0, n0, n3, &m1, n1);
        let p012 = mat_mul(&p01, n0, n1, &m2, n4);
        let p0123 = mat_mul(&p012, n0, n4, &m3, n2);
        let mut tr = C64::zero();
        for a0 in 0..n0 {
            for a2 in 0..n2 {
                tr = tr.add(p0123[a0 * n2 + a2].mul(m4[a2 * n0 + a0]));
            }
        }
        total = total.add(tr.scale((x2 + 1) as f64));
        x2 += 2;
    }

    (total, max_norm_err)
}

/// Exact O(j^5) 5-matrix-trace evaluation of unweighted Barrett-Crane 4-simplex sum
/// A_BC^{unweighted}(j2) = sum_{i_0..i_4} [prod_a (i2[a] + 1)] * S(j2 | i2)^2.
fn barrett_crane_unweighted_trace(j2: &[[usize; 5]; 5], ln_fact: &[f64]) -> f64 {
    let mut ivals: [Vec<usize>; 5] = Default::default();
    for a in 0..5 {
        let ord = TET_FACE_ORDER[a];
        let jf = [j2[a][ord[0]], j2[a][ord[1]], j2[a][ord[2]], j2[a][ord[3]]];
        ivals[a] = intertwiner_values(jf);
        if ivals[a].is_empty() {
            return 0.0;
        }
    }
    let j_cycle = [j2[0][1], j2[1][2], j2[2][3], j2[3][4], j2[0][4]];
    let r = [j2[0][2], j2[0][3], j2[1][3], j2[1][4], j2[2][4]];
    let parity = (ivals[0][0] + j_cycle[2]) & 1;

    let mut x_hi = usize::MAX;
    for &hb in &[
        ivals[0].last().copied().unwrap() + j_cycle[2],
        j_cycle[0] + ivals[3].last().copied().unwrap(),
        ivals[1].last().copied().unwrap() + j_cycle[3],
        j_cycle[1] + ivals[4].last().copied().unwrap(),
        ivals[2].last().copied().unwrap() + j_cycle[4],
    ] {
        x_hi = x_hi.min(hb);
    }
    let mut x_vals = Vec::new();
    let mut x = parity;
    while x <= x_hi {
        x_vals.push(x);
        x += 2;
    }

    let n0 = ivals[0].len();
    let n1 = ivals[1].len();
    let n2 = ivals[2].len();
    let n3 = ivals[3].len();
    let n4 = ivals[4].len();

    // Precompute 6j slices per x for speed
    let nx = x_vals.len();
    let mut f1_tab = vec![vec![0.0_f64; n0 * n3]; nx];
    let mut f2_tab = vec![vec![0.0_f64; n3 * n1]; nx];
    let mut f3_tab = vec![vec![0.0_f64; n1 * n4]; nx];
    let mut f4_tab = vec![vec![0.0_f64; n4 * n2]; nx];
    let mut f0_tab = vec![vec![0.0_f64; n2 * n0]; nx];

    for (xi, &x2) in x_vals.iter().enumerate() {
        for a0 in 0..n0 {
            for a3 in 0..n3 {
                f1_tab[xi][a0 * n3 + a3] =
                    wigner_6j_exact(ivals[0][a0], j_cycle[0], r[1], ivals[3][a3], j_cycle[2], x2, ln_fact);
            }
        }
        for a3 in 0..n3 {
            for a1 in 0..n1 {
                f2_tab[xi][a3 * n1 + a1] =
                    wigner_6j_exact(j_cycle[0], ivals[1][a1], r[2], j_cycle[3], ivals[3][a3], x2, ln_fact);
            }
        }
        for a1 in 0..n1 {
            for a4 in 0..n4 {
                f3_tab[xi][a1 * n4 + a4] =
                    wigner_6j_exact(ivals[1][a1], j_cycle[1], r[3], ivals[4][a4], j_cycle[3], x2, ln_fact);
            }
        }
        for a4 in 0..n4 {
            for a2 in 0..n2 {
                f4_tab[xi][a4 * n2 + a2] =
                    wigner_6j_exact(j_cycle[1], ivals[2][a2], r[4], j_cycle[4], ivals[4][a4], x2, ln_fact);
            }
        }
        for a2 in 0..n2 {
            for a0 in 0..n0 {
                f0_tab[xi][a2 * n0 + a0] =
                    wigner_6j_exact(j_cycle[4], ivals[0][a0], r[0], j_cycle[2], ivals[2][a2], x2, ln_fact);
            }
        }
    }

    let rmat_mul = |a_m: &[f64], ar: usize, ac: usize, b_m: &[f64], bc: usize| -> Vec<f64> {
        let mut out = vec![0.0_f64; ar * bc];
        for i in 0..ar {
            for k in 0..ac {
                let aik = a_m[i * ac + k];
                if aik == 0.0 {
                    continue;
                }
                for j in 0..bc {
                    out[i * bc + j] += aik * b_m[k * bc + j];
                }
            }
        }
        out
    };

    let mut total = 0.0_f64;
    for xi in 0..nx {
        let wx = (x_vals[xi] + 1) as f64;
        for yi in xi..nx {
            let wy = (x_vals[yi] + 1) as f64;
            let mult = if xi == yi { 1.0 } else { 2.0 };
            let mut m0 = vec![0.0_f64; n0 * n3];
            for a0 in 0..n0 {
                for a3 in 0..n3 {
                    let idx = a0 * n3 + a3;
                    m0[idx] = ((ivals[3][a3] + 1) as f64) * f1_tab[xi][idx] * f1_tab[yi][idx];
                }
            }
            let mut m1 = vec![0.0_f64; n3 * n1];
            for a3 in 0..n3 {
                for a1 in 0..n1 {
                    let idx = a3 * n1 + a1;
                    m1[idx] = ((ivals[1][a1] + 1) as f64) * f2_tab[xi][idx] * f2_tab[yi][idx];
                }
            }
            let mut m2 = vec![0.0_f64; n1 * n4];
            for a1 in 0..n1 {
                for a4 in 0..n4 {
                    let idx = a1 * n4 + a4;
                    m2[idx] = ((ivals[4][a4] + 1) as f64) * f3_tab[xi][idx] * f3_tab[yi][idx];
                }
            }
            let mut m3 = vec![0.0_f64; n4 * n2];
            for a4 in 0..n4 {
                for a2 in 0..n2 {
                    let idx = a4 * n2 + a2;
                    m3[idx] = ((ivals[2][a2] + 1) as f64) * f4_tab[xi][idx] * f4_tab[yi][idx];
                }
            }
            let mut m4 = vec![0.0_f64; n2 * n0];
            for a2 in 0..n2 {
                for a0 in 0..n0 {
                    let idx = a2 * n0 + a0;
                    m4[idx] = ((ivals[0][a0] + 1) as f64) * f0_tab[xi][idx] * f0_tab[yi][idx];
                }
            }
            let p01 = rmat_mul(&m0, n0, n3, &m1, n1);
            let p012 = rmat_mul(&p01, n0, n1, &m2, n4);
            let p0123 = rmat_mul(&p012, n0, n4, &m3, n2);
            let mut tr = 0.0_f64;
            for a0 in 0..n0 {
                for a2 in 0..n2 {
                    tr += p0123[a0 * n2 + a2] * m4[a2 * n0 + a0];
                }
            }
            total += mult * wx * wy * tr;
        }
    }
    total
}

/// Verify the exact SU(2)-equivariance rank-1 booster identity on a single tetrahedron:
/// sum_i c_unit(j, i) * f_gamma(j | i^+, i^- | i) == (N(j^+) N(j^-) / N(j)) * c_unit(j^+, i^+) c_unit(j^-, i^-)
/// up to an overall sign from the Y_gamma phase convention.
fn check_booster_equivariance_rank1(
    jp: [usize; 4],
    jm: [usize; 4],
    j: [usize; 4],
    normals: [[f64; 3]; 4],
    ln_fact: &[f64],
) -> f64 {
    let (iv_tot, _raw_tot, unit_tot, norm_tot) = coherent_intertwiner(j, normals, ln_fact);
    let (iv_p, _raw_p, unit_p, norm_p) = coherent_intertwiner(jp, normals, ln_fact);
    let (iv_m, _raw_m, unit_m, norm_m) = coherent_intertwiner(jm, normals, ln_fact);

    let scale = (norm_p * norm_m) / norm_tot;
    let mut w_fused = vec![C64::zero(); iv_p.len() * iv_m.len()];
    let mut w_prod = vec![C64::zero(); iv_p.len() * iv_m.len()];

    let mut inner = C64::zero();
    for (ap, &ip) in iv_p.iter().enumerate() {
        for (am, &im) in iv_m.iter().enumerate() {
            let mut acc = C64::zero();
            for (at, &it) in iv_tot.iter().enumerate() {
                let fg = eprl_booster_fusion(jp, jm, j, ip, im, it, ln_fact);
                if fg != 0.0 {
                    acc = acc.add(unit_tot[at].scale(fg));
                }
            }
            let target = unit_p[ap].mul(unit_m[am]).scale(scale);
            w_fused[ap * iv_m.len() + am] = acc;
            w_prod[ap * iv_m.len() + am] = target;
            inner = inner.add(target.conj().mul(acc));
        }
    }
    let phase_unit = if inner.abs() > 1e-30 {
        inner.scale(1.0 / inner.abs())
    } else {
        C64::one()
    };
    let mut max_err = 0.0_f64;
    for idx in 0..w_fused.len() {
        let diff = w_fused[idx].sub(w_prod[idx].mul(phase_unit)).abs();
        if diff > max_err {
            max_err = diff;
        }
    }
    max_err
}

/// Direct brute-force 3j magnetic-quantum-number verification of eprl_booster_fusion at small spin.
fn check_booster_direct_3j_vs_9j(ln_fact: &[f64]) -> f64 {
    // j = [2, 2, 2, 2] (spin 1), jp = jm = [1, 1, 1, 1] (spin 1/2), i_tot = 0, ip = im = 0 and 2
    let jp = [1usize; 4];
    let jm = [1usize; 4];
    let j = [2usize; 4];
    let mut max_err = 0.0_f64;
    for &i_tot in &[0usize, 2, 4] {
        for &ip in &[0usize, 2] {
            for &im in &[0usize, 2] {
                let f9j = eprl_booster_fusion(jp, jm, j, ip, im, i_tot, ln_fact);
                // Direct contraction over all m^+ in {-1,1}, m^- in {-1,1}, m = m^+ + m^-
                let mut acc = 0.0_f64;
                for &mp0 in &[-1isize, 1] {
                    for &mm0 in &[-1isize, 1] {
                        let m0 = mp0 + mm0;
                        let cg0 = 3.0_f64.sqrt() * wigner_3j_exact(1, 1, 2, mp0, mm0, -m0, ln_fact)
                            * if (((0 - m0) / 2) & 1) == 1 { -1.0 } else { 1.0 };
                        for &mp1 in &[-1isize, 1] {
                            for &mm1 in &[-1isize, 1] {
                                let m1 = mp1 + mm1;
                                let m_mid = -(m0 + m1);
                                if m_mid.abs() > i_tot as isize {
                                    continue;
                                }
                                let mp_mid = -(mp0 + mp1);
                                let mm_mid = -(mm0 + mm1);
                                if mp_mid.abs() > ip as isize || mm_mid.abs() > im as isize {
                                    continue;
                                }
                                let cg1 = 3.0_f64.sqrt()
                                    * wigner_3j_exact(1, 1, 2, mp1, mm1, -m1, ln_fact)
                                    * if (((0 - m1) / 2) & 1) == 1 { -1.0 } else { 1.0 };
                                let w_tot12 = wigner_3j_exact(2, 2, i_tot, m0, m1, m_mid, ln_fact);
                                let w_p12 = wigner_3j_exact(1, 1, ip, mp0, mp1, mp_mid, ln_fact);
                                let w_m12 = wigner_3j_exact(1, 1, im, mm0, mm1, mm_mid, ln_fact);
                                let left = cg0 * cg1 * w_tot12 * w_p12 * w_m12;
                                if left == 0.0 {
                                    continue;
                                }
                                // Sum over (m2, m3) with m2+m3 = m_mid, mp2+mp3 = mp_mid, mm2+mm3 = mm_mid
                                let mut right = 0.0_f64;
                                for &mp2 in &[-1isize, 1] {
                                    let mp3 = mp_mid - mp2;
                                    if mp3.abs() != 1 {
                                        continue;
                                    }
                                    for &mm2 in &[-1isize, 1] {
                                        let mm3 = mm_mid - mm2;
                                        if mm3.abs() != 1 {
                                            continue;
                                        }
                                        let m2 = mp2 + mm2;
                                        let m3 = mp3 + mm3;
                                        let cg2 = 3.0_f64.sqrt()
                                            * wigner_3j_exact(1, 1, 2, mp2, mm2, -m2, ln_fact)
                                            * if (((0 - m2) / 2) & 1) == 1 { -1.0 } else { 1.0 };
                                        let cg3 = 3.0_f64.sqrt()
                                            * wigner_3j_exact(1, 1, 2, mp3, mm3, -m3, ln_fact)
                                            * if (((0 - m3) / 2) & 1) == 1 { -1.0 } else { 1.0 };
                                        let w_tot34 =
                                            wigner_3j_exact(2, 2, i_tot, m2, m3, -m_mid, ln_fact);
                                        let w_p34 =
                                            wigner_3j_exact(1, 1, ip, mp2, mp3, -mp_mid, ln_fact);
                                        let w_m34 =
                                            wigner_3j_exact(1, 1, im, mm2, mm3, -mm_mid, ln_fact);
                                        right += cg2 * cg3 * w_tot34 * w_p34 * w_m34;
                                    }
                                }
                                let s_tot = if (((i_tot as isize - m_mid) / 2) & 1) == 1 {
                                    -1.0
                                } else {
                                    1.0
                                };
                                let s_p = if (((ip as isize - mp_mid) / 2) & 1) == 1 {
                                    -1.0
                                } else {
                                    1.0
                                };
                                let s_m = if (((im as isize - mm_mid) / 2) & 1) == 1 {
                                    -1.0
                                } else {
                                    1.0
                                };
                                acc += s_tot * s_p * s_m * left * right;
                            }
                        }
                    }
                }
                let direct = acc * (((ip + 1) * (im + 1) * (i_tot + 1)) as f64).sqrt();
                let err = (direct - f9j).abs();
                if err > max_err {
                    max_err = err;
                }
            }
        }
    }
    max_err
}

fn uniform_j2(val: usize) -> [[usize; 5]; 5] {
    let mut m = [[val; 5]; 5];
    for a in 0..5 {
        m[a][a] = 0;
    }
    m
}

fn stretched_j2(j_base2: usize, j_side2: usize) -> [[usize; 5]; 5] {
    let mut m = [[0usize; 5]; 5];
    for a in 0..5 {
        for b in 0..5 {
            if a == b {
                continue;
            }
            // Faces (a, 4) are the 4 base triangles, faces (a, b) with a,b < 4 are the 6 side triangles
            m[a][b] = if a == 4 || b == 4 { j_base2 } else { j_side2 };
        }
    }
    m
}

fn regge_action_for_j2(j2: &[[usize; 5]; 5], bdy: &FourSimplexBoundary) -> f64 {
    let mut s = 0.0_f64;
    for a in 0..5 {
        for b in (a + 1)..5 {
            s += 0.5 * (j2[a][b] as f64) * bdy.dihedrals[a][b];
        }
    }
    s
}

/// Pearson correlation between two equal-length slices.
fn pearson_corr(x: &[f64], y: &[f64]) -> f64 {
    assert_eq!(x.len(), y.len());
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let mut num = 0.0_f64;
    let mut dx2 = 0.0_f64;
    let mut dy2 = 0.0_f64;
    for i in 0..x.len() {
        let a = x[i] - mx;
        let b = y[i] - my;
        num += a * b;
        dx2 += a * a;
        dy2 += b * b;
    }
    if dx2 <= 1e-30 || dy2 <= 1e-30 {
        return 0.0;
    }
    num / (dx2 * dy2).sqrt()
}

/// Compute the exact zero-free-parameter Barrett-Dowdall-Fairbairn-Gomes-Hellmann (BDFGH)
/// stationary-phase Maslov phase 2 * phi_0 = -arg(det(-H_+)) of a non-degenerate 4-simplex
/// from the 12x12 complex Hessian of the SU(2) coherent Livine-Speziale action at both
/// parity-conjugate Spin(4) = SU(2)_+ x SU(2)_- critical points.
fn bdfgh_4simplex_maslov_two_phi0(verts: &[[f64; 4]; 5], bdy: &FourSimplexBoundary) -> f64 {
    let q_mul = |a: [f64; 4], b: [f64; 4]| -> [f64; 4] {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    };
    let q_conj = |a: [f64; 4]| -> [f64; 4] { [a[0], -a[1], -a[2], -a[3]] };
    let q_exp = |vx: f64, vy: f64, vz: f64| -> [f64; 4] {
        let th = (vx * vx + vy * vy + vz * vz).sqrt();
        if th < 1e-15 {
            return [1.0, 0.0, 0.0, 0.0];
        }
        let s = (0.5 * th).sin() / th;
        [(0.5 * th).cos(), vx * s, vy * s, vz * s]
    };
    let apply_q = |q: [f64; 4], z: [C64; 2]| -> [C64; 2] {
        let u00 = C64::new(q[0], -q[3]);
        let u01 = C64::new(-q[2], -q[1]);
        let u10 = C64::new(q[2], -q[1]);
        let u11 = C64::new(q[0], q[3]);
        [
            u00.mul(z[0]).add(u01.mul(z[1])),
            u10.mul(z[0]).add(u11.mul(z[1])),
        ]
    };
    let spinor = |n: [f64; 3]| -> [C64; 2] {
        let th = n[2].clamp(-1.0, 1.0).acos();
        let ph = n[1].atan2(n[0]);
        [
            C64::cis(-0.5 * ph).scale((0.5 * th).cos()),
            C64::cis(0.5 * ph).scale((0.5 * th).sin()),
        ]
    };
    let j_spinor = |z: [C64; 2]| -> [C64; 2] {
        [
            C64::new(-z[1].re, z[1].im),
            C64::new(z[0].re, -z[0].im),
        ]
    };
    let c_div = |a: C64, b: C64| -> C64 {
        let d = b.norm_sq();
        C64::new((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d)
    };
    let c_det_12 = |mut a: [[C64; 12]; 12]| -> C64 {
        let mut det = C64::one();
        for col in 0..12 {
            let mut piv = col;
            for r in (col + 1)..12 {
                if a[r][col].abs() > a[piv][col].abs() {
                    piv = r;
                }
            }
            if piv != col {
                a.swap(col, piv);
                det = det.scale(-1.0);
            }
            det = det.mul(a[col][col]);
            for r in (col + 1)..12 {
                let f = c_div(a[r][col], a[col][col]);
                for c in col..12 {
                    a[r][c] = a[r][c].sub(f.mul(a[col][c]));
                }
            }
        }
        det
    };

    // Reconstruct the exact right-handed SO(4) local frame [N_a, e_1, e_2, e_3] of each tet a
    // matching build_4simplex_boundary, and factor it into (g_a^+, g_a^-) in SU(2)_+ x SU(2)_-.
    let mut big_n = [[0.0_f64; 4]; 5];
    for a in 0..5 {
        let others: Vec<usize> = (0..5).filter(|&k| k != a).collect();
        let p0 = verts[others[0]];
        let u1 = sub4(verts[others[1]], p0);
        let u2 = sub4(verts[others[2]], p0);
        let u3 = sub4(verts[others[3]], p0);
        let mut w = cross4(u1, u2, u3);
        if dot4(w, sub4(verts[a], p0)) > 0.0 {
            for x in &mut w {
                *x = -*x;
            }
        }
        let nrm = dot4(w, w).sqrt();
        for k in 0..4 {
            big_n[a][k] = w[k] / nrm;
        }
    }

    let mut g_p = [[0.0_f64; 4]; 5];
    let mut g_m = [[0.0_f64; 4]; 5];
    for a in 0..5 {
        let na = big_n[a];
        let mut drop_axis = 0usize;
        for k in 1..4 {
            if na[k].abs() > na[drop_axis].abs() {
                drop_axis = k;
            }
        }
        let mut basis = [[0.0_f64; 4]; 3];
        let mut b_idx = 0usize;
        for axis in 0..4 {
            if axis == drop_axis {
                continue;
            }
            let mut v = [0.0_f64; 4];
            v[axis] = 1.0;
            let proj_n = dot4(v, na);
            for k in 0..4 {
                v[k] -= proj_n * na[k];
            }
            for prev in 0..b_idx {
                let p = dot4(v, basis[prev]);
                for k in 0..4 {
                    v[k] -= p * basis[prev][k];
                }
            }
            let nrm = dot4(v, v).sqrt();
            for k in 0..4 {
                basis[b_idx][k] = v[k] / nrm;
            }
            b_idx += 1;
        }
        if det4([na, basis[0], basis[1], basis[2]]) < 0.0 {
            for k in 0..4 {
                basis[2][k] = -basis[2][k];
            }
        }

        let na_inv = q_conj(na);
        let c0 = q_mul(na_inv, basis[0]);
        let c1 = q_mul(na_inv, basis[1]);
        let c2 = q_mul(na_inv, basis[2]);
        let m = [
            [c0[1], c1[1], c2[1]],
            [c0[2], c1[2], c2[2]],
            [c0[3], c1[3], c2[3]],
        ];
        let tr = m[0][0] + m[1][1] + m[2][2];
        let r = if tr > 0.0 {
            let s = (tr + 1.0).sqrt() * 2.0;
            [
                0.25 * s,
                (m[2][1] - m[1][2]) / s,
                (m[0][2] - m[2][0]) / s,
                (m[1][0] - m[0][1]) / s,
            ]
        } else if m[0][0] > m[1][1] && m[0][0] > m[2][2] {
            let s = (1.0 + m[0][0] - m[1][1] - m[2][2]).sqrt() * 2.0;
            [
                (m[2][1] - m[1][2]) / s,
                0.25 * s,
                (m[0][1] + m[1][0]) / s,
                (m[0][2] + m[2][0]) / s,
            ]
        } else if m[1][1] > m[2][2] {
            let s = (1.0 + m[1][1] - m[0][0] - m[2][2]).sqrt() * 2.0;
            [
                (m[0][2] - m[2][0]) / s,
                (m[0][1] + m[1][0]) / s,
                0.25 * s,
                (m[1][2] + m[2][1]) / s,
            ]
        } else {
            let s = (1.0 + m[2][2] - m[0][0] - m[1][1]).sqrt() * 2.0;
            [
                (m[1][0] - m[0][1]) / s,
                (m[0][2] + m[2][0]) / s,
                (m[1][2] + m[2][1]) / s,
                0.25 * s,
            ]
        };
        g_p[a] = q_mul(na, r);
        g_m[a] = r;
    }

    let mut sp = [[[C64::zero(); 2]; 5]; 5];
    let mut jsp = [[[C64::zero(); 2]; 5]; 5];
    for a in 0..5 {
        for b in 0..5 {
            if a == b {
                continue;
            }
            sp[a][b] = spinor(bdy.normals[a][b]);
            jsp[a][b] = j_spinor(sp[a][b]);
        }
    }

    let eval_action = |g_base: &[[f64; 4]; 5], x: &[f64; 12]| -> C64 {
        let mut gs = [[0.0_f64; 4]; 5];
        gs[0] = g_base[0];
        for a in 1..5 {
            gs[a] = q_mul(g_base[a], q_exp(x[3 * (a - 1)], x[3 * (a - 1) + 1], x[3 * (a - 1) + 2]));
        }
        let mut s_re = 0.0_f64;
        let mut s_im = 0.0_f64;
        for a in 0..5 {
            for b in (a + 1)..5 {
                let gab = q_mul(q_conj(gs[a]), gs[b]);
                let ket = apply_q(gab, sp[b][a]);
                let bra = jsp[a][b];
                let ip = bra[0].conj().mul(ket[0]).add(bra[1].conj().mul(ket[1]));
                s_re += ip.norm_sq().ln();
                s_im += 2.0 * ip.im.atan2(ip.re);
            }
        }
        C64::new(s_re, s_im)
    };

    let hess_det = |g_base: &[[f64; 4]; 5]| -> C64 {
        let h = 1e-4_f64;
        let denom = 4.0 * h * h;
        let mut mat = [[C64::zero(); 12]; 12];
        for i in 0..12 {
            for j in i..12 {
                let mut xpp = [0.0_f64; 12];
                let mut xpm = [0.0_f64; 12];
                let mut xmp = [0.0_f64; 12];
                let mut xmm = [0.0_f64; 12];
                xpp[i] += h;
                xpp[j] += h;
                xpm[i] += h;
                xpm[j] -= h;
                xmp[i] -= h;
                xmp[j] += h;
                xmm[i] -= h;
                xmm[j] -= h;
                let spp = eval_action(g_base, &xpp);
                let spm = eval_action(g_base, &xpm);
                let smp = eval_action(g_base, &xmp);
                let smm = eval_action(g_base, &xmm);
                let val = spp.sub(spm).sub(smp).add(smm).scale(-1.0 / denom);
                mat[i][j] = val;
                mat[j][i] = val;
            }
        }
        c_det_12(mat)
    };

    let det_p = hess_det(&g_p);
    let det_m = hess_det(&g_m);
    let conj_err = (det_p.re - det_m.re).abs() + (det_p.im + det_m.im).abs();
    assert!(
        conj_err < 1e-4,
        "BDFGH parity-conjugate Hessian determinants mismatch: {conj_err}"
    );
    let arg_plus = 0.5 * (det_m.im.atan2(det_m.re) - det_p.im.atan2(det_p.re));
    -arg_plus
}

struct EprlSeriesPoint {
    k: usize,
    j2: usize,
    jp2: usize,
    jm2: usize,
    s_regge: f64,
    amp_eprl: C64,
    amp_bc_coh_abs: f64,
    amp_bc_unweighted: f64,
    ratio_eprl_to_bc_coh: f64,
    cos_s_regge: f64,
    cos_gamma_s_regge: f64,
    booster_rank1_err: f64,
}

struct EprlSeries {
    label: String,
    gamma_num: usize,
    gamma_den: usize,
    gamma: f64,
    points: Vec<EprlSeriesPoint>,
    regge_phase_corr: f64,
    bdfgh_maslov_two_phi0: f64,
}

struct GammaFixedPoint {
    gamma_num: usize,
    gamma_den: usize,
    gamma: f64,
    jp2: usize,
    jm2: usize,
    amp_eprl: C64,
    amp_bc_coh_abs: f64,
    ratio_eprl_to_bc: f64,
    envelope_normalized_ratio_eprl_to_bc: f64,
    cos_gamma_s_regge: f64,
}

struct NonEqPoint {
    k: usize,
    j_base2: usize,
    j_side2: usize,
    s_regge: f64,
    amp_eprl: C64,
    amp_bc_coh_abs: f64,
    ratio_eprl_to_bc_coh: f64,
}

struct CasimirWitness {
    gamma_num: usize,
    gamma_den: usize,
    j2: usize,
    jp2: usize,
    jm2: usize,
    casimir_ratio: f64,
    casimir_ratio_err: f64,
}

struct BoosterSample {
    gamma_num: usize,
    gamma_den: usize,
    j2_faces: [usize; 4],
    ip2: usize,
    im2: usize,
    i2: usize,
    f_gamma: f64,
}

struct Part1Result {
    w3j_orth_err: f64,
    w6j_orth_err: f64,
    w9j_red_err: f64,
    booster_gamma1_err: f64,
    booster_rank1_max_err: f64,
    booster_direct_3j_err: f64,
    trace_vs_brute_15j_err: f64,
    s5_perm_max_err: f64,
    intertwiner_norm_max_err: f64,
    bdfgh_maslov_two_phi0: f64,
    casimir_witnesses: Vec<CasimirWitness>,
    booster_samples: Vec<BoosterSample>,
    fixed_j2: usize,
    fixed_s_regge: f64,
    fixed_points: Vec<GammaFixedPoint>,
    fixed_rel_spread: f64,
    eq_series: Vec<EprlSeries>,
    non_eq_theta_base: f64,
    non_eq_theta_side: f64,
    non_eq_closure_err: f64,
    non_eq_booster_rank1_max_err: f64,
    non_eq_g13: Vec<NonEqPoint>,
    non_eq_g12: Vec<NonEqPoint>,
}

fn run_part1_eprl(mode: RunMode) -> Part1Result {
    let ln_fact = build_ln_fact(512);

    // 1. Exact Wigner 3j orthogonality check at j1 = 2, j2 = 3/2 (j1_2 = 4, j2_2 = 3)
    let mut w3j_orth_err = 0.0_f64;
    let j1_2 = 4usize;
    let j2_2 = 3usize;
    for j3a in [1usize, 3, 5, 7] {
        for j3b in [1usize, 3, 5, 7] {
            let m3 = 1isize;
            let mut sum = 0.0_f64;
            let mut m1 = -(j1_2 as isize);
            while m1 <= j1_2 as isize {
                let m2 = -m3 - m1;
                sum += wigner_3j_exact(j1_2, j2_2, j3a, m1, m2, m3, &ln_fact)
                    * wigner_3j_exact(j1_2, j2_2, j3b, m1, m2, m3, &ln_fact);
                m1 += 2;
            }
            let target = if j3a == j3b { 1.0 / ((j3a + 1) as f64) } else { 0.0 };
            w3j_orth_err = w3j_orth_err.max((sum - target).abs());
        }
    }

    // 2. Exact Wigner 6j orthogonality check at spin 2 (a=b=d=e=4)
    let mut w6j_orth_err = 0.0_f64;
    for c1 in (0..=8usize).step_by(2) {
        for c2 in (0..=8usize).step_by(2) {
            let mut sum = 0.0_f64;
            for f in (0..=8usize).step_by(2) {
                sum += ((c1 + 1) as f64)
                    * ((f + 1) as f64)
                    * wigner_6j_exact(4, 4, c1, 4, 4, f, &ln_fact)
                    * wigner_6j_exact(4, 4, c2, 4, 4, f, &ln_fact);
            }
            let target = if c1 == c2 { 1.0 } else { 0.0 };
            w6j_orth_err = w6j_orth_err.max((sum - target).abs());
        }
    }

    // 3. Exact Wigner 9j-to-6j reduction check (j33 = 0)
    let mut w9j_red_err = 0.0_f64;
    for &(a, b, e, c, d, f) in &[
        (2usize, 2, 2, 2, 2, 2),
        (3, 1, 2, 2, 2, 2),
        (4, 2, 4, 2, 4, 2),
    ] {
        let v9 = wigner_9j_exact(a, b, e, c, d, e, f, f, 0, &ln_fact);
        let phase = if (((b + c + e + f) / 2) & 1) == 1 {
            -1.0
        } else {
            1.0
        };
        let v6 = phase
            * wigner_6j_exact(a, b, e, d, c, f, &ln_fact)
            / (((e + 1) * (f + 1)) as f64).sqrt();
        w9j_red_err = w9j_red_err.max((v9 - v6).abs());
    }

    // 4. Exact gamma = 1 booster identity f_{gamma=1}(j | i, 0 | i) == +1 (signed)
    let mut booster_gamma1_err = 0.0_f64;
    for &j2 in &[2usize, 4, 6] {
        let jarr = [j2; 4];
        let zarr = [0usize; 4];
        for i2 in (0..=(2 * j2)).step_by(2) {
            let fg = eprl_booster_fusion(jarr, zarr, jarr, i2, 0, i2, &ln_fact);
            booster_gamma1_err = booster_gamma1_err.max((fg - 1.0).abs());
        }
    }

    // 5. Direct signed 3j vs 9j booster cross-check
    let booster_direct_3j_err = check_booster_direct_3j_vs_9j(&ln_fact);

    // 6. Equilateral and non-equilateral 4-simplex boundaries
    let eq_verts = equilateral_4simplex_verts();
    let eq_bdy = build_4simplex_boundary(&eq_verts);
    assert!(eq_bdy.closure_max_err < 1e-13, "equilateral closure failed");
    let bdfgh_maslov_two_phi0 = bdfgh_4simplex_maslov_two_phi0(&eq_verts, &eq_bdy);
    let eq_tri_area = 3.0_f64.sqrt() * 0.25;
    for a in 0..5 {
        for b in (a + 1)..5 {
            assert!(
                (eq_bdy.areas[a][b] - eq_tri_area).abs() < 1e-13,
                "equilateral triangle area mismatch at ({a}, {b})"
            );
        }
    }

    let neq_verts = stretched_2to1_4simplex_verts();
    let neq_bdy = build_4simplex_boundary(&neq_verts);
    assert!(neq_bdy.closure_max_err < 1e-13, "non-equilateral closure failed");
    for a in 0..5 {
        for b in (a + 1)..5 {
            let expected = if a == 4 || b == 4 {
                eq_tri_area
            } else {
                2.0 * eq_tri_area
            };
            assert!(
                (neq_bdy.areas[a][b] - expected).abs() < 1e-13,
                "non-equilateral 2:1 triangle area mismatch at ({a}, {b})"
            );
        }
    }

    // 7. Trace vs brute-force 5-fold 15j contraction check at j = 1 (j2 = 2) using canonical
    // unnormalized Livine-Speziale coherent intertwiners (BDFGH normalization).
    let j2_test = uniform_j2(2);
    let (amp_trace, _) = su2_coherent_4simplex_amplitude(&j2_test, &eq_bdy, false, &ln_fact);
    let mut c_tets: [Vec<C64>; 5] = Default::default();
    let mut iv_tets: [Vec<usize>; 5] = Default::default();
    for a in 0..5 {
        let ord = TET_FACE_ORDER[a];
        let nf = [
            eq_bdy.normals[a][ord[0]],
            eq_bdy.normals[a][ord[1]],
            eq_bdy.normals[a][ord[2]],
            eq_bdy.normals[a][ord[3]],
        ];
        let (iv, raw, _unit, _n) = coherent_intertwiner([2; 4], nf, &ln_fact);
        iv_tets[a] = iv;
        c_tets[a] = raw;
    }
    let mut amp_brute = C64::zero();
    for a0 in 0..iv_tets[0].len() {
        for a1 in 0..iv_tets[1].len() {
            for a2 in 0..iv_tets[2].len() {
                for a3 in 0..iv_tets[3].len() {
                    for a4 in 0..iv_tets[4].len() {
                        let i2v = [
                            iv_tets[0][a0],
                            iv_tets[1][a1],
                            iv_tets[2][a2],
                            iv_tets[3][a3],
                            iv_tets[4][a4],
                        ];
                        let s15 = wigner_15j_sum_raw(&j2_test, &i2v, &ln_fact);
                        let dim_sqrt = (((i2v[0] + 1)
                            * (i2v[1] + 1)
                            * (i2v[2] + 1)
                            * (i2v[3] + 1)
                            * (i2v[4] + 1)) as f64)
                            .sqrt();
                        let prod = c_tets[0][a0]
                            .mul(c_tets[1][a1])
                            .mul(c_tets[2][a2])
                            .mul(c_tets[3][a3])
                            .mul(c_tets[4][a4]);
                        amp_brute = amp_brute.add(prod.scale(dim_sqrt * s15));
                    }
                }
            }
        }
    }
    let trace_vs_brute_15j_err = amp_trace.sub(amp_brute).abs();
    assert!(
        trace_vs_brute_15j_err < 1e-13,
        "trace vs brute-force 15j mismatch: {trace_vs_brute_15j_err}"
    );

    // 8. S_5 permutation invariance check on canonical unnormalized Livine-Speziale EPRL
    // amplitude at gamma = 1/3, k = 1 (j=3, j+=2, j-=1, booster equivariance factor == 1).
    let j2_p_s5 = uniform_j2(4);
    let j2_m_s5 = uniform_j2(2);
    let (ap_ref, nerr_p) = su2_coherent_4simplex_amplitude(&j2_p_s5, &eq_bdy, false, &ln_fact);
    let (am_ref, nerr_m) = su2_coherent_4simplex_amplitude(&j2_m_s5, &eq_bdy, false, &ln_fact);
    let ref_abs = ap_ref.mul(am_ref).abs();
    let mut intertwiner_norm_max_err = nerr_p.max(nerr_m);
    let mut s5_perm_max_err = 0.0_f64;
    let test_perms: &[[usize; 5]] = &[
        [1, 2, 3, 4, 0],
        [2, 3, 4, 0, 1],
        [3, 4, 0, 1, 2],
        [4, 0, 1, 2, 3],
        [1, 0, 2, 3, 4],
        [0, 2, 1, 4, 3],
        [4, 3, 2, 1, 0],
        [2, 0, 4, 1, 3],
    ];
    for &perm in test_perms {
        let pv = permute_verts(&eq_verts, perm);
        let pb = build_4simplex_boundary(&pv);
        let (ap, np) = su2_coherent_4simplex_amplitude(&j2_p_s5, &pb, false, &ln_fact);
        let (am, nm) = su2_coherent_4simplex_amplitude(&j2_m_s5, &pb, false, &ln_fact);
        intertwiner_norm_max_err = intertwiner_norm_max_err.max(np).max(nm);
        let cur_abs = ap.mul(am).abs();
        let rel_err = (cur_abs - ref_abs).abs() / ref_abs.max(1e-30);
        s5_perm_max_err = s5_perm_max_err.max(rel_err);
    }

    // 9. Exact Casimir witnesses & strictly non-zero uniform + non-uniform booster samples
    let mut casimir_witnesses = Vec::new();
    for &(gn, gd, j2) in &[
        (1usize, 3usize, 6usize),
        (1, 3, 12),
        (1, 2, 4),
        (1, 2, 8),
        (1, 5, 10),
        (0, 1, 6),
    ] {
        let gamma = (gn as f64) / (gd as f64);
        let jp2 = (j2 * (gd + gn)) / (2 * gd);
        let jm2 = (j2 * (gd - gn)) / (2 * gd);
        let jf = 0.5 * (j2 as f64);
        let jpf = 0.5 * (jp2 as f64);
        let jmf = 0.5 * (jm2 as f64);
        let ratio = (jpf * (jpf + 1.0) - jmf * (jmf + 1.0)) / (jf * (jf + 1.0));
        casimir_witnesses.push(CasimirWitness {
            gamma_num: gn,
            gamma_den: gd,
            j2,
            jp2,
            jm2,
            casimir_ratio: ratio,
            casimir_ratio_err: (ratio - gamma).abs(),
        });
    }

    let mut booster_samples = Vec::new();
    for &(gn, gd, j2_faces, ip2, im2, i2) in &[
        // Uniform tetrahedral samples (all strictly non-zero, even 9j parity)
        (1usize, 3usize, [6usize, 6, 6, 6], 0usize, 0usize, 0usize),
        (1, 3, [6, 6, 6, 6], 2, 2, 0),
        (1, 3, [6, 6, 6, 6], 4, 0, 4),
        (1, 3, [6, 6, 6, 6], 4, 2, 2),
        (1, 2, [4, 4, 4, 4], 2, 0, 2),
        (1, 5, [10, 10, 10, 10], 2, 2, 0),
        (0, 1, [2, 2, 2, 2], 0, 0, 0),
        (0, 1, [2, 2, 2, 2], 2, 2, 0),
        // Non-uniform tetrahedral samples (2:1 stretched and asymmetric faces)
        (1, 3, [6, 12, 12, 12], 4, 2, 6),
        (1, 3, [6, 12, 12, 12], 8, 4, 12),
        (1, 2, [8, 16, 16, 16], 6, 2, 8),
        (1, 2, [4, 8, 4, 8], 3, 1, 4),
    ] {
        let mut jp = [0usize; 4];
        let mut jm = [0usize; 4];
        for f in 0..4 {
            jp[f] = (j2_faces[f] * (gd + gn)) / (2 * gd);
            jm[f] = (j2_faces[f] * (gd - gn)) / (2 * gd);
        }
        let fg = eprl_booster_fusion(jp, jm, j2_faces, ip2, im2, i2, &ln_fact);
        assert!(
            fg.abs() > 1e-6,
            "booster sample must be genuinely non-zero, got {fg}"
        );
        booster_samples.push(BoosterSample {
            gamma_num: gn,
            gamma_den: gd,
            j2_faces,
            ip2,
            im2,
            i2,
            f_gamma: fg,
        });
    }

    // 10. Fixed-j Barbero-Immirzi sweep (j = 10 full / j = 6 smoke) using canonical unnormalized
    // Livine-Speziale coherent intertwiners (BDFGH normalization, exact (j^+ j^-)^{-6} envelope).
    let (fixed_j2, fixed_gammas): (usize, Vec<(usize, usize)>) = match mode {
        RunMode::Full => (
            20,
            vec![(0, 1), (1, 5), (2, 5), (1, 2), (3, 5), (4, 5)],
        ),
        RunMode::Smoke => (12, vec![(0, 1), (1, 3), (1, 2), (2, 3)]),
    };
    let fixed_j2_mat = uniform_j2(fixed_j2);
    let fixed_s_regge = regge_action_for_j2(&fixed_j2_mat, &eq_bdy);
    let (bc_fixed_half, _) =
        su2_coherent_4simplex_amplitude(&uniform_j2(fixed_j2 / 2), &eq_bdy, false, &ln_fact);
    let amp_bc_fixed_abs = bc_fixed_half.mul(bc_fixed_half).abs();

    let mut fixed_points = Vec::new();
    let mut min_env_ratio = f64::INFINITY;
    let mut max_env_ratio = 0.0_f64;
    for &(gn, gd) in &fixed_gammas {
        let gamma = (gn as f64) / (gd as f64);
        let jp2 = (fixed_j2 * (gd + gn)) / (2 * gd);
        let jm2 = (fixed_j2 * (gd - gn)) / (2 * gd);
        let (ap, np) = su2_coherent_4simplex_amplitude(&uniform_j2(jp2), &eq_bdy, false, &ln_fact);
        let (am, nm) = su2_coherent_4simplex_amplitude(&uniform_j2(jm2), &eq_bdy, false, &ln_fact);
        intertwiner_norm_max_err = intertwiner_norm_max_err.max(np).max(nm);
        let amp = ap.mul(am);
        let ratio = amp.abs() / amp_bc_fixed_abs.max(1e-300);
        // Strip the exact BDFGH chiral-sector Hessian scaling (j^+ j^-)^{-6} / (j/2)^{-12} = (1 - gamma^2)^{-6}
        let env_ratio = (1.0 - gamma * gamma).powi(6) * ratio;
        if env_ratio < min_env_ratio {
            min_env_ratio = env_ratio;
        }
        if env_ratio > max_env_ratio {
            max_env_ratio = env_ratio;
        }
        fixed_points.push(GammaFixedPoint {
            gamma_num: gn,
            gamma_den: gd,
            gamma,
            jp2,
            jm2,
            amp_eprl: amp,
            amp_bc_coh_abs: amp_bc_fixed_abs,
            ratio_eprl_to_bc: ratio,
            envelope_normalized_ratio_eprl_to_bc: env_ratio,
            cos_gamma_s_regge: (gamma * fixed_s_regge).cos(),
        });
    }
    let fixed_rel_spread = (max_env_ratio - min_env_ratio) / max_env_ratio.max(1e-30);

    // 11. Equilateral k-scaling series for gamma = 1/3, 1/2, 1/5 and gamma = 0 Barrett-Crane
    // using canonical unnormalized Livine-Speziale coherent intertwiners (exact j^{-12} envelope
    // and booster equivariance factor == 1).
    let k_max_eq: usize = match mode {
        RunMode::Full => 6,
        RunMode::Smoke => 4,
    };
    let tet0_ord = TET_FACE_ORDER[0];
    let tet0_n = [
        eq_bdy.normals[0][tet0_ord[0]],
        eq_bdy.normals[0][tet0_ord[1]],
        eq_bdy.normals[0][tet0_ord[2]],
        eq_bdy.normals[0][tet0_ord[3]],
    ];

    let mut booster_rank1_max_err = 0.0_f64;
    let series_defs: &[(&str, usize, usize, usize)] = &[
        // (label, gamma_num, gamma_den, step_j2_per_k)
        ("gamma_1_over_3", 1, 3, 6), // j = 3k -> j2 = 6k, j+ = 2k (jp2 = 4k), j- = k (jm2 = 2k)
        ("gamma_1_over_2", 1, 2, 4), // j = 2k -> j2 = 4k, j+ = 3k/2 (jp2 = 3k), j- = k/2 (jm2 = k)
        ("gamma_1_over_5", 1, 5, 10), // j = 5k -> j2 = 10k, j+ = 3k (jp2 = 6k), j- = 2k (jm2 = 4k)
        ("barrett_crane_gamma_0", 0, 1, 4), // j = 2k -> j2 = 4k, j+ = j- = k (jp2 = jm2 = 2k)
    ];

    let mut eq_series = Vec::new();
    for &(label, gn, gd, step_j2) in series_defs {
        let gamma = (gn as f64) / (gd as f64);
        let mut points = Vec::new();
        let k_lim = if label == "gamma_1_over_5" && mode == RunMode::Smoke {
            3
        } else if label == "gamma_1_over_5" {
            4
        } else {
            k_max_eq
        };

        let mut env_scaled_re = Vec::new();
        let mut model_comb = Vec::new();

        for k in 1..=k_lim {
            let j2 = step_j2 * k;
            let jp2 = (j2 * (gd + gn)) / (2 * gd);
            let jm2 = (j2 * (gd - gn)) / (2 * gd);
            let j2_mat = uniform_j2(j2);
            let s_regge = regge_action_for_j2(&j2_mat, &eq_bdy);

            let (ap, np) = su2_coherent_4simplex_amplitude(&uniform_j2(jp2), &eq_bdy, false, &ln_fact);
            let (am, nm) = su2_coherent_4simplex_amplitude(&uniform_j2(jm2), &eq_bdy, false, &ln_fact);
            intertwiner_norm_max_err = intertwiner_norm_max_err.max(np).max(nm);
            let amp = ap.mul(am);
            if gn == 0 {
                assert!(
                    amp.re >= -1e-30,
                    "Barrett-Crane gamma=0 amplitude must be non-negative, got {}",
                    amp.re
                );
            }

            let (abc_half, _) =
                su2_coherent_4simplex_amplitude(&uniform_j2(j2 / 2), &eq_bdy, false, &ln_fact);
            let amp_bc_coh_abs = abc_half.mul(abc_half).abs();
            let amp_bc_unweighted = if j2 / 2 <= 10 {
                barrett_crane_unweighted_trace(&uniform_j2(j2 / 2), &ln_fact)
            } else {
                0.0
            };

            let rank1_err = if j2 <= 12 {
                let err = check_booster_equivariance_rank1([jp2; 4], [jm2; 4], [j2; 4], tet0_n, &ln_fact);
                booster_rank1_max_err = booster_rank1_max_err.max(err);
                err
            } else {
                0.0
            };

            let jf = 0.5 * (j2 as f64);
            let ratio = amp.abs() / amp_bc_coh_abs.max(1e-300);
            env_scaled_re.push(amp.re * jf.powi(12));
            model_comb.push((s_regge + bdfgh_maslov_two_phi0).cos() + (gamma * s_regge).cos());

            points.push(EprlSeriesPoint {
                k,
                j2,
                jp2,
                jm2,
                s_regge,
                amp_eprl: amp,
                amp_bc_coh_abs,
                amp_bc_unweighted,
                ratio_eprl_to_bc_coh: ratio,
                cos_s_regge: s_regge.cos(),
                cos_gamma_s_regge: (gamma * s_regge).cos(),
                booster_rank1_err: rank1_err,
            });
        }
        let corr = pearson_corr(&env_scaled_re, &model_comb);
        if gn > 0 {
            assert!(
                corr > 0.85,
                "signed BDFGH Regge phase correlation for {label} too low: {corr}"
            );
        }
        eq_series.push(EprlSeries {
            label: label.to_string(),
            gamma_num: gn,
            gamma_den: gd,
            gamma,
            points,
            regge_phase_corr: corr,
            bdfgh_maslov_two_phi0,
        });
    }

    // 12. Non-equilateral (2:1 stretched) 4-simplex EPRL series for gamma = 1/3 and gamma = 1/2
    // Side tetrahedra carry (j_base, j_side, j_side, j_side) with j_side = 2 * j_base, so SU(2)
    // intertwiner parity (jb2 + 3 * js2 even) requires integer base spins (even doubled spins)
    // simultaneously in SU(2)_+, SU(2)_-, and the gamma = 0 Barrett-Crane reference (j/2).
    // Minimal parity-admissible base steps: jb2 = 12*k for gamma = 1/3, jb2 = 8*k for gamma = 1/2.
    let neq_tet0_n = [
        neq_bdy.normals[0][tet0_ord[0]],
        neq_bdy.normals[0][tet0_ord[1]],
        neq_bdy.normals[0][tet0_ord[2]],
        neq_bdy.normals[0][tet0_ord[3]],
    ];
    let neq_rk1_g13 = check_booster_equivariance_rank1(
        [4, 8, 8, 8],
        [2, 4, 4, 4],
        [6, 12, 12, 12],
        neq_tet0_n,
        &ln_fact,
    );
    let neq_rk1_g12 = check_booster_equivariance_rank1(
        [6, 12, 12, 12],
        [2, 4, 4, 4],
        [8, 16, 16, 16],
        neq_tet0_n,
        &ln_fact,
    );
    let non_eq_booster_rank1_max_err = neq_rk1_g13.max(neq_rk1_g12);
    booster_rank1_max_err = booster_rank1_max_err.max(non_eq_booster_rank1_max_err);

    let k_max_neq: usize = match mode {
        RunMode::Full => 3,
        RunMode::Smoke => 2,
    };
    let mut non_eq_g13 = Vec::new();
    for k in 1..=k_max_neq {
        let jb2 = 12 * k;
        let js2 = 24 * k;
        let j_full = stretched_j2(jb2, js2);
        let j_p = stretched_j2(8 * k, 16 * k);
        let j_m = stretched_j2(4 * k, 8 * k);
        let j_h = stretched_j2(6 * k, 12 * k);
        let (ap, _) = su2_coherent_4simplex_amplitude(&j_p, &neq_bdy, false, &ln_fact);
        let (am, _) = su2_coherent_4simplex_amplitude(&j_m, &neq_bdy, false, &ln_fact);
        let (ah, _) = su2_coherent_4simplex_amplitude(&j_h, &neq_bdy, false, &ln_fact);
        let amp = ap.mul(am);
        let bc_abs = ah.mul(ah).abs();
        non_eq_g13.push(NonEqPoint {
            k,
            j_base2: jb2,
            j_side2: js2,
            s_regge: regge_action_for_j2(&j_full, &neq_bdy),
            amp_eprl: amp,
            amp_bc_coh_abs: bc_abs,
            ratio_eprl_to_bc_coh: amp.abs() / bc_abs.max(1e-300),
        });
    }

    let mut non_eq_g12 = Vec::new();
    for k in 1..=k_max_neq {
        let jb2 = 8 * k;
        let js2 = 16 * k;
        let j_full = stretched_j2(jb2, js2);
        let j_p = stretched_j2(6 * k, 12 * k);
        let j_m = stretched_j2(2 * k, 4 * k);
        let j_h = stretched_j2(4 * k, 8 * k);
        let (ap, _) = su2_coherent_4simplex_amplitude(&j_p, &neq_bdy, false, &ln_fact);
        let (am, _) = su2_coherent_4simplex_amplitude(&j_m, &neq_bdy, false, &ln_fact);
        let (ah, _) = su2_coherent_4simplex_amplitude(&j_h, &neq_bdy, false, &ln_fact);
        let amp = ap.mul(am);
        let bc_abs = ah.mul(ah).abs();
        non_eq_g12.push(NonEqPoint {
            k,
            j_base2: jb2,
            j_side2: js2,
            s_regge: regge_action_for_j2(&j_full, &neq_bdy),
            amp_eprl: amp,
            amp_bc_coh_abs: bc_abs,
            ratio_eprl_to_bc_coh: amp.abs() / bc_abs.max(1e-300),
        });
    }

    Part1Result {
        w3j_orth_err,
        w6j_orth_err,
        w9j_red_err,
        booster_gamma1_err,
        booster_rank1_max_err,
        booster_direct_3j_err,
        trace_vs_brute_15j_err,
        s5_perm_max_err,
        intertwiner_norm_max_err,
        bdfgh_maslov_two_phi0,
        casimir_witnesses,
        booster_samples,
        fixed_j2,
        fixed_s_regge,
        fixed_points,
        fixed_rel_spread,
        eq_series,
        non_eq_theta_base: neq_bdy.dihedrals[0][4],
        non_eq_theta_side: neq_bdy.dihedrals[0][1],
        non_eq_closure_err: neq_bdy.closure_max_err,
        non_eq_booster_rank1_max_err,
        non_eq_g13,
        non_eq_g12,
    }
}

// =========================================================================
// PART 2: GENUINE INDEFINITE 4D REGGE EINSTEIN-HILBERT HESSIAN ON 24-CELL
// =========================================================================

fn d4_roots_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1i32, -1] {
                for &sb in &[1i32, -1] {
                    let mut v = [0i32; 4];
                    v[a] = sa;
                    v[b] = sb;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    out
}

fn cell_centers_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for axis in 0..4 {
        for &s in &[2i32, -2] {
            let mut c = [0i32; 4];
            c[axis] = s;
            out[idx] = c;
            idx += 1;
        }
    }
    for bits in 0..16usize {
        let mut c = [0i32; 4];
        for m in 0..4 {
            c[m] = if ((bits >> m) & 1) == 0 { 1 } else { -1 };
        }
        out[idx] = c;
        idx += 1;
    }
    assert_eq!(idx, 24);
    out
}

struct Complex24CellB4 {
    verts: Vec<[f64; 4]>,
    edges: Vec<(usize, usize)>,
    edge_index: BTreeMap<(usize, usize), usize>,
    triangles: Vec<[usize; 3]>,
    tri_is_interior: Vec<bool>,
    simplices: Vec<[usize; 5]>,
    simplex_edges: Vec<[[usize; 5]; 5]>,
    simplex_opp_tri: Vec<[[usize; 5]; 5]>,
    radial_edge_ids: Vec<usize>,
    s3_edges: usize,
    s3_faces: usize,
    s3_cells: usize,
    tri_s3_edges: usize,
    tri_s3_faces: usize,
    tri_s3_tets: usize,
    b4_tets: usize,
}

fn build_24cell_b4_complex() -> Complex24CellB4 {
    let roots = d4_roots_24();
    let centers = cell_centers_24();

    // Verify S^3 24-cell topology
    let mut s3_edges = 0usize;
    let mut adj = [[false; 24]; 24];
    for i in 0..24 {
        for j in (i + 1)..24 {
            let d: i32 = (0..4).map(|k| roots[i][k] * roots[j][k]).sum();
            if d == 1 {
                adj[i][j] = true;
                adj[j][i] = true;
                s3_edges += 1;
            }
        }
    }
    assert_eq!(s3_edges, 96);

    let mut s3_faces = 0usize;
    for i in 0..24 {
        for j in (i + 1)..24 {
            if !adj[i][j] {
                continue;
            }
            for k in (j + 1)..24 {
                if adj[i][k] && adj[j][k] {
                    s3_faces += 1;
                }
            }
        }
    }
    assert_eq!(s3_faces, 96);

    // Triangulate each of the 24 octahedral cells into 4 tetrahedra along 1 canonical diagonal
    let mut tets_s3: Vec<[usize; 4]> = Vec::with_capacity(96);
    for c in &centers {
        let mut cell_v = Vec::with_capacity(6);
        for (i, r) in roots.iter().enumerate() {
            let dot: i32 = (0..4).map(|k| c[k] * r[k]).sum();
            if dot == 2 {
                cell_v.push(i);
            }
        }
        assert_eq!(cell_v.len(), 6);
        // Partition the 6 vertices into 3 antipodal pairs (u + v == c, |u - v|^2 == 4)
        let mut used = [false; 6];
        let mut pairs = Vec::with_capacity(3);
        for a in 0..6 {
            if used[a] {
                continue;
            }
            let va = cell_v[a];
            let mut found = None;
            for b in (a + 1)..6 {
                let vb = cell_v[b];
                let d2: i32 = (0..4).map(|k| (roots[va][k] - roots[vb][k]).pow(2)).sum();
                if d2 == 4 {
                    found = Some(b);
                    break;
                }
            }
            let b = found.expect("octahedron antipodal vertex");
            used[a] = true;
            used[b] = true;
            pairs.push((va, cell_v[b]));
        }
        assert_eq!(pairs.len(), 3);
        let (p0, q0) = pairs[0];
        let eq_cycle = [pairs[1].0, pairs[2].0, pairs[1].1, pairs[2].1];
        for m in 0..4 {
            let mut tet = [p0, q0, eq_cycle[m], eq_cycle[(m + 1) % 4]];
            tet.sort();
            tets_s3.push(tet);
        }
    }
    assert_eq!(tets_s3.len(), 96);

    // Count triangulated S^3 f-vector
    let mut tri_s3_edge_set: BTreeSet<(usize, usize)> = BTreeSet::new();
    let mut tri_s3_face_set: BTreeSet<[usize; 3]> = BTreeSet::new();
    for t in &tets_s3 {
        for a in 0..4 {
            for b in (a + 1)..4 {
                tri_s3_edge_set.insert((t[a], t[b]));
            }
        }
        for drop in 0..4 {
            let mut f = [0usize; 3];
            let mut k = 0usize;
            for m in 0..4 {
                if m != drop {
                    f[k] = t[m];
                    k += 1;
                }
            }
            tri_s3_face_set.insert(f);
        }
    }
    assert_eq!(tri_s3_edge_set.len(), 120);
    assert_eq!(tri_s3_face_set.len(), 192);

    // Cone to central apex 24 at (0, 0, 0, 0)
    let mut verts: Vec<[f64; 4]> = roots
        .iter()
        .map(|r| [r[0] as f64, r[1] as f64, r[2] as f64, r[3] as f64])
        .collect();
    verts.push([0.0, 0.0, 0.0, 0.0]);
    let apex = 24usize;

    let mut simplices: Vec<[usize; 5]> = Vec::with_capacity(96);
    let mut edge_set: BTreeSet<(usize, usize)> = BTreeSet::new();
    let mut tri_set: BTreeSet<[usize; 3]> = BTreeSet::new();
    let mut tet_set: BTreeSet<[usize; 4]> = BTreeSet::new();

    for t in &tets_s3 {
        let mut s = [t[0], t[1], t[2], t[3], apex];
        s.sort();
        simplices.push(s);
        for a in 0..5 {
            for b in (a + 1)..5 {
                edge_set.insert((s[a], s[b]));
            }
        }
        for a in 0..5 {
            for b in (a + 1)..5 {
                for c in (b + 1)..5 {
                    tri_set.insert([s[a], s[b], s[c]]);
                }
            }
        }
        for drop in 0..5 {
            let mut q = [0usize; 4];
            let mut k = 0usize;
            for m in 0..5 {
                if m != drop {
                    q[k] = s[m];
                    k += 1;
                }
            }
            tet_set.insert(q);
        }
    }

    let edges: Vec<(usize, usize)> = edge_set.into_iter().collect();
    let triangles: Vec<[usize; 3]> = tri_set.into_iter().collect();
    assert_eq!(edges.len(), 144);
    assert_eq!(triangles.len(), 312);
    assert_eq!(tet_set.len(), 288);
    assert_eq!(simplices.len(), 96);

    let mut edge_index = BTreeMap::new();
    for (idx, &e) in edges.iter().enumerate() {
        edge_index.insert(e, idx);
    }
    let mut tri_index = BTreeMap::new();
    let mut tri_is_interior = Vec::with_capacity(triangles.len());
    for (idx, &t) in triangles.iter().enumerate() {
        tri_index.insert(t, idx);
        tri_is_interior.push(t[0] == apex || t[1] == apex || t[2] == apex);
    }

    let mut radial_edge_ids = Vec::with_capacity(24);
    for v in 0..24 {
        radial_edge_ids.push(*edge_index.get(&(v, apex)).expect("radial spoke"));
    }

    let mut simplex_edges = Vec::with_capacity(96);
    let mut simplex_opp_tri = Vec::with_capacity(96);
    for s in &simplices {
        let mut se = [[0usize; 5]; 5];
        let mut st = [[0usize; 5]; 5];
        for a in 0..5 {
            for b in (a + 1)..5 {
                let eid = *edge_index.get(&(s[a], s[b])).unwrap();
                se[a][b] = eid;
                se[b][a] = eid;
                let mut tri = [0usize; 3];
                let mut k = 0usize;
                for m in 0..5 {
                    if m != a && m != b {
                        tri[k] = s[m];
                        k += 1;
                    }
                }
                let tid = *tri_index.get(&tri).unwrap();
                st[a][b] = tid;
                st[b][a] = tid;
            }
        }
        simplex_edges.push(se);
        simplex_opp_tri.push(st);
    }

    Complex24CellB4 {
        verts,
        edges,
        edge_index,
        triangles,
        tri_is_interior,
        simplices,
        simplex_edges,
        simplex_opp_tri,
        radial_edge_ids,
        s3_edges,
        s3_faces,
        s3_cells: 24,
        tri_s3_edges: tri_s3_edge_set.len(),
        tri_s3_faces: tri_s3_face_set.len(),
        tri_s3_tets: tets_s3.len(),
        b4_tets: tet_set.len(),
    }
}

/// Invert a 4x4 real matrix via Gauss-Jordan with partial pivoting.
fn invert_4x4(m: [[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let mut a = [[0.0_f64; 8]; 4];
    for r in 0..4 {
        for c in 0..4 {
            a[r][c] = m[r][c];
        }
        a[r][4 + r] = 1.0;
    }
    for col in 0..4 {
        let mut piv = col;
        for r in (col + 1)..4 {
            if a[r][col].abs() > a[piv][col].abs() {
                piv = r;
            }
        }
        if piv != col {
            a.swap(col, piv);
        }
        let d = a[col][col];
        assert!(d.abs() > 1e-14, "singular 4x4 simplex Gram matrix");
        let inv_d = 1.0 / d;
        for c in col..8 {
            a[col][c] *= inv_d;
        }
        for r in 0..4 {
            if r == col {
                continue;
            }
            let f = a[r][col];
            if f != 0.0 {
                for c in col..8 {
                    a[r][c] -= f * a[col][c];
                }
            }
        }
    }
    let mut inv = [[0.0_f64; 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            inv[r][c] = a[r][4 + c];
        }
    }
    inv
}

/// Compute extended 5x5 inverse Gram matrix Q = B^T G^{-1} B and 4D Euclidean interior
/// dihedral angles theta[a][b] (for triangle opposite edge (a, b)) from squared edge lengths.
fn four_simplex_q_and_dihedrals(l2: &[[f64; 5]; 5]) -> ([[f64; 5]; 5], [[f64; 5]; 5]) {
    let mut g = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            g[i][j] = 0.5 * (l2[0][i + 1] + l2[0][j + 1] - l2[i + 1][j + 1]);
        }
    }
    let h = invert_4x4(g);
    let mut q = [[0.0_f64; 5]; 5];
    for i in 0..4 {
        for j in 0..4 {
            q[i + 1][j + 1] = h[i][j];
        }
    }
    let mut q00 = 0.0_f64;
    for j in 0..4 {
        let mut s = 0.0_f64;
        for i in 0..4 {
            s += h[i][j];
        }
        q[0][j + 1] = -s;
        q[j + 1][0] = -s;
        q00 += s;
    }
    q[0][0] = q00;

    let mut th = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let cos_val = (-q[a][b] / (q[a][a] * q[b][b]).sqrt()).clamp(-1.0, 1.0);
            let ang = cos_val.acos();
            th[a][b] = ang;
            th[b][a] = ang;
        }
    }
    (q, th)
}

/// Exact 4D Euclidean interior dihedral angles theta[a][b] (for triangle opposite edge (a, b))
/// computed coordinate-free from the 10 squared edge lengths l2[a][b] via inverse Gram matrix.
fn four_simplex_dihedrals(l2: &[[f64; 5]; 5]) -> [[f64; 5]; 5] {
    four_simplex_q_and_dihedrals(l2).1
}

/// Heron area of a triangle given its 3 edge lengths.
#[inline]
fn tri_area_heron(a: f64, b: f64, c: f64) -> f64 {
    let s = 0.5 * (a + b + c);
    (s * (s - a) * (s - b) * (s - c)).max(0.0).sqrt()
}

/// Exact Euclidean Einstein-Hilbert + Gibbons-Hawking-York Regge action on B^4:
/// I_EH(l) = - sum_{t in int} A_t (2 pi - sum theta) - sum_{t in bdy} A_t (pi - sum theta).
fn regge_i_eh_action(cpx: &Complex24CellB4, lengths: &[f64]) -> (f64, Vec<f64>) {
    let n_tri = cpx.triangles.len();
    let mut theta_sum = vec![0.0_f64; n_tri];

    for (si, se) in cpx.simplex_edges.iter().enumerate() {
        let mut l2 = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in (a + 1)..5 {
                let len = lengths[se[a][b]];
                l2[a][b] = len * len;
                l2[b][a] = len * len;
            }
        }
        let th = four_simplex_dihedrals(&l2);
        let st = &cpx.simplex_opp_tri[si];
        for a in 0..5 {
            for b in (a + 1)..5 {
                theta_sum[st[a][b]] += th[a][b];
            }
        }
    }

    let mut i_eh = 0.0_f64;
    let mut deficits = vec![0.0_f64; n_tri];
    for (ti, tri) in cpx.triangles.iter().enumerate() {
        let l01 = lengths[*cpx.edge_index.get(&(tri[0], tri[1])).unwrap()];
        let l02 = lengths[*cpx.edge_index.get(&(tri[0], tri[2])).unwrap()];
        let l12 = lengths[*cpx.edge_index.get(&(tri[1], tri[2])).unwrap()];
        let area = tri_area_heron(l01, l02, l12);
        let target = if cpx.tri_is_interior[ti] {
            2.0 * PI
        } else {
            PI
        };
        let def = target - theta_sum[ti];
        deficits[ti] = def;
        i_eh -= area * def;
    }
    (i_eh, deficits)
}

fn flat_edge_lengths(cpx: &Complex24CellB4, radial_scale: f64) -> Vec<f64> {
    cpx.edges
        .iter()
        .map(|&(u, v)| {
            let d = sub4(cpx.verts[u], cpx.verts[v]);
            let base = dot4(d, d).sqrt();
            if u == 24 || v == 24 {
                base * radial_scale
            } else {
                base
            }
        })
        .collect()
}

/// Exact analytical radial gradient of I_EH via the 4D Schlaefli identity:
/// dI_EH / dl_i = - sum_{t in int, e_i in t} (dA_t / dl_i) * epsilon_t.
fn regge_radial_gradient_schlaefli(cpx: &Complex24CellB4, lengths: &[f64]) -> Vec<f64> {
    let (_, deficits) = regge_i_eh_action(cpx, lengths);
    let mut grad = vec![0.0_f64; 24];
    for (ti, tri) in cpx.triangles.iter().enumerate() {
        if !cpx.tri_is_interior[ti] {
            continue;
        }
        let v0 = tri[0];
        let v1 = tri[1];
        debug_assert_eq!(tri[2], 24);
        let a = lengths[cpx.radial_edge_ids[v0]];
        let b = lengths[cpx.radial_edge_ids[v1]];
        let c = lengths[*cpx.edge_index.get(&(v0, v1)).unwrap()];
        let area = tri_area_heron(a, b, c);
        let da = a * (b * b + c * c - a * a) / (8.0 * area);
        let db = b * (a * a + c * c - b * b) / (8.0 * area);
        let def = deficits[ti];
        grad[v0] -= da * def;
        grad[v1] -= db * def;
    }
    grad
}

/// Fourth-order central-difference first variation of the full I_EH + I_GHY Regge action
/// with respect to the 24 radial spokes, directly testing the 4D Schlaefli identity.
fn regge_radial_gradient_fd4(cpx: &Complex24CellB4, base_lengths: &[f64], h: f64) -> Vec<f64> {
    let mut l_work = base_lengths.to_vec();
    let mut grad = vec![0.0_f64; 24];
    for i in 0..24 {
        let ei = cpx.radial_edge_ids[i];
        let orig = base_lengths[ei];
        l_work[ei] = orig + 2.0 * h;
        let fp2 = regge_i_eh_action(cpx, &l_work).0;
        l_work[ei] = orig + h;
        let fp1 = regge_i_eh_action(cpx, &l_work).0;
        l_work[ei] = orig - h;
        let fm1 = regge_i_eh_action(cpx, &l_work).0;
        l_work[ei] = orig - 2.0 * h;
        let fm2 = regge_i_eh_action(cpx, &l_work).0;
        l_work[ei] = orig;
        grad[i] = (-fp2 + 8.0 * fp1 - 8.0 * fm1 + fm2) / (12.0 * h);
    }
    grad
}

/// Exact analytical 24x24 indefinite Einstein-Hilbert Regge Hessian with respect to the 24 radial
/// spoke lengths, computed without forced symmetrization via exact Heron area derivatives and the
/// exact inverse-Gram dihedral variation dQ = (1/2) Q (dD) Q inside each 4-simplex.
fn regge_radial_hessian_exact(cpx: &Complex24CellB4, lengths: &[f64]) -> Vec<f64> {
    let n = 24usize;
    let n_tri = cpx.triangles.len();
    let mut theta_sum = vec![0.0_f64; n_tri];

    let mut simplex_q = Vec::with_capacity(cpx.simplices.len());
    for (si, se) in cpx.simplex_edges.iter().enumerate() {
        let mut l2 = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in (a + 1)..5 {
                let len = lengths[se[a][b]];
                l2[a][b] = len * len;
                l2[b][a] = len * len;
            }
        }
        let (q, th) = four_simplex_q_and_dihedrals(&l2);
        let st = &cpx.simplex_opp_tri[si];
        for a in 0..5 {
            for b in (a + 1)..5 {
                theta_sum[st[a][b]] += th[a][b];
            }
        }
        simplex_q.push(q);
    }

    let mut hess = vec![0.0_f64; n * n];
    let mut tri_v0 = vec![0usize; n_tri];
    let mut tri_v1 = vec![0usize; n_tri];
    let mut tri_da = vec![0.0_f64; n_tri];
    let mut tri_db = vec![0.0_f64; n_tri];
    for (ti, tri) in cpx.triangles.iter().enumerate() {
        if !cpx.tri_is_interior[ti] {
            continue;
        }
        let v0 = tri[0];
        let v1 = tri[1];
        debug_assert_eq!(tri[2], 24);
        let a = lengths[cpx.radial_edge_ids[v0]];
        let b = lengths[cpx.radial_edge_ids[v1]];
        let c = lengths[*cpx.edge_index.get(&(v0, v1)).unwrap()];
        let area = tri_area_heron(a, b, c);
        let da = a * (b * b + c * c - a * a) / (8.0 * area);
        let db = b * (a * a + c * c - b * b) / (8.0 * area);
        let daa = (b * b + c * c - 3.0 * a * a) / (8.0 * area) - (da * da) / area;
        let dbb = (a * a + c * c - 3.0 * b * b) / (8.0 * area) - (db * db) / area;
        let dab = (a * b) / (4.0 * area) - (da * db) / area;
        let def = 2.0 * PI - theta_sum[ti];

        tri_v0[ti] = v0;
        tri_v1[ti] = v1;
        tri_da[ti] = da;
        tri_db[ti] = db;

        hess[v0 * n + v0] -= daa * def;
        hess[v1 * n + v1] -= dbb * def;
        hess[v0 * n + v1] -= dab * def;
        hess[v1 * n + v0] -= dab * def;
    }

    for (si, s) in cpx.simplices.iter().enumerate() {
        debug_assert_eq!(s[4], 24);
        let q = &simplex_q[si];
        let se = &cpx.simplex_edges[si];
        let st = &cpx.simplex_opp_tri[si];

        for k in 0..4 {
            let j = s[k];
            let len_j = lengths[se[k][4]];
            for a in 0..4 {
                let qaa = q[a][a];
                let dq_aa = 2.0 * len_j * q[a][k] * q[a][4];
                for b in (a + 1)..4 {
                    let qbb = q[b][b];
                    let qab = q[a][b];
                    let dq_bb = 2.0 * len_j * q[b][k] * q[b][4];
                    let dq_ab = len_j * (q[a][k] * q[4][b] + q[a][4] * q[k][b]);
                    let denom_q = (qaa * qbb).sqrt();
                    let cos_ab = (-qab / denom_q).clamp(-1.0, 1.0);
                    let sin_ab = (1.0 - cos_ab * cos_ab).max(0.0).sqrt();
                    let dtheta = (dq_ab - 0.5 * qab * (dq_aa / qaa + dq_bb / qbb))
                        / (sin_ab * denom_q);

                    let ti = st[a][b];
                    debug_assert!(cpx.tri_is_interior[ti]);
                    let v0 = tri_v0[ti];
                    let v1 = tri_v1[ti];
                    hess[v0 * n + j] += tri_da[ti] * dtheta;
                    hess[v1 * n + j] += tri_db[ti] * dtheta;
                }
            }
        }
    }
    hess
}

/// Central-difference 24x24 Regge Hessian obtained by differentiating the exact Schlaefli
/// radial gradient at step h, used to independently cross-check the analytical Hessian.
fn regge_radial_hessian_fd_from_grad(
    cpx: &Complex24CellB4,
    base_lengths: &[f64],
    h: f64,
) -> Vec<f64> {
    let n = 24usize;
    let mut l_work = base_lengths.to_vec();
    let mut hess = vec![0.0_f64; n * n];
    for j in 0..n {
        let ej = cpx.radial_edge_ids[j];
        let orig = base_lengths[ej];
        l_work[ej] = orig + h;
        let gp = regge_radial_gradient_schlaefli(cpx, &l_work);
        l_work[ej] = orig - h;
        let gm = regge_radial_gradient_schlaefli(cpx, &l_work);
        l_work[ej] = orig;
        for i in 0..n {
            hess[i * n + j] = (gp[i] - gm[i]) / (2.0 * h);
        }
    }
    hess
}

/// Real symmetric Jacobi eigensolver returning (sorted eigenvalues, column-major eigenvectors).
fn jacobi_sym_real(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..200 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-15 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = c * vkp - s * vkq;
                    v[k * n + q] = s * vkp + c * vkq;
                }
            }
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (a[i * n + i], i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
    let mut eigs = Vec::with_capacity(n);
    let mut evecs = vec![0.0_f64; n * n];
    for (new_col, &(lam, old_col)) in pairs.iter().enumerate() {
        eigs.push(lam);
        for row in 0..n {
            evecs[row * n + new_col] = v[row * n + old_col];
        }
    }
    (eigs, evecs)
}

/// Invert a general real n x n matrix via Gauss-Jordan with partial pivoting.
fn invert_real_mat(m: &[f64], n: usize) -> Vec<f64> {
    let mut aug = vec![0.0_f64; n * 2 * n];
    for r in 0..n {
        for c in 0..n {
            aug[r * 2 * n + c] = m[r * n + c];
        }
        aug[r * 2 * n + n + r] = 1.0;
    }
    for col in 0..n {
        let mut piv = col;
        for r in (col + 1)..n {
            if aug[r * 2 * n + col].abs() > aug[piv * 2 * n + col].abs() {
                piv = r;
            }
        }
        if piv != col {
            for c in 0..(2 * n) {
                aug.swap(col * 2 * n + c, piv * 2 * n + c);
            }
        }
        let d = aug[col * 2 * n + col];
        assert!(d.abs() > 1e-13, "singular matrix in invert_real_mat");
        let inv_d = 1.0 / d;
        for c in col..(2 * n) {
            aug[col * 2 * n + c] *= inv_d;
        }
        for r in 0..n {
            if r == col {
                continue;
            }
            let f = aug[r * 2 * n + col];
            if f != 0.0 {
                for c in col..(2 * n) {
                    aug[r * 2 * n + c] -= f * aug[col * 2 * n + c];
                }
            }
        }
    }
    let mut out = vec![0.0_f64; n * n];
    for r in 0..n {
        for c in 0..n {
            out[r * n + c] = aug[r * 2 * n + n + c];
        }
    }
    out
}

fn mat_mul_real(a: &[f64], ar: usize, ac: usize, b: &[f64], bc: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; ar * bc];
    for i in 0..ar {
        for k in 0..ac {
            let aik = a[i * ac + k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..bc {
                out[i * bc + j] += aik * b[k * bc + j];
            }
        }
    }
    out
}

fn transpose_real(a: &[f64], r: usize, c: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; c * r];
    for i in 0..r {
        for j in 0..c {
            out[j * r + i] = a[i * c + j];
        }
    }
    out
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Inertia {
    n_neg: usize,
    n_zero: usize,
    n_pos: usize,
}

fn count_inertia(eigs: &[f64], zero_tol: f64) -> Inertia {
    let mut n_neg = 0;
    let mut n_zero = 0;
    let mut n_pos = 0;
    for &lam in eigs {
        if lam < -zero_tol {
            n_neg += 1;
        } else if lam > zero_tol {
            n_pos += 1;
        } else {
            n_zero += 1;
        }
    }
    Inertia {
        n_neg,
        n_zero,
        n_pos,
    }
}

/// Compute block Schur complement S = A - C B^{-1} C^T eliminating the last n_elim rows/cols,
/// returning (S, lambda_min(B), ||C||_F, ||C^T v_conf||, max_asym(S)).
fn block_schur_last(h: &[f64], n: usize, n_elim: usize) -> (Vec<f64>, f64, f64, f64, f64) {
    let n_ret = n - n_elim;
    let mut a = vec![0.0_f64; n_ret * n_ret];
    let mut c = vec![0.0_f64; n_ret * n_elim];
    let mut b = vec![0.0_f64; n_elim * n_elim];
    for i in 0..n_ret {
        for j in 0..n_ret {
            a[i * n_ret + j] = h[i * n + j];
        }
        for j in 0..n_elim {
            c[i * n_elim + j] = h[i * n + (n_ret + j)];
        }
    }
    for i in 0..n_elim {
        for j in 0..n_elim {
            b[i * n_elim + j] = h[(n_ret + i) * n + (n_ret + j)];
        }
    }
    let (b_eigs, _) = jacobi_sym_real(&b, n_elim);
    let b_min_eig = b_eigs[0];
    assert!(
        b_min_eig > 1e-8,
        "eliminated bulk block B must be strictly positive definite, got min eig {b_min_eig}"
    );
    let c_frob = c.iter().map(|x| x * x).sum::<f64>().sqrt();
    let inv_sqrt_ret = (n_ret as f64).sqrt().recip();
    let mut conf_coup_sq = 0.0_f64;
    for j in 0..n_elim {
        let mut acc = 0.0_f64;
        for i in 0..n_ret {
            acc += c[i * n_elim + j] * inv_sqrt_ret;
        }
        conf_coup_sq += acc * acc;
    }
    let conf_coup_norm = conf_coup_sq.sqrt();

    let b_inv = invert_real_mat(&b, n_elim);
    let ct = transpose_real(&c, n_ret, n_elim);
    let cb_inv = mat_mul_real(&c, n_ret, n_elim, &b_inv, n_elim);
    let corr = mat_mul_real(&cb_inv, n_ret, n_elim, &ct, n_ret);

    let mut s = vec![0.0_f64; n_ret * n_ret];
    for i in 0..n_ret * n_ret {
        s[i] = a[i] - corr[i];
    }
    let mut sym_err = 0.0_f64;
    for i in 0..n_ret {
        for j in (i + 1)..n_ret {
            sym_err = sym_err.max((s[i * n_ret + j] - s[j * n_ret + i]).abs());
        }
    }
    (s, b_min_eig, c_frob, conf_coup_norm, sym_err)
}

/// Partition the 24 physical radial spokes (D_4 roots) into the 3 disjoint inscribed 16-cells
/// (8 spokes each, each an exact independent set of the 24-cell edge graph):
///   16-cell #1 (indices 0..8):  {(+-1, +-1, 0, 0), (0, 0, +-1, +-1)}
///   16-cell #2 (indices 8..16): {(+-1, 0, +-1, 0), (0, +-1, 0, +-1)}
///   16-cell #3 (indices 16..24): {(+-1, 0, 0, +-1), (0, +-1, +-1, 0)}
fn inscribed_16cell_spoke_permutation(roots: &[[i32; 4]; 24]) -> [usize; 24] {
    let mut cell1 = Vec::with_capacity(8);
    let mut cell2 = Vec::with_capacity(8);
    let mut cell3 = Vec::with_capacity(8);
    for (idx, r) in roots.iter().enumerate() {
        let c1 = (r[0] != 0 && r[1] != 0) || (r[2] != 0 && r[3] != 0);
        let c2 = (r[0] != 0 && r[2] != 0) || (r[1] != 0 && r[3] != 0);
        let c3 = (r[0] != 0 && r[3] != 0) || (r[1] != 0 && r[2] != 0);
        if c1 {
            cell1.push(idx);
        } else if c2 {
            cell2.push(idx);
        } else {
            assert!(c3, "D_4 root failed 16-cell partition");
            cell3.push(idx);
        }
    }
    assert_eq!(cell1.len(), 8);
    assert_eq!(cell2.len(), 8);
    assert_eq!(cell3.len(), 8);

    // Verify every inscribed 16-cell is an exact independent set of the 24-cell edge graph
    for cell in [&cell1, &cell2, &cell3] {
        for a in 0..8 {
            for b in (a + 1)..8 {
                let ra = roots[cell[a]];
                let rb = roots[cell[b]];
                let d: i32 = (0..4).map(|k| ra[k] * rb[k]).sum();
                assert_ne!(d, 1, "inscribed 16-cell must be an independent set");
            }
        }
    }

    let mut perm = [0usize; 24];
    for i in 0..8 {
        perm[i] = cell1[i];
        perm[8 + i] = cell2[i];
        perm[16 + i] = cell3[i];
    }
    perm
}

/// Rayleigh quotient v_conf^T H v_conf of the uniform radial conformal mode (1,...,1)/sqrt(n).
fn uniform_rayleigh(h: &[f64], n: usize) -> f64 {
    let sum: f64 = h.iter().sum();
    sum / (n as f64)
}

/// Maximum residual ||H * u^{(mu)}|| across the 4 exact apex-translation diffeomorphism modes
/// restricted to the first n spokes of perm (normalized to unit vectors).
fn diffeo_nullspace_max_residual(
    h: &[f64],
    n: usize,
    roots: &[[i32; 4]; 24],
    perm: &[usize; 24],
) -> f64 {
    let mut max_res = 0.0_f64;
    for mu in 0..4 {
        let mut u = vec![0.0_f64; n];
        let mut nrm2 = 0.0_f64;
        for i in 0..n {
            let val = roots[perm[i]][mu] as f64;
            u[i] = val;
            nrm2 += val * val;
        }
        let inv_nrm = nrm2.sqrt().recip();
        for x in &mut u {
            *x *= inv_nrm;
        }
        let mut res2 = 0.0_f64;
        for i in 0..n {
            let mut acc = 0.0_f64;
            for j in 0..n {
                acc += h[i * n + j] * u[j];
            }
            res2 += acc * acc;
        }
        max_res = max_res.max(res2.sqrt());
    }
    max_res
}

struct SchurGenRecord {
    generation: usize,
    dim_before: usize,
    dim_after: usize,
    dim_eliminated: usize,
    eliminated_min_eig: f64,
    coupling_frob_norm: f64,
    conformal_coupling_norm: f64,
    inertia_after: Inertia,
    conformal_rayleigh_before: f64,
    conformal_rayleigh_after: f64,
    diffeo_max_residual_after: f64,
    schur_symmetry_err: f64,
    inertia_preserved: bool,
}

struct Part2Result {
    s3_edges: usize,
    s3_faces: usize,
    s3_cells: usize,
    tri_s3_edges: usize,
    tri_s3_faces: usize,
    tri_s3_tets: usize,
    b4_edges: usize,
    b4_triangles: usize,
    b4_tets: usize,
    b4_simplices: usize,
    b4_interior_hinges: usize,
    b4_boundary_triangles: usize,
    flat_max_deficit_err: f64,
    flat_schlaefli_grad_err: f64,
    flat_hess_sym_err: f64,
    flat_hess_step_err: f64,
    flat_conf_rayleigh: f64,
    flat_diffeo_max_res: f64,
    flat_smallest_4_abs: [f64; 4],
    flat_inertia: Inertia,
    flat_eigs_sorted: Vec<f64>,
    schur_gens: Vec<SchurGenRecord>,
    semigroup_err: f64,
    curved_scale: f64,
    curved_mean_deficit: f64,
    curved_i_eh: f64,
    curved_conf_rayleigh: f64,
    curved_hess_sym_err: f64,
    curved_inertia: Inertia,
    w6_inertia_full: Inertia,
    w6_inertia_schur: Inertia,
    w6_schur_diag_err: f64,
    w6_diffeo_res: f64,
    w6_b_min_eig: f64,
}

fn run_part2_regge_24cell() -> Part2Result {
    let cpx = build_24cell_b4_complex();
    let l_flat = flat_edge_lengths(&cpx, 1.0);
    let (_i_flat, def_flat) = regge_i_eh_action(&cpx, &l_flat);

    let mut flat_max_deficit_err = 0.0_f64;
    let mut b4_interior_hinges = 0usize;
    let mut b4_boundary_triangles = 0usize;
    for (ti, &is_int) in cpx.tri_is_interior.iter().enumerate() {
        if is_int {
            b4_interior_hinges += 1;
            flat_max_deficit_err = flat_max_deficit_err.max(def_flat[ti].abs());
        } else {
            b4_boundary_triangles += 1;
        }
    }
    assert_eq!(b4_interior_hinges, 120);
    assert_eq!(b4_boundary_triangles, 192);
    assert!(
        flat_max_deficit_err < 1e-13,
        "flat 24-cell B^4 interior deficit error too large: {flat_max_deficit_err}"
    );

    // True indefinite 24x24 Einstein-Hilbert Regge Hessian computed analytically via exact
    // Heron area and inverse-Gram dihedral variations, cross-checked against finite differences
    // of the Schlaefli gradient, plus 4th-order FD verification of the Schlaefli first variation
    let grad_flat = regge_radial_gradient_fd4(&cpx, &l_flat, 1e-3);
    let h_flat_raw = regge_radial_hessian_exact(&cpx, &l_flat);
    let h_flat_fd = regge_radial_hessian_fd_from_grad(&cpx, &l_flat, 1e-5);

    let flat_schlaefli_grad_err = grad_flat.iter().map(|x| x.abs()).fold(0.0_f64, f64::max);
    let mut flat_hess_sym_err = 0.0_f64;
    let mut flat_hess_step_err = 0.0_f64;
    let mut h_flat = vec![0.0_f64; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            flat_hess_sym_err =
                flat_hess_sym_err.max((h_flat_raw[i * 24 + j] - h_flat_raw[j * 24 + i]).abs());
            flat_hess_step_err =
                flat_hess_step_err.max((h_flat_raw[i * 24 + j] - h_flat_fd[i * 24 + j]).abs());
            h_flat[i * 24 + j] = 0.5 * (h_flat_raw[i * 24 + j] + h_flat_raw[j * 24 + i]);
        }
    }

    // Order the 24 physical radial spokes into the 3 disjoint inscribed 16-cells (pure
    // permutation of raw spoke indices, zero harmonic pre-decoupling).
    let roots = d4_roots_24();
    let perm_16cell = inscribed_16cell_spoke_permutation(&roots);
    let mut h_16cell = vec![0.0_f64; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            h_16cell[i * 24 + j] = h_flat[perm_16cell[i] * 24 + perm_16cell[j]];
        }
    }

    // Conformal Rayleigh quotient v_conf^T H v_conf directly in the raw radial-spoke basis
    let flat_conf_rayleigh = uniform_rayleigh(&h_16cell, 24);
    assert!(
        flat_conf_rayleigh < -0.1,
        "expected strictly negative Gibbons-Hawking-Perry conformal mode, got {flat_conf_rayleigh}"
    );

    // Diffeomorphism zero-mode residual ||H * u^{(mu)}|| directly in the raw radial-spoke basis
    let flat_diffeo_max_res = diffeo_nullspace_max_residual(&h_16cell, 24, &roots, &perm_16cell);
    assert!(
        flat_diffeo_max_res < 1e-12,
        "flat diffeomorphism zero-mode residual too large: {flat_diffeo_max_res}"
    );

    let (flat_eigs_sorted, _) = jacobi_sym_real(&h_16cell, 24);
    let zero_tol = 1e-7;
    let flat_inertia = count_inertia(&flat_eigs_sorted, zero_tol);
    let mut abs_eigs: Vec<f64> = flat_eigs_sorted.iter().map(|x| x.abs()).collect();
    abs_eigs.sort_by(|a, b| a.total_cmp(b));
    let flat_smallest_4_abs = [abs_eigs[0], abs_eigs[1], abs_eigs[2], abs_eigs[3]];

    // Genuine coupled 2-generation Schur RG directly in the raw 16-cell-ordered spoke basis:
    // Generation 1 (24 -> 16): eliminate the 8 physical spokes of inscribed 16-cell #3 (B_1 = 4 I_8).
    let (s1, b1_min, c1_frob, c1_conf_coup, sym1_err) = block_schur_last(&h_16cell, 24, 8);
    let (eigs_s1, _) = jacobi_sym_real(&s1, 16);
    let in_s1 = count_inertia(&eigs_s1, zero_tol);
    let conf_after_1 = uniform_rayleigh(&s1, 16);
    let diffeo_res_1 = diffeo_nullspace_max_residual(&s1, 16, &roots, &perm_16cell);
    let gen1 = SchurGenRecord {
        generation: 1,
        dim_before: 24,
        dim_after: 16,
        dim_eliminated: 8,
        eliminated_min_eig: b1_min,
        coupling_frob_norm: c1_frob,
        conformal_coupling_norm: c1_conf_coup,
        inertia_after: in_s1,
        conformal_rayleigh_before: flat_conf_rayleigh,
        conformal_rayleigh_after: conf_after_1,
        diffeo_max_residual_after: diffeo_res_1,
        schur_symmetry_err: sym1_err,
        inertia_preserved: in_s1.n_neg == flat_inertia.n_neg && in_s1.n_zero == flat_inertia.n_zero,
    };

    // Generation 2 (16 -> 10): eliminate 6 physical spokes of inscribed 16-cell #2 (strictly SPD B_2).
    let (s2, b2_min, c2_frob, c2_conf_coup, sym2_err) = block_schur_last(&s1, 16, 6);
    let (eigs_s2, _) = jacobi_sym_real(&s2, 10);
    let in_s2 = count_inertia(&eigs_s2, zero_tol);
    let conf_after_2 = uniform_rayleigh(&s2, 10);
    let diffeo_res_2 = diffeo_nullspace_max_residual(&s2, 10, &roots, &perm_16cell);
    let gen2 = SchurGenRecord {
        generation: 2,
        dim_before: 16,
        dim_after: 10,
        dim_eliminated: 6,
        eliminated_min_eig: b2_min,
        coupling_frob_norm: c2_frob,
        conformal_coupling_norm: c2_conf_coup,
        inertia_after: in_s2,
        conformal_rayleigh_before: conf_after_1,
        conformal_rayleigh_after: conf_after_2,
        diffeo_max_residual_after: diffeo_res_2,
        schur_symmetry_err: sym2_err,
        inertia_preserved: in_s2.n_neg == flat_inertia.n_neg && in_s2.n_zero == flat_inertia.n_zero,
    };

    // Direct one-shot elimination 24 -> 10 vs two-step semigroup check
    let (s_direct, _, _, _, _) = block_schur_last(&h_16cell, 24, 14);
    let mut semigroup_err = 0.0_f64;
    for i in 0..100 {
        semigroup_err = semigroup_err.max((s2[i] - s_direct[i]).abs());
    }
    assert!(
        semigroup_err < 1e-12,
        "Schur semigroup mismatch: {semigroup_err}"
    );

    // Curved positively-curved 24-cell B^4 background (radial spokes scaled by 1.08)
    let curved_scale = 1.08_f64;
    let l_curved = flat_edge_lengths(&cpx, curved_scale);
    let (curved_i_eh, def_curved) = regge_i_eh_action(&cpx, &l_curved);
    let mut sum_int_def = 0.0_f64;
    for (ti, &is_int) in cpx.tri_is_interior.iter().enumerate() {
        if is_int {
            sum_int_def += def_curved[ti];
        }
    }
    let curved_mean_deficit = sum_int_def / (b4_interior_hinges as f64);
    let h_curved_raw = regge_radial_hessian_exact(&cpx, &l_curved);
    let mut curved_hess_sym_err = 0.0_f64;
    let mut h_curved = vec![0.0_f64; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            curved_hess_sym_err =
                curved_hess_sym_err.max((h_curved_raw[i * 24 + j] - h_curved_raw[j * 24 + i]).abs());
            h_curved[i * 24 + j] = 0.5 * (h_curved_raw[i * 24 + j] + h_curved_raw[j * 24 + i]);
        }
    }
    let curved_conf_rayleigh = uniform_rayleigh(&h_curved, 24);
    let (curved_eigs, _) = jacobi_sym_real(&h_curved, 24);
    let curved_inertia = count_inertia(&curved_eigs, 1e-7);

    // Exact 6x6 coupled witness matching the formal Lean Theorem 2
    let m6: [f64; 36] = [
        -1.0, 0.0, 1.0, 0.0, 2.0, 0.0,
         0.0, 1.0, 1.0, 1.0, 0.0, 2.0,
         1.0, 1.0, 5.0, 1.0, 2.0, 2.0,
         0.0, 1.0, 1.0, 6.0, 0.0, 2.0,
         2.0, 0.0, 2.0, 0.0, 4.0, 0.0,
         0.0, 2.0, 2.0, 2.0, 0.0, 4.0,
    ];
    let (w6_eigs_full, _) = jacobi_sym_real(&m6, 6);
    let w6_inertia_full = count_inertia(&w6_eigs_full, 1e-10);
    let (w6_s, w6_b_min_eig, _, _, _) = block_schur_last(&m6, 6, 2);
    let (w6_eigs_s, _) = jacobi_sym_real(&w6_s, 4);
    let w6_inertia_schur = count_inertia(&w6_eigs_s, 1e-10);
    let target_diag = [-2.0_f64, 0.0, 3.0, 5.0];
    let mut w6_schur_diag_err = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let t = if i == j { target_diag[i] } else { 0.0 };
            w6_schur_diag_err = w6_schur_diag_err.max((w6_s[i * 4 + j] - t).abs());
        }
    }
    let v_diff6 = [0.0_f64, 1.0, 0.0, 0.0, 0.0, -0.5];
    let mut w6_diffeo_res = 0.0_f64;
    for r in 0..6 {
        let mut s = 0.0_f64;
        for c in 0..6 {
            s += m6[r * 6 + c] * v_diff6[c];
        }
        w6_diffeo_res += s * s;
    }
    w6_diffeo_res = w6_diffeo_res.sqrt();

    Part2Result {
        s3_edges: cpx.s3_edges,
        s3_faces: cpx.s3_faces,
        s3_cells: cpx.s3_cells,
        tri_s3_edges: cpx.tri_s3_edges,
        tri_s3_faces: cpx.tri_s3_faces,
        tri_s3_tets: cpx.tri_s3_tets,
        b4_edges: cpx.edges.len(),
        b4_triangles: cpx.triangles.len(),
        b4_tets: cpx.b4_tets,
        b4_simplices: cpx.simplices.len(),
        b4_interior_hinges,
        b4_boundary_triangles,
        flat_max_deficit_err,
        flat_schlaefli_grad_err,
        flat_hess_sym_err,
        flat_hess_step_err,
        flat_conf_rayleigh,
        flat_diffeo_max_res,
        flat_smallest_4_abs,
        flat_inertia,
        flat_eigs_sorted,
        schur_gens: vec![gen1, gen2],
        semigroup_err,
        curved_scale,
        curved_mean_deficit,
        curved_i_eh,
        curved_conf_rayleigh,
        curved_hess_sym_err,
        curved_inertia,
        w6_inertia_full,
        w6_inertia_schur,
        w6_schur_diag_err,
        w6_diffeo_res,
        w6_b_min_eig,
    }
}

// =========================================================================
// PART 3: UNIFIED UNITARY COLLAPSE -> PAGE CURVE -> QES ISLAND -> PETZ MAP
// =========================================================================

/// Direct complex Hermitian Jacobi eigensolver returning (sorted real eigenvalues, unitary V)
/// satisfying H = V * diag(eigs) * V^H.
fn jacobi_hermitian(h_in: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut h = h_in.to_vec();
    let mut v = vec![C64::zero(); n * n];
    for i in 0..n {
        v[i * n + i] = C64::one();
    }

    for _sweep in 0..200 {
        let mut rotated = false;
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = h[p * n + q];
                let r = hpq.abs();
                let app = h[p * n + p].re;
                let aqq = h[q * n + q].re;
                let thresh = (1e-15 * (app.abs() + aqq.abs())).max(1e-20);
                if r <= thresh {
                    continue;
                }
                rotated = true;
                let e_iphi = hpq.scale(1.0 / r);
                let tau = (aqq - app) / (2.0 * r);
                let t = if tau.abs() > 1e15 {
                    0.5 / tau
                } else if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let u = e_iphi.scale(s);
                let u_conj = u.conj();

                h[p * n + p] = C64::new(app - r * t, 0.0);
                h[q * n + q] = C64::new(aqq + r * t, 0.0);
                h[p * n + q] = C64::zero();
                h[q * n + p] = C64::zero();

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let hkp = h[k * n + p];
                    let hkq = h[k * n + q];
                    let nkp = hkp.scale(c).sub(u_conj.mul(hkq));
                    let nkq = hkq.scale(c).add(u.mul(hkp));
                    h[k * n + p] = nkp;
                    h[p * n + k] = nkp.conj();
                    h[k * n + q] = nkq;
                    h[q * n + k] = nkq.conj();
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(u_conj.mul(vkq));
                    v[k * n + q] = vkq.scale(c).add(u.mul(vkp));
                }
            }
        }
        if !rotated {
            break;
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (h[i * n + i].re, i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
    let mut eigs = Vec::with_capacity(n);
    let mut evecs = vec![C64::zero(); n * n];
    for (new_c, &(lam, old_c)) in pairs.iter().enumerate() {
        eigs.push(lam);
        for row in 0..n {
            evecs[row * n + new_c] = v[row * n + old_c];
        }
    }
    (eigs, evecs)
}

fn vn_entropy_from_eigs(eigs: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for &lam in eigs {
        if lam > 1e-14 {
            let p = lam.min(1.0);
            s -= p * p.ln();
        }
    }
    if s < 1e-14 { 0.0 } else { s }
}

/// Apply 1-qubit unitary u (2x2) to qubit q (0 = MSB or LSB: bit index q) of state.
fn apply_1q(state: &mut [C64], q: usize, u: [[C64; 2]; 2]) {
    let bit = 1usize << q;
    let dim = state.len();
    let mut i = 0usize;
    while i < dim {
        for j in 0..bit {
            let idx0 = i + j;
            let idx1 = idx0 + bit;
            let a0 = state[idx0];
            let a1 = state[idx1];
            state[idx0] = u[0][0].mul(a0).add(u[0][1].mul(a1));
            state[idx1] = u[1][0].mul(a0).add(u[1][1].mul(a1));
        }
        i += bit << 1;
    }
}

/// Apply 2-qubit unitary u (4x4, basis |b1 b2> where b1 is q1, b2 is q2) to state.
fn apply_2q(state: &mut [C64], q1: usize, q2: usize, u: [[C64; 4]; 4]) {
    assert_ne!(q1, q2);
    let b1 = 1usize << q1;
    let b2 = 1usize << q2;
    let mask = b1 | b2;
    let dim = state.len();
    for idx in 0..dim {
        if (idx & mask) != 0 {
            continue;
        }
        let i00 = idx;
        let i01 = idx | b2;
        let i10 = idx | b1;
        let i11 = idx | b1 | b2;
        let v = [state[i00], state[i01], state[i10], state[i11]];
        let mut out = [C64::zero(); 4];
        for r in 0..4 {
            let mut acc = C64::zero();
            for c in 0..4 {
                acc = acc.add(u[r][c].mul(v[c]));
            }
            out[r] = acc;
        }
        state[i00] = out[0];
        state[i01] = out[1];
        state[i10] = out[2];
        state[i11] = out[3];
    }
}

fn u_euler_1q(alpha: f64, beta: f64, gamma: f64) -> [[C64; 2]; 2] {
    // Rz(alpha) * Ry(beta) * Rz(gamma)
    let cb = (0.5 * beta).cos();
    let sb = (0.5 * beta).sin();
    [
        [
            C64::cis(-0.5 * (alpha + gamma)).scale(cb),
            C64::cis(-0.5 * (alpha - gamma)).scale(-sb),
        ],
        [
            C64::cis(0.5 * (alpha - gamma)).scale(sb),
            C64::cis(0.5 * (alpha + gamma)).scale(cb),
        ],
    ]
}

/// Closed-form exact 2-qubit unitary exp(-i (a XX + b YY + c ZZ)).
fn u_xyz_2q(a: f64, b: f64, c: f64) -> [[C64; 4]; 4] {
    let ep = C64::cis(-c);
    let em = C64::cis(c);
    let cp = (a - b).cos();
    let sp = (a - b).sin();
    let cm = (a + b).cos();
    let sm = (a + b).sin();
    let z = C64::zero();
    let m_i = C64::new(0.0, -1.0);
    [
        [ep.scale(cp), z, z, ep.mul(m_i).scale(sp)],
        [z, em.scale(cm), em.mul(m_i).scale(sm), z],
        [z, em.mul(m_i).scale(sm), em.scale(cm), z],
        [ep.mul(m_i).scale(sp), z, z, ep.scale(cp)],
    ]
}

fn u_swap_2q() -> [[C64; 4]; 4] {
    let z = C64::zero();
    let o = C64::one();
    [
        [o, z, z, z],
        [z, z, o, z],
        [z, o, z, z],
        [z, z, z, o],
    ]
}

/// Deterministic {3,4,3,4}-inspired 24-cell chaotic scrambling circuit on active qubit subset.
fn apply_chaotic_3434_layers(state: &mut [C64], qubits: &[usize], n_layers: usize, seed_step: usize) {
    let m = qubits.len();
    if m == 0 {
        return;
    }
    for l in 0..n_layers {
        let tag = seed_step * 17 + l;
        for (i, &q) in qubits.iter().enumerate() {
            let k1 = ((7 * tag + 5 * i + 1) % 24) as f64;
            let k2 = ((11 * tag + 3 * i + 5) % 24) as f64;
            let k3 = ((13 * tag + 7 * i + 2) % 24) as f64;
            let alpha = 0.713 + 0.517 * (2.0 * PI * k1 / 24.0).cos() + 0.29 * ((tag + 1) as f64).sqrt();
            let beta = 0.941 + 0.483 * (2.0 * PI * k2 / 24.0).sin();
            let gamma = 0.629 + 0.419 * (2.0 * PI * k3 / 24.0).cos();
            apply_1q(state, q, u_euler_1q(alpha, beta, gamma));
        }
        if m >= 2 {
            // Ring nearest-neighbor gates
            for i in 0..m {
                let q1 = qubits[i];
                let q2 = qubits[(i + 1) % m];
                if q1 == q2 {
                    continue;
                }
                let k = ((5 * tag + 3 * i) % 24) as f64;
                let a = 0.7854 + 0.13 * (2.0 * PI * k / 24.0).cos();
                let b = 0.5236 + 0.11 * (2.0 * PI * k / 24.0).sin();
                let c = 0.6180 + 0.09 * (2.0 * PI * (k + 4.0) / 24.0).cos();
                apply_2q(state, q1, q2, u_xyz_2q(a, b, c));
            }
        }
        if m >= 4 {
            // Long-range {3,4,3,4} chord gates for rapid scrambling
            for i in 0..(m / 2) {
                let q1 = qubits[i];
                let q2 = qubits[(i + 2) % m];
                if q1 == q2 {
                    continue;
                }
                let k = ((7 * tag + 11 * i) % 24) as f64;
                let a = 0.671 + 0.08 * (2.0 * PI * k / 24.0).sin();
                let b = 0.417 + 0.07 * (2.0 * PI * k / 24.0).cos();
                let c = 0.553;
                apply_2q(state, q1, q2, u_xyz_2q(a, b, c));
            }
        }
    }
}

/// Wannier-Stark localized XX control on active BH qubits (linear Z detuning + weak
/// excitation-conserving XX hopping).
fn apply_integrable_xx_layers(state: &mut [C64], qubits: &[usize], n_layers: usize, seed_step: usize) {
    let m = qubits.len();
    if m == 0 {
        return;
    }
    for l in 0..n_layers {
        let tag = seed_step * 17 + l;
        // Pure Z detuning (commutes with total excitation number N_exc, creates deterministic localization)
        for (i, &q) in qubits.iter().enumerate() {
            let hz = 0.85 * ((i as f64) + 0.37 * ((tag % 7) as f64));
            apply_1q(state, q, u_euler_1q(hz, 0.0, 0.0));
        }
        // Weak nearest-neighbor XX hopping conserving N_exc (a = b = 0.04, c = 0.0)
        for i in 0..m.saturating_sub(1) {
            apply_2q(state, qubits[i], qubits[i + 1], u_xyz_2q(0.04, 0.04, 0.0));
        }
    }
}

/// Extract reduced density matrix rho_A of size (2^|A| x 2^|A|) from a pure N-qubit state.
fn reduced_density_matrix(state: &[C64], keep_qubits: &[usize], n_total: usize) -> Vec<C64> {
    let k = keep_qubits.len();
    let d_keep = 1usize << k;
    let mut is_keep = vec![false; n_total];
    for &q in keep_qubits {
        is_keep[q] = true;
    }
    let trace_qubits: Vec<usize> = (0..n_total).filter(|&q| !is_keep[q]).collect();
    let d_trace = 1usize << trace_qubits.len();

    let mut rho = vec![C64::zero(); d_keep * d_keep];
    let mut keep_masks = vec![0usize; d_keep];
    for a in 0..d_keep {
        let mut mask = 0usize;
        for (bit_pos, &q) in keep_qubits.iter().enumerate() {
            if ((a >> bit_pos) & 1) == 1 {
                mask |= 1usize << q;
            }
        }
        keep_masks[a] = mask;
    }

    for tr in 0..d_trace {
        let mut t_mask = 0usize;
        for (bit_pos, &q) in trace_qubits.iter().enumerate() {
            if ((tr >> bit_pos) & 1) == 1 {
                t_mask |= 1usize << q;
            }
        }
        for a in 0..d_keep {
            let amp_a = state[keep_masks[a] | t_mask];
            if amp_a.re == 0.0 && amp_a.im == 0.0 {
                continue;
            }
            for b in a..d_keep {
                let amp_b = state[keep_masks[b] | t_mask];
                let prod = amp_a.mul(amp_b.conj());
                rho[a * d_keep + b] = rho[a * d_keep + b].add(prod);
                if a != b {
                    rho[b * d_keep + a] = rho[b * d_keep + a].add(prod.conj());
                }
            }
        }
    }
    rho
}

/// Build explicit unrotated (t = 0) Petz transpose recovery channel D_Petz : E -> M and compute:
/// - F_Petz via explicit Kraus operators R_b = (1/sqrt(2)) K_b^dag omega^{-1/2},
/// - CPTP trace-preservation error on supp(omega) ||sum R_b^dag R_b - P_supp||_F,
/// - Independent rho_{R B'}^{1/2} cross-check fidelity,
/// - Decoupling trace distance ||rho_{R B'} - rho_R (x) rho_{B'}||_1.
fn evaluate_petz_and_decoupling(
    state: &[C64],
    q_ref: usize,
    bh_rem_qubits: &[usize],
    rad_qubits: &[usize],
    n_total: usize,
) -> (f64, f64, f64, f64, f64, f64) {
    let d_b = 1usize << bh_rem_qubits.len();
    let d_e = 1usize << rad_qubits.len();

    // Map basis indices of (R, BH_rem, E) cleanly and verify zero amplitude leaked into dummy qubits
    let mut used = vec![false; n_total];
    used[q_ref] = true;
    for &q in bh_rem_qubits {
        used[q] = true;
    }
    for &q in rad_qubits {
        used[q] = true;
    }
    let dummy_qubits: Vec<usize> = (0..n_total).filter(|&q| !used[q]).collect();
    let mut dummy_mask_all = 0usize;
    for &q in &dummy_qubits {
        dummy_mask_all |= 1usize << q;
    }
    let mut dummy_leakage_prob = 0.0_f64;
    if dummy_mask_all != 0 {
        for (idx, amp) in state.iter().enumerate() {
            if (idx & dummy_mask_all) != 0 {
                dummy_leakage_prob += amp.norm_sq();
            }
        }
    }
    assert!(
        dummy_leakage_prob < 1e-26,
        "non-zero amplitude leaked into dummy bath qubits: {dummy_leakage_prob:.3e}"
    );

    let mut b_masks = vec![0usize; d_b];
    for b in 0..d_b {
        let mut m = 0usize;
        for (bp, &q) in bh_rem_qubits.iter().enumerate() {
            if ((b >> bp) & 1) == 1 {
                m |= 1usize << q;
            }
        }
        b_masks[b] = m;
    }
    let mut e_masks = vec![0usize; d_e];
    for e in 0..d_e {
        let mut m = 0usize;
        for (ep, &q) in rad_qubits.iter().enumerate() {
            if ((e >> ep) & 1) == 1 {
                m |= 1usize << q;
            }
        }
        e_masks[e] = m;
    }
    let r_bit = 1usize << q_ref;

    // Kraus operators K_b : C^2 -> C^{d_e}, stored as k_ops[b][e * 2 + m] = sqrt(2) * <m, b, e | Psi>
    let sqrt2 = 2.0_f64.sqrt();
    let mut k_ops = vec![vec![C64::zero(); d_e * 2]; d_b];
    for b in 0..d_b {
        for e in 0..d_e {
            let base = b_masks[b] | e_masks[e];
            k_ops[b][e * 2] = state[base].scale(sqrt2);
            k_ops[b][e * 2 + 1] = state[base | r_bit].scale(sqrt2);
        }
    }

    // Output reference state omega = N(I_2 / 2) = (1/2) sum_b K_b K_b^dag (= rho_E)
    let mut omega = vec![C64::zero(); d_e * d_e];
    for b in 0..d_b {
        let kb = &k_ops[b];
        for e1 in 0..d_e {
            let k10 = kb[e1 * 2];
            let k11 = kb[e1 * 2 + 1];
            for e2 in e1..d_e {
                let k20 = kb[e2 * 2];
                let k21 = kb[e2 * 2 + 1];
                let val = k10.mul(k20.conj()).add(k11.mul(k21.conj())).scale(0.5);
                omega[e1 * d_e + e2] = omega[e1 * d_e + e2].add(val);
                if e1 != e2 {
                    omega[e2 * d_e + e1] = omega[e2 * d_e + e1].add(val.conj());
                }
            }
        }
    }
    let tr_omega: f64 = (0..d_e).map(|e| omega[e * d_e + e].re).sum();
    assert!(
        (tr_omega - 1.0).abs() < 1e-12,
        "output reference state omega trace drift: {tr_omega}"
    );

    let (eigs_e, vecs_e) = jacobi_hermitian(&omega, d_e);
    let s_vn_e = vn_entropy_from_eigs(&eigs_e);

    // Build omega^{-1/2} and support projector P_supp using one consistent spectral support cutoff
    let eps_pinv = 1e-13;
    let mut omega_inv_sqrt = vec![C64::zero(); d_e * d_e];
    let mut p_supp = vec![C64::zero(); d_e * d_e];
    for a in 0..d_e {
        let lam = eigs_e[a];
        if lam > eps_pinv {
            let inv_s = lam.sqrt().recip();
            for r in 0..d_e {
                let vr = vecs_e[r * d_e + a];
                for c in 0..d_e {
                    let prod = vr.mul(vecs_e[c * d_e + a].conj());
                    omega_inv_sqrt[r * d_e + c] =
                        omega_inv_sqrt[r * d_e + c].add(prod.scale(inv_s));
                    p_supp[r * d_e + c] = p_supp[r * d_e + c].add(prod);
                }
            }
        }
    }

    // Explicit Petz Kraus operators R_b = (1/sqrt(2)) K_b^dag omega^{-1/2} (2 x d_e)
    let inv_sqrt2 = 1.0 / sqrt2;
    let mut r_ops = vec![vec![C64::zero(); 2 * d_e]; d_b];
    for b in 0..d_b {
        let kb = &k_ops[b];
        let rb = &mut r_ops[b];
        for m in 0..2 {
            for e2 in 0..d_e {
                let mut acc = C64::zero();
                for e1 in 0..d_e {
                    acc = acc.add(kb[e1 * 2 + m].conj().mul(omega_inv_sqrt[e1 * d_e + e2]));
                }
                rb[m * d_e + e2] = acc.scale(inv_sqrt2);
            }
        }
    }

    // Verify CPTP trace preservation on supp(omega): ||sum_b R_b^dag R_b - P_supp||_F
    let mut sum_rdag_r = vec![C64::zero(); d_e * d_e];
    for b in 0..d_b {
        let rb = &r_ops[b];
        for e1 in 0..d_e {
            for e2 in 0..d_e {
                let v = rb[e1]
                    .conj()
                    .mul(rb[e2])
                    .add(rb[d_e + e1].conj().mul(rb[d_e + e2]));
                sum_rdag_r[e1 * d_e + e2] = sum_rdag_r[e1 * d_e + e2].add(v);
            }
        }
    }
    let mut cptp_err_sq = 0.0_f64;
    for idx in 0..(d_e * d_e) {
        cptp_err_sq += sum_rdag_r[idx].sub(p_supp[idx]).norm_sq();
    }
    let petz_cptp_err = cptp_err_sq.sqrt();

    // Explicit entanglement fidelity F_Petz = (1/4) sum_{a, b} |Tr(R_a K_b)|^2
    let mut f_sum = 0.0_f64;
    for a in 0..d_b {
        let ra = &r_ops[a];
        for b in 0..d_b {
            let kb = &k_ops[b];
            let mut tr = C64::zero();
            for m in 0..2 {
                for e in 0..d_e {
                    tr = tr.add(ra[m * d_e + e].mul(kb[e * 2 + m]));
                }
            }
            f_sum += tr.norm_sq();
        }
    }
    let f_petz = 0.25 * f_sum;

    // Independent cross-check via rho_{R B'} (size 2*d_b x 2*d_b)
    let mut rb_qubits = Vec::with_capacity(1 + bh_rem_qubits.len());
    rb_qubits.push(q_ref);
    rb_qubits.extend_from_slice(bh_rem_qubits);
    let d_rb = 2 * d_b;
    let rho_rb = reduced_density_matrix(state, &rb_qubits, n_total);
    let (eigs_rb, vecs_rb) = jacobi_hermitian(&rho_rb, d_rb);
    let s_vn_rb = vn_entropy_from_eigs(&eigs_rb);

    // Square root of rho_{R B'} on the exact same spectral support cutoff as omega^{-1/2}
    let mut rho_rb_sqrt = vec![C64::zero(); d_rb * d_rb];
    for a in 0..d_rb {
        let lam = eigs_rb[a];
        if lam > eps_pinv {
            let s_lam = lam.sqrt();
            for r in 0..d_rb {
                let vr = vecs_rb[r * d_rb + a];
                for c in 0..d_rb {
                    rho_rb_sqrt[r * d_rb + c] =
                        rho_rb_sqrt[r * d_rb + c].add(vr.mul(vecs_rb[c * d_rb + a].conj()).scale(s_lam));
                }
            }
        }
    }
    // F_Petz cross-check = (1/2) sum_{b1, b2} |Tr_R([rho_rb_sqrt]_{b1, b2})|^2
    // In rb_qubits, bit 0 is R and bits 1.. are BH_rem, so index = (b << 1) | r
    let mut f_cross_sum = 0.0_f64;
    for b1 in 0..d_b {
        for b2 in 0..d_b {
            let tr_r = rho_rb_sqrt[(b1 << 1) * d_rb + (b2 << 1)]
                .add(rho_rb_sqrt[((b1 << 1) | 1) * d_rb + ((b2 << 1) | 1)]);
            f_cross_sum += tr_r.norm_sq();
        }
    }
    let f_petz_crosscheck = 0.5 * f_cross_sum;

    // Decoupling L1 trace distance ||rho_{R B'} - rho_R (x) rho_{B'}||_1
    let rho_r = reduced_density_matrix(state, &[q_ref], n_total);
    let rho_b = reduced_density_matrix(state, bh_rem_qubits, n_total);
    let mut diff_rb = vec![C64::zero(); d_rb * d_rb];
    for b1 in 0..d_b {
        for r1 in 0..2 {
            let i1 = (b1 << 1) | r1;
            for b2 in 0..d_b {
                for r2 in 0..2 {
                    let i2 = (b2 << 1) | r2;
                    let prod = rho_r[r1 * 2 + r2].mul(rho_b[b1 * d_b + b2]);
                    diff_rb[i1 * d_rb + i2] = rho_rb[i1 * d_rb + i2].sub(prod);
                }
            }
        }
    }
    let (eigs_diff, _) = jacobi_hermitian(&diff_rb, d_rb);
    let decoupling_l1: f64 = eigs_diff.iter().map(|x| x.abs()).sum();

    (
        f_petz,
        f_petz_crosscheck,
        petz_cptp_err,
        decoupling_l1,
        s_vn_e,
        s_vn_rb,
    )
}

struct CollapseStepRecord {
    step: usize,
    emitted_quanta: usize,
    bh_remaining_qubits: usize,
    dilaton_horizon_area: f64,
    s_vn_rad: f64,
    s_vn_bh_plus_ref: f64,
    s_vn_rad_plus_ref: f64,
    s_vn_bh_rem: f64,
    s_no_island: f64,
    s_island: f64,
    s_qes_gen: f64,
    s_qes_ceiling: f64,
    island_dominates: bool,
    mutual_info_r_e: f64,
    decoupling_l1_dist: f64,
    petz_fidelity: f64,
    petz_fidelity_crosscheck: f64,
    petz_cptp_err: f64,
}

fn run_collapse_lifecycle(
    n_bh: usize,
    n_bath: usize,
    chaotic: bool,
) -> (Vec<CollapseStepRecord>, f64, f64, f64, f64, f64) {
    // Qubits: 0 = R, 1..=n_bh = BH (1 = M, 2..=n_bh = B), (n_bh+1)..=(n_bh+n_bath) = E
    let n_total = 1 + n_bh + n_bath;
    let dim = 1usize << n_total;
    let q_ref = 0usize;
    let q_msg = 1usize;
    let ln2 = 2.0_f64.ln();

    // Initial pre-collapse state |Phi^+>_{R M} (x) |0>^{\otimes (n_bh - 1)} (x) |0>^{\otimes n_bath}
    let mut state = vec![C64::zero(); dim];
    let inv_sqrt2 = 2.0_f64.sqrt().recip();
    state[0] = C64::new(inv_sqrt2, 0.0);
    state[(1usize << q_ref) | (1usize << q_msg)] = C64::new(inv_sqrt2, 0.0);

    let mut records = Vec::with_capacity(n_bh + 1);
    let mut max_norm_err = 0.0_f64;
    let mut max_bipart_err = 0.0_f64;
    let mut max_purification_ent_err = 0.0_f64;
    let mut max_cptp_err = 0.0_f64;
    let mut max_cross_err = 0.0_f64;

    let swap_gate = u_swap_2q();

    // Step 0: Matter pulse + message M enters active BH register
    let bh_all: Vec<usize> = (1..=n_bh).collect();
    if chaotic {
        apply_chaotic_3434_layers(&mut state, &bh_all, 8, 1);
    } else {
        apply_integrable_xx_layers(&mut state, &bh_all, 4, 1);
    }

    for k in 0..=n_bh {
        if k >= 1 && k <= n_bath {
            // Scramble remaining BH qubits before emitting outermost horizon qubit
            let bh_cur: Vec<usize> = (1..=(n_bh - k + 1)).collect();
            if chaotic {
                apply_chaotic_3434_layers(&mut state, &bh_cur, 6, k + 1);
            } else {
                apply_integrable_xx_layers(&mut state, &bh_cur, 4, k + 1);
            }
            // Emit outermost BH qubit (n_bh - k + 1) into fresh bath qubit (n_bh + k) via exact SWAP
            let q_hor = n_bh - k + 1;
            let q_emit = n_bh + k;
            apply_2q(&mut state, q_hor, q_emit, swap_gate);
            // Unitary {3,4,3,4} bath mixing on active radiation qubits (leaves S_vN(E) and F_Petz invariant)
            let rad_cur: Vec<usize> = (1..=k).map(|idx| n_bh + idx).collect();
            if chaotic && rad_cur.len() >= 2 {
                apply_chaotic_3434_layers(&mut state, &rad_cur, 2, 100 + k);
            }
        }

        let norm_sq: f64 = state.iter().map(|z| z.norm_sq()).sum();
        max_norm_err = max_norm_err.max((norm_sq - 1.0).abs());

        let (bh_rem, rad_active): (Vec<usize>, Vec<usize>) = if k <= n_bath {
            ((1..=(n_bh - k)).collect(), (1..=k).map(|idx| n_bh + idx).collect())
        } else {
            // Final horizon qubit q_msg = 1 evaporates completely into exterior radiation
            let mut rad: Vec<usize> = (1..=n_bath).map(|idx| n_bh + idx).collect();
            rad.push(1);
            (Vec::new(), rad)
        };

        let (f_petz, f_cross, cptp_err, dec_l1, s_vn_e, s_vn_rb) =
            evaluate_petz_and_decoupling(&state, q_ref, &bh_rem, &rad_active, n_total);

        max_bipart_err = max_bipart_err.max((s_vn_e - s_vn_rb).abs());
        max_cptp_err = max_cptp_err.max(cptp_err);
        max_cross_err = max_cross_err.max((f_petz - f_cross).abs());

        // Compute S_vN(BH_rem), S_vN(E + R) independently from rho_{E union R}, and S_vN(R)
        let rho_b = reduced_density_matrix(&state, &bh_rem, n_total);
        let (eigs_b, _) = jacobi_hermitian(&rho_b, 1usize << bh_rem.len());
        let s_vn_b = vn_entropy_from_eigs(&eigs_b);

        let mut er_qubits = Vec::with_capacity(1 + rad_active.len());
        er_qubits.push(q_ref);
        er_qubits.extend_from_slice(&rad_active);
        let d_er = 1usize << er_qubits.len();
        let rho_er = reduced_density_matrix(&state, &er_qubits, n_total);
        let (eigs_er, _) = jacobi_hermitian(&rho_er, d_er);
        let s_vn_er = vn_entropy_from_eigs(&eigs_er);
        let pur_err = (s_vn_er - s_vn_b).abs();
        assert!(
            pur_err < 1e-11,
            "global purification entropy mismatch |S_vN(E+R) - S_vN(BH_rem)| = {pur_err:.3e} at step {k}"
        );
        max_purification_ent_err = max_purification_ent_err.max(pur_err);

        let rho_r = reduced_density_matrix(&state, &[q_ref], n_total);
        let (eigs_r, _) = jacobi_hermitian(&rho_r, 2);
        let s_vn_r = vn_entropy_from_eigs(&eigs_r);

        // I(R : E) = S(R) + S(E) - S(E + R) using the independently computed S_vN(E + R)
        let mutual_info = (s_vn_r + s_vn_e - s_vn_er).max(0.0);

        // Live state-dependent semiclassical (product-marginal) no-island radiation entropy
        // S_no_island = sum_{q in E} S_vN(rho_q), compared against live island saddle
        // S_island = S_BH_cap + S_vN(R) and benchmarked against the kinematic QES ceiling.
        let mut s_no_island = 0.0_f64;
        for &q in &rad_active {
            let rho_q = reduced_density_matrix(&state, &[q], n_total);
            let (eigs_q, _) = jacobi_hermitian(&rho_q, 2);
            s_no_island += vn_entropy_from_eigs(&eigs_q);
        }
        let dilaton_area = ((n_bh - k) as f64) * ln2;
        let s_island = dilaton_area + s_vn_r;
        let s_qes_gen = s_no_island.min(s_island);
        let s_qes_ceiling = ((k as f64) * ln2).min(((n_bh - k + 1) as f64) * ln2);
        let island_dominates = s_island < s_no_island;

        records.push(CollapseStepRecord {
            step: k,
            emitted_quanta: k,
            bh_remaining_qubits: n_bh - k,
            dilaton_horizon_area: dilaton_area,
            s_vn_rad: s_vn_e,
            s_vn_bh_plus_ref: s_vn_rb,
            s_vn_rad_plus_ref: s_vn_er,
            s_vn_bh_rem: s_vn_b,
            s_no_island,
            s_island,
            s_qes_gen,
            s_qes_ceiling,
            island_dominates,
            mutual_info_r_e: mutual_info,
            decoupling_l1_dist: dec_l1,
            petz_fidelity: f_petz,
            petz_fidelity_crosscheck: f_cross,
            petz_cptp_err: cptp_err,
        });
    }

    (
        records,
        max_norm_err,
        max_bipart_err,
        max_purification_ent_err,
        max_cptp_err,
        max_cross_err,
    )
}

struct Part3Result {
    n_qubits_total: usize,
    hilbert_dim: usize,
    n_bh_qubits: usize,
    n_bath_qubits: usize,
    t_page_qes: f64,
    max_unitarity_norm_err: f64,
    max_bipartition_entropy_err: f64,
    max_purification_ent_err: f64,
    max_petz_cptp_err: f64,
    max_petz_crosscheck_err: f64,
    chaotic_steps: Vec<CollapseStepRecord>,
    ctrl_steps: Vec<CollapseStepRecord>,
    peak_s_vn_rad: f64,
    peak_s_vn_rad_plus_ref: f64,
    final_s_vn_rad_plus_ref: f64,
    young_bh_petz: f64,
    old_bh_pre_final_petz: f64,
    old_bh_final_petz: f64,
    ctrl_pre_final_petz: f64,
    ctrl_pre_final_mi: f64,
    chaotic_pre_final_mi: f64,
    petz_gap: f64,
}

fn run_part3_collapse_petz(mode: RunMode) -> Part3Result {
    let (n_bh, n_bath) = match mode {
        RunMode::Full => (6usize, 5usize),  // 1 + 6 + 5 = 12 qubits = 4,096 dim
        RunMode::Smoke => (5usize, 4usize), // 1 + 5 + 4 = 10 qubits = 1,024 dim
    };
    let n_total = 1 + n_bh + n_bath;
    let hilbert_dim = 1usize << n_total;
    let t_page_qes = 0.5 * ((n_bh + 1) as f64);

    let (chaotic_steps, nerr1, berr1, perr1, cerr1, xerr1) =
        run_collapse_lifecycle(n_bh, n_bath, true);
    let (ctrl_steps, nerr2, berr2, perr2, cerr2, xerr2) =
        run_collapse_lifecycle(n_bh, n_bath, false);

    let peak_s_vn_rad = chaotic_steps
        .iter()
        .map(|s| s.s_vn_rad)
        .fold(0.0_f64, f64::max);
    let peak_s_vn_rad_plus_ref = chaotic_steps
        .iter()
        .map(|s| s.s_vn_rad_plus_ref)
        .fold(0.0_f64, f64::max);
    let final_s_vn_rad_plus_ref = chaotic_steps.last().unwrap().s_vn_rad_plus_ref;

    let young_bh_petz = chaotic_steps[1].petz_fidelity;
    let pre_idx = n_bh - 1;
    let old_bh_pre_final_petz = chaotic_steps[pre_idx].petz_fidelity;
    let old_bh_final_petz = chaotic_steps[n_bh].petz_fidelity;
    let ctrl_pre_final_petz = ctrl_steps[pre_idx].petz_fidelity;
    let ctrl_pre_final_mi = ctrl_steps[pre_idx].mutual_info_r_e;
    let chaotic_pre_final_mi = chaotic_steps[pre_idx].mutual_info_r_e;
    let petz_gap = old_bh_pre_final_petz - ctrl_pre_final_petz;

    Part3Result {
        n_qubits_total: n_total,
        hilbert_dim,
        n_bh_qubits: n_bh,
        n_bath_qubits: n_bath,
        t_page_qes,
        max_unitarity_norm_err: nerr1.max(nerr2),
        max_bipartition_entropy_err: berr1.max(berr2),
        max_purification_ent_err: perr1.max(perr2),
        max_petz_cptp_err: cerr1.max(cerr2),
        max_petz_crosscheck_err: xerr1.max(xerr2),
        chaotic_steps,
        ctrl_steps,
        peak_s_vn_rad,
        peak_s_vn_rad_plus_ref,
        final_s_vn_rad_plus_ref,
        young_bh_petz,
        old_bh_pre_final_petz,
        old_bh_final_petz,
        ctrl_pre_final_petz,
        ctrl_pre_final_mi,
        chaotic_pre_final_mi,
        petz_gap,
    }
}

// =========================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES, ZERO -0.0, ZERO SEMICOLONS)
// =========================================================================

fn format_inertia_json(i: Inertia) -> String {
    format!(
        "{{\"n_neg\": {}, \"n_zero\": {}, \"n_pos\": {}}}",
        i.n_neg, i.n_zero, i.n_pos
    )
}

fn format_collapse_steps_json(steps: &[CollapseStepRecord]) -> String {
    let mut parts = Vec::with_capacity(steps.len());
    for s in steps {
        parts.push(format!(
            "      {{\n        \"step\": {},\n        \"emitted_quanta\": {},\n        \"bh_remaining_qubits\": {},\n        \"dilaton_horizon_area\": {},\n        \"s_vn_rad\": {},\n        \"s_vn_bh_plus_ref\": {},\n        \"s_vn_rad_plus_ref\": {},\n        \"s_vn_bh_rem\": {},\n        \"s_no_island\": {},\n        \"s_island\": {},\n        \"s_qes_gen\": {},\n        \"s_qes_ceiling\": {},\n        \"island_dominates\": {},\n        \"mutual_info_r_e\": {},\n        \"decoupling_l1_dist\": {},\n        \"petz_fidelity\": {},\n        \"petz_fidelity_crosscheck\": {},\n        \"petz_cptp_err\": {}\n      }}",
            s.step,
            s.emitted_quanta,
            s.bh_remaining_qubits,
            fmt_f64(s.dilaton_horizon_area),
            fmt_f64(s.s_vn_rad),
            fmt_f64(s.s_vn_bh_plus_ref),
            fmt_f64(s.s_vn_rad_plus_ref),
            fmt_f64(s.s_vn_bh_rem),
            fmt_f64(s.s_no_island),
            fmt_f64(s.s_island),
            fmt_f64(s.s_qes_gen),
            fmt_f64(s.s_qes_ceiling),
            s.island_dominates,
            fmt_f64(s.mutual_info_r_e),
            fmt_f64(s.decoupling_l1_dist),
            fmt_f64(s.petz_fidelity),
            fmt_f64(s.petz_fidelity_crosscheck),
            fmt_f64(s.petz_cptp_err),
        ));
    }
    parts.join(",\n")
}

fn render_json(mode: RunMode, wall_s: f64, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let cas_json: Vec<String> = p1
        .casimir_witnesses
        .iter()
        .map(|w| {
            format!(
                "      {{\"gamma_num\": {}, \"gamma_den\": {}, \"j2\": {}, \"j_plus2\": {}, \"j_minus2\": {}, \"casimir_ratio\": {}, \"casimir_ratio_err\": {}}}",
                w.gamma_num,
                w.gamma_den,
                w.j2,
                w.jp2,
                w.jm2,
                fmt_f64(w.casimir_ratio),
                fmt_f64(w.casimir_ratio_err)
            )
        })
        .collect();

    let boost_json: Vec<String> = p1
        .booster_samples
        .iter()
        .map(|b| {
            format!(
                "      {{\"gamma_num\": {}, \"gamma_den\": {}, \"j2_faces\": [{}, {}, {}, {}], \"i_plus2\": {}, \"i_minus2\": {}, \"i2\": {}, \"f_gamma\": {}}}",
                b.gamma_num,
                b.gamma_den,
                b.j2_faces[0],
                b.j2_faces[1],
                b.j2_faces[2],
                b.j2_faces[3],
                b.ip2,
                b.im2,
                b.i2,
                fmt_f64_exact(b.f_gamma)
            )
        })
        .collect();

    let fixed_pts_json: Vec<String> = p1
        .fixed_points
        .iter()
        .map(|pt| {
            format!(
                "        {{\"gamma_num\": {}, \"gamma_den\": {}, \"gamma\": {}, \"j_plus2\": {}, \"j_minus2\": {}, \"amp_eprl_re\": {}, \"amp_eprl_im\": {}, \"amp_eprl_abs\": {}, \"amp_bc_coherent_abs\": {}, \"ratio_eprl_to_bc\": {}, \"envelope_normalized_ratio_eprl_to_bc\": {}, \"cos_gamma_s_regge\": {}}}",
                pt.gamma_num,
                pt.gamma_den,
                fmt_f64(pt.gamma),
                pt.jp2,
                pt.jm2,
                fmt_f64_exact(pt.amp_eprl.re),
                fmt_f64_exact(pt.amp_eprl.im),
                fmt_f64_exact(pt.amp_eprl.abs()),
                fmt_f64_exact(pt.amp_bc_coh_abs),
                fmt_f64(pt.ratio_eprl_to_bc),
                fmt_f64(pt.envelope_normalized_ratio_eprl_to_bc),
                fmt_f64(pt.cos_gamma_s_regge)
            )
        })
        .collect();

    let eq_series_json: Vec<String> = p1
        .eq_series
        .iter()
        .map(|ser| {
            let pts: Vec<String> = ser
                .points
                .iter()
                .map(|pt| {
                    format!(
                        "          {{\"k\": {}, \"j2\": {}, \"j_plus2\": {}, \"j_minus2\": {}, \"s_regge\": {}, \"amp_eprl_re\": {}, \"amp_eprl_im\": {}, \"amp_eprl_abs\": {}, \"amp_bc_coherent_abs\": {}, \"amp_bc_unweighted\": {}, \"ratio_eprl_to_bc_coh\": {}, \"cos_s_regge\": {}, \"cos_gamma_s_regge\": {}, \"booster_rank1_err\": {}}}",
                        pt.k,
                        pt.j2,
                        pt.jp2,
                        pt.jm2,
                        fmt_f64(pt.s_regge),
                        fmt_f64_exact(pt.amp_eprl.re),
                        fmt_f64_exact(pt.amp_eprl.im),
                        fmt_f64_exact(pt.amp_eprl.abs()),
                        fmt_f64_exact(pt.amp_bc_coh_abs),
                        fmt_f64_exact(pt.amp_bc_unweighted),
                        fmt_f64(pt.ratio_eprl_to_bc_coh),
                        fmt_f64(pt.cos_s_regge),
                        fmt_f64(pt.cos_gamma_s_regge),
                        fmt_f64(pt.booster_rank1_err)
                    )
                })
                .collect();
            format!(
                "      {{\n        \"label\": \"{}\",\n        \"gamma_num\": {},\n        \"gamma_den\": {},\n        \"gamma\": {},\n        \"regge_phase_correlation\": {},\n        \"bdfgh_maslov_two_phi0\": {},\n        \"points\": [\n{}\n        ]\n      }}",
                ser.label,
                ser.gamma_num,
                ser.gamma_den,
                fmt_f64(ser.gamma),
                fmt_f64(ser.regge_phase_corr),
                fmt_f64(ser.bdfgh_maslov_two_phi0),
                pts.join(",\n")
            )
        })
        .collect();

    let fmt_neq = |pts: &[NonEqPoint]| -> String {
        pts.iter()
            .map(|pt| {
                format!(
                    "        {{\"k\": {}, \"j_base2\": {}, \"j_side2\": {}, \"s_regge\": {}, \"amp_eprl_re\": {}, \"amp_eprl_im\": {}, \"amp_eprl_abs\": {}, \"amp_bc_coherent_abs\": {}, \"ratio_eprl_to_bc_coh\": {}}}",
                    pt.k,
                    pt.j_base2,
                    pt.j_side2,
                    fmt_f64(pt.s_regge),
                    fmt_f64_exact(pt.amp_eprl.re),
                    fmt_f64_exact(pt.amp_eprl.im),
                    fmt_f64_exact(pt.amp_eprl.abs()),
                    fmt_f64_exact(pt.amp_bc_coh_abs),
                    fmt_f64(pt.ratio_eprl_to_bc_coh)
                )
            })
            .collect::<Vec<_>>()
            .join(",\n")
    };

    let flat_eigs_json: Vec<String> = p2.flat_eigs_sorted.iter().map(|&x| fmt_f64(x)).collect();
    let smallest4_json: Vec<String> = p2.flat_smallest_4_abs.iter().map(|&x| fmt_f64(x)).collect();
    let schur_gens_json: Vec<String> = p2
        .schur_gens
        .iter()
        .map(|g| {
            format!(
                "        {{\n          \"generation\": {},\n          \"dim_before\": {},\n          \"dim_after\": {},\n          \"dim_eliminated\": {},\n          \"eliminated_min_eig\": {},\n          \"coupling_frob_norm\": {},\n          \"conformal_coupling_norm\": {},\n          \"inertia_after\": {},\n          \"conformal_rayleigh_before\": {},\n          \"conformal_rayleigh_after\": {},\n          \"diffeo_max_residual_after\": {},\n          \"schur_symmetry_err\": {},\n          \"inertia_preserved\": {}\n        }}",
                g.generation,
                g.dim_before,
                g.dim_after,
                g.dim_eliminated,
                fmt_f64(g.eliminated_min_eig),
                fmt_f64(g.coupling_frob_norm),
                fmt_f64(g.conformal_coupling_norm),
                format_inertia_json(g.inertia_after),
                fmt_f64(g.conformal_rayleigh_before),
                fmt_f64(g.conformal_rayleigh_after),
                fmt_f64(g.diffeo_max_residual_after),
                fmt_f64(g.schur_symmetry_err),
                g.inertia_preserved
            )
        })
        .collect();

    format!(
        "{{\n  \"schema_version\": \"eprl-qg-unitary-collapse-v1\",\n  \"mode\": \"{}\",\n  \"deterministic_zero_prng\": true,\n  \"wall_seconds\": {},\n  \"part1_eprl_spinfoam\": {{\n    \"racah_sanity\": {{\n      \"wigner_3j_orthogonality_max_err\": {},\n      \"wigner_6j_orthogonality_max_err\": {},\n      \"wigner_9j_to_6j_reduction_max_err\": {},\n      \"booster_gamma1_identity_max_err\": {},\n      \"booster_equivariance_rank1_max_err\": {},\n      \"booster_direct_3j_vs_9j_max_err\": {},\n      \"trace_vs_bruteforce_15j_max_err\": {},\n      \"s5_permutation_max_err\": {},\n      \"intertwiner_norm_max_err\": {}\n    }},\n    \"bdfgh_maslov_two_phi0\": {},\n    \"casimir_witnesses\": [\n{}\n    ],\n    \"booster_samples\": [\n{}\n    ],\n    \"gamma_fixed_j_sweep\": {{\n      \"j2\": {},\n      \"s_regge\": {},\n      \"gamma_modulation_rel_spread\": {},\n      \"bc_constant_spread\": 0.0,\n      \"points\": [\n{}\n      ]\n    }},\n    \"equilateral_series\": [\n{}\n    ],\n    \"non_equilateral_series\": {{\n      \"area_ratio_side_to_base\": 2.0,\n      \"theta_base\": {},\n      \"theta_side\": {},\n      \"closure_max_err\": {},\n      \"booster_rank1_max_err\": {},\n      \"gamma_1_over_3\": [\n{}\n      ],\n      \"gamma_1_over_2\": [\n{}\n      ]\n    }}\n  }},\n  \"part2_indefinite_regge_24cell\": {{\n    \"topology\": {{\n      \"s3_vertices\": 24,\n      \"s3_edges\": {},\n      \"s3_faces\": {},\n      \"s3_octahedral_cells\": {},\n      \"s3_euler\": 0,\n      \"tri_s3_vertices\": 24,\n      \"tri_s3_edges\": {},\n      \"tri_s3_faces\": {},\n      \"tri_s3_tetrahedra\": {},\n      \"tri_s3_euler\": 0,\n      \"b4_vertices\": 25,\n      \"b4_edges\": {},\n      \"b4_triangles\": {},\n      \"b4_tetrahedra\": {},\n      \"b4_four_simplices\": {},\n      \"b4_interior_hinges\": {},\n      \"b4_boundary_triangles\": {},\n      \"b4_radial_edges\": 24,\n      \"b4_euler\": 1\n    }},\n    \"flat_24cell_b4\": {{\n      \"max_interior_deficit_err\": {},\n      \"schlaefli_first_var_max_err\": {},\n      \"hessian_symmetry_err\": {},\n      \"hessian_step_convergence_err\": {},\n      \"conformal_rayleigh\": {},\n      \"conformal_is_strictly_negative\": {},\n      \"diffeo_zero_modes_max_residual\": {},\n      \"diffeo_smallest_4_abs_eigs\": [{}],\n      \"inertia_full\": {},\n      \"eigenvalues_sorted\": [{}],\n      \"schur_rg_generations\": [\n{}\n      ],\n      \"semigroup_one_shot_vs_two_step_err\": {}\n    }},\n    \"curved_24cell_b4\": {{\n      \"radial_scale_factor\": {},\n      \"mean_interior_deficit\": {},\n      \"regge_action_i_eh\": {},\n      \"conformal_rayleigh\": {},\n      \"conformal_is_strictly_negative\": {},\n      \"hessian_symmetry_err\": {},\n      \"inertia_curved\": {}\n    }},\n    \"witness_6x6_schur\": {{\n      \"inertia_full\": {},\n      \"inertia_schur\": {},\n      \"schur_diag_max_err\": {},\n      \"diffeo_full_residual\": {},\n      \"eliminated_b_min_eig\": {}\n    }}\n  }},\n  \"part3_unitary_collapse_petz\": {{\n    \"petz_recovery_map\": \"Petz transpose (t = 0)\",\n    \"control_model_label\": \"Wannier-Stark localized XX control\",\n    \"n_qubits_total\": {},\n    \"hilbert_dim\": {},\n    \"n_bh_qubits\": {},\n    \"n_bath_qubits\": {},\n    \"t_page_qes\": {},\n    \"max_unitarity_norm_err\": {},\n    \"max_bipartition_entropy_err\": {},\n    \"max_purification_ent_err\": {},\n    \"max_petz_cptp_err\": {},\n    \"max_petz_crosscheck_err\": {},\n    \"chaotic_3434_steps\": [\n{}\n    ],\n    \"integrable_xx_control_steps\": [\n{}\n    ],\n    \"summary\": {{\n      \"peak_s_vn_rad\": {},\n      \"peak_s_vn_rad_plus_ref\": {},\n      \"final_s_vn_rad_plus_ref\": {},\n      \"young_bh_petz_fidelity\": {},\n      \"old_bh_pre_final_petz_fidelity\": {},\n      \"old_bh_final_petz_fidelity\": {},\n      \"integrable_ctrl_pre_final_petz_fidelity\": {},\n      \"integrable_ctrl_pre_final_mutual_info\": {},\n      \"chaotic_pre_final_mutual_info\": {},\n      \"petz_scrambler_minus_control_gap\": {}\n    }}\n  }},\n  \"epistemic_scope_ledger\": {{\n    \"tier_a_proved\": [\n      \"Exact 0 <= gamma <= 1 Euclidean EPRL linear simplicity Casimir identity and Holst/Immirzi oscillation sector vs gamma = 0 Barrett-Crane collapse\",\n      \"Exact indefinite 4D Regge conformal-mode separation and Sylvester inertia preservation under SPD bulk Schur elimination\",\n      \"Exact 24-cell S^3 vertex-edge-cell combinatorics, 96-simplex B^4 Euler/cone identities, and discrete Regge-Schlaefli variational collapse\",\n      \"Exact bipartite pure-state Schmidt purity symmetry, Renyi-2 Page ceiling, and kinematic QES island crossover\",\n      \"Exact Barnum-Knill decoupling fidelity bounds and explicit 4-qubit Clifford Petz transpose recovery inversion vs identity control\",\n      \"Formal Tier-C perturbative 4D gravity non-renormalizability, Immirzi UV ambiguity, and d = 2 vs 3+1D Weyl/graviton separation\"\n    ],\n    \"tier_b_verified\": [\n      \"Exact BigInt Wigner 3j, 6j, 9j, uniform and non-uniform EPRL booster fusion, and canonical unnormalized Livine-Speziale 4-simplex amplitudes across gamma = 1/3, 1/2, 1/5 vs Barrett-Crane\",\n      \"True indefinite 24x24 Einstein-Hilbert Regge Hessian on the 96-simplex 24-cell B^4 with negative conformal mode, 4 flat diffeo zero modes, and coupled 16-cell 2-generation Schur RG\",\n      \"Finite-qubit unitary scrambling-and-evaporation Hayden-Preskill circuit (4096-dim full, 1024-dim smoke) benchmarked against a kinematic QES generalized-entropy ceiling with explicit Petz transpose interior decoding vs Wannier-Stark localized XX control\"\n    ],\n    \"tier_c_open\": [\n      \"Continuum UV-complete 4D quantum gravity fixed point and smooth background-independent diffeomorphism invariance remain open\",\n      \"Full 3+1D dynamically backreacting gravitational collapse from unmodified bare beats with propagating Weyl gravitons remains open\"\n    ]\n  }}\n}}\n",
        mode.as_str(),
        fmt_f64(wall_s),
        fmt_f64(p1.w3j_orth_err),
        fmt_f64(p1.w6j_orth_err),
        fmt_f64(p1.w9j_red_err),
        fmt_f64(p1.booster_gamma1_err),
        fmt_f64(p1.booster_rank1_max_err),
        fmt_f64(p1.booster_direct_3j_err),
        fmt_f64(p1.trace_vs_brute_15j_err),
        fmt_f64(p1.s5_perm_max_err),
        fmt_f64(p1.intertwiner_norm_max_err),
        fmt_f64(p1.bdfgh_maslov_two_phi0),
        cas_json.join(",\n"),
        boost_json.join(",\n"),
        p1.fixed_j2,
        fmt_f64(p1.fixed_s_regge),
        fmt_f64(p1.fixed_rel_spread),
        fixed_pts_json.join(",\n"),
        eq_series_json.join(",\n"),
        fmt_f64(p1.non_eq_theta_base),
        fmt_f64(p1.non_eq_theta_side),
        fmt_f64(p1.non_eq_closure_err),
        fmt_f64(p1.non_eq_booster_rank1_max_err),
        fmt_neq(&p1.non_eq_g13),
        fmt_neq(&p1.non_eq_g12),
        p2.s3_edges,
        p2.s3_faces,
        p2.s3_cells,
        p2.tri_s3_edges,
        p2.tri_s3_faces,
        p2.tri_s3_tets,
        p2.b4_edges,
        p2.b4_triangles,
        p2.b4_tets,
        p2.b4_simplices,
        p2.b4_interior_hinges,
        p2.b4_boundary_triangles,
        fmt_f64(p2.flat_max_deficit_err),
        fmt_f64(p2.flat_schlaefli_grad_err),
        fmt_f64(p2.flat_hess_sym_err),
        fmt_f64(p2.flat_hess_step_err),
        fmt_f64(p2.flat_conf_rayleigh),
        p2.flat_conf_rayleigh < 0.0,
        fmt_f64(p2.flat_diffeo_max_res),
        smallest4_json.join(", "),
        format_inertia_json(p2.flat_inertia),
        flat_eigs_json.join(", "),
        schur_gens_json.join(",\n"),
        fmt_f64(p2.semigroup_err),
        fmt_f64(p2.curved_scale),
        fmt_f64(p2.curved_mean_deficit),
        fmt_f64(p2.curved_i_eh),
        fmt_f64(p2.curved_conf_rayleigh),
        p2.curved_conf_rayleigh < 0.0,
        fmt_f64(p2.curved_hess_sym_err),
        format_inertia_json(p2.curved_inertia),
        format_inertia_json(p2.w6_inertia_full),
        format_inertia_json(p2.w6_inertia_schur),
        fmt_f64(p2.w6_schur_diag_err),
        fmt_f64(p2.w6_diffeo_res),
        fmt_f64(p2.w6_b_min_eig),
        p3.n_qubits_total,
        p3.hilbert_dim,
        p3.n_bh_qubits,
        p3.n_bath_qubits,
        fmt_f64(p3.t_page_qes),
        fmt_f64(p3.max_unitarity_norm_err),
        fmt_f64(p3.max_bipartition_entropy_err),
        fmt_f64(p3.max_purification_ent_err),
        fmt_f64(p3.max_petz_cptp_err),
        fmt_f64(p3.max_petz_crosscheck_err),
        format_collapse_steps_json(&p3.chaotic_steps),
        format_collapse_steps_json(&p3.ctrl_steps),
        fmt_f64(p3.peak_s_vn_rad),
        fmt_f64(p3.peak_s_vn_rad_plus_ref),
        fmt_f64(p3.final_s_vn_rad_plus_ref),
        fmt_f64(p3.young_bh_petz),
        fmt_f64(p3.old_bh_pre_final_petz),
        fmt_f64(p3.old_bh_final_petz),
        fmt_f64(p3.ctrl_pre_final_petz),
        fmt_f64(p3.ctrl_pre_final_mi),
        fmt_f64(p3.chaotic_pre_final_mi),
        fmt_f64(p3.petz_gap),
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();
    let p1 = run_part1_eprl(cfg.mode);
    let p2 = run_part2_regge_24cell();
    let p3 = run_part3_collapse_petz(cfg.mode);
    let wall_s = t0.elapsed().as_secs_f64();

    let json = render_json(cfg.mode, wall_s, &p1, &p2, &p3);
    let out_path = cfg.out_path.unwrap_or_else(|| {
        let fname = match cfg.mode {
            RunMode::Full => "results-full.json",
            RunMode::Smoke => "results-smoke.json",
        };
        PathBuf::from(fname)
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output parent directory");
        }
    }
    let mut f = File::create(&out_path).expect("create JSON output file");
    f.write_all(json.as_bytes()).expect("write JSON output");

    println!(
        "eprl-qg-unitary-collapse-rust [{}] completed in {:.3}s -> {} | S5_err={:.2e} | conf_rayleigh={:.4} | F_Petz(young={:.3}, old={:.3}, final={:.3}, ctrl={:.3})",
        cfg.mode.as_str(),
        wall_s,
        out_path.display(),
        p1.s5_perm_max_err,
        p2.flat_conf_rayleigh,
        p3.young_bh_petz,
        p3.old_bh_pre_final_petz,
        p3.old_bh_final_petz,
        p3.ctrl_pre_final_petz,
    );
}

// =========================================================================
// DETERMINISTIC UNIT TESTS
// =========================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_eprl_casimir_and_s5_symmetry() {
        let ln_fact = build_ln_fact(128);
        for &(gn, gd, j2) in &[(1usize, 3usize, 6usize), (1, 2, 4), (1, 5, 10)] {
            let gamma = (gn as f64) / (gd as f64);
            let jp = 0.5 * ((j2 * (gd + gn)) / (2 * gd)) as f64;
            let jm = 0.5 * ((j2 * (gd - gn)) / (2 * gd)) as f64;
            let j = 0.5 * (j2 as f64);
            let ratio = (jp * (jp + 1.0) - jm * (jm + 1.0)) / (j * (j + 1.0));
            assert!((ratio - gamma).abs() < 1e-14);
        }
        // Exact row/column-swap parity early zero in Wigner 9j (no floating-point noise)
        assert_eq!(wigner_9j_exact(4, 2, 6, 4, 2, 6, 2, 2, 2, &ln_fact), 0.0);
        assert_eq!(wigner_9j_exact(4, 2, 6, 4, 2, 6, 4, 2, 4, &ln_fact), 0.0);
        assert!(check_booster_direct_3j_vs_9j(&ln_fact) < 1e-13);

        let verts = equilateral_4simplex_verts();
        let bdy = build_4simplex_boundary(&verts);
        let two_phi0 = bdfgh_4simplex_maslov_two_phi0(&verts, &bdy);
        assert!(
            (two_phi0 - (-0.648611)).abs() < 1e-3,
            "unexpected BDFGH Maslov phase 2*phi_0 = {two_phi0}"
        );

        let jp2 = uniform_j2(4);
        let jm2 = uniform_j2(2);
        let (ap0, _) = su2_coherent_4simplex_amplitude(&jp2, &bdy, false, &ln_fact);
        let (am0, _) = su2_coherent_4simplex_amplitude(&jm2, &bdy, false, &ln_fact);
        let ref_abs = ap0.mul(am0).abs();
        assert!(ref_abs > 1e-15);

        for &perm in &[[1, 0, 2, 3, 4], [2, 3, 4, 0, 1], [4, 2, 0, 3, 1]] {
            let pb = build_4simplex_boundary(&permute_verts(&verts, perm));
            let (ap, _) = su2_coherent_4simplex_amplitude(&jp2, &pb, false, &ln_fact);
            let (am, _) = su2_coherent_4simplex_amplitude(&jm2, &pb, false, &ln_fact);
            let cur_abs = ap.mul(am).abs();
            assert!((cur_abs - ref_abs).abs() / ref_abs < 1e-12);
        }

        // Verify parity-admissible 2:1 non-equilateral canonical LS amplitudes and rank-1 equivariance
        let neq_bdy = build_4simplex_boundary(&stretched_2to1_4simplex_verts());
        let ord0 = TET_FACE_ORDER[0];
        let neq_tet0_n = [
            neq_bdy.normals[0][ord0[0]],
            neq_bdy.normals[0][ord0[1]],
            neq_bdy.normals[0][ord0[2]],
            neq_bdy.normals[0][ord0[3]],
        ];
        assert!(
            check_booster_equivariance_rank1(
                [4, 8, 8, 8],
                [2, 4, 4, 4],
                [6, 12, 12, 12],
                neq_tet0_n,
                &ln_fact,
            ) < 1e-12
        );
        for &(jp_b, jm_b, jh_b) in &[(8usize, 4usize, 6usize), (6, 2, 4)] {
            let (ap, _) =
                su2_coherent_4simplex_amplitude(&stretched_j2(jp_b, 2 * jp_b), &neq_bdy, false, &ln_fact);
            let (am, _) =
                su2_coherent_4simplex_amplitude(&stretched_j2(jm_b, 2 * jm_b), &neq_bdy, false, &ln_fact);
            let (ah, _) =
                su2_coherent_4simplex_amplitude(&stretched_j2(jh_b, 2 * jh_b), &neq_bdy, false, &ln_fact);
            assert!(ap.mul(am).abs() > 1e-24);
            assert!(ah.mul(ah).abs() > 1e-24);
        }
    }

    #[test]
    fn test_24cell_euler_and_indefinite_conformal_mode() {
        let p2 = run_part2_regge_24cell();
        assert_eq!(24 - (p2.s3_edges as isize) + (p2.s3_faces as isize) - (p2.s3_cells as isize), 0);
        assert_eq!(
            25 - (p2.b4_edges as isize) + (p2.b4_triangles as isize) - (p2.b4_tets as isize)
                + (p2.b4_simplices as isize),
            1
        );
        assert!(p2.flat_max_deficit_err < 1e-13);
        assert!(p2.flat_schlaefli_grad_err < 1e-9);
        assert!(p2.flat_hess_sym_err < 1e-12);
        assert!(p2.flat_hess_step_err < 1e-7);
        assert!(p2.curved_hess_sym_err < 1e-12);
        assert!(p2.flat_conf_rayleigh < -0.1);
        assert!(p2.curved_conf_rayleigh < -0.1);
        assert!(p2.flat_diffeo_max_res < 1e-12);
        assert_eq!(
            p2.flat_inertia,
            Inertia {
                n_neg: 1,
                n_zero: 4,
                n_pos: 19,
            }
        );
        // Coupled raw 16-cell-ordered 2-generation Schur RG assertions
        assert!(p2.schur_gens[0].inertia_preserved);
        assert!(p2.schur_gens[1].inertia_preserved);
        assert_eq!(
            p2.schur_gens[0].inertia_after,
            Inertia {
                n_neg: 1,
                n_zero: 4,
                n_pos: 11,
            }
        );
        assert_eq!(
            p2.schur_gens[1].inertia_after,
            Inertia {
                n_neg: 1,
                n_zero: 4,
                n_pos: 5,
            }
        );
        for g in &p2.schur_gens {
            assert!(g.coupling_frob_norm > 1.0);
            assert!(g.conformal_coupling_norm > 1.0);
            assert!((g.conformal_rayleigh_after - g.conformal_rayleigh_before).abs() > 0.5);
            assert!(g.diffeo_max_residual_after < 1e-12);
        }
        assert!(p2.semigroup_err < 1e-12);
        assert!(p2.w6_schur_diag_err < 1e-13);

        // Cross-check analytical Schlaefli gradient and Hessian against FD on curved B^4
        let cpx = build_24cell_b4_complex();
        let l_curved = flat_edge_lengths(&cpx, 1.08);
        let g_ana = regge_radial_gradient_schlaefli(&cpx, &l_curved);
        let g_fd4 = regge_radial_gradient_fd4(&cpx, &l_curved, 1e-3);
        let g_err = g_ana
            .iter()
            .zip(g_fd4.iter())
            .map(|(a, b)| (a - b).abs())
            .fold(0.0_f64, f64::max);
        assert!(g_err < 1e-8, "curved Schlaefli gradient vs FD4 mismatch: {g_err}");
        let h_ana = regge_radial_hessian_exact(&cpx, &l_curved);
        let h_fd = regge_radial_hessian_fd_from_grad(&cpx, &l_curved, 1e-5);
        let h_err = h_ana
            .iter()
            .zip(h_fd.iter())
            .map(|(a, b)| (a - b).abs())
            .fold(0.0_f64, f64::max);
        assert!(h_err < 1e-7, "curved analytical Hessian vs grad-FD mismatch: {h_err}");
    }

    #[test]
    fn test_hermitian_jacobi_and_petz_recovery_contrast() {
        // Verify complex Hermitian Jacobi diagonalization accuracy
        let h = [
            C64::new(2.0, 0.0),
            C64::new(0.5, -0.7),
            C64::new(-0.3, 0.4),
            C64::new(0.5, 0.7),
            C64::new(-1.0, 0.0),
            C64::new(0.6, -0.2),
            C64::new(-0.3, -0.4),
            C64::new(0.6, 0.2),
            C64::new(1.5, 0.0),
        ];
        let (eigs, vecs) = jacobi_hermitian(&h, 3);
        let mut recon_err = 0.0_f64;
        for r in 0..3 {
            for c in 0..3 {
                let mut acc = C64::zero();
                for k in 0..3 {
                    acc = acc.add(vecs[r * 3 + k].mul(vecs[c * 3 + k].conj()).scale(eigs[k]));
                }
                recon_err = recon_err.max(acc.sub(h[r * 3 + c]).abs());
            }
        }
        assert!(recon_err < 1e-13, "Hermitian Jacobi error: {recon_err}");

        // Verify smoke finite-qubit Hayden-Preskill Petz transpose CPTP + old-vs-young + Wannier-Stark control contrast
        let p3 = run_part3_collapse_petz(RunMode::Smoke);
        assert!(p3.max_unitarity_norm_err < 1e-12);
        assert!(p3.max_bipartition_entropy_err < 1e-11);
        assert!(p3.max_purification_ent_err < 1e-11);
        assert!(p3.max_petz_cptp_err < 1e-10);
        assert!(p3.max_petz_crosscheck_err < 1e-10);
        assert!(p3.young_bh_petz < 0.45);
        assert!(p3.old_bh_pre_final_petz > 0.80);
        assert!((p3.old_bh_final_petz - 1.0).abs() < 1e-10);
        assert!(p3.ctrl_pre_final_petz < 0.45);
        assert!(p3.petz_gap > 0.40);
        // Post-Page pre-final step: island dominates on chaotic scrambler but NOT on Wannier-Stark localized XX control
        let pre = p3.n_bh_qubits - 1;
        assert!(p3.chaotic_steps[pre].island_dominates);
        assert!(!p3.ctrl_steps[pre].island_dominates);
        assert!(p3.ctrl_steps[pre].s_no_island < p3.ctrl_steps[pre].s_island);
    }
}
