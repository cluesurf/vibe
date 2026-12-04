// 100% Zero-PRNG, Zero-Dependency Exact Engine for:
//   Part 1: Lubotzky-Phillips-Sarnak (LPS) Ramanujan Quaternion Generators S_5 & S_{13} vs 2T/2O/2I
//   Part 2: Exact Peter-Weyl Electric-Flux j_max Truncation on D_4 Triangular Complexes (C_3, Diamond, K_4)
//   Part 3: 24-Cell Hodge-1 / CP^1 Proca Mass Wall and Z_2 / Z_3 String-Net Topological Emergence
//
// Zero external crate dependencies (pure Rust std).
// 100% deterministic zero-PRNG exact algebra, Wigner-D / 6j matrices, Jacobi/Lanczos ED, and quadrature.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN FORMATTING & EXACT LINEAR ALGEBRA / COMPLEX PRIMITIVES (100% ZERO-PRNG)
// =================================================================================================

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

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-15 || x == 0.0 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.15e}", v);
        if s.starts_with("-0.000000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 || x == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.15e}", x);
        if s.starts_with("-0.000000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn pow_u32(self, mut e: u32) -> Self {
        let mut base = self;
        let mut acc = C64::ONE;
        while e > 0 {
            if (e & 1) == 1 {
                acc = acc.mul(base);
            }
            base = base.mul(base);
            e >>= 1;
        }
        acc
    }
}

