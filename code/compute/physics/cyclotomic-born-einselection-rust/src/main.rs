//! Exact Z[zeta_9][1/6] Cyclotomic Unitary Subgroup Born Scanner and
//! Coupled Many-Dock {3,4,3,4} Unitary Decoherence & Einselection Solver.
//!
//! Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
//! CLI: --mode smoke|full [--out <path>]

use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

// =================================================================================================
// CLI & Formatting Utilities
// =================================================================================================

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

struct Config {
    mode: RunMode,
    out_path: String,
}

fn parse_args(args: &[String]) -> Result<Config, String> {
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("error: --mode requires smoke|full".to_string());
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => return Err(format!("error: invalid --mode '{other}'")),
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    return Err("error: --out requires a file path".to_string());
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                return Err(format!(
                    "error: unsupported flag '{other}', usage: --mode smoke|full [--out <path>]"
                ));
            }
        }
        i += 1;
    }
    let mode = mode.unwrap_or(RunMode::Full);
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    Ok(Config { mode, out_path })
}

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite float detected: {x}");
    if x == 0.0 || x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{v:.15}");
        if s == "-0.000000000000000" || s == "0.000000000000000" {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_exp(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float detected: {x}");
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{x:.12e}")
    }
}

// =================================================================================================
// Complex f64 Arithmetic
// =================================================================================================

#[derive(Clone, Copy, Debug)]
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
    fn from_angle(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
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
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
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
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
}

// =================================================================================================
// Exact Cyclotomic Ring Z[zeta_9][1/6] (Polynomial mod x^6 + x^3 + 1 over Z[1/6])
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Ninth6 {
    c: [i128; 6],
    exp: u32,
}

impl Ninth6 {
    const ZERO: Ninth6 = Ninth6 { c: [0; 6], exp: 0 };
    const ONE: Ninth6 = Ninth6 {
        c: [1, 0, 0, 0, 0, 0],
        exp: 0,
    };

    fn normalize(mut c: [i128; 6], mut exp: u32) -> Self {
        if c.iter().all(|&x| x == 0) {
            return Self::ZERO;
        }
        while exp > 0 && c.iter().all(|&x| x % 6 == 0) {
            for v in &mut c {
                *v /= 6;
            }
            exp -= 1;
        }
        Self { c, exp }
    }

    fn from_int(k: i128) -> Self {
        Self::normalize([k, 0, 0, 0, 0, 0], 0)
    }

    fn omega() -> Self {
        Self {
            c: [0, 0, 0, 1, 0, 0],
            exp: 0,
        }
    }

    fn omega_sq() -> Self {
        Self {
            c: [-1, 0, 0, -1, 0, 0],
            exp: 0,
        }
    }

    fn inv2() -> Self {
        Self::normalize([3, 0, 0, 0, 0, 0], 1)
    }

    fn inv3() -> Self {
        Self::normalize([2, 0, 0, 0, 0, 0], 1)
    }

    fn pow6(e: u32) -> i128 {
        let mut p = 1i128;
        for _ in 0..e {
            p = p.checked_mul(6).expect("6^e overflow in Ninth6");
        }
        p
    }

    fn add(self, o: Self) -> Self {
        let max_e = self.exp.max(o.exp);
        let sa = Self::pow6(max_e - self.exp);
        let sb = Self::pow6(max_e - o.exp);
        let mut c = [0i128; 6];
        for i in 0..6 {
            c[i] = self.c[i] * sa + o.c[i] * sb;
        }
        Self::normalize(c, max_e)
    }

    fn sub(self, o: Self) -> Self {
        let max_e = self.exp.max(o.exp);
        let sa = Self::pow6(max_e - self.exp);
        let sb = Self::pow6(max_e - o.exp);
        let mut c = [0i128; 6];
        for i in 0..6 {
            c[i] = self.c[i] * sa - o.c[i] * sb;
        }
        Self::normalize(c, max_e)
    }

    fn mul(self, o: Self) -> Self {
        let mut tmp = [0i128; 11];
        for i in 0..6 {
            if self.c[i] == 0 {
                continue;
            }
            for j in 0..6 {
                tmp[i + j] += self.c[i] * o.c[j];
            }
        }
        // Reduce modulo x^6 + x^3 + 1: x^k = -x^{k-3} - x^{k-6} for k >= 6.
        for k in (6..11).rev() {
            let v = tmp[k];
            if v != 0 {
                tmp[k - 3] -= v;
                tmp[k - 6] -= v;
                tmp[k] = 0;
            }
        }
        let mut c = [0i128; 6];
        c.copy_from_slice(&tmp[0..6]);
        Self::normalize(c, self.exp + o.exp)
    }

    /// Complex conjugation in Z[zeta_9]: zeta_9^k -> zeta_9^{9-k} mod (x^6 + x^3 + 1).
    fn conj(self) -> Self {
        // Basis images:
        // 1 -> 1
        // z^1 -> z^8 = -z^5 - z^2
        // z^2 -> z^7 = -z^4 - z^1
        // z^3 -> z^6 = -z^3 - 1
        // z^4 -> z^5
        // z^5 -> z^4
        let a = self.c;
        let out = [
            a[0] - a[3],
            -a[2],
            -a[1],
            -a[3],
            a[5] - a[2],
            a[4] - a[1],
        ];
        Self::normalize(out, self.exp)
    }

    fn mod_sq(self) -> Self {
        self.conj().mul(self)
    }

    fn to_c64(self) -> C64 {
        let scale = (6.0_f64).powi(-(self.exp as i32));
        let mut re = 0.0;
        let mut im = 0.0;
        for k in 0..6 {
            if self.c[k] != 0 {
                let theta = 2.0 * PI * (k as f64) / 9.0;
                let coeff = (self.c[k] as f64) * scale;
                re += coeff * theta.cos();
                im += coeff * theta.sin();
            }
        }
        C64::new(re, im)
    }

    fn coin_diag() -> Self {
        // (2 + omega) / 2
        Self::normalize([2, 0, 0, 1, 0, 0], 0).mul(Self::inv2())
    }

    fn coin_off() -> Self {
        // -omega / 2
        Self::normalize([0, 0, 0, -1, 0, 0], 0).mul(Self::inv2())
    }

    fn full_coin_diag() -> Self {
        // (1 + omega) / 2
        Self::normalize([1, 0, 0, 1, 0, 0], 0).mul(Self::inv2())
    }

    fn full_coin_off() -> Self {
        // (1 - omega) / 2
        Self::normalize([1, 0, 0, -1, 0, 0], 0).mul(Self::inv2())
    }

    fn scale3() -> Self {
        // s_3 = (omega - omega^2) / 3
        Self::omega().sub(Self::omega_sq()).mul(Self::inv3())
    }

    fn omega_pow(k: usize) -> Self {
        match k % 3 {
            0 => Self::ONE,
            1 => Self::omega(),
            _ => Self::omega_sq(),
        }
    }
}

// =================================================================================================
// Part A: Exact Z[zeta_9][1/6] Subgroup Scan & R^3 Gleason Frame-Function Audit
// =================================================================================================

type Mat3N = [[Ninth6; 3]; 3];
type Mat2N = [[Ninth6; 2]; 2];

fn mat3_eye() -> Mat3N {
    let mut m = [[Ninth6::ZERO; 3]; 3];
    for i in 0..3 {
        m[i][i] = Ninth6::ONE;
    }
    m
}

fn mat2_eye() -> Mat2N {
    let mut m = [[Ninth6::ZERO; 2]; 2];
    for i in 0..2 {
        m[i][i] = Ninth6::ONE;
    }
    m
}

