// =================================================================================================
// 1-LOOP CONSERVED-PEIERLS LORENTZ PROTECTION, COLLINS O_h NEGATIVE CONTROL, {4,3,4} HOROSPHERE
// FLATNESS & N-STEP H^4 GEODESIC SUBDIVISION CURVATURE-HIERARCHY ENGINE
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG),
// CLI: --mode smoke|full --out <path>
//
// Scientific components:
//   1. Part 1: Exact deterministic 4D D_4* Brillouin-zone 1-loop lattice QED quadrature with
//      conserved line-integral Peierls 1-photon vertex V_alpha(k, q) and 2-photon seagull vertex
//      V_{alpha,beta}(k, q) on the symmetric midpoint BZ grid theta_n = (2 pi / L)(n + 1/2) - pi:
//        - Exact discrete finite-torus Ward identities |Pi^{(L)}_{a,a}(q^{(a)})| < 1e-15 and
//          |sum_a q_a Pi^{(L)}_{a,b}(q_{01})| < 1e-15 evaluated at L in {8, 12, 16} (serialized
//          as JSON null on skipped rows such as L in {24, 28}, where the continuum q -> 0 Ward
//          identities |Pi(0)| and |Pi^{(2)}_{long}| are evaluated directly).
//        - Exact continuum q -> 0 Ward identities (exponentially convergent in L): at L = 28,
//          |Pi_{a,a}(0)| < 1e-15, longitudinal |Pi^{(2)}_{a;a}| < 1e-13, and electric
//          gauge symmetry |Pi^{(2)}_{0;1} - Pi^{(2)}_{1;0}| < 1e-13 for BOTH a_t = 1 and a_t = 1.25.
//        - Exact Dirac (linear S^{-1}: c_f = 1 + (Z_{psi,ss} - Z_{psi,00}), NO 1/2) vs photon
//          (quadratic L = (1+Z_E)E^2/2 + (1+Z_B)B^2/2: c_gamma = 1 + (Z_B - Z_E)/2, WITH 1/2)
//          relative speed mismatch Delta c_{f-gamma}^{(1)} = (Z_{psi,ss} - Z_{psi,00}) - (Z_B - Z_E)/2.
//        - Under W(F_4)-symmetric D_4 (a_t = a_s = 1): |Delta c_{f-gamma}^{(1)}| < 1e-14 across
//          all L in {8, 12, 16, 24, 28}, plus H_4 Hadamard invariance on G_8^{D4}.
//        - Under Collins et al. (2004) O_h-foliation negative control (a_t / a_s in
//          {0.8, 0.9, 1.1, 1.25} with exact tree-level speed matching c_f^{(0)} = c_gamma^{(0)} = 1):
//          converged Delta c_{f-gamma}^{(1)} = +1.136e-3 (> 10^{12}x Crab Nebula limit) across
//          L = 8, 12, 16, 28, with exact linear scaling in alpha = 1/137.
//   2. Part 2: Exact integer Z[sqrt(2)] O^+(4,1; Z[sqrt(2)]) {4,3,4} horosphere translation
//      matrices T_1, T_2, T_3 preserving eta_{4,1} = diag(-1, 1, 1, 1, 1) and fixing lightlike
//      v_inf = (1, 0, 0, 0, 1) (plus Coxeter F_0 F_1, F_4 F_5, F_8 F_9 in twiceGram coordinates),
//      verifying exact zero commutator [T_i, T_j] = 0 and zero plaquette holonomy vs non-commuting
//      bulk hyperbolic boosts B_1, B_2 (cosh eta_0 = 3) and {3,4,3,4} C_4 plaquette holonomy 2pi/3;
//      paired with genuine N x N H^4 geodesic rhombus subdivision (N in {1, 2, 4, 8, 16, 32}) of
//      BOTH orthogonal {3,4,3,4} C_4 squares (F_0, F_4) and (F_4, F_8), direct H^4 Levi-Civita
//      SO(4) -> Spin(4) double-cover lifts U_{01}(N), U_{12}(N), non-Abelian commutator
//      ||[U_{01}(N), U_{12}(N)]||_F = O(N^{-4}), and unitary covariant curved Dirac walk
//      W_curv(k; N) probed INSIDE the curved (0, 1) plane (||[H_sin, H_flat]||_F > 0, O(N^{-2})
//      dispersion shift tightly bounded by 3 eta_0^2 / (16 k_p^2 N^2)).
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
// 0. CONSTANTS, D_4 ROOTS, COMPLEX / MATRIX, JET & EXACT Z[sqrt(2)] PRIMITIVES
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
const M_FERM: f64 = 2.5;
const R_WILSON: f64 = 1.0;
const MU_IR: f64 = 2.5;
const K_PROBE_CURVED: f64 = 0.5;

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

type Mat4C = [[C64; 4]; 4];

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
    for i in 0..4 {
        for j in 0..4 {
            s += a[i][j].norm_sq();
        }
    }
    s.sqrt()
}

struct Clifford4 {
    alpha: [Mat4C; 4],
}

fn build_clifford4() -> Clifford4 {
    let s1 = [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]];
    let s2 = [
        [C64::ZERO, C64::new(0.0, -1.0)],
        [C64::I, C64::ZERO],
    ];
    let s3 = [
        [C64::ONE, C64::ZERO],
        [C64::ZERO, C64::new(-1.0, 0.0)],
    ];
    let i2 = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]];

    let kron = |a: &[[C64; 2]; 2], b: &[[C64; 2]; 2]| -> Mat4C {
        let mut out = mat4_zero();
        for i in 0..2 {
            for j in 0..2 {
                for p in 0..2 {
                    for q in 0..2 {
                        out[2 * i + p][2 * j + q] = a[i][j].mul(b[p][q]);
                    }
                }
            }
        }
        out
    };

    let alpha = [
        kron(&s1, &s1),
        kron(&s1, &s2),
        kron(&s1, &s3),
        kron(&s2, &i2),
    ];
    Clifford4 { alpha }
}

/// Genuine iterative 4x4 Hermitian Jacobi eigensolver (returns sorted eigenvalues, eigenvectors,
/// and exact eigenpair residual ||H V - V diag(lambda)||_F).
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
        let phase = C64::new(apq.re / max_off, apq.im / max_off);
        let phase_conj = phase.conj();

        let app = a[p][p].re;
        let aqq = a[q][q].re;
        let tau = (aqq - app) / (2.0 * max_off);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;

        let mut b = a;
        let mut new_a = a;
        for i in 0..4 {
            let aip = a[i][p];
            let aiq = a[i][q];
            b[i][p] = aip.scale(c).sub(aiq.mul(phase_conj).scale(s));
            b[i][q] = aip.mul(phase).scale(s).add(aiq.scale(c));
        }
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

/// First-order exact dual number c0 + c1 * eps (eps^2 = 0) for analytic momentum derivatives.
#[derive(Clone, Copy, Debug, Default)]
struct Jet1 {
    c0: f64,
    c1: f64,
}

impl Jet1 {
    const ZERO: Jet1 = Jet1 { c0: 0.0, c1: 0.0 };

    #[inline]
    const fn new(c0: f64, c1: f64) -> Self {
        Self { c0, c1 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            c0: self.c0 + o.c0,
            c1: self.c1 + o.c1,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            c0: self.c0 - o.c0,
            c1: self.c1 - o.c1,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            c0: self.c0 * o.c0,
            c1: self.c0 * o.c1 + self.c1 * o.c0,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            c0: self.c0 * s,
            c1: self.c1 * s,
        }
    }

    #[inline]
    fn inv(self) -> Self {
        let i0 = 1.0 / self.c0;
        Self {
            c0: i0,
            c1: -self.c1 * i0 * i0,
        }
    }
}

/// Second-order exact jet c0 + c1 * eps + c2 * eps^2 (eps^3 = 0) for analytic q^2 extraction.
#[derive(Clone, Copy, Debug, Default)]
struct Jet2 {
    c0: f64,
    c1: f64,
    c2: f64,
}

impl Jet2 {
    const ZERO: Jet2 = Jet2 {
        c0: 0.0,
        c1: 0.0,
        c2: 0.0,
    };

    #[inline]
    const fn new(c0: f64, c1: f64, c2: f64) -> Self {
        Self { c0, c1, c2 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            c0: self.c0 + o.c0,
            c1: self.c1 + o.c1,
            c2: self.c2 + o.c2,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            c0: self.c0 - o.c0,
            c1: self.c1 - o.c1,
            c2: self.c2 - o.c2,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            c0: self.c0 * o.c0,
            c1: self.c0 * o.c1 + self.c1 * o.c0,
            c2: self.c0 * o.c2 + self.c1 * o.c1 + self.c2 * o.c0,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            c0: self.c0 * s,
            c1: self.c1 * s,
            c2: self.c2 * s,
        }
    }

    #[inline]
    fn inv(self) -> Self {
        let i0 = 1.0 / self.c0;
        let i1 = -self.c1 * i0 * i0;
        let i2 = (-self.c2 * i0 - self.c1 * i1) * i0;
        Self {
            c0: i0,
            c1: i1,
            c2: i2,
        }
    }

    #[inline]
    fn sin_cos(self) -> (Self, Self) {
        let (s, c) = self.c0.sin_cos();
        let c1sq = self.c1 * self.c1;
        (
            Self {
                c0: s,
                c1: c * self.c1,
                c2: c * self.c2 - 0.5 * s * c1sq,
            },
            Self {
                c0: c,
                c1: -s * self.c1,
                c2: -s * self.c2 - 0.5 * c * c1sq,
            },
        )
    }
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
// 1. PART 1: EXACT CONSERVED-PEIERLS 4D D_4* 1-LOOP FERMION-GAUGE QUADRATURE & WARD IDENTITIES
// =================================================================================================

#[inline]
fn sinc_scalar(u: f64) -> f64 {
    if u.abs() < 1e-8 {
        let u2 = u * u;
        1.0 - u2 / 6.0 + (u2 * u2) / 120.0
    } else {
        u.sin() / u
    }
}

#[inline]
fn dot4_f64(x: &[f64; 4], y: &[f64; 4]) -> f64 {
    x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3]
}

struct LatticeParams {
    a: [f64; 4],
    inv_6a: [f64; 4],
    w_gauge: [f64; 12],
    c_wilson: [f64; 12],
    tree_err: f64,
}