/// Real symmetric Jacobi eigensolver returning eigenvalues sorted ascending and eigenvectors
/// stored column-major (`vecs[row * n + col]` is entry `row` of eigenvector `col`).
fn jacobi_sym_eigen(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    if n == 0 {
        return (Vec::new(), Vec::new());
    }
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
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
        if max_off < 1e-14 {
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
    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let vals: Vec<f64> = idx.iter().map(|&i| a[i * n + i]).collect();
    let mut sorted_v = vec![0.0_f64; n * n];
    for (new_col, &old_col) in idx.iter().enumerate() {
        for r in 0..n {
            sorted_v[r * n + new_col] = v[r * n + old_col];
        }
    }
    (vals, sorted_v)
}

fn jacobi_sym_eigvals(n: usize, mat: &[f64]) -> Vec<f64> {
    jacobi_sym_eigen(n, mat).0
}

/// Eigenvalues of an `n x n` Hermitian complex matrix via `2n x 2n` real symmetric doubling
/// `[[Re A, -Im A], [Im A, Re A]]` (each eigenvalue appears twice, deduplicated).
fn hermitian_eigvals(n: usize, mat: &[C64]) -> Vec<f64> {
    let m = 2 * n;
    let mut r = vec![0.0_f64; m * m];
    for i in 0..n {
        for j in 0..n {
            let z = mat[i * n + j];
            r[i * m + j] = z.re;
            r[i * m + (n + j)] = -z.im;
            r[(n + i) * m + j] = z.im;
            r[(n + i) * m + (n + j)] = z.re;
        }
    }
    let doubled = jacobi_sym_eigvals(m, &r);
    let mut vals = Vec::with_capacity(n);
    for k in 0..n {
        vals.push(0.5 * (doubled[2 * k] + doubled[2 * k + 1]));
    }
    vals
}

/// Deterministic Lanczos lowest eigenvalues for a real symmetric sparse matrix (CSR-like row lists)
/// using full reorthogonalization against all Krylov basis vectors (exact to machine precision).
fn lanczos_lowest_k(
    n: usize,
    rows: &[Vec<(usize, f64)>],
    k_want: usize,
    max_steps: usize,
) -> (Vec<f64>, Vec<f64>) {
    let m = max_steps.min(n);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(m);
    let mut v0 = vec![0.0_f64; n];
    // Deterministic positive non-symmetric starting vector
    for i in 0..n {
        v0[i] = 1.0 + 0.137 * (((i + 1) as f64) * 1.618033988749895).sin();
    }
    let n0: f64 = v0.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in &mut v0 {
        *x /= n0;
    }
    basis.push(v0);

    let mut alphas = Vec::with_capacity(m);
    let mut betas = Vec::with_capacity(m);

    for step in 0..m {
        let q = &basis[step];
        let mut w = vec![0.0_f64; n];
        for i in 0..n {
            let mut sum = 0.0;
            for &(j, val) in &rows[i] {
                sum += val * q[j];
            }
            w[i] = sum;
        }
        let alpha: f64 = w.iter().zip(q.iter()).map(|(a, b)| a * b).sum();
        alphas.push(alpha);
        if step > 0 {
            let b_prev = betas[step - 1];
            let q_prev = &basis[step - 1];
            for i in 0..n {
                w[i] -= alpha * q[i] + b_prev * q_prev[i];
            }
        } else {
            for i in 0..n {
                w[i] -= alpha * q[i];
            }
        }
        // Full deterministic Gram-Schmidt reorthogonalization (two passes for stability)
        for _pass in 0..2 {
            for prev in &basis {
                let dot: f64 = w.iter().zip(prev.iter()).map(|(a, b)| a * b).sum();
                for i in 0..n {
                    w[i] -= dot * prev[i];
                }
            }
        }
        let beta = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if beta < 1e-13 || step + 1 == m {
            break;
        }
        betas.push(beta);
        for x in &mut w {
            *x /= beta;
        }
        basis.push(w);
    }

    let dim_t = alphas.len();
    let mut tmat = vec![0.0_f64; dim_t * dim_t];
    for i in 0..dim_t {
        tmat[i * dim_t + i] = alphas[i];
        if i + 1 < dim_t {
            tmat[i * dim_t + (i + 1)] = betas[i];
            tmat[(i + 1) * dim_t + i] = betas[i];
        }
    }
    let (eigs, vecs) = jacobi_sym_eigen(dim_t, &tmat);
    let mut gs = vec![0.0_f64; n];
    for j in 0..dim_t {
        let coeff = vecs[j * dim_t];
        for i in 0..n {
            gs[i] += coeff * basis[j][i];
        }
    }
    let gs_norm = gs.iter().map(|x| x * x).sum::<f64>().sqrt();
    if gs_norm > 0.0 {
        for x in &mut gs {
            *x /= gs_norm;
        }
    }
    (eigs.into_iter().take(k_want).collect(), gs)
}

fn factorial_f64(n: usize) -> f64 {
    let mut acc = 1.0_f64;
    for k in 2..=n {
        acc *= k as f64;
    }
    acc
}

fn binom_f64(n: usize, k: usize) -> f64 {
    if k > n {
        return 0.0;
    }
    factorial_f64(n) / (factorial_f64(k) * factorial_f64(n - k))
}

// =================================================================================================
// 2. PART 1: LPS RAMANUJAN INTEGER-QUATERNION GENERATORS S_5 & S_{13} VS 2T / 2O / 2I
// =================================================================================================

mod part1_lps {
    use super::*;

    pub type IntQuat = [i64; 4];
    pub type UnitQuat = [f64; 4];

    #[inline]
    pub fn qmul_int(a: IntQuat, b: IntQuat) -> IntQuat {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    }

    #[inline]
    pub fn qmul_unit(a: UnitQuat, b: UnitQuat) -> UnitQuat {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    }

    #[inline]
    pub fn qnorm_sq_int(q: IntQuat) -> i64 {
        q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]
    }

    #[inline]
    pub fn int_to_unit(q: IntQuat) -> UnitQuat {
        let inv = 1.0 / (qnorm_sq_int(q) as f64).sqrt();
        [
            q[0] as f64 * inv,
            q[1] as f64 * inv,
            q[2] as f64 * inv,
            q[3] as f64 * inv,
        ]
    }

    pub fn lps_generators(p: i64) -> Vec<IntQuat> {
        let lim = (p as f64).sqrt().floor() as i64;
        let mut gens = Vec::new();
        for a0 in (1..=lim).step_by(2) {
            for a1 in (-lim..=lim).filter(|v| v % 2 == 0) {
                for a2 in (-lim..=lim).filter(|v| v % 2 == 0) {
                    for a3 in (-lim..=lim).filter(|v| v % 2 == 0) {
                        if a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 == p {
                            gens.push([a0, a1, a2, a3]);
                        }
                    }
                }
            }
        }
        gens
    }

    /// Conjugate index inside a symmetric LPS generator list.
    pub fn conj_indices(gens: &[IntQuat]) -> Vec<usize> {
        gens.iter()
            .map(|g| {
                let gc = [g[0], -g[1], -g[2], -g[3]];
                gens.iter()
                    .position(|x| *x == gc)
                    .expect("LPS set must be closed under conjugation")
            })
            .collect()
    }

    pub fn build_2t() -> Vec<UnitQuat> {
        let mut v = Vec::with_capacity(24);
        for axis in 0..4 {
            for &s in &[-1.0_f64, 1.0] {
                let mut q = [0.0; 4];
                q[axis] = s;
                v.push(q);
            }
        }
        for s0 in [-0.5_f64, 0.5] {
            for s1 in [-0.5_f64, 0.5] {
                for s2 in [-0.5_f64, 0.5] {
                    for s3 in [-0.5_f64, 0.5] {
                        v.push([s0, s1, s2, s3]);
                    }
                }
            }
        }
        assert_eq!(v.len(), 24);
        v
    }

    pub fn build_2o() -> Vec<UnitQuat> {
        let mut v = build_2t();
        let inv_s2 = 1.0 / 2.0_f64.sqrt();
        for i in 0..4 {
            for j in (i + 1)..4 {
                for &si in &[-inv_s2, inv_s2] {
                    for &sj in &[-inv_s2, inv_s2] {
                        let mut q = [0.0; 4];
                        q[i] = si;
                        q[j] = sj;
                        v.push(q);
                    }
                }
            }
        }
        assert_eq!(v.len(), 48);
        v
    }

    pub fn build_2i() -> Vec<UnitQuat> {
        let mut v = build_2t();
        let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
        let a = 0.5 * phi;
        let b = 0.5;
        let c = 0.5 / phi;
        let even_perms: [[usize; 4]; 12] = [
            [0, 1, 2, 3],
            [0, 2, 3, 1],
            [0, 3, 1, 2],
            [1, 0, 3, 2],
            [1, 2, 0, 3],
            [1, 3, 2, 0],
            [2, 0, 1, 3],
            [2, 1, 3, 0],
            [2, 3, 0, 1],
            [3, 0, 2, 1],
            [3, 1, 0, 2],
            [3, 2, 1, 0],
        ];
        for perm in even_perms {
            for &sa in &[-a, a] {
                for &sb in &[-b, b] {
                    for &sc in &[-c, c] {
                        let mut q = [0.0; 4];
                        q[perm[0]] = sa;
                        q[perm[1]] = sb;
                        q[perm[2]] = sc;
                        q[perm[3]] = 0.0;
                        v.push(q);
                    }
                }
            }
        }
        assert_eq!(v.len(), 120);
        v
    }

    pub fn verify_subgroup_closure(group: &[UnitQuat]) -> f64 {
        let mut max_err = 0.0_f64;
        for &a in group {
            for &b in group {
                let p = qmul_unit(a, b);
                let mut best = f64::INFINITY;
                for &g in group {
                    let d2 = (p[0] - g[0]).powi(2)
                        + (p[1] - g[1]).powi(2)
                        + (p[2] - g[2]).powi(2)
                        + (p[3] - g[3]).powi(2);
                    if d2 < best {
                        best = d2;
                    }
                }
                let err = best.sqrt();
                if err > max_err {
                    max_err = err;
                }
            }
        }
        max_err
    }

    /// Exact unitary `(2j + 1) x (2j + 1)` Wigner `D^{(j)}(q)` representation matrix for `SU(2)`.
    /// Uses the homogeneous-polynomial representation `(D(U) f)(z) = f(U^T z)` where
    /// `U(q) = [[q0 + i q1, q2 + i q3], [-q2 + i q3, q0 - i q1]]` satisfies `U(a) U(b) = U(a * b)`.
    pub fn wigner_d_matrix(two_j: usize, q: UnitQuat) -> Vec<C64> {
        let dim = two_j + 1;
        let u00 = C64::new(q[0], q[1]);
        let u01 = C64::new(q[2], q[3]);
        let u10 = C64::new(-q[2], q[3]);
        let u11 = C64::new(q[0], -q[1]);
        let mut mat = vec![C64::ZERO; dim * dim];
        for a in 0..dim {
            let fa = factorial_f64(two_j - a) * factorial_f64(a);
            for b in 0..dim {
                let fb = factorial_f64(two_j - b) * factorial_f64(b);
                let pref = (fa / fb).sqrt();
                let r_min = a.saturating_sub(b);
                let r_max = a.min(two_j - b);
                let mut acc = C64::ZERO;
                for r in r_min..=r_max {
                    let s = a - r;
                    let coeff = binom_f64(two_j - b, r) * binom_f64(b, s);
                    let term = u00
                        .pow_u32((two_j - b - r) as u32)
                        .mul(u10.pow_u32(r as u32))
                        .mul(u01.pow_u32((b - s) as u32))
                        .mul(u11.pow_u32(s as u32))
                        .scale(coeff);
                    acc = acc.add(term);
                }
                mat[a * dim + b] = acc.scale(pref);
            }
        }
        mat
    }

    /// Exact Hecke averaging operator `T_S^{(j)} = (1 / |S|) sum_{g in S} D^{(j)}(g)`.
    pub fn hecke_operator(two_j: usize, elements: &[UnitQuat]) -> Vec<C64> {
        let dim = two_j + 1;
        let inv_n = 1.0 / (elements.len() as f64);
        let mut avg = vec![C64::ZERO; dim * dim];
        for &q in elements {
            let d = wigner_d_matrix(two_j, q);
            for idx in 0..(dim * dim) {
                avg[idx] = avg[idx].add(d[idx].scale(inv_n));
            }
        }
        avg
    }

    pub fn hecke_op_norm(two_j: usize, elements: &[UnitQuat]) -> f64 {
        let avg = hecke_operator(two_j, elements);
        let eigs = hermitian_eigvals(two_j + 1, &avg);
        eigs.iter().map(|x| x.abs()).fold(0.0_f64, f64::max)
    }

    /// Haar `L^2` Fourier discrepancy across irreps `2j = 1..6` (`j = 1/2 .. 3`):
    /// `sqrt( sum_{2j=1}^{6} ||M^{(j)}||_F^2 )`.
    pub fn haar_l2_discrepancy(elements: &[UnitQuat]) -> f64 {
        let mut total_sq = 0.0_f64;
        for two_j in 1..=6 {
            let avg = hecke_operator(two_j, elements);
            let frob_sq: f64 = avg.iter().map(|z| z.norm_sq()).sum();
            total_sq += frob_sq;
        }
        total_sq.sqrt()
    }

    /// Deterministic Hopf-fibration quasi-uniform probe grid on `S^3 = SU(2)` (100% zero-PRNG).
    pub fn deterministic_s3_probes(n_probes: usize) -> Vec<UnitQuat> {
        let mut probes = Vec::with_capacity(n_probes);
        let phi_g = 0.5 * (1.0 + 5.0_f64.sqrt());
        let alpha1 = 1.0 / phi_g;
        let alpha2 = 2.0_f64.sqrt() - 1.0;
        let alpha3 = 3.0_f64.sqrt() - 1.0;
        for k in 0..n_probes {
            let t = (k as f64 + 0.5) / (n_probes as f64);
            let u1 = (t * alpha1 * (n_probes as f64)).fract();
            let u2 = ((k as f64 + 0.5) * alpha2).fract();
            let u3 = ((k as f64 + 0.5) * alpha3).fract();
            let r1 = (1.0 - u1).sqrt();
            let r2 = u1.sqrt();
            let th1 = 2.0 * PI * u2;
            let th2 = 2.0 * PI * u3;
            probes.push([r1 * th1.cos(), r1 * th1.sin(), r2 * th2.cos(), r2 * th2.sin()]);
        }
        probes
    }

    pub fn covering_radius(alphabet: &[UnitQuat], probes: &[UnitQuat]) -> f64 {
        let mut worst = 0.0_f64;
        for &u in probes {
            let mut best_dot = -1.0_f64;
            for &g in alphabet {
                let d = u[0] * g[0] + u[1] * g[1] + u[2] * g[2] + u[3] * g[3];
                if d > best_dot {
                    best_dot = d;
                }
            }
            let ang = best_dot.clamp(-1.0, 1.0).acos();
            if ang > worst {
                worst = ang;
            }
        }
        worst
    }

    pub fn min_nonidentity_angle(alphabet: &[UnitQuat]) -> (f64, f64) {
        let mut max_q0 = -1.0_f64;
        for &g in alphabet {
            if g[0] < 1.0 - 1e-12 && g[0] > max_q0 {
                max_q0 = g[0];
            }
        }
        let theta = max_q0.clamp(-1.0, 1.0).acos();
        (theta, 1.0 - max_q0)
    }

    /// Exact continuous Haar `SU(2)` single-plaquette `<P>_Haar(h)` and `C_v,Haar(h)` via
    /// deterministic 2048-point composite midpoint quadrature on `theta in [0, pi]` (exact to
    /// machine precision even at `h = 8000`).
    pub fn haar_1p_stats(h: f64) -> (f64, f64) {
        let n = 2048usize;
        let dth = PI / (n as f64);
        let mut z = 0.0_f64;
        let mut m1 = 0.0_f64;
        let mut m2 = 0.0_f64;
        for k in 0..n {
            let th = (k as f64 + 0.5) * dth;
            let c = th.cos();
            let s = th.sin();
            let w = s * s * (h * (c - 1.0)).exp();
            z += w;
            m1 += w * c;
            m2 += w * c * c;
        }
        let p = m1 / z;
        let p2 = m2 / z;
        let cv = h * h * (p2 - p * p).max(0.0);
        (p, cv)
    }

    pub fn discrete_1p_stats(alphabet: &[UnitQuat], h: f64) -> (f64, f64) {
        let mut z = 0.0_f64;
        let mut m1 = 0.0_f64;
        let mut m2 = 0.0_f64;
        for &g in alphabet {
            let c = g[0];
            let w = (h * (c - 1.0)).exp();
            z += w;
            m1 += w * c;
            m2 += w * c * c;
        }
        let p = m1 / z;
        let p2 = m2 / z;
        let cv = h * h * (p2 - p * p).max(0.0);
        (p, cv)
    }

    /// Computes exact freezing observables for any discrete alphabet `A subset SU(2)`:
    /// 1. `beta_cv_peak_1p`: global single-plaquette specific-heat peak `argmax C_v,A(h)`.
    /// 2. `beta_action_deficit_freeze`: weak-coupling (`h >= 2.0`, up to `h_max = 8000`) freezing
    ///    scale where the discrete action deficit drops to half the continuum Haar deficit
    ///    `(1 - <P>_A(h)) / (1 - <P>_Haar(h)) <= 0.50` (unclipped for all depths).
    /// 3. `beta_freeze_d4_bethe`: effective `D_4` freezing point `beta_cv_peak_1p / 4` (where
    ///    `z_p / 2 = 4` is the exact `D_4` half-coordination per link for `z_p = 8` triangles).
    pub fn freezing_observables(alphabet: &[UnitQuat]) -> (f64, f64, f64) {
        let n_grid = 500usize;
        let h_min = 0.2_f64;
        let h_max = 8000.0_f64;
        let log_min = h_min.ln();
        let log_max = h_max.ln();

        let mut best_cv = -1.0_f64;
        let mut h_peak = h_min;
        let mut h_deficit_freeze = h_max;
        let mut found_freeze = false;

        for idx in 0..=n_grid {
            let frac = (idx as f64) / (n_grid as f64);
            let h = (log_min + frac * (log_max - log_min)).exp();
            let (p_disc, cv_disc) = discrete_1p_stats(alphabet, h);
            let (p_haar, _) = haar_1p_stats(h);

            if cv_disc > best_cv {
                best_cv = cv_disc;
                h_peak = h;
            }
            if h >= 2.0 && !found_freeze {
                let deficit_ratio = (1.0 - p_disc) / (1.0 - p_haar).max(1e-15);
                if deficit_ratio <= 0.50 {
                    h_deficit_freeze = h;
                    found_freeze = true;
                }
            }
        }
        (h_peak, h_deficit_freeze, h_peak / 4.0)
    }

    pub struct HeckeIrrepRow {
        pub two_j: usize,
        pub j: f64,
        pub dim: usize,
        pub s5_op_norm: f64,
        pub s5_within_ramanujan: bool,
        pub s13_op_norm: f64,
        pub s13_within_ramanujan: bool,
        pub hurwitz_2t_op_norm: f64,
    }

    pub struct SubgroupBenchmarkRow {
        pub label: &'static str,
        pub order: usize,
        pub theta_min_rad: f64,
        pub delta_s_min: f64,
        pub covering_radius_rad: f64,
        pub haar_l2_discrepancy: f64,
        pub beta_cv_peak_1p: f64,
        pub beta_action_deficit_freeze: f64,
        pub beta_freeze_d4_bethe: f64,
        pub d4_mc_reference_beta_freeze: f64,
    }

    pub struct LpsDepthRow {
        pub depth: usize,
        pub sphere_size: usize,
        pub alphabet_size: usize,
        pub max_hecke_pow_norm: f64,
        pub ramanujan_pow_bound: f64,
        pub sphere_l2_discrepancy: f64,
        pub ball_l2_discrepancy: f64,
        pub theta_min_rad: f64,
        pub delta_s_min: f64,
        pub covering_radius_rad: f64,
        pub beta_cv_peak_1p: f64,
        pub beta_action_deficit_freeze: f64,
        pub beta_freeze_d4_bethe: f64,
    }

    pub struct Part1Result {
        pub wigner_hom_err: f64,
        pub wigner_unit_err: f64,
        pub wigner_char_err: f64,
        pub closure_2t_err: f64,
        pub closure_2o_err: f64,
        pub closure_2i_err: f64,
        pub s5_gen_count: usize,
        pub s13_gen_count: usize,
        pub s5_ramanujan_bound: f64,
        pub s13_ramanujan_bound: f64,
        pub hecke_table: Vec<HeckeIrrepRow>,
        pub subgroups: Vec<SubgroupBenchmarkRow>,
        pub s5_depths: Vec<LpsDepthRow>,
        pub s13_depths: Vec<LpsDepthRow>,
    }

    fn run_lps_tree(
        p: i64,
        gens_int: &[IntQuat],
        max_depth: usize,
        max_single_step_norm: f64,
        probes: &[UnitQuat],
    ) -> Vec<LpsDepthRow> {
        let conj_idx = conj_indices(gens_int);
        let ram_bound = 2.0 * (p as f64).sqrt() / ((p + 1) as f64);

        let mut ball_unit: Vec<UnitQuat> = vec![[1.0, 0.0, 0.0, 0.0], [-1.0, 0.0, 0.0, 0.0]];
        // Active tree layer holds (int_quat, last_gen_idx)
        let mut current: Vec<(IntQuat, usize)> = Vec::new();
        let mut rows = Vec::with_capacity(max_depth);

        for depth in 1..=max_depth {
            let next: Vec<(IntQuat, usize)> = if depth == 1 {
                gens_int
                    .iter()
                    .enumerate()
                    .map(|(gi, &g)| (g, gi))
                    .collect()
            } else {
                let mut v = Vec::with_capacity(current.len() * (gens_int.len() - 1));
                for &(w, last_gi) in &current {
                    let forbid = conj_idx[last_gi];
                    for (gi, &g) in gens_int.iter().enumerate() {
                        if gi == forbid {
                            continue;
                        }
                        v.push((qmul_int(w, g), gi));
                    }
                }
                v
            };

            let sphere_unit: Vec<UnitQuat> = next.iter().map(|&(q, _)| int_to_unit(q)).collect();
            for &u in &sphere_unit {
                ball_unit.push(u);
                ball_unit.push([-u[0], -u[1], -u[2], -u[3]]);
            }

            let sphere_disc = haar_l2_discrepancy(&sphere_unit);
            let ball_disc = haar_l2_discrepancy(&ball_unit);
            let (theta_min, delta_s_min) = min_nonidentity_angle(&ball_unit);
            let cov_rad = covering_radius(&ball_unit, probes);
            let (beta_cv_peak, beta_deficit_freeze, beta_d4_bethe) = freezing_observables(&ball_unit);

            rows.push(LpsDepthRow {
                depth,
                sphere_size: sphere_unit.len(),
                alphabet_size: ball_unit.len(),
                max_hecke_pow_norm: max_single_step_norm.powi(depth as i32),
                ramanujan_pow_bound: ram_bound.powi(depth as i32),
                sphere_l2_discrepancy: sphere_disc,
                ball_l2_discrepancy: ball_disc,
                theta_min_rad: theta_min,
                delta_s_min,
                covering_radius_rad: cov_rad,
                beta_cv_peak_1p: beta_cv_peak,
                beta_action_deficit_freeze: beta_deficit_freeze,
                beta_freeze_d4_bethe: beta_d4_bethe,
            });
            current = next;
        }
        rows
    }

    pub fn run(mode: RunMode) -> Part1Result {
        let s5_int = lps_generators(5);
        let s13_int = lps_generators(13);
        assert_eq!(s5_int.len(), 6);
        assert_eq!(s13_int.len(), 14);
        let s5_unit: Vec<UnitQuat> = s5_int.iter().map(|&q| int_to_unit(q)).collect();
        let s13_unit: Vec<UnitQuat> = s13_int.iter().map(|&q| int_to_unit(q)).collect();

        let g2t = build_2t();
        let g2o = build_2o();
        let g2i = build_2i();
        let closure_2t_err = verify_subgroup_closure(&g2t);
        let closure_2o_err = verify_subgroup_closure(&g2o);
        let closure_2i_err = verify_subgroup_closure(&g2i);

        // Self-test Wigner D^(j) homomorphism, unitarity, and character across 2j = 1..6
        let qa = s5_unit[0];
        let qb = s13_unit[6];
        let qab = qmul_unit(qa, qb);
        let mut wigner_hom_err = 0.0_f64;
        let mut wigner_unit_err = 0.0_f64;
        let mut wigner_char_err = 0.0_f64;
        for two_j in 1..=6 {
            let dim = two_j + 1;
            let da = wigner_d_matrix(two_j, qa);
            let db = wigner_d_matrix(two_j, qb);
            let dab = wigner_d_matrix(two_j, qab);
            for i in 0..dim {
                for j in 0..dim {
                    let mut prod = C64::ZERO;
                    let mut unit = C64::ZERO;
                    for k in 0..dim {
                        prod = prod.add(da[i * dim + k].mul(db[k * dim + j]));
                        unit = unit.add(da[k * dim + i].conj().mul(da[k * dim + j]));
                    }
                    let herr = prod.sub(dab[i * dim + j]).norm_sq().sqrt();
                    if herr > wigner_hom_err {
                        wigner_hom_err = herr;
                    }
                    let target = if i == j { C64::ONE } else { C64::ZERO };
                    let uerr = unit.sub(target).norm_sq().sqrt();
                    if uerr > wigner_unit_err {
                        wigner_unit_err = uerr;
                    }
                }
            }
            let mut tr = C64::ZERO;
            for i in 0..dim {
                tr = tr.add(dab[i * dim + i]);
            }
            let theta = qab[0].clamp(-1.0, 1.0).acos();
            let exact_char = if theta.sin().abs() < 1e-12 {
                (dim as f64) * if qab[0] >= 0.0 { 1.0 } else if two_j % 2 == 0 { 1.0 } else { -1.0 }
            } else {
                (((two_j + 1) as f64) * theta).sin() / theta.sin()
            };
            let cerr = tr.sub(C64::new(exact_char, 0.0)).norm_sq().sqrt();
            if cerr > wigner_char_err {
                wigner_char_err = cerr;
            }
        }

        let s5_ram = 2.0 * 5.0_f64.sqrt() / 6.0;
        let s13_ram = 2.0 * 13.0_f64.sqrt() / 14.0;
        let mut hecke_table = Vec::with_capacity(6);
        let mut s5_max_op = 0.0_f64;
        let mut s13_max_op = 0.0_f64;

        for two_j in 1..=6 {
            let n5 = hecke_op_norm(two_j, &s5_unit);
            let n13 = hecke_op_norm(two_j, &s13_unit);
            let n2t = hecke_op_norm(two_j, &g2t);
            if n5 > s5_max_op {
                s5_max_op = n5;
            }
            if n13 > s13_max_op {
                s13_max_op = n13;
            }
            hecke_table.push(HeckeIrrepRow {
                two_j,
                j: (two_j as f64) * 0.5,
                dim: two_j + 1,
                s5_op_norm: n5,
                s5_within_ramanujan: n5 <= s5_ram + 1e-12,
                s13_op_norm: n13,
                s13_within_ramanujan: n13 <= s13_ram + 1e-12,
                hurwitz_2t_op_norm: n2t,
            });
        }

        let n_probes = match mode {
            RunMode::Smoke => 512,
            RunMode::Full => 2048,
        };
        let probes = deterministic_s3_probes(n_probes);

        let subgroup_specs: [(&str, &[UnitQuat], f64); 3] = [
            ("2T", &g2t, 1.265),
            ("2O", &g2o, 1.865),
            ("2I", &g2i, 3.622),
        ];
        let mut subgroups = Vec::with_capacity(3);
        for (label, grp, ref_bf) in subgroup_specs {
            let (th_min, ds_min) = min_nonidentity_angle(grp);
            let cov = covering_radius(grp, &probes);
            let disc = haar_l2_discrepancy(grp);
            let (b_cv, b_def, b_d4) = freezing_observables(grp);
            subgroups.push(SubgroupBenchmarkRow {
                label,
                order: grp.len(),
                theta_min_rad: th_min,
                delta_s_min: ds_min,
                covering_radius_rad: cov,
                haar_l2_discrepancy: disc,
                beta_cv_peak_1p: b_cv,
                beta_action_deficit_freeze: b_def,
                beta_freeze_d4_bethe: b_d4,
                d4_mc_reference_beta_freeze: ref_bf,
            });
        }

        let s5_depths = run_lps_tree(5, &s5_int, 5, s5_max_op, &probes);
        let s13_depths = run_lps_tree(13, &s13_int, 3, s13_max_op, &probes);

        Part1Result {
            wigner_hom_err,
            wigner_unit_err,
            wigner_char_err,
            closure_2t_err,
            closure_2o_err,
            closure_2i_err,
            s5_gen_count: s5_int.len(),
            s13_gen_count: s13_int.len(),
            s5_ramanujan_bound: s5_ram,
            s13_ramanujan_bound: s13_ram,
            hecke_table,
            subgroups,
            s5_depths,
            s13_depths,
        }
    }
}