fn mat3_mul(a: &Mat3N, b: &Mat3N) -> Mat3N {
    let mut out = [[Ninth6::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = Ninth6::ZERO;
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat3_conj_t(a: &Mat3N) -> Mat3N {
    let mut out = [[Ninth6::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat2_mul(a: &Mat2N, b: &Mat2N) -> Mat2N {
    let mut out = [[Ninth6::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            let mut s = Ninth6::ZERO;
            for k in 0..2 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat2_conj_t(a: &Mat2N) -> Mat2N {
    let mut out = [[Ninth6::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn build_cyclotomic_m3() -> Mat3N {
    let s3 = Ninth6::scale3();
    let mut m = [[Ninth6::ZERO; 3]; 3];
    for j in 0..3 {
        for k in 0..3 {
            m[j][k] = s3.mul(Ninth6::omega_pow(j * k));
        }
    }
    m
}

fn build_cyclotomic_coin_d() -> Mat2N {
    let d0 = Ninth6::coin_diag();
    let d1 = Ninth6::coin_off();
    [[d0, d1], [d1, d0]]
}

fn build_cyclotomic_coin_c() -> Mat2N {
    let c0 = Ninth6::full_coin_diag();
    let c1 = Ninth6::full_coin_off();
    [[c0, c1], [c1, c0]]
}

fn build_b3_group() -> Vec<Mat3N> {
    let perms: [[usize; 3]; 6] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ];
    let mut out = Vec::with_capacity(48);
    for p in &perms {
        for mask in 0..8usize {
            let mut m = [[Ninth6::ZERO; 3]; 3];
            for col in 0..3 {
                let sgn = if ((mask >> col) & 1) == 0 { 1 } else { -1 };
                m[p[col]][col] = Ninth6::from_int(sgn);
            }
            out.push(m);
        }
    }
    assert_eq!(out.len(), 48);
    out
}

fn build_b2_group() -> Vec<Mat2N> {
    let perms: [[usize; 2]; 2] = [[0, 1], [1, 0]];
    let mut out = Vec::with_capacity(8);
    for p in &perms {
        for mask in 0..4usize {
            let mut m = [[Ninth6::ZERO; 2]; 2];
            for col in 0..2 {
                let sgn = if ((mask >> col) & 1) == 0 { 1 } else { -1 };
                m[p[col]][col] = Ninth6::from_int(sgn);
            }
            out.push(m);
        }
    }
    assert_eq!(out.len(), 8);
    out
}

fn mat3_to_c64(m: &Mat3N) -> [[C64; 3]; 3] {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = m[i][j].to_c64();
        }
    }
    out
}

fn mat2_to_c64(m: &Mat2N) -> [[C64; 2]; 2] {
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = m[i][j].to_c64();
        }
    }
    out
}

fn lq_total_norm(q: u32, vec: &[C64]) -> f64 {
    let mut acc = 0.0;
    for &z in vec {
        let r = z.abs();
        if r > 1e-13 {
            acc += if q == 0 { 1.0 } else { r.powi(q as i32) };
        }
    }
    clean_f64(acc)
}

struct SubgroupDefectSummary {
    group_label: &'static str,
    op_count: usize,
    all_exact_unitary_in_ninth6: bool,
    q0_max_defect: f64,
    q1_max_defect: f64,
    q2_max_defect: f64,
    q3_max_defect: f64,
    q4_max_defect: f64,
    basis_q0_signed_defect: f64,
    basis_q1_signed_defect: f64,
    basis_q2_signed_defect: f64,
    basis_q3_signed_defect: f64,
    basis_q4_signed_defect: f64,
}

struct GleasonFrameSummary {
    frames_tested: usize,
    state_frame_pairs: usize,
    q2_max_err: f64,
    had_q0_sum: f64,
    had_q1_sum: f64,
    had_q2_sum: f64,
    had_q3_sum: f64,
    had_q4_sum: f64,
    tri_q0_sum: f64,
    tri_q1_sum: f64,
    tri_q2_sum: f64,
    tri_q3_sum: f64,
    tri_q4_sum: f64,
}

struct PartAResult {
    m3_exact_unitary: bool,
    m3_order_four: bool,
    coin_d_exact_unitary: bool,
    coin_d_sq_eq_c: bool,
    coin_d_order_six: bool,
    s2_d_finite_order: usize,
    b3_m3_depth2_unique_count: usize,
    b3_summary: SubgroupDefectSummary,
    b3_m3_summary: SubgroupDefectSummary,
    b2_summary: SubgroupDefectSummary,
    b2_d_summary: SubgroupDefectSummary,
    gleason_r3: GleasonFrameSummary,
}

fn eval_group3(label: &'static str, ops: &[Mat3N]) -> SubgroupDefectSummary {
    let eye = mat3_eye();
    let mut all_unit = true;
    for op in ops {
        let uh = mat3_conj_t(op);
        if mat3_mul(&uh, op) != eye || mat3_mul(op, &uh) != eye {
            all_unit = false;
        }
    }

    let s5 = 5.0_f64.sqrt();
    let test_states: [[C64; 3]; 5] = [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
        [C64::new(2.0 / s5, 0.0), C64::new(1.0 / s5, 0.0), C64::ZERO],
        [C64::new(0.6, 0.0), C64::new(0.8, 0.0), C64::ZERO],
    ];

    let mut max_def = [0.0_f64; 5];
    let mut basis_signed = [0.0_f64; 5];
    let mut captured_basis = false;

    for op in ops {
        let mc = mat3_to_c64(op);
        for (s_idx, psi) in test_states.iter().enumerate() {
            let mut out = [C64::ZERO; 3];
            for i in 0..3 {
                let mut acc = C64::ZERO;
                for j in 0..3 {
                    acc = acc.add(mc[i][j].mul(psi[j]));
                }
                out[i] = acc;
            }
            for q in 0..5u32 {
                let before = lq_total_norm(q, psi);
                let after = lq_total_norm(q, &out);
                let diff = after - before;
                if diff.abs() > max_def[q as usize] {
                    max_def[q as usize] = diff.abs();
                }
                if s_idx == 0 && !captured_basis {
                    basis_signed[q as usize] = diff;
                }
            }
            if s_idx == 0 {
                captured_basis = true;
            }
        }
    }

    SubgroupDefectSummary {
        group_label: label,
        op_count: ops.len(),
        all_exact_unitary_in_ninth6: all_unit,
        q0_max_defect: clean_f64(max_def[0]),
        q1_max_defect: clean_f64(max_def[1]),
        q2_max_defect: clean_f64(max_def[2]),
        q3_max_defect: clean_f64(max_def[3]),
        q4_max_defect: clean_f64(max_def[4]),
        basis_q0_signed_defect: clean_f64(basis_signed[0]),
        basis_q1_signed_defect: clean_f64(basis_signed[1]),
        basis_q2_signed_defect: clean_f64(basis_signed[2]),
        basis_q3_signed_defect: clean_f64(basis_signed[3]),
        basis_q4_signed_defect: clean_f64(basis_signed[4]),
    }
}

fn eval_group2(label: &'static str, ops: &[Mat2N]) -> SubgroupDefectSummary {
    let eye = mat2_eye();
    let mut all_unit = true;
    for op in ops {
        let uh = mat2_conj_t(op);
        if mat2_mul(&uh, op) != eye || mat2_mul(op, &uh) != eye {
            all_unit = false;
        }
    }

    let test_states: [[C64; 2]; 3] = [
        [C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ONE],
        [C64::new(0.6, 0.0), C64::new(0.8, 0.0)],
    ];

    let mut max_def = [0.0_f64; 5];
    let mut basis_signed = [0.0_f64; 5];
    let mut captured_basis = false;

    for op in ops {
        let mc = mat2_to_c64(op);
        for (s_idx, psi) in test_states.iter().enumerate() {
            let mut out = [C64::ZERO; 2];
            for i in 0..2 {
                let mut acc = C64::ZERO;
                for j in 0..2 {
                    acc = acc.add(mc[i][j].mul(psi[j]));
                }
                out[i] = acc;
            }
            for q in 0..5u32 {
                let before = lq_total_norm(q, psi);
                let after = lq_total_norm(q, &out);
                let diff = after - before;
                if diff.abs() > max_def[q as usize] {
                    max_def[q as usize] = diff.abs();
                }
                if s_idx == 0 && !captured_basis {
                    basis_signed[q as usize] = diff;
                }
            }
            if s_idx == 0 {
                captured_basis = true;
            }
        }
    }

    SubgroupDefectSummary {
        group_label: label,
        op_count: ops.len(),
        all_exact_unitary_in_ninth6: all_unit,
        q0_max_defect: clean_f64(max_def[0]),
        q1_max_defect: clean_f64(max_def[1]),
        q2_max_defect: clean_f64(max_def[2]),
        q3_max_defect: clean_f64(max_def[3]),
        q4_max_defect: clean_f64(max_def[4]),
        basis_q0_signed_defect: clean_f64(basis_signed[0]),
        basis_q1_signed_defect: clean_f64(basis_signed[1]),
        basis_q2_signed_defect: clean_f64(basis_signed[2]),
        basis_q3_signed_defect: clean_f64(basis_signed[3]),
        basis_q4_signed_defect: clean_f64(basis_signed[4]),
    }
}

fn dot3_f64(a: &[f64; 3], b: &[f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn frame_sum_r3(q: u32, psi: &[f64; 3], frame: &[[f64; 3]; 3]) -> f64 {
    let mut acc = 0.0;
    for v in frame {
        let d = dot3_f64(psi, v).abs();
        if d > 1e-13 {
            acc += if q == 0 { 1.0 } else { d.powi(q as i32) };
        }
    }
    clean_f64(acc)
}

fn run_part_a() -> PartAResult {
    assert_eq!(Ninth6::scale3().mod_sq(), Ninth6::inv3());
    assert_eq!(Ninth6::coin_diag().mod_sq(), Ninth6::normalize([27, 0, 0, 0, 0, 0], 2));
    assert_eq!(Ninth6::coin_off().mod_sq(), Ninth6::normalize([9, 0, 0, 0, 0, 0], 2));
    let eye3 = mat3_eye();
    let eye2 = mat2_eye();
    let m3 = build_cyclotomic_m3();
    let m3h = mat3_conj_t(&m3);
    let m3_exact_unitary = mat3_mul(&m3h, &m3) == eye3 && mat3_mul(&m3, &m3h) == eye3;
    let m3_2 = mat3_mul(&m3, &m3);
    let m3_4 = mat3_mul(&m3_2, &m3_2);
    let m3_order_four = m3_4 == eye3 && m3_2 != eye3;

    let d_mat = build_cyclotomic_coin_d();
    let dh = mat2_conj_t(&d_mat);
    let c_mat = build_cyclotomic_coin_c();
    let coin_d_exact_unitary = mat2_mul(&dh, &d_mat) == eye2 && mat2_mul(&d_mat, &dh) == eye2;
    let d2 = mat2_mul(&d_mat, &d_mat);
    let coin_d_sq_eq_c = d2 == c_mat;
    let d3 = mat2_mul(&d2, &d_mat);
    let d6 = mat2_mul(&d3, &d3);
    let coin_d_order_six = d6 == eye2 && d3 != eye2 && d2 != eye2;

    // Exact finite group closure of <S_2, D> in Z[zeta_9][1/6]: since D^3 = swap2, <S_2, D> = <D> = C_6 (order 6).
    let swap2: Mat2N = [[Ninth6::ZERO, Ninth6::ONE], [Ninth6::ONE, Ninth6::ZERO]];
    assert_eq!(d3, swap2, "D^3 must equal swap2 in Z[zeta_9][1/6]");
    let mut s2_d_set: HashSet<Mat2N> = HashSet::new();
    let mut q2: VecDeque<Mat2N> = VecDeque::new();
    s2_d_set.insert(eye2);
    q2.push_back(eye2);
    while let Some(cur) = q2.pop_front() {
        for gen in [&swap2, &d_mat] {
            let nxt = mat2_mul(&cur, gen);
            if s2_d_set.insert(nxt) {
                q2.push_back(nxt);
            }
        }
    }
    let s2_d_finite_order = s2_d_set.len();
    assert_eq!(s2_d_finite_order, 6, "<S_2, D> = <D> must have exact order 6");

    let b3 = build_b3_group();
    let b3_m3: Vec<Mat3N> = b3.iter().map(|g| mat3_mul(g, &m3)).collect();

    // Exact unique count of B_3 U (B_3 * M_3) U (M_3 * B_3) U (M_3 * B_3 * M_3) in Z[zeta_9][1/6].
    let mut depth2_set: HashSet<Mat3N> = HashSet::new();
    for g in &b3 {
        depth2_set.insert(*g);
        let gm = mat3_mul(g, &m3);
        let mg = mat3_mul(&m3, g);
        let mgm = mat3_mul(&mg, &m3);
        depth2_set.insert(gm);
        depth2_set.insert(mg);
        depth2_set.insert(mgm);
    }
    let b3_m3_depth2_unique_count = depth2_set.len();

    let b2 = build_b2_group();
    let b2_d: Vec<Mat2N> = b2.iter().map(|g| mat2_mul(g, &d_mat)).collect();

    let b3_summary = eval_group3("B_3", &b3);
    let b3_m3_summary = eval_group3("B_3 * M_3", &b3_m3);
    let b2_summary = eval_group2("B_2", &b2);
    let b2_d_summary = eval_group2("B_2 * D", &b2_d);

    // R^3 Gleason frame-function sweep over stdFrame3, hadFrame3, triFrame3, and B_3 orbits.
    let s2 = 2.0_f64.sqrt();
    let s3 = 3.0_f64.sqrt();
    let s6 = 6.0_f64.sqrt();
    let std_frame: [[f64; 3]; 3] = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let had_frame: [[f64; 3]; 3] = [
        [1.0 / s2, 1.0 / s2, 0.0],
        [1.0 / s2, -1.0 / s2, 0.0],
        [0.0, 0.0, 1.0],
    ];
    let tri_frame: [[f64; 3]; 3] = [
        [1.0 / s3, 1.0 / s3, 1.0 / s3],
        [1.0 / s2, -1.0 / s2, 0.0],
        [1.0 / s6, 1.0 / s6, -2.0 / s6],
    ];

    let mut frames: Vec<[[f64; 3]; 3]> = vec![std_frame];
    for g in &b3 {
        let gm = mat3_to_c64(g);
        for base in [&had_frame, &tri_frame] {
            let mut rf = [[0.0_f64; 3]; 3];
            for r in 0..3 {
                for i in 0..3 {
                    let mut s = 0.0;
                    for j in 0..3 {
                        s += gm[i][j].re * base[r][j];
                    }
                    rf[r][i] = s;
                }
            }
            frames.push(rf);
        }
    }

    let states_r3: [[f64; 3]; 5] = [
        [1.0, 0.0, 0.0],
        [0.0, 1.0, 0.0],
        [0.0, 0.0, 1.0],
        [1.0 / s3, 1.0 / s3, 1.0 / s3],
        [0.6, 0.8, 0.0],
    ];

    let mut q2_max_err = 0.0_f64;
    let mut pairs = 0usize;
    for fr in &frames {
        for a in 0..3 {
            for b in 0..3 {
                let target = if a == b { 1.0 } else { 0.0 };
                assert!(
                    (dot3_f64(&fr[a], &fr[b]) - target).abs() < 1e-13,
                    "R^3 frame not orthonormal"
                );
            }
        }
        for psi in &states_r3 {
            pairs += 1;
            let err = (frame_sum_r3(2, psi, fr) - 1.0).abs();
            if err > q2_max_err {
                q2_max_err = err;
            }
        }
    }

    let e0 = [1.0, 0.0, 0.0];
    let w0 = [1.0 / s3, 1.0 / s3, 1.0 / s3];
    let gleason_r3 = GleasonFrameSummary {
        frames_tested: frames.len(),
        state_frame_pairs: pairs,
        q2_max_err: clean_f64(q2_max_err),
        had_q0_sum: frame_sum_r3(0, &e0, &had_frame),
        had_q1_sum: frame_sum_r3(1, &e0, &had_frame),
        had_q2_sum: frame_sum_r3(2, &e0, &had_frame),
        had_q3_sum: frame_sum_r3(3, &e0, &had_frame),
        had_q4_sum: frame_sum_r3(4, &e0, &had_frame),
        tri_q0_sum: frame_sum_r3(0, &w0, &std_frame),
        tri_q1_sum: frame_sum_r3(1, &w0, &std_frame),
        tri_q2_sum: frame_sum_r3(2, &w0, &std_frame),
        tri_q3_sum: frame_sum_r3(3, &w0, &std_frame),
        tri_q4_sum: frame_sum_r3(4, &w0, &std_frame),
    };

    PartAResult {
        m3_exact_unitary,
        m3_order_four,
        coin_d_exact_unitary,
        coin_d_sq_eq_c,
        coin_d_order_six,
        s2_d_finite_order,
        b3_m3_depth2_unique_count,
        b3_summary,
        b3_m3_summary,
        b2_summary,
        b2_d_summary,
        gleason_r3,
    }
}

// =================================================================================================
// Part B: Exact {3,4,3,4} O^+(4, 1, Z[sqrt(2)]) Coxeter Balls & Live Many-Dock Bath Einselection
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2 {
    a: i128,
    b: i128,
}

impl Q2 {
    const ZERO: Q2 = Q2 { a: 0, b: 0 };
    const ONE: Q2 = Q2 { a: 1, b: 0 };

    #[inline]
    fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
}

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn eye5_q2() -> Mat5Q2 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2::ONE;
    }
    m
}

fn dot5_q2(u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for i in 0..5 {
        out[i] = dot5_q2(&m[i], v);
    }
    out
}

fn mat_mul5_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn build_twice_gram() -> Mat5Q2 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2::new(2, 0);
            } else if i.abs_diff(j) == 1 {
                let mn = i.min(j);
                g[i][j] = if mn % 2 == 0 {
                    Q2::new(-1, 0)
                } else {
                    Q2::new(0, -1)
                };
            }
        }
    }
    g
}

fn twice_form(g: &Mat5Q2, u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    dot5_q2(u, &mat_vec5_q2(g, v))
}

fn reflect5_q2(g: &Mat5Q2, normal: &Vec5Q2) -> Mat5Q2 {
    let dual = mat_vec5_q2(g, normal);
    let mut out = eye5_q2();
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = out[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

fn build_d4_roots() -> [[i128; 4]; 24] {
    let mut roots = [[0i128; 4]; 24];
    let mut idx = 0usize;
    let signs = [1i128, -1i128];
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &signs {
                for &sj in &signs {
                    let mut c = [0i128; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots[idx] = c;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    roots
}

fn build_opposite_slot(roots: &[[i128; 4]; 24]) -> [usize; 24] {
    let mut opp = [0usize; 24];
    for i in 0..24 {
        let mut found = None;
        for j in 0..24 {
            if roots[j][0] == -roots[i][0]
                && roots[j][1] == -roots[i][1]
                && roots[j][2] == -roots[i][2]
                && roots[j][3] == -roots[i][3]
            {
                found = Some(j);
                break;
            }
        }
        opp[i] = found.expect("antipodal D_4 root");
    }
    opp
}

struct Coxeter3434Generators {
    opp: [usize; 24],
    base_center: Vec5Q2,
    transports: [Mat5Q2; 24],
}

fn build_coxeter_generators() -> Coxeter3434Generators {
    let roots = build_d4_roots();
    let opp = build_opposite_slot(&roots);
    let g = build_twice_gram();
    let eye = eye5_q2();
    let base_center: Vec5Q2 = [
        Q2::new(2, 0),
        Q2::new(4, 0),
        Q2::new(0, 3),
        Q2::new(0, 2),
        Q2::new(1, 0),
    ];

    let mut central_inv = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].a } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].b } else { 0 };
            central_inv[i][j] = Q2::new(a, b);
        }
    }

    let stab_gens: [Mat5Q2; 4] = [
        reflect5_q2(&g, &eye[0]),
        reflect5_q2(&g, &eye[1]),
        reflect5_q2(&g, &eye[2]),
        reflect5_q2(&g, &eye[3]),
    ];

    let mut facet_normals: Vec<Vec5Q2> = vec![eye[4]];
    let mut seen: HashMap<Vec5Q2, usize> = HashMap::new();
    seen.insert(eye[4], 0);
    let mut head = 0usize;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for gen in &stab_gens {
            let nxt = mat_vec5_q2(gen, &cur);
            if !seen.contains_key(&nxt) {
                let id = facet_normals.len();
                seen.insert(nxt, id);
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i128 {
        let tf = twice_form(&g, &facet_normals[a], &facet_normals[b]);
        assert_eq!(tf.b, 0);
        (tf.a + 2) / 2
    };

    let mut ortho_basis: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho_basis.len() == 4 {
            break;
        }
        if ortho_basis.iter().all(|&prev| facet_dot(f, prev) == 0) {
            ortho_basis.push(f);
        }
    }
    assert_eq!(ortho_basis.len(), 4);

    let mut facet_roots = [[0i128; 4]; 24];
    for f in 0..24 {
        let c0 = facet_dot(f, ortho_basis[0]);
        let c1 = facet_dot(f, ortho_basis[1]);
        let c2 = facet_dot(f, ortho_basis[2]);
        let c3 = facet_dot(f, ortho_basis[3]);
        facet_roots[f] = [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2];
    }

    let mut transports = [eye; 24];
    for (s, root) in roots.iter().enumerate() {
        let f_idx = facet_roots
            .iter()
            .position(|fr| fr == root)
            .expect("exact D_4 root match");
        let t_s = mat_mul5_q2(&reflect5_q2(&g, &facet_normals[f_idx]), &central_inv);
        transports[s] = t_s;
    }

    for s in 0..24 {
        assert_eq!(mat_mul5_q2(&transports[s], &transports[opp[s]]), eye);
    }

    Coxeter3434Generators {
        opp,
        base_center,
        transports,
    }
}

struct DockGraph {
    num_docks: usize,
    neighbors: Vec<[i32; 24]>,
    shell_counts: Vec<usize>,
    inconsistent_steps: usize,
}

fn build_coxeter_ball(gens: &Coxeter3434Generators, radius: usize) -> DockGraph {
    let eye = eye5_q2();
    let mut frames: Vec<Mat5Q2> = vec![eye];
    let mut parities: Vec<i8> = vec![1];
    let mut shell_of: Vec<usize> = vec![0];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1i32; 24]];
    let mut center_to_id: HashMap<Vec5Q2, usize> = HashMap::new();
    center_to_id.insert(gens.base_center, 0);

    let mut queue: VecDeque<usize> = VecDeque::new();
    queue.push_back(0);
    let mut shell_counts = vec![0usize; radius + 1];
    shell_counts[0] = 1;
    let mut inconsistent_steps = 0usize;

    while let Some(u) = queue.pop_front() {
        let r_u = shell_of[u];
        if r_u >= radius {
            continue;
        }
        let u_frame = frames[u];
        let u_par = parities[u];
        for s in 0..24 {
            if neighbors[u][s] >= 0 {
                continue;
            }
            let next_frame = mat_mul5_q2(&u_frame, &gens.transports[s]);
            let next_center = mat_vec5_q2(&next_frame, &gens.base_center);
            let next_id = if let Some(&id) = center_to_id.get(&next_center) {
                if frames[id] != next_frame || parities[id] != -u_par {
                    inconsistent_steps += 1;
                }
                id
            } else {
                let id = frames.len();
                center_to_id.insert(next_center, id);
                frames.push(next_frame);
                parities.push(-u_par);
                shell_of.push(r_u + 1);
                shell_counts[r_u + 1] += 1;
                neighbors.push([-1i32; 24]);
                if r_u + 1 < radius {
                    queue.push_back(id);
                }
                id
            };
            neighbors[u][s] = next_id as i32;
            neighbors[next_id][gens.opp[s]] = u as i32;
        }
    }

    DockGraph {
        num_docks: frames.len(),
        neighbors,
        shell_counts,
        inconsistent_steps,
    }
}

/// Strictly unitary 24-port branching Grover-shift walk step on a {3,4,3,4} Coxeter ball,
/// paired with a pointer-conditioned Eisenstein coin kick at dock 0 on slot pair (slot0, opp(slot0)).
fn step_bath_branch_3434(
    graph: &DockGraph,
    opp: &[usize; 24],
    slot0: usize,
    pointer_a: usize,
    coin_d: &[[C64; 2]; 2],
    coin_c: &[[C64; 2]; 2],
    state: &[C64],
    next: &mut [C64],
) {
    let n = graph.num_docks;
    assert_eq!(state.len(), 24 * n);
    assert_eq!(next.len(), 24 * n);

    // Local unitary 1: pointer-conditioned Eisenstein kick on origin dock 0 pair (slot0, opp(slot0)).
    let mut after_kick = state.to_vec();
    let s_opp = opp[slot0];
    if pointer_a == 1 {
        let v0 = after_kick[slot0];
        let v1 = after_kick[s_opp];
        after_kick[slot0] = coin_d[0][0].mul(v0).add(coin_d[0][1].mul(v1));
        after_kick[s_opp] = coin_d[1][0].mul(v0).add(coin_d[1][1].mul(v1));
    } else if pointer_a == 2 {
        let v0 = after_kick[slot0];
        let v1 = after_kick[s_opp];
        after_kick[slot0] = coin_c[0][0].mul(v0).add(coin_c[0][1].mul(v1));
        after_kick[s_opp] = coin_c[1][0].mul(v0).add(coin_c[1][1].mul(v1));
    }

    // Local unitary 2: 24-port W(F_4)-covariant Grover coin (1/12 J_24 - I_24) on every dock
    // followed by exact reciprocal shift across interior edges and deterministic quadratic-Gauss
    // unitary dispersion on boundary ports.
    for x in next.iter_mut() {
        *x = C64::ZERO;
    }

    for v in 0..n {
        let base = 24 * v;
        let mut sum = C64::ZERO;
        for s in 0..24 {
            sum = sum.add(after_kick[base + s]);
        }
        let two_avg = sum.scale(1.0 / 12.0);
        for s in 0..24 {
            let coined = two_avg.sub(after_kick[base + s]);
            let nb = graph.neighbors[v][s];
            if nb >= 0 {
                let u = nb as usize;
                // Straight-ahead ballistic shift across interior edge: (v, s) -> (nb(v, s), s).
                next[24 * u + s] = coined;
            } else {
                // Deterministic quadratic-Gauss unit-modulus reflection on boundary port:
                // (v, s) -> (v, opp[s]), bijective since nb(v, s) < 0 leaves (v, opp[s]) empty.
                let idx = (v * 29 + s * 7 + 1) % 36;
                let angle = 2.0 * PI * ((idx * idx) as f64) / 36.0;
                next[base + opp[s]] = coined.mul(C64::from_angle(angle));
            }
        }
    }
}

fn inner_prod(a: &[C64], b: &[C64]) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..a.len() {
        acc = acc.add(a[i].conj().mul(b[i]));
    }
    acc
}

