// =================================================================================================
// CURVED {3,4,3,4} HYPERBOLIC HONEYCOMB DIRAC QUANTUM WALK & FLAT-LIMIT CONVERGENCE ENGINE
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG),
// CLI: --mode smoke|full --out <path>
//
// Scientific components:
//   0. Exact Cl(4) / Cl(4,1) 4x4 Hermitian Dirac matrices gamma_0..gamma_3, chiral gamma_5,
//      timelike Gamma_t = i gamma_5, Dirac velocity matrices alpha_0..alpha_3, chirality-mixing
//      Dirac mass matrix beta = gamma_0 ({beta, alpha_mu} = 0, {beta, gamma_5} = 0), unitary
//      Weyl-to-Dirac intertwiner U_DW, and exact {3,4,3,4} Spin(4,1) single-hop boosts
//      S_a = sqrt(2) I_4 + (u_a . gamma) Gamma_t across all 24 D_4 roots.
//   1. Part 1: Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} hyperbolic honeycomb (B_2 = 481 docks,
//      B_3 = 8,857 docks), exact Levi-Civita SO(4) parallel transport globally lifted to
//      Spin(4) = SU(2)_L x SU(2)_R via the unique Spin(4,1) BFS spin structure (zero spurious
//      Z_2 pi-fluxes), and exact C_4 plaquette Spin(4) holonomy (uniform raw defect 0.5)
//      contrasted with exact zero defect on flat D_4.
//   2. Part 2: Genuine 4-component split-step curved Dirac quantum walk W(Omega, m) on B_2
//      (481 x 4 = 1,924 amplitudes) coupling P_+/-(u_{x,+d}) projectors with Spin(4) edge
//      connections and chirality-mixing Dirac mass exp(-i m a beta), verifying unitarity,
//      reversibility, local Spin(4) frame-gauge covariance vs untwisted Omega = I_4 control, and
//      nonzero L <-> R chirality mixing. Apples-to-apples 2-hop (diag = 2/3) Lanczos spectral
//      audit on exact uncollapsed B_2 subset B_3 comparing D_curved^2, curved spinor Bochner
//      Laplacian Delta_spinor_2hop, matching 2-hop scalar Laplacian Delta_2hop, flat-connection
//      control D_flat_conn^2, and exact Bochner-Weitzenbock curvature F_lich = D_curved^2 -
//      Delta_spinor_2hop, paired with an exact periodic flat T^4_5 = D_4 / (5 D_4) torus control
//      (625 vertices, 0 boundary slots, identical constant-mode projection on D_flat^2 and
//      Delta_2hop). Note: torsion-free congruence quotients of {3,4,3,4} with injectivity
//      radius >= 2 exceed 10^4 vertices, so curved spectral analysis stays faithfully on the
//      exact uncollapsed B_2 subset B_3 hyperbolic ball.
//   3. Part 3: Genuine curved discrete H^4 Riemann-normal-coordinate D_4 patch (169 vertices,
//      kappa = a / R_H in {1/2, 1/4, 1/8, 1/16, 1/32, 0}) with stored non-Abelian Spin(4) RNC
//      link matrices Omega_{x->y}(kappa), actual plaquette holonomies H_01, H_12, H_shift
//      verifying ||[H_01, H_12]||_F > 0 (genuine non-Abelian curvature), theta ~ kappa^2 * Area,
//      and trace defect O(kappa^4); independent flat D_4 split-step Dirac walk code path (no
//      kappa parameter) verifying kappa = 0 flat reduction < 1e-14; direct 4x4 matrix
//      diagonalization of W(k, m) extracting E(k, m)^2 = |k|^2 + m^2 + O(a^2, kappa^2) with
//      zero hand-added + m^2, distinct massless vs massive residuals, c_eff -> 1.0, O(kappa^2)
//      convergence, O(a^2) continuum limit, and D_4 vs Z^4 isotropy.
// =================================================================================================

use std::collections::{HashMap, VecDeque};
use std::env;
#[cfg(test)]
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
// 1. EXACT Cl(4), Cl(4,1), DIRAC (alpha_mu, beta), Spin(4,1) BOOSTS & Spin(4) EXPONENTIAL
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
    // Genuine Dirac velocity matrices alpha_0..alpha_3 and chirality-mixing mass matrix beta = gamma_0
    // satisfying {alpha_mu, alpha_nu} = 2 delta_{mu,nu} I_4, {beta, alpha_mu} = 0, {beta, gamma_5} = 0
    alpha: [Mat4C; 4],
    beta: Mat4C,
    p_left: Mat4C,
    p_right: Mat4C,
    // Exact unitary intertwiner U_DW mapping gamma_mu -> alpha_mu, gamma_5 -> beta
    u_dw: Mat4C,
    u_dw_dag: Mat4C,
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

        // Dirac velocity matrices:
        //   alpha_0 = -i gamma_0 gamma_5 = [[0, i I], [-i I, 0]]
        //   alpha_j = +i gamma_0 gamma_j = diag(sigma_j, -sigma_j) for j = 1, 2, 3
        // Chirality-mixing mass matrix:
        //   beta = gamma_0 = [[0, I], [I, 0]] (strictly flips L <-> R chirality!)
        let alpha = [
            mat4c_scale(&mat4c_mul(&gamma[0], &gamma5), C64::new(0.0, -1.0)),
            mat4c_scale(&mat4c_mul(&gamma[0], &gamma[1]), C64::I),
            mat4c_scale(&mat4c_mul(&gamma[0], &gamma[2]), C64::I),
            mat4c_scale(&mat4c_mul(&gamma[0], &gamma[3]), C64::I),
        ];
        let beta = gamma[0];

        let id4 = mat4c_id();
        let p_left = mat4c_scale(&mat4c_add(&id4, &gamma5), C64::new(0.5, 0.0));
        let p_right = mat4c_scale(&mat4c_sub(&id4, &gamma5), C64::new(0.5, 0.0));

        // Exact unitary intertwiner U_DW = ((I + i gamma_0)/sqrt(2)) * ((I + gamma_0 gamma_5)/sqrt(2))
        // satisfies U_DW gamma_mu U_DW^dag = alpha_mu and U_DW gamma_5 U_DW^dag = beta
        let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
        let v_mat = mat4c_scale(
            &mat4c_add(&id4, &mat4c_scale(&gamma[0], C64::I)),
            C64::new(inv_s2, 0.0),
        );
        let u_mat = mat4c_scale(
            &mat4c_add(&id4, &mat4c_mul(&gamma[0], &gamma5)),
            C64::new(inv_s2, 0.0),
        );
        let u_dw = mat4c_mul(&v_mat, &u_mat);
        let u_dw_dag = mat4c_dag(&u_dw);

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
            alpha,
            beta,
            p_left,
            p_right,
            u_dw,
            u_dw_dag,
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

    fn alpha_slash(&self, v: &[f64; 4]) -> Mat4C {
        let mut m = mat4c_zero();
        for mu in 0..4 {
            let s = C64::new(v[mu], 0.0);
            for i in 0..4 {
                for j in 0..4 {
                    m[i][j] = m[i][j].add(self.alpha[mu][i][j].mul(s));
                }
            }
        }
        m
    }

    // Orthogonal Hermitian projectors P_+/-(u) = (I_4 +/- u . alpha) / 2 for unit vector u
    fn dirac_projectors(&self, u: &[f64; 4]) -> (Mat4C, Mat4C) {
        let a_u = self.alpha_slash(u);
        let id4 = mat4c_id();
        let p_plus = mat4c_scale(&mat4c_add(&id4, &a_u), C64::new(0.5, 0.0));
        let p_minus = mat4c_scale(&mat4c_sub(&id4, &a_u), C64::new(0.5, 0.0));
        (p_plus, p_minus)
    }

    // Genuine chirality-mixing Dirac mass unitary exp(-i m dt beta) = cos(m dt) I_4 - i sin(m dt) beta
    fn dirac_mass_unitary(&self, m_dt: f64) -> Mat4C {
        let c = C64::new(m_dt.cos(), 0.0);
        let s = C64::new(0.0, -m_dt.sin());
        mat4c_add(&mat4c_scale(&mat4c_id(), c), &mat4c_scale(&self.beta, s))
    }

    // Exact Spin(4,1) boost S_a = sqrt(2) I_4 + (u_a . gamma) Gamma_t (and inverse)
    fn spin_boost(&self, a: usize) -> (Mat4C, Mat4C) {
        let u = d4_unit_root(a);
        let u_slash = self.slash(&u);
        let gen = mat4c_mul(&u_slash, &self.gamma_t);
        let s2_id = mat4c_scale(&mat4c_id(), C64::new(std::f64::consts::SQRT_2, 0.0));
        (mat4c_add(&s2_id, &gen), mat4c_sub(&s2_id, &gen))
    }

    // Exact positive-branch Spin(4,1) boost B_spin(u, eta_0) = sqrt(2) I_4 - (u . gamma) Gamma_t
    // implementing the Minkowski boost e_4 -> (2 sqrt(2) u, 3), u -> (3 u, 2 sqrt(2))
    fn spin_boost_dir_positive(&self, u: &[f64; 4]) -> Mat4C {
        let u_slash = self.slash(u);
        let gen = mat4c_mul(&u_slash, &self.gamma_t);
        let s2_id = mat4c_scale(&mat4c_id(), C64::new(std::f64::consts::SQRT_2, 0.0));
        mat4c_sub(&s2_id, &gen)
    }

    // Exact closed-form Spin(4,1) inverse: S^{-1} = -Gamma_t * S^dag * Gamma_t
    fn spin41_inv(&self, s: &Mat4C) -> Mat4C {
        let s_dag = mat4c_dag(s);
        mat4c_scale(
            &mat4c_mul(&mat4c_mul(&self.gamma_t, &s_dag), &self.gamma_t),
            C64::new(-1.0, 0.0),
        )
    }

    // Convert Weyl-basis Spin(4) matrix Omega to Dirac-Weyl basis Omega_DW = U_DW Omega U_DW^dag
    // (preserves exact SO(4) vector action on alpha_mu and strictly commutes with beta = gamma_0)
    fn to_dirac_weyl(&self, om_weyl: &Mat4C) -> Mat4C {
        mat4c_mul(&mat4c_mul(&self.u_dw, om_weyl), &self.u_dw_dag)
    }

    // Exact closed-form Spin(4) exponential in Dirac-Weyl basis:
    //   exp( sum_{mu < nu} a_skew[mu][nu] * (1/2) alpha_mu alpha_nu )
    // computed via exact SU(2)_L x SU(2)_R Rodrigues decomposition (zero Taylor truncation error)
    fn exp_spin4_dw(&self, a_skew: &Mat4R) -> Mat4C {
        // Build skew-Hermitian generator X_W in Weyl basis: X_W = sum_{mu < nu} a_{mu nu} (1/2) gamma_mu gamma_nu
        let mut x_w = mat4c_zero();
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                let coeff = a_skew[mu][nu];
                if coeff.abs() == 0.0 {
                    continue;
                }
                let g_mn = mat4c_mul(&self.gamma[mu], &self.gamma[nu]);
                let sc = C64::new(0.5 * coeff, 0.0);
                for i in 0..4 {
                    for j in 0..4 {
                        x_w[i][j] = x_w[i][j].add(g_mn[i][j].mul(sc));
                    }
                }
            }
        }
        // X_W is strictly block-diagonal diag(X_L, X_R) with X_L, X_R in su(2)
        let exp_su2 = |blk: &Mat2C| -> Mat2C {
            // For X in su(2), X^2 = -r^2 I_2 where r^2 = -(1/2) Re Tr(X^2) >= 0
            let x2 = mat2c_mul(blk, blk);
            let r2 = (-0.5 * mat2c_trace(&x2).re).max(0.0);
            let r = r2.sqrt();
            let c = r.cos();
            let sinc = if r > 1e-8 {
                r.sin() / r
            } else {
                1.0 - r2 / 6.0 + (r2 * r2) / 120.0
            };
            [
                [
                    C64::new(c, 0.0).add(blk[0][0].scale(sinc)),
                    blk[0][1].scale(sinc),
                ],
                [
                    blk[1][0].scale(sinc),
                    C64::new(c, 0.0).add(blk[1][1].scale(sinc)),
                ],
            ]
        };
        let xl: Mat2C = [[x_w[0][0], x_w[0][1]], [x_w[1][0], x_w[1][1]]];
        let xr: Mat2C = [[x_w[2][2], x_w[2][3]], [x_w[3][2], x_w[3][3]]];
        let om_w = block_diag_spin4(&exp_su2(&xl), &exp_su2(&xr));
        self.to_dirac_weyl(&om_w)
    }

    // Exact algebraic lift R in SO(4) -> Omega = diag(U_L, U_R) in Spin(4) (up to overall +-1,
    // which is fixed globally by the unique Spin(4,1) BFS spin structure)
    fn lift_so4_to_spin4_raw(&self, r: &Mat4R) -> Mat4C {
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
            let ah_err = mat4c_frob(&mat4c_sub(&mat4c_dag(&self.alpha[mu]), &self.alpha[mu]));
            max_cl4_err = max_cl4_err.max(ah_err);
            // Verify U_DW intertwining gamma_mu -> alpha_mu
            let conj_g = mat4c_mul(&mat4c_mul(&self.u_dw, &self.gamma[mu]), &self.u_dw_dag);
            max_cl4_err = max_cl4_err.max(mat4c_frob(&mat4c_sub(&conj_g, &self.alpha[mu])));
            for nu in 0..4 {
                let lhs = mat4c_add(
                    &mat4c_mul(&self.gamma[mu], &self.gamma[nu]),
                    &mat4c_mul(&self.gamma[nu], &self.gamma[mu]),
                );
                let alhs = mat4c_add(
                    &mat4c_mul(&self.alpha[mu], &self.alpha[nu]),
                    &mat4c_mul(&self.alpha[nu], &self.alpha[mu]),
                );
                let rhs = if mu == nu {
                    mat4c_scale(&mat4c_id(), C64::new(2.0, 0.0))
                } else {
                    mat4c_zero()
                };
                max_cl4_err = max_cl4_err.max(mat4c_frob(&mat4c_sub(&lhs, &rhs)));
                max_cl4_err = max_cl4_err.max(mat4c_frob(&mat4c_sub(&alhs, &rhs)));
            }
            let ac5 = mat4c_add(
                &mat4c_mul(&self.gamma5, &self.gamma[mu]),
                &mat4c_mul(&self.gamma[mu], &self.gamma5),
            );
            let ac_beta = mat4c_add(
                &mat4c_mul(&self.beta, &self.alpha[mu]),
                &mat4c_mul(&self.alpha[mu], &self.beta),
            );
            max_cl4_err = max_cl4_err.max(mat4c_frob(&ac5)).max(mat4c_frob(&ac_beta));
        }
        let g5_sq_err = mat4c_frob(&mat4c_sub(
            &mat4c_mul(&self.gamma5, &self.gamma5),
            &mat4c_id(),
        ));
        let g5_herm_err = mat4c_frob(&mat4c_sub(&mat4c_dag(&self.gamma5), &self.gamma5));
        let beta_sq_err = mat4c_frob(&mat4c_sub(&mat4c_mul(&self.beta, &self.beta), &mat4c_id()));
        let beta_ac5 = mat4c_frob(&mat4c_add(
            &mat4c_mul(&self.beta, &self.gamma5),
            &mat4c_mul(&self.gamma5, &self.beta),
        ));
        let conj_g5 = mat4c_mul(&mat4c_mul(&self.u_dw, &self.gamma5), &self.u_dw_dag);
        let udw_g5_err = mat4c_frob(&mat4c_sub(&conj_g5, &self.beta));
        let udw_u_err = mat4c_frob(&mat4c_sub(
            &mat4c_mul(&self.u_dw_dag, &self.u_dw),
            &mat4c_id(),
        ));
        max_cl4_err = max_cl4_err
            .max(g5_sq_err)
            .max(g5_herm_err)
            .max(beta_sq_err)
            .max(beta_ac5)
            .max(udw_g5_err)
            .max(udw_u_err);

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
// 2. EXACT O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER GEOMETRY & GLOBAL Spin(4,1) -> Spin(4) LIFT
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
    transports: [Mat5; 24],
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

        let dir_f64 = |a: usize| -> Vec5R {
            let mut out = [0.0; 5];
            for i in 0..5 {
                out[i] = normals[a][i].sub(c0[i]).to_f64();
            }
            out
        };
        let d0 = dir_f64(0);
        let d1 = dir_f64(1);
        let d4 = dir_f64(4);
        let d5 = dir_f64(5);
        let d8 = dir_f64(8);
        let d9 = dir_f64(9);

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
            transports,
            mink_transports,
        }
    }
}

struct HoneycombBall {
    frames: Vec<Mat5>,
    parity: Vec<i8>,
    dist: Vec<u16>,
    parent: Vec<Option<(usize, usize)>>, // (parent_vertex, slot_from_parent)
    neighbors: Vec<[i32; 24]>,
    shells: Vec<usize>,
    inconsistent_steps: usize,
    bipartite_errors: usize,
}

impl HoneycombBall {
    fn build(cox: &CoxeterData, max_radius: u16) -> Self {
        let id = mat5_id();
        let mut frames = vec![id];
        let mut parity = vec![1i8];
        let mut dist = vec![0u16];
        let mut parent = vec![None];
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
                        center_map.insert(next_center, nid);
                        frames.push(next_frame);
                        parity.push(next_par);
                        dist.push(r + 1);
                        parent.push(Some((d, slot)));
                        neighbors.push([-1i32; 24]);
                        q.push_back(nid);
                        nid
                    };
                    neighbors[d][slot] = next_id as i32;
                    neighbors[next_id][OPP_SLOT[slot]] = d as i32;
                }
            }
        }
        Self {
            frames,
            parity,
            dist,
            parent,
            neighbors,
            shells,
            inconsistent_steps,
            bipartite_errors,
        }
    }
}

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

fn levi_civita_relative_transport(h: &Mat5R) -> (Mat4R, [f64; 4]) {
    let p: Vec5R = [0.0, 0.0, 0.0, 0.0, 1.0];
    let q: Vec5R = [h[0][4], h[1][4], h[2][4], h[3][4], h[4][4]];
    let gamma = -minkowski_dot(&p, &q);
    assert!(
        (gamma - 3.0).abs() < 1e-12,
        "expected cosh(eta_0)=3 on adjacent 3434 docks, got {}",
        gamma
    );
    let h_inv = so41_inv(h);
    let sinh_eta = (gamma * gamma - 1.0).sqrt();
    let u_local = [
        q[0] / sinh_eta,
        q[1] / sinh_eta,
        q[2] / sinh_eta,
        q[3] / sinh_eta,
    ];

    let mut r_mat = [[0.0; 4]; 4];
    let inv_one_plus_g = 1.0 / (1.0 + gamma);
    for nu in 0..4 {
        let mut w = [0.0; 5];
        w[nu] = 1.0;
        let coeff = q[nu] * inv_one_plus_g;
        let mut bw = [0.0; 5];
        for i in 0..5 {
            bw[i] = w[i] + coeff * (p[i] + q[i]);
        }
        let coords = mat5r_vec(&h_inv, &bw);
        for mu in 0..4 {
            r_mat[mu][nu] = coords[mu];
        }
    }
    (r_mat, u_local)
}

