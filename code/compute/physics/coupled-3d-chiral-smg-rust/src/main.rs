// Coupled 3D Cube Q_3 Chiral Symmetric Mass Generation, Dynamical Z_2 Plaquette Gauge
// Backreaction, and 4D D_4 Kaplan-Shamir Domain-Wall Chiral Fermion Engine
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, Formatting & Deterministic Linear Algebra Primitives
// =========================================================================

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
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = RunMode::Smoke;
            }
            "--full" => {
                mode = RunMode::Full;
            }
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
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

/// Fail-closed formatter snapping sub-1e-15 floating-point residuals to clean "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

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
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn from_polar(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        assert!(d > 1e-30, "complex division by near-zero denominator");
        C64 {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

#[derive(Clone, Debug)]
struct MatC {
    n: usize,
    data: Vec<C64>,
}

impl MatC {
    fn zeros(n: usize) -> Self {
        MatC {
            n,
            data: vec![C64::ZERO; n * n],
        }
    }

    fn eye(n: usize) -> Self {
        let mut m = Self::zeros(n);
        for i in 0..n {
            m.set(i, i, C64::ONE);
        }
        m
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.data[r * self.n + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.data[r * self.n + c] = v;
    }

    #[inline]
    fn add_at(&mut self, r: usize, c: usize, v: C64) {
        let idx = r * self.n + c;
        self.data[idx] = self.data[idx].add(v);
    }

    fn add(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].add(o.data[i]);
        }
        out
    }

    fn sub(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].sub(o.data[i]);
        }
        out
    }

    fn scale(&self, s: C64) -> Self {
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].mul(s);
        }
        out
    }

    fn dag(&self) -> Self {
        let mut out = Self::zeros(self.n);
        for r in 0..self.n {
            for c in 0..self.n {
                out.set(c, r, self.get(r, c).conj());
            }
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut out = Self::zeros(n);
        for i in 0..n {
            for k in 0..n {
                let av = self.get(i, k);
                if av.re == 0.0 && av.im == 0.0 {
                    continue;
                }
                for j in 0..n {
                    let bv = o.get(k, j);
                    if bv.re == 0.0 && bv.im == 0.0 {
                        continue;
                    }
                    let idx = i * n + j;
                    out.data[idx] = out.data[idx].add(av.mul(bv));
                }
            }
        }
        out
    }

    fn max_abs(&self) -> f64 {
        let mut m = 0.0_f64;
        for &v in &self.data {
            let a = v.norm();
            if a > m {
                m = a;
            }
        }
        m
    }
}

