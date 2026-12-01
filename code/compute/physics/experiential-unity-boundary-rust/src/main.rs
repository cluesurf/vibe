use std::collections::HashMap;
use std::env;
use std::f64::consts::{LN_2, PI};
use std::fs;
use std::path::Path;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Experiential Unity Boundary Exact Quantum Linear-Algebra & QEC Compute Engine
//
// Benchmarks:
//   1. Laminarity & SSA Identity: exact reduced density matrices, von Neumann entropies,
//      internal binding B_int, external exposure E_ext, exact mixed-state SSA identity residual,
//      and B_int-only negative control across 4 multi-partite qubit/qutrit states.
//   2. Petz Recovery & Quantum Markov Blanket: exact Hermitian matrix square root, bare t = 0
//      Petz map, universal rotated Petz map (Junge et al. 2018) via deterministic quadrature of
//      beta_0(t) = (pi/2)/(cosh(pi t) + 1), root Uhlmann fidelity F_root(rho, sigma), Fawzi-Renner
//      bound F_root >= exp(-I_nats / 2) = 2^{-I_bits / 2}, data processing inequalities, direct
//      I-E Bell non-Markov control, and non-commuting 3-qubit control separating rotated vs bare.
//   3. Branch-Relative Quantum Darwinism: exact 5-qubit branch mixture rho(p) demonstrating exact
//      orthogonal-block entropy additivity and unconditioned washout while branch margins stay > 0.
//   4. Graded Anesthesia & Split-Brain Fission: exact 6-qubit depolarizing anesthesia decay and
//      callosal coupling sweep exhibiting unified, nested, and split boundary regimes.
//   5. Hyperbolic {3,4,3,4} Cusp vs 3D Horosphere & [[24,1,8]]_3 QEC: exact Cartier-Foata cusp
//      shells, 3D horosphere cubes, and exact GF(3) parity-check erasure cleaning on [[24,1,8]]_3.
//   6. Bare-U Persistence & Dispersion: exact cyclotomic gates (D, M_meet, M_pair), Frobenius
//      commutator identity, T-beat drift bound, DFS/code escape rates, 18/23 M_pair global
//      stabilizer breaking, and unitary 2-body bare-U dispersion on the 12-line {3,4,3,4} star.
//
// Pure Rust standard library (zero external crates, zero PRNG, strictly deterministic).
// CLI: --mode smoke|full [--out <path>] [--threads <n>]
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

struct Config {
    mode: RunMode,
    out_path: String,
    threads: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
    let mut threads_override: Option<usize> = None;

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
                    eprintln!("error: --out requires a path argument");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            "--threads" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --threads requires a positive integer");
                    process::exit(2);
                }
                i += 1;
                match args[i].parse::<usize>() {
                    Ok(n) if n >= 1 => threads_override = Some(n),
                    _ => {
                        eprintln!("error: invalid --threads value '{}'", args[i]);
                        process::exit(2);
                    }
                }
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full [--out <path>] [--threads <n>]"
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
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    let default_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let threads = threads_override.unwrap_or(default_threads).max(1);

    Config {
        mode,
        out_path,
        threads,
    }
}

// =================================================================================================
// COMPLEX NUMBERS & EXACT LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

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
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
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

/// Real symmetric Jacobi eigensolver returning (sorted ascending eigenvalues, column eigenvectors).
fn jacobi_symmetric_eigen(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    assert_eq!(mat.len(), n * n);
    let mut a = vec![0.0; n * n];
    for i in 0..n {
        a[i * n + i] = mat[i * n + i];
        for j in (i + 1)..n {
            let sym = 0.5 * (mat[i * n + j] + mat[j * n + i]);
            a[i * n + j] = sym;
            a[j * n + i] = sym;
        }
    }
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
                if abs_apq <= 1e-15 {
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
    let evals: Vec<f64> = order.iter().map(|&idx| a[idx * n + idx]).collect();
    let mut evecs = vec![0.0; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        for row in 0..n {
            evecs[row * n + col_new] = v[row * n + col_old];
        }
    }
    (evals, evecs)
}

/// Direct complex Hermitian Jacobi eigensolver returning (sorted ascending eigenvalues, unitary V)
/// satisfying H = V diag(evals) V^dagger to < 1e-14 tolerance.
fn jacobi_hermitian_eigen(n: usize, mat: &[C64]) -> (Vec<f64>, Vec<C64>) {
    assert_eq!(mat.len(), n * n);
    let mut h = vec![C64::ZERO; n * n];
    for i in 0..n {
        h[i * n + i] = C64::new(mat[i * n + i].re, 0.0);
        for j in (i + 1)..n {
            let avg = mat[i * n + j].add(mat[j * n + i].conj()).scale(0.5);
            h[i * n + j] = avg;
            h[j * n + i] = avg.conj();
        }
    }
    let mut v = vec![C64::ZERO; n * n];
    for i in 0..n {
        v[i * n + i] = C64::ONE;
    }

    for _sweep in 0..120 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = h[p * n + q];
                let r = hpq.abs();
                if r > max_off {
                    max_off = r;
                }
                if r <= 1e-15 {
                    continue;
                }
                let phase = hpq.scale(1.0 / r);
                let phase_conj = phase.conj();
                let a = h[p * n + p].re;
                let b = h[q * n + q].re;
                let tau = (b - a) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                h[p * n + p] = C64::new(a - t * r, 0.0);
                h[q * n + q] = C64::new(b + t * r, 0.0);
                h[p * n + q] = C64::ZERO;
                h[q * n + p] = C64::ZERO;

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let u = h[k * n + p];
                    let w = h[k * n + q];
                    let nkp = u.scale(c).sub(phase_conj.mul(w).scale(s));
                    let nkq = phase.mul(u).scale(s).add(w.scale(c));
                    h[k * n + p] = nkp;
                    h[p * n + k] = nkp.conj();
                    h[k * n + q] = nkq;
                    h[q * n + k] = nkq.conj();
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(phase_conj.mul(vkq).scale(s));
                    v[k * n + q] = phase.mul(vkp).scale(s).add(vkq.scale(c));
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        h[i * n + i]
            .re
            .partial_cmp(&h[j * n + j].re)
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let evals: Vec<f64> = order.iter().map(|&idx| h[idx * n + idx].re).collect();
    let mut evecs = vec![C64::ZERO; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        for row in 0..n {
            evecs[row * n + col_new] = v[row * n + col_old];
        }
    }
    (evals, evecs)
}

fn cmat_mul(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik.norm_sq() == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(aik.mul(b[k * n + j]));
            }
        }
    }
    out
}

fn cmat_dagger(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[j * n + i] = a[i * n + j].conj();
        }
    }
    out
}

fn cmat_sub(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    (0..(n * n)).map(|idx| a[idx].sub(b[idx])).collect()
}

fn cmat_eye(n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        out[i * n + i] = C64::ONE;
    }
    out
}

fn cmat_trace(n: usize, a: &[C64]) -> C64 {
    let mut tr = C64::ZERO;
    for i in 0..n {
        tr = tr.add(a[i * n + i]);
    }
    tr
}

fn cmat_frob_norm_sq(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sq()).sum()
}

fn cmat_sym_herm(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        out[i * n + i] = C64::new(a[i * n + i].re, 0.0);
        for j in (i + 1)..n {
            let avg = a[i * n + j].add(a[j * n + i].conj()).scale(0.5);
            out[i * n + j] = avg;
            out[j * n + i] = avg.conj();
        }
    }
    out
}

fn cmat_hermitian_complex_func_from_eigs<F: Fn(f64) -> C64>(
    n: usize,
    evals: &[f64],
    v: &[C64],
    f: F,
) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for k in 0..n {
        let fk = f(evals[k]);
        if fk.norm_sq() == 0.0 {
            continue;
        }
        for i in 0..n {
            let vik = v[i * n + k].mul(fk);
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(vik.mul(v[j * n + k].conj()));
            }
        }
    }
    out
}

fn cmat_hermitian_func<F: Fn(f64) -> f64>(n: usize, h: &[C64], f: F) -> Vec<C64> {
    let (evals, v) = jacobi_hermitian_eigen(n, h);
    cmat_hermitian_complex_func_from_eigs(n, &evals, &v, |lam| C64::new(f(lam), 0.0))
}

fn cmat_sqrt_psd(n: usize, rho: &[C64]) -> Vec<C64> {
    cmat_hermitian_func(n, rho, |lam| if lam > 0.0 { lam.sqrt() } else { 0.0 })
}

fn von_neumann_entropy_nats_from_eigs(eigs: &[f64]) -> f64 {
    let mut s = 0.0;
    for &lam in eigs {
        if lam > 1e-15 {
            s -= lam * lam.ln();
        }
    }
    if s < 0.0 {
        0.0
    } else {
        s
    }
}

fn von_neumann_entropy_nats(n: usize, rho: &[C64]) -> f64 {
    let (eigs, _) = jacobi_hermitian_eigen(n, rho);
    von_neumann_entropy_nats_from_eigs(&eigs)
}

fn von_neumann_entropy_bits(n: usize, rho: &[C64]) -> f64 {
    von_neumann_entropy_nats(n, rho) / LN_2
}

fn binary_entropy_bits(p: f64) -> f64 {
    let mut h = 0.0;
    if p > 1e-15 {
        h -= p * (p.ln() / LN_2);
    }
    let q = 1.0 - p;
    if q > 1e-15 {
        h -= q * (q.ln() / LN_2);
    }
    h.max(0.0)
}

/// Exact Uhlmann root fidelity F_root(rho, sigma) = Tr(sqrt(sqrt(rho) sigma sqrt(rho))).
/// Asserts raw <= 1 + 1e-12 before clamping floating-point roundoff to [0, 1].
fn uhlmann_fidelity(n: usize, rho: &[C64], sigma: &[C64]) -> f64 {
    let sr = cmat_sqrt_psd(n, rho);
    let tmp = cmat_mul(n, &sr, sigma);
    let inner = cmat_sym_herm(n, &cmat_mul(n, &tmp, &sr));
    let (eigs, _) = jacobi_hermitian_eigen(n, &inner);
    let raw: f64 = eigs
        .iter()
        .map(|&lam| if lam > 0.0 { lam.sqrt() } else { 0.0 })
        .sum();
    assert!(
        raw <= 1.0 + 1e-12,
        "uhlmann_fidelity exceeded 1 + 1e-12: raw={raw}"
    );
    raw.clamp(0.0, 1.0)
}

/// Compute mixed-radix strides (site 0 is most significant).
fn mixed_radix_strides(dims: &[usize]) -> Vec<usize> {
    let n = dims.len();
    let mut strides = vec![1usize; n];
    for i in (0..n.saturating_sub(1)).rev() {
        strides[i] = strides[i + 1] * dims[i + 1];
    }
    strides
}

/// Exact arbitrary-subset partial trace of a general complex density matrix `rho` over `dims`.
/// `keep` must be strictly increasing subsystem indices in `0..dims.len()`.
fn partial_trace_density(dims: &[usize], rho: &[C64], keep: &[usize]) -> (usize, Vec<C64>) {
    let n = dims.len();
    let total_dim: usize = dims.iter().product();
    assert_eq!(rho.len(), total_dim * total_dim);
    let strides = mixed_radix_strides(dims);

    let mut is_kept = vec![false; n];
    for &s in keep {
        is_kept[s] = true;
    }
    let trace_sites: Vec<usize> = (0..n).filter(|&s| !is_kept[s]).collect();
    let keep_dims: Vec<usize> = keep.iter().map(|&s| dims[s]).collect();
    let trace_dims: Vec<usize> = trace_sites.iter().map(|&s| dims[s]).collect();

    let d_keep: usize = keep_dims.iter().product::<usize>().max(1);
    let d_trace: usize = trace_dims.iter().product::<usize>().max(1);

    // Precompute global index offset contributed by each kept basis index and each traced index.
    let mut keep_offsets = vec![0usize; d_keep];
    for k_idx in 0..d_keep {
        let mut rem = k_idx;
        let mut off = 0usize;
        for pos in (0..keep.len()).rev() {
            let dim = keep_dims[pos];
            let digit = rem % dim;
            rem /= dim;
            off += digit * strides[keep[pos]];
        }
        keep_offsets[k_idx] = off;
    }

    let mut trace_offsets = vec![0usize; d_trace];
    for t_idx in 0..d_trace {
        let mut rem = t_idx;
        let mut off = 0usize;
        for pos in (0..trace_sites.len()).rev() {
            let dim = trace_dims[pos];
            let digit = rem % dim;
            rem /= dim;
            off += digit * strides[trace_sites[pos]];
        }
        trace_offsets[t_idx] = off;
    }

    let mut out = vec![C64::ZERO; d_keep * d_keep];
    for a in 0..d_keep {
        let ka = keep_offsets[a];
        for b in a..d_keep {
            let kb = keep_offsets[b];
            let mut sum = C64::ZERO;
            for &toff in &trace_offsets {
                let ga = ka + toff;
                let gb = kb + toff;
                sum = sum.add(rho[ga * total_dim + gb]);
            }
            out[a * d_keep + b] = sum;
            if a != b {
                out[b * d_keep + a] = sum.conj();
            } else {
                out[a * d_keep + a] = C64::new(sum.re, 0.0);
            }
        }
    }
    (d_keep, out)
}

/// Exact arbitrary-subset reduced density matrix directly from a pure state vector `|psi>`.
fn partial_trace_pure(dims: &[usize], psi: &[C64], keep: &[usize]) -> (usize, Vec<C64>) {
    let n = dims.len();
    let total_dim: usize = dims.iter().product();
    assert_eq!(psi.len(), total_dim);
    let strides = mixed_radix_strides(dims);

    let mut is_kept = vec![false; n];
    for &s in keep {
        is_kept[s] = true;
    }
    let trace_sites: Vec<usize> = (0..n).filter(|&s| !is_kept[s]).collect();
    let keep_dims: Vec<usize> = keep.iter().map(|&s| dims[s]).collect();
    let trace_dims: Vec<usize> = trace_sites.iter().map(|&s| dims[s]).collect();

    let d_keep: usize = keep_dims.iter().product::<usize>().max(1);
    let d_trace: usize = trace_dims.iter().product::<usize>().max(1);

    let mut keep_offsets = vec![0usize; d_keep];
    for k_idx in 0..d_keep {
        let mut rem = k_idx;
        let mut off = 0usize;
        for pos in (0..keep.len()).rev() {
            let dim = keep_dims[pos];
            let digit = rem % dim;
            rem /= dim;
            off += digit * strides[keep[pos]];
        }
        keep_offsets[k_idx] = off;
    }

    let mut trace_offsets = vec![0usize; d_trace];
    for t_idx in 0..d_trace {
        let mut rem = t_idx;
        let mut off = 0usize;
        for pos in (0..trace_sites.len()).rev() {
            let dim = trace_dims[pos];
            let digit = rem % dim;
            rem /= dim;
            off += digit * strides[trace_sites[pos]];
        }
        trace_offsets[t_idx] = off;
    }

    let mut out = vec![C64::ZERO; d_keep * d_keep];
    for a in 0..d_keep {
        let ka = keep_offsets[a];
        for b in a..d_keep {
            let kb = keep_offsets[b];
            let mut sum = C64::ZERO;
            for &toff in &trace_offsets {
                sum = sum.add(psi[ka + toff].mul(psi[kb + toff].conj()));
            }
            out[a * d_keep + b] = sum;
            if a != b {
                out[b * d_keep + a] = sum.conj();
            } else {
                out[a * d_keep + a] = C64::new(sum.re, 0.0);
            }
        }
    }
    (d_keep, out)
}

/// Exact entropy table S(mask) in bits for all 2^n subsets of a pure state |psi>,
/// exploiting Schmidt symmetry S(A) = S(V\A) to diagonalize the smaller reduced matrix.
fn pure_state_entropy_table_bits(dims: &[usize], psi: &[C64]) -> Vec<f64> {
    let n = dims.len();
    let full_mask = (1usize << n) - 1;
    let norm_sq: f64 = psi.iter().map(|z| z.norm_sq()).sum();
    assert!((norm_sq - 1.0).abs() < 1e-12, "pure state not normalized");

    let mut ent = vec![0.0; 1usize << n];
    for mask in 1..full_mask {
        let comp = full_mask ^ mask;
        if mask > comp {
            continue;
        }
        let keep_a: Vec<usize> = (0..n).filter(|&s| (mask & (1 << s)) != 0).collect();
        let keep_c: Vec<usize> = (0..n).filter(|&s| (comp & (1 << s)) != 0).collect();
        let dim_a: usize = keep_a.iter().map(|&s| dims[s]).product();
        let dim_c: usize = keep_c.iter().map(|&s| dims[s]).product();
        let chosen = if dim_a <= dim_c { &keep_a } else { &keep_c };
        let (d_sub, rdm) = partial_trace_pure(dims, psi, chosen);
        let s_bits = von_neumann_entropy_bits(d_sub, &rdm);
        ent[mask] = s_bits;
        ent[comp] = s_bits;
    }
    ent
}