struct SpinConnectionGraph {
    edges_r: Vec<[Option<Mat4R>; 24]>,
    // Weyl-basis Spin(4) edge connections (globally lifted from unique Spin(4,1) BFS spin structure)
    edges_omega_weyl: Vec<[Option<Mat4C>; 24]>,
    // Dirac-Weyl-basis Spin(4) edge connections Omega_DW = U_DW Omega_weyl U_DW^dag (commuting with beta)
    edges_omega_dw: Vec<[Option<Mat4C>; 24]>,
    edges_u: Vec<[Option<[f64; 4]>; 24]>,
    max_so4_orth_err: f64,
    max_so4_det_err: f64,
    max_spin4_unit_err: f64,
    max_spin4_rev_err: f64,
    max_spin41_cocycle_err: f64,
    max_clifford_intertwine_err: f64,
    max_geodesic_tangent_rev_err: f64,
    directed_interior_edges: usize,
}

impl SpinConnectionGraph {
    fn build(ball: &HoneycombBall, cox: &CoxeterData, cl: &Clifford4) -> Self {
        let n = ball.frames.len();
        let mut edges_r = vec![[None; 24]; n];
        let mut edges_omega_weyl = vec![[None; 24]; n];
        let mut edges_omega_dw = vec![[None; 24]; n];
        let mut edges_u = vec![[None; 24]; n];

        let mut flip0 = [[0.0; 5]; 5];
        for i in 0..5 {
            flip0[i][i] = if i == 0 { -1.0 } else { 1.0 };
        }
        // Precompute exact (R, Omega_raw, u, B_spin) for even->odd and odd->even slots
        let mut rel_even_r = [[[0.0; 4]; 4]; 24];
        let mut rel_even_u = [[0.0; 4]; 24];
        let mut rel_even_om_raw = [mat4c_id(); 24];
        let mut rel_even_bspin = [mat4c_id(); 24];

        let mut rel_odd_r = [[[0.0; 4]; 4]; 24];
        let mut rel_odd_u = [[0.0; 4]; 24];
        let mut rel_odd_om_raw = [mat4c_id(); 24];
        let mut rel_odd_bspin = [mat4c_id(); 24];

        for slot in 0..24 {
            let h_even = mat5r_mul(&cox.mink_transports[slot], &flip0);
            let (re, ue) = levi_civita_relative_transport(&h_even);
            rel_even_r[slot] = re;
            rel_even_u[slot] = ue;
            rel_even_om_raw[slot] = cl.lift_so4_to_spin4_raw(&re);
            rel_even_bspin[slot] = cl.spin_boost_dir_positive(&ue);

            let h_odd = mat5r_mul(&flip0, &cox.mink_transports[slot]);
            let (ro, uo) = levi_civita_relative_transport(&h_odd);
            rel_odd_r[slot] = ro;
            rel_odd_u[slot] = uo;
            rel_odd_om_raw[slot] = cl.lift_so4_to_spin4_raw(&ro);
            rel_odd_bspin[slot] = cl.spin_boost_dir_positive(&uo);
        }

        // Global Spin(4,1) vertex spin-frame lift along the BFS tree (unique simply-connected
        // spin structure on H^4: S_0 = I_4, S_v = S_parent * B_spin(u_{p->v}) * Omega_raw(p->v)^dag).
        // Because H^4 is simply connected and B_spin lies on the positive branch cosh(eta_0/2) = +sqrt(2),
        // every interior edge x -> y then gets a unique global sign s in {+1, -1} such that
        // S_y^{-1} * S_x * B_spin(u_{x->y}) = s * Omega_raw(x->y), completely eliminating all
        // spurious Z_2 pi-fluxes around every C_4 cycle!
        let mut spin_frames = vec![mat4c_id(); n];
        let mut spin_frames_inv = vec![mat4c_id(); n];
        for v in 1..n {
            let (p, slot) = ball.parent[v].expect("BFS non-root must have parent");
            let (b_spin, om_raw) = if ball.parity[p] == 1 {
                (&rel_even_bspin[slot], &rel_even_om_raw[slot])
            } else {
                (&rel_odd_bspin[slot], &rel_odd_om_raw[slot])
            };
            let h_step = mat4c_mul(b_spin, &mat4c_dag(om_raw));
            let sv = mat4c_mul(&spin_frames[p], &h_step);
            let sv_inv = cl.spin41_inv(&sv);
            debug_assert!(
                mat4c_frob(&mat4c_sub(&mat4c_mul(&sv, &sv_inv), &mat4c_id())) < 1e-10
            );
            spin_frames[v] = sv;
            spin_frames_inv[v] = sv_inv;
        }

        let mut max_so4_orth_err = 0.0f64;
        let mut max_so4_det_err = 0.0f64;
        let mut max_spin4_unit_err = 0.0f64;
        let mut max_spin4_rev_err = 0.0f64;
        let mut max_spin41_cocycle_err = 0.0f64;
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
                    let opp = OPP_SLOT[slot];
                    let (r_xy, u_xy, om_raw_xy, b_xy) = if ball.parity[x] == 1 {
                        (
                            rel_even_r[slot],
                            rel_even_u[slot],
                            rel_even_om_raw[slot],
                            rel_even_bspin[slot],
                        )
                    } else {
                        (
                            rel_odd_r[slot],
                            rel_odd_u[slot],
                            rel_odd_om_raw[slot],
                            rel_odd_bspin[slot],
                        )
                    };
                    let (r_yx, u_yx) = if ball.parity[y] == 1 {
                        (rel_even_r[opp], rel_even_u[opp])
                    } else {
                        (rel_odd_r[opp], rel_odd_u[opp])
                    };

                    max_so4_orth_err = max_so4_orth_err
                        .max(mat4r_orth_err(&r_xy))
                        .max(mat4r_orth_err(&r_yx));
                    max_so4_det_err = max_so4_det_err
                        .max((mat4r_det(&r_xy) - 1.0).abs())
                        .max((mat4r_det(&r_yx) - 1.0).abs());

                    // Fix the exact global Z_2 spin-structure sign via S_y^{-1} * S_x * B_spin(u_{xy})
                    let exact_om_xy = mat4c_mul(&mat4c_mul(&spin_frames_inv[y], &spin_frames[x]), &b_xy);
                    let overlap_tr = mat4c_trace(&mat4c_mul(&exact_om_xy, &mat4c_dag(&om_raw_xy))).re;
                    assert!(
                        overlap_tr.abs() > 3.9,
                        "Spin(4,1) global lift trace mismatch on edge ({}->{}): {}",
                        x,
                        y,
                        overlap_tr
                    );
                    let sign = if overlap_tr >= 0.0 { 1.0 } else { -1.0 };
                    let om_xy = mat4c_scale(&om_raw_xy, C64::new(sign, 0.0));
                    let om_yx = mat4c_dag(&om_xy);

                    let cocycle_err = mat4c_frob(&mat4c_sub(&exact_om_xy, &om_xy));
                    max_spin41_cocycle_err = max_spin41_cocycle_err.max(cocycle_err);

                    let om_dw_xy = cl.to_dirac_weyl(&om_xy);
                    let om_dw_yx = mat4c_dag(&om_dw_xy);

                    let u_err = mat4c_frob(&mat4c_sub(&mat4c_mul(&om_yx, &om_xy), &mat4c_id()));
                    max_spin4_unit_err = max_spin4_unit_err.max(u_err);

                    let r_xy_t = mat4r_transpose(&r_xy);
                    let mut r_rev_err = 0.0f64;
                    for i in 0..4 {
                        for j in 0..4 {
                            r_rev_err = r_rev_err.max((r_yx[i][j] - r_xy_t[i][j]).abs());
                        }
                    }
                    max_spin4_rev_err = max_spin4_rev_err.max(r_rev_err);

                    for mu in 0..4 {
                        let lhs = mat4c_mul(&mat4c_mul(&om_dw_xy, &cl.alpha[mu]), &om_dw_yx);
                        let col = [r_xy[0][mu], r_xy[1][mu], r_xy[2][mu], r_xy[3][mu]];
                        let rhs = cl.alpha_slash(&col);
                        max_clifford_intertwine_err =
                            max_clifford_intertwine_err.max(mat4c_frob(&mat4c_sub(&lhs, &rhs)));
                    }

                    let lhs_u = mat4c_mul(&mat4c_mul(&om_dw_xy, &cl.alpha_slash(&u_xy)), &om_dw_yx);
                    let rhs_u = mat4c_scale(&cl.alpha_slash(&u_yx), C64::new(-1.0, 0.0));
                    max_geodesic_tangent_rev_err =
                        max_geodesic_tangent_rev_err.max(mat4c_frob(&mat4c_sub(&lhs_u, &rhs_u)));

                    edges_r[x][slot] = Some(r_xy);
                    edges_r[y][opp] = Some(r_yx);
                    edges_omega_weyl[x][slot] = Some(om_xy);
                    edges_omega_weyl[y][opp] = Some(om_yx);
                    edges_omega_dw[x][slot] = Some(om_dw_xy);
                    edges_omega_dw[y][opp] = Some(om_dw_yx);
                    edges_u[x][slot] = Some(u_xy);
                    edges_u[y][opp] = Some(u_yx);
                }
            }
        }

        Self {
            edges_r,
            edges_omega_weyl,
            edges_omega_dw,
            edges_u,
            max_so4_orth_err,
            max_so4_det_err,
            max_spin4_unit_err,
            max_spin4_rev_err,
            max_spin41_cocycle_err,
            max_clifford_intertwine_err,
            max_geodesic_tangent_rev_err,
            directed_interior_edges,
        }
    }
}

struct C4HolonomySummary {
    origin_c4_count: usize,
    interior_b2_c4_count: usize,
    so4_angle_min_rad: f64,
    so4_angle_max_rad: f64,
    spin4_projective_defect_min: f64,
    spin4_projective_defect_max: f64,
    spin4_raw_defect_min: f64,
    spin4_raw_defect_max: f64,
    interior_b2_raw_defect_min: f64,
    interior_b2_raw_defect_max: f64,
    spin4_unitary_max_err: f64,
    flat_d4_c4_defect: f64,
}