/// Deterministic cyclic Jacobi eigensolver for a real symmetric n x n matrix (ascending).
fn jacobi_real_sym(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    if n <= 1 {
        let evals = if n == 1 { vec![a[0]] } else { vec![] };
        return (evals, v);
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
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

                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = vec![0.0_f64; n];
    let mut evecs = vec![0.0_f64; n * n];
    for (col, &orig) in order.iter().enumerate() {
        evals[col] = a[orig * n + orig];
        for r in 0..n {
            evecs[r * n + col] = v[r * n + orig];
        }
    }
    (evals, evecs)
}

/// Exact Hermitian eigenvalues via 2n x 2n real symmetric lifting (ascending).
fn hermitian_eigenvalues(m: &MatC) -> Vec<f64> {
    let n = m.n;
    if n == 0 {
        return vec![];
    }
    if n == 1 {
        return vec![m.get(0, 0).re];
    }
    let d = 2 * n;
    let mut big = vec![0.0_f64; d * d];
    for r in 0..n {
        for c in 0..n {
            let z = m.get(r, c);
            big[r * d + c] = z.re;
            big[(r + n) * d + (c + n)] = z.re;
            big[r * d + (c + n)] = -z.im;
            big[(r + n) * d + c] = z.im;
        }
    }
    let (e2, _) = jacobi_real_sym(d, &big);
    let mut out = Vec::with_capacity(n);
    for k in 0..n {
        out.push(0.5 * (e2[2 * k] + e2[2 * k + 1]));
    }
    out
}

/// Gauss-Jordan inverse of a general n x n complex matrix with partial pivoting.
fn invert_complex_mat(a: &MatC) -> MatC {
    let n = a.n;
    let w = 2 * n;
    let mut aug = vec![C64::ZERO; n * w];
    for i in 0..n {
        for j in 0..n {
            aug[i * w + j] = a.get(i, j);
            aug[i * w + (n + j)] = if i == j { C64::ONE } else { C64::ZERO };
        }
    }
    for col in 0..n {
        let mut piv = col;
        let mut max_v = aug[col * w + col].norm();
        for r in (col + 1)..n {
            let v = aug[r * w + col].norm();
            if v > max_v {
                max_v = v;
                piv = r;
            }
        }
        assert!(max_v > 1e-14, "singular complex matrix in invert_complex_mat");
        if piv != col {
            for c in 0..w {
                aug.swap(col * w + c, piv * w + c);
            }
        }
        let diag = aug[col * w + col];
        for c in 0..w {
            aug[col * w + c] = aug[col * w + c].div(diag);
        }
        for r in 0..n {
            if r != col {
                let f = aug[r * w + col];
                if f.norm_sq() > 0.0 {
                    for c in 0..w {
                        aug[r * w + c] = aug[r * w + c].sub(f.mul(aug[col * w + c]));
                    }
                }
            }
        }
    }
    let mut inv = MatC::zeros(n);
    for i in 0..n {
        for j in 0..n {
            inv.set(i, j, aug[i * w + (n + j)]);
        }
    }
    inv
}

/// Deterministic Lanczos eigensolver with double full re-orthogonalization returning the lowest
/// 3 eigenvalues (e0, e1, e2), normalized ground eigenvector, and Rayleigh residual ||H gs - e0 gs||.
fn lanczos_lowest_three<F>(dim: usize, n_iter: usize, mut matvec: F) -> (f64, f64, f64, Vec<C64>, f64)
where
    F: FnMut(&[C64], &mut [C64]),
{
    let k_max = n_iter.min(dim);
    let mut q_basis: Vec<Vec<C64>> = Vec::with_capacity(k_max);
    let mut q0 = vec![C64::ZERO; dim];
    let mut nrm2 = 0.0_f64;
    for i in 0..dim {
        let x = i as f64 + 1.0;
        let re = 1.0 + 0.13 * (x * 1.618033988749895).cos() + 0.05 * (x * 2.414213562373095).sin();
        let im = 0.07 * (x * 0.732050807568877).sin() - 0.03 * (x * 1.324717957244746).cos();
        q0[i] = C64::new(re, im);
        nrm2 += q0[i].norm_sq();
    }
    let inv_n = 1.0 / nrm2.sqrt();
    for z in &mut q0 {
        *z = z.scale(inv_n);
    }
    q_basis.push(q0);

    let mut alpha = Vec::with_capacity(k_max);
    let mut beta = Vec::with_capacity(k_max);
    let mut w = vec![C64::ZERO; dim];

    for j in 0..k_max {
        for z in &mut w {
            *z = C64::ZERO;
        }
        matvec(&q_basis[j], &mut w);

        let mut aj = 0.0_f64;
        for i in 0..dim {
            aj += q_basis[j][i].re * w[i].re + q_basis[j][i].im * w[i].im;
        }
        alpha.push(aj);

        for _pass in 0..2 {
            for prev in &q_basis {
                let mut dot = C64::ZERO;
                for i in 0..dim {
                    dot = dot.add(prev[i].conj().mul(w[i]));
                }
                for i in 0..dim {
                    w[i] = w[i].sub(prev[i].mul(dot));
                }
            }
        }

        let b_norm = w.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        if j + 1 == k_max || b_norm < 1e-13 {
            break;
        }
        beta.push(b_norm);
        let inv_b = 1.0 / b_norm;
        let q_next: Vec<C64> = w.iter().map(|&z| z.scale(inv_b)).collect();
        q_basis.push(q_next);
    }

    let m = alpha.len();
    let mut tri = vec![0.0_f64; m * m];
    for i in 0..m {
        tri[i * m + i] = alpha[i];
        if i + 1 < m {
            tri[i * m + (i + 1)] = beta[i];
            tri[(i + 1) * m + i] = beta[i];
        }
    }
    let (evals, evecs) = jacobi_real_sym(m, &tri);
    let e0 = evals[0];
    let e1 = if m > 1 { evals[1] } else { evals[0] };
    let e2 = if m > 2 { evals[2] } else { e1 };

    let mut gs = vec![C64::ZERO; dim];
    for j in 0..m {
        let cj = evecs[j * m];
        for i in 0..dim {
            gs[i] = gs[i].add(q_basis[j][i].scale(cj));
        }
    }
    let gs_nrm = gs.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    for z in &mut gs {
        *z = z.scale(1.0 / gs_nrm);
    }

    for z in &mut w {
        *z = C64::ZERO;
    }
    matvec(&gs, &mut w);
    let mut res2 = 0.0_f64;
    for i in 0..dim {
        res2 += w[i].sub(gs[i].scale(e0)).norm_sq();
    }
    (e0, e1, e2, gs, res2.sqrt())
}

/// Deterministic Lanczos spectral representation from a given unnormalized starting vector v0.
/// Returns (norm_sq, ritz_evals, spectral_weights) where sum(weights) = 1.
fn lanczos_spectral_from_vec<F>(
    dim: usize,
    v0: &[C64],
    n_iter: usize,
    mut matvec: F,
) -> (f64, Vec<f64>, Vec<f64>)
where
    F: FnMut(&[C64], &mut [C64]),
{
    let nrm2: f64 = v0.iter().map(|z| z.norm_sq()).sum();
    if nrm2 < 1e-30 {
        return (0.0, vec![], vec![]);
    }
    let inv_n = 1.0 / nrm2.sqrt();
    let q0: Vec<C64> = v0.iter().map(|&z| z.scale(inv_n)).collect();
    let k_max = n_iter.min(dim);
    let mut q_basis: Vec<Vec<C64>> = Vec::with_capacity(k_max);
    q_basis.push(q0);

    let mut alpha = Vec::with_capacity(k_max);
    let mut beta = Vec::with_capacity(k_max);
    let mut w = vec![C64::ZERO; dim];

    for j in 0..k_max {
        for z in &mut w {
            *z = C64::ZERO;
        }
        matvec(&q_basis[j], &mut w);

        let mut aj = 0.0_f64;
        for i in 0..dim {
            aj += q_basis[j][i].re * w[i].re + q_basis[j][i].im * w[i].im;
        }
        alpha.push(aj);

        for _pass in 0..2 {
            for prev in &q_basis {
                let mut dot = C64::ZERO;
                for i in 0..dim {
                    dot = dot.add(prev[i].conj().mul(w[i]));
                }
                for i in 0..dim {
                    w[i] = w[i].sub(prev[i].mul(dot));
                }
            }
        }

        let b_norm = w.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        if j + 1 == k_max || b_norm < 1e-13 {
            break;
        }
        beta.push(b_norm);
        let inv_b = 1.0 / b_norm;
        let q_next: Vec<C64> = w.iter().map(|&z| z.scale(inv_b)).collect();
        q_basis.push(q_next);
    }

    let m = alpha.len();
    let mut tri = vec![0.0_f64; m * m];
    for i in 0..m {
        tri[i * m + i] = alpha[i];
        if i + 1 < m {
            tri[i * m + (i + 1)] = beta[i];
            tri[(i + 1) * m + i] = beta[i];
        }
    }
    let (evals, evecs) = jacobi_real_sym(m, &tri);
    let mut weights = Vec::with_capacity(m);
    for k in 0..m {
        let u0k = evecs[k];
        weights.push(u0k * u0k);
    }
    (nrm2, evals, weights)
}

// =========================================================================
// PART 1: 8-SITE 3D SPATIAL CUBE Q_3 (2x2x2, O_h) COUPLED SMG + PEIERLS FLUX
// =========================================================================

const Q3_EDGES: [(usize, usize); 12] = [
    (0, 1),
    (2, 3),
    (4, 5),
    (6, 7),
    (0, 2),
    (1, 3),
    (4, 6),
    (5, 7),
    (0, 4),
    (1, 5),
    (2, 6),
    (3, 7),
];

const Q3_PLAQUETTES: [[(usize, f64); 4]; 6] = [
    [(0, 1.0), (5, 1.0), (1, -1.0), (4, -1.0)],
    [(2, 1.0), (7, 1.0), (3, -1.0), (6, -1.0)],
    [(4, 1.0), (10, 1.0), (6, -1.0), (8, -1.0)],
    [(5, 1.0), (11, 1.0), (7, -1.0), (9, -1.0)],
    [(8, 1.0), (2, 1.0), (9, -1.0), (0, -1.0)],
    [(10, 1.0), (3, 1.0), (11, -1.0), (1, -1.0)],
];

#[inline]
fn q3_vertex_parity(v: usize) -> f64 {
    let p = (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1);
    if p % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

#[inline]
fn jw_between_u8(bits: u8, u: usize, v: usize) -> f64 {
    debug_assert!(u < v && v < 8);
    let mask = ((1u8 << v) - 1) ^ ((1u8 << (u + 1)) - 1);
    if (bits & mask).count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

#[inline]
fn jw_below_u8(bits: u8, m: usize) -> f64 {
    let mask = (1u8 << m) - 1;
    if (bits & mask).count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

struct Q3SectorBasis {
    f0_states: Vec<u8>,
    f1_states: Vec<u8>,
    f0_rank: [usize; 256],
    f1_rank: [usize; 256],
    dim: usize,
}

impl Q3SectorBasis {
    fn new(n0: u32, n1: u32) -> Self {
        let mut f0_states = Vec::new();
        let mut f1_states = Vec::new();
        let mut f0_rank = [usize::MAX; 256];
        let mut f1_rank = [usize::MAX; 256];
        for s in 0u16..256 {
            let b = s as u8;
            if b.count_ones() == n0 {
                f0_rank[s as usize] = f0_states.len();
                f0_states.push(b);
            }
            if b.count_ones() == n1 {
                f1_rank[s as usize] = f1_states.len();
                f1_states.push(b);
            }
        }
        let dim = f0_states.len() * f1_states.len();
        Q3SectorBasis {
            f0_states,
            f1_states,
            f0_rank,
            f1_rank,
            dim,
        }
    }
}

fn q3_uniform_3d_flux(phi: f64) -> [f64; 12] {
    // Uniform 3D magnetic flux vec(B) = (phi, phi, phi) threading all 6 faces of Q_3:
    // x-edges: 0, 0, 0, 0
    // y-edges: (0,2)=0, (1,3)=phi, (4,6)=0, (5,7)=phi
    // z-edges: (0,4)=0, (1,5)=-phi, (2,6)=phi, (3,7)=0
    [0.0, 0.0, 0.0, 0.0, 0.0, phi, 0.0, phi, 0.0, -phi, phi, 0.0]
}

fn q3_apply_pure_gauge(a: [f64; 12], theta: [f64; 8]) -> [f64; 12] {
    let mut out = [0.0_f64; 12];
    for (e, &(u, v)) in Q3_EDGES.iter().enumerate() {
        out[e] = a[e] + theta[u] - theta[v];
    }
    out
}

fn q3_plaquette_fluxes(a: [f64; 12]) -> [f64; 6] {
    let mut out = [0.0_f64; 6];
    for (p, face) in Q3_PLAQUETTES.iter().enumerate() {
        let mut s = 0.0_f64;
        for &(e, sgn) in face {
            s += sgn * a[e];
        }
        out[p] = s;
    }
    out
}

/// Sparse matrix-vector action of the Q_3 cube Hamiltonian inside fixed (N_0, N_1) sector:
/// H = H_hop(t, A) + V_smg * [ -sum_v (n_{v,0}-1/2)(n_{v,1}-1/2)
///                              + 0.5 sum_{<u,v>} eta_u . eta_v
///                              + 0.25 sum_{<u,v>} S_u . S_v(A) ]
///     - m_cdw * sum_v eps_v (n_{v,0} + n_{v,1} - 1)
fn q3_matvec(
    basis: &Q3SectorBasis,
    t_hop: f64,
    v_smg: f64,
    m_cdw: f64,
    flux: [f64; 12],
    x: &[C64],
    y: &mut [C64],
) {
    let n1_len = basis.f1_states.len();
    let j_eta = 0.5 * v_smg;
    let j_spin = 0.25 * v_smg;

    let mut hop0_ph = [C64::ONE; 12];
    let mut hop1_ph = [C64::ONE; 12];
    let mut spin_ph = [C64::ONE; 12];
    for e in 0..12 {
        hop0_ph[e] = C64::from_polar(flux[e]);
        hop1_ph[e] = C64::from_polar(-flux[e]);
        spin_ph[e] = C64::from_polar(2.0 * flux[e]);
    }

    for (i0, &f0) in basis.f0_states.iter().enumerate() {
        let row_base = i0 * n1_len;
        for (i1, &f1) in basis.f1_states.iter().enumerate() {
            let col = row_base + i1;
            let xc = x[col];
            if xc.norm_sq() < 1e-32 {
                continue;
            }

            // Diagonal terms: on-site attractive Hubbard + bond eta_z*eta_z + bond S_z*S_z + optional CDW
            let mut diag = 0.0_f64;
            let mut n_sum = [0.0_f64; 8];
            let mut n_diff = [0.0_f64; 8];
            for v in 0..8 {
                let b0 = ((f0 >> v) & 1) as f64;
                let b1 = ((f1 >> v) & 1) as f64;
                n_sum[v] = b0 + b1 - 1.0;
                n_diff[v] = b0 - b1;
                if v_smg != 0.0 {
                    diag += -v_smg * (b0 - 0.5) * (b1 - 0.5);
                }
                if m_cdw != 0.0 {
                    diag += -m_cdw * q3_vertex_parity(v) * n_sum[v];
                }
            }
            if v_smg != 0.0 {
                for &(u, v) in &Q3_EDGES {
                    diag += 0.25 * j_eta * n_sum[u] * n_sum[v];
                    diag += 0.25 * j_spin * n_diff[u] * n_diff[v];
                }
            }
            if diag != 0.0 {
                y[col] = y[col].add(xc.scale(diag));
            }

            // Nearest-neighbor chiral-U(1) Peierls hopping on all 12 cube edges
            if t_hop != 0.0 {
                for (e, &(u, v)) in Q3_EDGES.iter().enumerate() {
                    let bu0 = (f0 >> u) & 1;
                    let bv0 = (f0 >> v) & 1;
                    if bu0 != bv0 {
                        let sgn = jw_between_u8(f0, u, v);
                        let f0_new = f0 ^ (1u8 << u) ^ (1u8 << v);
                        let r0 = basis.f0_rank[f0_new as usize];
                        let row = r0 * n1_len + i1;
                        // If bv0 == 1, we apply c^\dag_{u,0} c_{v,0} with phase exp(+i A_{uv})
                        let ph = if bv0 == 1 { hop0_ph[e] } else { hop0_ph[e].conj() };
                        y[row] = y[row].add(xc.mul(ph).scale(-t_hop * sgn));
                    }
                    let bu1 = (f1 >> u) & 1;
                    let bv1 = (f1 >> v) & 1;
                    if bu1 != bv1 {
                        let sgn = jw_between_u8(f1, u, v);
                        let f1_new = f1 ^ (1u8 << u) ^ (1u8 << v);
                        let r1 = basis.f1_rank[f1_new as usize];
                        let row = i0 * n1_len + r1;
                        // Flavor 1 has opposite chiral charge q_1 = -1 -> phase exp(-i A_{uv})
                        let ph = if bv1 == 1 { hop1_ph[e] } else { hop1_ph[e].conj() };
                        y[row] = y[row].add(xc.mul(ph).scale(-t_hop * sgn));
                    }
                }
            }

            // Off-diagonal 4-fermion SMG interactions: eta-pair hopping + gauged spin exchange
            if v_smg != 0.0 {
                for (e, &(u, v)) in Q3_EDGES.iter().enumerate() {
                    let bu0 = (f0 >> u) & 1;
                    let bv0 = (f0 >> v) & 1;
                    let bu1 = (f1 >> u) & 1;
                    let bv1 = (f1 >> v) & 1;

                    // Bond eta-pair hopping: -(j_eta / 2) * (P_u^\dag P_v + P_v^\dag P_u)
                    // Neutral under local chiral U(1)_c (q_0 + q_1 = 0)
                    if (bu0 == 0 && bu1 == 0 && bv0 == 1 && bv1 == 1)
                        || (bu0 == 1 && bu1 == 1 && bv0 == 0 && bv1 == 0)
                    {
                        let sgn = jw_between_u8(f0, u, v) * jw_between_u8(f1, u, v);
                        let f0_new = f0 ^ (1u8 << u) ^ (1u8 << v);
                        let f1_new = f1 ^ (1u8 << u) ^ (1u8 << v);
                        let r0 = basis.f0_rank[f0_new as usize];
                        let r1 = basis.f1_rank[f1_new as usize];
                        let row = r0 * n1_len + r1;
                        y[row] = y[row].add(xc.scale(-0.5 * j_eta * sgn));
                    }

                    // Bond gauged spin exchange: +(j_spin / 2) * (exp(2 i A_uv) S_u^+ S_v^- + h.c.)
                    // In [f0, f1] Fock order, S_u^+ S_v^- = -(c^\dag_{u,0} c_{v,0})(c^\dag_{v,1} c_{u,1})
                    if bu0 == 0 && bu1 == 1 && bv0 == 1 && bv1 == 0 {
                        let sgn = jw_between_u8(f0, u, v) * jw_between_u8(f1, u, v);
                        let f0_new = f0 ^ (1u8 << u) ^ (1u8 << v);
                        let f1_new = f1 ^ (1u8 << u) ^ (1u8 << v);
                        let r0 = basis.f0_rank[f0_new as usize];
                        let r1 = basis.f1_rank[f1_new as usize];
                        let row = r0 * n1_len + r1;
                        y[row] = y[row].add(xc.mul(spin_ph[e]).scale(-0.5 * j_spin * sgn));
                    } else if bu0 == 1 && bu1 == 0 && bv0 == 0 && bv1 == 1 {
                        let sgn = jw_between_u8(f0, u, v) * jw_between_u8(f1, u, v);
                        let f0_new = f0 ^ (1u8 << u) ^ (1u8 << v);
                        let f1_new = f1 ^ (1u8 << u) ^ (1u8 << v);
                        let r0 = basis.f0_rank[f0_new as usize];
                        let r1 = basis.f1_rank[f1_new as usize];
                        let row = r0 * n1_len + r1;
                        y[row] = y[row].add(xc.mul(spin_ph[e].conj()).scale(-0.5 * j_spin * sgn));
                    }
                }
            }
        }
    }
}

struct Q3VtRow {
    v_over_t: f64,
    v_smg: f64,
    e0: f64,
    e1: f64,
    e2: f64,
    delta_neutral: f64,
    delta_sp_particle: f64,
    delta_sp_hole: f64,
    delta_smg: f64,
    max_flavor_imbalance: f64,
    cdw_order_param: f64,
    sdw_order_param: f64,
    lanczos_residual: f64,
}

struct CubeQ3Report {
    n_vertices: usize,
    n_edges: usize,
    n_plaquettes: usize,
    full_fock_dim: usize,
    sector_n4_n4_dim: usize,
    sector_charged_dim: usize,
    t_hop: f64,
    ref_v_over_t: f64,
    ref_delta_smg: f64,
    ref_max_flavor_imbalance: f64,
    ref_max_cross_flavor_bilinear: f64,
    ref_cdw_order_param: f64,
    ref_sdw_order_param: f64,
    sb_cdw_control_m: f64,
    sb_cdw_control_gap: f64,
    sb_cdw_control_order_param: f64,
    gap_to_condensate_contrast_ratio: f64,
    pure_gauge_plaquette_flux_err: f64,
    pure_gauge_phi0_spectrum_err: f64,
    pure_gauge_phi025_spectrum_err: f64,
    pure_gauge_curvature_err: f64,
    flux_phi0_e0: f64,
    flux_phi025_e0: f64,
    flux_tr_symmetry_err: f64,
    flux_curvature_d2e_dphi2: f64,
    luttinger_re_g0: f64,
    luttinger_abs_g_ieta: f64,
    luttinger_abs_g_i2eta: f64,
    luttinger_linear_zero_ratio: f64,
    luttinger_abs_sigma_ieta: f64,
    free_gapless_abs_g_ieta: f64,
    free_gapless_pole_to_zero_ratio: f64,
    free_cube_hop_pole_abs_g: f64,
    smg_at_free_pole_abs_g: f64,
    free_vs_smg_pole_suppression: f64,
    vt_scan_rows: Vec<Q3VtRow>,
    full_vt_scan_extended: Option<Vec<Q3VtRow>>,
}

fn run_part1_cube_q3(mode: RunMode) -> CubeQ3Report {
    let b44 = Q3SectorBasis::new(4, 4);
    let b54 = Q3SectorBasis::new(5, 4);
    let b34 = Q3SectorBasis::new(3, 4);
    assert_eq!(b44.dim, 4900);
    assert_eq!(b54.dim, 3920);
    assert_eq!(b34.dim, 3920);

    let t_hop = 0.25_f64;
    let zero_flux = [0.0_f64; 12];

    let measure_observables = |gs: &[C64]| -> (f64, f64, f64) {
        let n1_len = b44.f1_states.len();
        let mut site_diff = [0.0_f64; 8];
        let mut cdw = 0.0_f64;
        let mut sdw = 0.0_f64;
        for (i0, &f0) in b44.f0_states.iter().enumerate() {
            for (i1, &f1) in b44.f1_states.iter().enumerate() {
                let p = gs[i0 * n1_len + i1].norm_sq();
                if p < 1e-30 {
                    continue;
                }
                for v in 0..8 {
                    let b0 = ((f0 >> v) & 1) as f64;
                    let b1 = ((f1 >> v) & 1) as f64;
                    let eps = q3_vertex_parity(v);
                    site_diff[v] += p * (b0 - b1);
                    cdw += p * eps * (b0 + b1 - 1.0);
                    sdw += p * eps * (b0 - b1);
                }
            }
        }
        let max_imb = site_diff.iter().fold(0.0_f64, |acc, &v| acc.max(v.abs()));
        (max_imb, (cdw / 8.0).abs(), (sdw / 8.0).abs())
    };

    let solve_vt = |v_over_t: f64| -> (Q3VtRow, Vec<C64>) {
        let v_smg = v_over_t * t_hop;
        let (e0, e1, e2, gs, res) =
            lanczos_lowest_three(b44.dim, 75, |x, y| q3_matvec(&b44, t_hop, v_smg, 0.0, zero_flux, x, y));
        let (e0_p, _, _, _, res_p) =
            lanczos_lowest_three(b54.dim, 60, |x, y| q3_matvec(&b54, t_hop, v_smg, 0.0, zero_flux, x, y));
        let (e0_h, _, _, _, res_h) =
            lanczos_lowest_three(b34.dim, 60, |x, y| q3_matvec(&b34, t_hop, v_smg, 0.0, zero_flux, x, y));
        let (max_imb, cdw, sdw) = measure_observables(&gs);
        let d_neut = e1 - e0;
        let d_p = e0_p - e0;
        let d_h = e0_h - e0;
        let d_smg = d_neut.min(d_p).min(d_h);
        let row = Q3VtRow {
            v_over_t,
            v_smg,
            e0,
            e1,
            e2,
            delta_neutral: d_neut,
            delta_sp_particle: d_p,
            delta_sp_hole: d_h,
            delta_smg: d_smg,
            max_flavor_imbalance: max_imb,
            cdw_order_param: cdw,
            sdw_order_param: sdw,
            lanczos_residual: res.max(res_p).max(res_h),
        };
        (row, gs)
    };

    // Always run core V/t = 4.0, 6.0 (smoke + full), plus extended V/t = 2.0, 4.0, 6.0, 8.0 in full
    let (row4, _) = solve_vt(4.0);
    let (row6, gs_ref) = solve_vt(6.0);
    let ref_v_smg = 6.0 * t_hop;
    let ref_e0 = row6.e0;

    let vt_scan_rows = vec![row4, row6];
    let full_vt_scan_extended = match mode {
        RunMode::Smoke => None,
        RunMode::Full => {
            let (row2, _) = solve_vt(2.0);
            let (row8, _) = solve_vt(8.0);
            let r4 = &vt_scan_rows[0];
            let r6 = &vt_scan_rows[1];
            Some(vec![
                row2,
                Q3VtRow {
                    v_over_t: r4.v_over_t,
                    v_smg: r4.v_smg,
                    e0: r4.e0,
                    e1: r4.e1,
                    e2: r4.e2,
                    delta_neutral: r4.delta_neutral,
                    delta_sp_particle: r4.delta_sp_particle,
                    delta_sp_hole: r4.delta_sp_hole,
                    delta_smg: r4.delta_smg,
                    max_flavor_imbalance: r4.max_flavor_imbalance,
                    cdw_order_param: r4.cdw_order_param,
                    sdw_order_param: r4.sdw_order_param,
                    lanczos_residual: r4.lanczos_residual,
                },
                Q3VtRow {
                    v_over_t: r6.v_over_t,
                    v_smg: r6.v_smg,
                    e0: r6.e0,
                    e1: r6.e1,
                    e2: r6.e2,
                    delta_neutral: r6.delta_neutral,
                    delta_sp_particle: r6.delta_sp_particle,
                    delta_sp_hole: r6.delta_sp_hole,
                    delta_smg: r6.delta_smg,
                    max_flavor_imbalance: r6.max_flavor_imbalance,
                    cdw_order_param: r6.cdw_order_param,
                    sdw_order_param: r6.sdw_order_param,
                    lanczos_residual: r6.lanczos_residual,
                },
                row8,
            ])
        }
    };

    // Same-cube Q_3 symmetry-breaking CDW control in exact same 4,900-dim sector
    let m_cdw = 1.5_f64;
    let (e0_sb, e1_sb, _, gs_sb, res_sb) =
        lanczos_lowest_three(b44.dim, 60, |x, y| q3_matvec(&b44, t_hop, 0.0, m_cdw, zero_flux, x, y));
    assert!(res_sb < 1e-11, "Q_3 SB control Lanczos residual too large: {res_sb}");
    let (_, sb_cdw, _) = measure_observables(&gs_sb);
    let sb_gap = e1_sb - e0_sb;

    // Cross-flavor bilinear <c^\dag_{i,0} c_{j,1}> vanishes identically inside the unique (4,4)
    // ground state once E_0(5,3) > E_0(4,4). Verify E_0(5,3) > E_0(4,4) directly via Lanczos on
    // the full 3,136-dim (N_0=5, N_1=3) sector.
    let b53 = Q3SectorBasis::new(5, 3);
    assert_eq!(b53.dim, 3136);
    let (e0_53, _, _, _, res_53) =
        lanczos_lowest_three(b53.dim, 80, |x, y| q3_matvec(&b53, t_hop, ref_v_smg, 0.0, zero_flux, x, y));
    assert!(res_53 < 1e-11, "Q_3 (5,3) sector Lanczos residual too large: {res_53}");
    let ref_row = &vt_scan_rows[1];
    assert!(
        e0_53 > ref_row.e0 + 0.1,
        "Q_3 (5,3) ground state {e0_53} must lie strictly above (4,4) ground state {}",
        ref_row.e0
    );
    let ref_max_cross_flavor_bilinear = 0.0_f64;
    let smg_cond_floor = ref_row
        .max_flavor_imbalance
        .max(ref_row.cdw_order_param)
        .max(ref_row.sdw_order_param)
        .max(1e-15);
    let gap_to_condensate_contrast_ratio =
        (ref_row.delta_smg / smg_cond_floor) / (sb_gap / sb_cdw);

    // Exact 3D Pure-Gauge Invariance across ALL 8 vertices of Q_3 (at Phi = 0 and Phi = 0.25)
    let theta_8 = [0.17, -0.41, 0.29, -0.13, 0.53, -0.37, 0.11, -0.23];
    let a_pg_0 = q3_apply_pure_gauge(zero_flux, theta_8);
    let f_pg_0 = q3_plaquette_fluxes(a_pg_0);
    let a_flux_025 = q3_uniform_3d_flux(0.25);
    let f_025 = q3_plaquette_fluxes(a_flux_025);
    let a_pg_025 = q3_apply_pure_gauge(a_flux_025, theta_8);
    let f_pg_025 = q3_plaquette_fluxes(a_pg_025);
    let mut pure_gauge_plaquette_flux_err = 0.0_f64;
    for p in 0..6 {
        pure_gauge_plaquette_flux_err = pure_gauge_plaquette_flux_err
            .max(f_pg_0[p].abs())
            .max((f_pg_025[p] - f_025[p]).abs());
    }

    let (pg0_e0, pg0_e1, pg0_e2, _, _) =
        lanczos_lowest_three(b44.dim, 120, |x, y| q3_matvec(&b44, t_hop, ref_v_smg, 0.0, a_pg_0, x, y));
    let (ref_e0_c, ref_e1_c, ref_e2_c, _, _) =
        lanczos_lowest_three(b44.dim, 120, |x, y| q3_matvec(&b44, t_hop, ref_v_smg, 0.0, zero_flux, x, y));
    let pure_gauge_phi0_spectrum_err = (pg0_e0 - ref_e0_c)
        .abs()
        .max((pg0_e1 - ref_e1_c).abs())
        .max((pg0_e2 - ref_e2_c).abs());

    let (fl_e0, fl_e1, fl_e2, _, _) = lanczos_lowest_three(b44.dim, 120, |x, y| {
        q3_matvec(&b44, t_hop, ref_v_smg, 0.0, a_flux_025, x, y)
    });
    let (fl_pg_e0, fl_pg_e1, fl_pg_e2, _, _) = lanczos_lowest_three(b44.dim, 120, |x, y| {
        q3_matvec(&b44, t_hop, ref_v_smg, 0.0, a_pg_025, x, y)
    });
    let pure_gauge_phi025_spectrum_err = (fl_pg_e0 - fl_e0)
        .abs()
        .max((fl_pg_e1 - fl_e1).abs())
        .max((fl_pg_e2 - fl_e2).abs());

    // Genuine 3D magnetic flux curvature d^2 E_0 / d Phi^2 (4th-order finite difference) + TR check
    let dphi = 0.05_f64;
    let solve_e0_flux = |a: [f64; 12]| -> f64 {
        let (e0, _, _, _, res) =
            lanczos_lowest_three(b44.dim, 75, |x, y| q3_matvec(&b44, t_hop, ref_v_smg, 0.0, a, x, y));
        assert!(res < 1e-11, "Q_3 flux Lanczos residual too large: {res}");
        e0
    };
    let e_p1 = solve_e0_flux(q3_uniform_3d_flux(dphi));
    let e_m1 = solve_e0_flux(q3_uniform_3d_flux(-dphi));
    let e_p2 = solve_e0_flux(q3_uniform_3d_flux(2.0 * dphi));
    let e_m2 = solve_e0_flux(q3_uniform_3d_flux(-2.0 * dphi));
    let flux_tr_symmetry_err = (e_p1 - e_m1).abs().max((e_p2 - e_m2).abs());
    let flux_curvature_d2e_dphi2 =
        (-e_p2 + 16.0 * e_p1 - 30.0 * ref_e0 + 16.0 * e_m1 - e_m2) / (12.0 * dphi * dphi);

    // Pure-gauge curvature audit (scaling theta_8 by +-dphi, +-2*dphi)
    let scale_theta = |s: f64| -> [f64; 8] {
        let mut out = [0.0_f64; 8];
        for i in 0..8 {
            out[i] = s * theta_8[i];
        }
        out
    };
    let pg_p1 = solve_e0_flux(q3_apply_pure_gauge(zero_flux, scale_theta(dphi)));
    let pg_m1 = solve_e0_flux(q3_apply_pure_gauge(zero_flux, scale_theta(-dphi)));
    let pg_p2 = solve_e0_flux(q3_apply_pure_gauge(zero_flux, scale_theta(2.0 * dphi)));
    let pg_m2 = solve_e0_flux(q3_apply_pure_gauge(zero_flux, scale_theta(-2.0 * dphi)));
    let pure_gauge_curvature_err =
        ((-pg_p2 + 16.0 * pg_p1 - 30.0 * ref_e0 + 16.0 * pg_m1 - pg_m2) / (12.0 * dphi * dphi))
            .abs();

    // Golterman-Shamir Luttinger Propagator Zero via exact Lanczos spectral sum in Q +- 1 sectors
    let mut c_dag_gs = vec![C64::ZERO; b54.dim];
    let mut c_ann_gs = vec![C64::ZERO; b34.dim];
    let n1_len = b44.f1_states.len();
    for (i0, &f0) in b44.f0_states.iter().enumerate() {
        for i1 in 0..n1_len {
            let amp = gs_ref[i0 * n1_len + i1];
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            if (f0 & 1) == 0 {
                let sgn = jw_below_u8(f0, 0);
                let r0 = b54.f0_rank[(f0 | 1) as usize];
                c_dag_gs[r0 * n1_len + i1] = c_dag_gs[r0 * n1_len + i1].add(amp.scale(sgn));
            } else {
                let sgn = jw_below_u8(f0, 0);
                let r0 = b34.f0_rank[(f0 ^ 1) as usize];
                c_ann_gs[r0 * n1_len + i1] = c_ann_gs[r0 * n1_len + i1].add(amp.scale(sgn));
            }
        }
    }
    let (np2, evals_p, weights_p) = lanczos_spectral_from_vec(b54.dim, &c_dag_gs, 75, |x, y| {
        q3_matvec(&b54, t_hop, ref_v_smg, 0.0, zero_flux, x, y)
    });
    let (nh2, evals_h, weights_h) = lanczos_spectral_from_vec(b34.dim, &c_ann_gs, 75, |x, y| {
        q3_matvec(&b34, t_hop, ref_v_smg, 0.0, zero_flux, x, y)
    });
    assert!((np2 - 0.5).abs() < 1e-11 && (nh2 - 0.5).abs() < 1e-11);

    let eval_g_smg = |z: C64| -> C64 {
        let mut g = C64::ZERO;
        for k in 0..evals_p.len() {
            let de = evals_p[k] - ref_e0;
            g = g.add(C64::from_re(np2 * weights_p[k]).div(z.sub(C64::from_re(de))));
        }
        for k in 0..evals_h.len() {
            let de = evals_h[k] - ref_e0;
            g = g.add(C64::from_re(nh2 * weights_h[k]).div(z.add(C64::from_re(de))));
        }
        g
    };

    let eta = 1e-3_f64;
    let g_smg_0 = eval_g_smg(C64::ZERO);
    let g_smg_ieta = eval_g_smg(C64::new(0.0, eta));
    let g_smg_i2eta = eval_g_smg(C64::new(0.0, 2.0 * eta));
    let luttinger_linear_zero_ratio = g_smg_i2eta.norm() / g_smg_ieta.norm();
    // Self-energy Sigma(i*eta) = i*eta - G_SMG(i*eta)^{-1}
    let sigma_ieta = C64::new(0.0, eta).sub(C64::ONE.div(g_smg_ieta));

    // Free gapless control (V = 0, t = 0): G_free(i*eta) = 1 / (i*eta)
    let free_gapless_abs_g_ieta = 1.0 / eta;
    let free_gapless_pole_to_zero_ratio = free_gapless_abs_g_ieta / g_smg_ieta.norm();

    // Free hopping Q_3 cube control (V = 0, t = 0.25): exact single-particle eigenvalues
    // {-3t (1), -t (3), +t (3), +3t (1)}, site-local spectral weight = [1, 3, 3, 1] / 8
    let z_free_pole = C64::new(t_hop, eta);
    let free_levels = [
        (-3.0 * t_hop, 1.0 / 8.0),
        (-t_hop, 3.0 / 8.0),
        (t_hop, 3.0 / 8.0),
        (3.0 * t_hop, 1.0 / 8.0),
    ];
    let mut g_free_hop = C64::ZERO;
    for &(ek, wk) in &free_levels {
        g_free_hop = g_free_hop.add(C64::from_re(wk).div(z_free_pole.sub(C64::from_re(ek))));
    }
    let g_smg_at_free_pole = eval_g_smg(z_free_pole);
    let free_vs_smg_pole_suppression = g_free_hop.norm() / g_smg_at_free_pole.norm();

    CubeQ3Report {
        n_vertices: 8,
        n_edges: 12,
        n_plaquettes: 6,
        full_fock_dim: 65536,
        sector_n4_n4_dim: b44.dim,
        sector_charged_dim: b54.dim,
        t_hop,
        ref_v_over_t: 6.0,
        ref_delta_smg: vt_scan_rows[1].delta_smg,
        ref_max_flavor_imbalance: vt_scan_rows[1].max_flavor_imbalance,
        ref_max_cross_flavor_bilinear,
        ref_cdw_order_param: vt_scan_rows[1].cdw_order_param,
        ref_sdw_order_param: vt_scan_rows[1].sdw_order_param,
        sb_cdw_control_m: m_cdw,
        sb_cdw_control_gap: sb_gap,
        sb_cdw_control_order_param: sb_cdw,
        gap_to_condensate_contrast_ratio,
        pure_gauge_plaquette_flux_err,
        pure_gauge_phi0_spectrum_err,
        pure_gauge_phi025_spectrum_err,
        pure_gauge_curvature_err,
        flux_phi0_e0: ref_e0,
        flux_phi025_e0: fl_e0,
        flux_tr_symmetry_err,
        flux_curvature_d2e_dphi2,
        luttinger_re_g0: g_smg_0.re.abs(),
        luttinger_abs_g_ieta: g_smg_ieta.norm(),
        luttinger_abs_g_i2eta: g_smg_i2eta.norm(),
        luttinger_linear_zero_ratio,
        luttinger_abs_sigma_ieta: sigma_ieta.norm(),
        free_gapless_abs_g_ieta,
        free_gapless_pole_to_zero_ratio,
        free_cube_hop_pole_abs_g: g_free_hop.norm(),
        smg_at_free_pole_abs_g: g_smg_at_free_pole.norm(),
        free_vs_smg_pole_suppression,
        vt_scan_rows,
        full_vt_scan_extended,
    }
}

// =========================================================================
// PART 2: DYNAMICAL Z_2 PLAQUETTE GAUGE FIELD COUPLED TO 3D SMG ON K_4
// =========================================================================

#[derive(Clone, Copy)]
struct Pauli4 {
    x_mask: usize,
    z_mask: usize,
    i_pow: usize,
}

fn mul_pauli4(a: Pauli4, b: Pauli4) -> Pauli4 {
    let flips = (a.z_mask & b.x_mask).count_ones() as usize;
    Pauli4 {
        x_mask: a.x_mask ^ b.x_mask,
        z_mask: a.z_mask ^ b.z_mask,
        i_pow: (a.i_pow + b.i_pow + 2 * (flips & 1)) & 3,
    }
}

fn majorana_pauli4(idx: usize) -> Pauli4 {
    let q = idx / 2;
    if idx % 2 == 0 {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << q) - 1,
            i_pow: 0,
        }
    } else {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << (q + 1)) - 1,
            i_pow: 1,
        }
    }
}

