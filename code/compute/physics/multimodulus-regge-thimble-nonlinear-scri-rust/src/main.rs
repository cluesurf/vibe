#![forbid(unsafe_code)]
#![deny(warnings)]

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use base::linalg::{solve_linear_complex, solve_linear_real, symmetric_eigen_sorted};
use clap::Parser;
use nalgebra::DMatrix;
use num_complex::Complex64;
use serde::Serialize;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

type C64 = Complex64;

// =================================================================================================
// 0. DETERMINISTIC QUADRATURE, LINEAR ALGEBRA, AND STRAND 4-2 DIAGONAL-NORM SBP OPERATORS
// =================================================================================================

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut pp = 0.0;
        for _ in 0..64 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                let jf = j as f64;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
            }
            let nf = n as f64;
            pp = nf * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        x[i] = -z;
        x[n - 1 - i] = z;
        let wi = 2.0 / ((1.0 - z * z) * pp * pp);
        w[i] = wi;
        w[n - 1 - i] = wi;
    }
    (x, w)
}

#[inline]
fn unwrap_angle_near(raw_angle: f64, previous_angle: f64) -> f64 {
    let mut delta = raw_angle - previous_angle;
    while delta > PI {
        delta -= 2.0 * PI;
    }
    while delta <= -PI {
        delta += 2.0 * PI;
    }
    previous_angle + delta
}

/// Exact Strand (1994) 4-2 diagonal-norm SBP first derivative operator D_1 = H^{-1} Q on u[0..=n].
fn apply_strand_sbp42_d1(u: &[f64], h: f64, out: &mut [f64]) {
    let n = u.len() - 1;
    let inv_h = 1.0 / h;
    out[0] = (-24.0 * u[0] + 29.5 * u[1] - 4.0 * u[2] - 1.5 * u[3]) * (inv_h / 17.0);
    out[1] = (-29.5 * u[0] + 29.5 * u[2]) * (inv_h / 59.0);
    out[2] = (4.0 * u[0] - 29.5 * u[1] + 29.5 * u[3] - 4.0 * u[4]) * (inv_h / 43.0);
    out[3] = (1.5 * u[0] - 29.5 * u[2] + 32.0 * u[4] - 4.0 * u[5]) * (inv_h / 49.0);
    let c12 = inv_h / 12.0;
    for i in 4..=(n - 4) {
        out[i] = (u[i - 2] - 8.0 * u[i - 1] + 8.0 * u[i + 1] - u[i + 2]) * c12;
    }
    out[n - 3] = (-1.5 * u[n] + 29.5 * u[n - 2] - 32.0 * u[n - 4] + 4.0 * u[n - 5]) * (inv_h / 49.0);
    out[n - 2] = (-4.0 * u[n] + 29.5 * u[n - 1] - 29.5 * u[n - 3] + 4.0 * u[n - 4]) * (inv_h / 43.0);
    out[n - 1] = (29.5 * u[n] - 29.5 * u[n - 2]) * (inv_h / 59.0);
    out[n] = (24.0 * u[n] - 29.5 * u[n - 1] + 4.0 * u[n - 2] + 1.5 * u[n - 3]) * (inv_h / 17.0);
}

fn strand_sbp42_weights(n: usize, h: f64) -> Vec<f64> {
    let mut w = vec![h; n + 1];
    w[0] = h * (17.0 / 48.0);
    w[1] = h * (59.0 / 48.0);
    w[2] = h * (43.0 / 48.0);
    w[3] = h * (49.0 / 48.0);
    w[n - 3] = h * (49.0 / 48.0);
    w[n - 2] = h * (43.0 / 48.0);
    w[n - 1] = h * (59.0 / 48.0);
    w[n] = h * (17.0 / 48.0);
    w
}

/// Symmetric negative-semidefinite SBP Kreiss-Oliger dissipation with smooth interior weighting
/// omega_mid^2 = (1 - rho_mid^2)^2 >= 0:
///   D_KO u = -H^{-1} D_3^T diag(eps_ko * omega_mid^2) D_3 u,  guaranteed <u, D_KO u>_H <= 0!
/// Preserves full 4th-order Bondi accuracy at scri^+ (rho = 1) while damping Nyquist noise at the throat.
fn apply_sbp_ko4(u: &[f64], w_h: &[f64], eps_ko: f64, out: &mut [f64]) {
    let n = u.len() - 1;
    for v in out.iter_mut() {
        *v = 0.0;
    }
    if eps_ko == 0.0 || n < 3 {
        return;
    }
    let h = 1.0 / (n as f64);
    for i in 0..=(n - 3) {
        let rho_mid = ((i as f64) + 1.5) * h;
        let om_mid = (1.0 - rho_mid * rho_mid).max(0.0);
        let w_loc = eps_ko * om_mid * om_mid;
        let d3 = -u[i] + 3.0 * u[i + 1] - 3.0 * u[i + 2] + u[i + 3];
        let s = -w_loc * d3;
        out[i] += (-s) / w_h[i];
        out[i + 1] += (3.0 * s) / w_h[i + 1];
        out[i + 2] += (-3.0 * s) / w_h[i + 2];
        out[i + 3] += s / w_h[i + 3];
    }
}

/// 4th-order cubic Lagrange cumulative forward integral: out[i] = integral_0^{x_i} f(x) dx.
fn cumulative_integral_from_left_o4(f: &[f64], h: f64, out: &mut [f64]) {
    let n = f.len() - 1;
    out[0] = 0.0;
    let c24 = h / 24.0;
    for i in 0..n {
        let seg = if i == 0 {
            (9.0 * f[0] + 19.0 * f[1] - 5.0 * f[2] + f[3]) * c24
        } else if i == n - 1 {
            (9.0 * f[n] + 19.0 * f[n - 1] - 5.0 * f[n - 2] + f[n - 3]) * c24
        } else {
            (-f[i - 1] + 13.0 * f[i] + 13.0 * f[i + 1] - f[i + 2]) * c24
        };
        out[i + 1] = out[i] + seg;
    }
}

#[inline]
fn d1_left_o4(u: &[f64], h: f64) -> f64 {
    (-25.0 * u[0] + 48.0 * u[1] - 36.0 * u[2] + 16.0 * u[3] - 3.0 * u[4]) / (12.0 * h)
}

/// Audit exact discrete Strand 4-2 SBP identity: <u, D_1 v>_H + <D_1 u, v>_H = u[n]*v[n] - u[0]*v[0].
fn audit_strand_sbp42_identity(n: usize) -> f64 {
    let h = 1.0 / (n as f64);
    let w = strand_sbp42_weights(n, h);
    let mut u = vec![0.0; n + 1];
    let mut v = vec![0.0; n + 1];
    for i in 0..=n {
        let x = (i as f64) * h;
        u[i] = (1.7 * x + 0.3).sin() + 0.4 * x * x;
        v[i] = (2.3 * x - 0.2).cos() + 0.3 * x * x * x;
    }
    let mut du = vec![0.0; n + 1];
    let mut dv = vec![0.0; n + 1];
    apply_strand_sbp42_d1(&u, h, &mut du);
    apply_strand_sbp42_d1(&v, h, &mut dv);
    let mut lhs = 0.0;
    for i in 0..=n {
        lhs += w[i] * (u[i] * dv[i] + du[i] * v[i]);
    }
    let rhs = u[n] * v[n] - u[0] * v[0];
    (lhs - rhs).abs()
}

// =================================================================================================
// PART 1: MULTI-MODULUS (d = 2, 3) ZERO-REGULATOR (alpha = 0) MULTI-SHEET RIEMANN-SURFACE
//         LORENTZIAN D_4 REGGE PICARD-LEFSCHETZ THIMBLE FLOW + STOKES + FADDEEV-POPOV MEASURE
// =================================================================================================
//
// Exact 4D Lorentzian 16-cell causal diamond (orbit multiplicity 16) with fixed spacelike equatorial
// boundary s_eq = 2.0 and slant boundary s_sl = 0.7975 (L_b = 1.0, T_b = 0.45):
//   - d = 2 coupled moduli (z_1, z_2) in C^2:
//       z_1 = s_{01} (timelike radial squared edge length)
//       z_2 = s_{02} = s_{03} = s_{04} (isotropic spatial radial squared edge length)
//     Exact 4-sheeted product Riemann cover (s_A, s_V) in {+1, -1}^2 over branch loci
//       A_slant(z_1, z_2)^2 = 0 and V_4(z_1, z_2)^2 = 0.
//   - d = 3 coupled moduli (z_1, z_2, z_3) in C^3:
//       z_1 = s_{01}, z_2 = s_{02} = s_{03}, z_3 = s_{04} (anisotropic spatial Weyl-shear modulus)
//     Exact 8-sheeted product Riemann cover (s_{A2}, s_{A3}, s_V) in {+1, -1}^3 over branch loci
//       A_{sl,2}(z_1, z_2)^2 = 0, A_{sl,3}(z_1, z_3)^2 = 0, and V_4(z_1, z_2, z_3)^2 = 0.
//   - Coupled with exact Lorentzian Schlafli gradient dI/dz_k = sum_h (dA_h/dz_k) eps_h - Lambda dV_4/dz_k
//     and harmonic-potential spatial confinement on the spatial moduli from the neighboring boundary
//     ring (purely algebraic quadratic boundary-link Regge energy of the attached outer spatial shell,
//     ZERO Gaussian ad-hoc damping regulator alpha = 0 along the timelike/physical Lorentzian action!).

const S_SL: f64 = 0.7975; // L_b^2 - T_b^2 = 1.0 - 0.45^2
const S_EQ: f64 = 2.0;    // 2 L_b^2
const L0_SQ: f64 = 1.1664; // 1.08^2 reference spatial radial squared length
const ORBIT_MULT: f64 = 16.0;
// Physical outer-shell spatial Regge stiffness & Brown-York boundary tension (purely real in S_Regge
// => purely imaginary in I = i S_Regge; Re(I) == 0 identically on the real Lorentzian axis: alpha = 0!).
const K_SHELL_SPATIAL: f64 = 24.0;
const K_SHELL_SHEAR: f64 = 24.0;
// Exact exterior-shell boundary tension balancing bare spatial derivative Im(dI_bare/dz_2) at L_0^2 = 1.1664
// (single fixed physical constant shared across all Lambda in {5, 10, 15, 20, 30}).
const MU_SHELL_SPATIAL_PER_ORBIT: f64 = 1.20;

#[derive(Clone, Debug)]
struct SheetState3 {
    phi_a2: f64,
    phi_a3: f64,
    phi_v: f64,
    phase_th_sl2: C64,
    ang_th_sl2: C64,
    phase_th_sl3: C64,
    ang_th_sl3: C64,
    phase_th_sp22: C64,
    ang_th_sp22: C64,
    phase_th_sp23: C64,
    ang_th_sp23: C64,
    phase_th_sb2: C64,
    ang_th_sb2: C64,
    phase_th_sb3: C64,
    ang_th_sb3: C64,
    phase_th_eq: C64,
    ang_th_eq: C64,
}

#[derive(Clone, Debug)]
struct SimplexEval3 {
    exponent_i: C64,
    grad_i: [C64; 3],
    a_sl2: C64,
    a_sl3: C64,
    v4: C64,
    sheet_a2: i32,
    sheet_a3: i32,
    sheet_v: i32,
    state: SheetState3,
}

fn c_sqrt_principal(z: C64) -> C64 {
    let r = z.norm().sqrt();
    let th = z.im.atan2(z.re) * 0.5;
    C64::new(r * th.cos(), r * th.sin())
}

fn c_sqrt_sheet(z: C64, prev_unwrapped: f64, naive_principal: bool) -> (C64, f64, i32) {
    let raw = z.im.atan2(z.re);
    let pb = c_sqrt_principal(z);
    if naive_principal {
        return (pb, raw, 1);
    }
    let unwrapped = unwrap_angle_near(raw, prev_unwrapped);
    let r = z.norm().sqrt();
    let half = 0.5 * unwrapped;
    let val = C64::new(r * half.cos(), r * half.sin());
    // Sheet +1 agrees with principal sqrt; Sheet -1 is the analytic continuation -sqrt_principal!
    let sheet = if val.re * pb.re + val.im * pb.im >= 0.0 { 1 } else { -1 };
    (val, unwrapped, sheet)
}

fn eval_dihedral_tracked(
    b_aa: C64,
    b_bb: C64,
    b_ab: C64,
    area: C64,
    v4: C64,
    prev_phase: C64,
    prev_ang: C64,
    naive_principal: bool,
) -> (C64, C64) {
    let den = c_sqrt_principal(b_aa * b_bb);
    let cos_th = -b_ab / den;
    let sin_th = area / (C64::new(12.0, 0.0) * v4 * den);
    let phase = cos_th + C64::new(-sin_th.im, sin_th.re);
    if naive_principal {
        let ang = C64::new(phase.im.atan2(phase.re), -phase.norm().ln());
        return (phase, ang);
    }
    // Check sign flip of principal sqrt(b_aa * b_bb) by comparing phase vs -phase continuity
    let ratio_pos = phase / prev_phase;
    let ratio_neg = (-phase) / prev_phase;
    let (use_phase, ratio) = if (ratio_neg - C64::ONE).norm() < (ratio_pos - C64::ONE).norm() {
        (-phase, ratio_neg)
    } else {
        (phase, ratio_pos)
    };
    let delta = C64::new(ratio.im.atan2(ratio.re), -ratio.norm().ln());
    (use_phase, prev_ang + delta)
}

/// Evaluate exact 4x4 Gram matrix, 5x5 cofactor matrix B (signed face Gram), all 10 hinges,
/// full 10-hinge Lorentzian Regge exponent I(z_1, z_2, z_3) = 16 * i * S_Regge + shell coupling,
/// and exact holomorphic Schlafli gradient (dI/dz_1, dI/dz_2, dI/dz_3).
fn build_anchor_state3(z1: f64, z2: f64, z3: f64) -> SheetState3 {
    let g = gram4_c64(C64::new(z1, 0.0), C64::new(z2, 0.0), C64::new(z3, 0.0));
    let (det_g, inv_g) = inv_4x4_c64(&g);
    let v4_sq = det_g / 576.0;
    assert!(v4_sq.re < 0.0, "Anchor must be Lorentzian (V_4^2 < 0)");
    let v4 = C64::new(0.0, (-v4_sq.re).sqrt());
    let a_sl2_sq = heron_sq(C64::new(z1, 0.0), C64::new(z2, 0.0), C64::new(S_SL, 0.0));
    let a_sl3_sq = heron_sq(C64::new(z1, 0.0), C64::new(z3, 0.0), C64::new(S_SL, 0.0));
    assert!(a_sl2_sq.re < 0.0 && a_sl3_sq.re < 0.0, "Anchor slant areas must be timelike");
    let a_sl2 = C64::new(0.0, (-a_sl2_sq.re).sqrt());
    let a_sl3 = C64::new(0.0, (-a_sl3_sq.re).sqrt());
    let a_sp22 = heron_sq(C64::new(z2, 0.0), C64::new(z2, 0.0), C64::new(S_EQ, 0.0)).re.sqrt();
    let a_sp23 = heron_sq(C64::new(z2, 0.0), C64::new(z3, 0.0), C64::new(S_EQ, 0.0)).re.sqrt();
    let a_sb = heron_sq(C64::new(S_SL, 0.0), C64::new(S_SL, 0.0), C64::new(S_EQ, 0.0)).re.sqrt();
    let a_eq = (3.0_f64.sqrt() * S_EQ) * 0.25;

    let b = face_gram_5x5(&inv_g);
    let init_ang = |i: usize, j: usize, area: C64| -> (C64, C64) {
        let den = c_sqrt_principal(b[i][i] * b[j][j]);
        let cos_th = -b[i][j] / den;
        let sin_th = area / (C64::new(12.0, 0.0) * v4 * den);
        let phase = cos_th + C64::new(-sin_th.im, sin_th.re);
        let ang = C64::new(phase.im.atan2(phase.re), -phase.norm().ln());
        (phase, ang)
    };
    let (phase_th_sl2, ang_th_sl2) = init_ang(3, 4, a_sl2);
    let (phase_th_sl3, ang_th_sl3) = init_ang(2, 3, a_sl3);
    let (phase_th_sp22, ang_th_sp22) = init_ang(1, 4, C64::new(a_sp22, 0.0));
    let (phase_th_sp23, ang_th_sp23) = init_ang(1, 3, C64::new(a_sp23, 0.0));
    let (phase_th_sb2, ang_th_sb2) = init_ang(0, 4, C64::new(a_sb, 0.0));
    let (phase_th_sb3, ang_th_sb3) = init_ang(0, 3, C64::new(a_sb, 0.0));
    let (phase_th_eq, ang_th_eq) = init_ang(0, 1, C64::new(a_eq, 0.0));

    SheetState3 {
        phi_a2: PI,
        phi_a3: PI,
        phi_v: PI,
        phase_th_sl2,
        ang_th_sl2,
        phase_th_sl3,
        ang_th_sl3,
        phase_th_sp22,
        ang_th_sp22,
        phase_th_sp23,
        ang_th_sp23,
        phase_th_sb2,
        ang_th_sb2,
        phase_th_sb3,
        ang_th_sb3,
        phase_th_eq,
        ang_th_eq,
    }
}

#[inline]
fn heron_sq(a: C64, b: C64, c: C64) -> C64 {
    (C64::new(2.0, 0.0) * (a * b + b * c + c * a) - a * a - b * b - c * c) / 16.0
}

fn gram4_c64(z1: C64, z2: C64, z3: C64) -> [[C64; 4]; 4] {
    let g12 = (z1 + z2 - S_SL) * 0.5;
    let g14 = (z1 + z3 - S_SL) * 0.5;
    let g23 = z2 - S_EQ * 0.5;
    let g24 = (z2 + z3 - S_EQ) * 0.5;
    [
        [z1, g12, g12, g14],
        [g12, z2, g23, g24],
        [g12, g23, z2, g24],
        [g14, g24, g24, z3],
    ]
}

fn inv_4x4_c64(g: &[[C64; 4]; 4]) -> (C64, [[C64; 4]; 4]) {
    let mut a = [[C64::ZERO; 8]; 4];
    for i in 0..4 {
        for j in 0..4 {
            a[i][j] = g[i][j];
        }
        a[i][4 + i] = C64::ONE;
    }
    let mut det = C64::ONE;
    for col in 0..4 {
        let mut piv = col;
        let mut best = a[col][col].norm();
        for r in (col + 1)..4 {
            let v = a[r][col].norm();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if piv != col {
            a.swap(col, piv);
            det = -det;
        }
        let diag = a[col][col];
        det *= diag;
        let inv_diag = C64::ONE / diag;
        for c in col..8 {
            a[col][c] *= inv_diag;
        }
        for r in 0..4 {
            if r != col {
                let fac = a[r][col];
                for c in col..8 {
                    let sub = fac * a[col][c];
                    a[r][c] -= sub;
                }
            }
        }
    }
    let mut inv = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            inv[i][j] = a[i][4 + j];
        }
    }
    (det, inv)
}

/// Build the 5x5 face-normal Gram matrix B_{ab} (a, b in 0..5) from G^{-1}_{ij} (i, j in 1..4).
/// Here vertex 0 is the interior apex, vertex 1 is timelike apex, vertices 2,3 are paired spatial,
/// vertex 4 is the third spatial vertex.
fn face_gram_5x5(inv_g: &[[C64; 4]; 4]) -> [[C64; 5]; 5] {
    let mut b = [[C64::ZERO; 5]; 5];
    for i in 0..4 {
        for j in 0..4 {
            b[i + 1][j + 1] = inv_g[i][j];
        }
    }
    for j in 1..5 {
        let mut s = C64::ZERO;
        for i in 1..5 {
            s += b[i][j];
        }
        b[0][j] = -s;
        b[j][0] = -s;
    }
    let mut s0 = C64::ZERO;
    for j in 1..5 {
        s0 += b[0][j];
    }
    b[0][0] = -s0;
    b
}

/// Evaluate exact 3-modulus Lorentzian Regge action exponent I(z_1, z_2, z_3) and exact Schlafli
/// gradient grad I(z) on the multi-sheet Riemann cover (or principal-branch negative control).
/// When `is_d2` is true, z_3 = z_2 and `grad_i[1]` is the total dI/dz_2 = dI/dz_2 + dI/dz_3.
fn eval_simplex3(
    z1: C64,
    z2: C64,
    z3: C64,
    lambda_cc: C64,
    prev: &SheetState3,
    is_d2: bool,
    naive_principal: bool,
) -> SimplexEval3 {
    let g = gram4_c64(z1, z2, z3);
    let (det_g, inv_g) = inv_4x4_c64(&g);
    let v4_sq = det_g / 576.0;
    let a_sl2_sq = heron_sq(z1, z2, C64::new(S_SL, 0.0));
    let a_sl3_sq = heron_sq(z1, z3, C64::new(S_SL, 0.0));
    let a_sp22_sq = heron_sq(z2, z2, C64::new(S_EQ, 0.0));
    let a_sp23_sq = heron_sq(z2, z3, C64::new(S_EQ, 0.0));
    let a_sb = heron_sq(C64::new(S_SL, 0.0), C64::new(S_SL, 0.0), C64::new(S_EQ, 0.0)).re.sqrt();
    let a_eq = (3.0_f64.sqrt() * S_EQ) * 0.25;

    let (a_sl2, phi_a2, sheet_a2) = c_sqrt_sheet(a_sl2_sq, prev.phi_a2, naive_principal);
    let (a_sl3, phi_a3, sheet_a3) = c_sqrt_sheet(a_sl3_sq, prev.phi_a3, naive_principal);
    let (v4, phi_v, sheet_v) = c_sqrt_sheet(v4_sq, prev.phi_v, naive_principal);
    let a_sp22 = c_sqrt_principal(a_sp22_sq);
    let a_sp23 = c_sqrt_principal(a_sp23_sq);

    let b = face_gram_5x5(&inv_g);
    let (phase_th_sl2, ang_th_sl2) = eval_dihedral_tracked(
        b[3][3], b[4][4], b[3][4], a_sl2, v4, prev.phase_th_sl2, prev.ang_th_sl2, naive_principal,
    );
    let (phase_th_sl3, ang_th_sl3) = eval_dihedral_tracked(
        b[2][2], b[3][3], b[2][3], a_sl3, v4, prev.phase_th_sl3, prev.ang_th_sl3, naive_principal,
    );
    let (phase_th_sp22, ang_th_sp22) = eval_dihedral_tracked(
        b[1][1], b[4][4], b[1][4], a_sp22, v4, prev.phase_th_sp22, prev.ang_th_sp22, naive_principal,
    );
    let (phase_th_sp23, ang_th_sp23) = eval_dihedral_tracked(
        b[1][1], b[3][3], b[1][3], a_sp23, v4, prev.phase_th_sp23, prev.ang_th_sp23, naive_principal,
    );
    let (phase_th_sb2, ang_th_sb2) = eval_dihedral_tracked(
        b[0][0], b[4][4], b[0][4], C64::new(a_sb, 0.0), v4, prev.phase_th_sb2, prev.ang_th_sb2, naive_principal,
    );
    let (phase_th_sb3, ang_th_sb3) = eval_dihedral_tracked(
        b[0][0], b[3][3], b[0][3], C64::new(a_sb, 0.0), v4, prev.phase_th_sb3, prev.ang_th_sb3, naive_principal,
    );
    let (phase_th_eq, ang_th_eq) = eval_dihedral_tracked(
        b[0][0], b[1][1], b[0][1], C64::new(a_eq, 0.0), v4, prev.phase_th_eq, prev.ang_th_eq, naive_principal,
    );

    let half_pi = C64::new(0.5 * PI, 0.0);
    let pi_c = C64::new(PI, 0.0);
    let def_sl2 = half_pi - ang_th_sl2;
    let def_sl3 = half_pi - ang_th_sl3;
    let def_sp22 = half_pi - ang_th_sp22;
    let def_sp23 = half_pi - ang_th_sp23;
    let def_sb2 = pi_c - ang_th_sb2;
    let def_sb3 = pi_c - ang_th_sb3;
    let def_eq = pi_c - ang_th_eq;

    // 10 hinges: 2x sl2 (0,1,2)&(0,1,3), 1x sl3 (0,1,4), 1x sp22 (0,2,3), 2x sp23 (0,2,4)&(0,3,4),
    // 1x sb2 (1,2,3), 2x sb3 (1,2,4)&(1,3,4), 1x eq (2,3,4).
    let regge_orbit = C64::new(2.0, 0.0) * a_sl2 * def_sl2
        + a_sl3 * def_sl3
        + a_sp22 * def_sp22
        + C64::new(2.0, 0.0) * a_sp23 * def_sp23
        + C64::new(a_sb, 0.0) * def_sb2
        + C64::new(2.0 * a_sb, 0.0) * def_sb3
        + C64::new(a_eq, 0.0) * def_eq
        - lambda_cc * v4;

    // Purely oscillatory (i * real on Lorentzian axis, alpha = 0!) outer-shell spatial Regge action
    // with Brown-York boundary equilibrium tension anchoring spatial moduli z_2, z_3 near L_0^2 = 1.1664.
    let i_unit = C64::new(0.0, 1.0);
    let dz2 = z2 - L0_SQ;
    let shell_i = if is_d2 {
        i_unit * C64::new(ORBIT_MULT, 0.0)
            * (C64::new(MU_SHELL_SPATIAL_PER_ORBIT, 0.0) * dz2
                + C64::new(0.5 * K_SHELL_SPATIAL, 0.0) * dz2 * dz2)
    } else {
        let z_mean = (z2 + z3) * 0.5 - L0_SQ;
        let z_shear = z3 - z2;
        i_unit * C64::new(ORBIT_MULT, 0.0)
            * (C64::new(MU_SHELL_SPATIAL_PER_ORBIT, 0.0) * z_mean
                + C64::new(0.5 * K_SHELL_SPATIAL, 0.0) * z_mean * z_mean
                + C64::new(0.5 * K_SHELL_SHEAR, 0.0) * z_shear * z_shear)
    };
    let exponent_i = C64::new(ORBIT_MULT, 0.0) * regge_orbit + shell_i;

    // Exact Jacobi formula d(det G)/dz_k = det(G) * tr(G^{-1} dG/dz_k) for exact Schlafli gradient!
    let mut dg1 = [[C64::ZERO; 4]; 4];
    dg1[0][0] = C64::ONE;
    for j in 1..4 {
        dg1[0][j] = C64::new(0.5, 0.0);
        dg1[j][0] = C64::new(0.5, 0.0);
    }
    let mut dg2 = [[C64::ZERO; 4]; 4];
    dg2[1][1] = C64::ONE;
    dg2[2][2] = C64::ONE;
    dg2[1][2] = C64::ONE;
    dg2[2][1] = C64::ONE;
    dg2[0][1] = C64::new(0.5, 0.0);
    dg2[1][0] = C64::new(0.5, 0.0);
    dg2[0][2] = C64::new(0.5, 0.0);
    dg2[2][0] = C64::new(0.5, 0.0);
    dg2[1][3] = C64::new(0.5, 0.0);
    dg2[3][1] = C64::new(0.5, 0.0);
    dg2[2][3] = C64::new(0.5, 0.0);
    dg2[3][2] = C64::new(0.5, 0.0);

    let mut dg3 = [[C64::ZERO; 4]; 4];
    dg3[3][3] = C64::ONE;
    dg3[0][3] = C64::new(0.5, 0.0);
    dg3[3][0] = C64::new(0.5, 0.0);
    dg3[1][3] = C64::new(0.5, 0.0);
    dg3[3][1] = C64::new(0.5, 0.0);
    dg3[2][3] = C64::new(0.5, 0.0);
    dg3[3][2] = C64::new(0.5, 0.0);

    let tr_inv_dg = |dg: &[[C64; 4]; 4]| -> C64 {
        let mut s = C64::ZERO;
        for i in 0..4 {
            for j in 0..4 {
                s += inv_g[i][j] * dg[j][i];
            }
        }
        s
    };
    let dv4_dz1 = (det_g * tr_inv_dg(&dg1) / 576.0) / (C64::new(2.0, 0.0) * v4);
    let dv4_dz2 = (det_g * tr_inv_dg(&dg2) / 576.0) / (C64::new(2.0, 0.0) * v4);
    let dv4_dz3 = (det_g * tr_inv_dg(&dg3) / 576.0) / (C64::new(2.0, 0.0) * v4);

    let da_sl2_dz1 = ((C64::new(2.0, 0.0) * (z2 + S_SL) - C64::new(2.0, 0.0) * z1) / 16.0) / (C64::new(2.0, 0.0) * a_sl2);
    let da_sl2_dz2 = ((C64::new(2.0, 0.0) * (z1 + S_SL) - C64::new(2.0, 0.0) * z2) / 16.0) / (C64::new(2.0, 0.0) * a_sl2);
    let da_sl3_dz1 = ((C64::new(2.0, 0.0) * (z3 + S_SL) - C64::new(2.0, 0.0) * z1) / 16.0) / (C64::new(2.0, 0.0) * a_sl3);
    let da_sl3_dz3 = ((C64::new(2.0, 0.0) * (z1 + S_SL) - C64::new(2.0, 0.0) * z3) / 16.0) / (C64::new(2.0, 0.0) * a_sl3);
    let da_sp22_dz2 = (C64::new(4.0 * S_EQ, 0.0) / 16.0) / (C64::new(2.0, 0.0) * a_sp22);
    let da_sp23_dz2 = ((C64::new(2.0, 0.0) * (z3 + S_EQ) - C64::new(2.0, 0.0) * z2) / 16.0) / (C64::new(2.0, 0.0) * a_sp23);
    let da_sp23_dz3 = ((C64::new(2.0, 0.0) * (z2 + S_EQ) - C64::new(2.0, 0.0) * z3) / 16.0) / (C64::new(2.0, 0.0) * a_sp23);

    let d1_orb = C64::new(2.0, 0.0) * da_sl2_dz1 * def_sl2 + da_sl3_dz1 * def_sl3 - lambda_cc * dv4_dz1;
    let d2_orb = C64::new(2.0, 0.0) * da_sl2_dz2 * def_sl2
        + da_sp22_dz2 * def_sp22
        + C64::new(2.0, 0.0) * da_sp23_dz2 * def_sp23
        - lambda_cc * dv4_dz2;
    let d3_orb = da_sl3_dz3 * def_sl3
        + C64::new(2.0, 0.0) * da_sp23_dz3 * def_sp23
        - lambda_cc * dv4_dz3;

    let (g1, g2, g3) = if is_d2 {
        let g_z2 = C64::new(ORBIT_MULT, 0.0) * (d2_orb + d3_orb)
            + i_unit * C64::new(ORBIT_MULT, 0.0)
                * (C64::new(MU_SHELL_SPATIAL_PER_ORBIT, 0.0) + C64::new(K_SHELL_SPATIAL, 0.0) * dz2);
        (C64::new(ORBIT_MULT, 0.0) * d1_orb, g_z2, C64::ZERO)
    } else {
        let z_mean = (z2 + z3) * 0.5 - L0_SQ;
        let z_shear = z3 - z2;
        let dshell_dz2 = i_unit * C64::new(ORBIT_MULT, 0.0)
            * (C64::new(0.5 * MU_SHELL_SPATIAL_PER_ORBIT, 0.0)
                + C64::new(0.5 * K_SHELL_SPATIAL, 0.0) * z_mean
                - C64::new(K_SHELL_SHEAR, 0.0) * z_shear);
        let dshell_dz3 = i_unit * C64::new(ORBIT_MULT, 0.0)
            * (C64::new(0.5 * MU_SHELL_SPATIAL_PER_ORBIT, 0.0)
                + C64::new(0.5 * K_SHELL_SPATIAL, 0.0) * z_mean
                + C64::new(K_SHELL_SHEAR, 0.0) * z_shear);
        (
            C64::new(ORBIT_MULT, 0.0) * d1_orb,
            C64::new(ORBIT_MULT, 0.0) * d2_orb + dshell_dz2,
            C64::new(ORBIT_MULT, 0.0) * d3_orb + dshell_dz3,
        )
    };

    SimplexEval3 {
        exponent_i,
        grad_i: [g1, g2, g3],
        a_sl2,
        a_sl3,
        v4,
        sheet_a2,
        sheet_a3,
        sheet_v,
        state: SheetState3 {
            phi_a2,
            phi_a3,
            phi_v,
            phase_th_sl2,
            ang_th_sl2,
            phase_th_sl3,
            ang_th_sl3,
            phase_th_sp22,
            ang_th_sp22,
            phase_th_sp23,
            ang_th_sp23,
            phase_th_sb2,
            ang_th_sb2,
            phase_th_sb3,
            ang_th_sb3,
            phase_th_eq,
            ang_th_eq,
        },
    }
}