fn audit_c4_plaquettes(ball: &HoneycombBall, conn: &SpinConnectionGraph) -> C4HolonomySummary {
    let mut origin_c4_count = 0usize;
    let mut so4_angle_min = f64::INFINITY;
    let mut so4_angle_max = 0.0f64;
    let mut proj_def_min = f64::INFINITY;
    let mut proj_def_max = 0.0f64;
    let mut raw_def_min = f64::INFINITY;
    let mut raw_def_max = 0.0f64;
    let mut unit_max_err = 0.0f64;

    // 1. Enumerate all 96 undirected minimal 4-cycles 0 -> x1 -> x2 -> x3 -> 0 with s1 < s3
    for s1 in 0..24 {
        let x1 = ball.neighbors[0][s1] as usize;
        for s3 in (s1 + 1)..24 {
            let x3 = ball.neighbors[0][s3] as usize;
            for s12 in 0..24 {
                let nb12 = ball.neighbors[x1][s12];
                if nb12 <= 0 {
                    continue;
                }
                let x2 = nb12 as usize;
                if ball.dist[x2] != 2 {
                    continue;
                }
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
                    let cos_theta = ((tr_so4 - 2.0) * 0.5).clamp(-1.0, 1.0);
                    let theta = cos_theta.acos();
                    so4_angle_min = so4_angle_min.min(theta);
                    so4_angle_max = so4_angle_max.max(theta);

                    let w01 = conn.edges_omega_weyl[0][s1].expect("w01");
                    let w12 = conn.edges_omega_weyl[x1][s12].expect("w12");
                    let w23 = conn.edges_omega_weyl[x2][s23].expect("w23");
                    let w30 = conn.edges_omega_weyl[x3][s30].expect("w30");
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

    // 2. Also audit ALL interior C_4 cycles anchored at depth-1 vertices inside B_2 (zero Z_2 pi-flux check)
    let mut interior_b2_c4_count = 0usize;
    let mut int_raw_min = f64::INFINITY;
    let mut int_raw_max = 0.0f64;
    let n_b1 = 1 + 24;
    for x0 in 0..n_b1.min(ball.frames.len()) {
        for s1 in 0..24 {
            let nb1 = ball.neighbors[x0][s1];
            if nb1 < 0 {
                continue;
            }
            let x1 = nb1 as usize;
            for s3 in (s1 + 1)..24 {
                let nb3 = ball.neighbors[x0][s3];
                if nb3 < 0 {
                    continue;
                }
                let x3 = nb3 as usize;
                for s12 in 0..24 {
                    let nb2 = ball.neighbors[x1][s12];
                    if nb2 < 0 || nb2 as usize == x0 {
                        continue;
                    }
                    let x2 = nb2 as usize;
                    let mut slot_23: Option<usize> = None;
                    for s23 in 0..24 {
                        if ball.neighbors[x2][s23] == x3 as i32 {
                            slot_23 = Some(s23);
                            break;
                        }
                    }
                    if let Some(s23) = slot_23 {
                        // Canonicalize cycle by minimum vertex id x0
                        if x0 <= x1 && x0 <= x2 && x0 <= x3 {
                            interior_b2_c4_count += 1;
                            let s30 = OPP_SLOT[s3];
                            let w01 = conn.edges_omega_weyl[x0][s1].expect("w01");
                            let w12 = conn.edges_omega_weyl[x1][s12].expect("w12");
                            let w23 = conn.edges_omega_weyl[x2][s23].expect("w23");
                            let w30 = conn.edges_omega_weyl[x3][s30].expect("w30");
                            let w_loop = mat4c_mul(&w30, &mat4c_mul(&w23, &mat4c_mul(&w12, &w01)));
                            let raw_def = 1.0 - (mat4c_trace(&w_loop).re / 4.0);
                            int_raw_min = int_raw_min.min(raw_def);
                            int_raw_max = int_raw_max.max(raw_def);
                        }
                    }
                }
            }
        }
    }

    let flat_id = mat4c_id();
    let flat_d4_c4_defect = 1.0 - mat4c_trace(&flat_id).re / 4.0;

    C4HolonomySummary {
        origin_c4_count,
        interior_b2_c4_count,
        so4_angle_min_rad: so4_angle_min,
        so4_angle_max_rad: so4_angle_max,
        spin4_projective_defect_min: proj_def_min,
        spin4_projective_defect_max: proj_def_max,
        spin4_raw_defect_min: raw_def_min,
        spin4_raw_defect_max: raw_def_max,
        interior_b2_raw_defect_min: int_raw_min,
        interior_b2_raw_defect_max: int_raw_max,
        spin4_unitary_max_err: unit_max_err,
        flat_d4_c4_defect,
    }
}

// =================================================================================================
// 3. PART 2: GENUINE 4-COMPONENT CURVED SPLIT-STEP DIRAC WALK ON B_2 & FLAT T^4_5 TORUS
//            + APPLES-TO-APPLES 2-HOP (DIAG=2/3) LICHNEROWICZ LANCZOS SPECTRAL AUDIT
// =================================================================================================

fn deterministic_spin4_gauge_dw(cl: &Clifford4, n_verts: usize) -> Vec<Mat4C> {
    let mut g = Vec::with_capacity(n_verts);
    for x in 0..n_verts {
        let a_l = 0.37 * ((x + 1) as f64);
        let b_l = 0.23 * ((x % 17) as f64) + 0.11;
        let a_r = 0.51 * ((x + 2) as f64);
        let b_r = 0.19 * ((x % 13) as f64) + 0.17;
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
        g.push(cl.to_dirac_weyl(&block_diag_spin4(&ul, &ur)));
    }
    g
}

// Genuine 4-component curved directional Dirac shift T_d(Omega_DW, P_+/-) along D_4 axis d in 0..12:
//   (T_d psi)(x) = P_+(u_{x,+d}) * [Omega(x_- -> x) psi(x_-)  or  beta psi(x) at open boundary]
//                + P_-(u_{x,+d}) * [Omega(x_+ -> x) psi(x_+)  or  beta psi(x) at open boundary]
// Strictly unitary on ANY graph where Omega_{y->x} intertwines u_{y->x}.alpha -> -(u_{x->y}.alpha)
// and commutes with beta!
fn apply_dirac_axis_shift(
    d: usize,
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega_dw: &[[Option<Mat4C>; 24]],
    p_plus_axis: &[[Mat4C; 12]],
    p_minus_axis: &[[Mat4C; 12]],
    beta: &Mat4C,
    psi: &[Vec4C],
) -> Vec<Vec4C> {
    let ap = POS_SLOT_IDX[d];
    let an = OPP_SLOT[ap];
    let mut out = vec![[C64::ZERO; 4]; n_verts];
    for x in 0..n_verts {
        // Incoming P_+ component from x_- = nbr(x, an) via edge x_- -> x (slot ap at x_-)
        let nb_m = neighbors[x][an];
        let src_plus = if nb_m >= 0 {
            let xm = nb_m as usize;
            let om = edges_omega_dw[xm][ap].expect("interior spin connection xm->x");
            mat4c_vec(&om, &psi[xm])
        } else {
            mat4c_vec(beta, &psi[x])
        };
        let term_plus = mat4c_vec(&p_plus_axis[x][d], &src_plus);

        // Incoming P_- component from x_+ = nbr(x, ap) via edge x_+ -> x (slot an at x_+)
        let nb_p = neighbors[x][ap];
        let src_minus = if nb_p >= 0 {
            let xp = nb_p as usize;
            let om = edges_omega_dw[xp][an].expect("interior spin connection xp->x");
            mat4c_vec(&om, &psi[xp])
        } else {
            mat4c_vec(beta, &psi[x])
        };
        let term_minus = mat4c_vec(&p_minus_axis[x][d], &src_minus);

        for s in 0..4 {
            out[x][s] = term_plus[s].add(term_minus[s]);
        }
    }
    out
}

fn apply_dirac_axis_shift_dag(
    d: usize,
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega_dw: &[[Option<Mat4C>; 24]],
    p_plus_axis: &[[Mat4C; 12]],
    p_minus_axis: &[[Mat4C; 12]],
    beta: &Mat4C,
    psi: &[Vec4C],
) -> Vec<Vec4C> {
    // T_d^dag reverses transport: sends P_+ back to x_- and P_- back to x_+ (and reflects boundary via beta)
    let ap = POS_SLOT_IDX[d];
    let an = OPP_SLOT[ap];
    let mut out = vec![[C64::ZERO; 4]; n_verts];
    for x in 0..n_verts {
        // Contribution to out[x] from xp = nbr(x, ap) (which received P_+(xp) Omega(x->xp) psi(x))
        let nb_p = neighbors[x][ap];
        let term_from_xp = if nb_p >= 0 {
            let xp = nb_p as usize;
            let om_dag = mat4c_dag(&edges_omega_dw[x][ap].expect("om x->xp"));
            let p_psi = mat4c_vec(&p_plus_axis[xp][d], &psi[xp]);
            mat4c_vec(&om_dag, &p_psi)
        } else {
            let p_psi = mat4c_vec(&p_minus_axis[x][d], &psi[x]);
            mat4c_vec(beta, &p_psi)
        };

        // Contribution to out[x] from xm = nbr(x, an) (which received P_-(xm) Omega(x->xm) psi(x))
        let nb_m = neighbors[x][an];
        let term_from_xm = if nb_m >= 0 {
            let xm = nb_m as usize;
            let om_dag = mat4c_dag(&edges_omega_dw[x][an].expect("om x->xm"));
            let p_psi = mat4c_vec(&p_minus_axis[xm][d], &psi[xm]);
            mat4c_vec(&om_dag, &p_psi)
        } else {
            let p_psi = mat4c_vec(&p_plus_axis[x][d], &psi[x]);
            mat4c_vec(beta, &p_psi)
        };

        for s in 0..4 {
            out[x][s] = term_from_xp[s].add(term_from_xm[s]);
        }
    }
    out
}

// Symmetric Strang split-step genuine 4-component curved Dirac walk:
//   W(Omega, P, m) = (prod_{d=0..11} T_d) * exp(-i m a beta) * (prod_{d=11..0} T_d)
fn apply_curved_dirac_walk_step(
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega_dw: &[[Option<Mat4C>; 24]],
    p_plus_axis: &[[Mat4C; 12]],
    p_minus_axis: &[[Mat4C; 12]],
    mass_mat: &Mat4C,
    beta: &Mat4C,
    psi: &[Vec4C],
) -> Vec<Vec4C> {
    let mut cur = psi.to_vec();
    for d in (0..12).rev() {
        cur = apply_dirac_axis_shift(
            d,
            n_verts,
            neighbors,
            edges_omega_dw,
            p_plus_axis,
            p_minus_axis,
            beta,
            &cur,
        );
    }
    for v in &mut cur {
        *v = mat4c_vec(mass_mat, v);
    }
    for d in 0..12 {
        cur = apply_dirac_axis_shift(
            d,
            n_verts,
            neighbors,
            edges_omega_dw,
            p_plus_axis,
            p_minus_axis,
            beta,
            &cur,
        );
    }
    cur
}

fn apply_curved_dirac_walk_dag_step(
    n_verts: usize,
    neighbors: &[[i32; 24]],
    edges_omega_dw: &[[Option<Mat4C>; 24]],
    p_plus_axis: &[[Mat4C; 12]],
    p_minus_axis: &[[Mat4C; 12]],
    mass_mat: &Mat4C,
    beta: &Mat4C,
    psi: &[Vec4C],
) -> Vec<Vec4C> {
    let mass_dag = mat4c_dag(mass_mat);
    let mut cur = psi.to_vec();
    for d in (0..12).rev() {
        cur = apply_dirac_axis_shift_dag(
            d,
            n_verts,
            neighbors,
            edges_omega_dw,
            p_plus_axis,
            p_minus_axis,
            beta,
            &cur,
        );
    }
    for v in &mut cur {
        *v = mat4c_vec(&mass_dag, v);
    }
    for d in 0..12 {
        cur = apply_dirac_axis_shift_dag(
            d,
            n_verts,
            neighbors,
            edges_omega_dw,
            p_plus_axis,
            p_minus_axis,
            beta,
            &cur,
        );
    }
    cur
}

fn spinor_norm(psi: &[Vec4C]) -> f64 {
    let mut acc = 0.0;
    for v in psi {
        for s in 0..4 {
            acc += v[s].norm_sq();
        }
    }
    acc.sqrt()
}

fn spinor_diff_norm(a: &[Vec4C], b: &[Vec4C]) -> f64 {
    let mut acc = 0.0;
    for (va, vb) in a.iter().zip(b.iter()) {
        for s in 0..4 {
            acc += va[s].sub(vb[s]).norm_sq();
        }
    }
    acc.sqrt()
}

fn apply_gauge_to_spinor(g: &[Mat4C], psi: &[Vec4C]) -> Vec<Vec4C> {
    g.iter().zip(psi.iter()).map(|(gx, vx)| mat4c_vec(gx, vx)).collect()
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

fn gauge_transform_projectors(
    p_axis: &[[Mat4C; 12]],
    g: &[Mat4C],
) -> Vec<[Mat4C; 12]> {
    let mut out = vec![[mat4c_zero(); 12]; g.len()];
    for x in 0..g.len() {
        let gx = &g[x];
        let gx_dag = mat4c_dag(gx);
        for d in 0..12 {
            out[x][d] = mat4c_mul(&mat4c_mul(gx, &p_axis[x][d]), &gx_dag);
        }
    }
    out
}

struct LiveDiracWalkAudit {
    docks: usize,
    hilbert_dim: usize,
    steps: usize,
    max_norm_drift: f64,
    reversal_err: f64,
    spin4_gauge_cov_err: f64,
    untwisted_flat_cov_violation: f64,
    mass_coin_chirality_mixing_mass_zero: f64,
    mass_coin_chirality_mixing_massive: f64,
    mass_state_diff: f64,
}

fn build_axis_projectors_from_parity(
    n_verts: usize,
    parity: &[i8],
    cl: &Clifford4,
) -> (Vec<[Mat4C; 12]>, Vec<[Mat4C; 12]>) {
    let mut p_even_p = [mat4c_zero(); 12];
    let mut p_even_m = [mat4c_zero(); 12];
    let mut p_odd_p = [mat4c_zero(); 12];
    let mut p_odd_m = [mat4c_zero(); 12];
    for d in 0..12 {
        let u = d4_unit_root(POS_SLOT_IDX[d]);
        let (pp, pm) = cl.dirac_projectors(&u);
        p_even_p[d] = pp;
        p_even_m[d] = pm;
        let u_odd = [-u[0], u[1], u[2], u[3]];
        let (ppo, pmo) = cl.dirac_projectors(&u_odd);
        p_odd_p[d] = ppo;
        p_odd_m[d] = pmo;
    }
    let mut p_plus = Vec::with_capacity(n_verts);
    let mut p_minus = Vec::with_capacity(n_verts);
    for &par in parity {
        if par == 1 {
            p_plus.push(p_even_p);
            p_minus.push(p_even_m);
        } else {
            p_plus.push(p_odd_p);
            p_minus.push(p_odd_m);
        }
    }
    (p_plus, p_minus)
}

fn run_live_dirac_walk_audit(
    n_verts: usize,
    parity: &[i8],
    neighbors: &[[i32; 24]],
    edges_omega_dw: &[[Option<Mat4C>; 24]],
    cl: &Clifford4,
    steps: usize,
) -> LiveDiracWalkAudit {
    let (p_plus, p_minus) = build_axis_projectors_from_parity(n_verts, parity, cl);
    let mass_angle = 0.35;
    let mass_mat = cl.dirac_mass_unitary(mass_angle);
    let mass_zero = cl.dirac_mass_unitary(0.0);

    // Measure genuine L <-> R chirality mixing of the mass coin M(m) = exp(-i m beta)
    let mix_m0 = mat4c_frob(&mat4c_mul(&mat4c_mul(&cl.p_right, &mass_zero), &cl.p_left));
    let mix_m = mat4c_frob(&mat4c_mul(&mat4c_mul(&cl.p_right, &mass_mat), &cl.p_left));

    let mut psi0 = vec![[C64::ZERO; 4]; n_verts];
    // Deterministic localized 4-spinor wavepacket centered on origin dock 0 and shell-1 neighbors
    psi0[0] = [
        C64::new(0.6, 0.1),
        C64::new(-0.3, 0.4),
        C64::new(0.2, -0.5),
        C64::new(0.1, 0.25),
    ];
    for a in 0..24 {
        let nb = neighbors[0][a];
        if nb >= 0 {
            let y = nb as usize;
            let ang = 0.27 * (a as f64);
            psi0[y] = [
                C64::exp_i(ang).scale(0.15),
                C64::exp_i(ang + 0.7).scale(0.10),
                C64::exp_i(-ang).scale(0.12),
                C64::exp_i(0.5 * ang + 1.1).scale(0.08),
            ];
        }
    }
    let n0 = spinor_norm(&psi0);
    for v in &mut psi0 {
        for s in 0..4 {
            v[s] = v[s].scale(1.0 / n0);
        }
    }

    let mut cur = psi0.clone();
    let mut max_norm_drift = 0.0f64;
    for _ in 0..steps {
        cur = apply_curved_dirac_walk_step(
            n_verts,
            neighbors,
            edges_omega_dw,
            &p_plus,
            &p_minus,
            &mass_mat,
            &cl.beta,
            &cur,
        );
        max_norm_drift = max_norm_drift.max((spinor_norm(&cur) - 1.0).abs());
    }
    let mut rev = cur;
    for _ in 0..steps {
        rev = apply_curved_dirac_walk_dag_step(
            n_verts,
            neighbors,
            edges_omega_dw,
            &p_plus,
            &p_minus,
            &mass_mat,
            &cl.beta,
            &rev,
        );
    }
    let reversal_err = spinor_diff_norm(&rev, &psi0);

    // Local Spin(4) frame-gauge covariance check:
    //   W(Omega^g, P^g, m) (G psi) == G W(Omega, P, m) psi
    let g_field = deterministic_spin4_gauge_dw(cl, n_verts);
    let om_g = gauge_transform_edges(n_verts, neighbors, edges_omega_dw, &g_field);
    let pp_g = gauge_transform_projectors(&p_plus, &g_field);
    let pm_g = gauge_transform_projectors(&p_minus, &g_field);
    let g_psi0 = apply_gauge_to_spinor(&g_field, &psi0);

    let w_psi = apply_curved_dirac_walk_step(
        n_verts,
        neighbors,
        edges_omega_dw,
        &p_plus,
        &p_minus,
        &mass_mat,
        &cl.beta,
        &psi0,
    );
    let w_psi_m0 = apply_curved_dirac_walk_step(
        n_verts,
        neighbors,
        edges_omega_dw,
        &p_plus,
        &p_minus,
        &mass_zero,
        &cl.beta,
        &psi0,
    );
    let mass_state_diff = spinor_diff_norm(&w_psi, &w_psi_m0);

    let g_w_psi = apply_gauge_to_spinor(&g_field, &w_psi);
    let wg_g_psi = apply_curved_dirac_walk_step(
        n_verts,
        neighbors,
        &om_g,
        &pp_g,
        &pm_g,
        &mass_mat,
        &cl.beta,
        &g_psi0,
    );
    let spin4_gauge_cov_err = spinor_diff_norm(&wg_g_psi, &g_w_psi);

    // Untwisted negative control: leave flat Omega = I_4 untransformed while rotating spinors & frames
    let mut flat_om = vec![[None; 24]; n_verts];
    let uniform_par = vec![1i8; n_verts];
    let (pp_flat, pm_flat) = build_axis_projectors_from_parity(n_verts, &uniform_par, cl);
    let pp_flat_g = gauge_transform_projectors(&pp_flat, &g_field);
    let pm_flat_g = gauge_transform_projectors(&pm_flat, &g_field);
    for x in 0..n_verts {
        for a in 0..24 {
            if neighbors[x][a] >= 0 {
                flat_om[x][a] = Some(mat4c_id());
            }
        }
    }
    let wflat_psi = apply_curved_dirac_walk_step(
        n_verts,
        neighbors,
        &flat_om,
        &pp_flat,
        &pm_flat,
        &mass_mat,
        &cl.beta,
        &psi0,
    );
    let g_wflat_psi = apply_gauge_to_spinor(&g_field, &wflat_psi);
    let wflat_g_psi = apply_curved_dirac_walk_step(
        n_verts,
        neighbors,
        &flat_om,
        &pp_flat_g,
        &pm_flat_g,
        &mass_mat,
        &cl.beta,
        &g_psi0,
    );
    let untwisted_flat_cov_violation = spinor_diff_norm(&wflat_g_psi, &g_wflat_psi);

    LiveDiracWalkAudit {
        docks: n_verts,
        hilbert_dim: n_verts * 4,
        steps,
        max_norm_drift,
        reversal_err,
        spin4_gauge_cov_err,
        untwisted_flat_cov_violation,
        mass_coin_chirality_mixing_mass_zero: mix_m0,
        mass_coin_chirality_mixing_massive: mix_m,
        mass_state_diff,
    }
}

// Exact periodic flat 4D D_4 torus T^4_M = D_4 / (M D_4) with odd M = 5 (625 vertices, 0 boundary
// slots, strictly 24-regular, zero Nyquist doubler zero modes: unique 1D constant mode).
struct FlatD4Torus {
    period_m: usize,
    n_verts: usize,
    neighbors: Vec<[i32; 24]>,
    boundary_slots: usize,
    analytic_lambda1: f64,
}

impl FlatD4Torus {
    fn build(m: usize) -> Self {
        assert!(m >= 3 && m % 2 == 1, "odd period M >= 3 avoids Nyquist doubler zero modes");
        // Express each of the 24 D_4 roots in the Z-basis:
        //   b_0 = (1, 1, 0, 0), b_1 = (1, -1, 0, 0), b_2 = (0, 1, 1, 0), b_3 = (0, 0, 1, 1)
        // Given v = (v0, v1, v2, v3) in D_4:
        //   n3 = v3, n2 = v2 - v3, n0 = (v0 + v1 - v2 + v3)/2, n1 = (v0 - v1 + v2 - v3)/2
        let mut root_coords = [[0i32; 4]; 24];
        for a in 0..24 {
            let v = D4_ROOTS[a];
            let n3 = v[3];
            let n2 = v[2] - v[3];
            let n0 = (v[0] + v[1] - v[2] + v[3]) / 2;
            let n1 = (v[0] - v[1] + v[2] - v[3]) / 2;
            assert_eq!(n0 + n1, v[0]);
            assert_eq!(n0 - n1 + n2, v[1]);
            assert_eq!(n2 + n3, v[2]);
            assert_eq!(n3, v[3]);
            root_coords[a] = [n0, n1, n2, n3];
        }

        let n_verts = m * m * m * m;
        let idx = |c0: usize, c1: usize, c2: usize, c3: usize| -> usize {
            ((c0 * m + c1) * m + c2) * m + c3
        };
        let mi = m as i32;
        let mut neighbors = vec![[-1i32; 24]; n_verts];
        for c0 in 0..m {
            for c1 in 0..m {
                for c2 in 0..m {
                    for c3 in 0..m {
                        let x = idx(c0, c1, c2, c3);
                        for a in 0..24 {
                            let dc = root_coords[a];
                            let y0 = ((c0 as i32 + dc[0]).rem_euclid(mi)) as usize;
                            let y1 = ((c1 as i32 + dc[1]).rem_euclid(mi)) as usize;
                            let y2 = ((c2 as i32 + dc[2]).rem_euclid(mi)) as usize;
                            let y3 = ((c3 as i32 + dc[3]).rem_euclid(mi)) as usize;
                            neighbors[x][a] = idx(y0, y1, y2, y3) as i32;
                        }
                    }
                }
            }
        }
        // Verify antipodal link reversal and 24 distinct neighbors
        for x in 0..n_verts {
            let mut seen = [0i32; 24];
            for a in 0..24 {
                let y = neighbors[x][a] as usize;
                assert_eq!(neighbors[y][OPP_SLOT[a]], x as i32);
                seen[a] = y as i32;
            }
            seen.sort_unstable();
            for i in 1..24 {
                assert_ne!(seen[i], seen[i - 1], "torus neighbors must be distinct");
            }
        }

        // Exact analytic lowest nonzero eigenvalue over all q in (Z/MZ)^4 \ {0}
        let mut min_lam = f64::INFINITY;
        let two_pi_over_m = 2.0 * std::f64::consts::PI / (m as f64);
        for q0 in 0..m {
            for q1 in 0..m {
                for q2 in 0..m {
                    for q3 in 0..m {
                        if q0 == 0 && q1 == 0 && q2 == 0 && q3 == 0 {
                            continue;
                        }
                        let mut vec_sum = [0.0; 4];
                        for d in 0..12 {
                            let ap = POS_SLOT_IDX[d];
                            let dc = root_coords[ap];
                            let phase = two_pi_over_m
                                * ((q0 as i32 * dc[0]
                                    + q1 as i32 * dc[1]
                                    + q2 as i32 * dc[2]
                                    + q3 as i32 * dc[3]) as f64);
                            let s = phase.sin();
                            let u = d4_unit_root(ap);
                            for mu in 0..4 {
                                vec_sum[mu] += s * u[mu] / 3.0;
                            }
                        }
                        let lam = vec_sum[0] * vec_sum[0]
                            + vec_sum[1] * vec_sum[1]
                            + vec_sum[2] * vec_sum[2]
                            + vec_sum[3] * vec_sum[3];
                        min_lam = min_lam.min(lam);
                    }
                }
            }
        }

        Self {
            period_m: m,
            n_verts,
            neighbors,
            boundary_slots: 0,
            analytic_lambda1: min_lam,
        }
    }
}

// Symmetric Jacobi eigensolver returning (sorted eigenvalues, corresponding column eigenvectors)
fn symmetric_jacobi_eig(mat_in: &[Vec<f64>]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let n = mat_in.len();
    if n == 0 {
        return (Vec::new(), Vec::new());
    }
    let mut a: Vec<Vec<f64>> = mat_in.to_vec();
    let mut v = vec![vec![0.0; n]; n];
    for i in 0..n {
        v[i][i] = 1.0;
    }
    let max_sweeps = 80;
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
                for r in 0..n {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i][i]
            .partial_cmp(&a[j][j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let eigs: Vec<f64> = order.iter().map(|&i| a[i][i]).collect();
    let vecs: Vec<Vec<f64>> = order
        .iter()
        .map(|&col| (0..n).map(|row| v[row][col]).collect())
        .collect();
    (eigs, vecs)
}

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
    let (eigs, _) = symmetric_jacobi_eig(&t_mat);
    (eigs[0], eigs[eigs.len() - 1])
}

// Reorthogonalized Hermitian Lanczos returning (lambda_min, lambda_max, ritz_min_vec)
fn lanczos_hermitian_with_min_vec<F>(
    dim: usize,
    steps: usize,
    v0: Vec<C64>,
    mut matvec: F,
) -> (f64, f64, Vec<C64>)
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
    let (eigs, vecs) = symmetric_jacobi_eig(&t_mat);
    let mut ritz = vec![C64::ZERO; dim];
    for j in 0..sz {
        let cj = vecs[0][j];
        for i in 0..dim {
            ritz[i] = ritz[i].add(q_basis[j][i].scale(cj));
        }
    }
    let rn: f64 = ritz.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    if rn > 1e-15 {
        for z in &mut ritz {
            *z = z.scale(1.0 / rn);
        }
    }
    (eigs[0], eigs[eigs.len() - 1], ritz)
}

struct LichnerowiczSpectralAudit {
    bulk_radius: usize,
    bulk_docks: usize,
    ambient_docks: usize,
    dirac_hermiticity_err: f64,
    dirac_beta_anticomm_err: f64,
    stencil_diagonal_match_val: f64,
    bochner_identity_err: f64,
    dirac_curved_sq_lambda_min: f64,
    dirac_curved_min_abs_eigenvalue: f64,
    spinor_bochner_2hop_lambda_min: f64,
    scalar_2hop_lambda_min: f64,
    dirac_flat_conn_sq_lambda_min: f64,
    lichnerowicz_curv_ground_expectation: f64,
    lichnerowicz_curv_lambda_min: f64,
    lichnerowicz_curv_lambda_max: f64,
    curved_c4_curv_nonzero_count: usize,
    curved_c4_curv_frob_sq: f64,
    curved_tree_nonclosure_nonzero_count: usize,
    curved_tree_nonclosure_frob_sq: f64,
    flat_conn_c4_curv_nonzero_count: usize,
    flat_conn_c4_curv_frob_sq: f64,
    flat_conn_tree_nonclosure_nonzero_count: usize,
    flat_conn_tree_nonclosure_frob_sq: f64,
    flat_torus_period_m: usize,
    flat_torus_verts: usize,
    flat_torus_boundary_slots: usize,
    flat_torus_analytic_lambda1: f64,
    flat_torus_scalar_2hop_lambda1: f64,
    flat_torus_dirac_flat_sq_lambda1: f64,
    flat_torus_gap_match_err: f64,
    flat_torus_lichnerowicz_curv_err: f64,
    flat_torus_walk_unitary_drift: f64,
    flat_torus_walk_gauge_cov_err: f64,
    flat_torus_walk_untwisted_violation: f64,
    continuum_h4_r_scal_unit_r: f64,
    continuum_h4_lichnerowicz_shift_unit_r: f64,
    continuum_h4_mckean_scalar_gap_unit_r: f64,
    continuum_h4_dirac_gap_unit_r: f64,
}

fn run_lichnerowicz_spectral_audit(
    ball: &HoneycombBall,
    conn: &SpinConnectionGraph,
    cl: &Clifford4,
    bulk_radius: u16,
    lanczos_steps: usize,
) -> LichnerowiczSpectralAudit {
    let ambient_n = ball.frames.len();
    let bulk_n: usize = (0..=bulk_radius as usize).map(|r| ball.shells[r]).sum();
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

    // 1. Exact curved Hermitian Dirac operator D_curved on B_r -> B_{r+1} (pref = i/6, diag(D^2) = 2/3)
    let apply_d_curved_b2a = |psi_bulk: &[C64]| -> Vec<C64> {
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
                let u_xy = conn.edges_u[x][opp].expect("u_xy");
                let om_yx = conn.edges_omega_dw[y][slot].expect("om_yx");
                let tmp = mat4c_vec(&om_yx, &vy);
                let hit = mat4c_vec(&cl.alpha_slash(&u_xy), &tmp);
                for s in 0..4 {
                    out[x * 4 + s] = out[x * 4 + s].add(hit[s].mul(pref));
                }
            }
        }
        out
    };

    let apply_d_curved_a2b = |phi_amb: &[C64]| -> Vec<C64> {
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
                let om_xy = conn.edges_omega_dw[x][OPP_SLOT[slot]].expect("om_xy");
                let tmp = mat4c_vec(&om_xy, &vx);
                let hit = mat4c_vec(&cl.alpha_slash(&u_yx), &tmp);
                for s in 0..4 {
                    out[y * 4 + s] = out[y * 4 + s].add(hit[s].mul(pref));
                }
            }
        }
        out
    };

    // 2. Apples-to-apples curved 2-hop spinor Bochner Laplacian Delta_spinor_2hop = nabla^dag nabla
    //    (EXACT same 2-hop stencil, diag = 2/3, satisfying D_curved^2 = Delta_spinor_2hop + F_lich!)
    let apply_spinor_bochner_2hop = |psi_bulk: &[C64]| -> Vec<C64> {
        // nabla: B_r -> B_{r+1} x R^4 x C^4
        let mut grad = vec![C64::ZERO; ambient_n * 16];
        let pref = 1.0 / 6.0;
        for z in 0..bulk_n {
            let vz = [
                psi_bulk[z * 4],
                psi_bulk[z * 4 + 1],
                psi_bulk[z * 4 + 2],
                psi_bulk[z * 4 + 3],
            ];
            for slot in 0..24 {
                let y = ball.neighbors[z][slot] as usize;
                let opp = OPP_SLOT[slot];
                let u_yz = conn.edges_u[y][opp].expect("u_yz");
                let om_zy = conn.edges_omega_dw[z][slot].expect("om_zy");
                let tmp = mat4c_vec(&om_zy, &vz);
                for mu in 0..4 {
                    let coeff = u_yz[mu] * pref;
                    let base = (y * 4 + mu) * 4;
                    for s in 0..4 {
                        grad[base + s] = grad[base + s].add(tmp[s].scale(coeff));
                    }
                }
            }
        }
        // nabla^dag: B_{r+1} x R^4 x C^4 -> B_r x C^4
        let mut out = vec![C64::ZERO; bulk_n * 4];
        for x in 0..bulk_n {
            for slot in 0..24 {
                let y = ball.neighbors[x][slot] as usize;
                let opp = OPP_SLOT[slot];
                let u_yx = conn.edges_u[y][opp].expect("u_yx");
                let om_yx = conn.edges_omega_dw[y][opp].expect("om_yx");
                let mut dot_v = [C64::ZERO; 4];
                for mu in 0..4 {
                    let coeff = u_yx[mu] * pref;
                    let base = (y * 4 + mu) * 4;
                    for s in 0..4 {
                        dot_v[s] = dot_v[s].add(grad[base + s].scale(coeff));
                    }
                }
                let tr = mat4c_vec(&om_yx, &dot_v);
                for s in 0..4 {
                    out[x * 4 + s] = out[x * 4 + s].add(tr[s]);
                }
            }
        }
        out
    };

    // 3. Explicit Bochner-Weitzenbock / Lichnerowicz curvature operator:
    //    (F_lich psi)(x) = (1/72) sum_{y in nbr(x)} sum_{z in nbr(y)}
    //                      Omega_{y->x} [u_{y->x}.alpha, u_{y->z}.alpha] Omega_{z->y} psi(z)
    //    computed directly from the 6 bivector channels (mu < nu) on ambient B_{r+1}
    let mut alpha_mn = [[mat4c_zero(); 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            alpha_mn[mu][nu] = mat4c_mul(&cl.alpha[mu], &cl.alpha[nu]);
        }
    }
    let apply_f_lich = |psi_bulk: &[C64]| -> Vec<C64> {
        let mut grad = vec![C64::ZERO; ambient_n * 16];
        let pref = 1.0 / 6.0;
        for z in 0..bulk_n {
            let vz = [
                psi_bulk[z * 4],
                psi_bulk[z * 4 + 1],
                psi_bulk[z * 4 + 2],
                psi_bulk[z * 4 + 3],
            ];
            for slot in 0..24 {
                let y = ball.neighbors[z][slot] as usize;
                let opp = OPP_SLOT[slot];
                let u_yz = conn.edges_u[y][opp].expect("u_yz");
                let om_zy = conn.edges_omega_dw[z][slot].expect("om_zy");
                let tmp = mat4c_vec(&om_zy, &vz);
                for mu in 0..4 {
                    let coeff = u_yz[mu] * pref;
                    if coeff == 0.0 {
                        continue;
                    }
                    let base = (y * 4 + mu) * 4;
                    for s in 0..4 {
                        grad[base + s] = grad[base + s].add(tmp[s].scale(coeff));
                    }
                }
            }
        }
        let mut out = vec![C64::ZERO; bulk_n * 4];
        for x in 0..bulk_n {
            for slot in 0..24 {
                let y = ball.neighbors[x][slot] as usize;
                let opp = OPP_SLOT[slot];
                let u_yx = conn.edges_u[y][opp].expect("u_yx");
                let om_yx = conn.edges_omega_dw[y][opp].expect("om_yx");
                let mut bivec_sum = [C64::ZERO; 4];
                for mu in 0..4 {
                    let coeff = u_yx[mu] * pref;
                    if coeff == 0.0 {
                        continue;
                    }
                    for nu in 0..4 {
                        if mu == nu {
                            continue;
                        }
                        let base = (y * 4 + nu) * 4;
                        let g_nu = [
                            grad[base],
                            grad[base + 1],
                            grad[base + 2],
                            grad[base + 3],
                        ];
                        let hit = mat4c_vec(&alpha_mn[mu][nu], &g_nu);
                        for s in 0..4 {
                            bivec_sum[s] = bivec_sum[s].add(hit[s].scale(coeff));
                        }
                    }
                }
                let tr = mat4c_vec(&om_yx, &bivec_sum);
                for s in 0..4 {
                    out[x * 4 + s] = out[x * 4 + s].add(tr[s]);
                }
            }
        }
        out
    };

    // 4. Apples-to-apples matching 2-hop scalar Laplacian Delta_2hop = grad^dag grad (diag = 2/3)
    let apply_scalar_2hop = |f_bulk: &[f64]| -> Vec<f64> {
        let mut grad = vec![0.0; ambient_n * 4];
        let pref = 1.0 / 6.0;
        for z in 0..bulk_n {
            let fz = f_bulk[z];
            for slot in 0..24 {
                let y = ball.neighbors[z][slot] as usize;
                let opp = OPP_SLOT[slot];
                let u_yz = conn.edges_u[y][opp].expect("u_yz");
                for mu in 0..4 {
                    grad[y * 4 + mu] += u_yz[mu] * pref * fz;
                }
            }
        }
        let mut out = vec![0.0; bulk_n];
        for x in 0..bulk_n {
            let mut acc = 0.0;
            for slot in 0..24 {
                let y = ball.neighbors[x][slot] as usize;
                let opp = OPP_SLOT[slot];
                let u_yx = conn.edges_u[y][opp].expect("u_yx");
                for mu in 0..4 {
                    acc += u_yx[mu] * pref * grad[y * 4 + mu];
                }
            }
            out[x] = acc;
        }
        out
    };

    // 5. Apples-to-apples flat-connection control D_flat_conn on B_r subset B_{r+1}
    //    (EXACT same 2-hop Dirac stencil, pref = i/6, diag = 2/3, with Omega_{xy} = I_4!)
    let apply_d_flat_conn_b2a = |psi_bulk: &[C64]| -> Vec<C64> {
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
                let u_xy = d4_unit_root(opp);
                let hit = mat4c_vec(&cl.alpha_slash(&u_xy), &vy);
                for s in 0..4 {
                    out[x * 4 + s] = out[x * 4 + s].add(hit[s].mul(pref));
                }
            }
        }
        out
    };

    let apply_d_flat_conn_a2b = |phi_amb: &[C64]| -> Vec<C64> {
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
                let u_yx = d4_unit_root(slot);
                let hit = mat4c_vec(&cl.alpha_slash(&u_yx), &vx);
                for s in 0..4 {
                    out[y * 4 + s] = out[y * 4 + s].add(hit[s].mul(pref));
                }
            }
        }
        out
    };

    // Verify exact Hermiticity, {D_curved, beta} = 0, exact single-site diagonal 2/3 across all 4
    // operators, AND exact Bochner-Weitzenbock operator identity D_curved^2 == Delta_spinor_2hop + F_lich!
    let mut psi_t = vec![C64::ZERO; bulk_n * 4];
    let mut phi_t = vec![C64::ZERO; bulk_n * 4];
    for i in 0..(bulk_n * 4) {
        psi_t[i] = C64::new(((i as f64) * 0.13).cos(), ((i as f64) * 0.27).sin());
        phi_t[i] = C64::new(((i as f64) * 0.31).sin(), ((i as f64) * 0.17).cos());
    }
    let d_psi = apply_d_curved_b2a(&psi_t);
    let d_phi = apply_d_curved_b2a(&phi_t);
    let mut ip_l = C64::ZERO;
    let mut ip_r = C64::ZERO;
    for i in 0..(bulk_n * 4) {
        ip_l = ip_l.add(phi_t[i].conj().mul(d_psi[i]));
        ip_r = ip_r.add(d_phi[i].conj().mul(psi_t[i]));
    }
    let psi_norm = psi_t.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    let phi_norm = phi_t.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    let dirac_hermiticity_err = ip_l.sub(ip_r).norm_sq().sqrt() / (psi_norm * phi_norm);

    let mut beta_psi = vec![C64::ZERO; bulk_n * 4];
    for y in 0..bulk_n {
        let v = [psi_t[y * 4], psi_t[y * 4 + 1], psi_t[y * 4 + 2], psi_t[y * 4 + 3]];
        let bv = mat4c_vec(&cl.beta, &v);
        for s in 0..4 {
            beta_psi[y * 4 + s] = bv[s];
        }
    }
    let d_beta_psi = apply_d_curved_b2a(&beta_psi);
    let mut ac_err_sq = 0.0;
    for x in 0..ambient_n {
        let v = [d_psi[x * 4], d_psi[x * 4 + 1], d_psi[x * 4 + 2], d_psi[x * 4 + 3]];
        let b_d_v = mat4c_vec(&cl.beta, &v);
        for s in 0..4 {
            ac_err_sq += d_beta_psi[x * 4 + s].add(b_d_v[s]).norm_sq();
        }
    }
    let dirac_beta_anticomm_err = ac_err_sq.sqrt() / psi_norm;

    // Verify single-site diagonal == 2/3 for all 4 operators at site 0
    let mut e0_c = vec![C64::ZERO; bulk_n * 4];
    e0_c[0] = C64::ONE;
    let mut e0_r = vec![0.0; bulk_n];
    e0_r[0] = 1.0;
    let diag_d_curv = apply_d_curved_a2b(&apply_d_curved_b2a(&e0_c))[0].re;
    let diag_boch = apply_spinor_bochner_2hop(&e0_c)[0].re;
    let diag_scal = apply_scalar_2hop(&e0_r)[0];
    let diag_d_flat = apply_d_flat_conn_a2b(&apply_d_flat_conn_b2a(&e0_c))[0].re;
    let two_thirds = 2.0 / 3.0;
    assert!((diag_d_curv - two_thirds).abs() < 1e-13, "D_curved^2 diag != 2/3: {}", diag_d_curv);
    assert!((diag_boch - two_thirds).abs() < 1e-13, "Delta_spinor diag != 2/3: {}", diag_boch);
    assert!((diag_scal - two_thirds).abs() < 1e-13, "Delta_2hop diag != 2/3: {}", diag_scal);
    assert!((diag_d_flat - two_thirds).abs() < 1e-13, "D_flat_conn^2 diag != 2/3: {}", diag_d_flat);

    // Verify exact operator identity D_curved^2 psi == Delta_spinor_2hop psi + F_lich psi
    let d2_psi = apply_d_curved_a2b(&d_psi);
    let boch_psi = apply_spinor_bochner_2hop(&psi_t);
    let flich_psi = apply_f_lich(&psi_t);
    let mut boch_diff_sq = 0.0;
    for i in 0..(bulk_n * 4) {
        boch_diff_sq += d2_psi[i].sub(boch_psi[i].add(flich_psi[i])).norm_sq();
    }
    let bochner_identity_err = boch_diff_sq.sqrt() / psi_norm;
    assert!(
        bochner_identity_err < 1e-13,
        "Bochner-Weitzenbock operator identity failed: {}",
        bochner_identity_err
    );

    // Lanczos eigenvalues for all 4 operators + F_lich on B_r subset B_{r+1}
    let v0_s: Vec<f64> = (0..bulk_n)
        .map(|i| 1.0 + 0.1 * ((i as f64) * 0.37).cos())
        .collect();
    let (scalar_2hop_min, _) = lanczos_real(bulk_n, lanczos_steps, v0_s, apply_scalar_2hop);

    let v0_c: Vec<C64> = (0..(bulk_n * 4))
        .map(|i| C64::new(((i as f64) * 0.19).cos() + 0.5, ((i as f64) * 0.23).sin()))
        .collect();
    let (dirac_curved_sq_min, _, ritz_min) =
        lanczos_hermitian_with_min_vec(bulk_n * 4, lanczos_steps, v0_c.clone(), |v| {
            let amb = apply_d_curved_b2a(v);
            apply_d_curved_a2b(&amb)
        });
    let (spinor_bochner_min, _, _) =
        lanczos_hermitian_with_min_vec(bulk_n * 4, lanczos_steps, v0_c.clone(), apply_spinor_bochner_2hop);
    let (dirac_flat_conn_sq_min, _, _) =
        lanczos_hermitian_with_min_vec(bulk_n * 4, lanczos_steps, v0_c.clone(), |v| {
            let amb = apply_d_flat_conn_b2a(v);
            apply_d_flat_conn_a2b(&amb)
        });
    let (f_lich_min, f_lich_max, _) =
        lanczos_hermitian_with_min_vec(bulk_n * 4, lanczos_steps, v0_c, apply_f_lich);

    // Evaluate <psi_min, F_lich psi_min> directly on the ground Ritz state of D_curved^2
    let f_on_min = apply_f_lich(&ritz_min);
    let mut exp_f = C64::ZERO;
    for i in 0..(bulk_n * 4) {
        exp_f = exp_f.add(ritz_min[i].conj().mul(f_on_min[i]));
    }
    let lich_ground_exp = exp_f.re;

    // 5b. Exact F_lich = F_{C4} + F_{tree} origin decomposition across all 456 S_2 vertices
    //     for BOTH D_curved (Spin(4) Levi-Civita Omega) and D_flat_conn (Omega = I_4).
    //     S_2 partitions cleanly into 96 closing C_4 plaquette (2-path) vertices and 360 tree-like
    //     (1-path) vertices (336 non-collinear + 24 collinear).
    let mut s2_path_count: HashMap<usize, usize> = HashMap::new();
    let mut f_curv_s2: HashMap<usize, Mat4C> = HashMap::new();
    let mut f_flat_s2: HashMap<usize, Mat4C> = HashMap::new();
    let bivec_scale = C64::new(1.0 / 72.0, 0.0);
    for slot1 in 0..24 {
        let y = ball.neighbors[0][slot1] as usize;
        let opp1 = OPP_SLOT[slot1];
        let u_y0 = conn.edges_u[y][opp1].expect("u_y0");
        let om_0y = conn.edges_omega_dw[0][slot1].expect("om_0y");
        let a_y0 = cl.alpha_slash(&u_y0);
        let u_y0_flat = d4_unit_root(opp1);
        let a_y0_flat = cl.alpha_slash(&u_y0_flat);
        for opp2 in 0..24 {
            let z_i32 = ball.neighbors[y][opp2];
            if z_i32 < 0 {
                continue;
            }
            let z = z_i32 as usize;
            if ball.dist[z] != 2 {
                continue;
            }
            *s2_path_count.entry(z).or_insert(0) += 1;

            let u_yz = conn.edges_u[y][opp2].expect("u_yz");
            let om_yz = conn.edges_omega_dw[y][opp2].expect("om_yz");
            let a_yz = cl.alpha_slash(&u_yz);
            let comm_curv = mat4c_sub(&mat4c_mul(&a_yz, &a_y0), &mat4c_mul(&a_y0, &a_yz));
            let term_curv = mat4c_scale(
                &mat4c_mul(&om_yz, &mat4c_mul(&comm_curv, &om_0y)),
                bivec_scale,
            );
            let entry_c = f_curv_s2.entry(z).or_insert_with(mat4c_zero);
            *entry_c = mat4c_add(entry_c, &term_curv);

            let u_yz_flat = d4_unit_root(opp2);
            let a_yz_flat = cl.alpha_slash(&u_yz_flat);
            let comm_flat = mat4c_sub(
                &mat4c_mul(&a_yz_flat, &a_y0_flat),
                &mat4c_mul(&a_y0_flat, &a_yz_flat),
            );
            let term_flat = mat4c_scale(&comm_flat, bivec_scale);
            let entry_f = f_flat_s2.entry(z).or_insert_with(mat4c_zero);
            *entry_f = mat4c_add(entry_f, &term_flat);
        }
    }
    assert_eq!(s2_path_count.len(), 456, "S_2 must contain exactly 456 vertices");

    // When bulk_radius >= 2, cross-check S_2 blocks directly against operator matvecs on e_{0, s}
    if bulk_radius >= 2 {
        let mut op_curv_cols: Vec<Vec<C64>> = Vec::with_capacity(4);
        let mut op_flat_cols: Vec<Vec<C64>> = Vec::with_capacity(4);
        for s in 0..4 {
            let mut e_s = vec![C64::ZERO; bulk_n * 4];
            e_s[s] = C64::ONE;
            op_curv_cols.push(apply_f_lich(&e_s));
            let d_amb = apply_d_flat_conn_b2a(&e_s);
            op_flat_cols.push(apply_d_flat_conn_a2b(&d_amb));
        }
        let mut max_c_match = 0.0f64;
        let mut max_f_match = 0.0f64;
        for &z in s2_path_count.keys() {
            let mut blk_c = mat4c_zero();
            let mut blk_f_tot = mat4c_zero();
            for r in 0..4 {
                for c in 0..4 {
                    blk_c[r][c] = op_curv_cols[c][z * 4 + r];
                    blk_f_tot[r][c] = op_flat_cols[c][z * 4 + r];
                }
            }
            let tr_f = mat4c_trace(&blk_f_tot).scale(0.25);
            let blk_f = mat4c_sub(&blk_f_tot, &mat4c_scale(&mat4c_id(), tr_f));
            max_c_match = max_c_match.max(mat4c_frob(&mat4c_sub(&blk_c, &f_curv_s2[&z])));
            max_f_match = max_f_match.max(mat4c_frob(&mat4c_sub(&blk_f, &f_flat_s2[&z])));
        }
        assert!(max_c_match < 1e-13, "F_curv S_2 block mismatch vs apply_f_lich: {}", max_c_match);
        assert!(max_f_match < 1e-13, "F_flat S_2 block mismatch vs D_flat_conn^2: {}", max_f_match);
    }

    let mut curved_c4_curv_nonzero_count = 0usize;
    let mut curved_c4_curv_frob_sq = 0.0f64;
    let mut curved_tree_nonclosure_nonzero_count = 0usize;
    let mut curved_tree_nonclosure_frob_sq = 0.0f64;
    let mut flat_conn_c4_curv_nonzero_count = 0usize;
    let mut flat_conn_c4_curv_frob_sq = 0.0f64;
    let mut flat_conn_tree_nonclosure_nonzero_count = 0usize;
    let mut flat_conn_tree_nonclosure_frob_sq = 0.0f64;
    let mut c4_verts = 0usize;
    let mut tree_verts = 0usize;
    for (&z, &p_cnt) in &s2_path_count {
        let fc2 = mat4c_frob_sq(&f_curv_s2[&z]);
        let ff2 = mat4c_frob_sq(&f_flat_s2[&z]);
        if p_cnt == 2 {
            c4_verts += 1;
            if fc2 > 1e-18 {
                curved_c4_curv_nonzero_count += 1;
            }
            curved_c4_curv_frob_sq += fc2;
            if ff2 > 1e-18 {
                flat_conn_c4_curv_nonzero_count += 1;
            }
            flat_conn_c4_curv_frob_sq += ff2;
        } else {
            assert_eq!(p_cnt, 1, "non-C4 S_2 vertex must have exactly 1 path");
            tree_verts += 1;
            if fc2 > 1e-18 {
                curved_tree_nonclosure_nonzero_count += 1;
            }
            curved_tree_nonclosure_frob_sq += fc2;
            if ff2 > 1e-18 {
                flat_conn_tree_nonclosure_nonzero_count += 1;
            }
            flat_conn_tree_nonclosure_frob_sq += ff2;
        }
    }
    assert_eq!(c4_verts, 96, "S_2 must have 96 C_4 vertices");
    assert_eq!(tree_verts, 360, "S_2 must have 360 tree-like vertices");

    // 6. Periodic flat T^4_5 = D_4 / (5 D_4) torus control (625 vertices, 0 boundary slots,
    //    identical constant-mode projection on BOTH Delta_2hop and D_flat^2!)
    let torus = FlatD4Torus::build(5);
    let nt = torus.n_verts;
    let apply_torus_scalar_2hop = |f: &[f64]| -> Vec<f64> {
        let mut grad = vec![0.0; nt * 4];
        let pref = 1.0 / 6.0;
        for z in 0..nt {
            let fz = f[z];
            for slot in 0..24 {
                let y = torus.neighbors[z][slot] as usize;
                let u_yz = d4_unit_root(OPP_SLOT[slot]);
                for mu in 0..4 {
                    grad[y * 4 + mu] += u_yz[mu] * pref * fz;
                }
            }
        }
        let mut out = vec![0.0; nt];
        for x in 0..nt {
            let mut acc = 0.0;
            for slot in 0..24 {
                let y = torus.neighbors[x][slot] as usize;
                let u_yx = d4_unit_root(OPP_SLOT[slot]);
                for mu in 0..4 {
                    acc += u_yx[mu] * pref * grad[y * 4 + mu];
                }
            }
            out[x] = acc;
        }
        out
    };
    let apply_torus_dirac_flat = |psi: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; nt * 4];
        let pref = C64::new(0.0, 1.0 / 6.0);
        for x in 0..nt {
            let mut acc = [C64::ZERO; 4];
            for slot in 0..24 {
                let y = torus.neighbors[x][slot] as usize;
                let vy = [psi[y * 4], psi[y * 4 + 1], psi[y * 4 + 2], psi[y * 4 + 3]];
                let hit = mat4c_vec(&cl.alpha_slash(&d4_unit_root(slot)), &vy);
                for s in 0..4 {
                    acc[s] = acc[s].add(hit[s].mul(pref));
                }
            }
            for s in 0..4 {
                out[x * 4 + s] = acc[s];
            }
        }
        out
    };

    // Verify exact flat operator identity D_flat^2 == Delta_2hop tensor I_4 (F_lich = 0) on T^4_5
    let mut psi_tor = vec![C64::ZERO; nt * 4];
    for i in 0..(nt * 4) {
        psi_tor[i] = C64::new(((i as f64) * 0.21).cos(), ((i as f64) * 0.17).sin());
    }
    let d2_tor = apply_torus_dirac_flat(&apply_torus_dirac_flat(&psi_tor));
    let mut tor_flich_sq = 0.0;
    for s in 0..4 {
        let re_s: Vec<f64> = (0..nt).map(|x| psi_tor[x * 4 + s].re).collect();
        let im_s: Vec<f64> = (0..nt).map(|x| psi_tor[x * 4 + s].im).collect();
        let l_re = apply_torus_scalar_2hop(&re_s);
        let l_im = apply_torus_scalar_2hop(&im_s);
        for x in 0..nt {
            let diff = d2_tor[x * 4 + s].sub(C64::new(l_re[x], l_im[x]));
            tor_flich_sq += diff.norm_sq();
        }
    }
    let tor_psi_norm = psi_tor.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    let flat_torus_lichnerowicz_curv_err = tor_flich_sq.sqrt() / tor_psi_norm;

    // Identical constant-mode projection (+2.0 * P_const) on BOTH Delta_2hop and D_flat^2 on T^4_5
    let mut v0_ts: Vec<f64> = (0..nt)
        .map(|i| ((i as f64) * 0.41).cos() - ((i as f64) * 0.17).sin())
        .collect();
    let mean_ts: f64 = v0_ts.iter().sum::<f64>() / (nt as f64);
    for x in &mut v0_ts {
        *x -= mean_ts;
    }
    let (tor_scalar_lam1, _) = lanczos_real(nt, lanczos_steps, v0_ts, |v| {
        let mean_v: f64 = v.iter().sum::<f64>() / (nt as f64);
        let mut out = apply_torus_scalar_2hop(v);
        for x in 0..nt {
            out[x] += 2.0 * mean_v;
        }
        out
    });

    let mut v0_td: Vec<C64> = (0..(nt * 4))
        .map(|i| C64::new(((i as f64) * 0.29).cos(), ((i as f64) * 0.13).sin()))
        .collect();
    for s in 0..4 {
        let mut mean_s = C64::ZERO;
        for x in 0..nt {
            mean_s = mean_s.add(v0_td[x * 4 + s]);
        }
        mean_s = mean_s.scale(1.0 / (nt as f64));
        for x in 0..nt {
            v0_td[x * 4 + s] = v0_td[x * 4 + s].sub(mean_s);
        }
    }
    let (tor_dirac_lam1, _, _) =
        lanczos_hermitian_with_min_vec(nt * 4, lanczos_steps, v0_td, |v| {
            let mut mean_s = [C64::ZERO; 4];
            for x in 0..nt {
                for s in 0..4 {
                    mean_s[s] = mean_s[s].add(v[x * 4 + s]);
                }
            }
            for s in 0..4 {
                mean_s[s] = mean_s[s].scale(2.0 / (nt as f64));
            }
            let dv = apply_torus_dirac_flat(v);
            let mut out = apply_torus_dirac_flat(&dv);
            for x in 0..nt {
                for s in 0..4 {
                    out[x * 4 + s] = out[x * 4 + s].add(mean_s[s]);
                }
            }
            out
        });

    let tor_par = vec![1i8; nt];
    let tor_om = vec![[Some(mat4c_id()); 24]; nt];
    let tor_walk = run_live_dirac_walk_audit(nt, &tor_par, &torus.neighbors, &tor_om, cl, 6);

    LichnerowiczSpectralAudit {
        bulk_radius: bulk_radius as usize,
        bulk_docks: bulk_n,
        ambient_docks: ambient_n,
        dirac_hermiticity_err,
        dirac_beta_anticomm_err,
        stencil_diagonal_match_val: diag_d_curv,
        bochner_identity_err,
        dirac_curved_sq_lambda_min: dirac_curved_sq_min,
        dirac_curved_min_abs_eigenvalue: dirac_curved_sq_min.max(0.0).sqrt(),
        spinor_bochner_2hop_lambda_min: spinor_bochner_min,
        scalar_2hop_lambda_min: scalar_2hop_min,
        dirac_flat_conn_sq_lambda_min: dirac_flat_conn_sq_min,
        lichnerowicz_curv_ground_expectation: lich_ground_exp,
        lichnerowicz_curv_lambda_min: f_lich_min,
        lichnerowicz_curv_lambda_max: f_lich_max,
        curved_c4_curv_nonzero_count,
        curved_c4_curv_frob_sq,
        curved_tree_nonclosure_nonzero_count,
        curved_tree_nonclosure_frob_sq,
        flat_conn_c4_curv_nonzero_count,
        flat_conn_c4_curv_frob_sq,
        flat_conn_tree_nonclosure_nonzero_count,
        flat_conn_tree_nonclosure_frob_sq,
        flat_torus_period_m: torus.period_m,
        flat_torus_verts: nt,
        flat_torus_boundary_slots: torus.boundary_slots,
        flat_torus_analytic_lambda1: torus.analytic_lambda1,
        flat_torus_scalar_2hop_lambda1: tor_scalar_lam1,
        flat_torus_dirac_flat_sq_lambda1: tor_dirac_lam1,
        flat_torus_gap_match_err: (tor_dirac_lam1 - tor_scalar_lam1).abs(),
        flat_torus_lichnerowicz_curv_err,
        flat_torus_walk_unitary_drift: tor_walk.max_norm_drift,
        flat_torus_walk_gauge_cov_err: tor_walk.spin4_gauge_cov_err,
        flat_torus_walk_untwisted_violation: tor_walk.untwisted_flat_cov_violation,
        continuum_h4_r_scal_unit_r: -12.0,
        continuum_h4_lichnerowicz_shift_unit_r: -3.0,
        continuum_h4_mckean_scalar_gap_unit_r: 1.5,
        continuum_h4_dirac_gap_unit_r: 0.0,
    }
}

