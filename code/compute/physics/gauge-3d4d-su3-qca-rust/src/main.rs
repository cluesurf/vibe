// Exact 3D and 4D non-Abelian SU(2), Q_8, SU(3), and Delta(27) dynamical quantum-link QCA engine.
//
// Zero external dependencies (std only), strictly deterministic (zero PRNG),
// exact sparse unitary Trotter evolution, exact Jacobi eigendecomposition, and
// full-reorthogonalized Lanczos spectral solver.

use std::collections::HashMap;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COMPLEX ARITHMETIC & LINEAR ALGEBRA KERNEL
// =================================================================================================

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
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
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

    fn scale_c(&self, s: C64) -> Self {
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
                let a = self.get(i, k);
                if a.re == 0.0 && a.im == 0.0 {
                    continue;
                }
                for j in 0..n {
                    let b = o.get(k, j);
                    if b.re == 0.0 && b.im == 0.0 {
                        continue;
                    }
                    out.add_at(i, j, a.mul(b));
                }
            }
        }
        out
    }

    fn comm(&self, o: &Self) -> Self {
        self.mul(o).sub(&o.mul(self))
    }

    fn trace(&self) -> C64 {
        let mut s = C64::ZERO;
        for i in 0..self.n {
            s = s.add(self.get(i, i));
        }
        s
    }

    fn frob(&self) -> f64 {
        let mut s = 0.0;
        for v in &self.data {
            s += v.norm_sq();
        }
        s.sqrt()
    }

    fn det2(&self) -> C64 {
        assert_eq!(self.n, 2);
        self.get(0, 0)
            .mul(self.get(1, 1))
            .sub(self.get(0, 1).mul(self.get(1, 0)))
    }

    fn det3(&self) -> C64 {
        assert_eq!(self.n, 3);
        let t0 = self.get(0, 0).mul(
            self.get(1, 1)
                .mul(self.get(2, 2))
                .sub(self.get(1, 2).mul(self.get(2, 1))),
        );
        let t1 = self.get(0, 1).mul(
            self.get(1, 0)
                .mul(self.get(2, 2))
                .sub(self.get(1, 2).mul(self.get(2, 0))),
        );
        let t2 = self.get(0, 2).mul(
            self.get(1, 0)
                .mul(self.get(2, 1))
                .sub(self.get(1, 1).mul(self.get(2, 0))),
        );
        t0.sub(t1).add(t2)
    }

    fn mul_vec(&self, v: &[C64]) -> Vec<C64> {
        assert_eq!(self.n, v.len());
        let mut out = vec![C64::ZERO; self.n];
        for i in 0..self.n {
            let mut s = C64::ZERO;
            for j in 0..self.n {
                s = s.add(self.get(i, j).mul(v[j]));
            }
            out[i] = s;
        }
        out
    }

    fn kron(&self, o: &Self) -> Self {
        let n = self.n * o.n;
        let mut out = Self::zeros(n);
        for i1 in 0..self.n {
            for j1 in 0..self.n {
                let a = self.get(i1, j1);
                if a.re == 0.0 && a.im == 0.0 {
                    continue;
                }
                for i2 in 0..o.n {
                    for j2 in 0..o.n {
                        let b = o.get(i2, j2);
                        if b.re == 0.0 && b.im == 0.0 {
                            continue;
                        }
                        out.set(i1 * o.n + i2, j1 * o.n + j2, a.mul(b));
                    }
                }
            }
        }
        out
    }
}

fn vec_norm_c(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

fn vec_diff_norm_c(a: &[C64], b: &[C64]) -> f64 {
    assert_eq!(a.len(), b.len());
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| x.sub(*y).norm_sq())
        .sum::<f64>()
        .sqrt()
}

/// Real symmetric Jacobi eigendecomposition (cyclic sweeps, deterministic).
/// Returns `(eigenvalues_sorted_asc, eigenvectors_as_columns_in_row_major_n_by_n)`.
fn jacobi_sym_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    assert_eq!(a_in.len(), n * n);
    let mut a = a_in.to_vec();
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
        let mut off_norm_sq = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let x = a[p * n + q];
                off_norm_sq += x * x;
            }
        }
        if off_norm_sq.sqrt() < 1e-15 {
            break;
        }
        let thresh = if _sweep < 4 {
            0.2 * off_norm_sq.sqrt() / ((n * n) as f64)
        } else {
            0.0
        };
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() <= thresh || apq.abs() < 1e-18 {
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
    }

    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0_f64; n * n];
    for (col_new, &col_old) in idx.iter().enumerate() {
        evals.push(a[col_old * n + col_old]);
        for row in 0..n {
            evecs[row * n + col_new] = v[row * n + col_old];
        }
    }
    // Single deterministic modified Gram-Schmidt polish on eigenvector columns for machine-precision unitarity
    for c in 0..n {
        for prev in 0..c {
            let mut dot = 0.0_f64;
            for r in 0..n {
                dot += evecs[r * n + prev] * evecs[r * n + c];
            }
            for r in 0..n {
                evecs[r * n + c] -= dot * evecs[r * n + prev];
            }
        }
        let mut nrm_sq = 0.0_f64;
        for r in 0..n {
            nrm_sq += evecs[r * n + c] * evecs[r * n + c];
        }
        let inv_nrm = 1.0 / nrm_sq.sqrt();
        for r in 0..n {
            evecs[r * n + c] *= inv_nrm;
        }
    }
    (evals, evecs)
}

/// Exact von Neumann entropy `S = -sum lambda ln lambda` of an `n x n` Hermitian PSD matrix `rho`.
/// Uses the `2n x 2n` real symmetric lift `[[Re rho, -Im rho], [Im rho, Re rho]]`, whose spectrum
/// consists of exact doubled eigenvalues of `rho`.
fn hermitian_psd_entropy(rho: &MatC) -> f64 {
    let n = rho.n;
    let m = 2 * n;
    let mut real_lift = vec![0.0_f64; m * m];
    for i in 0..n {
        for j in 0..n {
            let z = rho.get(i, j);
            real_lift[i * m + j] = z.re;
            real_lift[(i + n) * m + (j + n)] = z.re;
            real_lift[i * m + (j + n)] = -z.im;
            real_lift[(i + n) * m + j] = z.im;
        }
    }
    // Symmetrize numerically before Jacobi
    for i in 0..m {
        for j in (i + 1)..m {
            let avg = 0.5 * (real_lift[i * m + j] + real_lift[j * m + i]);
            real_lift[i * m + j] = avg;
            real_lift[j * m + i] = avg;
        }
    }
    let (evals_2n, _) = jacobi_sym_eigen(&real_lift, m);
    // Every eigenvalue of rho appears with multiplicity 2 in the real lift.
    let mut entropy = 0.0_f64;
    for k in (0..m).step_by(2) {
        let lam = 0.5 * (evals_2n[k] + evals_2n[k + 1]);
        if lam > 1e-14 {
            entropy -= lam * lam.ln();
        }
    }
    entropy.max(0.0)
}

/// Exact unitary matrix `U(t) = exp(-i t H)` from precomputed real symmetric eigendecomposition
/// `H = V diag(E) V^T`.
fn exp_neg_i_from_eigen(evals: &[f64], evecs: &[f64], n: usize, t: f64) -> MatC {
    let mut out = MatC::zeros(n);
    let phases: Vec<C64> = evals.iter().map(|&e| C64::exp_i(-e * t)).collect();
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                let coeff = evecs[i * n + k] * evecs[j * n + k];
                s = s.add(phases[k].scale(coeff));
            }
            out.set(i, j, s);
        }
    }
    out
}

/// Apply `exp(-i t H)` directly to a complex vector using `H = V diag(E) V^T` in `O(n^2)`.
fn apply_exp_neg_i_vec(evals: &[f64], evecs: &[f64], n: usize, t: f64, psi0: &[C64]) -> Vec<C64> {
    let mut coeffs = vec![C64::ZERO; n];
    for k in 0..n {
        let mut s = C64::ZERO;
        for i in 0..n {
            s = s.add(psi0[i].scale(evecs[i * n + k]));
        }
        coeffs[k] = s.mul(C64::exp_i(-evals[k] * t));
    }
    let mut out = vec![C64::ZERO; n];
    for i in 0..n {
        let mut s = C64::ZERO;
        for k in 0..n {
            s = s.add(coeffs[k].scale(evecs[i * n + k]));
        }
        out[i] = s;
    }
    out
}

/// Deterministic full-reorthogonalized Lanczos for lowest eigenvalues of a real symmetric operator.
/// Returns `(e0, e1, res0, res1, v0)`.
fn lanczos_lowest_two<F>(dim: usize, steps: usize, v_init: &[f64], matvec: F) -> (f64, f64, f64, f64, Vec<f64>)
where
    F: Fn(&[f64]) -> Vec<f64>,
{
    let m_max = steps.min(dim);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(m_max);
    let mut alphas: Vec<f64> = Vec::with_capacity(m_max);
    let mut betas: Vec<f64> = Vec::with_capacity(m_max);

    let mut q = v_init.to_vec();
    let nrm = q.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in &mut q {
        *x /= nrm;
    }

    for k in 0..m_max {
        basis.push(q.clone());
        let mut w = matvec(&q);
        let alpha: f64 = q.iter().zip(w.iter()).map(|(a, b)| a * b).sum();
        alphas.push(alpha);
        if k > 0 {
            let b_prev = betas[k - 1];
            let q_prev = &basis[k - 1];
            for i in 0..dim {
                w[i] -= alpha * q[i] + b_prev * q_prev[i];
            }
        } else {
            for i in 0..dim {
                w[i] -= alpha * q[i];
            }
        }
        // Double modified Gram-Schmidt full reorthogonalization for machine precision
        for _pass in 0..2 {
            for bv in &basis {
                let proj: f64 = bv.iter().zip(w.iter()).map(|(a, b)| a * b).sum();
                for i in 0..dim {
                    w[i] -= proj * bv[i];
                }
            }
        }
        let beta = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if beta < 1e-13 || k + 1 == m_max {
            break;
        }
        betas.push(beta);
        q = w.iter().map(|x| x / beta).collect();
    }

    let m = alphas.len();
    let mut tri = vec![0.0_f64; m * m];
    for i in 0..m {
        tri[i * m + i] = alphas[i];
        if i + 1 < m {
            tri[i * m + (i + 1)] = betas[i];
            tri[(i + 1) * m + i] = betas[i];
        }
    }
    let (evals, evecs) = jacobi_sym_eigen(&tri, m);
    let e0 = evals[0];
    let e1 = evals[1];

    let reconstruct = |col: usize| -> Vec<f64> {
        let mut v = vec![0.0_f64; dim];
        for k in 0..m {
            let c = evecs[k * m + col];
            for i in 0..dim {
                v[i] += c * basis[k][i];
            }
        }
        let vn = v.iter().map(|x| x * x).sum::<f64>().sqrt();
        for x in &mut v {
            *x /= vn;
        }
        v
    };

    let v0 = reconstruct(0);
    let v1 = reconstruct(1);
    let hv0 = matvec(&v0);
    let hv1 = matvec(&v1);
    let res0 = hv0
        .iter()
        .zip(v0.iter())
        .map(|(a, b)| (a - e0 * b).powi(2))
        .sum::<f64>()
        .sqrt();
    let res1 = hv1
        .iter()
        .zip(v1.iter())
        .map(|(a, b)| (a - e1 * b).powi(2))
        .sum::<f64>()
        .sqrt();
    (e0, e1, res0, res1, v0)
}

// =================================================================================================
// PART 1: Q_8 < SU(2) 3D CLOSED CUBE BIANCHI & 3D TETRAHEDRON K_4 QCA (dim = 512)
// =================================================================================================

fn q8_mul(g: usize, h: usize) -> usize {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (flip, res) = match (ag, ah) {
        (0, b) => (0, b),
        (a, 0) => (0, a),
        (1, 1) | (2, 2) | (3, 3) => (1, 0),
        (1, 2) => (0, 3),
        (2, 3) => (0, 1),
        (3, 1) => (0, 2),
        (2, 1) => (1, 3),
        (3, 2) => (1, 1),
        _ => (1, 2),
    };
    2 * res + ((sg + sh + flip) % 2)
}

fn q8_inv(g: usize) -> usize {
    const TABLE: [usize; 8] = [0, 1, 3, 2, 5, 4, 7, 6];
    TABLE[g]
}

fn q8_mat(g: usize) -> MatC {
    let mut m = MatC::zeros(2);
    match g {
        0 => {
            m.set(0, 0, C64::ONE);
            m.set(1, 1, C64::ONE);
        }
        1 => {
            m.set(0, 0, C64::from_re(-1.0));
            m.set(1, 1, C64::from_re(-1.0));
        }
        2 => {
            m.set(0, 0, C64::I);
            m.set(1, 1, C64::new(0.0, -1.0));
        }
        3 => {
            m.set(0, 0, C64::new(0.0, -1.0));
            m.set(1, 1, C64::I);
        }
        4 => {
            m.set(0, 1, C64::ONE);
            m.set(1, 0, C64::from_re(-1.0));
        }
        5 => {
            m.set(0, 1, C64::from_re(-1.0));
            m.set(1, 0, C64::ONE);
        }
        6 => {
            m.set(0, 1, C64::I);
            m.set(1, 0, C64::I);
        }
        _ => {
            m.set(0, 1, C64::new(0.0, -1.0));
            m.set(1, 0, C64::new(0.0, -1.0));
        }
    }
    m
}

fn q8_re_trace(g: usize) -> f64 {
    match g {
        0 => 2.0,
        1 => -2.0,
        _ => 0.0,
    }
}

struct CubeQ8BianchiReport {
    vertices: usize,
    edges: usize,
    faces: usize,
    b1: usize,
    euler_characteristic: i32,
    q8_closure_pairs: usize,
    max_unitarity_err: f64,
    max_det_err: f64,
    max_face_gauge_inv_err: f64,
    max_bianchi_err: f64,
    broken_face_control_err: f64,
}

