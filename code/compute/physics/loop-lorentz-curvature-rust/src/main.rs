// =================================================================================================
// 1-LOOP FERMION-GAUGE LORENTZ PROTECTION, COLLINS O_h NEGATIVE CONTROL, {4,3,4} HOROSPHERE
// FLATNESS & N-STEP REGGE CURVATURE-HIERARCHY ENGINE
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG),
// CLI: --mode smoke|full --out <path>
//
// Scientific components:
//   1. Part 1: Exact deterministic 4D D_4* Brillouin-zone 1-loop lattice QED quadrature
//      (L in {8, 12, 16, 24} in full mode; L in {8, 12} in smoke mode) computing BOTH the
//      1-loop fermion self-energy kinetic tensor Z_psi^{mu,nu} and the 1-loop gauge vacuum
//      polarization kinetic tensor Pi^{(2)}_{alpha;nu} with exact analytic momentum derivatives
//      (zero finite-difference noise, zero Monte Carlo):
//        - Under W(F_4)-symmetric D_4 (a_t = a_s = 1): verifies off-diagonal vanishing (< 1e-14),
//          diagonal isotropy (< 1e-14), H_4 Hadamard invariance on the W(F_4)-closed even subgrid
//          G_L^{D4}, and |c_fermion^{(1)} - c_gauge^{(1)}| < 1e-14 across all L.
//        - Under Collins et al. (2004) O_h-foliation negative control (a_t / a_s in
//          {0.8, 0.9, 1.1, 1.25} with exact tree-level speed matching c_f^{(0)} = c_gamma^{(0)} = 1):
//          extracts the exact nonzero 1-loop relative speed mismatch Delta c_{f-gamma}^{(1)} ~ O(alpha),
//          verifies exact linear scaling in alpha = 1/137, and quantifies > 10^{11}x violation of
//          Crab Nebula synchrotron bounds.
//   2. Part 2: Exact integer Z[sqrt(2)] O^+(4,1; Z[sqrt(2)]) {4,3,4} horosphere translation
//      matrices T_1, T_2, T_3 preserving eta_{4,1} = diag(-1, 1, 1, 1, 1) and fixing lightlike
//      v_inf = (1, 0, 0, 0, 1) (plus Coxeter F_0 F_1, F_4 F_5, F_8 F_9 in twiceGram coordinates),
//      verifying exact zero commutator [T_i, T_j] = 0 and zero plaquette holonomy vs non-commuting
//      bulk hyperbolic boosts B_1, B_2 (cosh eta_0 = 3) and {3,4,3,4} C_4 plaquette holonomy 2pi/3;
//      paired with an N-step Regge/geodesic subdivision sweep (N in {1, 2, 4, 8, 16, 32},
//      kappa_N = eta_0 / N) computing genuine non-Abelian Spin(4) RNC plaquette holonomy angles and
//      direct 4x4 Hermitian Jacobi eigenvalue extraction of |c_eff(N)^2 - 1| (slope -2.00 in N).
//   3. Part 3: Quantitative astrophysical bounds table comparing W(F_4)-protected D_4 against
//      Collins O_h-foliation controls for Crab Nebula synchrotron, Fermi-LAT GRB 090510, and
//      LHAASO 2024 GRB 221009A.
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. CONSTANTS, D_4 ROOTS, COMPLEX / MATRIX & EXACT Z[sqrt(2)] PRIMITIVES
// =================================================================================================

const POS_D4_ROOTS: [[i32; 4]; 12] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
];

const ALPHA_QED: f64 = 1.0 / 137.0;
const M_FERM: f64 = 0.35;
const R_WILSON: f64 = 1.0;
const MU_IR: f64 = 0.35;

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

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

type Mat2C = [[C64; 2]; 2];
type Mat4C = [[C64; 4]; 4];

fn mat2_mul(a: &Mat2C, b: &Mat2C) -> Mat2C {
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[i][0].mul(b[0][j]).add(a[i][1].mul(b[1][j]));
        }
    }
    out
}

fn mat2_trace(a: &Mat2C) -> C64 {
    a[0][0].add(a[1][1])
}

fn mat4_zero() -> Mat4C {
    [[C64::ZERO; 4]; 4]
}

fn mat4_id() -> Mat4C {
    let mut m = mat4_zero();
    for i in 0..4 {
        m[i][i] = C64::ONE;
    }
    m
}

fn mat4_add(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].add(b[i][j]);
        }
    }
    out
}

fn mat4_sub(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    out
}

fn mat4_scale(a: &Mat4C, s: C64) -> Mat4C {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].mul(s);
        }
    }
    out
}

fn mat4_mul(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = mat4_zero();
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

fn mat4_dag(a: &Mat4C) -> Mat4C {
    let mut out = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat4_trace(a: &Mat4C) -> C64 {
    a[0][0].add(a[1][1]).add(a[2][2]).add(a[3][3])
}

fn mat4_frob(a: &Mat4C) -> f64 {
    let mut s = 0.0;
    for row in a {
        for entry in row {
            s += entry.norm_sq();
        }
    }
    s.sqrt()
}

fn block_diag_spin4(ul: &Mat2C, ur: &Mat2C) -> Mat4C {
    let mut out = mat4_zero();
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = ul[i][j];
            out[i + 2][j + 2] = ur[i][j];
        }
    }
    out
}

struct Clifford4 {
    gamma: [Mat4C; 4],
    alpha: [Mat4C; 4],
    u_dw: Mat4C,
    u_dw_dag: Mat4C,
}

fn build_clifford4() -> Clifford4 {
    let e_blocks: [Mat2C; 4] = [
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]],
        [[C64::ZERO, C64::I], [C64::I, C64::ZERO]],
        [[C64::ZERO, C64::ONE], [C64::new(-1.0, 0.0), C64::ZERO]],
        [[C64::I, C64::ZERO], [C64::ZERO, C64::new(0.0, -1.0)]],
    ];
    let mut gamma = [mat4_zero(); 4];
    for mu in 0..4 {
        let mut g = mat4_zero();
        for i in 0..2 {
            for j in 0..2 {
                g[i][j + 2] = e_blocks[mu][i][j];
                g[j + 2][i] = e_blocks[mu][i][j].conj();
            }
        }
        gamma[mu] = g;
    }
    let g01 = mat4_mul(&gamma[0], &gamma[1]);
    let g012 = mat4_mul(&g01, &gamma[2]);
    let gamma5 = mat4_mul(&g012, &gamma[3]);

    let alpha = [
        mat4_scale(&mat4_mul(&gamma[0], &gamma5), C64::new(0.0, -1.0)),
        mat4_scale(&mat4_mul(&gamma[0], &gamma[1]), C64::I),
        mat4_scale(&mat4_mul(&gamma[0], &gamma[2]), C64::I),
        mat4_scale(&mat4_mul(&gamma[0], &gamma[3]), C64::I),
    ];

    let id4 = mat4_id();
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let v_mat = mat4_scale(
        &mat4_add(&id4, &mat4_scale(&gamma[0], C64::I)),
        C64::new(inv_sqrt2, 0.0),
    );
    let u_mat = mat4_scale(
        &mat4_add(&id4, &mat4_mul(&gamma[0], &gamma5)),
        C64::new(inv_sqrt2, 0.0),
    );
    let u_dw = mat4_mul(&v_mat, &u_mat);
    let u_dw_dag = mat4_dag(&u_dw);

    Clifford4 {
        gamma,
        alpha,
        u_dw,
        u_dw_dag,
    }
}

/// Exact SU(2)_L x SU(2)_R Spin(4) exponential in the Weyl basis for skew-symmetric 4x4 A:
/// exp((1/2) sum_{mu<nu} A_{mu,nu} gamma_mu gamma_nu), transformed to Dirac-Weyl velocity basis.
fn exp_spin4_dw(cl: &Clifford4, a_skew: &[[f64; 4]; 4]) -> Mat4C {
    let mut x_w = mat4_zero();
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let coeff = a_skew[mu][nu];
            if coeff == 0.0 {
                continue;
            }
            let g_mn = mat4_mul(&cl.gamma[mu], &cl.gamma[nu]);
            x_w = mat4_add(&x_w, &mat4_scale(&g_mn, C64::new(0.5 * coeff, 0.0)));
        }
    }
    let exp_su2 = |blk: &Mat2C| -> Mat2C {
        let x2 = mat2_mul(blk, blk);
        let r2 = (-0.5 * mat2_trace(&x2).re).max(0.0);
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
    let u_weyl = block_diag_spin4(&exp_su2(&xl), &exp_su2(&xr));
    mat4_mul(&mat4_mul(&cl.u_dw, &u_weyl), &cl.u_dw_dag)
}

/// Riemann-normal-coordinate H^4 Spin(4) edge parallel transporter:
/// Omega_{x->y}(kappa) = exp( -(kappa^2 / 4) sum_{mu<nu} (x_mu y_nu - x_nu y_mu) alpha_mu alpha_nu ).
fn rnc_link_spin4_dw(cl: &Clifford4, kappa: f64, x: [f64; 4], y: [f64; 4]) -> Mat4C {
    let coeff = -0.5 * kappa * kappa;
    let mut a_skew = [[0.0; 4]; 4];
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let v = coeff * (x[mu] * y[nu] - x[nu] * y[mu]);
            a_skew[mu][nu] = v;
            a_skew[nu][mu] = -v;
        }
    }
    exp_spin4_dw(cl, &a_skew)
}

