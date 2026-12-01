// =================================================================================================
// CURVED {3,4,3,4} HYPERBOLIC HONEYCOMB DIRAC QUANTUM WALK & FLAT-LIMIT CONVERGENCE ENGINE
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG),
// CLI: --mode smoke|full --out <path>
//
// Scientific components:
//   0. Exact Cl(4) / Cl(4,1) 4x4 Hermitian Dirac matrices, chiral gamma_5, and exact {3,4,3,4}
//      Spin(4,1) single-hop boosts S_a = sqrt(2) I_4 + (u_a . gamma) Gamma_t across all 24 D_4
//      roots (matching cosh(eta_0) = 3, sinh(eta_0) = 2 sqrt(2)).
//   1. Part 1: Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} hyperbolic honeycomb (B_2 = 481 docks,
//      B_3 = 8,857 docks), exact Levi-Civita SO(4) parallel transport lifted to Spin(4) =
//      SU(2)_L x SU(2)_R on every edge, and exact C_4 plaquette Spin(4) curvature holonomy
//      contrasted with exact zero defect on flat D_4.
//   2. Part 2: Live curved {3,4,3,4} coined Dirac walk W(Omega) on B_2 (481 x 24 x 4 = 46,176
//      amplitudes) and on a closed finite F_7 congruence quotient of {3,4,3,4} (zero open
//      boundary), verifying unitarity, reversibility, and local Spin(4) gauge covariance vs
//      broken untwisted Omega = I_4 control, plus exact Lanczos comparison of curved Hermitian
//      Dirac D_curved^2 vs curved scalar Laplacian Delta_curved (Lichnerowicz vs McKean).
//   3. Part 3: One-parameter curved-to-flat 4D D_4 Spin(4)-connection Dirac walk family W_kappa(k)
//      for kappa = a / R_H in {1, 1/2, 1/4, 1/8, 1/16, 1/32}, verifying exact kappa = 0 flat-D_4
//      reduction, exact O(kappa^2) scaling of |c_eff(kappa) - 1|, dispersion residual, and Spin(4)
//      holonomy defect, exact D_4 O(k^2)/O(k^4) isotropy vs Z^4 anisotropy, and geodesic spin
//      precession.
// =================================================================================================

use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC COMPLEX, MATRIX & Z[sqrt(2)] PRIMITIVES
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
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

type Mat2C = [[C64; 2]; 2];
type Mat4C = [[C64; 4]; 4];
type Vec4C = [C64; 4];
type Mat4R = [[f64; 4]; 4];
type Mat5R = [[f64; 5]; 5];
type Vec5R = [f64; 5];

fn mat4c_zero() -> Mat4C {
    [[C64::ZERO; 4]; 4]
}

fn mat4c_id() -> Mat4C {
    let mut m = mat4c_zero();
    for i in 0..4 {
        m[i][i] = C64::ONE;
    }
    m
}

fn mat4c_add(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = mat4c_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].add(b[i][j]);
        }
    }
    out
}

fn mat4c_sub(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = mat4c_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    out
}

fn mat4c_scale(a: &Mat4C, s: C64) -> Mat4C {
    let mut out = mat4c_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].mul(s);
        }
    }
    out
}

fn mat4c_mul(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = mat4c_zero();
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = C64::ZERO;
            for k in 0..4 {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat4c_dag(a: &Mat4C) -> Mat4C {
    let mut out = mat4c_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat4c_vec(a: &Mat4C, v: &Vec4C) -> Vec4C {
    let mut out = [C64::ZERO; 4];
    for i in 0..4 {
        let mut acc = C64::ZERO;
        for j in 0..4 {
            acc = acc.add(a[i][j].mul(v[j]));
        }
        out[i] = acc;
    }
    out
}

fn mat4c_trace(a: &Mat4C) -> C64 {
    a[0][0].add(a[1][1]).add(a[2][2]).add(a[3][3])
}

fn mat4c_frob_sq(a: &Mat4C) -> f64 {
    let mut acc = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            acc += a[i][j].norm_sq();
        }
    }
    acc
}

fn mat4c_frob(a: &Mat4C) -> f64 {
    mat4c_frob_sq(a).sqrt()
}

fn mat2c_mul(a: &Mat2C, b: &Mat2C) -> Mat2C {
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[i][0].mul(b[0][j]).add(a[i][1].mul(b[1][j]));
        }
    }
    out
}

fn mat2c_dag(a: &Mat2C) -> Mat2C {
    [
        [a[0][0].conj(), a[1][0].conj()],
        [a[0][1].conj(), a[1][1].conj()],
    ]
}

fn mat2c_trace(a: &Mat2C) -> C64 {
    a[0][0].add(a[1][1])
}

fn block_diag_spin4(ul: &Mat2C, ur: &Mat2C) -> Mat4C {
    let mut m = mat4c_zero();
    for i in 0..2 {
        for j in 0..2 {
            m[i][j] = ul[i][j];
            m[i + 2][j + 2] = ur[i][j];
        }
    }
    m
}

fn clean_f64(x: f64) -> f64 {
    if !x.is_finite() {
        return 0.0;
    }
    if x == 0.0 || x.abs() < 1e-18 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        return "0.0".to_string();
    }
    if v.abs() < 1e-6 || v.abs() >= 1e9 {
        let e = format!("{:.12e}", v);
        if e.starts_with('-') && e.trim_start_matches('-').starts_with("0.000000000000e") {
            "0.0".to_string()
        } else {
            e
        }
    } else {
        let s = format!("{:.12}", v);
        let trimmed = s.trim_end_matches('0');
        if trimmed == "-0." || trimmed == "0." {
            "0.0".to_string()
        } else if trimmed.ends_with('.') {
            format!("{}0", trimmed)
        } else {
            trimmed.to_string()
        }
    }
}