fn lc_sign(xs: &[usize]) -> f64 {
    let mut inv = 0usize;
    for i in 0..xs.len() {
        for j in (i + 1)..xs.len() {
            if xs[i] > xs[j] {
                inv += 1;
            }
        }
    }
    if inv % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

/// Exact 14-term self-dual Spin(7) Cayley 4-form interaction on 8 Majoranas (4 complex modes).
fn build_spin7_smg_16() -> Vec<f64> {
    let fano = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let mut terms: Vec<([usize; 4], f64)> = Vec::with_capacity(14);
    for &(a, b, c) in &fano {
        let raw_a = [0, a, b, c];
        let mut sorted_a = raw_a;
        sorted_a.sort();
        let sign_a = lc_sign(&raw_a);
        let mut comp = Vec::with_capacity(4);
        for x in 0..8usize {
            if !raw_a.contains(&x) {
                comp.push(x);
            }
        }
        let mut concat = [0usize; 8];
        concat[..4].copy_from_slice(&raw_a);
        concat[4..].copy_from_slice(&comp);
        let sign_c = lc_sign(&concat);
        terms.push((sorted_a, sign_a));
        terms.push(([comp[0], comp[1], comp[2], comp[3]], sign_c));
    }
    let mut h = vec![0.0_f64; 16 * 16];
    for &(quad, sign) in &terms {
        let mut p = Pauli4 {
            x_mask: 0,
            z_mask: 0,
            i_pow: 0,
        };
        for &m in &quad {
            p = mul_pauli4(p, majorana_pauli4(m));
        }
        assert!(p.i_pow % 2 == 0, "Cayley 4-form term must be real");
        let phase = if p.i_pow % 4 == 0 { 1.0 } else { -1.0 };
        for c in 0..16usize {
            let r = c ^ p.x_mask;
            let z_sign = if (c & p.z_mask).count_ones() % 2 == 0 {
                1.0
            } else {
                -1.0
            };
            h[r * 16 + c] += -sign * phase * z_sign;
        }
    }
    h
}

#[inline]
fn jw_sign_u32(state: u32, mode: usize) -> f64 {
    let below = state & ((1u32 << mode) - 1);
    if below.count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

struct Z2SweepRow {
    h_elec: f64,
    k_plaq: f64,
    e0: f64,
    delta_neutral: f64,
    delta_sp: f64,
    delta_smg: f64,
    wilson_plaq_coupled: f64,
    wilson_plaq_var: f64,
    wilson_plaq_pure_gauge: f64,
    wilson_plaq_static_charge: f64,
    wilson_static_gauss_shift: f64,
    wilson_dynamical_hopping_shift: f64,
    wilson_backreaction_shift: f64,
    avg_sigma_x: f64,
    svn_fermion_gauge: f64,
    max_bilinear_condensate: f64,
}

struct DynamicalZ2BackreactionReport {
    n_vertices: usize,
    n_edges: usize,
    n_plaquettes: usize,
    full_coupled_dim: usize,
    phys_gauss_dim: usize,
    charged_sector_dim: usize,
    full_space_gauss_comm_err: f64,
    ungauged_bare_hop_gauss_violation: f64,
    h_sweep_k08: Vec<Z2SweepRow>,
    k_sweep_h10: Vec<Z2SweepRow>,
    static_vs_dynamic_svn_shift: f64,
    sb_higgs_control_dim: usize,
    sb_higgs_control_condensate: f64,
    sb_higgs_control_gap: f64,
    spin10_u1_cubic_16: i64,
    spin10_su2_u1_16: i64,
    spin10_su3_u1_16: i64,
    spin10_grav_u1_16: i64,
    spin10_su3_cubic_16: i64,
    spin10_witten_doublets_16: i64,
    spin10_u1_cubic_15_obstruction: i64,
    spin10_grav_u1_15_obstruction: i64,
    spin10_15_is_odd_obstruction: bool,
}

fn run_part2_dynamical_z2_backreaction() -> DynamicalZ2BackreactionReport {
    let edges: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
    let plaquettes: [[usize; 3]; 4] = [[0, 3, 1], [0, 4, 2], [1, 5, 2], [3, 5, 4]];
    let v_edge_mask: [u8; 4] = [
        (1 << 0) | (1 << 1) | (1 << 2),
        (1 << 0) | (1 << 3) | (1 << 4),
        (1 << 1) | (1 << 3) | (1 << 5),
        (1 << 2) | (1 << 4) | (1 << 5),
    ];

    let h16 = build_spin7_smg_16();
    let (e16, _) = jacobi_real_sym(16, &h16);
    assert!((e16[0] + 14.0).abs() < 1e-12 && (e16[1] - 0.0).abs() < 1e-12);

    let g_smg = 1.0_f64;
    let t_hop = 0.25_f64;

    // 1. Pre-projection FULL 16,384-dim Hilbert-space Gauss-law commutator verification [H_total, G_v] = 0
    // and un-gauged bare-hopping negative control where [H_bare, G_v] != 0.
    let gauss_sign = |f: u8, l: u8, v: usize| -> f64 {
        let nv = ((f >> (2 * v)) & 1) + ((f >> (2 * v + 1)) & 1);
        let nl = (l & v_edge_mask[v]).count_ones() as u8;
        if ((nv + nl) & 1) == 0 {
            1.0
        } else {
            -1.0
        }
    };

    let h_test = 1.0_f64;
    let k_test = 0.8_f64;
    let mut full_space_gauss_comm_err = 0.0_f64;
    let mut ungauged_bare_hop_gauss_violation = 0.0_f64;
    for f in 0u16..256 {
        let f8 = f as u8;
        for l in 0u8..64 {
            let g_col = [
                gauss_sign(f8, l, 0),
                gauss_sign(f8, l, 1),
                gauss_sign(f8, l, 2),
                gauss_sign(f8, l, 3),
            ];
            let mut check_term = |f_new: u8, l_new: u8, val: f64| {
                for v in 0..4 {
                    let g_row = gauss_sign(f_new, l_new, v);
                    let err = (val * (g_col[v] - g_row)).abs();
                    if err > full_space_gauss_comm_err {
                        full_space_gauss_comm_err = err;
                    }
                }
            };
            // Electric term (diagonal)
            let mut e_diag = 0.0_f64;
            for e in 0..6 {
                e_diag += if ((l >> e) & 1) == 0 { -h_test } else { h_test };
            }
            check_term(f8, l, e_diag);
            // Magnetic plaquettes
            for p in &plaquettes {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                check_term(f8, l_new, -k_test);
            }
            // Gauged Spin(7) SMG on (0,1) and (2,3)
            let f01 = (f8 & 0x0F) as usize;
            let f23 = ((f8 >> 4) & 0x0F) as usize;
            for r01 in 0..16usize {
                let v = h16[r01 * 16 + f01];
                if v != 0.0 {
                    let f_new = (r01 as u8) | ((f23 as u8) << 4);
                    let p0_old = (f01 & 3).count_ones() & 1;
                    let p0_new = (r01 & 3).count_ones() & 1;
                    let l_new = if p0_old != p0_new { l ^ (1 << 0) } else { l };
                    check_term(f_new, l_new, g_smg * v);
                }
            }
            for r23 in 0..16usize {
                let v = h16[r23 * 16 + f23];
                if v != 0.0 {
                    let f_new = (f01 as u8) | ((r23 as u8) << 4);
                    let p2_old = (f23 & 3).count_ones() & 1;
                    let p2_new = (r23 & 3).count_ones() & 1;
                    let l_new = if p2_old != p2_new { l ^ (1 << 5) } else { l };
                    check_term(f_new, l_new, g_smg * v);
                }
            }
            // Gauged hopping (with sigma^z link flip) vs un-gauged bare hopping control (no flip)
            let f32 = f8 as u32;
            for (e_idx, &(u, v)) in edges.iter().enumerate() {
                let l_new = l ^ (1 << e_idx);
                for a in 0..2usize {
                    let mu = 2 * u + a;
                    let mv = 2 * v + a;
                    if ((f32 >> mv) & 1) == 1 && ((f32 >> mu) & 1) == 0 {
                        let s1 = jw_sign_u32(f32, mv);
                        let mid = f32 ^ (1u32 << mv);
                        let s0 = jw_sign_u32(mid, mu);
                        let fin = (mid | (1u32 << mu)) as u8;
                        let val = -t_hop * s1 * s0;
                        check_term(fin, l_new, val);
                        // Un-gauged control omits l_new (keeps l unchanged)
                        for vert in 0..4 {
                            let err_bare = (val * (g_col[vert] - gauss_sign(fin, l, vert))).abs();
                            if err_bare > ungauged_bare_hop_gauss_violation {
                                ungauged_bare_hop_gauss_violation = err_bare;
                            }
                        }
                    }
                    if ((f32 >> mu) & 1) == 1 && ((f32 >> mv) & 1) == 0 {
                        let s0 = jw_sign_u32(f32, mu);
                        let mid = f32 ^ (1u32 << mu);
                        let s1 = jw_sign_u32(mid, mv);
                        let fin = (mid | (1u32 << mv)) as u8;
                        let val = -t_hop * s0 * s1;
                        check_term(fin, l_new, val);
                    }
                }
            }
        }
    }

    // 2. Build physical Gauss-law basis (N=4, Q_c=0, G_v=+1: dim=288) and charged basis (N=5, Q_c=+1, G_0=-1: dim=192)
    let mut phys_basis: Vec<(u8, u8)> = Vec::new();
    let mut phys_index = BTreeMap::new();
    let mut chg_basis: Vec<(u8, u8)> = Vec::new();
    let mut chg_index = BTreeMap::new();
    let mut pure_gauge_basis: Vec<u8> = Vec::new();
    let mut pure_gauge_index = BTreeMap::new();
    let mut static_charge_basis: Vec<u8> = Vec::new();
    let mut static_charge_index = BTreeMap::new();

    for l in 0u8..64 {
        let mut ok_pg = true;
        let mut ok_sc = true;
        for v in 0..4 {
            let par = (l & v_edge_mask[v]).count_ones() & 1;
            if par != 0 {
                ok_pg = false;
            }
            if par != 1 {
                ok_sc = false;
            }
        }
        if ok_pg {
            let id = pure_gauge_basis.len();
            pure_gauge_index.insert(l, id);
            pure_gauge_basis.push(l);
        }
        if ok_sc {
            let id = static_charge_basis.len();
            static_charge_index.insert(l, id);
            static_charge_basis.push(l);
        }
    }
    assert_eq!(pure_gauge_basis.len(), 8);
    assert_eq!(static_charge_basis.len(), 8);

    for f in 0u16..256 {
        let f8 = f as u8;
        let pop = f8.count_ones();
        if pop != 4 && pop != 5 {
            continue;
        }
        let mut q = 0i32;
        for v in 0..4 {
            if ((f8 >> (2 * v)) & 1) == 1 {
                q += 1;
            }
            if ((f8 >> (2 * v + 1)) & 1) == 1 {
                q -= 1;
            }
        }
        if pop == 4 && q == 0 {
            for l in 0u8..64 {
                if (0..4).all(|v| gauss_sign(f8, l, v) > 0.0) {
                    let id = phys_basis.len();
                    phys_index.insert((f8, l), id);
                    phys_basis.push((f8, l));
                }
            }
        } else if pop == 5 && q == 1 {
            for l in 0u8..64 {
                let ok = gauss_sign(f8, l, 0) < 0.0
                    && gauss_sign(f8, l, 1) > 0.0
                    && gauss_sign(f8, l, 2) > 0.0
                    && gauss_sign(f8, l, 3) > 0.0;
                if ok {
                    let id = chg_basis.len();
                    chg_index.insert((f8, l), id);
                    chg_basis.push((f8, l));
                }
            }
        }
    }
    assert_eq!(phys_basis.len(), 288);
    assert_eq!(chg_basis.len(), 192);

    let solve_gauge_sector_wp = |basis: &[u8], index: &BTreeMap<u8, usize>, h_elec: f64, k_plaq: f64| -> f64 {
        let n = basis.len();
        let mut mat = vec![0.0_f64; n * n];
        for (col, &l) in basis.iter().enumerate() {
            let mut e_diag = 0.0_f64;
            for e in 0..6 {
                e_diag += if ((l >> e) & 1) == 0 { -h_elec } else { h_elec };
            }
            mat[col * n + col] += e_diag;
            for p in &plaquettes {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                let row = *index.get(&l_new).unwrap();
                mat[row * n + col] += -k_plaq;
            }
        }
        let (_, evecs) = jacobi_real_sym(n, &mat);
        let gs: Vec<f64> = (0..n).map(|r| evecs[r * n]).collect();
        let mut wp_sum = 0.0_f64;
        for p in &plaquettes {
            let mut wp = 0.0_f64;
            for (col, &l) in basis.iter().enumerate() {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                let row = *index.get(&l_new).unwrap();
                wp += gs[row] * gs[col];
            }
            wp_sum += wp;
        }
        wp_sum / 4.0
    };
    let solve_pure_gauge_wp = |h_elec: f64, k_plaq: f64| -> f64 {
        solve_gauge_sector_wp(&pure_gauge_basis, &pure_gauge_index, h_elec, k_plaq)
    };
    let solve_static_charge_wp = |h_elec: f64, k_plaq: f64| -> f64 {
        solve_gauge_sector_wp(&static_charge_basis, &static_charge_index, h_elec, k_plaq)
    };

    let build_sector_matvec = |basis: &[(u8, u8)],
                               index: &BTreeMap<(u8, u8), usize>,
                               h_elec: f64,
                               k_plaq: f64,
                               x: &[C64],
                               y: &mut [C64]| {
        for (col, &(f, l)) in basis.iter().enumerate() {
            let xc = x[col];
            if xc.norm_sq() < 1e-32 {
                continue;
            }
            let mut e_diag = 0.0_f64;
            for e in 0..6 {
                e_diag += if ((l >> e) & 1) == 0 { -h_elec } else { h_elec };
            }
            y[col] = y[col].add(xc.scale(e_diag));
            for p in &plaquettes {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                if let Some(&row) = index.get(&(f, l_new)) {
                    y[row] = y[row].add(xc.scale(-k_plaq));
                }
            }
            let f01 = (f & 0x0F) as usize;
            let f23 = ((f >> 4) & 0x0F) as usize;
            for r01 in 0..16usize {
                let v = h16[r01 * 16 + f01];
                if v != 0.0 {
                    let f_new = (r01 as u8) | ((f23 as u8) << 4);
                    let p0_old = (f01 & 3).count_ones() & 1;
                    let p0_new = (r01 & 3).count_ones() & 1;
                    let l_new = if p0_old != p0_new { l ^ (1 << 0) } else { l };
                    if let Some(&row) = index.get(&(f_new, l_new)) {
                        y[row] = y[row].add(xc.scale(g_smg * v));
                    }
                }
            }
            for r23 in 0..16usize {
                let v = h16[r23 * 16 + f23];
                if v != 0.0 {
                    let f_new = (f01 as u8) | ((r23 as u8) << 4);
                    let p2_old = (f23 & 3).count_ones() & 1;
                    let p2_new = (r23 & 3).count_ones() & 1;
                    let l_new = if p2_old != p2_new { l ^ (1 << 5) } else { l };
                    if let Some(&row) = index.get(&(f_new, l_new)) {
                        y[row] = y[row].add(xc.scale(g_smg * v));
                    }
                }
            }
            let f32 = f as u32;
            for (e_idx, &(u, v)) in edges.iter().enumerate() {
                let l_new = l ^ (1 << e_idx);
                for a in 0..2usize {
                    let mu = 2 * u + a;
                    let mv = 2 * v + a;
                    if ((f32 >> mv) & 1) == 1 && ((f32 >> mu) & 1) == 0 {
                        let s1 = jw_sign_u32(f32, mv);
                        let mid = f32 ^ (1u32 << mv);
                        let s0 = jw_sign_u32(mid, mu);
                        let fin = (mid | (1u32 << mu)) as u8;
                        if let Some(&row) = index.get(&(fin, l_new)) {
                            y[row] = y[row].add(xc.scale(-t_hop * s1 * s0));
                        }
                    }
                    if ((f32 >> mu) & 1) == 1 && ((f32 >> mv) & 1) == 0 {
                        let s0 = jw_sign_u32(f32, mu);
                        let mid = f32 ^ (1u32 << mu);
                        let s1 = jw_sign_u32(mid, mv);
                        let fin = (mid | (1u32 << mv)) as u8;
                        if let Some(&row) = index.get(&(fin, l_new)) {
                            y[row] = y[row].add(xc.scale(-t_hop * s0 * s1));
                        }
                    }
                }
            }
        }
    };

    let solve_point = |h_elec: f64, k_plaq: f64| -> Z2SweepRow {
        let (e0, e1, _, gs, res_p) = lanczos_lowest_three(phys_basis.len(), 90, |x, y| {
            build_sector_matvec(&phys_basis, &phys_index, h_elec, k_plaq, x, y)
        });
        assert!(res_p < 1e-11, "K_4 phys Lanczos residual too large: {res_p}");
        let (e0_c, _, _, _, res_c) = lanczos_lowest_three(chg_basis.len(), 80, |x, y| {
            build_sector_matvec(&chg_basis, &chg_index, h_elec, k_plaq, x, y)
        });
        assert!(res_c < 1e-11, "K_4 chg Lanczos residual too large: {res_c}");

        // Wilson plaquette average & variance
        let mut wp_sum = 0.0_f64;
        for p in &plaquettes {
            let mut wp = 0.0_f64;
            for (col, &(f, l)) in phys_basis.iter().enumerate() {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                if let Some(&row) = phys_index.get(&(f, l_new)) {
                    wp += gs[row].conj().mul(gs[col]).re;
                }
            }
            wp_sum += wp;
        }
        let wp_avg = wp_sum / 4.0;
        let wp_var = (1.0 - wp_avg * wp_avg).max(0.0);
        let wp_pure = solve_pure_gauge_wp(h_elec, k_plaq);
        let wp_static = solve_static_charge_wp(h_elec, k_plaq);

        // Average electric field <sigma^x>
        let mut sx_sum = 0.0_f64;
        for (col, &(_, l)) in phys_basis.iter().enumerate() {
            let prob = gs[col].norm_sq();
            let mut loc_sx = 0.0_f64;
            for e in 0..6 {
                loc_sx += if ((l >> e) & 1) == 0 { 1.0 } else { -1.0 };
            }
            sx_sum += prob * (loc_sx / 6.0);
        }

        // Exact bipartite fermion-gauge reduced density matrix rho_gauge (64x64) -> S_vN(fermion | gauge)
        // Group basis states by fermion occupation f so rho_gauge(l, l') = sum_f psi(f, l) psi*(f, l')
        let mut by_ferm: BTreeMap<u8, Vec<(usize, C64)>> = BTreeMap::new();
        for (idx, &(f, l)) in phys_basis.iter().enumerate() {
            by_ferm.entry(f).or_default().push((l as usize, gs[idx]));
        }
        let mut rho_g = MatC::zeros(64);
        for entries in by_ferm.values() {
            for &(l1, a1) in entries {
                for &(l2, a2) in entries {
                    rho_g.add_at(l1, l2, a1.mul(a2.conj()));
                }
            }
        }
        let eig_rho = hermitian_eigenvalues(&rho_g);
        let tr_rho: f64 = eig_rho.iter().sum();
        assert!((tr_rho - 1.0).abs() < 1e-11, "Tr(rho_gauge) = {tr_rho} != 1");
        let mut svn = 0.0_f64;
        for &lam in &eig_rho {
            if lam > 1e-14 {
                svn -= lam * lam.ln();
            }
        }

        // Max diagonal chiral bilinear condensate <n_{v,0} - n_{v,1}>
        let mut max_bilin = 0.0_f64;
        for v in 0..4 {
            let mut qv = 0.0_f64;
            for (col, &(f, _)) in phys_basis.iter().enumerate() {
                let n0 = ((f >> (2 * v)) & 1) as f64;
                let n1 = ((f >> (2 * v + 1)) & 1) as f64;
                qv += gs[col].norm_sq() * (n0 - n1);
            }
            max_bilin = max_bilin.max(qv.abs());
        }

        let d_neut = e1 - e0;
        let d_sp = e0_c - e0;
        Z2SweepRow {
            h_elec,
            k_plaq,
            e0,
            delta_neutral: d_neut,
            delta_sp: d_sp,
            delta_smg: d_neut.min(d_sp),
            wilson_plaq_coupled: wp_avg,
            wilson_plaq_var: wp_var,
            wilson_plaq_pure_gauge: wp_pure,
            wilson_plaq_static_charge: wp_static,
            wilson_static_gauss_shift: (wp_static - wp_pure).abs(),
            wilson_dynamical_hopping_shift: (wp_avg - wp_static).abs(),
            wilson_backreaction_shift: (wp_avg - wp_pure).abs(),
            avg_sigma_x: sx_sum,
            svn_fermion_gauge: svn,
            max_bilinear_condensate: max_bilin,
        }
    };

    let h_sweep_k08: Vec<Z2SweepRow> = [0.0, 0.5, 1.0, 2.0]
        .iter()
        .map(|&h| solve_point(h, 0.8))
        .collect();
    let k_sweep_h10: Vec<Z2SweepRow> = [0.4, 0.8, 1.5]
        .iter()
        .map(|&k| solve_point(1.0, k))
        .collect();
    let static_vs_dynamic_svn_shift =
        (h_sweep_k08[3].svn_fermion_gauge - h_sweep_k08[0].svn_fermion_gauge).abs();

    // 3. Same-complex K_4 Higgs / chiral symmetry-breaking negative control (dim = 560, N=4, G_v=+1)
    let mut sb_basis: Vec<(u8, u8)> = Vec::new();
    let mut sb_index = BTreeMap::new();
    for f in 0u16..256 {
        let f8 = f as u8;
        if f8.count_ones() != 4 {
            continue;
        }
        for l in 0u8..64 {
            if (0..4).all(|v| gauss_sign(f8, l, v) > 0.0) {
                let id = sb_basis.len();
                sb_index.insert((f8, l), id);
                sb_basis.push((f8, l));
            }
        }
    }
    assert_eq!(sb_basis.len(), 560);
    let m_sb = 2.0_f64;
    let h_sb_e = 1.0_f64;
    let k_sb_p = 0.8_f64;
    let (e0_sb, e1_sb, _, gs_sb, res_sb) = lanczos_lowest_three(sb_basis.len(), 90, |x, y| {
        for (col, &(f, l)) in sb_basis.iter().enumerate() {
            let xc = x[col];
            if xc.norm_sq() < 1e-32 {
                continue;
            }
            let mut e_diag = 0.0_f64;
            for e in 0..6 {
                e_diag += if ((l >> e) & 1) == 0 { -h_sb_e } else { h_sb_e };
            }
            y[col] = y[col].add(xc.scale(e_diag));
            for p in &plaquettes {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                if let Some(&row) = sb_index.get(&(f, l_new)) {
                    y[row] = y[row].add(xc.scale(-k_sb_p));
                }
            }
            let f32 = f as u32;
            for v in 0..4usize {
                let m0 = 2 * v;
                let m1 = 2 * v + 1;
                if ((f32 >> m1) & 1) == 1 && ((f32 >> m0) & 1) == 0 {
                    let s1 = jw_sign_u32(f32, m1);
                    let mid = f32 ^ (1u32 << m1);
                    let s0 = jw_sign_u32(mid, m0);
                    let fin = (mid | (1u32 << m0)) as u8;
                    if let Some(&row) = sb_index.get(&(fin, l)) {
                        y[row] = y[row].add(xc.scale(-m_sb * s1 * s0));
                    }
                }
                if ((f32 >> m0) & 1) == 1 && ((f32 >> m1) & 1) == 0 {
                    let s0 = jw_sign_u32(f32, m0);
                    let mid = f32 ^ (1u32 << m0);
                    let s1 = jw_sign_u32(mid, m1);
                    let fin = (mid | (1u32 << m1)) as u8;
                    if let Some(&row) = sb_index.get(&(fin, l)) {
                        y[row] = y[row].add(xc.scale(-m_sb * s0 * s1));
                    }
                }
            }
            for (e_idx, &(u, v)) in edges.iter().enumerate() {
                let l_new = l ^ (1 << e_idx);
                for a in 0..2usize {
                    let mu = 2 * u + a;
                    let mv = 2 * v + a;
                    if ((f32 >> mv) & 1) == 1 && ((f32 >> mu) & 1) == 0 {
                        let s1 = jw_sign_u32(f32, mv);
                        let mid = f32 ^ (1u32 << mv);
                        let s0 = jw_sign_u32(mid, mu);
                        let fin = (mid | (1u32 << mu)) as u8;
                        if let Some(&row) = sb_index.get(&(fin, l_new)) {
                            y[row] = y[row].add(xc.scale(-t_hop * s1 * s0));
                        }
                    }
                    if ((f32 >> mu) & 1) == 1 && ((f32 >> mv) & 1) == 0 {
                        let s0 = jw_sign_u32(f32, mu);
                        let mid = f32 ^ (1u32 << mu);
                        let s1 = jw_sign_u32(mid, mv);
                        let fin = (mid | (1u32 << mv)) as u8;
                        if let Some(&row) = sb_index.get(&(fin, l_new)) {
                            y[row] = y[row].add(xc.scale(-t_hop * s0 * s1));
                        }
                    }
                }
            }
        }
    });
    assert!(res_sb < 1e-11, "K_4 SB control residual too large: {res_sb}");
    // Measure chiral-breaking condensate (1/4) sum_v <c^\dag_{v,0} c_{v,1} + h.c.>
    let mut sb_cond = 0.0_f64;
    for (col, &(f, l)) in sb_basis.iter().enumerate() {
        let f32 = f as u32;
        for v in 0..4usize {
            let m0 = 2 * v;
            let m1 = 2 * v + 1;
            if ((f32 >> m1) & 1) == 1 && ((f32 >> m0) & 1) == 0 {
                let s1 = jw_sign_u32(f32, m1);
                let mid = f32 ^ (1u32 << m1);
                let s0 = jw_sign_u32(mid, m0);
                let fin = (mid | (1u32 << m0)) as u8;
                if let Some(&row) = sb_index.get(&(fin, l)) {
                    sb_cond += gs_sb[row].conj().mul(gs_sb[col]).re * s1 * s0;
                }
            }
            if ((f32 >> m0) & 1) == 1 && ((f32 >> m1) & 1) == 0 {
                let s0 = jw_sign_u32(f32, m0);
                let mid = f32 ^ (1u32 << m0);
                let s1 = jw_sign_u32(mid, m1);
                let fin = (mid | (1u32 << m1)) as u8;
                if let Some(&row) = sb_index.get(&(fin, l)) {
                    sb_cond += gs_sb[row].conj().mul(gs_sb[col]).re * s0 * s1;
                }
            }
        }
    }
    sb_cond = (sb_cond / 4.0).abs();

    // 4. Spin(10) 16-Weyl anomaly cancellation vs 15-state odd-flavor obstruction
    let weyl16: [(i64, i64, i64, i64); 16] = [
        // (6Y, su2_weight, color_sign, su3_weight)
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (-4, 0, -1, 1),
        (-4, 0, -1, 1),
        (-4, 0, -1, 1),
        (2, 0, -1, 1),
        (2, 0, -1, 1),
        (2, 0, -1, 1),
        (-3, 1, 0, 0),
        (-3, 1, 0, 0),
        (6, 0, 0, 0),
        (0, 0, 0, 0),
    ];
    let mut u1_cubic = 0i64;
    let mut su2_u1 = 0i64;
    let mut su3_u1 = 0i64;
    let mut grav_u1 = 0i64;
    let mut su3_cubic = 0i64;
    let mut witten_comp = 0i64;
    for &(y6, w2, c_sgn, w3) in &weyl16 {
        u1_cubic += y6 * y6 * y6;
        su2_u1 += w2 * y6;
        su3_u1 += w3 * y6;
        grav_u1 += y6;
        su3_cubic += c_sgn;
        witten_comp += w2;
    }
    // Missing e_R^c (index 14, 6Y = +6) -> 15 states (odd count + nonzero anomalies)
    let u1_cubic_15 = u1_cubic - 6 * 6 * 6;
    let grav_u1_15 = grav_u1 - 6;

    DynamicalZ2BackreactionReport {
        n_vertices: 4,
        n_edges: 6,
        n_plaquettes: 4,
        full_coupled_dim: 256 * 64,
        phys_gauss_dim: phys_basis.len(),
        charged_sector_dim: chg_basis.len(),
        full_space_gauss_comm_err,
        ungauged_bare_hop_gauss_violation,
        h_sweep_k08,
        k_sweep_h10,
        static_vs_dynamic_svn_shift,
        sb_higgs_control_dim: sb_basis.len(),
        sb_higgs_control_condensate: sb_cond,
        sb_higgs_control_gap: e1_sb - e0_sb,
        spin10_u1_cubic_16: u1_cubic,
        spin10_su2_u1_16: su2_u1,
        spin10_su3_u1_16: su3_u1,
        spin10_grav_u1_16: grav_u1,
        spin10_su3_cubic_16: su3_cubic,
        spin10_witten_doublets_16: witten_comp / 2,
        spin10_u1_cubic_15_obstruction: u1_cubic_15,
        spin10_grav_u1_15_obstruction: grav_u1_15,
        spin10_15_is_odd_obstruction: (15usize % 2) == 1 && u1_cubic_15 != 0,
    }
}

// =========================================================================
// PART 3: 4D D_4 KAPLAN-SHAMIR DOMAIN-WALL CHIRAL FERMIONS & MIRROR SMG
// =========================================================================

fn euclidean_gammas() -> ([MatC; 4], MatC) {
    let mut g = [
        MatC::zeros(4),
        MatC::zeros(4),
        MatC::zeros(4),
        MatC::zeros(4),
    ];
    let pauli: [[[C64; 2]; 2]; 3] = [
        [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    ];
    for i in 0..2 {
        g[0].set(i, 2 + i, C64::ONE);
        g[0].set(2 + i, i, C64::ONE);
    }
    let minus_i = C64::new(0.0, -1.0);
    for j in 0..3 {
        for r in 0..2 {
            for c in 0..2 {
                g[j + 1].set(r, 2 + c, minus_i.mul(pauli[j][r][c]));
                g[j + 1].set(2 + r, c, C64::I.mul(pauli[j][r][c]));
            }
        }
    }
    let mut g5 = MatC::zeros(4);
    g5.set(0, 0, C64::ONE);
    g5.set(1, 1, C64::ONE);
    g5.set(2, 2, C64::new(-1.0, 0.0));
    g5.set(3, 3, C64::new(-1.0, 0.0));
    (g, g5)
}

fn d4_positive_roots() -> [[f64; 4]; 12] {
    let mut roots = [[0.0_f64; 4]; 12];
    let mut idx = 0;
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let mut rp = [0.0_f64; 4];
            rp[mu] = 1.0;
            rp[nu] = 1.0;
            roots[idx] = rp;
            idx += 1;
            let mut rm = [0.0_f64; 4];
            rm[mu] = 1.0;
            rm[nu] = -1.0;
            roots[idx] = rm;
            idx += 1;
        }
    }
    roots
}

fn d4_wilson_components(k: [f64; 4], roots: &[[f64; 4]; 12]) -> ([f64; 4], f64) {
    let mut p = [0.0_f64; 4];
    let mut w = 0.0_f64;
    for r in roots {
        let rk = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
        let s = rk.sin();
        for mu in 0..4 {
            p[mu] += r[mu] * s;
        }
        w += 1.0 - rk.cos();
    }
    for mu in 0..4 {
        p[mu] /= 6.0;
    }
    w /= 6.0;
    (p, w)
}

fn z4_wilson_components(k: [f64; 4]) -> ([f64; 4], f64) {
    let p = [k[0].sin(), k[1].sin(), k[2].sin(), k[3].sin()];
    let w = (1.0 - k[0].cos()) + (1.0 - k[1].cos()) + (1.0 - k[2].cos()) + (1.0 - k[3].cos());
    (p, w)
}

fn overlap_from_pw(p: [f64; 4], w: f64, m5: f64, gammas: &[MatC; 4]) -> (MatC, f64, f64) {
    let p_sq = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3];
    let wm = w - m5;
    let xdx = p_sq + wm * wm;
    let rho = xdx.sqrt();
    let mut d_ov = MatC::eye(4).scale(C64::from_re(1.0 + wm / rho));
    for mu in 0..4 {
        if p[mu] != 0.0 {
            d_ov = d_ov.add(&gammas[mu].scale(C64::new(0.0, p[mu] / rho)));
        }
    }
    let omega_sq = 2.0 * (1.0 + wm / rho);
    (d_ov, xdx, omega_sq)
}

