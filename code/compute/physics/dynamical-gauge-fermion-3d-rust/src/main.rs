// Exact 3D cubic and 4D D4 dynamical non-Abelian SU(2) and Q8 quantum-link + staggered-fermion QCA.
//
// Zero external crates (std only), strictly deterministic (zero PRNG), exact local unitary
// brickwork gates, exact non-Abelian local Gauss-law commutation checks, and exact physical
// color-singlet real-time simulations of:
//   (A) Meson-meson scattering and non-Abelian entanglement vs free non-interacting controls,
//   (B) Dynamical string breaking across r = 1, 2, 3, avoided crossing, and V(r) saturation,
//   (C) Magnetic plaquette glueball-to-two-meson decay vs pure-gauge / zero-hopping control,
// plus Part 2 on a 4D D4 2-triangle complex with non-Abelian Q8 < SU(2) dynamical links.

use std::collections::HashMap;
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// SECTION 0: COMPLEX LINEAR ALGEBRA, SPARSE OPERATORS, JACOBI & LANCZOS KERNELS
// =================================================================================================

#[derive(Clone, Copy, Debug, Default, PartialEq)]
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
                let aik = self.get(i, k);
                if aik.norm_sq() == 0.0 {
                    continue;
                }
                for j in 0..n {
                    let bkj = o.get(k, j);
                    if bkj.norm_sq() != 0.0 {
                        out.add_at(i, j, aik.mul(bkj));
                    }
                }
            }
        }
        out
    }

    fn hermiticity_err(&self) -> f64 {
        let mut max_err = 0.0_f64;
        for i in 0..self.n {
            for j in i..self.n {
                let diff = self.get(i, j).sub(self.get(j, i).conj()).norm();
                max_err = max_err.max(diff);
            }
        }
        max_err
    }

    fn unitarity_err(&self) -> f64 {
        let prod = self.dag().mul(self);
        let mut max_err = 0.0_f64;
        for i in 0..self.n {
            for j in 0..self.n {
                let target = if i == j { C64::ONE } else { C64::ZERO };
                max_err = max_err.max(prod.get(i, j).sub(target).norm());
            }
        }
        max_err
    }

    fn trace(&self) -> C64 {
        let mut s = C64::ZERO;
        for i in 0..self.n {
            s = s.add(self.get(i, i));
        }
        s
    }

    fn frob_norm(&self) -> f64 {
        self.data.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
    }

    fn det2(&self) -> C64 {
        assert_eq!(self.n, 2);
        self.get(0, 0)
            .mul(self.get(1, 1))
            .sub(self.get(0, 1).mul(self.get(1, 0)))
    }
}

/// Sparse column-stored square operator on `Fin n`.
#[derive(Clone, Debug)]
struct SparseColMatC {
    n: usize,
    cols: Vec<Vec<(usize, C64)>>,
}

impl SparseColMatC {
    fn zeros(n: usize) -> Self {
        SparseColMatC {
            n,
            cols: vec![Vec::new(); n],
        }
    }

    fn apply(&self, v: &[C64]) -> Vec<C64> {
        assert_eq!(self.n, v.len());
        let mut out = vec![C64::ZERO; self.n];
        for (c, entries) in self.cols.iter().enumerate() {
            let vc = v[c];
            if vc.norm_sq() < 1e-32 {
                continue;
            }
            for &(r, a) in entries {
                out[r] = out[r].add(a.mul(vc));
            }
        }
        out
    }

    fn apply_dag(&self, v: &[C64]) -> Vec<C64> {
        assert_eq!(self.n, v.len());
        let mut out = vec![C64::ZERO; self.n];
        for (c, entries) in self.cols.iter().enumerate() {
            let mut acc = C64::ZERO;
            for &(r, a) in entries {
                acc = acc.add(a.conj().mul(v[r]));
            }
            out[c] = acc;
        }
        out
    }

    fn hermiticity_err(&self) -> f64 {
        let mut map: HashMap<(usize, usize), C64> = HashMap::new();
        for (c, entries) in self.cols.iter().enumerate() {
            for &(r, v) in entries {
                map.insert((r, c), v);
            }
        }
        let mut max_err = 0.0_f64;
        for (&(r, c), &v) in &map {
            let vc = map.get(&(c, r)).copied().unwrap_or(C64::ZERO);
            max_err = max_err.max(v.sub(vc.conj()).norm());
        }
        max_err
    }

    fn unitarity_err_exact(&self) -> f64 {
        let mut max_err = 0.0_f64;
        let mut col_vec = vec![C64::ZERO; self.n];
        for j in 0..self.n {
            col_vec[j] = C64::ONE;
            let uj = self.apply(&col_vec);
            let duj = self.apply_dag(&uj);
            col_vec[j] = C64::ZERO;
            for i in 0..self.n {
                let target = if i == j { C64::ONE } else { C64::ZERO };
                max_err = max_err.max(duj[i].sub(target).norm());
            }
        }
        max_err
    }
}

fn vec_inner_c(a: &[C64], b: &[C64]) -> C64 {
    a.iter()
        .zip(b.iter())
        .fold(C64::ZERO, |acc, (x, y)| acc.add(x.conj().mul(*y)))
}

fn vec_norm_c(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

fn hermitian_jacobi_eigh(a: &MatC) -> (Vec<f64>, MatC, f64) {
    let n = a.n;
    let mut h = a.clone();
    let mut v = MatC::eye(n);
    if n == 0 {
        return (vec![], v, 0.0);
    }
    if n == 1 {
        return (vec![h.get(0, 0).re], v, 0.0);
    }
    let max_sweeps = 120usize;
    for _sweep in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let norm = h.get(p, q).norm();
                if norm > max_off {
                    max_off = norm;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = h.get(p, q);
                let mag = hpq.norm();
                if mag < 1e-15 {
                    continue;
                }
                let phase = C64::new(hpq.re / mag, hpq.im / mag);
                let hpp = h.get(p, p).re;
                let hqq = h.get(q, q).re;
                let tau = (hqq - hpp) / (2.0 * mag);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let sp = phase.scale(s);
                let spc = phase.conj().scale(s);

                for r in 0..n {
                    if r != p && r != q {
                        let hrp = h.get(r, p);
                        let hrq = h.get(r, q);
                        let nrp = hrp.scale(c).sub(hrq.mul(spc));
                        let nrq = hrp.mul(sp).add(hrq.scale(c));
                        h.set(r, p, nrp);
                        h.set(p, r, nrp.conj());
                        h.set(r, q, nrq);
                        h.set(q, r, nrq.conj());
                    }
                }
                h.set(p, p, C64::from_re(hpp - t * mag));
                h.set(q, q, C64::from_re(hqq + t * mag));
                h.set(p, q, C64::ZERO);
                h.set(q, p, C64::ZERO);

                for r in 0..n {
                    let vrp = v.get(r, p);
                    let vrq = v.get(r, q);
                    v.set(r, p, vrp.scale(c).sub(vrq.mul(spc)));
                    v.set(r, q, vrp.mul(sp).add(vrq.scale(c)));
                }
            }
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (h.get(i, i).re, i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
    let mut evals = Vec::with_capacity(n);
    let mut vsorted = MatC::zeros(n);
    for (col_new, &(ev, col_old)) in pairs.iter().enumerate() {
        evals.push(ev);
        for r in 0..n {
            vsorted.set(r, col_new, v.get(r, col_old));
        }
    }

    let mut resid = 0.0_f64;
    for col in 0..n {
        let mut hv_col = vec![C64::ZERO; n];
        for r in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(a.get(r, k).mul(vsorted.get(k, col)));
            }
            hv_col[r] = acc;
        }
        for r in 0..n {
            let diff = hv_col[r].sub(vsorted.get(r, col).scale(evals[col])).norm();
            resid = resid.max(diff);
        }
    }
    (evals, vsorted, resid)
}

fn real_sym_jacobi(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>, f64) {
    let mut m = MatC::zeros(n);
    for i in 0..n {
        for j in 0..n {
            m.set(i, j, C64::from_re(a_in[i * n + j]));
        }
    }
    let (evals, vc, resid) = hermitian_jacobi_eigh(&m);
    let mut vreal = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            vreal[i * n + j] = vc.get(i, j).re;
        }
    }
    (evals, vreal, resid)
}

fn expm_neg_i_hermitian(evals: &[f64], evecs: &MatC, dt: f64) -> MatC {
    let n = evecs.n;
    let mut out = MatC::zeros(n);
    let mut phases = Vec::with_capacity(n);
    for &ev in evals {
        phases.push(C64::exp_i(-dt * ev));
    }
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                let vik = evecs.get(i, k);
                let vjk_conj = evecs.get(j, k).conj();
                acc = acc.add(vik.mul(phases[k]).mul(vjk_conj));
            }
            out.set(i, j, acc);
        }
    }
    out
}