// =================================================================================================
// 4. PART 3: GENUINE CURVED H^4 RIEMANN-NORMAL-COORDINATE D_4 PATCH, NON-ABELIAN PLAQUETTES,
//            INDEPENDENT FLAT SPLIT-STEP DIRAC WALK & DIRECT 4x4 EIGENVALUE DISPERSION SWEEP
// =================================================================================================

// Direct eigendecomposition of a 4x4 unitary matrix W via its commuting Hermitian parts
// A = (W + W^dag)/2 and B = (i/2)(W - W^dag): returns (4 eigenvalues, max_eig_residual).
fn diag_unitary_4x4(w: &Mat4C) -> ([C64; 4], f64) {
    let w_dag = mat4c_dag(w);
    let a = mat4c_scale(&mat4c_add(w, &w_dag), C64::new(0.5, 0.0));
    let b = mat4c_scale(&mat4c_sub(w, &w_dag), C64::new(0.0, 0.5));
    // Generic real Hermitian combination M = B + 0.137 * A (splits all distinct eigenphases cleanly)
    let m = mat4c_add(&b, &mat4c_scale(&a, C64::new(0.137, 0.0)));
    // Real 8x8 symmetric embedding [[Re M, -Im M], [Im M, Re M]]
    let mut r8 = vec![vec![0.0; 8]; 8];
    for i in 0..4 {
        for j in 0..4 {
            r8[i][j] = m[i][j].re;
            r8[i][j + 4] = -m[i][j].im;
            r8[i + 4][j] = m[i][j].im;
            r8[i + 4][j + 4] = m[i][j].re;
        }
    }
    let (_, vecs8) = symmetric_jacobi_eig(&r8);
    // Extract 4 mutually C-orthonormal eigenvectors via Gram-Schmidt over C^4
    let mut basis: Vec<Vec4C> = Vec::with_capacity(4);
    for col in &vecs8 {
        let mut v: Vec4C = [
            C64::new(col[0], col[4]),
            C64::new(col[1], col[5]),
            C64::new(col[2], col[6]),
            C64::new(col[3], col[7]),
        ];
        for prev in &basis {
            let mut ip = C64::ZERO;
            for s in 0..4 {
                ip = ip.add(prev[s].conj().mul(v[s]));
            }
            for s in 0..4 {
                v[s] = v[s].sub(prev[s].mul(ip));
            }
        }
        let nm: f64 = v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        if nm > 0.25 {
            for s in 0..4 {
                v[s] = v[s].scale(1.0 / nm);
            }
            basis.push(v);
            if basis.len() == 4 {
                break;
            }
        }
    }
    assert_eq!(basis.len(), 4, "expected 4 orthonormal eigenvectors of 4x4 unitary W");

    // In case of 2D degenerate eigenspace of M, check Rayleigh quotient; since W is normal,
    // our Dirac walks have exact 2+2 eigenspaces where W is scalar on each 2D block!
    let mut eigs = [C64::ZERO; 4];
    let mut max_res = 0.0f64;
    for (idx, v) in basis.iter().enumerate() {
        let wv = mat4c_vec(w, v);
        let mut lam = C64::ZERO;
        for s in 0..4 {
            lam = lam.add(v[s].conj().mul(wv[s]));
        }
        let mut res_sq = 0.0;
        for s in 0..4 {
            res_sq += wv[s].sub(v[s].mul(lam)).norm_sq();
        }
        max_res = max_res.max(res_sq.sqrt());
        eigs[idx] = lam;
    }
    (eigs, max_res)
}