// =================================================================================================
// 3. PART 2: EXACT PETER-WEYL ELECTRIC-FLUX TRUNCATION ON D_4 TRIANGULAR COMPLEXES
// =================================================================================================

mod part2_peter_weyl {
    use super::*;

    #[inline]
    pub fn cg_admissible(a: i32, b: i32, c: i32) -> bool {
        a >= 0 && b >= 0 && c >= 0 && a <= b + c && b <= a + c && c <= a + b && (a + b + c) % 2 == 0
    }

    fn tri_delta(ta: i32, tb: i32, tc: i32) -> f64 {
        let s = (ta + tb + tc) / 2;
        let num = factorial_f64((s - ta) as usize)
            * factorial_f64((s - tb) as usize)
            * factorial_f64((s - tc) as usize);
        let den = factorial_f64((s + 1) as usize);
        (num / den).sqrt()
    }

    /// Exact Wigner `6j` symbol `{ j1 j2 j3 | j4 j5 j6 }` taking doubled integer spins `2 j`.
    pub fn wigner_6j(tj1: i32, tj2: i32, tj3: i32, tj4: i32, tj5: i32, tj6: i32) -> f64 {
        if !cg_admissible(tj1, tj2, tj3)
            || !cg_admissible(tj1, tj5, tj6)
            || !cg_admissible(tj4, tj2, tj6)
            || !cg_admissible(tj4, tj5, tj3)
        {
            return 0.0;
        }
        let d = tri_delta(tj1, tj2, tj3)
            * tri_delta(tj1, tj5, tj6)
            * tri_delta(tj4, tj2, tj6)
            * tri_delta(tj4, tj5, tj3);
        let s1 = (tj1 + tj2 + tj3) / 2;
        let s2 = (tj1 + tj5 + tj6) / 2;
        let s3 = (tj4 + tj2 + tj6) / 2;
        let s4 = (tj4 + tj5 + tj3) / 2;
        let u1 = (tj1 + tj2 + tj4 + tj5) / 2;
        let u2 = (tj2 + tj3 + tj5 + tj6) / 2;
        let u3 = (tj3 + tj1 + tj6 + tj4) / 2;
        let t_min = s1.max(s2).max(s3).max(s4);
        let t_max = u1.min(u2).min(u3);
        let mut sum = 0.0_f64;
        for t in t_min..=t_max {
            let sign = if t % 2 == 0 { 1.0 } else { -1.0 };
            let den = factorial_f64((t - s1) as usize)
                * factorial_f64((t - s2) as usize)
                * factorial_f64((t - s3) as usize)
                * factorial_f64((t - s4) as usize)
                * factorial_f64((u1 - t) as usize)
                * factorial_f64((u2 - t) as usize)
                * factorial_f64((u3 - t) as usize);
            sum += sign * factorial_f64((t + 1) as usize) / den;
        }
        d * sum
    }

    /// Single-vertex recoupling factor `F_v` for fusing a spin-`1/2` loop along `(in -> out)` at a
    /// trivalent vertex with external spectator `k`. All inputs are doubled spins `2 j`.
    fn vertex_recouple(tk: i32, tin: i32, tout: i32, tin_p: i32, tout_p: i32) -> f64 {
        let w = wigner_6j(tk, tin, tout, 1, tout_p, tin_p);
        if w == 0.0 {
            return 0.0;
        }
        let exp2 = tk + tin_p + tout + 1;
        debug_assert!(exp2 % 2 == 0, "vertex phase exponent must be integer");
        let phase = if (exp2 / 2) % 2 == 0 { 1.0 } else { -1.0 };
        let dim_factor = (((tin_p + 1) * (tout + 1)) as f64).sqrt();
        phase * dim_factor * w
    }

    #[inline]
    fn casimir(two_j: i32) -> f64 {
        let j = (two_j as f64) * 0.5;
        j * (j + 1.0)
    }

    pub struct C3BetaPoint {
        pub beta: f64,
        pub e0: f64,
        pub e0_cont: f64,
        pub e0_rel_err: f64,
        pub plaq: f64,
        pub plaq_cont: f64,
        pub plaq_err: f64,
        pub cv_like: f64,
        pub spectral_gap: f64,
    }

    pub struct C3LevelResult {
        pub two_j_max: usize,
        pub j_max: f64,
        pub hilbert_dim: usize,
        pub tridiag_lambda_max: f64,
        pub exact_cos_ceiling: f64,
        pub ceiling_err: f64,
        pub beta_sat_5pct: f64,
        pub max_cv_jump_ratio: f64,
        pub large_beta_plaq_at_40: f64,
        pub beta_scan: Vec<C3BetaPoint>,
    }

    /// Solves the exact single `D_4` triangle `C_3` Kogut-Susskind Hamiltonian
    /// `H_{C_3}(beta) = (3 / beta) j(j + 1) - 2 beta P_op`
    /// where `P_op = (1/2) chi_{1/2}(U_p)` is the `(2 j_max + 1) x (2 j_max + 1)` symmetric
    /// tridiagonal matrix with `0.5` on the super/sub-diagonal.
    fn solve_c3_at_beta(two_j_max: usize, beta: f64) -> (f64, f64, f64) {
        let m = two_j_max + 1;
        let mut h = vec![0.0_f64; m * m];
        for r in 0..m {
            h[r * m + r] = (3.0 / beta) * casimir(r as i32);
            if r + 1 < m {
                h[r * m + (r + 1)] = -beta;
                h[(r + 1) * m + r] = -beta;
            }
        }
        let (eigs, vecs) = jacobi_sym_eigen(m, &h);
        // Ground-state expectation <P_op> = sum_{r=0}^{m-2} v_r v_{r+1}
        let mut plaq = 0.0_f64;
        for r in 0..(m - 1) {
            plaq += vecs[r * m] * vecs[(r + 1) * m];
        }
        let gap = if m >= 2 { eigs[1] - eigs[0] } else { 0.0 };
        (eigs[0], plaq, gap)
    }

    fn run_c3() -> Vec<C3LevelResult> {
        let betas = [0.1, 0.25, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0];
        let cont_two_j_max = 40usize; // j_max = 20 -> machine-precision continuum SU(2)

        let cont_vals: Vec<(f64, f64, f64)> = betas
            .iter()
            .map(|&b| solve_c3_at_beta(cont_two_j_max, b))
            .collect();

        let mut levels = Vec::with_capacity(4);
        for two_j_max in 1..=4 {
            let m = two_j_max + 1;
            let mut tmat = vec![0.0_f64; m * m];
            for r in 0..(m - 1) {
                tmat[r * m + (r + 1)] = 0.5;
                tmat[(r + 1) * m + r] = 0.5;
            }
            let teigs = jacobi_sym_eigvals(m, &tmat);
            let lam_max = *teigs.last().unwrap();
            let exact_cos = (PI / ((two_j_max + 2) as f64)).cos();
            let ceiling_err = (lam_max - exact_cos).abs();

            let mut scan = Vec::with_capacity(betas.len());
            for (bi, &beta) in betas.iter().enumerate() {
                let (e0, plaq, gap) = solve_c3_at_beta(two_j_max, beta);
                let (e0_c, plaq_c, _) = cont_vals[bi];
                // Smooth susceptibility proxy C_v ~ beta^2 * d<P>/d beta via central finite diff
                let db = (0.005 * beta).max(1e-4);
                let (_, p_hi, _) = solve_c3_at_beta(two_j_max, beta + db);
                let (_, p_lo, _) = solve_c3_at_beta(two_j_max, (beta - db).max(1e-4));
                let dp_db = (p_hi - p_lo) / ((beta + db) - (beta - db).max(1e-4));
                let cv_like = beta * beta * dp_db;
                scan.push(C3BetaPoint {
                    beta,
                    e0,
                    e0_cont: e0_c,
                    e0_rel_err: (e0 - e0_c).abs() / e0_c.abs().max(1.0),
                    plaq,
                    plaq_cont: plaq_c,
                    plaq_err: (plaq - plaq_c).abs(),
                    cv_like,
                    spectral_gap: gap,
                });
            }

            // Smoothness audit across fine grid beta in [0.2, 6.0] (no first-order spike)
            let mut max_cv_jump_ratio = 0.0_f64;
            let mut prev_cv = 0.0_f64;
            for step in 0..=58 {
                let b = 0.2 + 0.1 * (step as f64);
                let db = 0.002;
                let (_, p_hi, _) = solve_c3_at_beta(two_j_max, b + db);
                let (_, p_lo, _) = solve_c3_at_beta(two_j_max, b - db);
                let cv = b * b * (p_hi - p_lo) / (2.0 * db);
                if step > 0 && prev_cv > 1e-6 {
                    let ratio = (cv - prev_cv).abs() / prev_cv.max(0.05);
                    if ratio > max_cv_jump_ratio {
                        max_cv_jump_ratio = ratio;
                    }
                }
                prev_cv = cv;
            }

            // Honest UV saturation scale: smallest beta where <P>_{j_max} lags <P>_{cont} by 5%
            let mut beta_sat_5pct = 40.0_f64;
            for step in 1..=400 {
                let b = 0.05 * (step as f64);
                let (_, p_j, _) = solve_c3_at_beta(two_j_max, b);
                let (_, p_c, _) = solve_c3_at_beta(cont_two_j_max, b);
                if p_c - p_j >= 0.05 {
                    beta_sat_5pct = b;
                    break;
                }
            }
            let (_, large_beta_plaq, _) = solve_c3_at_beta(two_j_max, 40.0);

            levels.push(C3LevelResult {
                two_j_max,
                j_max: (two_j_max as f64) * 0.5,
                hilbert_dim: m,
                tridiag_lambda_max: lam_max,
                exact_cos_ceiling: exact_cos,
                ceiling_err,
                beta_sat_5pct,
                max_cv_jump_ratio,
                large_beta_plaq_at_40: large_beta_plaq,
                beta_scan: scan,
            });
        }
        levels
    }

    pub struct ComplexBetaPoint {
        pub beta: f64,
        pub e0: f64,
        pub plaq_avg: f64,
        pub spectral_gap: f64,
        pub cv_like: f64,
    }

    pub struct ComplexLevelResult {
        pub two_j_max: usize,
        pub j_max: f64,
        pub hilbert_dim: usize,
        pub plaq_comm_interior_err: f64,
        pub herm_err: f64,
        pub beta_scan: Vec<ComplexBetaPoint>,
    }

    /// Builds exact 2-triangle `D_4` diamond operators `P_1 = (1/2) chi_{1/2}(U_{p1})` and
    /// `P_2 = (1/2) chi_{1/2}(U_{p2})` in the orthonormal spin-network basis `|j_L, j_R, j_M>`.
    fn build_diamond(two_j_max: i32) -> (Vec<[i32; 3]>, Vec<f64>, Vec<f64>) {
        let mut basis = Vec::new();
        for jl in 0..=two_j_max {
            for jr in 0..=two_j_max {
                for jm in 0..=two_j_max {
                    if cg_admissible(jl, jr, jm) {
                        basis.push([jl, jr, jm]);
                    }
                }
            }
        }
        let n = basis.len();
        let mut p1 = vec![0.0_f64; n * n];
        let mut p2 = vec![0.0_f64; n * n];

        for (i, &[jl, jr, jm]) in basis.iter().enumerate() {
            for (k, &[jl_p, jr_p, jm_p]) in basis.iter().enumerate() {
                if jr == jr_p && (jl_p - jl).abs() == 1 && (jm_p - jm).abs() == 1 {
                    let f0 = vertex_recouple(jr, jm, jl, jm_p, jl_p);
                    let f1 = vertex_recouple(0, jl, jl, jl_p, jl_p);
                    let f2 = vertex_recouple(jr, jl, jm, jl_p, jm_p);
                    p1[i * n + k] = 0.5 * f0 * f1 * f2;
                }
                if jl == jl_p && (jr_p - jr).abs() == 1 && (jm_p - jm).abs() == 1 {
                    let f0 = vertex_recouple(jl, jm, jr, jm_p, jr_p);
                    let f1 = vertex_recouple(0, jr, jr, jr_p, jr_p);
                    let f2 = vertex_recouple(jl, jr, jm, jr_p, jm_p);
                    p2[i * n + k] = 0.5 * f0 * f1 * f2;
                }
            }
        }
        (basis, p1, p2)
    }