fn run_cube_q8_bianchi() -> CubeQ8BianchiReport {
    let mats: Vec<MatC> = (0..8).map(q8_mat).collect();
    let eye2 = MatC::eye(2);
    let mut max_unitarity_err = 0.0_f64;
    let mut max_det_err = 0.0_f64;
    let mut closure_pairs = 0usize;
    for g in 0..8 {
        max_unitarity_err = max_unitarity_err.max(mats[g].dag().mul(&mats[g]).sub(&eye2).frob());
        let d = mats[g].det2().sub(C64::ONE);
        max_det_err = max_det_err.max(d.norm_sq().sqrt());
        for h in 0..8 {
            let err = mats[g].mul(&mats[h]).sub(&mats[q8_mul(g, h)]).frob();
            if err < 1e-14 {
                closure_pairs += 1;
            }
        }
    }

    const CUBE_EDGES: [(usize, usize); 12] = [
        (0, 1),
        (1, 3),
        (2, 3),
        (0, 2),
        (0, 4),
        (1, 5),
        (2, 6),
        (3, 7),
        (4, 5),
        (5, 7),
        (6, 7),
        (4, 6),
    ];

    let cube_faces = |l: &[MatC; 12]| -> [MatC; 6] {
        [
            l[3].mul(&l[2]).mul(&l[1].dag()).mul(&l[0].dag()),
            l[1].mul(&l[7]).mul(&l[9].dag()).mul(&l[5].dag()),
            l[0].mul(&l[5]).mul(&l[8].dag()).mul(&l[4].dag()),
            l[8].mul(&l[9]).mul(&l[10].dag()).mul(&l[11].dag()),
            l[4].mul(&l[11]).mul(&l[6].dag()).mul(&l[3].dag()),
            l[6].mul(&l[10]).mul(&l[7].dag()).mul(&l[2].dag()),
        ]
    };

    let cube_based = |l: &[MatC; 12]| -> [MatC; 6] {
        let f = cube_faces(l);
        [
            f[0].clone(),
            l[0].mul(&f[1]).mul(&l[0].dag()),
            f[2].clone(),
            l[4].mul(&f[3]).mul(&l[4].dag()),
            f[4].clone(),
            l[3].mul(&f[5]).mul(&l[3].dag()),
        ]
    };

    let link_configs: [[usize; 12]; 4] = [
        [2, 4, 6, 3, 5, 7, 2, 4, 6, 1, 3, 5],
        [4, 2, 7, 6, 3, 2, 5, 1, 4, 6, 7, 2],
        [6, 5, 4, 3, 2, 1, 7, 6, 5, 4, 3, 2],
        [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ];
    let gauge_configs: [[usize; 8]; 3] = [
        [2, 4, 6, 3, 5, 7, 1, 2],
        [5, 3, 7, 2, 4, 6, 0, 1],
        [6, 1, 2, 5, 3, 4, 7, 0],
    ];

    let mut max_bianchi_err = 0.0_f64;
    let mut max_face_gauge_inv_err = 0.0_f64;

    for cfg in &link_configs {
        let l: [MatC; 12] = std::array::from_fn(|e| mats[cfg[e]].clone());
        let b = cube_based(&l);
        let prod = b[0]
            .mul(&b[1])
            .mul(&b[2])
            .mul(&b[3])
            .mul(&b[4])
            .mul(&b[5]);
        max_bianchi_err = max_bianchi_err.max(prod.sub(&eye2).frob());

        let base_faces = cube_faces(&l);
        for gcfg in &gauge_configs {
            let lg: [MatC; 12] = std::array::from_fn(|e| {
                let (u, v) = CUBE_EDGES[e];
                mats[gcfg[u]].mul(&l[e]).mul(&mats[gcfg[v]].dag())
            });
            let gf = cube_faces(&lg);
            for fi in 0..6 {
                let diff = gf[fi].trace().sub(base_faces[fi].trace());
                max_face_gauge_inv_err = max_face_gauge_inv_err.max(diff.norm_sq().sqrt());
            }
        }
    }

    // Broken-face control: link e2 = +i, omit 6th face
    let l_ctrl: [MatC; 12] = std::array::from_fn(|e| mats[if e == 2 { 2 } else { 0 }].clone());
    let b_ctrl = cube_based(&l_ctrl);
    let prod_broken = b_ctrl[0]
        .mul(&b_ctrl[1])
        .mul(&b_ctrl[2])
        .mul(&b_ctrl[3])
        .mul(&b_ctrl[4]);
    let broken_face_control_err = prod_broken.sub(&eye2).frob();

    CubeQ8BianchiReport {
        vertices: 8,
        edges: 12,
        faces: 6,
        b1: 5,
        euler_characteristic: 2,
        q8_closure_pairs: closure_pairs,
        max_unitarity_err,
        max_det_err,
        max_face_gauge_inv_err,
        max_bianchi_err,
        broken_face_control_err,
    }
}

struct K4GapRow {
    g_sq: f64,
    e0: f64,
    e1: f64,
    glueball_gap: f64,
    e0_residual: f64,
    e1_residual: f64,
    mean_plaquette: f64,
    face_symmetry_spread: f64,
}

struct TetrahedronK4Q8Report {
    vertices: usize,
    edges: usize,
    faces: usize,
    b1: usize,
    hilbert_dim: usize,
    physical_v4_sector_dim: usize,
    max_bianchi_err: f64,
    broken_face_control_err: f64,
    max_vertex_gauge_inv_err: f64,
    dt: f64,
    n_steps: usize,
    unitarity_err: f64,
    reversal_err: f64,
    max_gauss_comm_err: f64,
    trotter_face_symmetry_spread: f64,
    entanglement_max: f64,
    decoupled_control_entanglement_max: f64,
    plaq_mean_t0: f64,
    plaq_mean_min: f64,
    plaq_mean_max: f64,
    gap_sweep: Vec<K4GapRow>,
}

fn q8_cayley_laplacian() -> Vec<f64> {
    // Conjugacy-closed generating set S = {+-i, +-j, +-k} = {2, 3, 4, 5, 6, 7}
    let mut h = vec![0.0_f64; 64];
    for g in 0..8 {
        h[g * 8 + g] = 6.0;
        for s in 2..8 {
            let sg = q8_mul(s, g);
            h[sg * 8 + g] -= 1.0;
        }
    }
    h
}

/// Applies the exact 1-edge Q_8 electric unitary `exp(-i tau H_E(e))` on the 512d maximal-tree
/// Hilbert space |a, b, c> for all 6 edges of K_4 (3 tree edges e0,e1,e2 + 3 co-tree edges e3,e4,e5).
/// Because the generating set S = {+-i, +-j, +-k} is conjugacy-closed, all 6 edge operators
/// pairwise commute and preserve exact S_4 tetrahedral symmetry.
fn apply_k4_edge_unitary(psi: &[C64], u8: &MatC, edge_idx: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; 512];
    match edge_idx {
        // Co-tree edge e3: (a, b, c) -> (s a, b, c)
        3 => {
            for a in 0..8 {
                for b in 0..8 {
                    for c in 0..8 {
                        let amp = psi[(a << 6) | (b << 3) | c];
                        if amp.re == 0.0 && amp.im == 0.0 {
                            continue;
                        }
                        for a2 in 0..8 {
                            let dst = (a2 << 6) | (b << 3) | c;
                            out[dst] = out[dst].add(u8.get(a2, a).mul(amp));
                        }
                    }
                }
            }
        }
        // Co-tree edge e4: (a, b, c) -> (a, s b, c)
        4 => {
            for a in 0..8 {
                for b in 0..8 {
                    for c in 0..8 {
                        let amp = psi[(a << 6) | (b << 3) | c];
                        if amp.re == 0.0 && amp.im == 0.0 {
                            continue;
                        }
                        for b2 in 0..8 {
                            let dst = (a << 6) | (b2 << 3) | c;
                            out[dst] = out[dst].add(u8.get(b2, b).mul(amp));
                        }
                    }
                }
            }
        }
        // Co-tree edge e5: (a, b, c) -> (a, b, s c)
        5 => {
            for a in 0..8 {
                for b in 0..8 {
                    for c in 0..8 {
                        let amp = psi[(a << 6) | (b << 3) | c];
                        if amp.re == 0.0 && amp.im == 0.0 {
                            continue;
                        }
                        for c2 in 0..8 {
                            let dst = (a << 6) | (b << 3) | c2;
                            out[dst] = out[dst].add(u8.get(c2, c).mul(amp));
                        }
                    }
                }
            }
        }
        // Tree edge e0 = (0->1): orbits (g, b, g * x), g -> s g sends (a, b, c) -> (s a, b, s c)
        0 => {
            for b in 0..8 {
                for x in 0..8 {
                    for g in 0..8 {
                        let src = (g << 6) | (b << 3) | q8_mul(g, x);
                        let amp = psi[src];
                        if amp.re == 0.0 && amp.im == 0.0 {
                            continue;
                        }
                        for g2 in 0..8 {
                            let dst = (g2 << 6) | (b << 3) | q8_mul(g2, x);
                            out[dst] = out[dst].add(u8.get(g2, g).mul(amp));
                        }
                    }
                }
            }
        }
        // Tree edge e1 = (0->2): orbits (x * g^-1, g, c), g -> s g sends (a, b, c) -> (a s^-1, s b, c)
        1 => {
            for x in 0..8 {
                for c in 0..8 {
                    for g in 0..8 {
                        let src = (q8_mul(x, q8_inv(g)) << 6) | (g << 3) | c;
                        let amp = psi[src];
                        if amp.re == 0.0 && amp.im == 0.0 {
                            continue;
                        }
                        for g2 in 0..8 {
                            let dst = (q8_mul(x, q8_inv(g2)) << 6) | (g2 << 3) | c;
                            out[dst] = out[dst].add(u8.get(g2, g).mul(amp));
                        }
                    }
                }
            }
        }
        // Tree edge e2 = (0->3): orbits (a, g^-1, x * g^-1), g -> s g sends (a, b, c) -> (a, b s^-1, c s^-1)
        _ => {
            for a in 0..8 {
                for x in 0..8 {
                    for g in 0..8 {
                        let gi = q8_inv(g);
                        let src = (a << 6) | (gi << 3) | q8_mul(x, gi);
                        let amp = psi[src];
                        if amp.re == 0.0 && amp.im == 0.0 {
                            continue;
                        }
                        for g2 in 0..8 {
                            let g2i = q8_inv(g2);
                            let dst = (a << 6) | (g2i << 3) | q8_mul(x, g2i);
                            out[dst] = out[dst].add(u8.get(g2, g).mul(amp));
                        }
                    }
                }
            }
        }
    }
    out
}

fn k4_faces_re_tr_half(a: usize, b: usize, c: usize) -> [f64; 4] {
    let w3 = q8_mul(q8_mul(c, q8_inv(b)), q8_inv(a));
    [
        0.5 * q8_re_trace(a),
        0.5 * q8_re_trace(b),
        0.5 * q8_re_trace(q8_inv(c)),
        0.5 * q8_re_trace(w3),
    ]
}

fn k4_plaq_sum_re_tr_half(a: usize, b: usize, c: usize) -> f64 {
    let f = k4_faces_re_tr_half(a, b, c);
    f[0] + f[1] + f[2] + f[3]
}

fn k4_entropy_a_vs_bc(psi: &[C64]) -> f64 {
    let mut rho = MatC::zeros(8);
    for a1 in 0..8 {
        for a2 in 0..8 {
            let mut s = C64::ZERO;
            for bc in 0..64 {
                let v1 = psi[(a1 << 6) | bc];
                let v2 = psi[(a2 << 6) | bc];
                s = s.add(v1.mul(v2.conj()));
            }
            rho.set(a1, a2, s);
        }
    }
    hermitian_psd_entropy(&rho)
}

fn run_tetrahedron_k4_q8(smoke: bool) -> TetrahedronK4Q8Report {
    let mats: Vec<MatC> = (0..8).map(q8_mat).collect();
    let eye2 = MatC::eye(2);

    // 1. Exact 3D non-Abelian Bianchi identity on unfixed 6-edge K_4 + local vertex gauge invariance
    // Edges: 0:(0,1), 1:(0,2), 2:(0,3), 3:(1,2), 4:(2,3), 5:(1,3)
    const K4_EDGES: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (2, 3), (1, 3)];
    let k4_based = |l: &[MatC; 6]| -> [MatC; 4] {
        [
            l[0].mul(&l[3]).mul(&l[1].dag()),
            l[1].mul(&l[4]).mul(&l[2].dag()),
            l[2].mul(&l[5].dag()).mul(&l[0].dag()),
            l[0].mul(&l[5])
                .mul(&l[4].dag())
                .mul(&l[3].dag())
                .mul(&l[0].dag()),
        ]
    };
    let mut max_bianchi_err = 0.0_f64;
    let mut max_vertex_gauge_inv_err = 0.0_f64;
    let k4_cfgs: [[usize; 6]; 4] = [
        [2, 4, 6, 3, 5, 7],
        [4, 6, 2, 7, 1, 5],
        [0, 0, 0, 2, 4, 6],
        [5, 7, 3, 2, 6, 4],
    ];
    let k4_gauges: [[usize; 4]; 3] = [[2, 4, 6, 3], [5, 7, 1, 2], [6, 3, 5, 4]];
    for cfg in &k4_cfgs {
        let l: [MatC; 6] = std::array::from_fn(|e| mats[cfg[e]].clone());
        let b = k4_based(&l);
        let prod = b[0].mul(&b[1]).mul(&b[2]).mul(&b[3]);
        max_bianchi_err = max_bianchi_err.max(prod.sub(&eye2).frob());
        for gcfg in &k4_gauges {
            let lg: [MatC; 6] = std::array::from_fn(|e| {
                let (u, v) = K4_EDGES[e];
                mats[gcfg[u]].mul(&l[e]).mul(&mats[gcfg[v]].dag())
            });
            let bg = k4_based(&lg);
            for f in 0..4 {
                let diff = bg[f].trace().sub(b[f].trace());
                max_vertex_gauge_inv_err = max_vertex_gauge_inv_err.max(diff.norm_sq().sqrt());
            }
        }
    }
    // Broken-face control: (a=i, b=j, c=1) omitting 4th face gives i*j*1 = k != I_2
    let l_ctrl: [MatC; 6] = [
        mats[0].clone(),
        mats[0].clone(),
        mats[0].clone(),
        mats[2].clone(),
        mats[4].clone(),
        mats[0].clone(),
    ];
    let b_ctrl = k4_based(&l_ctrl);
    let broken_face_control_err = b_ctrl[0].mul(&b_ctrl[1]).mul(&b_ctrl[2]).sub(&eye2).frob();

    // Count exact V_4-invariant physical sector dim on Q_8^3 (conjugation orbits)
    let mut seen_orbit = vec![false; 512];
    let mut physical_v4_sector_dim = 0usize;
    for a in 0..8 {
        for b in 0..8 {
            for c in 0..8 {
                let idx = (a << 6) | (b << 3) | c;
                if seen_orbit[idx] {
                    continue;
                }
                physical_v4_sector_dim += 1;
                for g in 0..8 {
                    let gi = q8_inv(g);
                    let a2 = q8_mul(q8_mul(g, a), gi);
                    let b2 = q8_mul(q8_mul(g, b), gi);
                    let c2 = q8_mul(q8_mul(g, c), gi);
                    seen_orbit[(a2 << 6) | (b2 << 3) | c2] = true;
                }
            }
        }
    }

    // 2. Sparse Trotter unitary evolution on dim = 512
    let h_e8 = q8_cayley_laplacian();
    let (e_vals8, e_vecs8) = jacobi_sym_eigen(&h_e8, 8);
    let dt = 0.25_f64;
    let n_steps = if smoke { 8usize } else { 20usize };
    let g_sq_qca = 1.0_f64;

    let u_e_half = exp_neg_i_from_eigen(&e_vals8, &e_vecs8, 8, 0.5 * g_sq_qca * 0.5 * dt);
    let u_e_half_rev = exp_neg_i_from_eigen(&e_vals8, &e_vecs8, 8, -0.5 * g_sq_qca * 0.5 * dt);

    let apply_all_6_edges = |psi: &[C64], u_e: &MatC| -> Vec<C64> {
        let mut s = psi.to_vec();
        for edge_idx in 0..6 {
            s = apply_k4_edge_unitary(&s, u_e, edge_idx);
        }
        s
    };

    let step_trotter = |psi: &[C64], u_e: &MatC, beta: f64, step_dt: f64| -> Vec<C64> {
        let mut mid = apply_all_6_edges(psi, u_e);
        if beta != 0.0 {
            for a in 0..8 {
                for b in 0..8 {
                    for c in 0..8 {
                        let idx = (a << 6) | (b << 3) | c;
                        let e_b = -beta * k4_plaq_sum_re_tr_half(a, b, c);
                        mid[idx] = mid[idx].mul(C64::exp_i(-e_b * step_dt));
                    }
                }
            }
        }
        apply_all_6_edges(&mid, u_e)
    };

    let apply_global_q8 = |psi: &[C64], g: usize| -> Vec<C64> {
        let gi = q8_inv(g);
        let mut out = vec![C64::ZERO; 512];
        for a in 0..8 {
            let a2 = q8_mul(q8_mul(g, a), gi);
            for b in 0..8 {
                let b2 = q8_mul(q8_mul(g, b), gi);
                for c in 0..8 {
                    let c2 = q8_mul(q8_mul(g, c), gi);
                    out[(a2 << 6) | (b2 << 3) | c2] = psi[(a << 6) | (b << 3) | c];
                }
            }
        }
        out
    };

    // Initial strong-coupling electric-vacuum product state |vac_E> = |+> x |+> x |+>
    // (exact zero entanglement, G_0-invariant, S_4-symmetric, stationary under beta = 0 control)
    let inv_sqrt_512 = 1.0 / (512.0_f64).sqrt();
    let psi0 = vec![C64::from_re(inv_sqrt_512); 512];

    let mut psi = psi0.clone();
    let mut psi_dec = psi0.clone();
    let mut unitarity_err = 0.0_f64;
    let mut entanglement_max = 0.0_f64;
    let mut decoupled_control_entanglement_max = 0.0_f64;
    let mut trotter_face_symmetry_spread = 0.0_f64;

    let face_means_psi = |st: &[C64]| -> [f64; 4] {
        let mut acc = [0.0_f64; 4];
        for a in 0..8 {
            for b in 0..8 {
                for c in 0..8 {
                    let p = st[(a << 6) | (b << 3) | c].norm_sq();
                    let f = k4_faces_re_tr_half(a, b, c);
                    for k in 0..4 {
                        acc[k] += p * f[k];
                    }
                }
            }
        }
        acc
    };

    let f0 = face_means_psi(&psi0);
    let plaq_mean_t0 = 0.25 * (f0[0] + f0[1] + f0[2] + f0[3]);
    let mut plaq_mean_min = plaq_mean_t0;
    let mut plaq_mean_max = plaq_mean_t0;

    for _step in 0..n_steps {
        psi = step_trotter(&psi, &u_e_half, 1.0 / g_sq_qca, dt);
        psi_dec = step_trotter(&psi_dec, &u_e_half, 0.0, dt);
        unitarity_err = unitarity_err.max((vec_norm_c(&psi) - 1.0).abs());
        unitarity_err = unitarity_err.max((vec_norm_c(&psi_dec) - 1.0).abs());
        let fm = face_means_psi(&psi);
        let f_min = fm.iter().cloned().fold(f64::INFINITY, f64::min);
        let f_max = fm.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        trotter_face_symmetry_spread = trotter_face_symmetry_spread.max(f_max - f_min);
        let mp = 0.25 * (fm[0] + fm[1] + fm[2] + fm[3]);
        plaq_mean_min = plaq_mean_min.min(mp);
        plaq_mean_max = plaq_mean_max.max(mp);
        entanglement_max = entanglement_max.max(k4_entropy_a_vs_bc(&psi));
        decoupled_control_entanglement_max =
            decoupled_control_entanglement_max.max(k4_entropy_a_vs_bc(&psi_dec));
    }

    // Exact time reversal check
    let mut psi_rev = psi.clone();
    for _step in 0..n_steps {
        psi_rev = step_trotter(&psi_rev, &u_e_half_rev, 1.0 / g_sq_qca, -dt);
    }
    let reversal_err = vec_diff_norm_c(&psi_rev, &psi0);

    // Exact Gauss commutation [U, G_g] = 0 on deterministic non-singlet probe across all 8 g in Q_8
    let mut probe = vec![C64::ZERO; 512];
    for idx in 0..512 {
        let th = 0.13 * (idx as f64) + 0.07 * ((idx % 17) as f64);
        probe[idx] = C64::new(th.cos(), 0.5 * th.sin());
    }
    let pn = vec_norm_c(&probe);
    for z in &mut probe {
        *z = z.scale(1.0 / pn);
    }
    let u_probe = step_trotter(&probe, &u_e_half, 1.0 / g_sq_qca, dt);
    unitarity_err = unitarity_err.max((vec_norm_c(&u_probe) - 1.0).abs());
    let mut max_gauss_comm_err = 0.0_f64;
    for g in 0..8 {
        let lhs = step_trotter(&apply_global_q8(&probe, g), &u_e_half, 1.0 / g_sq_qca, dt);
        let rhs = apply_global_q8(&u_probe, g);
        max_gauss_comm_err = max_gauss_comm_err.max(vec_diff_norm_c(&lhs, &rhs));
    }

    // 3. Exact 3D glueball mass gap via Lanczos in the G_0-invariant physical sector (all 6 edges!)
    let g_list: &[f64] = if smoke {
        &[1.0, 2.0]
    } else {
        &[0.5, 1.0, 2.0, 4.0]
    };
    let mut v_seed = vec![0.0_f64; 512];
    for a in 0..8 {
        for b in 0..8 {
            for c in 0..8 {
                let idx = (a << 6) | (b << 3) | c;
                let pb = k4_plaq_sum_re_tr_half(a, b, c);
                v_seed[idx] = 1.0 + 0.37 * pb + 0.19 * q8_re_trace(a) + 0.11 * q8_re_trace(b);
            }
        }
    }
    // Symmetrize seed explicitly under all G_g so Lanczos stays strictly in physical glueball sector
    let mut v_phys_seed = vec![0.0_f64; 512];
    for a in 0..8 {
        for b in 0..8 {
            for c in 0..8 {
                let mut acc = 0.0_f64;
                for g in 0..8 {
                    let gi = q8_inv(g);
                    let a2 = q8_mul(q8_mul(g, a), gi);
                    let b2 = q8_mul(q8_mul(g, b), gi);
                    let c2 = q8_mul(q8_mul(g, c), gi);
                    acc += v_seed[(a2 << 6) | (b2 << 3) | c2];
                }
                v_phys_seed[(a << 6) | (b << 3) | c] = acc / 8.0;
            }
        }
    }

    let mut gap_sweep = Vec::new();
    for &g_sq in g_list {
        let c_e = 0.5 * g_sq;
        let beta = 1.0 / g_sq;
        let (e0, e1, res0, res1, v0) = lanczos_lowest_two(512, 90, &v_phys_seed, |x| {
            let mut y = vec![0.0_f64; 512];
            for a in 0..8 {
                for b in 0..8 {
                    for c in 0..8 {
                        let idx = (a << 6) | (b << 3) | c;
                        let val = x[idx];
                        // 6 edges (3 tree + 3 co-tree) x 6 Cayley neighbors = 36
                        let diag = c_e * 36.0 - beta * k4_plaq_sum_re_tr_half(a, b, c);
                        y[idx] += diag * val;
                        for s in 2..8 {
                            let si = q8_inv(s);
                            // Co-tree edges e3, e4, e5
                            y[(q8_mul(s, a) << 6) | (b << 3) | c] -= c_e * val;
                            y[(a << 6) | (q8_mul(s, b) << 3) | c] -= c_e * val;
                            y[(a << 6) | (b << 3) | q8_mul(s, c)] -= c_e * val;
                            // Gauss-law-induced tree edges e0, e1, e2
                            y[(q8_mul(s, a) << 6) | (b << 3) | q8_mul(s, c)] -= c_e * val;
                            y[(q8_mul(a, si) << 6) | (q8_mul(s, b) << 3) | c] -= c_e * val;
                            y[(a << 6) | (q8_mul(b, si) << 3) | q8_mul(c, si)] -= c_e * val;
                        }
                    }
                }
            }
            y
        });
        let mut f_gs = [0.0_f64; 4];
        for a in 0..8 {
            for b in 0..8 {
                for c in 0..8 {
                    let p = v0[(a << 6) | (b << 3) | c].powi(2);
                    let f = k4_faces_re_tr_half(a, b, c);
                    for k in 0..4 {
                        f_gs[k] += p * f[k];
                    }
                }
            }
        }
        let f_min = f_gs.iter().cloned().fold(f64::INFINITY, f64::min);
        let f_max = f_gs.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let mp_gs = 0.25 * (f_gs[0] + f_gs[1] + f_gs[2] + f_gs[3]);
        gap_sweep.push(K4GapRow {
            g_sq,
            e0,
            e1,
            glueball_gap: e1 - e0,
            e0_residual: res0,
            e1_residual: res1,
            mean_plaquette: mp_gs,
            face_symmetry_spread: f_max - f_min,
        });
    }

    TetrahedronK4Q8Report {
        vertices: 4,
        edges: 6,
        faces: 4,
        b1: 3,
        hilbert_dim: 512,
        physical_v4_sector_dim,
        max_bianchi_err,
        broken_face_control_err,
        max_vertex_gauge_inv_err,
        dt,
        n_steps,
        unitarity_err,
        reversal_err,
        max_gauss_comm_err,
        trotter_face_symmetry_spread,
        entanglement_max,
        decoupled_control_entanglement_max,
        plaq_mean_t0,
        plaq_mean_min,
        plaq_mean_max,
        gap_sweep,
    }
}

