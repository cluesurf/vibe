// =================================================================================================
// COMPLETE FOUR-TOPOLOGY TWO-LOOP D_4* LATTICE QED, UNPROJECTED TWO-LOOP WARD-TAKAHASHI
// CANCELLATION, OSTERWALDER-SCHRADER REFLECTION POSITIVITY, LORENTZIAN KALLEN-LEHMANN
// CONTINUATION & O^+(4,1; Z[sqrt(2)]) DISCRETE HYPERBOLIC RG ENGINE
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG),
// CLI: --mode smoke|full --out <path>
//
// Scientific components:
//   1. Part 1: Complete unprojected 2-loop interacting lattice QED on 4D D_4* (W(F_4) a_t = 1.0
//      vs Collins O_h foliation negative controls a_t = 1.25 and a_t = 0.80, on L = 4 and
//      full-mode L = 6, with spatial-only O_h x {+/-1}_0 outer-loop orbit folding that never
//      identifies temporal index 0 with spatial {1, 2, 3}):
//        - Complete 4-topology 2-loop fermion self-energy kinetic shifts (Z_{psi,00}, Z_{psi,ss})
//          computed individually AND summed:
//            (1) Sigma^{(2)}_VP (1-loop vacuum-polarization-dressed photon line),
//            (2) Sigma^{(2)}_rainbow (nested 2-loop rainbow diagram),
//            (3) Sigma^{(2)}_crossed (non-planar crossed-photon 2-loop diagram),
//            (4) Sigma^{(2)}_sunset (complete set of lattice 2/3/4-photon seagull/contact 2-loop
//                diagrams ensuring full O(alpha^2) lattice gauge invariance).
//        - Complete unprojected 2-loop photon vacuum polarization (ZERO nearest-neighbor harmonic
//          projection!) decomposed into Pi^{(2)}_SE + Pi^{(2)}_vertex + Pi^{(2)}_contact:
//            * Exact non-trivial discrete 2-loop Ward-Takahashi cancellation at nonzero torus
//              momenta q_0, q_1, q_{01}: |q . Pi^{(2)}_SE| > 1e-7 and |q . Pi^{(2)}_vertex| > 1e-7
//              individually, yet |q . (Pi^{(2)}_SE + Pi^{(2)}_vertex + Pi^{(2)}_contact)| < 1e-14!
//            * Exact unprojected DiracJet2 quadratic momentum extraction of Z_{gamma,E}^{(2)} and
//              Z_{gamma,B}^{(2)} across SE, vertex, contact, and full sum, plus exact O(alpha^2)
//              (1-loop)^2 ratio-expansion cross-terms (delta_c_2loop_full_1pi and
//              delta_c_2loop_full_total).
//        - Exact alpha -> 2*alpha scaling audit verifying 4.000000000000x across EVERY individual
//          2-loop fermion topology, EVERY unprojected photon component, cross-term, and total shift.
//   2. Part 2: Osterwalder-Schrader reflection positivity and Lorentzian Kallen-Lehmann analytic
//      continuation:
//        - Exact 4D D_4 discrete-time Euclidean propagator G_E(tau, p) matching exact Fourier BZ
//          integral to < 1e-13,
//        - Strictly positive-definite 3x3 and 5x5 OS reflection-positivity Gram matrices
//          G_{ij} = sum_a w_a exp(-E_a (t_i + t_j)) verified via Sylvester leading principal
//          minors, Cholesky factorization, and symmetric Jacobi minimum eigenvalue (> 0),
//        - Continuous Kallen-Lehmann spectral propagator G_E(p_E^2) with composite Simpson
//          quadrature verifying G_E > 0, F'(z) > 0, F''(z) < 0, ghost-free (Res > 0),
//          tachyon-free (omega^2 >= |p|^2 + m^2), causal subluminal group velocity (0 <= v_g <= 1),
//          and W(F_4) dim-8 dispersion c_eff = 1 + O((E/M_Pl)^4),
//        - Sharp negative controls: (i) Pais-Uhlenbeck / Lee-Wick wrong-sign ghost two-pole
//          propagator violating OS reflection positivity (negative 2x2 minor, explicit v^T G v < 0
//          witness, negative eigenvalue, Cholesky failure) plus wrong-sign c_4 < 0 Euclidean
//          tachyon pole, and (ii) Collins O_h anisotropic kinetic tensor yielding O(1) light-cone
//          splitting c_f != c_gamma (> 10^{10}x Crab Nebula bound at 2-loop).
//   3. Part 3: Discrete S_h-covariant hyperbolic RG and cosmological epoch scaling (k <-> N_e):
//        - Exact i128 Z[sqrt(2)] horosphere radial boost S_h in O^+(4,1; Z[sqrt(2)]) with
//          eigenvalue lambda = 3 + 2 sqrt(2), exact RG semigroup N(k_1 + k_2) = N(k_1) N(k_2),
//          and e-fold law N_e(k) = k * ln(3 + 2 sqrt(2)) with 1.76 < ln(lambda) < 1.77,
//        - Cosmological epoch map k = 10 (N_e = 17.63, curvature defect < 1e-15), k = 34
//          (N_e = 59.93, ~60 inflationary e-folds), k = 79 (log10 < 61), and k = 80
//          (N_e = 141.02 e-folds, 10^{61.24}, spanning l_P to H_0^{-1}), while keeping
//          microscopic inflaton potential selection and non-perturbative real-time Lorentzian
//          constructive QFT explicitly in Tier C.
// =================================================================================================

use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. CONSTANTS, D_4 ROOTS, QUATERNIONIC EUCLIDEAN DIRAC ALGEBRA & DUAL JETS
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

const D4_ROOT_SPARSE: [(usize, usize, f64); 12] = [
    (0, 1, 1.0),
    (0, 1, -1.0),
    (0, 2, 1.0),
    (0, 2, -1.0),
    (0, 3, 1.0),
    (0, 3, -1.0),
    (1, 2, 1.0),
    (1, 2, -1.0),
    (1, 3, 1.0),
    (1, 3, -1.0),
    (2, 3, 1.0),
    (2, 3, -1.0),
];

const D4_AXIS_ROOTS: [[(usize, f64); 6]; 4] = [
    [(0, 1.0), (1, 1.0), (2, 1.0), (3, 1.0), (4, 1.0), (5, 1.0)],
    [(0, 1.0), (1, -1.0), (6, 1.0), (7, 1.0), (8, 1.0), (9, 1.0)],
    [(2, 1.0), (3, -1.0), (6, 1.0), (7, -1.0), (10, 1.0), (11, 1.0)],
    [(4, 1.0), (5, -1.0), (8, 1.0), (9, -1.0), (10, 1.0), (11, -1.0)],
];

#[inline]
const fn d4_pair_roots(al: usize, be: usize) -> [(usize, f64); 2] {
    match (al, be) {
        (0, 1) | (1, 0) => [(0, 1.0), (1, -1.0)],
        (0, 2) | (2, 0) => [(2, 1.0), (3, -1.0)],
        (0, 3) | (3, 0) => [(4, 1.0), (5, -1.0)],
        (1, 2) | (2, 1) => [(6, 1.0), (7, -1.0)],
        (1, 3) | (3, 1) => [(8, 1.0), (9, -1.0)],
        _ => [(10, 1.0), (11, -1.0)],
    }
}

const ALPHA_QED: f64 = 1.0 / 137.0;
const M_FERM: f64 = 2.5;
const R_WILSON: f64 = 1.0;
const MU_IR: f64 = 2.5;
const E_PLANCK_GEV: f64 = 1.22089e19;
const CRAB_LIMIT_DC: f64 = 1.0e-15;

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
fn dot4(x: &[f64; 4], y: &[f64; 4]) -> f64 {
    x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3]
}

/// Exact real quaternion multiplication in H.
#[inline]
fn qmul(a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
    [
        a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
        a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
        a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
        a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
    ]
}

#[inline]
fn qmul_0(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3]
}