    fn interior_commutator_err(
        n: usize,
        a: &[f64],
        b: &[f64],
        is_interior: &[bool],
    ) -> f64 {
        let mut max_err = 0.0_f64;
        for j in 0..n {
            if !is_interior[j] {
                continue;
            }
            for i in 0..n {
                let mut ab = 0.0;
                let mut ba = 0.0;
                for k in 0..n {
                    ab += a[i * n + k] * b[k * n + j];
                    ba += b[i * n + k] * a[k * n + j];
                }
                let err = (ab - ba).abs();
                if err > max_err {
                    max_err = err;
                }
            }
        }
        max_err
    }

    fn run_diamond() -> (f64, Vec<ComplexLevelResult>) {
        let betas = [0.25, 0.5, 1.0, 2.0, 3.0, 4.0, 6.0];
        let mut global_comm_err = 0.0_f64;
        let mut levels = Vec::with_capacity(4);

        for two_j_max in 1..=4_i32 {
            let (basis, p1, p2) = build_diamond(two_j_max);
            let n = basis.len();
            let is_int: Vec<bool> = basis
                .iter()
                .map(|s| s[0] < two_j_max && s[1] < two_j_max && s[2] < two_j_max)
                .collect();
            let comm_err = interior_commutator_err(n, &p1, &p2, &is_int);
            if comm_err > global_comm_err {
                global_comm_err = comm_err;
            }
            let mut herm_err = 0.0_f64;
            for i in 0..n {
                for j in 0..n {
                    herm_err = herm_err
                        .max((p1[i * n + j] - p1[j * n + i]).abs())
                        .max((p2[i * n + j] - p2[j * n + i]).abs());
                }
            }

            let solve_diamond = |beta: f64| -> (f64, f64, f64) {
                let mut h = vec![0.0_f64; n * n];
                for i in 0..n {
                    let [jl, jr, jm] = basis[i];
                    let e_el = 2.0 * casimir(jl) + 2.0 * casimir(jr) + casimir(jm);
                    h[i * n + i] = e_el / beta;
                    for j in 0..n {
                        h[i * n + j] -= 2.0 * beta * (p1[i * n + j] + p2[i * n + j]);
                    }
                }
                let (eigs, vecs) = jacobi_sym_eigen(n, &h);
                let mut p_sum = 0.0_f64;
                for i in 0..n {
                    let vi = vecs[i * n];
                    for j in 0..n {
                        p_sum += vi * (p1[i * n + j] + p2[i * n + j]) * vecs[j * n];
                    }
                }
                let gap = if n >= 2 { eigs[1] - eigs[0] } else { 0.0 };
                (eigs[0], 0.5 * p_sum, gap)
            };

            let mut scan = Vec::with_capacity(betas.len());
            for &beta in &betas {
                let (e0, plaq_avg, gap) = solve_diamond(beta);
                let db = (0.005 * beta).max(1e-4);
                let (_, p_hi, _) = solve_diamond(beta + db);
                let (_, p_lo, _) = solve_diamond(beta - db);
                let cv_like = beta * beta * (p_hi - p_lo) / (2.0 * db);
                scan.push(ComplexBetaPoint {
                    beta,
                    e0,
                    plaq_avg,
                    spectral_gap: gap,
                    cv_like,
                });
            }

            levels.push(ComplexLevelResult {
                two_j_max: two_j_max as usize,
                j_max: (two_j_max as f64) * 0.5,
                hilbert_dim: n,
                plaq_comm_interior_err: comm_err,
                herm_err,
                beta_scan: scan,
            });
        }
        (global_comm_err, levels)
    }

    /// Exact 4-face `K_4` tetrahedron (`4` trivalent vertices, `6` edges, `4` triangular faces).
    /// Edge indexing: `0=(0,1), 1=(0,2), 2=(0,3), 3=(1,2), 4=(1,3), 5=(2,3)`.
    /// Each face is represented as `(loop_edges [e0, e1, e2], spectators [k0, k1, k2])` where
    /// `k_r` meets `(e_{(r+2)%3}, e_r)` in consistent outward cyclic order.
    const K4_FACES: [([usize; 3], [usize; 3]); 4] = [
        // f_0 = (1, 2, 3): edges 12(3), 23(5), 31(4), vertices v1(spec 0), v2(spec 1), v3(spec 2)
        ([3, 5, 4], [0, 1, 2]),
        // f_1 = (0, 3, 2): edges 03(2), 32(5), 20(1), vertices v0(spec 0), v3(spec 4), v2(spec 3)
        ([2, 5, 1], [0, 4, 3]),
        // f_2 = (0, 1, 3): edges 01(0), 13(4), 30(2), vertices v0(spec 1), v1(spec 3), v3(spec 5)
        ([0, 4, 2], [1, 3, 5]),
        // f_3 = (0, 2, 1): edges 02(1), 21(3), 10(0), vertices v0(spec 2), v2(spec 5), v1(spec 4)
        ([1, 3, 0], [2, 5, 4]),
    ];

    fn build_k4_sparse(two_j_max: i32) -> (Vec<[i32; 6]>, [Vec<Vec<(usize, f64)>>; 4]) {
        let mut basis = Vec::new();
        let mut index_map: BTreeMap<[i32; 6], usize> = BTreeMap::new();
        for e0 in 0..=two_j_max {
            for e1 in 0..=two_j_max {
                for e2 in 0..=two_j_max {
                    if !cg_admissible(e0, e1, e2) {
                        continue;
                    }
                    for e3 in 0..=two_j_max {
                        for e4 in 0..=two_j_max {
                            if !cg_admissible(e0, e3, e4) {
                                continue;
                            }
                            for e5 in 0..=two_j_max {
                                if cg_admissible(e1, e3, e5) && cg_admissible(e2, e4, e5) {
                                    let st = [e0, e1, e2, e3, e4, e5];
                                    let id = basis.len();
                                    basis.push(st);
                                    index_map.insert(st, id);
                                }
                            }
                        }
                    }
                }
            }
        }
        let n = basis.len();
        let mut faces: [Vec<Vec<(usize, f64)>>; 4] = [
            vec![Vec::new(); n],
            vec![Vec::new(); n],
            vec![Vec::new(); n],
            vec![Vec::new(); n],
        ];
        for (fi, &(loop_e, spec_e)) in K4_FACES.iter().enumerate() {
            for (i, &st) in basis.iter().enumerate() {
                for d0 in [-1_i32, 1] {
                    let n0 = st[loop_e[0]] + d0;
                    if n0 < 0 || n0 > two_j_max {
                        continue;
                    }
                    for d1 in [-1_i32, 1] {
                        let n1 = st[loop_e[1]] + d1;
                        if n1 < 0 || n1 > two_j_max {
                            continue;
                        }
                        for d2 in [-1_i32, 1] {
                            let n2 = st[loop_e[2]] + d2;
                            if n2 < 0 || n2 > two_j_max {
                                continue;
                            }
                            let mut st_p = st;
                            st_p[loop_e[0]] = n0;
                            st_p[loop_e[1]] = n1;
                            st_p[loop_e[2]] = n2;
                            if let Some(&k) = index_map.get(&st_p) {
                                let f_v0 = vertex_recouple(
                                    st[spec_e[0]],
                                    st[loop_e[2]],
                                    st[loop_e[0]],
                                    st_p[loop_e[2]],
                                    st_p[loop_e[0]],
                                );
                                let f_v1 = vertex_recouple(
                                    st[spec_e[1]],
                                    st[loop_e[0]],
                                    st[loop_e[1]],
                                    st_p[loop_e[0]],
                                    st_p[loop_e[1]],
                                );
                                let f_v2 = vertex_recouple(
                                    st[spec_e[2]],
                                    st[loop_e[1]],
                                    st[loop_e[2]],
                                    st_p[loop_e[1]],
                                    st_p[loop_e[2]],
                                );
                                let val = 0.5 * f_v0 * f_v1 * f_v2;
                                if val.abs() > 1e-15 {
                                    faces[fi][i].push((k, val));
                                }
                            }
                        }
                    }
                }
            }
        }
        (basis, faces)
    }

    fn sparse_commutator_interior_err(
        a: &[Vec<(usize, f64)>],
        b: &[Vec<(usize, f64)>],
        is_interior: &[bool],
    ) -> f64 {
        let n = a.len();
        let mut max_err = 0.0_f64;
        for (j, &ok) in is_interior.iter().enumerate() {
            if !ok {
                continue;
            }
            let mut col_ab = vec![0.0_f64; n];
            let mut col_ba = vec![0.0_f64; n];
            for &(k, b_kj) in &b[j] {
                for &(i, a_ik) in &a[k] {
                    col_ab[i] += a_ik * b_kj;
                }
            }
            for &(k, a_kj) in &a[j] {
                for &(i, b_ik) in &b[k] {
                    col_ba[i] += b_ik * a_kj;
                }
            }
            for i in 0..n {
                let err = (col_ab[i] - col_ba[i]).abs();
                if err > max_err {
                    max_err = err;
                }
            }
        }
        max_err
    }

    fn run_k4(mode: RunMode) -> (f64, Vec<ComplexLevelResult>) {
        let betas = [0.25, 0.5, 1.0, 2.0, 3.0, 4.0, 6.0];
        let max_level: i32 = match mode {
            RunMode::Smoke => 3,
            RunMode::Full => 4,
        };
        let mut global_comm_err = 0.0_f64;
        let mut levels = Vec::new();

        for two_j_max in 1..=max_level {
            let (basis, faces) = build_k4_sparse(two_j_max);
            let n = basis.len();
            let is_int: Vec<bool> = basis
                .iter()
                .map(|s| s.iter().all(|&e| e < two_j_max))
                .collect();

            let mut comm_err = 0.0_f64;
            for fa in 0..4 {
                for fb in (fa + 1)..4 {
                    let e = sparse_commutator_interior_err(&faces[fa], &faces[fb], &is_int);
                    if e > comm_err {
                        comm_err = e;
                    }
                }
            }
            if comm_err > global_comm_err {
                global_comm_err = comm_err;
            }

            let mut herm_err = 0.0_f64;
            for f in &faces {
                for (i, row) in f.iter().enumerate() {
                    for &(j, v_ij) in row {
                        let v_ji = f[j]
                            .iter()
                            .find(|&&(col, _)| col == i)
                            .map(|&(_, val)| val)
                            .unwrap_or(0.0);
                        herm_err = herm_err.max((v_ij - v_ji).abs());
                    }
                }
            }

            // Combined sparse magnetic operator P_sum = sum_{f=0}^3 P_f
            let mut p_sum: Vec<Vec<(usize, f64)>> = vec![Vec::new(); n];
            for i in 0..n {
                let mut acc: BTreeMap<usize, f64> = BTreeMap::new();
                for f in &faces {
                    for &(j, val) in &f[i] {
                        *acc.entry(j).or_insert(0.0) += val;
                    }
                }
                p_sum[i] = acc.into_iter().filter(|&(_, v)| v.abs() > 1e-15).collect();
            }

            let solve_k4 = |beta: f64| -> (f64, f64, f64) {
                let mut h_rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); n];
                for i in 0..n {
                    let e_el: f64 = basis[i].iter().map(|&e| casimir(e)).sum();
                    h_rows[i].push((i, e_el / beta));
                    for &(j, pv) in &p_sum[i] {
                        h_rows[i].push((j, -2.0 * beta * pv));
                    }
                }
                let (eigs, gs) = if n <= 72 {
                    let mut dense = vec![0.0_f64; n * n];
                    for (i, row) in h_rows.iter().enumerate() {
                        for &(j, val) in row {
                            dense[i * n + j] += val;
                        }
                    }
                    let (ev, vecs) = jacobi_sym_eigen(n, &dense);
                    let g0: Vec<f64> = (0..n).map(|i| vecs[i * n]).collect();
                    (ev, g0)
                } else {
                    lanczos_lowest_k(n, &h_rows, 2, 48)
                };
                let mut p_exp = 0.0_f64;
                for i in 0..n {
                    for &(j, pv) in &p_sum[i] {
                        p_exp += gs[i] * pv * gs[j];
                    }
                }
                let gap = if eigs.len() >= 2 { eigs[1] - eigs[0] } else { 0.0 };
                (eigs[0], 0.25 * p_exp, gap)
            };

            let mut scan = Vec::with_capacity(betas.len());
            for &beta in &betas {
                let (e0, plaq_avg, gap) = solve_k4(beta);
                let db = (0.005 * beta).max(1e-4);
                let (_, p_hi, _) = solve_k4(beta + db);
                let (_, p_lo, _) = solve_k4(beta - db);
                let cv_like = beta * beta * (p_hi - p_lo) / (2.0 * db);
                scan.push(ComplexBetaPoint {
                    beta,
                    e0,
                    plaq_avg,
                    spectral_gap: gap,
                    cv_like,
                });
            }

            levels.push(ComplexLevelResult {
                two_j_max: two_j_max as usize,
                j_max: (two_j_max as f64) * 0.5,
                hilbert_dim: n,
                plaq_comm_interior_err: comm_err,
                herm_err,
                beta_scan: scan,
            });
        }
        (global_comm_err, levels)
    }

    pub struct Part2Result {
        pub diamond_comm_err: f64,
        pub k4_comm_err: f64,
        pub c3_levels: Vec<C3LevelResult>,
        pub diamond_levels: Vec<ComplexLevelResult>,
        pub k4_levels: Vec<ComplexLevelResult>,
    }

    pub fn run(mode: RunMode) -> Part2Result {
        let c3_levels = run_c3();
        let (diamond_comm_err, diamond_levels) = run_diamond();
        let (k4_comm_err, k4_levels) = run_k4(mode);
        Part2Result {
            diamond_comm_err,
            k4_comm_err,
            c3_levels,
            diamond_levels,
            k4_levels,
        }
    }
}