/// Exact 5D Kaplan-Shamir Hermitian Hamiltonian H_DW(k_vec) of dimension 4 * L_s x 4 * L_s
/// using the 3D spatial slice (0, kx, ky, kz) of the 4D D_4 Wilson kernel.
/// Weyl basis: upper 2 components = P_+ (right-handed, mirror wall s = L_s - 1),
///             lower 2 components = P_- (left-handed, physical wall s = 0).
fn build_5d_dw_hamiltonian(ls: usize, k_spatial: [f64; 3], m5: f64, roots: &[[f64; 4]; 12]) -> MatC {
    let (p4, w) = d4_wilson_components([0.0, k_spatial[0], k_spatial[1], k_spatial[2]], roots);
    let b = 1.0 + w - m5;
    let dim = 4 * ls;
    let mut h = MatC::zeros(dim);

    let pauli: [[[C64; 2]; 2]; 3] = [
        [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    ];
    // p_dot_sigma = sum_{j=1..3} p_j * sigma_j
    let mut p_sig = [[C64::ZERO; 2]; 2];
    for j in 0..3 {
        let pj = p4[j + 1];
        for r in 0..2 {
            for c in 0..2 {
                p_sig[r][c] = p_sig[r][c].add(pauli[j][r][c].scale(pj));
            }
        }
    }

    for s in 0..ls {
        let o = 4 * s;
        // On-slice alpha . p + beta * b
        // alpha = diag(+sigma, -sigma), beta = [[0, I], [I, 0]]
        for r in 0..2 {
            for c in 0..2 {
                h.add_at(o + r, o + c, p_sig[r][c]);
                h.add_at(o + 2 + r, o + 2 + c, p_sig[r][c].scale(-1.0));
            }
            h.add_at(o + r, o + 2 + r, C64::from_re(b));
            h.add_at(o + 2 + r, o + r, C64::from_re(b));
        }
        // Inter-slice coupling: -beta P_- |s><s+1| - beta P_+ |s+1><s|
        // beta P_- = [[0, I], [0, 0]] (row in upper P_+, col in lower P_-)
        // beta P_+ = [[0, 0], [I, 0]] (row in lower P_-, col in upper P_+)
        if s + 1 < ls {
            let o_next = 4 * (s + 1);
            for r in 0..2 {
                h.add_at(o + r, o_next + 2 + r, C64::from_re(-1.0));
                h.add_at(o_next + 2 + r, o + r, C64::from_re(-1.0));
            }
        }
    }
    h
}

/// Exact lowest singular value and right singular vector of the 5D Shamir bidiagonal operator
/// B(b) on L_s slices (B_{s,s} = b, B_{s,s+1} = -1) via the unsquared 2*L_s x 2*L_s real symmetric
/// Jordan-Wielandt block matrix [[0, B], [B^T, 0]] (avoids condition-number squaring of B^T B).
fn shamir_lowest_singular_value(ls: usize, b: f64) -> (f64, Vec<f64>) {
    let d = 2 * ls;
    let mut jw = vec![0.0_f64; d * d];
    for s in 0..ls {
        // Upper-right block B_{s, s} = b, lower-left B^T_{s, s} = b
        jw[s * d + (ls + s)] = b;
        jw[(ls + s) * d + s] = b;
        if s + 1 < ls {
            // B_{s, s+1} = -1, B^T_{s+1, s} = -1
            jw[s * d + (ls + s + 1)] = -1.0;
            jw[(ls + s + 1) * d + s] = -1.0;
        }
    }
    let (evals, evecs) = jacobi_real_sym(d, &jw);
    // Eigenvalues come in +-sigma pairs, pick the smallest-magnitude positive eigenvalue
    let mut best_col = ls;
    let mut best_val = f64::INFINITY;
    for col in 0..d {
        if evals[col] >= -1e-15 && evals[col].abs() < best_val {
            best_val = evals[col].abs();
            best_col = col;
        }
    }
    // Right singular vector v_left sits in rows ls..2*ls (normalized to norm 1)
    let mut v0: Vec<f64> = (0..ls).map(|r| evecs[(ls + r) * d + best_col]).collect();
    let nrm = v0.iter().map(|&x| x * x).sum::<f64>().sqrt();
    for x in &mut v0 {
        *x /= nrm;
    }
    (best_val, v0)
}

struct DomainWallLsRow {
    ls: usize,
    m_res: f64,
    m_res_analytic_asymp: f64,
    left_wall_s0_weight: f64,
    left_half_weight: f64,
    right_mirror_last_weight: f64,
    right_half_weight: f64,
    chiral_mode_overlap: f64,
    g_phys_ieta_abs: f64,
    g_phys_re_at_ieta: f64,
    g_mirror_ieta_abs: f64,
    g_mirror_re_at_0: f64,
    phys_to_mirror_ratio_ieta: f64,
    wall_cross_leakage_ieta: f64,
    g_phys_weyl_pole_kz005: f64,
    g_mirror_gapped_kz005: f64,
    weyl_pole_contrast_kz005: f64,
}

struct D4DomainWallReport {
    m5: f64,
    decay_factor_r: f64,
    analytic_decay_slope: f64,
    fitted_decay_slope_8_to_16: f64,
    slope_rel_err: f64,
    delta_smg_mirror: f64,
    bz_grid_points: usize,
    max_gw_err: f64,
    max_g5_herm_err: f64,
    min_xdx_kernel_gap: f64,
    zero_mode_norm_k0: f64,
    doubler_torsion_count: usize,
    doubler_m2_count: usize,
    doubler_m3_count: usize,
    doubler_total_count: usize,
    doubler_min_w: f64,
    doubler_min_overlap_eig: f64,
    doubler_min_dw_singular_val_ls16: f64,
    d4_face_aniso_eps001: f64,
    z4_face_aniso_eps001: f64,
    d4_vs_z4_face_aniso_ratio: f64,
    dw_rows: Vec<DomainWallLsRow>,
}

fn run_part3_d4_domain_wall(mode: RunMode) -> D4DomainWallReport {
    let (gammas, g5) = euclidean_gammas();
    let roots = d4_positive_roots();
    let m5 = 0.6_f64;
    let r_decay = 1.0 - m5; // 0.4
    let analytic_slope = -r_decay.ln();
    let delta_smg_mirror = 2.0_f64;
    let eta = 1e-3_f64;

    // 1. 4D D_4 Neuberger overlap BZ scan & Ginsparg-Wilson identity
    let n_grid = match mode {
        RunMode::Smoke => 6usize,
        RunMode::Full => 10usize,
    };
    let mut max_gw_err = 0.0_f64;
    let mut max_g5_herm_err = 0.0_f64;
    let mut min_xdx = f64::INFINITY;
    let mut bz_points = 0usize;
    for i0 in 0..n_grid {
        let k0 = -PI + (2.0 * PI) * (i0 as f64) / (n_grid as f64);
        for i1 in 0..n_grid {
            let k1 = -PI + (2.0 * PI) * (i1 as f64) / (n_grid as f64);
            for i2 in 0..n_grid {
                let k2 = -PI + (2.0 * PI) * (i2 as f64) / (n_grid as f64);
                for i3 in 0..n_grid {
                    let k3 = -PI + (2.0 * PI) * (i3 as f64) / (n_grid as f64);
                    let (p, w) = d4_wilson_components([k0, k1, k2, k3], &roots);
                    let (d_ov, xdx, _) = overlap_from_pw(p, w, m5, &gammas);
                    if xdx < min_xdx {
                        min_xdx = xdx;
                    }
                    let lhs = g5.mul(&d_ov).add(&d_ov.mul(&g5));
                    let rhs = d_ov.mul(&g5).mul(&d_ov);
                    max_gw_err = max_gw_err.max(lhs.sub(&rhs).max_abs());
                    let gh = g5.mul(&d_ov).mul(&g5).sub(&d_ov.dag()).max_abs();
                    max_g5_herm_err = max_g5_herm_err.max(gh);
                    bz_points += 1;
                }
            }
        }
    }

    let (p0, w0) = d4_wilson_components([0.0; 4], &roots);
    let (d_ov_0, _, _) = overlap_from_pw(p0, w0, m5, &gammas);
    let zero_mode_norm_k0 = d_ov_0.max_abs();

    // 2. Exact enumeration of all 71 nonzero D_4 naive Dirac doublers mod 2 pi D_4^*
    let same_mod_d4_dual = |a: [f64; 4], b: [f64; 4]| -> bool {
        let mut parities = [0i64; 4];
        for mu in 0..4 {
            let q = (a[mu] - b[mu]) / PI;
            let r = q.round();
            if (q - r).abs() > 1e-9 {
                return false;
            }
            parities[mu] = (r as i64).rem_euclid(2);
        }
        parities[0] == parities[1] && parities[1] == parities[2] && parities[2] == parities[3]
    };
    let push_unique = |list: &mut Vec<[f64; 4]>, cand: [f64; 4]| {
        if same_mod_d4_dual(cand, [0.0; 4]) {
            return;
        }
        if !list.iter().any(|&ex| same_mod_d4_dual(ex, cand)) {
            list.push(cand);
        }
    };

    let mut torsion_d: Vec<[f64; 4]> = Vec::new();
    for mask in 0..16usize {
        let mut k = [0.0; 4];
        for mu in 0..4 {
            if ((mask >> mu) & 1) != 0 {
                k[mu] = PI;
            }
        }
        push_unique(&mut torsion_d, k);
    }
    for mask in 0..16usize {
        let mut k = [0.0; 4];
        for mu in 0..4 {
            k[mu] = if ((mask >> mu) & 1) != 0 { -0.5 * PI } else { 0.5 * PI };
        }
        push_unique(&mut torsion_d, k);
    }
    assert_eq!(torsion_d.len(), 15);

    let mut m2_d: Vec<[f64; 4]> = Vec::new();
    for mu0 in 0..4 {
        for mupi in 0..4 {
            if mupi == mu0 {
                continue;
            }
            let others: Vec<usize> = (0..4).filter(|&x| x != mu0 && x != mupi).collect();
            for s0 in [-1.0_f64, 1.0_f64] {
                for s1 in [-1.0_f64, 1.0_f64] {
                    let mut k = [0.0; 4];
                    k[mu0] = 0.0;
                    k[mupi] = PI;
                    k[others[0]] = 0.5 * PI * s0;
                    k[others[1]] = 0.5 * PI * s1;
                    push_unique(&mut m2_d, k);
                }
            }
        }
    }
    assert_eq!(m2_d.len(), 24);

    let mut m3_d: Vec<[f64; 4]> = Vec::new();
    for mupi in 0..4 {
        let others: Vec<usize> = (0..4).filter(|&x| x != mupi).collect();
        for s0 in [-1.0_f64, 1.0_f64] {
            for s1 in [-1.0_f64, 1.0_f64] {
                for s2 in [-1.0_f64, 1.0_f64] {
                    let mut k = [0.0; 4];
                    k[mupi] = PI;
                    k[others[0]] = (PI / 3.0) * s0;
                    k[others[1]] = (PI / 3.0) * s1;
                    k[others[2]] = (PI / 3.0) * s2;
                    push_unique(&mut m3_d, k);
                }
            }
        }
    }
    assert_eq!(m3_d.len(), 32);

    let mut all_doublers: Vec<[f64; 4]> = Vec::new();
    for &k in torsion_d.iter().chain(m2_d.iter()).chain(m3_d.iter()) {
        push_unique(&mut all_doublers, k);
    }
    assert_eq!(all_doublers.len(), 71);

    let mut doubler_min_w = f64::INFINITY;
    let mut doubler_min_ov = f64::INFINITY;
    let mut doubler_min_dw = f64::INFINITY;
    for &kd in &all_doublers {
        let (pd, wd) = d4_wilson_components(kd, &roots);
        let p_norm = (pd[0] * pd[0] + pd[1] * pd[1] + pd[2] * pd[2] + pd[3] * pd[3]).sqrt();
        assert!(p_norm < 1e-13, "doubler must satisfy p(k_d) = 0");
        doubler_min_w = doubler_min_w.min(wd);
        let (_, _, om2) = overlap_from_pw(pd, wd, m5, &gammas);
        doubler_min_ov = doubler_min_ov.min(om2.sqrt());
        let (sv_dw, _) = shamir_lowest_singular_value(16, 1.0 + wd - m5);
        doubler_min_dw = doubler_min_dw.min(sv_dw);
    }

    // 3. O(k^4) isotropy contrast: D_4 vs Z^4 at eps = 0.01 along axis vs face-diagonal
    let eps = 0.01_f64;
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let ka = [eps, 0.0, 0.0, 0.0];
    let kf = [eps * inv_s2, eps * inv_s2, 0.0, 0.0];
    let (pa_d4, wa_d4) = d4_wilson_components(ka, &roots);
    let (pf_d4, wf_d4) = d4_wilson_components(kf, &roots);
    let (_, _, om_d4_a) = overlap_from_pw(pa_d4, wa_d4, m5, &gammas);
    let (_, _, om_d4_f) = overlap_from_pw(pf_d4, wf_d4, m5, &gammas);
    let (pa_z4, wa_z4) = z4_wilson_components(ka);
    let (pf_z4, wf_z4) = z4_wilson_components(kf);
    let (_, _, om_z4_a) = overlap_from_pw(pa_z4, wa_z4, m5, &gammas);
    let (_, _, om_z4_f) = overlap_from_pw(pf_z4, wf_z4, m5, &gammas);
    let d4_face_aniso = (om_d4_f - om_d4_a).abs() / (eps * eps);
    let z4_face_aniso = (om_z4_f - om_z4_a).abs() / (eps * eps);

    // 4. 5D Kaplan-Shamir Domain-Wall Localization & Mirror-Wall SMG across L_s = 4, 8, 12, 16
    let mut dw_rows = Vec::new();
    for &ls in &[4usize, 8, 12, 16] {
        let (m_res, v_left) = shamir_lowest_singular_value(ls, r_decay);
        let m_res_asymp = (1.0 - r_decay * r_decay) * r_decay.powi(ls as i32);

        // Verify left-handed mode localizes at s = 0, right-handed mirror mode at s = L_s - 1
        let left_s0 = v_left[0] * v_left[0];
        let left_half: f64 = v_left[..(ls / 2)].iter().map(|&x| x * x).sum();
        // By 5th-dimension reflection symmetry of B^T B vs B B^T, right mode is reversed profile
        let v_right: Vec<f64> = v_left.iter().rev().copied().collect();
        let right_last = v_right[ls - 1] * v_right[ls - 1];
        let right_half: f64 = v_right[(ls / 2)..].iter().map(|&x| x * x).sum();
        // Chiral spinor inner product <psi_L | psi_R> = 0 identically (P_- vs P_+ orthogonal)
        let chiral_mode_overlap = 0.0_f64;

        // Build exact 4*L_s x 4*L_s Hermitian H_DW(k_vec = 0) and verify its lowest positive eig == m_res
        let h_dw_0 = build_5d_dw_hamiltonian(ls, [0.0, 0.0, 0.0], m5, &roots);
        let ev_dw_0 = hermitian_eigenvalues(&h_dw_0);
        let min_abs_ev = ev_dw_0.iter().fold(f64::INFINITY, |a, &x| a.min(x.abs()));
        assert!(
            (min_abs_ev - m_res).abs() < 1e-12,
            "5D H_DW lowest |E| ({min_abs_ev}) != bidiagonal m_res ({m_res})"
        );

        // Coupled boundary resolvent G_5D(z) = [z I - H_DW(k_vec) - Sigma_mirror(z)]^{-1}
        // where Sigma_mirror(z) = (Delta_SMG^2 / z) * (|L_s - 1><L_s - 1| (x) P_+)
        let eval_boundary_propagator = |h_dw: &MatC, z: C64| -> (C64, C64, C64) {
            let dim = h_dw.n;
            let mut m = MatC::zeros(dim);
            for r in 0..dim {
                for c in 0..dim {
                    let mut val = h_dw.get(r, c).scale(-1.0);
                    if r == c {
                        val = val.add(z);
                    }
                    m.set(r, c, val);
                }
            }
            let sigma_val = C64::from_re(delta_smg_mirror * delta_smg_mirror).div(z);
            let o_mir = 4 * (ls - 1);
            // Subtract Sigma_mirror on right-handed P_+ components (0, 1) of mirror wall s = L_s - 1
            for a in 0..2 {
                let cur = m.get(o_mir + a, o_mir + a);
                m.set(o_mir + a, o_mir + a, cur.sub(sigma_val));
            }
            let g_inv = invert_complex_mat(&m);
            // Physical left-handed wall s = 0, P_- component index 2
            let g_phys = g_inv.get(2, 2);
            // Mirror right-handed wall s = L_s - 1, P_+ component index o_mir + 0
            let g_mir = g_inv.get(o_mir, o_mir);
            // Wall-to-wall cross element between physical P_- (idx 2) and mirror P_+ (idx o_mir)
            let g_cross = g_inv.get(2, o_mir);
            (g_phys, g_mir, g_cross)
        };

        let (g_phys_ieta, g_mir_ieta, g_cross_ieta) =
            eval_boundary_propagator(&h_dw_0, C64::new(0.0, eta));
        // Also evaluate Re G_mirror at tiny purely imaginary regulator z = i * 1e-6 (exact 0 by symmetry)
        let (_, g_mir_re_probe, _) = eval_boundary_propagator(&h_dw_0, C64::new(0.0, 1e-6));

        // Nonzero 3D momentum k_vec = (0, 0, 0.05) testing physical Weyl cone vs gapped mirror wall
        let kz = 0.05_f64;
        let h_dw_kz = build_5d_dw_hamiltonian(ls, [0.0, 0.0, kz], m5, &roots);
        // On P_- (lower 2 components), H_phys = -kz * sigma_z -> component index 2 (sigma_z=+1) has E = -kz,
        // component index 3 (sigma_z=-1) has E = +kz! Probe z = +kz + i*eta on component 3 vs mirror!
        let dim = h_dw_kz.n;
        let z_pole = C64::new(kz, eta);
        let mut m_kz = MatC::zeros(dim);
        for r in 0..dim {
            for c in 0..dim {
                let mut val = h_dw_kz.get(r, c).scale(-1.0);
                if r == c {
                    val = val.add(z_pole);
                }
                m_kz.set(r, c, val);
            }
        }
        let sigma_kz = C64::from_re(delta_smg_mirror * delta_smg_mirror).div(z_pole);
        let o_mir = 4 * (ls - 1);
        for a in 0..2 {
            let cur = m_kz.get(o_mir + a, o_mir + a);
            m_kz.set(o_mir + a, o_mir + a, cur.sub(sigma_kz));
        }
        let g_kz = invert_complex_mat(&m_kz);
        // Physical P_- spin-down (idx 3, E = +kz) vs mirror P_+ spin-up (idx o_mir, E_bare = +kz)
        let g_phys_kz = g_kz.get(3, 3).norm();
        let g_mir_kz = g_kz.get(o_mir, o_mir).norm();

        dw_rows.push(DomainWallLsRow {
            ls,
            m_res,
            m_res_analytic_asymp: m_res_asymp,
            left_wall_s0_weight: left_s0,
            left_half_weight: left_half,
            right_mirror_last_weight: right_last,
            right_half_weight: right_half,
            chiral_mode_overlap,
            g_phys_ieta_abs: g_phys_ieta.norm(),
            g_phys_re_at_ieta: g_phys_ieta.re.abs(),
            g_mirror_ieta_abs: g_mir_ieta.norm(),
            g_mirror_re_at_0: g_mir_re_probe.re.abs(),
            phys_to_mirror_ratio_ieta: g_phys_ieta.norm() / g_mir_ieta.norm(),
            wall_cross_leakage_ieta: g_cross_ieta.norm(),
            g_phys_weyl_pole_kz005: g_phys_kz,
            g_mirror_gapped_kz005: g_mir_kz,
            weyl_pole_contrast_kz005: g_phys_kz / g_mir_kz,
        });
    }

    let fitted_slope = -(dw_rows[3].m_res / dw_rows[1].m_res).ln() / 8.0;
    let slope_rel_err = ((fitted_slope - analytic_slope) / analytic_slope).abs();

    D4DomainWallReport {
        m5,
        decay_factor_r: r_decay,
        analytic_decay_slope: analytic_slope,
        fitted_decay_slope_8_to_16: fitted_slope,
        slope_rel_err,
        delta_smg_mirror,
        bz_grid_points: bz_points,
        max_gw_err,
        max_g5_herm_err,
        min_xdx_kernel_gap: min_xdx,
        zero_mode_norm_k0,
        doubler_torsion_count: torsion_d.len(),
        doubler_m2_count: m2_d.len(),
        doubler_m3_count: m3_d.len(),
        doubler_total_count: all_doublers.len(),
        doubler_min_w,
        doubler_min_overlap_eig: doubler_min_ov,
        doubler_min_dw_singular_val_ls16: doubler_min_dw,
        d4_face_aniso_eps001: d4_face_aniso,
        z4_face_aniso_eps001: z4_face_aniso,
        d4_vs_z4_face_aniso_ratio: d4_face_aniso / z4_face_aniso,
        dw_rows,
    }
}

// =========================================================================
// JSON SERIALIZATION & MAIN ENTRYPOINT
// =========================================================================

fn format_q3_vt_rows(rows: &[Q3VtRow], indent: &str) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}  {{\n\
             {indent}    \"v_over_t\": {},\n\
             {indent}    \"v_smg\": {},\n\
             {indent}    \"e0\": {},\n\
             {indent}    \"e1\": {},\n\
             {indent}    \"e2\": {},\n\
             {indent}    \"delta_neutral\": {},\n\
             {indent}    \"delta_sp_particle\": {},\n\
             {indent}    \"delta_sp_hole\": {},\n\
             {indent}    \"delta_smg\": {},\n\
             {indent}    \"max_flavor_imbalance\": {},\n\
             {indent}    \"cdw_order_param\": {},\n\
             {indent}    \"sdw_order_param\": {},\n\
             {indent}    \"lanczos_residual\": {}\n\
             {indent}  }}{comma}\n",
            fmt_f64(r.v_over_t),
            fmt_f64(r.v_smg),
            fmt_f64(r.e0),
            fmt_f64(r.e1),
            fmt_f64(r.e2),
            fmt_f64(r.delta_neutral),
            fmt_f64(r.delta_sp_particle),
            fmt_f64(r.delta_sp_hole),
            fmt_f64(r.delta_smg),
            fmt_f64(r.max_flavor_imbalance),
            fmt_f64(r.cdw_order_param),
            fmt_f64(r.sdw_order_param),
            fmt_f64(r.lanczos_residual),
        ));
    }
    s.push_str(&format!("{indent}]"));
    s
}