/// Exact entropy table S(mask) in bits for all 2^n subsets of a general mixed density matrix `rho`.
fn mixed_state_entropy_table_bits(dims: &[usize], rho: &[C64]) -> Vec<f64> {
    let n = dims.len();
    let full_mask = (1usize << n) - 1;
    let total_dim: usize = dims.iter().product();
    let mut ent = vec![0.0; 1usize << n];
    ent[full_mask] = von_neumann_entropy_bits(total_dim, rho);
    for mask in 1..full_mask {
        let keep: Vec<usize> = (0..n).filter(|&s| (mask & (1 << s)) != 0).collect();
        let (d_sub, rdm) = partial_trace_density(dims, rho, &keep);
        ent[mask] = von_neumann_entropy_bits(d_sub, &rdm);
    }
    ent
}

/// Rotated Petz recovery map at modular parameter t on tripartite space H_I x H_B x H_E:
///   R^{[t]}_{B->BE}(X) = (I_I x rho_{BE}^{(1+it)/2})
///     [ ((I_I x rho_B^{-(1+it)/2}) X (I_I x rho_B^{-(1-it)/2})) x I_E ]
///     (I_I x rho_{BE}^{(1-it)/2})
/// At t = 0 this reduces identically to the bare Petz recovery map.
fn petz_recover_tripartite_at_t(
    d_i: usize,
    d_b: usize,
    d_e: usize,
    rho_ib: &[C64],
    evals_be: &[f64],
    vecs_be: &[C64],
    evals_b: &[f64],
    vecs_b: &[C64],
    t: f64,
) -> Vec<C64> {
    let d_ib = d_i * d_b;
    let d_be = d_b * d_e;
    let d_all = d_i * d_b * d_e;

    let pow_inv_b = cmat_hermitian_complex_func_from_eigs(d_b, evals_b, vecs_b, |lam| {
        if lam > 1e-12 {
            let mag = 1.0 / lam.sqrt();
            let theta = 0.5 * t * lam.ln();
            C64::new(mag * theta.cos(), -mag * theta.sin())
        } else {
            C64::ZERO
        }
    });
    let pow_be = cmat_hermitian_complex_func_from_eigs(d_be, evals_be, vecs_be, |lam| {
        if lam > 1e-15 {
            let mag = lam.sqrt();
            let theta = 0.5 * t * lam.ln();
            C64::new(mag * theta.cos(), mag * theta.sin())
        } else {
            C64::ZERO
        }
    });

    // Step 1: M_t = (I_I x rho_B^{-(1+it)/2}) rho_{IB} (I_I x rho_B^{-(1-it)/2})
    let mut op_ib = vec![C64::ZERO; d_ib * d_ib];
    for i in 0..d_i {
        for b1 in 0..d_b {
            for b2 in 0..d_b {
                let row = i * d_b + b1;
                let col = i * d_b + b2;
                op_ib[row * d_ib + col] = pow_inv_b[b1 * d_b + b2];
            }
        }
    }
    let op_ib_dag = cmat_dagger(d_ib, &op_ib);
    let tmp_ib = cmat_mul(d_ib, &op_ib, rho_ib);
    let m_ib = cmat_mul(d_ib, &tmp_ib, &op_ib_dag);

    // Step 2: T_t = M_t x I_E on H_I x H_B x H_E
    let mut t_all = vec![C64::ZERO; d_all * d_all];
    for i1 in 0..d_i {
        for b1 in 0..d_b {
            let ib1 = i1 * d_b + b1;
            for i2 in 0..d_i {
                for b2 in 0..d_b {
                    let ib2 = i2 * d_b + b2;
                    let val = m_ib[ib1 * d_ib + ib2];
                    if val.norm_sq() == 0.0 {
                        continue;
                    }
                    for e in 0..d_e {
                        let r = ib1 * d_e + e;
                        let c = ib2 * d_e + e;
                        t_all[r * d_all + c] = val;
                    }
                }
            }
        }
    }

    // Step 3: sigma_t = (I_I x rho_{BE}^{(1+it)/2}) T_t (I_I x rho_{BE}^{(1-it)/2})
    let mut op_be = vec![C64::ZERO; d_all * d_all];
    for i in 0..d_i {
        for be1 in 0..d_be {
            for be2 in 0..d_be {
                let r = i * d_be + be1;
                let c = i * d_be + be2;
                op_be[r * d_all + c] = pow_be[be1 * d_be + be2];
            }
        }
    }
    let op_be_dag = cmat_dagger(d_all, &op_be);
    let tmp_all = cmat_mul(d_all, &op_be, &t_all);
    cmat_sym_herm(d_all, &cmat_mul(d_all, &tmp_all, &op_be_dag))
}

/// Exact bare t = 0 Petz recovery map R_{B->BE}(rho_{IB}) on tripartite space H_I x H_B x H_E.
fn petz_recover_tripartite(
    d_i: usize,
    d_b: usize,
    d_e: usize,
    rho_ib: &[C64],
    rho_be: &[C64],
    rho_b: &[C64],
) -> Vec<C64> {
    let (evals_be, vecs_be) = jacobi_hermitian_eigen(d_b * d_e, rho_be);
    let (evals_b, vecs_b) = jacobi_hermitian_eigen(d_b, rho_b);
    petz_recover_tripartite_at_t(d_i, d_b, d_e, rho_ib, &evals_be, &vecs_be, &evals_b, &vecs_b, 0.0)
}

/// Universal rotated Petz recovery map (Junge-Renner-Sutter-Wilde-Winter 2018):
///   R_rot(X) = integral_{-inf}^{inf} dt beta_0(t) R^{[t]}(X),
///   beta_0(t) = (pi / 2) / (cosh(pi t) + 1),
/// integrated deterministically on [-12, 12] with N = 160 midpoint nodes (h = 3/20).
/// Returns (sigma_rot, trace_err) after verifying CPTP trace preservation to < 1e-11.
fn petz_recover_tripartite_rotated(
    d_i: usize,
    d_b: usize,
    d_e: usize,
    rho_ib: &[C64],
    rho_be: &[C64],
    rho_b: &[C64],
) -> (Vec<C64>, f64) {
    let d_all = d_i * d_b * d_e;
    let (evals_be, vecs_be) = jacobi_hermitian_eigen(d_b * d_e, rho_be);
    let (evals_b, vecs_b) = jacobi_hermitian_eigen(d_b, rho_b);

    let half_span = 12.0f64;
    let n_nodes = 160usize;
    let h = (2.0 * half_span) / (n_nodes as f64);

    let mut acc = vec![C64::ZERO; d_all * d_all];
    let mut weight_sum = 0.0f64;
    for k in 0..n_nodes {
        let t = -half_span + ((k as f64) + 0.5) * h;
        let beta0 = (0.5 * PI) / ((PI * t).cosh() + 1.0);
        let w = h * beta0;
        weight_sum += w;
        let sig_t = petz_recover_tripartite_at_t(
            d_i, d_b, d_e, rho_ib, &evals_be, &vecs_be, &evals_b, &vecs_b, t,
        );
        for idx in 0..(d_all * d_all) {
            acc[idx] = acc[idx].add(sig_t[idx].scale(w));
        }
    }
    assert!(
        (weight_sum - 1.0).abs() < 1e-12,
        "rotated Petz quadrature weight sum error: {}",
        (weight_sum - 1.0).abs()
    );
    let sigma_rot = cmat_sym_herm(d_all, &acc);
    let tr = cmat_trace(d_all, &sigma_rot);
    let trace_err = (tr.re - 1.0).abs().max(tr.im.abs());
    assert!(
        trace_err < 1e-11,
        "rotated Petz trace preservation failed: Tr=({}, {}), err={trace_err}",
        tr.re,
        tr.im
    );
    (sigma_rot, trace_err)
}

/// Apply 2-qubit Pauli rotation exp(-i theta (P_a x P_b)) where P_a, P_b in {'X', 'Z'} to pure state.
fn apply_two_qubit_pauli_rot(
    n_qubits: usize,
    psi: &[C64],
    qa: usize,
    pa: char,
    qb: usize,
    pb: char,
    theta: f64,
) -> Vec<C64> {
    let dim = 1usize << n_qubits;
    assert_eq!(psi.len(), dim);
    let c = C64::new(theta.cos(), 0.0);
    let neg_i_s = C64::new(0.0, -theta.sin());
    let bit_a = 1usize << (n_qubits - 1 - qa);
    let bit_b = 1usize << (n_qubits - 1 - qb);

    let mut out = vec![C64::ZERO; dim];
    for idx in 0..dim {
        let amp = psi[idx];
        if amp.norm_sq() == 0.0 {
            continue;
        }
        out[idx] = out[idx].add(amp.mul(c));

        let mut target = idx;
        let mut sign = 1.0f64;
        if pa == 'X' {
            target ^= bit_a;
        } else if pa == 'Z' && (idx & bit_a) != 0 {
            sign = -sign;
        }
        if pb == 'X' {
            target ^= bit_b;
        } else if pb == 'Z' && (idx & bit_b) != 0 {
            sign = -sign;
        }
        out[target] = out[target].add(amp.mul(neg_i_s).scale(sign));
    }
    out
}

/// Apply 2-qubit XY swap-rotation exp(-i eps (X_a X_b + Y_a Y_b)/2) to density matrix rho on `dims`
/// where sites `qa` and `qb` are qubits (dim 2).
fn apply_two_qubit_xy_rot_density(
    dims: &[usize],
    rho: &[C64],
    qa: usize,
    qb: usize,
    eps: f64,
) -> Vec<C64> {
    let total_dim: usize = dims.iter().product();
    assert_eq!(rho.len(), total_dim * total_dim);
    assert_eq!(dims[qa], 2);
    assert_eq!(dims[qb], 2);
    let strides = mixed_radix_strides(dims);
    let sa = strides[qa];
    let sb = strides[qb];

    let c = C64::new(eps.cos(), 0.0);
    let neg_i_s = C64::new(0.0, -eps.sin());

    // Build sparse unitary U (each column has at most 2 nonzeros) and compute U rho U^dagger.
    let mut u = vec![C64::ZERO; total_dim * total_dim];
    for g in 0..total_dim {
        let ba = (g / sa) % 2;
        let bb = (g / sb) % 2;
        if ba == bb {
            u[g * total_dim + g] = C64::ONE;
        } else {
            let flipped = if ba == 0 && bb == 1 {
                g + sa - sb
            } else {
                g - sa + sb
            };
            u[g * total_dim + g] = c;
            u[flipped * total_dim + g] = neg_i_s;
        }
    }
    let ud = cmat_dagger(total_dim, &u);
    let tmp = cmat_mul(total_dim, &u, rho);
    cmat_mul(total_dim, &tmp, &ud)
}

// =================================================================================================
// BENCHMARK 1: LAMINARITY & EXACT MIXED-STATE SSA IDENTITY
// =================================================================================================

struct LaminarityCase {
    name: String,
    n_sites: usize,
    local_dim: usize,
    total_subsets_checked: usize,
    autonomous_subsets: Vec<Vec<usize>>,
    proper_overlaps: usize,
    is_laminar: bool,
    max_ssa_identity_residual: f64,
    min_ssa_rhs: f64,
    negative_control_b_int_only_overlaps: usize,
}

struct Benchmark1Result {
    cases: Vec<LaminarityCase>,
    total_proper_overlaps: usize,
    global_max_ssa_residual: f64,
}

fn mask_to_vec(n: usize, mask: usize) -> Vec<usize> {
    (0..n).filter(|&i| (mask & (1 << i)) != 0).collect()
}

fn b_int_from_ent(ent: &[f64], mask: usize) -> f64 {
    let mut min_mi = f64::INFINITY;
    let mut sub = (mask - 1) & mask;
    while sub > 0 {
        let comp = mask ^ sub;
        if sub < comp {
            let mi = ent[sub] + ent[comp] - ent[mask];
            if mi < min_mi {
                min_mi = mi;
            }
        }
        sub = (sub - 1) & mask;
    }
    min_mi
}

fn e_ext_from_ent(ent: &[f64], full_mask: usize, mask: usize) -> f64 {
    let comp = full_mask ^ mask;
    ent[mask] + ent[comp] - ent[full_mask]
}

fn count_proper_overlaps(masks: &[usize]) -> usize {
    let mut overlaps = 0usize;
    for i in 0..masks.len() {
        let a = masks[i];
        for &b in &masks[(i + 1)..] {
            let inter = a & b;
            let a_only = a & !b;
            let b_only = b & !a;
            if inter != 0 && a_only != 0 && b_only != 0 {
                overlaps += 1;
            }
        }
    }
    overlaps
}

fn analyze_laminarity_case(
    name: &str,
    n_sites: usize,
    local_dim: usize,
    ent: &[f64],
) -> LaminarityCase {
    let full_mask = (1usize << n_sites) - 1;
    let total_subsets_checked = full_mask; // all 2^n - 1 nonempty subsets (including A = V)
    let mut auto_masks: Vec<usize> = Vec::new();
    let mut b_int_only_masks: Vec<usize> = Vec::new();

    for mask in 1..=full_mask {
        if mask.count_ones() < 2 {
            continue;
        }
        let b_int = b_int_from_ent(ent, mask);
        let e_ext = e_ext_from_ent(ent, full_mask, mask);
        if b_int - e_ext > 1e-9 {
            auto_masks.push(mask);
        }
        if b_int > 0.1 {
            b_int_only_masks.push(mask);
        }
    }

    let proper_overlaps = count_proper_overlaps(&auto_masks);
    let neg_ctrl_overlaps = count_proper_overlaps(&b_int_only_masks);

    // Exhaustive verification of the exact mixed-state SSA laminarity identity across ALL
    // unordered properly overlapping pairs (A, B) of proper subsets:
    //   [I(A:A^c) - I(X:Y)] + [I(B:B^c) - I(Y:Z)] == 2 I(X:Z|Y) + I(A:W|Z) + I(B:W|X) >= 0
    // where X = A\B, Y = A cap B, Z = B\A, W = V\(A cup B).
    let mut max_ssa_res = 0.0f64;
    let mut min_ssa_rhs = f64::INFINITY;
    for a in 1..full_mask {
        if a.count_ones() < 2 {
            continue;
        }
        for b in (a + 1)..full_mask {
            if b.count_ones() < 2 {
                continue;
            }
            let y = a & b;
            let x = a & !b;
            let z = b & !a;
            if y == 0 || x == 0 || z == 0 {
                continue;
            }
            let w = full_mask ^ (a | b);
            let i_a_ext = e_ext_from_ent(ent, full_mask, a);
            let i_b_ext = e_ext_from_ent(ent, full_mask, b);
            let i_xy = ent[x] + ent[y] - ent[a];
            let i_yz = ent[y] + ent[z] - ent[b];
            let lhs = (i_a_ext - i_xy) + (i_b_ext - i_yz);

            let ab = a | b;
            let qcmi_xz_y = ent[a] + ent[b] - ent[y] - ent[ab];
            let qcmi_aw_z = ent[ab] + ent[z | w] - ent[z] - ent[full_mask];
            let qcmi_bw_x = ent[ab] + ent[x | w] - ent[x] - ent[full_mask];
            let rhs = 2.0 * qcmi_xz_y + qcmi_aw_z + qcmi_bw_x;

            let res = (lhs - rhs).abs();
            if res > max_ssa_res {
                max_ssa_res = res;
            }
            if rhs < min_ssa_rhs {
                min_ssa_rhs = rhs;
            }
        }
    }
    if !min_ssa_rhs.is_finite() {
        min_ssa_rhs = 0.0;
    }

    let mut autonomous_subsets: Vec<Vec<usize>> = auto_masks
        .iter()
        .map(|&m| mask_to_vec(n_sites, m))
        .collect();
    autonomous_subsets.sort();

    LaminarityCase {
        name: name.to_string(),
        n_sites,
        local_dim,
        total_subsets_checked,
        autonomous_subsets,
        proper_overlaps,
        is_laminar: proper_overlaps == 0,
        max_ssa_identity_residual: max_ssa_res,
        min_ssa_rhs,
        negative_control_b_int_only_overlaps: neg_ctrl_overlaps,
    }
}