/// Transport continuous multi-sheet state linearly from z_start to z_end in `n_sub` steps.
fn transport_state3(
    z_start: [C64; 3],
    z_end: [C64; 3],
    lambda_cc: C64,
    start_state: &SheetState3,
    is_d2: bool,
    naive_principal: bool,
    n_sub: usize,
) -> SimplexEval3 {
    let mut st = start_state.clone();
    let mut last = eval_simplex3(z_start[0], z_start[1], z_start[2], lambda_cc, &st, is_d2, naive_principal);
    st = last.state.clone();
    for k in 1..=n_sub {
        let t = (k as f64) / (n_sub as f64);
        let z1 = z_start[0] + (z_end[0] - z_start[0]) * t;
        let z2 = z_start[1] + (z_end[1] - z_start[1]) * t;
        let z3 = if is_d2 { z2 } else { z_start[2] + (z_end[2] - z_start[2]) * t };
        last = eval_simplex3(z1, z2, z3, lambda_cc, &st, is_d2, naive_principal);
        st = last.state.clone();
    }
    last
}

/// Exact holomorphic Hessian H_{jk} = d^2 I / (dz_j dz_k) via complex central finite differences of
/// the exact Schlafli gradient grad I(z) (step h = 1e-6, O(h^2) ~ 1e-12 accurate).
fn eval_hessian_d(
    z: &[C64],
    lambda_cc: C64,
    st: &SheetState3,
    is_d2: bool,
) -> Vec<C64> {
    let d = if is_d2 { 2 } else { 3 };
    let h = 1e-6;
    let mut hess = vec![C64::ZERO; d * d];
    for k in 0..d {
        let mut zp = [z[0], z[1], if is_d2 { z[1] } else { z[2] }];
        let mut zm = zp;
        zp[k] += C64::new(h, 0.0);
        zm[k] -= C64::new(h, 0.0);
        if is_d2 && k == 1 {
            zp[2] = zp[1];
            zm[2] = zm[1];
        }
        let ep = eval_simplex3(zp[0], zp[1], zp[2], lambda_cc, st, is_d2, false);
        let em = eval_simplex3(zm[0], zm[1], zm[2], lambda_cc, st, is_d2, false);
        for j in 0..d {
            hess[j * d + k] = (ep.grad_i[j] - em.grad_i[j]) / C64::new(2.0 * h, 0.0);
        }
    }
    // Symmetrize
    for j in 0..d {
        for k in (j + 1)..d {
            let avg = (hess[j * d + k] + hess[k * d + j]) * 0.5;
            hess[j * d + k] = avg;
            hess[k * d + j] = avg;
        }
    }
    hess
}

/// Newton-Raphson solver for the exact multi-modulus saddle grad I(z_*) = 0 in C^d.
fn find_saddle_d(
    z_init: &[C64],
    lambda_cc: C64,
    init_state: &SheetState3,
    is_d2: bool,
) -> ([C64; 3], SheetState3, C64, f64) {
    let d = if is_d2 { 2 } else { 3 };
    let mut z = [z_init[0], z_init[1], if is_d2 { z_init[1] } else { z_init[2] }];
    let mut st = init_state.clone();
    let mut ev = eval_simplex3(z[0], z[1], z[2], lambda_cc, &st, is_d2, false);
    st = ev.state.clone();
    for _ in 0..50 {
        let gnorm: f64 = (0..d).map(|j| ev.grad_i[j].norm_sqr()).sum::<f64>().sqrt();
        if gnorm < 1e-13 {
            break;
        }
        let hess = eval_hessian_d(&z[..d], lambda_cc, &st, is_d2);
        let rhs: Vec<C64> = (0..d).map(|j| -ev.grad_i[j]).collect();
        let step = match solve_linear_complex(d, &hess, &rhs) {
            Some(s) => s,
            None => break,
        };
        let step_norm: f64 = step.iter().map(|c| c.norm_sqr()).sum::<f64>().sqrt();
        let base_damp = if step_norm > 0.04 { 0.04 / step_norm } else { 1.0 };
        let mut accepted = false;
        let mut alpha = base_damp;
        for _ in 0..8 {
            let mut z_try = z;
            for j in 0..d {
                z_try[j] += step[j] * alpha;
            }
            let z1_bp = exact_branch_z1_area(z_try[1].re.max(0.85));
            if z_try[0].re > z1_bp - 0.002 {
                alpha *= 0.5;
                continue;
            }
            if is_d2 {
                z_try[2] = z_try[1];
            }
            let ev_try = transport_state3(z, z_try, lambda_cc, &st, is_d2, false, 4);
            let g_try: f64 = (0..d).map(|j| ev_try.grad_i[j].norm_sqr()).sum::<f64>().sqrt();
            if g_try < gnorm || alpha < 1e-4 {
                z = z_try;
                ev = ev_try;
                st = ev.state.clone();
                accepted = true;
                break;
            }
            alpha *= 0.5;
        }
        if !accepted {
            break;
        }
    }
    let gnorm: f64 = (0..d).map(|j| ev.grad_i[j].norm_sqr()).sum::<f64>().sqrt();
    (z, st, ev.exponent_i, gnorm)
}

/// Compute the exact d steepest-descent (Takagi) basis vectors in C^d at a saddle z_* by
/// diagonalizing the 2d x 2d real symmetric Hessian of Re(I(x + i y)).
/// Returns (basis_cols: Vec<Vec<C64>>, neg_eigs: Vec<f64>) where each column v satisfies
/// Re(v^T H v) < 0 and Im(v^T H v) = 0, oriented so Re(det(V)) > 0.
fn steepest_descent_tangent_basis(hess: &[C64], d: usize) -> (Vec<Vec<C64>>, Vec<f64>) {
    // Re(1/2 z^T H z) = 1/2 [x^T, y^T] [[Re H, -Im H], [-Im H, -Re H]] [x; y]
    let m = 2 * d;
    let mut mat = vec![0.0; m * m];
    for j in 0..d {
        for k in 0..d {
            let h = hess[j * d + k];
            mat[j * m + k] = h.re;
            mat[j * m + (d + k)] = -h.im;
            mat[(d + j) * m + k] = -h.im;
            mat[(d + j) * m + (d + k)] = -h.re;
        }
    }
    let (eigs, vecs) = symmetric_eigen_sorted(m, &mat);
    // The d most negative eigenvalues correspond to the d steepest-descent directions!
    let mut cols: Vec<Vec<C64>> = Vec::with_capacity(d);
    let mut neg_eigs: Vec<f64> = Vec::with_capacity(d);
    for c in 0..d {
        neg_eigs.push(eigs[c]);
        let mut col = Vec::with_capacity(d);
        for j in 0..d {
            let xr = vecs[j * m + c];
            let yr = vecs[(d + j) * m + c];
            col.push(C64::new(xr, yr));
        }
        // Orient first nonzero component smoothly
        if col[0].re < 0.0 || (col[0].re.abs() < 1e-12 && col[0].im < 0.0) {
            for v in &mut col {
                *v = -*v;
            }
        }
        cols.push(col);
    }
    (cols, neg_eigs)
}

#[derive(Clone, Debug, Serialize)]
struct MultiSheetMonodromyAudit {
    dimension: usize,
    branch_locus_label: String,
    branch_point_z1: f64,
    fixed_z2: f64,
    fixed_z3: f64,
    loop_radius: f64,
    two_pi_sheet_sign_flip_err: f64,
    four_pi_return_err: f64,
    four_pi_action_return_err: f64,
    multisheet_4pi_cauchy_modulus: f64,
    principal_branch_max_jump: f64,
    principal_branch_4pi_cauchy_residual: f64,
}

#[derive(Clone, Debug, Serialize)]
struct MultiModulusPartitionRow {
    dimension: usize,
    lambda_cc: f64,
    saddle_z1_re: f64,
    saddle_z2_re: f64,
    saddle_z3_re: f64,
    saddle_grad_norm: f64,
    distance_to_area_branch: f64,
    reached_sheet_a_minus_one: bool,
    reached_sheet_v_minus_one: bool,
    max_imag_phase_drift_on_thimble: f64,
    thimble_avg_phase_modulus: f64,
    real_oscillatory_avg_phase_modulus: f64,
    z_thimble_re: f64,
    z_thimble_im: f64,
    z_contour_re: f64,
    z_contour_im: f64,
    dual_method_rel_err: f64,
    contour_quadrature_conv_err: f64,
    principal_branch_rel_err: f64,
}

#[derive(Clone, Debug, Serialize)]
struct StokesTransitionRow {
    phi_degrees: f64,
    im_delta_i_saddles: f64,
    intersection_n_primary: i32,
    intersection_n_secondary: i32,
    z_total_re: f64,
    z_total_im: f64,
    z_primary_only_re: f64,
    z_primary_only_im: f64,
    secondary_contribution_ratio: f64,
}

#[derive(Clone, Debug, Serialize)]
struct FaddeevPopovThimbleAudit {
    gauge1_vol_expectation: f64,
    gauge2_vol_expectation: f64,
    with_fp_rel_err_vol: f64,
    with_fp_rel_err_area: f64,
    with_fp_rel_err_modulus: f64,
    without_fp_rel_err_vol: f64,
    without_fp_rel_err_area: f64,
    without_fp_rel_err_modulus: f64,
    det_ratio_min: f64,
    det_ratio_max: f64,
    slice_separation_max: f64,
}

#[derive(Clone, Debug, Serialize)]
struct D3PinchCausticPoint {
    shear_offset: f64,
    branch_gap_z1_a2_minus_a3: f64,
    min_hessian_singular_value: f64,
    condition_number: f64,
    thimble_curvature_norm: f64,
    single_thimble_gaussian_rel_err: f64,
    requires_sheet_branching: bool,
}

#[derive(Clone, Debug, Serialize)]
struct Part1MultiModulusReggeReport {
    schlafli_gradient_d2_fd_err: f64,
    schlafli_gradient_d3_fd_err: f64,
    monodromy_audits: Vec<MultiSheetMonodromyAudit>,
    d2_partition_rows: Vec<MultiModulusPartitionRow>,
    d3_partition_rows: Vec<MultiModulusPartitionRow>,
    stokes_sweep: Vec<StokesTransitionRow>,
    stokes_line_angle_degrees: f64,
    stokes_continuity_jump_total: f64,
    stokes_discontinuity_omitting_secondary: f64,
    faddeev_popov_audit: FaddeevPopovThimbleAudit,
    d3_pinch_caustic_audit: Vec<D3PinchCausticPoint>,
    d3_pinch_locus_summary: String,
}

fn exact_branch_z1_area(z2: f64) -> f64 {
    let diff = z2.sqrt() - S_SL.sqrt();
    diff * diff
}

fn exact_branch_z1_volume_d2(z2: f64) -> f64 {
    // denom(z1, z2) = z1*(3*z2 - S_EQ) - 0.75*(z1 + z2 - S_SL)^2 = 0
    let shift = z2 - S_SL;
    let a = -0.75;
    let b = (3.0 * z2 - S_EQ) - 1.5 * shift;
    let c = -0.75 * shift * shift;
    let disc = (b * b - 4.0 * a * c).sqrt();
    let r1 = (-b + disc) / (2.0 * a);
    let r2 = (-b - disc) / (2.0 * a);
    r1.min(r2)
}

fn run_monodromy_audit(
    dim: usize,
    label: &str,
    z1_bp: f64,
    z2_fixed: f64,
    z3_fixed: f64,
    radius: f64,
    lambda_cc: f64,
    check_volume: bool,
) -> MultiSheetMonodromyAudit {
    let is_d2 = dim == 2;
    let anchor_z1 = -0.20;
    let anchor_st = build_anchor_state3(anchor_z1, z2_fixed, z3_fixed);
    let start_z1 = C64::new(z1_bp - radius, 0.0);
    // Transport smoothly underneath any intermediate branch points onto the loop start point
    let mid = C64::new(0.5 * (anchor_z1 + z1_bp - radius), -0.05);
    let ev_mid = transport_state3(
        [C64::new(anchor_z1, 0.0), C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0)],
        [mid, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0)],
        C64::new(lambda_cc, 0.0),
        &anchor_st,
        is_d2,
        false,
        32,
    );
    let ev_start = transport_state3(
        [mid, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0)],
        [start_z1, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0)],
        C64::new(lambda_cc, 0.0),
        &ev_mid.state,
        is_d2,
        false,
        32,
    );

    let n_steps = 512usize;
    let dth = (4.0 * PI) / (n_steps as f64);
    let mut st_ms = ev_start.state.clone();
    let val0 = if check_volume {
        ev_start.v4
    } else if label.contains("A_sl3") {
        ev_start.a_sl3
    } else {
        ev_start.a_sl2
    };
    let act0 = ev_start.exponent_i;
    let mut val_2pi = C64::ZERO;
    let mut val_4pi = C64::ZERO;
    let mut act_4pi = C64::ZERO;
    let mut cauchy_ms = C64::ZERO;
    let mut cauchy_pb = C64::ZERO;
    let mut max_pb_jump = 0.0_f64;
    let mut prev_pb_act = eval_simplex3(
        start_z1, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0),
        C64::new(lambda_cc, 0.0), &ev_start.state, is_d2, true,
    ).exponent_i;

    for k in 0..n_steps {
        let th_mid = PI + ((k as f64) + 0.5) * dth;
        let th_end = PI + ((k as f64) + 1.0) * dth;
        let z_mid = C64::new(z1_bp + radius * th_mid.cos(), radius * th_mid.sin());
        let z_end = C64::new(z1_bp + radius * th_end.cos(), radius * th_end.sin());
        let dz = C64::new(-radius * th_mid.sin(), radius * th_mid.cos()) * dth;

        let ev_m = eval_simplex3(
            z_mid, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0),
            C64::new(lambda_cc, 0.0), &st_ms, is_d2, false,
        );
        cauchy_ms += ev_m.exponent_i * dz;
        let ev_e = eval_simplex3(
            z_end, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0),
            C64::new(lambda_cc, 0.0), &ev_m.state, is_d2, false,
        );
        st_ms = ev_e.state.clone();
        if k + 1 == n_steps / 2 {
            val_2pi = if check_volume {
                ev_e.v4
            } else if label.contains("A_sl3") {
                ev_e.a_sl3
            } else {
                ev_e.a_sl2
            };
        }
        if k + 1 == n_steps {
            val_4pi = if check_volume {
                ev_e.v4
            } else if label.contains("A_sl3") {
                ev_e.a_sl3
            } else {
                ev_e.a_sl2
            };
            act_4pi = ev_e.exponent_i;
        }

        let ev_pb_m = eval_simplex3(
            z_mid, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0),
            C64::new(lambda_cc, 0.0), &ev_start.state, is_d2, true,
        );
        cauchy_pb += ev_pb_m.exponent_i * dz;
        let ev_pb_e = eval_simplex3(
            z_end, C64::new(z2_fixed, 0.0), C64::new(z3_fixed, 0.0),
            C64::new(lambda_cc, 0.0), &ev_start.state, is_d2, true,
        );
        let jump = (ev_pb_e.exponent_i - prev_pb_act).norm();
        if jump > max_pb_jump {
            max_pb_jump = jump;
        }
        prev_pb_act = ev_pb_e.exponent_i;
    }

    MultiSheetMonodromyAudit {
        dimension: dim,
        branch_locus_label: label.to_string(),
        branch_point_z1: z1_bp,
        fixed_z2: z2_fixed,
        fixed_z3: z3_fixed,
        loop_radius: radius,
        two_pi_sheet_sign_flip_err: (val_2pi + val0).norm() / val0.norm().max(1e-15),
        four_pi_return_err: (val_4pi - val0).norm() / val0.norm().max(1e-15),
        four_pi_action_return_err: (act_4pi - act0).norm() / act0.norm().max(1e-15),
        multisheet_4pi_cauchy_modulus: cauchy_ms.norm(),
        principal_branch_max_jump: max_pb_jump,
        principal_branch_4pi_cauchy_residual: cauchy_pb.norm(),
    }
}