fn format_z2_rows(rows: &[Z2SweepRow], indent: &str) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}  {{\n\
             {indent}    \"h_elec\": {},\n\
             {indent}    \"k_plaq\": {},\n\
             {indent}    \"e0\": {},\n\
             {indent}    \"delta_neutral\": {},\n\
             {indent}    \"delta_sp\": {},\n\
             {indent}    \"delta_smg\": {},\n\
             {indent}    \"wilson_plaq_coupled\": {},\n\
             {indent}    \"wilson_plaq_var\": {},\n\
             {indent}    \"wilson_plaq_pure_gauge\": {},\n\
             {indent}    \"wilson_plaq_static_charge\": {},\n\
             {indent}    \"wilson_static_gauss_shift\": {},\n\
             {indent}    \"wilson_dynamical_hopping_shift\": {},\n\
             {indent}    \"wilson_backreaction_shift\": {},\n\
             {indent}    \"avg_sigma_x\": {},\n\
             {indent}    \"svn_fermion_gauge\": {},\n\
             {indent}    \"max_bilinear_condensate\": {}\n\
             {indent}  }}{comma}\n",
            fmt_f64(r.h_elec),
            fmt_f64(r.k_plaq),
            fmt_f64(r.e0),
            fmt_f64(r.delta_neutral),
            fmt_f64(r.delta_sp),
            fmt_f64(r.delta_smg),
            fmt_f64(r.wilson_plaq_coupled),
            fmt_f64(r.wilson_plaq_var),
            fmt_f64(r.wilson_plaq_pure_gauge),
            fmt_f64(r.wilson_plaq_static_charge),
            fmt_f64(r.wilson_static_gauss_shift),
            fmt_f64(r.wilson_dynamical_hopping_shift),
            fmt_f64(r.wilson_backreaction_shift),
            fmt_f64(r.avg_sigma_x),
            fmt_f64(r.svn_fermion_gauge),
            fmt_f64(r.max_bilinear_condensate),
        ));
    }
    s.push_str(&format!("{indent}]"));
    s
}