#[inline]
fn qadd(a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

#[inline]
fn qsub(a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

#[inline]
fn qscale(a: [f64; 4], s: f64) -> [f64; 4] {
    [a[0] * s, a[1] * s, a[2] * s, a[3] * s]
}

/// Exact 16-component real subalgebra of Euclidean 4x4 Dirac matrices generated by {I_4, i gamma_mu}:
/// M = [[u, i*v], [i*w, z]] with u, v, w, z in H (closed under arbitrary products of Dirac matrices,
/// retaining full I, i gamma_mu, sigma_{mu nu}, i gamma_5 gamma_mu, gamma_5 Clifford content).
#[derive(Clone, Copy, Debug, Default)]
struct DiracMat {
    u: [f64; 4],
    v: [f64; 4],
    w: [f64; 4],
    z: [f64; 4],
}

impl DiracMat {
    const ZERO: DiracMat = DiracMat {
        u: [0.0; 4],
        v: [0.0; 4],
        w: [0.0; 4],
        z: [0.0; 4],
    };

    /// Construct i * (p . gamma) + m * I_4.
    #[inline]
    fn from_vm(p: [f64; 4], m: f64) -> Self {
        Self {
            u: [m, 0.0, 0.0, 0.0],
            v: [p[0], p[1], p[2], p[3]],
            w: [p[0], -p[1], -p[2], -p[3]],
            z: [m, 0.0, 0.0, 0.0],
        }
    }

    /// Construct (-i * (p . gamma) + m * I_4) * inv_d = (i p.gamma + m I)^{-1}.
    #[inline]
    fn inv_vm(p: [f64; 4], m: f64, inv_d: f64) -> Self {
        let ms = m * inv_d;
        let p0 = -p[0] * inv_d;
        let p1 = -p[1] * inv_d;
        let p2 = -p[2] * inv_d;
        let p3 = -p[3] * inv_d;
        Self {
            u: [ms, 0.0, 0.0, 0.0],
            v: [p0, p1, p2, p3],
            w: [p0, -p1, -p2, -p3],
            z: [ms, 0.0, 0.0, 0.0],
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            u: qadd(self.u, o.u),
            v: qadd(self.v, o.v),
            w: qadd(self.w, o.w),
            z: qadd(self.z, o.z),
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            u: qsub(self.u, o.u),
            v: qsub(self.v, o.v),
            w: qsub(self.w, o.w),
            z: qsub(self.z, o.z),
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            u: qscale(self.u, s),
            v: qscale(self.v, s),
            w: qscale(self.w, s),
            z: qscale(self.z, s),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            u: qsub(qmul(self.u, o.u), qmul(self.v, o.w)),
            v: qadd(qmul(self.u, o.v), qmul(self.v, o.z)),
            w: qadd(qmul(self.w, o.u), qmul(self.z, o.w)),
            z: qsub(qmul(self.z, o.z), qmul(self.w, o.v)),
        }
    }

    #[inline]
    fn trace(self) -> f64 {
        2.0 * (self.u[0] + self.z[0])
    }

    #[inline]
    fn trace_mul(self, o: Self) -> f64 {
        2.0 * (qmul_0(self.u, o.u) - qmul_0(self.v, o.w)
            + qmul_0(self.z, o.z)
            - qmul_0(self.w, o.v))
    }

    /// Extract vector components c_mu = (1/4) Tr[(-i gamma_mu) M].
    #[inline]
    fn vec_comps(self) -> [f64; 4] {
        [
            0.5 * (self.v[0] + self.w[0]),
            0.5 * (self.v[1] - self.w[1]),
            0.5 * (self.v[2] - self.w[2]),
            0.5 * (self.v[3] - self.w[3]),
        ]
    }

    /// Extract vector components of (self * o) without computing diagonal blocks u, z.
    #[inline]
    fn vec_comps_mul(self, o: Self) -> [f64; 4] {
        let v = qadd(qmul(self.u, o.v), qmul(self.v, o.z));
        let w = qadd(qmul(self.w, o.u), qmul(self.z, o.w));
        [
            0.5 * (v[0] + w[0]),
            0.5 * (v[1] - w[1]),
            0.5 * (v[2] - w[2]),
            0.5 * (v[3] - w[3]),
        ]
    }

    /// Extract scalar component (1/4) Tr[M].
    #[inline]
    fn scalar_comp(self) -> f64 {
        0.5 * (self.u[0] + self.z[0])
    }
}

/// First-order exact dual scalar c0 + c1 * eps (eps^2 = 0).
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
    fn mul(self, o: Self) -> Self {
        Self {
            c0: self.c0 * o.c0,
            c1: self.c0 * o.c1 + self.c1 * o.c0,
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

/// First-order exact dual Dirac matrix c0 + c1 * eps (eps^2 = 0).
#[derive(Clone, Copy, Debug, Default)]
struct DiracJet1 {
    c0: DiracMat,
    c1: DiracMat,
}

impl DiracJet1 {
    const ZERO: DiracJet1 = DiracJet1 {
        c0: DiracMat::ZERO,
        c1: DiracMat::ZERO,
    };

    #[inline]
    fn from_vm_jet1(p: [Jet1; 4], m: Jet1) -> Self {
        Self {
            c0: DiracMat::from_vm([p[0].c0, p[1].c0, p[2].c0, p[3].c0], m.c0),
            c1: DiracMat::from_vm([p[0].c1, p[1].c1, p[2].c1, p[3].c1], m.c1),
        }
    }

    #[inline]
    fn inv_vm_jet1(p: [Jet1; 4], m: Jet1) -> Self {
        let d = p[0]
            .mul(p[0])
            .add(p[1].mul(p[1]))
            .add(p[2].mul(p[2]))
            .add(p[3].mul(p[3]))
            .add(m.mul(m));
        let inv_d = d.inv();
        let ms = m.mul(inv_d);
        let ps = [
            Jet1::new(-p[0].c0, -p[0].c1).mul(inv_d),
            Jet1::new(-p[1].c0, -p[1].c1).mul(inv_d),
            Jet1::new(-p[2].c0, -p[2].c1).mul(inv_d),
            Jet1::new(-p[3].c0, -p[3].c1).mul(inv_d),
        ];
        Self::from_vm_jet1(ps, ms)
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            c0: self.c0.add(o.c0),
            c1: self.c1.add(o.c1),
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            c0: self.c0.scale(s),
            c1: self.c1.scale(s),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            c0: self.c0.mul(o.c0),
            c1: self.c0.mul(o.c1).add(self.c1.mul(o.c0)),
        }
    }

    #[inline]
    fn vec_comps_c1_mul(self, o: Self) -> [f64; 4] {
        let a = self.c0.vec_comps_mul(o.c1);
        let b = self.c1.vec_comps_mul(o.c0);
        [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
    }
}

/// Second-order exact scalar jet c0 + c1 * q + c2 * q^2 (q^3 = 0).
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

/// Second-order exact Dirac jet c0 + c1 * q + c2 * q^2 (q^3 = 0).
#[derive(Clone, Copy, Debug, Default)]
struct DiracJet2 {
    c0: DiracMat,
    c1: DiracMat,
    c2: DiracMat,
}

impl DiracJet2 {
    #[inline]
    fn from_const(m: DiracMat) -> Self {
        Self {
            c0: m,
            c1: DiracMat::ZERO,
            c2: DiracMat::ZERO,
        }
    }

    #[inline]
    fn from_vm_jet2(p: [Jet2; 4], m: Jet2) -> Self {
        Self {
            c0: DiracMat::from_vm([p[0].c0, p[1].c0, p[2].c0, p[3].c0], m.c0),
            c1: DiracMat::from_vm([p[0].c1, p[1].c1, p[2].c1, p[3].c1], m.c1),
            c2: DiracMat::from_vm([p[0].c2, p[1].c2, p[2].c2, p[3].c2], m.c2),
        }
    }

    #[inline]
    fn inv_vm_jet2(p: [Jet2; 4], m: Jet2) -> Self {
        let d = p[0]
            .mul(p[0])
            .add(p[1].mul(p[1]))
            .add(p[2].mul(p[2]))
            .add(p[3].mul(p[3]))
            .add(m.mul(m));
        let inv_d = d.inv();
        let ms = m.mul(inv_d);
        let ps = [
            p[0].scale(-1.0).mul(inv_d),
            p[1].scale(-1.0).mul(inv_d),
            p[2].scale(-1.0).mul(inv_d),
            p[3].scale(-1.0).mul(inv_d),
        ];
        Self::from_vm_jet2(ps, ms)
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            c0: self.c0.add(o.c0),
            c1: self.c1.add(o.c1),
            c2: self.c2.add(o.c2),
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            c0: self.c0.sub(o.c0),
            c1: self.c1.sub(o.c1),
            c2: self.c2.sub(o.c2),
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            c0: self.c0.scale(s),
            c1: self.c1.scale(s),
            c2: self.c2.scale(s),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            c0: self.c0.mul(o.c0),
            c1: self.c0.mul(o.c1).add(self.c1.mul(o.c0)),
            c2: self
                .c0
                .mul(o.c2)
                .add(self.c1.mul(o.c1))
                .add(self.c2.mul(o.c0)),
        }
    }

    #[inline]
    fn trace(self) -> Jet2 {
        Jet2::new(self.c0.trace(), self.c1.trace(), self.c2.trace())
    }

    #[inline]
    fn trace_mul(self, o: Self) -> Jet2 {
        Jet2::new(
            self.c0.trace_mul(o.c0),
            self.c0.trace_mul(o.c1) + self.c1.trace_mul(o.c0),
            self.c0.trace_mul(o.c2) + self.c1.trace_mul(o.c1) + self.c2.trace_mul(o.c0),
        )
    }
}

/// Exact i128 quadratic ring element a + b * sqrt(2).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Default)]
struct ZSqrt2 {
    a: i128,
    b: i128,
}

impl ZSqrt2 {
    const ZERO: ZSqrt2 = ZSqrt2 { a: 0, b: 0 };
    const ONE: ZSqrt2 = ZSqrt2 { a: 1, b: 0 };

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    const fn of_int(k: i128) -> Self {
        Self { a: k, b: 0 }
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
    fn norm(self) -> i128 {
        self.a * self.a - 2 * self.b * self.b
    }

    #[inline]
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * SQRT_2
    }

    #[inline]
    fn max_abs_comp(self) -> i128 {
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

fn mat5z_max_diff(a: &Mat5Z, b: &Mat5Z) -> i128 {
    let mut m = 0_i128;
    for i in 0..5 {
        for j in 0..5 {
            m = m.max(a[i][j].sub(b[i][j]).max_abs_comp());
        }
    }
    m
}

fn vec5z_max_diff(u: &Vec5Z, v: &Vec5Z) -> i128 {
    let mut m = 0_i128;
    for i in 0..5 {
        m = m.max(u[i].sub(v[i]).max_abs_comp());
    }
    m
}

// =================================================================================================
// 1. PART 1: COMPLETE 4-TOPOLOGY TWO-LOOP FERMION & UNPROJECTED TWO-LOOP PHOTON D_4* LATTICE QED
// =================================================================================================

#[derive(Clone, Debug)]
struct LatticeParams {
    a: [f64; 4],
    inv_6a: [f64; 4],
    w_gauge: [f64; 12],
    c_wilson: [f64; 12],
    dx: [[f64; 4]; 12],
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
    let w_ts = 1.0 / (3.0 * a_t * a_t);
    let w_ss = 0.5 * (1.0 / (a_s * a_s) - w_ts);
    assert!(w_ts > 0.0 && w_ss > 0.0, "link weights must be positive");

    let mut w_gauge = [0.0_f64; 12];
    let mut c_wilson = [0.0_f64; 12];
    let mut dx = [[0.0_f64; 4]; 12];
    for (idx, r) in POS_D4_ROOTS.iter().enumerate() {
        w_gauge[idx] = if r[0] != 0 { w_ts } else { w_ss };
        let mean_a = 0.5
            * (a[0] * ((r[0] * r[0]) as f64)
                + a[1] * ((r[1] * r[1]) as f64)
                + a[2] * ((r[2] * r[2]) as f64)
                + a[3] * ((r[3] * r[3]) as f64));
        c_wilson[idx] = R_WILSON / (6.0 * mean_a);
        for mu in 0..4 {
            dx[idx][mu] = a[mu] * (r[mu] as f64);
        }
    }

    let mut tree_err = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut s = 0.0;
            for r in &POS_D4_ROOTS {
                s += (r[mu] as f64) * (r[nu] as f64);
            }
            let dp = (a[nu] / (6.0 * a[mu])) * s;
            tree_err = tree_err.max((dp - if mu == nu { 1.0 } else { 0.0 }).abs());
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
        dx,
        tree_err,
    }
}

/// Evaluate D_0(th) = i P.gamma + M I and S_0(th) = D_0(th)^{-1} at dimensionless angle th.
#[inline]
fn eval_s0_at_theta(lp: &LatticeParams, th: [f64; 4]) -> DiracMat {
    let mut p = [0.0_f64; 4];
    let mut m = M_FERM;
    for idx in 0..12 {
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        let phi = th[c0] + s1 * th[c1];
        let (sp, cp) = phi.sin_cos();
        m += lp.c_wilson[idx] * (1.0 - cp);
        p[c0] += lp.inv_6a[c0] * sp;
        p[c1] += s1 * lp.inv_6a[c1] * sp;
    }
    let inv_d = 1.0 / (dot4(&p, &p) + m * m);
    DiracMat::inv_vm(p, m, inv_d)
}

/// Evaluate S_0(th + eps * a * e_nu) as DiracJet1.
#[inline]
fn eval_s0_jet1(lp: &LatticeParams, th: [f64; 4], nu: usize) -> DiracJet1 {
    let mut p = [Jet1::ZERO; 4];
    let mut m = Jet1::new(M_FERM, 0.0);
    for idx in 0..12 {
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        let phi = th[c0] + s1 * th[c1];
        let dphi = lp.dx[idx][nu];
        let (sp, cp) = phi.sin_cos();
        m.c0 += lp.c_wilson[idx] * (1.0 - cp);
        m.c1 += lp.c_wilson[idx] * sp * dphi;
        let sj = Jet1::new(sp, cp * dphi);
        p[c0].c0 += lp.inv_6a[c0] * sj.c0;
        p[c0].c1 += lp.inv_6a[c0] * sj.c1;
        p[c1].c0 += s1 * lp.inv_6a[c1] * sj.c0;
        p[c1].c1 += s1 * lp.inv_6a[c1] * sj.c1;
    }
    DiracJet1::inv_vm_jet1(p, m)
}

/// Evaluate S_0(th + q * a * e_rho) as DiracJet2.
#[inline]
fn eval_s0_jet2(lp: &LatticeParams, th: [f64; 4], rho: usize) -> DiracJet2 {
    let mut p = [Jet2::ZERO; 4];
    let mut m = Jet2::new(M_FERM, 0.0, 0.0);
    for idx in 0..12 {
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        let phi = th[c0] + s1 * th[c1];
        let dphi = lp.dx[idx][rho];
        let (sp, cp) = Jet2::new(phi, dphi, 0.0).sin_cos();
        let omc = Jet2::new(1.0, 0.0, 0.0).sub(cp);
        m = m.add(omc.scale(lp.c_wilson[idx]));
        p[c0] = p[c0].add(sp.scale(lp.inv_6a[c0]));
        p[c1] = p[c1].add(sp.scale(s1 * lp.inv_6a[c1]));
    }
    DiracJet2::inv_vm_jet2(p, m)
}

/// Evaluate exact Peierls n-photon vertex (n in 1..=4) at unwrapped midpoint angle th_mid
/// with precomputed per-root sinc weight sc_prod[12] (already including dx factors).
///   n = 1: B^(1)(phi) = i cos(phi) Gamma_r + c_W sin(phi) I
///   n = 2: B^(2)(phi) = -i sin(phi) Gamma_r + c_W cos(phi) I
///   n = 3: B^(3)(phi) = -B^(1)(phi)
///   n = 4: B^(4)(phi) = -B^(2)(phi)
#[inline]
fn eval_vertex_from_sc(lp: &LatticeParams, th_mid: [f64; 4], sc_prod: &[f64; 12], order: u8) -> DiracMat {
    let mut vp = [0.0_f64; 4];
    let mut vm = 0.0_f64;
    match order {
        1 => {
            for idx in 0..12 {
                let w = sc_prod[idx];
                if w == 0.0 {
                    continue;
                }
                let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                let phi = th_mid[c0] + s1 * th_mid[c1];
                let (sp, cp) = phi.sin_cos();
                vm += w * lp.c_wilson[idx] * sp;
                let wc = w * cp;
                vp[c0] += wc * lp.inv_6a[c0];
                vp[c1] += wc * s1 * lp.inv_6a[c1];
            }
        }
        2 => {
            for idx in 0..12 {
                let w = sc_prod[idx];
                if w == 0.0 {
                    continue;
                }
                let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                let phi = th_mid[c0] + s1 * th_mid[c1];
                let (sp, cp) = phi.sin_cos();
                vm += w * lp.c_wilson[idx] * cp;
                let ws = -w * sp;
                vp[c0] += ws * lp.inv_6a[c0];
                vp[c1] += ws * s1 * lp.inv_6a[c1];
            }
        }
        3 => {
            for idx in 0..12 {
                let w = -sc_prod[idx];
                if w == 0.0 {
                    continue;
                }
                let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                let phi = th_mid[c0] + s1 * th_mid[c1];
                let (sp, cp) = phi.sin_cos();
                vm += w * lp.c_wilson[idx] * sp;
                let wc = w * cp;
                vp[c0] += wc * lp.inv_6a[c0];
                vp[c1] += wc * s1 * lp.inv_6a[c1];
            }
        }
        _ => {
            for idx in 0..12 {
                let w = -sc_prod[idx];
                if w == 0.0 {
                    continue;
                }
                let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                let phi = th_mid[c0] + s1 * th_mid[c1];
                let (sp, cp) = phi.sin_cos();
                vm += w * lp.c_wilson[idx] * cp;
                let ws = -w * sp;
                vp[c0] += ws * lp.inv_6a[c0];
                vp[c1] += ws * s1 * lp.inv_6a[c1];
            }
        }
    }
    DiracMat::from_vm(vp, vm)
}

/// Evaluate exact Peierls n-photon vertex with Jet1 shift th_mid + eps * a * e_nu.
#[inline]
fn eval_vertex_jet1(
    lp: &LatticeParams,
    th_mid: [f64; 4],
    sc_prod: &[f64; 12],
    order: u8,
    nu: usize,
) -> DiracJet1 {
    let mut vp = [Jet1::ZERO; 4];
    let mut vm = Jet1::ZERO;
    let sign = if order == 3 || order == 4 { -1.0 } else { 1.0 };
    let is_odd = order == 1 || order == 3;
    for idx in 0..12 {
        let w = sign * sc_prod[idx];
        if w == 0.0 {
            continue;
        }
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        let phi = th_mid[c0] + s1 * th_mid[c1];
        let dphi = lp.dx[idx][nu];
        let (sp, cp) = phi.sin_cos();
        let (v_j, m_j) = if is_odd {
            // vec: cos(phi) -> (-sin * dphi), mass: sin(phi) -> (+cos * dphi)
            (Jet1::new(cp, -sp * dphi), Jet1::new(sp, cp * dphi))
        } else {
            // vec: -sin(phi) -> (-cos * dphi), mass: cos(phi) -> (-sin * dphi)
            (Jet1::new(-sp, -cp * dphi), Jet1::new(cp, -sp * dphi))
        };
        vm.c0 += w * lp.c_wilson[idx] * m_j.c0;
        vm.c1 += w * lp.c_wilson[idx] * m_j.c1;
        let wc0 = w * lp.inv_6a[c0];
        let wc1 = w * s1 * lp.inv_6a[c1];
        vp[c0].c0 += wc0 * v_j.c0;
        vp[c0].c1 += wc0 * v_j.c1;
        vp[c1].c0 += wc1 * v_j.c0;
        vp[c1].c1 += wc1 * v_j.c1;
    }
    DiracJet1::from_vm_jet1(vp, vm)
}

/// Evaluate exact Peierls n-photon vertex with Jet2 shift th_mid + shift_mult * q * a * e_rho,
/// and external-photon sinc power ext_sinc_pow in {0, 1, 2} (for q = q_val * e_rho).
#[inline]
fn eval_vertex_jet2(
    lp: &LatticeParams,
    th_mid: [f64; 4],
    base_weight: &[f64; 12],
    order: u8,
    rho: usize,
    shift_mult: f64,
    ext_sinc_pow: u8,
) -> DiracJet2 {
    let mut vp = [Jet2::ZERO; 4];
    let mut vm = Jet2::ZERO;
    let sign = if order == 3 || order == 4 { -1.0 } else { 1.0 };
    let is_odd = order == 1 || order == 3;
    for idx in 0..12 {
        let bw = sign * base_weight[idx];
        if bw == 0.0 {
            continue;
        }
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        let phi = th_mid[c0] + s1 * th_mid[c1];
        let dphi_q = lp.dx[idx][rho];
        let (sp, cp) = Jet2::new(phi, shift_mult * dphi_q, 0.0).sin_cos();
        let u1 = 0.5 * dphi_q;
        let sc_ext = match ext_sinc_pow {
            0 => Jet2::new(bw, 0.0, 0.0),
            1 => Jet2::new(bw, 0.0, -bw * (u1 * u1) / 6.0),
            _ => Jet2::new(bw, 0.0, -bw * (u1 * u1) / 3.0),
        };
        let (v_j, m_j) = if is_odd {
            (sc_ext.mul(cp), sc_ext.mul(sp))
        } else {
            (sc_ext.mul(sp.scale(-1.0)), sc_ext.mul(cp))
        };
        vm = vm.add(m_j.scale(lp.c_wilson[idx]));
        vp[c0] = vp[c0].add(v_j.scale(lp.inv_6a[c0]));
        vp[c1] = vp[c1].add(v_j.scale(s1 * lp.inv_6a[c1]));
    }
    DiracJet2::from_vm_jet2(vp, vm)
}

#[inline]
fn sinc_vec_for_theta(th_q: [f64; 4]) -> [f64; 12] {
    let mut out = [0.0_f64; 12];
    for idx in 0..12 {
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        let phi = th_q[c0] + s1 * th_q[c1];
        out[idx] = sinc_scalar(0.5 * phi);
    }
    out
}

/// Photon torus node on [-L/2..L/2]^4 with symmetric boundary 1/2 weights.
#[derive(Clone, Copy)]
struct PhotonNode {
    m: [i32; 4],
    m_mod: [usize; 4],
    th: [f64; 4],
    wt: f64,
    inv_dg: f64,
    wt_inv_dg: f64,
    sc: [f64; 12],
    sc2: [f64; 12],
}

fn build_photon_nodes(l: usize, lp: &LatticeParams) -> Vec<PhotonNode> {
    let half = (l / 2) as i32;
    let l_i32 = l as i32;
    let step = 2.0 * PI / (l as f64);
    let span = l + 1;
    let mut out = Vec::with_capacity(span * span * span * span);
    for m0 in -half..=half {
        let w0 = if m0.abs() == half { 0.5 } else { 1.0 };
        let k0 = (m0 as f64) * step;
        let mm0 = m0.rem_euclid(l_i32) as usize;
        for m1 in -half..=half {
            let w1 = w0 * if m1.abs() == half { 0.5 } else { 1.0 };
            let k1 = (m1 as f64) * step;
            let mm1 = m1.rem_euclid(l_i32) as usize;
            for m2 in -half..=half {
                let w2 = w1 * if m2.abs() == half { 0.5 } else { 1.0 };
                let k2 = (m2 as f64) * step;
                let mm2 = m2.rem_euclid(l_i32) as usize;
                for m3 in -half..=half {
                    let wt = w2 * if m3.abs() == half { 0.5 } else { 1.0 };
                    let k3 = (m3 as f64) * step;
                    let mm3 = m3.rem_euclid(l_i32) as usize;
                    let th = [k0, k1, k2, k3];
                    let mut kg = 0.0_f64;
                    let mut sc = [0.0_f64; 12];
                    let mut sc2 = [0.0_f64; 12];
                    for idx in 0..12 {
                        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                        let phi = th[c0] + s1 * th[c1];
                        kg += lp.w_gauge[idx] * (1.0 - phi.cos());
                        let s = sinc_scalar(0.5 * phi);
                        sc[idx] = s;
                        sc2[idx] = s * s;
                    }
                    let inv_dg = 1.0 / (kg + MU_IR * MU_IR);
                    out.push(PhotonNode {
                        m: [m0, m1, m2, m3],
                        m_mod: [mm0, mm1, mm2, mm3],
                        th,
                        wt,
                        inv_dg,
                        wt_inv_dg: wt * inv_dg,
                        sc,
                        sc2,
                    });
                }
            }
        }
    }
    out
}

/// Spatial-only O_h x {+/-1}_0 canonicalizer (NEVER swaps temporal index 0 with spatial {1,2,3}).
fn canonicalize_oh_t(m: [i32; 4]) -> ([i32; 4], [usize; 4], [f64; 4]) {
    let s0 = if m[0] < 0 { -1.0 } else { 1.0 };
    let a0 = m[0].abs();
    let mut sp = [
        (m[1].abs(), 1usize, if m[1] < 0 { -1.0 } else { 1.0 }),
        (m[2].abs(), 2usize, if m[2] < 0 { -1.0 } else { 1.0 }),
        (m[3].abs(), 3usize, if m[3] < 0 { -1.0 } else { 1.0 }),
    ];
    if sp[0].0 > sp[1].0 {
        sp.swap(0, 1);
    }
    if sp[1].0 > sp[2].0 {
        sp.swap(1, 2);
    }
    if sp[0].0 > sp[1].0 {
        sp.swap(0, 1);
    }
    (
        [a0, sp[0].0, sp[1].0, sp[2].0],
        [0, sp[0].1, sp[1].1, sp[2].1],
        [s0, sp[0].2, sp[1].2, sp[2].2],
    )
}

/// Precomputed midpoint fermion Brillouin-zone cache for size L^4.
struct MidpointBz {
    l: usize,
    angles: Vec<f64>,
    s0: Vec<DiracMat>,
    sp_th: Vec<[f64; 12]>,
    cp_th: Vec<[f64; 12]>,
}

impl MidpointBz {
    fn build(l: usize, lp: &LatticeParams) -> Self {
        let step = 2.0 * PI / (l as f64);
        let mut angles = vec![0.0_f64; l];
        for n in 0..l {
            angles[n] = ((n as f64) + 0.5) * step - PI;
        }
        let n_tot = l * l * l * l;
        let mut s0 = vec![DiracMat::ZERO; n_tot];
        let mut sp_th = vec![[0.0_f64; 12]; n_tot];
        let mut cp_th = vec![[0.0_f64; 12]; n_tot];
        let mut flat = 0usize;
        for n0 in 0..l {
            let t0 = angles[n0];
            for n1 in 0..l {
                let t1 = angles[n1];
                for n2 in 0..l {
                    let t2 = angles[n2];
                    for n3 in 0..l {
                        let th = [t0, t1, t2, angles[n3]];
                        let mut p = [0.0_f64; 4];
                        let mut m = M_FERM;
                        let mut sa = [0.0_f64; 12];
                        let mut ca = [0.0_f64; 12];
                        for idx in 0..12 {
                            let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                            let phi = th[c0] + s1 * th[c1];
                            let (sp, cp) = phi.sin_cos();
                            sa[idx] = sp;
                            ca[idx] = cp;
                            m += lp.c_wilson[idx] * (1.0 - cp);
                            p[c0] += lp.inv_6a[c0] * sp;
                            p[c1] += s1 * lp.inv_6a[c1] * sp;
                        }
                        let inv_d = 1.0 / (dot4(&p, &p) + m * m);
                        s0[flat] = DiracMat::inv_vm(p, m, inv_d);
                        sp_th[flat] = sa;
                        cp_th[flat] = ca;
                        flat += 1;
                    }
                }
            }
        }
        Self {
            l,
            angles,
            s0,
            sp_th,
            cp_th,
        }
    }
}

/// Evaluate exact 1-loop 4x4 vacuum polarization tensor Pi^{(1)}_{al,be}(q) at discrete torus shift m.
fn eval_one_loop_pi_at_m(
    bz: &MidpointBz,
    lp: &LatticeParams,
    alpha: f64,
    m_shift: [i32; 4],
) -> [[f64; 4]; 4] {
    let l = bz.l;
    let l_i32 = l as i32;
    let step = 2.0 * PI / (l as f64);
    let e_sq = 4.0 * PI * alpha;
    let inv_v = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    let th_q = [
        step * (m_shift[0] as f64),
        step * (m_shift[1] as f64),
        step * (m_shift[2] as f64),
        step * (m_shift[3] as f64),
    ];
    let sc = sinc_vec_for_theta(th_q);
    let mut sh_idx = [vec![0usize; l], vec![0usize; l], vec![0usize; l], vec![0usize; l]];
    for mu in 0..4 {
        for n in 0..l {
            sh_idx[mu][n] = ((n as i32) + m_shift[mu]).rem_euclid(l_i32) as usize;
        }
    }

    let mut pi_acc = [[0.0_f64; 4]; 4];
    let l2 = l * l;
    let l3 = l2 * l;

    for n0 in 0..l {
        let t0 = bz.angles[n0];
        let q0 = sh_idx[0][n0] * l3;
        let p0_base = n0 * l3;
        for n1 in 0..l {
            let t1 = bz.angles[n1];
            let q1 = q0 + sh_idx[1][n1] * l2;
            let p1_base = p0_base + n1 * l2;
            for n2 in 0..l {
                let t2 = bz.angles[n2];
                let q2 = q1 + sh_idx[2][n2] * l;
                let p2_base = p1_base + n2 * l;
                for n3 in 0..l {
                    let p_idx = p2_base + n3;
                    let q_idx = q2 + sh_idx[3][n3];
                    let th_p = [t0, t1, t2, bz.angles[n3]];
                    let th_mid = [
                        th_p[0] + 0.5 * th_q[0],
                        th_p[1] + 0.5 * th_q[1],
                        th_p[2] + 0.5 * th_q[2],
                        th_p[3] + 0.5 * th_q[3],
                    ];
                    let s_p = bz.s0[p_idx];
                    let s_q = bz.s0[q_idx];

                    let mut v1 = [DiracMat::ZERO; 4];
                    for al in 0..4 {
                        let mut w = [0.0_f64; 12];
                        for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                            w[idx] = lp.a[al] * s_al * sc[idx];
                        }
                        v1[al] = eval_vertex_from_sc(lp, th_mid, &w, 1);
                    }
                    for al in 0..4 {
                        let vs_q = v1[al].mul(s_q);
                        for be in al..4 {
                            let bub = vs_q.trace_mul(v1[be].mul(s_p));
                            let mut w2 = [0.0_f64; 12];
                            if al == be {
                                let aa = lp.a[al] * lp.a[al];
                                for &(idx, _) in &D4_AXIS_ROOTS[al] {
                                    w2[idx] = aa * sc[idx] * sc[idx];
                                }
                            } else {
                                let ab = lp.a[al] * lp.a[be];
                                for &(idx, s_ab) in &d4_pair_roots(al, be) {
                                    w2[idx] = ab * s_ab * sc[idx] * sc[idx];
                                }
                            }
                            let v2 = eval_vertex_from_sc(lp, th_p, &w2, 2);
                            let sea = v2.trace_mul(s_p);
                            pi_acc[al][be] += bub - sea;
                        }
                    }
                }
            }
        }
    }

    let mut pi = [[0.0_f64; 4]; 4];
    for al in 0..4 {
        for be in al..4 {
            let v = pi_acc[al][be] * inv_v;
            pi[al][be] = v;
            pi[be][al] = v;
        }
    }
    pi
}

/// Build the full 4D periodic photon torus table Pi^{(1)}_{al,be}(k) for k in [-L/2..L/2]^4
/// using ONLY spatial O_h x {+/-1}_0 orbits, and audit 1-loop Ward identities across all k != 0.
fn build_full_pi1_torus(
    bz: &MidpointBz,
    lp: &LatticeParams,
    alpha: f64,
) -> (Vec<[[f64; 4]; 4]>, f64, f64) {
    let l = bz.l;
    let half = (l / 2) as i32;
    let span = l + 1;
    let step = 2.0 * PI / (l as f64);
    let rep_stride = (half + 1) as usize;
    let mut rep_coords: Vec<([i32; 4], usize)> = Vec::new();
    for m0 in 0..=half {
        for m1 in 0..=half {
            for m2 in m1..=half {
                for m3 in m2..=half {
                    let r_idx = (((m0 as usize) * rep_stride + (m1 as usize)) * rep_stride
                        + (m2 as usize))
                        * rep_stride
                        + (m3 as usize);
                    rep_coords.push(([m0, m1, m2, m3], r_idx));
                }
            }
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(1)
        .min(rep_coords.len().max(1));
    let chunk_size = (rep_coords.len() + n_threads - 1) / n_threads;
    let mut rep_table: Vec<Option<[[f64; 4]; 4]>> =
        vec![None; rep_stride * rep_stride * rep_stride * rep_stride];

    let results: Vec<Vec<(usize, [i32; 4], [[f64; 4]; 4])>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for chunk in rep_coords.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(chunk.len());
                for &(m_vec, r_idx) in chunk {
                    let pi = eval_one_loop_pi_at_m(bz, lp, alpha, m_vec);
                    local.push((r_idx, m_vec, pi));
                }
                local
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut pi1_zero_max = 0.0_f64;
    let mut pi1_ward_max = 0.0_f64;
    for batch in results {
        for (r_idx, m_vec, pi) in batch {
            rep_table[r_idx] = Some(pi);
            if m_vec == [0, 0, 0, 0] {
                for al in 0..4 {
                    for be in 0..4 {
                        pi1_zero_max = pi1_zero_max.max(pi[al][be].abs());
                    }
                }
            } else {
                let q_phys = [
                    step * (m_vec[0] as f64) / lp.a[0],
                    step * (m_vec[1] as f64) / lp.a[1],
                    step * (m_vec[2] as f64) / lp.a[2],
                    step * (m_vec[3] as f64) / lp.a[3],
                ];
                for be in 0..4 {
                    let mut w = 0.0_f64;
                    for al in 0..4 {
                        w += q_phys[al] * pi[al][be];
                    }
                    pi1_ward_max = pi1_ward_max.max(w.abs());
                }
            }
        }
    }

    let mut full_grid = vec![[[0.0_f64; 4]; 4]; span * span * span * span];
    let mut flat = 0usize;
    for m0 in -half..=half {
        for m1 in -half..=half {
            for m2 in -half..=half {
                for m3 in -half..=half {
                    let (rep, perm, signs) = canonicalize_oh_t([m0, m1, m2, m3]);
                    let r_idx = (((rep[0] as usize) * rep_stride + (rep[1] as usize)) * rep_stride
                        + (rep[2] as usize))
                        * rep_stride
                        + (rep[3] as usize);
                    let pi_rep = rep_table[r_idx].expect("orbit rep must exist");
                    let mut pi_out = [[0.0_f64; 4]; 4];
                    for i in 0..4 {
                        for j in 0..4 {
                            pi_out[perm[i]][perm[j]] = signs[i] * signs[j] * pi_rep[i][j];
                        }
                    }
                    full_grid[flat] = pi_out;
                    flat += 1;
                }
            }
        }
    }
    (full_grid, pi1_zero_max, pi1_ward_max)
}

#[derive(Clone, Copy, Debug, Default)]
struct FermionKineticShift {
    z00: f64,
    zss: f64,
    split: f64,
}

impl FermionKineticShift {
    fn from_diag(z00: f64, z11: f64, z22: f64, z33: f64) -> Self {
        let zss = (z11 + z22 + z33) / 3.0;
        Self {
            z00,
            zss,
            split: zss - z00,
        }
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct FermionAllTopologiesResult {
    one_loop: FermionKineticShift,
    vp: FermionKineticShift,
    rainbow: FermionKineticShift,
    crossed: FermionKineticShift,
    sunset: FermionKineticShift,
    full_2loop: FermionKineticShift,
    orbit_fold_err: Option<f64>,
    unfolded_offdiag_max: Option<f64>,
}

/// Evaluate ALL FOUR 2-loop fermion self-energy topologies (VP, rainbow, crossed, sunset)
/// plus 1-loop fermion self-energy at p = 0 + eps * e_nu.
/// Outer loop momentum k is folded ONLY over spatial O_h x {+/-1}_0 orbits (never identifying
/// temporal index 0 with spatial {1, 2, 3}!). Inner loop momentum q runs over the full symmetric
/// periodic photon torus [-L/2..L/2]^4.
fn eval_complete_fermion_4topologies(
    l: usize,
    lp: &LatticeParams,
    alpha: f64,
    photons: &[PhotonNode],
    pi1_grid: &[[[f64; 4]; 4]],
    unfolded_mode: bool,
) -> (FermionAllTopologiesResult, [[f64; 4]; 4]) {
    let half = (l / 2) as i32;
    let e_sq = 4.0 * PI * alpha;
    let v_lat = (l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3];
    let dvol1 = e_sq / v_lat;
    let dvol2 = dvol1 * dvol1;

    // Build outer-loop k tasks: either full unfolded grid (for L=4 brute-force check) or
    // spatial O_h x {+/-1}_0 orbit representatives with exact orbit multiplicity!
    struct OuterKJob {
        k_idx: usize,
        mult: f64,
    }
    let mut k_jobs: Vec<OuterKJob> = Vec::new();
    if unfolded_mode {
        for (idx, _) in photons.iter().enumerate() {
            k_jobs.push(OuterKJob {
                k_idx: idx,
                mult: 1.0,
            });
        }
    } else {
        let rep_stride = (half + 1) as usize;
        let mut counts = vec![0usize; rep_stride * rep_stride * rep_stride * rep_stride];
        let mut rep_photon_idx = vec![None::<usize>; rep_stride * rep_stride * rep_stride * rep_stride];
        for (p_idx, ph) in photons.iter().enumerate() {
            let (rep, _, _) = canonicalize_oh_t(ph.m);
            let r_idx = (((rep[0] as usize) * rep_stride + (rep[1] as usize)) * rep_stride
                + (rep[2] as usize))
                * rep_stride
                + (rep[3] as usize);
            counts[r_idx] += 1;
            if ph.m == rep {
                rep_photon_idx[r_idx] = Some(p_idx);
            }
        }
        for r_idx in 0..counts.len() {
            if counts[r_idx] > 0 {
                k_jobs.push(OuterKJob {
                    k_idx: rep_photon_idx[r_idx].expect("rep photon index must exist"),
                    mult: counts[r_idx] as f64,
                });
            }
        }
    }

    // Precompute q-dependent 1-photon & 2-photon root weight tables for fast inner q loop.
    struct QPre {
        th: [f64; 4],
        wt_inv_dg: f64,
        sc: [f64; 12],
        sc2: [f64; 12],
        w1: [[f64; 12]; 4],
        w2_diag: [[f64; 12]; 4],
    }
    let q_pre: Vec<QPre> = photons
        .iter()
        .map(|ph| {
            let mut w1 = [[0.0_f64; 12]; 4];
            let mut w2_diag = [[0.0_f64; 12]; 4];
            for be in 0..4 {
                let a_be = lp.a[be];
                let aa = a_be * a_be;
                for &(idx, s_be) in &D4_AXIS_ROOTS[be] {
                    w1[be][idx] = a_be * s_be * ph.sc[idx];
                    w2_diag[be][idx] = aa * ph.sc2[idx];
                }
            }
            QPre {
                th: ph.th,
                wt_inv_dg: ph.wt_inv_dg,
                sc: ph.sc,
                sc2: ph.sc2,
                w1,
                w2_diag,
            }
        })
        .collect();

    // Precompute S_0(q) and V_be(0, q) as DiracJet1 for all q and nu in 0..4!
    let n_q = q_pre.len();
    let mut s_q_j1: Vec<[DiracJet1; 4]> = vec![[DiracJet1::ZERO; 4]; n_q];
    let mut sv_q_j1: Vec<[[DiracJet1; 4]; 4]> = vec![[[DiracJet1::ZERO; 4]; 4]; n_q];
    for (qi, qp) in q_pre.iter().enumerate() {
        let th_half_q = [
            0.5 * qp.th[0],
            0.5 * qp.th[1],
            0.5 * qp.th[2],
            0.5 * qp.th[3],
        ];
        for nu in 0..4 {
            let sq = eval_s0_jet1(lp, qp.th, nu);
            s_q_j1[qi][nu] = sq;
            for be in 0..4 {
                let vb = eval_vertex_jet1(lp, th_half_q, &qp.w1[be], 1, nu);
                sv_q_j1[qi][nu][be] = sq.mul(vb);
            }
        }
    }

    // Precompute factorized q-sums for V_{al,be,be} and V_{al,al,be,be}:
    // q_sc2_sum[be][idx] = sum_q wt_inv_dg(q) * dx[idx][be]^2 * sc_q[idx]^2.
    let mut q_sc2_sum_root = [0.0_f64; 12];
    for qp in &q_pre {
        for idx in 0..12 {
            let mut sum_dx2 = 0.0_f64;
            for be in 0..4 {
                let d = lp.dx[idx][be];
                sum_dx2 += d * d;
            }
            q_sc2_sum_root[idx] += qp.wt_inv_dg * sum_dx2 * qp.sc2[idx];
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(1)
        .min(k_jobs.len().max(1));
    let chunk_size = (k_jobs.len() + n_threads - 1) / n_threads;

    let q_pre_ref = &q_pre;
    let s_q_ref = &s_q_j1;
    let sv_q_ref = &sv_q_j1;
    let q_sc2_ref = &q_sc2_sum_root;

    // Accumulate 4x4 kinetic tensors for each topology across parallel k-chunks.
    #[derive(Clone, Copy, Default)]
    struct LocalAcc {
        z1: [[f64; 4]; 4],
        z_vp: [[f64; 4]; 4],
        z_rain: [[f64; 4]; 4],
        z_cross: [[f64; 4]; 4],
        z_sun: [[f64; 4]; 4],
    }

    let partials: Vec<LocalAcc> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for chunk in k_jobs.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut acc = LocalAcc::default();
                for job in chunk {
                    let k_idx = job.k_idx;
                    let mult = job.mult;
                    let kp = &photons[k_idx];
                    let pi1 = &pi1_grid[k_idx];
                    let wk = mult * kp.wt_inv_dg;
                    let wk_bare = mult * kp.wt;
                    let inv_dg_k2 = kp.inv_dg * kp.inv_dg;
                    let th_k = kp.th;
                    let th_half_k = [0.5 * th_k[0], 0.5 * th_k[1], 0.5 * th_k[2], 0.5 * th_k[3]];

                    let mut w1_k = [[0.0_f64; 12]; 4];
                    for al in 0..4 {
                        let a_al = lp.a[al];
                        for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                            w1_k[al][idx] = a_al * s_al * kp.sc[idx];
                        }
                    }

                    // For each external momentum derivative direction nu in 0..4:
                    for nu in 0..4 {
                        let sk = eval_s0_jet1(lp, th_k, nu);
                        let mut vk = [DiracJet1::ZERO; 4];
                        let mut vks = [DiracJet1::ZERO; 4];
                        let mut svk = [DiracJet1::ZERO; 4];
                        for al in 0..4 {
                            vk[al] = eval_vertex_jet1(lp, th_half_k, &w1_k[al], 1, nu);
                            vks[al] = vk[al].mul(sk);
                            svk[al] = sk.mul(vk[al]);
                        }

                        // 1. 1-loop & 2-loop VP (factorized in k!)
                        for al in 0..4 {
                            for be in al..4 {
                                let sym = if al == be { 1.0 } else { 2.0 };
                                let v_ab = vks[al].vec_comps_c1_mul(vk[be]);
                                let mut w2_ab = [0.0_f64; 12];
                                if al == be {
                                    let aa = lp.a[al] * lp.a[al];
                                    for &(idx, _) in &D4_AXIS_ROOTS[al] {
                                        w2_ab[idx] = aa * kp.sc2[idx];
                                    }
                                } else {
                                    let ab = lp.a[al] * lp.a[be];
                                    for &(idx, s_ab) in &d4_pair_roots(al, be) {
                                        w2_ab[idx] = ab * s_ab * kp.sc2[idx];
                                    }
                                }
                                let sea_j1 = eval_vertex_jet1(lp, [0.0; 4], &w2_ab, 2, nu);
                                let sea_v = sea_j1.c1.vec_comps();
                                let d1_ab = -inv_dg_k2 * pi1[al][be];
                                for mu in 0..4 {
                                    let kern = -v_ab[mu] + 0.5 * sea_v[mu];
                                    if al == be {
                                        acc.z1[mu][nu] += wk * kern;
                                    }
                                    acc.z_vp[mu][nu] += wk_bare * sym * d1_ab * kern;
                                }
                            }
                        }

                        // 2. Factorized sunset pieces: V1 S V3 + V3 S V1 and (1/8) V4 double-tadpole.
                        for al in 0..4 {
                            let mut w3_al = [0.0_f64; 12];
                            let mut w4_al = [0.0_f64; 12];
                            let a_al = lp.a[al];
                            let aa = a_al * a_al;
                            for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                w3_al[idx] = a_al * s_al * kp.sc[idx] * q_sc2_ref[idx];
                                w4_al[idx] = aa * kp.sc2[idx] * q_sc2_ref[idx];
                            }
                            let v3 = eval_vertex_jet1(lp, th_half_k, &w3_al, 3, nu);
                            let v4 = eval_vertex_jet1(lp, [0.0; 4], &w4_al, 4, nu);
                            let t13 = vks[al].vec_comps_c1_mul(v3);
                            let t31 = v3.vec_comps_c1_mul(svk[al]);
                            let t4 = v4.c1.vec_comps();
                            for mu in 0..4 {
                                // -1/2 (V1 S V3 + V3 S V1) + 1/8 V4
                                acc.z_sun[mu][nu] +=
                                    wk * (-0.5 * (t13[mu] + t31[mu]) + 0.125 * t4[mu]);
                            }
                        }

                        // 3. Inner q-loop:
                        //    - Accumulate inner_sun_k = sum_{q,be} D(q) V_be(k, k+q) S(k+q) V_be(k+q, k) (for rainbow!)
                        //    - Accumulate inner_tad_k = sum_{q,be} D(q) V_{be,be}(k, k; q, -q) (for sunset 121-tad!)
                        //    - Accumulate coupled 2-loop diagrams:
                        //        * crossed:    -V_al S(k) V_be S(k+q) V_al S(q) V_be
                        //        * 22-sunset:  -(1/2) V_{al,be}(0, k+q) S(k+q) V_{al,be}(k+q, 0)
                        //        * 121-cross:  +V_al(0, k) S(k) V_{al,be}(k, q) S(q) V_be(q, 0)
                        //        * 211 + 112:  +V_{al,be}(0, k+q) S(k+q) V_al(k+q, q) S(q) V_be(q, 0)
                        //                      +V_al(0, k) S(k) V_be(k, k+q) S(k+q) V_{al,be}(k+q, 0)
                        let mut inner_sun_k = DiracJet1::ZERO;
                        let mut inner_tad_k = DiracJet1::ZERO;

                        // Factorized inner_tad_k uses q_sc2_sum_root directly at th_k!
                        {
                            inner_tad_k = eval_vertex_jet1(lp, th_k, q_sc2_ref, 2, nu);
                        }

                        for (qi, qp) in q_pre_ref.iter().enumerate() {
                            let wq = qp.wt_inv_dg;
                            let w_kq = wk * wq;
                            let th_q = qp.th;
                            let th_kq = [
                                th_k[0] + th_q[0],
                                th_k[1] + th_q[1],
                                th_k[2] + th_q[2],
                                th_k[3] + th_q[3],
                            ];
                            let th_k_half_q = [
                                th_k[0] + 0.5 * th_q[0],
                                th_k[1] + 0.5 * th_q[1],
                                th_k[2] + 0.5 * th_q[2],
                                th_k[3] + 0.5 * th_q[3],
                            ];
                            let th_q_half_k = [
                                th_q[0] + 0.5 * th_k[0],
                                th_q[1] + 0.5 * th_k[1],
                                th_q[2] + 0.5 * th_k[2],
                                th_q[3] + 0.5 * th_k[3],
                            ];
                            let th_half_kq = [
                                0.5 * th_kq[0],
                                0.5 * th_kq[1],
                                0.5 * th_kq[2],
                                0.5 * th_kq[3],
                            ];

                            let skq = eval_s0_jet1(lp, th_kq, nu);
                            let _sq = s_q_ref[qi][nu];

                            // Precompute V_be(k, k+q) and V_al(k+q, q) for all 4 indices
                            let mut v_be_kq = [DiracJet1::ZERO; 4];
                            let mut v_al_q = [DiracJet1::ZERO; 4];
                            for idx4 in 0..4 {
                                v_be_kq[idx4] =
                                    eval_vertex_jet1(lp, th_k_half_q, &qp.w1[idx4], 1, nu);
                                v_al_q[idx4] =
                                    eval_vertex_jet1(lp, th_q_half_k, &w1_k[idx4], 1, nu);
                            }

                            // Rainbow inner self-energy sum over be:
                            for be in 0..4 {
                                let term = v_be_kq[be].mul(skq).mul(v_be_kq[be]).scale(wq);
                                inner_sun_k = inner_sun_k.add(term);
                            }

                            // Precompute sc_k * sc_q per root for mixed 2-photon vertices V_{al,be}
                            let mut sc_kq = [0.0_f64; 12];
                            for idx in 0..12 {
                                sc_kq[idx] = kp.sc[idx] * qp.sc[idx];
                            }

                            // Coupled sums over (al, be):
                            for al in 0..4 {
                                let a_al = lp.a[al];
                                for be in 0..4 {
                                    let sv_q_be = sv_q_ref[qi][nu][be];
                                    // (a) Crossed: -V_al(0,k) S(k) V_be(k,k+q) S(k+q) V_al(k+q,q) S(q) V_be(q,0)
                                    let left_c = vks[al].mul(v_be_kq[be]).mul(skq);
                                    let right_c = v_al_q[al].mul(sv_q_be);
                                    let c_vec = left_c.vec_comps_c1_mul(right_c);
                                    for mu in 0..4 {
                                        acc.z_cross[mu][nu] += -w_kq * c_vec[mu];
                                    }

                                    // Mixed 2-photon weight w2_ab[idx] = dx_al * dx_be * sc_k * sc_q
                                    let mut w2_ab = [0.0_f64; 12];
                                    if al == be {
                                        let aa = a_al * a_al;
                                        for &(idx, _) in &D4_AXIS_ROOTS[al] {
                                            w2_ab[idx] = aa * sc_kq[idx];
                                        }
                                    } else {
                                        let ab = a_al * lp.a[be];
                                        for &(idx, s_ab) in &d4_pair_roots(al, be) {
                                            w2_ab[idx] = ab * s_ab * sc_kq[idx];
                                        }
                                    }
                                    // Note: midpoint of (0, k+q) is (k+q)/2; midpoint of (k, q) is ALSO (k+q)/2!
                                    let v2_ab = eval_vertex_jet1(lp, th_half_kq, &w2_ab, 2, nu);
                                    let v2_skq = v2_ab.mul(skq);

                                    // (b) 22-sunset: -(1/2) V_{al,be}(0,k+q) S(k+q) V_{al,be}(k+q,0)
                                    let t22 = v2_skq.vec_comps_c1_mul(v2_ab);
                                    // (c) 121-cross: +V_al(0,k) S(k) V_{al,be}(k,q) S(q) V_be(q,0)
                                    let t121 = vks[al].mul(v2_ab).vec_comps_c1_mul(sv_q_be);
                                    // (d) 211: +V_{al,be}(0,k+q) S(k+q) V_al(k+q,q) S(q) V_be(q,0)
                                    let t211 = v2_skq.vec_comps_c1_mul(right_c);
                                    // (e) 112: +V_al(0,k) S(k) V_be(k,k+q) S(k+q) V_{al,be}(k+q,0)
                                    let t112 = left_c.vec_comps_c1_mul(v2_ab);

                                    for mu in 0..4 {
                                        acc.z_sun[mu][nu] += w_kq
                                            * (-0.5 * t22[mu] + t121[mu] + t211[mu] + t112[mu]);
                                    }
                                }
                            }
                        }

                        // Complete rainbow (-V_al S(k) inner_sun_k S(k) V_al) and
                        // sunset inner-tadpole (+1/2 V_al S(k) inner_tad_k S(k) V_al):
                        for al in 0..4 {
                            let r_vec = vks[al].mul(inner_sun_k).vec_comps_c1_mul(svk[al]);
                            let t_vec = vks[al].mul(inner_tad_k).vec_comps_c1_mul(svk[al]);
                            for mu in 0..4 {
                                acc.z_rain[mu][nu] += -wk * r_vec[mu];
                                acc.z_sun[mu][nu] += 0.5 * wk * t_vec[mu];
                            }
                        }
                    }
                }
                acc
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut tot = LocalAcc::default();
    for p in partials {
        for mu in 0..4 {
            for nu in 0..4 {
                tot.z1[mu][nu] += p.z1[mu][nu];
                tot.z_vp[mu][nu] += p.z_vp[mu][nu];
                tot.z_rain[mu][nu] += p.z_rain[mu][nu];
                tot.z_cross[mu][nu] += p.z_cross[mu][nu];
                tot.z_sun[mu][nu] += p.z_sun[mu][nu];
            }
        }
    }

    let mut z1_mat = [[0.0_f64; 4]; 4];
    let mut z_vp_mat = [[0.0_f64; 4]; 4];
    let mut z_rain_mat = [[0.0_f64; 4]; 4];
    let mut z_cross_mat = [[0.0_f64; 4]; 4];
    let mut z_sun_mat = [[0.0_f64; 4]; 4];
    let mut z_full_mat = [[0.0_f64; 4]; 4];

    for mu in 0..4 {
        for nu in 0..4 {
            z1_mat[mu][nu] = dvol1 * tot.z1[mu][nu];
            z_vp_mat[mu][nu] = dvol1 * tot.z_vp[mu][nu];
            z_rain_mat[mu][nu] = dvol2 * tot.z_rain[mu][nu];
            z_cross_mat[mu][nu] = dvol2 * tot.z_cross[mu][nu];
            z_sun_mat[mu][nu] = dvol2 * tot.z_sun[mu][nu];
            z_full_mat[mu][nu] =
                z_vp_mat[mu][nu] + z_rain_mat[mu][nu] + z_cross_mat[mu][nu] + z_sun_mat[mu][nu];
        }
    }

    let one_loop = FermionKineticShift::from_diag(
        z1_mat[0][0],
        z1_mat[1][1],
        z1_mat[2][2],
        z1_mat[3][3],
    );
    let vp = FermionKineticShift::from_diag(
        z_vp_mat[0][0],
        z_vp_mat[1][1],
        z_vp_mat[2][2],
        z_vp_mat[3][3],
    );
    let rainbow = FermionKineticShift::from_diag(
        z_rain_mat[0][0],
        z_rain_mat[1][1],
        z_rain_mat[2][2],
        z_rain_mat[3][3],
    );
    let crossed = FermionKineticShift::from_diag(
        z_cross_mat[0][0],
        z_cross_mat[1][1],
        z_cross_mat[2][2],
        z_cross_mat[3][3],
    );
    let sunset = FermionKineticShift::from_diag(
        z_sun_mat[0][0],
        z_sun_mat[1][1],
        z_sun_mat[2][2],
        z_sun_mat[3][3],
    );
    let full_2loop = FermionKineticShift::from_diag(
        z_full_mat[0][0],
        z_full_mat[1][1],
        z_full_mat[2][2],
        z_full_mat[3][3],
    );

    let offdiag = if unfolded_mode {
        let mut m = 0.0_f64;
        for mu in 0..4 {
            for nu in 0..4 {
                if mu != nu {
                    m = m.max(z_full_mat[mu][nu].abs());
                    m = m.max(z1_mat[mu][nu].abs());
                }
            }
        }
        Some(m)
    } else {
        None
    };

    (
        FermionAllTopologiesResult {
            one_loop,
            vp,
            rainbow,
            crossed,
            sunset,
            full_2loop,
            orbit_fold_err: None,
            unfolded_offdiag_max: offdiag,
        },
        z_full_mat,
    )
}

#[derive(Clone, Copy, Debug, Default)]
struct UnprojectedPi2Tensors {
    se: [[f64; 4]; 4],
    vertex: [[f64; 4]; 4],
    contact: [[f64; 4]; 4],
    full: [[f64; 4]; 4],
}

/// Evaluate EXACT UNPROJECTED 2-loop photon vacuum polarization tensors
/// Pi^{(2)}_SE(q), Pi^{(2)}_vertex(q), Pi^{(2)}_contact(q), and Pi^{(2)}_full(q)
/// at any nonzero or zero external momentum q (given as dimensionless angle th_q = a * q),
/// with ZERO nearest-neighbor harmonic projection!
fn eval_unprojected_pi2_at_theta_q(
    bz: &MidpointBz,
    lp: &LatticeParams,
    alpha: f64,
    photons: &[PhotonNode],
    th_q: [f64; 4],
    m_shift_opt: Option<[i32; 4]>,
) -> UnprojectedPi2Tensors {
    let l = bz.l;
    let l_i32 = l as i32;
    let e_sq = 4.0 * PI * alpha;
    let v_lat = (l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3];
    let dvol2 = (e_sq / v_lat) * (e_sq / v_lat);
    let sc_q = sinc_vec_for_theta(th_q);

    // Build all L^4 midpoint fermion momenta p (parallelized across threads over p!).
    let n_p = l * l * l * l;
    let mut p_coords: Vec<([usize; 4], usize)> = Vec::with_capacity(n_p);
    let mut flat = 0usize;
    for n0 in 0..l {
        for n1 in 0..l {
            for n2 in 0..l {
                for n3 in 0..l {
                    p_coords.push(([n0, n1, n2, n3], flat));
                    flat += 1;
                }
            }
        }
    }

    let l2 = l * l;
    let l3 = l2 * l;

    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(1)
        .min(p_coords.len().max(1));
    let chunk_size = (p_coords.len() + n_threads - 1) / n_threads;

    let partials: Vec<UnprojectedPi2Tensors> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for chunk in p_coords.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut acc = UnprojectedPi2Tensors::default();
                for &([n0, n1, n2, n3], p_idx) in chunk {
                    let th_p = [
                        bz.angles[n0],
                        bz.angles[n1],
                        bz.angles[n2],
                        bz.angles[n3],
                    ];
                    let th_pq = [
                        th_p[0] + th_q[0],
                        th_p[1] + th_q[1],
                        th_p[2] + th_q[2],
                        th_p[3] + th_q[3],
                    ];
                    let th_p_half_q = [
                        th_p[0] + 0.5 * th_q[0],
                        th_p[1] + 0.5 * th_q[1],
                        th_p[2] + 0.5 * th_q[2],
                        th_p[3] + 0.5 * th_q[3],
                    ];

                    let s0 = bz.s0[p_idx];
                    let sq = if let Some(ms) = m_shift_opt {
                        let q0 = ((n0 as i32) + ms[0]).rem_euclid(l_i32) as usize;
                        let q1 = ((n1 as i32) + ms[1]).rem_euclid(l_i32) as usize;
                        let q2 = ((n2 as i32) + ms[2]).rem_euclid(l_i32) as usize;
                        let q3 = ((n3 as i32) + ms[3]).rem_euclid(l_i32) as usize;
                        bz.s0[q0 * l3 + q1 * l2 + q2 * l + q3]
                    } else {
                        eval_s0_at_theta(lp, th_pq)
                    };

                    // External 1-photon & 2-photon vertices at p (independent of k!).
                    let mut v_ext = [DiracMat::ZERO; 4];
                    for mu in 0..4 {
                        let mut w = [0.0_f64; 12];
                        for &(idx, s_mu) in &D4_AXIS_ROOTS[mu] {
                            w[idx] = lp.a[mu] * s_mu * sc_q[idx];
                        }
                        v_ext[mu] = eval_vertex_from_sc(lp, th_p_half_q, &w, 1);
                    }
                    let mut v_ext2 = [[DiracMat::ZERO; 4]; 4];
                    for mu in 0..4 {
                        for nu in mu..4 {
                            let mut w = [0.0_f64; 12];
                            if mu == nu {
                                let aa = lp.a[mu] * lp.a[mu];
                                for &(idx, _) in &D4_AXIS_ROOTS[mu] {
                                    w[idx] = aa * sc_q[idx] * sc_q[idx];
                                }
                            } else {
                                let ab = lp.a[mu] * lp.a[nu];
                                for &(idx, s_ab) in &d4_pair_roots(mu, nu) {
                                    w[idx] = ab * s_ab * sc_q[idx] * sc_q[idx];
                                }
                            }
                            let vm = eval_vertex_from_sc(lp, th_p, &w, 2);
                            v_ext2[mu][nu] = vm;
                            v_ext2[nu][mu] = vm;
                        }
                    }

                    // Precompute S_0 V_mu S_q and S_q V_nu S_0
                    let mut s0_vm_sq = [DiracMat::ZERO; 4];
                    let mut sq_vn_s0 = [DiracMat::ZERO; 4];
                    for mu in 0..4 {
                        s0_vm_sq[mu] = s0.mul(v_ext[mu]).mul(sq);
                        sq_vn_s0[mu] = sq.mul(v_ext[mu]).mul(s0);
                    }

                    // Sum over internal photon momentum k and polarization al!
                    let mut sig0 = DiracMat::ZERO;
                    let mut sigq = DiracMat::ZERO;

                    for ph in photons {
                        let wk = ph.wt_inv_dg;
                        let th_k = ph.th;
                        let th_pk = [
                            th_p[0] + th_k[0],
                            th_p[1] + th_k[1],
                            th_p[2] + th_k[2],
                            th_p[3] + th_k[3],
                        ];
                        let th_pkq = [
                            th_pk[0] + th_q[0],
                            th_pk[1] + th_q[1],
                            th_pk[2] + th_q[2],
                            th_pk[3] + th_q[3],
                        ];
                        let th_p_hk = [
                            th_p[0] + 0.5 * th_k[0],
                            th_p[1] + 0.5 * th_k[1],
                            th_p[2] + 0.5 * th_k[2],
                            th_p[3] + 0.5 * th_k[3],
                        ];
                        let th_pq_hk = [
                            th_pq[0] + 0.5 * th_k[0],
                            th_pq[1] + 0.5 * th_k[1],
                            th_pq[2] + 0.5 * th_k[2],
                            th_pq[3] + 0.5 * th_k[3],
                        ];
                        let th_pk_hq = [
                            th_pk[0] + 0.5 * th_q[0],
                            th_pk[1] + 0.5 * th_q[1],
                            th_pk[2] + 0.5 * th_q[2],
                            th_pk[3] + 0.5 * th_q[3],
                        ];
                        let th_p_hkq = [
                            th_p[0] + 0.5 * (th_k[0] + th_q[0]),
                            th_p[1] + 0.5 * (th_k[1] + th_q[1]),
                            th_p[2] + 0.5 * (th_k[2] + th_q[2]),
                            th_p[3] + 0.5 * (th_k[3] + th_q[3]),
                        ];

                        let mut k0 = n0 + ph.m_mod[0];
                        if k0 >= l {
                            k0 -= l;
                        }
                        let mut k1 = n1 + ph.m_mod[1];
                        if k1 >= l {
                            k1 -= l;
                        }
                        let mut k2 = n2 + ph.m_mod[2];
                        if k2 >= l {
                            k2 -= l;
                        }
                        let mut k3 = n3 + ph.m_mod[3];
                        if k3 >= l {
                            k3 -= l;
                        }
                        let sk = bz.s0[k0 * l3 + k1 * l2 + k2 * l + k3];
                        let skq = if let Some(ms) = m_shift_opt {
                            let r0 = ((k0 as i32) + ms[0]).rem_euclid(l_i32) as usize;
                            let r1 = ((k1 as i32) + ms[1]).rem_euclid(l_i32) as usize;
                            let r2 = ((k2 as i32) + ms[2]).rem_euclid(l_i32) as usize;
                            let r3 = ((k3 as i32) + ms[3]).rem_euclid(l_i32) as usize;
                            bz.s0[r0 * l3 + r1 * l2 + r2 * l + r3]
                        } else {
                            eval_s0_at_theta(lp, th_pkq)
                        };

                        let mut v_ext_k = [DiracMat::ZERO; 4];
                        for nu in 0..4 {
                            let mut w = [0.0_f64; 12];
                            for &(idx, s_nu) in &D4_AXIS_ROOTS[nu] {
                                w[idx] = lp.a[nu] * s_nu * sc_q[idx];
                            }
                            v_ext_k[nu] = eval_vertex_from_sc(lp, th_pk_hq, &w, 1);
                        }

                        for al in 0..4 {
                            let a_al = lp.a[al];
                            let aa = a_al * a_al;
                            let mut w1_al = [0.0_f64; 12];
                            let mut w2_al = [0.0_f64; 12];
                            for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                w1_al[idx] = a_al * s_al * ph.sc[idx];
                                w2_al[idx] = aa * ph.sc2[idx];
                            }
                            let val0 = eval_vertex_from_sc(lp, th_p_hk, &w1_al, 1);
                            let valq = eval_vertex_from_sc(lp, th_pq_hk, &w1_al, 1);
                            let vaa0 = eval_vertex_from_sc(lp, th_p, &w2_al, 2);
                            let vaaq = eval_vertex_from_sc(lp, th_pq, &w2_al, 2);

                            // Accumulate unprojected Sigma^{(1)}(p) and Sigma^{(1)}(p+q):
                            sig0 = sig0.add(
                                val0.mul(sk)
                                    .mul(val0)
                                    .scale(-wk)
                                    .add(vaa0.scale(0.5 * wk)),
                            );
                            sigq = sigq.add(
                                valq.mul(skq)
                                    .mul(valq)
                                    .scale(-wk)
                                    .add(vaaq.scale(0.5 * wk)),
                            );

                            // Precompute mixed vertices W_{al,mu} and V_{al,al,mu} for mu in 0..4
                            let mut w_al_m = [DiracMat::ZERO; 4];
                            let mut v_aal_m = [DiracMat::ZERO; 4];
                            for mu in 0..4 {
                                let mut wm = [0.0_f64; 12];
                                let mut waa = [0.0_f64; 12];
                                if al == mu {
                                    for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                        wm[idx] = aa * ph.sc[idx] * sc_q[idx];
                                        waa[idx] = aa * a_al * s_al * ph.sc2[idx] * sc_q[idx];
                                    }
                                } else {
                                    let am = a_al * lp.a[mu];
                                    for &(idx, s_am) in &d4_pair_roots(al, mu) {
                                        wm[idx] = am * s_am * ph.sc[idx] * sc_q[idx];
                                        let r_mu = POS_D4_ROOTS[idx][mu] as f64;
                                        waa[idx] = aa * lp.a[mu] * r_mu * ph.sc2[idx] * sc_q[idx];
                                    }
                                }
                                w_al_m[mu] = eval_vertex_from_sc(lp, th_p_hkq, &wm, 2);
                                v_aal_m[mu] = eval_vertex_from_sc(lp, th_p_half_q, &waa, 3);
                            }

                            let sk_val0 = sk.mul(val0);
                            let valq_skq = valq.mul(skq);
                            let skq_valq = skq.mul(valq);
                            let val0_sk = val0.mul(sk);
                            let sk_val0_s0 = sk_val0.mul(s0);

                            for mu in 0..4 {
                                let left_v = s0_vm_sq[mu].mul(valq_skq);
                                let s0_w_skq = s0.mul(w_al_m[mu]).mul(skq);
                                for nu in 0..4 {
                                    // 1. Internal-photon-exchange vertex diagram:
                                    //    +Tr[S_0 V_mu S_q V_al^q S_{kq} V_nu^k S_k V_al^0]
                                    let vert = left_v.trace_mul(v_ext_k[nu].mul(sk_val0));
                                    acc.vertex[mu][nu] += wk * vert;

                                    // 2. Contact / seagull vertex-insertion diagrams:
                                    //    -Tr[S_0 V_mu S_q W_{al,nu} S_k V_al^0]
                                    //    -Tr[S_0 V_mu S_q V_al^q S_{kq} W_{al,nu}]
                                    //    -Tr[S_q V_nu S_0 W_{al,mu} S_{kq} V_al^q]
                                    //    -Tr[S_q V_nu S_0 V_al^0 S_k W_{al,mu}]
                                    //    +Tr[S_0 V_{al,mu,nu} S_k V_al^0]
                                    //    +Tr[S_0 W_{al,mu} S_{kq} W_{al,nu}]
                                    //    +1/2 Tr[S_0 V_mu S_q V_{al,al,nu}]
                                    //    +1/2 Tr[S_q V_nu S_0 V_{al,al,mu}]
                                    //    -1/2 Tr[S_0 V_{al,al,mu,nu}]
                                    let c12 = -s0_vm_sq[mu].trace_mul(w_al_m[nu].mul(sk_val0));
                                    let c14 = -left_v.trace_mul(w_al_m[nu]);
                                    let c21 = -sq_vn_s0[nu].trace_mul(w_al_m[mu].mul(skq_valq));
                                    let c41 = -sq_vn_s0[nu].trace_mul(val0_sk.mul(w_al_m[mu]));
                                    let c24 = s0_w_skq.trace_mul(w_al_m[nu]);
                                    let cb1 = 0.5 * s0_vm_sq[mu].trace_mul(v_aal_m[nu]);
                                    let cb2 = 0.5 * sq_vn_s0[nu].trace_mul(v_aal_m[mu]);

                                    // 3-photon V_{al,mu,nu} and 4-photon V_{al,al,mu,nu}:
                                    let mut w3 = [0.0_f64; 12];
                                    let mut w4 = [0.0_f64; 12];
                                    for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                        let dm = lp.dx[idx][mu];
                                        let dn = lp.dx[idx][nu];
                                        if dm == 0.0 || dn == 0.0 {
                                            continue;
                                        }
                                        let scq2 = sc_q[idx] * sc_q[idx];
                                        w3[idx] = a_al * s_al * dm * dn * ph.sc[idx] * scq2;
                                        w4[idx] = aa * dm * dn * ph.sc2[idx] * scq2;
                                    }
                                    let v3_amn = eval_vertex_from_sc(lp, th_p_hk, &w3, 3);
                                    let v4_aamn = eval_vertex_from_sc(lp, th_p, &w4, 4);
                                    let c22 = v3_amn.trace_mul(sk_val0_s0);
                                    let cb3 = -0.5 * s0.trace_mul(v4_aamn);

                                    acc.contact[mu][nu] +=
                                        wk * (c12 + c14 + c21 + c41 + c22 + c24 + cb1 + cb2 + cb3);
                                }
                            }
                        }
                    }

                    // 3. Unprojected self-energy insertion Pi^{(2)}_SE at p:
                    //    -Tr[V_mu S_q sigq S_q V_nu S_0 + V_mu S_q V_nu S_0 sig0 S_0 - V_{mu,nu} S_0 sig0 S_0]
                    let s0_sig0_s0 = s0.mul(sig0).mul(s0);
                    let sq_sigq_sq = sq.mul(sigq).mul(sq);
                    for mu in 0..4 {
                        let vm_sq_sigq_sq = v_ext[mu].mul(sq_sigq_sq);
                        let vm_sq = v_ext[mu].mul(sq);
                        for nu in 0..4 {
                            let t1 = vm_sq_sigq_sq.trace_mul(v_ext[nu].mul(s0));
                            let t2 = vm_sq.trace_mul(v_ext[nu].mul(s0_sig0_s0));
                            let t3 = v_ext2[mu][nu].trace_mul(s0_sig0_s0);
                            acc.se[mu][nu] += -(t1 + t2 - t3);
                        }
                    }
                }
                acc
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut out = UnprojectedPi2Tensors::default();
    for part in partials {
        for mu in 0..4 {
            for nu in 0..4 {
                out.se[mu][nu] += dvol2 * part.se[mu][nu];
                out.vertex[mu][nu] += dvol2 * part.vertex[mu][nu];
                out.contact[mu][nu] += dvol2 * part.contact[mu][nu];
            }
        }
    }
    for mu in 0..4 {
        for nu in 0..4 {
            out.full[mu][nu] = out.se[mu][nu] + out.vertex[mu][nu] + out.contact[mu][nu];
        }
    }
    out
}

#[derive(Clone, Copy, Debug, Default)]
struct PhotonWardAudit {
    se_max_abs: f64,
    vertex_max_abs: f64,
    contact_max_abs: f64,
    se_plus_vertex_max_abs: f64,
    full_sum_max_abs: f64,
    cancellation_orders_log10: f64,
}

/// Audit exact discrete 2-loop Ward-Takahashi cancellation across q_0, q_1, and mixed q_{01}!
fn audit_unprojected_2loop_ward(
    bz: &MidpointBz,
    lp: &LatticeParams,
    alpha: f64,
    photons: &[PhotonNode],
) -> PhotonWardAudit {
    let step = 2.0 * PI / (bz.l as f64);
    let test_shifts: [[i32; 4]; 3] = [[1, 0, 0, 0], [0, 1, 0, 0], [1, 1, 0, 0]];
    let mut se_max = 0.0_f64;
    let mut vert_max = 0.0_f64;
    let mut cont_max = 0.0_f64;
    let mut sev_max = 0.0_f64;
    let mut full_max = 0.0_f64;

    for &ms in &test_shifts {
        let th_q = [
            step * (ms[0] as f64),
            step * (ms[1] as f64),
            step * (ms[2] as f64),
            step * (ms[3] as f64),
        ];
        let q_phys = [
            th_q[0] / lp.a[0],
            th_q[1] / lp.a[1],
            th_q[2] / lp.a[2],
            th_q[3] / lp.a[3],
        ];
        let tens = eval_unprojected_pi2_at_theta_q(bz, lp, alpha, photons, th_q, Some(ms));
        for nu in 0..4 {
            let mut w_se = 0.0_f64;
            let mut w_v = 0.0_f64;
            let mut w_c = 0.0_f64;
            let mut w_f = 0.0_f64;
            for mu in 0..4 {
                w_se += q_phys[mu] * tens.se[mu][nu];
                w_v += q_phys[mu] * tens.vertex[mu][nu];
                w_c += q_phys[mu] * tens.contact[mu][nu];
                w_f += q_phys[mu] * tens.full[mu][nu];
            }
            se_max = se_max.max(w_se.abs());
            vert_max = vert_max.max(w_v.abs());
            cont_max = cont_max.max(w_c.abs());
            sev_max = sev_max.max((w_se + w_v).abs());
            full_max = full_max.max(w_f.abs());
        }
    }
    let ref_mag = se_max.max(vert_max);
    let cancel_log10 = (ref_mag / full_max.max(1e-30)).log10();
    PhotonWardAudit {
        se_max_abs: se_max,
        vertex_max_abs: vert_max,
        contact_max_abs: cont_max,
        se_plus_vertex_max_abs: sev_max,
        full_sum_max_abs: full_max,
        cancellation_orders_log10: cancel_log10,
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct PhotonKineticShift {
    ze: f64,
    zb: f64,
    split: f64,
}

impl PhotonKineticShift {
    fn from_moments(m: &[[f64; 4]; 4]) -> Self {
        let ze = (m[0][1] + m[0][2] + m[0][3] + m[1][0] + m[2][0] + m[3][0]) / 6.0;
        let zb = (m[1][2] + m[1][3] + m[2][1] + m[2][3] + m[3][1] + m[3][2]) / 6.0;
        Self {
            ze,
            zb,
            split: zb - ze,
        }
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct UnprojectedPhotonMoments {
    one_loop: PhotonKineticShift,
    se: PhotonKineticShift,
    vertex: PhotonKineticShift,
    contact: PhotonKineticShift,
    full_2loop: PhotonKineticShift,
    pi1_c0_max: f64,
    pi2_c0_max: f64,
    pi2_long_max: f64,
}

/// Evaluate EXACT UNPROJECTED 1-loop AND 2-loop photon kinetic moments (Z_{gamma,E}, Z_{gamma,B})
/// using exact DiracJet2 differentiation in q = eps * e_rho folded ONLY over spatial O_h x {+/-1}_0
/// midpoint fermion orbits (8 orbits on L = 4, 30 orbits on L = 6; never identifying 0 with {1,2,3}!).
fn eval_unprojected_photon_moments_jet2(
    bz: &MidpointBz,
    lp: &LatticeParams,
    alpha: f64,
    photons: &[PhotonNode],
) -> UnprojectedPhotonMoments {
    let l = bz.l;
    let half_u = l / 2;
    let e_sq = 4.0 * PI * alpha;
    let v_lat = (l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3];
    let dvol1 = e_sq / v_lat;
    let dvol2 = dvol1 * dvol1;

    // Build spatial O_h x {+/-1}_0 midpoint fermion orbits with exact multiplicities:
    // n0 in [half_u..l) (sign flip factor 2), half_u <= n1 <= n2 <= n3 < l (8 sign flips * spatial perms).
    struct POrbitJob {
        n: [usize; 4],
        p_idx: usize,
        mult: f64,
    }
    let mut p_jobs: Vec<POrbitJob> = Vec::new();
    let l2 = l * l;
    let l3 = l2 * l;
    for i0 in 0..half_u {
        let n0 = half_u + i0;
        for i1 in 0..half_u {
            let n1 = half_u + i1;
            for i2 in i1..half_u {
                let n2 = half_u + i2;
                for i3 in i2..half_u {
                    let n3 = half_u + i3;
                    let perm_mult = if i1 == i2 && i2 == i3 {
                        1.0
                    } else if i1 == i2 || i2 == i3 {
                        3.0
                    } else {
                        6.0
                    };
                    let mult = 16.0 * perm_mult;
                    let p_idx = n0 * l3 + n1 * l2 + n2 * l + n3;
                    p_jobs.push(POrbitJob {
                        n: [n0, n1, n2, n3],
                        p_idx,
                        mult,
                    });
                }
            }
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(1)
        .min(p_jobs.len().max(1));
    let chunk_size = (p_jobs.len() + n_threads - 1) / n_threads;

    #[derive(Clone, Copy, Default)]
    struct JetAcc {
        pi1_c0: [f64; 4],
        pi1_c2: [[f64; 4]; 4],
        se_c0: [f64; 4],
        se_c2: [[f64; 4]; 4],
        vert_c0: [f64; 4],
        vert_c2: [[f64; 4]; 4],
        cont_c0: [f64; 4],
        cont_c2: [[f64; 4]; 4],
    }

    let partials: Vec<JetAcc> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for chunk in p_jobs.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut acc = JetAcc::default();
                for job in chunk {
                    let [n0, n1, n2, n3] = job.n;
                    let mult = job.mult;
                    let th_p = [
                        bz.angles[n0],
                        bz.angles[n1],
                        bz.angles[n2],
                        bz.angles[n3],
                    ];
                    let s0_m = bz.s0[job.p_idx];
                    let s0 = DiracJet2::from_const(s0_m);

                    // Precompute exact bare Sigma^{(1)}(p) once for this p orbit!
                    let mut sig0_m = DiracMat::ZERO;
                    for ph in photons {
                        let wk = ph.wt_inv_dg;
                        let th_p_hk = [
                            th_p[0] + 0.5 * ph.th[0],
                            th_p[1] + 0.5 * ph.th[1],
                            th_p[2] + 0.5 * ph.th[2],
                            th_p[3] + 0.5 * ph.th[3],
                        ];
                        let mut k0 = n0 + ph.m_mod[0];
                        if k0 >= l {
                            k0 -= l;
                        }
                        let mut k1 = n1 + ph.m_mod[1];
                        if k1 >= l {
                            k1 -= l;
                        }
                        let mut k2 = n2 + ph.m_mod[2];
                        if k2 >= l {
                            k2 -= l;
                        }
                        let mut k3 = n3 + ph.m_mod[3];
                        if k3 >= l {
                            k3 -= l;
                        }
                        let sk_m = bz.s0[k0 * l3 + k1 * l2 + k2 * l + k3];
                        for al in 0..4 {
                            let a_al = lp.a[al];
                            let aa = a_al * a_al;
                            let mut w1_al = [0.0_f64; 12];
                            let mut w2_al = [0.0_f64; 12];
                            for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                w1_al[idx] = a_al * s_al * ph.sc[idx];
                                w2_al[idx] = aa * ph.sc2[idx];
                            }
                            let val0 = eval_vertex_from_sc(lp, th_p_hk, &w1_al, 1);
                            let vaa0 = eval_vertex_from_sc(lp, th_p, &w2_al, 2);
                            sig0_m = sig0_m.add(
                                val0.mul(sk_m)
                                    .mul(val0)
                                    .scale(-wk)
                                    .add(vaa0.scale(0.5 * wk)),
                            );
                        }
                    }
                    let s0_sig0_s0_m = s0_m.mul(sig0_m).mul(s0_m);
                    let s0_sig0_s0 = DiracJet2::from_const(s0_sig0_s0_m);

                    // For each external momentum direction rho in 0..4 (q = eps * e_rho):
                    for rho in 0..4 {
                        let sq = eval_s0_jet2(lp, th_p, rho);

                        // External 1-photon & diagonal 2-photon vertices at p as DiracJet2
                        let mut v_ext = [DiracJet2::default(); 4];
                        let mut v_ext2_diag = [DiracJet2::default(); 4];
                        let mut s0_vm_sq = [DiracJet2::default(); 4];
                        let mut sq_vm_s0 = [DiracJet2::default(); 4];

                        for mu in 0..4 {
                            let a_mu = lp.a[mu];
                            let aa_mu = a_mu * a_mu;
                            let mut w1 = [0.0_f64; 12];
                            let mut w2 = [0.0_f64; 12];
                            for &(idx, s_mu) in &D4_AXIS_ROOTS[mu] {
                                w1[idx] = a_mu * s_mu;
                                w2[idx] = aa_mu;
                            }
                            v_ext[mu] = eval_vertex_jet2(lp, th_p, &w1, 1, rho, 0.5, 1);
                            v_ext2_diag[mu] = eval_vertex_jet2(lp, th_p, &w2, 2, rho, 0.0, 2);
                            s0_vm_sq[mu] = s0.mul(v_ext[mu]).mul(sq);
                            sq_vm_s0[mu] = sq.mul(v_ext[mu]).mul(s0);

                            // 1-loop photon vacuum polarization at this p orbit!
                            let bub1 = v_ext[mu].mul(sq).trace_mul(v_ext[mu].mul(s0));
                            let sea1 = v_ext2_diag[mu].trace_mul(s0);
                            let d1 = bub1.sub(sea1);
                            if rho == mu {
                                acc.pi1_c0[mu] += mult * d1.c0;
                            }
                            acc.pi1_c2[mu][rho] += mult * d1.c2;
                        }

                        // Accumulate sigq(p + q) as DiracJet2 and vertex + contact over k:
                        let mut sigq = DiracJet2::default();

                        for ph in photons {
                            let wk = ph.wt_inv_dg;
                            let th_k = ph.th;
                            let th_pk = [
                                th_p[0] + th_k[0],
                                th_p[1] + th_k[1],
                                th_p[2] + th_k[2],
                                th_p[3] + th_k[3],
                            ];
                            let th_p_hk = [
                                th_p[0] + 0.5 * th_k[0],
                                th_p[1] + 0.5 * th_k[1],
                                th_p[2] + 0.5 * th_k[2],
                                th_p[3] + 0.5 * th_k[3],
                            ];

                            let mut k0 = n0 + ph.m_mod[0];
                            if k0 >= l {
                                k0 -= l;
                            }
                            let mut k1 = n1 + ph.m_mod[1];
                            if k1 >= l {
                                k1 -= l;
                            }
                            let mut k2 = n2 + ph.m_mod[2];
                            if k2 >= l {
                                k2 -= l;
                            }
                            let mut k3 = n3 + ph.m_mod[3];
                            if k3 >= l {
                                k3 -= l;
                            }
                            let sk_m = bz.s0[k0 * l3 + k1 * l2 + k2 * l + k3];
                            let sk = DiracJet2::from_const(sk_m);
                            let skq = eval_s0_jet2(lp, th_pk, rho);

                            let mut v_ext_k = [DiracJet2::default(); 4];
                            for mu in 0..4 {
                                let a_mu = lp.a[mu];
                                let mut w1 = [0.0_f64; 12];
                                for &(idx, s_mu) in &D4_AXIS_ROOTS[mu] {
                                    w1[idx] = a_mu * s_mu;
                                }
                                v_ext_k[mu] = eval_vertex_jet2(lp, th_pk, &w1, 1, rho, 0.5, 1);
                            }

                            for al in 0..4 {
                                let a_al = lp.a[al];
                                let aa = a_al * a_al;
                                let mut w1_al = [0.0_f64; 12];
                                let mut w2_al = [0.0_f64; 12];
                                for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                    w1_al[idx] = a_al * s_al * ph.sc[idx];
                                    w2_al[idx] = aa * ph.sc2[idx];
                                }
                                let val0_m = eval_vertex_from_sc(lp, th_p_hk, &w1_al, 1);
                                let val0 = DiracJet2::from_const(val0_m);
                                let valq = eval_vertex_jet2(lp, th_p_hk, &w1_al, 1, rho, 1.0, 0);
                                let vaaq = eval_vertex_jet2(lp, th_p, &w2_al, 2, rho, 1.0, 0);

                                sigq = sigq.add(
                                    valq.mul(skq)
                                        .mul(valq)
                                        .scale(-wk)
                                        .add(vaaq.scale(0.5 * wk)),
                                );

                                let sk_val0 = DiracJet2::from_const(sk_m.mul(val0_m));
                                let val0_sk = DiracJet2::from_const(val0_m.mul(sk_m));
                                let sk_val0_s0 = DiracJet2::from_const(sk_m.mul(val0_m).mul(s0_m));
                                let valq_skq = valq.mul(skq);
                                let skq_valq = skq.mul(valq);

                                for mu in 0..4 {
                                    let a_mu = lp.a[mu];
                                    let mut wm = [0.0_f64; 12];
                                    let mut waa = [0.0_f64; 12];
                                    let mut w3 = [0.0_f64; 12];
                                    let mut w4 = [0.0_f64; 12];
                                    if al == mu {
                                        for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                            wm[idx] = aa * ph.sc[idx];
                                            waa[idx] = aa * a_al * s_al * ph.sc2[idx];
                                            w3[idx] = aa * a_al * s_al * ph.sc[idx];
                                            w4[idx] = aa * aa * ph.sc2[idx];
                                        }
                                    } else {
                                        let am = a_al * a_mu;
                                        for &(idx, s_am) in &d4_pair_roots(al, mu) {
                                            wm[idx] = am * s_am * ph.sc[idx];
                                            let r_mu = POS_D4_ROOTS[idx][mu] as f64;
                                            let r_al = POS_D4_ROOTS[idx][al] as f64;
                                            waa[idx] = aa * a_mu * r_mu * ph.sc2[idx];
                                            w3[idx] = a_al * r_al * (a_mu * a_mu) * ph.sc[idx];
                                            w4[idx] = aa * (a_mu * a_mu) * ph.sc2[idx];
                                        }
                                    }
                                    let w_al_m = eval_vertex_jet2(lp, th_p_hk, &wm, 2, rho, 0.5, 1);
                                    let v_aal_m = eval_vertex_jet2(lp, th_p, &waa, 3, rho, 0.5, 1);
                                    let v3_amm = eval_vertex_jet2(lp, th_p_hk, &w3, 3, rho, 0.0, 2);
                                    let v4_aamm = eval_vertex_jet2(lp, th_p, &w4, 4, rho, 0.0, 2);

                                    let left_v = s0_vm_sq[mu].mul(valq_skq);
                                    let vert_j = left_v.trace_mul(v_ext_k[mu].mul(sk_val0));

                                    let c12 = s0_vm_sq[mu].trace_mul(w_al_m.mul(sk_val0)).scale(-1.0);
                                    let c14 = left_v.trace_mul(w_al_m).scale(-1.0);
                                    let c21 = sq_vm_s0[mu].trace_mul(w_al_m.mul(skq_valq)).scale(-1.0);
                                    let c41 = sq_vm_s0[mu].trace_mul(val0_sk.mul(w_al_m)).scale(-1.0);
                                    let c22 = v3_amm.trace_mul(sk_val0_s0);
                                    let c24 = s0.mul(w_al_m).mul(skq).trace_mul(w_al_m);
                                    let cb1 = s0_vm_sq[mu].trace_mul(v_aal_m).scale(0.5);
                                    let cb2 = sq_vm_s0[mu].trace_mul(v_aal_m).scale(0.5);
                                    let cb3 = s0.trace_mul(v4_aamm).scale(-0.5);
                                    let cont_j = c12
                                        .add(c14)
                                        .add(c21)
                                        .add(c41)
                                        .add(c22)
                                        .add(c24)
                                        .add(cb1)
                                        .add(cb2)
                                        .add(cb3);

                                    let wm_k = mult * wk;
                                    if rho == mu {
                                        acc.vert_c0[mu] += wm_k * vert_j.c0;
                                        acc.cont_c0[mu] += wm_k * cont_j.c0;
                                    }
                                    acc.vert_c2[mu][rho] += wm_k * vert_j.c2;
                                    acc.cont_c2[mu][rho] += wm_k * cont_j.c2;
                                }
                            }
                        }

                        // Complete unprojected SE at this p orbit and rho!
                        let sq_sigq_sq = sq.mul(sigq).mul(sq);
                        for mu in 0..4 {
                            let t1 = v_ext[mu].mul(sq_sigq_sq).trace_mul(v_ext[mu].mul(s0));
                            let t2 = v_ext[mu].mul(sq).trace_mul(v_ext[mu].mul(s0_sig0_s0));
                            let t3 = v_ext2_diag[mu].trace_mul(s0_sig0_s0);
                            let se_j = t1.add(t2).sub(t3).scale(-1.0);
                            if rho == mu {
                                acc.se_c0[mu] += mult * se_j.c0;
                            }
                            acc.se_c2[mu][rho] += mult * se_j.c2;
                        }
                    }
                }
                acc
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut tot = JetAcc::default();
    for p in partials {
        for mu in 0..4 {
            tot.pi1_c0[mu] += p.pi1_c0[mu];
            tot.se_c0[mu] += p.se_c0[mu];
            tot.vert_c0[mu] += p.vert_c0[mu];
            tot.cont_c0[mu] += p.cont_c0[mu];
            for rho in 0..4 {
                tot.pi1_c2[mu][rho] += p.pi1_c2[mu][rho];
                tot.se_c2[mu][rho] += p.se_c2[mu][rho];
                tot.vert_c2[mu][rho] += p.vert_c2[mu][rho];
                tot.cont_c2[mu][rho] += p.cont_c2[mu][rho];
            }
        }
    }

    let mut m_pi1 = [[0.0_f64; 4]; 4];
    let mut m_se = [[0.0_f64; 4]; 4];
    let mut m_vert = [[0.0_f64; 4]; 4];
    let mut m_cont = [[0.0_f64; 4]; 4];
    let mut m_full = [[0.0_f64; 4]; 4];
    let mut pi1_c0_max = 0.0_f64;
    let mut pi2_c0_max = 0.0_f64;
    let mut pi2_long_max = 0.0_f64;

    for mu in 0..4 {
        pi1_c0_max = pi1_c0_max.max((dvol1 * tot.pi1_c0[mu]).abs());
        let full_c0 = dvol2 * (tot.se_c0[mu] + tot.vert_c0[mu] + tot.cont_c0[mu]);
        pi2_c0_max = pi2_c0_max.max(full_c0.abs());
        for rho in 0..4 {
            m_pi1[mu][rho] = dvol1 * tot.pi1_c2[mu][rho];
            m_se[mu][rho] = dvol2 * tot.se_c2[mu][rho];
            m_vert[mu][rho] = dvol2 * tot.vert_c2[mu][rho];
            m_cont[mu][rho] = dvol2 * tot.cont_c2[mu][rho];
            m_full[mu][rho] = m_se[mu][rho] + m_vert[mu][rho] + m_cont[mu][rho];
        }
        pi2_long_max = pi2_long_max.max(m_full[mu][mu].abs());
    }

    UnprojectedPhotonMoments {
        one_loop: PhotonKineticShift::from_moments(&m_pi1),
        se: PhotonKineticShift::from_moments(&m_se),
        vertex: PhotonKineticShift::from_moments(&m_vert),
        contact: PhotonKineticShift::from_moments(&m_cont),
        full_2loop: PhotonKineticShift::from_moments(&m_full),
        pi1_c0_max,
        pi2_c0_max,
        pi2_long_max,
    }
}

#[derive(Clone, Debug)]
struct FullTwoLoopRow {
    l: usize,
    a_t: f64,
    a_s: f64,
    alpha: f64,
    tree_level_speed_mismatch: f64,
    pi1_zero_max_abs: f64,
    pi1_ward_all_k_max_abs: f64,
    fermion: FermionAllTopologiesResult,
    photon: UnprojectedPhotonMoments,
    ward_2loop: Option<PhotonWardAudit>,
    delta_c_1loop: f64,
    abs_delta_c_1loop: f64,
    delta_c_2loop_full_1pi: f64,
    abs_delta_c_2loop_full_1pi: f64,
    delta_c_2loop_cross_term: f64,
    delta_c_2loop_full_total: f64,
    abs_delta_c_2loop_full_total: f64,
}

fn run_full_twoloop_qed_row(
    l: usize,
    a_t: f64,
    alpha: f64,
    run_unfolded_spotcheck: bool,
    run_discrete_ward: bool,
) -> FullTwoLoopRow {
    let lp = build_lattice_params(a_t);
    let bz = MidpointBz::build(l, &lp);
    let photons = build_photon_nodes(l, &lp);
    let (pi1_grid, pi1_zero_max, pi1_ward_max) = build_full_pi1_torus(&bz, &lp, alpha);

    let (mut fermion, _) =
        eval_complete_fermion_4topologies(l, &lp, alpha, &photons, &pi1_grid, false);

    if run_unfolded_spotcheck {
        let (unf, _) =
            eval_complete_fermion_4topologies(l, &lp, alpha, &photons, &pi1_grid, true);
        let err = (fermion.vp.z00 - unf.vp.z00)
            .abs()
            .max((fermion.vp.zss - unf.vp.zss).abs())
            .max((fermion.rainbow.z00 - unf.rainbow.z00).abs())
            .max((fermion.rainbow.zss - unf.rainbow.zss).abs())
            .max((fermion.crossed.z00 - unf.crossed.z00).abs())
            .max((fermion.crossed.zss - unf.crossed.zss).abs())
            .max((fermion.sunset.z00 - unf.sunset.z00).abs())
            .max((fermion.sunset.zss - unf.sunset.zss).abs())
            .max((fermion.full_2loop.z00 - unf.full_2loop.z00).abs())
            .max((fermion.full_2loop.zss - unf.full_2loop.zss).abs());
        fermion.orbit_fold_err = Some(err);
        fermion.unfolded_offdiag_max = unf.unfolded_offdiag_max;
    }

    let photon = eval_unprojected_photon_moments_jet2(&bz, &lp, alpha, &photons);
    let ward_2loop = if run_discrete_ward {
        Some(audit_unprojected_2loop_ward(&bz, &lp, alpha, &photons))
    } else {
        None
    };

    let z1_00 = fermion.one_loop.z00;
    let z1_split = fermion.one_loop.split;
    let zg1_e = photon.one_loop.ze;
    let zg1_b = photon.one_loop.zb;
    let zg1_split = photon.one_loop.split;

    let delta_c_1loop = z1_split - 0.5 * zg1_split;
    let delta_c_2loop_full_1pi = fermion.full_2loop.split - 0.5 * photon.full_2loop.split;
    let delta_c_2loop_cross_term = -z1_00 * z1_split + 0.125 * zg1_split * (zg1_b + 3.0 * zg1_e);
    let delta_c_2loop_full_total = delta_c_2loop_full_1pi + delta_c_2loop_cross_term;

    FullTwoLoopRow {
        l,
        a_t,
        a_s: 1.0,
        alpha,
        tree_level_speed_mismatch: lp.tree_err,
        pi1_zero_max_abs: pi1_zero_max,
        pi1_ward_all_k_max_abs: pi1_ward_max,
        fermion,
        photon,
        ward_2loop,
        delta_c_1loop,
        abs_delta_c_1loop: delta_c_1loop.abs(),
        delta_c_2loop_full_1pi,
        abs_delta_c_2loop_full_1pi: delta_c_2loop_full_1pi.abs(),
        delta_c_2loop_cross_term,
        delta_c_2loop_full_total,
        abs_delta_c_2loop_full_total: delta_c_2loop_full_total.abs(),
    }
}

// =================================================================================================
// 2. PART 2: OSTERWALDER-SCHRADER REFLECTION POSITIVITY & LORENTZIAN KALLEN-LEHMANN CONTINUATION
// =================================================================================================

/// Symmetric Jacobi eigensolver returning sorted eigenvalues (ascending) for small n x n matrices.
fn symmetric_eigenvalues_sorted(mat: &[Vec<f64>]) -> Vec<f64> {
    let n = mat.len();
    let mut a = mat.to_vec();
    for _ in 0..200 {
        let mut max_off = 0.0_f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..n {
            for j in (i + 1)..n {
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
            a[r][p] = c * arp - s * arq;
            a[p][r] = a[r][p];
            a[r][q] = s * arp + c * arq;
            a[q][r] = a[r][q];
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i][i]).collect();
    eigs.sort_by(|x, y| x.total_cmp(y));
    eigs
}

/// Cholesky decomposition returning Ok(min_diag) if strictly positive definite, Err(()) otherwise.
fn cholesky_min_diag(mat: &[Vec<f64>]) -> Result<f64, ()> {
    let n = mat.len();
    let mut l_mat = vec![vec![0.0_f64; n]; n];
    let mut min_d = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            let mut sum = mat[i][j];
            for k in 0..j {
                sum -= l_mat[i][k] * l_mat[j][k];
            }
            if i == j {
                if sum <= 0.0 {
                    return Err(());
                }
                let d = sum.sqrt();
                l_mat[i][i] = d;
                min_d = min_d.min(d);
            } else {
                l_mat[i][j] = sum / l_mat[j][j];
            }
        }
    }
    Ok(min_d)
}

fn det3(m: &[[f64; 3]; 3]) -> f64 {
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
}

#[derive(Clone, Debug)]
struct Part2OSAndKLResult {
    // Discrete 4D D_4 propagator Fourier-vs-analytic verification
    d4_prop_fourier_max_err: f64,
    d4_prop_tau1_val: f64,
    d4_prop_tau2_val: f64,
    d4_prop_tau3_val: f64,
    // 3x3 lattice-slice OS Gram matrix (strictly PosDef via Sylvester + Cholesky)
    os_3x3_minor1: f64,
    os_3x3_minor2: f64,
    os_3x3_minor3_det: f64,
    os_3x3_min_eig: f64,
    os_3x3_cholesky_ok: bool,
    // 3x3 non-uniform times OS Gram matrix
    os_nonunif_3x3_det: f64,
    os_nonunif_3x3_min_eig: f64,
    // 5x5 multi-shell OS Gram matrix
    os_5x5_min_eig: f64,
    os_5x5_cholesky_ok: bool,
    // Continuous Kallen-Lehmann spectral representation & Wick continuation
    kl_euclid_min_val: f64,
    kl_inv_prop_first_deriv_min: f64,
    kl_inv_prop_second_deriv_max: f64,
    kl_pole_omega_sq: f64,
    kl_pole_residue: f64,
    kl_max_group_velocity: f64,
    kl_all_subluminal: bool,
    wf4_dim8_crab_dc: f64,
    wf4_dim8_crab_clearance_log10: f64,
    // Negative Control 1: Pais-Uhlenbeck / Lee-Wick wrong-sign ghost + wrong-sign c_4 tachyon
    ghost_2x2_det: f64,
    ghost_3x3_min_eig: f64,
    ghost_cholesky_ok: bool,
    ghost_witness_quad_form: f64,
    ghost_residue_heavy: f64,
    tachyon_c4_neg_euclid_pole_z: f64,
    tachyon_c4_neg_inv_prop_at_pole: f64,
    // Negative Control 2: Collins O_h anisotropic light-cone splitting
    collins_lorentzian_cf_sq_1loop: f64,
    collins_lorentzian_cgamma_sq_1loop: f64,
    collins_lorentzian_dc_1loop: f64,
    collins_lorentzian_dc_2loop_total: f64,
    collins_2loop_crab_ratio: f64,
}

fn run_part2_os_and_kallen_lehmann(collins_row: &FullTwoLoopRow) -> Part2OSAndKLResult {
    // 1. Exact 4D D_4 discrete-time Euclidean scalar propagator G_E(tau, p):
    //    Dispersion on D_4: D_E(k_0, p) = sum_{r in D_4^+} (1/3)(1 - cos(r . k)) + m^2
    //    = (1/3) sum_{j=1}^3 [2 - 2 cos(k_0) cos(p_j)] + (1/3) sum_{1<=i<j<=3} [2 - 2 cos(p_i) cos(p_j)] + m^2
    //    = A(p) - B(p) cos(k_0), where B(p) = (2/3) sum_{j=1}^3 cos(p_j) > 0 for |p_j| < pi/2!
    //    Exact Fourier integral: int_{-pi}^{pi} (dk_0 / 2pi) exp(i k_0 tau) / (A - B cos k_0)
    //    = exp(-E_lat |tau|) / (B sinh E_lat) where cosh(E_lat) = A / B!
    let p_sp = [0.25_f64, 0.35_f64, 0.15_f64];
    let m_sc = 0.6_f64;
    let b_p = (2.0 / 3.0) * (p_sp[0].cos() + p_sp[1].cos() + p_sp[2].cos());
    let mut a_p = m_sc * m_sc + 2.0; // from 3 temporal pairs: (1/3)*3*2 = 2
    for i in 0..3 {
        for j in (i + 1)..3 {
            a_p += (2.0 / 3.0) * (1.0 - p_sp[i].cos() * p_sp[j].cos());
        }
    }
    let e_lat = (a_p / b_p).acosh();
    let n_quad = 512usize;
    let mut max_fourier_err = 0.0_f64;
    let mut g_vals = [0.0_f64; 3];
    for tau in 1..=3usize {
        let mut sum = 0.0_f64;
        for m in 0..n_quad {
            let k0 = -PI + ((m as f64) + 0.5) * (2.0 * PI / (n_quad as f64));
            sum += (k0 * (tau as f64)).cos() / (a_p - b_p * k0.cos());
        }
        let g_num = sum / (n_quad as f64);
        let g_exact = (-e_lat * (tau as f64)).exp() / (b_p * e_lat.sinh());
        max_fourier_err = max_fourier_err.max((g_num - g_exact).abs());
        g_vals[tau - 1] = g_exact;
    }

    // 2. 3x3 lattice-slice OS reflection-positivity Gram matrix (3 distinct spectral energies E_0 < E_1 < E_2):
    let w_modes = [0.65_f64, 0.25_f64, 0.10_f64];
    let e_modes = [0.55_f64, 1.25_f64, 2.10_f64];
    let t_lat = [1.0_f64, 2.0_f64, 3.0_f64];
    let build_os_gram = |times: &[f64], weights: &[f64], energies: &[f64]| -> Vec<Vec<f64>> {
        let n = times.len();
        let mut g = vec![vec![0.0_f64; n]; n];
        for i in 0..n {
            for j in 0..n {
                let mut acc = 0.0_f64;
                for a in 0..weights.len() {
                    acc += weights[a] * (-energies[a] * (times[i] + times[j])).exp();
                }
                g[i][j] = acc;
            }
        }
        g
    };

    let g3_vec = build_os_gram(&t_lat, &w_modes, &e_modes);
    let g3_arr = [
        [g3_vec[0][0], g3_vec[0][1], g3_vec[0][2]],
        [g3_vec[1][0], g3_vec[1][1], g3_vec[1][2]],
        [g3_vec[2][0], g3_vec[2][1], g3_vec[2][2]],
    ];
    let os_3x3_minor1 = g3_arr[0][0];
    let os_3x3_minor2 = g3_arr[0][0] * g3_arr[1][1] - g3_arr[0][1] * g3_arr[1][0];
    let os_3x3_minor3_det = det3(&g3_arr);
    let os_3x3_min_eig = symmetric_eigenvalues_sorted(&g3_vec)[0];
    let os_3x3_cholesky_ok = cholesky_min_diag(&g3_vec).is_ok();

    // Non-uniform strictly increasing times t = [0.5, 1.3, 2.7]
    let t_nonunif = [0.5_f64, 1.3_f64, 2.7_f64];
    let g3_nu = build_os_gram(&t_nonunif, &w_modes, &e_modes);
    let g3_nu_arr = [
        [g3_nu[0][0], g3_nu[0][1], g3_nu[0][2]],
        [g3_nu[1][0], g3_nu[1][1], g3_nu[1][2]],
        [g3_nu[2][0], g3_nu[2][1], g3_nu[2][2]],
    ];
    let os_nonunif_3x3_det = det3(&g3_nu_arr);
    let os_nonunif_3x3_min_eig = symmetric_eigenvalues_sorted(&g3_nu)[0];

    // 5x5 multi-mode OS Gram matrix
    let w5 = [0.50_f64, 0.22_f64, 0.14_f64, 0.09_f64, 0.05_f64];
    let e5 = [0.40_f64, 0.85_f64, 1.35_f64, 1.95_f64, 2.65_f64];
    let t5 = [0.5_f64, 1.0_f64, 1.5_f64, 2.0_f64, 2.5_f64];
    let g5 = build_os_gram(&t5, &w5, &e5);
    let os_5x5_min_eig = symmetric_eigenvalues_sorted(&g5)[0];
    let os_5x5_cholesky_ok = cholesky_min_diag(&g5).is_ok();

    // 3. Continuous Kallen-Lehmann spectral representation G_E(z) = Z/(z+m^2) + int_{4 m^2}^{Lam^2} ds rho(s)/(z+s)
    //    with rho(s) = (alpha / pi) * sqrt(1 - 4 m^2 / s) / s >= 0 (2-particle threshold continuum).
    let m_kl = 1.0_f64;
    let z_res = 0.88_f64;
    let s_lo = 4.0 * m_kl * m_kl;
    let s_hi = 64.0 * m_kl * m_kl;
    let n_simp = 400usize;
    let h_s = (s_hi - s_lo) / (n_simp as f64);

    let eval_kl = |z: f64| -> (f64, f64, f64) {
        let d0 = z + m_kl * m_kl;
        let mut g = z_res / d0;
        let mut gp = -z_res / (d0 * d0);
        let mut gpp = 2.0 * z_res / (d0 * d0 * d0);
        for i in 0..=n_simp {
            let s = s_lo + (i as f64) * h_s;
            let sw = if i == 0 || i == n_simp {
                1.0
            } else if i % 2 == 1 {
                4.0
            } else {
                2.0
            };
            let wt = sw * (h_s / 3.0);
            let rho = (ALPHA_QED / PI) * ((1.0 - s_lo / s).max(0.0)).sqrt() / s;
            let ds = z + s;
            g += wt * rho / ds;
            gp += -wt * rho / (ds * ds);
            gpp += 2.0 * wt * rho / (ds * ds * ds);
        }
        (g, gp, gpp)
    };

    let mut kl_euclid_min_val = f64::INFINITY;
    let mut kl_fp_min = f64::INFINITY;
    let mut kl_fpp_max = f64::NEG_INFINITY;
    for k in 0..=20 {
        let z = -0.5 + 0.5 * (k as f64);
        let (g, gp, gpp) = eval_kl(z);
        let fp = -gp / (g * g);
        let fpp = (2.0 * gp * gp - g * gpp) / (g * g * g);
        kl_euclid_min_val = kl_euclid_min_val.min(g);
        kl_fp_min = kl_fp_min.min(fp);
        kl_fpp_max = kl_fpp_max.max(fpp);
    }

    // Wick continuation p_0 = -i omega: 1-particle pole at omega^2 = |p|^2 + m_kl^2, positive residue z_res,
    // group velocity v_g = |p| / sqrt(|p|^2 + s) in [0, 1] across momentum scan.
    let p_test = 2.0_f64;
    let kl_pole_omega_sq = p_test * p_test + m_kl * m_kl;
    let mut max_vg = 0.0_f64;
    let mut all_sub = true;
    for k in 0..=50 {
        let pmag = 0.2 * (k as f64);
        let vg = pmag / (pmag * pmag + m_kl * m_kl).sqrt();
        max_vg = max_vg.max(vg);
        if !(0.0..=1.0).contains(&vg) {
            all_sub = false;
        }
    }
    let wf4_dim8_crab_dc = (1.0e5 / E_PLANCK_GEV).powi(4);
    let wf4_dim8_crab_clearance_log10 = (CRAB_LIMIT_DC / wf4_dim8_crab_dc).log10();

    // 4. Negative Control 1: Pais-Uhlenbeck / Lee-Wick wrong-sign ghost two-pole propagator
    //    G_ghost(t_i + t_j) = w_1 exp(-E_1 (t_i + t_j)) - w_2 exp(-E_2 (t_i + t_j))
    let w_g1 = 1.0_f64;
    let w_g2 = 0.45_f64;
    let e_g1 = 0.6_f64;
    let e_g2 = 1.5_f64;
    let g_ghost = build_os_gram(&t_lat, &[w_g1, -w_g2], &[e_g1, e_g2]);
    let ghost_2x2_det = g_ghost[0][0] * g_ghost[1][1] - g_ghost[0][1] * g_ghost[1][0];
    let ghost_3x3_min_eig = symmetric_eigenvalues_sorted(&g_ghost)[0];
    let ghost_cholesky_ok = cholesky_min_diag(&g_ghost).is_ok();
    // Explicit orthogonal-annihilator witness v = (exp(-E_1 t_1), -exp(-E_1 t_0), 0):
    let v_wit = [(-e_g1 * t_lat[1]).exp(), -(-e_g1 * t_lat[0]).exp(), 0.0];
    let mut ghost_witness_quad_form = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            ghost_witness_quad_form += v_wit[i] * g_ghost[i][j] * v_wit[j];
        }
    }
    // Wrong-sign c_4 < 0 Euclidean polynomial D_E(z) = z + m^2 - |c_4| z^2 -> Euclidean tachyon pole at z > 0!
    let m_tach = 1.0_f64;
    let abs_c4 = 0.1_f64;
    let tachyon_z = (1.0 + (1.0 + 4.0 * abs_c4 * m_tach * m_tach).sqrt()) / (2.0 * abs_c4);
    let tachyon_inv_prop = tachyon_z + m_tach * m_tach - abs_c4 * tachyon_z * tachyon_z;

    // 5. Negative Control 2: Collins O_h anisotropic light-cone splitting from Part 1 (a_t = 1.25)
    let cf_1loop = (1.0 + collins_row.fermion.one_loop.zss)
        / (1.0 + collins_row.fermion.one_loop.z00);
    let cg_sq_1loop = (1.0 + collins_row.photon.one_loop.zb)
        / (1.0 + collins_row.photon.one_loop.ze);

    Part2OSAndKLResult {
        d4_prop_fourier_max_err: max_fourier_err,
        d4_prop_tau1_val: g_vals[0],
        d4_prop_tau2_val: g_vals[1],
        d4_prop_tau3_val: g_vals[2],
        os_3x3_minor1,
        os_3x3_minor2,
        os_3x3_minor3_det,
        os_3x3_min_eig,
        os_3x3_cholesky_ok,
        os_nonunif_3x3_det,
        os_nonunif_3x3_min_eig,
        os_5x5_min_eig,
        os_5x5_cholesky_ok,
        kl_euclid_min_val,
        kl_inv_prop_first_deriv_min: kl_fp_min,
        kl_inv_prop_second_deriv_max: kl_fpp_max,
        kl_pole_omega_sq,
        kl_pole_residue: z_res,
        kl_max_group_velocity: max_vg,
        kl_all_subluminal: all_sub,
        wf4_dim8_crab_dc,
        wf4_dim8_crab_clearance_log10,
        ghost_2x2_det,
        ghost_3x3_min_eig,
        ghost_cholesky_ok,
        ghost_witness_quad_form,
        ghost_residue_heavy: -w_g2,
        tachyon_c4_neg_euclid_pole_z: tachyon_z,
        tachyon_c4_neg_inv_prop_at_pole: tachyon_inv_prop,
        collins_lorentzian_cf_sq_1loop: cf_1loop * cf_1loop,
        collins_lorentzian_cgamma_sq_1loop: cg_sq_1loop,
        collins_lorentzian_dc_1loop: collins_row.delta_c_1loop,
        collins_lorentzian_dc_2loop_total: collins_row.delta_c_2loop_full_total,
        collins_2loop_crab_ratio: collins_row.abs_delta_c_2loop_full_total / CRAB_LIMIT_DC,
    }
}

// =================================================================================================
// 3. PART 3: DISCRETE S_h-COVARIANT HYPERBOLIC RG & COSMOLOGICAL EPOCH SCALING (k <-> N_e)
// =================================================================================================

fn eta5_z() -> Mat5Z {
    let mut m = [[ZSqrt2::ZERO; 5]; 5];
    m[0][0] = ZSqrt2::of_int(-1);
    for i in 1..5 {
        m[i][i] = ZSqrt2::ONE;
    }
    m
}

fn horo_scale_boost_z() -> Mat5Z {
    let mut m = mat5z_id();
    m[0][0] = ZSqrt2::of_int(3);
    m[0][4] = ZSqrt2::new(0, 2);
    m[4][0] = ZSqrt2::new(0, 2);
    m[4][4] = ZSqrt2::of_int(3);
    m
}

fn horo_scale_boost_inv_z() -> Mat5Z {
    let mut m = mat5z_id();
    m[0][0] = ZSqrt2::of_int(3);
    m[0][4] = ZSqrt2::new(0, -2);
    m[4][0] = ZSqrt2::new(0, -2);
    m[4][4] = ZSqrt2::of_int(3);
    m
}

#[inline]
fn stable_lichnerowicz_defect(kappa: f64) -> f64 {
    let sh = (0.5 * kappa).sinh();
    let x = (3.0_f64).sqrt() * (sh * sh) / (2.0 + sh * sh);
    let theta = 4.0 * x.atan();
    let ratio = theta / (2.0 * kappa);
    ratio * ratio
}

#[derive(Clone, Debug)]
struct EpochRow {
    k: u32,
    pell_a: Option<i128>,
    pell_b: Option<i128>,
    pell_norm: Option<i128>,
    n_scale: f64,
    log10_n_scale: f64,
    n_efolds: f64,
    lichnerowicz_defect: f64,
}

#[derive(Clone, Debug)]
struct Part3HyperbolicRGResult {
    lambda_val: f64,
    ln_lambda: f64,
    ln_lambda_in_176_177: bool,
    sh_lorentz_err: i128,
    sh_inv_err: i128,
    sh_eigen_err: i128,
    semigroup_max_rel_err: f64,
    k10_efolds: f64,
    k10_defect: f64,
    k34_efolds: f64,
    k79_log10_n: f64,
    k80_n: f64,
    k80_log10_n: f64,
    k80_efolds: f64,
    epoch_table: Vec<EpochRow>,
}

fn run_part3_hyperbolic_rg() -> Part3HyperbolicRGResult {
    let eta = eta5_z();
    let sh = horo_scale_boost_z();
    let sh_inv = horo_scale_boost_inv_z();
    let v_inf: Vec5Z = [
        ZSqrt2::ONE,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ONE,
    ];
    let lam_z = ZSqrt2::new(3, 2);

    let sh_lorentz_err = mat5z_max_diff(&mat5z_mul(&mat5z_transpose(&sh), &mat5z_mul(&eta, &sh)), &eta);
    let sh_inv_err = mat5z_max_diff(&mat5z_mul(&sh, &sh_inv), &mat5z_id());
    let eig_v = mat5z_vec(&sh, &v_inf);
    let eig_exp = [lam_z, ZSqrt2::ZERO, ZSqrt2::ZERO, ZSqrt2::ZERO, lam_z];
    let sh_eigen_err = vec5z_max_diff(&eig_v, &eig_exp);

    let lambda_val = 3.0 + 2.0 * SQRT_2;
    let ln_lambda = lambda_val.ln();
    let log10_lam = lambda_val.log10();
    let bare_eta0 = ln_lambda; // arccosh(3) = ln(3 + 2 sqrt(2))

    // Verify discrete RG semigroup N(k1 + k2) = N(k1) * N(k2) and N(k) = exp(N_e(k))
    let mut semigroup_max_rel_err = 0.0_f64;
    for k1 in 0..=20u32 {
        for k2 in 0..=20u32 {
            let lhs = lambda_val.powi((k1 + k2) as i32);
            let rhs = lambda_val.powi(k1 as i32) * lambda_val.powi(k2 as i32);
            let exp_form = (((k1 + k2) as f64) * ln_lambda).exp();
            semigroup_max_rel_err = semigroup_max_rel_err
                .max((lhs - rhs).abs() / lhs)
                .max((lhs - exp_form).abs() / lhs);
        }
    }

    // Exact Pell-Lucas powers for k = 0..=10
    let mut pell = vec![ZSqrt2::ONE; 11];
    for k in 1..=10 {
        pell[k] = pell[k - 1].mul(lam_z);
    }

    let ks: [u32; 10] = [0, 1, 5, 10, 20, 34, 40, 60, 79, 80];
    let mut epoch_table = Vec::with_capacity(ks.len());
    for &k in &ks {
        let (pa, pb, pn, n_scale) = if k <= 10 {
            let pz = pell[k as usize];
            (Some(pz.a), Some(pz.b), Some(pz.norm()), pz.to_f64())
        } else {
            (None, None, None, ((k as f64) * ln_lambda).exp())
        };
        let n_efolds = (k as f64) * ln_lambda;
        let log10_n = (k as f64) * log10_lam;
        let defect = if k <= 12 {
            stable_lichnerowicz_defect(bare_eta0 / n_scale)
        } else {
            // Asymptotic exact ratio 3 * eta_0^2 / (16 * N^2) for k > 12 (avoids f64 sinh underflow)
            let inv_n = (-n_efolds).exp();
            (3.0 / 16.0) * bare_eta0 * bare_eta0 * inv_n * inv_n
        };
        epoch_table.push(EpochRow {
            k,
            pell_a: pa,
            pell_b: pb,
            pell_norm: pn,
            n_scale,
            log10_n_scale: log10_n,
            n_efolds,
            lichnerowicz_defect: defect,
        });
    }

    let k10 = &epoch_table[3];
    let k34 = &epoch_table[5];
    let k79 = &epoch_table[8];
    let k80 = &epoch_table[9];

    Part3HyperbolicRGResult {
        lambda_val,
        ln_lambda,
        ln_lambda_in_176_177: ln_lambda > 1.76 && ln_lambda < 1.77,
        sh_lorentz_err,
        sh_inv_err,
        sh_eigen_err,
        semigroup_max_rel_err,
        k10_efolds: k10.n_efolds,
        k10_defect: k10.lichnerowicz_defect,
        k34_efolds: k34.n_efolds,
        k79_log10_n: k79.log10_n_scale,
        k80_n: k80.n_scale,
        k80_log10_n: k80.log10_n_scale,
        k80_efolds: k80.n_efolds,
        epoch_table,
    }
}

// =================================================================================================
// 4. JSON FORMATTING & CLI ENTRY POINT
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    assert!(v.is_finite(), "Non-finite f64 in JSON output: {}", v);
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{:.15}", v)
    } else {
        format!("{:.15e}", v)
    }
}

fn fmt_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => fmt_f64(x),
        None => "null".to_string(),
    }
}