// =================================================================================================
// PART 2: EXACT SU(2) j in {0, 1/2} SPIN-NETWORK QCA ON 3D CUBE Q_3 (32d) & 4D 5-CELL K_5 (140d)
// =================================================================================================

#[inline]
fn eps2(a: usize, b: usize) -> f64 {
    match (a, b) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

/// Evaluate exact orthonormal SU(2) singlet intertwiner tensor at a vertex of valence <= 4.
/// `active_vals` holds the spin-1/2 indices (in {0, 1}) of the active (j = 1/2) incident slots
/// in increasing slot order.
fn eval_intertwiner(active_vals: &[usize], iota: usize) -> f64 {
    match active_vals.len() {
        0 => 1.0,
        2 => {
            let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
            inv_s2 * eps2(active_vals[0], active_vals[1])
        }
        4 => {
            let (a, b, c, d) = (active_vals[0], active_vals[1], active_vals[2], active_vals[3]);
            if iota == 0 {
                0.5 * eps2(a, b) * eps2(c, d)
            } else {
                let norm = 1.0 / (2.0 * 3.0_f64.sqrt());
                norm * (2.0 * eps2(a, d) * eps2(b, c) + eps2(a, b) * eps2(c, d))
            }
        }
        _ => 0.0,
    }
}

/// Exact single-vertex SU(2) Haar-integral contraction factor `M_x(iota', iota)` when a plaquette
/// enters through incident slot `slot_in` and leaves through `slot_out`.
/// `deg` is the vertex valence (3 on Q_3, 4 on K_5). `old_active` and `new_active` are bitmasks
/// over the `deg` incident slots (where `slot_in` and `slot_out` toggle and all other slots match).
fn vertex_plaq_factor(
    deg: usize,
    old_mask: usize,
    new_mask: usize,
    slot_in: usize,
    slot_out: usize,
    iota_old: usize,
    iota_new: usize,
) -> f64 {
    let mut old_slots = Vec::new();
    let mut new_slots = Vec::new();
    for s in 0..deg {
        if ((old_mask >> s) & 1) == 1 {
            old_slots.push(s);
        }
        if ((new_mask >> s) & 1) == 1 {
            new_slots.push(s);
        }
    }
    let mut ext_slots = Vec::new();
    for s in 0..deg {
        if s != slot_in && s != slot_out && ((old_mask >> s) & 1) == 1 {
            ext_slots.push(s);
        }
    }
    let in_was_half = ((old_mask >> slot_in) & 1) == 1;
    let out_was_half = ((old_mask >> slot_out) & 1) == 1;

    let mut total = 0.0_f64;
    let ext_count = ext_slots.len();
    for ext_bits in 0..(1usize << ext_count) {
        let mut ext_val = [0usize; 4];
        for (idx, &s) in ext_slots.iter().enumerate() {
            ext_val[s] = (ext_bits >> idx) & 1;
        }
        for w_in in 0..2usize {
            for w_out in 0..2usize {
                let ew = eps2(w_in, w_out);
                if ew == 0.0 {
                    continue;
                }
                for a_in in 0..2usize {
                    let prop_in = if in_was_half {
                        eps2(a_in, w_in)
                    } else if a_in == w_in {
                        1.0
                    } else {
                        0.0
                    };
                    if prop_in == 0.0 {
                        continue;
                    }
                    for a_out in 0..2usize {
                        let prop_out = if out_was_half {
                            eps2(a_out, w_out)
                        } else if a_out == w_out {
                            1.0
                        } else {
                            0.0
                        };
                        if prop_out == 0.0 {
                            continue;
                        }
                        let mut old_vals = Vec::with_capacity(old_slots.len());
                        for &s in &old_slots {
                            let val = if s == slot_in {
                                a_in
                            } else if s == slot_out {
                                a_out
                            } else {
                                ext_val[s]
                            };
                            old_vals.push(val);
                        }
                        let mut new_vals = Vec::with_capacity(new_slots.len());
                        for &s in &new_slots {
                            let val = if s == slot_in {
                                a_in
                            } else if s == slot_out {
                                a_out
                            } else {
                                ext_val[s]
                            };
                            new_vals.push(val);
                        }
                        let t_old = eval_intertwiner(&old_vals, iota_old);
                        let t_new = eval_intertwiner(&new_vals, iota_new);
                        total += ew * prop_in * prop_out * t_new * t_old;
                    }
                }
            }
        }
    }
    total
}

#[derive(Clone, Debug, PartialEq, Eq, Hash)]
struct SpinNetState {
    edge_mask: usize,
    iotas: Vec<usize>,
}

struct SpinNetGraph {
    num_v: usize,
    edges: Vec<(usize, usize)>,
    // Each face is a cyclic list of `(vertex, outgoing_edge_idx, is_forward)`
    faces: Vec<Vec<(usize, usize, bool)>>,
    // Incident edges per vertex in canonical increasing edge-index order
    inc_edges: Vec<Vec<usize>>,
}

impl SpinNetGraph {
    fn new(
        num_v: usize,
        edges: Vec<(usize, usize)>,
        faces: Vec<Vec<(usize, usize, bool)>>,
    ) -> Self {
        let mut inc_edges = vec![Vec::new(); num_v];
        for (ei, &(u, v)) in edges.iter().enumerate() {
            inc_edges[u].push(ei);
            inc_edges[v].push(ei);
        }
        SpinNetGraph {
            num_v,
            edges,
            faces,
            inc_edges,
        }
    }

    fn slot_of(&self, v: usize, edge_idx: usize) -> usize {
        self.inc_edges[v]
            .iter()
            .position(|&e| e == edge_idx)
            .expect("edge must be incident to vertex")
    }

    fn vertex_local_mask(&self, v: usize, edge_mask: usize) -> usize {
        let mut m = 0usize;
        for (slot, &ei) in self.inc_edges[v].iter().enumerate() {
            if ((edge_mask >> ei) & 1) == 1 {
                m |= 1 << slot;
            }
        }
        m
    }

    fn enumerate_basis(&self) -> (Vec<SpinNetState>, HashMap<SpinNetState, usize>, [usize; 6]) {
        let mut basis = Vec::new();
        let mut strata_k4 = [0usize; 6];
        let num_e = self.edges.len();
        for mask in 0..(1usize << num_e) {
            let mut mults = Vec::with_capacity(self.num_v);
            let mut valid = true;
            let mut k4 = 0usize;
            for v in 0..self.num_v {
                let d = self.vertex_local_mask(v, mask).count_ones() as usize;
                let m = match d {
                    0 | 2 => 1,
                    4 => {
                        k4 += 1;
                        2
                    }
                    _ => 0,
                };
                if m == 0 {
                    valid = false;
                    break;
                }
                mults.push(m);
            }
            if !valid {
                continue;
            }
            if k4 < strata_k4.len() {
                strata_k4[k4] += 1;
            }
            let total_i: usize = mults.iter().product();
            for code in 0..total_i {
                let mut rem = code;
                let mut iotas = vec![0usize; self.num_v];
                for v in 0..self.num_v {
                    iotas[v] = rem % mults[v];
                    rem /= mults[v];
                }
                basis.push(SpinNetState {
                    edge_mask: mask,
                    iotas,
                });
            }
        }
        let mut index = HashMap::with_capacity(basis.len());
        for (i, st) in basis.iter().enumerate() {
            index.insert(st.clone(), i);
        }
        (basis, index, strata_k4)
    }

    /// Build exact real symmetric `dim x dim` plaquette matrix `W_f` for face `face_idx`.
    fn build_plaquette_matrix(
        &self,
        basis: &[SpinNetState],
        index: &HashMap<SpinNetState, usize>,
        face_idx: usize,
    ) -> Vec<f64> {
        let dim = basis.len();
        let mut mat = vec![0.0_f64; dim * dim];
        let face = &self.faces[face_idx];
        let loop_len = face.len();
        let mut flip_mask = 0usize;
        let mut fwd_count = 0usize;
        for &(_v, ei, is_fwd) in face {
            flip_mask ^= 1usize << ei;
            if is_fwd {
                fwd_count += 1;
            }
        }
        let overall_sign = if fwd_count % 2 == 0 { 1.0_f64 } else { -1.0_f64 };
        let edge_haar = (std::f64::consts::FRAC_1_SQRT_2).powi(loop_len as i32);

        // Precompute vertex `(v, slot_in, slot_out)` along the loop
        let mut loop_verts = Vec::with_capacity(loop_len);
        for m in 0..loop_len {
            let prev_m = (m + loop_len - 1) % loop_len;
            let v = face[m].0;
            let e_in = face[prev_m].1;
            let e_out = face[m].1;
            let s_in = self.slot_of(v, e_in);
            let s_out = self.slot_of(v, e_out);
            loop_verts.push((v, s_in, s_out));
        }

        for (col, st_old) in basis.iter().enumerate() {
            let new_mask = st_old.edge_mask ^ flip_mask;
            // Determine valid intertwiner multiplicities at each loop vertex for `new_mask`
            let mut mults = Vec::with_capacity(loop_len);
            let mut valid = true;
            for &(v, _, _) in &loop_verts {
                let d_new = self.vertex_local_mask(v, new_mask).count_ones() as usize;
                let m = match d_new {
                    0 | 2 => 1,
                    4 => 2,
                    _ => 0,
                };
                if m == 0 {
                    valid = false;
                    break;
                }
                mults.push(m);
            }
            if !valid {
                continue;
            }
            let combos: usize = mults.iter().product();
            for code in 0..combos {
                let mut rem = code;
                let mut new_iotas = st_old.iotas.clone();
                let mut amp = overall_sign * edge_haar;
                for (lv_idx, &(v, s_in, s_out)) in loop_verts.iter().enumerate() {
                    let iota_new = rem % mults[lv_idx];
                    rem /= mults[lv_idx];
                    new_iotas[v] = iota_new;
                    let deg = self.inc_edges[v].len();
                    let old_v_mask = self.vertex_local_mask(v, st_old.edge_mask);
                    let new_v_mask = self.vertex_local_mask(v, new_mask);
                    let vf = vertex_plaq_factor(
                        deg,
                        old_v_mask,
                        new_v_mask,
                        s_in,
                        s_out,
                        st_old.iotas[v],
                        iota_new,
                    );
                    amp *= vf;
                    if amp == 0.0 {
                        break;
                    }
                }
                if amp.abs() > 1e-15 {
                    let target = SpinNetState {
                        edge_mask: new_mask,
                        iotas: new_iotas,
                    };
                    let row = *index
                        .get(&target)
                        .expect("plaquette action must remain inside physical spin-network basis");
                    mat[row * dim + col] += amp;
                }
            }
        }
        mat
    }
}

struct SpinNetSweepRow {
    g_sq: f64,
    e0: f64,
    e1: f64,
    glueball_gap: f64,
    mean_plaquette: f64,
    face_symmetry_spread: f64,
    unitarity_err: f64,
    reversal_err: f64,
    max_entanglement: f64,
    decoupled_entanglement: f64,
}

struct SpinNetQcaReport {
    name: &'static str,
    vertices: usize,
    edges: usize,
    faces: usize,
    b1: usize,
    dim_phys: usize,
    strata_k4: [usize; 6],
    intertwiner_orthonorm_err: f64,
    max_plaq_hermiticity_err: f64,
    rows: Vec<SpinNetSweepRow>,
}

fn check_4valent_intertwiner_orthonorm() -> f64 {
    let mut g00 = 0.0_f64;
    let mut g01 = 0.0_f64;
    let mut g11 = 0.0_f64;
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    let v0 = eval_intertwiner(&[a, b, c, d], 0);
                    let v1 = eval_intertwiner(&[a, b, c, d], 1);
                    g00 += v0 * v0;
                    g01 += v0 * v1;
                    g11 += v1 * v1;
                }
            }
        }
    }
    (g00 - 1.0).abs().max(g01.abs()).max((g11 - 1.0).abs())
}

fn spin_net_bipartition_entropy(
    basis: &[SpinNetState],
    psi: &[C64],
    a_edge_mask: usize,
    a_vertices: &[usize],
) -> f64 {
    let mut a_keys: HashMap<(usize, Vec<usize>), usize> = HashMap::new();
    let mut b_keys: HashMap<(usize, Vec<usize>), usize> = HashMap::new();
    let mut pairs: Vec<(usize, usize, C64)> = Vec::with_capacity(basis.len());

    let num_v = basis[0].iotas.len();
    let mut is_a_v = vec![false; num_v];
    for &v in a_vertices {
        is_a_v[v] = true;
    }

    for (idx, st) in basis.iter().enumerate() {
        let amp = psi[idx];
        let a_em = st.edge_mask & a_edge_mask;
        let b_em = st.edge_mask & !a_edge_mask;
        let a_io: Vec<usize> = (0..num_v)
            .filter(|&v| is_a_v[v])
            .map(|v| st.iotas[v])
            .collect();
        let b_io: Vec<usize> = (0..num_v)
            .filter(|&v| !is_a_v[v])
            .map(|v| st.iotas[v])
            .collect();
        let next_a = a_keys.len();
        let ia = *a_keys.entry((a_em, a_io)).or_insert(next_a);
        let next_b = b_keys.len();
        let ib = *b_keys.entry((b_em, b_io)).or_insert(next_b);
        pairs.push((ia, ib, amp));
    }
    let na = a_keys.len();
    let nb = b_keys.len();
    // Build smaller reduced density matrix (na x na)
    let mut m_mat = vec![C64::ZERO; na * nb];
    for (ia, ib, amp) in pairs {
        m_mat[ia * nb + ib] = m_mat[ia * nb + ib].add(amp);
    }
    let mut rho_a = MatC::zeros(na);
    for i in 0..na {
        for j in 0..na {
            let mut s = C64::ZERO;
            for k in 0..nb {
                s = s.add(m_mat[i * nb + k].mul(m_mat[j * nb + k].conj()));
            }
            rho_a.set(i, j, s);
        }
    }
    hermitian_psd_entropy(&rho_a)
}