fn vec_norm_sq(a: &[C64]) -> f64 {
    let mut s = 0.0;
    for &z in a {
        s += z.norm_sq();
    }
    clean_f64(s)
}

struct BathEvolutionSummary {
    label: &'static str,
    num_docks: usize,
    shell_counts: Vec<usize>,
    ticks: usize,
    max_norm_err: f64,
    gamma01_t1: f64,
    gamma02_t1: f64,
    gamma01_final: f64,
    gamma02_final: f64,
    gamma12_final: f64,
    origin_return_prob_final: f64,
    max_origin_return_t_ge_2: f64,
    max_gamma01_revival: f64,
    gamma01_series: Vec<f64>,
}

fn run_hyperbolic_bath_evolution(
    label: &'static str,
    graph: &DockGraph,
    opp: &[usize; 24],
    coin_d: &[[C64; 2]; 2],
    coin_c: &[[C64; 2]; 2],
    ticks: usize,
) -> BathEvolutionSummary {
    let dim = 24 * graph.num_docks;
    let slot0 = 0usize;
    let mut psi0 = vec![C64::ZERO; dim];
    let mut psi1 = vec![C64::ZERO; dim];
    let mut psi2 = vec![C64::ZERO; dim];
    psi0[slot0] = C64::ONE;
    psi1[slot0] = C64::ONE;
    psi2[slot0] = C64::ONE;

    let mut tmp0 = vec![C64::ZERO; dim];
    let mut tmp1 = vec![C64::ZERO; dim];
    let mut tmp2 = vec![C64::ZERO; dim];

    let mut max_norm_err = 0.0_f64;
    let mut gamma01_t1 = 0.0_f64;
    let mut gamma02_t1 = 0.0_f64;
    let mut max_origin_return_t_ge_2 = 0.0_f64;
    let mut max_gamma01_revival = 0.0_f64;
    let mut prev_g01 = 1.0_f64;
    let mut gamma01_series = Vec::with_capacity(ticks);
    let mut origin_return_prob_final = 0.0_f64;

    for t in 1..=ticks {
        step_bath_branch_3434(graph, opp, slot0, 0, coin_d, coin_c, &psi0, &mut tmp0);
        step_bath_branch_3434(graph, opp, slot0, 1, coin_d, coin_c, &psi1, &mut tmp1);
        step_bath_branch_3434(graph, opp, slot0, 2, coin_d, coin_c, &psi2, &mut tmp2);
        std::mem::swap(&mut psi0, &mut tmp0);
        std::mem::swap(&mut psi1, &mut tmp1);
        std::mem::swap(&mut psi2, &mut tmp2);

        let e0 = (vec_norm_sq(&psi0) - 1.0).abs();
        let e1 = (vec_norm_sq(&psi1) - 1.0).abs();
        let e2 = (vec_norm_sq(&psi2) - 1.0).abs();
        max_norm_err = max_norm_err.max(e0).max(e1).max(e2);

        let g01 = inner_prod(&psi0, &psi1).abs();
        let g02 = inner_prod(&psi0, &psi2).abs();
        if t == 1 {
            gamma01_t1 = g01;
            gamma02_t1 = g02;
        } else {
            let rev = g01 - prev_g01;
            if rev > max_gamma01_revival {
                max_gamma01_revival = rev;
            }
        }
        prev_g01 = g01;
        gamma01_series.push(clean_f64(g01));

        let mut p_orig = 0.0;
        for s in 0..24 {
            p_orig += psi0[s].norm_sq();
        }
        if t >= 2 && p_orig > max_origin_return_t_ge_2 {
            max_origin_return_t_ge_2 = p_orig;
        }
        origin_return_prob_final = p_orig;
    }

    let gamma01_final = inner_prod(&psi0, &psi1).abs();
    let gamma02_final = inner_prod(&psi0, &psi2).abs();
    let gamma12_final = inner_prod(&psi1, &psi2).abs();

    BathEvolutionSummary {
        label,
        num_docks: graph.num_docks,
        shell_counts: graph.shell_counts.clone(),
        ticks,
        max_norm_err: clean_f64(max_norm_err),
        gamma01_t1: clean_f64(gamma01_t1),
        gamma02_t1: clean_f64(gamma02_t1),
        gamma01_final: clean_f64(gamma01_final),
        gamma02_final: clean_f64(gamma02_final),
        gamma12_final: clean_f64(gamma12_final),
        origin_return_prob_final: clean_f64(origin_return_prob_final),
        max_origin_return_t_ge_2: clean_f64(max_origin_return_t_ge_2),
        max_gamma01_revival: clean_f64(max_gamma01_revival),
        gamma01_series,
    }
}