/// Deterministic full-reorthogonalized Lanczos solver on Hermitian sparse operator `H`,
/// returning ascending lowest eigenvalues, eigenvectors, and exact residual `max ||H v - E v||`.
fn lanczos_lowest_k(
    h: &SparseColMatC,
    k_wanted: usize,
    max_steps: usize,
) -> (Vec<f64>, Vec<Vec<C64>>, f64) {
    let n = h.n;
    if n == 0 {
        return (vec![], vec![], 0.0);
    }
    let m_steps = max_steps.min(n).max(1);
    let mut q: Vec<Vec<C64>> = Vec::with_capacity(m_steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(m_steps);
    let mut betas: Vec<f64> = Vec::with_capacity(m_steps);

    // Deterministic normalized initial vector spanning all basis components cleanly.
    let mut q0 = vec![C64::ZERO; n];
    for i in 0..n {
        let angle = 0.6180339887498949 * ((i + 1) as f64);
        q0[i] = C64::new(angle.cos(), 0.25 * angle.sin());
    }
    let n0 = vec_norm_c(&q0);
    for z in &mut q0 {
        *z = z.scale(1.0 / n0);
    }
    q.push(q0);
    let mut restarts = 0usize;

    for j in 0..m_steps {
        let mut w = h.apply(&q[j]);
        if j > 0 {
            let b_prev = betas[j - 1];
            for r in 0..n {
                w[r] = w[r].sub(q[j - 1][r].scale(b_prev));
            }
        }
        let alpha = vec_inner_c(&q[j], &w).re;
        alphas.push(alpha);
        for r in 0..n {
            w[r] = w[r].sub(q[j][r].scale(alpha));
        }
        // Double classical Gram-Schmidt full reorthogonalization for machine precision
        for _pass in 0..2 {
            for qi in &q {
                let proj = vec_inner_c(qi, &w);
                if proj.norm_sq() > 1e-34 {
                    for r in 0..n {
                        w[r] = w[r].sub(qi[r].mul(proj));
                    }
                }
            }
        }
        if j + 1 < m_steps {
            let b = vec_norm_c(&w);
            if b < 1e-13 {
                if restarts >= 2 && alphas.len() >= k_wanted {
                    break;
                }
                restarts += 1;
                // Restart deterministically into orthogonal complement if invariant Krylov block found
                let mut r_vec = vec![C64::ZERO; n];
                for i in 0..n {
                    let s = 1.324717957244746 * ((i + 1 + 17 * (j + 1)) as f64);
                    r_vec[i] = C64::new(s.sin(), 0.1 * s.cos());
                }
                for _pass in 0..2 {
                    for qi in &q {
                        let proj = vec_inner_c(qi, &r_vec);
                        for idx in 0..n {
                            r_vec[idx] = r_vec[idx].sub(qi[idx].mul(proj));
                        }
                    }
                }
                let rn = vec_norm_c(&r_vec);
                if rn < 1e-12 {
                    break;
                }
                for z in &mut r_vec {
                    *z = z.scale(1.0 / rn);
                }
                betas.push(0.0);
                q.push(r_vec);
            } else {
                betas.push(b);
                let mut qnext = vec![C64::ZERO; n];
                for r in 0..n {
                    qnext[r] = w[r].scale(1.0 / b);
                }
                q.push(qnext);
            }
        }
    }

    let dim_k = alphas.len();
    let mut t_mat = vec![0.0_f64; dim_k * dim_k];
    for i in 0..dim_k {
        t_mat[i * dim_k + i] = alphas[i];
        if i + 1 < dim_k && i < betas.len() {
            t_mat[i * dim_k + (i + 1)] = betas[i];
            t_mat[(i + 1) * dim_k + i] = betas[i];
        }
    }
    let (evals_k, v_k, _) = real_sym_jacobi(&t_mat, dim_k);

    let k_ret = k_wanted.min(dim_k);
    let mut out_evals = Vec::with_capacity(k_ret);
    let mut out_vecs = Vec::with_capacity(k_ret);
    let mut max_resid = 0.0_f64;
    for r_idx in 0..k_ret {
        let mut ritz = vec![C64::ZERO; n];
        for j in 0..dim_k {
            let c = v_k[j * dim_k + r_idx];
            if c.abs() > 1e-18 {
                for row in 0..n {
                    ritz[row] = ritz[row].add(q[j][row].scale(c));
                }
            }
        }
        let rn = vec_norm_c(&ritz);
        if rn > 0.0 {
            for z in &mut ritz {
                *z = z.scale(1.0 / rn);
            }
        }
        let hv = h.apply(&ritz);
        let ev = vec_inner_c(&ritz, &hv).re;
        let mut resid_sq = 0.0_f64;
        for row in 0..n {
            resid_sq += hv[row].sub(ritz[row].scale(ev)).norm_sq();
        }
        max_resid = max_resid.max(resid_sq.sqrt());
        out_evals.push(ev);
        out_vecs.push(ritz);
    }
    let _ = evals_k;
    (out_evals, out_vecs, max_resid)
}

fn vn_entropy_hermitian(rho: &MatC) -> f64 {
    if rho.n == 0 {
        return 0.0;
    }
    let (evals, _, _) = hermitian_jacobi_eigh(rho);
    let mut s = 0.0_f64;
    for &lam in &evals {
        if lam > 1e-13 {
            s -= lam * lam.ln();
        }
    }
    if s.abs() < 1e-14 {
        0.0
    } else {
        s
    }
}

// =================================================================================================
// SECTION 1: EXACT 3D 2-PLAQUETTE ORTHOGONAL OPEN-BOOK SU(2) QUANTUM-LINK + FERMION QCA
// =================================================================================================

const N_SITES_3D: usize = 6;
const N_EDGES_3D: usize = 7;

/// Vertices in 3D Z^3:
///   0 = (0,0,0) [+1], 1 = (1,0,0) [-1], 2 = (1,1,0) [+1], 3 = (0,1,0) [-1],
///   4 = (0,0,1) [-1], 5 = (0,1,1) [+1].
/// Two orthogonal 3D square plaquettes sharing edge e3 = (0, 3):
///   P1 (XY, z=0): e0(+), e1(+), e2(+), e3(-)
///   P2 (YZ, x=0): e3(+), e6(+), e5(-), e4(-)
const EDGES_3D: [(usize, usize); N_EDGES_3D] = [
    (0, 1), // e0
    (1, 2), // e1
    (2, 3), // e2
    (0, 3), // e3 (shared 3D hinge)
    (0, 4), // e4
    (4, 5), // e5
    (3, 5), // e6
];

const SUBLATTICE_3D: [i8; N_SITES_3D] = [1, -1, 1, -1, -1, 1];

const PLAQS_3D: [[(usize, bool); 4]; 2] = [
    [(0, true), (1, true), (2, true), (3, false)], // P1: 0 -> 1 -> 2 -> 3 -> 0
    [(3, true), (6, true), (5, false), (4, false)], // P2: 0 -> 3 -> 5 -> 4 -> 0
];

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
struct Su2Micro3DKey {
    f_mask: u16,
    links: [u8; N_EDGES_3D],
}

#[inline]
fn su2_link_code(alpha: u8, beta: u8) -> u8 {
    1 + 2 * alpha + beta
}

#[inline]
fn su2_link_ab(code: u8) -> (u8, u8) {
    let c = code - 1;
    (c / 2, c % 2)
}

#[inline]
fn su2_eps(a: u8, b: u8) -> f64 {
    match (a, b) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

#[inline]
fn pauli_half(axis: usize, r: u8, c: u8) -> C64 {
    match axis {
        0 => match (r, c) {
            (0, 1) | (1, 0) => C64::from_re(0.5),
            _ => C64::ZERO,
        },
        1 => match (r, c) {
            (0, 1) => C64::new(0.0, -0.5),
            (1, 0) => C64::new(0.0, 0.5),
            _ => C64::ZERO,
        },
        2 => match (r, c) {
            (0, 0) => C64::from_re(0.5),
            (1, 1) => C64::from_re(-0.5),
            _ => C64::ZERO,
        },
        _ => C64::ZERO,
    }
}

#[inline]
fn jw_hop_sign(f_mask: u16, dst_bit: usize, src_bit: usize) -> f64 {
    let lo = dst_bit.min(src_bit) + 1;
    let hi = dst_bit.max(src_bit);
    let mut parity = 0u32;
    for b in lo..hi {
        parity ^= ((f_mask >> b) & 1) as u32;
    }
    if parity == 0 {
        1.0
    } else {
        -1.0
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum LegSlot {
    Left(usize),
    Right(usize),
    Quark(usize),
    Static(usize),
}

/// Exact orthonormal SU(2) singlet tensors on k in {0, 2, 4} fundamental-2 legs.
/// Returns a list of vectors of `(bitmask_over_k_legs, coeff)`.
fn singlet_tensors_k(k: usize) -> Vec<Vec<(u8, f64)>> {
    match k {
        0 => vec![vec![(0u8, 1.0)]],
        2 => {
            // (|01> - |10>) / sqrt(2)
            let s = 1.0 / 2.0_f64.sqrt();
            vec![vec![(0b10, s), (0b01, -s)]]
        }
        4 => {
            // s1 = (1/2) (|01> - |10>)_{01} (x) (|01> - |10>)_{23}
            // s2 = (1/sqrt(12)) (2|0011> + 2|1100> - |0101> - |0110> - |1001> - |1010>)
            // bit i is leg i (0..3)
            let s1 = vec![
                (0b1010, 0.25),
                (0b0110, -0.25),
                (0b1001, -0.25),
                (0b0101, 0.25),
            ];
            let inv_s12 = 1.0 / 12.0_f64.sqrt();
            let s2 = vec![
                (0b1100, 2.0 * inv_s12),
                (0b0011, 2.0 * inv_s12),
                (0b1010, -inv_s12),
                (0b0110, -inv_s12),
                (0b1001, -inv_s12),
                (0b0101, -inv_s12),
            ];
            vec![s1, s2]
        }
        _ => vec![],
    }
}

#[derive(Clone, Debug)]
struct Singlet3DBasisState {
    j_mask: u8,
    f_occ: [u8; N_SITES_3D],
    terms: Vec<(Su2Micro3DKey, f64)>,
}

/// Enumerates an exact orthonormal SU(2) color-singlet basis (G_v^a = 0 at all 6 vertices)
/// at fixed fermion number `n_fermions = 6` (B = 0) and given static external spin-1/2 source sites.
fn enumerate_3d_singlet_basis(static_sites: &[usize]) -> Vec<Singlet3DBasisState> {
    let mut basis = Vec::new();
    let s1 = singlet_tensors_k(0);
    let s2 = singlet_tensors_k(2);
    let s4 = singlet_tensors_k(4);

    for j_mask in 0u8..(1u8 << N_EDGES_3D) {
        let mut incident_links: [Vec<LegSlot>; N_SITES_3D] = Default::default();
        for (e, &(u, v)) in EDGES_3D.iter().enumerate() {
            if ((j_mask >> e) & 1) == 1 {
                incident_links[u].push(LegSlot::Left(e));
                incident_links[v].push(LegSlot::Right(e));
            }
        }
        let mut static_count = [0usize; N_SITES_3D];
        for &sv in static_sites {
            static_count[sv] += 1;
            incident_links[sv].push(LegSlot::Static(sv));
        }

        // Determine parity of fermion occupation n_v at each vertex
        let mut even_sites = Vec::new();
        let mut odd_sites = Vec::new();
        let mut base_f_count = 0usize;
        for v in 0..N_SITES_3D {
            if incident_links[v].len() % 2 == 1 {
                odd_sites.push(v);
                base_f_count += 1;
            } else {
                even_sites.push(v);
            }
        }
        if base_f_count > N_SITES_3D || (N_SITES_3D - base_f_count) % 2 != 0 {
            continue;
        }
        let pairs_needed = (N_SITES_3D - base_f_count) / 2;
        if pairs_needed > even_sites.len() {
            continue;
        }

        // Choose which `pairs_needed` even sites get n_v = 2 (the others get n_v = 0)
        for fill_mask in 0usize..(1usize << even_sites.len()) {
            if fill_mask.count_ones() as usize != pairs_needed {
                continue;
            }
            let mut f_occ = [0u8; N_SITES_3D];
            let mut legs: [Vec<LegSlot>; N_SITES_3D] = incident_links.clone();
            for (idx, &v) in even_sites.iter().enumerate() {
                if ((fill_mask >> idx) & 1) == 1 {
                    f_occ[v] = 2;
                } else {
                    f_occ[v] = 0;
                }
            }
            for &v in &odd_sites {
                f_occ[v] = 1;
                legs[v].push(LegSlot::Quark(v));
            }

            // Build tensor choices per vertex
            let mut valid = true;
            let mut choices: [&[Vec<(u8, f64)>]; N_SITES_3D] = [&s1; N_SITES_3D];
            for v in 0..N_SITES_3D {
                match legs[v].len() {
                    0 => choices[v] = &s1,
                    2 => choices[v] = &s2,
                    4 => choices[v] = &s4,
                    _ => {
                        valid = false;
                        break;
                    }
                }
            }
            if !valid {
                continue;
            }

            // Cartesian product of intertwiner indices across the 6 vertices
            let counts: [usize; N_SITES_3D] = [
                choices[0].len(),
                choices[1].len(),
                choices[2].len(),
                choices[3].len(),
                choices[4].len(),
                choices[5].len(),
            ];
            let total_combos: usize = counts.iter().product();
            for mut combo in 0..total_combos {
                let mut iotas = [0usize; N_SITES_3D];
                for v in 0..N_SITES_3D {
                    iotas[v] = combo % counts[v];
                    combo /= counts[v];
                }

                // Expand vertex tensors over all active link and quark spin projections
                let mut map: HashMap<Su2Micro3DKey, f64> = HashMap::new();
                let mut f_base_mask = 0u16;
                for v in 0..N_SITES_3D {
                    if f_occ[v] == 2 {
                        f_base_mask |= (1u16 << (2 * v)) | (1u16 << (2 * v + 1));
                    }
                }
                // Static spins are pinned to fixed deterministic spin-down/up reference labels
                // encoded inside micro keys? Wait: in static-source sectors, static sources are
                // extra 2-state registers! Let's handle static source states by encoding static
                // spin bits cleanly inside the top bits of f_mask (bits 12..14) when present!
                let mut expand: Vec<(Su2Micro3DKey, f64)> = vec![(
                    Su2Micro3DKey {
                        f_mask: f_base_mask,
                        links: [0u8; N_EDGES_3D],
                    },
                    1.0,
                )];
                for v in 0..N_SITES_3D {
                    let tensor = &choices[v][iotas[v]];
                    let v_legs = &legs[v];
                    let mut next_expand: Vec<(Su2Micro3DKey, f64)> =
                        Vec::with_capacity(expand.len() * tensor.len());
                    for (st, amp) in &expand {
                        for &(bits, t_coeff) in tensor {
                            let mut nst = *st;
                            let mut sign = 1.0_f64;
                            for (slot_idx, &slot) in v_legs.iter().enumerate() {
                                let c = (bits >> slot_idx) & 1;
                                match slot {
                                    LegSlot::Left(e) => {
                                        // 2bar conjugation: |0>_2 -> |1>_2bar (+1), |1>_2 -> -|0>_2bar (-1)
                                        let alpha = 1 - c;
                                        if c == 1 {
                                            sign = -sign;
                                        }
                                        let beta = if nst.links[e] == 0 {
                                            0
                                        } else {
                                            su2_link_ab(nst.links[e]).1
                                        };
                                        nst.links[e] = su2_link_code(alpha, beta);
                                    }
                                    LegSlot::Right(e) => {
                                        let alpha = if nst.links[e] == 0 {
                                            0
                                        } else {
                                            su2_link_ab(nst.links[e]).0
                                        };
                                        nst.links[e] = su2_link_code(alpha, c);
                                    }
                                    LegSlot::Quark(qv) => {
                                        nst.f_mask |= 1u16 << (2 * qv + c as usize);
                                    }
                                    LegSlot::Static(sv) => {
                                        let s_slot = static_sites
                                            .iter()
                                            .position(|&x| x == sv)
                                            .unwrap();
                                        // 2bar conjugation on static antiquark? No, both static charges
                                        // transform in fundamental 2 (pseudoreal SU(2)), storing color bit
                                        // in bit (12 + s_slot).
                                        nst.f_mask |= (c as u16) << (12 + s_slot);
                                    }
                                }
                            }
                            next_expand.push((nst, amp * t_coeff * sign));
                        }
                    }
                    expand = next_expand;
                }

                for (k, amp) in expand {
                    if amp.abs() > 1e-15 {
                        *map.entry(k).or_insert(0.0) += amp;
                    }
                }
                let mut terms: Vec<(Su2Micro3DKey, f64)> = map
                    .into_iter()
                    .filter(|&(_, a)| a.abs() > 1e-14)
                    .collect();
                terms.sort_by_key(|&(k, _)| k);
                // Re-normalize for complete exactness
                let norm_sq: f64 = terms.iter().map(|&(_, a)| a * a).sum();
                if norm_sq > 1e-14 {
                    let inv = 1.0 / norm_sq.sqrt();
                    for (_, a) in &mut terms {
                        *a *= inv;
                    }
                    basis.push(Singlet3DBasisState {
                        j_mask,
                        f_occ,
                        terms,
                    });
                }
            }
        }
    }
    basis
}

/// Applies exact microscopic SU(2) Gauss generator `G_v^a` (`v in 0..6, axis in 0..3`)
/// including any static external spin-1/2 sources on `static_sites`.
fn apply_3d_gauss_gen(
    vec: &HashMap<Su2Micro3DKey, C64>,
    v: usize,
    axis: usize,
    static_sites: &[usize],
) -> HashMap<Su2Micro3DKey, C64> {
    let mut out: HashMap<Su2Micro3DKey, C64> = HashMap::new();
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        // 1. Dynamical fermion color charge Q_v^a = psi_v^dag (sigma^a / 2) psi_v
        let m_up = 2 * v;
        let m_dn = 2 * v + 1;
        for r in 0u8..2u8 {
            for c in 0u8..2u8 {
                let coeff = pauli_half(axis, r, c);
                if coeff.norm_sq() == 0.0 {
                    continue;
                }
                let src_mode = if c == 0 { m_up } else { m_dn };
                let dst_mode = if r == 0 { m_up } else { m_dn };
                if ((k.f_mask >> src_mode) & 1) == 1 {
                    let after_ann = k.f_mask & !(1u16 << src_mode);
                    if ((after_ann >> dst_mode) & 1) == 0 {
                        let nk = Su2Micro3DKey {
                            f_mask: after_ann | (1u16 << dst_mode),
                            links: k.links,
                        };
                        let e = out.entry(nk).or_insert(C64::ZERO);
                        *e = e.add(amp.mul(coeff));
                    }
                }
            }
        }
        // 2. Static external spin-1/2 sources located at vertex v
        for (s_idx, &sv) in static_sites.iter().enumerate() {
            if sv != v {
                continue;
            }
            let c_cur = ((k.f_mask >> (12 + s_idx)) & 1) as u8;
            for r in 0u8..2u8 {
                let coeff = pauli_half(axis, r, c_cur);
                if coeff.norm_sq() == 0.0 {
                    continue;
                }
                let bit = 1u16 << (12 + s_idx);
                let nf = (k.f_mask & !bit) | ((r as u16) << (12 + s_idx));
                let nk = Su2Micro3DKey {
                    f_mask: nf,
                    links: k.links,
                };
                let e = out.entry(nk).or_insert(C64::ZERO);
                *e = e.add(amp.mul(coeff));
            }
        }
        // 3. Incident link ends at vertex v
        for (edge_idx, &(u, w)) in EDGES_3D.iter().enumerate() {
            let code = k.links[edge_idx];
            if code == 0 {
                continue;
            }
            let (alpha, beta) = su2_link_ab(code);
            if u == v {
                // Outgoing edge left generator L^a = -(sigma^a)^T / 2 on alpha
                for alpha_p in 0u8..2u8 {
                    let coeff = pauli_half(axis, alpha, alpha_p).scale(-1.0);
                    if coeff.norm_sq() == 0.0 {
                        continue;
                    }
                    let mut nl = k.links;
                    nl[edge_idx] = su2_link_code(alpha_p, beta);
                    let nk = Su2Micro3DKey {
                        f_mask: k.f_mask,
                        links: nl,
                    };
                    let e = out.entry(nk).or_insert(C64::ZERO);
                    *e = e.add(amp.mul(coeff));
                }
            }
            if w == v {
                // Incoming edge right generator R^a = +(sigma^a / 2) on beta
                for beta_p in 0u8..2u8 {
                    let coeff = pauli_half(axis, beta_p, beta);
                    if coeff.norm_sq() == 0.0 {
                        continue;
                    }
                    let mut nl = k.links;
                    nl[edge_idx] = su2_link_code(alpha, beta_p);
                    let nk = Su2Micro3DKey {
                        f_mask: k.f_mask,
                        links: nl,
                    };
                    let e = out.entry(nk).or_insert(C64::ZERO);
                    *e = e.add(amp.mul(coeff));
                }
            }
        }
    }
    out
}

fn su2_3d_sparse_diff_norm(
    a: &HashMap<Su2Micro3DKey, C64>,
    b: &HashMap<Su2Micro3DKey, C64>,
) -> f64 {
    let mut diff = a.clone();
    for (&k, &v) in b {
        let e = diff.entry(k).or_insert(C64::ZERO);
        *e = e.sub(v);
    }
    diff.values().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

fn su2_3d_sparse_norm(a: &HashMap<Su2Micro3DKey, C64>) -> f64 {
    a.values().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

#[derive(Clone, Debug)]
struct Local3DUnitaryGates {
    m_quark: f64,
    t_hop: f64,
    g_sq: f64,
    beta: f64,
    dt: f64,
    // 80 x 80 exact unitary matrices for edge hopping (half-step dt/2) for P_mid = +1 and -1
    u_hop_pos: MatC,
    u_hop_neg: MatC,
    // 80 x 80 exact bare-hopping (ungauged, link=I_2) unitary control
    u_bare_hop_pos: MatC,
    u_bare_hop_neg: MatC,
    // Exact magnetic plaquette W_p operator and unitary exp(-i (dt/2) (-beta) W_p) on 5^4 = 625 link states
    w_plaq_cols: Vec<Vec<(usize, f64)>>,
    u_plaq_cols: Vec<Vec<(usize, C64)>>,
}

/// Builds exact local 80x80 edge hopping unitaries and exact 625-dim plaquette magnetic unitaries.
fn build_local_3d_gates(m_quark: f64, t_hop: f64, g_sq: f64, beta: f64, dt: f64) -> Local3DUnitaryGates {
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    // 80 = 16 local fermion states (bits 0..4: u0, u1, v0, v1) x 5 link states (0..5)
    let mut h_edge = MatC::zeros(80);
    let mut h_bare_edge = MatC::zeros(80);
    for f_loc in 0u16..16u16 {
        for link in 0u8..5u8 {
            let col = (f_loc as usize) * 5 + (link as usize);
            for a in 0u8..2u8 {
                for b in 0u8..2u8 {
                    let ml = a as usize;
                    let mr = 2 + b as usize;
                    // psi_{u,a}^dag U_{ab} psi_{v,b}
                    if ((f_loc >> mr) & 1) == 1 && ((f_loc >> ml) & 1) == 0 {
                        let sign = jw_hop_sign(f_loc, ml, mr);
                        let nf = (f_loc & !(1u16 << mr)) | (1u16 << ml);
                        if link == 0 {
                            let row = (nf as usize) * 5 + (su2_link_code(a, b) as usize);
                            h_edge.add_at(row, col, C64::from_re(t_hop * sign * inv_sqrt2));
                        } else {
                            let (ap, bp) = su2_link_ab(link);
                            let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                            if e_ab != 0.0 {
                                let row = (nf as usize) * 5;
                                h_edge.add_at(
                                    row,
                                    col,
                                    C64::from_re(t_hop * sign * inv_sqrt2 * e_ab),
                                );
                            }
                        }
                        if a == b {
                            let row_bare = (nf as usize) * 5 + (link as usize);
                            h_bare_edge.add_at(row_bare, col, C64::from_re(t_hop * sign));
                        }
                    }
                    // psi_{v,b}^dag (U^dag)_{ba} psi_{u,a}
                    if ((f_loc >> ml) & 1) == 1 && ((f_loc >> mr) & 1) == 0 {
                        let sign = jw_hop_sign(f_loc, mr, ml);
                        let nf = (f_loc & !(1u16 << ml)) | (1u16 << mr);
                        if link == 0 {
                            for ap in 0u8..2u8 {
                                for bp in 0u8..2u8 {
                                    let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                                    if e_ab != 0.0 {
                                        let row =
                                            (nf as usize) * 5 + (su2_link_code(ap, bp) as usize);
                                        h_edge.add_at(
                                            row,
                                            col,
                                            C64::from_re(t_hop * sign * inv_sqrt2 * e_ab),
                                        );
                                    }
                                }
                            }
                        } else {
                            let (ap, bp) = su2_link_ab(link);
                            if a == ap && b == bp {
                                let row = (nf as usize) * 5;
                                h_edge.add_at(row, col, C64::from_re(t_hop * sign * inv_sqrt2));
                            }
                        }
                        if a == b {
                            let row_bare = (nf as usize) * 5 + (link as usize);
                            h_bare_edge.add_at(row_bare, col, C64::from_re(t_hop * sign));
                        }
                    }
                }
            }
        }
    }
    assert!(h_edge.hermiticity_err() < 1e-14);
    assert!(h_bare_edge.hermiticity_err() < 1e-14);
    let (ev_e, vc_e, res_e) = hermitian_jacobi_eigh(&h_edge);
    assert!(res_e < 1e-12);
    let u_hop_pos = expm_neg_i_hermitian(&ev_e, &vc_e, 0.5 * dt);
    let u_hop_neg = expm_neg_i_hermitian(&ev_e, &vc_e, -0.5 * dt);
    assert!(u_hop_pos.unitarity_err() < 1e-13);

    let (ev_b, vc_b, _) = hermitian_jacobi_eigh(&h_bare_edge);
    let u_bare_hop_pos = expm_neg_i_hermitian(&ev_b, &vc_b, 0.5 * dt);
    let u_bare_hop_neg = expm_neg_i_hermitian(&ev_b, &vc_b, -0.5 * dt);

    // Build exact 625-dim sparse W_p operator for a generic oriented 4-link plaquette
    // W_p = sum_{c0, c1, c2, c3 in 0..2} U_{0, c0 c1} U_{1, c1 c2} U_{2, c2 c3} U_{3, c3 c0}
    // Note: since every plaquette link flips 0 <-> 1/2 simultaneously, we map (s0, s1, s2, s3)
    // in natural order along the loop, and reversed edges simply replace code <-> conj(code) via
    // U^dag_{b a} = sum_{a',b'} eps(a,a') eps(b,b') U_{a' b'} when indexing!
    // Wait: we just compute W_p for 4 positively oriented links U_0 U_1 U_2 U_3 directly, and
    // apply link-reversal permutation on reversed edges of P1/P2 when using it!
    // Wait: let's double check what U^dag_{ba} vs U_{ba} is:
    // U_{ab} |0> = 1/sqrt(2) |a, b>, while (U^dag)_{ab} = (U_{ba})^dag!
    // Let's write explicit `apply_u_factor(code, a, b, is_forward)` returning `Vec<(new_code, coeff)>`!
    let mut w_plaq_cols: Vec<Vec<(usize, f64)>> = vec![Vec::new(); 625];
    for c0 in 0u8..5u8 {
        for c1 in 0u8..5u8 {
            for c2 in 0u8..5u8 {
                for c3 in 0u8..5u8 {
                    let col = (((c0 as usize * 5 + c1 as usize) * 5) + c2 as usize) * 5 + c3 as usize;
                    let mut acc: HashMap<usize, f64> = HashMap::new();
                    for a0 in 0u8..2u8 {
                        for a1 in 0u8..2u8 {
                            for a2 in 0u8..2u8 {
                                for a3 in 0u8..2u8 {
                                    // U_0(a0, a1) * U_1(a1, a2) * U_2(a2, a3) * U_3(a3, a0)
                                    let f0 = u_link_apply_fwd(c0, a0, a1);
                                    if f0.is_empty() {
                                        continue;
                                    }
                                    let f1 = u_link_apply_fwd(c1, a1, a2);
                                    if f1.is_empty() {
                                        continue;
                                    }
                                    let f2 = u_link_apply_fwd(c2, a2, a3);
                                    if f2.is_empty() {
                                        continue;
                                    }
                                    let f3 = u_link_apply_fwd(c3, a3, a0);
                                    if f3.is_empty() {
                                        continue;
                                    }
                                    for &(nc0, v0) in &f0 {
                                        for &(nc1, v1) in &f1 {
                                            for &(nc2, v2) in &f2 {
                                                for &(nc3, v3) in &f3 {
                                                    let row = (((nc0 as usize * 5 + nc1 as usize)
                                                        * 5)
                                                        + nc2 as usize)
                                                        * 5
                                                        + nc3 as usize;
                                                    *acc.entry(row).or_insert(0.0) +=
                                                        v0 * v1 * v2 * v3;
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    let mut list: Vec<(usize, f64)> = acc
                        .into_iter()
                        .filter(|&(_, v)| v.abs() > 1e-15)
                        .collect();
                    list.sort_by_key(|&(r, _)| r);
                    w_plaq_cols[col] = list;
                }
            }
        }
    }

    // Diagonalize W_p via exact connected components (each component <= 16 states -> instantaneous!)
    let mut visited = vec![false; 625];
    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); 625];
    for c in 0..625 {
        for &(r, _) in &w_plaq_cols[c] {
            adj[c].push(r);
            adj[r].push(c);
        }
    }
    let mut u_plaq_cols: Vec<Vec<(usize, C64)>> = vec![Vec::new(); 625];
    for start in 0..625 {
        if visited[start] {
            continue;
        }
        let mut comp = Vec::new();
        let mut queue = vec![start];
        visited[start] = true;
        let mut head = 0;
        while head < queue.len() {
            let cur = queue[head];
            head += 1;
            comp.push(cur);
            for &nxt in &adj[cur] {
                if !visited[nxt] {
                    visited[nxt] = true;
                    queue.push(nxt);
                }
            }
        }
        comp.sort_unstable();
        let m = comp.len();
        if m == 1 {
            let idx = comp[0];
            let w0 = w_plaq_cols[idx]
                .iter()
                .find(|&&(r, _)| r == idx)
                .map(|&(_, v)| v)
                .unwrap_or(0.0);
            u_plaq_cols[idx].push((idx, C64::exp_i(0.5 * dt * beta * w0)));
            continue;
        }
        let mut pos_in_comp: HashMap<usize, usize> = HashMap::with_capacity(m);
        for (i, &g) in comp.iter().enumerate() {
            pos_in_comp.insert(g, i);
        }
        let mut w_sub = MatC::zeros(m);
        for (cj, &gcol) in comp.iter().enumerate() {
            for &(grow, val) in &w_plaq_cols[gcol] {
                let ri = pos_in_comp[&grow];
                w_sub.set(ri, cj, C64::from_re(val));
            }
        }
        assert!(w_sub.hermiticity_err() < 1e-14);
        let (ev_w, vc_w, res_w) = hermitian_jacobi_eigh(&w_sub);
        assert!(res_w < 1e-12);
        // U_plaq = exp(-i (dt/2) (-beta W_p)) = exp(+i (dt/2) beta W_p)
        let u_sub = expm_neg_i_hermitian(&ev_w, &vc_w, -0.5 * dt * beta);
        assert!(u_sub.unitarity_err() < 1e-13);
        for (cj, &gcol) in comp.iter().enumerate() {
            let mut entries = Vec::new();
            for (ri, &grow) in comp.iter().enumerate() {
                let z = u_sub.get(ri, cj);
                if z.norm_sq() > 1e-28 {
                    entries.push((grow, z));
                }
            }
            u_plaq_cols[gcol] = entries;
        }
    }

    Local3DUnitaryGates {
        m_quark,
        t_hop,
        g_sq,
        beta,
        dt,
        u_hop_pos,
        u_hop_neg,
        u_bare_hop_pos,
        u_bare_hop_neg,
        w_plaq_cols,
        u_plaq_cols,
    }
}

#[inline]
fn u_link_apply_fwd(code: u8, a: u8, b: u8) -> Vec<(u8, f64)> {
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    if code == 0 {
        vec![(su2_link_code(a, b), inv_sqrt2)]
    } else {
        let (ap, bp) = su2_link_ab(code);
        let e = su2_eps(a, ap) * su2_eps(b, bp);
        if e != 0.0 {
            vec![(0, inv_sqrt2 * e)]
        } else {
            vec![]
        }
    }
}

#[inline]
fn su2_link_conj_code(code: u8) -> (u8, f64) {
    // Reversing edge direction: |1/2; alpha, beta> <-> |1/2; beta, alpha> when mapping U^dag_{ab}
    // Wait: U^dag_{a b} = (U_{b a})^dag!
    // Check action of U^dag_{a b} vs U_{a b}:
    // (U^dag)_{a b} |0> = 1/sqrt(2) sum_{a', b'} eps(b, a') eps(a, b') |a', b'>.
    // Substitute a' <-> b': 1/sqrt(2) sum_{p, q} eps(a, p) eps(b, q) |q, p>.
    // Meanwhile under charge conjugation C: |0> -> |0>, |alpha, beta> -> sum eps |...>:
    // Wait: let's simply express U^dag_{ab} directly via epsilon conjugation:
    // U_{a' b'}^dag maps |0> -> 1/sqrt(2) sum eps(b',p) eps(a',q) |p, q> = C (U_{b' a'}) C^-1?
    // Even simpler: compute (C |code>) where C_link maps |0> -> |0>, |alpha, beta> -> (-1)^(alpha+beta) |1-alpha, 1-beta>?!
    // Let's check exact matrix elements of eps_2 = [[0, 1], [-1, 0]] on |0> -> |1>, |1> -> -|0>:
    // Notice (eps x eps) acting on |a, b>: |0,0>->|1,1>, |0,1>->-|1,0>, |1,0>->-|0,1>, |1,1>->|0,0>!
    // Check U^dag_{ab} = (eps x eps) U_{a b} (eps x eps)^T (Wait: transpose swaps indices? No, on |0>:
    // (eps x eps) (U_{ab} |0>) = 1/sqrt(2) (eps x eps) |a, b> = 1/sqrt(2) sum_{p,q} eps(a, p) eps(b, q) |p, q>?!
    // Wait: let eps_mat |a> = sum_p eps(p, a) |p>, so |0> -> -|1>, |1> -> +|0>!
    // Or let S_mat |a> = sum_p eps(a, p) |p>, so S |0> = |1>, S |1> = -|0>, and S^T = -S, S^T S = I!
    // Then S_{p, a} = eps(a, p): (S x S) U_{ab} |0> = 1/sqrt(2) sum_{p,q} eps(a, p) eps(b, q) |p, q>.
    // Compare with (U_{ba})^dag |0> = 1/sqrt(2) sum_{p,q} eps(b, p) eps(a, q) |p, q> = SWAP (S x S) U_{ab} |0>!
    // Wait: SWAP swaps (p, q)! So let R = SWAP o (S x S) on link space (which maps |0> -> |0>, and swaps alpha<->beta with S)!
    // Check R^2: (SWAP (S x S)) (SWAP (S x S)) = (S x S)^2 = (-I) x (-I) = +I! And R is orthogonal symmetric (R^T R = I)!
    // Check R U_{ab} R |1/2; p, q>:
    // Wait: R |p, q> = sum_{r, s} eps(p, s) eps(q, r) |r, s>.
    // U_{ab} |r, s> = 1/sqrt(2) eps(a, r) eps(b, s) |0>.
    // Sum over r,s: sum_r eps(q, r) eps(a, r) = delta(q, a), and sum_s eps(p, s) eps(b, s) = delta(p, b)!
    // Result: 1/sqrt(2) delta(a, q) delta(b, p) |0> = (U_{ba})^dag |1/2; p, q>!!
    // EXACT IDENTITY: (U^dag)_{ab} = R * U_{ab} * R where R |0> = |0> and R |alpha, beta> = eps(alpha, s) eps(beta, r) |r, s>!!
    if code == 0 {
        (0, 1.0)
    } else {
        let (alpha, beta) = su2_link_ab(code);
        // R |alpha, beta> = sgn_a * sgn_b |1-beta, 1-alpha>
        // where eps(0, 1) = +1, eps(1, 0) = -1: so |0> -> +|1>, |1> -> -|0>
        let mut s = 1.0_f64;
        if alpha == 1 {
            s = -s;
        }
        if beta == 1 {
            s = -s;
        }
        (su2_link_code(1 - beta, 1 - alpha), s)
    }
}

fn apply_3d_local_diag(
    vec: &HashMap<Su2Micro3DKey, C64>,
    m_quark: f64,
    g_sq: f64,
    dt_frac: f64,
) -> HashMap<Su2Micro3DKey, C64> {
    let mut out = HashMap::with_capacity(vec.len());
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-32 {
            continue;
        }
        let mut e_diag = 0.0_f64;
        for v in 0..N_SITES_3D {
            let n_v = (((k.f_mask >> (2 * v)) & 1) + ((k.f_mask >> (2 * v + 1)) & 1)) as f64;
            e_diag += if SUBLATTICE_3D[v] > 0 {
                m_quark * n_v
            } else {
                m_quark * (2.0 - n_v)
            };
        }
        for e in 0..N_EDGES_3D {
            if k.links[e] != 0 {
                e_diag += 0.5 * g_sq * 0.75;
            }
        }
        out.insert(k, amp.mul(C64::exp_i(-dt_frac * e_diag)));
    }
    out
}

fn apply_3d_local_edge_unitary(
    vec: &HashMap<Su2Micro3DKey, C64>,
    edge_idx: usize,
    gates: &Local3DUnitaryGates,
    bare_control: bool,
) -> HashMap<Su2Micro3DKey, C64> {
    let (u, v) = EDGES_3D[edge_idx];
    assert!(u < v);
    let mut out: HashMap<Su2Micro3DKey, C64> = HashMap::new();
    let u_pos = if bare_control {
        &gates.u_bare_hop_pos
    } else {
        &gates.u_hop_pos
    };
    let u_neg = if bare_control {
        &gates.u_bare_hop_neg
    } else {
        &gates.u_hop_neg
    };

    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-32 {
            continue;
        }
        // Compute outside fermion parity strictly between vertex u and vertex v
        let mut mid_ones = 0u32;
        for w in (u + 1)..v {
            mid_ones += ((k.f_mask >> (2 * w)) & 3).count_ones();
        }
        let mat = if mid_ones % 2 == 0 { u_pos } else { u_neg };

        let fu = (k.f_mask >> (2 * u)) & 3;
        let fv = (k.f_mask >> (2 * v)) & 3;
        let f_loc = (fu | (fv << 2)) as usize;
        let link = k.links[edge_idx] as usize;
        let col = f_loc * 5 + link;
        let base_f = k.f_mask & !((3u16 << (2 * u)) | (3u16 << (2 * v)));

        for row in 0..80 {
            let z = mat.get(row, col);
            if z.norm_sq() < 1e-30 {
                continue;
            }
            let nf_loc = (row / 5) as u16;
            let nlink = (row % 5) as u8;
            let nfu = nf_loc & 3;
            let nfv = (nf_loc >> 2) & 3;
            let nf = base_f | (nfu << (2 * u)) | (nfv << (2 * v));
            let mut nl = k.links;
            nl[edge_idx] = nlink;
            let nk = Su2Micro3DKey {
                f_mask: nf,
                links: nl,
            };
            let entry = out.entry(nk).or_insert(C64::ZERO);
            *entry = entry.add(amp.mul(z));
        }
    }
    out
}

fn apply_3d_local_plaq_unitary(
    vec: &HashMap<Su2Micro3DKey, C64>,
    plaq_idx: usize,
    gates: &Local3DUnitaryGates,
) -> HashMap<Su2Micro3DKey, C64> {
    let edges = PLAQS_3D[plaq_idx];
    let mut out: HashMap<Su2Micro3DKey, C64> = HashMap::new();
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-32 {
            continue;
        }
        let mut s_in = 1.0_f64;
        let mut c = [0u8; 4];
        for i in 0..4 {
            let (e_idx, fwd) = edges[i];
            if fwd {
                c[i] = k.links[e_idx];
            } else {
                let (cc, sgn) = su2_link_conj_code(k.links[e_idx]);
                c[i] = cc;
                s_in *= sgn;
            }
        }
        let col = (((c[0] as usize * 5 + c[1] as usize) * 5) + c[2] as usize) * 5 + c[3] as usize;
        for &(row, z) in &gates.u_plaq_cols[col] {
            let mut rem = row;
            let nc3 = (rem % 5) as u8;
            rem /= 5;
            let nc2 = (rem % 5) as u8;
            rem /= 5;
            let nc1 = (rem % 5) as u8;
            let nc0 = (rem / 5) as u8;
            let ncs = [nc0, nc1, nc2, nc3];
            let mut nl = k.links;
            let mut s_out = s_in;
            for i in 0..4 {
                let (e_idx, fwd) = edges[i];
                if fwd {
                    nl[e_idx] = ncs[i];
                } else {
                    let (cc, sgn) = su2_link_conj_code(ncs[i]);
                    nl[e_idx] = cc;
                    s_out *= sgn;
                }
            }
            let nk = Su2Micro3DKey {
                f_mask: k.f_mask,
                links: nl,
            };
            let entry = out.entry(nk).or_insert(C64::ZERO);
            *entry = entry.add(amp.mul(z).scale(s_out));
        }
    }
    out
}

/// Applies one full palindromic brickwork unitary step `U_gf(dt)` on the microscopic basis.
fn apply_3d_brickwork_micro(
    vec: &HashMap<Su2Micro3DKey, C64>,
    gates: &Local3DUnitaryGates,
    bare_control: bool,
) -> HashMap<Su2Micro3DKey, C64> {
    let mut cur = apply_3d_local_diag(vec, gates.m_quark, gates.g_sq, 0.5 * gates.dt);
    if !bare_control {
        cur = apply_3d_local_plaq_unitary(&cur, 0, gates);
        cur = apply_3d_local_plaq_unitary(&cur, 1, gates);
    }
    for e in 0..N_EDGES_3D {
        cur = apply_3d_local_edge_unitary(&cur, e, gates, bare_control);
    }
    for e in (0..N_EDGES_3D).rev() {
        cur = apply_3d_local_edge_unitary(&cur, e, gates, bare_control);
    }
    if !bare_control {
        cur = apply_3d_local_plaq_unitary(&cur, 1, gates);
        cur = apply_3d_local_plaq_unitary(&cur, 0, gates);
    }
    apply_3d_local_diag(&cur, gates.m_quark, gates.g_sq, 0.5 * gates.dt)
}

/// Builds the exact microscopic Hamiltonian `H_3D` applied to a sparse vector.
fn apply_3d_hamiltonian_micro(
    vec: &HashMap<Su2Micro3DKey, C64>,
    m_quark: f64,
    t_hop: f64,
    g_sq: f64,
    beta: f64,
    gates: &Local3DUnitaryGates,
) -> HashMap<Su2Micro3DKey, C64> {
    let mut out: HashMap<Su2Micro3DKey, C64> = HashMap::new();
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-32 {
            continue;
        }
        // 1. Diagonal mass + electric Casimir energy
        let mut e_diag = 0.0_f64;
        for v in 0..N_SITES_3D {
            let n_v = (((k.f_mask >> (2 * v)) & 1) + ((k.f_mask >> (2 * v + 1)) & 1)) as f64;
            e_diag += if SUBLATTICE_3D[v] > 0 {
                m_quark * n_v
            } else {
                m_quark * (2.0 - n_v)
            };
        }
        for e in 0..N_EDGES_3D {
            if k.links[e] != 0 {
                e_diag += 0.5 * g_sq * 0.75;
            }
        }
        let e = out.entry(k).or_insert(C64::ZERO);
        *e = e.add(amp.scale(e_diag));

        // 2. Covariant staggered fermion hopping across all 7 edges
        if t_hop.abs() > 0.0 {
            for (edge_idx, &(u, v)) in EDGES_3D.iter().enumerate() {
                for a in 0u8..2u8 {
                    for b in 0u8..2u8 {
                        let ml = 2 * u + a as usize;
                        let mr = 2 * v + b as usize;
                        if ((k.f_mask >> mr) & 1) == 1 && ((k.f_mask >> ml) & 1) == 0 {
                            let sign = jw_hop_sign(k.f_mask, ml, mr);
                            let nf = (k.f_mask & !(1u16 << mr)) | (1u16 << ml);
                            if k.links[edge_idx] == 0 {
                                let mut nl = k.links;
                                nl[edge_idx] = su2_link_code(a, b);
                                let nk = Su2Micro3DKey { f_mask: nf, links: nl };
                                let entry = out.entry(nk).or_insert(C64::ZERO);
                                *entry = entry.add(amp.scale(t_hop * sign * inv_sqrt2));
                            } else {
                                let (ap, bp) = su2_link_ab(k.links[edge_idx]);
                                let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                                if e_ab != 0.0 {
                                    let mut nl = k.links;
                                    nl[edge_idx] = 0;
                                    let nk = Su2Micro3DKey { f_mask: nf, links: nl };
                                    let entry = out.entry(nk).or_insert(C64::ZERO);
                                    *entry = entry.add(amp.scale(t_hop * sign * inv_sqrt2 * e_ab));
                                }
                            }
                        }
                        if ((k.f_mask >> ml) & 1) == 1 && ((k.f_mask >> mr) & 1) == 0 {
                            let sign = jw_hop_sign(k.f_mask, mr, ml);
                            let nf = (k.f_mask & !(1u16 << ml)) | (1u16 << mr);
                            if k.links[edge_idx] == 0 {
                                for ap in 0u8..2u8 {
                                    for bp in 0u8..2u8 {
                                        let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                                        if e_ab != 0.0 {
                                            let mut nl = k.links;
                                            nl[edge_idx] = su2_link_code(ap, bp);
                                            let nk = Su2Micro3DKey { f_mask: nf, links: nl };
                                            let entry = out.entry(nk).or_insert(C64::ZERO);
                                            *entry = entry
                                                .add(amp.scale(t_hop * sign * inv_sqrt2 * e_ab));
                                        }
                                    }
                                }
                            } else {
                                let (ap, bp) = su2_link_ab(k.links[edge_idx]);
                                if a == ap && b == bp {
                                    let mut nl = k.links;
                                    nl[edge_idx] = 0;
                                    let nk = Su2Micro3DKey { f_mask: nf, links: nl };
                                    let entry = out.entry(nk).or_insert(C64::ZERO);
                                    *entry = entry.add(amp.scale(t_hop * sign * inv_sqrt2));
                                }
                            }
                        }
                    }
                }
            }
        }

        // 3. Magnetic plaquette terms -beta * (W_P1 + W_P2)
        if beta.abs() > 0.0 {
            for p_idx in 0..2 {
                let edges = PLAQS_3D[p_idx];
                let mut s_in = 1.0_f64;
                let mut c = [0u8; 4];
                for i in 0..4 {
                    let (e_idx, fwd) = edges[i];
                    if fwd {
                        c[i] = k.links[e_idx];
                    } else {
                        let (cc, sgn) = su2_link_conj_code(k.links[e_idx]);
                        c[i] = cc;
                        s_in *= sgn;
                    }
                }
                let col =
                    (((c[0] as usize * 5 + c[1] as usize) * 5) + c[2] as usize) * 5 + c[3] as usize;
                for &(row, wval) in &gates.w_plaq_cols[col] {
                    let mut rem = row;
                    let nc3 = (rem % 5) as u8;
                    rem /= 5;
                    let nc2 = (rem % 5) as u8;
                    rem /= 5;
                    let nc1 = (rem % 5) as u8;
                    let nc0 = (rem / 5) as u8;
                    let ncs = [nc0, nc1, nc2, nc3];
                    let mut nl = k.links;
                    let mut s_out = s_in;
                    for i in 0..4 {
                        let (e_idx, fwd) = edges[i];
                        if fwd {
                            nl[e_idx] = ncs[i];
                        } else {
                            let (cc, sgn) = su2_link_conj_code(ncs[i]);
                            nl[e_idx] = cc;
                            s_out *= sgn;
                        }
                    }
                    let nk = Su2Micro3DKey {
                        f_mask: k.f_mask,
                        links: nl,
                    };
                    let entry = out.entry(nk).or_insert(C64::ZERO);
                    *entry = entry.add(amp.scale(-beta * wval * s_out));
                }
            }
        }
    }
    out
}

struct Singlet3DOperatorSet {
    basis: Vec<Singlet3DBasisState>,
    dim: usize,
    h_mat: SparseColMatC,
    u_diag_half: Vec<C64>,
    u_plaqs: [SparseColMatC; 2],
    u_edges: Vec<SparseColMatC>,
    max_singlet_leakage_err: f64,
    max_gate_unitarity_err: f64,
    u_gf_unitarity_err: f64,
    u_gf_reversal_err: f64,
}

impl Singlet3DOperatorSet {
    fn apply_u_gf(&self, psi: &[C64]) -> Vec<C64> {
        let mut cur: Vec<C64> = psi
            .iter()
            .zip(self.u_diag_half.iter())
            .map(|(a, d)| a.mul(*d))
            .collect();
        cur = self.u_plaqs[0].apply(&cur);
        cur = self.u_plaqs[1].apply(&cur);
        for e in 0..N_EDGES_3D {
            cur = self.u_edges[e].apply(&cur);
        }
        for e in (0..N_EDGES_3D).rev() {
            cur = self.u_edges[e].apply(&cur);
        }
        cur = self.u_plaqs[1].apply(&cur);
        cur = self.u_plaqs[0].apply(&cur);
        for i in 0..self.dim {
            cur[i] = cur[i].mul(self.u_diag_half[i]);
        }
        cur
    }

    fn apply_u_gf_dag(&self, psi: &[C64]) -> Vec<C64> {
        let mut cur: Vec<C64> = psi
            .iter()
            .zip(self.u_diag_half.iter())
            .map(|(a, d)| a.mul(d.conj()))
            .collect();
        cur = self.u_plaqs[0].apply_dag(&cur);
        cur = self.u_plaqs[1].apply_dag(&cur);
        for e in 0..N_EDGES_3D {
            cur = self.u_edges[e].apply_dag(&cur);
        }
        for e in (0..N_EDGES_3D).rev() {
            cur = self.u_edges[e].apply_dag(&cur);
        }
        cur = self.u_plaqs[1].apply_dag(&cur);
        cur = self.u_plaqs[0].apply_dag(&cur);
        for i in 0..self.dim {
            cur[i] = cur[i].mul(self.u_diag_half[i].conj());
        }
        cur
    }
}

fn project_micro_operator_to_singlet(
    basis: &[Singlet3DBasisState],
    micro_vecs: &[HashMap<Su2Micro3DKey, C64>],
    inv_idx: &HashMap<Su2Micro3DKey, Vec<(usize, f64)>>,
    op: impl Fn(&HashMap<Su2Micro3DKey, C64>) -> HashMap<Su2Micro3DKey, C64>,
) -> (SparseColMatC, f64) {
    let dim = basis.len();
    let mut out = SparseColMatC::zeros(dim);
    let mut max_leakage = 0.0_f64;
    for j in 0..dim {
        let img = op(&micro_vecs[j]);
        let mut col_acc: HashMap<usize, C64> = HashMap::new();
        for (&k, &z) in &img {
            if let Some(targets) = inv_idx.get(&k) {
                for &(i, coeff) in targets {
                    let e = col_acc.entry(i).or_insert(C64::ZERO);
                    *e = e.add(z.scale(coeff));
                }
            }
        }
        let mut resid = img;
        let mut entries: Vec<(usize, C64)> = Vec::new();
        for (i, z) in col_acc {
            if z.norm_sq() > 1e-28 {
                entries.push((i, z));
                for &(k, coeff) in &basis[i].terms {
                    let e = resid.entry(k).or_insert(C64::ZERO);
                    *e = e.sub(z.scale(coeff));
                }
            }
        }
        entries.sort_by_key(|&(i, _)| i);
        out.cols[j] = entries;
        let leak = su2_3d_sparse_norm(&resid);
        max_leakage = max_leakage.max(leak);
    }
    (out, max_leakage)
}

fn build_3d_singlet_operators(
    basis: Vec<Singlet3DBasisState>,
    gates: &Local3DUnitaryGates,
    build_unitary_gates: bool,
) -> Singlet3DOperatorSet {
    let dim = basis.len();
    let mut micro_vecs: Vec<HashMap<Su2Micro3DKey, C64>> = Vec::with_capacity(dim);
    let mut inv_idx: HashMap<Su2Micro3DKey, Vec<(usize, f64)>> = HashMap::new();
    for (i, st) in basis.iter().enumerate() {
        let mut map = HashMap::with_capacity(st.terms.len());
        for &(k, coeff) in &st.terms {
            map.insert(k, C64::from_re(coeff));
            inv_idx.entry(k).or_default().push((i, coeff));
        }
        micro_vecs.push(map);
    }

    let (h_mat, mut max_leakage) = project_micro_operator_to_singlet(
        &basis,
        &micro_vecs,
        &inv_idx,
        |v| {
            apply_3d_hamiltonian_micro(
                v,
                gates.m_quark,
                gates.t_hop,
                gates.g_sq,
                gates.beta,
                gates,
            )
        },
    );

    let mut u_diag_half = vec![C64::ONE; dim];
    for (i, st) in basis.iter().enumerate() {
        let mut e_diag = 0.0_f64;
        for v in 0..N_SITES_3D {
            let n_v = st.f_occ[v] as f64;
            e_diag += if SUBLATTICE_3D[v] > 0 {
                gates.m_quark * n_v
            } else {
                gates.m_quark * (2.0 - n_v)
            };
        }
        e_diag += 0.5 * gates.g_sq * 0.75 * (st.j_mask.count_ones() as f64);
        u_diag_half[i] = C64::exp_i(-0.5 * gates.dt * e_diag);
    }

    let mut max_gate_unit_err = 0.0_f64;
    let mut u_plaqs = [SparseColMatC::zeros(dim), SparseColMatC::zeros(dim)];
    let mut u_edges = Vec::with_capacity(N_EDGES_3D);

    if build_unitary_gates {
        for p in 0..2 {
            let (up, leak) = project_micro_operator_to_singlet(&basis, &micro_vecs, &inv_idx, |v| {
                apply_3d_local_plaq_unitary(v, p, gates)
            });
            max_leakage = max_leakage.max(leak);
            max_gate_unit_err = max_gate_unit_err.max(up.unitarity_err_exact());
            u_plaqs[p] = up;
        }
        if gates.t_hop.abs() == 0.0 {
            for _ in 0..N_EDGES_3D {
                let mut ue = SparseColMatC::zeros(dim);
                for j in 0..dim {
                    ue.cols[j].push((j, C64::ONE));
                }
                max_gate_unit_err = max_gate_unit_err.max(ue.unitarity_err_exact());
                u_edges.push(ue);
            }
        } else {
            for e in 0..N_EDGES_3D {
                let (ue, leak) =
                    project_micro_operator_to_singlet(&basis, &micro_vecs, &inv_idx, |v| {
                        apply_3d_local_edge_unitary(v, e, gates, false)
                    });
                max_leakage = max_leakage.max(leak);
                max_gate_unit_err = max_gate_unit_err.max(ue.unitarity_err_exact());
                u_edges.push(ue);
            }
        }
    }

    let mut ops = Singlet3DOperatorSet {
        basis,
        dim,
        h_mat,
        u_diag_half,
        u_plaqs,
        u_edges,
        max_singlet_leakage_err: max_leakage,
        max_gate_unitarity_err: max_gate_unit_err,
        u_gf_unitarity_err: 0.0,
        u_gf_reversal_err: 0.0,
    };

    if build_unitary_gates {
        let mut unit_err = 0.0_f64;
        let mut rev_err = 0.0_f64;
        let mut col = vec![C64::ZERO; dim];
        for j in 0..dim {
            col[j] = C64::ONE;
            let uj = ops.apply_u_gf(&col);
            let n2 = vec_norm_c(&uj);
            unit_err = unit_err.max((n2 - 1.0).abs());
            let back = ops.apply_u_gf_dag(&uj);
            col[j] = C64::ZERO;
            for i in 0..dim {
                let target = if i == j { C64::ONE } else { C64::ZERO };
                rev_err = rev_err.max(back[i].sub(target).norm());
            }
        }
        ops.u_gf_unitarity_err = unit_err;
        ops.u_gf_reversal_err = rev_err;
    }

    ops
}

fn project_micro_vec_to_singlet(
    dim: usize,
    basis: &[Singlet3DBasisState],
    v: &HashMap<Su2Micro3DKey, C64>,
) -> Vec<C64> {
    let mut out = vec![C64::ZERO; dim];
    for (i, st) in basis.iter().enumerate() {
        let mut acc = C64::ZERO;
        for &(k, coeff) in &st.terms {
            if let Some(&val) = v.get(&k) {
                acc = acc.add(val.scale(coeff));
            }
        }
        out[i] = acc;
    }
    out
}

/// Applies gauge-invariant meson creator M_{dst, src} = sum_{a,b} psi_{dst, a}^dag U_{e, ab} psi_{src, b}
/// (or adjoint if edge goes dst -> src) in the microscopic basis.
fn apply_meson_creator_micro(
    vec: &HashMap<Su2Micro3DKey, C64>,
    edge_idx: usize,
    dst_site: usize,
    src_site: usize,
) -> HashMap<Su2Micro3DKey, C64> {
    let (eu, ev) = EDGES_3D[edge_idx];
    let fwd = eu == dst_site && ev == src_site;
    assert!(fwd || (eu == src_site && ev == dst_site));
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    let mut out: HashMap<Su2Micro3DKey, C64> = HashMap::new();
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-32 {
            continue;
        }
        for a in 0u8..2u8 {
            for b in 0u8..2u8 {
                let m_dst = 2 * dst_site + a as usize;
                let m_src = 2 * src_site + b as usize;
                if ((k.f_mask >> m_src) & 1) == 1 && ((k.f_mask >> m_dst) & 1) == 0 {
                    let sign = jw_hop_sign(k.f_mask, m_dst, m_src);
                    let nf = (k.f_mask & !(1u16 << m_src)) | (1u16 << m_dst);
                    if fwd {
                        if k.links[edge_idx] == 0 {
                            let mut nl = k.links;
                            nl[edge_idx] = su2_link_code(a, b);
                            let e = out
                                .entry(Su2Micro3DKey { f_mask: nf, links: nl })
                                .or_insert(C64::ZERO);
                            *e = e.add(amp.scale(sign * inv_sqrt2));
                        } else {
                            let (ap, bp) = su2_link_ab(k.links[edge_idx]);
                            let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                            if e_ab != 0.0 {
                                let mut nl = k.links;
                                nl[edge_idx] = 0;
                                let e = out
                                    .entry(Su2Micro3DKey { f_mask: nf, links: nl })
                                    .or_insert(C64::ZERO);
                                *e = e.add(amp.scale(sign * inv_sqrt2 * e_ab));
                            }
                        }
                    } else {
                        // dst = ev, src = eu -> psi_{ev, a}^dag (U^dag)_{a b} psi_{eu, b}
                        if k.links[edge_idx] == 0 {
                            for ap in 0u8..2u8 {
                                for bp in 0u8..2u8 {
                                    let e_ab = su2_eps(b, ap) * su2_eps(a, bp);
                                    if e_ab != 0.0 {
                                        let mut nl = k.links;
                                        nl[edge_idx] = su2_link_code(ap, bp);
                                        let e = out
                                            .entry(Su2Micro3DKey { f_mask: nf, links: nl })
                                            .or_insert(C64::ZERO);
                                        *e = e.add(amp.scale(sign * inv_sqrt2 * e_ab));
                                    }
                                }
                            }
                        } else {
                            let (ap, bp) = su2_link_ab(k.links[edge_idx]);
                            if b == ap && a == bp {
                                let mut nl = k.links;
                                nl[edge_idx] = 0;
                                let e = out
                                    .entry(Su2Micro3DKey { f_mask: nf, links: nl })
                                    .or_insert(C64::ZERO);
                                *e = e.add(amp.scale(sign * inv_sqrt2));
                            }
                        }
                    }
                }
            }
        }
    }
    out
}

/// Computes bipartite entanglement entropy across Subsystem A = ({1, 2}, e1) vs B = ({0, 3, 4, 5}, other 6 links).
fn bipartite_3d_entanglement(basis: &[Singlet3DBasisState], psi: &[C64]) -> f64 {
    #[derive(Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
    struct KeyB {
        f_b: u16, // bits for sites 0, 3, 4, 5
        links_b: [u8; 6],
    }
    let mut a_keys: Vec<(u8, u8)> = Vec::new();
    let mut by_b: HashMap<KeyB, HashMap<(u8, u8), C64>> = HashMap::new();
    for (idx, st) in basis.iter().enumerate() {
        let amp = psi[idx];
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        for &(mk, coeff) in &st.terms {
            let f_a = ((mk.f_mask >> 2) & 0b1111) as u8;
            let link_a = mk.links[1];
            let ak = (f_a, link_a);
            a_keys.push(ak);
            let fb = (mk.f_mask & 0b11) | ((mk.f_mask >> 6) << 2);
            let kb = KeyB {
                f_b: fb,
                links_b: [
                    mk.links[0],
                    mk.links[2],
                    mk.links[3],
                    mk.links[4],
                    mk.links[5],
                    mk.links[6],
                ],
            };
            let entry = by_b.entry(kb).or_default().entry(ak).or_insert(C64::ZERO);
            *entry = entry.add(amp.scale(coeff));
        }
    }
    a_keys.sort_unstable();
    a_keys.dedup();
    let na = a_keys.len();
    let mut a_idx: HashMap<(u8, u8), usize> = HashMap::with_capacity(na);
    for (i, &k) in a_keys.iter().enumerate() {
        a_idx.insert(k, i);
    }
    let mut rho = MatC::zeros(na);
    for map_a in by_b.values() {
        let vec_a: Vec<(usize, C64)> = map_a.iter().map(|(&k, &v)| (a_idx[&k], v)).collect();
        for &(i, ai) in &vec_a {
            for &(j, aj) in &vec_a {
                rho.add_at(i, j, ai.mul(aj.conj()));
            }
        }
    }
    vn_entropy_hermitian(&rho)
}

/// Runs uncoupled free-meson control U_A (x) U_B (e1 meson on (1,2) with link e1, e5 meson on (4,5) with link e5, zero bridge).
fn run_uncoupled_free_meson_control(
    m_quark: f64,
    t_hop: f64,
    g_sq: f64,
    dt: f64,
    steps: usize,
) -> f64 {
    // Each meson lives on a decoupled 2-site + 1-link SU(2) singlet system (3 physical states:
    // |0>: vac |0>, |1>: 1-meson |2,0 or 1,1 + link>, |2>: 2-fermion |2,2 or 0,0>), exact unitary.
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    let mut h2 = MatC::zeros(3);
    // |0>: Dirac sea (n_u=0, n_v=2, link=0), diag = 0
    // |1>: 1 meson (n_u=1, n_v=1, link=1/2 singlet), diag = 2m + 3/8 g^2
    // |2>: pair (n_u=2, n_v=0, link=0), diag = 4m
    // Couplings: <1 | H_hop | 0> = sqrt(2) * t, <2 | H_hop | 1> = sqrt(2) * t
    let d1 = 2.0 * m_quark + 0.5 * g_sq * 0.75;
    let d2 = 4.0 * m_quark;
    h2.set(1, 1, C64::from_re(d1));
    h2.set(2, 2, C64::from_re(d2));
    let hop_elem = C64::from_re(2.0 * t_hop * inv_sqrt2);
    h2.set(0, 1, hop_elem);
    h2.set(1, 0, hop_elem);
    h2.set(1, 2, hop_elem);
    h2.set(2, 1, hop_elem);
    let (ev, vc, _) = hermitian_jacobi_eigh(&h2);
    let u1 = expm_neg_i_hermitian(&ev, &vc, dt);
    let mut s_max = 0.0_f64;
    // Start in |1> (x) |1> in the 9-dim tensor-product space and evolve under U_1 (x) U_1
    let mut psi = vec![C64::ZERO; 9];
    psi[1 * 3 + 1] = C64::ONE;
    for _ in 0..steps {
        let mut next = vec![C64::ZERO; 9];
        for i in 0..3 {
            for k in 0..3 {
                let mut acc = C64::ZERO;
                for j in 0..3 {
                    let u_ij = u1.get(i, j);
                    for l in 0..3 {
                        acc = acc.add(u_ij.mul(u1.get(k, l)).mul(psi[j * 3 + l]));
                    }
                }
                next[i * 3 + k] = acc;
            }
        }
        psi = next;
        let mut rho_a = MatC::zeros(3);
        for i in 0..3 {
            for j in 0..3 {
                let mut tr_val = C64::ZERO;
                for k in 0..3 {
                    tr_val = tr_val.add(psi[i * 3 + k].mul(psi[j * 3 + k].conj()));
                }
                rho_a.set(i, j, tr_val);
            }
        }
        s_max = s_max.max(vn_entropy_hermitian(&rho_a));
    }
    s_max
}

struct Part1Result {
    dim_phys_b0: usize,
    max_basis_orthonorm_err: f64,
    max_basis_gauss_err: f64,
    max_singlet_leakage_err: f64,
    max_gate_unitarity_err: f64,
    u_gf_unitarity_err: f64,
    u_gf_reversal_err: f64,
    micro_nonsinglet_probes: usize,
    micro_min_probe_gauss_norm: f64,
    micro_min_gen_gauss_norm: f64,
    micro_u_gf_gauss_comm_err: f64,
    micro_u_bare_gauss_comm_err: f64,
    light_cone_dist2_err: f64,
    bare_parity_freeze_cross_prob: f64,
    dyn_parity_lift_cross_prob: f64,
    // Hadron masses
    m_quark: f64,
    t_hop: f64,
    g_sq: f64,
    beta: f64,
    dt: f64,
    steps: usize,
    e_vac: f64,
    e_1meson: f64,
    m_meson: f64,
    e_2meson: f64,
    two_meson_gauge_shift: f64,
    zero_link_free_2body_err: f64,
    // Experiment A: Meson-Meson Scattering
    scatter_init_gauss_err: f64,
    scatter_init_s_ent: f64,
    scatter_min_singlet_purity: f64,
    scatter_max_p_scatter: f64,
    scatter_max_p_rearranged: f64,
    scatter_max_s_ent: f64,
    scatter_final_s_ent: f64,
    scatter_free_control_s_ent: f64,
    // Experiment B: Dynamical String Breaking
    m_sb: f64,
    g_sq_sb: f64,
    sigma_sb: f64,
    r_sb_threshold: f64,
    sb_distances: Vec<StringBreakDistRow>,
    sb_crossing_scan: Vec<StringBreakCrossRow>,
    sb_avoided_gap_min: f64,
    sb_quenched_gap_min: f64,
    sb_quenched_r3_v: f64,
    sb_realtime_max_p_broken: f64,
    sb_realtime_max_n_pair: f64,
    sb_realtime_min_n_links: f64,
    sb_realtime_quenched_p_broken: f64,
    // Experiment C: Glueball -> 2 Mesons Decay
    m_glueball_diag: f64,
    m_glueball_pure: f64,
    glueball_init_singlet_err: f64,
    glueball_max_p_2meson: f64,
    glueball_final_p_2meson: f64,
    glueball_min_survival: f64,
    glueball_max_n_pairs: f64,
    glueball_pure_gauge_control_p_2meson: f64,
}

struct StringBreakDistRow {
    r: usize,
    x_src: usize,
    y_sink: usize,
    dim_phys: usize,
    v_dyn: f64,
    v_quenched: f64,
    n_pair: f64,
    n_links: f64,
    max_gauss_err: f64,
}

struct StringBreakCrossRow {
    g_sq: f64,
    sigma_r3: f64,
    e0_rel: f64,
    e1_rel: f64,
    gap_e1_e0: f64,
    n_pair_gs: f64,
    n_links_gs: f64,
}

fn run_part1_3d_su2(smoke: bool) -> Part1Result {
    let m_quark = 0.55_f64;
    let t_hop = 0.70_f64;
    let g_sq = 4.0_f64;
    let beta = 0.45_f64;
    let dt = 0.30_f64;
    let steps = if smoke { 18 } else { 40 };

    let gates = build_local_3d_gates(m_quark, t_hop, g_sq, beta, dt);

    // 1. Microscopic non-singlet Gauss commutation, light cone, and Z_2 parity lift checks
    let probes: [Su2Micro3DKey; 8] = [
        Su2Micro3DKey {
            f_mask: (1 << 0) | (3 << 2) | (3 << 6) | (3 << 8),
            links: [su2_link_code(1, 0), 0, 0, 0, 0, 0, 0],
        },
        Su2Micro3DKey {
            f_mask: (1 << 2) | (3 << 6) | (3 << 8),
            links: [su2_link_code(0, 0), su2_link_code(1, 1), 0, 0, 0, 0, 0],
        },
        Su2Micro3DKey {
            f_mask: (1 << 4) | (3 << 2) | (3 << 8),
            links: [0, su2_link_code(1, 0), su2_link_code(0, 1), 0, 0, 0, 0],
        },
        Su2Micro3DKey {
            f_mask: (1 << 6) | (3 << 2) | (3 << 8),
            links: [0, 0, su2_link_code(0, 0), su2_link_code(1, 1), 0, 0, 0],
        },
        Su2Micro3DKey {
            f_mask: (1 << 8) | (3 << 2) | (3 << 6),
            links: [0, 0, 0, su2_link_code(0, 1), su2_link_code(1, 0), 0, 0],
        },
        Su2Micro3DKey {
            f_mask: (1 << 10) | (3 << 2) | (3 << 6) | (3 << 8),
            links: [0, 0, 0, 0, su2_link_code(0, 0), su2_link_code(1, 1), 0],
        },
        Su2Micro3DKey {
            f_mask: (1 << 1) | (1 << 5) | (1 << 9) | (3 << 6),
            links: [
                su2_link_code(0, 1),
                0,
                su2_link_code(1, 0),
                0,
                0,
                su2_link_code(0, 0),
                su2_link_code(1, 1),
            ],
        },
        Su2Micro3DKey {
            f_mask: (1 << 0) | (1 << 2) | (1 << 4) | (1 << 6) | (1 << 8) | (1 << 10),
            links: [
                su2_link_code(1, 0),
                su2_link_code(1, 0),
                su2_link_code(1, 0),
                0,
                su2_link_code(1, 0),
                su2_link_code(1, 0),
                0,
            ],
        },
    ];

    let mut min_probe_gauss_norm = f64::INFINITY;
    let mut max_gen_norm = [0.0_f64; 18];
    let mut micro_u_gf_gauss_comm_err = 0.0_f64;
    let mut micro_u_bare_gauss_comm_err = 0.0_f64;
    let static_empty: [usize; 0] = [];

    for &pk in &probes {
        let mut psi = HashMap::new();
        psi.insert(pk, C64::ONE);
        let u_psi = apply_3d_brickwork_micro(&psi, &gates, false);
        let ub_psi = apply_3d_brickwork_micro(&psi, &gates, true);
        let mut probe_max = 0.0_f64;
        for v in 0..N_SITES_3D {
            for axis in 0..3 {
                let g_psi = apply_3d_gauss_gen(&psi, v, axis, &static_empty);
                let gn = su2_3d_sparse_norm(&g_psi);
                probe_max = probe_max.max(gn);
                let gidx = 3 * v + axis;
                max_gen_norm[gidx] = max_gen_norm[gidx].max(gn);

                let g_u_psi = apply_3d_gauss_gen(&u_psi, v, axis, &static_empty);
                let u_g_psi = apply_3d_brickwork_micro(&g_psi, &gates, false);
                micro_u_gf_gauss_comm_err =
                    micro_u_gf_gauss_comm_err.max(su2_3d_sparse_diff_norm(&g_u_psi, &u_g_psi));

                let g_ub_psi = apply_3d_gauss_gen(&ub_psi, v, axis, &static_empty);
                let ub_g_psi = apply_3d_brickwork_micro(&g_psi, &gates, true);
                micro_u_bare_gauss_comm_err = micro_u_bare_gauss_comm_err
                    .max(su2_3d_sparse_diff_norm(&g_ub_psi, &ub_g_psi));
            }
        }
        min_probe_gauss_norm = min_probe_gauss_norm.min(probe_max);
    }
    let micro_min_gen_gauss_norm = max_gen_norm.iter().copied().fold(f64::INFINITY, f64::min);

    // 2. Exact 1-hop causal light cone check on single edge gate e1 = (1, 2)
    // Observable on distant site 5 (distance >= 2 from {1, 2}): occupation <n_5>
    let mut lc_state = HashMap::new();
    lc_state.insert(
        Su2Micro3DKey {
            f_mask: (1 << 2) | (1 << 4) | (1 << 10),
            links: [0, su2_link_code(0, 1), 0, 0, 0, 0, 0],
        },
        C64::ONE,
    );
    let lc_after = apply_3d_local_edge_unitary(&lc_state, 1, &gates, false);
    let n5_before: f64 = lc_state
        .iter()
        .map(|(&k, &z)| z.norm_sq() * ((((k.f_mask >> 10) & 1) + ((k.f_mask >> 11) & 1)) as f64))
        .sum();
    let n5_after: f64 = lc_after
        .iter()
        .map(|(&k, &z)| z.norm_sq() * ((((k.f_mask >> 10) & 1) + ((k.f_mask >> 11) & 1)) as f64))
        .sum();
    let light_cone_dist2_err = (n5_before - n5_after).abs();

    // 3. Exact physical color-singlet basis enumeration (B = 0, N_f = 6)
    let basis = enumerate_3d_singlet_basis(&static_empty);
    let dim = basis.len();
    let mut max_basis_orthonorm_err = 0.0_f64;
    let mut max_basis_gauss_err = 0.0_f64;
    let mut micro_vecs = Vec::with_capacity(dim);
    for st in &basis {
        let map: HashMap<Su2Micro3DKey, C64> =
            st.terms.iter().map(|&(k, c)| (k, C64::from_re(c))).collect();
        micro_vecs.push(map);
    }
    for i in 0..dim {
        // Check normalization and annihilation by all 18 SU(2) Gauss generators
        let norm_sq: f64 = basis[i].terms.iter().map(|&(_, c)| c * c).sum();
        max_basis_orthonorm_err = max_basis_orthonorm_err.max((norm_sq - 1.0).abs());
        for v in 0..N_SITES_3D {
            for axis in 0..3 {
                let gv = apply_3d_gauss_gen(&micro_vecs[i], v, axis, &static_empty);
                max_basis_gauss_err = max_basis_gauss_err.max(su2_3d_sparse_norm(&gv));
            }
        }
        for j in (i + 1)..dim {
            // Fast overlap via sorted term merge
            let ti = &basis[i].terms;
            let tj = &basis[j].terms;
            let (mut a, mut b) = (0usize, 0usize);
            let mut dot = 0.0_f64;
            while a < ti.len() && b < tj.len() {
                match ti[a].0.cmp(&tj[b].0) {
                    std::cmp::Ordering::Less => a += 1,
                    std::cmp::Ordering::Greater => b += 1,
                    std::cmp::Ordering::Equal => {
                        dot += ti[a].1 * tj[b].1;
                        a += 1;
                        b += 1;
                    }
                }
            }
            max_basis_orthonorm_err = max_basis_orthonorm_err.max(dot.abs());
        }
    }

    let ops = build_3d_singlet_operators(basis, &gates, true);
    assert!(ops.h_mat.hermiticity_err() < 1e-13);

    // Spectrum (vacuum, 1-meson, dressed 2-meson) via Lanczos
    let (low_evals, low_vecs, _) = lanczos_lowest_k(&ops.h_mat, 48, 220);
    for req_k in 0..2 {
        let hv = ops.h_mat.apply(&low_vecs[req_k]);
        let mut rsq = 0.0_f64;
        for row in 0..dim {
            rsq += hv[row].sub(low_vecs[req_k][row].scale(low_evals[req_k])).norm_sq();
        }
        assert!(rsq.sqrt() < 1e-10, "low_evals[{}] res={}", req_k, rsq.sqrt());
    }
    let e_vac = low_evals[0];
    let e_1meson = low_evals[1];
    let m_meson = e_1meson - e_vac;

    // Dirac sea bare vacuum in physical basis: even sites {0,2,5}=0, odd sites {1,3,4}=2, links=0
    let vac_f_mask: u16 = (3 << (2 * 1)) | (3 << (2 * 3)) | (3 << (2 * 4));
    let mut vac_micro = HashMap::new();
    vac_micro.insert(
        Su2Micro3DKey {
            f_mask: vac_f_mask,
            links: [0u8; N_EDGES_3D],
        },
        C64::ONE,
    );

    // Lifting of bare-U's Z_2 line-parity freeze:
    // Prepare single meson M_{21} |vac> strictly on XY edge e1 = (1, 2) (zero excitations on P2 site 4 or 5!)
    let m1_micro = apply_meson_creator_micro(&vac_micro, 1, 2, 1);
    let mut psi_m1 = project_micro_vec_to_singlet(dim, &ops.basis, &m1_micro);
    let nm1 = vec_norm_c(&psi_m1);
    for z in &mut psi_m1 {
        *z = z.scale(1.0 / nm1);
    }
    let mut dyn_parity_lift_cross_prob = 0.0_f64;
    let mut p_cur = psi_m1.clone();
    for _ in 0..steps {
        p_cur = ops.apply_u_gf(&p_cur);
        // Exact Z_2 parity-flip probability on transverse YZ line {4, 5}: (n_4 + n_5) mod 2 == 1
        let mut p_cross = 0.0_f64;
        for (idx, st) in ops.basis.iter().enumerate() {
            if ((st.f_occ[4] + st.f_occ[5]) % 2) == 1 {
                p_cross += p_cur[idx].norm_sq();
            }
        }
        dyn_parity_lift_cross_prob = dyn_parity_lift_cross_prob.max(p_cross);
    }
    // Genuine simulated bare-U zero-link parity-conserving control evolution:
    // Start in single-line excitation on e1 = (1, 2) with zero links and evolve under bare-U
    // intra-line hopping gates on [0, 1, 2, 3, 5] + local staggered mass diagonal.
    let mut bare_ctrl_state = HashMap::new();
    let bare_init_f = (vac_f_mask & !(1u16 << 2)) | (1u16 << 4);
    bare_ctrl_state.insert(
        Su2Micro3DKey {
            f_mask: bare_init_f,
            links: [0u8; N_EDGES_3D],
        },
        C64::ONE,
    );
    let intra_bare_edges = [0usize, 1, 2, 3, 5];
    let mut bare_parity_freeze_cross_prob = 0.0_f64;
    for _ in 0..steps {
        let mut cur = apply_3d_local_diag(&bare_ctrl_state, gates.m_quark, 0.0, 0.5 * gates.dt);
        for &e in &intra_bare_edges {
            cur = apply_3d_local_edge_unitary(&cur, e, &gates, true);
        }
        for &e in intra_bare_edges.iter().rev() {
            cur = apply_3d_local_edge_unitary(&cur, e, &gates, true);
        }
        bare_ctrl_state = apply_3d_local_diag(&cur, gates.m_quark, 0.0, 0.5 * gates.dt);
        let mut p_odd = 0.0_f64;
        for (&k, &z) in &bare_ctrl_state {
            let n4 = ((k.f_mask >> 8) & 1) + ((k.f_mask >> 9) & 1);
            let n5 = ((k.f_mask >> 10) & 1) + ((k.f_mask >> 11) & 1);
            if ((n4 + n5) % 2) == 1 {
                p_odd += z.norm_sq();
            }
        }
        bare_parity_freeze_cross_prob = bare_parity_freeze_cross_prob.max(p_odd);
    }

    // 0-link free-fermion two-body control on the IDENTICAL 6-vertex, 7-edge 3D graph
    let mut h_1p_free = MatC::zeros(N_SITES_3D);
    for v in 0..N_SITES_3D {
        h_1p_free.set(v, v, C64::from_re(if SUBLATTICE_3D[v] > 0 { m_quark } else { -m_quark }));
    }
    for &(u, v) in &EDGES_3D {
        h_1p_free.set(u, v, C64::from_re(t_hop));
        h_1p_free.set(v, u, C64::from_re(t_hop));
    }
    let (ev_1p, _, _) = hermitian_jacobi_eigh(&h_1p_free);
    // Dirac sea of 3 lowest negative-energy 1p orbitals (sum of filled negative levels) + 2-particle excitation
    // Wait: on 6 vertices with 1p spinless fermions at half filling (N=3), E_vac = ev_1p[0]+ev_1p[1]+ev_1p[2],
    // E_{1 pair} = E_vac + (ev_1p[3] - ev_1p[2]), E_{2 pairs} = E_vac + (ev_1p[3] - ev_1p[2]) + (ev_1p[4] - ev_1p[1]).
    // Wait: in exact N_f = 3 sector of 6-site spinless fermions (dim = C(6,3) = 20):
    // Build exact 20x20 0-link free-fermion Hamiltonian on IDENTICAL graph to prove zero 2-body gauge shift!
    let mut free_states = Vec::new();
    for fm in 0u8..64u8 {
        if fm.count_ones() == 3 {
            free_states.push(fm);
        }
    }
    let mut free_idx = HashMap::new();
    for (i, &fm) in free_states.iter().enumerate() {
        free_idx.insert(fm, i);
    }
    let mut h_free_20 = MatC::zeros(20);
    for (col, &fm) in free_states.iter().enumerate() {
        let mut diag = 0.0_f64;
        for v in 0..N_SITES_3D {
            let n = ((fm >> v) & 1) as f64;
            diag += if SUBLATTICE_3D[v] > 0 { m_quark * n } else { m_quark * (1.0 - n) };
        }
        h_free_20.set(col, col, C64::from_re(diag));
        for &(u, v) in &EDGES_3D {
            let nu = (fm >> u) & 1;
            let nv = (fm >> v) & 1;
            if nu == 0 && nv == 1 {
                let s = jw_hop_sign(fm as u16, u, v);
                let nf = (fm | (1 << u)) & !(1 << v);
                h_free_20.add_at(free_idx[&nf], col, C64::from_re(t_hop * s));
            }
            if nu == 1 && nv == 0 {
                let s = jw_hop_sign(fm as u16, v, u);
                let nf = (fm & !(1 << u)) | (1 << v);
                h_free_20.add_at(free_idx[&nf], col, C64::from_re(t_hop * s));
            }
        }
    }
    let (ev_free_20, _, _) = hermitian_jacobi_eigh(&h_free_20);
    // For non-interacting fermions, 2-pair threshold equals sum of the two lowest particle-hole gaps:
    let free_1p_sum = (ev_1p[3] - ev_1p[2]) + (ev_1p[4] - ev_1p[1]);
    let mut free_2pair_exact = 0.0_f64;
    // Find lowest eigenstate in ev_free_20 corresponding to 2 particle-hole excitations:
    // Actually in free Slater determinants, every many-body eigenvalue equals sum of 3 single-particle energies
    // relative to sum(ev_1p[0..3])! Check (ev_free_20[5] - ev_free_20[0]) or match exact subset sum:
    let base_sum: f64 = ev_1p[0] + ev_1p[1] + ev_1p[2] + 3.0 * m_quark;
    let _ = base_sum;
    // Direct Slater determinant check: ev_free_20[0] + free_1p_sum must appear in ev_free_20!
    let target_2p = ev_free_20[0] + free_1p_sum;
    let zero_link_free_2body_err = ev_free_20
        .iter()
        .map(|&e| (e - target_2p).abs())
        .fold(f64::INFINITY, f64::min);
    let _ = &mut free_2pair_exact;

    // ---------------------------------------------------------------------------------------------
    // EXPERIMENT (A): MESON-MESON SCATTERING |M_21, M_54>
    // ---------------------------------------------------------------------------------------------
    let m2_m1_micro = apply_meson_creator_micro(&m1_micro, 5, 5, 4);
    let mut psi_scatter = project_micro_vec_to_singlet(dim, &ops.basis, &m2_m1_micro);
    let n_sc = vec_norm_c(&psi_scatter);
    assert!(n_sc > 0.1);
    for z in &mut psi_scatter {
        *z = z.scale(1.0 / n_sc);
    }
    let scatter_init = psi_scatter.clone();
    // Exact dressed 2-meson eigenstate energy in the physical Hilbert space vs 2*m_meson + E_vac
    let mut best_2m_idx: Option<usize> = None;
    let mut best_2m_overlap = -1.0_f64;
    for (k, vec_k) in low_vecs.iter().enumerate() {
        if k < 2 {
            continue;
        }
        let hv_k = ops.h_mat.apply(vec_k);
        let mut rsq_k = 0.0_f64;
        for r in 0..dim {
            rsq_k += hv_k[r].sub(vec_k[r].scale(low_evals[k])).norm_sq();
        }
        if rsq_k.sqrt() >= 1e-8 {
            continue;
        }
        let mut n_pairs_k = 0.0_f64;
        for (idx, st) in ops.basis.iter().enumerate() {
            let p = vec_k[idx].norm_sq();
            let mut exc = 0usize;
            for v in 0..N_SITES_3D {
                exc += if SUBLATTICE_3D[v] > 0 {
                    st.f_occ[v] as usize
                } else {
                    (2 - st.f_occ[v]) as usize
                };
            }
            n_pairs_k += p * 0.5 * (exc as f64);
        }
        let ov = vec_inner_c(&scatter_init, vec_k).norm_sq();
        if n_pairs_k >= 1.40 && ov > best_2m_overlap {
            best_2m_overlap = ov;
            best_2m_idx = Some(k);
        }
    }
    let idx_2m = best_2m_idx.expect("must find converged dressed 2-meson eigenstate in Lanczos spectrum");
    let e_2meson = low_evals[idx_2m];
    let two_meson_gauge_shift = ((e_2meson - e_vac) - 2.0 * m_meson).abs();

    // Verify initial state Gauss annihilation in microscopic representation
    let mut sc_micro_recon: HashMap<Su2Micro3DKey, C64> = HashMap::new();
    for (i, st) in ops.basis.iter().enumerate() {
        let a = scatter_init[i];
        if a.norm_sq() > 1e-30 {
            for &(k, c) in &st.terms {
                let e = sc_micro_recon.entry(k).or_insert(C64::ZERO);
                *e = e.add(a.scale(c));
            }
        }
    }
    let mut scatter_init_gauss_err = 0.0_f64;
    for v in 0..N_SITES_3D {
        for axis in 0..3 {
            let gv = apply_3d_gauss_gen(&sc_micro_recon, v, axis, &static_empty);
            scatter_init_gauss_err = scatter_init_gauss_err.max(su2_3d_sparse_norm(&gv));
        }
    }
    let scatter_init_s_ent = bipartite_3d_entanglement(&ops.basis, &scatter_init);

    // Build all gauge-invariant rearranged 2-meson channels distinct from initial M_{21} M_{54}
    let r1_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 3, 0, 3), 5, 5, 4);
    let r2_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 2, 2, 3), 4, 0, 4);
    let r3_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 0, 0, 1), 6, 5, 3);
    let r4_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 1, 2, 1), 4, 0, 4);
    let r5_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 0, 0, 1), 5, 5, 4);
    let r6_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 2, 2, 3), 5, 5, 4);
    let r7_micro = apply_meson_creator_micro(&apply_meson_creator_micro(&vac_micro, 1, 2, 1), 6, 5, 3);
    let mut rear_vecs: Vec<Vec<C64>> = vec![
        r1_micro, r2_micro, r3_micro, r4_micro, r5_micro, r6_micro, r7_micro,
    ]
        .into_iter()
        .map(|mv| {
            let mut v = project_micro_vec_to_singlet(dim, &ops.basis, &mv);
            let n = vec_norm_c(&v);
            if n > 0.0 {
                for z in &mut v {
                    *z = z.scale(1.0 / n);
                }
            }
            v
        })
        .collect();
    // Gram-Schmidt orthonormalize rearranged basis vectors for exact subspace probability projection
    for i in 0..rear_vecs.len() {
        for j in 0..i {
            let proj = vec_inner_c(&rear_vecs[j], &rear_vecs[i]);
            let prev = rear_vecs[j].clone();
            for k in 0..dim {
                rear_vecs[i][k] = rear_vecs[i][k].sub(prev[k].mul(proj));
            }
        }
        let n = vec_norm_c(&rear_vecs[i]);
        if n > 0.0 {
            for z in &mut rear_vecs[i] {
                *z = z.scale(1.0 / n);
            }
        }
    }

    let mut scatter_min_singlet_purity = 1.0_f64;
    let mut scatter_max_p_scatter = 0.0_f64;
    let mut scatter_max_p_rearranged = 0.0_f64;
    let mut scatter_max_s_ent = 0.0_f64;
    let mut scatter_final_s_ent = 0.0_f64;

    let mut cur_sc = scatter_init.clone();
    for _step in 1..=steps {
        cur_sc = ops.apply_u_gf(&cur_sc);
        let purity = cur_sc.iter().map(|z| z.norm_sq()).sum::<f64>();
        scatter_min_singlet_purity = scatter_min_singlet_purity.min(purity);
        let p_el = vec_inner_c(&scatter_init, &cur_sc).norm_sq();
        let p_sc = (1.0 - p_el).max(0.0);
        scatter_max_p_scatter = scatter_max_p_scatter.max(p_sc);

        let mut p_rear = 0.0_f64;
        for rv in &rear_vecs {
            p_rear += vec_inner_c(rv, &cur_sc).norm_sq();
        }
        scatter_max_p_rearranged = scatter_max_p_rearranged.max(p_rear);
        let s_ent = bipartite_3d_entanglement(&ops.basis, &cur_sc);
        scatter_max_s_ent = scatter_max_s_ent.max(s_ent);
        scatter_final_s_ent = s_ent;
    }
    let scatter_free_control_s_ent =
        run_uncoupled_free_meson_control(m_quark, t_hop, g_sq, dt, steps);

    // ---------------------------------------------------------------------------------------------
    // EXPERIMENT (B): DYNAMICAL STRING BREAKING ACROSS r = 1, 2, 3
    // ---------------------------------------------------------------------------------------------
    let m_sb = 1.00_f64;
    let g_sq_sb = 2.60_f64;
    let sigma_sb = 0.5 * g_sq_sb * 0.75; // = 0.975
    let r_sb_threshold = (2.0 * m_sb) / sigma_sb; // = 2.05128...
    let t_sb = 0.35_f64;
    let beta_sb = 0.25_f64;

    // Reference vacuum with 0 static sources at (m_sb, t_sb, g_sq_sb, beta_sb)
    let gates_sb = build_local_3d_gates(m_sb, t_sb, g_sq_sb, beta_sb, dt);
    let basis_sb_vac = enumerate_3d_singlet_basis(&static_empty);
    let ops_sb_vac = build_3d_singlet_operators(basis_sb_vac, &gates_sb, false);
    let (evals_sb_vac, _, _) = lanczos_lowest_k(&ops_sb_vac.h_mat, 2, 36);
    let e_vac_sb = evals_sb_vac[0];

    let dist_configs = [(1usize, 2usize, 1usize), (2, 2, 0), (3, 2, 4)];
    let mut sb_distances = Vec::new();
    let mut sb_quenched_r3_v = 0.0_f64;

    for &(r, x_src, y_sink) in &dist_configs {
        let static_pair = [x_src, y_sink];
        let b_r = enumerate_3d_singlet_basis(&static_pair);
        // Check Gauss annihilation on every state in this static-source singlet basis
        let mut max_g = 0.0_f64;
        for st in &b_r {
            let mv: HashMap<Su2Micro3DKey, C64> =
                st.terms.iter().map(|&(k, c)| (k, C64::from_re(c))).collect();
            for v in 0..N_SITES_3D {
                for axis in 0..3 {
                    let gv = apply_3d_gauss_gen(&mv, v, axis, &static_pair);
                    max_g = max_g.max(su2_3d_sparse_norm(&gv));
                }
            }
        }
        let ops_r = build_3d_singlet_operators(b_r, &gates_sb, false);
        let (ev_r, vecs_r, res_r) = lanczos_lowest_k(&ops_r.h_mat, 1, 80);
        assert!(res_r < 1e-10, "res_r={}", res_r);
        let gs_r = &vecs_r[0];
        let v_dyn = ev_r[0] - e_vac_sb;
        let v_quenched = (r as f64) * sigma_sb;
        if r == 3 {
            sb_quenched_r3_v = v_quenched;
        }
        let mut n_pair = 0.0_f64;
        let mut n_links = 0.0_f64;
        for (idx, st) in ops_r.basis.iter().enumerate() {
            let p = gs_r[idx].norm_sq();
            n_links += p * (st.j_mask.count_ones() as f64);
            // Dynamical screening pairs at endpoints x_src (even: n=1) and y_sink
            let exc_x = if SUBLATTICE_3D[x_src] > 0 {
                st.f_occ[x_src] as f64
            } else {
                (2 - st.f_occ[x_src]) as f64
            };
            let exc_y = if SUBLATTICE_3D[y_sink] > 0 {
                st.f_occ[y_sink] as f64
            } else {
                (2 - st.f_occ[y_sink]) as f64
            };
            n_pair += p * 0.5 * (exc_x + exc_y);
        }
        sb_distances.push(StringBreakDistRow {
            r,
            x_src,
            y_sink,
            dim_phys: ops_r.dim,
            v_dyn,
            v_quenched,
            n_pair,
            n_links,
            max_gauss_err: max_g,
        });
    }

    // Avoided crossing scan at r = 3 (x = 2, y = 4) scanning g^2 across 3*(3/8) g^2 = 2 m_sb -> g^2_cross = 16/9 = 1.7778
    let static_r3 = [2usize, 4usize];
    let b_r3 = enumerate_3d_singlet_basis(&static_r3);
    let g_sq_cross = 16.0 * m_sb / 9.0;
    let g_sq_scan = if smoke {
        vec![1.0, 1.5, g_sq_cross, 2.1, 2.6]
    } else {
        vec![0.8, 1.2, 1.5, g_sq_cross, 2.0, 2.3, 2.6, 3.0]
    };
    let mut sb_crossing_scan = Vec::new();
    let mut sb_avoided_gap_min = f64::INFINITY;
    let mut sb_quenched_gap_min = f64::INFINITY;

    let mut str_slots = Vec::new();
    let mut brk_slots = Vec::new();
    let mut str_slot_map = vec![usize::MAX; b_r3.len()];
    let mut brk_slot_map = vec![usize::MAX; b_r3.len()];
    for (idx, st) in b_r3.iter().enumerate() {
        let exc = (st.f_occ[2] as usize) + (2 - st.f_occ[4] as usize);
        if exc == 0 {
            str_slot_map[idx] = str_slots.len();
            str_slots.push(idx);
        } else {
            brk_slot_map[idx] = brk_slots.len();
            brk_slots.push(idx);
        }
    }

    let add_electric_diag = |base_h: &SparseColMatC, basis: &[Singlet3DBasisState], g_val: f64| -> SparseColMatC {
        let mut h = SparseColMatC::zeros(base_h.n);
        for c in 0..base_h.n {
            let de = 0.5 * g_val * 0.75 * (basis[c].j_mask.count_ones() as f64);
            let mut col = Vec::with_capacity(base_h.cols[c].len() + 1);
            let mut inserted = false;
            for &(r, val) in &base_h.cols[c] {
                if !inserted && r > c {
                    col.push((c, C64::from_re(de)));
                    inserted = true;
                }
                if r == c {
                    col.push((r, val.add(C64::from_re(de))));
                    inserted = true;
                } else {
                    col.push((r, val));
                }
            }
            if !inserted {
                col.push((c, C64::from_re(de)));
            }
            h.cols[c] = col;
        }
        h
    };
    let ops_v_vac_base = build_3d_singlet_operators(
        enumerate_3d_singlet_basis(&static_empty),
        &build_local_3d_gates(m_sb, 0.60, 0.0, 0.25, dt),
        false,
    );
    let ops_r3_base = build_3d_singlet_operators(
        b_r3.clone(),
        &build_local_3d_gates(m_sb, 0.60, 0.0, 0.25, dt),
        false,
    );
    let ops_r3_q_base = build_3d_singlet_operators(
        b_r3.clone(),
        &build_local_3d_gates(m_sb, 0.0, 0.0, 0.0, dt),
        false,
    );

    for &g_val in &g_sq_scan {
        let h_v_vac = add_electric_diag(&ops_v_vac_base.h_mat, &ops_v_vac_base.basis, g_val);
        let (ev_vac_v, _, _) = lanczos_lowest_k(&h_v_vac, 1, 60);
        let h_r3 = add_electric_diag(&ops_r3_base.h_mat, &ops_r3_base.basis, g_val);
        let (ev_r3, vecs_r3, res_r3) = lanczos_lowest_k(&h_r3, 2, 90);
        assert!(res_r3 < 1e-10, "res_r3={}", res_r3);
        let e0_rel = ev_r3[0] - ev_vac_v[0];
        let e1_rel = ev_r3[1] - ev_vac_v[0];
        let gap = e1_rel - e0_rel;
        sb_avoided_gap_min = sb_avoided_gap_min.min(gap);

        // Genuine t_hop = 0 quenched Hamiltonian diagonalized independently in n_pair = 0 vs n_pair >= 1 blocks
        let h_r3_q = add_electric_diag(&ops_r3_q_base.h_mat, &ops_r3_q_base.basis, g_val);
        let mut h_q_str = SparseColMatC::zeros(str_slots.len());
        let mut h_q_brk = SparseColMatC::zeros(brk_slots.len());
        for (c, col_entries) in h_r3_q.cols.iter().enumerate() {
            if str_slot_map[c] != usize::MAX {
                let sc = str_slot_map[c];
                for &(r, val) in col_entries {
                    let sr = str_slot_map[r];
                    if sr != usize::MAX {
                        h_q_str.cols[sc].push((sr, val));
                    }
                }
            } else {
                let bc = brk_slot_map[c];
                for &(r, val) in col_entries {
                    let br = brk_slot_map[r];
                    if br != usize::MAX {
                        h_q_brk.cols[bc].push((br, val));
                    }
                }
            }
        }
        let (ev_q_str, _, res_q_str) = lanczos_lowest_k(&h_q_str, 1, 96);
        let (ev_q_brk, _, res_q_brk) = lanczos_lowest_k(&h_q_brk, 1, 96);
        assert!(
            res_q_str < 1e-10 && res_q_brk < 1e-10,
            "res_q_str={} res_q_brk={}",
            res_q_str,
            res_q_brk
        );
        let q_gap = (ev_q_str[0] - ev_q_brk[0]).abs();
        sb_quenched_gap_min = sb_quenched_gap_min.min(q_gap);

        let sigma_v = 0.5 * g_val * 0.75;
        let mut n_pair_gs = 0.0_f64;
        let mut n_links_gs = 0.0_f64;
        for (idx, st) in ops_r3_base.basis.iter().enumerate() {
            let p = vecs_r3[0][idx].norm_sq();
            n_links_gs += p * (st.j_mask.count_ones() as f64);
            let exc = (st.f_occ[2] as f64) + ((2 - st.f_occ[4]) as f64);
            n_pair_gs += p * 0.5 * exc;
        }
        sb_crossing_scan.push(StringBreakCrossRow {
            g_sq: g_val,
            sigma_r3: 3.0 * sigma_v,
            e0_rel,
            e1_rel,
            gap_e1_e0: gap,
            n_pair_gs,
            n_links_gs,
        });
    }

    // Real-time dynamical string breaking evolution from intact r=3 flux string (e1, e0, e4 active, Dirac vacuum)
    // Choose near-resonant g^2 = 1.95 with t_hop = 0.70, beta = 0.35 so dynamical pair creation happens fast
    let gt_rt = build_local_3d_gates(m_sb, 0.70, 1.95, 0.35, dt);
    let ops_r3_rt = build_3d_singlet_operators(b_r3.clone(), &gt_rt, true);
    let gt_rt_q = build_local_3d_gates(m_sb, 0.0, 1.95, 0.35, dt);
    let ops_r3_rt_q = build_3d_singlet_operators(b_r3.clone(), &gt_rt_q, true);
    // Find initial intact string state: Dirac vacuum fermions ([0, 2, 0, 2, 2, 0]) and links {e1, e0, e4} = (0b0010011)
    let target_j_mask: u8 = (1 << 1) | (1 << 0) | (1 << 4);
    let intact_idx = ops_r3_rt
        .basis
        .iter()
        .position(|st| {
            st.j_mask == target_j_mask
                && st.f_occ == [0, 2, 0, 2, 2, 0]
        })
        .expect("must find r=3 intact flux string state");
    let mut psi_sb = vec![C64::ZERO; ops_r3_rt.dim];
    psi_sb[intact_idx] = C64::ONE;
    let mut psi_sb_q = psi_sb.clone();

    let mut sb_realtime_max_p_broken = 0.0_f64;
    let mut sb_realtime_max_n_pair = 0.0_f64;
    let mut sb_realtime_min_n_links = 3.0_f64;
    let mut sb_realtime_quenched_p_broken = 0.0_f64;
    for _step in 1..=steps {
        psi_sb = ops_r3_rt.apply_u_gf(&psi_sb);
        psi_sb_q = ops_r3_rt_q.apply_u_gf(&psi_sb_q);
        let mut p_broken = 0.0_f64;
        let mut p_broken_q = 0.0_f64;
        let mut n_pair = 0.0_f64;
        let mut n_links = 0.0_f64;
        for (idx, st) in ops_r3_rt.basis.iter().enumerate() {
            let p = psi_sb[idx].norm_sq();
            let lc = st.j_mask.count_ones() as f64;
            n_links += p * lc;
            let exc = 0.5 * ((st.f_occ[2] as f64) + ((2 - st.f_occ[4]) as f64));
            n_pair += p * exc;
            if st.j_mask == 0 && st.f_occ[2] == 1 && st.f_occ[4] == 1 {
                p_broken += p;
                p_broken_q += psi_sb_q[idx].norm_sq();
            }
        }
        sb_realtime_max_p_broken = sb_realtime_max_p_broken.max(p_broken);
        sb_realtime_max_n_pair = sb_realtime_max_n_pair.max(n_pair);
        sb_realtime_min_n_links = sb_realtime_min_n_links.min(n_links);
        sb_realtime_quenched_p_broken = sb_realtime_quenched_p_broken.max(p_broken_q);
    }

    // ---------------------------------------------------------------------------------------------
    // EXPERIMENT (C): GLUEBALL-TO-TWO-MESON DECAY |G_{P1}> -> 2 MESONS
    // ---------------------------------------------------------------------------------------------
    // Apply W_{P1} to Dirac sea vacuum |vac_bare>
    let mut g_micro = HashMap::new();
    let vac_c = [0u8; 4];
    let col0 = (((vac_c[0] as usize * 5 + vac_c[1] as usize) * 5) + vac_c[2] as usize) * 5
        + vac_c[3] as usize;
    for &(row, wval) in &gates.w_plaq_cols[col0] {
        let mut rem = row;
        let nc3 = (rem % 5) as u8;
        rem /= 5;
        let nc2 = (rem % 5) as u8;
        rem /= 5;
        let nc1 = (rem % 5) as u8;
        let nc0 = (rem / 5) as u8;
        let ncs = [nc0, nc1, nc2, nc3];
        let mut nl = [0u8; N_EDGES_3D];
        let mut s_out = 1.0_f64;
        for i in 0..4 {
            let (e_idx, fwd) = PLAQS_3D[0][i];
            if fwd {
                nl[e_idx] = ncs[i];
            } else {
                let (cc, sgn) = su2_link_conj_code(ncs[i]);
                nl[e_idx] = cc;
                s_out *= sgn;
            }
        }
        let e = g_micro
            .entry(Su2Micro3DKey {
                f_mask: vac_f_mask,
                links: nl,
            })
            .or_insert(C64::ZERO);
        *e = e.add(C64::from_re(wval * s_out));
    }

    let mut glueball_init_singlet_err = 0.0_f64;
    for v in 0..N_SITES_3D {
        for axis in 0..3 {
            let gv = apply_3d_gauss_gen(&g_micro, v, axis, &static_empty);
            glueball_init_singlet_err = glueball_init_singlet_err.max(su2_3d_sparse_norm(&gv));
        }
    }
    let mut psi_glue = project_micro_vec_to_singlet(dim, &ops.basis, &g_micro);
    let ng = vec_norm_c(&psi_glue);
    assert!(ng > 0.1);
    for z in &mut psi_glue {
        *z = z.scale(1.0 / ng);
    }
    let glue_init = psi_glue.clone();

    let h_glue = ops.h_mat.apply(&glue_init);
    let m_glueball_diag = vec_inner_c(&glue_init, &h_glue).re - e_vac;

    // Pure-gauge control (t_hop = 0): exact same lattice, exact same beta, g_sq, m_quark, t_hop = 0!
    let gates_pure = build_local_3d_gates(m_quark, 0.0, g_sq, beta, dt);
    let ops_pure = build_3d_singlet_operators(ops.basis.clone(), &gates_pure, true);
    let (ev_pure, _, _) = lanczos_lowest_k(&ops_pure.h_mat, 4, 32);
    // Pure-gauge glueball mass above vacuum in t_hop = 0 sector
    let _ = &ev_pure;
    // At t_hop = 0, single-meson states ALSO sit in the B=0 basis,
    // so compute exact pure-gauge glueball expectation above bare vacuum:
    let vac_idx = ops_pure
        .basis
        .iter()
        .position(|st| st.j_mask == 0 && st.f_occ == [0, 2, 0, 2, 2, 0])
        .unwrap();
    let e_vac_pure = ops_pure.h_mat.apply(&{
        let mut v = vec![C64::ZERO; dim];
        v[vac_idx] = C64::ONE;
        v
    })[vac_idx]
        .re;
    let h_pure_glue = ops_pure.h_mat.apply(&glue_init);
    let m_glueball_pure = vec_inner_c(&glue_init, &h_pure_glue).re - e_vac_pure;

    // Identify all 2-meson (2 staggered q-qbar excitation pairs, total excitation count = 4) basis indices
    let is_two_meson: Vec<bool> = ops
        .basis
        .iter()
        .map(|st| {
            let mut exc = 0usize;
            for v in 0..N_SITES_3D {
                exc += if SUBLATTICE_3D[v] > 0 {
                    st.f_occ[v] as usize
                } else {
                    (2 - st.f_occ[v]) as usize
                };
            }
            exc == 4
        })
        .collect();

    let mut glueball_max_p_2meson = 0.0_f64;
    let mut glueball_final_p_2meson = 0.0_f64;
    let mut glueball_min_survival = 1.0_f64;
    let mut glueball_max_n_pairs = 0.0_f64;
    let mut glueball_pure_gauge_control_p_2meson = 0.0_f64;

    let mut cur_g = glue_init.clone();
    let mut cur_g_pure = glue_init.clone();
    for _step in 1..=steps {
        cur_g = ops.apply_u_gf(&cur_g);
        cur_g_pure = ops_pure.apply_u_gf(&cur_g_pure);

        let mut p_2m = 0.0_f64;
        let mut n_pairs = 0.0_f64;
        let mut p_2m_pure = 0.0_f64;
        for (idx, st) in ops.basis.iter().enumerate() {
            let p = cur_g[idx].norm_sq();
            let p_pure = cur_g_pure[idx].norm_sq();
            if is_two_meson[idx] {
                p_2m += p;
                p_2m_pure += p_pure;
            }
            let mut exc = 0usize;
            for v in 0..N_SITES_3D {
                exc += if SUBLATTICE_3D[v] > 0 {
                    st.f_occ[v] as usize
                } else {
                    (2 - st.f_occ[v]) as usize
                };
            }
            n_pairs += p * 0.5 * (exc as f64);
        }
        let surv = vec_inner_c(&glue_init, &cur_g).norm_sq();
        glueball_min_survival = glueball_min_survival.min(surv);
        glueball_max_p_2meson = glueball_max_p_2meson.max(p_2m);
        glueball_final_p_2meson = p_2m;
        glueball_max_n_pairs = glueball_max_n_pairs.max(n_pairs);
        glueball_pure_gauge_control_p_2meson =
            glueball_pure_gauge_control_p_2meson.max(p_2m_pure);
    }

    Part1Result {
        dim_phys_b0: dim,
        max_basis_orthonorm_err,
        max_basis_gauss_err,
        max_singlet_leakage_err: ops.max_singlet_leakage_err,
        max_gate_unitarity_err: ops.max_gate_unitarity_err,
        u_gf_unitarity_err: ops.u_gf_unitarity_err,
        u_gf_reversal_err: ops.u_gf_reversal_err,
        micro_nonsinglet_probes: probes.len(),
        micro_min_probe_gauss_norm: min_probe_gauss_norm,
        micro_min_gen_gauss_norm,
        micro_u_gf_gauss_comm_err,
        micro_u_bare_gauss_comm_err,
        light_cone_dist2_err,
        bare_parity_freeze_cross_prob,
        dyn_parity_lift_cross_prob,
        m_quark,
        t_hop,
        g_sq,
        beta,
        dt,
        steps,
        e_vac,
        e_1meson,
        m_meson,
        e_2meson,
        two_meson_gauge_shift,
        zero_link_free_2body_err,
        scatter_init_gauss_err,
        scatter_init_s_ent,
        scatter_min_singlet_purity,
        scatter_max_p_scatter,
        scatter_max_p_rearranged,
        scatter_max_s_ent,
        scatter_final_s_ent,
        scatter_free_control_s_ent,
        m_sb,
        g_sq_sb,
        sigma_sb,
        r_sb_threshold,
        sb_distances,
        sb_crossing_scan,
        sb_avoided_gap_min,
        sb_quenched_gap_min,
        sb_quenched_r3_v,
        sb_realtime_max_p_broken,
        sb_realtime_max_n_pair,
        sb_realtime_min_n_links,
        sb_realtime_quenched_p_broken,
        m_glueball_diag,
        m_glueball_pure,
        glueball_init_singlet_err,
        glueball_max_p_2meson,
        glueball_final_p_2meson,
        glueball_min_survival,
        glueball_max_n_pairs,
        glueball_pure_gauge_control_p_2meson,
    }
}