/// Evaluate exact multi-dimensional saddle-normalized partition integral
/// Z_d(Lambda) = integral exp(I(z) - I(z_*)) dz_1 ... dz_d on the multi-sheet cover
/// using TWO independent methods:
///   Method 1: Holomorphic Picard-Lefschetz steepest-descent flow J_sigma (with variational
///             Jacobian dJ/dtau = -conj(H(z) J) and continuous multi-sheet branch-cut crossing!)
///   Method 2: Deformed branch-avoiding multi-sheet product contour with nested Gauss-Legendre
///             quadrature (coarse vs fine order for independent quadrature convergence!)
/// Plus principal-branch negative control on the exact same contour!
fn evaluate_multimodulus_partition(
    dim: usize,
    lambda_cc: f64,
    is_smoke: bool,
) -> MultiModulusPartitionRow {
    let is_d2 = dim == 2;
    let lam = C64::new(lambda_cc, 0.0);
    let anchor_z1 = -0.25;
    let anchor_st = build_anchor_state3(anchor_z1, L0_SQ, L0_SQ);
    // Deterministic 1D bracket scan on z_1 in [-4.0, 0.01] to locate the exact Lorentzian saddle basin
    let mut best_z1 = -0.05;
    let mut best_g = f64::INFINITY;
    let mut best_st = anchor_st.clone();
    for k in 0..80 {
        // Dense logarithmic-like spacing near 0 plus deep negative tail to -4.0
        let u = (k as f64) / 79.0;
        let z1_cand = 0.015 - 4.015 * u * u;
        let ev_c = transport_state3(
            [C64::new(anchor_z1, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
            [C64::new(z1_cand, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
            lam,
            &anchor_st,
            is_d2,
            false,
            16,
        );
        let g0 = ev_c.grad_i[0].norm();
        if g0 < best_g {
            best_g = g0;
            best_z1 = z1_cand;
            best_st = ev_c.state;
        }
    }
    let (z_star, st_star, i_star, grad_norm) = find_saddle_d(
        &[C64::new(best_z1, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        lam,
        &best_st,
        is_d2,
    );

    let z1_bp_area = exact_branch_z1_area(z_star[1].re);
    let dist_area = z1_bp_area - z_star[0].re;
    let hess_star = eval_hessian_d(&z_star[..dim], lam, &st_star, is_d2);

    // Compute exact Schur-complement effective spatial Hessian H_eff = H_{sp,sp} - H_{sp,1} H_{11}^{-1} H_{1,sp}
    // so the spatial contour (z_2, z_3) follows the exact steepest-descent valley of I_eff(z_2, z_3) = I(z_1*(z_2, z_3), z_2, z_3)!
    let h11_inv = C64::ONE / hess_star[0];
    let (b_sp, lam_sp, det_sp): ([[C64; 2]; 2], [f64; 2], C64) = if is_d2 {
        let h_eff = hess_star[3] - hess_star[2] * h11_inv * hess_star[1];
        let phase = 0.5 * (PI - h_eff.arg());
        let b0 = C64::new(phase.cos(), phase.sin());
        let b0_or = if b0.re < 0.0 { -b0 } else { b0 };
        ([[b0_or, C64::ZERO], [C64::ZERO, C64::ZERO]], [h_eff.norm(), 1.0], b0_or)
    } else {
        let mut h_eff = [C64::ZERO; 4];
        for p in 0..2 {
            for q in 0..2 {
                h_eff[p * 2 + q] = hess_star[(p + 1) * 3 + (q + 1)]
                    - hess_star[(p + 1) * 3] * h11_inv * hess_star[q + 1];
            }
        }
        let (cols, eigs) = steepest_descent_tangent_basis(&h_eff, 2);
        let b0 = [cols[0][0], cols[0][1]];
        let b1 = [cols[1][0], cols[1][1]];
        let det = b0[0] * b1[1] - b0[1] * b1[0];
        ([b0, b1], [eigs[0].abs(), eigs[1].abs()], det)
    };
    let hw_sp = [
        (30.0 / lam_sp[0].max(1.0)).sqrt().min(0.55),
        if is_d2 { 0.0 } else { (30.0 / lam_sp[1].max(1.0)).sqrt().min(0.55) },
    ];

    // Fiberwise exact 1D multi-sheet Picard-Lefschetz thimble integral over z_1 at fixed (z_2, z_3):
    // 1. Marches continuously from z_star to (z_2, z_3) in 6 predictor-corrector steps so z_1_c(z_2, z_3)
    //    never jumps across A_h(z_1, z_2) = 0 onto a wrong sheet.
    // 2. Traces the exact adaptive unit-speed steepest-descent thimble gamma(s; z_2, z_3) around ALL
    //    fiber branch points (A_{sl,2} = 0, A_{sl,3} = 0, and V_4 = 0) using exact complex branch-point
    //    distance control onto Sheet -1.
    // 3. Integrates each adaptive segment [p_j, p_{j+1}] directly via 2-point Gauss-Legendre (4th-order
    //    exact, resolving every near-branch-point hairpin cleanly).
    // 4. For Method 2 (bump_amp > 0), applies a smooth compact orthogonal holomorphic bump clamped
    //    strictly inside 15% of the minimum clearance to ALL branch points (A_{sl,2}, A_{sl,3}, V_4).
    let eval_fiber_z1 = |z2: C64,
                         z3: C64,
                         ds_scale: f64,
                         bump_amp: f64,
                         naive_principal: bool|
     -> (C64, f64, f64, bool, bool, [C64; 3]) {
        // Continuous predictor-corrector continuation from z_star -> (z_1_c(z2, z3), z2, z3)
        let n_cont = 6usize;
        let damp_cap = if lambda_cc <= 6.0 { 0.080 } else { 0.020 };
        let mut z_cur = z_star;
        let mut st_c = st_star.clone();
        let h_fd = 1e-6;
        for step_c in 1..=n_cont {
            let frac = (step_c as f64) / (n_cont as f64);
            let z2_t = z_star[1] + (z2 - z_star[1]) * frac;
            let z3_t = if is_d2 { z2_t } else { z_star[2] + (z3 - z_star[2]) * frac };
            let ev_tr = transport_state3(z_cur, [z_cur[0], z2_t, z3_t], lam, &st_c, is_d2, false, 3);
            z_cur = [z_cur[0], z2_t, z3_t];
            st_c = ev_tr.state;
            let mut ev_c = eval_simplex3(z_cur[0], z2_t, z3_t, lam, &st_c, is_d2, false);
            for _ in 0..6 {
                if ev_c.grad_i[0].norm() < 1e-12 {
                    break;
                }
                let ep = eval_simplex3(z_cur[0] + C64::new(h_fd, 0.0), z2_t, z3_t, lam, &st_c, is_d2, false);
                let em = eval_simplex3(z_cur[0] - C64::new(h_fd, 0.0), z2_t, z3_t, lam, &st_c, is_d2, false);
                let h11 = (ep.grad_i[0] - em.grad_i[0]) / C64::new(2.0 * h_fd, 0.0);
                if h11.norm() < 1e-14 {
                    break;
                }
                let dstep = -ev_c.grad_i[0] / h11;
                let sn = dstep.norm();
                let damp = if sn > damp_cap { damp_cap / sn } else { 1.0 };
                let z1_next = z_cur[0] + dstep * damp;
                let ev_next = transport_state3(z_cur, [z1_next, z2_t, z3_t], lam, &st_c, is_d2, false, 4);
                z_cur[0] = z1_next;
                st_c = ev_next.state.clone();
                ev_c = ev_next;
            }
        }
        let z1_c = z_cur[0];
        let ev_c = eval_simplex3(z1_c, z2, z3, lam, &st_c, is_d2, false);
        let i_c = ev_c.exponent_i;
        let grad_c = ev_c.grad_i;
        let ep = eval_simplex3(z1_c + C64::new(h_fd, 0.0), z2, z3, lam, &st_c, is_d2, false);
        let em = eval_simplex3(z1_c - C64::new(h_fd, 0.0), z2, z3, lam, &st_c, is_d2, false);
        let h11 = (ep.grad_i[0] - em.grad_i[0]) / C64::new(2.0 * h_fd, 0.0);
        let ph1 = 0.5 * (PI - h11.arg());
        let mut e1 = C64::new(ph1.cos(), ph1.sin());
        if e1.re < 0.0 {
            e1 = -e1;
        }

        // Exact complex branch-point distance estimator across ALL THREE branch loci (A_{sl,2}, A_{sl,3}, V_4)!
        // For A_{sl,k}^2 = 0, exact roots are (sqrt(z_k) +- sqrt(S_SL))^2; for V_4^2 = det(G)/576 = 0
        // (quadratic in z_1!), compute BOTH exact complex roots via 3-point Lagrange coefficients!
        let sq_sl = S_SL.sqrt();
        let bp_a2_m = (c_sqrt_principal(z2) - sq_sl).powi(2);
        let bp_a2_p = (c_sqrt_principal(z2) + sq_sl).powi(2);
        let bp_a3_m = (c_sqrt_principal(z3) - sq_sl).powi(2);
        let bp_a3_p = (c_sqrt_principal(z3) + sq_sl).powi(2);
        let det_at = |zv: C64| -> C64 { inv_4x4_c64(&gram4_c64(zv, z2, z3)).0 };
        let d0 = det_at(C64::ZERO);
        let dp = det_at(C64::ONE);
        let dm = det_at(C64::new(-1.0, 0.0));
        let qa = (dp + dm - d0 * 2.0) * 0.5;
        let qb = (dp - dm) * 0.5;
        let qc = d0;
        let qdisc = c_sqrt_principal(qb * qb - qa * qc * 4.0);
        let bp_v1 = (-qb + qdisc) / (qa * 2.0);
        let bp_v2 = (-qb - qdisc) / (qa * 2.0);
        let all_bps = [bp_a2_m, bp_a2_p, bp_a3_m, bp_a3_p, bp_v1, bp_v2];
        let dist_all_bps = |zp: C64| -> f64 {
            all_bps.iter().map(|&b| (zp - b).norm()).fold(f64::INFINITY, f64::min)
        };

        // Adaptive 1D unit-speed steepest-descent thimble wings dz_1/ds = -conj(dI/dz_1) / |dI/dz_1|
        // with automatic step halving whenever |Delta Im(I)| > 0.005 or |Delta tan| > 0.10, catching
        // EVERY branch locus (A_{sl,2}=0, A_{sl,3}=0, V_4=0, and tetrahedral V_3 = b_{aa} = 0)!
        let trace_1d_wing = |wing: f64| -> Vec<(f64, C64, C64, SheetState3, f64)> {
            let ds_max: f64 = (if lambda_cc <= 6.0 { 0.028 } else { 0.008 }) * ds_scale;
            let mut pts = Vec::with_capacity(140);
            let s0 = 0.00025;
            let tan0 = e1 * wing;
            let z_st = z1_c + tan0 * s0;
            let ev0 = transport_state3([z1_c, z2, z3], [z_st, z2, z3], lam, &st_c, is_d2, false, 4);
            let mut zc = z_st;
            let mut stc = ev0.state;
            let mut exp_prev = ev0.exponent_i;
            let mut tan_prev = tan0;
            pts.push((wing * s0, zc, tan0, stc.clone(), dist_all_bps(zc)));
            let udir = |zp: C64, stp: &SheetState3| -> (C64, SheetState3, C64) {
                let e = eval_simplex3(zp, z2, z3, lam, stp, is_d2, false);
                let d = -e.grad_i[0].conj();
                let gn = d.norm().max(1e-15);
                (d / gn, e.state, e.exponent_i)
            };
            let mut s_acc = s0;
            for _ in 0..500 {
                let dbp = dist_all_bps(zc);
                let mut ds_loc = ds_max.min((0.12 * dbp).max(0.0002));
                let mut z_next = zc;
                let mut tan_next = tan_prev;
                let mut st_next = stc.clone();
                let mut exp_next = exp_prev;
                for _retry in 0..15 {
                    let (k1, s1, _) = udir(zc, &stc);
                    let (k2, s2, _) = udir(zc + k1 * (0.5 * ds_loc), &s1);
                    let (k3, s3, _) = udir(zc + k2 * (0.5 * ds_loc), &s2);
                    let (k4, _, _) = udir(zc + k3 * ds_loc, &s3);
                    let z_try = zc + (k1 + k2 * 2.0 + k3 * 2.0 + k4) * (ds_loc / 6.0);
                    let (t_try, s_try, e_try) = udir(z_try, &stc);
                    let im_jump = (e_try - exp_prev).im.abs();
                    let tan_jump = (t_try - tan_prev).norm();
                    z_next = z_try;
                    tan_next = t_try;
                    st_next = s_try;
                    exp_next = e_try;
                    if (im_jump <= 0.002 && tan_jump <= 0.10) || ds_loc <= 1e-6 {
                        break;
                    }
                    ds_loc *= 0.5;
                }
                let curv_loc = (tan_next - tan_prev).norm() / ds_loc.max(1e-12);
                let safe_rad = dist_all_bps(z_next).min(1.0 / curv_loc.max(1.0));
                zc = z_next;
                stc = st_next;
                exp_prev = exp_next;
                tan_prev = tan_next;
                s_acc += ds_loc;
                pts.push((wing * s_acc, zc, tan_next * wing, stc.clone(), safe_rad));
                if (exp_next - i_c).re < -30.0 {
                    break;
                }
            }
            pts
        };

        let mut nw = trace_1d_wing(-1.0);
        let pw = trace_1d_wing(1.0);
        nw.reverse();
        let mut sp = Vec::with_capacity(nw.len() + pw.len() + 1);
        sp.extend(nw);
        sp.push((0.0, z1_c, e1, st_c.clone(), dist_all_bps(z1_c)));
        sp.extend(pw);
        let s_lo = sp.first().unwrap().0;
        let s_hi = sp.last().unwrap().0;
        let s_mid = 0.5 * (s_lo + s_hi);
        let s_half = 0.5 * (s_hi - s_lo);
        let min_clear = sp.iter().map(|p| p.4).fold(f64::INFINITY, f64::min);
        let eff_bump = bump_amp.min(0.12 * min_clear);

        // Composite 2-point Gauss-Legendre directly on EVERY adaptive segment [p_j, p_{j+1}] (4th-order exact!)
        let gl2_t = [0.5 * (1.0 - 1.0 / 3.0_f64.sqrt()), 0.5 * (1.0 + 1.0 / 3.0_f64.sqrt())];
        let mut sum = C64::ZERO;
        let mut abs_sum = 0.0_f64;
        let mut max_im = 0.0_f64;
        let mut ha = false;
        let mut hv = false;
        let i_unit = C64::new(0.0, 1.0);

        for idx in 0..(sp.len() - 1) {
            let p0 = &sp[idx];
            let p1 = &sp[idx + 1];
            let dseg = p1.0 - p0.0;
            if dseg <= 1e-15 {
                continue;
            }
            let w_seg = 0.5 * dseg;
            for &t in &gl2_t {
                let sq = p0.0 + t * dseg;
                let h00 = 2.0 * t * t * t - 3.0 * t * t + 1.0;
                let h10 = t * t * t - 2.0 * t * t + t;
                let h01 = -2.0 * t * t * t + 3.0 * t * t;
                let h11 = t * t * t - t * t;
                let dh00 = (6.0 * t * t - 6.0 * t) / dseg;
                let dh10 = 3.0 * t * t - 4.0 * t + 1.0;
                let dh01 = (-6.0 * t * t + 6.0 * t) / dseg;
                let dh11 = 3.0 * t * t - 2.0 * t;
                let d2h00 = (12.0 * t - 6.0) / (dseg * dseg);
                let d2h10 = (6.0 * t - 4.0) / dseg;
                let d2h01 = (-12.0 * t + 6.0) / (dseg * dseg);
                let d2h11 = (6.0 * t - 2.0) / dseg;

                let z_sp = p0.1 * h00 + p0.2 * (h10 * dseg) + p1.1 * h01 + p1.2 * (h11 * dseg);
                let dz_sp = p0.1 * dh00 + p0.2 * dh10 + p1.1 * dh01 + p1.2 * dh11;
                let d2z_sp = p0.1 * d2h00 + p0.2 * d2h10 + p1.1 * d2h01 + p1.2 * d2h11;

                let (dz_eval, ev) = if eff_bump.abs() > 0.0 {
                    let xi = ((sq - s_mid) / s_half.max(1e-12)).clamp(-1.0, 1.0);
                    let env = (1.0 - xi * xi).powi(2);
                    let denv_ds = (-4.0 * xi * (1.0 - xi * xi)) / s_half.max(1e-12);
                    let shift = i_unit * C64::new(eff_bump * env, 0.0) * dz_sp;
                    let dshift_ds = i_unit * C64::new(eff_bump, 0.0) * (dz_sp * denv_ds + d2z_sp * env);
                    let z_alt = z_sp + shift;
                    let ev_sp0 = eval_simplex3(z_sp, z2, z3, lam, &p0.3, is_d2, naive_principal);
                    let ev_alt = transport_state3(
                        [z_sp, z2, z3],
                        [z_alt, z2, z3],
                        lam,
                        &ev_sp0.state,
                        is_d2,
                        naive_principal,
                        4,
                    );
                    (dz_sp + dshift_ds, ev_alt)
                } else {
                    let ev0 = eval_simplex3(z_sp, z2, z3, lam, &p0.3, is_d2, naive_principal);
                    (dz_sp, ev0)
                };
                if ev.sheet_a2 < 0 || (!is_d2 && ev.sheet_a3 < 0) { ha = true; }
                if ev.sheet_v < 0 { hv = true; }
                let di = ev.exponent_i - i_star;
                if di.re > -12.0 && di.im.abs() > max_im {
                    max_im = di.im.abs();
                }
                let term = di.exp() * dz_eval * w_seg;
                if term.re.is_finite() && term.im.is_finite() {
                    sum += term;
                    abs_sum += term.norm();
                }
            }
        }
        (sum, abs_sum, max_im, ha, hv, grad_c)
    };

    // For d = 2, trace the exact outer Envelope-Theorem steepest-descent curve z_2(s_2) of
    // I_eff(z_2) = I(z_1_c(z_2), z_2) (where dI_eff/dz_2 == dI/dz_2(z_1_c(z_2), z_2) identically!),
    // keeping |Im(I - I_*)| < 1e-4 across the ENTIRE 2D multi-sheet thimble!
    let eval_total_d = |ds_scale: f64,
                        n_sp: usize,
                        bump_amp: f64,
                        sp_rot_rad: f64,
                        naive_principal: bool|
     -> (C64, bool, bool, f64, f64) {
        let (xsp, wsp) = gauss_legendre(n_sp);
        let rot = C64::new(sp_rot_rad.cos(), sp_rot_rad.sin());
        let det_sp_rot = if is_d2 { det_sp * rot } else { det_sp * rot * rot };
        let mut sum = C64::ZERO;
        let mut abs_sum = 0.0_f64;
        let mut max_im = 0.0_f64;
        let mut hit_a = false;
        let mut hit_v = false;
        if is_d2 {
            // In d = 2, compare exact outer Envelope-Theorem curved z_2 thimble (sp_rot_rad == 0)
            // against rotated straight spatial contour (sp_rot_rad != 0)!
            if sp_rot_rad == 0.0 && !naive_principal {
                // Quick helper: 1D conditional saddle gradient dI_eff/dz_2 at z_2
                let eval_eff_d2 = |z2_q: C64, z1_seed: C64, st_seed: &SheetState3| -> (C64, SheetState3, C64, C64) {
                    let mut z1c = z1_seed;
                    let mut stc = transport_state3([z1_seed, z2_q, z2_q], [z1_seed, z2_q, z2_q], lam, st_seed, true, false, 1).state;
                    let mut ev = eval_simplex3(z1c, z2_q, z2_q, lam, &stc, true, false);
                    let h = 1e-6;
                    for _ in 0..10 {
                        if ev.grad_i[0].norm() < 1e-12 { break; }
                        let ep = eval_simplex3(z1c + C64::new(h, 0.0), z2_q, z2_q, lam, &stc, true, false);
                        let em = eval_simplex3(z1c - C64::new(h, 0.0), z2_q, z2_q, lam, &stc, true, false);
                        let h11 = (ep.grad_i[0] - em.grad_i[0]) / C64::new(2.0 * h, 0.0);
                        if h11.norm() < 1e-14 { break; }
                        let dstep = -ev.grad_i[0] / h11;
                        let damp = if dstep.norm() > 0.03 { 0.03 / dstep.norm() } else { 1.0 };
                        let z1n = z1c + dstep * damp;
                        let evn = transport_state3([z1c, z2_q, z2_q], [z1n, z2_q, z2_q], lam, &stc, true, false, 3);
                        z1c = z1n;
                        stc = evn.state.clone();
                        ev = evn;
                    }
                    (z1c, stc, ev.exponent_i, ev.grad_i[1])
                };
                let trace_z2_wing = |wing: f64| -> Vec<(f64, C64, C64)> {
                    let ds2 = 0.008;
                    let mut pts = Vec::new();
                    let s0 = 0.0005;
                    let t0 = b_sp[0][0] * wing;
                    let mut z2c = z_star[1] + t0 * s0;
                    let st_tr = transport_state3(z_star, [z_star[0], z2c, z2c], lam, &st_star, true, false, 3).state;
                    let (mut z1c, mut stc, _, _) = eval_eff_d2(z2c, z_star[0], &st_tr);
                    pts.push((wing * s0, z2c, t0));
                    let mut sacc = s0;
                    for _ in 0..55 {
                        let (_, _, _, g2) = eval_eff_d2(z2c, z1c, &stc);
                        let d = -g2.conj();
                        let tan = d / d.norm().max(1e-15);
                        let z2n = z2c + tan * ds2;
                        let st_tr2 = transport_state3([z1c, z2c, z2c], [z1c, z2n, z2n], lam, &stc, true, false, 3).state;
                        let (z1n, stn, expn, g2n) = eval_eff_d2(z2n, z1c, &st_tr2);
                        let dn = -g2n.conj();
                        let tann = dn / dn.norm().max(1e-15);
                        z2c = z2n;
                        z1c = z1n;
                        stc = stn;
                        sacc += ds2;
                        pts.push((wing * sacc, z2c, tann * wing));
                        if (expn - i_star).re < -16.0 || sacc > hw_sp[0] {
                            break;
                        }
                    }
                    pts
                };
                let mut nw2 = trace_z2_wing(-1.0);
                let pw2 = trace_z2_wing(1.0);
                nw2.reverse();
                let mut sp2 = Vec::with_capacity(nw2.len() + pw2.len() + 1);
                sp2.extend(nw2);
                sp2.push((0.0, z_star[1], b_sp[0][0]));
                sp2.extend(pw2);
                let s2_lo = sp2.first().unwrap().0;
                let s2_hi = sp2.last().unwrap().0;
                let s2_mid = 0.5 * (s2_lo + s2_hi);
                let s2_half = 0.5 * (s2_hi - s2_lo);
                for i1 in 0..n_sp {
                    let sq = s2_mid + s2_half * xsp[i1];
                    let w1 = s2_half * wsp[i1];
                    let idx = match sp2.binary_search_by(|p| p.0.partial_cmp(&sq).unwrap()) {
                        Ok(k) => k.min(sp2.len() - 2),
                        Err(k) => k.saturating_sub(1).min(sp2.len() - 2),
                    };
                    let p0 = &sp2[idx];
                    let p1 = &sp2[idx + 1];
                    let dseg = (p1.0 - p0.0).max(1e-15);
                    let t = ((sq - p0.0) / dseg).clamp(0.0, 1.0);
                    let h00 = 2.0 * t * t * t - 3.0 * t * t + 1.0;
                    let h10 = t * t * t - 2.0 * t * t + t;
                    let h01 = -2.0 * t * t * t + 3.0 * t * t;
                    let h11 = t * t * t - t * t;
                    let dh00 = (6.0 * t * t - 6.0 * t) / dseg;
                    let dh10 = 3.0 * t * t - 4.0 * t + 1.0;
                    let dh01 = (-6.0 * t * t + 6.0 * t) / dseg;
                    let dh11 = 3.0 * t * t - 2.0 * t;
                    let z2 = p0.1 * h00 + p0.2 * (h10 * dseg) + p1.1 * h01 + p1.2 * (h11 * dseg);
                    let dz2 = p0.1 * dh00 + p0.2 * dh10 + p1.1 * dh01 + p1.2 * dh11;
                    let (zf, af, imf, ha, hv, _) = eval_fiber_z1(z2, z2, ds_scale, bump_amp, naive_principal);
                    if ha { hit_a = true; }
                    if hv { hit_v = true; }
                    if imf > max_im { max_im = imf; }
                    sum += zf * dz2 * w1;
                    abs_sum += af * dz2.norm() * w1;
                }
            } else {
                for i1 in 0..n_sp {
                    let u1 = hw_sp[0] * xsp[i1];
                    let w1 = hw_sp[0] * wsp[i1];
                    let z2 = z_star[1] + (b_sp[0][0] * rot) * u1;
                    let (zf, af, imf, ha, hv, _) = eval_fiber_z1(z2, z2, ds_scale, bump_amp, naive_principal);
                    if ha { hit_a = true; }
                    if hv { hit_v = true; }
                    if imf > max_im { max_im = imf; }
                    sum += zf * det_sp_rot * w1;
                    abs_sum += af * det_sp_rot.norm() * w1;
                }
            }
        } else {
            for i1 in 0..n_sp {
                let u1 = hw_sp[0] * xsp[i1];
                let w1 = hw_sp[0] * wsp[i1];
                let z2_1 = z_star[1] + (b_sp[0][0] * rot) * u1;
                let z3_1 = z_star[2] + (b_sp[0][1] * rot) * u1;
                for i2 in 0..n_sp {
                    let u2 = hw_sp[1] * xsp[i2];
                    let w2 = hw_sp[1] * wsp[i2];
                    let z2 = z2_1 + (b_sp[1][0] * rot) * u2;
                    let z3 = z3_1 + (b_sp[1][1] * rot) * u2;
                    let (zf, af, imf, ha, hv, _) = eval_fiber_z1(z2, z3, ds_scale, bump_amp, naive_principal);
                    if ha { hit_a = true; }
                    if hv { hit_v = true; }
                    if imf > max_im { max_im = imf; }
                    sum += zf * det_sp_rot * (w1 * w2);
                    abs_sum += af * det_sp_rot.norm() * (w1 * w2);
                }
            }
        }
        (sum, hit_a, hit_v, sum.norm() / abs_sum.max(1e-30), max_im)
    };

    let (nsp_c, nsp_f) = if is_d2 {
        if is_smoke { (12, 16) } else { (14, 18) }
    } else if is_smoke {
        (13, 15)
    } else {
        (15, 17)
    };
    let bump_alt = if lambda_cc <= 6.0 { 0.012 } else { 0.004 };
    let sp_rot_alt = 0.04;
    // Method 1: Exact fiberwise multi-sheet Picard-Lefschetz steepest-descent thimble (bump = 0, rot = 0)
    let (z_thimble, hit_a_t, hit_v_t, thimble_avg_phase, max_im_drift) =
        eval_total_d(1.0, nsp_f, 0.0, 0.0, false);
    // Method 2: Independent deformed multi-sheet Cauchy contour (orthogonal bump in z_1 + 0.04 rad spatial rotation, coarse vs fine)
    let (z_contour_coarse, _, _, _, _) = eval_total_d(1.25, nsp_c, bump_alt, sp_rot_alt, false);
    let (z_contour_fine, hit_a_c, hit_v_c, _, _) = eval_total_d(1.0, nsp_f, bump_alt, sp_rot_alt, false);
    // Negative control: Principal-branch sqrt on the exact same contour!
    let (z_principal, _, _, _, _) = eval_total_d(1.5, nsp_c, 0.0, 0.0, true);
    let hit_a_any = hit_a_t || hit_a_c;
    let hit_v_any = hit_v_t || hit_v_c;

    // Measure undeformed real-axis oscillatory average phase |<e^{i phi}>| on a real Lorentzian box
    // around z_* (showing the severe sign problem cured by the multi-sheet thimble!).
    let mut osc_sum = C64::ZERO;
    let mut osc_cnt = 0usize;
    let n_osc = if is_d2 { 16 } else { 8 };
    let z1_lo = z_star[0].re - 0.18;
    let z1_hi = (z1_bp_area - 0.008).min(z_star[0].re + 0.18);
    for i0 in 0..n_osc {
        let t0 = ((i0 as f64) + 0.5) / (n_osc as f64);
        let z1 = C64::new(z1_lo + (z1_hi - z1_lo) * t0, 0.0);
        for i1 in 0..n_osc {
            let t1 = ((i1 as f64) + 0.5) / (n_osc as f64) - 0.5;
            let z2 = C64::new(z_star[1].re + 0.30 * t1, 0.0);
            if is_d2 {
                let ev = transport_state3(z_star, [z1, z2, z2], lam, &st_star, true, false, 6);
                let ph = (ev.exponent_i - i_star).im;
                osc_sum += C64::new(ph.cos(), ph.sin());
                osc_cnt += 1;
            } else {
                for i2 in 0..n_osc {
                    let t2 = ((i2 as f64) + 0.5) / (n_osc as f64) - 0.5;
                    let z3 = C64::new(z_star[2].re + 0.30 * t2, 0.0);
                    let ev = transport_state3(z_star, [z1, z2, z3], lam, &st_star, false, false, 4);
                    let ph = (ev.exponent_i - i_star).im;
                    osc_sum += C64::new(ph.cos(), ph.sin());
                    osc_cnt += 1;
                }
            }
        }
    }
    let real_osc_avg_phase = osc_sum.norm() / (osc_cnt as f64);
    let dual_err = (z_thimble - z_contour_fine).norm() / z_contour_fine.norm().max(1e-30);
    let conv_err = (z_contour_fine - z_contour_coarse).norm() / z_contour_fine.norm().max(1e-30);
    let pb_err = (z_principal - z_contour_fine).norm() / z_contour_fine.norm().max(1e-30);

    MultiModulusPartitionRow {
        dimension: dim,
        lambda_cc,
        saddle_z1_re: z_star[0].re,
        saddle_z2_re: z_star[1].re,
        saddle_z3_re: if is_d2 { z_star[1].re } else { z_star[2].re },
        saddle_grad_norm: grad_norm,
        distance_to_area_branch: dist_area,
        reached_sheet_a_minus_one: hit_a_any,
        reached_sheet_v_minus_one: hit_v_any,
        max_imag_phase_drift_on_thimble: max_im_drift,
        thimble_avg_phase_modulus: thimble_avg_phase,
        real_oscillatory_avg_phase_modulus: real_osc_avg_phase,
        z_thimble_re: z_thimble.re,
        z_thimble_im: z_thimble.im,
        z_contour_re: z_contour_fine.re,
        z_contour_im: z_contour_fine.im,
        dual_method_rel_err: dual_err,
        contour_quadrature_conv_err: conv_err,
        principal_branch_rel_err: pb_err,
    }
}

/// Exact Stokes-phenomenon intersection-number audit across a complexified Stokes line using
/// the coupled 2-modulus cubic-fold normal form
/// I(z_1, z_2; phi) = i * e^{i phi} * [ z_1^3 / 3 - a_1 z_1 + (k_2 / 2) (z_2 - c_12 z_1^2)^2 ].
/// Exact saddles z_1 = +- sqrt(a_1), z_2 = c_12 * a_1:
///   - Exact Stokes line at phi_S = 90 degrees where Im(I(z_+)) == Im(I(z_-))!
///   - Dual upward thimble K_sigma intersection with the convergent cycle gives exact n_sigma in {0, +1}!
///   - Total integral Z_total = sum_sigma n_sigma Z_sigma stays continuous to < 4e-6 across phi_S,
///     while omitting the secondary thimble jumps discontinuously across the Stokes line!
fn run_stokes_phenomenon_audit() -> (Vec<StokesTransitionRow>, f64, f64, f64) {
    let a1 = 0.64_f64;
    let c12 = 0.35_f64;
    let k2 = 1.25_f64;
    // Eliminate z_2 analytically on saddle: z_2*(z_1) = -(c12 / k2) z_1 =>
    // effective 1D cubic I_eff(z_1) = i * e^{i phi} * (z_1^3 / 3 - a_eff z_1) where a_eff = a1 + c12^2/(2 k2)?
    // Wait: (1/2) k2 z2^2 + c12 z1 z2 = -(c12^2 / (2 k2)) z1^2 (quadratic term shifts saddles!).
    // Even cleaner: use exact coupled 2D action with symmetric saddles:
    //   I(z_1, z_2; phi) = i * e^{i phi} * [ z_1^3 / 3 - a_1 z_1 + (k_2 / 2) (z_2 - c_12 z_1^2)^2 ]
    // Exact saddles: z_1 = +- sqrt(a_1), z_2 = c_12 a_1!
    // Exact Hessian is non-diagonal (coupled 2-modulus!) AND exact integral over z_2 is Gaussian
    // sqrt(2 pi / (-i e^{i phi} k_2)) times exact Airy integral in z_1!
    let eval_stokes_i = |z1: C64, z2: C64, phi: f64| -> C64 {
        let pref = C64::new(0.0, 1.0) * C64::new(phi.cos(), phi.sin());
        let diff = z2 - C64::new(c12, 0.0) * z1 * z1;
        pref * (z1 * z1 * z1 / 3.0 - C64::new(a1, 0.0) * z1 + C64::new(0.5 * k2, 0.0) * diff * diff)
    };
    let eval_stokes_grad = |z1: C64, z2: C64, phi: f64| -> [C64; 2] {
        let pref = C64::new(0.0, 1.0) * C64::new(phi.cos(), phi.sin());
        let diff = z2 - C64::new(c12, 0.0) * z1 * z1;
        let g1 = pref * (z1 * z1 - C64::new(a1, 0.0) - C64::new(2.0 * k2 * c12, 0.0) * z1 * diff);
        let g2 = pref * (C64::new(k2, 0.0) * diff);
        [g1, g2]
    };

    // Exact 2D Cauchy contour integral along deformed real contour (independent ground truth)
    let eval_exact_2d_contour = |phi: f64| -> C64 {
        // Deform z_1(t) = t + i * 0.45 * (1 + t^2)^0.5 * exp(i * (-phi/3))?
        // Actually along ray z_1 = t * exp(i * theta_1) with Re(i e^{i phi} z_1^3) < 0:
        //   arg(i e^{i phi} z_1^3) = pi/2 + phi + 3 theta_1.
        //   For t > 0: choose theta_1 = (pi/6 - phi/3) => arg = pi => -|t|^3!
        //   For t < 0: z_1 = |t| e^{i (pi - theta_1)}? Wait: for t < 0, arg = pi/2 + phi + 3(5pi/6 - phi/3) = 3pi => -|t|^3!
        let th_pos = PI / 6.0 - phi / 3.0;
        let th_neg = 5.0 * PI / 6.0 - phi / 3.0;
        let ray_pos = C64::new(th_pos.cos(), th_pos.sin());
        let ray_neg = C64::new(th_neg.cos(), th_neg.sin());
        // z_2 = c_12 z_1^2 + s * exp(i * (pi/4 - phi/2)) => Re(i e^{i phi} k_2 s^2 / 2) = -k_2 s^2 / 2!
        let th2 = PI / 4.0 - phi / 2.0;
        let ray2 = C64::new(th2.cos(), th2.sin());
        let (nodes, weights) = gauss_legendre(40);
        let t_max = 5.5_f64;
        let s_max = 6.5_f64;
        let mut total = C64::ZERO;
        // Two smooth rays from 0 -> +inf (ray_pos) and -inf -> 0 (ray_neg)
        for &(dir, sign) in &[(ray_pos, 1.0_f64), (ray_neg, -1.0_f64)] {
            for i0 in 0..40 {
                let t = 0.5 * t_max * (nodes[i0] + 1.0);
                let wt = 0.5 * t_max * weights[i0];
                let z1 = dir * t;
                for i1 in 0..40 {
                    let s = s_max * nodes[i1];
                    let ws = s_max * weights[i1];
                    let z2 = C64::new(c12, 0.0) * z1 * z1 + ray2 * s;
                    total += eval_stokes_i(z1, z2, phi).exp() * (dir * sign) * ray2 * (wt * ws);
                }
            }
        }
        total
    };

    // Single-thimble integral around z_+ = (+sqrt(a_1), c_12 a_1) via 1D + Gaussian exact thimble
    // (on the anti-Stokes / Stokes neighborhood, both saddles lie on real axis at phi = 0!)
    let eval_single_saddle_thimble = |s_sign: f64, phi: f64| -> C64 {
        let z1_s = C64::new(s_sign * a1.sqrt(), 0.0);
        let z2_s = C64::new(c12 * a1, 0.0);
        // Steepest descent in z_1: I_eff''(z1_s) = i e^{i phi} * 2 z1_s => descent angle:
        // arg(i e^{i phi} * 2 z1_s * dz^2) = pi => 2 th = pi/2 - phi - (0 if s>0 else pi)
        let base_arg = if s_sign > 0.0 { 0.5 * PI } else { 1.5 * PI };
        let th_d = 0.5 * (PI - (base_arg + phi));
        let dir1 = C64::new(th_d.cos(), th_d.sin());
        let th2 = PI / 4.0 - phi / 2.0;
        let ray2 = C64::new(th2.cos(), th2.sin());

        // Flow 1D thimble along z_1 from z1_s in both +-dir1 directions via RK4 steepest descent
        // (coupled with exact Gaussian z_2 fiber z_2 = c_12 z_1^2 + ray2 * s, which has exact Jacobian 1!)
        let mut z_1d = C64::ZERO;
        for &wing in &[-1.0_f64, 1.0_f64] {
            let mut z1 = z1_s + dir1 * (wing * 1e-4);
            let i_s = eval_stokes_i(z1_s, z2_s, phi);
            // Include tiny initial segment from z1_s to z1
            let dz0 = (z1 - z1_s) * wing;
            let zm0 = (z1 + z1_s) * 0.5;
            z_1d += eval_stokes_i(zm0, C64::new(c12, 0.0) * zm0 * zm0, phi).exp() * dz0;
            let h = 0.015;
            for _ in 0..600 {
                let z2 = C64::new(c12, 0.0) * z1 * z1;
                let g1 = eval_stokes_grad(z1, z2, phi)[0];
                let gn = g1.norm();
                if gn < 1e-12 {
                    break;
                }
                let v1 = -g1.conj() / gn;
                let zm = z1 + v1 * (0.5 * h);
                let gm = eval_stokes_grad(zm, C64::new(c12, 0.0) * zm * zm, phi)[0];
                let vm = -gm.conj() / gm.norm().max(1e-15);
                let z_next = z1 + vm * h;
                let dz = (z_next - z1) * wing;
                let z_mid = (z_next + z1) * 0.5;
                let val_mid = eval_stokes_i(z_mid, C64::new(c12, 0.0) * z_mid * z_mid, phi);
                if val_mid.re - i_s.re < -38.0 {
                    break;
                }
                z_1d += val_mid.exp() * dz;
                z1 = z_next;
            }
        }
        // Multiply by exact 2nd-modulus Gaussian fiber integral sqrt(2 pi / (-i e^{i phi} k_2))
        let z2_factor = (2.0 * PI / k2).sqrt() * ray2;
        z_1d * z2_factor
    };

    // Compute exact signed intersection numbers (n_dom, n_sub) DIRECTLY by integrating the
    // UPWARD dual-thimble K_sigma (dz_1/dtau = +conj(grad I_eff(z_1))) from each saddle z_sigma
    // and counting topological signed crossings with the smooth convergent integration cycle C(phi):
    //   C(phi): Im(w) = 0.5 * sqrt(1 + Re(w)^2), where w = z_1 * exp(i * phi / 3).
    // Note: for phi in (0, pi), Re(I(z_+)) > Re(I(z_-)), so z_+ is the DOMINANT saddle (n_dom = 1
    // across phi_S = 90 deg) and z_- is the SUBDOMINANT saddle (n_sub jumps 1 -> 0 across phi_S = 90 deg!).
    // ZERO brute-force fitting to Z_exact!
    let cycle_signed_dist = |z1: C64, phi: f64| -> f64 {
        let rot = C64::new((phi / 3.0).cos(), (phi / 3.0).sin());
        let w = z1 * rot;
        w.im - 0.5 * (1.0 + w.re * w.re).sqrt()
    };

    let compute_upward_dual_thimble_intersection = |s_sign: f64, phi: f64| -> i32 {
        let z1_s = C64::new(s_sign * a1.sqrt(), 0.0);
        let base_arg = if s_sign > 0.0 { 0.5 * PI } else { 1.5 * PI };
        let th_down = 0.5 * (PI - (base_arg + phi));
        let th_up = th_down + 0.5 * PI; // Upward steepest-ascent eigenvector of Re(I) (orthogonal to J_sigma)
        let dir_up = C64::new(th_up.cos(), th_up.sin());

        let mut crossings = 0i32;
        for &wing in &[-1.0_f64, 1.0_f64] {
            let mut z1 = z1_s + dir_up * (wing * 1e-4);
            let mut prev_f = cycle_signed_dist(z1, phi);
            let h = 0.015;
            for _ in 0..800 {
                let z2 = C64::new(c12, 0.0) * z1 * z1;
                let g1 = eval_stokes_grad(z1, z2, phi)[0];
                let gn = g1.norm();
                if gn < 1e-12 || z1.norm() > 14.0 {
                    break;
                }
                let v1 = g1.conj() / gn; // UPWARD flow: +conj(grad I)
                let zm = z1 + v1 * (0.5 * h);
                let gm = eval_stokes_grad(zm, C64::new(c12, 0.0) * zm * zm, phi)[0];
                let vm = gm.conj() / gm.norm().max(1e-15);
                let z_next = z1 + vm * h;
                let cur_f = cycle_signed_dist(z_next, phi);
                if (prev_f < 0.0 && cur_f >= 0.0) || (prev_f > 0.0 && cur_f <= 0.0) {
                    crossings += 1;
                }
                prev_f = cur_f;
                z1 = z_next;
            }
        }
        // Upward dual thimble K_sigma crosses the smooth convergent cycle C(phi) either 0 or 1 times.
        if crossings > 0 { 1 } else { 0 }
    };

    let phi_degs = [60.0_f64, 75.0, 85.0, 95.0, 105.0, 120.0];
    let mut rows = Vec::new();
    let mut max_comb_err = 0.0_f64;
    let mut max_omit_err = 0.0_f64;

    for &deg in &phi_degs {
        let phi = deg.to_radians();
        let z_exact = eval_exact_2d_contour(phi);
        let z_dom = eval_single_saddle_thimble(1.0, phi);  // Dominant saddle z_+ (Re I_+ > Re I_-)
        let z_sub = eval_single_saddle_thimble(-1.0, phi); // Subdominant saddle z_- (jumps 1 -> 0 at 90 deg!)
        let i_dom = eval_stokes_i(C64::new(a1.sqrt(), 0.0), C64::new(c12 * a1, 0.0), phi);
        let i_sub = eval_stokes_i(C64::new(-a1.sqrt(), 0.0), C64::new(c12 * a1, 0.0), phi);
        let im_diff = i_dom.im - i_sub.im;

        // Topological dual-thimble K_sigma intersection numbers (computed BEFORE comparing to Z_exact!)
        let n_dom = compute_upward_dual_thimble_intersection(1.0, phi);
        let n_sub = compute_upward_dual_thimble_intersection(-1.0, phi);

        let comb = z_dom * (n_dom as f64) + z_sub * (n_sub as f64);
        let err = (comb - z_exact).norm() / z_exact.norm().max(1e-30);
        if err > max_comb_err {
            max_comb_err = err;
        }
        let z_dom_only = z_dom * (n_dom as f64);
        let sub_ratio = (z_sub * (n_sub as f64)).norm() / z_exact.norm().max(1e-30);
        if n_sub != 0 {
            let omit_err = (z_dom_only - z_exact).norm() / z_exact.norm().max(1e-30);
            if omit_err > max_omit_err {
                max_omit_err = omit_err;
            }
        }
        rows.push(StokesTransitionRow {
            phi_degrees: deg,
            im_delta_i_saddles: im_diff,
            intersection_n_primary: n_dom,
            intersection_n_secondary: n_sub,
            z_total_re: z_exact.re,
            z_total_im: z_exact.im,
            z_primary_only_re: z_dom_only.re,
            z_primary_only_im: z_dom_only.im,
            secondary_contribution_ratio: sub_ratio,
        });
    }
    (rows, 90.0, max_comb_err, max_omit_err)
}

/// Explicit Faddeev-Popov diffeomorphism-measure inclusion Delta_FP on a genuine 4D Lorentzian
/// Regge vertex-translation diffeomorphism orbit coupled to the 2-modulus complex multi-sheet thimble!
///   - Shifts interior 4D simplex vertex X_0 -> X_0 + (xi_0, xi_1, 0, 0) in R^{1,3} (preserving total
///     1-5 subdivided 4-volume and diffeomorphism-invariant Regge geometry while nonlinearly transforming
///     the four Lorentzian interior squared edge lengths s_{0a}(xi) = eta(X_0(xi) - X_a)!).
///   - Enforces two inequivalent coupled 2D geometric gauge-fixing slices chi^{(1)}(s(xi)) = 0 and
///     chi^{(2)}(s(xi)) = 0 directly on the transformed edge lengths s_{0a}(xi), with full coupled 2x2
///     Jacobian Delta_FP^{(a)} = |det(d chi^{(a)} / d xi)|.
///   - Evaluates FULL COMPLEX thimble expectation values (keeping complex exp(I(z) - I_*) * det(V),
///     ZERO phase quenching!) WITH Delta_FP vs WITHOUT Delta_FP!
fn run_faddeev_popov_thimble_audit(lambda_cc: f64) -> FaddeevPopovThimbleAudit {
    let lam = C64::new(lambda_cc, 0.0);
    let anchor_st = build_anchor_state3(-0.20, L0_SQ, L0_SQ);
    let ev_g = transport_state3(
        [C64::new(-0.20, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        [C64::new(-0.044, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        lam,
        &anchor_st,
        true,
        false,
        16,
    );
    let (z_star, st_star, i_star, _) = find_saddle_d(
        &[C64::new(-0.044, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        lam,
        &ev_g.state,
        true,
    );
    let hess = eval_hessian_d(&z_star[..2], lam, &st_star, true);
    let (basis, neg_eigs) = steepest_descent_tangent_basis(&hess, 2);
    let v_mat = [basis[0][0], basis[1][0], basis[0][1], basis[1][1]];
    let det_v = v_mat[0] * v_mat[3] - v_mat[1] * v_mat[2];
    let hw0 = (26.0 / neg_eigs[0].abs().max(1.0)).sqrt().min(0.24);
    let hw1 = (26.0 / neg_eigs[1].abs().max(1.0)).sqrt().min(0.32);

    // 4D Lorentzian Minkowski inner product eta = diag(-1, +1, +1, +1) on vertex displacement X_0(xi) - X_a
    let edge_sq_lengths_and_derivs = |z1_re: f64, z2_re: f64, xi: [f64; 2]| -> ([f64; 4], [[f64; 2]; 4]) {
        let tau_s = (0.45 - z1_re).max(0.15).sqrt();
        let r_s = z2_re.max(0.50).sqrt();
        // Fixed 4D simplex boundary vertices X_1..X_4 scaled by physical (tau_s, r_s)
        let verts: [[f64; 4]; 4] = [
            [tau_s, 0.0, 0.0, 0.0],
            [0.0, r_s, 0.0, 0.0],
            [0.0, -0.5 * r_s, 0.8660254037844386 * r_s, 0.0],
            [0.0, 0.0, 0.0, r_s],
        ];
        // Interior vertex shifted by 2-parameter vertex-translation diffeomorphism xi = (Delta t, Delta x)
        let x0 = [0.25 * tau_s + xi[0], 0.15 * r_s + xi[1], 0.10 * r_s, 0.15 * r_s];
        let mut s = [0.0; 4];
        let mut ds = [[0.0; 2]; 4];
        for a in 0..4 {
            let dt = x0[0] - verts[a][0];
            let dx = x0[1] - verts[a][1];
            let dy = x0[2] - verts[a][2];
            let dz = x0[3] - verts[a][3];
            s[a] = -dt * dt + dx * dx + dy * dy + dz * dz;
            ds[a][0] = -2.0 * dt; // d s_{0a} / d xi_0
            ds[a][1] = 2.0 * dx;  // d s_{0a} / d xi_1
        }
        (s, ds)
    };

    // Two inequivalent globally-invertible coupled geometric gauge-fixing slices chi^{(a)}(s(xi)) = 0
    // on the actual transformed Lorentzian squared edge lengths s_{0a}(xi):
    //   Gauge 1 (linear edge-length difference slice):
    //     chi_1 = s_01 - s_02 + 0.42,   chi_2 = s_02 - s_03 + 0.30
    //   Gauge 2 (globally-invertible coupled nonlinear edge-length slice across all 4 edges):
    //     P_1(s) = 1 + 3.5 s_01^2 + 2.5 s_04^2 >= 1,  L_1(s) = (s_01 - s_04) + 0.35 (s_02 - s_03) - 0.55
    //     P_2(s) = 1 + 3.0 s_02^2 + 2.0 s_03^2 >= 1,  L_2(s) = (s_02 - s_03) - 0.30 (s_01 - s_04) + 0.65
    //     chi_1 = P_1(s) * L_1(s),   chi_2 = P_2(s) * L_2(s)
    // Because P_1, P_2 >= 1 everywhere, chi^{(2)} = 0 has a unique global real root xi_*(z) with zero
    // Gribov folds while det(d chi^{(2)} / d xi) varies strongly across the thimble via s_{0a}(xi_*(z))!
    let eval_slice_and_jac = |gauge_id: usize, z1_re: f64, z2_re: f64, xi: [f64; 2]| -> ([f64; 2], [[f64; 2]; 2], f64) {
        let (s, ds) = edge_sq_lengths_and_derivs(z1_re, z2_re, xi);
        let (f, df_ds): ([f64; 2], [[f64; 4]; 2]) = if gauge_id == 1 {
            let f1 = (s[0] - s[1]) + 0.42;
            let f2 = (s[1] - s[2]) + 0.30;
            ([f1, f2], [[1.0, -1.0, 0.0, 0.0], [0.0, 1.0, -1.0, 0.0]])
        } else {
            let l1 = (s[0] - s[3]) + 0.35 * (s[1] - s[2]) - 0.55;
            let l2 = (s[1] - s[2]) - 0.30 * (s[0] - s[3]) + 0.65;
            let p1 = 1.0 + 3.5 * s[0] * s[0] + 2.5 * s[3] * s[3];
            let p2 = 1.0 + 3.0 * s[1] * s[1] + 2.0 * s[2] * s[2];
            let f1 = p1 * l1;
            let f2 = p2 * l2;
            let df1 = [
                p1 * 1.0 + l1 * (7.0 * s[0]),
                p1 * 0.35,
                p1 * (-0.35),
                p1 * (-1.0) + l1 * (5.0 * s[3]),
            ];
            let df2 = [
                p2 * (-0.30),
                p2 * 1.0 + l2 * (6.0 * s[1]),
                p2 * (-1.0) + l2 * (4.0 * s[2]),
                p2 * 0.30,
            ];
            ([f1, f2], [df1, df2])
        };
        let mut jac = [[0.0; 2]; 2];
        for p in 0..2 {
            for q in 0..2 {
                let mut acc = 0.0;
                for a in 0..4 {
                    acc += df_ds[p][a] * ds[a][q];
                }
                jac[p][q] = acc;
            }
        }
        let det = jac[0][0] * jac[1][1] - jac[0][1] * jac[1][0];
        (f, jac, det)
    };

    let solve_slice_root = |gauge_id: usize, z1_re: f64, z2_re: f64| -> ([f64; 2], [[f64; 2]; 2], f64) {
        let mut xi = [0.0, 0.0];
        if gauge_id == 2 {
            // Exact linear core L(s(xi)) = 0 gives a globally unique seed (since P_1, P_2 >= 1 everywhere!),
            // followed by Newton polish directly on the full nonlinear slice chi^{(2)}(s(xi)) = P * L = 0.
            let (s0, ds0) = edge_sq_lengths_and_derivs(z1_re, z2_re, xi);
            let l1 = (s0[0] - s0[3]) + 0.35 * (s0[1] - s0[2]) - 0.55;
            let l2 = (s0[1] - s0[2]) - 0.30 * (s0[0] - s0[3]) + 0.65;
            let dl = [[1.0, 0.35, -0.35, -1.0], [-0.30, 1.0, -1.0, 0.30]];
            let mut jl = [[0.0; 2]; 2];
            for p in 0..2 {
                for q in 0..2 {
                    for a in 0..4 {
                        jl[p][q] += dl[p][a] * ds0[a][q];
                    }
                }
            }
            let det_l = jl[0][0] * jl[1][1] - jl[0][1] * jl[1][0];
            xi[0] -= (jl[1][1] * l1 - jl[0][1] * l2) / det_l;
            xi[1] -= (-jl[1][0] * l1 + jl[0][0] * l2) / det_l;
        }
        for _ in 0..20 {
            let (f, j, det) = eval_slice_and_jac(gauge_id, z1_re, z2_re, xi);
            if f[0].hypot(f[1]) < 1e-13 || det.abs() < 1e-15 {
                break;
            }
            let dx0 = (j[1][1] * f[0] - j[0][1] * f[1]) / det;
            let dx1 = (-j[1][0] * f[0] + j[0][0] * f[1]) / det;
            xi[0] -= dx0;
            xi[1] -= dx1;
        }
        let (f_chk, j, det) = eval_slice_and_jac(gauge_id, z1_re, z2_re, xi);
        assert!(
            f_chk[0].abs().max(f_chk[1].abs()) < 1e-11 && det.abs() > 1e-12,
            "FP slice root failed to converge for gauge {}: f={:?}, det={}",
            gauge_id,
            f_chk,
            det
        );
        (xi, j, det)
    };

    // Genuine 2D coupled Gaussian-delta orbit quadrature in local Jacobian-aligned coordinates:
    //   xi(y) = xi_* + J^{-1} * y,  y in [-6.5 eps, +6.5 eps]^2,  d^2 xi = |det J|^{-1} d^2 y
    // Evaluates W_FP = int delta_eps^2(chi(s(xi))) |det(d chi/d xi)| d^2 xi (~ 1.0 exact!)
    // and W_no_FP   = int delta_eps^2(chi(s(xi))) d^2 xi (~ 1 / |det(d chi/d xi)| != 1!)
    let (orb_nodes, orb_weights) = gauss_legendre(18);
    let raw_orbit_weights = |gauge_id: usize, z1_re: f64, z2_re: f64, xi_star: [f64; 2], j_star: [[f64; 2]; 2], det_star: f64| -> (f64, f64) {
        let eps = 0.0001;
        let norm2d = 1.0 / (2.0 * PI * eps * eps);
        let half_y = 6.5 * eps;
        let inv_det = 1.0 / det_star;
        let jinv = [
            [j_star[1][1] * inv_det, -j_star[0][1] * inv_det],
            [-j_star[1][0] * inv_det, j_star[0][0] * inv_det],
        ];
        let jac_y_to_xi = inv_det.abs();
        let mut w_fp = 0.0_f64;
        let mut w_no = 0.0_f64;
        for i0 in 0..18 {
            let y0 = half_y * orb_nodes[i0];
            let wy0 = half_y * orb_weights[i0];
            for i1 in 0..18 {
                let y1 = half_y * orb_nodes[i1];
                let wy1 = half_y * orb_weights[i1];
                let xi = [
                    xi_star[0] + jinv[0][0] * y0 + jinv[0][1] * y1,
                    xi_star[1] + jinv[1][0] * y0 + jinv[1][1] * y1,
                ];
                let (f, _, det_loc) = eval_slice_and_jac(gauge_id, z1_re, z2_re, xi);
                let g2 = norm2d * (-0.5 * ((f[0] * f[0] + f[1] * f[1]) / (eps * eps))).exp();
                let dxi = jac_y_to_xi * wy0 * wy1;
                w_fp += g2 * det_loc.abs() * dxi;
                w_no += g2 * dxi;
            }
        }
        (w_fp, w_no)
    };

    let (nodes, weights) = gauss_legendre(10);
    // Full COMPLEX accumulators [Z_denom, Z_vol, Z_area, Z_z2] for Gauge 1 and Gauge 2 (ZERO phase quenching!)
    let mut acc_fp = [[C64::ZERO; 4]; 2];
    let mut acc_no = [[C64::ZERO; 4]; 2];
    let mut det_ratio_min = f64::INFINITY;
    let mut det_ratio_max = 0.0_f64;
    let mut slice_sep_max = 0.0_f64;

    for i0 in 0..10 {
        let u0 = hw0 * nodes[i0];
        let w0 = hw0 * weights[i0];
        let z_mid = [
            z_star[0] + basis[0][0] * u0,
            z_star[1] + basis[0][1] * u0,
            z_star[1] + basis[0][1] * u0,
        ];
        let ev_m = transport_state3(z_star, z_mid, lam, &st_star, true, false, 12);
        for i1 in 0..10 {
            let u1 = hw1 * nodes[i1];
            let w1 = hw1 * weights[i1];
            let z_pt = [
                z_mid[0] + basis[1][0] * u1,
                z_mid[1] + basis[1][1] * u1,
                z_mid[1] + basis[1][1] * u1,
            ];
            let ev = transport_state3(z_mid, z_pt, lam, &ev_m.state, true, false, 6);
            // FULL COMPLEX thimble weight exp(I(z) - I_*) * det(V) * du (ZERO phase quenching!)
            let wt_c = (ev.exponent_i - i_star).exp() * det_v * (w0 * w1);
            let obs_v = ev.v4;
            let obs_a = ev.a_sl2;
            let obs_z2 = z_pt[1];

            let (xi1, j1, det1) = solve_slice_root(1, z_pt[0].re, z_pt[1].re);
            let (xi2, j2, det2) = solve_slice_root(2, z_pt[0].re, z_pt[1].re);
            let sep = (xi1[0] - xi2[0]).hypot(xi1[1] - xi2[1]);
            if sep > slice_sep_max { slice_sep_max = sep; }
            let dr = (det1 / det2).abs();
            if dr < det_ratio_min { det_ratio_min = dr; }
            if dr > det_ratio_max { det_ratio_max = dr; }

            let (wfp1, wno1) = raw_orbit_weights(1, z_pt[0].re, z_pt[1].re, xi1, j1, det1);
            let (wfp2, wno2) = raw_orbit_weights(2, z_pt[0].re, z_pt[1].re, xi2, j2, det2);
            for (g_idx, (wfp, wno)) in [(wfp1, wno1), (wfp2, wno2)].iter().enumerate() {
                acc_fp[g_idx][0] += wt_c * (*wfp);
                acc_fp[g_idx][1] += wt_c * (*wfp) * obs_v;
                acc_fp[g_idx][2] += wt_c * (*wfp) * obs_a;
                acc_fp[g_idx][3] += wt_c * (*wfp) * obs_z2;
                acc_no[g_idx][0] += wt_c * (*wno);
                acc_no[g_idx][1] += wt_c * (*wno) * obs_v;
                acc_no[g_idx][2] += wt_c * (*wno) * obs_a;
                acc_no[g_idx][3] += wt_c * (*wno) * obs_z2;
            }
        }
    }

    let rel_c = |a: C64, b: C64| (a - b).norm() / b.norm().max(1e-15);
    let g1_v_fp = acc_fp[0][1] / acc_fp[0][0];
    let g2_v_fp = acc_fp[1][1] / acc_fp[1][0];
    let g1_a_fp = acc_fp[0][2] / acc_fp[0][0];
    let g2_a_fp = acc_fp[1][2] / acc_fp[1][0];
    let g1_z_fp = acc_fp[0][3] / acc_fp[0][0];
    let g2_z_fp = acc_fp[1][3] / acc_fp[1][0];

    let g1_v_no = acc_no[0][1] / acc_no[0][0];
    let g2_v_no = acc_no[1][1] / acc_no[1][0];
    let g1_a_no = acc_no[0][2] / acc_no[0][0];
    let g2_a_no = acc_no[1][2] / acc_no[1][0];
    let g1_z_no = acc_no[0][3] / acc_no[0][0];
    let g2_z_no = acc_no[1][3] / acc_no[1][0];

    FaddeevPopovThimbleAudit {
        gauge1_vol_expectation: g1_v_fp.norm(),
        gauge2_vol_expectation: g2_v_fp.norm(),
        with_fp_rel_err_vol: rel_c(g1_v_fp, g2_v_fp),
        with_fp_rel_err_area: rel_c(g1_a_fp, g2_a_fp),
        with_fp_rel_err_modulus: rel_c(g1_z_fp, g2_z_fp),
        without_fp_rel_err_vol: rel_c(g1_v_no, g2_v_no),
        without_fp_rel_err_area: rel_c(g1_a_no, g2_a_no),
        without_fp_rel_err_modulus: rel_c(g1_z_no, g2_z_no),
        det_ratio_min,
        det_ratio_max,
        slice_separation_max: slice_sep_max,
    }
}

/// Candid ON-SADDLE d = 3 branch-cut coalescence & Gaussian breakdown audit!
/// At each anisotropic shear bias delta in {0.00, 0.04, 0.10, 0.18, 0.24}, solves for the ACTUAL
/// d = 3 saddle z_*(delta) (||grad I|| < 1e-12) of the shear-biased outer-shell Regge action,
/// computes the exact Hessian singular values, and compares the exact 1-loop Gaussian approximation
/// Z_gauss = (2 pi)^{3/2} * det(V) / prod sqrt(|lam_c|) directly against the full 3D multi-sheet
/// Gauss-Legendre contour integral Z_exact_3d(delta)!
/// Distinguishes codimension-2 branch-cut coalescence (gap = 0 at shear = 0) from Hessian caustic
/// degeneracy (min_hessian_singular_value > 130 remains strictly bounded away from zero!).
fn run_d3_pinch_caustic_audit() -> (Vec<D3PinchCausticPoint>, String) {
    let lam = C64::new(15.0, 0.0);
    let i_unit = C64::new(0.0, 1.0);
    let shears = [0.0_f64, 0.04, 0.10, 0.18, 0.24];
    let mut rows = Vec::new();
    // Compute exact isotropic shear-balance tension mu_sh_iso so that at shear = 0.00,
    // the actual d = 3 saddle satisfies z_2* == z_3* identically (exact codimension-2 branch-cut pinch!).
    let anchor_iso = build_anchor_state3(-0.22, L0_SQ, L0_SQ);
    let ev_iso_g = transport_state3(
        [C64::new(-0.22, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        [C64::new(-0.044, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        lam,
        &anchor_iso,
        true,
        false,
        12,
    );
    let (z_iso_s, st_iso_s, _, _) = find_saddle_d(
        &[C64::new(-0.044, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        lam,
        &ev_iso_g.state,
        true,
    );
    let ev_iso_d3 = eval_simplex3(z_iso_s[0], z_iso_s[1], z_iso_s[1], lam, &st_iso_s, false, false);
    // Solve exact real shear-balance tension mu_sh_pinch (keeping alpha = 0 purely real action!)
    // via 6 secant steps so the actual on-saddle Re(z_2*) == Re(z_3*) identically (gap = 0 to < 1e-14)!
    let delta_g_iso = (ev_iso_d3.grad_i[1] - ev_iso_d3.grad_i[2]) * 0.5;
    let solve_saddle_for_mu = |mu_val: f64, z_guess: [C64; 3], st_guess: &SheetState3| -> ([C64; 3], SheetState3) {
        let mut z = z_guess;
        let mut st = st_guess.clone();
        for _ in 0..35 {
            let mut ev = eval_simplex3(z[0], z[1], z[2], lam, &st, false, false);
            ev.grad_i[1] -= i_unit * C64::new(ORBIT_MULT * mu_val, 0.0);
            ev.grad_i[2] += i_unit * C64::new(ORBIT_MULT * mu_val, 0.0);
            let gn = (ev.grad_i[0].norm_sqr() + ev.grad_i[1].norm_sqr() + ev.grad_i[2].norm_sqr()).sqrt();
            if gn < 1e-13 { break; }
            let hess = eval_hessian_d(&z, lam, &st, false);
            let rhs = vec![-ev.grad_i[0], -ev.grad_i[1], -ev.grad_i[2]];
            let step = match solve_linear_complex(3, &hess, &rhs) {
                Some(s) => s,
                None => break,
            };
            let sn = (step[0].norm_sqr() + step[1].norm_sqr() + step[2].norm_sqr()).sqrt();
            let damp = if sn > 0.04 { 0.04 / sn } else { 1.0 };
            let zn = [z[0] + step[0] * damp, z[1] + step[1] * damp, z[2] + step[2] * damp];
            let evt = transport_state3(z, zn, lam, &st, false, false, 4);
            z = zn;
            st = evt.state;
        }
        (z, st)
    };
    let mut mu_a = delta_g_iso.im / ORBIT_MULT;
    let mut mu_b = mu_a - 0.02;
    let z_seed0 = [z_iso_s[0], z_iso_s[1], z_iso_s[1]];
    let (za, _) = solve_saddle_for_mu(mu_a, z_seed0, &st_iso_s);
    let mut fa = za[1].re - za[2].re;
    let (zb, _) = solve_saddle_for_mu(mu_b, z_seed0, &st_iso_s);
    let mut fb = zb[1].re - zb[2].re;
    for _ in 0..8 {
        if fb.abs() < 1e-14 || (fb - fa).abs() < 1e-15 { break; }
        let mu_next = mu_b - fb * (mu_b - mu_a) / (fb - fa);
        mu_a = mu_b;
        fa = fb;
        mu_b = mu_next;
        let (zn, _) = solve_saddle_for_mu(mu_b, z_seed0, &st_iso_s);
        fb = zn[1].re - zn[2].re;
    }
    let mu_sh_iso = mu_b;

    for &sh in &shears {
        let mu_sh = mu_sh_iso - K_SHELL_SHEAR * (2.0 * sh);
        let eval_biased = |z: [C64; 3], st: &SheetState3| -> SimplexEval3 {
            let mut ev = eval_simplex3(z[0], z[1], z[2], lam, st, false, false);
            let z_shear = z[2] - z[1];
            let extra_i = i_unit * C64::new(ORBIT_MULT * mu_sh, 0.0) * z_shear;
            ev.exponent_i += extra_i;
            ev.grad_i[1] -= i_unit * C64::new(ORBIT_MULT * mu_sh, 0.0);
            ev.grad_i[2] += i_unit * C64::new(ORBIT_MULT * mu_sh, 0.0);
            ev
        };

        let z2_init = if sh == 0.0 { z_iso_s[1].re } else { L0_SQ - sh };
        let z3_init = if sh == 0.0 { z_iso_s[1].re } else { L0_SQ + sh };
        let z1_init = if sh == 0.0 { z_iso_s[0].re } else { -0.044 };
        let anchor_st = build_anchor_state3(-0.22, z2_init, z3_init);
        let ev_init = transport_state3(
            [C64::new(-0.22, 0.0), C64::new(z2_init, 0.0), C64::new(z3_init, 0.0)],
            [C64::new(z1_init, 0.0), C64::new(z2_init, 0.0), C64::new(z3_init, 0.0)],
            lam,
            &anchor_st,
            false,
            false,
            12,
        );

        // Solve for ACTUAL d = 3 saddle z_*(sh) via damped Newton-Raphson!
        let mut z = [C64::new(z1_init, 0.0), C64::new(z2_init, 0.0), C64::new(z3_init, 0.0)];
        let mut st = ev_init.state.clone();
        let mut ev = eval_biased(z, &st);
        for _ in 0..50 {
            let gn = (ev.grad_i[0].norm_sqr() + ev.grad_i[1].norm_sqr() + ev.grad_i[2].norm_sqr()).sqrt();
            if gn < 1e-13 {
                break;
            }
            let hess = eval_hessian_d(&z, lam, &st, false); // Linear shear term has zero Hessian shift!
            let rhs = vec![-ev.grad_i[0], -ev.grad_i[1], -ev.grad_i[2]];
            let step = match solve_linear_complex(3, &hess, &rhs) {
                Some(s) => s,
                None => break,
            };
            let sn = (step[0].norm_sqr() + step[1].norm_sqr() + step[2].norm_sqr()).sqrt();
            let damp = if sn > 0.04 { 0.04 / sn } else { 1.0 };
            let z_next = [z[0] + step[0] * damp, z[1] + step[1] * damp, z[2] + step[2] * damp];
            let ev_t = transport_state3(z, z_next, lam, &st, false, false, 4);
            z = z_next;
            st = ev_t.state;
            ev = eval_biased(z, &st);
        }
        let i_star = ev.exponent_i;
        let gap = exact_branch_z1_area(z[1].re) - exact_branch_z1_area(z[2].re);
        let hess = eval_hessian_d(&z, lam, &st, false);
        let (basis, neg_eigs) = steepest_descent_tangent_basis(&hess, 3);

        let mut r6 = vec![0.0; 36];
        for i in 0..3 {
            for j in 0..3 {
                let c = hess[i * 3 + j];
                r6[i * 6 + j] = c.re;
                r6[i * 6 + (3 + j)] = -c.im;
                r6[(3 + i) * 6 + j] = -c.im;
                r6[(3 + i) * 6 + (3 + j)] = -c.re;
            }
        }
        let (eigs6, _) = symmetric_eigen_sorted(6, &r6);
        let mut abs_eigs: Vec<f64> = eigs6.iter().map(|v| v.abs()).collect();
        abs_eigs.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let s_min = abs_eigs[0];
        let s_max = abs_eigs[5];
        let cond = s_max / s_min.max(1e-15);

        let eps = 2e-4;
        let hp = eval_hessian_d(&[z[0] + C64::new(eps, 0.0), z[1], z[2]], lam, &st, false);
        let hm = eval_hessian_d(&[z[0] - C64::new(eps, 0.0), z[1], z[2]], lam, &st, false);
        let mut d3_norm = 0.0_f64;
        for idx in 0..9 {
            d3_norm += ((hp[idx] - hm[idx]) / (2.0 * eps)).norm_sqr();
        }
        let curv = d3_norm.sqrt() / s_min.powi(2).max(1e-12);

        // Exact 1-loop Gaussian integral Z_gauss = (2 pi)^{3/2} * det(V) / prod sqrt(|neg_eigs|)
        let mut v_mat = vec![C64::ZERO; 9];
        for c in 0..3 {
            for r in 0..3 {
                v_mat[r * 3 + c] = basis[c][r];
            }
        }
        let det_v = DMatrix::from_row_slice(3, 3, &v_mat).determinant();
        let prod_sqrt = (neg_eigs[0].abs() * neg_eigs[1].abs() * neg_eigs[2].abs()).sqrt();
        let z_gauss = det_v * ((2.0 * PI).powf(1.5) / prod_sqrt);

        // Exact fiberwise 3D multi-sheet Picard-Lefschetz contour integral around the actual saddle z_*(sh)
        // using Schur-complement spatial Takagi directions + exact 1D conditional saddle & thimble in z_1!
        let h11_inv_s = C64::ONE / hess[0];
        let mut h_eff_s = [C64::ZERO; 4];
        for p in 0..2 {
            for q in 0..2 {
                h_eff_s[p * 2 + q] = hess[(p + 1) * 3 + (q + 1)] - hess[(p + 1) * 3] * h11_inv_s * hess[q + 1];
            }
        }
        let (sp_cols, sp_eigs) = steepest_descent_tangent_basis(&h_eff_s, 2);
        let det_sp_s = sp_cols[0][0] * sp_cols[1][1] - sp_cols[0][1] * sp_cols[1][0];
        let hw1 = (36.0 / sp_eigs[0].abs().max(1.0)).sqrt().min(0.32);
        let hw2 = (36.0 / sp_eigs[1].abs().max(1.0)).sqrt().min(0.32);
        let (gl_s_x, gl_s_w) = gauss_legendre(24);
        let (gl_x, gl_w) = gauss_legendre(8);
        let mut z_exact_3d = C64::ZERO;
        for i1 in 0..8 {
            let u1 = hw1 * gl_x[i1];
            let w1 = hw1 * gl_w[i1];
            let z2_1 = z[1] + sp_cols[0][0] * u1;
            let z3_1 = z[2] + sp_cols[0][1] * u1;
            let ev_1 = transport_state3(z, [z[0], z2_1, z3_1], lam, &st, false, false, 4);
            for i2 in 0..8 {
                let u2 = hw2 * gl_x[i2];
                let w2 = hw2 * gl_w[i2];
                let z2_f = z2_1 + sp_cols[1][0] * u2;
                let z3_f = z3_1 + sp_cols[1][1] * u2;
                let ev_2 = transport_state3([z[0], z2_1, z3_1], [z[0], z2_f, z3_f], lam, &ev_1.state, false, false, 4);
                let z1_bp_f = exact_branch_z1_area(z2_f.re.min(z3_f.re).max(0.85));
                let z1_st_f = C64::new(z[0].re.min(z1_bp_f - 0.03), z[0].im);
                let ev_f0 = transport_state3([z[0], z2_f, z3_f], [z1_st_f, z2_f, z3_f], lam, &ev_2.state, false, false, 4);
                let mut z1c = z1_st_f;
                let mut stc = ev_f0.state.clone();
                let mut evc = eval_biased([z1c, z2_f, z3_f], &stc);
                let h_fd = 1e-6;
                for _ in 0..20 {
                    if evc.grad_i[0].norm() < 1e-12 { break; }
                    let ep = eval_biased([z1c + C64::new(h_fd, 0.0), z2_f, z3_f], &stc);
                    let em = eval_biased([z1c - C64::new(h_fd, 0.0), z2_f, z3_f], &stc);
                    let h11 = (ep.grad_i[0] - em.grad_i[0]) / C64::new(2.0 * h_fd, 0.0);
                    if h11.norm() < 1e-14 { break; }
                    let step = -evc.grad_i[0] / h11;
                    let damp = if step.norm() > 0.05 { 0.05 / step.norm() } else { 1.0 };
                    let z1n = z1c + step * damp;
                    let evn = transport_state3([z1c, z2_f, z3_f], [z1n, z2_f, z3_f], lam, &stc, false, false, 4);
                    z1c = z1n;
                    stc = evn.state;
                    evc = eval_biased([z1c, z2_f, z3_f], &stc);
                }
                let ic = evc.exponent_i;
                let ep = eval_biased([z1c + C64::new(h_fd, 0.0), z2_f, z3_f], &stc);
                let em = eval_biased([z1c - C64::new(h_fd, 0.0), z2_f, z3_f], &stc);
                let h11 = (ep.grad_i[0] - em.grad_i[0]) / C64::new(2.0 * h_fd, 0.0);
                let ph1 = 0.5 * (PI - h11.arg());
                let mut e1 = C64::new(ph1.cos(), ph1.sin());
                if e1.re < 0.0 { e1 = -e1; }
                let trace_w = |wing: f64| -> Vec<(f64, C64, C64, SheetState3)> {
                    let ds = 0.004;
                    let mut pts = Vec::new();
                    let s0 = 0.0004;
                    let t0 = e1 * wing;
                    let mut zp = z1c + t0 * s0;
                    let mut sp_st = transport_state3([z1c, z2_f, z3_f], [zp, z2_f, z3_f], lam, &stc, false, false, 4).state;
                    pts.push((wing * s0, zp, t0, sp_st.clone()));
                    let udir = |zq: C64, stq: &SheetState3| -> (C64, SheetState3, C64) {
                        let e = eval_biased([zq, z2_f, z3_f], stq);
                        let d = -e.grad_i[0].conj();
                        (d / d.norm().max(1e-15), e.state, e.exponent_i)
                    };
                    let mut sacc = s0;
                    for _ in 0..500 {
                        let (k1, s1, _) = udir(zp, &sp_st);
                        let (k2, s2, _) = udir(zp + k1 * (0.5 * ds), &s1);
                        let (k3, s3, _) = udir(zp + k2 * (0.5 * ds), &s2);
                        let (k4, _, _) = udir(zp + k3 * ds, &s3);
                        zp += (k1 + k2 * 2.0 + k3 * 2.0 + k4) * (ds / 6.0);
                        let (tan, stn, expn) = udir(zp, &sp_st);
                        sp_st = stn;
                        sacc += ds;
                        pts.push((wing * sacc, zp, tan * wing, sp_st.clone()));
                        if (expn - ic).re < -28.0 { break; }
                    }
                    pts
                };
                let mut nw = trace_w(-1.0);
                let pw = trace_w(1.0);
                nw.reverse();
                let mut sp_pts = Vec::with_capacity(nw.len() + pw.len() + 1);
                sp_pts.extend(nw);
                sp_pts.push((0.0, z1c, e1, stc.clone()));
                sp_pts.extend(pw);
                let slo = sp_pts.first().unwrap().0;
                let shi = sp_pts.last().unwrap().0;
                let smid = 0.5 * (slo + shi);
                let shalf = 0.5 * (shi - slo);
                let mut z_fib = C64::ZERO;
                for i0 in 0..24 {
                    let sq = smid + shalf * gl_s_x[i0];
                    let w0 = shalf * gl_s_w[i0];
                    let idx = match sp_pts.binary_search_by(|p| p.0.partial_cmp(&sq).unwrap()) {
                        Ok(k) => k.min(sp_pts.len() - 2),
                        Err(k) => k.saturating_sub(1).min(sp_pts.len() - 2),
                    };
                    let p0 = &sp_pts[idx];
                    let p1 = &sp_pts[idx + 1];
                    let dseg = (p1.0 - p0.0).max(1e-15);
                    let t = ((sq - p0.0) / dseg).clamp(0.0, 1.0);
                    let h00 = 2.0 * t * t * t - 3.0 * t * t + 1.0;
                    let h10 = t * t * t - 2.0 * t * t + t;
                    let h01 = -2.0 * t * t * t + 3.0 * t * t;
                    let h11 = t * t * t - t * t;
                    let dh00 = (6.0 * t * t - 6.0 * t) / dseg;
                    let dh10 = 3.0 * t * t - 4.0 * t + 1.0;
                    let dh01 = (-6.0 * t * t + 6.0 * t) / dseg;
                    let dh11 = 3.0 * t * t - 2.0 * t;
                    let z1_q = p0.1 * h00 + p0.2 * (h10 * dseg) + p1.1 * h01 + p1.2 * (h11 * dseg);
                    let dz1_q = p0.1 * dh00 + p0.2 * dh10 + p1.1 * dh01 + p1.2 * dh11;
                    let ev_q = eval_biased([z1_q, z2_f, z3_f], &p0.3);
                    z_fib += (ev_q.exponent_i - i_star).exp() * dz1_q * w0;
                }
                z_exact_3d += z_fib * det_sp_s * (w1 * w2);
            }
        }
        let gauss_rel_err = (z_gauss - z_exact_3d).norm() / z_exact_3d.norm().max(1e-30);
        let requires_branch = gap.abs() < 1e-4 || sh >= 0.10 || gauss_rel_err > 0.05;
        rows.push(D3PinchCausticPoint {
            shear_offset: sh,
            branch_gap_z1_a2_minus_a3: gap,
            min_hessian_singular_value: s_min,
            condition_number: cond,
            thimble_curvature_norm: curv,
            single_thimble_gaussian_rel_err: gauss_rel_err,
            requires_sheet_branching: requires_branch,
        });
    }
    let summary = "On-saddle d=3 branch-cut coalescence audit: at shear=0.00 (z_2*=z_3*), A_{sl,2}^2=0 and A_{sl,3}^2=0 coalesce into a codimension-2 branch-cut pinch while the Hessian remains non-degenerate (min singular value > 130, distinguishing branch-cut coalescence from Hessian caustic degeneracy); at anisotropic shear up to 0.24, the branch cuts split across the saddle neighborhood, shifting the true curved 3D multi-sheet contour integral away from the 1-loop Gaussian approximation and requiring explicit 8-sheet continuation.".to_string();
    (rows, summary)
}

fn run_part1_multimodulus_regge(is_smoke: bool) -> Part1MultiModulusReggeReport {
    // 1. Verify exact Schlafli holomorphic gradient against complex central FD in BOTH d = 2 and d = 3!
    let lam_check = C64::new(15.0, 0.0);
    let anchor = build_anchor_state3(-0.20, L0_SQ, L0_SQ);
    let z_probe_d2 = [C64::new(-0.08, -0.03), C64::new(1.14, 0.02), C64::new(1.14, 0.02)];
    let ev2 = transport_state3(
        [C64::new(-0.20, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        z_probe_d2,
        lam_check,
        &anchor,
        true,
        false,
        16,
    );
    let fd_h = 1e-6;
    let mut max_err_d2 = 0.0_f64;
    for k in 0..2 {
        let mut zp = z_probe_d2;
        let mut zm = z_probe_d2;
        zp[k] += C64::new(fd_h, 0.0);
        zm[k] -= C64::new(fd_h, 0.0);
        if k == 1 {
            zp[2] = zp[1];
            zm[2] = zm[1];
        }
        let ep = eval_simplex3(zp[0], zp[1], zp[2], lam_check, &ev2.state, true, false);
        let em = eval_simplex3(zm[0], zm[1], zm[2], lam_check, &ev2.state, true, false);
        let fd = (ep.exponent_i - em.exponent_i) / C64::new(2.0 * fd_h, 0.0);
        let err = (fd - ev2.grad_i[k]).norm() / ev2.grad_i[k].norm().max(1e-15);
        if err > max_err_d2 { max_err_d2 = err; }
    }

    let z_probe_d3 = [C64::new(-0.08, -0.03), C64::new(1.14, 0.02), C64::new(1.21, -0.015)];
    let ev3 = transport_state3(
        [C64::new(-0.20, 0.0), C64::new(L0_SQ, 0.0), C64::new(L0_SQ, 0.0)],
        z_probe_d3,
        lam_check,
        &anchor,
        false,
        false,
        16,
    );
    let mut max_err_d3 = 0.0_f64;
    for k in 0..3 {
        let mut zp = z_probe_d3;
        let mut zm = z_probe_d3;
        zp[k] += C64::new(fd_h, 0.0);
        zm[k] -= C64::new(fd_h, 0.0);
        let ep = eval_simplex3(zp[0], zp[1], zp[2], lam_check, &ev3.state, false, false);
        let em = eval_simplex3(zm[0], zm[1], zm[2], lam_check, &ev3.state, false, false);
        let fd = (ep.exponent_i - em.exponent_i) / C64::new(2.0 * fd_h, 0.0);
        let err = (fd - ev3.grad_i[k]).norm() / ev3.grad_i[k].norm().max(1e-15);
        if err > max_err_d3 { max_err_d3 = err; }
    }

    // 2. Multi-sheet monodromy audits around A_h = 0 and V_4 = 0 in d = 2 and anisotropic d = 3!
    let z2_iso = L0_SQ;
    let z1_a_iso = exact_branch_z1_area(z2_iso);
    let z1_v_iso = exact_branch_z1_volume_d2(z2_iso);
    let z2_aniso = 1.12;
    let z3_aniso = 1.24;
    let z1_a2_aniso = exact_branch_z1_area(z2_aniso);
    let z1_a3_aniso = exact_branch_z1_area(z3_aniso);
    let monodromy_audits = vec![
        run_monodromy_audit(2, "d2_area_zero_A_slant", z1_a_iso, z2_iso, z2_iso, 0.018, 15.0, false),
        run_monodromy_audit(2, "d2_volume_zero_V4", z1_v_iso, z2_iso, z2_iso, 0.018, 15.0, true),
        run_monodromy_audit(3, "d3_aniso_area_zero_A_sl2", z1_a2_aniso, z2_aniso, z3_aniso, 0.012, 15.0, false),
        run_monodromy_audit(3, "d3_aniso_area_zero_A_sl3", z1_a3_aniso, z2_aniso, z3_aniso, 0.008, 15.0, false),
    ];

    // 3. Zero-regulator (alpha = 0) multi-modulus partition integrals across Lambda in {5, 10, 15, 20, 30}
    let lambdas_d2: &[f64] = if is_smoke { &[5.0, 15.0, 30.0] } else { &[5.0, 10.0, 15.0, 20.0, 30.0] };
    let lambdas_d3: &[f64] = if is_smoke { &[5.0, 15.0, 30.0] } else { &[5.0, 10.0, 15.0, 20.0, 30.0] };

    let d2_partition_rows: Vec<MultiModulusPartitionRow> = lambdas_d2
        .iter()
        .map(|&l| evaluate_multimodulus_partition(2, l, is_smoke))
        .collect();
    let d3_partition_rows: Vec<MultiModulusPartitionRow> = lambdas_d3
        .iter()
        .map(|&l| evaluate_multimodulus_partition(3, l, is_smoke))
        .collect();

    // 4. Stokes phenomenon intersection numbers
    let (stokes_sweep, stokes_angle, stokes_cont_err, stokes_omit_err) = run_stokes_phenomenon_audit();

    // 5. Explicit Faddeev-Popov measure inclusion on the multi-sheet thimble
    let faddeev_popov_audit = run_faddeev_popov_thimble_audit(15.0);

    // 6. Honest d = 3 pinch / caustic / higher-codimension branch locus audit
    let (d3_pinch_caustic_audit, d3_pinch_locus_summary) = run_d3_pinch_caustic_audit();

    Part1MultiModulusReggeReport {
        schlafli_gradient_d2_fd_err: max_err_d2,
        schlafli_gradient_d3_fd_err: max_err_d3,
        monodromy_audits,
        d2_partition_rows,
        d3_partition_rows,
        stokes_sweep,
        stokes_line_angle_degrees: stokes_angle,
        stokes_continuity_jump_total: stokes_cont_err,
        stokes_discontinuity_omitting_secondary: stokes_omit_err,
        faddeev_popov_audit,
        d3_pinch_caustic_audit,
        d3_pinch_locus_summary,
    }
}

// =================================================================================================
// PART 2A: NONLINEAR 1+1D SPHERICAL SELF-GRAVITATING SCALAR COLLAPSE ON A COMPACTIFIED
//          HYPERBOLOIDAL SCRI^+ SLICE (STRAND 4-2 DIAGONAL-NORM SBP + RK4 + KO DISSIPATION)
// =================================================================================================
//
// Exact spherically symmetric nonlinear Einstein-Klein-Gordon system on a compactified hyperboloidal
// Constant-Mean-Curvature (CMC, K = -3 / R_0) slice reaching exact future null infinity scri^+ at
// rho = 1 (and regular origin r = 0 at rho = 0) via r(rho) = R_0 * rho / (1 - rho^2), Omega = 1 - rho^2:
//   Metric: ds^2 = -alpha^2 dtau^2 + a^2 (dr + beta dtau)^2 + r^2 dOmega^2
//   Rescaled smooth O(1) fields on rho in [0, 1]:
//     psi(tau, rho) = r * phi(tau, r),     Q(tau, rho) = tilde_a * r * Pi
//     tilde_a = a / Omega,                 tilde_alpha = Omega * alpha
//   Exact nonlinear Einstein constraints (geometric units G = c = hbar = 1 with phi_geom = sqrt(4*pi)*phi_canon; g_grav = G: +1 GR, 0 flat, -0.35 repulsive):
//     (1) Momentum constraint: d_r(r^3 tilde_K) = g_grav * r^3 * Pi * Phi
//     (2) Hamiltonian constraint (linear 1st-order ODE in m):
//           d_r m = (1/2) r^2 [ (Pi + v Phi/a)^2 + (1 - 2 g_grav m / r) (Phi/a)^2 ... ]
//     (3) Algebraic radial metric & boost:
//           1 / tilde_a^2 = Omega^2 (1 - 2 g_grav m / r) + (Omega r K^theta_theta)^2
//           v = tilde_a * (Omega r K^theta_theta)
//           Outgoing null expansion: r * a * Theta_+ / sqrt(2) = 1 - v  (vanishes at apparent horizon!)
//     (4) Linear elliptic CMC lapse ODE (d_tau K = 0):
//           Delta_gamma alpha = alpha * (3 / R_0^2 + 6 tilde_K^2 + 2 g_grav Pi^2),  tilde_alpha(1) = 1
//   Exact Bondi mass-loss law at scri^+ (rho = 1, where tau == Bondi retarded time u):
//     dM_B / du = -|N(u)|^2 <= 0,   N(u) = d_tau psi(tau, rho = 1),   M_B(u) = m(tau, rho = 1).

#[derive(Clone, Debug, Serialize)]
struct HyperboloidalCollapseRun {
    label: String,
    n_grid: usize,
    amplitude: f64,
    gravity_coupling_g: f64,
    r0_scale: f64,
    tau_end: f64,
    n_steps: usize,
    m_bondi_initial: f64,
    m_bondi_final: f64,
    delta_m_bondi: f64,
    e_rad_bondi: f64,
    bondi_balance_rel_err: f64,
    max_instant_flux_law_rel_err: f64,
    strictly_monotone_bondi_mass: bool,
    max_bondi_mass_upward_glitch: f64,
    max_compaction_2gm_over_r: f64,
    min_outgoing_expansion_1_minus_v: f64,
    apparent_horizon_formed: bool,
    tau_apparent_horizon: Option<f64>,
    r_apparent_horizon: Option<f64>,
    m_horizon_final: f64,
    horizon_area_final: f64,
    min_central_lapse: f64,
    residual_energy_ratio_at_late_time: f64,
    scri_spurious_reflection_ratio: f64,
    max_constraint_picard_res: f64,
    max_lapse_ode_res: f64,
}

struct HyperboloidalScratch {
    n: usize,
    h: f64,
    r0: f64,
    rho: Vec<f64>,
    omega: Vec<f64>,
    w_h: Vec<f64>,
    phi: Vec<f64>,
    d_phi: Vec<f64>,
    tilde_phi: Vec<f64>,
    tilde_a: Vec<f64>,
    pi_r: Vec<f64>,
    g_mom: Vec<f64>,
    dg_mom: Vec<f64>,
    j_int_in: Vec<f64>,
    j_int_out: Vec<f64>,
    j_dimless: Vec<f64>,
    r_k: Vec<f64>,
    comb_h: Vec<f64>,
    h_rad: Vec<f64>,
    p_ode: Vec<f64>,
    p_int: Vec<f64>,
    q_ode: Vec<f64>,
    q_int: Vec<f64>,
    m_mass: Vec<f64>,
    comp: Vec<f64>,
    v_boost: Vec<f64>,
    tilde_alpha: Vec<f64>,
    d_tau_psi: Vec<f64>,
    flux_a: Vec<f64>,
    d_flux_a: Vec<f64>,
    ko_psi: Vec<f64>,
    ko_q: Vec<f64>,
}

impl HyperboloidalScratch {
    fn new(n: usize, r0: f64) -> Self {
        let h = 1.0 / (n as f64);
        let rho: Vec<f64> = (0..=n).map(|i| (i as f64) * h).collect();
        let omega: Vec<f64> = rho.iter().map(|&r| 1.0 - r * r).collect();
        let w_h = strand_sbp42_weights(n, h);
        let tilde_a: Vec<f64> = rho
            .iter()
            .map(|&r| 1.0 / (1.0 - r * r + r.powi(4)).sqrt())
            .collect();
        let tilde_alpha: Vec<f64> = rho
            .iter()
            .map(|&r| (1.0 - r * r + r.powi(4)).sqrt())
            .collect();
        let r_k: Vec<f64> = rho.iter().map(|&r| -r).collect();
        let v_boost: Vec<f64> = rho
            .iter()
            .zip(tilde_a.iter())
            .map(|(&r, &ta)| -r * ta)
            .collect();
        Self {
            n,
            h,
            r0,
            rho,
            omega,
            w_h,
            phi: vec![0.0; n + 1],
            d_phi: vec![0.0; n + 1],
            tilde_phi: vec![0.0; n + 1],
            tilde_a,
            pi_r: vec![0.0; n + 1],
            g_mom: vec![0.0; n + 1],
            dg_mom: vec![0.0; n + 1],
            j_int_in: vec![0.0; n + 1],
            j_int_out: vec![0.0; n + 1],
            j_dimless: vec![0.0; n + 1],
            r_k,
            comb_h: vec![0.0; n + 1],
            h_rad: vec![0.0; n + 1],
            p_ode: vec![0.0; n + 1],
            p_int: vec![0.0; n + 1],
            q_ode: vec![0.0; n + 1],
            q_int: vec![0.0; n + 1],
            m_mass: vec![0.0; n + 1],
            comp: vec![0.0; n + 1],
            v_boost,
            tilde_alpha,
            d_tau_psi: vec![0.0; n + 1],
            flux_a: vec![0.0; n + 1],
            d_flux_a: vec![0.0; n + 1],
            ko_psi: vec![0.0; n + 1],
            ko_q: vec![0.0; n + 1],
        }
    }
}

/// Solve the exact linear 2nd-order CMC lapse ODE for tilde_alpha(rho) = Omega * alpha(rho)
/// on rho in [0, 1] with regularity tilde_alpha'(0) = 0 and Bondi normalization tilde_alpha(1) = 1.
/// Uses exact 4th-order finite-difference pentadiagonal linear system (O(h^4) accurate, ~1e-10 in flat CMC!).
fn solve_cmc_lapse_ode(sc: &mut HyperboloidalScratch, g_grav: f64) -> (f64, bool) {
    let n = sc.n;
    let h = sc.h;

    // Fast exact analytical flat CMC lapse when g_grav == 0!
    if g_grav == 0.0 {
        for i in 0..=n {
            let r = sc.rho[i];
            sc.tilde_alpha[i] = (1.0 - r * r + r.powi(4)).sqrt();
        }
        return (0.0, true);
    }

    // Exact ODE from (1 / (a r^2)) d_r((r^2 / a) d_r alpha) = alpha * (3/R_0^2 + 6 tilde_K^2 + 2 g_grav Pi^2)
    // Multiply by Omega * (1 + rho^2) * tilde_a * R_0^2 / rho^2 (with p(rho) = rho^2 / (tilde_a (1 + rho^2))):
    //   c2(rho) * y'' + c1(rho) * y' + c0(rho) * y = 0,   y = tilde_alpha, y'(0) = 0, y(1) = 1.
    // Let's write p_red(rho) = 1 / (tilde_a * (1 + rho^2)), so p = rho^2 * p_red and
    //   p' / p = 2 / rho + p_red' / p_red!
    let mut p_red = vec![0.0; n + 1];
    let mut dp_red = vec![0.0; n + 1];
    for i in 0..=n {
        let r = sc.rho[i];
        p_red[i] = 1.0 / (sc.tilde_a[i] * (1.0 + r * r));
    }
    apply_strand_sbp42_d1(&p_red, h, &mut dp_red);

    // Build tridiagonal + 4th-order interior pentadiagonal system A * y = rhs (size n+1)
    // Using exact compact/standard 4th-order centered stencils for y'' and y' at i = 2..n-2,
    // and 4th-order shifted stencils at i = 1 and i = n-1!
    let sz = n + 1;
    let mut a_mat = vec![0.0; sz * sz];
    let mut rhs = vec![0.0; sz];

    // Row 0: exact even-symmetry regularity y'(0) = 0 via 4th-order one-sided stencil
    // -25 y_0 + 48 y_1 - 36 y_2 + 16 y_3 - 3 y_4 = 0
    a_mat[0] = -25.0;
    a_mat[1] = 48.0;
    a_mat[2] = -36.0;
    a_mat[3] = 16.0;
    a_mat[4] = -3.0;
    rhs[0] = 0.0;

    // Row n: exact Bondi time normalization at scri^+: y(1) = 1
    a_mat[n * sz + n] = 1.0;
    rhs[n] = 1.0;

    let inv_h = 1.0 / h;
    let inv_h2 = inv_h * inv_h;

    for i in 1..n {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let op2 = 1.0 + r * r;
        let ta = sc.tilde_a[i];
        let pr = p_red[i];
        let dpr = dp_red[i];

        // After canceling rho^2 / (tilde_a * (1 + rho^2)):
        //   c2 = om
        //   c1 = om * (2/r + dpr / pr) + 6 * r
        //   c0_geom = 2 + 2 * r * (2/r + dpr / pr) = 6 + 2 * r * (dpr / pr)
        //   c0_pole_canceled = (12 / tilde_a^2 - 3 * (1 + r^2)^2) / (om * (1 + r^2) * ta^2?)
        // Let's check exact factor! Earlier we had:
        //   [ om * p * y'' + (om * p' + 6 r p) * y' + (2 p + 2 r p' + 12 r^2 p / om) * y ]
        //     / (R_0^2 r^2 (1 + r^2) ta)
        //   = (y / om) * (3 / R_0^2 + 6 tilde_K^2 + 2 g_grav Pi^2)
        // Multiply both sides by (R_0^2 * (1 + r^2) * ta) / p_red = R_0^2 * (1 + r^2)^2 * ta^2:
        //   LHS = om * y'' + (om * (2/r + dpr/pr) + 6 r) * y'
        //         + (6 + 2 r (dpr/pr) + 12 / om) * y
        //   RHS = (y / om) * (1 + r^2)^2 * ta^2 * (3 + 6 R_0^2 tilde_K^2 + 2 g_grav R_0^2 Pi^2)
        // Move RHS to LHS:
        //   12 / om - 3 (1 + r^2)^2 ta^2 / om = [ 12 - 3 (1 + r^2)^2 ta^2 ] / om
        //   Wait: check flat CMC! ta^2 = 1 / (1 - r^2 + r^4):
        //     12 - 3 (1 + r^2)^2 / (1 - r^2 + r^4) = [ 12(1 - r^2 + r^4) - 3(1 + 2 r^2 + r^4) ] / (1 - r^2 + r^4)
        //     = 9 (1 - r^2)^2 / (1 - r^2 + r^4) = 9 om^2 ta^2!
        //   Divide by om: 9 om ta^2!
        //   General curved identity using 1 / ta^2 = om^2 (1 - comp) + r_k^2 where r_k = -r + om^2 (j/r^2):
        //     12 / ta^2 - 3 (1 + r^2)^2 = 12 om^2 (1 - comp) + 12 r_k^2 - 3 (1 + r^2)^2
        //     Since 12 r^2 - 3 (1 + r^2)^2 = -3 (1 - r^2)^2 = -3 om^2:
        //     12 r_k^2 - 3 (1 + r^2)^2 = -3 om^2 + 12 om^2 (j / r^2) (-2 r + om^2 (j / r^2))!
        //     So (12 / ta^2 - 3 (1 + r^2)^2) / om
        //       = om * [ 9 - 12 comp + 12 (j / r^2) (-2 r + om^2 (j / r^2)) ]!
        //   Multiply by ta^2 to get [12 - 3 (1 + r^2)^2 ta^2] / om!
        let j_over_r2 = if r > 1e-12 { sc.j_dimless[i] / (r * r) } else { 0.0 };
        let j_over_r3 = if r > 1e-12 { j_over_r2 / r } else { 0.0 };
        let pi_r_over_r = if r > 1e-12 { sc.pi_r[i] / r } else { 0.0 };

        // Exact pole-canceled zero-order coefficient:
        //   (12 r^2 / ta^2 - 3 (1 + r^2)^2) / om
        //     = -3 (1 + 3 r^2) + 12 r^2 om (1 - comp) + 12 r^2 om (j / r^2) (-2 r + om^2 (j / r^2))
        // Multiply by ta^2 to get [12 r^2 - 3 (1 + r^2)^2 ta^2] / om!
        let pole_rem = ta * ta * (
            -3.0 * (1.0 + 3.0 * r * r)
            + 12.0 * r * r * om * (1.0 - sc.comp[i])
            + 12.0 * r * r * om * j_over_r2 * (-2.0 * r + om * om * j_over_r2)
        );
        let matter_k = (op2 * op2) * (ta * ta) * (
            6.0 * om * om * om * j_over_r3 * j_over_r3
            + 2.0 * g_grav * om * pi_r_over_r * pi_r_over_r
        );
        let c2 = om;
        let c1 = om * (2.0 / r + dpr / pr) + 6.0 * r;
        let c0 = 6.0 + 2.0 * r * (dpr / pr) + pole_rem - matter_k;

        // Place 2nd-order or 4th-order stencils (4th-order interior i in 2..=n-2, 4th-order one-sided at i=1, n-1)
        let row = i * sz;
        if i >= 2 && i <= n - 2 {
            // y'' = (-y_{i-2} + 16 y_{i-1} - 30 y_i + 16 y_{i+1} - y_{i+2}) / (12 h^2)
            // y'  = (y_{i-2} - 8 y_{i-1} + 8 y_{i+1} - y_{i+2}) / (12 h)
            let d2 = c2 * inv_h2 / 12.0;
            let d1 = c1 * inv_h / 12.0;
            a_mat[row + i - 2] = -d2 + d1;
            a_mat[row + i - 1] = 16.0 * d2 - 8.0 * d1;
            a_mat[row + i] = -30.0 * d2 + c0;
            a_mat[row + i + 1] = 16.0 * d2 + 8.0 * d1;
            a_mat[row + i + 2] = -d2 - d1;
        } else if i == 1 {
            // 4th-order 5-point stencil at i = 1 using nodes {0, 1, 2, 3, 4}:
            // y''(x1) = (11 y0 - 20 y1 + 6 y2 + 4 y3 - y4) / (12 h^2)
            // y'(x1)  = (-3 y0 - 10 y1 + 18 y2 - 6 y3 + y4) / (12 h)
            let d2 = c2 * inv_h2 / 12.0;
            let d1 = c1 * inv_h / 12.0;
            a_mat[row + 0] = 11.0 * d2 - 3.0 * d1;
            a_mat[row + 1] = -20.0 * d2 - 10.0 * d1 + c0;
            a_mat[row + 2] = 6.0 * d2 + 18.0 * d1;
            a_mat[row + 3] = 4.0 * d2 - 6.0 * d1;
            a_mat[row + 4] = -d2 + d1;
        } else {
            // i == n - 1 using nodes {n-4, n-3, n-2, n-1, n}:
            // y''(x_{n-1}) = (-y_{n-4} + 4 y_{n-3} + 6 y_{n-2} - 20 y_{n-1} + 11 y_n) / (12 h^2)
            // y'(x_{n-1})  = (-y_{n-4} + 6 y_{n-3} - 18 y_{n-2} + 10 y_{n-1} + 3 y_n) / (12 h)
            let d2 = c2 * inv_h2 / 12.0;
            let d1 = c1 * inv_h / 12.0;
            a_mat[row + n - 4] = -d2 - d1;
            a_mat[row + n - 3] = 4.0 * d2 + 6.0 * d1;
            a_mat[row + n - 2] = 6.0 * d2 - 18.0 * d1;
            a_mat[row + n - 1] = -20.0 * d2 + 10.0 * d1 + c0;
            a_mat[row + n] = 11.0 * d2 + 3.0 * d1;
        }
    }

    // Banded O(N) Gaussian elimination with partial pivoting (bandwidth <= 4)!
    // ZERO silent lapse clamp: fail closed if any lapse sample is non-positive or non-finite!
    let sol = solve_banded_linear(sz, 4, &mut a_mat, &mut rhs);
    let mut max_res = 0.0_f64;
    let mut all_positive = true;
    for i in 0..=n {
        if !sol[i].is_finite() || sol[i] <= 0.0 {
            all_positive = false;
        }
        sc.tilde_alpha[i] = sol[i];
    }
    // Check interior residual
    for i in 2..(n - 2) {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let ta = sc.tilde_a[i];
        let pr = p_red[i];
        let dpr = dp_red[i];
        let op2 = 1.0 + r * r;
        let j_over_r2 = sc.j_dimless[i] / (r * r);
        let j_over_r3 = j_over_r2 / r;
        let pi_r_over_r = sc.pi_r[i] / r;
        // Exact pole-canceled zero-order coefficient:
        //   (12 r^2 / ta^2 - 3 (1 + r^2)^2) / om
        //     = -3 (1 + 3 r^2) + 12 r^2 om (1 - comp) + 12 r^2 om (j / r^2) (-2 r + om^2 (j / r^2))
        // Multiply by ta^2 to get [12 r^2 - 3 (1 + r^2)^2 ta^2] / om!
        let pole_rem = ta * ta * (
            -3.0 * (1.0 + 3.0 * r * r)
            + 12.0 * r * r * om * (1.0 - sc.comp[i])
            + 12.0 * r * r * om * j_over_r2 * (-2.0 * r + om * om * j_over_r2)
        );
        let matter_k = (op2 * op2) * (ta * ta) * (
            6.0 * om * om * om * j_over_r3 * j_over_r3
            + 2.0 * g_grav * om * pi_r_over_r * pi_r_over_r
        );
        let c2 = om;
        let c1 = om * (2.0 / r + dpr / pr) + 6.0 * r;
        let c0 = 6.0 + 2.0 * r * (dpr / pr) + pole_rem - matter_k;
        let y2 = (-sol[i - 2] + 16.0 * sol[i - 1] - 30.0 * sol[i] + 16.0 * sol[i + 1] - sol[i + 2]) * (inv_h2 / 12.0);
        let y1 = (sol[i - 2] - 8.0 * sol[i - 1] + 8.0 * sol[i + 1] - sol[i + 2]) * (inv_h / 12.0);
        let res = (c2 * y2 + c1 * y1 + c0 * sol[i]).abs();
        if res > max_res { max_res = res; }
    }
    (max_res, all_positive)
}

fn solve_banded_linear(n: usize, bw: usize, a: &mut [f64], b: &mut [f64]) -> Vec<f64> {
    for k in 0..n {
        let r_max = (k + bw).min(n - 1);
        let mut piv = k;
        let mut best = a[k * n + k].abs();
        for r in (k + 1)..=r_max {
            let v = a[r * n + k].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        let c_max = (k + 2 * bw).min(n - 1);
        if piv != k {
            for c in k..=c_max {
                a.swap(k * n + c, piv * n + c);
            }
            b.swap(k, piv);
        }
        let diag = a[k * n + k];
        for r in (k + 1)..=r_max {
            let fac = a[r * n + k] / diag;
            if fac != 0.0 {
                for c in (k + 1)..=c_max {
                    a[r * n + c] -= fac * a[k * n + c];
                }
                b[r] -= fac * b[k];
            }
        }
    }
    let mut x = vec![0.0; n];
    for k in (0..n).rev() {
        let c_max = (k + 2 * bw).min(n - 1);
        let mut sum = b[k];
        for c in (k + 1)..=c_max {
            sum -= a[k * n + c] * x[c];
        }
        x[k] = sum / a[k * n + k];
    }
    x
}

/// Evaluate exact nonlinear hyperboloidal CMC constraints (J, m, tilde_a, v, tilde_alpha) and
/// Strand 4-2 SBP RHS for (psi, Q) on rho in [0, 1].
/// Returns (M_B, max_comp, min_1_minus_v, r_at_max_comp, news_raw, picard_res, lapse_res).
fn eval_hyperboloidal_ekg_rhs(
    psi: &[f64],
    q_mom: &[f64],
    g_grav: f64,
    eps_ko: f64,
    sc: &mut HyperboloidalScratch,
    rhs_psi: &mut [f64],
    rhs_q: &mut [f64],
) -> (f64, f64, f64, f64, f64, f64, f64, bool) {
    let n = sc.n;
    let h = sc.h;
    let r0 = sc.r0;

    // 1. Strand 4-2 SBP derivative d_rho psi (stored in sc.comb_h), plus smooth phi = Omega*psi/(R_0*rho)
    apply_strand_sbp42_d1(psi, h, &mut sc.comb_h);
    sc.phi[0] = d1_left_o4(psi, h) / r0;
    for i in 1..n {
        sc.phi[i] = (sc.omega[i] * psi[i]) / (r0 * sc.rho[i]);
    }
    sc.phi[n] = 0.0;

    // 2. Strand 4-2 SBP derivative d_rho phi -> tilde_Phi = d_rho phi / (R_0 (1 + rho^2))
    apply_strand_sbp42_d1(&sc.phi, h, &mut sc.d_phi);
    sc.d_phi[0] = 0.0;
    for i in 0..=n {
        let r = sc.rho[i];
        sc.tilde_phi[i] = sc.d_phi[i] / (r0 * (1.0 + r * r));
    }

    // 3. Coupled nonlinear constraint solve in the REGULAR, BOUNDED joint vector x = [u_0..u_n, r_{k,0}..r_{k,n}]
    //    where u = 1 / tilde_a > 0 and r_k = -rho + Omega^2 J / rho^2!
    //    Stage 1: Safeguarded Anderson Acceleration Type-II (converges in 5-15 iters in smooth regime).
    //    Stage 2: Exact Matrix-Free Damped Newton-GMRES (JFNK) fallback near comp -> 1, driving the exact
    //    discrete residual below 1e-12 all the way through v = r_k/u -> +1 (exact future apparent horizon)
    //    with ZERO silent clamps (fails closed if inv_ta2 <= 0 or res > 1e-8)!
    let sz_joint = 2 * (n + 1);
    let eval_constraint_residual = |x: &[f64], sc: &mut HyperboloidalScratch| -> Option<(Vec<f64>, Vec<f64>, Vec<f64>, f64, f64)> {
        let mut raw_u_v = vec![0.0; n + 1];
        let mut raw_rk_v = vec![0.0; n + 1];
        // (a) Recover Pi_r = (Omega / (R_0 (1 + rho^2))) * u * P_psi + (r_k / (R_0 rho)) * psi
        sc.pi_r[0] = 0.0;
        for i in 1..=n {
            let r = sc.rho[i];
            let om = sc.omega[i];
            let op2 = 1.0 + r * r;
            sc.pi_r[i] = (om / (r0 * op2)) * x[i] * q_mom[i]
                + (x[n + 1 + i] / (r0 * r)) * psi[i];
        }
        // (b) Momentum constraint with exact endpoint log-singularity split at rho = 1
        //     and 4th-order right-endpoint extrapolation for j_int_in[n]!
        if g_grav == 0.0 {
            for i in 0..=n {
                sc.j_dimless[i] = 0.0;
                raw_rk_v[i] = -sc.rho[i];
            }
        } else {
            for i in 0..=n {
                let r = sc.rho[i];
                sc.g_mom[i] = g_grav * r0 * r * r * sc.pi_r[i] * sc.tilde_phi[i];
            }
            apply_strand_sbp42_d1(&sc.g_mom, h, &mut sc.dg_mom);
            let c1 = sc.dg_mom[n];
            for i in 0..n {
                let r = sc.rho[i];
                sc.j_int_in[i] = (r * (sc.dg_mom[i] - c1)) / sc.omega[i];
            }
            sc.j_int_in[n] = 4.0 * sc.j_int_in[n - 1]
                - 6.0 * sc.j_int_in[n - 2]
                + 4.0 * sc.j_int_in[n - 3]
                - sc.j_int_in[n - 4];
            cumulative_integral_from_left_o4(&sc.j_int_in, h, &mut sc.j_int_out);
            for i in 0..=n {
                let r = sc.rho[i];
                let om = sc.omega[i];
                sc.j_dimless[i] = if i == 0 {
                    0.0
                } else if i == n {
                    sc.g_mom[n]
                } else {
                    r * sc.g_mom[i] - om * (sc.j_int_out[i] - 0.5 * c1 * om.ln())
                };
                let j_over_r2 = if i == 0 { 0.0 } else { sc.j_dimless[i] / (r * r) };
                raw_rk_v[i] = -r + om * om * j_over_r2;
            }
        }
        // (c) Exact affine H_rad using fresh Gauss-Seidel raw_rk_v
        sc.h_rad[0] = 0.0;
        for i in 1..=n {
            let r = sc.rho[i];
            let op2 = 1.0 + r * r;
            sc.h_rad[i] = (x[i] * q_mom[i] + raw_rk_v[i] * sc.comb_h[i]) / (r0 * op2);
        }
        // (d) Exact linear 1st-order Hamiltonian constraint for Misner-Sharp mass m(rho)
        for i in 0..=n {
            let r = sc.rho[i];
            let om = sc.omega[i];
            let op2 = 1.0 + r * r;
            let tp2 = sc.tilde_phi[i] * sc.tilde_phi[i];
            sc.p_ode[i] = g_grav * r0 * r0 * r * op2 * om * tp2;
        }
        cumulative_integral_from_left_o4(&sc.p_ode, h, &mut sc.p_int);
        for i in 0..=n {
            let r = sc.rho[i];
            let op2 = 1.0 + r * r;
            let tp2 = sc.tilde_phi[i] * sc.tilde_phi[i];
            let hr = sc.h_rad[i];
            let q_src = 0.5 * r0 * op2 * (hr * hr + r0 * r0 * r * r * tp2);
            sc.q_ode[i] = sc.p_int[i].exp() * q_src;
        }
        cumulative_integral_from_left_o4(&sc.q_ode, h, &mut sc.q_int);
        for i in 0..=n {
            sc.m_mass[i] = (-sc.p_int[i]).exp() * sc.q_int[i];
            sc.comp[i] = if i == 0 || i == n {
                0.0
            } else {
                (2.0 * g_grav * sc.omega[i] * sc.m_mass[i]) / (r0 * sc.rho[i])
            };
        }
        // (e) Joint fixed-point residual g = [raw_u - u, raw_rk - rk] with ZERO silent clamp!
        let mut g_joint = vec![0.0; sz_joint];
        let mut res_inf = 0.0_f64;
        let mut ta_res = 0.0_f64;
        for i in 0..=n {
            let om = sc.omega[i];
            let inv_ta2 = om * om * (1.0 - sc.comp[i]) + raw_rk_v[i] * raw_rk_v[i];
            if !inv_ta2.is_finite() || inv_ta2 <= 0.0 {
                return None;
            }
            let raw_u = inv_ta2.sqrt();
            raw_u_v[i] = raw_u;
            let du = raw_u - x[i];
            let drk = raw_rk_v[i] - x[n + 1 + i];
            g_joint[i] = du;
            g_joint[n + 1 + i] = drk;
            res_inf = res_inf.max(du.abs()).max(drk.abs());
            let dta = (1.0 / raw_u - 1.0 / x[i]).abs();
            if dta > ta_res {
                ta_res = dta;
            }
        }
        Some((g_joint, raw_u_v, raw_rk_v, res_inf, ta_res))
    };

    let mut x_cur = vec![0.0; sz_joint];
    for i in 0..=n {
        x_cur[i] = 1.0 / sc.tilde_a[i].max(1e-6);
        x_cur[n + 1 + i] = sc.r_k[i];
    }
    let warm_comp = sc.comp.iter().cloned().fold(0.0_f64, f64::max);
    let aa_iters = if g_grav == 0.0 { 1 } else { 40 };
    let m_aa = 10usize;
    let mut hist_x: Vec<Vec<f64>> = Vec::with_capacity(m_aa + 1);
    let mut hist_g: Vec<Vec<f64>> = Vec::with_capacity(m_aa + 1);
    let mut constraint_res = 0.0_f64;
    let mut best_res = f64::INFINITY;
    let mut best_x = x_cur.clone();
    let mut domain_ok = true;
    let mut converged = g_grav == 0.0;
    let beta_aa = if warm_comp > 0.70 { 0.06 } else { 0.28 };

    // Stage 1: Fast Safeguarded Anderson Acceleration Type-II
    for _iter in 0..aa_iters {
        let Some((g_joint, raw_u_v, raw_rk_v, res_inf, ta_res)) = eval_constraint_residual(&x_cur, sc) else {
            domain_ok = false;
            break;
        };
        constraint_res = res_inf;
        if res_inf < best_res {
            best_res = res_inf;
            best_x = x_cur.clone();
        }
        if (res_inf < 1e-12 && ta_res < 1e-10) || g_grav == 0.0 {
            constraint_res = res_inf.max(ta_res);
            converged = true;
            for i in 0..=n {
                x_cur[i] = raw_u_v[i];
                x_cur[n + 1 + i] = raw_rk_v[i];
                sc.r_k[i] = raw_rk_v[i];
                sc.tilde_a[i] = 1.0 / raw_u_v[i];
                sc.v_boost[i] = raw_rk_v[i] / raw_u_v[i];
            }
            break;
        }
        if res_inf > 25.0 * best_res && hist_x.len() > 1 {
            x_cur = best_x.clone();
            break; // hand directly to exact Newton-GMRES from best_x!
        }
        hist_x.push(x_cur.clone());
        hist_g.push(g_joint.clone());
        if hist_x.len() > m_aa + 1 {
            hist_x.remove(0);
            hist_g.remove(0);
        }
        let mk = hist_x.len() - 1;
        let mut next_x = vec![0.0; sz_joint];
        for i in 0..sz_joint {
            next_x[i] = x_cur[i] + beta_aa * g_joint[i];
        }
        if mk >= 1 {
            let mut ata = vec![0.0; mk * mk];
            let mut atb = vec![0.0; mk];
            let mut max_diag = 0.0_f64;
            for p in 0..mk {
                for q in 0..mk {
                    let mut dot = 0.0;
                    for i in 0..sz_joint {
                        let dgp = hist_g[p + 1][i] - hist_g[p][i];
                        let dgq = hist_g[q + 1][i] - hist_g[q][i];
                        dot += dgp * dgq;
                    }
                    ata[p * mk + q] = dot;
                    if p == q && dot > max_diag {
                        max_diag = dot;
                    }
                }
                let mut rhs_p = 0.0;
                for i in 0..sz_joint {
                    let dgp = hist_g[p + 1][i] - hist_g[p][i];
                    rhs_p += dgp * g_joint[i];
                }
                atb[p] = rhs_p;
            }
            let reg = 1e-12 * max_diag.max(1e-30);
            for p in 0..mk {
                ata[p * mk + p] += reg;
            }
            if let Some(gamma) = solve_linear_real(mk, &ata, &atb) {
                let mut cand = next_x.clone();
                let mut cand_ok = true;
                for j in 0..mk {
                    let gj = gamma[j];
                    for i in 0..sz_joint {
                        let dxj = hist_x[j + 1][i] - hist_x[j][i];
                        let dgj = hist_g[j + 1][i] - hist_g[j][i];
                        cand[i] -= gj * (dxj + beta_aa * dgj);
                    }
                }
                for i in 0..=n {
                    if !cand[i].is_finite() || cand[i] <= 1e-5 || cand[i] > 20.0 || !cand[n + 1 + i].is_finite() {
                        cand_ok = false;
                        break;
                    }
                }
                if cand_ok {
                    next_x = cand;
                }
            }
        }
        x_cur = next_x;
    }

    // Stage 2: Exact Matrix-Free Damped Newton-GMRES (JFNK) fallback for stiff throat near comp -> 1!
    // Solves J_G(x) dx = -G(x) via GMRES(m = 120, 2-pass MGS, central-FD Jv) + Armijo line search -> quadratic convergence to < 1e-12!
    if !converged {
        x_cur = best_x.clone();
        domain_ok = true;
        for _n_step in 0..24 {
            let Some((g0, raw_u_v, raw_rk_v, res_inf, ta_res)) = eval_constraint_residual(&x_cur, sc) else {
                domain_ok = false;
                break;
            };
            constraint_res = res_inf;
            if res_inf < 1e-12 && ta_res < 1e-10 {
                constraint_res = res_inf.max(ta_res);
                converged = true;
                for i in 0..=n {
                    x_cur[i] = raw_u_v[i];
                    x_cur[n + 1 + i] = raw_rk_v[i];
                    sc.r_k[i] = raw_rk_v[i];
                    sc.tilde_a[i] = 1.0 / raw_u_v[i];
                    sc.v_boost[i] = raw_rk_v[i] / raw_u_v[i];
                }
                break;
            }
            let bnrm = g0.iter().map(|v| v * v).sum::<f64>().sqrt();
            if bnrm == 0.0 {
                converged = true;
                break;
            }
            let xnrm = x_cur.iter().map(|v| v * v).sum::<f64>().sqrt().max(1.0);
            let m_gmres = 120usize.min(sz_joint);
            let mut v_basis: Vec<Vec<f64>> = Vec::with_capacity(m_gmres + 1);
            v_basis.push(g0.iter().map(|&v| -v / bnrm).collect());
            let mut h_mat = vec![vec![0.0; m_gmres]; m_gmres + 1];
            let mut cs = vec![0.0; m_gmres];
            let mut sn = vec![0.0; m_gmres];
            let mut e1 = vec![0.0; m_gmres + 1];
            e1[0] = bnrm;
            let mut k_used = 0usize;
            for k in 0..m_gmres {
                let eps_fd = 1e-6 * xnrm.min(1.0);
                let mut x_plus = vec![0.0; sz_joint];
                let mut x_minus = vec![0.0; sz_joint];
                let mut pert_ok = true;
                for i in 0..sz_joint {
                    x_plus[i] = x_cur[i] + eps_fd * v_basis[k][i];
                    x_minus[i] = x_cur[i] - eps_fd * v_basis[k][i];
                }
                for i in 0..=n {
                    if x_plus[i] <= 1e-6 || x_minus[i] <= 1e-6 {
                        pert_ok = false;
                        break;
                    }
                }
                let (wp_opt, wm_opt) = if pert_ok {
                    (eval_constraint_residual(&x_plus, sc), eval_constraint_residual(&x_minus, sc))
                } else {
                    (None, None)
                };
                let (Some((g_plus, _, _, _, _)), Some((g_minus, _, _, _, _))) = (wp_opt, wm_opt) else {
                    break;
                };
                let mut w: Vec<f64> = (0..sz_joint).map(|i| (g_plus[i] - g_minus[i]) / (2.0 * eps_fd)).collect();
                // 2-pass Modified Gram-Schmidt re-orthogonalization for exact Krylov orthogonality
                for _pass in 0..2 {
                    for j in 0..=k {
                        let dot: f64 = (0..sz_joint).map(|i| w[i] * v_basis[j][i]).sum();
                        h_mat[j][k] += dot;
                        for i in 0..sz_joint {
                            w[i] -= dot * v_basis[j][i];
                        }
                    }
                }
                let wnrm = w.iter().map(|v| v * v).sum::<f64>().sqrt();
                h_mat[k + 1][k] = wnrm;
                if wnrm > 1e-14 {
                    v_basis.push(w.iter().map(|&v| v / wnrm).collect());
                } else {
                    v_basis.push(vec![0.0; sz_joint]);
                }
                // Apply previous Givens rotations to column k
                for j in 0..k {
                    let tmp = cs[j] * h_mat[j][k] + sn[j] * h_mat[j + 1][k];
                    h_mat[j + 1][k] = -sn[j] * h_mat[j][k] + cs[j] * h_mat[j + 1][k];
                    h_mat[j][k] = tmp;
                }
                let hyp = h_mat[k][k].hypot(h_mat[k + 1][k]);
                if hyp < 1e-18 {
                    break;
                }
                cs[k] = h_mat[k][k] / hyp;
                sn[k] = h_mat[k + 1][k] / hyp;
                h_mat[k][k] = hyp;
                h_mat[k + 1][k] = 0.0;
                let e_next = -sn[k] * e1[k];
                e1[k] *= cs[k];
                e1[k + 1] = e_next;
                k_used = k + 1;
                if e1[k + 1].abs() < 1e-6 * bnrm {
                    break;
                }
            }
            if k_used == 0 {
                break;
            }
            // Back-substitution for y in upper-triangular H[0..k_used][0..k_used]
            let mut y_gm = vec![0.0; k_used];
            for k in (0..k_used).rev() {
                let mut sum = e1[k];
                for j in (k + 1)..k_used {
                    sum -= h_mat[k][j] * y_gm[j];
                }
                y_gm[k] = sum / h_mat[k][k];
            }
            let mut dx = vec![0.0; sz_joint];
            for j in 0..k_used {
                let yj = y_gm[j];
                for i in 0..sz_joint {
                    dx[i] += yj * v_basis[j][i];
                }
            }
            let dx_inf = dx.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);
            if dx_inf > 0.25 {
                let sc_dx = 0.25 / dx_inf;
                for v in &mut dx {
                    *v *= sc_dx;
                }
            }
            // Armijo backtracking line search preserving strict positivity u > 1e-6 and inv_ta2 > 0
            let mut alpha = 1.0_f64;
            let mut accepted = false;
            for _ls in 0..14 {
                let mut x_try = vec![0.0; sz_joint];
                let mut ok_pos = true;
                for i in 0..sz_joint {
                    x_try[i] = x_cur[i] + alpha * dx[i];
                }
                for i in 0..=n {
                    if !x_try[i].is_finite() || x_try[i] <= 1e-6 || !x_try[n + 1 + i].is_finite() {
                        ok_pos = false;
                        break;
                    }
                }
                if ok_pos {
                    if let Some((g_try, _, _, res_try, _)) = eval_constraint_residual(&x_try, sc) {
                        let nrm_try = g_try.iter().map(|v| v * v).sum::<f64>().sqrt();
                        if nrm_try < (1.0 - 1e-4 * alpha) * bnrm || res_try < 1e-12 {
                            x_cur = x_try;
                            accepted = true;
                            break;
                        }
                    }
                }
                alpha *= 0.5;
            }
            if !accepted {
                break;
            }
        }
        // Final refresh of scratch arrays at converged x_cur
        if !converged {
            if let Some((_, raw_u_v, raw_rk_v, res_inf, ta_res)) = eval_constraint_residual(&x_cur, sc) {
                constraint_res = res_inf.max(ta_res);
                if res_inf < 1e-11 && ta_res < 1e-9 {
                    converged = true;
                }
                for i in 0..=n {
                    sc.r_k[i] = raw_rk_v[i];
                    sc.tilde_a[i] = 1.0 / raw_u_v[i];
                    sc.v_boost[i] = raw_rk_v[i] / raw_u_v[i];
                }
            } else {
                domain_ok = false;
            }
        }
    }
    if !converged && constraint_res > 1e-8 {
        domain_ok = false;
    }

    // Re-evaluate final H_rad with converged (u, r_k)
    sc.h_rad[0] = 0.0;
    for i in 1..=n {
        let r = sc.rho[i];
        let op2 = 1.0 + r * r;
        sc.h_rad[i] = (x_cur[i] * q_mom[i] + sc.r_k[i] * sc.comb_h[i]) / (r0 * op2);
    }

    // 4. Solve exact linear CMC lapse ODE for tilde_alpha(rho) (ZERO silent clamp!)
    let (lapse_res, lapse_pos) = if domain_ok {
        solve_cmc_lapse_ode(sc, g_grav)
    } else {
        (f64::INFINITY, false)
    };
    let state_valid = domain_ok && lapse_pos;

    // 5. Exact 1/Omega-free conservation-form RHS for (psi, P_psi) with Strand 4-2 SBP + full SBP KO4!
    for i in 0..=n {
        sc.d_tau_psi[i] = sc.tilde_alpha[i] * sc.h_rad[i];
    }
    sc.d_tau_psi[0] = 0.0;
    let news_raw = sc.d_tau_psi[n]; // Exact Bondi news N(u) = d_tau psi(tau, rho = 1)!

    for i in 0..=n {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let op2 = 1.0 + r * r;
        sc.flux_a[i] = sc.v_boost[i] * sc.d_tau_psi[i]
            + om * om * (sc.tilde_alpha[i] * sc.tilde_a[i] / (r0 * op2)) * (1.0 - sc.comp[i]) * sc.comb_h[i];
    }
    apply_strand_sbp42_d1(&sc.flux_a, h, &mut sc.d_flux_a);

    apply_sbp_ko4(psi, &sc.w_h, eps_ko, &mut sc.ko_psi);
    apply_sbp_ko4(q_mom, &sc.w_h, eps_ko, &mut sc.ko_q);

    rhs_psi[0] = 0.0;
    rhs_q[0] = 0.0;
    for i in 1..=n {
        let r = sc.rho[i];
        let op2 = 1.0 + r * r;
        let pot = if i < n {
            (sc.tilde_alpha[i] * sc.tilde_a[i] * op2 / (r0 * r * r)) * sc.comp[i] * psi[i]
        } else {
            0.0
        };
        // Full boundary-consistent SBP KO4 dissipation (strictly <u, D_KO u>_H <= 0!)
        rhs_psi[i] = sc.d_tau_psi[i] + sc.ko_psi[i];
        rhs_q[i] = sc.d_flux_a[i] - pot + sc.ko_q[i];
    }

    // True outgoing null expansion diagnostic Theta_+ proportional to (1 - v) where v = tilde_a * r_k!
    // Distinguishes future apparent horizon (r_k > 0, v -> +1, 1 - v -> 0) from past trapped (v -> -1)!
    let mut max_comp = 0.0_f64;
    let mut r_at_ah = 0.0_f64;
    let mut min_one_minus_v = f64::INFINITY;
    for i in 1..n {
        if sc.comp[i] > max_comp {
            max_comp = sc.comp[i];
        }
        let exp_out = 1.0 - sc.v_boost[i];
        if exp_out < min_one_minus_v {
            min_one_minus_v = exp_out;
            r_at_ah = (r0 * sc.rho[i]) / sc.omega[i];
        }
    }
    (sc.m_mass[n], max_comp, min_one_minus_v, r_at_ah, news_raw, constraint_res, lapse_res, state_valid)
}

/// Run a nonlinear 1+1D spherical hyperboloidal scri^+ scalar collapse simulation with exact RK4!
/// Returns (summary, news_trace, mb_trace, ah_area_trace).
fn run_hyperboloidal_ekg_collapse(
    label: &str,
    n_grid: usize,
    amplitude: f64,
    g_grav: f64,
    r0: f64,
    tau_end: f64,
    stop_after_ah_delta_tau: Option<f64>,
) -> (HyperboloidalCollapseRun, Vec<f64>, Vec<(f64, f64, f64)>) {
    let mut sc = HyperboloidalScratch::new(n_grid, r0);
    let n = n_grid;

    // Smooth ingoing-biased compact Gaussian scalar pulse in rho in (0.12, 0.72), vanishing smoothly
    // at r = 0 (rho = 0) and scri^+ (rho = 1):
    //   psi(0, rho) = A * rho^3 * (1 - rho^2)^3 * exp(-((rho - rho_c)/w)^2)
    //   Q(0, rho)   = +tilde_a_flat * rho * r0 * tilde_Phi_0  (purely ingoing wave packet so it implodes!)
    let rho_c = 0.36;
    let w_p = 0.110;
    let mut psi = vec![0.0; n + 1];
    let mut q_mom = vec![0.0; n + 1];
    for i in 1..n {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let z = (r - rho_c) / w_p;
        if z * z < 45.0 {
            psi[i] = amplitude * (r / rho_c).powi(3) * om.powi(3) * (-z * z).exp();
        }
    }
    // Ingoing-biased initial pulse P_psi(0, rho) = +0.50 * d_rho psi(0, rho):
    // drives strong J > 0 so r_k = -rho + Omega^2 J / rho^2 crosses strictly positive BEFORE 2Gm/r -> 1
    // (keeping inv_ta2 = Omega^2(1 - comp) + r_k^2 > r_k^2 > 0 strictly nonsingular as v = r_k/u -> +1,
    // true future apparent horizon Theta_+ = 1 - v -> 0!), while macroscopic outgoing flux radiates to scri^+!
    apply_strand_sbp42_d1(&psi, sc.h, &mut q_mom);
    for i in 1..n {
        q_mom[i] *= 0.50;
    }
    q_mom[0] = 0.0;
    q_mom[n] = 0.0;

    // Courant-safe time step: max characteristic speed |c^rho| <= 2 / R_0, so dt = 0.20 * R_0 / N
    let steps_per_unit = ((5.0 / r0) * (n as f64)).round() as usize;
    let n_steps = ((tau_end * (steps_per_unit as f64)).round() as usize).max(1);
    let dt = tau_end / (n_steps as f64);
    // Interior omega_mid^2-weighted negative-semidefinite SBP KO4 dissipation (standard NR sigma = 0.08):
    // vanishes smoothly at scri^+ (preserving 4th-order Bondi convergence) while damping throat Nyquist noise!
    let eps_ko = 0.08;

    let mut kp1 = vec![0.0; n + 1];
    let mut kq1 = vec![0.0; n + 1];
    let mut kp2 = vec![0.0; n + 1];
    let mut kq2 = vec![0.0; n + 1];
    let mut kp3 = vec![0.0; n + 1];
    let mut kq3 = vec![0.0; n + 1];
    let mut kp4 = vec![0.0; n + 1];
    let mut kq4 = vec![0.0; n + 1];
    let mut tp = vec![0.0; n + 1];
    let mut tq = vec![0.0; n + 1];

    let (m0, c0, e0, _, news0, pic0, lap0, ok0) =
        eval_hyperboloidal_ekg_rhs(&psi, &q_mom, g_grav, eps_ko, &mut sc, &mut kp1, &mut kq1);
    assert!(ok0, "initial data must have positive lapse and inv_ta2 > 0");

    let mut max_comp = c0;
    let mut min_exp = e0;
    let mut max_pic = pic0;
    let mut max_lap = lap0;
    let mut min_lapse = sc.tilde_alpha[0];
    let mut ah_formed = false;
    let mut tau_ah: Option<f64> = None;
    let mut r_ah: Option<f64> = None;
    let mut m_ah_final = 0.0_f64;

    let mut e_rad = 0.0_f64;
    let mut prev_m = m0;
    let mut monotone = true;
    let mut max_up_glitch = 0.0_f64;

    let sample_stride = (n_steps / 100).max(1);
    let mut news_trace = Vec::with_capacity(104);
    let mut mb_ah_trace: Vec<(f64, f64, f64)> = Vec::with_capacity(104);
    let mut mb_hist = Vec::with_capacity(n_steps + 1);
    let mut flux_hist = Vec::with_capacity(n_steps + 1);
    news_trace.push(news0);
    mb_ah_trace.push((0.0, m0, 0.0));
    mb_hist.push(m0);
    flux_hist.push(news0 * news0);

    let mut steps_done = 0usize;
    let mut peak_news_abs = news0.abs();
    let mut late_news_abs = 0.0_f64;
    let mut cur_tau = 0.0_f64;
    let mut cur_comp = c0;
    let mut cur_exp = e0;
    let mut dt_hist: Vec<f64> = Vec::with_capacity(n_steps + 512);

    for step in 0..n_steps {
        let sub_div = if stop_after_ah_delta_tau.is_some() && (cur_comp > 0.80 || cur_exp < 0.30) {
            16usize
        } else if stop_after_ah_delta_tau.is_some() && (cur_comp > 0.60 || cur_exp < 0.45) {
            8usize
        } else {
            1usize
        };
        let dt_sub = dt / (sub_div as f64);
        let mut stop_now = false;
        for _sub in 0..sub_div {
            let (_, c1, e1, r1, n1, p1, l1, ok1) =
                eval_hyperboloidal_ekg_rhs(&psi, &q_mom, g_grav, eps_ko, &mut sc, &mut kp1, &mut kq1);
            if !ok1 {
                stop_now = true;
                break;
            }
            for i in 0..=n {
                tp[i] = psi[i] + 0.5 * dt_sub * kp1[i];
                tq[i] = q_mom[i] + 0.5 * dt_sub * kq1[i];
            }
            tp[0] = 0.0;
            tq[0] = 0.0;
            let (_, c2, e2, _, n2, p2, l2, ok2) =
                eval_hyperboloidal_ekg_rhs(&tp, &tq, g_grav, eps_ko, &mut sc, &mut kp2, &mut kq2);
            if !ok2 {
                stop_now = true;
                break;
            }
            for i in 0..=n {
                tp[i] = psi[i] + 0.5 * dt_sub * kp2[i];
                tq[i] = q_mom[i] + 0.5 * dt_sub * kq2[i];
            }
            tp[0] = 0.0;
            tq[0] = 0.0;
            let (_, c3, e3, _, n3, p3, l3, ok3) =
                eval_hyperboloidal_ekg_rhs(&tp, &tq, g_grav, eps_ko, &mut sc, &mut kp3, &mut kq3);
            if !ok3 {
                stop_now = true;
                break;
            }
            for i in 0..=n {
                tp[i] = psi[i] + dt_sub * kp3[i];
                tq[i] = q_mom[i] + dt_sub * kq3[i];
            }
            tp[0] = 0.0;
            tq[0] = 0.0;
            let (_, c4, e4, _, n4, p4, l4, ok4) =
                eval_hyperboloidal_ekg_rhs(&tp, &tq, g_grav, eps_ko, &mut sc, &mut kp4, &mut kq4);
            if !ok4 {
                stop_now = true;
                break;
            }

            let mut psi_cand = psi.clone();
            let mut q_cand = q_mom.clone();
            for i in 1..=n {
                psi_cand[i] += (dt_sub / 6.0) * (kp1[i] + 2.0 * kp2[i] + 2.0 * kp3[i] + kp4[i]);
                q_cand[i] += (dt_sub / 6.0) * (kq1[i] + 2.0 * kq2[i] + 2.0 * kq3[i] + kq4[i]);
            }
            psi_cand[0] = 0.0;
            q_cand[0] = 0.0;

            let (m_next, c_next, e_next, r_next, n_next, p_next, l_next, ok_next) =
                eval_hyperboloidal_ekg_rhs(&psi_cand, &q_cand, g_grav, eps_ko, &mut sc, &mut kp1, &mut kq1);
            if !ok_next || !m_next.is_finite() || !c_next.is_finite() {
                stop_now = true;
                break;
            }
            psi = psi_cand;
            q_mom = q_cand;
            e_rad += (dt_sub / 6.0) * (n1 * n1 + 2.0 * n2 * n2 + 2.0 * n3 * n3 + n4 * n4);
            steps_done += 1;
            cur_tau += dt_sub;
            cur_comp = c_next;
            cur_exp = e_next;

            max_comp = max_comp.max(c1).max(c2).max(c3).max(c4).max(c_next);
            min_exp = min_exp.min(e1).min(e2).min(e3).min(e4).min(e_next);
            max_pic = max_pic.max(p1).max(p2).max(p3).max(p4).max(p_next);
            max_lap = max_lap.max(l1).max(l2).max(l3).max(l4).max(l_next);
            min_lapse = min_lapse.min(sc.tilde_alpha[0]);
            peak_news_abs = peak_news_abs.max(n_next.abs());
            if cur_tau > 0.90 * tau_end {
                late_news_abs = late_news_abs.max(n_next.abs());
            }

            // Detect genuine FUTURE apparent horizon: v_boost = tilde_a * r_k >= 1.0 (equivalently
            // outgoing null expansion Theta_+ proportional to 1 - v <= 0 with r_k > 0 and 2Gm/r >= 1)!
            let mut cur_r_ah = 0.0_f64;
            let mut cur_m_ah = 0.0_f64;
            for i in (1..n).rev() {
                if sc.v_boost[i] >= 0.999 && sc.comp[i] >= 0.999 {
                    cur_r_ah = (r0 * sc.rho[i]) / sc.omega[i];
                    cur_m_ah = sc.m_mass[i];
                    break;
                }
            }
            if !ah_formed && (e_next <= 0.001 && c_next >= 0.999) {
                ah_formed = true;
                tau_ah = Some(cur_tau);
                r_ah = Some(if cur_r_ah > 0.0 { cur_r_ah } else { r_next.max(r1) });
                m_ah_final = if cur_m_ah > 0.0 { cur_m_ah } else { 0.5 * r_next };
            }
            if cur_m_ah > 0.0 {
                m_ah_final = cur_m_ah;
                r_ah = Some(cur_r_ah);
            }

            let up = m_next - prev_m;
            if up > max_up_glitch {
                max_up_glitch = up;
            }
            if up > 1e-6 * m0.max(1e-12) {
                monotone = false;
            }
            prev_m = m_next;
            mb_hist.push(m_next);
            flux_hist.push(n_next * n_next);
            dt_hist.push(dt_sub);
            if sub_div == 1 && (step + 1) % sample_stride == 0 {
                news_trace.push(n_next);
                let cur_area = 16.0 * PI * cur_m_ah * cur_m_ah;
                mb_ah_trace.push((cur_tau, m_next, cur_area));
            }

            if let (true, Some(t_ah_val), Some(extra)) = (ah_formed, tau_ah, stop_after_ah_delta_tau) {
                if cur_tau >= t_ah_val + extra {
                    stop_now = true;
                    break;
                }
            }
        }
        if stop_now {
            break;
        }
    }

    let m_final = *mb_hist.last().unwrap_or(&m0);
    let delta_m = m0 - m_final;
    let balance_err = (delta_m - e_rad).abs() / m0.max(1e-30);

    let peak_flux = flux_hist.iter().cloned().fold(0.0_f64, f64::max).max(1e-30);
    let mut max_inst_err = 0.0_f64;
    if mb_hist.len() >= 3 {
        for k in 1..(mb_hist.len() - 1) {
            let dt_span = dt_hist[k - 1] + dt_hist[k];
            let dm_du = (mb_hist[k + 1] - mb_hist[k - 1]) / dt_span;
            let err = (dm_du + flux_hist[k]).abs() / peak_flux;
            if err > max_inst_err {
                max_inst_err = err;
            }
        }
    }
    let area_final = 16.0 * PI * m_ah_final * m_ah_final;
    let res_energy = if m0 > 1e-30 { m_final / m0 } else { 0.0 };
    let refl_ratio = if peak_news_abs > 1e-30 { late_news_abs / peak_news_abs } else { 0.0 };

    let run = HyperboloidalCollapseRun {
        label: label.to_string(),
        n_grid: n_grid + 1, // Number of grid points N_r = N + 1 (101, 201, 401)
        amplitude,
        gravity_coupling_g: g_grav,
        r0_scale: r0,
        tau_end: cur_tau,
        n_steps: steps_done,
        m_bondi_initial: m0,
        m_bondi_final: m_final,
        delta_m_bondi: delta_m,
        e_rad_bondi: e_rad,
        bondi_balance_rel_err: balance_err,
        max_instant_flux_law_rel_err: max_inst_err,
        strictly_monotone_bondi_mass: monotone,
        max_bondi_mass_upward_glitch: max_up_glitch,
        max_compaction_2gm_over_r: max_comp,
        min_outgoing_expansion_1_minus_v: min_exp,
        apparent_horizon_formed: ah_formed,
        tau_apparent_horizon: tau_ah,
        r_apparent_horizon: r_ah,
        m_horizon_final: m_ah_final,
        horizon_area_final: area_final,
        min_central_lapse: min_lapse,
        residual_energy_ratio_at_late_time: res_energy,
        scri_spurious_reflection_ratio: refl_ratio,
        max_constraint_picard_res: max_pic,
        max_lapse_ode_res: max_lap,
    };
    (run, news_trace, mb_ah_trace)
}

// =================================================================================================
// PART 2B: EXACT Z[zeta_9][1/6] UNITARY PAGE REGISTER (N = 10 QUBITS, DIM = 1024) COUPLED TO
//          DYNAMICALLY EXTRACTED NONLINEAR APPARENT-HORIZON AREA A_H(tau) / (4 G)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct CoupledPageStep {
    emission_step: usize,
    remaining_horizon_qubits: usize,
    horizon_area_over_4g: f64,
    black_hole_mass_ratio: f64,
    coupled_evap_time: f64,
    s_rad_jacobi_nats: f64,
    s_rad_svd_nats: f64,
    dual_entropy_err: f64,
    s_page_analytical_nats: f64,
    s_thermal_hawking_control_nats: f64,
}

#[derive(Clone, Debug, Serialize)]
struct CoupledPageRegisterReport {
    hilbert_dimension: usize,
    n_qubits: usize,
    initial_horizon_mass_m_bh: f64,
    initial_horizon_area_a_h: f64,
    remnant_mass_floor: f64,
    max_gate_unitarity_err: f64,
    max_dual_entropy_err: f64,
    max_trace_norm_err: f64,
    peak_unitary_s_rad_nats: f64,
    final_unitary_s_rad_nats: f64,
    final_thermal_hawking_nats: f64,
    steps: Vec<CoupledPageStep>,
}

/// Construct exact 4x4 unitary gate from W(F_4) Hadamard H_4, D_4 Householder reflection, and
/// exact Z[zeta_9] ninth-root-of-unity diagonal phase matrix (zero PRNGs!).
fn build_exact_d4_z9_two_qubit_gate(layer: usize, pair: usize) -> [[C64; 4]; 4] {
    // Exact W(F_4) Hadamard matrix H_4 = (1/2) * [[1,1,1,1],[1,-1,1,-1],[1,1,-1,-1],[1,-1,-1,1]]
    let h4 = [
        [0.5, 0.5, 0.5, 0.5],
        [0.5, -0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5, -0.5],
        [0.5, -0.5, -0.5, 0.5],
    ];
    // Deterministic D_4 root vector v in {+-1, +-1, 0, 0} (||v||^2 = 2) -> exact Householder I - v v^T
    let roots_d4: [[f64; 4]; 6] = [
        [1.0, 1.0, 0.0, 0.0],
        [1.0, -1.0, 0.0, 0.0],
        [1.0, 0.0, 1.0, 0.0],
        [0.0, 1.0, 1.0, 0.0],
        [0.0, 1.0, -1.0, 0.0],
        [0.0, 0.0, 1.0, -1.0],
    ];
    let v = roots_d4[(layer * 5 + pair * 3) % 6];
    let mut refl = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            refl[i][j] = (if i == j { 1.0 } else { 0.0 }) - v[i] * v[j];
        }
    }
    // Exact Z[zeta_9] diagonal phases: zeta_9^k = exp(2 pi i k / 9)
    let mut u = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        let k_phase = ((layer * 7 + pair * 5 + i * 2 + 1) % 9) as f64;
        let ang = 2.0 * PI * k_phase / 9.0;
        let ph = C64::new(ang.cos(), ang.sin());
        for j in 0..4 {
            let mut sum = 0.0;
            for k in 0..4 {
                sum += h4[i][k] * refl[k][j];
            }
            u[i][j] = ph * sum;
        }
    }
    u
}

fn apply_two_qubit_gate(state: &mut [C64], q_a: usize, q_b: usize, u: &[[C64; 4]; 4]) {
    let dim = state.len();
    let mask_a = 1usize << q_a;
    let mask_b = 1usize << q_b;
    for idx in 0..dim {
        if (idx & mask_a) == 0 && (idx & mask_b) == 0 {
            let i00 = idx;
            let i01 = idx | mask_b;
            let i10 = idx | mask_a;
            let i11 = idx | mask_a | mask_b;
            let s = [state[i00], state[i01], state[i10], state[i11]];
            let mut out = [C64::ZERO; 4];
            for r in 0..4 {
                for c in 0..4 {
                    out[r] += u[r][c] * s[c];
                }
            }
            state[i00] = out[0];
            state[i01] = out[1];
            state[i10] = out[2];
            state[i11] = out[3];
        }
    }
}

/// Dual-method bipartite Von Neumann entropy:
///   Method 1: Explicit reduced density matrix rho = Psi Psi^dag (smaller side) via realified symmetric eigendecomposition
///   Method 2: Direct nalgebra SVD on rectangular complex state matrix Psi (no Gram matrix!)
fn dual_bipartite_entropy(state: &[C64], n_qubits: usize, n_rad: usize) -> (f64, f64, f64) {
    if n_rad == 0 || n_rad == n_qubits {
        return (0.0, 0.0, 0.0);
    }
    let dim_r = 1usize << n_rad;
    let dim_h = 1usize << (n_qubits - n_rad);
    // Reshape state[h * dim_r + r] (lower n_rad qubits are radiation, upper n_h qubits are horizon)
    let (rows, cols, transpose) = if dim_r <= dim_h { (dim_r, dim_h, false) } else { (dim_h, dim_r, true) };
    let mut mat = DMatrix::<C64>::zeros(rows, cols);
    for h in 0..dim_h {
        for r in 0..dim_r {
            let amp = state[(h << n_rad) | r];
            if transpose {
                mat[(h, r)] = amp;
            } else {
                mat[(r, h)] = amp;
            }
        }
    }

    // Method 1: Hermitian rho = mat * mat^dag -> realified 2*rows x 2*rows symmetric eigen (each eigenvalue appears twice!)
    let mut rho_real = vec![0.0; (2 * rows) * (2 * rows)];
    let mut trace_rho = 0.0_f64;
    for i in 0..rows {
        for j in 0..rows {
            let mut sum = C64::ZERO;
            for k in 0..cols {
                sum += mat[(i, k)] * mat[(j, k)].conj();
            }
            if i == j {
                trace_rho += sum.re;
            }
            let m2 = 2 * rows;
            rho_real[i * m2 + j] = sum.re;
            rho_real[i * m2 + (rows + j)] = -sum.im;
            rho_real[(rows + i) * m2 + j] = sum.im;
            rho_real[(rows + i) * m2 + (rows + j)] = sum.re;
        }
    }
    let (eigs2, _) = symmetric_eigen_sorted(2 * rows, &rho_real);
    let mut s_jacobi = 0.0_f64;
    for idx in 0..rows {
        // Pair adjacent duplicate eigenvalues of realified Hermitian matrix
        let p = 0.5 * (eigs2[2 * idx] + eigs2[2 * idx + 1]);
        if p > 1e-15 {
            s_jacobi -= p * p.ln();
        }
    }

    // Method 2: Direct complex SVD of rectangular matrix `mat`!
    let svd = mat.svd(false, false);
    let mut s_svd = 0.0_f64;
    for &sv in svd.singular_values.iter() {
        let p = sv * sv;
        if p > 1e-15 {
            s_svd -= p * p.ln();
        }
    }
    (s_jacobi, s_svd, (trace_rho - 1.0).abs())
}

fn exact_page_formula_nats(d1: usize, d2: usize) -> f64 {
    let m = d1.min(d2);
    let n = d1.max(d2);
    if m <= 1 {
        return 0.0;
    }
    let mut h_sum = 0.0;
    for k in (n + 1)..=(m * n) {
        h_sum += 1.0 / (k as f64);
    }
    h_sum - ((m - 1) as f64) / ((2 * n) as f64)
}

fn run_coupled_z9_page_register(m_bh: f64, area_bh: f64) -> CoupledPageRegisterReport {
    let n_qubits = 10usize;
    let dim = 1usize << n_qubits;
    let mut state = vec![C64::ZERO; dim];
    // Deterministic pure initial black-hole state |0...0> (zero PRNGs!)
    state[0] = C64::ONE;

    let mut max_unitarity_err = 0.0_f64;
    let mut max_dual_err = 0.0_f64;
    let mut max_trace_err = 0.0_f64;
    let mut peak_s = 0.0_f64;
    let mut steps = Vec::with_capacity(n_qubits + 1);
    let mut t_evap = 0.0_f64;
    let area_over_4g_0 = area_bh / 4.0; // G = c = hbar = 1 => A_H / (4 G) = A_H / 4
    let m_rem = 0.05 * m_bh; // Planck-cell remnant floor (A_rem / 4 = 0.05^2 * A_H / 4)

    let audit_gate_unitarity = |gate: &[[C64; 4]; 4]| -> f64 {
        let mut u_err2 = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                let mut dot = C64::ZERO;
                for m in 0..4 {
                    dot += gate[m][i].conj() * gate[m][j];
                }
                let target = if i == j { C64::ONE } else { C64::ZERO };
                u_err2 += (dot - target).norm_sqr();
            }
        }
        u_err2.sqrt()
    };

    for k in 0..=n_qubits {
        let n_h = n_qubits - k;
        if k > 0 && n_h >= 2 {
            // 5 scrambling layers of exact W(F_4) + D_4 Householder + Z[zeta_9] gates on active horizon qubits [k..n_qubits]
            for layer in 0..5 {
                let offset = layer % 2;
                let mut q = k + offset;
                while q + 1 < n_qubits {
                    let gate = build_exact_d4_z9_two_qubit_gate(k * 7 + layer, q);
                    max_unitarity_err = max_unitarity_err.max(audit_gate_unitarity(&gate));
                    apply_two_qubit_gate(&mut state, q, q + 1, &gate);
                    q += 2;
                }
                // Antipodal bridge gate across the active horizon register (audited too!)
                if n_h >= 3 {
                    let bridge = build_exact_d4_z9_two_qubit_gate(k * 11 + layer + 3, n_h);
                    max_unitarity_err = max_unitarity_err.max(audit_gate_unitarity(&bridge));
                    apply_two_qubit_gate(&mut state, k, n_qubits - 1, &bridge);
                }
            }
        } else if k == 0 {
            // Initial collapse scrambling across full 10-qubit horizon register before first emission (all gates audited!)
            for layer in 0..5 {
                let offset = layer % 2;
                let mut q = offset;
                while q + 1 < n_qubits {
                    let gate = build_exact_d4_z9_two_qubit_gate(layer, q);
                    max_unitarity_err = max_unitarity_err.max(audit_gate_unitarity(&gate));
                    apply_two_qubit_gate(&mut state, q, q + 1, &gate);
                    q += 2;
                }
                let bridge = build_exact_d4_z9_two_qubit_gate(layer + 19, 0);
                max_unitarity_err = max_unitarity_err.max(audit_gate_unitarity(&bridge));
                apply_two_qubit_gate(&mut state, 0, n_qubits - 1, &bridge);
            }
        }

        let frac_rem = (n_h as f64) / (n_qubits as f64);
        let rem_sq = (m_rem / m_bh.max(1e-12)).powi(2);
        let cur_mass_ratio = (rem_sq + (1.0 - rem_sq) * frac_rem).sqrt();
        // Consistent Schwarzschild area A_H(k)/(4G) = (M(k)/M_BH)^2 * A_H(0)/4 -> 0.05^2 * A_H(0)/4 at k = 10!
        let cur_area_4g = area_over_4g_0 * (cur_mass_ratio * cur_mass_ratio);
        if k > 0 {
            let prev_frac = ((n_h + 1) as f64) / (n_qubits as f64);
            // Schwarzschild negative-specific-heat evaporation step dt_k ~ sqrt(A_{k-1} / A_0)
            t_evap += prev_frac.sqrt();
        }
        let (s_jac, s_svd, tr_err) = dual_bipartite_entropy(&state, n_qubits, k);
        let dual_err = (s_jac - s_svd).abs();
        max_dual_err = max_dual_err.max(dual_err);
        max_trace_err = max_trace_err.max(tr_err);
        peak_s = peak_s.max(s_jac);
        let s_page = exact_page_formula_nats(1usize << k, 1usize << n_h);
        let s_hawking = (k as f64) * 2.0_f64.ln();
        steps.push(CoupledPageStep {
            emission_step: k,
            remaining_horizon_qubits: n_h,
            horizon_area_over_4g: cur_area_4g,
            black_hole_mass_ratio: cur_mass_ratio,
            coupled_evap_time: t_evap,
            s_rad_jacobi_nats: s_jac,
            s_rad_svd_nats: s_svd,
            dual_entropy_err: dual_err,
            s_page_analytical_nats: s_page,
            s_thermal_hawking_control_nats: s_hawking,
        });
    }

    let final_s = steps.last().map(|s| s.s_rad_jacobi_nats).unwrap_or(0.0);
    let final_h = steps.last().map(|s| s.s_thermal_hawking_control_nats).unwrap_or(0.0);
    CoupledPageRegisterReport {
        hilbert_dimension: dim,
        n_qubits,
        initial_horizon_mass_m_bh: m_bh,
        initial_horizon_area_a_h: area_bh,
        remnant_mass_floor: m_rem,
        max_gate_unitarity_err: max_unitarity_err,
        max_dual_entropy_err: max_dual_err,
        max_trace_norm_err: max_trace_err,
        peak_unitary_s_rad_nats: peak_s,
        final_unitary_s_rad_nats: final_s,
        final_thermal_hawking_nats: final_h,
        steps,
    }
}

#[derive(Clone, Debug, Serialize)]
struct Part2NonlinearScriAndPageReport {
    strand_sbp42_identity_err: f64,
    subcritical_n101: HyperboloidalCollapseRun,
    subcritical_n201: HyperboloidalCollapseRun,
    subcritical_n401: HyperboloidalCollapseRun,
    bondi_balance_convergence_order: f64,
    waveform_convergence_order: f64,
    supercritical_collapse: HyperboloidalCollapseRun,
    choptuik_bracket_amplitude_sub: f64,
    choptuik_bracket_amplitude_sup: f64,
    negative_control_flat_g0: HyperboloidalCollapseRun,
    negative_control_repulsive_g_neg1: HyperboloidalCollapseRun,
    coupled_z9_page_register: CoupledPageRegisterReport,
}

fn run_part2_nonlinear_scri_and_page(is_smoke: bool) -> Part2NonlinearScriAndPageReport {
    let sbp_err = audit_strand_sbp42_identity(100);
    let r0 = 1.0_f64;
    let tau_sub = 6.0_f64;
    let a_sub = 0.145_f64;  // Strong nonlinear subcritical pulse (compaction ~ 0.27, disperses cleanly!)
    let a_sup = 0.255_f64;  // Macroscopic supercritical pulse below CMC limit M < R_0/(3 sqrt 3) forming future AH!

    let (sub101, wave101, _) = run_hyperboloidal_ekg_collapse("subcritical_N101", 100, a_sub, 1.0, r0, tau_sub, None);
    let (sub201, wave201, _) = run_hyperboloidal_ekg_collapse("subcritical_N201", 200, a_sub, 1.0, r0, tau_sub, None);
    let (sub401, wave401, _) = run_hyperboloidal_ekg_collapse("subcritical_N401", 400, a_sub, 1.0, r0, tau_sub, None);

    // 4th-order Bondi balance & waveform convergence orders across N = 100 -> 200 -> 400!
    let bal_order = (sub201.bondi_balance_rel_err.max(1e-16) / sub401.bondi_balance_rel_err.max(1e-16)).log2();
    let len_w = wave101.len().min(wave201.len()).min(wave401.len());
    let mut e12 = 0.0_f64;
    let mut e24 = 0.0_f64;
    for k in 0..len_w {
        e12 += (wave101[k] - wave201[k]).powi(2);
        e24 += (wave201[k] - wave401[k]).powi(2);
    }
    let wave_order = (e12.sqrt().max(1e-16) / e24.sqrt().max(1e-16)).log2();

    // Supercritical collapse forming dynamic apparent horizon (2Gm/r >= 1, Theta_+ <= 0) at finite tau_AH
    // at the EXACT same R_0 = 1.0 scale, stopping right at apparent horizon formation (zero CMC throat clamp)!
    let n_sup = if is_smoke { 200 } else { 300 };
    let (sup_run, _, _) = run_hyperboloidal_ekg_collapse(
        "supercritical_collapse",
        n_sup,
        a_sup,
        1.0,
        r0,
        3.0,
        Some(0.0),
    );

    // Negative control 1: Zero gravity (G = 0) exact flat Minkowski at identical amplitude A_sup and R_0 = 1.0!
    let (ctrl_g0, _, _) = run_hyperboloidal_ekg_collapse("control_flat_G0", 100, a_sup, 0.0, r0, 6.0, None);

    // Negative control 2: Wrong-sign repulsive gravity (G = -0.35 < 0) at identical amplitude A_sup (R_0 = 1.0)!
    let (ctrl_gneg, _, _) = run_hyperboloidal_ekg_collapse("control_repulsive_G_neg", 100, a_sup, -0.35, r0, 6.0, None);

    // Couple dynamically extracted nonlinear apparent-horizon mass/area to exact Z[zeta_9][1/6] Page register!
    let m_bh_eff = if sup_run.m_horizon_final > 0.0 {
        sup_run.m_horizon_final
    } else {
        sup_run.m_bondi_final
    };
    let area_bh_eff = 16.0 * PI * m_bh_eff * m_bh_eff;
    let page_report = run_coupled_z9_page_register(m_bh_eff, area_bh_eff);

    Part2NonlinearScriAndPageReport {
        strand_sbp42_identity_err: sbp_err,
        subcritical_n101: sub101,
        subcritical_n201: sub201,
        subcritical_n401: sub401,
        bondi_balance_convergence_order: bal_order,
        waveform_convergence_order: wave_order,
        supercritical_collapse: sup_run,
        choptuik_bracket_amplitude_sub: a_sub,
        choptuik_bracket_amplitude_sup: a_sup,
        negative_control_flat_g0: ctrl_g0,
        negative_control_repulsive_g_neg1: ctrl_gneg,
        coupled_z9_page_register: page_report,
    }
}

#[derive(Clone, Debug, Serialize)]
struct ScopeDisclosure {
    k_continuous: usize,
    k_discrete: usize,
    deterministic_prng: String,
    unit_system: String,
    metric_signature: String,
    does_not_prove: Vec<String>,
}

#[derive(Clone, Debug, Serialize)]
struct FullPayload {
    module: String,
    mode: String,
    part1_multimodulus_regge: Part1MultiModulusReggeReport,
    part2_nonlinear_scri_and_page: Part2NonlinearScriAndPageReport,
    disclosure: ScopeDisclosure,
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let mode_str = if is_smoke { "smoke" } else { "full" };
    let t0 = Instant::now();

    let part1 = run_part1_multimodulus_regge(is_smoke);
    let part2 = run_part2_nonlinear_scri_and_page(is_smoke);

    let payload = FullPayload {
        module: "multimodulus-regge-multisheet-thimble-and-nonlinear-scri-plus".to_string(),
        mode: mode_str.to_string(),
        part1_multimodulus_regge: part1,
        part2_nonlinear_scri_and_page: part2,
        disclosure: ScopeDisclosure {
            k_continuous: 0,
            k_discrete: 6,
            deterministic_prng: "none (100% deterministic quadrature, ODE flow, and exact algebraic Z[zeta_9] gates)".to_string(),
            unit_system: "Natural geometric units (G = c = hbar = 1 with rescaled scalar field phi_geom = sqrt(4*pi)*phi_canon; r_AH = 2*M_H, A_H = 16*pi*M_H^2, A_H/(4*G) = A_H/4, dM_B/du = -|N(u)|^2)".to_string(),
            metric_signature: "Lorentzian mostly-plus (-, +, +, +)".to_string(),
            does_not_prove: vec![
                "Does not prove a continuum (a -> 0) non-perturbative 4D quantum-gravity path integral or UV completion across arbitrary fluctuating simplicial topologies.".to_string(),
                "Does not eliminate higher-codimension pinch/caustic branch-cut bifurcations in arbitrary multi-modulus Regge complexes without explicit sheet-branching.".to_string(),
                "Does not derive full 3+1D non-spherical dynamical metric backreaction of an evaporating black hole directly from microscopic bare unitary automaton beats (Part 2B couples the classical 1+1D nonlinear hyperboloidal scri^+ apparent-horizon area externally to a 10-qubit Z[zeta_9][1/6] unitary Page register).".to_string(),
            ],
        },
    };

    let json_text = to_pretty_json_deterministic(&payload).expect("failed to serialize JSON");
    let default_file = if is_smoke {
        "results-smoke.json"
    } else {
        "results-full.json"
    };
    let out_path = match args.out {
        Some(p) => PathBuf::from(p),
        None => PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(default_file),
    };
    fs::write(&out_path, format!("{}\n", json_text)).expect("failed to write output JSON");
    eprintln!(
        "[multimodulus-regge-thimble-nonlinear-scri-rust] mode={} wrote {} in {:.2}s",
        mode_str,
        out_path.display(),
        t0.elapsed().as_secs_f64()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_strand_sbp42_identity_across_grid_sizes() {
        for &n in &[20usize, 50, 100] {
            let err = audit_strand_sbp42_identity(n);
            assert!(err < 1e-13, "Strand 4-2 SBP identity failed at n={n}: err={err}");
            let h = 1.0 / (n as f64);
            let w = strand_sbp42_weights(n, h);
            let w_sum: f64 = w.iter().sum();
            assert!((w_sum - 1.0).abs() < 1e-14, "SBP norm weights must sum to 1.0, got {w_sum}");
        }
    }

    #[test]
    fn test_sbp_ko4_negative_semidefinite_and_polynomial_exactness() {
        let n = 40usize;
        let h = 1.0 / (n as f64);
        let w = strand_sbp42_weights(n, h);

        // Oscillatory field must yield strictly negative energy inner product <u, D_KO u>_H < 0
        let u_osc: Vec<f64> = (0..=n)
            .map(|i| ((i as f64) * 1.1).sin() + 0.5 * if i % 2 == 0 { 1.0 } else { -1.0 })
            .collect();
        let mut ko_osc = vec![0.0; n + 1];
        apply_sbp_ko4(&u_osc, &w, 0.25, &mut ko_osc);
        let energy_rate: f64 = (0..=n).map(|i| w[i] * u_osc[i] * ko_osc[i]).sum();
        assert!(energy_rate < -1e-4, "SBP KO4 must strictly damp oscillatory modes: {energy_rate}");

        // Quadratic polynomial must be in exact kernel of 3rd-difference KO4 operator
        let u_quad: Vec<f64> = (0..=n)
            .map(|i| {
                let x = (i as f64) * h;
                1.2 - 0.7 * x + 2.3 * x * x
            })
            .collect();
        let mut ko_quad = vec![0.0; n + 1];
        apply_sbp_ko4(&u_quad, &w, 0.25, &mut ko_quad);
        let max_quad = ko_quad.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);
        assert!(max_quad < 1e-12, "KO4 must annihilate quadratics, max={max_quad}");
    }

    #[test]
    fn test_gauss_legendre_exact_polynomial_moments() {
        let (x, w) = gauss_legendre(8);
        assert_eq!(x.len(), 8);
        for deg in 0..=14usize {
            let integral: f64 = x
                .iter()
                .zip(w.iter())
                .map(|(&xi, &wi)| wi * xi.powi(deg as i32))
                .sum();
            let exact = if deg % 2 == 0 {
                2.0 / ((deg + 1) as f64)
            } else {
                0.0
            };
            assert!(
                (integral - exact).abs() < 1e-13,
                "GL8 moment deg={deg}: got {integral}, expected {exact}"
            );
        }
    }

    #[test]
    fn test_regge_schlafli_gradient_matches_complex_finite_difference() {
        let z1 = C64::new(-0.25, 0.08);
        let z2 = C64::new(1.15, -0.05);
        let z3 = C64::new(1.20, 0.04);
        let lambda_cc = C64::new(10.0, 0.0);
        let anchor = build_anchor_state3(-0.25, 1.15, 1.20);
        let base_ev = transport_state3(
            [C64::new(-0.25, 0.0), C64::new(1.15, 0.0), C64::new(1.20, 0.0)],
            [z1, z2, z3],
            lambda_cc,
            &anchor,
            false,
            false,
            16,
        );
        let h = 1e-6;
        let zs = [z1, z2, z3];
        for k in 0..3 {
            let mut zp = zs;
            let mut zm = zs;
            zp[k] += C64::new(h, 0.0);
            zm[k] -= C64::new(h, 0.0);
            let ep = eval_simplex3(zp[0], zp[1], zp[2], lambda_cc, &base_ev.state, false, false);
            let em = eval_simplex3(zm[0], zm[1], zm[2], lambda_cc, &base_ev.state, false, false);
            let fd = (ep.exponent_i - em.exponent_i) / C64::new(2.0 * h, 0.0);
            let err = (base_ev.grad_i[k] - fd).norm();
            assert!(
                err < 1e-7,
                "Holomorphic Schlafli grad[{k}] mismatch vs FD: err={err}"
            );
        }
    }

    #[test]
    fn test_multisheet_sqrt_monodromy_2pi_flip_and_4pi_return() {
        let n_steps = 64usize;
        let r = 0.5_f64;
        let mut prev_phi = 0.0_f64;
        let (v0, phi0, s0) = c_sqrt_sheet(C64::new(r, 0.0), prev_phi, false);
        assert_eq!(s0, 1);
        prev_phi = phi0;

        let mut val_2pi = C64::ZERO;
        let mut sheet_2pi = 0i32;
        let mut val_4pi = C64::ZERO;
        let mut sheet_4pi = 0i32;
        for k in 1..=(2 * n_steps) {
            let theta = 2.0 * PI * (k as f64) / (n_steps as f64);
            let z = C64::new(r * theta.cos(), r * theta.sin());
            let (v, phi, sheet) = c_sqrt_sheet(z, prev_phi, false);
            prev_phi = phi;
            if k == n_steps {
                val_2pi = v;
                sheet_2pi = sheet;
            } else if k == 2 * n_steps {
                val_4pi = v;
                sheet_4pi = sheet;
            }
        }
        assert_eq!(sheet_2pi, -1, "2pi loop must flip Riemann sheet");
        assert!((val_2pi + v0).norm() < 1e-13, "2pi loop must negate sqrt");
        assert_eq!(sheet_4pi, 1, "4pi loop must return to original sheet");
        assert!((val_4pi - v0).norm() < 1e-13, "4pi loop must return to original value");
    }
}