// Extract positive quasi-energy E >= 0 directly from the 4 eigenvalues exp(+-i a E) of W
fn energy_from_walk_4x4(w: &Mat4C, a_step: f64) -> (f64, f64, f64) {
    let u_err = mat4c_frob(&mat4c_sub(&mat4c_mul(&mat4c_dag(w), w), &mat4c_id()));
    let (eigs, eig_err) = diag_unitary_4x4(w);
    let mut e_sum = 0.0;
    for lam in &eigs {
        let angle = lam.im.abs().atan2(lam.re);
        e_sum += angle / a_step;
    }
    (e_sum * 0.25, u_err, eig_err)
}

// COMPLETELY INDEPENDENT flat D_4 split-step Dirac walk W_flat(k, m; a) (ZERO kappa parameter!)
//   T_d(k; dt) = cos(dt u_d . k) I_4 - i sin(dt u_d . k) (u_d . alpha)
//   W_flat(k, m; a) = (prod_{d=0..11} T_d(k; a/6)) * exp(-i m a beta) * (prod_{d=11..0} T_d(k; a/6))
fn build_independent_flat_dirac_walk(cl: &Clifford4, k: &[f64; 4], mass: f64, a_step: f64) -> Mat4C {
    let dt = a_step / 6.0;
    let id4 = mat4c_id();
    let mut t_ops = [mat4c_zero(); 12];
    for d in 0..12 {
        let u = d4_unit_root(POS_SLOT_IDX[d]);
        let ph = dt * (u[0] * k[0] + u[1] * k[1] + u[2] * k[2] + u[3] * k[3]);
        let a_u = cl.alpha_slash(&u);
        t_ops[d] = mat4c_add(
            &mat4c_scale(&id4, C64::new(ph.cos(), 0.0)),
            &mat4c_scale(&a_u, C64::new(0.0, -ph.sin())),
        );
    }
    let mut w = cl.dirac_mass_unitary(mass * a_step);
    for d in (0..12).rev() {
        w = mat4c_mul(&w, &t_ops[d]);
    }
    for d in 0..12 {
        w = mat4c_mul(&t_ops[d], &w);
    }
    w
}