/// Genuine iterative 4x4 Hermitian Jacobi eigensolver (returns eigenvalues and eigenvector matrix).
fn jacobi_hermitian_4x4(h: &Mat4C) -> ([f64; 4], Mat4C, f64) {
    let mut a = *h;
    let mut v = mat4_id();
    for _sweep in 0..40 {
        let mut max_off = 0.0;
        let mut p = 0;
        let mut q = 1;
        for i in 0..4 {
            for j in (i + 1)..4 {
                let mag = a[i][j].abs();
                if mag > max_off {
                    max_off = mag;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        let apq = a[p][q];
        let r = apq.abs();
        let phase = C64::new(apq.re / r, apq.im / r);
        let phase_conj = phase.conj();
        let app = a[p][p].re;
        let aqq = a[q][q].re;
        let tau = (aqq - app) / (2.0 * r);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;

        // Build unitary 2x2 Givens rotation U in (p, q) plane:
        // U_{pp} = c, U_{pq} = s * phase, U_{qp} = -s * phase_conj, U_{qq} = c
        // Update A <- U^dag A U and V <- V U
        let mut new_a = a;
        // First apply U on the right: B = A U
        let mut b = a;
        for i in 0..4 {
            let aip = a[i][p];
            let aiq = a[i][q];
            b[i][p] = aip.scale(c).sub(aiq.mul(phase_conj).scale(s));
            b[i][q] = aip.mul(phase).scale(s).add(aiq.scale(c));
        }
        // Then apply U^dag on the left: new_a = U^dag B
        for j in 0..4 {
            let bpj = b[p][j];
            let bqj = b[q][j];
            new_a[p][j] = bpj.scale(c).sub(bqj.mul(phase).scale(s));
            new_a[q][j] = bpj.mul(phase_conj).scale(s).add(bqj.scale(c));
        }
        new_a[p][q] = C64::ZERO;
        new_a[q][p] = C64::ZERO;
        a = new_a;

        let mut new_v = v;
        for i in 0..4 {
            let vip = v[i][p];
            let viq = v[i][q];
            new_v[i][p] = vip.scale(c).sub(viq.mul(phase_conj).scale(s));
            new_v[i][q] = vip.mul(phase).scale(s).add(viq.scale(c));
        }
        v = new_v;
    }

    let mut evals = [a[0][0].re, a[1][1].re, a[2][2].re, a[3][3].re];
    evals.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));

    // Verify eigenpair residual ||H V - V diag(a_ii)||_F
    let hv = mat4_mul(h, &v);
    let mut v_lam = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            v_lam[i][j] = v[i][j].scale(a[j][j].re);
        }
    }
    let eig_err = mat4_frob(&mat4_sub(&hv, &v_lam));
    (evals, v, eig_err)
}

/// Exact integer quadratic ring element a + b * sqrt(2).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Default)]
struct ZSqrt2 {
    a: i64,
    b: i64,
}

impl ZSqrt2 {
    const ZERO: ZSqrt2 = ZSqrt2 { a: 0, b: 0 };
    const ONE: ZSqrt2 = ZSqrt2 { a: 1, b: 0 };

    #[inline]
    const fn of_int(k: i64) -> Self {
        Self { a: k, b: 0 }
    }

    #[inline]
    const fn new(a: i64, b: i64) -> Self {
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

    #[inline]
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * std::f64::consts::SQRT_2
    }

    #[inline]
    fn max_abs_comp(self) -> i64 {
        self.a.abs().max(self.b.abs())
    }
}

type Vec5Z = [ZSqrt2; 5];
type Mat5Z = [[ZSqrt2; 5]; 5];

fn mat5z_id() -> Mat5Z {
    let mut m = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = ZSqrt2::ONE;
    }
    m
}

fn mat5z_transpose(a: &Mat5Z) -> Mat5Z {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat5z_mul(a: &Mat5Z, b: &Mat5Z) -> Mat5Z {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut acc = ZSqrt2::ZERO;
            for k in 0..5 {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat5z_vec(a: &Mat5Z, v: &Vec5Z) -> Vec5Z {
    let mut out = [ZSqrt2::ZERO; 5];
    for i in 0..5 {
        let mut acc = ZSqrt2::ZERO;
        for k in 0..5 {
            acc = acc.add(a[i][k].mul(v[k]));
        }
        out[i] = acc;
    }
    out
}

fn vec5z_dot(u: &Vec5Z, v: &Vec5Z) -> ZSqrt2 {
    let mut acc = ZSqrt2::ZERO;
    for i in 0..5 {
        acc = acc.add(u[i].mul(v[i]));
    }
    acc
}

fn mat5z_max_diff(a: &Mat5Z, b: &Mat5Z) -> i64 {
    let mut m = 0;
    for i in 0..5 {
        for j in 0..5 {
            m = m.max(a[i][j].sub(b[i][j]).max_abs_comp());
        }
    }
    m
}

fn vec5z_max_diff(u: &Vec5Z, v: &Vec5Z) -> i64 {
    let mut m = 0;
    for i in 0..5 {
        m = m.max(u[i].sub(v[i]).max_abs_comp());
    }
    m
}

fn mat5z_to_f64_frob_diff(a: &Mat5Z, b: &Mat5Z) -> f64 {
    let mut s = 0.0;
    for i in 0..5 {
        for j in 0..5 {
            let d = a[i][j].sub(b[i][j]).to_f64();
            s += d * d;
        }
    }
    s.sqrt()
}

// =================================================================================================
// 1. PART 1: EXACT 4D D_4* BRILLOUIN-ZONE 1-LOOP FERMION-GAUGE QUADRATURE
// =================================================================================================

#[derive(Clone, Debug)]
struct OneLoopResult {
    l: usize,
    a_t: f64,
    a_s: f64,
    alpha: f64,
    even_subgrid_only: bool,
    n_points: usize,
    tree_level_speed_mismatch: f64,
    z_psi_00: f64,
    z_psi_spatial_mean: f64,
    z_psi_offdiag_max: f64,
    z_psi_spatial_aniso: f64,
    z_psi_time_space_split: f64,
    c_fermion_1loop: f64,
    z_gamma_0: f64,
    z_gamma_s: f64,
    z_gamma_spatial_aniso: f64,
    z_gamma_time_space_split: f64,
    c_gauge_1loop: f64,
    delta_c_1loop: f64,
    abs_delta_c_1loop: f64,
    kappa_asym_eff: f64,
    crab_violation_ratio: f64,
}

fn eval_d4_one_loop_quadrature(
    l: usize,
    a_t: f64,
    alpha: f64,
    even_subgrid_only: bool,
) -> OneLoopResult {
    let a_s = 1.0_f64;
    let a = [a_t, a_s, a_s, a_s];
    let e_sq = 4.0 * PI * alpha;

    // Exact tree-level speed-matched positive D_4 root weights:
    // K_G(p) = sum_r w_r (1 - cos(r . (a p))) = p_0^2 + p_1^2 + p_2^2 + p_3^2 + O(p^4).
    let w_0s = 1.0 / (3.0 * a_t * a_t);
    let w_ss = 0.5 * (1.0 / (a_s * a_s) - w_0s);
    assert!(w_0s > 0.0 && w_ss > 0.0, "link weights must be strictly positive");

    let mut w_root = [0.0_f64; 12];
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        w_root[idx] = if r[0] != 0 { w_0s } else { w_ss };
    }

    // Verify exact tree-level speed matching at p = 0:
    // dP_mu / dp_nu |_{p=0} = delta_{mu,nu} and (1/2) d^2 K_G / dp_nu^2 |_{p=0} = 1.
    let mut tree_err = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut s = 0.0;
            for r in &POS_D4_ROOTS {
                s += (r[mu] as f64) * (r[nu] as f64);
            }
            let dp = (a[nu] / (6.0 * a[mu])) * s;
            let expect = if mu == nu { 1.0 } else { 0.0 };
            tree_err = tree_err.max((dp - expect).abs());
        }
        let mut kg2 = 0.0;
        for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
            let rv = r[mu] as f64;
            kg2 += w_root[idx] * a[mu] * a[mu] * rv * rv;
        }
        tree_err = tree_err.max((0.5 * kg2 - 1.0).abs());
    }

    // Precompute 1D angles theta_n = 2 pi n / L.
    let mut angles = vec![0.0_f64; l];
    for n in 0..l {
        angles[n] = (2.0 * PI * (n as f64)) / (l as f64);
    }

    let mut z_psi_acc = [[0.0_f64; 4]; 4];
    let mut pi2_acc = [[0.0_f64; 4]; 4];
    let mut n_points: usize = 0;

    let inv_6a = [
        1.0 / (6.0 * a[0]),
        1.0 / (6.0 * a[1]),
        1.0 / (6.0 * a[2]),
        1.0 / (6.0 * a[3]),
    ];

    for n0 in 0..l {
        let t0 = angles[n0];
        for n1 in 0..l {
            let t1 = angles[n1];
            for n2 in 0..l {
                let t2 = angles[n2];
                for n3 in 0..l {
                    if even_subgrid_only && ((n0 + n1 + n2 + n3) & 1) != 0 {
                        continue;
                    }
                    n_points += 1;
                    let t3 = angles[n3];

                    let dots = [
                        t0 + t1,
                        t0 - t1,
                        t0 + t2,
                        t0 - t2,
                        t0 + t3,
                        t0 - t3,
                        t1 + t2,
                        t1 - t2,
                        t1 + t3,
                        t1 - t3,
                        t2 + t3,
                        t2 - t3,
                    ];

                    let mut s_val = [0.0_f64; 12];
                    let mut c_val = [0.0_f64; 12];
                    for idx in 0..12 {
                        let (sv, cv) = dots[idx].sin_cos();
                        s_val[idx] = sv;
                        c_val[idx] = cv;
                    }

                    // Gauge kinetic K_G(theta) and Wilson mass M(theta).
                    let mut kg = 0.0_f64;
                    for idx in 0..12 {
                        kg += w_root[idx] * (1.0 - c_val[idx]);
                    }
                    let d_g = kg + MU_IR * MU_IR;
                    let inv_dg = 1.0 / d_g;

                    let m_val = M_FERM + 0.5 * R_WILSON * kg;

                    // Fermion momentum vector P_mu(theta) and analytic 1st/2nd derivatives.
                    let mut p_vec = [0.0_f64; 4];
                    let mut dp = [[0.0_f64; 4]; 4]; // dp[mu][nu] = d P_mu / d p_nu
                    let mut d2p = [[0.0_f64; 4]; 4]; // d2p[mu][nu] = d^2 P_mu / d p_nu^2
                    let mut dm = [0.0_f64; 4];
                    let mut d2m = [0.0_f64; 4];

                    for idx in 0..12 {
                        let r = POS_D4_ROOTS[idx];
                        let sv = s_val[idx];
                        let cv = c_val[idx];
                        let wr = w_root[idx];
                        for mu in 0..4 {
                            let rmu = r[mu] as f64;
                            if rmu == 0.0 {
                                continue;
                            }
                            p_vec[mu] += rmu * sv;
                            dm[mu] += wr * rmu * sv;
                            d2m[mu] += wr * cv; // rmu^2 == 1 whenever rmu != 0
                            for nu in 0..4 {
                                let rnu = r[nu] as f64;
                                if rnu == 0.0 {
                                    continue;
                                }
                                dp[mu][nu] += rmu * rnu * cv;
                                d2p[mu][nu] -= rmu * sv; // rnu^2 == 1 whenever rnu != 0
                            }
                        }
                    }

                    for mu in 0..4 {
                        p_vec[mu] *= inv_6a[mu];
                        dm[mu] *= 0.5 * R_WILSON * a[mu];
                        d2m[mu] *= 0.5 * R_WILSON * a[mu] * a[mu];
                        for nu in 0..4 {
                            dp[mu][nu] *= a[nu] * inv_6a[mu];
                            d2p[mu][nu] *= a[nu] * a[nu] * inv_6a[mu];
                        }
                    }

                    let d_f = m_val * m_val
                        + p_vec[0] * p_vec[0]
                        + p_vec[1] * p_vec[1]
                        + p_vec[2] * p_vec[2]
                        + p_vec[3] * p_vec[3];
                    let inv_df = 1.0 / d_f;

                    let mut g_vec = [0.0_f64; 4];
                    for mu in 0..4 {
                        g_vec[mu] = p_vec[mu] * inv_df;
                    }
                    let h_val = m_val * inv_df;

                    let mut ddf = [0.0_f64; 4];
                    let mut d2df = [0.0_f64; 4];
                    for nu in 0..4 {
                        let mut s1 = m_val * dm[nu];
                        let mut s2 = dm[nu] * dm[nu] + m_val * d2m[nu];
                        for lam in 0..4 {
                            s1 += p_vec[lam] * dp[lam][nu];
                            s2 += dp[lam][nu] * dp[lam][nu] + p_vec[lam] * d2p[lam][nu];
                        }
                        ddf[nu] = 2.0 * s1;
                        d2df[nu] = 2.0 * s2;
                    }

                    let mut dg = [[0.0_f64; 4]; 4];
                    let mut dh = [0.0_f64; 4];
                    let mut d2g = [[0.0_f64; 4]; 4];
                    let mut d2h = [0.0_f64; 4];

                    for nu in 0..4 {
                        dh[nu] = (dm[nu] - h_val * ddf[nu]) * inv_df;
                        d2h[nu] = (d2m[nu] - 2.0 * dh[nu] * ddf[nu] - h_val * d2df[nu]) * inv_df;
                        for mu in 0..4 {
                            let dgm = (dp[mu][nu] - g_vec[mu] * ddf[nu]) * inv_df;
                            dg[mu][nu] = dgm;
                            d2g[mu][nu] =
                                (d2p[mu][nu] - 2.0 * dgm * ddf[nu] - g_vec[mu] * d2df[nu]) * inv_df;
                            // 1-loop fermion self-energy kinetic tensor accumulation
                            z_psi_acc[mu][nu] += inv_dg * dgm;
                        }
                    }

                    // 1-loop gauge vacuum-polarization quadratic kinetic tensor:
                    // Pi^{(2)}_{alpha; nu} = -e^2 int [ -2 (g_alpha g_alpha'' - (g_alpha')^2)
                    //   + sum_lam (g_lam g_lam'' - (g_lam')^2) + (h h'' - (h')^2) ].
                    for nu in 0..4 {
                        let h_term = h_val * d2h[nu] - dh[nu] * dh[nu];
                        let mut g_terms = [0.0_f64; 4];
                        let mut sum_g = 0.0;
                        for lam in 0..4 {
                            let gt = g_vec[lam] * d2g[lam][nu] - dg[lam][nu] * dg[lam][nu];
                            g_terms[lam] = gt;
                            sum_g += gt;
                        }
                        for alpha_pol in 0..4 {
                            pi2_acc[alpha_pol][nu] += -2.0 * g_terms[alpha_pol] + sum_g + h_term;
                        }
                    }
                }
            }
        }
    }

    let dvol = 1.0 / (a_t * a_s * a_s * a_s * (n_points as f64));
    let mut z_psi = [[0.0_f64; 4]; 4];
    let mut pi2 = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            z_psi[mu][nu] = 2.0 * e_sq * dvol * z_psi_acc[mu][nu];
            pi2[mu][nu] = -e_sq * dvol * pi2_acc[mu][nu];
        }
    }

    let z_psi_00 = z_psi[0][0];
    let z_psi_spatial_mean = (z_psi[1][1] + z_psi[2][2] + z_psi[3][3]) / 3.0;
    let mut z_psi_offdiag_max = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            if mu != nu {
                z_psi_offdiag_max = z_psi_offdiag_max.max(z_psi[mu][nu].abs());
            }
        }
    }
    let z_psi_spatial_aniso = (z_psi[1][1] - z_psi[2][2])
        .abs()
        .max((z_psi[2][2] - z_psi[3][3]).abs())
        .max((z_psi[1][1] - z_psi[3][3]).abs());
    let z_psi_time_space_split = z_psi_spatial_mean - z_psi_00;
    let c_fermion_1loop = 1.0 + 0.5 * z_psi_time_space_split;

    // Transverse photon kinetic renormalization:
    // temporal: average of Pi^{(2)}_{1;0}, Pi^{(2)}_{2;0}, Pi^{(2)}_{3;0}
    // spatial:  average of Pi^{(2)}_{i;j} for i != j in {1,2,3}
    let z_gamma_0 = (pi2[1][0] + pi2[2][0] + pi2[3][0]) / 3.0;
    let sp_pairs = [
        pi2[1][2], pi2[1][3], pi2[2][1], pi2[2][3], pi2[3][1], pi2[3][2],
    ];
    let z_gamma_s = sp_pairs.iter().sum::<f64>() / 6.0;
    let mut z_gamma_spatial_aniso = 0.0_f64;
    for &v in &sp_pairs {
        z_gamma_spatial_aniso = z_gamma_spatial_aniso.max((v - z_gamma_s).abs());
    }
    for &v in &[pi2[1][0], pi2[2][0], pi2[3][0]] {
        z_gamma_spatial_aniso = z_gamma_spatial_aniso.max((v - z_gamma_0).abs());
    }
    let z_gamma_time_space_split = z_gamma_s - z_gamma_0;
    let c_gauge_1loop = 1.0 + 0.5 * z_gamma_time_space_split;

    let delta_c_1loop = 0.5 * (z_psi_time_space_split - z_gamma_time_space_split);
    let abs_delta_c_1loop = delta_c_1loop.abs();
    let kappa_asym_eff = delta_c_1loop / (e_sq / (4.0 * PI * PI));
    let crab_violation_ratio = abs_delta_c_1loop / 1e-15;

    OneLoopResult {
        l,
        a_t,
        a_s,
        alpha,
        even_subgrid_only,
        n_points,
        tree_level_speed_mismatch: tree_err,
        z_psi_00,
        z_psi_spatial_mean,
        z_psi_offdiag_max,
        z_psi_spatial_aniso,
        z_psi_time_space_split,
        c_fermion_1loop,
        z_gamma_0,
        z_gamma_s,
        z_gamma_spatial_aniso,
        z_gamma_time_space_split,
        c_gauge_1loop,
        delta_c_1loop,
        abs_delta_c_1loop,
        kappa_asym_eff,
        crab_violation_ratio,
    }
}