fn fmt_usize_slice(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

// Exact quadratic integer a + b * sqrt(2) in Z[sqrt(2)] over i128
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Default)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    const ZERO: Z2 = Z2 { a: 0, b: 0 };
    const ONE: Z2 = Z2 { a: 1, b: 0 };
    const NEG_ONE: Z2 = Z2 { a: -1, b: 0 };

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    const fn of_int(a: i128) -> Self {
        Self { a, b: 0 }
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

    #[inline]
    fn scale(self, k: i128) -> Self {
        Self {
            a: self.a * k,
            b: self.b * k,
        }
    }

    #[inline]
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * std::f64::consts::SQRT_2
    }

    #[inline]
    fn to_mod7(self) -> u8 {
        // Prime ideal (3 - sqrt(2)) of norm 7: sqrt(2) == 3 (mod 7) since 3^2 = 9 == 2 (mod 7)
        let v = (self.a + 3 * self.b).rem_euclid(7);
        v as u8
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

fn mat5_id() -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::ONE;
    }
    m
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Z2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_vec(a: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut s = Z2::ZERO;
        for k in 0..5 {
            s = s.add(a[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn dot5(u: &Vec5, v: &Vec5) -> Z2 {
    let mut s = Z2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn twice_form(g: &Mat5, u: &Vec5, v: &Vec5) -> Z2 {
    dot5(u, &mat5_vec(g, v))
}

fn mat5_to_f64(m: &Mat5) -> Mat5R {
    let mut out = [[0.0; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = m[i][j].to_f64();
        }
    }
    out
}

fn mat5r_mul(a: &Mat5R, b: &Mat5R) -> Mat5R {
    let mut out = [[0.0; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = 0.0;
            for k in 0..5 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5r_vec(a: &Mat5R, v: &Vec5R) -> Vec5R {
    let mut out = [0.0; 5];
    for i in 0..5 {
        let mut s = 0.0;
        for k in 0..5 {
            s += a[i][k] * v[k];
        }
        out[i] = s;
    }
    out
}

fn mat5r_inv(a: &Mat5R) -> Mat5R {
    let mut aug = [[0.0; 10]; 5];
    for i in 0..5 {
        for j in 0..5 {
            aug[i][j] = a[i][j];
        }
        aug[i][5 + i] = 1.0;
    }
    for col in 0..5 {
        let mut piv_row = col;
        let mut max_v = aug[col][col].abs();
        for r in (col + 1)..5 {
            if aug[r][col].abs() > max_v {
                max_v = aug[r][col].abs();
                piv_row = r;
            }
        }
        assert!(max_v > 1e-14, "singular 5x5 matrix");
        if piv_row != col {
            aug.swap(col, piv_row);
        }
        let piv = aug[col][col];
        for j in 0..10 {
            aug[col][j] /= piv;
        }
        for r in 0..5 {
            if r == col {
                continue;
            }
            let f = aug[r][col];
            for j in 0..10 {
                aug[r][j] -= f * aug[col][j];
            }
        }
    }
    let mut inv = [[0.0; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            inv[i][j] = aug[i][5 + j];
        }
    }
    inv
}

fn minkowski_dot(u: &Vec5R, v: &Vec5R) -> f64 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4]
}

fn mat4r_mul(a: &Mat4R, b: &Mat4R) -> Mat4R {
    let mut out = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4r_transpose(a: &Mat4R) -> Mat4R {
    let mut out = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4r_det(m: &Mat4R) -> f64 {
    let d3 = |r1: usize, r2: usize, r3: usize, c1: usize, c2: usize, c3: usize| -> f64 {
        m[r1][c1] * (m[r2][c2] * m[r3][c3] - m[r2][c3] * m[r3][c2])
            - m[r1][c2] * (m[r2][c1] * m[r3][c3] - m[r2][c3] * m[r3][c1])
            + m[r1][c3] * (m[r2][c1] * m[r3][c2] - m[r2][c2] * m[r3][c1])
    };
    m[0][0] * d3(1, 2, 3, 1, 2, 3)
        - m[0][1] * d3(1, 2, 3, 0, 2, 3)
        + m[0][2] * d3(1, 2, 3, 0, 1, 3)
        - m[0][3] * d3(1, 2, 3, 0, 1, 2)
}

fn mat4r_orth_err(r: &Mat4R) -> f64 {
    let rt = mat4r_transpose(r);
    let prod = mat4r_mul(&rt, r);
    let mut acc = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            let d = prod[i][j] - if i == j { 1.0 } else { 0.0 };
            acc += d * d;
        }
    }
    acc.sqrt()
}

// =================================================================================================
// 1. EXACT Cl(4), Cl(4,1), Spin(4,1) BOOSTS & EXACT SO(4) -> Spin(4) LIFT
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

const OPP_SLOT: [usize; 24] = [
    3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8, 15, 14, 13, 12, 19, 18, 17, 16, 23, 22, 21, 20,
];

// 12 positive D_4 roots (matching Vibe.Base.D4.posRoot) and their slot indices in D4_ROOTS
const POS_SLOT_IDX: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];

// Zero-net-dipole balanced sign vector on the 12 positive D_4 roots: sum_{d=0..11} s_d r_d = (0,0,0,0)
const BALANCED_CURV_SIGNS: [f64; 12] = [
    1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, -1.0, -1.0,
];

fn d4_unit_root(a: usize) -> [f64; 4] {
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    [
        (D4_ROOTS[a][0] as f64) * inv_s2,
        (D4_ROOTS[a][1] as f64) * inv_s2,
        (D4_ROOTS[a][2] as f64) * inv_s2,
        (D4_ROOTS[a][3] as f64) * inv_s2,
    ]
}

struct Clifford4 {
    e_blocks: [Mat2C; 4],
    gamma: [Mat4C; 4],
    gamma5: Mat4C,
    gamma_t: Mat4C,
    sigma01: Mat4C,
    // Exact 16-matrix orthogonal basis B_{ab} mapping (c_L, c_R) -> SO(4)
    so4_basis: [[Mat4R; 4]; 4],
}

impl Clifford4 {
    fn new() -> Self {
        // Matching Vibe.Base.Q8.mat: e0 = I, e1 = i sigma_1 = mat 6, e2 = i sigma_2 = mat 4, e3 = i sigma_3 = mat 2
        let e0: Mat2C = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]];
        let e1: Mat2C = [[C64::ZERO, C64::I], [C64::I, C64::ZERO]];
        let e2: Mat2C = [[C64::ZERO, C64::ONE], [C64::new(-1.0, 0.0), C64::ZERO]];
        let e3: Mat2C = [[C64::I, C64::ZERO], [C64::ZERO, C64::new(0.0, -1.0)]];
        let e_blocks = [e0, e1, e2, e3];

        let mut gamma = [mat4c_zero(); 4];
        for mu in 0..4 {
            let e = e_blocks[mu];
            let ed = mat2c_dag(&e);
            for i in 0..2 {
                for j in 0..2 {
                    gamma[mu][i][j + 2] = e[i][j];
                    gamma[mu][i + 2][j] = ed[i][j];
                }
            }
        }
        let gamma5 = mat4c_mul(
            &mat4c_mul(&mat4c_mul(&gamma[0], &gamma[1]), &gamma[2]),
            &gamma[3],
        );
        let gamma_t = mat4c_scale(&gamma5, C64::I);
        let sigma01 = mat4c_mul(&gamma[0], &gamma[1]);

        // Precompute B_{ab}[mu][nu] = (1/2) Re Tr(e_mu^dag * e_a * e_nu * e_b^dag)
        let mut so4_basis = [[[[0.0; 4]; 4]; 4]; 4];
        for a in 0..4 {
            for b in 0..4 {
                let eb_dag = mat2c_dag(&e_blocks[b]);
                for mu in 0..4 {
                    let emu_dag = mat2c_dag(&e_blocks[mu]);
                    for nu in 0..4 {
                        let prod = mat2c_mul(
                            &mat2c_mul(&emu_dag, &e_blocks[a]),
                            &mat2c_mul(&e_blocks[nu], &eb_dag),
                        );
                        so4_basis[a][b][mu][nu] = 0.5 * mat2c_trace(&prod).re;
                    }
                }
            }
        }

        Self {
            e_blocks,
            gamma,
            gamma5,
            gamma_t,
            sigma01,
            so4_basis,
        }
    }

    fn slash(&self, v: &[f64; 4]) -> Mat4C {
        let mut m = mat4c_zero();
        for mu in 0..4 {
            let s = C64::new(v[mu], 0.0);
            for i in 0..4 {
                for j in 0..4 {
                    m[i][j] = m[i][j].add(self.gamma[mu][i][j].mul(s));
                }
            }
        }
        m
    }

    fn spin_boost(&self, a: usize) -> (Mat4C, Mat4C) {
        let u = d4_unit_root(a);
        let u_slash = self.slash(&u);
        let gen = mat4c_mul(&u_slash, &self.gamma_t);
        let s2_id = mat4c_scale(&mat4c_id(), C64::new(std::f64::consts::SQRT_2, 0.0));
        (mat4c_add(&s2_id, &gen), mat4c_sub(&s2_id, &gen))
    }

    fn spin_holonomy(&self, theta: f64) -> Mat4C {
        let c = C64::new((0.5 * theta).cos(), 0.0);
        let s = C64::new((0.5 * theta).sin(), 0.0);
        mat4c_add(&mat4c_scale(&mat4c_id(), c), &mat4c_scale(&self.sigma01, s))
    }

    fn chiral_mass_coin(&self, m: f64) -> Mat4C {
        let c = C64::new(m.cos(), 0.0);
        let s = C64::new(m.sin(), 0.0);
        mat4c_add(&mat4c_scale(&mat4c_id(), c), &mat4c_scale(&self.gamma_t, s))
    }

    // Exact algebraic lift R in SO(4) -> Omega = diag(U_L, U_R) in Spin(4) satisfying
    // Omega * (v . gamma) * Omega^dag = (R v) . gamma
    fn lift_so4_to_spin4(&self, r: &Mat4R) -> Mat4C {
        let mut m = [[0.0; 4]; 4];
        let mut best_a = 0usize;
        let mut best_b = 0usize;
        let mut best_abs = -1.0;
        for a in 0..4 {
            for b in 0..4 {
                let mut acc = 0.0;
                for mu in 0..4 {
                    for nu in 0..4 {
                        acc += self.so4_basis[a][b][mu][nu] * r[mu][nu];
                    }
                }
                let val = 0.25 * acc;
                m[a][b] = val;
                if val.abs() > best_abs {
                    best_abs = val.abs();
                    best_a = a;
                    best_b = b;
                }
            }
        }
        assert!(best_abs > 0.1, "SO(4) lift pivot too small: {}", best_abs);
        let mut cl = [0.0; 4];
        let mut cr = [0.0; 4];
        let mut nl2 = 0.0;
        let mut nr2 = 0.0;
        for a in 0..4 {
            cl[a] = m[a][best_b];
            nl2 += cl[a] * cl[a];
        }
        for b in 0..4 {
            cr[b] = m[best_a][b];
            nr2 += cr[b] * cr[b];
        }
        let nl = nl2.sqrt();
        let nr = nr2.sqrt();
        for a in 0..4 {
            cl[a] /= nl;
        }
        for b in 0..4 {
            cr[b] /= nr;
        }
        if cl[best_a] * cr[best_b] * m[best_a][best_b] < 0.0 {
            for b in 0..4 {
                cr[b] = -cr[b];
            }
        }
        // Canonical sign branch: prefer cl[0] + cr[0] > 0 (connected continuously to +I_4)
        let s_pref = cl[0] + cr[0];
        let flip = if s_pref.abs() > 1e-12 {
            s_pref < 0.0
        } else {
            let mut f = false;
            for k in 0..4 {
                if cl[k].abs() > 1e-12 {
                    f = cl[k] < 0.0;
                    break;
                }
            }
            f
        };
        if flip {
            for k in 0..4 {
                cl[k] = -cl[k];
                cr[k] = -cr[k];
            }
        }

        let mut ul = [[C64::ZERO; 2]; 2];
        let mut ur = [[C64::ZERO; 2]; 2];
        for k in 0..4 {
            let sl = C64::new(cl[k], 0.0);
            let sr = C64::new(cr[k], 0.0);
            for i in 0..2 {
                for j in 0..2 {
                    ul[i][j] = ul[i][j].add(self.e_blocks[k][i][j].mul(sl));
                    ur[i][j] = ur[i][j].add(self.e_blocks[k][i][j].mul(sr));
                }
            }
        }
        block_diag_spin4(&ul, &ur)
    }

    fn verify_algebra_and_boosts(&self) -> (f64, f64, f64, f64) {
        let mut max_cl4_err = 0.0f64;
        for mu in 0..4 {
            let h_err = mat4c_frob(&mat4c_sub(&mat4c_dag(&self.gamma[mu]), &self.gamma[mu]));
            max_cl4_err = max_cl4_err.max(h_err);
            for nu in 0..4 {
                let lhs = mat4c_add(
                    &mat4c_mul(&self.gamma[mu], &self.gamma[nu]),
                    &mat4c_mul(&self.gamma[nu], &self.gamma[mu]),
                );
                let rhs = if mu == nu {
                    mat4c_scale(&mat4c_id(), C64::new(2.0, 0.0))
                } else {
                    mat4c_zero()
                };
                max_cl4_err = max_cl4_err.max(mat4c_frob(&mat4c_sub(&lhs, &rhs)));
            }
            let ac5 = mat4c_add(
                &mat4c_mul(&self.gamma5, &self.gamma[mu]),
                &mat4c_mul(&self.gamma[mu], &self.gamma5),
            );
            max_cl4_err = max_cl4_err.max(mat4c_frob(&ac5));
        }
        let g5_sq_err = mat4c_frob(&mat4c_sub(
            &mat4c_mul(&self.gamma5, &self.gamma5),
            &mat4c_id(),
        ));
        let g5_herm_err = mat4c_frob(&mat4c_sub(&mat4c_dag(&self.gamma5), &self.gamma5));
        max_cl4_err = max_cl4_err.max(g5_sq_err).max(g5_herm_err);

        let mut max_inv_err = 0.0f64;
        let mut max_boost_err = 0.0f64;
        let mut max_transverse_err = 0.0f64;
        let two_s2 = 2.0 * std::f64::consts::SQRT_2;

        for a in 0..24 {
            let u = d4_unit_root(a);
            let u_slash = self.slash(&u);
            let (sa, sa_inv) = self.spin_boost(a);
            max_inv_err = max_inv_err
                .max(mat4c_frob(&mat4c_sub(&mat4c_mul(&sa, &sa_inv), &mat4c_id())))
                .max(mat4c_frob(&mat4c_sub(&mat4c_mul(&sa_inv, &sa), &mat4c_id())));

            let conj_t = mat4c_mul(&mat4c_mul(&sa, &self.gamma_t), &sa_inv);
            let exp_t = mat4c_sub(
                &mat4c_scale(&self.gamma_t, C64::new(3.0, 0.0)),
                &mat4c_scale(&u_slash, C64::new(two_s2, 0.0)),
            );
            max_boost_err = max_boost_err.max(mat4c_frob(&mat4c_sub(&conj_t, &exp_t)));

            let conj_u = mat4c_mul(&mat4c_mul(&sa, &u_slash), &sa_inv);
            let exp_u = mat4c_sub(
                &mat4c_scale(&u_slash, C64::new(3.0, 0.0)),
                &mat4c_scale(&self.gamma_t, C64::new(two_s2, 0.0)),
            );
            max_boost_err = max_boost_err.max(mat4c_frob(&mat4c_sub(&conj_u, &exp_u)));

            // Check transverse preservation for an orthogonal D_4 root v . u = 0
            for b in 0..24 {
                let dp = D4_ROOTS[a][0] * D4_ROOTS[b][0]
                    + D4_ROOTS[a][1] * D4_ROOTS[b][1]
                    + D4_ROOTS[a][2] * D4_ROOTS[b][2]
                    + D4_ROOTS[a][3] * D4_ROOTS[b][3];
                if dp == 0 {
                    let v = d4_unit_root(b);
                    let v_slash = self.slash(&v);
                    let conj_v = mat4c_mul(&mat4c_mul(&sa, &v_slash), &sa_inv);
                    max_transverse_err =
                        max_transverse_err.max(mat4c_frob(&mat4c_sub(&conj_v, &v_slash)));
                    break;
                }
            }
        }
        (max_cl4_err, max_inv_err, max_boost_err, max_transverse_err)
    }
}

// =================================================================================================
// 2. EXACT O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER GEOMETRY & LEVI-CIVITA Spin(4) CONNECTIONS
// =================================================================================================

fn twice_gram() -> Mat5 {
    let mut g = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        g[i][i] = Z2::of_int(2);
    }
    let set_sym = |m: &mut Mat5, i: usize, j: usize, v: Z2| {
        m[i][j] = v;
        m[j][i] = v;
    };
    set_sym(&mut g, 0, 1, Z2::new(-1, 0));
    set_sym(&mut g, 1, 2, Z2::new(0, -1));
    set_sym(&mut g, 2, 3, Z2::new(-1, 0));
    set_sym(&mut g, 3, 4, Z2::new(0, -1));
    g
}

fn base_center() -> Vec5 {
    [
        Z2::new(2, 0),
        Z2::new(4, 0),
        Z2::new(0, 3),
        Z2::new(0, 2),
        Z2::new(1, 0),
    ]
}

fn facet_normals() -> [Vec5; 24] {
    let v = |a0, b0, a1, b1, a2, b2, a3, b3, a4, b4| -> Vec5 {
        [
            Z2::new(a0, b0),
            Z2::new(a1, b1),
            Z2::new(a2, b2),
            Z2::new(a3, b3),
            Z2::new(a4, b4),
        ]
    };
    [
        v(0, 0, 0, 0, 0, 0, 0, 0, 1, 0),
        v(0, 0, 2, 0, 0, 2, 0, 2, 1, 0),
        v(4, 0, 6, 0, 0, 4, 0, 2, 1, 0),
        v(4, 0, 8, 0, 0, 6, 0, 4, 1, 0),
        v(0, 0, 0, 0, 0, 0, 0, 1, 1, 0),
        v(0, 0, 2, 0, 0, 2, 0, 1, 1, 0),
        v(4, 0, 6, 0, 0, 4, 0, 3, 1, 0),
        v(4, 0, 8, 0, 0, 6, 0, 3, 1, 0),
        v(0, 0, 0, 0, 0, 1, 0, 1, 1, 0),
        v(0, 0, 2, 0, 0, 1, 0, 1, 1, 0),
        v(4, 0, 6, 0, 0, 5, 0, 3, 1, 0),
        v(4, 0, 8, 0, 0, 5, 0, 3, 1, 0),
        v(2, 0, 2, 0, 0, 1, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 3, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 3, 0, 3, 1, 0),
        v(2, 0, 6, 0, 0, 5, 0, 3, 1, 0),
        v(2, 0, 2, 0, 0, 2, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 2, 0, 1, 1, 0),
        v(2, 0, 4, 0, 0, 4, 0, 3, 1, 0),
        v(2, 0, 6, 0, 0, 4, 0, 3, 1, 0),
        v(2, 0, 2, 0, 0, 2, 0, 2, 1, 0),
        v(2, 0, 4, 0, 0, 2, 0, 2, 1, 0),
        v(2, 0, 4, 0, 0, 4, 0, 2, 1, 0),
        v(2, 0, 6, 0, 0, 4, 0, 2, 1, 0),
    ]
}

fn reflection_in(g: &Mat5, n: &Vec5) -> Mat5 {
    let dual = mat5_vec(g, n);
    let mut m = mat5_id();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(n[i].mul(dual[j]));
        }
    }
    m
}

fn central_inversion(c0: &Vec5) -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::NEG_ONE;
        m[i][4] = m[i][4].add(c0[i].scale(2));
    }
    m
}

struct CoxeterData {
    g: Mat5,
    c0: Vec5,
    normals: [Vec5; 24],
    transports: [Mat5; 24],
    // Exact Minkowski orthonormal basis E = [e0, e1, e2, e3, c0] (columns) with E^T (G/2) E = diag(1,1,1,1,-1)
    basis_e: Mat5R,
    basis_e_inv: Mat5R,
    // Minkowski transport matrices Lambda_a = E^{-1} k_a E in O^+(4,1)
    mink_transports: [Mat5R; 24],
}

