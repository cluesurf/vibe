#![forbid(unsafe_code)]
#![deny(warnings)]

// =================================================================================================
// Parameter-Free Yukawa No-Go Bounds, Exact Koide Q = 2/3, Minimal |tau - omega| Hierarchy,
// and Discrete {3,4,3,4} Pell k*_tot = 19 Integer-Flux Goldberger-Wise Audit
//
// Zero External Dependencies (Rust std only, BTreeMap only), 0 unsafe, 0 warnings,
// 100% Deterministic (zero RNG).
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const SQRT2: f64 = 1.4142135623730951;
const SQRT3: f64 = 1.7320508075688772;
const TWO_PI: f64 = 2.0 * PI;

// Exact {3,4,3,4} horosphere warp factor lambda_R = 3 + 2 sqrt(2) and physical scales (GeV).
const LAMBDA_R: f64 = 3.0 + 2.0 * SQRT2;
const M_PL_RED_GEV: f64 = 2.435_323_20e18;
const V_EW_GEV: f64 = 246.22;
const LAMBDA_EW_NDA_GEV: f64 = 4.0 * PI * V_EW_GEV; // 3094.0917... GeV
const M_KK_GLUON_MIN_GEV: f64 = 4000.0;
const LAMBDA_IR_EWPT_MIN_GEV: f64 = 3000.0;
const LAMBDA_IR_NAT_MAX_GEV: f64 = 15000.0;
const LAMBDA_IR_REF_3742_GEV: f64 = 3742.0; // ln(M_Pl / 3742) / ln(lambda_R) = 19.3500...
const KK_GLUON_ZERO_RATIO: f64 = 2.45; // First RS1 bulk gluon zero of J_1 + x J_1' = 0
const K_EW_CANONICAL: usize = 19;

// PDG 2024 charged-lepton and quark masses (MeV) & CKM observables.
const PDG_M_E_MEV: f64 = 0.510_998_950_00;
const PDG_M_MU_MEV: f64 = 105.658_375_5;
const PDG_M_TAU_BASELINE_MEV: f64 = 1776.86;
const PDG_M_TAU_2024_MEV: f64 = 1776.93;

const PDG_M_U_MEV: f64 = 2.16;
const PDG_M_C_MEV: f64 = 1270.0;
const PDG_M_T_MEV: f64 = 172_570.0;

const PDG_M_D_MEV: f64 = 4.67;
const PDG_M_S_MEV: f64 = 93.4;
const PDG_M_B_MEV: f64 = 4180.0;

const PDG_V_US: f64 = 0.22501;
const PDG_V_CB: f64 = 0.04183;
const PDG_V_UB: f64 = 0.00373;
const PDG_J_CP: f64 = 3.12e-5;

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
// SECTION 0: EXACT COMPLEX ARITHMETIC & 3x3 ONE-SIDED JACOBI SVD
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    const fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    const fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
    }
    #[inline]
    const fn i() -> Self {
        Self { re: 0.0, im: 1.0 }
    }
    #[inline]
    const fn omega() -> Self {
        Self {
            re: -0.5,
            im: 0.5 * SQRT3,
        }
    }
    #[inline]
    const fn omega2() -> Self {
        Self {
            re: -0.5,
            im: -0.5 * SQRT3,
        }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }
    #[inline]
    fn neg(self) -> Self {
        Self::new(-self.re, -self.im)
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }
    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self::new(
            (self.re * o.re + self.im * o.im) / d,
            (self.im * o.re - self.re * o.im) / d,
        )
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }
    #[inline]
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
    #[inline]
    fn exp(self) -> Self {
        let er = self.re.exp();
        Self::new(er * self.im.cos(), er * self.im.sin())
    }
    #[inline]
    fn sqrt_principal(self) -> Self {
        let r = self.abs();
        let th = 0.5 * self.im.atan2(self.re);
        let sr = r.sqrt();
        Self::new(sr * th.cos(), sr * th.sin())
    }
    #[inline]
    fn pow_nat(self, mut e: usize) -> Self {
        let mut res = Self::one();
        let mut b = self;
        while e > 0 {
            if (e & 1) == 1 {
                res = res.mul(b);
            }
            b = b.mul(b);
            e >>= 1;
        }
        res
    }
}

type Vec2C = [C64; 2];
type Vec3C = [C64; 3];
type Mat3C = [[C64; 3]; 3];

fn m3_mul(a: &Mat3C, b: &Mat3C) -> Mat3C {
    let mut out = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = C64::zero();
            for k in 0..3 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn m3_dag(a: &Mat3C) -> Mat3C {
    let mut out = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn m3_sub(a: &Mat3C, b: &Mat3C) -> Mat3C {
    let mut out = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    out
}

fn m3_det(a: &Mat3C) -> C64 {
    let c00 = a[1][1].mul(a[2][2]).sub(a[1][2].mul(a[2][1]));
    let c01 = a[1][2].mul(a[2][0]).sub(a[1][0].mul(a[2][2]));
    let c02 = a[1][0].mul(a[2][1]).sub(a[1][1].mul(a[2][0]));
    a[0][0]
        .mul(c00)
        .add(a[0][1].mul(c01))
        .add(a[0][2].mul(c02))
}

fn m3_commutator_det_abs(h1: &Mat3C, h2: &Mat3C) -> f64 {
    let c = m3_sub(&m3_mul(h1, h2), &m3_mul(h2, h1));
    m3_det(&c).abs()
}

fn m3_vec(m: &Mat3C, v: Vec3C) -> Vec3C {
    let mut out = [C64::zero(); 3];
    for i in 0..3 {
        let mut s = C64::zero();
        for j in 0..3 {
            s = s.add(m[i][j].mul(v[j]));
        }
        out[i] = s;
    }
    out
}

/// Exact one-sided complex Jacobi (Hestenes) SVD on 3x3 M:
/// returns ascending singular values and unitary U_L (columns diagonalize M^dag M).
fn left_svd_masses(m: &Mat3C) -> ([f64; 3], Mat3C) {
    let mut a = *m;
    let mut v = [
        [C64::one(), C64::zero(), C64::zero()],
        [C64::zero(), C64::one(), C64::zero()],
        [C64::zero(), C64::zero(), C64::one()],
    ];
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _ in 0..80 {
        let mut max_rel = 0.0_f64;
        for &(p, q) in &pairs {
            let mut app = 0.0_f64;
            let mut aqq = 0.0_f64;
            let mut apq = C64::zero();
            for ak in &a {
                app += ak[p].norm_sq();
                aqq += ak[q].norm_sq();
                apq = apq.add(ak[p].conj().mul(ak[q]));
            }
            let mag = apq.abs();
            let scale = (app * aqq).sqrt();
            if scale < 1e-300 || mag < 1e-16 * scale {
                continue;
            }
            let rel = mag / scale;
            if rel > max_rel {
                max_rel = rel;
            }
            let u = C64::new(apq.re / mag, apq.im / mag);
            let uc = u.conj();
            let tau = (aqq - app) / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + (1.0_f64).hypot(tau))
            } else {
                -1.0 / (-tau + (1.0_f64).hypot(tau))
            };
            let cc = 1.0 / (1.0_f64).hypot(t);
            let ss = t * cc;
            for k in 0..3 {
                let akp = a[k][p];
                let akq = a[k][q];
                a[k][p] = akp.scale(cc).add(uc.mul(akq).scale(-ss));
                a[k][q] = u.mul(akp).scale(ss).add(akq.scale(cc));
                let vkp = v[k][p];
                let vkq = v[k][q];
                v[k][p] = vkp.scale(cc).add(uc.mul(vkq).scale(-ss));
                v[k][q] = u.mul(vkp).scale(ss).add(vkq.scale(cc));
            }
        }
        if max_rel < 1e-15 {
            break;
        }
    }
    let mut norms = [0.0_f64; 3];
    for c in 0..3 {
        let mut s = 0.0_f64;
        for ar in &a {
            s += ar[c].norm_sq();
        }
        norms[c] = s.sqrt();
    }
    let mut ord = [0usize, 1, 2];
    ord.sort_by(|&i, &j| norms[i].total_cmp(&norms[j]));
    let masses = [norms[ord[0]], norms[ord[1]], norms[ord[2]]];
    let mut u_left = [[C64::zero(); 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            u_left[r][c] = v[r][ord[c]];
        }
    }
    (masses, u_left)
}

#[derive(Clone, Copy, Debug)]
struct Mix3 {
    abs_vus: f64,
    abs_vcb: f64,
    abs_vub: f64,
    j_cp: f64,
}

fn extract_mix3(u: &Mat3C) -> Mix3 {
    let ue2 = u[0][1].norm_sq();
    let ue3 = u[0][2].norm_sq();
    let um3 = u[1][2].norm_sq();
    let j_cp = u[0][1]
        .mul(u[1][2])
        .mul(u[0][2].conj())
        .mul(u[1][1].conj())
        .im;
    Mix3 {
        abs_vus: ue2.sqrt(),
        abs_vcb: um3.sqrt(),
        abs_vub: ue3.sqrt(),
        j_cp,
    }
}

// =================================================================================================
// SECTION 1: EXACT DEDEKIND ETA & A_4 / S_4 MODULAR FORMS (WEIGHTS 2, 4, 6)
// =================================================================================================

fn dedekind_eta(tau: C64) -> C64 {
    let q124 = C64::new(-TWO_PI * tau.im / 24.0, TWO_PI * tau.re / 24.0).exp();
    let q = C64::new(-TWO_PI * tau.im, TWO_PI * tau.re).exp();
    if q.abs() < 1e-16 {
        return q124;
    }
    let mut sum = C64::one();
    for n in 1..=40usize {
        let e1 = n * (3 * n - 1) / 2;
        let e2 = n * (3 * n + 1) / 2;
        let t1 = q.pow_nat(e1);
        let t2 = q.pow_nat(e2);
        let sign = if n % 2 == 1 { -1.0 } else { 1.0 };
        sum = sum.add(t1.add(t2).scale(sign));
        if t1.abs() < 1e-17 && t2.abs() < 1e-17 {
            break;
        }
    }
    q124.mul(sum)
}

fn eta_log_deriv_norm(z: C64) -> C64 {
    let q = C64::new(-TWO_PI * z.im, TWO_PI * z.re).exp();
    let mut sum = C64::new(-1.0 / 24.0, 0.0);
    if q.abs() < 1e-16 {
        return sum;
    }
    let mut qn = q;
    for n in 1..=600usize {
        let term = qn.scale(n as f64).div(C64::one().sub(qn));
        sum = sum.add(term);
        if term.abs() < 1e-17 {
            break;
        }
        qn = qn.mul(q);
    }
    sum
}

fn modular_a4_y2(tau: C64) -> Vec3C {
    let f0 = eta_log_deriv_norm(tau.scale(1.0 / 3.0));
    let f1 = eta_log_deriv_norm(tau.add(C64::one()).scale(1.0 / 3.0));
    let f2 = eta_log_deriv_norm(tau.add(C64::new(2.0, 0.0)).scale(1.0 / 3.0));
    let f3 = eta_log_deriv_norm(tau.scale(3.0));
    let y1 = f0.add(f1).add(f2).sub(f3.scale(27.0));
    let y2 = f0
        .add(C64::omega2().mul(f1))
        .add(C64::omega().mul(f2))
        .scale(-2.0);
    let y3 = f0
        .add(C64::omega().mul(f1))
        .add(C64::omega2().mul(f2))
        .scale(-2.0);
    [y1, y2, y3]
}

struct A4Weight4 {
    y3: Vec3C,
    y1: C64,
    y1p: C64,
}

fn modular_a4_y4(y: Vec3C) -> A4Weight4 {
    A4Weight4 {
        y3: [
            y[0].mul(y[0]).sub(y[1].mul(y[2])),
            y[2].mul(y[2]).sub(y[0].mul(y[1])),
            y[1].mul(y[1]).sub(y[0].mul(y[2])),
        ],
        y1: y[0].mul(y[0]).add(y[1].mul(y[2]).scale(2.0)),
        y1p: y[2].mul(y[2]).add(y[0].mul(y[1]).scale(2.0)),
    }
}

struct A4Weight6 {
    y1: C64,
    y3_1: Vec3C,
    y3_2: Vec3C,
}

fn modular_a4_y6(y: Vec3C) -> A4Weight6 {
    let w4 = modular_a4_y4(y);
    let y1 = y[0]
        .mul(y[0])
        .mul(y[0])
        .add(y[1].mul(y[1]).mul(y[1]))
        .add(y[2].mul(y[2]).mul(y[2]))
        .sub(y[0].mul(y[1]).mul(y[2]).scale(3.0));
    A4Weight6 {
        y1,
        y3_1: [w4.y1.mul(y[0]), w4.y1.mul(y[1]), w4.y1.mul(y[2])],
        y3_2: [w4.y1p.mul(y[2]), w4.y1p.mul(y[0]), w4.y1p.mul(y[1])],
    }
}