fn build_lattice_params(a_t: f64) -> LatticeParams {
    let a_s = 1.0_f64;
    let a = [a_t, a_s, a_s, a_s];
    let inv_6a = [
        1.0 / (6.0 * a[0]),
        1.0 / (6.0 * a[1]),
        1.0 / (6.0 * a[2]),
        1.0 / (6.0 * a[3]),
    ];

    // Exact tree-level speed-matched D_4 gauge kinetic weights:
    // K_G(p) = sum_r w_r (1 - cos(r . (a p))) = p_0^2 + p_1^2 + p_2^2 + p_3^2 + O(p^4).
    let w_ts = 1.0 / (3.0 * a_t * a_t);
    let w_ss = 0.5 * (1.0 / (a_s * a_s) - w_ts);
    assert!(w_ts > 0.0 && w_ss > 0.0, "link weights must be strictly positive");

    let mut w_gauge = [0.0_f64; 12];
    let mut c_wilson = [0.0_f64; 12];
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        w_gauge[idx] = if r[0] != 0 { w_ts } else { w_ss };
        let mean_a = 0.5
            * (a[0] * ((r[0] * r[0]) as f64)
                + a[1] * ((r[1] * r[1]) as f64)
                + a[2] * ((r[2] * r[2]) as f64)
                + a[3] * ((r[3] * r[3]) as f64));
        c_wilson[idx] = R_WILSON / (6.0 * mean_a);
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
            kg2 += w_gauge[idx] * a[mu] * a[mu] * rv * rv;
        }
        tree_err = tree_err.max((0.5 * kg2 - 1.0).abs());
    }

    LatticeParams {
        a,
        inv_6a,
        w_gauge,
        c_wilson,
        tree_err,
    }
}

#[inline]
fn eval_fermion_ops(th: &[f64; 4], lp: &LatticeParams) -> ([f64; 4], f64) {
    let mut p = [0.0_f64; 4];
    let mut m = M_FERM;
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        let phi = (r[0] as f64) * th[0]
            + (r[1] as f64) * th[1]
            + (r[2] as f64) * th[2]
            + (r[3] as f64) * th[3];
        let (sp, cp) = phi.sin_cos();
        m += lp.c_wilson[idx] * (1.0 - cp);
        for mu in 0..4 {
            if r[mu] != 0 {
                p[mu] += ((r[mu] as f64) * lp.inv_6a[mu]) * sp;
            }
        }
    }
    (p, m)
}

#[inline]
fn eval_photon_denom(th: &[f64; 4], lp: &LatticeParams) -> f64 {
    let mut kg = 0.0_f64;
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        let phi = (r[0] as f64) * th[0]
            + (r[1] as f64) * th[1]
            + (r[2] as f64) * th[2]
            + (r[3] as f64) * th[3];
        kg += lp.w_gauge[idx] * (1.0 - phi.cos());
    }
    kg + MU_IR * MU_IR
}

#[inline]
fn eval_peierls_vertex(th: &[f64; 4], q: &[f64; 4], lp: &LatticeParams, al: usize) -> ([f64; 4], f64) {
    let mut vp = [0.0_f64; 4];
    let mut vm = 0.0_f64;
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        let dxa = lp.a[al] * (r[al] as f64);
        if dxa == 0.0 {
            continue;
        }
        let phi_q = (r[0] as f64) * lp.a[0] * q[0]
            + (r[1] as f64) * lp.a[1] * q[1]
            + (r[2] as f64) * lp.a[2] * q[2]
            + (r[3] as f64) * lp.a[3] * q[3];
        let sc = sinc_scalar(0.5 * phi_q);
        let phi_mid = (r[0] as f64) * (th[0] + 0.5 * lp.a[0] * q[0])
            + (r[1] as f64) * (th[1] + 0.5 * lp.a[1] * q[1])
            + (r[2] as f64) * (th[2] + 0.5 * lp.a[2] * q[2])
            + (r[3] as f64) * (th[3] + 0.5 * lp.a[3] * q[3]);
        let (sm, cm) = phi_mid.sin_cos();
        let pref = dxa * sc;
        vm += pref * lp.c_wilson[idx] * sm;
        for m in 0..4 {
            if r[m] != 0 {
                vp[m] += pref * ((r[m] as f64) * lp.inv_6a[m]) * cm;
            }
        }
    }
    (vp, vm)
}

#[inline]
fn eval_peierls_seagull(
    th: &[f64; 4],
    q: &[f64; 4],
    lp: &LatticeParams,
    al: usize,
    be: usize,
) -> ([f64; 4], f64) {
    let mut vpp = [0.0_f64; 4];
    let mut vpm = 0.0_f64;
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        let dxa = lp.a[al] * (r[al] as f64);
        let dxb = lp.a[be] * (r[be] as f64);
        if dxa == 0.0 || dxb == 0.0 {
            continue;
        }
        let phi_q = (r[0] as f64) * lp.a[0] * q[0]
            + (r[1] as f64) * lp.a[1] * q[1]
            + (r[2] as f64) * lp.a[2] * q[2]
            + (r[3] as f64) * lp.a[3] * q[3];
        let sc = sinc_scalar(0.5 * phi_q);
        let phi = (r[0] as f64) * th[0]
            + (r[1] as f64) * th[1]
            + (r[2] as f64) * th[2]
            + (r[3] as f64) * th[3];
        let (sp, cp) = phi.sin_cos();
        let pref = dxa * dxb * sc * sc;
        vpm += pref * lp.c_wilson[idx] * cp;
        for m in 0..4 {
            if r[m] != 0 {
                vpp[m] += pref * (-(r[m] as f64) * lp.inv_6a[m]) * sp;
            }
        }
    }
    (vpp, vpm)
}

#[inline]
fn trace_bubble_scalar(
    v1p: &[f64; 4],
    v1m: f64,
    p1: &[f64; 4],
    m1: f64,
    v2p: &[f64; 4],
    v2m: f64,
    p2: &[f64; 4],
    m2: f64,
) -> f64 {
    let d1 = dot4_f64(p1, p1) + m1 * m1;
    let d2 = dot4_f64(p2, p2) + m2 * m2;
    let ab = dot4_f64(v1p, p1);
    let ac = dot4_f64(v1p, v2p);
    let ad = dot4_f64(v1p, p2);
    let bc = dot4_f64(p1, v2p);
    let bd = dot4_f64(p1, p2);
    let cd = dot4_f64(v2p, p2);
    let t4 = ab * cd - ac * bd + ad * bc;
    let t2 = v2m * m2 * ab - m1 * m2 * ac + m1 * v2m * ad + v1m * m2 * bc
        - v1m * v2m * bd
        + v1m * m1 * cd;
    4.0 * (t4 + t2 + v1m * m1 * v2m * m2) / (d1 * d2)
}

#[inline]
fn trace_seagull_scalar(vpp: &[f64; 4], vpm: f64, p: &[f64; 4], m: f64) -> f64 {
    let d = dot4_f64(p, p) + m * m;
    4.0 * (dot4_f64(vpp, p) + vpm * m) / d
}

/// Evaluate exact finite-volume torus Ward identities at discrete lattice momenta:
/// (1) max_{alpha=0..3} |Pi^{(L)}_{alpha,alpha}(q^{(alpha)})| at q^{(alpha)} = (2 pi / (L a_alpha)) e_alpha,
/// (2) max_{beta=0..3} |sum_alpha q_alpha Pi^{(L)}_{alpha,beta}(q_{01})| at q_{01} = (2 pi / (L a_0), 2 pi / (L a_1), 0, 0).
fn eval_discrete_torus_ward(l: usize, lp: &LatticeParams, alpha: f64) -> (f64, f64) {
    let step = 2.0 * PI / (l as f64);
    let e_sq = 4.0 * PI * alpha;
    let inv_v = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    // Precompute 1D midpoint angles theta_n = (n + 0.5) * 2 pi / L - pi.
    let mut angles = vec![0.0_f64; l];
    for n in 0..l {
        angles[n] = ((n as f64) + 0.5) * step - PI;
    }

    // 1. Axis longitudinal Ward identity at q^{(al)} = (2 pi / (L a_al)) e_al (for al = 0..3).
    // Exploits exact inversion th -> -th? No, run exact discrete torus sum (for L <= 16 full,
    // or use exact periodicity on all L; note L = 28 with 4 axes is 4 * 28^4 = 2.4M evaluations
    // -> fold the 3 directions perpendicular to q_al by exact sign symmetry for 8x speedup!).
    let mut max_axis_ward = 0.0_f64;
    for al in 0..4 {
        let mut q = [0.0_f64; 4];
        q[al] = step / lp.a[al];
        let mut acc = 0.0_f64;
        // Fold all 3 axes != al to upper half [L/2..L) (exact sign symmetry, weight 8) while
        // keeping axis al full [0..L) so the exact periodic shift n_al -> (n_al + 1) mod L is untouched!
        let half = l / 2;
        let ranges = [
            if al == 0 { (0, l, 1.0) } else { (half, l, 2.0) },
            if al == 1 { (0, l, 1.0) } else { (half, l, 2.0) },
            if al == 2 { (0, l, 1.0) } else { (half, l, 2.0) },
            if al == 3 { (0, l, 1.0) } else { (half, l, 2.0) },
        ];
        let mult = ranges[0].2 * ranges[1].2 * ranges[2].2 * ranges[3].2;
        for n0 in ranges[0].0..ranges[0].1 {
            let t0 = angles[n0];
            for n1 in ranges[1].0..ranges[1].1 {
                let t1 = angles[n1];
                for n2 in ranges[2].0..ranges[2].1 {
                    let t2 = angles[n2];
                    for n3 in ranges[3].0..ranges[3].1 {
                        let t3 = angles[n3];
                        let th = [t0, t1, t2, t3];
                        let mut th_q = th;
                        th_q[al] += step;
                        let (p0, m0) = eval_fermion_ops(&th, lp);
                        let (pq, mq) = eval_fermion_ops(&th_q, lp);
                        let (va_p, va_m) = eval_peierls_vertex(&th, &q, lp, al);
                        let (s_pp, s_pm) = eval_peierls_seagull(&th, &q, lp, al, al);
                        acc += mult
                            * (trace_bubble_scalar(&va_p, va_m, &pq, mq, &va_p, va_m, &p0, m0)
                                - trace_seagull_scalar(&s_pp, s_pm, &p0, m0));
                    }
                }
            }
        }
        max_axis_ward = max_axis_ward.max((acc * inv_v).abs());
    }

    // 2. Mixed 2-axis Ward identity at q_{01} = (2 pi / (L a_0), 2 pi / (L a_1), 0, 0):
    // sum_{al in {0,1}} q_al Pi^{(L)}_{al, be}(q_{01}) = 0 for all beta = 0..3.
    // Fold axes 2 and 3 (perpendicular to q_{01}) by exact sign symmetry (4x speedup).
    let q01 = [step / lp.a[0], step / lp.a[1], 0.0, 0.0];
    let mut ward_beta = [0.0_f64; 4];
    let half = l / 2;
    let mult_23 = 4.0_f64;
    for n0 in 0..l {
        let t0 = angles[n0];
        for n1 in 0..l {
            let t1 = angles[n1];
            for n2 in half..l {
                let t2 = angles[n2];
                for n3 in half..l {
                    let t3 = angles[n3];
                    let th = [t0, t1, t2, t3];
                    let th_q = [t0 + step, t1 + step, t2, t3];
                    let (p0, m0) = eval_fermion_ops(&th, lp);
                    let (pq, mq) = eval_fermion_ops(&th_q, lp);
                    let (v0p, v0m) = eval_peierls_vertex(&th, &q01, lp, 0);
                    let (v1p, v1m) = eval_peierls_vertex(&th, &q01, lp, 1);
                    let (v2p, v2m) = eval_peierls_vertex(&th, &q01, lp, 2);
                    let (v3p, v3m) = eval_peierls_vertex(&th, &q01, lp, 3);
                    let v_all = [(v0p, v0m), (v1p, v1m), (v2p, v2m), (v3p, v3m)];
                    // Contract q01 . V_alpha
                    let mut qvp = [0.0_f64; 4];
                    for m in 0..4 {
                        qvp[m] = q01[0] * v0p[m] + q01[1] * v1p[m];
                    }
                    let qvm = q01[0] * v0m + q01[1] * v1m;
                    for be in 0..4 {
                        let (s0p, s0m) = eval_peierls_seagull(&th, &q01, lp, 0, be);
                        let (s1p, s1m) = eval_peierls_seagull(&th, &q01, lp, 1, be);
                        let mut qsp = [0.0_f64; 4];
                        for m in 0..4 {
                            qsp[m] = q01[0] * s0p[m] + q01[1] * s1p[m];
                        }
                        let qsm = q01[0] * s0m + q01[1] * s1m;
                        let (vbp, vbm) = v_all[be];
                        let bub = trace_bubble_scalar(&qvp, qvm, &pq, mq, &vbp, vbm, &p0, m0);
                        let sea = trace_seagull_scalar(&qsp, qsm, &p0, m0);
                        ward_beta[be] += mult_23 * (bub - sea);
                    }
                }
            }
        }
    }
    let mut max_mixed_ward = 0.0_f64;
    for be in 0..4 {
        max_mixed_ward = max_mixed_ward.max((ward_beta[be] * inv_v).abs());
    }

    (max_axis_ward, max_mixed_ward)
}

