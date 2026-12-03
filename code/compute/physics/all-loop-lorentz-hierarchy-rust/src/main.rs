// =================================================================================================
// ALL-LOOP W(F_4) LORENTZ PROTECTION, TWO-LOOP INTERACTING D_4 LATTICE QED, W(F_4) INVARIANT
// POLYNOMIAL CLASSIFICATION & EXACT O^+(4,1; Z[sqrt(2)]) EXPONENTIAL SCALE-HIERARCHY ENGINE
// =================================================================================================
//
// Zero external crates (pure Rust std), strictly deterministic (zero PRNG),
// CLI: --mode smoke|full --out <path>
//
// Scientific components:
//   1. Part 1: Explicit 2-loop interacting lattice QED skeleton on 4D D_4* (W(F_4) a_t = 1.0 vs
//      Collins O_h-foliation negative control a_t in {0.8, 1.25} at L = 8 and full-mode L = 12):
//        - Scope qualification: evaluates the gauge-invariant 2-loop vacuum-polarization fermion
//          insertion (Sigma^{(2)}_{VP}) plus the nearest-neighbor-projected Peierls-gauged
//          effective-action photon 2-loop skeleton, together with the exact O(alpha^2) (1-loop)^2
//          ratio-expansion cross-terms (delta_c_2loop_total = delta_c_2loop_1pi + cross_term).
//          Omits 2-loop rainbow, crossed, and sunset fermion diagrams and non-projected internal
//          photon vertex exchange (Tier C beyond this skeleton, while all-order W(F_4) invariance
//          applies by Lean Theorem 2 whenever the full regulator preserves W(F_4)).
//        - Exact 1-loop photon vacuum polarization tensor Pi^{(1)}_{al,be}(k) evaluated across all
//          O_h x {+/-1}_0 orbits of the full 4D periodic photon torus k in [-L/2..L/2]^4 (never
//          identifying temporal index 0 with spatial {1, 2, 3}). Continuum |Pi^{(1)}(0)| vanishes
//          exponentially with finite lattice size L (1.03e-6 at L = 8 -> 5.73e-9 at L = 12, ~180x
//          decay from finite-volume midpoint quadrature of a total derivative), while discrete
//          finite-difference Ward identities |k_al Pi^{(1)}_{al,be}(k)| hold to < 1e-16 at all
//          nonzero photon momenta in the 4D Brillouin zone.
//        - Exact 2-loop vacuum-polarization-dressed fermion self-energy Sigma^{(2)}_{VP}(p)
//          inserting D^{(1)}_{al,be}(k) = -D^{(0)}(k)^2 Pi^{(1)}_{al,be}(k) with conserved Peierls
//          1-photon and 2-photon seagull vertices and exact Jet1 momentum differentiation.
//        - Exact 2-loop nearest-neighbor-projected Peierls-gauged effective-action photon vacuum
//          polarization Pi^{(2)}_{SE+V}(q) built from the exact 1-loop fermion self-energy
//          Sigma^{(1)}(k) projected onto orthogonal D_4 root harmonics, analytically differentiated
//          via exact (Jet1 x Jet2) dual numbers, verifying exact 2-loop discrete torus Ward
//          identities |Pi^{(2)}_{aa}(q^{(a)})| < 1e-15 and |q_al Pi^{(2)}_{al,be}| < 1e-15.
//        - Under W(F_4) (a_t = 1.0): 1-loop |Delta c^{(1)}| < 1e-15, pure 2-loop
//          |Delta c^{(2)}_{1PI}| < 1e-15, and total O(alpha^2) |Delta c^{(2)}_{total}| < 1e-15 all
//          vanish to machine precision!
//        - Under Collins O_h (a_t = 1.25): 1-loop Delta c^{(1)} = O(alpha), pure 2-loop
//          Delta c^{(2)}_{1PI} = O(alpha^2), and full O(alpha^2) Delta c^{(2)}_{total} = O(alpha^2)
//          (including (1-loop)^2 ratio-expansion cross-terms) are strictly nonzero, with exact
//          4.000000000000x alpha^2 scaling verified under alpha -> 2 * alpha!
//   2. Part 2: Exact Coxeter construction of ALL |W(F_4)| = 1,152 exact 4x4 group elements from
//      the 4 simple F_4 reflections (exact integer 2*M arithmetic), exact Reynolds projection
//      operators R_d = (1/|G|) sum_{g in G} Sym^d(g) for d = 2 (dim 10), d = 4 (dim 35), and
//      d = 6 (dim 84) verifying rank(R_2) = 1, rank(R_4^{F_4}) = 1 (vs rank(R_4^{B_4}) = 2 on Z^4),
//      and rank(R_6^{F_4}) = 2 (first anisotropic invariant I_6(k) = sum_{r in D_4^+} (r.k)^6
//      - (15/2) ||k||^6), deterministic 100-point S^3 orbit audit over all 1,152 group elements,
//      and Wick-rotated dim-8 O((E/M_Pl)^4) astrophysical clearance with exact Jacob-Piran
//      (n + 1) / 2 group-velocity prefactors (> 40 orders of magnitude across Crab Nebula,
//      Fermi-LAT GRB 090510, and LHAASO 2024 GRB 221009A).
//   3. Part 3: Exact i128 Z[sqrt(2)] O^+(4,1; Z[sqrt(2)]) radial horosphere-scaling boost S_h
//      with eigenvalue lambda = 3 + 2 sqrt(2) on v_inf = (1, 0, 0, 0, 1). As an exact H^4 isometry,
//      S_h preserves intrinsic bulk cell curvature eta_0 = arccosh(3) while generating the exact
//      exponential horospheric wavelength-to-step scale ratio N = lambda^k (S_h^{-1} T_a S_h
//      shrinks horospheric step size by lambda^{-1} per radial layer). Exact Pell-Lucas tower
//      k = 0..10 in i128 and log10-exact up to k = 80, bridged by scale-matching N = lambda^k to
//      H^4 geodesic rhombus holonomy Theta(eta_0 / lambda^k) and Lichnerowicz defect delta c^2(k)
//      (k = 0 gives O(1) > 1/3, k = 10 gives lambda^10 > 4.52e7 and delta c^2 < 1e-15, and
//      k = 80 gives lambda^80 > 1.75e61 > 10^{61}).
// =================================================================================================

use std::collections::{BTreeSet, VecDeque};
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. CONSTANTS, D_4 ROOTS, DUAL JETS & EXACT i128 Z[sqrt(2)] PRIMITIVES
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

/// Sparse representation (c0, c1, sgn1) of each positive D_4 root: r[c0] = +1, r[c1] = sgn1.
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

/// For each axis al in 0..4, the 6 root indices touching al with their sign r[al] in {+1, -1}.
const D4_AXIS_ROOTS: [[(usize, f64); 6]; 4] = [
    [(0, 1.0), (1, 1.0), (2, 1.0), (3, 1.0), (4, 1.0), (5, 1.0)],
    [(0, 1.0), (1, -1.0), (6, 1.0), (7, 1.0), (8, 1.0), (9, 1.0)],
    [(2, 1.0), (3, -1.0), (6, 1.0), (7, -1.0), (10, 1.0), (11, 1.0)],
    [(4, 1.0), (5, -1.0), (8, 1.0), (9, -1.0), (10, 1.0), (11, -1.0)],
];

/// For pair al < be, the 2 root indices touching both al and be with r[al]*r[be] in {+1, -1}.
#[inline]
const fn d4_pair_roots(al: usize, be: usize) -> [(usize, f64); 2] {
    match (al, be) {
        (0, 1) => [(0, 1.0), (1, -1.0)],
        (0, 2) => [(2, 1.0), (3, -1.0)],
        (0, 3) => [(4, 1.0), (5, -1.0)],
        (1, 2) => [(6, 1.0), (7, -1.0)],
        (1, 3) => [(8, 1.0), (9, -1.0)],
        _ => [(10, 1.0), (11, -1.0)],
    }
}

const ALPHA_QED: f64 = 1.0 / 137.0;
const M_FERM: f64 = 2.5;
const R_WILSON: f64 = 1.0;
const MU_IR: f64 = 2.5;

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

/// First-order exact dual number c0 + c1 * eps (eps^2 = 0).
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

/// Second-order exact jet c0 + c1 * q + c2 * q^2 (q^3 = 0).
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

/// Bivariate dual jet v0 + eps * v1 (eps^2 = 0) with Jet2 entries for exact 2-loop d/d(eps) of Pi(q).
#[derive(Clone, Copy, Debug, Default)]
struct EpsJet2 {
    v0: Jet2,
    v1: Jet2,
}

impl EpsJet2 {
    const ZERO: EpsJet2 = EpsJet2 {
        v0: Jet2::ZERO,
        v1: Jet2::ZERO,
    };

    #[inline]
    const fn new(v0: Jet2, v1: Jet2) -> Self {
        Self { v0, v1 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            v0: self.v0.add(o.v0),
            v1: self.v1.add(o.v1),
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            v0: self.v0.sub(o.v0),
            v1: self.v1.sub(o.v1),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            v0: self.v0.mul(o.v0),
            v1: self.v0.mul(o.v1).add(self.v1.mul(o.v0)),
        }
    }

    #[inline]
    fn scale_f64(self, s: f64) -> Self {
        Self {
            v0: self.v0.scale(s),
            v1: self.v1.scale(s),
        }
    }

    #[inline]
    fn inv(self) -> Self {
        let i0 = self.v0.inv();
        let i1 = self.v1.mul(i0).mul(i0).scale(-1.0);
        Self { v0: i0, v1: i1 }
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
    const fn of_int(k: i128) -> Self {
        Self { a: k, b: 0 }
    }

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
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
// 1. PART 1: EXPLICIT TWO-LOOP INTERACTING LATTICE QED ON 4D D_4* (W(F_4) vs COLLINS O_h)
// =================================================================================================

#[derive(Clone, Debug)]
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
    let w_ts = 1.0 / (3.0 * a_t * a_t);
    let w_ss = 0.5 * (1.0 / (a_s * a_s) - w_ts);
    assert!(w_ts > 0.0 && w_ss > 0.0, "link weights must be positive");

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
        tree_err,
    }
}

/// Precomputed fermion midpoint Brillouin-zone tables for zero-trig inner loops.
struct MidpointBzCache {
    l: usize,
    angles: Vec<f64>,
    p_vec: Vec<[f64; 4]>,
    m_val: Vec<f64>,
    inv_d: Vec<f64>,
    sp_th: Vec<[f64; 12]>,
    cp_th: Vec<[f64; 12]>,
}

impl MidpointBzCache {
    fn build(l: usize, lp: &LatticeParams) -> Self {
        let step = 2.0 * PI / (l as f64);
        let mut angles = vec![0.0_f64; l];
        for n in 0..l {
            angles[n] = ((n as f64) + 0.5) * step - PI;
        }
        let n_tot = l * l * l * l;
        let mut p_vec = vec![[0.0_f64; 4]; n_tot];
        let mut m_val = vec![0.0_f64; n_tot];
        let mut inv_d = vec![0.0_f64; n_tot];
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
                        let t3 = angles[n3];
                        let mut p = [0.0_f64; 4];
                        let mut m = M_FERM;
                        let mut s_arr = [0.0_f64; 12];
                        let mut c_arr = [0.0_f64; 12];
                        for idx in 0..12 {
                            let r = POS_D4_ROOTS[idx];
                            let phi = (r[0] as f64) * t0
                                + (r[1] as f64) * t1
                                + (r[2] as f64) * t2
                                + (r[3] as f64) * t3;
                            let (sp, cp) = phi.sin_cos();
                            s_arr[idx] = sp;
                            c_arr[idx] = cp;
                            m += lp.c_wilson[idx] * (1.0 - cp);
                            for mu in 0..4 {
                                if r[mu] != 0 {
                                    p[mu] += ((r[mu] as f64) * lp.inv_6a[mu]) * sp;
                                }
                            }
                        }
                        p_vec[flat] = p;
                        m_val[flat] = m;
                        inv_d[flat] = 1.0 / (dot4(&p, &p) + m * m);
                        sp_th[flat] = s_arr;
                        cp_th[flat] = c_arr;
                        flat += 1;
                    }
                }
            }
        }
        Self {
            l,
            angles,
            p_vec,
            m_val,
            inv_d,
            sp_th,
            cp_th,
        }
    }
}

#[inline]
fn trace_bubble_scalar_with_inv_d(
    v1p: &[f64; 4],
    v1m: f64,
    p1: &[f64; 4],
    m1: f64,
    inv_d1: f64,
    v2p: &[f64; 4],
    v2m: f64,
    p2: &[f64; 4],
    m2: f64,
    inv_d2: f64,
) -> f64 {
    let ab = dot4(v1p, p1);
    let ac = dot4(v1p, v2p);
    let ad = dot4(v1p, p2);
    let bc = dot4(p1, v2p);
    let bd = dot4(p1, p2);
    let cd = dot4(v2p, p2);
    let t4 = ab * cd - ac * bd + ad * bc;
    let t2 = v2m * m2 * ab - m1 * m2 * ac + m1 * v2m * ad + v1m * m2 * bc
        - v1m * v2m * bd
        + v1m * m1 * cd;
    4.0 * (t4 + t2 + v1m * m1 * v2m * m2) * inv_d1 * inv_d2
}

#[inline]
fn trace_seagull_scalar_with_inv_d(
    vpp: &[f64; 4],
    vpm: f64,
    p: &[f64; 4],
    m: f64,
    inv_d: f64,
) -> f64 {
    4.0 * (dot4(vpp, p) + vpm * m) * inv_d
}