fn build_ghz_state(n_qubits: usize) -> Vec<C64> {
    let dim = 1usize << n_qubits;
    let mut psi = vec![C64::ZERO; dim];
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    psi[0] = C64::new(inv_s2, 0.0);
    psi[dim - 1] = C64::new(inv_s2, 0.0);
    psi
}

fn build_w3_state() -> Vec<C64> {
    let mut psi = vec![C64::ZERO; 8];
    let amp = 1.0 / 3.0_f64.sqrt();
    psi[0b001] = C64::new(amp, 0.0);
    psi[0b010] = C64::new(amp, 0.0);
    psi[0b100] = C64::new(amp, 0.0);
    psi
}

fn tensor_state(a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = Vec::with_capacity(a.len() * b.len());
    for &za in a {
        for &zb in b {
            out.push(za.mul(zb));
        }
    }
    out
}

fn outer_product(psi: &[C64]) -> Vec<C64> {
    let d = psi.len();
    let mut rho = vec![C64::ZERO; d * d];
    for i in 0..d {
        for j in 0..d {
            rho[i * d + j] = psi[i].mul(psi[j].conj());
        }
    }
    rho
}

fn run_benchmark_1_laminarity() -> Benchmark1Result {
    let mut cases = Vec::new();

    // Case 1: two_autonomous_clusters_6q: two 3-qubit GHZ clusters weakly coupled (theta = 0.08).
    {
        let ghz3 = build_ghz_state(3);
        let psi0 = tensor_state(&ghz3, &ghz3);
        let psi = apply_two_qubit_pauli_rot(6, &psi0, 2, 'X', 3, 'X', 0.08);
        let dims = [2usize; 6];
        let ent = pure_state_entropy_table_bits(&dims, &psi);
        cases.push(analyze_laminarity_case(
            "two_autonomous_clusters_6q",
            6,
            2,
            &ent,
        ));
    }

    // Case 2: nested_hierarchy_6q: Bell pairs {0,1}, {2,3}, {4,5}; {0,1} & {2,3} coupled by
    // theta_12 = 0.25 to form autonomous macro {0,1,2,3}, weakly coupled to {4,5} by theta_34 = 0.05.
    {
        let bell = build_ghz_state(2);
        let psi0 = tensor_state(&tensor_state(&bell, &bell), &bell);
        let psi1 = apply_two_qubit_pauli_rot(6, &psi0, 1, 'X', 2, 'X', 0.25);
        let psi2 = apply_two_qubit_pauli_rot(6, &psi1, 3, 'Z', 4, 'X', 0.05);
        let dims = [2usize; 6];
        let ent = pure_state_entropy_table_bits(&dims, &psi2);
        cases.push(analyze_laminarity_case("nested_hierarchy_6q", 6, 2, &ent));
    }

    // Case 3: ghz_4_qutrit_irreducible: (|0000> + |1111> + |2222>) / sqrt(3), d = 81.
    {
        let dims = [3usize; 4];
        let mut psi = vec![C64::ZERO; 81];
        let amp = C64::new(1.0 / 3.0_f64.sqrt(), 0.0);
        // Basis indices for |0000>, |1111>, |2222> in base-3: 0, 1+3+9+27=40, 2*40=80.
        psi[0] = amp;
        psi[40] = amp;
        psi[80] = amp;
        let ent = pure_state_entropy_table_bits(&dims, &psi);
        cases.push(analyze_laminarity_case(
            "ghz_4_qutrit_irreducible",
            4,
            3,
            &ent,
        ));
    }

    // Case 4: mixed_thermal_entangled_5q: full-rank deterministic convex mixture of entangled
    // 5-qubit states (d = 32), genuinely exercising mixed-state SSA with S(V) > 0.
    {
        let bell = build_ghz_state(2);
        let ghz3 = build_ghz_state(3);
        let w3 = build_w3_state();
        let psi_a = apply_two_qubit_pauli_rot(5, &tensor_state(&bell, &ghz3), 1, 'X', 2, 'X', 0.12);
        let psi_b = apply_two_qubit_pauli_rot(5, &tensor_state(&bell, &w3), 1, 'Z', 2, 'X', 0.15);
        let rho_a = outer_product(&psi_a);
        let rho_b = outer_product(&psi_b);
        let d = 32usize;
        let mut rho = vec![C64::ZERO; d * d];
        for i in 0..d {
            for j in 0..d {
                let mut val = rho_a[i * d + j]
                    .scale(0.82)
                    .add(rho_b[i * d + j].scale(0.13));
                if i == j {
                    val = val.add(C64::new(0.05 / (d as f64), 0.0));
                }
                rho[i * d + j] = val;
            }
        }
        let dims = [2usize; 5];
        let ent = mixed_state_entropy_table_bits(&dims, &rho);
        cases.push(analyze_laminarity_case(
            "mixed_thermal_entangled_5q",
            5,
            2,
            &ent,
        ));
    }

    let total_proper_overlaps = cases.iter().map(|c| c.proper_overlaps).sum();
    let global_max_ssa_residual = cases
        .iter()
        .map(|c| c.max_ssa_identity_residual)
        .fold(0.0f64, f64::max);

    Benchmark1Result {
        cases,
        total_proper_overlaps,
        global_max_ssa_residual,
    }
}

// =================================================================================================
// BENCHMARK 2: PETZ RECOVERY & QUANTUM MARKOV BLANKET
// =================================================================================================

struct PetzSweepPoint {
    eps: f64,
    qcmi_bits: f64,
    e_ext_bits: f64,
    petz_fidelity: f64,
    rotated_petz_fidelity: f64,
    fawzi_renner_rhs: f64,
    fawzi_renner_margin: f64,
    bare_petz_margin: f64,
    rotated_trace_err: f64,
    data_processing_ok: bool,
}

struct NonMarkovControl {
    qcmi_bits: f64,
    petz_fidelity: f64,
    rotated_petz_fidelity: f64,
    fawzi_renner_rhs: f64,
    rotated_trace_err: f64,
    bound_holds: bool,
    recovery_fails_as_expected: bool,
}

struct NonCommutingControl {
    qcmi_bits: f64,
    petz_fidelity: f64,
    rotated_petz_fidelity: f64,
    fawzi_renner_rhs: f64,
    map_diff_frob: f64,
    rotated_trace_err: f64,
    bound_holds: bool,
}

struct Benchmark2Result {
    sweep: Vec<PetzSweepPoint>,
    non_markov_control: NonMarkovControl,
    non_commuting_control: NonCommutingControl,
}

fn tensor_density(da: usize, a: &[C64], db: usize, b: &[C64]) -> Vec<C64> {
    let d = da * db;
    let mut out = vec![C64::ZERO; d * d];
    for ia in 0..da {
        for ja in 0..da {
            let va = a[ia * da + ja];
            if va.norm_sq() == 0.0 {
                continue;
            }
            for ib in 0..db {
                for jb in 0..db {
                    let r = ia * db + ib;
                    let c = ja * db + jb;
                    out[r * d + c] = va.mul(b[ib * db + jb]);
                }
            }
        }
    }
    out
}

fn noisy_entangled_density(theta: f64, visibility: f64, psi_sector: bool) -> Vec<C64> {
    let ct = theta.cos();
    let st = theta.sin();
    let mut ket = vec![C64::ZERO; 4];
    if psi_sector {
        ket[1] = C64::new(ct, 0.0);
        ket[2] = C64::new(st, 0.0);
    } else {
        ket[0] = C64::new(ct, 0.0);
        ket[3] = C64::new(st, 0.0);
    }
    let pure = outer_product(&ket);
    let mut rho = vec![C64::ZERO; 16];
    for i in 0..4 {
        for j in 0..4 {
            let mut v = pure[i * 4 + j].scale(visibility);
            if i == j {
                v = v.add(C64::new((1.0 - visibility) * 0.25, 0.0));
            }
            rho[i * 4 + j] = v;
        }
    }
    rho
}

fn run_benchmark_2_petz_qmb() -> Benchmark2Result {
    // 4-qubit tripartite system: I = {0} (d=2), B = {1, 2} (d=4), E = {3} (d=2), total d = 16.
    // Exact quantum Markov chain at eps = 0: rho_{I B_L} x rho_{B_R E}, with non-uniform I/E
    // marginals so direct I-E coupling exp(-i eps (X_I X_E + Y_I Y_E)/2) grows both I(I:E|B)
    // and I(I:E) genuinely.
    let dims = [2usize, 2, 2, 2];
    let rho_ibl = noisy_entangled_density(0.45, 0.90, false);
    let rho_bre = noisy_entangled_density(0.50, 0.85, true);
    let rho_0 = tensor_density(4, &rho_ibl, 4, &rho_bre);

    let eps_values = [0.0, 0.02, 0.05, 0.10, 0.25, 0.50, 1.0];
    let mut sweep = Vec::with_capacity(eps_values.len());

    for &eps in &eps_values {
        let rho = if eps == 0.0 {
            rho_0.clone()
        } else {
            apply_two_qubit_xy_rot_density(&dims, &rho_0, 0, 3, eps)
        };

        let (d_ib, rho_ib) = partial_trace_density(&dims, &rho, &[0, 1, 2]);
        let (d_be, rho_be) = partial_trace_density(&dims, &rho, &[1, 2, 3]);
        let (d_b, rho_b) = partial_trace_density(&dims, &rho, &[1, 2]);
        let (d_i, rho_i) = partial_trace_density(&dims, &rho, &[0]);
        let (d_e, rho_e) = partial_trace_density(&dims, &rho, &[3]);
        let (d_ie, rho_ie) = partial_trace_density(&dims, &rho, &[0, 3]);

        let s_ibe_nats = von_neumann_entropy_nats(16, &rho);
        let s_ib_nats = von_neumann_entropy_nats(d_ib, &rho_ib);
        let s_be_nats = von_neumann_entropy_nats(d_be, &rho_be);
        let s_b_nats = von_neumann_entropy_nats(d_b, &rho_b);
        let s_i_nats = von_neumann_entropy_nats(d_i, &rho_i);
        let s_e_nats = von_neumann_entropy_nats(d_e, &rho_e);
        let s_ie_nats = von_neumann_entropy_nats(d_ie, &rho_ie);

        let qcmi_nats = (s_ib_nats + s_be_nats - s_b_nats - s_ibe_nats).max(0.0);
        let qcmi_bits = qcmi_nats / LN_2;
        // External exposure of I to its full complement B U E: E_ext(I) = I(I : B E).
        let e_ext_nats = (s_i_nats + s_be_nats - s_ibe_nats).max(0.0);
        let e_ext_bits = e_ext_nats / LN_2;
        let i_i_e_nats = (s_i_nats + s_e_nats - s_ie_nats).max(0.0);

        // Exact bare t = 0 Petz map and universal rotated Petz map (JRSWW 2018) on H_I(2) x H_B(4) x H_E(2).
        let sigma = petz_recover_tripartite(2, 4, 2, &rho_ib, &rho_be, &rho_b);
        let (sigma_rot, rotated_trace_err) =
            petz_recover_tripartite_rotated(2, 4, 2, &rho_ib, &rho_be, &rho_b);
        let petz_fidelity = uhlmann_fidelity(16, &rho, &sigma);
        let rotated_petz_fidelity = uhlmann_fidelity(16, &rho, &sigma_rot);
        let fawzi_renner_rhs = (-0.5 * qcmi_nats).exp();
        let fawzi_renner_margin = rotated_petz_fidelity - fawzi_renner_rhs;
        let bare_petz_margin = petz_fidelity - fawzi_renner_rhs;

        // Verify four exact data processing / SSA inequalities (for both bare and rotated maps):
        // (1) SSA: I(I:E|B) >= 0
        // (2) Chain-rule screening DPI: I(I:E|B) <= E_ext(I) = I(I:BE)
        // (3) Partial-trace DPI: I(I:E)_rho <= I(I:BE)_rho
        // (4) Recovery channel DPI: I(I:BE)_sigma <= I(I:B)_rho (and same for sigma_rot)
        let i_i_b_rho = s_i_nats + s_b_nats - s_ib_nats;
        let (_, sig_i) = partial_trace_density(&dims, &sigma, &[0]);
        let (_, sig_be) = partial_trace_density(&dims, &sigma, &[1, 2, 3]);
        let i_i_be_sig = von_neumann_entropy_nats(2, &sig_i)
            + von_neumann_entropy_nats(8, &sig_be)
            - von_neumann_entropy_nats(16, &sigma);
        let (_, srot_i) = partial_trace_density(&dims, &sigma_rot, &[0]);
        let (_, srot_be) = partial_trace_density(&dims, &sigma_rot, &[1, 2, 3]);
        let i_i_be_srot = von_neumann_entropy_nats(2, &srot_i)
            + von_neumann_entropy_nats(8, &srot_be)
            - von_neumann_entropy_nats(16, &sigma_rot);

        let data_processing_ok = (s_ib_nats + s_be_nats - s_b_nats - s_ibe_nats >= -1e-12)
            && (qcmi_nats <= e_ext_nats + 1e-12)
            && (i_i_e_nats <= e_ext_nats + 1e-12)
            && (i_i_be_sig <= i_i_b_rho + 1e-12)
            && (i_i_be_srot <= i_i_b_rho + 1e-12);

        sweep.push(PetzSweepPoint {
            eps,
            qcmi_bits,
            e_ext_bits,
            petz_fidelity,
            rotated_petz_fidelity,
            fawzi_renner_rhs,
            fawzi_renner_margin,
            bare_petz_margin,
            rotated_trace_err,
            data_processing_ok,
        });
    }

    // Negative control: 3-qubit state (I, B, E) with direct Bell pair between I and E, B = |0><0|.
    let dims3 = [2usize, 2, 2];
    let mut ket_ctrl = vec![C64::ZERO; 8];
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    ket_ctrl[0b000] = C64::new(inv_s2, 0.0);
    ket_ctrl[0b101] = C64::new(inv_s2, 0.0);
    let rho_ctrl = outer_product(&ket_ctrl);

    let (_, c_ib) = partial_trace_density(&dims3, &rho_ctrl, &[0, 1]);
    let (_, c_be) = partial_trace_density(&dims3, &rho_ctrl, &[1, 2]);
    let (_, c_b) = partial_trace_density(&dims3, &rho_ctrl, &[1]);

    let c_qcmi_nats = von_neumann_entropy_nats(4, &c_ib) + von_neumann_entropy_nats(4, &c_be)
        - von_neumann_entropy_nats(2, &c_b)
        - von_neumann_entropy_nats(8, &rho_ctrl);
    let c_qcmi_bits = c_qcmi_nats / LN_2;
    let sig_ctrl = petz_recover_tripartite(2, 2, 2, &c_ib, &c_be, &c_b);
    let (sig_ctrl_rot, c_rot_tr_err) =
        petz_recover_tripartite_rotated(2, 2, 2, &c_ib, &c_be, &c_b);
    let c_fid = uhlmann_fidelity(8, &rho_ctrl, &sig_ctrl);
    let c_rot_fid = uhlmann_fidelity(8, &rho_ctrl, &sig_ctrl_rot);
    let c_rhs = (-0.5 * c_qcmi_nats).exp();

    let non_markov_control = NonMarkovControl {
        qcmi_bits: c_qcmi_bits,
        petz_fidelity: c_fid,
        rotated_petz_fidelity: c_rot_fid,
        fawzi_renner_rhs: c_rhs,
        rotated_trace_err: c_rot_tr_err,
        bound_holds: c_fid + 1e-12 >= c_rhs && c_rot_fid + 1e-12 >= c_rhs,
        recovery_fails_as_expected: c_fid < 0.75 && c_rot_fid < 0.75,
    };

    // Non-commuting 3-qubit control where the universal rotated Petz map genuinely differs from
    // the bare t = 0 Petz map: rho_nc = 0.68 |psi_1><psi_1| + 0.28 |psi_2><psi_2| + 0.04 (I_8 / 8)
    // on (I, B, E) with idx3(i, b, e) = (i << 2) | (b << 1) | e.
    let idx3 = |i: usize, b: usize, e: usize| -> usize { (i << 2) | (b << 1) | e };
    let normalize_ket = |ket: &mut [C64]| {
        let norm = ket.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        for z in ket.iter_mut() {
            *z = z.scale(1.0 / norm);
        }
    };
    let mut nc_p1 = vec![C64::ZERO; 8];
    nc_p1[idx3(0, 0, 0)] = C64::new(0.7, 0.0);
    nc_p1[idx3(0, 1, 1)] = C64::new(0.35, 0.25);
    nc_p1[idx3(1, 0, 1)] = C64::new(0.2, -0.4);
    nc_p1[idx3(1, 1, 0)] = C64::new(0.1, 0.3);
    normalize_ket(&mut nc_p1);

    let mut nc_p2 = vec![C64::ZERO; 8];
    nc_p2[idx3(0, 0, 1)] = C64::new(0.5, 0.2);
    nc_p2[idx3(0, 1, 0)] = C64::new(0.4, -0.3);
    nc_p2[idx3(1, 0, 0)] = C64::new(0.25, 0.45);
    nc_p2[idx3(1, 1, 1)] = C64::new(0.3, -0.15);
    normalize_ket(&mut nc_p2);

    let nc_r1 = outer_product(&nc_p1);
    let nc_r2 = outer_product(&nc_p2);
    let mut rho_nc = vec![C64::ZERO; 64];
    for r in 0..8 {
        for c in 0..8 {
            let mut val = nc_r1[r * 8 + c].scale(0.68).add(nc_r2[r * 8 + c].scale(0.28));
            if r == c {
                val = val.add(C64::new(0.04 / 8.0, 0.0));
            }
            rho_nc[r * 8 + c] = val;
        }
    }

    let (_, nc_ib) = partial_trace_density(&dims3, &rho_nc, &[0, 1]);
    let (_, nc_be) = partial_trace_density(&dims3, &rho_nc, &[1, 2]);
    let (_, nc_b) = partial_trace_density(&dims3, &rho_nc, &[1]);

    let nc_qcmi_nats = (von_neumann_entropy_nats(4, &nc_ib) + von_neumann_entropy_nats(4, &nc_be)
        - von_neumann_entropy_nats(2, &nc_b)
        - von_neumann_entropy_nats(8, &rho_nc))
    .max(0.0);
    let nc_qcmi_bits = nc_qcmi_nats / LN_2;
    let nc_sig_bare = petz_recover_tripartite(2, 2, 2, &nc_ib, &nc_be, &nc_b);
    let (nc_sig_rot, nc_rot_tr_err) =
        petz_recover_tripartite_rotated(2, 2, 2, &nc_ib, &nc_be, &nc_b);
    let nc_bare_fid = uhlmann_fidelity(8, &rho_nc, &nc_sig_bare);
    let nc_rot_fid = uhlmann_fidelity(8, &rho_nc, &nc_sig_rot);
    let nc_rhs = (-0.5 * nc_qcmi_nats).exp();
    let nc_diff_frob = cmat_frob_norm_sq(&cmat_sub(8, &nc_sig_rot, &nc_sig_bare)).sqrt();

    let non_commuting_control = NonCommutingControl {
        qcmi_bits: nc_qcmi_bits,
        petz_fidelity: nc_bare_fid,
        rotated_petz_fidelity: nc_rot_fid,
        fawzi_renner_rhs: nc_rhs,
        map_diff_frob: nc_diff_frob,
        rotated_trace_err: nc_rot_tr_err,
        bound_holds: nc_rot_fid + 1e-11 >= nc_rhs,
    };

    Benchmark2Result {
        sweep,
        non_markov_control,
        non_commuting_control,
    }
}