/// Verify pointwise W(F_4) Hadamard H_4 invariance of the isotropic D_4 fermion & gauge
/// propagator denominators across the W(F_4)-closed even subgrid G_L^{D4}.
fn check_wf4_hadamard_invariance(l: usize) -> f64 {
    let mut max_err = 0.0_f64;
    let eval_denoms = |t: [f64; 4]| -> (f64, f64) {
        let mut kg = 0.0;
        let mut p = [0.0; 4];
        for r in &POS_D4_ROOTS {
            let dot = (r[0] as f64) * t[0]
                + (r[1] as f64) * t[1]
                + (r[2] as f64) * t[2]
                + (r[3] as f64) * t[3];
            let (sv, cv) = dot.sin_cos();
            kg += (1.0 / 3.0) * (1.0 - cv);
            for mu in 0..4 {
                p[mu] += (r[mu] as f64) * sv / 6.0;
            }
        }
        let m = M_FERM + 0.5 * R_WILSON * kg;
        let df = m * m + p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3];
        let dg = kg + MU_IR * MU_IR;
        (df, dg)
    };

    let scale = 2.0 * PI / (l as f64);
    for n0 in 0..l {
        for n1 in 0..l {
            for n2 in 0..l {
                for n3 in 0..l {
                    if ((n0 + n1 + n2 + n3) & 1) != 0 {
                        continue;
                    }
                    let t = [
                        (n0 as f64) * scale,
                        (n1 as f64) * scale,
                        (n2 as f64) * scale,
                        (n3 as f64) * scale,
                    ];
                    let ht = [
                        0.5 * (t[0] + t[1] + t[2] + t[3]),
                        0.5 * (t[0] - t[1] + t[2] - t[3]),
                        0.5 * (t[0] + t[1] - t[2] - t[3]),
                        0.5 * (t[0] - t[1] - t[2] + t[3]),
                    ];
                    let (df1, dg1) = eval_denoms(t);
                    let (df2, dg2) = eval_denoms(ht);
                    max_err = max_err.max((df1 - df2).abs()).max((dg1 - dg2).abs());
                }
            }
        }
    }
    max_err
}

// =================================================================================================
// 2. PART 2: EXACT O^+(4,1; Z[sqrt(2)]) HOROSPHERE FLATNESS & N-STEP REGGE CURVATURE CONVERGENCE
// =================================================================================================

fn eta5_minkowski() -> Mat5Z {
    let mut m = [[ZSqrt2::ZERO; 5]; 5];
    m[0][0] = ZSqrt2::of_int(-1);
    m[1][1] = ZSqrt2::ONE;
    m[2][2] = ZSqrt2::ONE;
    m[3][3] = ZSqrt2::ONE;
    m[4][4] = ZSqrt2::ONE;
    m
}