/// Evaluate exact 1-loop 4x4 vacuum polarization tensor Pi^{(1)}_{al,be}(q) at discrete torus shift m.
fn eval_one_loop_pi_tensor_at_m(
    cache: &MidpointBzCache,
    lp: &LatticeParams,
    alpha: f64,
    m_shift: [i32; 4],
) -> [[f64; 4]; 4] {
    let l = cache.l;
    let l_i32 = l as i32;
    let step = 2.0 * PI / (l as f64);
    let e_sq = 4.0 * PI * alpha;
    let inv_v = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    // Precompute q-dependent sinc and half-angle trig tables for the 12 D_4 roots.
    let mut sc = [0.0_f64; 12];
    let mut sc2 = [0.0_f64; 12];
    let mut sh_q = [0.0_f64; 12];
    let mut ch_q = [0.0_f64; 12];
    for idx in 0..12 {
        let r = POS_D4_ROOTS[idx];
        let phi_q = step
            * ((r[0] * m_shift[0] + r[1] * m_shift[1] + r[2] * m_shift[2] + r[3] * m_shift[3])
                as f64);
        let s = sinc_scalar(0.5 * phi_q);
        sc[idx] = s;
        sc2[idx] = s * s;
        let (sh, ch) = (0.5 * phi_q).sin_cos();
        sh_q[idx] = sh;
        ch_q[idx] = ch;
    }

    // Precompute scaled root constants outside the 4D loop.
    let mut sc_w = [0.0_f64; 12];
    let mut sc2_w = [0.0_f64; 12];
    let mut sc_p0 = [0.0_f64; 12];
    let mut sc_p1 = [0.0_f64; 12];
    let mut sc2_p0 = [0.0_f64; 12];
    let mut sc2_p1 = [0.0_f64; 12];
    for idx in 0..12 {
        let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
        sc_w[idx] = sc[idx] * lp.c_wilson[idx];
        sc2_w[idx] = sc2[idx] * lp.c_wilson[idx];
        sc_p0[idx] = sc[idx] * lp.inv_6a[c0];
        sc_p1[idx] = sc[idx] * s1 * lp.inv_6a[c1];
        sc2_p0[idx] = -sc2[idx] * lp.inv_6a[c0];
        sc2_p1[idx] = -sc2[idx] * s1 * lp.inv_6a[c1];
    }

    // Modular shifted index tables for each axis.
    let mut sh_idx = [vec![0usize; l], vec![0usize; l], vec![0usize; l], vec![0usize; l]];
    for mu in 0..4 {
        for n in 0..l {
            let s = ((n as i32) + m_shift[mu]).rem_euclid(l_i32) as usize;
            sh_idx[mu][n] = s;
        }
    }

    // Exact sign folding on any axis mu with m_shift[mu] == 0:
    // under theta_mu -> -theta_mu, Pi_{al,be} transforms by sgn(mu,al)*sgn(mu,be), so any pair
    // (al,be) with odd parity in a zero-shift axis vanishes identically and even pairs double.
    let half = l / 2;
    let r0 = if m_shift[0] == 0 { half..l } else { 0..l };
    let r1 = if m_shift[1] == 0 { half..l } else { 0..l };
    let r2 = if m_shift[2] == 0 { half..l } else { 0..l };
    let r3 = if m_shift[3] == 0 { half..l } else { 0..l };
    let fold_mult = (if m_shift[0] == 0 { 2.0 } else { 1.0 })
        * (if m_shift[1] == 0 { 2.0 } else { 1.0 })
        * (if m_shift[2] == 0 { 2.0 } else { 1.0 })
        * (if m_shift[3] == 0 { 2.0 } else { 1.0 });

    let mut active_pair = [[true; 4]; 4];
    for al in 0..4 {
        for be in al..4 {
            if al != be && (m_shift[al] == 0 || m_shift[be] == 0) {
                active_pair[al][be] = false;
            }
        }
    }

    let mut pi_acc = [[0.0_f64; 4]; 4];
    let l2 = l * l;
    let l3 = l2 * l;

    for n0 in r0.clone() {
        let q0 = sh_idx[0][n0] * l3;
        let p0_base = n0 * l3;
        for n1 in r1.clone() {
            let q1 = q0 + sh_idx[1][n1] * l2;
            let p1_base = p0_base + n1 * l2;
            for n2 in r2.clone() {
                let q2 = q1 + sh_idx[2][n2] * l;
                let p2_base = p1_base + n2 * l;
                for n3 in r3.clone() {
                    let p_idx = p2_base + n3;
                    let q_idx = q2 + sh_idx[3][n3];

                    let p0 = &cache.p_vec[p_idx];
                    let m0 = cache.m_val[p_idx];
                    let inv_d0 = cache.inv_d[p_idx];
                    let pq = &cache.p_vec[q_idx];
                    let mq = cache.m_val[q_idx];
                    let inv_dq = cache.inv_d[q_idx];
                    let sp_th = &cache.sp_th[p_idx];
                    let cp_th = &cache.cp_th[p_idx];

                    let mut sm = [0.0_f64; 12];
                    let mut cm = [0.0_f64; 12];
                    for idx in 0..12 {
                        sm[idx] = sp_th[idx] * ch_q[idx] + cp_th[idx] * sh_q[idx];
                        cm[idx] = cp_th[idx] * ch_q[idx] - sp_th[idx] * sh_q[idx];
                    }

                    let mut vp = [[0.0_f64; 4]; 4];
                    let mut vm = [0.0_f64; 4];
                    for al in 0..4 {
                        let a_al = lp.a[al];
                        let mut vpa = [0.0_f64; 4];
                        let mut vma = 0.0_f64;
                        for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                            let (c0, c1, _) = D4_ROOT_SPARSE[idx];
                            let d = a_al * s_al;
                            vma += d * sc_w[idx] * sm[idx];
                            let dc = d * cm[idx];
                            vpa[c0] += dc * sc_p0[idx];
                            vpa[c1] += dc * sc_p1[idx];
                        }
                        vp[al] = vpa;
                        vm[al] = vma;
                    }

                    for al in 0..4 {
                        let a_al = lp.a[al];
                        for be in al..4 {
                            if !active_pair[al][be] {
                                continue;
                            }
                            let bub = trace_bubble_scalar_with_inv_d(
                                &vp[al], vm[al], pq, mq, inv_dq, &vp[be], vm[be], p0, m0, inv_d0,
                            );
                            let mut vpp = [0.0_f64; 4];
                            let mut vpm = 0.0_f64;
                            if al == be {
                                let aa = a_al * a_al;
                                for &(idx, _) in &D4_AXIS_ROOTS[al] {
                                    let (c0, c1, _) = D4_ROOT_SPARSE[idx];
                                    vpm += aa * sc2_w[idx] * cp_th[idx];
                                    let ds = aa * sp_th[idx];
                                    vpp[c0] += ds * sc2_p0[idx];
                                    vpp[c1] += ds * sc2_p1[idx];
                                }
                            } else {
                                let ab = a_al * lp.a[be];
                                for &(idx, s_ab) in &d4_pair_roots(al, be) {
                                    let (c0, c1, _) = D4_ROOT_SPARSE[idx];
                                    let sab = ab * s_ab;
                                    vpm += sab * sc2_w[idx] * cp_th[idx];
                                    let ds = sab * sp_th[idx];
                                    vpp[c0] += ds * sc2_p0[idx];
                                    vpp[c1] += ds * sc2_p1[idx];
                                }
                            }
                            let sea = trace_seagull_scalar_with_inv_d(&vpp, vpm, p0, m0, inv_d0);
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
            let v = pi_acc[al][be] * fold_mult * inv_v;
            pi[al][be] = v;
            pi[be][al] = v;
        }
    }
    pi
}

/// Canonicalize a 4-vector under ONLY spatial O_h x {+/-1}_0 (NEVER swapping temporal 0 with spatial {1,2,3}!).
/// Returns (canonical_rep, perm_to_orig, signs) such that orig[perm[i]] = signs[i] * rep[i].
fn canonicalize_oh_t(m: [i32; 4]) -> ([i32; 4], [usize; 4], [f64; 4]) {
    let s0 = if m[0] < 0 { -1.0 } else { 1.0 };
    let a0 = m[0].abs();

    let mut sp = [
        (m[1].abs(), 1usize, if m[1] < 0 { -1.0 } else { 1.0 }),
        (m[2].abs(), 2usize, if m[2] < 0 { -1.0 } else { 1.0 }),
        (m[3].abs(), 3usize, if m[3] < 0 { -1.0 } else { 1.0 }),
    ];
    // Deterministic 3-element sort network
    if sp[0].0 > sp[1].0 {
        sp.swap(0, 1);
    }
    if sp[1].0 > sp[2].0 {
        sp.swap(1, 2);
    }
    if sp[0].0 > sp[1].0 {
        sp.swap(0, 1);
    }

    let rep = [a0, sp[0].0, sp[1].0, sp[2].0];
    let perm = [0, sp[0].1, sp[1].1, sp[2].1];
    let signs = [s0, sp[0].2, sp[1].2, sp[2].2];
    (rep, perm, signs)
}

/// Build the full 4D periodic photon torus table Pi^{(1)}_{al,be}(k) for k in [-L/2..L/2]^4 using ONLY
/// spatial O_h x {+/-1}_0 orbits (temporal 0 is never equated to spatial {1,2,3}), and audit Ward identities.
fn build_full_pi1_torus(
    cache: &MidpointBzCache,
    lp: &LatticeParams,
    alpha: f64,
    run_orbit_spotcheck: bool,
) -> (Vec<[[f64; 4]; 4]>, f64, f64, Option<f64>) {
    let l = cache.l;
    let half = (l / 2) as i32;
    let span = l + 1; // -half ..= +half
    let step = 2.0 * PI / (l as f64);

    // 1. Evaluate Pi^{(1)} on all O_h x {+/-1}_0 orbit representatives:
    //    0 <= m0 <= half, 0 <= m1 <= m2 <= m3 <= half (independent tasks parallelized via std::thread::scope).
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
                    let pi = eval_one_loop_pi_tensor_at_m(cache, lp, alpha, m_vec);
                    local.push((r_idx, m_vec, pi));
                }
                local
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut pi1_zero_max = 0.0_f64;
    let mut pi1_ward_all_k_max = 0.0_f64;
    for batch in results {
        for (r_idx, m_vec, pi) in batch {
            rep_table[r_idx] = Some(pi);
            let [m0, m1, m2, m3] = m_vec;
            if m0 == 0 && m1 == 0 && m2 == 0 && m3 == 0 {
                for al in 0..4 {
                    for be in 0..4 {
                        pi1_zero_max = pi1_zero_max.max(pi[al][be].abs());
                    }
                }
            } else {
                let q_phys = [
                    step * (m0 as f64) / lp.a[0],
                    step * (m1 as f64) / lp.a[1],
                    step * (m2 as f64) / lp.a[2],
                    step * (m3 as f64) / lp.a[3],
                ];
                for be in 0..4 {
                    let mut w = 0.0_f64;
                    for al in 0..4 {
                        w += q_phys[al] * pi[al][be];
                    }
                    pi1_ward_all_k_max = pi1_ward_all_k_max.max(w.abs());
                }
            }
        }
    }

    // 2. Reconstruct full [-half..half]^4 grid by exact O_h x {+/-1}_0 covariance.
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
                    let pi_rep = rep_table[r_idx].expect("orbit representative must exist");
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

    // 3. Optional non-tautological brute-force spot-check of orbit reconstruction vs direct evaluation.
    let orbit_err = if run_orbit_spotcheck {
        let test_qs = [
            [-1, 2, -1, 0],
            [1, -2, 0, 3],
            [-2, 0, 1, -2],
            [half, -1, 2, -half],
        ];
        let mut max_err = 0.0_f64;
        for &mq in &test_qs {
            let direct = eval_one_loop_pi_tensor_at_m(cache, lp, alpha, mq);
            let idx = ((((mq[0] + half) as usize) * span + ((mq[1] + half) as usize)) * span
                + ((mq[2] + half) as usize))
                * span
                + ((mq[3] + half) as usize);
            let recon = full_grid[idx];
            for al in 0..4 {
                for be in 0..4 {
                    max_err = max_err.max((direct[al][be] - recon[al][be]).abs());
                }
            }
        }
        Some(max_err)
    } else {
        None
    };

    (full_grid, pi1_zero_max, pi1_ward_all_k_max, orbit_err)
}

/// Evaluate BOTH 1-loop and 2-loop VP-dressed fermion kinetic tensors Z_{psi}^{(1)}, Z_{psi}^{(2),VP}
/// directly over the ENTIRE symmetric periodic photon torus [-L/2..L/2]^4 (zero folding!).
fn eval_fermion_1loop_and_2loop_vp(
    l: usize,
    lp: &LatticeParams,
    alpha: f64,
    pi1_grid: &[[[f64; 4]; 4]],
) -> ([[f64; 4]; 4], [[f64; 4]; 4]) {
    let half = (l / 2) as i32;
    let step = 2.0 * PI / (l as f64);
    let e_sq = 4.0 * PI * alpha;
    let dvol = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    let mut z1_acc = [[0.0_f64; 4]; 4];
    let mut z2_acc = [[0.0_f64; 4]; 4];

    let mut flat = 0usize;
    for m0 in -half..=half {
        let w0 = if m0.abs() == half { 0.5 } else { 1.0 };
        let k0 = (m0 as f64) * step;
        for m1 in -half..=half {
            let w1 = w0 * if m1.abs() == half { 0.5 } else { 1.0 };
            let k1 = (m1 as f64) * step;
            for m2 in -half..=half {
                let w2 = w1 * if m2.abs() == half { 0.5 } else { 1.0 };
                let k2 = (m2 as f64) * step;
                for m3 in -half..=half {
                    let wt = w2 * if m3.abs() == half { 0.5 } else { 1.0 };
                    let k3 = (m3 as f64) * step;
                    let pi1 = &pi1_grid[flat];
                    flat += 1;

                    let th = [k0, k1, k2, k3];
                    let mut p0 = [0.0_f64; 4];
                    let mut m0_val = M_FERM;
                    let mut kg = 0.0_f64;
                    let mut sp0 = [0.0_f64; 12];
                    let mut cp0 = [0.0_f64; 12];
                    let mut sp_h = [0.0_f64; 12];
                    let mut cp_h = [0.0_f64; 12];
                    let mut sc_k = [0.0_f64; 12];

                    for idx in 0..12 {
                        let r = POS_D4_ROOTS[idx];
                        let phi = (r[0] as f64) * th[0]
                            + (r[1] as f64) * th[1]
                            + (r[2] as f64) * th[2]
                            + (r[3] as f64) * th[3];
                        let (sp, cp) = phi.sin_cos();
                        sp0[idx] = sp;
                        cp0[idx] = cp;
                        let (sh, ch) = (0.5 * phi).sin_cos();
                        sp_h[idx] = sh;
                        cp_h[idx] = ch;
                        sc_k[idx] = sinc_scalar(0.5 * phi);

                        kg += lp.w_gauge[idx] * (1.0 - cp);
                        m0_val += lp.c_wilson[idx] * (1.0 - cp);
                        for mu in 0..4 {
                            if r[mu] != 0 {
                                p0[mu] += ((r[mu] as f64) * lp.inv_6a[mu]) * sp;
                            }
                        }
                    }
                    let inv_dg = 1.0 / (kg + MU_IR * MU_IR);
                    let inv_dg2 = inv_dg * inv_dg;

                    for nu in 0..4 {
                        let mut pj = [
                            Jet1::new(p0[0], 0.0),
                            Jet1::new(p0[1], 0.0),
                            Jet1::new(p0[2], 0.0),
                            Jet1::new(p0[3], 0.0),
                        ];
                        let mut mj = Jet1::new(m0_val, 0.0);
                        for idx in 0..12 {
                            let r = POS_D4_ROOTS[idx];
                            let dphi = lp.a[nu] * (r[nu] as f64);
                            if dphi == 0.0 {
                                continue;
                            }
                            mj.c1 += lp.c_wilson[idx] * sp0[idx] * dphi;
                            for m in 0..4 {
                                if r[m] != 0 {
                                    pj[m].c1 += ((r[m] as f64) * lp.inv_6a[m]) * cp0[idx] * dphi;
                                }
                            }
                        }
                        let mut df = mj.mul(mj);
                        for m in 0..4 {
                            df = df.add(pj[m].mul(pj[m]));
                        }
                        let inv_df = df.inv();

                        // Compute Jet1 Peierls 1-photon vertices V_al(p, k) at p = 0 + eps e_nu.
                        let mut vp = [[Jet1::ZERO; 4]; 4];
                        let mut vm = [Jet1::ZERO; 4];
                        for al in 0..4 {
                            for idx in 0..12 {
                                let r = POS_D4_ROOTS[idx];
                                let dxa = lp.a[al] * (r[al] as f64);
                                if dxa == 0.0 {
                                    continue;
                                }
                                let pref = dxa * sc_k[idx];
                                let dphi = lp.a[nu] * (r[nu] as f64);
                                let spm = Jet1::new(sp_h[idx], cp_h[idx] * dphi);
                                let cpm = Jet1::new(cp_h[idx], -sp_h[idx] * dphi);
                                vm[al] = vm[al].add(spm.scale(pref * lp.c_wilson[idx]));
                                for m in 0..4 {
                                    if r[m] != 0 {
                                        let cm = (r[m] as f64) * lp.inv_6a[m];
                                        vp[al][m] = vp[al][m].add(cpm.scale(pref * cm));
                                    }
                                }
                            }
                        }

                        // Precompute V_al . P and V_al . V_be in Jet1.
                        let mut v_dot_p = [Jet1::ZERO; 4];
                        for al in 0..4 {
                            let mut acc = vm[al].mul(mj);
                            for m in 0..4 {
                                acc = acc.add(vp[al][m].mul(pj[m]));
                            }
                            v_dot_p[al] = acc;
                        }

                        for al in 0..4 {
                            for be in al..4 {
                                let sym_mult = if al == be { 1.0 } else { 2.0 };
                                // Exact Euclidean Dirac vector component:
                                // (1/4) Tr[(-i gamma_mu) V_al S_0 V_be]
                                // = [ (a.b + a0 b0) c_mu + (b.c + b0 c0) a_mu - (a.c + a0 c0) b_mu ] / D_f.
                                let mut ac = vm[al].mul(vm[be]);
                                for m in 0..4 {
                                    ac = ac.add(vp[al][m].mul(vp[be][m]));
                                }

                                // Exact seagull derivative d_{p_nu} V_{al,be}(p, k)|_{p=0, mu}:
                                let mut spp_c1 = [0.0_f64; 4];
                                for idx in 0..12 {
                                    let r = POS_D4_ROOTS[idx];
                                    let dxa = lp.a[al] * (r[al] as f64);
                                    let dxb = lp.a[be] * (r[be] as f64);
                                    let dphi = lp.a[nu] * (r[nu] as f64);
                                    if dxa == 0.0 || dxb == 0.0 || dphi == 0.0 {
                                        continue;
                                    }
                                    let pref = dxa * dxb * sc_k[idx] * sc_k[idx];
                                    for m in 0..4 {
                                        if r[m] != 0 {
                                            let cm = (r[m] as f64) * lp.inv_6a[m];
                                            spp_c1[m] += -pref * cm * dphi;
                                        }
                                    }
                                }

                                // Dressed photon propagator insertion D^{(1)}_{al,be}(k) = -D^{(0)}(k)^2 Pi^{(1)}_{al,be}(k).
                                let d1_ab = -inv_dg2 * pi1[al][be];
                                for mu in 0..4 {
                                    let num = v_dot_p[al]
                                        .mul(vp[be][mu])
                                        .add(v_dot_p[be].mul(vp[al][mu]))
                                        .sub(ac.mul(pj[mu]));
                                    let sunset = num.mul(inv_df);
                                    let kern = -sunset.c1 + 0.5 * spp_c1[mu];
                                    if al == be {
                                        z1_acc[mu][nu] += wt * kern * inv_dg;
                                    }
                                    z2_acc[mu][nu] += wt * sym_mult * kern * d1_ab;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    let mut z1 = [[0.0_f64; 4]; 4];
    let mut z2 = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            z1[mu][nu] = dvol * z1_acc[mu][nu];
            z2[mu][nu] = dvol * z2_acc[mu][nu];
        }
    }
    (z1, z2)
}

/// Evaluate exact 1-loop fermion self-energy Sigma^{(1)}(p) = i sigma_p(p).gamma + sigma_m(p) I
/// across the midpoint BZ grid using spatial O_h x {+/-1}_0 orbits, and project onto orthogonal
/// D_4 root harmonics (delta_cp[12][4], delta_cw[12], delta_m0).
struct OneLoopFermionHarmonics {
    delta_cp: [[f64; 4]; 12],
    delta_cw: [f64; 12],
    delta_m0: f64,
    sigma_p_rms: f64,
    sigma_m_mean: f64,
}

fn eval_one_loop_fermion_harmonics(
    cache: &MidpointBzCache,
    lp: &LatticeParams,
    alpha: f64,
) -> OneLoopFermionHarmonics {
    let l = cache.l;
    let half = (l / 2) as i32;
    let l_i32 = l as i32;
    let step = 2.0 * PI / (l as f64);
    let e_sq = 4.0 * PI * alpha;
    let dvol = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    // Precompute photon torus points m in [-half..half]^4 with symmetric 1/2 boundary weights,
    // photon propagator inv_dg, modular shifts m_mod in 0..l, and q-dependent sinc / half-angle tables.
    struct PhotonNode {
        m_mod: [usize; 4],
        wt_inv_dg: f64,
        sc: [f64; 12],
        sc2: [f64; 12],
        sh_q: [f64; 12],
        ch_q: [f64; 12],
    }
    let span = l + 1;
    let mut photons = Vec::with_capacity(span * span * span * span);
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
                    let mut kg = 0.0_f64;
                    let mut sc = [0.0_f64; 12];
                    let mut sc2 = [0.0_f64; 12];
                    let mut sh_q = [0.0_f64; 12];
                    let mut ch_q = [0.0_f64; 12];
                    for idx in 0..12 {
                        let r = POS_D4_ROOTS[idx];
                        let phi_k = (r[0] as f64) * k0
                            + (r[1] as f64) * k1
                            + (r[2] as f64) * k2
                            + (r[3] as f64) * k3;
                        kg += lp.w_gauge[idx] * (1.0 - phi_k.cos());
                        let s = sinc_scalar(0.5 * phi_k);
                        sc[idx] = s;
                        sc2[idx] = s * s;
                        let (sh, ch) = (0.5 * phi_k).sin_cos();
                        sh_q[idx] = sh;
                        ch_q[idx] = ch;
                    }
                    photons.push(PhotonNode {
                        m_mod: [mm0, mm1, mm2, mm3],
                        wt_inv_dg: wt / (kg + MU_IR * MU_IR),
                        sc,
                        sc2,
                        sh_q,
                        ch_q,
                    });
                }
            }
        }
    }

    // Evaluate Sigma^{(1)}(p) on spatial O_h x {+/-1}_0 orbit representatives on the midpoint grid:
    // n_i in [l/2 .. l) corresponds to positive angles theta > 0, sorted with n1 <= n2 <= n3.
    let half_u = l / 2;
    let mut rep_jobs: Vec<([usize; 4], usize)> = Vec::new();
    for i0 in 0..half_u {
        let n0 = half_u + i0;
        for i1 in 0..half_u {
            let n1 = half_u + i1;
            for i2 in i1..half_u {
                let n2 = half_u + i2;
                for i3 in i2..half_u {
                    let n3 = half_u + i3;
                    let r_idx = ((i0 * half_u + i1) * half_u + i2) * half_u + i3;
                    rep_jobs.push(([n0, n1, n2, n3], r_idx));
                }
            }
        }
    }

    let l2 = l * l;
    let l3 = l2 * l;
    let photons_ref = &photons;
    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(1)
        .min(rep_jobs.len().max(1));
    let chunk_size = (rep_jobs.len() + n_threads - 1) / n_threads;

    let mut rep_sig: Vec<Option<([f64; 4], f64)>> =
        vec![None; half_u * half_u * half_u * half_u];

    let job_results: Vec<Vec<(usize, [f64; 4], f64)>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for chunk in rep_jobs.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut out = Vec::with_capacity(chunk.len());
                for &([n0, n1, n2, n3], r_idx) in chunk {
                    let p_idx = ((n0 * l + n1) * l + n2) * l + n3;
                    let sp_th = &cache.sp_th[p_idx];
                    let cp_th = &cache.cp_th[p_idx];

                    let mut sig_p = [0.0_f64; 4];
                    let mut sig_m = 0.0_f64;

                    for ph in photons_ref {
                        let mut q0 = n0 + ph.m_mod[0];
                        if q0 >= l {
                            q0 -= l;
                        }
                        let mut q1 = n1 + ph.m_mod[1];
                        if q1 >= l {
                            q1 -= l;
                        }
                        let mut q2 = n2 + ph.m_mod[2];
                        if q2 >= l {
                            q2 -= l;
                        }
                        let mut q3 = n3 + ph.m_mod[3];
                        if q3 >= l {
                            q3 -= l;
                        }
                        let q_idx = q0 * l3 + q1 * l2 + q2 * l + q3;

                        let pq = &cache.p_vec[q_idx];
                        let mq = cache.m_val[q_idx];
                        let inv_dq = cache.inv_d[q_idx];

                        let mut sm = [0.0_f64; 12];
                        let mut cm = [0.0_f64; 12];
                        for idx in 0..12 {
                            sm[idx] = sp_th[idx] * ph.ch_q[idx] + cp_th[idx] * ph.sh_q[idx];
                            cm[idx] = cp_th[idx] * ph.ch_q[idx] - sp_th[idx] * ph.sh_q[idx];
                        }

                        let mut loc_p = [0.0_f64; 4];
                        let mut loc_m = 0.0_f64;
                        for al in 0..4 {
                            let a_al = lp.a[al];
                            let aa = a_al * a_al;
                            let mut vp = [0.0_f64; 4];
                            let mut vm = 0.0_f64;
                            let mut spp = [0.0_f64; 4];
                            let mut spm = 0.0_f64;
                            for &(idx, s_al) in &D4_AXIS_ROOTS[al] {
                                let (c0, c1, s1) = D4_ROOT_SPARSE[idx];
                                let pref = a_al * s_al * ph.sc[idx];
                                let pref2 = aa * ph.sc2[idx];
                                vm += pref * lp.c_wilson[idx] * sm[idx];
                                spm += pref2 * lp.c_wilson[idx] * cp_th[idx];
                                let pc = pref * cm[idx];
                                let ps = -pref2 * sp_th[idx];
                                vp[c0] += pc * lp.inv_6a[c0];
                                vp[c1] += pc * s1 * lp.inv_6a[c1];
                                spp[c0] += ps * lp.inv_6a[c0];
                                spp[c1] += ps * s1 * lp.inv_6a[c1];
                            }
                            let ab = dot4(&vp, pq);
                            let aa_v = dot4(&vp, &vp);
                            let num_a = 2.0 * (ab + vm * mq);
                            let num_b = aa_v + vm * vm;
                            for mu in 0..4 {
                                let sun_mu = (num_a * vp[mu] - num_b * pq[mu]) * inv_dq;
                                loc_p[mu] += -sun_mu + 0.5 * spp[mu];
                            }
                            let sun_m = (2.0 * vm * ab - mq * aa_v + vm * vm * mq) * inv_dq;
                            loc_m += -sun_m + 0.5 * spm;
                        }

                        let w = ph.wt_inv_dg;
                        for mu in 0..4 {
                            sig_p[mu] += w * loc_p[mu];
                        }
                        sig_m += w * loc_m;
                    }

                    for mu in 0..4 {
                        sig_p[mu] *= dvol;
                    }
                    sig_m *= dvol;
                    out.push((r_idx, sig_p, sig_m));
                }
                out
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    for batch in job_results {
        for (r_idx, sig_p, sig_m) in batch {
            rep_sig[r_idx] = Some((sig_p, sig_m));
        }
    }

    // Reconstruct Sigma^{(1)} across the full L^4 midpoint grid and compute exact orthogonal
    // D_4 Fourier harmonics (delta_cp[12][4], delta_cw[12], delta_m0).
    let mut delta_cp = [[0.0_f64; 4]; 12];
    let mut delta_cw = [0.0_f64; 12];
    let mut mean_m = 0.0_f64;
    let mut sig_p_sq_sum = 0.0_f64;
    let n_tot_f = (l * l * l * l) as f64;

    let mut flat = 0usize;
    for n0 in 0..l {
        let (i0, s0) = if n0 >= half_u {
            (n0 - half_u, 1.0)
        } else {
            (half_u - 1 - n0, -1.0)
        };
        for n1 in 0..l {
            let (i1_raw, s1_raw) = if n1 >= half_u {
                (n1 - half_u, 1.0)
            } else {
                (half_u - 1 - n1, -1.0)
            };
            for n2 in 0..l {
                let (i2_raw, s2_raw) = if n2 >= half_u {
                    (n2 - half_u, 1.0)
                } else {
                    (half_u - 1 - n2, -1.0)
                };
                for n3 in 0..l {
                    let (i3_raw, s3_raw) = if n3 >= half_u {
                        (n3 - half_u, 1.0)
                    } else {
                        (half_u - 1 - n3, -1.0)
                    };
                    let mut sp = [
                        (i1_raw, 1usize, s1_raw),
                        (i2_raw, 2usize, s2_raw),
                        (i3_raw, 3usize, s3_raw),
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
                    let r_idx = ((i0 * half_u + sp[0].0) * half_u + sp[1].0) * half_u + sp[2].0;
                    let (rep_p, rep_m) = rep_sig[r_idx].expect("midpoint orbit rep must exist");
                    let mut sp_val = [0.0_f64; 4];
                    sp_val[0] = s0 * rep_p[0];
                    sp_val[sp[0].1] = sp[0].2 * rep_p[1];
                    sp_val[sp[1].1] = sp[1].2 * rep_p[2];
                    sp_val[sp[2].1] = sp[2].2 * rep_p[3];

                    sig_p_sq_sum += dot4(&sp_val, &sp_val);
                    mean_m += rep_m;

                    let sp_th = &cache.sp_th[flat];
                    let cp_th = &cache.cp_th[flat];
                    flat += 1;

                    for idx in 0..12 {
                        delta_cw[idx] += -rep_m * cp_th[idx];
                        let s_r = sp_th[idx];
                        for m in 0..4 {
                            delta_cp[idx][m] += sp_val[m] * s_r;
                        }
                    }
                }
            }
        }
    }

    mean_m /= n_tot_f;
    let mut sum_cw = 0.0_f64;
    for idx in 0..12 {
        delta_cw[idx] *= 2.0 / n_tot_f;
        sum_cw += delta_cw[idx];
        for m in 0..4 {
            delta_cp[idx][m] *= 2.0 / n_tot_f;
        }
    }
    let delta_m0 = mean_m - sum_cw;
    let sigma_p_rms = (sig_p_sq_sum / n_tot_f).sqrt();

    OneLoopFermionHarmonics {
        delta_cp,
        delta_cw,
        delta_m0,
        sigma_p_rms,
        sigma_m_mean: mean_m,
    }
}

/// Evaluate exact 1-loop AND 2-loop (SE + Ward-consistent vertex + seagull) vacuum polarization
/// moments Pi^{(1)}_{al;nu}, Pi^{(2)}_{al;nu} and exact continuum Ward identities using bivariate
/// EpsJet2 = (Jet2_bare, Jet2_d_eps) differentiation over the midpoint BZ grid.
fn eval_photon_1loop_and_2loop_se(
    cache: &MidpointBzCache,
    lp: &LatticeParams,
    alpha: f64,
    harm: &OneLoopFermionHarmonics,
) -> ([[f64; 4]; 4], [[f64; 4]; 4], f64, f64, f64, f64) {
    let l = cache.l;
    let half_u = l / 2;
    let e_sq = 4.0 * PI * alpha;
    // Use 16x sign folding on the strictly symmetric midpoint grid (all 16 sign orthants contribute
    // identically to Pi(0) and Pi^{(2)}_{al;nu}, preserving 0 vs {1,2,3} complete independence!).
    let mult = 16.0_f64;
    let dvol = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    let mut pi1_0_acc = [0.0_f64; 4];
    let mut pi1_2_acc = [[0.0_f64; 4]; 4];
    let mut pi2_0_acc = [0.0_f64; 4];
    let mut pi2_2_acc = [[0.0_f64; 4]; 4];

    let mut cp0_mat = [[0.0_f64; 4]; 12];
    for idx in 0..12 {
        let r = POS_D4_ROOTS[idx];
        for m in 0..4 {
            cp0_mat[idx][m] = (r[m] as f64) * lp.inv_6a[m];
        }
    }

    for n0 in half_u..l {
        let t0 = cache.angles[n0];
        for n1 in half_u..l {
            let t1 = cache.angles[n1];
            for n2 in half_u..l {
                let t2 = cache.angles[n2];
                for n3 in half_u..l {
                    let t3 = cache.angles[n3];
                    let mut phi0 = [0.0_f64; 12];
                    let mut sp0 = [0.0_f64; 12];
                    let mut cp0 = [0.0_f64; 12];
                    let mut p0_b = [0.0_f64; 4];
                    let mut p0_d = [0.0_f64; 4];
                    let mut m0_b = M_FERM;
                    let mut m0_d = harm.delta_m0;

                    for idx in 0..12 {
                        let r = POS_D4_ROOTS[idx];
                        let phi = (r[0] as f64) * t0
                            + (r[1] as f64) * t1
                            + (r[2] as f64) * t2
                            + (r[3] as f64) * t3;
                        let (sp, cp) = phi.sin_cos();
                        phi0[idx] = phi;
                        sp0[idx] = sp;
                        cp0[idx] = cp;
                        let omc = 1.0 - cp;
                        m0_b += lp.c_wilson[idx] * omc;
                        m0_d += harm.delta_cw[idx] * omc;
                        for m in 0..4 {
                            p0_b[m] += cp0_mat[idx][m] * sp;
                            p0_d[m] += harm.delta_cp[idx][m] * sp;
                        }
                    }

                    let mut p0_e = [EpsJet2::ZERO; 4];
                    for m in 0..4 {
                        p0_e[m] = EpsJet2::new(
                            Jet2::new(p0_b[m], 0.0, 0.0),
                            Jet2::new(p0_d[m], 0.0, 0.0),
                        );
                    }
                    let m0_e = EpsJet2::new(
                        Jet2::new(m0_b, 0.0, 0.0),
                        Jet2::new(m0_d, 0.0, 0.0),
                    );
                    let mut d0_e = m0_e.mul(m0_e);
                    for m in 0..4 {
                        d0_e = d0_e.add(p0_e[m].mul(p0_e[m]));
                    }
                    let inv_d0_e = d0_e.inv();

                    for nu in 0..4 {
                        let mut pq_e = [EpsJet2::ZERO; 4];
                        let mut mq_e = EpsJet2::new(
                            Jet2::new(M_FERM, 0.0, 0.0),
                            Jet2::new(harm.delta_m0, 0.0, 0.0),
                        );
                        let mut sp_mid_j = [Jet2::ZERO; 12];
                        let mut cp_mid_j = [Jet2::ZERO; 12];
                        let mut sc_j = [Jet2::ZERO; 12];
                        let mut sc2_j = [Jet2::ZERO; 12];

                        for idx in 0..12 {
                            let r = POS_D4_ROOTS[idx];
                            let dphi = lp.a[nu] * (r[nu] as f64);
                            let (spq, cpq) = Jet2::new(phi0[idx], dphi, 0.0).sin_cos();
                            let omc_q = Jet2::new(1.0, 0.0, 0.0).sub(cpq);
                            mq_e = mq_e.add(EpsJet2::new(
                                omc_q.scale(lp.c_wilson[idx]),
                                omc_q.scale(harm.delta_cw[idx]),
                            ));
                            for m in 0..4 {
                                pq_e[m] = pq_e[m].add(EpsJet2::new(
                                    spq.scale(cp0_mat[idx][m]),
                                    spq.scale(harm.delta_cp[idx][m]),
                                ));
                            }
                            let (spm, cpm) = Jet2::new(phi0[idx], 0.5 * dphi, 0.0).sin_cos();
                            sp_mid_j[idx] = spm;
                            cp_mid_j[idx] = cpm;
                            let u1 = 0.5 * dphi;
                            let sc = Jet2::new(1.0, 0.0, -(u1 * u1) / 6.0);
                            sc_j[idx] = sc;
                            sc2_j[idx] = sc.mul(sc);
                        }

                        let mut dq_e = mq_e.mul(mq_e);
                        for m in 0..4 {
                            dq_e = dq_e.add(pq_e[m].mul(pq_e[m]));
                        }
                        let inv_dq_e = dq_e.inv();

                        for al in 0..4 {
                            let mut vp_e = [EpsJet2::ZERO; 4];
                            let mut vm_e = EpsJet2::ZERO;
                            let mut spp_e = [EpsJet2::ZERO; 4];
                            let mut spm_e = EpsJet2::ZERO;

                            for idx in 0..12 {
                                let r = POS_D4_ROOTS[idx];
                                let dxa = lp.a[al] * (r[al] as f64);
                                if dxa == 0.0 {
                                    continue;
                                }
                                let sc_sp = sc_j[idx].mul(sp_mid_j[idx]).scale(dxa);
                                let sc_cp = sc_j[idx].mul(cp_mid_j[idx]).scale(dxa);
                                let sc2_c = sc2_j[idx].scale(dxa * dxa * cp0[idx]);
                                let sc2_s = sc2_j[idx].scale(-dxa * dxa * sp0[idx]);

                                vm_e = vm_e.add(EpsJet2::new(
                                    sc_sp.scale(lp.c_wilson[idx]),
                                    sc_sp.scale(harm.delta_cw[idx]),
                                ));
                                spm_e = spm_e.add(EpsJet2::new(
                                    sc2_c.scale(lp.c_wilson[idx]),
                                    sc2_c.scale(harm.delta_cw[idx]),
                                ));
                                for m in 0..4 {
                                    vp_e[m] = vp_e[m].add(EpsJet2::new(
                                        sc_cp.scale(cp0_mat[idx][m]),
                                        sc_cp.scale(harm.delta_cp[idx][m]),
                                    ));
                                    spp_e[m] = spp_e[m].add(EpsJet2::new(
                                        sc2_s.scale(cp0_mat[idx][m]),
                                        sc2_s.scale(harm.delta_cp[idx][m]),
                                    ));
                                }
                            }

                            let mut ab = EpsJet2::ZERO;
                            let mut ad = EpsJet2::ZERO;
                            let mut aa = EpsJet2::ZERO;
                            let mut bd = EpsJet2::ZERO;
                            for m in 0..4 {
                                ab = ab.add(vp_e[m].mul(pq_e[m]));
                                ad = ad.add(vp_e[m].mul(p0_e[m]));
                                aa = aa.add(vp_e[m].mul(vp_e[m]));
                                bd = bd.add(pq_e[m].mul(p0_e[m]));
                            }
                            let a0sq = vm_e.mul(vm_e);
                            let mut num = ab.mul(ad).scale_f64(2.0).sub(aa.mul(bd));
                            num = num.add(vm_e.mul(ab).mul(m0_e).scale_f64(2.0));
                            num = num.add(vm_e.mul(mq_e).mul(ad).scale_f64(2.0));
                            num = num.sub(mq_e.mul(aa).mul(m0_e));
                            num = num.sub(a0sq.mul(bd));
                            num = num.add(a0sq.mul(mq_e).mul(m0_e));
                            let bub = num.mul(inv_dq_e).mul(inv_d0_e).scale_f64(4.0);

                            let mut snum = spm_e.mul(m0_e);
                            for m in 0..4 {
                                snum = snum.add(spp_e[m].mul(p0_e[m]));
                            }
                            let sea = snum.mul(inv_d0_e).scale_f64(4.0);
                            let diff = bub.sub(sea);

                            if nu == al {
                                pi1_0_acc[al] += mult * diff.v0.c0;
                                pi2_0_acc[al] += mult * diff.v1.c0;
                            }
                            pi1_2_acc[al][nu] += mult * diff.v0.c2;
                            pi2_2_acc[al][nu] += mult * diff.v1.c2;
                        }
                    }
                }
            }
        }
    }

    let mut pi1_2 = [[0.0_f64; 4]; 4];
    let mut pi2_2 = [[0.0_f64; 4]; 4];
    let mut pi1_0_max = 0.0_f64;
    let mut pi2_0_max = 0.0_f64;
    let mut pi1_long_max = 0.0_f64;
    let mut pi2_long_max = 0.0_f64;

    for al in 0..4 {
        pi1_0_max = pi1_0_max.max((dvol * pi1_0_acc[al]).abs());
        pi2_0_max = pi2_0_max.max((dvol * pi2_0_acc[al]).abs());
        for nu in 0..4 {
            pi1_2[al][nu] = dvol * pi1_2_acc[al][nu];
            pi2_2[al][nu] = dvol * pi2_2_acc[al][nu];
        }
        pi1_long_max = pi1_long_max.max(pi1_2[al][al].abs());
        pi2_long_max = pi2_long_max.max(pi2_2[al][al].abs());
    }

    (pi1_2, pi2_2, pi1_0_max, pi2_0_max, pi1_long_max, pi2_long_max)
}

/// Evaluate exact discrete finite-torus 2-loop Ward identity q_al Pi^{(2)}_{al,be}(q) = 0
/// at axis q^{(al)} = (2 pi / (L a_al)) e_al and mixed q_{01} = (2 pi / (L a_0), 2 pi / (L a_1), 0, 0).
fn eval_two_loop_discrete_ward(
    cache: &MidpointBzCache,
    lp: &LatticeParams,
    alpha: f64,
    harm: &OneLoopFermionHarmonics,
) -> (f64, f64) {
    let l = cache.l;
    let half = l / 2;
    let step = 2.0 * PI / (l as f64);
    let e_sq = 4.0 * PI * alpha;
    let inv_v = e_sq / ((l * l * l * l) as f64 * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3]);

    let mut cp0_mat = [[0.0_f64; 4]; 12];
    for idx in 0..12 {
        let r = POS_D4_ROOTS[idx];
        for m in 0..4 {
            cp0_mat[idx][m] = (r[m] as f64) * lp.inv_6a[m];
        }
    }

    let eval_ops_eps = |th: &[f64; 4]| -> ([Jet1; 4], Jet1) {
        let mut p = [Jet1::ZERO; 4];
        let mut m = Jet1::new(M_FERM, harm.delta_m0);
        for idx in 0..12 {
            let r = POS_D4_ROOTS[idx];
            let phi = (r[0] as f64) * th[0]
                + (r[1] as f64) * th[1]
                + (r[2] as f64) * th[2]
                + (r[3] as f64) * th[3];
            let (sp, cp) = phi.sin_cos();
            let omc = 1.0 - cp;
            m = m.add(Jet1::new(lp.c_wilson[idx] * omc, harm.delta_cw[idx] * omc));
            for mu in 0..4 {
                p[mu] = p[mu].add(Jet1::new(cp0_mat[idx][mu] * sp, harm.delta_cp[idx][mu] * sp));
            }
        }
        (p, m)
    };

    let eval_v_eps = |th: &[f64; 4], q: &[f64; 4], al: usize| -> ([Jet1; 4], Jet1) {
        let mut vp = [Jet1::ZERO; 4];
        let mut vm = Jet1::ZERO;
        for idx in 0..12 {
            let r = POS_D4_ROOTS[idx];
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
            vm = vm.add(Jet1::new(
                pref * lp.c_wilson[idx] * sm,
                pref * harm.delta_cw[idx] * sm,
            ));
            for m in 0..4 {
                vp[m] = vp[m].add(Jet1::new(
                    pref * cp0_mat[idx][m] * cm,
                    pref * harm.delta_cp[idx][m] * cm,
                ));
            }
        }
        (vp, vm)
    };

    let eval_s_eps = |th: &[f64; 4], q: &[f64; 4], al: usize, be: usize| -> ([Jet1; 4], Jet1) {
        let mut vpp = [Jet1::ZERO; 4];
        let mut vpm = Jet1::ZERO;
        for idx in 0..12 {
            let r = POS_D4_ROOTS[idx];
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
            vpm = vpm.add(Jet1::new(
                pref * lp.c_wilson[idx] * cp,
                pref * harm.delta_cw[idx] * cp,
            ));
            for m in 0..4 {
                vpp[m] = vpp[m].add(Jet1::new(
                    -pref * cp0_mat[idx][m] * sp,
                    -pref * harm.delta_cp[idx][m] * sp,
                ));
            }
        }
        (vpp, vpm)
    };

    let trace_bub_j1 = |v1p: &[Jet1; 4],
                        v1m: Jet1,
                        p1: &[Jet1; 4],
                        m1: Jet1,
                        v2p: &[Jet1; 4],
                        v2m: Jet1,
                        p2: &[Jet1; 4],
                        m2: Jet1|
     -> Jet1 {
        let dot_j1 = |x: &[Jet1; 4], y: &[Jet1; 4]| -> Jet1 {
            x[0].mul(y[0])
                .add(x[1].mul(y[1]))
                .add(x[2].mul(y[2]))
                .add(x[3].mul(y[3]))
        };
        let d1 = dot_j1(p1, p1).add(m1.mul(m1));
        let d2 = dot_j1(p2, p2).add(m2.mul(m2));
        let ab = dot_j1(v1p, p1);
        let ac = dot_j1(v1p, v2p);
        let ad = dot_j1(v1p, p2);
        let bc = dot_j1(p1, v2p);
        let bd = dot_j1(p1, p2);
        let cd = dot_j1(v2p, p2);
        let t4 = ab.mul(cd).sub(ac.mul(bd)).add(ad.mul(bc));
        let t2 = v2m
            .mul(m2)
            .mul(ab)
            .sub(m1.mul(m2).mul(ac))
            .add(m1.mul(v2m).mul(ad))
            .add(v1m.mul(m2).mul(bc))
            .sub(v1m.mul(v2m).mul(bd))
            .add(v1m.mul(m1).mul(cd));
        let t0 = v1m.mul(m1).mul(v2m).mul(m2);
        t4.add(t2).add(t0).scale(4.0).mul(d1.mul(d2).inv())
    };

    let trace_sea_j1 = |vpp: &[Jet1; 4], vpm: Jet1, p: &[Jet1; 4], m: Jet1| -> Jet1 {
        let dot_j1 = |x: &[Jet1; 4], y: &[Jet1; 4]| -> Jet1 {
            x[0].mul(y[0])
                .add(x[1].mul(y[1]))
                .add(x[2].mul(y[2]))
                .add(x[3].mul(y[3]))
        };
        let d = dot_j1(p, p).add(m.mul(m));
        dot_j1(vpp, p).add(vpm.mul(m)).scale(4.0).mul(d.inv())
    };

    // 1. Axis Ward identity at q^{(al)} = (2 pi / (L a_al)) e_al (fold 3 perpendicular axes, weight 8).
    let mut max_axis = 0.0_f64;
    for al in 0..4 {
        let mut q = [0.0_f64; 4];
        q[al] = step / lp.a[al];
        let mut acc = 0.0_f64;
        let r0 = if al == 0 { 0..l } else { half..l };
        let r1 = if al == 1 { 0..l } else { half..l };
        let r2 = if al == 2 { 0..l } else { half..l };
        let r3 = if al == 3 { 0..l } else { half..l };
        for n0 in r0.clone() {
            let t0 = cache.angles[n0];
            for n1 in r1.clone() {
                let t1 = cache.angles[n1];
                for n2 in r2.clone() {
                    let t2 = cache.angles[n2];
                    for n3 in r3.clone() {
                        let th = [t0, t1, t2, cache.angles[n3]];
                        let mut th_q = th;
                        th_q[al] += step;
                        let (p0, m0) = eval_ops_eps(&th);
                        let (pq, mq) = eval_ops_eps(&th_q);
                        let (vp, vm) = eval_v_eps(&th, &q, al);
                        let (sp, sm) = eval_s_eps(&th, &q, al, al);
                        let diff = trace_bub_j1(&vp, vm, &pq, mq, &vp, vm, &p0, m0)
                            .sub(trace_sea_j1(&sp, sm, &p0, m0));
                        acc += 8.0 * diff.c1;
                    }
                }
            }
        }
        max_axis = max_axis.max((acc * inv_v).abs());
    }

    // 2. Mixed 2-axis Ward identity at q_{01} = (2 pi / (L a_0), 2 pi / (L a_1), 0, 0).
    let q01 = [step / lp.a[0], step / lp.a[1], 0.0, 0.0];
    let mut ward_be = [0.0_f64; 4];
    for n0 in 0..l {
        let t0 = cache.angles[n0];
        for n1 in 0..l {
            let t1 = cache.angles[n1];
            for n2 in half..l {
                let t2 = cache.angles[n2];
                for n3 in half..l {
                    let th = [t0, t1, t2, cache.angles[n3]];
                    let th_q = [t0 + step, t1 + step, t2, cache.angles[n3]];
                    let (p0, m0) = eval_ops_eps(&th);
                    let (pq, mq) = eval_ops_eps(&th_q);
                    let v0 = eval_v_eps(&th, &q01, 0);
                    let v1 = eval_v_eps(&th, &q01, 1);
                    let v2 = eval_v_eps(&th, &q01, 2);
                    let v3 = eval_v_eps(&th, &q01, 3);
                    let v_all = [v0, v1, v2, v3];
                    let mut qvp = [Jet1::ZERO; 4];
                    for m in 0..4 {
                        qvp[m] = v0.0[m].scale(q01[0]).add(v1.0[m].scale(q01[1]));
                    }
                    let qvm = v0.1.scale(q01[0]).add(v1.1.scale(q01[1]));
                    for be in 0..4 {
                        let s0 = eval_s_eps(&th, &q01, 0, be);
                        let s1 = eval_s_eps(&th, &q01, 1, be);
                        let mut qsp = [Jet1::ZERO; 4];
                        for m in 0..4 {
                            qsp[m] = s0.0[m].scale(q01[0]).add(s1.0[m].scale(q01[1]));
                        }
                        let qsm = s0.1.scale(q01[0]).add(s1.1.scale(q01[1]));
                        let diff = trace_bub_j1(
                            &qvp, qvm, &pq, mq, &v_all[be].0, v_all[be].1, &p0, m0,
                        )
                        .sub(trace_sea_j1(&qsp, qsm, &p0, m0));
                        ward_be[be] += 4.0 * diff.c1;
                    }
                }
            }
        }
    }
    let mut max_mixed = 0.0_f64;
    for be in 0..4 {
        max_mixed = max_mixed.max((ward_be[be] * inv_v).abs());
    }
    (max_axis, max_mixed)
}

#[derive(Clone, Debug)]
struct TwoLoopRow {
    l: usize,
    a_t: f64,
    a_s: f64,
    alpha: f64,
    tree_level_speed_mismatch: f64,
    pi1_zero_max_abs: f64,
    pi1_ward_all_k_max_abs: f64,
    pi1_orbit_spotcheck_err: Option<f64>,
    pi1_cont_zero_max_abs: f64,
    pi1_cont_long_max_abs: f64,
    pi2_cont_zero_max_abs: f64,
    pi2_cont_long_max_abs: f64,
    pi2_discrete_ward_axis_max_abs: Option<f64>,
    pi2_discrete_ward_mixed_err: Option<f64>,
    z_psi_1loop_00: f64,
    z_psi_1loop_ss: f64,
    z_psi_1loop_offdiag_max: f64,
    z_psi_1loop_split: f64,
    z_gamma_1loop_e: f64,
    z_gamma_1loop_b: f64,
    z_gamma_1loop_split: f64,
    delta_c_1loop: f64,
    abs_delta_c_1loop: f64,
    z_psi_2loop_vp_00: f64,
    z_psi_2loop_vp_ss: f64,
    z_psi_2loop_vp_offdiag_max: f64,
    z_psi_2loop_vp_split: f64,
    z_gamma_2loop_se_e: f64,
    z_gamma_2loop_se_b: f64,
    z_gamma_2loop_se_split: f64,
    delta_c_2loop_1pi: f64,
    abs_delta_c_2loop_1pi: f64,
    delta_c_2loop_cross_term: f64,
    delta_c_2loop_total: f64,
    abs_delta_c_2loop_total: f64,
    sigma1_p_rms: f64,
    sigma1_m_mean: f64,
}

fn run_two_loop_lattice_qed(
    l: usize,
    a_t: f64,
    alpha: f64,
    run_orbit_spotcheck: bool,
    run_discrete_2loop_ward: bool,
) -> TwoLoopRow {
    let lp = build_lattice_params(a_t);
    let cache = MidpointBzCache::build(l, &lp);

    let (pi1_grid, pi1_zero_max, pi1_ward_all_k_max, pi1_orbit_spotcheck_err) =
        build_full_pi1_torus(&cache, &lp, alpha, run_orbit_spotcheck);
    let (z1_psi, z2_psi) = eval_fermion_1loop_and_2loop_vp(l, &lp, alpha, &pi1_grid);
    let harm = eval_one_loop_fermion_harmonics(&cache, &lp, alpha);
    let (pi1_2, pi2_2, pi1_c0, pi2_c0, pi1_clong, pi2_clong) =
        eval_photon_1loop_and_2loop_se(&cache, &lp, alpha, &harm);

    let (pi2_disc_ax, pi2_disc_mx) = if run_discrete_2loop_ward {
        let (a, m) = eval_two_loop_discrete_ward(&cache, &lp, alpha, &harm);
        (Some(a), Some(m))
    } else {
        (None, None)
    };

    let extract_fermion = |z: &[[f64; 4]; 4]| -> (f64, f64, f64, f64) {
        let z00 = z[0][0];
        let zss = (z[1][1] + z[2][2] + z[3][3]) / 3.0;
        let mut off = 0.0_f64;
        for mu in 0..4 {
            for nu in 0..4 {
                if mu != nu {
                    off = off.max(z[mu][nu].abs());
                }
            }
        }
        (z00, zss, off, zss - z00)
    };

    let extract_photon = |pi2: &[[f64; 4]; 4]| -> (f64, f64, f64) {
        let ze = (pi2[0][1] + pi2[0][2] + pi2[0][3] + pi2[1][0] + pi2[2][0] + pi2[3][0]) / 6.0;
        let zb = (pi2[1][2] + pi2[1][3] + pi2[2][1] + pi2[2][3] + pi2[3][1] + pi2[3][2]) / 6.0;
        (ze, zb, zb - ze)
    };

    let (z1_00, z1_ss, z1_off, z1_split) = extract_fermion(&z1_psi);
    let (z2_00, z2_ss, z2_off, z2_split) = extract_fermion(&z2_psi);
    let (zg1_e, zg1_b, zg1_split) = extract_photon(&pi1_2);
    let (zg2_e, zg2_b, zg2_split) = extract_photon(&pi2_2);

    // Exact O(alpha) and O(alpha^2) expansion of c_f - c_gamma where
    // c_f = (1 + Z_{psi,s}) / (1 + Z_{psi,0}) and c_gamma = sqrt((1 + Z_{gamma,B}) / (1 + Z_{gamma,E})):
    //   delta_c_1loop = (z1_ss - z1_00) - 0.5 * (zg1_b - zg1_e)
    //   delta_c_2loop_1pi = (z2_ss - z2_00) - 0.5 * (zg2_b - zg2_e)
    //   delta_c_2loop_cross_term = -z1_00 * (z1_ss - z1_00) + 0.125 * (zg1_b - zg1_e) * (zg1_b + 3 * zg1_e)
    //   delta_c_2loop_total = delta_c_2loop_1pi + delta_c_2loop_cross_term
    let delta_c_1loop = z1_split - 0.5 * zg1_split;
    let delta_c_2loop_1pi = z2_split - 0.5 * zg2_split;
    let delta_c_2loop_cross_term =
        -z1_00 * z1_split + 0.125 * zg1_split * (zg1_b + 3.0 * zg1_e);
    let delta_c_2loop_total = delta_c_2loop_1pi + delta_c_2loop_cross_term;

    TwoLoopRow {
        l,
        a_t,
        a_s: 1.0,
        alpha,
        tree_level_speed_mismatch: lp.tree_err,
        pi1_zero_max_abs: pi1_zero_max,
        pi1_ward_all_k_max_abs: pi1_ward_all_k_max,
        pi1_orbit_spotcheck_err,
        pi1_cont_zero_max_abs: pi1_c0,
        pi1_cont_long_max_abs: pi1_clong,
        pi2_cont_zero_max_abs: pi2_c0,
        pi2_cont_long_max_abs: pi2_clong,
        pi2_discrete_ward_axis_max_abs: pi2_disc_ax,
        pi2_discrete_ward_mixed_err: pi2_disc_mx,
        z_psi_1loop_00: z1_00,
        z_psi_1loop_ss: z1_ss,
        z_psi_1loop_offdiag_max: z1_off,
        z_psi_1loop_split: z1_split,
        z_gamma_1loop_e: zg1_e,
        z_gamma_1loop_b: zg1_b,
        z_gamma_1loop_split: zg1_split,
        delta_c_1loop,
        abs_delta_c_1loop: delta_c_1loop.abs(),
        z_psi_2loop_vp_00: z2_00,
        z_psi_2loop_vp_ss: z2_ss,
        z_psi_2loop_vp_offdiag_max: z2_off,
        z_psi_2loop_vp_split: z2_split,
        z_gamma_2loop_se_e: zg2_e,
        z_gamma_2loop_se_b: zg2_b,
        z_gamma_2loop_se_split: zg2_split,
        delta_c_2loop_1pi,
        abs_delta_c_2loop_1pi: delta_c_2loop_1pi.abs(),
        delta_c_2loop_cross_term,
        delta_c_2loop_total,
        abs_delta_c_2loop_total: delta_c_2loop_total.abs(),
        sigma1_p_rms: harm.sigma_p_rms,
        sigma1_m_mean: harm.sigma_m_mean,
    }
}

// =================================================================================================
// 2. PART 2: EXACT W(F_4) GROUP (1,152), REYNOLDS PROJECTION RANKS (d = 2, 4, 6) & ASTRO CLEARANCE
// =================================================================================================

/// Exact 2 * M integer representation of a W(F_4) orthogonal 4x4 matrix (entries in {-2, -1, 0, 1, 2}).
type Mat4F4 = [[i8; 4]; 4];

fn mat4f4_id() -> Mat4F4 {
    [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]
}

fn mat4f4_mul(a: &Mat4F4, b: &Mat4F4) -> Mat4F4 {
    let mut out = [[0i8; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0i32;
            for k in 0..4 {
                s += (a[i][k] as i32) * (b[k][j] as i32);
            }
            debug_assert_eq!(s % 2, 0);
            out[i][j] = (s / 2) as i8;
        }
    }
    out
}

fn mat4f4_is_orth(a: &Mat4F4) -> bool {
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0i32;
            for k in 0..4 {
                s += (a[k][i] as i32) * (a[k][j] as i32);
            }
            let expect = if i == j { 4 } else { 0 };
            if s != expect {
                return false;
            }
        }
    }
    true
}

fn mat4f4_pow(a: &Mat4F4, n: usize) -> Mat4F4 {
    let mut acc = mat4f4_id();
    for _ in 0..n {
        acc = mat4f4_mul(&acc, a);
    }
    acc
}

fn mat4f4_is_b4(a: &Mat4F4) -> bool {
    for i in 0..4 {
        for j in 0..4 {
            if a[i][j].abs() == 1 {
                return false;
            }
        }
    }
    true
}

fn generate_group(gens: &[Mat4F4]) -> Vec<Mat4F4> {
    let mut seen: BTreeSet<Mat4F4> = BTreeSet::new();
    let mut queue: VecDeque<Mat4F4> = VecDeque::new();
    let id = mat4f4_id();
    seen.insert(id);
    queue.push_back(id);
    while let Some(cur) = queue.pop_front() {
        for g in gens {
            let nxt = mat4f4_mul(&cur, g);
            if seen.insert(nxt) {
                queue.push_back(nxt);
            }
        }
    }
    seen.into_iter().collect()
}

fn generate_monomials(deg: usize) -> Vec<[usize; 4]> {
    let mut out = Vec::new();
    for e0 in 0..=deg {
        for e1 in 0..=(deg - e0) {
            for e2 in 0..=(deg - e0 - e1) {
                let e3 = deg - e0 - e1 - e2;
                out.push([e0, e1, e2, e3]);
            }
        }
    }
    out
}

/// Exact Sym^d(g) matrix acting on homogeneous degree-d polynomials in 4 variables.
/// Column j gives the coefficients of (g k)^{m_j} in the monomial basis {m_i}.
fn sym_pow_matrix(g: &Mat4F4, deg: usize, monos: &[[usize; 4]]) -> Vec<Vec<f64>> {
    let dim = monos.len();
    // Map [e0, e1, e2, e3] -> index in monos
    let mut idx_map = vec![vec![vec![vec![usize::MAX; deg + 1]; deg + 1]; deg + 1]; deg + 1];
    for (idx, m) in monos.iter().enumerate() {
        idx_map[m[0]][m[1]][m[2]][m[3]] = idx;
    }

    let mut gf = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            gf[i][j] = 0.5 * (g[i][j] as f64);
        }
    }

    // Fast path for signed permutation matrices in W(B_4)
    if mat4f4_is_b4(g) {
        let mut perm = [0usize; 4];
        let mut sgn = [0.0_f64; 4];
        for i in 0..4 {
            for j in 0..4 {
                if g[i][j] != 0 {
                    perm[i] = j;
                    sgn[i] = if g[i][j] > 0 { 1.0 } else { -1.0 };
                }
            }
        }
        let mut mat = vec![vec![0.0_f64; dim]; dim];
        for (col, m) in monos.iter().enumerate() {
            let mut dst = [0usize; 4];
            let mut coef = 1.0_f64;
            for i in 0..4 {
                dst[perm[i]] = m[i];
                if (m[i] & 1) == 1 {
                    coef *= sgn[i];
                }
            }
            let row = idx_map[dst[0]][dst[1]][dst[2]][dst[3]];
            mat[row][col] = coef;
        }
        return mat;
    }

    // General dense polynomial multiplication for non-B_4 elements
    let mul_lin = |poly: &Vec<([usize; 4], f64)>, row_g: &[f64; 4]| -> Vec<([usize; 4], f64)> {
        let mut acc: Vec<([usize; 4], f64)> = Vec::new();
        for &(exp, val) in poly {
            if val.abs() < 1e-18 {
                continue;
            }
            for k in 0..4 {
                let c = row_g[k];
                if c == 0.0 {
                    continue;
                }
                let mut ne = exp;
                ne[k] += 1;
                if let Some(entry) = acc.iter_mut().find(|x| x.0 == ne) {
                    entry.1 += val * c;
                } else {
                    acc.push((ne, val * c));
                }
            }
        }
        acc
    };

    // Precompute powers of each linear form (g k)_i^e for e = 0..=deg
    let mut lin_pows: Vec<Vec<Vec<([usize; 4], f64)>>> = Vec::with_capacity(4);
    for i in 0..4 {
        let mut pw = Vec::with_capacity(deg + 1);
        pw.push(vec![([0, 0, 0, 0], 1.0_f64)]);
        for _e in 1..=deg {
            let prev = pw.last().unwrap();
            pw.push(mul_lin(prev, &gf[i]));
        }
        lin_pows.push(pw);
    }

    let mut mat = vec![vec![0.0_f64; dim]; dim];
    for (col, m) in monos.iter().enumerate() {
        // Multiply lin_pows[0][m[0]] * lin_pows[1][m[1]] * lin_pows[2][m[2]] * lin_pows[3][m[3]]
        let mut cur = lin_pows[0][m[0]].clone();
        for axis in 1..4 {
            if m[axis] == 0 {
                continue;
            }
            let rhs = &lin_pows[axis][m[axis]];
            let mut nxt: Vec<([usize; 4], f64)> = Vec::new();
            for &(e1, v1) in &cur {
                for &(e2, v2) in rhs {
                    let ne = [e1[0] + e2[0], e1[1] + e2[1], e1[2] + e2[2], e1[3] + e2[3]];
                    if let Some(entry) = nxt.iter_mut().find(|x| x.0 == ne) {
                        entry.1 += v1 * v2;
                    } else {
                        nxt.push((ne, v1 * v2));
                    }
                }
            }
            cur = nxt;
        }
        for &(exp, val) in &cur {
            let row = idx_map[exp[0]][exp[1]][exp[2]][exp[3]];
            mat[row][col] += val;
        }
    }
    mat
}