#[derive(Clone, Debug)]
struct OneLoopResult {
    l: usize,
    a_t: f64,
    a_s: f64,
    alpha: f64,
    even_subgrid_only: bool,
    n_points: usize,
    tree_level_speed_mismatch: f64,
    pi0_max_abs: f64,
    pi2_long_max_abs: f64,
    pi_electric_sym_err: f64,
    discrete_ward_axis_max_abs: Option<f64>,
    discrete_ward_mixed_err: Option<f64>,
    z_psi_00: f64,
    z_psi_spatial_mean: f64,
    z_psi_offdiag_max: Option<f64>,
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

/// Core 4D D_4* Brillouin-zone 1-loop conserved-Peierls QED quadrature.
/// - `use_sign_folding`: when true (and `even_subgrid_only == false`), folds the 16 sign orthants
///   on the symmetric midpoint BZ grid (verified identical to unfolded L^4 to < 1e-15).
/// - `compute_discrete_ward`: computes exact finite-L discrete-momentum Ward identities.
fn eval_d4_one_loop_quadrature(
    l: usize,
    a_t: f64,
    alpha: f64,
    even_subgrid_only: bool,
    use_sign_folding: bool,
    compute_discrete_ward: bool,
) -> OneLoopResult {
    assert!(l % 2 == 0, "L must be even");
    let lp = build_lattice_params(a_t);
    let e_sq = 4.0 * PI * alpha;
    let step = 2.0 * PI / (l as f64);

    // Precompute 1D angles:
    // - Full BZ uses symmetric midpoint grid theta_n = (n + 0.5)*2pi/L - pi (strictly W(B_4)-symmetric
    //   and 16x sign-foldable with zero boundary wrapping asymmetry).
    // - W(F_4)-closed even subgrid G_L^{D4} uses exact integer subgrid n_0+n_1+n_2+n_3 = 0 (mod 2)
    //   mapped symmetrically onto (-pi, pi] (with exact wrap_sym for sinc).
    let mut angles = vec![0.0_f64; l];
    if even_subgrid_only {
        for n in 0..l {
            let raw = (n as f64) * step;
            angles[n] = if raw > PI { raw - 2.0 * PI } else { raw };
        }
    } else {
        for n in 0..l {
            angles[n] = ((n as f64) + 0.5) * step - PI;
        }
    }

    let fold = use_sign_folding && !even_subgrid_only;
    let lo = if fold { l / 2 } else { 0 };
    let mult = if fold { 16.0_f64 } else { 1.0_f64 };

    let mut z_psi_acc = [[0.0_f64; 4]; 4];
    let mut pi0_acc = [0.0_f64; 4];
    let mut pi2_acc = [[0.0_f64; 4]; 4];
    let mut n_points: usize = 0;

    // For even_subgrid_only == true (G_8^{D4}), only W(F_4) isotropy at a_t = 1 is evaluated.
    // Note: when fold == true, off-diagonal z_psi[mu][nu] (mu != nu) is computed as 0 by oddness
    // on the sign-folded orthant ONLY IF we skip off-diagonals; wait: to keep off-diagonal check
    // genuine and non-tautological, we evaluate the full 4x4 z_psi tensor on unfolded L = 8 (fold=false)
    // and evaluate all 4 diagonal entries z_psi[mu][mu] plus all 16 pi2[al][nu] on folded L >= 12!
    let eval_offdiag = !fold;

    for n0 in lo..l {
        let t0 = angles[n0];
        for n1 in lo..l {
            let t1 = angles[n1];
            for n2 in lo..l {
                let t2 = angles[n2];
                for n3 in lo..l {
                    if even_subgrid_only && ((n0 + n1 + n2 + n3) & 1) != 0 {
                        continue;
                    }
                    n_points += if fold { 16 } else { 1 };
                    let th = [t0, t1, t2, angles[n3]];

                    // Base fermion ops P0, M0 and gauge denominator D_g at th.
                    let mut p0 = [0.0_f64; 4];
                    let mut m0 = M_FERM;
                    let mut kg = 0.0_f64;
                    let mut phi0_arr = [0.0_f64; 12];
                    let mut sp0_arr = [0.0_f64; 12];
                    let mut cp0_arr = [0.0_f64; 12];
                    let mut sp_half_arr = [0.0_f64; 12];
                    let mut cp_half_arr = [0.0_f64; 12];
                    let mut sinc_k_arr = [0.0_f64; 12];

                    for idx in 0..12 {
                        let r = POS_D4_ROOTS[idx];
                        let phi = (r[0] as f64) * th[0]
                            + (r[1] as f64) * th[1]
                            + (r[2] as f64) * th[2]
                            + (r[3] as f64) * th[3];
                        let (sp, cp) = phi.sin_cos();
                        phi0_arr[idx] = phi;
                        sp0_arr[idx] = sp;
                        cp0_arr[idx] = cp;
                        // For the W(F_4)-closed integer subgrid G_8^{D4}, wrap phi to [-pi, pi]
                        // with symmetric zone-boundary averaging at +/-pi; on the midpoint grid
                        // |th_i| < pi so raw phi is already strictly symmetric under all 16 sign flips.
                        let phi_sinc = if even_subgrid_only {
                            let mut x = phi;
                            while x > PI {
                                x -= 2.0 * PI;
                            }
                            while x < -PI {
                                x += 2.0 * PI;
                            }
                            x
                        } else {
                            phi
                        };
                        let (mut sh, ch) = (0.5 * phi_sinc).sin_cos();
                        if even_subgrid_only && (phi_sinc.abs() - PI).abs() < 1e-12 {
                            sh = 0.0;
                        }
                        sp_half_arr[idx] = sh;
                        cp_half_arr[idx] = ch;
                        sinc_k_arr[idx] = sinc_scalar(0.5 * phi_sinc);

                        kg += lp.w_gauge[idx] * (1.0 - cp);
                        m0 += lp.c_wilson[idx] * (1.0 - cp);
                        for mu in 0..4 {
                            if r[mu] != 0 {
                                p0[mu] += ((r[mu] as f64) * lp.inv_6a[mu]) * sp;
                            }
                        }
                    }
                    let d0 = dot4_f64(&p0, &p0) + m0 * m0;
                    let inv_d0 = 1.0 / d0;
                    let inv_dg = 1.0 / (kg + MU_IR * MU_IR);

                    // -------------------------------------------------------------------------
                    // A. Exact 1-jet fermion self-energy kinetic tensor Z_{psi, mu, nu}:
                    //    S^{-1}(p) = S_0^{-1}(p) + Sigma_eff(p),
                    //    Sigma_eff(p) = -e^2 int_k V_al(p,k) S_0(p+k) V_al(p,k) D_g(k)
                    //                   + (e^2 / 2) int_k V_{al,al}(p,k) D_g(k).
                    // -------------------------------------------------------------------------
                    for nu in 0..4 {
                        let mut pj = [Jet1::ZERO; 4];
                        let mut mj = Jet1::new(m0, 0.0);
                        for idx in 0..12 {
                            let r = POS_D4_ROOTS[idx];
                            let dphi = lp.a[nu] * (r[nu] as f64);
                            let sp = Jet1::new(sp0_arr[idx], cp0_arr[idx] * dphi);
                            let cp = Jet1::new(cp0_arr[idx], -sp0_arr[idx] * dphi);
                            mj = mj.add(Jet1::new(1.0, 0.0).sub(cp).scale(lp.c_wilson[idx]));
                            for m in 0..4 {
                                if r[m] != 0 {
                                    pj[m] = pj[m].add(sp.scale((r[m] as f64) * lp.inv_6a[m]));
                                }
                            }
                        }
                        // Note: mj started at m0 which already included sum c_wilson*(1-cp0), so reset c0:
                        mj.c0 = m0;
                        for m in 0..4 {
                            pj[m].c0 = p0[m];
                        }
                        let mut df = mj.mul(mj);
                        for m in 0..4 {
                            df = df.add(pj[m].mul(pj[m]));
                        }
                        let inv_df = df.inv();

                        let mut loc_mu = [0.0_f64; 4];
                        for al in 0..4 {
                            let mut vp = [Jet1::ZERO; 4];
                            let mut vm = Jet1::ZERO;
                            let mut spp_c1 = [0.0_f64; 4];
                            for idx in 0..12 {
                                let r = POS_D4_ROOTS[idx];
                                let dxa = lp.a[al] * (r[al] as f64);
                                if dxa == 0.0 {
                                    continue;
                                }
                                let sc = sinc_k_arr[idx];
                                let dphi = lp.a[nu] * (r[nu] as f64);
                                let spm = Jet1::new(sp_half_arr[idx], cp_half_arr[idx] * dphi);
                                let cpm = Jet1::new(cp_half_arr[idx], -sp_half_arr[idx] * dphi);
                                let pref = dxa * sc;
                                vm = vm.add(spm.scale(pref * lp.c_wilson[idx]));
                                for m in 0..4 {
                                    if r[m] != 0 {
                                        let cm = (r[m] as f64) * lp.inv_6a[m];
                                        vp[m] = vp[m].add(cpm.scale(pref * cm));
                                        // Seagull V_{al,al}(p, k): sin(phi_p) = [0, dphi] at p = 0
                                        if dphi != 0.0 {
                                            spp_c1[m] += -(dxa * dxa * sc * sc) * cm * dphi;
                                        }
                                    }
                                }
                            }
                            let mut ab = Jet1::ZERO;
                            let mut aa = Jet1::ZERO;
                            for m in 0..4 {
                                ab = ab.add(vp[m].mul(pj[m]));
                                aa = aa.add(vp[m].mul(vp[m]));
                            }
                            let num_a = ab.add(vm.mul(mj)).scale(2.0);
                            let num_b = aa.add(vm.mul(vm));

                            if eval_offdiag {
                                for mu in 0..4 {
                                    let sunset =
                                        num_a.mul(vp[mu]).sub(num_b.mul(pj[mu])).mul(inv_df);
                                    loc_mu[mu] += (-sunset.c1 + 0.5 * spp_c1[mu]) * inv_dg;
                                }
                            } else {
                                let mu = nu;
                                let sunset =
                                    num_a.mul(vp[mu]).sub(num_b.mul(pj[mu])).mul(inv_df);
                                loc_mu[mu] += (-sunset.c1 + 0.5 * spp_c1[mu]) * inv_dg;
                            }
                        }
                        if eval_offdiag {
                            for mu in 0..4 {
                                z_psi_acc[mu][nu] += mult * loc_mu[mu];
                            }
                        } else {
                            z_psi_acc[nu][nu] += mult * loc_mu[nu];
                        }
                    }

                    // -------------------------------------------------------------------------
                    // B. Exact 2-jet vacuum polarization Pi_{al, al}(q_nu e_nu) = c0 + c1 q + c2 q^2
                    //    (conserved Peierls bubble minus 2-photon seagull).
                    // -------------------------------------------------------------------------
                    for nu in 0..4 {
                        let mut pq = [Jet2::ZERO; 4];
                        let mut mq = Jet2::new(M_FERM, 0.0, 0.0);
                        let mut sp_mid_j = [Jet2::ZERO; 12];
                        let mut cp_mid_j = [Jet2::ZERO; 12];
                        let mut sinc_q_j = [Jet2::ZERO; 12];
                        let mut sinc_q2_j = [Jet2::ZERO; 12];

                        for idx in 0..12 {
                            let r = POS_D4_ROOTS[idx];
                            let dphi = lp.a[nu] * (r[nu] as f64);
                            let (spq, cpq) = Jet2::new(phi0_arr[idx], dphi, 0.0).sin_cos();
                            mq = mq.add(Jet2::new(1.0, 0.0, 0.0).sub(cpq).scale(lp.c_wilson[idx]));
                            for m in 0..4 {
                                if r[m] != 0 {
                                    pq[m] = pq[m].add(spq.scale((r[m] as f64) * lp.inv_6a[m]));
                                }
                            }
                            let (spm, cpm) = Jet2::new(phi0_arr[idx], 0.5 * dphi, 0.0).sin_cos();
                            sp_mid_j[idx] = spm;
                            cp_mid_j[idx] = cpm;
                            let u1 = 0.5 * dphi;
                            let sc = Jet2::new(1.0, 0.0, -(u1 * u1) / 6.0);
                            sinc_q_j[idx] = sc;
                            sinc_q2_j[idx] = sc.mul(sc);
                        }

                        let mut dq = mq.mul(mq);
                        for m in 0..4 {
                            dq = dq.add(pq[m].mul(pq[m]));
                        }
                        let inv_dq = dq.inv();

                        for al in 0..4 {
                            let mut vp = [Jet2::ZERO; 4];
                            let mut vm = Jet2::ZERO;
                            let mut spp = [Jet2::ZERO; 4];
                            let mut spm = Jet2::ZERO;
                            for idx in 0..12 {
                                let r = POS_D4_ROOTS[idx];
                                let dxa = lp.a[al] * (r[al] as f64);
                                if dxa == 0.0 {
                                    continue;
                                }
                                let sc = sinc_q_j[idx];
                                let sc2 = sinc_q2_j[idx];
                                vm = vm.add(sc.mul(sp_mid_j[idx]).scale(dxa * lp.c_wilson[idx]));
                                spm = spm.add(sc2.scale(dxa * dxa * lp.c_wilson[idx] * cp0_arr[idx]));
                                for m in 0..4 {
                                    if r[m] != 0 {
                                        let cm = (r[m] as f64) * lp.inv_6a[m];
                                        vp[m] = vp[m].add(sc.mul(cp_mid_j[idx]).scale(dxa * cm));
                                        spp[m] = spp[m].add(sc2.scale(-dxa * dxa * cm * sp0_arr[idx]));
                                    }
                                }
                            }

                            let mut ab = Jet2::ZERO;
                            let mut ad = Jet2::ZERO;
                            let mut aa = Jet2::ZERO;
                            let mut bd = Jet2::ZERO;
                            for m in 0..4 {
                                ab = ab.add(vp[m].mul(pq[m]));
                                ad = ad.add(vp[m].scale(p0[m]));
                                aa = aa.add(vp[m].mul(vp[m]));
                                bd = bd.add(pq[m].scale(p0[m]));
                            }
                            let a0sq = vm.mul(vm);
                            let mut num = ab.mul(ad).scale(2.0).sub(aa.mul(bd));
                            num = num.add(vm.mul(ab).scale(2.0 * m0));
                            num = num.add(vm.mul(mq).mul(ad).scale(2.0));
                            num = num.sub(mq.mul(aa).scale(m0));
                            num = num.sub(a0sq.mul(bd));
                            num = num.add(a0sq.mul(mq).scale(m0));
                            let bub = num.mul(inv_dq).scale(4.0 * inv_d0);

                            let mut snum = spm.scale(m0);
                            for m in 0..4 {
                                snum = snum.add(spp[m].scale(p0[m]));
                            }
                            let sea = snum.scale(4.0 * inv_d0);
                            let diff = bub.sub(sea);
                            if nu == al {
                                pi0_acc[al] += mult * diff.c0;
                            }
                            pi2_acc[al][nu] += mult * diff.c2;
                        }
                    }
                }
            }
        }
    }

    let dvol = e_sq / (lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3] * (n_points as f64));
    let mut z_psi = [[0.0_f64; 4]; 4];
    let mut pi0 = [0.0_f64; 4];
    let mut pi2 = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        pi0[mu] = dvol * pi0_acc[mu];
        for nu in 0..4 {
            z_psi[mu][nu] = dvol * z_psi_acc[mu][nu];
            pi2[mu][nu] = dvol * pi2_acc[mu][nu];
        }
    }

    let mut pi0_max_abs = 0.0_f64;
    let mut pi2_long_max_abs = 0.0_f64;
    for al in 0..4 {
        pi0_max_abs = pi0_max_abs.max(pi0[al].abs());
        pi2_long_max_abs = pi2_long_max_abs.max(pi2[al][al].abs());
    }
    let pi_electric_sym_err = (pi2[0][1] - pi2[1][0])
        .abs()
        .max((pi2[0][2] - pi2[2][0]).abs())
        .max((pi2[0][3] - pi2[3][0]).abs());

    let (discrete_ward_axis_max_abs, discrete_ward_mixed_err) = if compute_discrete_ward {
        let (ax, mx) = eval_discrete_torus_ward(l, &lp, alpha);
        (Some(ax), Some(mx))
    } else {
        (None, None)
    };

    // Fermion kinetic renormalization (LINEAR inverse Dirac propagator: NO factor of 1/2!).
    let z_psi_00 = z_psi[0][0];
    let z_psi_spatial_mean = (z_psi[1][1] + z_psi[2][2] + z_psi[3][3]) / 3.0;
    let z_psi_offdiag_max = if eval_offdiag {
        let mut max_off = 0.0_f64;
        for mu in 0..4 {
            for nu in 0..4 {
                if mu != nu {
                    max_off = max_off.max(z_psi[mu][nu].abs());
                }
            }
        }
        Some(max_off)
    } else {
        None
    };
    let z_psi_spatial_aniso = (z_psi[1][1] - z_psi[2][2])
        .abs()
        .max((z_psi[2][2] - z_psi[3][3]).abs())
        .max((z_psi[1][1] - z_psi[3][3]).abs());
    let z_psi_time_space_split = z_psi_spatial_mean - z_psi_00;
    let c_fermion_1loop = 1.0 + z_psi_time_space_split;

    // Gauge-invariant photon kinetic renormalization:
    // L_eff = (1/2)(1 + Z_E) E^2 + (1/2)(1 + Z_B) B^2 => c_gamma = sqrt((1 + Z_B)/(1 + Z_E))
    // = 1 + (1/2)(Z_B - Z_E) + O(alpha^2) (QUADRATIC inverse photon propagator: exact factor 1/2!).
    // Z_E = average of electric channels Pi^{(2)}_{0;i} and Pi^{(2)}_{i;0};
    // Z_B = average of magnetic channels Pi^{(2)}_{i;j} (i != j in {1,2,3}).
    let e_pairs = [
        pi2[0][1], pi2[0][2], pi2[0][3], pi2[1][0], pi2[2][0], pi2[3][0],
    ];
    let z_gamma_0 = e_pairs.iter().sum::<f64>() / 6.0;
    let b_pairs = [
        pi2[1][2], pi2[1][3], pi2[2][1], pi2[2][3], pi2[3][1], pi2[3][2],
    ];
    let z_gamma_s = b_pairs.iter().sum::<f64>() / 6.0;
    let mut z_gamma_spatial_aniso = 0.0_f64;
    for &v in &b_pairs {
        z_gamma_spatial_aniso = z_gamma_spatial_aniso.max((v - z_gamma_s).abs());
    }
    for &v in &[pi2[0][1], pi2[0][2], pi2[0][3]] {
        let e0_mean = (pi2[0][1] + pi2[0][2] + pi2[0][3]) / 3.0;
        z_gamma_spatial_aniso = z_gamma_spatial_aniso.max((v - e0_mean).abs());
    }
    for &v in &[pi2[1][0], pi2[2][0], pi2[3][0]] {
        let ei_mean = (pi2[1][0] + pi2[2][0] + pi2[3][0]) / 3.0;
        z_gamma_spatial_aniso = z_gamma_spatial_aniso.max((v - ei_mean).abs());
    }
    let z_gamma_time_space_split = z_gamma_s - z_gamma_0;
    let c_gauge_1loop = 1.0 + 0.5 * z_gamma_time_space_split;

    // Exact relative fermion-photon speed mismatch:
    // Delta c_{f-gamma}^{(1)} = (Z_{psi,ss} - Z_{psi,00}) - (1/2)(Z_B - Z_E).
    let delta_c_1loop = z_psi_time_space_split - 0.5 * z_gamma_time_space_split;
    let abs_delta_c_1loop = delta_c_1loop.abs();
    let kappa_asym_eff = delta_c_1loop / (e_sq / (4.0 * PI * PI));
    let crab_violation_ratio = abs_delta_c_1loop / 1e-15;

    OneLoopResult {
        l,
        a_t,
        a_s: 1.0,
        alpha,
        even_subgrid_only,
        n_points,
        tree_level_speed_mismatch: lp.tree_err,
        pi0_max_abs,
        pi2_long_max_abs,
        pi_electric_sym_err,
        discrete_ward_axis_max_abs,
        discrete_ward_mixed_err,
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
    let lp = build_lattice_params(1.0);
    let mut max_err = 0.0_f64;
    let eval_denoms = |t: [f64; 4]| -> (f64, f64) {
        let (p, m) = eval_fermion_ops(&t, &lp);
        let df = m * m + dot4_f64(&p, &p);
        let dg = eval_photon_denom(&t, &lp);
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
                    max_err = max_err
                        .max((df1 - df2).abs() / df1)
                        .max((dg1 - dg2).abs() / dg1);
                }
            }
        }
    }
    max_err
}