/// Parabolic O^+(4,1; Z[sqrt(2)]) horosphere translation T(s * e_{axis+1}) fixing
/// lightlike v_inf = (1, 0, 0, 0, 1) with step s = +/- 2 (matching cosh eta_0 = 3).
fn horosphere_translation(axis: usize, sign: i64) -> Mat5Z {
    assert!(axis < 3);
    let s = 2 * sign; // |u|^2 / 2 = 4 / 2 = 2
    let mut m = mat5z_id();
    let idx = axis + 1;
    m[0][0] = ZSqrt2::of_int(3);
    m[0][idx] = ZSqrt2::of_int(s);
    m[0][4] = ZSqrt2::of_int(-2);
    m[idx][0] = ZSqrt2::of_int(s);
    m[idx][idx] = ZSqrt2::of_int(1);
    m[idx][4] = ZSqrt2::of_int(-s);
    m[4][0] = ZSqrt2::of_int(2);
    m[4][idx] = ZSqrt2::of_int(s);
    m[4][4] = ZSqrt2::of_int(-1);
    m
}

/// Bulk hyperbolic boost B_{axis} in O^+(4,1; Z[sqrt(2)]) with cosh eta_0 = 3, sinh eta_0 = 2 sqrt(2).
fn bulk_hyperbolic_boost(axis: usize, sign: i64) -> Mat5Z {
    assert!(axis < 3);
    let mut m = mat5z_id();
    let idx = axis + 1;
    let ch = ZSqrt2::of_int(3);
    let sh = ZSqrt2::new(0, 2 * sign);
    m[0][0] = ch;
    m[0][idx] = sh;
    m[idx][0] = sh;
    m[idx][idx] = ch;
    m
}

/// Exact {3,4,3,4} Coxeter doubled Gram matrix 2B over Z[sqrt(2)].
fn coxeter_twice_gram() -> Mat5Z {
    let mut g = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        g[i][i] = ZSqrt2::of_int(2);
    }
    g[0][1] = ZSqrt2::of_int(-1);
    g[1][0] = ZSqrt2::of_int(-1);
    g[1][2] = ZSqrt2::new(0, -1);
    g[2][1] = ZSqrt2::new(0, -1);
    g[2][3] = ZSqrt2::of_int(-1);
    g[3][2] = ZSqrt2::of_int(-1);
    g[3][4] = ZSqrt2::new(0, -1);
    g[4][3] = ZSqrt2::new(0, -1);
    g
}

fn coxeter_reflection(g: &Mat5Z, n: &Vec5Z) -> Mat5Z {
    let gn = mat5z_vec(g, n);
    let id = mat5z_id();
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = id[i][j].sub(n[i].mul(gn[j]));
        }
    }
    out
}

#[derive(Clone, Debug)]
struct HorosphereAudit {
    max_lorentz_err: i64,
    max_cusp_fix_err: i64,
    max_inv_err: i64,
    max_comm_err: i64,
    max_plaquette_holonomy_err: i64,
    horo_holonomy_angle_rad: f64,
    horo_step_cosh_vals: [i64; 3],
    horo_orbit_125_max_err: i64,
    coxeter_horo_max_lorentz_err: i64,
    coxeter_horo_max_cusp_fix_err: i64,
    coxeter_horo_max_comm_err: i64,
    bulk_lorentz_err: i64,
    bulk_cosh_eta0: i64,
    bulk_comm_entry_12: i64,
    bulk_plaquette_frob_from_id: f64,
    bulk_c4_so4_angle_rad: f64,
}

fn audit_horosphere_and_bulk() -> HorosphereAudit {
    let eta = eta5_minkowski();
    let v_inf: Vec5Z = [
        ZSqrt2::ONE,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ONE,
    ];
    let c0: Vec5Z = [
        ZSqrt2::ONE,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
    ];
    let id = mat5z_id();

    let t = [
        horosphere_translation(0, 1),
        horosphere_translation(1, 1),
        horosphere_translation(2, 1),
    ];
    let t_inv = [
        horosphere_translation(0, -1),
        horosphere_translation(1, -1),
        horosphere_translation(2, -1),
    ];

    let mut max_lorentz_err = 0;
    let mut max_cusp_fix_err = 0;
    let mut max_inv_err = 0;
    let mut max_comm_err = 0;
    let mut max_plaquette_holonomy_err = 0;
    let mut horo_step_cosh_vals = [0_i64; 3];

    for i in 0..3 {
        let lhs = mat5z_mul(&mat5z_transpose(&t[i]), &mat5z_mul(&eta, &t[i]));
        max_lorentz_err = max_lorentz_err.max(mat5z_max_diff(&lhs, &eta));
        let tv = mat5z_vec(&t[i], &v_inf);
        max_cusp_fix_err = max_cusp_fix_err.max(vec5z_max_diff(&tv, &v_inf));
        let prod_lr = mat5z_mul(&t[i], &t_inv[i]);
        let prod_rl = mat5z_mul(&t_inv[i], &t[i]);
        max_inv_err = max_inv_err
            .max(mat5z_max_diff(&prod_lr, &id))
            .max(mat5z_max_diff(&prod_rl, &id));

        let tc0 = mat5z_vec(&t[i], &c0);
        let pair = vec5z_dot(&tc0, &mat5z_vec(&eta, &c0));
        assert_eq!(pair.b, 0);
        horo_step_cosh_vals[i] = -pair.a;

        for j in 0..3 {
            let tij = mat5z_mul(&t[i], &t[j]);
            let tji = mat5z_mul(&t[j], &t[i]);
            max_comm_err = max_comm_err.max(mat5z_max_diff(&tij, &tji));
            let hol = mat5z_mul(&mat5z_mul(&tij, &t_inv[i]), &t_inv[j]);
            max_plaquette_holonomy_err = max_plaquette_holonomy_err.max(mat5z_max_diff(&hol, &id));
        }
    }

    // Check all 125 points (k1, k2, k3) in {-2..2}^3 on the horosphere orbit.
    let mut horo_orbit_125_max_err = 0;
    let apply_pow = |mat: &Mat5Z, mat_inv: &Mat5Z, k: i64, v: Vec5Z| -> Vec5Z {
        let mut cur = v;
        if k >= 0 {
            for _ in 0..k {
                cur = mat5z_vec(mat, &cur);
            }
        } else {
            for _ in 0..(-k) {
                cur = mat5z_vec(mat_inv, &cur);
            }
        }
        cur
    };
    let eta_vinf = mat5z_vec(&eta, &v_inf);
    let eta_c0 = mat5z_vec(&eta, &c0);
    for k1 in -2..=2 {
        for k2 in -2..=2 {
            for k3 in -2..=2 {
                let p = apply_pow(&t[0], &t_inv[0], k1, c0);
                let p = apply_pow(&t[1], &t_inv[1], k2, p);
                let p = apply_pow(&t[2], &t_inv[2], k3, p);
                let norm = vec5z_dot(&p, &mat5z_vec(&eta, &p));
                let hv = vec5z_dot(&p, &eta_vinf);
                let hc = vec5z_dot(&p, &eta_c0);
                let expect_hc = ZSqrt2::of_int(-(1 + 2 * (k1 * k1 + k2 * k2 + k3 * k3)));
                horo_orbit_125_max_err = horo_orbit_125_max_err
                    .max(norm.sub(ZSqrt2::of_int(-1)).max_abs_comp())
                    .max(hv.sub(ZSqrt2::of_int(-1)).max_abs_comp())
                    .max(hc.sub(expect_hc).max_abs_comp());
            }
        }
    }

    // Exact Coxeter {3,4,3,4} horosphere translations F_0 F_1, F_4 F_5, F_8 F_9 over twiceGram.
    let g2 = coxeter_twice_gram();
    let v_cusp: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::ONE,
        ZSqrt2::new(0, 1),
        ZSqrt2::new(0, 1),
        ZSqrt2::ONE,
    ];
    let n0: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ONE,
    ];
    let n1: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::of_int(2),
        ZSqrt2::new(0, 2),
        ZSqrt2::new(0, 2),
        ZSqrt2::ONE,
    ];
    let n4: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::new(0, 1),
        ZSqrt2::ONE,
    ];
    let n5: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::of_int(2),
        ZSqrt2::new(0, 2),
        ZSqrt2::new(0, 1),
        ZSqrt2::ONE,
    ];
    let n8: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::new(0, 1),
        ZSqrt2::new(0, 1),
        ZSqrt2::ONE,
    ];
    let n9: Vec5Z = [
        ZSqrt2::ZERO,
        ZSqrt2::of_int(2),
        ZSqrt2::new(0, 1),
        ZSqrt2::new(0, 1),
        ZSqrt2::ONE,
    ];
    let ct = [
        mat5z_mul(&coxeter_reflection(&g2, &n0), &coxeter_reflection(&g2, &n1)),
        mat5z_mul(&coxeter_reflection(&g2, &n4), &coxeter_reflection(&g2, &n5)),
        mat5z_mul(&coxeter_reflection(&g2, &n8), &coxeter_reflection(&g2, &n9)),
    ];
    let mut coxeter_horo_max_lorentz_err = 0;
    let mut coxeter_horo_max_cusp_fix_err = 0;
    let mut coxeter_horo_max_comm_err = 0;
    for i in 0..3 {
        let lhs = mat5z_mul(&mat5z_transpose(&ct[i]), &mat5z_mul(&g2, &ct[i]));
        coxeter_horo_max_lorentz_err = coxeter_horo_max_lorentz_err.max(mat5z_max_diff(&lhs, &g2));
        let cv = mat5z_vec(&ct[i], &v_cusp);
        coxeter_horo_max_cusp_fix_err =
            coxeter_horo_max_cusp_fix_err.max(vec5z_max_diff(&cv, &v_cusp));
        for j in (i + 1)..3 {
            let ij = mat5z_mul(&ct[i], &ct[j]);
            let ji = mat5z_mul(&ct[j], &ct[i]);
            coxeter_horo_max_comm_err = coxeter_horo_max_comm_err.max(mat5z_max_diff(&ij, &ji));
        }
    }

    // Bulk hyperbolic non-commuting boosts B_1, B_2 (cosh eta_0 = 3, sinh eta_0 = 2 sqrt(2)).
    let b1 = bulk_hyperbolic_boost(0, 1);
    let b2 = bulk_hyperbolic_boost(1, 1);
    let b1_inv = bulk_hyperbolic_boost(0, -1);
    let b2_inv = bulk_hyperbolic_boost(1, -1);
    let bulk_lorentz_err = mat5z_max_diff(
        &mat5z_mul(&mat5z_transpose(&b1), &mat5z_mul(&eta, &b1)),
        &eta,
    )
    .max(mat5z_max_diff(
        &mat5z_mul(&mat5z_transpose(&b2), &mat5z_mul(&eta, &b2)),
        &eta,
    ));
    let b1c0 = mat5z_vec(&b1, &c0);
    let bulk_cosh_eta0 = -vec5z_dot(&b1c0, &eta_c0).a;
    let b12 = mat5z_mul(&b1, &b2);
    let b21 = mat5z_mul(&b2, &b1);
    let bulk_comm_entry_12 = b12[1][2].sub(b21[1][2]).a;
    let bulk_hol = mat5z_mul(&mat5z_mul(&b12, &b1_inv), &b2_inv);
    let bulk_plaquette_frob_from_id = mat5z_to_f64_frob_diff(&bulk_hol, &id);

    // Exact {3,4,3,4} bare C_4 plaquette SO(4) Levi-Civita holonomy around the closed 4-cell loop
    // c_0 -> F_0 c_0 -> F_4 F_0 c_0 -> F_4 c_0 -> c_0 computed directly in H^4 via exact parallel
    // transport P_{u->v}(w) = w + ((<w,u> + <w,v>)/(1 + c))(u + v) - 2 <w,u> v (no hardcoded angle).
    let base_c0_cox: Vec5Z = [
        ZSqrt2::of_int(2),
        ZSqrt2::of_int(4),
        ZSqrt2::new(0, 3),
        ZSqrt2::new(0, 2),
        ZSqrt2::ONE,
    ];
    let f0 = coxeter_reflection(&g2, &n0);
    let f4 = coxeter_reflection(&g2, &n4);
    let c0_cox = base_c0_cox;
    let c1_cox = mat5z_vec(&f0, &c0_cox);
    let c2_cox = mat5z_vec(&f4, &c1_cox);
    let c3_cox = mat5z_vec(&f4, &c0_cox);
    assert_eq!(vec5z_max_diff(&mat5z_vec(&f0, &c2_cox), &c3_cox), 0);

    let to_f64_v = |v: &Vec5Z| -> [f64; 5] {
        [
            v[0].to_f64(),
            v[1].to_f64(),
            v[2].to_f64(),
            v[3].to_f64(),
            v[4].to_f64(),
        ]
    };
    let mut g_f = [[0.0_f64; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            g_f[i][j] = 0.5 * g2[i][j].to_f64();
        }
    }
    let b_form = |u: &[f64; 5], v: &[f64; 5]| -> f64 {
        let mut acc = 0.0;
        for i in 0..5 {
            for j in 0..5 {
                acc += u[i] * g_f[i][j] * v[j];
            }
        }
        acc
    };
    let lc_transport = |u: &[f64; 5], v: &[f64; 5], w: &[f64; 5]| -> [f64; 5] {
        let c = -b_form(u, v);
        let wu = b_form(w, u);
        let wv = b_form(w, v);
        let coeff = (wu + wv) / (1.0 + c);
        let mut out = [0.0_f64; 5];
        for i in 0..5 {
            out[i] = w[i] + coeff * (u[i] + v[i]) - 2.0 * wu * v[i];
        }
        out
    };
    let v0 = to_f64_v(&c0_cox);
    let v1 = to_f64_v(&c1_cox);
    let v2 = to_f64_v(&c2_cox);
    let v3 = to_f64_v(&c3_cox);

    // Build an orthonormal basis {e_0, e_1, e_2, e_3} of T_{c_0} H^4 via Gram-Schmidt on B-form.
    let mut tangents: Vec<[f64; 5]> = Vec::new();
    for k in 0..5 {
        let mut cand = [0.0_f64; 5];
        cand[k] = 1.0;
        // Project orthogonal to v0 (where <v0, v0> = -1): w <- w + <w, v0> v0
        let proj0 = b_form(&cand, &v0);
        for i in 0..5 {
            cand[i] += proj0 * v0[i];
        }
        for prev in &tangents {
            let dp = b_form(&cand, prev);
            for i in 0..5 {
                cand[i] -= dp * prev[i];
            }
        }
        let nsq = b_form(&cand, &cand);
        if nsq > 1e-10 {
            let inv_n = 1.0 / nsq.sqrt();
            for i in 0..5 {
                cand[i] *= inv_n;
            }
            tangents.push(cand);
            if tangents.len() == 4 {
                break;
            }
        }
    }
    assert_eq!(tangents.len(), 4);
    let mut r_c4 = [[0.0_f64; 4]; 4];
    for j in 0..4 {
        let w1 = lc_transport(&v0, &v1, &tangents[j]);
        let w2 = lc_transport(&v1, &v2, &w1);
        let w3 = lc_transport(&v2, &v3, &w2);
        let w4 = lc_transport(&v3, &v0, &w3);
        for i in 0..4 {
            r_c4[i][j] = b_form(&tangents[i], &w4);
        }
    }
    // Extract maximal rotation angle of R_C4 in SO(4) directly from Tr(R) and Tr(R^2):
    // eigenvalues are e^{+/- i a}, e^{+/- i b}, so cos a + cos b = Tr(R)/2,
    // cos^2 a + cos^2 b = (Tr(R^2) + 4) / 4.
    let tr1 = r_c4[0][0] + r_c4[1][1] + r_c4[2][2] + r_c4[3][3];
    let mut tr2 = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            tr2 += r_c4[i][j] * r_c4[j][i];
        }
    }
    let s_cos = 0.5 * tr1;
    let p_cos = 0.5 * (s_cos * s_cos - 0.25 * (tr2 + 4.0));
    let disc = (s_cos * s_cos - 4.0 * p_cos).max(0.0).sqrt();
    let cos_lo = (0.5 * (s_cos - disc)).clamp(-1.0, 1.0);
    let bulk_c4_so4_angle_rad = cos_lo.acos();

    HorosphereAudit {
        max_lorentz_err,
        max_cusp_fix_err,
        max_inv_err,
        max_comm_err,
        max_plaquette_holonomy_err,
        horo_holonomy_angle_rad: 0.0,
        horo_step_cosh_vals,
        horo_orbit_125_max_err,
        coxeter_horo_max_lorentz_err,
        coxeter_horo_max_cusp_fix_err,
        coxeter_horo_max_comm_err,
        bulk_lorentz_err,
        bulk_cosh_eta0,
        bulk_comm_entry_12,
        bulk_plaquette_frob_from_id,
        bulk_c4_so4_angle_rad,
    }
}