fn dense_mat_mul(a: &[Vec<f64>], b: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut out = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i][k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i][j] += aik * b[k][j];
            }
        }
    }
    out
}

fn dense_frob_diff(a: &[Vec<f64>], b: &[Vec<f64>]) -> f64 {
    let n = a.len();
    let mut s = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let d = a[i][j] - b[i][j];
            s += d * d;
        }
    }
    s.sqrt()
}

fn dense_trace(a: &[Vec<f64>]) -> f64 {
    let mut tr = 0.0_f64;
    for i in 0..a.len() {
        tr += a[i][i];
    }
    tr
}

/// Deterministic partial-pivoting Gaussian-elimination numerical rank with threshold 1e-9.
fn dense_rank(a: &[Vec<f64>]) -> usize {
    let n = a.len();
    let mut m: Vec<Vec<f64>> = a.to_vec();
    let mut rank = 0usize;
    for col in 0..n {
        let mut piv_row = rank;
        let mut piv_val = 0.0_f64;
        for r in rank..n {
            let v = m[r][col].abs();
            if v > piv_val {
                piv_val = v;
                piv_row = r;
            }
        }
        if piv_val < 1e-9 {
            continue;
        }
        m.swap(rank, piv_row);
        let p = m[rank][col];
        for r in (rank + 1)..n {
            let f = m[r][col] / p;
            if f.abs() < 1e-18 {
                continue;
            }
            for c in col..n {
                m[r][c] -= f * m[rank][c];
            }
        }
        rank += 1;
        if rank == n {
            break;
        }
    }
    rank
}

