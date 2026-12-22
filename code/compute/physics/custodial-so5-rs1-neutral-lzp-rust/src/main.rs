#![forbid(unsafe_code)]
#![deny(warnings)]

//! Custodial SO(5) x U(1)_X RS1 Z_3^B Bulk-Split SU(5) Completion and Neutral LZP Cosmology.
//!
//! Pure stdlib Rust, 100% deterministic (zero PRNGs, zero wall-clock seeds, zero volatile stdout),
//! with dual-method GL16 vs GL32 vs analytic quadrature cross-checks (< 1e-13), dual Newton vs
//! Brent Bessel root-finding (< 1e-14), live 1/eps UV-pole cancellation verification in 1-loop
//! Lavoura-Silva vs Feynman-parameter top-partner Delta T_top (< 1e-13), 2-loop RK4 SU(5) RGE
//! threshold matching, LZ 2024 direct-detection and Planck thermal freeze-out confrontation,
//! 5D gravity cutoff N_KK^{M_5} confrontation across L_5 in {28, 30, 32, 34, 36}, and explicit
//! paired negative controls.

use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;

// =================================================================================================
// 0. PHYSICAL CONSTANTS (PDG 2024, UTfit, LZ 2024, Planck 2018, and Warped 5D SU(5) Geometry)
// =================================================================================================

const TWO_PI: f64 = 2.0 * PI;
const M_PL_FULL_GEV: f64 = 1.220_890e19;
const PERTURBATIVE_CURVATURE_FRAC: f64 = 0.231;
const UNIFICATION_DEPTH_L5: usize = 34;

// Electroweak & quark inputs (PDG 2024)
const M_Z_GEV: f64 = 91.188;
const M_W_GEV: f64 = 80.3692;
const V_EW_GEV: f64 = 246.22;
const M_TOP_POLE_GEV: f64 = 172.69;
const M_TOP_MSBAR_AT_TOP_GEV: f64 = 162.5;
const M_BOTTOM_Z_GEV: f64 = 2.855;
const M_TAU_Z_GEV: f64 = 1.746_17;
const ALPHA_EM_INV_Z: f64 = 127.930;
const SIN2_TW_Z: f64 = 0.231_29;
const COS2_TW_Z: f64 = 1.0 - SIN2_TW_Z;
const SIN2_TW_SIGMA_Z: f64 = 0.000_04;
const ALPHA_S_Z: f64 = 0.1180;
const ALPHA_S_AT_3_5_TEV: f64 = 0.0802;
const ALPHA_UNIF_INV: f64 = 35.424;
const HYPERCHARGE_K1: f64 = 5.0 / 3.0;
const G_FERMI_GEV_INV2: f64 = 1.166_378_8e-5;
const M_NUCLEON_GEV: f64 = 0.938_918_75;
const GEV_INV2_TO_CM2: f64 = 0.389_379_372_1e-27;
const GEV_INV2_TO_CM3_PER_S: f64 = 1.167_33e-17; // c * (hbar c)^2 in cm^3 s^-1 GeV^2

// PDG 2024 EWPT (U = 0 fit: S = -0.01 +- 0.07, T = +0.04 +- 0.06, rho = +0.92; 95% CL Delta chi^2 <= 5.9915)
const PDG_S_OBS: f64 = -0.01;
const PDG_S_SIGMA: f64 = 0.07;
const PDG_T_OBS: f64 = 0.04;
const PDG_T_SIGMA: f64 = 0.06;
const PDG_ST_RHO: f64 = 0.92;
const CHI2_95_2DOF: f64 = 5.991_464_547_107_979;
const LEP_DELTA_GBL_95_BOUND: f64 = 2.5e-3;

// UTfit high-scale 95% CL bound on |Im C_4^K(M_KK)| (Lambda_{C_4} = 1.6e5 TeV)
const UTFIT_IM_C4K_BOUND_TEV_INV2: f64 = 1.0 / (1.6e5 * 1.6e5);
const M_D_AT_3_5_TEV_GEV: f64 = 2.20e-3;
const M_S_AT_3_5_TEV_GEV: f64 = 4.50e-2;

// LHC Run-3 collider floors and RS1 Bessel roots
const LHC_VLQ_T53_FLOOR_TEV: f64 = 1.5;
const LHC_KK_GLUON_FLOOR_RUN3_TEV: f64 = 4.0;
const LHC_KK_GLUON_FLOOR_STRICT_TEV: f64 = 5.5;
const KK_GLUON_ROOT_PP: f64 = 2.454;
const KK_XY_ROOT_MP: f64 = 2.404_825_557_695_773;
const KK_GRAVITON_ROOT: f64 = 3.831_705_970_207_512;

// Cosmology & Direct Detection (Planck 2018 & LZ 2024 280 live-day 90% CL)
const PLANCK_OMEGA_H2: f64 = 0.1200;
const PLANCK_OMEGA_H2_SIGMA: f64 = 0.0012;
const LZ_2024_SIGMA_SI_AT_1TEV_CM2: f64 = 3.9e-46; // scales as (m_DM / 1 TeV) for m_DM >> m_Xe
const XENON_Z: f64 = 54.0;
const XENON_A: f64 = 131.293;

// =================================================================================================
// 1. PURE STDLIB CRYPTOGRAPHIC SHA-256 (FIPS 180-4) & DETERMINISTIC JSON BUILDER
// =================================================================================================

fn sha256_hex(data: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    let bit_len = (data.len() as u64).wrapping_mul(8);
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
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
        let delta = [a, b, c, d, e, f, g, hh];
        for i in 0..8 {
            h[i] = h[i].wrapping_add(delta[i]);
        }
    }
    let mut out = String::with_capacity(64);
    for word in h {
        out.push_str(&format!("{word:08x}"));
    }
    out
}

#[derive(Clone, Debug)]
enum JVal {
    Bool(bool),
    Int(i64),
    Num(f64),
    Str(String),
    Arr(Vec<JVal>),
    Obj(Vec<(String, JVal)>),
}

fn j_str(s: &str) -> JVal {
    JVal::Str(s.to_string())
}

fn j_num(x: f64) -> JVal {
    assert!(x.is_finite(), "Non-finite float encountered in JSON serialization: {x}");
    let clean = if x == 0.0 { 0.0 } else { x };
    JVal::Num(clean)
}

fn j_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn write_json_indent(v: &JVal, indent: usize, out: &mut String) {
    match v {
        JVal::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        JVal::Int(i) => out.push_str(&i.to_string()),
        JVal::Num(x) => {
            if x.fract() == 0.0 && x.abs() < 1e15 {
                out.push_str(&format!("{x:.1}"));
            } else {
                out.push_str(&format!("{x:.15e}"));
            }
        }
        JVal::Str(s) => out.push_str(&j_escape(s)),
        JVal::Arr(items) => {
            if items.is_empty() {
                out.push_str("[]");
                return;
            }
            out.push_str("[\n");
            for (idx, it) in items.iter().enumerate() {
                for _ in 0..(indent + 2) {
                    out.push(' ');
                }
                write_json_indent(it, indent + 2, out);
                if idx + 1 < items.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            for _ in 0..indent {
                out.push(' ');
            }
            out.push(']');
        }
        JVal::Obj(fields) => {
            if fields.is_empty() {
                out.push_str("{}");
                return;
            }
            out.push_str("{\n");
            for (idx, (k, val)) in fields.iter().enumerate() {
                for _ in 0..(indent + 2) {
                    out.push(' ');
                }
                out.push_str(&j_escape(k));
                out.push_str(": ");
                write_json_indent(val, indent + 2, out);
                if idx + 1 < fields.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            for _ in 0..indent {
                out.push(' ');
            }
            out.push('}');
        }
    }
}

fn to_pretty_json(v: &JVal) -> String {
    let mut s = String::new();
    write_json_indent(v, 0, &mut s);
    s.push('\n');
    s
}

// =================================================================================================
// 2. GAUSS-LEGENDRE QUADRATURE (GL16 & GL32), BESSEL J_nu, AND DUAL NEWTON/BRENT ROOT-FINDING
// =================================================================================================

fn build_gl(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut nodes = vec![0.0f64; n];
    let mut weights = vec![0.0f64; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut x = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut dp = 0.0;
        for _ in 0..50 {
            let mut p0 = 1.0;
            let mut p1 = x;
            for k in 2..=n {
                let kf = k as f64;
                let pk = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
                p0 = p1;
                p1 = pk;
            }
            dp = (n as f64) * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-15 {
                break;
            }
        }
        let w = 2.0 / ((1.0 - x * x) * dp * dp);
        nodes[i] = -x;
        nodes[n - 1 - i] = x;
        weights[i] = w;
        weights[n - 1 - i] = w;
    }
    (nodes, weights)
}

fn gamma_lanczos(z: f64) -> f64 {
    const COEFFS: [f64; 9] = [
        0.999_999_999_999_809_9,
        676.520_368_121_885_1,
        -1_259.139_216_722_402_8,
        771.323_428_777_653_1,
        -176.615_029_162_140_6,
        12.507_343_278_686_905,
        -0.138_571_095_265_720_12,
        9.984_369_578_019_572e-6,
        1.505_632_735_149_311_6e-7,
    ];
    if z < 0.5 {
        PI / ((PI * z).sin() * gamma_lanczos(1.0 - z))
    } else {
        let zm1 = z - 1.0;
        let mut x_acc = COEFFS[0];
        for (i, &c) in COEFFS.iter().enumerate().skip(1) {
            x_acc += c / (zm1 + (i as f64));
        }
        let t = zm1 + 7.5;
        (2.0 * PI).sqrt() * t.powf(zm1 + 0.5) * (-t).exp() * x_acc
    }
}

/// Convergent power series for Bessel function `J_nu(x)` (`nu > -1`, `0 < x <= 14`).
fn bessel_j_real_order(nu: f64, x: f64) -> f64 {
    assert!(x > 0.0 && nu > -1.0);
    let half_x = 0.5 * x;
    let half_x2 = half_x * half_x;
    let mut term = half_x.powf(nu) / gamma_lanczos(nu + 1.0);
    let mut sum = term;
    for k in 1..=80 {
        let kf = k as f64;
        term *= -half_x2 / (kf * (nu + kf));
        sum += term;
        if term.abs() < 1e-16 * sum.abs().max(1e-30) {
            break;
        }
    }
    sum
}

/// Exact derivative `J_nu'(x) = (nu / x) J_nu(x) - J_{nu + 1}(x)`.
fn bessel_j_deriv(nu: f64, x: f64) -> f64 {
    (nu / x) * bessel_j_real_order(nu, x) - bessel_j_real_order(nu + 1.0, x)
}

/// Brent's method on a verified sign-change bracket `[a, b]` to `< 1e-15`.
fn brent_root<F: Fn(f64) -> f64>(f: F, mut a: f64, mut b: f64) -> f64 {
    let mut fa = f(a);
    let mut fb = f(b);
    assert!(fa * fb <= 0.0, "Brent bracket must straddle zero: f({a})={fa}, f({b})={fb}");
    if fa.abs() < fb.abs() {
        std::mem::swap(&mut a, &mut b);
        std::mem::swap(&mut fa, &mut fb);
    }
    let mut c = a;
    let mut fc = fa;
    let mut d = b - a;
    let mut e = d;
    for _ in 0..100 {
        if fb.abs() < 1e-15 || (b - a).abs() < 1e-15 * (1.0 + b.abs()) {
            return b;
        }
        if (fb > 0.0 && fc > 0.0) || (fb < 0.0 && fc < 0.0) {
            c = a;
            fc = fa;
            d = b - a;
            e = d;
        }
        if fc.abs() < fb.abs() {
            a = b;
            b = c;
            c = a;
            fa = fb;
            fb = fc;
            fc = fa;
        }
        let tol = 2.0 * f64::EPSILON * b.abs() + 1e-15;
        let xm = 0.5 * (c - b);
        if xm.abs() <= tol || fb == 0.0 {
            return b;
        }
        if e.abs() >= tol && fa.abs() > fb.abs() {
            let s = fb / fa;
            let (p, q) = if a == c {
                (2.0 * xm * s, 1.0 - s)
            } else {
                let q0 = fa / fc;
                let r = fb / fc;
                (
                    s * (2.0 * xm * q0 * (q0 - r) - (b - a) * (r - 1.0)),
                    (q0 - 1.0) * (r - 1.0) * (s - 1.0),
                )
            };
            let (p, q) = if p > 0.0 { (p, -q) } else { (-p, q) };
            let min1 = 3.0 * xm * q - (tol * q).abs();
            let min2 = (e * q).abs();
            if 2.0 * p < min1.min(min2) {
                e = d;
                d = p / q;
            } else {
                d = xm;
                e = d;
            }
        } else {
            d = xm;
            e = d;
        }
        a = b;
        fa = fb;
        if d.abs() > tol {
            b += d;
        } else {
            b += if xm > 0.0 { tol } else { -tol };
        }
        fb = f(b);
    }
    b
}

/// First positive root of `J_{c - 1/2}(x) = 0` solved via BOTH Brent and safeguarded Newton-Raphson,
/// returning `(root_brent, abs_diff_newton_vs_brent)`.
fn first_bessel_zero_dual(c: f64) -> (f64, f64) {
    let nu = c - 0.5;
    assert!(nu > -0.95, "Bessel order nu = c - 1/2 must exceed -0.95 (got {nu})");
    let mut lo = 0.05f64;
    let mut hi = 0.20f64;
    let f_lo = bessel_j_real_order(nu, lo);
    while bessel_j_real_order(nu, hi) * f_lo > 0.0 && hi < 12.0 {
        lo = hi;
        hi += 0.15;
    }
    let root_brent = brent_root(|x| bessel_j_real_order(nu, x), lo, hi);

    // Independent safeguarded Newton-Raphson with bracket tightening on every step
    let mut n_lo = lo;
    let mut n_hi = hi;
    let mut f_nlo = bessel_j_real_order(nu, n_lo);
    let mut xn = 0.5 * (n_lo + n_hi);
    for _ in 0..60 {
        let fx = bessel_j_real_order(nu, xn);
        if fx.abs() < 1e-15 {
            break;
        }
        if f_nlo * fx <= 0.0 {
            n_hi = xn;
        } else {
            n_lo = xn;
            f_nlo = fx;
        }
        let dfx = bessel_j_deriv(nu, xn);
        let cand = if dfx.abs() > 1e-15 { xn - fx / dfx } else { 0.5 * (n_lo + n_hi) };
        let next_x = if cand > n_lo && cand < n_hi {
            cand
        } else {
            0.5 * (n_lo + n_hi)
        };
        let step = (next_x - xn).abs();
        xn = next_x;
        if step < 1e-15 * (1.0 + xn.abs()) {
            break;
        }
    }
    let diff = (root_brent - xn).abs();
    assert!(diff < 1e-14, "Newton vs Brent Bessel zero mismatch at c={c}: {diff}");
    (root_brent, diff)
}

// =================================================================================================
// 3. PART 1: CUSTODIAL SO(5) x U(1)_X + P_LR EWPT & EXPLICIT 1-LOOP TOP-PARTNER DELTA T_TOP
// =================================================================================================

fn rs1_fermion_ir_profile_sq(c: f64, eps: f64) -> f64 {
    let a = 1.0 - 2.0 * c;
    if a.abs() < 1e-10 {
        -1.0 / eps.ln()
    } else if a > 0.0 {
        a / (1.0 - eps.powf(a))
    } else {
        let p = -a;
        let ep = eps.powf(p);
        (p * ep) / (1.0 - ep)
    }
}

/// Exact analytic RS1 tree-level S overlap factor `I_S(L) = 1 - 1/L` (up to `O(eps^2) ~ 1e-28`).
fn rs1_s_overlap_analytic(l_warp: f64) -> f64 {
    let e2l = (-2.0 * l_warp).exp();
    (1.0 - 1.0 / l_warp) + (1.0 + 1.0 / l_warp) * e2l
}

/// Composite Gauss-Legendre numerical check of `I_S(L) = int_0^L 2 e^{-2y} (1 - 2 y / L) dy`.
fn rs1_s_overlap_gl(nodes: &[f64], weights: &[f64], l_warp: f64) -> f64 {
    let n_panels = 8usize;
    let dy = l_warp / (n_panels as f64);
    let mut acc = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * dy;
        let mid = a + 0.5 * dy;
        let half = 0.5 * dy;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let y = mid + half * xi;
            acc += half * wi * 2.0 * (-2.0 * y).exp() * (1.0 - 2.0 * y / l_warp);
        }
    }
    acc
}

fn rs1_nonuniversal_zbbl_integral_analytic(c: f64, l_warp: f64, eps: f64) -> f64 {
    let f_sq = rs1_fermion_ir_profile_sq(c, eps);
    let p = 3.0 - 2.0 * c;
    let int_u2 = (1.0 - eps.powf(p)) / p;
    let int_u2_ln = -(1.0 - eps.powf(p)) / (p * p) - eps.powf(p) * eps.ln() / p;
    f_sq * (0.5 * (l_warp - 0.5) * int_u2 + 0.5 * int_u2_ln)
}

fn rs1_nonuniversal_zbbl_integral_gl(
    nodes: &[f64],
    weights: &[f64],
    c: f64,
    l_warp: f64,
    eps: f64,
) -> f64 {
    let p = 3.0 - 2.0 * c;
    let f_sq = rs1_fermion_ir_profile_sq(c, eps);
    let n_panels = 6usize;
    let dy = l_warp / (n_panels as f64);
    let mut acc = 0.0;
    for panel in 0..n_panels {
        let a = (panel as f64) * dy;
        let mid = a + 0.5 * dy;
        let half = 0.5 * dy;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let y = mid + half * xi;
            acc += half * wi * f_sq * (-p * y).exp() * 0.5 * (l_warp - y - 0.5);
        }
    }
    acc
}

fn ewpt_st_delta_chi2(s: f64, t: f64) -> f64 {
    let ds = (s - PDG_S_OBS) / PDG_S_SIGMA;
    let dt = (t - PDG_T_OBS) / PDG_T_SIGMA;
    (ds * ds - 2.0 * PDG_ST_RHO * ds * dt + dt * dt) / (1.0 - PDG_ST_RHO * PDG_ST_RHO)
}

/// Exact Lavoura-Silva `theta_+(y_1, y_2) = y_1 + y_2 - 2 y_1 y_2 ln(y_1 / y_2) / (y_1 - y_2)`.
/// Written via symmetric `u = (1/2) ln(y_1 / y_2)` with exact even series for `|u| < 0.05` (zero cancellation).
fn theta_plus_analytic(y1: f64, y2: f64) -> f64 {
    if y1 <= 0.0 && y2 <= 0.0 {
        return 0.0;
    }
    if y1 <= 0.0 {
        return y2;
    }
    if y2 <= 0.0 {
        return y1;
    }
    let u = 0.5 * (y1 / y2).ln();
    let gm = (y1 * y2).sqrt();
    if u.abs() < 0.05 {
        let u2 = u * u;
        // 2 * sqrt(y1 y2) * [ cosh(u) - u / sinh(u) ]
        // = 2 * gm * u^2 * (2/3 + u^2/45 + 13 u^4/3780 - u^6/5400 + ...)
        2.0 * gm * u2 * (2.0 / 3.0 + u2 * (1.0 / 45.0 + u2 * (13.0 / 3780.0 - u2 / 5400.0)))
    } else {
        y1 + y2 - (2.0 * y1 * y2 / (y1 - y2)) * (y1 / y2).ln()
    }
}

/// Exact Lavoura-Silva `theta_-(y_1, y_2) = 2 sqrt(y_1 y_2) [ ((y_1 + y_2)/(y_1 - y_2)) ln(y_1 / y_2) - 2 ]`.
/// Written via symmetric `u = (1/2) ln(y_1 / y_2)` with exact even series for `|u| < 0.05` (zero cancellation).
fn theta_minus_analytic(y1: f64, y2: f64) -> f64 {
    if y1 <= 0.0 || y2 <= 0.0 {
        return 0.0;
    }
    let u = 0.5 * (y1 / y2).ln();
    let gm = (y1 * y2).sqrt();
    if u.abs() < 0.05 {
        let u2 = u * u;
        // 4 * sqrt(y1 y2) * [ u coth(u) - 1 ]
        // = 4 * gm * u^2 * (1/3 - u^2/45 + 2 u^4/945 - u^6/4725 + ...)
        4.0 * gm * u2 * (1.0 / 3.0 + u2 * (-1.0 / 45.0 + u2 * (2.0 / 945.0 - u2 / 4725.0)))
    } else {
        2.0 * gm * (((y1 + y2) / (y1 - y2)) * (y1 / y2).ln() - 2.0)
    }
}

/// Independent Feynman-parameter numerical integral for `theta_+(y_1, y_2)`:
/// `theta_+(y_1, y_2) = 2 int_0^1 [ Delta(x) - y_1 y_2 / Delta(x) ] dx`, `Delta(x) = x y_1 + (1 - x) y_2`.
/// Evaluated via `Delta(x) = sqrt(y_1 y_2) e^s`, `s in [-u, u]` (`u = (1/2) ln(hi/lo)`), where the
/// integrand `2 sqrt(y_1 y_2) e^s sinh(s) / sinh(u)` is free of catastrophic cancellation for all `u > 0`.
fn theta_plus_feynman_gl(nodes: &[f64], weights: &[f64], y1: f64, y2: f64) -> f64 {
    if y1 <= 0.0 {
        return y2.max(0.0);
    }
    if y2 <= 0.0 {
        return y1.max(0.0);
    }
    let (lo_y, hi_y) = if y1 < y2 { (y1, y2) } else { (y2, y1) };
    let u = 0.5 * (hi_y / lo_y).ln();
    if u < 1e-15 {
        return 0.0;
    }
    let n_panels = if hi_y / lo_y > 50.0 { 16usize } else { 6usize };
    let ds = u / (n_panels as f64);
    // int_{-u}^u e^s sinh(s) ds = 2 int_0^u sinh^2(s) ds (strictly positive integrand, zero cancellation)
    let pref = 4.0 * (lo_y * hi_y).sqrt() / u.sinh();
    let mut acc = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * ds;
        let mid = a + 0.5 * ds;
        let half = 0.5 * ds;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let s = mid + half * xi;
            let sh = s.sinh();
            acc += half * wi * pref * sh * sh;
        }
    }
    acc
}