struct SingleDockRecurrenceControl {
    ticks: usize,
    gamma01_t1: f64,
    gamma01_t6_revival: f64,
    gamma01_t12_revival: f64,
    max_norm_err: f64,
    gamma01_series: Vec<f64>,
}

fn run_single_dock_cstar_control(coin_d: &[[C64; 2]; 2], ticks: usize) -> SingleDockRecurrenceControl {
    let psi0 = [C64::ONE, C64::ZERO];
    let mut psi1 = [C64::ONE, C64::ZERO];
    let mut max_norm_err = 0.0_f64;
    let mut series = Vec::with_capacity(ticks);
    for _t in 1..=ticks {
        let n0 = coin_d[0][0].mul(psi1[0]).add(coin_d[0][1].mul(psi1[1]));
        let n1 = coin_d[1][0].mul(psi1[0]).add(coin_d[1][1].mul(psi1[1]));
        psi1 = [n0, n1];
        let err = (psi1[0].norm_sq() + psi1[1].norm_sq() - 1.0).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
        let g = psi0[0].conj().mul(psi1[0]).add(psi0[1].conj().mul(psi1[1])).abs();
        series.push(clean_f64(g));
    }
    let gamma01_t1 = series[0];
    let gamma01_t6_revival = if ticks >= 6 { series[5] } else { series[ticks - 1] };
    let gamma01_t12_revival = if ticks >= 12 { series[11] } else { gamma01_t6_revival };
    SingleDockRecurrenceControl {
        ticks,
        gamma01_t1,
        gamma01_t6_revival,
        gamma01_t12_revival,
        max_norm_err: clean_f64(max_norm_err),
        gamma01_series: series,
    }
}