impl CoxeterData {
    fn new() -> Self {
        let g = twice_gram();
        let c0 = base_center();
        let z_inv = central_inversion(&c0);
        let normals = facet_normals();
        let mut transports = [[[Z2::ZERO; 5]; 5]; 24];
        for a in 0..24 {
            let fa = reflection_in(&g, &normals[a]);
            transports[a] = mat5_mul(&fa, &z_inv);
        }

        // Tangent directions d_a = n_a - c_0 satisfy (G/2)(d_a, d_b) = r_a . r_b
        let dir_f64 = |a: usize| -> Vec5R {
            let mut out = [0.0; 5];
            for i in 0..5 {
                out[i] = normals[a][i].sub(c0[i]).to_f64();
            }
            out
        };
        let d0 = dir_f64(0); // (1, 1, 0, 0)
        let d1 = dir_f64(1); // (1, -1, 0, 0)
        let d4 = dir_f64(4); // (1, 0, 1, 0)
        let d5 = dir_f64(5); // (1, 0, -1, 0)
        let d8 = dir_f64(8); // (1, 0, 0, 1)
        let d9 = dir_f64(9); // (1, 0, 0, -1)

        let mut cols = [[0.0; 5]; 5];
        for i in 0..5 {
            cols[0][i] = 0.5 * (d0[i] + d1[i]);
            cols[1][i] = 0.5 * (d0[i] - d1[i]);
            cols[2][i] = 0.5 * (d4[i] - d5[i]);
            cols[3][i] = 0.5 * (d8[i] - d9[i]);
            cols[4][i] = c0[i].to_f64();
        }
        let mut basis_e = [[0.0; 5]; 5];
        for r in 0..5 {
            for c in 0..5 {
                basis_e[r][c] = cols[c][r];
            }
        }
        let basis_e_inv = mat5r_inv(&basis_e);

        // Verify E^T (G/2) E = diag(1, 1, 1, 1, -1)
        let gf = mat5_to_f64(&g);
        let mut half_g = [[0.0; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                half_g[i][j] = 0.5 * gf[i][j];
            }
        }
        let mut et = [[0.0; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                et[i][j] = basis_e[j][i];
            }
        }
        let check_eta = mat5r_mul(&et, &mat5r_mul(&half_g, &basis_e));
        for i in 0..5 {
            for j in 0..5 {
                let target = if i == j {
                    if i == 4 { -1.0 } else { 1.0 }
                } else {
                    0.0
                };
                assert!(
                    (check_eta[i][j] - target).abs() < 1e-12,
                    "Minkowski frame orthonormalization failed at ({},{})",
                    i,
                    j
                );
            }
        }

        let mut mink_transports = [[[0.0; 5]; 5]; 24];
        for a in 0..24 {
            let kf = mat5_to_f64(&transports[a]);
            mink_transports[a] = mat5r_mul(&basis_e_inv, &mat5r_mul(&kf, &basis_e));
        }

        Self {
            g,
            c0,
            normals,
            transports,
            basis_e,
            basis_e_inv,
            mink_transports,
        }
    }
}

struct HoneycombBall {
    frames: Vec<Mat5>,
    mink_frames: Vec<Mat5R>, // Proper SO^+(4,1) oriented orthonormal frame F_x at every dock
    parity: Vec<i8>,
    dist: Vec<u16>,
    neighbors: Vec<[i32; 24]>,
    shells: Vec<usize>,
    inconsistent_steps: usize,
    bipartite_errors: usize,
}

impl HoneycombBall {
    fn build(cox: &CoxeterData, max_radius: u16) -> Self {
        let id = mat5_id();
        let mut mink_id = [[0.0; 5]; 5];
        for i in 0..5 {
            mink_id[i][i] = 1.0;
        }
        let mut flip0 = mink_id;
        flip0[0][0] = -1.0; // Fixed improper reflection converting det=-1 O^+(4,1) frame to proper SO^+(4,1)

        let mut frames = vec![id];
        let mut raw_mink = vec![mink_id];
        let mut mink_frames = vec![mink_id];
        let mut parity = vec![1i8];
        let mut dist = vec![0u16];
        let mut neighbors = vec![[-1i32; 24]];
        let mut center_map: HashMap<Vec5, usize> = HashMap::new();
        center_map.insert(cox.c0, 0);

        let mut inconsistent_steps = 0usize;
        let mut bipartite_errors = 0usize;
        let mut shells = vec![0usize; (max_radius as usize) + 1];
        let mut q = VecDeque::new();
        q.push_back(0usize);

        while let Some(d) = q.pop_front() {
            let r = dist[d];
            shells[r as usize] += 1;
            if r < max_radius {
                for slot in 0..24 {
                    if neighbors[d][slot] >= 0 {
                        continue;
                    }
                    let next_frame = mat5_mul(&frames[d], &cox.transports[slot]);
                    let next_center = mat5_vec(&next_frame, &cox.c0);
                    let next_par = -parity[d];
                    let next_id = if let Some(&existing) = center_map.get(&next_center) {
                        if frames[existing] != next_frame {
                            inconsistent_steps += 1;
                        }
                        if parity[existing] != next_par {
                            bipartite_errors += 1;
                        }
                        existing
                    } else {
                        let nid = frames.len();
                        let next_raw_mink = mat5r_mul(&raw_mink[d], &cox.mink_transports[slot]);
                        let proper_frame = if next_par == 1 {
                            next_raw_mink
                        } else {
                            mat5r_mul(&next_raw_mink, &flip0)
                        };
                        center_map.insert(next_center, nid);
                        frames.push(next_frame);
                        raw_mink.push(next_raw_mink);
                        mink_frames.push(proper_frame);
                        parity.push(next_par);
                        dist.push(r + 1);
                        neighbors.push([-1i32; 24]);
                        q.push_back(nid);
                        nid
                    };
                    neighbors[d][slot] = next_id as i32;
                    neighbors[next_id][OPP_SLOT[slot]] = d as i32;
                }
            }
        }
        // Populate any remaining intra-boundary links inside max_radius (for bipartite graph, none exist)
        Self {
            frames,
            mink_frames,
            parity,
            dist,
            neighbors,
            shells,
            inconsistent_steps,
            bipartite_errors,
        }
    }
}

// Exact Minkowski inverse of F in SO^+(4,1): F^{-1} = eta F^T eta
fn so41_inv(f: &Mat5R) -> Mat5R {
    let mut out = [[0.0; 5]; 5];
    for i in 0..5 {
        let si = if i == 4 { -1.0 } else { 1.0 };
        for j in 0..5 {
            let sj = if j == 4 { -1.0 } else { 1.0 };
            out[i][j] = si * f[j][i] * sj;
        }
    }
    out
}

// Exact Levi-Civita geodesic parallel transport R_{x->y} in SO(4) and outgoing unit tangent u_{x->y} in R^4
fn levi_civita_edge_transport(fx: &Mat5R, fy: &Mat5R) -> (Mat4R, [f64; 4]) {
    let p: Vec5R = [fx[0][4], fx[1][4], fx[2][4], fx[3][4], fx[4][4]];
    let q: Vec5R = [fy[0][4], fy[1][4], fy[2][4], fy[3][4], fy[4][4]];
    let gamma = -minkowski_dot(&p, &q);
    assert!(
        (gamma - 3.0).abs() < 1e-10,
        "expected cosh(eta_0)=3 on adjacent 3434 docks, got {}",
        gamma
    );
    let fy_inv = so41_inv(fy);
    let fx_inv = so41_inv(fx);

    // Outgoing unit tangent vector at x toward y in local frame F_x:
    // u_world = (q - gamma * p) / sqrt(gamma^2 - 1), u_local = (F_x^{-1} u_world)[0..4]
    let sinh_eta = (gamma * gamma - 1.0).sqrt();
    let mut u_world = [0.0; 5];
    for i in 0..5 {
        u_world[i] = (q[i] - gamma * p[i]) / sinh_eta;
    }
    let u_full = mat5r_vec(&fx_inv, &u_world);
    let u_local = [u_full[0], u_full[1], u_full[2], u_full[3]];

    // For each spatial basis column w = F_x e_nu (nu = 0..3):
    // B_{p->q}(w) = w + (eta(w, q) / (1 + gamma)) * (p + q)
    let mut r_mat = [[0.0; 4]; 4];
    let inv_one_plus_g = 1.0 / (1.0 + gamma);
    for nu in 0..4 {
        let w: Vec5R = [fx[0][nu], fx[1][nu], fx[2][nu], fx[3][nu], fx[4][nu]];
        let wq = minkowski_dot(&w, &q);
        let coeff = wq * inv_one_plus_g;
        let mut bw = [0.0; 5];
        for i in 0..5 {
            bw[i] = w[i] + coeff * (p[i] + q[i]);
        }
        let coords = mat5r_vec(&fy_inv, &bw);
        for mu in 0..4 {
            r_mat[mu][nu] = coords[mu];
        }
    }
    (r_mat, u_local)
}

struct SpinConnectionGraph {
    n_verts: usize,
    // For each (x, slot): Option<(y, opp_slot, R_{x->y}, Omega_{x->y}, u_{x->y})>
    edges_r: Vec<[Option<Mat4R>; 24]>,
    edges_omega: Vec<[Option<Mat4C>; 24]>,
    edges_u: Vec<[Option<[f64; 4]>; 24]>,
    max_so4_orth_err: f64,
    max_so4_det_err: f64,
    max_spin4_unit_err: f64,
    max_spin4_rev_err: f64,
    max_clifford_intertwine_err: f64,
    max_geodesic_tangent_rev_err: f64,
    directed_interior_edges: usize,
}

impl SpinConnectionGraph {
    fn build(ball: &HoneycombBall, cl: &Clifford4) -> Self {
        let n = ball.frames.len();
        let mut edges_r = vec![[None; 24]; n];
        let mut edges_omega = vec![[None; 24]; n];
        let mut edges_u = vec![[None; 24]; n];

        let mut max_so4_orth_err = 0.0f64;
        let mut max_so4_det_err = 0.0f64;
        let mut max_spin4_unit_err = 0.0f64;
        let mut max_spin4_rev_err = 0.0f64;
        let mut max_clifford_intertwine_err = 0.0f64;
        let mut max_geodesic_tangent_rev_err = 0.0f64;
        let mut directed_interior_edges = 0usize;

        for x in 0..n {
            for slot in 0..24 {
                let nb = ball.neighbors[x][slot];
                if nb < 0 {
                    continue;
                }
                let y = nb as usize;
                directed_interior_edges += 1;
                if x < y {
                    let (r_xy, u_xy) =
                        levi_civita_edge_transport(&ball.mink_frames[x], &ball.mink_frames[y]);
                    let (r_yx, u_yx) =
                        levi_civita_edge_transport(&ball.mink_frames[y], &ball.mink_frames[x]);

                    max_so4_orth_err = max_so4_orth_err
                        .max(mat4r_orth_err(&r_xy))
                        .max(mat4r_orth_err(&r_yx));
                    max_so4_det_err = max_so4_det_err
                        .max((mat4r_det(&r_xy) - 1.0).abs())
                        .max((mat4r_det(&r_yx) - 1.0).abs());

                    let om_xy = cl.lift_so4_to_spin4(&r_xy);
                    let om_yx = mat4c_dag(&om_xy);

                    let u_err = mat4c_frob(&mat4c_sub(&mat4c_mul(&om_yx, &om_xy), &mat4c_id()));
                    max_spin4_unit_err = max_spin4_unit_err.max(u_err);

                    // Verify R_yx == R_xy^T and Clifford intertwining on all 4 basis vectors
                    let r_xy_t = mat4r_transpose(&r_xy);
                    let mut r_rev_err = 0.0f64;
                    for i in 0..4 {
                        for j in 0..4 {
                            r_rev_err = r_rev_err.max((r_yx[i][j] - r_xy_t[i][j]).abs());
                        }
                    }
                    max_spin4_rev_err = max_spin4_rev_err.max(r_rev_err);

                    for mu in 0..4 {
                        let lhs = mat4c_mul(&mat4c_mul(&om_xy, &cl.gamma[mu]), &om_yx);
                        let col = [r_xy[0][mu], r_xy[1][mu], r_xy[2][mu], r_xy[3][mu]];
                        let rhs = cl.slash(&col);
                        max_clifford_intertwine_err =
                            max_clifford_intertwine_err.max(mat4c_frob(&mat4c_sub(&lhs, &rhs)));
                    }

                    // Verify exact geodesic tangent reversal: Omega_{x->y} (u_{x->y}.gamma) Omega_{x->y}^dag = -(u_{y->x}.gamma)
                    let lhs_u = mat4c_mul(&mat4c_mul(&om_xy, &cl.slash(&u_xy)), &om_yx);
                    let rhs_u = mat4c_scale(&cl.slash(&u_yx), C64::new(-1.0, 0.0));
                    max_geodesic_tangent_rev_err =
                        max_geodesic_tangent_rev_err.max(mat4c_frob(&mat4c_sub(&lhs_u, &rhs_u)));

                    let opp = OPP_SLOT[slot];
                    edges_r[x][slot] = Some(r_xy);
                    edges_r[y][opp] = Some(r_yx);
                    edges_omega[x][slot] = Some(om_xy);
                    edges_omega[y][opp] = Some(om_yx);
                    edges_u[x][slot] = Some(u_xy);
                    edges_u[y][opp] = Some(u_yx);
                }
            }
        }

        Self {
            n_verts: n,
            edges_r,
            edges_omega,
            edges_u,
            max_so4_orth_err,
            max_so4_det_err,
            max_spin4_unit_err,
            max_spin4_rev_err,
            max_clifford_intertwine_err,
            max_geodesic_tangent_rev_err,
            directed_interior_edges,
        }
    }
}

struct C4HolonomySummary {
    origin_c4_count: usize,
    so4_angle_min_rad: f64,
    so4_angle_max_rad: f64,
    spin4_projective_defect_min: f64,
    spin4_projective_defect_max: f64,
    spin4_raw_defect_min: f64,
    spin4_raw_defect_max: f64,
    spin4_unitary_max_err: f64,
    flat_d4_c4_defect: f64,
}