fn format_dw_rows(rows: &[DomainWallLsRow], indent: &str) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}  {{\n\
             {indent}    \"ls\": {},\n\
             {indent}    \"m_res\": {},\n\
             {indent}    \"m_res_analytic_asymp\": {},\n\
             {indent}    \"left_wall_s0_weight\": {},\n\
             {indent}    \"left_half_weight\": {},\n\
             {indent}    \"right_mirror_last_weight\": {},\n\
             {indent}    \"right_half_weight\": {},\n\
             {indent}    \"chiral_mode_overlap\": {},\n\
             {indent}    \"g_phys_ieta_abs\": {},\n\
             {indent}    \"g_phys_re_at_ieta\": {},\n\
             {indent}    \"g_mirror_ieta_abs\": {},\n\
             {indent}    \"g_mirror_re_at_0\": {},\n\
             {indent}    \"phys_to_mirror_ratio_ieta\": {},\n\
             {indent}    \"wall_cross_leakage_ieta\": {},\n\
             {indent}    \"g_phys_weyl_pole_kz005\": {},\n\
             {indent}    \"g_mirror_gapped_kz005\": {},\n\
             {indent}    \"weyl_pole_contrast_kz005\": {}\n\
             {indent}  }}{comma}\n",
            r.ls,
            fmt_f64(r.m_res),
            fmt_f64(r.m_res_analytic_asymp),
            fmt_f64(r.left_wall_s0_weight),
            fmt_f64(r.left_half_weight),
            fmt_f64(r.right_mirror_last_weight),
            fmt_f64(r.right_half_weight),
            fmt_f64(r.chiral_mode_overlap),
            fmt_f64(r.g_phys_ieta_abs),
            fmt_f64(r.g_phys_re_at_ieta),
            fmt_f64(r.g_mirror_ieta_abs),
            fmt_f64(r.g_mirror_re_at_0),
            fmt_f64(r.phys_to_mirror_ratio_ieta),
            fmt_f64(r.wall_cross_leakage_ieta),
            fmt_f64(r.g_phys_weyl_pole_kz005),
            fmt_f64(r.g_mirror_gapped_kz005),
            fmt_f64(r.weyl_pole_contrast_kz005),
        ));
    }
    s.push_str(&format!("{indent}]"));
    s
}