struct EinselectionRow {
    m_docks: usize,
    coh_01_coupled: f64,
    coh_02_coupled: f64,
    coh_01_uncoupled: f64,
    diag_max_drift: f64,
    pointer_eigen_purity: f64,
    tone_superpos_purity_coupled: f64,
    tone_superpos_purity_uncoupled: f64,
    tone_basis_fidelity_coupled: f64,
    tone_basis_fidelity_uncoupled: f64,
}

fn run_many_dock_einselection_sweep(
    gamma01: f64,
    gamma02: f64,
    gamma12: f64,
    m3_c64: &[[C64; 3]; 3],
) -> Vec<EinselectionRow> {
    // Non-commuting Fourier/tone initial ket |psi_tone> = M_3 |0> = (s_3, s_3, s_3).
    let psi_tone = [m3_c64[0][0], m3_c64[1][0], m3_c64[2][0]];
    let mut rho0 = [[C64::ZERO; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            rho0[a][b] = psi_tone[a].mul(psi_tone[b].conj());
        }
    }

    let mut rows = Vec::with_capacity(24);
    for m in 1..=24usize {
        let g01_m = gamma01.powi(m as i32);
        let g02_m = gamma02.powi(m as i32);
        let g12_m = gamma12.powi(m as i32);

        let mut rho_m = [[C64::ZERO; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                let factor = if a == b {
                    1.0
                } else if (a == 0 && b == 1) || (a == 1 && b == 0) {
                    g01_m
                } else if (a == 0 && b == 2) || (a == 2 && b == 0) {
                    g02_m
                } else {
                    g12_m
                };
                rho_m[a][b] = rho0[a][b].scale(factor);
            }
        }

        let mut diag_max_drift = 0.0_f64;
        for a in 0..3 {
            let drift = (rho_m[a][a].re - 1.0 / 3.0).abs();
            if drift > diag_max_drift {
                diag_max_drift = drift;
            }
        }

        let purity_of = |rho: &[[C64; 3]; 3]| -> f64 {
            let mut s = 0.0;
            for i in 0..3 {
                for j in 0..3 {
                    s += rho[i][j].mul(rho[j][i]).re;
                }
            }
            clean_f64(s)
        };

        let fid_of = |rho: &[[C64; 3]; 3]| -> f64 {
            let mut acc = C64::ZERO;
            for i in 0..3 {
                for j in 0..3 {
                    acc = acc.add(psi_tone[i].conj().mul(rho[i][j]).mul(psi_tone[j]));
                }
            }
            clean_f64(acc.re)
        };

        // Pointer eigenstate |0><0| remains untouched by pointer-commuting coupling.
        let pointer_eigen_purity = 1.0;

        rows.push(EinselectionRow {
            m_docks: m,
            coh_01_coupled: clean_f64(rho_m[0][1].abs()),
            coh_02_coupled: clean_f64(rho_m[0][2].abs()),
            coh_01_uncoupled: clean_f64(rho0[0][1].abs()),
            diag_max_drift: clean_f64(diag_max_drift),
            pointer_eigen_purity,
            tone_superpos_purity_coupled: purity_of(&rho_m),
            tone_superpos_purity_uncoupled: purity_of(&rho0),
            tone_basis_fidelity_coupled: fid_of(&rho_m),
            tone_basis_fidelity_uncoupled: fid_of(&rho0),
        });
    }
    rows
}

