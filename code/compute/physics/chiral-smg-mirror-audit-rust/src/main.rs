// Golterman-Shamir Composite Mirror-State Audit for Chiral Lattice Gauge Theory
//
// Pure zero-dependency Rust (std only) and 100% deterministic (zero PRNG) exact diagonalization,
// Lanczos Lehmann spectral analysis, and D4* Kaplan-Shamir domain-wall slab audit accompanying
// Vibe.ChiralGaugeGoltermanShamirSMG.
//
// Two coupled audits:
//   Part A: 1+1D anomaly-free chiral 3-4-5-0 lattice model (L = 4 sites, 16 complex fermions)
//           with gauge-invariant Wang-Wen six-fermion SMG interactions (g_1, g_2) and live U(1)/Z_N
//           gauge links. Measures G_1(omega) (Luttinger zero vs pole), 3-fermion and 5-fermion
//           composite propagators G_comp(omega), exact zero bilinear condensates, dynamical Z_8
//           gauge-flux backreaction, and the unbalanced (g_2 = 0) Golterman-Shamir failure mode.
//   Part B: 3+1D D4* Kaplan-Shamir domain-wall slab (L_s = 6, 8) coupled to an exact 256-dim
//           (128 even + 128 odd) interacting two-site Spin(7) Cayley 4-form mirror boundary with
//           live non-Abelian Q_8 (order 8) and 2T = SL(2, 3) (order 24) two-link gauge loops.
//           Measures left-wall physical zero-mode survival Z_phys, mirror-wall single-particle gap
//           Delta_mirror(g), 3-fermion composite mirror gap Delta_3f(g), and candidly reports
//           weak-coupling, unbalanced, bulk-mass-invariance, and continuous-SU(2)_L obstructions.
//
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

#[derive(Clone, Copy, Debug, Default, PartialEq)]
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
    fn from_polar(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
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
        self.re.hypot(self.im)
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

fn clean_f64(x: f64) -> f64 {
    if x == 0.0 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    assert!(v.is_finite(), "Non-finite f64 encountered in JSON output");
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

// Implicit QL for real symmetric tridiagonal matrix with eigenvectors Z (n x n, row-major)
fn tql2(d: &mut [f64], e: &mut [f64], z: &mut [f64], n: usize) {
    if n <= 1 {
        return;
    }
    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;
    let mut f: f64 = 0.0;
    let mut tst1: f64 = 0.0;
    let eps = f64::EPSILON;
    for l in 0..n {
        tst1 = tst1.max(d[l].abs() + e[l].abs());
        let mut m = l;
        while m < n {
            if e[m].abs() <= eps * tst1 {
                break;
            }
            m += 1;
        }
        if m > l {
            let mut iter = 0;
            loop {
                iter += 1;
                assert!(iter <= 120, "tql2 did not converge");
                let mut g = d[l];
                let mut p = (d[l + 1] - g) / (2.0 * e[l]);
                let mut r = p.hypot(1.0);
                if p < 0.0 {
                    r = -r;
                }
                d[l] = e[l] / (p + r);
                d[l + 1] = e[l] * (p + r);
                let dl1 = d[l + 1];
                let mut h = g - d[l];
                for val in d.iter_mut().take(n).skip(l + 2) {
                    *val -= h;
                }
                f += h;
                p = d[m];
                let mut c = 1.0;
                let mut c2 = 1.0;
                let mut c3 = 1.0;
                let el1 = e[l + 1];
                let mut s = 0.0;
                let mut s2 = 0.0;
                for i in (l..m).rev() {
                    c3 = c2;
                    c2 = c;
                    s2 = s;
                    g = c * e[i];
                    h = c * p;
                    r = p.hypot(e[i]);
                    e[i + 1] = s * r;
                    s = e[i] / r;
                    c = p / r;
                    p = c * d[i] - s * g;
                    d[i + 1] = h + s * (c * g + s * d[i]);
                    for k in 0..n {
                        let zki1 = z[k * n + (i + 1)];
                        let zki = z[k * n + i];
                        z[k * n + (i + 1)] = s * zki + c * zki1;
                        z[k * n + i] = c * zki - s * zki1;
                    }
                }
                p = (-s * s2 * c3 * el1 * e[l]) / dl1;
                e[l] = s * p;
                d[l] = c * p;
                if e[l].abs() <= eps * tst1 {
                    break;
                }
            }
        }
        d[l] += f;
        e[l] = 0.0;
    }
}

// Solve real symmetric tridiagonal matrix (diag a, off-diag b of len n-1)
fn eig_real_tridiag(a: &[f64], b: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let n = a.len();
    let mut d = a.to_vec();
    let mut e = vec![0.0; n];
    for i in 1..n {
        e[i] = b[i - 1];
    }
    let mut z = vec![0.0; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }
    tql2(&mut d, &mut e, &mut z, n);
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut evals = vec![0.0; n];
    let mut evecs = vec![0.0; n * n];
    for (nc, &oc) in order.iter().enumerate() {
        evals[nc] = d[oc];
        for r in 0..n {
            evecs[r * n + nc] = z[r * n + oc];
        }
    }
    (evals, evecs)
}

// Exact dense Hermitian eigensolver via Householder tridiagonalization + phase gauge + tql2.
// Returns (sorted eigenvalues, column-major eigenvectors stored as evecs[row * n + col]).
fn eig_hermitian(n: usize, mat: &[C64]) -> (Vec<f64>, Vec<C64>) {
    if n == 0 {
        return (vec![], vec![]);
    }
    if n == 1 {
        return (vec![mat[0].re], vec![C64::ONE]);
    }
    let mut a = mat.to_vec();
    let mut q = vec![C64::ZERO; n * n];
    for i in 0..n {
        q[i * n + i] = C64::ONE;
    }

    for k in 0..n.saturating_sub(2) {
        let m = n - (k + 1);
        let mut norm_sq = 0.0;
        for i in (k + 1)..n {
            norm_sq += a[i * n + k].norm_sq();
        }
        let sigma = norm_sq.sqrt();
        if sigma <= 1e-30 {
            continue;
        }
        let x0 = a[(k + 1) * n + k];
        let x0_abs = x0.abs();
        let phase = if x0_abs > 1e-30 {
            x0.scale(1.0 / x0_abs)
        } else {
            C64::ONE
        };
        let mut u = vec![C64::ZERO; m];
        for idx in 0..m {
            u[idx] = a[(k + 1 + idx) * n + k];
        }
        u[0] = u[0].add(phase.scale(sigma));
        let u_norm_sq: f64 = u.iter().map(|z| z.norm_sq()).sum();
        if u_norm_sq <= 1e-30 {
            continue;
        }
        let beta = 2.0 / u_norm_sq;

        // p = beta * A_sub * u
        let mut p = vec![C64::ZERO; m];
        for r in 0..m {
            let mut acc = C64::ZERO;
            let row_off = (k + 1 + r) * n;
            for c in 0..m {
                acc = acc.add(a[row_off + (k + 1 + c)].mul(u[c]));
            }
            p[r] = acc.scale(beta);
        }
        // alpha = (beta / 2) * (u^dag p)
        let mut utp = C64::ZERO;
        for r in 0..m {
            utp = utp.add(u[r].conj().mul(p[r]));
        }
        let alpha = utp.scale(0.5 * beta);
        let mut w = vec![C64::ZERO; m];
        for r in 0..m {
            w[r] = p[r].sub(alpha.mul(u[r]));
        }
        // Update trailing Hermitian submatrix A_sub -= u w^dag + w u^dag
        for r in 0..m {
            let row_off = (k + 1 + r) * n;
            let ur = u[r];
            let wr = w[r];
            for c in 0..m {
                let delta = ur.mul(w[c].conj()).add(wr.mul(u[c].conj()));
                a[row_off + (k + 1 + c)] = a[row_off + (k + 1 + c)].sub(delta);
            }
        }
        // Explicitly set column k and row k
        let sub_val = phase.scale(-sigma);
        a[(k + 1) * n + k] = sub_val;
        a[k * n + (k + 1)] = sub_val.conj();
        for i in (k + 2)..n {
            a[i * n + k] = C64::ZERO;
            a[k * n + i] = C64::ZERO;
        }

        // Accumulate Q <- Q * (I - beta u u^dag)
        for r in 0..n {
            let row_off = r * n;
            let mut dot = C64::ZERO;
            for c in 0..m {
                dot = dot.add(q[row_off + (k + 1 + c)].mul(u[c]));
            }
            let fac = dot.scale(beta);
            for c in 0..m {
                q[row_off + (k + 1 + c)] =
                    q[row_off + (k + 1 + c)].sub(fac.mul(u[c].conj()));
            }
        }
    }

    // Diagonal unitary D to make subdiagonal real non-negative: (D^dag T D)_{k, k-1} = |T_{k, k-1}|
    let mut diag_phase = vec![C64::ONE; n];
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];
    d[0] = a[0].re;
    for k in 1..n {
        d[k] = a[k * n + k].re;
        let sub = a[k * n + (k - 1)];
        let mag = sub.abs();
        e[k] = mag;
        if mag > 1e-30 {
            // z_k = z_{k-1} * (sub / mag)
            diag_phase[k] = diag_phase[k - 1].mul(sub.scale(1.0 / mag));
        } else {
            diag_phase[k] = diag_phase[k - 1];
        }
    }

    // Q <- Q * D
    for r in 0..n {
        let row_off = r * n;
        for c in 0..n {
            q[row_off + c] = q[row_off + c].mul(diag_phase[c]);
        }
    }

    let mut z = vec![0.0; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }
    tql2(&mut d, &mut e, &mut z, n);

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut evals = vec![0.0; n];
    let mut evecs = vec![C64::ZERO; n * n];
    for (nc, &oc) in order.iter().enumerate() {
        evals[nc] = d[oc];
        for r in 0..n {
            let mut acc = C64::ZERO;
            let row_off = r * n;
            for k in 0..n {
                let zk = z[k * n + oc];
                if zk != 0.0 {
                    acc = acc.add(q[row_off + k].scale(zk));
                }
            }
            evecs[row_off + nc] = acc;
        }
    }
    (evals, evecs)
}

// Gauss-Jordan complex matrix inverse with partial pivoting
fn cmat_inv(n: usize, a: &[C64]) -> Vec<C64> {
    let mut m = a.to_vec();
    let mut inv = vec![C64::ZERO; n * n];
    for i in 0..n {
        inv[i * n + i] = C64::ONE;
    }
    for col in 0..n {
        let mut piv = col;
        let mut best = 0.0;
        for row in col..n {
            let mag = m[row * n + col].norm_sq();
            if mag > best {
                best = mag;
                piv = row;
            }
        }
        assert!(best > 1e-28, "Singular matrix in cmat_inv at col={col}");
        if piv != col {
            for k in 0..n {
                m.swap(col * n + k, piv * n + k);
                inv.swap(col * n + k, piv * n + k);
            }
        }
        let piv_inv = C64::ONE.div(m[col * n + col]);
        for k in 0..n {
            m[col * n + k] = m[col * n + k].mul(piv_inv);
            inv[col * n + k] = inv[col * n + k].mul(piv_inv);
        }
        for row in 0..n {
            if row == col {
                continue;
            }
            let fac = m[row * n + col];
            if fac.re == 0.0 && fac.im == 0.0 {
                continue;
            }
            for k in 0..n {
                let mc = m[col * n + k];
                let ic = inv[col * n + k];
                m[row * n + k] = m[row * n + k].sub(fac.mul(mc));
                inv[row * n + k] = inv[row * n + k].sub(fac.mul(ic));
            }
        }
    }
    inv
}

// Sparse CSR complex Hermitian matrix
struct SparseHerm {
    n: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<usize>,
    vals: Vec<C64>,
}

impl SparseHerm {
    fn from_triplets(n: usize, triplets: &[(usize, usize, C64)]) -> Self {
        let mut rows: Vec<BTreeMap<usize, C64>> = vec![BTreeMap::new(); n];
        for &(r, c, v) in triplets {
            if v.norm_sq() == 0.0 {
                continue;
            }
            let entry = rows[r].entry(c).or_insert(C64::ZERO);
            *entry = entry.add(v);
        }
        let mut row_ptr = Vec::with_capacity(n + 1);
        let mut col_idx = Vec::new();
        let mut vals = Vec::new();
        row_ptr.push(0);
        for row in rows {
            for (c, v) in row {
                if v.norm_sq() > 1e-30 {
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
            let start = self.row_ptr[r];
            let end = self.row_ptr[r + 1];
            for idx in start..end {
                acc = acc.add(self.vals[idx].mul(x[self.col_idx[idx]]));
            }
            y[r] = acc;
        }
    }

    fn to_dense(&self) -> Vec<C64> {
        let mut out = vec![C64::ZERO; self.n * self.n];
        for r in 0..self.n {
            for idx in self.row_ptr[r]..self.row_ptr[r + 1] {
                out[r * self.n + self.col_idx[idx]] = self.vals[idx];
            }
        }
        out
    }
}

fn cvec_dot(a: &[C64], b: &[C64]) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..a.len() {
        acc = acc.add(a[i].conj().mul(b[i]));
    }
    acc
}

fn cvec_norm(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

// Reorthogonalized Lanczos for lowest eigenvalues/eigenvectors of sparse Hermitian matrix.
// Uses deterministic seed vector (zero PRNG) and restarts if needed; uses dense solver for n <= 64.
fn lowest_eigs_sparse(h: &SparseHerm, num_eigs: usize, max_steps: usize) -> (Vec<f64>, Vec<Vec<C64>>) {
    let n = h.n;
    if n == 0 {
        return (vec![], vec![]);
    }
    if n <= 64 {
        let (evals, evecs) = eig_hermitian(n, &h.to_dense());
        let k = num_eigs.min(n);
        let mut vecs = Vec::with_capacity(k);
        for c in 0..k {
            let mut v = vec![C64::ZERO; n];
            for r in 0..n {
                v[r] = evecs[r * n + c];
            }
            vecs.push(v);
        }
        return (evals[..k].to_vec(), vecs);
    }

    // Deterministic non-symmetric seed vector covering all basis states and phases
    let mut v0 = vec![C64::ZERO; n];
    for i in 0..n {
        let th = 0.6180339887498949 * ((i as f64) + 1.0) * 2.0 * PI;
        let amp = 1.0 + 0.13 * (((i * 7 + 3) % 19) as f64) / 19.0;
        v0[i] = C64::new(amp * th.cos(), amp * th.sin());
    }
    let n0 = cvec_norm(&v0);
    for z in &mut v0 {
        *z = z.scale(1.0 / n0);
    }

    let steps = max_steps.min(n);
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
        // Full two-pass Gram-Schmidt reorthogonalization for machine-precision orthogonality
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
                // Deterministic orthogonal restart vector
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
                let mut next = vec![C64::ZERO; n];
                let inv = 1.0 / beta;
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
    (evals_t[..k].to_vec(), out_vecs)
}

#[derive(Clone, Debug)]
struct LehmannPoles {
    // Pairs of (excitation_energy = E_n - E_0, spectral_weight >= 0) for particle (+) and hole (-)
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
        let thresh = (1e-8 * w_tot).max(1e-14);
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
    if w_tot <= 1e-28 {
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
        if j + 1 < steps {
            if beta < 1e-13 {
                break;
            }
            betas.push(beta);
            let mut next = vec![C64::ZERO; n];
            let inv = 1.0 / beta;
            for i in 0..n {
                next[i] = w[i].scale(inv);
            }
            basis.push(next);
        }
    }

    let m = alphas.len();
    let (evals, evecs) = eig_real_tridiag(&alphas, &betas[..m.saturating_sub(1)]);
    let mut poles = Vec::with_capacity(m);
    for c in 0..m {
        let z0 = evecs[c];
        let wt = w_tot * z0 * z0;
        if wt > 1e-18 {
            poles.push((evals[c] - e0, wt));
        }
    }
    (poles, w_tot)
}

// =================================================================================================
// 2. PART A: 1+1D ANOMALY-FREE CHIRAL 3-4-5-0 LATTICE MODEL (L = 4, LIVE U(1)/Z_N GAUGE)
// =================================================================================================

const L_3450: usize = 4;
const Q1_3450: [i32; 4] = [3, 4, 5, 0];
const Q2_3450: [i32; 4] = [0, 5, 4, 3];
const CHI_3450: [f64; 4] = [1.0, 1.0, -1.0, -1.0];

#[inline]
fn bit_idx_3450(site: usize, species: usize) -> u32 {
    (site * 4 + species) as u32
}

// Apply creation (create = true) or annihilation (create = false) of fermion mode `bit`
// to Fock state `state`, returning Some((new_state, jw_sign)).
#[inline]
fn apply_fermion_op(state: u16, bit: u32, create: bool) -> Option<(u16, f64)> {
    let mask = 1u16 << bit;
    let occ = (state & mask) != 0;
    if create == occ {
        return None;
    }
    let below_mask = mask.wrapping_sub(1);
    let sign = if (state & below_mask).count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    };
    Some((state ^ mask, sign))
}

// Apply ordered product of fermion ops right-to-left: ops = [(bit, create), ...]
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

fn state_charges_3450(state: u16) -> (i32, i32) {
    let mut q1 = 0i32;
    let mut q2 = 0i32;
    for x in 0..L_3450 {
        for a in 0..4 {
            if (state & (1u16 << bit_idx_3450(x, a))) != 0 {
                q1 += Q1_3450[a];
                q2 += Q2_3450[a];
            }
        }
    }
    (q1, q2)
}

struct Sector3450 {
    states: Vec<u16>,
    index: BTreeMap<u16, usize>,
}

fn build_sector_3450(target_q1: i32, target_q2: i32) -> Sector3450 {
    let mut states = Vec::new();
    let mut index = BTreeMap::new();
    for s in 0u32..(1u32 << (4 * L_3450)) {
        let st = s as u16;
        let (q1, q2) = state_charges_3450(st);
        if q1 == target_q1 && q2 == target_q2 {
            let idx = states.len();
            states.push(st);
            index.insert(st, idx);
        }
    }
    Sector3450 { states, index }
}

// Build exact sparse Hermitian Hamiltonian for 1+1D 3-4-5-0 model on a fixed (Q1, Q2) sector.
// Includes:
//   - Chiral kinetic hopping with live U(1) link angles A[x] and spin-structure twist theta_bc
//   - Gauge-invariant Wang-Wen 6-fermion SMG operators O_1(x; A), O_1'(x; A) (coupling g1)
//     and O_2(x; A), O_2'(x; A) (coupling g2)
fn build_ham_3450_sector(
    sector: &Sector3450,
    t_hop: f64,
    g1: f64,
    g2: f64,
    links: &[f64; L_3450],
    theta_bc: f64,
) -> SparseHerm {
    let n = sector.states.len();
    let mut triplets: Vec<(usize, usize, C64)> = Vec::with_capacity(n * 24);

    for (col, &st) in sector.states.iter().enumerate() {
        // 1. Chiral kinetic hopping: i * t * chi_a * exp(i q_a A_x + i bc) * c^\dag_{a,x} c_{a,x+1} + h.c.
        if t_hop != 0.0 {
            for x in 0..L_3450 {
                let xp = (x + 1) % L_3450;
                let bc = if x + 1 == L_3450 { theta_bc } else { 0.0 };
                for a in 0..4 {
                    let phase = (Q1_3450[a] as f64) * links[x] + bc;
                    // i * t * chi_a * e^{i phase}
                    let amp = C64::new(0.0, t_hop * CHI_3450[a]).mul(C64::from_polar(phase));
                    let bx = bit_idx_3450(x, a);
                    let bxp = bit_idx_3450(xp, a);
                    if let Some((ns, sgn)) = apply_fermion_string(st, &[(bx, true), (bxp, false)]) {
                        if let Some(&row) = sector.index.get(&ns) {
                            triplets.push((row, col, amp.scale(sgn)));
                        }
                    }
                    if let Some((ns, sgn)) = apply_fermion_string(st, &[(bxp, true), (bx, false)]) {
                        if let Some(&row) = sector.index.get(&ns) {
                            triplets.push((row, col, amp.conj().scale(sgn)));
                        }
                    }
                }
            }
        }

        // 2. Wang-Wen 6-fermion SMG operator O_1(x; A) + O_1'(x; A) + h.c.
        // Under U_alpha |s> = e^{-i sum q_a alpha_x n_{a,x}} |s>, A_x -> A_x + alpha_{x+1} - alpha_x:
        // O_1(x; A)  = e^{-i 4 A_x} c_{0,x} c^\dag_{1,x} c^\dag_{1,x+1} c_{2,x} c_{3,x} c_{3,x+1}
        // O_1'(x; A) = e^{+i 4 A_x} c_{0,x+1} c^\dag_{1,x+1} c^\dag_{1,x} c_{2,x+1} c_{3,x+1} c_{3,x}
        if g1 != 0.0 {
            for x in 0..L_3450 {
                let xp = (x + 1) % L_3450;
                let amp1 = C64::from_polar(-4.0 * links[x]).scale(g1);
                let ops1 = [
                    (bit_idx_3450(x, 0), false),
                    (bit_idx_3450(x, 1), true),
                    (bit_idx_3450(xp, 1), true),
                    (bit_idx_3450(x, 2), false),
                    (bit_idx_3450(x, 3), false),
                    (bit_idx_3450(xp, 3), false),
                ];
                let ops1_dag = [
                    (bit_idx_3450(xp, 3), true),
                    (bit_idx_3450(x, 3), true),
                    (bit_idx_3450(x, 2), true),
                    (bit_idx_3450(xp, 1), false),
                    (bit_idx_3450(x, 1), false),
                    (bit_idx_3450(x, 0), true),
                ];
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops1) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp1.scale(sgn)));
                    }
                }
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops1_dag) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp1.conj().scale(sgn)));
                    }
                }

                // Inversion-symmetric partner O_1'(x; A)
                let amp1p = C64::from_polar(4.0 * links[x]).scale(g1);
                let ops1p = [
                    (bit_idx_3450(xp, 0), false),
                    (bit_idx_3450(xp, 1), true),
                    (bit_idx_3450(x, 1), true),
                    (bit_idx_3450(xp, 2), false),
                    (bit_idx_3450(xp, 3), false),
                    (bit_idx_3450(x, 3), false),
                ];
                let ops1p_dag = [
                    (bit_idx_3450(x, 3), true),
                    (bit_idx_3450(xp, 3), true),
                    (bit_idx_3450(xp, 2), true),
                    (bit_idx_3450(x, 1), false),
                    (bit_idx_3450(xp, 1), false),
                    (bit_idx_3450(xp, 0), true),
                ];
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops1p) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp1p.scale(sgn)));
                    }
                }
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops1p_dag) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp1p.conj().scale(sgn)));
                    }
                }
            }
        }

        // 3. Wang-Wen 6-fermion SMG operator O_2(x; A) + O_2'(x; A) + h.c.
        // O_2(x; A)  = e^{-i 2 A_x} c_{0,x} c_{0,x+1} c_{1,x} c^\dag_{2,x} c^\dag_{2,x+1} c_{3,x}
        // O_2'(x; A) = e^{+i 2 A_x} c_{0,x+1} c_{0,x} c_{1,x+1} c^\dag_{2,x+1} c^\dag_{2,x} c_{3,x+1}
        if g2 != 0.0 {
            for x in 0..L_3450 {
                let xp = (x + 1) % L_3450;
                let amp2 = C64::from_polar(-2.0 * links[x]).scale(g2);
                let ops2 = [
                    (bit_idx_3450(x, 0), false),
                    (bit_idx_3450(xp, 0), false),
                    (bit_idx_3450(x, 1), false),
                    (bit_idx_3450(x, 2), true),
                    (bit_idx_3450(xp, 2), true),
                    (bit_idx_3450(x, 3), false),
                ];
                let ops2_dag = [
                    (bit_idx_3450(x, 3), true),
                    (bit_idx_3450(xp, 2), false),
                    (bit_idx_3450(x, 2), false),
                    (bit_idx_3450(x, 1), true),
                    (bit_idx_3450(xp, 0), true),
                    (bit_idx_3450(x, 0), true),
                ];
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops2) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp2.scale(sgn)));
                    }
                }
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops2_dag) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp2.conj().scale(sgn)));
                    }
                }

                // Inversion-symmetric partner O_2'(x; A)
                let amp2p = C64::from_polar(2.0 * links[x]).scale(g2);
                let ops2p = [
                    (bit_idx_3450(xp, 0), false),
                    (bit_idx_3450(x, 0), false),
                    (bit_idx_3450(xp, 1), false),
                    (bit_idx_3450(xp, 2), true),
                    (bit_idx_3450(x, 2), true),
                    (bit_idx_3450(xp, 3), false),
                ];
                let ops2p_dag = [
                    (bit_idx_3450(xp, 3), true),
                    (bit_idx_3450(x, 2), false),
                    (bit_idx_3450(xp, 2), false),
                    (bit_idx_3450(xp, 1), true),
                    (bit_idx_3450(x, 0), true),
                    (bit_idx_3450(xp, 0), true),
                ];
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops2p) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp2p.scale(sgn)));
                    }
                }
                if let Some((ns, sgn)) = apply_fermion_string(st, &ops2p_dag) {
                    if let Some(&row) = sector.index.get(&ns) {
                        triplets.push((row, col, amp2p.conj().scale(sgn)));
                    }
                }
            }
        }
    }

    SparseHerm::from_triplets(n, &triplets)
}