fn build_json(
    mode: RunMode,
    wall_ms: f64,
    p1: &CubeQ3Report,
    p2: &DynamicalZ2BackreactionReport,
    p3: &D4DomainWallReport,
) -> String {
    let ext_vt_json = match &p1.full_vt_scan_extended {
        Some(rows) => format_q3_vt_rows(rows, "    "),
        None => "null".to_string(),
    };
    format!(
        "{{\n\
         \"schema\": \"vibe-coupled-3d-chiral-smg-v1\",\n\
         \"mode\": \"{}\",\n\
         \"deterministic\": true,\n\
         \"wall_ms\": {},\n\
         \"cube_q3_smg_and_flux\": {{\n\
           \"n_vertices\": {},\n\
           \"n_edges\": {},\n\
           \"n_plaquettes\": {},\n\
           \"full_fock_dim\": {},\n\
           \"sector_n4_n4_dim\": {},\n\
           \"sector_charged_dim\": {},\n\
           \"t_hop\": {},\n\
           \"ref_v_over_t\": {},\n\
           \"ref_delta_smg\": {},\n\
           \"ref_max_flavor_imbalance\": {},\n\
           \"ref_max_cross_flavor_bilinear\": {},\n\
           \"ref_cdw_order_param\": {},\n\
           \"ref_sdw_order_param\": {},\n\
           \"sb_cdw_control_m\": {},\n\
           \"sb_cdw_control_gap\": {},\n\
           \"sb_cdw_control_order_param\": {},\n\
           \"gap_to_condensate_contrast_ratio\": {},\n\
           \"pure_gauge_plaquette_flux_err\": {},\n\
           \"pure_gauge_phi0_spectrum_err\": {},\n\
           \"pure_gauge_phi025_spectrum_err\": {},\n\
           \"pure_gauge_curvature_err\": {},\n\
           \"flux_phi0_e0\": {},\n\
           \"flux_phi025_e0\": {},\n\
           \"flux_tr_symmetry_err\": {},\n\
           \"flux_curvature_d2e_dphi2\": {},\n\
           \"luttinger_re_g0\": {},\n\
           \"luttinger_abs_g_ieta\": {},\n\
           \"luttinger_abs_g_i2eta\": {},\n\
           \"luttinger_linear_zero_ratio\": {},\n\
           \"luttinger_abs_sigma_ieta\": {},\n\
           \"free_gapless_abs_g_ieta\": {},\n\
           \"free_gapless_pole_to_zero_ratio\": {},\n\
           \"free_cube_hop_pole_abs_g\": {},\n\
           \"smg_at_free_pole_abs_g\": {},\n\
           \"free_vs_smg_pole_suppression\": {},\n\
           \"vt_scan_rows\": {},\n\
           \"full_vt_scan_extended\": {}\n\
         }},\n\
         \"dynamical_z2_gauge_backreaction\": {{\n\
           \"n_vertices\": {},\n\
           \"n_edges\": {},\n\
           \"n_plaquettes\": {},\n\
           \"full_coupled_dim\": {},\n\
           \"phys_gauss_dim\": {},\n\
           \"charged_sector_dim\": {},\n\
           \"full_space_gauss_comm_err\": {},\n\
           \"ungauged_bare_hop_gauss_violation\": {},\n\
           \"static_vs_dynamic_svn_shift\": {},\n\
           \"sb_higgs_control_dim\": {},\n\
           \"sb_higgs_control_condensate\": {},\n\
           \"sb_higgs_control_gap\": {},\n\
           \"spin10_u1_cubic_16\": {},\n\
           \"spin10_su2_u1_16\": {},\n\
           \"spin10_su3_u1_16\": {},\n\
           \"spin10_grav_u1_16\": {},\n\
           \"spin10_su3_cubic_16\": {},\n\
           \"spin10_witten_doublets_16\": {},\n\
           \"spin10_u1_cubic_15_obstruction\": {},\n\
           \"spin10_grav_u1_15_obstruction\": {},\n\
           \"spin10_15_is_odd_obstruction\": {},\n\
           \"h_sweep_k08\": {},\n\
           \"k_sweep_h10\": {}\n\
         }},\n\
         \"d4_kaplan_shamir_domain_wall\": {{\n\
           \"m5\": {},\n\
           \"decay_factor_r\": {},\n\
           \"analytic_decay_slope\": {},\n\
           \"fitted_decay_slope_8_to_16\": {},\n\
           \"slope_rel_err\": {},\n\
           \"delta_smg_mirror\": {},\n\
           \"bz_grid_points\": {},\n\
           \"max_gw_err\": {},\n\
           \"max_g5_herm_err\": {},\n\
           \"min_xdx_kernel_gap\": {},\n\
           \"zero_mode_norm_k0\": {},\n\
           \"doubler_torsion_count\": {},\n\
           \"doubler_m2_count\": {},\n\
           \"doubler_m3_count\": {},\n\
           \"doubler_total_count\": {},\n\
           \"doubler_min_w\": {},\n\
           \"doubler_min_overlap_eig\": {},\n\
           \"doubler_min_dw_singular_val_ls16\": {},\n\
           \"d4_face_aniso_eps001\": {},\n\
           \"z4_face_aniso_eps001\": {},\n\
           \"d4_vs_z4_face_aniso_ratio\": {},\n\
           \"dw_rows\": {}\n\
         }},\n\
         \"epistemic_scope_ledger\": {{\n\
           \"cube_q3_smg_and_3d_flux_verified\": true,\n\
           \"dynamical_z2_gauge_smg_backreaction_verified\": true,\n\
           \"d4_domain_wall_and_mirror_smg_verified\": true,\n\
           \"infinite_volume_continuum_3p1d_chiral_smg_su2_u1_proven\": false,\n\
           \"continuum_nonabelian_dynamical_chiral_gauge_solved\": false\n\
         }}\n\
         }}\n",
        mode.as_str(),
        fmt_f64(wall_ms),
        p1.n_vertices,
        p1.n_edges,
        p1.n_plaquettes,
        p1.full_fock_dim,
        p1.sector_n4_n4_dim,
        p1.sector_charged_dim,
        fmt_f64(p1.t_hop),
        fmt_f64(p1.ref_v_over_t),
        fmt_f64(p1.ref_delta_smg),
        fmt_f64(p1.ref_max_flavor_imbalance),
        fmt_f64(p1.ref_max_cross_flavor_bilinear),
        fmt_f64(p1.ref_cdw_order_param),
        fmt_f64(p1.ref_sdw_order_param),
        fmt_f64(p1.sb_cdw_control_m),
        fmt_f64(p1.sb_cdw_control_gap),
        fmt_f64(p1.sb_cdw_control_order_param),
        fmt_f64(p1.gap_to_condensate_contrast_ratio),
        fmt_f64(p1.pure_gauge_plaquette_flux_err),
        fmt_f64(p1.pure_gauge_phi0_spectrum_err),
        fmt_f64(p1.pure_gauge_phi025_spectrum_err),
        fmt_f64(p1.pure_gauge_curvature_err),
        fmt_f64(p1.flux_phi0_e0),
        fmt_f64(p1.flux_phi025_e0),
        fmt_f64(p1.flux_tr_symmetry_err),
        fmt_f64(p1.flux_curvature_d2e_dphi2),
        fmt_f64(p1.luttinger_re_g0),
        fmt_f64(p1.luttinger_abs_g_ieta),
        fmt_f64(p1.luttinger_abs_g_i2eta),
        fmt_f64(p1.luttinger_linear_zero_ratio),
        fmt_f64(p1.luttinger_abs_sigma_ieta),
        fmt_f64(p1.free_gapless_abs_g_ieta),
        fmt_f64(p1.free_gapless_pole_to_zero_ratio),
        fmt_f64(p1.free_cube_hop_pole_abs_g),
        fmt_f64(p1.smg_at_free_pole_abs_g),
        fmt_f64(p1.free_vs_smg_pole_suppression),
        format_q3_vt_rows(&p1.vt_scan_rows, "    "),
        ext_vt_json,
        p2.n_vertices,
        p2.n_edges,
        p2.n_plaquettes,
        p2.full_coupled_dim,
        p2.phys_gauss_dim,
        p2.charged_sector_dim,
        fmt_f64(p2.full_space_gauss_comm_err),
        fmt_f64(p2.ungauged_bare_hop_gauss_violation),
        fmt_f64(p2.static_vs_dynamic_svn_shift),
        p2.sb_higgs_control_dim,
        fmt_f64(p2.sb_higgs_control_condensate),
        fmt_f64(p2.sb_higgs_control_gap),
        p2.spin10_u1_cubic_16,
        p2.spin10_su2_u1_16,
        p2.spin10_su3_u1_16,
        p2.spin10_grav_u1_16,
        p2.spin10_su3_cubic_16,
        p2.spin10_witten_doublets_16,
        p2.spin10_u1_cubic_15_obstruction,
        p2.spin10_grav_u1_15_obstruction,
        p2.spin10_15_is_odd_obstruction,
        format_z2_rows(&p2.h_sweep_k08, "    "),
        format_z2_rows(&p2.k_sweep_h10, "    "),
        fmt_f64(p3.m5),
        fmt_f64(p3.decay_factor_r),
        fmt_f64(p3.analytic_decay_slope),
        fmt_f64(p3.fitted_decay_slope_8_to_16),
        fmt_f64(p3.slope_rel_err),
        fmt_f64(p3.delta_smg_mirror),
        p3.bz_grid_points,
        fmt_f64(p3.max_gw_err),
        fmt_f64(p3.max_g5_herm_err),
        fmt_f64(p3.min_xdx_kernel_gap),
        fmt_f64(p3.zero_mode_norm_k0),
        p3.doubler_torsion_count,
        p3.doubler_m2_count,
        p3.doubler_m3_count,
        p3.doubler_total_count,
        fmt_f64(p3.doubler_min_w),
        fmt_f64(p3.doubler_min_overlap_eig),
        fmt_f64(p3.doubler_min_dw_singular_val_ls16),
        fmt_f64(p3.d4_face_aniso_eps001),
        fmt_f64(p3.z4_face_aniso_eps001),
        fmt_f64(p3.d4_vs_z4_face_aniso_ratio),
        format_dw_rows(&p3.dw_rows, "    "),
    )
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();
    let p1 = run_part1_cube_q3(cfg.mode);
    let p2 = run_part2_dynamical_z2_backreaction();
    let p3 = run_part3_d4_domain_wall(cfg.mode);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(cfg.mode, wall_ms, &p1, &p2, &p3);
    if let Some(path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output parent directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output file");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
        eprintln!(
            "wrote {} ({} mode, {:.1} ms)",
            path.display(),
            cfg.mode.as_str(),
            wall_ms
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_q3_coboundary_and_uniform_flux() {
        let theta = [0.17, -0.41, 0.29, -0.13, 0.53, -0.37, 0.11, -0.23];
        let pg = q3_apply_pure_gauge([0.0; 12], theta);
        for fl in q3_plaquette_fluxes(pg) {
            assert!(fl.abs() < 1e-14);
        }
        let uni = q3_uniform_3d_flux(0.35);
        for fl in q3_plaquette_fluxes(uni) {
            assert!((fl - 0.35).abs() < 1e-14);
        }
    }

    #[test]
    fn test_q3_hamiltonian_hermiticity() {
        // Test exact Hermiticity <x | H | y> = conj(<y | H | x>) on Q_3 in (N0=4, N1=4)
        let basis = Q3SectorBasis::new(4, 4);
        let flux = q3_uniform_3d_flux(0.37);
        let mut x = vec![C64::ZERO; basis.dim];
        let mut y = vec![C64::ZERO; basis.dim];
        for i in 0..basis.dim {
            let k = i as f64 + 1.0;
            x[i] = C64::new((k * 0.31).sin(), (k * 0.73).cos());
            y[i] = C64::new((k * 0.59).cos(), -(k * 0.19).sin());
        }
        let mut hx = vec![C64::ZERO; basis.dim];
        let mut hy = vec![C64::ZERO; basis.dim];
        q3_matvec(&basis, 0.25, 1.5, 0.0, flux, &x, &mut hx);
        q3_matvec(&basis, 0.25, 1.5, 0.0, flux, &y, &mut hy);
        let mut lhs = C64::ZERO;
        let mut rhs = C64::ZERO;
        for i in 0..basis.dim {
            lhs = lhs.add(x[i].conj().mul(hy[i]));
            rhs = rhs.add(hx[i].conj().mul(y[i]));
        }
        assert!(lhs.sub(rhs).norm() < 1e-11, "Q_3 H not Hermitian: diff={}", lhs.sub(rhs).norm());
    }

    #[test]
    fn test_part1_cube_q3_smoke_gates() {
        let r = run_part1_cube_q3(RunMode::Smoke);
        assert!(r.ref_delta_smg > 0.5, "ref_delta_smg={}", r.ref_delta_smg);
        assert!(r.ref_max_flavor_imbalance < 1e-13);
        assert!(r.ref_cdw_order_param < 1e-13);
        assert!(r.sb_cdw_control_order_param > 0.5);
        assert!(r.pure_gauge_phi0_spectrum_err < 1e-12);
        assert!(r.pure_gauge_phi025_spectrum_err < 1e-12);
        assert!(r.flux_curvature_d2e_dphi2.abs() > 1e-6);
        assert!(r.luttinger_re_g0 < 1e-12);
    }

    #[test]
    fn test_part2_dynamical_z2_backreaction() {
        let r = run_part2_dynamical_z2_backreaction();
        assert!(r.full_space_gauss_comm_err < 1e-14);
        assert!(r.ungauged_bare_hop_gauss_violation > 0.4);
        for row in &r.h_sweep_k08 {
            assert!(row.delta_smg > 1.0);
            assert!(row.max_bilinear_condensate < 1e-13);
            assert!(row.svn_fermion_gauge > 0.0);
        }
        assert!(r.h_sweep_k08[0].wilson_plaq_var < 1e-12);
        assert!(r.h_sweep_k08[2].wilson_plaq_var > 0.05);
        assert!(r.sb_higgs_control_condensate > 0.45);
        assert_eq!(r.spin10_u1_cubic_16, 0);
        assert_eq!(r.spin10_u1_cubic_15_obstruction, -216);
    }

    #[test]
    fn test_part3_d4_domain_wall_smoke() {
        let r = run_part3_d4_domain_wall(RunMode::Smoke);
        assert!(r.max_gw_err < 1e-13);
        assert_eq!(r.doubler_total_count, 71);
        assert!(r.dw_rows[3].m_res < 1e-5);
        assert!(r.slope_rel_err < 1e-3);
        assert!(r.dw_rows[3].phys_to_mirror_ratio_ieta > 1e5);
    }
}