// =================================================================================================
// BENCHMARK 3: BRANCH-RELATIVE QUANTUM DARWINISM
// =================================================================================================

struct BranchDarwinismPoint {
    p: f64,
    shannon_h_bits: f64,
    entropy_additivity_err: f64,
    unconditioned_margin: f64,
    weighted_branch_margin: f64,
    washout_occurred: bool,
}

struct Benchmark3Result {
    branch_0_margin: f64,
    branch_1_margin: f64,
    sweep: Vec<BranchDarwinismPoint>,
}

fn margin_for_subsystem_from_ent(ent: &[f64], full_mask: usize, sub_mask: usize) -> f64 {
    b_int_from_ent(ent, sub_mask) - e_ext_from_ent(ent, full_mask, sub_mask)
}

fn run_benchmark_3_branch_darwinism() -> Benchmark3Result {
    // 5 qubits: A = {0, 1, 2, 3} with X = {0, 1}, Y = {2, 3}, and environment E = {4}.
    // Branch 0: (cos(alpha)|00>_X |Phi+>_Y + sin(alpha)|11>_X |Psi+>_Y) x |0>_E
    // Branch 1: (cos(alpha)|01>_X |Phi+>_Y + sin(alpha)|10>_X |Psi+>_Y) x |1>_E
    // Branch label k is copied into E and the parity subspace of X, while Y is branch-identical.
    let dims = [2usize; 5];
    let full_mask = 0b11111usize;
    let a_mask = 0b01111usize; // sites 0, 1, 2, 3
    let x_mask = 0b00011usize; // sites 0, 1

    let alpha = 0.28f64;
    let ca = alpha.cos();
    let sa = alpha.sin();
    let inv_s2 = 1.0 / 2.0_f64.sqrt();

    let idx5 = |q0: usize, q1: usize, q2: usize, q3: usize, q4: usize| -> usize {
        (q0 << 4) | (q1 << 3) | (q2 << 2) | (q3 << 1) | q4
    };

    let mut ket0 = vec![C64::ZERO; 32];
    ket0[idx5(0, 0, 0, 0, 0)] = C64::new(ca * inv_s2, 0.0);
    ket0[idx5(0, 0, 1, 1, 0)] = C64::new(ca * inv_s2, 0.0);
    ket0[idx5(1, 1, 0, 1, 0)] = C64::new(sa * inv_s2, 0.0);
    ket0[idx5(1, 1, 1, 0, 0)] = C64::new(sa * inv_s2, 0.0);

    let mut ket1 = vec![C64::ZERO; 32];
    ket1[idx5(0, 1, 0, 0, 1)] = C64::new(ca * inv_s2, 0.0);
    ket1[idx5(0, 1, 1, 1, 1)] = C64::new(ca * inv_s2, 0.0);
    ket1[idx5(1, 0, 0, 1, 1)] = C64::new(sa * inv_s2, 0.0);
    ket1[idx5(1, 0, 1, 0, 1)] = C64::new(sa * inv_s2, 0.0);

    let rho0 = outer_product(&ket0);
    let rho1 = outer_product(&ket1);

    let ent0 = pure_state_entropy_table_bits(&dims, &ket0);
    let ent1 = pure_state_entropy_table_bits(&dims, &ket1);
    let branch_0_margin = margin_for_subsystem_from_ent(&ent0, full_mask, a_mask);
    let branch_1_margin = margin_for_subsystem_from_ent(&ent1, full_mask, a_mask);

    let p_values = [0.05, 0.10, 0.20, 0.30, 0.40, 0.50];
    let mut sweep = Vec::with_capacity(p_values.len());

    for &p in &p_values {
        let mut rho_p = vec![C64::ZERO; 32 * 32];
        for i in 0..(32 * 32) {
            rho_p[i] = rho0[i].scale(p).add(rho1[i].scale(1.0 - p));
        }
        let ent_p = mixed_state_entropy_table_bits(&dims, &rho_p);
        let h_bits = binary_entropy_bits(p);

        // Verify orthogonal-block entropy additivity on A, AE, and X simultaneously.
        let err_a =
            (ent_p[a_mask] - (h_bits + p * ent0[a_mask] + (1.0 - p) * ent1[a_mask])).abs();
        let err_ae = (ent_p[full_mask]
            - (h_bits + p * ent0[full_mask] + (1.0 - p) * ent1[full_mask]))
            .abs();
        let err_x =
            (ent_p[x_mask] - (h_bits + p * ent0[x_mask] + (1.0 - p) * ent1[x_mask])).abs();
        let entropy_additivity_err = err_a.max(err_ae).max(err_x);

        let unconditioned_margin = margin_for_subsystem_from_ent(&ent_p, full_mask, a_mask);
        let weighted_branch_margin = p * branch_0_margin + (1.0 - p) * branch_1_margin;
        let washout_occurred = unconditioned_margin < 0.0 && weighted_branch_margin > 0.0;

        sweep.push(BranchDarwinismPoint {
            p,
            shannon_h_bits: h_bits,
            entropy_additivity_err,
            unconditioned_margin,
            weighted_branch_margin,
            washout_occurred,
        });
    }

    Benchmark3Result {
        branch_0_margin,
        branch_1_margin,
        sweep,
    }
}

// =================================================================================================
// BENCHMARK 4: GRADED ANESTHESIA & SPLIT-BRAIN FISSION
// =================================================================================================

struct AnesthesiaPoint {
    p_noise: f64,
    b_int: f64,
    e_ext: f64,
    u_unity: f64,
}

struct SplitBrainPoint {
    /// Unitary callosal gate rotation angle in radians (`[0, pi/4]`), corresponding to callosal
    /// mutual information `c = I(H_L : H_R) = 2 h_2(sin^2 g_c) in [0, 2.0]` bits.
    g_c: f64,
    m_macro: f64,
    m_micro_left: f64,
    m_micro_right: f64,
    u_macro: f64,
    u_micro_left: f64,
    regime: String,
}

struct Benchmark4Result {
    anesthesia_sweep: Vec<AnesthesiaPoint>,
    anesthesia_monotone_nonincreasing: bool,
    split_brain_sweep: Vec<SplitBrainPoint>,
    regimes_observed: Vec<String>,
    /// Left-hemisphere autonomous margin jump (in bits) from intact callosum (`g_c = pi/4`,
    /// `c = 2.0` bits) to full callosotomy (`g_c = 0`, `c = 0`). Equals `+(3/2) c = +3.0` bits:
    /// `+2.0` bits from removing `c` from `E_ext(H_L)` plus `+1.0` bit restored to `B_int(H_L)`
    /// by releasing pure-state entanglement monogamy.
    fission_micro_gain: f64,
    /// Left-hemisphere capacity-normalized graded unity jump (in [0, 1]) upon callosotomy.
    fission_unity_gain: f64,
}

fn real_density_entropy_bits(n: usize, rho_real: &[f64]) -> f64 {
    let (eigs, _) = jacobi_symmetric_eigen(n, rho_real);
    von_neumann_entropy_nats_from_eigs(&eigs) / LN_2
}

fn partial_trace_real_density(dims: &[usize], rho: &[f64], keep: &[usize]) -> (usize, Vec<f64>) {
    let n = dims.len();
    let total_dim: usize = dims.iter().product();
    let strides = mixed_radix_strides(dims);
    let mut is_kept = vec![false; n];
    for &s in keep {
        is_kept[s] = true;
    }
    let trace_sites: Vec<usize> = (0..n).filter(|&s| !is_kept[s]).collect();
    let keep_dims: Vec<usize> = keep.iter().map(|&s| dims[s]).collect();
    let trace_dims: Vec<usize> = trace_sites.iter().map(|&s| dims[s]).collect();
    let d_keep: usize = keep_dims.iter().product::<usize>().max(1);
    let d_trace: usize = trace_dims.iter().product::<usize>().max(1);

    let mut keep_offsets = vec![0usize; d_keep];
    for k_idx in 0..d_keep {
        let mut rem = k_idx;
        let mut off = 0usize;
        for pos in (0..keep.len()).rev() {
            let dim = keep_dims[pos];
            let digit = rem % dim;
            rem /= dim;
            off += digit * strides[keep[pos]];
        }
        keep_offsets[k_idx] = off;
    }

    let mut trace_offsets = vec![0usize; d_trace];
    for t_idx in 0..d_trace {
        let mut rem = t_idx;
        let mut off = 0usize;
        for pos in (0..trace_sites.len()).rev() {
            let dim = trace_dims[pos];
            let digit = rem % dim;
            rem /= dim;
            off += digit * strides[trace_sites[pos]];
        }
        trace_offsets[t_idx] = off;
    }

    let mut out = vec![0.0; d_keep * d_keep];
    for a in 0..d_keep {
        let ka = keep_offsets[a];
        for b in a..d_keep {
            let kb = keep_offsets[b];
            let mut sum = 0.0;
            for &toff in &trace_offsets {
                sum += rho[(ka + toff) * total_dim + (kb + toff)];
            }
            out[a * d_keep + b] = sum;
            out[b * d_keep + a] = sum;
        }
    }
    (d_keep, out)
}

fn run_benchmark_4_graded_split_brain() -> Benchmark4Result {
    let dims = [2usize; 6];
    let full_mask = 0b111111usize;
    let a_mask = 0b001111usize; // A = H_L U H_R = {0, 1, 2, 3}
    let hl_mask = 0b000011usize; // H_L = {0, 1}
    let hr_mask = 0b001100usize; // H_R = {2, 3}

    // Part A: Anesthesia depolarizing sweep (21 points, p_noise = 0.00, 0.05, ..., 1.00).
    // Real base state |psi_0> = cos(theta)|GHZ_4>_{0123}|Phi+>_{45} + sin(theta)(X_3|GHZ_4>)(X_4|Phi+>).
    let theta_env = 0.08f64;
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let mut ket0_real = vec![0.0f64; 64];
    // |GHZ_4> = (|0000> + |1111>)/sqrt(2), |Phi+> = (|00> + |11>)/sqrt(2)
    // X_3|GHZ_4> = (|0001> + |1110>)/sqrt(2), X_4|Phi+> = (|10> + |01>)/sqrt(2)
    let c0 = theta_env.cos() * inv_s2 * inv_s2;
    let s0 = theta_env.sin() * inv_s2 * inv_s2;
    for &a_bits in &[0b0000usize, 0b1111usize] {
        for &e_bits in &[0b00usize, 0b11usize] {
            ket0_real[(a_bits << 2) | e_bits] += c0;
        }
    }
    for &a_bits in &[0b0001usize, 0b1110usize] {
        for &e_bits in &[0b10usize, 0b01usize] {
            ket0_real[(a_bits << 2) | e_bits] += s0;
        }
    }
    let mut rho0_real = vec![0.0f64; 64 * 64];
    for i in 0..64 {
        for j in 0..64 {
            rho0_real[i * 64 + j] = ket0_real[i] * ket0_real[j];
        }
    }

    let mut anesthesia_sweep = Vec::with_capacity(21);
    for step in 0..=20 {
        let p_noise = (step as f64) * 0.05;
        let mut rho_p = vec![0.0f64; 64 * 64];
        for i in 0..64 {
            for j in 0..64 {
                let mut val = rho0_real[i * 64 + j] * (1.0 - p_noise);
                if i == j {
                    val += p_noise / 64.0;
                }
                rho_p[i * 64 + j] = val;
            }
        }
        let s_v = real_density_entropy_bits(64, &rho_p);
        let (da, r_a) = partial_trace_real_density(&dims, &rho_p, &[0, 1, 2, 3]);
        let s_a = real_density_entropy_bits(da, &r_a);
        let (de, r_e) = partial_trace_real_density(&dims, &rho_p, &[4, 5]);
        let s_e = real_density_entropy_bits(de, &r_e);
        let e_ext = (s_a + s_e - s_v).max(0.0);

        // Compute B_int(A) across all 7 nontrivial bipartitions of A = {0, 1, 2, 3}.
        let mut s_sub = vec![0.0f64; 16];
        s_sub[15] = s_a;
        for sub_mask in 1..15usize {
            let keep: Vec<usize> = (0..4).filter(|&q| (sub_mask & (1 << q)) != 0).collect();
            let (ds, rs) = partial_trace_real_density(&dims, &rho_p, &keep);
            s_sub[sub_mask] = real_density_entropy_bits(ds, &rs);
        }
        let b_int = b_int_from_ent(&s_sub, 15).max(0.0);
        let u_unity = ((b_int - e_ext) / 2.0).clamp(0.0, 1.0);

        anesthesia_sweep.push(AnesthesiaPoint {
            p_noise,
            b_int,
            e_ext,
            u_unity,
        });
    }

    let anesthesia_monotone_nonincreasing = anesthesia_sweep
        .windows(2)
        .all(|w| w[1].u_unity <= w[0].u_unity + 1e-12);

    // Part B: Split-brain callosal coupling sweep (25 points from unitary gate angle g_c = pi/4
    // radians down to 0.0). Here c = I(H_L : H_R) = 2 h_2(sin^2 g_c) in [0, 2.0] bits, and
    // pure-state entanglement monogamy lowers B_int(H_L) = b_H(0) - c / 2, so M_micro = b_H(0)
    // - e_H - (3/2) c and callosotomy lifts M_micro by +(3/2) c = +3.0 bits (+2.0 Delta E_ext
    // + 1.0 Delta B_int).
    // |psi(g_c)> = exp(-i g_c X_1 X_2) exp(-i gamma Z_0 X_4) exp(-i gamma Z_3 X_5) |Phi+>_{01}|Phi+>_{23}|00>_{45}
    // with gamma = 0.13, cleanly visiting "unified" -> "nested" -> "split".
    let bell = build_ghz_state(2);
    let mut env00 = vec![C64::ZERO; 4];
    env00[0] = C64::ONE;
    let base_ket = tensor_state(&tensor_state(&bell, &bell), &env00);
    let gamma = 0.13f64;
    let env_coupled_1 = apply_two_qubit_pauli_rot(6, &base_ket, 0, 'Z', 4, 'X', gamma);
    let env_coupled = apply_two_qubit_pauli_rot(6, &env_coupled_1, 3, 'Z', 5, 'X', gamma);

    let mut split_brain_sweep = Vec::with_capacity(25);
    let mut regimes_observed: Vec<String> = Vec::new();

    for k in 0..25 {
        let g_c = (PI / 4.0) * (1.0 - (k as f64) / 24.0);
        let psi = apply_two_qubit_pauli_rot(6, &env_coupled, 1, 'X', 2, 'X', g_c);
        let ent = pure_state_entropy_table_bits(&dims, &psi);

        let m_macro = margin_for_subsystem_from_ent(&ent, full_mask, a_mask);
        let m_micro_left = margin_for_subsystem_from_ent(&ent, full_mask, hl_mask);
        let m_micro_right = margin_for_subsystem_from_ent(&ent, full_mask, hr_mask);
        let u_macro = (m_macro / 2.0).clamp(0.0, 1.0);
        let u_micro_left = (m_micro_left / 2.0).clamp(0.0, 1.0);

        let regime = if m_macro > 1e-9 && m_micro_left <= 1e-9 {
            "unified"
        } else if m_macro > 1e-9 && m_micro_left > 1e-9 {
            "nested"
        } else if m_micro_left > 1e-9 && m_micro_right > 1e-9 {
            "split"
        } else {
            "decohered"
        }
        .to_string();

        if !regimes_observed.contains(&regime) {
            regimes_observed.push(regime.clone());
        }

        split_brain_sweep.push(SplitBrainPoint {
            g_c,
            m_macro,
            m_micro_left,
            m_micro_right,
            u_macro,
            u_micro_left,
            regime,
        });
    }

    let fission_micro_gain =
        split_brain_sweep.last().unwrap().m_micro_left - split_brain_sweep[0].m_micro_left;
    let fission_unity_gain =
        split_brain_sweep.last().unwrap().u_micro_left - split_brain_sweep[0].u_micro_left;

    Benchmark4Result {
        anesthesia_sweep,
        anesthesia_monotone_nonincreasing,
        split_brain_sweep,
        regimes_observed,
        fission_micro_gain,
        fission_unity_gain,
    }
}