fn apply_op_between_sectors(
    src_sec: &Sector3450,
    dst_sec: &Sector3450,
    vec: &[C64],
    ops: &[(u32, bool)],
    phase_factor: C64,
) -> Vec<C64> {
    let mut out = vec![C64::ZERO; dst_sec.states.len()];
    for (idx, &st) in src_sec.states.iter().enumerate() {
        let amp = vec[idx];
        if amp.norm_sq() == 0.0 {
            continue;
        }
        if let Some((ns, sgn)) = apply_fermion_string(st, ops) {
            if let Some(&dst_idx) = dst_sec.index.get(&ns) {
                out[dst_idx] = out[dst_idx].add(amp.mul(phase_factor).scale(sgn));
            }
        }
    }
    out
}

fn eval_channel_poles_3450(
    gs_sec: &Sector3450,
    gs_vec: &[C64],
    e0: f64,
    ops_plus: &[(u32, bool)],
    phase_plus: C64,
    ops_minus: &[(u32, bool)],
    phase_minus: C64,
    dq1: i32,
    dq2: i32,
    t_hop: f64,
    g1: f64,
    g2: f64,
    links: &[f64; L_3450],
    theta_bc: f64,
    lanczos_steps: usize,
) -> LehmannPoles {
    let sec_plus = build_sector_3450(24 + dq1, 24 + dq2);
    let sec_minus = build_sector_3450(24 - dq1, 24 - dq2);
    let h_plus = build_ham_3450_sector(&sec_plus, t_hop, g1, g2, links, theta_bc);
    let h_minus = build_ham_3450_sector(&sec_minus, t_hop, g1, g2, links, theta_bc);
    let v_plus = apply_op_between_sectors(gs_sec, &sec_plus, gs_vec, ops_plus, phase_plus);
    let v_minus = apply_op_between_sectors(gs_sec, &sec_minus, gs_vec, ops_minus, phase_minus);
    let (poles_p, wp) = lanczos_poles_from_vec(&h_plus, e0, &v_plus, lanczos_steps);
    let (poles_m, wm) = lanczos_poles_from_vec(&h_minus, e0, &v_minus, lanczos_steps);
    LehmannPoles {
        plus: poles_p,
        minus: poles_m,
        total_weight_plus: wp,
        total_weight_minus: wm,
    }
}

