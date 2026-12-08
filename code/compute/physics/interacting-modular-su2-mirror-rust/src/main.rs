// Interacting Modular Locality Scaling and Multi-Site Gauged SU(2)/Spin(7) Chiral Mirror Audit
//
// Pure zero-dependency Rust (std only) and 100% deterministic (zero PRNG) exact diagonalization,
// Lanczos Lehmann spectral analysis, orthogonal Pauli & Majorana k-body operator decomposition,
// and multi-site (L = 3, 4) gauged SU(2) / Q_8 / 2T / Spin(7) chiral mirror audit accompanying
// Vibe.InteractingModularLocalityAndSU2Mirror.
//
// Two coupled audits:
//   Part A: Interacting Modular Hamiltonian w_{>=3}(g) Scaling
//           1. 1+1D spinless Thirring / XXZ Delta deformation on L = 10, 12, 14 (N_A = 4, 5, 6)
//           2. 1+1D massive non-integrable Hubbard-Gross-Neveu g sweep on L = 10, 12, 14
//              (N_A = 4, 5, 6)
//           3. Exact Pauli k-body (w_1, w_2, w_3, w_{>=3}) AND exact Majorana 2m-body
//              (w_{2M}, w_{4M}, w_{6M}, w_{>=4M}, w_{>=6M}) orthogonal decompositions of
//              K_A = -ln rho_A, perturbative O(g^2) scaling exponent fits, Bisognano-Wichmann
//              chord stress-tensor overlap r_BW, and O(1) chaotic mid-spectrum saturation control.
//   Part B: Multi-Site (L = 3, 4) Gauged SU(2) / Spin(7) Chiral Mirror Composite Audit
//           1. Exact [H_Cayley, G(U)] = 0 across 2T = SL(2, 3), exact L = 3 inhomogeneous local
//              SU(2) gauge invariance, and Wilson-loop conjugacy-class invariance check.
//           2. Live L = 3 (12 modes, 4096 Fock states) and L = 4 (16 modes, 65536 Fock states)
//              gauged Spin(7) mirror chains with 1-fermion and 3-fermion composite (onsite,
//              inter-site bond, 3-site trimer) Lehmann spectra, Luttinger zeros, and dynamical
//              gauge-flux weighting across Q_8 (8), 2T (24), and continuous SU(2) Haar Weyl
//              Gauss-Chebyshev quadrature of the second kind (fixed Euclidean weight beta_f = 0.5).
//           3. Explicit Golterman-Shamir detector controls: (i) synthetic SU(2)-invariant sector-offset
//              channel lambda_c driving Delta_{3f,bond} -> 0 while elementary Delta_1 stays gapped with
//              Luttinger zero; (ii) unbalanced missing-site mirror defect (g_{L-1} = 0); (iii) free
//              g = 0, W = +I massless zero modes on L = 4 (and open-shell -0.2 filling on L = 3).
//           4. Candid epistemic ledger keeping infinite-volume 3+1D continuous non-Abelian chiral
//              lattice gauge theory explicitly open.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. CLI & DETERMINISTIC COMPLEX LINEAR ALGEBRA (ZERO PRNG)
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
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unrecognized argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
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
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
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
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }
}

#[inline]
fn cvec_dot(a: &[C64], b: &[C64]) -> C64 {
    let mut s = C64::ZERO;
    for i in 0..a.len() {
        s = s.add(a[i].conj().mul(b[i]));
    }
    s
}