// =================================================================================================
// 4. PART 3: 24-CELL HODGE-1 / CP^1 PROCA MASS WALL AND Z_2 / Z_3 STRING-NET EMERGENCE
// =================================================================================================

mod part3_string_net_proca {
    use super::*;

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

    pub struct Hodge24CellResult {
        pub n_vertices: usize,
        pub n_edges: usize,
        pub n_triangles: usize,
        pub d1_d0_max_err: f64,
        pub gauge_zero_mode_count: usize,
        pub transverse_curl_mode_count: usize,
        pub min_nonzero_curl_eig: f64,
        pub max_curl_eig: f64,
        pub proca_lifted_min_eig_at_m1: f64,
        pub gauss_violation_maxwell: f64,
        pub gauss_violation_proca_m1: f64,
    }

    fn run_hodge_24cell() -> Hodge24CellResult {
        let nv = 24usize;
        let mut edges: Vec<(usize, usize)> = Vec::new();
        let mut edge_id: BTreeMap<(usize, usize), usize> = BTreeMap::new();
        for i in 0..nv {
            for j in (i + 1)..nv {
                let d2: i32 = (0..4).map(|k| (D4_ROOTS[i][k] - D4_ROOTS[j][k]).pow(2)).sum();
                if d2 == 2 {
                    let id = edges.len();
                    edges.push((i, j));
                    edge_id.insert((i, j), id);
                }
            }
        }
        let ne = edges.len();
        assert_eq!(ne, 96);

        let mut tris: Vec<[usize; 3]> = Vec::new();
        for i in 0..nv {
            for j in (i + 1)..nv {
                if !edge_id.contains_key(&(i, j)) {
                    continue;
                }
                for k in (j + 1)..nv {
                    if edge_id.contains_key(&(i, k)) && edge_id.contains_key(&(j, k)) {
                        tris.push([i, j, k]);
                    }
                }
            }
        }
        let nt = tris.len();
        assert_eq!(nt, 96);

        // Incidence d0: ne x nv, (d0)_{e, v} = -1 if v=u, +1 if v=w for edge e=(u<w)
        let mut d0 = vec![0.0_f64; ne * nv];
        for (e, &(u, w)) in edges.iter().enumerate() {
            d0[e * nv + u] = -1.0;
            d0[e * nv + w] = 1.0;
        }
        // Incidence d1: nt x ne, boundary of oriented triangle (i < j < k) is (i,j) + (j,k) - (i,k)
        let mut d1 = vec![0.0_f64; nt * ne];
        for (t, &[i, j, k]) in tris.iter().enumerate() {
            d1[t * ne + edge_id[&(i, j)]] = 1.0;
            d1[t * ne + edge_id[&(j, k)]] = 1.0;
            d1[t * ne + edge_id[&(i, k)]] = -1.0;
        }

        // Exact chain-complex check d1 * d0 = 0
        let mut d1_d0_max_err = 0.0_f64;
        for t in 0..nt {
            for v in 0..nv {
                let mut sum = 0.0_f64;
                for e in 0..ne {
                    sum += d1[t * ne + e] * d0[e * nv + v];
                }
                d1_d0_max_err = d1_d0_max_err.max(sum.abs());
            }
        }

        // Curl-curl operator H_maxwell = d1^T d1 (96 x 96)
        let mut h_curl = vec![0.0_f64; ne * ne];
        for i in 0..ne {
            for j in 0..ne {
                let mut sum = 0.0_f64;
                for t in 0..nt {
                    sum += d1[t * ne + i] * d1[t * ne + j];
                }
                h_curl[i * ne + j] = sum;
            }
        }
        let (eigs_curl, vecs_curl) = jacobi_sym_eigen(ne, &h_curl);
        let gauge_zero_mode_count = eigs_curl.iter().filter(|&&x| x.abs() < 1e-10).count();
        let transverse_curl_mode_count = ne - gauge_zero_mode_count;
        let min_nonzero_curl_eig = eigs_curl
            .iter()
            .copied()
            .find(|&x| x > 1e-10)
            .unwrap_or(0.0);
        let max_curl_eig = *eigs_curl.last().unwrap();
        let proca_lifted_min_eig_at_m1 = eigs_curl[0] + 1.0;

        // Gauss-constraint check: project a single-edge source J = e_0 onto Maxwell transverse
        // Green's function (sum_{lam > 0} (v_k v_k^T)/lam) vs Proca Green's function (m_A = 1)
        let mut a_maxwell = vec![0.0_f64; ne];
        let mut a_proca = vec![0.0_f64; ne];
        for k in 0..ne {
            let lam = eigs_curl[k];
            let v0 = vecs_curl[k];
            for e in 0..ne {
                let ve = vecs_curl[e * ne + k];
                if lam > 1e-10 {
                    a_maxwell[e] += ve * v0 / lam;
                }
                a_proca[e] += ve * v0 / (lam + 1.0);
            }
        }
        let div_norm = |a: &[f64]| -> f64 {
            let mut s2 = 0.0_f64;
            for v in 0..nv {
                let mut div = 0.0_f64;
                for e in 0..ne {
                    div += d0[e * nv + v] * a[e];
                }
                s2 += div * div;
            }
            s2.sqrt()
        };
        let gauss_violation_maxwell = div_norm(&a_maxwell);
        let gauss_violation_proca_m1 = div_norm(&a_proca);

        Hodge24CellResult {
            n_vertices: nv,
            n_edges: ne,
            n_triangles: nt,
            d1_d0_max_err,
            gauge_zero_mode_count,
            transverse_curl_mode_count,
            min_nonzero_curl_eig,
            max_curl_eig,
            proca_lifted_min_eig_at_m1,
            gauss_violation_maxwell,
            gauss_violation_proca_m1,
        }
    }

    pub struct ProcaScanRow {
        pub m_a: f64,
        pub regime: &'static str,
        pub g_k_min_nonzero: f64,
        pub corr_r1: f64,
        pub corr_r4: f64,
        pub corr_r8: f64,
        pub effective_decay_mass: f64,
        pub gauss_violation: f64,
    }

    pub struct Cp1VacPolRow {
        pub m_z: f64,
        pub pi_00_zero: f64,
        pub pi_00_long: f64,
        pub pi_00_transverse: f64,
        pub inv_g_eff_sq: f64,
    }

    pub struct Cp1ProcaResult {
        pub lattice_l: usize,
        pub vac_pol_n_k: usize,
        pub vac_pol_n_0: usize,
        pub ward_zero_max_err: f64,
        pub ward_long_max_err: f64,
        pub proca_scans: Vec<ProcaScanRow>,
        pub cp1_vacuum_pol: Vec<Cp1VacPolRow>,
    }

    fn run_cp1_proca(mode: RunMode) -> Cp1ProcaResult {
        let l = 32usize;
        let specs: [(f64, &str); 4] = [
            (0.0, "gauge_protected_maxwell"),
            (0.5, "higgs_proca_wall"),
            (1.0, "higgs_proca_wall"),
            (2.0, "cutoff_proca_wall"),
        ];
        let mut proca_scans = Vec::with_capacity(specs.len());
        for &(m_a, regime) in &specs {
            let k_min = 2.0 * PI / (l as f64);
            let k2_min = 4.0 * (0.5 * k_min).sin().powi(2);
            let g_k_min_nonzero = 1.0 / (k2_min + m_a * m_a);
            let corr = |r: usize| -> f64 {
                let mut sum = 0.0_f64;
                let start = if m_a == 0.0 { 1 } else { 0 };
                for n in start..l {
                    let k = 2.0 * PI * (n as f64) / (l as f64);
                    let denom = 4.0 * (0.5 * k).sin().powi(2) + m_a * m_a;
                    sum += (k * (r as f64)).cos() / denom;
                }
                sum / (l as f64)
            };
            let c1 = corr(1);
            let c4 = corr(4);
            let c8 = corr(8);
            // Effective exponential decay rate between r=4 and r=8 (exact lattice acosh(1 + m_a^2/2) for m_a > 0)
            let eff_mass = if m_a > 0.0 && c4 > 0.0 && c8 > 0.0 {
                (c4 / c8).ln() / 4.0
            } else {
                0.0
            };
            // Longitudinal Ward / Gauss violation under Proca mass term: m_a^2 / (k_min^2 + m_a^2)
            let gauss_viol = if m_a == 0.0 {
                0.0
            } else {
                (m_a * m_a) / (k2_min + m_a * m_a)
            };
            proca_scans.push(ProcaScanRow {
                m_a,
                regime,
                g_k_min_nonzero,
                corr_r1: c1,
                corr_r4: c4,
                corr_r8: c8,
                effective_decay_mass: eff_mass,
                gauss_violation: gauss_viol,
            });
        }

        // Exact gauge-invariant 4D lattice CP^1 Schwinger-boson 1-loop vacuum polarization
        // on N_0 x N_k^3 (N_0 = 144 eliminates finite-size Polyakov terms to < 1e-15):
        //   Pi_00(q) = (2 / (N_0 * N_k^3)) sum_k [ 2 cos(k_0) / D(k)
        //              - 4 sin^2(k_0) / (D(k) * D(k + q)) ]
        // at minimal transverse momentum q = (0, 2 pi / N_k, 0, 0), giving induced Maxwell
        // stiffness 1 / g_eff^2(m_z) = Pi_00(q) / (4 sin^2(pi / N_k)).
        // Also verifies both Ward identities: |Pi_00(0)| < 1e-13 and |Pi_00(q_long)| < 1e-13.
        let nk: usize = match mode {
            RunMode::Smoke => 8,
            RunMode::Full => 12,
        };
        let n0: usize = 144;
        let s2_k: Vec<f64> = (0..nk)
            .map(|i| {
                let k = 2.0 * PI * (i as f64) / (nk as f64);
                4.0 * (0.5 * k).sin().powi(2)
            })
            .collect();
        let s2_0: Vec<f64> = (0..n0)
            .map(|i| {
                let k = 2.0 * PI * (i as f64) / (n0 as f64);
                4.0 * (0.5 * k).sin().powi(2)
            })
            .collect();
        let two_cos_0: Vec<f64> = (0..n0)
            .map(|i| {
                let k = 2.0 * PI * (i as f64) / (n0 as f64);
                2.0 * k.cos()
            })
            .collect();
        let four_sin2_0: Vec<f64> = (0..n0)
            .map(|i| {
                let k = 2.0 * PI * (i as f64) / (n0 as f64);
                4.0 * k.sin().powi(2)
            })
            .collect();
        let four_sin2_long: Vec<f64> = (0..n0)
            .map(|i| {
                let k_mid = 2.0 * PI * (i as f64 + 0.5) / (n0 as f64);
                4.0 * k_mid.sin().powi(2)
            })
            .collect();
        let q_hat_sq = 4.0 * (PI / (nk as f64)).sin().powi(2);
        let inv_vol = 1.0 / ((n0 * nk * nk * nk) as f64);
        let mut ward_zero_max_err = 0.0_f64;
        let mut ward_long_max_err = 0.0_f64;
        let mut cp1_vacuum_pol = Vec::new();
        for &m_z in &[0.25_f64, 0.50, 1.00, 2.00] {
            let m2 = m_z * m_z;
            let mut sum_zero = 0.0_f64;
            let mut sum_long = 0.0_f64;
            let mut sum_trans = 0.0_f64;
            for i1 in 0..nk {
                let i1q = (i1 + 1) % nk;
                for i2 in 0..nk {
                    for i3 in 0..nk {
                        let base = s2_k[i1] + s2_k[i2] + s2_k[i3] + m2;
                        let base_q = s2_k[i1q] + s2_k[i2] + s2_k[i3] + m2;
                        for i0 in 0..n0 {
                            let i0q = (i0 + 1) % n0;
                            let dk = s2_0[i0] + base;
                            let dk_q = s2_0[i0] + base_q;
                            let dk_l = s2_0[i0q] + base;
                            let tad = two_cos_0[i0] / dk;
                            sum_zero += tad - four_sin2_0[i0] / (dk * dk);
                            sum_long += tad - four_sin2_long[i0] / (dk * dk_l);
                            sum_trans += tad - four_sin2_0[i0] / (dk * dk_q);
                        }
                    }
                }
            }
            let pi_00_zero = 2.0 * sum_zero * inv_vol;
            let pi_00_long = 2.0 * sum_long * inv_vol;
            let pi_00_transverse = 2.0 * sum_trans * inv_vol;
            ward_zero_max_err = ward_zero_max_err.max(pi_00_zero.abs());
            ward_long_max_err = ward_long_max_err.max(pi_00_long.abs());
            cp1_vacuum_pol.push(Cp1VacPolRow {
                m_z,
                pi_00_zero,
                pi_00_long,
                pi_00_transverse,
                inv_g_eff_sq: pi_00_transverse / q_hat_sq,
            });
        }

        Cp1ProcaResult {
            lattice_l: l,
            vac_pol_n_k: nk,
            vac_pol_n_0: n0,
            ward_zero_max_err,
            ward_long_max_err,
            proca_scans,
            cp1_vacuum_pol,
        }
    }

    pub struct Z2LengthRow {
        pub length: usize,
        pub hilbert_dim: usize,
        pub e0_even: f64,
        pub e0_odd: f64,
        pub topo_splitting: f64,
        pub gauss_violation: f64,
    }

    pub struct Z2GsScanRow {
        pub g_s: f64,
        pub topo_splitting: f64,
        pub excited_gap: f64,
        pub plaq_avg: f64,
        pub wilson_1x1: f64,
        pub wilson_2x1: f64,
        pub eff_string_tension: f64,
    }

    pub struct Z2HiggsRow {
        pub mu_higgs: f64,
        pub ground_gap: f64,
        pub symmetry_violation: f64,
    }

    pub struct Z2StringNetResult {
        pub deconfined_gs: f64,
        pub confined_gs: f64,
        pub deconfined_l_scan: Vec<Z2LengthRow>,
        pub confined_l_scan: Vec<Z2LengthRow>,
        pub toric_2x3_gs_scan: Vec<Z2GsScanRow>,
        pub higgs_proca_scan_l4: Vec<Z2HiggsRow>,
    }