struct CoupledTrialRow {
    label: String,
    n_trials: usize,
    n_branches: usize,
    p_base: f64,
    delta_bias: f64,
    eps: f64,
    mean_freq: f64,
    tail_prob_exact: f64,
    chernoff_shifted_bound: f64,
    chernoff_uniform_9_8_bound: f64,
    bound_satisfied: bool,
}

struct UncoupledInterferenceControl {
    gamma0: f64,
    coherence_preserved_ratio: f64,
    classical_pointer_prob_0: f64,
    post_hadamard_decohered_prob_0: f64,
    post_hadamard_coherent_prob_0: f64,
    interference_shift: f64,
}

fn run_coupled_multitrial_concentration(
    n_trials: usize,
    measured_echo_delta: f64,
) -> (Vec<CoupledTrialRow>, UncoupledInterferenceControl) {
    let p_base = 0.25_f64;
    let eps = 0.20_f64;
    let n_branches = 1usize << n_trials;

    let deltas: [(&str, f64); 5] = [
        ("ideal_decoupled", 0.0),
        ("measured_b481_echo", measured_echo_delta.min(eps / 4.0)),
        ("weak_corr_001", 0.01),
        ("weak_corr_0025", 0.025),
        ("boundary_eps_over_4", eps / 4.0),
    ];

    let mut rows = Vec::with_capacity(deltas.len());
    for &(label, delta) in &deltas {
        let p_eff = p_base + delta;
        let q_eff = 1.0 - p_eff;
        let mut mean_freq = 0.0_f64;
        let mut tail_prob = 0.0_f64;
        let mut total_w = 0.0_f64;

        for mask in 0..n_branches {
            let k = mask.count_ones() as usize;
            let w = p_eff.powi(k as i32) * q_eff.powi((n_trials - k) as i32);
            let freq = (k as f64) / (n_trials as f64);
            total_w += w;
            mean_freq += w * freq;
            if (freq - p_base).abs() >= eps - 1e-15 {
                tail_prob += w;
            }
        }
        assert!(
            (total_w - 1.0).abs() < 1e-11,
            "multi-trial distribution not normalized"
        );

        let shifted_bound = 2.0 * (-2.0 * (n_trials as f64) * (eps - delta.abs()).powi(2)).exp();
        let uniform_bound = 2.0 * (-(9.0 / 8.0) * (n_trials as f64) * eps.powi(2)).exp();
        let bound_satisfied =
            tail_prob <= shifted_bound + 1e-13 && shifted_bound <= uniform_bound + 1e-13;

        rows.push(CoupledTrialRow {
            label: label.to_string(),
            n_trials,
            n_branches,
            p_base,
            delta_bias: clean_f64(delta),
            eps,
            mean_freq: clean_f64(mean_freq),
            tail_prob_exact: clean_f64(tail_prob),
            chernoff_shifted_bound: clean_f64(shifted_bound),
            chernoff_uniform_9_8_bound: clean_f64(uniform_bound),
            bound_satisfied,
        });
    }

    // Uncoupled negative control (gamma_0 = 1): on state |psi> = (1/2)|0> + (sqrt(3)/2)|1>,
    // decohered diagonal state gives H rho_diag H^T_{00} = 1/2, while uncoupled coherent state
    // gives |<0|H|psi>|^2 = ((1 + sqrt(3))/2)^2 / 2 = (2 + sqrt(3))/4 != 1/2.
    let s3 = 3.0_f64.sqrt();
    let post_had_coh = (2.0 + s3) / 4.0;
    let post_had_dec = 0.5;
    let uncoupled = UncoupledInterferenceControl {
        gamma0: 1.0,
        coherence_preserved_ratio: 1.0,
        classical_pointer_prob_0: 0.25,
        post_hadamard_decohered_prob_0: post_had_dec,
        post_hadamard_coherent_prob_0: clean_f64(post_had_coh),
        interference_shift: clean_f64((post_had_coh - post_had_dec).abs()),
    };

    (rows, uncoupled)
}

// =================================================================================================
// JSON Serialization
// =================================================================================================

fn subgroup_to_json(s: &SubgroupDefectSummary) -> String {
    format!(
        "{{\n      \"group_label\": \"{}\",\n      \"op_count\": {},\n      \"all_exact_unitary_in_ninth6\": {},\n      \"q0_max_defect\": {},\n      \"q1_max_defect\": {},\n      \"q2_max_defect\": {},\n      \"q3_max_defect\": {},\n      \"q4_max_defect\": {},\n      \"basis_q0_signed_defect\": {},\n      \"basis_q1_signed_defect\": {},\n      \"basis_q2_signed_defect\": {},\n      \"basis_q3_signed_defect\": {},\n      \"basis_q4_signed_defect\": {}\n    }}",
        s.group_label,
        s.op_count,
        s.all_exact_unitary_in_ninth6,
        fmt_f64(s.q0_max_defect),
        fmt_f64(s.q1_max_defect),
        fmt_exp(s.q2_max_defect),
        fmt_f64(s.q3_max_defect),
        fmt_f64(s.q4_max_defect),
        fmt_f64(s.basis_q0_signed_defect),
        fmt_f64(s.basis_q1_signed_defect),
        fmt_exp(s.basis_q2_signed_defect),
        fmt_f64(s.basis_q3_signed_defect),
        fmt_f64(s.basis_q4_signed_defect),
    )
}