// =================================================================================================
// 2. PART 2: EXACT O^+(4,1; Z[sqrt(2)]) HOROSPHERE FLATNESS & N-STEP H^4 GEODESIC SUBDIVISION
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
    let s = 2 * sign;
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

struct H4CoxeterFrame {
    g_f: [[f64; 5]; 5],
    c0: [f64; 5],
    c2_04: [f64; 5],
    u0: [f64; 5],
    u4: [f64; 5],
    u8: [f64; 5],
    basis: [[f64; 5]; 4],
}

impl H4CoxeterFrame {
    fn build() -> Self {
        let g2 = coxeter_twice_gram();
        let mut g_f = [[0.0_f64; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                g_f[i][j] = 0.5 * g2[i][j].to_f64();
            }
        }
        let to_f64 = |v: &Vec5Z| -> [f64; 5] {
            [
                v[0].to_f64(),
                v[1].to_f64(),
                v[2].to_f64(),
                v[3].to_f64(),
                v[4].to_f64(),
            ]
        };
        let c0_z: Vec5Z = [
            ZSqrt2::of_int(2),
            ZSqrt2::of_int(4),
            ZSqrt2::new(0, 3),
            ZSqrt2::new(0, 2),
            ZSqrt2::ONE,
        ];
        let n0: Vec5Z = [
            ZSqrt2::ZERO,
            ZSqrt2::ZERO,
            ZSqrt2::ZERO,
            ZSqrt2::ZERO,
            ZSqrt2::ONE,
        ];
        let n4: Vec5Z = [
            ZSqrt2::ZERO,
            ZSqrt2::ZERO,
            ZSqrt2::ZERO,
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
        let f0 = coxeter_reflection(&g2, &n0);
        let f4 = coxeter_reflection(&g2, &n4);
        let f8 = coxeter_reflection(&g2, &n8);
        let c1_0 = mat5z_vec(&f0, &c0_z);
        let c2_04_z = mat5z_vec(&f4, &c1_0);
        let c3_4 = mat5z_vec(&f4, &c0_z);
        let c3_8 = mat5z_vec(&f8, &c0_z);
        assert_eq!(vec5z_max_diff(&mat5z_vec(&f0, &c2_04_z), &c3_4), 0);

        let c0 = to_f64(&c0_z);
        let v1_0 = to_f64(&c1_0);
        let v3_4 = to_f64(&c3_4);
        let v3_8 = to_f64(&c3_8);
        let c2_04 = to_f64(&c2_04_z);
        let inv_sh0 = 1.0 / (2.0 * std::f64::consts::SQRT_2);

        let mut u0 = [0.0_f64; 5];
        let mut u4 = [0.0_f64; 5];
        let mut u8 = [0.0_f64; 5];
        for i in 0..5 {
            u0[i] = (v1_0[i] - 3.0 * c0[i]) * inv_sh0;
            u4[i] = (v3_4[i] - 3.0 * c0[i]) * inv_sh0;
            u8[i] = (v3_8[i] - 3.0 * c0[i]) * inv_sh0;
        }

        // Orthonormal tangent basis {e_0, e_1, e_2, e_3} of T_{c0} H^4 aligned with (u0, u4, u8),
        // so span(e_0, e_1) = span(u0, u4) is the exact (F_0, F_4) C_4 tangent plane!
        let b_dot = |u: &[f64; 5], v: &[f64; 5]| -> f64 {
            let mut acc = 0.0;
            for i in 0..5 {
                for j in 0..5 {
                    acc += u[i] * g_f[i][j] * v[j];
                }
            }
            acc
        };
        let seeds: [[f64; 5]; 8] = [
            u0,
            u4,
            u8,
            [1.0, 0.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 0.0, 1.0, 0.0],
            [0.0, 0.0, 0.0, 0.0, 1.0],
        ];
        let mut basis_vec: Vec<[f64; 5]> = Vec::with_capacity(4);
        for seed in &seeds {
            let mut cand = *seed;
            let p0 = b_dot(&cand, &c0);
            for i in 0..5 {
                cand[i] += p0 * c0[i];
            }
            for prev in &basis_vec {
                let dp = b_dot(&cand, prev);
                for i in 0..5 {
                    cand[i] -= dp * prev[i];
                }
            }
            let nsq = b_dot(&cand, &cand);
            if nsq > 1e-10 {
                let inv_n = 1.0 / nsq.sqrt();
                for i in 0..5 {
                    cand[i] *= inv_n;
                }
                basis_vec.push(cand);
                if basis_vec.len() == 4 {
                    break;
                }
            }
        }
        assert_eq!(basis_vec.len(), 4);
        let basis = [basis_vec[0], basis_vec[1], basis_vec[2], basis_vec[3]];

        Self {
            g_f,
            c0,
            c2_04,
            u0,
            u4,
            u8,
            basis,
        }
    }

    #[inline]
    fn b_form(&self, u: &[f64; 5], v: &[f64; 5]) -> f64 {
        let mut acc = 0.0;
        for i in 0..5 {
            for j in 0..5 {
                acc += u[i] * self.g_f[i][j] * v[j];
            }
        }
        acc
    }

    /// Exact H^4 Levi-Civita parallel transport from u to v along the unique geodesic segment.
    #[inline]
    fn lc_transport(&self, u: &[f64; 5], v: &[f64; 5], w: &[f64; 5]) -> [f64; 5] {
        let c = -self.b_form(u, v);
        let wu = self.b_form(w, u);
        let wv = self.b_form(w, v);
        let coeff = (wu + wv) / (1.0 + c);
        let mut out = [0.0_f64; 5];
        for i in 0..5 {
            out[i] = w[i] + coeff * (u[i] + v[i]) - 2.0 * wu * v[i];
        }
        out
    }

    /// Construct the exact N-subdivided H^4 geodesic equilateral rhombus (p00, p10, p11, p01) of
    /// side kappa = eta_0 / N along unit tangent directions (ua, ub) (with <ua, ub> = 1/2),
    /// recovering the exact {3,4,3,4} C_4 square at N = 1, and compute its exact SO(4) Levi-Civita
    /// holonomy R, rotation angle Theta_N, and unit skew generator J = (R - R^T)/(2 sin Theta_N).
    fn geodesic_rhombus_holonomy(
        &self,
        ua: &[f64; 5],
        ub: &[f64; 5],
        kappa: f64,
    ) -> ([f64; 5], [[f64; 4]; 4], f64, [[f64; 4]; 4]) {
        let ch = kappa.cosh();
        let sh = kappa.sinh();
        let p00 = self.c0;
        let mut p10 = [0.0_f64; 5];
        let mut p01 = [0.0_f64; 5];
        let mut sum = [0.0_f64; 5];
        for i in 0..5 {
            p10[i] = ch * p00[i] + sh * ua[i];
            p01[i] = ch * p00[i] + sh * ub[i];
            sum[i] = p10[i] + p01[i];
        }
        // Exact hyperbolic midpoint m of (p10, p01) and geodesic inversion p11 = -p00 - 2<p00,m> m.
        let m_norm = (-self.b_form(&sum, &sum)).sqrt();
        let mut m = [0.0_f64; 5];
        for i in 0..5 {
            m[i] = sum[i] / m_norm;
        }
        let pm = self.b_form(&p00, &m);
        let mut p11 = [0.0_f64; 5];
        for i in 0..5 {
            p11[i] = -p00[i] - 2.0 * pm * m[i];
        }

        let mut r_mat = [[0.0_f64; 4]; 4];
        for j in 0..4 {
            let w1 = self.lc_transport(&p00, &p10, &self.basis[j]);
            let w2 = self.lc_transport(&p10, &p11, &w1);
            let w3 = self.lc_transport(&p11, &p01, &w2);
            let w4 = self.lc_transport(&p01, &p00, &w3);
            for i in 0..4 {
                r_mat[i][j] = self.b_form(&self.basis[i], &w4);
            }
        }

        let tr = r_mat[0][0] + r_mat[1][1] + r_mat[2][2] + r_mat[3][3];
        let cos_th = (0.5 * (tr - 2.0)).clamp(-1.0, 1.0);
        let theta = cos_th.acos();
        let sin_th = theta.sin();
        let mut j_skew = [[0.0_f64; 4]; 4];
        if sin_th > 1e-15 {
            for i in 0..4 {
                for j in 0..4 {
                    j_skew[i][j] = (r_mat[i][j] - r_mat[j][i]) / (2.0 * sin_th);
                }
            }
        }
        (p11, r_mat, theta, j_skew)
    }
}

/// Exact SO(4) -> Spin(4) double-cover lift for a simple plane rotation R = exp(theta * J):
/// U = cos(theta/2) I_4 + sin(theta/2) * (1/2) sum_{a,b} J_{a,b} alpha_a alpha_b,
/// verified to satisfy U alpha_m U^dag = sum_n R_{n,m} alpha_n.
fn spin4_lift_from_so4(cl: &Clifford4, r_mat: &[[f64; 4]; 4], theta: f64, j_skew: &[[f64; 4]; 4]) -> (Mat4C, f64) {
    let mut gen = mat4_zero();
    for a in 0..4 {
        for b in 0..4 {
            let jab = j_skew[a][b];
            if jab.abs() > 1e-15 {
                let ab = mat4_mul(&cl.alpha[a], &cl.alpha[b]);
                gen = mat4_add(&gen, &mat4_scale(&ab, C64::new(0.5 * jab, 0.0)));
            }
        }
    }
    let u = mat4_add(
        &mat4_scale(&mat4_id(), C64::new((0.5 * theta).cos(), 0.0)),
        &mat4_scale(&gen, C64::new((0.5 * theta).sin(), 0.0)),
    );
    let u_dag = mat4_dag(&u);
    let mut cover_err = 0.0_f64;
    for m in 0..4 {
        let lhs = mat4_mul(&mat4_mul(&u, &cl.alpha[m]), &u_dag);
        let mut rhs = mat4_zero();
        for n in 0..4 {
            rhs = mat4_add(&rhs, &mat4_scale(&cl.alpha[n], C64::new(r_mat[n][m], 0.0)));
        }
        cover_err = cover_err.max(mat4_frob(&mat4_sub(&lhs, &rhs)));
    }
    (u, cover_err)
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

fn audit_horosphere_and_bulk(frame: &H4CoxeterFrame) -> HorosphereAudit {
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
    let mut horo_holonomy_angle_rad = 0.0_f64;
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
            let tr_hol: f64 = (0..5).map(|k| hol[k][k].to_f64()).sum();
            let hol_angle = ((tr_hol - 3.0) * 0.5).clamp(-1.0, 1.0).acos();
            horo_holonomy_angle_rad = horo_holonomy_angle_rad.max(hol_angle);
        }
    }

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

