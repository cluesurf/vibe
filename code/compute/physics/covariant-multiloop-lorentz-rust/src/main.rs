#![forbid(unsafe_code)]
#![deny(warnings)]

// =================================================================================================
// Covariant Multi-Loop Lorentz Protection on D_4 / {3,4,3,4}
// Zero External Dependencies (Rust std only), 0 unsafe, 0 warnings, 100% Deterministic
//
// Directly audits all four remaining walls of B-41 left open by unitary-local-lorentz-balancing:
//
//   Part 1: Exact Equal-Rate Protection (eps = 0) via Non-Abelian A_4 = 2T / {+-1} Regular-Rep
//           Ward Identity & True Dirac-Basis Spin(4) Conjugation on Explicit 48x48 Operators
//     - Exact non-abelian A_4 group action on the 12 Hurwitz frames coupled to the true Dirac-basis
//       Spin(4) unitary spinor lift V_g = U_{W->D} diag(Q(u_g), I_2) U_{W->D}^dag, verifying exact
//       Dirac Clifford intertwining and ||V_g H_f V_g^dag - H_{g*f}||_F < 1e-14 across all 144 pairs.
//     - Verifies [L_g (x) V_g, H_reg] = 0 and [L_g (x) V_g, U_reg] = 0 for all 12 g in A_4, exact
//       isospectrality, A_4-equivariant Ward zero on matching A_4 FRAME_AXES_12 vs symmetry-breaking
//       controls hitting (108/121) eps^2, cleanly separated from cyclic C_12 orbits (exact 1/12 floor).
//
//   Part 2: Single-Bond Exact Annihilation of Cross-Site Phase-Lock via Purely Local Unitary
//           Odometers (12 / 144 and 12 / 144 / 1728) With Zero Spatial Disorder
//     - Exhaustive verification across all 12 * 144 = 1,728 asynchronous offsets (f_x0, g_y0) for
//       Bank A (mod 12) + Bank B (mod 144 odometer) and 1,728 phase-alignment offsets for Bank A/B/C
//       (mod 12 / 144 / 1728), plus pairwise marginals (A,B), (A,C), (B,C).
//     - Live evaluation on exact 144-pair 1-loop mixed-frame Yukawa-QED D_4 / (L D_4) BZ integrals
//       at L = 6 and L = 8: crushes fixed-Delta phase-lock (9.32e-4 at L=6, 7.06e-4 at L=8) to
//       < 1e-15 (> 10^12x suppression) on ONE SINGLE ISOLATED BOND with zero spatial disorder.
//
//   Part 3: Multi-Loop (2-Loop Boson Vacuum-Polarization Insertion & Overlapping Sunset) &
//           All-Order W(F_4) Group-Averaging + Palindromic BCH Scaling on 4D D_4
//     - Exact all-order Schur-Hurwitz 2T / {+-1} rank-2 projection on all 10 symmetric 4x4 basis
//       tensors (< 1e-15).
//     - Exact analytic 2-loop boson vacuum-polarization insertion C^{(2,vp,a,b,c)} (Pi_b(k) on
//       D_c(k)^2) across all 12^3 = 1,728 frame triples at L = 4 and L = 6, plus exact
//       non-factorizable 2-loop overlapping sunset C^{(2,sun,a,b,c)} across all 1,728 triples at L = 4.
//     - Explicit BCH scaling on U_48(a) vs palindromic U_96(a) across a in {0.16, 0.08, 0.04, 0.02}:
//       verifies O(a^2) cyclic vs O(a^3) palindromic unitary error (and O(a) vs O(a^2) generator
//       error) plus Planck-scale (a E)^2 suppression estimate, marking continuum non-perturbative
//       all-order RG flow as Tier C open.
//
//   Part 4: Bare-Rule Origin — Exact |V_1> Vacuum Obstruction, 1,152-Element W(F_4) Audit,
//           0D Single-Dock Twists (B_8, C_12), and Multi-Dock Cyclotron / Off-Diagonal Obstructions
//     - Exhaustive 1,152-element W(F_4) census + 0D single-dock Z[zeta_9][1/6] port-symmetry audits.
//     - Proves live on multi-dock D_4 lattice walks that composing spatial shift ports with B_8 or
//       C_12 bends every ballistic ray into a closed period-8 or period-12 cyclotron loop with net
//       displacement 0 (||sum B_8^t||_F = ||sum C_12^t||_F = 0), and that B_8 fails on off-diagonal
//       symmetric tensor T_{01} = e_0 e_1^T + e_1 e_0^T (Frob^2 = 0.5 vs 0.0 under internal A_4).
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{BTreeMap, HashMap};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const TWO_PI: f64 = 2.0 * PI;
const ALPHA_QED: f64 = 1.0 / 137.035_999_177;
const CRAB_LIMIT_SYNC: f64 = 1.09e-14;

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
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    CliConfig { mode, out_path }
}

// =================================================================================================
// 0. COMPLEX ARITHMETIC, 4x4 MATRICES, JACOBI EIGENSOLVER, REGRESSION & JSON HELPERS
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
    }
    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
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
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

type Mat4R = [[f64; 4]; 4];
type Mat4C = [[C64; 4]; 4];

fn mat4r_id() -> Mat4R {
    [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

fn mat4r_mul(a: &Mat4R, b: &Mat4R) -> Mat4R {
    let mut out = [[0.0_f64; 4]; 4];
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

fn mat4r_trans(a: &Mat4R) -> Mat4R {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4r_vec(a: &Mat4R, v: [f64; 4]) -> [f64; 4] {
    let mut out = [0.0_f64; 4];
    for i in 0..4 {
        out[i] = a[i][0] * v[0] + a[i][1] * v[1] + a[i][2] * v[2] + a[i][3] * v[3];
    }
    out
}

fn mat4r_conj(r: &Mat4R, m: &Mat4R) -> Mat4R {
    let rt = mat4r_trans(r);
    mat4r_mul(r, &mat4r_mul(m, &rt))
}

fn mat4r_to_c(a: &Mat4R) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = C64::new(a[i][j], 0.0);
        }
    }
    out
}

fn mat4c_id() -> Mat4C {
    let mut m = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        m[i][i] = C64::one();
    }
    m
}

fn mat4c_mul(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::zero();
            for k in 0..4 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4c_add(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].add(b[i][j]);
        }
    }
    out
}

fn mat4c_sub(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j].sub(b[i][j]);
        }
    }
    out
}

fn mat4c_dag(a: &Mat4C) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat4c_conj(u: &Mat4C, m: &Mat4C) -> Mat4C {
    let ud = mat4c_dag(u);
    mat4c_mul(u, &mat4c_mul(m, &ud))
}

fn mat4c_frob(a: &Mat4C) -> f64 {
    let mut s = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            s += a[i][j].norm_sq();
        }
    }
    s.sqrt()
}

fn mat4c_trace(a: &Mat4C) -> C64 {
    a[0][0].add(a[1][1]).add(a[2][2]).add(a[3][3])
}

fn mat4c_pow(a: &Mat4C, k: usize) -> Mat4C {
    let mut acc = mat4c_id();
    for _ in 0..k {
        acc = mat4c_mul(&acc, a);
    }
    acc
}

fn mat4c_unitarity_err(u: &Mat4C) -> f64 {
    let prod = mat4c_mul(&mat4c_dag(u), u);
    mat4c_frob(&mat4c_sub(&prod, &mat4c_id()))
}

fn mat4c_exp_minus_i(h: &Mat4C, step: f64) -> Mat4C {
    let scale_norm = mat4c_frob(h) * step.abs();
    let mut n_sq = 0u32;
    while (scale_norm / ((1u64 << n_sq) as f64)) > 0.125 {
        n_sq += 1;
    }
    let sub_step = step / ((1u64 << n_sq) as f64);
    let mut a = [[C64::zero(); 4]; 4];
    let minus_i = C64::new(0.0, -sub_step);
    for i in 0..4 {
        for j in 0..4 {
            a[i][j] = h[i][j].mul(minus_i);
        }
    }
    let mut sum = mat4c_id();
    let mut term = mat4c_id();
    for k in 1..=16 {
        term = mat4c_mul(&term, &a);
        let inv_k = 1.0 / (k as f64);
        for i in 0..4 {
            for j in 0..4 {
                term[i][j] = term[i][j].scale(inv_k);
                sum[i][j] = sum[i][j].add(term[i][j]);
            }
        }
    }
    for _ in 0..n_sq {
        sum = mat4c_mul(&sum, &sum);
    }
    sum
}

fn dense_mul(a: &[Vec<C64>], b: &[Vec<C64>]) -> Vec<Vec<C64>> {
    let n = a.len();
    let mut out = vec![vec![C64::zero(); n]; n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i][k];
            if aik.re == 0.0 && aik.im == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i][j] = out[i][j].add(aik.mul(b[k][j]));
            }
        }
    }
    out
}

fn dense_commutator_frob(a: &[Vec<C64>], b: &[Vec<C64>]) -> f64 {
    let ab = dense_mul(a, b);
    let ba = dense_mul(b, a);
    let n = a.len();
    let mut s = 0.0;
    for i in 0..n {
        for j in 0..n {
            s += ab[i][j].sub(ba[i][j]).norm_sq();
        }
    }
    s.sqrt()
}

fn dense_unitarity_err(u: &[Vec<C64>]) -> f64 {
    let n = u.len();
    let mut s = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::zero();
            for k in 0..n {
                acc = acc.add(u[k][i].conj().mul(u[k][j]));
            }
            let target = if i == j { 1.0 } else { 0.0 };
            s += (acc.re - target).powi(2) + acc.im * acc.im;
        }
    }
    s.sqrt()
}