#[derive(Clone, Debug)]
struct ReggeSubdivRow {
    n_steps: usize,
    kappa_n: f64,
    plaquette_unitary_err: f64,
    plaquette_holonomy_angle_rad: f64,
    plaquette_trace_defect: f64,
    plaquette_frob_from_id: f64,
    single_hop_spin_defect: f64,
    single_hop_analytic_bound: f64,
    dirac_eigenpair_err: f64,
    c_eff_sq: f64,
    abs_c_eff_sq_minus_1: f64,
    c_eff_sq_analytic_bound: f64,
}

fn ols_log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for i in 0..xs.len() {
        let lx = xs[i].ln();
        let ly = ys[i].ln();
        sx += lx;
        sy += ly;
        sxx += lx * lx;
        sxy += lx * ly;
    }
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

fn run_regge_subdivision_sweep(cl: &Clifford4) -> (Vec<ReggeSubdivRow>, f64, f64, f64, usize) {
    let eta0 = (3.0 + 2.0 * std::f64::consts::SQRT_2).ln();
    let ns = [1_usize, 2, 4, 8, 16, 32];
    let id4 = mat4_id();
    let a01 = mat4_mul(&cl.alpha[0], &cl.alpha[1]);

    // Assemble flat 4x4 Hermitian D_4 Dirac symbol at tiny a_dirac = 1e-4 and transverse probe
    // momentum k = (0, 0, k_probe, 0) so lattice discretization O(a^2 k^2) ~ 1e-12 is negligible.
    let a_dirac = 1e-4_f64;
    let k_probe = 0.01_f64;
    let k_vec = [0.0, 0.0, k_probe, 0.0];
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;

    let mut h_flat = mat4_zero();
    for r in &POS_D4_ROOTS {
        let u = [
            (r[0] as f64) * inv_sqrt2,
            (r[1] as f64) * inv_sqrt2,
            (r[2] as f64) * inv_sqrt2,
            (r[3] as f64) * inv_sqrt2,
        ];
        let u_dot_k = u[0] * k_vec[0] + u[1] * k_vec[1] + u[2] * k_vec[2] + u[3] * k_vec[3];
        let coeff = (a_dirac * u_dot_k).sin() / (3.0 * a_dirac);
        let mut u_slash = mat4_zero();
        for mu in 0..4 {
            if u[mu] != 0.0 {
                u_slash = mat4_add(&u_slash, &mat4_scale(&cl.alpha[mu], C64::new(u[mu], 0.0)));
            }
        }
        h_flat = mat4_add(&h_flat, &mat4_scale(&u_slash, C64::new(coeff, 0.0)));
    }

    let mut rows = Vec::with_capacity(ns.len());
    for &n_steps in &ns {
        let kappa_n = eta0 / (n_steps as f64);

        // 1. Genuine 4x4 non-Abelian RNC Spin(4) plaquette holonomy around (0,0)->(1,0)->(1,1)->(0,1)->(0,0).
        let p0 = [0.0, 0.0, 0.0, 0.0];
        let p1 = [1.0, 0.0, 0.0, 0.0];
        let p2 = [1.0, 1.0, 0.0, 0.0];
        let p3 = [0.0, 1.0, 0.0, 0.0];
        let u01 = rnc_link_spin4_dw(cl, kappa_n, p0, p1);
        let u12 = rnc_link_spin4_dw(cl, kappa_n, p1, p2);
        let u23 = rnc_link_spin4_dw(cl, kappa_n, p2, p3);
        let u30 = rnc_link_spin4_dw(cl, kappa_n, p3, p0);
        let hol = mat4_mul(&mat4_mul(&u30, &u23), &mat4_mul(&u12, &u01));

        let plaquette_unitary_err = mat4_frob(&mat4_sub(&mat4_mul(&mat4_dag(&hol), &hol), &id4));
        let tr_norm = (mat4_trace(&hol).re / 4.0).clamp(-1.0, 1.0);
        let plaquette_trace_defect = 1.0 - tr_norm;
        let plaquette_holonomy_angle_rad = 2.0 * tr_norm.acos();
        let plaquette_frob_from_id = mat4_frob(&mat4_sub(&hol, &id4));

        // 2. Single-hop Spin(4) curvature holonomy W_spin(kappa_N) = cos(kappa_N/2) I + sin(kappa_N/2) alpha_0 alpha_1
        //    and genuine 4x4 Hermitian Jacobi diagonalization of curved Dirac operator
        //    H_curv = (1/2) (W_spin H_flat + H_flat W_spin^dag).
        let w_spin = mat4_add(
            &mat4_scale(&id4, C64::new((0.5 * kappa_n).cos(), 0.0)),
            &mat4_scale(&a01, C64::new((0.5 * kappa_n).sin(), 0.0)),
        );
        let single_hop_spin_defect = 1.0 - mat4_trace(&w_spin).re / 4.0;
        let single_hop_analytic_bound = (eta0 * eta0) / (8.0 * (n_steps as f64) * (n_steps as f64));

        let h_curv = mat4_scale(
            &mat4_add(&mat4_mul(&w_spin, &h_flat), &mat4_mul(&h_flat, &mat4_dag(&w_spin))),
            C64::new(0.5, 0.0),
        );
        let (evals, _evecs, dirac_eigenpair_err) = jacobi_hermitian_4x4(&h_curv);
        let e_sq_mean =
            0.25 * (evals[0] * evals[0] + evals[1] * evals[1] + evals[2] * evals[2] + evals[3] * evals[3]);
        let c_eff_sq = e_sq_mean / (k_probe * k_probe);
        let abs_c_eff_sq_minus_1 = (c_eff_sq - 1.0).abs();
        let c_eff_sq_analytic_bound = (eta0 * eta0) / (2.0 * (n_steps as f64) * (n_steps as f64));

        rows.push(ReggeSubdivRow {
            n_steps,
            kappa_n,
            plaquette_unitary_err,
            plaquette_holonomy_angle_rad,
            plaquette_trace_defect,
            plaquette_frob_from_id,
            single_hop_spin_defect,
            single_hop_analytic_bound,
            dirac_eigenpair_err,
            c_eff_sq,
            abs_c_eff_sq_minus_1,
            c_eff_sq_analytic_bound,
        });
    }

    // Asymptotic log-log slopes over N in {4, 8, 16, 32} (indices 2..6).
    let tail_n: Vec<f64> = rows[2..].iter().map(|r| r.n_steps as f64).collect();
    let tail_ang: Vec<f64> = rows[2..].iter().map(|r| r.plaquette_holonomy_angle_rad).collect();
    let tail_hop: Vec<f64> = rows[2..].iter().map(|r| r.single_hop_spin_defect).collect();
    let tail_ceff: Vec<f64> = rows[2..].iter().map(|r| r.abs_c_eff_sq_minus_1).collect();

    let slope_plaq = ols_log_log_slope(&tail_n, &tail_ang);
    let slope_hop = ols_log_log_slope(&tail_n, &tail_hop);
    let slope_ceff = ols_log_log_slope(&tail_n, &tail_ceff);
    let n_required_crab = (eta0 / (2.0e-15_f64).sqrt()).ceil() as usize;

    (rows, slope_plaq, slope_hop, slope_ceff, n_required_crab)
}