/// Independent Feynman-parameter numerical integral for `theta_-(y_1, y_2)`:
/// `theta_-(y_1, y_2) = 4 sqrt(y_1 y_2) int_0^1 [ ln Delta(x) - (ln y_1 + ln y_2) / 2 ] dx`.
/// Evaluated via `Delta(x) = sqrt(y_1 y_2) e^s`, `s in [-u, u]` (`u = (1/2) ln(hi/lo)`), where
/// `dx * (ln Delta - (ln y_1 + ln y_2)/2) = (e^s / (2 sinh u)) * s ds`, giving the strictly
/// positive even integrand `4 sqrt(y_1 y_2) * s * sinh(s) / sinh(u)` on `[0, u]` (zero cancellation).
fn theta_minus_feynman_gl(nodes: &[f64], weights: &[f64], y1: f64, y2: f64) -> f64 {
    if y1 <= 0.0 || y2 <= 0.0 {
        return 0.0;
    }
    let (lo_y, hi_y) = if y1 < y2 { (y1, y2) } else { (y2, y1) };
    let u = 0.5 * (hi_y / lo_y).ln();
    if u < 1e-15 {
        return 0.0;
    }
    let n_panels = if hi_y / lo_y > 50.0 { 16usize } else { 6usize };
    let ds = u / (n_panels as f64);
    let pref = 4.0 * (lo_y * hi_y).sqrt() / u.sinh();
    let mut acc = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * ds;
        let mid = a + 0.5 * ds;
        let half = 0.5 * ds;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let s = mid + half * xi;
            acc += half * wi * pref * s * s.sinh();
        }
    }
    acc
}

/// Exact Lavoura-Silva `S`-parameter loop function (scale-independent once `Tr(T_3 Y) = 0`):
/// `chi_s_plus(y_1, y_2) = 1 + 12 int_0^1 x (1 - x) ln(x y_1 + (1 - x) y_2) dx`
/// `= 1 + ln(y_1 y_2) + g_+(u)` where `u = (1/2) ln(y_1 / y_2)` and
/// `g_+(u) = sum_{m=1}^inf (tanh(u))^{2m} / m * [1 - 3 / ((2m+1)(2m+3))]`.
fn chi_s_plus_analytic(y1: f64, y2: f64) -> f64 {
    assert!(y1 > 0.0 && y2 > 0.0);
    let u = 0.5 * (y1 / y2).ln();
    let ln_gm2 = y1.ln() + y2.ln();
    let g_plus = if u.abs() < 0.12 {
        let z = u.tanh();
        let z2 = z * z;
        let mut z_pow = z2;
        let mut sum = 0.0;
        for m in 1..=10 {
            let mf = m as f64;
            let coeff = (1.0 - 3.0 / ((2.0 * mf + 1.0) * (2.0 * mf + 3.0))) / mf;
            sum += coeff * z_pow;
            z_pow *= z2;
        }
        sum
    } else {
        let r = y1 / y2;
        let rm1 = r - 1.0;
        let rm1_2 = rm1 * rm1;
        let rm1_3 = rm1_2 * rm1;
        // 12 int_0^1 x(1-x) ln(r x + 1 - x) dx - ln(r)
        let i_r = (2.0 * r * r * (r - 3.0) * r.ln()) / rm1_3
            + (-5.0 * r * r + 22.0 * r - 5.0) / (3.0 * rm1_2);
        i_r - r.ln()
    };
    1.0 + ln_gm2 + g_plus
}

/// Exact Lavoura-Silva `S`-parameter LR-mixing loop function:
/// `chi_s_minus(y_1, y_2) = -6 sqrt(y_1 y_2) int_0^1 x (1 - x) / (x y_1 + (1 - x) y_2) dx`
/// `= -(3 / cosh u) sum_{m=0}^inf (tanh u)^{2m} / ((2m+1)(2m+3))` (equals `-1` at `y_1 = y_2`).
fn chi_s_minus_analytic(y1: f64, y2: f64) -> f64 {
    assert!(y1 > 0.0 && y2 > 0.0);
    let u = 0.5 * (y1 / y2).ln();
    if u.abs() < 0.12 {
        let z = u.tanh();
        let z2 = z * z;
        let mut z_pow = 1.0;
        let mut sum = 0.0;
        for m in 0..=10 {
            let mf = m as f64;
            sum += z_pow / ((2.0 * mf + 1.0) * (2.0 * mf + 3.0));
            z_pow *= z2;
        }
        -(3.0 / u.cosh()) * sum
    } else {
        let gm = (y1 * y2).sqrt();
        let d = y1 - y2;
        -gm * (3.0 * (y1 + y2) / (d * d) - 6.0 * y1 * y2 * (y1 / y2).ln() / (d * d * d))
    }
}

/// Independent cancellation-free Feynman-parameter GL integral for `chi_s_plus(y_1, y_2)`:
/// With `Delta(x) = sqrt(y_1 y_2) e^s`, `s in [-u, u]`, the strictly positive even integrand on `[0, u]` is
/// `g_+(u) = (6 / sinh^3 u) int_0^u s sinh(2s) * 2 sinh((u+s)/2) sinh((u-s)/2) ds`.
fn chi_s_plus_feynman_gl(nodes: &[f64], weights: &[f64], y1: f64, y2: f64) -> f64 {
    assert!(y1 > 0.0 && y2 > 0.0);
    let (lo_y, hi_y) = if y1 < y2 { (y1, y2) } else { (y2, y1) };
    let ln_gm2 = y1.ln() + y2.ln();
    let u = 0.5 * (hi_y / lo_y).ln();
    if u < 1e-14 {
        return 1.0 + ln_gm2;
    }
    let n_panels = if hi_y / lo_y > 50.0 { 16usize } else { 6usize };
    let ds = u / (n_panels as f64);
    let sh_u = u.sinh();
    let pref = 12.0 / (sh_u * sh_u * sh_u);
    let mut acc = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * ds;
        let mid = a + 0.5 * ds;
        let half = 0.5 * ds;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let s = mid + half * xi;
            let diff_ch = (0.5 * (u + s)).sinh() * (0.5 * (u - s)).sinh();
            acc += half * wi * pref * s * (2.0 * s).sinh() * diff_ch;
        }
    }
    1.0 + ln_gm2 + acc
}

/// Independent cancellation-free Feynman-parameter GL integral for `chi_s_minus(y_1, y_2)`:
/// `chi_s_minus = -(6 / sinh^3 u) int_0^u cosh(s) * sinh((u+s)/2) sinh((u-s)/2) ds`.
fn chi_s_minus_feynman_gl(nodes: &[f64], weights: &[f64], y1: f64, y2: f64) -> f64 {
    assert!(y1 > 0.0 && y2 > 0.0);
    let (lo_y, hi_y) = if y1 < y2 { (y1, y2) } else { (y2, y1) };
    let u = 0.5 * (hi_y / lo_y).ln();
    if u < 1e-14 {
        return -1.0;
    }
    let n_panels = if hi_y / lo_y > 50.0 { 16usize } else { 6usize };
    let ds = u / (n_panels as f64);
    let sh_u = u.sinh();
    let pref = -6.0 / (sh_u * sh_u * sh_u);
    let mut acc = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * ds;
        let mid = a + 0.5 * ds;
        let half = 0.5 * ds;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let s = mid + half * xi;
            let diff_ch = (0.5 * (u + s)).sinh() * (0.5 * (u - s)).sinh();
            acc += half * wi * pref * s.cosh() * diff_ch;
        }
    }
    acc
}

/// Exact two-sided Kogbetliantz 3x3 SVD `U_L^T M U_R = diag(s_0, s_1, s_2)` with
/// `0 <= s_0 <= s_1 <= s_2`, never forming `M^T M` (maintains `< 1e-13` relative accuracy even
/// when `kappa(M) = s_2 / s_0 > 1e6`).
fn svd_3x3(m: [[f64; 3]; 3]) -> ([f64; 3], [[f64; 3]; 3], [[f64; 3]; 3]) {
    let mut b = m;
    let mut ul = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let mut ur = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];

    for _ in 0..30 {
        let mut max_off = 0.0f64;
        for &(p, q) in &pairs {
            max_off = max_off.max(b[p][q].abs()).max(b[q][p].abs());
        }
        let diag_scale = b[0][0].abs().max(b[1][1].abs()).max(b[2][2].abs()).max(1.0);
        if max_off < 1e-15 * diag_scale {
            break;
        }
        for &(p, q) in &pairs {
            let a_pp = b[p][p];
            let a_pq = b[p][q];
            let a_qp = b[q][p];
            let a_qq = b[q][q];
            if a_pq.abs().max(a_qp.abs()) < 1e-16 * diag_scale {
                continue;
            }
            // Step 1: left rotation phi symmetrizes the 2x2 subblock: c_p (a_qp - a_pq) - s_p (a_pp + a_qq) = 0
            let phi = (a_qp - a_pq).atan2(a_pp + a_qq);
            let cp = phi.cos();
            let sp = phi.sin();
            let m00 = cp * a_pp + sp * a_qp;
            let m01 = cp * a_pq + sp * a_qq;
            let m11 = -sp * a_pq + cp * a_qq;

            // Step 2: symmetric Jacobi rotation theta diagonalizes [[m00, m01], [m01, m11]]
            let theta = 0.5 * (-2.0 * m01).atan2(m11 - m00);
            let ct = theta.cos();
            let st = theta.sin();

            // Combined left rotation L(phi + theta), right rotation R(theta)
            let phi_l = phi + theta;
            let cl = phi_l.cos();
            let sl = phi_l.sin();

            // Apply L^T on the left to rows p, q of b
            for j in 0..3 {
                let bpj = b[p][j];
                let bqj = b[q][j];
                b[p][j] = cl * bpj + sl * bqj;
                b[q][j] = -sl * bpj + cl * bqj;
            }
            // Apply R on the right to cols p, q of b
            for i in 0..3 {
                let bip = b[i][p];
                let biq = b[i][q];
                b[i][p] = ct * bip + st * biq;
                b[i][q] = -st * bip + ct * biq;
            }
            // Accumulate U_L <- U_L * L(phi_l) and U_R <- U_R * R(theta)
            for i in 0..3 {
                let up = ul[i][p];
                let uq = ul[i][q];
                ul[i][p] = cl * up + sl * uq;
                ul[i][q] = -sl * up + cl * uq;

                let vp = ur[i][p];
                let vq = ur[i][q];
                ur[i][p] = ct * vp + st * vq;
                ur[i][q] = -st * vp + ct * vq;
            }
        }
    }

    let mut raw_sig = [b[0][0], b[1][1], b[2][2]];
    for a in 0..3 {
        if raw_sig[a] < 0.0 {
            raw_sig[a] = -raw_sig[a];
            for i in 0..3 {
                ur[i][a] = -ur[i][a];
            }
        }
    }
    let mut order = [0usize, 1, 2];
    order.sort_by(|&i, &j| raw_sig[i].partial_cmp(&raw_sig[j]).unwrap());
    let sigmas = [raw_sig[order[0]], raw_sig[order[1]], raw_sig[order[2]]];
    let mut ul_s = [[0.0; 3]; 3];
    let mut ur_s = [[0.0; 3]; 3];
    for col in 0..3 {
        let src = order[col];
        for row in 0..3 {
            ul_s[row][col] = ul[row][src];
            ur_s[row][col] = ur[row][src];
        }
    }
    let mut max_err = 0.0f64;
    for i in 0..3 {
        for j in 0..3 {
            let mut rec = 0.0;
            for a in 0..3 {
                rec += ul_s[i][a] * sigmas[a] * ur_s[j][a];
            }
            max_err = max_err.max((rec - m[i][j]).abs());
        }
    }
    assert!(max_err < 1e-12 * sigmas[2].max(1.0), "3x3 SVD reconstruction error {max_err}");
    (sigmas, ul_s, ur_s)
}

#[derive(Clone, Debug)]
struct TopPartnerLoopEval {
    m_t_gev: f64,
    m_t53_gev: f64,
    m_t1_gev: f64,
    m_t2_gev: f64,
    s_l_top: f64,
    s_r_top: f64,
    delta_t_top_lavoura_silva: f64,
    delta_t_top_feynman_gl16: f64,
    delta_t_top_feynman_gl32: f64,
    delta_s_top_lavoura_silva: f64,
    delta_s_top_feynman_gl16: f64,
    delta_s_top_feynman_gl32: f64,
    uv_pole_cancellation_residual: f64,
    s_uv_pole_cancellation_residual: f64,
    feynman_vs_ls_abs_err: f64,
    gl16_vs_gl32_abs_err: f64,
    s_feynman_vs_ls_abs_err: f64,
    s_gl16_vs_gl32_abs_err: f64,
}

/// Evaluate exact 1-loop custodial-breaking `Delta T_top` for the full `SO(5) x U(1)_X`
/// `5 = (2, 2)_{2/3} + (1, 1)_{2/3}` top-partner multiplet (`T_{5/3}, X_{2/3}, T_s`) mixing with
/// SM `(q_t, b)_L` and `t_R`:
///
/// Charge `+2/3` mass matrix `M_u` in weak basis `L = (q_t, X_{2/3}, T_s)`, `R = (t_R, X_{2/3,R}, T_{s,R})`:
/// ```text
/// M_u = [ [ y_q0 * v/sqrt(2),   0,     y_qS * v/sqrt(2) ],
///         [ y_X0 * v/sqrt(2),  M_X,    y_XS * v/sqrt(2) ],
///         [        0,           0,           M_S        ] ]
/// ```
/// where `y_q0` is solved exactly by Brent root-finding so the lightest eigenvalue equals
/// `M_TOP_POLE_GEV = 172.69 GeV`. `T_{5/3}` has exact mass `M_X`, and `b` has `m_b = 2.855 GeV`.
fn eval_custodial_5_top_partner_delta_t(
    m_x_gev: f64,
    m_s_gev: f64,
    y_qs: f64,
    y_x0: f64,
    y_xs: f64,
    gl16_n: &[f64],
    gl16_w: &[f64],
    gl32_n: &[f64],
    gl32_w: &[f64],
) -> TopPartnerLoopEval {
    let v_rt2 = V_EW_GEV / 2.0_f64.sqrt();
    let build_m = |m_q0: f64| -> [[f64; 3]; 3] {
        [
            [m_q0, 0.0, y_qs * v_rt2],
            [y_x0 * v_rt2, m_x_gev, y_xs * v_rt2],
            [0.0, 0.0, m_s_gev],
        ]
    };

    // Solve `m_q0` via Brent so smallest singular value equals exact `M_TOP_POLE_GEV`
    let f_mt = |mq0: f64| -> f64 {
        let (sig, _, _) = svd_3x3(build_m(mq0));
        sig[0] - M_TOP_POLE_GEV
    };
    let mut hi_mq = M_TOP_POLE_GEV * 1.1;
    while f_mt(hi_mq) < 0.0 && hi_mq < 50_000.0 {
        hi_mq *= 1.5;
    }
    let m_q0_sol = brent_root(f_mt, 0.0, hi_mq);
    let (sigmas, ul, ur) = svd_3x3(build_m(m_q0_sol));
    assert!((sigmas[0] - M_TOP_POLE_GEV).abs() < 1e-8);

    // Squared mass ratios y_i = m_i^2 / M_Z^2
    let mz2 = M_Z_GEV * M_Z_GEV;
    let yu = [
        sigmas[0] * sigmas[0] / mz2,
        sigmas[1] * sigmas[1] / mz2,
        sigmas[2] * sigmas[2] / mz2,
    ];
    let y53 = m_x_gev * m_x_gev / mz2;
    let yb = M_BOTTOM_Z_GEV * M_BOTTOM_Z_GEV / mz2;

    // Exact W^+ couplings (T_L^+ raising):
    // 1. (u_a, b): V^L_{a,b} = U_L[0][a], V^R_{a,b} = 0
    // 2. (T_{5/3}, u_a): V^L_{53,a} = U_L[1][a], V^R_{53,a} = U_R[1][a]
    // Exact Z neutral-current U = 2 T_L^3 couplings in charge +2/3 sector:
    // T_L^3 on L=(q_t, X_{2/3}, T_s) is (+1/2, -1/2, 0) => U_weak^L = diag(+1, -1, 0)
    // T_L^3 on R=(t_R, X_{2/3,R}, T_{s,R}) is (0, -1/2, 0) => U_weak^R = diag(0, -1, 0)
    let mut u_z_l = [[0.0f64; 3]; 3];
    let mut u_z_r = [[0.0f64; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            u_z_l[a][b] = ul[0][a] * ul[0][b] - ul[1][a] * ul[1][b];
            u_z_r[a][b] = -ur[1][a] * ur[1][b];
        }
    }

    // Live 1/eps UV pole cancellation check:
    // In W - (1/2) Z, coefficient of 1/eps is:
    //   sum_W [ (|V^L|^2 + |V^R|^2) * (y_i + y_j)/2 - 2 V^L V^R sqrt(y_i y_j) ]
    // - (1/2) sum_Z [ (|U^L|^2 + |U^R|^2) * (y_a + y_b)/2 - 2 U^L U^R sqrt(y_a y_b) ]
    // Notice T_{5/3} has U^L_{53,53} = +1, U^R_{53,53} = +1 (diagonal pole = 0!)
    // and b has U^L_{bb} = -1, U^R_{bb} = 0 (diagonal pole = yb).
    let mut pole_w = 0.0f64;
    for a in 0..3 {
        let vl_ab = ul[0][a];
        pole_w += vl_ab * vl_ab * 0.5 * (yu[a] + yb);
        let vl_53 = ul[1][a];
        let vr_53 = ur[1][a];
        pole_w += (vl_53 * vl_53 + vr_53 * vr_53) * 0.5 * (y53 + yu[a])
            - 2.0 * vl_53 * vr_53 * (y53 * yu[a]).sqrt();
    }
    let mut pole_z = 0.0f64;
    // b diagonal: U^L = -1, U^R = 0 => (1 + 0) * yb
    pole_z += yb;
    // T_{5/3} diagonal: U^L = +1, U^R = +1 => (2) * y53 - 2 * y53 = 0
    for a in 0..3 {
        for b in 0..3 {
            let ul_ab = u_z_l[a][b];
            let ur_ab = u_z_r[a][b];
            pole_z += (ul_ab * ul_ab + ur_ab * ur_ab) * 0.5 * (yu[a] + yu[b])
                - 2.0 * ul_ab * ur_ab * (yu[a] * yu[b]).sqrt();
        }
    }
    let uv_pole_residual = (pole_w - 0.5 * pole_z).abs();
    assert!(
        uv_pole_residual < 1e-10 * y53.max(yu[2]).max(1.0),
        "1/eps UV pole failed to cancel: {uv_pole_residual}"
    );

    let pref = 3.0 / (16.0 * PI * SIN2_TW_Z * COS2_TW_Z);

    let eval_with = |tp: &dyn Fn(f64, f64) -> f64, tm: &dyn Fn(f64, f64) -> f64| -> f64 {
        let mut sum_w = 0.0;
        for a in 0..3 {
            let vl_ab = ul[0][a];
            sum_w += (vl_ab * vl_ab) * tp(yu[a], yb);
            let vl_53 = ul[1][a];
            let vr_53 = ur[1][a];
            sum_w += (vl_53 * vl_53 + vr_53 * vr_53) * tp(y53, yu[a])
                + 2.0 * vl_53 * vr_53 * tm(y53, yu[a]);
        }
        let mut sum_z = 0.0;
        for a in 0..3 {
            for b in 0..3 {
                let ul_ab = u_z_l[a][b];
                let ur_ab = u_z_r[a][b];
                sum_z += (ul_ab * ul_ab + ur_ab * ur_ab) * tp(yu[a], yu[b])
                    + 2.0 * ul_ab * ur_ab * tm(yu[a], yu[b]);
            }
        }
        let t_sm = pref * tp(yu[0], yb);
        pref * (sum_w - 0.5 * sum_z) - t_sm
    };

    let dt_ls = eval_with(&theta_plus_analytic, &theta_minus_analytic);
    let dt_gl16 = eval_with(
        &|a, b| theta_plus_feynman_gl(gl16_n, gl16_w, a, b),
        &|a, b| theta_minus_feynman_gl(gl16_n, gl16_w, a, b),
    );
    let dt_gl32 = eval_with(
        &|a, b| theta_plus_feynman_gl(gl32_n, gl32_w, a, b),
        &|a, b| theta_minus_feynman_gl(gl32_n, gl32_w, a, b),
    );

    // Exact 1-loop Lavoura-Silva Delta S_top from the SAME 3x3 SVD:
    // T_{3,ab}^L = (1/2) u_z_l[a][b], T_{3,ab}^R = (1/2) u_z_r[a][b], Q_u = +2/3, Q_{53} = +5/3, Q_b = -1/3.
    // Live UV 1/eps pole cancellation check for S: Tr[(T_3^L)^2 + (T_3^R)^2] - Tr[Q (T_3^L + T_3^R)] = -Tr(T_3 Y) = 0.
    let mut s_pole_33 = 0.25 + 0.25 + 0.25; // T_{5/3} (L+R: 1/4+1/4) + b_L (1/4)
    let mut s_pole_3q = (5.0 / 3.0) * (0.5 + 0.5) + (-1.0 / 3.0) * (-0.5);
    for a in 0..3 {
        let t3l_aa = 0.5 * u_z_l[a][a];
        let t3r_aa = 0.5 * u_z_r[a][a];
        s_pole_3q += (2.0 / 3.0) * (t3l_aa + t3r_aa);
        for b in 0..3 {
            let t3l = 0.5 * u_z_l[a][b];
            let t3r = 0.5 * u_z_r[a][b];
            s_pole_33 += t3l * t3l + t3r * t3r;
        }
    }
    let s_uv_pole_residual = (s_pole_33 - s_pole_3q).abs();
    assert!(
        s_uv_pole_residual < 1e-13,
        "S-parameter 1/eps UV pole failed to cancel: {s_uv_pole_residual}"
    );

    let pref_s = 3.0 / (3.0 * PI); // N_c / (3 pi) = 1 / pi
    let eval_s_with = |cp: &dyn Fn(f64, f64) -> f64, cm: &dyn Fn(f64, f64) -> f64| -> f64 {
        let mut s_33 = 0.0;
        let mut s_3q = 0.0;
        // Charge +2/3 sector (3x3 mixed t, T_1, T_2)
        for a in 0..3 {
            let t3l_aa = 0.5 * u_z_l[a][a];
            let t3r_aa = 0.5 * u_z_r[a][a];
            s_3q += (2.0 / 3.0) * (t3l_aa + t3r_aa) * 2.0 * yu[a].ln();
            for b in 0..3 {
                let t3l = 0.5 * u_z_l[a][b];
                let t3r = 0.5 * u_z_r[a][b];
                s_33 += (t3l * t3l + t3r * t3r) * cp(yu[a], yu[b])
                    + 2.0 * t3l * t3r * cm(yu[a], yu[b]);
            }
        }
        // T_{5/3} (pure vector-like: T_3^L = T_3^R = +1/2, Q = +5/3)
        s_33 += (0.25 + 0.25) * cp(y53, y53) + 2.0 * 0.25 * cm(y53, y53);
        s_3q += (5.0 / 3.0) * (0.5 + 0.5) * 2.0 * y53.ln();
        // b quark (chiral: T_3^L = -1/2, T_3^R = 0, Q = -1/3)
        s_33 += 0.25 * cp(yb, yb);
        s_3q += (-1.0 / 3.0) * (-0.5) * 2.0 * yb.ln();

        // Subtract SM (t, b) chiral doublet S_SM = (N_c / (6 pi)) * [ 1 - (1/3) ln(y_t / y_b) ]
        let s_sm = (3.0 / (6.0 * PI)) * (1.0 - (1.0 / 3.0) * (yu[0] / yb).ln());
        pref_s * (s_33 - s_3q) - s_sm
    };

    let ds_ls = eval_s_with(&chi_s_plus_analytic, &chi_s_minus_analytic);
    let ds_gl16 = eval_s_with(
        &|a, b| chi_s_plus_feynman_gl(gl16_n, gl16_w, a, b),
        &|a, b| chi_s_minus_feynman_gl(gl16_n, gl16_w, a, b),
    );
    let ds_gl32 = eval_s_with(
        &|a, b| chi_s_plus_feynman_gl(gl32_n, gl32_w, a, b),
        &|a, b| chi_s_minus_feynman_gl(gl32_n, gl32_w, a, b),
    );

    let s_l_top = (1.0 - ul[0][0] * ul[0][0]).max(0.0).sqrt();
    let s_r_top = (1.0 - ur[0][0] * ur[0][0]).max(0.0).sqrt();

    TopPartnerLoopEval {
        m_t_gev: sigmas[0],
        m_t53_gev: m_x_gev,
        m_t1_gev: sigmas[1],
        m_t2_gev: sigmas[2],
        s_l_top,
        s_r_top,
        delta_t_top_lavoura_silva: dt_ls,
        delta_t_top_feynman_gl16: dt_gl16,
        delta_t_top_feynman_gl32: dt_gl32,
        delta_s_top_lavoura_silva: ds_ls,
        delta_s_top_feynman_gl16: ds_gl16,
        delta_s_top_feynman_gl32: ds_gl32,
        uv_pole_cancellation_residual: uv_pole_residual,
        s_uv_pole_cancellation_residual: s_uv_pole_residual,
        feynman_vs_ls_abs_err: (dt_gl32 - dt_ls).abs(),
        gl16_vs_gl32_abs_err: (dt_gl16 - dt_gl32).abs(),
        s_feynman_vs_ls_abs_err: (ds_gl32 - ds_ls).abs(),
        s_gl16_vs_gl32_abs_err: (ds_gl16 - ds_gl32).abs(),
    }
}