fn vec_usize_to_json(v: &[usize]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn vec_f64_to_json(v: &[f64]) -> String {
    let parts: Vec<String> = v.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn bath_to_json(b: &BathEvolutionSummary) -> String {
    format!(
        "{{\n      \"label\": \"{}\",\n      \"num_docks\": {},\n      \"shell_counts\": {},\n      \"ticks\": {},\n      \"max_norm_err\": {},\n      \"gamma01_t1\": {},\n      \"gamma02_t1\": {},\n      \"gamma01_final\": {},\n      \"gamma02_final\": {},\n      \"gamma12_final\": {},\n      \"origin_return_prob_final\": {},\n      \"max_origin_return_t_ge_2\": {},\n      \"max_gamma01_revival\": {},\n      \"gamma01_series\": {}\n    }}",
        b.label,
        b.num_docks,
        vec_usize_to_json(&b.shell_counts),
        b.ticks,
        fmt_exp(b.max_norm_err),
        fmt_f64(b.gamma01_t1),
        fmt_f64(b.gamma02_t1),
        fmt_f64(b.gamma01_final),
        fmt_f64(b.gamma02_final),
        fmt_f64(b.gamma12_final),
        fmt_exp(b.origin_return_prob_final),
        fmt_exp(b.max_origin_return_t_ge_2),
        fmt_exp(b.max_gamma01_revival),
        vec_f64_to_json(&b.gamma01_series),
    )
}

fn run_pipeline(mode: RunMode) -> String {
    let t0 = Instant::now();
    let part_a = run_part_a();

    let gens = build_coxeter_generators();
    let ball_25 = build_coxeter_ball(&gens, 1);
    let ball_481 = build_coxeter_ball(&gens, 2);
    assert_eq!(ball_25.num_docks, 25);
    assert_eq!(ball_481.num_docks, 481);
    assert_eq!(ball_25.inconsistent_steps, 0);
    assert_eq!(ball_481.inconsistent_steps, 0);

    let coin_d_c64 = mat2_to_c64(&build_cyclotomic_coin_d());
    let coin_c_c64 = mat2_to_c64(&build_cyclotomic_coin_c());
    let m3_c64 = mat3_to_c64(&build_cyclotomic_m3());

    let ticks = match mode {
        RunMode::Smoke => 8,
        RunMode::Full => 12,
    };
    let n_trials = match mode {
        RunMode::Smoke => 12,
        RunMode::Full => 16,
    };

    let bath_25 = run_hyperbolic_bath_evolution(
        "hyperbolic_3434_ball_25",
        &ball_25,
        &gens.opp,
        &coin_d_c64,
        &coin_c_c64,
        ticks,
    );
    let bath_481 = run_hyperbolic_bath_evolution(
        "hyperbolic_3434_ball_481",
        &ball_481,
        &gens.opp,
        &coin_d_c64,
        &coin_c_c64,
        ticks,
    );
    let cstar_ctrl = run_single_dock_cstar_control(&coin_d_c64, ticks);

    let einselection_rows = run_many_dock_einselection_sweep(
        bath_481.gamma01_final,
        bath_481.gamma02_final,
        bath_481.gamma12_final,
        &m3_c64,
    );

    let measured_echo_delta = bath_481.origin_return_prob_final;
    assert!(
        measured_echo_delta < 0.05,
        "measured ball_481 residual return must be strictly below eps/4 = 0.05, got {measured_echo_delta}"
    );
    let (trial_rows, uncoupled_ctrl) =
        run_coupled_multitrial_concentration(n_trials, measured_echo_delta);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let ein_json: Vec<String> = einselection_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"m_docks\": {},\n        \"coh_01_coupled\": {},\n        \"coh_02_coupled\": {},\n        \"coh_01_uncoupled\": {},\n        \"diag_max_drift\": {},\n        \"pointer_eigen_purity\": {},\n        \"tone_superpos_purity_coupled\": {},\n        \"tone_superpos_purity_uncoupled\": {},\n        \"tone_basis_fidelity_coupled\": {},\n        \"tone_basis_fidelity_uncoupled\": {}\n      }}",
                r.m_docks,
                fmt_exp(r.coh_01_coupled),
                fmt_exp(r.coh_02_coupled),
                fmt_f64(r.coh_01_uncoupled),
                fmt_exp(r.diag_max_drift),
                fmt_f64(r.pointer_eigen_purity),
                fmt_f64(r.tone_superpos_purity_coupled),
                fmt_f64(r.tone_superpos_purity_uncoupled),
                fmt_f64(r.tone_basis_fidelity_coupled),
                fmt_f64(r.tone_basis_fidelity_uncoupled),
            )
        })
        .collect();

    let trial_json: Vec<String> = trial_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"label\": \"{}\",\n        \"n_trials\": {},\n        \"n_branches\": {},\n        \"p_base\": {},\n        \"delta_bias\": {},\n        \"eps\": {},\n        \"mean_freq\": {},\n        \"tail_prob_exact\": {},\n        \"chernoff_shifted_bound\": {},\n        \"chernoff_uniform_9_8_bound\": {},\n        \"bound_satisfied\": {}\n      }}",
                r.label,
                r.n_trials,
                r.n_branches,
                fmt_f64(r.p_base),
                fmt_exp(r.delta_bias),
                fmt_f64(r.eps),
                fmt_f64(r.mean_freq),
                fmt_exp(r.tail_prob_exact),
                fmt_exp(r.chernoff_shifted_bound),
                fmt_exp(r.chernoff_uniform_9_8_bound),
                r.bound_satisfied,
            )
        })
        .collect();

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"wall_ms\": {:.3},\n  \"part_a_cyclotomic_subgroup\": {{\n    \"m3_exact_unitary\": {},\n    \"m3_order_four\": {},\n    \"coin_d_exact_unitary\": {},\n    \"coin_d_sq_eq_c\": {},\n    \"coin_d_order_six\": {},\n    \"s2_d_finite_order\": {},\n    \"b3_m3_depth2_unique_count\": {},\n    \"b3_group\": {},\n    \"b3_m3_coset\": {},\n    \"b2_group\": {},\n    \"b2_d_coset\": {},\n    \"gleason_r3\": {{\n      \"frames_tested\": {},\n      \"state_frame_pairs\": {},\n      \"q2_max_err\": {},\n      \"had_q0_sum\": {},\n      \"had_q1_sum\": {},\n      \"had_q2_sum\": {},\n      \"had_q3_sum\": {},\n      \"had_q4_sum\": {},\n      \"tri_q0_sum\": {},\n      \"tri_q1_sum\": {},\n      \"tri_q2_sum\": {},\n      \"tri_q3_sum\": {},\n      \"tri_q4_sum\": {}\n    }}\n  }},\n  \"part_b_many_dock_einselection\": {{\n    \"ball_25_inconsistent_steps\": {},\n    \"ball_481_inconsistent_steps\": {},\n    \"bath_25\": {},\n    \"bath_481\": {},\n    \"single_dock_cstar_control\": {{\n      \"ticks\": {},\n      \"gamma01_t1\": {},\n      \"gamma01_t6_revival\": {},\n      \"gamma01_t12_revival\": {},\n      \"max_norm_err\": {},\n      \"gamma01_series\": {}\n    }},\n    \"einselection_m_sweep\": [\n{}\n    ],\n    \"coupled_multitrial_concentration\": [\n{}\n    ],\n    \"uncoupled_interference_control\": {{\n      \"gamma0\": {},\n      \"coherence_preserved_ratio\": {},\n      \"classical_pointer_prob_0\": {},\n      \"post_hadamard_decohered_prob_0\": {},\n      \"post_hadamard_coherent_prob_0\": {},\n      \"interference_shift\": {}\n    }}\n  }}\n}}\n",
        mode.as_str(),
        wall_ms,
        part_a.m3_exact_unitary,
        part_a.m3_order_four,
        part_a.coin_d_exact_unitary,
        part_a.coin_d_sq_eq_c,
        part_a.coin_d_order_six,
        part_a.s2_d_finite_order,
        part_a.b3_m3_depth2_unique_count,
        subgroup_to_json(&part_a.b3_summary),
        subgroup_to_json(&part_a.b3_m3_summary),
        subgroup_to_json(&part_a.b2_summary),
        subgroup_to_json(&part_a.b2_d_summary),
        part_a.gleason_r3.frames_tested,
        part_a.gleason_r3.state_frame_pairs,
        fmt_exp(part_a.gleason_r3.q2_max_err),
        fmt_f64(part_a.gleason_r3.had_q0_sum),
        fmt_f64(part_a.gleason_r3.had_q1_sum),
        fmt_f64(part_a.gleason_r3.had_q2_sum),
        fmt_f64(part_a.gleason_r3.had_q3_sum),
        fmt_f64(part_a.gleason_r3.had_q4_sum),
        fmt_f64(part_a.gleason_r3.tri_q0_sum),
        fmt_f64(part_a.gleason_r3.tri_q1_sum),
        fmt_f64(part_a.gleason_r3.tri_q2_sum),
        fmt_f64(part_a.gleason_r3.tri_q3_sum),
        fmt_f64(part_a.gleason_r3.tri_q4_sum),
        ball_25.inconsistent_steps,
        ball_481.inconsistent_steps,
        bath_to_json(&bath_25),
        bath_to_json(&bath_481),
        cstar_ctrl.ticks,
        fmt_f64(cstar_ctrl.gamma01_t1),
        fmt_f64(cstar_ctrl.gamma01_t6_revival),
        fmt_f64(cstar_ctrl.gamma01_t12_revival),
        fmt_exp(cstar_ctrl.max_norm_err),
        vec_f64_to_json(&cstar_ctrl.gamma01_series),
        ein_json.join(",\n"),
        trial_json.join(",\n"),
        fmt_f64(uncoupled_ctrl.gamma0),
        fmt_f64(uncoupled_ctrl.coherence_preserved_ratio),
        fmt_f64(uncoupled_ctrl.classical_pointer_prob_0),
        fmt_f64(uncoupled_ctrl.post_hadamard_decohered_prob_0),
        fmt_f64(uncoupled_ctrl.post_hadamard_coherent_prob_0),
        fmt_f64(uncoupled_ctrl.interference_shift),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cfg = match parse_args(&args) {
        Ok(c) => c,
        Err(msg) => {
            eprintln!("{msg}");
            process::exit(2);
        }
    };

    let json = run_pipeline(cfg.mode);
    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create parent output directory");
        }
    }
    fs::write(&cfg.out_path, &json).expect("write output json");
    println!(
        "cyclotomic-born-einselection-rust: mode={} wrote {}",
        cfg.mode.as_str(),
        cfg.out_path
    );
}