fn jacobi_sym_4(mut m: Mat4R) -> [f64; 4] {
    for _ in 0..64 {
        let mut max_off = 0.0_f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..4 {
            for j in (i + 1)..4 {
                let mag = m[i][j].abs();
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
        let mpq = m[p][q];
        let diff = m[q][q] - m[p][p];
        let tau = diff / (2.0 * mpq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        let mut next = m;
        for r in 0..4 {
            if r != p && r != q {
                let mrp = m[r][p];
                let mrq = m[r][q];
                let nrp = c * mrp - s * mrq;
                let nrq = s * mrp + c * mrq;
                next[r][p] = nrp;
                next[p][r] = nrp;
                next[r][q] = nrq;
                next[q][r] = nrq;
            }
        }
        next[p][p] = m[p][p] - t * mpq;
        next[q][q] = m[q][q] + t * mpq;
        next[p][q] = 0.0;
        next[q][p] = 0.0;
        m = next;
    }
    let mut evals = [m[0][0], m[1][1], m[2][2], m[3][3]];
    evals.sort_by(|a, b| a.partial_cmp(b).unwrap());
    evals
}

fn traceless_sym4_spread_and_frob(m: &Mat4R) -> (f64, f64) {
    let tr4 = 0.25 * (m[0][0] + m[1][1] + m[2][2] + m[3][3]);
    let mut tl = [[0.0_f64; 4]; 4];
    let mut frob_sq = 0.0;
    for mu in 0..4 {
        for nu in 0..4 {
            let v = 0.5 * (m[mu][nu] + m[nu][mu]) - if mu == nu { tr4 } else { 0.0 };
            tl[mu][nu] = v;
            frob_sq += v * v;
        }
    }
    let evals = jacobi_sym_4(tl);
    (evals[3] - evals[0], frob_sq)
}

fn linear_regression_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let xm = xs.iter().sum::<f64>() / n;
    let ym = ys.iter().sum::<f64>() / n;
    let cov: f64 = xs.iter().zip(ys.iter()).map(|(x, y)| (x - xm) * (y - ym)).sum();
    let var: f64 = xs.iter().map(|x| (x - xm).powi(2)).sum();
    cov / var
}

fn fmt_f64(x: f64) -> String {
    if x == 0.0 {
        "0.0".to_string()
    } else if x.abs() >= 1e-4 && x.abs() < 1e7 {
        format!("{:.12}", x)
    } else {
        format!("{:.12e}", x)
    }
}

// =================================================================================================
// 1. EXACT 12-FRAME W(F_4)^+ HURWITZ MATRICES, COXETER C_12, B_8 & D_4 / (L D_4) BRILLOUIN ZONE
// =================================================================================================

const FRAME_AXES_12: [[f64; 4]; 12] = [
    [1.0, 0.0, 0.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0, 0.0],
    [0.0, 0.0, 0.0, 1.0],
    [0.5, 0.5, 0.5, 0.5],
    [0.5, -0.5, 0.5, -0.5],
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, -0.5, 0.5],
    [0.5, 0.5, 0.5, -0.5],
    [0.5, -0.5, 0.5, 0.5],
    [0.5, 0.5, -0.5, 0.5],
    [0.5, -0.5, -0.5, -0.5],
];

/// Left quaternion multiplication matrix L(u) in W(F_4)^+ (det = +1, L(u) e_0 = u).
fn hurwitz_left_mat(u: [f64; 4]) -> Mat4R {
    let [a, b, c, d] = u;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

/// Exact SU(2) quaternion representation Q(u) = a I_2 - i (b sigma_1 + c sigma_2 + d sigma_3)
/// satisfying Q(p) Q(q) = Q(p * q) and Q(u)^dag Q(u) = I_2 for every unit quaternion u.
fn quat_su2(u: [f64; 4]) -> [[C64; 2]; 2] {
    let [a, b, c, d] = u;
    [
        [C64::new(a, -d), C64::new(-c, -b)],
        [C64::new(c, -b), C64::new(a, d)],
    ]
}

/// Exact unitary basis transform U_{W->D} = (1 / sqrt(2)) [[I_2, I_2], [I_2, -I_2]] from Weyl
/// (chiral) basis to the standard Dirac basis (gamma_0^D = beta = diag(1, 1, -1, -1)).
fn weyl_to_dirac_mat4() -> Mat4C {
    let s = 1.0 / 2.0_f64.sqrt();
    let mut u = [[C64::zero(); 4]; 4];
    for i in 0..2 {
        u[i][i] = C64::new(s, 0.0);
        u[i][i + 2] = C64::new(s, 0.0);
        u[i + 2][i] = C64::new(s, 0.0);
        u[i + 2][i + 2] = C64::new(-s, 0.0);
    }
    u
}

/// Exact Hermitian Euclidean Dirac-basis gamma matrices gamma_mu^D = U_{W->D} gamma_mu^W U_{W->D}^dag
/// satisfying {gamma_mu^D, gamma_nu^D} = 2 delta_{mu nu} I_4 and gamma_0^D = diag(1, 1, -1, -1).
fn dirac_euclidean_gammas() -> [Mat4C; 4] {
    let u_wd = weyl_to_dirac_mat4();
    let mut out = [mat4c_id(); 4];
    for mu in 0..4 {
        let mut e = [0.0_f64; 4];
        e[mu] = 1.0;
        let q = quat_su2(e);
        let mut gw = [[C64::zero(); 4]; 4];
        for r in 0..2 {
            for c in 0..2 {
                gw[r][c + 2] = q[r][c];
                gw[r + 2][c] = q[c][r].conj();
            }
        }
        out[mu] = mat4c_conj(&u_wd, &gw);
    }
    out
}

/// True Dirac-basis Spin(4) unitary spinor lift V(u) = U_{W->D} diag(Q(u), I_2) U_{W->D}^dag
/// intertwining gamma_nu^D with L(u) in W(F_4)^+: V(u) gamma_nu^D V(u)^dag = sum_mu L(u)_{mu nu} gamma_mu^D.
fn hurwitz_dirac_spinor_unitary(u: [f64; 4]) -> Mat4C {
    let u_wd = weyl_to_dirac_mat4();
    let q = quat_su2(u);
    let mut sw = mat4c_id();
    sw[0][0] = q[0][0];
    sw[0][1] = q[0][1];
    sw[1][0] = q[1][0];
    sw[1][1] = q[1][1];
    mat4c_conj(&u_wd, &sw)
}

/// Exact non-abelian A_4 = 2T / {+-1} group product (g * f) and 2T sign cocycle s(g, f) in {+1, -1}
/// satisfying L(u_g) L(u_f) = s(g, f) L(u_{g * f}).
fn a4_mul_sign(g: usize, f: usize) -> (usize, f64) {
    let rg = hurwitz_left_mat(FRAME_AXES_12[g]);
    let prod = mat4r_vec(&rg, FRAME_AXES_12[f]);
    let mut sign = 1.0_f64;
    for &x in &prod {
        if x.abs() > 0.25 {
            sign = if x > 0.0 { 1.0 } else { -1.0 };
            break;
        }
    }
    let norm = [
        sign * prod[0],
        sign * prod[1],
        sign * prod[2],
        sign * prod[3],
    ];
    for h in 0..12 {
        let u = FRAME_AXES_12[h];
        let d2 = (norm[0] - u[0]).powi(2)
            + (norm[1] - u[1]).powi(2)
            + (norm[2] - u[2]).powi(2)
            + (norm[3] - u[3]).powi(2);
        if d2 < 1e-12 {
            return (h, sign);
        }
    }
    panic!("Hurwitz product left 2T / {{+-1}}");
}

/// Exact F_4 Coxeter element C_12 = s_1 s_2 s_3 s_4 in W(F_4)^+ (det = +1, order 12, C_12^6 = -I_4).
fn f4_coxeter_mat12() -> Mat4R {
    [
        [0.5, 0.5, 0.5, 0.5],
        [-0.5, 0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5, -0.5],
        [0.5, -0.5, 0.5, -0.5],
    ]
}

/// Exact B_4 subset W(F_4)^+ signed cyclic shift B_8(x0,x1,x2,x3) = (-x3,x0,x1,x2) (det=+1, ord 8).
fn wf4_b8_mat() -> Mat4R {
    [
        [0.0, 0.0, 0.0, -1.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
    ]
}

fn eval_traceless_quad_on_axes(weights: &[f64; 12], axes: &[[f64; 4]; 12]) -> (f64, f64) {
    let mut t_mat = [[0.0_f64; 4]; 4];
    let mut w_sum = 0.0_f64;
    for f in 0..12 {
        let w = weights[f];
        w_sum += w;
        let u = axes[f];
        for mu in 0..4 {
            for nu in 0..4 {
                t_mat[mu][nu] += w * u[mu] * u[nu];
            }
        }
    }
    let iso = 0.25 * w_sum;
    let mut frob_sq = 0.0_f64;
    for mu in 0..4 {
        t_mat[mu][mu] -= iso;
        for nu in 0..4 {
            let v = t_mat[mu][nu];
            frob_sq += v * v;
        }
    }
    let evals = jacobi_sym_4(t_mat);
    (evals[3] - evals[0], frob_sq)
}

fn eval_traceless_t_metrics(weights: &[f64; 12]) -> (f64, f64) {
    eval_traceless_quad_on_axes(weights, &FRAME_AXES_12)
}

fn apply_triality(tri: usize, p: [f64; 4]) -> [f64; 4] {
    match tri {
        0 => p,
        1 => [
            0.5 * (p[0] + p[1] + p[2] + p[3]),
            0.5 * (p[0] - p[1] + p[2] - p[3]),
            0.5 * (p[0] + p[1] - p[2] - p[3]),
            0.5 * (p[0] - p[1] - p[2] + p[3]),
        ],
        _ => [
            0.5 * (p[0] + p[1] + p[2] - p[3]),
            0.5 * (p[0] - p[1] + p[2] + p[3]),
            0.5 * (p[0] + p[1] - p[2] + p[3]),
            0.5 * (p[0] - p[1] - p[2] - p[3]),
        ],
    }
}

fn triality_matrix(tri: usize) -> Mat4R {
    let mut r = [[0.0_f64; 4]; 4];
    for col in 0..4 {
        let mut e = [0.0; 4];
        e[col] = 1.0;
        let out = apply_triality(tri, e);
        for row in 0..4 {
            r[row][col] = out[row];
        }
    }
    r
}

fn eval_sliced_d3_lap_jet3(
    axis: usize,
    p: [f64; 4],
) -> (f64, [f64; 4], Mat4R, [[[f64; 4]; 4]; 4]) {
    let mut lap = 2.0 * (1.0 - p[axis].cos());
    let mut g = [0.0_f64; 4];
    let mut h = [[0.0_f64; 4]; 4];
    let mut t = [[[0.0_f64; 4]; 4]; 4];

    let s_ax = p[axis].sin();
    let c_ax = p[axis].cos();
    g[axis] = 2.0 * s_ax;
    h[axis][axis] = 2.0 * c_ax;
    t[axis][axis][axis] = -2.0 * s_ax;

    let mut sp = [0usize; 3];
    let mut idx = 0;
    for mu in 0..4 {
        if mu != axis {
            sp[idx] = mu;
            idx += 1;
        }
    }
    for a in 0..3 {
        for b in (a + 1)..3 {
            let ia = sp[a];
            let ib = sp[b];
            let dp = p[ia] + p[ib];
            let dm = p[ia] - p[ib];
            let sp_sin = dp.sin();
            let sm_sin = dm.sin();
            let sp_cos = dp.cos();
            let sm_cos = dm.cos();

            lap += 0.5 * ((1.0 - sp_cos) + (1.0 - sm_cos));

            let ga = 0.5 * (sp_sin + sm_sin);
            let gb = 0.5 * (sp_sin - sm_sin);
            g[ia] += ga;
            g[ib] += gb;

            let haa = 0.5 * (sp_cos + sm_cos);
            let hab = 0.5 * (sp_cos - sm_cos);
            h[ia][ia] += haa;
            h[ib][ib] += haa;
            h[ia][ib] += hab;
            h[ib][ia] += hab;

            let t_aaa = -0.5 * (sp_sin + sm_sin);
            let t_aab = -0.5 * (sp_sin - sm_sin);
            t[ia][ia][ia] += t_aaa;
            t[ib][ib][ib] += t_aab;
            t[ia][ia][ib] += t_aab;
            t[ia][ib][ia] += t_aab;
            t[ib][ia][ia] += t_aab;
            t[ia][ib][ib] += t_aaa;
            t[ib][ia][ib] += t_aaa;
            t[ib][ib][ia] += t_aaa;
        }
    }
    (lap, g, h, t)
}

struct D4BzGroup {
    l_size: usize,
    coords: Vec<[isize; 4]>,
    momenta: Vec<[f64; 4]>,
}

impl D4BzGroup {
    fn new(l_size: usize) -> Self {
        assert!(l_size % 2 == 0, "D4 BZ requires even L");
        let cap = l_size * l_size * l_size * l_size;
        let mut coords = Vec::with_capacity(cap);
        let mut momenta = Vec::with_capacity(cap);
        let step = TWO_PI / (l_size as f64);
        for n0 in 0..l_size {
            for n1 in 0..l_size {
                for n2 in 0..l_size {
                    let par = (n0 + n1 + n2) & 1;
                    for m3 in 0..l_size {
                        let n3 = 2 * m3 + par;
                        coords.push([n0 as isize, n1 as isize, n2 as isize, n3 as isize]);
                        momenta.push([
                            step * (n0 as f64),
                            step * (n1 as f64),
                            step * (n2 as f64),
                            step * (n3 as f64),
                        ]);
                    }
                }
            }
        }
        Self {
            l_size,
            coords,
            momenta,
        }
    }

    #[inline]
    fn reduce_idx(&self, v: [isize; 4]) -> usize {
        let l = self.l_size as isize;
        let q0 = v[0].div_euclid(l);
        let r0 = (v[0] - l * q0) as usize;
        let q1 = v[1].div_euclid(l);
        let r1 = (v[1] - l * q1) as usize;
        let q2 = v[2].div_euclid(l);
        let r2 = (v[2] - l * q2) as usize;
        let v3_adj = v[3] - l * (q0 + q1 + q2);
        let r3 = v3_adj.rem_euclid(2 * l) as usize;
        let m3 = r3 >> 1;
        (((r0 * self.l_size + r1) * self.l_size + r2) * self.l_size) + m3
    }

    #[inline]
    fn add_idx(&self, i: usize, j: usize) -> usize {
        let a = self.coords[i];
        let b = self.coords[j];
        self.reduce_idx([a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]])
    }

    #[inline]
    fn sub_idx(&self, i: usize, j: usize) -> usize {
        let a = self.coords[i];
        let b = self.coords[j];
        self.reduce_idx([a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]])
    }
}

struct FrameBzCache {
    s_lab: Vec<[f64; 4]>,
    mk: Vec<f64>,
    dfk: Vec<f64>,
    dg: Vec<f64>,
    g_lab: Vec<[f64; 4]>,
    h_lab: Vec<Mat4R>,
    dg_grad: Vec<[f64; 4]>,
    m_grad: Vec<[f64; 4]>,
    m_hess: Vec<Mat4R>,
    s_grad: Vec<Mat4R>,
    s_hess: Vec<[[[f64; 4]; 4]; 4]>,
    df_grad: Vec<[f64; 4]>,
    df_hess: Vec<Mat4R>,
}

fn precompute_frame_bz_caches(bz: &D4BzGroup, m0: f64, m_ph: f64) -> Vec<FrameBzCache> {
    let n_pts = bz.momenta.len();
    let r_w = 1.0;
    let mut caches = Vec::with_capacity(12);
    for f in 0..12 {
        let tri = f / 4;
        let axis = f % 4;
        let r_mat = triality_matrix(tri);

        let mut s_lab_v = Vec::with_capacity(n_pts);
        let mut mk_v = Vec::with_capacity(n_pts);
        let mut dfk_v = Vec::with_capacity(n_pts);
        let mut dg_v = Vec::with_capacity(n_pts);
        let mut g_lab_v = Vec::with_capacity(n_pts);
        let mut h_lab_v = Vec::with_capacity(n_pts);
        let mut dg_grad_v = Vec::with_capacity(n_pts);
        let mut m_grad_v = Vec::with_capacity(n_pts);
        let mut m_hess_v = Vec::with_capacity(n_pts);
        let mut s_grad_v = Vec::with_capacity(n_pts);
        let mut s_hess_v = Vec::with_capacity(n_pts);
        let mut df_grad_v = Vec::with_capacity(n_pts);
        let mut df_hess_v = Vec::with_capacity(n_pts);

        for k in &bz.momenta {
            let kf = apply_triality(tri, *k);
            let (lap, gf, hf, tf) = eval_sliced_d3_lap_jet3(axis, kf);

            let mut g_lab = [0.0_f64; 4];
            for mu in 0..4 {
                let mut acc = 0.0;
                for i in 0..4 {
                    acc += r_mat[i][mu] * gf[i];
                }
                g_lab[mu] = acc;
            }
            let mut h_lab = [[0.0_f64; 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    let mut acc = 0.0;
                    for i in 0..4 {
                        for j in 0..4 {
                            acc += r_mat[i][mu] * r_mat[j][nu] * hf[i][j];
                        }
                    }
                    h_lab[mu][nu] = acc;
                }
            }
            let mut tmp1 = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                for j in 0..4 {
                    for l in 0..4 {
                        let mut acc = 0.0;
                        for i in 0..4 {
                            acc += r_mat[i][a] * tf[i][j][l];
                        }
                        tmp1[a][j][l] = acc;
                    }
                }
            }
            let mut tmp2 = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                for mu in 0..4 {
                    for l in 0..4 {
                        let mut acc = 0.0;
                        for j in 0..4 {
                            acc += r_mat[j][mu] * tmp1[a][j][l];
                        }
                        tmp2[a][mu][l] = acc;
                    }
                }
            }
            let mut t_lab = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                for mu in 0..4 {
                    for nu in 0..4 {
                        let mut acc = 0.0;
                        for l in 0..4 {
                            acc += r_mat[l][nu] * tmp2[a][mu][l];
                        }
                        t_lab[a][mu][nu] = acc;
                    }
                }
            }

            let mut sl = [0.0_f64; 4];
            let mut m_g = [0.0_f64; 4];
            let mut m_h = [[0.0_f64; 4]; 4];
            let mut s_g = [[0.0_f64; 4]; 4];
            let mut s_h = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                sl[a] = 0.5 * g_lab[a];
                m_g[a] = 0.5 * r_w * g_lab[a];
                for mu in 0..4 {
                    m_h[a][mu] = 0.5 * r_w * h_lab[a][mu];
                    s_g[a][mu] = 0.5 * h_lab[a][mu];
                    for nu in 0..4 {
                        s_h[a][mu][nu] = 0.5 * t_lab[a][mu][nu];
                    }
                }
            }
            let mk = m0 + 0.5 * r_w * lap;
            let dfk = sl[0] * sl[0] + sl[1] * sl[1] + sl[2] * sl[2] + sl[3] * sl[3] + mk * mk;
            let dg = 1.0 / (lap + m_ph * m_ph);
            let dg_sq = dg * dg;
            let dg_g = [
                -dg_sq * g_lab[0],
                -dg_sq * g_lab[1],
                -dg_sq * g_lab[2],
                -dg_sq * g_lab[3],
            ];

            let mut df_g = [0.0_f64; 4];
            for mu in 0..4 {
                let mut acc = mk * m_g[mu];
                for a in 0..4 {
                    acc += sl[a] * s_g[a][mu];
                }
                df_g[mu] = 2.0 * acc;
            }
            let mut df_h = [[0.0_f64; 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    let mut acc = m_g[mu] * m_g[nu] + mk * m_h[mu][nu];
                    for a in 0..4 {
                        acc += s_g[a][mu] * s_g[a][nu] + sl[a] * s_h[a][mu][nu];
                    }
                    df_h[mu][nu] = 2.0 * acc;
                }
            }

            s_lab_v.push(sl);
            mk_v.push(mk);
            dfk_v.push(dfk);
            dg_v.push(dg);
            g_lab_v.push(g_lab);
            h_lab_v.push(h_lab);
            dg_grad_v.push(dg_g);
            m_grad_v.push(m_g);
            m_hess_v.push(m_h);
            s_grad_v.push(s_g);
            s_hess_v.push(s_h);
            df_grad_v.push(df_g);
            df_hess_v.push(df_h);
        }

        caches.push(FrameBzCache {
            s_lab: s_lab_v,
            mk: mk_v,
            dfk: dfk_v,
            dg: dg_v,
            g_lab: g_lab_v,
            h_lab: h_lab_v,
            dg_grad: dg_grad_v,
            m_grad: m_grad_v,
            m_hess: m_hess_v,
            s_grad: s_grad_v,
            s_hess: s_hess_v,
            df_grad: df_grad_v,
            df_hess: df_hess_v,
        });
    }
    caches
}

/// Exact analytic 1-loop mixed-frame kinetic tensor C^{(a, b)} matching Module 4 byte-for-byte.
fn eval_mixed_frame_pair_tensor(caches: &[FrameBzCache], a: usize, b: usize) -> Mat4R {
    let ca = &caches[a];
    let cb = &caches[b];
    let n_pts = ca.dfk.len();
    let inv_n = 1.0 / (n_pts as f64);

    let mut zf = [[0.0_f64; 4]; 4];
    let mut zb = [[0.0_f64; 4]; 4];

    for i in 0..n_pts {
        let sa = ca.s_lab[i];
        let ma = ca.mk[i];
        let inv_dfa = 1.0 / ca.dfk[i];

        let dg_g = cb.dg_grad[i];
        for nu in 0..4 {
            let pref = -2.0 * sa[nu] * inv_dfa;
            for mu in 0..4 {
                zf[nu][mu] += pref * dg_g[mu];
            }
        }

        let sb = cb.s_lab[i];
        let mb = cb.mk[i];
        let inv_d = 1.0 / cb.dfk[i];
        let inv_d2 = inv_d * inv_d;
        let inv_d3 = inv_d2 * inv_d;

        let n_val = ma * mb - (sa[0] * sb[0] + sa[1] * sb[1] + sa[2] * sb[2] + sa[3] * sb[3]);
        let m_gb = cb.m_grad[i];
        let m_hb = cb.m_hess[i];
        let s_gb = cb.s_grad[i];
        let s_hb = cb.s_hess[i];
        let d_g = cb.df_grad[i];
        let d_h = cb.df_hess[i];

        let mut n_g = [0.0_f64; 4];
        for mu in 0..4 {
            n_g[mu] = ma * m_gb[mu]
                - (sa[0] * s_gb[0][mu]
                    + sa[1] * s_gb[1][mu]
                    + sa[2] * s_gb[2][mu]
                    + sa[3] * s_gb[3][mu]);
        }

        let pref4 = 4.0 * inv_dfa;
        for mu in 0..4 {
            for nu in mu..4 {
                let n_h = ma * m_hb[mu][nu]
                    - (sa[0] * s_hb[0][mu][nu]
                        + sa[1] * s_hb[1][mu][nu]
                        + sa[2] * s_hb[2][mu][nu]
                        + sa[3] * s_hb[3][mu][nu]);
                let q_mn = n_h * inv_d
                    - (n_g[mu] * d_g[nu] + n_g[nu] * d_g[mu] + n_val * d_h[mu][nu]) * inv_d2
                    + (2.0 * n_val * d_g[mu] * d_g[nu]) * inv_d3;
                let contrib = pref4 * q_mn;
                zb[mu][nu] += contrib;
                if mu != nu {
                    zb[nu][mu] += contrib;
                }
            }
        }
    }

    let mut c_mat = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            c_mat[mu][nu] = 0.5 * (zf[mu][nu] + zf[nu][mu]) * inv_n - 0.5 * zb[mu][nu] * inv_n;
        }
    }
    c_mat
}

fn build_frame_dirac_hamiltonian(c_mat: &Mat4R, p3: [f64; 3], m0: f64, g_sq: f64) -> Mat4C {
    let mut v = [0.0_f64; 3];
    for i in 0..3 {
        let mut dv = 0.0;
        for j in 0..3 {
            dv += c_mat[i + 1][j + 1] * p3[j];
        }
        v[i] = p3[i] + g_sq * dv;
    }
    let m_eff = m0 * (1.0 + g_sq * c_mat[0][0]);
    let mut h = [[C64::zero(); 4]; 4];
    h[0][0] = C64::new(m_eff, 0.0);
    h[1][1] = C64::new(m_eff, 0.0);
    h[2][2] = C64::new(-m_eff, 0.0);
    h[3][3] = C64::new(-m_eff, 0.0);

    let s00 = C64::new(v[2], 0.0);
    let s01 = C64::new(v[0], -v[1]);
    let s10 = C64::new(v[0], v[1]);
    let s11 = C64::new(-v[2], 0.0);
    h[0][2] = s00;
    h[0][3] = s01;
    h[1][2] = s10;
    h[1][3] = s11;
    h[2][0] = s00.conj();
    h[3][0] = s01.conj();
    h[2][1] = s10.conj();
    h[3][1] = s11.conj();
    h
}

fn build_unitary_48(step_gates: &[Mat4C; 12]) -> Vec<Vec<C64>> {
    let mut u = vec![vec![C64::zero(); 48]; 48];
    for f in 0..12 {
        let f_next = (f + 1) % 12;
        for r in 0..4 {
            for c in 0..4 {
                u[f_next * 4 + r][f * 4 + c] = step_gates[f][r][c];
            }
        }
    }
    u
}

fn build_block_diag_48(blocks: &[Mat4C; 12]) -> Vec<Vec<C64>> {
    let mut m = vec![vec![C64::zero(); 48]; 48];
    for f in 0..12 {
        for r in 0..4 {
            for c in 0..4 {
                m[f * 4 + r][f * 4 + c] = blocks[f][r][c];
            }
        }
    }
    m
}

fn build_s12_48(g_mat: &Mat4C) -> Vec<Vec<C64>> {
    let mut s = vec![vec![C64::zero(); 48]; 48];
    for f in 0..12 {
        let f_next = (f + 1) % 12;
        for r in 0..4 {
            for c in 0..4 {
                s[f_next * 4 + r][f * 4 + c] = g_mat[r][c];
            }
        }
    }
    s
}

// =================================================================================================
// 2. PILLAR 1: NON-ABELIAN A_4 = 2T / {+-1} REGULAR-REP WARD IDENTITY & TRUE DIRAC SPIN(4) LIFT
// =================================================================================================

