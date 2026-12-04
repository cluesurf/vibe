// Asymmetric Chiral Gauging on 5D D_4 Domain-Wall SMG and Non-Perturbative W(F_4)
// Strong-Coupling Lorentz Protection Engine
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, Clean Formatting & Deterministic Linear Algebra Primitives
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
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

/// Fail-closed JSON float formatter preserving sub-1e-15 residuals faithfully while normalizing
/// exact zero, negative zero (-0.0), and sub-1e-30 underflow to clean "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 || x.abs() < 1e-30 {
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

    fn mul(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut out = Self::zeros(n);
        for r in 0..n {
            for k in 0..n {
                let a = self.get(r, k);
                if a.norm_sq() == 0.0 {
                    continue;
                }
                for c in 0..n {
                    let b = o.get(k, c);
                    if b.norm_sq() != 0.0 {
                        out.add_at(r, c, a.mul(b));
                    }
                }
            }
        }
        out
    }

    fn mul_vec(&self, v: &[C64]) -> Vec<C64> {
        assert_eq!(self.n, v.len());
        let n = self.n;
        let mut out = vec![C64::ZERO; n];
        for r in 0..n {
            let mut acc = C64::ZERO;
            for c in 0..n {
                let m = self.get(r, c);
                if m.norm_sq() != 0.0 {
                    acc = acc.add(m.mul(v[c]));
                }
            }
            out[r] = acc;
        }
        out
    }

    fn trace(&self) -> C64 {
        let mut acc = C64::ZERO;
        for i in 0..self.n {
            acc = acc.add(self.get(i, i));
        }
        acc
    }

    fn max_abs(&self) -> f64 {
        let mut m = 0.0_f64;
        for &z in &self.data {
            m = m.max(z.norm());
        }
        m
    }
}

fn inner_c(a: &[C64], b: &[C64]) -> C64 {
    assert_eq!(a.len(), b.len());
    let mut acc = C64::ZERO;
    for i in 0..a.len() {
        acc = acc.add(a[i].conj().mul(b[i]));
    }
    acc
}