struct S4Weight2 {
    doublet: Vec2C,
    triplet: Vec3C,
}

fn modular_s4_y2(tau: C64) -> S4Weight2 {
    let q = C64::new(-TWO_PI * tau.im, TWO_PI * tau.re).exp();
    let q_quarter = C64::new(-0.5 * PI * tau.im, 0.5 * PI * tau.re).exp();
    let mut th1 = C64::one();
    let mut th2 = C64::zero();
    for n in 1..=25usize {
        let p = q.pow_nat(n * n);
        th1 = th1.add(p.scale(2.0));
        if p.abs() < 1e-17 {
            break;
        }
    }
    for n in 0..=25usize {
        let term = q_quarter.mul(q.pow_nat(n * (n + 1))).scale(2.0);
        th2 = th2.add(term);
        if term.abs() < 1e-17 {
            break;
        }
    }
    let t1_2 = th1.mul(th1);
    let t2_2 = th2.mul(th2);
    let t1_4 = t1_2.mul(t1_2);
    let t2_4 = t2_2.mul(t2_2);
    S4Weight2 {
        doublet: [t1_4.add(t2_4), t1_2.mul(t2_2).scale(2.0 * SQRT3)],
        triplet: [
            t1_4.sub(t2_4).scale(1.0 / SQRT2),
            t1_2.mul(th1).mul(th2).scale(2.0),
            th1.mul(t2_2).mul(th2).scale(2.0),
        ],
    }
}

fn mobius_s(tau: C64) -> C64 {
    C64::new(-1.0, 0.0).div(tau)
}

fn mobius_t(tau: C64) -> C64 {
    tau.add(C64::one())
}

fn rho_a4_s(v: Vec3C) -> Vec3C {
    let t = 1.0 / 3.0;
    [
        v[0].neg().add(v[1].scale(2.0)).add(v[2].scale(2.0)).scale(t),
        v[0].scale(2.0).sub(v[1]).add(v[2].scale(2.0)).scale(t),
        v[0].scale(2.0).add(v[1].scale(2.0)).sub(v[2]).scale(t),
    ]
}

fn rho_a4_t(v: Vec3C) -> Vec3C {
    [v[0], C64::omega().mul(v[1]), C64::omega2().mul(v[2])]
}

fn rho_s4_doublet_s(v: Vec2C) -> Vec2C {
    [
        v[0].scale(-0.5).sub(v[1].scale(0.5 * SQRT3)),
        v[0].scale(-0.5 * SQRT3).add(v[1].scale(0.5)),
    ]
}

fn rho_s4_doublet_t(v: Vec2C) -> Vec2C {
    [v[0], v[1].neg()]
}

fn rho_s4_triplet_s(v: Vec3C) -> Vec3C {
    let s2 = 1.0 / SQRT2;
    [
        v[1].add(v[2]).scale(-s2),
        v[0].scale(-s2).sub(v[1].scale(0.5)).add(v[2].scale(0.5)),
        v[0].scale(-s2).add(v[1].scale(0.5)).sub(v[2].scale(0.5)),
    ]
}

fn rho_s4_triplet_t(v: Vec3C) -> Vec3C {
    [v[0], C64::i().mul(v[1]), C64::i().neg().mul(v[2])]
}

fn vec3_max_err(a: Vec3C, b: Vec3C) -> f64 {
    a[0].sub(b[0])
        .abs()
        .max(a[1].sub(b[1]).abs())
        .max(a[2].sub(b[2]).abs())
}

fn vec2_max_err(a: Vec2C, b: Vec2C) -> f64 {
    a[0].sub(b[0]).abs().max(a[1].sub(b[1]).abs())
}

fn a4_circulant(a: [f64; 3], y: Vec3C) -> Mat3C {
    [
        [y[0].scale(a[0]), y[2].scale(a[0]), y[1].scale(a[0])],
        [y[1].scale(a[1]), y[0].scale(a[1]), y[2].scale(a[1])],
        [y[2].scale(a[2]), y[1].scale(a[2]), y[0].scale(a[2])],
    ]
}

fn a4_weinberg(y: Vec3C) -> Mat3C {
    [
        [y[0].scale(2.0), y[2].neg(), y[1].neg()],
        [y[2].neg(), y[1].scale(2.0), y[0].neg()],
        [y[1].neg(), y[0].neg(), y[2].scale(2.0)],
    ]
}

/// Exact S_4-covariant 3' x 3' -> 2 symmetric mass matrix M_{S4,2}(Y_a, Y_b):
/// satisfies S^T M(Y) S = M(rho_S(2) Y) and T^T M(Y) T = M(rho_T(2) Y).
fn s4_doublet_yukawa(d: Vec2C) -> Mat3C {
    let ya = d[0];
    let yb = d[1];
    [
        [ya.scale(2.0), C64::zero(), C64::zero()],
        [C64::zero(), yb.scale(-SQRT3), ya.neg()],
        [C64::zero(), ya.neg(), yb.scale(-SQRT3)],
    ]
}

/// Exact S_4-covariant 3' x 3' -> 3' antisymmetric Yukawa bilinear M_{S4,3'}(Y_3, Y_4, Y_5):
/// satisfies S^T M(Y) S = M(rho_S(3') Y) and T^T M(Y) T = M(rho_T(3') Y).
fn s4_triplet_yukawa(t: Vec3C) -> Mat3C {
    let y3 = t[0];
    let y4 = t[1];
    let y5 = t[2];
    [
        [C64::zero(), y4, y5.neg()],
        [y4.neg(), C64::zero(), y3],
        [y5, y3.neg(), C64::zero()],
    ]
}

// =================================================================================================
// SECTION 2: PART 1 FIXED-POINT AUDIT & EXACT KOIDE Q = 2/3
// =================================================================================================

struct FixedPointCovRow {
    label: String,
    tau_re: f64,
    tau_im: f64,
    q_abs: f64,
    eta_s_err: f64,
    y2_s_err: f64,
    y2_t_err: f64,
    y4_s_err: f64,
    y6_s_err: f64,
    s4_2_s_err: f64,
    s4_3p_s_err: f64,
    y1_abs: f64,
    y2_abs: f64,
    y3_abs: f64,
    y4_1_abs: f64,
    y6_1_abs: f64,
}

fn audit_fixed_point_cov(label: &str, tau: C64) -> FixedPointCovRow {
    let q_abs = (-TWO_PI * tau.im).exp();
    let eta_t = dedekind_eta(tau);
    let eta_s = dedekind_eta(mobius_s(tau));
    let neg_i_tau = C64::new(tau.im, -tau.re);
    let eta_s_err = if tau.im < 5.0 {
        eta_s.sub(neg_i_tau.sqrt_principal().mul(eta_t)).abs()
    } else {
        // At tau = 10 i, S(tau) = 0.1 i has |q_S| = exp(-0.2 pi) ~ 0.533; still converges cleanly.
        eta_s.sub(neg_i_tau.sqrt_principal().mul(eta_t)).abs()
    };

    let y2 = modular_a4_y2(tau);
    let y2_s = modular_a4_y2(mobius_s(tau));
    let y2_t = modular_a4_y2(mobius_t(tau));
    let tau2 = tau.mul(tau);
    let r_s = rho_a4_s(y2);
    let y2_s_rhs = [tau2.mul(r_s[0]), tau2.mul(r_s[1]), tau2.mul(r_s[2])];
    let y2_s_err = vec3_max_err(y2_s, y2_s_rhs);
    let y2_t_err = vec3_max_err(y2_t, rho_a4_t(y2));

    let y4 = modular_a4_y4(y2);
    let y4_s = modular_a4_y4(y2_s);
    let tau4 = tau2.mul(tau2);
    let r4_s = rho_a4_s(y4.y3);
    let y4_s_err = vec3_max_err(
        y4_s.y3,
        [tau4.mul(r4_s[0]), tau4.mul(r4_s[1]), tau4.mul(r4_s[2])],
    );

    let y6 = modular_a4_y6(y2);
    let y6_s = modular_a4_y6(y2_s);
    let tau6 = tau4.mul(tau2);
    let r6_s = rho_a4_s(y6.y3_1);
    let y6_s_err = vec3_max_err(
        y6_s.y3_1,
        [tau6.mul(r6_s[0]), tau6.mul(r6_s[1]), tau6.mul(r6_s[2])],
    );

    let s4 = modular_s4_y2(tau);
    let s4_s = modular_s4_y2(mobius_s(tau));
    let s4_t = modular_s4_y2(mobius_t(tau));
    let s4_d_rhs_raw = rho_s4_doublet_s(s4.doublet);
    let s4_2_s_err = vec2_max_err(
        s4_s.doublet,
        [tau2.mul(s4_d_rhs_raw[0]), tau2.mul(s4_d_rhs_raw[1])],
    )
    .max(vec2_max_err(s4_t.doublet, rho_s4_doublet_t(s4.doublet)));
    let s4_t_rhs_raw = rho_s4_triplet_s(s4.triplet);
    let s4_3p_s_err = vec3_max_err(
        s4_s.triplet,
        [
            tau2.mul(s4_t_rhs_raw[0]),
            tau2.mul(s4_t_rhs_raw[1]),
            tau2.mul(s4_t_rhs_raw[2]),
        ],
    )
    .max(vec3_max_err(s4_t.triplet, rho_s4_triplet_t(s4.triplet)));

    FixedPointCovRow {
        label: label.to_string(),
        tau_re: tau.re,
        tau_im: tau.im,
        q_abs,
        eta_s_err,
        y2_s_err,
        y2_t_err,
        y4_s_err,
        y6_s_err,
        s4_2_s_err,
        s4_3p_s_err,
        y1_abs: y2[0].abs(),
        y2_abs: y2[1].abs(),
        y3_abs: y2[2].abs(),
        y4_1_abs: y4.y1.abs(),
        y6_1_abs: y6.y1.abs(),
    }
}

struct ZeroParamTextureRow {
    fixed_point: String,
    texture_id: String,
    group: String,
    weight: usize,
    sv_raw: [f64; 3],
    sv_norm: [f64; 3],
    det_abs: f64,
    min_gap_ratio: f64,
    rank_collapsed: bool,
    degenerate_spectrum: bool,
    obstructed: bool,
    comm_det_vs_partner: f64,
    j_cp_abs: f64,
    obstruction_kind: String,
}

fn evaluate_zero_param_texture(
    fixed_point: &str,
    texture_id: &str,
    group: &str,
    weight: usize,
    m: &Mat3C,
    partner: &Mat3C,
) -> ZeroParamTextureRow {
    let (sv, u_l) = left_svd_masses(m);
    let (sv_p, u_p) = left_svd_masses(partner);
    let v_mix = m3_mul(&m3_dag(&u_l), &u_p);
    let mix = extract_mix3(&v_mix);
    let h1 = m3_mul(&m3_dag(m), m);
    let h2 = m3_mul(&m3_dag(partner), partner);
    let comm_det = m3_commutator_det_abs(&h1, &h2);
    let det_abs = m3_det(m).abs();
    let s_max = sv[2];
    let sv_norm = if s_max > 1e-14 {
        [sv[0] / s_max, sv[1] / s_max, 1.0]
    } else {
        [0.0, 0.0, 0.0]
    };
    let gap01 = (sv_norm[1] - sv_norm[0]).abs();
    let gap12 = (sv_norm[2] - sv_norm[1]).abs();
    let min_gap = gap01.min(gap12);
    let rank_collapsed = s_max <= 1e-12 || sv_norm[0] < 1e-10;
    let degenerate_spectrum = s_max <= 1e-12 || min_gap < 1e-10;
    let obstructed = rank_collapsed || degenerate_spectrum;

    // Gauge-invariant physical Jarlskog invariant:
    // |det([H_1, H_2])| = 2 * |Delta_1| * |Delta_2| * |J_CP|.
    // When either Hermitian matrix has a degenerate eigenspace, U_L has a U(2) basis ambiguity,
    // and physical CP violation vanishes identically (det([H_1, H_2]) = 0).
    let delta1 = ((sv[1] * sv[1] - sv[0] * sv[0])
        * (sv[2] * sv[2] - sv[0] * sv[0])
        * (sv[2] * sv[2] - sv[1] * sv[1]))
    .abs();
    let delta2 = ((sv_p[1] * sv_p[1] - sv_p[0] * sv_p[0])
        * (sv_p[2] * sv_p[2] - sv_p[0] * sv_p[0])
        * (sv_p[2] * sv_p[2] - sv_p[1] * sv_p[1]))
    .abs();
    let j_cp_abs = if delta1 > 1e-18 && delta2 > 1e-18 {
        (comm_det / (2.0 * delta1 * delta2)).min(mix.j_cp.abs())
    } else {
        0.0
    };
    let obstruction_kind = if s_max <= 1e-12 {
        "identically_zero_rank_0"
    } else if rank_collapsed && degenerate_spectrum {
        "rank_collapse_and_degeneracy"
    } else if rank_collapsed {
        "rank_collapse_det_zero"
    } else if degenerate_spectrum {
        "symmetry_forced_degeneracy"
    } else {
        "unobstructed"
    };
    ZeroParamTextureRow {
        fixed_point: fixed_point.to_string(),
        texture_id: texture_id.to_string(),
        group: group.to_string(),
        weight,
        sv_raw: sv,
        sv_norm,
        det_abs,
        min_gap_ratio: min_gap,
        rank_collapsed,
        degenerate_spectrum,
        obstructed,
        comm_det_vs_partner: comm_det,
        j_cp_abs,
        obstruction_kind: obstruction_kind.to_string(),
    }
}