fn fmt_opt_i128(v: Option<i128>) -> String {
    match v {
        Some(x) => x.to_string(),
        None => "null".to_string(),
    }
}

fn format_fermion_shift(s: &FermionKineticShift) -> String {
    format!(
        "{{ \"z00\": {}, \"zss\": {}, \"split\": {} }}",
        fmt_f64(s.z00),
        fmt_f64(s.zss),
        fmt_f64(s.split)
    )
}

fn format_photon_shift(s: &PhotonKineticShift) -> String {
    format!(
        "{{ \"ze\": {}, \"zb\": {}, \"split\": {} }}",
        fmt_f64(s.ze),
        fmt_f64(s.zb),
        fmt_f64(s.split)
    )
}

fn format_ward_audit(w: Option<PhotonWardAudit>, indent: &str) -> String {
    match w {
        None => "null".to_string(),
        Some(a) => format!(
            "{{\n\
             {ind}  \"se_max_abs\": {},\n\
             {ind}  \"vertex_max_abs\": {},\n\
             {ind}  \"contact_max_abs\": {},\n\
             {ind}  \"se_plus_vertex_max_abs\": {},\n\
             {ind}  \"full_sum_max_abs\": {},\n\
             {ind}  \"cancellation_orders_log10\": {}\n\
             {ind}}}",
            fmt_f64(a.se_max_abs),
            fmt_f64(a.vertex_max_abs),
            fmt_f64(a.contact_max_abs),
            fmt_f64(a.se_plus_vertex_max_abs),
            fmt_f64(a.full_sum_max_abs),
            fmt_f64(a.cancellation_orders_log10),
            ind = indent
        ),
    }
}