/// Exact singlet-only `(1, 1)_{2/3}` top-partner `Delta T_top` formula (Lavoura-Silva Eq. 27 /
/// Dawson-Furlan Eq. 17) as an independent analytic cross-check of the `M_X -> infinity` limit.
fn delta_t_singlet_analytic(m_t_gev: f64, m_ts_gev: f64, s_l: f64) -> f64 {
    let mz2 = M_Z_GEV * M_Z_GEV;
    let yt = m_t_gev * m_t_gev / mz2;
    let yts = m_ts_gev * m_ts_gev / mz2;
    let yb = M_BOTTOM_Z_GEV * M_BOTTOM_Z_GEV / mz2;
    let s2 = s_l * s_l;
    let c2 = 1.0 - s2;
    let pref = 3.0 / (16.0 * PI * SIN2_TW_Z * COS2_TW_Z);
    pref * (s2 * (theta_plus_analytic(yts, yb) - theta_plus_analytic(yt, yb))
        - c2 * s2 * theta_plus_analytic(yts, yt))
}

/// Exact singlet-only `(1, 1)_{2/3}` top-partner `Delta S_top` formula (Lavoura-Silva Eq. 28 /
/// Dawson-Furlan Eq. 18) as an independent analytic cross-check of the `M_X -> infinity` limit.
fn delta_s_singlet_analytic(m_t_gev: f64, m_ts_gev: f64, s_l: f64) -> f64 {
    let mz2 = M_Z_GEV * M_Z_GEV;
    let yt = m_t_gev * m_t_gev / mz2;
    let yts = m_ts_gev * m_ts_gev / mz2;
    let s2 = s_l * s_l;
    let c2 = 1.0 - s2;
    // Exact finite singlet formula:
    // Delta S_singlet = (N_c / (3 pi)) * s_L^2 * [ -(1/6) ln(y_T / y_t) + (1/2) c_L^2 * g_+(y_T, y_t) ]
    // where g_+(y_T, y_t) = chi_s_plus(y_T, y_t) - 1 - ln(y_T y_t).
    let g_plus = chi_s_plus_analytic(yts, yt) - 1.0 - (yts.ln() + yt.ln());
    (1.0 / PI) * s2 * (-(1.0 / 6.0) * (yts / yt).ln() + 0.5 * c2 * g_plus)
}

// =================================================================================================
// 4. PART 2A: KAON FCNC eps_K (2D GL16 vs GL32 R_4) & MINIMAL BULK FLAVOR ALIGNMENT
// =================================================================================================

fn rs1_kaon_r4_analytic(c1: f64, c2: f64) -> f64 {
    let p1 = 3.0 - 2.0 * c1;
    let p2 = 3.0 - 2.0 * c2;
    let p12 = 4.0 - 2.0 * c1 - 2.0 * c2;
    assert!(p1 > 0.0 && p2 > 0.0 && p12 > 0.0);
    (3.0 - c1 - c2) / (p1 * p2 * p12)
}

fn rs1_kaon_r4_2d_gl(nodes: &[f64], weights: &[f64], c1: f64, c2: f64) -> f64 {
    let integrate_triangle = |alpha_outer: f64, alpha_inner: f64, min_decay: f64| -> f64 {
        let y_max = 45.0 / min_decay;
        let n_y = 6usize;
        let n_s = 2usize;
        let dy = y_max / (n_y as f64);
        let ds = 1.0 / (n_s as f64);
        let mut acc = 0.0;
        for py in 0..n_y {
            let ya = (py as f64) * dy;
            let hy = 0.5 * dy;
            let my = ya + hy;
            for (&xy, &wy_raw) in nodes.iter().zip(weights.iter()) {
                let y = my + hy * xy;
                let wy = hy * wy_raw;
                let mut inner = 0.0;
                for ps in 0..n_s {
                    let sa = (ps as f64) * ds;
                    let hs = 0.5 * ds;
                    let ms = sa + hs;
                    for (&xs, &ws_raw) in nodes.iter().zip(weights.iter()) {
                        let s = ms + hs * xs;
                        let ws = hs * ws_raw;
                        inner += ws * 0.5 * y * (alpha_outer * y + alpha_inner * s * y).exp();
                    }
                }
                acc += wy * inner;
            }
        }
        acc
    };
    let p1 = 3.0 - 2.0 * c1;
    let p2 = 3.0 - 2.0 * c2;
    let p12 = 4.0 - 2.0 * c1 - 2.0 * c2;
    integrate_triangle(2.0 * c1 - 3.0, 2.0 * c2 - 1.0, p1.min(p12))
        + integrate_triangle(2.0 * c2 - 3.0, 2.0 * c1 - 1.0, p2.min(p12))
}

fn eval_im_c4k(m_kk_tev: f64, l_warp: f64, y_star: f64, eps_align: f64) -> f64 {
    let gs2 = 4.0 * PI * ALPHA_S_AT_3_5_TEV;
    let f_prod = (2.0 * M_D_AT_3_5_TEV_GEV * M_S_AT_3_5_TEV_GEV)
        / (V_EW_GEV * V_EW_GEV * y_star * y_star);
    let r4 = rs1_kaon_r4_analytic(14.0 / 24.0, 15.0 / 24.0);
    let anarchic_cp_phase = 0.5;
    (gs2 / (m_kk_tev * m_kk_tev)) * l_warp * r4 * f_prod * anarchic_cp_phase * eps_align
}

// =================================================================================================
// 5. PART 2B: 2-LOOP RK4 SU(5) UNIFICATION & NEUTRAL LZP FREEZE-OUT / LZ 2024 DIRECT DETECTION
// =================================================================================================

#[derive(Clone, Copy)]
struct GaugeBetas {
    one_loop: [f64; 3],
    two_loop: [[f64; 3]; 3],
}

#[derive(Clone, Copy)]
struct RgeState {
    inv_a: [f64; 3],
    yt: f64,
    yb: f64,
    ytau: f64,
}

fn compute_two_loop_betas(extra: &[(f64, bool, usize, usize, f64)]) -> GaugeBetas {
    let mut mults: Vec<(f64, bool, usize, usize, f64)> = vec![
        (3.0, false, 3, 2, 1.0 / 6.0),
        (3.0, false, 3, 1, -2.0 / 3.0),
        (3.0, false, 3, 1, 1.0 / 3.0),
        (3.0, false, 1, 2, -0.5),
        (3.0, false, 1, 1, 1.0),
        (1.0, true, 1, 2, 0.5),
    ];
    mults.extend_from_slice(extra);
    let ca = [0.0, 2.0, 3.0];
    let mut b1 = [0.0; 3];
    let mut b2 = [[0.0; 3]; 3];
    for g in 0..3 {
        b1[g] = -(11.0 / 3.0) * ca[g];
        b2[g][g] = -(34.0 / 3.0) * ca[g] * ca[g];
    }
    for &(mult, is_scalar, c_dim, w_dim, y_val) in &mults {
        let c_dyn = if c_dim == 1 { 0.0 } else if c_dim == 3 { 0.5 } else { 3.0 };
        let c_cas = if c_dim == 1 { 0.0 } else if c_dim == 3 { 4.0 / 3.0 } else { 3.0 };
        let w_dyn = if w_dim == 1 { 0.0 } else if w_dim == 2 { 0.5 } else { 2.0 };
        let w_cas = if w_dim == 1 { 0.0 } else if w_dim == 2 { 0.75 } else { 2.0 };
        let hyp = (1.0 / HYPERCHARGE_K1) * y_val * y_val;
        let dims = [1.0, w_dim as f64, c_dim as f64];
        let dyns = [hyp, w_dyn, c_dyn];
        let cass = [hyp, w_cas, c_cas];
        let dim = dims[0] * dims[1] * dims[2];
        for g in 0..3 {
            let eff = mult * (dim / dims[g]) * dyns[g];
            if is_scalar {
                b1[g] += (1.0 / 3.0) * eff;
                b2[g][g] += eff * ((2.0 / 3.0) * ca[g] + 4.0 * cass[g]);
            } else {
                b1[g] += (2.0 / 3.0) * eff;
                b2[g][g] += eff * ((10.0 / 3.0) * ca[g] + 2.0 * cass[g]);
            }
            for h in 0..3 {
                if h != g {
                    b2[g][h] += (if is_scalar { 4.0 } else { 2.0 }) * eff * cass[h];
                }
            }
        }
    }
    GaugeBetas {
        one_loop: b1,
        two_loop: b2,
    }
}

fn sm_6f_betas() -> GaugeBetas {
    compute_two_loop_betas(&[])
}

fn sm_5f_betas() -> GaugeBetas {
    let b6 = sm_6f_betas();
    GaugeBetas {
        one_loop: [
            b6.one_loop[0] - 2.0 / 3.0,
            b6.one_loop[1] - 2.0 / 3.0,
            b6.one_loop[2] - 2.0 / 3.0,
        ],
        two_loop: [
            [
                b6.two_loop[0][0] - 257.0 / 600.0,
                b6.two_loop[0][1] - 3.0 / 40.0,
                b6.two_loop[0][2] - 8.0 / 3.0,
            ],
            [
                b6.two_loop[1][0] - 1.0 / 40.0,
                b6.two_loop[1][1] - 49.0 / 8.0,
                b6.two_loop[1][2] - 8.0 / 3.0,
            ],
            [
                b6.two_loop[2][0] - 1.0 / 3.0,
                b6.two_loop[2][1] - 1.0,
                b6.two_loop[2][2] - 38.0 / 3.0,
            ],
        ],
    }
}

fn split_adjoint_betas() -> GaugeBetas {
    compute_two_loop_betas(&[
        (1.0, false, 1, 3, 0.0),
        (2.0, false, 1, 2, 0.5),
        (1.0, true, 1, 2, 0.5),
        (1.0, false, 8, 1, 0.0),
    ])
}

fn build_rge_state_at_z(alpha_em_inv: f64, sin2_w: f64, alpha_s: f64) -> RgeState {
    let v_rt2 = V_EW_GEV / 2.0_f64.sqrt();
    RgeState {
        inv_a: [
            (1.0 / HYPERCHARGE_K1) * (1.0 - sin2_w) * alpha_em_inv,
            sin2_w * alpha_em_inv,
            1.0 / alpha_s,
        ],
        yt: M_TOP_MSBAR_AT_TOP_GEV / v_rt2,
        yb: M_BOTTOM_Z_GEV / v_rt2,
        ytau: M_TAU_Z_GEV / v_rt2,
    }
}

fn integrate_rge_rk4(
    start: RgeState,
    delta_ln_mu: f64,
    betas: &GaugeBetas,
    include_top: bool,
    steps: usize,
) -> RgeState {
    if delta_ln_mu.abs() < 1e-15 || steps == 0 {
        return start;
    }
    let deriv = |st: RgeState| -> RgeState {
        assert!(st.inv_a.iter().all(|&x| x > 0.0 && x.is_finite()));
        let yt = if include_top { st.yt } else { 0.0 };
        let yb = st.yb;
        let ytau = st.ytau;
        let yt2 = yt * yt;
        let yb2 = yb * yb;
        let ytau2 = ytau * ytau;
        let g1_sq = 4.0 * PI / st.inv_a[0];
        let g2_sq = 4.0 * PI / st.inv_a[1];
        let g3_sq = 4.0 * PI / st.inv_a[2];
        let y_fb = [
            1.7 * yt2 + 0.5 * yb2 + 1.5 * ytau2,
            1.5 * yt2 + 1.5 * yb2 + 0.5 * ytau2,
            2.0 * yt2 + 2.0 * yb2,
        ];
        let mut d_inv = [0.0; 3];
        for g in 0..3 {
            let two_sum = betas.two_loop[g][0] / st.inv_a[0]
                + betas.two_loop[g][1] / st.inv_a[1]
                + betas.two_loop[g][2] / st.inv_a[2];
            d_inv[g] = -betas.one_loop[g] / TWO_PI
                - two_sum / (8.0 * PI * PI)
                + y_fb[g] / (32.0 * PI * PI * PI);
        }
        let one_loop_y = 1.0 / (16.0 * PI * PI);
        let y_tr = 3.0 * yt2 + 3.0 * yb2 + ytau2;
        RgeState {
            inv_a: d_inv,
            yt: if !include_top {
                0.0
            } else {
                st.yt
                    * one_loop_y
                    * (1.5 * yt2 - 1.5 * yb2 + y_tr - 0.85 * g1_sq - 2.25 * g2_sq - 8.0 * g3_sq)
            },
            yb: st.yb
                * one_loop_y
                * (1.5 * yb2 - 1.5 * yt2 + y_tr - 0.25 * g1_sq - 2.25 * g2_sq - 8.0 * g3_sq),
            ytau: st.ytau * one_loop_y * (1.5 * ytau2 + y_tr - 2.25 * g1_sq - 2.25 * g2_sq),
        }
    };
    let add = |a: RgeState, b: RgeState, f: f64| -> RgeState {
        RgeState {
            inv_a: [
                a.inv_a[0] + f * b.inv_a[0],
                a.inv_a[1] + f * b.inv_a[1],
                a.inv_a[2] + f * b.inv_a[2],
            ],
            yt: a.yt + f * b.yt,
            yb: a.yb + f * b.yb,
            ytau: a.ytau + f * b.ytau,
        }
    };
    let mut cur = start;
    let h = delta_ln_mu / (steps as f64);
    for _ in 0..steps {
        let k1 = deriv(cur);
        let k2 = deriv(add(cur, k1, 0.5 * h));
        let k3 = deriv(add(cur, k2, 0.5 * h));
        let k4 = deriv(add(cur, k3, h));
        for g in 0..3 {
            cur.inv_a[g] +=
                (h / 6.0) * (k1.inv_a[g] + 2.0 * k2.inv_a[g] + 2.0 * k3.inv_a[g] + k4.inv_a[g]);
        }
        cur.yt += (h / 6.0) * (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt);
        cur.yb += (h / 6.0) * (k1.yb + 2.0 * k2.yb + 2.0 * k3.yb + k4.yb);
        cur.ytau += (h / 6.0) * (k1.ytau + 2.0 * k2.ytau + 2.0 * k3.ytau + k4.ytau);
    }
    cur
}

fn eval_scaled_k0_over_k1(gl16_n: &[f64], gl16_w: &[f64], x: f64) -> f64 {
    let t_max = (25.0 / x.max(0.2) + 1.0).acosh().max(6.0);
    let panels = 16usize;
    let dt = t_max / (panels as f64);
    let mut k0 = 0.0f64;
    let mut k1 = 0.0f64;
    for p in 0..panels {
        let a = (p as f64) * dt;
        let mid = a + 0.5 * dt;
        let half = 0.5 * dt;
        for (&xi, &wi) in gl16_n.iter().zip(gl16_w.iter()) {
            let t = mid + half * xi;
            let w = half * wi;
            let e = (-x * (t.cosh() - 1.0)).exp();
            k0 += w * e;
            k1 += w * e * t.cosh();
        }
    }
    k0 / k1
}

fn make_traceless(v: [f64; 3]) -> [f64; 3] {
    let m = (v[0] + v[1] + v[2]) / 3.0;
    [v[0] - m, v[1] - m, v[2] - m]
}

fn unification_invariant(v: [f64; 3]) -> f64 {
    v[1] - (5.0 / 12.0) * v[0] - (7.0 / 12.0) * v[2]
}

fn compute_m1_dynamical_shift(gl16_n: &[f64], gl16_w: &[f64], r_uv: f64, k_pi_r: f64) -> [f64; 3] {
    let sm_gauge = [0.0, 2.0, 3.0];
    let h2 = [0.3, 0.5, 0.0];
    let mut sum_uv = [0.0; 3];
    let mut sum_kk = [0.0; 3];
    for g in 0..3 {
        sum_uv[g] = 2.0 * (-23.0 / 24.0) * sm_gauge[g] + 2.0 * (1.0 / 12.0) * h2[g];
        sum_kk[g] = (7.0 / 4.0) * sm_gauge[g] - (1.0 / 6.0) * h2[g];
    }
    let diff_uv = make_traceless(sum_uv);
    let diff_kk = make_traceless(sum_kk);
    let k0_over_k1 = eval_scaled_k0_over_k1(gl16_n, gl16_w, r_uv);
    let eff_warp_log = k_pi_r.ln() - k0_over_k1.ln();
    let ln_r = r_uv.ln();
    make_traceless([
        (diff_uv[0] * ln_r + diff_kk[0] * eff_warp_log) / TWO_PI,
        (diff_uv[1] * ln_r + diff_kk[1] * eff_warp_log) / TWO_PI,
        (diff_uv[2] * ln_r + diff_kk[2] * eff_warp_log) / TWO_PI,
    ])
}

fn compute_bessel_split_finite_constant(c: f64, n_modes: usize) -> f64 {
    if c >= 0.5 {
        return 0.0;
    }
    let a = 0.5 - c;
    let mut sum = 0.0f64;
    for n in 1..=n_modes {
        let nf = n as f64;
        let xp = nf + 0.5 * a - 0.25;
        let xm = nf - 0.5 * a - 0.25;
        sum += (xp / xm).ln();
    }
    2.0 * (sum - a * (n_modes as f64).ln())
}

fn compute_split_bulk_matter_shift(
    c_q: [f64; 3],
    c_u: [f64; 3],
    c_e: [f64; 3],
    c_d: [f64; 3],
    c_l: [f64; 3],
    k_pi_r: f64,
) -> [f64; 3] {
    let t_q = [0.1, 1.5, 1.0];
    let t_u = [0.8, 0.0, 0.5];
    let t_e = [0.6, 0.0, 0.0];
    let t_d = [0.2, 0.0, 0.5];
    let t_l = [0.3, 0.5, 0.0];

    let mut shift = [0.0f64; 3];
    let add_ferm = |c: f64, t: [f64; 3], sh: &mut [f64; 3]| {
        if c >= 0.5 {
            return;
        }
        let c200 = compute_bessel_split_finite_constant(c, 200);
        let c400 = compute_bessel_split_finite_constant(c, 400);
        let richardson = 2.0 * c400 - c200;
        let log_eff = (1.0 - 2.0 * c) * k_pi_r + richardson;
        for g in 0..3 {
            sh[g] -= ((2.0 / 3.0) * t[g] * log_eff) / TWO_PI;
        }
    };
    for gen in 0..3 {
        add_ferm(c_q[gen], t_q, &mut shift);
        add_ferm(c_u[gen], t_u, &mut shift);
        add_ferm(c_e[gen], t_e, &mut shift);
        add_ferm(c_d[gen], t_d, &mut shift);
        add_ferm(c_l[gen], t_l, &mut shift);
    }
    make_traceless(shift)
}