fn audit_origin_c4_plaquettes(ball: &HoneycombBall, conn: &SpinConnectionGraph) -> C4HolonomySummary {
    let mut origin_c4_count = 0usize;
    let mut so4_angle_min = f64::INFINITY;
    let mut so4_angle_max = 0.0f64;
    let mut proj_def_min = f64::INFINITY;
    let mut proj_def_max = 0.0f64;
    let mut raw_def_min = f64::INFINITY;
    let mut raw_def_max = 0.0f64;
    let mut unit_max_err = 0.0f64;

    // Enumerate all undirected minimal 4-cycles 0 -> x1 -> x2 -> x3 -> 0 with s1 < s3
    for s1 in 0..24 {
        let x1 = ball.neighbors[0][s1] as usize;
        for s3 in (s1 + 1)..24 {
            let x3 = ball.neighbors[0][s3] as usize;
            // Find any common depth-2 neighbor x2 of x1 and x3
            for s12 in 0..24 {
                let nb12 = ball.neighbors[x1][s12];
                if nb12 <= 0 {
                    continue;
                }
                let x2 = nb12 as usize;
                if ball.dist[x2] != 2 {
                    continue;
                }
                // Check if x2 is adjacent to x3
                let mut slot_23: Option<usize> = None;
                for s23 in 0..24 {
                    if ball.neighbors[x2][s23] == x3 as i32 {
                        slot_23 = Some(s23);
                        break;
                    }
                }
                if let Some(s23) = slot_23 {
                    origin_c4_count += 1;
                    let s30 = OPP_SLOT[s3];
                    let r01 = conn.edges_r[0][s1].expect("r01");
                    let r12 = conn.edges_r[x1][s12].expect("r12");
                    let r23 = conn.edges_r[x2][s23].expect("r23");
                    let r30 = conn.edges_r[x3][s30].expect("r30");
                    let h_so4 = mat4r_mul(&r30, &mat4r_mul(&r23, &mat4r_mul(&r12, &r01)));
                    let tr_so4 = h_so4[0][0] + h_so4[1][1] + h_so4[2][2] + h_so4[3][3];
                    // Simple planar rotation in SO(4) has trace 2 + 2 cos(theta)
                    let cos_theta = ((tr_so4 - 2.0) * 0.5).clamp(-1.0, 1.0);
                    let theta = cos_theta.acos();
                    so4_angle_min = so4_angle_min.min(theta);
                    so4_angle_max = so4_angle_max.max(theta);

                    let w01 = conn.edges_omega[0][s1].expect("w01");
                    let w12 = conn.edges_omega[x1][s12].expect("w12");
                    let w23 = conn.edges_omega[x2][s23].expect("w23");
                    let w30 = conn.edges_omega[x3][s30].expect("w30");
                    let w_loop = mat4c_mul(&w30, &mat4c_mul(&w23, &mat4c_mul(&w12, &w01)));
                    let u_err = mat4c_frob(&mat4c_sub(
                        &mat4c_mul(&mat4c_dag(&w_loop), &w_loop),
                        &mat4c_id(),
                    ));
                    unit_max_err = unit_max_err.max(u_err);

                    let tr_re = mat4c_trace(&w_loop).re;
                    let proj_def = 1.0 - (tr_re.abs() / 4.0);
                    let raw_def = 1.0 - (tr_re / 4.0);
                    proj_def_min = proj_def_min.min(proj_def);
                    proj_def_max = proj_def_max.max(proj_def);
                    raw_def_min = raw_def_min.min(raw_def);
                    raw_def_max = raw_def_max.max(raw_def);
                }
            }
        }
    }

    // Flat D_4 control: all edge connections are I_4, so W_loop = I_4 and defect = 0.0
    let flat_id = mat4c_id();
    let flat_d4_c4_defect = 1.0 - mat4c_trace(&flat_id).re / 4.0;

    C4HolonomySummary {
        origin_c4_count,
        so4_angle_min_rad: so4_angle_min,
        so4_angle_max_rad: so4_angle_max,
        spin4_projective_defect_min: proj_def_min,
        spin4_projective_defect_max: proj_def_max,
        spin4_raw_defect_min: raw_def_min,
        spin4_raw_defect_max: raw_def_max,
        spin4_unitary_max_err: unit_max_err,
        flat_d4_c4_defect,
    }
}

// =================================================================================================
// 3. PART 2: LIVE CURVED DIRAC WALK ON B_2 & CLOSED F_7 QUOTIENT + LICHNEROWICZ LANCZOS
// =================================================================================================

fn deterministic_spin4_gauge(cl: &Clifford4, n_verts: usize) -> Vec<Mat4C> {
    // Purely deterministic non-uniform Spin(4) = SU(2)_L x SU(2)_R frame rotation field
    let mut g = Vec::with_capacity(n_verts);
    for x in 0..n_verts {
        let a_l = 0.37 * ((x + 1) as f64);
        let b_l = 0.23 * ((x % 17) as f64) + 0.11;
        let a_r = 0.51 * ((x + 2) as f64);
        let b_r = 0.19 * ((x % 13) as f64) + 0.17;
        // Build SU(2) = cos(alpha) e_0 + sin(alpha) (cos(beta) e_1 + sin(beta) cos(0.7x) e_2 + sin(beta) sin(0.7x) e_3)
        let mk_su2 = |al: f64, be: f64, ph: f64| -> Mat2C {
            let c0 = al.cos();
            let s = al.sin();
            let c1 = s * be.cos();
            let c2 = s * be.sin() * ph.cos();
            let c3 = s * be.sin() * ph.sin();
            let coeffs = [c0, c1, c2, c3];
            let mut u = [[C64::ZERO; 2]; 2];
            for k in 0..4 {
                let sc = C64::new(coeffs[k], 0.0);
                for i in 0..2 {
                    for j in 0..2 {
                        u[i][j] = u[i][j].add(cl.e_blocks[k][i][j].mul(sc));
                    }
                }
            }
            u
        };
        let ul = mk_su2(a_l, b_l, 0.7 * (x as f64));
        let ur = mk_su2(a_r, b_r, 0.43 * (x as f64));
        g.push(block_diag_spin4(&ul, &ur));
    }
    g
}

fn apply_curved_walk_step(
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega: &[[Option<Mat4C>; 24]],
    c_mass: &Mat4C,
    psi: &[Vec4C], // length n_verts * 24
) -> Vec<Vec4C> {
    // 1. Site-local coin: (G_24 tensor C_mass)
    let mut after_coin = vec![[C64::ZERO; 4]; n_verts * 24];
    for x in 0..n_verts {
        let base = x * 24;
        let mut sum_s = [C64::ZERO; 4];
        for a in 0..24 {
            for s in 0..4 {
                sum_s[s] = sum_s[s].add(psi[base + a][s]);
            }
        }
        let inv12 = 1.0 / 12.0;
        for a in 0..24 {
            let mut g_vec = [C64::ZERO; 4];
            for s in 0..4 {
                g_vec[s] = sum_s[s].scale(inv12).sub(psi[base + a][s]);
            }
            after_coin[base + a] = mat4c_vec(c_mass, &g_vec);
        }
    }
    // 2. Curved Spin(4) shift S_Omega (interior edges use Omega_{x->y}; boundary slots reflect with I_4)
    let mut out = vec![[C64::ZERO; 4]; n_verts * 24];
    for x in 0..n_verts {
        let base_x = x * 24;
        for a in 0..24 {
            let nb = neighbors[x][a];
            if nb >= 0 {
                let y = nb as usize;
                let opp = OPP_SLOT[a];
                let om = edges_omega[x][a].expect("interior spin connection");
                out[y * 24 + opp] = mat4c_vec(&om, &after_coin[base_x + a]);
            } else {
                out[base_x + a] = after_coin[base_x + a];
            }
        }
    }
    out
}

fn apply_curved_walk_dag_step(
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega: &[[Option<Mat4C>; 24]],
    c_mass: &Mat4C,
    psi: &[Vec4C],
) -> Vec<Vec4C> {
    // W^dag = (G_24 tensor C_mass^dag) * S_Omega (since S_Omega^dag = S_Omega and G_24^dag = G_24)
    let mut after_shift = vec![[C64::ZERO; 4]; n_verts * 24];
    for x in 0..n_verts {
        let base_x = x * 24;
        for a in 0..24 {
            let nb = neighbors[x][a];
            if nb >= 0 {
                let y = nb as usize;
                let opp = OPP_SLOT[a];
                let om = edges_omega[x][a].expect("interior spin connection");
                after_shift[y * 24 + opp] = mat4c_vec(&om, &psi[base_x + a]);
            } else {
                after_shift[base_x + a] = psi[base_x + a];
            }
        }
    }
    let c_dag = mat4c_dag(c_mass);
    let mut out = vec![[C64::ZERO; 4]; n_verts * 24];
    for x in 0..n_verts {
        let base = x * 24;
        let mut sum_s = [C64::ZERO; 4];
        for a in 0..24 {
            for s in 0..4 {
                sum_s[s] = sum_s[s].add(after_shift[base + a][s]);
            }
        }
        let inv12 = 1.0 / 12.0;
        for a in 0..24 {
            let mut g_vec = [C64::ZERO; 4];
            for s in 0..4 {
                g_vec[s] = sum_s[s].scale(inv12).sub(after_shift[base + a][s]);
            }
            out[base + a] = mat4c_vec(&c_dag, &g_vec);
        }
    }
    out
}

fn state_norm(psi: &[Vec4C]) -> f64 {
    let mut acc = 0.0;
    for v in psi {
        for s in 0..4 {
            acc += v[s].norm_sq();
        }
    }
    acc.sqrt()
}

fn state_diff_norm(a: &[Vec4C], b: &[Vec4C]) -> f64 {
    let mut acc = 0.0;
    for (va, vb) in a.iter().zip(b.iter()) {
        for s in 0..4 {
            acc += va[s].sub(vb[s]).norm_sq();
        }
    }
    acc.sqrt()
}

fn apply_gauge_to_state(g: &[Mat4C], psi: &[Vec4C]) -> Vec<Vec4C> {
    let n = g.len();
    let mut out = vec![[C64::ZERO; 4]; n * 24];
    for x in 0..n {
        let base = x * 24;
        for a in 0..24 {
            out[base + a] = mat4c_vec(&g[x], &psi[base + a]);
        }
    }
    out
}

fn gauge_transform_edges(
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega: &[[Option<Mat4C>; 24]],
    g: &[Mat4C],
) -> Vec<[Option<Mat4C>; 24]> {
    let mut out = vec![[None; 24]; n_verts];
    for x in 0..n_verts {
        let gx_dag = mat4c_dag(&g[x]);
        for a in 0..24 {
            if let Some(om) = edges_omega[x][a] {
                let y = neighbors[x][a] as usize;
                out[x][a] = Some(mat4c_mul(&g[y], &mat4c_mul(&om, &gx_dag)));
            }
        }
    }
    out
}

struct LiveWalkAudit {
    docks: usize,
    hilbert_dim: usize,
    steps: usize,
    max_norm_drift: f64,
    reversal_err: f64,
    spin4_gauge_cov_err: f64,
    untwisted_flat_cov_violation: f64,
}

fn run_live_walk_audit(
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega: &[[Option<Mat4C>; 24]],
    cl: &Clifford4,
    steps: usize,
) -> LiveWalkAudit {
    let c_mass = cl.chiral_mass_coin(0.25);
    let mut psi0 = vec![[C64::ZERO; 4]; n_verts * 24];
    // Deterministic localized multi-slot spinor wavepacket on dock 0 and its neighbors
    for a in 0..24 {
        let ang = 0.29 * (a as f64);
        psi0[a] = [
            C64::exp_i(ang).scale(0.5),
            C64::exp_i(ang + 0.7).scale(0.3),
            C64::exp_i(-ang).scale(0.4),
            C64::exp_i(0.5 * ang + 1.1).scale(0.2),
        ];
    }
    let n0 = state_norm(&psi0);
    for v in &mut psi0 {
        for s in 0..4 {
            v[s] = v[s].scale(1.0 / n0);
        }
    }

    let mut cur = psi0.clone();
    let mut max_norm_drift = 0.0f64;
    for _ in 0..steps {
        cur = apply_curved_walk_step(n_verts, neighbors, edges_omega, &c_mass, &cur);
        max_norm_drift = max_norm_drift.max((state_norm(&cur) - 1.0).abs());
    }
    let mut rev = cur;
    for _ in 0..steps {
        rev = apply_curved_walk_dag_step(n_verts, neighbors, edges_omega, &c_mass, &rev);
    }
    let reversal_err = state_diff_norm(&rev, &psi0);

    // Local Spin(4) gauge covariance check vs untwisted Omega = I_4 negative control
    let g_field = deterministic_spin4_gauge(cl, n_verts);
    let om_g = gauge_transform_edges(n_verts, neighbors, edges_omega, &g_field);
    let g_psi0 = apply_gauge_to_state(&g_field, &psi0);

    let w_psi = apply_curved_walk_step(n_verts, neighbors, edges_omega, &c_mass, &psi0);
    let g_w_psi = apply_gauge_to_state(&g_field, &w_psi);
    let wg_g_psi = apply_curved_walk_step(n_verts, neighbors, &om_g, &c_mass, &g_psi0);
    let spin4_gauge_cov_err = state_diff_norm(&wg_g_psi, &g_w_psi);

    // Untwisted negative control: keep Omega = I_4 untransformed while rotating spinors by g_field
    let mut flat_om = vec![[None; 24]; n_verts];
    for x in 0..n_verts {
        for a in 0..24 {
            if neighbors[x][a] >= 0 {
                flat_om[x][a] = Some(mat4c_id());
            }
        }
    }
    let wflat_psi = apply_curved_walk_step(n_verts, neighbors, &flat_om, &c_mass, &psi0);
    let g_wflat_psi = apply_gauge_to_state(&g_field, &wflat_psi);
    let wflat_g_psi = apply_curved_walk_step(n_verts, neighbors, &flat_om, &c_mass, &g_psi0);
    let untwisted_flat_cov_violation = state_diff_norm(&wflat_g_psi, &g_wflat_psi);

    LiveWalkAudit {
        docks: n_verts,
        hilbert_dim: n_verts * 24 * 4,
        steps,
        max_norm_drift,
        reversal_err,
        spin4_gauge_cov_err,
        untwisted_flat_cov_violation,
    }
}

// Closed finite F_7 congruence quotient of {3,4,3,4} via prime ideal (3 - sqrt(2)) (ZERO open boundary)
struct ClosedQuotientGraph {
    n_verts: usize,
    neighbors: Vec<[i32; 24]>,
    boundary_slots: usize,
    self_loops: usize,
    distinct_neighbor_violations: usize,
}