// =================================================================================================
// 3. PART 3: ASTROPHYSICAL BOUNDS TABLE (CRAB NEBULA, FERMI-LAT GRB 090510, LHAASO GRB 221009A)
// =================================================================================================

#[derive(Clone, Debug)]
struct AstroBoundsReport {
    e_planck_gev: f64,
    crab_e_electron_gev: f64,
    crab_limit_abs_dc: f64,
    crab_wf4_model_dc: f64,
    crab_wf4_margin_factor: f64,
    crab_collins_lattice_dc: f64,
    crab_collins_lattice_violation_factor: f64,
    crab_collins_bare_beat_dc: f64,
    crab_collins_bare_beat_violation_factor: f64,
    fermi_e_gev: f64,
    fermi_z: f64,
    fermi_kappa2_s: f64,
    fermi_limit_dt_s: f64,
    fermi_wf4_dt2_s: f64,
    fermi_wf4_margin_factor: f64,
    fermi_collins_dt0_s: f64,
    lhaaso_e_gev: f64,
    lhaaso_z: f64,
    lhaaso_kappa2_s: f64,
    lhaaso_kappa4_s: f64,
    lhaaso_limit_eqg2_gev: f64,
    lhaaso_wf4_eqg2_ratio: f64,
    lhaaso_wf4_dt2_s: f64,
    lhaaso_wf4_dt4_aniso_s: f64,
    lhaaso_collins_dt0_s: f64,
}

fn compute_astro_bounds(collins_lattice_dc: f64) -> AstroBoundsReport {
    let e_planck_gev = 1.22089e19_f64;

    // Crab Nebula synchrotron (E_e = 100 TeV = 1e5 GeV, |Delta c_e| < 1e-15).
    let crab_e_electron_gev = 1.0e5_f64;
    let crab_limit_abs_dc = 1.0e-15_f64;
    let crab_wf4_model_dc = (crab_e_electron_gev / e_planck_gev).powi(2);
    let crab_wf4_margin_factor = crab_limit_abs_dc / crab_wf4_model_dc;
    let crab_collins_lattice_dc = collins_lattice_dc.abs();
    let crab_collins_lattice_violation_factor = crab_collins_lattice_dc / crab_limit_abs_dc;
    let crab_collins_bare_beat_dc = (ALPHA_QED / PI) * 0.717_f64;
    let crab_collins_bare_beat_violation_factor = crab_collins_bare_beat_dc / crab_limit_abs_dc;

    // Fermi-LAT GRB 090510 (E = 31 GeV, z = 0.903, kappa_2 = 6.69e17 s, |Delta t| < 0.859 s).
    let fermi_e_gev = 31.0_f64;
    let fermi_z = 0.903_f64;
    let fermi_kappa2_s = 6.69e17_f64;
    let fermi_limit_dt_s = 0.859_f64;
    let fermi_wf4_dt2_s = (fermi_e_gev / e_planck_gev).powi(2) * fermi_kappa2_s;
    let fermi_wf4_margin_factor = fermi_limit_dt_s / fermi_wf4_dt2_s;
    let fermi_collins_dt0_s = crab_collins_lattice_dc * 3.10e17_f64;

    // LHAASO 2024 GRB 221009A (E = 18 TeV, z = 0.151, E_{QG,2} > 6e10 GeV).
    let lhaaso_e_gev = 18000.0_f64;
    let lhaaso_z = 0.151_f64;
    let lhaaso_kappa2_s = 7.71e16_f64;
    let lhaaso_kappa4_s = 8.97e16_f64;
    let lhaaso_limit_eqg2_gev = 6.0e10_f64;
    let lhaaso_wf4_eqg2_ratio = e_planck_gev / lhaaso_limit_eqg2_gev;
    let lhaaso_wf4_dt2_s = (lhaaso_e_gev / e_planck_gev).powi(2) * lhaaso_kappa2_s;
    let lhaaso_wf4_dt4_aniso_s = (lhaaso_e_gev / e_planck_gev).powi(4) * lhaaso_kappa4_s;
    let lhaaso_collins_dt0_s = crab_collins_lattice_dc * 6.40e16_f64;

    AstroBoundsReport {
        e_planck_gev,
        crab_e_electron_gev,
        crab_limit_abs_dc,
        crab_wf4_model_dc,
        crab_wf4_margin_factor,
        crab_collins_lattice_dc,
        crab_collins_lattice_violation_factor,
        crab_collins_bare_beat_dc,
        crab_collins_bare_beat_violation_factor,
        fermi_e_gev,
        fermi_z,
        fermi_kappa2_s,
        fermi_limit_dt_s,
        fermi_wf4_dt2_s,
        fermi_wf4_margin_factor,
        fermi_collins_dt0_s,
        lhaaso_e_gev,
        lhaaso_z,
        lhaaso_kappa2_s,
        lhaaso_kappa4_s,
        lhaaso_limit_eqg2_gev,
        lhaaso_wf4_eqg2_ratio,
        lhaaso_wf4_dt2_s,
        lhaaso_wf4_dt4_aniso_s,
        lhaaso_collins_dt0_s,
    }
}

// =================================================================================================
// 4. JSON SERIALIZATION & CLI ENTRY POINT
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if v.is_finite() {
        format!("{:.16e}", v)
    } else {
        "null".to_string()
    }
}

fn format_one_loop_json(r: &OneLoopResult, indent: &str) -> String {
    format!(
        "{{\n\
         {i}  \"l\": {},\n\
         {i}  \"a_t\": {},\n\
         {i}  \"a_s\": {},\n\
         {i}  \"alpha\": {},\n\
         {i}  \"even_subgrid_only\": {},\n\
         {i}  \"n_points\": {},\n\
         {i}  \"tree_level_speed_mismatch\": {},\n\
         {i}  \"z_psi_00\": {},\n\
         {i}  \"z_psi_spatial_mean\": {},\n\
         {i}  \"z_psi_offdiag_max\": {},\n\
         {i}  \"z_psi_spatial_aniso\": {},\n\
         {i}  \"z_psi_time_space_split\": {},\n\
         {i}  \"c_fermion_1loop\": {},\n\
         {i}  \"z_gamma_0\": {},\n\
         {i}  \"z_gamma_s\": {},\n\
         {i}  \"z_gamma_spatial_aniso\": {},\n\
         {i}  \"z_gamma_time_space_split\": {},\n\
         {i}  \"c_gauge_1loop\": {},\n\
         {i}  \"delta_c_1loop\": {},\n\
         {i}  \"abs_delta_c_1loop\": {},\n\
         {i}  \"kappa_asym_eff\": {},\n\
         {i}  \"crab_violation_ratio\": {}\n\
         {i}}}",
        r.l,
        fmt_f64(r.a_t),
        fmt_f64(r.a_s),
        fmt_f64(r.alpha),
        r.even_subgrid_only,
        r.n_points,
        fmt_f64(r.tree_level_speed_mismatch),
        fmt_f64(r.z_psi_00),
        fmt_f64(r.z_psi_spatial_mean),
        fmt_f64(r.z_psi_offdiag_max),
        fmt_f64(r.z_psi_spatial_aniso),
        fmt_f64(r.z_psi_time_space_split),
        fmt_f64(r.c_fermion_1loop),
        fmt_f64(r.z_gamma_0),
        fmt_f64(r.z_gamma_s),
        fmt_f64(r.z_gamma_spatial_aniso),
        fmt_f64(r.z_gamma_time_space_split),
        fmt_f64(r.c_gauge_1loop),
        fmt_f64(r.delta_c_1loop),
        fmt_f64(r.abs_delta_c_1loop),
        fmt_f64(r.kappa_asym_eff),
        fmt_f64(r.crab_violation_ratio),
        i = indent,
    )
}