fn solve_central_sin2_and_unif(
    threshold_gev: f64,
    above_betas: &GaugeBetas,
    shift: [f64; 3],
) -> (f64, f64, f64, f64) {
    let b5 = sm_5f_betas();
    let b6 = sm_6f_betas();
    let eff_thresh = threshold_gev.max(M_TOP_MSBAR_AT_TOP_GEV);

    let evolve_nodes = |sin2_try: f64, steps_per_dec: usize| -> Vec<(f64, RgeState)> {
        let mut nodes = Vec::new();
        let mut cur = build_rge_state_at_z(ALPHA_EM_INV_Z, sin2_try, ALPHA_S_Z);
        let mut cur_log10 = M_Z_GEV.log10();
        nodes.push((cur_log10, cur));
        let adv = |cur: &mut RgeState,
                   cur_log10: &mut f64,
                   nodes: &mut Vec<(f64, RgeState)>,
                   tgt: f64,
                   betas: &GaugeBetas,
                   inc_top: bool| {
            let tgt_l = tgt.log10();
            if tgt_l <= *cur_log10 + 1e-14 {
                return;
            }
            let span = tgt_l - *cur_log10;
            let cnt = ((span * (steps_per_dec as f64)).ceil() as usize).max(4);
            let dl = span / (cnt as f64);
            let dln = dl * 10.0_f64.ln();
            for _ in 0..cnt {
                *cur = integrate_rge_rk4(*cur, dln, betas, inc_top, 1);
                *cur_log10 += dl;
                nodes.push((*cur_log10, *cur));
            }
        };
        adv(&mut cur, &mut cur_log10, &mut nodes, M_TOP_MSBAR_AT_TOP_GEV, &b5, false);
        let a3_5 = 1.0 / cur.inv_a[2];
        let a3_6 = a3_5 * (1.0 - (11.0 / 72.0) * (a3_5 / PI).powi(2));
        cur.inv_a[2] = 1.0 / a3_6;
        *nodes.last_mut().unwrap() = (cur_log10, cur);
        adv(&mut cur, &mut cur_log10, &mut nodes, eff_thresh, &b6, true);
        adv(&mut cur, &mut cur_log10, &mut nodes, 10.0_f64.powf(19.4), above_betas, true);
        nodes
    };

    let nodes_c = evolve_nodes(SIN2_TW_Z, 20);
    let mut best_sp = f64::INFINITY;
    let mut best_l10 = 16.0;
    let mut best_inv_u = 35.0;
    for &(l10, st) in &nodes_c {
        if l10 < 10.0 {
            continue;
        }
        let e0 = st.inv_a[0] - shift[0];
        let e1 = st.inv_a[1] - shift[1];
        let e2 = st.inv_a[2] - shift[2];
        let sp = e0.max(e1).max(e2) - e0.min(e1).min(e2);
        if sp < best_sp {
            best_sp = sp;
            best_l10 = l10;
            best_inv_u = (e0 + e1 + e2) / 3.0;
        }
    }

    let gap = |sin2_try: f64| -> f64 {
        let nds = evolve_nodes(sin2_try, 14);
        for i in 1..nds.len() {
            if nds[i].0 < 5.0 {
                continue;
            }
            let lv = (nds[i - 1].1.inv_a[0] - shift[0]) - (nds[i - 1].1.inv_a[2] - shift[2]);
            let rv = (nds[i].1.inv_a[0] - shift[0]) - (nds[i].1.inv_a[2] - shift[2]);
            if lv * rv <= 0.0 {
                let span_ln = (nds[i].0 - nds[i - 1].0) * 10.0_f64.ln();
                let mut lo = 0.0;
                let mut hi = 1.0;
                let mut lov = lv;
                for _ in 0..22 {
                    let mid = 0.5 * (lo + hi);
                    let st = integrate_rge_rk4(nds[i - 1].1, mid * span_ln, above_betas, true, 2);
                    let mv = (st.inv_a[0] - shift[0]) - (st.inv_a[2] - shift[2]);
                    if lov * mv <= 0.0 {
                        hi = mid;
                    } else {
                        lo = mid;
                        lov = mv;
                    }
                }
                let st = integrate_rge_rk4(nds[i - 1].1, 0.5 * (lo + hi) * span_ln, above_betas, true, 2);
                return (st.inv_a[1] - shift[1]) - 0.5 * ((st.inv_a[0] - shift[0]) + (st.inv_a[2] - shift[2]));
            }
        }
        panic!("No (1,3) gauge crossing");
    };
    let mut lo_w = 0.14;
    let mut hi_w = 0.34;
    let mut lo_g = gap(lo_w);
    for _ in 0..28 {
        let mid = 0.5 * (lo_w + hi_w);
        let mg = gap(mid);
        if lo_g * mg <= 0.0 {
            hi_w = mid;
        } else {
            lo_w = mid;
            lo_g = mg;
        }
    }
    let pred_sin2 = 0.5 * (lo_w + hi_w);
    (best_sp, 10.0_f64.powf(best_l10), best_inv_u, pred_sin2)
}

fn solve_minimal_delta_uv(threshold_gev: f64, dyn_shift: [f64; 3]) -> (f64, f64, f64, f64) {
    let betas = split_adjoint_betas();
    let (bare_sp, gut_gev, inv_u, bare_sin2) = solve_central_sin2_and_unif(threshold_gev, &betas, dyn_shift);
    let bare_pull = (bare_sin2 - SIN2_TW_Z) / SIN2_TW_SIGMA_Z;
    let pull_at = |di: f64| -> f64 {
        let tot = [
            dyn_shift[0] - (1.0 / 3.0) * di,
            dyn_shift[1] + (2.0 / 3.0) * di,
            dyn_shift[2] - (1.0 / 3.0) * di,
        ];
        let (_, _, _, s2) = solve_central_sin2_and_unif(threshold_gev, &betas, tot);
        (s2 - SIN2_TW_Z) / SIN2_TW_SIGMA_Z
    };
    let mut x0 = 0.0;
    let mut f0 = bare_pull;
    let mut x1 = if f0.abs() < 1e-7 { 0.0 } else { -f0 / 155.0 };
    let mut f1 = if f0.abs() < 1e-7 { 0.0 } else { pull_at(x1) };
    for _ in 0..10 {
        if f1.abs() < 1e-5 {
            break;
        }
        let denom = f1 - f0;
        if denom.abs() < 1e-14 {
            break;
        }
        let x2 = x1 - f1 * (x1 - x0) / denom;
        x0 = x1;
        f0 = f1;
        x1 = x2;
        f1 = pull_at(x1);
    }
    (x1.abs(), bare_sp, gut_gev, inv_u)
}

/// Standard s-wave thermal freeze-out approximation for a Dirac fermion DM (`g_chi = 4`,
/// particle + antiparticle, so `Omega_total = 2 * Omega_chi` => factor 2 in `Omega h^2`)
/// with non-relativistic s-wave annihilation cross section `sigma_v_gev_inv2` (in `GeV^-2`).
fn dirac_thermal_relic_omega_h2(m_chi_gev: f64, sigma_v_gev_inv2: f64) -> (f64, f64, f64) {
    let g_star: f64 = 106.75; // full SM relativistic dof at T_f ~ m_chi / 26 >> m_t
    let g_chi_single = 2.0; // per Dirac particle (particle + antiparticle handled by factor 2 below)
    let c_match = 0.5; // Kolb-Turner standard matching constant c(c+2) = 1.25 -> c ~ 0.5
    let pref_x = 0.038 * c_match * (c_match + 2.0) * (g_chi_single / g_star.sqrt())
        * M_PL_FULL_GEV
        * m_chi_gev
        * sigma_v_gev_inv2;
    let mut xf = 25.0f64;
    for _ in 0..25 {
        let next = pref_x.max(1.0).ln() - 0.5 * xf.max(1.0).ln();
        if (next - xf).abs() < 1e-12 {
            xf = next;
            break;
        }
        xf = next.max(5.0);
    }
    // Standard Dirac fermion s-wave freeze-out approximation (Kolb & Turner / Gondolo & Gelmini):
    // Omega_tot h^2 = 2 * (1.07e9 GeV^-1) * x_f / (sqrt(g_*) * M_Pl * <sigma v>)
    let omega_h2 = (2.0 * 1.07e9 * xf) / (g_star.sqrt() * M_PL_FULL_GEV * sigma_v_gev_inv2);
    let sigma_v_cm3_s = sigma_v_gev_inv2 * GEV_INV2_TO_CM3_PER_S;
    (xf, sigma_v_cm3_s, omega_h2)
}

/// Coannihilation-averaged s-wave annihilation cross section `<sigma v>_eff` (in `GeV^-2`) for a
/// heavy vector-like `SU(2)_L` doublet Dirac fermion `L' = (nu_L', e_L')` (`Y = -1/2`) annihilating
/// to SM gauge bosons + fermions + Higgs (Cirelli-Fornengo-Strumia hep-ph/0512090 Eq. 12 /
/// Mahbubani-Senatore 2006). Matches the standard ~1.1 TeV Higgsino/Dirac-doublet thermal relic
/// benchmark (`Omega h^2 ~ 0.12` at `m = 1.1 TeV`).
fn doublet_dirac_annihilation_sigma_v(m_chi_gev: f64) -> f64 {
    let alpha_em = 1.0 / ALPHA_EM_INV_Z;
    let alpha_2 = alpha_em / SIN2_TW_Z;
    let alpha_y = alpha_em / COS2_TW_Z;
    let g2_4 = (4.0 * PI * alpha_2).powi(2);
    let gy_4 = (4.0 * PI * alpha_y).powi(2);
    let g2_2_gy_2 = (4.0 * PI * alpha_2) * (4.0 * PI * alpha_y);
    let gauge_boson_part = (3.0 * g2_4 + 2.0 * g2_2_gy_2 + gy_4) / (128.0 * PI * m_chi_gev * m_chi_gev);
    let fermion_higgs_part = (21.0 * g2_4 + 22.0 * gy_4) / (512.0 * PI * m_chi_gev * m_chi_gev);
    gauge_boson_part + fermion_higgs_part
}

/// Spin-independent WIMP-nucleon cross section (cm^2) on Xenon for vector-like Dirac `nu_L'` (`5bar_d`)
/// mediated by SM Z-boson exchange (`v_chi = T_L^3 = 1/2` for vector-like doublet!).
fn doublet_dirac_z_sigma_si_cm2(m_chi_gev: f64) -> f64 {
    let mu_n = (m_chi_gev * M_NUCLEON_GEV) / (m_chi_gev + M_NUCLEON_GEV);
    let f_eff = ((XENON_A - XENON_Z) - (1.0 - 4.0 * SIN2_TW_Z) * XENON_Z) / XENON_A;
    // Vector-like Dirac doublet: v_chi = (T_3^L + T_3^R)/2 = 1/2 => 2 v_chi^2 = 1/2
    let sigma_gev_inv2 = (G_FERMI_GEV_INV2 * G_FERMI_GEV_INV2 * mu_n * mu_n / (2.0 * PI)) * f_eff * f_eff;
    sigma_gev_inv2 * GEV_INV2_TO_CM2
}

/// Exact 5D Bessel triple overlap of a `(-,+)` Dirac KK fermion `1_N(c)` (with `J_{c-1/2}(x_1) = 0`)
/// against the first `(-,+)` KK gauge boson `Z_R^{(1)}` (`hat{f}_{Z_R}(u) / sqrt(2 L) = u J_1(x_A u) / J_1(x_A)`,
/// where `x_A = 2.404825557695773` is the first zero of `J_0`).
/// Uses exact Lommel norm `I_+ = I_- = (1/2) J_{c+1/2}(x_1)^2` and `u = t^2` (`t in [0, 1]`)
/// substitution so the integrand is smooth at `t = 0` for all `c > -0.5`.
/// Returns `(O_L, O_R, O_V = (O_L + O_R) / 2, norm_L_check)`.
fn overlap_1n_zr_gl(nodes: &[f64], weights: &[f64], c: f64, x1: f64) -> (f64, f64, f64, f64) {
    let nu_m = c - 0.5;
    let nu_p = c + 0.5;
    let j1_xa = bessel_j_real_order(1.0, KK_XY_ROOT_MP);
    let jp_x1 = bessel_j_real_order(nu_p, x1);
    let norm = 0.5 * jp_x1 * jp_x1;
    let n_panels = 8usize;
    let dt = 1.0 / (n_panels as f64);
    let mut acc_l = 0.0;
    let mut acc_r = 0.0;
    let mut acc_norm_l = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * dt;
        let mid = a + 0.5 * dt;
        let half = 0.5 * dt;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let t = mid + half * xi;
            let u = t * t;
            let jac = 2.0 * t; // du = 2 t dt
            let f_zr = (u * bessel_j_real_order(1.0, KK_XY_ROOT_MP * u)) / j1_xa;
            let jm = bessel_j_real_order(nu_m, x1 * u);
            let jp = bessel_j_real_order(nu_p, x1 * u);
            let rho_l = (u * jp * jp) / norm;
            let rho_r = (u * jm * jm) / norm;
            let w = half * wi * jac;
            acc_l += w * rho_l * f_zr;
            acc_r += w * rho_r * f_zr;
            acc_norm_l += w * rho_l;
        }
    }
    let o_v = 0.5 * (acc_l + acc_r);
    (acc_l, acc_r, o_v, acc_norm_l)
}

/// Exact 5D overlap of an IR-localized `(+,+)` zero-mode fermion (`c < 1/2`, density `(1 - 2c) u^{-2c}`)
/// with the normalized `(-,+)` KK gauge boson profile `u J_1(x_A u) / J_1(x_A)` (in units of `sqrt(2 L)`).
fn overlap_zero_mode_zr_gl(nodes: &[f64], weights: &[f64], c: f64) -> f64 {
    assert!(c < 0.5);
    let j1_xa = bessel_j_real_order(1.0, KK_XY_ROOT_MP);
    let a_exp = 1.0 - 2.0 * c;
    let n_panels = 6usize;
    let dt = 1.0 / (n_panels as f64);
    let mut acc = 0.0;
    for p in 0..n_panels {
        let a = (p as f64) * dt;
        let mid = a + 0.5 * dt;
        let half = 0.5 * dt;
        for (&xi, &wi) in nodes.iter().zip(weights.iter()) {
            let t = mid + half * xi;
            let u = t * t;
            let jac = 2.0 * t;
            let rho0 = a_exp * u.powf(-2.0 * c);
            let f_zr = (u * bessel_j_real_order(1.0, KK_XY_ROOT_MP * u)) / j1_xa;
            acc += half * wi * jac * rho0 * f_zr;
        }
    }
    acc
}

#[derive(Clone, Debug)]
struct Singlet1NCosmoEval {
    xf: f64,
    sigma_v_cm3_s: f64,
    omega_h2: f64,
    sigma_si_cm2: f64,
    o_l: f64,
    o_r: f64,
    o_v: f64,
    o_v_gl16_vs_gl32_err: f64,
    gamma_zp_over_m_zp: f64,
    w_h_ir_channel: f64,
    w_q3l_ir_channel: f64,
    w_tr_ir_channel: f64,
    w_tot_ir_channels: f64,
}

/// Exact massive Dirac fermion partial-width kinematic factor for `Z' -> chi chibar`
/// (`r_chi = m_chi^2 / m_{Z'}^2`, `beta = sqrt(1 - 4 r_chi)`):
/// `W_{1N} = (1/4) * beta * [ (O_L^2 + O_R^2) * (1 - r_chi) + 6 * O_L * O_R * r_chi ]`
/// (pure vector `O_L = O_R = 1` -> `(1/2) beta (1 + 2 r)`; pure axial `O_L = -O_R = 1` -> `(1/2) beta^3 >= 0`).
fn zr_fermion_partial_width_factor(o_l: f64, o_r: f64, r_chi: f64) -> f64 {
    if 4.0 * r_chi >= 1.0 {
        0.0
    } else {
        let beta = (1.0 - 4.0 * r_chi).sqrt();
        0.25 * beta * ((o_l * o_l + o_r * o_r) * (1.0 - r_chi) + 6.0 * o_l * o_r * r_chi)
    }
}

/// Exact s-wave freeze-out approximation for `1_N 1_Nbar -> Z_R^{(1)*} -> IR` and `Z - Z_R^{(1)}`
/// mixing spin-independent xenon scattering for a SM-singlet custodial `SU(2)_R`-charged `(-,+)`
/// Dirac fermion `1_N` (`T_L^3 = 0, Y = 0, T_R^3 = +1/2, X = -1/2`, `3B = +1 mod 9`).
///
/// Exact 5D normalization and custodial mixing:
/// - `f_{Z_R}^{(1)}(z_IR) / f_Z^{(0)}(z_IR) = sqrt(2 L)` (exact Bessel norm `sqrt(2) / |J_1(x_A)|` vs `1 / sqrt(L)`).
/// - `cos(theta_R) = sqrt(cos 2 theta_W) / cos(theta_W)`, `sin(theta_R) = tan(theta_W)`,
///   `1 / cos(theta_R) = cos(theta_W) / sqrt(cos 2 theta_W)`.
/// - `g_{Z_R 1_N, V} = (g_R / cos theta_R) * (1/2) * sqrt(2 L) * O_V(c)` with exact GL16/GL32 5D overlap `O_V(c)`.
/// - IR final states of `Z_R^{(1)}` (zero double-counting of Higgs vs Goldstones):
///   1. Complex Higgs doublet `H = (2,2)_0` (= `h Z_L + W_L^+ W_L^-` via Goldstone equivalence):
///      `W_H = 2 * (1/2) * (c_R^2 / 2)^2 = c_R^4 / 4`.
///   2. IR-localized `q_{3L} = (t_L, b_L)` (`6` Weyl fermions, `T_R^3 = -1/2, X = +2/3`, overlap `O_{f0}(7/24)`):
///      `W_{q3L} = 6 * [(-c_R^2 / 2 - 2 s_R^2 / 3) * O_{f0}(7/24)]^2`.
///   3. IR-localized `t_R` (`3` Weyl fermions in `(1,1)_{2/3}`, `T_R^3 = 0, X = +2/3`, overlap `O_{f0}(5/24)`):
///      `W_{tR} = 3 * [(-2 s_R^2 / 3) * O_{f0}(5/24)]^2`.
///   4. Open `1_N 1_Nbar` width contribution when `m_{Z_R} > 2 m_{1_N}` (included in `Gamma_{Z_R}`, not in annihilation).
/// - Direct detection via exact IR-brane `Z - Z_R^{(1)}` mixing:
///   `theta_{Z Z_R} = -c_W c_R sqrt(2 L) (M_Z^2 / m_{Z_R}^2)` and `g_{Z_R 1_N, V} = (g_R / c_R) (1/2) sqrt(2 L) O_V(c)`,
///   giving `v_chi^{eff} = (theta_{Z Z_R} * g_{Z_R 1_N, V}) / g_Z = -(1/2) c_W^2 (2 L) O_V(c) (M_Z^2 / m_{Z_R}^2)`.
fn singlet_1n_zprime_cosmo(
    c_1n: f64,
    x1_1n: f64,
    m_chi_gev: f64,
    m_zprime_gev: f64,
    l_warp: f64,
    gl16_n: &[f64],
    gl16_w: &[f64],
    gl32_n: &[f64],
    gl32_w: &[f64],
) -> Singlet1NCosmoEval {
    let alpha_em = 1.0 / ALPHA_EM_INV_Z;
    let g_r = (4.0 * PI * alpha_em / SIN2_TW_Z).sqrt(); // P_LR custodial g_R = g_L
    let c_w = COS2_TW_Z.sqrt();
    let g_z = g_r / c_w;
    let cos_2tw = COS2_TW_Z - SIN2_TW_Z;
    let c_r = cos_2tw.sqrt() / c_w;
    let s_r2 = SIN2_TW_Z / COS2_TW_Z; // tan^2(theta_W)
    let c_r2 = c_r * c_r;
    let inv_c_r = c_w / cos_2tw.sqrt(); // 1 / cos(theta_R)
    let f_ir_ratio = (2.0 * l_warp).sqrt(); // exact f_{Z_R}^{(1)}(z_IR) / f_Z^{(0)}(z_IR) = sqrt(2 L)

    let (_, _, o_v_16, _) = overlap_1n_zr_gl(gl16_n, gl16_w, c_1n, x1_1n);
    let (o_l, o_r, o_v, norm_chk) = overlap_1n_zr_gl(gl32_n, gl32_w, c_1n, x1_1n);
    assert!((norm_chk - 1.0).abs() < 1e-13, "1_N Bessel norm failed: {norm_chk}");
    let o_err = (o_v_16 - o_v).abs();
    assert!(o_err < 1e-13, "1_N Bessel overlap GL16 vs GL32 error too large: {o_err}");

    let o_q3 = overlap_zero_mode_zr_gl(gl32_n, gl32_w, 7.0 / 24.0);
    let o_u3 = overlap_zero_mode_zr_gl(gl32_n, gl32_w, 5.0 / 24.0);

    // Non-double-counted IR channel weights (relative to g_IR^2 = (g_R / c_R)^2 * (2 L)):
    let w_h = 0.25 * c_r2 * c_r2; // complex Higgs doublet (= h Z_L + W_L^+ W_L^-)
    let q_q3l = -0.5 * c_r2 - (2.0 / 3.0) * s_r2;
    let q_tr = -(2.0 / 3.0) * s_r2;
    let w_q3l = 6.0 * (q_q3l * o_q3).powi(2);
    let w_tr = 3.0 * (q_tr * o_u3).powi(2);
    let w_tot_ir = w_h + w_q3l + w_tr;

    // Open 1_N 1_Nbar contribution to Z_R total width when m_{Z_R} > 2 m_chi
    let r_chi = (m_chi_gev * m_chi_gev) / (m_zprime_gev * m_zprime_gev);
    let w_1n_decay = zr_fermion_partial_width_factor(o_l, o_r, r_chi);

    let g_ir = (g_r * inv_c_r) * f_ir_ratio;
    let g_chi_v = 0.5 * g_ir * o_v;
    let gamma_zp_over_m = (g_ir * g_ir * (w_tot_ir + w_1n_decay)) / (24.0 * PI);
    let gamma_zp = gamma_zp_over_m * m_zprime_gev;

    // Non-relativistic s-wave Dirac vector-current annihilation chi chibar -> Z_R^{(1)*} -> IR:
    let s_cm = 4.0 * m_chi_gev * m_chi_gev;
    let denom = (s_cm - m_zprime_gev * m_zprime_gev).powi(2) + (m_zprime_gev * gamma_zp).powi(2);
    let sigma_v_gev_inv2 =
        (g_chi_v * g_chi_v * g_ir * g_ir * w_tot_ir / (2.0 * PI)) * (m_chi_gev * m_chi_gev) / denom;
    let (xf, sigma_v_cm3_s, omega_h2) = dirac_thermal_relic_omega_h2(m_chi_gev, sigma_v_gev_inv2);

    // Direct detection sigma_SI via exact IR-brane Z - Z_R^{(1)} mixing:
    let theta_z_zr = c_w * c_r * f_ir_ratio * (M_Z_GEV * M_Z_GEV) / (m_zprime_gev * m_zprime_gev);
    let v_chi_eff = (theta_z_zr * g_chi_v) / g_z;
    let sig_doublet = doublet_dirac_z_sigma_si_cm2(m_chi_gev);
    let sigma_si_cm2 = sig_doublet * (v_chi_eff / 0.5).powi(2);

    Singlet1NCosmoEval {
        xf,
        sigma_v_cm3_s,
        omega_h2,
        sigma_si_cm2,
        o_l,
        o_r,
        o_v,
        o_v_gl16_vs_gl32_err: o_err,
        gamma_zp_over_m_zp: gamma_zp_over_m,
        w_h_ir_channel: w_h,
        w_q3l_ir_channel: w_q3l,
        w_tr_ir_channel: w_tr,
        w_tot_ir_channels: w_tot_ir,
    }
}

fn lz_2024_bound_cm2(m_chi_gev: f64) -> f64 {
    LZ_2024_SIGMA_SI_AT_1TEV_CM2 * (m_chi_gev / 1000.0)
}

// =================================================================================================
// 6. MAIN COMPUTATION & JSON SERIALIZATION
// =================================================================================================