/// Build the covariant 4D Dirac-basis frame Hamiltonian H_f directly from C^{(f)} and rotated
/// canonical 4-vectors (k_f, s_f) = (R_f k_0, R_f s_0):
///   H_f = m_0 (1 + g^2 k_f^T C^{(f)} k_f) I_4
///       + (i / 2) sum_{mu, nu} (k_f)_mu ((I_4 + g^2 C^{(f)}) s_f)_nu [gamma_mu^D, gamma_nu^D].
/// Because H_f is quadratic in R_f (canceling the 2T sign cocycle s(g, f)^2 = +1) and commutes
/// with gamma_5^D, it transforms strictly covariantly under the Dirac-basis Spin(4) spinor lift:
///   V_g H_f V_g^dag = H_{g * f}  for ALL 12 x 12 = 144 pairs (g, f) in A_4 x A_4.
fn build_a4_covariant_dirac_hamiltonian(
    c_frame: &Mat4R,
    f: usize,
    m0: f64,
    g_sq: f64,
    gammas_d: &[Mat4C; 4],
) -> Mat4C {
    let k0 = [1.0_f64, 0.3, -0.2, 0.15];
    let s0 = [0.2_f64, 0.7, 0.4, -0.5];
    let rf = hurwitz_left_mat(FRAME_AXES_12[f]);
    let kf = mat4r_vec(&rf, k0);
    let sf = mat4r_vec(&rf, s0);
    let c_kf = mat4r_vec(c_frame, kf);
    let c_sf = mat4r_vec(c_frame, sf);
    let kck = kf[0] * c_kf[0] + kf[1] * c_kf[1] + kf[2] * c_kf[2] + kf[3] * c_kf[3];
    let m_eff = m0 * (1.0 + g_sq * kck);
    let wf = [
        sf[0] + g_sq * c_sf[0],
        sf[1] + g_sq * c_sf[1],
        sf[2] + g_sq * c_sf[2],
        sf[3] + g_sq * c_sf[3],
    ];

    let mut h = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        h[i][i] = C64::new(m_eff, 0.0);
    }
    let i_half = C64::new(0.0, 0.5);
    for mu in 0..4 {
        for nu in 0..4 {
            if mu == nu {
                continue;
            }
            let coeff = kf[mu] * wf[nu];
            if coeff.abs() < 1e-18 {
                continue;
            }
            let g_mn = mat4c_mul(&gammas_d[mu], &gammas_d[nu]);
            let g_nm = mat4c_mul(&gammas_d[nu], &gammas_d[mu]);
            let comm = mat4c_sub(&g_mn, &g_nm);
            let factor = i_half.scale(coeff);
            for r in 0..4 {
                for c in 0..4 {
                    h[r][c] = h[r][c].add(comm[r][c].mul(factor));
                }
            }
        }
    }
    h
}

/// Build the 48x48 A_4 left-regular symmetry operator W_g = L_g (x) V_g acting by
/// W_g |f, alpha> = |g * f, V_g alpha>.
fn build_a4_regular_sym_48(g: usize, vg: &Mat4C, a4_table: &[[usize; 12]; 12]) -> Vec<Vec<C64>> {
    let mut w = vec![vec![C64::zero(); 48]; 48];
    for f in 0..12 {
        let f_img = a4_table[g][f];
        for r in 0..4 {
            for c in 0..4 {
                w[f_img * 4 + r][f * 4 + c] = vg[r][c];
            }
        }
    }
    w
}

struct WardPerturbRow {
    label: &'static str,
    equivariant: bool,
    strength: f64,
    commutator_err: f64,
    max_weight_spread: f64,
    eps_eff: f64,
    quad_frob_sq: f64,
    theory_bias_floor: f64,
    dc_alpha: f64,
}

struct Pillar1Report {
    a4_group_mul_max_err: f64,
    a4_is_nonabelian: bool,
    a4_max_element_order: usize,
    a4_spinor_max_unitarity_err: f64,
    a4_dirac_clifford_intertwiner_err: f64,
    a4_hamiltonian_max_hermiticity_err: f64,
    a4_distinct_hamiltonians_min_sep: f64,
    a4_dirac_spinor_conj_144_err: f64,
    a4_reg_w_max_unitarity_err: f64,
    a4_u_reg_unitarity_err: f64,
    a4_reg_h_commutator_err: f64,
    a4_reg_u_commutator_err: f64,
    a4_max_isospectral_trace_err: f64,
    a4_c_frame_conjugacy_err: f64,
    c12_cyclic_order12_err: f64,
    c12_cyclic_unitarity_err: f64,
    c12_cyclic_s12_u48_commutator_err: f64,
    c12_cyclic_weight_spread: f64,
    c12_cyclic_true_orbit_quad_frob_sq: f64,
    ward_rows: Vec<WardPerturbRow>,
}

fn run_pillar_1(c_frames: &[Mat4R; 12], m0: f64, g_sq: f64) -> Pillar1Report {
    let a_step = 0.04;
    let gammas_d = dirac_euclidean_gammas();
    let u_wd = weyl_to_dirac_mat4();

    // 1A. Build exact non-abelian A_4 = 2T / {+-1} multiplication table & verify projective Hurwitz law
    let mut a4_table = [[0usize; 12]; 12];
    let r_mats: [Mat4R; 12] = std::array::from_fn(|f| hurwitz_left_mat(FRAME_AXES_12[f]));
    let mut a4_group_mul_max_err = 0.0_f64;
    let mut a4_c_frame_conjugacy_err = 0.0_f64;
    for g in 0..12 {
        for f in 0..12 {
            let (gf, sgn) = a4_mul_sign(g, f);
            a4_table[g][f] = gf;
            let prod = mat4r_mul(&r_mats[g], &r_mats[f]);
            let mut f2 = 0.0_f64;
            for i in 0..4 {
                for j in 0..4 {
                    let d = prod[i][j] - sgn * r_mats[gf][i][j];
                    f2 += d * d;
                }
            }
            let err = f2.sqrt();
            if err > a4_group_mul_max_err {
                a4_group_mul_max_err = err;
            }
            let c_rot = mat4r_conj(&r_mats[g], &c_frames[f]);
            for mu in 0..4 {
                for nu in 0..4 {
                    let d = (c_rot[mu][nu] - c_frames[gf][mu][nu]).abs();
                    if d > a4_c_frame_conjugacy_err {
                        a4_c_frame_conjugacy_err = d;
                    }
                }
            }
        }
    }

    let mut a4_is_nonabelian = false;
    for g in 0..12 {
        for h in 0..12 {
            if a4_table[g][h] != a4_table[h][g] {
                a4_is_nonabelian = true;
            }
        }
    }
    let mut a4_max_element_order = 1usize;
    for g in 0..12 {
        let mut cur = g;
        let mut ord = 1usize;
        while cur != 0 {
            cur = a4_table[g][cur];
            ord += 1;
        }
        if ord > a4_max_element_order {
            a4_max_element_order = ord;
        }
    }

    // 1B. True Dirac-basis Spin(4) unitary spinor lift V_g & 144-pair Dirac Hamiltonian covariance
    let v_mats: [Mat4C; 12] =
        std::array::from_fn(|g| hurwitz_dirac_spinor_unitary(FRAME_AXES_12[g]));
    let mut a4_spinor_max_unitarity_err = 0.0_f64;
    let mut a4_dirac_clifford_intertwiner_err = 0.0_f64;
    for g in 0..12 {
        let ue = mat4c_unitarity_err(&v_mats[g]);
        if ue > a4_spinor_max_unitarity_err {
            a4_spinor_max_unitarity_err = ue;
        }
        for nu in 0..4 {
            let lhs = mat4c_conj(&v_mats[g], &gammas_d[nu]);
            let mut rhs = [[C64::zero(); 4]; 4];
            for mu in 0..4 {
                let coeff = r_mats[g][mu][nu];
                for r in 0..4 {
                    for c in 0..4 {
                        rhs[r][c] = rhs[r][c].add(gammas_d[mu][r][c].scale(coeff));
                    }
                }
            }
            let ce = mat4c_frob(&mat4c_sub(&lhs, &rhs));
            if ce > a4_dirac_clifford_intertwiner_err {
                a4_dirac_clifford_intertwiner_err = ce;
            }
        }
    }

    let h_frames: [Mat4C; 12] = std::array::from_fn(|f| {
        build_a4_covariant_dirac_hamiltonian(&c_frames[f], f, m0, g_sq, &gammas_d)
    });
    let u_frames: [Mat4C; 12] =
        std::array::from_fn(|f| mat4c_exp_minus_i(&h_frames[f], a_step));

    let mut a4_hamiltonian_max_hermiticity_err = 0.0_f64;
    let mut a4_distinct_hamiltonians_min_sep = f64::INFINITY;
    let mut a4_max_isospectral_trace_err = 0.0_f64;
    let tr_u0: [C64; 4] = [
        mat4c_trace(&mat4c_pow(&u_frames[0], 1)),
        mat4c_trace(&mat4c_pow(&u_frames[0], 2)),
        mat4c_trace(&mat4c_pow(&u_frames[0], 3)),
        mat4c_trace(&mat4c_pow(&u_frames[0], 4)),
    ];
    for f in 0..12 {
        let h_dag = mat4c_dag(&h_frames[f]);
        let he = mat4c_frob(&mat4c_sub(&h_frames[f], &h_dag));
        if he > a4_hamiltonian_max_hermiticity_err {
            a4_hamiltonian_max_hermiticity_err = he;
        }
        for fp in (f + 1)..12 {
            let sep = mat4c_frob(&mat4c_sub(&h_frames[f], &h_frames[fp]));
            if sep < a4_distinct_hamiltonians_min_sep {
                a4_distinct_hamiltonians_min_sep = sep;
            }
        }
        for k in 1..=4 {
            let err = mat4c_trace(&mat4c_pow(&u_frames[f], k))
                .sub(tr_u0[k - 1])
                .abs();
            if err > a4_max_isospectral_trace_err {
                a4_max_isospectral_trace_err = err;
            }
        }
    }

    // Exact 144-pair Dirac-basis Spin(4) covariance: ||V_g H_f V_g^dag - H_{g * f}||_F < 1e-14
    let mut a4_dirac_spinor_conj_144_err = 0.0_f64;
    for g in 0..12 {
        for f in 0..12 {
            let gf = a4_table[g][f];
            let lhs = mat4c_conj(&v_mats[g], &h_frames[f]);
            let err = mat4c_frob(&mat4c_sub(&lhs, &h_frames[gf]));
            if err > a4_dirac_spinor_conj_144_err {
                a4_dirac_spinor_conj_144_err = err;
            }
        }
    }

    // 1C. Full 48x48 A_4 regular-representation operators H_reg, U_reg, and W_g = L_g (x) V_g
    let h_reg = build_block_diag_48(&h_frames);
    let u_reg = build_block_diag_48(&u_frames);
    let a4_u_reg_unitarity_err = dense_unitarity_err(&u_reg);
    let w_reg_ops: Vec<Vec<Vec<C64>>> = (0..12)
        .map(|g| build_a4_regular_sym_48(g, &v_mats[g], &a4_table))
        .collect();
    let mut a4_reg_w_max_unitarity_err = 0.0_f64;
    let mut a4_reg_h_commutator_err = 0.0_f64;
    let mut a4_reg_u_commutator_err = 0.0_f64;
    for g in 0..12 {
        let wu = dense_unitarity_err(&w_reg_ops[g]);
        if wu > a4_reg_w_max_unitarity_err {
            a4_reg_w_max_unitarity_err = wu;
        }
        let ch = dense_commutator_frob(&w_reg_ops[g], &h_reg);
        if ch > a4_reg_h_commutator_err {
            a4_reg_h_commutator_err = ch;
        }
        let cu = dense_commutator_frob(&w_reg_ops[g], &u_reg);
        if cu > a4_reg_u_commutator_err {
            a4_reg_u_commutator_err = cu;
        }
    }

    // 1D. Honest Non-Abelian A_4 Regular-Representation Ward Identity on matching A_4 FRAME_AXES_12
    // Canonical chiral-even ([dh0, gamma_5^D] = 0) Hermitian perturbation seed transformed to Dirac basis
    let mut dh0_weyl = [[C64::zero(); 4]; 4];
    dh0_weyl[0][0] = C64::new(0.41, 0.0);
    dh0_weyl[1][1] = C64::new(-0.17, 0.0);
    dh0_weyl[0][1] = C64::new(0.13, -0.07);
    dh0_weyl[1][0] = dh0_weyl[0][1].conj();
    dh0_weyl[2][2] = C64::new(0.29, 0.0);
    dh0_weyl[3][3] = C64::new(-0.53, 0.0);
    dh0_weyl[2][3] = C64::new(-0.11, 0.19);
    dh0_weyl[3][2] = dh0_weyl[2][3].conj();
    let dh0 = mat4c_conj(&u_wd, &dh0_weyl);

    let (fixed_dc_g2, _) = traceless_sym4_spread_and_frob(&c_frames[0]);
    let mut ward_rows = Vec::new();

    for &(label, lam) in &[
        ("a4_equivariant_0.01", 0.01_f64),
        ("a4_equivariant_0.05", 0.05_f64),
        ("a4_equivariant_0.20", 0.20_f64),
    ] {
        let mut dh_blocks = [[[C64::zero(); 4]; 4]; 12];
        let mut raw_rates = [0.0_f64; 12];
        for f in 0..12 {
            let dhf = mat4c_conj(&v_mats[f], &dh0);
            for r in 0..4 {
                for c in 0..4 {
                    dh_blocks[f][r][c] = dhf[r][c].scale(lam);
                }
            }
            let h_tot = mat4c_add(&h_frames[f], &dh_blocks[f]);
            raw_rates[f] = mat4c_frob(&h_tot);
        }
        let dh_48 = build_block_diag_48(&dh_blocks);
        let mut comm_err = 0.0_f64;
        for g in 0..12 {
            let cg = dense_commutator_frob(&w_reg_ops[g], &dh_48);
            if cg > comm_err {
                comm_err = cg;
            }
        }
        let sum_r: f64 = raw_rates.iter().sum();
        let mut w = [0.0_f64; 12];
        let mut w_min = f64::INFINITY;
        let mut w_max = f64::NEG_INFINITY;
        for f in 0..12 {
            w[f] = raw_rates[f] / sum_r;
            if w[f] < w_min {
                w_min = w[f];
            }
            if w[f] > w_max {
                w_max = w[f];
            }
        }
        let (spread, frob_sq) = eval_traceless_t_metrics(&w);
        let eps_eff = (w[0] - 1.0 / 12.0).abs();
        ward_rows.push(WardPerturbRow {
            label,
            equivariant: true,
            strength: lam,
            commutator_err: comm_err,
            max_weight_spread: w_max - w_min,
            eps_eff,
            quad_frob_sq: frob_sq,
            theory_bias_floor: 0.0,
            dc_alpha: g_sq * fixed_dc_g2 * spread,
        });
    }

    for &(label, eps_b) in &[
        ("a4_symmetry_breaking_1e-4", 1e-4_f64),
        ("a4_symmetry_breaking_1e-2", 1e-2_f64),
        ("a4_symmetry_breaking_1e-1", 1e-1_f64),
    ] {
        let mut dh_blocks = [[[C64::zero(); 4]; 4]; 12];
        let mut raw_rates = [0.0_f64; 12];
        for f in 0..12 {
            let scale_f = if f == 0 {
                12.0 * eps_b
            } else {
                -(12.0 / 11.0) * eps_b
            };
            for r in 0..4 {
                for c in 0..4 {
                    dh_blocks[f][r][c] = h_frames[f][r][c].scale(scale_f);
                }
            }
            let h_tot = mat4c_add(&h_frames[f], &dh_blocks[f]);
            raw_rates[f] = mat4c_frob(&h_tot);
        }
        let dh_48 = build_block_diag_48(&dh_blocks);
        let mut comm_err = 0.0_f64;
        for g in 0..12 {
            let cg = dense_commutator_frob(&w_reg_ops[g], &dh_48);
            if cg > comm_err {
                comm_err = cg;
            }
        }
        let sum_r: f64 = raw_rates.iter().sum();
        let mut w = [0.0_f64; 12];
        let mut w_min = f64::INFINITY;
        let mut w_max = f64::NEG_INFINITY;
        for f in 0..12 {
            w[f] = raw_rates[f] / sum_r;
            if w[f] < w_min {
                w_min = w[f];
            }
            if w[f] > w_max {
                w_max = w[f];
            }
        }
        let (spread, frob_sq) = eval_traceless_t_metrics(&w);
        let eps_eff = (w[0] - 1.0 / 12.0).abs();
        ward_rows.push(WardPerturbRow {
            label,
            equivariant: false,
            strength: eps_b,
            commutator_err: comm_err,
            max_weight_spread: w_max - w_min,
            eps_eff,
            quad_frob_sq: frob_sq,
            theory_bias_floor: (108.0 / 121.0) * eps_b * eps_b,
            dc_alpha: g_sq * fixed_dc_g2 * spread,
        });
    }

    // 1E. Explicitly separated cyclic C_12 orbit evaluated strictly on its TRUE C_12^f e_0 axes
    // (confirming exact 1/12 nonzero quadrupole matching Pillar 4 with zero contradiction).
    let c12_real = f4_coxeter_mat12();
    let g_c12 = mat4r_to_c(&c12_real);
    let c12_cyclic_unitarity_err = mat4c_unitarity_err(&g_c12);
    let c12_cyclic_order12_err = mat4c_frob(&mat4c_sub(&mat4c_pow(&g_c12, 12), &mat4c_id()));
    let mut g_pows = [mat4c_id(); 12];
    for f in 1..12 {
        g_pows[f] = mat4c_mul(&g_pows[f - 1], &g_c12);
    }
    let u_c12_blocks: [Mat4C; 12] =
        std::array::from_fn(|f| mat4c_conj(&g_pows[f], &u_frames[0]));
    let u48_c12 = build_unitary_48(&u_c12_blocks);
    let s12 = build_s12_48(&g_c12);
    let c12_cyclic_s12_u48_commutator_err = dense_commutator_frob(&s12, &u48_c12);

    let mut c12_axes = [[0.0_f64; 4]; 12];
    let mut c12_rates = [0.0_f64; 12];
    let mut v_ax = [1.0_f64, 0.0, 0.0, 0.0];
    for f in 0..12 {
        c12_axes[f] = v_ax;
        v_ax = mat4r_vec(&c12_real, v_ax);
        let h_c12_f = mat4c_conj(&g_pows[f], &h_frames[0]);
        c12_rates[f] = mat4c_frob(&h_c12_f);
    }
    let c12_sum: f64 = c12_rates.iter().sum();
    let mut w_c12 = [0.0_f64; 12];
    let mut c12_w_min = f64::INFINITY;
    let mut c12_w_max = f64::NEG_INFINITY;
    for f in 0..12 {
        w_c12[f] = c12_rates[f] / c12_sum;
        if w_c12[f] < c12_w_min {
            c12_w_min = w_c12[f];
        }
        if w_c12[f] > c12_w_max {
            c12_w_max = w_c12[f];
        }
    }
    let (_, c12_cyclic_true_orbit_quad_frob_sq) = eval_traceless_quad_on_axes(&w_c12, &c12_axes);

    Pillar1Report {
        a4_group_mul_max_err,
        a4_is_nonabelian,
        a4_max_element_order,
        a4_spinor_max_unitarity_err,
        a4_dirac_clifford_intertwiner_err,
        a4_hamiltonian_max_hermiticity_err,
        a4_distinct_hamiltonians_min_sep,
        a4_dirac_spinor_conj_144_err,
        a4_reg_w_max_unitarity_err,
        a4_u_reg_unitarity_err,
        a4_reg_h_commutator_err,
        a4_reg_u_commutator_err,
        a4_max_isospectral_trace_err,
        a4_c_frame_conjugacy_err,
        c12_cyclic_order12_err,
        c12_cyclic_unitarity_err,
        c12_cyclic_s12_u48_commutator_err,
        c12_cyclic_weight_spread: c12_w_max - c12_w_min,
        c12_cyclic_true_orbit_quad_frob_sq,
        ward_rows,
    }
}