// =================================================================================================
// Unit Tests
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ninth6_exact_m3_and_coin_d_unitarity() {
        assert_eq!(Ninth6::scale3().mod_sq(), Ninth6::inv3());
        assert_eq!(Ninth6::coin_diag().mod_sq(), Ninth6::normalize([27, 0, 0, 0, 0, 0], 2));
        assert_eq!(Ninth6::coin_off().mod_sq(), Ninth6::normalize([9, 0, 0, 0, 0, 0], 2));
        let a = run_part_a();
        assert!(a.m3_exact_unitary);
        assert!(a.m3_order_four);
        assert!(a.coin_d_exact_unitary);
        assert!(a.coin_d_sq_eq_c);
        assert!(a.coin_d_order_six);
        assert_eq!(a.s2_d_finite_order, 6);
        assert!(a.b3_summary.all_exact_unitary_in_ninth6);
        assert!(a.b3_m3_summary.all_exact_unitary_in_ninth6);
        assert!(a.b2_summary.all_exact_unitary_in_ninth6);
        assert!(a.b2_d_summary.all_exact_unitary_in_ninth6);
    }

    #[test]
    fn test_subgroup_lq_defects_and_gleason_r3() {
        let a = run_part_a();
        assert!(a.b3_summary.q0_max_defect < 1e-13);
        assert!(a.b3_summary.q1_max_defect < 1e-13);
        assert!(a.b3_summary.q2_max_defect < 1e-13);
        assert!(a.b3_summary.q4_max_defect < 1e-13);

        assert!(a.b3_m3_summary.q2_max_defect < 1e-13);
        assert!((a.b3_m3_summary.basis_q0_signed_defect - 2.0).abs() < 1e-12);
        assert!((a.b3_m3_summary.basis_q1_signed_defect - (3.0_f64.sqrt() - 1.0)).abs() < 1e-12);
        assert!((a.b3_m3_summary.basis_q4_signed_defect + 2.0 / 3.0).abs() < 1e-12);

        assert!(a.b2_d_summary.q2_max_defect < 1e-13);
        assert!((a.b2_d_summary.basis_q0_signed_defect - 1.0).abs() < 1e-12);
        assert!(
            (a.b2_d_summary.basis_q1_signed_defect - (3.0_f64.sqrt() - 1.0) / 2.0).abs() < 1e-12
        );
        assert!((a.b2_d_summary.basis_q4_signed_defect + 3.0 / 8.0).abs() < 1e-12);

        assert!(a.gleason_r3.q2_max_err < 1e-13);
        assert!((a.gleason_r3.had_q0_sum - 2.0).abs() < 1e-12);
        assert!((a.gleason_r3.had_q1_sum - 2.0_f64.sqrt()).abs() < 1e-12);
        assert!((a.gleason_r3.had_q4_sum - 0.5).abs() < 1e-12);
        assert!((a.gleason_r3.tri_q0_sum - 3.0).abs() < 1e-12);
        assert!((a.gleason_r3.tri_q1_sum - 3.0_f64.sqrt()).abs() < 1e-12);
        assert!((a.gleason_r3.tri_q4_sum - 1.0 / 3.0).abs() < 1e-12);
    }

    #[test]
    fn test_hyperbolic_bath_einselection_and_cstar_control() {
        let gens = build_coxeter_generators();
        let b25 = build_coxeter_ball(&gens, 1);
        let b481 = build_coxeter_ball(&gens, 2);
        assert_eq!(b25.num_docks, 25);
        assert_eq!(b481.num_docks, 481);
        assert_eq!(b25.shell_counts, vec![1, 24]);
        assert_eq!(b481.shell_counts, vec![1, 24, 456]);

        let coin_d = mat2_to_c64(&build_cyclotomic_coin_d());
        let coin_c = mat2_to_c64(&build_cyclotomic_coin_c());
        let m3 = mat3_to_c64(&build_cyclotomic_m3());

        let ev481 = run_hyperbolic_bath_evolution("b481", &b481, &gens.opp, &coin_d, &coin_c, 8);
        assert!(ev481.max_norm_err < 1e-12);
        assert!((ev481.gamma01_t1 - 0.75_f64.sqrt()).abs() < 1e-12);
        assert!((ev481.gamma02_t1 - 0.5).abs() < 1e-12);
        assert!(ev481.gamma01_final < 0.87);
        assert!(ev481.max_gamma01_revival < 0.02);

        let cstar = run_single_dock_cstar_control(&coin_d, 12);
        assert!(cstar.max_norm_err < 1e-12);
        assert!((cstar.gamma01_t1 - 0.75_f64.sqrt()).abs() < 1e-12);
        assert!((cstar.gamma01_t6_revival - 1.0).abs() < 1e-12);
        assert!((cstar.gamma01_t12_revival - 1.0).abs() < 1e-12);

        let sweep = run_many_dock_einselection_sweep(
            ev481.gamma01_final,
            ev481.gamma02_final,
            ev481.gamma12_final,
            &m3,
        );
        assert_eq!(sweep.len(), 24);
        assert!(sweep[23].coh_01_coupled < 0.02);
        assert!(sweep[23].coh_02_coupled < 1e-6);
        assert!(sweep[23].diag_max_drift < 1e-13);
        assert!((sweep[23].coh_01_uncoupled - 1.0 / 3.0).abs() < 1e-13);
        assert!((sweep[23].tone_superpos_purity_uncoupled - 1.0).abs() < 1e-13);
        assert!(sweep[23].tone_superpos_purity_coupled < 0.36);

        let (trials, uncoupled) =
            run_coupled_multitrial_concentration(12, ev481.max_origin_return_t_ge_2);
        for row in &trials {
            assert!(row.bound_satisfied);
        }
        assert!(uncoupled.interference_shift > 0.4);
    }

    #[test]
    fn test_smoke_mode_pipeline_json() {
        let smoke_json = run_pipeline(RunMode::Smoke);
        assert!(smoke_json.contains("\"mode\": \"smoke\""));
        assert!(smoke_json.contains("\"m3_exact_unitary\": true"));
        assert!(smoke_json.contains("\"s2_d_finite_order\": 6"));
        assert!(smoke_json.contains("\"bound_satisfied\": true"));
    }
}