// =================================================================================================
// BENCHMARK 5: HYPERBOLIC {3,4,3,4} CUSP VS 3D HOROSPHERE & [[24,1,8]]_3 GF(3) ERASURE QEC
// =================================================================================================

struct CuspShellRow {
    depth: usize,
    shell_size: u64,
    ball_size: u64,
    boundary_fraction: f64,
    uniform_ratio_bound: f64,
}

struct HorosphereCubeRow {
    side: u64,
    volume: u64,
    surface: u64,
    bisection_cut: u64,
    surface_to_cut_ratio: f64,
    surface_to_volume: f64,
}

struct Code24ErasureChecks {
    checked_wt7_samples: usize,
    wt7_zero_leakage_count: usize,
    wt8_nonzero_leakage_witness_found: bool,
}

struct Benchmark5Result {
    cusp_shells: Vec<CuspShellRow>,
    horosphere_cubes: Vec<HorosphereCubeRow>,
    code_24_1_8_erasure_checks: Code24ErasureChecks,
}

/// Exact Cartier-Foata transfer recurrence for {3,4,3,4} cusp shells (matching Vibe.CuspGrowth).
fn cusp_shell_exact(depth: usize) -> u64 {
    let mut cur = [1u64, 0, 0, 0];
    let mut prev1 = [0u64; 4];
    let mut prev2 = [0u64; 4];
    for _ in 0..depth {
        let nxt = [
            0u64,
            cur[0] + 15 * cur[1] + 44 * cur[2] + 36 * cur[3],
            prev1[0] + 19 * prev1[1] + 63 * prev1[2] + 54 * prev1[3],
            prev2[0] + 21 * prev2[1] + 75 * prev2[2] + 68 * prev2[3],
        ];
        prev2 = prev1;
        prev1 = cur;
        cur = nxt;
    }
    cur[0] + 18 * cur[1] + 60 * cur[2] + 52 * cur[3]
}

// Exact 24-cell antipodal line table and [[24, 1, 8]]_3 GF(3) parity-check matrix hcBulk23
// (matching Vibe.HolographicCode).
const HC_LINE_OF: [usize; 24] = [
    0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
];
const HC_SIGN_OF: [u8; 24] = [
    1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
];
const HC_LINE_REP: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];
const HC_OPP_REP: [usize; 12] = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22];

/// 48-component GF(3) symplectic Pauli vector: cols 0..24 are X, cols 24..48 are Z.
type Vec48F3 = [u8; 48];

fn symp48_gf3(u: &Vec48F3, v: &Vec48F3) -> u8 {
    let mut acc: u32 = 0;
    for r in 0..24 {
        let ux = u[r] as u32;
        let uz = u[24 + r] as u32;
        let vx = v[r] as u32;
        let vz = v[24 + r] as u32;
        acc += ux * vz + 2 * (uz * vx);
    }
    (acc % 3) as u8
}

fn build_hc_bulk23() -> Vec<Vec48F3> {
    let mut rows: Vec<Vec48F3> = Vec::with_capacity(23);

    // Row 0: X^{otimes 24}
    let mut all_x = [0u8; 48];
    for r in 0..24 {
        all_x[r] = 1;
    }
    rows.push(all_x);

    // Row 1: Z^{otimes 24}
    let mut all_z = [0u8; 48];
    for r in 0..24 {
        all_z[24 + r] = 1;
    }
    rows.push(all_z);

    // Rows 2..10: hcLiftEven(hcW9Line i)
    let w9_entries: [&[(usize, usize, u8)]; 9] = [
        &[(0, 0, 1), (0, 1, 2), (1, 10, 2), (1, 11, 1)],
        &[(0, 2, 1), (0, 3, 2), (1, 8, 2), (1, 9, 1)],
        &[(0, 4, 1), (0, 5, 2), (1, 6, 2), (1, 7, 1)],
        &[(0, 6, 1), (0, 7, 2), (1, 5, 2), (1, 6, 2), (1, 7, 2)],
        &[(0, 8, 1), (0, 9, 2), (1, 3, 2), (1, 8, 2), (1, 9, 2)],
        &[(0, 10, 1), (0, 11, 2), (1, 1, 2), (1, 10, 2), (1, 11, 2)],
        &[(1, 0, 1), (1, 1, 1), (1, 10, 2), (1, 11, 2)],
        &[(1, 2, 1), (1, 3, 1), (1, 8, 2), (1, 9, 2)],
        &[(1, 4, 1), (1, 5, 1), (1, 6, 2), (1, 7, 2)],
    ];
    for entries in &w9_entries {
        let mut line_vec = [[0u8; 12]; 2];
        for &(p, l, val) in *entries {
            line_vec[p][l] = val;
        }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let l = HC_LINE_OF[r];
            row[r] = line_vec[0][l] % 3;
            row[24 + r] = line_vec[1][l] % 3;
        }
        rows.push(row);
    }

    // Rows 11..22: hcLiftOdd(hcLVMLine i)
    let lvm_entries: [&[(usize, usize, u8)]; 12] = [
        &[(0, 0, 1), (0, 5, 2), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 1, 1), (0, 5, 2), (0, 9, 1)],
        &[(0, 2, 1), (0, 5, 2), (0, 10, 2)],
        &[(0, 3, 1), (0, 5, 2), (0, 11, 1)],
        &[(0, 4, 1), (0, 5, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 6, 1), (0, 9, 2), (0, 10, 2)],
        &[(0, 7, 1), (0, 9, 2), (0, 11, 1)],
        &[(0, 8, 1), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(1, 0, 1), (1, 3, 1), (1, 5, 1), (1, 7, 1), (1, 9, 1), (1, 10, 2)],
        &[(1, 1, 1), (1, 3, 1), (1, 5, 1), (1, 6, 2), (1, 8, 2), (1, 10, 2)],
        &[(1, 2, 1), (1, 3, 2), (1, 6, 1), (1, 7, 2), (1, 10, 1), (1, 11, 1)],
        &[(1, 4, 1), (1, 5, 2), (1, 8, 1), (1, 9, 2), (1, 10, 1), (1, 11, 2)],
    ];
    for entries in &lvm_entries {
        let mut line_vec = [[0u8; 12]; 2];
        for &(p, l, val) in *entries {
            line_vec[p][l] = val;
        }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let l = HC_LINE_OF[r];
            let s = HC_SIGN_OF[r];
            row[r] = (s * line_vec[0][l]) % 3;
            row[24 + r] = (s * line_vec[1][l]) % 3;
        }
        rows.push(row);
    }
    rows
}

fn build_hc_logicals_wt8() -> (Vec48F3, Vec48F3) {
    let mut xl = [0u8; 48];
    for &r in &[0usize, 1, 21, 23] {
        xl[r] = 2;
    }
    for &r in &[4usize, 5, 17, 19] {
        xl[r] = 1;
    }

    let mut zl = [0u8; 48];
    for &r in &[0usize, 1, 2, 3] {
        zl[24 + r] = 2;
    }
    for &r in &[4usize, 5, 6, 7] {
        zl[24 + r] = 1;
    }
    (xl, zl)
}