/// Evaluate exact degree-6 W(F_4) anisotropic harmonic invariant I_6(k) = sum_{r in D_4^+} (r.k)^6 - (15/2) ||k||^6.
fn eval_i6(k: &[f64; 4]) -> f64 {
    let mut s = 0.0_f64;
    for r in &POS_D4_ROOTS {
        let d = (r[0] as f64) * k[0]
            + (r[1] as f64) * k[1]
            + (r[2] as f64) * k[2]
            + (r[3] as f64) * k[3];
        let d2 = d * d;
        s += d2 * d2 * d2;
    }
    let n2 = dot4(k, k);
    s - 7.5 * n2 * n2 * n2
}

/// Apply exact W(F_4) matrix g to vector k in R^4.
fn apply_wf4(g: &Mat4F4, k: &[f64; 4]) -> [f64; 4] {
    let mut out = [0.0_f64; 4];
    for i in 0..4 {
        let mut s = 0.0_f64;
        for j in 0..4 {
            s += 0.5 * (g[i][j] as f64) * k[j];
        }
        out[i] = s;
    }
    out
}

/// Deterministic Simpson quadrature of cosmological LIV distance factor
/// kappa_n(z) = (1 / H_0) int_0^z (1 + z')^n / sqrt(Omega_m (1 + z')^3 + Omega_L) dz'.
fn eval_cosmo_kappa_s(z: f64, power_n: i32) -> f64 {
    // Standard Planck cosmology: H_0 = 67.4 km/s/Mpc -> 1/H_0 = 4.5800e17 s, Omega_m = 0.315, Omega_L = 0.685.
    let inv_h0_s = 4.5800e17_f64;
    let omega_m = 0.315_f64;
    let omega_l = 0.685_f64;
    let n_steps = 1000usize;
    let h = z / (n_steps as f64);
    let f = |zp: f64| -> f64 {
        let opz = 1.0 + zp;
        opz.powi(power_n) / (omega_m * opz * opz * opz + omega_l).sqrt()
    };
    let mut acc = f(0.0) + f(z);
    for i in 1..n_steps {
        let zp = (i as f64) * h;
        acc += if (i & 1) == 1 { 4.0 } else { 2.0 } * f(zp);
    }
    inv_h0_s * (h / 3.0) * acc
}