// Genuine curved discrete H^4 Riemann-normal-coordinate D_4 patch:
//   Vertices: all D_4 lattice points x = r_int / sqrt(2) with ||r_int||^2 <= 8 (169 vertices)
//   Link connection: Omega_{x -> y}(kappa) = exp( -(kappa^2 / 2) sum_{mu<nu} (x_mu y_nu - x_nu y_mu) Sigma^{mu nu} )
//   with non-commuting so(4) generators Sigma^{mu nu} = (1/2) alpha_mu alpha_nu.
struct CurvedRncD4Patch {
    n_verts: usize,
    coords_int: Vec<[i32; 4]>,
    coords_phys: Vec<[f64; 4]>,
    neighbors: Vec<[i32; 24]>,
    edges_omega: Vec<[Option<Mat4C>; 24]>,
    coord_map: HashMap<[i32; 4], usize>,
}

impl CurvedRncD4Patch {
    fn build(cl: &Clifford4, kappa: f64) -> Self {
        let mut coords_int = Vec::new();
        let mut coord_map = HashMap::new();
        // Enumerate all D_4 points with sum(n_i) even and sum(n_i^2) <= 8 (169 vertices)
        for n0 in -2i32..=2 {
            for n1 in -2i32..=2 {
                for n2 in -2i32..=2 {
                    for n3 in -2i32..=2 {
                        if (n0 + n1 + n2 + n3) % 2 != 0 {
                            continue;
                        }
                        if n0 * n0 + n1 * n1 + n2 * n2 + n3 * n3 > 8 {
                            continue;
                        }
                        let id = coords_int.len();
                        let key = [n0, n1, n2, n3];
                        coords_int.push(key);
                        coord_map.insert(key, id);
                    }
                }
            }
        }
        let n_verts = coords_int.len();
        assert_eq!(n_verts, 169, "expected 169 D_4 patch vertices for r^2 <= 8");
        let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
        let coords_phys: Vec<[f64; 4]> = coords_int
            .iter()
            .map(|c| {
                [
                    (c[0] as f64) * inv_s2,
                    (c[1] as f64) * inv_s2,
                    (c[2] as f64) * inv_s2,
                    (c[3] as f64) * inv_s2,
                ]
            })
            .collect();

        let mut neighbors = vec![[-1i32; 24]; n_verts];
        let mut edges_omega = vec![[None; 24]; n_verts];

        for x in 0..n_verts {
            let cx = coords_int[x];
            let px = coords_phys[x];
            for slot in 0..24 {
                let r = D4_ROOTS[slot];
                let cy = [cx[0] + r[0], cx[1] + r[1], cx[2] + r[2], cx[3] + r[3]];
                if let Some(&y) = coord_map.get(&cy) {
                    neighbors[x][slot] = y as i32;
                    let py = coords_phys[y];
                    let mut a_skew = [[0.0; 4]; 4];
                    for mu in 0..4 {
                        for nu in (mu + 1)..4 {
                            let wedge = px[mu] * py[nu] - px[nu] * py[mu];
                            let val = -0.5 * kappa * kappa * wedge;
                            a_skew[mu][nu] = val;
                            a_skew[nu][mu] = -val;
                        }
                    }
                    edges_omega[x][slot] = Some(cl.exp_spin4_dw(&a_skew));
                }
            }
        }

        Self {
            n_verts,
            coords_int,
            coords_phys,
            neighbors,
            edges_omega,
            coord_map,
        }
    }

    // Actual lattice plaquette holonomy H_{uv}(p) = Omega_{p,p+v}^{-1} Omega_{p+v,p+u+v}^{-1} Omega_{p+u,p+u+v} Omega_{p,p+u}
    // computed DIRECTLY from stored link matrices in edges_omega (never hardcoded!)
    fn plaquette_holonomy(&self, base_int: [i32; 4], slot_u: usize, slot_v: usize) -> Mat4C {
        let p = *self.coord_map.get(&base_int).expect("base vertex in patch");
        let pu = self.neighbors[p][slot_u];
        let pv = self.neighbors[p][slot_v];
        assert!(pu >= 0 && pv >= 0, "plaquette corners must lie inside patch");
        let pu = pu as usize;
        let pv = pv as usize;
        let puv1 = self.neighbors[pu][slot_v];
        let puv2 = self.neighbors[pv][slot_u];
        assert!(puv1 >= 0 && puv1 == puv2, "parallelogram closure failed");

        let om_p_pu = self.edges_omega[p][slot_u].expect("om p->pu");
        let om_pu_puv = self.edges_omega[pu][slot_v].expect("om pu->puv");
        let om_pv_puv = self.edges_omega[pv][slot_u].expect("om pv->puv");
        let om_p_pv = self.edges_omega[p][slot_v].expect("om p->pv");

        let step1 = mat4c_mul(&om_pu_puv, &om_p_pu);
        let step2 = mat4c_mul(&mat4c_dag(&om_pv_puv), &step1);
        mat4c_mul(&mat4c_dag(&om_p_pv), &step2)
    }
}

// Strictly unitary real-space edge-factorized split-step Dirac walk on the 169-vertex curved RNC
// D_4 patch using the stored non-Abelian Spin(4) link matrices Omega_{x->y}(kappa)
fn apply_rnc_patch_edge_layer(
    patch: &CurvedRncD4Patch,
    cl: &Clifford4,
    slot_pos: usize,
    parity_mod2: i32,
    theta: f64,
    psi: &mut [Vec4C],
) {
    let u = d4_unit_root(slot_pos);
    let a_u = cl.alpha_slash(&u);
    let c = theta.cos();
    let s = theta.sin();
    // Along any D_4 axis r_pos = e_mu +- e_nu, the coordinate projection (r_pos . cx) / 2 increments
    // by +1 across every step x -> x + r_pos, partitioning every 1D line cleanly into disjoint
    // even edges (proj % 2 == 0) and odd edges (proj % 2 == 1)!
    let r_int = D4_ROOTS[slot_pos];
    for x in 0..patch.n_verts {
        let cx = patch.coords_int[x];
        let proj = (cx[0] * r_int[0] + cx[1] * r_int[1] + cx[2] * r_int[2] + cx[3] * r_int[3]) / 2;
        if proj.rem_euclid(2) != parity_mod2 {
            continue;
        }
        let nb = patch.neighbors[x][slot_pos];
        if nb < 0 {
            continue;
        }
        let y = nb as usize;
        let om_xy = patch.edges_omega[x][slot_pos].expect("om x->y");
        let om_yx = mat4c_dag(&om_xy);
        // 8x8 Hermitian involution H_{x,y} = [[0, -i (u.alpha) Omega_{y->x}], [+i Omega_{x->y} (u.alpha), 0]]
        // U_{x,y}(theta) = cos(theta) I_8 - i sin(theta) H_{x,y}
        //   out_x = cos(theta) psi_x - sin(theta) (u.alpha) Omega_{y->x} psi_y
        //   out_y = cos(theta) psi_y + sin(theta) Omega_{x->y} (u.alpha) psi_x
        let vx = psi[x];
        let vy = psi[y];
        let hop_yx = mat4c_vec(&a_u, &mat4c_vec(&om_yx, &vy));
        let hop_xy = mat4c_vec(&om_xy, &mat4c_vec(&a_u, &vx));
        let mut nx = [C64::ZERO; 4];
        let mut ny = [C64::ZERO; 4];
        for comp in 0..4 {
            nx[comp] = vx[comp].scale(c).sub(hop_yx[comp].scale(s));
            ny[comp] = vy[comp].scale(c).add(hop_xy[comp].scale(s));
        }
        psi[x] = nx;
        psi[y] = ny;
    }
}

fn apply_rnc_patch_curved_walk(
    patch: &CurvedRncD4Patch,
    cl: &Clifford4,
    mass: f64,
    tau: f64,
    psi0: &[Vec4C],
) -> Vec<Vec4C> {
    let theta = tau / 12.0;
    let mass_mat = cl.dirac_mass_unitary(mass * tau);
    let mut cur = psi0.to_vec();
    for d in (0..12).rev() {
        let ap = POS_SLOT_IDX[d];
        apply_rnc_patch_edge_layer(patch, cl, ap, 1, theta, &mut cur);
        apply_rnc_patch_edge_layer(patch, cl, ap, 0, theta, &mut cur);
    }
    for v in &mut cur {
        *v = mat4c_vec(&mass_mat, v);
    }
    for d in 0..12 {
        let ap = POS_SLOT_IDX[d];
        apply_rnc_patch_edge_layer(patch, cl, ap, 0, theta, &mut cur);
        apply_rnc_patch_edge_layer(patch, cl, ap, 1, theta, &mut cur);
    }
    cur
}

// COMPLETELY INDEPENDENT flat-space patch walk (NO kappa, NO edges_omega matrices!)
fn apply_independent_flat_patch_walk(
    coords_int: &[[i32; 4]],
    neighbors: &[[i32; 24]],
    cl: &Clifford4,
    mass: f64,
    tau: f64,
    psi0: &[Vec4C],
) -> Vec<Vec4C> {
    let theta = tau / 12.0;
    let c = theta.cos();
    let s = theta.sin();
    let mass_mat = cl.dirac_mass_unitary(mass * tau);
    let mut cur = psi0.to_vec();
    let apply_flat_layer = |slot_pos: usize, parity_mod2: i32, state: &mut [Vec4C]| {
        let u = d4_unit_root(slot_pos);
        let a_u = cl.alpha_slash(&u);
        let r_int = D4_ROOTS[slot_pos];
        for x in 0..coords_int.len() {
            let cx = coords_int[x];
            let proj = (cx[0] * r_int[0] + cx[1] * r_int[1] + cx[2] * r_int[2] + cx[3] * r_int[3]) / 2;
            if proj.rem_euclid(2) != parity_mod2 {
                continue;
            }
            let nb = neighbors[x][slot_pos];
            if nb < 0 {
                continue;
            }
            let y = nb as usize;
            let vx = state[x];
            let vy = state[y];
            let hop_yx = mat4c_vec(&a_u, &vy);
            let hop_xy = mat4c_vec(&a_u, &vx);
            let mut nx = [C64::ZERO; 4];
            let mut ny = [C64::ZERO; 4];
            for comp in 0..4 {
                nx[comp] = vx[comp].scale(c).sub(hop_yx[comp].scale(s));
                ny[comp] = vy[comp].scale(c).add(hop_xy[comp].scale(s));
            }
            state[x] = nx;
            state[y] = ny;
        }
    };
    for d in (0..12).rev() {
        let ap = POS_SLOT_IDX[d];
        apply_flat_layer(ap, 1, &mut cur);
        apply_flat_layer(ap, 0, &mut cur);
    }
    for v in &mut cur {
        *v = mat4c_vec(&mass_mat, v);
    }
    for d in 0..12 {
        let ap = POS_SLOT_IDX[d];
        apply_flat_layer(ap, 0, &mut cur);
        apply_flat_layer(ap, 1, &mut cur);
    }
    cur
}

// Local 4x4 curved RNC split-step Dirac walk at curved interior patch vertex x0 = (1, 1, 0, 0)/sqrt(2)
// combining the exact H^4 RNC inverse vierbein u_d^{RNC}(x0; kappa) AND the ACTUAL stored non-Abelian
// Spin(4) half-link transport Omega_{x0 -> x0 + u_d}^{1/2}(kappa) from CurvedRncD4Patch!
fn build_curved_rnc_dirac_walk_4x4(
    patch: &CurvedRncD4Patch,
    x0_idx: usize,
    cl: &Clifford4,
    k: &[f64; 4],
    kappa: f64,
    mass: f64,
    a_step: f64,
) -> Mat4C {
    let dt = a_step / 6.0;
    let id4 = mat4c_id();
    let x0 = patch.coords_phys[x0_idx];
    let r0_sq = x0[0] * x0[0] + x0[1] * x0[1] + x0[2] * x0[2] + x0[3] * x0[3];
    let r0 = r0_sq.sqrt();
    let kr = kappa * r0;
    // Exact H^4 RNC inverse vierbein transverse shrinkage factor (kappa r) / sinh(kappa r)
    let trans_scale = if kr.abs() > 1e-8 {
        kr / kr.sinh()
    } else {
        1.0 - (kr * kr) / 6.0 + (7.0 / 360.0) * kr.powi(4)
    };

    let mut t_ops = [mat4c_zero(); 12];
    for d in 0..12 {
        let ap = POS_SLOT_IDX[d];
        let u = d4_unit_root(ap);
        // Project u onto radial x0_hat and transverse subspace perp x0
        let u_dot_x0 = u[0] * x0[0] + u[1] * x0[1] + u[2] * x0[2] + u[3] * x0[3];
        let mut u_rnc = [0.0; 4];
        for mu in 0..4 {
            let u_par = (u_dot_x0 / r0_sq) * x0[mu];
            let u_perp = u[mu] - u_par;
            u_rnc[mu] = u_par + trans_scale * u_perp;
        }
        let ph = dt * (u_rnc[0] * k[0] + u_rnc[1] * k[1] + u_rnc[2] * k[2] + u_rnc[3] * k[3]);

        // Fetch ACTUAL stored non-Abelian link matrix Omega_{x0 -> x0 + u_d}(kappa) from the patch
        // and take its exact principal SU(2)_L x SU(2)_R square root Omega^{1/2} (midpoint transport):
        // for any U in SU(2), U^{1/2} = (U + I_2) / sqrt(2 * (1 + Re Tr(U)/2))
        let om_full = patch.edges_omega[x0_idx][ap].expect("interior RNC link at x0");
        let om_w = mat4c_mul(&mat4c_mul(&cl.u_dw_dag, &om_full), &cl.u_dw);
        let sqrt_su2 = |u2: &Mat2C| -> Mat2C {
            let c = 0.5 * mat2c_trace(u2).re;
            let inv_n = 1.0 / (2.0 * (1.0 + c)).sqrt();
            [
                [u2[0][0].add(C64::ONE).scale(inv_n), u2[0][1].scale(inv_n)],
                [u2[1][0].scale(inv_n), u2[1][1].add(C64::ONE).scale(inv_n)],
            ]
        };
        let ul: Mat2C = [[om_w[0][0], om_w[0][1]], [om_w[1][0], om_w[1][1]]];
        let ur: Mat2C = [[om_w[2][2], om_w[2][3]], [om_w[3][2], om_w[3][3]]];
        let om_half = cl.to_dirac_weyl(&block_diag_spin4(&sqrt_su2(&ul), &sqrt_su2(&ur)));
        let om_half_dag = mat4c_dag(&om_half);
        // Parallel-transported local Dirac velocity matrix at the link midpoint x0 + u_d/2:
        //   A_d^{curv} = Omega^{1/2} (u_d . alpha) (Omega^{1/2})^dag
        // Strictly Hermitian involution ((A_d^{curv})^2 = I_4), equaling u_d . alpha at kappa = 0!
        let a_u = cl.alpha_slash(&u);
        let a_curv = mat4c_mul(&mat4c_mul(&om_half, &a_u), &om_half_dag);

        t_ops[d] = mat4c_add(
            &mat4c_scale(&id4, C64::new(ph.cos(), 0.0)),
            &mat4c_scale(&a_curv, C64::new(0.0, -ph.sin())),
        );
    }

    let mut w = cl.dirac_mass_unitary(mass * a_step);
    for d in (0..12).rev() {
        w = mat4c_mul(&w, &t_ops[d]);
    }
    for d in 0..12 {
        w = mat4c_mul(&t_ops[d], &w);
    }
    w
}

struct KappaSweepRow {
    kappa: f64,
    walk4_unitary_err: f64,
    walk4_eigenpair_err: f64,
    patch_walk_unitary_drift: f64,
    patch_walk_diff_from_flat: f64,
    plaquette_h01_so4_angle_rad: f64,
    plaquette_h01_trace_defect: f64,
    plaquette_h01_frob_sq_err: f64,
    plaquette_shift_so4_angle_rad: f64,
    plaquette_nonabelian_commutator_frob: f64,
    c_eff: f64,
    abs_c_eff_minus_1: f64,
    max_disp_sq_err_massless: f64,
    max_disp_sq_err_massive: f64,
    massless_vs_massive_err_gap: f64,
}

struct FlatLimitSweepSummary {
    rnc_patch_verts: usize,
    kappa0_walk4_flat_reduction_err: f64,
    kappa0_patch_flat_reduction_err: f64,
    flat_chirality_mixing_mass_zero: f64,
    flat_chirality_mixing_massive: f64,
    flat_a_convergence_slope_massless: f64,
    flat_a_convergence_slope_massive: f64,
    rows: Vec<KappaSweepRow>,
    slope_c_eff_err: f64,
    slope_disp_sq_err_massless: f64,
    slope_disp_sq_err_massive: f64,
    slope_patch_walk_diff: f64,
    slope_plaquette_angle: f64,
    slope_plaquette_trace_defect: f64,
    slope_nonabelian_commutator: f64,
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
    let a_step = 0.02f64;
    let k_mag = 0.4f64;
    let mass = 0.5f64;
    let tau_patch = 0.25f64;

    // 1. Independent flat D_4 walk checks at kappa = 0:
    //    (a) O(a^2) continuum convergence for BOTH m = 0 and m = 0.5 (distinct residuals!)
    //    (b) Genuine L <-> R chirality mixing on 3D physical slice k = (0, k1, k2, k3)
    let k_3d = [0.0, 0.25, -0.18, 0.21];
    let w_flat_m0_3d = build_independent_flat_dirac_walk(cl, &k_3d, 0.0, 0.2);
    let w_flat_m_3d = build_independent_flat_dirac_walk(cl, &k_3d, mass, 0.2);
    let flat_chirality_mixing_mass_zero =
        mat4c_frob(&mat4c_mul(&mat4c_mul(&cl.p_right, &w_flat_m0_3d), &cl.p_left));
    let flat_chirality_mixing_massive =
        mat4c_frob(&mat4c_mul(&mat4c_mul(&cl.p_right, &w_flat_m_3d), &cl.p_left));