// =================================================================================================
// 3. PILLAR 2: SINGLE-BOND 12/144 & 3-BANK 12/144/1728 LOCAL UNITARY ODOMETERS
// =================================================================================================

#[inline]
fn bank_a_frame(fx0: usize, t: usize) -> usize {
    (fx0 + t) % 12
}

#[inline]
fn bank_b_frame(gy0: usize, t: usize) -> usize {
    let g = (gy0 + t) % 144;
    (g + g / 12) % 12
}

#[inline]
fn bank_c_frame(hz0: usize, t: usize) -> usize {
    let h = (hz0 + t) % 1728;
    (h + h / 12 + h / 144) % 12
}

struct OdometerBondReport {
    torus_l: usize,
    diag_wf4_sym_err: f64,
    fixed_delta_max_dc_over_g2: f64,
    fixed_delta_4_dc_over_g2: f64,
    fixed_delta_8_dc_over_g2: f64,
    uniform_144_dc_over_g2: f64,
    odometer_max_dc_over_g2_all_1728_offsets: f64,
    odometer_suppression_ratio: f64,
}

struct Pillar2Report {
    two_bank_offsets_tested: usize,
    two_bank_bijections_passed: usize,
    three_bank_offsets_tested: usize,
    three_bank_bijections_passed: usize,
    three_bank_pairwise_marginals_exact: bool,
    bond_l6: OdometerBondReport,
    bond_l8: OdometerBondReport,
}

fn eval_odometer_bond_at_l(l_size: usize, m0: f64, m_ph: f64) -> OdometerBondReport {
    let bz = D4BzGroup::new(l_size);
    let caches = precompute_frame_bz_caches(&bz, m0, m_ph);
    let mut c_pair = [[[[0.0_f64; 4]; 4]; 12]; 12];
    for a in 0..12 {
        for b in 0..12 {
            c_pair[a][b] = eval_mixed_frame_pair_tensor(&caches, a, b);
        }
    }
    let (dc0, _) = traceless_sym4_spread_and_frob(&c_pair[0][0]);
    let mut diag_err = 0.0_f64;
    for f in 1..12 {
        let (dcf, _) = traceless_sym4_spread_and_frob(&c_pair[f][f]);
        let e = (dcf - dc0).abs();
        if e > diag_err {
            diag_err = e;
        }
    }

    let mut fixed_delta_spreads = [0.0_f64; 12];
    let mut max_fixed = 0.0_f64;
    let mut unif = [[0.0_f64; 4]; 4];
    for delta in 0..12 {
        let mut acc = [[0.0_f64; 4]; 4];
        for t in 0..12 {
            let b = (t + delta) % 12;
            for mu in 0..4 {
                for nu in 0..4 {
                    acc[mu][nu] += c_pair[t][b][mu][nu] / 12.0;
                    unif[mu][nu] += c_pair[t][b][mu][nu] / 144.0;
                }
            }
        }
        let (sp, _) = traceless_sym4_spread_and_frob(&acc);
        fixed_delta_spreads[delta] = sp;
        if delta != 0 && sp > max_fixed {
            max_fixed = sp;
        }
    }
    let (unif_dc, _) = traceless_sym4_spread_and_frob(&unif);

    // Exhaustive single-bond 12/144 odometer evaluation across ALL 12 * 144 = 1,728 async offsets
    let mut max_odo_dc = 0.0_f64;
    for fx0 in 0..12 {
        for gy0 in 0..144 {
            let mut acc = [[0.0_f64; 4]; 4];
            for t in 0..144 {
                let a = bank_a_frame(fx0, t);
                let b = bank_b_frame(gy0, t);
                for mu in 0..4 {
                    for nu in 0..4 {
                        acc[mu][nu] += c_pair[a][b][mu][nu] / 144.0;
                    }
                }
            }
            let (sp, _) = traceless_sym4_spread_and_frob(&acc);
            if sp > max_odo_dc {
                max_odo_dc = sp;
            }
        }
    }

    let suppression = if max_odo_dc > 0.0 {
        max_fixed / max_odo_dc
    } else {
        1e16
    };

    OdometerBondReport {
        torus_l: l_size,
        diag_wf4_sym_err: diag_err,
        fixed_delta_max_dc_over_g2: max_fixed,
        fixed_delta_4_dc_over_g2: fixed_delta_spreads[4],
        fixed_delta_8_dc_over_g2: fixed_delta_spreads[8],
        uniform_144_dc_over_g2: unif_dc,
        odometer_max_dc_over_g2_all_1728_offsets: max_odo_dc,
        odometer_suppression_ratio: suppression,
    }
}

fn run_pillar_2(m0: f64, m_ph: f64, mode: RunMode) -> Pillar2Report {
    let mut two_ok = 0usize;
    for fx0 in 0..12 {
        for gy0 in 0..144 {
            let mut seen = [0u8; 144];
            for t in 0..144 {
                let a = bank_a_frame(fx0, t);
                let b = bank_b_frame(gy0, t);
                seen[a * 12 + b] += 1;
            }
            if seen.iter().all(|&c| c == 1) {
                two_ok += 1;
            }
        }
    }

    // Test 3-bank 12/144/1728 bijection across all 144 * 12 = 1,728 mod-144/mod-12 relative phases
    // plus varied coarse offsets in h_z0.
    let mut three_tested = 0usize;
    let mut three_ok = 0usize;
    let mut pairwise_exact = true;
    let n_gy = match mode {
        RunMode::Smoke => 24usize,
        RunMode::Full => 144usize,
    };
    for gy0 in 0..n_gy {
        for hz_mod12 in 0..12 {
            let fx0 = (gy0 * 5 + hz_mod12 * 7) % 12;
            let hz0 = ((gy0 % 12) * 144 + ((gy0 * 3) % 12) * 12 + hz_mod12) % 1728;
            let mut seen3 = vec![0u8; 1728];
            let mut seen_ab = [0u16; 144];
            let mut seen_ac = [0u16; 144];
            let mut seen_bc = [0u16; 144];
            for t in 0..1728 {
                let a = bank_a_frame(fx0, t);
                let b = bank_b_frame(gy0, t);
                let c = bank_c_frame(hz0, t);
                seen3[(a * 12 + b) * 12 + c] += 1;
                seen_ab[a * 12 + b] += 1;
                seen_ac[a * 12 + c] += 1;
                seen_bc[b * 12 + c] += 1;
            }
            three_tested += 1;
            if seen3.iter().all(|&v| v == 1) {
                three_ok += 1;
            }
            if !seen_ab.iter().all(|&v| v == 12)
                || !seen_ac.iter().all(|&v| v == 12)
                || !seen_bc.iter().all(|&v| v == 12)
            {
                pairwise_exact = false;
            }
        }
    }

    let bond_l6 = eval_odometer_bond_at_l(6, m0, m_ph);
    let bond_l8 = eval_odometer_bond_at_l(8, m0, m_ph);

    Pillar2Report {
        two_bank_offsets_tested: 1728,
        two_bank_bijections_passed: two_ok,
        three_bank_offsets_tested: three_tested,
        three_bank_bijections_passed: three_ok,
        three_bank_pairwise_marginals_exact: pairwise_exact,
        bond_l6,
        bond_l8,
    }
}

// =================================================================================================
// 4. PILLAR 3: ALL-ORDER W(F_4) AVERAGING, 2-LOOP BOSON VACUUM-POLARIZATION & SUNSET, AND BCH
// =================================================================================================

struct TwoLoopBosonVacPolReport {
    torus_l: usize,
    single_frame_wf4_sym_err: f64,
    fixed_single_frame_dc_over_g4: f64,
    single_site_12cycle_dc_over_g4: f64,
    fixed_offset_3bank_max_dc_over_g4: f64,
    odometer_3bank_1728_dc_over_g4: f64,
    odometer_3bank_max_over_24_async_offsets: f64,
}

struct TwoLoopSunsetReport {
    torus_l: usize,
    single_frame_wf4_sym_err: f64,
    fixed_single_frame_dc_over_g4: f64,
    single_site_12cycle_dc_over_g4: f64,
    fixed_offset_3bank_max_dc_over_g4: f64,
    odometer_3bank_1728_dc_over_g4: f64,
}

struct BchScalingRow {
    step_a: f64,
    cyclic_unitary_err: f64,
    palindromic_unitary_err: f64,
    cyclic_gen_err: f64,
    palindromic_gen_err: f64,
    cyclic_purity_defect: f64,
    palindromic_purity_defect: f64,
    pal_vs_cyc_suppression: f64,
}

struct Pillar3Report {
    all_order_10basis_sym2_max_err: f64,
    boson_vacpol_l4: TwoLoopBosonVacPolReport,
    boson_vacpol_l6: Option<TwoLoopBosonVacPolReport>,
    sunset_l4: TwoLoopSunsetReport,
    bch_cyclic_unitary_slope: f64,
    bch_palindromic_unitary_slope: f64,
    bch_cyclic_gen_slope: f64,
    bch_palindromic_gen_slope: f64,
    bch_cyclic_purity_slope: f64,
    bch_palindromic_purity_slope: f64,
    planck_suppression_100gev: f64,
    planck_suppression_100tev: f64,
    bch_rows: Vec<BchScalingRow>,
}

/// Compute exact 1-loop scalar Yukawa polarization bubble Pi^{(b)}(k) and its exact analytic
/// gradient dPi^{(b)}(k)/dk_mu for all 12 frames b and all k in D_4 / (L D_4).
fn precompute_1loop_bubbles(
    bz: &D4BzGroup,
    caches: &[FrameBzCache],
) -> (Vec<Vec<f64>>, Vec<Vec<[f64; 4]>>) {
    let n = bz.momenta.len();
    let inv_n = 1.0 / (n as f64);
    let mut pi_val = vec![vec![0.0_f64; n]; 12];
    let mut pi_grad = vec![vec![[0.0_f64; 4]; n]; 12];

    for b in 0..12 {
        let cb = &caches[b];
        for k_idx in 0..n {
            let mut acc_p = 0.0_f64;
            let mut acc_g = [0.0_f64; 4];
            for q_idx in 0..n {
                let qk = bz.add_idx(q_idx, k_idx);
                let mq = cb.mk[q_idx];
                let sq = cb.s_lab[q_idx];
                let inv_dfq = 1.0 / cb.dfk[q_idx];

                let mqk = cb.mk[qk];
                let sqk = cb.s_lab[qk];
                let inv_dfqk = 1.0 / cb.dfk[qk];
                let inv_dfqk2 = inv_dfqk * inv_dfqk;

                let num = mq * mqk - (sq[0] * sqk[0] + sq[1] * sqk[1] + sq[2] * sqk[2] + sq[3] * sqk[3]);
                let pref = 4.0 * inv_dfq;
                acc_p += pref * num * inv_dfqk;

                let mg = cb.m_grad[qk];
                let sg = cb.s_grad[qk];
                let dfg = cb.df_grad[qk];
                for mu in 0..4 {
                    let num_g = mq * mg[mu]
                        - (sq[0] * sg[0][mu]
                            + sq[1] * sg[1][mu]
                            + sq[2] * sg[2][mu]
                            + sq[3] * sg[3][mu]);
                    acc_g[mu] += pref * (num_g * inv_dfqk - num * dfg[mu] * inv_dfqk2);
                }
            }
            pi_val[b][k_idx] = acc_p * inv_n;
            for mu in 0..4 {
                pi_grad[b][k_idx][mu] = acc_g[mu] * inv_n;
            }
        }
    }
    (pi_val, pi_grad)
}

/// Exact 2-loop boson vacuum-polarization insertion diagram (Pi^{(b)}(k) inserted on D_c(k)^2)
/// across all 1,728 frame triples (a, b, c) on D_4 / (L D_4).
fn eval_two_loop_boson_vacpol(l_size: usize, m0: f64, m_ph: f64) -> TwoLoopBosonVacPolReport {
    let bz = D4BzGroup::new(l_size);
    let caches = precompute_frame_bz_caches(&bz, m0, m_ph);
    let (pi_val, pi_grad) = precompute_1loop_bubbles(&bz, &caches);
    let n = bz.momenta.len();
    let inv_n = 1.0 / (n as f64);

    // Precompute factorized per-point vectors:
    //   outer fermion: fa[a][k][nu] = -2 * s_a[nu](k) / df_a(k)
    //   inner bubble + dressed boson: gb_c[b][c][k][mu] = d/dk_mu [ Pi_b(k) / (lap_c(k) + m_ph^2)^2 ]
    let mut fa = vec![vec![[0.0_f64; 4]; n]; 12];
    for a in 0..12 {
        let ca = &caches[a];
        for k in 0..n {
            let pref = -2.0 / ca.dfk[k];
            for nu in 0..4 {
                fa[a][k][nu] = pref * ca.s_lab[k][nu];
            }
        }
    }

    let mut c_triples = vec![[[0.0_f64; 4]; 4]; 1728];
    for b in 0..12 {
        for c in 0..12 {
            let cc = &caches[c];
            let mut deriv = vec![[0.0_f64; 4]; n];
            for k in 0..n {
                let dg = cc.dg[k];
                let dg2 = dg * dg;
                let dg3 = dg2 * dg;
                let pv = pi_val[b][k];
                let pg = pi_grad[b][k];
                let gl = cc.g_lab[k];
                for mu in 0..4 {
                    deriv[k][mu] = pg[mu] * dg2 - 2.0 * pv * gl[mu] * dg3;
                }
            }
            for a in 0..12 {
                let mut m = [[0.0_f64; 4]; 4];
                for k in 0..n {
                    let fk = fa[a][k];
                    let dk = deriv[k];
                    for nu in 0..4 {
                        for mu in 0..4 {
                            m[nu][mu] += fk[nu] * dk[mu];
                        }
                    }
                }
                let mut sym = [[0.0_f64; 4]; 4];
                for mu in 0..4 {
                    for nu in 0..4 {
                        sym[mu][nu] = 0.5 * (m[mu][nu] + m[nu][mu]) * inv_n;
                    }
                }
                c_triples[(a * 12 + b) * 12 + c] = sym;
            }
        }
    }

    let (fixed_dc, _) = traceless_sym4_spread_and_frob(&c_triples[0]);
    let mut wf4_sym_err = 0.0_f64;
    let mut single_site_avg = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let cf = &c_triples[(f * 12 + f) * 12 + f];
        let (dcf, _) = traceless_sym4_spread_and_frob(cf);
        let e = (dcf - fixed_dc).abs();
        if e > wf4_sym_err {
            wf4_sym_err = e;
        }
        for mu in 0..4 {
            for nu in 0..4 {
                single_site_avg[mu][nu] += cf[mu][nu] / 12.0;
            }
        }
    }
    let (single_site_dc, _) = traceless_sym4_spread_and_frob(&single_site_avg);

    // Fixed-offset 3-bank 12-cycle: (t, (t + d1) mod 12, (t + d2) mod 12)
    let mut fixed_3bank_max = 0.0_f64;
    for d1 in 0..12 {
        for d2 in 0..12 {
            if d1 == 0 && d2 == 0 {
                continue;
            }
            let mut acc = [[0.0_f64; 4]; 4];
            for t in 0..12 {
                let b = (t + d1) % 12;
                let c = (t + d2) % 12;
                let ct = &c_triples[(t * 12 + b) * 12 + c];
                for mu in 0..4 {
                    for nu in 0..4 {
                        acc[mu][nu] += ct[mu][nu] / 12.0;
                    }
                }
            }
            let (sp, _) = traceless_sym4_spread_and_frob(&acc);
            if sp > fixed_3bank_max {
                fixed_3bank_max = sp;
            }
        }
    }

    // 3-bank 12/144/1728 local unitary odometer across 24 distinct asynchronous offsets
    let mut odo_0 = [[0.0_f64; 4]; 4];
    for t in 0..1728 {
        let a = bank_a_frame(0, t);
        let b = bank_b_frame(0, t);
        let c = bank_c_frame(0, t);
        let ct = &c_triples[(a * 12 + b) * 12 + c];
        for mu in 0..4 {
            for nu in 0..4 {
                odo_0[mu][nu] += ct[mu][nu] / 1728.0;
            }
        }
    }
    let (odo_dc, _) = traceless_sym4_spread_and_frob(&odo_0);

    let mut max_odo_async = odo_dc;
    for s in 0..24 {
        let fx0 = (s * 5 + 1) % 12;
        let gy0 = (s * 37 + 13) % 144;
        let hz0 = (s * 211 + 89) % 1728;
        let mut acc = [[0.0_f64; 4]; 4];
        for t in 0..1728 {
            let a = bank_a_frame(fx0, t);
            let b = bank_b_frame(gy0, t);
            let c = bank_c_frame(hz0, t);
            let ct = &c_triples[(a * 12 + b) * 12 + c];
            for mu in 0..4 {
                for nu in 0..4 {
                    acc[mu][nu] += ct[mu][nu] / 1728.0;
                }
            }
        }
        let (sp, _) = traceless_sym4_spread_and_frob(&acc);
        if sp > max_odo_async {
            max_odo_async = sp;
        }
    }

    TwoLoopBosonVacPolReport {
        torus_l: l_size,
        single_frame_wf4_sym_err: wf4_sym_err,
        fixed_single_frame_dc_over_g4: fixed_dc,
        single_site_12cycle_dc_over_g4: single_site_dc,
        fixed_offset_3bank_max_dc_over_g4: fixed_3bank_max,
        odometer_3bank_1728_dc_over_g4: odo_dc,
        odometer_3bank_max_over_24_async_offsets: max_odo_async,
    }
}

