use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Phase 10 Track 10G (WP-10, Keys 7-8, Atoms/H_2):
//   Part 1: Loophole-Free Open-Line Bell Routing on {3,4,3,4} (B-08)
//           - Explicit contrast between bare homogeneous U open-line Bell (eta = 6.25% << 66.7%
//             Eberhard, S_uncond < 2, detection loophole open) and a Tier-B engineered local
//             port-scattering waveguide defect U_guide(theta_leak) along actual {3,4,3,4} Coxeter
//             geodesic ray_docks (evaluated at BOTH ideal epsilon_hop = 0 giving eta = 1,
//             S_uncond = 2 sqrt(2) AND realistic leaky epsilon_hop = 0.015 giving genuine lateral
//             bulk leakage onto {3,4,3,4} docks with eta < 1 still strictly above Garg-Mermin &
//             Eberhard thresholds, exact su(9) no-signaling < 1e-14, and 5-parameter Eberhard
//             optimization).
//   Part 2: Dressed Interacting Vacuum |Omega> Area-Law Entanglement & Many-Body Einselection /
//           Quantum Darwinism on {3,4,3,4} (B-06, B-17)
//           - Bare product vacuum |V_1> (S = 0) vs exact Lanczos interacting ground state |Omega>
//             on induced {3,4,3,4} B_1/B_2 clusters (spin-1/2 N = 8..12 smoke / 10..16 full &
//             qutrit d = 3 cluster, residual < 1e-12, linear S(A) ~ |dA| area law & fixed-boundary
//             volume independence) plus unitary Quantum Darwinism coupled via actual {3,4,3,4}
//             induced cluster adjacency (J_env = 0.05 vs J_env = 0 control, RK4 drift < 1e-12),
//             direct psi partial-trace qutrit Darwinism, and Haar-scrambled negative control.
//   Part 3: Ab Initio 18-Point Isotropic 3D Z^3 + FCC Symanzik Stencil & Atomic / H_2 Chemistry
//           (NIST CODATA 2022)
//           - 18-point isotropic 3D Z^3 + FCC Symanzik O(a^4) Laplacian (16x vs 4x cubic Z^3)
//             alongside 1D log-radial O(h^4) Symanzik Hydrogen 1s/2s/2p + Dirac 2p fine structure.
//           - Helium 2-electron interacting ground state: 1D log-radial HF, 1D log-radial O(h^4)
//             Symanzik partial-wave Full CI (l_max = 0..4), and explicit-r_{12} Hylleraas check.
//           - Hydrogen molecule H_2: ab initio prolate-spheroidal James-Coolidge + Heitler-London
//             singlet (^1 Sigma_g^+) bonding curve (R_eq, D_e, nuclear ZPE, D_0) vs strictly
//             repulsive triplet (^3 Sigma_u^+) antibonding negative control.
//
// Pure Rust standard library + std::thread (zero external crates).
// CLI: --mode smoke|full --out <path>
// =================================================================================================

// NIST CODATA 2022 / SI 2019 Fundamental Constants (synced to code/data/physical-constants.ts)
const ALPHA_EM_INV: f64 = 137.035_999_177;
const ALPHA_EM: f64 = 1.0 / ALPHA_EM_INV;
const M_E_MEV: f64 = 0.510_998_950_69;
const M_E_EV: f64 = M_E_MEV * 1.0e6;
const M_P_MEV: f64 = 938.272_089_43;
const RY_EV: f64 = 13.605_693_122_994;
const HARTREE_EV: f64 = 2.0 * RY_EV;
const A0_ANGSTROM: f64 = 0.529_177_210_544;
const H_EV_S: f64 = 6.626_070_15e-34 / 1.602_176_634e-19;
const A_E_CODATA: f64 = 1.159_652_180_46e-3;

// NIST Reference Atomic/Molecular Benchmarks (non-relativistic / empirical)
const NIST_HE_EXACT_HA: f64 = -2.903_724_377_034;
const NIST_HE_HF_HA: f64 = -2.861_679_995_612;
const NIST_H2_REQ_A0: f64 = 1.401_1;
const NIST_H2_DE_EV: f64 = 4.747_6;
const NIST_H2_D0_EV: f64 = 4.478_1;
const NIST_H_2P_FS_GHZ: f64 = 10.969_04;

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

struct Config {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires an argument (smoke|full)");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected 'smoke' or 'full'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path>"
                );
                process::exit(2);
            }
        }
        i += 1;
    }

    let mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(2);
        }
    };

    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    Config {
        mode,
        out_path,
        threads,
    }
}

// =================================================================================================
// DETERMINISTIC SPLITMIX64 PRNG, COMPLEX MATH, LINEAR ALGEBRA & JSON SERIALIZATION
// =================================================================================================

#[derive(Clone, Copy)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    fn next_normal(&mut self) -> f64 {
        let u1 = self.next_f64().max(1e-15);
        let u2 = self.next_f64();
        (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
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
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    if !v.is_finite() {
        panic!("non-finite float encountered during JSON serialization");
    }
    let s = if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{v:.12}")
    } else {
        format!("{v:.12e}")
    };
    if s.starts_with(concat!("-", "0.000000")) || s == "-0.0" {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_f64_vec(vals: &[f64]) -> String {
    let mut out = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            out.push_str(", ");
        }
        out.push_str(&fmt_f64(v));
    }
    out.push(']');
    out
}

fn fmt_usize_vec(vals: &[usize]) -> String {
    let mut out = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            out.push_str(", ");
        }
        out.push_str(&v.to_string());
    }
    out.push(']');
    out
}

/// Real symmetric Jacobi eigensolver returning (sorted ascending eigenvalues, eigenvectors as columns).
fn jacobi_symmetric_eigen(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-15 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = c * vkp - s * vkq;
                    v[k * n + q] = s * vkp + c * vkq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0; n * n];
    for (col, &idx) in order.iter().enumerate() {
        evals.push(a[idx * n + idx]);
        for row in 0..n {
            evecs[row * n + col] = v[row * n + idx];
        }
    }
    (evals, evecs)
}

/// Real symmetric eigenvalues only (fast path using Householder tridiagonalization + implicit QL).
fn symmetric_eigenvalues_only(n: usize, mat: &[f64]) -> Vec<f64> {
    if n == 0 {
        return Vec::new();
    }
    if n == 1 {
        return vec![mat[0]];
    }
    let mut a = mat.to_vec();
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];

    // Householder reduction to tridiagonal form
    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0;
        let mut scale = 0.0;
        if l > 0 {
            for k in 0..=l {
                scale += a[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = a[i * n + l];
            } else {
                for k in 0..=l {
                    a[i * n + k] /= scale;
                    h += a[i * n + k] * a[i * n + k];
                }
                let f = a[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                a[i * n + l] = f - g;
                let mut f_acc = 0.0;
                for j in 0..=l {
                    let mut g_acc = 0.0;
                    for k in 0..=j {
                        g_acc += a[j * n + k] * a[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g_acc += a[k * n + j] * a[i * n + k];
                    }
                    e[j] = g_acc / h;
                    f_acc += e[j] * a[i * n + j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = a[i * n + j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        a[j * n + k] -= f_j * e[k] + g_j * a[i * n + k];
                    }
                }
            }
        } else {
            e[i] = a[i * n + l];
        }
        d[i] = h;
    }
    for i in 0..n {
        d[i] = a[i * n + i];
    }
    tridiag_ql_eigenvalues(&mut d, &mut e);
    d.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    d
}

/// Implicit QL algorithm on symmetric tridiagonal matrix with diagonal `d[0..n]` and subdiagonal `e[1..n]`.
fn tridiag_ql_eigenvalues(d: &mut [f64], e: &mut [f64]) {
    let n = d.len();
    if n <= 1 {
        return;
    }
    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter <= 100, "tridiag_ql_eigenvalues did not converge");
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p = 0.0;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                let r_i = f.hypot(g);
                e[i + 1] = r_i;
                if r_i == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r_i;
                c = g / r_i;
                g = d[i + 1] - p;
                let r2 = (d[i] - g) * s + 2.0 * c * b;
                p = s * r2;
                d[i + 1] = g + p;
                g = c * r2 - b;
            }
            if e[m] == 0.0 && m > l {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

/// Hermitian matrix eigenvalues via 2n x 2n real symmetric block embedding [[Re, -Im], [Im, Re]].
fn hermitian_eigenvalues(n: usize, mat: &[C64]) -> Vec<f64> {
    if n == 0 {
        return Vec::new();
    }
    if n == 1 {
        return vec![mat[0].re];
    }
    let m = 2 * n;
    let mut real_mat = vec![0.0; m * m];
    for i in 0..n {
        for j in 0..n {
            let z = mat[i * n + j];
            real_mat[i * m + j] = z.re;
            real_mat[i * m + (n + j)] = -z.im;
            real_mat[(n + i) * m + j] = z.im;
            real_mat[(n + i) * m + (n + j)] = z.re;
        }
    }
    let mut eigs = symmetric_eigenvalues_only(m, &real_mat);
    eigs.sort_by(|x, y| y.partial_cmp(x).unwrap_or(std::cmp::Ordering::Equal));
    let mut out = Vec::with_capacity(n);
    for i in (0..m).step_by(2) {
        out.push(0.5 * (eigs[i] + eigs[i + 1]));
    }
    out
}

/// Von Neumann entropy (nats) from eigenvalue spectrum of a density matrix.
fn von_neumann_entropy_nats(eigs: &[f64]) -> f64 {
    let mut s = 0.0;
    for &lam in eigs {
        if lam > 1e-15 {
            s -= lam * lam.ln();
        }
    }
    s.max(0.0)
}

/// Generalized real-symmetric eigenproblem H c = E S c (returns lowest eigenvalue).
/// Uses canonical orthogonalization via S's eigenpairs with stability cutoff `tol`.
fn generalized_symmetric_min_eigen(n: usize, h_mat: &[f64], s_mat: &[f64], tol: f64) -> f64 {
    let (s_evals, s_evecs) = jacobi_symmetric_eigen(n, s_mat);
    let mut kept = Vec::new();
    for (idx, &lam) in s_evals.iter().enumerate() {
        if lam > tol {
            kept.push((idx, 1.0 / lam.sqrt()));
        }
    }
    assert!(!kept.is_empty(), "overlap matrix S has no eigenvalues above tolerance");
    let m = kept.len();
    // X = U_kept * diag(lam^{-1/2}), shape n x m
    let mut x = vec![0.0; n * m];
    for (col, &(idx, inv_s)) in kept.iter().enumerate() {
        for row in 0..n {
            x[row * m + col] = s_evecs[row * n + idx] * inv_s;
        }
    }
    // tmp = H * X (n x m)
    let mut tmp = vec![0.0; n * m];
    for i in 0..n {
        for j in 0..m {
            let mut acc = 0.0;
            for k in 0..n {
                acc += h_mat[i * n + k] * x[k * m + j];
            }
            tmp[i * m + j] = acc;
        }
    }
    // H_eff = X^T * tmp (m x m)
    let mut h_eff = vec![0.0; m * m];
    for i in 0..m {
        for j in i..m {
            let mut acc = 0.0;
            for k in 0..n {
                acc += x[k * m + i] * tmp[k * m + j];
            }
            h_eff[i * m + j] = acc;
            h_eff[j * m + i] = acc;
        }
    }
    let eigs = symmetric_eigenvalues_only(m, &h_eff);
    eigs[0]
}

/// Gauss-Legendre nodes and weights on [-1, 1].
fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut pp = 0.0;
        for _ in 0..40 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2 * j - 1) as f64 * z * p2 - (j - 1) as f64 * p3) / (j as f64);
            }
            pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        x[i] = -z;
        x[n - 1 - i] = z;
        let wt = 2.0 / ((1.0 - z * z) * pp * pp);
        w[i] = wt;
        w[n - 1 - i] = wt;
    }
    (x, w)
}

// =================================================================================================
// EXACT O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER ENGINE (SHARED BY PARTS 1 & 2)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2(i128, i128);

impl Q2 {
    const ZERO: Q2 = Q2(0, 0);
    #[inline]
    fn add(self, o: Q2) -> Q2 {
        Q2(self.0 + o.0, self.1 + o.1)
    }
    #[inline]
    fn sub(self, o: Q2) -> Q2 {
        Q2(self.0 - o.0, self.1 - o.1)
    }
    #[inline]
    fn mul(self, o: Q2) -> Q2 {
        Q2(self.0 * o.0 + 2 * self.1 * o.1, self.0 * o.1 + self.1 * o.0)
    }
    #[inline]
    fn to_f64(self) -> f64 {
        self.0 as f64 + (self.1 as f64) * SQRT_2
    }
}

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn eye5_q2() -> Mat5Q2 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2(1, 0);
    }
    m
}

fn mat_vec_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for r in 0..5 {
        let mut s = Q2::ZERO;
        for k in 0..5 {
            s = s.add(m[r][k].mul(v[k]));
        }
        out[r] = s;
    }
    out
}

fn mat_mul_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for r in 0..5 {
        for c in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[r][k].mul(b[k][c]));
            }
            out[r][c] = s;
        }
    }
    out
}

fn twice_gram_q2() -> Mat5Q2 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2(2, 0);
            } else if i.abs_diff(j) == 1 {
                g[i][j] = if i.min(j) % 2 == 0 {
                    Q2(-1, 0)
                } else {
                    Q2(0, -1)
                };
            }
        }
    }
    g
}

fn twice_form_q2(g: &Mat5Q2, u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let gv = mat_vec_q2(g, v);
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(gv[i]));
    }
    s
}