fn run_spin_network_qca(
    name: &'static str,
    graph: &SpinNetGraph,
    a_edge_mask: usize,
    a_vertices: &[usize],
    smoke: bool,
) -> SpinNetQcaReport {
    let intertwiner_orthonorm_err = check_4valent_intertwiner_orthonorm();
    let (basis, index, strata_k4) = graph.enumerate_basis();
    let dim = basis.len();
    let num_f = graph.faces.len();

    let mut w_mats: Vec<Vec<f64>> = Vec::with_capacity(num_f);
    let mut max_plaq_hermiticity_err = 0.0_f64;
    let mut w_sum = vec![0.0_f64; dim * dim];
    for f in 0..num_f {
        let wf = graph.build_plaquette_matrix(&basis, &index, f);
        let mut herr_sq = 0.0_f64;
        for i in 0..dim {
            for j in 0..dim {
                let d = wf[i * dim + j] - wf[j * dim + i];
                herr_sq += d * d;
                w_sum[i * dim + j] += wf[i * dim + j];
            }
        }
        max_plaq_hermiticity_err = max_plaq_hermiticity_err.max(herr_sq.sqrt());
        w_mats.push(wf);
    }

    // Electric Casimir diagonal: (3/4) * (# j=1/2 edges)
    let e_diag: Vec<f64> = basis
        .iter()
        .map(|st| 0.75 * (st.edge_mask.count_ones() as f64))
        .collect();

    // Vacuum state |0> (edge_mask == 0)
    let vac_idx = basis
        .iter()
        .position(|st| st.edge_mask == 0)
        .expect("vacuum state must exist");
    let mut psi_vac = vec![C64::ZERO; dim];
    psi_vac[vac_idx] = C64::ONE;

    let g_list: &[f64] = if smoke {
        &[1.0, 2.0]
    } else {
        &[0.5, 1.0, 1.5, 2.0, 4.0]
    };

    let mut rows = Vec::new();
    for &g_sq in g_list {
        let mut h = vec![0.0_f64; dim * dim];
        for i in 0..dim {
            for j in 0..dim {
                h[i * dim + j] = -(1.0 / g_sq) * w_sum[i * dim + j];
            }
            h[i * dim + i] += 0.5 * g_sq * e_diag[i];
        }
        let (evals, evecs) = jacobi_sym_eigen(&h, dim);
        let e0 = evals[0];
        let e1 = evals[1];

        // Ground-state expectation of every individual plaquette W_f
        let gs: Vec<f64> = (0..dim).map(|i| evecs[i * dim]).collect();
        let mut w_exps = Vec::with_capacity(num_f);
        for wf in &w_mats {
            let mut s = 0.0_f64;
            for i in 0..dim {
                let gi = gs[i];
                for j in 0..dim {
                    s += gi * wf[i * dim + j] * gs[j];
                }
            }
            w_exps.push(s);
        }
        let mean_plaquette = w_exps.iter().sum::<f64>() / (num_f as f64);
        let face_symmetry_spread = w_exps
            .iter()
            .map(|&x| (x - w_exps[0]).abs())
            .fold(0.0_f64, f64::max);

        // Exact unitary matrix check at t = 0.5
        let t_check = 0.5_f64;
        let u_mat = exp_neg_i_from_eigen(&evals, &evecs, dim, t_check);
        let eye_d = MatC::eye(dim);
        let unitarity_err = u_mat.dag().mul(&u_mat).sub(&eye_d).frob();
        let u_rev = exp_neg_i_from_eigen(&evals, &evecs, dim, -t_check);
        let psi_fwd = u_mat.mul_vec(&psi_vac);
        let psi_back = u_rev.mul_vec(&psi_fwd);
        let reversal_err = vec_diff_norm_c(&psi_back, &psi_vac);

        // Time evolution from |0> measuring multi-face bipartition entanglement vs 1/g^2 = 0 control
        let mut max_entanglement = 0.0_f64;
        let t_samples = if smoke { 6usize } else { 12usize };
        for step in 1..=t_samples {
            let t = 0.25 * (step as f64);
            let psi_t = apply_exp_neg_i_vec(&evals, &evecs, dim, t, &psi_vac);
            let s_vn = spin_net_bipartition_entropy(&basis, &psi_t, a_edge_mask, a_vertices);
            max_entanglement = max_entanglement.max(s_vn);
        }

        // Decoupled control (1/g^2 = 0 => H_B = 0, H = H_E diagonal)
        let mut psi_dec = vec![C64::ZERO; dim];
        for i in 0..dim {
            psi_dec[i] = psi_vac[i].mul(C64::exp_i(-0.5 * g_sq * e_diag[i] * 1.5));
        }
        let decoupled_entanglement =
            spin_net_bipartition_entropy(&basis, &psi_dec, a_edge_mask, a_vertices);

        rows.push(SpinNetSweepRow {
            g_sq,
            e0,
            e1,
            glueball_gap: e1 - e0,
            mean_plaquette,
            face_symmetry_spread,
            unitarity_err,
            reversal_err,
            max_entanglement,
            decoupled_entanglement,
        });
    }

    SpinNetQcaReport {
        name,
        vertices: graph.num_v,
        edges: graph.edges.len(),
        faces: graph.faces.len(),
        b1: graph.edges.len() + 1 - graph.num_v,
        dim_phys: dim,
        strata_k4,
        intertwiner_orthonorm_err,
        max_plaq_hermiticity_err,
        rows,
    }
}

fn build_q3_graph() -> SpinNetGraph {
    let edges = vec![
        (0, 1),
        (1, 3),
        (2, 3),
        (0, 2),
        (0, 4),
        (1, 5),
        (2, 6),
        (3, 7),
        (4, 5),
        (5, 7),
        (6, 7),
        (4, 6),
    ];
    let faces = vec![
        vec![(0, 3, true), (2, 2, true), (3, 1, false), (1, 0, false)],
        vec![(1, 1, true), (3, 7, true), (7, 9, false), (5, 5, false)],
        vec![(0, 0, true), (1, 5, true), (5, 8, false), (4, 4, false)],
        vec![(4, 8, true), (5, 9, true), (7, 10, false), (6, 11, false)],
        vec![(0, 4, true), (4, 11, true), (6, 6, false), (2, 3, false)],
        vec![(2, 6, true), (6, 10, true), (7, 7, false), (3, 2, false)],
    ];
    SpinNetGraph::new(8, edges, faces)
}

fn build_k5_graph() -> SpinNetGraph {
    let edges = vec![
        (0, 1),
        (0, 2),
        (0, 3),
        (0, 4),
        (1, 2),
        (1, 3),
        (1, 4),
        (2, 3),
        (2, 4),
        (3, 4),
    ];
    let faces = vec![
        vec![(0, 0, true), (1, 4, true), (2, 1, false)],
        vec![(0, 0, true), (1, 5, true), (3, 2, false)],
        vec![(0, 0, true), (1, 6, true), (4, 3, false)],
        vec![(0, 1, true), (2, 7, true), (3, 2, false)],
        vec![(0, 1, true), (2, 8, true), (4, 3, false)],
        vec![(0, 2, true), (3, 9, true), (4, 3, false)],
        vec![(1, 4, true), (2, 7, true), (3, 5, false)],
        vec![(1, 4, true), (2, 8, true), (4, 6, false)],
        vec![(1, 5, true), (3, 9, true), (4, 6, false)],
        vec![(2, 7, true), (3, 9, true), (4, 8, false)],
    ];
    SpinNetGraph::new(5, edges, faces)
}

// =================================================================================================
// PART 3: DELTA(27) < SU(3) 2-PLAQUETTE QCA (dim = 729) & SU(3) GELL-MANN / RISHON / BARYON
// =================================================================================================

fn omega_c() -> C64 {
    C64::new(-0.5, 0.5 * 3.0_f64.sqrt())
}

fn omega_pow(k: usize) -> C64 {
    match k % 3 {
        0 => C64::ONE,
        1 => omega_c(),
        _ => C64::new(-0.5, -0.5 * 3.0_f64.sqrt()),
    }
}

fn d27_mul(g: usize, h: usize) -> usize {
    let a = g / 9;
    let b = (g / 3) % 3;
    let c = g % 3;
    let a2 = h / 9;
    let b2 = (h / 3) % 3;
    let c2 = h % 3;
    9 * ((a + a2) % 3) + 3 * ((b + b2) % 3) + ((c + c2 + 2 * b * a2) % 3)
}

fn d27_inv(g: usize) -> usize {
    let a = g / 9;
    let b = (g / 3) % 3;
    let c = g % 3;
    9 * ((3 - a) % 3) + 3 * ((3 - b) % 3) + ((3 - c + 2 * a * b) % 3)
}

fn d27_mat(g: usize) -> MatC {
    let a = g / 9;
    let b = (g / 3) % 3;
    let c = g % 3;
    let mut m = MatC::zeros(3);
    for i in 0..3 {
        let j = (i + a) % 3;
        m.set(i, j, omega_pow(c + b * j));
    }
    m
}

fn d27_re_tr_over_3(g: usize) -> f64 {
    let a = g / 9;
    let b = (g / 3) % 3;
    let c = g % 3;
    if a == 0 && b == 0 {
        match c {
            0 => 1.0,
            _ => -0.5,
        }
    } else {
        0.0
    }
}

struct Delta27GroupReport {
    order: usize,
    closure_pairs: usize,
    max_closure_err: f64,
    max_unitarity_err: f64,
    max_det_err: f64,
    xz_commutator_frob: f64,
    xz_omega_rel_err: f64,
    max_tri_plaq_inv_err: f64,
    max_sq_plaq_inv_err: f64,
    broken_gauge_trace_err: f64,
    negative_center_trace_count: usize,
}

struct Delta27TwoPlaqReport {
    hilbert_dim: usize,
    gens_count: usize,
    gens_symmetric: bool,
    gens_conjugacy_closed: bool,
    electric_scale_factor: f64,
    nyquist_half_step_phase: f64,
    beta: f64,
    dt: f64,
    n_steps: usize,
    unitarity_err: f64,
    reversal_err: f64,
    max_hamiltonian_gauss_comm_err: f64,
    max_unitary_gauss_comm_err: f64,
    probe_nonsinglet_norm: f64,
    entanglement_max: f64,
    decoupled_control_entanglement_max: f64,
    plaq1_min: f64,
    plaq1_max: f64,
    plaq2_min: f64,
    plaq2_max: f64,
    max_plaq_lr_asymmetry: f64,
    z3_hilbert_dim: usize,
    z3_commutator_norm: f64,
    z3_entanglement_max: f64,
    z3_negative_center_trace_count: usize,
    su3_center_order: usize,
    su3_center_commutator_norm: f64,
    su3_center_negative_trace_count: usize,
    su3_center_re_tr_over_3: f64,
}

fn entropy_d27_pair(psi: &[C64], d: usize) -> f64 {
    let mut rho = MatC::zeros(d);
    for i1 in 0..d {
        for i2 in 0..d {
            let mut s = C64::ZERO;
            for j in 0..d {
                s = s.add(psi[i1 * d + j].mul(psi[i2 * d + j].conj()));
            }
            rho.set(i1, i2, s);
        }
    }
    hermitian_psd_entropy(&rho)
}