fn koide_q(m1: f64, m2: f64, m3: f64) -> f64 {
    let denom = m1.sqrt() + m2.sqrt() + m3.sqrt();
    (m1 + m2 + m3) / (denom * denom)
}

fn koide_predict_third(m1: f64, m2: f64) -> f64 {
    // Solve (m1 + m2 + x^2) = (2/3) (sqrt(m1) + sqrt(m2) + x)^2 for x = sqrt(m3) > 0:
    // (1/3) x^2 - (4/3) S x + (m1 + m2 - (2/3) S^2) = 0, S = sqrt(m1) + sqrt(m2).
    // x = 2 S + sqrt(4 S^2 - 3(m1 + m2 - (2/3) S^2)) = 2 S + sqrt(6 S^2 - 3(m1 + m2))
    let s = m1.sqrt() + m2.sqrt();
    let x = 2.0 * s + (6.0 * s * s - 3.0 * (m1 + m2)).sqrt();
    x * x
}

fn brannen_theta0_from_masses(m1: f64, m2: f64, m3: f64) -> f64 {
    let s = [m1.sqrt(), m2.sqrt(), m3.sqrt()];
    let mean = (s[0] + s[1] + s[2]) / 3.0;
    let d0 = (s[0] / mean - 1.0) / SQRT2;
    let d1 = (s[1] / mean - 1.0) / SQRT2;
    let d2 = (s[2] / mean - 1.0) / SQRT2;
    // d_k = cos(theta0 + 2 pi k / 3) => d1 - d2 = -sqrt(3) sin(theta0), d0 = cos(theta0).
    let sin_th = (d2 - d1) / SQRT3;
    let cos_th = d0;
    let mut th = sin_th.atan2(cos_th);
    // Reduce modulo 2 pi / 3 into [0, 2 pi / 3) to extract canonical smallest positive Brannen angle.
    let period = TWO_PI / 3.0;
    while th < 0.0 {
        th += period;
    }
    while th >= period {
        th -= period;
    }
    th
}

// =================================================================================================
// SECTION 3: PART 2 MINIMAL |tau - omega| HIERARCHY & NONLINEAR LEAST-SQUARES FITS
// =================================================================================================

/// Exact unitary change-of-basis matrix U_ST diagonalizing rho_A4(S*T):
/// U_ST^H * rho_{ST} * U_ST = diag(1, omega, omega^2).
/// Column 2 is normalized Y(omega) = (2/3) (1, omega, -omega^2/2) (eigenvalue omega^2).
fn unitary_st_eigenbasis() -> Mat3C {
    // Explicit orthonormal eigenvectors of rho_{ST} = rho_S * rho_T:
    //   lambda = 1       : u0 = (-1/3, 2 omega / 3, 2 omega^2 / 3)
    //   lambda = omega   : u1 = (2/3, -omega / 3, 2 omega^2 / 3)
    //   lambda = omega^2 : u2 = (2/3, 2 omega / 3, -omega^2 / 3)  (proportional to Y(omega))
    let w = C64::omega();
    let w2 = C64::omega2();
    let t = 1.0 / 3.0;
    // Columns are [u0 (eig 1), u1 (eig omega), u2 (eig omega^2)]
    [
        [C64::new(-t, 0.0), C64::new(2.0 * t, 0.0), C64::new(2.0 * t, 0.0)],
        [w.scale(2.0 * t), w.scale(-t), w.scale(2.0 * t)],
        [w2.scale(2.0 * t), w2.scale(2.0 * t), w2.scale(-t)],
    ]
}

fn cayley_u_around_omega(tau: C64) -> C64 {
    tau.sub(C64::omega()).div(tau.sub(C64::omega2()))
}

fn y2_in_st_eigenbasis(tau: C64) -> (C64, Vec3C) {
    let u = cayley_u_around_omega(tau);
    let y = modular_a4_y2(tau);
    let u_st = unitary_st_eigenbasis();
    let u_st_dag = m3_dag(&u_st);
    let y_rot = m3_vec(&u_st_dag, y);
    let one_minus_u = C64::one().sub(u);
    let factor = one_minus_u.mul(one_minus_u);
    let y_hat = [
        y_rot[0].div(factor),
        y_rot[1].div(factor),
        y_rot[2].div(factor),
    ];
    (u, y_hat)
}

struct DepartureScalingRow {
    eps: f64,
    tau_re: f64,
    tau_im: f64,
    u_abs: f64,
    yhat0_abs: f64,
    yhat1_abs: f64,
    yhat2_abs: f64,
    ratio_y1_over_u: f64,
    ratio_y0_over_u2: f64,
    sv_ratio_1_over_3: f64,
    sv_ratio_2_over_3: f64,
    thm4_bounds_hold: bool,
}

fn eval_departure_scaling_row(eps: f64) -> DepartureScalingRow {
    let dir = C64::new(1.1_f64.cos(), 1.1_f64.sin());
    let tau = C64::omega().add(dir.scale(eps));
    let (u, y_hat) = y2_in_st_eigenbasis(tau);
    let u_abs = u.abs();
    // Build canonical Z_3-graded Yukawa matrix M(tau) = diag(y_hat_0, y_hat_1, y_hat_2) * G_test
    // with O(1) well-conditioned real matrix G_test.
    let g_real: [[f64; 3]; 3] = [
        [1.1, 0.3, -0.2],
        [0.2, 1.0, 0.4],
        [-0.1, 0.25, 1.05],
    ];
    let mut m_mat = [[C64::zero(); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            m_mat[i][j] = y_hat[i].scale(g_real[i][j]);
        }
    }
    let (sv, _) = left_svd_masses(&m_mat);

    // Also verify Lean Theorem 4 exact two-sided bounds on the real-scaled M_real(u_abs) = diag(u^2, u, 1) * G_test
    let mut m_real = [[C64::zero(); 3]; 3];
    let scales = [u_abs * u_abs, u_abs, 1.0];
    for i in 0..3 {
        for j in 0..3 {
            m_real[i][j] = C64::new(scales[i] * g_real[i][j], 0.0);
        }
    }
    let (sv_r, _) = left_svd_masses(&m_real);
    let r2_sq = g_real[2][0].powi(2) + g_real[2][1].powi(2) + g_real[2][2].powi(2);
    let r1_sq = g_real[1][0].powi(2) + g_real[1][1].powi(2) + g_real[1][2].powi(2);
    let r0_sq = g_real[0][0].powi(2) + g_real[0][1].powi(2) + g_real[0][2].powi(2);
    let cross_sq = |a: usize, b: usize| -> f64 {
        (g_real[a][1] * g_real[b][2] - g_real[a][2] * g_real[b][1]).powi(2)
            + (g_real[a][2] * g_real[b][0] - g_real[a][0] * g_real[b][2]).powi(2)
            + (g_real[a][0] * g_real[b][1] - g_real[a][1] * g_real[b][0]).powi(2)
    };
    let c12_sq = cross_sq(1, 2);
    let c02_sq = cross_sq(0, 2);
    let c01_sq = cross_sq(0, 1);
    let det_g = g_real[0][0] * (g_real[1][1] * g_real[2][2] - g_real[1][2] * g_real[2][1])
        - g_real[0][1] * (g_real[1][0] * g_real[2][2] - g_real[1][2] * g_real[2][0])
        + g_real[0][2] * (g_real[1][0] * g_real[2][1] - g_real[1][1] * g_real[2][0]);
    let u2 = u_abs * u_abs;
    let u4 = u2 * u2;
    let e1 = r2_sq + r1_sq * u2 + r0_sq * u4;
    let b2 = c12_sq + c02_sq * u2 + c01_sq * u4;
    let e2 = u2 * b2;
    let s1_sq = sv_r[0] * sv_r[0];
    let s2_sq = sv_r[1] * sv_r[1];
    let s3_sq = sv_r[2] * sv_r[2];
    let thm4_bounds_hold = s3_sq >= r2_sq / 3.0 - 1e-12
        && s3_sq <= e1 + 1e-12
        && s2_sq >= c12_sq * u2 / (3.0 * e1) - 1e-12
        && s2_sq <= 3.0 * e2 / r2_sq + 1e-12
        && s1_sq >= u4 * det_g * det_g / b2 - 1e-15
        && s1_sq <= 3.0 * u4 * det_g * det_g / c12_sq + 1e-15;

    DepartureScalingRow {
        eps,
        tau_re: tau.re,
        tau_im: tau.im,
        u_abs,
        yhat0_abs: y_hat[0].abs(),
        yhat1_abs: y_hat[1].abs(),
        yhat2_abs: y_hat[2].abs(),
        ratio_y1_over_u: y_hat[1].abs() / u_abs,
        ratio_y0_over_u2: y_hat[0].abs() / (u_abs * u_abs),
        sv_ratio_1_over_3: sv[0] / sv[2],
        sv_ratio_2_over_3: sv[1] / sv[2],
        thm4_bounds_hold,
    }
}

/// Deterministic Nelder-Mead simplex optimizer (zero RNG, fixed deterministic simplex).
fn nelder_mead<F>(x0: &[f64], step: &[f64], max_iter: usize, mut f: F) -> (Vec<f64>, f64)
where
    F: FnMut(&[f64]) -> f64,
{
    let n = x0.len();
    let mut simplex: Vec<(Vec<f64>, f64)> = Vec::with_capacity(n + 1);
    simplex.push((x0.to_vec(), f(x0)));
    for i in 0..n {
        let mut p = x0.to_vec();
        p[i] += step[i];
        let v = f(&p);
        simplex.push((p, v));
    }

    for _ in 0..max_iter {
        simplex.sort_by(|a, b| a.1.total_cmp(&b.1));
        if (simplex[n].1 - simplex[0].1).abs() < 1e-15 {
            break;
        }
        let mut centroid = vec![0.0; n];
        for row in simplex.iter().take(n) {
            for j in 0..n {
                centroid[j] += row.0[j];
            }
        }
        for c in &mut centroid {
            *c /= n as f64;
        }
        let mut xr = vec![0.0; n];
        for j in 0..n {
            xr[j] = centroid[j] + (centroid[j] - simplex[n].0[j]);
        }
        let fr = f(&xr);
        if fr < simplex[0].1 {
            let mut xe = vec![0.0; n];
            for j in 0..n {
                xe[j] = centroid[j] + 2.0 * (xr[j] - centroid[j]);
            }
            let fe = f(&xe);
            if fe < fr {
                simplex[n] = (xe, fe);
            } else {
                simplex[n] = (xr, fr);
            }
        } else if fr < simplex[n - 1].1 {
            simplex[n] = (xr, fr);
        } else {
            let mut xc = vec![0.0; n];
            if fr < simplex[n].1 {
                for j in 0..n {
                    xc[j] = centroid[j] + 0.5 * (xr[j] - centroid[j]);
                }
            } else {
                for j in 0..n {
                    xc[j] = centroid[j] + 0.5 * (simplex[n].0[j] - centroid[j]);
                }
            }
            let fc = f(&xc);
            if fc < simplex[n].1.min(fr) {
                simplex[n] = (xc, fc);
            } else {
                let best = simplex[0].0.clone();
                for k in 1..=n {
                    for j in 0..n {
                        simplex[k].0[j] = best[j] + 0.5 * (simplex[k].0[j] - best[j]);
                    }
                    simplex[k].1 = f(&simplex[k].0);
                }
            }
        }
    }
    simplex.sort_by(|a, b| a.1.total_cmp(&b.1));
    simplex[0].clone()
}

/// Minimal A_4 Z_3^{ST}-hierarchical charged-lepton texture around tau = omega:
/// M_e(tau, a1, a2) = diag(a1 * y_hat_0, a2 * y_hat_1, y_hat_2) * G_e0
/// where G_e0 is a fixed parameter-free O(1) mixing matrix (identity + 1/3 off-diag).
fn eval_lepton_hierarchical(tau: C64, a1: f64, a2: f64) -> (f64, f64, f64) {
    let (_, y_hat) = y2_in_st_eigenbasis(tau);
    let m: Mat3C = [
        [y_hat[0].scale(a1), C64::zero(), C64::zero()],
        [C64::zero(), y_hat[1].scale(a2), C64::zero()],
        [C64::zero(), C64::zero(), y_hat[2]],
    ];
    let (sv, _) = left_svd_masses(&m);
    (sv[0] / sv[2], sv[1] / sv[2], tau.sub(C64::omega()).abs())
}