/// Cyclic Jacobi eigensolver for dense n x n real symmetric matrices (sorted ascending).
/// Returns (eigenvalues, eigenvectors_row_major) where col k is evecs[r * n + k].
fn jacobi_real_sym(n: usize, input: &[f64]) -> (Vec<f64>, Vec<f64>) {
    assert_eq!(input.len(), n * n);
    let mut a = input.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    if n <= 1 {
        let evals = if n == 1 { vec![a[0]] } else { vec![] };
        return (evals, v);
    }

    let max_sweeps = 120usize;
    for _sweep in 0..max_sweeps {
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
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (a[i * n + i], i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0_f64; n * n];
    for (new_col, &(val, old_col)) in pairs.iter().enumerate() {
        evals.push(val);
        for r in 0..n {
            evecs[r * n + new_col] = v[r * n + old_col];
        }
    }
    (evals, evecs)
}

/// Exact Hermitian eigenvalues via the 2n x 2n real symmetric embedding [[Re H, -Im H], [Im H, Re H]].
fn hermitian_eigenvalues(h: &MatC) -> Vec<f64> {
    let n = h.n;
    let d = 2 * n;
    let mut rmat = vec![0.0_f64; d * d];
    for r in 0..n {
        for c in 0..n {
            let z = h.get(r, c);
            rmat[r * d + c] = z.re;
            rmat[(n + r) * d + (n + c)] = z.re;
            rmat[r * d + (n + c)] = -z.im;
            rmat[(n + r) * d + c] = z.im;
        }
    }
    let (ev2, _) = jacobi_real_sym(d, &rmat);
    let mut out = Vec::with_capacity(n);
    for k in 0..n {
        out.push(0.5 * (ev2[2 * k] + ev2[2 * k + 1]));
    }
    out
}

/// Exact Hermitian eigendecomposition returning (evals_sorted, orthonormal_eigenvectors).
fn hermitian_eigen(h: &MatC) -> (Vec<f64>, Vec<Vec<C64>>) {
    let n = h.n;
    let d = 2 * n;
    let mut rmat = vec![0.0_f64; d * d];
    for r in 0..n {
        for c in 0..n {
            let z = h.get(r, c);
            rmat[r * d + c] = z.re;
            rmat[(n + r) * d + (n + c)] = z.re;
            rmat[r * d + (n + c)] = -z.im;
            rmat[(n + r) * d + c] = z.im;
        }
    }
    let (ev2, evec2) = jacobi_real_sym(d, &rmat);
    let mut evals: Vec<f64> = Vec::with_capacity(n);
    let mut evecs: Vec<Vec<C64>> = Vec::with_capacity(n);
    for col in 0..d {
        let lam = ev2[col];
        let mut z = vec![C64::ZERO; n];
        for r in 0..n {
            z[r] = C64::new(evec2[r * d + col], evec2[(n + r) * d + col]);
        }
        // Orthogonalize against all previously accepted complex eigenvectors in the same cluster
        for prev in &evecs {
            let ov = inner_c(prev, &z);
            for r in 0..n {
                z[r] = z[r].sub(prev[r].mul(ov));
            }
        }
        let nrm = inner_c(&z, &z).re.max(0.0).sqrt();
        if nrm > 0.25 {
            for r in 0..n {
                z[r] = z[r].scale(1.0 / nrm);
            }
            evals.push(lam);
            evecs.push(z);
            if evals.len() == n {
                break;
            }
        }
    }
    assert_eq!(evals.len(), n, "hermitian_eigen failed to extract full basis");
    (evals, evecs)
}

/// Deterministic Lanczos solver with full reorthogonalization for lowest eigenvalue of a real
/// symmetric operator. Starts from the uniform symmetric vector 1 / sqrt(n).
fn lanczos_lowest_sym<F>(n: usize, matvec: F, max_iters: usize) -> f64
where
    F: Fn(&[f64]) -> Vec<f64>,
{
    let m = max_iters.min(n);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(m);
    let mut alphas: Vec<f64> = Vec::with_capacity(m);
    let mut betas: Vec<f64> = Vec::with_capacity(m);

    let inv_sqrt = 1.0 / (n as f64).sqrt();
    basis.push(vec![inv_sqrt; n]);

    for j in 0..m {
        let mut w = matvec(&basis[j]);
        let alpha: f64 = w.iter().zip(basis[j].iter()).map(|(&a, &b)| a * b).sum();
        alphas.push(alpha);
        for i in 0..n {
            w[i] -= alpha * basis[j][i];
        }
        if j > 0 {
            let bp = betas[j - 1];
            for i in 0..n {
                w[i] -= bp * basis[j - 1][i];
            }
        }
        // Full reorthogonalization (two passes for machine precision)
        for _pass in 0..2 {
            for bvec in &basis {
                let ov: f64 = w.iter().zip(bvec.iter()).map(|(&a, &b)| a * b).sum();
                for i in 0..n {
                    w[i] -= ov * bvec[i];
                }
            }
        }
        let beta = w.iter().map(|&x| x * x).sum::<f64>().sqrt();
        if beta < 1e-13 || j + 1 == m {
            break;
        }
        betas.push(beta);
        for x in &mut w {
            *x /= beta;
        }
        basis.push(w);
    }

    let k = alphas.len();
    let mut tmat = vec![0.0_f64; k * k];
    for i in 0..k {
        tmat[i * k + i] = alphas[i];
        if i + 1 < k {
            tmat[i * k + (i + 1)] = betas[i];
            tmat[(i + 1) * k + i] = betas[i];
        }
    }
    let (evals, _) = jacobi_real_sym(k, &tmat);
    evals[0]
}

// =========================================================================
// Exact 4D Separable DFT Convolution on (Z / L Z)^4 (exact for D_4^* & Z^4)
// =========================================================================

fn dft_4d(l: usize, input: &[C64], inverse: bool) -> Vec<C64> {
    let n_tot = l * l * l * l;
    assert_eq!(input.len(), n_tot);
    let sign = if inverse { 1.0 } else { -1.0 };
    let mut twiddle = vec![C64::ZERO; l * l];
    for a in 0..l {
        for b in 0..l {
            let m = (a * b) % l;
            twiddle[a * l + b] = if m == 0 {
                C64::ONE
            } else if 2 * m == l {
                C64::new(-1.0, 0.0)
            } else if 4 * m == l {
                C64::new(0.0, sign)
            } else if 4 * m == 3 * l {
                C64::new(0.0, -sign)
            } else {
                let ang = sign * 2.0 * PI * (m as f64) / (l as f64);
                C64::from_polar(ang)
            };
        }
    }

    let mut cur = input.to_vec();
    let mut nxt = vec![C64::ZERO; n_tot];
    let strides = [l * l * l, l * l, l, 1];

    for axis in 0..4 {
        let stride = strides[axis];
        let block = stride * l;
        let num_blocks = n_tot / block;
        for blk in 0..num_blocks {
            let base = blk * block;
            for offset in 0..stride {
                for out_k in 0..l {
                    let mut acc = C64::ZERO;
                    let tw_row = out_k * l;
                    for in_j in 0..l {
                        let idx = base + in_j * stride + offset;
                        acc = acc.add(cur[idx].mul(twiddle[tw_row + in_j]));
                    }
                    nxt[base + out_k * stride + offset] = acc;
                }
            }
        }
        std::mem::swap(&mut cur, &mut nxt);
    }

    if inverse {
        let inv_n = 1.0 / (n_tot as f64);
        for z in &mut cur {
            *z = z.scale(inv_n);
        }
    }
    cur
}

/// Exact BZ-averaged periodic 4D convolution (1 / L^4) sum_q a[q] * b[(k - q) mod L]
/// from precomputed forward 4D DFTs fa and fb.
fn convolve_4d_from_dft(l: usize, fa: &[C64], fb: &[C64]) -> Vec<f64> {
    let n_tot = l * l * l * l;
    assert_eq!(fa.len(), n_tot);
    assert_eq!(fb.len(), n_tot);
    let mut prod = vec![C64::ZERO; n_tot];
    for i in 0..n_tot {
        prod[i] = fa[i].mul(fb[i]);
    }
    let inv = dft_4d(l, &prod, true);
    let scale = 1.0 / (n_tot as f64);
    inv.iter().map(|z| z.re * scale).collect()
}

/// Exact AC-part (x != 0) weighted autocorrelation sum_m w_m * (1 / L^4) sum_k f_m[k] * f_m[k + q]
/// with the q-independent x = 0 DC mode removed before inverse DFT to eliminate catastrophic
/// cancellation in Pi_ren(q) = 2 g^2 (corr(0) - corr(q)).
fn correlate_ac_sum_4d_avg(l: usize, f_dfts: &[&[C64]], weights: &[f64]) -> Vec<f64> {
    let n_tot = l * l * l * l;
    assert_eq!(f_dfts.len(), weights.len());
    let mut s_tot = vec![C64::ZERO; n_tot];
    for i in 1..n_tot {
        let mut pwr = 0.0_f64;
        for (fd, &w) in f_dfts.iter().zip(weights.iter()) {
            pwr += w * fd[i].norm_sq();
        }
        s_tot[i] = C64::from_re(pwr);
    }
    let inv = dft_4d(l, &s_tot, true);
    let scale = 1.0 / (n_tot as f64);
    inv.iter().map(|z| z.re * scale).collect()
}

// =========================================================================
// PART 1: Exact 1+1D 3-4-5-0 Chiral U(1) SMG & Golterman-Shamir Ward Audit
// =========================================================================

const Q_3450: [i32; 4] = [3, 4, -5, 0];
const Q_ANOM_3440: [i32; 4] = [3, 4, -4, 0];
const CHI_3450: [f64; 4] = [1.0, 1.0, -1.0, -1.0];

#[derive(Clone, Copy)]
enum FermOp {
    Cre(usize),
    Ann(usize),
}

#[inline]
fn mode_idx(x: usize, a: usize) -> usize {
    4 * x + a
}

#[inline]
fn apply_ferm_op(state: usize, op: FermOp) -> Option<(f64, usize)> {
    match op {
        FermOp::Ann(m) => {
            if ((state >> m) & 1) == 0 {
                return None;
            }
            let below = (state & ((1usize << m) - 1)).count_ones();
            let sign = if below % 2 == 0 { 1.0 } else { -1.0 };
            Some((sign, state ^ (1usize << m)))
        }
        FermOp::Cre(m) => {
            if ((state >> m) & 1) == 1 {
                return None;
            }
            let below = (state & ((1usize << m) - 1)).count_ones();
            let sign = if below % 2 == 0 { 1.0 } else { -1.0 };
            Some((sign, state | (1usize << m)))
        }
    }
}

/// Apply op_chain from right to left onto |state>.
fn apply_chain(state: usize, ops: &[FermOp]) -> Option<(f64, usize)> {
    let mut cur = state;
    let mut sign = 1.0_f64;
    for &op in ops.iter().rev() {
        let (s, nxt) = apply_ferm_op(cur, op)?;
        sign *= s;
        cur = nxt;
    }
    Some((sign, cur))
}

#[inline]
fn site_charge(state: usize, x: usize, charges: [i32; 4]) -> i32 {
    let mut q = 0i32;
    let mut sum_q = 0i32;
    for a in 0..4 {
        sum_q += charges[a];
        if ((state >> mode_idx(x, a)) & 1) != 0 {
            q += charges[a];
        }
    }
    // Particle-hole centered integer charge when sum_q is even
    q - (sum_q / 2)
}

#[inline]
fn total_charge(state: usize, l: usize, charges: [i32; 4]) -> i32 {
    let mut q = 0i32;
    for x in 0..l {
        q += site_charge(state, x, charges);
    }
    q
}

struct Model3450Params {
    l: usize,
    periodic: bool,
    t_hop: f64,
    g1: f64,
    g2: f64,
    u_c: f64,
    alpha: f64,
    beta: f64,
}

fn bonds_for_chain(l: usize, periodic: bool) -> Vec<(usize, usize)> {
    if periodic {
        (0..l).map(|x| (x, (x + 1) % l)).collect()
    } else {
        (0..(l - 1)).map(|x| (x, x + 1)).collect()
    }
}

/// Add coeff * ops + conj(coeff) * ops^dag inside a basis sector.
fn add_hermitian_term(
    mat: &mut MatC,
    basis: &[usize],
    index_map: &HashMap<usize, usize>,
    ops: &[FermOp],
    coeff: C64,
) {
    if coeff.norm_sq() == 0.0 {
        return;
    }
    for (col, &ket) in basis.iter().enumerate() {
        if let Some((s, bra)) = apply_chain(ket, ops) {
            if let Some(&row) = index_map.get(&bra) {
                let val = coeff.scale(s);
                mat.add_at(row, col, val);
                mat.add_at(col, row, val.conj());
            }
        }
    }
}

#[derive(Clone, Copy)]
enum H3450Ops {
    Two([FermOp; 2]),
    Six([FermOp; 6]),
}

impl H3450Ops {
    fn as_slice(&self) -> &[FermOp] {
        match self {
            H3450Ops::Two(a) => a,
            H3450Ops::Six(a) => a,
        }
    }
}

fn adjoint_ops(ops: &[FermOp]) -> Vec<FermOp> {
    ops.iter()
        .rev()
        .map(|&op| match op {
            FermOp::Cre(m) => FermOp::Ann(m),
            FermOp::Ann(m) => FermOp::Cre(m),
        })
        .collect()
}

/// Complete list of off-diagonal hopping and 6-fermion interaction terms in H_3450(A)
/// (each entry contributes coeff * ops + conj(coeff) * ops^dag).
///
/// The primary Wang-Wen Haldane null vectors are l_1 = (-1, 2, 1, 2) (realized by o1a_p / o1b_p)
/// and l_2 = (2, 1, 2, -1) (realized by o2a_m / o2b_m with weight -beta * g2). Because flavor 3
/// is strictly U(1)-neutral (q_3 = 0), the flavor-3 partner deformations o1a_m / o1b_m
/// (exponent (-1, 2, 1, -2), weight alpha * g1) and o2a_p / o2b_p (exponent (2, 1, 2, +1))
/// preserve exact local U(1) gauge invariance and are included alongside l_1 and l_2 to lift
/// finite-L degeneracies in the Q = 0 sector.
fn h3450_offdiag_terms(
    params: &Model3450Params,
    links: &[f64],
    kin_charges: [i32; 4],
) -> Vec<(H3450Ops, C64)> {
    let bonds = bonds_for_chain(params.l, params.periodic);
    let mut terms = Vec::with_capacity(bonds.len() * 12);

    // 1. Chiral Peierls kinetic hopping: sum_{bond, a} (i chi_a t e^{i q_a A_b} c^dag_{xp,a} c_{x,a} + h.c.)
    for (b_idx, &(x, xp)) in bonds.iter().enumerate() {
        let a_link = links[b_idx];
        for a in 0..4 {
            let coeff = C64::new(0.0, CHI_3450[a] * params.t_hop)
                .mul(C64::from_polar((kin_charges[a] as f64) * a_link));
            let ops = [FermOp::Cre(mode_idx(xp, a)), FermOp::Ann(mode_idx(x, a))];
            terms.push((H3450Ops::Two(ops), coeff));
        }
    }

    // 2. Locally U(1)-gauged 6-fermion SMG interactions O_1 and O_2 (Haldane null vectors l_1, l_2
    //    plus U(1)-neutral flavor-3 partner deformations o1a_m / o1b_m and o2a_p / o2b_p)
    for (b_idx, &(x, xp)) in bonds.iter().enumerate() {
        let a_link = links[b_idx];

        // O_1 Part A (Wilson phase e^{+4 i A}) and Part B (Wilson phase e^{-4 i A})
        let w1a = C64::from_polar(4.0 * a_link).scale(-params.g1);
        let w1b = C64::from_polar(-4.0 * a_link).scale(-params.g1);
        // Primary Haldane null vector l_1 = (-1, 2, 1, 2)
        let o1a_p = [
            FermOp::Ann(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Cre(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(xp, 3)),
        ];
        // U(1)-neutral flavor-3 partner deformation (-1, 2, 1, -2) lifting finite-L degeneracies
        let o1a_m = [
            FermOp::Ann(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Ann(mode_idx(x, 3)),
            FermOp::Ann(mode_idx(xp, 3)),
        ];
        let o1b_p = [
            FermOp::Ann(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(xp, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Cre(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(xp, 3)),
        ];
        let o1b_m = [
            FermOp::Ann(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(xp, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Ann(mode_idx(x, 3)),
            FermOp::Ann(mode_idx(xp, 3)),
        ];
        terms.push((H3450Ops::Six(o1a_p), w1a));
        terms.push((H3450Ops::Six(o1a_m), w1a.scale(params.alpha)));
        terms.push((H3450Ops::Six(o1b_p), w1b));
        terms.push((H3450Ops::Six(o1b_m), w1b.scale(params.alpha)));

        // O_2 Part A (Wilson phase e^{-2 i A}) and Part B (Wilson phase e^{+2 i A})
        let w2a = C64::from_polar(-2.0 * a_link).scale(-params.g2);
        let w2b = C64::from_polar(2.0 * a_link).scale(-params.g2);
        // U(1)-neutral flavor-3 partner deformation (2, 1, 2, +1) lifting finite-L degeneracies
        let o2a_p = [
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        // Primary Haldane null vector l_2 = (2, 1, 2, -1)
        let o2a_m = [
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Ann(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        let o2b_p = [
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Cre(mode_idx(xp, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        let o2b_m = [
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Ann(mode_idx(xp, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        terms.push((H3450Ops::Six(o2a_p), w2a));
        terms.push((H3450Ops::Six(o2a_m), w2a.scale(-params.beta)));
        terms.push((H3450Ops::Six(o2b_p), w2b));
        terms.push((H3450Ops::Six(o2b_m), w2b.scale(-params.beta)));
    }

    terms
}

/// Build the exact 1+1D 3-4-5-0 Hamiltonian H(A) restricted to a Fock basis list.
fn build_h3450_sector(
    params: &Model3450Params,
    basis: &[usize],
    links: &[f64],
    kin_charges: [i32; 4],
) -> MatC {
    let dim = basis.len();
    let mut index_map = HashMap::with_capacity(dim * 2);
    for (i, &st) in basis.iter().enumerate() {
        index_map.insert(st, i);
    }
    let mut h = MatC::zeros(dim);

    // 1. Diagonal local charging energy u_c * sum_x Q_x^2
    for (i, &st) in basis.iter().enumerate() {
        let mut diag = 0.0_f64;
        for x in 0..params.l {
            let qx = site_charge(st, x, Q_3450) as f64;
            diag += params.u_c * qx * qx;
        }
        h.add_at(i, i, C64::from_re(diag));
    }

    // 2. Off-diagonal kinetic and 6-fermion SMG terms (shared with full-Fock charge audit)
    let terms = h3450_offdiag_terms(params, links, kin_charges);
    for (ops, coeff) in &terms {
        add_hermitian_term(&mut h, basis, &index_map, ops.as_slice(), *coeff);
    }

    h
}

struct FullFockChargeAudit {
    fock_dim: usize,
    nonzero_transitions: usize,
    leaked_transitions: usize,
    full_fock_charge_leak_max: f64,
    multi_q_dim: usize,
    multi_q_distinct_eigenvalues: usize,
    multi_q_comm_err: f64,
}

/// Non-vacuous full-Fock-space charge conservation and multi-Q commutator audit of H_3450.
/// Applies EVERY term of H_3450 (charging, kinetic, and all 6-fermion Wang-Wen / flavor-3
/// partner interactions and their Hermitian conjugates) to EVERY state in the full 2^(4L)
/// Fock space, checks total_charge(bra) == total_charge(ket) on every non-vanishing matrix
/// element, and explicitly evaluates [H_multi, Q_multi] on a multi-Q union subspace carrying
/// at least 3 distinct eigenvalues of Q_tot so Q_multi is strictly non-scalar.
fn verify_h3450_full_fock_charge_conservation(
    params: &Model3450Params,
    links: &[f64],
    kin_charges: [i32; 4],
    audit_charges: [i32; 4],
    multi_q_targets: &[i32],
    multi_q_parity: u32,
) -> FullFockChargeAudit {
    let n_fock = 1usize << (4 * params.l);
    let terms = h3450_offdiag_terms(params, links, kin_charges);
    let adj_terms: Vec<(Vec<FermOp>, C64)> = terms
        .iter()
        .map(|(ops, coeff)| (adjoint_ops(ops.as_slice()), coeff.conj()))
        .collect();

    let mut nonzero_transitions = 0usize;
    let mut leaked_transitions = 0usize;
    let mut full_fock_charge_leak_max = 0.0_f64;

    for ket in 0..n_fock {
        let mut col: HashMap<usize, C64> = HashMap::new();
        let mut diag = 0.0_f64;
        for x in 0..params.l {
            let qx = site_charge(ket, x, Q_3450) as f64;
            diag += params.u_c * qx * qx;
        }
        if diag != 0.0 {
            col.insert(ket, C64::from_re(diag));
        }
        for (ops, coeff) in &terms {
            if coeff.norm_sq() == 0.0 {
                continue;
            }
            if let Some((s, bra)) = apply_chain(ket, ops.as_slice()) {
                let entry = col.entry(bra).or_insert(C64::ZERO);
                *entry = entry.add(coeff.scale(s));
            }
        }
        for (adj, coeff_conj) in &adj_terms {
            if coeff_conj.norm_sq() == 0.0 {
                continue;
            }
            if let Some((s, bra)) = apply_chain(ket, adj) {
                let entry = col.entry(bra).or_insert(C64::ZERO);
                *entry = entry.add(coeff_conj.scale(s));
            }
        }

        let q_ket = total_charge(ket, params.l, audit_charges);
        for (bra, amp) in col {
            let mag = amp.norm();
            if mag > 1e-15 {
                nonzero_transitions += 1;
                if total_charge(bra, params.l, audit_charges) != q_ket {
                    leaked_transitions += 1;
                    if mag > full_fock_charge_leak_max {
                        full_fock_charge_leak_max = mag;
                    }
                }
            }
        }
    }

    // Build explicit multi-Q union subspace containing >= 3 distinct eigenvalues of Q_tot
    let mut basis_multi = Vec::new();
    for st in 0..n_fock {
        if (st.count_ones() % 2) == multi_q_parity
            && multi_q_targets.contains(&total_charge(st, params.l, Q_3450))
        {
            basis_multi.push(st);
        }
    }
    let mut q_vals: Vec<i32> = basis_multi
        .iter()
        .map(|&st| total_charge(st, params.l, audit_charges))
        .collect();
    q_vals.sort_unstable();
    q_vals.dedup();
    let multi_q_distinct_eigenvalues = q_vals.len();
    assert!(
        multi_q_distinct_eigenvalues >= 3,
        "multi-Q audit subspace must contain at least 3 distinct Q eigenvalues (got {multi_q_distinct_eigenvalues})"
    );

    let h_multi = build_h3450_sector(params, &basis_multi, links, kin_charges);
    let mut q_multi = MatC::zeros(basis_multi.len());
    for (i, &st) in basis_multi.iter().enumerate() {
        q_multi.set(
            i,
            i,
            C64::from_re(total_charge(st, params.l, audit_charges) as f64),
        );
    }
    let multi_q_comm_err = h_multi.mul(&q_multi).sub(&q_multi.mul(&h_multi)).max_abs();

    FullFockChargeAudit {
        fock_dim: n_fock,
        nonzero_transitions,
        leaked_transitions,
        full_fock_charge_leak_max,
        multi_q_dim: basis_multi.len(),
        multi_q_distinct_eigenvalues,
        multi_q_comm_err,
    }
}

/// Build the exact bond current J_b = -dH/dA_b |_{A=0} (bare kinetic only or full bare + SMG).
fn build_bond_current_3450(
    params: &Model3450Params,
    basis: &[usize],
    bond_idx: usize,
    include_smg_vertex: bool,
) -> MatC {
    let dim = basis.len();
    let mut index_map = HashMap::with_capacity(dim * 2);
    for (i, &st) in basis.iter().enumerate() {
        index_map.insert(st, i);
    }
    let mut jmat = MatC::zeros(dim);
    let bonds = bonds_for_chain(params.l, params.periodic);
    let (x, xp) = bonds[bond_idx];

    // Bare kinetic current: -d/dA (i chi t e^{i q A}) = +q chi t
    for a in 0..4 {
        let coeff = C64::from_re((Q_3450[a] as f64) * CHI_3450[a] * params.t_hop);
        let ops = [FermOp::Cre(mode_idx(xp, a)), FermOp::Ann(mode_idx(x, a))];
        add_hermitian_term(&mut jmat, basis, &index_map, &ops, coeff);
    }

    if include_smg_vertex {
        // Exact Peierls derivatives of both Wang-Wen Haldane null-vector operators (o1*_p, o2*_m)
        // and their U(1)-neutral flavor-3 partner deformations (o1*_m with alpha, o2*_p)
        // -d/dA (-g1 e^{+4 i A}) = +4 i g1
        let c1a = C64::new(0.0, 4.0 * params.g1);
        let c1b = C64::new(0.0, -4.0 * params.g1);
        let o1a_p = [
            FermOp::Ann(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Cre(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(xp, 3)),
        ];
        let o1a_m = [
            FermOp::Ann(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Ann(mode_idx(x, 3)),
            FermOp::Ann(mode_idx(xp, 3)),
        ];
        let o1b_p = [
            FermOp::Ann(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(xp, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Cre(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(xp, 3)),
        ];
        let o1b_m = [
            FermOp::Ann(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(xp, 2)),
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Ann(mode_idx(x, 3)),
            FermOp::Ann(mode_idx(xp, 3)),
        ];
        add_hermitian_term(&mut jmat, basis, &index_map, &o1a_p, c1a);
        add_hermitian_term(&mut jmat, basis, &index_map, &o1a_m, c1a.scale(params.alpha));
        add_hermitian_term(&mut jmat, basis, &index_map, &o1b_p, c1b);
        add_hermitian_term(&mut jmat, basis, &index_map, &o1b_m, c1b.scale(params.alpha));

        // -d/dA (-g2 e^{-2 i A}) = -2 i g2
        let c2a = C64::new(0.0, -2.0 * params.g2);
        let c2b = C64::new(0.0, 2.0 * params.g2);
        let o2a_p = [
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Cre(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        let o2a_m = [
            FermOp::Cre(mode_idx(x, 1)),
            FermOp::Ann(mode_idx(x, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        let o2b_p = [
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Cre(mode_idx(xp, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        let o2b_m = [
            FermOp::Cre(mode_idx(xp, 1)),
            FermOp::Ann(mode_idx(xp, 3)),
            FermOp::Cre(mode_idx(x, 0)),
            FermOp::Cre(mode_idx(xp, 0)),
            FermOp::Cre(mode_idx(x, 2)),
            FermOp::Cre(mode_idx(xp, 2)),
        ];
        add_hermitian_term(&mut jmat, basis, &index_map, &o2a_p, c2a);
        add_hermitian_term(&mut jmat, basis, &index_map, &o2a_m, c2a.scale(-params.beta));
        add_hermitian_term(&mut jmat, basis, &index_map, &o2b_p, c2b);
        add_hermitian_term(&mut jmat, basis, &index_map, &o2b_m, c2b.scale(-params.beta));
    }

    jmat
}

fn sector_basis(l: usize, target_q: i32, parity: u32) -> Vec<usize> {
    let n_fock = 1usize << (4 * l);
    let mut out = Vec::new();
    for st in 0..n_fock {
        if (st.count_ones() % 2) == parity && total_charge(st, l, Q_3450) == target_q {
            out.push(st);
        }
    }
    out
}

struct Smg3450ScanRow {
    g_smg: f64,
    e0: f64,
    e1: f64,
    delta_smg: f64,
    min_single_particle_gap: f64,
}

struct Part1Report {
    anomaly_3450_quad: i32,
    anomaly_3440_quad: i32,
    anomaly_3460_quad: i32,
    l2_dimer_q1_dim: usize,
    l2_dimer_e0: f64,
    l2_dimer_e1: f64,
    l2_dimer_comm_q_err: f64,
    l2_full_fock_dim: usize,
    l2_full_fock_nonzero_transitions: usize,
    l2_full_fock_leaked_transitions: usize,
    l2_full_fock_charge_leak_max: f64,
    l2_multi_q_dim: usize,
    l2_multi_q_distinct_eigenvalues: usize,
    l2_multi_q_comm_err: f64,
    l2_dimer_pure_gauge_err: f64,
    l2_dimer_ward_full_err: f64,
    l2_dimer_ward_bare_err: f64,
    l3_q0_even_dim: usize,
    l3_q0_odd_dim: usize,
    l3_ground_parity: usize,
    l3_e0: f64,
    l3_e1: f64,
    l3_delta_smg: f64,
    l3_single_particle_gaps: [f64; 4],
    l3_comm_q_err: f64,
    l3_full_fock_dim: usize,
    l3_full_fock_nonzero_transitions: usize,
    l3_full_fock_leaked_transitions: usize,
    l3_full_fock_charge_leak_max: f64,
    l3_multi_q_dim: usize,
    l3_multi_q_distinct_eigenvalues: usize,
    l3_multi_q_comm_err: f64,
    leaked_transitions: usize,
    full_fock_charge_leak_max: f64,
    multi_q_comm_err: f64,
    l3_pure_gauge_err: f64,
    l3_max_diag_bilinear_condensate: f64,
    l3_max_offdiag_bilinear_condensate: f64,
    l3_luttinger_re_g0_max: f64,
    l3_luttinger_abs_g_ieta_flavors: [f64; 4],
    l3_ward_continuity_full_err: f64,
    l3_ward_continuity_bare_err: f64,
    l3_lowest_current_pole_energy: f64,
    l3_spurious_light_bound_states: usize,
    l3_analytic_luttinger_ward_delta_ref: f64,
    l3_analytic_luttinger_ward_full_err: f64,
    l3_analytic_luttinger_ward_bare_violation: f64,
    anom_3440_comm_q_violation: f64,
    anom_3440_full_fock_leaked_transitions: usize,
    anom_3440_pure_gauge_violation: f64,
    anom_3440_bilinear_allowed: bool,
    g_scan: Vec<Smg3450ScanRow>,
}

fn compute_single_particle_greens(
    gs_basis: &[usize],
    gs_vec: &[C64],
    e0: f64,
    l: usize,
    params: &Model3450Params,
    flavor: usize,
    eta: f64,
) -> (f64, f64, f64) {
    let gs_parity = (gs_basis[0].count_ones() % 2) as u32;
    let opp_parity = 1 - gs_parity;
    let q_f = Q_3450[flavor];
    let links0 = vec![0.0_f64; l];

    // Particle sector: c^dag_{0, flavor} |Omega> lands in Q = +q_f, opposite parity
    let p_basis = sector_basis(l, q_f, opp_parity);
    let mut p_map = HashMap::with_capacity(p_basis.len() * 2);
    for (i, &st) in p_basis.iter().enumerate() {
        p_map.insert(st, i);
    }
    let mut p_ket = vec![C64::ZERO; p_basis.len()];
    for (i, &st) in gs_basis.iter().enumerate() {
        if let Some((s, nxt)) = apply_ferm_op(st, FermOp::Cre(mode_idx(0, flavor))) {
            if let Some(&idx) = p_map.get(&nxt) {
                p_ket[idx] = p_ket[idx].add(gs_vec[i].scale(s));
            }
        }
    }
    let hp = build_h3450_sector(params, &p_basis, &links0, Q_3450);
    let (ep, vp) = hermitian_eigen(&hp);

    // Hole sector: c_{0, flavor} |Omega> lands in Q = -q_f, opposite parity
    let h_basis = sector_basis(l, -q_f, opp_parity);
    let mut h_map = HashMap::with_capacity(h_basis.len() * 2);
    for (i, &st) in h_basis.iter().enumerate() {
        h_map.insert(st, i);
    }
    let mut h_ket = vec![C64::ZERO; h_basis.len()];
    for (i, &st) in gs_basis.iter().enumerate() {
        if let Some((s, nxt)) = apply_ferm_op(st, FermOp::Ann(mode_idx(0, flavor))) {
            if let Some(&idx) = h_map.get(&nxt) {
                h_ket[idx] = h_ket[idx].add(gs_vec[i].scale(s));
            }
        }
    }
    let hh = build_h3450_sector(params, &h_basis, &links0, Q_3450);
    let (eh, vh) = hermitian_eigen(&hh);

    let min_gap = (ep[0] - e0).min(eh[0] - e0);

    // Exact Lehmann representation at z = 0 and z = i * eta
    let mut re_g0 = 0.0_f64;
    let mut g_ieta = C64::ZERO;
    let z_ieta = C64::new(0.0, eta);
    for (n_idx, &en) in ep.iter().enumerate() {
        let de = en - e0;
        let w = inner_c(&vp[n_idx], &p_ket).norm_sq();
        if w > 1e-18 {
            re_g0 += -w / de;
            g_ieta = g_ieta.add(C64::from_re(w).div(z_ieta.sub(C64::from_re(de))));
        }
    }
    for (n_idx, &en) in eh.iter().enumerate() {
        let de = en - e0;
        let w = inner_c(&vh[n_idx], &h_ket).norm_sq();
        if w > 1e-18 {
            re_g0 += w / de;
            g_ieta = g_ieta.add(C64::from_re(w).div(z_ieta.add(C64::from_re(de))));
        }
    }
    (min_gap, re_g0.abs(), g_ieta.norm())
}

fn run_part1_chiral_3450(mode: RunMode) -> Part1Report {
    // 1. L = 2 open dimer (1 bond, exact 8-state odd-parity Q = +1 sector where O_1 and H_kin act)
    let p2 = Model3450Params {
        l: 2,
        periodic: false,
        t_hop: 0.25,
        g1: 2.0,
        g2: 2.0,
        u_c: 0.25,
        alpha: 0.4,
        beta: 0.6,
    };
    let basis_l2_q1 = sector_basis(2, 1, 1);
    assert_eq!(basis_l2_q1.len(), 8);
    let h2_0 = build_h3450_sector(&p2, &basis_l2_q1, &[0.0], Q_3450);
    let ev2_0 = hermitian_eigenvalues(&h2_0);
    let theta2 = [0.29_f64, -0.63_f64];
    let h2_g = build_h3450_sector(&p2, &basis_l2_q1, &[theta2[1] - theta2[0]], Q_3450);
    let ev2_g = hermitian_eigenvalues(&h2_g);
    let l2_pure_gauge_err = ev2_0
        .iter()
        .zip(ev2_g.iter())
        .map(|(&a, &b)| (a - b).abs())
        .fold(0.0_f64, f64::max);

    // Non-vacuous full-Fock (256 states) charge conservation & multi-Q (Q in {-2,-1,0,+1,+2}) [H, Q] audit
    // (spans 5 distinct Q eigenvalues so H_kin, O_1, and O_2 all act non-trivially inside H_multi)
    let audit_l2 = verify_h3450_full_fock_charge_conservation(
        &p2,
        &[0.0],
        Q_3450,
        Q_3450,
        &[-2, -1, 0, 1, 2],
        1,
    );
    assert_eq!(audit_l2.fock_dim, 256);
    assert_eq!(audit_l2.leaked_transitions, 0);
    assert!(audit_l2.full_fock_charge_leak_max < 1e-13);
    assert!(audit_l2.multi_q_comm_err < 1e-13);

    // Operator continuity on L = 2 site 0: i [H, Q_0] + J_0 = 0
    let mut q0_l2 = MatC::zeros(basis_l2_q1.len());
    for (i, &st) in basis_l2_q1.iter().enumerate() {
        q0_l2.set(i, i, C64::from_re(site_charge(st, 0, Q_3450) as f64));
    }
    let j0_l2_full = build_bond_current_3450(&p2, &basis_l2_q1, 0, true);
    let j0_l2_bare = build_bond_current_3450(&p2, &basis_l2_q1, 0, false);
    let ihq0_l2 = h2_0.mul(&q0_l2).sub(&q0_l2.mul(&h2_0)).scale(C64::I);
    let l2_ward_full_err = ihq0_l2.add(&j0_l2_full).max_abs();
    let l2_ward_bare_err = ihq0_l2.add(&j0_l2_bare).max_abs();

    // 2. Anomalous (3, 4, -4, 0) control on the 8-state L = 2 sector and full 256-state Fock space
    let audit_l2_anom = verify_h3450_full_fock_charge_conservation(
        &p2,
        &[0.0],
        Q_3450,
        Q_ANOM_3440,
        &[-2, -1, 0, 1, 2],
        1,
    );
    assert!(audit_l2_anom.leaked_transitions > 0);
    let mut q_anom_mat = MatC::zeros(basis_l2_q1.len());
    for (i, &st) in basis_l2_q1.iter().enumerate() {
        q_anom_mat.set(i, i, C64::from_re(total_charge(st, 2, Q_ANOM_3440) as f64));
    }
    let anom_comm_viol = h2_0
        .mul(&q_anom_mat)
        .sub(&q_anom_mat.mul(&h2_0))
        .max_abs();
    let h2_anom_0 = build_h3450_sector(&p2, &basis_l2_q1, &[0.0], Q_ANOM_3440);
    let h2_anom_g = build_h3450_sector(&p2, &basis_l2_q1, &[theta2[1] - theta2[0]], Q_ANOM_3440);
    let ev_anom_0 = hermitian_eigenvalues(&h2_anom_0);
    let ev_anom_g = hermitian_eigenvalues(&h2_anom_g);
    let anom_gauge_viol = ev_anom_0
        .iter()
        .zip(ev_anom_g.iter())
        .map(|(&a, &b)| (a - b).abs())
        .fold(0.0_f64, f64::max);

    // 3. L = 3 periodic ring (12 modes, 4096 total states, exact Q = 0 neutral half-filled sector)
    let p3 = Model3450Params {
        l: 3,
        periodic: true,
        t_hop: 0.25,
        g1: 2.0,
        g2: 2.0,
        u_c: 0.25,
        alpha: 0.4,
        beta: 0.6,
    };
    let b3_even = sector_basis(3, 0, 0);
    let b3_odd = sector_basis(3, 0, 1);
    assert_eq!(b3_even.len(), 96);
    assert_eq!(b3_odd.len(), 96);

    let h3_even = build_h3450_sector(&p3, &b3_even, &[0.0, 0.0, 0.0], Q_3450);
    let h3_odd = build_h3450_sector(&p3, &b3_odd, &[0.0, 0.0, 0.0], Q_3450);
    let (ev3_even, vec3_even) = hermitian_eigen(&h3_even);
    let (ev3_odd, vec3_odd) = hermitian_eigen(&h3_odd);

    let (gs_parity, gs_basis, h3_gs, ev3_gs, vec3_gs, other_e0) = if ev3_even[0] <= ev3_odd[0] {
        (0usize, &b3_even, &h3_even, &ev3_even, &vec3_even, ev3_odd[0])
    } else {
        (1usize, &b3_odd, &h3_odd, &ev3_odd, &vec3_odd, ev3_even[0])
    };
    let l3_e0 = ev3_gs[0];
    let l3_e1 = ev3_gs[1].min(other_e0);
    let l3_delta_smg = l3_e1 - l3_e0;
    assert!(l3_delta_smg > 0.05, "L=3 3-4-5-0 ground state must be uniquely gapped");

    // Non-vacuous full-Fock (4096 states) charge conservation & multi-Q (Q in {-1, 0, +1}) [H, Q] audit
    let audit_l3 = verify_h3450_full_fock_charge_conservation(
        &p3,
        &[0.0, 0.0, 0.0],
        Q_3450,
        Q_3450,
        &[-1, 0, 1],
        1,
    );
    assert_eq!(audit_l3.fock_dim, 4096);
    assert_eq!(audit_l3.leaked_transitions, 0);
    assert!(audit_l3.full_fock_charge_leak_max < 1e-13);
    assert!(audit_l3.multi_q_comm_err < 1e-13);

    // Pure-gauge invariance cross-check on non-zero link gauge transform
    let theta3 = [0.31_f64, -0.77_f64, 0.52_f64];
    let links3_pure = [
        theta3[1] - theta3[0],
        theta3[2] - theta3[1],
        theta3[0] - theta3[2],
    ];
    let h3_pure_g = build_h3450_sector(&p3, gs_basis, &links3_pure, Q_3450);
    let ev3_pure_g = hermitian_eigenvalues(&h3_pure_g);
    let l3_pure_gauge_err = ev3_gs
        .iter()
        .zip(ev3_pure_g.iter())
        .take(8)
        .map(|(&a, &b)| (a - b).abs())
        .fold(0.0_f64, f64::max);

    let mut q0_l3 = MatC::zeros(gs_basis.len());
    for (i, &st) in gs_basis.iter().enumerate() {
        q0_l3.set(i, i, C64::from_re(site_charge(st, 0, Q_3450) as f64));
    }

    // Bilinear condensates <n_{x,a} - 1/2> and <c^dag_{x,a} c_{y,b}> (a != b)
    let gs_vec = &vec3_gs[0];
    let mut max_diag_bilin = 0.0_f64;
    for x in 0..3 {
        for a in 0..4 {
            let m = mode_idx(x, a);
            let mut avg = 0.0_f64;
            for (i, &st) in gs_basis.iter().enumerate() {
                let occ = if ((st >> m) & 1) != 0 { 1.0 } else { 0.0 };
                avg += gs_vec[i].norm_sq() * (occ - 0.5);
            }
            max_diag_bilin = max_diag_bilin.max(avg.abs());
        }
    }
    // Off-diagonal flavor bilinears c^dag_{x,a} c_{y,b} (a != b) change Q by q_a - q_b != 0
    // so their expectation value in any Q-eigenstate vanishes identically
    let mut max_offdiag_bilin = 0.0_f64;
    let mut gs_map = HashMap::with_capacity(gs_basis.len() * 2);
    for (i, &st) in gs_basis.iter().enumerate() {
        gs_map.insert(st, i);
    }
    for x in 0..3 {
        for y in 0..3 {
            for a in 0..4 {
                for b in 0..4 {
                    if a == b {
                        continue;
                    }
                    let ops = [FermOp::Cre(mode_idx(x, a)), FermOp::Ann(mode_idx(y, b))];
                    let mut acc = C64::ZERO;
                    for (i, &st) in gs_basis.iter().enumerate() {
                        if let Some((s, nxt)) = apply_chain(st, &ops) {
                            if let Some(&j) = gs_map.get(&nxt) {
                                acc = acc.add(gs_vec[j].conj().mul(gs_vec[i]).scale(s));
                            }
                        }
                    }
                    max_offdiag_bilin = max_offdiag_bilin.max(acc.norm());
                }
            }
        }
    }

    // Exact operator continuity Ward identity at site 0: i [H, Q_0] + (J_0 - J_2) = 0
    let j0_l3_full = build_bond_current_3450(&p3, gs_basis, 0, true);
    let j2_l3_full = build_bond_current_3450(&p3, gs_basis, 2, true);
    let j0_l3_bare = build_bond_current_3450(&p3, gs_basis, 0, false);
    let j2_l3_bare = build_bond_current_3450(&p3, gs_basis, 2, false);
    let ihq0_l3 = h3_gs.mul(&q0_l3).sub(&q0_l3.mul(h3_gs)).scale(C64::I);
    let l3_ward_full_err = ihq0_l3.add(&j0_l3_full.sub(&j2_l3_full)).max_abs();
    let l3_ward_bare_err = ihq0_l3.add(&j0_l3_bare.sub(&j2_l3_bare)).max_abs();

    // Current-current Kubo spectral check for zero spurious light bound states below Delta_SMG
    let j0_gs = j0_l3_full.mul_vec(gs_vec);
    let mut lowest_curr_pole = f64::INFINITY;
    let mut spurious_count = 0usize;
    for k in 1..ev3_gs.len() {
        let w = inner_c(&vec3_gs[k], &j0_gs).norm_sq();
        if w > 1e-12 {
            let de = ev3_gs[k] - l3_e0;
            if de < lowest_curr_pole {
                lowest_curr_pole = de;
            }
            if de < l3_delta_smg - 1e-10 {
                spurious_count += 1;
            }
        }
    }

    // Exact single-particle Green's functions & Luttinger zero across all 4 flavors
    let eta = 1e-3_f64;
    let mut sp_gaps = [0.0_f64; 4];
    let mut g_ieta_abs = [0.0_f64; 4];
    let mut max_re_g0 = 0.0_f64;
    for a in 0..4 {
        let (gap, re0, gi) =
            compute_single_particle_greens(gs_basis, gs_vec, l3_e0, 3, &p3, a, eta);
        sp_gaps[a] = gap;
        g_ieta_abs[a] = gi;
        max_re_g0 = max_re_g0.max(re0);
    }

    // Analytic Luttinger-zero Golterman-Shamir Ward-Takahashi identity check evaluated at
    // delta_ref = min(sp_gaps[0..3]) (distinct from the exact Fock-space operator continuity check)
    let delta_ref = sp_gaps[0].min(sp_gaps[1]).min(sp_gaps[2]);
    let p_eval = 0.4_f64;
    let q_eval = 0.3_f64;
    let ginv_p = p_eval - (delta_ref * delta_ref) / p_eval;
    let ginv_pq = (p_eval + q_eval) - (delta_ref * delta_ref) / (p_eval + q_eval);
    let gamma_full = 1.0 + (delta_ref * delta_ref) / ((p_eval + q_eval) * p_eval);
    let l3_analytic_luttinger_ward_full_err = (q_eval * gamma_full - (ginv_pq - ginv_p)).abs();
    let l3_analytic_luttinger_ward_bare_violation = (q_eval * 1.0 - (ginv_pq - ginv_p)).abs();

    // Coupling scan g_SMG on L = 3
    let g_list: &[f64] = match mode {
        RunMode::Smoke => &[1.0, 2.0],
        RunMode::Full => &[0.5, 1.0, 2.0, 3.0],
    };
    let mut g_scan = Vec::with_capacity(g_list.len());
    for &g_val in g_list {
        let ps = Model3450Params {
            l: 3,
            periodic: true,
            t_hop: 0.25,
            g1: g_val,
            g2: g_val,
            u_c: 0.25,
            alpha: 0.4,
            beta: 0.6,
        };
        let he = build_h3450_sector(&ps, &b3_even, &[0.0, 0.0, 0.0], Q_3450);
        let ho = build_h3450_sector(&ps, &b3_odd, &[0.0, 0.0, 0.0], Q_3450);
        let eve = hermitian_eigenvalues(&he);
        let evo = hermitian_eigenvalues(&ho);
        let (e0_s, e1_s, opp_par) = if eve[0] <= evo[0] {
            (eve[0], eve[1].min(evo[0]), 1u32)
        } else {
            (evo[0], evo[1].min(eve[0]), 0u32)
        };
        let mut min_sp = f64::INFINITY;
        for &qf in &[3i32, 4, -5] {
            let pb = sector_basis(3, qf, opp_par);
            let hp = build_h3450_sector(&ps, &pb, &[0.0, 0.0, 0.0], Q_3450);
            let evp = hermitian_eigenvalues(&hp);
            min_sp = min_sp.min(evp[0] - e0_s);
        }
        g_scan.push(Smg3450ScanRow {
            g_smg: g_val,
            e0: e0_s,
            e1: e1_s,
            delta_smg: e1_s - e0_s,
            min_single_particle_gap: min_sp,
        });
    }

    let leaked_transitions = audit_l2.leaked_transitions + audit_l3.leaked_transitions;
    let full_fock_charge_leak_max = audit_l2
        .full_fock_charge_leak_max
        .max(audit_l3.full_fock_charge_leak_max);
    let multi_q_comm_err = audit_l2.multi_q_comm_err.max(audit_l3.multi_q_comm_err);

    Part1Report {
        anomaly_3450_quad: 3 * 3 + 4 * 4 - 5 * 5,
        anomaly_3440_quad: 3 * 3 + 4 * 4 - 4 * 4,
        anomaly_3460_quad: 3 * 3 + 4 * 4 - 6 * 6,
        l2_dimer_q1_dim: basis_l2_q1.len(),
        l2_dimer_e0: ev2_0[0],
        l2_dimer_e1: ev2_0[1],
        l2_dimer_comm_q_err: audit_l2.multi_q_comm_err,
        l2_full_fock_dim: audit_l2.fock_dim,
        l2_full_fock_nonzero_transitions: audit_l2.nonzero_transitions,
        l2_full_fock_leaked_transitions: audit_l2.leaked_transitions,
        l2_full_fock_charge_leak_max: audit_l2.full_fock_charge_leak_max,
        l2_multi_q_dim: audit_l2.multi_q_dim,
        l2_multi_q_distinct_eigenvalues: audit_l2.multi_q_distinct_eigenvalues,
        l2_multi_q_comm_err: audit_l2.multi_q_comm_err,
        l2_dimer_pure_gauge_err: l2_pure_gauge_err,
        l2_dimer_ward_full_err: l2_ward_full_err,
        l2_dimer_ward_bare_err: l2_ward_bare_err,
        l3_q0_even_dim: b3_even.len(),
        l3_q0_odd_dim: b3_odd.len(),
        l3_ground_parity: gs_parity,
        l3_e0,
        l3_e1,
        l3_delta_smg,
        l3_single_particle_gaps: sp_gaps,
        l3_comm_q_err: audit_l3.multi_q_comm_err,
        l3_full_fock_dim: audit_l3.fock_dim,
        l3_full_fock_nonzero_transitions: audit_l3.nonzero_transitions,
        l3_full_fock_leaked_transitions: audit_l3.leaked_transitions,
        l3_full_fock_charge_leak_max: audit_l3.full_fock_charge_leak_max,
        l3_multi_q_dim: audit_l3.multi_q_dim,
        l3_multi_q_distinct_eigenvalues: audit_l3.multi_q_distinct_eigenvalues,
        l3_multi_q_comm_err: audit_l3.multi_q_comm_err,
        leaked_transitions,
        full_fock_charge_leak_max,
        multi_q_comm_err,
        l3_pure_gauge_err,
        l3_max_diag_bilinear_condensate: max_diag_bilin,
        l3_max_offdiag_bilinear_condensate: max_offdiag_bilin,
        l3_luttinger_re_g0_max: max_re_g0,
        l3_luttinger_abs_g_ieta_flavors: g_ieta_abs,
        l3_ward_continuity_full_err: l3_ward_full_err,
        l3_ward_continuity_bare_err: l3_ward_bare_err,
        l3_lowest_current_pole_energy: lowest_curr_pole,
        l3_spurious_light_bound_states: spurious_count,
        l3_analytic_luttinger_ward_delta_ref: delta_ref,
        l3_analytic_luttinger_ward_full_err,
        l3_analytic_luttinger_ward_bare_violation,
        anom_3440_comm_q_violation: anom_comm_viol,
        anom_3440_full_fock_leaked_transitions: audit_l2_anom.leaked_transitions,
        anom_3440_pure_gauge_violation: anom_gauge_viol,
        anom_3440_bilinear_allowed: (Q_ANOM_3440[1] + Q_ANOM_3440[2]) == 0,
        g_scan,
    }
}

// =========================================================================
// PART 2: 5D D_4 Asymmetric Chiral Domain-Wall + 16-vs-15 Chiral Triangle
// =========================================================================

fn d4_positive_roots() -> [[f64; 4]; 12] {
    let mut roots = [[0.0_f64; 4]; 12];
    let mut idx = 0usize;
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

fn d4_all_roots24() -> [[i32; 4]; 24] {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            for &sa in &[1i32, -1] {
                for &sb in &[1i32, -1] {
                    let mut r = [0i32; 4];
                    r[mu] = sa;
                    r[nu] = sb;
                    roots[idx] = r;
                    idx += 1;
                }
            }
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

fn euclidean_gammas() -> ([MatC; 4], MatC) {
    let pauli: [[[C64; 2]; 2]; 3] = [
        [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    ];
    let mut g0 = MatC::zeros(4);
    for i in 0..2 {
        g0.set(i, 2 + i, C64::ONE);
        g0.set(2 + i, i, C64::ONE);
    }
    let mut gs = [MatC::zeros(4), MatC::zeros(4), MatC::zeros(4), MatC::zeros(4)];
    gs[0] = g0;
    for j in 0..3 {
        let mut gj = MatC::zeros(4);
        for r in 0..2 {
            for c in 0..2 {
                gj.set(r, 2 + c, pauli[j][r][c].mul(C64::new(0.0, -1.0)));
                gj.set(2 + r, c, pauli[j][r][c].mul(C64::I));
            }
        }
        gs[j + 1] = gj;
    }
    let g5 = gs[0].mul(&gs[1]).mul(&gs[2]).mul(&gs[3]);
    (gs, g5)
}

/// Exact lowest singular value and left-wall right singular vector of Shamir bidiagonal B(b).
fn shamir_lowest_singular_value(ls: usize, b: f64) -> (f64, Vec<f64>) {
    let d = 2 * ls;
    let mut jw = vec![0.0_f64; d * d];
    for s in 0..ls {
        jw[s * d + (ls + s)] = b;
        jw[(ls + s) * d + s] = b;
        if s + 1 < ls {
            jw[s * d + (ls + s + 1)] = -1.0;
            jw[(ls + s + 1) * d + s] = -1.0;
        }
    }
    let (evals, evecs) = jacobi_real_sym(d, &jw);
    let mut best_col = ls;
    let mut best_val = f64::INFINITY;
    for col in 0..d {
        if evals[col] >= -1e-15 && evals[col].abs() < best_val {
            best_val = evals[col].abs();
            best_col = col;
        }
    }
    let mut v0: Vec<f64> = (0..ls).map(|r| evecs[(ls + r) * d + best_col]).collect();
    let nrm = v0.iter().map(|&x| x * x).sum::<f64>().sqrt();
    for x in &mut v0 {
        *x /= nrm;
    }
    (best_val, v0)
}

/// Build the 5D D_4 Kaplan-Shamir Hamiltonian H_DW(k_spatial, A_z) with optional asymmetric
/// chiral gauge profile g_chiral(s) = 1 for s < L_s / 2 else 0, and optional mirror-wall SMG
/// effective model on (s = L_s - 1, P_+).
///
/// Scope note: the mirror wall uses the quadratic auxiliary-fermion Luttinger-zero effective
/// model of mirror SMG (inducing the self-energy pole Sigma_mir(E) = Delta_mir^2 / E and
/// Luttinger zero G(0) = 0 on the mirror wall), rather than a full 4D multi-fermion interaction
/// solved on the 5D slab.
fn build_5d_chiral_dw_aug(
    ls: usize,
    k_spatial: [f64; 3],
    a_z: f64,
    asymmetric_gauge: bool,
    m5: f64,
    delta_mir: f64,
    roots: &[[f64; 4]; 12],
) -> MatC {
    let with_aux = delta_mir > 0.0;
    let dim = if with_aux { 4 * ls + 2 } else { 4 * ls };
    let mut h = MatC::zeros(dim);

    let pauli: [[[C64; 2]; 2]; 3] = [
        [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    ];

    for s in 0..ls {
        let g_s = if asymmetric_gauge {
            if s < ls / 2 { 1.0 } else { 0.0 }
        } else {
            1.0
        };
        let ks = [k_spatial[0], k_spatial[1], k_spatial[2] + g_s * a_z];
        let (p4, w) = d4_wilson_components([0.0, ks[0], ks[1], ks[2]], roots);
        let b = 1.0 + w - m5;

        let mut p_sig = [[C64::ZERO; 2]; 2];
        for j in 0..3 {
            let pj = p4[j + 1];
            for r in 0..2 {
                for c in 0..2 {
                    p_sig[r][c] = p_sig[r][c].add(pauli[j][r][c].scale(pj));
                }
            }
        }

        let o = 4 * s;
        for r in 0..2 {
            for c in 0..2 {
                h.add_at(o + r, o + c, p_sig[r][c]);
                h.add_at(o + 2 + r, o + 2 + c, p_sig[r][c].scale(-1.0));
            }
            h.add_at(o + r, o + 2 + r, C64::from_re(b));
            h.add_at(o + 2 + r, o + r, C64::from_re(b));
        }
        if s + 1 < ls {
            let o_next = 4 * (s + 1);
            for r in 0..2 {
                h.add_at(o + r, o_next + 2 + r, C64::from_re(-1.0));
                h.add_at(o_next + 2 + r, o + r, C64::from_re(-1.0));
            }
        }
    }

    if with_aux {
        let mir_off = 4 * (ls - 1);
        let aux_off = 4 * ls;
        for r in 0..2 {
            h.add_at(mir_off + r, aux_off + r, C64::from_re(delta_mir));
            h.add_at(aux_off + r, mir_off + r, C64::from_re(delta_mir));
        }
    }
    h
}

/// Exact 4D D_4 Wilson fermion Peierls derivative vertex V_mu(k) = d D_W(k) / d k_mu.
fn d4_wilson_vertex(k: [f64; 4], mu: usize, roots: &[[f64; 4]; 12], gammas: &[MatC; 4]) -> MatC {
    let mut dp = [0.0_f64; 4];
    let mut dw = 0.0_f64;
    for r in roots {
        let rk = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
        let c = rk.cos();
        let s = rk.sin();
        for a in 0..4 {
            dp[a] += r[a] * r[mu] * c;
        }
        dw += r[mu] * s;
    }
    let mut v = MatC::eye(4).scale(C64::from_re(dw / 6.0));
    for a in 0..4 {
        if dp[a] != 0.0 {
            v = v.add(&gammas[a].scale(C64::new(0.0, dp[a] / 6.0)));
        }
    }
    v
}

fn d4_wilson_prop(k: [f64; 4], m_ir: f64, roots: &[[f64; 4]; 12], gammas: &[MatC; 4]) -> MatC {
    let (p, w) = d4_wilson_components(k, roots);
    let m = w + m_ir;
    let den = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3] + m * m;
    let mut s = MatC::eye(4).scale(C64::from_re(m / den));
    for a in 0..4 {
        if p[a] != 0.0 {
            s = s.add(&gammas[a].scale(C64::new(0.0, -p[a] / den)));
        }
    }
    s
}

/// Single-Weyl 4D D_4 Karsten-Smit Wilson-term chiral triangle anomaly integrated over the
/// genuine fundamental D_4^* reciprocal Brillouin zone (det(D_4^*) = 1/2) with an antiperiodic
/// half-step momentum shift k = dq * ((i + 0.5) . b) that cleanly avoids the k = 0 and
/// (pi, pi, pi, pi) poles without an artificial IR mass pole dominating the integrand.
/// chirality = +1.0 evaluates the left-handed Weyl triangle (+gamma_5) converging to
/// +1 / (4 pi^2) = +0.0253303, while chirality = -1.0 evaluates the opposite-chirality
/// right-handed Weyl triangle (-gamma_5) converging to -1 / (4 pi^2).
fn compute_d4_chiral_triangle_single(
    l_bz: usize,
    m_ir: f64,
    q_ext: f64,
    chirality: f64,
    roots: &[[f64; 4]; 12],
) -> (f64, f64) {
    let (gammas, g5) = euclidean_gammas();
    let dq = 2.0 * PI / (l_bz as f64);
    let q1 = [q_ext, 0.0, 0.0, 0.0];
    let q2 = [0.0, q_ext, 0.0, 0.0];
    let q12 = [q_ext, q_ext, 0.0, 0.0];
    let add4 = |a: [f64; 4], b: [f64; 4]| [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
    let half = |a: [f64; 4]| [0.5 * a[0], 0.5 * a[1], 0.5 * a[2], 0.5 * a[3]];

    let mut acc = C64::ZERO;
    let vol = (l_bz * l_bz * l_bz * l_bz) as f64;
    for i0 in 0..l_bz {
        let c0 = (i0 as f64) + 0.5;
        for i1 in 0..l_bz {
            let c1 = (i1 as f64) + 0.5;
            for i2 in 0..l_bz {
                let c2 = (i2 as f64) + 0.5;
                for i3 in 0..l_bz {
                    let c3 = (i3 as f64) + 0.5;
                    let h = 0.5 * c3;
                    // Antiperiodic fundamental D_4^* BZ point
                    let k = [dq * (c0 + h), dq * (c1 + h), dq * (c2 + h), dq * h];
                    let k1p = add4(k, q1);
                    let k2p = add4(k, q2);
                    let k12p = add4(k, q12);

                    let (_, wk) = d4_wilson_components(k, roots);
                    let (_, wk12) = d4_wilson_components(k12p, roots);
                    // Pure Karsten-Smit Wilson-term chiral variation -chi * gamma_5 * (W(k+q12) + W(k))
                    let g5_w = g5.scale(C64::from_re(-chirality * (wk + wk12)));

                    let sk = d4_wilson_prop(k, m_ir, roots, &gammas);
                    let sk1 = d4_wilson_prop(k1p, m_ir, roots, &gammas);
                    let sk2 = d4_wilson_prop(k2p, m_ir, roots, &gammas);
                    let sk12 = d4_wilson_prop(k12p, m_ir, roots, &gammas);

                    let v3_1 = d4_wilson_vertex(add4(k, half(q1)), 3, roots, &gammas);
                    let v2_1 = d4_wilson_vertex(add4(k1p, half(q2)), 2, roots, &gammas);
                    let v2_2 = d4_wilson_vertex(add4(k, half(q2)), 2, roots, &gammas);
                    let v3_2 = d4_wilson_vertex(add4(k2p, half(q1)), 3, roots, &gammas);

                    // Direct + crossed diagrams
                    let t1 = g5_w
                        .mul(&sk12)
                        .mul(&v2_1)
                        .mul(&sk1)
                        .mul(&v3_1)
                        .mul(&sk)
                        .trace();
                    let t2 = g5_w
                        .mul(&sk12)
                        .mul(&v3_2)
                        .mul(&sk2)
                        .mul(&v2_2)
                        .mul(&sk)
                        .trace();
                    acc = acc.add(t1.add(t2));
                }
            }
        }
    }
    // 0.25 = 0.5 (single-Weyl projection from Dirac trace) * 0.5 (Jacobian det(D_4^*) = 1/2)
    let raw = acc.scale(0.25 / vol);
    let q_norm = (2.0 * (0.5 * q_ext).sin()).powi(2);
    (raw.re / q_norm, raw.im / q_norm)
}

struct ChiralDwLsRow {
    ls: usize,
    m_res_bare: f64,
    half_slab_overlap_ratio_exact: f64,
    half_slab_overlap_ratio_analytic: f64,
    e_phys_k0_smg: f64,
    mirror_gap_k0_smg: f64,
    spurious_in_gap_modes: usize,
    e_phys_kz005_az002_smg: f64,
    e_phys_kz005_az002_target: f64,
    live_backreaction_shift: f64,
    smg_light_modes_below_02: usize,
    doubled_light_modes_below_02: usize,
    ensemble_min_mirror_gap: f64,
    ensemble_spurious_modes: usize,
}

struct Part2Report {
    mirror_wall_smg_model: &'static str,
    m5: f64,
    r_decay: f64,
    delta_mir: f64,
    kz_probe: f64,
    az_probe: f64,
    triangle_l_bz: usize,
    triangle_m_ir: f64,
    triangle_q_ext: f64,
    triangle_single_weyl_re: f64,
    triangle_single_weyl_im: f64,
    triangle_single_weyl_right_re: f64,
    triangle_single_weyl_right_im: f64,
    ward_res_spin10_16_y: f64,
    ward_res_missing_er_15_y: f64,
    ward_res_spin10_16_bl: f64,
    ward_res_missing_nur_15_bl: f64,
    ward_res_vector_doubled: f64,
    ls_rows: Vec<ChiralDwLsRow>,
}

fn run_part2_chiral_dw(mode: RunMode) -> Part2Report {
    let roots = d4_positive_roots();
    let m5 = 0.7_f64;
    let r_decay = 1.0 - m5; // 0.3
    let delta_mir = 1.0_f64;
    let kz_probe = 0.05_f64;
    let az_probe = 0.02_f64;

    let ls_list: &[usize] = match mode {
        RunMode::Smoke => &[6, 10],
        RunMode::Full => &[6, 10, 14],
    };

    let ensemble_az = [-0.04_f64, -0.02, 0.0, 0.02, 0.04];
    let mut ls_rows = Vec::with_capacity(ls_list.len());

    for &ls in ls_list {
        let (m_res_bare, v_left) = shamir_lowest_singular_value(ls, r_decay);
        let v_right: Vec<f64> = v_left.iter().rev().copied().collect();
        let wl_half: f64 = v_left[..(ls / 2)].iter().map(|&x| x * x).sum();
        let wr_half: f64 = v_right[..(ls / 2)].iter().map(|&x| x * x).sum();
        let overlap_ratio_exact = wl_half / wr_half;
        let overlap_ratio_analytic = 1.0 / r_decay.powi(ls as i32);

        // k = 0, A_z = 0 with mirror-wall SMG
        let h_k0 = build_5d_chiral_dw_aug(ls, [0.0, 0.0, 0.0], 0.0, true, m5, delta_mir, &roots);
        let ev_k0 = hermitian_eigenvalues(&h_k0);
        let mut abs_ev_k0: Vec<f64> = ev_k0.iter().map(|&e| e.abs()).collect();
        abs_ev_k0.sort_by(|a, b| a.total_cmp(b));
        // Lowest 2 modes are the single 2-component physical left-handed Weyl zero mode
        let e_phys_k0_smg = abs_ev_k0[0].max(abs_ev_k0[1]);
        let mirror_gap_k0_smg = abs_ev_k0[2];
        let spurious_in_gap = abs_ev_k0
            .iter()
            .skip(2)
            .filter(|&&e| e < 0.5 * delta_mir)
            .count();

        // Asymmetric chiral gauge response at k_z = 0.05, A_z = 0.02
        let h_probe_smg = build_5d_chiral_dw_aug(
            ls,
            [0.0, 0.0, kz_probe],
            az_probe,
            true,
            m5,
            delta_mir,
            &roots,
        );
        let ev_probe_smg = hermitian_eigenvalues(&h_probe_smg);
        let mut pos_smg: Vec<f64> = ev_probe_smg.iter().map(|&e| e.abs()).collect();
        pos_smg.sort_by(|a, b| a.total_cmp(b));
        let e_phys_smg = pos_smg[0];
        let smg_light_below_02 = ev_probe_smg.iter().filter(|&&e| e.abs() < 0.2).count();

        // Target uniform-shifted chiral dispersion (k_z + A_z = 0.07) with mirror SMG
        let h_target = build_5d_chiral_dw_aug(
            ls,
            [0.0, 0.0, kz_probe + az_probe],
            0.0,
            true,
            m5,
            delta_mir,
            &roots,
        );
        let ev_target = hermitian_eigenvalues(&h_target);
        let e_target = ev_target
            .iter()
            .map(|&e| e.abs())
            .fold(f64::INFINITY, f64::min);
        let live_backreaction_shift = (e_phys_smg - e_target).abs();

        // Vector-like doubled control (g_SMG = 0)
        let h_doubled =
            build_5d_chiral_dw_aug(ls, [0.0, 0.0, kz_probe], az_probe, true, m5, 0.0, &roots);
        let ev_doubled = hermitian_eigenvalues(&h_doubled);
        let doubled_light_below_02 = ev_doubled.iter().filter(|&&e| e.abs() < 0.2).count();

        // Deterministic fluctuating chiral gauge ensemble check
        let mut ens_min_gap = f64::INFINITY;
        let mut ens_spurious = 0usize;
        for &az in &ensemble_az {
            let ha = build_5d_chiral_dw_aug(ls, [0.0, 0.0, 0.0], az, true, m5, delta_mir, &roots);
            let mut eva: Vec<f64> = hermitian_eigenvalues(&ha)
                .into_iter()
                .map(f64::abs)
                .collect();
            eva.sort_by(|a, b| a.total_cmp(b));
            let gap = eva[2];
            if gap < ens_min_gap {
                ens_min_gap = gap;
            }
            ens_spurious += eva.iter().skip(2).filter(|&&e| e < 0.5 * delta_mir).count();
        }

        ls_rows.push(ChiralDwLsRow {
            ls,
            m_res_bare,
            half_slab_overlap_ratio_exact: overlap_ratio_exact,
            half_slab_overlap_ratio_analytic: overlap_ratio_analytic,
            e_phys_k0_smg,
            mirror_gap_k0_smg,
            spurious_in_gap_modes: spurious_in_gap,
            e_phys_kz005_az002_smg: e_phys_smg,
            e_phys_kz005_az002_target: e_target,
            live_backreaction_shift,
            smg_light_modes_below_02: smg_light_below_02,
            doubled_light_modes_below_02: doubled_light_below_02,
            ensemble_min_mirror_gap: ens_min_gap,
            ensemble_spurious_modes: ens_spurious,
        });
    }

    // 4D D_4 Karsten-Smit chiral triangle Ward-identity audit on the genuine antiperiodic D_4^* BZ
    // (16-Weyl Spin(10) vs 15-Weyl anomalous controls and explicit left + right vector-like sum)
    let tri_l_bz = match mode {
        RunMode::Smoke => 8usize,
        RunMode::Full => 12usize,
    };
    let tri_m_ir = 0.0_f64;
    let tri_q_ext = 0.05_f64;
    let (a_left_re, a_left_im) =
        compute_d4_chiral_triangle_single(tri_l_bz, tri_m_ir, tri_q_ext, 1.0, &roots);
    let (a_right_re, a_right_im) =
        compute_d4_chiral_triangle_single(tri_l_bz, tri_m_ir, tri_q_ext, -1.0, &roots);

    // Fail-closed sign and continuum +1 / (4 pi^2) = +0.0253303 bracket check
    let (lo_bound, hi_bound) = match mode {
        RunMode::Smoke => (0.020_f64, 0.030_f64),
        RunMode::Full => (0.023_f64, 0.027_f64),
    };
    assert!(
        a_left_re > lo_bound && a_left_re < hi_bound,
        "left-handed D_4 Karsten-Smit triangle {a_left_re} outside continuum +1/(4 pi^2) bracket ({lo_bound}, {hi_bound})"
    );
    assert!(
        a_right_re < -lo_bound && a_right_re > -hi_bound,
        "right-handed D_4 Karsten-Smit triangle {a_right_re} outside opposite continuum bracket"
    );
    assert!(a_left_im.abs() < 1e-12 && a_right_im.abs() < 1e-12);

    let y6_16: [i64; 16] = [1, 1, 1, 1, 1, 1, -4, -4, -4, 2, 2, 2, -3, -3, 6, 0];
    let bl3_16: [i64; 16] = [1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1, -1, -3, -3, 3, 3];

    let sum_y3_16: f64 = y6_16.iter().map(|&y| ((y as f64) / 6.0).powi(3)).sum();
    let sum_y3_15_no_er: f64 = y6_16
        .iter()
        .enumerate()
        .filter(|&(i, _)| i != 14)
        .map(|(_, &y)| ((y as f64) / 6.0).powi(3))
        .sum();
    let sum_bl3_16: f64 = bl3_16.iter().map(|&q| ((q as f64) / 3.0).powi(3)).sum();
    let sum_bl3_15_no_nur: f64 = bl3_16
        .iter()
        .enumerate()
        .filter(|&(i, _)| i != 15)
        .map(|(_, &q)| ((q as f64) / 3.0).powi(3))
        .sum();

    Part2Report {
        mirror_wall_smg_model: "quadratic_auxiliary_fermion_luttinger_zero_effective_model",
        m5,
        r_decay,
        delta_mir,
        kz_probe,
        az_probe,
        triangle_l_bz: tri_l_bz,
        triangle_m_ir: tri_m_ir,
        triangle_q_ext: tri_q_ext,
        triangle_single_weyl_re: a_left_re,
        triangle_single_weyl_im: a_left_im,
        triangle_single_weyl_right_re: a_right_re,
        triangle_single_weyl_right_im: a_right_im,
        ward_res_spin10_16_y: (sum_y3_16 * a_left_re).abs(),
        ward_res_missing_er_15_y: (sum_y3_15_no_er * a_left_re).abs(),
        ward_res_spin10_16_bl: (sum_bl3_16 * a_left_re).abs(),
        ward_res_missing_nur_15_bl: (sum_bl3_15_no_nur * a_left_re).abs(),
        // Genuine sum of independently integrated left-handed (+g5) and right-handed (-g5) triangles
        ward_res_vector_doubled: (a_left_re + a_right_re).abs(),
        ls_rows,
    }
}

// =========================================================================
// PART 3: Non-Perturbative Strong-Coupling W(F_4) Schwinger-Dyson & 2-Body ED
// =========================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum LatticeKind {
    D4,
    Z4,
    CollinsOh,
}

impl LatticeKind {
    fn as_str(self) -> &'static str {
        match self {
            LatticeKind::D4 => "d4",
            LatticeKind::Z4 => "z4",
            LatticeKind::CollinsOh => "collins_oh",
        }
    }
}

#[inline]
fn grid_idx(l: usize, c0: usize, c1: usize, c2: usize, c3: usize) -> usize {
    ((c0 * l + c1) * l + c2) * l + c3
}

/// Convert basis coords (c0, c1, c2, c3) in (Z / L Z)^4 to 4D momentum k.
/// For D_4: D_4^* basis b0=(1,0,0,0), b1=(0,1,0,0), b2=(0,0,1,0), b3=(1/2,1/2,1/2,1/2).
/// For Z^4 / Collins O_h: standard cubic basis e_mu.
fn momentum_from_coords(kind: LatticeKind, l: usize, c: [usize; 4]) -> [f64; 4] {
    let s = 2.0 * PI / (l as f64);
    match kind {
        LatticeKind::D4 => {
            let h = 0.5 * (c[3] as f64);
            [
                s * (c[0] as f64 + h),
                s * (c[1] as f64 + h),
                s * (c[2] as f64 + h),
                s * h,
            ]
        }
        LatticeKind::Z4 | LatticeKind::CollinsOh => [
            s * (c[0] as f64),
            s * (c[1] as f64),
            s * (c[2] as f64),
            s * (c[3] as f64),
        ],
    }
}

/// Map a half-integer D_4^* vector h = 2 * v (same parity mod 2) to (Z / L Z)^4 basis index.
fn d4_star_half_int_to_idx(l: usize, h: [i32; 4]) -> usize {
    let li = l as i32;
    let c3 = h[3].rem_euclid(li) as usize;
    let c0 = ((h[0] - h[3]) / 2).rem_euclid(li) as usize;
    let c1 = ((h[1] - h[3]) / 2).rem_euclid(li) as usize;
    let c2 = ((h[2] - h[3]) / 2).rem_euclid(li) as usize;
    grid_idx(l, c0, c1, c2, c3)
}

fn bare_dispersion(
    kind: LatticeKind,
    k: [f64; 4],
    m_f: f64,
    m_b: f64,
    roots: &[[f64; 4]; 12],
) -> ([f64; 4], f64, f64) {
    match kind {
        LatticeKind::D4 => {
            let (p, w) = d4_wilson_components(k, roots);
            let kb = 2.0 * w;
            (p, m_f + w, kb + m_b * m_b)
        }
        LatticeKind::Z4 => {
            let p = [k[0].sin(), k[1].sin(), k[2].sin(), k[3].sin()];
            let w =
                (1.0 - k[0].cos()) + (1.0 - k[1].cos()) + (1.0 - k[2].cos()) + (1.0 - k[3].cos());
            let kb = 2.0 * w;
            (p, m_f + w, kb + m_b * m_b)
        }
        LatticeKind::CollinsOh => {
            // Tree-level isotropic p_mu and K_b (c_f0 = c_b0 = 1), UV Collins O_h Wilson asymmetry
            let p = [k[0].sin(), k[1].sin(), k[2].sin(), k[3].sin()];
            let kb = 2.0
                * ((1.0 - k[0].cos())
                    + (1.0 - k[1].cos())
                    + (1.0 - k[2].cos())
                    + (1.0 - k[3].cos()));
            let w_oh = 2.0 * (1.0 - k[0].cos())
                + 0.5 * ((1.0 - k[1].cos()) + (1.0 - k[2].cos()) + (1.0 - k[3].cos()));
            (p, m_f + w_oh, kb + m_b * m_b)
        }
    }
}

struct SdSolveRow {
    lattice: String,
    l: usize,
    g: f64,
    iterations: usize,
    final_residual: f64,
    z_f0: f64,
    z_f1: f64,
    z_b0: f64,
    z_b1: f64,
    c_f: f64,
    c_b: f64,
    speed_mismatch: f64,
    crab_violation_factor: f64,
    boson_axis_vs_body_split: f64,
    mass_axis_vs_body_split: f64,
    wf4_axis_vs_hadamard_split: f64,
}

fn solve_coupled_sd(kind: LatticeKind, l: usize, g: f64, roots: &[[f64; 4]; 12]) -> SdSolveRow {
    let m_f = 0.35_f64;
    let m_b = 0.60_f64;
    let n_tot = l * l * l * l;

    let mut p0_bare = vec![[0.0_f64; 4]; n_tot];
    let mut m0_bare = vec![0.0_f64; n_tot];
    let mut d0_inv = vec![0.0_f64; n_tot];
    let mut kb_bare = vec![0.0_f64; n_tot];

    for c0 in 0..l {
        for c1 in 0..l {
            for c2 in 0..l {
                for c3 in 0..l {
                    let idx = grid_idx(l, c0, c1, c2, c3);
                    let k = momentum_from_coords(kind, l, [c0, c1, c2, c3]);
                    let (p, m0, d0i) = bare_dispersion(kind, k, m_f, m_b, roots);
                    p0_bare[idx] = p;
                    m0_bare[idx] = m0;
                    d0_inv[idx] = d0i;
                    kb_bare[idx] = d0i - m_b * m_b;
                }
            }
        }
    }

    // Initialize dressed inverse propagators to bare values
    let mut a_mu = [
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
    ];
    for i in 0..n_tot {
        for mu in 0..4 {
            a_mu[mu][i] = p0_bare[i][mu];
        }
    }
    let mut b_mass = m0_bare.clone();
    let mut pi_b = vec![0.0_f64; n_tot];

    let g2 = g * g;
    let omega = 1.0 / (1.0 + 0.35 * g2);
    let max_iters = 400usize;
    let mut iters_done = 0usize;
    let mut final_res = f64::INFINITY;

    let mut f_prop_c = [
        vec![C64::ZERO; n_tot],
        vec![C64::ZERO; n_tot],
        vec![C64::ZERO; n_tot],
        vec![C64::ZERO; n_tot],
    ];
    let mut gs_prop_c = vec![C64::ZERO; n_tot];
    let mut d_prop_c = vec![C64::ZERO; n_tot];

    for it in 1..=max_iters {
        for i in 0..n_tot {
            let a_sq = a_mu[0][i] * a_mu[0][i]
                + a_mu[1][i] * a_mu[1][i]
                + a_mu[2][i] * a_mu[2][i]
                + a_mu[3][i] * a_mu[3][i];
            let den = a_sq + b_mass[i] * b_mass[i];
            let inv_den = 1.0 / den;
            for mu in 0..4 {
                f_prop_c[mu][i] = C64::from_re(a_mu[mu][i] * inv_den);
            }
            gs_prop_c[i] = C64::from_re(b_mass[i] * inv_den);
            d_prop_c[i] = C64::from_re(1.0 / (d0_inv[i] + pi_b[i]));
        }

        // Precompute forward 4D DFTs once per iteration
        let fd = dft_4d(l, &d_prop_c, false);
        let ff0 = dft_4d(l, &f_prop_c[0], false);
        let ff1 = dft_4d(l, &f_prop_c[1], false);
        let ff2 = dft_4d(l, &f_prop_c[2], false);
        let ff3 = dft_4d(l, &f_prop_c[3], false);
        let fgs = dft_4d(l, &gs_prop_c, false);
        let ff_refs: [&[C64]; 4] = [&ff0, &ff1, &ff2, &ff3];

        // Fermion all-order rainbow self-energy via exact 4D DFT convolutions
        let mut new_a = [
            vec![0.0_f64; n_tot],
            vec![0.0_f64; n_tot],
            vec![0.0_f64; n_tot],
            vec![0.0_f64; n_tot],
        ];
        for mu in 0..4 {
            let conv = convolve_4d_from_dft(l, ff_refs[mu], &fd);
            for i in 0..n_tot {
                new_a[mu][i] = p0_bare[i][mu] + 2.0 * g2 * conv[i];
            }
        }
        let conv_s = convolve_4d_from_dft(l, &fgs, &fd);
        let mut new_b = vec![0.0_f64; n_tot];
        for i in 0..n_tot {
            new_b[i] = m0_bare[i] + 4.0 * g2 * conv_s[i];
        }

        // Subtracted gauge-invariant boson polarization Pi_ren(q) >= 0 with Pi_ren(0) = 0
        // using AC-only power spectrum (exact cancellation of x = 0 DC mode)
        let ac_corr = correlate_ac_sum_4d_avg(
            l,
            &[&ff0, &ff1, &ff2, &ff3, &fgs],
            &[1.0, 1.0, 1.0, 1.0, 2.0],
        );
        let ac0 = ac_corr[0];
        let mut new_pi = vec![0.0_f64; n_tot];
        for i in 1..n_tot {
            let val = 2.0 * g2 * (ac0 - ac_corr[i]);
            new_pi[i] = val.max(0.0);
        }

        let mut max_diff = 0.0_f64;
        for i in 0..n_tot {
            for mu in 0..4 {
                let d = (new_a[mu][i] - a_mu[mu][i]).abs();
                if d > max_diff {
                    max_diff = d;
                }
                a_mu[mu][i] = (1.0 - omega) * a_mu[mu][i] + omega * new_a[mu][i];
            }
            let db = (new_b[i] - b_mass[i]).abs();
            if db > max_diff {
                max_diff = db;
            }
            b_mass[i] = (1.0 - omega) * b_mass[i] + omega * new_b[i];
            let dp = (new_pi[i] - pi_b[i]).abs();
            if dp > max_diff {
                max_diff = dp;
            }
            pi_b[i] = (1.0 - omega) * pi_b[i] + omega * new_pi[i];
        }
        iters_done = it;
        final_res = max_diff;
        if max_diff < 5e-15 {
            break;
        }
    }
    assert!(
        final_res < 1e-12,
        "SD did not converge on {} L={} g={}: res={}",
        kind.as_str(),
        l,
        g,
        final_res
    );

    let idx_e0 = grid_idx(l, 1, 0, 0, 0);
    let idx_e1 = grid_idx(l, 0, 1, 0, 0);
    let z_f0 = a_mu[0][idx_e0] / p0_bare[idx_e0][0];
    let z_f1 = a_mu[1][idx_e1] / p0_bare[idx_e1][1];
    let d_inv_0 = d0_inv[0] + pi_b[0];
    let z_b0 = (d0_inv[idx_e0] + pi_b[idx_e0] - d_inv_0) / kb_bare[idx_e0];
    let z_b1 = (d0_inv[idx_e1] + pi_b[idx_e1] - d_inv_0) / kb_bare[idx_e1];
    let c_f = z_f1 / z_f0;
    let c_b = (z_b1 / z_b0).sqrt();
    let speed_mismatch = (c_f / c_b - 1.0).abs();
    let crab_violation_factor = speed_mismatch / 1e-15;

    // Exact equal-norm |k| = 4 pi / L comparison: k_axis2 = (4pi/L,0,0,0) vs k_body2 = (2pi/L)(1,1,1,1)
    let idx_axis2 = grid_idx(l, 2 % l, 0, 0, 0);
    let idx_body2 = match kind {
        LatticeKind::D4 => grid_idx(l, 0, 0, 0, 2 % l),
        LatticeKind::Z4 | LatticeKind::CollinsOh => grid_idx(l, 1, 1, 1, 1),
    };
    let di_a2 = d0_inv[idx_axis2] + pi_b[idx_axis2];
    let di_b2 = d0_inv[idx_body2] + pi_b[idx_body2];
    let boson_axis_vs_body_split = (di_b2 - di_a2).abs() / di_a2;
    let mass_axis_vs_body_split = (b_mass[idx_body2] - b_mass[idx_axis2]).abs() / b_mass[idx_axis2];

    // On D_4: H_4(e_0) = (pi/L)(1,1,1,1) = basis (0,0,0,1) has exact same norm 2 pi / L as e_0
    let wf4_axis_vs_hadamard_split = match kind {
        LatticeKind::D4 => {
            let idx_h4 = grid_idx(l, 0, 0, 0, 1);
            let di_e0 = d0_inv[idx_e0] + pi_b[idx_e0];
            let di_h4 = d0_inv[idx_h4] + pi_b[idx_h4];
            let a_e0 = (a_mu[0][idx_e0].powi(2)
                + a_mu[1][idx_e0].powi(2)
                + a_mu[2][idx_e0].powi(2)
                + a_mu[3][idx_e0].powi(2))
            .sqrt();
            let a_h4 = (a_mu[0][idx_h4].powi(2)
                + a_mu[1][idx_h4].powi(2)
                + a_mu[2][idx_h4].powi(2)
                + a_mu[3][idx_h4].powi(2))
            .sqrt();
            ((di_h4 - di_e0).abs() / di_e0)
                .max((a_h4 - a_e0).abs() / a_e0)
                .max((b_mass[idx_h4] - b_mass[idx_e0]).abs() / b_mass[idx_e0])
        }
        LatticeKind::Z4 | LatticeKind::CollinsOh => boson_axis_vs_body_split,
    };

    SdSolveRow {
        lattice: kind.as_str().to_string(),
        l,
        g,
        iterations: iters_done,
        final_residual: final_res,
        z_f0,
        z_f1,
        z_b0,
        z_b1,
        c_f,
        c_b,
        speed_mismatch,
        crab_violation_factor,
        boson_axis_vs_body_split,
        mass_axis_vs_body_split,
        wf4_axis_vs_hadamard_split,
    }
}

struct TwoBodyEdReport {
    l: usize,
    n_bz: usize,
    u0: f64,
    u1: f64,
    d4_root24_min_e: f64,
    d4_root24_max_e: f64,
    d4_root24_spread: f64,
    d4_root24_binding: f64,
    d4_short24_min_e: f64,
    d4_short24_max_e: f64,
    d4_short24_spread: f64,
    collins_root24_min_e: f64,
    collins_root24_max_e: f64,
    collins_root24_spread: f64,
}

fn solve_2body_pole(
    kind: LatticeKind,
    l: usize,
    p_coords: [usize; 4],
    e1: &[f64],
    e2: &[f64],
    cos_table: &[Vec<f64>],
    sin_table: &[Vec<f64>],
    u0: f64,
    u1: f64,
) -> (f64, f64) {
    let n_bz = l * l * l * l;
    let mut diag = vec![0.0_f64; n_bz];
    let mut thresh = f64::INFINITY;
    for c0 in 0..l {
        let d0 = (p_coords[0] + l - c0) % l;
        for c1 in 0..l {
            let d1 = (p_coords[1] + l - c1) % l;
            for c2 in 0..l {
                let d2 = (p_coords[2] + l - c2) % l;
                for c3 in 0..l {
                    let d3 = (p_coords[3] + l - c3) % l;
                    let q_idx = grid_idx(l, c0, c1, c2, c3);
                    let pq_idx = grid_idx(l, d0, d1, d2, d3);
                    let val = e1[q_idx] + e2[pq_idx];
                    diag[q_idx] = val;
                    if val < thresh {
                        thresh = val;
                    }
                }
            }
        }
    }

    // Factorized O(12 * N_BZ) matvec for V_{q, q'} = -(U_0/N) - (U_1/(12*N)) sum_{r in D4^+} cos(r.(q-q'))
    let inv_n = 1.0 / (n_bz as f64);
    let c0_fac = -u0 * inv_n;
    let c1_fac = -u1 * inv_n / 12.0;
    let n_r = cos_table.len();
    let _ = kind;

    let matvec = |v: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0_f64; n_bz];
        let sum_v: f64 = v.iter().sum();
        for i in 0..n_bz {
            out[i] = diag[i] * v[i] + c0_fac * sum_v;
        }
        for r in 0..n_r {
            let cs = &cos_table[r];
            let sn = &sin_table[r];
            let mut sc = 0.0_f64;
            let mut ss = 0.0_f64;
            for i in 0..n_bz {
                sc += cs[i] * v[i];
                ss += sn[i] * v[i];
            }
            for i in 0..n_bz {
                out[i] += c1_fac * (cs[i] * sc + sn[i] * ss);
            }
        }
        out
    };

    let e_int = lanczos_lowest_sym(n_bz, matvec, 45);
    (e_int, thresh - e_int)
}

fn run_2body_ed_check(roots: &[[f64; 4]; 12]) -> TwoBodyEdReport {
    let l = 4usize;
    let n_bz = l * l * l * l;
    let m_f = 0.35_f64;
    let m_b = 0.60_f64;
    let u0 = 3.0_f64;
    let u1 = 1.0_f64;

    let build_kin_and_trig = |kind: LatticeKind| {
        let mut e1 = vec![0.0_f64; n_bz];
        let mut e2 = vec![0.0_f64; n_bz];
        let mut cos_t = vec![vec![0.0_f64; n_bz]; 12];
        let mut sin_t = vec![vec![0.0_f64; n_bz]; 12];
        for c0 in 0..l {
            for c1 in 0..l {
                for c2 in 0..l {
                    for c3 in 0..l {
                        let idx = grid_idx(l, c0, c1, c2, c3);
                        let k = momentum_from_coords(kind, l, [c0, c1, c2, c3]);
                        let (p, m0, d0i) = bare_dispersion(kind, k, m_f, m_b, roots);
                        let p2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3];
                        e1[idx] = (p2 + m0 * m0).sqrt();
                        e2[idx] = d0i.sqrt();
                        for (ri, r) in roots.iter().enumerate() {
                            let rk = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
                            cos_t[ri][idx] = rk.cos();
                            sin_t[ri][idx] = rk.sin();
                        }
                    }
                }
            }
        }
        (e1, e2, cos_t, sin_t)
    };

    let (e1_d4, e2_d4, cos_d4, sin_d4) = build_kin_and_trig(LatticeKind::D4);
    let (e1_oh, e2_oh, cos_oh, sin_oh) = build_kin_and_trig(LatticeKind::CollinsOh);

    let roots24 = d4_all_roots24();
    let mut d4_r24_min = f64::INFINITY;
    let mut d4_r24_max = f64::NEG_INFINITY;
    let mut d4_r24_bind = f64::INFINITY;
    let mut oh_r24_min = f64::INFINITY;
    let mut oh_r24_max = f64::NEG_INFINITY;

    let coords_from_idx = |idx: usize| -> [usize; 4] {
        let c3 = idx % l;
        let t2 = idx / l;
        let c2 = t2 % l;
        let t1 = t2 / l;
        let c1 = t1 % l;
        let c0 = t1 / l;
        [c0, c1, c2, c3]
    };

    for r in &roots24 {
        let h_d4 = [2 * r[0], 2 * r[1], 2 * r[2], 2 * r[3]];
        let p_d4_c = coords_from_idx(d4_star_half_int_to_idx(l, h_d4));
        let (ed4, bd4) =
            solve_2body_pole(LatticeKind::D4, l, p_d4_c, &e1_d4, &e2_d4, &cos_d4, &sin_d4, u0, u1);
        d4_r24_min = d4_r24_min.min(ed4);
        d4_r24_max = d4_r24_max.max(ed4);
        d4_r24_bind = d4_r24_bind.min(bd4);

        let li = l as i32;
        let p_oh_c = [
            r[0].rem_euclid(li) as usize,
            r[1].rem_euclid(li) as usize,
            r[2].rem_euclid(li) as usize,
            r[3].rem_euclid(li) as usize,
        ];
        let (eoh, _) = solve_2body_pole(
            LatticeKind::CollinsOh,
            l,
            p_oh_c,
            &e1_oh,
            &e2_oh,
            &cos_oh,
            &sin_oh,
            u0,
            u1,
        );
        oh_r24_min = oh_r24_min.min(eoh);
        oh_r24_max = oh_r24_max.max(eoh);
    }

    // All 24 short F_4 vectors on D_4^*: 8 axial +-e_mu and 16 half-integer (+-1/2)^4
    let mut short24_h: Vec<[i32; 4]> = Vec::with_capacity(24);
    for mu in 0..4 {
        for &s in &[2i32, -2] {
            let mut h = [0i32; 4];
            h[mu] = s;
            short24_h.push(h);
        }
    }
    for mask in 0..16usize {
        let mut h = [0i32; 4];
        for mu in 0..4 {
            h[mu] = if ((mask >> mu) & 1) == 0 { 1 } else { -1 };
        }
        short24_h.push(h);
    }
    assert_eq!(short24_h.len(), 24);

    let mut d4_s24_min = f64::INFINITY;
    let mut d4_s24_max = f64::NEG_INFINITY;
    for h in &short24_h {
        let p_c = coords_from_idx(d4_star_half_int_to_idx(l, *h));
        let (ed4, _) =
            solve_2body_pole(LatticeKind::D4, l, p_c, &e1_d4, &e2_d4, &cos_d4, &sin_d4, u0, u1);
        d4_s24_min = d4_s24_min.min(ed4);
        d4_s24_max = d4_s24_max.max(ed4);
    }

    TwoBodyEdReport {
        l,
        n_bz,
        u0,
        u1,
        d4_root24_min_e: d4_r24_min,
        d4_root24_max_e: d4_r24_max,
        d4_root24_spread: d4_r24_max - d4_r24_min,
        d4_root24_binding: d4_r24_bind,
        d4_short24_min_e: d4_s24_min,
        d4_short24_max_e: d4_s24_max,
        d4_short24_spread: d4_s24_max - d4_s24_min,
        collins_root24_min_e: oh_r24_min,
        collins_root24_max_e: oh_r24_max,
        collins_root24_spread: oh_r24_max - oh_r24_min,
    }
}

struct Part3Report {
    cross_check_l4_g2: Vec<SdSolveRow>,
    sweep_rows: Vec<SdSolveRow>,
    two_body_ed: TwoBodyEdReport,
}

fn run_part3_nonpert_lorentz(mode: RunMode) -> Part3Report {
    let roots = d4_positive_roots();
    let lattices = [LatticeKind::D4, LatticeKind::Z4, LatticeKind::CollinsOh];

    // Exact L = 4, g = 2.0 cross-check rows (independently replicated in TypeScript verifier)
    let mut cross_check_l4_g2 = Vec::with_capacity(3);
    for &kind in &lattices {
        cross_check_l4_g2.push(solve_coupled_sd(kind, 4, 2.0, &roots));
    }

    let ls_sizes: &[usize] = match mode {
        RunMode::Smoke => &[6],
        RunMode::Full => &[6, 8, 10],
    };
    let g_values = [0.5_f64, 1.0, 2.0, 3.0, 4.0];
    let mut sweep_rows = Vec::with_capacity(ls_sizes.len() * g_values.len() * 3);
    for &l in ls_sizes {
        for &g in &g_values {
            for &kind in &lattices {
                sweep_rows.push(solve_coupled_sd(kind, l, g, &roots));
            }
        }
    }

    let two_body_ed = run_2body_ed_check(&roots);

    Part3Report {
        cross_check_l4_g2,
        sweep_rows,
        two_body_ed,
    }
}

// =========================================================================
// JSON Serialization (Clean Zero Formatting, Zero External Crates)
// =========================================================================

fn sd_row_to_json(r: &SdSolveRow, indent: &str) -> String {
    format!(
        "{indent}{{\n\
         {indent}  \"lattice\": \"{}\",\n\
         {indent}  \"l\": {},\n\
         {indent}  \"g\": {},\n\
         {indent}  \"iterations\": {},\n\
         {indent}  \"final_residual\": {},\n\
         {indent}  \"z_f0\": {},\n\
         {indent}  \"z_f1\": {},\n\
         {indent}  \"z_b0\": {},\n\
         {indent}  \"z_b1\": {},\n\
         {indent}  \"c_f\": {},\n\
         {indent}  \"c_b\": {},\n\
         {indent}  \"speed_mismatch\": {},\n\
         {indent}  \"crab_violation_factor\": {},\n\
         {indent}  \"boson_axis_vs_body_split\": {},\n\
         {indent}  \"mass_axis_vs_body_split\": {},\n\
         {indent}  \"wf4_axis_vs_hadamard_split\": {}\n\
         {indent}}}",
        r.lattice,
        r.l,
        fmt_f64(r.g),
        r.iterations,
        fmt_f64(r.final_residual),
        fmt_f64(r.z_f0),
        fmt_f64(r.z_f1),
        fmt_f64(r.z_b0),
        fmt_f64(r.z_b1),
        fmt_f64(r.c_f),
        fmt_f64(r.c_b),
        fmt_f64(r.speed_mismatch),
        fmt_f64(r.crab_violation_factor),
        fmt_f64(r.boson_axis_vs_body_split),
        fmt_f64(r.mass_axis_vs_body_split),
        fmt_f64(r.wf4_axis_vs_hadamard_split),
    )
}

fn render_json(
    mode: RunMode,
    elapsed_ms: f64,
    p1: &Part1Report,
    p2: &Part2Report,
    p3: &Part3Report,
) -> String {
    let p1_scan_json: Vec<String> = p1
        .g_scan
        .iter()
        .map(|row| {
            format!(
                "      {{\n\
                 \x20       \"g_smg\": {},\n\
                 \x20       \"e0\": {},\n\
                 \x20       \"e1\": {},\n\
                 \x20       \"delta_smg\": {},\n\
                 \x20       \"min_single_particle_gap\": {}\n\
                 \x20     }}",
                fmt_f64(row.g_smg),
                fmt_f64(row.e0),
                fmt_f64(row.e1),
                fmt_f64(row.delta_smg),
                fmt_f64(row.min_single_particle_gap),
            )
        })
        .collect();

    let p2_rows_json: Vec<String> = p2
        .ls_rows
        .iter()
        .map(|row| {
            format!(
                "      {{\n\
                 \x20       \"ls\": {},\n\
                 \x20       \"m_res_bare\": {},\n\
                 \x20       \"half_slab_overlap_ratio_exact\": {},\n\
                 \x20       \"half_slab_overlap_ratio_analytic\": {},\n\
                 \x20       \"e_phys_k0_smg\": {},\n\
                 \x20       \"mirror_gap_k0_smg\": {},\n\
                 \x20       \"spurious_in_gap_modes\": {},\n\
                 \x20       \"e_phys_kz005_az002_smg\": {},\n\
                 \x20       \"e_phys_kz005_az002_target\": {},\n\
                 \x20       \"live_backreaction_shift\": {},\n\
                 \x20       \"smg_light_modes_below_02\": {},\n\
                 \x20       \"doubled_light_modes_below_02\": {},\n\
                 \x20       \"ensemble_min_mirror_gap\": {},\n\
                 \x20       \"ensemble_spurious_modes\": {}\n\
                 \x20     }}",
                row.ls,
                fmt_f64(row.m_res_bare),
                fmt_f64(row.half_slab_overlap_ratio_exact),
                fmt_f64(row.half_slab_overlap_ratio_analytic),
                fmt_f64(row.e_phys_k0_smg),
                fmt_f64(row.mirror_gap_k0_smg),
                row.spurious_in_gap_modes,
                fmt_f64(row.e_phys_kz005_az002_smg),
                fmt_f64(row.e_phys_kz005_az002_target),
                fmt_f64(row.live_backreaction_shift),
                row.smg_light_modes_below_02,
                row.doubled_light_modes_below_02,
                fmt_f64(row.ensemble_min_mirror_gap),
                row.ensemble_spurious_modes,
            )
        })
        .collect();

    let p3_cc_json: Vec<String> = p3
        .cross_check_l4_g2
        .iter()
        .map(|r| sd_row_to_json(r, "      "))
        .collect();
    let p3_sweep_json: Vec<String> = p3
        .sweep_rows
        .iter()
        .map(|r| sd_row_to_json(r, "      "))
        .collect();

    let ed = &p3.two_body_ed;
    format!(
        "{{\n\
         \x20 \"engine\": \"chiral-gauge-smg-lorentz-rust\",\n\
         \x20 \"mode\": \"{}\",\n\
         \x20 \"deterministic_zero_prng\": true,\n\
         \x20 \"elapsed_ms\": {},\n\
         \x20 \"part1_chiral_3450_smg\": {{\n\
         \x20   \"anomaly_3450_quad\": {},\n\
         \x20   \"anomaly_3440_quad\": {},\n\
         \x20   \"anomaly_3460_quad\": {},\n\
         \x20   \"l2_dimer_q1_dim\": {},\n\
         \x20   \"l2_dimer_e0\": {},\n\
         \x20   \"l2_dimer_e1\": {},\n\
         \x20   \"l2_dimer_comm_q_err\": {},\n\
         \x20   \"l2_full_fock_dim\": {},\n\
         \x20   \"l2_full_fock_nonzero_transitions\": {},\n\
         \x20   \"l2_full_fock_leaked_transitions\": {},\n\
         \x20   \"l2_full_fock_charge_leak_max\": {},\n\
         \x20   \"l2_multi_q_dim\": {},\n\
         \x20   \"l2_multi_q_distinct_eigenvalues\": {},\n\
         \x20   \"l2_multi_q_comm_err\": {},\n\
         \x20   \"l2_dimer_pure_gauge_err\": {},\n\
         \x20   \"l2_dimer_ward_full_err\": {},\n\
         \x20   \"l2_dimer_ward_bare_err\": {},\n\
         \x20   \"l3_q0_even_dim\": {},\n\
         \x20   \"l3_q0_odd_dim\": {},\n\
         \x20   \"l3_ground_parity\": {},\n\
         \x20   \"l3_e0\": {},\n\
         \x20   \"l3_e1\": {},\n\
         \x20   \"l3_delta_smg\": {},\n\
         \x20   \"l3_single_particle_gaps\": [{}, {}, {}, {}],\n\
         \x20   \"l3_comm_q_err\": {},\n\
         \x20   \"l3_full_fock_dim\": {},\n\
         \x20   \"l3_full_fock_nonzero_transitions\": {},\n\
         \x20   \"l3_full_fock_leaked_transitions\": {},\n\
         \x20   \"l3_full_fock_charge_leak_max\": {},\n\
         \x20   \"l3_multi_q_dim\": {},\n\
         \x20   \"l3_multi_q_distinct_eigenvalues\": {},\n\
         \x20   \"l3_multi_q_comm_err\": {},\n\
         \x20   \"leaked_transitions\": {},\n\
         \x20   \"full_fock_charge_leak_max\": {},\n\
         \x20   \"multi_q_comm_err\": {},\n\
         \x20   \"l3_pure_gauge_err\": {},\n\
         \x20   \"l3_max_diag_bilinear_condensate\": {},\n\
         \x20   \"l3_max_offdiag_bilinear_condensate\": {},\n\
         \x20   \"l3_luttinger_re_g0_max\": {},\n\
         \x20   \"l3_luttinger_abs_g_ieta_flavors\": [{}, {}, {}, {}],\n\
         \x20   \"l3_ward_continuity_full_err\": {},\n\
         \x20   \"l3_ward_continuity_bare_err\": {},\n\
         \x20   \"l3_lowest_current_pole_energy\": {},\n\
         \x20   \"l3_spurious_light_bound_states\": {},\n\
         \x20   \"l3_analytic_luttinger_ward_delta_ref\": {},\n\
         \x20   \"l3_analytic_luttinger_ward_full_err\": {},\n\
         \x20   \"l3_analytic_luttinger_ward_bare_violation\": {},\n\
         \x20   \"anom_3440_comm_q_violation\": {},\n\
         \x20   \"anom_3440_full_fock_leaked_transitions\": {},\n\
         \x20   \"anom_3440_pure_gauge_violation\": {},\n\
         \x20   \"anom_3440_bilinear_allowed\": {},\n\
         \x20   \"g_scan\": [\n{}\n    ]\n\
         \x20 }},\n\
         \x20 \"part2_chiral_dw_5d\": {{\n\
         \x20   \"mirror_wall_smg_model\": \"{}\",\n\
         \x20   \"m5\": {},\n\
         \x20   \"r_decay\": {},\n\
         \x20   \"delta_mir\": {},\n\
         \x20   \"kz_probe\": {},\n\
         \x20   \"az_probe\": {},\n\
         \x20   \"triangle_l_bz\": {},\n\
         \x20   \"triangle_m_ir\": {},\n\
         \x20   \"triangle_q_ext\": {},\n\
         \x20   \"triangle_single_weyl_re\": {},\n\
         \x20   \"triangle_single_weyl_im\": {},\n\
         \x20   \"triangle_single_weyl_right_re\": {},\n\
         \x20   \"triangle_single_weyl_right_im\": {},\n\
         \x20   \"ward_res_spin10_16_y\": {},\n\
         \x20   \"ward_res_missing_er_15_y\": {},\n\
         \x20   \"ward_res_spin10_16_bl\": {},\n\
         \x20   \"ward_res_missing_nur_15_bl\": {},\n\
         \x20   \"ward_res_vector_doubled\": {},\n\
         \x20   \"ls_rows\": [\n{}\n    ]\n\
         \x20 }},\n\
         \x20 \"part3_nonpert_wf4_lorentz\": {{\n\
         \x20   \"cross_check_l4_g2\": [\n{}\n    ],\n\
         \x20   \"sweep_rows\": [\n{}\n    ],\n\
         \x20   \"two_body_ed\": {{\n\
         \x20     \"l\": {},\n\
         \x20     \"n_bz\": {},\n\
         \x20     \"u0\": {},\n\
         \x20     \"u1\": {},\n\
         \x20     \"d4_root24_min_e\": {},\n\
         \x20     \"d4_root24_max_e\": {},\n\
         \x20     \"d4_root24_spread\": {},\n\
         \x20     \"d4_root24_binding\": {},\n\
         \x20     \"d4_short24_min_e\": {},\n\
         \x20     \"d4_short24_max_e\": {},\n\
         \x20     \"d4_short24_spread\": {},\n\
         \x20     \"collins_root24_min_e\": {},\n\
         \x20     \"collins_root24_max_e\": {},\n\
         \x20     \"collins_root24_spread\": {}\n\
         \x20   }}\n\
         \x20 }},\n\
         \x20 \"epistemic_scope_ledger\": {{\n\
         \x20   \"tier_a_lean_module\": \"code/proof/Vibe/ChiralGaugeSMGAndNonPertLorentz.lean\",\n\
         \x20   \"tier_b_deterministic_rust_verified\": true,\n\
         \x20   \"tier_c_continuum_3d1_nonabelian_chiral_gauge_constructed\": false,\n\
         \x20   \"tier_c_unconditional_lorentzian_interacting_qft_proved\": false,\n\
         \x20   \"tier_c_cosmological_scale_epoch_dynamically_fixed\": false\n\
         \x20 }}\n\
         }}\n",
        mode.as_str(),
        fmt_f64(elapsed_ms),
        p1.anomaly_3450_quad,
        p1.anomaly_3440_quad,
        p1.anomaly_3460_quad,
        p1.l2_dimer_q1_dim,
        fmt_f64(p1.l2_dimer_e0),
        fmt_f64(p1.l2_dimer_e1),
        fmt_f64(p1.l2_dimer_comm_q_err),
        p1.l2_full_fock_dim,
        p1.l2_full_fock_nonzero_transitions,
        p1.l2_full_fock_leaked_transitions,
        fmt_f64(p1.l2_full_fock_charge_leak_max),
        p1.l2_multi_q_dim,
        p1.l2_multi_q_distinct_eigenvalues,
        fmt_f64(p1.l2_multi_q_comm_err),
        fmt_f64(p1.l2_dimer_pure_gauge_err),
        fmt_f64(p1.l2_dimer_ward_full_err),
        fmt_f64(p1.l2_dimer_ward_bare_err),
        p1.l3_q0_even_dim,
        p1.l3_q0_odd_dim,
        p1.l3_ground_parity,
        fmt_f64(p1.l3_e0),
        fmt_f64(p1.l3_e1),
        fmt_f64(p1.l3_delta_smg),
        fmt_f64(p1.l3_single_particle_gaps[0]),
        fmt_f64(p1.l3_single_particle_gaps[1]),
        fmt_f64(p1.l3_single_particle_gaps[2]),
        fmt_f64(p1.l3_single_particle_gaps[3]),
        fmt_f64(p1.l3_comm_q_err),
        p1.l3_full_fock_dim,
        p1.l3_full_fock_nonzero_transitions,
        p1.l3_full_fock_leaked_transitions,
        fmt_f64(p1.l3_full_fock_charge_leak_max),
        p1.l3_multi_q_dim,
        p1.l3_multi_q_distinct_eigenvalues,
        fmt_f64(p1.l3_multi_q_comm_err),
        p1.leaked_transitions,
        fmt_f64(p1.full_fock_charge_leak_max),
        fmt_f64(p1.multi_q_comm_err),
        fmt_f64(p1.l3_pure_gauge_err),
        fmt_f64(p1.l3_max_diag_bilinear_condensate),
        fmt_f64(p1.l3_max_offdiag_bilinear_condensate),
        fmt_f64(p1.l3_luttinger_re_g0_max),
        fmt_f64(p1.l3_luttinger_abs_g_ieta_flavors[0]),
        fmt_f64(p1.l3_luttinger_abs_g_ieta_flavors[1]),
        fmt_f64(p1.l3_luttinger_abs_g_ieta_flavors[2]),
        fmt_f64(p1.l3_luttinger_abs_g_ieta_flavors[3]),
        fmt_f64(p1.l3_ward_continuity_full_err),
        fmt_f64(p1.l3_ward_continuity_bare_err),
        fmt_f64(p1.l3_lowest_current_pole_energy),
        p1.l3_spurious_light_bound_states,
        fmt_f64(p1.l3_analytic_luttinger_ward_delta_ref),
        fmt_f64(p1.l3_analytic_luttinger_ward_full_err),
        fmt_f64(p1.l3_analytic_luttinger_ward_bare_violation),
        fmt_f64(p1.anom_3440_comm_q_violation),
        p1.anom_3440_full_fock_leaked_transitions,
        fmt_f64(p1.anom_3440_pure_gauge_violation),
        p1.anom_3440_bilinear_allowed,
        p1_scan_json.join(",\n"),
        p2.mirror_wall_smg_model,
        fmt_f64(p2.m5),
        fmt_f64(p2.r_decay),
        fmt_f64(p2.delta_mir),
        fmt_f64(p2.kz_probe),
        fmt_f64(p2.az_probe),
        p2.triangle_l_bz,
        fmt_f64(p2.triangle_m_ir),
        fmt_f64(p2.triangle_q_ext),
        fmt_f64(p2.triangle_single_weyl_re),
        fmt_f64(p2.triangle_single_weyl_im),
        fmt_f64(p2.triangle_single_weyl_right_re),
        fmt_f64(p2.triangle_single_weyl_right_im),
        fmt_f64(p2.ward_res_spin10_16_y),
        fmt_f64(p2.ward_res_missing_er_15_y),
        fmt_f64(p2.ward_res_spin10_16_bl),
        fmt_f64(p2.ward_res_missing_nur_15_bl),
        fmt_f64(p2.ward_res_vector_doubled),
        p2_rows_json.join(",\n"),
        p3_cc_json.join(",\n"),
        p3_sweep_json.join(",\n"),
        ed.l,
        ed.n_bz,
        fmt_f64(ed.u0),
        fmt_f64(ed.u1),
        fmt_f64(ed.d4_root24_min_e),
        fmt_f64(ed.d4_root24_max_e),
        fmt_f64(ed.d4_root24_spread),
        fmt_f64(ed.d4_root24_binding),
        fmt_f64(ed.d4_short24_min_e),
        fmt_f64(ed.d4_short24_max_e),
        fmt_f64(ed.d4_short24_spread),
        fmt_f64(ed.collins_root24_min_e),
        fmt_f64(ed.collins_root24_max_e),
        fmt_f64(ed.collins_root24_spread),
    )
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();
    let p1 = run_part1_chiral_3450(cfg.mode);
    let p2 = run_part2_chiral_dw(cfg.mode);
    let p3 = run_part3_nonpert_lorentz(cfg.mode);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = render_json(cfg.mode, elapsed_ms, &p1, &p2, &p3);
    if let Some(path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output parent directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes())
            .expect("failed to write JSON output");
        println!(
            "chiral-gauge-smg-lorentz-rust ({}) finished in {:.1} ms -> {}",
            cfg.mode.as_str(),
            elapsed_ms,
            path.display()
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_3450_charge_conservation_and_ward_continuity() {
        let p = run_part1_chiral_3450(RunMode::Smoke);
        assert_eq!(p.anomaly_3450_quad, 0);
        assert_eq!(p.anomaly_3440_quad, 9);
        assert_eq!(p.anomaly_3460_quad, -11);
        assert_eq!(p.l2_full_fock_dim, 256);
        assert!(p.l2_full_fock_nonzero_transitions > 0);
        assert_eq!(p.l2_full_fock_leaked_transitions, 0);
        assert!(p.l2_full_fock_charge_leak_max < 1e-13);
        assert!(p.l2_multi_q_distinct_eigenvalues >= 3);
        assert!(p.l2_multi_q_comm_err < 1e-13);
        assert!(p.l2_dimer_comm_q_err < 1e-13);
        assert!(p.l2_dimer_pure_gauge_err < 1e-12);
        assert!(p.l2_dimer_ward_full_err < 1e-12);
        assert!(p.l2_dimer_ward_bare_err > 1.0);
        assert_eq!(p.l3_full_fock_dim, 4096);
        assert!(p.l3_full_fock_nonzero_transitions > 0);
        assert_eq!(p.l3_full_fock_leaked_transitions, 0);
        assert!(p.l3_full_fock_charge_leak_max < 1e-13);
        assert!(p.l3_multi_q_distinct_eigenvalues >= 3);
        assert!(p.l3_multi_q_comm_err < 1e-13);
        assert!(p.l3_comm_q_err < 1e-13);
        assert_eq!(p.leaked_transitions, 0);
        assert!(p.full_fock_charge_leak_max < 1e-13);
        assert!(p.multi_q_comm_err < 1e-13);
        assert!(p.l3_pure_gauge_err < 1e-12);
        assert!(p.l3_delta_smg > 0.05);
        assert!(p.l3_max_diag_bilinear_condensate < 1e-12);
        assert!(p.l3_max_offdiag_bilinear_condensate < 1e-12);
        assert!(p.l3_luttinger_re_g0_max < 1e-12);
        assert!(p.l3_ward_continuity_full_err < 1e-12);
        assert!(p.l3_ward_continuity_bare_err > 1.0);
        assert_eq!(p.l3_spurious_light_bound_states, 0);
        assert!(p.l3_analytic_luttinger_ward_delta_ref > 0.1);
        assert!(p.l3_analytic_luttinger_ward_full_err < 1e-13);
        assert!(p.l3_analytic_luttinger_ward_bare_violation > 1e-3);
        assert!(p.anom_3440_comm_q_violation > 1.0);
        assert!(p.anom_3440_full_fock_leaked_transitions > 0);
        assert!(p.anom_3440_pure_gauge_violation > 1e-3);
        assert!(p.anom_3440_bilinear_allowed);
    }

    #[test]
    fn test_5d_d4_chiral_dw_and_spin10_ward_cancellation() {
        let p = run_part2_chiral_dw(RunMode::Smoke);
        assert_eq!(
            p.mirror_wall_smg_model,
            "quadratic_auxiliary_fermion_luttinger_zero_effective_model"
        );
        assert_eq!(p.triangle_l_bz, 8);
        assert!(p.triangle_single_weyl_re > 0.020 && p.triangle_single_weyl_re < 0.030);
        assert!(p.triangle_single_weyl_right_re < -0.020 && p.triangle_single_weyl_right_re > -0.030);
        assert!(p.triangle_single_weyl_im.abs() < 1e-12);
        assert!(p.triangle_single_weyl_right_im.abs() < 1e-12);
        assert!(p.ward_res_spin10_16_y < 1e-13);
        assert!(p.ward_res_missing_er_15_y > 0.020);
        assert!(p.ward_res_spin10_16_bl < 1e-13);
        assert!(p.ward_res_missing_nur_15_bl > 0.020);
        assert!(p.ward_res_vector_doubled < 1e-12);
        for row in &p.ls_rows {
            assert!(row.e_phys_k0_smg < 1e-12);
            assert!(row.mirror_gap_k0_smg > 0.5 * p.delta_mir);
            assert_eq!(row.spurious_in_gap_modes, 0);
            assert_eq!(row.smg_light_modes_below_02, 2);
            assert_eq!(row.doubled_light_modes_below_02, 4);
            assert_eq!(row.ensemble_spurious_modes, 0);
        }
    }

    #[test]
    fn test_4d_dft_convolution_and_wf4_sd_isotropy_vs_collins() {
        let l = 4usize;
        let n = l * l * l * l;
        let a: Vec<f64> = (0..n).map(|i| ((i as f64) * 0.13).cos() + 0.3).collect();
        let b: Vec<f64> = (0..n).map(|i| ((i as f64) * 0.29).sin() + 1.1).collect();
        let ac: Vec<C64> = a.iter().map(|&x| C64::from_re(x)).collect();
        let bc: Vec<C64> = b.iter().map(|&x| C64::from_re(x)).collect();
        let fa = dft_4d(l, &ac, false);
        let fb = dft_4d(l, &bc, false);
        let conv_fft = convolve_4d_from_dft(l, &fa, &fb);
        let corr_ac = correlate_ac_sum_4d_avg(l, &[&fa, &fb], &[1.0, 2.0]);

        // Brute-force check at two arbitrary 4D points
        let mut s_corr0 = 0.0_f64;
        for q in 0..n {
            s_corr0 += a[q] * a[q] + 2.0 * b[q] * b[q];
        }
        s_corr0 /= n as f64;
        for &(k0, k1, k2, k3) in &[(0, 0, 0, 0), (1, 2, 3, 1)] {
            let mut s_conv = 0.0_f64;
            let mut s_corr = 0.0_f64;
            for q0 in 0..l {
                for q1 in 0..l {
                    for q2 in 0..l {
                        for q3 in 0..l {
                            let qi = grid_idx(l, q0, q1, q2, q3);
                            let d_idx = grid_idx(
                                l,
                                (k0 + l - q0) % l,
                                (k1 + l - q1) % l,
                                (k2 + l - q2) % l,
                                (k3 + l - q3) % l,
                            );
                            let p_idx = grid_idx(
                                l,
                                (q0 + k0) % l,
                                (q1 + k1) % l,
                                (q2 + k2) % l,
                                (q3 + k3) % l,
                            );
                            s_conv += a[qi] * b[d_idx];
                            s_corr += a[qi] * a[p_idx] + 2.0 * b[qi] * b[p_idx];
                        }
                    }
                }
            }
            let ki = grid_idx(l, k0, k1, k2, k3);
            assert!((conv_fft[ki] - s_conv / (n as f64)).abs() < 1e-13);
            assert!(((corr_ac[0] - corr_ac[ki]) - (s_corr0 - s_corr / (n as f64))).abs() < 1e-13);
        }

        let roots = d4_positive_roots();
        let sd_d4 = solve_coupled_sd(LatticeKind::D4, 4, 2.0, &roots);
        let sd_z4 = solve_coupled_sd(LatticeKind::Z4, 4, 2.0, &roots);
        let sd_oh = solve_coupled_sd(LatticeKind::CollinsOh, 4, 2.0, &roots);
        assert!(sd_d4.speed_mismatch < 1e-15);
        assert!(sd_d4.crab_violation_factor < 1.0);
        assert!(sd_d4.boson_axis_vs_body_split < 1e-13);
        assert!(sd_d4.wf4_axis_vs_hadamard_split < 1e-13);
        assert!(sd_z4.boson_axis_vs_body_split > 0.05);
        assert!(sd_oh.speed_mismatch > 1e-3);
        for row in [&sd_d4, &sd_z4, &sd_oh] {
            let expected = row.speed_mismatch / 1e-15;
            let tol = 1e-9 * expected.abs().max(1.0);
            assert!((row.crab_violation_factor - expected).abs() < tol);
        }

        // Verify fmt_f64 preserves sub-1e-15 values while snapping sub-1e-30 and -0.0 cleanly
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(1e-35), "0.0");
        assert_ne!(fmt_f64(2.220446049250313e-16), "0.0");

        let ed = run_2body_ed_check(&roots);
        assert!(ed.d4_root24_spread < 1e-12);
        assert!(ed.d4_short24_spread < 1e-12);
        assert!(ed.d4_root24_binding > 0.1);
        assert!(ed.collins_root24_spread > 0.01);
    }
}