fn run_delta27_and_qca(smoke: bool) -> (Delta27GroupReport, Delta27TwoPlaqReport) {
    let mats: Vec<MatC> = (0..27).map(d27_mat).collect();
    let eye3 = MatC::eye(3);
    let mut closure_pairs = 0usize;
    let mut max_closure_err = 0.0_f64;
    let mut max_unitarity_err = 0.0_f64;
    let mut max_det_err = 0.0_f64;
    let mut negative_center_trace_count = 0usize;

    for g in 0..27 {
        max_unitarity_err = max_unitarity_err.max(mats[g].dag().mul(&mats[g]).sub(&eye3).frob());
        let derr = mats[g].det3().sub(C64::ONE).norm_sq().sqrt();
        max_det_err = max_det_err.max(derr);
        if mats[g].trace().re < -1.0 {
            negative_center_trace_count += 1;
        }
        for h in 0..27 {
            let err = mats[g].mul(&mats[h]).sub(&mats[d27_mul(g, h)]).frob();
            max_closure_err = max_closure_err.max(err);
            if err < 1e-13 {
                closure_pairs += 1;
            }
        }
    }

    let x_mat = &mats[9];
    let z_mat = &mats[3];
    let xz = x_mat.mul(z_mat);
    let zx = z_mat.mul(x_mat);
    let xz_commutator_frob = xz.sub(&zx).frob();
    let xz_omega_rel_err = xz.sub(&zx.scale_c(omega_c())).frob();

    // Local Delta(27) triangular & square plaquette trace invariance
    let u1 = &mats[9];
    let u2 = &mats[3];
    let u3 = &mats[13];
    let u4 = &mats[22];
    let tri_base = u1.mul(u2).mul(u3).trace();
    let sq_base = u1.mul(u2).mul(u3).mul(u4).trace();
    let mut max_tri_plaq_inv_err = 0.0_f64;
    let mut max_sq_plaq_inv_err = 0.0_f64;
    for g0 in [1usize, 3, 9, 14, 25] {
        for g1 in [2usize, 6, 11, 19, 26] {
            let g2 = (g0 * 5 + g1 * 7) % 27;
            let g3 = (g0 * 11 + g1 * 3 + 4) % 27;
            let t1 = mats[g0].mul(u1).mul(&mats[g1].dag());
            let t2 = mats[g1].mul(u2).mul(&mats[g2].dag());
            let t3_tri = mats[g2].mul(u3).mul(&mats[g0].dag());
            let tr_tri = t1.mul(&t2).mul(&t3_tri).trace();
            max_tri_plaq_inv_err =
                max_tri_plaq_inv_err.max(tr_tri.sub(tri_base).norm_sq().sqrt());

            let t3_sq = mats[g2].mul(u3).mul(&mats[g3].dag());
            let t4_sq = mats[g3].mul(u4).mul(&mats[g0].dag());
            let tr_sq = t1.mul(&t2).mul(&t3_sq).mul(&t4_sq).trace();
            max_sq_plaq_inv_err = max_sq_plaq_inv_err.max(tr_sq.sub(sq_base).norm_sq().sqrt());
        }
    }
    let broken_gauge_trace_err = x_mat.trace().sub(eye3.trace()).norm_sq().sqrt();

    let group_report = Delta27GroupReport {
        order: 27,
        closure_pairs,
        max_closure_err,
        max_unitarity_err,
        max_det_err,
        xz_commutator_frob,
        xz_omega_rel_err,
        max_tri_plaq_inv_err,
        max_sq_plaq_inv_err,
        broken_gauge_trace_err,
        negative_center_trace_count,
    };

    // Exact 5-edge left-right symmetric 2-plaquette ladder over Delta(27) (dim = 27^2 = 729):
    // Vertices {0,1,2,3}, shared tree edge e0=(0->1), left/right tree edges e1=(0->2), e2=(0->3),
    // co-tree edges e3=(2->1) -> W1 = g1, e4=(3->1) -> W2 = g2.
    // Exact maximal-tree electric Hamiltonian includes ALL 5 edges:
    //   H_E = 2 H_E(g1) + 2 H_E(g2) + H_E(e0_shared),
    // where H_E(e0_shared) shifts (g1, g2) -> (g1 s^-1, g2 s^-1).
    // Generating set S = {omega^c X^{+-1}, omega^c Z^{+-1}} (12 elements, symmetric & conjugacy-closed!)
    const D27_GENS: [usize; 12] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20];
    let mut in_gens = [false; 27];
    for &s in &D27_GENS {
        in_gens[s] = true;
    }
    let gens_symmetric = D27_GENS.iter().all(|&s| in_gens[d27_inv(s)]);
    let mut gens_conjugacy_closed = true;
    for h in 0..27 {
        let hi = d27_inv(h);
        for &s in &D27_GENS {
            let conj = d27_mul(d27_mul(h, s), hi);
            if !in_gens[conj] {
                gens_conjugacy_closed = false;
            }
        }
    }

    // Normalize the 12-generator Cayley-Laplacian by 1/3 (matching the 4-gen degree scale) so
    // the 1-plaquette 3D-irrep excitation energy is E_exc = 3 * 4 = 12 and the Strang half-step
    // electric phase E_exc * dt / 2 = 1.2 < pi/2 stays strictly below the Nyquist aliasing limit.
    let electric_scale_factor = 1.0_f64 / 3.0_f64;
    let mut h_e27 = vec![0.0_f64; 27 * 27];
    for g in 0..27 {
        h_e27[g * 27 + g] = 12.0 * electric_scale_factor;
        for &s in &D27_GENS {
            let sg = d27_mul(s, g);
            h_e27[sg * 27 + g] -= electric_scale_factor;
        }
    }
    let (e27_vals, e27_vecs) = jacobi_sym_eigen(&h_e27, 27);
    let beta = 1.5_f64;
    let dt = 0.2_f64;
    let e_exc_1plaq = 3.0 * 12.0 * electric_scale_factor; // 3 edges per triangular plaquette
    let nyquist_half_step_phase = e_exc_1plaq * 0.5 * dt;
    let n_steps = if smoke { 10usize } else { 25usize };
    // Factor 2 for outer edges (e1+e3 on g1, e2+e4 on g2), factor 1 for shared central edge e0
    let u_outer_half = exp_neg_i_from_eigen(&e27_vals, &e27_vecs, 27, 2.0 * 0.5 * dt);
    let u_outer_half_rev = exp_neg_i_from_eigen(&e27_vals, &e27_vecs, 27, -2.0 * 0.5 * dt);
    let u_shared_half = exp_neg_i_from_eigen(&e27_vals, &e27_vecs, 27, 0.5 * dt);
    let u_shared_half_rev = exp_neg_i_from_eigen(&e27_vals, &e27_vecs, 27, -0.5 * dt);

    let apply_kron_27 = |psi: &[C64], u: &MatC| -> Vec<C64> {
        let mut tmp = vec![C64::ZERO; 729];
        for g1 in 0..27 {
            for g2 in 0..27 {
                let amp = psi[g1 * 27 + g2];
                if amp.re == 0.0 && amp.im == 0.0 {
                    continue;
                }
                for g1p in 0..27 {
                    let dst = g1p * 27 + g2;
                    tmp[dst] = tmp[dst].add(u.get(g1p, g1).mul(amp));
                }
            }
        }
        let mut out = vec![C64::ZERO; 729];
        for g1 in 0..27 {
            for g2 in 0..27 {
                let amp = tmp[g1 * 27 + g2];
                if amp.re == 0.0 && amp.im == 0.0 {
                    continue;
                }
                for g2p in 0..27 {
                    let dst = g1 * 27 + g2p;
                    out[dst] = out[dst].add(u.get(g2p, g2).mul(amp));
                }
            }
        }
        out
    };

    // Shared central tree edge e0: orbits (x * u^-1, u^-1) parameterized by x = g1 g2^-1 and u = g2^-1.
    // Sending u -> s * u sends (g1, g2) -> (g1 s^-1, g2 s^-1).
    let apply_shared_27 = |psi: &[C64], u_sh: &MatC| -> Vec<C64> {
        let mut out = vec![C64::ZERO; 729];
        for x in 0..27 {
            for u in 0..27 {
                let ui = d27_inv(u);
                let g1 = d27_mul(x, ui);
                let g2 = ui;
                let amp = psi[g1 * 27 + g2];
                if amp.re == 0.0 && amp.im == 0.0 {
                    continue;
                }
                for u2 in 0..27 {
                    let u2i = d27_inv(u2);
                    let dst = d27_mul(x, u2i) * 27 + u2i;
                    out[dst] = out[dst].add(u_sh.get(u2, u).mul(amp));
                }
            }
        }
        out
    };

    let step_d27 = |psi: &[C64], u_out: &MatC, u_sh: &MatC, b_val: f64, step_dt: f64| -> Vec<C64> {
        let s1 = apply_kron_27(psi, u_out);
        let mut mid = apply_shared_27(&s1, u_sh);
        if b_val != 0.0 {
            for g1 in 0..27 {
                let tr1 = d27_re_tr_over_3(g1);
                for g2 in 0..27 {
                    let tr2 = d27_re_tr_over_3(g2);
                    let e_b = -b_val * (tr1 + tr2);
                    let idx = g1 * 27 + g2;
                    mid[idx] = mid[idx].mul(C64::exp_i(-e_b * step_dt));
                }
            }
        }
        let s2 = apply_shared_27(&mid, u_sh);
        apply_kron_27(&s2, u_out)
    };

    let apply_gauge_d27 = |psi: &[C64], h: usize| -> Vec<C64> {
        let hi = d27_inv(h);
        let mut out = vec![C64::ZERO; 729];
        for g1 in 0..27 {
            let g1p = d27_mul(d27_mul(h, g1), hi);
            for g2 in 0..27 {
                let g2p = d27_mul(d27_mul(h, g2), hi);
                out[g1p * 27 + g2p] = psi[g1 * 27 + g2];
            }
        }
        out
    };

    // Exact full 729d Hamiltonian matvec H |psi> for exact Frobenius Gauss-commutator verification
    let apply_h_d27 = |x: &[f64]| -> Vec<f64> {
        let mut y = vec![0.0_f64; 729];
        for g1 in 0..27 {
            let tr1 = d27_re_tr_over_3(g1);
            for g2 in 0..27 {
                let idx = g1 * 27 + g2;
                let val = x[idx];
                if val == 0.0 {
                    continue;
                }
                let diag = 60.0 * electric_scale_factor - beta * (tr1 + d27_re_tr_over_3(g2));
                y[idx] += diag * val;
                for &s in &D27_GENS {
                    let si = d27_inv(s);
                    y[d27_mul(s, g1) * 27 + g2] -= 2.0 * electric_scale_factor * val;
                    y[g1 * 27 + d27_mul(s, g2)] -= 2.0 * electric_scale_factor * val;
                    y[d27_mul(g1, si) * 27 + d27_mul(g2, si)] -= electric_scale_factor * val;
                }
            }
        }
        y
    };

    // Verify exact full-space Frobenius norm ||[H, G_h]||_F across ALL 27 elements h in Delta(27)
    let mut max_hamiltonian_gauss_comm_err = 0.0_f64;
    let mut col_h: Vec<Vec<f64>> = Vec::with_capacity(729);
    for col in 0..729 {
        let mut e = vec![0.0_f64; 729];
        e[col] = 1.0;
        col_h.push(apply_h_d27(&e));
    }
    for h in 0..27 {
        let hi = d27_inv(h);
        let mut perm = [0usize; 729];
        for g1 in 0..27 {
            let g1p = d27_mul(d27_mul(h, g1), hi);
            for g2 in 0..27 {
                let g2p = d27_mul(d27_mul(h, g2), hi);
                perm[g1 * 27 + g2] = g1p * 27 + g2p;
            }
        }
        let mut frob_sq = 0.0_f64;
        for col in 0..729 {
            let p_col = perm[col];
            let h_g_col = &col_h[p_col];
            let h_col = &col_h[col];
            for row in 0..729 {
                let diff = h_g_col[perm[row]] - h_col[row];
                frob_sq += diff * diff;
            }
        }
        max_hamiltonian_gauss_comm_err = max_hamiltonian_gauss_comm_err.max(frob_sq.sqrt());
    }

    // Verify unitary Trotter Gauss commutation [U_step, G_h] = 0 on deterministic NON-SINGLET probe
    let mut probe = vec![C64::ZERO; 729];
    for idx in 0..729 {
        let th = 0.17 * (idx as f64) + 0.09 * ((idx % 19) as f64);
        probe[idx] = C64::new(th.cos(), 0.4 * th.sin());
    }
    let p_norm = vec_norm_c(&probe);
    for z in &mut probe {
        *z = z.scale(1.0 / p_norm);
    }
    let probe_nonsinglet_norm = vec_diff_norm_c(&apply_gauge_d27(&probe, 3), &probe);
    let u_probe = step_d27(&probe, &u_outer_half, &u_shared_half, beta, dt);
    let mut max_unitary_gauss_comm_err = 0.0_f64;
    for h in 0..27 {
        let lhs = step_d27(
            &apply_gauge_d27(&probe, h),
            &u_outer_half,
            &u_shared_half,
            beta,
            dt,
        );
        let rhs = apply_gauge_d27(&u_probe, h);
        max_unitary_gauss_comm_err = max_unitary_gauss_comm_err.max(vec_diff_norm_c(&lhs, &rhs));
    }

    // Initial electric-vacuum product state |vac_E> = |+> x |+> (zero entanglement, exact L<->R symmetry)
    let inv_27 = 1.0 / 27.0_f64;
    let psi0 = vec![C64::from_re(inv_27); 729];
    let mut psi = psi0.clone();
    let mut psi_dec = psi0.clone();

    let mut unitarity_err = (vec_norm_c(&u_probe) - 1.0).abs();
    let mut entanglement_max = 0.0_f64;
    let mut decoupled_control_entanglement_max = 0.0_f64;
    let mut plaq1_min = f64::INFINITY;
    let mut plaq1_max = f64::NEG_INFINITY;
    let mut plaq2_min = f64::INFINITY;
    let mut plaq2_max = f64::NEG_INFINITY;
    let mut max_plaq_lr_asymmetry = 0.0_f64;

    for _step in 0..n_steps {
        psi = step_d27(&psi, &u_outer_half, &u_shared_half, beta, dt);
        psi_dec = step_d27(&psi_dec, &u_outer_half, &u_shared_half, 0.0, dt);
        unitarity_err = unitarity_err.max((vec_norm_c(&psi) - 1.0).abs());
        unitarity_err = unitarity_err.max((vec_norm_c(&psi_dec) - 1.0).abs());

        let mut p1 = 0.0_f64;
        let mut p2 = 0.0_f64;
        for g1 in 0..27 {
            let tr1 = d27_re_tr_over_3(g1);
            for g2 in 0..27 {
                let prob = psi[g1 * 27 + g2].norm_sq();
                p1 += prob * tr1;
                p2 += prob * d27_re_tr_over_3(g2);
            }
        }
        plaq1_min = plaq1_min.min(p1);
        plaq1_max = plaq1_max.max(p1);
        plaq2_min = plaq2_min.min(p2);
        plaq2_max = plaq2_max.max(p2);
        max_plaq_lr_asymmetry = max_plaq_lr_asymmetry.max((p1 - p2).abs());

        entanglement_max = entanglement_max.max(entropy_d27_pair(&psi, 27));
        decoupled_control_entanglement_max =
            decoupled_control_entanglement_max.max(entropy_d27_pair(&psi_dec, 27));
    }

    let mut psi_rev = psi.clone();
    for _step in 0..n_steps {
        psi_rev = step_d27(&psi_rev, &u_outer_half_rev, &u_shared_half_rev, beta, -dt);
    }
    let reversal_err = vec_diff_norm_c(&psi_rev, &psi0);

    // Abelian diagonal Z_3 = <Z> subgroup control (dim = 9, zero non-Abelian commutators, zero center elements)
    let z3_elems = [0usize, 3, 6]; // I, Z, Z^2
    let mut z3_comm = 0.0_f64;
    let mut z3_neg_tr = 0usize;
    for &a in &z3_elems {
        if mats[a].trace().re < -1.0 {
            z3_neg_tr += 1;
        }
        for &b in &z3_elems {
            z3_comm = z3_comm.max(mats[a].comm(&mats[b]).frob());
        }
    }
    // Explicit Abelian SU(3) center Z(SU(3)) = <omega I_3> = {0, 1, 2} check so negative center trace
    // (Re Tr(omega I_3)/3 = -1/2) is never conflated with non-Abelian commutator ([X, Z] != 0)
    let center_elems = [0usize, 1, 2]; // I, omega I, omega^2 I
    let mut su3_center_commutator_norm = 0.0_f64;
    let mut su3_center_negative_trace_count = 0usize;
    for &a in &center_elems {
        if mats[a].trace().re < -1.0 {
            su3_center_negative_trace_count += 1;
        }
        for &b in &center_elems {
            su3_center_commutator_norm =
                su3_center_commutator_norm.max(mats[a].comm(&mats[b]).frob());
        }
    }
    let su3_center_re_tr_over_3 = mats[1].trace().re / 3.0;

    // Symmetric 5-edge 2-plaquette ladder on Abelian Z_3 = <Z>
    let h_z3 = vec![2.0, -1.0, -1.0, -1.0, 2.0, -1.0, -1.0, -1.0, 2.0];
    let (ez3, vz3) = jacobi_sym_eigen(&h_z3, 3);
    let u_z3_outer = exp_neg_i_from_eigen(&ez3, &vz3, 3, 2.0 * 0.5 * dt);
    let u_z3_shared = exp_neg_i_from_eigen(&ez3, &vz3, 3, 0.5 * dt);
    let u_z3_kron = u_z3_outer.kron(&u_z3_outer);
    let apply_shared_z3 = |st: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::ZERO; 9];
        for x in 0..3 {
            for u in 0..3 {
                let ui = (3 - u) % 3;
                let g1 = (x + ui) % 3;
                let g2 = ui;
                let amp = st[g1 * 3 + g2];
                for u2 in 0..3 {
                    let u2i = (3 - u2) % 3;
                    let dst = ((x + u2i) % 3) * 3 + u2i;
                    out[dst] = out[dst].add(u_z3_shared.get(u2, u).mul(amp));
                }
            }
        }
        out
    };
    let mut psi_z3 = vec![C64::from_re(1.0 / 3.0); 9];
    let mut z3_entanglement_max = 0.0_f64;
    for _step in 0..n_steps {
        let mut mid = apply_shared_z3(&u_z3_kron.mul_vec(&psi_z3));
        for a in 0..3 {
            for b in 0..3 {
                let e_b = -beta * (d27_re_tr_over_3(z3_elems[a]) + d27_re_tr_over_3(z3_elems[b]));
                mid[a * 3 + b] = mid[a * 3 + b].mul(C64::exp_i(-e_b * dt));
            }
        }
        psi_z3 = u_z3_kron.mul_vec(&apply_shared_z3(&mid));
        z3_entanglement_max = z3_entanglement_max.max(entropy_d27_pair(&psi_z3, 3));
    }

    let qca_report = Delta27TwoPlaqReport {
        hilbert_dim: 729,
        gens_count: D27_GENS.len(),
        gens_symmetric,
        gens_conjugacy_closed,
        electric_scale_factor,
        nyquist_half_step_phase,
        beta,
        dt,
        n_steps,
        unitarity_err,
        reversal_err,
        max_hamiltonian_gauss_comm_err,
        max_unitary_gauss_comm_err,
        probe_nonsinglet_norm,
        entanglement_max,
        decoupled_control_entanglement_max,
        plaq1_min,
        plaq1_max,
        plaq2_min,
        plaq2_max,
        max_plaq_lr_asymmetry,
        z3_hilbert_dim: 9,
        z3_commutator_norm: z3_comm,
        z3_entanglement_max,
        z3_negative_center_trace_count: z3_neg_tr,
        su3_center_order: 3,
        su3_center_commutator_norm,
        su3_center_negative_trace_count,
        su3_center_re_tr_over_3,
    };

    (group_report, qca_report)
}

fn su3_gell_mann(a: usize) -> MatC {
    let mut m = MatC::zeros(3);
    let s3 = 3.0_f64.sqrt();
    match a {
        0 => {
            m.set(0, 1, C64::from_re(0.5));
            m.set(1, 0, C64::from_re(0.5));
        }
        1 => {
            m.set(0, 1, C64::new(0.0, -0.5));
            m.set(1, 0, C64::new(0.0, 0.5));
        }
        2 => {
            m.set(0, 0, C64::from_re(0.5));
            m.set(1, 1, C64::from_re(-0.5));
        }
        3 => {
            m.set(0, 2, C64::from_re(0.5));
            m.set(2, 0, C64::from_re(0.5));
        }
        4 => {
            m.set(0, 2, C64::new(0.0, -0.5));
            m.set(2, 0, C64::new(0.0, 0.5));
        }
        5 => {
            m.set(1, 2, C64::from_re(0.5));
            m.set(2, 1, C64::from_re(0.5));
        }
        6 => {
            m.set(1, 2, C64::new(0.0, -0.5));
            m.set(2, 1, C64::new(0.0, 0.5));
        }
        _ => {
            m.set(0, 0, C64::from_re(s3 / 6.0));
            m.set(1, 1, C64::from_re(s3 / 6.0));
            m.set(2, 2, C64::from_re(-s3 / 3.0));
        }
    }
    m
}

fn su3_f_abc(a: usize, b: usize, c: usize) -> f64 {
    let base = |x: usize, y: usize, z: usize| -> f64 {
        match (x, y, z) {
            (0, 1, 2) => 1.0,
            (0, 3, 6) | (1, 3, 5) | (1, 4, 6) | (2, 3, 4) => 0.5,
            (0, 4, 5) | (2, 5, 6) => -0.5,
            (3, 4, 7) | (5, 6, 7) => 0.5 * 3.0_f64.sqrt(),
            _ => 0.0,
        }
    };
    if a == b || b == c || a == c {
        return 0.0;
    }
    if a < b {
        if b < c {
            base(a, b, c)
        } else if a < c {
            -base(a, c, b)
        } else {
            base(c, a, b)
        }
    } else if a < c {
        -base(b, a, c)
    } else if b < c {
        base(b, c, a)
    } else {
        -base(c, b, a)
    }
}

struct Su3RishonBaryonReport {
    hermiticity_err: f64,
    trace_err: f64,
    killing_err: f64,
    lie_closure_err: f64,
    casimir_err: f64,
    casimir_value: f64,
    lr_comm_err: f64,
    swap_unitarity_err: f64,
    swap_intertwine_err: f64,
    left_casimir_err: f64,
    right_casimir_err: f64,
    baryon_gauss_err: f64,
    baryon_hamiltonian_comm_err: f64,
    baryon_su3_inv_err: f64,
    nonsinglet_rrr_casimir: f64,
    meson_gauss_err: f64,
    meson_covariant_link_err: f64,
    nonsinglet_rgbar_casimir: f64,
    local_covariant_dim: usize,
    local_covariant_gauss_comm_err: f64,
    local_covariant_offdiag_frob: f64,
    local_covariant_colored_sector_offdiag_norm: f64,
    local_covariant_broken_gauss_comm_err: f64,
    local_covariant_unitarity_err: f64,
    local_covariant_reversal_err: f64,
    local_covariant_vertex_entanglement_max: f64,
    local_covariant_matter_link_entanglement_max: f64,
    local_covariant_decoupled_entanglement: f64,
}