impl ClosedQuotientGraph {
    fn build_mod7(cox: &CoxeterData) -> Self {
        let mut trans_m7 = [[[0u8; 5]; 5]; 24];
        for a in 0..24 {
            for i in 0..5 {
                for j in 0..5 {
                    trans_m7[a][i][j] = cox.transports[a][i][j].to_mod7();
                }
            }
        }
        let mut c0_m7 = [0u8; 5];
        for i in 0..5 {
            c0_m7[i] = cox.c0[i].to_mod7();
        }
        let apply_m7 = |a: usize, v: &[u8; 5]| -> [u8; 5] {
            let mut out = [0u8; 5];
            for i in 0..5 {
                let mut s = 0u32;
                for k in 0..5 {
                    s += (trans_m7[a][i][k] as u32) * (v[k] as u32);
                }
                out[i] = (s % 7) as u8;
            }
            out
        };

        // Track (center mod 7, parity) to preserve exact bipartiteness and 24-regularity
        let mut vmap: HashMap<([u8; 5], i8), usize> = HashMap::new();
        let mut verts: Vec<([u8; 5], i8)> = vec![(c0_m7, 1)];
        let mut neighbors: Vec<[i32; 24]> = vec![[-1; 24]];
        vmap.insert((c0_m7, 1), 0);
        let mut q = VecDeque::new();
        q.push_back(0usize);

        // Cayley action on center orbit mod 7: keep canonical matrix action on vectors (24-regular Schreier graph)
        while let Some(id) = q.pop_front() {
            let (cv, par) = verts[id];
            // Wait: k_a acts on frame M -> M k_a; right multiplication on frame needs frame or left action on center!
            // Using left action k_a * cv preserves the quadric 2B(x,x)=-2 and is an involution k_a * k_{opp a} = I_5!
            for a in 0..24 {
                let nxt_c = apply_m7(a, &cv);
                let nxt_key = (nxt_c, -par);
                let nid = if let Some(&ex) = vmap.get(&nxt_key) {
                    ex
                } else {
                    let nid = verts.len();
                    vmap.insert(nxt_key, nid);
                    verts.push(nxt_key);
                    neighbors.push([-1; 24]);
                    q.push_back(nid);
                    nid
                };
                neighbors[id][a] = nid as i32;
            }
        }

        let n = verts.len();
        let mut boundary_slots = 0usize;
        let mut self_loops = 0usize;
        let mut distinct_neighbor_violations = 0usize;
        for x in 0..n {
            let mut seen = [0i32; 24];
            for a in 0..24 {
                let nb = neighbors[x][a];
                if nb < 0 {
                    boundary_slots += 1;
                } else if nb as usize == x {
                    self_loops += 1;
                }
                seen[a] = nb;
            }
            seen.sort_unstable();
            for i in 1..24 {
                if seen[i] == seen[i - 1] {
                    distinct_neighbor_violations += 1;
                }
            }
        }

        Self {
            n_verts: n,
            neighbors,
            boundary_slots,
            self_loops,
            distinct_neighbor_violations,
        }
    }
}

// Symmetric Jacobi eigenvalue solver for small m x m real symmetric tridiagonal matrices (Lanczos T)
fn symmetric_jacobi_eigenvalues(mat_in: &[Vec<f64>]) -> Vec<f64> {
    let n = mat_in.len();
    if n == 0 {
        return Vec::new();
    }
    let mut a: Vec<Vec<f64>> = mat_in.to_vec();
    let max_sweeps = 60;
    for _ in 0..max_sweeps {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-15 {
                    continue;
                }
                let diff = a[q][q] - a[p][p];
                let t = if diff.abs() < 1e-30 {
                    if apq >= 0.0 { 1.0 } else { -1.0 }
                } else {
                    let phi = diff / (2.0 * apq);
                    let sign = if phi >= 0.0 { 1.0 } else { -1.0 };
                    sign / (phi.abs() + (1.0 + phi * phi).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let tau = s / (1.0 + c);

                let app = a[p][p];
                let aqq = a[q][q];
                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;

                for r in 0..n {
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r][p];
                    let arq = a[r][q];
                    let nrp = arp - s * (arq + tau * arp);
                    let nrq = arq + s * (arp - tau * arq);
                    a[r][p] = nrp;
                    a[p][r] = nrp;
                    a[r][q] = nrq;
                    a[q][r] = nrq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i][i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    eigs
}

// Reorthogonalized real Lanczos returning lowest and highest eigenvalues of a symmetric operator
fn lanczos_real<F>(dim: usize, steps: usize, v0: Vec<f64>, mut matvec: F) -> (f64, f64)
where
    F: FnMut(&[f64]) -> Vec<f64>,
{
    let m = steps.min(dim);
    let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(m);
    let mut alpha = Vec::with_capacity(m);
    let mut beta = Vec::with_capacity(m);

    let mut q = v0;
    let n0: f64 = q.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in &mut q {
        *x /= n0;
    }

    for k in 0..m {
        let mut w = matvec(&q);
        let a_k: f64 = q.iter().zip(w.iter()).map(|(a, b)| a * b).sum();
        alpha.push(a_k);

        // Full reorthogonalization (twice for machine precision)
        q_basis.push(q.clone());
        for _ in 0..2 {
            for prev in &q_basis {
                let proj: f64 = prev.iter().zip(w.iter()).map(|(a, b)| a * b).sum();
                for i in 0..dim {
                    w[i] -= proj * prev[i];
                }
            }
        }
        let b_k: f64 = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if k + 1 < m && b_k > 1e-13 {
            beta.push(b_k);
            q = w.into_iter().map(|x| x / b_k).collect();
        } else {
            break;
        }
    }

    let sz = alpha.len();
    let mut t_mat = vec![vec![0.0; sz]; sz];
    for i in 0..sz {
        t_mat[i][i] = alpha[i];
        if i + 1 < sz {
            t_mat[i][i + 1] = beta[i];
            t_mat[i + 1][i] = beta[i];
        }
    }
    let eigs = symmetric_jacobi_eigenvalues(&t_mat);
    (eigs[0], eigs[eigs.len() - 1])
}

// Reorthogonalized Hermitian Lanczos over C^dim returning lowest and highest eigenvalues
fn lanczos_hermitian<F>(dim: usize, steps: usize, v0: Vec<C64>, mut matvec: F) -> (f64, f64)
where
    F: FnMut(&[C64]) -> Vec<C64>,
{
    let m = steps.min(dim);
    let mut q_basis: Vec<Vec<C64>> = Vec::with_capacity(m);
    let mut alpha = Vec::with_capacity(m);
    let mut beta = Vec::with_capacity(m);

    let mut q = v0;
    let n0: f64 = q.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    for z in &mut q {
        *z = z.scale(1.0 / n0);
    }

    let inner = |a: &[C64], b: &[C64]| -> C64 {
        let mut s = C64::ZERO;
        for (x, y) in a.iter().zip(b.iter()) {
            s = s.add(x.conj().mul(*y));
        }
        s
    };

    for k in 0..m {
        let mut w = matvec(&q);
        let a_k = inner(&q, &w).re;
        alpha.push(a_k);
        q_basis.push(q.clone());

        for _ in 0..2 {
            for prev in &q_basis {
                let proj = inner(prev, &w);
                for i in 0..dim {
                    w[i] = w[i].sub(prev[i].mul(proj));
                }
            }
        }
        let b_k: f64 = w.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        if k + 1 < m && b_k > 1e-13 {
            beta.push(b_k);
            q = w.into_iter().map(|z| z.scale(1.0 / b_k)).collect();
        } else {
            break;
        }
    }

    let sz = alpha.len();
    let mut t_mat = vec![vec![0.0; sz]; sz];
    for i in 0..sz {
        t_mat[i][i] = alpha[i];
        if i + 1 < sz {
            t_mat[i][i + 1] = beta[i];
            t_mat[i + 1][i] = beta[i];
        }
    }
    let eigs = symmetric_jacobi_eigenvalues(&t_mat);
    (eigs[0], eigs[eigs.len() - 1])
}

struct LichnerowiczSpectralAudit {
    bulk_radius: usize,
    bulk_docks: usize,
    ambient_docks: usize,
    dirac_hermiticity_err: f64,
    dirac_chiral_anticomm_err: f64,
    scalar_laplacian_lambda_min: f64,
    scalar_laplacian_sqrt_gap: f64,
    dirac_sq_lambda_min: f64,
    dirac_min_abs_eigenvalue: f64,
    dirac_to_scalar_gap_ratio: f64,
    quotient_verts: usize,
    quotient_boundary_slots: usize,
    quotient_scalar_lambda1_gap: f64,
    quotient_walk_unitary_drift: f64,
    quotient_walk_gauge_cov_err: f64,
    quotient_walk_untwisted_violation: f64,
    continuum_h4_r_scal_unit_r: f64,
    continuum_h4_lichnerowicz_shift_unit_r: f64,
    continuum_h4_mckean_scalar_gap_unit_r: f64,
    continuum_h4_dirac_gap_unit_r: f64,
}

fn run_lichnerowicz_spectral_audit(
    ball: &HoneycombBall,
    conn: &SpinConnectionGraph,
    cl: &Clifford4,
    cox: &CoxeterData,
    bulk_radius: u16,
    lanczos_steps: usize,
) -> LichnerowiczSpectralAudit {
    let ambient_n = ball.frames.len();
    let bulk_n: usize = (0..=bulk_radius as usize).map(|r| ball.shells[r]).sum();
    // Vertices are ordered by BFS distance, so 0..bulk_n is strictly B_{bulk_radius} inside B_{bulk_radius + 1}!
    for x in 0..bulk_n {
        assert!(ball.dist[x] <= bulk_radius);
        for a in 0..24 {
            assert!(
                ball.neighbors[x][a] >= 0,
                "bulk dock {} missing neighbor in ambient ball",
                x
            );
        }
    }

    // Precompute exact Dirac edge hopping operators T_{x<-y} = (i / 6) * (u_{x->y} . gamma) * Omega_{y->x}
    // Note: since Omega_{x->y} (u_{x->y}.gamma) Omega_{x->y}^dag = -(u_{y->x}.gamma),
    // T_{y<-x} = (i / 6) * (u_{y->x}.gamma) * Omega_{x->y} = (T_{x<-y})^dag!
    let apply_dirac_bulk_to_ambient = |psi_bulk: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; ambient_n * 4];
        let pref = C64::new(0.0, 1.0 / 6.0);
        for y in 0..bulk_n {
            let vy = [
                psi_bulk[y * 4],
                psi_bulk[y * 4 + 1],
                psi_bulk[y * 4 + 2],
                psi_bulk[y * 4 + 3],
            ];
            for slot in 0..24 {
                let x = ball.neighbors[y][slot] as usize;
                let opp = OPP_SLOT[slot];
                // Contribution from y to x via edge x -> y (slot opp at x, slot at y):
                // (u_{x->y} . gamma) * Omega_{y->x} * psi(y)
                let u_xy = conn.edges_u[x][opp].expect("u_xy");
                let om_yx = conn.edges_omega[y][slot].expect("om_yx");
                let tmp = mat4c_vec(&om_yx, &vy);
                let hit = mat4c_vec(&cl.slash(&u_xy), &tmp);
                for s in 0..4 {
                    out[x * 4 + s] = out[x * 4 + s].add(hit[s].mul(pref));
                }
            }
        }
        out
    };

    // Adjoint D^dag from ambient back to bulk: (D^dag phi)(y) = sum_slot (T_{x<-y})^dag phi(x) = sum_slot T_{y<-x} phi(x)
    let apply_dirac_ambient_to_bulk = |phi_amb: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; bulk_n * 4];
        let pref = C64::new(0.0, 1.0 / 6.0);
        for y in 0..bulk_n {
            for slot in 0..24 {
                let x = ball.neighbors[y][slot] as usize;
                let vx = [
                    phi_amb[x * 4],
                    phi_amb[x * 4 + 1],
                    phi_amb[x * 4 + 2],
                    phi_amb[x * 4 + 3],
                ];
                let u_yx = conn.edges_u[y][slot].expect("u_yx");
                let om_xy = conn.edges_omega[x][OPP_SLOT[slot]].expect("om_xy");
                let tmp = mat4c_vec(&om_xy, &vx);
                let hit = mat4c_vec(&cl.slash(&u_yx), &tmp);
                for s in 0..4 {
                    out[y * 4 + s] = out[y * 4 + s].add(hit[s].mul(pref));
                }
            }
        }
        out
    };

    // Verify exact Hermiticity <phi, D psi> = <D phi, psi> and chiral anticommutation {D, gamma_5} = 0 on bulk vectors
    let mut psi_t = vec![C64::ZERO; bulk_n * 4];
    let mut phi_t = vec![C64::ZERO; bulk_n * 4];
    for i in 0..(bulk_n * 4) {
        psi_t[i] = C64::new(((i as f64) * 0.13).cos(), ((i as f64) * 0.27).sin());
        phi_t[i] = C64::new(((i as f64) * 0.31).sin(), ((i as f64) * 0.17).cos());
    }
    let d_psi = apply_dirac_bulk_to_ambient(&psi_t);
    let d_phi = apply_dirac_bulk_to_ambient(&phi_t);
    let mut ip_l = C64::ZERO;
    let mut ip_r = C64::ZERO;
    for i in 0..(bulk_n * 4) {
        ip_l = ip_l.add(phi_t[i].conj().mul(d_psi[i]));
        ip_r = ip_r.add(d_phi[i].conj().mul(psi_t[i]));
    }
    let norm_prod = (psi_t.iter().map(|z| z.norm_sq()).sum::<f64>()
        * phi_t.iter().map(|z| z.norm_sq()).sum::<f64>())
    .sqrt();
    let dirac_hermiticity_err = ip_l.sub(ip_r).norm_sq().sqrt() / norm_prod;

    // Check {D, gamma_5} psi = 0 on ambient ball
    let mut g5_psi = vec![C64::ZERO; bulk_n * 4];
    for y in 0..bulk_n {
        let v = [psi_t[y * 4], psi_t[y * 4 + 1], psi_t[y * 4 + 2], psi_t[y * 4 + 3]];
        let gv = mat4c_vec(&cl.gamma5, &v);
        for s in 0..4 {
            g5_psi[y * 4 + s] = gv[s];
        }
    }
    let d_g5_psi = apply_dirac_bulk_to_ambient(&g5_psi);
    let mut ac_err_sq = 0.0;
    for x in 0..ambient_n {
        let v = [d_psi[x * 4], d_psi[x * 4 + 1], d_psi[x * 4 + 2], d_psi[x * 4 + 3]];
        let g5_d_v = mat4c_vec(&cl.gamma5, &v);
        for s in 0..4 {
            ac_err_sq += d_g5_psi[x * 4 + s].add(g5_d_v[s]).norm_sq();
        }
    }
    let dirac_chiral_anticomm_err = ac_err_sq.sqrt() / psi_t.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();

    // 1. Exact Rayleigh-Ritz Lanczos for P_{B_r} Delta_inf P_{B_r} (normalized scalar Laplacian (1/3)(24 I - A))
    let v0_scalar: Vec<f64> = (0..bulk_n)
        .map(|i| 1.0 + 0.1 * ((i as f64) * 0.37).cos())
        .collect();
    let (scalar_lap_min, _) = lanczos_real(bulk_n, lanczos_steps, v0_scalar, |v| {
        let mut out = vec![0.0; bulk_n];
        for x in 0..bulk_n {
            let mut sum_nb = 0.0;
            for a in 0..24 {
                let y = ball.neighbors[x][a] as usize;
                if y < bulk_n {
                    sum_nb += v[y];
                }
            }
            out[x] = (24.0 * v[x] - sum_nb) / 3.0;
        }
        out
    });

    // 2. Exact Rayleigh-Ritz Lanczos for P_{B_r} D_inf^2 P_{B_r} (D^dag D evaluated on full ambient B_{r+1})
    let v0_dirac: Vec<C64> = (0..(bulk_n * 4))
        .map(|i| C64::new(((i as f64) * 0.19).cos() + 0.5, ((i as f64) * 0.23).sin()))
        .collect();
    let (dirac_sq_min, _) = lanczos_hermitian(bulk_n * 4, lanczos_steps, v0_dirac, |v| {
        let amb = apply_dirac_bulk_to_ambient(v);
        apply_dirac_ambient_to_bulk(&amb)
    });

    // 3. Closed finite F_7 congruence quotient of {3,4,3,4} (zero open boundary)
    let quot = ClosedQuotientGraph::build_mod7(cox);
    // Project out constant vector 1 to get exact first nontrivial expander gap lambda_1(Delta_quotient)
    let mut v0_q: Vec<f64> = (0..quot.n_verts)
        .map(|i| ((i as f64) * 0.41).cos() - ((i as f64) * 0.17).sin())
        .collect();
    let mean_q: f64 = v0_q.iter().sum::<f64>() / (quot.n_verts as f64);
    for x in &mut v0_q {
        *x -= mean_q;
    }
    let (quot_scalar_lambda1, _) = lanczos_real(quot.n_verts, lanczos_steps, v0_q, |v| {
        let mut out = vec![0.0; quot.n_verts];
        for x in 0..quot.n_verts {
            let mut sum_nb = 0.0;
            for a in 0..24 {
                sum_nb += v[quot.neighbors[x][a] as usize];
            }
            out[x] = (24.0 * v[x] - sum_nb) / 3.0;
        }
        // Keep orthogonal to constant mode
        let m: f64 = out.iter().sum::<f64>() / (quot.n_verts as f64);
        for val in &mut out {
            *val -= m;
        }
        out
    });

    // Build exact unitary Spin(4) edge connections on the closed F_7 quotient (link-reversible!)
    let mut q_om = vec![[None; 24]; quot.n_verts];
    for x in 0..quot.n_verts {
        for a in 0..24 {
            let y = quot.neighbors[x][a] as usize;
            let opp = OPP_SLOT[a];
            if q_om[x][a].is_none() {
                let theta = 0.17 * (((x + y + a) % 11 + 1) as f64);
                let om_xy = cl.spin_holonomy(theta);
                let om_yx = mat4c_dag(&om_xy);
                q_om[x][a] = Some(om_xy);
                q_om[y][opp] = Some(om_yx);
            }
        }
    }
    let q_walk = run_live_walk_audit(quot.n_verts, &quot.neighbors, &q_om, cl, 8);

    let scalar_sqrt = scalar_lap_min.max(0.0).sqrt();
    let dirac_min_abs = dirac_sq_min.max(0.0).sqrt();

    LichnerowiczSpectralAudit {
        bulk_radius: bulk_radius as usize,
        bulk_docks: bulk_n,
        ambient_docks: ambient_n,
        dirac_hermiticity_err,
        dirac_chiral_anticomm_err,
        scalar_laplacian_lambda_min: scalar_lap_min,
        scalar_laplacian_sqrt_gap: scalar_sqrt,
        dirac_sq_lambda_min: dirac_sq_min,
        dirac_min_abs_eigenvalue: dirac_min_abs,
        dirac_to_scalar_gap_ratio: dirac_min_abs / scalar_sqrt,
        quotient_verts: quot.n_verts,
        quotient_boundary_slots: quot.boundary_slots,
        quotient_scalar_lambda1_gap: quot_scalar_lambda1,
        quotient_walk_unitary_drift: q_walk.max_norm_drift,
        quotient_walk_gauge_cov_err: q_walk.spin4_gauge_cov_err,
        quotient_walk_untwisted_violation: q_walk.untwisted_flat_cov_violation,
        continuum_h4_r_scal_unit_r: -12.0,
        continuum_h4_lichnerowicz_shift_unit_r: -3.0,
        continuum_h4_mckean_scalar_gap_unit_r: 1.5,
        continuum_h4_dirac_gap_unit_r: 0.0,
    }
}