// =================================================================================================
// SECTION 2: 4D D4 2-TRIANGLE BUTTERFLY WITH NON-ABELIAN Q8 < SU(2) DYNAMICAL LINKS & FERMIONS
// =================================================================================================
//
// Geometry (2 non-coplanar D4 triangular plaquettes sharing hinge e0 = (0, 1)):
//   4 vertices {0, 1, 2, 3} with staggered signs s = [+1, -1, -1, +1]
//   5 oriented edges:
//     e0 = (0, 1), e1 = (0, 2), e2 = (1, 2) [Triangle T1 = (0,1,2)]
//     e3 = (0, 3), e4 = (1, 3)              [Triangle T2 = (0,1,3)]
//   Tree edges {e0, e1, e3}, and loop edges {e2 = (1,2), e4 = (1,3)}.
//   Hilbert space: Q8^5 links x C^16 (Nf=4, B=0 fermions) -> microscopic Q8 gauge checks on
//   unreduced 4-vertex 5-edge configurations + exact Q8-gauge-invariant singlet sector!

fn q8_mul(g: u8, h: u8) -> u8 {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (p0, p1) = match (ag, ah) {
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
    let s = (sg + sh + p0) % 2;
    (2 * p1 + s) % 8
}

fn q8_inv(g: u8) -> u8 {
    match g {
        0 => 0,
        1 => 1,
        2 => 3,
        3 => 2,
        4 => 5,
        5 => 4,
        6 => 7,
        _ => 6,
    }
}

fn q8_mat(g: u8) -> MatC {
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

const EDGES_D4: [(usize, usize); 5] = [(0, 1), (0, 2), (1, 2), (0, 3), (1, 3)];
const SUB_D4: [i8; 4] = [1, -1, -1, 1];

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
struct Q8MicroKey {
    f_mask: u8,     // 8 fermion modes (2 colors x 4 vertices)
    links: [u8; 5], // Q8 group element index 0..8 per edge
}

/// Applies local Q8 vertex gauge unitary G_v(g) in the UNREDUCED microscopic Q8 basis.
fn apply_q8_vertex_gauge(
    vec: &HashMap<Q8MicroKey, C64>,
    v: usize,
    g: u8,
) -> HashMap<Q8MicroKey, C64> {
    let ug = q8_mat(g);
    let g_inv = q8_inv(g);
    let mut out: HashMap<Q8MicroKey, C64> = HashMap::new();
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-32 {
            continue;
        }
        // Gauge transform links incident to v: u -> g u (if v == src), u -> u g^{-1} (if v == dst)
        let mut nl = k.links;
        for (e, &(eu, ev)) in EDGES_D4.iter().enumerate() {
            if eu == v {
                nl[e] = q8_mul(g, nl[e]);
            }
            if ev == v {
                nl[e] = q8_mul(nl[e], g_inv);
            }
        }
        // Gauge transform fermions at site v: c_{v, b}^dag -> sum_a U(g)_{ab} c_{v, a}^dag
        let occ_v = (k.f_mask >> (2 * v)) & 3;
        let base_f = k.f_mask & !(3u8 << (2 * v));
        match occ_v {
            0 => {
                let e = out
                    .entry(Q8MicroKey { f_mask: k.f_mask, links: nl })
                    .or_insert(C64::ZERO);
                *e = e.add(amp);
            }
            3 => {
                // Both color modes occupied: transforms by det(U(g)) = 1
                let e = out
                    .entry(Q8MicroKey { f_mask: k.f_mask, links: nl })
                    .or_insert(C64::ZERO);
                *e = e.add(amp);
            }
            1 => {
                // |1, 0> -> U(g)_{0,0} |1,0> + U(g)_{1,0} |0,1>
                for r in 0u8..2u8 {
                    let c = ug.get(r as usize, 0);
                    if c.norm_sq() > 1e-30 {
                        let nf = base_f | (1u8 << (2 * v + r as usize));
                        let e = out
                            .entry(Q8MicroKey { f_mask: nf, links: nl })
                            .or_insert(C64::ZERO);
                        *e = e.add(amp.mul(c));
                    }
                }
            }
            _ => {
                // |0, 1> -> U(g)_{0,1} |1,0> + U(g)_{1,1} |0,1>
                for r in 0u8..2u8 {
                    let c = ug.get(r as usize, 1);
                    if c.norm_sq() > 1e-30 {
                        let nf = base_f | (1u8 << (2 * v + r as usize));
                        let e = out
                            .entry(Q8MicroKey { f_mask: nf, links: nl })
                            .or_insert(C64::ZERO);
                        *e = e.add(amp.mul(c));
                    }
                }
            }
        }
    }
    out
}

/// Exact 8x8 central Q8 Cayley electric unitary exp(-i (dt/2) e_k (6 I - sum_{s in {+-i,+-j,+-k}} L_s)).
fn build_q8_electric_unitary(e_k: f64, dt_half: f64) -> MatC {
    let mut h_e = MatC::zeros(8);
    for h in 0u8..8u8 {
        h_e.add_at(h as usize, h as usize, C64::from_re(6.0 * e_k));
        for s in 2u8..8u8 {
            let nh = q8_mul(s, h) as usize;
            h_e.add_at(nh, h as usize, C64::from_re(-e_k));
        }
    }
    let (ev, vc, _) = hermitian_jacobi_eigh(&h_e);
    expm_neg_i_hermitian(&ev, &vc, dt_half)
}

/// Builds exact 16x16 edge-hopping unitary matrix on 2 vertices for fixed link matrix U = Q8(u_e).
fn build_q8_edge_hop_unitary(u_e: u8, t_hop: f64, dt_half: f64, bare_control: bool) -> MatC {
    let u_mat = if bare_control {
        q8_mat(0)
    } else {
        q8_mat(u_e)
    };
    let mut h = MatC::zeros(16);
    for f_loc in 0u16..16u16 {
        for a in 0u8..2u8 {
            for b in 0u8..2u8 {
                let coeff = u_mat.get(a as usize, b as usize);
                if coeff.norm_sq() < 1e-30 {
                    continue;
                }
                let ml = a as usize;
                let mr = 2 + b as usize;
                if ((f_loc >> mr) & 1) == 1 && ((f_loc >> ml) & 1) == 0 {
                    let s = jw_hop_sign(f_loc, ml, mr);
                    let nf = (f_loc & !(1u16 << mr)) | (1u16 << ml);
                    h.add_at(nf as usize, f_loc as usize, coeff.scale(t_hop * s));
                }
                if ((f_loc >> ml) & 1) == 1 && ((f_loc >> mr) & 1) == 0 {
                    let s = jw_hop_sign(f_loc, mr, ml);
                    let nf = (f_loc & !(1u16 << ml)) | (1u16 << mr);
                    h.add_at(nf as usize, f_loc as usize, coeff.conj().scale(t_hop * s));
                }
            }
        }
    }
    let (ev, vc, _) = hermitian_jacobi_eigh(&h);
    expm_neg_i_hermitian(&ev, &vc, dt_half)
}

struct Q8Gates {
    m_quark: f64,
    beta: f64,
    dt: f64,
    u_elec: MatC,           // 8x8 exact electric kinetic unitary per link
    u_hop_pos: [MatC; 8],   // 16x16 exact hopping unitary per Q8 element (P_mid = +1)
    u_hop_neg: [MatC; 8],   // 16x16 exact hopping unitary per Q8 element (P_mid = -1)
    u_bare_pos: MatC,       // 16x16 bare-hopping control
    u_bare_neg: MatC,
}

fn build_q8_gates(m_quark: f64, t_hop: f64, e_k: f64, beta: f64, dt: f64) -> Q8Gates {
    let u_elec = build_q8_electric_unitary(e_k, 0.5 * dt);
    let u_hop_pos = std::array::from_fn(|u| build_q8_edge_hop_unitary(u as u8, t_hop, 0.5 * dt, false));
    let u_hop_neg = std::array::from_fn(|u| build_q8_edge_hop_unitary(u as u8, t_hop, -0.5 * dt, false));
    let u_bare_pos = build_q8_edge_hop_unitary(0, t_hop, 0.5 * dt, true);
    let u_bare_neg = build_q8_edge_hop_unitary(0, t_hop, -0.5 * dt, true);
    Q8Gates {
        m_quark,
        beta,
        dt,
        u_elec,
        u_hop_pos,
        u_hop_neg,
        u_bare_pos,
        u_bare_neg,
    }
}

/// Applies the non-electric brickwork block (diag + plaquettes + all 5 covariant edge hops) or
/// a single link electric unitary on the unreduced microscopic Q8 basis.
fn apply_q8_brickwork_micro_layer(
    vec: &HashMap<Q8MicroKey, C64>,
    gates: &Q8Gates,
    elec_edge: Option<usize>,
    bare_control: bool,
) -> HashMap<Q8MicroKey, C64> {
    let apply_diag_plaq = |in_v: &HashMap<Q8MicroKey, C64>| -> HashMap<Q8MicroKey, C64> {
        let mut out = HashMap::with_capacity(in_v.len());
        for (&k, &amp) in in_v {
            if amp.norm_sq() < 1e-32 {
                continue;
            }
            let mut e_diag = 0.0_f64;
            for v in 0..4 {
                let nv = (((k.f_mask >> (2 * v)) & 1) + ((k.f_mask >> (2 * v + 1)) & 1)) as f64;
                e_diag += if SUB_D4[v] > 0 {
                    gates.m_quark * nv
                } else {
                    gates.m_quark * (2.0 - nv)
                };
            }
            if !bare_control {
                let w1_idx = q8_mul(q8_mul(k.links[0], k.links[2]), q8_inv(k.links[1]));
                let w2_idx = q8_mul(q8_mul(k.links[0], k.links[4]), q8_inv(k.links[3]));
                let tr1 = q8_mat(w1_idx).trace().re;
                let tr2 = q8_mat(w2_idx).trace().re;
                e_diag -= gates.beta * (tr1 + tr2);
            }
            out.insert(k, amp.mul(C64::exp_i(-0.5 * gates.dt * e_diag)));
        }
        out
    };
    let apply_elec_edge = |in_v: &HashMap<Q8MicroKey, C64>, e_idx: usize| -> HashMap<Q8MicroKey, C64> {
        let mut out: HashMap<Q8MicroKey, C64> = HashMap::new();
        for (&k, &amp) in in_v {
            let c = k.links[e_idx] as usize;
            for r in 0..8 {
                let z = gates.u_elec.get(r, c);
                if z.norm_sq() > 1e-30 {
                    let mut nl = k.links;
                    nl[e_idx] = r as u8;
                    let e = out
                        .entry(Q8MicroKey { f_mask: k.f_mask, links: nl })
                        .or_insert(C64::ZERO);
                    *e = e.add(amp.mul(z));
                }
            }
        }
        out
    };
    let apply_hop_edge = |in_v: &HashMap<Q8MicroKey, C64>, e_idx: usize| -> HashMap<Q8MicroKey, C64> {
        let (u, v) = EDGES_D4[e_idx];
        let mut out: HashMap<Q8MicroKey, C64> = HashMap::new();
        for (&k, &amp) in in_v {
            let mut mid = 0u32;
            for w in (u + 1)..v {
                mid += ((k.f_mask >> (2 * w)) & 3).count_ones();
            }
            let mat = if bare_control {
                if mid % 2 == 0 {
                    &gates.u_bare_pos
                } else {
                    &gates.u_bare_neg
                }
            } else {
                let lk = k.links[e_idx] as usize;
                if mid % 2 == 0 {
                    &gates.u_hop_pos[lk]
                } else {
                    &gates.u_hop_neg[lk]
                }
            };
            let fu = (k.f_mask >> (2 * u)) & 3;
            let fv = (k.f_mask >> (2 * v)) & 3;
            let col = (fu | (fv << 2)) as usize;
            let base_f = k.f_mask & !((3u8 << (2 * u)) | (3u8 << (2 * v)));
            for row in 0..16 {
                let z = mat.get(row, col);
                if z.norm_sq() > 1e-30 {
                    let nf = base_f | ((row as u8 & 3) << (2 * u)) | (((row as u8 >> 2) & 3) << (2 * v));
                    let e = out
                        .entry(Q8MicroKey { f_mask: nf, links: k.links })
                        .or_insert(C64::ZERO);
                    *e = e.add(amp.mul(z));
                }
            }
        }
        out
    };

    let mut cur = apply_diag_plaq(vec);
    if let Some(ee) = elec_edge {
        if !bare_control {
            cur = apply_elec_edge(&cur, ee);
        }
    }
    for e in 0..5 {
        cur = apply_hop_edge(&cur, e);
    }
    for e in (0..5).rev() {
        cur = apply_hop_edge(&cur, e);
    }
    if let Some(ee) = elec_edge {
        if !bare_control {
            cur = apply_elec_edge(&cur, ee);
        }
    }
    apply_diag_plaq(&cur)
}

fn q8_sparse_diff_norm(a: &HashMap<Q8MicroKey, C64>, b: &HashMap<Q8MicroKey, C64>) -> f64 {
    let mut diff = a.clone();
    for (&k, &v) in b {
        let e = diff.entry(k).or_insert(C64::ZERO);
        *e = e.sub(v);
    }
    diff.values().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

struct Part2Q8Result {
    q8_closure_pairs: usize,
    q8_max_closure_err: f64,
    q8_max_unitarity_err: f64,
    q8_max_det_err: f64,
    q8_xz_comm_frob: f64,
    micro_q8_probes: usize,
    micro_q8_comm_err: f64,
    micro_bare_comm_err: f64,
    dim_tree_singlet_nf4: usize,
    singlet_inv_err: f64,
    singlet_unitarity_err: f64,
    m_glueball_q8: f64,
    m_2meson_q8: f64,
    q8_glueball_max_p_2meson: f64,
    q8_glueball_pure_control_p_2meson: f64,
    q8_scatter_max_p_scatter: f64,
    q8_scatter_max_s_ent: f64,
    q8_scatter_free_control_s_ent: f64,
}

/// Tree-fixed Q8 gauge-invariant singlet basis on D4 2-triangle butterfly (tree edges e0, e1, e3 = +1,
/// loop links u2, u4 in Q8, Nf=4 fermion states) quotiented by global Q8 invariance G_0(g).
fn run_part2_d4_q8(smoke: bool) -> Part2Q8Result {
    // 1. Q8 group checks
    let mut q8_max_closure_err = 0.0_f64;
    let mut q8_max_unitarity_err = 0.0_f64;
    let mut q8_max_det_err = 0.0_f64;
    for g in 0u8..8u8 {
        let mg = q8_mat(g);
        q8_max_unitarity_err = q8_max_unitarity_err.max(mg.unitarity_err());
        q8_max_det_err = q8_max_det_err.max(mg.det2().sub(C64::ONE).norm());
        for h in 0u8..8u8 {
            let prod = mg.mul(&q8_mat(h));
            let target = q8_mat(q8_mul(g, h));
            for r in 0..2 {
                for c in 0..2 {
                    q8_max_closure_err = q8_max_closure_err.max(prod.get(r, c).sub(target.get(r, c)).norm());
                }
            }
        }
    }
    let m2 = q8_mat(2);
    let m4 = q8_mat(4);
    let comm_24 = MatC {
        n: 2,
        data: m2
            .mul(&m4)
            .data
            .iter()
            .zip(m4.mul(&m2).data.iter())
            .map(|(a, b)| a.sub(*b))
            .collect(),
    };
    let q8_xz_comm_frob = comm_24.frob_norm();

    // 2. Unreduced microscopic Q8 local Gauss commutation [U_{Q8}, G_v(g)] = 0 vs bare hopping violation
    let m_q8 = 0.25_f64;
    let t_q8 = 0.65_f64;
    let e_q8 = 0.25_f64; // 6 * e_q8 = 1.50 per j=1/2 link -> 2-tri 4-link glueball ~ 6.0 vs 2M ~ 4.0!
    let beta_q8 = 0.35_f64;
    let dt_q8 = 0.30_f64;
    let steps_q8 = if smoke { 18 } else { 36 };
    let gates = build_q8_gates(m_q8, t_q8, e_q8, beta_q8, dt_q8);

    let micro_probes: [Q8MicroKey; 4] = [
        Q8MicroKey { f_mask: 0b00_11_11_01, links: [2, 4, 6, 3, 5] },
        Q8MicroKey { f_mask: 0b01_10_01_10, links: [1, 2, 4, 7, 0] },
        Q8MicroKey { f_mask: 0b10_01_11_00, links: [6, 3, 2, 4, 1] },
        Q8MicroKey { f_mask: 0b11_00_01_10, links: [4, 7, 1, 2, 6] },
    ];
    let mut micro_q8_comm_err = 0.0_f64;
    let mut micro_bare_comm_err = 0.0_f64;
    for (p_idx, &pk) in micro_probes.iter().enumerate() {
        let mut psi = HashMap::new();
        psi.insert(pk, C64::ONE);
        let elec_e = p_idx % 5;
        let u_psi = apply_q8_brickwork_micro_layer(&psi, &gates, Some(elec_e), false);
        let ub_psi = apply_q8_brickwork_micro_layer(&psi, &gates, None, true);
        for v in 0..4 {
            for g in 1u8..8u8 {
                let g_psi = apply_q8_vertex_gauge(&psi, v, g);
                let g_u_psi = apply_q8_vertex_gauge(&u_psi, v, g);
                let u_g_psi = apply_q8_brickwork_micro_layer(&g_psi, &gates, Some(elec_e), false);
                micro_q8_comm_err = micro_q8_comm_err.max(q8_sparse_diff_norm(&g_u_psi, &u_g_psi));

                let g_ub_psi = apply_q8_vertex_gauge(&ub_psi, v, g);
                let ub_g_psi = apply_q8_brickwork_micro_layer(&g_psi, &gates, None, true);
                micro_bare_comm_err =
                    micro_bare_comm_err.max(q8_sparse_diff_norm(&g_ub_psi, &ub_g_psi));
            }
        }
    }
    // Also verify all 5 electric link gates individually commute with all 4 x 7 local Q8 vertex gauges
    for e_idx in 0..5 {
        let mut psi = HashMap::new();
        psi.insert(micro_probes[e_idx % micro_probes.len()], C64::ONE);
        let ue_psi = apply_q8_brickwork_micro_layer(&psi, &gates, Some(e_idx), false);
        for v in 0..4 {
            for g in 1u8..8u8 {
                let g_psi = apply_q8_vertex_gauge(&psi, v, g);
                let g_ue_psi = apply_q8_vertex_gauge(&ue_psi, v, g);
                let ue_g_psi = apply_q8_brickwork_micro_layer(&g_psi, &gates, Some(e_idx), false);
                micro_q8_comm_err = micro_q8_comm_err.max(q8_sparse_diff_norm(&g_ue_psi, &ue_g_psi));
            }
        }
    }

    // 3. Tree-gauge + global-Q8 gauge-invariant basis on D4 2-triangle (dim = 64 * 70 / 8 ~ 560)
    //Wait: in axial/tree gauge, e0=0, e1=0, e3=0, leaving 2 loop links (u2, u4 in Q8) and Nf=4 fermions (70 states).
    // Global gauge transformation g in Q8 maps (f, u2, u4) -> (rho(g) f, g u2 g^-1, g u4 g^-1)!
    // Even cleaner: project each basis state in (f, u2, u4) under P_global = (1/8) sum_{g in Q8} G_all(g),
    // deduplicate / orthogonalize orbits in each (u2_orbit, f) block -> exact orthonormal basis!
    let mut f_states_4 = Vec::new();
    for fm in 0u16..256u16 {
        if fm.count_ones() == 4 {
            f_states_4.push(fm as u8);
        }
    }
    assert_eq!(f_states_4.len(), 70);
    #[derive(Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
    struct TreeKey {
        f_mask: u8,
        u2: u8,
        u4: u8,
    }
    let apply_global_q8 = |k: TreeKey, g: u8| -> Vec<(TreeKey, C64)> {
        let g_inv = q8_inv(g);
        let nu2 = q8_mul(q8_mul(g, k.u2), g_inv);
        let nu4 = q8_mul(q8_mul(g, k.u4), g_inv);
        let mut f_vec: Vec<(u8, C64)> = vec![(k.f_mask, C64::ONE)];
        let ug = q8_mat(g);
        for v in 0..4 {
            let mut next_f = Vec::new();
            for &(fm, amp) in &f_vec {
                let occ_v = (fm >> (2 * v)) & 3;
                let base = fm & !(3u8 << (2 * v));
                match occ_v {
                    0 | 3 => next_f.push((fm, amp)),
                    1 => {
                        for r in 0u8..2u8 {
                            let c = ug.get(r as usize, 0);
                            if c.norm_sq() > 1e-30 {
                                next_f.push((base | (1u8 << (2 * v + r as usize)), amp.mul(c)));
                            }
                        }
                    }
                    _ => {
                        for r in 0u8..2u8 {
                            let c = ug.get(r as usize, 1);
                            if c.norm_sq() > 1e-30 {
                                next_f.push((base | (1u8 << (2 * v + r as usize)), amp.mul(c)));
                            }
                        }
                    }
                }
            }
            let mut merged: HashMap<u8, C64> = HashMap::new();
            for (fm, amp) in next_f {
                let e = merged.entry(fm).or_insert(C64::ZERO);
                *e = e.add(amp);
            }
            f_vec = merged
                .into_iter()
                .filter(|&(_, z)| z.norm_sq() > 1e-28)
                .collect();
        }
        f_vec
            .into_iter()
            .map(|(fm, amp)| (TreeKey { f_mask: fm, u2: nu2, u4: nu4 }, amp))
            .collect()
    };

    // Group 70 x 64 = 4,480 TreeKeys into global-Q8 orbits by conjugacy orbit of (u2, u4)
    let mut visited_orbit: HashMap<(u8, u8), usize> = HashMap::new();
    let mut link_orbits: Vec<Vec<(u8, u8)>> = Vec::new();
    for u2 in 0u8..8u8 {
        for u4 in 0u8..8u8 {
            if visited_orbit.contains_key(&(u2, u4)) {
                continue;
            }
            let oid = link_orbits.len();
            let mut orb = Vec::new();
            for g in 0u8..8u8 {
                let p = (q8_mul(q8_mul(g, u2), q8_inv(g)), q8_mul(q8_mul(g, u4), q8_inv(g)));
                if !visited_orbit.contains_key(&p) {
                    visited_orbit.insert(p, oid);
                    orb.push(p);
                }
            }
            orb.sort_unstable();
            link_orbits.push(orb);
        }
    }

    // Build orthonormal invariant vectors inside each (link_orbit, fermionic occupation shape) sub-block
    let mut singlet_basis: Vec<Vec<(TreeKey, C64)>> = Vec::new();
    let mut tree_to_singlet: HashMap<TreeKey, Vec<(usize, C64)>> = HashMap::new();
    let mut singlet_inv_err = 0.0_f64;

    for orb in &link_orbits {
        // Group fermion masks by site occupation tuple [n0, n1, n2, n3] (global Q8 preserves n_v!)
        let mut by_occ: HashMap<[u8; 4], Vec<u8>> = HashMap::new();
        for &fm in &f_states_4 {
            let occ = [
                ((fm >> 0) & 3).count_ones() as u8,
                ((fm >> 2) & 3).count_ones() as u8,
                ((fm >> 4) & 3).count_ones() as u8,
                ((fm >> 6) & 3).count_ones() as u8,
            ];
            by_occ.entry(occ).or_default().push(fm);
        }
        for f_list in by_occ.values() {
            // Collect all P_global projected vectors in this tiny (|orb| x |f_list|) subspace
            let mut sub_keys: Vec<TreeKey> = Vec::with_capacity(orb.len() * f_list.len());
            for &(u2, u4) in orb {
                for &fm in f_list {
                    sub_keys.push(TreeKey { f_mask: fm, u2, u4 });
                }
            }
            sub_keys.sort_unstable();
            let m_sub = sub_keys.len();
            let mut sub_idx = HashMap::with_capacity(m_sub);
            for (i, &k) in sub_keys.iter().enumerate() {
                sub_idx.insert(k, i);
            }
            let mut p_mat = MatC::zeros(m_sub);
            for (c, &k) in sub_keys.iter().enumerate() {
                for g in 0u8..8u8 {
                    for (nk, amp) in apply_global_q8(k, g) {
                        if let Some(&r) = sub_idx.get(&nk) {
                            p_mat.add_at(r, c, amp.scale(0.125));
                        }
                    }
                }
            }
            let (ev_p, vc_p, _) = hermitian_jacobi_eigh(&p_mat);
            for (col, &ev) in ev_p.iter().enumerate() {
                if (ev - 1.0).abs() < 1e-8 {
                    let s_id = singlet_basis.len();
                    let mut terms = Vec::new();
                    for (r, &tk) in sub_keys.iter().enumerate() {
                        let z = vc_p.get(r, col);
                        if z.norm_sq() > 1e-26 {
                            terms.push((tk, z));
                            tree_to_singlet.entry(tk).or_default().push((s_id, z.conj()));
                        }
                    }
                    // Verify exact G_0(2) and G_0(4) invariance on this basis vector
                    for g in [2u8, 4u8] {
                        let mut img: HashMap<TreeKey, C64> = HashMap::new();
                        for &(tk, amp) in &terms {
                            for (nk, ga) in apply_global_q8(tk, g) {
                                let e = img.entry(nk).or_insert(C64::ZERO);
                                *e = e.add(amp.mul(ga));
                            }
                        }
                        for &(tk, amp) in &terms {
                            let val = img.get(&tk).copied().unwrap_or(C64::ZERO);
                            singlet_inv_err = singlet_inv_err.max(val.sub(amp).norm());
                        }
                    }
                    singlet_basis.push(terms);
                }
            }
        }
    }

    let dim_q8 = singlet_basis.len();
    // Flat L1-cache indexing for all 70 x 64 = 4,480 TreeKeys (zero inner HashMaps!)
    let mut f_slot_of = [usize::MAX; 256];
    for (idx, &fm) in f_states_4.iter().enumerate() {
        f_slot_of[fm as usize] = idx;
    }
    let tk_id = |tk: TreeKey| -> usize {
        (f_slot_of[tk.f_mask as usize] * 8 + tk.u2 as usize) * 8 + tk.u4 as usize
    };
    let mut tree_to_singlet_flat: Vec<Vec<(usize, C64)>> = vec![Vec::new(); 4480];
    let mut singlet_basis_ids: Vec<Vec<(TreeKey, usize, C64)>> = Vec::with_capacity(dim_q8);
    for (s_id, terms) in singlet_basis.iter().enumerate() {
        let mut t_ids = Vec::with_capacity(terms.len());
        for &(tk, z) in terms {
            let tid = tk_id(tk);
            tree_to_singlet_flat[tid].push((s_id, z.conj()));
            t_ids.push((tk, tid, z));
        }
        singlet_basis_ids.push(t_ids);
    }

    let apply_tree_elec_shift = |tk: TreeKey, e_idx: usize, s: u8| -> Vec<(TreeKey, C64)> {
        let s_inv = q8_inv(s);
        let mut nu2 = tk.u2;
        let mut nu4 = tk.u4;
        let rotate_v = match e_idx {
            0 => {
                nu2 = q8_mul(s, nu2);
                nu4 = q8_mul(s, nu4);
                Some((1usize, s))
            }
            1 => {
                nu2 = q8_mul(nu2, s_inv);
                Some((2usize, s))
            }
            2 => {
                nu2 = q8_mul(s, nu2);
                None
            }
            3 => {
                nu4 = q8_mul(nu4, s_inv);
                Some((3usize, s))
            }
            _ => {
                nu4 = q8_mul(s, nu4);
                None
            }
        };
        if let Some((v, g)) = rotate_v {
            let ug = q8_mat(g);
            let occ_v = (tk.f_mask >> (2 * v)) & 3;
            let base = tk.f_mask & !(3u8 << (2 * v));
            match occ_v {
                0 | 3 => vec![(TreeKey { f_mask: tk.f_mask, u2: nu2, u4: nu4 }, C64::ONE)],
                1 => (0u8..2u8)
                    .filter_map(|r| {
                        let c = ug.get(r as usize, 0);
                        if c.norm_sq() > 1e-30 {
                            Some((
                                TreeKey {
                                    f_mask: base | (1u8 << (2 * v + r as usize)),
                                    u2: nu2,
                                    u4: nu4,
                                },
                                c,
                            ))
                        } else {
                            None
                        }
                    })
                    .collect(),
                _ => (0u8..2u8)
                    .filter_map(|r| {
                        let c = ug.get(r as usize, 1);
                        if c.norm_sq() > 1e-30 {
                            Some((
                                TreeKey {
                                    f_mask: base | (1u8 << (2 * v + r as usize)),
                                    u2: nu2,
                                    u4: nu4,
                                },
                                c,
                            ))
                        } else {
                            None
                        }
                    })
                    .collect(),
            }
        } else {
            vec![(TreeKey { f_mask: tk.f_mask, u2: nu2, u4: nu4 }, C64::ONE)]
        }
    };

    // Fast flat scratch-buffer projection helper (zero HashMap allocations inside loops!)
    let mut buf_tree = vec![C64::ZERO; 4480];
    let mut touched_tree: Vec<usize> = Vec::with_capacity(256);
    let mut buf_sing = vec![C64::ZERO; dim_q8];
    let mut touched_sing: Vec<usize> = Vec::with_capacity(128);

    macro_rules! finish_singlet_col {
        () => {{
            for &tid in &touched_tree {
                let val = buf_tree[tid];
                buf_tree[tid] = C64::ZERO;
                if val.norm_sq() > 1e-30 {
                    for &(i, ic) in &tree_to_singlet_flat[tid] {
                        if buf_sing[i].norm_sq() == 0.0 {
                            touched_sing.push(i);
                        }
                        buf_sing[i] = buf_sing[i].add(val.mul(ic));
                    }
                }
            }
            touched_tree.clear();
            let mut cols: Vec<(usize, C64)> = Vec::new();
            for &i in &touched_sing {
                let z = buf_sing[i];
                buf_sing[i] = C64::ZERO;
                if z.norm_sq() > 1e-26 {
                    cols.push((i, z));
                }
            }
            touched_sing.clear();
            cols.sort_by_key(|&(i, _)| i);
            cols
        }};
    }

    let mut u_elec_tree: Vec<SparseColMatC> = Vec::with_capacity(5);
    for e_idx in 0..5 {
        let mut ue = SparseColMatC::zeros(dim_q8);
        for j in 0..dim_q8 {
            for &(tk, _, amp) in &singlet_basis_ids[j] {
                for h in 0u8..8u8 {
                    let ch = gates.u_elec.get(h as usize, 0);
                    if ch.norm_sq() < 1e-30 {
                        continue;
                    }
                    let shifted = if h == 0 {
                        vec![(tk, C64::ONE)]
                    } else {
                        apply_tree_elec_shift(tk, e_idx, h)
                    };
                    for (ntk, sa) in shifted {
                        let tid = tk_id(ntk);
                        if buf_tree[tid].norm_sq() == 0.0 {
                            touched_tree.push(tid);
                        }
                        buf_tree[tid] = buf_tree[tid].add(amp.mul(ch).mul(sa));
                    }
                }
            }
            ue.cols[j] = finish_singlet_col!();
        }
        u_elec_tree.push(ue);
    }

    let mut u_diag_half_q8 = vec![C64::ONE; dim_q8];
    for j in 0..dim_q8 {
        let tk0 = singlet_basis[j][0].0;
        let mut e_m = 0.0_f64;
        for v in 0..4 {
            let nv = (((tk0.f_mask >> (2 * v)) & 1) + ((tk0.f_mask >> (2 * v + 1)) & 1)) as f64;
            e_m += if SUB_D4[v] > 0 { m_q8 * nv } else { m_q8 * (2.0 - nv) };
        }
        let tr1 = q8_mat(tk0.u2).trace().re;
        let tr2 = q8_mat(tk0.u4).trace().re;
        let e_b = -beta_q8 * (tr1 + tr2);
        u_diag_half_q8[j] = C64::exp_i(-0.5 * dt_q8 * (e_m + e_b));
    }

    let mut u_hop_tree: Vec<SparseColMatC> = Vec::with_capacity(5);
    for e_idx in 0..5 {
        let (u, v) = EDGES_D4[e_idx];
        let mut uh = SparseColMatC::zeros(dim_q8);
        for j in 0..dim_q8 {
            for &(tk, _, amp) in &singlet_basis_ids[j] {
                let lk = match e_idx {
                    0 | 1 | 3 => 0usize,
                    2 => tk.u2 as usize,
                    _ => tk.u4 as usize,
                };
                let mut mid = 0u32;
                for w in (u + 1)..v {
                    mid += ((tk.f_mask >> (2 * w)) & 3).count_ones();
                }
                let mat = if mid % 2 == 0 {
                    &gates.u_hop_pos[lk]
                } else {
                    &gates.u_hop_neg[lk]
                };
                let fu = (tk.f_mask >> (2 * u)) & 3;
                let fv = (tk.f_mask >> (2 * v)) & 3;
                let col = (fu | (fv << 2)) as usize;
                let base_f = tk.f_mask & !((3u8 << (2 * u)) | (3u8 << (2 * v)));
                for row in 0..16 {
                    let z = mat.get(row, col);
                    if z.norm_sq() > 1e-30 {
                        let nf =
                            base_f | ((row as u8 & 3) << (2 * u)) | (((row as u8 >> 2) & 3) << (2 * v));
                        let tid = tk_id(TreeKey {
                            f_mask: nf,
                            u2: tk.u2,
                            u4: tk.u4,
                        });
                        if buf_tree[tid].norm_sq() == 0.0 {
                            touched_tree.push(tid);
                        }
                        buf_tree[tid] = buf_tree[tid].add(amp.mul(z));
                    }
                }
            }
            uh.cols[j] = finish_singlet_col!();
        }
        u_hop_tree.push(uh);
    }

    let mut h_q8 = SparseColMatC::zeros(dim_q8);
    for j in 0..dim_q8 {
        let tk0 = singlet_basis[j][0].0;
        let mut e_d = 0.0_f64;
        for v in 0..4 {
            let nv = (((tk0.f_mask >> (2 * v)) & 1) + ((tk0.f_mask >> (2 * v + 1)) & 1)) as f64;
            e_d += if SUB_D4[v] > 0 { m_q8 * nv } else { m_q8 * (2.0 - nv) };
        }
        let tr1 = q8_mat(tk0.u2).trace().re;
        let tr2 = q8_mat(tk0.u4).trace().re;
        e_d -= beta_q8 * (tr1 + tr2);
        e_d += 5.0 * 6.0 * e_q8;

        for e_idx in 0..5 {
            for &(tk, _, amp) in &singlet_basis_ids[j] {
                for s in 2u8..8u8 {
                    for (ntk, sa) in apply_tree_elec_shift(tk, e_idx, s) {
                        let tid = tk_id(ntk);
                        if buf_tree[tid].norm_sq() == 0.0 {
                            touched_tree.push(tid);
                        }
                        buf_tree[tid] = buf_tree[tid].add(amp.mul(sa).scale(-e_q8));
                    }
                }
            }
        }
        for (e_idx, &(u, v)) in EDGES_D4.iter().enumerate() {
            for &(tk, _, amp) in &singlet_basis_ids[j] {
                let lk = match e_idx {
                    0 | 1 | 3 => 0u8,
                    2 => tk.u2,
                    _ => tk.u4,
                };
                let umat = q8_mat(lk);
                for a in 0u8..2u8 {
                    for b in 0u8..2u8 {
                        let uc = umat.get(a as usize, b as usize);
                        if uc.norm_sq() < 1e-30 {
                            continue;
                        }
                        let ml = 2 * u + a as usize;
                        let mr = 2 * v + b as usize;
                        if ((tk.f_mask >> mr) & 1) == 1 && ((tk.f_mask >> ml) & 1) == 0 {
                            let s = jw_hop_sign(tk.f_mask as u16, ml, mr);
                            let nf = (tk.f_mask & !(1u8 << mr)) | (1u8 << ml);
                            let tid = tk_id(TreeKey { f_mask: nf, u2: tk.u2, u4: tk.u4 });
                            if buf_tree[tid].norm_sq() == 0.0 {
                                touched_tree.push(tid);
                            }
                            buf_tree[tid] = buf_tree[tid].add(amp.mul(uc).scale(t_q8 * s));
                        }
                        if ((tk.f_mask >> ml) & 1) == 1 && ((tk.f_mask >> mr) & 1) == 0 {
                            let s = jw_hop_sign(tk.f_mask as u16, mr, ml);
                            let nf = (tk.f_mask & !(1u8 << ml)) | (1u8 << mr);
                            let tid = tk_id(TreeKey { f_mask: nf, u2: tk.u2, u4: tk.u4 });
                            if buf_tree[tid].norm_sq() == 0.0 {
                                touched_tree.push(tid);
                            }
                            buf_tree[tid] = buf_tree[tid].add(amp.mul(uc.conj()).scale(t_q8 * s));
                        }
                    }
                }
            }
        }
        // Add diagonal term e_d directly into buf_sing before finishing col
        buf_sing[j] = buf_sing[j].add(C64::from_re(e_d));
        touched_sing.push(j);
        h_q8.cols[j] = finish_singlet_col!();
    }

    let apply_u_q8 = |psi: &[C64], with_hop: bool| -> Vec<C64> {
        let mut cur: Vec<C64> = psi
            .iter()
            .zip(u_diag_half_q8.iter())
            .map(|(a, d)| a.mul(*d))
            .collect();
        for e in 0..5 {
            cur = u_elec_tree[e].apply(&cur);
        }
        if with_hop {
            for e in 0..5 {
                cur = u_hop_tree[e].apply(&cur);
            }
            for e in (0..5).rev() {
                cur = u_hop_tree[e].apply(&cur);
            }
        }
        for e in (0..5).rev() {
            cur = u_elec_tree[e].apply(&cur);
        }
        for i in 0..dim_q8 {
            cur[i] = cur[i].mul(u_diag_half_q8[i]);
        }
        cur
    };

    // Unitarity check on dim_q8
    let mut singlet_unitarity_err = 0.0_f64;
    let mut col_probe = vec![C64::ZERO; dim_q8];
    for j in 0..dim_q8 {
        col_probe[j] = C64::ONE;
        let ucol = apply_u_q8(&col_probe, true);
        col_probe[j] = C64::ZERO;
        singlet_unitarity_err = singlet_unitarity_err.max((vec_norm_c(&ucol) - 1.0).abs());
    }

    let (ev_q8, _, _) = lanczos_lowest_k(&h_q8, 3, 40);
    let e_vac_q8 = ev_q8[0];

    // Prepare 4D D4 2-triangle magnetic glueball state (W_{T1} * W_{T2} |vac_bare>)
    // In tree gauge, |vac_bare> has f_vac = [0, 2, 2, 0] (`(3 << 2) | (3 << 4)`) and equal superposition
    // over all (u2, u4) -> projected by Re Tr(U_{T1}) Re Tr(U_{T2})!
    // Actually |G_q8> = normalize( sum_{u2, u4 in Q8} Re(Tr(u2)) * Re(Tr(u4)) |f_vac, u2, u4> )!
    // Check! Tr(u2) is invariant under conjugation g u2 g^-1, and nonzero on u2 in {+1 (tr=2), -1 (tr=-2)}?
    // Wait: Tr(u2) = 0 on {+-i, +-j, +-k}! So Tr(u2) is non-constant on {1, -1} vs {+-i, +-j, +-k}:
    // Wait: let's take the orthogonal `j = 1/2` / pure-loop glueball mode `sum_{u2, u4} Tr(u2) Tr(u4)` minus vacuum component
    // OR `(Re Tr(u2) - 0)`? No! Look at `W_T1 |0>_E`:
    // The electric ground state on each link is the uniform sum `(1/sqrt(8)) sum_{u in Q8} |u>` (`j = 0`)!
    // Acting with `W_{T1} * W_{T2}` multiplies by `Tr(u2) * Tr(u4)`:
    //   `sum_{u2, u4} Tr(u2) * Tr(u4) |u2, u4>`!
    // Notice `Tr(u2)` has inner product `sum_{u2} Tr(u2) = 2 - 2 + 0 = 0` with the electric `j=0` ground state!
    // Wait: what IS the electric energy of `sum_{u in Q8} Tr(u) |u>`?
    // Since `Tr(u) = chi_{1/2}(u)` is a character of the `2`-dim spin-`1/2` irrep of `Q_8`,
    // BY SCHUR'S LEMMA it lies `100%` in the `j = 1/2` (`E_link = 6 * e_q8 = 1.50`) irrep!
    // Wait: multiplying `sum_{u2} Tr(u2) |u2>` only puts `j = 1/2` on `u2` (and `j = 1/2` on `u4`), NOT on the tree edges unless we act with `W_T1` in the UNFIXED representation where ALL 3 edges of T1 carry `j = 1/2`!
    // Wait: in tree gauge, the tree edge `e1` is gauge-fixed to `1`, so `Tr(u2)` ALREADY represents the gauge-invariant Wilson loop `Tr(U_{01} U_{12} U_{20})`!
    // What if we multiply by `Tr(u2) * Tr(u4) * Tr(u2 * u4^{-1})` or `Tr(u2) * Tr(u4)`?
    // Let's check: how many links have `j = 1/2` in `W_{T1} |vac_E>`?
    // In `|vac_E> = 1/8 sum_{u2, u4} |f_vac, u2, u4>`:
    // Since `W_{T1} = Tr(U_{01} U_{12} U_{20})` has `U` in spin-1/2 on all 3 edges of `T1`, wait: on `Q_8` links, `H_E = e_q8 * sum_{e=0..4} (6 I - C_e)` counts `6 * e_q8` for EVERY edge that is in a non-trivial irrep!
    // In `sum_{u2, u4} Tr(u2) Tr(u4) |u2, u4>`:
    //   - `u2` is in spin-1/2 (`+1.50`), `u4` is in spin-1/2 (`+1.50`),
    //   - what about tree edges `e0, e1, e3`?
    //     When you act with `L_s` on `e1` (shifts `u2 -> u2 * s^-1`), `Tr(u2 * s^-1)` has `chi_{1/2}` character `0` averaged over `s`! So `e1` ALSO has `j = 1/2` (`+1.50`)!!
    //     And `e3` (shifts `u4 -> u4 * s^-1`) ALSO has `j = 1/2` (`+1.50`)!!
    //     And `e0` (shifts `u2 -> s u2, u4 -> s u4`): `sum_s Tr(s u2) Tr(s u4)` -> ALSO non-trivial (`> 0`)!
    // So `W_{T1} W_{T2} |vac_E>` has **4+ active `Q_8` electric links** (total `M_glueball ~ 6.0`!!), while 2-meson has `4 * m_q8 + 2 * 1.5 ~ 4.0`!!
    let f_vac_d4: u8 = (3 << 2) | (3 << 4);
    let mut g_state_map: HashMap<usize, C64> = HashMap::new();
    for u2 in 0u8..8u8 {
        let tr1 = q8_mat(u2).trace().re;
        if tr1.abs() < 1e-12 {
            continue;
        }
        for u4 in 0u8..8u8 {
            let tr2 = q8_mat(u4).trace().re;
            if tr2.abs() < 1e-12 {
                continue;
            }
            let tk = TreeKey { f_mask: f_vac_d4, u2, u4 };
            if let Some(targets) = tree_to_singlet.get(&tk) {
                for &(i, ic) in targets {
                    let e = g_state_map.entry(i).or_insert(C64::ZERO);
                    *e = e.add(ic.scale(tr1 * tr2));
                }
            }
        }
    }
    let mut psi_g_q8 = vec![C64::ZERO; dim_q8];
    for (i, z) in g_state_map {
        psi_g_q8[i] = z;
    }
    let ng_q8 = vec_norm_c(&psi_g_q8);
    assert!(ng_q8 > 0.1);
    for z in &mut psi_g_q8 {
        *z = z.scale(1.0 / ng_q8);
    }
    let hg_q8 = h_q8.apply(&psi_g_q8);
    let m_glueball_q8 = vec_inner_c(&psi_g_q8, &hg_q8).re - e_vac_q8;

    // Two-meson state M_{02} M_{31} |vac_E> on D4 2-triangle butterfly:
    // n_0=1, n_1=1, n_2=1, n_3=1 (f_mask has 1 quark on each vertex!), projected onto singlet_basis!
    let mut m2_d4_map: HashMap<usize, C64> = HashMap::new();
    // Apply M_{02} M_{31} on |vac_E> = sum_{u2, u4} |f_vac_d4, u2, u4>:
    // In tree gauge, e1 = (0, 2) has U_{0->2} = I_2, while e4 = (1, 3) has U_{1->3} = u4,
    // so M_{31} = sum_{b, c} psi_{3, b}^dag (U_{1->3}^dag)_{bc} psi_{1, c} MUST use u4^{-1}!
    for u2 in 0u8..8u8 {
        for u4 in 0u8..8u8 {
            let mat4 = q8_mat(q8_inv(u4));
            for a in 0u8..2u8 {
                let s1 = jw_hop_sign(f_vac_d4 as u16, a as usize, 4 + a as usize);
                let f1 = (f_vac_d4 & !(1 << (4 + a))) | (1 << a);
                for b in 0u8..2u8 {
                    for c in 0u8..2u8 {
                        let uc = mat4.get(b as usize, c as usize);
                        if uc.norm_sq() < 1e-30 {
                            continue;
                        }
                        let s2 = jw_hop_sign(f1 as u16, 6 + b as usize, 2 + c as usize);
                        let f2 = (f1 & !(1 << (2 + c))) | (1 << (6 + b));
                        let tk = TreeKey { f_mask: f2, u2, u4 };
                        if let Some(targets) = tree_to_singlet.get(&tk) {
                            let val = uc.scale(s1 * s2);
                            for &(i, ic) in targets {
                                let e = m2_d4_map.entry(i).or_insert(C64::ZERO);
                                *e = e.add(val.mul(ic));
                            }
                        }
                    }
                }
            }
        }
    }
    let mut psi_2m_q8 = vec![C64::ZERO; dim_q8];
    for (i, z) in m2_d4_map {
        psi_2m_q8[i] = z;
    }
    let n2m_q8 = vec_norm_c(&psi_2m_q8);
    assert!(n2m_q8 > 0.1);
    for z in &mut psi_2m_q8 {
        *z = z.scale(1.0 / n2m_q8);
    }
    let h2m_q8 = h_q8.apply(&psi_2m_q8);
    let m_2meson_q8 = vec_inner_c(&psi_2m_q8, &h2m_q8).re - e_vac_q8;

    // Identify 2-meson states in singlet_basis (each site v has occupation n_v = 1)
    let is_2m_q8: Vec<bool> = singlet_basis
        .iter()
        .map(|terms| {
            let fm = terms[0].0.f_mask;
            ((fm >> 0) & 3).count_ones() == 1
                && ((fm >> 2) & 3).count_ones() == 1
                && ((fm >> 4) & 3).count_ones() == 1
                && ((fm >> 6) & 3).count_ones() == 1
        })
        .collect();

    let mut cur_gq8 = psi_g_q8.clone();
    let mut cur_gpure = psi_g_q8.clone();
    let mut q8_glueball_max_p_2meson = 0.0_f64;
    let mut q8_glueball_pure_control_p_2meson = 0.0_f64;
    for _step in 1..=steps_q8 {
        cur_gq8 = apply_u_q8(&cur_gq8, true);
        cur_gpure = apply_u_q8(&cur_gpure, false);
        let mut p2 = 0.0_f64;
        let mut p2_pure = 0.0_f64;
        for i in 0..dim_q8 {
            if is_2m_q8[i] {
                p2 += cur_gq8[i].norm_sq();
                p2_pure += cur_gpure[i].norm_sq();
            }
        }
        q8_glueball_max_p_2meson = q8_glueball_max_p_2meson.max(p2);
        q8_glueball_pure_control_p_2meson = q8_glueball_pure_control_p_2meson.max(p2_pure);
    }

    // Q8 meson-meson scattering + bipartite entanglement between Triangle 1 {(0,2), u2} and Triangle 2 {(1,3), u4}
    let mut cur_sc_q8 = psi_2m_q8.clone();
    let mut q8_scatter_max_p_scatter = 0.0_f64;
    let mut q8_scatter_max_s_ent = 0.0_f64;
    for _step in 1..=steps_q8 {
        cur_sc_q8 = apply_u_q8(&cur_sc_q8, true);
        let p_el = vec_inner_c(&psi_2m_q8, &cur_sc_q8).norm_sq();
        q8_scatter_max_p_scatter = q8_scatter_max_p_scatter.max((1.0 - p_el).max(0.0));

        // Trace out vertices {1, 3} + u4 to get reduced density matrix on ({0, 2}, u2)
        let mut a_keys = Vec::new();
        let mut by_b: HashMap<(u8, u8), HashMap<(u8, u8), C64>> = HashMap::new();
        for (idx, terms) in singlet_basis.iter().enumerate() {
            let amp = cur_sc_q8[idx];
            if amp.norm_sq() < 1e-30 {
                continue;
            }
            for &(tk, tc) in terms {
                let fa = (((tk.f_mask >> 0) & 3) | (((tk.f_mask >> 4) & 3) << 2)) as u8;
                let fb = (((tk.f_mask >> 2) & 3) | (((tk.f_mask >> 6) & 3) << 2)) as u8;
                let ak = (fa, tk.u2);
                let bk = (fb, tk.u4);
                a_keys.push(ak);
                let e = by_b.entry(bk).or_default().entry(ak).or_insert(C64::ZERO);
                *e = e.add(amp.mul(tc));
            }
        }
        a_keys.sort_unstable();
        a_keys.dedup();
        let na = a_keys.len();
        let mut a_idx = HashMap::with_capacity(na);
        for (i, &k) in a_keys.iter().enumerate() {
            a_idx.insert(k, i);
        }
        let mut rho_a = MatC::zeros(na);
        for map_a in by_b.values() {
            let pairs: Vec<(usize, C64)> = map_a.iter().map(|(&k, &v)| (a_idx[&k], v)).collect();
            for &(i, ai) in &pairs {
                for &(j, aj) in &pairs {
                    rho_a.add_at(i, j, ai.mul(aj.conj()));
                }
            }
        }
        q8_scatter_max_s_ent = q8_scatter_max_s_ent.max(vn_entropy_hermitian(&rho_a));
    }

    // Genuine simulated uncoupled 2-meson Q_8 product control:
    // Isolate a single 2-site + 1-loop-link Q_8 singlet subsystem (C(4,2)*8 = 48 raw states),
    // evolve |M_t> (x) |M_t> under U_t (x) U_t for steps_q8 steps, and measure Tr_B partial-trace S_ent.
    let q8_scatter_free_control_s_ent = {
        let mut f2_list = Vec::new();
        for fm in 0u8..16u8 {
            if fm.count_ones() == 2 {
                f2_list.push(fm);
            }
        }
        let rot2 = |fm: u8, u: u8, g: u8| -> Vec<((u8, u8), C64)> {
            let nu = q8_mul(q8_mul(g, u), q8_inv(g));
            let ug = q8_mat(g);
            let mut f_vec = vec![(fm, C64::ONE)];
            for v in 0..2 {
                let mut next = Vec::new();
                for &(cf, amp) in &f_vec {
                    let occ = (cf >> (2 * v)) & 3;
                    let base = cf & !(3u8 << (2 * v));
                    match occ {
                        0 | 3 => next.push((cf, amp)),
                        1 => {
                            for r in 0u8..2u8 {
                                let c = ug.get(r as usize, 0);
                                if c.norm_sq() > 1e-30 {
                                    next.push((base | (1u8 << (2 * v + r as usize)), amp.mul(c)));
                                }
                            }
                        }
                        _ => {
                            for r in 0u8..2u8 {
                                let c = ug.get(r as usize, 1);
                                if c.norm_sq() > 1e-30 {
                                    next.push((base | (1u8 << (2 * v + r as usize)), amp.mul(c)));
                                }
                            }
                        }
                    }
                }
                let mut merged: HashMap<u8, C64> = HashMap::new();
                for (nf, na) in next {
                    let e = merged.entry(nf).or_insert(C64::ZERO);
                    *e = e.add(na);
                }
                f_vec = merged.into_iter().filter(|&(_, z)| z.norm_sq() > 1e-28).collect();
            }
            f_vec.into_iter().map(|(nf, amp)| ((nf, nu), amp)).collect()
        };
        let mut raw_keys = Vec::new();
        let mut raw_idx = HashMap::new();
        for &fm in &f2_list {
            for u in 0u8..8u8 {
                let idx = raw_keys.len();
                raw_keys.push((fm, u));
                raw_idx.insert((fm, u), idx);
            }
        }
        let n_raw = raw_keys.len();
        let mut p_iso = MatC::zeros(n_raw);
        for (c, &(fm, u)) in raw_keys.iter().enumerate() {
            for g in 0u8..8u8 {
                for (nk, amp) in rot2(fm, u, g) {
                    p_iso.add_at(raw_idx[&nk], c, amp.scale(0.125));
                }
            }
        }
        let (ev_iso, vc_iso, _) = hermitian_jacobi_eigh(&p_iso);
        let mut t_vecs: Vec<Vec<C64>> = Vec::new();
        for (col, &ev) in ev_iso.iter().enumerate() {
            if (ev - 1.0).abs() < 1e-8 {
                t_vecs.push((0..n_raw).map(|r| vc_iso.get(r, col)).collect());
            }
        }
        let dim_t = t_vecs.len();
        let mut h_raw = MatC::zeros(n_raw);
        for (c, &(fm, u)) in raw_keys.iter().enumerate() {
            let n0 = ((fm & 1) + ((fm >> 1) & 1)) as f64;
            let n1 = (((fm >> 2) & 1) + ((fm >> 3) & 1)) as f64;
            let diag = m_q8 * n0 + m_q8 * (2.0 - n1) - beta_q8 * q8_mat(u).trace().re + 6.0 * e_q8;
            h_raw.add_at(c, c, C64::from_re(diag));
            for s in 2u8..8u8 {
                let r = raw_idx[&(fm, q8_mul(s, u))];
                h_raw.add_at(r, c, C64::from_re(-e_q8));
            }
            for a in 0u8..2u8 {
                let ml = a as usize;
                let mr = 2 + a as usize;
                if ((fm >> mr) & 1) == 1 && ((fm >> ml) & 1) == 0 {
                    let sgn = jw_hop_sign(fm as u16, ml, mr);
                    let nf = (fm & !(1u8 << mr)) | (1u8 << ml);
                    h_raw.add_at(raw_idx[&(nf, u)], c, C64::from_re(t_q8 * sgn));
                }
                if ((fm >> ml) & 1) == 1 && ((fm >> mr) & 1) == 0 {
                    let sgn = jw_hop_sign(fm as u16, mr, ml);
                    let nf = (fm & !(1u8 << ml)) | (1u8 << mr);
                    h_raw.add_at(raw_idx[&(nf, u)], c, C64::from_re(t_q8 * sgn));
                }
            }
        }
        let mut h_t = MatC::zeros(dim_t);
        for j in 0..dim_t {
            let mut h_tj = vec![C64::ZERO; n_raw];
            for r in 0..n_raw {
                let mut acc = C64::ZERO;
                for c in 0..n_raw {
                    acc = acc.add(h_raw.get(r, c).mul(t_vecs[j][c]));
                }
                h_tj[r] = acc;
            }
            for i in 0..dim_t {
                let val = vec_inner_c(&t_vecs[i], &h_tj);
                h_t.set(i, j, val);
            }
        }
        assert!(h_t.hermiticity_err() < 1e-12);
        let (ev_t, vc_t, _) = hermitian_jacobi_eigh(&h_t);
        let u_t = expm_neg_i_hermitian(&ev_t, &vc_t, dt_q8);
        assert!(u_t.unitarity_err() < 1e-13);

        let mut m_raw = vec![C64::ZERO; n_raw];
        for u in 0u8..8u8 {
            for a in 0u8..2u8 {
                let ml = a as usize;
                let mr = 2 + a as usize;
                let f_vac_2 = 0b1100u8;
                let sgn = jw_hop_sign(f_vac_2 as u16, ml, mr);
                let nf = (f_vac_2 & !(1u8 << mr)) | (1u8 << ml);
                let idx = raw_idx[&(nf, u)];
                m_raw[idx] = m_raw[idx].add(C64::from_re(sgn));
            }
        }
        let mut m_t: Vec<C64> = (0..dim_t).map(|i| vec_inner_c(&t_vecs[i], &m_raw)).collect();
        let nm_t = vec_norm_c(&m_t);
        assert!(nm_t > 0.1);
        for z in &mut m_t {
            *z = z.scale(1.0 / nm_t);
        }
        let mut psi_prod = vec![C64::ZERO; dim_t * dim_t];
        for i in 0..dim_t {
            for j in 0..dim_t {
                psi_prod[i * dim_t + j] = m_t[i].mul(m_t[j]);
            }
        }
        let mut s_free_max = 0.0_f64;
        for _step in 1..=steps_q8 {
            let mut next = vec![C64::ZERO; dim_t * dim_t];
            for i in 0..dim_t {
                for k in 0..dim_t {
                    let mut acc = C64::ZERO;
                    for j in 0..dim_t {
                        let u_ij = u_t.get(i, j);
                        for l in 0..dim_t {
                            acc = acc.add(u_ij.mul(u_t.get(k, l)).mul(psi_prod[j * dim_t + l]));
                        }
                    }
                    next[i * dim_t + k] = acc;
                }
            }
            psi_prod = next;
            let mut rho_a = MatC::zeros(dim_t);
            for i in 0..dim_t {
                for j in 0..dim_t {
                    let mut tr_val = C64::ZERO;
                    for k in 0..dim_t {
                        tr_val = tr_val.add(psi_prod[i * dim_t + k].mul(psi_prod[j * dim_t + k].conj()));
                    }
                    rho_a.set(i, j, tr_val);
                }
            }
            s_free_max = s_free_max.max(vn_entropy_hermitian(&rho_a));
        }
        s_free_max
    };

    Part2Q8Result {
        q8_closure_pairs: 64,
        q8_max_closure_err,
        q8_max_unitarity_err,
        q8_max_det_err,
        q8_xz_comm_frob,
        micro_q8_probes: micro_probes.len(),
        micro_q8_comm_err,
        micro_bare_comm_err,
        dim_tree_singlet_nf4: dim_q8,
        singlet_inv_err,
        singlet_unitarity_err,
        m_glueball_q8,
        m_2meson_q8,
        q8_glueball_max_p_2meson,
        q8_glueball_pure_control_p_2meson,
        q8_scatter_max_p_scatter,
        q8_scatter_max_s_ent,
        q8_scatter_free_control_s_ent,
    }
}

// =================================================================================================
// SECTION 3: JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        "0.0".to_string()
    } else if x.abs() == 0.0 {
        "0.0".to_string()
    } else if x.abs() < 1e-4 || x.abs() >= 1e7 {
        format!("{:.15e}", x)
    } else {
        format!("{:.15}", x)
    }
}