/// Exact GF(3) Gaussian elimination rank of a rectangular matrix `rows` with `n_cols` columns.
fn gf3_rank(rows: &[Vec<u8>], n_cols: usize) -> usize {
    let mut m: Vec<Vec<u8>> = rows
        .iter()
        .map(|r| r.iter().map(|&x| x % 3).collect())
        .collect();
    let n_rows = m.len();
    let mut pivot_row = 0usize;
    for col in 0..n_cols {
        if pivot_row >= n_rows {
            break;
        }
        let mut found = None;
        for (r, row) in m.iter().enumerate().skip(pivot_row) {
            if row[col] != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(r_idx) = found else {
            continue;
        };
        m.swap(pivot_row, r_idx);
        let inv = m[pivot_row][col]; // In GF(3), 1^-1 = 1 and 2^-1 = 2.
        for c in col..n_cols {
            m[pivot_row][c] = (m[pivot_row][c] * inv) % 3;
        }
        for r in 0..n_rows {
            if r == pivot_row {
                continue;
            }
            let factor = m[r][col];
            if factor == 0 {
                continue;
            }
            for c in col..n_cols {
                let sub = (factor * m[pivot_row][c]) % 3;
                m[r][c] = (m[r][c] + 3 - sub) % 3;
            }
        }
        pivot_row += 1;
    }
    pivot_row
}

/// Exact Cleaning Lemma test on erasure subset `erased`: returns true iff both X_L and Z_L can be
/// cleaned off `erased` by stabilizer rows of `h`, certifying exact zero logical leakage I(L:E) = 0.
fn erasure_has_zero_leakage(
    h: &[Vec48F3],
    xl: &Vec48F3,
    zl: &Vec48F3,
    erased: &[usize],
) -> bool {
    let n_cols = 2 * erased.len();
    let restrict = |v: &Vec48F3| -> Vec<u8> {
        let mut out = Vec::with_capacity(n_cols);
        for &r in erased {
            out.push(v[r]);
            out.push(v[24 + r]);
        }
        out
    };
    let mut mat: Vec<Vec<u8>> = h.iter().map(restrict).collect();
    let rank_h = gf3_rank(&mat, n_cols);
    mat.push(restrict(xl));
    mat.push(restrict(zl));
    let rank_aug = gf3_rank(&mat, n_cols);
    rank_aug == rank_h
}

fn binomial_u64(n: usize, k: usize) -> u64 {
    if k > n {
        return 0;
    }
    let k = k.min(n - k);
    let mut num = 1u64;
    for i in 0..k {
        num = num * ((n - i) as u64) / ((i + 1) as u64);
    }
    num
}

/// Deterministic combinatorial unranking of the `rank`-th k-subset of `0..n` in lex order.
fn unrank_combination(n: usize, k: usize, mut rank: u64) -> Vec<usize> {
    let mut out = Vec::with_capacity(k);
    let mut start = 0usize;
    for rem in (1..=k).rev() {
        for cand in start..=(n - rem) {
            let cnt = binomial_u64(n - 1 - cand, rem - 1);
            if rank < cnt {
                out.push(cand);
                start = cand + 1;
                break;
            } else {
                rank -= cnt;
            }
        }
    }
    out
}

fn run_benchmark_5_hyperbolic_vs_horosphere_qec(mode: RunMode) -> Benchmark5Result {
    // Part A: {3,4,3,4} cusp shells for depth D = 0..=6.
    let mut cusp_shells = Vec::with_capacity(7);
    let mut ball_size = 0u64;
    for depth in 0..=6 {
        let shell_size = cusp_shell_exact(depth);
        ball_size += shell_size;
        let boundary_fraction = (shell_size as f64) / (ball_size as f64);
        let uniform_ratio_bound = 24.0 / (shell_size as f64);
        cusp_shells.push(CuspShellRow {
            depth,
            shell_size,
            ball_size,
            boundary_fraction,
            uniform_ratio_bound,
        });
    }

    // Part B: 3D horosphere {4,3,4} cubes of side L in [2, 4, 8, 16, 32].
    let horosphere_cubes: Vec<HorosphereCubeRow> = [2u64, 4, 8, 16, 32]
        .iter()
        .map(|&side| {
            let volume = side * side * side;
            let surface = 6 * side * side;
            let bisection_cut = side * side;
            HorosphereCubeRow {
                side,
                volume,
                surface,
                bisection_cut,
                surface_to_cut_ratio: (surface as f64) / (bisection_cut as f64),
                surface_to_volume: (surface as f64) / (volume as f64),
            }
        })
        .collect();

    // Part C: Exact [[24, 1, 8]]_3 GF(3) erasure recovery checks.
    let h = build_hc_bulk23();
    let (xl, zl) = build_hc_logicals_wt8();
    // Runtime certification of stabilizer isotropy and canonical logical pairing.
    for i in 0..h.len() {
        for j in i..h.len() {
            assert_eq!(symp48_gf3(&h[i], &h[j]), 0, "hcBulk23 isotropy failed");
        }
        assert_eq!(symp48_gf3(&h[i], &xl), 0, "X_L must commute with hcBulk23");
        assert_eq!(symp48_gf3(&h[i], &zl), 0, "Z_L must commute with hcBulk23");
    }
    assert_eq!(symp48_gf3(&xl, &zl), 1, "canonical logical pairing failed");
    let total_wt7 = binomial_u64(24, 7); // 346,104
    let sample_count = match mode {
        RunMode::Smoke => 200usize,
        RunMode::Full => 2000usize,
    };
    let stride = total_wt7 / (sample_count as u64);
    let mut wt7_zero_leakage_count = 0usize;
    for idx in 0..sample_count {
        let rank = (idx as u64) * stride;
        let subset = unrank_combination(24, 7, rank);
        if erasure_has_zero_leakage(&h, &xl, &zl, &subset) {
            wt7_zero_leakage_count += 1;
        }
    }

    // Explicit weight-8 witness (exact support of Z_L^(8)): must show nonzero leakage.
    let wt8_witness = [0usize, 1, 2, 3, 4, 5, 6, 7];
    let wt8_nonzero_leakage_witness_found = !erasure_has_zero_leakage(&h, &xl, &zl, &wt8_witness);

    Benchmark5Result {
        cusp_shells,
        horosphere_cubes,
        code_24_1_8_erasure_checks: Code24ErasureChecks {
            checked_wt7_samples: sample_count,
            wt7_zero_leakage_count,
            wt8_nonzero_leakage_witness_found,
        },
    }
}

// =================================================================================================
// BENCHMARK 6: BARE-U PERSISTENCE, COMMUTANT BOUNDS & PASSIVE DISPERSION
// =================================================================================================

struct TBeatDriftPoint {
    t: usize,
    actual_frob_norm: f64,
    linear_bound: f64,
    bound_holds: bool,
}

struct DispersionPoint {
    t: usize,
    cohesion: f64,
}

struct Benchmark6Result {
    commutant_identity_max_err: f64,
    t_beat_drift_sweep: Vec<TBeatDriftPoint>,
    m_meet_dfs_escape_rate: f64,
    m_pair_code_escape_rate: f64,
    m_pair_syndrome_broken_of_23: usize,
    bare_u_passive_dispersion_cohesion: Vec<DispersionPoint>,
    passive_dispersion_decays: bool,
}

/// Exact bare-U role meeting unitary M_meet on d roles (d^2 x d^2) from Vibe.QuantumGates.
fn build_bare_m_meet(d: usize) -> Vec<C64> {
    let omega = C64::from_polar(1.0, 2.0 * PI / 3.0);
    let zeta6 = C64::ONE.add(omega);
    let keep = zeta6.scale(0.5);
    let swap = omega.sub(C64::ONE).scale(0.5);
    let n = d * d;
    let mut m = vec![C64::ZERO; n * n];
    for r1 in 0..d {
        for r2 in 0..d {
            let col = r1 * d + r2;
            if r1 == r2 {
                m[col * n + col] = omega;
            } else {
                let sw = r2 * d + r1;
                m[col * n + col] = keep;
                m[sw * n + col] = swap;
            }
        }
    }
    m
}

/// Exact bare-U 12-line pair mixer M_pair(zeta_18) = I_12 + ((zeta_18 - 1) / 12) J_12.
fn build_bare_m_pair_12() -> Vec<C64> {
    let zeta18 = C64::from_polar(1.0, PI / 9.0);
    let hop = zeta18.sub(C64::ONE).scale(1.0 / 12.0);
    let mut m = vec![hop; 12 * 12];
    for i in 0..12 {
        m[i * 12 + i] = m[i * 12 + i].add(C64::ONE);
    }
    m
}

/// Exact bare-U 12x12 composite dock unitary (I_6 x D) * M_pair * diag(zeta_6^k).
fn build_bare_u_dock_12() -> Vec<C64> {
    let omega = C64::from_polar(1.0, 2.0 * PI / 3.0);
    let coin_diag = C64::new(2.0, 0.0).add(omega).scale(0.5);
    let coin_off = omega.scale(-0.5);

    let mut d_block = vec![C64::ZERO; 12 * 12];
    for b in 0..6 {
        let i0 = 2 * b;
        let i1 = 2 * b + 1;
        d_block[i0 * 12 + i0] = coin_diag;
        d_block[i0 * 12 + i1] = coin_off;
        d_block[i1 * 12 + i0] = coin_off;
        d_block[i1 * 12 + i1] = coin_diag;
    }

    let mut phi_diag = vec![C64::ZERO; 12 * 12];
    for k in 0..12 {
        phi_diag[k * 12 + k] = C64::from_polar(1.0, (k as f64) * PI / 3.0);
    }

    let mp = build_bare_m_pair_12();
    let tmp = cmat_mul(12, &d_block, &mp);
    cmat_mul(12, &tmp, &phi_diag)
}

/// Exact symmetric role-spin DFS projector P_sym = (I + SWAP) / 2 on d roles (d^2 x d^2).
fn build_symmetric_dfs_projector(d: usize) -> Vec<C64> {
    let n = d * d;
    let mut p = vec![C64::ZERO; n * n];
    for r1 in 0..d {
        for r2 in 0..d {
            let idx = r1 * d + r2;
            let sw = r2 * d + r1;
            p[idx * n + idx] = p[idx * n + idx].add(C64::new(0.5, 0.0));
            p[sw * n + idx] = p[sw * n + idx].add(C64::new(0.5, 0.0));
        }
    }
    p
}

/// Exact commutator [U, P] = U P - P U.
fn commutator(n: usize, u: &[C64], p: &[C64]) -> Vec<C64> {
    let up = cmat_mul(n, u, p);
    let pu = cmat_mul(n, p, u);
    cmat_sub(n, &up, &pu)
}

/// Verify |Tr([U, P]^dagger [U, P]) - 2 Tr(P U (I - P) U^dagger)| and return (err, escape_trace).
fn check_commutant_identity(n: usize, u: &[C64], p: &[C64]) -> (f64, f64) {
    let comm = commutator(n, u, p);
    let lhs = cmat_frob_norm_sq(&comm);

    let eye = cmat_eye(n);
    let q = cmat_sub(n, &eye, p);
    let ud = cmat_dagger(n, u);
    let uq = cmat_mul(n, u, &q);
    let uqud = cmat_mul(n, &uq, &ud);
    let puqud = cmat_mul(n, p, &uqud);
    let escape = cmat_trace(n, &puqud).re;
    let rhs = 2.0 * escape;
    ((lhs - rhs).abs(), escape.max(0.0))
}

/// Exact global operator-commutation criterion for antipodal-pair M_pair on [[24, 1, 8]]_3
/// stabilizers (matching Vibe.NonlinearReggeEvaporation): pure Z (v_X == 0 on all 24 sites) and
/// constant antipodal-line Z-sum across all 12 lines. Exactly 5/23 stabilizers commute globally
/// with M_pair and 18/23 fail globally on excited pair sectors; on the s = 0 code subspace itself,
/// isolated M_pair acts as the exact identity (m_pair_code_escape_rate = 0.0) because every
/// identical-tone sole-pair dock carries nonzero Z^{otimes 24} charge syndrome. Under the full
/// 8-layer bare U, the line coin D and stream S additionally break the remaining odd-lift Z checks.
fn nre_bare_mpair_preserves(v: &Vec48F3) -> bool {
    let pure_z = (0..24).all(|r| v[r] % 3 == 0);
    if !pure_z {
        return false;
    }
    let s0 = (v[24 + HC_LINE_REP[0]] + v[24 + HC_OPP_REP[0]]) % 3;
    (0..12).all(|l| (v[24 + HC_LINE_REP[l]] + v[24 + HC_OPP_REP[l]]) % 3 == s0)
}

/// Exact unitary 2-body bare-U evolution (D, M_pair, M_meet, D, S) on the 12-line {3,4,3,4} star
/// starting from a sole identical pair on line 0 at the origin dock (t = 0..=8).
fn run_bare_u_passive_dispersion() -> Vec<DispersionPoint> {
    let omega = C64::from_polar(1.0, 2.0 * PI / 3.0);
    let zeta6 = C64::ONE.add(omega);
    let zeta18 = C64::from_polar(1.0, PI / 9.0);
    let pair_hop = zeta18.sub(C64::ONE).scale(1.0 / 12.0);
    // Exact half-coin D = C_{1/2} on lone slots: transmits (opp slot) with d_diag, reflects with d_off.
    let d_diag = C64::new(2.0, 0.0).add(omega).scale(0.5);
    let d_off = omega.scale(-0.5);

    // State key: (l0, x0, s0, l1, x1, s1) where l in 0..12, x in Z, s in {0, 1}.
    // At x = 0, (l, 0, 0) and (l, 0, 1) are the two antipodal slots of line l on the origin dock.
    // Stream S: s == 0 moves x -> x + 1, arriving at slot 1; s == 1 moves x -> x - 1, arriving at slot 0.
    type StateMap = HashMap<(u8, i16, u8, u8, i16, u8), C64>;

    let add_amp = |map: &mut StateMap, k: (u8, i16, u8, u8, i16, u8), v: C64| {
        if v.norm_sq() < 1e-32 {
            return;
        }
        let e = map.entry(k).or_insert(C64::ZERO);
        *e = e.add(v);
    };

    let apply_half_coin = |st: &StateMap| -> StateMap {
        let mut out: StateMap = HashMap::new();
        for (&(l0, x0, s0, l1, x1, s1), &amp) in st {
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            if l0 == l1 && x0 == x1 && s0 != s1 {
                // Full antipodal line: half-coin acts as phase zeta_6.
                add_amp(&mut out, (l0, x0, s0, l1, x1, s1), amp.mul(zeta6));
            } else {
                // Independent lone lines: D acts on each excitation's 2-slot line.
                let b0 = [
                    (1 - s0, amp.mul(d_diag)),
                    (s0, amp.mul(d_off)),
                ];
                for (ns0, a0) in b0 {
                    add_amp(&mut out, (l0, x0, ns0, l1, x1, 1 - s1), a0.mul(d_diag));
                    add_amp(&mut out, (l0, x0, ns0, l1, x1, s1), a0.mul(d_off));
                }
            }
        }
        out
    };

    let apply_mpair_and_meet = |st: &StateMap| -> StateMap {
        let mut out: StateMap = HashMap::new();
        for (&(l0, x0, s0, l1, x1, s1), &amp) in st {
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            if l0 == l1 && x0 == x1 && s0 != s1 {
                // Equal-role M_meet phase omega on any full same-line pair.
                let amp_m = amp.mul(omega);
                if x0 == 0 {
                    // Sole identical pair at origin dock: M_pair mixes across all 12 antipodal lines.
                    for nl in 0..12u8 {
                        let coeff = if nl == l0 {
                            C64::ONE.add(pair_hop)
                        } else {
                            pair_hop
                        };
                        add_amp(&mut out, (nl, 0, s0, nl, 0, s1), amp_m.mul(coeff));
                    }
                } else {
                    add_amp(&mut out, (l0, x0, s0, l1, x1, s1), amp_m);
                }
            } else {
                add_amp(&mut out, (l0, x0, s0, l1, x1, s1), amp);
            }
        }
        out
    };

    let apply_stream = |st: &StateMap| -> StateMap {
        let mut out: StateMap = HashMap::new();
        for (&(l0, x0, s0, l1, x1, s1), &amp) in st {
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            let (nx0, ns0) = if s0 == 0 { (x0 + 1, 1) } else { (x0 - 1, 0) };
            let (nx1, ns1) = if s1 == 0 { (x1 + 1, 1) } else { (x1 - 1, 0) };
            add_amp(&mut out, (l0, nx0, ns0, l1, nx1, ns1), amp);
        }
        out
    };

    let mut state: StateMap = HashMap::new();
    state.insert((0, 0, 0, 0, 0, 1), C64::ONE);

    let mut trace = Vec::with_capacity(9);
    for t in 0..=8 {
        let total_norm: f64 = state.values().map(|z| z.norm_sq()).sum();
        assert!(
            (total_norm - 1.0).abs() < 1e-11,
            "bare-U dispersion walk lost unitarity at t={t}: norm={total_norm}"
        );
        // Core-ball cohesion: probability mass with both excitations inside the radius-1 core ball.
        let core_mass: f64 = state
            .iter()
            .filter(|(&(_, x0, _, _, x1, _), _)| x0.abs() <= 1 && x1.abs() <= 1)
            .map(|(_, z)| z.norm_sq())
            .sum();
        trace.push(DispersionPoint {
            t,
            cohesion: (core_mass / total_norm).clamp(0.0, 1.0),
        });
        if t < 8 {
            let s1 = apply_half_coin(&state);
            let s2 = apply_mpair_and_meet(&s1);
            let s3 = apply_half_coin(&s2);
            state = apply_stream(&s3);
        }
    }
    trace
}

fn run_benchmark_6_bare_u_persistence() -> Benchmark6Result {
    let m_meet_2 = build_bare_m_meet(2);
    let m_meet_3 = build_bare_m_meet(3);
    let m_pair_12 = build_bare_m_pair_12();
    let u_dock_12 = build_bare_u_dock_12();

    let p_sym_2 = build_symmetric_dfs_projector(2);
    let p_sym_3 = build_symmetric_dfs_projector(3);

    // Non-commuting Frame-0 projector on lines {0, 1, 10, 11} (rank 4 of 12).
    let mut p_frame0 = vec![C64::ZERO; 12 * 12];
    for &l in &[0usize, 1, 10, 11] {
        p_frame0[l * 12 + l] = C64::ONE;
    }
    // Equal-role projector diag(1, 0, 0, 1) on 2 roles (rank 2 of 4).
    let mut p_eq_role = vec![C64::ZERO; 4 * 4];
    p_eq_role[0] = C64::ONE;
    p_eq_role[3 * 4 + 3] = C64::ONE;

    // 1. Check Frobenius commutator identity across multiple unitaries and projectors.
    let mut max_comm_err = 0.0f64;
    let (e1, esc_meet_2) = check_commutant_identity(4, &m_meet_2, &p_sym_2);
    let (e2, esc_meet_3) = check_commutant_identity(9, &m_meet_3, &p_sym_3);
    let (e3, _) = check_commutant_identity(4, &m_meet_2, &p_eq_role);
    let (e4, _) = check_commutant_identity(12, &m_pair_12, &p_frame0);
    let (e5, _) = check_commutant_identity(12, &u_dock_12, &p_frame0);
    for e in [e1, e2, e3, e4, e5] {
        if e > max_comm_err {
            max_comm_err = e;
        }
    }

    // 2. T-beat commutator drift sweep (t = 1..=20) on bare-U composite dock unitary U_12.
    let base_comm_norm = cmat_frob_norm_sq(&commutator(12, &u_dock_12, &p_frame0)).sqrt();
    let mut u_pow = cmat_eye(12);
    let mut t_beat_drift_sweep = Vec::with_capacity(20);
    for t in 1..=20 {
        u_pow = cmat_mul(12, &u_pow, &u_dock_12);
        let actual_frob_norm = cmat_frob_norm_sq(&commutator(12, &u_pow, &p_frame0)).sqrt();
        let linear_bound = (t as f64) * base_comm_norm;
        t_beat_drift_sweep.push(TBeatDriftPoint {
            t,
            actual_frob_norm,
            linear_bound,
            bound_holds: actual_frob_norm <= linear_bound + 1e-12,
        });
    }

    // 3. M_meet DFS escape rate (normalized by projector rank, max over d=2 and d=3).
    let m_meet_dfs_escape_rate = (esc_meet_2 / 3.0).max(esc_meet_3 / 6.0);

    // 4. M_pair code-space escape rate on H_pair (12 sole-pair states, syndrome 2 mod 3) (+)
    //    H_code (3 logical code states, syndrome 0 mod 3). Verify every pair configuration has
    //    nonzero Z^{otimes 24} charge syndrome directly from hcBulk23[1] before building U_mpair.
    let h = build_hc_bulk23();
    let all_z = &h[1];
    for l in 0..12 {
        let syn_plus = (all_z[24 + HC_LINE_REP[l]] + all_z[24 + HC_OPP_REP[l]]) % 3;
        let syn_minus = (2 * all_z[24 + HC_LINE_REP[l]] + 2 * all_z[24 + HC_OPP_REP[l]]) % 3;
        assert_ne!(syn_plus, 0);
        assert_ne!(syn_minus, 0);
    }
    let dim_ext = 15usize; // 12 pair-sector states + 3 logical code states
    let mut u_mpair_ext = vec![C64::ZERO; dim_ext * dim_ext];
    for i in 0..12 {
        for j in 0..12 {
            u_mpair_ext[i * dim_ext + j] = m_pair_12[i * 12 + j];
        }
    }
    for c in 12..15 {
        u_mpair_ext[c * dim_ext + c] = C64::ONE;
    }
    let mut p_code = vec![C64::ZERO; dim_ext * dim_ext];
    for c in 12..15 {
        p_code[c * dim_ext + c] = C64::ONE;
    }
    let (e6, esc_code) = check_commutant_identity(dim_ext, &u_mpair_ext, &p_code);
    if e6 > max_comm_err {
        max_comm_err = e6;
    }
    let m_pair_code_escape_rate = esc_code / 3.0;

    // 5. Count [[24, 1, 8]]_3 stabilizers that fail global operator commutation with M_pair
    //    (18/23 fail on excited pair sectors; on the s = 0 code subspace isolated M_pair is the
    //    exact identity above, while full 8-layer bare U additionally breaks the remaining Z
    //    stabilizers via coin D and stream S).
    let m_pair_syndrome_broken_of_23 = h
        .iter()
        .filter(|row| !nre_bare_mpair_preserves(row))
        .count();

    // 6. Passive dispersion of a 2-body bare-U pair packet on the 12-line {3,4,3,4} star.
    let bare_u_passive_dispersion_cohesion = run_bare_u_passive_dispersion();
    let c0 = bare_u_passive_dispersion_cohesion[0].cohesion;
    let c_last = bare_u_passive_dispersion_cohesion
        .last()
        .unwrap()
        .cohesion;
    let passive_dispersion_decays = c_last < 0.25 * c0;

    Benchmark6Result {
        commutant_identity_max_err: max_comm_err,
        t_beat_drift_sweep,
        m_meet_dfs_escape_rate,
        m_pair_code_escape_rate,
        m_pair_syndrome_broken_of_23,
        bare_u_passive_dispersion_cohesion,
        passive_dispersion_decays,
    }
}

// =================================================================================================
// JSON SERIALIZATION (>= 15 SIGNIFICANT DIGITS, NORMALIZED ZERO, STRICT SCHEMA MATCH)
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float in JSON serialization: {x}");
    if x == 0.0 {
        return "0.0".to_string();
    }
    if x.abs() >= 0.01 && x.abs() < 1e9 {
        format!("{:.16}", x)
    } else {
        format!("{:.15e}", x)
    }
}