/// Exact non-factorizable 2-loop overlapping sunset kinetic tensor C^{(2,sun,a,b,c)} across all
/// 1,728 frame triples on D_4 / (L D_4) via exact momentum-convolution reformulation.
fn eval_two_loop_sunset(l_size: usize, m0: f64, m_ph: f64) -> TwoLoopSunsetReport {
    let bz = D4BzGroup::new(l_size);
    let caches = precompute_frame_bz_caches(&bz, m0, m_ph);
    let n = bz.momenta.len();
    let inv_n = 1.0 / (n as f64);

    // Precompute sub_table[r * n + k] = idx(r - k)
    let mut sub_tab = vec![0usize; n * n];
    for r in 0..n {
        for k in 0..n {
            sub_tab[r * n + k] = bz.sub_idx(r, k);
        }
    }

    // Precompute H^{(c)}_{mu nu}(r) = 2 g_mu g_nu dg^3 - h_{mu nu} dg^2
    let mut h_bos = vec![vec![[[0.0_f64; 4]; 4]; n]; 12];
    for c in 0..12 {
        let cc = &caches[c];
        for r in 0..n {
            let dg = cc.dg[r];
            let dg2 = dg * dg;
            let dg3 = dg2 * dg;
            let gl = cc.g_lab[r];
            let hl = cc.h_lab[r];
            for mu in 0..4 {
                for nu in 0..4 {
                    h_bos[c][r][mu][nu] = 2.0 * gl[mu] * gl[nu] * dg3 - hl[mu][nu] * dg2;
                }
            }
        }
    }

    // Compute exact convolution W^{(a,b)}(r) = (1/N) sum_k (m_a(k) m_b(r-k) + s_a(k).s_b(r-k)) / (df_a(k) df_b(r-k))
    let mut c_triples = vec![[[0.0_f64; 4]; 4]; 1728];
    let mut w_ab = vec![0.0_f64; n];
    for a in 0..12 {
        let ca = &caches[a];
        let mut ma_inv = vec![0.0_f64; n];
        let mut sa_inv = vec![[0.0_f64; 4]; n];
        for k in 0..n {
            let inv = 1.0 / ca.dfk[k];
            ma_inv[k] = ca.mk[k] * inv;
            for mu in 0..4 {
                sa_inv[k][mu] = ca.s_lab[k][mu] * inv;
            }
        }
        for b in 0..12 {
            let cb = &caches[b];
            let mut mb_inv = vec![0.0_f64; n];
            let mut sb_inv = vec![[0.0_f64; 4]; n];
            for k in 0..n {
                let inv = 1.0 / cb.dfk[k];
                mb_inv[k] = cb.mk[k] * inv;
                for mu in 0..4 {
                    sb_inv[k][mu] = cb.s_lab[k][mu] * inv;
                }
            }
            for r in 0..n {
                let row = &sub_tab[r * n..(r + 1) * n];
                let mut acc = 0.0_f64;
                for k in 0..n {
                    let q = row[k];
                    acc += ma_inv[k] * mb_inv[q]
                        + sa_inv[k][0] * sb_inv[q][0]
                        + sa_inv[k][1] * sb_inv[q][1]
                        + sa_inv[k][2] * sb_inv[q][2]
                        + sa_inv[k][3] * sb_inv[q][3];
                }
                w_ab[r] = acc * inv_n;
            }
            for c in 0..12 {
                let hc = &h_bos[c];
                let mut mat = [[0.0_f64; 4]; 4];
                for r in 0..n {
                    let wr = w_ab[r] * inv_n;
                    for mu in 0..4 {
                        for nu in 0..4 {
                            mat[mu][nu] += wr * hc[r][mu][nu];
                        }
                    }
                }
                c_triples[(a * 12 + b) * 12 + c] = mat;
            }
        }
    }

    let (fixed_dc, _) = traceless_sym4_spread_and_frob(&c_triples[0]);
    let mut wf4_sym_err = 0.0_f64;
    let mut single_site_avg = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let cf = &c_triples[(f * 12 + f) * 12 + f];
        let (dcf, _) = traceless_sym4_spread_and_frob(cf);
        let e = (dcf - fixed_dc).abs();
        if e > wf4_sym_err {
            wf4_sym_err = e;
        }
        for mu in 0..4 {
            for nu in 0..4 {
                single_site_avg[mu][nu] += cf[mu][nu] / 12.0;
            }
        }
    }
    let (single_site_dc, _) = traceless_sym4_spread_and_frob(&single_site_avg);

    let mut fixed_3bank_max = 0.0_f64;
    for d1 in 0..12 {
        for d2 in 0..12 {
            if d1 == 0 && d2 == 0 {
                continue;
            }
            let mut acc = [[0.0_f64; 4]; 4];
            for t in 0..12 {
                let b = (t + d1) % 12;
                let c = (t + d2) % 12;
                let ct = &c_triples[(t * 12 + b) * 12 + c];
                for mu in 0..4 {
                    for nu in 0..4 {
                        acc[mu][nu] += ct[mu][nu] / 12.0;
                    }
                }
            }
            let (sp, _) = traceless_sym4_spread_and_frob(&acc);
            if sp > fixed_3bank_max {
                fixed_3bank_max = sp;
            }
        }
    }

    let mut odo_acc = [[0.0_f64; 4]; 4];
    for t in 0..1728 {
        let a = bank_a_frame(3, t);
        let b = bank_b_frame(71, t);
        let c = bank_c_frame(999, t);
        let ct = &c_triples[(a * 12 + b) * 12 + c];
        for mu in 0..4 {
            for nu in 0..4 {
                odo_acc[mu][nu] += ct[mu][nu] / 1728.0;
            }
        }
    }
    let (odo_dc, _) = traceless_sym4_spread_and_frob(&odo_acc);

    TwoLoopSunsetReport {
        torus_l: l_size,
        single_frame_wf4_sym_err: wf4_sym_err,
        fixed_single_frame_dc_over_g4: fixed_dc,
        single_site_12cycle_dc_over_g4: single_site_dc,
        fixed_offset_3bank_max_dc_over_g4: fixed_3bank_max,
        odometer_3bank_1728_dc_over_g4: odo_dc,
    }
}

fn run_pillar_3(c_frames: &[Mat4R; 12], m0: f64, m_ph: f64, g_sq: f64, mode: RunMode) -> Pillar3Report {
    // 3A. Exact all-order 2T / {+-1} rank-2 projection on all 10 symmetric 4x4 basis tensors
    let r12: [Mat4R; 12] = std::array::from_fn(|f| hurwitz_left_mat(FRAME_AXES_12[f]));
    let mut max_sym2_err = 0.0_f64;
    for a in 0..4 {
        for b in a..4 {
            let mut t_mat = [[0.0_f64; 4]; 4];
            if a == b {
                t_mat[a][a] = 1.0;
            } else {
                t_mat[a][b] = 0.5;
                t_mat[b][a] = 0.5;
            }
            let mut avg = [[0.0_f64; 4]; 4];
            for r in &r12 {
                let rt = mat4r_conj(r, &t_mat);
                for i in 0..4 {
                    for j in 0..4 {
                        avg[i][j] += rt[i][j] / 12.0;
                    }
                }
            }
            let target_diag = (t_mat[0][0] + t_mat[1][1] + t_mat[2][2] + t_mat[3][3]) / 4.0;
            for i in 0..4 {
                for j in 0..4 {
                    let target = if i == j { target_diag } else { 0.0 };
                    let e = (avg[i][j] - target).abs();
                    if e > max_sym2_err {
                        max_sym2_err = e;
                    }
                }
            }
        }
    }

    // 3B. Explicit 2-loop interacting boson vacuum-polarization insertion (L=4 and L=6 in full mode) & overlapping sunset (L=4)
    let boson_vacpol_l4 = eval_two_loop_boson_vacpol(4, m0, m_ph);
    let boson_vacpol_l6 = match mode {
        RunMode::Smoke => None,
        RunMode::Full => Some(eval_two_loop_boson_vacpol(6, m0, m_ph)),
    };
    let sunset_l4 = eval_two_loop_sunset(4, m0, m_ph);

    // 3C. BCH non-commutativity scaling on cyclic U_48(a) vs palindromic U_96(a)
    let p3 = [0.12, 0.05, -0.03];
    let h_frames: [Mat4C; 12] =
        std::array::from_fn(|f| build_frame_dirac_hamiltonian(&c_frames[f], p3, m0, g_sq));
    let mut h_bar = [[C64::zero(); 4]; 4];
    for f in 0..12 {
        for i in 0..4 {
            for j in 0..4 {
                h_bar[i][j] = h_bar[i][j].add(h_frames[f][i][j].scale(1.0 / 12.0));
            }
        }
    }
    let chi0 = [
        C64::new(0.7, 0.0),
        C64::new(0.0, 0.5),
        C64::new(0.4, -0.2),
        C64::new(0.244_948_974_278_317_8, 0.0),
    ];

    let steps = [0.16_f64, 0.08, 0.04, 0.02];
    let mut bch_rows = Vec::with_capacity(steps.len());
    let mut xs = Vec::new();
    let mut ys_cu = Vec::new();
    let mut ys_pu = Vec::new();
    let mut ys_cg = Vec::new();
    let mut ys_pg = Vec::new();
    let mut ys_cp = Vec::new();
    let mut ys_pp = Vec::new();

    for &a in &steps {
        let u_step: [Mat4C; 12] = std::array::from_fn(|f| mat4c_exp_minus_i(&h_frames[f], a));
        let u_half: [Mat4C; 12] =
            std::array::from_fn(|f| mat4c_exp_minus_i(&h_frames[f], 0.5 * a));
        let mut u_cyc = mat4c_id();
        for f in 0..12 {
            u_cyc = mat4c_mul(&u_step[f], &u_cyc);
        }
        let mut u_pal = mat4c_id();
        for f in 0..12 {
            u_pal = mat4c_mul(&u_half[f], &u_pal);
        }
        for f in (0..12).rev() {
            u_pal = mat4c_mul(&u_half[f], &u_pal);
        }
        let u_bar = mat4c_exp_minus_i(&h_bar, 12.0 * a);
        let cyc_u_err = mat4c_frob(&mat4c_sub(&u_cyc, &u_bar));
        let pal_u_err = mat4c_frob(&mat4c_sub(&u_pal, &u_bar));
        let cyc_g_err = cyc_u_err / (12.0 * a);
        let pal_g_err = pal_u_err / (12.0 * a);

        // Coherent superposition reduced matter purity defect
        let mut rho_c = [[C64::zero(); 4]; 4];
        for f0 in 0..12 {
            let mut u_eff = mat4c_id();
            for k in 0..12 {
                u_eff = mat4c_mul(&u_step[(f0 + k) % 12], &u_eff);
            }
            let mut v = [C64::zero(); 4];
            for i in 0..4 {
                for j in 0..4 {
                    v[i] = v[i].add(u_eff[i][j].mul(chi0[j]));
                }
            }
            for i in 0..4 {
                for j in 0..4 {
                    rho_c[i][j] = rho_c[i][j].add(v[i].mul(v[j].conj()).scale(1.0 / 12.0));
                }
            }
        }
        let mut pur_c = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                pur_c += rho_c[i][j].norm_sq();
            }
        }
        let cyc_p_def = (1.0 - pur_c).max(0.0);

        let mut rho_p = [[C64::zero(); 4]; 4];
        for s0 in 0..24 {
            let mut u_eff = mat4c_id();
            for k in 0..24 {
                let st = (s0 + k) % 24;
                let f = if st < 12 { st } else { 23 - st };
                u_eff = mat4c_mul(&u_half[f], &u_eff);
            }
            let mut v = [C64::zero(); 4];
            for i in 0..4 {
                for j in 0..4 {
                    v[i] = v[i].add(u_eff[i][j].mul(chi0[j]));
                }
            }
            for i in 0..4 {
                for j in 0..4 {
                    rho_p[i][j] = rho_p[i][j].add(v[i].mul(v[j].conj()).scale(1.0 / 24.0));
                }
            }
        }
        let mut pur_p = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                pur_p += rho_p[i][j].norm_sq();
            }
        }
        let pal_p_def = (1.0 - pur_p).max(0.0);

        xs.push(a.ln());
        ys_cu.push(cyc_u_err.ln());
        ys_pu.push(pal_u_err.ln());
        ys_cg.push(cyc_g_err.ln());
        ys_pg.push(pal_g_err.ln());
        ys_cp.push(cyc_p_def.ln());
        ys_pp.push(pal_p_def.ln());

        bch_rows.push(BchScalingRow {
            step_a: a,
            cyclic_unitary_err: cyc_u_err,
            palindromic_unitary_err: pal_u_err,
            cyclic_gen_err: cyc_g_err,
            palindromic_gen_err: pal_g_err,
            cyclic_purity_defect: cyc_p_def,
            palindromic_purity_defect: pal_p_def,
            pal_vs_cyc_suppression: cyc_u_err / pal_u_err,
        });
    }

    // Planck-scale suppression (a E)^2 for E_Pl = 1.22089e19 GeV
    let e_pl_gev = 1.220_89e19_f64;
    let planck_100gev = (100.0 / e_pl_gev).powi(2);
    let planck_100tev = (1.0e5 / e_pl_gev).powi(2);

    Pillar3Report {
        all_order_10basis_sym2_max_err: max_sym2_err,
        boson_vacpol_l4,
        boson_vacpol_l6,
        sunset_l4,
        bch_cyclic_unitary_slope: linear_regression_slope(&xs, &ys_cu),
        bch_palindromic_unitary_slope: linear_regression_slope(&xs, &ys_pu),
        bch_cyclic_gen_slope: linear_regression_slope(&xs, &ys_cg),
        bch_palindromic_gen_slope: linear_regression_slope(&xs, &ys_pg),
        bch_cyclic_purity_slope: linear_regression_slope(&xs, &ys_cp),
        bch_palindromic_purity_slope: linear_regression_slope(&xs, &ys_pp),
        planck_suppression_100gev: planck_100gev,
        planck_suppression_100tev: planck_100tev,
        bch_rows,
    }
}

// =================================================================================================
// 5. PILLAR 4: COMPLETE 1,152-ELEMENT W(F_4) AUDIT & LIVE Z[zeta_9][1/6] 24-SLOT BARE-DOCK TWISTS
// =================================================================================================

type Z9 = [i128; 6];

const Z9_ZERO: Z9 = [0, 0, 0, 0, 0, 0];
const Z9_ONE: Z9 = [1, 0, 0, 0, 0, 0];
const Z9_ZETA6: Z9 = [1, 0, 0, 1, 0, 0];
const Z9_ZETA18: Z9 = [0, 0, 0, 0, 0, -1];
const Z9_COIN_DIAG: Z9 = [2, 0, 0, 1, 0, 0];
const Z9_COIN_OFF: Z9 = [0, 0, 0, -1, 0, 0];

fn z9_add(a: Z9, b: Z9) -> Z9 {
    [
        a[0] + b[0],
        a[1] + b[1],
        a[2] + b[2],
        a[3] + b[3],
        a[4] + b[4],
        a[5] + b[5],
    ]
}

fn z9_sub(a: Z9, b: Z9) -> Z9 {
    [
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2],
        a[3] - b[3],
        a[4] - b[4],
        a[5] - b[5],
    ]
}