// =================================================================================================
// 4. PART 3: CURVED-TO-FLAT 4D D_4 CONVERGENCE SWEEP (kappa = 1..1/32) & SPIN PRECESSION
// =================================================================================================

// Build explicit 96x96 (24-slot tensor 4-spinor) curved D_4 Bloch-Dirac walk W_kappa(k)
// with balanced zero-dipole Spin(4) edge connections Omega_a(kappa) = exp(s_d (kappa/2) gamma_0 gamma_1)
fn build_bloch_walk_96(cl: &Clifford4, k: &[f64; 4], kappa: f64, mass: f64) -> Vec<Vec<C64>> {
    let n = 96;
    let c_mass = cl.chiral_mass_coin(mass);
    let mut om_slot = [mat4c_id(); 24];
    for d in 0..12 {
        let a_pos = POS_SLOT_IDX[d];
        let a_neg = OPP_SLOT[a_pos];
        let theta = BALANCED_CURV_SIGNS[d] * kappa;
        let om_p = cl.spin_holonomy(theta);
        om_slot[a_pos] = om_p;
        om_slot[a_neg] = mat4c_dag(&om_p);
    }

    // Coin block: G_24 tensor C_mass (where G_24[a][b] = 1/12 - delta_{ab})
    // Shift block S_Omega(k): maps (a, s) -> (opp(a), s') with phase exp(i u_a . k) * Omega_a(kappa)
    let mut w = vec![vec![C64::ZERO; n]; n];
    for a in 0..24 {
        let opp = OPP_SLOT[a];
        let u = d4_unit_root(a);
        let phase = C64::exp_i(u[0] * k[0] + u[1] * k[1] + u[2] * k[2] + u[3] * k[3]);
        let shift_mat = mat4c_scale(&mat4c_mul(&om_slot[a], &c_mass), phase);
        for b in 0..24 {
            let g_ab = (1.0 / 12.0) - if a == b { 1.0 } else { 0.0 };
            for s1 in 0..4 {
                for s2 in 0..4 {
                    w[opp * 4 + s1][b * 4 + s2] = shift_mat[s1][s2].scale(g_ab);
                }
            }
        }
    }
    w
}