fn format_regge_row_json(r: &ReggeSubdivRow, indent: &str) -> String {
    format!(
        "{{\n\
         {i}  \"n_steps\": {},\n\
         {i}  \"kappa_n\": {},\n\
         {i}  \"plaquette_unitary_err\": {},\n\
         {i}  \"plaquette_holonomy_angle_rad\": {},\n\
         {i}  \"plaquette_trace_defect\": {},\n\
         {i}  \"plaquette_frob_from_id\": {},\n\
         {i}  \"single_hop_spin_defect\": {},\n\
         {i}  \"single_hop_analytic_bound\": {},\n\
         {i}  \"dirac_eigenpair_err\": {},\n\
         {i}  \"c_eff_sq\": {},\n\
         {i}  \"abs_c_eff_sq_minus_1\": {},\n\
         {i}  \"c_eff_sq_analytic_bound\": {}\n\
         {i}}}",
        r.n_steps,
        fmt_f64(r.kappa_n),
        fmt_f64(r.plaquette_unitary_err),
        fmt_f64(r.plaquette_holonomy_angle_rad),
        fmt_f64(r.plaquette_trace_defect),
        fmt_f64(r.plaquette_frob_from_id),
        fmt_f64(r.single_hop_spin_defect),
        fmt_f64(r.single_hop_analytic_bound),
        fmt_f64(r.dirac_eigenpair_err),
        fmt_f64(r.c_eff_sq),
        fmt_f64(r.abs_c_eff_sq_minus_1),
        fmt_f64(r.c_eff_sq_analytic_bound),
        i = indent,
    )
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;

    let mut idx = 1;
    while idx < args.len() {
        match args[idx].as_str() {
            "--mode" => {
                idx += 1;
                if idx >= args.len() {
                    panic!("--mode requires smoke|full");
                }
                mode = args[idx].clone();
            }
            "--out" => {
                idx += 1;
                if idx >= args.len() {
                    panic!("--out requires a path");
                }
                out_path = Some(PathBuf::from(&args[idx]));
            }
            other => panic!("Unsupported CLI argument: {}", other),
        }
        idx += 1;
    }
    assert!(
        mode == "smoke" || mode == "full",
        "mode must be smoke or full (got {})",
        mode
    );

    // Part 1: 4D D_4 Brillouin-zone 1-loop quadrature.
    let iso_ls: Vec<usize> = if mode == "full" {
        vec![8, 12, 16, 24]
    } else {
        vec![8, 12]
    };
    let mut wf4_iso_sweep = Vec::with_capacity(iso_ls.len());
    for &l in &iso_ls {
        wf4_iso_sweep.push(eval_d4_one_loop_quadrature(l, 1.0, ALPHA_QED, false));
    }
    let wf4_even_d4_l8 = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, true);
    let wf4_hadamard_l8_err = check_wf4_hadamard_invariance(8);

    // Collins O_h-foliation sweep at L = 8 (exact cross-check grid) and L = 12 (full mode).
    let collins_ratios = [0.8_f64, 0.9, 1.1, 1.25];
    let mut collins_l8_sweep = Vec::with_capacity(collins_ratios.len());
    for &ratio in &collins_ratios {
        collins_l8_sweep.push(eval_d4_one_loop_quadrature(8, ratio, ALPHA_QED, false));
    }
    let collins_l12_sweep: Vec<OneLoopResult> = if mode == "full" {
        collins_ratios
            .iter()
            .map(|&ratio| eval_d4_one_loop_quadrature(12, ratio, ALPHA_QED, false))
            .collect()
    } else {
        Vec::new()
    };

    // Exact linear scaling check in alpha at L = 8, a_t = 1.25.
    let collins_l8_double_alpha = eval_d4_one_loop_quadrature(8, 1.25, 2.0 * ALPHA_QED, false);
    let collins_l8_ref = collins_l8_sweep.last().expect("nonempty collins sweep");
    let alpha_linearity_ratio =
        collins_l8_double_alpha.delta_c_1loop / collins_l8_ref.delta_c_1loop;
    let alpha_linearity_err = (alpha_linearity_ratio - 2.0).abs();

    // Part 2: Exact Z[sqrt(2)] horosphere flatness + N-step Regge Dirac walk sweep.
    let horo_audit = audit_horosphere_and_bulk();
    let clifford = build_clifford4();
    let (regge_sweep, slope_plaq, slope_hop, slope_ceff, n_required_crab) =
        run_regge_subdivision_sweep(&clifford);

    // Part 3: Astrophysical bounds table.
    let collins_primary_dc = if !collins_l12_sweep.is_empty() {
        collins_l12_sweep.last().unwrap().delta_c_1loop
    } else {
        collins_l8_ref.delta_c_1loop
    };
    let astro = compute_astro_bounds(collins_primary_dc);

    let eta0 = (3.0 + 2.0 * std::f64::consts::SQRT_2).ln();
    let runtime_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let iso_json = wf4_iso_sweep
        .iter()
        .map(|r| format_one_loop_json(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");
    let collins_l8_json = collins_l8_sweep
        .iter()
        .map(|r| format_one_loop_json(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");
    let collins_l12_json = collins_l12_sweep
        .iter()
        .map(|r| format_one_loop_json(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");
    let regge_json = regge_sweep
        .iter()
        .map(|r| format_regge_row_json(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");

    let json = format!(
        "{{\n\
         \x20 \"engine\": \"loop-lorentz-curvature-rust\",\n\
         \x20 \"mode\": \"{}\",\n\
         \x20 \"deterministic\": true,\n\
         \x20 \"runtime_ms\": {},\n\
         \x20 \"part1_one_loop_lorentz_protection\": {{\n\
         \x20   \"alpha_qed\": {},\n\
         \x20   \"m_ferm\": {},\n\
         \x20   \"r_wilson\": {},\n\
         \x20   \"mu_ir\": {},\n\
         \x20   \"wf4_hadamard_l8_max_err\": {},\n\
         \x20   \"alpha_linearity_ratio\": {},\n\
         \x20   \"alpha_linearity_err\": {},\n\
         \x20   \"wf4_even_d4_l8\": {},\n\
         \x20   \"wf4_isotropic_sweep\": [\n      {}\n    ],\n\
         \x20   \"collins_oh_l8_sweep\": [\n      {}\n    ],\n\
         \x20   \"collins_oh_l12_sweep\": [\n      {}\n    ]\n\
         \x20 }},\n\
         \x20 \"part2_horosphere_and_regge_hierarchy\": {{\n\
         \x20   \"horosphere_minkowski_zsqrt2\": {{\n\
         \x20     \"max_lorentz_err\": {},\n\
         \x20     \"max_cusp_fix_err\": {},\n\
         \x20     \"max_inv_err\": {},\n\
         \x20     \"max_comm_err\": {},\n\
         \x20     \"max_plaquette_holonomy_err\": {},\n\
         \x20     \"horo_holonomy_angle_rad\": {},\n\
         \x20     \"horo_step_cosh_vals\": [{}, {}, {}],\n\
         \x20     \"horo_orbit_125_max_err\": {}\n\
         \x20   }},\n\
         \x20   \"horosphere_coxeter_zsqrt2\": {{\n\
         \x20     \"max_lorentz_err\": {},\n\
         \x20     \"max_cusp_fix_err\": {},\n\
         \x20     \"max_comm_err\": {}\n\
         \x20   }},\n\
         \x20   \"bulk_hyperbolic_contrast\": {{\n\
         \x20     \"bulk_lorentz_err\": {},\n\
         \x20     \"bulk_cosh_eta0\": {},\n\
         \x20     \"bulk_comm_entry_12\": {},\n\
         \x20     \"bulk_plaquette_frob_from_id\": {},\n\
         \x20     \"bulk_c4_so4_angle_rad\": {}\n\
         \x20   }},\n\
         \x20   \"bare_eta0\": {},\n\
         \x20   \"slope_plaquette_angle_vs_n\": {},\n\
         \x20   \"slope_single_hop_defect_vs_n\": {},\n\
         \x20   \"slope_c_eff_sq_defect_vs_n\": {},\n\
         \x20   \"n_required_for_1e_15\": {},\n\
         \x20   \"regge_subdivision_sweep\": [\n      {}\n    ]\n\
         \x20 }},\n\
         \x20 \"part3_astrophysical_bounds\": {{\n\
         \x20   \"e_planck_gev\": {},\n\
         \x20   \"crab_nebula\": {{\n\
         \x20     \"e_electron_gev\": {},\n\
         \x20     \"limit_abs_dc\": {},\n\
         \x20     \"wf4_model_dc\": {},\n\
         \x20     \"wf4_margin_factor\": {},\n\
         \x20     \"collins_lattice_dc\": {},\n\
         \x20     \"collins_lattice_violation_factor\": {},\n\
         \x20     \"collins_bare_beat_dc\": {},\n\
         \x20     \"collins_bare_beat_violation_factor\": {}\n\
         \x20   }},\n\
         \x20   \"fermi_lat_grb090510\": {{\n\
         \x20     \"e_gev\": {},\n\
         \x20     \"z\": {},\n\
         \x20     \"kappa2_s\": {},\n\
         \x20     \"limit_dt_s\": {},\n\
         \x20     \"wf4_dt2_s\": {},\n\
         \x20     \"wf4_margin_factor\": {},\n\
         \x20     \"collins_dt0_s\": {}\n\
         \x20   }},\n\
         \x20   \"lhaaso_grb221009a\": {{\n\
         \x20     \"e_gev\": {},\n\
         \x20     \"z\": {},\n\
         \x20     \"kappa2_s\": {},\n\
         \x20     \"kappa4_s\": {},\n\
         \x20     \"limit_eqg2_gev\": {},\n\
         \x20     \"wf4_eqg2_ratio\": {},\n\
         \x20     \"wf4_dt2_s\": {},\n\
         \x20     \"wf4_dt4_aniso_s\": {},\n\
         \x20     \"collins_dt0_s\": {}\n\
         \x20   }}\n\
         \x20 }},\n\
         \x20 \"tier_c_boundary\": {{\n\
         \x20   \"bare_eta0\": {},\n\
         \x20   \"bare_curvature_radius_over_a\": {},\n\
         \x20   \"bare_n1_c_eff_sq_defect\": {},\n\
         \x20   \"all_loop_lorentzian_open\": true,\n\
         \x20   \"bare_n1_bulk_curvature_open\": true\n\
         \x20 }}\n\
         }}\n",
        mode,
        fmt_f64(runtime_ms),
        fmt_f64(ALPHA_QED),
        fmt_f64(M_FERM),
        fmt_f64(R_WILSON),
        fmt_f64(MU_IR),
        fmt_f64(wf4_hadamard_l8_err),
        fmt_f64(alpha_linearity_ratio),
        fmt_f64(alpha_linearity_err),
        format_one_loop_json(&wf4_even_d4_l8, "    "),
        iso_json,
        collins_l8_json,
        collins_l12_json,
        horo_audit.max_lorentz_err,
        horo_audit.max_cusp_fix_err,
        horo_audit.max_inv_err,
        horo_audit.max_comm_err,
        horo_audit.max_plaquette_holonomy_err,
        fmt_f64(horo_audit.horo_holonomy_angle_rad),
        horo_audit.horo_step_cosh_vals[0],
        horo_audit.horo_step_cosh_vals[1],
        horo_audit.horo_step_cosh_vals[2],
        horo_audit.horo_orbit_125_max_err,
        horo_audit.coxeter_horo_max_lorentz_err,
        horo_audit.coxeter_horo_max_cusp_fix_err,
        horo_audit.coxeter_horo_max_comm_err,
        horo_audit.bulk_lorentz_err,
        horo_audit.bulk_cosh_eta0,
        horo_audit.bulk_comm_entry_12,
        fmt_f64(horo_audit.bulk_plaquette_frob_from_id),
        fmt_f64(horo_audit.bulk_c4_so4_angle_rad),
        fmt_f64(eta0),
        fmt_f64(slope_plaq),
        fmt_f64(slope_hop),
        fmt_f64(slope_ceff),
        n_required_crab,
        regge_json,
        fmt_f64(astro.e_planck_gev),
        fmt_f64(astro.crab_e_electron_gev),
        fmt_f64(astro.crab_limit_abs_dc),
        fmt_f64(astro.crab_wf4_model_dc),
        fmt_f64(astro.crab_wf4_margin_factor),
        fmt_f64(astro.crab_collins_lattice_dc),
        fmt_f64(astro.crab_collins_lattice_violation_factor),
        fmt_f64(astro.crab_collins_bare_beat_dc),
        fmt_f64(astro.crab_collins_bare_beat_violation_factor),
        fmt_f64(astro.fermi_e_gev),
        fmt_f64(astro.fermi_z),
        fmt_f64(astro.fermi_kappa2_s),
        fmt_f64(astro.fermi_limit_dt_s),
        fmt_f64(astro.fermi_wf4_dt2_s),
        fmt_f64(astro.fermi_wf4_margin_factor),
        fmt_f64(astro.fermi_collins_dt0_s),
        fmt_f64(astro.lhaaso_e_gev),
        fmt_f64(astro.lhaaso_z),
        fmt_f64(astro.lhaaso_kappa2_s),
        fmt_f64(astro.lhaaso_kappa4_s),
        fmt_f64(astro.lhaaso_limit_eqg2_gev),
        fmt_f64(astro.lhaaso_wf4_eqg2_ratio),
        fmt_f64(astro.lhaaso_wf4_dt2_s),
        fmt_f64(astro.lhaaso_wf4_dt4_aniso_s),
        fmt_f64(astro.lhaaso_collins_dt0_s),
        fmt_f64(eta0),
        fmt_f64(1.0 / eta0),
        fmt_f64(regge_sweep[0].abs_c_eff_sq_minus_1),
    );

    if let Some(path) = out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() && parent.to_str() != Some("/dev") {
                let _ = fs::create_dir_all(parent);
            }
        }
        let mut f = File::create(&path).expect("failed to create output file");
        f.write_all(json.as_bytes()).expect("failed to write JSON");
    } else {
        print!("{}", json);
    }

    eprintln!(
        "[loop-lorentz-curvature-rust] mode={} runtime={:.1} ms | W(F4) |dc|={:.2e} | Collins(1.25) |dc|={:.3e} ({:.2e}x Crab) | horo_comm={} | Regge slopes=({:.3}, {:.3}, {:.3})",
        mode,
        runtime_ms,
        wf4_iso_sweep.last().unwrap().abs_delta_c_1loop,
        astro.crab_collins_lattice_dc,
        astro.crab_collins_lattice_violation_factor,
        horo_audit.max_comm_err,
        slope_plaq,
        slope_hop,
        slope_ceff,
    );
}

// =================================================================================================
// 5. FIVE DETERMINISTIC UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_wf4_one_loop_exact_isotropy_and_hadamard() {
        let r8 = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, false);
        assert!(r8.tree_level_speed_mismatch < 1e-14);
        assert!(r8.z_psi_offdiag_max < 1e-14);
        assert!(r8.z_psi_time_space_split.abs() < 1e-14);
        assert!(r8.z_gamma_time_space_split.abs() < 1e-14);
        assert!(r8.abs_delta_c_1loop < 1e-14);

        let r8_even = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, true);
        assert!(r8_even.z_psi_offdiag_max < 1e-14);
        assert!(r8_even.abs_delta_c_1loop < 1e-14);
        assert!(check_wf4_hadamard_invariance(8) < 1e-14);
    }

    #[test]
    fn test_collins_oh_foliation_breaks_lorentz_at_one_loop() {
        for &ratio in &[0.8_f64, 0.9, 1.1, 1.25] {
            let r = eval_d4_one_loop_quadrature(8, ratio, ALPHA_QED, false);
            // Tree-level speeds are strictly equal (c_f^(0) = c_gamma^(0) = 1)
            assert!(r.tree_level_speed_mismatch < 1e-14);
            // Spatial O_h isotropy remains exact
            assert!(r.z_psi_offdiag_max < 1e-14);
            assert!(r.z_psi_spatial_aniso < 1e-14);
            assert!(r.z_gamma_spatial_aniso < 1e-14);
            // 1-loop dim-4 relative speed mismatch is strictly nonzero and violates Crab > 10^10x
            assert!(r.abs_delta_c_1loop > 1e-5);
            assert!(r.crab_violation_ratio > 1e10);
        }
        // Check exact linear scaling in alpha
        let r1 = eval_d4_one_loop_quadrature(8, 1.25, ALPHA_QED, false);
        let r2 = eval_d4_one_loop_quadrature(8, 1.25, 2.0 * ALPHA_QED, false);
        assert!(((r2.delta_c_1loop / r1.delta_c_1loop) - 2.0).abs() < 1e-14);
    }

    #[test]
    fn test_exact_zsqrt2_horosphere_flatness_vs_bulk() {
        let audit = audit_horosphere_and_bulk();
        assert_eq!(audit.max_lorentz_err, 0);
        assert_eq!(audit.max_cusp_fix_err, 0);
        assert_eq!(audit.max_inv_err, 0);
        assert_eq!(audit.max_comm_err, 0);
        assert_eq!(audit.max_plaquette_holonomy_err, 0);
        assert_eq!(audit.horo_step_cosh_vals, [3, 3, 3]);
        assert_eq!(audit.horo_orbit_125_max_err, 0);
        assert_eq!(audit.coxeter_horo_max_lorentz_err, 0);
        assert_eq!(audit.coxeter_horo_max_cusp_fix_err, 0);
        assert_eq!(audit.coxeter_horo_max_comm_err, 0);
        assert_eq!(audit.bulk_lorentz_err, 0);
        assert_eq!(audit.bulk_cosh_eta0, 3);
        assert_eq!(audit.bulk_comm_entry_12, 8);
        assert!(audit.bulk_plaquette_frob_from_id > 10.0);
    }

    #[test]
    fn test_regge_subdivision_inverse_quadratic_convergence() {
        let cl = build_clifford4();
        let (rows, slope_plaq, slope_hop, slope_ceff, n_req) = run_regge_subdivision_sweep(&cl);
        assert_eq!(rows.len(), 6);
        assert!(rows[0].abs_c_eff_sq_minus_1 > 0.5);
        for row in &rows {
            assert!(row.plaquette_unitary_err < 1e-14);
            assert!(row.dirac_eigenpair_err < 1e-14);
            assert!(row.single_hop_spin_defect <= row.single_hop_analytic_bound + 1e-15);
            assert!(row.abs_c_eff_sq_minus_1 <= row.c_eff_sq_analytic_bound + 1e-11);
        }
        assert!((slope_plaq + 2.0).abs() < 0.05);
        assert!((slope_hop + 2.0).abs() < 0.05);
        assert!((slope_ceff + 2.0).abs() < 0.05);
        assert!(n_req < 40_000_000);
    }

    #[test]
    fn test_astrophysical_bounds_separation() {
        let r = eval_d4_one_loop_quadrature(8, 1.25, ALPHA_QED, false);
        let astro = compute_astro_bounds(r.delta_c_1loop);
        assert!(astro.crab_wf4_model_dc < 1e-27);
        assert!(astro.crab_wf4_margin_factor > 1e13);
        assert!(astro.crab_collins_lattice_violation_factor > 1e11);
        assert!(astro.crab_collins_bare_beat_violation_factor > 1e12);
        assert!(astro.fermi_wf4_dt2_s < 1e-17);
        assert!(astro.fermi_wf4_dt2_s < astro.fermi_limit_dt_s);
        assert!(astro.lhaaso_wf4_eqg2_ratio > 2.0e8);
        assert!(astro.lhaaso_wf4_dt4_aniso_s < 1e-42);
    }
}