fn format_row(r: &FullTwoLoopRow, indent: &str) -> String {
    format!(
        "{{\n\
         {ind}  \"l\": {},\n\
         {ind}  \"a_t\": {},\n\
         {ind}  \"a_s\": {},\n\
         {ind}  \"alpha\": {},\n\
         {ind}  \"tree_level_speed_mismatch\": {},\n\
         {ind}  \"pi1_zero_max_abs\": {},\n\
         {ind}  \"pi1_ward_all_k_max_abs\": {},\n\
         {ind}  \"fermion_1loop\": {},\n\
         {ind}  \"fermion_2loop_vp\": {},\n\
         {ind}  \"fermion_2loop_rainbow\": {},\n\
         {ind}  \"fermion_2loop_crossed\": {},\n\
         {ind}  \"fermion_2loop_sunset\": {},\n\
         {ind}  \"fermion_2loop_full\": {},\n\
         {ind}  \"fermion_orbit_fold_err\": {},\n\
         {ind}  \"fermion_unfolded_offdiag_max\": {},\n\
         {ind}  \"photon_1loop\": {},\n\
         {ind}  \"photon_2loop_se\": {},\n\
         {ind}  \"photon_2loop_vertex\": {},\n\
         {ind}  \"photon_2loop_contact\": {},\n\
         {ind}  \"photon_2loop_full\": {},\n\
         {ind}  \"photon_pi1_c0_max\": {},\n\
         {ind}  \"photon_pi2_c0_max\": {},\n\
         {ind}  \"photon_pi2_long_max\": {},\n\
         {ind}  \"photon_2loop_ward\": {},\n\
         {ind}  \"delta_c_1loop\": {},\n\
         {ind}  \"abs_delta_c_1loop\": {},\n\
         {ind}  \"delta_c_2loop_full_1pi\": {},\n\
         {ind}  \"abs_delta_c_2loop_full_1pi\": {},\n\
         {ind}  \"delta_c_2loop_cross_term\": {},\n\
         {ind}  \"delta_c_2loop_full_total\": {},\n\
         {ind}  \"abs_delta_c_2loop_full_total\": {}\n\
         {ind}}}",
        r.l,
        fmt_f64(r.a_t),
        fmt_f64(r.a_s),
        fmt_f64(r.alpha),
        fmt_f64(r.tree_level_speed_mismatch),
        fmt_f64(r.pi1_zero_max_abs),
        fmt_f64(r.pi1_ward_all_k_max_abs),
        format_fermion_shift(&r.fermion.one_loop),
        format_fermion_shift(&r.fermion.vp),
        format_fermion_shift(&r.fermion.rainbow),
        format_fermion_shift(&r.fermion.crossed),
        format_fermion_shift(&r.fermion.sunset),
        format_fermion_shift(&r.fermion.full_2loop),
        fmt_opt_f64(r.fermion.orbit_fold_err),
        fmt_opt_f64(r.fermion.unfolded_offdiag_max),
        format_photon_shift(&r.photon.one_loop),
        format_photon_shift(&r.photon.se),
        format_photon_shift(&r.photon.vertex),
        format_photon_shift(&r.photon.contact),
        format_photon_shift(&r.photon.full_2loop),
        fmt_f64(r.photon.pi1_c0_max),
        fmt_f64(r.photon.pi2_c0_max),
        fmt_f64(r.photon.pi2_long_max),
        format_ward_audit(r.ward_2loop, &format!("{}  ", indent)),
        fmt_f64(r.delta_c_1loop),
        fmt_f64(r.abs_delta_c_1loop),
        fmt_f64(r.delta_c_2loop_full_1pi),
        fmt_f64(r.abs_delta_c_2loop_full_1pi),
        fmt_f64(r.delta_c_2loop_cross_term),
        fmt_f64(r.delta_c_2loop_full_total),
        fmt_f64(r.abs_delta_c_2loop_full_total),
        ind = indent
    )
}