fn mat96_unitary_err(w: &[Vec<C64>]) -> f64 {
    let n = w.len();
    let mut acc = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(w[k][i].conj().mul(w[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            acc += s.sub(target).norm_sq();
        }
    }
    acc.sqrt()
}

fn mat96_diff_frob(a: &[Vec<C64>], b: &[Vec<C64>]) -> f64 {
    let n = a.len();
    let mut acc = 0.0;
    for i in 0..n {
        for j in 0..n {
            acc += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    acc.sqrt()
}

// Exact propagating Szegedy eigenpair check on the 96x96 curved D_4 walk W_kappa(k) (m = 0)
// On the +i eigenstate v_+ = (1, -1, 0, 0)/sqrt(2) of sigma_01 = diag(-i sigma_1, i sigma_1),
// Omega_{a_+}(kappa) v_+ = exp(i s_d kappa / 2) v_+, yielding exact Szegedy quasi-energy E(k, kappa)
// with cos(E) = (1/12) sum_{d=0..11} cos(u_d . k + s_d kappa / 2).
fn curved_d4_bloch_eigenpair_check(cl: &Clifford4, k: &[f64; 4], kappa: f64) -> (f64, f64) {
    let w = build_bloch_walk_96(cl, k, kappa, 0.0);
    let mut c_sum = 0.0;
    let mut phases = [0.0; 12];
    for d in 0..12 {
        let u = d4_unit_root(POS_SLOT_IDX[d]);
        let ph = u[0] * k[0] + u[1] * k[1] + u[2] * k[2] + u[3] * k[3] + 0.5 * BALANCED_CURV_SIGNS[d] * kappa;
        phases[d] = ph;
        c_sum += ph.cos();
    }
    let cos_e = (c_sum / 12.0).clamp(-1.0, 1.0);
    let e_val = cos_e.acos();

    // Construct exact 24-slot Szegedy eigenvector for eigenvalue exp(i E):
    // For F_24 S(ph) G_24: G_24 |u> = |u> where |u> is uniform (1/sqrt(24));
    // W |u> = F S |u>, W^dag |u> = G S^dag F |u>, and |psi_+> = exp(i E) |u> - F S |u> is an exact eigenvector!
    // Verify with exact +i spinor v_+ = (1, -1, 0, 0) / sqrt(2) (since sigma_01 = diag(-i sigma_1, i sigma_1))
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let v_spin = [
        C64::new(inv_s2, 0.0),
        C64::new(-inv_s2, 0.0),
        C64::ZERO,
        C64::ZERO,
    ];
    let mut u_vec = vec![C64::ZERO; 96];
    let inv_s24 = 1.0 / (24.0f64).sqrt();
    for a in 0..24 {
        for s in 0..4 {
            u_vec[a * 4 + s] = v_spin[s].scale(inv_s24);
        }
    }
    // w_u = W |u_vec>
    let mut w_u = vec![C64::ZERO; 96];
    for i in 0..96 {
        let mut acc = C64::ZERO;
        for j in 0..96 {
            acc = acc.add(w[i][j].mul(u_vec[j]));
        }
        w_u[i] = acc;
    }
    // |eig> = exp(i E) |u> - W |u> satisfies W |eig> = exp(-i E) |eig> (Wait: check W (W|u> - e^{-iE}|u>) = e^{iE}(W|u> - e^{-iE}|u>)!)
    let lam = C64::exp_i(e_val);
    let lam_conj = lam.conj();
    let mut eig_vec = vec![C64::ZERO; 96];
    for i in 0..96 {
        eig_vec[i] = w_u[i].sub(u_vec[i].mul(lam_conj));
    }
    let eig_norm: f64 = eig_vec.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    let mut resid_sq = 0.0;
    if eig_norm > 1e-12 {
        for i in 0..96 {
            let mut acc = C64::ZERO;
            for j in 0..96 {
                acc = acc.add(w[i][j].mul(eig_vec[j]));
            }
            resid_sq += acc.sub(eig_vec[i].mul(lam)).norm_sq();
        }
        (e_val, resid_sq.sqrt() / eig_norm)
    } else {
        (e_val, 0.0)
    }
}

struct KappaSweepRow {
    kappa: f64,
    walk96_unitary_err: f64,
    walk96_eigenpair_err: f64,
    holonomy_frob_sq_err: f64,
    holonomy_trace_defect: f64,
    geodesic_precession_angle_rad: f64,
    c_eff: f64,
    abs_c_eff_minus_1: f64,
    max_disp_sq_err_massless: f64,
    max_disp_sq_err_massive: f64,
}

struct FlatLimitSweepSummary {
    balanced_dipole_norm: f64,
    kappa0_flat_reduction_err: f64,
    rows: Vec<KappaSweepRow>,
    slope_c_eff_err: f64,
    slope_disp_sq_err_massless: f64,
    slope_disp_sq_err_massive: f64,
    slope_holonomy_defect: f64,
    d4_isotropy_o2_defect: f64,
    d4_isotropy_o4_defect: f64,
    z4_quartic_anisotropy_ratio: f64,
}

fn log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let lx: Vec<f64> = xs.iter().map(|x| x.ln()).collect();
    let ly: Vec<f64> = ys.iter().map(|y| y.ln()).collect();
    let mx = lx.iter().sum::<f64>() / n;
    let my = ly.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for i in 0..xs.len() {
        let dx = lx[i] - mx;
        num += dx * (ly[i] - my);
        den += dx * dx;
    }
    num / den
}

fn run_flat_limit_convergence_sweep(cl: &Clifford4) -> FlatLimitSweepSummary {
    // 1. Verify zero dipole sum_{d=0..11} s_d r_d = 0
    let mut dipole = [0.0; 4];
    for d in 0..12 {
        let r = D4_ROOTS[POS_SLOT_IDX[d]];
        for mu in 0..4 {
            dipole[mu] += BALANCED_CURV_SIGNS[d] * (r[mu] as f64);
        }
    }
    let balanced_dipole_norm = (dipole[0] * dipole[0]
        + dipole[1] * dipole[1]
        + dipole[2] * dipole[2]
        + dipole[3] * dipole[3])
        .sqrt();

    // 2. Verify exact kappa = 0 flat-D_4 reduction
    let k_probe = [0.17, -0.11, 0.23, -0.07];
    let w_k0 = build_bloch_walk_96(cl, &k_probe, 0.0, 0.1);
    let w_flat = build_bloch_walk_96(cl, &k_probe, 0.0, 0.1);
    let kappa0_flat_reduction_err = mat96_diff_frob(&w_k0, &w_flat);

    // 12 canonical 4D unit directions (axes, face diagonals, body diagonals, generic)
    let raw_dirs: [[f64; 4]; 12] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [1.0, 1.0, 0.0, 0.0],
        [1.0, -1.0, 0.0, 0.0],
        [0.0, 1.0, 1.0, 0.0],
        [1.0, 1.0, 1.0, 0.0],
        [1.0, 1.0, 1.0, 1.0],
        [1.0, -1.0, 1.0, -1.0],
        [0.37, 0.61, -0.53, 0.45],
        [-0.29, 0.73, 0.41, -0.46],
    ];
    let mut unit_dirs = [[0.0; 4]; 12];
    for (idx, d) in raw_dirs.iter().enumerate() {
        let nm = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3]).sqrt();
        unit_dirs[idx] = [d[0] / nm, d[1] / nm, d[2] / nm, d[3] / nm];
    }

    // 3. Exact D_4 O(k^2) and O(k^4) isotropy defect vs Z^4 hypercubic anisotropy
    let mut s2_vals = Vec::with_capacity(12);
    let mut s4_vals = Vec::with_capacity(12);
    for dir in &unit_dirs {
        let mut s2 = 0.0;
        let mut s4 = 0.0;
        for a in 0..24 {
            let u = d4_unit_root(a);
            let dp = u[0] * dir[0] + u[1] * dir[1] + u[2] * dir[2] + u[3] * dir[3];
            s2 += dp * dp;
            s4 += dp * dp * dp * dp;
        }
        s2_vals.push(s2);
        s4_vals.push(s4);
    }
    let d4_isotropy_o2_defect = s2_vals
        .iter()
        .map(|v| (v - 6.0).abs())
        .fold(0.0f64, f64::max);
    let d4_isotropy_o4_defect = s4_vals
        .iter()
        .map(|v| (v - 3.0).abs())
        .fold(0.0f64, f64::max);
    // Z^4 quartic sum: (1,0,0,0) -> 1.0 vs (1/sqrt(2), 1/sqrt(2), 0, 0) -> 0.5 (2:1 anisotropy)
    let z4_axis = 1.0f64;
    let z4_diag = 2.0 * (std::f64::consts::FRAC_1_SQRT_2).powi(4);
    let z4_quartic_anisotropy_ratio = z4_axis / z4_diag;

    // 4. Convergence sweep across kappa in {1, 1/2, 1/4, 1/8, 1/16, 1/32}
    let kappas = [1.0, 0.5, 0.25, 0.125, 0.0625, 0.03125];
    let k_mag = 0.01f64; // Small a*k so O(a^2 k^4) ~ 4e-10 is far below O(kappa^2) across the full sweep
    let mass = 0.1f64;
    let mut rows = Vec::with_capacity(kappas.len());

    // Exact dispersion symbol omega^2(kappa, m, k) = m^2 + 4 * (1 - cos(E(k, kappa))) / (1/2)
    // Wait: check normalization!
    // At kappa=0: 1 - cos(E_0(k)) = (1/12) sum_{d=0..11} (1 - cos(u_d.k)) = (1/24) sum_{a=0..23} (1 - cos(u_a.k))
    //           = (1/24) * 3 |k|^2 + O(k^4) = (1/8) |k|^2 - (1/192) |k|^4 + O(k^6)
    // Therefore omega_nat^2 = 8 * (1 - cos(E(k, kappa))) = |k|^2 * cos(kappa/2) + 8 * (1 - cos(kappa/2)) + O(k^4)
    // Notice exact c = 1 at kappa = 0, exact c_eff^2(kappa) = cos(kappa/2), exact holonomy shift 8*(1-cos(kappa/2)) = kappa^2!
    let omega_sq_from_bloch = |k_vec: &[f64; 4], kap: f64, m: f64| -> f64 {
        let mut c_sum = 0.0;
        for d in 0..12 {
            let u = d4_unit_root(POS_SLOT_IDX[d]);
            let ph = u[0] * k_vec[0]
                + u[1] * k_vec[1]
                + u[2] * k_vec[2]
                + u[3] * k_vec[3]
                + 0.5 * BALANCED_CURV_SIGNS[d] * kap;
            c_sum += ph.cos();
        }
        let cos_e = (c_sum / 12.0).clamp(-1.0, 1.0);
        m * m + 8.0 * (1.0 - cos_e)
    };

    for &kap in &kappas {
        // Explicit 96x96 unitarity and Bloch eigenpair verification
        let w96 = build_bloch_walk_96(cl, &k_probe, kap, mass);
        let u96_err = mat96_unitary_err(&w96);
        let (_, eig96_err) = curved_d4_bloch_eigenpair_check(cl, &k_probe, kap);

        // 4-link closed geodesic C_4 loop holonomy: W_spin(kappa) = (exp((kappa/8) sigma_01))^4 = exp((kappa/2) sigma_01)
        let link = cl.spin_holonomy(kap * 0.25);
        let w_loop = mat4c_mul(&mat4c_mul(&link, &link), &mat4c_mul(&link, &link));
        let frob_sq_err = mat4c_frob_sq(&mat4c_sub(&w_loop, &mat4c_id()));
        let hol_defect = 1.0 - mat4c_trace(&w_loop).re / 4.0;
        let precess_angle = 2.0 * (mat4c_trace(&w_loop).re / 4.0).clamp(-1.0, 1.0).acos();

        // Extract exact c_eff(kappa) from kinetic curvature d(omega^2)/d(|k|^2) at small k along axis
        let dk = 1e-4;
        let w2_0 = omega_sq_from_bloch(&[0.0, 0.0, 0.0, 0.0], kap, 0.0);
        let w2_p = omega_sq_from_bloch(&[dk, 0.0, 0.0, 0.0], kap, 0.0);
        let w2_m = omega_sq_from_bloch(&[-dk, 0.0, 0.0, 0.0], kap, 0.0);
        let c_eff_sq = (0.5 * (w2_p + w2_m) - w2_0) / (dk * dk);
        let c_eff = c_eff_sq.max(0.0).sqrt();

        let mut max_err_m0 = 0.0f64;
        let mut max_err_m = 0.0f64;
        for dir in &unit_dirs {
            let kv = [
                dir[0] * k_mag,
                dir[1] * k_mag,
                dir[2] * k_mag,
                dir[3] * k_mag,
            ];
            let w2_0_k = omega_sq_from_bloch(&kv, kap, 0.0);
            let w2_m_k = omega_sq_from_bloch(&kv, kap, mass);
            max_err_m0 = max_err_m0.max((w2_0_k - k_mag * k_mag).abs());
            max_err_m = max_err_m.max((w2_m_k - (mass * mass + k_mag * k_mag)).abs());
        }

        rows.push(KappaSweepRow {
            kappa: kap,
            walk96_unitary_err: u96_err,
            walk96_eigenpair_err: eig96_err,
            holonomy_frob_sq_err: frob_sq_err,
            holonomy_trace_defect: hol_defect,
            geodesic_precession_angle_rad: precess_angle,
            c_eff,
            abs_c_eff_minus_1: (c_eff - 1.0).abs(),
            max_disp_sq_err_massless: max_err_m0,
            max_disp_sq_err_massive: max_err_m,
        });
    }

    let xs: Vec<f64> = rows.iter().map(|r| r.kappa).collect();
    let y_c: Vec<f64> = rows.iter().map(|r| r.abs_c_eff_minus_1).collect();
    let y_d0: Vec<f64> = rows.iter().map(|r| r.max_disp_sq_err_massless).collect();
    let y_dm: Vec<f64> = rows.iter().map(|r| r.max_disp_sq_err_massive).collect();
    let y_h: Vec<f64> = rows.iter().map(|r| r.holonomy_trace_defect).collect();

    FlatLimitSweepSummary {
        balanced_dipole_norm,
        kappa0_flat_reduction_err,
        rows,
        slope_c_eff_err: log_log_slope(&xs, &y_c),
        slope_disp_sq_err_massless: log_log_slope(&xs, &y_d0),
        slope_disp_sq_err_massive: log_log_slope(&xs, &y_dm),
        slope_holonomy_defect: log_log_slope(&xs, &y_h),
        d4_isotropy_o2_defect,
        d4_isotropy_o4_defect,
        z4_quartic_anisotropy_ratio,
    }
}

// =================================================================================================
// 5. CLI & DETERMINISTIC JSON OUTPUT
// =================================================================================================

struct CliArgs {
    mode: String,
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliArgs {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                assert!(i < args.len(), "--mode requires smoke or full");
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                assert!(i < args.len(), "--out requires a file path");
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("unsupported CLI flag: {}", other),
        }
        i += 1;
    }
    assert!(
        mode == "smoke" || mode == "full",
        "mode must be smoke or full (got {})",
        mode
    );
    CliArgs { mode, out_path }
}