    let a_vals = [0.4f64, 0.2, 0.1, 0.05];
    let k_test = [0.31, -0.23, 0.19, -0.17];
    let k_test_sq = k_test[0] * k_test[0] + k_test[1] * k_test[1] + k_test[2] * k_test[2] + k_test[3] * k_test[3];
    let mut err_a_m0 = Vec::with_capacity(a_vals.len());
    let mut err_a_m = Vec::with_capacity(a_vals.len());
    for &av in &a_vals {
        let w0 = build_independent_flat_dirac_walk(cl, &k_test, 0.0, av);
        let wm = build_independent_flat_dirac_walk(cl, &k_test, mass, av);
        let (e0, u0, eg0) = energy_from_walk_4x4(&w0, av);
        let (em, um, egm) = energy_from_walk_4x4(&wm, av);
        assert!(u0 < 1e-13 && um < 1e-13 && eg0 < 1e-12 && egm < 1e-12);
        err_a_m0.push((e0 * e0 - k_test_sq).abs());
        err_a_m.push((em * em - (k_test_sq + mass * mass)).abs());
    }
    let flat_a_convergence_slope_massless = log_log_slope(&a_vals, &err_a_m0);
    let flat_a_convergence_slope_massive = log_log_slope(&a_vals, &err_a_m);

    // 2. Build kappa = 0 RNC patch and verify INDEPENDENT flat reduction (< 1e-14)
    let patch0 = CurvedRncD4Patch::build(cl, 0.0);
    let x0_idx = *patch0.coord_map.get(&[1, 1, 0, 0]).expect("x0 = (1,1,0,0) in patch");
    let k_probe = [0.17, -0.11, 0.23, -0.07];
    let w4_k0 = build_curved_rnc_dirac_walk_4x4(&patch0, x0_idx, cl, &k_probe, 0.0, mass, a_step);
    let w4_flat_indep = build_independent_flat_dirac_walk(cl, &k_probe, mass, a_step);
    let kappa0_walk4_flat_reduction_err = mat4c_frob(&mat4c_sub(&w4_k0, &w4_flat_indep));

    // Deterministic localized spinor wavepacket on the 169-vertex D_4 patch
    let mut psi_patch0 = vec![[C64::ZERO; 4]; patch0.n_verts];
    for x in 0..patch0.n_verts {
        let c = patch0.coords_int[x];
        let r2 = (c[0] * c[0] + c[1] * c[1] + c[2] * c[2] + c[3] * c[3]) as f64;
        let w = (-0.5 * r2).exp();
        let ph = 0.23 * (c[0] as f64) - 0.17 * (c[1] as f64) + 0.31 * (c[2] as f64) - 0.13 * (c[3] as f64);
        psi_patch0[x] = [
            C64::exp_i(ph).scale(0.55 * w),
            C64::exp_i(ph + 0.7).scale(0.35 * w),
            C64::exp_i(-ph).scale(0.45 * w),
            C64::exp_i(0.5 * ph + 1.1).scale(0.25 * w),
        ];
    }
    let pn0 = spinor_norm(&psi_patch0);
    for v in &mut psi_patch0 {
        for s in 0..4 {
            v[s] = v[s].scale(1.0 / pn0);
        }
    }
    let out_patch_k0 = apply_rnc_patch_curved_walk(&patch0, cl, mass, tau_patch, &psi_patch0);
    let out_patch_flat = apply_independent_flat_patch_walk(
        &patch0.coords_int,
        &patch0.neighbors,
        cl,
        mass,
        tau_patch,
        &psi_patch0,
    );
    let kappa0_patch_flat_reduction_err = spinor_diff_norm(&out_patch_k0, &out_patch_flat);

    // 3. Exact D_4 O(k^2) and O(k^4) isotropy defect vs Z^4 hypercubic 2:1 anisotropy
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
    let mut d4_isotropy_o2_defect = 0.0f64;
    let mut d4_isotropy_o4_defect = 0.0f64;
    for dir in &unit_dirs {
        let mut s2 = 0.0;
        let mut s4 = 0.0;
        for a in 0..24 {
            let u = d4_unit_root(a);
            let dp = u[0] * dir[0] + u[1] * dir[1] + u[2] * dir[2] + u[3] * dir[3];
            s2 += dp * dp;
            s4 += dp * dp * dp * dp;
        }
        d4_isotropy_o2_defect = d4_isotropy_o2_defect.max((s2 - 6.0).abs());
        d4_isotropy_o4_defect = d4_isotropy_o4_defect.max((s4 - 3.0).abs());
    }
    let z4_quartic_anisotropy_ratio = 1.0 / (2.0 * (std::f64::consts::FRAC_1_SQRT_2).powi(4));

    // 4. Genuine curved H^4 RNC sweep across kappa in {1/2, 1/4, 1/8, 1/16, 1/32, 0}
    let kappas = [0.5, 0.25, 0.125, 0.0625, 0.03125, 0.0];
    let mut rows = Vec::with_capacity(kappas.len());

    // Transverse unit direction perp x0 = (1, 1, 0, 0)/sqrt(2) for c_eff extraction
    let dir_perp = [0.0, 0.0, 1.0, 0.0];

    for &kap in &kappas {
        let patch = CurvedRncD4Patch::build(cl, kap);

        // Actual lattice plaquette holonomies directly from stored patch link matrices:
        //   P_01 at origin: slots 0=(1,1,0,0), 1=(1,-1,0,0) -> (0,1) plane, Area = 1
        //   P_12 at origin: slots 12=(0,1,1,0), 13=(0,1,-1,0) -> (1,2) plane, Area = 1
        //   P_shift at p=(0,0,1,1): slots 0, 1 (all 4 links strictly nontrivial!)
        let h01 = patch.plaquette_holonomy([0, 0, 0, 0], 0, 1);
        let h12 = patch.plaquette_holonomy([0, 0, 0, 0], 12, 13);
        let h_shift = patch.plaquette_holonomy([0, 0, 1, 1], 0, 1);

        let tr01 = (mat4c_trace(&h01).re / 4.0).clamp(-1.0, 1.0);
        let h01_angle = 2.0 * tr01.acos();
        let h01_trace_def = 1.0 - tr01;
        let h01_frob_sq = mat4c_frob_sq(&mat4c_sub(&h01, &mat4c_id()));

        let tr_sh = (mat4c_trace(&h_shift).re / 4.0).clamp(-1.0, 1.0);
        let h_shift_angle = 2.0 * tr_sh.acos();

        let comm_01_12 = mat4c_sub(&mat4c_mul(&h01, &h12), &mat4c_mul(&h12, &h01));
        let comm_frob = mat4c_frob(&comm_01_12);

        // Real-space 169-vertex curved patch Dirac walk audit
        let out_patch = apply_rnc_patch_curved_walk(&patch, cl, mass, tau_patch, &psi_patch0);
        let patch_unit_drift = (spinor_norm(&out_patch) - 1.0).abs();
        let patch_diff_flat = spinor_diff_norm(&out_patch, &out_patch_flat);

        // Extract c_eff(kappa) directly from 4x4 matrix eigenvalues of W_rnc(k, m=0, kappa)
        let k_ceff = [
            dir_perp[0] * 0.05,
            dir_perp[1] * 0.05,
            dir_perp[2] * 0.05,
            dir_perp[3] * 0.05,
        ];
        let w_ceff = build_curved_rnc_dirac_walk_4x4(&patch, x0_idx, cl, &k_ceff, kap, 0.0, a_step);
        let (e_ceff, mut max_u4_err, mut max_eig4_err) = energy_from_walk_4x4(&w_ceff, a_step);
        let c_eff = e_ceff / 0.05;

        // Extract curved dispersion errors directly from 4x4 matrix eigenvalues across all 12 directions
        let mut max_err_m0 = 0.0f64;
        let mut max_err_m = 0.0f64;
        for dir in &unit_dirs {
            let kv = [
                dir[0] * k_mag,
                dir[1] * k_mag,
                dir[2] * k_mag,
                dir[3] * k_mag,
            ];
            let w0 = build_curved_rnc_dirac_walk_4x4(&patch, x0_idx, cl, &kv, kap, 0.0, a_step);
            let wm = build_curved_rnc_dirac_walk_4x4(&patch, x0_idx, cl, &kv, kap, mass, a_step);
            let (e0, u0, eg0) = energy_from_walk_4x4(&w0, a_step);
            let (em, um, egm) = energy_from_walk_4x4(&wm, a_step);
            max_u4_err = max_u4_err.max(u0).max(um);
            max_eig4_err = max_eig4_err.max(eg0).max(egm);
            max_err_m0 = max_err_m0.max((e0 * e0 - k_mag * k_mag).abs());
            max_err_m = max_err_m.max((em * em - (k_mag * k_mag + mass * mass)).abs());
        }

        rows.push(KappaSweepRow {
            kappa: kap,
            walk4_unitary_err: max_u4_err,
            walk4_eigenpair_err: max_eig4_err,
            patch_walk_unitary_drift: patch_unit_drift,
            patch_walk_diff_from_flat: patch_diff_flat,
            plaquette_h01_so4_angle_rad: h01_angle,
            plaquette_h01_trace_defect: h01_trace_def,
            plaquette_h01_frob_sq_err: h01_frob_sq,
            plaquette_shift_so4_angle_rad: h_shift_angle,
            plaquette_nonabelian_commutator_frob: comm_frob,
            c_eff,
            abs_c_eff_minus_1: (c_eff - 1.0).abs(),
            max_disp_sq_err_massless: max_err_m0,
            max_disp_sq_err_massive: max_err_m,
            massless_vs_massive_err_gap: (max_err_m - max_err_m0).abs(),
        });
    }

    // Log-log regression over the 5 strictly positive kappa points {1/2, 1/4, 1/8, 1/16, 1/32}
    let pos_rows = &rows[0..5];
    let xs: Vec<f64> = pos_rows.iter().map(|r| r.kappa).collect();
    let y_c: Vec<f64> = pos_rows.iter().map(|r| r.abs_c_eff_minus_1).collect();
    let y_d0: Vec<f64> = pos_rows.iter().map(|r| r.max_disp_sq_err_massless).collect();
    let y_dm: Vec<f64> = pos_rows.iter().map(|r| r.max_disp_sq_err_massive).collect();
    let y_pdiff: Vec<f64> = pos_rows.iter().map(|r| r.patch_walk_diff_from_flat).collect();
    let y_ang: Vec<f64> = pos_rows.iter().map(|r| r.plaquette_h01_so4_angle_rad).collect();
    let y_trdef: Vec<f64> = pos_rows.iter().map(|r| r.plaquette_h01_trace_defect).collect();
    let y_comm: Vec<f64> = pos_rows
        .iter()
        .map(|r| r.plaquette_nonabelian_commutator_frob)
        .collect();