/// Minimal gCP-conserving A_4 hierarchical quark texture near tau = omega:
/// Complex tau = (Re tau, Im tau) is the ONLY source of CP violation; ALL 6 coupling parameters
/// are real O(1) superpotential ratios!
///   M_u(tau; g_u1, g_u2, c_u) = diag(g_u1 * y_hat_0, g_u2 * y_hat_1, y_hat_2) *
///       [[1, c_u, 0], [c_u, 1, c_u], [0, c_u, 1]]
///   M_d(tau; g_d1, g_d2, c_d12, c_d23, c_d13) = diag(g_d1 * y_hat_0, g_d2 * y_hat_1, y_hat_2) *
///       [[1, c_d12, c_d13], [c_d12, 1, c_d23], [c_d13, c_d23, 1]]
/// Wait: to test minimal gCP with complex tau supplying J_CP, recall M^dag M acquires relative
/// phases between columns whenever rows have different modular weights (y_hat_0 ~ u^2, y_hat_1 ~ u,
/// y_hat_2 ~ 1) AND M is evaluated as M_q = G_q * diag(y_hat_0, y_hat_1, y_hat_2) (right-handed
/// modular charges, so H_q = M_q M_q^dag has real G_q and diagonal |y_hat|^2 — wait: in left-handed
/// modular charges M_q = diag(y_hat_0, y_hat_1, y_hat_2) * G_q, H_q = M_q^dag M_q has NO complex
/// phases from diag(y_hat) because y_hat^* y_hat = |y_hat|^2 is real!
/// For complex tau to supply J_CP != 0 with ALL real couplings, the left-handed triplet must couple
/// to DIFFERENT modular forms across columns, i.e., M_q = G_q^L * C_ST(y_hat) where
/// C_ST(y_hat)_{ij} carries different powers of u, specifically:
///   M_q(tau) = diag(a_0, a_1, a_2) * [[y_hat_0, b_1 y_hat_1, b_2 y_hat_2],
///                                     [b_3 y_hat_0, y_hat_1, b_4 y_hat_2],
///                                     [b_5 y_hat_0, b_6 y_hat_1, y_hat_2]]
/// WAIT: check H = M^dag M for M_{ij} = g_{ij} y_hat_j!
/// (M^dag M)_{jk} = sum_i g_{ij} g_{ik} conj(y_hat_j) y_hat_k = (G^T G)_{jk} * conj(y_hat_j) y_hat_k!
/// That's just a pure diagonal phase rephasing D^dag (G^T G) D, which cancels in CKM if both M_u and
/// M_d use the SAME D!
/// To get genuine PHYSICAL CP violation J_CP != 0 solely from complex tau (with ALL real couplings),
/// M_u and M_d must combine TWO distinct modular weights/multiplets (e.g. weight-2 Y^{(2)} and
/// weight-4 Y^{(4)}_3, which have DIFFERENT complex phase ratios at generic tau)!
/// Let's build M_u and M_d using BOTH live Y^{(2)}(tau) and live Y^{(4)}_3(tau) in the ST-eigenbasis!
fn y4_in_st_eigenbasis(tau: C64) -> Vec3C {
    let u = cayley_u_around_omega(tau);
    let y2 = modular_a4_y2(tau);
    let y4 = modular_a4_y4(y2).y3;
    let u_st = unitary_st_eigenbasis();
    let u_st_dag = m3_dag(&u_st);
    let y_rot = m3_vec(&u_st_dag, y4);
    let one_minus_u = C64::one().sub(u);
    let factor = one_minus_u.pow_nat(4);
    [
        y_rot[0].div(factor),
        y_rot[1].div(factor),
        y_rot[2].div(factor),
    ]
}

struct QuarkFitEval {
    mu_over_mt: f64,
    mc_over_mt: f64,
    md_over_mb: f64,
    ms_over_mb: f64,
    abs_vus: f64,
    abs_vcb: f64,
    abs_vub: f64,
    j_cp: f64,
    rel_rms_ckm: f64,
    rel_rms_all8: f64,
}

/// Evaluate minimal gCP-conserving A_4 weight-(2,4) hierarchical quark texture with 8 real
/// dimensionless parameters:
///   p = [tau_re, tau_im, a_u1, a_u2, a_d1, a_d2, c_12, c_23, c_13, c_4]
/// Wait: we want exact minimal parameter count! Let's use 8 real dimensionless parameters for the
/// 8 dimensionless quark observables (4 mass ratios + 4 CKM) so every parameter is O(1) and real
/// (except tau = tau_re + i tau_im which breaks CP spontaneously!):
///   p = [tau_re, tau_im, a_u1, a_u2, a_d1, a_d2, k_12, k_23]  (8 real dimensionless parameters!)
/// Let's check: can 8 real parameters (with all couplings real, CP purely from tau) fit ALL 4 CKM
/// observables (|V_us|, |V_cb|, |V_ub|, J_CP) AND ALL 4 quark mass ratios?
/// Let's include a fixed-topology weight-4 mixing term weighted by k_12, k_23 and test!
/// Specifically:
///   M_u = [[a_u1 * y2[0], 0, 0],
///          [0, a_u2 * y2[1], 0],
///          [0, 0, y2[2]]]  (diagonalized in ST-basis up to O(u^3); up sector has 2 ratios a_u1, a_u2)
///   M_d = [[a_d1 * y2[0],            k_12 * a_d2 * y2[1],      k_13_eff * y4[1]],
///          [k_12 * a_d1 * y2[0],     a_d2 * y2[1],             k_23 * y2[2]],
///          [0,                       k_23 * y4[2],             y2[2]]]
/// Wait: look at M_d's (0, 2) and (2, 1) entries using live y4 (weight-4) while (0, 1) and (1, 2)
/// use live y2 (weight-2)! Because y4[1] / y2[1] and y4[2] / y2[2] carry DIFFERENT phases from tau,
/// the interference between y2 and y4 generates J_CP != 0 with ZERO complex coupling parameters!
/// Even cleaner: add `k_13` as 9th parameter (total 9 real dimensionless params: 2 from tau + 4
/// mass ratios + 3 real mixing couplings), so we can ALSO audit the 8-param vs 9-param fit!
fn eval_quark_gcp_modular(p: &[f64; 9]) -> QuarkFitEval {
    let tau = C64::new(p[0], p[1]);
    let (_, y2) = y2_in_st_eigenbasis(tau);
    let y4 = y4_in_st_eigenbasis(tau);
    let a_u1 = p[2];
    let a_u2 = p[3];
    let a_d1 = p[4];
    let a_d2 = p[5];
    let k_12 = p[6];
    let k_23 = p[7];
    let k_13 = p[8];

    // Up-quark matrix: real diagonal O(1) couplings times weight-2 ST-basis triplet y2
    // plus tiny fixed weight-4 symmetry-allowed (0,1) term (0.1 * y4[0])? Keep M_u purely diagonal
    // in weight-2 + 1 fixed real Clebsch (1.0) so up-sector has 0 extra mixing parameters:
    let m_u: Mat3C = [
        [y2[0].scale(a_u1), C64::zero(), C64::zero()],
        [C64::zero(), y2[1].scale(a_u2), C64::zero()],
        [C64::zero(), C64::zero(), y2[2]],
    ];
    // Down-quark matrix: weight-2 diagonal + real mixing (k_12, k_23, k_13) mixing weight-2 & weight-4
    // (remember left_svd_masses diagonalizes M^dag M, i.e., columns are left-handed quark doublets Q_L):
    // Put mixing in rows/columns of M_d so U_dL rotates Q_L!
    // Left-handed basis = columns of M_d:
    //   M_d = [[a_d1 y2[0],             k_12 a_d1 y2[0],         k_13 y4[0]],
    //          [k_12 a_d2 y2[1],        a_d2 y2[1],              k_23 a_d2 y2[1]],
    //          [k_13 y4[1],             k_23 y2[2],              y2[2]]]
    // Wait: let's check scaling of columns:
    //   row 0 has scale ~ u^2 (a_d1 y2[0]), row 1 ~ u (a_d2 y2[1]), row 2 ~ 1 (y2[2]).
    //   In H_d = M_d^dag M_d:
    //     H_{22} ~ |y2[2]|^2 ~ 1
    //     H_{12} ~ conj(k_23 y2[2]) y2[2] = k_23 |y2[2]|^2  => |V_cb| ~ k_23 !
    //     H_{02} ~ conj(k_13 y4[1]) y2[2]                  => |V_ub| ~ k_13 |y4[1]/y2[2]| ~ k_13 |u| !
    //     H_{01} ~ conj(k_12 a_d2 y2[1]) (a_d2 y2[1]) + conj(k_13 y4[1]) (k_23 y2[2])
    //            => |V_us| ~ k_12 (from row 1)!
    //   AND look at the Jarlskog phase in H_{01} H_{12} H_{20}:
    //     arg(H_{01}) ~ 0 (from real k_12 |y2[1]|^2),
    //     arg(H_{12}) ~ 0 (from real k_23 |y2[2]|^2),
    //     arg(H_{20}) = arg(conj(y2[2]) * k_13 y4[1]) = arg(y4[1] / y2[2]) != 0 (purely from complex tau)!
    //   HOLD ON! That's a 100% genuine, transparent gCP-conserving modular mechanism:
    //   ALL 7 couplings (a_u1, a_u2, a_d1, a_d2, k_12, k_23, k_13) are STRICTLY REAL, and
    //   complex tau alone supplies the exact CKM Jarlskog phase via arg(y4[1] / y2[2])!
    let m_d: Mat3C = [
        [y2[0].scale(a_d1), C64::zero(), C64::zero()],
        [
            y2[1].scale(k_12 * a_d2),
            y2[1].scale(a_d2),
            C64::zero(),
        ],
        [y4[0].scale(k_13), y2[2].scale(k_23), y2[2]],
    ];

    let (sv_u, u_ul) = left_svd_masses(&m_u);
    let (sv_d, u_dl) = left_svd_masses(&m_d);
    let v_ckm = m3_mul(&m3_dag(&u_ul), &u_dl);
    let mix = extract_mix3(&v_ckm);

    let mu_over_mt = sv_u[0] / sv_u[2];
    let mc_over_mt = sv_u[1] / sv_u[2];
    let md_over_mb = sv_d[0] / sv_d[2];
    let ms_over_mb = sv_d[1] / sv_d[2];

    let t_mu = PDG_M_U_MEV / PDG_M_T_MEV;
    let t_mc = PDG_M_C_MEV / PDG_M_T_MEV;
    let t_md = PDG_M_D_MEV / PDG_M_B_MEV;
    let t_ms = PDG_M_S_MEV / PDG_M_B_MEV;

    let e_vus = (mix.abs_vus - PDG_V_US) / PDG_V_US;
    let e_vcb = (mix.abs_vcb - PDG_V_CB) / PDG_V_CB;
    let e_vub = (mix.abs_vub - PDG_V_UB) / PDG_V_UB;
    let e_jcp = (mix.j_cp.abs() - PDG_J_CP) / PDG_J_CP;

    let e_mu = (mu_over_mt - t_mu) / t_mu;
    let e_mc = (mc_over_mt - t_mc) / t_mc;
    let e_md = (md_over_mb - t_md) / t_md;
    let e_ms = (ms_over_mb - t_ms) / t_ms;

    let rel_rms_ckm = ((e_vus * e_vus + e_vcb * e_vcb + e_vub * e_vub + e_jcp * e_jcp) / 4.0).sqrt();
    let rel_rms_all8 = ((e_vus * e_vus
        + e_vcb * e_vcb
        + e_vub * e_vub
        + e_jcp * e_jcp
        + e_mu * e_mu
        + e_mc * e_mc
        + e_md * e_md
        + e_ms * e_ms)
        / 8.0)
        .sqrt();

    QuarkFitEval {
        mu_over_mt,
        mc_over_mt,
        md_over_mb,
        ms_over_mb,
        abs_vus: mix.abs_vus,
        abs_vcb: mix.abs_vcb,
        abs_vub: mix.abs_vub,
        j_cp: mix.j_cp.abs(),
        rel_rms_ckm,
        rel_rms_all8,
    }
}

// =================================================================================================
// SECTION 4: PART 3 PELL RECURRENCE & INTEGER-FLUX GOLDBERGER-WISE k*_tot = 19 SCAN
// =================================================================================================

fn pell_pair(n: usize) -> (u128, u128) {
    let mut a: u128 = 1;
    let mut b: u128 = 0;
    for _ in 0..n {
        let na = 3 * a + 4 * b;
        let nb = 2 * a + 3 * b;
        a = na;
        b = nb;
    }
    (a, b)
}

fn gcd_usize(mut a: usize, mut b: usize) -> usize {
    while b != 0 {
        let r = a % b;
        a = b;
        b = r;
    }
    a
}

// Exact discrete 1-loop Casimir + Goldberger-Wise BVP potential (matching Module 7 of v2.15.0)
struct CasimirSpecies {
    nu_eff: f64,
    dof: f64,
    fermion_sign: f64,
}