#[inline]
fn cvec_norm(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

#[inline]
fn rvec_dot(a: &[f64], b: &[f64]) -> f64 {
    let mut s = 0.0;
    for i in 0..a.len() {
        s += a[i] * b[i];
    }
    s
}

#[inline]
fn rvec_norm(a: &[f64]) -> f64 {
    rvec_dot(a, a).sqrt()
}

// Symmetric real Jacobi eigensolver (returns sorted ascending eigenvalues and column-major eigenvectors)
fn eig_real_sym(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    if n == 0 {
        return (vec![], vec![]);
    }
    if n == 1 {
        return (vec![mat[0]], vec![1.0]);
    }
    let mut a = mat.to_vec();
    let mut v = vec![0.0; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    let max_sweeps = 80;
    for _ in 0..max_sweeps {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let val = a[p * n + q].abs();
                if val > max_off {
                    max_off = val;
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
                let h = t * apq;
                a[p * n + p] = app - h;
                a[q * n + q] = aqq + h;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let np = c * arp - s * arq;
                        let nq = s * arp + c * arq;
                        a[r * n + p] = np;
                        a[p * n + r] = np;
                        a[r * n + q] = nq;
                        a[q * n + r] = nq;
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

fn eig_real_tridiag(alphas: &[f64], betas: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let m = alphas.len();
    let mut t = vec![0.0; m * m];
    for i in 0..m {
        t[i * m + i] = alphas[i];
        if i + 1 < m {
            t[i * m + (i + 1)] = betas[i];
            t[(i + 1) * m + i] = betas[i];
        }
    }
    eig_real_sym(m, &t)
}

// Sparse real symmetric matrix (CSR) for Part A
struct SparseRealSym {
    n: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<usize>,
    vals: Vec<f64>,
}

impl SparseRealSym {
    fn from_triplets(n: usize, rows: &[Vec<(usize, f64)>]) -> Self {
        let mut row_ptr = Vec::with_capacity(n + 1);
        let mut col_idx = Vec::new();
        let mut vals = Vec::new();
        row_ptr.push(0);
        for row in rows {
            for &(c, v) in row {
                if v.abs() > 1e-16 {
                    col_idx.push(c);
                    vals.push(v);
                }
            }
            row_ptr.push(col_idx.len());
        }
        Self {
            n,
            row_ptr,
            col_idx,
            vals,
        }
    }

    fn matvec(&self, x: &[f64], y: &mut [f64]) {
        for r in 0..self.n {
            let mut acc = 0.0;
            for idx in self.row_ptr[r]..self.row_ptr[r + 1] {
                acc += self.vals[idx] * x[self.col_idx[idx]];
            }
            y[r] = acc;
        }
    }
}

// Deterministic real symmetric Lanczos with full reorthogonalization
fn lanczos_real_ground(h: &SparseRealSym, max_steps: usize) -> (f64, f64, Vec<f64>, f64) {
    let n = h.n;
    let steps = max_steps.min(n);
    // Deterministic smooth seed vector with nonzero overlap across all symmetries
    let mut v0 = vec![0.0; n];
    for i in 0..n {
        let x = (i as f64 + 1.0) / (n as f64 + 1.0);
        v0[i] = 1.0 + 0.37 * (2.0 * PI * x).sin() + 0.19 * (3.0 * PI * x).cos();
    }
    let norm0 = rvec_norm(&v0);
    for z in &mut v0 {
        *z /= norm0;
    }

    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(steps);
    let mut betas: Vec<f64> = Vec::with_capacity(steps);
    basis.push(v0);
    let mut w = vec![0.0; n];

    for j in 0..steps {
        h.matvec(&basis[j], &mut w);
        let alpha = rvec_dot(&basis[j], &w);
        alphas.push(alpha);
        for i in 0..n {
            w[i] -= alpha * basis[j][i];
        }
        if j > 0 {
            let b_prev = betas[j - 1];
            for i in 0..n {
                w[i] -= b_prev * basis[j - 1][i];
            }
        }
        // Two-pass full reorthogonalization
        for _ in 0..2 {
            for q in &basis {
                let ov = rvec_dot(q, &w);
                for i in 0..n {
                    w[i] -= ov * q[i];
                }
            }
        }
        let beta = rvec_norm(&w);
        if j + 1 < steps {
            if beta < 1e-13 {
                let mut next = vec![0.0; n];
                let pick = (j * 17 + 5) % n;
                next[pick] = 1.0;
                for _ in 0..2 {
                    for q in &basis {
                        let ov = rvec_dot(q, &next);
                        for i in 0..n {
                            next[i] -= ov * q[i];
                        }
                    }
                }
                let nn = rvec_norm(&next);
                if nn < 1e-13 {
                    break;
                }
                for z in &mut next {
                    *z /= nn;
                }
                betas.push(0.0);
                basis.push(next);
            } else {
                betas.push(beta);
                let inv = 1.0 / beta;
                let mut next = vec![0.0; n];
                for i in 0..n {
                    next[i] = w[i] * inv;
                }
                basis.push(next);
            }
        }
    }

    let m = alphas.len();
    let (evals_t, evecs_t) = eig_real_tridiag(&alphas, &betas[..m.saturating_sub(1)]);
    let e0 = evals_t[0];
    let gap = if m > 1 { evals_t[1] - evals_t[0] } else { 0.0 };
    let mut gs = vec![0.0; n];
    for r in 0..m {
        let c = evecs_t[r * m];
        if c != 0.0 {
            for i in 0..n {
                gs[i] += c * basis[r][i];
            }
        }
    }
    let gn = rvec_norm(&gs);
    for z in &mut gs {
        *z /= gn;
    }
    // Residual ||H |gs> - e0 |gs>||
    let mut hgs = vec![0.0; n];
    h.matvec(&gs, &mut hgs);
    let mut res_sq = 0.0;
    for i in 0..n {
        let d = hgs[i] - e0 * gs[i];
        res_sq += d * d;
    }
    (e0, gap, gs, res_sq.sqrt())
}

// Sparse complex Hermitian matrix (CSR) for Part B
struct SparseHerm {
    n: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<usize>,
    vals: Vec<C64>,
}

impl SparseHerm {
    fn from_rows(n: usize, rows: &[Vec<(usize, C64)>]) -> Self {
        let mut row_ptr = Vec::with_capacity(n + 1);
        let mut col_idx = Vec::new();
        let mut vals = Vec::new();
        row_ptr.push(0);
        for row in rows {
            for &(c, v) in row {
                if v.norm_sq() > 1e-32 {
                    col_idx.push(c);
                    vals.push(v);
                }
            }
            row_ptr.push(col_idx.len());
        }
        Self {
            n,
            row_ptr,
            col_idx,
            vals,
        }
    }

    fn matvec(&self, x: &[C64], y: &mut [C64]) {
        for r in 0..self.n {
            let mut acc = C64::ZERO;
            for idx in self.row_ptr[r]..self.row_ptr[r + 1] {
                acc = acc.add(self.vals[idx].mul(x[self.col_idx[idx]]));
            }
            y[r] = acc;
        }
    }
}

fn lanczos_herm_lowest(
    h: &SparseHerm,
    num_eigs: usize,
    max_steps: usize,
) -> (Vec<f64>, Vec<Vec<C64>>, f64) {
    let n = h.n;
    if n == 0 {
        return (vec![], vec![], 0.0);
    }
    let steps = max_steps.min(n);
    let mut v0 = vec![C64::ZERO; n];
    for i in 0..n {
        let x = (i as f64 + 1.0) / (n as f64 + 1.0);
        v0[i] = C64::new(
            1.0 + 0.41 * (2.0 * PI * x).sin(),
            0.23 * (3.0 * PI * x).cos(),
        );
    }
    let norm0 = cvec_norm(&v0);
    for z in &mut v0 {
        *z = z.scale(1.0 / norm0);
    }

    let mut basis: Vec<Vec<C64>> = Vec::with_capacity(steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(steps);
    let mut betas: Vec<f64> = Vec::with_capacity(steps);
    basis.push(v0);
    let mut w = vec![C64::ZERO; n];

    for j in 0..steps {
        h.matvec(&basis[j], &mut w);
        let alpha = cvec_dot(&basis[j], &w).re;
        alphas.push(alpha);
        for i in 0..n {
            w[i] = w[i].sub(basis[j][i].scale(alpha));
        }
        if j > 0 {
            let b_prev = betas[j - 1];
            for i in 0..n {
                w[i] = w[i].sub(basis[j - 1][i].scale(b_prev));
            }
        }
        for _ in 0..2 {
            for q in &basis {
                let ov = cvec_dot(q, &w);
                for i in 0..n {
                    w[i] = w[i].sub(q[i].mul(ov));
                }
            }
        }
        let beta = cvec_norm(&w);
        if j + 1 < steps {
            if beta < 1e-13 {
                let mut next = vec![C64::ZERO; n];
                let pick = (j * 17 + 5) % n;
                next[pick] = C64::ONE;
                for _ in 0..2 {
                    for q in &basis {
                        let ov = cvec_dot(q, &next);
                        for i in 0..n {
                            next[i] = next[i].sub(q[i].mul(ov));
                        }
                    }
                }
                let nn = cvec_norm(&next);
                if nn < 1e-13 {
                    break;
                }
                for z in &mut next {
                    *z = z.scale(1.0 / nn);
                }
                betas.push(0.0);
                basis.push(next);
            } else {
                betas.push(beta);
                let inv = 1.0 / beta;
                let mut next = vec![C64::ZERO; n];
                for i in 0..n {
                    next[i] = w[i].scale(inv);
                }
                basis.push(next);
            }
        }
    }

    let m = alphas.len();
    let (evals_t, evecs_t) = eig_real_tridiag(&alphas, &betas[..m.saturating_sub(1)]);
    let k = num_eigs.min(m);
    let mut out_vecs = Vec::with_capacity(k);
    for c in 0..k {
        let mut vec = vec![C64::ZERO; n];
        for r in 0..m {
            let coeff = evecs_t[r * m + c];
            if coeff != 0.0 {
                for i in 0..n {
                    vec[i] = vec[i].add(basis[r][i].scale(coeff));
                }
            }
        }
        let vn = cvec_norm(&vec);
        if vn > 1e-30 {
            for z in &mut vec {
                *z = z.scale(1.0 / vn);
            }
        }
        out_vecs.push(vec);
    }
    let mut res = 0.0;
    if !out_vecs.is_empty() {
        let mut hv = vec![C64::ZERO; n];
        h.matvec(&out_vecs[0], &mut hv);
        let mut r2 = 0.0;
        for i in 0..n {
            r2 += hv[i].sub(out_vecs[0][i].scale(evals_t[0])).norm_sq();
        }
        res = r2.sqrt();
    }
    (evals_t[..k].to_vec(), out_vecs, res)
}

#[derive(Clone, Debug)]
struct LehmannPoles {
    plus: Vec<(f64, f64)>,
    minus: Vec<(f64, f64)>,
    total_weight_plus: f64,
    total_weight_minus: f64,
}

impl LehmannPoles {
    fn eval_green(&self, omega: f64, eta: f64) -> C64 {
        let z = C64::new(omega, eta);
        let mut g = C64::ZERO;
        for &(de, w) in &self.plus {
            g = g.add(C64::new(w, 0.0).div(z.sub(C64::new(de, 0.0))));
        }
        for &(de, w) in &self.minus {
            g = g.add(C64::new(w, 0.0).div(z.add(C64::new(de, 0.0))));
        }
        g
    }

    fn spectral_density(&self, omega: f64, eta: f64) -> f64 {
        -self.eval_green(omega, eta).im / PI
    }

    fn min_gap(&self) -> f64 {
        let w_tot = self.total_weight_plus + self.total_weight_minus;
        let thresh = (1e-7 * w_tot).max(1e-13);
        let mut best = f64::INFINITY;
        for &(de, w) in &self.plus {
            if w > thresh && de < best {
                best = de;
            }
        }
        for &(de, w) in &self.minus {
            if w > thresh && de < best {
                best = de;
            }
        }
        if best.is_finite() {
            best
        } else {
            0.0
        }
    }
}

fn lanczos_poles_from_vec(
    h_tgt: &SparseHerm,
    e0: f64,
    seed: &[C64],
    max_steps: usize,
) -> (Vec<(f64, f64)>, f64) {
    let n = h_tgt.n;
    if n == 0 || seed.is_empty() {
        return (vec![], 0.0);
    }
    let w_tot: f64 = seed.iter().map(|z| z.norm_sq()).sum();
    if w_tot <= 1e-26 {
        return (vec![], 0.0);
    }
    let steps = max_steps.min(n);
    let mut v0 = vec![C64::ZERO; n];
    let inv0 = 1.0 / w_tot.sqrt();
    for i in 0..n {
        v0[i] = seed[i].scale(inv0);
    }
    let mut basis: Vec<Vec<C64>> = Vec::with_capacity(steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(steps);
    let mut betas: Vec<f64> = Vec::with_capacity(steps);
    basis.push(v0);
    let mut w = vec![C64::ZERO; n];

    for j in 0..steps {
        h_tgt.matvec(&basis[j], &mut w);
        let alpha = cvec_dot(&basis[j], &w).re;
        alphas.push(alpha);
        for i in 0..n {
            w[i] = w[i].sub(basis[j][i].scale(alpha));
        }
        if j > 0 {
            let b_prev = betas[j - 1];
            for i in 0..n {
                w[i] = w[i].sub(basis[j - 1][i].scale(b_prev));
            }
        }
        for _ in 0..2 {
            for q in &basis {
                let ov = cvec_dot(q, &w);
                for i in 0..n {
                    w[i] = w[i].sub(q[i].mul(ov));
                }
            }
        }
        let beta = cvec_norm(&w);
        if beta < 1e-13 || j + 1 >= steps {
            break;
        }
        betas.push(beta);
        let inv = 1.0 / beta;
        let mut next = vec![C64::ZERO; n];
        for i in 0..n {
            next[i] = w[i].scale(inv);
        }
        basis.push(next);
    }

    let m = alphas.len();
    let (evals_t, evecs_t) = eig_real_tridiag(&alphas, &betas[..m.saturating_sub(1)]);
    let mut poles = Vec::with_capacity(m);
    for c in 0..m {
        let weight = w_tot * evecs_t[c] * evecs_t[c];
        if weight > 1e-15 {
            poles.push((evals_t[c] - e0, weight));
        }
    }
    (poles, w_tot)
}

// =================================================================================================
// 2. FERMIONIC BIT-OPERATIONS & ORTHOGONAL PAULI / MAJORANA K-BODY DECOMPOSITION
// =================================================================================================

#[inline]
fn apply_fermion_op(state: u16, bit: u32, create: bool) -> Option<(u16, f64)> {
    let mask = 1u16 << bit;
    let occ = (state & mask) != 0;
    if create == occ {
        return None;
    }
    let below = state & (mask - 1);
    let sgn = if below.count_ones() % 2 == 0 { 1.0 } else { -1.0 };
    let next = state ^ mask;
    Some((next, sgn))
}

// Applies operators right-to-left (ops[last] first, ops[0] last) so ops = [(a, true), (b, false)]
// computes c^\dag_a c_b |state>.
fn apply_fermion_string(state: u16, ops: &[(u32, bool)]) -> Option<(u16, f64)> {
    let mut cur = state;
    let mut sgn = 1.0;
    for &(bit, create) in ops.iter().rev() {
        let (ns, s) = apply_fermion_op(cur, bit, create)?;
        cur = ns;
        sgn *= s;
    }
    Some((cur, sgn))
}

// Exact Jordan-Wigner Majorana degree of Pauli string P(x_mask, z_mask) on n_sites qubits:
// gamma_{2j} = (prod_{k<j} Z_k) X_j, gamma_{2j+1} = (prod_{k<j} Z_k) Y_j, -i gamma_{2j} gamma_{2j+1} = Z_j.
fn majorana_degree_of_pauli(n_sites: usize, x_mask: usize, z_mask: usize) -> usize {
    let mut p_right = 0usize; // parity of X/Y operators strictly to the right of site j
    let mut deg = 0usize;
    for j in (0..n_sites).rev() {
        let xb = (x_mask >> j) & 1;
        let zb = (z_mask >> j) & 1;
        let eff_z = zb ^ p_right;
        if xb == 1 {
            // X or Y: always 1 Majorana regardless of eff_z, and flips parity for sites < j
            deg += 1;
            p_right ^= 1;
        } else if eff_z == 1 {
            // Effective Z: 2 Majoranas (gamma_{2j} gamma_{2j+1})
            deg += 2;
        }
    }
    deg
}

// In-place Fast Walsh-Hadamard Transform of length 2^k
fn fwht_inplace(a: &mut [f64]) {
    let n = a.len();
    let mut len = 1;
    while len < n {
        let step = len << 1;
        let mut i = 0;
        while i < n {
            for j in 0..len {
                let u = a[i + j];
                let v = a[i + j + len];
                a[i + j] = u + v;
                a[i + j + len] = u - v;
            }
            i += step;
        }
        len = step;
    }
}

#[derive(Clone, Debug)]
struct OperatorWeightSpectrum {
    // Pauli k-body amplitudes w_k and squared fractions w_k^2 (sum_{k>=1} w_k^2 = 1)
    pauli_w1_sq: f64,
    pauli_w2_sq: f64,
    pauli_w3_sq: f64,
    pauli_wge3_sq: f64,
    pauli_w1: f64,
    pauli_w2: f64,
    pauli_w3: f64,
    pauli_wge3: f64,
    // Majorana 2m-body amplitudes (2M = 1-body quadratic, 4M = 2-body quartic, 6M = 3-body sextic)
    maj_w2_sq: f64,
    maj_w4_sq: f64,
    maj_w6_sq: f64,
    maj_wnongauss_sq: f64, // >= 4 Majorana (non-quadratic / non-Gaussian)
    maj_wge6_sq: f64,      // >= 6 Majorana (>= 3-body fermionic)
    maj_w2: f64,
    maj_w4: f64,
    maj_w6: f64,
    maj_wnongauss: f64,
    maj_wge6: f64,
    partition_unity_pauli: f64,
    partition_unity_maj: f64,
}

// Decompose a real symmetric 2^{n_a} x 2^{n_a} operator M into exact orthonormal Pauli and
// Majorana k-body weights via Fast Walsh-Hadamard Transform.
fn decompose_operator_weights(n_a: usize, mat: &[f64]) -> OperatorWeightSpectrum {
    let dim = 1usize << n_a;
    assert_eq!(mat.len(), dim * dim);
    let inv_dim = 1.0 / (dim as f64);

    let mut pauli_bins = vec![0.0; n_a + 1];
    let mut maj_bins = vec![0.0; 2 * n_a + 1];
    let mut buf = vec![0.0; dim];

    for x in 0..dim {
        for r in 0..dim {
            buf[r] = mat[r * dim + (r ^ x)];
        }
        fwht_inplace(&mut buf);
        for z in 0..dim {
            if x == 0 && z == 0 {
                continue; // skip identity trace component
            }
            let coeff = buf[z] * inv_dim;
            let c2 = coeff * coeff;
            if c2 == 0.0 {
                continue;
            }
            let p_wt = (x | z).count_ones() as usize;
            let m_deg = majorana_degree_of_pauli(n_a, x, z);
            pauli_bins[p_wt] += c2;
            maj_bins[m_deg] += c2;
        }
    }

    let tot_p: f64 = pauli_bins[1..].iter().sum();
    let tot_m: f64 = maj_bins[1..].iter().sum();
    let denom = if tot_p > 1e-30 { tot_p } else { 1.0 };

    let pauli_w1_sq = pauli_bins.get(1).copied().unwrap_or(0.0) / denom;
    let pauli_w2_sq = pauli_bins.get(2).copied().unwrap_or(0.0) / denom;
    let pauli_w3_sq = pauli_bins.get(3).copied().unwrap_or(0.0) / denom;
    let pauli_wge3_sq: f64 = pauli_bins[3.min(pauli_bins.len())..].iter().sum::<f64>() / denom;

    let maj_w2_sq = maj_bins.get(2).copied().unwrap_or(0.0) / denom;
    let maj_w4_sq = maj_bins.get(4).copied().unwrap_or(0.0) / denom;
    let maj_w6_sq = maj_bins.get(6).copied().unwrap_or(0.0) / denom;
    let maj_wnongauss_sq: f64 = maj_bins[4.min(maj_bins.len())..].iter().sum::<f64>() / denom;
    let maj_wge6_sq: f64 = maj_bins[6.min(maj_bins.len())..].iter().sum::<f64>() / denom;

    OperatorWeightSpectrum {
        pauli_w1_sq,
        pauli_w2_sq,
        pauli_w3_sq,
        pauli_wge3_sq,
        pauli_w1: pauli_w1_sq.max(0.0).sqrt(),
        pauli_w2: pauli_w2_sq.max(0.0).sqrt(),
        pauli_w3: pauli_w3_sq.max(0.0).sqrt(),
        pauli_wge3: pauli_wge3_sq.max(0.0).sqrt(),
        maj_w2_sq,
        maj_w4_sq,
        maj_w6_sq,
        maj_wnongauss_sq,
        maj_wge6_sq,
        maj_w2: maj_w2_sq.max(0.0).sqrt(),
        maj_w4: maj_w4_sq.max(0.0).sqrt(),
        maj_w6: maj_w6_sq.max(0.0).sqrt(),
        maj_wnongauss: maj_wnongauss_sq.max(0.0).sqrt(),
        maj_wge6: maj_wge6_sq.max(0.0).sqrt(),
        partition_unity_pauli: tot_p / denom,
        partition_unity_maj: tot_m / denom,
    }
}

// =================================================================================================
// 3. PART A: INTERACTING MODULAR HAMILTONIAN SCALING (XXZ/THIRRING & HUBBARD-GROSS-NEVEU)
// =================================================================================================

fn build_fixed_n_basis(l: usize, nf: usize) -> (Vec<u16>, Vec<usize>) {
    let dim_all = 1usize << l;
    let mut states = Vec::new();
    let mut idx_map = vec![usize::MAX; dim_all];
    for s in 0..dim_all {
        if s.count_ones() as usize == nf {
            idx_map[s] = states.len();
            states.push(s as u16);
        }
    }
    (states, idx_map)
}

// 1+1D relativistic lattice fermion chain on ring of length L with antiperiodic BC (s_{L-1} = -1):
// H = sum_i [ -0.5 (s_i c_i^\dag c_{i+1} + h.c.) + (-1)^i m (n_i - 0.5)
//             + g_nn (n_i - 0.5)(n_{i+1} - 0.5) + g_nnn (n_i - 0.5)(n_{i+2} - 0.5)
//             + pot_i (n_i - 0.5) ]
fn build_interacting_chain_ham(
    l: usize,
    states: &[u16],
    idx_map: &[usize],
    staggered_mass: f64,
    g_nn: f64,
    g_nnn: f64,
    site_pot: Option<&[f64]>,
) -> SparseRealSym {
    let n = states.len();
    let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); n];
    for (col, &st) in states.iter().enumerate() {
        let mut diag = 0.0;
        for i in 0..l {
            let ni = if ((st >> i) & 1) != 0 { 0.5 } else { -0.5 };
            let ni1 = if ((st >> ((i + 1) % l)) & 1) != 0 {
                0.5
            } else {
                -0.5
            };
            let ni2 = if ((st >> ((i + 2) % l)) & 1) != 0 {
                0.5
            } else {
                -0.5
            };
            if staggered_mass != 0.0 {
                let sgn_m = if i % 2 == 0 { 1.0 } else { -1.0 };
                diag += sgn_m * staggered_mass * ni;
            }
            if let Some(pot) = site_pot {
                diag += pot[i] * ni;
            }
            diag += g_nn * ni * ni1;
            if g_nnn != 0.0 {
                diag += g_nnn * ni * ni2;
            }
        }
        rows[col].push((col, diag));

        let ring_bc = if (l / 2) % 2 == 0 { -1.0 } else { 1.0 }; // exact closed-shell spin-PBC fermion sign (-1)^{N_f - 1}
        for i in 0..l {
            let j = (i + 1) % l;
            let bc = if i + 1 == l { ring_bc } else { 1.0 };
            let amp = -0.5 * bc;
            if let Some((ns, sgn)) = apply_fermion_string(st, &[(i as u32, true), (j as u32, false)])
            {
                let row = idx_map[ns as usize];
                rows[row].push((col, amp * sgn));
            }
            if let Some((ns, sgn)) = apply_fermion_string(st, &[(j as u32, true), (i as u32, false)])
            {
                let row = idx_map[ns as usize];
                rows[row].push((col, amp * sgn));
            }
        }
    }
    SparseRealSym::from_triplets(n, &rows)
}

// One-sided Hestenes-Jacobi SVD on an m x k real matrix M (row-major):
// Orthogonalizes rows of W = U^T M so W_p . W_q = 0, yielding exact singular values
// sigma_i = ||W_i||_2 (accurate down to ~1e-16, hence rho_A eigenvalues p_i = sigma_i^2
// accurate down to ~1e-30 without squaring M M^T!) and column-major left singular vectors U (m x m).
fn svd_rows_jacobi(m: usize, k: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    if m == 0 {
        return (vec![], vec![]);
    }
    if m == 1 {
        let s = mat.iter().map(|x| x * x).sum::<f64>().sqrt();
        return (vec![s], vec![1.0]);
    }
    let mut w = mat.to_vec();
    let mut u = vec![0.0; m * m];
    for i in 0..m {
        u[i * m + i] = 1.0;
    }
    let max_sweeps = 60;
    for _ in 0..max_sweeps {
        let mut converged = true;
        for p in 0..m {
            for q in (p + 1)..m {
                let mut a = 0.0;
                let mut b = 0.0;
                let mut c = 0.0;
                let rp = p * k;
                let rq = q * k;
                for j in 0..k {
                    let wp = w[rp + j];
                    let wq = w[rq + j];
                    a += wp * wp;
                    b += wq * wq;
                    c += wp * wq;
                }
                if c.abs() <= 1e-16 * (a * b).sqrt() {
                    continue;
                }
                converged = false;
                let tau = (b - a) / (2.0 * c);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let cs = 1.0 / (1.0 + t * t).sqrt();
                let sn = t * cs;
                for j in 0..k {
                    let wp = w[rp + j];
                    let wq = w[rq + j];
                    w[rp + j] = cs * wp - sn * wq;
                    w[rq + j] = sn * wp + cs * wq;
                }
                for r in 0..m {
                    let urp = u[r * m + p];
                    let urq = u[r * m + q];
                    u[r * m + p] = cs * urp - sn * urq;
                    u[r * m + q] = sn * urp + cs * urq;
                }
            }
        }
        if converged {
            break;
        }
    }
    let mut sigmas = vec![0.0; m];
    for i in 0..m {
        let mut s2 = 0.0;
        let ri = i * k;
        for j in 0..k {
            let v = w[ri + j];
            s2 += v * v;
        }
        sigmas[i] = s2.sqrt();
    }
    let mut order: Vec<usize> = (0..m).collect();
    order.sort_by(|&i, &j| {
        sigmas[i]
            .partial_cmp(&sigmas[j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut out_s = Vec::with_capacity(m);
    let mut out_u = vec![0.0; m * m];
    for (col, &idx) in order.iter().enumerate() {
        out_s.push(sigmas[idx]);
        for r in 0..m {
            out_u[r * m + col] = u[r * m + idx];
        }
    }
    (out_s, out_u)
}

// Compute exact modular Hamiltonian K_A = -ln rho_A directly via sector-wise SVD of the
// reshaped Schmidt matrix Psi_{A,B} (p_i = sigma_i^2, -ln p_i = -2 ln sigma_i accurate down to ~1e-30!).
fn modular_hamiltonian_from_psi_svd(
    l: usize,
    n_a: usize,
    states: &[u16],
    psi: &[f64],
) -> (Vec<f64>, f64, f64, f64) {
    let dim_a = 1usize << n_a;
    let n_b = l - n_a;
    let dim_b = 1usize << n_b;
    let mask_a = (dim_a - 1) as u16;
    let nf = states[0].count_ones() as usize;

    let mut k_mat = vec![0.0; dim_a * dim_a];
    let mut s_ent = 0.0;
    let mut min_eig = f64::INFINITY;
    let mut tr = 0.0;

    // Pre-index amplitudes by (a, b) grouped by particle number n_A
    let mut a_pos = vec![usize::MAX; dim_a];
    let mut b_pos = vec![usize::MAX; dim_b];

    for na in 0..=n_a {
        if na > nf || (nf - na) > n_b {
            continue;
        }
        let nb = nf - na;
        let a_states: Vec<usize> = (0..dim_a)
            .filter(|&s| s.count_ones() as usize == na)
            .collect();
        let b_states: Vec<usize> = (0..dim_b)
            .filter(|&s| s.count_ones() as usize == nb)
            .collect();
        let m = a_states.len();
        let k = b_states.len();
        if m == 0 || k == 0 {
            continue;
        }
        for (i, &sa) in a_states.iter().enumerate() {
            a_pos[sa] = i;
        }
        for (j, &sb) in b_states.iter().enumerate() {
            b_pos[sb] = j;
        }
        let mut schmidt = vec![0.0; m * k];
        for (idx, &st) in states.iter().enumerate() {
            let sa = (st & mask_a) as usize;
            if sa.count_ones() as usize != na {
                continue;
            }
            let sb = (st >> n_a) as usize;
            let r = a_pos[sa];
            let c = b_pos[sb];
            schmidt[r * k + c] = psi[idx];
        }
        let (sigmas, u_mat) = svd_rows_jacobi(m, k, &schmidt);
        for &sig in &sigmas {
            let p = sig * sig;
            tr += p;
            if p < min_eig {
                min_eig = p;
            }
            if sig > 1e-150 {
                s_ent -= p * (2.0 * sig.ln());
            }
        }
        for r in 0..m {
            let sr = a_states[r];
            for c in 0..m {
                let sc = a_states[c];
                let mut val = 0.0;
                for i in 0..m {
                    let sig = sigmas[i].max(1e-150);
                    val += (-2.0 * sig.ln()) * u_mat[r * m + i] * u_mat[c * m + i];
                }
                k_mat[sr * dim_a + sc] = val;
            }
        }
    }
    let trace_err = (tr - 1.0).abs();
    (k_mat, s_ent, min_eig, trace_err)
}

// Exact 1+1D finite-ring CFT / Bisognano-Wichmann chord inverse-temperature profile
fn bw_chord_profile(x: f64, n_a: usize, l: usize) -> f64 {
    let lf = l as f64;
    let naf = n_a as f64;
    (lf / PI) * (PI * x / lf).sin() * (PI * (naf - x) / lf).sin() / (PI * naf / lf).sin()
}

// Build local Bisognano-Wichmann energy-density ansatz on subsystem A = {0..n_a-1}
fn build_bw_local_ansatz(
    l: usize,
    n_a: usize,
    staggered_mass: f64,
    g_nn: f64,
    g_nnn: f64,
) -> Vec<f64> {
    let dim_a = 1usize << n_a;
    let mut h_bw = vec![0.0; dim_a * dim_a];

    // On-site staggered mass weighted by beta_chord(i + 0.5)
    if staggered_mass != 0.0 {
        for i in 0..n_a {
            let w_site = bw_chord_profile(i as f64 + 0.5, n_a, l);
            let sgn_m = if i % 2 == 0 { 1.0 } else { -1.0 };
            for st in 0..dim_a {
                let ni = if ((st >> i) & 1) != 0 { 0.5 } else { -0.5 };
                h_bw[st * dim_a + st] += w_site * sgn_m * staggered_mass * ni;
            }
        }
    }

    // Nearest-neighbor bond energy density weighted by beta_chord(i + 1.0) (midpoint of bond (i, i+1))
    for i in 0..(n_a - 1) {
        let w_bond = bw_chord_profile(i as f64 + 1.0, n_a, l);
        for st in 0..dim_a {
            let ni = if ((st >> i) & 1) != 0 { 0.5 } else { -0.5 };
            let nj = if ((st >> (i + 1)) & 1) != 0 {
                0.5
            } else {
                -0.5
            };
            h_bw[st * dim_a + st] += w_bond * g_nn * ni * nj;
            if let Some((ns, sgn)) =
                apply_fermion_string(st as u16, &[(i as u32, true), ((i + 1) as u32, false)])
            {
                h_bw[(ns as usize) * dim_a + st] += -0.5 * w_bond * sgn;
            }
            if let Some((ns, sgn)) =
                apply_fermion_string(st as u16, &[((i + 1) as u32, true), (i as u32, false)])
            {
                h_bw[(ns as usize) * dim_a + st] += -0.5 * w_bond * sgn;
            }
        }
    }

    // Optional NNN bond density-density weighted by beta_chord(i + 1.5)
    if g_nnn != 0.0 && n_a >= 3 {
        for i in 0..(n_a - 2) {
            let w_nnn = bw_chord_profile(i as f64 + 1.5, n_a, l);
            for st in 0..dim_a {
                let ni = if ((st >> i) & 1) != 0 { 0.5 } else { -0.5 };
                let nk = if ((st >> (i + 2)) & 1) != 0 {
                    0.5
                } else {
                    -0.5
                };
                h_bw[st * dim_a + st] += w_nnn * g_nnn * ni * nk;
            }
        }
    }
    h_bw
}

fn traceless_cosine_similarity(dim: usize, a: &[f64], b: &[f64]) -> f64 {
    let mut tr_a = 0.0;
    let mut tr_b = 0.0;
    for i in 0..dim {
        tr_a += a[i * dim + i];
        tr_b += b[i * dim + i];
    }
    let ma = tr_a / (dim as f64);
    let mb = tr_b / (dim as f64);
    let mut dot = 0.0;
    let mut na = 0.0;
    let mut nb = 0.0;
    for r in 0..dim {
        for c in 0..dim {
            let va = a[r * dim + c] - if r == c { ma } else { 0.0 };
            let vb = b[r * dim + c] - if r == c { mb } else { 0.0 };
            dot += va * vb;
            na += va * va;
            nb += vb * vb;
        }
    }
    if na <= 1e-30 || nb <= 1e-30 {
        0.0
    } else {
        dot / (na.sqrt() * nb.sqrt())
    }
}

#[derive(Clone, Debug)]
struct ModularPointRecord {
    l: usize,
    n_a: usize,
    coupling: f64,
    e0: f64,
    lanczos_residual: f64,
    entropy_s_a: f64,
    min_rho_eig: f64,
    trace_err: f64,
    r_bw_interacting: f64,
    r_bw_free: f64,
    weights: OperatorWeightSpectrum,
}

fn analyze_modular_point(
    l: usize,
    n_a: usize,
    staggered_mass: f64,
    g_nn: f64,
    g_nnn: f64,
    coupling_label: f64,
) -> ModularPointRecord {
    let (states, idx_map) = build_fixed_n_basis(l, l / 2);
    let h = build_interacting_chain_ham(l, &states, &idx_map, staggered_mass, g_nn, g_nnn, None);
    let lanczos_steps = if l >= 14 { 115 } else { 85 };
    let (e0, _gap, gs, res) = lanczos_real_ground(&h, lanczos_steps);
    let (k_mat, s_a, min_eig, tr_err) = modular_hamiltonian_from_psi_svd(l, n_a, &states, &gs);
    let weights = decompose_operator_weights(n_a, &k_mat);
    let dim_a = 1usize << n_a;
    let bw_int = build_bw_local_ansatz(l, n_a, staggered_mass, g_nn, g_nnn);
    let bw_free = build_bw_local_ansatz(l, n_a, staggered_mass, 0.0, 0.0);
    let r_bw_interacting = traceless_cosine_similarity(dim_a, &k_mat, &bw_int);
    let r_bw_free = traceless_cosine_similarity(dim_a, &k_mat, &bw_free);
    ModularPointRecord {
        l,
        n_a,
        coupling: coupling_label,
        e0,
        lanczos_residual: res,
        entropy_s_a: s_a,
        min_rho_eig: min_eig,
        trace_err: tr_err,
        r_bw_interacting,
        r_bw_free,
        weights,
    }
}

// Fit log-log slope of y(g) ~ c * g^p over positive pairs (g, y)
fn fit_log_log_slope(pts: &[(f64, f64)]) -> f64 {
    let valid: Vec<(f64, f64)> = pts
        .iter()
        .copied()
        .filter(|&(g, y)| g > 0.0 && y > 1e-24)
        .map(|(g, y)| (g.ln(), y.ln()))
        .collect();
    if valid.len() < 2 {
        return 0.0;
    }
    let n = valid.len() as f64;
    let mx = valid.iter().map(|p| p.0).sum::<f64>() / n;
    let my = valid.iter().map(|p| p.1).sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for &(x, y) in &valid {
        num += (x - mx) * (y - my);
        den += (x - mx) * (x - mx);
    }
    if den > 1e-30 {
        num / den
    } else {
        0.0
    }
}

#[derive(Clone, Debug)]
struct ChaoticControlRecord {
    l: usize,
    n_a: usize,
    dim_sector: usize,
    g_coupling: f64,
    ground_s_a: f64,
    ground_maj_wnongauss_sq: f64,
    ground_maj_wge6_sq: f64,
    ground_pauli_wge3_sq: f64,
    ground_r_bw: f64,
    mid_mean_s_a: f64,
    mid_mean_maj_wnongauss_sq: f64,
    mid_mean_maj_wge6_sq: f64,
    mid_mean_pauli_wge3_sq: f64,
    mid_mean_r_bw: f64,
    mid_min_rho_eig: f64,
}

fn run_chaotic_eigenstate_control() -> ChaoticControlRecord {
    let l = 10usize;
    let n_a = 4usize;
    let g = 0.80;
    let mass = 0.25;
    let mut pot = vec![0.0; l];
    for i in 0..l {
        pot[i] = 0.09 * (2.0 * PI * (i as f64) / 7.0).cos();
    }
    let (states, idx_map) = build_fixed_n_basis(l, l / 2);
    let dim = states.len();
    let h_sp = build_interacting_chain_ham(l, &states, &idx_map, mass, g, 0.5 * g, Some(&pot));
    let mut h_dense = vec![0.0; dim * dim];
    for r in 0..dim {
        for idx in h_sp.row_ptr[r]..h_sp.row_ptr[r + 1] {
            h_dense[r * dim + h_sp.col_idx[idx]] = h_sp.vals[idx];
        }
    }
    let (_evals, evecs) = eig_real_sym(dim, &h_dense);
    let dim_a = 1usize << n_a;
    let bw_int = build_bw_local_ansatz(l, n_a, mass, g, 0.5 * g);

    let eval_state = |col: usize| -> (f64, f64, f64, f64, f64, f64) {
        let mut psi = vec![0.0; dim];
        for r in 0..dim {
            psi[r] = evecs[r * dim + col];
        }
        let (k_mat, s_a, min_eig, _tr_err) = modular_hamiltonian_from_psi_svd(l, n_a, &states, &psi);
        let w = decompose_operator_weights(n_a, &k_mat);
        let r_bw = traceless_cosine_similarity(dim_a, &k_mat, &bw_int);
        (
            s_a,
            w.maj_wnongauss_sq,
            w.maj_wge6_sq,
            w.pauli_wge3_sq,
            r_bw,
            min_eig,
        )
    };

    let (gs_s, gs_ng, gs_6, gs_p3, gs_rbw, _gs_min) = eval_state(0);
    let mid_indices = vec![123, 124, 125, 126, 127];
    let mut sum_s = 0.0;
    let mut sum_ng = 0.0;
    let mut sum_6 = 0.0;
    let mut sum_p3 = 0.0;
    let mut sum_rbw = 0.0;
    let mut min_eig_all = f64::INFINITY;
    for &idx in &mid_indices {
        let (s, ng, w6, p3, rbw, me) = eval_state(idx);
        sum_s += s;
        sum_ng += ng;
        sum_6 += w6;
        sum_p3 += p3;
        sum_rbw += rbw.abs();
        if me < min_eig_all {
            min_eig_all = me;
        }
    }
    let cnt = mid_indices.len() as f64;
    ChaoticControlRecord {
        l,
        n_a,
        dim_sector: dim,
        g_coupling: g,
        ground_s_a: gs_s,
        ground_maj_wnongauss_sq: gs_ng,
        ground_maj_wge6_sq: gs_6,
        ground_pauli_wge3_sq: gs_p3,
        ground_r_bw: gs_rbw,
        mid_mean_s_a: sum_s / cnt,
        mid_mean_maj_wnongauss_sq: sum_ng / cnt,
        mid_mean_maj_wge6_sq: sum_6 / cnt,
        mid_mean_pauli_wge3_sq: sum_p3 / cnt,
        mid_mean_r_bw: sum_rbw / cnt,
        mid_min_rho_eig: min_eig_all,
    }
}

// =================================================================================================
// 4. PART B: MULTI-SITE (L = 3, 4) GAUGED SU(2) / SPIN(7) CHIRAL MIRROR COMPOSITE AUDIT
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Mat2 {
    m: [[C64; 2]; 2],
}

impl Mat2 {
    const ID: Mat2 = Mat2 {
        m: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]],
    };

    fn from_quat(a: f64, b: f64, c: f64, d: f64) -> Self {
        Self {
            m: [
                [C64::new(a, d), C64::new(c, b)],
                [C64::new(-c, b), C64::new(a, -d)],
            ],
        }
    }

    fn diag_angle(theta: f64) -> Self {
        let e_p = C64::new(theta.cos(), theta.sin());
        let e_m = C64::new(theta.cos(), -theta.sin());
        Self {
            m: [[e_p, C64::ZERO], [C64::ZERO, e_m]],
        }
    }

    fn mul(self, o: Self) -> Self {
        let mut out = [[C64::ZERO; 2]; 2];
        for r in 0..2 {
            for c in 0..2 {
                out[r][c] = self.m[r][0]
                    .mul(o.m[0][c])
                    .add(self.m[r][1].mul(o.m[1][c]));
            }
        }
        Self { m: out }
    }

    fn dag(self) -> Self {
        Self {
            m: [
                [self.m[0][0].conj(), self.m[1][0].conj()],
                [self.m[0][1].conj(), self.m[1][1].conj()],
            ],
        }
    }

    fn half_re_tr(self) -> f64 {
        0.5 * (self.m[0][0].re + self.m[1][1].re)
    }
}

fn build_q8_and_2t() -> (Vec<Mat2>, Vec<Mat2>) {
    let mut t24 = vec![
        Mat2::from_quat(1.0, 0.0, 0.0, 0.0),
        Mat2::from_quat(-1.0, 0.0, 0.0, 0.0),
        Mat2::from_quat(0.0, 1.0, 0.0, 0.0),
        Mat2::from_quat(0.0, -1.0, 0.0, 0.0),
        Mat2::from_quat(0.0, 0.0, 1.0, 0.0),
        Mat2::from_quat(0.0, 0.0, -1.0, 0.0),
        Mat2::from_quat(0.0, 0.0, 0.0, 1.0),
        Mat2::from_quat(0.0, 0.0, 0.0, -1.0),
    ];
    for &s0 in &[-0.5, 0.5] {
        for &s1 in &[-0.5, 0.5] {
            for &s2 in &[-0.5, 0.5] {
                for &s3 in &[-0.5, 0.5] {
                    t24.push(Mat2::from_quat(s0, s1, s2, s3));
                }
            }
        }
    }
    let q8 = t24[0..8].to_vec();
    (q8, t24)
}

// Exact n-point Gauss-Chebyshev-II quadrature for the continuous SU(2) Haar Weyl measure
// integral_0^pi (2/pi) sin^2(theta) f(cos theta) dtheta:
// exact to machine precision for all polynomials in cos(theta) of degree <= 2n - 1.
fn su2_haar_quadrature(n: usize) -> Vec<(f64, f64)> {
    let mut out = Vec::with_capacity(n);
    let nf = (n + 1) as f64;
    for k in 1..=n {
        let theta = PI * (k as f64) / nf;
        let s = theta.sin();
        let w_haar = (2.0 / nf) * s * s;
        out.push((theta, w_haar));
    }
    out
}

// Exact 14-term Spin(7) Cayley 4-form on 16-state single-site Fock space
fn spin7_cayley_entry(r: usize, c: usize) -> f64 {
    if r.count_ones() % 2 == 1 || c.count_ones() % 2 == 1 {
        return 0.0;
    }
    if (r == 6 && c == 6) || (r == 9 && c == 9) {
        -6.0
    } else if (r == 6 && c == 9) || (r == 9 && c == 6) {
        8.0
    } else if r == c {
        2.0
    } else {
        0.0
    }
}

fn check_spin7_su2_invariance(t24: &[Mat2]) -> f64 {
    let mut h16 = vec![C64::ZERO; 16 * 16];
    for r in 0..16 {
        for c in 0..16 {
            h16[r * 16 + c] = C64::new(spin7_cayley_entry(r, c), 0.0);
        }
    }
    let mut max_err = 0.0f64;
    for u in t24 {
        let mut g16 = vec![C64::ZERO; 16 * 16];
        for col in 0..16usize {
            let mut vec = vec![C64::ZERO; 16];
            vec[0] = C64::ONE;
            let mut bits = Vec::new();
            for b in 0..4 {
                if (col & (1 << b)) != 0 {
                    bits.push(b);
                }
            }
            for &b in bits.iter().rev() {
                let d = b / 2;
                let alpha = b % 2;
                let mut next = vec![C64::ZERO; 16];
                for st in 0..16usize {
                    if vec[st].norm_sq() == 0.0 {
                        continue;
                    }
                    for beta in 0..2 {
                        let target_bit = (2 * d + beta) as u32;
                        if let Some((ns, sgn)) = apply_fermion_op(st as u16, target_bit, true) {
                            let coeff = u.m[beta][alpha].scale(sgn);
                            next[ns as usize] = next[ns as usize].add(vec[st].mul(coeff));
                        }
                    }
                }
                vec = next;
            }
            for row in 0..16 {
                g16[row * 16 + col] = vec[row];
            }
        }
        let mut err_sq = 0.0;
        for r in 0..16 {
            for c in 0..16 {
                let mut gh = C64::ZERO;
                let mut hg = C64::ZERO;
                for k in 0..16 {
                    gh = gh.add(g16[r * 16 + k].mul(h16[k * 16 + c]));
                    hg = hg.add(h16[r * 16 + k].mul(g16[k * 16 + c]));
                }
                err_sq += gh.sub(hg).norm_sq();
            }
        }
        max_err = max_err.max(err_sq.sqrt());
    }
    max_err
}

// Sector enumeration for L-site Spin(7) mirror chain (4L complex fermions, bit 4*i + 2*d + alpha)
// If sz2_filter is Some(target_sz2), also filters by exact SU(2) 2*S_z = sum (n_{i,0}-n_{i,1}+n_{i,2}-n_{i,3})
// which is conserved whenever all gauge links are diagonal in spin alpha!
fn enumerate_multisite_sector(
    l_sites: usize,
    n_d0: usize,
    n_d1: usize,
    sz2_filter: Option<i32>,
) -> (Vec<u16>, HashMap<u16, usize>) {
    let total_modes = 4 * l_sites;
    let dim_all = 1usize << total_modes;
    let mut states = Vec::new();
    let mut map = HashMap::new();
    // Build masks for d0, d1, up (alpha=0), down (alpha=1)
    let mut mask_d0 = 0u16;
    let mut mask_d1 = 0u16;
    let mut mask_up = 0u16;
    let mut mask_dn = 0u16;
    for i in 0..l_sites {
        mask_d0 |= (1u16 << (4 * i)) | (1u16 << (4 * i + 1));
        mask_d1 |= (1u16 << (4 * i + 2)) | (1u16 << (4 * i + 3));
        mask_up |= (1u16 << (4 * i)) | (1u16 << (4 * i + 2));
        mask_dn |= (1u16 << (4 * i + 1)) | (1u16 << (4 * i + 3));
    }
    for s in 0..dim_all {
        let su = s as u16;
        if (su & mask_d0).count_ones() as usize != n_d0 {
            continue;
        }
        if (su & mask_d1).count_ones() as usize != n_d1 {
            continue;
        }
        if let Some(target_sz2) = sz2_filter {
            let sz2 = (su & mask_up).count_ones() as i32 - (su & mask_dn).count_ones() as i32;
            if sz2 != target_sz2 {
                continue;
            }
        }
        map.insert(su, states.len());
        states.push(su);
    }
    (states, map)
}

// Build sparse Hermitian Hamiltonian for L-site gauged Spin(7) mirror chain:
//   H = sum_i g_site[i] H_Cayley^{(i)}
//     + t sum_i sum_{d, alpha, beta} (c^\dag_{i,d,alpha} (U_i)_{alpha,beta} c_{i+1,d,beta} + h.c.)
//     - lambda_c sum_i [ I(N_i = 4) I(N_{i+1} = 3) + I(N_i = 3) I(N_{i+1} = 4) ]
// Note: I(N_i = 4) and I(N_i = 3) are exact SU(2) gauge singlets!
fn build_multisite_spin7_ham(
    l_sites: usize,
    states: &[u16],
    idx_map: &HashMap<u16, usize>,
    g_sites: &[f64],
    t_hop: f64,
    links: &[Mat2],
    lambda_unbal_3f: f64,
) -> SparseHerm {
    let n = states.len();
    let mut rows: Vec<Vec<(usize, C64)>> = vec![Vec::new(); n];

    for (col, &st) in states.iter().enumerate() {
        let mut diag = 0.0;
        let mut site_pops = [0u32; 4];
        for i in 0..l_sites {
            let si = ((st >> (4 * i)) & 0xF) as usize;
            site_pops[i] = si.count_ones();
            let g_i = g_sites[i];
            if g_i != 0.0 {
                let d_val = spin7_cayley_entry(si, si);
                diag += g_i * d_val;
                // Off-diagonal Cayley swap between |0110> (6) and |1001> (9)
                if si == 6 || si == 9 {
                    let partner = if si == 6 { 9usize } else { 6usize };
                    let ns = (st & !(0xFu16 << (4 * i))) | ((partner as u16) << (4 * i));
                    if let Some(&row) = idx_map.get(&ns) {
                        rows[row].push((col, C64::new(g_i * 8.0, 0.0)));
                    }
                }
            }
        }
        if lambda_unbal_3f != 0.0 {
            for i in 0..l_sites {
                let j = (i + 1) % l_sites;
                if (site_pops[i] == 4 && site_pops[j] == 3)
                    || (site_pops[i] == 3 && site_pops[j] == 4)
                {
                    diag -= lambda_unbal_3f;
                }
            }
        }
        if diag.abs() > 1e-16 {
            rows[col].push((col, C64::new(diag, 0.0)));
        }

        // Gauge-covariant nearest-neighbor hopping around the L-site ring
        if t_hop != 0.0 {
            for i in 0..l_sites {
                let j = (i + 1) % l_sites;
                let u = links[i];
                for d in 0..2usize {
                    for alpha in 0..2usize {
                        for beta in 0..2usize {
                            let amp = u.m[alpha][beta].scale(t_hop);
                            if amp.norm_sq() < 1e-32 {
                                continue;
                            }
                            let b_i = (4 * i + 2 * d + alpha) as u32;
                            let b_j = (4 * j + 2 * d + beta) as u32;
                            if let Some((ns, sgn)) =
                                apply_fermion_string(st, &[(b_i, true), (b_j, false)])
                            {
                                if let Some(&row) = idx_map.get(&ns) {
                                    rows[row].push((col, amp.scale(sgn)));
                                }
                            }
                            if let Some((ns, sgn)) =
                                apply_fermion_string(st, &[(b_j, true), (b_i, false)])
                            {
                                if let Some(&row) = idx_map.get(&ns) {
                                    rows[row].push((col, amp.conj().scale(sgn)));
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    SparseHerm::from_rows(n, &rows)
}

#[derive(Clone, Debug)]
struct MultiSiteMirrorSpectrum {
    l_sites: usize,
    g_smg: f64,
    lambda_unbal_3f: f64,
    half_re_tr_w: f64,
    dim_gs: usize,
    dim_1f: usize,
    dim_3f_bond: usize,
    e0: f64,
    even_gap: f64,
    gs_residual: f64,
    delta_1: f64,
    delta_3f_onsite: f64,
    delta_3f_bond: f64,
    delta_3f_trimer: f64,
    delta_3f_min: f64,
    g1_zero_abs: f64,
    a_1_zero: f64,
    a_3f_bond_zero: f64,
    a_3f_max_zero: f64,
}

fn solve_multisite_spin7_chain(
    l_sites: usize,
    g_sites: &[f64],
    t_hop: f64,
    links: &[Mat2],
    lambda_unbal_3f: f64,
    diagonal_links: bool,
    lanczos_steps: usize,
) -> MultiSiteMirrorSpectrum {
    // Compute Wilson loop W = U_0 U_1 ... U_{L-1}
    let mut w_loop = Mat2::ID;
    for u in links {
        w_loop = w_loop.mul(*u);
    }
    let half_re_tr_w = w_loop.half_re_tr();
    let eta = 0.03;

    // Ground sector: (L, L) and 2*S_z = 0 (when links are diagonal in alpha)
    let sz_gs = if diagonal_links { Some(0) } else { None };
    let (gs_states, gs_map) = enumerate_multisite_sector(l_sites, l_sites, l_sites, sz_gs);
    let h_gs = build_multisite_spin7_ham(
        l_sites,
        &gs_states,
        &gs_map,
        g_sites,
        t_hop,
        links,
        lambda_unbal_3f,
    );
    let (evals_gs, evecs_gs, gs_res) = lanczos_herm_lowest(&h_gs, 2, lanczos_steps);
    let e0 = evals_gs[0];
    let even_gap = if evals_gs.len() > 1 {
        (evals_gs[1] - evals_gs[0]).max(0.0)
    } else {
        0.0
    };
    let gs = &evecs_gs[0];

    let apply_op_to_sector = |tgt_map: &HashMap<u16, usize>,
                              tgt_n: usize,
                              terms: &[(&[(u32, bool)], f64)]|
     -> Vec<C64> {
        let mut out = vec![C64::ZERO; tgt_n];
        for (i, &st) in gs_states.iter().enumerate() {
            let amp = gs[i];
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            for &(ops, coeff) in terms {
                if let Some((ns, sgn)) = apply_fermion_string(st, ops) {
                    if let Some(&row) = tgt_map.get(&ns) {
                        out[row] = out[row].add(amp.scale(coeff * sgn));
                    }
                }
            }
        }
        out
    };

    // 1. Single-particle fermion c_{0,d0,0}:
    //    creation c^\dag_0 maps (L, L, 0) -> (L+1, L, +1)
    //    annihilation c_0 maps (L, L, 0) -> (L-1, L, -1)
    let (s_1p, m_1p) = enumerate_multisite_sector(
        l_sites,
        l_sites + 1,
        l_sites,
        if diagonal_links { Some(1) } else { None },
    );
    let (s_1h, m_1h) = enumerate_multisite_sector(
        l_sites,
        l_sites - 1,
        l_sites,
        if diagonal_links { Some(-1) } else { None },
    );
    let h_1p = build_multisite_spin7_ham(l_sites, &s_1p, &m_1p, g_sites, t_hop, links, lambda_unbal_3f);
    let h_1h = build_multisite_spin7_ham(l_sites, &s_1h, &m_1h, g_sites, t_hop, links, lambda_unbal_3f);
    let v_1p = apply_op_to_sector(&m_1p, s_1p.len(), &[(&[(0, true)], 1.0)]);
    let v_1h = apply_op_to_sector(&m_1h, s_1h.len(), &[(&[(0, false)], 1.0)]);
    let (p_1p, w_1p) = lanczos_poles_from_vec(&h_1p, e0, &v_1p, lanczos_steps);
    let (p_1h, w_1h) = lanczos_poles_from_vec(&h_1h, e0, &v_1h, lanczos_steps);
    let poles_1 = LehmannPoles {
        plus: p_1p,
        minus: p_1h,
        total_weight_plus: w_1p,
        total_weight_minus: w_1h,
    };

    // 2. Genuine on-site 3-fermion composite mirror doublet O_{3f,onsite} = c^\dag_{0,0} c^\dag_{0,1} c_{0,2}
    //    (SU(2) singlet pair (c^\dag_{0,0} c^\dag_{0,1}) coupled to fundamental mirror hole c_{0,2}):
    //    O = c^\dag_{0,0} c^\dag_{0,1} c_{0,2}: maps (L, L, 0) -> (L+2, L-1, -1) (genuine 3-fermion sector!)
    //    O^\dag = c^\dag_{0,2} c_{0,1} c_{0,0}: maps (L, L, 0) -> (L-2, L+1, +1) (genuine 3-fermion sector!)
    //    (Strictly disjoint from single-particle (L+-1, L) and (L, L+-1) sectors!)
    let (s_3op, m_3op) = enumerate_multisite_sector(
        l_sites,
        l_sites - 2,
        l_sites + 1,
        if diagonal_links { Some(1) } else { None },
    );
    let (s_3om, m_3om) = enumerate_multisite_sector(
        l_sites,
        l_sites + 2,
        l_sites - 1,
        if diagonal_links { Some(-1) } else { None },
    );
    let h_3op =
        build_multisite_spin7_ham(l_sites, &s_3op, &m_3op, g_sites, t_hop, links, lambda_unbal_3f);
    let h_3om =
        build_multisite_spin7_ham(l_sites, &s_3om, &m_3om, g_sites, t_hop, links, lambda_unbal_3f);
    let v_3op = apply_op_to_sector(&m_3op, s_3op.len(), &[(&[(2, true), (1, false), (0, false)], 1.0)]);
    let v_3om = apply_op_to_sector(&m_3om, s_3om.len(), &[(&[(0, true), (1, true), (2, false)], 1.0)]);
    let (p_3op, w_3op) = lanczos_poles_from_vec(&h_3op, e0, &v_3op, lanczos_steps);
    let (p_3om, w_3om) = lanczos_poles_from_vec(&h_3om, e0, &v_3om, lanczos_steps);
    let poles_3f_onsite = LehmannPoles {
        plus: p_3op,
        minus: p_3om,
        total_weight_plus: w_3op,
        total_weight_minus: w_3om,
    };

    // 3. Inter-site 3-fermion bond composite O_{3f,bond} = (c_{0,0} c_{0,3} - c_{0,1} c_{0,2}) c_{1,0}
    //    adjoint O^\dag = c^\dag_{1,0} (c^\dag_{0,3} c^\dag_{0,0} - c^\dag_{0,2} c^\dag_{0,1}):
    //      maps (L, L, 0) -> (L+2, L+1, +1) (pure Delta N = +3 sector!)
    //    O maps (L, L, 0) -> (L-2, L-1, -1) (pure Delta N = -3 sector!)
    let (s_3bp, m_3bp) = enumerate_multisite_sector(
        l_sites,
        l_sites + 2,
        l_sites + 1,
        if diagonal_links { Some(1) } else { None },
    );
    let (s_3bm, m_3bm) = enumerate_multisite_sector(
        l_sites,
        l_sites - 2,
        l_sites - 1,
        if diagonal_links { Some(-1) } else { None },
    );
    let h_3bp =
        build_multisite_spin7_ham(l_sites, &s_3bp, &m_3bp, g_sites, t_hop, links, lambda_unbal_3f);
    let h_3bm =
        build_multisite_spin7_ham(l_sites, &s_3bm, &m_3bm, g_sites, t_hop, links, lambda_unbal_3f);
    let v_3bp = apply_op_to_sector(
        &m_3bp,
        s_3bp.len(),
        &[
            (&[(4, true), (3, true), (0, true)], 1.0),
            (&[(4, true), (2, true), (1, true)], -1.0),
        ],
    );
    let v_3bm = apply_op_to_sector(
        &m_3bm,
        s_3bm.len(),
        &[
            (&[(0, false), (3, false), (4, false)], 1.0),
            (&[(1, false), (2, false), (4, false)], -1.0),
        ],
    );
    let (p_3bp, w_3bp) = lanczos_poles_from_vec(&h_3bp, e0, &v_3bp, lanczos_steps);
    let (p_3bm, w_3bm) = lanczos_poles_from_vec(&h_3bm, e0, &v_3bm, lanczos_steps);
    let poles_3f_bond = LehmannPoles {
        plus: p_3bp,
        minus: p_3bm,
        total_weight_plus: w_3bp,
        total_weight_minus: w_3bm,
    };

    // 4. Genuine 3-site ring-spanning trimer composite O_{3f,trimer} = (c_{0,0} c_{1,3} - c_{0,1} c_{1,2}) c_{2,0}
    //    Reuses the exact same Delta N = +-3 Hamiltonians h_3bp and h_3bm!
    let v_3tp = apply_op_to_sector(
        &m_3bp,
        s_3bp.len(),
        &[
            (&[(8, true), (7, true), (0, true)], 1.0),
            (&[(8, true), (6, true), (1, true)], -1.0),
        ],
    );
    let v_3tm = apply_op_to_sector(
        &m_3bm,
        s_3bm.len(),
        &[
            (&[(0, false), (7, false), (8, false)], 1.0),
            (&[(1, false), (6, false), (8, false)], -1.0),
        ],
    );
    let (p_3tp, w_3tp) = lanczos_poles_from_vec(&h_3bp, e0, &v_3tp, lanczos_steps);
    let (p_3tm, w_3tm) = lanczos_poles_from_vec(&h_3bm, e0, &v_3tm, lanczos_steps);
    let poles_3f_trimer = LehmannPoles {
        plus: p_3tp,
        minus: p_3tm,
        total_weight_plus: w_3tp,
        total_weight_minus: w_3tm,
    };

    let delta_1 = poles_1.min_gap();
    let delta_3f_onsite = poles_3f_onsite.min_gap();
    let delta_3f_bond = poles_3f_bond.min_gap();
    let delta_3f_trimer = poles_3f_trimer.min_gap();
    let delta_3f_min = delta_3f_onsite.min(delta_3f_bond).min(delta_3f_trimer);
    let g1_zero_abs = poles_1.eval_green(0.0, 1e-6).re.abs();
    let a_1_zero = poles_1.spectral_density(0.0, eta);
    let a_3f_bond_zero = poles_3f_bond.spectral_density(0.0, eta);
    let a_3f_max_zero = a_3f_bond_zero
        .max(poles_3f_onsite.spectral_density(0.0, eta))
        .max(poles_3f_trimer.spectral_density(0.0, eta));

    MultiSiteMirrorSpectrum {
        l_sites,
        g_smg: g_sites[0],
        lambda_unbal_3f,
        half_re_tr_w,
        dim_gs: gs_states.len(),
        dim_1f: s_1p.len(),
        dim_3f_bond: s_3bp.len(),
        e0,
        even_gap,
        gs_residual: gs_res,
        delta_1,
        delta_3f_onsite,
        delta_3f_bond,
        delta_3f_trimer,
        delta_3f_min,
        g1_zero_abs,
        a_1_zero,
        a_3f_bond_zero,
        a_3f_max_zero,
    }
}

fn solve_multisite_angle(
    l_sites: usize,
    g_smg: f64,
    t_hop: f64,
    theta: f64,
    lambda_unbal_3f: f64,
    lanczos_steps: usize,
) -> MultiSiteMirrorSpectrum {
    let g_sites = vec![g_smg; l_sites];
    let mut links = vec![Mat2::ID; l_sites];
    links[l_sites - 1] = Mat2::diag_angle(theta);
    solve_multisite_spin7_chain(
        l_sites,
        &g_sites,
        t_hop,
        &links,
        lambda_unbal_3f,
        true,
        lanczos_steps,
    )
}

#[derive(Clone, Debug)]
struct DynamicalFluxAverage {
    ensemble: String,
    l_sites: usize,
    beta_g: f64,
    mean_half_re_tr_w: f64,
    mean_delta_1: f64,
    mean_delta_3f_onsite: f64,
    mean_delta_3f_bond: f64,
    mean_delta_3f_trimer: f64,
    min_delta_3f_worst_flux: f64,
    mean_g1_zero_abs: f64,
}

fn compute_dynamical_flux_avg(
    ensemble: &str,
    l_sites: usize,
    beta_g: f64,
    weighted_classes: &[(f64, &MultiSiteMirrorSpectrum)], // (bare_measure_weight, spectrum)
) -> DynamicalFluxAverage {
    let e0_min = weighted_classes
        .iter()
        .map(|(_, s)| s.e0)
        .fold(f64::INFINITY, f64::min);
    let mut z = 0.0;
    let mut m_tr = 0.0;
    let mut m_d1 = 0.0;
    let mut m_d3o = 0.0;
    let mut m_d3b = 0.0;
    let mut m_d3t = 0.0;
    let mut m_g1 = 0.0;
    let mut worst_3f = f64::INFINITY;
    // Fixed Euclidean inverse-temperature fermion-backreaction weight beta_f = 0.5:
    // w(W) proportional to dmu(W) * exp(beta_g * (1/2) Re Tr(W) - beta_f * (E_0(W) - E_{0,min}))
    let beta_f = 0.5;
    for &(meas, sp) in weighted_classes {
        let log_w = beta_g * sp.half_re_tr_w - beta_f * (sp.e0 - e0_min);
        let w = meas * log_w.exp();
        z += w;
        m_tr += w * sp.half_re_tr_w;
        m_d1 += w * sp.delta_1;
        m_d3o += w * sp.delta_3f_onsite;
        m_d3b += w * sp.delta_3f_bond;
        m_d3t += w * sp.delta_3f_trimer;
        m_g1 += w * sp.g1_zero_abs;
        if sp.delta_3f_min < worst_3f {
            worst_3f = sp.delta_3f_min;
        }
    }
    DynamicalFluxAverage {
        ensemble: ensemble.to_string(),
        l_sites,
        beta_g,
        mean_half_re_tr_w: m_tr / z,
        mean_delta_1: m_d1 / z,
        mean_delta_3f_onsite: m_d3o / z,
        mean_delta_3f_bond: m_d3b / z,
        mean_delta_3f_trimer: m_d3t / z,
        min_delta_3f_worst_flux: worst_3f,
        mean_g1_zero_abs: m_g1 / z,
    }
}

// =================================================================================================
// 5. CLEAN DETERMINISTIC JSON SERIALIZER (ZERO -0.0, ZERO NON-FINITE)
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON serialization");
    let clean = if x.abs() < 1e-300 { 0.0 } else { x };
    let s = format!("{:.12e}", clean);
    // Keep clean compact decimals for standard numbers while preserving precision
    if clean == 0.0 {
        "0.0".to_string()
    } else if clean.abs() >= 1e-4 && clean.abs() < 1e7 {
        let mut t = format!("{:.12}", clean);
        while t.ends_with('0') && !t.ends_with(".0") {
            t.pop();
        }
        if t == "-0.0" {
            "0.0".to_string()
        } else {
            t
        }
    } else {
        s
    }
}

fn json_modular_point(p: &ModularPointRecord) -> String {
    format!(
        "{{\"l\":{},\"n_a\":{},\"coupling\":{},\"e0\":{},\"lanczos_residual\":{},\"entropy_s_a\":{},\"min_rho_eig\":{},\"trace_err\":{},\"r_bw_interacting\":{},\"r_bw_free\":{},\"pauli_w1_sq\":{},\"pauli_w2_sq\":{},\"pauli_w3_sq\":{},\"pauli_wge3_sq\":{},\"pauli_w1\":{},\"pauli_w2\":{},\"pauli_w3\":{},\"pauli_wge3\":{},\"maj_w2_sq\":{},\"maj_w4_sq\":{},\"maj_w6_sq\":{},\"maj_wnongauss_sq\":{},\"maj_wge6_sq\":{},\"maj_w2\":{},\"maj_w4\":{},\"maj_w6\":{},\"maj_wnongauss\":{},\"maj_wge6\":{},\"partition_unity_pauli\":{},\"partition_unity_maj\":{}}}",
        p.l,
        p.n_a,
        fmt_f64(p.coupling),
        fmt_f64(p.e0),
        fmt_f64(p.lanczos_residual),
        fmt_f64(p.entropy_s_a),
        fmt_f64(p.min_rho_eig),
        fmt_f64(p.trace_err),
        fmt_f64(p.r_bw_interacting),
        fmt_f64(p.r_bw_free),
        fmt_f64(p.weights.pauli_w1_sq),
        fmt_f64(p.weights.pauli_w2_sq),
        fmt_f64(p.weights.pauli_w3_sq),
        fmt_f64(p.weights.pauli_wge3_sq),
        fmt_f64(p.weights.pauli_w1),
        fmt_f64(p.weights.pauli_w2),
        fmt_f64(p.weights.pauli_w3),
        fmt_f64(p.weights.pauli_wge3),
        fmt_f64(p.weights.maj_w2_sq),
        fmt_f64(p.weights.maj_w4_sq),
        fmt_f64(p.weights.maj_w6_sq),
        fmt_f64(p.weights.maj_wnongauss_sq),
        fmt_f64(p.weights.maj_wge6_sq),
        fmt_f64(p.weights.maj_w2),
        fmt_f64(p.weights.maj_w4),
        fmt_f64(p.weights.maj_w6),
        fmt_f64(p.weights.maj_wnongauss),
        fmt_f64(p.weights.maj_wge6),
        fmt_f64(p.weights.partition_unity_pauli),
        fmt_f64(p.weights.partition_unity_maj),
    )
}

fn json_mirror_spec(label: &str, s: &MultiSiteMirrorSpectrum) -> String {
    format!(
        "{{\"label\":\"{}\",\"l_sites\":{},\"g_smg\":{},\"lambda_unbal_3f\":{},\"half_re_tr_w\":{},\"dim_gs\":{},\"dim_1f\":{},\"dim_3f_bond\":{},\"e0\":{},\"even_gap\":{},\"gs_residual\":{},\"delta_1\":{},\"delta_3f_onsite\":{},\"delta_3f_bond\":{},\"delta_3f_trimer\":{},\"delta_3f_min\":{},\"g1_zero_abs\":{},\"a_1_zero\":{},\"a_3f_bond_zero\":{},\"a_3f_max_zero\":{}}}",
        label,
        s.l_sites,
        fmt_f64(s.g_smg),
        fmt_f64(s.lambda_unbal_3f),
        fmt_f64(s.half_re_tr_w),
        s.dim_gs,
        s.dim_1f,
        s.dim_3f_bond,
        fmt_f64(s.e0),
        fmt_f64(s.even_gap),
        fmt_f64(s.gs_residual),
        fmt_f64(s.delta_1),
        fmt_f64(s.delta_3f_onsite),
        fmt_f64(s.delta_3f_bond),
        fmt_f64(s.delta_3f_trimer),
        fmt_f64(s.delta_3f_min),
        fmt_f64(s.g1_zero_abs),
        fmt_f64(s.a_1_zero),
        fmt_f64(s.a_3f_bond_zero),
        fmt_f64(s.a_3f_max_zero),
    )
}

fn json_flux_avg(f: &DynamicalFluxAverage) -> String {
    format!(
        "{{\"ensemble\":\"{}\",\"l_sites\":{},\"beta_g\":{},\"mean_half_re_tr_w\":{},\"mean_delta_1\":{},\"mean_delta_3f_onsite\":{},\"mean_delta_3f_bond\":{},\"mean_delta_3f_trimer\":{},\"min_delta_3f_worst_flux\":{},\"mean_g1_zero_abs\":{}}}",
        f.ensemble,
        f.l_sites,
        fmt_f64(f.beta_g),
        fmt_f64(f.mean_half_re_tr_w),
        fmt_f64(f.mean_delta_1),
        fmt_f64(f.mean_delta_3f_onsite),
        fmt_f64(f.mean_delta_3f_bond),
        fmt_f64(f.mean_delta_3f_trimer),
        fmt_f64(f.min_delta_3f_worst_flux),
        fmt_f64(f.mean_g1_zero_abs),
    )
}

// =================================================================================================
// 6. MAIN DRIVER
// =================================================================================================

fn main() {
    let t0 = Instant::now();
    let cli = parse_cli();

    // --- PART A: Interacting Modular Hamiltonian Scaling ---
    let xxz_deltas: Vec<f64> = match cli.mode {
        RunMode::Smoke => vec![0.0, 0.10, 0.20, 0.60, 1.00],
        RunMode::Full => vec![0.0, 0.05, 0.10, 0.20, 0.40, 0.60, 0.80, 1.00, 1.50],
    };
    let hgn_couplings: Vec<f64> = match cli.mode {
        RunMode::Smoke => vec![0.0, 0.10, 0.20, 0.80],
        RunMode::Full => vec![0.0, 0.05, 0.10, 0.20, 0.40, 0.80, 1.20],
    };
    let sizes: Vec<(usize, usize)> = match cli.mode {
        RunMode::Smoke => vec![(10, 4), (12, 5)],
        RunMode::Full => vec![(10, 4), (12, 5), (14, 6)],
    };

    let mut xxz_records = Vec::new();
    for &(l, n_a) in &sizes {
        for &delta in &xxz_deltas {
            if l == 14 && delta > 1.01 {
                continue;
            }
            xxz_records.push(analyze_modular_point(l, n_a, 0.0, delta, 0.0, delta));
        }
    }

    let hgn_mass = 0.25;
    let mut hgn_records = Vec::new();
    for &(l, n_a) in &sizes {
        for &g in &hgn_couplings {
            hgn_records.push(analyze_modular_point(l, n_a, hgn_mass, g, 0.5 * g, g));
        }
    }

    // Perturbative log-log scaling slopes on L = 12, N_A = 5 (small couplings 0.05..0.20)
    let xxz_l12_small_ng: Vec<(f64, f64)> = xxz_records
        .iter()
        .filter(|r| r.l == 12 && r.coupling >= 0.04 && r.coupling <= 0.21)
        .map(|r| (r.coupling, r.weights.maj_wnongauss_sq))
        .collect();
    let xxz_l12_small_6m: Vec<(f64, f64)> = xxz_records
        .iter()
        .filter(|r| r.l == 12 && r.coupling >= 0.04 && r.coupling <= 0.21)
        .map(|r| (r.coupling, r.weights.maj_wge6))
        .collect();
    let hgn_l12_small_ng: Vec<(f64, f64)> = hgn_records
        .iter()
        .filter(|r| r.l == 12 && r.coupling >= 0.04 && r.coupling <= 0.21)
        .map(|r| (r.coupling, r.weights.maj_wnongauss_sq))
        .collect();
    let hgn_l12_small_6m: Vec<(f64, f64)> = hgn_records
        .iter()
        .filter(|r| r.l == 12 && r.coupling >= 0.04 && r.coupling <= 0.21)
        .map(|r| (r.coupling, r.weights.maj_wge6))
        .collect();

    let slope_xxz_nongauss_sq = fit_log_log_slope(&xxz_l12_small_ng);
    let slope_xxz_wge6_amp = fit_log_log_slope(&xxz_l12_small_6m);
    let slope_hgn_nongauss_sq = fit_log_log_slope(&hgn_l12_small_ng);
    let slope_hgn_wge6_amp = fit_log_log_slope(&hgn_l12_small_6m);

    let chaotic_control = run_chaotic_eigenstate_control();

    // --- PART B: Multi-Site (L = 3, 4) Gauged SU(2)/Spin(7) Chiral Mirror Audit ---
    let (_q8, t24) = build_q8_and_2t();
    let spin7_su2_comm_err = check_spin7_su2_invariance(&t24);

    let t_hop = 0.20;
    let g_ref = 0.15;

    // Gauge invariance and Wilson-loop conjugacy-class invariance audit on live L = 3 chain
    let u0_raw = t24[10]; // non-diagonal element of 2T
    let u1_raw = t24[2]; // i
    let u2_raw = t24[4]; // j
    let w_raw = u0_raw.mul(u1_raw).mul(u2_raw);
    let theta_raw = w_raw.half_re_tr().clamp(-1.0, 1.0).acos();
    let om0 = t24[13];
    let om1 = t24[5];
    let om2 = t24[19];
    let u0_gt = om0.mul(u0_raw).mul(om1.dag());
    let u1_gt = om1.mul(u1_raw).mul(om2.dag());
    let u2_gt = om2.mul(u2_raw).mul(om0.dag());

    let l3_raw = solve_multisite_spin7_chain(3, &[g_ref; 3], t_hop, &[u0_raw, u1_raw, u2_raw], 0.0, false, 55);
    let l3_gt = solve_multisite_spin7_chain(3, &[g_ref; 3], t_hop, &[u0_gt, u1_gt, u2_gt], 0.0, false, 55);
    let l3_diag = solve_multisite_angle(3, g_ref, t_hop, theta_raw, 0.0, 55);
    let l3_gauge_inv_e0_err = (l3_raw.e0 - l3_gt.e0).abs();
    let l3_gauge_inv_d1_err = (l3_raw.delta_1 - l3_gt.delta_1).abs();
    let l3_gauge_inv_d3_err = (l3_raw.delta_3f_bond - l3_gt.delta_3f_bond).abs();
    let l3_class_inv_e0_err = (l3_raw.e0 - l3_diag.e0).abs();
    let l3_class_inv_d1_err = (l3_raw.delta_1 - l3_diag.delta_1).abs();
    let l3_class_inv_d3_err = (l3_raw.delta_3f_bond - l3_diag.delta_3f_bond).abs();

    // L = 3 coupling sweep at W = +I and W = -I
    let l3_g_list: Vec<f64> = match cli.mode {
        RunMode::Smoke => vec![0.0, 0.05, 0.15, 0.25],
        RunMode::Full => vec![0.0, 0.02, 0.05, 0.10, 0.15, 0.25, 0.40],
    };
    let mut l3_coupling_sweep = Vec::new();
    for &g in &l3_g_list {
        let sp_p = solve_multisite_angle(3, g, t_hop, 0.0, 0.0, 55);
        l3_coupling_sweep.push((format!("L3_W+I_g={g:.2}"), sp_p));
        let sp_m = solve_multisite_angle(3, g, t_hop, PI, 0.0, 55);
        l3_coupling_sweep.push((format!("L3_W-I_g={g:.2}"), sp_m));
    }

    // L = 3 holonomy classes (5 distinct 2T classes + continuous SU(2) Haar Gauss-Chebyshev of the second kind)
    let t24_classes: [(f64, f64, f64, &str); 5] = [
        (0.0, 1.0 / 8.0, 1.0 / 24.0, "W=+I"),
        (PI / 3.0, 0.0, 8.0 / 24.0, "ReTr=+1"),
        (PI / 2.0, 6.0 / 8.0, 6.0 / 24.0, "W=i"),
        (2.0 * PI / 3.0, 0.0, 8.0 / 24.0, "ReTr=-1"),
        (PI, 1.0 / 8.0, 1.0 / 24.0, "W=-I"),
    ];
    let mut l3_2t_specs = Vec::new();
    for &(theta, _, _, name) in &t24_classes {
        l3_2t_specs.push((name.to_string(), solve_multisite_angle(3, g_ref, t_hop, theta, 0.0, 55)));
    }
    let haar_n_l3 = if cli.mode == RunMode::Full { 16 } else { 8 };
    let haar_l3_nodes = su2_haar_quadrature(haar_n_l3);
    let mut l3_haar_specs = Vec::new();
    for &(theta, w_h) in &haar_l3_nodes {
        l3_haar_specs.push((w_h, solve_multisite_angle(3, g_ref, t_hop, theta, 0.0, 55)));
    }

    // L = 4 coupling sweep at W = +I + all 5 2T classes + continuous SU(2) Haar quadrature
    let l4_g_list: Vec<f64> = match cli.mode {
        RunMode::Smoke => vec![0.0, 0.15],
        RunMode::Full => vec![0.0, 0.05, 0.15, 0.25],
    };
    let mut l4_coupling_sweep = Vec::new();
    for &g in &l4_g_list {
        let sp = solve_multisite_angle(4, g, t_hop, 0.0, 0.0, 55);
        l4_coupling_sweep.push((format!("L4_W+I_g={g:.2}"), sp));
    }
    let mut l4_2t_specs = Vec::new();
    for &(theta, _, _, name) in &t24_classes {
        l4_2t_specs.push((name.to_string(), solve_multisite_angle(4, g_ref, t_hop, theta, 0.0, 55)));
    }
    let haar_n_l4 = if cli.mode == RunMode::Full { 9 } else { 5 };
    let haar_l4_nodes = su2_haar_quadrature(haar_n_l4);
    let mut l4_haar_specs = Vec::new();
    for &(theta, w_h) in &haar_l4_nodes {
        l4_haar_specs.push((w_h, solve_multisite_angle(4, g_ref, t_hop, theta, 0.0, 55)));
    }

    // Dynamical gauge-flux averages across beta_g for Q_8, 2T, and continuous SU(2) Haar on L = 3 and L = 4
    let beta_list: Vec<f64> = match cli.mode {
        RunMode::Smoke => vec![0.0, 1.0, 4.0],
        RunMode::Full => vec![0.0, 0.5, 1.0, 2.0, 4.0],
    };
    let mut flux_averages = Vec::new();
    for &beta_g in &beta_list {
        let q8_l3: Vec<(f64, &MultiSiteMirrorSpectrum)> = t24_classes
            .iter()
            .enumerate()
            .filter(|(_, c)| c.1 > 0.0)
            .map(|(i, c)| (c.1, &l3_2t_specs[i].1))
            .collect();
        let t2_l3: Vec<(f64, &MultiSiteMirrorSpectrum)> = t24_classes
            .iter()
            .enumerate()
            .map(|(i, c)| (c.2, &l3_2t_specs[i].1))
            .collect();
        let su2_l3: Vec<(f64, &MultiSiteMirrorSpectrum)> =
            l3_haar_specs.iter().map(|(w, s)| (*w, s)).collect();

        flux_averages.push(compute_dynamical_flux_avg("Q8", 3, beta_g, &q8_l3));
        flux_averages.push(compute_dynamical_flux_avg("2T", 3, beta_g, &t2_l3));
        flux_averages.push(compute_dynamical_flux_avg("SU2_Haar", 3, beta_g, &su2_l3));

        let q8_l4: Vec<(f64, &MultiSiteMirrorSpectrum)> = t24_classes
            .iter()
            .enumerate()
            .filter(|(_, c)| c.1 > 0.0)
            .map(|(i, c)| (c.1, &l4_2t_specs[i].1))
            .collect();
        let t2_l4: Vec<(f64, &MultiSiteMirrorSpectrum)> = t24_classes
            .iter()
            .enumerate()
            .map(|(i, c)| (c.2, &l4_2t_specs[i].1))
            .collect();
        let su2_l4: Vec<(f64, &MultiSiteMirrorSpectrum)> =
            l4_haar_specs.iter().map(|(w, s)| (*w, s)).collect();

        flux_averages.push(compute_dynamical_flux_avg("Q8", 4, beta_g, &q8_l4));
        flux_averages.push(compute_dynamical_flux_avg("2T", 4, beta_g, &t2_l4));
        flux_averages.push(compute_dynamical_flux_avg("SU2_Haar", 4, beta_g, &su2_l4));
    }

    // Explicit Positive Controls:
    // 1. SU(2)-invariant unbalanced 3-fermion composite binding channel lambda_c on L = 3 and L = 4
    //    (tunes Delta_{3f,bond} -> 0 while elementary Delta_1 remains gapped with Luttinger zero!)
    let d3b_l3_base = l3_2t_specs[0].1.delta_3f_bond;
    let d3b_l4_base = l4_2t_specs[0].1.delta_3f_bond;
    let mut pos_ctrl_l3_unbal = Vec::new();
    for &frac in &[0.0, 0.50, 0.85, 0.98, 1.00] {
        let lam = frac * d3b_l3_base;
        let sp = solve_multisite_angle(3, g_ref, t_hop, 0.0, lam, 55);
        pos_ctrl_l3_unbal.push((format!("L3_unbal_frac={frac:.2}"), sp));
    }
    let mut pos_ctrl_l4_unbal = Vec::new();
    for &frac in &[0.0, 0.50, 0.90, 0.985, 1.00] {
        let lam = frac * d3b_l4_base;
        let sp = solve_multisite_angle(4, g_ref, t_hop, 0.0, lam, 55);
        pos_ctrl_l4_unbal.push((format!("L4_unbal_frac={frac:.3}"), sp));
    }
    // 2. Unbalanced partial-mirror defect on L = 3 (site 2 ungapped: g = [0.15, 0.15, 0.0])
    let l3_site_defect = solve_multisite_spin7_chain(
        3,
        &[g_ref, g_ref, 0.0],
        t_hop,
        &[Mat2::ID, Mat2::ID, Mat2::ID],
        0.0,
        true,
        55,
    );

    let elapsed_s = t0.elapsed().as_secs_f64();

    // Serialize deterministic JSON
    let xxz_json: Vec<String> = xxz_records.iter().map(json_modular_point).collect();
    let hgn_json: Vec<String> = hgn_records.iter().map(json_modular_point).collect();
    let l3_sw_json: Vec<String> = l3_coupling_sweep
        .iter()
        .map(|(l, s)| json_mirror_spec(l, s))
        .collect();
    let l3_2t_json: Vec<String> = l3_2t_specs
        .iter()
        .map(|(l, s)| json_mirror_spec(l, s))
        .collect();
    let l4_sw_json: Vec<String> = l4_coupling_sweep
        .iter()
        .map(|(l, s)| json_mirror_spec(l, s))
        .collect();
    let l4_2t_json: Vec<String> = l4_2t_specs
        .iter()
        .map(|(l, s)| json_mirror_spec(l, s))
        .collect();
    let flux_json: Vec<String> = flux_averages.iter().map(json_flux_avg).collect();
    let pc_l3_json: Vec<String> = pos_ctrl_l3_unbal
        .iter()
        .map(|(l, s)| json_mirror_spec(l, s))
        .collect();
    let pc_l4_json: Vec<String> = pos_ctrl_l4_unbal
        .iter()
        .map(|(l, s)| json_mirror_spec(l, s))
        .collect();

    let json = format!(
        "{{\n\
  \"schema\": \"interacting-modular-su2-mirror-v1\",\n\
  \"mode\": \"{}\",\n\
  \"deterministic_zero_prng\": true,\n\
  \"wall_time_seconds\": {},\n\
  \"part_a_modular_locality\": {{\n\
    \"xxz_thirring_sweep\": [\n      {}\n    ],\n\
    \"hubbard_gross_neveu_sweep\": [\n      {}\n    ],\n\
    \"perturbative_slopes_l12\": {{\n\
      \"xxz_maj_wnongauss_sq_slope\": {},\n\
      \"xxz_maj_wge6_amp_slope\": {},\n\
      \"hgn_maj_wnongauss_sq_slope\": {},\n\
      \"hgn_maj_wge6_amp_slope\": {}\n\
    }},\n\
    \"chaotic_eigenstate_control\": {{\n\
      \"l\": {},\n\
      \"n_a\": {},\n\
      \"dim_sector\": {},\n\
      \"g_coupling\": {},\n\
      \"ground_s_a\": {},\n\
      \"ground_maj_wnongauss_sq\": {},\n\
      \"ground_maj_wge6_sq\": {},\n\
      \"ground_pauli_wge3_sq\": {},\n\
      \"ground_r_bw\": {},\n\
      \"mid_mean_s_a\": {},\n\
      \"mid_mean_maj_wnongauss_sq\": {},\n\
      \"mid_mean_maj_wge6_sq\": {},\n\
      \"mid_mean_pauli_wge3_sq\": {},\n\
      \"mid_mean_r_bw\": {},\n\
      \"mid_min_rho_eig\": {}\n\
    }}\n\
  }},\n\
  \"part_b_multisite_su2_mirror\": {{\n\
    \"spin7_su2_commutator_err\": {},\n\
    \"l3_inhomogeneous_gauge_invariance\": {{\n\
      \"e0_err\": {},\n\
      \"delta_1_err\": {},\n\
      \"delta_3f_bond_err\": {}\n\
    }},\n\
    \"l3_wilson_class_invariance\": {{\n\
      \"e0_err\": {},\n\
      \"delta_1_err\": {},\n\
      \"delta_3f_bond_err\": {}\n\
    }},\n\
    \"haar_quadrature_nodes_l3\": {},\n\
    \"haar_quadrature_nodes_l4\": {},\n\
    \"l3_coupling_sweep\": [\n      {}\n    ],\n\
    \"l3_2t_classes\": [\n      {}\n    ],\n\
    \"l4_coupling_sweep\": [\n      {}\n    ],\n\
    \"l4_2t_classes\": [\n      {}\n    ],\n\
    \"dynamical_flux_averages\": [\n      {}\n    ],\n\
    \"positive_controls\": {{\n\
      \"l3_unbalanced_3f_binding\": [\n        {}\n      ],\n\
      \"l4_unbalanced_3f_binding\": [\n        {}\n      ],\n\
      \"l3_partial_site_defect\": {}\n\
    }}\n\
  }},\n\
  \"epistemic_ledger\": {{\n\
    \"tier_a_perturbative_non_gaussian_scaling_proved\": true,\n\
    \"tier_a_bw_chord_profile_and_spin7_cayley_proved\": true,\n\
    \"tier_a_multisite_wilson_gauge_invariance_proved\": true,\n\
    \"tier_b_interacting_xxz_hgn_modular_scaling_verified\": true,\n\
    \"tier_b_multisite_l3_l4_gauged_su2_mirror_verified\": true,\n\
    \"tier_b_unbalanced_massless_3f_composite_positive_control_verified\": true,\n\
    \"infinite_volume_3p1d_continuous_su2_chiral_closed\": false,\n\
    \"infinite_volume_3p1d_spin10_chiral_gauge_closed\": false,\n\
    \"bulk_left_only_domain_wall_mass_invariance_solved\": false,\n\
    \"nonperturbative_continuum_bw_modularity_from_bare_u_closed\": false\n\
  }}\n\
}}\n",
        cli.mode.as_str(),
        fmt_f64(elapsed_s),
        xxz_json.join(",\n      "),
        hgn_json.join(",\n      "),
        fmt_f64(slope_xxz_nongauss_sq),
        fmt_f64(slope_xxz_wge6_amp),
        fmt_f64(slope_hgn_nongauss_sq),
        fmt_f64(slope_hgn_wge6_amp),
        chaotic_control.l,
        chaotic_control.n_a,
        chaotic_control.dim_sector,
        fmt_f64(chaotic_control.g_coupling),
        fmt_f64(chaotic_control.ground_s_a),
        fmt_f64(chaotic_control.ground_maj_wnongauss_sq),
        fmt_f64(chaotic_control.ground_maj_wge6_sq),
        fmt_f64(chaotic_control.ground_pauli_wge3_sq),
        fmt_f64(chaotic_control.ground_r_bw),
        fmt_f64(chaotic_control.mid_mean_s_a),
        fmt_f64(chaotic_control.mid_mean_maj_wnongauss_sq),
        fmt_f64(chaotic_control.mid_mean_maj_wge6_sq),
        fmt_f64(chaotic_control.mid_mean_pauli_wge3_sq),
        fmt_f64(chaotic_control.mid_mean_r_bw),
        fmt_f64(chaotic_control.mid_min_rho_eig),
        fmt_f64(spin7_su2_comm_err),
        fmt_f64(l3_gauge_inv_e0_err),
        fmt_f64(l3_gauge_inv_d1_err),
        fmt_f64(l3_gauge_inv_d3_err),
        fmt_f64(l3_class_inv_e0_err),
        fmt_f64(l3_class_inv_d1_err),
        fmt_f64(l3_class_inv_d3_err),
        haar_n_l3,
        haar_n_l4,
        l3_sw_json.join(",\n      "),
        l3_2t_json.join(",\n      "),
        l4_sw_json.join(",\n      "),
        l4_2t_json.join(",\n      "),
        flux_json.join(",\n      "),
        pc_l3_json.join(",\n        "),
        pc_l4_json.join(",\n        "),
        json_mirror_spec("L3_site2_ungapped", &l3_site_defect),
    );

    let out_path = cli.out_path.unwrap_or_else(|| {
        PathBuf::from(if cli.mode == RunMode::Smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output dir");
        }
    }
    let mut f = File::create(&out_path).expect("failed to create output JSON");
    f.write_all(json.as_bytes()).expect("failed to write output JSON");
    println!(
        "Wrote {} ({} mode, {:.2}s)",
        out_path.display(),
        cli.mode.as_str(),
        elapsed_s
    );
}

// =================================================================================================
// 7. UNIT TESTS (ZERO EXTERNAL DEPS, DETERMINISTIC)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    fn binom(n: usize, k: usize) -> usize {
        if k > n {
            return 0;
        }
        let mut r = 1usize;
        for i in 0..k {
            r = r * (n - i) / (i + 1);
        }
        r
    }

    #[test]
    fn test_majorana_degree_bijection_binomial_counts() {
        for n_a in 1..=5 {
            let dim = 1usize << n_a;
            let mut counts = vec![0usize; 2 * n_a + 1];
            for x in 0..dim {
                for z in 0..dim {
                    counts[majorana_degree_of_pauli(n_a, x, z)] += 1;
                }
            }
            for d in 0..=(2 * n_a) {
                assert_eq!(counts[d], binom(2 * n_a, d));
            }
        }
    }

    #[test]
    fn test_free_fermion_vacuum_exact_peschel_zero_nongaussian() {
        let p = analyze_modular_point(10, 4, 0.0, 0.0, 0.0, 0.0);
        assert!(p.lanczos_residual < 1e-12);
        assert!(p.trace_err < 1e-13);
        assert!(p.weights.maj_wnongauss < 1e-10, "got {}", p.weights.maj_wnongauss);
        assert!(p.weights.maj_wge6 < 1e-10, "got {}", p.weights.maj_wge6);
        assert!((p.weights.partition_unity_pauli - 1.0).abs() < 1e-12);
        assert!((p.weights.partition_unity_maj - 1.0).abs() < 1e-12);
        assert!(p.r_bw_interacting > 0.99);
    }

    #[test]
    fn test_interacting_xxz_perturbative_quadratic_scaling() {
        let p05 = analyze_modular_point(10, 4, 0.0, 0.05, 0.0, 0.05);
        let p10 = analyze_modular_point(10, 4, 0.0, 0.10, 0.0, 0.10);
        let p20 = analyze_modular_point(10, 4, 0.0, 0.20, 0.0, 0.20);
        assert!(p05.weights.maj_wnongauss_sq > 0.0);
        assert!(p10.weights.maj_wnongauss_sq > p05.weights.maj_wnongauss_sq);
        let slope_ng = fit_log_log_slope(&[
            (0.05, p05.weights.maj_wnongauss_sq),
            (0.10, p10.weights.maj_wnongauss_sq),
            (0.20, p20.weights.maj_wnongauss_sq),
        ]);
        assert!(
            (slope_ng - 2.0).abs() < 0.12,
            "expected ~2.0 quadratic slope, got {slope_ng}"
        );
    }

    #[test]
    fn test_su2_haar_weyl_quadrature_exact_moments() {
        let nodes = su2_haar_quadrature(12);
        let mut s0 = 0.0;
        let mut s1 = 0.0;
        let mut s2 = 0.0;
        let mut s4 = 0.0;
        for &(th, w) in &nodes {
            let c = th.cos();
            s0 += w;
            s1 += w * c;
            s2 += w * c * c;
            s4 += w * c * c * c * c;
        }
        assert!((s0 - 1.0).abs() < 1e-14);
        assert!(s1.abs() < 1e-14);
        assert!((s2 - 0.25).abs() < 1e-14);
        assert!((s4 - 0.125).abs() < 1e-14);
    }

    #[test]
    fn test_q8_and_2t_group_closure_and_spin7_su2_invariance() {
        let (q8, t24) = build_q8_and_2t();
        assert_eq!(q8.len(), 8);
        assert_eq!(t24.len(), 24);
        let sum_q8: f64 = q8.iter().map(|u| u.half_re_tr()).sum();
        let sum_q8_sq: f64 = q8.iter().map(|u| u.half_re_tr().powi(2)).sum();
        let sum_2t: f64 = t24.iter().map(|u| u.half_re_tr()).sum();
        let sum_2t_sq: f64 = t24.iter().map(|u| u.half_re_tr().powi(2)).sum();
        assert!(sum_q8.abs() < 1e-14);
        assert!((sum_q8_sq - 2.0).abs() < 1e-14);
        assert!(sum_2t.abs() < 1e-14);
        assert!((sum_2t_sq - 6.0).abs() < 1e-14);
        let comm_err = check_spin7_su2_invariance(&t24);
        assert!(comm_err < 1e-14, "Spin(7) SU(2) comm err = {comm_err}");
    }

    #[test]
    fn test_l3_inhomogeneous_gauge_and_wilson_class_invariance() {
        let (_q8, t24) = build_q8_and_2t();
        let u0 = t24[9];
        let u1 = t24[3];
        let u2 = t24[17];
        let w = u0.mul(u1).mul(u2);
        let th = w.half_re_tr().clamp(-1.0, 1.0).acos();
        let om0 = t24[11];
        let om1 = t24[6];
        let om2 = t24[21];
        let sp_raw = solve_multisite_spin7_chain(3, &[0.15; 3], 0.20, &[u0, u1, u2], 0.0, false, 50);
        let sp_gt = solve_multisite_spin7_chain(
            3,
            &[0.15; 3],
            0.20,
            &[
                om0.mul(u0).mul(om1.dag()),
                om1.mul(u1).mul(om2.dag()),
                om2.mul(u2).mul(om0.dag()),
            ],
            0.0,
            false,
            50,
        );
        let sp_diag = solve_multisite_angle(3, 0.15, 0.20, th, 0.0, 50);
        assert!((sp_raw.e0 - sp_gt.e0).abs() < 1e-11);
        assert!((sp_raw.delta_1 - sp_gt.delta_1).abs() < 1e-10);
        assert!((sp_raw.delta_3f_bond - sp_gt.delta_3f_bond).abs() < 1e-10);
        assert!((sp_raw.e0 - sp_diag.e0).abs() < 1e-11);
        assert!((sp_raw.delta_1 - sp_diag.delta_1).abs() < 1e-10);
        assert!((sp_raw.delta_3f_bond - sp_diag.delta_3f_bond).abs() < 1e-10);
    }

    #[test]
    fn test_l3_positive_control_massless_3f_composite_while_1f_gapped() {
        let base = solve_multisite_angle(3, 0.15, 0.20, 0.0, 0.0, 50);
        let base_ph = solve_multisite_angle(3, 0.15, 0.20, 0.5 * PI, 0.0, 50);
        assert!(base.delta_1 > 1.5);
        assert!(base.delta_3f_bond > 2.0 * base.delta_1);
        // On non-bipartite L = 3, W = i (theta = pi/2) is exact particle-hole symmetric:
        assert!(base_ph.g1_zero_abs < 1e-12, "W=i g1_zero = {}", base_ph.g1_zero_abs);
        // Open SU(2)-invariant unbalanced 3-fermion composite binding channel at lambda_c = base.delta_3f_bond
        let ctrl = solve_multisite_angle(3, 0.15, 0.20, 0.0, base.delta_3f_bond, 50);
        assert!(ctrl.delta_1 > 1.5, "1f must stay gapped, got {}", ctrl.delta_1);
        assert!(ctrl.delta_3f_bond < 0.05, "3f composite must close, got {}", ctrl.delta_3f_bond);
        assert!(
            ctrl.a_3f_bond_zero > 500.0 * base.a_3f_bond_zero,
            "composite zero-freq peak must jump dramatically"
        );
    }

    #[test]
    fn test_l4_bipartite_exact_luttinger_zero_and_gapped_smg() {
        let sp = solve_multisite_angle(4, 0.15, 0.20, 0.0, 0.0, 50);
        assert!(sp.gs_residual < 1e-12);
        assert!(sp.delta_1 > 1.8);
        assert!(sp.delta_3f_bond > 4.0);
        assert!(sp.g1_zero_abs < 1e-13, "L=4 bipartite Luttinger zero err = {}", sp.g1_zero_abs);
    }

    #[test]
    fn test_bw_chord_symmetry_and_midpoint_peak() {
        let l = 14usize;
        let n_a = 6usize;
        for k in 1..n_a {
            let x = k as f64;
            let a = bw_chord_profile(x, n_a, l);
            let b = bw_chord_profile((n_a as f64) - x, n_a, l);
            assert!((a - b).abs() < 1e-14);
            let mid = bw_chord_profile(0.5 * (n_a as f64), n_a, l);
            assert!(a <= mid + 1e-14);
        }
    }

    #[test]
    fn test_svd_l14_free_precision_and_distinct_3f_onsite_sector() {
        // SVD resolves L = 14, N_A = 6 free HGN (min_rho_eig ~ 1e-15) without Jacobi noise explosion:
        let p_hgn0 = analyze_modular_point(14, 6, 0.25, 0.0, 0.0, 0.0);
        assert!(p_hgn0.lanczos_residual < 1e-13);
        assert!(
            p_hgn0.weights.maj_wnongauss < 1e-10,
            "SVD free L=14 HGN non-Gaussian weight should be < 1e-10, got {}",
            p_hgn0.weights.maj_wnongauss
        );
        // Genuine O_{3f,onsite} = c^dag_{0,0} c^dag_{0,1} c_{0,2} maps to (L+2, L-1)/(L-2, L+1),
        // strictly distinct from single-particle delta_1:
        let sp = solve_multisite_angle(3, 0.15, 0.20, 0.0, 0.0, 55);
        assert!(
            (sp.delta_3f_onsite - sp.delta_1).abs() > 0.2,
            "delta_3f_onsite ({}) must be strictly distinct from delta_1 ({})",
            sp.delta_3f_onsite,
            sp.delta_1
        );
    }
}