    let eta0 = (3.0 + 2.0 * std::f64::consts::SQRT_2).ln();
    let (_p11, _r_c4, bulk_c4_so4_angle_rad, _j) =
        frame.geodesic_rhombus_holonomy(&frame.u0, &frame.u4, eta0);

    HorosphereAudit {
        max_lorentz_err,
        max_cusp_fix_err,
        max_inv_err,
        max_comm_err,
        max_plaquette_holonomy_err,
        horo_holonomy_angle_rad,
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
    spin_cover_err: f64,
    plaquette_holonomy_angle_rad: f64,
    plaquette_angle_gauss_bonnet_err: f64,
    plaquette_angle_analytic_bound: f64,
    plaquette_trace_defect: f64,
    plaquette_trace_analytic_bound: f64,
    plaquette_frob_from_id: f64,
    spin_commutator_frob: f64,
    dirac_walk_unitary_err: f64,
    dirac_noncomm_frob: f64,
    dirac_eigenpair_err: f64,
    horosphere_flat_control_err: f64,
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

struct ReggeSweepSummary {
    rows: Vec<ReggeSubdivRow>,
    n1_c4_vertex_match_err: f64,
    slope_plaquette_angle: f64,
    slope_spin_commutator: f64,
    slope_c_eff_sq_defect: f64,
    n_required_unit_k_for_1e_15: usize,
    n_required_probe_for_1e_15: usize,
}

fn run_regge_subdivision_sweep(cl: &Clifford4, frame: &H4CoxeterFrame) -> ReggeSweepSummary {
    let eta0 = (3.0 + 2.0 * std::f64::consts::SQRT_2).ln();
    let sqrt3 = 3.0_f64.sqrt();
    let ns = [1_usize, 2, 4, 8, 16, 32];
    let id4 = mat4_id();

    // Probe momentum k = (k_p / sqrt(2), k_p / sqrt(2), 0, 0) STRICTLY INSIDE the curved (0, 1)
    // tangent plane span(e_0, e_1) = span(u0, u4) of the (F_0, F_4) C_4 plaquette.
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let k_slash_hat = mat4_add(
        &mat4_scale(&cl.alpha[0], C64::new(inv_sqrt2, 0.0)),
        &mat4_scale(&cl.alpha[1], C64::new(inv_sqrt2, 0.0)),
    );
    let h_flat = mat4_scale(&k_slash_hat, C64::new(K_PROBE_CURVED, 0.0));

    let mut n1_c4_vertex_match_err = 0.0_f64;
    let mut rows = Vec::with_capacity(ns.len());

    for &n_steps in &ns {
        let kappa_n = eta0 / (n_steps as f64);

        // 1. Direct H^4 geodesic rhombus subdivision of BOTH {3,4,3,4} C_4 plaquettes:
        //    Plane 1: (F_0, F_4) along (u0, u4), Plane 2: (F_4, F_8) along (u4, u8).
        let (p11_01, r01, th01, j01) =
            frame.geodesic_rhombus_holonomy(&frame.u0, &frame.u4, kappa_n);
        let (_p11_12, r12, th12, j12) =
            frame.geodesic_rhombus_holonomy(&frame.u4, &frame.u8, kappa_n);

        if n_steps == 1 {
            for i in 0..5 {
                n1_c4_vertex_match_err =
                    n1_c4_vertex_match_err.max((p11_01[i] - frame.c2_04[i]).abs());
            }
        }

        let th_gauss_bonnet = 4.0 * (PI / 3.0 - (sqrt3 / kappa_n.cosh()).atan());
        let plaquette_angle_gauss_bonnet_err = (th01 - th_gauss_bonnet).abs();

        // 2. Exact SO(4) -> Spin(4) double-cover lifts U_{01}(N), U_{12}(N) + non-Abelian commutator.
        let (u01, cov01) = spin4_lift_from_so4(cl, &r01, th01, &j01);
        let (u12, cov12) = spin4_lift_from_so4(cl, &r12, th12, &j12);
        let spin_cover_err = cov01.max(cov12);

        let plaquette_unitary_err = mat4_frob(&mat4_sub(&mat4_mul(&mat4_dag(&u01), &u01), &id4))
            .max(mat4_frob(&mat4_sub(&mat4_mul(&mat4_dag(&u12), &u12), &id4)));
        let tr_norm = (mat4_trace(&u01).re / 4.0).clamp(-1.0, 1.0);
        let plaquette_trace_defect = 1.0 - tr_norm;
        let plaquette_frob_from_id = mat4_frob(&mat4_sub(&u01, &id4));
        let comm_u = mat4_sub(&mat4_mul(&u01, &u12), &mat4_mul(&u12, &u01));
        let spin_commutator_frob = mat4_frob(&comm_u);

        // 3. Genuine unitary curved covariant Dirac walk probed INSIDE the curved (0, 1) plane:
        //    W_curv(k; N) = exp(-i (kappa_N/2) k . alpha) U_{01}(N) exp(-i (kappa_N/2) k . alpha).
        //    Because k lies inside the (0, 1) plane, U_{01}(N) does NOT commute with H_flat;
        //    the Hermitian sine generator H_sin = (i / (2 kappa_N)) (W_curv - W_curv^dag) rotates
        //    genuinely into the spin-curvature axis Sigma_{01} = -i alpha_0 alpha_1.
        let half_phase = 0.5 * kappa_n * K_PROBE_CURVED;
        let half_step = mat4_add(
            &mat4_scale(&id4, C64::new(half_phase.cos(), 0.0)),
            &mat4_scale(&k_slash_hat, C64::new(0.0, -half_phase.sin())),
        );
        let w_curv = mat4_mul(&mat4_mul(&half_step, &u01), &half_step);
        let dirac_walk_unitary_err =
            mat4_frob(&mat4_sub(&mat4_mul(&mat4_dag(&w_curv), &w_curv), &id4));

        let h_sin = mat4_scale(
            &mat4_sub(&w_curv, &mat4_dag(&w_curv)),
            C64::new(0.0, 0.5 / kappa_n),
        );
        let dirac_noncomm_frob = mat4_frob(&mat4_sub(
            &mat4_mul(&h_sin, &h_flat),
            &mat4_mul(&h_flat, &h_sin),
        ));
        let (evals, _evecs, dirac_eigenpair_err) = jacobi_hermitian_4x4(&h_sin);
        let cos_e = (mat4_trace(&w_curv).re / 4.0).clamp(-1.0, 1.0);
        let sin_e = (kappa_n * 0.5 * (evals[2].abs() + evals[3].abs())).clamp(0.0, 1.0);
        let e_curv = sin_e.atan2(cos_e) / kappa_n;
        let c_eff_sq = (e_curv * e_curv) / (K_PROBE_CURVED * K_PROBE_CURVED);
        let abs_c_eff_sq_minus_1 = (c_eff_sq - 1.0).abs();

        // Flat {4,3,4} horosphere control (U_{01} = I_4 => exact E = |k|, c_eff^2 = 1).
        let w_flat = mat4_mul(&half_step, &half_step);
        let h_sin_flat = mat4_scale(
            &mat4_sub(&w_flat, &mat4_dag(&w_flat)),
            C64::new(0.0, 0.5 / kappa_n),
        );
        let (evals_f, _, _) = jacobi_hermitian_4x4(&h_sin_flat);
        let cos_ef = (mat4_trace(&w_flat).re / 4.0).clamp(-1.0, 1.0);
        let sin_ef = (kappa_n * 0.5 * (evals_f[2].abs() + evals_f[3].abs())).clamp(0.0, 1.0);
        let e_flat = sin_ef.atan2(cos_ef) / kappa_n;
        let horosphere_flat_control_err =
            ((e_flat * e_flat) / (K_PROBE_CURVED * K_PROBE_CURVED) - 1.0).abs();

        // Tight zero-slack analytic bounds proved unconditionally in Lean Theorem 4:
        //   Theta(kappa_N) <= (sqrt(3)/2) eta_0^2 / N^2
        //   1 - cos(Theta/2) <= 3 eta_0^4 / (32 N^4)
        //   |c_eff(N)^2 - 1| <= 3 eta_0^2 / (16 k_p^2 N^2)
        let n_f = n_steps as f64;
        let plaquette_angle_analytic_bound = (0.5 * sqrt3 * eta0 * eta0) / (n_f * n_f);
        let plaquette_trace_analytic_bound =
            (3.0 * eta0.powi(4)) / (32.0 * n_f.powi(4));
        let c_eff_sq_analytic_bound =
            (3.0 * eta0 * eta0) / (16.0 * K_PROBE_CURVED * K_PROBE_CURVED * n_f * n_f);

        rows.push(ReggeSubdivRow {
            n_steps,
            kappa_n,
            plaquette_unitary_err,
            spin_cover_err,
            plaquette_holonomy_angle_rad: th01,
            plaquette_angle_gauss_bonnet_err,
            plaquette_angle_analytic_bound,
            plaquette_trace_defect,
            plaquette_trace_analytic_bound,
            plaquette_frob_from_id,
            spin_commutator_frob,
            dirac_walk_unitary_err,
            dirac_noncomm_frob,
            dirac_eigenpair_err,
            horosphere_flat_control_err,
            c_eff_sq,
            abs_c_eff_sq_minus_1,
            c_eff_sq_analytic_bound,
        });
    }

    // Asymptotic log-log slopes over N in {4, 8, 16, 32} (indices 2..6).
    let tail_n: Vec<f64> = rows[2..].iter().map(|r| r.n_steps as f64).collect();
    let tail_ang: Vec<f64> = rows[2..]
        .iter()
        .map(|r| r.plaquette_holonomy_angle_rad)
        .collect();
    let tail_comm: Vec<f64> = rows[2..].iter().map(|r| r.spin_commutator_frob).collect();
    let tail_ceff: Vec<f64> = rows[2..].iter().map(|r| r.abs_c_eff_sq_minus_1).collect();

    let slope_plaquette_angle = ols_log_log_slope(&tail_n, &tail_ang);
    let slope_spin_commutator = ols_log_log_slope(&tail_n, &tail_comm);
    let slope_c_eff_sq_defect = ols_log_log_slope(&tail_n, &tail_ceff);

    // Tight N required so Lichnerowicz dispersion shift 3 eta_0^2 / (16 k^2 N^2) < 1e-15:
    let n_required_unit_k_for_1e_15 =
        ((sqrt3 * eta0 / 4.0) / (1.0e-15_f64).sqrt()).ceil() as usize;
    let n_required_probe_for_1e_15 =
        ((sqrt3 * eta0 / (4.0 * K_PROBE_CURVED)) / (1.0e-15_f64).sqrt()).ceil() as usize;

    ReggeSweepSummary {
        rows,
        n1_c4_vertex_match_err,
        slope_plaquette_angle,
        slope_spin_commutator,
        slope_c_eff_sq_defect,
        n_required_unit_k_for_1e_15,
        n_required_probe_for_1e_15,
    }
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

    let crab_e_electron_gev = 1.0e5_f64;
    let crab_limit_abs_dc = 1.0e-15_f64;
    let crab_wf4_model_dc = (crab_e_electron_gev / e_planck_gev).powi(2);
    let crab_wf4_margin_factor = crab_limit_abs_dc / crab_wf4_model_dc;
    let crab_collins_lattice_dc = collins_lattice_dc.abs();
    let crab_collins_lattice_violation_factor = crab_collins_lattice_dc / crab_limit_abs_dc;
    let crab_collins_bare_beat_dc = (ALPHA_QED / PI) * 0.717_f64;
    let crab_collins_bare_beat_violation_factor = crab_collins_bare_beat_dc / crab_limit_abs_dc;

    let fermi_e_gev = 31.0_f64;
    let fermi_z = 0.903_f64;
    let fermi_kappa2_s = 6.69e17_f64;
    let fermi_limit_dt_s = 0.859_f64;
    let fermi_wf4_dt2_s = (fermi_e_gev / e_planck_gev).powi(2) * fermi_kappa2_s;
    let fermi_wf4_margin_factor = fermi_limit_dt_s / fermi_wf4_dt2_s;
    let fermi_collins_dt0_s = crab_collins_lattice_dc * 3.10e17_f64;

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

fn fmt_opt_f64(opt: Option<f64>) -> String {
    match opt {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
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
         {i}  \"pi0_max_abs\": {},\n\
         {i}  \"pi2_long_max_abs\": {},\n\
         {i}  \"pi_electric_sym_err\": {},\n\
         {i}  \"discrete_ward_axis_max_abs\": {},\n\
         {i}  \"discrete_ward_mixed_err\": {},\n\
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
        fmt_f64(r.pi0_max_abs),
        fmt_f64(r.pi2_long_max_abs),
        fmt_f64(r.pi_electric_sym_err),
        fmt_opt_f64(r.discrete_ward_axis_max_abs),
        fmt_opt_f64(r.discrete_ward_mixed_err),
        fmt_f64(r.z_psi_00),
        fmt_f64(r.z_psi_spatial_mean),
        fmt_opt_f64(r.z_psi_offdiag_max),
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
         {i}  \"spin_cover_err\": {},\n\
         {i}  \"plaquette_holonomy_angle_rad\": {},\n\
         {i}  \"plaquette_angle_gauss_bonnet_err\": {},\n\
         {i}  \"plaquette_angle_analytic_bound\": {},\n\
         {i}  \"plaquette_trace_defect\": {},\n\
         {i}  \"plaquette_trace_analytic_bound\": {},\n\
         {i}  \"plaquette_frob_from_id\": {},\n\
         {i}  \"spin_commutator_frob\": {},\n\
         {i}  \"dirac_walk_unitary_err\": {},\n\
         {i}  \"dirac_noncomm_frob\": {},\n\
         {i}  \"dirac_eigenpair_err\": {},\n\
         {i}  \"horosphere_flat_control_err\": {},\n\
         {i}  \"c_eff_sq\": {},\n\
         {i}  \"abs_c_eff_sq_minus_1\": {},\n\
         {i}  \"c_eff_sq_analytic_bound\": {}\n\
         {i}}}",
        r.n_steps,
        fmt_f64(r.kappa_n),
        fmt_f64(r.plaquette_unitary_err),
        fmt_f64(r.spin_cover_err),
        fmt_f64(r.plaquette_holonomy_angle_rad),
        fmt_f64(r.plaquette_angle_gauss_bonnet_err),
        fmt_f64(r.plaquette_angle_analytic_bound),
        fmt_f64(r.plaquette_trace_defect),
        fmt_f64(r.plaquette_trace_analytic_bound),
        fmt_f64(r.plaquette_frob_from_id),
        fmt_f64(r.spin_commutator_frob),
        fmt_f64(r.dirac_walk_unitary_err),
        fmt_f64(r.dirac_noncomm_frob),
        fmt_f64(r.dirac_eigenpair_err),
        fmt_f64(r.horosphere_flat_control_err),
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

    // Part 1: Conserved-Peierls 4D D_4* Brillouin-zone 1-loop quadrature.
    let iso_ls: Vec<usize> = if mode == "full" {
        vec![8, 12, 16, 24, 28]
    } else {
        vec![8, 12]
    };
    let mut wf4_iso_sweep = Vec::with_capacity(iso_ls.len());
    for &l in &iso_ls {
        let fold = l >= 12;
        let check_ward = l <= 16;
        wf4_iso_sweep.push(eval_d4_one_loop_quadrature(
            l,
            1.0,
            ALPHA_QED,
            false,
            fold,
            check_ward,
        ));
    }
    let wf4_even_d4_l8 = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, true, false, false);
    let wf4_hadamard_l8_err = check_wf4_hadamard_invariance(8);

    // Collins O_h-foliation sweep across L = 8 (unfolded), L = 12, L = 16, and L = 28 (full mode).
    let collins_ratios = [0.8_f64, 0.9, 1.1, 1.25];
    let mut collins_l8_sweep = Vec::with_capacity(collins_ratios.len());
    for &ratio in &collins_ratios {
        collins_l8_sweep.push(eval_d4_one_loop_quadrature(
            8,
            ratio,
            ALPHA_QED,
            false,
            false,
            true,
        ));
    }
    let collins_l12_sweep: Vec<OneLoopResult> = if mode == "full" {
        collins_ratios
            .iter()
            .map(|&ratio| eval_d4_one_loop_quadrature(12, ratio, ALPHA_QED, false, true, true))
            .collect()
    } else {
        Vec::new()
    };
    let collins_l16_sweep: Vec<OneLoopResult> = if mode == "full" {
        collins_ratios
            .iter()
            .map(|&ratio| {
                eval_d4_one_loop_quadrature(16, ratio, ALPHA_QED, false, true, ratio == 1.25)
            })
            .collect()
    } else {
        Vec::new()
    };
    let collins_l28_ref = if mode == "full" {
        Some(eval_d4_one_loop_quadrature(
            28, 1.25, ALPHA_QED, false, true, false,
        ))
    } else {
        None
    };

    // Exact linear scaling check in alpha at L = 8, a_t = 1.25.
    let collins_l8_double_alpha =
        eval_d4_one_loop_quadrature(8, 1.25, 2.0 * ALPHA_QED, false, false, false);
    let collins_l8_ref = collins_l8_sweep.last().expect("nonempty collins sweep");
    let alpha_linearity_ratio =
        collins_l8_double_alpha.delta_c_1loop / collins_l8_ref.delta_c_1loop;
    let alpha_linearity_err = (alpha_linearity_ratio - 2.0).abs();

    // Part 2: Exact Z[sqrt(2)] horosphere flatness + N-step H^4 geodesic subdivision & curved Dirac walk.
    let frame = H4CoxeterFrame::build();
    let horo_audit = audit_horosphere_and_bulk(&frame);
    let clifford = build_clifford4();
    let regge = run_regge_subdivision_sweep(&clifford, &frame);

    // Part 3: Astrophysical bounds table using converged gauge-invariant Collins O_h value.
    let collins_primary_dc = if let Some(ref r28) = collins_l28_ref {
        r28.delta_c_1loop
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
    let collins_l16_json = collins_l16_sweep
        .iter()
        .map(|r| format_one_loop_json(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");
    let collins_l28_json = match collins_l28_ref {
        Some(ref r) => format_one_loop_json(r, "    "),
        None => "null".to_string(),
    };
    let regge_json = regge
        .rows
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
         \x20   \"collins_oh_l12_sweep\": [\n      {}\n    ],\n\
         \x20   \"collins_oh_l16_sweep\": [\n      {}\n    ],\n\
         \x20   \"collins_oh_l28_ref\": {}\n\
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
         \x20   \"k_probe_curved\": {},\n\
         \x20   \"n1_c4_vertex_match_err\": {},\n\
         \x20   \"slope_plaquette_angle_vs_n\": {},\n\
         \x20   \"slope_spin_commutator_vs_n\": {},\n\
         \x20   \"slope_c_eff_sq_defect_vs_n\": {},\n\
         \x20   \"n_required_for_1e_15\": {},\n\
         \x20   \"n_required_probe_for_1e_15\": {},\n\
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
        collins_l16_json,
        collins_l28_json,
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
        fmt_f64(K_PROBE_CURVED),
        fmt_f64(regge.n1_c4_vertex_match_err),
        fmt_f64(regge.slope_plaquette_angle),
        fmt_f64(regge.slope_spin_commutator),
        fmt_f64(regge.slope_c_eff_sq_defect),
        regge.n_required_unit_k_for_1e_15,
        regge.n_required_probe_for_1e_15,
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
        fmt_f64(regge.rows[0].abs_c_eff_sq_minus_1),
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

    let last_wf4 = wf4_iso_sweep.last().unwrap();
    eprintln!(
        "[loop-lorentz-curvature-rust] mode={} runtime={:.1} ms | W(F4) |dc|={:.2e} Pi(0)={:.2e} Pi2_long={:.2e} | Collins(1.25) |dc|={:.3e} ({:.2e}x Crab) | horo_comm={} | H^4 slopes=(ang={:.3}, comm={:.3}, dirac={:.3})",
        mode,
        runtime_ms,
        last_wf4.abs_delta_c_1loop,
        last_wf4.pi0_max_abs,
        last_wf4.pi2_long_max_abs,
        astro.crab_collins_lattice_dc,
        astro.crab_collins_lattice_violation_factor,
        horo_audit.max_comm_err,
        regge.slope_plaquette_angle,
        regge.slope_spin_commutator,
        regge.slope_c_eff_sq_defect,
    );
}

// =================================================================================================
// 5. SIX DETERMINISTIC UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_wf4_one_loop_exact_isotropy_ward_and_hadamard() {
        let r8 = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, false, false, true);
        assert!(r8.tree_level_speed_mismatch < 1e-14);
        assert!(r8.z_psi_offdiag_max.unwrap() < 1e-14);
        assert!(r8.z_psi_time_space_split.abs() < 1e-14);
        assert!(r8.z_gamma_time_space_split.abs() < 1e-14);
        assert!(r8.abs_delta_c_1loop < 1e-14);
        // Exact discrete finite-torus Ward identities hold at L = 8 to machine precision!
        assert!(r8.discrete_ward_axis_max_abs.unwrap() < 1e-15);
        assert!(r8.discrete_ward_mixed_err.unwrap() < 1e-15);

        // Verify 16x sign folding equals full unfolded L = 8 sum to < 1e-15, and marks skipped fields None.
        let r8_fold = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, false, true, false);
        assert!(r8_fold.z_psi_offdiag_max.is_none());
        assert!(r8_fold.discrete_ward_axis_max_abs.is_none());
        assert!(r8_fold.discrete_ward_mixed_err.is_none());
        assert!((r8.z_psi_00 - r8_fold.z_psi_00).abs() < 1e-15);
        assert!((r8.z_gamma_0 - r8_fold.z_gamma_0).abs() < 1e-15);
        assert!((r8.pi0_max_abs - r8_fold.pi0_max_abs).abs() < 1e-15);

        // Continuum q -> 0 Ward identities at L = 28: |Pi(0)| < 1e-15, |Pi2_long| < 1e-13.
        let r28 = eval_d4_one_loop_quadrature(28, 1.0, ALPHA_QED, false, true, false);
        assert!(r28.z_psi_offdiag_max.is_none());
        assert!(r28.discrete_ward_axis_max_abs.is_none());
        assert!(r28.discrete_ward_mixed_err.is_none());
        assert!(r28.pi0_max_abs < 1e-15);
        assert!(r28.pi2_long_max_abs < 1e-13);
        assert!(r28.pi_electric_sym_err < 1e-13);
        assert!(r28.abs_delta_c_1loop < 1e-14);

        let r8_even = eval_d4_one_loop_quadrature(8, 1.0, ALPHA_QED, true, false, false);
        assert!(r8_even.z_psi_offdiag_max.unwrap() < 1e-14);
        assert!(r8_even.discrete_ward_axis_max_abs.is_none());
        assert!(r8_even.discrete_ward_mixed_err.is_none());
        assert!(r8_even.abs_delta_c_1loop < 1e-14);
        assert!(check_wf4_hadamard_invariance(8) < 1e-14);
    }

    #[test]
    fn test_collins_oh_foliation_breaks_lorentz_with_exact_ward() {
        for &ratio in &[0.8_f64, 0.9, 1.1, 1.25] {
            let r = eval_d4_one_loop_quadrature(8, ratio, ALPHA_QED, false, false, true);
            assert!(r.tree_level_speed_mismatch < 1e-14);
            assert!(r.discrete_ward_axis_max_abs.unwrap() < 1e-15);
            assert!(r.discrete_ward_mixed_err.unwrap() < 1e-15);
            assert!(r.z_psi_offdiag_max.unwrap() < 1e-14);
            assert!(r.z_psi_spatial_aniso < 1e-14);
            assert!(r.z_gamma_spatial_aniso < 1e-14);
            assert!(r.abs_delta_c_1loop > 1e-4);
            assert!(r.crab_violation_ratio > 1e11);
            // Verify exact Dirac (no 1/2) vs photon (1/2) formula:
            let expect_dc = r.z_psi_time_space_split - 0.5 * r.z_gamma_time_space_split;
            assert!((r.delta_c_1loop - expect_dc).abs() < 1e-16);
        }
        // Verify 16x folding equals unfolded L = 8 at a_t = 1.25 and exact alpha linearity.
        let r1 = eval_d4_one_loop_quadrature(8, 1.25, ALPHA_QED, false, false, false);
        let r1_fold = eval_d4_one_loop_quadrature(8, 1.25, ALPHA_QED, false, true, false);
        assert!(r1.discrete_ward_axis_max_abs.is_none());
        assert!(r1_fold.z_psi_offdiag_max.is_none());
        assert!((r1.delta_c_1loop - r1_fold.delta_c_1loop).abs() < 1e-15);
        let r2 = eval_d4_one_loop_quadrature(8, 1.25, 2.0 * ALPHA_QED, false, false, false);
        assert!(((r2.delta_c_1loop / r1.delta_c_1loop) - 2.0).abs() < 1e-14);

        // Verify continuum Ward identities hold even under broken O_h foliation (a_t = 1.25, L = 28).
        let r28 = eval_d4_one_loop_quadrature(28, 1.25, ALPHA_QED, false, true, false);
        assert!(r28.z_psi_offdiag_max.is_none());
        assert!(r28.discrete_ward_axis_max_abs.is_none());
        assert!(r28.discrete_ward_mixed_err.is_none());
        assert!(r28.pi0_max_abs < 1e-15);
        assert!(r28.pi2_long_max_abs < 1e-13);
        assert!(r28.pi_electric_sym_err < 1e-13);
        assert!(r28.abs_delta_c_1loop > 1e-3);
    }

    #[test]
    fn test_exact_zsqrt2_horosphere_flatness_vs_bulk() {
        let frame = H4CoxeterFrame::build();
        let audit = audit_horosphere_and_bulk(&frame);
        assert_eq!(audit.max_lorentz_err, 0);
        assert_eq!(audit.max_cusp_fix_err, 0);
        assert_eq!(audit.max_inv_err, 0);
        assert_eq!(audit.max_comm_err, 0);
        assert_eq!(audit.max_plaquette_holonomy_err, 0);
        assert!(audit.horo_holonomy_angle_rad < 1e-15);
        assert_eq!(audit.horo_step_cosh_vals, [3, 3, 3]);
        assert_eq!(audit.horo_orbit_125_max_err, 0);
        assert_eq!(audit.coxeter_horo_max_lorentz_err, 0);
        assert_eq!(audit.coxeter_horo_max_cusp_fix_err, 0);
        assert_eq!(audit.coxeter_horo_max_comm_err, 0);
        assert_eq!(audit.bulk_lorentz_err, 0);
        assert_eq!(audit.bulk_cosh_eta0, 3);
        assert_eq!(audit.bulk_comm_entry_12, 8);
        assert!(audit.bulk_plaquette_frob_from_id > 10.0);
        assert!((audit.bulk_c4_so4_angle_rad - 2.0 * PI / 3.0).abs() < 1e-13);
    }

    #[test]
    fn test_h4_geodesic_subdivision_and_covariant_dirac_convergence() {
        let cl = build_clifford4();
        let frame = H4CoxeterFrame::build();
        let regge = run_regge_subdivision_sweep(&cl, &frame);
        assert_eq!(regge.rows.len(), 6);
        assert!(regge.n1_c4_vertex_match_err < 1e-13);
        assert!((regge.rows[0].plaquette_holonomy_angle_rad - 2.0 * PI / 3.0).abs() < 1e-13);
        assert!(regge.rows[0].abs_c_eff_sq_minus_1 > 1.0);
        for row in &regge.rows {
            assert!(row.plaquette_unitary_err < 1e-13);
            assert!(row.spin_cover_err < 1e-13);
            assert!(row.plaquette_angle_gauss_bonnet_err < 1e-12);
            assert!(row.plaquette_holonomy_angle_rad <= row.plaquette_angle_analytic_bound + 1e-15);
            assert!(row.plaquette_trace_defect <= row.plaquette_trace_analytic_bound + 1e-15);
            assert!(row.spin_commutator_frob > 0.0);
            assert!(row.dirac_walk_unitary_err < 1e-13);
            assert!(row.dirac_noncomm_frob > 0.01);
            assert!(row.dirac_eigenpair_err < 1e-13);
            assert!(row.horosphere_flat_control_err < 1e-14);
            assert!(row.abs_c_eff_sq_minus_1 <= row.c_eff_sq_analytic_bound + 1e-12);
        }
        // Tightness check at N = 32: ratio defect/bound > 0.998 (zero artificial 2x slack!)
        let last = regge.rows.last().unwrap();
        assert!(last.abs_c_eff_sq_minus_1 / last.c_eff_sq_analytic_bound > 0.998);
        assert!((regge.slope_plaquette_angle + 2.0).abs() < 0.05);
        assert!((regge.slope_spin_commutator + 4.0).abs() < 0.05);
        assert!((regge.slope_c_eff_sq_defect + 2.0).abs() < 0.05);
        assert!(regge.n_required_unit_k_for_1e_15 < 25_000_000);
        assert!(regge.n_required_probe_for_1e_15 < 50_000_000);
    }

    #[test]
    fn test_astrophysical_bounds_separation() {
        let r = eval_d4_one_loop_quadrature(8, 1.25, ALPHA_QED, false, false, false);
        let astro = compute_astro_bounds(r.delta_c_1loop);
        assert!(astro.crab_wf4_model_dc < 1e-27);
        assert!(astro.crab_wf4_margin_factor > 1e13);
        assert!(astro.crab_collins_lattice_violation_factor > 1e12);
        assert!(astro.crab_collins_bare_beat_violation_factor > 1e12);
        assert!(astro.fermi_wf4_dt2_s < 1e-17);
        assert!(astro.fermi_wf4_dt2_s < astro.fermi_limit_dt_s);
        assert!(astro.lhaaso_wf4_eqg2_ratio > 2.0e8);
        assert!(astro.lhaaso_wf4_dt4_aniso_s < 1e-42);
    }
}