struct Part2Report {
    wf4_order: usize,
    wb4_order: usize,
    wf4_closure_ok: bool,
    wf4_orth_ok: bool,
    coxeter_relations_ok: bool,
    coset_partition_ok: bool,
    dim_deg2: usize,
    dim_deg4: usize,
    dim_deg6: usize,
    rank_r2_wf4: usize,
    rank_r4_wf4: usize,
    rank_r6_wf4: usize,
    rank_r2_wb4: usize,
    rank_r4_wb4: usize,
    rank_r6_wb4: usize,
    trace_r2_wf4: f64,
    trace_r4_wf4: f64,
    trace_r6_wf4: f64,
    trace_r4_wb4: f64,
    trace_r6_wb4: f64,
    idemp_r2_wf4_err: f64,
    idemp_r4_wf4_err: f64,
    idemp_r6_wf4_err: f64,
    s3_grid_count: usize,
    s3_deg4_wf4_iso_max_err: f64,
    s3_deg4_wb4_aniso_spread: f64,
    s3_i6_wf4_invariance_max_err: f64,
    i6_at_e0: f64,
    i6_at_half_diag: f64,
    i6_at_1100: f64,
    i6_at_unit_1100: f64,
    e_planck_gev: f64,
    jacob_piran_prefactor_n2: f64,
    jacob_piran_prefactor_n4: f64,
    crab_limit_dc: f64,
    crab_collins_1loop_dc: f64,
    crab_collins_2loop_1pi_dc: f64,
    crab_collins_2loop_total_dc: f64,
    crab_z4_dim6_dc: f64,
    crab_wf4_dim8_dc: f64,
    crab_wf4_dim8_clearance_log10: f64,
    fermi_e_gev: f64,
    fermi_z: f64,
    fermi_limit_dt_s: f64,
    fermi_kappa2_s: f64,
    fermi_kappa4_s: f64,
    fermi_collins_1loop_dt_s: f64,
    fermi_z4_dim6_dt_s: f64,
    fermi_wf4_dim8_dt_s: f64,
    fermi_wf4_dim8_clearance_log10: f64,
    lhaaso_e_gev: f64,
    lhaaso_z: f64,
    lhaaso_limit_dt_s: f64,
    lhaaso_kappa2_s: f64,
    lhaaso_kappa4_s: f64,
    lhaaso_collins_1loop_dt_s: f64,
    lhaaso_z4_dim6_dt_s: f64,
    lhaaso_wf4_dim8_dt_s: f64,
    lhaaso_wf4_dim8_clearance_log10: f64,
}

fn run_part2_wf4_invariants_and_astro(
    collins_1loop_dc: f64,
    collins_2loop_1pi_dc: f64,
    collins_2loop_total_dc: f64,
) -> Part2Report {
    // 4 canonical F_4 simple reflections in exact 2*M coordinates:
    // s1: swap 1<->2, s2: swap 2<->3, s3: negate 3, s4: Hadamard H_4 reflection across (-1,1,1,1)/2.
    let s1: Mat4F4 = [[2, 0, 0, 0], [0, 0, 2, 0], [0, 2, 0, 0], [0, 0, 0, 2]];
    let s2: Mat4F4 = [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 0, 2], [0, 0, 2, 0]];
    let s3: Mat4F4 = [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, -2]];
    let s4: Mat4F4 = [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]];
    let s01: Mat4F4 = [[0, 2, 0, 0], [2, 0, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]];

    let id = mat4f4_id();
    let coxeter_relations_ok = mat4f4_pow(&s1, 2) == id
        && mat4f4_pow(&s2, 2) == id
        && mat4f4_pow(&s3, 2) == id
        && mat4f4_pow(&s4, 2) == id
        && mat4f4_pow(&mat4f4_mul(&s1, &s2), 3) == id
        && mat4f4_pow(&mat4f4_mul(&s2, &s3), 4) == id
        && mat4f4_pow(&mat4f4_mul(&s3, &s4), 3) == id
        && mat4f4_pow(&mat4f4_mul(&s1, &s3), 2) == id
        && mat4f4_pow(&mat4f4_mul(&s1, &s4), 2) == id
        && mat4f4_pow(&mat4f4_mul(&s2, &s4), 2) == id;

    let wf4 = generate_group(&[s1, s2, s3, s4]);
    let wb4 = generate_group(&[s01, s1, s2, s3]);
    let wf4_set: BTreeSet<Mat4F4> = wf4.iter().copied().collect();
    let wb4_set: BTreeSet<Mat4F4> = wb4.iter().copied().collect();

    let wf4_orth_ok = wf4.iter().all(mat4f4_is_orth);
    let wf4_closure_ok = wf4
        .iter()
        .all(|g| [s1, s2, s3, s4].iter().all(|s| wf4_set.contains(&mat4f4_mul(g, s))));

    // Find 3 exact left coset representatives c_0, c_1, c_2 such that W(F_4) = union_j c_j W(B_4).
    let mut coset_reps: Vec<Mat4F4> = Vec::new();
    let mut covered: BTreeSet<Mat4F4> = BTreeSet::new();
    for &g in &wf4 {
        if !covered.contains(&g) {
            coset_reps.push(g);
            for &h in &wb4 {
                covered.insert(mat4f4_mul(&g, &h));
            }
        }
    }
    let coset_partition_ok =
        coset_reps.len() == 3 && covered.len() == wf4.len() && wb4.iter().all(|h| wf4_set.contains(h))
            && wb4_set.len() == 384;

    let compute_reynolds = |deg: usize| -> (usize, Vec<Vec<f64>>, Vec<Vec<f64>>) {
        let monos = generate_monomials(deg);
        let dim = monos.len();
        let mut r_b4 = vec![vec![0.0_f64; dim]; dim];
        let inv_b4 = 1.0 / (wb4.len() as f64);
        for h in &wb4 {
            let sm = sym_pow_matrix(h, deg, &monos);
            for i in 0..dim {
                for j in 0..dim {
                    r_b4[i][j] += inv_b4 * sm[i][j];
                }
            }
        }
        let mut c_avg = vec![vec![0.0_f64; dim]; dim];
        let inv_c = 1.0 / (coset_reps.len() as f64);
        for c in &coset_reps {
            let sm = sym_pow_matrix(c, deg, &monos);
            for i in 0..dim {
                for j in 0..dim {
                    c_avg[i][j] += inv_c * sm[i][j];
                }
            }
        }
        // Since Sym^d(c_j * h) = Sym^d(h) * Sym^d(c_j) on polynomials p(k) -> p(g k),
        // the exact Reynolds projector over W(F_4) = union_j c_j W(B_4) is R_{B_4} * c_avg.
        let r_f4 = dense_mat_mul(&r_b4, &c_avg);
        (dim, r_b4, r_f4)
    };

    let (dim_deg2, r2_b4, r2_f4) = compute_reynolds(2);
    let (dim_deg4, r4_b4, r4_f4) = compute_reynolds(4);
    let (dim_deg6, r6_b4, r6_f4) = compute_reynolds(6);

    let rank_r2_wf4 = dense_rank(&r2_f4);
    let rank_r4_wf4 = dense_rank(&r4_f4);
    let rank_r6_wf4 = dense_rank(&r6_f4);
    let rank_r2_wb4 = dense_rank(&r2_b4);
    let rank_r4_wb4 = dense_rank(&r4_b4);
    let rank_r6_wb4 = dense_rank(&r6_b4);

    let trace_r2_wf4 = dense_trace(&r2_f4);
    let trace_r4_wf4 = dense_trace(&r4_f4);
    let trace_r6_wf4 = dense_trace(&r6_f4);
    let trace_r4_wb4 = dense_trace(&r4_b4);
    let trace_r6_wb4 = dense_trace(&r6_b4);

    let idemp_r2_wf4_err = dense_frob_diff(&dense_mat_mul(&r2_f4, &r2_f4), &r2_f4);
    let idemp_r4_wf4_err = dense_frob_diff(&dense_mat_mul(&r4_f4, &r4_f4), &r4_f4);
    let idemp_r6_wf4_err = dense_frob_diff(&dense_mat_mul(&r6_f4, &r6_f4), &r6_f4);

    // Deterministic 100-point quasi-uniform S^3 grid (Chebyshev/Kronecker irrational angles, ZERO PRNG!).
    let n_grid = 100usize;
    let mut s3_pts: Vec<[f64; 4]> = Vec::with_capacity(n_grid);
    let phi1 = 1.6180339887498949_f64;
    let phi2 = 1.3247179572447460_f64;
    let phi3 = 1.2207440846057595_f64;
    for i in 0..n_grid {
        let f = (i as f64) + 0.5;
        let u1 = (f / phi1).fract();
        let u2 = (f / phi2).fract();
        let u3 = (f / phi3).fract();
        let th1 = PI * u1;
        let th2 = PI * u2;
        let th3 = 2.0 * PI * u3;
        let x0 = th1.cos();
        let s1v = th1.sin();
        let x1 = s1v * th2.cos();
        let s2v = s1v * th2.sin();
        let x2 = s2v * th3.cos();
        let x3 = s2v * th3.sin();
        let norm = (x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3).sqrt();
        s3_pts.push([x0 / norm, x1 / norm, x2 / norm, x3 / norm]);
    }

    // Explicitly average over ALL 1,152 W(F_4) elements (and 384 W(B_4) elements) on all 100 S^3 points!
    let mut s3_deg4_wf4_iso_max_err = 0.0_f64;
    let mut wb4_min = f64::INFINITY;
    let mut wb4_max = f64::NEG_INFINITY;
    let mut s3_i6_wf4_invariance_max_err = 0.0_f64;

    for u in &s3_pts {
        let base_i6 = eval_i6(u);
        let mut avg_f4_k04 = 0.0_f64;
        for g in &wf4 {
            let gu = apply_wf4(g, u);
            let g0 = gu[0];
            avg_f4_k04 += g0 * g0 * g0 * g0;
            let gi6 = eval_i6(&gu);
            s3_i6_wf4_invariance_max_err = s3_i6_wf4_invariance_max_err.max((gi6 - base_i6).abs());
        }
        avg_f4_k04 /= wf4.len() as f64;
        // Exact isotropic spherical average of k_0^4 on S^3 is 1/8 = 0.125!
        s3_deg4_wf4_iso_max_err = s3_deg4_wf4_iso_max_err.max((avg_f4_k04 - 0.125).abs());

        let mut avg_b4_k04 = 0.0_f64;
        for h in &wb4 {
            let hu = apply_wf4(h, u);
            let h0 = hu[0];
            avg_b4_k04 += h0 * h0 * h0 * h0;
        }
        avg_b4_k04 /= wb4.len() as f64;
        wb4_min = wb4_min.min(avg_b4_k04);
        wb4_max = wb4_max.max(avg_b4_k04);
    }
    let s3_deg4_wb4_aniso_spread = wb4_max - wb4_min;

    let i6_at_e0 = eval_i6(&[1.0, 0.0, 0.0, 0.0]);
    let i6_at_half_diag = eval_i6(&[0.5, 0.5, 0.5, 0.5]);
    let i6_at_1100 = eval_i6(&[1.0, 1.0, 0.0, 0.0]);
    let inv_s2 = 1.0 / SQRT_2;
    let i6_at_unit_1100 = eval_i6(&[inv_s2, inv_s2, 0.0, 0.0]);

    // Astrophysical clearance of W(F_4) dim-8 O((E/M_Pl)^4) vs Z^4 dim-6 O((E/M_Pl)^2) vs Collins O_h O(1)
    // using exact Jacob-Piran (2008) cosmological delay formula:
    //   Delta t_n = ((n + 1) / 2) * (E / E_Pl)^n * kappa_n(z)
    // with prefactor (2 + 1) / 2 = 1.5 for dim-6 (n = 2) and (4 + 1) / 2 = 2.5 for dim-8 (n = 4).
    let e_planck_gev = 1.22089e19_f64;
    let jacob_piran_prefactor_n2 = 1.5_f64;
    let jacob_piran_prefactor_n4 = 2.5_f64;

    let crab_e_gev = 1.0e5_f64;
    let crab_limit_dc = 1.0e-15_f64;
    let crab_collins_1loop_dc = collins_1loop_dc.abs();
    let crab_collins_2loop_1pi_dc = collins_2loop_1pi_dc.abs();
    let crab_collins_2loop_total_dc = collins_2loop_total_dc.abs();
    let crab_z4_dim6_dc = (crab_e_gev / e_planck_gev).powi(2);
    let crab_wf4_dim8_dc = (crab_e_gev / e_planck_gev).powi(4);
    let crab_wf4_dim8_clearance_log10 = (crab_limit_dc / crab_wf4_dim8_dc).log10();

    let fermi_e_gev = 31.0_f64;
    let fermi_z = 0.903_f64;
    let fermi_limit_dt_s = 0.859_f64;
    let fermi_kappa2_s = eval_cosmo_kappa_s(fermi_z, 2);
    let fermi_kappa4_s = eval_cosmo_kappa_s(fermi_z, 4);
    let fermi_kappa0_s = eval_cosmo_kappa_s(fermi_z, 0);
    let fermi_collins_1loop_dt_s = crab_collins_1loop_dc * fermi_kappa0_s;
    let fermi_z4_dim6_dt_s =
        jacob_piran_prefactor_n2 * (fermi_e_gev / e_planck_gev).powi(2) * fermi_kappa2_s;
    let fermi_wf4_dim8_dt_s =
        jacob_piran_prefactor_n4 * (fermi_e_gev / e_planck_gev).powi(4) * fermi_kappa4_s;
    let fermi_wf4_dim8_clearance_log10 = (fermi_limit_dt_s / fermi_wf4_dim8_dt_s).log10();

    let lhaaso_e_gev = 18000.0_f64;
    let lhaaso_z = 0.151_f64;
    let lhaaso_limit_dt_s = 1.0_f64;
    let lhaaso_kappa2_s = eval_cosmo_kappa_s(lhaaso_z, 2);
    let lhaaso_kappa4_s = eval_cosmo_kappa_s(lhaaso_z, 4);
    let lhaaso_kappa0_s = eval_cosmo_kappa_s(lhaaso_z, 0);
    let lhaaso_collins_1loop_dt_s = crab_collins_1loop_dc * lhaaso_kappa0_s;
    let lhaaso_z4_dim6_dt_s =
        jacob_piran_prefactor_n2 * (lhaaso_e_gev / e_planck_gev).powi(2) * lhaaso_kappa2_s;
    let lhaaso_wf4_dim8_dt_s =
        jacob_piran_prefactor_n4 * (lhaaso_e_gev / e_planck_gev).powi(4) * lhaaso_kappa4_s;
    let lhaaso_wf4_dim8_clearance_log10 = (lhaaso_limit_dt_s / lhaaso_wf4_dim8_dt_s).log10();

    Part2Report {
        wf4_order: wf4.len(),
        wb4_order: wb4.len(),
        wf4_closure_ok,
        wf4_orth_ok,
        coxeter_relations_ok,
        coset_partition_ok,
        dim_deg2,
        dim_deg4,
        dim_deg6,
        rank_r2_wf4,
        rank_r4_wf4,
        rank_r6_wf4,
        rank_r2_wb4,
        rank_r4_wb4,
        rank_r6_wb4,
        trace_r2_wf4,
        trace_r4_wf4,
        trace_r6_wf4,
        trace_r4_wb4,
        trace_r6_wb4,
        idemp_r2_wf4_err,
        idemp_r4_wf4_err,
        idemp_r6_wf4_err,
        s3_grid_count: n_grid,
        s3_deg4_wf4_iso_max_err,
        s3_deg4_wb4_aniso_spread,
        s3_i6_wf4_invariance_max_err,
        i6_at_e0,
        i6_at_half_diag,
        i6_at_1100,
        i6_at_unit_1100,
        e_planck_gev,
        jacob_piran_prefactor_n2,
        jacob_piran_prefactor_n4,
        crab_limit_dc,
        crab_collins_1loop_dc,
        crab_collins_2loop_1pi_dc,
        crab_collins_2loop_total_dc,
        crab_z4_dim6_dc,
        crab_wf4_dim8_dc,
        crab_wf4_dim8_clearance_log10,
        fermi_e_gev,
        fermi_z,
        fermi_limit_dt_s,
        fermi_kappa2_s,
        fermi_kappa4_s,
        fermi_collins_1loop_dt_s,
        fermi_z4_dim6_dt_s,
        fermi_wf4_dim8_dt_s,
        fermi_wf4_dim8_clearance_log10,
        lhaaso_e_gev,
        lhaaso_z,
        lhaaso_limit_dt_s,
        lhaaso_kappa2_s,
        lhaaso_kappa4_s,
        lhaaso_collins_1loop_dt_s,
        lhaaso_z4_dim6_dt_s,
        lhaaso_wf4_dim8_dt_s,
        lhaaso_wf4_dim8_clearance_log10,
    }
}