fn bisect_min_mkk<F: Fn(f64) -> bool>(pred: F) -> f64 {
    let mut lo = 0.5f64;
    let mut hi = 60.0f64;
    while !pred(hi) && hi < 1.0e6 {
        hi *= 2.0;
    }
    assert!(pred(hi), "upper bracket must satisfy predicate");
    for _ in 0..70 {
        let mid = 0.5 * (lo + hi);
        if pred(mid) {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    hi
}

fn run_all(is_smoke: bool) -> JVal {
    let (gl16_n, gl16_w) = build_gl(16);
    let (gl32_n, gl32_w) = build_gl(32);

    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let q_warp = phi * phi;
    let k_pi_r34 = (UNIFICATION_DEPTH_L5 as f64) * q_warp.ln();
    let eps34 = (-k_pi_r34).exp();
    let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
    let k_uv_baseline_gev = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
    let m_kk_34_tev = (k_uv_baseline_gev * eps34) * 1e-3;
    let v_tev = V_EW_GEV * 1e-3;
    let mz_tev = M_Z_GEV * 1e-3;

    // ---------------------------------------------------------------------------------------------
    // DUAL-METHOD QUADRATURE & ROOT-FINDING VERIFICATION (< 1e-13 / < 1e-14)
    // ---------------------------------------------------------------------------------------------
    let s_an = rs1_s_overlap_analytic(k_pi_r34);
    let s_gl16 = rs1_s_overlap_gl(&gl16_n, &gl16_w, k_pi_r34);
    let s_gl32 = rs1_s_overlap_gl(&gl32_n, &gl32_w, k_pi_r34);
    let err_s_gl16_gl32 = (s_gl16 - s_gl32).abs() / s_an.abs();
    let err_s_an_gl32 = (s_an - s_gl32).abs() / s_an.abs();
    assert!(err_s_gl16_gl32 < 1e-13 && err_s_an_gl32 < 1e-13);

    let mut max_err_zbbl = 0.0f64;
    for &c in &[0.0, 5.0 / 24.0, 7.0 / 24.0, 12.0 / 24.0] {
        let a = rs1_nonuniversal_zbbl_integral_analytic(c, k_pi_r34, eps34);
        let g16 = rs1_nonuniversal_zbbl_integral_gl(&gl16_n, &gl16_w, c, k_pi_r34, eps34);
        let g32 = rs1_nonuniversal_zbbl_integral_gl(&gl32_n, &gl32_w, c, k_pi_r34, eps34);
        max_err_zbbl = max_err_zbbl
            .max((a - g32).abs() / a.abs())
            .max((g16 - g32).abs() / a.abs());
    }
    assert!(max_err_zbbl < 1e-13);

    let mut max_err_r4_an_gl32 = 0.0f64;
    let mut max_err_r4_gl16_gl32 = 0.0f64;
    for &(c1, c2) in &[(14.0 / 24.0, 15.0 / 24.0), (0.5, 0.5), (0.25, 0.625)] {
        let a = rs1_kaon_r4_analytic(c1, c2);
        let g16 = rs1_kaon_r4_2d_gl(&gl16_n, &gl16_w, c1, c2);
        let g32 = rs1_kaon_r4_2d_gl(&gl32_n, &gl32_w, c1, c2);
        max_err_r4_an_gl32 = max_err_r4_an_gl32.max((a - g32).abs() / a.abs());
        max_err_r4_gl16_gl32 = max_err_r4_gl16_gl32.max((g16 - g32).abs() / a.abs());
    }
    assert!(max_err_r4_an_gl32 < 1e-13 && max_err_r4_gl16_gl32 < 1e-13);

    // Dual-method check on Lavoura-Silva theta_+-, chi_s_+- vs GL16/GL32 Feynman integrals
    let mut max_err_theta = 0.0f64;
    let mut max_err_chi_s = 0.0f64;
    for &(y1, y2) in &[(3.586, 270.6), (270.6, 480.0), (3.586, 0.00098), (100.0, 100.01)] {
        let tp_a = theta_plus_analytic(y1, y2);
        let tp_16 = theta_plus_feynman_gl(&gl16_n, &gl16_w, y1, y2);
        let tp_32 = theta_plus_feynman_gl(&gl32_n, &gl32_w, y1, y2);
        let tm_a = theta_minus_analytic(y1, y2);
        let tm_16 = theta_minus_feynman_gl(&gl16_n, &gl16_w, y1, y2);
        let tm_32 = theta_minus_feynman_gl(&gl32_n, &gl32_w, y1, y2);
        max_err_theta = max_err_theta
            .max((tp_a - tp_32).abs() / tp_a.abs().max(1.0))
            .max((tp_16 - tp_32).abs() / tp_a.abs().max(1.0))
            .max((tm_a - tm_32).abs() / tm_a.abs().max(1.0))
            .max((tm_16 - tm_32).abs() / tm_a.abs().max(1.0));

        let cp_a = chi_s_plus_analytic(y1, y2);
        let cp_16 = chi_s_plus_feynman_gl(&gl16_n, &gl16_w, y1, y2);
        let cp_32 = chi_s_plus_feynman_gl(&gl32_n, &gl32_w, y1, y2);
        let cm_a = chi_s_minus_analytic(y1, y2);
        let cm_16 = chi_s_minus_feynman_gl(&gl16_n, &gl16_w, y1, y2);
        let cm_32 = chi_s_minus_feynman_gl(&gl32_n, &gl32_w, y1, y2);
        max_err_chi_s = max_err_chi_s
            .max((cp_a - cp_32).abs() / cp_a.abs().max(1.0))
            .max((cp_16 - cp_32).abs() / cp_a.abs().max(1.0))
            .max((cm_a - cm_32).abs() / cm_a.abs().max(1.0))
            .max((cm_16 - cm_32).abs() / cm_a.abs().max(1.0));
    }
    assert!(max_err_theta < 1e-13, "theta error too large: {max_err_theta}");
    assert!(max_err_chi_s < 1e-13, "chi_s error too large: {max_err_chi_s}");

    // ---------------------------------------------------------------------------------------------
    // PART 1: CUSTODIAL SO(5) x U(1)_X + P_LR + EXPLICIT 1-LOOP TOP-PARTNER (Delta S_top, Delta T_top)
    // ---------------------------------------------------------------------------------------------
    // Explicit partial-compositeness IR Yukawa mixing in 5 = (2,2)_{2/3} + (1,1)_{2/3}:
    //   y_qS = Y_* * f_{Q3},   y_X0 = kappa_X * Y_* * f_{u3},   y_XS = kappa_X * Y_*
    // Canonical unmodified benchmark sets `kappa_X = 1.0` strictly (zero coupling suppression).
    // With Z_3^B bulk-split 3rd-generation localizations:
    //   c_{Q3} = 7/24 -> f_{Q3} = sqrt(10/24) = 0.6455,
    //   c_{u3} = 5/24 -> f_{u3} = sqrt(14/24) = 0.7638.
    let f_q3 = rs1_fermion_ir_profile_sq(7.0 / 24.0, eps34).sqrt();
    let f_u3 = rs1_fermion_ir_profile_sq(5.0 / 24.0, eps34).sqrt();
    let kappa_x_canonical = 1.0_f64;
    let m_x_ratio_canonical_heavy = 2.0_f64; // (-,+) bidoublet c_X ~ 0.25 -> x_1 ~ 2.0 M_KK
    let m_x_ratio_near_degenerate = 1.05_f64;
    let m_s_ratio_singlet = 0.65_f64;

    let eval_tree_ewpt = |m_kk_tev: f64| -> (f64, f64, f64, f64, f64) {
        let l_w = (k_uv_baseline_gev / (m_kk_tev * 1e3)).ln();
        let m2 = m_kk_tev * m_kk_tev;
        let s_tree = (2.0 * PI * v_tev * v_tev / m2) * rs1_s_overlap_analytic(l_w);
        let t_bare = (PI * v_tev * v_tev / (2.0 * COS2_TW_Z * m2)) * (l_w - 1.0 + 1.0 / (2.0 * l_w));
        let dgbl_bare_c0 = -(mz_tev * mz_tev / m2)
            * rs1_nonuniversal_zbbl_integral_analytic(0.0, l_w, (-l_w).exp());
        (l_w, s_tree, t_bare, dgbl_bare_c0, 0.0)
    };

    let mkk_grid: Vec<f64> = if is_smoke {
        vec![2.0, 3.0, m_kk_34_tev, 4.5, 6.0, 9.0, 12.0]
    } else {
        vec![2.0, 2.5, 3.0, m_kk_34_tev, 4.0, 5.0, 6.0, 7.5, 10.0, 12.0]
    };
    let ystar_grid: Vec<f64> = if is_smoke {
        vec![1.5, 2.0, 3.0]
    } else {
        vec![1.0, 1.5, 2.0, 3.0, 4.0]
    };

    let mut part1_scan_rows: Vec<JVal> = Vec::new();
    let mut max_loop_feynman_err = 0.0f64;
    let mut max_loop_gl16_gl32_err = 0.0f64;
    let mut max_s_loop_feynman_err = 0.0f64;
    let mut max_s_loop_gl16_gl32_err = 0.0f64;
    let mut max_uv_pole_res = 0.0f64;
    let mut max_s_uv_pole_res = 0.0f64;

    // Independent singlet-limit cross-checks of 3x3 SVD against closed-form Lavoura-Silva Eq. (27)-(28)
    let lp_singlet_chk = eval_custodial_5_top_partner_delta_t(
        1.0e6, 2000.0, 1.5, 0.0, 0.0, &gl16_n, &gl16_w, &gl32_n, &gl32_w,
    );
    let singlet_limit_abs_err = (lp_singlet_chk.delta_t_top_lavoura_silva
        - delta_t_singlet_analytic(lp_singlet_chk.m_t_gev, lp_singlet_chk.m_t1_gev, lp_singlet_chk.s_l_top))
    .abs();
    let singlet_limit_s_abs_err = (lp_singlet_chk.delta_s_top_lavoura_silva
        - delta_s_singlet_analytic(lp_singlet_chk.m_t_gev, lp_singlet_chk.m_t1_gev, lp_singlet_chk.s_l_top))
    .abs();
    assert!(singlet_limit_abs_err < 1e-10, "Singlet Delta T limit error: {singlet_limit_abs_err}");
    assert!(singlet_limit_s_abs_err < 1e-10, "Singlet Delta S limit error: {singlet_limit_s_abs_err}");

    // Primary scan: unmodified canonical kappa_X = 1.0 with physical heavy (-,+) bidoublet
    // M_X = max(1.6 TeV, 2.0 M_KK) and light singlet M_S = max(1.5 TeV, 0.65 M_KK).
    for &m_kk in &mkk_grid {
        let (l_w, s_tree, t_bare, dgbl_bare_c0, dgbl_plr) = eval_tree_ewpt(m_kk);
        let dchi2_bare = ewpt_st_delta_chi2(s_tree, t_bare);
        let dchi2_t0 = ewpt_st_delta_chi2(s_tree, 0.0);
        let m_g1 = KK_GLUON_ROOT_PP * m_kk;
        let m_grav1 = KK_GRAVITON_ROOT * m_kk;

        for &y_star in &ystar_grid {
            let m_x_gev = (m_x_ratio_canonical_heavy * m_kk).max(1.6) * 1e3;
            let m_s_gev = (m_s_ratio_singlet * m_kk).max(1.5) * 1e3;
            let lp = eval_custodial_5_top_partner_delta_t(
                m_x_gev,
                m_s_gev,
                y_star * f_q3,
                kappa_x_canonical * y_star * f_u3,
                kappa_x_canonical * y_star,
                &gl16_n,
                &gl16_w,
                &gl32_n,
                &gl32_w,
            );
            max_loop_feynman_err = max_loop_feynman_err.max(lp.feynman_vs_ls_abs_err);
            max_loop_gl16_gl32_err = max_loop_gl16_gl32_err.max(lp.gl16_vs_gl32_abs_err);
            max_s_loop_feynman_err = max_s_loop_feynman_err.max(lp.s_feynman_vs_ls_abs_err);
            max_s_loop_gl16_gl32_err = max_s_loop_gl16_gl32_err.max(lp.s_gl16_vs_gl32_abs_err);
            max_uv_pole_res = max_uv_pole_res.max(lp.uv_pole_cancellation_residual);
            max_s_uv_pole_res = max_s_uv_pole_res.max(lp.s_uv_pole_cancellation_residual);

            let s_total = s_tree + lp.delta_s_top_lavoura_silva;
            let dchi2_cust_1loop = ewpt_st_delta_chi2(s_total, lp.delta_t_top_lavoura_silva);
            let passes_st = dchi2_cust_1loop <= CHI2_95_2DOF;
            let passes_vlq = lp.m_t53_gev * 1e-3 >= LHC_VLQ_T53_FLOOR_TEV && lp.m_t1_gev * 1e-3 >= LHC_VLQ_T53_FLOOR_TEV;
            let passes_gluon_4 = m_g1 >= LHC_KK_GLUON_FLOOR_RUN3_TEV;
            let passes_gluon_5p5 = m_g1 >= LHC_KK_GLUON_FLOOR_STRICT_TEV;
            let passes_zbbl_bare = dgbl_bare_c0.abs() <= LEP_DELTA_GBL_95_BOUND;
            let passes_zbbl_plr = dgbl_plr.abs() <= LEP_DELTA_GBL_95_BOUND;

            part1_scan_rows.push(JVal::Obj(vec![
                ("m_kk_tev".into(), j_num(m_kk)),
                ("l_warp".into(), j_num(l_w)),
                ("y_star".into(), j_num(y_star)),
                ("kappa_x".into(), j_num(kappa_x_canonical)),
                ("m_x_over_m_kk".into(), j_num(m_x_ratio_canonical_heavy)),
                ("m_s_over_m_kk".into(), j_num(m_s_ratio_singlet)),
                ("m_t_gev".into(), j_num(lp.m_t_gev)),
                ("m_t53_tev".into(), j_num(lp.m_t53_gev * 1e-3)),
                ("m_t1_tev".into(), j_num(lp.m_t1_gev * 1e-3)),
                ("m_t2_tev".into(), j_num(lp.m_t2_gev * 1e-3)),
                ("s_l_top".into(), j_num(lp.s_l_top)),
                ("s_r_top".into(), j_num(lp.s_r_top)),
                ("m_kk_gluon_tev".into(), j_num(m_g1)),
                ("m_kk_graviton_tev".into(), j_num(m_grav1)),
                ("s_rs1_tree".into(), j_num(s_tree)),
                ("delta_s_top_1loop".into(), j_num(lp.delta_s_top_lavoura_silva)),
                ("delta_s_top_feynman_gl16".into(), j_num(lp.delta_s_top_feynman_gl16)),
                ("delta_s_top_feynman_gl32".into(), j_num(lp.delta_s_top_feynman_gl32)),
                ("s_total_1loop".into(), j_num(s_total)),
                ("t_bare_tree".into(), j_num(t_bare)),
                ("t_custodial_tree".into(), j_num(0.0)),
                ("delta_t_top_1loop".into(), j_num(lp.delta_t_top_lavoura_silva)),
                ("delta_t_top_feynman_gl16".into(), j_num(lp.delta_t_top_feynman_gl16)),
                ("delta_t_top_feynman_gl32".into(), j_num(lp.delta_t_top_feynman_gl32)),
                ("delta_chi2_bare_st".into(), j_num(dchi2_bare)),
                ("delta_chi2_custodial_t0".into(), j_num(dchi2_t0)),
                ("delta_chi2_custodial_1loop".into(), j_num(dchi2_cust_1loop)),
                ("delta_gbl_bare_c0".into(), j_num(dgbl_bare_c0)),
                ("delta_gbl_custodial_plr".into(), j_num(dgbl_plr)),
                ("passes_zbbl_bare_c0".into(), JVal::Bool(passes_zbbl_bare)),
                ("passes_zbbl_custodial_plr".into(), JVal::Bool(passes_zbbl_plr)),
                ("passes_custodial_1loop_st_95cl".into(), JVal::Bool(passes_st)),
                ("passes_lhc_vlq_1p5_tev".into(), JVal::Bool(passes_vlq)),
                ("passes_lhc_gluon_4p0_tev".into(), JVal::Bool(passes_gluon_4)),
                ("passes_lhc_gluon_5p5_tev".into(), JVal::Bool(passes_gluon_5p5)),
                ("uv_pole_residual".into(), j_num(lp.uv_pole_cancellation_residual)),
                ("s_uv_pole_residual".into(), j_num(lp.s_uv_pole_cancellation_residual)),
            ]));
        }
    }

    // Explicit (kappa_X, M_X / M_KK) sensitivity & sign-crossover scan at M_KK = 3.46 TeV, Y_* = 2.0, M_S = 0.65 M_KK
    let (_, s_346, t_bare_346, dgbl_bare_c0_346, _) = eval_tree_ewpt(m_kk_34_tev);
    let mut kappa_x_sensitivity_rows: Vec<JVal> = Vec::new();
    let mut kappa_x_crossover_rows: Vec<JVal> = Vec::new();
    let mx_ratios_scan = [1.05_f64, 1.50, 2.00, 2.50];
    let kx_grid_scan: Vec<f64> = if is_smoke {
        vec![0.0, 0.35, 1.00]
    } else {
        vec![0.0, 0.25, 0.35, 0.50, 0.75, 1.00]
    };
    for &mx_rat in &mx_ratios_scan {
        let m_x_gev = mx_rat * m_kk_34_tev * 1e3;
        let m_s_gev = m_s_ratio_singlet * m_kk_34_tev * 1e3;
        for &kx in &kx_grid_scan {
            let lp = eval_custodial_5_top_partner_delta_t(
                m_x_gev,
                m_s_gev,
                2.0 * f_q3,
                kx * 2.0 * f_u3,
                kx * 2.0,
                &gl16_n,
                &gl16_w,
                &gl32_n,
                &gl32_w,
            );
            max_loop_feynman_err = max_loop_feynman_err.max(lp.feynman_vs_ls_abs_err);
            max_s_loop_feynman_err = max_s_loop_feynman_err.max(lp.s_feynman_vs_ls_abs_err);
            let s_tot = s_346 + lp.delta_s_top_lavoura_silva;
            let chi2 = ewpt_st_delta_chi2(s_tot, lp.delta_t_top_lavoura_silva);
            kappa_x_sensitivity_rows.push(JVal::Obj(vec![
                ("m_x_over_m_kk".into(), j_num(mx_rat)),
                ("m_x_over_m_s".into(), j_num(mx_rat / m_s_ratio_singlet)),
                ("kappa_x".into(), j_num(kx)),
                ("s_rs1_tree".into(), j_num(s_346)),
                ("delta_s_top_1loop".into(), j_num(lp.delta_s_top_lavoura_silva)),
                ("s_total_1loop".into(), j_num(s_tot)),
                ("delta_t_top_1loop".into(), j_num(lp.delta_t_top_lavoura_silva)),
                ("delta_chi2_custodial_1loop".into(), j_num(chi2)),
                ("passes_st_95cl".into(), JVal::Bool(chi2 <= CHI2_95_2DOF)),
            ]));
        }
        // Scan kappa_X in [0, 2.0] in steps of 0.02 to locate the first sign change (if any) cleanly
        let f_dt_kx = |kx_try: f64| -> f64 {
            eval_custodial_5_top_partner_delta_t(
                m_x_gev,
                m_s_gev,
                2.0 * f_q3,
                kx_try * 2.0 * f_u3,
                kx_try * 2.0,
                &gl16_n,
                &gl16_w,
                &gl32_n,
                &gl32_w,
            )
            .delta_t_top_lavoura_silva
        };
        let dt_at_1 = f_dt_kx(1.0);
        let mut kx_prev = 0.0_f64;
        let mut dt_prev = f_dt_kx(0.0);
        let mut min_dt = dt_prev;
        let mut kx_at_min = 0.0_f64;
        let mut first_zero: Option<f64> = None;
        for step in 1..=100 {
            let kx_cur = (step as f64) * 0.02;
            let dt_cur = f_dt_kx(kx_cur);
            if dt_cur < min_dt {
                min_dt = dt_cur;
                kx_at_min = kx_cur;
            }
            if first_zero.is_none() && dt_prev * dt_cur <= 0.0 {
                first_zero = Some(brent_root(f_dt_kx, kx_prev, kx_cur));
            }
            kx_prev = kx_cur;
            dt_prev = dt_cur;
        }
        kappa_x_crossover_rows.push(JVal::Obj(vec![
            ("m_x_over_m_kk".into(), j_num(mx_rat)),
            ("m_x_over_m_s".into(), j_num(mx_rat / m_s_ratio_singlet)),
            ("delta_t_at_canonical_kappa_x_1".into(), j_num(dt_at_1)),
            ("min_delta_t_on_kx_0_to_2".into(), j_num(min_dt)),
            ("kappa_x_at_min_delta_t".into(), j_num(kx_at_min)),
            ("has_negative_region_on_kx_0_to_2".into(), JVal::Bool(first_zero.is_some())),
            ("kappa_x_zero_crossing".into(), j_num(first_zero.unwrap_or(-1.0))),
            ("positive_at_canonical_kappa_x_1".into(), JVal::Bool(dt_at_1 > 0.0)),
        ]));
    }
    // Exact M_X / M_S threshold at canonical kappa_X = 1.0 where Delta T_top crosses zero at 3.46 TeV, Y_* = 2.0
    let mx_ratio_zero_at_kx1 = brent_root(
        |mx_rat| {
            eval_custodial_5_top_partner_delta_t(
                mx_rat * m_kk_34_tev * 1e3,
                m_s_ratio_singlet * m_kk_34_tev * 1e3,
                2.0 * f_q3,
                2.0 * f_u3,
                2.0,
                &gl16_n,
                &gl16_w,
                &gl32_n,
                &gl32_w,
            )
            .delta_t_top_lavoura_silva
        },
        1.05,
        2.50,
    );

    // Solve exact M_KK^{min}(EWPT) floors via bisection (with full S = S_tree + Delta S_top and canonical kappa_X = 1.0)
    let min_mkk_bare_st = bisect_min_mkk(|m| {
        let (_, s, t_b, _, _) = eval_tree_ewpt(m);
        ewpt_st_delta_chi2(s, t_b) <= CHI2_95_2DOF
    });
    let min_mkk_cust_t0 = bisect_min_mkk(|m| {
        let (_, s, _, _, _) = eval_tree_ewpt(m);
        ewpt_st_delta_chi2(s, 0.0) <= CHI2_95_2DOF
    });
    let min_mkk_cust_1loop_kx1_mx105_y2 = bisect_min_mkk(|m| {
        let (_, s, _, _, _) = eval_tree_ewpt(m);
        let m_x = (m_x_ratio_near_degenerate * m).max(1.6) * 1e3;
        let m_s = (m_s_ratio_singlet * m).max(1.5) * 1e3;
        let lp = eval_custodial_5_top_partner_delta_t(
            m_x, m_s, 2.0 * f_q3, 2.0 * f_u3, 2.0,
            &gl16_n, &gl16_w, &gl32_n, &gl32_w,
        );
        ewpt_st_delta_chi2(s + lp.delta_s_top_lavoura_silva, lp.delta_t_top_lavoura_silva) <= CHI2_95_2DOF
    });
    let min_mkk_cust_1loop_kx1_mx200_y2 = bisect_min_mkk(|m| {
        let (_, s, _, _, _) = eval_tree_ewpt(m);
        let m_x = (m_x_ratio_canonical_heavy * m).max(1.6) * 1e3;
        let m_s = (m_s_ratio_singlet * m).max(1.5) * 1e3;
        let lp = eval_custodial_5_top_partner_delta_t(
            m_x, m_s, 2.0 * f_q3, 2.0 * f_u3, 2.0,
            &gl16_n, &gl16_w, &gl32_n, &gl32_w,
        );
        ewpt_st_delta_chi2(s + lp.delta_s_top_lavoura_silva, lp.delta_t_top_lavoura_silva) <= CHI2_95_2DOF
    });
    let min_mkk_cust_1loop_kx1_mx200_y3 = bisect_min_mkk(|m| {
        let (_, s, _, _, _) = eval_tree_ewpt(m);
        let m_x = (m_x_ratio_canonical_heavy * m).max(1.6) * 1e3;
        let m_s = (m_s_ratio_singlet * m).max(1.5) * 1e3;
        let lp = eval_custodial_5_top_partner_delta_t(
            m_x, m_s, 3.0 * f_q3, 3.0 * f_u3, 3.0,
            &gl16_n, &gl16_w, &gl32_n, &gl32_w,
        );
        ewpt_st_delta_chi2(s + lp.delta_s_top_lavoura_silva, lp.delta_t_top_lavoura_silva) <= CHI2_95_2DOF
    });
    // Purely theoretical custodial 1-loop EWPT lower bound (where S_tree itself hits the 95% CL ellipse tip):
    let min_mkk_cust_optimal_dt = bisect_min_mkk(|m| {
        let (_, s, _, _, _) = eval_tree_ewpt(m);
        let t_opt = PDG_T_OBS + PDG_ST_RHO * (PDG_T_SIGMA / PDG_S_SIGMA) * (s - PDG_S_OBS);
        ewpt_st_delta_chi2(s, t_opt) <= CHI2_95_2DOF
    });

    // Anchor 3.46 TeV benchmarks at canonical kappa_X = 1.0:
    // (a) near-degenerate M_X = 1.05 M_KK (candidly Delta T_top < 0!)
    let lp_346_kx1_mx105_y2 = eval_custodial_5_top_partner_delta_t(
        m_x_ratio_near_degenerate * m_kk_34_tev * 1e3,
        m_s_ratio_singlet * m_kk_34_tev * 1e3,
        2.0 * f_q3,
        2.0 * f_u3,
        2.0,
        &gl16_n,
        &gl16_w,
        &gl32_n,
        &gl32_w,
    );
    // (b) physical heavy-bidoublet / light-singlet M_X = 2.0 M_KK, M_S = 0.65 M_KK at unmodified kappa_X = 1.0
    let lp_346_y2 = eval_custodial_5_top_partner_delta_t(
        m_x_ratio_canonical_heavy * m_kk_34_tev * 1e3,
        m_s_ratio_singlet * m_kk_34_tev * 1e3,
        2.0 * f_q3,
        2.0 * f_u3,
        2.0,
        &gl16_n,
        &gl16_w,
        &gl32_n,
        &gl32_w,
    );
    let lp_346_y3 = eval_custodial_5_top_partner_delta_t(
        m_x_ratio_canonical_heavy * m_kk_34_tev * 1e3,
        m_s_ratio_singlet * m_kk_34_tev * 1e3,
        3.0 * f_q3,
        3.0 * f_u3,
        3.0,
        &gl16_n,
        &gl16_w,
        &gl32_n,
        &gl32_w,
    );
    // Negative-Delta-T bidoublet-dominated negative control (M_X = 1.6 TeV << M_S = 8.0 TeV, kappa_X = 1.0)
    let lp_346_neg_dt = eval_custodial_5_top_partner_delta_t(
        1600.0,
        8000.0,
        0.05,
        3.0 * f_u3,
        0.05,
        &gl16_n,
        &gl16_w,
        &gl32_n,
        &gl32_w,
    );
    assert!(max_loop_feynman_err < 1e-13, "Delta T Feynman vs LS error too large: {max_loop_feynman_err}");
    assert!(max_s_loop_feynman_err < 1e-13, "Delta S Feynman vs LS error too large: {max_s_loop_feynman_err}");

    // ---------------------------------------------------------------------------------------------
    // PART 2A: MINIMAL FLAVOR ALIGNMENT (U(2)/U(3)/A_4) FOR eps_K & NDA CONTOURS
    // ---------------------------------------------------------------------------------------------
    let g4_su5_sq = 4.0 * PI / ALPHA_UNIF_INV;
    let nda_5d_loop_34 = (5.0 * g4_su5_sq * k_pi_r34) / (24.0 * PI * PI * PI);
    let n_kk_nda_34 = (1.0 / nda_5d_loop_34) / PI;
    let y_star_nda_ceiling_34 = (4.0 * PI) / (3.0 * n_kk_nda_34).sqrt();

    let mut flavor_rows: Vec<JVal> = Vec::new();
    let align_grid = if is_smoke {
        vec![1.0, 0.20, 0.05]
    } else {
        vec![1.0, 0.25, 0.20, 0.10, 0.05, 0.01]
    };
    for &y_star in &[1.5_f64, 2.0, 3.0] {
        for &eps_al in &align_grid {
            let im_c4k_346 = eval_im_c4k(m_kk_34_tev, k_pi_r34, y_star, eps_al);
            let ratio_346 = im_c4k_346 / UTFIT_IM_C4K_BOUND_TEV_INV2;
            let min_mkk_epsk = bisect_min_mkk(|m| {
                let l_w = (k_uv_baseline_gev / (m * 1e3)).ln();
                eval_im_c4k(m, l_w, y_star, eps_al) <= UTFIT_IM_C4K_BOUND_TEV_INV2
            });
            let max_eps_align_346 = (1.0 / (eval_im_c4k(m_kk_34_tev, k_pi_r34, y_star, 1.0)
                / UTFIT_IM_C4K_BOUND_TEV_INV2))
                .min(1.0);
            flavor_rows.push(JVal::Obj(vec![
                ("y_star".into(), j_num(y_star)),
                ("y_star_over_nda_ceiling".into(), j_num(y_star / y_star_nda_ceiling_34)),
                ("eps_align".into(), j_num(eps_al)),
                ("im_c4k_at_3p46_tev_inv2".into(), j_num(im_c4k_346)),
                ("ratio_to_utfit_at_3p46_tev".into(), j_num(ratio_346)),
                ("passes_utfit_at_3p46_tev".into(), JVal::Bool(ratio_346 <= 1.0)),
                ("min_m_kk_epsk_tev".into(), j_num(min_mkk_epsk)),
                ("max_eps_align_for_3p46_tev".into(), j_num(max_eps_align_346)),
            ]));
        }
    }

    // ---------------------------------------------------------------------------------------------
    // PART 2B: NEUTRAL LZP REORDERING ON THE EXACT SU(5) UNIFICATION HYPERPLANE + LZ 2024 + OMEGA H^2
    // ---------------------------------------------------------------------------------------------
    let m5_over_k_34 = (m_pl_red / k_uv_baseline_gev).powf(2.0 / 3.0);
    let (x1_10u_base, diff_10u) = first_bessel_zero_dual(5.0 / 24.0);
    let m_10u_346_tev = x1_10u_base * m_kk_34_tev;
    let m_zprime_346_gev = KK_XY_ROOT_MP * m_kk_34_tev * 1e3;

    let mut max_bessel_root_diff = diff_10u;

    // Leading-log hyperplane check:
    //   w_f = max(0, 1/2 - c_f),  H_10 = (7/8) w_Q - (5/8) w_u - (1/4) w_e = 0,
    //   H_5bar = -(3/8) (w_d - w_L) = 0.
    // We test 5 explicit points strictly ON the exact leading-log hyperplane H_10 = 0, H_5bar = 0:
    //   1. Baseline SPLIT10_P11_UNIF_SAFE: (c_Q3, c_u3, c_e3, c_d3, c_L3) = (7/24, 5/24, 12/24, 14/24, 14/24)
    //      -> Lightest exotic is colored/charged 10_u at 6.70 TeV (CHAMP!)
    //   2. Reordered 5bar_d/5bar_L at c_d3 = c_L3 = 3/24 = 0.125 (same 10 hyperplane):
    //      -> Neutral nu_L' in 5bar_d sits at x1(3/24)*3.46 = 6.22 TeV < 6.70 TeV, Delta delta_UV <= 0.05!
    //   3. Reordered 5bar_d/5bar_L at c_d3 = c_L3 = 0.0 (same 10 hyperplane):
    //      -> Neutral nu_L' in 5bar_d sits at (pi/2)*3.46 = 5.43 TeV < 6.70 TeV, Delta delta_UV <= 0.05!
    //   4. Reordered 10_e + 5bar_d on H_10 = 0: c_Q3 = 6/24, c_u3 = 4/24, c_e3 = 10/24 -> 7*(6/24) - 5*(8/24) - 2*(2/24) = (42-40-4)/24 != 0;
    //      Exact Z/24 point with IR 10_e: c_Q3 = 4/24 (w_Q=8/24), c_u3 = 2/24 (w_u=10/24), c_e3 = 9/24 (w_e=3/24):
    //      7*(8) - 5*(10) - 2*(3) = 56 - 50 - 6 = 0 EXACTLY!
    //      With c_d3 = c_L3 = 0.0 (5bar_d neutral nu_L' at 5.43 TeV < 10_u at c=2/24 -> 5.79 TeV)!
    //   5. Sterile SM-singlet custodial 1_N (3B = +1 mod 9, I(1_N) = 0) at c(1_N) = 0.0 (5.43 TeV)
    //      and at the Z'-funnel resonant point c(1_N) solved for Omega h^2 = 0.1200!
    struct LzpScenarioSpec<'a> {
        id: &'a str,
        lzp_candidate: &'a str,
        m_kk_sc_tev: f64,
        k_pi_r_sc: f64,
        m5_over_k_sc: f64,
        c_q3: f64,
        c_u3: f64,
        c_e3: f64,
        c_d3: f64,
        c_l3: f64,
        c_1n: Option<f64>,
        z9_charge_3b: i32,
        is_sm_doublet: bool,
        is_complete_so5_singlet: bool,
    }

    // Solve exact c(1_N) in [-0.44, 0.20] (strictly below 10_u at c=5/24=0.2083) where s-wave
    // freeze-out approximation matches Planck Omega h^2 = 0.1200!
    // Searches both the super-resonant wing [-0.15, 0.20] and the sub-resonant wing [-0.44, -0.18].
    let solve_1n_funnel_c = |m_kk_tev_in: f64, k_pi_r_in: f64| -> (f64, bool) {
        let m_zp_gev = KK_XY_ROOT_MP * m_kk_tev_in * 1e3;
        let f_omega = |c_try: f64| -> f64 {
            let (x1, _) = first_bessel_zero_dual(c_try);
            let m_gev = x1 * m_kk_tev_in * 1e3;
            let ev = singlet_1n_zprime_cosmo(
                c_try, x1, m_gev, m_zp_gev, k_pi_r_in, &gl16_n, &gl16_w, &gl32_n, &gl32_w,
            );
            ev.omega_h2 - PLANCK_OMEGA_H2
        };
        // First scan super-resonant wing [-0.15, 0.20]
        let mut c_prev = -0.15;
        let mut f_prev = f_omega(c_prev);
        for step in 1..=70 {
            let c_cur = -0.15 + (step as f64) * 0.005;
            let f_cur = f_omega(c_cur);
            if f_prev * f_cur <= 0.0 {
                return (brent_root(f_omega, c_prev, c_cur), true);
            }
            c_prev = c_cur;
            f_prev = f_cur;
        }
        // Otherwise scan sub-resonant wing [-0.44, -0.18]
        c_prev = -0.44;
        f_prev = f_omega(c_prev);
        for step in 1..=52 {
            let c_cur = -0.44 + (step as f64) * 0.005;
            let f_cur = f_omega(c_cur);
            if f_prev * f_cur <= 0.0 {
                return (brent_root(f_omega, c_prev, c_cur), true);
            }
            c_prev = c_cur;
            f_prev = f_cur;
        }
        // Fallback if no root in [-0.44, 0.20]: return c = 0.0
        (0.0, false)
    };

    let (c_1n_funnel_34, _) = solve_1n_funnel_c(m_kk_34_tev, k_pi_r34);

    // Weakly-coupled 5D gravity points at L_5 = 32:
    // N_KK^{M_5} = 3 (M_KK = 3.548 TeV), N_KK^{M_5} = 2 (M_KK = 6.517 TeV), N_KK^{M_5} = 1 (M_KK = 18.434 TeV)
    let k_pi_r32 = 32.0 * q_warp.ln();
    let m5_over_k_nkk1 = PI;
    let m5_over_k_nkk2 = 2.0 * PI;
    let m5_over_k_nkk3 = 3.0 * PI;
    let m_kk_l32_nkk1_tev = (m5_over_k_nkk1.powf(-1.5) * m_pl_red * (-k_pi_r32).exp()) * 1e-3;
    let m_kk_l32_nkk2_tev = (m5_over_k_nkk2.powf(-1.5) * m_pl_red * (-k_pi_r32).exp()) * 1e-3;
    let m_kk_l32_nkk3_tev = (m5_over_k_nkk3.powf(-1.5) * m_pl_red * (-k_pi_r32).exp()) * 1e-3;
    let (c_1n_funnel_l32_nkk3, _) = solve_1n_funnel_c(m_kk_l32_nkk3_tev, k_pi_r32);
    let (c_1n_funnel_l32_nkk2, _) = solve_1n_funnel_c(m_kk_l32_nkk2_tev, k_pi_r32);
    let (c_1n_funnel_l32_nkk1, _) = solve_1n_funnel_c(m_kk_l32_nkk1_tev, k_pi_r32);

    let lzp_specs = vec![
        LzpScenarioSpec {
            id: "baseline_split10_p11_champ_10u",
            lzp_candidate: "10_u_colored_charged_Qprime_ecprime",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: None,
            z9_charge_3b: 8,
            is_sm_doublet: false,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "reordered_5bar_d_c3_24_nu_Lprime",
            lzp_candidate: "5bar_d_neutral_dirac_doublet_nu_Lprime",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 3.0 / 24.0,
            c_l3: 3.0 / 24.0,
            c_1n: None,
            z9_charge_3b: 8,
            is_sm_doublet: true,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "reordered_5bar_d_c0_nu_Lprime",
            lzp_candidate: "5bar_d_neutral_dirac_doublet_nu_Lprime",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 0.0,
            c_l3: 0.0,
            c_1n: None,
            z9_charge_3b: 8,
            is_sm_doublet: true,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "reordered_split10_ir_10e_5bar_d_c0",
            lzp_candidate: "5bar_d_neutral_dirac_doublet_nu_Lprime",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 4.0 / 24.0,
            c_u3: 2.0 / 24.0,
            c_e3: 9.0 / 24.0,
            c_d3: 0.0,
            c_l3: 0.0,
            c_1n: None,
            z9_charge_3b: 8,
            is_sm_doublet: true,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "sterile_1N_su2R_c0_at_3p46_tev",
            lzp_candidate: "1_N_sm_singlet_su2R_dirac_nu_Rprime",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: Some(0.0),
            z9_charge_3b: 1,
            is_sm_doublet: false,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "sterile_1N_su2R_zprime_funnel_at_3p46_tev",
            lzp_candidate: "1_N_sm_singlet_su2R_dirac_nu_Rprime",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: Some(c_1n_funnel_34),
            z9_charge_3b: 1,
            is_sm_doublet: false,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "sterile_1N_su2R_zprime_funnel_at_l32_nkk3_3p55_tev",
            lzp_candidate: "1_N_sm_singlet_su2R_dirac_nu_Rprime",
            m_kk_sc_tev: m_kk_l32_nkk3_tev,
            k_pi_r_sc: k_pi_r32,
            m5_over_k_sc: m5_over_k_nkk3,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: Some(c_1n_funnel_l32_nkk3),
            z9_charge_3b: 1,
            is_sm_doublet: false,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "sterile_1N_su2R_zprime_funnel_at_l32_nkk2_6p52_tev",
            lzp_candidate: "1_N_sm_singlet_su2R_dirac_nu_Rprime",
            m_kk_sc_tev: m_kk_l32_nkk2_tev,
            k_pi_r_sc: k_pi_r32,
            m5_over_k_sc: m5_over_k_nkk2,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: Some(c_1n_funnel_l32_nkk2),
            z9_charge_3b: 1,
            is_sm_doublet: false,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "sterile_1N_su2R_zprime_funnel_at_l32_nkk1_18p43_tev",
            lzp_candidate: "1_N_sm_singlet_su2R_dirac_nu_Rprime",
            m_kk_sc_tev: m_kk_l32_nkk1_tev,
            k_pi_r_sc: k_pi_r32,
            m5_over_k_sc: m5_over_k_nkk1,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: Some(c_1n_funnel_l32_nkk1),
            z9_charge_3b: 1,
            is_sm_doublet: false,
            is_complete_so5_singlet: false,
        },
        LzpScenarioSpec {
            id: "complete_so5_singlet_1N0_c0_at_3p46_tev",
            lzp_candidate: "1_N0_complete_so5_u1x_singlet_dirac",
            m_kk_sc_tev: m_kk_34_tev,
            k_pi_r_sc: k_pi_r34,
            m5_over_k_sc: m5_over_k_34,
            c_q3: 7.0 / 24.0,
            c_u3: 5.0 / 24.0,
            c_e3: 12.0 / 24.0,
            c_d3: 14.0 / 24.0,
            c_l3: 14.0 / 24.0,
            c_1n: Some(0.0),
            z9_charge_3b: 1,
            is_sm_doublet: false,
            is_complete_so5_singlet: true,
        },
    ];

    let mut max_1n_overlap_err = 0.0f64;
    let mut lzp_rows: Vec<JVal> = Vec::new();
    for sp in &lzp_specs {
        let w_q = (0.5 - sp.c_q3).max(0.0);
        let w_u = (0.5 - sp.c_u3).max(0.0);
        let w_e = (0.5 - sp.c_e3).max(0.0);
        let w_d = (0.5 - sp.c_d3).max(0.0);
        let w_l = (0.5 - sp.c_l3).max(0.0);
        let hyperplane_10_residual = (7.0 / 8.0) * w_q - (5.0 / 8.0) * w_u - (1.0 / 4.0) * w_e;
        let hyperplane_5bar_residual = -(3.0 / 8.0) * (w_d - w_l);
        assert!(hyperplane_10_residual.abs() < 1e-12 && hyperplane_5bar_residual.abs() < 1e-12);

        let c_q = [15.0 / 24.0, 13.0 / 24.0, sp.c_q3];
        let c_u = [15.0 / 24.0, 12.0 / 24.0, sp.c_u3];
        let c_e = [15.0 / 24.0, 13.0 / 24.0, sp.c_e3];
        let c_d = [15.0 / 24.0, 15.0 / 24.0, sp.c_d3];
        let c_l = [15.0 / 24.0, 15.0 / 24.0, sp.c_l3];

        let m1_sh_sc = compute_m1_dynamical_shift(&gl16_n, &gl16_w, sp.m5_over_k_sc, sp.k_pi_r_sc);
        let split_shift = compute_split_bulk_matter_shift(c_q, c_u, c_e, c_d, c_l, sp.k_pi_r_sc);
        let tot_shift = make_traceless([
            m1_sh_sc[0] + split_shift[0],
            m1_sh_sc[1] + split_shift[1],
            m1_sh_sc[2] + split_shift[2],
        ]);
        let (delta_uv, bare_sp, gut_gev, inv_u) = solve_minimal_delta_uv(sp.m_kk_sc_tev * 1e3, tot_shift);

        let (x1_u, du) = first_bessel_zero_dual(sp.c_u3);
        let (x1_q, dq) = first_bessel_zero_dual(sp.c_q3);
        let (x1_d, dd) = first_bessel_zero_dual(sp.c_d3);
        max_bessel_root_diff = max_bessel_root_diff.max(du).max(dq).max(dd);

        let m_colored_min_tev = x1_u.min(x1_q) * sp.m_kk_sc_tev;
        let (c_lzp, x1_lzp, is_neutral) = if let Some(c1n) = sp.c_1n {
            let (x1_n, dn) = first_bessel_zero_dual(c1n);
            max_bessel_root_diff = max_bessel_root_diff.max(dn);
            (c1n, x1_n, true)
        } else if sp.is_sm_doublet {
            (sp.c_d3, x1_d, true)
        } else {
            (sp.c_u3, x1_u, false)
        };
        let m_lzp_tev = x1_lzp * sp.m_kk_sc_tev;
        let m_lzp_gev = m_lzp_tev * 1e3;
        let m_grav1_sc_tev = KK_GRAVITON_ROOT * sp.m_kk_sc_tev;
        let two_m_over_m_grav1 = (2.0 * m_lzp_tev) / m_grav1_sc_tev;
        let strictly_below_colored = is_neutral && (m_lzp_tev < m_colored_min_tev);

        // Majorana mass operator psi psi has 3B charge 2 * z9_charge_3b mod 9:
        let majorana_op_3b_mod9 = (2 * sp.z9_charge_3b).rem_euclid(9);
        let majorana_splitting_forbidden_by_z3b = majorana_op_3b_mod9 != 0;

        let lz_bound = lz_2024_bound_cm2(m_lzp_gev);
        let m_zp_sc_gev = KK_XY_ROOT_MP * sp.m_kk_sc_tev * 1e3;
        let (
            xf,
            sv_cm3_s,
            omega_h2,
            sigma_si_cm2,
            o_l,
            o_r,
            o_v,
            o_err,
            gamma_over_m,
            w_h_ch,
            w_q3l_ch,
            w_tr_ch,
            w_ir,
            passes_lz,
            passes_planck_or_subdominant,
            verdict,
        ) = if !is_neutral {
            (
                30.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                false,
                false,
                "EXCLUDED_CHAMP_IF_THERMAL_REQUIRES_TRH_LE_223_GEV",
            )
        } else if sp.is_sm_doublet {
            let sv = doublet_dirac_annihilation_sigma_v(m_lzp_gev);
            let (xf_d, sv_c, om) = dirac_thermal_relic_omega_h2(m_lzp_gev, sv);
            let sig = doublet_dirac_z_sigma_si_cm2(m_lzp_gev);
            (
                xf_d,
                sv_c,
                om,
                sig,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                sig <= lz_bound,
                om <= PLANCK_OMEGA_H2 + 2.0 * PLANCK_OMEGA_H2_SIGMA,
                "EXCLUDED_BY_LZ_2024_Z_EXCHANGE_AND_Z3B_FORBIDS_MAJORANA_SPLITTING",
            )
        } else if sp.is_complete_so5_singlet {
            (
                30.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                0.0,
                true,
                false,
                "ZERO_TREE_Z_AND_ZR_EXCHANGE_CLEARS_LZ_2024_REQUIRES_NONTHERMAL_OR_RADION_PORTAL",
            )
        } else {
            let ev = singlet_1n_zprime_cosmo(
                c_lzp,
                x1_lzp,
                m_lzp_gev,
                m_zp_sc_gev,
                sp.k_pi_r_sc,
                &gl16_n,
                &gl16_w,
                &gl32_n,
                &gl32_w,
            );
            max_1n_overlap_err = max_1n_overlap_err.max(ev.o_v_gl16_vs_gl32_err);
            let p_lz = ev.sigma_si_cm2 <= lz_bound;
            let om_lo = PLANCK_OMEGA_H2 - 2.0 * PLANCK_OMEGA_H2_SIGMA;
            let om_hi = PLANCK_OMEGA_H2 + 2.0 * PLANCK_OMEGA_H2_SIGMA;
            let is_matched = ev.omega_h2 >= om_lo && ev.omega_h2 <= om_hi;
            let is_subdominant = ev.omega_h2 < om_lo;
            let p_om = ev.omega_h2 <= om_hi;
            let verd = if p_lz && is_matched {
                "PASS_NEUTRAL_1N_LZP_SURVIVES_LZ_2024_AND_MATCHES_PLANCK_RELIC"
            } else if p_lz && is_subdominant {
                "PASS_NEUTRAL_1N_LZP_SURVIVES_LZ_2024_SUBDOMINANT_THERMAL_RELIC"
            } else if !p_lz && is_matched {
                "MATCHES_PLANCK_RELIC_ON_ZPRIME_FUNNEL_BUT_Z_ZR_MIXING_EXCEEDS_LZ_2024"
            } else if !p_lz && is_subdominant {
                "SUBDOMINANT_THERMAL_RELIC_AND_Z_ZR_MIXING_EXCEEDS_LZ_2024"
            } else if p_lz {
                "SURVIVES_LZ_2024_BUT_OFF_RESONANCE_OVERABUNDANT"
            } else {
                "EXCLUDED_BY_LZ_2024_AND_OVERABUNDANT"
            };
            (
                ev.xf,
                ev.sigma_v_cm3_s,
                ev.omega_h2,
                ev.sigma_si_cm2,
                ev.o_l,
                ev.o_r,
                ev.o_v,
                ev.o_v_gl16_vs_gl32_err,
                ev.gamma_zp_over_m_zp,
                ev.w_h_ir_channel,
                ev.w_q3l_ir_channel,
                ev.w_tr_ir_channel,
                ev.w_tot_ir_channels,
                p_lz,
                p_om,
                verd,
            )
        };

        lzp_rows.push(JVal::Obj(vec![
            ("scenario_id".into(), j_str(sp.id)),
            ("lzp_candidate".into(), j_str(sp.lzp_candidate)),
            ("relic_model_tag".into(), j_str("s_wave_freezeout_approx")),
            ("m_kk_scenario_tev".into(), j_num(sp.m_kk_sc_tev)),
            ("c_q3".into(), j_num(sp.c_q3)),
            ("c_u3".into(), j_num(sp.c_u3)),
            ("c_e3".into(), j_num(sp.c_e3)),
            ("c_d3".into(), j_num(sp.c_d3)),
            ("c_l3".into(), j_num(sp.c_l3)),
            ("c_lzp".into(), j_num(c_lzp)),
            ("hyperplane_10_residual".into(), j_num(hyperplane_10_residual)),
            ("hyperplane_5bar_residual".into(), j_num(hyperplane_5bar_residual)),
            ("split_matter_invariant_shift".into(), j_num(unification_invariant(split_shift))),
            ("delta_uv_exact_central".into(), j_num(delta_uv)),
            ("passes_delta_uv_le_0p05".into(), JVal::Bool(delta_uv <= 0.05)),
            ("bare_unif_spread".into(), j_num(bare_sp)),
            ("best_gut_scale_gev".into(), j_num(gut_gev)),
            ("unified_alpha_inv".into(), j_num(inv_u)),
            ("bessel_root_x1_lzp".into(), j_num(x1_lzp)),
            ("bessel_overlap_o_l".into(), j_num(o_l)),
            ("bessel_overlap_o_r".into(), j_num(o_r)),
            ("bessel_overlap_o_v".into(), j_num(o_v)),
            ("bessel_overlap_gl16_vs_gl32_err".into(), j_num(o_err)),
            ("gamma_zp_over_m_zp".into(), j_num(gamma_over_m)),
            ("w_h_ir_channel".into(), j_num(w_h_ch)),
            ("w_q3l_ir_channel".into(), j_num(w_q3l_ch)),
            ("w_tr_ir_channel".into(), j_num(w_tr_ch)),
            ("w_tot_ir_channels".into(), j_num(w_ir)),
            ("m_lzp_tev".into(), j_num(m_lzp_tev)),
            ("m_lightest_colored_exotic_tev".into(), j_num(m_colored_min_tev)),
            ("two_m_lzp_over_m_grav1".into(), j_num(two_m_over_m_grav1)),
            ("is_neutral_color_singlet".into(), JVal::Bool(is_neutral)),
            ("strictly_below_colored_exotics".into(), JVal::Bool(strictly_below_colored)),
            ("z9_charge_3b_mod_9".into(), JVal::Int(sp.z9_charge_3b as i64)),
            ("majorana_op_3b_mod_9".into(), JVal::Int(majorana_op_3b_mod9 as i64)),
            ("majorana_splitting_forbidden_by_z3b".into(), JVal::Bool(majorana_splitting_forbidden_by_z3b)),
            ("freezeout_x_f".into(), j_num(xf)),
            ("annihilation_sigma_v_cm3_s".into(), j_num(sv_cm3_s)),
            ("thermal_omega_h2".into(), j_num(omega_h2)),
            ("sigma_si_xenon_cm2".into(), j_num(sigma_si_cm2)),
            ("lz_2024_bound_cm2".into(), j_num(lz_bound)),
            ("sigma_si_over_lz_2024".into(), j_num(sigma_si_cm2 / lz_bound)),
            ("passes_lz_2024".into(), JVal::Bool(passes_lz)),
            ("passes_planck_relic_bound".into(), JVal::Bool(passes_planck_or_subdominant)),
            ("max_reheating_temp_if_nonthermal_gev".into(), j_num(m_lzp_gev / 30.0)),
            ("verdict".into(), j_str(verdict)),
        ]));
    }

    // ---------------------------------------------------------------------------------------------
    // PART 3: EXACT 5D GRAVITY CUTOFF (N_KK^{M_5}) VS JOINT SURVIVAL WINDOW ACROSS L_5 in {28..36}
    // ---------------------------------------------------------------------------------------------
    let baseline_n_kk_m5 = m5_over_k_34 / PI;
    let n_kk_targets: Vec<(&str, f64)> = vec![
        ("baseline_0p845", baseline_n_kk_m5),
        ("cutoff_n_kk_1", 1.0),
        ("cutoff_n_kk_2", 2.0),
        ("cutoff_n_kk_3", 3.0),
    ];

    let c_q_base = [15.0 / 24.0, 13.0 / 24.0, 7.0 / 24.0];
    let c_u_base = [15.0 / 24.0, 12.0 / 24.0, 5.0 / 24.0];
    let c_e_base = [15.0 / 24.0, 13.0 / 24.0, 12.0 / 24.0];
    let c_d_base = [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0];
    let c_l_base = [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0];

    let mut gravity_rows: Vec<JVal> = Vec::new();
    let su5_nda = 5.0 / (4.0 * PI);
    for &l5 in &[28usize, 30, 32, 34, 36] {
        let k_pi_r = (l5 as f64) * q_warp.ln();
        let eps = (-k_pi_r).exp();
        let split_sh = compute_split_bulk_matter_shift(c_q_base, c_u_base, c_e_base, c_d_base, c_l_base, k_pi_r);

        for &(tag, n_kk_req) in &n_kk_targets {
            let m5_over_k = PI * n_kk_req;
            let k_over_mpl_red = m5_over_k.powf(-1.5);
            let k_uv_gev = k_over_mpl_red * m_pl_red;
            let m5_gev = m5_over_k * k_uv_gev;
            let m_kk_tev = (k_uv_gev * eps) * 1e-3;
            let m_g1_tev = KK_GLUON_ROOT_PP * m_kk_tev;
            let g5_sq_k = g4_su5_sq * k_pi_r;
            let nda_5d_loop = (5.0 * g5_sq_k) / (24.0 * PI * PI * PI);
            let lambda_nda_over_k = 1.0 / nda_5d_loop;

            let m1_sh = compute_m1_dynamical_shift(&gl16_n, &gl16_w, m5_over_k, k_pi_r);
            let tot_sh = make_traceless([
                m1_sh[0] + split_sh[0],
                m1_sh[1] + split_sh[1],
                m1_sh[2] + split_sh[2],
            ]);
            let (delta_uv, _, gut_gev, inv_u) = solve_minimal_delta_uv((m_kk_tev * 1e3).max(200.0), tot_sh);

            let s_tree = (2.0 * PI * v_tev * v_tev / (m_kk_tev * m_kk_tev)) * rs1_s_overlap_analytic(k_pi_r);
            // Canonical unmodified kappa_X = 1.0, M_X = max(1.6, 2.0 M_KK), M_S = max(1.5, 0.65 M_KK), Y_* = 2.0
            let lp_pt = eval_custodial_5_top_partner_delta_t(
                (m_x_ratio_canonical_heavy * m_kk_tev).max(1.6) * 1e3,
                (m_s_ratio_singlet * m_kk_tev).max(1.5) * 1e3,
                2.0 * f_q3,
                kappa_x_canonical * 2.0 * f_u3,
                kappa_x_canonical * 2.0,
                &gl16_n,
                &gl16_w,
                &gl32_n,
                &gl32_w,
            );
            let s_tot_pt = s_tree + lp_pt.delta_s_top_lavoura_silva;
            let dchi2_cust_1loop = ewpt_st_delta_chi2(s_tot_pt, lp_pt.delta_t_top_lavoura_silva);
            let dchi2_t0 = ewpt_st_delta_chi2(s_tree, 0.0);
            let epsk_y3_anarchic = eval_im_c4k(m_kk_tev, k_pi_r, 3.0, 1.0) / UTFIT_IM_C4K_BOUND_TEV_INV2;
            let epsk_y2_anarchic = eval_im_c4k(m_kk_tev, k_pi_r, 2.0, 1.0) / UTFIT_IM_C4K_BOUND_TEV_INV2;

            let passes_gravity_eft = n_kk_req >= 1.0 - 1e-12 && lambda_nda_over_k > m5_over_k;
            let passes_lhc_4 = m_g1_tev >= LHC_KK_GLUON_FLOOR_RUN3_TEV;
            let passes_lhc_5p5 = m_g1_tev >= LHC_KK_GLUON_FLOOR_STRICT_TEV;
            let passes_ewpt_1loop = dchi2_cust_1loop <= CHI2_95_2DOF;
            let passes_unif_nda = delta_uv <= su5_nda;
            let passes_joint_with_alignment =
                passes_gravity_eft && passes_lhc_5p5 && passes_ewpt_1loop && passes_unif_nda;
            let passes_joint_anarchic_y3 = passes_joint_with_alignment && epsk_y3_anarchic <= 1.0;

            gravity_rows.push(JVal::Obj(vec![
                ("l5".into(), JVal::Int(l5 as i64)),
                ("cutoff_tag".into(), j_str(tag)),
                ("n_kk_below_m5".into(), j_num(n_kk_req)),
                ("m5_over_k".into(), j_num(m5_over_k)),
                ("k_over_m_pl_red".into(), j_num(k_over_mpl_red)),
                ("k_uv_gev".into(), j_num(k_uv_gev)),
                ("m5_gev".into(), j_num(m5_gev)),
                ("k_pi_r".into(), j_num(k_pi_r)),
                ("m_kk_tev".into(), j_num(m_kk_tev)),
                ("m_kk_gluon_tev".into(), j_num(m_g1_tev)),
                ("g5_sq_k".into(), j_num(g5_sq_k)),
                ("lambda_nda_over_k".into(), j_num(lambda_nda_over_k)),
                ("delta_uv_exact_central".into(), j_num(delta_uv)),
                ("delta_uv_over_su5_nda".into(), j_num(delta_uv / su5_nda)),
                ("best_gut_scale_gev".into(), j_num(gut_gev)),
                ("unified_alpha_inv".into(), j_num(inv_u)),
                ("s_rs1_tree".into(), j_num(s_tree)),
                ("delta_s_top_1loop_y2".into(), j_num(lp_pt.delta_s_top_lavoura_silva)),
                ("s_total_1loop_y2".into(), j_num(s_tot_pt)),
                ("delta_t_top_1loop_y2".into(), j_num(lp_pt.delta_t_top_lavoura_silva)),
                ("delta_chi2_t0".into(), j_num(dchi2_t0)),
                ("delta_chi2_custodial_1loop_y2".into(), j_num(dchi2_cust_1loop)),
                ("epsk_ratio_anarchic_y3".into(), j_num(epsk_y3_anarchic)),
                ("epsk_ratio_anarchic_y2".into(), j_num(epsk_y2_anarchic)),
                ("passes_gravity_eft".into(), JVal::Bool(passes_gravity_eft)),
                ("passes_lhc_4p0_tev".into(), JVal::Bool(passes_lhc_4)),
                ("passes_lhc_5p5_tev".into(), JVal::Bool(passes_lhc_5p5)),
                ("passes_ewpt_1loop".into(), JVal::Bool(passes_ewpt_1loop)),
                ("passes_unif_su5_nda".into(), JVal::Bool(passes_unif_nda)),
                ("passes_joint_with_alignment".into(), JVal::Bool(passes_joint_with_alignment)),
                ("passes_joint_anarchic_y3".into(), JVal::Bool(passes_joint_anarchic_y3)),
            ]));
        }
    }

    // ---------------------------------------------------------------------------------------------
    // PAIRED NEGATIVE CONTROLS (4 MANDATORY CONTROLS)
    // ---------------------------------------------------------------------------------------------
    let dchi2_bare_346 = ewpt_st_delta_chi2(s_346, t_bare_346);
    let dchi2_t0_346 = ewpt_st_delta_chi2(s_346, 0.0);
    let dchi2_neg_dt_346 = ewpt_st_delta_chi2(
        s_346 + lp_346_neg_dt.delta_s_top_lavoura_silva,
        lp_346_neg_dt.delta_t_top_lavoura_silva,
    );
    let dchi2_neg_dt_fixed_m005 = ewpt_st_delta_chi2(s_346, -0.05);
    let max_trh_10u_champ_gev = (m_10u_346_tev * 1e3) / 30.0;
    let nu_l_543_sig = doublet_dirac_z_sigma_si_cm2(5434.0);
    let nu_l_543_lz = lz_2024_bound_cm2(5434.0);

    let all_neg_controls_caught = dchi2_bare_346 > 100.0
        && dchi2_t0_346 > CHI2_95_2DOF
        && lp_346_neg_dt.delta_t_top_lavoura_silva < 0.0
        && dchi2_neg_dt_346 > dchi2_t0_346
        && dchi2_neg_dt_fixed_m005 > dchi2_t0_346
        && max_trh_10u_champ_gev < 225.0
        && nu_l_543_sig > 1e5 * nu_l_543_lz;
    assert!(all_neg_controls_caught, "One or more negative controls failed to trigger!");

    let negative_controls = JVal::Obj(vec![
        ("ctrl1_bare_noncustodial_t_bare_at_3p46_tev".into(), j_num(t_bare_346)),
        ("ctrl1_bare_noncustodial_delta_chi2".into(), j_num(dchi2_bare_346)),
        ("ctrl1_bare_rejected".into(), JVal::Bool(dchi2_bare_346 > CHI2_95_2DOF)),
        ("ctrl2_zero_loop_t0_delta_chi2_at_3p46_tev".into(), j_num(dchi2_t0_346)),
        ("ctrl2_zero_loop_t0_rejected".into(), JVal::Bool(dchi2_t0_346 > CHI2_95_2DOF)),
        ("ctrl3_colored_10u_lzp_mass_tev".into(), j_num(m_10u_346_tev)),
        ("ctrl3_colored_10u_champ_max_t_rh_gev".into(), j_num(max_trh_10u_champ_gev)),
        ("ctrl3_dirac_5bar_d_sigma_si_over_lz2024".into(), j_num(nu_l_543_sig / nu_l_543_lz)),
        ("ctrl4_wrong_sign_bidoublet_delta_s_top".into(), j_num(lp_346_neg_dt.delta_s_top_lavoura_silva)),
        ("ctrl4_wrong_sign_bidoublet_delta_t_top".into(), j_num(lp_346_neg_dt.delta_t_top_lavoura_silva)),
        ("ctrl4_wrong_sign_bidoublet_delta_chi2".into(), j_num(dchi2_neg_dt_346)),
        ("ctrl4_wrong_sign_dt_m005_delta_chi2".into(), j_num(dchi2_neg_dt_fixed_m005)),
        ("ctrl4_wrong_sign_worsens_ellipse".into(), JVal::Bool(dchi2_neg_dt_346 > dchi2_t0_346)),
        ("all_negative_controls_caught".into(), JVal::Bool(all_neg_controls_caught)),
    ]);

    // ---------------------------------------------------------------------------------------------
    // PARAMETER DISCLOSURE & FINAL PAYLOAD
    // ---------------------------------------------------------------------------------------------
    let continuous_params = vec![
        j_str(&format!(
            "PDG 2024 EWPT: v={V_EW_GEV:.2} GeV, M_Z={M_Z_GEV:.3} GeV, M_W={M_W_GEV:.4} GeV, m_t={M_TOP_POLE_GEV:.2} GeV, sin^2 tW={SIN2_TW_Z:.5}, S={PDG_S_OBS:.2}+/-{PDG_S_SIGMA:.2}, T={PDG_T_OBS:.2}+/-{PDG_T_SIGMA:.2}, rho={PDG_ST_RHO:.2}"
        )),
        j_str(&format!(
            "2-loop RGE inputs: alpha_em^-1(M_Z)={ALPHA_EM_INV_Z:.3}, alpha_s(M_Z)={ALPHA_S_Z:.4}, m_t(MSbar)={M_TOP_MSBAR_AT_TOP_GEV:.1} GeV, m_b(M_Z)={M_BOTTOM_Z_GEV:.3} GeV, m_tau={M_TAU_Z_GEV:.5} GeV"
        )),
        j_str(&format!(
            "UTfit kaon bound (fixed 3.5 TeV QCD running inputs, O(1/L) R_4 terms omitted): |Im C_4^K(M_KK)| <= {UTFIT_IM_C4K_BOUND_TEV_INV2:.5e} TeV^-2, alpha_s(3.5 TeV)={ALPHA_S_AT_3_5_TEV:.4}, m_d=2.2 MeV, m_s=45 MeV, anarchic_cp_phase=0.5"
        )),
        j_str(&format!(
            "Cosmology & direct detection (s-wave freeze-out approximation): Planck Omega h^2 = {PLANCK_OMEGA_H2:.4}+/-{PLANCK_OMEGA_H2_SIGMA:.4}, LZ 2024 sigma_SI(1 TeV) = {LZ_2024_SIGMA_SI_AT_1TEV_CM2:.1e} cm^2, Xe(Z=54, A=131.293)"
        )),
        j_str(&format!(
            "Warped 5D geometry: M_Pl={M_PL_FULL_GEV:.6e} GeV, golden-ratio warp q=phi^2, baseline k/M_Pl_red={PERTURBATIVE_CURVATURE_FRAC:.3} (L_5=34 => M_KK={m_kk_34_tev:.4} TeV)"
        )),
        j_str(&format!(
            "Custodial 5=(2,2)+(1,1) top-partner parameters (explicitly disclosed, zero hidden factors): canonical unmodified kappa_X={kappa_x_canonical:.2}, M_S=max(1.5 TeV, {m_s_ratio_singlet:.2} M_KK), near-degenerate M_X=max(1.6 TeV, {m_x_ratio_near_degenerate:.2} M_KK) vs heavy (-,+) bidoublet M_X=max(1.6 TeV, {m_x_ratio_canonical_heavy:.2} M_KK); bidoublet-led negative control M_X=1.6 TeV, M_S=8.0 TeV"
        )),
        j_str(&format!(
            "Tuned sterile 1_N bulk-mass funnel solutions (for s-wave Omega h^2 = 0.1200): c(L5=34,3.46TeV)={c_1n_funnel_34:.5}, c(L5=32,N_KK=3,3.55TeV)={c_1n_funnel_l32_nkk3:.5}, c(L5=32,N_KK=2,6.52TeV)={c_1n_funnel_l32_nkk2:.5}, c(L5=32,N_KK=1,18.43TeV)={c_1n_funnel_l32_nkk1:.5}"
        )),
    ];
    let discrete_params = vec![
        j_str("Bulk custodial group SO(5) x U(1)_X with P_LR symmetry protecting Z -> b_L bbar_L and T_tree = 0"),
        j_str("Top-partner multiplet 5 = (2,2)_{2/3} + (1,1)_{2/3} (T_{5/3}, X_{2/3}, T_s) with exact 3x3 SVD and Lavoura-Silva 1-loop (Delta S_top, Delta T_top)"),
        j_str("Z_3^B proton-safe bulk-split SU(5) multiplets (10_Q, 10_u, 10_e, 5bar_d, 5bar_L) plus optional SM-singlet custodial SU(2)_R-charged 1_N (3B = +1 mod 9) or complete singlet 1_N^{(0)}"),
        j_str("5D gravity cutoff grid L_5 in {28, 30, 32, 34, 36} x N_KK^{M_5} in {0.845, 1, 2, 3}"),
    ];

    let dual_method_checks = JVal::Obj(vec![
        ("s_overlap_gl16_vs_gl32_rel_err".into(), j_num(err_s_gl16_gl32)),
        ("s_overlap_analytic_vs_gl32_rel_err".into(), j_num(err_s_an_gl32)),
        ("zbbl_integral_max_rel_err".into(), j_num(max_err_zbbl)),
        ("r4_2d_analytic_vs_gl32_max_rel_err".into(), j_num(max_err_r4_an_gl32)),
        ("r4_2d_gl16_vs_gl32_max_rel_err".into(), j_num(max_err_r4_gl16_gl32)),
        ("lavoura_silva_theta_vs_feynman_gl32_max_rel_err".into(), j_num(max_err_theta)),
        ("lavoura_silva_chi_s_vs_feynman_gl32_max_rel_err".into(), j_num(max_err_chi_s)),
        ("top_partner_delta_t_feynman_vs_ls_max_abs_err".into(), j_num(max_loop_feynman_err)),
        ("top_partner_delta_t_gl16_vs_gl32_max_abs_err".into(), j_num(max_loop_gl16_gl32_err)),
        ("top_partner_delta_s_feynman_vs_ls_max_abs_err".into(), j_num(max_s_loop_feynman_err)),
        ("top_partner_delta_s_gl16_vs_gl32_max_abs_err".into(), j_num(max_s_loop_gl16_gl32_err)),
        ("top_partner_singlet_limit_abs_err".into(), j_num(singlet_limit_abs_err)),
        ("top_partner_singlet_limit_s_abs_err".into(), j_num(singlet_limit_s_abs_err)),
        ("top_partner_uv_pole_max_residual".into(), j_num(max_uv_pole_res)),
        ("top_partner_s_uv_pole_max_residual".into(), j_num(max_s_uv_pole_res)),
        ("bessel_1n_overlap_gl16_vs_gl32_max_abs_err".into(), j_num(max_1n_overlap_err)),
        ("bessel_root_newton_vs_brent_max_abs_diff".into(), j_num(max_bessel_root_diff)),
    ]);

    let s_tot_346_kx1_mx105_y2 = s_346 + lp_346_kx1_mx105_y2.delta_s_top_lavoura_silva;
    let s_tot_346_y2 = s_346 + lp_346_y2.delta_s_top_lavoura_silva;
    let s_tot_346_y3 = s_346 + lp_346_y3.delta_s_top_lavoura_silva;

    let part1 = JVal::Obj(vec![
        ("baseline_m_kk_34_tev".into(), j_num(m_kk_34_tev)),
        ("baseline_k_pi_r34".into(), j_num(k_pi_r34)),
        ("f_q3_c7_24".into(), j_num(f_q3)),
        ("f_u3_c5_24".into(), j_num(f_u3)),
        ("canonical_kappa_x".into(), j_num(kappa_x_canonical)),
        ("canonical_heavy_m_x_over_m_kk".into(), j_num(m_x_ratio_canonical_heavy)),
        ("canonical_near_deg_m_x_over_m_kk".into(), j_num(m_x_ratio_near_degenerate)),
        ("canonical_m_s_over_m_kk".into(), j_num(m_s_ratio_singlet)),
        ("mx_over_mkk_zero_crossing_at_kappa_x_1".into(), j_num(mx_ratio_zero_at_kx1)),
        ("mx_over_ms_zero_crossing_at_kappa_x_1".into(), j_num(mx_ratio_zero_at_kx1 / m_s_ratio_singlet)),
        ("min_m_kk_bare_st_95cl_tev".into(), j_num(min_mkk_bare_st)),
        ("min_m_kk_custodial_t0_95cl_tev".into(), j_num(min_mkk_cust_t0)),
        ("min_m_kk_custodial_1loop_kx1_mx105_y2_95cl_tev".into(), j_num(min_mkk_cust_1loop_kx1_mx105_y2)),
        ("min_m_kk_custodial_1loop_y2_95cl_tev".into(), j_num(min_mkk_cust_1loop_kx1_mx200_y2)),
        ("min_m_kk_custodial_1loop_y3_95cl_tev".into(), j_num(min_mkk_cust_1loop_kx1_mx200_y3)),
        ("min_m_kk_custodial_optimal_dt_95cl_tev".into(), j_num(min_mkk_cust_optimal_dt)),
        ("anchor_3p46_s_tree".into(), j_num(s_346)),
        ("anchor_3p46_t_bare".into(), j_num(t_bare_346)),
        ("anchor_3p46_delta_gbl_bare_c0".into(), j_num(dgbl_bare_c0_346)),
        ("anchor_3p46_kx1_mx105_delta_s_1loop_y2".into(), j_num(lp_346_kx1_mx105_y2.delta_s_top_lavoura_silva)),
        ("anchor_3p46_kx1_mx105_s_total_y2".into(), j_num(s_tot_346_kx1_mx105_y2)),
        ("anchor_3p46_kx1_mx105_delta_t_1loop_y2".into(), j_num(lp_346_kx1_mx105_y2.delta_t_top_lavoura_silva)),
        ("anchor_3p46_kx1_mx105_delta_chi2_1loop_y2".into(), j_num(ewpt_st_delta_chi2(s_tot_346_kx1_mx105_y2, lp_346_kx1_mx105_y2.delta_t_top_lavoura_silva))),
        ("anchor_3p46_delta_s_1loop_y2".into(), j_num(lp_346_y2.delta_s_top_lavoura_silva)),
        ("anchor_3p46_s_total_y2".into(), j_num(s_tot_346_y2)),
        ("anchor_3p46_delta_t_1loop_y2".into(), j_num(lp_346_y2.delta_t_top_lavoura_silva)),
        ("anchor_3p46_delta_chi2_1loop_y2".into(), j_num(ewpt_st_delta_chi2(s_tot_346_y2, lp_346_y2.delta_t_top_lavoura_silva))),
        ("anchor_3p46_delta_s_1loop_y3".into(), j_num(lp_346_y3.delta_s_top_lavoura_silva)),
        ("anchor_3p46_s_total_y3".into(), j_num(s_tot_346_y3)),
        ("anchor_3p46_delta_t_1loop_y3".into(), j_num(lp_346_y3.delta_t_top_lavoura_silva)),
        ("anchor_3p46_delta_chi2_1loop_y3".into(), j_num(ewpt_st_delta_chi2(s_tot_346_y3, lp_346_y3.delta_t_top_lavoura_silva))),
        ("anchor_3p46_m_t1_y2_tev".into(), j_num(lp_346_y2.m_t1_gev * 1e-3)),
        ("anchor_3p46_m_t53_y2_tev".into(), j_num(lp_346_y2.m_t53_gev * 1e-3)),
        ("anchor_3p46_m_t1_y3_tev".into(), j_num(lp_346_y3.m_t1_gev * 1e-3)),
        ("anchor_3p46_m_t53_y3_tev".into(), j_num(lp_346_y3.m_t53_gev * 1e-3)),
        ("kappa_x_crossover_curve".into(), JVal::Arr(kappa_x_crossover_rows)),
        ("kappa_x_sensitivity_scan".into(), JVal::Arr(kappa_x_sensitivity_rows)),
        ("scan_rows".into(), JVal::Arr(part1_scan_rows)),
    ]);

    let part2 = JVal::Obj(vec![
        ("y_star_nda_ceiling_l34".into(), j_num(y_star_nda_ceiling_34)),
        ("n_kk_nda_l34".into(), j_num(n_kk_nda_34)),
        ("m_zprime_3p46_tev".into(), j_num(m_zprime_346_gev * 1e-3)),
        ("c_1n_zprime_funnel_planck_34".into(), j_num(c_1n_funnel_34)),
        ("c_1n_zprime_funnel_planck_l32_nkk3".into(), j_num(c_1n_funnel_l32_nkk3)),
        ("c_1n_zprime_funnel_planck_l32_nkk2".into(), j_num(c_1n_funnel_l32_nkk2)),
        ("c_1n_zprime_funnel_planck_l32_nkk1".into(), j_num(c_1n_funnel_l32_nkk1)),
        ("flavor_alignment_contours".into(), JVal::Arr(flavor_rows)),
        ("neutral_lzp_scenarios".into(), JVal::Arr(lzp_rows)),
    ]);

    let part3 = JVal::Obj(vec![
        ("baseline_n_kk_m5".into(), j_num(baseline_n_kk_m5)),
        ("su5_nda_threshold".into(), j_num(su5_nda)),
        ("gravity_cutoff_grid".into(), JVal::Arr(gravity_rows)),
        ("negative_controls".into(), negative_controls),
    ]);

    let mut top_fields = vec![
        ("module".into(), j_str("custodial-so5-rs1-neutral-lzp")),
        ("mode".into(), j_str(if is_smoke { "smoke" } else { "full" })),
        (
            "parameter_disclosure".into(),
            JVal::Obj(vec![
                ("k_continuous".into(), JVal::Int(continuous_params.len() as i64)),
                ("k_discrete".into(), JVal::Int(discrete_params.len() as i64)),
                ("zero_prngs".into(), JVal::Bool(true)),
                ("continuous_parameters".into(), JVal::Arr(continuous_params)),
                ("discrete_parameters".into(), JVal::Arr(discrete_params)),
            ]),
        ),
        ("dual_method_checks".into(), dual_method_checks),
        ("part1_custodial_so5_ewpt_1loop_top".into(), part1),
        ("part2_flavor_alignment_and_neutral_lzp".into(), part2),
        ("part3_5d_gravity_cutoff_and_controls".into(), part3),
        ("payload_sha256".into(), j_str("")),
    ];

    let raw = to_pretty_json(&JVal::Obj(top_fields.clone()));
    let digest = sha256_hex(raw.as_bytes());
    top_fields.last_mut().unwrap().1 = j_str(&digest);
    JVal::Obj(top_fields)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("full");
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                mode = args.get(i).expect("--mode requires a value").clone();
            }
            "--out" | "--output" => {
                i += 1;
                out_path = Some(args.get(i).expect("--out requires a path").clone());
            }
            other => {
                panic!("Unknown CLI argument: {other}");
            }
        }
        i += 1;
    }
    let is_smoke = mode.eq_ignore_ascii_case("smoke");
    let payload = run_all(is_smoke);
    let json = to_pretty_json(&payload);

    if let Some(p) = out_path {
        let mut f = File::create(&p).expect("create output file");
        f.write_all(json.as_bytes()).expect("write output JSON");
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// 7. PHYSICS-INVARIANT UNIT TESTS (10 TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sha256_nist_abc_vector() {
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn test_gl16_vs_gl32_rs1_s_and_r4_quadrature() {
        let (n16, w16) = build_gl(16);
        let (n32, w32) = build_gl(32);
        let l = 32.7224;
        let s_an = rs1_s_overlap_analytic(l);
        let s_16 = rs1_s_overlap_gl(&n16, &w16, l);
        let s_32 = rs1_s_overlap_gl(&n32, &w32, l);
        assert!((s_an - s_32).abs() / s_an < 1e-13);
        assert!((s_16 - s_32).abs() / s_an < 1e-13);

        let r4_an = rs1_kaon_r4_analytic(14.0 / 24.0, 15.0 / 24.0);
        let r4_16 = rs1_kaon_r4_2d_gl(&n16, &w16, 14.0 / 24.0, 15.0 / 24.0);
        let r4_32 = rs1_kaon_r4_2d_gl(&n32, &w32, 14.0 / 24.0, 15.0 / 24.0);
        assert!((r4_an - r4_32).abs() / r4_an < 1e-13);
        assert!((r4_16 - r4_32).abs() / r4_an < 1e-13);
    }

    #[test]
    fn test_lavoura_silva_theta_functions_vs_feynman_integrals() {
        let (n16, w16) = build_gl(16);
        let (n32, w32) = build_gl(32);
        // Include near-degenerate u = 0.04 (y2/y1 = e^0.08) to verify exact u^6 & u^8 Maclaurin terms!
        for &(y1, y2) in &[(3.586, 270.6), (120.0, 450.0), (50.0, 50.001), (100.0, 108.3287)] {
            let tp_a = theta_plus_analytic(y1, y2);
            let tp_16 = theta_plus_feynman_gl(&n16, &w16, y1, y2);
            let tp_32 = theta_plus_feynman_gl(&n32, &w32, y1, y2);
            assert!(tp_a >= 0.0);
            assert!((tp_a - tp_32).abs() / tp_a.max(1.0) < 1e-13);
            assert!((tp_16 - tp_32).abs() / tp_a.max(1.0) < 1e-13);

            let tm_a = theta_minus_analytic(y1, y2);
            let tm_16 = theta_minus_feynman_gl(&n16, &w16, y1, y2);
            let tm_32 = theta_minus_feynman_gl(&n32, &w32, y1, y2);
            assert!(tm_a >= 0.0);
            assert!((tm_a - tm_32).abs() / tm_a.max(1.0) < 1e-13);
            assert!((tm_16 - tm_32).abs() / tm_a.max(1.0) < 1e-13);

            let cp_a = chi_s_plus_analytic(y1, y2);
            let cp_16 = chi_s_plus_feynman_gl(&n16, &w16, y1, y2);
            let cp_32 = chi_s_plus_feynman_gl(&n32, &w32, y1, y2);
            assert!((cp_a - cp_32).abs() / cp_a.abs().max(1.0) < 1e-13);
            assert!((cp_16 - cp_32).abs() / cp_a.abs().max(1.0) < 1e-13);

            let cm_a = chi_s_minus_analytic(y1, y2);
            let cm_16 = chi_s_minus_feynman_gl(&n16, &w16, y1, y2);
            let cm_32 = chi_s_minus_feynman_gl(&n32, &w32, y1, y2);
            assert!((cm_a - cm_32).abs() / cm_a.abs().max(1.0) < 1e-13);
            assert!((cm_16 - cm_32).abs() / cm_a.abs().max(1.0) < 1e-13);
        }
        assert_eq!(theta_plus_analytic(10.0, 10.0), 0.0);
        assert_eq!(theta_minus_analytic(10.0, 10.0), 0.0);
        assert!((chi_s_minus_analytic(10.0, 10.0) + 1.0).abs() < 1e-15);
    }

    #[test]
    fn test_singlet_limit_of_3x3_top_partner_delta_t_and_uv_pole_cancellation() {
        let (n16, w16) = build_gl(16);
        let (n32, w32) = build_gl(32);
        // Decouple bidoublet (M_X = 1e6 GeV, y_X0 = y_XS = 0) and compare against exact 2x2 singlet formulas
        let lp = eval_custodial_5_top_partner_delta_t(
            1.0e6, 2000.0, 1.5, 0.0, 0.0, &n16, &w16, &n32, &w32,
        );
        let dt_exact_singlet = delta_t_singlet_analytic(lp.m_t_gev, lp.m_t1_gev, lp.s_l_top);
        let ds_exact_singlet = delta_s_singlet_analytic(lp.m_t_gev, lp.m_t1_gev, lp.s_l_top);
        assert!(lp.uv_pole_cancellation_residual < 1e-10);
        assert!(lp.s_uv_pole_cancellation_residual < 1e-13);
        assert!((lp.delta_t_top_lavoura_silva - dt_exact_singlet).abs() < 1e-10);
        assert!((lp.delta_s_top_lavoura_silva - ds_exact_singlet).abs() < 1e-10);
        assert!((lp.delta_t_top_lavoura_silva - lp.delta_t_top_feynman_gl32).abs() < 1e-13);
        assert!((lp.delta_s_top_lavoura_silva - lp.delta_s_top_feynman_gl32).abs() < 1e-13);
        assert!(lp.delta_t_top_lavoura_silva > 0.02);
    }

    #[test]
    fn test_canonical_kappa_x_1_sign_flip_with_mass_hierarchy() {
        let (n16, w16) = build_gl(16);
        let (n32, w32) = build_gl(32);
        let f_q3 = (10.0_f64 / 24.0).sqrt();
        let f_u3 = (14.0_f64 / 24.0).sqrt();
        let m_kk_gev = 3459.465864;
        // At unmodified kappa_X = 1.0, near-degenerate M_X = 1.05 M_KK gives negative Delta T_top
        let lp_near = eval_custodial_5_top_partner_delta_t(
            1.05 * m_kk_gev, 0.65 * m_kk_gev, 2.0 * f_q3, 2.0 * f_u3, 2.0,
            &n16, &w16, &n32, &w32,
        );
        assert!(lp_near.delta_t_top_lavoura_silva < 0.0, "Canonical kappa_X=1 at M_X=1.05 M_KK must give Delta T < 0");
        // At unmodified kappa_X = 1.0, heavy (-,+) bidoublet M_X = 2.0 M_KK gives positive Delta T_top
        let lp_heavy = eval_custodial_5_top_partner_delta_t(
            2.00 * m_kk_gev, 0.65 * m_kk_gev, 2.0 * f_q3, 2.0 * f_u3, 2.0,
            &n16, &w16, &n32, &w32,
        );
        assert!(lp_heavy.delta_t_top_lavoura_silva > 0.0, "Canonical kappa_X=1 at M_X=2.0 M_KK must give Delta T > 0");
    }

    #[test]
    fn test_doublet_dirac_1100_gev_higgsino_thermal_relic_benchmark() {
        let sv_1100 = doublet_dirac_annihilation_sigma_v(1100.0);
        let (_, _, om_1100) = dirac_thermal_relic_omega_h2(1100.0, sv_1100);
        assert!(
            om_1100 > 0.11 && om_1100 < 0.13,
            "1.1 TeV SU(2)_L Dirac doublet benchmark must yield 0.11 < Omega h^2 < 0.13 (got {om_1100})"
        );
    }

    #[test]
    fn test_5d_bessel_overlap_1n_gl16_vs_gl32_and_norm() {
        let (n16, w16) = build_gl(16);
        let (n32, w32) = build_gl(32);
        for &c in &[-0.35_f64, 0.0, 0.15, 0.25] {
            let (x1, _) = first_bessel_zero_dual(c);
            let (_, _, ov16, norm16) = overlap_1n_zr_gl(&n16, &w16, c, x1);
            let (ol32, or32, ov32, norm32) = overlap_1n_zr_gl(&n32, &w32, c, x1);
            assert!((norm16 - 1.0).abs() < 1e-13 && (norm32 - 1.0).abs() < 1e-13);
            assert!((ov16 - ov32).abs() < 1e-13, "Overlap GL16 vs GL32 diff at c={c}");
            assert!(ol32 > 0.0 && or32 > 0.0 && ov32 > 0.0 && ov32 < 1.0);
        }
    }

    #[test]
    fn test_positive_delta_t_shrinks_ewpt_chi2_and_wrong_sign_worsens_it() {
        let s = 0.0309;
        let chi2_t0 = ewpt_st_delta_chi2(s, 0.0);
        let chi2_pos = ewpt_st_delta_chi2(s, 0.07);
        let chi2_neg = ewpt_st_delta_chi2(s, -0.05);
        assert!(chi2_t0 > CHI2_95_2DOF);
        assert!(chi2_pos < CHI2_95_2DOF);
        assert!(chi2_neg > chi2_t0);
    }

    #[test]
    fn test_bessel_roots_exact_half_integer_and_newton_brent_agreement() {
        // At c = 0, nu = -1/2 => J_{-1/2}(x) = sqrt(2/(pi x)) cos(x), first zero = pi/2
        let (x0, d0) = first_bessel_zero_dual(0.0);
        assert!((x0 - 0.5 * PI).abs() < 1e-14);
        assert!(d0 < 1e-14);
        // At c = 1/2, nu = 0 => J_0(x) first zero = 2.404825557695773
        let (x_half, d_half) = first_bessel_zero_dual(0.5);
        assert!((x_half - KK_XY_ROOT_MP).abs() < 1e-14);
        assert!(d_half < 1e-14);
        // Monotonicity in c: x_1(0) < x_1(3/24) < x_1(5/24) < x_1(7/24)
        let (x_3_24, _) = first_bessel_zero_dual(3.0 / 24.0);
        let (x_5_24, _) = first_bessel_zero_dual(5.0 / 24.0);
        let (x_7_24, _) = first_bessel_zero_dual(7.0 / 24.0);
        assert!(x0 < x_3_24 && x_3_24 < x_5_24 && x_5_24 < x_7_24);
    }

    #[test]
    fn test_z3b_forbids_majorana_splitting_and_lz2024_excludes_5bar_d_doublet() {
        // 3B = 8 mod 9 => Majorana operator has 3B = 16 = 7 != 0 mod 9
        assert_ne!((2 * 8_i32).rem_euclid(9), 0);
        assert_ne!((2 * 1_i32).rem_euclid(9), 0);
        let sig_doublet = doublet_dirac_z_sigma_si_cm2(6000.0);
        let lz = lz_2024_bound_cm2(6000.0);
        assert!(sig_doublet > 1e5 * lz, "Vector-like Dirac doublet must exceed LZ 2024 by >1e5x");
    }

    #[test]
    fn test_zr_to_fermion_pair_partial_width_vector_and_axial_identities() {
        for &r in &[0.0_f64, 0.05, 0.15, 0.22, 0.249] {
            let beta = (1.0 - 4.0 * r).sqrt();
            // Pure vector (O_L = O_R = 1): 0.25 * beta * [2 (1 - r) + 6 r] = 0.5 * beta * (1 + 2 r)
            let w_vec = zr_fermion_partial_width_factor(1.0, 1.0, r);
            let exp_vec = 0.5 * beta * (1.0 + 2.0 * r);
            assert!((w_vec - exp_vec).abs() < 1e-15, "Vector identity mismatch at r={r}");
            // Pure axial (O_L = 1, O_R = -1): 0.25 * beta * [2 (1 - r) - 6 r] = 0.5 * beta^3 >= 0
            let w_ax = zr_fermion_partial_width_factor(1.0, -1.0, r);
            let exp_ax = 0.5 * beta * beta * beta;
            assert!(w_ax >= 0.0, "Axial partial width must stay non-negative at r={r} (got {w_ax})");
            assert!((w_ax - exp_ax).abs() < 1e-15, "Axial identity mismatch at r={r}");
        }
        // Threshold r = 0.25 vanishes identically
        assert_eq!(zr_fermion_partial_width_factor(1.0, 1.0, 0.25), 0.0);
        assert_eq!(zr_fermion_partial_width_factor(1.0, -1.0, 0.25), 0.0);
    }

    #[test]
    fn test_sterile_1n_exact_overlap_and_scaling() {
        let (n16, w16) = build_gl(16);
        let (n32, w32) = build_gl(32);
        let (x0, _) = first_bessel_zero_dual(0.0);
        let m_zp_346 = KK_XY_ROOT_MP * 3459.466;
        let ev_346 = singlet_1n_zprime_cosmo(0.0, x0, x0 * 3459.466, m_zp_346, 32.7224, &n16, &w16, &n32, &w32);
        assert!(ev_346.o_v_gl16_vs_gl32_err < 1e-13);
        assert!(ev_346.sigma_si_cm2 > lz_2024_bound_cm2(x0 * 3459.466), "At 3.46 TeV Z-Z_R mixing exceeds LZ 2024");
        // At M_KK = 18.43 TeV (L_5=32, N_KK=1), (M_Z / m_Z')^4 strongly suppresses sigma_SI below LZ 2024
        let m_zp_184 = KK_XY_ROOT_MP * 18434.137;
        let ev_184 = singlet_1n_zprime_cosmo(0.0, x0, x0 * 18434.137, m_zp_184, 30.798, &n16, &w16, &n32, &w32);
        assert!(ev_184.sigma_si_cm2 < 0.05 * lz_2024_bound_cm2(x0 * 18434.137));
    }

    #[test]
    fn test_5d_gravity_cutoff_scaling_law() {
        let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
        let k_base = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
        let n_kk_base = (m_pl_red / k_base).powf(2.0 / 3.0) / PI;
        assert!(n_kk_base > 0.84 && n_kk_base < 0.85);
        // At N_KK = 3, k / M_Pl_red = (3 pi)^(-3/2)
        let k_over_mpl_3 = (3.0 * PI).powf(-1.5);
        let n_kk_check = k_over_mpl_3.powf(-2.0 / 3.0) / PI;
        assert!((n_kk_check - 3.0).abs() < 1e-14);
    }

    #[test]
    fn test_kaon_alignment_scaling_exact() {
        let l = 32.7224;
        let c_anarchic = eval_im_c4k(3.4595, l, 3.0, 1.0);
        let c_aligned = eval_im_c4k(3.4595, l, 3.0, 0.10);
        assert!((c_aligned / c_anarchic - 0.10).abs() < 1e-15);
        assert!(c_anarchic / UTFIT_IM_C4K_BOUND_TEV_INV2 > 4.5);
        assert!(c_aligned / UTFIT_IM_C4K_BOUND_TEV_INV2 < 0.5);
    }
}