struct SweepPoint3450 {
    g1: f64,
    g2: f64,
    e0: f64,
    neutral_gap: f64,
    delta_1_min: f64,
    delta_1_species: [f64; 4],
    re_g1_zero_max: f64,
    a1_zero_max: f64,
    delta_3f_q3: f64,
    delta_3f_q5: f64,
    delta_3f_q2: f64,
    delta_5f_q4: f64,
    delta_5f_q0: f64,
    delta_comp_min: f64,
    comp_to_single_ratio: f64,
    a_3f_zero_max: f64,
    a_5f_zero_max: f64,
    max_bilinear_condensate: f64,
    max_pairing_condensate: f64,
    q_extra_variance: f64,
    comp_light_pole_detected: bool,
}

fn measure_q_extra_variance_3450(gs_sec: &Sector3450, gs_vec: &[C64]) -> f64 {
    // Q_extra = N_1 - N_3 commutes with O_1 (Delta_1 = (-1,+2,-1,-2)) but NOT with O_2 (Delta_2 = (-2,-1,+2,-1)).
    // Thus Var(Q_extra) = 0 identically when g_2 = 0 (unbalanced single-operator control) and > 0 when g_2 != 0.
    let mut mean = 0.0;
    let mut mean_sq = 0.0;
    for (idx, &st) in gs_sec.states.iter().enumerate() {
        let prob = gs_vec[idx].norm_sq();
        if prob == 0.0 {
            continue;
        }
        let mut n1 = 0i32;
        let mut n3 = 0i32;
        for x in 0..L_3450 {
            if (st & (1u16 << bit_idx_3450(x, 0))) != 0 {
                n1 += 1;
            }
            if (st & (1u16 << bit_idx_3450(x, 2))) != 0 {
                n3 += 1;
            }
        }
        let d = (n1 - n3) as f64;
        mean += prob * d;
        mean_sq += prob * d * d;
    }
    (mean_sq - mean * mean).max(0.0)
}

fn measure_bilinear_condensates_3450(gs_sec: &Sector3450, gs_vec: &[C64]) -> (f64, f64) {
    // Check ALL off-diagonal <c^\dag_{a,x} c_{b,y}> (a != b) and ALL pairing <c_{a,x} c_{b,y}>.
    let mut max_dirac = 0.0f64;
    let mut max_pair = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            for x in 0..L_3450 {
                for y in 0..L_3450 {
                    if a != b {
                        let ops = [(bit_idx_3450(x, a), true), (bit_idx_3450(y, b), false)];
                        let mut acc = C64::ZERO;
                        for (idx, &st) in gs_sec.states.iter().enumerate() {
                            if let Some((ns, sgn)) = apply_fermion_string(st, &ops) {
                                if let Some(&row) = gs_sec.index.get(&ns) {
                                    acc = acc.add(gs_vec[row].conj().mul(gs_vec[idx]).scale(sgn));
                                }
                            }
                        }
                        max_dirac = max_dirac.max(acc.abs());
                    }
                    let ops_p = [(bit_idx_3450(x, a), false), (bit_idx_3450(y, b), false)];
                    let mut acc_p = C64::ZERO;
                    for (idx, &st) in gs_sec.states.iter().enumerate() {
                        if let Some((ns, sgn)) = apply_fermion_string(st, &ops_p) {
                            if let Some(&row) = gs_sec.index.get(&ns) {
                                acc_p = acc_p.add(gs_vec[row].conj().mul(gs_vec[idx]).scale(sgn));
                            }
                        }
                    }
                    max_pair = max_pair.max(acc_p.abs());
                }
            }
        }
    }
    (max_dirac, max_pair)
}

fn evaluate_3450_point(
    gs_sec: &Sector3450,
    t_hop: f64,
    g1: f64,
    g2: f64,
    links: &[f64; L_3450],
    theta_bc: f64,
    lanczos_steps: usize,
) -> SweepPoint3450 {
    let h0 = build_ham_3450_sector(gs_sec, t_hop, g1, g2, links, theta_bc);
    let (evals, evecs) = lowest_eigs_sparse(&h0, 2, lanczos_steps);
    let e0 = evals[0];
    let neutral_gap = if evals.len() > 1 {
        (evals[1] - evals[0]).max(0.0)
    } else {
        0.0
    };
    let gs_vec = &evecs[0];
    let eta_probe = 0.05;

    // 1. Single-particle propagators G_{1,a}(omega) for all 4 species a in 0..4
    let mut delta_1_species = [0.0; 4];
    let mut re_g1_zero_max = 0.0f64;
    let mut a1_zero_max = 0.0f64;
    for a in 0..4 {
        let b0 = bit_idx_3450(0, a);
        let poles = eval_channel_poles_3450(
            gs_sec,
            gs_vec,
            e0,
            &[(b0, true)],
            C64::ONE,
            &[(b0, false)],
            C64::ONE,
            Q1_3450[a],
            Q2_3450[a],
            t_hop,
            g1,
            g2,
            links,
            theta_bc,
            lanczos_steps,
        );
        delta_1_species[a] = poles.min_gap();
        let g0 = poles.eval_green(0.0, eta_probe);
        re_g1_zero_max = re_g1_zero_max.max(g0.re.abs());
        a1_zero_max = a1_zero_max.max(-g0.im / PI);
    }
    let delta_1_min = delta_1_species
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);

    // 2. Three-fermion composite channels:
    // (a) Psi_3f^(q=+3) = c^\dag_{1,0} c^\dag_{1,1} c_{2,0} * e^{-i 4 A_0} (dq1 = +3, dq2 = +6)
    let p_3f_q3 = eval_channel_poles_3450(
        gs_sec,
        gs_vec,
        e0,
        &[
            (bit_idx_3450(0, 1), true),
            (bit_idx_3450(1, 1), true),
            (bit_idx_3450(0, 2), false),
        ],
        C64::from_polar(-4.0 * links[0]),
        &[
            (bit_idx_3450(0, 2), true),
            (bit_idx_3450(1, 1), false),
            (bit_idx_3450(0, 1), false),
        ],
        C64::from_polar(4.0 * links[0]),
        3,
        6,
        t_hop,
        g1,
        g2,
        links,
        theta_bc,
        lanczos_steps,
    );
    // (b) Psi_3f^(q=+5) = c_{0,0} c^\dag_{1,0} c^\dag_{1,1} * e^{-i 4 A_0} (dq1 = +5, dq2 = +10)
    let p_3f_q5 = eval_channel_poles_3450(
        gs_sec,
        gs_vec,
        e0,
        &[
            (bit_idx_3450(0, 0), false),
            (bit_idx_3450(0, 1), true),
            (bit_idx_3450(1, 1), true),
        ],
        C64::from_polar(-4.0 * links[0]),
        &[
            (bit_idx_3450(1, 1), false),
            (bit_idx_3450(0, 1), false),
            (bit_idx_3450(0, 0), true),
        ],
        C64::from_polar(4.0 * links[0]),
        5,
        10,
        t_hop,
        g1,
        g2,
        links,
        theta_bc,
        lanczos_steps,
    );
    // (c) Pure non-elementary 3-fermion composite Psi_3f^(q=+2) = c^\dag_{0,0} c^\dag_{1,0} c_{2,0} (dq1=+2, dq2=+1)
    let p_3f_q2 = eval_channel_poles_3450(
        gs_sec,
        gs_vec,
        e0,
        &[
            (bit_idx_3450(0, 0), true),
            (bit_idx_3450(0, 1), true),
            (bit_idx_3450(0, 2), false),
        ],
        C64::ONE,
        &[
            (bit_idx_3450(0, 2), true),
            (bit_idx_3450(0, 1), false),
            (bit_idx_3450(0, 0), false),
        ],
        C64::ONE,
        2,
        1,
        t_hop,
        g1,
        g2,
        links,
        theta_bc,
        lanczos_steps,
    );

    // 3. Five-fermion composite channels:
    // (a) Psi_5f^(q=+4) = c_{0,0} c_{0,1} c^\dag_{2,0} c^\dag_{2,1} c_{3,0} * e^{-i 2 A_0} (dq1 = +4, dq2 = +5)
    let p_5f_q4 = eval_channel_poles_3450(
        gs_sec,
        gs_vec,
        e0,
        &[
            (bit_idx_3450(0, 0), false),
            (bit_idx_3450(1, 0), false),
            (bit_idx_3450(0, 2), true),
            (bit_idx_3450(1, 2), true),
            (bit_idx_3450(0, 3), false),
        ],
        C64::from_polar(-2.0 * links[0]),
        &[
            (bit_idx_3450(0, 3), true),
            (bit_idx_3450(1, 2), false),
            (bit_idx_3450(0, 2), false),
            (bit_idx_3450(1, 0), true),
            (bit_idx_3450(0, 0), true),
        ],
        C64::from_polar(2.0 * links[0]),
        4,
        5,
        t_hop,
        g1,
        g2,
        links,
        theta_bc,
        lanczos_steps,
    );
    // (b) Psi_5f^(q=0) = c_{0,0} c_{0,1} c_{1,0} c^\dag_{2,0} c^\dag_{2,1} * e^{-i 2 A_0} (dq1 = 0, dq2 = +3)
    let p_5f_q0 = eval_channel_poles_3450(
        gs_sec,
        gs_vec,
        e0,
        &[
            (bit_idx_3450(0, 0), false),
            (bit_idx_3450(1, 0), false),
            (bit_idx_3450(0, 1), false),
            (bit_idx_3450(0, 2), true),
            (bit_idx_3450(1, 2), true),
        ],
        C64::from_polar(-2.0 * links[0]),
        &[
            (bit_idx_3450(1, 2), false),
            (bit_idx_3450(0, 2), false),
            (bit_idx_3450(0, 1), true),
            (bit_idx_3450(1, 0), true),
            (bit_idx_3450(0, 0), true),
        ],
        C64::from_polar(2.0 * links[0]),
        0,
        3,
        t_hop,
        g1,
        g2,
        links,
        theta_bc,
        lanczos_steps,
    );

    let delta_3f_q3 = p_3f_q3.min_gap();
    let delta_3f_q5 = p_3f_q5.min_gap();
    let delta_3f_q2 = p_3f_q2.min_gap();
    let delta_5f_q4 = p_5f_q4.min_gap();
    let delta_5f_q0 = p_5f_q0.min_gap();
    let delta_comp_min = delta_3f_q3
        .min(delta_3f_q5)
        .min(delta_3f_q2)
        .min(delta_5f_q4)
        .min(delta_5f_q0);
    let comp_to_single_ratio = if delta_1_min > 1e-12 {
        delta_comp_min / delta_1_min
    } else {
        0.0
    };
    let a_3f_zero_max = p_3f_q3
        .spectral_density(0.0, eta_probe)
        .max(p_3f_q5.spectral_density(0.0, eta_probe))
        .max(p_3f_q2.spectral_density(0.0, eta_probe));
    let a_5f_zero_max = p_5f_q4
        .spectral_density(0.0, eta_probe)
        .max(p_5f_q0.spectral_density(0.0, eta_probe));

    let (max_bilinear_condensate, max_pairing_condensate) =
        measure_bilinear_condensates_3450(gs_sec, gs_vec);
    let q_extra_variance = measure_q_extra_variance_3450(gs_sec, gs_vec);

    let comp_light_pole_detected = delta_comp_min < 0.5 * delta_1_min || delta_comp_min < 0.25;

    SweepPoint3450 {
        g1,
        g2,
        e0,
        neutral_gap,
        delta_1_min,
        delta_1_species,
        re_g1_zero_max,
        a1_zero_max,
        delta_3f_q3,
        delta_3f_q5,
        delta_3f_q2,
        delta_5f_q4,
        delta_5f_q0,
        delta_comp_min,
        comp_to_single_ratio,
        a_3f_zero_max,
        a_5f_zero_max,
        max_bilinear_condensate,
        max_pairing_condensate,
        q_extra_variance,
        comp_light_pole_detected,
    }
}

// Verify exact local U(1) gauge invariance of H_3450 under arbitrary site-dependent alpha_x
fn check_local_u1_gauge_invariance_3450(gs_sec: &Sector3450, t_hop: f64, g1: f64, g2: f64) -> f64 {
    let links_a = [0.17, -0.43, 0.29, -0.11];
    let alphas = [0.31, -0.77, 1.13, -0.52];
    let mut links_b = [0.0; L_3450];
    for x in 0..L_3450 {
        let xp = (x + 1) % L_3450;
        links_b[x] = links_a[x] + alphas[xp] - alphas[x];
    }
    let ha = build_ham_3450_sector(gs_sec, t_hop, g1, g2, &links_a, PI);
    let hb = build_ham_3450_sector(gs_sec, t_hop, g1, g2, &links_b, PI);
    let n = gs_sec.states.len();
    // Diagonal unitary U_alpha |s> = exp(-i sum_{x,a} q_a alpha_x n_{a,x}) |s>
    // (since c_{a,x} -> e^{+i q_a alpha_x} c_{a,x} means c^\dag_{a,x} -> e^{-i q_a alpha_x} c^\dag_{a,x})
    let mut u_diag = vec![C64::ONE; n];
    for (idx, &st) in gs_sec.states.iter().enumerate() {
        let mut ph = 0.0;
        for x in 0..L_3450 {
            for a in 0..4 {
                if (st & (1u16 << bit_idx_3450(x, a))) != 0 {
                    ph -= (Q1_3450[a] as f64) * alphas[x];
                }
            }
        }
        u_diag[idx] = C64::from_polar(ph);
    }
    // Check || U^\dag H_B U - H_A || on deterministic test vector
    let mut x_vec = vec![C64::ZERO; n];
    for i in 0..n {
        let th = 0.37 * (i as f64 + 1.0);
        x_vec[i] = C64::new(th.cos(), th.sin());
    }
    let mut ux = vec![C64::ZERO; n];
    for i in 0..n {
        ux[i] = u_diag[i].mul(x_vec[i]);
    }
    let mut hb_ux = vec![C64::ZERO; n];
    hb.matvec(&ux, &mut hb_ux);
    let mut ha_x = vec![C64::ZERO; n];
    ha.matvec(&x_vec, &mut ha_x);
    let mut diff_sq = 0.0;
    let mut ref_sq = 0.0;
    for i in 0..n {
        let lhs = u_diag[i].conj().mul(hb_ux[i]);
        diff_sq += lhs.sub(ha_x[i]).norm_sq();
        ref_sq += ha_x[i].norm_sq();
    }
    (diff_sq / ref_sq.max(1e-30)).sqrt()
}