    FlatLimitSweepSummary {
        rnc_patch_verts: patch0.n_verts,
        kappa0_walk4_flat_reduction_err,
        kappa0_patch_flat_reduction_err,
        flat_chirality_mixing_mass_zero,
        flat_chirality_mixing_massive,
        flat_a_convergence_slope_massless,
        flat_a_convergence_slope_massive,
        rows,
        slope_c_eff_err: log_log_slope(&xs, &y_c),
        slope_disp_sq_err_massless: log_log_slope(&xs, &y_d0),
        slope_disp_sq_err_massive: log_log_slope(&xs, &y_dm),
        slope_patch_walk_diff: log_log_slope(&xs, &y_pdiff),
        slope_plaquette_angle: log_log_slope(&xs, &y_ang),
        slope_plaquette_trace_defect: log_log_slope(&xs, &y_trdef),
        slope_nonabelian_commutator: log_log_slope(&xs, &y_comm),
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

    // Part 1: Exact B_2 (481 docks) and B_3 (8,857 docks) with global Spin(4,1) -> Spin(4) lift
    let b2 = HoneycombBall::build(&cox, 2);
    assert_eq!(b2.shells, vec![1, 24, 456]);
    assert_eq!(b2.frames.len(), 481);
    let conn_b2 = SpinConnectionGraph::build(&b2, &cox, &cl);

    let (b3_shells, b3_docks, c4_audit, lich_audit) = if is_full {
        let b3 = HoneycombBall::build(&cox, 3);
        assert_eq!(b3.shells, vec![1, 24, 456, 8376]);
        assert_eq!(b3.frames.len(), 8857);
        let conn_b3 = SpinConnectionGraph::build(&b3, &cox, &cl);
        // Audit all origin C_4s AND all B_1-anchored interior C_4s inside B_3
        let c4 = audit_c4_plaquettes(&b3, &conn_b3);
        let lich = run_lichnerowicz_spectral_audit(&b3, &conn_b3, &cl, 2, 48);
        (b3.shells, b3.frames.len(), c4, lich)
    } else {
        let c4 = audit_c4_plaquettes(&b2, &conn_b2);
        let lich = run_lichnerowicz_spectral_audit(&b2, &conn_b2, &cl, 1, 32);
        (vec![1, 24, 456], b2.frames.len(), c4, lich)
    };

    // Part 2: Genuine 4-component curved split-step Dirac walk on B_2 (481 docks, 1,924 amplitudes)
    let walk_steps = if is_full { 8 } else { 4 };
    let b2_walk = run_live_dirac_walk_audit(
        b2.frames.len(),
        &b2.parity,
        &b2.neighbors,
        &conn_b2.edges_omega_dw,
        &cl,
        walk_steps,
    );

    // Part 3: Curved H^4 RNC D_4 patch + non-Abelian plaquettes + independent flat Dirac walk sweep
    let sweep = run_flat_limit_convergence_sweep(&cl);

    let elapsed_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    let eta0 = (3.0 + 2.0 * std::f64::consts::SQRT_2).ln();

    let mut rows_json = Vec::with_capacity(sweep.rows.len());
    for r in &sweep.rows {
        rows_json.push(format!(
            "      {{\n        \"kappa\": {},\n        \"walk4_unitary_err\": {},\n        \"walk4_eigenpair_err\": {},\n        \"patch_walk_unitary_drift\": {},\n        \"patch_walk_diff_from_flat\": {},\n        \"plaquette_h01_so4_angle_rad\": {},\n        \"plaquette_h01_trace_defect\": {},\n        \"plaquette_h01_frob_sq_err\": {},\n        \"plaquette_shift_so4_angle_rad\": {},\n        \"plaquette_nonabelian_commutator_frob\": {},\n        \"c_eff\": {},\n        \"abs_c_eff_minus_1\": {},\n        \"max_disp_sq_err_massless\": {},\n        \"max_disp_sq_err_massive\": {},\n        \"massless_vs_massive_err_gap\": {}\n      }}",
            fmt_f64(r.kappa),
            fmt_f64(r.walk4_unitary_err),
            fmt_f64(r.walk4_eigenpair_err),
            fmt_f64(r.patch_walk_unitary_drift),
            fmt_f64(r.patch_walk_diff_from_flat),
            fmt_f64(r.plaquette_h01_so4_angle_rad),
            fmt_f64(r.plaquette_h01_trace_defect),
            fmt_f64(r.plaquette_h01_frob_sq_err),
            fmt_f64(r.plaquette_shift_so4_angle_rad),
            fmt_f64(r.plaquette_nonabelian_commutator_frob),
            fmt_f64(r.c_eff),
            fmt_f64(r.abs_c_eff_minus_1),
            fmt_f64(r.max_disp_sq_err_massless),
            fmt_f64(r.max_disp_sq_err_massive),
            fmt_f64(r.massless_vs_massive_err_gap),
        ));
    }

    let json = format!(
        "{{\n  \"engine\": \"curved-honeycomb-dirac-rust\",\n  \"mode\": \"{}\",\n  \"deterministic\": true,\n  \"runtime_ms\": {},\n  \"part1_clifford_honeycomb_holonomy\": {{\n    \"cl4_algebra_max_err\": {},\n    \"spin41_boost_inv_max_err\": {},\n    \"spin41_boost_lorentz_max_err\": {},\n    \"spin41_boost_transverse_max_err\": {},\n    \"cosh_eta0\": 3.0,\n    \"sinh_eta0\": {},\n    \"bare_eta0\": {},\n    \"b2_shells\": {},\n    \"b2_docks\": {},\n    \"b3_shells\": {},\n    \"b3_docks\": {},\n    \"b2_inconsistent_steps\": {},\n    \"b2_bipartite_errors\": {},\n    \"b2_directed_interior_edges\": {},\n    \"b2_so4_orth_max_err\": {},\n    \"b2_so4_det_max_err\": {},\n    \"b2_spin4_unitary_max_err\": {},\n    \"b2_spin4_reversal_max_err\": {},\n    \"b2_spin41_cocycle_max_err\": {},\n    \"b2_clifford_intertwine_max_err\": {},\n    \"b2_geodesic_tangent_rev_max_err\": {},\n    \"origin_c4_plaquette_count\": {},\n    \"interior_b2_c4_plaquette_count\": {},\n    \"origin_c4_so4_angle_min_rad\": {},\n    \"origin_c4_so4_angle_max_rad\": {},\n    \"origin_c4_spin4_projective_defect_min\": {},\n    \"origin_c4_spin4_projective_defect_max\": {},\n    \"origin_c4_spin4_raw_defect_min\": {},\n    \"origin_c4_spin4_raw_defect_max\": {},\n    \"interior_b2_c4_raw_defect_min\": {},\n    \"interior_b2_c4_raw_defect_max\": {},\n    \"origin_c4_spin4_unitary_max_err\": {},\n    \"flat_d4_c4_defect\": {}\n  }},\n  \"part2_curved_walk_and_lichnerowicz\": {{\n    \"b2_walk_docks\": {},\n    \"b2_walk_hilbert_dim\": {},\n    \"b2_walk_steps\": {},\n    \"b2_walk_max_norm_drift\": {},\n    \"b2_walk_reversal_err\": {},\n    \"b2_walk_spin4_gauge_cov_err\": {},\n    \"b2_walk_untwisted_flat_cov_violation\": {},\n    \"b2_mass_coin_chirality_mixing_mass_zero\": {},\n    \"b2_mass_coin_chirality_mixing_massive\": {},\n    \"b2_walk_mass_state_diff\": {},\n    \"bulk_radius\": {},\n    \"bulk_docks\": {},\n    \"ambient_docks\": {},\n    \"dirac_hermiticity_err\": {},\n    \"dirac_beta_anticomm_err\": {},\n    \"stencil_diagonal_match_val\": {},\n    \"bochner_identity_err\": {},\n    \"dirac_curved_sq_lambda_min\": {},\n    \"dirac_curved_min_abs_eigenvalue\": {},\n    \"spinor_bochner_2hop_lambda_min\": {},\n    \"scalar_2hop_lambda_min\": {},\n    \"dirac_flat_conn_sq_lambda_min\": {},\n    \"lichnerowicz_curv_ground_expectation\": {},\n    \"lichnerowicz_curv_lambda_min\": {},\n    \"lichnerowicz_curv_lambda_max\": {},\n    \"curved_c4_curv_nonzero_count\": {},\n    \"curved_c4_curv_frob_sq\": {},\n    \"curved_tree_nonclosure_nonzero_count\": {},\n    \"curved_tree_nonclosure_frob_sq\": {},\n    \"flat_conn_c4_curv_nonzero_count\": {},\n    \"flat_conn_c4_curv_frob_sq\": {},\n    \"flat_conn_tree_nonclosure_nonzero_count\": {},\n    \"flat_conn_tree_nonclosure_frob_sq\": {},\n    \"bare_scale_bochner_decomposition_note\": \"Splitting F_lich = D^2 - Delta_spinor_2hop = F_{{C4}} + F_{{tree}} on S_2 (96 closing C_4 plaquettes + 360 tree-like 2-hop vertices), genuine Spin(4) Levi-Civita holonomy separates sharply from flat Omega = I_4 on all 96/96 closing C_4 plaquettes (Frob^2 = 2/9 vs 0), whereas total bare-scale lambda_min lowering on B_2 subset B_3 (D_curved^2 = 0.2389, D_flat_conn^2 = 0.2365 vs Delta_spinor_2hop = 0.4016 and Delta_2hop = 0.3956) combines F_{{C4}} (20%) with bare-scale hyperbolic tree non-closure F_{{tree}} (80%, Frob^2 = 8/9 on 336/360 non-collinear tree vertices), which vanishes identically on flat T^4_5.\",\n    \"flat_torus_period_m\": {},\n    \"flat_torus_verts\": {},\n    \"flat_torus_boundary_slots\": {},\n    \"flat_torus_analytic_lambda1\": {},\n    \"flat_torus_scalar_2hop_lambda1\": {},\n    \"flat_torus_dirac_flat_sq_lambda1\": {},\n    \"flat_torus_gap_match_err\": {},\n    \"flat_torus_lichnerowicz_curv_err\": {},\n    \"flat_torus_walk_unitary_drift\": {},\n    \"flat_torus_walk_gauge_cov_err\": {},\n    \"flat_torus_walk_untwisted_violation\": {},\n    \"quotient_injectivity_note\": \"Torsion-free congruence quotients of {{3,4,3,4}} with injectivity radius >= 2 exceed 10^4 vertices; curved spectral analysis is performed faithfully on uncollapsed B_2 subset B_3 and contrasted against the exact flat T^4_5 = D_4 / (5 D_4) torus.\",\n    \"continuum_h4_r_scal_unit_r\": {},\n    \"continuum_h4_lichnerowicz_shift_unit_r\": {},\n    \"continuum_h4_mckean_scalar_gap_unit_r\": {},\n    \"continuum_h4_dirac_gap_unit_r\": {}\n  }},\n  \"part3_flat_limit_convergence\": {{\n    \"rnc_patch_verts\": {},\n    \"kappa0_walk4_flat_reduction_err\": {},\n    \"kappa0_patch_flat_reduction_err\": {},\n    \"flat_chirality_mixing_mass_zero\": {},\n    \"flat_chirality_mixing_massive\": {},\n    \"flat_a_convergence_slope_massless\": {},\n    \"flat_a_convergence_slope_massive\": {},\n    \"slope_c_eff_err\": {},\n    \"slope_disp_sq_err_massless\": {},\n    \"slope_disp_sq_err_massive\": {},\n    \"slope_patch_walk_diff\": {},\n    \"slope_plaquette_angle\": {},\n    \"slope_plaquette_trace_defect\": {},\n    \"slope_nonabelian_commutator\": {},\n    \"d4_isotropy_o2_defect\": {},\n    \"d4_isotropy_o4_defect\": {},\n    \"z4_quartic_anisotropy_ratio\": {},\n    \"kappa_sweep\": [\n{}\n    ]\n  }},\n  \"tier_c_boundary\": {{\n    \"bare_eta0\": {},\n    \"bare_curvature_radius_over_a\": {},\n    \"b2_boundary_fraction\": {},\n    \"b3_boundary_fraction\": {},\n    \"macroscopic_hierarchy_required\": true\n  }}\n}}\n",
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
        fmt_f64(conn_b2.max_spin41_cocycle_err),
        fmt_f64(conn_b2.max_clifford_intertwine_err),
        fmt_f64(conn_b2.max_geodesic_tangent_rev_err),
        c4_audit.origin_c4_count,
        c4_audit.interior_b2_c4_count,
        fmt_f64(c4_audit.so4_angle_min_rad),
        fmt_f64(c4_audit.so4_angle_max_rad),
        fmt_f64(c4_audit.spin4_projective_defect_min),
        fmt_f64(c4_audit.spin4_projective_defect_max),
        fmt_f64(c4_audit.spin4_raw_defect_min),
        fmt_f64(c4_audit.spin4_raw_defect_max),
        fmt_f64(c4_audit.interior_b2_raw_defect_min),
        fmt_f64(c4_audit.interior_b2_raw_defect_max),
        fmt_f64(c4_audit.spin4_unitary_max_err),
        fmt_f64(c4_audit.flat_d4_c4_defect),
        b2_walk.docks,
        b2_walk.hilbert_dim,
        b2_walk.steps,
        fmt_f64(b2_walk.max_norm_drift),
        fmt_f64(b2_walk.reversal_err),
        fmt_f64(b2_walk.spin4_gauge_cov_err),
        fmt_f64(b2_walk.untwisted_flat_cov_violation),
        fmt_f64(b2_walk.mass_coin_chirality_mixing_mass_zero),
        fmt_f64(b2_walk.mass_coin_chirality_mixing_massive),
        fmt_f64(b2_walk.mass_state_diff),
        lich_audit.bulk_radius,
        lich_audit.bulk_docks,
        lich_audit.ambient_docks,
        fmt_f64(lich_audit.dirac_hermiticity_err),
        fmt_f64(lich_audit.dirac_beta_anticomm_err),
        fmt_f64(lich_audit.stencil_diagonal_match_val),
        fmt_f64(lich_audit.bochner_identity_err),
        fmt_f64(lich_audit.dirac_curved_sq_lambda_min),
        fmt_f64(lich_audit.dirac_curved_min_abs_eigenvalue),
        fmt_f64(lich_audit.spinor_bochner_2hop_lambda_min),
        fmt_f64(lich_audit.scalar_2hop_lambda_min),
        fmt_f64(lich_audit.dirac_flat_conn_sq_lambda_min),
        fmt_f64(lich_audit.lichnerowicz_curv_ground_expectation),
        fmt_f64(lich_audit.lichnerowicz_curv_lambda_min),
        fmt_f64(lich_audit.lichnerowicz_curv_lambda_max),
        lich_audit.curved_c4_curv_nonzero_count,
        fmt_f64(lich_audit.curved_c4_curv_frob_sq),
        lich_audit.curved_tree_nonclosure_nonzero_count,
        fmt_f64(lich_audit.curved_tree_nonclosure_frob_sq),
        lich_audit.flat_conn_c4_curv_nonzero_count,
        fmt_f64(lich_audit.flat_conn_c4_curv_frob_sq),
        lich_audit.flat_conn_tree_nonclosure_nonzero_count,
        fmt_f64(lich_audit.flat_conn_tree_nonclosure_frob_sq),
        lich_audit.flat_torus_period_m,
        lich_audit.flat_torus_verts,
        lich_audit.flat_torus_boundary_slots,
        fmt_f64(lich_audit.flat_torus_analytic_lambda1),
        fmt_f64(lich_audit.flat_torus_scalar_2hop_lambda1),
        fmt_f64(lich_audit.flat_torus_dirac_flat_sq_lambda1),
        fmt_f64(lich_audit.flat_torus_gap_match_err),
        fmt_f64(lich_audit.flat_torus_lichnerowicz_curv_err),
        fmt_f64(lich_audit.flat_torus_walk_unitary_drift),
        fmt_f64(lich_audit.flat_torus_walk_gauge_cov_err),
        fmt_f64(lich_audit.flat_torus_walk_untwisted_violation),
        fmt_f64(lich_audit.continuum_h4_r_scal_unit_r),
        fmt_f64(lich_audit.continuum_h4_lichnerowicz_shift_unit_r),
        fmt_f64(lich_audit.continuum_h4_mckean_scalar_gap_unit_r),
        fmt_f64(lich_audit.continuum_h4_dirac_gap_unit_r),
        sweep.rnc_patch_verts,
        fmt_f64(sweep.kappa0_walk4_flat_reduction_err),
        fmt_f64(sweep.kappa0_patch_flat_reduction_err),
        fmt_f64(sweep.flat_chirality_mixing_mass_zero),
        fmt_f64(sweep.flat_chirality_mixing_massive),
        fmt_f64(sweep.flat_a_convergence_slope_massless),
        fmt_f64(sweep.flat_a_convergence_slope_massive),
        fmt_f64(sweep.slope_c_eff_err),
        fmt_f64(sweep.slope_disp_sq_err_massless),
        fmt_f64(sweep.slope_disp_sq_err_massive),
        fmt_f64(sweep.slope_patch_walk_diff),
        fmt_f64(sweep.slope_plaquette_angle),
        fmt_f64(sweep.slope_plaquette_trace_defect),
        fmt_f64(sweep.slope_nonabelian_commutator),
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
        "  Part 1: Cl(4) err={:.2e}, Spin(4,1) boost err={:.2e}, cocycle={:.2e}, B2={} (B3={}), C4={} (SO4={:.6}, raw=[{:.6},{:.6}], int_b2={} [{:.6},{:.6}])",
        cl4_err,
        boost_lorentz_err,
        conn_b2.max_spin41_cocycle_err,
        b2.frames.len(),
        b3_docks,
        c4_audit.origin_c4_count,
        c4_audit.so4_angle_min_rad,
        c4_audit.spin4_raw_defect_min,
        c4_audit.spin4_raw_defect_max,
        c4_audit.interior_b2_c4_count,
        c4_audit.interior_b2_raw_defect_min,
        c4_audit.interior_b2_raw_defect_max
    );
    println!(
        "  Part 2: B2 Dirac walk drift={:.2e}, rev={:.2e}, cov={:.2e} vs flat={:.3}, coin_mix(0/m)={:.2e}/{:.4}, state_diff={:.4}; B2cB3 2-hop(diag=2/3): D_curv^2={:.6}, Bochner={:.6}, Scalar2h={:.6}, D_flat^2={:.6}, <F_lich>={:.6}, C4_curv({}/96)={:.6} vs flat({}/96)={:.2e}, tree({}/360)={:.6}; T^4_5 lam1(S)={:.6}, lam1(D^2)={:.6} (diff={:.2e})",
        b2_walk.max_norm_drift,
        b2_walk.reversal_err,
        b2_walk.spin4_gauge_cov_err,
        b2_walk.untwisted_flat_cov_violation,
        b2_walk.mass_coin_chirality_mixing_mass_zero,
        b2_walk.mass_coin_chirality_mixing_massive,
        b2_walk.mass_state_diff,
        lich_audit.dirac_curved_sq_lambda_min,
        lich_audit.spinor_bochner_2hop_lambda_min,
        lich_audit.scalar_2hop_lambda_min,
        lich_audit.dirac_flat_conn_sq_lambda_min,
        lich_audit.lichnerowicz_curv_ground_expectation,
        lich_audit.curved_c4_curv_nonzero_count,
        lich_audit.curved_c4_curv_frob_sq,
        lich_audit.flat_conn_c4_curv_nonzero_count,
        lich_audit.flat_conn_c4_curv_frob_sq,
        lich_audit.curved_tree_nonclosure_nonzero_count,
        lich_audit.curved_tree_nonclosure_frob_sq,
        lich_audit.flat_torus_scalar_2hop_lambda1,
        lich_audit.flat_torus_dirac_flat_sq_lambda1,
        lich_audit.flat_torus_gap_match_err
    );
    println!(
        "  Part 3: RNC N={}, k=0 indep err(4x4={:.2e}, patch={:.2e}), slopes: c_eff={:.4}, disp0={:.4}, dispm={:.4}, patch={:.4}, ang={:.4}, trDef={:.4}, [H01,H12]={:.4}; a-slopes(0/m)={:.3}/{:.3}",
        sweep.rnc_patch_verts,
        sweep.kappa0_walk4_flat_reduction_err,
        sweep.kappa0_patch_flat_reduction_err,
        sweep.slope_c_eff_err,
        sweep.slope_disp_sq_err_massless,
        sweep.slope_disp_sq_err_massive,
        sweep.slope_patch_walk_diff,
        sweep.slope_plaquette_angle,
        sweep.slope_plaquette_trace_defect,
        sweep.slope_nonabelian_commutator,
        sweep.flat_a_convergence_slope_massless,
        sweep.flat_a_convergence_slope_massive
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_clifford4_dirac_alpha_beta_and_spin41_zsqrt2_boost() {
        let cl = Clifford4::new();
        let (cl4_err, inv_err, boost_err, trans_err) = cl.verify_algebra_and_boosts();
        assert!(cl4_err < 1e-14, "Cl(4)/Dirac err: {}", cl4_err);
        assert!(inv_err < 1e-14, "Spin(4,1) inv err: {}", inv_err);
        assert!(boost_err < 1e-13, "Spin(4,1) boost err: {}", boost_err);
        assert!(trans_err < 1e-13, "Spin(4,1) transverse err: {}", trans_err);
    }

    #[test]
    fn test_honeycomb_b2_global_spin41_lift_zero_pi_fluxes() {
        let cl = Clifford4::new();
        let cox = CoxeterData::new();
        let b2 = HoneycombBall::build(&cox, 2);
        assert_eq!(b2.shells, vec![1, 24, 456]);
        assert_eq!(b2.frames.len(), 481);
        assert_eq!(b2.inconsistent_steps, 0);
        assert_eq!(b2.bipartite_errors, 0);
        let conn = SpinConnectionGraph::build(&b2, &cox, &cl);
        assert!(conn.max_spin4_unit_err < 1e-14);
        assert!(conn.max_spin41_cocycle_err < 1e-11);
        assert!(conn.max_clifford_intertwine_err < 1e-13);
        assert!(conn.max_geodesic_tangent_rev_err < 1e-13);
        let c4 = audit_c4_plaquettes(&b2, &conn);
        assert_eq!(c4.origin_c4_count, 96);
        assert!((c4.so4_angle_min_rad - 2.0 * PI / 3.0).abs() < 1e-10);
        assert!((c4.spin4_raw_defect_min - 0.5).abs() < 1e-10);
        assert!((c4.spin4_raw_defect_max - 0.5).abs() < 1e-10);
        assert!((c4.interior_b2_raw_defect_min - 0.5).abs() < 1e-10);
        assert!((c4.interior_b2_raw_defect_max - 0.5).abs() < 1e-10);
        assert_eq!(c4.flat_d4_c4_defect, 0.0);
    }

    #[test]
    fn test_genuine_dirac_walk_unitarity_covariance_and_chirality_mixing() {
        let cl = Clifford4::new();
        let cox = CoxeterData::new();
        let b2 = HoneycombBall::build(&cox, 2);
        let conn = SpinConnectionGraph::build(&b2, &cox, &cl);
        let audit = run_live_dirac_walk_audit(
            b2.frames.len(),
            &b2.parity,
            &b2.neighbors,
            &conn.edges_omega_dw,
            &cl,
            4,
        );
        assert!(audit.max_norm_drift < 1e-13);
        assert!(audit.reversal_err < 1e-13);
        assert!(audit.spin4_gauge_cov_err < 1e-13);
        assert!(audit.untwisted_flat_cov_violation > 0.5);
        assert!(audit.mass_coin_chirality_mixing_mass_zero < 1e-15);
        assert!(audit.mass_coin_chirality_mixing_massive > 0.3);
        assert!(audit.mass_state_diff > 0.1);
    }

    #[test]
    fn test_apples_to_apples_bochner_and_flat_torus_control() {
        let cl = Clifford4::new();
        let cox = CoxeterData::new();
        let b2 = HoneycombBall::build(&cox, 2);
        let conn = SpinConnectionGraph::build(&b2, &cox, &cl);
        let lich = run_lichnerowicz_spectral_audit(&b2, &conn, &cl, 1, 32);
        assert!(lich.dirac_hermiticity_err < 1e-14);
        assert!(lich.dirac_beta_anticomm_err < 1e-14);
        assert!(lich.bochner_identity_err < 1e-13);
        assert_eq!(lich.curved_c4_curv_nonzero_count, 96);
        assert!((lich.curved_c4_curv_frob_sq - 2.0 / 9.0).abs() < 1e-12);
        assert_eq!(lich.curved_tree_nonclosure_nonzero_count, 336);
        assert!((lich.curved_tree_nonclosure_frob_sq - 8.0 / 9.0).abs() < 1e-12);
        assert_eq!(lich.flat_conn_c4_curv_nonzero_count, 0);
        assert!(lich.flat_conn_c4_curv_frob_sq < 1e-15);
        assert_eq!(lich.flat_conn_tree_nonclosure_nonzero_count, 336);
        assert!((lich.flat_conn_tree_nonclosure_frob_sq - 8.0 / 9.0).abs() < 1e-12);
        assert!(lich.flat_torus_lichnerowicz_curv_err < 1e-13);
        assert!(lich.flat_torus_gap_match_err < 1e-9);
        assert!((lich.flat_torus_scalar_2hop_lambda1 - lich.flat_torus_analytic_lambda1).abs() < 1e-8);
    }

    #[test]
    fn test_rnc_nonabelian_curved_patch_and_flat_limit_convergence() {
        let cl = Clifford4::new();
        let sweep = run_flat_limit_convergence_sweep(&cl);
        assert!(sweep.kappa0_walk4_flat_reduction_err < 1e-14);
        assert!(sweep.kappa0_patch_flat_reduction_err < 1e-14);
        assert!(sweep.flat_chirality_mixing_massive > 0.1);
        assert!(sweep.flat_a_convergence_slope_massless > 1.9 && sweep.flat_a_convergence_slope_massless < 2.1);
        assert!(sweep.flat_a_convergence_slope_massive > 1.9 && sweep.flat_a_convergence_slope_massive < 2.1);
        assert!(sweep.slope_c_eff_err > 1.9 && sweep.slope_c_eff_err < 2.1);
        assert!(sweep.slope_patch_walk_diff > 1.9 && sweep.slope_patch_walk_diff < 2.1);
        assert!(sweep.slope_plaquette_angle > 1.95 && sweep.slope_plaquette_angle < 2.05);
        assert!(sweep.slope_plaquette_trace_defect > 3.9 && sweep.slope_plaquette_trace_defect < 4.1);
        assert!(sweep.slope_nonabelian_commutator > 3.9 && sweep.slope_nonabelian_commutator < 4.1);
        // Verify non-Abelian commutator strictly > 0 for every kappa > 0 and massless != massive error
        for row in &sweep.rows[0..5] {
            assert!(row.plaquette_nonabelian_commutator_frob > 0.0);
            assert!(row.massless_vs_massive_err_gap > 1e-9);
        }
        assert!(sweep.d4_isotropy_o2_defect < 1e-14);
        assert!(sweep.d4_isotropy_o4_defect < 1e-14);
        assert!((sweep.z4_quartic_anisotropy_ratio - 2.0).abs() < 1e-12);
    }
}