fn z9_conj(a: Z9) -> Z9 {
    [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

fn z9_mul(a: Z9, b: Z9) -> Z9 {
    let mut p = [0i128; 11];
    for i in 0..6 {
        for j in 0..6 {
            p[i + j] += a[i] * b[j];
        }
    }
    [
        p[0] - p[6] + p[9],
        p[1] - p[7] + p[10],
        p[2] - p[8],
        p[3] - p[6],
        p[4] - p[7],
        p[5] - p[8],
    ]
}

fn z9_is_zero(a: Z9) -> bool {
    a == Z9_ZERO
}

fn build_d4_roots() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1i32, -1] {
                for &sj in &[1i32, -1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    out
}

fn root_perm_from_mat(m: &Mat4R, roots: &[[i32; 4]; 24]) -> [usize; 24] {
    let mut perm = [0usize; 24];
    for s in 0..24 {
        let v = [
            roots[s][0] as f64,
            roots[s][1] as f64,
            roots[s][2] as f64,
            roots[s][3] as f64,
        ];
        let w = mat4r_vec(m, v);
        let wi = [
            w[0].round() as i32,
            w[1].round() as i32,
            w[2].round() as i32,
            w[3].round() as i32,
        ];
        let mut found = None;
        for (j, r) in roots.iter().enumerate() {
            if *r == wi {
                found = Some(j);
                break;
            }
        }
        perm[s] = found.expect("W(F4) matrix must map D4 root to D4 root");
    }
    perm
}

fn invert_perm24(p: &[usize; 24]) -> [usize; 24] {
    let mut inv = [0usize; 24];
    for i in 0..24 {
        inv[p[i]] = i;
    }
    inv
}

/// Exact single-dock Z[zeta_9][1/6] state: map from sorted config (Vec<(slot, tone)>) to Z9 amp,
/// divided by integer denominator `den`. Zero extra register bits (pure 24-slot dock Hilbert space).
#[derive(Clone, Debug, PartialEq, Eq)]
struct DockState {
    amp: BTreeMap<Vec<(usize, i8)>, Z9>,
    den: i128,
}

impl DockState {
    fn ket(mut cfg: Vec<(usize, i8)>) -> Self {
        cfg.sort();
        let mut amp = BTreeMap::new();
        amp.insert(cfg, Z9_ONE);
        Self { amp, den: 1 }
    }

    fn exact_unit_norm(&self) -> bool {
        let mut acc = Z9_ZERO;
        for &a in self.amp.values() {
            acc = z9_add(acc, z9_mul(z9_conj(a), a));
        }
        acc == [self.den * self.den, 0, 0, 0, 0, 0]
    }

    fn total_charge_is(&self, expected_q: i32) -> bool {
        for cfg in self.amp.keys() {
            let q: i32 = cfg.iter().map(|&(_, t)| t as i32).sum();
            if q != expected_q {
                return false;
            }
        }
        true
    }
}

fn add_amp(map: &mut BTreeMap<Vec<(usize, i8)>, Z9>, mut cfg: Vec<(usize, i8)>, val: Z9) {
    if z9_is_zero(val) {
        return;
    }
    cfg.sort();
    let entry = map.entry(cfg).or_insert(Z9_ZERO);
    *entry = z9_add(*entry, val);
    if z9_is_zero(*entry) {
        // Defer pruning to keep code simple; remove zero entries cleanly
    }
}

fn clean_state(amp: BTreeMap<Vec<(usize, i8)>, Z9>, den: i128) -> DockState {
    let filtered: BTreeMap<Vec<(usize, i8)>, Z9> =
        amp.into_iter().filter(|(_, v)| !z9_is_zero(*v)).collect();
    // Exact common-factor reduction by 2 and 3
    let mut d = den;
    let mut cur = filtered;
    for &p in &[2i128, 3i128] {
        while d % p == 0 && cur.values().all(|v| v.iter().all(|&c| c % p == 0)) {
            d /= p;
            for v in cur.values_mut() {
                for c in v.iter_mut() {
                    *c /= p;
                }
            }
        }
    }
    DockState { amp: cur, den: d }
}

/// Apply one local dock step U_dock = D o M_pair(zeta_18) o K o D on a single 24-slot dock
/// (exact Z[zeta_9][1/6] layers matching code/rule/bare-beat.ts).
fn apply_bare_dock_d(st: &DockState, opp: &[usize; 24], dag: bool) -> DockState {
    let det_phase = if dag { z9_conj(Z9_ZETA6) } else { Z9_ZETA6 };
    let c_diag = if dag { z9_conj(Z9_COIN_DIAG) } else { Z9_COIN_DIAG };
    let c_off = if dag { z9_conj(Z9_COIN_OFF) } else { Z9_COIN_OFF };
    let mut out = BTreeMap::new();
    let mut max_single = 0usize;
    for cfg in st.amp.keys() {
        let mut active = 0usize;
        for &(slot, _) in cfg {
            let o = opp[slot];
            if !cfg.iter().any(|&(s, _)| s == o) {
                active += 1;
            }
        }
        if active > max_single {
            max_single = active;
        }
    }
    for (cfg, &amp) in &st.amp {
        let mut phased = amp;
        for &(slot, _) in cfg {
            let o = opp[slot];
            if slot < o && cfg.iter().any(|&(s, _)| s == o) {
                phased = z9_mul(phased, det_phase);
            }
        }
        let singles: Vec<usize> = cfg
            .iter()
            .enumerate()
            .filter(|&(_, &(slot, _))| !cfg.iter().any(|&(s, _)| s == opp[slot]))
            .map(|(idx, _)| idx)
            .collect();
        let scale = 2i128.pow((max_single - singles.len()) as u32);
        let init_amp = [
            phased[0] * scale,
            phased[1] * scale,
            phased[2] * scale,
            phased[3] * scale,
            phased[4] * scale,
            phased[5] * scale,
        ];
        let mut branches = vec![(cfg.clone(), init_amp)];
        for idx in singles {
            let mut next_b = Vec::with_capacity(branches.len() * 2);
            for (c, a) in branches {
                let (slot, tone) = c[idx];
                let mut flipped = c.clone();
                flipped[idx] = (opp[slot], tone);
                next_b.push((c, z9_mul(a, c_diag)));
                next_b.push((flipped, z9_mul(a, c_off)));
            }
            branches = next_b;
        }
        for (c, a) in branches {
            add_amp(&mut out, c, a);
        }
    }
    clean_state(out, st.den * 2i128.pow(max_single as u32))
}

fn apply_bare_dock_k(st: &DockState, opp: &[usize; 24]) -> DockState {
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mut next = cfg.clone();
        let mut neg = false;
        for i in 0..next.len() {
            let (s_a, t_a) = next[i];
            let s_b = opp[s_a];
            if s_a < s_b {
                if let Some(j) = next.iter().position(|&(s, _)| s == s_b) {
                    let t_b = next[j].1;
                    if t_a != t_b {
                        next[i] = (s_b, t_a);
                        next[j] = (s_a, t_b);
                        neg = !neg;
                    }
                }
            }
        }
        let a = if neg {
            [-amp[0], -amp[1], -amp[2], -amp[3], -amp[4], -amp[5]]
        } else {
            amp
        };
        add_amp(&mut out, next, a);
    }
    clean_state(out, st.den)
}

fn apply_bare_dock_mpair(
    st: &DockState,
    opp: &[usize; 24],
    lines: &[(usize, usize); 12],
    dag: bool,
) -> DockState {
    let z = if dag { z9_conj(Z9_ZETA18) } else { Z9_ZETA18 };
    let hop = z9_sub(z, Z9_ONE);
    let keep = z9_add([12, 0, 0, 0, 0, 0], hop);
    let mut out = BTreeMap::new();
    let has_pair = st.amp.keys().any(|cfg| {
        cfg.len() == 2 && opp[cfg[0].0] == cfg[1].0 && cfg[0].1 == cfg[1].1
    });
    if !has_pair {
        return st.clone();
    }
    for (cfg, &amp) in &st.amp {
        let is_pair = cfg.len() == 2 && opp[cfg[0].0] == cfg[1].0 && cfg[0].1 == cfg[1].1;
        if !is_pair {
            let scaled = [
                amp[0] * 12,
                amp[1] * 12,
                amp[2] * 12,
                amp[3] * 12,
                amp[4] * 12,
                amp[5] * 12,
            ];
            add_amp(&mut out, cfg.clone(), scaled);
        } else {
            let tone = cfg[0].1;
            let cur_a = cfg[0].0.min(cfg[1].0);
            for &(la, lb) in lines {
                if la == cur_a {
                    add_amp(&mut out, cfg.clone(), z9_mul(amp, keep));
                } else {
                    add_amp(&mut out, vec![(la, tone), (lb, tone)], z9_mul(amp, hop));
                }
            }
        }
    }
    clean_state(out, st.den * 12)
}

fn apply_slot_perm(st: &DockState, perm: &[usize; 24]) -> DockState {
    let mut out = BTreeMap::new();
    for (cfg, &amp) in &st.amp {
        let mapped: Vec<(usize, i8)> = cfg.iter().map(|&(s, t)| (perm[s], t)).collect();
        add_amp(&mut out, mapped, amp);
    }
    clean_state(out, st.den)
}

fn apply_bare_dock_u(
    st: &DockState,
    opp: &[usize; 24],
    lines: &[(usize, usize); 12],
    dag: bool,
) -> DockState {
    if !dag {
        let s1 = apply_bare_dock_d(st, opp, false);
        let s2 = apply_bare_dock_k(&s1, opp);
        let s3 = apply_bare_dock_mpair(&s2, opp, lines, false);
        apply_bare_dock_d(&s3, opp, false)
    } else {
        let s1 = apply_bare_dock_d(st, opp, true);
        let s2 = apply_bare_dock_mpair(&s1, opp, lines, true);
        let s3 = apply_bare_dock_k(&s2, opp);
        apply_bare_dock_d(&s3, opp, true)
    }
}

fn apply_twisted_dock(
    st: &DockState,
    opp: &[usize; 24],
    lines: &[(usize, usize); 12],
    perm: &[usize; 24],
    perm_inv: &[usize; 24],
    dag: bool,
) -> DockState {
    if !dag {
        let u_st = apply_bare_dock_u(st, opp, lines, false);
        apply_slot_perm(&u_st, perm)
    } else {
        let unp = apply_slot_perm(st, perm_inv);
        apply_bare_dock_u(&unp, opp, lines, true)
    }
}

struct Pillar4Report {
    wf4_group_order: usize,
    wf4_proper_order: usize,
    wf4_max_antipodal_line_cycle: usize,
    wf4_count_single_12_line_cycle: usize,
    wf4_count_order12_coxeter: usize,
    wf4_count_order12_zero_rank2: usize,
    wf4_count_order8_proper_zero_rank2: usize,
    c12_root_order: usize,
    c12_line_order: usize,
    c12_preserves_antipodes: bool,
    c12_rank2_e0_frob_sq: f64,
    c12_rank2_reduction_factor: f64,
    c12_rank4_quartic_max_err: f64,
    b8_root_order: usize,
    b8_line_order: usize,
    b8_preserves_antipodes: bool,
    b8_rank2_e0_frob_sq: f64,
    bare_fixed_1loop_l8_dc_over_g2: f64,
    b8_external_diag_1loop_l8_dc_over_g2: f64,
    b8_rank4_quartic_err: f64,
    b8_sum_powers_frob: f64,
    c12_sum_powers_frob: f64,
    b8_cyclotron_24ports_max_net_disp_8: f64,
    b8_cyclotron_24ports_max_net_disp_96: f64,
    b8_cyclotron_24ports_max_excursion: f64,
    c12_cyclotron_24ports_max_net_disp_12: f64,
    c12_cyclotron_24ports_max_net_disp_96: f64,
    c12_cyclotron_24ports_max_excursion: f64,
    internal_register_ballistic_disp_96: f64,
    b8_offdiag_t01_frob_sq: f64,
    b8_offdiag_t01_spread: f64,
    a4_offdiag_t01_frob_sq: f64,
    a4_offdiag_t01_spread: f64,
    zero_bit_multidock_crab_resolved: bool,
    v1_bare_period1_fixed_12beats: bool,
    v1_b8_fixed_12beats: bool,
    v1_c12_fixed_12beats: bool,
    extra_hilbert_bits: usize,
    dock_b8_1vibe_unitary_reversible_q_ok: bool,
    dock_b8_2vibe_unitary_reversible_q_ok: bool,
    dock_c12_1vibe_unitary_reversible_q_ok: bool,
    dock_c12_2vibe_unitary_reversible_q_ok: bool,
}

fn run_pillar_4(c0_l8: &Mat4R) -> Pillar4Report {
    let roots = build_d4_roots();
    let mut opp = [0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if roots[i][0] == -roots[j][0]
                && roots[i][1] == -roots[j][1]
                && roots[i][2] == -roots[j][2]
                && roots[i][3] == -roots[j][3]
            {
                opp[i] = j;
            }
        }
    }
    let mut lines = [(0usize, 0usize); 12];
    let mut l_idx = 0usize;
    for i in 0..24 {
        if i < opp[i] {
            lines[l_idx] = (i, opp[i]);
            l_idx += 1;
        }
    }

    // 4A. Enumerate ALL 1,152 elements of W(F_4) from the 4 Bourbaki simple reflections
    let simple: [[f64; 4]; 4] = [
        [0.0, 1.0, -1.0, 0.0],
        [0.0, 0.0, 1.0, -1.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.5, -0.5, -0.5, -0.5],
    ];
    let mut gens = [mat4r_id(); 4];
    for (g_i, a) in simple.iter().enumerate() {
        let aa = a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3];
        let mut r = mat4r_id();
        for i in 0..4 {
            for j in 0..4 {
                r[i][j] -= 2.0 * a[i] * a[j] / aa;
            }
        }
        gens[g_i] = r;
    }

    let mat_key = |m: &Mat4R| -> [i8; 16] {
        let mut k = [0i8; 16];
        for i in 0..4 {
            for j in 0..4 {
                k[i * 4 + j] = (m[i][j] * 2.0).round() as i8;
            }
        }
        k
    };

    let mut group: Vec<(Mat4R, i32)> = vec![(mat4r_id(), 1)];
    let mut seen: HashMap<[i8; 16], usize> = HashMap::new();
    seen.insert(mat_key(&mat4r_id()), 0);
    let mut head = 0usize;
    while head < group.len() {
        let (cur, det) = group[head];
        head += 1;
        for g in &gens {
            let nxt = mat4r_mul(g, &cur);
            let k = mat_key(&nxt);
            if !seen.contains_key(&k) {
                seen.insert(k, group.len());
                group.push((nxt, -det));
            }
        }
    }

    let wf4_group_order = group.len();
    let wf4_proper_order = group.iter().filter(|&&(_, d)| d == 1).count();

    let mut max_line_cycle = 0usize;
    let mut count_12_line = 0usize;
    let mut count_ord12 = 0usize;
    let mut count_ord12_zero_r2 = 0usize;
    let mut count_ord8_prop_zero_r2 = 0usize;

    for &(m, det) in &group {
        let mut p = mat4r_id();
        let mut ord = 0usize;
        for k in 1..=24 {
            p = mat4r_mul(&p, &m);
            if mat_key(&p) == mat_key(&mat4r_id()) {
                ord = k;
                break;
            }
        }
        let perm = root_perm_from_mat(&m, &roots);
        // Line cycle length on 12 antipodal lines
        let mut vis_l = [false; 12];
        let mut best_c = 0usize;
        for li in 0..12 {
            if vis_l[li] {
                continue;
            }
            let mut cur_l = li;
            let mut cyc = 0usize;
            while !vis_l[cur_l] {
                vis_l[cur_l] = true;
                let img_root = perm[lines[cur_l].0];
                let a = img_root.min(opp[img_root]);
                cur_l = lines.iter().position(|&(x, _)| x == a).unwrap();
                cyc += 1;
            }
            if cyc > best_c {
                best_c = cyc;
            }
        }
        if best_c > max_line_cycle {
            max_line_cycle = best_c;
        }
        if best_c == 12 {
            count_12_line += 1;
        }

        // Check if ANY of the 12 frames u_f has zero rank-2 quadrupole under <m>
        let mut any_zero_r2 = false;
        for f in 0..12 {
            let mut avg = [[0.0_f64; 4]; 4];
            let mut v = FRAME_AXES_12[f];
            for _ in 0..ord {
                for i in 0..4 {
                    for j in 0..4 {
                        avg[i][j] += v[i] * v[j] / (ord as f64);
                    }
                }
                v = mat4r_vec(&m, v);
            }
            let (_, fs) = traceless_sym4_spread_and_frob(&avg);
            if fs < 1e-12 {
                any_zero_r2 = true;
                break;
            }
        }
        if ord == 12 {
            count_ord12 += 1;
            if any_zero_r2 {
                count_ord12_zero_r2 += 1;
            }
        }
        if ord == 8 && det == 1 && any_zero_r2 {
            count_ord8_prop_zero_r2 += 1;
        }
    }

    // 4B. Detailed audit of C_12 and B_8 on 24 roots, 12 lines, rank-2 C^{(0)}, and rank-4 I_4(k)
    let c12_mat = f4_coxeter_mat12();
    let b8_mat = wf4_b8_mat();
    let c12_perm = root_perm_from_mat(&c12_mat, &roots);
    let c12_inv = invert_perm24(&c12_perm);
    let b8_perm = root_perm_from_mat(&b8_mat, &roots);
    let b8_inv = invert_perm24(&b8_perm);

    let perm_order = |p: &[usize; 24]| -> usize {
        let mut cur: [usize; 24] = std::array::from_fn(|i| i);
        for k in 1..=24 {
            let mut nxt = [0usize; 24];
            for i in 0..24 {
                nxt[i] = p[cur[i]];
            }
            cur = nxt;
            if (0..24).all(|i| cur[i] == i) {
                return k;
            }
        }
        0
    };
    let line_order = |p: &[usize; 24]| -> usize {
        let mut cur: [usize; 24] = std::array::from_fn(|i| i);
        for k in 1..=24 {
            let mut nxt = [0usize; 24];
            for i in 0..24 {
                nxt[i] = p[cur[i]];
            }
            cur = nxt;
            if (0..24).all(|i| cur[i] == i || cur[i] == opp[i]) {
                return k;
            }
        }
        0
    };
    let c12_root_order = perm_order(&c12_perm);
    let c12_line_order = line_order(&c12_perm);
    let c12_preserves_antipodes = (0..24).all(|i| c12_perm[opp[i]] == opp[c12_perm[i]]);
    let b8_root_order = perm_order(&b8_perm);
    let b8_line_order = line_order(&b8_perm);
    let b8_preserves_antipodes = (0..24).all(|i| b8_perm[opp[i]] == opp[b8_perm[i]]);

    // C_12 12-beat rank-2 average on e0*e0^T & rank-4 I_4(k) average on test vectors
    let mut c12_r2 = [[0.0_f64; 4]; 4];
    let mut v = [1.0, 0.0, 0.0, 0.0];
    for _ in 0..12 {
        for i in 0..4 {
            for j in 0..4 {
                c12_r2[i][j] += v[i] * v[j] / 12.0;
            }
        }
        v = mat4r_vec(&c12_mat, v);
    }
    let (_, c12_r2_frob_sq) = traceless_sym4_spread_and_frob(&c12_r2);

    let test_ks: [[f64; 4]; 3] = [
        [0.7, -1.1, 0.3, 1.9],
        [1.3, 0.2, -0.8, 0.5],
        [0.4, 0.9, -1.5, -0.2],
    ];
    let mut c12_q4_err = 0.0_f64;
    let mut b8_q4_err = 0.0_f64;
    for &kv in &test_ks {
        let n2 = kv[0] * kv[0] + kv[1] * kv[1] + kv[2] * kv[2] + kv[3] * kv[3];
        let mut q_c12 = 0.0;
        let mut cur = kv;
        for _ in 0..12 {
            q_c12 += (cur[0].powi(4) + cur[1].powi(4) + cur[2].powi(4) + cur[3].powi(4)) / 12.0;
            cur = mat4r_vec(&c12_mat, cur);
        }
        let ec = (q_c12 / (n2 * n2) - 0.5).abs();
        if ec > c12_q4_err {
            c12_q4_err = ec;
        }
        let mut q_b8 = 0.0;
        cur = kv;
        for _ in 0..8 {
            q_b8 += (cur[0].powi(4) + cur[1].powi(4) + cur[2].powi(4) + cur[3].powi(4)) / 8.0;
            cur = mat4r_vec(&b8_mat, cur);
        }
        let eb = (q_b8 / (n2 * n2) - 0.5).abs();
        if eb > b8_q4_err {
            b8_q4_err = eb;
        }
    }

    // B_8 8-beat external static diagonal-tensor average on e0*e0^T AND on exact L=8 1-loop C^{(0)}
    let (bare_fixed_1loop_l8_dc_over_g2, _) = traceless_sym4_spread_and_frob(c0_l8);
    let mut b8_r2 = [[0.0_f64; 4]; 4];
    let mut b8_c_avg = [[0.0_f64; 4]; 4];
    let mut b8_sum = [[0.0_f64; 4]; 4];
    let mut p_pow = mat4r_id();
    for _ in 0..8 {
        let col0 = [p_pow[0][0], p_pow[1][0], p_pow[2][0], p_pow[3][0]];
        let rot_c = mat4r_conj(&p_pow, c0_l8);
        for i in 0..4 {
            for j in 0..4 {
                b8_r2[i][j] += col0[i] * col0[j] / 8.0;
                b8_c_avg[i][j] += rot_c[i][j] / 8.0;
                b8_sum[i][j] += p_pow[i][j];
            }
        }
        p_pow = mat4r_mul(&b8_mat, &p_pow);
    }
    let (_, b8_r2_frob_sq) = traceless_sym4_spread_and_frob(&b8_r2);
    let (b8_external_diag_1loop_dc, _) = traceless_sym4_spread_and_frob(&b8_c_avg);
    let mut b8_sum_f2 = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            b8_sum_f2 += b8_sum[i][j] * b8_sum[i][j];
        }
    }
    let b8_sum_powers_frob = b8_sum_f2.sqrt();

    let mut c12_sum = [[0.0_f64; 4]; 4];
    let mut c_pow = mat4r_id();
    for _ in 0..12 {
        for i in 0..4 {
            for j in 0..4 {
                c12_sum[i][j] += c_pow[i][j];
            }
        }
        c_pow = mat4r_mul(&c12_mat, &c_pow);
    }
    let mut c12_sum_f2 = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            c12_sum_f2 += c12_sum[i][j] * c12_sum[i][j];
        }
    }
    let c12_sum_powers_frob = c12_sum_f2.sqrt();

    // 4B-2. LIVE MULTI-DOCK OBSTRUCTION 1: Ballistic Cyclotron Trapping on the D_4 Lattice
    // Applying spatial port rotation B_8 or C_12 after every hop traps ALL 24 ballistic rays
    // into closed period-8 / period-12 loops with exact net displacement 0, destroying 4-momentum
    // conservation. By contrast, an internal A_4 frame register leaves the spatial port intact.
    let run_ballistic_walk = |perm: &[usize; 24], period: usize| -> (f64, f64, f64) {
        let mut max_disp_period = 0.0_f64;
        let mut max_disp_96 = 0.0_f64;
        let mut max_excursion = 0.0_f64;
        for s0 in 0..24 {
            let mut x = [0.0_f64; 4];
            let mut slot = s0;
            for step in 1..=96 {
                for d in 0..4 {
                    x[d] += roots[slot][d] as f64;
                }
                let dist = (x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3]).sqrt();
                if dist > max_excursion {
                    max_excursion = dist;
                }
                if step == period && dist > max_disp_period {
                    max_disp_period = dist;
                }
                if step == 96 && dist > max_disp_96 {
                    max_disp_96 = dist;
                }
                slot = perm[slot];
            }
        }
        (max_disp_period, max_disp_96, max_excursion)
    };
    let (
        b8_cyclotron_24ports_max_net_disp_8,
        b8_cyclotron_24ports_max_net_disp_96,
        b8_cyclotron_24ports_max_excursion,
    ) = run_ballistic_walk(&b8_perm, 8);
    let (
        c12_cyclotron_24ports_max_net_disp_12,
        c12_cyclotron_24ports_max_net_disp_96,
        c12_cyclotron_24ports_max_excursion,
    ) = run_ballistic_walk(&c12_perm, 12);
    let id_perm: [usize; 24] = std::array::from_fn(|i| i);
    let (_, internal_register_ballistic_disp_96, _) = run_ballistic_walk(&id_perm, 12);

    // 4B-3. LIVE OBSTRUCTION 2: Off-Diagonal Symmetric Tensor Failure of B_8 vs A_4 Internal Register
    // On T_01 = e_0 e_1^T + e_1 e_0^T, the B_8 orbit average leaves exact Frobenius squared 1/2
    // (eigenvalue spread sqrt(2)/2), whereas the 12-state A_4 Hurwitz orbit annihilates it identically.
    let mut t01 = [[0.0_f64; 4]; 4];
    t01[0][1] = 1.0;
    t01[1][0] = 1.0;
    let mut b8_t01_avg = [[0.0_f64; 4]; 4];
    let mut b8_p = mat4r_id();
    for _ in 0..8 {
        let rt = mat4r_conj(&b8_p, &t01);
        for i in 0..4 {
            for j in 0..4 {
                b8_t01_avg[i][j] += rt[i][j] / 8.0;
            }
        }
        b8_p = mat4r_mul(&b8_mat, &b8_p);
    }
    let (b8_offdiag_t01_spread, b8_offdiag_t01_frob_sq) =
        traceless_sym4_spread_and_frob(&b8_t01_avg);

    let mut a4_t01_avg = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let rf = hurwitz_left_mat(FRAME_AXES_12[f]);
        let rt = mat4r_conj(&rf, &t01);
        for i in 0..4 {
            for j in 0..4 {
                a4_t01_avg[i][j] += rt[i][j] / 12.0;
            }
        }
    }
    let (a4_offdiag_t01_spread, a4_offdiag_t01_frob_sq) =
        traceless_sym4_spread_and_frob(&a4_t01_avg);

    // 4C. Live exact Z[zeta_9][1/6] 0D single-dock port-symmetry verification (0 extra Hilbert dims)
    let v1 = DockState::ket(vec![]);
    let mut v1_bare = v1.clone();
    let mut v1_b8 = v1.clone();
    let mut v1_c12 = v1.clone();
    let mut v1_bare_ok = true;
    let mut v1_b8_ok = true;
    let mut v1_c12_ok = true;
    for _ in 0..12 {
        v1_bare = apply_bare_dock_u(&v1_bare, &opp, &lines, false);
        v1_b8 = apply_twisted_dock(&v1_b8, &opp, &lines, &b8_perm, &b8_inv, false);
        v1_c12 = apply_twisted_dock(&v1_c12, &opp, &lines, &c12_perm, &c12_inv, false);
        if v1_bare != v1 {
            v1_bare_ok = false;
        }
        if v1_b8 != v1 {
            v1_b8_ok = false;
        }
        if v1_c12 != v1 {
            v1_c12_ok = false;
        }
    }

    let check_dock_traj = |init: DockState, q: i32, perm: &[usize; 24], perm_inv: &[usize; 24], beats: usize| -> bool {
        let mut st = init.clone();
        for _ in 0..beats {
            st = apply_twisted_dock(&st, &opp, &lines, perm, perm_inv, false);
            if !st.exact_unit_norm() || !st.total_charge_is(q) {
                return false;
            }
        }
        for _ in 0..beats {
            st = apply_twisted_dock(&st, &opp, &lines, perm, perm_inv, true);
            if !st.exact_unit_norm() || !st.total_charge_is(q) {
                return false;
            }
        }
        st == init
    };

    let one_vibe = DockState::ket(vec![(0, 1)]);
    let two_vibe = DockState::ket(vec![(0, 1), (opp[0], 1)]);
    let b8_1_ok = check_dock_traj(one_vibe.clone(), 1, &b8_perm, &b8_inv, 8);
    let b8_2_ok = check_dock_traj(two_vibe.clone(), 2, &b8_perm, &b8_inv, 4);
    let c12_1_ok = check_dock_traj(one_vibe, 1, &c12_perm, &c12_inv, 12);
    let c12_2_ok = check_dock_traj(two_vibe, 2, &c12_perm, &c12_inv, 4);

    Pillar4Report {
        wf4_group_order,
        wf4_proper_order,
        wf4_max_antipodal_line_cycle: max_line_cycle,
        wf4_count_single_12_line_cycle: count_12_line,
        wf4_count_order12_coxeter: count_ord12,
        wf4_count_order12_zero_rank2: count_ord12_zero_r2,
        wf4_count_order8_proper_zero_rank2: count_ord8_prop_zero_r2,
        c12_root_order,
        c12_line_order,
        c12_preserves_antipodes,
        c12_rank2_e0_frob_sq: c12_r2_frob_sq,
        c12_rank2_reduction_factor: 0.75 / c12_r2_frob_sq,
        c12_rank4_quartic_max_err: c12_q4_err,
        b8_root_order,
        b8_line_order,
        b8_preserves_antipodes,
        b8_rank2_e0_frob_sq: b8_r2_frob_sq,
        bare_fixed_1loop_l8_dc_over_g2,
        b8_external_diag_1loop_l8_dc_over_g2: b8_external_diag_1loop_dc,
        b8_rank4_quartic_err: b8_q4_err,
        b8_sum_powers_frob,
        c12_sum_powers_frob,
        b8_cyclotron_24ports_max_net_disp_8,
        b8_cyclotron_24ports_max_net_disp_96,
        b8_cyclotron_24ports_max_excursion,
        c12_cyclotron_24ports_max_net_disp_12,
        c12_cyclotron_24ports_max_net_disp_96,
        c12_cyclotron_24ports_max_excursion,
        internal_register_ballistic_disp_96,
        b8_offdiag_t01_frob_sq,
        b8_offdiag_t01_spread,
        a4_offdiag_t01_frob_sq,
        a4_offdiag_t01_spread,
        zero_bit_multidock_crab_resolved: false,
        v1_bare_period1_fixed_12beats: v1_bare_ok,
        v1_b8_fixed_12beats: v1_b8_ok,
        v1_c12_fixed_12beats: v1_c12_ok,
        extra_hilbert_bits: 0,
        dock_b8_1vibe_unitary_reversible_q_ok: b8_1_ok,
        dock_b8_2vibe_unitary_reversible_q_ok: b8_2_ok,
        dock_c12_1vibe_unitary_reversible_q_ok: c12_1_ok,
        dock_c12_2vibe_unitary_reversible_q_ok: c12_2_ok,
    }
}