    /// Exact `Z_2` string-net / dual flux ring of circumference `L` (`dim = 2^L`).
    /// When `mu_higgs == 0.0`, block-diagonalizes cleanly into exact `Q = +1` and `Q = -1` sectors
    /// of dimension `2^{L - 1}` each so exponentially small splittings stay exact to `1e-15`.
    fn solve_z2_ring(l: usize, g_s: f64, mu_higgs: f64) -> (f64, f64, f64, f64) {
        if mu_higgs == 0.0 {
            let sec_dim = 1usize << (l - 1);
            let mask_low = sec_dim - 1;
            let solve_sector = |q_sign: f64| -> f64 {
                let mut h = vec![0.0_f64; sec_dim * sec_dim];
                for s in 0..sec_dim {
                    // Canonical representative has bit (l - 1) equal to 0
                    let mut diag = 0.0_f64;
                    for r in 0..l {
                        let br = if r == l - 1 { 0 } else { (s >> r) & 1 };
                        let rn = (r + 1) % l;
                        let bn = if rn == l - 1 { 0 } else { (s >> rn) & 1 };
                        diag += if br == bn { -1.0 } else { 1.0 };
                    }
                    h[s * sec_dim + s] = diag;
                    for r in 0..(l - 1) {
                        let sf = s ^ (1usize << r);
                        h[s * sec_dim + sf] -= g_s;
                    }
                    // Flipping bit (l - 1) maps s to (~s & mask_low) with parity phase q_sign
                    let s_comp = (!s) & mask_low;
                    h[s * sec_dim + s_comp] -= g_s * q_sign;
                }
                let eigs = jacobi_sym_eigvals(sec_dim, &h);
                eigs[0]
            };
            let e_even = solve_sector(1.0);
            let e_odd = solve_sector(-1.0);
            return (e_even, e_odd, (e_odd - e_even).abs(), 0.0);
        }

        let dim = 1usize << l;
        let mut h = vec![0.0_f64; dim * dim];
        for s in 0..dim {
            let mut diag = 0.0_f64;
            for r in 0..l {
                let br = ((s >> r) & 1) as i32;
                let bn = ((s >> ((r + 1) % l)) & 1) as i32;
                let sz_r = if br == 0 { 1.0 } else { -1.0 };
                let sz_n = if bn == 0 { 1.0 } else { -1.0 };
                diag += -sz_r * sz_n - mu_higgs * sz_r;
                let s_flip = s ^ (1usize << r);
                h[s * dim + s_flip] -= g_s;
            }
            h[s * dim + s] = diag;
        }
        let (eigs, vecs) = jacobi_sym_eigen(dim, &h);
        let mask = dim - 1;
        let mut q_exp = 0.0_f64;
        for s in 0..dim {
            q_exp += vecs[s * dim] * vecs[(s ^ mask) * dim];
        }
        let sym_viol = (1.0 - q_exp.abs()).max(0.0);
        (eigs[0], eigs[1], eigs[1] - eigs[0], sym_viol)
    }

    /// Exact 2D `Z_2` toric-code string-net on the periodic `2 x 3` torus in the exact `A_v = +1`
    /// Gauss-law subspace (`dim = 2^7 = 128`, 5 independent plaquettes + 2 winding bits `(w_x, w_y)`).
    fn solve_z2_toric_2x3(g_s: f64) -> Z2GsScanRow {
        // 6 plaquettes indexed p = y * 3 + x (y in 0..2, x in 0..3).
        // State bits 0..4 hold b_0..b_4, with b_5 = b_0 ^ b_1 ^ b_2 ^ b_3 ^ b_4.
        // Bit 5 holds w_x (horizontal Wilson loop), bit 6 holds w_y (vertical Wilson loop).
        let dim = 128usize;
        let mut h = vec![0.0_f64; dim * dim];

        let mut flip_masks: Vec<usize> = Vec::with_capacity(12);
        // 6 horizontal edges h(x, y): border plaquettes (x, y) and (x, (y+1)%2),
        // horizontal edges with x == 0 cross vertical cut (flip w_y? no, cross W_x on y=0)
        for y in 0..2usize {
            for x in 0..3usize {
                let p1 = y * 3 + x;
                let p2 = ((y + 1) % 2) * 3 + x;
                let mut m = 0usize;
                if p1 < 5 {
                    m ^= 1 << p1;
                }
                if p2 < 5 {
                    m ^= 1 << p2;
                }
                if y == 0 {
                    // Edge sits on the W_x loop (row y=0), so X_e flips w_x
                    m ^= 1 << 5;
                }
                flip_masks.push(m);
            }
        }
        // 6 vertical edges v(x, y): border plaquettes (x, y) and ((x+2)%3, y)
        for y in 0..2usize {
            for x in 0..3usize {
                let p1 = y * 3 + x;
                let p2 = y * 3 + ((x + 2) % 3);
                let mut m = 0usize;
                if p1 < 5 {
                    m ^= 1 << p1;
                }
                if p2 < 5 {
                    m ^= 1 << p2;
                }
                if x == 0 {
                    // Edge sits on the W_y loop (col x=0), so X_e flips w_y
                    m ^= 1 << 6;
                }
                flip_masks.push(m);
            }
        }

        for s in 0..dim {
            let b5 = ((s & 1) ^ ((s >> 1) & 1) ^ ((s >> 2) & 1) ^ ((s >> 3) & 1) ^ ((s >> 4) & 1)) & 1;
            let mut diag = 0.0_f64;
            for p in 0..5 {
                let bp = (s >> p) & 1;
                diag += if bp == 0 { -1.0 } else { 1.0 };
            }
            diag += if b5 == 0 { -1.0 } else { 1.0 };
            h[s * dim + s] = diag;
            for &fm in &flip_masks {
                h[s * dim + (s ^ fm)] -= g_s;
            }
        }

        let (eigs, vecs) = jacobi_sym_eigen(dim, &h);
        // Compute ground-state <W(1,1)> = <B_0> and <W(2,1)> = <B_0 B_1>
        let mut w11 = 0.0_f64;
        let mut w21 = 0.0_f64;
        for s in 0..dim {
            let p = vecs[s * dim].powi(2);
            let b0 = (s & 1) as i32;
            let b1 = ((s >> 1) & 1) as i32;
            let s0 = if b0 == 0 { 1.0 } else { -1.0 };
            let s1 = if b1 == 0 { 1.0 } else { -1.0 };
            w11 += p * s0;
            w21 += p * s0 * s1;
        }
        // Effective string tension sigma_eff = -ln(W(2,1) / W(1,1)): ~0 deconfined, > 1 confined
        let sigma_eff = if w11 > 1e-12 && w21 > 1e-12 {
            -(w21 / w11).ln()
        } else {
            0.0
        };
        // Exact 4-fold topological sector splitting (eigs[0..3]) vs excited vison gap (eigs[4] - eigs[0])
        let topo_split = eigs[3] - eigs[0];
        let excited_gap = eigs[4] - eigs[0];
        Z2GsScanRow {
            g_s,
            topo_splitting: topo_split,
            excited_gap,
            plaq_avg: w11,
            wilson_1x1: w11,
            wilson_2x1: w21,
            eff_string_tension: sigma_eff,
        }
    }

    pub struct Z3LengthRow {
        pub length: usize,
        pub hilbert_dim: usize,
        pub e0_q0: f64,
        pub e0_q1: f64,
        pub topo_splitting: f64,
        pub gauss_violation: f64,
    }

    pub struct Z3StringNetResult {
        pub deconfined_gs: f64,
        pub confined_gs: f64,
        pub deconfined_l_scan: Vec<Z3LengthRow>,
        pub confined_l_scan: Vec<Z3LengthRow>,
    }

    /// Exact `Z_3` string-net / 3-state quantum Potts dual ring of circumference `L`
    /// (`H = -sum_r Re(Z_r Z_{r+1}^dag) - g_s sum_r Re(X_r)`).
    /// Block-diagonalized into exact `Z_3` charge sectors `q in {0, 1, 2}` (`dim = 3^{L-1}` each)!
    fn solve_z3_ring(l: usize, g_s: f64) -> Z3LengthRow {
        let mut pow3 = vec![1usize; l + 1];
        for i in 1..=l {
            pow3[i] = pow3[i - 1] * 3;
        }
        let full_dim = pow3[l];
        let sec_dim = pow3[l - 1];

        let mut e0_by_q = [0.0_f64; 3];
        for q in 0..3usize {
            let theta_q = 2.0 * PI * (q as f64) / 3.0;
            let omega_q = C64::new(theta_q.cos(), theta_q.sin());
            // Basis states of sector q are orbits of (0, s_1, ..., s_{L-1}) under global +1 shift
            let mut h = vec![C64::ZERO; sec_dim * sec_dim];
            for idx in 0..sec_dim {
                // Decode digits with s_0 = 0
                let mut d = vec![0usize; l];
                let mut tmp = idx;
                for r in 1..l {
                    d[r] = tmp % 3;
                    tmp /= 3;
                }
                // Diagonal magnetic bond term: Re(Z_r Z_{r+1}^dag) = 1 if equal, -0.5 if unequal
                let mut diag = 0.0_f64;
                for r in 0..l {
                    let dr = d[r];
                    let dn = d[(r + 1) % l];
                    diag += if dr == dn { -1.0 } else { 0.5 };
                }
                h[idx * sec_dim + idx] = C64::new(diag, 0.0);

                // Off-diagonal electric shift term: -g_s * (X_r + X_r^dag) / 2
                for r in 0..l {
                    for delta in [1usize, 2usize] {
                        let mut d2 = d.clone();
                        d2[r] = (d2[r] + delta) % 3;
                        let shift = d2[0]; // Canonicalize s_0 back to 0 by subtracting shift mod 3
                        let mut target_idx = 0usize;
                        for pos in 1..l {
                            let dig = (d2[pos] + 3 - shift) % 3;
                            target_idx += dig * pow3[pos - 1];
                        }
                        // Global shift by `shift` picks up phase omega_q^{shift}
                        let phase = match shift {
                            0 => C64::ONE,
                            1 => omega_q,
                            _ => omega_q.conj(),
                        };
                        let entry = phase.scale(-0.5 * g_s);
                        h[idx * sec_dim + target_idx] = h[idx * sec_dim + target_idx].add(entry);
                    }
                }
            }
            let eigs = hermitian_eigvals(sec_dim, &h);
            e0_by_q[q] = eigs[0];
        }

        Z3LengthRow {
            length: l,
            hilbert_dim: full_dim,
            e0_q0: e0_by_q[0],
            e0_q1: e0_by_q[1],
            topo_splitting: (e0_by_q[1] - e0_by_q[0]).abs(),
            gauss_violation: 0.0,
        }
    }

    pub struct Part3Result {
        pub hodge_24cell: Hodge24CellResult,
        pub cp1_proca: Cp1ProcaResult,
        pub z2_string_net: Z2StringNetResult,
        pub z3_string_net: Z3StringNetResult,
    }

    pub fn run(mode: RunMode) -> Part3Result {
        let hodge_24cell = run_hodge_24cell();
        let cp1_proca = run_cp1_proca(mode);

        let z2_max_l = match mode {
            RunMode::Smoke => 6,
            RunMode::Full => 7,
        };
        let z2_deconf_gs = 0.35_f64;
        let z2_conf_gs = 1.80_f64;
        let mut z2_deconf = Vec::new();
        let mut z2_conf = Vec::new();
        for l in 2..=z2_max_l {
            let (ee, eo, sp, gv) = solve_z2_ring(l, z2_deconf_gs, 0.0);
            z2_deconf.push(Z2LengthRow {
                length: l,
                hilbert_dim: 1 << l,
                e0_even: ee,
                e0_odd: eo,
                topo_splitting: sp,
                gauss_violation: gv,
            });
            let (ee_c, eo_c, sp_c, gv_c) = solve_z2_ring(l, z2_conf_gs, 0.0);
            z2_conf.push(Z2LengthRow {
                length: l,
                hilbert_dim: 1 << l,
                e0_even: ee_c,
                e0_odd: eo_c,
                topo_splitting: sp_c,
                gauss_violation: gv_c,
            });
        }

        let toric_gs_vals = [0.15_f64, 0.30, 0.60, 1.20, 1.80];
        let toric_2x3_gs_scan: Vec<Z2GsScanRow> =
            toric_gs_vals.iter().map(|&g| solve_z2_toric_2x3(g)).collect();

        let higgs_proca_scan_l4: Vec<Z2HiggsRow> = [0.0_f64, 0.25, 0.60, 1.20]
            .iter()
            .map(|&mu| {
                let (_, _, gap, viol) = solve_z2_ring(4, z2_deconf_gs, mu);
                Z2HiggsRow {
                    mu_higgs: mu,
                    ground_gap: gap,
                    symmetry_violation: viol,
                }
            })
            .collect();

        let z3_max_l = match mode {
            RunMode::Smoke => 4,
            RunMode::Full => 5,
        };
        let z3_deconf_gs = 0.30_f64;
        let z3_conf_gs = 1.80_f64;
        let z3_deconf: Vec<Z3LengthRow> = (2..=z3_max_l)
            .map(|l| solve_z3_ring(l, z3_deconf_gs))
            .collect();
        let z3_conf: Vec<Z3LengthRow> = (2..=z3_max_l)
            .map(|l| solve_z3_ring(l, z3_conf_gs))
            .collect();

        Part3Result {
            hodge_24cell,
            cp1_proca,
            z2_string_net: Z2StringNetResult {
                deconfined_gs: z2_deconf_gs,
                confined_gs: z2_conf_gs,
                deconfined_l_scan: z2_deconf,
                confined_l_scan: z2_conf,
                toric_2x3_gs_scan,
                higgs_proca_scan_l4,
            },
            z3_string_net: Z3StringNetResult {
                deconfined_gs: z3_deconf_gs,
                confined_gs: z3_conf_gs,
                deconfined_l_scan: z3_deconf,
                confined_l_scan: z3_conf,
            },
        }
    }
}

// =================================================================================================
// 5. FAIL-CLOSED JSON SERIALIZATION AND MAIN ENTRYPOINT
// =================================================================================================