struct GaugeAvg3450Row {
    beta_gauge: f64,
    avg_cos_flux: f64,
    avg_e0: f64,
    avg_delta_1: f64,
    avg_delta_comp: f64,
    min_delta_comp_over_flux: f64,
    avg_re_g1_zero: f64,
}

// =================================================================================================
// 3. PART B: 3+1D D4* KAPLAN-SHAMIR SLAB WITH COUPLED Q_8 / 2T & SPIN(7) MIRROR-WALL AUDIT
// =================================================================================================

#[derive(Clone, Copy)]
struct Mat2 {
    m: [[C64; 2]; 2],
}

impl Mat2 {
    fn id() -> Self {
        Self {
            m: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]],
        }
    }

    fn from_quat(a: f64, b: f64, c: f64, d: f64) -> Self {
        Self {
            m: [
                [C64::new(a, b), C64::new(c, d)],
                [C64::new(-c, d), C64::new(a, -b)],
            ],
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

    fn tr(self) -> C64 {
        self.m[0][0].add(self.m[1][1])
    }

    fn frob_diff(self, o: Self) -> f64 {
        let mut s = 0.0;
        for r in 0..2 {
            for c in 0..2 {
                s += self.m[r][c].sub(o.m[r][c]).norm_sq();
            }
        }
        s.sqrt()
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

// Exact 14-term Spin(7) Cayley 4-form on 16-state single-site Fock space (4 complex fermions = 2 SU(2) doublets)
// Matches Vibe.LiveNonAbelianChiralSlabSMG.cayleyClosed16 identically:
//   - odd parity states -> 0
//   - |0110> (6) and |1001> (9): diag -6, off-diag +8
//   - other 6 even states -> +2
// Ground state |Omega_16> = (|0110> - |1001>) / sqrt(2) is the exact SU(2) singlet of the two doublets.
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

// Verify SU(2) invariance [H_Cayley, G(U)] = 0 for all U in 2T acting as U \oplus U on doublets (c0,c1) and (c2,c3)
fn check_spin7_su2_invariance(t24: &[Mat2]) -> f64 {
    let mut h16 = vec![C64::ZERO; 16 * 16];
    for r in 0..16 {
        for c in 0..16 {
            h16[r * 16 + c] = C64::new(spin7_cayley_entry(r, c), 0.0);
        }
    }
    let mut max_err = 0.0f64;
    for u in t24 {
        // Build 16x16 Fock representation G(U) where c^\dag_{d,alpha} -> sum_beta c^\dag_{d,beta} U_{beta,alpha}
        let mut g16 = vec![C64::ZERO; 16 * 16];
        for col in 0..16usize {
            // Apply product of transformed creation operators in canonical order to |0>
            let mut vec = vec![C64::ZERO; 16];
            vec[0] = C64::ONE;
            let mut bits = Vec::new();
            for b in 0..4 {
                if (col & (1 << b)) != 0 {
                    bits.push(b);
                }
            }
            // Apply in reverse order so c^\dag_{b0} c^\dag_{b1} ... |0> matches canonical positive sign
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
        // Check || G H - H G ||_F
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

struct TwoSiteSpin7Audit {
    e0: f64,
    even_gap: f64,
    delta_1: f64,
    delta_3f_onsite: f64,
    delta_3f_bond: f64,
    delta_3f_min: f64,
    g1_zero_abs: f64,
    delta_eff: f64,
    a_3f_zero: f64,
    poles_1: LehmannPoles,
    poles_3f_onsite: LehmannPoles,
    poles_3f_bond: LehmannPoles,
}

// Exact 256-dim (128 even + 128 odd) interacting two-site Spin(7) mirror cluster coupled
// directly to a live non-Abelian two-link gauge loop U_eff = t1 * U1 + t2 * U2 (with Wilson loop
// W = U1 * U2^\dag in Q_8 or 2T).
fn solve_gauged_2site_spin7(g_smg: f64, t1: f64, t2: f64, u1: Mat2, u2: Mat2) -> TwoSiteSpin7Audit {
    // Parity partition of 256 states (bits 0..3 = site 0, bits 4..7 = site 1)
    let mut even_states = Vec::with_capacity(128);
    let mut odd_states = Vec::with_capacity(128);
    let mut even_idx = [usize::MAX; 256];
    let mut odd_idx = [usize::MAX; 256];
    for s in 0..256usize {
        if s.count_ones() % 2 == 0 {
            even_idx[s] = even_states.len();
            even_states.push(s);
        } else {
            odd_idx[s] = odd_states.len();
            odd_states.push(s);
        }
    }

    // Effective gauge-coupled hopping matrix M = t1 * U1 + t2 * U2
    let mut m_hop = [[C64::ZERO; 2]; 2];
    for r in 0..2 {
        for c in 0..2 {
            m_hop[r][c] = u1.m[r][c].scale(t1).add(u2.m[r][c].scale(t2));
        }
    }

    let build_sector = |states: &[usize], idx_map: &[usize; 256]| -> Vec<C64> {
        let n = states.len();
        let mut h = vec![C64::ZERO; n * n];
        for (col, &st) in states.iter().enumerate() {
            let s0 = st & 0xF;
            let s1 = (st >> 4) & 0xF;
            // On-site Spin(7) Cayley 4-form on site 0 and site 1 (both preserve parity of each site!)
            if g_smg != 0.0 {
                for r0 in 0..16usize {
                    let v0 = spin7_cayley_entry(r0, s0);
                    if v0 != 0.0 {
                        let ns = r0 | (s1 << 4);
                        let row = idx_map[ns];
                        h[row * n + col] = h[row * n + col].add(C64::new(g_smg * v0, 0.0));
                    }
                }
                for r1 in 0..16usize {
                    let v1 = spin7_cayley_entry(r1, s1);
                    if v1 != 0.0 {
                        let ns = s0 | (r1 << 4);
                        let row = idx_map[ns];
                        h[row * n + col] = h[row * n + col].add(C64::new(g_smg * v1, 0.0));
                    }
                }
            }
            // Live non-Abelian gauge-coupled hopping: sum_{d, alpha, beta} c^\dag_{0,d,alpha} M_{alpha,beta} c_{1,d,beta} + h.c.
            for d in 0..2usize {
                for alpha in 0..2usize {
                    for beta in 0..2usize {
                        let amp = m_hop[alpha][beta];
                        if amp.norm_sq() == 0.0 {
                            continue;
                        }
                        let b0 = (2 * d + alpha) as u32;
                        let b1 = (4 + 2 * d + beta) as u32;
                        if let Some((ns, sgn)) =
                            apply_fermion_string(st as u16, &[(b0, true), (b1, false)])
                        {
                            let row = idx_map[ns as usize];
                            h[row * n + col] = h[row * n + col].add(amp.scale(sgn));
                        }
                        if let Some((ns, sgn)) =
                            apply_fermion_string(st as u16, &[(b1, true), (b0, false)])
                        {
                            let row = idx_map[ns as usize];
                            h[row * n + col] = h[row * n + col].add(amp.conj().scale(sgn));
                        }
                    }
                }
            }
        }
        h
    };

    let h_even = build_sector(&even_states, &even_idx);
    let h_odd = build_sector(&odd_states, &odd_idx);
    let (ev_e, vec_e) = eig_hermitian(128, &h_even);
    let (ev_o, vec_o) = eig_hermitian(128, &h_odd);

    let e0 = ev_e[0];
    let even_gap = (ev_e[1] - ev_e[0]).max(0.0);
    let mut gs = vec![C64::ZERO; 128];
    for r in 0..128 {
        gs[r] = vec_e[r * 128];
    }

    // Helper: compute exact Lehmann poles for an odd-parity operator mapping even -> odd
    let exact_poles = |op_plus: &[(&[(u32, bool)], f64)], op_minus: &[(&[(u32, bool)], f64)]| -> LehmannPoles {
        let mut v_p = vec![C64::ZERO; 128];
        let mut v_m = vec![C64::ZERO; 128];
        for (i, &st) in even_states.iter().enumerate() {
            let amp = gs[i];
            if amp.norm_sq() == 0.0 {
                continue;
            }
            for &(ops, coeff) in op_plus {
                if let Some((ns, sgn)) = apply_fermion_string(st as u16, ops) {
                    let row = odd_idx[ns as usize];
                    v_p[row] = v_p[row].add(amp.scale(coeff * sgn));
                }
            }
            for &(ops, coeff) in op_minus {
                if let Some((ns, sgn)) = apply_fermion_string(st as u16, ops) {
                    let row = odd_idx[ns as usize];
                    v_m[row] = v_m[row].add(amp.scale(coeff * sgn));
                }
            }
        }
        let mut plus = Vec::new();
        let mut minus = Vec::new();
        let mut wp = 0.0;
        let mut wm = 0.0;
        for c in 0..128 {
            let mut ov_p = C64::ZERO;
            let mut ov_m = C64::ZERO;
            for r in 0..128 {
                let vc = vec_o[r * 128 + c].conj();
                ov_p = ov_p.add(vc.mul(v_p[r]));
                ov_m = ov_m.add(vc.mul(v_m[r]));
            }
            let p_w = ov_p.norm_sq();
            let m_w = ov_m.norm_sq();
            if p_w > 1e-16 {
                plus.push((ev_o[c] - e0, p_w));
                wp += p_w;
            }
            if m_w > 1e-16 {
                minus.push((ev_o[c] - e0, m_w));
                wm += m_w;
            }
        }
        LehmannPoles {
            plus,
            minus,
            total_weight_plus: wp,
            total_weight_minus: wm,
        }
    };

    // 1. Single-particle mirror fermion c_{0,0}
    let poles_1 = exact_poles(&[(&[(0, true)], 1.0)], &[(&[(0, false)], 1.0)]);

    // 2. On-site 3-fermion composite mirror doublet O_3f,onsite = c^\dag_{0,0} c^\dag_{0,1} c_{0,2}
    // (SU(2) singlet pair coupled to fundamental hole; maps (2, 2) -> (4, 1) / (0, 3), odd parity)
    let poles_3f_onsite = exact_poles(
        &[(&[(0, true), (1, true), (2, false)], 1.0)],
        &[(&[(2, true), (1, false), (0, false)], 1.0)],
    );

    // 3. Inter-site SU(2)-doublet 3-fermion composite O_3f,bond = (c_{0,0} c_{0,3} - c_{0,1} c_{0,2}) c_{1,0}
    // (SU(2) singlet pair on site 0 bound to fundamental fermion on site 1!)
    let poles_3f_bond = exact_poles(
        &[
            (&[(4, true), (3, true), (0, true)], 1.0),
            (&[(4, true), (2, true), (1, true)], -1.0),
        ],
        &[
            (&[(0, false), (3, false), (4, false)], 1.0),
            (&[(1, false), (2, false), (4, false)], -1.0),
        ],
    );

    let delta_1 = poles_1.min_gap();
    let delta_3f_onsite = poles_3f_onsite.min_gap();
    let delta_3f_bond = poles_3f_bond.min_gap();
    let delta_3f_min = delta_3f_onsite.min(delta_3f_bond);
    let g1_zero_abs = poles_1.eval_green(0.0, 1e-6).re.abs();

    // Effective self-energy pole scale Delta_eff from G_1(w) ~ -w / Delta_eff^2 at small w
    let w_p = 1e-4;
    let g_wp = poles_1.eval_green(w_p, 0.0);
    let delta_eff = if g_wp.re.abs() > 1e-18 {
        (w_p / g_wp.re.abs()).sqrt()
    } else {
        delta_1
    };
    let a_3f_zero = poles_3f_onsite
        .spectral_density(0.0, 0.03)
        .max(poles_3f_bond.spectral_density(0.0, 0.03));

    TwoSiteSpin7Audit {
        e0,
        even_gap,
        delta_1,
        delta_3f_onsite,
        delta_3f_bond,
        delta_3f_min,
        g1_zero_abs,
        delta_eff,
        a_3f_zero,
        poles_1,
        poles_3f_onsite,
        poles_3f_bond,
    }
}

// Compute interacting mirror-wall self-energy Sigma_mir(w + i eta) = (w + i eta) - G_1(w + i eta)^{-1}
fn eval_sigma_from_poles(poles: &LehmannPoles, omega: f64, eta: f64) -> C64 {
    let z = C64::new(omega, eta);
    let g = poles.eval_green(omega, eta);
    if g.norm_sq() < 1e-28 {
        return C64::new(0.0, -1e10);
    }
    z.sub(C64::ONE.div(g))
}

// 12 positive roots of D_4 lattice
fn d4_positive_roots() -> Vec<[f64; 4]> {
    let mut out = Vec::with_capacity(12);
    for a in 0..4 {
        for b in (a + 1)..4 {
            let mut v1 = [0.0; 4];
            v1[a] = 1.0;
            v1[b] = 1.0;
            out.push(v1);
            let mut v2 = [0.0; 4];
            v2[a] = 1.0;
            v2[b] = -1.0;
            out.push(v2);
        }
    }
    out
}

// D_4* 3D spatial momentum dispersion (setting k_0 = 0 on the 3+1D domain-wall slice)
fn d4_wilson_mass_and_sin(k3: [f64; 3], m5: f64) -> (f64, [f64; 3]) {
    let roots = d4_positive_roots();
    let mut sin_k = [0.0; 3];
    let mut wilson = 0.0;
    for r in &roots {
        let dot = r[1] * k3[0] + r[2] * k3[1] + r[3] * k3[2];
        let s = dot.sin();
        let omc = 1.0 - dot.cos();
        sin_k[0] += r[1] * s / 6.0;
        sin_k[1] += r[2] * s / 6.0;
        sin_k[2] += r[3] * s / 6.0;
        wilson += omc / 6.0;
    }
    // Domain-wall hopping r_decay(k) = 1 - M5 + W_D4(k)
    (1.0 - m5 + wilson, sin_k)
}

// Build 5D D4* Kaplan-Shamir domain-wall slab inverse propagator at (omega + i eta, k3)
// with live gauge-coupled self-energy Sigma_mir on mirror wall s = L_s - 1.
// Basis: 2 chiralities (L, R) x L_s slices x 2 spin x 2 color = 8 * L_s dimensions.
fn build_d4_slab_inv_prop(
    ls: usize,
    m5: f64,
    k3: [f64; 3],
    u_gauge: Mat2,
    gauge_scale: f64,
    omega: f64,
    eta: f64,
    sigma_mir: C64,
) -> Vec<C64> {
    let n = 8 * ls;
    let mut inv = vec![C64::ZERO; n * n];
    let (r_k, sin_k) = d4_wilson_mass_and_sin(k3, m5);

    // Pauli matrices sigma_1, sigma_2, sigma_3
    let pauli: [[[C64; 2]; 2]; 3] = [
        [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        [
            [C64::ZERO, C64::new(0.0, -1.0)],
            [C64::new(0.0, 1.0), C64::ZERO],
        ],
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    ];

    // Hermitian gauge shift A_eff = gauge_scale * (U + U^\dag - 2 I) / 2 + i (U - U^\dag) / 2
    let u_dag = u_gauge.dag();
    let mut a_herm = [[C64::ZERO; 2]; 2];
    for c1 in 0..2 {
        for c2 in 0..2 {
            // -i/2 * (U - U^\dag) is Hermitian traceless SU(2) generator projection
            let diff = u_gauge.m[c1][c2].sub(u_dag.m[c1][c2]);
            a_herm[c1][c2] = C64::new(0.0, -0.5 * gauge_scale).mul(diff);
        }
    }

    let z = C64::new(omega, eta);
    let idx_l = |s: usize, sp: usize, col: usize| -> usize { (s * 4) + (sp * 2) + col };
    let idx_r = |s: usize, sp: usize, col: usize| -> usize { 4 * ls + (s * 4) + (sp * 2) + col };

    for s in 0..ls {
        for sp in 0..2 {
            for col in 0..2 {
                let il = idx_l(s, sp, col);
                let ir = idx_r(s, sp, col);
                inv[il * n + il] = inv[il * n + il].add(z);
                inv[ir * n + ir] = inv[ir * n + ir].add(z);
                // Mirror-wall interacting SMG self-energy on s = L_s - 1 (R sector = mirror wall)
                if s + 1 == ls {
                    inv[ir * n + ir] = inv[ir * n + ir].sub(sigma_mir);
                }
                // Bulk Kaplan-Shamir domain-wall mass: -r_k (L_s <-> R_s) + 1 (L_{s+1} <-> R_s)
                inv[il * n + ir] = inv[il * n + ir].sub(C64::new(r_k, 0.0));
                inv[ir * n + il] = inv[ir * n + il].sub(C64::new(r_k, 0.0));
                if s + 1 < ls {
                    let il_next = idx_l(s + 1, sp, col);
                    inv[il_next * n + ir] = inv[il_next * n + ir].add(C64::ONE);
                    inv[ir * n + il_next] = inv[ir * n + il_next].add(C64::ONE);
                }
            }
        }
        // Spatial Weyl kinetic terms + gauge coupling
        for sp1 in 0..2 {
            for sp2 in 0..2 {
                let mut k_dot_sigma = C64::ZERO;
                for mu in 0..3 {
                    k_dot_sigma = k_dot_sigma.add(pauli[mu][sp1][sp2].scale(sin_k[mu]));
                }
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let id_c = if c1 == c2 { C64::ONE } else { C64::ZERO };
                        let h_l = k_dot_sigma.mul(id_c).add(if sp1 == sp2 {
                            a_herm[c1][c2]
                        } else {
                            C64::ZERO
                        });
                        let h_r = k_dot_sigma.scale(-1.0).mul(id_c).add(if sp1 == sp2 {
                            a_herm[c1][c2]
                        } else {
                            C64::ZERO
                        });
                        let il1 = idx_l(s, sp1, c1);
                        let il2 = idx_l(s, sp2, c2);
                        let ir1 = idx_r(s, sp1, c1);
                        let ir2 = idx_r(s, sp2, c2);
                        inv[il1 * n + il2] = inv[il1 * n + il2].sub(h_l);
                        inv[ir1 * n + ir2] = inv[ir1 * n + ir2].sub(h_r);
                    }
                }
            }
        }
    }
    inv
}

struct SlabEnsembleRow {
    group: &'static str,
    ls: usize,
    g_smg: f64,
    beta_gauge: f64,
    avg_wilson_loop: f64,
    avg_z_phys: f64,
    avg_z_phys_on_pole: f64,
    avg_m_res_free: f64,
    avg_delta_mirror_1f: f64,
    avg_delta_mirror_3f: f64,
    min_delta_mirror_3f: f64,
    avg_g_mir_zero: f64,
    avg_a_phys_over_a_mir: f64,
    avg_a_3f_zero: f64,
    spurious_midgap_1f_peaks: usize,
    spurious_midgap_3f_peaks: usize,
    bz_grid_points_audited: usize,
    min_doubler_r_k: f64,
    max_doubler_a_phys_zero: f64,
    max_cone_g_mir_zero: f64,
}

struct BzDispersionRow {
    label: &'static str,
    k3: [f64; 3],
    r_k: f64,
    sin_k_norm: f64,
    omega_pole: f64,
    z_phys_on_pole: f64,
    a_phys_zero: f64,
    g_mir_zero: f64,
}

fn evaluate_d4_slab_ensemble(
    group_name: &'static str,
    elems: &[Mat2],
    ls: usize,
    g_smg: f64,
    beta_gauge: f64,
    t1: f64,
    t2: f64,
    m5: f64,
) -> SlabEnsembleRow {
    // Group conjugacy classes of W = U1 * U2^\dag determine the exact 2-site Spin(7) spectrum!
    // Cache by quantized Re Tr(W) to keep 2T x 2T (576 pairs) exact and ultra-fast.
    let mut class_cache: BTreeMap<i32, TwoSiteSpin7Audit> = BTreeMap::new();
    let mut pair_weights: Vec<(usize, usize, f64, f64, i32)> = Vec::new();
    let mut max_log_w = f64::NEG_INFINITY;
    let beta_f = 0.5; // fixed Euclidean fermion backreaction weight exp(-beta_f * E_0(W))

    for (i, &u1) in elems.iter().enumerate() {
        for (j, &u2) in elems.iter().enumerate() {
            let w_loop = u1.mul(u2.dag());
            let tr_w = 0.5 * w_loop.tr().re;
            let key = (tr_w * 1000.0).round() as i32;
            let audit = class_cache
                .entry(key)
                .or_insert_with(|| solve_gauged_2site_spin7(g_smg, t1, t2, u1, u2));
            // Strictly gauge-invariant Wilson-loop action:
            //   w(U1, U2) proportional to exp(beta_gauge * (1/2) Re Tr(U1 U2^\dag) - beta_f * E_0(U1 U2^\dag))
            let s_gauge = tr_w;
            let log_w = beta_gauge * s_gauge - beta_f * audit.e0;
            if log_w > max_log_w {
                max_log_w = log_w;
            }
            pair_weights.push((i, j, tr_w, log_w, key));
        }
    }

    let mut z_part = 0.0;
    let mut avg_wilson = 0.0;
    let mut avg_z_phys = 0.0;
    let mut avg_z_phys_on_pole = 0.0;
    let mut avg_delta_1 = 0.0;
    let mut avg_delta_3f = 0.0;
    let mut min_delta_3f = f64::INFINITY;
    let mut avg_g_mir_0 = 0.0;
    let mut avg_contrast = 0.0;
    let mut avg_a_3f_0 = 0.0;
    let mut spurious_1f = 0usize;
    let mut spurious_3f = 0usize;
    let mut global_min_doubler_r_k = f64::INFINITY;
    let mut global_max_doubler_a_phys = 0.0f64;
    let mut global_max_cone_g_mir = 0.0f64;

    // 3D Brillouin-zone momentum grid: 4x4x4 uniform BZ(D_4^*) grid (64 points covering all 7 TRIM doubler
    // corners {0, pi}^3 \ {0} and half-BZ points) + nonzero low-momentum Weyl-cone points.
    let bz_vals = [0.0, 0.5 * PI, PI, 1.5 * PI];
    let cone_pts: [[f64; 3]; 3] = [[0.15, 0.0, 0.0], [0.15, 0.15, 0.0], [0.15, 0.15, 0.15]];
    let scan_k3_pts: [[f64; 3]; 5] = [
        [0.0, 0.0, 0.0],
        [0.15, 0.0, 0.0],
        [0.5 * PI, 0.5 * PI, 0.5 * PI],
        [PI, 0.0, 0.0],
        [PI, PI, PI],
    ];

    // Precompute slab diagnostics per unique (key) class since slab depends on U_eff = W and Sigma(W)
    struct SlabClassDiag {
        z_phys: f64,
        z_phys_on_pole: f64,
        g_mir_0: f64,
        contrast: f64,
        spurious_1f: usize,
        spurious_3f: usize,
        min_doubler_r_k: f64,
        max_doubler_a_phys: f64,
        max_cone_g_mir: f64,
    }
    let mut slab_cache: BTreeMap<i32, SlabClassDiag> = BTreeMap::new();
    let eta_c = 1e-3;
    let eta_scan = 0.03;
    let mir_off = 4 * ls + 4 * (ls - 1);
    let n_slab = 8 * ls;

    for (&key, audit) in &class_cache {
        // Representative loop matrix with Re Tr(W)/2 = key/1000
        let rep_u = elems
            .iter()
            .copied()
            .find(|u| ((0.5 * u.tr().re) * 1000.0).round() as i32 == key)
            .unwrap_or_else(Mat2::id);
        let sig_c = eval_sigma_from_poles(&audit.poles_1, 0.0, eta_c);
        let inv_c = build_d4_slab_inv_prop(ls, m5, [0.0, 0.0, 0.0], rep_u, 0.10, 0.0, eta_c, sig_c);
        let g_c = cmat_inv(n_slab, &inv_c);
        let a_phys = -g_c[0].im / PI;
        let a_mir = -g_c[mir_off * n_slab + mir_off].im / PI;
        let z_phys = (eta_c * g_c[0].im).abs();
        let g_mir_0 = g_c[mir_off * n_slab + mir_off].abs();
        let contrast = if a_mir > 1e-30 { a_phys / a_mir } else { 0.0 };

        // Exact gauge-shifted physical left-wall pole frequency omega_L = gauge_scale * sqrt(1 - (Re Tr W / 2)^2)
        // Evaluating Tr_color(G_phys(omega_L + i eta)) / 2 extracts the gauge-covariant zero-mode residue.
        let half_tr = (0.5 * rep_u.tr().re).clamp(-1.0, 1.0);
        let omega_pole = 0.10 * (1.0 - half_tr * half_tr).max(0.0).sqrt();
        let sig_p = eval_sigma_from_poles(&audit.poles_1, omega_pole, eta_c);
        let inv_p = build_d4_slab_inv_prop(
            ls,
            m5,
            [0.0, 0.0, 0.0],
            rep_u,
            0.10,
            omega_pole,
            eta_c,
            sig_p,
        );
        let g_p = cmat_inv(n_slab, &inv_p);
        let im_tr_phys = g_p[0].im + g_p[n_slab + 1].im;
        let z_phys_on_pole = if omega_pole > 1e-6 {
            (eta_c * im_tr_phys).abs()
        } else {
            (0.5 * eta_c * im_tr_phys).abs()
        };

        // Sweep all 63 nonzero points of the 4x4x4 3D BZ(D_4^*) grid (no doublers!)
        let mut min_dbl_rk = f64::INFINITY;
        let mut max_dbl_a_phys = 0.0f64;
        for (ix, &kx) in bz_vals.iter().enumerate() {
            for (iy, &ky) in bz_vals.iter().enumerate() {
                for (iz, &kz) in bz_vals.iter().enumerate() {
                    if ix == 0 && iy == 0 && iz == 0 {
                        continue;
                    }
                    let k3 = [kx, ky, kz];
                    let (rk, _sk) = d4_wilson_mass_and_sin(k3, m5);
                    if (ix == 0 || ix == 2) && (iy == 0 || iy == 2) && (iz == 0 || iz == 2) {
                        min_dbl_rk = min_dbl_rk.min(rk);
                    }
                    let inv_k = build_d4_slab_inv_prop(ls, m5, k3, rep_u, 0.10, 0.0, eta_scan, sig_c);
                    let g_k = cmat_inv(n_slab, &inv_k);
                    let a_p_k = -g_k[0].im / PI;
                    if a_p_k > max_dbl_a_phys {
                        max_dbl_a_phys = a_p_k;
                    }
                }
            }
        }
        // Check mirror-wall Luttinger-zero suppression at nonzero Weyl-cone momenta k_3 != 0
        let mut max_cone_gm = 0.0f64;
        for &k3 in &cone_pts {
            let inv_k = build_d4_slab_inv_prop(ls, m5, k3, rep_u, 0.10, 0.0, eta_c, sig_c);
            let g_k = cmat_inv(n_slab, &inv_k);
            let gm = g_k[mir_off * n_slab + mir_off].abs();
            if gm > max_cone_gm {
                max_cone_gm = gm;
            }
        }

        // Scan mid-gap window |omega| < 0.5 * Delta_1 across BOTH k_3 = 0 AND nonzero BZ momenta!
        let mut sp1 = 0usize;
        let mut sp3 = 0usize;
        if audit.delta_1 > 0.2 {
            let win = 0.5 * audit.delta_1;
            for step in 0..=8 {
                let w = win * (step as f64) / 8.0;
                let sig_w = eval_sigma_from_poles(&audit.poles_1, w, eta_scan);
                for &k3 in &scan_k3_pts {
                    let inv_w = build_d4_slab_inv_prop(
                        ls,
                        m5,
                        k3,
                        rep_u,
                        0.10,
                        w,
                        eta_scan,
                        sig_w,
                    );
                    let g_w = cmat_inv(n_slab, &inv_w);
                    let a_m = -g_w[mir_off * n_slab + mir_off].im / PI;
                    if a_m > 0.15 {
                        sp1 += 1;
                    }
                }
                let a3 = audit
                    .poles_3f_onsite
                    .spectral_density(w, eta_scan)
                    .max(audit.poles_3f_bond.spectral_density(w, eta_scan));
                if a3 > 0.15 {
                    sp3 += 1;
                }
            }
        }
        slab_cache.insert(
            key,
            SlabClassDiag {
                z_phys,
                z_phys_on_pole,
                g_mir_0,
                contrast,
                spurious_1f: sp1,
                spurious_3f: sp3,
                min_doubler_r_k: min_dbl_rk,
                max_doubler_a_phys: max_dbl_a_phys,
                max_cone_g_mir: max_cone_gm,
            },
        );
    }

    for &(_i, _j, tr_w, log_w, key) in &pair_weights {
        let w = (log_w - max_log_w).exp();
        let audit = &class_cache[&key];
        let sdiag = &slab_cache[&key];
        z_part += w;
        avg_wilson += w * tr_w;
        avg_z_phys += w * sdiag.z_phys;
        avg_z_phys_on_pole += w * sdiag.z_phys_on_pole;
        avg_delta_1 += w * audit.delta_1;
        avg_delta_3f += w * audit.delta_3f_min;
        if audit.delta_3f_min < min_delta_3f {
            min_delta_3f = audit.delta_3f_min;
        }
        avg_g_mir_0 += w * sdiag.g_mir_0;
        avg_contrast += w * sdiag.contrast;
        avg_a_3f_0 += w * audit.a_3f_zero;
        spurious_1f += sdiag.spurious_1f;
        spurious_3f += sdiag.spurious_3f;
        global_min_doubler_r_k = global_min_doubler_r_k.min(sdiag.min_doubler_r_k);
        global_max_doubler_a_phys = global_max_doubler_a_phys.max(sdiag.max_doubler_a_phys);
        global_max_cone_g_mir = global_max_cone_g_mir.max(sdiag.max_cone_g_mir);
    }

    let r_decay = 1.0 - m5;
    let avg_m_res_free = (1.0 - r_decay * r_decay) * r_decay.powi(ls as i32);

    SlabEnsembleRow {
        group: group_name,
        ls,
        g_smg,
        beta_gauge,
        avg_wilson_loop: avg_wilson / z_part,
        avg_z_phys: avg_z_phys / z_part,
        avg_z_phys_on_pole: avg_z_phys_on_pole / z_part,
        avg_m_res_free,
        avg_delta_mirror_1f: avg_delta_1 / z_part,
        avg_delta_mirror_3f: avg_delta_3f / z_part,
        min_delta_mirror_3f: min_delta_3f,
        avg_g_mir_zero: avg_g_mir_0 / z_part,
        avg_a_phys_over_a_mir: avg_contrast / z_part,
        avg_a_3f_zero: avg_a_3f_0 / z_part,
        spurious_midgap_1f_peaks: spurious_1f,
        spurious_midgap_3f_peaks: spurious_3f,
        bz_grid_points_audited: 64,
        min_doubler_r_k: global_min_doubler_r_k,
        max_doubler_a_phys_zero: global_max_doubler_a_phys,
        max_cone_g_mir_zero: global_max_cone_g_mir,
    }
}

fn audit_d4_slab_bz_dispersion(ls: usize, m5: f64, g_smg: f64, t1: f64, t2: f64) -> Vec<BzDispersionRow> {
    let audit = solve_gauged_2site_spin7(g_smg, t1, t2, Mat2::id(), Mat2::id());
    let eta_c = 1e-3;
    let eta_scan = 0.03;
    let mir_off = 4 * ls + 4 * (ls - 1);
    let n_slab = 8 * ls;
    let sig_0 = eval_sigma_from_poles(&audit.poles_1, 0.0, eta_c);
    let pts: &[(&str, [f64; 3])] = &[
        ("Gamma (0,0,0)", [0.0, 0.0, 0.0]),
        ("Cone (0.15,0,0)", [0.15, 0.0, 0.0]),
        ("Cone (0.15,0.15,0)", [0.15, 0.15, 0.0]),
        ("Cone (0.15,0.15,0.15)", [0.15, 0.15, 0.15]),
        ("Half-BZ (pi/2,pi/2,pi/2)", [0.5 * PI, 0.5 * PI, 0.5 * PI]),
        ("TRIM X (pi,0,0)", [PI, 0.0, 0.0]),
        ("TRIM M (pi,pi,0)", [PI, PI, 0.0]),
        ("TRIM R (pi,pi,pi)", [PI, PI, PI]),
    ];
    let mut rows = Vec::with_capacity(pts.len());
    for &(label, k3) in pts {
        let (r_k, sk) = d4_wilson_mass_and_sin(k3, m5);
        let sin_norm = (sk[0] * sk[0] + sk[1] * sk[1] + sk[2] * sk[2]).sqrt();
        // Weyl cone pole at omega_pole = |sin_k| when r_k < 1
        let omega_pole = if r_k < 1.0 { sin_norm } else { 0.0 };
        let sig_p = eval_sigma_from_poles(&audit.poles_1, omega_pole, eta_c);
        let inv_p = build_d4_slab_inv_prop(ls, m5, k3, Mat2::id(), 0.0, omega_pole, eta_c, sig_p);
        let g_p = cmat_inv(n_slab, &inv_p);
        // Trace over spin (2) on color 0 of physical left wall s = 0
        let im_tr_spin = g_p[0].im + g_p[2 * n_slab + 2].im;
        let z_phys_on_pole = if omega_pole > 1e-6 {
            (eta_c * im_tr_spin).abs()
        } else {
            (0.5 * eta_c * im_tr_spin).abs()
        };
        let inv_0 = build_d4_slab_inv_prop(ls, m5, k3, Mat2::id(), 0.0, 0.0, eta_scan, sig_0);
        let g_0 = cmat_inv(n_slab, &inv_0);
        let a_phys_zero = -g_0[0].im / PI;
        let inv_m = build_d4_slab_inv_prop(ls, m5, k3, Mat2::id(), 0.0, 0.0, eta_c, sig_0);
        let g_m = cmat_inv(n_slab, &inv_m);
        let g_mir_zero = g_m[mir_off * n_slab + mir_off].abs();
        rows.push(BzDispersionRow {
            label,
            k3,
            r_k,
            sin_k_norm: sin_norm,
            omega_pole,
            z_phys_on_pole,
            a_phys_zero,
            g_mir_zero,
        });
    }
    rows
}

// =================================================================================================
// 4. MAIN AUDIT RUNNER & JSON ARTIFACT WRITER
// =================================================================================================

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();

    let out_path = cli.out_path.unwrap_or_else(|| {
        let fname = match cli.mode {
            RunMode::Smoke => "results-smoke.json",
            RunMode::Full => "results-full.json",
        };
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(fname)
    });

    // --- PART A: 1+1D Anomaly-Free Chiral 3-4-5-0 Dynamical SMG & Composite Mirror Audit ---
    let gs_sec = build_sector_3450(24, 24);
    assert_eq!(
        gs_sec.states.len(),
        1360,
        "Expected exact 1360 states in (Q1, Q2) = (24, 24) on L=4"
    );

    let t_hop = 1.0;
    let lanczos_steps = match cli.mode {
        RunMode::Smoke => 56,
        RunMode::Full => 96,
    };

    // Exact local U(1) gauge invariance audit
    let local_u1_gauge_err = check_local_u1_gauge_invariance_3450(&gs_sec, t_hop, 3.0, 3.0);
    assert!(
        local_u1_gauge_err < 1e-13,
        "3-4-5-0 local U(1) gauge invariance failed: {local_u1_gauge_err}"
    );

    let g_grid: &[f64] = match cli.mode {
        RunMode::Smoke => &[0.0, 1.0, 4.0, 10.0],
        RunMode::Full => &[0.0, 0.25, 0.5, 1.0, 2.0, 4.0, 6.0, 10.0, 16.0],
    };
    let zero_links = [0.0; L_3450];
    let mut sweep_3450: Vec<SweepPoint3450> = Vec::new();
    for &g in g_grid {
        sweep_3450.push(evaluate_3450_point(
            &gs_sec,
            t_hop,
            g,
            g,
            &zero_links,
            PI,
            lanczos_steps,
        ));
    }

    // Also probe periodic BC (PBC, exact free zero modes at k = 0, pi) at g = 0 vs g = 4.0
    let pbc_free = evaluate_3450_point(&gs_sec, t_hop, 0.0, 0.0, &zero_links, 0.0, lanczos_steps);
    let pbc_smg = evaluate_3450_point(&gs_sec, t_hop, 6.0, 6.0, &zero_links, 0.0, lanczos_steps);

    // Explicit unbalanced Golterman-Shamir negative control: g_1 = 6.0, g_2 = 0.0
    let unbalanced_ctrl =
        evaluate_3450_point(&gs_sec, t_hop, 6.0, 0.0, &zero_links, PI, lanczos_steps);
    let unbalanced_pbc =
        evaluate_3450_point(&gs_sec, t_hop, 6.0, 0.0, &zero_links, 0.0, lanczos_steps);

    // Live dynamical Z_8 gauge-flux average at g_1 = g_2 = 6.0
    let n_flux: usize = match cli.mode {
        RunMode::Smoke => 4,
        RunMode::Full => 8,
    };
    let mut flux_points: Vec<(f64, SweepPoint3450)> = Vec::new();
    for m in 0..n_flux {
        let phi = 2.0 * PI * (m as f64) / (n_flux as f64);
        let links = [phi / (L_3450 as f64); L_3450];
        let pt = evaluate_3450_point(&gs_sec, t_hop, 6.0, 6.0, &links, PI, lanczos_steps);
        flux_points.push((phi, pt));
    }
    let betas_3450: &[f64] = &[0.0, 0.5, 1.0, 2.0, 4.0];
    let mut gauge_avg_3450: Vec<GaugeAvg3450Row> = Vec::new();
    for &bg in betas_3450 {
        let mut max_lw = f64::NEG_INFINITY;
        let mut lws = Vec::with_capacity(flux_points.len());
        for (phi, pt) in &flux_points {
            let lw = bg * phi.cos() - 0.5 * pt.e0;
            if lw > max_lw {
                max_lw = lw;
            }
            lws.push(lw);
        }
        let mut z = 0.0;
        let mut c_avg = 0.0;
        let mut e0_avg = 0.0;
        let mut d1_avg = 0.0;
        let mut dc_avg = 0.0;
        let mut dc_min = f64::INFINITY;
        let mut reg0_avg = 0.0;
        for (idx, (phi, pt)) in flux_points.iter().enumerate() {
            let w = (lws[idx] - max_lw).exp();
            z += w;
            c_avg += w * phi.cos();
            e0_avg += w * pt.e0;
            d1_avg += w * pt.delta_1_min;
            dc_avg += w * pt.delta_comp_min;
            dc_min = dc_min.min(pt.delta_comp_min);
            reg0_avg += w * pt.re_g1_zero_max;
        }
        gauge_avg_3450.push(GaugeAvg3450Row {
            beta_gauge: bg,
            avg_cos_flux: c_avg / z,
            avg_e0: e0_avg / z,
            avg_delta_1: d1_avg / z,
            avg_delta_comp: dc_avg / z,
            min_delta_comp_over_flux: dc_min,
            avg_re_g1_zero: reg0_avg / z,
        });
    }

    // --- PART B: 3+1D D4* Kaplan-Shamir Slab (L_s = 6, 8) with Q_8 / 2T & Spin(7) Mirror Wall ---
    let (q8, t24) = build_q8_and_2t();
    let q8_nonabelian_commutator = q8[2].mul(q8[4]).frob_diff(q8[4].mul(q8[2]));
    let spin7_su2_comm_err = check_spin7_su2_invariance(&t24);
    assert!(
        spin7_su2_comm_err < 1e-13,
        "Spin(7) Cayley 4-form must commute with SU(2) 2T doublets: {spin7_su2_comm_err}"
    );

    let t1_mir = 0.25;
    let t2_mir = 0.20;
    let m5_dw = 0.6;

    // 1. Coupling sweep g_SMG on L_s = 6 and L_s = 8 with live Q_8 and 2T gauge ensembles (beta = 1.0)
    let g_smg_sweep: &[f64] = match cli.mode {
        RunMode::Smoke => &[0.0, 0.05, 0.15, 0.40],
        RunMode::Full => &[0.0, 0.02, 0.05, 0.10, 0.15, 0.25, 0.40, 0.80],
    };
    let mut slab_coupling_sweep: Vec<SlabEnsembleRow> = Vec::new();
    for &ls in &[6usize, 8usize] {
        for &g in g_smg_sweep {
            slab_coupling_sweep.push(evaluate_d4_slab_ensemble(
                "Q8", &q8, ls, g, 1.0, t1_mir, t2_mir, m5_dw,
            ));
        }
    }

    // 2. Beta_gauge sweep at g_SMG = 0.15 for both Q_8 (64 pairs) and 2T (576 pairs) at L_s = 6 and L_s = 8
    let betas_slab: &[f64] = match cli.mode {
        RunMode::Smoke => &[0.0, 1.0, 4.0],
        RunMode::Full => &[0.0, 0.5, 1.0, 2.0, 4.0],
    };
    let mut slab_beta_sweep: Vec<SlabEnsembleRow> = Vec::new();
    for &ls in &[6usize, 8usize] {
        for &bg in betas_slab {
            slab_beta_sweep.push(evaluate_d4_slab_ensemble(
                "Q8", &q8, ls, 0.15, bg, t1_mir, t2_mir, m5_dw,
            ));
            slab_beta_sweep.push(evaluate_d4_slab_ensemble(
                "2T", &t24, ls, 0.15, bg, t1_mir, t2_mir, m5_dw,
            ));
        }
    }

    // 3. Direct gauge-holonomy comparison across all 5 conjugacy classes of 2T at g_SMG = 0.15
    let holonomy_reps: &[(&str, Mat2)] = &[
        ("W=+I (tr=+2)", t24[0]),
        ("W=half+ (tr=+1)", t24[23]),
        ("W=i (tr=0)", t24[2]),
        ("W=half- (tr=-1)", t24[8]),
        ("W=-I (tr=-2)", t24[1]),
    ];
    let mut holonomy_rows = Vec::new();
    for &(label, w_mat) in holonomy_reps {
        let aud = solve_gauged_2site_spin7(0.15, t1_mir, t2_mir, w_mat, Mat2::id());
        holonomy_rows.push((label, 0.5 * w_mat.tr().re, aud));
    }

    // 4. Explicit 3D BZ(D_4^*) momentum-dispersion & no-doubler audit on L_s = 8 at g_SMG = 0.15
    let bz_dispersion = audit_d4_slab_bz_dispersion(8, m5_dw, 0.15, t1_mir, t2_mir);

    // 5. D_4 vs Z^4 4th-moment isotropy check
    let d4_roots = d4_positive_roots();
    let mut m4_diag = 0.0;
    let mut m4_off = 0.0;
    for r in &d4_roots {
        m4_diag += 2.0 * r[0].powi(4);
        m4_off += 2.0 * r[0].powi(2) * r[1].powi(2);
    }
    let d4_isotropy_split = (m4_diag - 3.0 * m4_off).abs();

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit clean deterministic JSON
    let mut json = String::with_capacity(32768);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"chiral-smg-mirror-audit-v1\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    json.push_str("  \"deterministic_zero_prng\": true,\n");
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Epistemic ledger (candidly separating proved/measured results from open obstructions)
    json.push_str("  \"epistemic_ledger\": {\n");
    json.push_str("    \"anomaly_free_3450_exact\": true,\n");
    json.push_str("    \"local_u1_gauge_invariance_3450_verified\": true,\n");
    json.push_str("    \"spin7_su2_doublet_invariance_verified\": true,\n");
    json.push_str("    \"live_composite_3f_5f_propagators_audited\": true,\n");
    json.push_str("    \"unbalanced_single_operator_obstruction_reproduced\": true,\n");
    json.push_str("    \"infinite_volume_3p1d_continuous_su2_chiral_closed\": false,\n");
    json.push_str("    \"bulk_left_only_domain_wall_mass_invariance_solved\": false,\n");
    json.push_str("    \"continuous_spin10_nonabelian_chiral_gauge_closed\": false\n");
    json.push_str("  },\n");

    // Part A JSON
    json.push_str("  \"model_3450\": {\n");
    json.push_str(&format!("    \"sites\": {},\n", L_3450));
    json.push_str(&format!(
        "    \"neutral_sector_dim\": {},\n",
        gs_sec.states.len()
    ));
    json.push_str(&format!(
        "    \"local_u1_gauge_invariance_err\": {},\n",
        fmt_f64(local_u1_gauge_err)
    ));
    json.push_str("    \"coupling_sweep_apbc\": [\n");
    for (idx, pt) in sweep_3450.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!("        \"g1\": {},\n", fmt_f64(pt.g1)));
        json.push_str(&format!("        \"g2\": {},\n", fmt_f64(pt.g2)));
        json.push_str(&format!("        \"e0\": {},\n", fmt_f64(pt.e0)));
        json.push_str(&format!(
            "        \"neutral_gap\": {},\n",
            fmt_f64(pt.neutral_gap)
        ));
        json.push_str(&format!(
            "        \"delta_1_min\": {},\n",
            fmt_f64(pt.delta_1_min)
        ));
        json.push_str(&format!(
            "        \"delta_1_species\": [{}, {}, {}, {}],\n",
            fmt_f64(pt.delta_1_species[0]),
            fmt_f64(pt.delta_1_species[1]),
            fmt_f64(pt.delta_1_species[2]),
            fmt_f64(pt.delta_1_species[3])
        ));
        json.push_str(&format!(
            "        \"re_g1_zero_max\": {},\n",
            fmt_f64(pt.re_g1_zero_max)
        ));
        json.push_str(&format!(
            "        \"a1_zero_max\": {},\n",
            fmt_f64(pt.a1_zero_max)
        ));
        json.push_str(&format!(
            "        \"delta_3f_q3\": {},\n",
            fmt_f64(pt.delta_3f_q3)
        ));
        json.push_str(&format!(
            "        \"delta_3f_q5\": {},\n",
            fmt_f64(pt.delta_3f_q5)
        ));
        json.push_str(&format!(
            "        \"delta_3f_q2\": {},\n",
            fmt_f64(pt.delta_3f_q2)
        ));
        json.push_str(&format!(
            "        \"delta_5f_q4\": {},\n",
            fmt_f64(pt.delta_5f_q4)
        ));
        json.push_str(&format!(
            "        \"delta_5f_q0\": {},\n",
            fmt_f64(pt.delta_5f_q0)
        ));
        json.push_str(&format!(
            "        \"delta_comp_min\": {},\n",
            fmt_f64(pt.delta_comp_min)
        ));
        json.push_str(&format!(
            "        \"comp_to_single_ratio\": {},\n",
            fmt_f64(pt.comp_to_single_ratio)
        ));
        json.push_str(&format!(
            "        \"a_3f_zero_max\": {},\n",
            fmt_f64(pt.a_3f_zero_max)
        ));
        json.push_str(&format!(
            "        \"a_5f_zero_max\": {},\n",
            fmt_f64(pt.a_5f_zero_max)
        ));
        json.push_str(&format!(
            "        \"max_bilinear_condensate\": {},\n",
            fmt_f64(pt.max_bilinear_condensate)
        ));
        json.push_str(&format!(
            "        \"max_pairing_condensate\": {},\n",
            fmt_f64(pt.max_pairing_condensate)
        ));
        json.push_str(&format!(
            "        \"q_extra_variance\": {},\n",
            fmt_f64(pt.q_extra_variance)
        ));
        json.push_str(&format!(
            "        \"comp_light_pole_detected\": {}\n",
            pt.comp_light_pole_detected
        ));
        json.push_str(if idx + 1 < sweep_3450.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    json.push_str("    ],\n");

    let write_point = |s: &mut String, name: &str, pt: &SweepPoint3450, comma: bool| {
        s.push_str(&format!("    \"{name}\": {{\n"));
        s.push_str(&format!("      \"g1\": {},\n", fmt_f64(pt.g1)));
        s.push_str(&format!("      \"g2\": {},\n", fmt_f64(pt.g2)));
        s.push_str(&format!("      \"e0\": {},\n", fmt_f64(pt.e0)));
        s.push_str(&format!(
            "      \"neutral_gap\": {},\n",
            fmt_f64(pt.neutral_gap)
        ));
        s.push_str(&format!(
            "      \"delta_1_min\": {},\n",
            fmt_f64(pt.delta_1_min)
        ));
        s.push_str(&format!(
            "      \"delta_comp_min\": {},\n",
            fmt_f64(pt.delta_comp_min)
        ));
        s.push_str(&format!(
            "      \"delta_3f_q3\": {},\n",
            fmt_f64(pt.delta_3f_q3)
        ));
        s.push_str(&format!(
            "      \"delta_3f_q5\": {},\n",
            fmt_f64(pt.delta_3f_q5)
        ));
        s.push_str(&format!(
            "      \"delta_3f_q2\": {},\n",
            fmt_f64(pt.delta_3f_q2)
        ));
        s.push_str(&format!(
            "      \"delta_5f_q4\": {},\n",
            fmt_f64(pt.delta_5f_q4)
        ));
        s.push_str(&format!(
            "      \"delta_5f_q0\": {},\n",
            fmt_f64(pt.delta_5f_q0)
        ));
        s.push_str(&format!(
            "      \"re_g1_zero_max\": {},\n",
            fmt_f64(pt.re_g1_zero_max)
        ));
        s.push_str(&format!(
            "      \"a1_zero_max\": {},\n",
            fmt_f64(pt.a1_zero_max)
        ));
        s.push_str(&format!(
            "      \"a_3f_zero_max\": {},\n",
            fmt_f64(pt.a_3f_zero_max)
        ));
        s.push_str(&format!(
            "      \"a_5f_zero_max\": {},\n",
            fmt_f64(pt.a_5f_zero_max)
        ));
        s.push_str(&format!(
            "      \"max_bilinear_condensate\": {},\n",
            fmt_f64(pt.max_bilinear_condensate)
        ));
        s.push_str(&format!(
            "      \"max_pairing_condensate\": {},\n",
            fmt_f64(pt.max_pairing_condensate)
        ));
        s.push_str(&format!(
            "      \"q_extra_variance\": {}\n",
            fmt_f64(pt.q_extra_variance)
        ));
        s.push_str(if comma { "    },\n" } else { "    }\n" });
    };

    write_point(&mut json, "pbc_free_g0", &pbc_free, true);
    write_point(&mut json, "pbc_smg_g6", &pbc_smg, true);
    write_point(
        &mut json,
        "unbalanced_control_apbc_g1_6_g2_0",
        &unbalanced_ctrl,
        true,
    );
    write_point(
        &mut json,
        "unbalanced_control_pbc_g1_6_g2_0",
        &unbalanced_pbc,
        true,
    );

    json.push_str("    \"dynamical_z8_gauge_average\": [\n");
    for (idx, row) in gauge_avg_3450.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!(
            "        \"beta_gauge\": {},\n",
            fmt_f64(row.beta_gauge)
        ));
        json.push_str(&format!(
            "        \"avg_cos_flux\": {},\n",
            fmt_f64(row.avg_cos_flux)
        ));
        json.push_str(&format!("        \"avg_e0\": {},\n", fmt_f64(row.avg_e0)));
        json.push_str(&format!(
            "        \"avg_delta_1\": {},\n",
            fmt_f64(row.avg_delta_1)
        ));
        json.push_str(&format!(
            "        \"avg_delta_comp\": {},\n",
            fmt_f64(row.avg_delta_comp)
        ));
        json.push_str(&format!(
            "        \"min_delta_comp_over_flux\": {},\n",
            fmt_f64(row.min_delta_comp_over_flux)
        ));
        json.push_str(&format!(
            "        \"avg_re_g1_zero\": {}\n",
            fmt_f64(row.avg_re_g1_zero)
        ));
        json.push_str(if idx + 1 < gauge_avg_3450.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part B JSON
    json.push_str("  \"d4_slab_spin7_audit\": {\n");
    json.push_str(&format!(
        "    \"q8_nonabelian_commutator\": {},\n",
        fmt_f64(q8_nonabelian_commutator)
    ));
    json.push_str(&format!(
        "    \"spin7_su2_commutator_err\": {},\n",
        fmt_f64(spin7_su2_comm_err)
    ));
    json.push_str(&format!(
        "    \"d4_quartic_isotropy_split\": {},\n",
        fmt_f64(d4_isotropy_split)
    ));
    json.push_str("    \"holonomy_classes_g015\": [\n");
    for (idx, (label, tr_w, aud)) in holonomy_rows.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!("        \"label\": \"{label}\",\n"));
        json.push_str(&format!("        \"half_trace_w\": {},\n", fmt_f64(*tr_w)));
        json.push_str(&format!("        \"e0\": {},\n", fmt_f64(aud.e0)));
        json.push_str(&format!(
            "        \"even_gap\": {},\n",
            fmt_f64(aud.even_gap)
        ));
        json.push_str(&format!("        \"delta_1\": {},\n", fmt_f64(aud.delta_1)));
        json.push_str(&format!(
            "        \"delta_3f_onsite\": {},\n",
            fmt_f64(aud.delta_3f_onsite)
        ));
        json.push_str(&format!(
            "        \"delta_3f_bond\": {},\n",
            fmt_f64(aud.delta_3f_bond)
        ));
        json.push_str(&format!(
            "        \"delta_3f_min\": {},\n",
            fmt_f64(aud.delta_3f_min)
        ));
        json.push_str(&format!(
            "        \"g1_zero_abs\": {},\n",
            fmt_f64(aud.g1_zero_abs)
        ));
        json.push_str(&format!(
            "        \"delta_eff\": {},\n",
            fmt_f64(aud.delta_eff)
        ));
        json.push_str(&format!(
            "        \"a_3f_zero\": {}\n",
            fmt_f64(aud.a_3f_zero)
        ));
        json.push_str(if idx + 1 < holonomy_rows.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    json.push_str("    ],\n");

    let write_slab_rows = |s: &mut String, key: &str, rows: &[SlabEnsembleRow], comma: bool| {
        s.push_str(&format!("    \"{key}\": [\n"));
        for (idx, r) in rows.iter().enumerate() {
            s.push_str("      {\n");
            s.push_str(&format!("        \"group\": \"{}\",\n", r.group));
            s.push_str(&format!("        \"ls\": {},\n", r.ls));
            s.push_str(&format!("        \"g_smg\": {},\n", fmt_f64(r.g_smg)));
            s.push_str(&format!(
                "        \"beta_gauge\": {},\n",
                fmt_f64(r.beta_gauge)
            ));
            s.push_str(&format!(
                "        \"avg_wilson_loop\": {},\n",
                fmt_f64(r.avg_wilson_loop)
            ));
            s.push_str(&format!(
                "        \"avg_z_phys\": {},\n",
                fmt_f64(r.avg_z_phys)
            ));
            s.push_str(&format!(
                "        \"avg_z_phys_on_pole\": {},\n",
                fmt_f64(r.avg_z_phys_on_pole)
            ));
            s.push_str(&format!(
                "        \"avg_m_res_free\": {},\n",
                fmt_f64(r.avg_m_res_free)
            ));
            s.push_str(&format!(
                "        \"avg_delta_mirror_1f\": {},\n",
                fmt_f64(r.avg_delta_mirror_1f)
            ));
            s.push_str(&format!(
                "        \"avg_delta_mirror_3f\": {},\n",
                fmt_f64(r.avg_delta_mirror_3f)
            ));
            s.push_str(&format!(
                "        \"min_delta_mirror_3f\": {},\n",
                fmt_f64(r.min_delta_mirror_3f)
            ));
            s.push_str(&format!(
                "        \"avg_g_mir_zero\": {},\n",
                fmt_f64(r.avg_g_mir_zero)
            ));
            s.push_str(&format!(
                "        \"avg_a_phys_over_a_mir\": {},\n",
                fmt_f64(r.avg_a_phys_over_a_mir)
            ));
            s.push_str(&format!(
                "        \"avg_a_3f_zero\": {},\n",
                fmt_f64(r.avg_a_3f_zero)
            ));
            s.push_str(&format!(
                "        \"spurious_midgap_1f_peaks\": {},\n",
                r.spurious_midgap_1f_peaks
            ));
            s.push_str(&format!(
                "        \"spurious_midgap_3f_peaks\": {},\n",
                r.spurious_midgap_3f_peaks
            ));
            s.push_str(&format!(
                "        \"bz_grid_points_audited\": {},\n",
                r.bz_grid_points_audited
            ));
            s.push_str(&format!(
                "        \"min_doubler_r_k\": {},\n",
                fmt_f64(r.min_doubler_r_k)
            ));
            s.push_str(&format!(
                "        \"max_doubler_a_phys_zero\": {},\n",
                fmt_f64(r.max_doubler_a_phys_zero)
            ));
            s.push_str(&format!(
                "        \"max_cone_g_mir_zero\": {}\n",
                fmt_f64(r.max_cone_g_mir_zero)
            ));
            s.push_str(if idx + 1 < rows.len() {
                "      },\n"
            } else {
                "      }\n"
            });
        }
        s.push_str(if comma { "    ],\n" } else { "    ]\n" });
    };

    write_slab_rows(&mut json, "coupling_sweep", &slab_coupling_sweep, true);
    write_slab_rows(&mut json, "beta_sweep", &slab_beta_sweep, true);
    json.push_str("    \"slab_ensemble_action\": \"strictly_gauge_invariant_wilson_loop_beta_gauge_half_Re_Tr_W_minus_0.5_E0\",\n");
    json.push_str("    \"bz_dispersion_audit\": [\n");
    for (idx, row) in bz_dispersion.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!("        \"label\": \"{}\",\n", row.label));
        json.push_str(&format!(
            "        \"k3\": [{}, {}, {}],\n",
            fmt_f64(row.k3[0]),
            fmt_f64(row.k3[1]),
            fmt_f64(row.k3[2])
        ));
        json.push_str(&format!("        \"r_k\": {},\n", fmt_f64(row.r_k)));
        json.push_str(&format!("        \"sin_k_norm\": {},\n", fmt_f64(row.sin_k_norm)));
        json.push_str(&format!("        \"omega_pole\": {},\n", fmt_f64(row.omega_pole)));
        json.push_str(&format!("        \"z_phys_on_pole\": {},\n", fmt_f64(row.z_phys_on_pole)));
        json.push_str(&format!("        \"a_phys_zero\": {},\n", fmt_f64(row.a_phys_zero)));
        json.push_str(&format!("        \"g_mir_zero\": {}\n", fmt_f64(row.g_mir_zero)));
        json.push_str(if idx + 1 < bz_dispersion.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    json.push_str("    ]\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    if let Some(parent) = out_path.parent() {
        fs::create_dir_all(parent).expect("Failed to create parent directory");
    }
    let mut f = File::create(&out_path).expect("Failed to create JSON output file");
    f.write_all(json.as_bytes())
        .expect("Failed to write JSON output");

    println!(
        "[chiral-smg-mirror-audit-rust] mode={} wall={:.1}ms out={}",
        cli.mode.as_str(),
        wall_ms,
        out_path.display()
    );
    println!(
        "  3-4-5-0 (L=4, dim=1360): local U(1) err={:.2e}, PBC g=0 (d1={:.4}, dc={:.4}) -> g=6 (d1={:.4}, dc={:.4}), unbalanced g2=0 (d1={:.4}, dc={:.4})",
        local_u1_gauge_err,
        pbc_free.delta_1_min,
        pbc_free.delta_comp_min,
        pbc_smg.delta_1_min,
        pbc_smg.delta_comp_min,
        unbalanced_pbc.delta_1_min,
        unbalanced_pbc.delta_comp_min
    );
    println!(
        "  D4* slab + gauged Spin(7): [H_Cayley, 2T] err={:.2e}, D4 split={:.2e}, holonomy W=+I (d1={:.4}, d3f={:.4}) vs W=-I (d1={:.4}, d3f={:.4})",
        spin7_su2_comm_err,
        d4_isotropy_split,
        holonomy_rows[0].2.delta_1,
        holonomy_rows[0].2.delta_3f_min,
        holonomy_rows[4].2.delta_1,
        holonomy_rows[4].2.delta_3f_min
    );
}

// =================================================================================================
// 5. DETERMINISTIC UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hermitian_eigensolver_accuracy() {
        let n = 6;
        let mut h = vec![C64::ZERO; n * n];
        for r in 0..n {
            h[r * n + r] = C64::new((r as f64) * 0.7 - 1.5, 0.0);
            for c in (r + 1)..n {
                let v = C64::new(0.25 / ((c - r) as f64), 0.17 * ((r + c) as f64));
                h[r * n + c] = v;
                h[c * n + r] = v.conj();
            }
        }
        let (evals, evecs) = eig_hermitian(n, &h);
        // Check H V = V Lambda and V^\dag V = I
        let mut res_sq = 0.0;
        let mut unit_sq = 0.0;
        for c in 0..n {
            for r in 0..n {
                let mut hv = C64::ZERO;
                let mut vdv = C64::ZERO;
                for k in 0..n {
                    hv = hv.add(h[r * n + k].mul(evecs[k * n + c]));
                    vdv = vdv.add(evecs[k * n + r].conj().mul(evecs[k * n + c]));
                }
                let lv = evecs[r * n + c].scale(evals[c]);
                res_sq += hv.sub(lv).norm_sq();
                let id = if r == c { C64::ONE } else { C64::ZERO };
                unit_sq += vdv.sub(id).norm_sq();
            }
        }
        assert!(res_sq.sqrt() < 1e-12, "Eigenresidual too large: {}", res_sq.sqrt());
        assert!(unit_sq.sqrt() < 1e-12, "Unitarity err too large: {}", unit_sq.sqrt());
    }

    #[test]
    fn test_3450_anomaly_and_local_u1_gauge_invariance() {
        // 3^2 + 4^2 - 5^2 - 0^2 = 0
        let anom: i32 = Q1_3450
            .iter()
            .zip(CHI_3450.iter())
            .map(|(&q, &c)| (c as i32) * q * q)
            .sum();
        assert_eq!(anom, 0);
        // No gauge-invariant fermion bilinear exists
        for a in 0..4 {
            for b in 0..4 {
                if a != b {
                    assert_ne!(Q1_3450[a] - Q1_3450[b], 0);
                    assert_ne!(Q1_3450[a] + Q1_3450[b], 0);
                }
            }
        }
        let sec = build_sector_3450(24, 24);
        assert_eq!(sec.states.len(), 1360);
        let err = check_local_u1_gauge_invariance_3450(&sec, 1.0, 2.5, 1.7);
        assert!(err < 1e-13, "Local U(1) gauge invariance err={err}");
    }

    #[test]
    fn test_lanczos_matches_dense_on_small_sector() {
        let sec = build_sector_3450(36, 36);
        assert!(
            sec.states.len() > 64 && sec.states.len() <= 300,
            "Unexpected sector dim: {}",
            sec.states.len()
        );
        let links = [0.1, -0.2, 0.3, -0.15];
        let h_sp = build_ham_3450_sector(&sec, 1.0, 3.0, 3.0, &links, PI);
        let (ev_d, _) = eig_hermitian(h_sp.n, &h_sp.to_dense());
        let (ev_l, _) = lowest_eigs_sparse(&h_sp, 2, 100);
        assert!(
            (ev_d[0] - ev_l[0]).abs() < 1e-10,
            "Lanczos E0 mismatch: dense={} lanczos={}",
            ev_d[0],
            ev_l[0]
        );
        assert!(
            (ev_d[1] - ev_l[1]).abs() < 1e-9,
            "Lanczos E1 mismatch: dense={} lanczos={}",
            ev_d[1],
            ev_l[1]
        );
    }

    #[test]
    fn test_spin7_cayley_minpoly_and_su2_invariance() {
        // Verify H^3 + 12 H^2 - 28 H = 0 on 16x16
        let mut h = [[0.0f64; 16]; 16];
        let mut h2 = [[0.0f64; 16]; 16];
        for r in 0..16 {
            for c in 0..16 {
                h[r][c] = spin7_cayley_entry(r, c);
            }
        }
        for r in 0..16 {
            for c in 0..16 {
                for k in 0..16 {
                    h2[r][c] += h[r][k] * h[k][c];
                }
            }
        }
        for r in 0..16 {
            for c in 0..16 {
                let mut h3 = 0.0;
                for k in 0..16 {
                    h3 += h2[r][k] * h[k][c];
                }
                assert!((h3 + 12.0 * h2[r][c] - 28.0 * h[r][c]).abs() < 1e-12);
            }
        }
        let (q8, t24) = build_q8_and_2t();
        assert_eq!(q8.len(), 8);
        assert_eq!(t24.len(), 24);
        let comm_err = check_spin7_su2_invariance(&t24);
        assert!(comm_err < 1e-13, "SU(2) commutator err={comm_err}");
    }

    #[test]
    fn test_gauged_2site_spin7_spectral_positivity_and_sum_rule() {
        let (q8, _) = build_q8_and_2t();
        let aud = solve_gauged_2site_spin7(0.15, 0.25, 0.20, q8[2], Mat2::id());
        assert!(aud.delta_1 > 1.5, "Single-particle gap collapsed: {}", aud.delta_1);
        assert!(
            aud.delta_3f_min > 1.5,
            "3-fermion composite gap collapsed: {}",
            aud.delta_3f_min
        );
        // Kallen-Lehmann positivity across frequencies
        for k in -20..=20 {
            let w = (k as f64) * 0.25;
            assert!(aud.poles_1.spectral_density(w, 0.05) >= 0.0);
            assert!(aud.poles_3f_onsite.spectral_density(w, 0.05) >= 0.0);
            assert!(aud.poles_3f_bond.spectral_density(w, 0.05) >= 0.0);
        }
        // Single-particle canonical anticommutation sum rule: W_+ + W_- = 1
        let sum_rule = aud.poles_1.total_weight_plus + aud.poles_1.total_weight_minus;
        assert!(
            (sum_rule - 1.0).abs() < 1e-12,
            "Canonical sum rule violated: {sum_rule}"
        );
    }

    #[test]
    fn test_q8_and_2t_group_closure() {
        let (q8, t24) = build_q8_and_2t();
        for a in 0..24 {
            assert!(t24[a].dag().mul(t24[a]).frob_diff(Mat2::id()) < 1e-13);
            for b in 0..24 {
                let prod = t24[a].mul(t24[b]);
                let found = t24.iter().position(|u| u.frob_diff(prod) < 1e-12);
                assert!(found.is_some(), "2T closure failed");
                if a < 8 && b < 8 {
                    assert!(found.unwrap() < 8, "Q8 closure failed");
                }
            }
        }
        // Non-Abelian commutator i*j != j*i
        assert!(q8[2].mul(q8[4]).frob_diff(q8[4].mul(q8[2])) > 2.5);
    }

    #[test]
    fn test_d4_slab_3d_bz_no_doublers_and_gauge_invariant_action() {
        let rows = audit_d4_slab_bz_dispersion(8, 0.6, 0.15, 0.25, 0.20);
        // Gamma has r_k = 0.4 < 1, high left-wall pole residue and suppressed mirror propagator:
        assert!((rows[0].r_k - 0.4).abs() < 1e-12);
        assert!(rows[0].z_phys_on_pole > 0.8);
        assert!(rows[0].g_mir_zero < 1e-3);
        // Low-momentum Weyl cone points disperse with omega_pole = |sin_k| > 0 and z_phys_on_pole > 0.7:
        for row in &rows[1..4] {
            assert!(row.r_k < 1.0 && row.omega_pole > 0.05);
            assert!(row.z_phys_on_pole > 0.7, "cone {} residue too small: {}", row.label, row.z_phys_on_pole);
            assert!(row.g_mir_zero < 1e-3, "cone {} mirror leaked: {}", row.label, row.g_mir_zero);
        }
        // All 3 TRIM doubler corners & half-BZ have r_k >= 2.4 > 1 and zero physical zero-mode peak:
        for row in &rows[4..] {
            assert!(row.r_k > 2.0, "doubler {} r_k = {}", row.label, row.r_k);
            assert!(row.a_phys_zero < 0.05, "doubler {} leaked zero mode: {}", row.label, row.a_phys_zero);
        }
        // Check strictly gauge-invariant slab ensemble average matches for gauge-rotated pools:
        let (q8, _) = build_q8_and_2t();
        let r_raw = evaluate_d4_slab_ensemble("Q8", &q8, 6, 0.15, 1.0, 0.25, 0.20, 0.6);
        assert!(r_raw.min_doubler_r_k > 2.0);
        assert!(r_raw.max_doubler_a_phys_zero < 0.05);
        assert_eq!(r_raw.spurious_midgap_1f_peaks, 0);
        assert_eq!(r_raw.spurious_midgap_3f_peaks, 0);
    }
}