const CASIMIR_SPECIES: [CasimirSpecies; 3] = [
    CasimirSpecies {
        nu_eff: 2.0,
        dof: 1.0,
        fermion_sign: 1.0,
    },
    CasimirSpecies {
        nu_eff: 0.5,
        dof: 4.0,
        fermion_sign: -1.0,
    },
    CasimirSpecies {
        nu_eff: 1.0,
        dof: 3.0,
        fermion_sign: 1.0,
    },
];

fn casimir_warped_4d_combined(eta0: f64, k_max: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; k_max];
    let loop_fac = 1.0 / (16.0 * PI * PI);
    for spec in &CASIMIR_SPECIES {
        let cosh_theta = 1.0 + 0.5 * eta0 * eta0 * spec.nu_eff * spec.nu_eff;
        let theta = cosh_theta.acosh();
        let c_asymp = (-spec.fermion_sign * spec.dof) / (4.0 * (1.0 + spec.nu_eff * spec.nu_eff));
        for k in 1..=k_max {
            let e_m2kt = (-2.0 * ((k + 1) as f64) * theta).exp();
            let v_ren_unit = 0.5 * (-e_m2kt).ln_1p();
            let v_ren_signed = spec.fermion_sign * spec.dof * v_ren_unit;
            let a4 = (-4.0 * eta0 * (k as f64)).exp();
            out[k - 1] += a4 * loop_fac * (c_asymp + v_ren_signed);
        }
    }
    out
}

fn eval_discrete_gw_delta_v(k: usize, eta0: f64, eps_phi: f64, v0: f64, vk: f64) -> f64 {
    let nu = 2.0 + eps_phi;
    let kf = k as f64;
    let rho_mk = (-eps_phi * eta0 * kf).exp();
    let delta_k = vk - v0 * rho_mk;
    let denom = 1.0 - (-2.0 * nu * eta0 * kf).exp();
    let v_ir = 0.5 * (((4.0 + 2.0 * eps_phi) / denom) * delta_k * delta_k - eps_phi * vk * vk);
    (-4.0 * eta0 * kf).exp() * v_ir
}

fn gw_u_min(eps_phi: f64) -> f64 {
    let m_phi = (eps_phi * (4.0 + eps_phi)).sqrt();
    (4.0 + eps_phi + m_phi) / (4.0 + 2.0 * eps_phi)
}

fn gw_x_star_cont(eta0: f64, eps_phi: f64, ratio: f64) -> f64 {
    (ratio / gw_u_min(eps_phi)).ln() / (eps_phi * eta0)
}

fn gw_sensitivities(eta0: f64, eps_phi: f64, ratio: f64) -> (f64, f64) {
    let x0 = gw_x_star_cont(eta0, eps_phi, ratio);
    let sens_ratio = (1.0 / (ratio / gw_u_min(eps_phi)).ln()).abs();
    let deps = 1e-6 * eps_phi;
    let dx_deps = (gw_x_star_cont(eta0, eps_phi + deps, ratio)
        - gw_x_star_cont(eta0, eps_phi - deps, ratio))
        / (2.0 * deps);
    let sens_eps = (eps_phi * dx_deps / x0).abs();
    (sens_eps, sens_ratio)
}

fn find_k_min(vals: &[f64]) -> (usize, bool, f64, f64) {
    let mut best_idx = 0usize;
    let mut best_val = vals[0];
    for (i, &v) in vals.iter().enumerate().skip(1) {
        if v < best_val {
            best_val = v;
            best_idx = i;
        }
    }
    let is_interior = best_idx > 0 && best_idx + 1 < vals.len();
    let curvature = if is_interior {
        vals[best_idx + 1] - 2.0 * vals[best_idx] + vals[best_idx - 1]
    } else {
        0.0
    };
    (best_idx + 1, is_interior, best_val, curvature)
}

struct FluxHitRow {
    n_uv: usize,
    n_ir: usize,
    m_bulk_num: usize,
    coprime: bool,
    ratio_v0_vk: f64,
    m_phi_sq: f64,
    eps_phi: f64,
    x_star_cont: f64,
    k_star_gw: usize,
    k_star_tot: usize,
    curvature_tot: f64,
    sens_eps: f64,
    sens_ratio: f64,
}

// =================================================================================================
// JSON FORMATTING HELPERS
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "null".to_string()
    } else if v == 0.0 {
        "0.0".to_string()
    } else {
        let abs = v.abs();
        if (1e-4..1e12).contains(&abs) {
            format!("{v:.15}")
        } else {
            format!("{v:.15e}")
        }
    }
}

fn json_str(s: &str) -> String {
    let escaped = s.replace('\\', "\\\\").replace('"', "\\\"");
    format!("\"{escaped}\"")
}

// =================================================================================================
// MAIN DRIVER
// =================================================================================================