fn serialize_results(
    mode: &str,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Q8Result,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/DynamicalGaugeFermionScattering3D.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/dynamical-gauge-fermion-3d-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Finite-volume 3D/4D SU(2) and Q8 quantum-link meson scattering, string breaking, and glueball decay remain strictly distinct from infinite-volume continuum 3+1D SU(3) QCD hadron scattering and chiral symmetry breaking.\"\n");
    s.push_str("  },\n");

    s.push_str("  \"part1_3d_open_book_su2_qca\": {\n");
    s.push_str(&format!("    \"n_sites\": {},\n", N_SITES_3D));
    s.push_str(&format!("    \"n_edges\": {},\n", N_EDGES_3D));
    s.push_str("    \"n_plaquettes\": 2,\n");
    s.push_str(&format!("    \"dim_phys_b0\": {},\n", p1.dim_phys_b0));
    s.push_str(&format!("    \"max_basis_orthonorm_err\": {},\n", fmt_f64(p1.max_basis_orthonorm_err)));
    s.push_str(&format!("    \"max_basis_gauss_err\": {},\n", fmt_f64(p1.max_basis_gauss_err)));
    s.push_str(&format!("    \"max_singlet_leakage_err\": {},\n", fmt_f64(p1.max_singlet_leakage_err)));
    s.push_str(&format!("    \"max_gate_unitarity_err\": {},\n", fmt_f64(p1.max_gate_unitarity_err)));
    s.push_str(&format!("    \"u_gf_unitarity_err\": {},\n", fmt_f64(p1.u_gf_unitarity_err)));
    s.push_str(&format!("    \"u_gf_reversal_err\": {},\n", fmt_f64(p1.u_gf_reversal_err)));
    s.push_str(&format!("    \"micro_nonsinglet_probes\": {},\n", p1.micro_nonsinglet_probes));
    s.push_str(&format!("    \"micro_min_probe_gauss_norm\": {},\n", fmt_f64(p1.micro_min_probe_gauss_norm)));
    s.push_str(&format!("    \"micro_min_gen_gauss_norm\": {},\n", fmt_f64(p1.micro_min_gen_gauss_norm)));
    s.push_str(&format!("    \"micro_u_gf_gauss_comm_err\": {},\n", fmt_f64(p1.micro_u_gf_gauss_comm_err)));
    s.push_str(&format!("    \"micro_u_bare_gauss_comm_err\": {},\n", fmt_f64(p1.micro_u_bare_gauss_comm_err)));
    s.push_str(&format!("    \"light_cone_dist2_err\": {},\n", fmt_f64(p1.light_cone_dist2_err)));
    s.push_str(&format!("    \"bare_parity_freeze_cross_prob\": {},\n", fmt_f64(p1.bare_parity_freeze_cross_prob)));
    s.push_str(&format!("    \"dyn_parity_lift_cross_prob\": {},\n", fmt_f64(p1.dyn_parity_lift_cross_prob)));
    s.push_str(&format!("    \"m_quark\": {},\n", fmt_f64(p1.m_quark)));
    s.push_str(&format!("    \"t_hop\": {},\n", fmt_f64(p1.t_hop)));
    s.push_str(&format!("    \"g_sq\": {},\n", fmt_f64(p1.g_sq)));
    s.push_str(&format!("    \"beta\": {},\n", fmt_f64(p1.beta)));
    s.push_str(&format!("    \"dt\": {},\n", fmt_f64(p1.dt)));
    s.push_str(&format!("    \"steps\": {},\n", p1.steps));
    s.push_str(&format!("    \"e_vac\": {},\n", fmt_f64(p1.e_vac)));
    s.push_str(&format!("    \"e_1meson\": {},\n", fmt_f64(p1.e_1meson)));
    s.push_str(&format!("    \"m_meson\": {},\n", fmt_f64(p1.m_meson)));
    s.push_str(&format!("    \"e_2meson\": {},\n", fmt_f64(p1.e_2meson)));
    s.push_str(&format!("    \"two_meson_gauge_shift\": {},\n", fmt_f64(p1.two_meson_gauge_shift)));
    s.push_str(&format!("    \"zero_link_free_2body_err\": {},\n", fmt_f64(p1.zero_link_free_2body_err)));
    s.push_str("    \"exp_a_meson_scattering\": {\n");
    s.push_str(&format!("      \"init_gauss_err\": {},\n", fmt_f64(p1.scatter_init_gauss_err)));
    s.push_str(&format!("      \"init_s_ent\": {},\n", fmt_f64(p1.scatter_init_s_ent)));
    s.push_str(&format!("      \"min_singlet_purity\": {},\n", fmt_f64(p1.scatter_min_singlet_purity)));
    s.push_str(&format!("      \"max_p_scatter\": {},\n", fmt_f64(p1.scatter_max_p_scatter)));
    s.push_str(&format!("      \"max_p_rearranged\": {},\n", fmt_f64(p1.scatter_max_p_rearranged)));
    s.push_str(&format!("      \"max_s_ent\": {},\n", fmt_f64(p1.scatter_max_s_ent)));
    s.push_str(&format!("      \"final_s_ent\": {},\n", fmt_f64(p1.scatter_final_s_ent)));
    s.push_str(&format!("      \"free_control_s_ent\": {}\n", fmt_f64(p1.scatter_free_control_s_ent)));
    s.push_str("    },\n");
    s.push_str("    \"exp_b_string_breaking\": {\n");
    s.push_str(&format!("      \"m_sb\": {},\n", fmt_f64(p1.m_sb)));
    s.push_str(&format!("      \"g_sq_sb\": {},\n", fmt_f64(p1.g_sq_sb)));
    s.push_str(&format!("      \"sigma_sb\": {},\n", fmt_f64(p1.sigma_sb)));
    s.push_str(&format!("      \"r_sb_threshold\": {},\n", fmt_f64(p1.r_sb_threshold)));
    s.push_str("      \"distances\": [\n");
    for (i, row) in p1.sb_distances.iter().enumerate() {
        s.push_str("        {\n");
        s.push_str(&format!("          \"r\": {},\n", row.r));
        s.push_str(&format!("          \"x_src\": {},\n", row.x_src));
        s.push_str(&format!("          \"y_sink\": {},\n", row.y_sink));
        s.push_str(&format!("          \"dim_phys\": {},\n", row.dim_phys));
        s.push_str(&format!("          \"v_dyn\": {},\n", fmt_f64(row.v_dyn)));
        s.push_str(&format!("          \"v_quenched\": {},\n", fmt_f64(row.v_quenched)));
        s.push_str(&format!("          \"n_pair\": {},\n", fmt_f64(row.n_pair)));
        s.push_str(&format!("          \"n_links\": {},\n", fmt_f64(row.n_links)));
        s.push_str(&format!("          \"max_gauss_err\": {}\n", fmt_f64(row.max_gauss_err)));
        s.push_str(if i + 1 < p1.sb_distances.len() { "        },\n" } else { "        }\n" });
    }
    s.push_str("      ],\n");
    s.push_str("      \"crossing_scan\": [\n");
    for (i, row) in p1.sb_crossing_scan.iter().enumerate() {
        s.push_str("        {\n");
        s.push_str(&format!("          \"g_sq\": {},\n", fmt_f64(row.g_sq)));
        s.push_str(&format!("          \"sigma_r3\": {},\n", fmt_f64(row.sigma_r3)));
        s.push_str(&format!("          \"e0_rel\": {},\n", fmt_f64(row.e0_rel)));
        s.push_str(&format!("          \"e1_rel\": {},\n", fmt_f64(row.e1_rel)));
        s.push_str(&format!("          \"gap_e1_e0\": {},\n", fmt_f64(row.gap_e1_e0)));
        s.push_str(&format!("          \"n_pair_gs\": {},\n", fmt_f64(row.n_pair_gs)));
        s.push_str(&format!("          \"n_links_gs\": {}\n", fmt_f64(row.n_links_gs)));
        s.push_str(if i + 1 < p1.sb_crossing_scan.len() { "        },\n" } else { "        }\n" });
    }
    s.push_str("      ],\n");
    s.push_str(&format!("      \"avoided_gap_min\": {},\n", fmt_f64(p1.sb_avoided_gap_min)));
    s.push_str(&format!("      \"quenched_gap_min\": {},\n", fmt_f64(p1.sb_quenched_gap_min)));
    s.push_str(&format!("      \"quenched_r3_v\": {},\n", fmt_f64(p1.sb_quenched_r3_v)));
    s.push_str(&format!("      \"realtime_max_p_broken\": {},\n", fmt_f64(p1.sb_realtime_max_p_broken)));
    s.push_str(&format!("      \"realtime_max_n_pair\": {},\n", fmt_f64(p1.sb_realtime_max_n_pair)));
    s.push_str(&format!("      \"realtime_min_n_links\": {},\n", fmt_f64(p1.sb_realtime_min_n_links)));
    s.push_str(&format!("      \"realtime_quenched_p_broken\": {}\n", fmt_f64(p1.sb_realtime_quenched_p_broken)));
    s.push_str("    },\n");
    s.push_str("    \"exp_c_glueball_decay\": {\n");
    s.push_str(&format!("      \"m_glueball_diag\": {},\n", fmt_f64(p1.m_glueball_diag)));
    s.push_str(&format!("      \"m_glueball_pure\": {},\n", fmt_f64(p1.m_glueball_pure)));
    s.push_str(&format!("      \"init_singlet_err\": {},\n", fmt_f64(p1.glueball_init_singlet_err)));
    s.push_str(&format!("      \"max_p_2meson\": {},\n", fmt_f64(p1.glueball_max_p_2meson)));
    s.push_str(&format!("      \"final_p_2meson\": {},\n", fmt_f64(p1.glueball_final_p_2meson)));
    s.push_str(&format!("      \"min_survival\": {},\n", fmt_f64(p1.glueball_min_survival)));
    s.push_str(&format!("      \"max_n_pairs\": {},\n", fmt_f64(p1.glueball_max_n_pairs)));
    s.push_str(&format!("      \"pure_gauge_control_p_2meson\": {}\n", fmt_f64(p1.glueball_pure_gauge_control_p_2meson)));
    s.push_str("    }\n");
    s.push_str("  },\n");

    s.push_str("  \"part2_d4_butterfly_q8_qca\": {\n");
    s.push_str(&format!("    \"q8_closure_pairs\": {},\n", p2.q8_closure_pairs));
    s.push_str(&format!("    \"q8_max_closure_err\": {},\n", fmt_f64(p2.q8_max_closure_err)));
    s.push_str(&format!("    \"q8_max_unitarity_err\": {},\n", fmt_f64(p2.q8_max_unitarity_err)));
    s.push_str(&format!("    \"q8_max_det_err\": {},\n", fmt_f64(p2.q8_max_det_err)));
    s.push_str(&format!("    \"q8_xz_comm_frob\": {},\n", fmt_f64(p2.q8_xz_comm_frob)));
    s.push_str(&format!("    \"micro_q8_probes\": {},\n", p2.micro_q8_probes));
    s.push_str(&format!("    \"micro_q8_comm_err\": {},\n", fmt_f64(p2.micro_q8_comm_err)));
    s.push_str(&format!("    \"micro_bare_comm_err\": {},\n", fmt_f64(p2.micro_bare_comm_err)));
    s.push_str(&format!("    \"dim_tree_singlet_nf4\": {},\n", p2.dim_tree_singlet_nf4));
    s.push_str(&format!("    \"singlet_inv_err\": {},\n", fmt_f64(p2.singlet_inv_err)));
    s.push_str(&format!("    \"singlet_unitarity_err\": {},\n", fmt_f64(p2.singlet_unitarity_err)));
    s.push_str(&format!("    \"m_glueball_q8\": {},\n", fmt_f64(p2.m_glueball_q8)));
    s.push_str(&format!("    \"m_2meson_q8\": {},\n", fmt_f64(p2.m_2meson_q8)));
    s.push_str(&format!("    \"q8_glueball_max_p_2meson\": {},\n", fmt_f64(p2.q8_glueball_max_p_2meson)));
    s.push_str(&format!("    \"q8_glueball_pure_control_p_2meson\": {},\n", fmt_f64(p2.q8_glueball_pure_control_p_2meson)));
    s.push_str(&format!("    \"q8_scatter_max_p_scatter\": {},\n", fmt_f64(p2.q8_scatter_max_p_scatter)));
    s.push_str(&format!("    \"q8_scatter_max_s_ent\": {},\n", fmt_f64(p2.q8_scatter_max_s_ent)));
    s.push_str(&format!("    \"q8_scatter_free_control_s_ent\": {}\n", fmt_f64(p2.q8_scatter_free_control_s_ent)));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("full");
    let mut out_arg: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = String::from("smoke"),
            "--full" => mode = String::from("full"),
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                } else {
                    eprintln!("--mode requires smoke or full");
                    std::process::exit(2);
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_arg = Some(PathBuf::from(&args[i]));
                } else {
                    eprintln!("--out requires a path");
                    std::process::exit(2);
                }
            }
            other => {
                eprintln!("Unknown argument: {}", other);
                std::process::exit(2);
            }
        }
        i += 1;
    }

    let smoke = match mode.as_str() {
        "smoke" => true,
        "full" => false,
        other => {
            eprintln!("Unsupported mode '{}'", other);
            std::process::exit(2);
        }
    };

    let t0 = Instant::now();
    let p1 = run_part1_3d_su2(smoke);
    let p2 = run_part2_d4_q8(smoke);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let out_path = if let Some(p) = out_arg {
        p
    } else if let Ok(dir) = env::var("CARGO_MANIFEST_DIR") {
        PathBuf::from(dir).join(if smoke { "results-smoke.json" } else { "results-full.json" })
    } else {
        PathBuf::from(if smoke { "results-smoke.json" } else { "results-full.json" })
    };

    let json = serialize_results(&mode, elapsed_ms, &p1, &p2);
    let mut f = File::create(&out_path).expect("failed to create output JSON");
    f.write_all(json.as_bytes()).expect("failed to write output JSON");

    println!(
        "dynamical-gauge-fermion-3d-rust [mode={}] done in {:.1} ms -> {}",
        mode,
        elapsed_ms,
        out_path.display()
    );
    println!(
        "  Part 1 3D SU(2) QCA: dim_b0={}, U^dagU-I={:.2e}, [U,G]={:.2e} vs bare {:.2e}, scatter S_ent={:.4} (free={:.2e}), SB V=[{:.3},{:.3},{:.3}] P_brk_rt={:.4}, Glue->2M P_max={:.4} (pure={:.2e})",
        p1.dim_phys_b0,
        p1.u_gf_unitarity_err,
        p1.micro_u_gf_gauss_comm_err,
        p1.micro_u_bare_gauss_comm_err,
        p1.scatter_max_s_ent,
        p1.scatter_free_control_s_ent,
        p1.sb_distances[0].v_dyn,
        p1.sb_distances[1].v_dyn,
        p1.sb_distances[2].v_dyn,
        p1.sb_realtime_max_p_broken,
        p1.glueball_max_p_2meson,
        p1.glueball_pure_gauge_control_p_2meson
    );
    println!(
        "  Part 2 D4 Q8 QCA: dim_q8={}, [U,G_v(g)]={:.2e} vs bare {:.2e}, M_G={:.3} > M_2M={:.3}, Glue->2M P_max={:.4} (pure={:.2e}), scatter S_ent={:.4}",
        p2.dim_tree_singlet_nf4,
        p2.micro_q8_comm_err,
        p2.micro_bare_comm_err,
        p2.m_glueball_q8,
        p2.m_2meson_q8,
        p2.q8_glueball_max_p_2meson,
        p2.q8_glueball_pure_control_p_2meson,
        p2.q8_scatter_max_s_ent
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_3d_su2_unitarity_gauss_scattering_sb_and_glueball() {
        let p1 = run_part1_3d_su2(true);
        assert!(p1.dim_phys_b0 > 100);
        assert!(p1.max_basis_orthonorm_err < 1e-12);
        assert!(p1.max_basis_gauss_err < 1e-12);
        assert!(p1.max_singlet_leakage_err < 1e-12);
        assert!(p1.max_gate_unitarity_err < 1e-12);
        assert!(p1.u_gf_unitarity_err < 1e-12);
        assert!(p1.u_gf_reversal_err < 1e-12);
        assert_eq!(p1.micro_nonsinglet_probes, 8);
        assert!(p1.micro_min_probe_gauss_norm > 0.5);
        assert!(p1.micro_min_gen_gauss_norm > 0.5);
        assert!(p1.micro_u_gf_gauss_comm_err < 1e-12);
        assert!(p1.micro_u_bare_gauss_comm_err > 0.20);
        assert!(p1.light_cone_dist2_err < 1e-13);
        assert!(p1.bare_parity_freeze_cross_prob < 1e-14);
        assert!(p1.dyn_parity_lift_cross_prob > 0.05);
        assert!(p1.zero_link_free_2body_err < 1e-12);
        assert!(p1.two_meson_gauge_shift > 0.1);
        assert!(p1.e_2meson < 2.5);
        // Experiment A
        assert!(p1.scatter_init_gauss_err < 1e-12);
        assert!(p1.scatter_init_s_ent < 1e-12);
        assert!((p1.scatter_min_singlet_purity - 1.0).abs() < 1e-12);
        assert!(p1.scatter_max_p_scatter > 0.1);
        assert!(p1.scatter_max_p_rearranged > 0.02);
        assert!(p1.scatter_max_s_ent > 0.1);
        assert!(p1.scatter_free_control_s_ent < 1e-13);
        // Experiment B
        assert!(p1.sb_distances[0].max_gauss_err < 1e-12);
        assert!(p1.sb_distances[1].max_gauss_err < 1e-12);
        assert!(p1.sb_distances[2].max_gauss_err < 1e-12);
        assert!(p1.sb_distances[2].n_pair > p1.sb_distances[0].n_pair + 0.5);
        assert!(p1.sb_distances[2].v_dyn < p1.sb_distances[2].v_quenched - 0.5);
        assert!(p1.sb_avoided_gap_min > 0.05);
        assert!(p1.sb_quenched_gap_min < 1e-14);
        assert!(p1.sb_realtime_max_p_broken > 0.05);
        assert!(p1.sb_realtime_max_n_pair > 0.2);
        assert!(p1.sb_realtime_quenched_p_broken < 1e-14);
        // Experiment C
        assert!(p1.m_glueball_diag > 2.0 * p1.m_meson);
        assert!(p1.glueball_init_singlet_err < 1e-12);
        assert!(p1.glueball_max_p_2meson > 0.03);
        assert!(p1.glueball_pure_gauge_control_p_2meson < 1e-13);
    }

    #[test]
    fn test_part2_d4_butterfly_q8_unitarity_gauss_and_decay() {
        let p2 = run_part2_d4_q8(true);
        assert_eq!(p2.q8_closure_pairs, 64);
        assert!(p2.q8_max_closure_err < 1e-14);
        assert!(p2.q8_max_unitarity_err < 1e-14);
        assert!(p2.q8_max_det_err < 1e-14);
        assert!((p2.q8_xz_comm_frob - 2.0 * 2.0_f64.sqrt()).abs() < 1e-12);
        assert!(p2.micro_q8_comm_err < 1e-12);
        assert!(p2.micro_bare_comm_err > 0.5);
        assert!(p2.dim_tree_singlet_nf4 > 100);
        assert!(p2.singlet_inv_err < 1e-12);
        assert!(p2.singlet_unitarity_err < 1e-12);
        assert!(p2.m_2meson_q8 < 6.0);
        assert!(p2.m_glueball_q8 > p2.m_2meson_q8 + 2.0);
        assert!(p2.q8_glueball_max_p_2meson > 0.03);
        assert!(p2.q8_glueball_pure_control_p_2meson < 1e-13);
        assert!(p2.q8_scatter_max_p_scatter > 0.1);
        assert!(p2.q8_scatter_max_s_ent > 0.05);
        assert!(p2.q8_scatter_free_control_s_ent < 1e-13);
    }
}