// =================================================================================================
// 3. PART 3: EXACT O^+(4,1; Z[sqrt(2)]) RADIAL HOROSPHERE SCALE-HIERARCHY TOWER (k = 0..80)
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

/// Exact radial horosphere-scaling boost S_h in O^+(4,1; Z[sqrt(2)]) along (0, 4) plane
/// with eigenvalue lambda = 3 + 2 sqrt(2) on v_inf = (1, 0, 0, 0, 1).
fn horosphere_scale_boost(sign: i128) -> Mat5Z {
    let mut m = mat5z_id();
    m[0][0] = ZSqrt2::of_int(3);
    m[0][4] = ZSqrt2::new(0, 2 * sign);
    m[4][0] = ZSqrt2::new(0, 2 * sign);
    m[4][4] = ZSqrt2::of_int(3);
    m
}

/// Parabolic horosphere translation T_a in O^+(4,1; Z[sqrt(2)]) with step s = 2 along axis a+1.
fn horosphere_translation(axis: usize) -> Mat5Z {
    let mut m = mat5z_id();
    let idx = axis + 1;
    m[0][0] = ZSqrt2::of_int(3);
    m[0][idx] = ZSqrt2::of_int(2);
    m[0][4] = ZSqrt2::of_int(-2);
    m[idx][0] = ZSqrt2::of_int(2);
    m[idx][idx] = ZSqrt2::of_int(1);
    m[idx][4] = ZSqrt2::of_int(-2);
    m[4][0] = ZSqrt2::of_int(2);
    m[4][idx] = ZSqrt2::of_int(2);
    m[4][4] = ZSqrt2::of_int(-1);
    m
}

/// Stable H^4 geodesic rhombus holonomy Theta(kappa) = 4 atan(sqrt(3)*(cosh(kappa)-1)/(cosh(kappa)+3))
/// using cosh(kappa) - 1 = 2 sinh(kappa/2)^2 for full precision down to kappa ~ 1e-62.
fn stable_rhombus_theta(kappa: f64) -> f64 {
    let sh = (0.5 * kappa).sinh();
    let cm1 = 2.0 * sh * sh;
    let arg = (3.0_f64).sqrt() * cm1 / (4.0 + cm1);
    4.0 * arg.atan()
}

/// Stable curved Dirac Lichnerowicz defect delta_c^2(kappa) = (Theta(kappa) / (2 kappa))^2.
fn stable_lichnerowicz_defect(kappa: f64) -> f64 {
    if kappa < 1e-8 {
        // Exact Taylor expansion: Theta(kappa) / (2 kappa) = (sqrt(3)/4) * kappa * (1 - kappa^2 / 12 + ...)
        let k2 = kappa * kappa;
        let ratio = ((3.0_f64).sqrt() / 4.0) * kappa * (1.0 - k2 / 12.0);
        ratio * ratio
    } else {
        let th = stable_rhombus_theta(kappa);
        let ratio = th / (2.0 * kappa);
        ratio * ratio
    }
}

#[derive(Clone, Debug)]
struct ScaleLayerRow {
    k: usize,
    pell_a: Option<i128>,
    pell_b: Option<i128>,
    pell_norm: Option<i128>,
    lorentz_err: Option<i128>,
    inv_err: Option<i128>,
    eigen_err: Option<i128>,
    lambda_pow_k: f64,
    log10_lambda_pow_k: f64,
    kappa_k: f64,
    rhombus_theta_rad: f64,
    lichnerowicz_defect: f64,
    log10_lichnerowicz_defect: f64,
}

struct Part3Report {
    bare_eta0: f64,
    lambda_val: f64,
    lambda_inv_val: f64,
    lambda_prod_err: f64,
    sh_lorentz_err: i128,
    sh_inv_err: i128,
    sh_eigen_err: i128,
    sh_horo_conj_lorentz_err: i128,
    sh_horo_conj_cusp_err: i128,
    sh_horo_conj_step_scale_err: i128,
    sh_horo_inv_conj_lorentz_err: i128,
    sh_horo_inv_conj_cusp_err: i128,
    sh_horo_inv_conj_step_scale_err: i128,
    k0_theta_rad: f64,
    k0_lichnerowicz_defect: f64,
    k10_lambda: f64,
    k10_lichnerowicz_defect: f64,
    k79_log10_lambda: f64,
    k80_lambda: f64,
    k80_log10_lambda: f64,
    first_k_clearing_1e_15: usize,
    first_k_exceeding_1e61: usize,
    exact_tower_k0_to_k10: Vec<ScaleLayerRow>,
    milestone_layers: Vec<ScaleLayerRow>,
}