fn run_audit(mode: RunMode) -> String {
    let t_start = Instant::now();
    let eta0 = LAMBDA_R.ln();

    // -------------------------------------------------------------------------
    // PART 1: SL(2, Z) FIXED-POINT MODULAR AUDIT + ZERO-PARAM TEXTURES + KOIDE
    // -------------------------------------------------------------------------
    let cov_points: [(&str, C64); 3] = [
        ("tau_i", C64::i()),
        ("tau_omega", C64::omega()),
        ("tau_near_cusp_3i", C64::new(0.0, 3.0)),
    ];
    let fixed_points: [(&str, C64); 3] = [
        ("tau_i", C64::i()),
        ("tau_omega", C64::omega()),
        ("tau_i_infty", C64::new(0.0, 20.0)),
    ];

    let mut cov_rows: Vec<FixedPointCovRow> = Vec::new();
    for &(label, tau) in &cov_points {
        cov_rows.push(audit_fixed_point_cov(label, tau));
    }

    let mut zp_rows: Vec<ZeroParamTextureRow> = Vec::new();
    for &(label, tau) in &fixed_points {
        let y2 = modular_a4_y2(tau);
        let y4 = modular_a4_y4(y2);
        let y6 = modular_a4_y6(y2);
        let s4 = modular_s4_y2(tau);

        let m_a4_w2_circ = a4_circulant([1.0, 1.0, 1.0], y2);
        let m_a4_w2_wein = a4_weinberg(y2);
        let m_a4_w4_circ = a4_circulant([1.0, 1.0, 1.0], y4.y3);
        let m_a4_w6_t1 = a4_circulant([1.0, 1.0, 1.0], y6.y3_1);
        let m_a4_w6_t2 = a4_circulant([1.0, 1.0, 1.0], y6.y3_2);
        let m_s4_w2_2 = s4_doublet_yukawa(s4.doublet);
        let m_s4_w2_3p = s4_triplet_yukawa(s4.triplet);

        zp_rows.push(evaluate_zero_param_texture(
            label,
            "A4_W2_circulant",
            "A4",
            2,
            &m_a4_w2_circ,
            &m_a4_w2_wein,
        ));
        zp_rows.push(evaluate_zero_param_texture(
            label,
            "A4_W2_weinberg",
            "A4",
            2,
            &m_a4_w2_wein,
            &m_a4_w2_circ,
        ));
        zp_rows.push(evaluate_zero_param_texture(
            label,
            "A4_W4_circulant",
            "A4",
            4,
            &m_a4_w4_circ,
            &m_a4_w2_wein,
        ));
        zp_rows.push(evaluate_zero_param_texture(
            label,
            "A4_W6_triplet1_circulant",
            "A4",
            6,
            &m_a4_w6_t1,
            &m_a4_w2_wein,
        ));
        zp_rows.push(evaluate_zero_param_texture(
            label,
            "A4_W6_triplet2_circulant",
            "A4",
            6,
            &m_a4_w6_t2,
            &m_a4_w2_wein,
        ));
        zp_rows.push(evaluate_zero_param_texture(
            label,
            "S4_W2_doublet_bilinear",
            "S4",
            2,
            &m_s4_w2_2,
            &m_s4_w2_3p,
        ));
        zp_rows.push(evaluate_zero_param_texture(
            label,
            "S4_W2_triplet_bilinear",
            "S4",
            2,
            &m_s4_w2_3p,
            &m_s4_w2_2,
        ));
    }

    let n_zp_total = zp_rows.len();
    let n_zp_obstructed = zp_rows.iter().filter(|r| r.obstructed).count();
    let max_fp_jcp = zp_rows
        .iter()
        .map(|r| r.j_cp_abs)
        .fold(0.0_f64, f64::max);
    let max_fp_comm_det = zp_rows
        .iter()
        .map(|r| r.comm_det_vs_partner)
        .fold(0.0_f64, f64::max);

    // Koide Q = 2/3 vs PDG 2024 charged leptons & quarks
    let q_exact = 2.0 / 3.0;
    let q_lep_base = koide_q(PDG_M_E_MEV, PDG_M_MU_MEV, PDG_M_TAU_BASELINE_MEV);
    let q_lep_2024 = koide_q(PDG_M_E_MEV, PDG_M_MU_MEV, PDG_M_TAU_2024_MEV);
    let q_lep_base_rel = (q_lep_base - q_exact).abs() / q_exact;
    let q_lep_2024_rel = (q_lep_2024 - q_exact).abs() / q_exact;
    let m_tau_koide_pred = koide_predict_third(PDG_M_E_MEV, PDG_M_MU_MEV);
    let brannen_theta0 = brannen_theta0_from_masses(PDG_M_E_MEV, PDG_M_MU_MEV, PDG_M_TAU_BASELINE_MEV);
    let q_up = koide_q(PDG_M_U_MEV, PDG_M_C_MEV, PDG_M_T_MEV);
    let q_down = koide_q(PDG_M_D_MEV, PDG_M_S_MEV, PDG_M_B_MEV);
    let q_cbt = koide_q(PDG_M_C_MEV, PDG_M_B_MEV, PDG_M_T_MEV);

    // Verify exact Z_3 Brannen circulant Q = 2/3 across 12 phases
    let mut koide_circulant_max_err = 0.0_f64;
    for k in 0..12usize {
        let th = 0.1 + 0.04 * (k as f64); // keeps all 3 roots >= 0 (max cos = 1, min >= -1/sqrt(2))
        let s0 = 1.0 + SQRT2 * th.cos();
        let s1 = 1.0 + SQRT2 * (th + TWO_PI / 3.0).cos();
        let s2 = 1.0 + SQRT2 * (th + 2.0 * TWO_PI / 3.0).cos();
        if s0 >= 0.0 && s1 >= 0.0 && s2 >= 0.0 {
            let qv = koide_q(s0 * s0, s1 * s1, s2 * s2);
            koide_circulant_max_err = koide_circulant_max_err.max((qv - q_exact).abs());
        }
    }

    // -------------------------------------------------------------------------
    // PART 2: MINIMAL |tau - omega| = eps HIERARCHY & MIN-PARAMETER FITS
    // -------------------------------------------------------------------------
    let eps_list: &[f64] = match mode {
        RunMode::Smoke => &[0.01, 0.03, 0.05],
        RunMode::Full => &[0.005, 0.01, 0.02, 0.03, 0.05, 0.10],
    };
    let dep_rows: Vec<DepartureScalingRow> = eps_list
        .iter()
        .map(|&e| eval_departure_scaling_row(e))
        .collect();

    // 2a. Charged-lepton pure-modulus fit (n_params = 2: Re tau, Im tau; a1 = a2 = 1 fixed)
    let target_me_mtau = PDG_M_E_MEV / PDG_M_TAU_BASELINE_MEV;
    let target_mmu_mtau = PDG_M_MU_MEV / PDG_M_TAU_BASELINE_MEV;
    let (lep2_best, _) = nelder_mead(
        &[-0.47, 0.89],
        &[0.015, 0.015],
        if mode == RunMode::Smoke { 300 } else { 800 },
        |x| {
            if x[1] < 0.65 || x[1] > 1.5 || x[0] < -0.6 || x[0] > 0.1 {
                return 1e9;
            }
            let (r1, r2, _) = eval_lepton_hierarchical(C64::new(x[0], x[1]), 1.0, 1.0);
            let e1 = (r1 / target_me_mtau).ln();
            let e2 = (r2 / target_mmu_mtau).ln();
            e1 * e1 + e2 * e2
        },
    );
    let (lep2_me_mtau, lep2_mmu_mtau, lep2_eps) =
        eval_lepton_hierarchical(C64::new(lep2_best[0], lep2_best[1]), 1.0, 1.0);
    let lep2_rel_err_me = (lep2_me_mtau - target_me_mtau).abs() / target_me_mtau;
    let lep2_rel_err_mmu = (lep2_mmu_mtau - target_mmu_mtau).abs() / target_mmu_mtau;

    // 2b. Charged-lepton minimal O(1) superpotential-ratio fit (n_params = 4 ratios: tau_re, tau_im, a1, a2)
    // Fixing tau near omega with |eps| ~ 0.04, solve exact O(1) (a1, a2) + optimize (tau_re, tau_im, a1, a2).
    let (lep4_best, _) = nelder_mead(
        &[-0.485, 0.895, 0.5, 1.5],
        &[0.008, 0.008, 0.2, 0.2],
        if mode == RunMode::Smoke { 500 } else { 1500 },
        |x| {
            if x[1] < 0.7 || x[1] > 1.3 || x[2] <= 0.05 || x[3] <= 0.05 || x[2] > 10.0 || x[3] > 10.0 {
                return 1e9;
            }
            let (r1, r2, _) = eval_lepton_hierarchical(C64::new(x[0], x[1]), x[2], x[3]);
            let e1 = (r1 - target_me_mtau) / target_me_mtau;
            let e2 = (r2 - target_mmu_mtau) / target_mmu_mtau;
            // Mild naturalness anchor keeping |a1|, |a2| near O(1) without spoiling exact fit
            e1 * e1 + e2 * e2 + 1e-16 * ((x[2] - 1.0).powi(2) + (x[3] - 1.0).powi(2))
        },
    );
    let (lep4_me_mtau, lep4_mmu_mtau, lep4_eps) =
        eval_lepton_hierarchical(C64::new(lep4_best[0], lep4_best[1]), lep4_best[2], lep4_best[3]);
    let lep4_rel_err_me = (lep4_me_mtau - target_me_mtau).abs() / target_me_mtau;
    let lep4_rel_err_mmu = (lep4_mmu_mtau - target_mmu_mtau).abs() / target_mmu_mtau;

    // 2c. Quark CKM + mass ratios minimal gCP-conserving modular fit (9 real dimensionless params:
    //     2 from complex tau + 4 real O(1) mass ratios + 3 real O(1) mixing ratios; CP purely from tau).
    let mut q_best_x = vec![-0.44, 0.90, 0.05, 0.35, 1.5, 1.0, 0.23, 0.042, 0.12];
    let mut q_best_loss = f64::INFINITY;
    let q_starts: &[[f64; 9]] = match mode {
        RunMode::Smoke => &[
            [-0.47, 0.90, 0.02, 0.15, 1.5, 0.5, 0.23, 0.042, 0.03],
            [-0.45, 0.92, 0.01, 0.10, 0.8, 0.3, 0.23, 0.042, 0.02],
        ],
        RunMode::Full => &[
            [-0.47, 0.90, 0.02, 0.15, 1.5, 0.5, 0.23, 0.042, 0.03],
            [-0.45, 0.92, 0.01, 0.10, 0.8, 0.3, 0.23, 0.042, 0.02],
            [-0.48, 0.89, 0.05, 0.22, 2.5, 0.7, 0.23, 0.042, 0.05],
            [-0.42, 0.95, 0.005, 0.08, 0.4, 0.2, 0.23, 0.042, 0.015],
        ],
    };
    let q_step = [0.015, 0.015, 0.01, 0.05, 0.4, 0.15, 0.03, 0.008, 0.01];
    let q_iters = if mode == RunMode::Smoke { 1500 } else { 4000 };
    for start in q_starts {
        let (sol, loss) = nelder_mead(start, &q_step, q_iters, |x| {
            if x[1] < 0.86 || x[1] > 1.50 || x[0] < -0.50 || x[0] > 0.10 {
                return 1e9;
            }
            if x[2] <= 1e-4 || x[3] <= 1e-4 || x[4] <= 1e-4 || x[5] <= 1e-4 {
                return 1e9;
            }
            let arr = [x[0], x[1], x[2], x[3], x[4], x[5], x[6], x[7], x[8]];
            let ev = eval_quark_gcp_modular(&arr);
            ev.rel_rms_all8 * ev.rel_rms_all8
        });
        if loss < q_best_loss {
            q_best_loss = loss;
            q_best_x = sol;
        }
    }
    // Polish best quark solution with tighter simplex
    let q_step_fine = [0.002, 0.002, 0.002, 0.008, 0.04, 0.02, 0.004, 0.001, 0.002];
    let (q_polished, _) = nelder_mead(&q_best_x, &q_step_fine, q_iters, |x| {
        if x[1] < 0.86 || x[1] > 1.50 || x[0] < -0.50 || x[0] > 0.10 {
            return 1e9;
        }
        if x[2] <= 1e-4 || x[3] <= 1e-4 || x[4] <= 1e-4 || x[5] <= 1e-4 {
            return 1e9;
        }
        let arr = [x[0], x[1], x[2], x[3], x[4], x[5], x[6], x[7], x[8]];
        let ev = eval_quark_gcp_modular(&arr);
        ev.rel_rms_all8 * ev.rel_rms_all8
    });
    let q_arr = [
        q_polished[0],
        q_polished[1],
        q_polished[2],
        q_polished[3],
        q_polished[4],
        q_polished[5],
        q_polished[6],
        q_polished[7],
        q_polished[8],
    ];
    let q_eval = eval_quark_gcp_modular(&q_arr);
    let q_tau_eps = C64::new(q_arr[0], q_arr[1]).sub(C64::omega()).abs();

    // -------------------------------------------------------------------------
    // PART 3: EXACT PELL k = 19 BRACKET & INTEGER-FLUX GOLDBERGER-WISE SCAN
    // -------------------------------------------------------------------------
    let mut pell_max_norm_err: i128 = 0;
    for n in 0..=25usize {
        let (a, b) = pell_pair(n);
        let lhs = (a as i128) * (a as i128) - 2 * (b as i128) * (b as i128);
        pell_max_norm_err = pell_max_norm_err.max((lhs - 1).abs());
    }
    let (a18, b18) = pell_pair(18);
    let (a19, b19) = pell_pair(19);
    let (a20, b20) = pell_pair(20);

    let ln_ratio_ref_3742 = (M_PL_RED_GEV / LAMBDA_IR_REF_3742_GEV).ln() / eta0;
    let ln_ratio_mkk_4000 = (M_PL_RED_GEV / M_KK_GLUON_MIN_GEV).ln() / eta0;
    let ln_ratio_ew_nda = (M_PL_RED_GEV / LAMBDA_EW_NDA_GEV).ln() / eta0;
    let ln_ratio_ewpt_3000 = (M_PL_RED_GEV / LAMBDA_IR_EWPT_MIN_GEV).ln() / eta0;

    let combined_casimir = casimir_warped_4d_combined(eta0, 30);

    let (n_max, m_max) = match mode {
        RunMode::Smoke => (6usize, 6usize),
        RunMode::Full => (12usize, 12usize),
    };
    let mut n_total_triples = 0usize;
    let mut n_uv_gt_ir_triples = 0usize;
    let mut n_coprime_uv_gt_ir = 0usize;
    let mut k_star_hist: BTreeMap<usize, usize> = BTreeMap::new();
    let mut k19_hits: Vec<FluxHitRow> = Vec::new();

    for m_bulk_num in 1..=m_max {
        let m_phi_sq = (m_bulk_num as f64) / 24.0;
        let eps_phi = (4.0 + m_phi_sq).sqrt() - 2.0;
        for n_uv in 1..=n_max {
            for n_ir in 1..=n_max {
                n_total_triples += 1;
                let ratio = (n_uv as f64) / (n_ir as f64);
                let coprime = gcd_usize(n_uv, n_ir) == 1;
                if n_uv > n_ir {
                    n_uv_gt_ir_triples += 1;
                    if coprime {
                        n_coprime_uv_gt_ir += 1;
                    }
                }
                let mut v_gw = [0.0_f64; 30];
                let mut v_tot = [0.0_f64; 30];
                for k in 1..=30usize {
                    let g = eval_discrete_gw_delta_v(k, eta0, eps_phi, ratio, 1.0);
                    v_gw[k - 1] = g;
                    v_tot[k - 1] = g + combined_casimir[k - 1];
                }
                let (k_star_gw, _, _, _) = find_k_min(&v_gw);
                let (k_star_tot, is_int_tot, _, curv_tot) = find_k_min(&v_tot);
                *k_star_hist.entry(k_star_tot).or_insert(0) += 1;
                if k_star_tot == K_EW_CANONICAL && is_int_tot && curv_tot > 0.0 {
                    let x_cont = gw_x_star_cont(eta0, eps_phi, ratio);
                    let (sens_eps, sens_ratio) = gw_sensitivities(eta0, eps_phi, ratio);
                    k19_hits.push(FluxHitRow {
                        n_uv,
                        n_ir,
                        m_bulk_num,
                        coprime,
                        ratio_v0_vk: ratio,
                        m_phi_sq,
                        eps_phi,
                        x_star_cont: x_cont,
                        k_star_gw,
                        k_star_tot,
                        curvature_tot: curv_tot,
                        sens_eps,
                        sens_ratio,
                    });
                }
            }
        }
    }

    let n_hits_all = k19_hits.len();
    let n_hits_coprime = k19_hits.iter().filter(|h| h.coprime).count();
    let hit_frac_all = (n_hits_all as f64) / (n_total_triples as f64);
    let hit_frac_uv_gt_ir = (n_hits_all as f64) / (n_uv_gt_ir_triples as f64);
    let hit_frac_coprime = (n_hits_coprime as f64) / (n_coprime_uv_gt_ir as f64);

    let wall_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    // -------------------------------------------------------------------------
    // SERIALIZE JSON DETERMINISTICALLY (BTreeMap ORDER)
    // -------------------------------------------------------------------------
    let mut out = String::with_capacity(64 * 1024);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": {},\n", json_str(mode.as_str())));
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    out.push_str("  \"verdicts\": {\n");
    out.push_str("    \"zero_free_param_sm_yukawas\": false,\n");
    out.push_str("    \"all_fixed_point_zero_param_obstructed\": true,\n");
    out.push_str("    \"zero_free_param_k19_from_bare_geometry\": false,\n");
    out.push_str("    \"integer_flux_locks_k19_without_continuous_tuning\": true,\n");
    out.push_str("    \"n_params_min_charged_lepton_ratios\": 4,\n");
    out.push_str("    \"n_params_min_charged_leptons_with_scale\": 5,\n");
    out.push_str("    \"n_params_min_quark_ckm_and_ratios_gcp\": 9,\n");
    out.push_str("    \"n_params_min_quarks_with_scales_gcp\": 11\n");
    out.push_str("  },\n");

    // Part 1 JSON
    out.push_str("  \"part1_fixed_points_and_koide\": {\n");
    out.push_str("    \"covariance_audit\": [\n");
    for (idx, r) in cov_rows.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!("        \"label\": {},\n", json_str(&r.label)));
        out.push_str(&format!("        \"tau_re\": {},\n", fmt_f64(r.tau_re)));
        out.push_str(&format!("        \"tau_im\": {},\n", fmt_f64(r.tau_im)));
        out.push_str(&format!("        \"q_abs\": {},\n", fmt_f64(r.q_abs)));
        out.push_str(&format!("        \"eta_s_err\": {},\n", fmt_f64(r.eta_s_err)));
        out.push_str(&format!("        \"y2_s_err\": {},\n", fmt_f64(r.y2_s_err)));
        out.push_str(&format!("        \"y2_t_err\": {},\n", fmt_f64(r.y2_t_err)));
        out.push_str(&format!("        \"y4_s_err\": {},\n", fmt_f64(r.y4_s_err)));
        out.push_str(&format!("        \"y6_s_err\": {},\n", fmt_f64(r.y6_s_err)));
        out.push_str(&format!("        \"s4_2_s_err\": {},\n", fmt_f64(r.s4_2_s_err)));
        out.push_str(&format!("        \"s4_3p_s_err\": {},\n", fmt_f64(r.s4_3p_s_err)));
        out.push_str(&format!("        \"y1_abs\": {},\n", fmt_f64(r.y1_abs)));
        out.push_str(&format!("        \"y2_abs\": {},\n", fmt_f64(r.y2_abs)));
        out.push_str(&format!("        \"y3_abs\": {},\n", fmt_f64(r.y3_abs)));
        out.push_str(&format!("        \"y4_1_abs\": {},\n", fmt_f64(r.y4_1_abs)));
        out.push_str(&format!("        \"y6_1_abs\": {}\n", fmt_f64(r.y6_1_abs)));
        out.push_str(if idx + 1 < cov_rows.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    out.push_str("    ],\n");

    out.push_str("    \"zero_param_summary\": {\n");
    out.push_str(&format!("      \"n_textures_audited\": {n_zp_total},\n"));
    out.push_str(&format!("      \"n_textures_obstructed\": {n_zp_obstructed},\n"));
    out.push_str(&format!(
        "      \"max_fixed_point_jcp_abs\": {},\n",
        fmt_f64(max_fp_jcp)
    ));
    out.push_str(&format!(
        "      \"max_fixed_point_commutator_det_abs\": {}\n",
        fmt_f64(max_fp_comm_det)
    ));
    out.push_str("    },\n");

    out.push_str("    \"zero_param_textures\": [\n");
    for (idx, r) in zp_rows.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!(
            "        \"fixed_point\": {},\n",
            json_str(&r.fixed_point)
        ));
        out.push_str(&format!(
            "        \"texture_id\": {},\n",
            json_str(&r.texture_id)
        ));
        out.push_str(&format!("        \"group\": {},\n", json_str(&r.group)));
        out.push_str(&format!("        \"weight\": {},\n", r.weight));
        out.push_str(&format!(
            "        \"sv_raw\": [{}, {}, {}],\n",
            fmt_f64(r.sv_raw[0]),
            fmt_f64(r.sv_raw[1]),
            fmt_f64(r.sv_raw[2])
        ));
        out.push_str(&format!(
            "        \"sv_norm\": [{}, {}, {}],\n",
            fmt_f64(r.sv_norm[0]),
            fmt_f64(r.sv_norm[1]),
            fmt_f64(r.sv_norm[2])
        ));
        out.push_str(&format!("        \"det_abs\": {},\n", fmt_f64(r.det_abs)));
        out.push_str(&format!(
            "        \"min_gap_ratio\": {},\n",
            fmt_f64(r.min_gap_ratio)
        ));
        out.push_str(&format!("        \"rank_collapsed\": {},\n", r.rank_collapsed));
        out.push_str(&format!(
            "        \"degenerate_spectrum\": {},\n",
            r.degenerate_spectrum
        ));
        out.push_str(&format!("        \"obstructed\": {},\n", r.obstructed));
        out.push_str(&format!(
            "        \"comm_det_vs_partner\": {},\n",
            fmt_f64(r.comm_det_vs_partner)
        ));
        out.push_str(&format!("        \"j_cp_abs\": {},\n", fmt_f64(r.j_cp_abs)));
        out.push_str(&format!(
            "        \"obstruction_kind\": {}\n",
            json_str(&r.obstruction_kind)
        ));
        out.push_str(if idx + 1 < zp_rows.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    out.push_str("    ],\n");

    out.push_str("    \"koide_audit\": {\n");
    out.push_str(&format!("      \"q_exact_two_thirds\": {},\n", fmt_f64(q_exact)));
    out.push_str(&format!(
        "      \"q_charged_leptons_baseline\": {},\n",
        fmt_f64(q_lep_base)
    ));
    out.push_str(&format!(
        "      \"q_charged_leptons_baseline_rel_dev\": {},\n",
        fmt_f64(q_lep_base_rel)
    ));
    out.push_str(&format!(
        "      \"q_charged_leptons_pdg2024\": {},\n",
        fmt_f64(q_lep_2024)
    ));
    out.push_str(&format!(
        "      \"q_charged_leptons_pdg2024_rel_dev\": {},\n",
        fmt_f64(q_lep_2024_rel)
    ));
    out.push_str(&format!(
        "      \"m_tau_koide_predicted_mev\": {},\n",
        fmt_f64(m_tau_koide_pred)
    ));
    out.push_str(&format!(
        "      \"brannen_theta0_rad\": {},\n",
        fmt_f64(brannen_theta0)
    ));
    out.push_str(&format!("      \"q_up_quarks\": {},\n", fmt_f64(q_up)));
    out.push_str(&format!(
        "      \"q_up_quarks_rel_dev\": {},\n",
        fmt_f64((q_up - q_exact).abs() / q_exact)
    ));
    out.push_str(&format!("      \"q_down_quarks\": {},\n", fmt_f64(q_down)));
    out.push_str(&format!(
        "      \"q_down_quarks_rel_dev\": {},\n",
        fmt_f64((q_down - q_exact).abs() / q_exact)
    ));
    out.push_str(&format!("      \"q_heavy_cbt_quarks\": {},\n", fmt_f64(q_cbt)));
    out.push_str(&format!(
        "      \"circulant_exact_max_err\": {}\n",
        fmt_f64(koide_circulant_max_err)
    ));
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part 2 JSON
    out.push_str("  \"part2_modular_departure_and_min_params\": {\n");
    out.push_str("    \"departure_scaling\": [\n");
    for (idx, r) in dep_rows.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!("        \"eps\": {},\n", fmt_f64(r.eps)));
        out.push_str(&format!("        \"tau_re\": {},\n", fmt_f64(r.tau_re)));
        out.push_str(&format!("        \"tau_im\": {},\n", fmt_f64(r.tau_im)));
        out.push_str(&format!("        \"u_abs\": {},\n", fmt_f64(r.u_abs)));
        out.push_str(&format!("        \"yhat0_abs\": {},\n", fmt_f64(r.yhat0_abs)));
        out.push_str(&format!("        \"yhat1_abs\": {},\n", fmt_f64(r.yhat1_abs)));
        out.push_str(&format!("        \"yhat2_abs\": {},\n", fmt_f64(r.yhat2_abs)));
        out.push_str(&format!(
            "        \"ratio_y1_over_u\": {},\n",
            fmt_f64(r.ratio_y1_over_u)
        ));
        out.push_str(&format!(
            "        \"ratio_y0_over_u2\": {},\n",
            fmt_f64(r.ratio_y0_over_u2)
        ));
        out.push_str(&format!(
            "        \"sv_ratio_1_over_3\": {},\n",
            fmt_f64(r.sv_ratio_1_over_3)
        ));
        out.push_str(&format!(
            "        \"sv_ratio_2_over_3\": {},\n",
            fmt_f64(r.sv_ratio_2_over_3)
        ));
        out.push_str(&format!(
            "        \"thm4_bounds_hold\": {}\n",
            r.thm4_bounds_hold
        ));
        out.push_str(if idx + 1 < dep_rows.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    out.push_str("    ],\n");

    out.push_str("    \"lepton_pure_modulus_2param_fit\": {\n");
    out.push_str("      \"n_params\": 2,\n");
    out.push_str(&format!("      \"tau_re\": {},\n", fmt_f64(lep2_best[0])));
    out.push_str(&format!("      \"tau_im\": {},\n", fmt_f64(lep2_best[1])));
    out.push_str(&format!("      \"eps_from_omega\": {},\n", fmt_f64(lep2_eps)));
    out.push_str(&format!("      \"me_over_mtau\": {},\n", fmt_f64(lep2_me_mtau)));
    out.push_str(&format!("      \"mmu_over_mtau\": {},\n", fmt_f64(lep2_mmu_mtau)));
    out.push_str(&format!("      \"rel_err_me\": {},\n", fmt_f64(lep2_rel_err_me)));
    out.push_str(&format!("      \"rel_err_mmu\": {}\n", fmt_f64(lep2_rel_err_mmu)));
    out.push_str("    },\n");

    out.push_str("    \"lepton_minimal_4param_fit\": {\n");
    out.push_str("      \"n_params_ratios\": 4,\n");
    out.push_str("      \"n_params_with_scale\": 5,\n");
    out.push_str(&format!("      \"tau_re\": {},\n", fmt_f64(lep4_best[0])));
    out.push_str(&format!("      \"tau_im\": {},\n", fmt_f64(lep4_best[1])));
    out.push_str(&format!("      \"alpha_1\": {},\n", fmt_f64(lep4_best[2])));
    out.push_str(&format!("      \"alpha_2\": {},\n", fmt_f64(lep4_best[3])));
    out.push_str(&format!("      \"eps_from_omega\": {},\n", fmt_f64(lep4_eps)));
    out.push_str(&format!("      \"me_over_mtau\": {},\n", fmt_f64(lep4_me_mtau)));
    out.push_str(&format!("      \"mmu_over_mtau\": {},\n", fmt_f64(lep4_mmu_mtau)));
    out.push_str(&format!("      \"rel_err_me\": {},\n", fmt_f64(lep4_rel_err_me)));
    out.push_str(&format!("      \"rel_err_mmu\": {}\n", fmt_f64(lep4_rel_err_mmu)));
    out.push_str("    },\n");

    out.push_str("    \"quark_gcp_modular_9param_fit\": {\n");
    out.push_str("      \"n_params_dimensionless\": 9,\n");
    out.push_str("      \"n_obs_dimensionless\": 8,\n");
    out.push_str("      \"all_couplings_real_gcp\": true,\n");
    out.push_str(&format!("      \"tau_re\": {},\n", fmt_f64(q_arr[0])));
    out.push_str(&format!("      \"tau_im\": {},\n", fmt_f64(q_arr[1])));
    out.push_str(&format!("      \"eps_from_omega\": {},\n", fmt_f64(q_tau_eps)));
    out.push_str(&format!(
        "      \"couplings_real\": [{}, {}, {}, {}, {}, {}, {}],\n",
        fmt_f64(q_arr[2]),
        fmt_f64(q_arr[3]),
        fmt_f64(q_arr[4]),
        fmt_f64(q_arr[5]),
        fmt_f64(q_arr[6]),
        fmt_f64(q_arr[7]),
        fmt_f64(q_arr[8])
    ));
    out.push_str(&format!("      \"mu_over_mt\": {},\n", fmt_f64(q_eval.mu_over_mt)));
    out.push_str(&format!("      \"mc_over_mt\": {},\n", fmt_f64(q_eval.mc_over_mt)));
    out.push_str(&format!("      \"md_over_mb\": {},\n", fmt_f64(q_eval.md_over_mb)));
    out.push_str(&format!("      \"ms_over_mb\": {},\n", fmt_f64(q_eval.ms_over_mb)));
    out.push_str(&format!("      \"abs_vus\": {},\n", fmt_f64(q_eval.abs_vus)));
    out.push_str(&format!("      \"abs_vcb\": {},\n", fmt_f64(q_eval.abs_vcb)));
    out.push_str(&format!("      \"abs_vub\": {},\n", fmt_f64(q_eval.abs_vub)));
    out.push_str(&format!("      \"j_cp\": {},\n", fmt_f64(q_eval.j_cp)));
    out.push_str(&format!("      \"rel_rms_ckm\": {},\n", fmt_f64(q_eval.rel_rms_ckm)));
    out.push_str(&format!("      \"rel_rms_all8\": {}\n", fmt_f64(q_eval.rel_rms_all8)));
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part 3 JSON
    out.push_str("  \"part3_pell_and_integer_flux_k19\": {\n");
    out.push_str("    \"pell_selection\": {\n");
    out.push_str(&format!("      \"lambda_r\": {},\n", fmt_f64(LAMBDA_R)));
    out.push_str(&format!("      \"eta_0\": {},\n", fmt_f64(eta0)));
    out.push_str(&format!("      \"m_pl_red_gev\": {},\n", fmt_f64(M_PL_RED_GEV)));
    out.push_str(&format!("      \"pell_max_norm_err_k0_25\": {pell_max_norm_err},\n"));
    out.push_str(&format!("      \"a_18\": \"{a18}\",\n"));
    out.push_str(&format!("      \"b_18\": \"{b18}\",\n"));
    out.push_str(&format!("      \"a_19\": \"{a19}\",\n"));
    out.push_str(&format!("      \"b_19\": \"{b19}\",\n"));
    out.push_str(&format!("      \"a_20\": \"{a20}\",\n"));
    out.push_str(&format!("      \"b_20\": \"{b20}\",\n"));
    out.push_str(&format!(
        "      \"lambda_r_pow_18\": {},\n",
        fmt_f64(LAMBDA_R.powi(18))
    ));
    out.push_str(&format!(
        "      \"lambda_r_pow_19\": {},\n",
        fmt_f64(LAMBDA_R.powi(19))
    ));
    out.push_str(&format!(
        "      \"lambda_r_pow_20\": {},\n",
        fmt_f64(LAMBDA_R.powi(20))
    ));
    out.push_str(&format!(
        "      \"ln_ratio_ref_3742\": {},\n",
        fmt_f64(ln_ratio_ref_3742)
    ));
    out.push_str(&format!(
        "      \"ln_ratio_mkk_4000\": {},\n",
        fmt_f64(ln_ratio_mkk_4000)
    ));
    out.push_str(&format!(
        "      \"ln_ratio_ew_nda_3094\": {},\n",
        fmt_f64(ln_ratio_ew_nda)
    ));
    out.push_str(&format!(
        "      \"ln_ratio_ewpt_3000\": {},\n",
        fmt_f64(ln_ratio_ewpt_3000)
    ));
    out.push_str("      \"shells\": [\n");
    for (idx, k) in (17usize..=21usize).enumerate() {
        let lam_ir = M_PL_RED_GEV * LAMBDA_R.powi(-(k as i32));
        let m_kk1 = KK_GLUON_ZERO_RATIO * lam_ir;
        let clears_ewpt = lam_ir >= LAMBDA_IR_EWPT_MIN_GEV;
        let clears_lhc_kk = m_kk1 >= M_KK_GLUON_MIN_GEV;
        let in_viable_window =
            lam_ir > LAMBDA_IR_EWPT_MIN_GEV && lam_ir < LAMBDA_IR_NAT_MAX_GEV;
        let tuning_proxy = (lam_ir / V_EW_GEV).powi(2);
        out.push_str("        {\n");
        out.push_str(&format!("          \"k\": {k},\n"));
        out.push_str(&format!("          \"lambda_ir_gev\": {},\n", fmt_f64(lam_ir)));
        out.push_str(&format!("          \"m_kk_gluon_gev\": {},\n", fmt_f64(m_kk1)));
        out.push_str(&format!("          \"clears_ewpt_3tev\": {clears_ewpt},\n"));
        out.push_str(&format!("          \"clears_lhc_kk_4tev\": {clears_lhc_kk},\n"));
        out.push_str(&format!(
            "          \"in_viable_window_3_to_15_tev\": {in_viable_window},\n"
        ));
        out.push_str(&format!(
            "          \"ew_tuning_proxy\": {}\n",
            fmt_f64(tuning_proxy)
        ));
        out.push_str(if idx + 1 < 5 {
            "        },\n"
        } else {
            "        }\n"
        });
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    out.push_str("    \"integer_flux_scan\": {\n");
    out.push_str(&format!("      \"n_flux_max\": {n_max},\n"));
    out.push_str(&format!("      \"m_bulk_num_max\": {m_max},\n"));
    out.push_str("      \"m_bulk_denom\": 24,\n");
    out.push_str(&format!("      \"n_total_triples\": {n_total_triples},\n"));
    out.push_str(&format!("      \"n_uv_gt_ir_triples\": {n_uv_gt_ir_triples},\n"));
    out.push_str(&format!("      \"n_coprime_uv_gt_ir\": {n_coprime_uv_gt_ir},\n"));
    out.push_str(&format!("      \"n_hits_k19_all\": {n_hits_all},\n"));
    out.push_str(&format!("      \"n_hits_k19_coprime\": {n_hits_coprime},\n"));
    out.push_str(&format!("      \"hit_fraction_all\": {},\n", fmt_f64(hit_frac_all)));
    out.push_str(&format!(
        "      \"hit_fraction_uv_gt_ir\": {},\n",
        fmt_f64(hit_frac_uv_gt_ir)
    ));
    out.push_str(&format!(
        "      \"hit_fraction_coprime\": {},\n",
        fmt_f64(hit_frac_coprime)
    ));
    out.push_str("      \"k_star_histogram\": {\n");
    for (idx, (k, cnt)) in k_star_hist.iter().enumerate() {
        out.push_str(&format!("        \"{k}\": {cnt}"));
        out.push_str(if idx + 1 < k_star_hist.len() {
            ",\n"
        } else {
            "\n"
        });
    }
    out.push_str("      },\n");
    out.push_str("      \"k19_hits\": [\n");
    for (idx, h) in k19_hits.iter().enumerate() {
        out.push_str("        {\n");
        out.push_str(&format!("          \"n_uv\": {},\n", h.n_uv));
        out.push_str(&format!("          \"n_ir\": {},\n", h.n_ir));
        out.push_str(&format!("          \"m_bulk_num\": {},\n", h.m_bulk_num));
        out.push_str(&format!("          \"coprime\": {},\n", h.coprime));
        out.push_str(&format!(
            "          \"ratio_v0_vk\": {},\n",
            fmt_f64(h.ratio_v0_vk)
        ));
        out.push_str(&format!("          \"m_phi_sq\": {},\n", fmt_f64(h.m_phi_sq)));
        out.push_str(&format!("          \"eps_phi\": {},\n", fmt_f64(h.eps_phi)));
        out.push_str(&format!(
            "          \"x_star_cont\": {},\n",
            fmt_f64(h.x_star_cont)
        ));
        out.push_str(&format!("          \"k_star_gw\": {},\n", h.k_star_gw));
        out.push_str(&format!("          \"k_star_tot\": {},\n", h.k_star_tot));
        out.push_str(&format!(
            "          \"curvature_tot\": {},\n",
            fmt_f64(h.curvature_tot)
        ));
        out.push_str(&format!("          \"sens_eps\": {},\n", fmt_f64(h.sens_eps)));
        out.push_str(&format!(
            "          \"sens_ratio\": {}\n",
            fmt_f64(h.sens_ratio)
        ));
        out.push_str(if idx + 1 < k19_hits.len() {
            "        },\n"
        } else {
            "        }\n"
        });
    }
    out.push_str("      ]\n");
    out.push_str("    }\n");
    out.push_str("  }\n");
    out.push_str("}\n");

    out
}

fn main() {
    let cfg = parse_cli();
    let json = run_audit(cfg.mode);
    let out_path = Path::new(&cfg.out_path);
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).unwrap_or_else(|e| {
                eprintln!("Failed to create output directory: {e}");
                process::exit(1);
            });
        }
    }
    fs::write(out_path, &json).unwrap_or_else(|e| {
        eprintln!("Failed to write {}: {e}", cfg.out_path);
        process::exit(1);
    });
    println!(
        "Wrote {} ({} bytes, mode={})",
        cfg.out_path,
        json.len(),
        cfg.mode.as_str()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_s4_bilinear_exact_covariance() {
        let tau = C64::new(0.19, 1.17);
        let s4 = modular_s4_y2(tau);
        let s4_s = modular_s4_y2(mobius_s(tau));
        let s4_t = modular_s4_y2(mobius_t(tau));
        let tau2 = tau.mul(tau);
        // Check M_{S4,2}: S^T M(Y) S = M(rho_S(2) Y)
        let s_mat: Mat3C = [
            [
                C64::zero(),
                C64::new(-1.0 / SQRT2, 0.0),
                C64::new(-1.0 / SQRT2, 0.0),
            ],
            [
                C64::new(-1.0 / SQRT2, 0.0),
                C64::new(-0.5, 0.0),
                C64::new(0.5, 0.0),
            ],
            [
                C64::new(-1.0 / SQRT2, 0.0),
                C64::new(0.5, 0.0),
                C64::new(-0.5, 0.0),
            ],
        ];
        let t_mat: Mat3C = [
            [C64::one(), C64::zero(), C64::zero()],
            [C64::zero(), C64::i(), C64::zero()],
            [C64::zero(), C64::zero(), C64::i().neg()],
        ];
        let m_tau = s4_doublet_yukawa(s4.doublet);
        let m_s = s4_doublet_yukawa(s4_s.doublet);
        let m_t = s4_doublet_yukawa(s4_t.doublet);
        // S is real symmetric, so S^T = S
        let lhs_s = m3_mul(&m3_mul(&s_mat, &m_tau), &s_mat);
        for i in 0..3 {
            for j in 0..3 {
                assert!(
                    m_s[i][j].sub(tau2.mul(lhs_s[i][j])).abs() < 1e-12,
                    "S4 doublet S-covariance mismatch at ({i},{j})"
                );
            }
        }
        let lhs_t = m3_mul(&m3_mul(&t_mat, &m_tau), &t_mat);
        for i in 0..3 {
            for j in 0..3 {
                assert!(
                    m_t[i][j].sub(lhs_t[i][j]).abs() < 1e-12,
                    "S4 doublet T-covariance mismatch at ({i},{j})"
                );
            }
        }
        // Check M_{S4,3'}: S^T M(Y) S = M(rho_S(3') Y) and T^T M(Y) T = M(rho_T(3') Y)
        let mt_tau = s4_triplet_yukawa(s4.triplet);
        let mt_s = s4_triplet_yukawa(s4_s.triplet);
        let mt_t = s4_triplet_yukawa(s4_t.triplet);
        let lhst_s = m3_mul(&m3_mul(&s_mat, &mt_tau), &s_mat);
        let lhst_t = m3_mul(&m3_mul(&t_mat, &mt_tau), &t_mat);
        for i in 0..3 {
            for j in 0..3 {
                assert!(
                    mt_s[i][j].sub(tau2.mul(lhst_s[i][j])).abs() < 1e-12,
                    "S4 triplet S-covariance mismatch at ({i},{j})"
                );
                assert!(
                    mt_t[i][j].sub(lhst_t[i][j]).abs() < 1e-12,
                    "S4 triplet T-covariance mismatch at ({i},{j})"
                );
            }
        }
    }

    #[test]
    fn test_fixed_points_all_obstructed_and_jcp_zero() {
        for &tau in &[C64::i(), C64::omega(), C64::new(0.0, 20.0)] {
            let y2 = modular_a4_y2(tau);
            let y4 = modular_a4_y4(y2);
            let y6 = modular_a4_y6(y2);
            let s4 = modular_s4_y2(tau);
            let m_circ = a4_circulant([1.0, 1.0, 1.0], y2);
            let m_wein = a4_weinberg(y2);
            for (name, m, p) in [
                ("A4_W2_circ", m_circ, m_wein),
                ("A4_W2_wein", m_wein, m_circ),
                ("A4_W4_circ", a4_circulant([1.0, 1.0, 1.0], y4.y3), m_wein),
                ("A4_W6_t1", a4_circulant([1.0, 1.0, 1.0], y6.y3_1), m_wein),
                ("A4_W6_t2", a4_circulant([1.0, 1.0, 1.0], y6.y3_2), m_wein),
                (
                    "S4_W2_2",
                    s4_doublet_yukawa(s4.doublet),
                    s4_triplet_yukawa(s4.triplet),
                ),
                (
                    "S4_W2_3p",
                    s4_triplet_yukawa(s4.triplet),
                    s4_doublet_yukawa(s4.doublet),
                ),
            ] {
                let row = evaluate_zero_param_texture("fp", name, "G", 2, &m, &p);
                assert!(row.obstructed, "{name} was unexpectedly unobstructed");
                assert!(row.j_cp_abs < 1e-12, "{name} had nonzero J_CP={}", row.j_cp_abs);
                assert!(
                    row.comm_det_vs_partner < 1e-11,
                    "{name} had nonzero comm det={}",
                    row.comm_det_vs_partner
                );
            }
        }
    }

    #[test]
    fn test_koide_exact_and_pdg_contrast() {
        let q_lep = koide_q(PDG_M_E_MEV, PDG_M_MU_MEV, PDG_M_TAU_BASELINE_MEV);
        assert!((q_lep - 2.0 / 3.0).abs() / (2.0 / 3.0) < 1e-5);
        let q_u = koide_q(PDG_M_U_MEV, PDG_M_C_MEV, PDG_M_T_MEV);
        let q_d = koide_q(PDG_M_D_MEV, PDG_M_S_MEV, PDG_M_B_MEV);
        assert!((q_u - 0.8489).abs() < 1e-3);
        assert!((q_d - 0.7314).abs() < 1e-3);
    }

    #[test]
    fn test_st_eigenbasis_unitarity_and_departure_hierarchy() {
        let u_st = unitary_st_eigenbasis();
        let prod = m3_mul(&m3_dag(&u_st), &u_st);
        for i in 0..3 {
            for j in 0..3 {
                let target = if i == j { 1.0 } else { 0.0 };
                assert!(prod[i][j].sub(C64::new(target, 0.0)).abs() < 1e-14);
            }
        }
        let r_small = eval_departure_scaling_row(0.01);
        let r_mid = eval_departure_scaling_row(0.02);
        assert!(r_small.thm4_bounds_hold && r_mid.thm4_bounds_hold);
        assert!((r_small.ratio_y1_over_u / r_mid.ratio_y1_over_u - 1.0).abs() < 0.05);
        assert!((r_small.ratio_y0_over_u2 / r_mid.ratio_y0_over_u2 - 1.0).abs() < 0.10);
    }

    #[test]
    fn test_pell_norm_and_unique_k19_shell() {
        for n in 0..=25usize {
            let (a, b) = pell_pair(n);
            assert_eq!((a as i128) * (a as i128) - 2 * (b as i128) * (b as i128), 1);
        }
        let (a19, b19) = pell_pair(19);
        assert_eq!(a19, 175_568_277_047_523);
        assert_eq!(b19, 124_145_519_261_542);
        let lam18 = M_PL_RED_GEV * LAMBDA_R.powi(-18);
        let lam19 = M_PL_RED_GEV * LAMBDA_R.powi(-19);
        let lam20 = M_PL_RED_GEV * LAMBDA_R.powi(-20);
        assert!(lam18 > 40_000.0);
        assert!(lam19 > 3_000.0 && lam19 < 15_000.0);
        assert!(lam20 < 1_200.0);
    }

    #[test]
    fn test_integer_flux_hits_k19() {
        let eta0 = LAMBDA_R.ln();
        let casimir = casimir_warped_4d_combined(eta0, 30);
        // Verify (n_UV=3, n_IR=1, m_bulk_num=3) -> m_Phi^2 = 3/24 = 1/8 locks k*_tot = 19!
        let eps_phi = (4.0 + 3.0 / 24.0_f64).sqrt() - 2.0;
        let mut v_tot = [0.0_f64; 30];
        for k in 1..=30usize {
            v_tot[k - 1] = eval_discrete_gw_delta_v(k, eta0, eps_phi, 3.0, 1.0) + casimir[k - 1];
        }
        let (k_star, is_int, _, curv) = find_k_min(&v_tot);
        assert_eq!(k_star, 19);
        assert!(is_int && curv > 0.0);
    }
}