// =================================================================================================
// 6. MAIN ENTRYPOINT & JSON SERIALIZER
// =================================================================================================

fn main() {
    let start = Instant::now();
    let cli = parse_cli();

    let m0 = 0.45;
    let m_ph = 0.35;
    let g_sq = 4.0 * PI * ALPHA_QED;

    // Precompute exact L=8 single-frame 1-loop tensors via D_4 / (L D_4) BZ (exact Module-4 parity)
    let bz8 = D4BzGroup::new(8);
    let caches8 = precompute_frame_bz_caches(&bz8, m0, m_ph);
    let c_frames_l8: [Mat4R; 12] =
        std::array::from_fn(|f| eval_mixed_frame_pair_tensor(&caches8, f, f));

    let p1 = run_pillar_1(&c_frames_l8, m0, g_sq);
    let p2 = run_pillar_2(m0, m_ph, cli.mode);
    let p3 = run_pillar_3(&c_frames_l8, m0, m_ph, g_sq, cli.mode);
    let p4 = run_pillar_4(&c_frames_l8[0]);

    let wall_ms = start.elapsed().as_secs_f64() * 1000.0;

    let mut out = String::with_capacity(32768);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));
    out.push_str(&format!("  \"crab_limit_sync\": {},\n", fmt_f64(CRAB_LIMIT_SYNC)));

    // Pillar 1
    out.push_str("  \"pillar_1_equal_rate_ward_protection\": {\n");
    out.push_str(&format!("    \"a4_group_mul_max_err\": {},\n", fmt_f64(p1.a4_group_mul_max_err)));
    out.push_str(&format!("    \"a4_is_nonabelian\": {},\n", p1.a4_is_nonabelian));
    out.push_str(&format!("    \"a4_max_element_order\": {},\n", p1.a4_max_element_order));
    out.push_str(&format!("    \"a4_spinor_max_unitarity_err\": {},\n", fmt_f64(p1.a4_spinor_max_unitarity_err)));
    out.push_str(&format!("    \"a4_dirac_clifford_intertwiner_err\": {},\n", fmt_f64(p1.a4_dirac_clifford_intertwiner_err)));
    out.push_str(&format!("    \"a4_hamiltonian_max_hermiticity_err\": {},\n", fmt_f64(p1.a4_hamiltonian_max_hermiticity_err)));
    out.push_str(&format!("    \"a4_distinct_hamiltonians_min_sep\": {},\n", fmt_f64(p1.a4_distinct_hamiltonians_min_sep)));
    out.push_str(&format!("    \"a4_dirac_spinor_conj_144_err\": {},\n", fmt_f64(p1.a4_dirac_spinor_conj_144_err)));
    out.push_str(&format!("    \"a4_reg_w_max_unitarity_err\": {},\n", fmt_f64(p1.a4_reg_w_max_unitarity_err)));
    out.push_str(&format!("    \"a4_u_reg_unitarity_err\": {},\n", fmt_f64(p1.a4_u_reg_unitarity_err)));
    out.push_str(&format!("    \"a4_reg_h_commutator_err\": {},\n", fmt_f64(p1.a4_reg_h_commutator_err)));
    out.push_str(&format!("    \"a4_reg_u_commutator_err\": {},\n", fmt_f64(p1.a4_reg_u_commutator_err)));
    out.push_str(&format!("    \"a4_max_isospectral_trace_err\": {},\n", fmt_f64(p1.a4_max_isospectral_trace_err)));
    out.push_str(&format!("    \"a4_c_frame_conjugacy_err\": {},\n", fmt_f64(p1.a4_c_frame_conjugacy_err)));
    out.push_str(&format!("    \"c12_cyclic_order12_err\": {},\n", fmt_f64(p1.c12_cyclic_order12_err)));
    out.push_str(&format!("    \"c12_cyclic_unitarity_err\": {},\n", fmt_f64(p1.c12_cyclic_unitarity_err)));
    out.push_str(&format!("    \"c12_cyclic_s12_u48_commutator_err\": {},\n", fmt_f64(p1.c12_cyclic_s12_u48_commutator_err)));
    out.push_str(&format!("    \"c12_cyclic_weight_spread\": {},\n", fmt_f64(p1.c12_cyclic_weight_spread)));
    out.push_str(&format!("    \"c12_cyclic_true_orbit_quad_frob_sq\": {},\n", fmt_f64(p1.c12_cyclic_true_orbit_quad_frob_sq)));
    out.push_str("    \"ward_rows\": [\n");
    for (i, r) in p1.ward_rows.iter().enumerate() {
        let comma = if i + 1 < p1.ward_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"label\": \"{}\", \"equivariant\": {}, \"strength\": {}, \"commutator_err\": {}, \"max_weight_spread\": {}, \"eps_eff\": {}, \"quad_frob_sq\": {}, \"theory_bias_floor\": {}, \"dc_alpha\": {}}}{}\n",
            r.label,
            r.equivariant,
            fmt_f64(r.strength),
            fmt_f64(r.commutator_err),
            fmt_f64(r.max_weight_spread),
            fmt_f64(r.eps_eff),
            fmt_f64(r.quad_frob_sq),
            fmt_f64(r.theory_bias_floor),
            fmt_f64(r.dc_alpha),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Pillar 2
    let write_bond = |s: &mut String, key: &str, b: &OdometerBondReport, comma: bool| {
        s.push_str(&format!("    \"{}\": {{\n", key));
        s.push_str(&format!("      \"torus_l\": {},\n", b.torus_l));
        s.push_str(&format!("      \"diag_wf4_sym_err\": {},\n", fmt_f64(b.diag_wf4_sym_err)));
        s.push_str(&format!("      \"fixed_delta_max_dc_over_g2\": {},\n", fmt_f64(b.fixed_delta_max_dc_over_g2)));
        s.push_str(&format!("      \"fixed_delta_4_dc_over_g2\": {},\n", fmt_f64(b.fixed_delta_4_dc_over_g2)));
        s.push_str(&format!("      \"fixed_delta_8_dc_over_g2\": {},\n", fmt_f64(b.fixed_delta_8_dc_over_g2)));
        s.push_str(&format!("      \"uniform_144_dc_over_g2\": {},\n", fmt_f64(b.uniform_144_dc_over_g2)));
        s.push_str(&format!("      \"odometer_max_dc_over_g2_all_1728_offsets\": {},\n", fmt_f64(b.odometer_max_dc_over_g2_all_1728_offsets)));
        s.push_str(&format!("      \"odometer_suppression_ratio\": {}\n", fmt_f64(b.odometer_suppression_ratio)));
        s.push_str(if comma { "    },\n" } else { "    }\n" });
    };
    out.push_str("  \"pillar_2_single_bond_odometer\": {\n");
    out.push_str(&format!("    \"two_bank_offsets_tested\": {},\n", p2.two_bank_offsets_tested));
    out.push_str(&format!("    \"two_bank_bijections_passed\": {},\n", p2.two_bank_bijections_passed));
    out.push_str(&format!("    \"three_bank_offsets_tested\": {},\n", p2.three_bank_offsets_tested));
    out.push_str(&format!("    \"three_bank_bijections_passed\": {},\n", p2.three_bank_bijections_passed));
    out.push_str(&format!("    \"three_bank_pairwise_marginals_exact\": {},\n", p2.three_bank_pairwise_marginals_exact));
    write_bond(&mut out, "bond_l6", &p2.bond_l6, true);
    write_bond(&mut out, "bond_l8", &p2.bond_l8, false);
    out.push_str("  },\n");

    // Pillar 3
    let write_boson_vacpol = |s: &mut String, key: &str, r: &TwoLoopBosonVacPolReport, comma: bool| {
        s.push_str(&format!("    \"{}\": {{\n", key));
        s.push_str(&format!("      \"torus_l\": {},\n", r.torus_l));
        s.push_str(&format!("      \"single_frame_wf4_sym_err\": {},\n", fmt_f64(r.single_frame_wf4_sym_err)));
        s.push_str(&format!("      \"fixed_single_frame_dc_over_g4\": {},\n", fmt_f64(r.fixed_single_frame_dc_over_g4)));
        s.push_str(&format!("      \"single_site_12cycle_dc_over_g4\": {},\n", fmt_f64(r.single_site_12cycle_dc_over_g4)));
        s.push_str(&format!("      \"fixed_offset_3bank_max_dc_over_g4\": {},\n", fmt_f64(r.fixed_offset_3bank_max_dc_over_g4)));
        s.push_str(&format!("      \"odometer_3bank_1728_dc_over_g4\": {},\n", fmt_f64(r.odometer_3bank_1728_dc_over_g4)));
        s.push_str(&format!("      \"odometer_3bank_max_over_24_async_offsets\": {}\n", fmt_f64(r.odometer_3bank_max_over_24_async_offsets)));
        s.push_str(if comma { "    },\n" } else { "    }\n" });
    };
    out.push_str("  \"pillar_3_multiloop_and_bch\": {\n");
    out.push_str(&format!("    \"all_order_10basis_sym2_max_err\": {},\n", fmt_f64(p3.all_order_10basis_sym2_max_err)));
    write_boson_vacpol(&mut out, "boson_vacpol_l4", &p3.boson_vacpol_l4, true);
    if let Some(ref r6) = p3.boson_vacpol_l6 {
        write_boson_vacpol(&mut out, "boson_vacpol_l6", r6, true);
    } else {
        out.push_str("    \"boson_vacpol_l6\": null,\n");
    }
    out.push_str("    \"sunset_l4\": {\n");
    out.push_str(&format!("      \"torus_l\": {},\n", p3.sunset_l4.torus_l));
    out.push_str(&format!("      \"single_frame_wf4_sym_err\": {},\n", fmt_f64(p3.sunset_l4.single_frame_wf4_sym_err)));
    out.push_str(&format!("      \"fixed_single_frame_dc_over_g4\": {},\n", fmt_f64(p3.sunset_l4.fixed_single_frame_dc_over_g4)));
    out.push_str(&format!("      \"single_site_12cycle_dc_over_g4\": {},\n", fmt_f64(p3.sunset_l4.single_site_12cycle_dc_over_g4)));
    out.push_str(&format!("      \"fixed_offset_3bank_max_dc_over_g4\": {},\n", fmt_f64(p3.sunset_l4.fixed_offset_3bank_max_dc_over_g4)));
    out.push_str(&format!("      \"odometer_3bank_1728_dc_over_g4\": {}\n", fmt_f64(p3.sunset_l4.odometer_3bank_1728_dc_over_g4)));
    out.push_str("    },\n");
    out.push_str(&format!("    \"bch_cyclic_unitary_slope\": {},\n", fmt_f64(p3.bch_cyclic_unitary_slope)));
    out.push_str(&format!("    \"bch_palindromic_unitary_slope\": {},\n", fmt_f64(p3.bch_palindromic_unitary_slope)));
    out.push_str(&format!("    \"bch_cyclic_gen_slope\": {},\n", fmt_f64(p3.bch_cyclic_gen_slope)));
    out.push_str(&format!("    \"bch_palindromic_gen_slope\": {},\n", fmt_f64(p3.bch_palindromic_gen_slope)));
    out.push_str(&format!("    \"bch_cyclic_purity_slope\": {},\n", fmt_f64(p3.bch_cyclic_purity_slope)));
    out.push_str(&format!("    \"bch_palindromic_purity_slope\": {},\n", fmt_f64(p3.bch_palindromic_purity_slope)));
    out.push_str(&format!("    \"planck_suppression_100gev\": {},\n", fmt_f64(p3.planck_suppression_100gev)));
    out.push_str(&format!("    \"planck_suppression_100tev\": {},\n", fmt_f64(p3.planck_suppression_100tev)));
    out.push_str("    \"bch_rows\": [\n");
    for (i, r) in p3.bch_rows.iter().enumerate() {
        let comma = if i + 1 < p3.bch_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"step_a\": {}, \"cyclic_unitary_err\": {}, \"palindromic_unitary_err\": {}, \"cyclic_gen_err\": {}, \"palindromic_gen_err\": {}, \"cyclic_purity_defect\": {}, \"palindromic_purity_defect\": {}, \"pal_vs_cyc_suppression\": {}}}{}\n",
            fmt_f64(r.step_a),
            fmt_f64(r.cyclic_unitary_err),
            fmt_f64(r.palindromic_unitary_err),
            fmt_f64(r.cyclic_gen_err),
            fmt_f64(r.palindromic_gen_err),
            fmt_f64(r.cyclic_purity_defect),
            fmt_f64(r.palindromic_purity_defect),
            fmt_f64(r.pal_vs_cyc_suppression),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Pillar 4
    out.push_str("  \"pillar_4_bare_rule_origin_and_twists\": {\n");
    out.push_str(&format!("    \"wf4_group_order\": {},\n", p4.wf4_group_order));
    out.push_str(&format!("    \"wf4_proper_order\": {},\n", p4.wf4_proper_order));
    out.push_str(&format!("    \"wf4_max_antipodal_line_cycle\": {},\n", p4.wf4_max_antipodal_line_cycle));
    out.push_str(&format!("    \"wf4_count_single_12_line_cycle\": {},\n", p4.wf4_count_single_12_line_cycle));
    out.push_str(&format!("    \"wf4_count_order12_coxeter\": {},\n", p4.wf4_count_order12_coxeter));
    out.push_str(&format!("    \"wf4_count_order12_zero_rank2\": {},\n", p4.wf4_count_order12_zero_rank2));
    out.push_str(&format!("    \"wf4_count_order8_proper_zero_rank2\": {},\n", p4.wf4_count_order8_proper_zero_rank2));
    out.push_str(&format!("    \"c12_root_order\": {},\n", p4.c12_root_order));
    out.push_str(&format!("    \"c12_line_order\": {},\n", p4.c12_line_order));
    out.push_str(&format!("    \"c12_preserves_antipodes\": {},\n", p4.c12_preserves_antipodes));
    out.push_str(&format!("    \"c12_rank2_e0_frob_sq\": {},\n", fmt_f64(p4.c12_rank2_e0_frob_sq)));
    out.push_str(&format!("    \"c12_rank2_reduction_factor\": {},\n", fmt_f64(p4.c12_rank2_reduction_factor)));
    out.push_str(&format!("    \"c12_rank4_quartic_max_err\": {},\n", fmt_f64(p4.c12_rank4_quartic_max_err)));
    out.push_str(&format!("    \"b8_root_order\": {},\n", p4.b8_root_order));
    out.push_str(&format!("    \"b8_line_order\": {},\n", p4.b8_line_order));
    out.push_str(&format!("    \"b8_preserves_antipodes\": {},\n", p4.b8_preserves_antipodes));
    out.push_str(&format!("    \"b8_rank2_e0_frob_sq\": {},\n", fmt_f64(p4.b8_rank2_e0_frob_sq)));
    out.push_str(&format!("    \"bare_fixed_1loop_l8_dc_over_g2\": {},\n", fmt_f64(p4.bare_fixed_1loop_l8_dc_over_g2)));
    out.push_str(&format!("    \"b8_external_diag_1loop_l8_dc_over_g2\": {},\n", fmt_f64(p4.b8_external_diag_1loop_l8_dc_over_g2)));
    out.push_str(&format!("    \"b8_rank4_quartic_err\": {},\n", fmt_f64(p4.b8_rank4_quartic_err)));
    out.push_str(&format!("    \"b8_sum_powers_frob\": {},\n", fmt_f64(p4.b8_sum_powers_frob)));
    out.push_str(&format!("    \"c12_sum_powers_frob\": {},\n", fmt_f64(p4.c12_sum_powers_frob)));
    out.push_str(&format!("    \"b8_cyclotron_24ports_max_net_disp_8\": {},\n", fmt_f64(p4.b8_cyclotron_24ports_max_net_disp_8)));
    out.push_str(&format!("    \"b8_cyclotron_24ports_max_net_disp_96\": {},\n", fmt_f64(p4.b8_cyclotron_24ports_max_net_disp_96)));
    out.push_str(&format!("    \"b8_cyclotron_24ports_max_excursion\": {},\n", fmt_f64(p4.b8_cyclotron_24ports_max_excursion)));
    out.push_str(&format!("    \"c12_cyclotron_24ports_max_net_disp_12\": {},\n", fmt_f64(p4.c12_cyclotron_24ports_max_net_disp_12)));
    out.push_str(&format!("    \"c12_cyclotron_24ports_max_net_disp_96\": {},\n", fmt_f64(p4.c12_cyclotron_24ports_max_net_disp_96)));
    out.push_str(&format!("    \"c12_cyclotron_24ports_max_excursion\": {},\n", fmt_f64(p4.c12_cyclotron_24ports_max_excursion)));
    out.push_str(&format!("    \"internal_register_ballistic_disp_96\": {},\n", fmt_f64(p4.internal_register_ballistic_disp_96)));
    out.push_str(&format!("    \"b8_offdiag_t01_frob_sq\": {},\n", fmt_f64(p4.b8_offdiag_t01_frob_sq)));
    out.push_str(&format!("    \"b8_offdiag_t01_spread\": {},\n", fmt_f64(p4.b8_offdiag_t01_spread)));
    out.push_str(&format!("    \"a4_offdiag_t01_frob_sq\": {},\n", fmt_f64(p4.a4_offdiag_t01_frob_sq)));
    out.push_str(&format!("    \"a4_offdiag_t01_spread\": {},\n", fmt_f64(p4.a4_offdiag_t01_spread)));
    out.push_str(&format!("    \"zero_bit_multidock_crab_resolved\": {},\n", p4.zero_bit_multidock_crab_resolved));
    out.push_str(&format!("    \"v1_bare_period1_fixed_12beats\": {},\n", p4.v1_bare_period1_fixed_12beats));
    out.push_str(&format!("    \"v1_b8_fixed_12beats\": {},\n", p4.v1_b8_fixed_12beats));
    out.push_str(&format!("    \"v1_c12_fixed_12beats\": {},\n", p4.v1_c12_fixed_12beats));
    out.push_str(&format!("    \"extra_hilbert_bits\": {},\n", p4.extra_hilbert_bits));
    out.push_str(&format!("    \"dock_b8_1vibe_unitary_reversible_q_ok\": {},\n", p4.dock_b8_1vibe_unitary_reversible_q_ok));
    out.push_str(&format!("    \"dock_b8_2vibe_unitary_reversible_q_ok\": {},\n", p4.dock_b8_2vibe_unitary_reversible_q_ok));
    out.push_str(&format!("    \"dock_c12_1vibe_unitary_reversible_q_ok\": {},\n", p4.dock_c12_1vibe_unitary_reversible_q_ok));
    out.push_str(&format!("    \"dock_c12_2vibe_unitary_reversible_q_ok\": {}\n", p4.dock_c12_2vibe_unitary_reversible_q_ok));
    out.push_str("  }\n");
    out.push_str("}\n");

    let out_p = Path::new(&cli.out_path);
    if let Some(parent) = out_p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    fs::write(out_p, out).expect("write JSON output");

    println!(
        "covariant-multiloop-lorentz-rust [{}] completed in {:.1} ms -> {}",
        cli.mode.as_str(),
        wall_ms,
        cli.out_path
    );
    println!(
        "  P1: A4_144_Dirac={:.2e}, [W_g,H_reg]={:.2e}, [W_g,U_reg]={:.2e}, iso={:.2e}, C12_true_quad={:.6}",
        p1.a4_dirac_spinor_conj_144_err,
        p1.a4_reg_h_commutator_err,
        p1.a4_reg_u_commutator_err,
        p1.a4_max_isospectral_trace_err,
        p1.c12_cyclic_true_orbit_quad_frob_sq
    );
    println!(
        "  P2: 2-bank {}/{}, 3-bank {}/{}, L8 fixed-Delta={:.3e} -> odo={:.3e}",
        p2.two_bank_bijections_passed,
        p2.two_bank_offsets_tested,
        p2.three_bank_bijections_passed,
        p2.three_bank_offsets_tested,
        p2.bond_l8.fixed_delta_max_dc_over_g2,
        p2.bond_l8.odometer_max_dc_over_g2_all_1728_offsets
    );
    println!(
        "  P3: Sym2 err={:.2e}, vacpol-L4 fix={:.3e} -> odo={:.3e}, sun-L4 fix={:.3e} -> odo={:.3e}, BCH slopes cyc={:.2} pal={:.2}",
        p3.all_order_10basis_sym2_max_err,
        p3.boson_vacpol_l4.fixed_single_frame_dc_over_g4,
        p3.boson_vacpol_l4.odometer_3bank_1728_dc_over_g4,
        p3.sunset_l4.fixed_single_frame_dc_over_g4,
        p3.sunset_l4.odometer_3bank_1728_dc_over_g4,
        p3.bch_cyclic_unitary_slope,
        p3.bch_palindromic_unitary_slope
    );
    println!(
        "  P4: |W(F4)|={}, B8_cyc96={:.2e}, C12_cyc96={:.2e}, reg96={:.2}, B8_T01={:.6}, A4_T01={:.2e}, L8_fix={:.3e}",
        p4.wf4_group_order,
        p4.b8_cyclotron_24ports_max_net_disp_96,
        p4.c12_cyclotron_24ports_max_net_disp_96,
        p4.internal_register_ballistic_disp_96,
        p4.b8_offdiag_t01_frob_sq,
        p4.a4_offdiag_t01_frob_sq,
        p4.bare_fixed_1loop_l8_dc_over_g2
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_p1_a4_regular_rep_dirac_conjugacy_and_ward_identity() {
        let bz = D4BzGroup::new(4);
        let caches = precompute_frame_bz_caches(&bz, 0.45, 0.35);
        let c_frames: [Mat4R; 12] =
            std::array::from_fn(|f| eval_mixed_frame_pair_tensor(&caches, f, f));
        let p1 = run_pillar_1(&c_frames, 0.45, 4.0 * PI * ALPHA_QED);
        assert!(p1.a4_group_mul_max_err < 1e-14);
        assert!(p1.a4_is_nonabelian);
        assert_eq!(p1.a4_max_element_order, 3);
        assert!(p1.a4_spinor_max_unitarity_err < 1e-14);
        assert!(p1.a4_dirac_clifford_intertwiner_err < 1e-14);
        assert!(p1.a4_hamiltonian_max_hermiticity_err < 1e-14);
        assert!(p1.a4_distinct_hamiltonians_min_sep > 0.1);
        assert!(p1.a4_dirac_spinor_conj_144_err < 1e-14);
        assert!(p1.a4_reg_w_max_unitarity_err < 1e-14);
        assert!(p1.a4_u_reg_unitarity_err < 1e-14);
        assert!(p1.a4_reg_h_commutator_err < 1e-14);
        assert!(p1.a4_reg_u_commutator_err < 1e-14);
        assert!(p1.a4_max_isospectral_trace_err < 1e-13);
        assert!(p1.a4_c_frame_conjugacy_err < 1e-13);
        assert!(p1.c12_cyclic_order12_err < 1e-13);
        assert!(p1.c12_cyclic_s12_u48_commutator_err < 1e-13);
        assert!((p1.c12_cyclic_true_orbit_quad_frob_sq - 1.0 / 12.0).abs() < 1e-14);
        for row in &p1.ward_rows {
            if row.equivariant {
                assert!(row.commutator_err < 1e-13);
                assert!(row.eps_eff < 1e-14);
                assert!(row.quad_frob_sq < 1e-28);
            } else {
                assert!(row.commutator_err > 1e-5);
                let rel = (row.quad_frob_sq - row.theory_bias_floor).abs() / row.theory_bias_floor;
                assert!(rel < 1e-8);
            }
        }
    }

    #[test]
    fn test_p2_two_bank_odometer_all_1728_offsets() {
        for fx0 in 0..12 {
            for gy0 in 0..144 {
                let mut seen = [0u8; 144];
                for t in 0..144 {
                    seen[bank_a_frame(fx0, t) * 12 + bank_b_frame(gy0, t)] += 1;
                }
                assert!(seen.iter().all(|&c| c == 1));
            }
        }
    }

    #[test]
    fn test_p2_three_bank_odometer_bijection_and_marginals() {
        for &(fx0, gy0, hz0) in &[(0, 0, 0), (5, 73, 1001), (11, 143, 1727), (3, 19, 512)] {
            let mut seen = vec![0u8; 1728];
            let mut ab = [0u16; 144];
            let mut ac = [0u16; 144];
            let mut bc = [0u16; 144];
            for t in 0..1728 {
                let a = bank_a_frame(fx0, t);
                let b = bank_b_frame(gy0, t);
                let c = bank_c_frame(hz0, t);
                seen[(a * 12 + b) * 12 + c] += 1;
                ab[a * 12 + b] += 1;
                ac[a * 12 + c] += 1;
                bc[b * 12 + c] += 1;
            }
            assert!(seen.iter().all(|&v| v == 1));
            assert!(ab.iter().all(|&v| v == 12));
            assert!(ac.iter().all(|&v| v == 12));
            assert!(bc.iter().all(|&v| v == 12));
        }
    }

    #[test]
    fn test_p3_all_order_hurwitz_sym2_exact_zero() {
        let r12: [Mat4R; 12] = std::array::from_fn(|f| hurwitz_left_mat(FRAME_AXES_12[f]));
        let t_arb: Mat4R = [
            [1.7, -0.4, 0.9, -1.2],
            [-0.4, -0.8, 0.3, 0.6],
            [0.9, 0.3, 2.1, -0.5],
            [-1.2, 0.6, -0.5, 0.2],
        ];
        let mut avg = [[0.0_f64; 4]; 4];
        for r in &r12 {
            let rt = mat4r_conj(r, &t_arb);
            for i in 0..4 {
                for j in 0..4 {
                    avg[i][j] += rt[i][j] / 12.0;
                }
            }
        }
        let (sp, fs) = traceless_sym4_spread_and_frob(&avg);
        assert!(sp < 1e-14 && fs < 1e-28);
    }

    #[test]
    fn test_p3_two_loop_boson_vacpol_and_sunset_l4() {
        let r4 = eval_two_loop_boson_vacpol(4, 0.45, 0.35);
        assert!(r4.single_frame_wf4_sym_err < 1e-13);
        assert!(r4.fixed_single_frame_dc_over_g4 > 1e-6);
        assert!(r4.single_site_12cycle_dc_over_g4 < 1e-14);
        assert!(r4.fixed_offset_3bank_max_dc_over_g4 > 1e-7);
        assert!(r4.odometer_3bank_1728_dc_over_g4 < 1e-14);

        let s4 = eval_two_loop_sunset(4, 0.45, 0.35);
        assert!(s4.single_frame_wf4_sym_err < 1e-13);
        assert!(s4.fixed_single_frame_dc_over_g4 > 1e-6);
        assert!(s4.single_site_12cycle_dc_over_g4 < 1e-14);
        assert!(s4.fixed_offset_3bank_max_dc_over_g4 > 1e-7);
        assert!(s4.odometer_3bank_1728_dc_over_g4 < 1e-14);
    }

    #[test]
    fn test_p4_wf4_census_obstructions_and_0d_dock_twists() {
        let bz = D4BzGroup::new(4);
        let caches = precompute_frame_bz_caches(&bz, 0.45, 0.35);
        let c0 = eval_mixed_frame_pair_tensor(&caches, 0, 0);
        let p4 = run_pillar_4(&c0);
        assert_eq!(p4.wf4_group_order, 1152);
        assert_eq!(p4.wf4_proper_order, 576);
        assert_eq!(p4.wf4_max_antipodal_line_cycle, 6);
        assert_eq!(p4.wf4_count_single_12_line_cycle, 0);
        assert_eq!(p4.wf4_count_order12_coxeter, 96);
        assert_eq!(p4.wf4_count_order12_zero_rank2, 0);
        assert_eq!(p4.wf4_count_order8_proper_zero_rank2, 144);
        assert_eq!(p4.c12_root_order, 12);
        assert_eq!(p4.c12_line_order, 6);
        assert!(p4.c12_rank4_quartic_max_err < 1e-14);
        assert!((p4.c12_rank2_e0_frob_sq - 1.0 / 12.0).abs() < 1e-14);
        assert_eq!(p4.b8_root_order, 8);
        assert_eq!(p4.b8_line_order, 4);
        assert!(p4.b8_rank2_e0_frob_sq < 1e-28);
        assert!(p4.bare_fixed_1loop_l8_dc_over_g2 > 1e-3);
        assert!(p4.b8_external_diag_1loop_l8_dc_over_g2 < 1e-14);
        assert!(p4.b8_sum_powers_frob < 1e-14);
        assert!(p4.c12_sum_powers_frob < 1e-14);
        assert!(p4.b8_cyclotron_24ports_max_net_disp_8 < 1e-14);
        assert!(p4.b8_cyclotron_24ports_max_net_disp_96 < 1e-14);
        assert!(p4.b8_cyclotron_24ports_max_excursion > 1.0);
        assert!(p4.c12_cyclotron_24ports_max_net_disp_12 < 1e-14);
        assert!(p4.c12_cyclotron_24ports_max_net_disp_96 < 1e-14);
        assert!(p4.c12_cyclotron_24ports_max_excursion > 1.0);
        assert!((p4.internal_register_ballistic_disp_96 - 96.0 * 2.0_f64.sqrt()).abs() < 1e-10);
        assert!((p4.b8_offdiag_t01_frob_sq - 0.5).abs() < 1e-14);
        assert!((p4.b8_offdiag_t01_spread - 2.0_f64.sqrt() / 2.0).abs() < 1e-14);
        assert!(p4.a4_offdiag_t01_frob_sq < 1e-28);
        assert!(p4.a4_offdiag_t01_spread < 1e-14);
        assert!(!p4.zero_bit_multidock_crab_resolved);
        assert!(p4.v1_bare_period1_fixed_12beats);
        assert!(p4.v1_b8_fixed_12beats);
        assert!(p4.v1_c12_fixed_12beats);
        assert!(p4.dock_b8_1vibe_unitary_reversible_q_ok);
        assert!(p4.dock_b8_2vibe_unitary_reversible_q_ok);
        assert!(p4.dock_c12_1vibe_unitary_reversible_q_ok);
        assert!(p4.dock_c12_2vibe_unitary_reversible_q_ok);
    }
}