fn reflect5_q2(g: &Mat5Q2, normal: &Vec5Q2) -> Mat5Q2 {
    let dual = mat_vec_q2(g, normal);
    let eye = eye5_q2();
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = eye[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

struct Coxeter3434 {
    roots: Vec<[i64; 4]>,
    opp_slot: Vec<usize>,
    transports: Vec<Mat5Q2>,
    gram: Mat5Q2,
    base_center: Vec5Q2,
    frames: Vec<Mat5Q2>,
    centers: Vec<Vec5Q2>,
    center_to_id: HashMap<Vec5Q2, usize>,
    neighbors: Vec<[Option<usize>; 24]>,
}

impl Coxeter3434 {
    fn new() -> Self {
        let mut roots = Vec::with_capacity(24);
        for i in 0..4 {
            for j in (i + 1)..4 {
                for &si in &[1i64, -1i64] {
                    for &sj in &[1i64, -1i64] {
                        let mut r = [0i64; 4];
                        r[i] = si;
                        r[j] = sj;
                        roots.push(r);
                    }
                }
            }
        }
        let opp_slot: Vec<usize> = (0..24)
            .map(|s| {
                let r = roots[s];
                (0..24)
                    .find(|&o| roots[o] == [-r[0], -r[1], -r[2], -r[3]])
                    .expect("opposite root")
            })
            .collect();

        let gram = twice_gram_q2();
        let eye = eye5_q2();
        let base_center: Vec5Q2 = [Q2(2, 0), Q2(4, 0), Q2(0, 3), Q2(0, 2), Q2(1, 0)];
        let mut central_inv = [[Q2::ZERO; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let c0 = (if j == 4 { 2 * base_center[i].0 } else { 0 })
                    - (if i == j { 1 } else { 0 });
                let c1 = if j == 4 { 2 * base_center[i].1 } else { 0 };
                central_inv[i][j] = Q2(c0, c1);
            }
        }

        let stab: Vec<Mat5Q2> = (0..4).map(|idx| reflect5_q2(&gram, &eye[idx])).collect();
        let mut facet_normals: Vec<Vec5Q2> = vec![eye[4]];
        let mut seen = HashMap::new();
        seen.insert(eye[4], 0usize);
        let mut head = 0usize;
        while head < facet_normals.len() {
            let cur = facet_normals[head];
            head += 1;
            for g in &stab {
                let next = mat_vec_q2(g, &cur);
                if !seen.contains_key(&next) {
                    let id = facet_normals.len();
                    seen.insert(next, id);
                    facet_normals.push(next);
                }
            }
        }
        assert_eq!(facet_normals.len(), 24, "24-cell must have 24 facets");

        let facet_dot = |a: usize, b: usize| -> i64 {
            let tf = twice_form_q2(&gram, &facet_normals[a], &facet_normals[b]);
            assert_eq!(tf.1, 0);
            ((tf.0 + 2) / 2) as i64
        };
        let mut ortho = Vec::new();
        for f in 0..24 {
            if ortho.len() == 4 {
                break;
            }
            if ortho.iter().all(|&o| facet_dot(f, o) == 0) {
                ortho.push(f);
            }
        }
        assert_eq!(ortho.len(), 4);

        let facet_roots: Vec<[i64; 4]> = (0..24)
            .map(|f| {
                let c0 = facet_dot(f, ortho[0]);
                let c1 = facet_dot(f, ortho[1]);
                let c2 = facet_dot(f, ortho[2]);
                let c3 = facet_dot(f, ortho[3]);
                [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2]
            })
            .collect();

        let transports: Vec<Mat5Q2> = roots
            .iter()
            .map(|r| {
                let fi = facet_roots
                    .iter()
                    .position(|fr| fr == r)
                    .expect("facet root match");
                mat_mul_q2(&reflect5_q2(&gram, &facet_normals[fi]), &central_inv)
            })
            .collect();

        let mut center_to_id = HashMap::new();
        center_to_id.insert(base_center, 0usize);

        Self {
            roots,
            opp_slot,
            transports,
            gram,
            base_center,
            frames: vec![eye],
            centers: vec![base_center],
            center_to_id,
            neighbors: vec![[None; 24]],
        }
    }

    fn step_dock(&mut self, dock: usize, slot: usize) -> usize {
        if let Some(id) = self.neighbors[dock][slot] {
            return id;
        }
        let next_frame = mat_mul_q2(&self.frames[dock], &self.transports[slot]);
        let next_center = mat_vec_q2(&next_frame, &self.base_center);
        let next_id = if let Some(&existing) = self.center_to_id.get(&next_center) {
            existing
        } else {
            let id = self.frames.len();
            self.center_to_id.insert(next_center, id);
            self.frames.push(next_frame);
            self.centers.push(next_center);
            self.neighbors.push([None; 24]);
            id
        };
        let opp = self.opp_slot[slot];
        self.neighbors[dock][slot] = Some(next_id);
        self.neighbors[next_id][opp] = Some(dock);
        next_id
    }

    fn lorentz_neg_twice_form(&self, a: usize, b: usize) -> f64 {
        -twice_form_q2(&self.gram, &self.centers[a], &self.centers[b]).to_f64()
    }

    fn dot4(&self, s1: usize, s2: usize) -> i64 {
        let a = self.roots[s1];
        let b = self.roots[s2];
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    }
}

// =================================================================================================
// PART 1: LOOPHOLE-FREE OPEN-LINE BELL ROUTING ON {3,4,3,4} (B-08)
// =================================================================================================

struct EtaCurvePoint {
    eta: f64,
    s_gm_uncond: f64,
    s_eberhard_uncond: f64,
    eberhard_r_opt: f64,
}

struct Part1Result {
    tier_disclosure: String,
    open_ray_docks: usize,
    ray_lorentz_end_to_end: f64,
    bare_t1_p_wing: f64,
    bare_t1_s_uncond: f64,
    bare_t3_p_wing: f64,
    bare_t3_eta: f64,
    bare_t3_s_cond: f64,
    bare_t3_s_uncond_max: f64,
    bare_t4_p_wing: f64,
    bare_t4_eta: f64,
    bare_t4_s_cond: f64,
    bare_t4_s_uncond_max: f64,
    routed_half_span_l: usize,
    routed_alice_bob_hops: usize,
    routed_lorentz_sep: f64,
    routed_max_hop_per_tick: usize,
    routed_ray_docks_visited: usize,
    routed_max_step_unitarity_err: f64,
    routed_max_norm_drift: f64,
    routed_eta: f64,
    routed_p_coinc: f64,
    routed_p_miss: f64,
    routed_s_uncond: f64,
    routed_s_err_vs_tsirelson: f64,
    leaky_epsilon_hop: f64,
    leaky_off_ray_docks_visited: usize,
    leaky_max_step_unitarity_err: f64,
    leaky_max_norm_drift: f64,
    leaky_eta: f64,
    leaky_p_coinc: f64,
    leaky_p_bulk_loss: f64,
    leaky_s_uncond: f64,
    leaky_s_gm_analytic_err: f64,
    leaky_no_signaling_max_err: f64,
    no_signaling_trials: usize,
    no_signaling_max_err_a: f64,
    no_signaling_max_err_b: f64,
    eta_gm_threshold: f64,
    eta_eberhard_threshold: f64,
    eta_curve: Vec<EtaCurvePoint>,
}

/// Exact 2-particle bare-U evolution along an open 1D antipodal geodesic line (matching
/// test/verify/open-line-bell-zeno-born-counting.ts QF-1.3 for origin product collision).
/// State keys are (x_0, s_0, x_1, s_1) where particle 0 has role 0 and particle 1 has role 1,
/// both with tone +1, slot s in {0 (right/+), 1 (left/-)}.
fn run_bare_u_open_line_baseline() -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
    // Exact cyclotomic constants of bare U:
    // zeta_6 = exp(i pi / 3) = 1/2 + i sqrt(3)/2
    // omega  = exp(i 2 pi / 3) = -1/2 + i sqrt(3)/2
    // Half-coin D on lone slot: diag = (2 + omega)/2 = (3/4 + i sqrt(3)/4), off = (-omega)/2 = (1/4 - i sqrt(3)/4)
    // Full-line (occupied both slots) D phase: zeta_6
    // Role-meet M_meet (same tone +1, opposite roles 0,1): keep = zeta_6/2, swap = (omega - 1)/2
    let sqrt3 = 3.0f64.sqrt();
    let zeta6 = C64::new(0.5, 0.5 * sqrt3);
    let d_diag = C64::new(0.75, 0.25 * sqrt3);
    let d_off = C64::new(0.25, -0.25 * sqrt3);
    let meet_keep = zeta6.scale(0.5);
    let meet_swap = C64::new(-0.75, 0.25 * sqrt3);

    // Map key: (x0, s0, x1, s1) where particle 0 has role 0, particle 1 has role 1
    let mut state: HashMap<(i32, u8, i32, u8), C64> = HashMap::new();
    state.insert((0, 0, 0, 1), C64::ONE);

    let add_amp = |map: &mut HashMap<(i32, u8, i32, u8), C64>, k: (i32, u8, i32, u8), v: C64| {
        let entry = map.entry(k).or_insert(C64::ZERO);
        *entry = entry.add(v);
    };

    let apply_half_coin = |st: &HashMap<(i32, u8, i32, u8), C64>| -> HashMap<(i32, u8, i32, u8), C64> {
        let mut out = HashMap::new();
        for (&(x0, s0, x1, s1), &amp) in st {
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            if x0 == x1 && s0 != s1 {
                // Both antipodal slots occupied at same dock: deterministic phase zeta_6
                add_amp(&mut out, (x0, s0, x1, s1), amp.mul(zeta6));
            } else {
                // Each particle is lone on its line (or same dock? Pauli/exclusion forbids same slot)
                // Branch particle 0, then particle 1
                let b0 = [((x0, s0), amp.mul(d_diag)), ((x0, 1 - s0), amp.mul(d_off))];
                for ((nx0, ns0), a0) in b0 {
                    add_amp(&mut out, (nx0, ns0, x1, s1), a0.mul(d_diag));
                    add_amp(&mut out, (nx0, ns0, x1, 1 - s1), a0.mul(d_off));
                }
            }
        }
        out
    };

    let apply_role_meet = |st: &HashMap<(i32, u8, i32, u8), C64>| -> HashMap<(i32, u8, i32, u8), C64> {
        let mut out = HashMap::new();
        for (&(x0, s0, x1, s1), &amp) in st {
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            if x0 == x1 && s0 != s1 {
                add_amp(&mut out, (x0, s0, x1, s1), amp.mul(meet_keep));
                add_amp(&mut out, (x1, s1, x0, s0), amp.mul(meet_swap));
            } else {
                add_amp(&mut out, (x0, s0, x1, s1), amp);
            }
        }
        out
    };

    let apply_stream = |st: &HashMap<(i32, u8, i32, u8), C64>| -> HashMap<(i32, u8, i32, u8), C64> {
        let mut out = HashMap::new();
        for (&(x0, s0, x1, s1), &amp) in st {
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            let nx0 = if s0 == 0 { x0 + 1 } else { x0 - 1 };
            let nx1 = if s1 == 0 { x1 + 1 } else { x1 - 1 };
            add_amp(&mut out, (nx0, s0, nx1, s1), amp);
        }
        out
    };

    let analyze = |st: &HashMap<(i32, u8, i32, u8), C64>, min_abs: i32| -> (f64, f64, f64, f64) {
        // Compute p_wing (1 in right wing x >= min_abs, 1 in left wing x <= -min_abs),
        // single-wing efficiency eta, heralded Horodecki S_cond, and unconditioned S_uncond_max
        let mut p11 = 0.0;
        let mut p10 = 0.0;
        let mut p01 = 0.0;
        let mut p_other = 0.0;
        // Group heralded 2-qubit role state by spatial pair (xA, sA, xB, sB):
        // basis |rA, rB>: index 1 = |01> (p0 in A, p1 in B), index 2 = |10> (p1 in A, p0 in B)
        let mut groups: HashMap<(i32, u8, i32, u8), [C64; 2]> = HashMap::new();
        let mut norm_sq = 0.0;
        for (&(x0, s0, x1, s1), &amp) in st {
            let w2 = amp.norm_sq();
            norm_sq += w2;
            let r0 = x0 >= min_abs;
            let l0 = x0 <= -min_abs;
            let r1 = x1 >= min_abs;
            let l1 = x1 <= -min_abs;
            let in_a = (r0 as u8) + (r1 as u8);
            let in_b = (l0 as u8) + (l1 as u8);
            if in_a == 1 && in_b == 1 {
                p11 += w2;
                if r0 {
                    let e = groups.entry((x0, s0, x1, s1)).or_insert([C64::ZERO; 2]);
                    e[0] = e[0].add(amp);
                } else {
                    let e = groups.entry((x1, s1, x0, s0)).or_insert([C64::ZERO; 2]);
                    e[1] = e[1].add(amp);
                }
            } else if in_a == 1 && in_b == 0 {
                p10 += w2;
            } else if in_a == 0 && in_b == 1 {
                p01 += w2;
            } else {
                p_other += w2;
            }
        }
        assert!((norm_sq - 1.0).abs() < 1e-12, "bare-U norm drift: {norm_sq}");
        let eta = p11 + 0.5 * (p10 + p01);
        // 2x2 subspace {|01>, |10>} density matrix rho_sub = (1/p11) sum_space |v><v|
        let mut rho00 = 0.0;
        let mut rho11 = 0.0;
        let mut rho01 = C64::ZERO;
        for v in groups.values() {
            rho00 += v[0].norm_sq() / p11;
            rho11 += v[1].norm_sq() / p11;
            rho01 = rho01.add(v[0].mul(v[1].conj()).scale(1.0 / p11));
        }
        // For state supported on {|01>, |10>}: T_zz = -1, T_xx = 2 Re(rho01), T_yy = 2 Re(rho01),
        // singular values of T are {1, 2|rho01|, 2|rho01|}, so Horodecki S_cond = 2 sqrt(1 + 4 |rho01|^2)
        let c_conc = 2.0 * rho01.norm_sq().sqrt();
        let s_cond = 2.0 * (1.0 + c_conc * c_conc).sqrt();
        // Exact unconditioned upper bound (for symmetric role-balanced state where single-wing Bloch
        // vectors vanish on Z or have magnitude <= |p10_0 - p10_1|, bounded tightly by exact formula
        // p11 * s_cond + 2 * (p10_bloch + p01_bloch + p_other); here compute exact single-wing Bloch Z)
        let mut p10_r0 = 0.0;
        let mut p10_r1 = 0.0;
        let mut p01_r0 = 0.0;
        let mut p01_r1 = 0.0;
        for (&(x0, _s0, x1, _s1), &amp) in st {
            let w2 = amp.norm_sq();
            let r0 = x0 >= min_abs;
            let l0 = x0 <= -min_abs;
            let r1 = x1 >= min_abs;
            let l1 = x1 <= -min_abs;
            let in_a = (r0 as u8) + (r1 as u8);
            let in_b = (l0 as u8) + (l1 as u8);
            if in_a == 1 && in_b == 0 {
                if r0 {
                    p10_r0 += w2;
                } else {
                    p10_r1 += w2;
                }
            } else if in_a == 0 && in_b == 1 {
                if l0 {
                    p01_r0 += w2;
                } else {
                    p01_r1 += w2;
                }
            }
        }
        let m_a_z = (p10_r0 - p10_r1).abs();
        let m_b_z = (p01_r0 - p01_r1).abs();
        let _ = (rho00, rho11);
        let s_uncond_bound = p11 * s_cond + 2.0 * m_a_z + 2.0 * m_b_z + 2.0 * p_other;
        (p11, eta, s_cond, s_uncond_bound)
    };

    let mut res_t1 = (0.0, 0.0, 0.0, 0.0);
    let mut res_t3 = (0.0, 0.0, 0.0, 0.0);
    let mut res_t4 = (0.0, 0.0, 0.0, 0.0);
    for t in 1..=4 {
        state = apply_half_coin(&state);
        state = apply_role_meet(&state);
        state = apply_half_coin(&state);
        state = apply_stream(&state);
        if t == 1 {
            res_t1 = analyze(&state, 1);
        } else if t == 3 {
            res_t3 = analyze(&state, 2);
        } else if t == 4 {
            res_t4 = analyze(&state, 3);
        }
    }
    (
        res_t1.0, res_t1.3, res_t3.0, res_t3.1, res_t3.2, res_t3.3, res_t4.0, res_t4.1, res_t4.2,
        res_t4.3,
    )
}

/// Deterministic Haar-like SU(9) unitary via complex Gram-Schmidt QR on SplitMix64 Gaussian matrix.
fn random_su9_unitary(rng: &mut SplitMix64) -> [[C64; 9]; 9] {
    let mut cols = [[C64::ZERO; 9]; 9];
    for c in 0..9 {
        for r in 0..9 {
            cols[c][r] = C64::new(rng.next_normal(), rng.next_normal());
        }
        for prev in 0..c {
            let mut dot = C64::ZERO;
            for r in 0..9 {
                dot = dot.add(cols[prev][r].conj().mul(cols[c][r]));
            }
            for r in 0..9 {
                cols[c][r] = cols[c][r].sub(cols[prev][r].mul(dot));
            }
        }
        let mut nsq = 0.0;
        for r in 0..9 {
            nsq += cols[c][r].norm_sq();
        }
        let inv = 1.0 / nsq.sqrt();
        for r in 0..9 {
            cols[c][r] = cols[c][r].scale(inv);
        }
    }
    let mut u = [[C64::ZERO; 9]; 9];
    for r in 0..9 {
        for c in 0..9 {
            u[r][c] = cols[c][r];
        }
    }
    u
}

fn mat9_unitarity_err(u: &[[C64; 9]; 9]) -> f64 {
    let mut err_sq = 0.0;
    for i in 0..9 {
        for j in 0..9 {
            let mut acc = C64::ZERO;
            for k in 0..9 {
                acc = acc.add(u[k][i].conj().mul(u[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += acc.sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

fn mat24_unitarity_err(u: &[[C64; 24]; 24]) -> f64 {
    let mut err_sq = 0.0;
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = C64::ZERO;
            for k in 0..24 {
                acc = acc.add(u[k][i].conj().mul(u[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += acc.sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

/// Exact 24x24 local unitary waveguide-defect port-scattering gate U_guide(theta_leak)
/// on a {3,4,3,4} dock along ray_docks:
/// replaces the bare-U antipodal coin strictly on the guided axis {s_plus, s_minus} with an
/// exact antipodal pass-through composed with a Givens leakage rotation into orthogonal
/// transverse bulk facets {t_plus, t_minus} (sin^2(theta_leak) = epsilon_hop).
/// This is an engineered Tier-B local defect on {3,4,3,4}, distinct from bare homogeneous U.
fn build_3434_waveguide_coin(
    cox: &Coxeter3434,
    s_plus: usize,
    s_minus: usize,
    t_plus: usize,
    t_minus: usize,
    epsilon_hop: f64,
) -> [[C64; 24]; 24] {
    let mut u = [[C64::ZERO; 24]; 24];
    for col in 0..24 {
        u[cox.opp_slot[col]][col] = C64::ONE;
    }
    let theta_leak = epsilon_hop.clamp(0.0, 1.0).sqrt().asin();
    let c = C64::new(theta_leak.cos(), 0.0);
    let s = C64::new(theta_leak.sin(), 0.0);
    let neg_s = C64::new(-theta_leak.sin(), 0.0);

    // Guided right-moving channel: in = s_minus -> cos(theta) |s_plus> + sin(theta) |t_plus>
    u[s_plus][s_minus] = c;
    u[t_plus][s_minus] = s;
    u[s_plus][t_minus] = neg_s;
    u[t_plus][t_minus] = c;

    // Guided left-moving channel: in = s_plus -> cos(theta) |s_minus> + sin(theta) |t_minus>
    u[s_minus][s_plus] = c;
    u[t_minus][s_plus] = s;
    u[s_minus][t_plus] = neg_s;
    u[t_minus][t_plus] = c;

    u
}

/// Exact 24x24 bare-U antipodal half-coin D acting on all 12 antipodal facet pairs of any
/// off-ray {3,4,3,4} bulk dock (forward d_diag = 3/4 + i sqrt(3)/4, backscatter d_off = 1/4 - i sqrt(3)/4).
fn build_3434_bare_bulk_coin(cox: &Coxeter3434) -> [[C64; 24]; 24] {
    let sqrt3 = 3.0f64.sqrt();
    let d_diag = C64::new(0.75, 0.25 * sqrt3);
    let d_off = C64::new(0.25, -0.25 * sqrt3);
    let mut u = [[C64::ZERO; 24]; 24];
    for col in 0..24 {
        u[cox.opp_slot[col]][col] = d_diag;
        u[col][col] = d_off;
    }
    u
}

fn sparse_cols_24(u: &[[C64; 24]; 24]) -> [Vec<(usize, C64)>; 24] {
    let mut cols: [Vec<(usize, C64)>; 24] = std::array::from_fn(|_| Vec::new());
    for col in 0..24 {
        for row in 0..24 {
            if u[row][col].norm_sq() > 1e-30 {
                cols[col].push((row, u[row][col]));
            }
        }
    }
    cols
}

struct WaveguideRunResult {
    max_hop_per_tick: usize,
    ray_docks_visited: usize,
    off_ray_docks_visited: usize,
    max_step_unitarity_err: f64,
    max_norm_drift: f64,
    eta: f64,
    p_coinc: f64,
    p_miss: f64,
    s_uncond: f64,
    psi_ab_81: Vec<C64>,
    graph_no_signaling_max_err: f64,
}

/// Evolve a 2-particle singlet state directly on the actual {3,4,3,4} Coxeter graph using
/// 24x24 unitary port-scattering matrices (U_guide(theta_leak) on ray_docks, bare-U U_bulk on
/// off-ray bulk docks) and exact Coxeter facet-swap streaming step_dock(dock, out_slot).
#[allow(clippy::too_many_arguments)]
fn evolve_waveguide_on_3434(
    cox: &mut Coxeter3434,
    ray_docks: &[usize],
    s_plus: usize,
    s_minus: usize,
    t_plus: usize,
    t_minus: usize,
    half_span: usize,
    epsilon_hop: f64,
    u_prep9: &[[C64; 9]; 9],
    u_cap9: &[[C64; 9]; 9],
) -> WaveguideRunResult {
    let origin_dock = ray_docks[half_span];
    let alice_dock = ray_docks[0];
    let bob_dock = ray_docks[2 * half_span];
    let ray_dock_set: HashSet<usize> = ray_docks.iter().copied().collect();

    let u_guide_24 = build_3434_waveguide_coin(cox, s_plus, s_minus, t_plus, t_minus, epsilon_hop);
    let u_bulk_24 = build_3434_bare_bulk_coin(cox);
    let mut max_step_unitarity_err = mat9_unitarity_err(u_prep9)
        .max(mat9_unitarity_err(u_cap9))
        .max(mat24_unitarity_err(&u_guide_24))
        .max(mat24_unitarity_err(&u_bulk_24));
    assert!(
        max_step_unitarity_err < 1e-14,
        "24x24 or 9x9 gate unitarity error exceeded 1e-14: {max_step_unitarity_err}"
    );

    let guide_cols = sparse_cols_24(&u_guide_24);
    let bulk_cols = sparse_cols_24(&u_bulk_24);

    // State key: ((dock_a, in_port_a, role_a), (dock_b, in_port_b, role_b))
    // Start in 100% separable product state at origin_dock:
    //   particle A enters on s_plus (heading left along s_minus toward Alice), role 0
    //   particle B enters on s_minus (heading right along s_plus toward Bob), role 1
    let mut psi_graph: HashMap<((usize, usize, usize), (usize, usize, usize)), C64> =
        HashMap::new();
    let in_idx = 0 * 2 + 1;
    for out_idx in 0..4 {
        let coeff = u_prep9[out_idx][in_idx];
        if coeff.norm_sq() > 1e-30 {
            psi_graph.insert(
                ((origin_dock, s_plus, out_idx / 2), (origin_dock, s_minus, out_idx % 2)),
                coeff,
            );
        }
    }

    let mut max_norm_drift = (psi_graph.values().map(|z| z.norm_sq()).sum::<f64>() - 1.0).abs();
    let mut max_hop_per_tick = 0usize;
    let mut visited_docks: HashSet<usize> = HashSet::new();
    visited_docks.insert(origin_dock);

    // Exact 1-hop {3,4,3,4} evolution for step = 1 ..= half_span:
    //   1. Local 24x24 port scattering at each particle's current {3,4,3,4} dock
    //   2. Exact Coxeter facet-swap streaming (dock, out_slot) -> (step_dock(dock, out_slot), opp[out_slot])
    for _step in 1..=half_span {
        let mut next_graph: HashMap<((usize, usize, usize), (usize, usize, usize)), C64> =
            HashMap::with_capacity(psi_graph.len() * 4);
        for (&((da, pa, ra), (db, pb, rb)), &amp) in &psi_graph {
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let scatter_a = if ray_dock_set.contains(&da) {
                &guide_cols[pa]
            } else {
                &bulk_cols[pa]
            };
            let scatter_b = if ray_dock_set.contains(&db) {
                &guide_cols[pb]
            } else {
                &bulk_cols[pb]
            };
            for &(out_a, ca) in scatter_a {
                let next_da = cox.step_dock(da, out_a);
                let in_pa = cox.opp_slot[out_a];
                let back_a = cox.step_dock(next_da, in_pa);
                assert_eq!(back_a, da, "{{3,4,3,4}} facet-swap involution violated on A");
                visited_docks.insert(next_da);
                max_hop_per_tick = max_hop_per_tick.max(1);
                let amp_a = amp.mul(ca);
                for &(out_b, cb) in scatter_b {
                    let next_db = cox.step_dock(db, out_b);
                    let in_pb = cox.opp_slot[out_b];
                    let back_b = cox.step_dock(next_db, in_pb);
                    assert_eq!(back_b, db, "{{3,4,3,4}} facet-swap involution violated on B");
                    visited_docks.insert(next_db);
                    max_hop_per_tick = max_hop_per_tick.max(1);
                    let entry = next_graph
                        .entry(((next_da, in_pa, ra), (next_db, in_pb, rb)))
                        .or_insert(C64::ZERO);
                    *entry = entry.add(amp_a.mul(cb));
                }
            }
        }
        next_graph.retain(|_, v| v.norm_sq() > 1e-32);
        psi_graph = next_graph;
        let norm_sq: f64 = psi_graph.values().map(|z| z.norm_sq()).sum();
        max_norm_drift = max_norm_drift.max((norm_sq - 1.0).abs());
    }

    let ray_docks_visited = visited_docks
        .iter()
        .filter(|d| ray_dock_set.contains(d))
        .count();
    let off_ray_docks_visited = visited_docks.len() - ray_docks_visited;

    // Partition final {3,4,3,4} graph state into detection sectors and capture coincidence sector
    // via U_cap into Alice's and Bob's local su(9) analyzer memories (81-dim Hilbert space)
    let mut psi_ab_81 = vec![C64::ZERO; 81];
    let mut p_coinc = 0.0;
    let mut p_a_only = 0.0;
    let mut p_b_only = 0.0;
    let mut p_neither = 0.0;

    // Group spatial configurations (da, pa, db, pb) -> 4-component role vector |ra, rb>
    let mut spatial_groups: HashMap<(usize, usize, usize, usize), [C64; 4]> = HashMap::new();
    for (&((da, pa, ra), (db, pb, rb)), &amp) in &psi_graph {
        let w2 = amp.norm_sq();
        let hit_a = da == alice_dock && pa == s_plus;
        let hit_b = db == bob_dock && pb == s_minus;
        if hit_a && hit_b {
            p_coinc += w2;
            let src_a = 2 + ra;
            let src_b = 2 + rb;
            for dst_a in 0..9 {
                let ca = u_cap9[dst_a][src_a];
                if ca.norm_sq() < 1e-30 {
                    continue;
                }
                for dst_b in 0..9 {
                    let cb = u_cap9[dst_b][src_b];
                    if cb.norm_sq() < 1e-30 {
                        continue;
                    }
                    psi_ab_81[dst_a * 9 + dst_b] =
                        psi_ab_81[dst_a * 9 + dst_b].add(amp.mul(ca).mul(cb));
                }
            }
        } else if hit_a {
            p_a_only += w2;
        } else if hit_b {
            p_b_only += w2;
        } else {
            p_neither += w2;
        }
        let g = spatial_groups
            .entry((da, pa, db, pb))
            .or_insert([C64::ZERO; 4]);
        let r_idx = ra * 2 + rb;
        g[r_idx] = g[r_idx].add(amp);
    }

    let total_prob = p_coinc + p_a_only + p_b_only + p_neither;
    max_norm_drift = max_norm_drift.max((total_prob - 1.0).abs());
    let eta_a = p_coinc + p_a_only;
    let eta_b = p_coinc + p_b_only;
    assert!(
        (eta_a - eta_b).abs() < 1e-13,
        "symmetric waveguide arm efficiency mismatch: {eta_a} vs {eta_b}"
    );
    let eta = 0.5 * (eta_a + eta_b);
    let p_miss = 1.0 - p_coinc;

    // Evaluate EXACT UNCONDITIONED CHSH directly on the evolved {3,4,3,4} graph state vector!
    // Alice measures cos(theta_a) Z + sin(theta_a) X when particle A arrives at alice_dock (port s_plus),
    // and outputs deterministic local +1 on any non-arrival (bulk leak).
    // Bob measures cos(theta_b) Z + sin(theta_b) X when particle B arrives at bob_dock (port s_minus),
    // and outputs deterministic local -1 on any non-arrival (matched to singlet anti-correlation).
    let eval_graph_corr = |theta_a: f64, theta_b: f64| -> f64 {
        let ma_hit = [
            [theta_a.cos(), theta_a.sin()],
            [theta_a.sin(), -theta_a.cos()],
        ];
        let ma_miss = [[1.0, 0.0], [0.0, 1.0]];
        let mb_hit = [
            [theta_b.cos(), theta_b.sin()],
            [theta_b.sin(), -theta_b.cos()],
        ];
        let mb_miss = [[-1.0, 0.0], [0.0, -1.0]];

        let mut acc = 0.0;
        for (&(da, pa, db, pb), v) in &spatial_groups {
            let ma = if da == alice_dock && pa == s_plus {
                ma_hit
            } else {
                ma_miss
            };
            let mb = if db == bob_dock && pb == s_minus {
                mb_hit
            } else {
                mb_miss
            };
            for ia in 0..2 {
                for ib in 0..2 {
                    let bra = v[ia * 2 + ib].conj();
                    if bra.norm_sq() < 1e-34 {
                        continue;
                    }
                    let mut ket = C64::ZERO;
                    for ja in 0..2 {
                        let a_el = ma[ia][ja];
                        if a_el == 0.0 {
                            continue;
                        }
                        for jb in 0..2 {
                            let b_el = mb[ib][jb];
                            if b_el == 0.0 {
                                continue;
                            }
                            ket = ket.add(v[ja * 2 + jb].scale(a_el * b_el));
                        }
                    }
                    acc += bra.mul(ket).re;
                }
            }
        }
        acc
    };

    let a0 = 0.0;
    let a1 = 0.5 * PI;
    let b0 = 0.25 * PI;
    let b1 = -0.25 * PI;
    let s_uncond = (eval_graph_corr(a0, b0) + eval_graph_corr(a0, b1) + eval_graph_corr(a1, b0)
        - eval_graph_corr(a1, b1))
    .abs();

    // Direct local-unitary no-signaling check on the full {3,4,3,4} graph state:
    // apply arbitrary local SU(2) unitaries U_B strictly at bob_dock (leaving every off-Bob bulk
    // dock invariant) and trace out ALL of Bob's graph states (db, pb, rb) to compute Alice's
    // 2x2 local density matrix at alice_dock (da == alice_dock, pa == s_plus).
    let compute_alice_dock_rho =
        |st: &HashMap<((usize, usize, usize), (usize, usize, usize)), C64>| -> [[C64; 2]; 2] {
            let mut by_bob: HashMap<(usize, usize, usize), [C64; 2]> = HashMap::new();
            for (&((da, pa, ra), b_key), &amp) in st {
                if da == alice_dock && pa == s_plus {
                    let e = by_bob.entry(b_key).or_insert([C64::ZERO; 2]);
                    e[ra] = e[ra].add(amp);
                }
            }
            let mut rho = [[C64::ZERO; 2]; 2];
            for v in by_bob.values() {
                for i in 0..2 {
                    for j in 0..2 {
                        rho[i][j] = rho[i][j].add(v[i].mul(v[j].conj()));
                    }
                }
            }
            rho
        };

    let rho_alice_ref = compute_alice_dock_rho(&psi_graph);
    let mut graph_no_signaling_max_err = 0.0f64;
    let mut rng_ns = SplitMix64::new(0x3434_BEE1u64 ^ (epsilon_hop.to_bits()));
    for _ in 0..8 {
        let th = PI * rng_ns.next_f64();
        let phi = 2.0 * PI * rng_ns.next_f64();
        let lam = 2.0 * PI * rng_ns.next_f64();
        let u2 = [
            [
                C64::new(th.cos(), 0.0),
                C64::new(-lam.cos() * th.sin(), -lam.sin() * th.sin()),
            ],
            [
                C64::new(phi.cos() * th.sin(), phi.sin() * th.sin()),
                C64::new((phi + lam).cos() * th.cos(), (phi + lam).sin() * th.cos()),
            ],
        ];
        // Verify u2 unitarity
        let mut u2_err = 0.0;
        for i in 0..2 {
            for j in 0..2 {
                let mut acc = C64::ZERO;
                for k in 0..2 {
                    acc = acc.add(u2[k][i].conj().mul(u2[k][j]));
                }
                let tgt = if i == j { C64::ONE } else { C64::ZERO };
                u2_err += acc.sub(tgt).norm_sq();
            }
        }
        max_step_unitarity_err = max_step_unitarity_err.max(u2_err.sqrt());

        let mut rotated: HashMap<((usize, usize, usize), (usize, usize, usize)), C64> =
            HashMap::with_capacity(psi_graph.len());
        for (&((da, pa, ra), (db, pb, rb)), &amp) in &psi_graph {
            if db == bob_dock && pb == s_minus {
                for nrb in 0..2 {
                    let entry = rotated
                        .entry(((da, pa, ra), (db, pb, nrb)))
                        .or_insert(C64::ZERO);
                    *entry = entry.add(amp.mul(u2[nrb][rb]));
                }
            } else {
                let entry = rotated
                    .entry(((da, pa, ra), (db, pb, rb)))
                    .or_insert(C64::ZERO);
                *entry = entry.add(amp);
            }
        }
        let rho_alice_rot = compute_alice_dock_rho(&rotated);
        let mut diff_sq = 0.0;
        for i in 0..2 {
            for j in 0..2 {
                diff_sq += rho_alice_rot[i][j].sub(rho_alice_ref[i][j]).norm_sq();
            }
        }
        graph_no_signaling_max_err = graph_no_signaling_max_err.max(diff_sq.sqrt());
    }

    WaveguideRunResult {
        max_hop_per_tick,
        ray_docks_visited,
        off_ray_docks_visited,
        max_step_unitarity_err,
        max_norm_drift,
        eta,
        p_coinc,
        p_miss,
        s_uncond,
        psi_ab_81,
        graph_no_signaling_max_err,
    }
}

/// Exact 5-parameter unconditioned CHSH for |psi(r)> = (|00> - r |11>) / sqrt(1 + r^2)
/// with symmetric detector efficiency eta and deterministic local +1 assignment on non-detection.
fn eval_eberhard_5param(eta: f64, r: f64, a0: f64, a1: f64, b0: f64, b1: f64) -> f64 {
    let r2 = r * r;
    let inv = 1.0 / (1.0 + r2);
    let z_avg = (1.0 - r2) * inv;
    let xx = -2.0 * r * inv;
    let e_pair = |a: f64, b: f64| -> f64 {
        let ca = a.cos();
        let sa = a.sin();
        let cb = b.cos();
        let sb = b.sin();
        eta * eta * (ca * cb + xx * sa * sb)
            + eta * (1.0 - eta) * z_avg * (ca + cb)
            + (1.0 - eta) * (1.0 - eta)
    };
    e_pair(a0, b0) + e_pair(a0, b1) + e_pair(a1, b0) - e_pair(a1, b1)
}

/// Genuine 5-parameter numerical maximization over (r, theta_a0, theta_a1, theta_b0, theta_b1)
/// seeded from both the analytic Eberhard tilted family and the symmetric Tsirelson family,
/// then refined via multi-scale coordinate ascent over all 5 parameters.
fn optimize_eberhard_5param(eta: f64) -> (f64, f64) {
    // Seed 1: sweep r in (0, 1] along Eberhard's canonical 4-angle family
    //   a0 = 0, b0 = 0, a1 = 2 atan(sqrt(r)), b1 = 2 atan(sqrt(r))
    let mut best_params = [1.0, 0.0, 0.5 * PI, -0.25 * PI, 0.25 * PI];
    let mut best_val = eval_eberhard_5param(
        eta,
        best_params[0],
        best_params[1],
        best_params[2],
        best_params[3],
        best_params[4],
    );

    let mut best_eb_params = [0.05, 0.0, 0.0, 0.0, 0.0];
    let mut best_eb_val = f64::NEG_INFINITY;
    for step in 1..=2000 {
        let r = (step as f64) / 2000.0;
        let a1 = 2.0 * r.sqrt().atan();
        let val = eval_eberhard_5param(eta, r, 0.0, a1, 0.0, a1);
        // Self-check against exact analytic closed form S_Eb(r, eta)
        let exact = 2.0
            + 4.0 * (eta * r * r / (1.0 + r * r)) * (eta * (3.0 + r) / (1.0 + r) - 2.0);
        debug_assert!((val - exact).abs() < 1e-12);
        if val > best_eb_val {
            best_eb_val = val;
            best_eb_params = [r, 0.0, a1, 0.0, a1];
        }
    }

    // Refine BOTH seeds across all 5 parameters (r, a0, a1, b0, b1)
    let seeds = [
        best_params,
        best_eb_params,
        [0.5, 0.1, 1.4, -0.3, 1.1],
        [0.15, 0.05, 0.8, 0.05, 0.8],
    ];
    for mut p in seeds {
        let mut cur = eval_eberhard_5param(eta, p[0], p[1], p[2], p[3], p[4]);
        let mut step_r = 0.08;
        let mut step_ang = 0.25;
        for _round in 0..38 {
            let mut improved = true;
            while improved {
                improved = false;
                for dim in 0..5 {
                    let h = if dim == 0 { step_r } else { step_ang };
                    let orig = p[dim];
                    for &sgn in &[-1.0, 1.0] {
                        let cand = if dim == 0 {
                            (orig + sgn * h).clamp(1e-5, 1.0)
                        } else {
                            orig + sgn * h
                        };
                        p[dim] = cand;
                        let v = eval_eberhard_5param(eta, p[0], p[1], p[2], p[3], p[4]);
                        if v > cur + 1e-15 {
                            cur = v;
                            improved = true;
                            break;
                        } else {
                            p[dim] = orig;
                        }
                    }
                }
            }
            step_r *= 0.5;
            step_ang *= 0.5;
        }
        if cur > best_val {
            best_val = cur;
            best_params = p;
        }
    }
    (best_val, best_params[0])
}

fn run_part1_bell_routing(cfg: &Config, cox: &mut Coxeter3434) -> Part1Result {
    // 1. Build open infinite {3,4,3,4} antipodal geodesic ray d_{-L} .. d_0 .. d_{+L}
    let half_span = match cfg.mode {
        RunMode::Smoke => 4usize,
        RunMode::Full => 6usize,
    };
    let s_plus = 0usize;
    let s_minus = cox.opp_slot[s_plus];
    // Pick an exact orthogonal transverse bulk facet pair (t_plus, t_minus) on the 24-cell
    let t_plus = (0..24)
        .find(|&s| cox.dot4(s, s_plus) == 0)
        .expect("orthogonal transverse 24-cell facet");
    let t_minus = cox.opp_slot[t_plus];

    let mut ray_docks = vec![0usize; 2 * half_span + 1];
    ray_docks[half_span] = 0;
    let mut cur_r = 0usize;
    let mut cur_l = 0usize;
    let mut seen_docks = HashMap::new();
    seen_docks.insert(0usize, 0i32);
    for k in 1..=half_span {
        cur_r = cox.step_dock(cur_r, s_plus);
        cur_l = cox.step_dock(cur_l, s_minus);
        assert!(
            !seen_docks.contains_key(&cur_r) && !seen_docks.contains_key(&cur_l),
            "open geodesic ray wrapped around"
        );
        seen_docks.insert(cur_r, k as i32);
        seen_docks.insert(cur_l, -(k as i32));
        ray_docks[half_span + k] = cur_r;
        ray_docks[half_span - k] = cur_l;
    }
    let n_docks = 2 * half_span + 1;
    let ray_lorentz_end_to_end =
        cox.lorentz_neg_twice_form(ray_docks[0], ray_docks[2 * half_span]);

    // 2. Old bare-U open-line Bell baseline (contrast: eta = 1/16, S_uncond < 2, loophole open)
    let (
        bare_t1_p_wing,
        bare_t1_s_uncond,
        bare_t3_p_wing,
        bare_t3_eta,
        bare_t3_s_cond,
        bare_t3_s_uncond_max,
        bare_t4_p_wing,
        bare_t4_eta,
        bare_t4_s_cond,
        bare_t4_s_uncond_max,
    ) = run_bare_u_open_line_baseline();

    // 3. Local SU(9) entangling prep U_prep at origin_dock and local SU(9) capture U_cap
    //    at Alice (-L) and Bob (+L) analyzer docks
    let inv_s2 = 1.0 / SQRT_2;
    let mut u_prep9 = [[C64::ZERO; 9]; 9];
    for i in 0..9 {
        u_prep9[i][i] = C64::ONE;
    }
    u_prep9[0][0] = C64::new(inv_s2, 0.0);
    u_prep9[0][3] = C64::new(-inv_s2, 0.0);
    u_prep9[3][0] = C64::new(inv_s2, 0.0);
    u_prep9[3][3] = C64::new(inv_s2, 0.0);
    u_prep9[1][1] = C64::new(inv_s2, 0.0);
    u_prep9[1][2] = C64::new(inv_s2, 0.0);
    u_prep9[2][1] = C64::new(-inv_s2, 0.0);
    u_prep9[2][2] = C64::new(inv_s2, 0.0);

    let mut u_cap9 = [[C64::ZERO; 9]; 9];
    u_cap9[0][2] = C64::ONE;
    u_cap9[1][3] = C64::ONE;
    u_cap9[2][0] = C64::ONE;
    u_cap9[3][1] = C64::ONE;
    for i in 4..9 {
        u_cap9[i][i] = C64::ONE;
    }

    // 4A. Ideal Tier-B waveguide defect along actual {3,4,3,4} ray_docks (epsilon_hop = 0.0)
    let ideal_run = evolve_waveguide_on_3434(
        cox,
        &ray_docks,
        s_plus,
        s_minus,
        t_plus,
        t_minus,
        half_span,
        0.0,
        &u_prep9,
        &u_cap9,
    );
    let psi_ab_81 = ideal_run.psi_ab_81;
    let norm81: f64 = psi_ab_81.iter().map(|z| z.norm_sq()).sum();
    let max_norm_drift = ideal_run.max_norm_drift.max((norm81 - 1.0).abs());
    let routed_s_uncond = ideal_run.s_uncond;
    let routed_s_err_vs_tsirelson = (routed_s_uncond - 2.0 * SQRT_2).abs();

    // 4B. Realistic leaky Tier-B waveguide defect along actual {3,4,3,4} ray_docks
    //     (epsilon_hop = 0.015 per hop -> genuine lateral bulk leakage onto off-ray {3,4,3,4} docks)
    let leaky_epsilon_hop = 0.015;
    let leaky_run = evolve_waveguide_on_3434(
        cox,
        &ray_docks,
        s_plus,
        s_minus,
        t_plus,
        t_minus,
        half_span,
        leaky_epsilon_hop,
        &u_prep9,
        &u_cap9,
    );
    let leaky_s_gm_analytic = 2.0 * SQRT_2 * leaky_run.eta * leaky_run.eta
        + 2.0 * (1.0 - leaky_run.eta) * (1.0 - leaky_run.eta);
    let leaky_s_gm_analytic_err = (leaky_run.s_uncond - leaky_s_gm_analytic).abs();

    // 5. Parallel exact SU(9) no-signaling verification across arbitrary local unitaries U_A, U_B
    let compute_rho_a = |psi: &[C64]| -> [[C64; 9]; 9] {
        let mut rho = [[C64::ZERO; 9]; 9];
        for i in 0..9 {
            for j in 0..9 {
                let mut s = C64::ZERO;
                for b in 0..9 {
                    s = s.add(psi[i * 9 + b].mul(psi[j * 9 + b].conj()));
                }
                rho[i][j] = s;
            }
        }
        rho
    };
    let compute_rho_b = |psi: &[C64]| -> [[C64; 9]; 9] {
        let mut rho = [[C64::ZERO; 9]; 9];
        for i in 0..9 {
            for j in 0..9 {
                let mut s = C64::ZERO;
                for a in 0..9 {
                    s = s.add(psi[a * 9 + i].mul(psi[a * 9 + j].conj()));
                }
                rho[i][j] = s;
            }
        }
        rho
    };

    let rho_a_ref = compute_rho_a(&psi_ab_81);
    let rho_b_ref = compute_rho_b(&psi_ab_81);
    let no_signaling_trials = match cfg.mode {
        RunMode::Smoke => 24usize,
        RunMode::Full => 64usize,
    };
    let n_threads = cfg.threads.min(no_signaling_trials).max(1);
    let chunk = (no_signaling_trials + n_threads - 1) / n_threads;

    let (no_signaling_max_err_a, no_signaling_max_err_b) = thread::scope(|scope| {
        let mut handles = Vec::new();
        for tid in 0..n_threads {
            let start = tid * chunk;
            let end = (start + chunk).min(no_signaling_trials);
            let psi_ref = &psi_ab_81;
            handles.push(scope.spawn(move || {
                let mut local_err_a = 0.0f64;
                let mut local_err_b = 0.0f64;
                for trial in start..end {
                    let mut rng =
                        SplitMix64::new(0x10B8_0001u64 ^ (trial as u64).wrapping_mul(0x9e37_79b9));
                    let ub = random_su9_unitary(&mut rng);
                    let ua = random_su9_unitary(&mut rng);
                    assert!(mat9_unitarity_err(&ub) < 1e-13);
                    assert!(mat9_unitarity_err(&ua) < 1e-13);

                    // Apply (I x Ub) and check Alice's rho_A
                    let mut psi_b = vec![C64::ZERO; 81];
                    for a in 0..9 {
                        for k in 0..9 {
                            let mut s = C64::ZERO;
                            for b in 0..9 {
                                s = s.add(ub[k][b].mul(psi_ref[a * 9 + b]));
                            }
                            psi_b[a * 9 + k] = s;
                        }
                    }
                    let rho_a_new = compute_rho_a(&psi_b);
                    let mut diff_a = 0.0;
                    for i in 0..9 {
                        for j in 0..9 {
                            diff_a += rho_a_new[i][j].sub(rho_a_ref[i][j]).norm_sq();
                        }
                    }
                    local_err_a = local_err_a.max(diff_a.sqrt());

                    // Apply (Ua x I) and check Bob's rho_B
                    let mut psi_a = vec![C64::ZERO; 81];
                    for k in 0..9 {
                        for b in 0..9 {
                            let mut s = C64::ZERO;
                            for a in 0..9 {
                                s = s.add(ua[k][a].mul(psi_ref[a * 9 + b]));
                            }
                            psi_a[k * 9 + b] = s;
                        }
                    }
                    let rho_b_new = compute_rho_b(&psi_a);
                    let mut diff_b = 0.0;
                    for i in 0..9 {
                        for j in 0..9 {
                            diff_b += rho_b_new[i][j].sub(rho_b_ref[i][j]).norm_sq();
                        }
                    }
                    local_err_b = local_err_b.max(diff_b.sqrt());
                }
                (local_err_a, local_err_b)
            }));
        }
        let mut max_a = 0.0f64;
        let mut max_b = 0.0f64;
        for h in handles {
            let (la, lb) = h.join().expect("no-signaling thread");
            max_a = max_a.max(la);
            max_b = max_b.max(lb);
        }
        (max_a, max_b)
    });

    // 6. Exact Efficiency-Degradation Curve S_uncond(eta) for Maximally Entangled (Garg-Mermin)
    //    and genuine 5-parameter Eberhard maximization over (r, theta_a0, theta_a1, theta_b0, theta_b1)
    let eta_gm_threshold = 2.0 / (1.0 + SQRT_2);
    let eta_eberhard_threshold = 2.0 / 3.0;
    let etas = [
        0.0625,
        0.25,
        0.50,
        2.0 / 3.0,
        0.70,
        0.75,
        0.80,
        eta_gm_threshold,
        0.85,
        0.90,
        0.95,
        1.0,
    ];
    let mut eta_curve = Vec::with_capacity(etas.len());
    for &eta in &etas {
        let s_gm = eta * eta * routed_s_uncond + 2.0 * (1.0 - eta) * (1.0 - eta);
        let (best_eb, best_r) = optimize_eberhard_5param(eta);
        eta_curve.push(EtaCurvePoint {
            eta,
            s_gm_uncond: s_gm,
            s_eberhard_uncond: best_eb,
            eberhard_r_opt: best_r,
        });
    }

    let tier_disclosure = "Bare homogeneous U on open {3,4,3,4} leaves the Bell detection loophole open (eta=1/16, S_uncond_max<2). Waveguide confinement along ray_docks via U_guide(theta_leak) is a Tier-B engineered local port-scattering defect on {3,4,3,4}, not bare homogeneous U.".to_string();

    Part1Result {
        tier_disclosure,
        open_ray_docks: n_docks,
        ray_lorentz_end_to_end,
        bare_t1_p_wing,
        bare_t1_s_uncond,
        bare_t3_p_wing,
        bare_t3_eta,
        bare_t3_s_cond,
        bare_t3_s_uncond_max,
        bare_t4_p_wing,
        bare_t4_eta,
        bare_t4_s_cond,
        bare_t4_s_uncond_max,
        routed_half_span_l: half_span,
        routed_alice_bob_hops: 2 * half_span,
        routed_lorentz_sep: ray_lorentz_end_to_end,
        routed_max_hop_per_tick: ideal_run.max_hop_per_tick.max(leaky_run.max_hop_per_tick),
        routed_ray_docks_visited: ideal_run.ray_docks_visited,
        routed_max_step_unitarity_err: ideal_run.max_step_unitarity_err,
        routed_max_norm_drift: max_norm_drift,
        routed_eta: ideal_run.eta,
        routed_p_coinc: ideal_run.p_coinc,
        routed_p_miss: ideal_run.p_miss,
        routed_s_uncond,
        routed_s_err_vs_tsirelson,
        leaky_epsilon_hop,
        leaky_off_ray_docks_visited: leaky_run.off_ray_docks_visited,
        leaky_max_step_unitarity_err: leaky_run.max_step_unitarity_err,
        leaky_max_norm_drift: leaky_run.max_norm_drift,
        leaky_eta: leaky_run.eta,
        leaky_p_coinc: leaky_run.p_coinc,
        leaky_p_bulk_loss: leaky_run.p_miss,
        leaky_s_uncond: leaky_run.s_uncond,
        leaky_s_gm_analytic_err,
        leaky_no_signaling_max_err: leaky_run.graph_no_signaling_max_err,
        no_signaling_trials,
        no_signaling_max_err_a,
        no_signaling_max_err_b,
        eta_gm_threshold,
        eta_eberhard_threshold,
        eta_curve,
    }
}

// =================================================================================================
// PART 2: DRESSED INTERACTING VACUUM |OMEGA> AREA-LAW ENTANGLEMENT & QUANTUM DARWINISM (B-06, B-17)
// =================================================================================================

struct AreaLawCutPoint {
    cut_label: String,
    vol_a: usize,
    boundary_edges: usize,
    s_bare_vacuum: f64,
    s_dressed_vacuum: f64,
    s_page_volume_ref: f64,
}

struct SpinClusterAudit {
    n_sites: usize,
    n_edges: usize,
    triangles_count: usize,
    hilbert_dim: usize,
    e0_ground: f64,
    e1_excited: f64,
    spectral_gap: f64,
    lanczos_residual: f64,
    area_law_slope: f64,
    area_law_intercept: f64,
    area_law_r2: f64,
    fixed_boundary_b2_spread: f64,
    cuts: Vec<AreaLawCutPoint>,
}

struct QutritClusterAudit {
    n_sites: usize,
    n_edges: usize,
    hilbert_dim: usize,
    e0_ground: f64,
    lanczos_residual: f64,
    s_bare_vacuum: f64,
    s_cut_b1: f64,
    s_cut_b2: f64,
    s_cut_b3: f64,
}

struct DarwinismSizeAudit {
    n_env: usize,
    env_edges_count: usize,
    env_triangles_count: usize,
    j_env_coupling: f64,
    t_eval: f64,
    unitarity_norm_drift: f64,
    h_sys_nats: f64,
    rho01_t0: f64,
    rho01_teval: f64,
    rho00_teval: f64,
    mutual_info_curve: Vec<f64>,
    fragment_fractions: Vec<f64>,
    complementarity_max_err: f64,
    m_delta_05: usize,
    redundancy_r_delta_05: f64,
    plateau_mean_ratio: f64,
    j_env_zero_control_unitarity_drift: f64,
    j_env_zero_control_rho01_teval: f64,
    j_env_zero_control_redundancy_r_delta_05: f64,
    j_env_zero_control_plateau_mean_ratio: f64,
}

struct Part2Result {
    spin_clusters: Vec<SpinClusterAudit>,
    qutrit_cluster: QutritClusterAudit,
    darwinism_sizes: Vec<DarwinismSizeAudit>,
    qutrit_sys_n_env: usize,
    qutrit_sys_h_nats: f64,
    qutrit_sys_max_offdiag_teval: f64,
    qutrit_sys_complementarity_err: f64,
    qutrit_sys_redundancy_r_delta_05: f64,
    haar_scrambled_n_env: usize,
    haar_scrambled_mi_curve: Vec<f64>,
    haar_scrambled_redundancy_r_delta_05: f64,
}

/// Build an exact induced {3,4,3,4} B_1/B_2 plaquette-ladder cluster of size N = 2*k_strip + 2:
/// a 2 x k_strip ladder of exact {3,4,3,4} 4-cycles (each plaquette uses commuting reflections
/// dot4(s_next, r_x) = +1 so step(v_x, opp(s_next)) == v_{x+1} = step(u_{x+1}, opp(r_x))) plus
/// 2 geodesic end-docks attached to u_0 and u_{k_strip-1}. Every vertex is an exact O^+(4,1; Z[sqrt(2)])
/// dock, every edge is an exact {3,4,3,4} Coxeter adjacency, verified 0 triangles!
fn build_3434_induced_cluster(cox: &mut Coxeter3434, n_sites: usize) -> (Vec<usize>, Vec<(usize, usize)>, usize) {
    assert!(n_sites >= 8 && n_sites % 2 == 0);
    let k_strip = (n_sites - 2) / 2;

    let mut visited = HashMap::new();
    let mut top_rail = Vec::with_capacity(k_strip);
    let mut bot_rail = Vec::with_capacity(k_strip);

    // Start rung 0: u_0 = dock 0, r_0 = slot 0, v_0 = step(u_0, r_0)
    let mut cur_u = 0usize;
    let mut cur_r = 0usize;
    let mut cur_v = cox.step_dock(cur_u, cur_r);
    visited.insert(cur_u, true);
    visited.insert(cur_v, true);
    top_rail.push(cur_u);
    bot_rail.push(cur_v);

    for _x in 1..k_strip {
        // Find a slot s_next with dot4(s_next, cur_r) == 1 such that u_next and v_next are fresh
        // Exact Coxeter identity: T_{s_next} T_{-cur_r} = R_{s_next} R_{cur_r} = R_{cur_r} R_{s_next}
        // = T_{cur_r} T_{-s_next}, guaranteeing (cur_v, v_next) is an exact {3,4,3,4} edge!
        let mut chosen = None;
        for s_next in 0..24 {
            if cox.dot4(s_next, cur_r) != 1 {
                continue;
            }
            let u_next = cox.step_dock(cur_u, s_next);
            let r_next = cox.opp_slot[cur_r];
            let v_next = cox.step_dock(u_next, r_next);
            if !visited.contains_key(&u_next) && !visited.contains_key(&v_next) && u_next != v_next {
                let v_check = cox.step_dock(cur_v, cox.opp_slot[s_next]);
                assert_eq!(v_check, v_next, "exact {{3,4,3,4}} C_4 plaquette closure failed");
                chosen = Some((u_next, v_next, r_next));
                break;
            }
        }
        let (u_next, v_next, r_next) = chosen.expect("fresh {{3,4,3,4}} C_4 plaquette step");
        visited.insert(u_next, true);
        visited.insert(v_next, true);
        top_rail.push(u_next);
        bot_rail.push(v_next);
        cur_u = u_next;
        cur_v = v_next;
        cur_r = r_next;
    }

    // Attach left leaf to top_rail[0] and right leaf to top_rail[k_strip - 1]
    // ensuring each leaf has degree 1 inside the induced cluster!
    let find_leaf = |cox: &mut Coxeter3434, anchor: usize, visited: &HashMap<usize, bool>| -> usize {
        for s in 0..24 {
            let cand = cox.step_dock(anchor, s);
            if visited.contains_key(&cand) {
                continue;
            }
            let mut deg_in = 0usize;
            for t in 0..24 {
                let nb = cox.step_dock(cand, t);
                if visited.contains_key(&nb) {
                    deg_in += 1;
                }
            }
            if deg_in == 1 {
                return cand;
            }
        }
        panic!("could not find degree-1 geodesic leaf dock");
    };
    let left_end = find_leaf(cox, top_rail[0], &visited);
    visited.insert(left_end, true);
    let right_end = find_leaf(cox, top_rail[k_strip - 1], &visited);
    visited.insert(right_end, true);

    let mut docks = Vec::with_capacity(n_sites);
    docks.push(left_end);
    for x in 0..k_strip {
        docks.push(top_rail[x]);
        docks.push(bot_rail[x]);
    }
    docks.push(right_end);

    assert_eq!(docks.len(), n_sites);
    let mut dock_to_local = HashMap::new();
    for (idx, &d) in docks.iter().enumerate() {
        assert!(
            !dock_to_local.contains_key(&d),
            "duplicate {{3,4,3,4}} dock in cluster"
        );
        dock_to_local.insert(d, idx);
    }

    // Extract ALL induced {3,4,3,4} edges by checking all 24 Coxeter neighbors of every dock
    let mut edge_set = HashMap::new();
    for i in 0..n_sites {
        let di = docks[i];
        for slot in 0..24 {
            let nb = cox.step_dock(di, slot);
            if let Some(&j) = dock_to_local.get(&nb) {
                let e = if i < j { (i, j) } else { (j, i) };
                edge_set.insert(e, true);
            }
        }
    }
    let mut edges: Vec<(usize, usize)> = edge_set.keys().copied().collect();
    edges.sort();

    // Verify 0 triangles (bipartite {3,4,3,4} property!)
    let mut adj = vec![vec![false; n_sites]; n_sites];
    for &(u, v) in &edges {
        adj[u][v] = true;
        adj[v][u] = true;
    }
    let mut triangles = 0usize;
    for i in 0..n_sites {
        for j in (i + 1)..n_sites {
            if !adj[i][j] {
                continue;
            }
            for k in (j + 1)..n_sites {
                if adj[i][k] && adj[j][k] {
                    triangles += 1;
                }
            }
        }
    }
    (docks, edges, triangles)
}

/// Parallel matrix-free H_UV * v for spin-1/2 dressed vacuum Hamiltonian:
///   H_UV = -h sum_i sigma_i^z + J sum_{(i,j) in E} (sigma_i^x sigma_j^x + gamma sigma_i^z sigma_j^z)
fn spin_h_matvec(
    n_sites: usize,
    edges: &[(usize, usize)],
    h_field: f64,
    j_coup: f64,
    gamma: f64,
    v: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let dim = 1usize << n_sites;
    let nt = n_threads.min(dim / 256).max(1);
    let chunk = (dim + nt - 1) / nt;
    thread::scope(|scope| {
        for (tid, out_chunk) in out.chunks_mut(chunk).enumerate() {
            let base = tid * chunk;
            scope.spawn(move || {
                for (offset, dst) in out_chunk.iter_mut().enumerate() {
                    let s = base + offset;
                    // Diagonal term: -h sum_i z_i + J * gamma sum_(i,j) z_i z_j
                    let ones = s.count_ones() as i32;
                    let sum_z = (n_sites as i32 - 2 * ones) as f64;
                    let mut diag = -h_field * sum_z;
                    let mut off = 0.0;
                    for &(u, w) in edges {
                        let bu = (s >> u) & 1;
                        let bw = (s >> w) & 1;
                        let zz = if bu == bw { 1.0 } else { -1.0 };
                        diag += j_coup * gamma * zz;
                        let flipped = s ^ (1usize << u) ^ (1usize << w);
                        off += j_coup * v[flipped];
                    }
                    *dst = diag * v[s] + off;
                }
            });
        }
    });
}

/// Full-reorthogonalized Lanczos solver returning (e0, e1, ground_vec, residual).
fn lanczos_ground_state<F>(
    dim: usize,
    max_iters: usize,
    seed: u64,
    matvec: F,
) -> (f64, f64, Vec<f64>, f64)
where
    F: Fn(&[f64], &mut [f64]),
{
    let m_max = max_iters.min(dim);
    let mut rng = SplitMix64::new(seed);
    let mut q0 = vec![0.0; dim];
    let mut nsq = 0.0;
    for x in &mut q0 {
        let g = rng.next_normal();
        *x = g;
        nsq += g * g;
    }
    let inv = 1.0 / nsq.sqrt();
    for x in &mut q0 {
        *x *= inv;
    }

    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(m_max);
    basis.push(q0);
    let mut alphas = Vec::with_capacity(m_max);
    let mut betas = Vec::with_capacity(m_max);
    let mut w = vec![0.0; dim];

    for k in 0..m_max {
        matvec(&basis[k], &mut w);
        if k > 0 {
            let b_prev = betas[k - 1];
            let q_prev = &basis[k - 1];
            for i in 0..dim {
                w[i] -= b_prev * q_prev[i];
            }
        }
        let mut alpha = 0.0;
        let qk = &basis[k];
        for i in 0..dim {
            alpha += qk[i] * w[i];
        }
        alphas.push(alpha);
        for i in 0..dim {
            w[i] -= alpha * qk[i];
        }
        // Full Gram-Schmidt reorthogonalization (two passes for machine precision)
        for _pass in 0..2 {
            for qj in &basis {
                let mut dot = 0.0;
                for i in 0..dim {
                    dot += qj[i] * w[i];
                }
                for i in 0..dim {
                    w[i] -= dot * qj[i];
                }
            }
        }
        let mut beta_sq = 0.0;
        for &x in &w {
            beta_sq += x * x;
        }
        let beta = beta_sq.sqrt();
        if k + 1 == m_max || beta < 1e-13 {
            break;
        }
        betas.push(beta);
        let inv_b = 1.0 / beta;
        let next_q: Vec<f64> = w.iter().map(|&x| x * inv_b).collect();
        basis.push(next_q);
    }

    let m = alphas.len();
    let mut t_mat = vec![0.0; m * m];
    for i in 0..m {
        t_mat[i * m + i] = alphas[i];
        if i + 1 < m {
            t_mat[i * m + (i + 1)] = betas[i];
            t_mat[(i + 1) * m + i] = betas[i];
        }
    }
    let (evals, evecs) = jacobi_symmetric_eigen(m, &t_mat);
    let e0 = evals[0];
    let e1 = if evals.len() > 1 { evals[1] } else { e0 };

    let mut psi0 = vec![0.0; dim];
    for j in 0..m {
        let coeff = evecs[j * m + 0];
        let qj = &basis[j];
        for i in 0..dim {
            psi0[i] += coeff * qj[i];
        }
    }
    let n0 = psi0.iter().map(|&x| x * x).sum::<f64>().sqrt();
    for x in &mut psi0 {
        *x /= n0;
    }

    // Exact residual ||H psi0 - e0 psi0||_2
    matvec(&psi0, &mut w);
    let mut res_sq = 0.0;
    for i in 0..dim {
        let diff = w[i] - e0 * psi0[i];
        res_sq += diff * diff;
    }
    (e0, e1, psi0, res_sq.sqrt())
}

/// Exact bipartite von Neumann entropy S(A) (nats) for a real pure state of N qubits.
fn qubit_bipartite_entropy(n_sites: usize, psi: &[f64], mask_a: usize) -> f64 {
    let mut a_bits = Vec::new();
    let mut b_bits = Vec::new();
    for q in 0..n_sites {
        if ((mask_a >> q) & 1) == 1 {
            a_bits.push(q);
        } else {
            b_bits.push(q);
        }
    }
    // Use the smaller side so reduced density matrix is at most 2^(N/2) x 2^(N/2)
    let (small_bits, large_bits) = if a_bits.len() <= b_bits.len() {
        (&a_bits, &b_bits)
    } else {
        (&b_bits, &a_bits)
    };
    let d_s = 1usize << small_bits.len();
    let d_l = 1usize << large_bits.len();
    let mut mat = vec![0.0; d_s * d_l];
    let dim = 1usize << n_sites;
    for idx in 0..dim {
        let amp = psi[idx];
        if amp == 0.0 {
            continue;
        }
        let mut s_idx = 0usize;
        for (p, &bit) in small_bits.iter().enumerate() {
            s_idx |= ((idx >> bit) & 1) << p;
        }
        let mut l_idx = 0usize;
        for (p, &bit) in large_bits.iter().enumerate() {
            l_idx |= ((idx >> bit) & 1) << p;
        }
        mat[s_idx * d_l + l_idx] = amp;
    }
    let mut rho = vec![0.0; d_s * d_s];
    for i in 0..d_s {
        for j in i..d_s {
            let mut acc = 0.0;
            let row_i = &mat[i * d_l..(i + 1) * d_l];
            let row_j = &mat[j * d_l..(j + 1) * d_l];
            for k in 0..d_l {
                acc += row_i[k] * row_j[k];
            }
            rho[i * d_s + j] = acc;
            rho[j * d_s + i] = acc;
        }
    }
    let eigs = symmetric_eigenvalues_only(d_s, &rho);
    von_neumann_entropy_nats(&eigs)
}

fn count_cut_edges(edges: &[(usize, usize)], mask_a: usize) -> usize {
    let mut c = 0usize;
    for &(u, v) in edges {
        let in_u = (mask_a >> u) & 1;
        let in_v = (mask_a >> v) & 1;
        if in_u != in_v {
            c += 1;
        }
    }
    c
}

/// Analytic Page entropy reference for a Haar-random pure state of n_a qubits inside n_total qubits.
fn page_entropy_ref(n_a: usize, n_total: usize) -> f64 {
    let k = n_a.min(n_total - n_a);
    let m = 1usize << k;
    let n = 1usize << (n_total - k);
    let mut s = 0.0;
    for j in (n + 1)..=(m * n) {
        s += 1.0 / (j as f64);
    }
    s - (m as f64 - 1.0) / (2.0 * (n as f64))
}

fn linear_regression(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let slope = if sxx > 0.0 { sxy / sxx } else { 0.0 };
    let intercept = my - slope * mx;
    let r2 = if sxx > 0.0 && syy > 0.0 {
        (sxy * sxy) / (sxx * syy)
    } else {
        1.0
    };
    (slope, intercept, r2)
}

/// Qutrit (d = 3) dressed vacuum cluster on {3,4,3,4}:
///   H_UV^(3) = h sum_i (1 - |0><0|_i) + J sum_(i,j) (X_i X_j + X_i^dag X_j^dag)
fn run_qutrit_dressed_vacuum(
    cfg: &Config,
    cox: &mut Coxeter3434,
) -> QutritClusterAudit {
    let n_sites = match cfg.mode {
        RunMode::Smoke => 8usize,
        RunMode::Full => 9usize,
    };
    // Build an induced {3,4,3,4} subgraph of size n_sites (for 8: exact 8-site strip+ends;
    // for 9: 8-site cluster + 1 extra geodesic site attached to right end)
    let (mut docks, _, _) = build_3434_induced_cluster(cox, 8);
    if n_sites == 9 {
        let extra = cox.step_dock(docks[7], 0);
        assert!(!docks.contains(&extra));
        docks.push(extra);
    }
    let mut dock_to_local = HashMap::new();
    for (idx, &d) in docks.iter().enumerate() {
        dock_to_local.insert(d, idx);
    }
    let mut edge_set = HashMap::new();
    for i in 0..n_sites {
        for slot in 0..24 {
            let nb = cox.step_dock(docks[i], slot);
            if let Some(&j) = dock_to_local.get(&nb) {
                let e = if i < j { (i, j) } else { (j, i) };
                edge_set.insert(e, true);
            }
        }
    }
    let mut edges: Vec<(usize, usize)> = edge_set.keys().copied().collect();
    edges.sort();

    let mut pow3 = vec![1usize; n_sites + 1];
    for i in 0..n_sites {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim = pow3[n_sites];
    let h_field = 2.5;
    let j_coup = 0.55;
    let n_threads = cfg.threads;

    let (e0, _e1, psi0, res) = lanczos_ground_state(dim, 75, 0x3434_0003, |v, out| {
        let nt = n_threads.min(dim / 256).max(1);
        let chunk = (dim + nt - 1) / nt;
        thread::scope(|scope| {
            for (tid, out_chunk) in out.chunks_mut(chunk).enumerate() {
                let base = tid * chunk;
                let edges_ref = &edges;
                let pow3_ref = &pow3;
                scope.spawn(move || {
                    for (offset, dst) in out_chunk.iter_mut().enumerate() {
                        let s = base + offset;
                        let mut diag = 0.0;
                        let mut tmp = s;
                        let mut digits = [0usize; 10];
                        for q in 0..n_sites {
                            let d = tmp % 3;
                            digits[q] = d;
                            tmp /= 3;
                            if d != 0 {
                                diag += h_field;
                            }
                        }
                        let mut acc = diag * v[s];
                        for &(u, w) in edges_ref {
                            let du = digits[u];
                            let dw = digits[w];
                            let du_p = (du + 1) % 3;
                            let dw_p = (dw + 1) % 3;
                            let s_p = s + (du_p * pow3_ref[u] + dw_p * pow3_ref[w])
                                - (du * pow3_ref[u] + dw * pow3_ref[w]);
                            let du_m = (du + 2) % 3;
                            let dw_m = (dw + 2) % 3;
                            let s_m = s + (du_m * pow3_ref[u] + dw_m * pow3_ref[w])
                                - (du * pow3_ref[u] + dw * pow3_ref[w]);
                            acc += j_coup * (v[s_p] + v[s_m]);
                        }
                        *dst = acc;
                    }
                });
            }
        });
    });

    // Helper for qutrit bipartite entropy S(A)
    let qutrit_entropy = |subset_a: &[usize]| -> f64 {
        let mut is_a = vec![false; n_sites];
        for &q in subset_a {
            is_a[q] = true;
        }
        let mut a_list = Vec::new();
        let mut b_list = Vec::new();
        for q in 0..n_sites {
            if is_a[q] {
                a_list.push(q);
            } else {
                b_list.push(q);
            }
        }
        let (small, large) = if a_list.len() <= b_list.len() {
            (&a_list, &b_list)
        } else {
            (&b_list, &a_list)
        };
        let ds = 3usize.pow(small.len() as u32);
        let dl = 3usize.pow(large.len() as u32);
        let mut mat = vec![0.0; ds * dl];
        for s in 0..dim {
            let amp = psi0[s];
            if amp == 0.0 {
                continue;
            }
            let mut si = 0usize;
            let mut mult = 1usize;
            for &q in small {
                si += ((s / pow3[q]) % 3) * mult;
                mult *= 3;
            }
            let mut li = 0usize;
            mult = 1usize;
            for &q in large {
                li += ((s / pow3[q]) % 3) * mult;
                mult *= 3;
            }
            mat[si * dl + li] = amp;
        }
        let mut rho = vec![0.0; ds * ds];
        for i in 0..ds {
            for j in i..ds {
                let mut acc = 0.0;
                for k in 0..dl {
                    acc += mat[i * dl + k] * mat[j * dl + k];
                }
                rho[i * ds + j] = acc;
                rho[j * ds + i] = acc;
            }
        }
        let eigs = symmetric_eigenvalues_only(ds, &rho);
        von_neumann_entropy_nats(&eigs)
    };

    // Cuts with boundary |dA| = 1 ({0}), |dA| = 2 ({0, 1, 2}), |dA| = 3 ({0, 1, 3})
    let s_cut_b1 = qutrit_entropy(&[0]);
    let s_cut_b2 = qutrit_entropy(&[0, 1, 2]);
    let s_cut_b3 = qutrit_entropy(&[0, 1, 3]);

    QutritClusterAudit {
        n_sites,
        n_edges: edges.len(),
        hilbert_dim: dim,
        e0_ground: e0,
        lanczos_residual: res,
        s_bare_vacuum: 0.0,
        s_cut_b1,
        s_cut_b2,
        s_cut_b3,
    }
}

struct DarwinismSingleRun {
    unitarity_norm_drift: f64,
    h_sys_nats: f64,
    rho01_teval: f64,
    rho00_teval: f64,
    mutual_info_curve: Vec<f64>,
    fragment_fractions: Vec<f64>,
    complementarity_max_err: f64,
    m_delta_05: usize,
    redundancy_r_delta_05: f64,
    plateau_mean_ratio: f64,
}

/// Core 4th-order Runge-Kutta unitary integrator for
///   H_SE = sum_{k=0}^{N_env-1} g_k sigma_S^z x sigma_{E,k}^x
///        + lambda_E sum_{(u,v) in E_{3434}} sigma_{E,u}^z sigma_{E,v}^z
/// using fine dt = 0.001 (n_steps = 800 at t_eval = 0.80 -> unitarity drift < 1e-12).
fn evolve_darwinism_rk4(
    n_env: usize,
    g_k: &[f64],
    env_edges: &[(usize, usize)],
    lambda_e: f64,
    t_eval: f64,
    n_steps: usize,
    n_threads: usize,
) -> DarwinismSingleRun {
    let n_tot = 1 + n_env; // bit 0 = central system S, bits 1..=n_env = environment docks
    let dim = 1usize << n_tot;

    // Initial product state: ((|0>_S + |1>_S) / sqrt(2)) (x) |0...0>_E
    let mut psi = vec![C64::ZERO; dim];
    psi[0] = C64::new(1.0 / SQRT_2, 0.0);
    psi[1] = C64::new(1.0 / SQRT_2, 0.0);

    // Precompute diagonal intra-environment ZZ energies on the actual {3,4,3,4} adjacency graph
    let mut diag_e = vec![0.0; dim];
    if lambda_e.abs() > 0.0 {
        for s in 0..dim {
            let mut e_zz = 0.0;
            for &(u, v) in env_edges {
                let bu = (s >> (u + 1)) & 1;
                let bv = (s >> (v + 1)) & 1;
                e_zz += if bu == bv { lambda_e } else { -lambda_e };
            }
            diag_e[s] = e_zz;
        }
    }

    let apply_minus_i_h = |inp: &[C64], out: &mut [C64]| {
        let nt = n_threads.min(dim / 256).max(1);
        let chunk = (dim + nt - 1) / nt;
        thread::scope(|scope| {
            for (tid, out_chunk) in out.chunks_mut(chunk).enumerate() {
                let base = tid * chunk;
                let diag_ref = &diag_e;
                scope.spawn(move || {
                    for (offset, dst) in out_chunk.iter_mut().enumerate() {
                        let s = base + offset;
                        let sz = if (s & 1) == 0 { 1.0 } else { -1.0 };
                        let mut h_psi = inp[s].scale(diag_ref[s]);
                        for (k, &gk) in g_k.iter().enumerate() {
                            let flipped = s ^ (1usize << (k + 1));
                            h_psi = h_psi.add(inp[flipped].scale(sz * gk));
                        }
                        // -i * (re + i im) = im - i re
                        *dst = C64::new(h_psi.im, -h_psi.re);
                    }
                });
            }
        });
    };

    let dt = t_eval / (n_steps as f64);
    let mut k1 = vec![C64::ZERO; dim];
    let mut k2 = vec![C64::ZERO; dim];
    let mut k3 = vec![C64::ZERO; dim];
    let mut k4 = vec![C64::ZERO; dim];
    let mut tmp = vec![C64::ZERO; dim];

    for _ in 0..n_steps {
        apply_minus_i_h(&psi, &mut k1);
        for i in 0..dim {
            tmp[i] = psi[i].add(k1[i].scale(0.5 * dt));
        }
        apply_minus_i_h(&tmp, &mut k2);
        for i in 0..dim {
            tmp[i] = psi[i].add(k2[i].scale(0.5 * dt));
        }
        apply_minus_i_h(&tmp, &mut k3);
        for i in 0..dim {
            tmp[i] = psi[i].add(k3[i].scale(dt));
        }
        apply_minus_i_h(&tmp, &mut k4);
        for i in 0..dim {
            let incr = k1[i]
                .add(k2[i].scale(2.0))
                .add(k3[i].scale(2.0))
                .add(k4[i])
                .scale(dt / 6.0);
            psi[i] = psi[i].add(incr);
        }
    }

    let norm_sq: f64 = psi.iter().map(|z| z.norm_sq()).sum();
    let unitarity_norm_drift = (norm_sq - 1.0).abs();

    // Reduced density matrix of system S (bit 0) directly from psi
    let mut rho_s = [C64::ZERO; 4];
    for e_idx in 0..(1usize << n_env) {
        let c0 = psi[e_idx << 1];
        let c1 = psi[(e_idx << 1) | 1];
        rho_s[0] = rho_s[0].add(c0.mul(c0.conj()));
        rho_s[1] = rho_s[1].add(c0.mul(c1.conj()));
        rho_s[2] = rho_s[2].add(c1.mul(c0.conj()));
        rho_s[3] = rho_s[3].add(c1.mul(c1.conj()));
    }
    let rho00_teval = rho_s[0].re;
    let rho01_teval = rho_s[1].norm_sq().sqrt();
    let s_eigs = hermitian_eigenvalues(2, &rho_s);
    let h_sys_nats = von_neumann_entropy_nats(&s_eigs);

    // Helper: entropy of arbitrary bitmask subset of the (1 + n_env)-qubit pure state |psi>
    let subset_entropy = |mask: usize| -> f64 {
        let full_mask = (1usize << n_tot) - 1;
        let comp = full_mask ^ mask;
        let use_mask = if mask.count_ones() <= comp.count_ones() {
            mask
        } else {
            comp
        };
        let mut s_bits = Vec::new();
        let mut l_bits = Vec::new();
        for b in 0..n_tot {
            if ((use_mask >> b) & 1) == 1 {
                s_bits.push(b);
            } else {
                l_bits.push(b);
            }
        }
        let ds = 1usize << s_bits.len();
        let dl = 1usize << l_bits.len();
        if ds == 1 {
            return 0.0;
        }
        let mut mat = vec![C64::ZERO; ds * dl];
        for idx in 0..dim {
            let amp = psi[idx];
            if amp.norm_sq() < 1e-34 {
                continue;
            }
            let mut si = 0usize;
            for (p, &bit) in s_bits.iter().enumerate() {
                si |= ((idx >> bit) & 1) << p;
            }
            let mut li = 0usize;
            for (p, &bit) in l_bits.iter().enumerate() {
                li |= ((idx >> bit) & 1) << p;
            }
            mat[si * dl + li] = amp;
        }
        let mut rho = vec![C64::ZERO; ds * ds];
        for i in 0..ds {
            for j in i..ds {
                let mut acc = C64::ZERO;
                for k in 0..dl {
                    acc = acc.add(mat[i * dl + k].mul(mat[j * dl + k].conj()));
                }
                rho[i * ds + j] = acc;
                rho[j * ds + i] = acc.conj();
            }
        }
        let eigs = hermitian_eigenvalues(ds, &rho);
        von_neumann_entropy_nats(&eigs)
    };

    // Compute exact mutual information curve I(S : F_m) = H(S) + H(F_m) - H(S F_m) for m = 0..=n_env
    let mut mutual_info_curve = Vec::with_capacity(n_env + 1);
    let mut fragment_fractions = Vec::with_capacity(n_env + 1);
    for m in 0..=n_env {
        let f_mask = if m == 0 {
            0usize
        } else {
            ((1usize << m) - 1) << 1
        };
        let sf_mask = f_mask | 1usize;
        let h_f = subset_entropy(f_mask);
        let h_sf = subset_entropy(sf_mask);
        let mi = (h_sys_nats + h_f - h_sf).max(0.0);
        mutual_info_curve.push(mi);
        fragment_fractions.push((m as f64) / (n_env as f64));
    }

    // Verify exact pure-state complementarity I(S:F_m) + I(S:E\F_m) = 2 H(S) using complementary masks
    let mut comp_err = 0.0f64;
    let env_all_mask = ((1usize << n_env) - 1) << 1;
    for m in 1..(n_env / 2) {
        let f_mask = ((1usize << m) - 1) << 1;
        let fc_mask = env_all_mask ^ f_mask;
        let mi_f = mutual_info_curve[m];
        let mi_fc = (h_sys_nats + subset_entropy(fc_mask) - subset_entropy(fc_mask | 1)).max(0.0);
        comp_err = comp_err.max((mi_f + mi_fc - 2.0 * h_sys_nats).abs());
    }

    // Classical redundancy R_delta = N_env / m_delta at delta = 0.05
    let thresh = 0.95 * h_sys_nats;
    let mut m_delta = n_env;
    for m in 1..=n_env {
        if mutual_info_curve[m] >= thresh {
            m_delta = m;
            break;
        }
    }
    let redundancy = (n_env as f64) / (m_delta as f64);

    // Plateau mean ratio I(S:F)/H(S) across m in [m_delta ..= n_env - m_delta]
    let p_lo = m_delta.min(n_env / 2);
    let p_hi = (n_env - p_lo).max(p_lo);
    let mut p_sum = 0.0;
    let mut p_cnt = 0usize;
    for m in p_lo..=p_hi {
        p_sum += mutual_info_curve[m] / h_sys_nats;
        p_cnt += 1;
    }
    let plateau_mean_ratio = p_sum / (p_cnt as f64);

    DarwinismSingleRun {
        unitarity_norm_drift,
        h_sys_nats,
        rho01_teval,
        rho00_teval,
        mutual_info_curve,
        fragment_fractions,
        complementarity_max_err: comp_err,
        m_delta_05: m_delta,
        redundancy_r_delta_05: redundancy,
        plateau_mean_ratio,
    }
}

/// Many-body unitary evolution |Psi(t)> = exp(-i H_SE t) |Psi(0)> via 4th-order Runge-Kutta
/// (fine dt = 0.001, n_steps = 800 -> unitarity drift < 1e-12) for a central system qubit coupled
/// to N_env docks on the ACTUAL {3,4,3,4} induced plaquette-ladder adjacency graph (both J_env = 0.05
/// coupled and J_env = 0.0 uncoupled control).
fn run_quantum_darwinism_size(
    cox: &mut Coxeter3434,
    n_env: usize,
    n_threads: usize,
) -> DarwinismSizeAudit {
    let (_env_docks, env_edges, env_triangles) = build_3434_induced_cluster(cox, n_env);
    assert_eq!(
        env_triangles, 0,
        "{{3,4,3,4}} Darwinism environment cluster must be triangle-free"
    );

    let mut rng = SplitMix64::new(0xDA00_0001u64 ^ (n_env as u64));
    let mut g_k = Vec::with_capacity(n_env);
    for _ in 0..n_env {
        // Couplings centered around 1.0 with mild deterministic shell spread [0.88, 1.12]
        g_k.push(0.88 + 0.24 * rng.next_f64());
    }

    let lambda_e = 0.05;
    let t_eval = 0.80;
    let n_steps = 800usize; // dt = 0.001 -> RK4 norm drift < 1e-12

    let coupled = evolve_darwinism_rk4(n_env, &g_k, &env_edges, lambda_e, t_eval, n_steps, n_threads);
    let ctrl_j0 = evolve_darwinism_rk4(n_env, &g_k, &env_edges, 0.0, t_eval, n_steps, n_threads);

    DarwinismSizeAudit {
        n_env,
        env_edges_count: env_edges.len(),
        env_triangles_count: env_triangles,
        j_env_coupling: lambda_e,
        t_eval,
        unitarity_norm_drift: coupled.unitarity_norm_drift,
        h_sys_nats: coupled.h_sys_nats,
        rho01_t0: 0.5,
        rho01_teval: coupled.rho01_teval,
        rho00_teval: coupled.rho00_teval,
        mutual_info_curve: coupled.mutual_info_curve,
        fragment_fractions: coupled.fragment_fractions,
        complementarity_max_err: coupled.complementarity_max_err,
        m_delta_05: coupled.m_delta_05,
        redundancy_r_delta_05: coupled.redundancy_r_delta_05,
        plateau_mean_ratio: coupled.plateau_mean_ratio,
        j_env_zero_control_unitarity_drift: ctrl_j0.unitarity_norm_drift,
        j_env_zero_control_rho01_teval: ctrl_j0.rho01_teval,
        j_env_zero_control_redundancy_r_delta_05: ctrl_j0.redundancy_r_delta_05,
        j_env_zero_control_plateau_mean_ratio: ctrl_j0.plateau_mean_ratio,
    }
}

/// Qutrit system (d_S = 3) coupled to N_env = 10 environment docks via unitary pointer coupling
/// H = sum_k g_k (J_z^{(S)} x sigma_{E,k}^x), J_z^{(S)} = diag(-1, 0, +1).
/// Evolves the full 3 * 2^10 = 3,072 complex state vector psi and computes rho_S, rho_{F_m},
/// rho_{S F_m}, and exact complementarity I(S:F_m) + I(S:F_m^c) = 2 H(S) directly by partial-tracing psi.
fn run_qutrit_darwinism_check() -> (usize, f64, f64, f64, f64) {
    let n_env = 10usize;
    let d_env = 1usize << n_env;
    let inv_s3 = 1.0 / 3.0f64.sqrt();

    let mut rng = SplitMix64::new(0xDA03_0003);
    let mut thetas = Vec::with_capacity(n_env);
    for _ in 0..n_env {
        thetas.push(0.95 + 0.15 * rng.next_f64());
    }

    // Build full 3 * 2^10 = 3,072 complex state vector via exact unitary exp(-i theta_k (a_S - 1) sigma_{E,k}^x)
    let mut psi = vec![C64::ZERO; 3 * d_env];
    for a in 0..3 {
        let lam = (a as f64) - 1.0;
        for e in 0..d_env {
            let mut amp = C64::new(inv_s3, 0.0);
            for k in 0..n_env {
                let th = lam * thetas[k];
                let factor = if ((e >> k) & 1) == 0 {
                    C64::new(th.cos(), 0.0)
                } else {
                    C64::new(0.0, -th.sin())
                };
                amp = amp.mul(factor);
            }
            psi[a * d_env + e] = amp;
        }
    }
    let norm_sq: f64 = psi.iter().map(|z| z.norm_sq()).sum();
    assert!(
        (norm_sq - 1.0).abs() < 1e-13,
        "qutrit Darwinism state norm drift: {norm_sq}"
    );

    // Direct partial-trace entropy of ANY subsystem (include_s, env_mask) straight from psi:
    // forms the explicit reduced density matrix rho_A = Tr_{A^c}(|psi><psi|) (or its Schmidt dual
    // rho_{A^c} = Tr_A(|psi><psi|) when dim(A) > dim(A^c) so matrix diagonalization stays <= 48x48).
    let direct_psi_entropy = |include_s: bool, env_mask: usize| -> f64 {
        let all_env = (1usize << n_env) - 1;
        let d_sub = (if include_s { 3usize } else { 1usize }) << env_mask.count_ones();
        let comp_mask = all_env ^ env_mask;
        let d_comp = (if !include_s { 3usize } else { 1usize }) << comp_mask.count_ones();
        let (use_s, use_mask, ds, dl) = if d_sub <= d_comp {
            (include_s, env_mask, d_sub, d_comp)
        } else {
            (!include_s, comp_mask, d_comp, d_sub)
        };
        if ds == 1 {
            return 0.0;
        }
        let mut sub_bits = Vec::new();
        let mut comp_bits = Vec::new();
        for k in 0..n_env {
            if ((use_mask >> k) & 1) == 1 {
                sub_bits.push(k);
            } else {
                comp_bits.push(k);
            }
        }
        let sub_env_dim = 1usize << sub_bits.len();
        let comp_env_dim = 1usize << comp_bits.len();
        let mut mat = vec![C64::ZERO; ds * dl];
        for a in 0..3 {
            for e in 0..d_env {
                let amp = psi[a * d_env + e];
                if amp.norm_sq() < 1e-34 {
                    continue;
                }
                let mut si_e = 0usize;
                for (p, &bit) in sub_bits.iter().enumerate() {
                    si_e |= ((e >> bit) & 1) << p;
                }
                let mut li_e = 0usize;
                for (p, &bit) in comp_bits.iter().enumerate() {
                    li_e |= ((e >> bit) & 1) << p;
                }
                let (si, li) = if use_s {
                    (a * sub_env_dim + si_e, li_e)
                } else {
                    (si_e, a * comp_env_dim + li_e)
                };
                mat[si * dl + li] = amp;
            }
        }
        let mut rho = vec![C64::ZERO; ds * ds];
        for i in 0..ds {
            for j in i..ds {
                let mut acc = C64::ZERO;
                for k in 0..dl {
                    acc = acc.add(mat[i * dl + k].mul(mat[j * dl + k].conj()));
                }
                rho[i * ds + j] = acc;
                rho[j * ds + i] = acc.conj();
            }
        }
        von_neumann_entropy_nats(&hermitian_eigenvalues(ds, &rho))
    };

    // Direct 3x3 reduced density matrix rho_S from psi
    let mut rho_s = [C64::ZERO; 9];
    for a in 0..3 {
        for b in 0..3 {
            let mut acc = C64::ZERO;
            for e in 0..d_env {
                acc = acc.add(psi[a * d_env + e].mul(psi[b * d_env + e].conj()));
            }
            rho_s[a * 3 + b] = acc;
        }
    }
    let mut max_off = 0.0f64;
    for a in 0..3 {
        for b in 0..3 {
            if a != b {
                max_off = max_off.max(rho_s[a * 3 + b].norm_sq().sqrt());
            }
        }
    }
    let h_s = von_neumann_entropy_nats(&hermitian_eigenvalues(3, &rho_s));

    // Compute full I(S : F_m) = H(S) + S(rho_{F_m}) - S(rho_{S F_m}) directly by partial-tracing psi
    let all_env = (1usize << n_env) - 1;
    let mut mi_curve = Vec::with_capacity(n_env + 1);
    let mut m_delta = n_env;
    for m in 0..=n_env {
        let f_mask = if m == 0 { 0usize } else { (1usize << m) - 1 };
        let s_f = direct_psi_entropy(false, f_mask);
        let s_sf = direct_psi_entropy(true, f_mask);
        let mi = (h_s + s_f - s_sf).max(0.0);
        if m >= 1 && m_delta == n_env && mi >= 0.95 * h_s {
            m_delta = m;
        }
        mi_curve.push(mi);
    }

    // Verify exact global pure-state complementarity I(S : F_m) + I(S : F_m^c) = 2 H(S) directly on psi
    let mut comp_err = 0.0f64;
    for m in 1..(n_env / 2) {
        let f_mask = (1usize << m) - 1;
        let fc_mask = all_env ^ f_mask;
        let mi_fc = (h_s + direct_psi_entropy(false, fc_mask) - direct_psi_entropy(true, fc_mask))
            .max(0.0);
        comp_err = comp_err.max((mi_curve[m] + mi_fc - 2.0 * h_s).abs());
    }

    let r_delta = (n_env as f64) / (m_delta as f64);
    (n_env, h_s, max_off, comp_err, r_delta)
}

/// Negative control: Haar-random scrambled pure state on (1 + N_env) qubits -> anti-Darwinian (R_delta <= 2).
fn run_haar_scrambled_control(n_env: usize) -> (Vec<f64>, f64) {
    let n_tot = 1 + n_env;
    let dim = 1usize << n_tot;
    let mut rng = SplitMix64::new(0xBAD5_C4ABu64 ^ (n_env as u64));
    let mut psi = vec![C64::ZERO; dim];
    let mut nsq = 0.0;
    for z in &mut psi {
        *z = C64::new(rng.next_normal(), rng.next_normal());
        nsq += z.norm_sq();
    }
    let inv = 1.0 / nsq.sqrt();
    for z in &mut psi {
        *z = z.scale(inv);
    }

    let subset_entropy = |mask: usize| -> f64 {
        let full_mask = (1usize << n_tot) - 1;
        let comp = full_mask ^ mask;
        let use_mask = if mask.count_ones() <= comp.count_ones() {
            mask
        } else {
            comp
        };
        let mut s_bits = Vec::new();
        let mut l_bits = Vec::new();
        for b in 0..n_tot {
            if ((use_mask >> b) & 1) == 1 {
                s_bits.push(b);
            } else {
                l_bits.push(b);
            }
        }
        let ds = 1usize << s_bits.len();
        let dl = 1usize << l_bits.len();
        if ds == 1 {
            return 0.0;
        }
        let mut mat = vec![C64::ZERO; ds * dl];
        for idx in 0..dim {
            let mut si = 0usize;
            for (p, &bit) in s_bits.iter().enumerate() {
                si |= ((idx >> bit) & 1) << p;
            }
            let mut li = 0usize;
            for (p, &bit) in l_bits.iter().enumerate() {
                li |= ((idx >> bit) & 1) << p;
            }
            mat[si * dl + li] = psi[idx];
        }
        let mut rho = vec![C64::ZERO; ds * ds];
        for i in 0..ds {
            for j in i..ds {
                let mut acc = C64::ZERO;
                for k in 0..dl {
                    acc = acc.add(mat[i * dl + k].mul(mat[j * dl + k].conj()));
                }
                rho[i * ds + j] = acc;
                rho[j * ds + i] = acc.conj();
            }
        }
        von_neumann_entropy_nats(&hermitian_eigenvalues(ds, &rho))
    };

    let h_s = subset_entropy(1usize);
    let mut curve = Vec::with_capacity(n_env + 1);
    let mut m_delta = n_env;
    for m in 0..=n_env {
        let f_mask = if m == 0 {
            0usize
        } else {
            ((1usize << m) - 1) << 1
        };
        let mi = (h_s + subset_entropy(f_mask) - subset_entropy(f_mask | 1)).max(0.0);
        if m >= 1 && m_delta == n_env && mi >= 0.95 * h_s {
            m_delta = m;
        }
        curve.push(mi);
    }
    let redundancy = (n_env as f64) / (m_delta as f64);
    (curve, redundancy)
}

fn run_part2_dressed_vacuum_darwinism(cfg: &Config, cox: &mut Coxeter3434) -> Part2Result {
    let cluster_sizes: Vec<usize> = match cfg.mode {
        RunMode::Smoke => vec![8, 10, 12],
        RunMode::Full => vec![10, 12, 14, 16],
    };

    let h_field = 2.2;
    let j_coup = 0.65;
    let gamma = 0.25;
    let mut spin_clusters = Vec::with_capacity(cluster_sizes.len());

    for &n_sites in &cluster_sizes {
        let (_docks, edges, triangles) = build_3434_induced_cluster(cox, n_sites);
        assert_eq!(triangles, 0, "{{3,4,3,4}} induced cluster must be triangle-free");
        let dim = 1usize << n_sites;
        let max_iters = if n_sites <= 12 { 85 } else { 110 };
        let (e0, e1, psi0, residual) = lanczos_ground_state(
            dim,
            max_iters,
            0xB060_0001u64 ^ (n_sites as u64),
            |v, out| spin_h_matvec(n_sites, &edges, h_field, j_coup, gamma, v, out, cfg.threads),
        );

        let k_strip = (n_sites - 2) / 2;
        let mut cuts = Vec::new();
        // Cut 1: single leaf end-dock -> |A| = 1, |dA| = 1
        let mut cut_defs: Vec<(String, usize)> = vec![("leaf_b1".to_string(), 1usize << 0)];

        // Fixed-boundary |dA| = 2 vertical cuts at increasing volume |A| = 3, 5, ...
        let mut fixed_b2_entropies = Vec::new();
        for m in 1..=(k_strip / 2) {
            let mut mask = 1usize << 0;
            for x in 0..m {
                mask |= (1usize << (1 + 2 * x)) | (1usize << (1 + 2 * x + 1));
            }
            cut_defs.push((format!("vert_vol{}_b2", 1 + 2 * m), mask));
        }

        // Increasing-boundary horizontal/stepped cuts |dA| = 3 ..= k_strip + 1
        // Subset {left_end (0), top(0), top(1), ..., top(r-1)} for r = 2..=k_strip:
        //   has |A| = r + 1 and |dA| = r (rungs) + 1 (right rail link) = r + 1!
        for r in 2..=k_strip {
            let mut mask = 1usize << 0;
            for x in 0..r {
                mask |= 1usize << (1 + 2 * x);
            }
            cut_defs.push((format!("rail_b{}", r + 1), mask));
        }

        let mut xs_area = Vec::new();
        let mut ys_area = Vec::new();
        for (label, mask) in cut_defs {
            let vol_a = mask.count_ones() as usize;
            let b_edges = count_cut_edges(&edges, mask);
            let s_dressed = qubit_bipartite_entropy(n_sites, &psi0, mask);
            let s_page = page_entropy_ref(vol_a, n_sites);
            if label.starts_with("vert_") {
                fixed_b2_entropies.push(s_dressed);
            }
            // Use one canonical cut per boundary size for clean linear area-law regression
            if !label.starts_with("vert_") || label == "vert_vol3_b2" {
                xs_area.push(b_edges as f64);
                ys_area.push(s_dressed);
            }
            cuts.push(AreaLawCutPoint {
                cut_label: label,
                vol_a,
                boundary_edges: b_edges,
                s_bare_vacuum: 0.0,
                s_dressed_vacuum: s_dressed,
                s_page_volume_ref: s_page,
            });
        }
        let (slope, intercept, r2) = linear_regression(&xs_area, &ys_area);
        let b2_min = fixed_b2_entropies
            .iter()
            .copied()
            .fold(f64::INFINITY, f64::min);
        let b2_max = fixed_b2_entropies
            .iter()
            .copied()
            .fold(f64::NEG_INFINITY, f64::max);
        let fixed_boundary_b2_spread = if fixed_b2_entropies.len() >= 2 {
            (b2_max - b2_min) / b2_max.max(1e-12)
        } else {
            0.0
        };

        spin_clusters.push(SpinClusterAudit {
            n_sites,
            n_edges: edges.len(),
            triangles_count: triangles,
            hilbert_dim: dim,
            e0_ground: e0,
            e1_excited: e1,
            spectral_gap: e1 - e0,
            lanczos_residual: residual,
            area_law_slope: slope,
            area_law_intercept: intercept,
            area_law_r2: r2,
            fixed_boundary_b2_spread,
            cuts,
        });
    }

    let qutrit_cluster = run_qutrit_dressed_vacuum(cfg, cox);

    let env_sizes: Vec<usize> = match cfg.mode {
        RunMode::Smoke => vec![8, 10, 12],
        RunMode::Full => vec![8, 10, 12],
    };
    let mut darwinism_sizes = Vec::with_capacity(env_sizes.len());
    for &n_env in &env_sizes {
        darwinism_sizes.push(run_quantum_darwinism_size(cox, n_env, cfg.threads));
    }

    let (
        qutrit_sys_n_env,
        qutrit_sys_h_nats,
        qutrit_sys_max_offdiag_teval,
        qutrit_sys_complementarity_err,
        qutrit_sys_redundancy_r_delta_05,
    ) = run_qutrit_darwinism_check();

    let haar_n_env = match cfg.mode {
        RunMode::Smoke => 8usize,
        RunMode::Full => 10usize,
    };
    let (haar_scrambled_mi_curve, haar_scrambled_redundancy_r_delta_05) =
        run_haar_scrambled_control(haar_n_env);

    Part2Result {
        spin_clusters,
        qutrit_cluster,
        darwinism_sizes,
        qutrit_sys_n_env,
        qutrit_sys_h_nats,
        qutrit_sys_max_offdiag_teval,
        qutrit_sys_complementarity_err,
        qutrit_sys_redundancy_r_delta_05,
        haar_scrambled_n_env: haar_n_env,
        haar_scrambled_mi_curve,
        haar_scrambled_redundancy_r_delta_05,
    }
}

// =================================================================================================
// PART 3: AB INITIO 18-POINT ISOTROPIC 3D Z^3 + FCC SYMANZIK STENCIL & ATOMIC / H_2 CHEMISTRY
//         (NIST CODATA 2022)
// =================================================================================================

struct HydrogenGridLevel {
    n_grid: usize,
    e_1s_symanzik_ha: f64,
    e_1s_symanzik_err: f64,
    e_1s_z3_ha: f64,
    e_1s_z3_err: f64,
}

struct HeliumCiLevel {
    l_max: usize,
    basis_dim: usize,
    energy_ha: f64,
    energy_ev: f64,
    rel_err_vs_nist: f64,
}

struct H2CurvePoint {
    r_a0: f64,
    e_singlet_ha: f64,
    e_triplet_ha: f64,
}

struct Part3Result {
    method_disclosure: String,
    // 3A: 18-Point Isotropic 3D Z^3 + FCC Symanzik Laplacian & 1D Log-Radial Hydrogen + Dirac FS
    iso18_3d_laplacian_halving_ratio: f64,
    z3_3d_laplacian_halving_ratio: f64,
    h_grid_levels: Vec<HydrogenGridLevel>,
    h_radial_symanzik_halving_ratio: f64,
    h_radial_order2_halving_ratio: f64,
    h_e1s_ev: f64,
    h_e2s_ev: f64,
    h_e2p_ev: f64,
    h_1s_rel_err_vs_ry: f64,
    h_1s_virial_t_over_neg_e: f64,
    h_1s_virial_v_over_2e: f64,
    h_2p_inv_r3_expectation: f64,
    h_dirac_fs_leading_ev: f64,
    h_dirac_fs_exact_ev: f64,
    h_dirac_fs_exact_ghz: f64,
    h_dirac_fs_qed_recoil_ghz: f64,
    h_dirac_fs_rel_err_vs_nist: f64,
    // 3B: Helium Ab Initio 2-Electron Ground State (1D Log-Radial HF/CI & Hylleraas)
    he_hf_ha: f64,
    he_hf_ev: f64,
    he_ci_levels: Vec<HeliumCiLevel>,
    he_hylleraas_terms: usize,
    he_hylleraas_ha: f64,
    he_hylleraas_ev: f64,
    he_hylleraas_rel_err_vs_nist: f64,
    he_correlation_ha: f64,
    he_correlation_ev: f64,
    // 3C: H_2 Covalent Bonding vs Triplet Antibonding Control (Prolate-Spheroidal JC + HL)
    h2_self_test_overlap_err: f64,
    h2_self_test_vee_5_8_err: f64,
    h2_basis_dim_singlet: usize,
    h2_basis_dim_triplet: usize,
    h2_r_eq_a0: f64,
    h2_r_eq_angstrom: f64,
    h2_e_min_ha: f64,
    h2_d_e_ev: f64,
    h2_zpe_ev: f64,
    h2_d_0_ev: f64,
    h2_r_eq_rel_err_vs_nist: f64,
    h2_d_e_rel_err_vs_nist: f64,
    h2_d_0_rel_err_vs_nist: f64,
    h2_triplet_strictly_repulsive: bool,
    h2_triplet_min_above_dissoc_ha: f64,
    h2_curve: Vec<H2CurvePoint>,
}

/// 18-point isotropic 3D Z^3 + FCC Symanzik O(a^4) Laplacian (w_1 = 1/3 axial, w_2 = 1/6 FCC
/// face-diagonals, Richardson-improved to O(a^4)) vs cubic 6-point Z^3 O(a^2) Laplacian,
/// tested directly on smooth 3D Hydrogen 1s wavefunction exp(-r) at off-origin lattice points.
fn test_3d_iso18_symanzik_laplacian() -> (f64, f64) {
    let psi = |x: f64, y: f64, z: f64| -> f64 { (-(x * x + y * y + z * z).sqrt()).exp() };
    let exact_lap = |x: f64, y: f64, z: f64| -> f64 {
        let r = (x * x + y * y + z * z).sqrt();
        (1.0 - 2.0 / r) * (-r).exp()
    };
    let s1 = |x: f64, y: f64, z: f64, a: f64| -> f64 {
        psi(x + a, y, z)
            + psi(x - a, y, z)
            + psi(x, y + a, z)
            + psi(x, y - a, z)
            + psi(x, y, z + a)
            + psi(x, y, z - a)
            - 6.0 * psi(x, y, z)
    };
    let s2_fcc = |x: f64, y: f64, z: f64, a: f64| -> f64 {
        let mut sum = 0.0;
        for &sa in &[-a, a] {
            for &sb in &[-a, a] {
                sum += psi(x + sa, y + sb, z);
                sum += psi(x + sa, y, z + sb);
                sum += psi(x, y + sa, z + sb);
            }
        }
        sum - 12.0 * psi(x, y, z)
    };
    let lap_iso = |x: f64, y: f64, z: f64, a: f64| -> f64 {
        ((1.0 / 3.0) * s1(x, y, z, a) + (1.0 / 6.0) * s2_fcc(x, y, z, a)) / (a * a)
    };
    let lap_iso18_sym = |x: f64, y: f64, z: f64, a: f64| -> f64 {
        (4.0 / 3.0) * lap_iso(x, y, z, a) - (1.0 / 3.0) * lap_iso(x, y, z, 2.0 * a)
    };
    let lap_z3 = |x: f64, y: f64, z: f64, a: f64| -> f64 { s1(x, y, z, a) / (a * a) };

    let pts = [
        (1.2, 0.7, 0.4),
        (0.9, 1.1, 0.8),
        (1.5, 0.5, 1.0),
        (0.8, 0.8, 1.3),
    ];
    let mut err_iso18 = [0.0; 2];
    let mut err_z3 = [0.0; 2];
    for (idx, &a) in [0.10, 0.05].iter().enumerate() {
        for &(x, y, z) in &pts {
            let ex = exact_lap(x, y, z);
            err_iso18[idx] += (lap_iso18_sym(x, y, z, a) - ex).powi(2);
            err_z3[idx] += (lap_z3(x, y, z, a) - ex).powi(2);
        }
        err_iso18[idx] = err_iso18[idx].sqrt();
        err_z3[idx] = err_z3[idx].sqrt();
    }
    (err_iso18[0] / err_iso18[1], err_z3[0] / err_z3[1])
}

/// Banded solver for symmetric pentadiagonal linear system M x = b (bandwidth 2, diagonals d0, d1, d2)
/// using exact Gaussian elimination with partial pivoting inside bandwidth 4.
fn solve_pentadiagonal(d0: &[f64], d1: &[f64], d2: &[f64], rhs: &[f64]) -> Vec<f64> {
    let n = d0.len();
    let mut b = rhs.to_vec();
    let mut u_rows = vec![[0.0f64; 5]; n];
    // Sliding window of 3 active rows aligned to column k:
    let mut win = [[0.0f64; 5]; 3];
    let mut wb = [0.0f64; 3];
    let load_row = |i: usize, col_base: usize| -> [f64; 5] {
        let mut r = [0.0; 5];
        if i < n {
            for off in 0..5 {
                let col = col_base + off;
                if col >= n {
                    break;
                }
                if col == i {
                    r[off] = d0[i];
                } else if col + 1 == i {
                    r[off] = d1[col];
                } else if col == i + 1 {
                    r[off] = d1[i];
                } else if col + 2 == i {
                    r[off] = d2[col];
                } else if col == i + 2 {
                    r[off] = d2[i];
                }
            }
        }
        r
    };
    for r in 0..3 {
        win[r] = load_row(r, 0);
        wb[r] = if r < n { b[r] } else { 0.0 };
    }

    for k in 0..n {
        let max_r = (n - k).min(3);
        let mut piv = 0;
        let mut best = win[0][0].abs();
        for r in 1..max_r {
            if win[r][0].abs() > best {
                best = win[r][0].abs();
                piv = r;
            }
        }
        if piv != 0 {
            win.swap(0, piv);
            wb.swap(0, piv);
        }
        let diag = win[0][0];
        assert!(diag.abs() > 1e-30, "singular pentadiagonal matrix");
        u_rows[k] = win[0];
        b[k] = wb[0];

        for r in 1..max_r {
            let fac = win[r][0] / diag;
            for c in 1..5 {
                win[r][c - 1] = win[r][c] - fac * win[0][c];
            }
            win[r][4] = 0.0;
            wb[r] -= fac * wb[0];
        }
        // Shift window up by 1 and load row k + 3 aligned to column k + 1
        win[0] = win[1];
        wb[0] = wb[1];
        win[1] = win[2];
        wb[1] = wb[2];
        if k + 3 < n {
            win[2] = load_row(k + 3, k + 1);
            wb[2] = b[k + 3];
        } else {
            win[2] = [0.0; 5];
            wb[2] = 0.0;
        }
    }

    let mut x = vec![0.0; n];
    for k in (0..n).rev() {
        let mut s = b[k];
        for c in 1..5 {
            if k + c < n {
                s -= u_rows[k][c] * x[k + c];
            }
        }
        x[k] = s / u_rows[k][0];
    }
    x
}

/// Solve discrete radial Hydrogen eigenvalue on log-grid x = ln(r) in [x_min, x_max]:
///   -y'' + [(l + 1/2)^2 - 2 Z e^x] y = 2 E e^{2x} y
/// using either 5-point O(h^4) Symanzik stencil (`order4 = true`) or 3-point O(h^2) stencil (`order4 = false`).
/// Returns (E_ha, y_vec, x_vec, h, residual, node_count).
fn solve_hydrogen_radial(
    n_grid: usize,
    z_nuc: f64,
    l: usize,
    n_principal: usize,
    order4: bool,
) -> (f64, Vec<f64>, Vec<f64>, f64, f64, usize) {
    let x_min = -20.0;
    let x_max = 4.6;
    let h = (x_max - x_min) / ((n_grid + 1) as f64);
    let inv_h2 = 1.0 / (h * h);
    let l_half_sq = (l as f64 + 0.5).powi(2);

    let mut xs = Vec::with_capacity(n_grid);
    let mut b_diag = Vec::with_capacity(n_grid);
    let mut v_diag = Vec::with_capacity(n_grid);
    for j in 0..n_grid {
        let x = x_min + ((j + 1) as f64) * h;
        let r = x.exp();
        xs.push(x);
        b_diag.push(2.0 * r * r);
        v_diag.push(l_half_sq - 2.0 * z_nuc * r);
    }

    let (c0, c1, c2) = if order4 {
        (30.0 / 12.0 * inv_h2, -16.0 / 12.0 * inv_h2, 1.0 / 12.0 * inv_h2)
    } else {
        (2.0 * inv_h2, -1.0 * inv_h2, 0.0)
    };

    let mut a0 = vec![0.0; n_grid];
    let a1 = vec![c1; n_grid.saturating_sub(1)];
    let a2 = vec![c2; n_grid.saturating_sub(2)];
    for j in 0..n_grid {
        a0[j] = c0 + v_diag[j];
    }

    let mut e_est = -(z_nuc * z_nuc) / (2.0 * (n_principal as f64).powi(2)) * 1.0005;
    // Initial guess: smooth analytic hydrogenic envelope
    let mut y = vec![0.0; n_grid];
    for j in 0..n_grid {
        let r = xs[j].exp();
        let poly = if n_principal == 2 && l == 0 {
            1.0 - 0.5 * z_nuc * r
        } else {
            1.0
        };
        y[j] = r.powf(l as f64 + 0.5) * poly * (-z_nuc * r / (n_principal as f64)).exp();
    }
    let normalize_b = |v: &mut [f64]| {
        let mut s = 0.0;
        for j in 0..n_grid {
            s += v[j] * v[j] * b_diag[j];
        }
        let inv = 1.0 / s.sqrt();
        for x in v.iter_mut() {
            *x *= inv;
        }
    };
    normalize_b(&mut y);

    let mut d0 = vec![0.0; n_grid];
    for iter in 0..14 {
        let shift = if iter < 3 {
            -(z_nuc * z_nuc) / (2.0 * (n_principal as f64).powi(2)) * 1.0002
        } else {
            e_est
        };
        for j in 0..n_grid {
            d0[j] = a0[j] - shift * b_diag[j];
        }
        let rhs: Vec<f64> = (0..n_grid).map(|j| b_diag[j] * y[j]).collect();
        y = solve_pentadiagonal(&d0, &a1, &a2, &rhs);
        normalize_b(&mut y);
        // Compute Rayleigh quotient <y|A|y> / <y|B|y>
        let mut num = 0.0;
        for j in 0..n_grid {
            let mut ay = a0[j] * y[j];
            if j >= 1 {
                ay += a1[j - 1] * y[j - 1];
            }
            if j + 1 < n_grid {
                ay += a1[j] * y[j + 1];
            }
            if j >= 2 {
                ay += a2[j - 2] * y[j - 2];
            }
            if j + 2 < n_grid {
                ay += a2[j] * y[j + 2];
            }
            num += y[j] * ay;
        }
        let delta = (num - e_est).abs();
        e_est = num;
        if iter >= 4 && delta < 1e-14 {
            break;
        }
    }

    // Residual and Sturm node count
    let y_max = y.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
    let mut res_sq = 0.0;
    let mut b_sq = 0.0;
    let mut nodes = 0usize;
    let mut prev_sign = 0i32;
    for j in 0..n_grid {
        let mut ay = a0[j] * y[j];
        if j >= 1 {
            ay += a1[j - 1] * y[j - 1];
        }
        if j + 1 < n_grid {
            ay += a1[j] * y[j + 1];
        }
        if j >= 2 {
            ay += a2[j - 2] * y[j - 2];
        }
        if j + 2 < n_grid {
            ay += a2[j] * y[j + 2];
        }
        let by = b_diag[j] * y[j];
        res_sq += (ay - e_est * by).powi(2);
        b_sq += by * by;
        if y[j].abs() > 1e-6 * y_max {
            let sgn = if y[j] > 0.0 { 1 } else { -1 };
            if prev_sign != 0 && sgn != prev_sign {
                nodes += 1;
            }
            prev_sign = sgn;
        }
    }

    (e_est, y, xs, h, (res_sq / b_sq).sqrt(), nodes)
}

/// Helium discrete radial Hartree-Fock + Partial-Wave Full CI (l_max = 0..4) + Hylleraas check.
fn solve_helium_ab_initio(
    cfg: &Config,
) -> (f64, Vec<HeliumCiLevel>, usize, f64) {
    // 1. Discrete radial Hartree-Fock on log-grid x = ln(r)
    let n_r = match cfg.mode {
        RunMode::Smoke => 280usize,
        RunMode::Full => 420usize,
    };
    let x_min = -22.0;
    let x_max = 3.6;
    let h = (x_max - x_min) / ((n_r + 1) as f64);
    let inv_h2 = 1.0 / (h * h);
    let xs: Vec<f64> = (0..n_r).map(|j| x_min + ((j + 1) as f64) * h).collect();
    let rs: Vec<f64> = xs.iter().map(|&x| x.exp()).collect();

    // Poisson potential Y_k(r_i) = int_0^{r_i} (r'^k / r_i^{k+1}) f(r') dr' + int_{r_i}^inf (r_i^k / r'^{k+1}) f(r') dr'
    // on the discrete x = ln(r) grid (dr' = r' dx):
    let compute_yk = |k: usize, f_r: &[f64]| -> Vec<f64> {
        let mut pref = vec![0.0; n_r];
        let mut acc = 0.0;
        for i in 0..n_r {
            let w_i = f_r[i] * rs[i].powi(k as i32 + 1) * h;
            if i == 0 {
                acc += 0.5 * w_i;
            } else {
                let w_prev = f_r[i - 1] * rs[i - 1].powi(k as i32 + 1) * h;
                acc += 0.5 * (w_prev + w_i);
            }
            pref[i] = acc;
        }
        let mut suff = vec![0.0; n_r];
        let mut sacc = 0.0;
        for i in (0..n_r).rev() {
            let w_i = f_r[i] * rs[i].powi(-(k as i32)) * h;
            if i + 1 == n_r {
                sacc += 0.5 * w_i;
            } else {
                let w_next = f_r[i + 1] * rs[i + 1].powi(-(k as i32)) * h;
                sacc += 0.5 * (w_next + w_i);
            }
            suff[i] = sacc;
        }
        let mut yk = vec![0.0; n_r];
        for i in 0..n_r {
            yk[i] = pref[i] / rs[i].powi(k as i32 + 1) + suff[i] * rs[i].powi(k as i32);
        }
        yk
    };

    // Self-consistent discrete radial HF for He (Z = 2)
    let mut phi_hf: Vec<f64> = rs.iter().map(|&r| r * (-1.6875 * r).exp()).collect();
    let norm_radial = |u: &mut [f64]| {
        let mut s = 0.0;
        for i in 0..n_r {
            s += u[i] * u[i] * rs[i] * h;
        }
        let inv = 1.0 / s.sqrt();
        for x in u.iter_mut() {
            *x *= inv;
        }
    };
    norm_radial(&mut phi_hf);

    let c0 = 30.0 / 12.0 * inv_h2;
    let c1 = -16.0 / 12.0 * inv_h2;
    let c2 = 1.0 / 12.0 * inv_h2;
    let a1 = vec![c1; n_r - 1];
    let a2 = vec![c2; n_r - 2];
    let mut e_hf = 0.0;
    for _scf in 0..25 {
        let rho: Vec<f64> = phi_hf.iter().map(|&u| u * u).collect();
        let v_h = compute_yk(0, &rho);
        // Solve Fock eigenproblem: (-y'' + [1/4 - 2 (2 - r V_H(r)) r]) y = 2 eps r^2 y
        let mut y: Vec<f64> = (0..n_r).map(|i| phi_hf[i] / rs[i].sqrt()).collect();
        let b_diag: Vec<f64> = rs.iter().map(|&r| 2.0 * r * r).collect();
        let a0: Vec<f64> = (0..n_r)
            .map(|i| c0 + 0.25 - 2.0 * (2.0 - rs[i] * v_h[i]) * rs[i])
            .collect();
        let mut eps = -0.918;
        for it in 0..8 {
            let shift = if it < 2 { -0.918 } else { eps };
            let d0: Vec<f64> = (0..n_r).map(|i| a0[i] - shift * b_diag[i]).collect();
            let rhs: Vec<f64> = (0..n_r).map(|i| b_diag[i] * y[i]).collect();
            y = solve_pentadiagonal(&d0, &a1, &a2, &rhs);
            let mut nb = 0.0;
            for i in 0..n_r {
                nb += y[i] * y[i] * b_diag[i];
            }
            let inv = 1.0 / nb.sqrt();
            for v in &mut y {
                *v *= inv;
            }
            let mut num = 0.0;
            for j in 0..n_r {
                let mut ay = a0[j] * y[j];
                if j >= 1 {
                    ay += a1[j - 1] * y[j - 1];
                }
                if j + 1 < n_r {
                    ay += a1[j] * y[j + 1];
                }
                if j >= 2 {
                    ay += a2[j - 2] * y[j - 2];
                }
                if j + 2 < n_r {
                    ay += a2[j] * y[j + 2];
                }
                num += y[j] * ay;
            }
            eps = num;
        }
        let mut next_phi: Vec<f64> = (0..n_r).map(|i| y[i] * rs[i].sqrt()).collect();
        norm_radial(&mut next_phi);
        let mut ov_sign = 0.0;
        for i in 0..n_r {
            ov_sign += phi_hf[i] * next_phi[i] * rs[i] * h;
        }
        if ov_sign < 0.0 {
            for v in &mut next_phi {
                *v = -*v;
            }
        }
        for i in 0..n_r {
            phi_hf[i] = 0.5 * phi_hf[i] + 0.5 * next_phi[i];
        }
        norm_radial(&mut phi_hf);
        // E_HF = 2 eps - J_11
        let rho_new: Vec<f64> = phi_hf.iter().map(|&u| u * u).collect();
        let v_h_new = compute_yk(0, &rho_new);
        let mut j11 = 0.0;
        for i in 0..n_r {
            j11 += rho_new[i] * v_h_new[i] * rs[i] * h;
        }
        e_hf = 2.0 * eps - j11;
    }

    // 2. 1D Log-Radial O(h^4) Symanzik Partial-Wave Full CI (l_max = 0..4)
    //    Sturmian Laguerre radial orbitals r^{l+1} L_n^{(2l+2)}(2 zeta_l r) exp(-zeta_l r)
    //    orthonormalized directly on the 1D log-radial grid, with 1-electron O(h^4) Symanzik
    //    kinetic+nuclear integrals and discrete Poisson two-electron Slater integrals R^k.
    let l_max_total = 4usize;
    let n_rad = match cfg.mode {
        RunMode::Smoke => 8usize,
        RunMode::Full => 10usize,
    };
    let zetas = [2.0, 3.2, 4.4, 5.6, 6.8];

    // Associated Laguerre polynomial L_n^(alpha)(t)
    let laguerre = |n: usize, alpha: f64, t: f64| -> f64 {
        if n == 0 {
            return 1.0;
        }
        let mut l0 = 1.0;
        let mut l1 = 1.0 + alpha - t;
        for k in 1..n {
            let kf = k as f64;
            let l2 = ((2.0 * kf + 1.0 + alpha - t) * l1 - (kf + alpha) * l0) / (kf + 1.0);
            l0 = l1;
            l1 = l2;
        }
        l1
    };

    // Build orthonormal radial orbitals phi[l][n][i] and 1-electron Hamiltonian h1[l][a][b]
    let mut orbitals: Vec<Vec<Vec<f64>>> = Vec::with_capacity(l_max_total + 1);
    let mut h1_mats: Vec<Vec<Vec<f64>>> = Vec::with_capacity(l_max_total + 1);

    for l in 0..=l_max_total {
        let zeta = zetas[l];
        let mut basis_l: Vec<Vec<f64>> = Vec::with_capacity(n_rad);
        for n in 0..n_rad {
            let mut u = vec![0.0; n_r];
            for i in 0..n_r {
                let r = rs[i];
                let t = 2.0 * zeta * r;
                u[i] = r.powi(l as i32 + 1) * laguerre(n, (2 * l + 2) as f64, t) * (-zeta * r).exp();
            }
            // Gram-Schmidt orthonormalize on discrete radial grid int u_a u_b dr
            for _pass in 0..2 {
                for prev in &basis_l {
                    let mut dot = 0.0;
                    for i in 0..n_r {
                        dot += prev[i] * u[i] * rs[i] * h;
                    }
                    for i in 0..n_r {
                        u[i] -= dot * prev[i];
                    }
                }
            }
            norm_radial(&mut u);
            basis_l.push(u);
        }

        // Compute 1-electron discrete O(h^4) Symanzik matrix elements h1[a][b]:
        //   int u_a (-1/2 u_b'' + (l(l+1)/(2r^2) - 2/r) u_b) dr
        //   In log coordinate y = u / sqrt(r):
        //   = (1/2) int y_a (-y_b'' + ((l+1/2)^2 - 4 r) y_b) dx
        let l_half = l as f64 + 0.5;
        let l_half_sq = l_half * l_half;
        let ghost_decay = (-l_half * h).exp();
        let ys: Vec<Vec<f64>> = basis_l
            .iter()
            .map(|u| (0..n_r).map(|i| u[i] / rs[i].sqrt()).collect())
            .collect();
        let mut h1 = vec![vec![0.0; n_rad]; n_rad];
        for b in 0..n_rad {
            let yb = &ys[b];
            let ym1 = yb[0] * ghost_decay;
            let ym2 = ym1 * ghost_decay;
            let mut hyb = vec![0.0; n_r];
            for j in 0..n_r {
                let mut val = (c0 + l_half_sq - 4.0 * rs[j]) * yb[j];
                val += c1 * if j >= 1 { yb[j - 1] } else { ym1 };
                if j + 1 < n_r {
                    val += c1 * yb[j + 1];
                }
                val += c2 * if j >= 2 {
                    yb[j - 2]
                } else if j == 1 {
                    ym1
                } else {
                    ym2
                };
                if j + 2 < n_r {
                    val += c2 * yb[j + 2];
                }
                hyb[j] = 0.5 * val;
            }
            for a in 0..=b {
                let ya = &ys[a];
                let mut acc = 0.0;
                for j in 0..n_r {
                    acc += ya[j] * hyb[j] * h;
                }
                h1[a][b] = acc;
                h1[b][a] = acc;
            }
        }
        orbitals.push(basis_l);
        h1_mats.push(h1);
    }

    // Exact angular coupling coefficients c_ang(l, l', k) = (1/2) sqrt((2l+1)(2l'+1)) int_{-1}^1 P_l P_k P_{l'} dx
    let (gl_x, gl_w) = gauss_legendre(16);
    let eval_p = |deg: usize, x: f64| -> f64 {
        if deg == 0 {
            return 1.0;
        }
        if deg == 1 {
            return x;
        }
        let mut p0 = 1.0;
        let mut p1 = x;
        for m in 1..deg {
            let mf = m as f64;
            let p2 = ((2.0 * mf + 1.0) * x * p1 - mf * p0) / (mf + 1.0);
            p0 = p1;
            p1 = p2;
        }
        p1
    };
    let mut ang_coeff = vec![vec![vec![0.0; 2 * l_max_total + 1]; l_max_total + 1]; l_max_total + 1];
    for l1 in 0..=l_max_total {
        for l2 in 0..=l_max_total {
            let pref = 0.5 * (((2 * l1 + 1) * (2 * l2 + 1)) as f64).sqrt();
            for k in (l1.abs_diff(l2))..=(l1 + l2) {
                if (l1 + l2 + k) % 2 != 0 {
                    continue;
                }
                let mut sum = 0.0;
                for i in 0..gl_x.len() {
                    let x = gl_x[i];
                    sum += gl_w[i] * eval_p(l1, x) * eval_p(k, x) * eval_p(l2, x);
                }
                ang_coeff[l1][l2][k] = pref * sum;
            }
        }
    }

    // Precompute Y_k potentials for all pairs (l1, a; l2, c) and allowed multipoles k
    // Since k runs in |l1 - l2|..=l1+l2 with parity, store Y_k(l1, l2, k, a, c) -> Vec<f64> of length n_r
    let mut yk_cache: HashMap<(usize, usize, usize, usize, usize), Vec<f64>> = HashMap::new();
    for l1 in 0..=l_max_total {
        for l2 in l1..=l_max_total {
            for k in (l2 - l1)..=(l1 + l2) {
                if (l1 + l2 + k) % 2 != 0 {
                    continue;
                }
                for a in 0..n_rad {
                    for c in 0..n_rad {
                        let mut prod = vec![0.0; n_r];
                        for i in 0..n_r {
                            prod[i] = orbitals[l1][a][i] * orbitals[l2][c][i];
                        }
                        let yk = compute_yk(k, &prod);
                        yk_cache.insert((l1, l2, k, a, c), yk);
                    }
                }
            }
        }
    }

    // Build full singlet ^1S CI basis (l, a, b) with a <= b
    let mut configs: Vec<(usize, usize, usize)> = Vec::new();
    for l in 0..=l_max_total {
        for a in 0..n_rad {
            for b in a..n_rad {
                configs.push((l, a, b));
            }
        }
    }
    let dim_all = configs.len();

    // Parallel assembly of symmetric full-CI Hamiltonian matrix H_CI (dim_all x dim_all)
    let mut h_ci_all = vec![0.0; dim_all * dim_all];
    let row_results: Vec<(usize, Vec<f64>)> = thread::scope(|scope| {
        let nt = cfg.threads.min(dim_all).max(1);
        let chunk = (dim_all + nt - 1) / nt;
        let mut handles = Vec::new();
        for tid in 0..nt {
            let start = tid * chunk;
            let end = (start + chunk).min(dim_all);
            let cfg_ref = &configs;
            let orb_ref = &orbitals;
            let h1_ref = &h1_mats;
            let ang_ref = &ang_coeff;
            let yk_ref = &yk_cache;
            let rs_ref = &rs;
            handles.push(scope.spawn(move || {
                let mut local = Vec::with_capacity(end.saturating_sub(start));
                for p in start..end {
                    let (l1, a, b) = cfg_ref[p];
                    let norm_p = if a == b { 0.5 } else { 1.0 / SQRT_2 };
                    let mut row = vec![0.0; dim_all - p];
                    for q in p..dim_all {
                        let (l2, c, d) = cfg_ref[q];
                        let norm_q = if c == d { 0.5 } else { 1.0 / SQRT_2 };
                        let mut val = 0.0;
                        // 1-electron part (diagonal in l)
                        if l1 == l2 {
                            let h1 = &h1_ref[l1];
                            let mut t1 = 0.0;
                            if b == d {
                                t1 += h1[a][c];
                            }
                            if a == c {
                                t1 += h1[b][d];
                            }
                            if b == c {
                                t1 += h1[a][d];
                            }
                            if a == d {
                                t1 += h1[b][c];
                            }
                            // Symmetrized factor: <ab + ba | h1 + h2 | cd + dc> = 2 * (...)
                            val += 2.0 * norm_p * norm_q * t1;
                        }
                        // 2-electron part: <ab + ba | V_12 | cd + dc> = 2 * (<ab|V|cd> + <ab|V|dc>)
                        let mut v2 = 0.0;
                        let (lo_l, hi_l, swapped) = if l1 <= l2 {
                            (l1, l2, false)
                        } else {
                            (l2, l1, true)
                        };
                        for k in (hi_l - lo_l)..=(l1 + l2) {
                            if (l1 + l2 + k) % 2 != 0 {
                                continue;
                            }
                            let c_ang = ang_ref[l1][l2][k];
                            if c_ang.abs() < 1e-15 {
                                continue;
                            }
                            // Direct term R^k(a,b; c,d) = int u_{l1,a}(r) u_{l2,c}(r) Y_k(b,d; r) dr
                            let key_bd = if !swapped {
                                (lo_l, hi_l, k, b, d)
                            } else {
                                (lo_l, hi_l, k, d, b)
                            };
                            let yk_bd = &yk_ref[&key_bd];
                            let mut rk_dir = 0.0;
                            for i in 0..n_r {
                                rk_dir += orb_ref[l1][a][i] * orb_ref[l2][c][i] * yk_bd[i] * rs_ref[i] * h;
                            }
                            // Exchange term R^k(a,b; d,c)
                            let key_bc = if !swapped {
                                (lo_l, hi_l, k, b, c)
                            } else {
                                (lo_l, hi_l, k, c, b)
                            };
                            let yk_bc = &yk_ref[&key_bc];
                            let mut rk_exc = 0.0;
                            for i in 0..n_r {
                                rk_exc += orb_ref[l1][a][i] * orb_ref[l2][d][i] * yk_bc[i] * rs_ref[i] * h;
                            }
                            v2 += c_ang * (rk_dir + rk_exc);
                        }
                        val += 2.0 * norm_p * norm_q * v2;
                        row[q - p] = val;
                    }
                    local.push((p, row));
                }
                local
            }));
        }
        let mut all = Vec::with_capacity(dim_all);
        for hnd in handles {
            all.extend(hnd.join().expect("He CI row thread"));
        }
        all
    });
    for (p, row) in row_results {
        for (off, &val) in row.iter().enumerate() {
            let q = p + off;
            h_ci_all[p * dim_all + q] = val;
            h_ci_all[q * dim_all + p] = val;
        }
    }

    // Diagonalize cumulative partial-wave subspaces l_max = 0, 1, 2, 3, 4
    let pairs_per_l = n_rad * (n_rad + 1) / 2;
    let mut he_ci_levels = Vec::with_capacity(l_max_total + 1);
    for l_max in 0..=l_max_total {
        let sub_dim = (l_max + 1) * pairs_per_l;
        let mut sub_h = vec![0.0; sub_dim * sub_dim];
        for i in 0..sub_dim {
            for j in 0..sub_dim {
                sub_h[i * sub_dim + j] = h_ci_all[i * dim_all + j];
            }
        }
        let eigs = symmetric_eigenvalues_only(sub_dim, &sub_h);
        let e_ha = eigs[0];
        he_ci_levels.push(HeliumCiLevel {
            l_max,
            basis_dim: sub_dim,
            energy_ha: e_ha,
            energy_ev: e_ha * HARTREE_EV,
            rel_err_vs_nist: (e_ha - NIST_HE_EXACT_HA).abs() / NIST_HE_EXACT_HA.abs(),
        });
    }

    // 3. Exact Hylleraas Explicit-r_{12} Variational Cross-Check
    //    Basis: phi_{i,j,k}(s,t,u) = exp(-zeta s) s^i t^{2j} u^k with s = r1+r2, t = r1-r2, u = r12.
    //    Exact closed-form Hylleraas integral:
    //      J(p, q, r; alpha) = int_0^inf ds int_0^s du int_0^u dt exp(-alpha s) s^p t^q u^r
    //        = (p + q + r + 2)! / (alpha^{p + q + r + 3} * (q + 1) * (q + r + 2))   [for even q >= 0]
    let hyll_omega = match cfg.mode {
        RunMode::Smoke => 4usize,
        RunMode::Full => 5usize,
    };
    let mut terms: Vec<(usize, usize, usize)> = Vec::new();
    for total in 0..=hyll_omega {
        for i in 0..=total {
            for j2 in (0..=(total - i)).step_by(2) {
                let k = total - i - j2;
                terms.push((i, j2 / 2, k));
            }
        }
    }
    let nh = terms.len();
    let zeta: f64 = 1.82;
    let alpha: f64 = 2.0 * zeta;
    let mut fact = vec![1.0f64; 32];
    for n in 1..32 {
        fact[n] = fact[n - 1] * (n as f64);
    }
    // int_0^inf ds int_0^s du int_0^u dt exp(-alpha s) s^p t^q u^r (exact for even q >= 0, p,r >= 0)
    let j_int = |p: i32, q: i32, r: i32| -> f64 {
        if p < 0 || q < 0 || r < 0 || (q % 2 != 0) {
            return 0.0;
        }
        let deg = (p + q + r + 2) as usize;
        fact[deg] / (alpha.powi(deg as i32 + 1) * ((q + 1) as f64) * ((q + r + 2) as f64))
    };

    // In Hylleraas coordinates (s, t, u) with volume element dV = u (s^2 - t^2) ds dt du (ignoring 2 pi^2):
    //   Overlap: <a | b> = int u (s^2 - t^2) phi_a phi_b
    //   Potential: V = -4 Z s / (s^2 - t^2) + 1/u -> V * dV = (-4 Z s u + (s^2 - t^2)) phi_a phi_b
    //   Kinetic (exact symmetric Hylleraas gradient identity):
    //     T * dV = u(s^2 - t^2) [ a_s b_s + a_t b_t + a_u b_u ]
    //              + s(u^2 - t^2) [ a_s b_u + a_u b_s ]
    //              + t(s^2 - u^2) [ a_t b_u + a_u b_t ]
    //   where a_s = d phi_a / ds, a_t = d phi_a / dt, a_u = d phi_a / du!
    let mut s_hyll = vec![0.0; nh * nh];
    let mut h_hyll = vec![0.0; nh * nh];
    let z_he = 2.0;

    for a in 0..nh {
        let (ia, ja, ka) = terms[a];
        let (ia_i, qa_i, ka_i) = (ia as i32, (2 * ja) as i32, ka as i32);
        // Derivative pieces: (coeff, dp, dq, dr) for d/ds, d/dt, d/du
        let ds_a = [
            (ia_i as f64, ia_i - 1, qa_i, ka_i),
            (-zeta, ia_i, qa_i, ka_i),
        ];
        let dt_a = (qa_i as f64, ia_i, qa_i - 1, ka_i);
        let du_a = (ka_i as f64, ia_i, qa_i, ka_i - 1);

        for b in a..nh {
            let (ib, jb, kb) = terms[b];
            let (ib_i, qb_i, kb_i) = (ib as i32, (2 * jb) as i32, kb as i32);
            let ds_b = [
                (ib_i as f64, ib_i - 1, qb_i, kb_i),
                (-zeta, ib_i, qb_i, kb_i),
            ];
            let dt_b = (qb_i as f64, ib_i, qb_i - 1, kb_i);
            let du_b = (kb_i as f64, ib_i, qb_i, kb_i - 1);

            let p = ia_i + ib_i;
            let q = qa_i + qb_i;
            let r = ka_i + kb_i;

            let ov = j_int(p + 2, q, r + 1) - j_int(p, q + 2, r + 1);
            let pot = -4.0 * z_he * j_int(p + 1, q, r + 1) + j_int(p + 2, q, r) - j_int(p, q + 2, r);

            let mut kin = 0.0;
            // u(s^2 - t^2) a_s b_s
            for &(ca, pa, qa, ra) in &ds_a {
                if ca == 0.0 {
                    continue;
                }
                for &(cb, pb, qb, rb) in &ds_b {
                    if cb == 0.0 {
                        continue;
                    }
                    let pp = pa + pb;
                    let qq = qa + qb;
                    let rr = ra + rb;
                    kin += ca * cb * (j_int(pp + 2, qq, rr + 1) - j_int(pp, qq + 2, rr + 1));
                }
            }
            // u(s^2 - t^2) a_t b_t
            if dt_a.0 != 0.0 && dt_b.0 != 0.0 {
                let pp = dt_a.1 + dt_b.1;
                let qq = dt_a.2 + dt_b.2;
                let rr = dt_a.3 + dt_b.3;
                kin += dt_a.0 * dt_b.0 * (j_int(pp + 2, qq, rr + 1) - j_int(pp, qq + 2, rr + 1));
            }
            // u(s^2 - t^2) a_u b_u
            if du_a.0 != 0.0 && du_b.0 != 0.0 {
                let pp = du_a.1 + du_b.1;
                let qq = du_a.2 + du_b.2;
                let rr = du_a.3 + du_b.3;
                kin += du_a.0 * du_b.0 * (j_int(pp + 2, qq, rr + 1) - j_int(pp, qq + 2, rr + 1));
            }
            // s(u^2 - t^2) (a_s b_u + a_u b_s)
            if du_b.0 != 0.0 {
                for &(ca, pa, qa, ra) in &ds_a {
                    if ca == 0.0 {
                        continue;
                    }
                    let pp = pa + du_b.1;
                    let qq = qa + du_b.2;
                    let rr = ra + du_b.3;
                    kin += ca * du_b.0 * (j_int(pp + 1, qq, rr + 2) - j_int(pp + 1, qq + 2, rr));
                }
            }
            if du_a.0 != 0.0 {
                for &(cb, pb, qb, rb) in &ds_b {
                    if cb == 0.0 {
                        continue;
                    }
                    let pp = du_a.1 + pb;
                    let qq = du_a.2 + qb;
                    let rr = du_a.3 + rb;
                    kin += du_a.0 * cb * (j_int(pp + 1, qq, rr + 2) - j_int(pp + 1, qq + 2, rr));
                }
            }
            // t(s^2 - u^2) (a_t b_u + a_u b_t)
            if dt_a.0 != 0.0 && du_b.0 != 0.0 {
                let pp = dt_a.1 + du_b.1;
                let qq = dt_a.2 + du_b.2;
                let rr = dt_a.3 + du_b.3;
                kin += dt_a.0 * du_b.0 * (j_int(pp + 2, qq + 1, rr) - j_int(pp, qq + 1, rr + 2));
            }
            if du_a.0 != 0.0 && dt_b.0 != 0.0 {
                let pp = du_a.1 + dt_b.1;
                let qq = du_a.2 + dt_b.2;
                let rr = du_a.3 + dt_b.3;
                kin += du_a.0 * dt_b.0 * (j_int(pp + 2, qq + 1, rr) - j_int(pp, qq + 1, rr + 2));
            }

            s_hyll[a * nh + b] = ov;
            s_hyll[b * nh + a] = ov;
            h_hyll[a * nh + b] = kin + pot;
            h_hyll[b * nh + a] = kin + pot;
        }
    }
    let e_hylleraas = generalized_symmetric_min_eigen(nh, &h_hyll, &s_hyll, 1e-12);

    (e_hf, he_ci_levels, nh, e_hylleraas)
}

// =================================================================================================
// PART 3C: H_2 AB INITIO PROLATE-SPHEROIDAL JAMES-COOLIDGE + HEITLER-LONDON SOLVER
// =================================================================================================

/// Evaluate P_l(xi), Q_l(xi), P_l^{(1)}(xi) = sqrt(xi^2-1) P_l'(xi),
/// and Q_l^{(1)}(xi) = -sqrt(xi^2-1) Q_l'(xi) for xi > 1 and l = 0..=l_max to machine precision.
fn legendre_pq_gt1(xi: f64, l_max: usize) -> (Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>) {
    let mut p = vec![0.0; l_max + 1];
    p[0] = 1.0;
    if l_max >= 1 {
        p[1] = xi;
    }
    for l in 1..l_max {
        let lf = l as f64;
        p[l + 1] = ((2.0 * lf + 1.0) * xi * p[l] - lf * p[l - 1]) / (lf + 1.0);
    }

    // Exact Q_0(xi) = 0.5 ln((xi+1)/(xi-1)) = atanh(1/xi) (cancellation-free for all xi > 1!)
    let q0 = (1.0 / xi).atanh();

    // Backward Miller recurrence for Q_l(xi)
    let l_start = l_max + 36;
    let mut q_back = vec![0.0; l_start + 2];
    q_back[l_start] = 1e-200;
    for l in (1..=l_start).rev() {
        let lf = l as f64;
        q_back[l - 1] = ((2.0 * lf + 1.0) * xi * q_back[l] - (lf + 1.0) * q_back[l + 1]) / lf;
        if q_back[l - 1].abs() > 1e150 {
            let s = 1e-150;
            for v in q_back.iter_mut().skip(l - 1) {
                *v *= s;
            }
        }
    }
    let scale_q = q0 / q_back[0];
    let mut q = vec![0.0; l_max + 1];
    for l in 0..=l_max {
        q[l] = q_back[l] * scale_q;
    }

    let rho = (xi * xi - 1.0).max(0.0).sqrt();
    // P_l^{(1)}(xi) = sqrt(xi^2 - 1) P_l'(xi) via stable forward recurrence:
    //   l P_{l+1}^{(1)} = (2l+1) xi P_l^{(1)} - (l+1) P_{l-1}^{(1)}
    let mut p1 = vec![0.0; l_max + 1];
    if l_max >= 1 {
        p1[1] = rho;
    }
    if l_max >= 2 {
        p1[2] = 3.0 * xi * rho;
    }
    for l in 2..l_max {
        let lf = l as f64;
        p1[l + 1] = ((2.0 * lf + 1.0) * xi * p1[l] - (lf + 1.0) * p1[l - 1]) / lf;
    }

    // Q_l^{(1)}(xi) = -sqrt(xi^2 - 1) Q_l'(xi) > 0 via backward recurrence normalized by exact Q_1^{(1)}!
    // Q_1^{(1)}(xi) = (xi - (xi^2 - 1) Q_0(xi)) / sqrt(xi^2 - 1); for xi > 8 use convergent series
    //   xi - (xi^2 - 1) atanh(1/xi) = sum_{k=0}^inf 2 / ((2k+1)(2k+3) xi^{2k+1})!
    let q1_1 = if xi > 8.0 {
        let inv_xi = 1.0 / xi;
        let inv_xi2 = inv_xi * inv_xi;
        let mut s = 0.0;
        let mut pwr = inv_xi;
        for k in 0..16 {
            let kf = k as f64;
            s += 2.0 * pwr / ((2.0 * kf + 1.0) * (2.0 * kf + 3.0));
            pwr *= inv_xi2;
        }
        s / rho
    } else {
        (xi - (xi * xi - 1.0) * q0) / rho
    };

    let mut q1_back = vec![0.0; l_start + 2];
    q1_back[l_start] = 1e-200;
    for l in (2..=l_start).rev() {
        let lf = l as f64;
        q1_back[l - 1] = ((2.0 * lf + 1.0) * xi * q1_back[l] - lf * q1_back[l + 1]) / (lf + 1.0);
        if q1_back[l - 1].abs() > 1e150 {
            let s = 1e-150;
            for v in q1_back.iter_mut().skip(l - 1) {
                *v *= s;
            }
        }
    }
    let scale_q1 = q1_1 / q1_back[1];
    let mut q1 = vec![0.0; l_max + 1];
    for l in 1..=l_max {
        q1[l] = q1_back[l] * scale_q1;
    }

    (p, q, p1, q1)
}

/// Associated Legendre P_l(eta) and P_l^{(1)}(eta) = sqrt(1 - eta^2) P_l'(eta) on [-1, 1].
fn legendre_p_eta(eta: f64, l_max: usize) -> (Vec<f64>, Vec<f64>) {
    let mut p = vec![0.0; l_max + 1];
    p[0] = 1.0;
    if l_max >= 1 {
        p[1] = eta;
    }
    for l in 1..l_max {
        let lf = l as f64;
        p[l + 1] = ((2.0 * lf + 1.0) * eta * p[l] - lf * p[l - 1]) / (lf + 1.0);
    }
    let rho = (1.0 - eta * eta).max(0.0).sqrt();
    let mut p1 = vec![0.0; l_max + 1];
    if l_max >= 1 {
        p1[1] = rho;
    }
    if l_max >= 2 {
        p1[2] = 3.0 * eta * rho;
    }
    for l in 2..l_max {
        let lf = l as f64;
        p1[l + 1] = ((2.0 * lf + 1.0) * eta * p1[l] - (lf + 1.0) * p1[l - 1]) / lf;
    }
    (p, p1)
}

struct ProlateIntegralTable {
    l_max: usize,
    gammas: Vec<f64>,
    a_tab: Vec<f64>,                   // A(m) = int_1^inf xi^m exp(-2 alpha xi) dxi
    b0_tab: Vec<Vec<f64>>,             // [g_idx][j] = int_{-1}^1 eta^j exp(-gamma eta) deta
    bl_tab: Vec<Vec<Vec<f64>>>,        // [g_idx][l][j] = int_{-1}^1 eta^j exp(-gamma eta) P_l(eta) deta
    cl_tab: Vec<Vec<Vec<f64>>>,        // [g_idx][l][j] = int_{-1}^1 eta^j exp(-gamma eta) sqrt(1-eta^2) P_l^(1)(eta) deta
    h0_tab: Vec<Vec<Vec<f64>>>,        // [l][m][n] = int int xi1^m xi2^n exp(-2a(xi1+xi2)) P_l(xi_<) Q_l(xi_>)
    h1_tab: Vec<Vec<Vec<f64>>>,        // [l][m][n] = int int xi1^m xi2^n rho1 rho2 exp(-2a(xi1+xi2)) P_l^(1)(xi_<) Q_l^(1)(xi_>)
}

impl ProlateIntegralTable {
    fn build(alpha: f64, beta: f64, l_max: usize, m_max: usize, j_max: usize, n_panels: usize) -> Self {
        let two_alpha = 2.0 * alpha;
        // Exact recurrence for A(m) = int_1^inf xi^m exp(-2 alpha xi) dxi
        let mut a_tab = vec![0.0; m_max + 3];
        a_tab[0] = (-two_alpha).exp() / two_alpha;
        for m in 1..a_tab.len() {
            a_tab[m] = ((-two_alpha).exp() + (m as f64) * a_tab[m - 1]) / two_alpha;
        }

        // Distinct gamma values: 0, +beta, -beta, +2*beta, -2*beta
        let gammas = if beta.abs() < 1e-14 {
            vec![0.0]
        } else {
            vec![0.0, beta, -beta, 2.0 * beta, -2.0 * beta]
        };
        let ng = gammas.len();

        // 32-point Gauss-Legendre on [-1, 1] for B_0, B_l, C_l
        let (gl_e, gl_ew) = gauss_legendre(32);
        let mut b0_tab = vec![vec![0.0; j_max + 1]; ng];
        let mut bl_tab = vec![vec![vec![0.0; j_max + 1]; l_max + 1]; ng];
        let mut cl_tab = vec![vec![vec![0.0; j_max + 1]; l_max + 1]; ng];

        for (ig, &gam) in gl_e.iter().enumerate() {
            let eta = gam;
            let wt = gl_ew[ig];
            let (p_eta, p1_eta) = legendre_p_eta(eta, l_max);
            let rho_eta = (1.0 - eta * eta).max(0.0).sqrt();
            let mut eta_pow = vec![1.0; j_max + 1];
            for j in 1..=j_max {
                eta_pow[j] = eta_pow[j - 1] * eta;
            }
            for (g_idx, &gamma) in gammas.iter().enumerate() {
                let w_g = wt * (-gamma * eta).exp();
                for j in 0..=j_max {
                    let ej = w_g * eta_pow[j];
                    b0_tab[g_idx][j] += ej;
                    for l in 0..=l_max {
                        bl_tab[g_idx][l][j] += ej * p_eta[l];
                    }
                    let ej_r = ej * rho_eta;
                    for l in 1..=l_max {
                        cl_tab[g_idx][l][j] += ej_r * p1_eta[l];
                    }
                }
            }
        }

        // Composite panel + exact intra-panel triangular quadrature for H_l^{(0)} and H_l^{(1)}
        // Substitution xi = cosh(u^2), u in [0, u_max], dxi = 2 u sinh(u^2) du
        // Choose u_max such that 2 alpha (cosh(u_max^2) - 1) >= 42 -> exp(-42) < 6e-19
        let xi_max = 1.0 + 42.0 / two_alpha;
        let u_max = xi_max.acosh().sqrt();
        let du = u_max / (n_panels as f64);

        let (gl8_x, gl8_w) = gauss_legendre(8);
        let (gl6_x, gl6_w) = gauss_legendre(6);

        let mut panel_p0 = vec![vec![vec![0.0; m_max + 1]; l_max + 1]; n_panels];
        let mut panel_q0 = vec![vec![vec![0.0; m_max + 1]; l_max + 1]; n_panels];
        let mut panel_p1 = vec![vec![vec![0.0; m_max + 1]; l_max + 1]; n_panels];
        let mut panel_q1 = vec![vec![vec![0.0; m_max + 1]; l_max + 1]; n_panels];

        let mut h0_tab = vec![vec![vec![0.0; m_max + 1]; m_max + 1]; l_max + 1];
        let mut h1_tab = vec![vec![vec![0.0; m_max + 1]; m_max + 1]; l_max + 1];

        for p_idx in 0..n_panels {
            let ua = (p_idx as f64) * du;
            let ub = ua + du;
            let mid = 0.5 * (ua + ub);
            let half = 0.5 * (ub - ua);

            for g in 0..8 {
                let u = mid + half * gl8_x[g];
                let wt = half * gl8_w[g];
                let u2 = u * u;
                let xi = u2.cosh();
                let rho = u2.sinh();
                let dxi_du = 2.0 * u * rho;
                let w_exp = wt * dxi_du * (-two_alpha * xi).exp();
                let (p_v, q_v, p1_v, q1_v) = legendre_pq_gt1(xi, l_max);

                let mut xi_pow = vec![1.0; m_max + 1];
                for m in 1..=m_max {
                    xi_pow[m] = xi_pow[m - 1] * xi;
                }
                for l in 0..=l_max {
                    let wp0 = w_exp * p_v[l];
                    let wq0 = w_exp * q_v[l];
                    for m in 0..=m_max {
                        panel_p0[p_idx][l][m] += wp0 * xi_pow[m];
                        panel_q0[p_idx][l][m] += wq0 * xi_pow[m];
                    }
                    if l >= 1 {
                        let wp1 = w_exp * rho * p1_v[l];
                        let wq1 = w_exp * rho * q1_v[l];
                        for m in 0..=m_max {
                            panel_p1[p_idx][l][m] += wp1 * xi_pow[m];
                            panel_q1[p_idx][l][m] += wq1 * xi_pow[m];
                        }
                    }
                }

                // Exact intra-panel triangular integral: ua <= u1 <= u (= u2) <= ub
                // Mapped via u1 = ua + (u - ua) * (0.5 + 0.5 * gl6_x[i])
                let span1 = u - ua;
                let mut inner_p0 = vec![vec![0.0; m_max + 1]; l_max + 1];
                let mut inner_p1 = vec![vec![0.0; m_max + 1]; l_max + 1];
                for i1 in 0..6 {
                    let u1 = ua + span1 * (0.5 + 0.5 * gl6_x[i1]);
                    let w1 = 0.5 * span1 * gl6_w[i1];
                    let u1_2 = u1 * u1;
                    let xi1 = u1_2.cosh();
                    let rho1 = u1_2.sinh();
                    let w1_exp = w1 * (2.0 * u1 * rho1) * (-two_alpha * xi1).exp();
                    let (p_v1, _, p1_v1, _) = legendre_pq_gt1(xi1, l_max);
                    let mut xi1_pow = vec![1.0; m_max + 1];
                    for m in 1..=m_max {
                        xi1_pow[m] = xi1_pow[m - 1] * xi1;
                    }
                    for l in 0..=l_max {
                        let wp0 = w1_exp * p_v1[l];
                        for m in 0..=m_max {
                            inner_p0[l][m] += wp0 * xi1_pow[m];
                        }
                        if l >= 1 {
                            let wp1 = w1_exp * rho1 * p1_v1[l];
                            for m in 0..=m_max {
                                inner_p1[l][m] += wp1 * xi1_pow[m];
                            }
                        }
                    }
                }
                // Accumulate BOTH triangles (u1 < u2 and u2 < u1) symmetrically
                for l in 0..=l_max {
                    let wq0 = w_exp * q_v[l];
                    for m in 0..=m_max {
                        for n in 0..=m_max {
                            let term = inner_p0[l][m] * wq0 * xi_pow[n]
                                + inner_p0[l][n] * wq0 * xi_pow[m];
                            h0_tab[l][m][n] += term;
                        }
                    }
                    if l >= 1 {
                        let wq1 = w_exp * rho * q1_v[l];
                        for m in 0..=m_max {
                            for n in 0..=m_max {
                                let term = inner_p1[l][m] * wq1 * xi_pow[n]
                                    + inner_p1[l][n] * wq1 * xi_pow[m];
                                h1_tab[l][m][n] += term;
                            }
                        }
                    }
                }
            }
        }

        // Cross-panel terms p < q (completely smooth, exact separation!)
        for l in 0..=l_max {
            for p_idx in 0..n_panels {
                for q_idx in (p_idx + 1)..n_panels {
                    for m in 0..=m_max {
                        let pp_m = panel_p0[p_idx][l][m];
                        let pq_m = panel_q0[q_idx][l][m];
                        for n in 0..=m_max {
                            h0_tab[l][m][n] += pp_m * panel_q0[q_idx][l][n]
                                + panel_p0[p_idx][l][n] * pq_m;
                        }
                    }
                    if l >= 1 {
                        for m in 0..=m_max {
                            let pp_m = panel_p1[p_idx][l][m];
                            let pq_m = panel_q1[q_idx][l][m];
                            for n in 0..=m_max {
                                h1_tab[l][m][n] += pp_m * panel_q1[q_idx][l][n]
                                    + panel_p1[p_idx][l][n] * pq_m;
                            }
                        }
                    }
                }
            }
        }

        Self {
            l_max,
            gammas,
            a_tab,
            b0_tab,
            bl_tab,
            cl_tab,
            h0_tab,
            h1_tab,
        }
    }

    fn gamma_idx(&self, g: f64) -> usize {
        for (idx, &v) in self.gammas.iter().enumerate() {
            if (v - g).abs() < 1e-11 {
                return idx;
            }
        }
        panic!("unexpected gamma value {g} not in table");
    }

    /// Elementary integral I_0 = int xi1^m xi2^n eta1^j eta2^k exp(-2a(xi1+xi2) - g1 eta1 - g2 eta2)
    #[inline]
    fn elem(&self, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        if m < 0 || n < 0 || j < 0 || k < 0 {
            return 0.0;
        }
        self.a_tab[m as usize]
            * self.a_tab[n as usize]
            * self.b0_tab[g1][j as usize]
            * self.b0_tab[g2][k as usize]
    }

    /// Neumann m=0 integral W_0 = int xi1^m xi2^n eta1^j eta2^k exp(...) * <1/u>_phi
    fn w0(&self, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        if m < 0 || n < 0 || j < 0 || k < 0 {
            return 0.0;
        }
        let (mu, nu, ju, ku) = (m as usize, n as usize, j as usize, k as usize);
        let mut s = 0.0;
        for l in 0..=self.l_max {
            let b1 = self.bl_tab[g1][l][ju];
            let b2 = self.bl_tab[g2][l][ku];
            if b1.abs() < 1e-16 || b2.abs() < 1e-16 {
                continue;
            }
            s += (2 * l + 1) as f64 * b1 * b2 * self.h0_tab[l][mu][nu];
        }
        s
    }

    /// Neumann m=1 integral W_1 = int xi1^m xi2^n eta1^j eta2^k rho1 rho2 exp(...) * <cos(dphi)/u>_phi
    fn w1(&self, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        if m < 0 || n < 0 || j < 0 || k < 0 {
            return 0.0;
        }
        let (mu, nu, ju, ku) = (m as usize, n as usize, j as usize, k as usize);
        let mut s = 0.0;
        for l in 1..=self.l_max {
            let c1 = self.cl_tab[g1][l][ju];
            let c2 = self.cl_tab[g2][l][ku];
            if c1.abs() < 1e-16 || c2.abs() < 1e-16 {
                continue;
            }
            let ll1 = (l * (l + 1)) as f64;
            s += ((2 * l + 1) as f64 / (ll1 * ll1)) * c1 * c2 * self.h1_tab[l][mu][nu];
        }
        s
    }

    /// Integral with factor u = u^2 / u (averaged over delta_phi):
    ///   u = (xi1^2 + xi2^2 + eta1^2 + eta2^2 - 2 - 2 xi1 xi2 eta1 eta2)/u - 2 rho1 rho2 cos(dphi)/u
    fn u_plus1(&self, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        if m < 0 || n < 0 || j < 0 || k < 0 {
            return 0.0;
        }
        self.w0(m + 2, n, j, k, g1, g2)
            + self.w0(m, n + 2, j, k, g1, g2)
            + self.w0(m, n, j + 2, k, g1, g2)
            + self.w0(m, n, j, k + 2, g1, g2)
            - 2.0 * self.w0(m, n, j, k, g1, g2)
            - 2.0 * self.w0(m + 1, n + 1, j + 1, k + 1, g1, g2)
            - 2.0 * self.w1(m, n, j, k, g1, g2)
    }

    /// Integral with factor u^2 averaged over delta_phi (purely elementary, cos(dphi) integrates to 0):
    fn u_plus2(&self, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        if m < 0 || n < 0 || j < 0 || k < 0 {
            return 0.0;
        }
        self.elem(m + 2, n, j, k, g1, g2)
            + self.elem(m, n + 2, j, k, g1, g2)
            + self.elem(m, n, j + 2, k, g1, g2)
            + self.elem(m, n, j, k + 2, g1, g2)
            - 2.0 * self.elem(m, n, j, k, g1, g2)
            - 2.0 * self.elem(m + 1, n + 1, j + 1, k + 1, g1, g2)
    }

    /// Helper: integral with J1 J2 = (xi1^2 - eta1^2)(xi2^2 - eta2^2) and u^pow (pow in {-1, 0, 1, 2})
    fn with_j1j2(&self, pow_u: i32, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        let eval = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            match pow_u {
                -1 => self.w0(mm, nn, jj, kk, g1, g2),
                0 => self.elem(mm, nn, jj, kk, g1, g2),
                1 => self.u_plus1(mm, nn, jj, kk, g1, g2),
                2 => self.u_plus2(mm, nn, jj, kk, g1, g2),
                _ => unreachable!(),
            }
        };
        eval(m + 2, n + 2, j, k)
            - eval(m + 2, n, j, k + 2)
            - eval(m, n + 2, j + 2, k)
            + eval(m, n, j + 2, k + 2)
    }

    /// Helper: integral with J2 = (xi2^2 - eta2^2) and u^pow (for electron-1 kinetic terms)
    fn with_j2(&self, pow_u: i32, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        let eval = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            match pow_u {
                -1 => self.w0(mm, nn, jj, kk, g1, g2),
                0 => self.elem(mm, nn, jj, kk, g1, g2),
                1 => self.u_plus1(mm, nn, jj, kk, g1, g2),
                2 => self.u_plus2(mm, nn, jj, kk, g1, g2),
                _ => unreachable!(),
            }
        };
        eval(m, n + 2, j, k) - eval(m, n, j, k + 2)
    }

    /// Helper: integral with J1 = (xi1^2 - eta1^2) and u^pow (for electron-2 kinetic terms)
    fn with_j1(&self, pow_u: i32, m: i32, n: i32, j: i32, k: i32, g1: usize, g2: usize) -> f64 {
        let eval = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            match pow_u {
                -1 => self.w0(mm, nn, jj, kk, g1, g2),
                0 => self.elem(mm, nn, jj, kk, g1, g2),
                1 => self.u_plus1(mm, nn, jj, kk, g1, g2),
                2 => self.u_plus2(mm, nn, jj, kk, g1, g2),
                _ => unreachable!(),
            }
        };
        eval(m + 2, n, j, k) - eval(m, n, j + 2, k)
    }
}

#[derive(Clone, Copy)]
struct ProlateMono {
    coeff: f64,
    m: i32,
    n: i32,
    j: i32,
    k: i32,
    p: u8, // 0 or 1 (power of u = 2 r_{12}/R)
    b1: f64,
    b2: f64,
}

/// Evaluate exact (S, T, V_ne, V_ee) between two single prolate-spheroidal monomials.
fn prolate_mono_matrix_el(
    tab: &ProlateIntegralTable,
    r_nuc: f64,
    alpha: f64,
    a: ProlateMono,
    b: ProlateMono,
) -> (f64, f64, f64, f64) {
    let g1 = tab.gamma_idx(a.b1 + b.b1);
    let g2 = tab.gamma_idx(a.b2 + b.b2);
    let m = a.m + b.m;
    let n = a.n + b.n;
    let j = a.j + b.j;
    let k = a.k + b.k;
    let p_sum = (a.p + b.p) as i32;

    // 1. Overlap: int J1 J2 u^{pa + pb}
    let s_ov = tab.with_j1j2(p_sum, m, n, j, k, g1, g2);

    // 2. Electron-nuclear attraction: V_ne * J1 J2 = -(4/R) [ xi1 J2 + xi2 J1 ]
    let v_ne = -(4.0 / r_nuc)
        * (tab.with_j2(p_sum, m + 1, n, j, k, g1, g2)
            + tab.with_j1(p_sum, m, n + 1, j, k, g1, g2));

    // 3. Electron-electron repulsion: V_ee * J1 J2 = (2/R) * J1 J2 * u^{pa + pb - 1}
    let v_ee = (2.0 / r_nuc) * tab.with_j1j2(p_sum - 1, m, n, j, k, g1, g2);

    // 4. Symmetric Kinetic Energy: T = (1/2) ( <grad_1 A . grad_1 B> + <grad_2 A . grad_2 B> )
    //    For electron 1: (grad_1 f . grad_1 g) J1 = (4/R^2) [ (xi1^2 - 1) f_xi1 g_xi1 + (1 - eta1^2) f_eta1 g_eta1 ]
    let dxi1_a = [(a.m as f64, a.m - 1), (-alpha, a.m)];
    let dxi1_b = [(b.m as f64, b.m - 1), (-alpha, b.m)];
    let deta1_a = [(a.j as f64, a.j - 1), (-a.b1, a.j)];
    let deta1_b = [(b.j as f64, b.j - 1), (-b.b1, b.j)];

    let dxi2_a = [(a.n as f64, a.n - 1), (-alpha, a.n)];
    let dxi2_b = [(b.n as f64, b.n - 1), (-alpha, b.n)];
    let deta2_a = [(a.k as f64, a.k - 1), (-a.b2, a.k)];
    let deta2_b = [(b.k as f64, b.k - 1), (-b.b2, b.k)];

    // Helper: <(grad_1 f . grad_1 g) J1 J2 u^pow>
    let grad1_fg = |pow_u: i32| -> f64 {
        let mut acc = 0.0;
        for &(ca, ma) in &dxi1_a {
            if ca == 0.0 {
                continue;
            }
            for &(cb, mb) in &dxi1_b {
                if cb == 0.0 {
                    continue;
                }
                let mm = ma + mb;
                // (xi1^2 - 1) J2
                acc += ca
                    * cb
                    * (tab.with_j2(pow_u, mm + 2, n, j, k, g1, g2)
                        - tab.with_j2(pow_u, mm, n, j, k, g1, g2));
            }
        }
        for &(ca, ja) in &deta1_a {
            if ca == 0.0 {
                continue;
            }
            for &(cb, jb) in &deta1_b {
                if cb == 0.0 {
                    continue;
                }
                let jj = ja + jb;
                // (1 - eta1^2) J2
                acc += ca
                    * cb
                    * (tab.with_j2(pow_u, m, n, jj, k, g1, g2)
                        - tab.with_j2(pow_u, m, n, jj + 2, k, g1, g2));
            }
        }
        acc
    };

    // Helper: <(grad_2 f . grad_2 g) J1 J2 u^pow>
    let grad2_fg = |pow_u: i32| -> f64 {
        let mut acc = 0.0;
        for &(ca, na) in &dxi2_a {
            if ca == 0.0 {
                continue;
            }
            for &(cb, nb) in &dxi2_b {
                if cb == 0.0 {
                    continue;
                }
                let nn = na + nb;
                acc += ca
                    * cb
                    * (tab.with_j1(pow_u, m, nn + 2, j, k, g1, g2)
                        - tab.with_j1(pow_u, m, nn, j, k, g1, g2));
            }
        }
        for &(ca, ka) in &deta2_a {
            if ca == 0.0 {
                continue;
            }
            for &(cb, kb) in &deta2_b {
                if cb == 0.0 {
                    continue;
                }
                let kk = ka + kb;
                acc += ca
                    * cb
                    * (tab.with_j1(pow_u, m, n, j, kk, g1, g2)
                        - tab.with_j1(pow_u, m, n, j, kk + 2, g1, g2));
            }
        }
        acc
    };

    // Helper: <f_other * (grad_1 f_deriv . grad_1 u) * u^extra * J1 J2> (without 4/R^2 factor)
    //   (grad_1 f . grad_1 u) J1 / (4/R^2) = (1/u) [ (xi1^2-1) f_xi1 (xi1 - xi2 eta1 eta2)
    //                                                + (1-eta1^2) f_eta1 (eta1 - xi1 xi2 eta2)
    //                                                - (xi1 f_xi1 - eta1 f_eta1) rho1 rho2 cos(dphi) ]
    // When extra == 0: divide by u -> uses W0 and W1!
    // When extra == 1 (i.e. u * grad_1 u): u cancels 1/u -> pure elem(), and cos(dphi) integrates to 0!
    let grad1_u_cross = |dxi_f: &[(f64, i32); 2], deta_f: &[(f64, i32); 2], m_other: i32, j_other: i32, extra_u: i32| -> f64 {
        let mut acc = 0.0;
        let eval_j2 = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            if extra_u == 0 {
                tab.with_j2(-1, mm, nn, jj, kk, g1, g2)
            } else {
                tab.with_j2(0, mm, nn, jj, kk, g1, g2)
            }
        };
        let eval_w1_j2 = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            if extra_u == 0 {
                tab.w1(mm, nn + 2, jj, kk, g1, g2) - tab.w1(mm, nn, jj, kk + 2, g1, g2)
            } else {
                0.0 // <cos(dphi)> = 0
            }
        };
        for &(c, mf) in dxi_f {
            if c == 0.0 {
                continue;
            }
            let mm = mf + m_other;
            // (xi1^2 - 1)(xi1 - xi2 eta1 eta2) = xi1^3 - xi1 - xi1^2 xi2 eta1 eta2 + xi2 eta1 eta2
            let t0 = eval_j2(mm + 3, n, j, k)
                - eval_j2(mm + 1, n, j, k)
                - eval_j2(mm + 2, n + 1, j + 1, k + 1)
                + eval_j2(mm, n + 1, j + 1, k + 1);
            let t1 = -eval_w1_j2(mm + 1, n, j, k);
            acc += c * (t0 + t1);
        }
        for &(c, jf) in deta_f {
            if c == 0.0 {
                continue;
            }
            let jj = jf + j_other;
            // (1 - eta1^2)(eta1 - xi1 xi2 eta2) = eta1 - eta1^3 - xi1 xi2 eta2 + xi1 xi2 eta1^2 eta2
            let t0 = eval_j2(m, n, jj + 1, k)
                - eval_j2(m, n, jj + 3, k)
                - eval_j2(m + 1, n + 1, jj, k + 1)
                + eval_j2(m + 1, n + 1, jj + 2, k + 1);
            let t1 = eval_w1_j2(m, n, jj + 1, k);
            acc += c * (t0 + t1);
        }
        acc
    };

    let grad2_u_cross = |dxi_f: &[(f64, i32); 2], deta_f: &[(f64, i32); 2], n_other: i32, k_other: i32, extra_u: i32| -> f64 {
        let mut acc = 0.0;
        let eval_j1 = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            if extra_u == 0 {
                tab.with_j1(-1, mm, nn, jj, kk, g1, g2)
            } else {
                tab.with_j1(0, mm, nn, jj, kk, g1, g2)
            }
        };
        let eval_w1_j1 = |mm: i32, nn: i32, jj: i32, kk: i32| -> f64 {
            if extra_u == 0 {
                tab.w1(mm + 2, nn, jj, kk, g1, g2) - tab.w1(mm, nn, jj + 2, kk, g1, g2)
            } else {
                0.0
            }
        };
        for &(c, nf) in dxi_f {
            if c == 0.0 {
                continue;
            }
            let nn = nf + n_other;
            let t0 = eval_j1(m, nn + 3, j, k)
                - eval_j1(m, nn + 1, j, k)
                - eval_j1(m + 1, nn + 2, j + 1, k + 1)
                + eval_j1(m + 1, nn, j + 1, k + 1);
            let t1 = -eval_w1_j1(m, nn + 1, j, k);
            acc += c * (t0 + t1);
        }
        for &(c, kf) in deta_f {
            if c == 0.0 {
                continue;
            }
            let kk = kf + k_other;
            let t0 = eval_j1(m, n, j, kk + 1)
                - eval_j1(m, n, j, kk + 3)
                - eval_j1(m + 1, n + 1, j + 1, kk)
                + eval_j1(m + 1, n + 1, j + 1, kk + 2);
            let t1 = eval_w1_j1(m, n, j, kk + 1);
            acc += c * (t0 + t1);
        }
        acc
    };

    let t_raw = match (a.p, b.p) {
        (0, 0) => grad1_fg(0) + grad2_fg(0),
        (1, 0) => {
            grad1_fg(1)
                + grad2_fg(1)
                + grad1_u_cross(&dxi1_b, &deta1_b, a.m, a.j, 0)
                + grad2_u_cross(&dxi2_b, &deta2_b, a.n, a.k, 0)
        }
        (0, 1) => {
            grad1_fg(1)
                + grad2_fg(1)
                + grad1_u_cross(&dxi1_a, &deta1_a, b.m, b.j, 0)
                + grad2_u_cross(&dxi2_a, &deta2_a, b.n, b.k, 0)
        }
        (1, 1) => {
            // |grad_1 u|^2 = 4/R^2, |grad_2 u|^2 = 4/R^2 -> factor 2 * elem(J1 J2) (before 4/R^2)
            grad1_fg(2)
                + grad2_fg(2)
                + grad1_u_cross(&dxi1_a, &deta1_a, b.m, b.j, 1)
                + grad1_u_cross(&dxi1_b, &deta1_b, a.m, a.j, 1)
                + grad2_u_cross(&dxi2_a, &deta2_a, b.n, b.k, 1)
                + grad2_u_cross(&dxi2_b, &deta2_b, a.n, a.k, 1)
                + 2.0 * tab.with_j1j2(0, m, n, j, k, g1, g2)
        }
        _ => unreachable!(),
    };
    let t_kin = (2.0 / (r_nuc * r_nuc)) * t_raw;

    let scale = a.coeff * b.coeff;
    (scale * s_ov, scale * t_kin, scale * v_ne, scale * v_ee)
}

/// Build symmetrized James-Coolidge + Heitler-London basis for H_2 singlet (^1 Sigma_g^+) or triplet (^3 Sigma_u^+).
fn build_h2_basis(is_singlet: bool, beta: f64, full_mode: bool) -> Vec<Vec<ProlateMono>> {
    let mut basis: Vec<Vec<ProlateMono>> = Vec::new();

    // Helper: symmetrize a seed monomial under exchange P12 and inversion i
    let add_sym = |basis: &mut Vec<Vec<ProlateMono>>, m: i32, n: i32, j: i32, k: i32, p: u8, b1: f64, b2: f64| {
        let s_p12 = if is_singlet { 1.0 } else { -1.0 };
        let s_inv = if is_singlet { 1.0 } else { -1.0 };
        let inv_parity = if (j + k) % 2 == 0 { 1.0 } else { -1.0 };

        let raw = [
            ProlateMono { coeff: 1.0, m, n, j, k, p, b1, b2 },
            ProlateMono { coeff: s_p12, m: n, n: m, j: k, k: j, p, b1: b2, b2: b1 },
            ProlateMono { coeff: s_inv * inv_parity, m, n, j, k, p, b1: -b1, b2: -b2 },
            ProlateMono { coeff: s_p12 * s_inv * inv_parity, m: n, n: m, j: k, k: j, p, b1: -b2, b2: -b1 },
        ];
        // Combine identical (m, n, j, k, p, b1, b2) monomials
        let mut combined: Vec<ProlateMono> = Vec::new();
        for term in raw {
            let mut merged = false;
            for ex in &mut combined {
                if ex.m == term.m
                    && ex.n == term.n
                    && ex.j == term.j
                    && ex.k == term.k
                    && ex.p == term.p
                    && (ex.b1 - term.b1).abs() < 1e-11
                    && (ex.b2 - term.b2).abs() < 1e-11
                {
                    ex.coeff += term.coeff;
                    merged = true;
                    break;
                }
            }
            if !merged {
                combined.push(term);
            }
        }
        combined.retain(|t| t.coeff.abs() > 1e-12);
        if !combined.is_empty() {
            basis.push(combined);
        }
    };

    if is_singlet {
        // James-Coolidge (^1 Sigma_g^+, beta = 0): j+k even, p in {0, 1}
        let jc_specs: &[(i32, i32, i32, i32, u8)] = if full_mode {
            &[
                (0, 0, 0, 0, 0),
                (0, 0, 0, 0, 1),
                (1, 0, 0, 0, 0),
                (1, 0, 0, 0, 1),
                (0, 0, 2, 0, 0),
                (0, 0, 1, 1, 0),
                (0, 0, 2, 0, 1),
                (0, 0, 1, 1, 1),
                (1, 1, 0, 0, 0),
                (2, 0, 0, 0, 0),
                (1, 1, 0, 0, 1),
                (2, 0, 0, 0, 1),
                (1, 0, 2, 0, 0),
                (1, 0, 0, 2, 0),
                (1, 0, 1, 1, 0),
                (1, 0, 1, 1, 1),
                (0, 0, 2, 2, 0),
                (0, 0, 4, 0, 0),
                (2, 1, 0, 0, 0),
                (3, 0, 0, 0, 0),
            ]
        } else {
            &[
                (0, 0, 0, 0, 0),
                (0, 0, 0, 0, 1),
                (1, 0, 0, 0, 0),
                (1, 0, 0, 0, 1),
                (0, 0, 2, 0, 0),
                (0, 0, 1, 1, 0),
                (0, 0, 2, 0, 1),
                (0, 0, 1, 1, 1),
                (1, 1, 0, 0, 0),
                (2, 0, 0, 0, 0),
                (1, 1, 0, 0, 1),
                (2, 0, 0, 0, 1),
                (1, 0, 2, 0, 0),
                (1, 0, 0, 2, 0),
                (1, 0, 1, 1, 0),
                (1, 0, 1, 1, 1),
                (0, 0, 2, 2, 0),
            ]
        };
        for &(m, n, j, k, p) in jc_specs {
            add_sym(&mut basis, m, n, j, k, p, 0.0, 0.0);
        }
        // Heitler-London / Kolos-Wolniewicz asymptotic polarized channels (beta != 0)
        if beta.abs() > 1e-10 {
            let hl_specs: &[(i32, i32, i32, i32, u8)] = &[
                (0, 0, 0, 0, 0),
                (0, 0, 0, 0, 1),
                (1, 0, 0, 0, 0),
                (0, 0, 1, 0, 0),
                (0, 0, 1, 1, 0),
                (1, 1, 0, 0, 0),
            ];
            for &(m, n, j, k, p) in hl_specs {
                add_sym(&mut basis, m, n, j, k, p, beta, -beta);
            }
        }
    } else {
        // Triplet (^3 Sigma_u^+, antisymmetric under P12 and ungerade under i):
        // beta = 0 James-Coolidge terms have j+k odd!
        let jc_trip: &[(i32, i32, i32, i32, u8)] = &[
            (0, 0, 1, 0, 0),
            (0, 0, 1, 0, 1),
            (1, 0, 1, 0, 0),
            (1, 0, 0, 1, 0),
            (1, 0, 1, 0, 1),
            (1, 0, 0, 1, 1),
            (0, 0, 3, 0, 0),
            (0, 0, 2, 1, 0),
            (1, 1, 1, 0, 0),
            (2, 0, 1, 0, 0),
            (2, 0, 0, 1, 0),
        ];
        for &(m, n, j, k, p) in jc_trip {
            add_sym(&mut basis, m, n, j, k, p, 0.0, 0.0);
        }
        if beta.abs() > 1e-10 {
            let hl_trip: &[(i32, i32, i32, i32, u8)] = &[
                (0, 0, 0, 0, 0),
                (0, 0, 0, 0, 1),
                (1, 0, 0, 0, 0),
                (0, 0, 1, 0, 0),
                (1, 1, 0, 0, 0),
            ];
            for &(m, n, j, k, p) in hl_trip {
                add_sym(&mut basis, m, n, j, k, p, beta, -beta);
            }
        }
    }
    basis
}

fn solve_h2_at_r(r_nuc: f64, is_singlet: bool, full_mode: bool) -> (f64, usize) {
    // Choose optimal screening scale alpha and Heitler-London polarization beta for bond length R:
    //   - Near equilibrium (R ~ 1.4): alpha ~ 0.95..1.05 (James-Coolidge optimal alpha = 0.75 * R ~ 1.05)
    //   - At large R (R >= 2.5): alpha = 0.5 * R (= 1s atomic exponent), beta = 0.5 * R gives exact
    //     separated H(1s)_A H(1s)_B dissociation!
    let alpha = if r_nuc < 2.2 {
        (0.55 * r_nuc + 0.25).clamp(0.65, 1.35)
    } else {
        0.5 * r_nuc
    };
    let beta = if r_nuc < 1.8 { 0.0 } else { 0.5 * r_nuc };
    let l_max = if beta > 0.0 {
        if full_mode { 12 } else { 10 }
    } else {
        8
    };
    let n_panels = if full_mode { 20 } else { 14 };
    let tab = ProlateIntegralTable::build(alpha, beta, l_max, 11, 10, n_panels);
    let basis = build_h2_basis(is_singlet, beta, full_mode);
    let nb = basis.len();
    let mut s_mat = vec![0.0; nb * nb];
    let mut h_mat = vec![0.0; nb * nb];

    for i in 0..nb {
        for j in i..nb {
            let mut s_acc = 0.0;
            let mut h_acc = 0.0;
            for &ma in &basis[i] {
                for &mb in &basis[j] {
                    let (sv, tv, vne, vee) = prolate_mono_matrix_el(&tab, r_nuc, alpha, ma, mb);
                    s_acc += sv;
                    h_acc += tv + vne + vee;
                }
            }
            s_mat[i * nb + j] = s_acc;
            s_mat[j * nb + i] = s_acc;
            h_mat[i * nb + j] = h_acc;
            h_mat[j * nb + i] = h_acc;
        }
    }
    let e_el = generalized_symmetric_min_eigen(nb, &h_mat, &s_mat, 1e-11);
    (e_el + 1.0 / r_nuc, nb)
}

/// Internal exact integral self-test of our prolate spheroidal engine:
/// 1) 1-electron overlap of 1s_A and 1s_B at R = 2.0: exact S = (1 + R + R^2/3) exp(-R).
/// 2) 2-electron on-site 1s_A(1) 1s_A(2) repulsion at R = 2.0: exact <1/r_12>/<1> = 5/8 = 0.625 Ha!
fn verify_h2_prolate_integrals() -> (f64, f64) {
    let r = 2.0;
    let alpha = 0.5 * r;
    let beta = 0.5 * r;
    let tab = ProlateIntegralTable::build(alpha, beta, 12, 8, 8, 18);

    // 1. Exact overlap S(R) = (1 + R + R^2/3) exp(-R) from 1-electron prolate integral
    //    phi_A = exp(-r_A) = exp(-a xi - a eta), phi_B = exp(-r_B) = exp(-a xi + a eta)
    //    <phi_A | phi_B> / sqrt(<A|A><B|B>) = (int (xi^2 - eta^2) exp(-2a xi)) / (int (xi^2 - eta^2) exp(-2a xi - 2a eta))
    let g0 = tab.gamma_idx(0.0);
    let g2 = tab.gamma_idx(2.0 * beta);
    let num_1e = tab.a_tab[2] * tab.b0_tab[g0][0] - tab.a_tab[0] * tab.b0_tab[g0][2];
    let den_1e = tab.a_tab[2] * tab.b0_tab[g2][0] - tab.a_tab[0] * tab.b0_tab[g2][2];
    let s_num = num_1e / den_1e;
    let s_exact = (1.0 + r + r * r / 3.0) * (-r).exp();
    let overlap_err = (s_num - s_exact).abs();

    // 2. Exact <1s_A(1) 1s_A(2) | 1/r_12 | 1s_A(1) 1s_A(2)> / <1|1> = 5/8 = 0.625 Ha
    let mono_aa = ProlateMono {
        coeff: 1.0,
        m: 0,
        n: 0,
        j: 0,
        k: 0,
        p: 0,
        b1: beta,
        b2: beta,
    };
    let (s_aa, _t_aa, _vne_aa, vee_aa) = prolate_mono_matrix_el(&tab, r, alpha, mono_aa, mono_aa);
    let vee_val = vee_aa / s_aa;
    let vee_err = (vee_val - 0.625).abs();
    (overlap_err, vee_err)
}

/// Compute H_2 nuclear zero-point vibrational energy by solving the 1D nuclear radial Schrödinger
/// equation -(1/(2 mu_H2)) psi''(R) + V(R) psi(R) = E_0 psi(R) on a uniform grid over [0.7, 4.5] a_0
/// using natural cubic-spline / piecewise-cubic interpolation of the computed ab initio E_singlet(R) curve.
fn solve_h2_nuclear_zpe_ha(r_pts: &[f64], e_pts: &[f64], e_min: f64) -> f64 {
    let mu_h2 = 0.5 * (M_P_MEV / M_E_MEV); // reduced mass of H_2 in electron-mass atomic units (~918.076)
    let n_grid = 180usize;
    let r_lo = 0.70;
    let r_hi = 4.40;
    let dr = (r_hi - r_lo) / ((n_grid + 1) as f64);

    // Local 4-point Lagrange interpolation of V(R) - E_min
    let interp_v = |r: f64| -> f64 {
        let mut idx = 0usize;
        while idx + 1 < r_pts.len() && r_pts[idx + 1] < r {
            idx += 1;
        }
        let start = if idx == 0 {
            0
        } else if idx + 2 >= r_pts.len() {
            r_pts.len().saturating_sub(4)
        } else {
            idx - 1
        };
        let end = (start + 4).min(r_pts.len());
        let mut val = 0.0;
        for i in start..end {
            let mut basis = 1.0;
            for j in start..end {
                if i != j {
                    basis *= (r - r_pts[j]) / (r_pts[i] - r_pts[j]);
                }
            }
            val += e_pts[i] * basis;
        }
        (val - e_min).max(0.0)
    };

    // Real symmetric tridiagonal matrix H = -1/(2 mu dr^2) D_2 + diag(V)
    let t_fac = 1.0 / (2.0 * mu_h2 * dr * dr);
    let mut d = vec![0.0; n_grid];
    let mut e = vec![0.0; n_grid];
    for j in 0..n_grid {
        let r = r_lo + ((j + 1) as f64) * dr;
        d[j] = 2.0 * t_fac + interp_v(r);
        if j >= 1 {
            e[j] = -t_fac;
        }
    }
    tridiag_ql_eigenvalues(&mut d, &mut e);
    d.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    d[0]
}

fn run_part3_ab_initio_atomic_h2(cfg: &Config) -> Part3Result {
    // 3A. 18-point isotropic 3D Z^3 + FCC O(a^4) Symanzik Laplacian vs cubic 6-point Z^3 O(a^2)
    let (iso18_3d_laplacian_halving_ratio, z3_3d_laplacian_halving_ratio) =
        test_3d_iso18_symanzik_laplacian();

    // 1D log-radial Hydrogen 1s grid-halving sweep (O(h^4) Symanzik vs O(h^2))
    let grid_ns: Vec<usize> = match cfg.mode {
        RunMode::Smoke => vec![120, 240, 480],
        RunMode::Full => vec![200, 400, 800],
    };
    let mut h_grid_levels = Vec::with_capacity(grid_ns.len());
    let mut finest_y1s = Vec::new();
    let mut finest_xs = Vec::new();
    let mut finest_h = 0.0;
    let mut finest_e1s = 0.0;
    for &ng in &grid_ns {
        let (e4, y4, xs4, h4, res4, nodes4) = solve_hydrogen_radial(ng, 1.0, 0, 1, true);
        let (e2, _y2, _xs2, _h2, res2, nodes2) = solve_hydrogen_radial(ng, 1.0, 0, 1, false);
        assert!(res4 < 1e-10 && nodes4 == 0, "1s Symanzik residual/nodes check failed");
        assert!(res2 < 1e-10 && nodes2 == 0, "1s O(h^2) residual/nodes check failed");
        h_grid_levels.push(HydrogenGridLevel {
            n_grid: ng,
            e_1s_symanzik_ha: e4,
            e_1s_symanzik_err: (e4 + 0.5).abs(),
            e_1s_z3_ha: e2,
            e_1s_z3_err: (e2 + 0.5).abs(),
        });
        finest_y1s = y4;
        finest_xs = xs4;
        finest_h = h4;
        finest_e1s = e4;
    }
    let h_radial_symanzik_halving_ratio =
        h_grid_levels[0].e_1s_symanzik_err / h_grid_levels[1].e_1s_symanzik_err;
    let h_radial_order2_halving_ratio =
        h_grid_levels[0].e_1s_z3_err / h_grid_levels[1].e_1s_z3_err;

    // Virial theorem check directly on finest discrete 1s wavefunction: <V> = <-1/r>, <T> = E - <V>
    let mut norm_u = 0.0;
    let mut exp_v = 0.0;
    for j in 0..finest_y1s.len() {
        let r = finest_xs[j].exp();
        let u2 = finest_y1s[j] * finest_y1s[j] * r;
        norm_u += u2 * r * finest_h;
        exp_v += (-1.0 / r) * u2 * r * finest_h;
    }
    exp_v /= norm_u;
    let exp_t = finest_e1s - exp_v;
    let h_1s_virial_t_over_neg_e = exp_t / (-finest_e1s);
    let h_1s_virial_v_over_2e = exp_v / (2.0 * finest_e1s);

    // Solve discrete 2s and 2p states on finest grid
    let finest_ng = *grid_ns.last().unwrap();
    let (e_2s_ha, _y2s, _xs2s, _h2s, res_2s, nodes_2s) =
        solve_hydrogen_radial(finest_ng, 1.0, 0, 2, true);
    let (e_2p_ha, y2p, xs2p, h2p, res_2p, nodes_2p) =
        solve_hydrogen_radial(finest_ng, 1.0, 1, 2, true);
    assert!(res_2s < 1e-10 && nodes_2s == 1, "2s node/residual check failed");
    assert!(res_2p < 1e-10 && nodes_2p == 0, "2p node/residual check failed");

    // Compute <1/r^3>_{2p} directly from our discrete Symanzik 2p eigenstate!
    let mut norm_2p = 0.0;
    let mut inv_r3_2p = 0.0;
    for j in 0..y2p.len() {
        let r = xs2p[j].exp();
        let u2 = y2p[j] * y2p[j] * r;
        norm_2p += u2 * r * h2p;
        inv_r3_2p += (1.0 / (r * r * r)) * u2 * r * h2p;
    }
    inv_r3_2p /= norm_2p;

    let h_e1s_ev = finest_e1s * HARTREE_EV;
    let h_e2s_ev = e_2s_ha * HARTREE_EV;
    let h_e2p_ev = e_2p_ha * HARTREE_EV;
    let h_1s_rel_err_vs_ry = (h_e1s_ev + RY_EV).abs() / RY_EV;

    // Dirac fine structure 2p_{3/2} - 2p_{1/2}:
    //   Leading Breit-Pauli from discrete <1/r^3>_{2p}: (3/2) * (alpha^2 / 2) * <1/r^3>_{2p} * E_h
    let h_dirac_fs_leading_ev = 0.75 * ALPHA_EM * ALPHA_EM * inv_r3_2p * HARTREE_EV;
    //   Exact all-order Dirac-Sommerfeld 2p_{3/2} (j=3/2, n=2) vs 2p_{1/2} (j=1/2, n=2)
    let dirac_energy_ev = |n: f64, j_half: f64| -> f64 {
        let denom = n - j_half + (j_half * j_half - ALPHA_EM * ALPHA_EM).sqrt();
        let term = ALPHA_EM / denom;
        M_E_EV * ((1.0 + term * term).powf(-0.5) - 1.0)
    };
    let h_dirac_fs_exact_ev = dirac_energy_ev(2.0, 2.0) - dirac_energy_ev(2.0, 1.0);
    let h_dirac_fs_exact_ghz = (h_dirac_fs_exact_ev / H_EV_S) * 1e-9;
    let red_mass_ratio = 1.0 / (1.0 + M_E_MEV / M_P_MEV);
    // Spin-orbit gets full Schwinger (1 + 2 a_e) magnetic-moment factor & reduced mass recoil
    let h_dirac_fs_qed_recoil_ghz =
        h_dirac_fs_exact_ghz * red_mass_ratio * (1.0 + 2.0 * A_E_CODATA);
    let h_dirac_fs_rel_err_vs_nist =
        (h_dirac_fs_qed_recoil_ghz - NIST_H_2P_FS_GHZ).abs() / NIST_H_2P_FS_GHZ;

    // 3B. Helium Ab Initio 2-Electron Interacting Ground State
    let (he_hf_ha, he_ci_levels, he_hylleraas_terms, he_hylleraas_ha) =
        solve_helium_ab_initio(cfg);
    assert!(
        (he_hf_ha - NIST_HE_HF_HA).abs() < 2e-3,
        "He HF sanity check failed: got {he_hf_ha} vs {NIST_HE_HF_HA}"
    );
    let he_hf_ev = he_hf_ha * HARTREE_EV;
    let he_hylleraas_ev = he_hylleraas_ha * HARTREE_EV;
    let he_hylleraas_rel_err_vs_nist =
        (he_hylleraas_ha - NIST_HE_EXACT_HA).abs() / NIST_HE_EXACT_HA.abs();
    let he_correlation_ha = he_hylleraas_ha - he_hf_ha;
    let he_correlation_ev = he_correlation_ha * HARTREE_EV;

    // 3C. H_2 Covalent Bonding (^1 Sigma_g^+) vs Triplet Antibonding (^3 Sigma_u^+)
    let (h2_self_test_overlap_err, h2_self_test_vee_5_8_err) = verify_h2_prolate_integrals();
    assert!(
        h2_self_test_overlap_err < 1e-11 && h2_self_test_vee_5_8_err < 1e-8,
        "H_2 prolate integral self-test failed: ov_err={h2_self_test_overlap_err}, vee_err={h2_self_test_vee_5_8_err}"
    );

    let full_mode = cfg.mode == RunMode::Full;
    let r_grid: Vec<f64> = if full_mode {
        vec![
            0.60, 0.75, 0.90, 1.05, 1.20, 1.30, 1.35, 1.38, 1.40, 1.4011, 1.42, 1.45, 1.50,
            1.60, 1.75, 2.00, 2.40, 2.80, 3.30, 4.00, 5.00,
        ]
    } else {
        vec![
            0.60, 0.80, 1.00, 1.20, 1.32, 1.38, 1.4011, 1.44, 1.55, 1.75, 2.00, 2.50, 3.20,
            4.00, 5.00,
        ]
    };

    // Evaluate all R points in parallel using std::thread::scope
    let curve_raw: Vec<(f64, f64, f64, usize, usize)> = thread::scope(|scope| {
        let nt = cfg.threads.min(r_grid.len()).max(1);
        let chunk = (r_grid.len() + nt - 1) / nt;
        let mut handles = Vec::new();
        for tid in 0..nt {
            let start = tid * chunk;
            if start >= r_grid.len() {
                break;
            }
            let end = (start + chunk).min(r_grid.len());
            let r_slice = &r_grid[start..end];
            handles.push(scope.spawn(move || {
                let mut local = Vec::with_capacity(r_slice.len());
                for &r in r_slice {
                    let (es, ns) = solve_h2_at_r(r, true, full_mode);
                    let (et, nt_b) = solve_h2_at_r(r, false, full_mode);
                    local.push((r, es, et, ns, nt_b));
                }
                local
            }));
        }
        let mut all = Vec::with_capacity(r_grid.len());
        for hnd in handles {
            all.extend(hnd.join().expect("H2 R-sweep thread"));
        }
        all
    });

    let mut h2_curve = Vec::with_capacity(curve_raw.len());
    let mut r_pts = Vec::with_capacity(curve_raw.len());
    let mut es_pts = Vec::with_capacity(curve_raw.len());
    let mut h2_basis_dim_singlet = 0usize;
    let mut h2_basis_dim_triplet = 0usize;
    for (r, es, et, ns, nt_b) in curve_raw {
        h2_curve.push(H2CurvePoint {
            r_a0: r,
            e_singlet_ha: es,
            e_triplet_ha: et,
        });
        r_pts.push(r);
        es_pts.push(es);
        if (r - 1.4011).abs() < 1e-3 {
            h2_basis_dim_singlet = ns;
            h2_basis_dim_triplet = nt_b;
        }
    }

    // Refine exact equilibrium R_eq and E_min by golden-section search in [1.34, 1.46] a_0
    let phi_g = 0.5 * (5.0f64.sqrt() - 1.0);
    let mut lo = 1.34;
    let mut hi = 1.46;
    let mut x1 = hi - phi_g * (hi - lo);
    let mut x2 = lo + phi_g * (hi - lo);
    let mut f1 = solve_h2_at_r(x1, true, full_mode).0;
    let mut f2 = solve_h2_at_r(x2, true, full_mode).0;
    let gs_iters = if full_mode { 14 } else { 10 };
    for _ in 0..gs_iters {
        if f1 < f2 {
            hi = x2;
            x2 = x1;
            f2 = f1;
            x1 = hi - phi_g * (hi - lo);
            f1 = solve_h2_at_r(x1, true, full_mode).0;
        } else {
            lo = x1;
            x1 = x2;
            f1 = f2;
            x2 = lo + phi_g * (hi - lo);
            f2 = solve_h2_at_r(x2, true, full_mode).0;
        }
    }
    let (h2_r_eq_a0, h2_e_min_ha) = if f1 < f2 { (x1, f1) } else { (x2, f2) };
    let h2_r_eq_angstrom = h2_r_eq_a0 * A0_ANGSTROM;
    let h2_d_e_ev = (-1.0 - h2_e_min_ha) * HARTREE_EV;
    let h2_zpe_ha = solve_h2_nuclear_zpe_ha(&r_pts, &es_pts, h2_e_min_ha);
    let h2_zpe_ev = h2_zpe_ha * HARTREE_EV;
    let h2_d_0_ev = h2_d_e_ev - h2_zpe_ev;

    let h2_r_eq_rel_err_vs_nist = (h2_r_eq_a0 - NIST_H2_REQ_A0).abs() / NIST_H2_REQ_A0;
    let h2_d_e_rel_err_vs_nist = (h2_d_e_ev - NIST_H2_DE_EV).abs() / NIST_H2_DE_EV;
    let h2_d_0_rel_err_vs_nist = (h2_d_0_ev - NIST_H2_D0_EV).abs() / NIST_H2_D0_EV;

    // Verify triplet ^3 Sigma_u^+ is strictly repulsive (strictly decreasing and strictly above -1.0 Ha)
    let mut h2_triplet_strictly_repulsive = true;
    let mut h2_triplet_min_above_dissoc_ha = f64::INFINITY;
    for i in 0..h2_curve.len() {
        let gap = h2_curve[i].e_triplet_ha - (-1.0);
        if gap < h2_triplet_min_above_dissoc_ha {
            h2_triplet_min_above_dissoc_ha = gap;
        }
        if gap <= 0.0 {
            h2_triplet_strictly_repulsive = false;
        }
        if i + 1 < h2_curve.len() && h2_curve[i + 1].e_triplet_ha >= h2_curve[i].e_triplet_ha {
            h2_triplet_strictly_repulsive = false;
        }
    }

    let method_disclosure = "3D isotropy benchmark evaluates the 18-point isotropic 3D Z^3 + FCC Symanzik O(a^4) stencil (w_1=1/3 axial, w_2=1/6 FCC); precision Hydrogen and Helium solvers use 1D log-radial O(h^4) Symanzik and explicit-r_{12} Hylleraas coordinates alongside the 3D stencil benchmark, and H_2 uses prolate-spheroidal James-Coolidge + Heitler-London coordinates.".to_string();

    Part3Result {
        method_disclosure,
        iso18_3d_laplacian_halving_ratio,
        z3_3d_laplacian_halving_ratio,
        h_grid_levels,
        h_radial_symanzik_halving_ratio,
        h_radial_order2_halving_ratio,
        h_e1s_ev,
        h_e2s_ev,
        h_e2p_ev,
        h_1s_rel_err_vs_ry,
        h_1s_virial_t_over_neg_e,
        h_1s_virial_v_over_2e,
        h_2p_inv_r3_expectation: inv_r3_2p,
        h_dirac_fs_leading_ev,
        h_dirac_fs_exact_ev,
        h_dirac_fs_exact_ghz,
        h_dirac_fs_qed_recoil_ghz,
        h_dirac_fs_rel_err_vs_nist,
        he_hf_ha,
        he_hf_ev,
        he_ci_levels,
        he_hylleraas_terms,
        he_hylleraas_ha,
        he_hylleraas_ev,
        he_hylleraas_rel_err_vs_nist,
        he_correlation_ha,
        he_correlation_ev,
        h2_self_test_overlap_err,
        h2_self_test_vee_5_8_err,
        h2_basis_dim_singlet,
        h2_basis_dim_triplet,
        h2_r_eq_a0,
        h2_r_eq_angstrom,
        h2_e_min_ha,
        h2_d_e_ev,
        h2_zpe_ev,
        h2_d_0_ev,
        h2_r_eq_rel_err_vs_nist,
        h2_d_e_rel_err_vs_nist,
        h2_d_0_rel_err_vs_nist,
        h2_triplet_strictly_repulsive,
        h2_triplet_min_above_dissoc_ha,
        h2_curve,
    }
}

// =================================================================================================
// JSON SERIALIZATION & MAIN
// =================================================================================================

fn serialize_json(
    cfg: &Config,
    elapsed_sec: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(32768);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    // CODATA 2022 constants block
    s.push_str("  \"codata_2022\": {\n");
    s.push_str(&format!("    \"alpha_em_inv\": {},\n", fmt_f64(ALPHA_EM_INV)));
    s.push_str(&format!("    \"m_e_mev\": {},\n", fmt_f64(M_E_MEV)));
    s.push_str(&format!("    \"ry_ev\": {},\n", fmt_f64(RY_EV)));
    s.push_str(&format!("    \"a0_angstrom\": {}\n", fmt_f64(A0_ANGSTROM)));
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_bell_routing\": {\n");
    s.push_str(&format!("    \"tier_disclosure\": \"{}\",\n", p1.tier_disclosure));
    s.push_str(&format!("    \"open_ray_docks\": {},\n", p1.open_ray_docks));
    s.push_str(&format!("    \"ray_lorentz_end_to_end\": {},\n", fmt_f64(p1.ray_lorentz_end_to_end)));
    s.push_str(&format!("    \"bare_t1_p_wing\": {},\n", fmt_f64(p1.bare_t1_p_wing)));
    s.push_str(&format!("    \"bare_t1_s_uncond\": {},\n", fmt_f64(p1.bare_t1_s_uncond)));
    s.push_str(&format!("    \"bare_t3_p_wing\": {},\n", fmt_f64(p1.bare_t3_p_wing)));
    s.push_str(&format!("    \"bare_t3_eta\": {},\n", fmt_f64(p1.bare_t3_eta)));
    s.push_str(&format!("    \"bare_t3_s_cond\": {},\n", fmt_f64(p1.bare_t3_s_cond)));
    s.push_str(&format!("    \"bare_t3_s_uncond_max\": {},\n", fmt_f64(p1.bare_t3_s_uncond_max)));
    s.push_str(&format!("    \"bare_t4_p_wing\": {},\n", fmt_f64(p1.bare_t4_p_wing)));
    s.push_str(&format!("    \"bare_t4_eta\": {},\n", fmt_f64(p1.bare_t4_eta)));
    s.push_str(&format!("    \"bare_t4_s_cond\": {},\n", fmt_f64(p1.bare_t4_s_cond)));
    s.push_str(&format!("    \"bare_t4_s_uncond_max\": {},\n", fmt_f64(p1.bare_t4_s_uncond_max)));
    s.push_str(&format!("    \"routed_half_span_l\": {},\n", p1.routed_half_span_l));
    s.push_str(&format!("    \"routed_alice_bob_hops\": {},\n", p1.routed_alice_bob_hops));
    s.push_str(&format!("    \"routed_lorentz_sep\": {},\n", fmt_f64(p1.routed_lorentz_sep)));
    s.push_str(&format!("    \"routed_max_hop_per_tick\": {},\n", p1.routed_max_hop_per_tick));
    s.push_str(&format!("    \"routed_ray_docks_visited\": {},\n", p1.routed_ray_docks_visited));
    s.push_str(&format!("    \"routed_max_step_unitarity_err\": {},\n", fmt_f64(p1.routed_max_step_unitarity_err)));
    s.push_str(&format!("    \"routed_max_norm_drift\": {},\n", fmt_f64(p1.routed_max_norm_drift)));
    s.push_str(&format!("    \"routed_eta\": {},\n", fmt_f64(p1.routed_eta)));
    s.push_str(&format!("    \"routed_p_coinc\": {},\n", fmt_f64(p1.routed_p_coinc)));
    s.push_str(&format!("    \"routed_p_miss\": {},\n", fmt_f64(p1.routed_p_miss)));
    s.push_str(&format!("    \"routed_s_uncond\": {},\n", fmt_f64(p1.routed_s_uncond)));
    s.push_str(&format!("    \"routed_s_err_vs_tsirelson\": {},\n", fmt_f64(p1.routed_s_err_vs_tsirelson)));
    s.push_str(&format!("    \"leaky_epsilon_hop\": {},\n", fmt_f64(p1.leaky_epsilon_hop)));
    s.push_str(&format!("    \"leaky_off_ray_docks_visited\": {},\n", p1.leaky_off_ray_docks_visited));
    s.push_str(&format!("    \"leaky_max_step_unitarity_err\": {},\n", fmt_f64(p1.leaky_max_step_unitarity_err)));
    s.push_str(&format!("    \"leaky_max_norm_drift\": {},\n", fmt_f64(p1.leaky_max_norm_drift)));
    s.push_str(&format!("    \"leaky_eta\": {},\n", fmt_f64(p1.leaky_eta)));
    s.push_str(&format!("    \"leaky_p_coinc\": {},\n", fmt_f64(p1.leaky_p_coinc)));
    s.push_str(&format!("    \"leaky_p_bulk_loss\": {},\n", fmt_f64(p1.leaky_p_bulk_loss)));
    s.push_str(&format!("    \"leaky_s_uncond\": {},\n", fmt_f64(p1.leaky_s_uncond)));
    s.push_str(&format!("    \"leaky_s_gm_analytic_err\": {},\n", fmt_f64(p1.leaky_s_gm_analytic_err)));
    s.push_str(&format!("    \"leaky_no_signaling_max_err\": {},\n", fmt_f64(p1.leaky_no_signaling_max_err)));
    s.push_str(&format!("    \"no_signaling_trials\": {},\n", p1.no_signaling_trials));
    s.push_str(&format!("    \"no_signaling_max_err_a\": {},\n", fmt_f64(p1.no_signaling_max_err_a)));
    s.push_str(&format!("    \"no_signaling_max_err_b\": {},\n", fmt_f64(p1.no_signaling_max_err_b)));
    s.push_str(&format!("    \"eta_gm_threshold\": {},\n", fmt_f64(p1.eta_gm_threshold)));
    s.push_str(&format!("    \"eta_eberhard_threshold\": {},\n", fmt_f64(p1.eta_eberhard_threshold)));
    s.push_str("    \"eta_curve\": [\n");
    for (idx, pt) in p1.eta_curve.iter().enumerate() {
        let comma = if idx + 1 < p1.eta_curve.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"eta\": {}, \"s_gm_uncond\": {}, \"s_eberhard_uncond\": {}, \"eberhard_r_opt\": {}}}{}\n",
            fmt_f64(pt.eta),
            fmt_f64(pt.s_gm_uncond),
            fmt_f64(pt.s_eberhard_uncond),
            fmt_f64(pt.eberhard_r_opt),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_dressed_vacuum_darwinism\": {\n");
    s.push_str("    \"spin_clusters\": [\n");
    for (idx, cl) in p2.spin_clusters.iter().enumerate() {
        let comma = if idx + 1 < p2.spin_clusters.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"n_sites\": {},\n", cl.n_sites));
        s.push_str(&format!("        \"n_edges\": {},\n", cl.n_edges));
        s.push_str(&format!("        \"triangles_count\": {},\n", cl.triangles_count));
        s.push_str(&format!("        \"hilbert_dim\": {},\n", cl.hilbert_dim));
        s.push_str(&format!("        \"e0_ground\": {},\n", fmt_f64(cl.e0_ground)));
        s.push_str(&format!("        \"e1_excited\": {},\n", fmt_f64(cl.e1_excited)));
        s.push_str(&format!("        \"spectral_gap\": {},\n", fmt_f64(cl.spectral_gap)));
        s.push_str(&format!("        \"lanczos_residual\": {},\n", fmt_f64(cl.lanczos_residual)));
        s.push_str(&format!("        \"area_law_slope\": {},\n", fmt_f64(cl.area_law_slope)));
        s.push_str(&format!("        \"area_law_intercept\": {},\n", fmt_f64(cl.area_law_intercept)));
        s.push_str(&format!("        \"area_law_r2\": {},\n", fmt_f64(cl.area_law_r2)));
        s.push_str(&format!("        \"fixed_boundary_b2_spread\": {},\n", fmt_f64(cl.fixed_boundary_b2_spread)));
        s.push_str("        \"cuts\": [\n");
        for (cidx, c) in cl.cuts.iter().enumerate() {
            let ccomma = if cidx + 1 < cl.cuts.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"cut_label\": \"{}\", \"vol_a\": {}, \"boundary_edges\": {}, \"s_bare_vacuum\": {}, \"s_dressed_vacuum\": {}, \"s_page_volume_ref\": {}}}{}\n",
                c.cut_label,
                c.vol_a,
                c.boundary_edges,
                fmt_f64(c.s_bare_vacuum),
                fmt_f64(c.s_dressed_vacuum),
                fmt_f64(c.s_page_volume_ref),
                ccomma
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{}\n", comma));
    }
    s.push_str("    ],\n");

    let qc = &p2.qutrit_cluster;
    s.push_str("    \"qutrit_cluster\": {\n");
    s.push_str(&format!("      \"n_sites\": {},\n", qc.n_sites));
    s.push_str(&format!("      \"n_edges\": {},\n", qc.n_edges));
    s.push_str(&format!("      \"hilbert_dim\": {},\n", qc.hilbert_dim));
    s.push_str(&format!("      \"e0_ground\": {},\n", fmt_f64(qc.e0_ground)));
    s.push_str(&format!("      \"lanczos_residual\": {},\n", fmt_f64(qc.lanczos_residual)));
    s.push_str(&format!("      \"s_bare_vacuum\": {},\n", fmt_f64(qc.s_bare_vacuum)));
    s.push_str(&format!("      \"s_cut_b1\": {},\n", fmt_f64(qc.s_cut_b1)));
    s.push_str(&format!("      \"s_cut_b2\": {},\n", fmt_f64(qc.s_cut_b2)));
    s.push_str(&format!("      \"s_cut_b3\": {}\n", fmt_f64(qc.s_cut_b3)));
    s.push_str("    },\n");

    s.push_str("    \"darwinism_sizes\": [\n");
    for (idx, dw) in p2.darwinism_sizes.iter().enumerate() {
        let comma = if idx + 1 < p2.darwinism_sizes.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"n_env\": {},\n", dw.n_env));
        s.push_str(&format!("        \"env_edges_count\": {},\n", dw.env_edges_count));
        s.push_str(&format!("        \"env_triangles_count\": {},\n", dw.env_triangles_count));
        s.push_str(&format!("        \"j_env_coupling\": {},\n", fmt_f64(dw.j_env_coupling)));
        s.push_str(&format!("        \"t_eval\": {},\n", fmt_f64(dw.t_eval)));
        s.push_str(&format!("        \"unitarity_norm_drift\": {},\n", fmt_f64(dw.unitarity_norm_drift)));
        s.push_str(&format!("        \"h_sys_nats\": {},\n", fmt_f64(dw.h_sys_nats)));
        s.push_str(&format!("        \"rho01_t0\": {},\n", fmt_f64(dw.rho01_t0)));
        s.push_str(&format!("        \"rho01_teval\": {},\n", fmt_f64(dw.rho01_teval)));
        s.push_str(&format!("        \"rho00_teval\": {},\n", fmt_f64(dw.rho00_teval)));
        s.push_str(&format!("        \"mutual_info_curve\": {},\n", fmt_f64_vec(&dw.mutual_info_curve)));
        s.push_str(&format!("        \"fragment_fractions\": {},\n", fmt_f64_vec(&dw.fragment_fractions)));
        s.push_str(&format!("        \"complementarity_max_err\": {},\n", fmt_f64(dw.complementarity_max_err)));
        s.push_str(&format!("        \"m_delta_05\": {},\n", dw.m_delta_05));
        s.push_str(&format!("        \"redundancy_r_delta_05\": {},\n", fmt_f64(dw.redundancy_r_delta_05)));
        s.push_str(&format!("        \"plateau_mean_ratio\": {},\n", fmt_f64(dw.plateau_mean_ratio)));
        s.push_str(&format!("        \"j_env_zero_control_unitarity_drift\": {},\n", fmt_f64(dw.j_env_zero_control_unitarity_drift)));
        s.push_str(&format!("        \"j_env_zero_control_rho01_teval\": {},\n", fmt_f64(dw.j_env_zero_control_rho01_teval)));
        s.push_str(&format!("        \"j_env_zero_control_redundancy_r_delta_05\": {},\n", fmt_f64(dw.j_env_zero_control_redundancy_r_delta_05)));
        s.push_str(&format!("        \"j_env_zero_control_plateau_mean_ratio\": {}\n", fmt_f64(dw.j_env_zero_control_plateau_mean_ratio)));
        s.push_str(&format!("      }}{}\n", comma));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"qutrit_sys_n_env\": {},\n", p2.qutrit_sys_n_env));
    s.push_str(&format!("    \"qutrit_sys_h_nats\": {},\n", fmt_f64(p2.qutrit_sys_h_nats)));
    s.push_str(&format!("    \"qutrit_sys_max_offdiag_teval\": {},\n", fmt_f64(p2.qutrit_sys_max_offdiag_teval)));
    s.push_str(&format!("    \"qutrit_sys_complementarity_err\": {},\n", fmt_f64(p2.qutrit_sys_complementarity_err)));
    s.push_str(&format!("    \"qutrit_sys_redundancy_r_delta_05\": {},\n", fmt_f64(p2.qutrit_sys_redundancy_r_delta_05)));
    s.push_str(&format!("    \"haar_scrambled_n_env\": {},\n", p2.haar_scrambled_n_env));
    s.push_str(&format!("    \"haar_scrambled_mi_curve\": {},\n", fmt_f64_vec(&p2.haar_scrambled_mi_curve)));
    s.push_str(&format!("    \"haar_scrambled_redundancy_r_delta_05\": {}\n", fmt_f64(p2.haar_scrambled_redundancy_r_delta_05)));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_ab_initio_atomic_h2\": {\n");
    s.push_str(&format!("    \"method_disclosure\": \"{}\",\n", p3.method_disclosure));
    s.push_str(&format!("    \"iso18_3d_laplacian_halving_ratio\": {},\n", fmt_f64(p3.iso18_3d_laplacian_halving_ratio)));
    s.push_str(&format!("    \"z3_3d_laplacian_halving_ratio\": {},\n", fmt_f64(p3.z3_3d_laplacian_halving_ratio)));
    let h_ns: Vec<usize> = p3.h_grid_levels.iter().map(|g| g.n_grid).collect();
    s.push_str(&format!("    \"h_grid_ns\": {},\n", fmt_usize_vec(&h_ns)));
    s.push_str("    \"h_grid_levels\": [\n");
    for (idx, g) in p3.h_grid_levels.iter().enumerate() {
        let comma = if idx + 1 < p3.h_grid_levels.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"n_grid\": {}, \"e_1s_symanzik_ha\": {}, \"e_1s_symanzik_err\": {}, \"e_1s_z3_ha\": {}, \"e_1s_z3_err\": {}}}{}\n",
            g.n_grid,
            fmt_f64(g.e_1s_symanzik_ha),
            fmt_f64(g.e_1s_symanzik_err),
            fmt_f64(g.e_1s_z3_ha),
            fmt_f64(g.e_1s_z3_err),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"h_radial_symanzik_halving_ratio\": {},\n", fmt_f64(p3.h_radial_symanzik_halving_ratio)));
    s.push_str(&format!("    \"h_radial_order2_halving_ratio\": {},\n", fmt_f64(p3.h_radial_order2_halving_ratio)));
    s.push_str(&format!("    \"h_e1s_ev\": {},\n", fmt_f64(p3.h_e1s_ev)));
    s.push_str(&format!("    \"h_e2s_ev\": {},\n", fmt_f64(p3.h_e2s_ev)));
    s.push_str(&format!("    \"h_e2p_ev\": {},\n", fmt_f64(p3.h_e2p_ev)));
    s.push_str(&format!("    \"h_1s_rel_err_vs_ry\": {},\n", fmt_f64(p3.h_1s_rel_err_vs_ry)));
    s.push_str(&format!("    \"h_1s_virial_t_over_neg_e\": {},\n", fmt_f64(p3.h_1s_virial_t_over_neg_e)));
    s.push_str(&format!("    \"h_1s_virial_v_over_2e\": {},\n", fmt_f64(p3.h_1s_virial_v_over_2e)));
    s.push_str(&format!("    \"h_2p_inv_r3_expectation\": {},\n", fmt_f64(p3.h_2p_inv_r3_expectation)));
    s.push_str(&format!("    \"h_dirac_fs_leading_ev\": {},\n", fmt_f64(p3.h_dirac_fs_leading_ev)));
    s.push_str(&format!("    \"h_dirac_fs_exact_ev\": {},\n", fmt_f64(p3.h_dirac_fs_exact_ev)));
    s.push_str(&format!("    \"h_dirac_fs_exact_ghz\": {},\n", fmt_f64(p3.h_dirac_fs_exact_ghz)));
    s.push_str(&format!("    \"h_dirac_fs_qed_recoil_ghz\": {},\n", fmt_f64(p3.h_dirac_fs_qed_recoil_ghz)));
    s.push_str(&format!("    \"h_dirac_fs_rel_err_vs_nist\": {},\n", fmt_f64(p3.h_dirac_fs_rel_err_vs_nist)));
    s.push_str(&format!("    \"he_hf_ha\": {},\n", fmt_f64(p3.he_hf_ha)));
    s.push_str(&format!("    \"he_hf_ev\": {},\n", fmt_f64(p3.he_hf_ev)));
    s.push_str("    \"he_ci_levels\": [\n");
    for (idx, c) in p3.he_ci_levels.iter().enumerate() {
        let comma = if idx + 1 < p3.he_ci_levels.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"l_max\": {}, \"basis_dim\": {}, \"energy_ha\": {}, \"energy_ev\": {}, \"rel_err_vs_nist\": {}}}{}\n",
            c.l_max,
            c.basis_dim,
            fmt_f64(c.energy_ha),
            fmt_f64(c.energy_ev),
            fmt_f64(c.rel_err_vs_nist),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"he_hylleraas_terms\": {},\n", p3.he_hylleraas_terms));
    s.push_str(&format!("    \"he_hylleraas_ha\": {},\n", fmt_f64(p3.he_hylleraas_ha)));
    s.push_str(&format!("    \"he_hylleraas_ev\": {},\n", fmt_f64(p3.he_hylleraas_ev)));
    s.push_str(&format!("    \"he_hylleraas_rel_err_vs_nist\": {},\n", fmt_f64(p3.he_hylleraas_rel_err_vs_nist)));
    s.push_str(&format!("    \"he_correlation_ha\": {},\n", fmt_f64(p3.he_correlation_ha)));
    s.push_str(&format!("    \"he_correlation_ev\": {},\n", fmt_f64(p3.he_correlation_ev)));
    s.push_str(&format!("    \"h2_self_test_overlap_err\": {},\n", fmt_f64(p3.h2_self_test_overlap_err)));
    s.push_str(&format!("    \"h2_self_test_vee_5_8_err\": {},\n", fmt_f64(p3.h2_self_test_vee_5_8_err)));
    s.push_str(&format!("    \"h2_basis_dim_singlet\": {},\n", p3.h2_basis_dim_singlet));
    s.push_str(&format!("    \"h2_basis_dim_triplet\": {},\n", p3.h2_basis_dim_triplet));
    s.push_str(&format!("    \"h2_r_eq_a0\": {},\n", fmt_f64(p3.h2_r_eq_a0)));
    s.push_str(&format!("    \"h2_r_eq_angstrom\": {},\n", fmt_f64(p3.h2_r_eq_angstrom)));
    s.push_str(&format!("    \"h2_e_min_ha\": {},\n", fmt_f64(p3.h2_e_min_ha)));
    s.push_str(&format!("    \"h2_d_e_ev\": {},\n", fmt_f64(p3.h2_d_e_ev)));
    s.push_str(&format!("    \"h2_zpe_ev\": {},\n", fmt_f64(p3.h2_zpe_ev)));
    s.push_str(&format!("    \"h2_d_0_ev\": {},\n", fmt_f64(p3.h2_d_0_ev)));
    s.push_str(&format!("    \"h2_r_eq_rel_err_vs_nist\": {},\n", fmt_f64(p3.h2_r_eq_rel_err_vs_nist)));
    s.push_str(&format!("    \"h2_d_e_rel_err_vs_nist\": {},\n", fmt_f64(p3.h2_d_e_rel_err_vs_nist)));
    s.push_str(&format!("    \"h2_d_0_rel_err_vs_nist\": {},\n", fmt_f64(p3.h2_d_0_rel_err_vs_nist)));
    s.push_str(&format!("    \"h2_triplet_strictly_repulsive\": {},\n", p3.h2_triplet_strictly_repulsive));
    s.push_str(&format!("    \"h2_triplet_min_above_dissoc_ha\": {},\n", fmt_f64(p3.h2_triplet_min_above_dissoc_ha)));
    s.push_str("    \"h2_curve\": [\n");
    for (idx, pt) in p3.h2_curve.iter().enumerate() {
        let comma = if idx + 1 < p3.h2_curve.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"r_a0\": {}, \"e_singlet_ha\": {}, \"e_triplet_ha\": {}}}{}\n",
            fmt_f64(pt.r_a0),
            fmt_f64(pt.e_singlet_ha),
            fmt_f64(pt.e_triplet_ha),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_args();

    let mut cox = Coxeter3434::new();
    let p1 = run_part1_bell_routing(&cfg, &mut cox);
    let p2 = run_part2_dressed_vacuum_darwinism(&cfg, &mut cox);
    let p3 = run_part3_ab_initio_atomic_h2(&cfg);

    let elapsed = t0.elapsed().as_secs_f64().max(1e-6);
    let json = serialize_json(&cfg, elapsed, &p1, &p2, &p3);

    if let Some(ref path) = cfg.out_path {
        if let Some(parent) = std::path::Path::new(path).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output parent directory");
            }
        }
        fs::write(path, &json).expect("write JSON output");
    }

    let cl_max = p2.spin_clusters.last().unwrap();
    let dw_max = p2.darwinism_sizes.last().unwrap();
    let he_ci_max = p3.he_ci_levels.last().unwrap();
    println!(
        "[bell-vacuum-atomic-p10-rust] mode={} threads={} elapsed={:.3}s",
        cfg.mode.as_str(),
        cfg.threads,
        elapsed
    );
    println!(
        "  Part 1 (Bell Routing, Tier-B defect): bare t=3 eta={:.4} (S<2) vs ideal eta={:.4} (S={:.12}) & leaky(eps={:.3}) eta={:.4} (p_coinc={:.4}, off_ray={}, S={:.6}>2), no_sig=({:.2e},{:.2e},{:.2e})",
        p1.bare_t3_eta,
        p1.routed_eta,
        p1.routed_s_uncond,
        p1.leaky_epsilon_hop,
        p1.leaky_eta,
        p1.leaky_p_coinc,
        p1.leaky_off_ray_docks_visited,
        p1.leaky_s_uncond,
        p1.no_signaling_max_err_a,
        p1.no_signaling_max_err_b,
        p1.leaky_no_signaling_max_err
    );
    println!(
        "  Part 2 (Vacuum & Darwinism): N={} gap={:.4} res={:.2e} area_slope={:.4} R2={:.5} | N_env={} ({} {{3,4,3,4}} edges, drift={:.2e}) |rho01|={:.2e} R_0.05={:.2} (J0={:.2}, qutrit={:.2}, Haar={:.2})",
        cl_max.n_sites,
        cl_max.spectral_gap,
        cl_max.lanczos_residual,
        cl_max.area_law_slope,
        cl_max.area_law_r2,
        dw_max.n_env,
        dw_max.env_edges_count,
        dw_max.unitarity_norm_drift,
        dw_max.rho01_teval,
        dw_max.redundancy_r_delta_05,
        dw_max.j_env_zero_control_redundancy_r_delta_05,
        p2.qutrit_sys_redundancy_r_delta_05,
        p2.haar_scrambled_redundancy_r_delta_05
    );
    println!(
        "  Part 3 (Iso18/Atomic/H2): iso18 3D={:.2}x (Z3={:.2}x), H 1s={:.6} eV (rad={:.2}x), FS={:.5} GHz | He CI(l=4)={:.6} Ha, Hyll={:.6} Ha | H2 R_eq={:.4} a0, D_e={:.4} eV, D_0={:.4} eV, triplet_rep={}",
        p3.iso18_3d_laplacian_halving_ratio,
        p3.z3_3d_laplacian_halving_ratio,
        p3.h_e1s_ev,
        p3.h_radial_symanzik_halving_ratio,
        p3.h_dirac_fs_qed_recoil_ghz,
        he_ci_max.energy_ha,
        p3.he_hylleraas_ha,
        p3.h2_r_eq_a0,
        p3.h2_d_e_ev,
        p3.h2_d_0_ev,
        p3.h2_triplet_strictly_repulsive
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_waveguide_and_bulk_24x24_unitarity() {
        let cox = Coxeter3434::new();
        let s_plus = 0usize;
        let s_minus = cox.opp_slot[s_plus];
        let t_plus = (0..24).find(|&s| cox.dot4(s, s_plus) == 0).unwrap();
        let t_minus = cox.opp_slot[t_plus];

        let u_ideal = build_3434_waveguide_coin(&cox, s_plus, s_minus, t_plus, t_minus, 0.0);
        let u_leaky = build_3434_waveguide_coin(&cox, s_plus, s_minus, t_plus, t_minus, 0.015);
        let u_bulk = build_3434_bare_bulk_coin(&cox);

        assert!(mat24_unitarity_err(&u_ideal) < 1e-14);
        assert!(mat24_unitarity_err(&u_leaky) < 1e-14);
        assert!(mat24_unitarity_err(&u_bulk) < 1e-14);
    }

    #[test]
    fn test_eberhard_5param_threshold_separation() {
        let (s_at_two_thirds, _) = optimize_eberhard_5param(2.0 / 3.0);
        let (s_above, _) = optimize_eberhard_5param(0.70);
        let (s_one, _) = optimize_eberhard_5param(1.0);
        assert!(s_at_two_thirds <= 2.0 + 1e-10, "s(2/3)={s_at_two_thirds}");
        assert!(s_above > 2.0, "s(0.70)={s_above}");
        assert!((s_one - 2.0 * SQRT_2).abs() < 1e-10, "s(1.0)={s_one}");
    }

    #[test]
    fn test_3434_cluster_triangle_free_and_iso18_stencil() {
        let mut cox = Coxeter3434::new();
        for n in [8usize, 10, 12] {
            let (_docks, edges, triangles) = build_3434_induced_cluster(&mut cox, n);
            assert_eq!(triangles, 0);
            assert!(edges.len() >= n + 1);
        }
        let (iso18_ratio, z3_ratio) = test_3d_iso18_symanzik_laplacian();
        assert!(iso18_ratio > 14.5 && iso18_ratio < 16.5);
        assert!(z3_ratio > 3.8 && z3_ratio < 4.2);
    }
}