fn run_su3_rishon_baryon() -> Su3RishonBaryonReport {
    let gens: Vec<MatC> = (0..8).map(su3_gell_mann).collect();
    let eye3 = MatC::eye(3);
    let eye9 = MatC::eye(9);

    let mut hermiticity_err = 0.0_f64;
    let mut trace_err = 0.0_f64;
    let mut killing_err = 0.0_f64;
    let mut lie_closure_err = 0.0_f64;
    let mut cas_mat = MatC::zeros(3);

    for a in 0..8 {
        hermiticity_err = hermiticity_err.max(gens[a].dag().sub(&gens[a]).frob());
        trace_err = trace_err.max(gens[a].trace().norm_sq().sqrt());
        cas_mat = cas_mat.add(&gens[a].mul(&gens[a]));
        for b in 0..8 {
            let tr = gens[a].mul(&gens[b]).trace();
            let target = if a == b { C64::from_re(0.5) } else { C64::ZERO };
            killing_err = killing_err.max(tr.sub(target).norm_sq().sqrt());

            let comm = gens[a].comm(&gens[b]);
            let mut rhs = MatC::zeros(3);
            for c in 0..8 {
                let f = su3_f_abc(a, b, c);
                if f != 0.0 {
                    rhs = rhs.add(&gens[c].scale_c(C64::new(0.0, f)));
                }
            }
            lie_closure_err = lie_closure_err.max(comm.sub(&rhs).frob());
        }
    }
    let casimir_value = 4.0 / 3.0;
    let casimir_err = cas_mat.sub(&eye3.scale_c(C64::from_re(casimir_value))).frob();

    // 9 x 9 rishon link L^a = T^a x I_3, R^a = I_3 x T^a, P_swap
    let left: Vec<MatC> = (0..8).map(|a| gens[a].kron(&eye3)).collect();
    let right: Vec<MatC> = (0..8).map(|a| eye3.kron(&gens[a])).collect();
    let mut swap = MatC::zeros(9);
    for a in 0..3 {
        for b in 0..3 {
            swap.set(3 * b + a, 3 * a + b, C64::ONE);
        }
    }
    let swap_unitarity_err = swap.dag().mul(&swap).sub(&eye9).frob();
    let mut lr_comm_err = 0.0_f64;
    let mut swap_intertwine_err = 0.0_f64;
    let mut cas_l = MatC::zeros(9);
    let mut cas_r = MatC::zeros(9);
    for a in 0..8 {
        cas_l = cas_l.add(&left[a].mul(&left[a]));
        cas_r = cas_r.add(&right[a].mul(&right[a]));
        swap_intertwine_err = swap_intertwine_err.max(
            swap.mul(&left[a])
                .mul(&swap.dag())
                .sub(&right[a])
                .frob(),
        );
        for b in 0..8 {
            lr_comm_err = lr_comm_err.max(left[a].comm(&right[b]).frob());
        }
    }
    let left_casimir_err = cas_l.sub(&eye9.scale_c(C64::from_re(casimir_value))).frob();
    let right_casimir_err = cas_r.sub(&eye9.scale_c(C64::from_re(casimir_value))).frob();

    // 27-dim 3-quark antisymmetric baryon singlet |B> = (1/sqrt(6)) sum eps_{ijk} |i, j, k>
    let mut baryon = vec![C64::ZERO; 27];
    let inv_s6 = 1.0 / 6.0_f64.sqrt();
    const PERMS: [(usize, usize, usize, f64); 6] = [
        (0, 1, 2, 1.0),
        (1, 2, 0, 1.0),
        (2, 0, 1, 1.0),
        (0, 2, 1, -1.0),
        (1, 0, 2, -1.0),
        (2, 1, 0, -1.0),
    ];
    for &(i, j, k, sgn) in &PERMS {
        baryon[9 * i + 3 * j + k] = C64::from_re(sgn * inv_s6);
    }
    let mut rrr = vec![C64::ZERO; 27];
    rrr[0] = C64::ONE;

    // Color-singlet covariant triangle Hamiltonian H_baryon = P_01 + P_12 + P_20
    let mut h_baryon = MatC::zeros(27);
    for i in 0..3 {
        for j in 0..3 {
            for k in 0..3 {
                let src = 9 * i + 3 * j + k;
                h_baryon.add_at(9 * j + 3 * i + k, src, C64::ONE);
                h_baryon.add_at(9 * i + 3 * k + j, src, C64::ONE);
                h_baryon.add_at(9 * k + 3 * j + i, src, C64::ONE);
            }
        }
    }

    let mut baryon_gauss_err = 0.0_f64;
    let mut baryon_hamiltonian_comm_err = 0.0_f64;
    let mut nonsinglet_rrr_casimir = 0.0_f64;
    for a in 0..8 {
        let g_tot = gens[a]
            .kron(&eye3)
            .kron(&eye3)
            .add(&eye3.kron(&gens[a]).kron(&eye3))
            .add(&eye3.kron(&eye3).kron(&gens[a]));
        baryon_gauss_err = baryon_gauss_err.max(vec_norm_c(&g_tot.mul_vec(&baryon)));
        baryon_hamiltonian_comm_err =
            baryon_hamiltonian_comm_err.max(h_baryon.comm(&g_tot).frob());
        let gv = g_tot.mul_vec(&rrr);
        nonsinglet_rrr_casimir += gv.iter().map(|z| z.norm_sq()).sum::<f64>();
    }

    // Check finite Delta(27) < SU(3) invariance (U x U x U) |B> = |B>
    let mut baryon_su3_inv_err = 0.0_f64;
    for g in 0..27 {
        let u = d27_mat(g);
        let u3 = u.kron(&u).kron(&u);
        baryon_su3_inv_err = baryon_su3_inv_err.max(vec_diff_norm_c(&u3.mul_vec(&baryon), &baryon));
    }

    // 9-dim quark-antiquark meson singlet |M> = (1/sqrt(3)) sum |i, i>
    let mut meson = vec![C64::ZERO; 9];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    for i in 0..3 {
        meson[3 * i + i] = C64::from_re(inv_s3);
    }
    let mut rg_bar = vec![C64::ZERO; 9];
    rg_bar[1] = C64::ONE; // |0, 1>
    let anti_gens: Vec<MatC> = (0..8)
        .map(|a| {
            let mut m = MatC::zeros(3);
            for r in 0..3 {
                for c in 0..3 {
                    // Tbar^a = -(T^a)^* = -(T^a)^T
                    m.set(r, c, gens[a].get(r, c).conj().scale(-1.0));
                }
            }
            m
        })
        .collect();
    let mut meson_gauss_err = 0.0_f64;
    let mut nonsinglet_rgbar_casimir = 0.0_f64;
    for a in 0..8 {
        let g_m = gens[a].kron(&eye3).add(&eye3.kron(&anti_gens[a]));
        meson_gauss_err = meson_gauss_err.max(vec_norm_c(&g_m.mul_vec(&meson)));
        let gv = g_m.mul_vec(&rg_bar);
        nonsinglet_rgbar_casimir += gv.iter().map(|z| z.norm_sq()).sum::<f64>();
    }

    // Covariant meson-link bilinear psi^dag U chi invariance under local Delta(27) < SU(3)
    let psi_c = vec![C64::new(0.5, -0.3), C64::new(-0.2, 0.7), C64::new(0.4, 0.1)];
    let chi_c = vec![C64::new(-0.3, 0.4), C64::new(0.6, -0.2), C64::new(0.2, 0.5)];
    let u_link = d27_mat(14);
    let inner3 = |x: &[C64], y: &[C64]| -> C64 {
        x.iter()
            .zip(y.iter())
            .fold(C64::ZERO, |acc, (a, b)| acc.add(a.conj().mul(*b)))
    };
    let bil_base = inner3(&psi_c, &u_link.mul_vec(&chi_c));
    let mut meson_covariant_link_err = 0.0_f64;
    for gu in [3usize, 9, 17, 25] {
        for gv in [1usize, 6, 12, 22] {
            let mgu = d27_mat(gu);
            let mgv = d27_mat(gv);
            let psi_t = mgu.mul_vec(&psi_c);
            let chi_t = mgv.mul_vec(&chi_c);
            let u_t = mgu.mul(&u_link).mul(&mgv.dag());
            let bil_t = inner3(&psi_t, &u_t.mul_vec(&chi_t));
            meson_covariant_link_err =
                meson_covariant_link_err.max(bil_t.sub(bil_base).norm_sq().sqrt());
        }
    }

    // 256-dim covariant 2-vertex SU(3) gauge-matter link:
    //   H_u = (1 + 3)_{q_u} x (1 + 3bar)_{r_L} (dim 16)
    //   H_v = (1 + 3)_{r_R} x (1 + 3bar)_{q_v} (dim 16)
    //   H_256 = H_u x H_v (embeds the 81d occupied sector + empty/single-vertex sectors).
    // Off-diagonal gauge-invariant vertex creation operators:
    //   X_u = sum_{c=1..3} (|c, c><0, 0| + |0, 0><c, c|),  X_v = sum_{d=1..3} (|d, d><0, 0| + |0, 0><d, d|).
    // Genuine off-diagonal inter-vertex covariant rishon-hopping Hamiltonian:
    //   H_cov = t_hop (X_u x X_v) + t_loc (X_u x I_v + I_u x X_v) + m_E (N_rL x I_v + I_u x N_rR)
    // commutes strictly with ALL 16 local Gauss generators G_u^a, G_v^a across the ENTIRE 256d space
    // (including colored non-singlet states!), performs off-diagonal transport, and generates genuine
    // vertex-vertex and matter-link entanglement under exp(-i t H_cov).
    let eye4 = MatC::eye(4);
    let mut x16 = MatC::zeros(16);
    for c in 1..=3 {
        let idx = 4 * c + c;
        x16.set(idx, 0, C64::ONE);
        x16.set(0, idx, C64::ONE);
    }
    let mut n_rl16 = MatC::zeros(16);
    let mut n_rr16 = MatC::zeros(16);
    for a in 0..4 {
        for b in 0..4 {
            if b > 0 {
                n_rl16.set(4 * a + b, 4 * a + b, C64::ONE);
            }
            if a > 0 {
                n_rr16.set(4 * a + b, 4 * a + b, C64::ONE);
            }
        }
    }
    let t_hop = 1.0_f64;
    let t_loc = 0.25_f64;
    let m_e = 4.0 / 3.0;

    let apply_h_cov256 = |psi: &[C64], th: f64, tl: f64| -> Vec<C64> {
        let mut out = vec![C64::ZERO; 256];
        for u in 0..16 {
            let rl = u % 4;
            for v in 0..16 {
                let rr = v / 4;
                let idx = 16 * u + v;
                let amp = psi[idx];
                if amp.re == 0.0 && amp.im == 0.0 {
                    continue;
                }
                let diag = m_e * ((if rl > 0 { 1.0 } else { 0.0 }) + (if rr > 0 { 1.0 } else { 0.0 }));
                if diag != 0.0 {
                    out[idx] = out[idx].add(amp.scale(diag));
                }
                if tl != 0.0 {
                    for u2 in 0..16 {
                        let xu = x16.get(u2, u);
                        if xu.re != 0.0 || xu.im != 0.0 {
                            out[16 * u2 + v] = out[16 * u2 + v].add(xu.mul(amp).scale(tl));
                        }
                    }
                    for v2 in 0..16 {
                        let xv = x16.get(v2, v);
                        if xv.re != 0.0 || xv.im != 0.0 {
                            out[16 * u + v2] = out[16 * u + v2].add(xv.mul(amp).scale(tl));
                        }
                    }
                }
                if th != 0.0 {
                    for u2 in 0..16 {
                        let xu = x16.get(u2, u);
                        if xu.re == 0.0 && xu.im == 0.0 {
                            continue;
                        }
                        for v2 in 0..16 {
                            let xv = x16.get(v2, v);
                            if xv.re == 0.0 && xv.im == 0.0 {
                                continue;
                            }
                            out[16 * u2 + v2] =
                                out[16 * u2 + v2].add(xu.mul(xv).mul(amp).scale(th));
                        }
                    }
                }
            }
        }
        out
    };

    // Exact full 256 x 256 off-diagonal Frobenius norm of H_cov
    let mut offdiag_sq = 0.0_f64;
    for col in 0..256 {
        let mut e = vec![C64::ZERO; 256];
        e[col] = C64::ONE;
        let he = apply_h_cov256(&e, t_hop, t_loc);
        for row in 0..256 {
            if row != col {
                offdiag_sq += he[row].norm_sq();
            }
        }
    }
    let local_covariant_offdiag_frob = offdiag_sq.sqrt();

    // Colored-sector off-diagonal action check on |q_u=0, r_L=0; r_R=R(1), q_v=0> (v_idx=4, G_v^2=4/3):
    // single-vertex t_loc (X_u x I_v) pair creation at vertex u produces off-diagonal norm
    // t_loc * sqrt(3) = 0.25 * sqrt(3) ~ 0.4330127 (while inter-vertex singlet transport is driven by
    // t_hop (X_u x X_v), generating vertex-vertex S_uv and matter-link S_ml entanglement).
    let mut colored_state = vec![C64::ZERO; 256];
    colored_state[4] = C64::ONE;
    let h_colored = apply_h_cov256(&colored_state, t_hop, t_loc);
    let mut colored_off_sq = 0.0_f64;
    for row in 0..256 {
        if row != 4 {
            colored_off_sq += h_colored[row].norm_sq();
        }
    }
    let local_covariant_colored_sector_offdiag_norm = colored_off_sq.sqrt();

    // Exact full-256d Frobenius Gauss commutators max_a (||[H_cov, G_u^a]||_F, ||[H_cov, G_v^a]||_F)
    let mut local_covariant_gauss_comm_err = 0.0_f64;
    let mut local_covariant_broken_gauss_comm_err = 0.0_f64;
    let mut x16_bare = MatC::zeros(16);
    for c in 1..=3 {
        // Bare quark creation sum_c (|c_u, 0_L><0_u, 0_L| + h.c.) omitting link rishon r_L
        x16_bare.set(4 * c, 0, C64::ONE);
        x16_bare.set(0, 4 * c, C64::ONE);
    }
    let xv_frob = x16.frob();

    let mut h_cols256: Vec<Vec<C64>> = Vec::with_capacity(256);
    for col in 0..256 {
        let mut e = vec![C64::ZERO; 256];
        e[col] = C64::ONE;
        h_cols256.push(apply_h_cov256(&e, t_hop, t_loc));
    }

    for a in 0..8 {
        let mut t4 = MatC::zeros(4);
        let mut tbar4 = MatC::zeros(4);
        for r in 0..3 {
            for c in 0..3 {
                t4.set(r + 1, c + 1, gens[a].get(r, c));
                tbar4.set(r + 1, c + 1, anti_gens[a].get(r, c));
            }
        }
        let g16 = t4.kron(&eye4).add(&eye4.kron(&tbar4));
        // Exact Frobenius norm ||[X_u^{bare} x X_v, G_u^a x I_v]||_F = ||[X_u^{bare}, G_u^a]||_F * ||X_v||_F
        local_covariant_broken_gauss_comm_err =
            local_covariant_broken_gauss_comm_err.max(x16_bare.comm(&g16).frob() * xv_frob);

        let apply_gu = |st: &[C64]| -> Vec<C64> {
            let mut out = vec![C64::ZERO; 256];
            for u in 0..16 {
                for v in 0..16 {
                    let amp = st[16 * u + v];
                    if amp.re == 0.0 && amp.im == 0.0 {
                        continue;
                    }
                    for u2 in 0..16 {
                        let gval = g16.get(u2, u);
                        if gval.re != 0.0 || gval.im != 0.0 {
                            out[16 * u2 + v] = out[16 * u2 + v].add(gval.mul(amp));
                        }
                    }
                }
            }
            out
        };
        let apply_gv = |st: &[C64]| -> Vec<C64> {
            let mut out = vec![C64::ZERO; 256];
            for u in 0..16 {
                for v in 0..16 {
                    let amp = st[16 * u + v];
                    if amp.re == 0.0 && amp.im == 0.0 {
                        continue;
                    }
                    for v2 in 0..16 {
                        let gval = g16.get(v2, v);
                        if gval.re != 0.0 || gval.im != 0.0 {
                            out[16 * u + v2] = out[16 * u + v2].add(gval.mul(amp));
                        }
                    }
                }
            }
            out
        };

        let mut comm_u_sq = 0.0_f64;
        let mut comm_v_sq = 0.0_f64;
        for col in 0..256 {
            let mut e = vec![C64::ZERO; 256];
            e[col] = C64::ONE;
            let gu_e = apply_gu(&e);
            let h_gu_e = apply_h_cov256(&gu_e, t_hop, t_loc);
            let gu_h_e = apply_gu(&h_cols256[col]);
            for row in 0..256 {
                comm_u_sq += h_gu_e[row].sub(gu_h_e[row]).norm_sq();
            }
            let gv_e = apply_gv(&e);
            let h_gv_e = apply_h_cov256(&gv_e, t_hop, t_loc);
            let gv_h_e = apply_gv(&h_cols256[col]);
            for row in 0..256 {
                comm_v_sq += h_gv_e[row].sub(gv_h_e[row]).norm_sq();
            }
        }
        local_covariant_gauss_comm_err = local_covariant_gauss_comm_err
            .max(comm_u_sq.sqrt())
            .max(comm_v_sq.sqrt());
    }

    // Exact unitary evolution exp(-i t H_cov256) via 28-term Taylor series per step (machine precision)
    let step_exp_256 = |psi: &[C64], dt_step: f64, th: f64, tl: f64| -> Vec<C64> {
        let mut acc = psi.to_vec();
        let mut term = psi.to_vec();
        let neg_i_dt = C64::new(0.0, -dt_step);
        for k in 1..=28 {
            let h_term = apply_h_cov256(&term, th, tl);
            let inv_k = 1.0 / (k as f64);
            let mut norm_sq = 0.0_f64;
            for i in 0..256 {
                term[i] = h_term[i].mul(neg_i_dt).scale(inv_k);
                acc[i] = acc[i].add(term[i]);
                norm_sq += term[i].norm_sq();
            }
            if norm_sq < 1e-32 {
                break;
            }
        }
        acc
    };

    let entropy_vertex_cut_256 = |st: &[C64]| -> f64 {
        let mut rho = MatC::zeros(16);
        for u1 in 0..16 {
            for u2 in 0..16 {
                let mut s = C64::ZERO;
                for v in 0..16 {
                    s = s.add(st[16 * u1 + v].mul(st[16 * u2 + v].conj()));
                }
                rho.set(u1, u2, s);
            }
        }
        hermitian_psd_entropy(&rho)
    };

    let entropy_matter_link_cut_256 = |st: &[C64]| -> f64 {
        let mut rho = MatC::zeros(16);
        for m1 in 0..16 {
            let qu1 = m1 / 4;
            let qv1 = m1 % 4;
            for m2 in 0..16 {
                let qu2 = m2 / 4;
                let qv2 = m2 % 4;
                let mut s = C64::ZERO;
                for l in 0..16 {
                    let rl = l / 4;
                    let rr = l % 4;
                    let idx1 = 16 * (4 * qu1 + rl) + (4 * rr + qv1);
                    let idx2 = 16 * (4 * qu2 + rl) + (4 * rr + qv2);
                    s = s.add(st[idx1].mul(st[idx2].conj()));
                }
                rho.set(m1, m2, s);
            }
        }
        hermitian_psd_entropy(&rho)
    };

    let mut psi256_0 = vec![C64::ZERO; 256];
    psi256_0[0] = C64::ONE; // |0_u, 0_L, 0_R, 0_v>
    let mut psi256 = psi256_0.clone();
    let mut psi256_dec = psi256_0.clone();
    let dt256 = 0.15_f64;
    let steps256 = 10usize;
    let mut local_covariant_unitarity_err = 0.0_f64;
    let mut local_covariant_vertex_entanglement_max = 0.0_f64;
    let mut local_covariant_matter_link_entanglement_max = 0.0_f64;
    let mut local_covariant_decoupled_entanglement = 0.0_f64;
    for _step in 0..steps256 {
        psi256 = step_exp_256(&psi256, dt256, t_hop, t_loc);
        psi256_dec = step_exp_256(&psi256_dec, dt256, 0.0, 0.0);
        local_covariant_unitarity_err =
            local_covariant_unitarity_err.max((vec_norm_c(&psi256) - 1.0).abs());
        local_covariant_vertex_entanglement_max =
            local_covariant_vertex_entanglement_max.max(entropy_vertex_cut_256(&psi256));
        local_covariant_matter_link_entanglement_max = local_covariant_matter_link_entanglement_max
            .max(entropy_matter_link_cut_256(&psi256));
        local_covariant_decoupled_entanglement = local_covariant_decoupled_entanglement
            .max(entropy_vertex_cut_256(&psi256_dec))
            .max(entropy_matter_link_cut_256(&psi256_dec));
    }
    let mut psi256_rev = psi256.clone();
    for _step in 0..steps256 {
        psi256_rev = step_exp_256(&psi256_rev, -dt256, t_hop, t_loc);
    }
    let local_covariant_reversal_err = vec_diff_norm_c(&psi256_rev, &psi256_0);

    Su3RishonBaryonReport {
        hermiticity_err,
        trace_err,
        killing_err,
        lie_closure_err,
        casimir_err,
        casimir_value,
        lr_comm_err,
        swap_unitarity_err,
        swap_intertwine_err,
        left_casimir_err,
        right_casimir_err,
        baryon_gauss_err,
        baryon_hamiltonian_comm_err,
        baryon_su3_inv_err,
        nonsinglet_rrr_casimir,
        meson_gauss_err,
        meson_covariant_link_err,
        nonsinglet_rgbar_casimir,
        local_covariant_dim: 256,
        local_covariant_gauss_comm_err,
        local_covariant_offdiag_frob,
        local_covariant_colored_sector_offdiag_norm,
        local_covariant_broken_gauss_comm_err,
        local_covariant_unitarity_err,
        local_covariant_reversal_err,
        local_covariant_vertex_entanglement_max,
        local_covariant_matter_link_entanglement_max,
        local_covariant_decoupled_entanglement,
    }
}