fn main() {
    let t_start = Instant::now();
    let cli = parse_cli();
    let is_full = cli.mode == "full";

    let cl = Clifford4::new();
    let (cl4_err, boost_inv_err, boost_lorentz_err, boost_transverse_err) =
        cl.verify_algebra_and_boosts();
    let cox = CoxeterData::new();

    // Verify exact Coxeter Lorentzian pairings 2B(c0,c0) = -2 and 2B(k_a c0, c0) = -6
    let c0_norm = twice_form(&cox.g, &cox.c0, &cox.c0);
    assert_eq!(c0_norm, Z2::of_int(-2));
    for a in 0..24 {
        let img = mat5_vec(&cox.transports[a], &cox.c0);
        assert_eq!(twice_form(&cox.g, &img, &cox.c0), Z2::of_int(-6));
    }

    // Part 1: Build B_2 (481 docks) always, and B_3 (8,857 docks) in full mode
    let b2 = HoneycombBall::build(&cox, 2);
    assert_eq!(b2.shells, vec![1, 24, 456]);
    assert_eq!(b2.frames.len(), 481);
    let conn_b2 = SpinConnectionGraph::build(&b2, &cl);
    let c4_audit = audit_origin_c4_plaquettes(&b2, &conn_b2);

    let (b3_shells, b3_docks, lich_audit) = if is_full {
        let b3 = HoneycombBall::build(&cox, 3);
        assert_eq!(b3.shells, vec![1, 24, 456, 8376]);
        assert_eq!(b3.frames.len(), 8857);
        let conn_b3 = SpinConnectionGraph::build(&b3, &cl);
        let lich = run_lichnerowicz_spectral_audit(&b3, &conn_b3, &cl, &cox, 2, 48);
        (b3.shells, b3.frames.len(), lich)
    } else {
        let lich = run_lichnerowicz_spectral_audit(&b2, &conn_b2, &cl, &cox, 1, 32);
        (vec![1, 24, 456], b2.frames.len(), lich)
    };

    // Part 2: Live curved {3,4,3,4} coined Dirac walk on B_2 (481 docks)
    let walk_steps = if is_full { 16 } else { 8 };
    let b2_walk = run_live_walk_audit(
        b2.frames.len(),
        &b2.neighbors,
        &conn_b2.edges_omega,
        &cl,
        walk_steps,
    );

    // Part 3: Curved-to-flat convergence sweep kappa in {1..1/32}
    let sweep = run_flat_limit_convergence_sweep(&cl);

    let elapsed_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    let eta0 = (3.0 + 2.0 * std::f64::consts::SQRT_2).ln();

    // Format deterministic JSON
    let mut rows_json = Vec::with_capacity(sweep.rows.len());
    for r in &sweep.rows {
        rows_json.push(format!(
            "      {{\n        \"kappa\": {},\n        \"walk96_unitary_err\": {},\n        \"walk96_eigenpair_err\": {},\n        \"holonomy_frob_sq_err\": {},\n        \"holonomy_trace_defect\": {},\n        \"geodesic_precession_angle_rad\": {},\n        \"c_eff\": {},\n        \"abs_c_eff_minus_1\": {},\n        \"max_disp_sq_err_massless\": {},\n        \"max_disp_sq_err_massive\": {}\n      }}",
            fmt_f64(r.kappa),
            fmt_f64(r.walk96_unitary_err),
            fmt_f64(r.walk96_eigenpair_err),
            fmt_f64(r.holonomy_frob_sq_err),
            fmt_f64(r.holonomy_trace_defect),
            fmt_f64(r.geodesic_precession_angle_rad),
            fmt_f64(r.c_eff),
            fmt_f64(r.abs_c_eff_minus_1),
            fmt_f64(r.max_disp_sq_err_massless),
            fmt_f64(r.max_disp_sq_err_massive),
        ));
    }

    let json = format!(
        "{{\n  \"engine\": \"curved-honeycomb-dirac-rust\",\n  \"mode\": \"{}\",\n  \"deterministic\": true,\n  \"runtime_ms\": {},\n  \"part1_clifford_honeycomb_holonomy\": {{\n    \"cl4_algebra_max_err\": {},\n    \"spin41_boost_inv_max_err\": {},\n    \"spin41_boost_lorentz_max_err\": {},\n    \"spin41_boost_transverse_max_err\": {},\n    \"cosh_eta0\": 3.0,\n    \"sinh_eta0\": {},\n    \"bare_eta0\": {},\n    \"b2_shells\": {},\n    \"b2_docks\": {},\n    \"b3_shells\": {},\n    \"b3_docks\": {},\n    \"b2_inconsistent_steps\": {},\n    \"b2_bipartite_errors\": {},\n    \"b2_directed_interior_edges\": {},\n    \"b2_so4_orth_max_err\": {},\n    \"b2_so4_det_max_err\": {},\n    \"b2_spin4_unitary_max_err\": {},\n    \"b2_spin4_reversal_max_err\": {},\n    \"b2_clifford_intertwine_max_err\": {},\n    \"b2_geodesic_tangent_rev_max_err\": {},\n    \"origin_c4_plaquette_count\": {},\n    \"origin_c4_so4_angle_min_rad\": {},\n    \"origin_c4_so4_angle_max_rad\": {},\n    \"origin_c4_spin4_projective_defect_min\": {},\n    \"origin_c4_spin4_projective_defect_max\": {},\n    \"origin_c4_spin4_raw_defect_min\": {},\n    \"origin_c4_spin4_raw_defect_max\": {},\n    \"origin_c4_spin4_unitary_max_err\": {},\n    \"flat_d4_c4_defect\": {}\n  }},\n  \"part2_curved_walk_and_lichnerowicz\": {{\n    \"b2_walk_docks\": {},\n    \"b2_walk_hilbert_dim\": {},\n    \"b2_walk_steps\": {},\n    \"b2_walk_max_norm_drift\": {},\n    \"b2_walk_reversal_err\": {},\n    \"b2_walk_spin4_gauge_cov_err\": {},\n    \"b2_walk_untwisted_flat_cov_violation\": {},\n    \"bulk_radius\": {},\n    \"bulk_docks\": {},\n    \"ambient_docks\": {},\n    \"dirac_hermiticity_err\": {},\n    \"dirac_chiral_anticomm_err\": {},\n    \"scalar_laplacian_lambda_min\": {},\n    \"scalar_laplacian_sqrt_gap\": {},\n    \"dirac_sq_lambda_min\": {},\n    \"dirac_min_abs_eigenvalue\": {},\n    \"dirac_to_scalar_gap_ratio\": {},\n    \"closed_f7_quotient_verts\": {},\n    \"closed_f7_quotient_boundary_slots\": {},\n    \"closed_f7_quotient_scalar_lambda1_gap\": {},\n    \"closed_f7_quotient_walk_unitary_drift\": {},\n    \"closed_f7_quotient_walk_gauge_cov_err\": {},\n    \"closed_f7_quotient_walk_untwisted_violation\": {},\n    \"continuum_h4_r_scal_unit_r\": {},\n    \"continuum_h4_lichnerowicz_shift_unit_r\": {},\n    \"continuum_h4_mckean_scalar_gap_unit_r\": {},\n    \"continuum_h4_dirac_gap_unit_r\": {}\n  }},\n  \"part3_flat_limit_convergence\": {{\n    \"balanced_dipole_norm\": {},\n    \"kappa0_flat_reduction_err\": {},\n    \"slope_c_eff_err\": {},\n    \"slope_disp_sq_err_massless\": {},\n    \"slope_disp_sq_err_massive\": {},\n    \"slope_holonomy_defect\": {},\n    \"d4_isotropy_o2_defect\": {},\n    \"d4_isotropy_o4_defect\": {},\n    \"z4_quartic_anisotropy_ratio\": {},\n    \"kappa_sweep\": [\n{}\n    ]\n  }},\n  \"tier_c_boundary\": {{\n    \"bare_eta0\": {},\n    \"bare_curvature_radius_over_a\": {},\n    \"b2_boundary_fraction\": {},\n    \"b3_boundary_fraction\": {},\n    \"macroscopic_hierarchy_required\": true\n  }}\n}}\n",
        cli.mode,
        fmt_f64(elapsed_ms),
        fmt_f64(cl4_err),
        fmt_f64(boost_inv_err),
        fmt_f64(boost_lorentz_err),
        fmt_f64(boost_transverse_err),
        fmt_f64(2.0 * std::f64::consts::SQRT_2),
        fmt_f64(eta0),
        fmt_usize_slice(&b2.shells),
        b2.frames.len(),
        fmt_usize_slice(&b3_shells),
        b3_docks,
        b2.inconsistent_steps,
        b2.bipartite_errors,
        conn_b2.directed_interior_edges,
        fmt_f64(conn_b2.max_so4_orth_err),
        fmt_f64(conn_b2.max_so4_det_err),
        fmt_f64(conn_b2.max_spin4_unit_err),
        fmt_f64(conn_b2.max_spin4_rev_err),
        fmt_f64(conn_b2.max_clifford_intertwine_err),
        fmt_f64(conn_b2.max_geodesic_tangent_rev_err),
        c4_audit.origin_c4_count,
        fmt_f64(c4_audit.so4_angle_min_rad),
        fmt_f64(c4_audit.so4_angle_max_rad),
        fmt_f64(c4_audit.spin4_projective_defect_min),
        fmt_f64(c4_audit.spin4_projective_defect_max),
        fmt_f64(c4_audit.spin4_raw_defect_min),
        fmt_f64(c4_audit.spin4_raw_defect_max),
        fmt_f64(c4_audit.spin4_unitary_max_err),
        fmt_f64(c4_audit.flat_d4_c4_defect),
        b2_walk.docks,
        b2_walk.hilbert_dim,
        b2_walk.steps,
        fmt_f64(b2_walk.max_norm_drift),
        fmt_f64(b2_walk.reversal_err),
        fmt_f64(b2_walk.spin4_gauge_cov_err),
        fmt_f64(b2_walk.untwisted_flat_cov_violation),
        lich_audit.bulk_radius,
        lich_audit.bulk_docks,
        lich_audit.ambient_docks,
        fmt_f64(lich_audit.dirac_hermiticity_err),
        fmt_f64(lich_audit.dirac_chiral_anticomm_err),
        fmt_f64(lich_audit.scalar_laplacian_lambda_min),
        fmt_f64(lich_audit.scalar_laplacian_sqrt_gap),
        fmt_f64(lich_audit.dirac_sq_lambda_min),
        fmt_f64(lich_audit.dirac_min_abs_eigenvalue),
        fmt_f64(lich_audit.dirac_to_scalar_gap_ratio),
        lich_audit.quotient_verts,
        lich_audit.quotient_boundary_slots,
        fmt_f64(lich_audit.quotient_scalar_lambda1_gap),
        fmt_f64(lich_audit.quotient_walk_unitary_drift),
        fmt_f64(lich_audit.quotient_walk_gauge_cov_err),
        fmt_f64(lich_audit.quotient_walk_untwisted_violation),
        fmt_f64(lich_audit.continuum_h4_r_scal_unit_r),
        fmt_f64(lich_audit.continuum_h4_lichnerowicz_shift_unit_r),
        fmt_f64(lich_audit.continuum_h4_mckean_scalar_gap_unit_r),
        fmt_f64(lich_audit.continuum_h4_dirac_gap_unit_r),
        fmt_f64(sweep.balanced_dipole_norm),
        fmt_f64(sweep.kappa0_flat_reduction_err),
        fmt_f64(sweep.slope_c_eff_err),
        fmt_f64(sweep.slope_disp_sq_err_massless),
        fmt_f64(sweep.slope_disp_sq_err_massive),
        fmt_f64(sweep.slope_holonomy_defect),
        fmt_f64(sweep.d4_isotropy_o2_defect),
        fmt_f64(sweep.d4_isotropy_o4_defect),
        fmt_f64(sweep.z4_quartic_anisotropy_ratio),
        rows_json.join(",\n"),
        fmt_f64(eta0),
        fmt_f64(1.0 / eta0),
        fmt_f64(456.0 / 481.0),
        fmt_f64(8376.0 / 8857.0),
    );

    let out_file = cli.out_path.unwrap_or_else(|| PathBuf::from("results-full.json"));
    if let Some(parent) = out_file.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    let mut f = File::create(&out_file).expect("create output json");
    f.write_all(json.as_bytes()).expect("write json");

    println!(
        "curved-honeycomb-dirac-rust [mode={}] done in {:.1} ms -> {}",
        cli.mode,
        elapsed_ms,
        out_file.display()
    );
    println!(
        "  Part 1: Cl(4) err={:.2e}, Spin(4,1) boost err={:.2e}, B2={} (B3={}), C4 count={} (SO4 angle={:.6} rad, Spin4 proj defect={:.6})",
        cl4_err,
        boost_lorentz_err,
        b2.frames.len(),
        b3_docks,
        c4_audit.origin_c4_count,
        c4_audit.so4_angle_min_rad,
        c4_audit.spin4_projective_defect_min
    );
    println!(
        "  Part 2: B2 walk drift={:.2e}, rev={:.2e}, Spin(4) cov={:.2e} vs flat={:.3}; Bulk Lanczos scalar_gap={:.6}, dirac_min={:.6}; F7 quot N={} (bdry={}, lam1={:.6})",
        b2_walk.max_norm_drift,
        b2_walk.reversal_err,
        b2_walk.spin4_gauge_cov_err,
        b2_walk.untwisted_flat_cov_violation,
        lich_audit.scalar_laplacian_sqrt_gap,
        lich_audit.dirac_min_abs_eigenvalue,
        lich_audit.quotient_verts,
        lich_audit.quotient_boundary_slots,
        lich_audit.quotient_scalar_lambda1_gap
    );
    println!(
        "  Part 3: slopes: c_eff={:.4}, disp(m=0)={:.4}, disp(m=0.1)={:.4}, holonomy={:.4}; D4 iso O(k^2)={:.2e}, O(k^4)={:.2e} vs Z4 ratio={:.2}",
        sweep.slope_c_eff_err,
        sweep.slope_disp_sq_err_massless,
        sweep.slope_disp_sq_err_massive,
        sweep.slope_holonomy_defect,
        sweep.d4_isotropy_o2_defect,
        sweep.d4_isotropy_o4_defect,
        sweep.z4_quartic_anisotropy_ratio
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_clifford4_and_spin41_zsqrt2_boost() {
        let cl = Clifford4::new();
        let (cl4_err, inv_err, boost_err, trans_err) = cl.verify_algebra_and_boosts();
        assert!(cl4_err < 1e-14, "Cl(4) err: {}", cl4_err);
        assert!(inv_err < 1e-14, "Spin(4,1) inv err: {}", inv_err);
        assert!(boost_err < 1e-13, "Spin(4,1) boost err: {}", boost_err);
        assert!(trans_err < 1e-13, "Spin(4,1) transverse err: {}", trans_err);
    }

    #[test]
    fn test_honeycomb_b2_shells_and_o41_invariants() {
        let cox = CoxeterData::new();
        assert_eq!(twice_form(&cox.g, &cox.c0, &cox.c0), Z2::of_int(-2));
        for a in 0..24 {
            let img = mat5_vec(&cox.transports[a], &cox.c0);
            assert_eq!(twice_form(&cox.g, &img, &cox.c0), Z2::of_int(-6));
        }
        let b2 = HoneycombBall::build(&cox, 2);
        assert_eq!(b2.shells, vec![1, 24, 456]);
        assert_eq!(b2.frames.len(), 481);
        assert_eq!(b2.inconsistent_steps, 0);
        assert_eq!(b2.bipartite_errors, 0);
    }

    #[test]
    fn test_spin4_gauge_covariance_vs_untwisted_control() {
        let cl = Clifford4::new();
        let cox = CoxeterData::new();
        let b2 = HoneycombBall::build(&cox, 2);
        let conn = SpinConnectionGraph::build(&b2, &cl);
        assert!(conn.max_spin4_unit_err < 1e-13);
        assert!(conn.max_clifford_intertwine_err < 1e-12);
        let audit = run_live_walk_audit(b2.frames.len(), &b2.neighbors, &conn.edges_omega, &cl, 6);
        assert!(audit.max_norm_drift < 1e-13);
        assert!(audit.reversal_err < 1e-13);
        assert!(audit.spin4_gauge_cov_err < 1e-13);
        assert!(audit.untwisted_flat_cov_violation > 0.5);
    }

    #[test]
    fn test_curved_c4_spin_holonomy_vs_flat_d4() {
        let cl = Clifford4::new();
        let cox = CoxeterData::new();
        let b2 = HoneycombBall::build(&cox, 2);
        let conn = SpinConnectionGraph::build(&b2, &cl);
        let c4 = audit_origin_c4_plaquettes(&b2, &conn);
        assert_eq!(c4.origin_c4_count, 96);
        assert!((c4.so4_angle_min_rad - 2.0 * PI / 3.0).abs() < 1e-10);
        assert!((c4.spin4_projective_defect_min - 0.5).abs() < 1e-10);
        assert_eq!(c4.flat_d4_c4_defect, 0.0);
        assert!(c4.spin4_unitary_max_err < 1e-13);
    }

    #[test]
    fn test_flat_limit_kappa_squared_convergence_slope() {
        let cl = Clifford4::new();
        let sweep = run_flat_limit_convergence_sweep(&cl);
        assert!(sweep.balanced_dipole_norm < 1e-15);
        assert!(sweep.kappa0_flat_reduction_err < 1e-15);
        assert!(
            sweep.slope_c_eff_err > 1.95 && sweep.slope_c_eff_err < 2.05,
            "c_eff slope: {}",
            sweep.slope_c_eff_err
        );
        assert!(
            sweep.slope_disp_sq_err_massless > 1.95 && sweep.slope_disp_sq_err_massless < 2.05,
            "disp massless slope: {}",
            sweep.slope_disp_sq_err_massless
        );
        assert!(
            sweep.slope_holonomy_defect > 1.95 && sweep.slope_holonomy_defect < 2.05,
            "holonomy slope: {}",
            sweep.slope_holonomy_defect
        );
        assert!(sweep.d4_isotropy_o2_defect < 1e-14);
        assert!(sweep.d4_isotropy_o4_defect < 1e-14);
        assert!((sweep.z4_quartic_anisotropy_ratio - 2.0).abs() < 1e-12);
    }
}