fn run_part3_horosphere_scale_hierarchy() -> Part3Report {
    let eta5 = eta5_minkowski();
    let id5 = mat5z_id();
    let v_inf: Vec5Z = [
        ZSqrt2::ONE,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ZERO,
        ZSqrt2::ONE,
    ];
    let s_h = horosphere_scale_boost(1);
    let s_h_inv = horosphere_scale_boost(-1);
    let lam_z = ZSqrt2::new(3, 2);
    let lam_inv_z = ZSqrt2::new(3, -2);
    assert_eq!(lam_z.mul(lam_inv_z), ZSqrt2::ONE);

    let sh_lorentz_err = mat5z_max_diff(&mat5z_mul(&mat5z_transpose(&s_h), &mat5z_mul(&eta5, &s_h)), &eta5);
    let sh_inv_err = mat5z_max_diff(&mat5z_mul(&s_h, &s_h_inv), &id5)
        .max(mat5z_max_diff(&mat5z_mul(&s_h_inv, &s_h), &id5));
    let sv_expect: Vec5Z = [lam_z, ZSqrt2::ZERO, ZSqrt2::ZERO, ZSqrt2::ZERO, lam_z];
    let sh_eigen_err = vec5z_max_diff(&mat5z_vec(&s_h, &v_inf), &sv_expect);

    // Verify forward conjugation S_h * T_a * S_h^{-1} (expanding step 2 -> 2 * lambda = 6 + 4 sqrt(2))
    // and inverse conjugation S_h^{-1} * T_a * S_h (shrinking horospheric step 2 -> 2 * lambda^{-1}
    // = 6 - 4 sqrt(2)). S_h is an exact H^4 isometry preserving intrinsic bulk curvature eta_0 = arccosh(3),
    // while generating the exact exponential horospheric wavelength-to-step scale ratio N = lambda^k.
    let mut sh_horo_conj_lorentz_err = 0_i128;
    let mut sh_horo_conj_cusp_err = 0_i128;
    let mut sh_horo_conj_step_scale_err = 0_i128;
    let mut sh_horo_inv_conj_lorentz_err = 0_i128;
    let mut sh_horo_inv_conj_cusp_err = 0_i128;
    let mut sh_horo_inv_conj_step_scale_err = 0_i128;
    let two_lam = ZSqrt2::of_int(2).mul(lam_z);
    let two_lam_inv = ZSqrt2::of_int(2).mul(lam_inv_z);
    for axis in 0..3 {
        let t_a = horosphere_translation(axis);
        let idx = axis + 1;

        let conj = mat5z_mul(&mat5z_mul(&s_h, &t_a), &s_h_inv);
        sh_horo_conj_lorentz_err = sh_horo_conj_lorentz_err
            .max(mat5z_max_diff(&mat5z_mul(&mat5z_transpose(&conj), &mat5z_mul(&eta5, &conj)), &eta5));
        sh_horo_conj_cusp_err = sh_horo_conj_cusp_err.max(vec5z_max_diff(&mat5z_vec(&conj, &v_inf), &v_inf));
        // Entry (0, axis + 1) of parabolic T(s) is s, and under S_h T_a S_h^{-1} it becomes 2 * lambda = 6 + 4 sqrt(2).
        sh_horo_conj_step_scale_err = sh_horo_conj_step_scale_err
            .max(conj[0][idx].sub(two_lam).max_abs_comp())
            .max(conj[idx][0].sub(two_lam).max_abs_comp());

        let inv_conj = mat5z_mul(&mat5z_mul(&s_h_inv, &t_a), &s_h);
        sh_horo_inv_conj_lorentz_err = sh_horo_inv_conj_lorentz_err.max(mat5z_max_diff(
            &mat5z_mul(&mat5z_transpose(&inv_conj), &mat5z_mul(&eta5, &inv_conj)),
            &eta5,
        ));
        sh_horo_inv_conj_cusp_err =
            sh_horo_inv_conj_cusp_err.max(vec5z_max_diff(&mat5z_vec(&inv_conj, &v_inf), &v_inf));
        // Under S_h^{-1} T_a S_h the horospheric step shrinks to 2 * lambda^{-1} = 6 - 4 sqrt(2).
        sh_horo_inv_conj_step_scale_err = sh_horo_inv_conj_step_scale_err
            .max(inv_conj[0][idx].sub(two_lam_inv).max_abs_comp())
            .max(inv_conj[idx][0].sub(two_lam_inv).max_abs_comp());
    }

    let lambda_val = 3.0 + 2.0 * SQRT_2;
    let lambda_inv_val = 3.0 - 2.0 * SQRT_2;
    let lambda_prod_err = (lambda_val * lambda_inv_val - 1.0).abs();
    let bare_eta0 = lambda_val.ln();
    let log10_lam = lambda_val.log10();
    let log10_coeff = (3.0 * bare_eta0 * bare_eta0 / 16.0).log10();

    // Exact i128 tower for k = 0..=10
    let mut exact_tower_k0_to_k10 = Vec::with_capacity(11);
    let mut cur_s = mat5z_id();
    let mut cur_s_inv = mat5z_id();
    let mut cur_lam = ZSqrt2::ONE;
    for k in 0..=10 {
        let lorentz_err =
            mat5z_max_diff(&mat5z_mul(&mat5z_transpose(&cur_s), &mat5z_mul(&eta5, &cur_s)), &eta5);
        let inv_err = mat5z_max_diff(&mat5z_mul(&cur_s, &cur_s_inv), &id5);
        let ev_expect: Vec5Z = [cur_lam, ZSqrt2::ZERO, ZSqrt2::ZERO, ZSqrt2::ZERO, cur_lam];
        let eigen_err = vec5z_max_diff(&mat5z_vec(&cur_s, &v_inf), &ev_expect);

        let lam_k = cur_lam.to_f64();
        let kap_k = bare_eta0 / lam_k;
        let th_k = stable_rhombus_theta(kap_k);
        let def_k = stable_lichnerowicz_defect(kap_k);
        let log10_def = if def_k > 0.0 {
            def_k.log10()
        } else {
            log10_coeff - 2.0 * (k as f64) * log10_lam
        };

        exact_tower_k0_to_k10.push(ScaleLayerRow {
            k,
            pell_a: Some(cur_lam.a),
            pell_b: Some(cur_lam.b),
            pell_norm: Some(cur_lam.norm()),
            lorentz_err: Some(lorentz_err),
            inv_err: Some(inv_err),
            eigen_err: Some(eigen_err),
            lambda_pow_k: lam_k,
            log10_lambda_pow_k: (k as f64) * log10_lam,
            kappa_k: kap_k,
            rhombus_theta_rad: th_k,
            lichnerowicz_defect: def_k,
            log10_lichnerowicz_defect: log10_def,
        });

        cur_s = mat5z_mul(&cur_s, &s_h);
        cur_s_inv = mat5z_mul(&cur_s_inv, &s_h_inv);
        cur_lam = cur_lam.mul(lam_z);
    }

    // Milestone layers up to k = 80 (exact log10 + f64, with Option None for i128 fields above k = 10!)
    let mut milestone_layers = Vec::new();
    for &k in &[0usize, 1, 5, 9, 10, 20, 40, 60, 79, 80] {
        if k <= 10 {
            milestone_layers.push(exact_tower_k0_to_k10[k].clone());
        } else {
            let log10_lk = (k as f64) * log10_lam;
            let lam_k = 10.0_f64.powf(log10_lk);
            let kap_k = bare_eta0 / lam_k;
            let th_k = stable_rhombus_theta(kap_k);
            let def_k = stable_lichnerowicz_defect(kap_k);
            let log10_def = log10_coeff - 2.0 * log10_lk;
            milestone_layers.push(ScaleLayerRow {
                k,
                pell_a: None,
                pell_b: None,
                pell_norm: None,
                lorentz_err: None,
                inv_err: None,
                eigen_err: None,
                lambda_pow_k: lam_k,
                log10_lambda_pow_k: log10_lk,
                kappa_k: kap_k,
                rhombus_theta_rad: th_k,
                lichnerowicz_defect: def_k,
                log10_lichnerowicz_defect: log10_def,
            });
        }
    }

    let mut first_k_clearing_1e_15 = 0usize;
    for k in 0..=80 {
        let def = stable_lichnerowicz_defect(bare_eta0 / lambda_val.powi(k as i32));
        if def < 1e-15 {
            first_k_clearing_1e_15 = k;
            break;
        }
    }
    let mut first_k_exceeding_1e61 = 0usize;
    for k in 0..=100 {
        if (k as f64) * log10_lam > 61.0 {
            first_k_exceeding_1e61 = k;
            break;
        }
    }

    let k0_row = &exact_tower_k0_to_k10[0];
    let k10_row = &exact_tower_k0_to_k10[10];
    let k79_log10_lambda = 79.0 * log10_lam;
    let k80_log10_lambda = 80.0 * log10_lam;
    let k80_lambda = 10.0_f64.powf(k80_log10_lambda);

    Part3Report {
        bare_eta0,
        lambda_val,
        lambda_inv_val,
        lambda_prod_err,
        sh_lorentz_err,
        sh_inv_err,
        sh_eigen_err,
        sh_horo_conj_lorentz_err,
        sh_horo_conj_cusp_err,
        sh_horo_conj_step_scale_err,
        sh_horo_inv_conj_lorentz_err,
        sh_horo_inv_conj_cusp_err,
        sh_horo_inv_conj_step_scale_err,
        k0_theta_rad: k0_row.rhombus_theta_rad,
        k0_lichnerowicz_defect: k0_row.lichnerowicz_defect,
        k10_lambda: k10_row.lambda_pow_k,
        k10_lichnerowicz_defect: k10_row.lichnerowicz_defect,
        k79_log10_lambda,
        k80_lambda,
        k80_log10_lambda,
        first_k_clearing_1e_15,
        first_k_exceeding_1e61,
        exact_tower_k0_to_k10,
        milestone_layers,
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

fn fmt_opt_i128(opt: Option<i128>) -> String {
    match opt {
        Some(v) => format!("{}", v),
        None => "null".to_string(),
    }
}

fn format_two_loop_row(r: &TwoLoopRow, indent: &str) -> String {
    format!(
        "{{\n\
         {i}  \"l\": {},\n\
         {i}  \"a_t\": {},\n\
         {i}  \"a_s\": {},\n\
         {i}  \"alpha\": {},\n\
         {i}  \"tree_level_speed_mismatch\": {},\n\
         {i}  \"pi1_zero_max_abs\": {},\n\
         {i}  \"pi1_ward_all_k_max_abs\": {},\n\
         {i}  \"pi1_orbit_spotcheck_err\": {},\n\
         {i}  \"pi1_cont_zero_max_abs\": {},\n\
         {i}  \"pi1_cont_long_max_abs\": {},\n\
         {i}  \"pi2_cont_zero_max_abs\": {},\n\
         {i}  \"pi2_cont_long_max_abs\": {},\n\
         {i}  \"pi2_discrete_ward_axis_max_abs\": {},\n\
         {i}  \"pi2_discrete_ward_mixed_err\": {},\n\
         {i}  \"z_psi_1loop_00\": {},\n\
         {i}  \"z_psi_1loop_ss\": {},\n\
         {i}  \"z_psi_1loop_offdiag_max\": {},\n\
         {i}  \"z_psi_1loop_split\": {},\n\
         {i}  \"z_gamma_1loop_e\": {},\n\
         {i}  \"z_gamma_1loop_b\": {},\n\
         {i}  \"z_gamma_1loop_split\": {},\n\
         {i}  \"delta_c_1loop\": {},\n\
         {i}  \"abs_delta_c_1loop\": {},\n\
         {i}  \"z_psi_2loop_vp_00\": {},\n\
         {i}  \"z_psi_2loop_vp_ss\": {},\n\
         {i}  \"z_psi_2loop_vp_offdiag_max\": {},\n\
         {i}  \"z_psi_2loop_vp_split\": {},\n\
         {i}  \"z_gamma_2loop_se_e\": {},\n\
         {i}  \"z_gamma_2loop_se_b\": {},\n\
         {i}  \"z_gamma_2loop_se_split\": {},\n\
         {i}  \"delta_c_2loop_1pi\": {},\n\
         {i}  \"abs_delta_c_2loop_1pi\": {},\n\
         {i}  \"delta_c_2loop_cross_term\": {},\n\
         {i}  \"delta_c_2loop_total\": {},\n\
         {i}  \"abs_delta_c_2loop_total\": {},\n\
         {i}  \"sigma1_p_rms\": {},\n\
         {i}  \"sigma1_m_mean\": {}\n\
         {i}}}",
        r.l,
        fmt_f64(r.a_t),
        fmt_f64(r.a_s),
        fmt_f64(r.alpha),
        fmt_f64(r.tree_level_speed_mismatch),
        fmt_f64(r.pi1_zero_max_abs),
        fmt_f64(r.pi1_ward_all_k_max_abs),
        fmt_opt_f64(r.pi1_orbit_spotcheck_err),
        fmt_f64(r.pi1_cont_zero_max_abs),
        fmt_f64(r.pi1_cont_long_max_abs),
        fmt_f64(r.pi2_cont_zero_max_abs),
        fmt_f64(r.pi2_cont_long_max_abs),
        fmt_opt_f64(r.pi2_discrete_ward_axis_max_abs),
        fmt_opt_f64(r.pi2_discrete_ward_mixed_err),
        fmt_f64(r.z_psi_1loop_00),
        fmt_f64(r.z_psi_1loop_ss),
        fmt_f64(r.z_psi_1loop_offdiag_max),
        fmt_f64(r.z_psi_1loop_split),
        fmt_f64(r.z_gamma_1loop_e),
        fmt_f64(r.z_gamma_1loop_b),
        fmt_f64(r.z_gamma_1loop_split),
        fmt_f64(r.delta_c_1loop),
        fmt_f64(r.abs_delta_c_1loop),
        fmt_f64(r.z_psi_2loop_vp_00),
        fmt_f64(r.z_psi_2loop_vp_ss),
        fmt_f64(r.z_psi_2loop_vp_offdiag_max),
        fmt_f64(r.z_psi_2loop_vp_split),
        fmt_f64(r.z_gamma_2loop_se_e),
        fmt_f64(r.z_gamma_2loop_se_b),
        fmt_f64(r.z_gamma_2loop_se_split),
        fmt_f64(r.delta_c_2loop_1pi),
        fmt_f64(r.abs_delta_c_2loop_1pi),
        fmt_f64(r.delta_c_2loop_cross_term),
        fmt_f64(r.delta_c_2loop_total),
        fmt_f64(r.abs_delta_c_2loop_total),
        fmt_f64(r.sigma1_p_rms),
        fmt_f64(r.sigma1_m_mean),
        i = indent,
    )
}

fn format_scale_row(r: &ScaleLayerRow, indent: &str) -> String {
    format!(
        "{{\n\
         {i}  \"k\": {},\n\
         {i}  \"pell_a\": {},\n\
         {i}  \"pell_b\": {},\n\
         {i}  \"pell_norm\": {},\n\
         {i}  \"lorentz_err\": {},\n\
         {i}  \"inv_err\": {},\n\
         {i}  \"eigen_err\": {},\n\
         {i}  \"lambda_pow_k\": {},\n\
         {i}  \"log10_lambda_pow_k\": {},\n\
         {i}  \"kappa_k\": {},\n\
         {i}  \"rhombus_theta_rad\": {},\n\
         {i}  \"lichnerowicz_defect\": {},\n\
         {i}  \"log10_lichnerowicz_defect\": {}\n\
         {i}}}",
        r.k,
        fmt_opt_i128(r.pell_a),
        fmt_opt_i128(r.pell_b),
        fmt_opt_i128(r.pell_norm),
        fmt_opt_i128(r.lorentz_err),
        fmt_opt_i128(r.inv_err),
        fmt_opt_i128(r.eigen_err),
        fmt_f64(r.lambda_pow_k),
        fmt_f64(r.log10_lambda_pow_k),
        fmt_f64(r.kappa_k),
        fmt_f64(r.rhombus_theta_rad),
        fmt_f64(r.lichnerowicz_defect),
        fmt_f64(r.log10_lichnerowicz_defect),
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

    // Part 1: Explicit 2-loop interacting lattice QED skeleton on 4D D_4*
    let l8_wf4 = run_two_loop_lattice_qed(8, 1.0, ALPHA_QED, true, true);
    let l8_collins_125 = run_two_loop_lattice_qed(8, 1.25, ALPHA_QED, true, true);
    let l8_collins_125_2alpha = run_two_loop_lattice_qed(8, 1.25, 2.0 * ALPHA_QED, false, false);

    let alpha1_scaling_ratio = l8_collins_125_2alpha.delta_c_1loop / l8_collins_125.delta_c_1loop;
    let alpha2_1pi_scaling_ratio =
        l8_collins_125_2alpha.delta_c_2loop_1pi / l8_collins_125.delta_c_2loop_1pi;
    let alpha2_cross_term_scaling_ratio =
        l8_collins_125_2alpha.delta_c_2loop_cross_term / l8_collins_125.delta_c_2loop_cross_term;
    let alpha2_total_scaling_ratio =
        l8_collins_125_2alpha.delta_c_2loop_total / l8_collins_125.delta_c_2loop_total;
    let alpha2_fermion_vp_ratio =
        l8_collins_125_2alpha.z_psi_2loop_vp_split / l8_collins_125.z_psi_2loop_vp_split;
    let alpha2_photon_se_ratio =
        l8_collins_125_2alpha.z_gamma_2loop_se_split / l8_collins_125.z_gamma_2loop_se_split;

    let (l8_collins_080, l12_wf4, l12_collins_125) = if mode == "full" {
        (
            Some(run_two_loop_lattice_qed(8, 0.80, ALPHA_QED, false, false)),
            Some(run_two_loop_lattice_qed(12, 1.0, ALPHA_QED, false, false)),
            Some(run_two_loop_lattice_qed(12, 1.25, ALPHA_QED, false, false)),
        )
    } else {
        (None, None, None)
    };

    // Part 2: Exact W(F_4) group (1,152), Reynolds ranks (d=2,4,6) & Jacob-Piran dim-8 astro clearance
    let collins_1_ref = l12_collins_125
        .as_ref()
        .map(|r| r.delta_c_1loop)
        .unwrap_or(l8_collins_125.delta_c_1loop);
    let collins_2_1pi_ref = l12_collins_125
        .as_ref()
        .map(|r| r.delta_c_2loop_1pi)
        .unwrap_or(l8_collins_125.delta_c_2loop_1pi);
    let collins_2_total_ref = l12_collins_125
        .as_ref()
        .map(|r| r.delta_c_2loop_total)
        .unwrap_or(l8_collins_125.delta_c_2loop_total);
    let p2 = run_part2_wf4_invariants_and_astro(
        collins_1_ref,
        collins_2_1pi_ref,
        collins_2_total_ref,
    );

    // Part 3: Exact O^+(4,1; Z[sqrt(2)]) horosphere radial scale-hierarchy tower (k = 0..80)
    let p3 = run_part3_horosphere_scale_hierarchy();

    let runtime_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let l8_collins_080_json = match l8_collins_080 {
        Some(ref r) => format_two_loop_row(r, "    "),
        None => "null".to_string(),
    };
    let l12_wf4_json = match l12_wf4 {
        Some(ref r) => format_two_loop_row(r, "    "),
        None => "null".to_string(),
    };
    let l12_collins_json = match l12_collins_125 {
        Some(ref r) => format_two_loop_row(r, "    "),
        None => "null".to_string(),
    };
    let exact_tower_json = p3
        .exact_tower_k0_to_k10
        .iter()
        .map(|r| format_scale_row(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");
    let milestones_json = p3
        .milestone_layers
        .iter()
        .map(|r| format_scale_row(r, "      "))
        .collect::<Vec<_>>()
        .join(",\n      ");

    let bare_k_cp = 0.717_f64;
    let bare_k_cp_1loop_dc = (ALPHA_QED / PI) * bare_k_cp;
    let bare_k_cp_2loop_dc = (ALPHA_QED / PI).powi(2) * bare_k_cp;

    let json = format!(
        "{{\n\
         \x20 \"engine\": \"all-loop-lorentz-hierarchy-rust\",\n\
         \x20 \"mode\": \"{}\",\n\
         \x20 \"deterministic\": true,\n\
         \x20 \"runtime_ms\": {},\n\
         \x20 \"epistemic_scope\": {{\n\
         \x20   \"tier_b_two_loop_included\": \"gauge-invariant 2-loop vacuum-polarization fermion insertion (Sigma^(2)_VP), nearest-neighbor-projected Peierls-gauged effective-action photon 2-loop skeleton (Pi^(2)_(SE+V)), and exact O(alpha^2) (1-loop)^2 ratio-expansion cross-terms\",\n\
         \x20   \"tier_c_two_loop_omitted\": \"2-loop rainbow, crossed, and sunset fermion diagrams and non-projected internal-photon vertex exchange (while all-order W(F_4) invariance holds conditionally by Lean Theorem 2 whenever the full regulator preserves W(F_4))\",\n\
         \x20   \"horosphere_isometry_bridge\": \"S_h in O^+(4,1; Z[sqrt(2)]) is an exact H^4 isometry preserving intrinsic bulk curvature eta_0 = arccosh(3) while generating the exponential horospheric wavelength-to-step scale ratio N = lambda^k (substituted into the Regge subdivision bound as a scale-matching model bridge)\"\n\
         \x20 }},\n\
         \x20 \"part1_two_loop_interacting_qed\": {{\n\
         \x20   \"alpha_qed\": {},\n\
         \x20   \"m_ferm\": {},\n\
         \x20   \"r_wilson\": {},\n\
         \x20   \"mu_ir\": {},\n\
         \x20   \"alpha1_scaling_ratio\": {},\n\
         \x20   \"alpha2_1pi_scaling_ratio\": {},\n\
         \x20   \"alpha2_cross_term_scaling_ratio\": {},\n\
         \x20   \"alpha2_total_scaling_ratio\": {},\n\
         \x20   \"alpha2_fermion_vp_ratio\": {},\n\
         \x20   \"alpha2_photon_se_ratio\": {},\n\
         \x20   \"l8_wf4\": {},\n\
         \x20   \"l8_collins_125\": {},\n\
         \x20   \"l8_collins_080\": {},\n\
         \x20   \"l8_collins_125_2alpha\": {},\n\
         \x20   \"l12_wf4\": {},\n\
         \x20   \"l12_collins_125\": {}\n\
         \x20 }},\n\
         \x20 \"part2_wf4_invariants_and_astro\": {{\n\
         \x20   \"wf4_order\": {},\n\
         \x20   \"wb4_order\": {},\n\
         \x20   \"wf4_closure_ok\": {},\n\
         \x20   \"wf4_orth_ok\": {},\n\
         \x20   \"coxeter_relations_ok\": {},\n\
         \x20   \"coset_partition_ok\": {},\n\
         \x20   \"dim_deg2\": {},\n\
         \x20   \"dim_deg4\": {},\n\
         \x20   \"dim_deg6\": {},\n\
         \x20   \"rank_r2_wf4\": {},\n\
         \x20   \"rank_r4_wf4\": {},\n\
         \x20   \"rank_r6_wf4\": {},\n\
         \x20   \"rank_r2_wb4\": {},\n\
         \x20   \"rank_r4_wb4\": {},\n\
         \x20   \"rank_r6_wb4\": {},\n\
         \x20   \"trace_r2_wf4\": {},\n\
         \x20   \"trace_r4_wf4\": {},\n\
         \x20   \"trace_r6_wf4\": {},\n\
         \x20   \"trace_r4_wb4\": {},\n\
         \x20   \"trace_r6_wb4\": {},\n\
         \x20   \"idemp_r2_wf4_err\": {},\n\
         \x20   \"idemp_r4_wf4_err\": {},\n\
         \x20   \"idemp_r6_wf4_err\": {},\n\
         \x20   \"s3_grid_count\": {},\n\
         \x20   \"s3_deg4_wf4_iso_max_err\": {},\n\
         \x20   \"s3_deg4_wb4_aniso_spread\": {},\n\
         \x20   \"s3_i6_wf4_invariance_max_err\": {},\n\
         \x20   \"i6_at_e0\": {},\n\
         \x20   \"i6_at_half_diag\": {},\n\
         \x20   \"i6_at_1100\": {},\n\
         \x20   \"i6_at_unit_1100\": {},\n\
         \x20   \"astrophysical_clearance\": {{\n\
         \x20     \"e_planck_gev\": {},\n\
         \x20     \"jacob_piran_prefactor_n2\": {},\n\
         \x20     \"jacob_piran_prefactor_n4\": {},\n\
         \x20     \"crab_nebula\": {{\n\
         \x20       \"limit_dc\": {},\n\
         \x20       \"collins_1loop_dc\": {},\n\
         \x20       \"collins_2loop_1pi_dc\": {},\n\
         \x20       \"collins_2loop_total_dc\": {},\n\
         \x20       \"z4_dim6_dc\": {},\n\
         \x20       \"wf4_dim8_dc\": {},\n\
         \x20       \"wf4_dim8_clearance_log10\": {}\n\
         \x20     }},\n\
         \x20     \"fermi_lat_grb090510\": {{\n\
         \x20       \"e_gev\": {},\n\
         \x20       \"z\": {},\n\
         \x20       \"limit_dt_s\": {},\n\
         \x20       \"kappa2_s\": {},\n\
         \x20       \"kappa4_s\": {},\n\
         \x20       \"collins_1loop_dt_s\": {},\n\
         \x20       \"z4_dim6_dt_s\": {},\n\
         \x20       \"wf4_dim8_dt_s\": {},\n\
         \x20       \"wf4_dim8_clearance_log10\": {}\n\
         \x20     }},\n\
         \x20     \"lhaaso_grb221009a\": {{\n\
         \x20       \"e_gev\": {},\n\
         \x20       \"z\": {},\n\
         \x20       \"limit_dt_s\": {},\n\
         \x20       \"kappa2_s\": {},\n\
         \x20       \"kappa4_s\": {},\n\
         \x20       \"collins_1loop_dt_s\": {},\n\
         \x20       \"z4_dim6_dt_s\": {},\n\
         \x20       \"wf4_dim8_dt_s\": {},\n\
         \x20       \"wf4_dim8_clearance_log10\": {}\n\
         \x20     }}\n\
         \x20   }}\n\
         \x20 }},\n\
         \x20 \"part3_horosphere_scale_hierarchy\": {{\n\
         \x20   \"bare_eta0\": {},\n\
         \x20   \"lambda_val\": {},\n\
         \x20   \"lambda_inv_val\": {},\n\
         \x20   \"lambda_prod_err\": {},\n\
         \x20   \"sh_lorentz_err\": {},\n\
         \x20   \"sh_inv_err\": {},\n\
         \x20   \"sh_eigen_err\": {},\n\
         \x20   \"sh_horo_conj_lorentz_err\": {},\n\
         \x20   \"sh_horo_conj_cusp_err\": {},\n\
         \x20   \"sh_horo_conj_step_scale_err\": {},\n\
         \x20   \"sh_horo_inv_conj_lorentz_err\": {},\n\
         \x20   \"sh_horo_inv_conj_cusp_err\": {},\n\
         \x20   \"sh_horo_inv_conj_step_scale_err\": {},\n\
         \x20   \"k0_theta_rad\": {},\n\
         \x20   \"k0_lichnerowicz_defect\": {},\n\
         \x20   \"k10_lambda\": {},\n\
         \x20   \"k10_lichnerowicz_defect\": {},\n\
         \x20   \"k79_log10_lambda\": {},\n\
         \x20   \"k80_lambda\": {},\n\
         \x20   \"k80_log10_lambda\": {},\n\
         \x20   \"first_k_clearing_1e_15\": {},\n\
         \x20   \"first_k_exceeding_1e61\": {},\n\
         \x20   \"exact_tower_k0_to_k10\": [\n      {}\n    ],\n\
         \x20   \"milestone_layers\": [\n      {}\n    ]\n\
         \x20 }},\n\
         \x20 \"tier_c_boundary\": {{\n\
         \x20   \"s01_minkowski_00_entry\": 1,\n\
         \x20   \"bare_k_cp\": {},\n\
         \x20   \"bare_k_cp_1loop_dc\": {},\n\
         \x20   \"bare_k_cp_2loop_dc\": {},\n\
         \x20   \"epoch_k_obs\": 80,\n\
         \x20   \"nonperturbative_lorentzian_foliation_open\": true,\n\
         \x20   \"cosmological_epoch_k_selection_open\": true\n\
         \x20 }}\n\
         }}\n",
        mode,
        fmt_f64(runtime_ms),
        fmt_f64(ALPHA_QED),
        fmt_f64(M_FERM),
        fmt_f64(R_WILSON),
        fmt_f64(MU_IR),
        fmt_f64(alpha1_scaling_ratio),
        fmt_f64(alpha2_1pi_scaling_ratio),
        fmt_f64(alpha2_cross_term_scaling_ratio),
        fmt_f64(alpha2_total_scaling_ratio),
        fmt_f64(alpha2_fermion_vp_ratio),
        fmt_f64(alpha2_photon_se_ratio),
        format_two_loop_row(&l8_wf4, "    "),
        format_two_loop_row(&l8_collins_125, "    "),
        l8_collins_080_json,
        format_two_loop_row(&l8_collins_125_2alpha, "    "),
        l12_wf4_json,
        l12_collins_json,
        p2.wf4_order,
        p2.wb4_order,
        p2.wf4_closure_ok,
        p2.wf4_orth_ok,
        p2.coxeter_relations_ok,
        p2.coset_partition_ok,
        p2.dim_deg2,
        p2.dim_deg4,
        p2.dim_deg6,
        p2.rank_r2_wf4,
        p2.rank_r4_wf4,
        p2.rank_r6_wf4,
        p2.rank_r2_wb4,
        p2.rank_r4_wb4,
        p2.rank_r6_wb4,
        fmt_f64(p2.trace_r2_wf4),
        fmt_f64(p2.trace_r4_wf4),
        fmt_f64(p2.trace_r6_wf4),
        fmt_f64(p2.trace_r4_wb4),
        fmt_f64(p2.trace_r6_wb4),
        fmt_f64(p2.idemp_r2_wf4_err),
        fmt_f64(p2.idemp_r4_wf4_err),
        fmt_f64(p2.idemp_r6_wf4_err),
        p2.s3_grid_count,
        fmt_f64(p2.s3_deg4_wf4_iso_max_err),
        fmt_f64(p2.s3_deg4_wb4_aniso_spread),
        fmt_f64(p2.s3_i6_wf4_invariance_max_err),
        fmt_f64(p2.i6_at_e0),
        fmt_f64(p2.i6_at_half_diag),
        fmt_f64(p2.i6_at_1100),
        fmt_f64(p2.i6_at_unit_1100),
        fmt_f64(p2.e_planck_gev),
        fmt_f64(p2.jacob_piran_prefactor_n2),
        fmt_f64(p2.jacob_piran_prefactor_n4),
        fmt_f64(p2.crab_limit_dc),
        fmt_f64(p2.crab_collins_1loop_dc),
        fmt_f64(p2.crab_collins_2loop_1pi_dc),
        fmt_f64(p2.crab_collins_2loop_total_dc),
        fmt_f64(p2.crab_z4_dim6_dc),
        fmt_f64(p2.crab_wf4_dim8_dc),
        fmt_f64(p2.crab_wf4_dim8_clearance_log10),
        fmt_f64(p2.fermi_e_gev),
        fmt_f64(p2.fermi_z),
        fmt_f64(p2.fermi_limit_dt_s),
        fmt_f64(p2.fermi_kappa2_s),
        fmt_f64(p2.fermi_kappa4_s),
        fmt_f64(p2.fermi_collins_1loop_dt_s),
        fmt_f64(p2.fermi_z4_dim6_dt_s),
        fmt_f64(p2.fermi_wf4_dim8_dt_s),
        fmt_f64(p2.fermi_wf4_dim8_clearance_log10),
        fmt_f64(p2.lhaaso_e_gev),
        fmt_f64(p2.lhaaso_z),
        fmt_f64(p2.lhaaso_limit_dt_s),
        fmt_f64(p2.lhaaso_kappa2_s),
        fmt_f64(p2.lhaaso_kappa4_s),
        fmt_f64(p2.lhaaso_collins_1loop_dt_s),
        fmt_f64(p2.lhaaso_z4_dim6_dt_s),
        fmt_f64(p2.lhaaso_wf4_dim8_dt_s),
        fmt_f64(p2.lhaaso_wf4_dim8_clearance_log10),
        fmt_f64(p3.bare_eta0),
        fmt_f64(p3.lambda_val),
        fmt_f64(p3.lambda_inv_val),
        fmt_f64(p3.lambda_prod_err),
        p3.sh_lorentz_err,
        p3.sh_inv_err,
        p3.sh_eigen_err,
        p3.sh_horo_conj_lorentz_err,
        p3.sh_horo_conj_cusp_err,
        p3.sh_horo_conj_step_scale_err,
        p3.sh_horo_inv_conj_lorentz_err,
        p3.sh_horo_inv_conj_cusp_err,
        p3.sh_horo_inv_conj_step_scale_err,
        fmt_f64(p3.k0_theta_rad),
        fmt_f64(p3.k0_lichnerowicz_defect),
        fmt_f64(p3.k10_lambda),
        fmt_f64(p3.k10_lichnerowicz_defect),
        fmt_f64(p3.k79_log10_lambda),
        fmt_f64(p3.k80_lambda),
        fmt_f64(p3.k80_log10_lambda),
        p3.first_k_clearing_1e_15,
        p3.first_k_exceeding_1e61,
        exact_tower_json,
        milestones_json,
        fmt_f64(bare_k_cp),
        fmt_f64(bare_k_cp_1loop_dc),
        fmt_f64(bare_k_cp_2loop_dc),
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
        "[all-loop-lorentz-hierarchy-rust] mode={} runtime={:.1} ms | W(F4) L=8 |dc1|={:.2e} |dc2_1pi|={:.2e} |dc2_tot|={:.2e} | Collins(1.25) dc1={:.3e} dc2_1pi={:.3e} dc2_tot={:.3e} (alpha^2 ratio={:.12}) | |W(F4)|={} ranks=({},{},{}) | k=10 lam={:.3e} def={:.3e} | k=80 lam={:.3e}",
        mode,
        runtime_ms,
        l8_wf4.abs_delta_c_1loop,
        l8_wf4.abs_delta_c_2loop_1pi,
        l8_wf4.abs_delta_c_2loop_total,
        l8_collins_125.delta_c_1loop,
        l8_collins_125.delta_c_2loop_1pi,
        l8_collins_125.delta_c_2loop_total,
        alpha2_total_scaling_ratio,
        p2.wf4_order,
        p2.rank_r2_wf4,
        p2.rank_r4_wf4,
        p2.rank_r6_wf4,
        p3.k10_lambda,
        p3.k10_lichnerowicz_defect,
        p3.k80_lambda,
    );
}

// =================================================================================================
// 5. SIX DETERMINISTIC UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_wf4_two_loop_exact_isotropy_and_ward_identities() {
        let r8 = run_two_loop_lattice_qed(8, 1.0, ALPHA_QED, true, true);
        assert!(r8.tree_level_speed_mismatch < 1e-14);
        // Continuum q -> 0 masslessness decays exponentially with L (exact discrete Ward at all m != 0 < 1e-14)
        assert!(r8.pi1_zero_max_abs < 1e-4);
        assert!(r8.pi1_ward_all_k_max_abs < 1e-14);
        assert!(r8.pi1_orbit_spotcheck_err.unwrap() < 1e-14);
        assert!(r8.pi2_discrete_ward_axis_max_abs.unwrap() < 1e-15);
        assert!(r8.pi2_discrete_ward_mixed_err.unwrap() < 1e-15);
        assert!(r8.z_psi_1loop_offdiag_max < 1e-15);
        assert!(r8.z_psi_2loop_vp_offdiag_max < 1e-15);
        assert!(r8.abs_delta_c_1loop < 1e-15);
        assert!(r8.abs_delta_c_2loop_1pi < 1e-15);
        assert!(r8.delta_c_2loop_cross_term.abs() < 1e-17);
        assert!(r8.abs_delta_c_2loop_total < 1e-15);
    }

    #[test]
    fn test_collins_oh_two_loop_nonzero_and_exact_alpha_sq_scaling() {
        let r1 = run_two_loop_lattice_qed(8, 1.25, ALPHA_QED, true, true);
        let r2 = run_two_loop_lattice_qed(8, 1.25, 2.0 * ALPHA_QED, false, false);
        assert!(r1.pi1_zero_max_abs < 1e-4);
        assert!(r1.pi1_ward_all_k_max_abs < 1e-14);
        assert!(r1.pi1_orbit_spotcheck_err.unwrap() < 1e-14);
        assert!(r1.pi2_discrete_ward_axis_max_abs.unwrap() < 1e-15);
        assert!(r1.pi2_discrete_ward_mixed_err.unwrap() < 1e-15);
        assert!(r2.pi1_orbit_spotcheck_err.is_none());
        assert!(r2.pi2_discrete_ward_axis_max_abs.is_none());
        assert!(r2.pi2_discrete_ward_mixed_err.is_none());
        assert!(r1.abs_delta_c_1loop > 1e-4);
        assert!(r1.abs_delta_c_2loop_1pi > 1e-7);
        assert!(r1.delta_c_2loop_cross_term > 7e-6);
        assert!(r1.delta_c_2loop_total > 7e-6);
        assert!(r1.z_psi_2loop_vp_split.abs() > 5e-8);
        assert!(r1.z_gamma_2loop_se_split.abs() > 1e-7);
        assert!(((r2.delta_c_1loop / r1.delta_c_1loop) - 2.0).abs() < 1e-13);
        assert!(((r2.delta_c_2loop_1pi / r1.delta_c_2loop_1pi) - 4.0).abs() < 1e-12);
        assert!(((r2.delta_c_2loop_cross_term / r1.delta_c_2loop_cross_term) - 4.0).abs() < 1e-12);
        assert!(((r2.delta_c_2loop_total / r1.delta_c_2loop_total) - 4.0).abs() < 1e-12);
        assert!(((r2.z_psi_2loop_vp_split / r1.z_psi_2loop_vp_split) - 4.0).abs() < 1e-12);
        assert!(((r2.z_gamma_2loop_se_split / r1.z_gamma_2loop_se_split) - 4.0).abs() < 1e-12);
    }

    #[test]
    fn test_wf4_group_1152_and_reynolds_ranks_deg2_deg4_deg6() {
        let p2 = run_part2_wf4_invariants_and_astro(1.13e-3, -3.65e-7, 7.20e-6);
        assert_eq!(p2.wf4_order, 1152);
        assert_eq!(p2.wb4_order, 384);
        assert!(p2.wf4_closure_ok);
        assert!(p2.wf4_orth_ok);
        assert!(p2.coxeter_relations_ok);
        assert!(p2.coset_partition_ok);
        assert_eq!(p2.dim_deg2, 10);
        assert_eq!(p2.dim_deg4, 35);
        assert_eq!(p2.dim_deg6, 84);
        assert_eq!(p2.rank_r2_wf4, 1);
        assert_eq!(p2.rank_r4_wf4, 1);
        assert_eq!(p2.rank_r6_wf4, 2);
        assert_eq!(p2.rank_r2_wb4, 1);
        assert_eq!(p2.rank_r4_wb4, 2);
        assert_eq!(p2.rank_r6_wb4, 3);
        assert!((p2.trace_r2_wf4 - 1.0).abs() < 1e-12);
        assert!((p2.trace_r4_wf4 - 1.0).abs() < 1e-12);
        assert!((p2.trace_r6_wf4 - 2.0).abs() < 1e-12);
        assert!((p2.trace_r4_wb4 - 2.0).abs() < 1e-12);
        assert!((p2.trace_r6_wb4 - 3.0).abs() < 1e-12);
        assert!(p2.idemp_r2_wf4_err < 1e-13);
        assert!(p2.idemp_r4_wf4_err < 1e-13);
        assert!(p2.idemp_r6_wf4_err < 1e-13);
    }

    #[test]
    fn test_i6_invariance_nonvanishing_and_dim8_astro_clearance() {
        let p2 = run_part2_wf4_invariants_and_astro(1.13e-3, -3.65e-7, 7.20e-6);
        assert!(p2.s3_deg4_wf4_iso_max_err < 1e-13);
        assert!(p2.s3_deg4_wb4_aniso_spread > 0.12);
        assert!(p2.s3_i6_wf4_invariance_max_err < 1e-13);
        assert!((p2.i6_at_e0 + 1.5).abs() < 1e-14);
        assert!((p2.i6_at_half_diag + 1.5).abs() < 1e-14);
        assert!((p2.i6_at_1100 - 12.0).abs() < 1e-14);
        assert!((p2.i6_at_unit_1100 - 1.5).abs() < 1e-14);
        assert_eq!(p2.jacob_piran_prefactor_n2, 1.5);
        assert_eq!(p2.jacob_piran_prefactor_n4, 2.5);
        assert!(p2.crab_wf4_dim8_clearance_log10 > 41.0);
        assert!(p2.fermi_wf4_dim8_clearance_log10 > 51.0);
        assert!(p2.lhaaso_wf4_dim8_clearance_log10 > 41.5);
    }

    #[test]
    fn test_exact_zsqrt2_horosphere_scale_boost_and_tower() {
        let p3 = run_part3_horosphere_scale_hierarchy();
        assert_eq!(p3.sh_lorentz_err, 0);
        assert_eq!(p3.sh_inv_err, 0);
        assert_eq!(p3.sh_eigen_err, 0);
        assert_eq!(p3.sh_horo_conj_lorentz_err, 0);
        assert_eq!(p3.sh_horo_conj_cusp_err, 0);
        assert_eq!(p3.sh_horo_conj_step_scale_err, 0);
        assert_eq!(p3.sh_horo_inv_conj_lorentz_err, 0);
        assert_eq!(p3.sh_horo_inv_conj_cusp_err, 0);
        assert_eq!(p3.sh_horo_inv_conj_step_scale_err, 0);
        assert!(p3.lambda_prod_err < 1e-14);
        assert_eq!(p3.exact_tower_k0_to_k10.len(), 11);
        for row in &p3.exact_tower_k0_to_k10 {
            assert_eq!(row.pell_norm, Some(1));
            assert_eq!(row.lorentz_err, Some(0));
            assert_eq!(row.inv_err, Some(0));
            assert_eq!(row.eigen_err, Some(0));
        }
        assert_eq!(p3.exact_tower_k0_to_k10[10].pell_a, Some(22_619_537));
        assert_eq!(p3.exact_tower_k0_to_k10[10].pell_b, Some(15_994_428));
        assert!((p3.k0_theta_rad - 2.0 * PI / 3.0).abs() < 1e-14);
        assert!(p3.k0_lichnerowicz_defect > 1.0 / 3.0);
        assert!(p3.k10_lambda > 4.5e7);
        assert!(p3.k10_lichnerowicz_defect < 1e-15);
        assert_eq!(p3.first_k_clearing_1e_15, 10);
        assert!(p3.k79_log10_lambda < 61.0);
        assert!(p3.k80_log10_lambda > 61.0);
        assert!(p3.k80_lambda > 1e61);
        assert_eq!(p3.first_k_exceeding_1e61, 80);
    }

    #[test]
    fn test_milestone_option_null_discipline() {
        let p3 = run_part3_horosphere_scale_hierarchy();
        for row in &p3.milestone_layers {
            if row.k <= 10 {
                assert!(row.pell_a.is_some());
                assert!(row.lorentz_err == Some(0));
            } else {
                assert!(row.pell_a.is_none());
                assert!(row.pell_b.is_none());
                assert!(row.lorentz_err.is_none());
            }
        }
    }
}