fn fmt_f(x: f64) -> String {
    if x.abs() == 0.0 {
        "0.0".to_string()
    } else if x.abs() < 1e-4 || x.abs() >= 1e6 {
        format!("{:.15e}", x)
    } else {
        format!("{:.15}", x)
    }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().collect();
    let mut mode = "full".to_string();
    let mut out_arg: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                } else {
                    panic!("--mode requires an argument (smoke|full)");
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_arg = Some(PathBuf::from(&args[i]));
                } else {
                    panic!("--out requires a file path");
                }
            }
            other => panic!("Unsupported CLI argument: {}", other),
        }
        i += 1;
    }
    let smoke = match mode.as_str() {
        "smoke" => true,
        "full" => false,
        _ => panic!("Invalid --mode '{}' (expected smoke or full)", mode),
    };

    let cube_q8 = run_cube_q8_bianchi();
    let tetra_k4 = run_tetrahedron_k4_q8(smoke);

    let q3_graph = build_q3_graph();
    // Bipartition Q_3: bottom face edges {0, 1, 2, 3} + bottom vertices {0, 1, 2, 3}
    let q3_spin = run_spin_network_qca("cube_q3_su2", &q3_graph, 0b0000_0000_1111, &[0, 1, 2, 3], smoke);

    let k5_graph = build_k5_graph();
    // Bipartition K_5: star of vertex 0 (edges {0, 1, 2, 3}) + vertex {0}
    let k5_spin = run_spin_network_qca("five_cell_k5_su2", &k5_graph, 0b00_0000_1111, &[0], smoke);

    let (d27_group, d27_qca) = run_delta27_and_qca(smoke);
    let su3_rb = run_su3_rishon_baryon();

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::with_capacity(32768);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe-gauge-3d4d-su3-qca-v1\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str("  \"deterministic\": true,\n");
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));

    // Part 1a: Cube Q_8 Bianchi
    json.push_str("  \"cube_q8_bianchi\": {\n");
    json.push_str(&format!("    \"vertices\": {},\n", cube_q8.vertices));
    json.push_str(&format!("    \"edges\": {},\n", cube_q8.edges));
    json.push_str(&format!("    \"faces\": {},\n", cube_q8.faces));
    json.push_str(&format!("    \"b1\": {},\n", cube_q8.b1));
    json.push_str(&format!("    \"euler_characteristic\": {},\n", cube_q8.euler_characteristic));
    json.push_str(&format!("    \"q8_closure_pairs\": {},\n", cube_q8.q8_closure_pairs));
    json.push_str(&format!("    \"max_unitarity_err\": {},\n", fmt_f(cube_q8.max_unitarity_err)));
    json.push_str(&format!("    \"max_det_err\": {},\n", fmt_f(cube_q8.max_det_err)));
    json.push_str(&format!("    \"max_face_gauge_inv_err\": {},\n", fmt_f(cube_q8.max_face_gauge_inv_err)));
    json.push_str(&format!("    \"max_bianchi_err\": {},\n", fmt_f(cube_q8.max_bianchi_err)));
    json.push_str(&format!("    \"broken_face_control_err\": {}\n", fmt_f(cube_q8.broken_face_control_err)));
    json.push_str("  },\n");

    // Part 1b: Tetrahedron K_4 Q_8 QCA (dim = 512)
    json.push_str("  \"tetrahedron_k4_q8_qca\": {\n");
    json.push_str(&format!("    \"vertices\": {},\n", tetra_k4.vertices));
    json.push_str(&format!("    \"edges\": {},\n", tetra_k4.edges));
    json.push_str(&format!("    \"faces\": {},\n", tetra_k4.faces));
    json.push_str(&format!("    \"b1\": {},\n", tetra_k4.b1));
    json.push_str(&format!("    \"hilbert_dim\": {},\n", tetra_k4.hilbert_dim));
    json.push_str(&format!("    \"physical_v4_sector_dim\": {},\n", tetra_k4.physical_v4_sector_dim));
    json.push_str(&format!("    \"max_bianchi_err\": {},\n", fmt_f(tetra_k4.max_bianchi_err)));
    json.push_str(&format!("    \"broken_face_control_err\": {},\n", fmt_f(tetra_k4.broken_face_control_err)));
    json.push_str(&format!("    \"max_vertex_gauge_inv_err\": {},\n", fmt_f(tetra_k4.max_vertex_gauge_inv_err)));
    json.push_str(&format!("    \"dt\": {},\n", fmt_f(tetra_k4.dt)));
    json.push_str(&format!("    \"n_steps\": {},\n", tetra_k4.n_steps));
    json.push_str(&format!("    \"unitarity_err\": {},\n", fmt_f(tetra_k4.unitarity_err)));
    json.push_str(&format!("    \"reversal_err\": {},\n", fmt_f(tetra_k4.reversal_err)));
    json.push_str(&format!("    \"max_gauss_comm_err\": {},\n", fmt_f(tetra_k4.max_gauss_comm_err)));
    json.push_str(&format!("    \"trotter_face_symmetry_spread\": {},\n", fmt_f(tetra_k4.trotter_face_symmetry_spread)));
    json.push_str(&format!("    \"entanglement_max\": {},\n", fmt_f(tetra_k4.entanglement_max)));
    json.push_str(&format!("    \"decoupled_control_entanglement_max\": {},\n", fmt_f(tetra_k4.decoupled_control_entanglement_max)));
    json.push_str(&format!("    \"plaq_mean_t0\": {},\n", fmt_f(tetra_k4.plaq_mean_t0)));
    json.push_str(&format!("    \"plaq_mean_min\": {},\n", fmt_f(tetra_k4.plaq_mean_min)));
    json.push_str(&format!("    \"plaq_mean_max\": {},\n", fmt_f(tetra_k4.plaq_mean_max)));
    json.push_str("    \"gap_sweep\": [\n");
    for (idx, r) in tetra_k4.gap_sweep.iter().enumerate() {
        let comma = if idx + 1 < tetra_k4.gap_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"g_sq\": {}, \"e0\": {}, \"e1\": {}, \"glueball_gap\": {}, \"e0_residual\": {}, \"e1_residual\": {}, \"mean_plaquette\": {}, \"face_symmetry_spread\": {}}}{}\n",
            fmt_f(r.g_sq), fmt_f(r.e0), fmt_f(r.e1), fmt_f(r.glueball_gap),
            fmt_f(r.e0_residual), fmt_f(r.e1_residual), fmt_f(r.mean_plaquette),
            fmt_f(r.face_symmetry_spread), comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part 2: Spin-network QCA on Q_3 (32d) and K_5 (140d)
    let write_spin_net = |out: &mut String, key: &str, rep: &SpinNetQcaReport| {
        out.push_str(&format!("  \"{}\": {{\n", key));
        out.push_str(&format!("    \"name\": \"{}\",\n", rep.name));
        out.push_str(&format!("    \"vertices\": {},\n", rep.vertices));
        out.push_str(&format!("    \"edges\": {},\n", rep.edges));
        out.push_str(&format!("    \"faces\": {},\n", rep.faces));
        out.push_str(&format!("    \"b1\": {},\n", rep.b1));
        out.push_str(&format!("    \"dim_phys\": {},\n", rep.dim_phys));
        out.push_str(&format!(
            "    \"strata_k4\": [{}, {}, {}, {}, {}, {}],\n",
            rep.strata_k4[0], rep.strata_k4[1], rep.strata_k4[2],
            rep.strata_k4[3], rep.strata_k4[4], rep.strata_k4[5]
        ));
        out.push_str(&format!(
            "    \"intertwiner_orthonorm_err\": {},\n",
            fmt_f(rep.intertwiner_orthonorm_err)
        ));
        out.push_str(&format!(
            "    \"max_plaq_hermiticity_err\": {},\n",
            fmt_f(rep.max_plaq_hermiticity_err)
        ));
        out.push_str("    \"rows\": [\n");
        for (idx, r) in rep.rows.iter().enumerate() {
            let comma = if idx + 1 < rep.rows.len() { "," } else { "" };
            out.push_str(&format!(
                "      {{\"g_sq\": {}, \"e0\": {}, \"e1\": {}, \"glueball_gap\": {}, \"mean_plaquette\": {}, \"face_symmetry_spread\": {}, \"unitarity_err\": {}, \"reversal_err\": {}, \"max_entanglement\": {}, \"decoupled_entanglement\": {}}}{}\n",
                fmt_f(r.g_sq), fmt_f(r.e0), fmt_f(r.e1), fmt_f(r.glueball_gap),
                fmt_f(r.mean_plaquette), fmt_f(r.face_symmetry_spread),
                fmt_f(r.unitarity_err), fmt_f(r.reversal_err),
                fmt_f(r.max_entanglement), fmt_f(r.decoupled_entanglement), comma
            ));
        }
        out.push_str("    ]\n");
        out.push_str("  },\n");
    };
    write_spin_net(&mut json, "cube_q3_spin_network_qca", &q3_spin);
    write_spin_net(&mut json, "five_cell_k5_spin_network_qca", &k5_spin);

    // Part 3a: Delta(27) group
    json.push_str("  \"delta27_group\": {\n");
    json.push_str(&format!("    \"order\": {},\n", d27_group.order));
    json.push_str(&format!("    \"closure_pairs\": {},\n", d27_group.closure_pairs));
    json.push_str(&format!("    \"max_closure_err\": {},\n", fmt_f(d27_group.max_closure_err)));
    json.push_str(&format!("    \"max_unitarity_err\": {},\n", fmt_f(d27_group.max_unitarity_err)));
    json.push_str(&format!("    \"max_det_err\": {},\n", fmt_f(d27_group.max_det_err)));
    json.push_str(&format!("    \"xz_commutator_frob\": {},\n", fmt_f(d27_group.xz_commutator_frob)));
    json.push_str(&format!("    \"xz_omega_rel_err\": {},\n", fmt_f(d27_group.xz_omega_rel_err)));
    json.push_str(&format!("    \"max_tri_plaq_inv_err\": {},\n", fmt_f(d27_group.max_tri_plaq_inv_err)));
    json.push_str(&format!("    \"max_sq_plaq_inv_err\": {},\n", fmt_f(d27_group.max_sq_plaq_inv_err)));
    json.push_str(&format!("    \"broken_gauge_trace_err\": {},\n", fmt_f(d27_group.broken_gauge_trace_err)));
    json.push_str(&format!("    \"negative_center_trace_count\": {}\n", d27_group.negative_center_trace_count));
    json.push_str("  },\n");

    // Part 3b: Delta(27) 2-plaquette QCA (dim = 729)
    json.push_str("  \"delta27_two_plaquette_qca\": {\n");
    json.push_str(&format!("    \"hilbert_dim\": {},\n", d27_qca.hilbert_dim));
    json.push_str(&format!("    \"gens_count\": {},\n", d27_qca.gens_count));
    json.push_str(&format!("    \"gens_symmetric\": {},\n", d27_qca.gens_symmetric));
    json.push_str(&format!("    \"gens_conjugacy_closed\": {},\n", d27_qca.gens_conjugacy_closed));
    json.push_str(&format!("    \"electric_scale_factor\": {},\n", fmt_f(d27_qca.electric_scale_factor)));
    json.push_str(&format!("    \"nyquist_half_step_phase\": {},\n", fmt_f(d27_qca.nyquist_half_step_phase)));
    json.push_str(&format!("    \"beta\": {},\n", fmt_f(d27_qca.beta)));
    json.push_str(&format!("    \"dt\": {},\n", fmt_f(d27_qca.dt)));
    json.push_str(&format!("    \"n_steps\": {},\n", d27_qca.n_steps));
    json.push_str(&format!("    \"unitarity_err\": {},\n", fmt_f(d27_qca.unitarity_err)));
    json.push_str(&format!("    \"reversal_err\": {},\n", fmt_f(d27_qca.reversal_err)));
    json.push_str(&format!("    \"max_hamiltonian_gauss_comm_err\": {},\n", fmt_f(d27_qca.max_hamiltonian_gauss_comm_err)));
    json.push_str(&format!("    \"max_unitary_gauss_comm_err\": {},\n", fmt_f(d27_qca.max_unitary_gauss_comm_err)));
    json.push_str(&format!("    \"probe_nonsinglet_norm\": {},\n", fmt_f(d27_qca.probe_nonsinglet_norm)));
    json.push_str(&format!("    \"entanglement_max\": {},\n", fmt_f(d27_qca.entanglement_max)));
    json.push_str(&format!("    \"decoupled_control_entanglement_max\": {},\n", fmt_f(d27_qca.decoupled_control_entanglement_max)));
    json.push_str(&format!("    \"plaq1_min\": {},\n", fmt_f(d27_qca.plaq1_min)));
    json.push_str(&format!("    \"plaq1_max\": {},\n", fmt_f(d27_qca.plaq1_max)));
    json.push_str(&format!("    \"plaq2_min\": {},\n", fmt_f(d27_qca.plaq2_min)));
    json.push_str(&format!("    \"plaq2_max\": {},\n", fmt_f(d27_qca.plaq2_max)));
    json.push_str(&format!("    \"max_plaq_lr_asymmetry\": {},\n", fmt_f(d27_qca.max_plaq_lr_asymmetry)));
    json.push_str(&format!("    \"z3_hilbert_dim\": {},\n", d27_qca.z3_hilbert_dim));
    json.push_str(&format!("    \"z3_commutator_norm\": {},\n", fmt_f(d27_qca.z3_commutator_norm)));
    json.push_str(&format!("    \"z3_entanglement_max\": {},\n", fmt_f(d27_qca.z3_entanglement_max)));
    json.push_str(&format!("    \"z3_negative_center_trace_count\": {},\n", d27_qca.z3_negative_center_trace_count));
    json.push_str(&format!("    \"su3_center_order\": {},\n", d27_qca.su3_center_order));
    json.push_str(&format!("    \"su3_center_commutator_norm\": {},\n", fmt_f(d27_qca.su3_center_commutator_norm)));
    json.push_str(&format!("    \"su3_center_negative_trace_count\": {},\n", d27_qca.su3_center_negative_trace_count));
    json.push_str(&format!("    \"su3_center_re_tr_over_3\": {}\n", fmt_f(d27_qca.su3_center_re_tr_over_3)));
    json.push_str("  },\n");

    // Part 3c: SU(3) Gell-Mann, rishon link, baryon & meson singlets, 256d covariant local Gauss
    json.push_str("  \"su3_gell_mann_and_rishon\": {\n");
    json.push_str(&format!("    \"hermiticity_err\": {},\n", fmt_f(su3_rb.hermiticity_err)));
    json.push_str(&format!("    \"trace_err\": {},\n", fmt_f(su3_rb.trace_err)));
    json.push_str(&format!("    \"killing_err\": {},\n", fmt_f(su3_rb.killing_err)));
    json.push_str(&format!("    \"lie_closure_err\": {},\n", fmt_f(su3_rb.lie_closure_err)));
    json.push_str(&format!("    \"casimir_err\": {},\n", fmt_f(su3_rb.casimir_err)));
    json.push_str(&format!("    \"casimir_value\": {},\n", fmt_f(su3_rb.casimir_value)));
    json.push_str(&format!("    \"lr_comm_err\": {},\n", fmt_f(su3_rb.lr_comm_err)));
    json.push_str(&format!("    \"swap_unitarity_err\": {},\n", fmt_f(su3_rb.swap_unitarity_err)));
    json.push_str(&format!("    \"swap_intertwine_err\": {},\n", fmt_f(su3_rb.swap_intertwine_err)));
    json.push_str(&format!("    \"left_casimir_err\": {},\n", fmt_f(su3_rb.left_casimir_err)));
    json.push_str(&format!("    \"right_casimir_err\": {},\n", fmt_f(su3_rb.right_casimir_err)));
    json.push_str(&format!("    \"baryon_gauss_err\": {},\n", fmt_f(su3_rb.baryon_gauss_err)));
    json.push_str(&format!("    \"baryon_hamiltonian_comm_err\": {},\n", fmt_f(su3_rb.baryon_hamiltonian_comm_err)));
    json.push_str(&format!("    \"baryon_su3_inv_err\": {},\n", fmt_f(su3_rb.baryon_su3_inv_err)));
    json.push_str(&format!("    \"nonsinglet_rrr_casimir\": {},\n", fmt_f(su3_rb.nonsinglet_rrr_casimir)));
    json.push_str(&format!("    \"meson_gauss_err\": {},\n", fmt_f(su3_rb.meson_gauss_err)));
    json.push_str(&format!("    \"meson_covariant_link_err\": {},\n", fmt_f(su3_rb.meson_covariant_link_err)));
    json.push_str(&format!("    \"nonsinglet_rgbar_casimir\": {},\n", fmt_f(su3_rb.nonsinglet_rgbar_casimir)));
    json.push_str(&format!("    \"local_covariant_dim\": {},\n", su3_rb.local_covariant_dim));
    json.push_str(&format!("    \"local_covariant_gauss_comm_err\": {},\n", fmt_f(su3_rb.local_covariant_gauss_comm_err)));
    json.push_str(&format!("    \"local_covariant_offdiag_frob\": {},\n", fmt_f(su3_rb.local_covariant_offdiag_frob)));
    json.push_str(&format!("    \"local_covariant_colored_sector_offdiag_norm\": {},\n", fmt_f(su3_rb.local_covariant_colored_sector_offdiag_norm)));
    json.push_str(&format!("    \"local_covariant_broken_gauss_comm_err\": {},\n", fmt_f(su3_rb.local_covariant_broken_gauss_comm_err)));
    json.push_str(&format!("    \"local_covariant_unitarity_err\": {},\n", fmt_f(su3_rb.local_covariant_unitarity_err)));
    json.push_str(&format!("    \"local_covariant_reversal_err\": {},\n", fmt_f(su3_rb.local_covariant_reversal_err)));
    json.push_str(&format!("    \"local_covariant_vertex_entanglement_max\": {},\n", fmt_f(su3_rb.local_covariant_vertex_entanglement_max)));
    json.push_str(&format!("    \"local_covariant_matter_link_entanglement_max\": {},\n", fmt_f(su3_rb.local_covariant_matter_link_entanglement_max)));
    json.push_str(&format!("    \"local_covariant_decoupled_entanglement\": {}\n", fmt_f(su3_rb.local_covariant_decoupled_entanglement)));
    json.push_str("  },\n");

    // Part 4: Tier-C SU(3) Peter-Weyl tower & Burnside boundary
    json.push_str("  \"tier_c_su3_boundary\": {\n");
    json.push_str("    \"delta27_order\": 27,\n");
    json.push_str("    \"delta27_irrep_dims\": [1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3],\n");
    json.push_str("    \"delta27_max_irrep_dim\": 3,\n");
    json.push_str("    \"q8_order\": 8,\n");
    json.push_str("    \"q8_irrep_dims\": [1, 1, 1, 1, 2],\n");
    json.push_str("    \"su3_peter_weyl_tower\": [\n");
    const IRREPS: [(usize, usize); 8] = [
        (0, 0),
        (1, 0),
        (0, 1),
        (1, 1),
        (2, 0),
        (3, 0),
        (4, 0),
        (5, 0),
    ];
    for (idx, &(p, q)) in IRREPS.iter().enumerate() {
        let dim = (p + 1) * (q + 1) * (p + q + 2) / 2;
        let cas = ((p * p + q * q + p * q + 3 * p + 3 * q) as f64) / 3.0;
        let comma = if idx + 1 < IRREPS.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"p\": {}, \"q\": {}, \"dim\": {}, \"block_dim\": {}, \"casimir\": {}}}{}\n",
            p,
            q,
            dim,
            dim * dim,
            fmt_f(cas),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_path = if let Some(p) = out_arg {
        p
    } else if let Ok(manifest_dir) = std::env::var("CARGO_MANIFEST_DIR") {
        PathBuf::from(manifest_dir).join(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    } else {
        PathBuf::from(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    };

    let mut f = File::create(&out_path).expect("failed to create output JSON");
    f.write_all(json.as_bytes())
        .expect("failed to write output JSON");

    println!(
        "gauge-3d4d-su3-qca-rust ({}) DONE in {:.1} ms | Q3_bianchi={:.2e}, K4_512_Smax={:.4}, Q3_32_gap(1)={:.4}, K5_140_gap(1)={:.4}, D27_729_Smax={:.4}, SU3_C2={:.6}",
        mode,
        wall_ms,
        cube_q8.max_bianchi_err,
        tetra_k4.entanglement_max,
        q3_spin
            .rows
            .iter()
            .find(|r| (r.g_sq - 1.0).abs() < 1e-9)
            .map(|r| r.glueball_gap)
            .unwrap_or(0.0),
        k5_spin
            .rows
            .iter()
            .find(|r| (r.g_sq - 1.0).abs() < 1e-9)
            .map(|r| r.glueball_gap)
            .unwrap_or(0.0),
        d27_qca.entanglement_max,
        su3_rb.casimir_value
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cube_and_k4_bianchi_and_controls() {
        let cube = run_cube_q8_bianchi();
        assert_eq!(cube.q8_closure_pairs, 64);
        assert!(cube.max_unitarity_err < 1e-14);
        assert!(cube.max_det_err < 1e-14);
        assert!(cube.max_face_gauge_inv_err < 1e-14);
        assert!(cube.max_bianchi_err < 1e-14);
        assert!(cube.broken_face_control_err > 1.0);

        let k4 = run_tetrahedron_k4_q8(true);
        assert_eq!(k4.hilbert_dim, 512);
        assert_eq!(k4.physical_v4_sector_dim, 176);
        assert!(k4.max_bianchi_err < 1e-14);
        assert!(k4.broken_face_control_err > 1.0);
        assert!(k4.unitarity_err < 1e-13);
        assert!(k4.reversal_err < 1e-13);
        assert!(k4.max_gauss_comm_err < 1e-13);
        assert!(k4.trotter_face_symmetry_spread < 1e-12);
        assert!(k4.entanglement_max > 1e-3);
        assert!(k4.decoupled_control_entanglement_max < 1e-13);
        for row in &k4.gap_sweep {
            assert!(row.glueball_gap > 1.0);
            assert!(row.e0_residual < 1e-10);
            assert!(row.e1_residual < 1e-10);
            assert!(row.face_symmetry_spread < 1e-12);
        }
    }

    #[test]
    fn test_q3_dim32_and_k5_dim140_spin_networks() {
        let q3 = run_spin_network_qca(
            "cube_q3_su2",
            &build_q3_graph(),
            0b0000_0000_1111,
            &[0, 1, 2, 3],
            true,
        );
        assert_eq!(q3.dim_phys, 32);
        assert!(q3.max_plaq_hermiticity_err < 1e-14);
        for r in &q3.rows {
            assert!(r.glueball_gap > 0.1);
            assert!(r.face_symmetry_spread < 1e-12);
            assert!(r.unitarity_err < 1e-12);
            assert!(r.reversal_err < 1e-12);
            assert!(r.max_entanglement > 1e-3);
            assert!(r.decoupled_entanglement < 1e-13);
        }

        let k5 = run_spin_network_qca(
            "five_cell_k5_su2",
            &build_k5_graph(),
            0b00_0000_1111,
            &[0],
            true,
        );
        assert_eq!(k5.dim_phys, 140);
        assert_eq!(k5.strata_k4, [38, 15, 10, 0, 0, 1]);
        assert!(k5.intertwiner_orthonorm_err < 1e-14);
        assert!(k5.max_plaq_hermiticity_err < 1e-14);
        for r in &k5.rows {
            assert!(r.glueball_gap > 0.1);
            assert!(r.face_symmetry_spread < 1e-12);
            assert!(r.unitarity_err < 1e-12);
            assert!(r.reversal_err < 1e-12);
            assert!(r.max_entanglement > 1e-3);
            assert!(r.decoupled_entanglement < 1e-13);
        }
    }

    #[test]
    fn test_su3_gell_mann_rishon_baryon_and_local_gauss() {
        let r = run_su3_rishon_baryon();
        assert!(r.hermiticity_err < 1e-14);
        assert!(r.trace_err < 1e-14);
        assert!(r.killing_err < 1e-14);
        assert!(r.lie_closure_err < 1e-14);
        assert!(r.casimir_err < 1e-14);
        assert!((r.casimir_value - 4.0 / 3.0).abs() < 1e-15);
        assert!(r.lr_comm_err < 1e-14);
        assert!(r.swap_unitarity_err < 1e-14);
        assert!(r.swap_intertwine_err < 1e-14);
        assert!(r.left_casimir_err < 1e-14);
        assert!(r.right_casimir_err < 1e-14);
        assert!(r.baryon_gauss_err < 1e-14);
        assert!(r.baryon_hamiltonian_comm_err < 1e-14);
        assert!(r.baryon_su3_inv_err < 1e-14);
        assert!((r.nonsinglet_rrr_casimir - 6.0).abs() < 1e-13);
        assert!(r.meson_gauss_err < 1e-14);
        assert!(r.meson_covariant_link_err < 1e-14);
        assert!((r.nonsinglet_rgbar_casimir - 3.0).abs() < 1e-13);
        assert_eq!(r.local_covariant_dim, 256);
        assert!(r.local_covariant_gauss_comm_err < 1e-13);
        assert!(r.local_covariant_offdiag_frob > 5.0);
        assert!(r.local_covariant_colored_sector_offdiag_norm > 0.4);
        assert!(r.local_covariant_broken_gauss_comm_err > 1.0);
        assert!(r.local_covariant_unitarity_err < 1e-13);
        assert!(r.local_covariant_reversal_err < 1e-13);
        assert!(r.local_covariant_vertex_entanglement_max > 0.2);
        assert!(r.local_covariant_matter_link_entanglement_max > 0.8);
        assert!(r.local_covariant_decoupled_entanglement < 1e-13);
    }

    #[test]
    fn test_delta27_closure_det_unitarity_and_qca_controls() {
        let (grp, qca) = run_delta27_and_qca(true);
        assert_eq!(grp.order, 27);
        assert_eq!(grp.closure_pairs, 729);
        assert!(grp.max_closure_err < 1e-14);
        assert!(grp.max_unitarity_err < 1e-14);
        assert!(grp.max_det_err < 1e-14);
        assert!((grp.xz_commutator_frob - 3.0).abs() < 1e-13);
        assert!(grp.xz_omega_rel_err < 1e-14);
        assert!(grp.max_tri_plaq_inv_err < 1e-14);
        assert!(grp.max_sq_plaq_inv_err < 1e-14);
        assert!((grp.broken_gauge_trace_err - 3.0).abs() < 1e-13);
        assert_eq!(grp.negative_center_trace_count, 2);

        assert_eq!(qca.hilbert_dim, 729);
        assert_eq!(qca.gens_count, 12);
        assert!(qca.gens_symmetric);
        assert!(qca.gens_conjugacy_closed);
        assert!((qca.electric_scale_factor - 1.0 / 3.0).abs() < 1e-14);
        assert!(qca.nyquist_half_step_phase < std::f64::consts::FRAC_PI_2);
        assert!(qca.unitarity_err < 1e-13);
        assert!(qca.reversal_err < 1e-13);
        assert!(qca.max_hamiltonian_gauss_comm_err < 1e-12);
        assert!(qca.max_unitary_gauss_comm_err < 1e-12);
        assert!(qca.probe_nonsinglet_norm > 0.5);
        assert!(qca.entanglement_max > 1e-4);
        assert!(qca.decoupled_control_entanglement_max < 1e-13);
        assert!(qca.plaq1_max > 0.03);
        assert!(qca.plaq1_min >= -1e-12);
        assert!(qca.max_plaq_lr_asymmetry < 1e-12);
        assert_eq!(qca.z3_hilbert_dim, 9);
        assert!(qca.z3_commutator_norm < 1e-14);
        assert_eq!(qca.z3_negative_center_trace_count, 0);
        assert_eq!(qca.su3_center_order, 3);
        assert!(qca.su3_center_commutator_norm < 1e-14);
        assert_eq!(qca.su3_center_negative_trace_count, 2);
        assert!((qca.su3_center_re_tr_over_3 - (-0.5)).abs() < 1e-14);
    }

    #[test]
    fn test_isolated_triangle_and_two_triangle_haar_matrix_elements() {
        // Single triangle: W |0> = |1/2>, W |1/2> = |0> (eigenvalues +-1)
        let tri = SpinNetGraph::new(
            3,
            vec![(0, 1), (1, 2), (0, 2)],
            vec![vec![(0, 0, true), (1, 1, true), (2, 2, false)]],
        );
        let (basis, index, _) = tri.enumerate_basis();
        assert_eq!(basis.len(), 2);
        let w = tri.build_plaquette_matrix(&basis, &index, 0);
        assert!(w[0].abs() < 1e-14);
        assert!(w[3].abs() < 1e-14);
        assert!((w[1].abs() - 1.0).abs() < 1e-14);
        assert!((w[2].abs() - 1.0).abs() < 1e-14);
        assert!((w[1] - w[2]).abs() < 1e-14);

        // Two triangles sharing 1 edge: exact Haar integral <outer | W_left | right> = +-1/2
        let two_tri = SpinNetGraph::new(
            4,
            vec![(0, 1), (1, 2), (0, 2), (1, 3), (2, 3)],
            vec![
                vec![(0, 0, true), (1, 1, true), (2, 2, false)],
                vec![(1, 3, true), (3, 4, false), (2, 1, false)],
            ],
        );
        let (b2, i2, _) = two_tri.enumerate_basis();
        assert_eq!(b2.len(), 4);
        let w_left = two_tri.build_plaquette_matrix(&b2, &i2, 0);
        let st_right = SpinNetState {
            edge_mask: 0b11010, // edges 1, 3, 4
            iotas: vec![0, 0, 0, 0],
        };
        let st_outer = SpinNetState {
            edge_mask: 0b11101, // edges 0, 2, 3, 4
            iotas: vec![0, 0, 0, 0],
        };
        let r = i2[&st_outer];
        let c = i2[&st_right];
        assert!((w_left[r * 4 + c].abs() - 0.5).abs() < 1e-14);
        assert!((w_left[r * 4 + c] - w_left[c * 4 + r]).abs() < 1e-14);
    }
}