fn escape_json_str(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn fmt_usize_list(xs: &[usize]) -> String {
    let inner: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", inner.join(", "))
}

fn serialize_json(
    mode: RunMode,
    b1: &Benchmark1Result,
    b2: &Benchmark2Result,
    b3: &Benchmark3Result,
    b4: &Benchmark4Result,
    b5: &Benchmark5Result,
    b6: &Benchmark6Result,
) -> String {
    let mut j = String::with_capacity(32_768);
    j.push_str("{\n");
    j.push_str("  \"schema_version\": \"eub-v1\",\n");
    j.push_str(&format!("  \"mode\": {},\n", escape_json_str(mode.as_str())));

    // Benchmark 1
    j.push_str("  \"benchmark_1_laminarity\": {\n");
    j.push_str("    \"cases\": [\n");
    for (idx, c) in b1.cases.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"name\": {},\n", escape_json_str(&c.name)));
        j.push_str(&format!("        \"n_sites\": {},\n", c.n_sites));
        j.push_str(&format!("        \"local_dim\": {},\n", c.local_dim));
        j.push_str(&format!(
            "        \"total_subsets_checked\": {},\n",
            c.total_subsets_checked
        ));
        let sub_strs: Vec<String> = c
            .autonomous_subsets
            .iter()
            .map(|s| fmt_usize_list(s))
            .collect();
        j.push_str(&format!(
            "        \"autonomous_subsets\": [{}],\n",
            sub_strs.join(", ")
        ));
        j.push_str(&format!(
            "        \"proper_overlaps\": {},\n",
            c.proper_overlaps
        ));
        j.push_str(&format!("        \"is_laminar\": {},\n", c.is_laminar));
        j.push_str(&format!(
            "        \"max_ssa_identity_residual\": {},\n",
            fmt_f64(c.max_ssa_identity_residual)
        ));
        j.push_str(&format!(
            "        \"min_ssa_rhs\": {},\n",
            fmt_f64(c.min_ssa_rhs)
        ));
        j.push_str(&format!(
            "        \"negative_control_b_int_only_overlaps\": {}\n",
            c.negative_control_b_int_only_overlaps
        ));
        if idx + 1 < b1.cases.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ],\n");
    j.push_str(&format!(
        "    \"total_proper_overlaps\": {},\n",
        b1.total_proper_overlaps
    ));
    j.push_str(&format!(
        "    \"global_max_ssa_residual\": {}\n",
        fmt_f64(b1.global_max_ssa_residual)
    ));
    j.push_str("  },\n");

    // Benchmark 2
    j.push_str("  \"benchmark_2_petz_qmb\": {\n");
    j.push_str("    \"sweep\": [\n");
    for (idx, pt) in b2.sweep.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"eps\": {},\n", fmt_f64(pt.eps)));
        j.push_str(&format!(
            "        \"qcmi_bits\": {},\n",
            fmt_f64(pt.qcmi_bits)
        ));
        j.push_str(&format!(
            "        \"e_ext_bits\": {},\n",
            fmt_f64(pt.e_ext_bits)
        ));
        j.push_str(&format!(
            "        \"petz_fidelity\": {},\n",
            fmt_f64(pt.petz_fidelity)
        ));
        j.push_str(&format!(
            "        \"rotated_petz_fidelity\": {},\n",
            fmt_f64(pt.rotated_petz_fidelity)
        ));
        j.push_str(&format!(
            "        \"fawzi_renner_rhs\": {},\n",
            fmt_f64(pt.fawzi_renner_rhs)
        ));
        j.push_str(&format!(
            "        \"fawzi_renner_margin\": {},\n",
            fmt_f64(pt.fawzi_renner_margin)
        ));
        j.push_str(&format!(
            "        \"bare_petz_margin\": {},\n",
            fmt_f64(pt.bare_petz_margin)
        ));
        j.push_str(&format!(
            "        \"rotated_trace_err\": {},\n",
            fmt_f64(pt.rotated_trace_err)
        ));
        j.push_str(&format!(
            "        \"data_processing_ok\": {}\n",
            pt.data_processing_ok
        ));
        if idx + 1 < b2.sweep.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ],\n");
    let ctrl = &b2.non_markov_control;
    j.push_str("    \"non_markov_control\": {\n");
    j.push_str(&format!(
        "      \"qcmi_bits\": {},\n",
        fmt_f64(ctrl.qcmi_bits)
    ));
    j.push_str(&format!(
        "      \"petz_fidelity\": {},\n",
        fmt_f64(ctrl.petz_fidelity)
    ));
    j.push_str(&format!(
        "      \"rotated_petz_fidelity\": {},\n",
        fmt_f64(ctrl.rotated_petz_fidelity)
    ));
    j.push_str(&format!(
        "      \"fawzi_renner_rhs\": {},\n",
        fmt_f64(ctrl.fawzi_renner_rhs)
    ));
    j.push_str(&format!(
        "      \"rotated_trace_err\": {},\n",
        fmt_f64(ctrl.rotated_trace_err)
    ));
    j.push_str(&format!("      \"bound_holds\": {},\n", ctrl.bound_holds));
    j.push_str(&format!(
        "      \"recovery_fails_as_expected\": {}\n",
        ctrl.recovery_fails_as_expected
    ));
    j.push_str("    },\n");
    let nc = &b2.non_commuting_control;
    j.push_str("    \"non_commuting_control\": {\n");
    j.push_str(&format!(
        "      \"qcmi_bits\": {},\n",
        fmt_f64(nc.qcmi_bits)
    ));
    j.push_str(&format!(
        "      \"petz_fidelity\": {},\n",
        fmt_f64(nc.petz_fidelity)
    ));
    j.push_str(&format!(
        "      \"rotated_petz_fidelity\": {},\n",
        fmt_f64(nc.rotated_petz_fidelity)
    ));
    j.push_str(&format!(
        "      \"fawzi_renner_rhs\": {},\n",
        fmt_f64(nc.fawzi_renner_rhs)
    ));
    j.push_str(&format!(
        "      \"map_diff_frob\": {},\n",
        fmt_f64(nc.map_diff_frob)
    ));
    j.push_str(&format!(
        "      \"rotated_trace_err\": {},\n",
        fmt_f64(nc.rotated_trace_err)
    ));
    j.push_str(&format!("      \"bound_holds\": {}\n", nc.bound_holds));
    j.push_str("    }\n");
    j.push_str("  },\n");

    // Benchmark 3
    j.push_str("  \"benchmark_3_branch_darwinism\": {\n");
    j.push_str(&format!(
        "    \"branch_0_margin\": {},\n",
        fmt_f64(b3.branch_0_margin)
    ));
    j.push_str(&format!(
        "    \"branch_1_margin\": {},\n",
        fmt_f64(b3.branch_1_margin)
    ));
    j.push_str("    \"sweep\": [\n");
    for (idx, pt) in b3.sweep.iter().enumerate() {
        j.push_str("      {\n");
        j.push_str(&format!("        \"p\": {},\n", fmt_f64(pt.p)));
        j.push_str(&format!(
            "        \"shannon_h_bits\": {},\n",
            fmt_f64(pt.shannon_h_bits)
        ));
        j.push_str(&format!(
            "        \"entropy_additivity_err\": {},\n",
            fmt_f64(pt.entropy_additivity_err)
        ));
        j.push_str(&format!(
            "        \"unconditioned_margin\": {},\n",
            fmt_f64(pt.unconditioned_margin)
        ));
        j.push_str(&format!(
            "        \"weighted_branch_margin\": {},\n",
            fmt_f64(pt.weighted_branch_margin)
        ));
        j.push_str(&format!(
            "        \"washout_occurred\": {}\n",
            pt.washout_occurred
        ));
        if idx + 1 < b3.sweep.len() {
            j.push_str("      },\n");
        } else {
            j.push_str("      }\n");
        }
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // Benchmark 4
    j.push_str("  \"benchmark_4_graded_split_brain\": {\n");
    j.push_str("    \"anesthesia_sweep\": [\n");
    for (idx, pt) in b4.anesthesia_sweep.iter().enumerate() {
        let comma = if idx + 1 < b4.anesthesia_sweep.len() {
            ","
        } else {
            ""
        };
        j.push_str(&format!(
            "      {{ \"p_noise\": {}, \"b_int\": {}, \"e_ext\": {}, \"u_unity\": {} }}{}\n",
            fmt_f64(pt.p_noise),
            fmt_f64(pt.b_int),
            fmt_f64(pt.e_ext),
            fmt_f64(pt.u_unity),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str(&format!(
        "    \"anesthesia_monotone_nonincreasing\": {},\n",
        b4.anesthesia_monotone_nonincreasing
    ));
    j.push_str("    \"split_brain_sweep\": [\n");
    for (idx, pt) in b4.split_brain_sweep.iter().enumerate() {
        let comma = if idx + 1 < b4.split_brain_sweep.len() {
            ","
        } else {
            ""
        };
        j.push_str(&format!(
            "      {{ \"g_c\": {}, \"m_macro\": {}, \"m_micro_left\": {}, \"m_micro_right\": {}, \"u_macro\": {}, \"u_micro_left\": {}, \"regime\": {} }}{}\n",
            fmt_f64(pt.g_c),
            fmt_f64(pt.m_macro),
            fmt_f64(pt.m_micro_left),
            fmt_f64(pt.m_micro_right),
            fmt_f64(pt.u_macro),
            fmt_f64(pt.u_micro_left),
            escape_json_str(&pt.regime),
            comma
        ));
    }
    j.push_str("    ],\n");
    let reg_strs: Vec<String> = b4
        .regimes_observed
        .iter()
        .map(|s| escape_json_str(s))
        .collect();
    j.push_str(&format!(
        "    \"regimes_observed\": [{}],\n",
        reg_strs.join(", ")
    ));
    j.push_str(&format!(
        "    \"fission_micro_gain\": {},\n",
        fmt_f64(b4.fission_micro_gain)
    ));
    j.push_str(&format!(
        "    \"fission_unity_gain\": {}\n",
        fmt_f64(b4.fission_unity_gain)
    ));
    j.push_str("  },\n");

    // Benchmark 5
    j.push_str("  \"benchmark_5_hyperbolic_vs_horosphere_qec\": {\n");
    j.push_str("    \"cusp_shells\": [\n");
    for (idx, row) in b5.cusp_shells.iter().enumerate() {
        let comma = if idx + 1 < b5.cusp_shells.len() {
            ","
        } else {
            ""
        };
        j.push_str(&format!(
            "      {{ \"depth\": {}, \"shell_size\": {}, \"ball_size\": {}, \"boundary_fraction\": {}, \"uniform_ratio_bound\": {} }}{}\n",
            row.depth,
            row.shell_size,
            row.ball_size,
            fmt_f64(row.boundary_fraction),
            fmt_f64(row.uniform_ratio_bound),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"horosphere_cubes\": [\n");
    for (idx, row) in b5.horosphere_cubes.iter().enumerate() {
        let comma = if idx + 1 < b5.horosphere_cubes.len() {
            ","
        } else {
            ""
        };
        j.push_str(&format!(
            "      {{ \"side\": {}, \"volume\": {}, \"surface\": {}, \"bisection_cut\": {}, \"surface_to_cut_ratio\": {}, \"surface_to_volume\": {} }}{}\n",
            row.side,
            row.volume,
            row.surface,
            row.bisection_cut,
            fmt_f64(row.surface_to_cut_ratio),
            fmt_f64(row.surface_to_volume),
            comma
        ));
    }
    j.push_str("    ],\n");
    let ec = &b5.code_24_1_8_erasure_checks;
    j.push_str("    \"code_24_1_8_erasure_checks\": {\n");
    j.push_str(&format!(
        "      \"checked_wt7_samples\": {},\n",
        ec.checked_wt7_samples
    ));
    j.push_str(&format!(
        "      \"wt7_zero_leakage_count\": {},\n",
        ec.wt7_zero_leakage_count
    ));
    j.push_str(&format!(
        "      \"wt8_nonzero_leakage_witness_found\": {}\n",
        ec.wt8_nonzero_leakage_witness_found
    ));
    j.push_str("    }\n");
    j.push_str("  },\n");

    // Benchmark 6
    j.push_str("  \"benchmark_6_bare_u_persistence\": {\n");
    j.push_str(&format!(
        "    \"commutant_identity_max_err\": {},\n",
        fmt_f64(b6.commutant_identity_max_err)
    ));
    j.push_str("    \"t_beat_drift_sweep\": [\n");
    for (idx, pt) in b6.t_beat_drift_sweep.iter().enumerate() {
        let comma = if idx + 1 < b6.t_beat_drift_sweep.len() {
            ","
        } else {
            ""
        };
        j.push_str(&format!(
            "      {{ \"t\": {}, \"actual_frob_norm\": {}, \"linear_bound\": {}, \"bound_holds\": {} }}{}\n",
            pt.t,
            fmt_f64(pt.actual_frob_norm),
            fmt_f64(pt.linear_bound),
            pt.bound_holds,
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str(&format!(
        "    \"m_meet_dfs_escape_rate\": {},\n",
        fmt_f64(b6.m_meet_dfs_escape_rate)
    ));
    j.push_str(&format!(
        "    \"m_pair_code_escape_rate\": {},\n",
        fmt_f64(b6.m_pair_code_escape_rate)
    ));
    j.push_str(&format!(
        "    \"m_pair_syndrome_broken_of_23\": {},\n",
        b6.m_pair_syndrome_broken_of_23
    ));
    j.push_str("    \"bare_u_passive_dispersion_cohesion\": [\n");
    for (idx, pt) in b6.bare_u_passive_dispersion_cohesion.iter().enumerate() {
        let comma = if idx + 1 < b6.bare_u_passive_dispersion_cohesion.len() {
            ","
        } else {
            ""
        };
        j.push_str(&format!(
            "      {{ \"t\": {}, \"cohesion\": {} }}{}\n",
            pt.t,
            fmt_f64(pt.cohesion),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str(&format!(
        "    \"passive_dispersion_decays\": {}\n",
        b6.passive_dispersion_decays
    ));
    j.push_str("  }\n");
    j.push_str("}\n");
    j
}

fn main() {
    let cfg = parse_args();
    let t_start = Instant::now();

    let (b1, b2, b3, b4, b5, b6) = if cfg.threads >= 2 {
        thread::scope(|s| {
            let h1 = s.spawn(run_benchmark_1_laminarity);
            let h4 = s.spawn(run_benchmark_4_graded_split_brain);
            let b2 = run_benchmark_2_petz_qmb();
            let b3 = run_benchmark_3_branch_darwinism();
            let b5 = run_benchmark_5_hyperbolic_vs_horosphere_qec(cfg.mode);
            let b6 = run_benchmark_6_bare_u_persistence();
            (
                h1.join().expect("benchmark 1 thread panicked"),
                b2,
                b3,
                h4.join().expect("benchmark 4 thread panicked"),
                b5,
                b6,
            )
        })
    } else {
        (
            run_benchmark_1_laminarity(),
            run_benchmark_2_petz_qmb(),
            run_benchmark_3_branch_darwinism(),
            run_benchmark_4_graded_split_brain(),
            run_benchmark_5_hyperbolic_vs_horosphere_qec(cfg.mode),
            run_benchmark_6_bare_u_persistence(),
        )
    };

    let elapsed_sec = t_start.elapsed().as_secs_f64().max(1.0e-6);
    let json = serialize_json(cfg.mode, &b1, &b2, &b3, &b4, &b5, &b6);

    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            if let Err(err) = fs::create_dir_all(parent) {
                eprintln!(
                    "error: failed to create parent directory '{}': {err}",
                    parent.display()
                );
                process::exit(1);
            }
        }
    }
    if let Err(err) = fs::write(&cfg.out_path, &json) {
        eprintln!("error: failed to write '{}': {err}", cfg.out_path);
        process::exit(1);
    }

    println!(
        "experiential-unity-boundary-rust ({}) finished in {:.3} s on {} threads -> {}",
        cfg.mode.as_str(),
        elapsed_sec,
        cfg.threads,
        cfg.out_path
    );
    println!(
        "  B1 Laminarity: cases={}, overlaps={}, max_ssa_res={:.2e}",
        b1.cases.len(),
        b1.total_proper_overlaps,
        b1.global_max_ssa_residual
    );
    println!(
        "  B2 Petz QMB: sweep_pts={}, F_bare(eps=0)={:.6}, F_rot(eps=0)={:.6}, ctrl_F={:.6} (rhs={:.6}), nc_diff={:.2e}",
        b2.sweep.len(),
        b2.sweep[0].petz_fidelity,
        b2.sweep[0].rotated_petz_fidelity,
        b2.non_markov_control.rotated_petz_fidelity,
        b2.non_markov_control.fawzi_renner_rhs,
        b2.non_commuting_control.map_diff_frob
    );
    println!(
        "  B3 Branch Darwinism: M0={:.4}, M1={:.4}, M_uncond(p=0.5)={:.4}",
        b3.branch_0_margin,
        b3.branch_1_margin,
        b3.sweep.last().unwrap().unconditioned_margin
    );
    println!(
        "  B4 Graded/Split-Brain: mono={}, regimes={:?}, fission_gain={:.4} bits (unity_gain={:.4})",
        b4.anesthesia_monotone_nonincreasing,
        b4.regimes_observed,
        b4.fission_micro_gain,
        b4.fission_unity_gain
    );
    println!(
        "  B5 Hyperbolic/QEC: cusp_N6={}, wt7={}/{}, wt8_witness={}",
        b5.cusp_shells.last().unwrap().shell_size,
        b5.code_24_1_8_erasure_checks.wt7_zero_leakage_count,
        b5.code_24_1_8_erasure_checks.checked_wt7_samples,
        b5.code_24_1_8_erasure_checks.wt8_nonzero_leakage_witness_found
    );
    println!(
        "  B6 Bare-U: comm_err={:.2e}, dfs_esc={:.2e}, code_esc={:.2e}, m_pair_broken={}/23, decays={}",
        b6.commutant_identity_max_err,
        b6.m_meet_dfs_escape_rate,
        b6.m_pair_code_escape_rate,
        b6.m_pair_syndrome_broken_of_23,
        b6.passive_dispersion_decays
    );
}

// =================================================================================================
// UNIT TESTS (SELF-CONTAINED DETERMINISTIC LINEAR-ALGEBRA & BENCHMARK VERIFICATION)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_jacobi_real_symmetric_and_complex_hermitian_eigensolvers() {
        // Real symmetric 4x4 test
        let n = 4usize;
        let real_m = vec![
            4.0, 1.0, -2.0, 2.0,
            1.0, 2.0, 0.0, 1.0,
            -2.0, 0.0, 3.0, -2.0,
            2.0, 1.0, -2.0, -1.0,
        ];
        let (revals, revecs) = jacobi_symmetric_eigen(n, &real_m);
        for i in 0..n {
            for j in 0..n {
                let mut dot = 0.0;
                for k in 0..n {
                    dot += revecs[k * n + i] * revecs[k * n + j];
                }
                let target = if i == j { 1.0 } else { 0.0 };
                assert!((dot - target).abs() < 1e-13);

                let mut recon = 0.0;
                for k in 0..n {
                    recon += revecs[i * n + k] * revals[k] * revecs[j * n + k];
                }
                assert!((recon - real_m[i * n + j]).abs() < 1e-13);
            }
        }

        // Complex Hermitian 4x4 test
        let mut h = vec![C64::ZERO; 16];
        let diag = [2.5, -1.2, 3.7, 0.4];
        for i in 0..4 {
            h[i * 4 + i] = C64::new(diag[i], 0.0);
        }
        let off = [
            (0, 1, C64::new(0.6, -0.8)),
            (0, 2, C64::new(-0.3, 0.5)),
            (0, 3, C64::new(0.2, 0.9)),
            (1, 2, C64::new(1.1, -0.4)),
            (1, 3, C64::new(-0.7, -0.2)),
            (2, 3, C64::new(0.4, 0.6)),
        ];
        for (i, j, z) in off {
            h[i * 4 + j] = z;
            h[j * 4 + i] = z.conj();
        }
        let (cevals, v) = jacobi_hermitian_eigen(4, &h);
        let vd = cmat_dagger(4, &v);
        let gram = cmat_mul(4, &vd, &v);
        let eye = cmat_eye(4);
        assert!(cmat_frob_norm_sq(&cmat_sub(4, &gram, &eye)).sqrt() < 1e-13);

        let mut d_mat = vec![C64::ZERO; 16];
        for k in 0..4 {
            d_mat[k * 4 + k] = C64::new(cevals[k], 0.0);
        }
        let recon = cmat_mul(4, &cmat_mul(4, &v, &d_mat), &vd);
        assert!(cmat_frob_norm_sq(&cmat_sub(4, &recon, &h)).sqrt() < 1e-13);
    }

    #[test]
    fn test_partial_trace_preservation_and_schmidt_symmetry() {
        let bell = build_ghz_state(2);
        let w3 = build_w3_state();
        let psi = apply_two_qubit_pauli_rot(5, &tensor_state(&bell, &w3), 1, 'X', 2, 'Z', 0.37);
        let rho = outer_product(&psi);
        let dims = [2usize; 5];

        let (da, r_pure) = partial_trace_pure(&dims, &psi, &[0, 2, 4]);
        let (da2, r_dens) = partial_trace_density(&dims, &rho, &[0, 2, 4]);
        assert_eq!(da, 8);
        assert_eq!(da2, 8);
        assert!((cmat_trace(da, &r_pure).re - 1.0).abs() < 1e-14);
        assert!(cmat_trace(da, &r_pure).im.abs() < 1e-14);
        assert!(cmat_frob_norm_sq(&cmat_sub(da, &r_pure, &r_dens)).sqrt() < 1e-14);

        let (dc, r_comp) = partial_trace_density(&dims, &rho, &[1, 3]);
        let s_a = von_neumann_entropy_bits(da, &r_dens);
        let s_c = von_neumann_entropy_bits(dc, &r_comp);
        assert!((s_a - s_c).abs() < 1e-13);
    }

    #[test]
    fn test_petz_recovery_cptp_exactness_and_fawzi_renner() {
        let b2 = run_benchmark_2_petz_qmb();
        // Exact recovery on exact QMC (eps = 0): I(I:E|B) = 0 while E_ext(I) = I(I:BE) > 0
        assert!(b2.sweep[0].qcmi_bits.abs() < 1e-13);
        assert!(b2.sweep[0].e_ext_bits > 0.5);
        assert!((b2.sweep[0].petz_fidelity - 1.0).abs() < 1e-13);
        assert!((b2.sweep[0].rotated_petz_fidelity - 1.0).abs() < 1e-12);
        assert!(b2.sweep[0].petz_fidelity <= 1.0);
        assert!(b2.sweep[0].rotated_petz_fidelity <= 1.0);
        assert!((b2.sweep[0].fawzi_renner_rhs - 1.0).abs() < 1e-13);

        // Verify Fawzi-Renner / JRSWW bound and DPI across entire sweep
        for pt in &b2.sweep {
            assert!(pt.data_processing_ok);
            assert!(pt.qcmi_bits <= pt.e_ext_bits + 1e-12);
            assert!(pt.rotated_trace_err < 1e-11);
            assert!(pt.petz_fidelity >= 0.0 && pt.petz_fidelity <= 1.0);
            assert!(pt.rotated_petz_fidelity >= 0.0 && pt.rotated_petz_fidelity <= 1.0);
            assert!(
                pt.fawzi_renner_margin >= -1e-11,
                "Rotated Petz Fawzi-Renner violated at eps={}: F_rot={}, rhs={}",
                pt.eps,
                pt.rotated_petz_fidelity,
                pt.fawzi_renner_rhs
            );
        }

        // Verify QCMI grows genuinely at eps = 1.0
        assert!(b2.sweep.last().unwrap().qcmi_bits > 0.2);
        assert!(b2.sweep.last().unwrap().e_ext_bits >= b2.sweep.last().unwrap().qcmi_bits);

        // Verify CPTP explicitly on a perturbed state for both bare and rotated Petz maps
        let dims = [2usize, 2, 2, 2];
        let rho0 = tensor_density(
            4,
            &noisy_entangled_density(0.45, 0.9, false),
            4,
            &noisy_entangled_density(0.50, 0.85, true),
        );
        let rho = apply_two_qubit_xy_rot_density(&dims, &rho0, 0, 3, 0.35);
        let (_, r_ib) = partial_trace_density(&dims, &rho, &[0, 1, 2]);
        let (_, r_be) = partial_trace_density(&dims, &rho, &[1, 2, 3]);
        let (_, r_b) = partial_trace_density(&dims, &rho, &[1, 2]);
        let sig = petz_recover_tripartite(2, 4, 2, &r_ib, &r_be, &r_b);
        assert!((cmat_trace(16, &sig).re - 1.0).abs() < 1e-13);
        let (eigs, _) = jacobi_hermitian_eigen(16, &sig);
        for lam in eigs {
            assert!(lam >= -1e-13);
        }
        let (sig_rot, tr_err) = petz_recover_tripartite_rotated(2, 4, 2, &r_ib, &r_be, &r_b);
        assert!(tr_err < 1e-11);
        let (eigs_rot, _) = jacobi_hermitian_eigen(16, &sig_rot);
        for lam in eigs_rot {
            assert!(lam >= -1e-12);
        }

        // Non-Markov negative control: Bell(I, E) with B=|0><0| gives QCMI=2, F_bare=F_rot=0.5=rhs.
        assert!((b2.non_markov_control.qcmi_bits - 2.0).abs() < 1e-13);
        assert!((b2.non_markov_control.petz_fidelity - 0.5).abs() < 1e-13);
        assert!((b2.non_markov_control.rotated_petz_fidelity - 0.5).abs() < 1e-12);
        assert!((b2.non_markov_control.fawzi_renner_rhs - 0.5).abs() < 1e-13);
        assert!(b2.non_markov_control.rotated_trace_err < 1e-11);
        assert!(b2.non_markov_control.bound_holds);
        assert!(b2.non_markov_control.recovery_fails_as_expected);

        // Non-commuting 3-qubit control: rotated Petz genuinely differs from bare t = 0 Petz.
        assert!(b2.non_commuting_control.map_diff_frob > 1e-3);
        assert!(
            (b2.non_commuting_control.rotated_petz_fidelity
                - b2.non_commuting_control.petz_fidelity)
                .abs()
                > 1e-4
        );
        assert!(b2.non_commuting_control.rotated_trace_err < 1e-11);
        assert!(b2.non_commuting_control.bound_holds);
    }

    #[test]
    fn test_benchmark_1_laminarity_and_ssa_identity() {
        let b1 = run_benchmark_1_laminarity();
        assert_eq!(b1.cases.len(), 4);
        assert_eq!(b1.total_proper_overlaps, 0);
        assert!(b1.global_max_ssa_residual < 1e-13);

        let c0 = &b1.cases[0];
        assert_eq!(c0.name, "two_autonomous_clusters_6q");
        assert_eq!(c0.total_subsets_checked, 63);
        assert_eq!(
            c0.autonomous_subsets,
            vec![vec![0, 1, 2], vec![0, 1, 2, 3, 4, 5], vec![3, 4, 5]]
        );
        assert!(c0.negative_control_b_int_only_overlaps > 0);

        let c1 = &b1.cases[1];
        assert_eq!(c1.name, "nested_hierarchy_6q");
        assert!(c1.autonomous_subsets.contains(&vec![0, 1]));
        assert!(c1.autonomous_subsets.contains(&vec![2, 3]));
        assert!(c1.autonomous_subsets.contains(&vec![0, 1, 2, 3]));
        assert!(c1.autonomous_subsets.contains(&vec![0, 1, 2, 3, 4, 5]));
        assert!(c1.is_laminar);

        let c2 = &b1.cases[2];
        assert_eq!(c2.name, "ghz_4_qutrit_irreducible");
        assert_eq!(c2.autonomous_subsets, vec![vec![0, 1, 2, 3]]);
        assert!(c2.negative_control_b_int_only_overlaps > 0);

        for c in &b1.cases {
            assert!(c.is_laminar);
            assert!(c.min_ssa_rhs >= -1e-13);
        }
    }

    #[test]
    fn test_benchmark_3_branch_darwinism_and_benchmark_4_split_brain() {
        let b3 = run_benchmark_3_branch_darwinism();
        assert!(b3.branch_0_margin > 0.5 && b3.branch_0_margin < 0.9);
        assert!((b3.branch_0_margin - b3.branch_1_margin).abs() < 1e-13);
        for pt in &b3.sweep {
            assert!(pt.entropy_additivity_err < 1e-12);
        }
        assert!(b3.sweep.last().unwrap().washout_occurred);
        assert!(b3.sweep.last().unwrap().unconditioned_margin < 0.0);

        let b4 = run_benchmark_4_graded_split_brain();
        assert_eq!(b4.anesthesia_sweep.len(), 21);
        assert!(b4.anesthesia_monotone_nonincreasing);
        assert!(b4.anesthesia_sweep[0].u_unity > 0.8);
        assert!(b4.anesthesia_sweep.last().unwrap().u_unity < 1e-12);
        assert_eq!(b4.split_brain_sweep.len(), 25);
        assert_eq!(b4.regimes_observed, vec!["unified", "nested", "split"]);
        assert!(b4.fission_micro_gain > 2.0);
        assert!(b4.fission_unity_gain > 0.5 && b4.fission_unity_gain <= 1.0);
    }

    #[test]
    fn test_benchmark_5_cusp_and_code_24_1_8() {
        let b5 = run_benchmark_5_hyperbolic_vs_horosphere_qec(RunMode::Smoke);
        assert_eq!(b5.cusp_shells[0].shell_size, 1);
        assert_eq!(b5.cusp_shells[1].shell_size, 18);
        assert_eq!(b5.cusp_shells[2].shell_size, 330);
        assert_eq!(b5.cusp_shells[3].shell_size, 6034);
        assert_eq!(b5.cusp_shells[4].shell_size, 110298);
        // Steinberg cubic recurrence check for n = 0..=2
        for n in 0..=2 {
            let lhs = b5.cusp_shells[n + 4].shell_size + 51 * b5.cusp_shells[n + 2].shell_size;
            let rhs = 21 * b5.cusp_shells[n + 3].shell_size + 23 * b5.cusp_shells[n + 1].shell_size;
            assert_eq!(lhs, rhs);
        }
        for row in &b5.cusp_shells[1..] {
            assert!(row.boundary_fraction > 17.0 / 18.0);
        }

        // Exact [[24, 1, 8]]_3 isotropy, rank 23, logical pairing, and 18/23 M_pair breaking
        let h = build_hc_bulk23();
        let (xl, zl) = build_hc_logicals_wt8();
        for i in 0..23 {
            for j in 0..23 {
                assert_eq!(symp48_gf3(&h[i], &h[j]), 0);
            }
            assert_eq!(symp48_gf3(&h[i], &xl), 0);
            assert_eq!(symp48_gf3(&h[i], &zl), 0);
        }
        assert_eq!(symp48_gf3(&xl, &zl), 1);
        let h_rows: Vec<Vec<u8>> = h.iter().map(|r| r.to_vec()).collect();
        assert_eq!(gf3_rank(&h_rows, 48), 23);

        assert_eq!(b5.code_24_1_8_erasure_checks.checked_wt7_samples, 200);
        assert_eq!(b5.code_24_1_8_erasure_checks.wt7_zero_leakage_count, 200);
        assert!(b5.code_24_1_8_erasure_checks.wt8_nonzero_leakage_witness_found);
    }

    #[test]
    fn test_benchmark_6_bare_u_persistence_and_unitarity() {
        let m2 = build_bare_m_meet(2);
        let m3 = build_bare_m_meet(3);
        let mp = build_bare_m_pair_12();
        let ud = build_bare_u_dock_12();
        for (n, u) in [(4usize, &m2), (9, &m3), (12, &mp), (12, &ud)] {
            let prod = cmat_mul(n, &cmat_dagger(n, u), u);
            let err = cmat_frob_norm_sq(&cmat_sub(n, &prod, &cmat_eye(n))).sqrt();
            assert!(err < 1e-13, "unitarity err={err} for n={n}");
        }

        let b6 = run_benchmark_6_bare_u_persistence();
        assert!(b6.commutant_identity_max_err < 1e-13);
        assert!(b6.m_meet_dfs_escape_rate < 1e-14);
        assert!(b6.m_pair_code_escape_rate < 1e-14);
        assert_eq!(b6.m_pair_syndrome_broken_of_23, 18);
        assert!(b6.t_beat_drift_sweep.iter().all(|p| p.bound_holds));
        assert!(b6.passive_dispersion_decays);

        // Verify exact preserved stabilizer indices {1, 19, 20, 21, 22}
        let h = build_hc_bulk23();
        let preserved: Vec<usize> = (0..23)
            .filter(|&i| nre_bare_mpair_preserves(&h[i]))
            .collect();
        assert_eq!(preserved, vec![1, 19, 20, 21, 22]);
    }

    #[test]
    fn test_fmt_f64_normalization_and_precision() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(0.0), "0.0");
        assert_eq!(fmt_f64(1.0e-16), "1.000000000000000e-16");
    }

    #[test]
    #[should_panic]
    fn test_fmt_f64_panics_on_nan() {
        let _ = fmt_f64(f64::NAN);
    }
}