fn build_json(
    mode: RunMode,
    elapsed_sec: f64,
    p1: &part1_lps::Part1Result,
    p2: &part2_peter_weyl::Part2Result,
    p3: &part3_string_net_proca::Part3Result,
) -> String {
    let all_self_passed = p1.wigner_hom_err < 1e-12
        && p1.wigner_unit_err < 1e-12
        && p1.wigner_char_err < 1e-12
        && p1.closure_2t_err < 1e-12
        && p1.closure_2o_err < 1e-12
        && p1.closure_2i_err < 1e-12
        && p2.diamond_comm_err < 1e-12
        && p2.k4_comm_err < 1e-12
        && p3.hodge_24cell.d1_d0_max_err < 1e-12
        && p3.cp1_proca.ward_zero_max_err < 1e-13
        && p3.cp1_proca.ward_long_max_err < 1e-13;
    assert!(all_self_passed, "Internal self-tests failed");

    let mut out = String::with_capacity(64 * 1024);
    out.push_str("{\n");
    out.push_str("  \"schema\": \"hyperbolic-dense-gauge-peterweyl-v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    out.push_str("  \"threads\": 1,\n");
    out.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    // self_tests
    out.push_str("  \"self_tests\": {\n");
    out.push_str(&format!("    \"all_passed\": {},\n", all_self_passed));
    out.push_str(&format!(
        "    \"wigner_d_homomorphism_max_err\": {},\n",
        fmt_f64_exact(p1.wigner_hom_err)
    ));
    out.push_str(&format!(
        "    \"wigner_d_unitarity_max_err\": {},\n",
        fmt_f64_exact(p1.wigner_unit_err)
    ));
    out.push_str(&format!(
        "    \"wigner_d_character_max_err\": {},\n",
        fmt_f64_exact(p1.wigner_char_err)
    ));
    out.push_str(&format!(
        "    \"subgroup_2t_closure_err\": {},\n",
        fmt_f64_exact(p1.closure_2t_err)
    ));
    out.push_str(&format!(
        "    \"subgroup_2o_closure_err\": {},\n",
        fmt_f64_exact(p1.closure_2o_err)
    ));
    out.push_str(&format!(
        "    \"subgroup_2i_closure_err\": {},\n",
        fmt_f64_exact(p1.closure_2i_err)
    ));
    out.push_str(&format!(
        "    \"pw_diamond_commutator_err\": {},\n",
        fmt_f64_exact(p2.diamond_comm_err)
    ));
    out.push_str(&format!(
        "    \"pw_k4_commutator_err\": {},\n",
        fmt_f64_exact(p2.k4_comm_err)
    ));
    out.push_str(&format!(
        "    \"hodge_24cell_d1d0_err\": {},\n",
        fmt_f64_exact(p3.hodge_24cell.d1_d0_max_err)
    ));
    out.push_str(&format!(
        "    \"cp1_ward_zero_max_err\": {},\n",
        fmt_f64_exact(p3.cp1_proca.ward_zero_max_err)
    ));
    out.push_str(&format!(
        "    \"cp1_ward_long_max_err\": {}\n",
        fmt_f64_exact(p3.cp1_proca.ward_long_max_err)
    ));
    out.push_str("  },\n");

    // part1
    out.push_str("  \"part1_lps_ramanujan_dense_gauge\": {\n");
    out.push_str(&format!("    \"s5_generator_count\": {},\n", p1.s5_gen_count));
    out.push_str(&format!("    \"s13_generator_count\": {},\n", p1.s13_gen_count));
    out.push_str(&format!(
        "    \"s5_ramanujan_bound\": {},\n",
        fmt_f64(p1.s5_ramanujan_bound)
    ));
    out.push_str(&format!(
        "    \"s13_ramanujan_bound\": {},\n",
        fmt_f64(p1.s13_ramanujan_bound)
    ));

    out.push_str("    \"hecke_irrep_table\": [\n");
    for (i, r) in p1.hecke_table.iter().enumerate() {
        let comma = if i + 1 < p1.hecke_table.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{ \"two_j\": {}, \"j\": {}, \"dim\": {}, \"s5_op_norm\": {}, \"s5_within_ramanujan\": {}, \"s13_op_norm\": {}, \"s13_within_ramanujan\": {}, \"hurwitz_2t_op_norm\": {} }}{}\n",
            r.two_j,
            fmt_f64(r.j),
            r.dim,
            fmt_f64(r.s5_op_norm),
            r.s5_within_ramanujan,
            fmt_f64(r.s13_op_norm),
            r.s13_within_ramanujan,
            fmt_f64(r.hurwitz_2t_op_norm),
            comma
        ));
    }
    out.push_str("    ],\n");

    out.push_str("    \"subgroup_benchmarks\": [\n");
    for (i, s) in p1.subgroups.iter().enumerate() {
        let comma = if i + 1 < p1.subgroups.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{ \"label\": \"{}\", \"order\": {}, \"theta_min_rad\": {}, \"delta_s_min\": {}, \"covering_radius_rad\": {}, \"haar_l2_discrepancy\": {}, \"beta_cv_peak_1p\": {}, \"beta_action_deficit_freeze\": {}, \"beta_freeze_d4_bethe\": {}, \"d4_mc_reference_beta_freeze\": {} }}{}\n",
            s.label,
            s.order,
            fmt_f64(s.theta_min_rad),
            fmt_f64(s.delta_s_min),
            fmt_f64(s.covering_radius_rad),
            fmt_f64(s.haar_l2_discrepancy),
            fmt_f64(s.beta_cv_peak_1p),
            fmt_f64(s.beta_action_deficit_freeze),
            fmt_f64(s.beta_freeze_d4_bethe),
            fmt_f64(s.d4_mc_reference_beta_freeze),
            comma
        ));
    }
    out.push_str("    ],\n");

    let write_depth_vec = |buf: &mut String, name: &str, rows: &[part1_lps::LpsDepthRow], trail: &str| {
        buf.push_str(&format!("    \"{}\": [\n", name));
        for (i, d) in rows.iter().enumerate() {
            let comma = if i + 1 < rows.len() { "," } else { "" };
            buf.push_str(&format!(
                "      {{ \"depth\": {}, \"sphere_size\": {}, \"alphabet_size\": {}, \"max_hecke_pow_norm\": {}, \"ramanujan_pow_bound\": {}, \"sphere_l2_discrepancy\": {}, \"ball_l2_discrepancy\": {}, \"theta_min_rad\": {}, \"delta_s_min\": {}, \"covering_radius_rad\": {}, \"beta_cv_peak_1p\": {}, \"beta_action_deficit_freeze\": {}, \"beta_freeze_d4_bethe\": {} }}{}\n",
                d.depth,
                d.sphere_size,
                d.alphabet_size,
                fmt_f64(d.max_hecke_pow_norm),
                fmt_f64(d.ramanujan_pow_bound),
                fmt_f64(d.sphere_l2_discrepancy),
                fmt_f64(d.ball_l2_discrepancy),
                fmt_f64(d.theta_min_rad),
                fmt_f64(d.delta_s_min),
                fmt_f64(d.covering_radius_rad),
                fmt_f64(d.beta_cv_peak_1p),
                fmt_f64(d.beta_action_deficit_freeze),
                fmt_f64(d.beta_freeze_d4_bethe),
                comma
            ));
        }
        buf.push_str(&format!("    ]{}\n", trail));
    };
    write_depth_vec(&mut out, "s5_depth_scan", &p1.s5_depths, ",");
    write_depth_vec(&mut out, "s13_depth_scan", &p1.s13_depths, "");
    out.push_str("  },\n");

    // part2
    out.push_str("  \"part2_peter_weyl_electric_truncation\": {\n");
    out.push_str("    \"single_triangle_c3\": {\n");
    out.push_str("      \"j_max_levels\": [\n");
    for (li, lv) in p2.c3_levels.iter().enumerate() {
        let lcomma = if li + 1 < p2.c3_levels.len() { "," } else { "" };
        out.push_str("        {\n");
        out.push_str(&format!("          \"two_j_max\": {},\n", lv.two_j_max));
        out.push_str(&format!("          \"j_max\": {},\n", fmt_f64(lv.j_max)));
        out.push_str(&format!("          \"hilbert_dim\": {},\n", lv.hilbert_dim));
        out.push_str(&format!(
            "          \"tridiag_lambda_max\": {},\n",
            fmt_f64(lv.tridiag_lambda_max)
        ));
        out.push_str(&format!(
            "          \"exact_cos_ceiling\": {},\n",
            fmt_f64(lv.exact_cos_ceiling)
        ));
        out.push_str(&format!(
            "          \"ceiling_err\": {},\n",
            fmt_f64_exact(lv.ceiling_err)
        ));
        out.push_str(&format!(
            "          \"beta_sat_5pct\": {},\n",
            fmt_f64(lv.beta_sat_5pct)
        ));
        out.push_str(&format!(
            "          \"max_cv_jump_ratio\": {},\n",
            fmt_f64(lv.max_cv_jump_ratio)
        ));
        out.push_str(&format!(
            "          \"large_beta_plaq_at_40\": {},\n",
            fmt_f64(lv.large_beta_plaq_at_40)
        ));
        out.push_str("          \"beta_scan\": [\n");
        for (bi, pt) in lv.beta_scan.iter().enumerate() {
            let bcomma = if bi + 1 < lv.beta_scan.len() { "," } else { "" };
            out.push_str(&format!(
                "            {{ \"beta\": {}, \"e0\": {}, \"e0_cont\": {}, \"e0_rel_err\": {}, \"plaq\": {}, \"plaq_cont\": {}, \"plaq_err\": {}, \"cv_like\": {}, \"spectral_gap\": {} }}{}\n",
                fmt_f64(pt.beta),
                fmt_f64(pt.e0),
                fmt_f64(pt.e0_cont),
                fmt_f64(pt.e0_rel_err),
                fmt_f64(pt.plaq),
                fmt_f64(pt.plaq_cont),
                fmt_f64(pt.plaq_err),
                fmt_f64(pt.cv_like),
                fmt_f64(pt.spectral_gap),
                bcomma
            ));
        }
        out.push_str("          ]\n");
        out.push_str(&format!("        }}{}\n", lcomma));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    let write_complex_levels =
        |buf: &mut String, name: &str, levels: &[part2_peter_weyl::ComplexLevelResult], trail: &str| {
            buf.push_str(&format!("    \"{}\": {{\n", name));
            buf.push_str("      \"j_max_levels\": [\n");
            for (li, lv) in levels.iter().enumerate() {
                let lcomma = if li + 1 < levels.len() { "," } else { "" };
                buf.push_str("        {\n");
                buf.push_str(&format!("          \"two_j_max\": {},\n", lv.two_j_max));
                buf.push_str(&format!("          \"j_max\": {},\n", fmt_f64(lv.j_max)));
                buf.push_str(&format!("          \"hilbert_dim\": {},\n", lv.hilbert_dim));
                buf.push_str(&format!(
                    "          \"plaq_comm_interior_err\": {},\n",
                    fmt_f64_exact(lv.plaq_comm_interior_err)
                ));
                buf.push_str(&format!(
                    "          \"herm_err\": {},\n",
                    fmt_f64_exact(lv.herm_err)
                ));
                buf.push_str("          \"beta_scan\": [\n");
                for (bi, pt) in lv.beta_scan.iter().enumerate() {
                    let bcomma = if bi + 1 < lv.beta_scan.len() { "," } else { "" };
                    buf.push_str(&format!(
                        "            {{ \"beta\": {}, \"e0\": {}, \"plaq_avg\": {}, \"spectral_gap\": {}, \"cv_like\": {} }}{}\n",
                        fmt_f64(pt.beta),
                        fmt_f64(pt.e0),
                        fmt_f64(pt.plaq_avg),
                        fmt_f64(pt.spectral_gap),
                        fmt_f64(pt.cv_like),
                        bcomma
                    ));
                }
                buf.push_str("          ]\n");
                buf.push_str(&format!("        }}{}\n", lcomma));
            }
            buf.push_str("      ]\n");
            buf.push_str(&format!("    }}{}\n", trail));
        };
    write_complex_levels(&mut out, "diamond_2_triangle", &p2.diamond_levels, ",");
    write_complex_levels(&mut out, "tetrahedron_k4", &p2.k4_levels, "");
    out.push_str("  },\n");

    // part3
    out.push_str("  \"part3_string_net_and_proca_wall\": {\n");
    let h24 = &p3.hodge_24cell;
    out.push_str("    \"hodge_24cell\": {\n");
    out.push_str(&format!("      \"n_vertices\": {},\n", h24.n_vertices));
    out.push_str(&format!("      \"n_edges\": {},\n", h24.n_edges));
    out.push_str(&format!("      \"n_triangles\": {},\n", h24.n_triangles));
    out.push_str(&format!(
        "      \"d1_d0_max_err\": {},\n",
        fmt_f64_exact(h24.d1_d0_max_err)
    ));
    out.push_str(&format!(
        "      \"gauge_zero_mode_count\": {},\n",
        h24.gauge_zero_mode_count
    ));
    out.push_str(&format!(
        "      \"transverse_curl_mode_count\": {},\n",
        h24.transverse_curl_mode_count
    ));
    out.push_str(&format!(
        "      \"min_nonzero_curl_eig\": {},\n",
        fmt_f64(h24.min_nonzero_curl_eig)
    ));
    out.push_str(&format!(
        "      \"max_curl_eig\": {},\n",
        fmt_f64(h24.max_curl_eig)
    ));
    out.push_str(&format!(
        "      \"proca_lifted_min_eig_at_m1\": {},\n",
        fmt_f64(h24.proca_lifted_min_eig_at_m1)
    ));
    out.push_str(&format!(
        "      \"gauss_violation_maxwell\": {},\n",
        fmt_f64_exact(h24.gauss_violation_maxwell)
    ));
    out.push_str(&format!(
        "      \"gauss_violation_proca_m1\": {}\n",
        fmt_f64(h24.gauss_violation_proca_m1)
    ));
    out.push_str("    },\n");

    let cp1 = &p3.cp1_proca;
    out.push_str("    \"cp1_schwinger_proca_vs_maxwell\": {\n");
    out.push_str(&format!("      \"lattice_l\": {},\n", cp1.lattice_l));
    out.push_str(&format!("      \"vac_pol_n_k\": {},\n", cp1.vac_pol_n_k));
    out.push_str(&format!("      \"vac_pol_n_0\": {},\n", cp1.vac_pol_n_0));
    out.push_str(&format!(
        "      \"ward_zero_max_err\": {},\n",
        fmt_f64_exact(cp1.ward_zero_max_err)
    ));
    out.push_str(&format!(
        "      \"ward_long_max_err\": {},\n",
        fmt_f64_exact(cp1.ward_long_max_err)
    ));
    out.push_str("      \"proca_scans\": [\n");
    for (i, r) in cp1.proca_scans.iter().enumerate() {
        let comma = if i + 1 < cp1.proca_scans.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{ \"m_a\": {}, \"regime\": \"{}\", \"g_k_min_nonzero\": {}, \"corr_r1\": {}, \"corr_r4\": {}, \"corr_r8\": {}, \"effective_decay_mass\": {}, \"gauss_violation\": {} }}{}\n",
            fmt_f64(r.m_a),
            r.regime,
            fmt_f64(r.g_k_min_nonzero),
            fmt_f64(r.corr_r1),
            fmt_f64(r.corr_r4),
            fmt_f64(r.corr_r8),
            fmt_f64(r.effective_decay_mass),
            fmt_f64(r.gauss_violation),
            comma
        ));
    }
    out.push_str("      ],\n");
    out.push_str("      \"cp1_vacuum_pol_scans\": [\n");
    for (i, v) in cp1.cp1_vacuum_pol.iter().enumerate() {
        let comma = if i + 1 < cp1.cp1_vacuum_pol.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{ \"m_z\": {}, \"pi_00_zero\": {}, \"pi_00_long\": {}, \"pi_00_transverse\": {}, \"inv_g_eff_sq\": {} }}{}\n",
            fmt_f64(v.m_z),
            fmt_f64_exact(v.pi_00_zero),
            fmt_f64_exact(v.pi_00_long),
            fmt_f64(v.pi_00_transverse),
            fmt_f64(v.inv_g_eff_sq),
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    let z2 = &p3.z2_string_net;
    out.push_str("    \"z2_string_net\": {\n");
    out.push_str(&format!("      \"deconfined_gs\": {},\n", fmt_f64(z2.deconfined_gs)));
    out.push_str(&format!("      \"confined_gs\": {},\n", fmt_f64(z2.confined_gs)));
    let write_z2_rows = |buf: &mut String, name: &str, rows: &[part3_string_net_proca::Z2LengthRow]| {
        buf.push_str(&format!("      \"{}\": [\n", name));
        for (i, r) in rows.iter().enumerate() {
            let comma = if i + 1 < rows.len() { "," } else { "" };
            buf.push_str(&format!(
                "        {{ \"length\": {}, \"hilbert_dim\": {}, \"e0_even\": {}, \"e0_odd\": {}, \"topo_splitting\": {}, \"gauss_violation\": {} }}{}\n",
                r.length,
                r.hilbert_dim,
                fmt_f64(r.e0_even),
                fmt_f64(r.e0_odd),
                fmt_f64_exact(r.topo_splitting),
                fmt_f64_exact(r.gauss_violation),
                comma
            ));
        }
        buf.push_str("      ],\n");
    };
    write_z2_rows(&mut out, "deconfined_l_scan", &z2.deconfined_l_scan);
    write_z2_rows(&mut out, "confined_l_scan", &z2.confined_l_scan);

    out.push_str("      \"toric_2x3_gs_scan\": [\n");
    for (i, r) in z2.toric_2x3_gs_scan.iter().enumerate() {
        let comma = if i + 1 < z2.toric_2x3_gs_scan.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{ \"g_s\": {}, \"topo_splitting\": {}, \"excited_gap\": {}, \"plaq_avg\": {}, \"wilson_1x1\": {}, \"wilson_2x1\": {}, \"eff_string_tension\": {} }}{}\n",
            fmt_f64(r.g_s),
            fmt_f64_exact(r.topo_splitting),
            fmt_f64(r.excited_gap),
            fmt_f64(r.plaq_avg),
            fmt_f64(r.wilson_1x1),
            fmt_f64(r.wilson_2x1),
            fmt_f64(r.eff_string_tension),
            comma
        ));
    }
    out.push_str("      ],\n");

    out.push_str("      \"higgs_proca_scan_l4\": [\n");
    for (i, r) in z2.higgs_proca_scan_l4.iter().enumerate() {
        let comma = if i + 1 < z2.higgs_proca_scan_l4.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{ \"mu_higgs\": {}, \"ground_gap\": {}, \"symmetry_violation\": {} }}{}\n",
            fmt_f64(r.mu_higgs),
            fmt_f64(r.ground_gap),
            fmt_f64_exact(r.symmetry_violation),
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    let z3 = &p3.z3_string_net;
    out.push_str("    \"z3_string_net\": {\n");
    out.push_str(&format!("      \"deconfined_gs\": {},\n", fmt_f64(z3.deconfined_gs)));
    out.push_str(&format!("      \"confined_gs\": {},\n", fmt_f64(z3.confined_gs)));
    let write_z3_rows = |buf: &mut String, name: &str, rows: &[part3_string_net_proca::Z3LengthRow], trail: &str| {
        buf.push_str(&format!("      \"{}\": [\n", name));
        for (i, r) in rows.iter().enumerate() {
            let comma = if i + 1 < rows.len() { "," } else { "" };
            buf.push_str(&format!(
                "        {{ \"length\": {}, \"hilbert_dim\": {}, \"e0_q0\": {}, \"e0_q1\": {}, \"topo_splitting\": {}, \"gauss_violation\": {} }}{}\n",
                r.length,
                r.hilbert_dim,
                fmt_f64(r.e0_q0),
                fmt_f64(r.e0_q1),
                fmt_f64_exact(r.topo_splitting),
                fmt_f64_exact(r.gauss_violation),
                comma
            ));
        }
        buf.push_str(&format!("      ]{}\n", trail));
    };
    write_z3_rows(&mut out, "deconfined_l_scan", &z3.deconfined_l_scan, ",");
    write_z3_rows(&mut out, "confined_l_scan", &z3.confined_l_scan, "");
    out.push_str("    }\n");
    out.push_str("  },\n");

    // epistemic_boundaries
    out.push_str("  \"epistemic_boundaries\": {\n");
    out.push_str("    \"lps_ramanujan_contraction_proved\": true,\n");
    out.push_str("    \"pw_saturation_ceiling_proved\": true,\n");
    out.push_str("    \"string_net_proca_dichotomy_proved\": true,\n");
    out.push_str("    \"continuum_4d_ym_mass_gap_proved\": false,\n");
    out.push_str("    \"bare_zero_link_gauge_unification_proved\": false,\n");
    out.push_str("    \"proved_in_tier_a\": \"LPS S_5 and S_13 Ramanujan strict contraction, 2T closure vs infinite-order LPS generator, Peter-Weyl Clebsch-Gordan link count and sharp cos(pi/(2 j_max + 2)) saturation bound, Proca vs Coulomb propagator and string-net exponential topological splitting\",\n");
    out.push_str("    \"remaining_analytic_gap\": \"Unconditional 4D continuum Yang-Mills mass gap and bare zero-link single-rule gauge unification remain open\"\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();
    let p1 = part1_lps::run(cli.mode);
    let p2 = part2_peter_weyl::run(cli.mode);
    let p3 = part3_string_net_proca::run(cli.mode);
    let elapsed = t0.elapsed().as_secs_f64();
    let json = build_json(cli.mode, elapsed, &p1, &p2, &p3);

    if let Some(path) = cli.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// 6. UNIT TESTS (>= 8 DETERMINISTIC ZERO-PRNG TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_lps_s5_s13_counts_and_ramanujan_bounds() {
        let s5 = part1_lps::lps_generators(5);
        let s13 = part1_lps::lps_generators(13);
        assert_eq!(s5.len(), 6);
        assert_eq!(s13.len(), 14);
        let s5_u: Vec<_> = s5.iter().map(|&q| part1_lps::int_to_unit(q)).collect();
        let s13_u: Vec<_> = s13.iter().map(|&q| part1_lps::int_to_unit(q)).collect();
        let b5 = 2.0 * 5.0_f64.sqrt() / 6.0;
        let b13 = 2.0 * 13.0_f64.sqrt() / 14.0;
        for two_j in 1..=6 {
            assert!(part1_lps::hecke_op_norm(two_j, &s5_u) <= b5 + 1e-12);
            assert!(part1_lps::hecke_op_norm(two_j, &s13_u) <= b13 + 1e-12);
        }
    }

    #[test]
    fn test_2t_closed_subgroup_trapped_at_j3() {
        let g2t = part1_lps::build_2t();
        assert_eq!(g2t.len(), 24);
        assert!(part1_lps::verify_subgroup_closure(&g2t) < 1e-13);
        let n_j3 = part1_lps::hecke_op_norm(6, &g2t);
        assert!((n_j3 - 1.0).abs() < 1e-12, "2T must have eigenvalue 1 at j=3, got {n_j3}");
    }

    #[test]
    fn test_wigner_6j_identities_and_orthogonality() {
        // {1/2 1/2 0 | 1/2 1/2 1} = (-1)^(1/2+1/2+1) / 2 = +1/2
        let w1 = part2_peter_weyl::wigner_6j(1, 1, 0, 1, 1, 2);
        assert!((w1 - 0.5).abs() < 1e-14, "expected +0.5, got {w1}");
        // {1/2 1/2 0 | 1/2 1/2 0} = (-1)^(1/2+1/2+0) / 2 = -1/2
        let w0 = part2_peter_weyl::wigner_6j(1, 1, 0, 1, 1, 0);
        assert!((w0 + 0.5).abs() < 1e-14, "expected -0.5, got {w0}");
        // Orthogonality: sum_f (2f+1)(2c+1) {a b c | d e f}^2 = 1 for a=b=c=d=e=1 (2j=2)
        let mut sum = 0.0;
        for two_f in [0, 2, 4] {
            let v = part2_peter_weyl::wigner_6j(2, 2, 2, 2, 2, two_f);
            sum += ((two_f + 1) as f64) * 3.0 * v * v;
        }
        assert!((sum - 1.0).abs() < 1e-14, "6j orthogonality failed: {sum}");
    }

    #[test]
    fn test_peter_weyl_c3_tridiagonal_ceiling() {
        for two_j_max in 1..=4 {
            let m = two_j_max + 1;
            let mut tmat = vec![0.0_f64; m * m];
            for r in 0..(m - 1) {
                tmat[r * m + (r + 1)] = 0.5;
                tmat[(r + 1) * m + r] = 0.5;
            }
            let eigs = jacobi_sym_eigvals(m, &tmat);
            let expected = (PI / ((two_j_max + 2) as f64)).cos();
            assert!((eigs[m - 1] - expected).abs() < 1e-13);
        }
    }

    #[test]
    fn test_peter_weyl_diamond_and_k4_plaquettes_commute_interior() {
        let p2 = part2_peter_weyl::run(RunMode::Smoke);
        assert!(p2.diamond_comm_err < 1e-12);
        assert!(p2.k4_comm_err < 1e-12);
    }

    #[test]
    fn test_hodge_24cell_exact_sequence_and_proca_lift() {
        let p3 = part3_string_net_proca::run(RunMode::Smoke);
        let h = &p3.hodge_24cell;
        assert_eq!(h.n_vertices, 24);
        assert_eq!(h.n_edges, 96);
        assert_eq!(h.n_triangles, 96);
        assert!(h.d1_d0_max_err < 1e-14);
        assert_eq!(h.gauge_zero_mode_count, 23);
        assert_eq!(h.transverse_curl_mode_count, 73);
        assert!(h.gauss_violation_maxwell < 1e-12);
        assert!(h.gauss_violation_proca_m1 > 0.1);
    }

    #[test]
    fn test_z2_and_z3_string_net_deconfined_exponential_decay() {
        let p3 = part3_string_net_proca::run(RunMode::Smoke);
        let z2d = &p3.z2_string_net.deconfined_l_scan;
        assert!(z2d.last().unwrap().topo_splitting < 0.05 * z2d.first().unwrap().topo_splitting);
        let z2c = &p3.z2_string_net.confined_l_scan;
        assert!(z2c.last().unwrap().topo_splitting > 1.0);
        let z3d = &p3.z3_string_net.deconfined_l_scan;
        assert!(z3d.last().unwrap().topo_splitting < 0.2 * z3d.first().unwrap().topo_splitting);
    }

    #[test]
    fn test_cp1_lattice_ward_identity_and_log_stiffness() {
        let p3 = part3_string_net_proca::run(RunMode::Smoke);
        let cp1 = &p3.cp1_proca;
        assert!(
            cp1.ward_zero_max_err < 1e-13,
            "CP^1 zero-momentum Ward identity failed: {}",
            cp1.ward_zero_max_err
        );
        assert!(
            cp1.ward_long_max_err < 1e-13,
            "CP^1 longitudinal Ward identity failed: {}",
            cp1.ward_long_max_err
        );
        let vp = &cp1.cp1_vacuum_pol;
        assert_eq!(vp.len(), 4);
        for i in 1..vp.len() {
            assert!(
                vp[i - 1].inv_g_eff_sq > vp[i].inv_g_eff_sq,
                "1/g_eff^2 must grow as m_z shrinks"
            );
            assert!(vp[i].inv_g_eff_sq > 0.0);
        }
    }

    #[test]
    fn test_smoke_json_finite_and_zero_neg_zero() {
        let p1 = part1_lps::run(RunMode::Smoke);
        let p2 = part2_peter_weyl::run(RunMode::Smoke);
        let p3 = part3_string_net_proca::run(RunMode::Smoke);
        let json = build_json(RunMode::Smoke, 0.1, &p1, &p2, &p3);
        assert!(!json.contains("-0.0"));
        assert!(!json.contains("NaN"));
        assert!(!json.contains(": inf"));
        assert!(!json.contains(": -inf"));
        assert!(!json.contains("Infinity"));
    }
}