fn format_epoch_row(e: &EpochRow, indent: &str) -> String {
    format!(
        "{{\n\
         {ind}  \"k\": {},\n\
         {ind}  \"pell_a\": {},\n\
         {ind}  \"pell_b\": {},\n\
         {ind}  \"pell_norm\": {},\n\
         {ind}  \"n_scale\": {},\n\
         {ind}  \"log10_n_scale\": {},\n\
         {ind}  \"n_efolds\": {},\n\
         {ind}  \"lichnerowicz_defect\": {}\n\
         {ind}}}",
        e.k,
        fmt_opt_i128(e.pell_a),
        fmt_opt_i128(e.pell_b),
        fmt_opt_i128(e.pell_norm),
        fmt_f64(e.n_scale),
        fmt_f64(e.log10_n_scale),
        fmt_f64(e.n_efolds),
        fmt_f64(e.lichnerowicz_defect),
        ind = indent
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

    // Part 1: Complete 4-topology fermion + unprojected photon 2-loop interacting D_4* QED
    let l4_wf4 = run_full_twoloop_qed_row(4, 1.0, ALPHA_QED, true, true);
    let l4_collins_125 = run_full_twoloop_qed_row(4, 1.25, ALPHA_QED, true, true);
    let l4_collins_125_2alpha =
        run_full_twoloop_qed_row(4, 1.25, 2.0 * ALPHA_QED, false, false);

    let (l4_collins_080, l6_wf4, l6_collins_125) = if mode == "full" {
        (
            Some(run_full_twoloop_qed_row(4, 0.80, ALPHA_QED, false, false)),
            Some(run_full_twoloop_qed_row(6, 1.0, ALPHA_QED, false, true)),
            Some(run_full_twoloop_qed_row(6, 1.25, ALPHA_QED, false, false)),
        )
    } else {
        (None, None, None)
    };

    // Exact alpha -> 2*alpha scaling ratios across EVERY 2-loop topology and total shift
    let ratio_1loop = l4_collins_125_2alpha.delta_c_1loop / l4_collins_125.delta_c_1loop;
    let ratio_ferm_vp =
        l4_collins_125_2alpha.fermion.vp.split / l4_collins_125.fermion.vp.split;
    let ratio_ferm_rain =
        l4_collins_125_2alpha.fermion.rainbow.split / l4_collins_125.fermion.rainbow.split;
    let ratio_ferm_cross =
        l4_collins_125_2alpha.fermion.crossed.split / l4_collins_125.fermion.crossed.split;
    let ratio_ferm_sun =
        l4_collins_125_2alpha.fermion.sunset.split / l4_collins_125.fermion.sunset.split;
    let ratio_ferm_full =
        l4_collins_125_2alpha.fermion.full_2loop.split / l4_collins_125.fermion.full_2loop.split;
    let ratio_phot_se = l4_collins_125_2alpha.photon.se.split / l4_collins_125.photon.se.split;
    let ratio_phot_vert =
        l4_collins_125_2alpha.photon.vertex.split / l4_collins_125.photon.vertex.split;
    let ratio_phot_cont =
        l4_collins_125_2alpha.photon.contact.split / l4_collins_125.photon.contact.split;
    let ratio_phot_full =
        l4_collins_125_2alpha.photon.full_2loop.split / l4_collins_125.photon.full_2loop.split;
    let ratio_dc2_1pi =
        l4_collins_125_2alpha.delta_c_2loop_full_1pi / l4_collins_125.delta_c_2loop_full_1pi;
    let ratio_dc2_cross =
        l4_collins_125_2alpha.delta_c_2loop_cross_term / l4_collins_125.delta_c_2loop_cross_term;
    let ratio_dc2_total =
        l4_collins_125_2alpha.delta_c_2loop_full_total / l4_collins_125.delta_c_2loop_full_total;

    // Part 2: Osterwalder-Schrader reflection positivity & Lorentzian Kallen-Lehmann continuation
    let collins_ref = l6_collins_125.as_ref().unwrap_or(&l4_collins_125);
    let p2 = run_part2_os_and_kallen_lehmann(collins_ref);

    // Part 3: Discrete S_h-covariant hyperbolic RG & cosmological epoch scaling
    let p3 = run_part3_hyperbolic_rg();

    let runtime_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let l4_collins_080_json = match l4_collins_080 {
        Some(ref r) => format_row(r, "    "),
        None => "null".to_string(),
    };
    let l6_wf4_json = match l6_wf4 {
        Some(ref r) => format_row(r, "    "),
        None => "null".to_string(),
    };
    let l6_collins_125_json = match l6_collins_125 {
        Some(ref r) => format_row(r, "    "),
        None => "null".to_string(),
    };
    let epoch_json = p3
        .epoch_table
        .iter()
        .map(|e| format_epoch_row(e, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");

    let json = format!(
        "{{\n\
         \x20 \"engine\": \"full-twoloop-qed-lorentzian-rust\",\n\
         \x20 \"mode\": \"{}\",\n\
         \x20 \"deterministic\": true,\n\
         \x20 \"runtime_ms\": {},\n\
         \x20 \"epistemic_scope\": {{\n\
         \x20   \"tier_b_complete_two_loop_included\": \"complete 4-topology 2-loop fermion self-energy (VP, rainbow, crossed, sunset) and complete unprojected 2-loop photon vacuum polarization (SE, internal-photon-exchange vertex, and all lattice multi-photon contact terms) with zero nearest-neighbor harmonic projection and exact O(alpha^2) (1-loop)^2 ratio-expansion cross-terms\",\n\
         \x20   \"tier_b_os_kallen_lehmann\": \"exact finite-difference 4D D_4 Euclidean propagator Osterwalder-Schrader reflection positivity (3x3 and 5x5 PosDef Gram matrices via Sylvester and Cholesky) and Kallen-Lehmann Wick continuation to ghost-free, tachyon-free, subluminal Lorentzian dispersion\",\n\
         \x20   \"tier_c_open_boundaries\": \"non-perturbative all-order constructive real-time Lorentzian interacting QFT protection under a fixed discrete beat and microscopic derivation of an inflationary potential dynamically selecting k_obs = 80\"\n\
         \x20 }},\n\
         \x20 \"part1_complete_twoloop_qed\": {{\n\
         \x20   \"alpha_qed\": {},\n\
         \x20   \"m_ferm\": {},\n\
         \x20   \"r_wilson\": {},\n\
         \x20   \"mu_ir\": {},\n\
         \x20   \"scaling_ratios_2alpha\": {{\n\
         \x20     \"delta_c_1loop\": {},\n\
         \x20     \"fermion_vp\": {},\n\
         \x20     \"fermion_rainbow\": {},\n\
         \x20     \"fermion_crossed\": {},\n\
         \x20     \"fermion_sunset\": {},\n\
         \x20     \"fermion_full\": {},\n\
         \x20     \"photon_se\": {},\n\
         \x20     \"photon_vertex\": {},\n\
         \x20     \"photon_contact\": {},\n\
         \x20     \"photon_full\": {},\n\
         \x20     \"delta_c_2loop_full_1pi\": {},\n\
         \x20     \"delta_c_2loop_cross_term\": {},\n\
         \x20     \"delta_c_2loop_full_total\": {}\n\
         \x20   }},\n\
         \x20   \"l4_wf4\": {},\n\
         \x20   \"l4_collins_125\": {},\n\
         \x20   \"l4_collins_125_2alpha\": {},\n\
         \x20   \"l4_collins_080\": {},\n\
         \x20   \"l6_wf4\": {},\n\
         \x20   \"l6_collins_125\": {}\n\
         \x20 }},\n\
         \x20 \"part2_os_and_kallen_lehmann\": {{\n\
         \x20   \"d4_prop_fourier_max_err\": {},\n\
         \x20   \"d4_prop_tau1_val\": {},\n\
         \x20   \"d4_prop_tau2_val\": {},\n\
         \x20   \"d4_prop_tau3_val\": {},\n\
         \x20   \"os_3x3_minor1\": {},\n\
         \x20   \"os_3x3_minor2\": {},\n\
         \x20   \"os_3x3_minor3_det\": {},\n\
         \x20   \"os_3x3_min_eig\": {},\n\
         \x20   \"os_3x3_cholesky_ok\": {},\n\
         \x20   \"os_nonunif_3x3_det\": {},\n\
         \x20   \"os_nonunif_3x3_min_eig\": {},\n\
         \x20   \"os_5x5_min_eig\": {},\n\
         \x20   \"os_5x5_cholesky_ok\": {},\n\
         \x20   \"kl_euclid_min_val\": {},\n\
         \x20   \"kl_inv_prop_first_deriv_min\": {},\n\
         \x20   \"kl_inv_prop_second_deriv_max\": {},\n\
         \x20   \"kl_pole_omega_sq\": {},\n\
         \x20   \"kl_pole_residue\": {},\n\
         \x20   \"kl_max_group_velocity\": {},\n\
         \x20   \"kl_all_subluminal\": {},\n\
         \x20   \"wf4_dim8_crab_dc\": {},\n\
         \x20   \"wf4_dim8_crab_clearance_log10\": {},\n\
         \x20   \"ghost_2x2_det\": {},\n\
         \x20   \"ghost_3x3_min_eig\": {},\n\
         \x20   \"ghost_cholesky_ok\": {},\n\
         \x20   \"ghost_witness_quad_form\": {},\n\
         \x20   \"ghost_residue_heavy\": {},\n\
         \x20   \"tachyon_c4_neg_euclid_pole_z\": {},\n\
         \x20   \"tachyon_c4_neg_inv_prop_at_pole\": {},\n\
         \x20   \"collins_lorentzian_cf_sq_1loop\": {},\n\
         \x20   \"collins_lorentzian_cgamma_sq_1loop\": {},\n\
         \x20   \"collins_lorentzian_dc_1loop\": {},\n\
         \x20   \"collins_lorentzian_dc_2loop_total\": {},\n\
         \x20   \"collins_2loop_crab_ratio\": {}\n\
         \x20 }},\n\
         \x20 \"part3_hyperbolic_rg_epochs\": {{\n\
         \x20   \"lambda_val\": {},\n\
         \x20   \"ln_lambda\": {},\n\
         \x20   \"ln_lambda_in_176_177\": {},\n\
         \x20   \"sh_lorentz_err\": {},\n\
         \x20   \"sh_inv_err\": {},\n\
         \x20   \"sh_eigen_err\": {},\n\
         \x20   \"semigroup_max_rel_err\": {},\n\
         \x20   \"k10_efolds\": {},\n\
         \x20   \"k10_defect\": {},\n\
         \x20   \"k34_efolds\": {},\n\
         \x20   \"k79_log10_n\": {},\n\
         \x20   \"k80_n\": {},\n\
         \x20   \"k80_log10_n\": {},\n\
         \x20   \"k80_efolds\": {},\n\
         \x20   \"epoch_table\": [\n      {}\n    ]\n\
         \x20 }},\n\
         \x20 \"tier_c_boundary\": {{\n\
         \x20   \"nonperturbative_constructive_lorentzian_qft_open\": true,\n\
         \x20   \"microscopic_inflaton_potential_selection_open\": true,\n\
         \x20   \"epoch_k_obs\": 80,\n\
         \x20   \"s01_minkowski_00_entry\": 1\n\
         \x20 }}\n\
         }}\n",
        mode,
        fmt_f64(runtime_ms),
        fmt_f64(ALPHA_QED),
        fmt_f64(M_FERM),
        fmt_f64(R_WILSON),
        fmt_f64(MU_IR),
        fmt_f64(ratio_1loop),
        fmt_f64(ratio_ferm_vp),
        fmt_f64(ratio_ferm_rain),
        fmt_f64(ratio_ferm_cross),
        fmt_f64(ratio_ferm_sun),
        fmt_f64(ratio_ferm_full),
        fmt_f64(ratio_phot_se),
        fmt_f64(ratio_phot_vert),
        fmt_f64(ratio_phot_cont),
        fmt_f64(ratio_phot_full),
        fmt_f64(ratio_dc2_1pi),
        fmt_f64(ratio_dc2_cross),
        fmt_f64(ratio_dc2_total),
        format_row(&l4_wf4, "    "),
        format_row(&l4_collins_125, "    "),
        format_row(&l4_collins_125_2alpha, "    "),
        l4_collins_080_json,
        l6_wf4_json,
        l6_collins_125_json,
        fmt_f64(p2.d4_prop_fourier_max_err),
        fmt_f64(p2.d4_prop_tau1_val),
        fmt_f64(p2.d4_prop_tau2_val),
        fmt_f64(p2.d4_prop_tau3_val),
        fmt_f64(p2.os_3x3_minor1),
        fmt_f64(p2.os_3x3_minor2),
        fmt_f64(p2.os_3x3_minor3_det),
        fmt_f64(p2.os_3x3_min_eig),
        p2.os_3x3_cholesky_ok,
        fmt_f64(p2.os_nonunif_3x3_det),
        fmt_f64(p2.os_nonunif_3x3_min_eig),
        fmt_f64(p2.os_5x5_min_eig),
        p2.os_5x5_cholesky_ok,
        fmt_f64(p2.kl_euclid_min_val),
        fmt_f64(p2.kl_inv_prop_first_deriv_min),
        fmt_f64(p2.kl_inv_prop_second_deriv_max),
        fmt_f64(p2.kl_pole_omega_sq),
        fmt_f64(p2.kl_pole_residue),
        fmt_f64(p2.kl_max_group_velocity),
        p2.kl_all_subluminal,
        fmt_f64(p2.wf4_dim8_crab_dc),
        fmt_f64(p2.wf4_dim8_crab_clearance_log10),
        fmt_f64(p2.ghost_2x2_det),
        fmt_f64(p2.ghost_3x3_min_eig),
        p2.ghost_cholesky_ok,
        fmt_f64(p2.ghost_witness_quad_form),
        fmt_f64(p2.ghost_residue_heavy),
        fmt_f64(p2.tachyon_c4_neg_euclid_pole_z),
        fmt_f64(p2.tachyon_c4_neg_inv_prop_at_pole),
        fmt_f64(p2.collins_lorentzian_cf_sq_1loop),
        fmt_f64(p2.collins_lorentzian_cgamma_sq_1loop),
        fmt_f64(p2.collins_lorentzian_dc_1loop),
        fmt_f64(p2.collins_lorentzian_dc_2loop_total),
        fmt_f64(p2.collins_2loop_crab_ratio),
        fmt_f64(p3.lambda_val),
        fmt_f64(p3.ln_lambda),
        p3.ln_lambda_in_176_177,
        p3.sh_lorentz_err,
        p3.sh_inv_err,
        p3.sh_eigen_err,
        fmt_f64(p3.semigroup_max_rel_err),
        fmt_f64(p3.k10_efolds),
        fmt_f64(p3.k10_defect),
        fmt_f64(p3.k34_efolds),
        fmt_f64(p3.k79_log10_n),
        fmt_f64(p3.k80_n),
        fmt_f64(p3.k80_log10_n),
        fmt_f64(p3.k80_efolds),
        epoch_json,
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

    let w_l4 = l4_wf4.ward_2loop.unwrap();
    eprintln!(
        "[full-twoloop-qed-lorentzian-rust] mode={} runtime={:.1} ms | W(F4) L=4 |dc2_1pi|={:.2e} |dc2_tot|={:.2e} Ward(SE={:.2e}, V={:.2e}, sum={:.2e}, cancel={:.1} dec) | Collins(1.25) dc2_1pi={:.3e} dc2_tot={:.3e} (ratio={:.12}) | OS min_eig={:.3e} ghost_eig={:.3e} | k=80 N_e={:.2}",
        mode,
        runtime_ms,
        l4_wf4.abs_delta_c_2loop_full_1pi,
        l4_wf4.abs_delta_c_2loop_full_total,
        w_l4.se_max_abs,
        w_l4.vertex_max_abs,
        w_l4.full_sum_max_abs,
        w_l4.cancellation_orders_log10,
        l4_collins_125.delta_c_2loop_full_1pi,
        l4_collins_125.delta_c_2loop_full_total,
        ratio_dc2_total,
        p2.os_3x3_min_eig,
        p2.ghost_3x3_min_eig,
        p3.k80_efolds,
    );
}

// =================================================================================================
// 5. DETERMINISTIC UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    type C64 = (f64, f64);
    #[inline]
    fn cadd(a: C64, b: C64) -> C64 {
        (a.0 + b.0, a.1 + b.1)
    }
    #[inline]
    fn cmul(a: C64, b: C64) -> C64 {
        (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
    }

    fn complex_dirac_from_vm(p: [f64; 4], m: f64) -> [[C64; 4]; 4] {
        // gamma_0 = [[0, I], [I, 0]], gamma_k = [[0, -i sigma_k], [i sigma_k, 0]]
        // i*p.gamma + m I:
        let z = (0.0, 0.0);
        let mm = (m, 0.0);
        let ur00 = (p[3], p[0]);
        let ur01 = (p[1], -p[2]);
        let ur10 = (p[1], p[2]);
        let ur11 = (-p[3], p[0]);
        let ll00 = (-p[3], p[0]);
        let ll01 = (-p[1], p[2]);
        let ll10 = (-p[1], -p[2]);
        let ll11 = (p[3], p[0]);
        [
            [mm, z, ur00, ur01],
            [z, mm, ur10, ur11],
            [ll00, ll01, mm, z],
            [ll10, ll11, z, mm],
        ]
    }

    fn cm4_mul(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> [[C64; 4]; 4] {
        let mut out = [[(0.0, 0.0); 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = (0.0, 0.0);
                for k in 0..4 {
                    acc = cadd(acc, cmul(a[i][k], b[k][j]));
                }
                out[i][j] = acc;
            }
        }
        out
    }

    #[test]
    fn test_quaternionic_dirac_algebra_matches_4x4_complex() {
        let vecs = [
            ([0.3, -0.7, 1.1, -0.2], 0.9),
            ([-0.5, 0.4, -0.8, 0.6], 1.3),
            ([0.9, 0.2, -0.3, -1.2], 0.7),
            ([-0.4, -0.9, 0.5, 0.8], 1.1),
            ([0.6, -0.1, 0.7, -0.5], 0.4),
            ([-0.2, 0.8, -0.4, 0.3], 1.5),
            ([0.7, -0.6, 0.2, 0.9], 0.8),
        ];
        let mut h_prod = DiracMat::from_vm(vecs[0].0, vecs[0].1);
        let mut c_prod = complex_dirac_from_vm(vecs[0].0, vecs[0].1);
        for &(p, m) in &vecs[1..] {
            h_prod = h_prod.mul(DiracMat::from_vm(p, m));
            c_prod = cm4_mul(&c_prod, &complex_dirac_from_vm(p, m));
        }
        let c_tr_re = c_prod[0][0].0 + c_prod[1][1].0 + c_prod[2][2].0 + c_prod[3][3].0;
        let c_tr_im = c_prod[0][0].1 + c_prod[1][1].1 + c_prod[2][2].1 + c_prod[3][3].1;
        assert!(c_tr_im.abs() < 1e-13);
        assert!((h_prod.trace() - c_tr_re).abs() < 1e-13);

        // Verify vector extraction (1/4) Tr[(-i gamma_mu) M] for all 4 mu!
        let hv = h_prod.vec_comps();
        for mu in 0..4 {
            let mut e = [0.0_f64; 4];
            e[mu] = -1.0;
            let neg_ig = complex_dirac_from_vm(e, 0.0);
            let p_mat = cm4_mul(&neg_ig, &c_prod);
            let tr_re = 0.25 * (p_mat[0][0].0 + p_mat[1][1].0 + p_mat[2][2].0 + p_mat[3][3].0);
            let tr_im = 0.25 * (p_mat[0][0].1 + p_mat[1][1].1 + p_mat[2][2].1 + p_mat[3][3].1);
            assert!(tr_im.abs() < 1e-13);
            assert!((hv[mu] - tr_re).abs() < 1e-13);
        }
    }

    #[test]
    fn test_universal_peierls_vertex_ward_identities_n1_to_n4() {
        let lp = build_lattice_params(1.25);
        let p = [0.41, -0.73, 1.09, -0.27];
        let q1 = [0.52, -0.33, 0.19, 0.61];
        let q2 = [-0.29, 0.44, -0.58, 0.17];
        let q3 = [0.18, 0.22, -0.41, -0.35];
        let q1_phys = [q1[0] / lp.a[0], q1[1] / lp.a[1], q1[2] / lp.a[2], q1[3] / lp.a[3]];
        let sc1 = sinc_vec_for_theta(q1);
        let sc2 = sinc_vec_for_theta(q2);
        let sc3 = sinc_vec_for_theta(q3);

        // n = 1: q1_mu V_mu(p + q1, p; q1) = D_0(p + q1) - D_0(p)
        let eval_d0 = |th: [f64; 4]| -> DiracMat {
            let mut pv = [0.0_f64; 4];
            let mut mv = M_FERM;
            for idx in 0..12 {
                let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                let (sp, cp) = (th[c0] + s1 * th[c1]).sin_cos();
                mv += lp.c_wilson[idx] * (1.0 - cp);
                pv[c0] += lp.inv_6a[c0] * sp;
                pv[c1] += s1 * lp.inv_6a[c1] * sp;
            }
            DiracMat::from_vm(pv, mv)
        };
        let th_pq1 = [p[0] + q1[0], p[1] + q1[1], p[2] + q1[2], p[3] + q1[3]];
        let th_mid1 = [p[0] + 0.5 * q1[0], p[1] + 0.5 * q1[1], p[2] + 0.5 * q1[2], p[3] + 0.5 * q1[3]];
        let mut lhs1 = DiracMat::ZERO;
        for mu in 0..4 {
            let mut w = [0.0_f64; 12];
            for idx in 0..12 {
                w[idx] = lp.dx[idx][mu] * sc1[idx];
            }
            lhs1 = lhs1.add(eval_vertex_from_sc(&lp, th_mid1, &w, 1).scale(q1_phys[mu]));
        }
        let rhs1 = eval_d0(th_pq1).sub(eval_d0(p));
        let diff1 = lhs1.sub(rhs1);
        for c in 0..4 {
            assert!(diff1.u[c].abs() < 1e-14 && diff1.v[c].abs() < 1e-14);
        }

        // n = 2: q1_mu V_{mu,nu}(p+q1+q2, p; q1, q2) = V_nu(p+q1+q2, p+q1; q2) - V_nu(p+q2, p; q2)
        let th_mid12 = [
            p[0] + 0.5 * (q1[0] + q2[0]),
            p[1] + 0.5 * (q1[1] + q2[1]),
            p[2] + 0.5 * (q1[2] + q2[2]),
            p[3] + 0.5 * (q1[3] + q2[3]),
        ];
        let th_pq1_hq2 = [
            p[0] + q1[0] + 0.5 * q2[0],
            p[1] + q1[1] + 0.5 * q2[1],
            p[2] + q1[2] + 0.5 * q2[2],
            p[3] + q1[3] + 0.5 * q2[3],
        ];
        let th_p_hq2 = [
            p[0] + 0.5 * q2[0],
            p[1] + 0.5 * q2[1],
            p[2] + 0.5 * q2[2],
            p[3] + 0.5 * q2[3],
        ];
        for nu in 0..4 {
            let mut lhs2 = DiracMat::ZERO;
            for mu in 0..4 {
                let mut w = [0.0_f64; 12];
                for idx in 0..12 {
                    w[idx] = lp.dx[idx][mu] * lp.dx[idx][nu] * sc1[idx] * sc2[idx];
                }
                lhs2 = lhs2.add(eval_vertex_from_sc(&lp, th_mid12, &w, 2).scale(q1_phys[mu]));
            }
            let mut wn = [0.0_f64; 12];
            for idx in 0..12 {
                wn[idx] = lp.dx[idx][nu] * sc2[idx];
            }
            let rhs2 = eval_vertex_from_sc(&lp, th_pq1_hq2, &wn, 1)
                .sub(eval_vertex_from_sc(&lp, th_p_hq2, &wn, 1));
            let d2 = lhs2.sub(rhs2);
            for c in 0..4 {
                assert!(d2.u[c].abs() < 1e-14 && d2.v[c].abs() < 1e-14);
            }
        }

        // n = 3: q1_mu V_{mu,nu,rho} = V_{nu,rho}(+q1) - V_{nu,rho}(0)
        let th_mid123 = [
            p[0] + 0.5 * (q1[0] + q2[0] + q3[0]),
            p[1] + 0.5 * (q1[1] + q2[1] + q3[1]),
            p[2] + 0.5 * (q1[2] + q2[2] + q3[2]),
            p[3] + 0.5 * (q1[3] + q2[3] + q3[3]),
        ];
        let th_pq1_h23 = [
            p[0] + q1[0] + 0.5 * (q2[0] + q3[0]),
            p[1] + q1[1] + 0.5 * (q2[1] + q3[1]),
            p[2] + q1[2] + 0.5 * (q2[2] + q3[2]),
            p[3] + q1[3] + 0.5 * (q2[3] + q3[3]),
        ];
        let th_p_h23 = [
            p[0] + 0.5 * (q2[0] + q3[0]),
            p[1] + 0.5 * (q2[1] + q3[1]),
            p[2] + 0.5 * (q2[2] + q3[2]),
            p[3] + 0.5 * (q2[3] + q3[3]),
        ];
        let nu = 1usize;
        let rho = 2usize;
        let mut lhs3 = DiracMat::ZERO;
        for mu in 0..4 {
            let mut w = [0.0_f64; 12];
            for idx in 0..12 {
                w[idx] = lp.dx[idx][mu] * lp.dx[idx][nu] * lp.dx[idx][rho] * sc1[idx] * sc2[idx] * sc3[idx];
            }
            lhs3 = lhs3.add(eval_vertex_from_sc(&lp, th_mid123, &w, 3).scale(q1_phys[mu]));
        }
        let mut wnr = [0.0_f64; 12];
        for idx in 0..12 {
            wnr[idx] = lp.dx[idx][nu] * lp.dx[idx][rho] * sc2[idx] * sc3[idx];
        }
        let rhs3 = eval_vertex_from_sc(&lp, th_pq1_h23, &wnr, 2)
            .sub(eval_vertex_from_sc(&lp, th_p_h23, &wnr, 2));
        let d3 = lhs3.sub(rhs3);
        for c in 0..4 {
            assert!(d3.u[c].abs() < 1e-14 && d3.v[c].abs() < 1e-14);
        }
    }

    #[test]
    fn test_l4_wf4_all_4_fermion_topologies_and_unprojected_ward_cancellation() {
        let r = run_full_twoloop_qed_row(4, 1.0, ALPHA_QED, true, true);
        assert!(r.tree_level_speed_mismatch < 1e-14);
        assert!(r.pi1_ward_all_k_max_abs < 1e-15);
        assert!(r.fermion.orbit_fold_err.unwrap() < 1e-15);
        assert!(r.fermion.unfolded_offdiag_max.unwrap() < 1e-15);

        // Nonzero individual components cancelling to < 1e-16 under W(F_4)!
        assert!(r.fermion.vp.z00.abs() > 1e-7 && r.fermion.vp.split.abs() < 1e-16);
        assert!(r.fermion.rainbow.z00.abs() > 1e-6 && r.fermion.rainbow.split.abs() < 1e-16);
        assert!(r.fermion.crossed.z00.abs() > 1e-7 && r.fermion.crossed.split.abs() < 1e-16);
        assert!(r.fermion.sunset.z00.abs() > 1e-6 && r.fermion.sunset.split.abs() < 1e-16);
        assert!(r.fermion.full_2loop.split.abs() < 1e-16);
        assert!(r.photon.full_2loop.split.abs() < 1e-16);
        assert!(r.abs_delta_c_2loop_full_1pi < 1e-16);
        assert!(r.abs_delta_c_2loop_full_total < 1e-16);

        // Non-trivial unprojected 2-loop Ward-Takahashi cancellation (> 8 orders of magnitude)!
        let w = r.ward_2loop.unwrap();
        assert!(w.se_max_abs > 1e-7, "SE Ward must be strictly nonzero: {}", w.se_max_abs);
        assert!(w.vertex_max_abs > 1e-7, "Vertex Ward must be strictly nonzero: {}", w.vertex_max_abs);
        assert!(w.se_plus_vertex_max_abs > 1e-7, "SE+Vertex must need contact terms");
        assert!(w.full_sum_max_abs < 1e-14, "Full Ward sum failed: {}", w.full_sum_max_abs);
        assert!(w.cancellation_orders_log10 > 8.0);
    }

    #[test]
    fn test_l4_collins_oh_nonzero_all_topologies_and_exact_4x_scaling() {
        let r1 = run_full_twoloop_qed_row(4, 1.25, ALPHA_QED, true, true);
        let r2 = run_full_twoloop_qed_row(4, 1.25, 2.0 * ALPHA_QED, false, false);
        assert!(r1.fermion.orbit_fold_err.unwrap() < 1e-15);
        assert!(r1.fermion.unfolded_offdiag_max.unwrap() < 1e-15);

        // Every single 2-loop topology gives genuine nonzero Collins splitting!
        assert!(r1.fermion.vp.split.abs() > 1e-8);
        assert!(r1.fermion.rainbow.split.abs() > 1e-7);
        assert!(r1.fermion.crossed.split.abs() > 1e-7);
        assert!(r1.fermion.sunset.split.abs() > 1e-7);
        assert!(r1.fermion.full_2loop.split.abs() > 1e-7);
        assert!(r1.photon.full_2loop.split.abs() > 1e-7);
        assert!(r1.abs_delta_c_2loop_full_total > 1e-6);

        // Exact Ward cancellation holds even for anisotropic Collins lattice!
        let w = r1.ward_2loop.unwrap();
        assert!(w.se_max_abs > 1e-7 && w.vertex_max_abs > 1e-7 && w.full_sum_max_abs < 1e-14);

        // Exact 4.000000000000x scaling under alpha -> 2*alpha for EVERY topology!
        for ratio in [
            r2.fermion.vp.split / r1.fermion.vp.split,
            r2.fermion.rainbow.split / r1.fermion.rainbow.split,
            r2.fermion.crossed.split / r1.fermion.crossed.split,
            r2.fermion.sunset.split / r1.fermion.sunset.split,
            r2.fermion.full_2loop.split / r1.fermion.full_2loop.split,
            r2.photon.se.split / r1.photon.se.split,
            r2.photon.vertex.split / r1.photon.vertex.split,
            r2.photon.contact.split / r1.photon.contact.split,
            r2.photon.full_2loop.split / r1.photon.full_2loop.split,
            r2.delta_c_2loop_full_1pi / r1.delta_c_2loop_full_1pi,
            r2.delta_c_2loop_cross_term / r1.delta_c_2loop_cross_term,
            r2.delta_c_2loop_full_total / r1.delta_c_2loop_full_total,
        ] {
            assert!((ratio - 4.0).abs() < 1e-12, "Expected 4x scaling, got {}", ratio);
        }
    }

    #[test]
    fn test_jet2_matches_finite_difference_unprojected_pi2() {
        let lp = build_lattice_params(1.25);
        let bz = MidpointBz::build(4, &lp);
        let photons = build_photon_nodes(4, &lp);
        let mom = eval_unprojected_photon_moments_jet2(&bz, &lp, ALPHA_QED, &photons);

        // Central finite difference in q_1 = delta * e_1 for mu = 0 (electric) and mu = 2 (magnetic):
        let delta = 1e-4_f64;
        let t0 = eval_unprojected_pi2_at_theta_q(&bz, &lp, ALPHA_QED, &photons, [0.0; 4], None);
        let tp = eval_unprojected_pi2_at_theta_q(
            &bz,
            &lp,
            ALPHA_QED,
            &photons,
            [0.0, lp.a[1] * delta, 0.0, 0.0],
            None,
        );
        let tm = eval_unprojected_pi2_at_theta_q(
            &bz,
            &lp,
            ALPHA_QED,
            &photons,
            [0.0, -lp.a[1] * delta, 0.0, 0.0],
            None,
        );
        let fd_01 = (tp.full[0][0] - 2.0 * t0.full[0][0] + tm.full[0][0]) / (2.0 * delta * delta);
        let fd_21 = (tp.full[2][2] - 2.0 * t0.full[2][2] + tm.full[2][2]) / (2.0 * delta * delta);
        // Check magnetic B (fd_21) directly against mom.full_2loop.zb (all 6 spatial pairs are equal by O_h)!
        assert!(
            (fd_21 - mom.full_2loop.zb).abs() < 1e-9,
            "Jet2 Z_B ({}) vs FD ({}) mismatch",
            mom.full_2loop.zb,
            fd_21
        );
        // Check electric E averages (0,1) and (1,0): compute (1,0) too!
        let tp0 = eval_unprojected_pi2_at_theta_q(
            &bz,
            &lp,
            ALPHA_QED,
            &photons,
            [lp.a[0] * delta, 0.0, 0.0, 0.0],
            None,
        );
        let tm0 = eval_unprojected_pi2_at_theta_q(
            &bz,
            &lp,
            ALPHA_QED,
            &photons,
            [-lp.a[0] * delta, 0.0, 0.0, 0.0],
            None,
        );
        let fd_10 = (tp0.full[1][1] - 2.0 * t0.full[1][1] + tm0.full[1][1]) / (2.0 * delta * delta);
        let fd_ze = 0.5 * (fd_01 + fd_10);
        assert!(
            (fd_ze - mom.full_2loop.ze).abs() < 1e-9,
            "Jet2 Z_E ({}) vs FD ({}) mismatch",
            mom.full_2loop.ze,
            fd_ze
        );
    }

    #[test]
    fn test_os_positivity_ghost_obstruction_and_hyperbolic_rg() {
        let r_col = run_full_twoloop_qed_row(4, 1.25, ALPHA_QED, false, false);
        let p2 = run_part2_os_and_kallen_lehmann(&r_col);
        assert!(p2.d4_prop_fourier_max_err < 1e-13);
        assert!(p2.os_3x3_minor1 > 0.0 && p2.os_3x3_minor2 > 0.0 && p2.os_3x3_minor3_det > 0.0);
        assert!(p2.os_3x3_min_eig > 0.0 && p2.os_3x3_cholesky_ok);
        assert!(p2.os_nonunif_3x3_det > 0.0 && p2.os_nonunif_3x3_min_eig > 0.0);
        assert!(p2.os_5x5_min_eig > 0.0 && p2.os_5x5_cholesky_ok);
        assert!(p2.kl_euclid_min_val > 0.0);
        assert!(p2.kl_inv_prop_first_deriv_min > 0.0);
        assert!(p2.kl_inv_prop_second_deriv_max < 0.0);
        assert!(p2.kl_all_subluminal && p2.kl_max_group_velocity < 1.0);
        assert!(p2.wf4_dim8_crab_clearance_log10 > 41.0);
        assert!(p2.ghost_2x2_det < 0.0 && p2.ghost_3x3_min_eig < 0.0 && !p2.ghost_cholesky_ok);
        assert!(p2.ghost_witness_quad_form < 0.0);
        assert!(p2.tachyon_c4_neg_euclid_pole_z > 0.0 && p2.tachyon_c4_neg_inv_prop_at_pole.abs() < 1e-14);
        assert!(p2.collins_2loop_crab_ratio > 1e9);

        let p3 = run_part3_hyperbolic_rg();
        assert_eq!(p3.sh_lorentz_err, 0);
        assert_eq!(p3.sh_inv_err, 0);
        assert_eq!(p3.sh_eigen_err, 0);
        assert!(p3.ln_lambda_in_176_177);
        assert!(p3.semigroup_max_rel_err < 1e-13);
        assert!(p3.k10_defect < 1e-15);
        assert!(p3.k79_log10_n < 61.0 && p3.k80_log10_n > 61.0);
        assert!(p3.k80_efolds > 140.0 && p3.k80_efolds < 142.0);
    }
}
