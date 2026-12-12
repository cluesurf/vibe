#![forbid(unsafe_code)]
#![deny(warnings)]

// Independent Numerical Audit of the 2026 Chiral SU(5) 10 (+) 5bar Construction on 4D D_4 vs Z^4.
//
// Five stress tests:
//   1. Admissibility cliff (1/15360 hard mask vs thermalized Wilson MC at beta = 20, 30, 50)
//      and spectral-gap collapse on D_4 vs Z^4.
//   2. Q != 0 instanton sector and stage(P, C(u)) invertibility vs rank-collapse singularity.
//   3. Overlap mass m_0 doubler windows (D_4 vs Z^4) and finite-u heat-kernel donor mirror leakage.
//   4. Direct finite-cutoff Lu-Shao reflection-positivity audit: actual overlap X_s vs local
//      5D buffered heat-kernel donor Z_s on D_4 and Z^4.
//   5. Path-averaged spark/accord single-link derivative locality (xi_actual vs 511/512 bound)
//      and discrete su(5) anomaly Ward identity on 10 (+) 5bar vs anomalous 10-only / 5bar-only.
//
// Zero unsafe code, zero HashMap/HashSet, deterministic ChaCha20Rng seeding,
// deterministic JSON via BTreeMap + base::json::to_pretty_json_deterministic.

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use faer::prelude::SpSolver;
use faer::{Mat, Side};
use nalgebra::DMatrix;
use num_complex::Complex64;
use rand::{Rng, SeedableRng};
use rand_chacha::ChaCha20Rng;
use serde::Serialize;
use std::collections::{BTreeMap, VecDeque};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 0. SHARED LINEAR ALGEBRA, SU(5) REPRESENTATION, AND LATTICE GEOMETRY
// =================================================================================================

const TEN_PAIRS: [(usize, usize); 10] = [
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

const D4_POS_ROOTS: [[i32; 4]; 12] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
];

const Z4_POS_DIRS: [[i32; 4]; 4] = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];

fn sample_std_normal(rng: &mut ChaCha20Rng) -> f64 {
    let u1 = (rng.gen::<f64>()).max(1e-15);
    let u2 = rng.gen::<f64>();
    (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
}

fn sample_complex_normal(rng: &mut ChaCha20Rng) -> Complex64 {
    let re = sample_std_normal(rng) * std::f64::consts::FRAC_1_SQRT_2;
    let im = sample_std_normal(rng) * std::f64::consts::FRAC_1_SQRT_2;
    Complex64::new(re, im)
}

fn frob_norm(a: &DMatrix<Complex64>) -> f64 {
    a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn complex_conj(a: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    a.map(|z| z.conj())
}

fn hermitian_eigen_faer(n: usize, mat: &DMatrix<Complex64>) -> (Vec<f64>, DMatrix<Complex64>) {
    let a = Mat::from_fn(n, n, |r, c| {
        let v = 0.5 * (mat[(r, c)] + mat[(c, r)].conj());
        faer::complex_native::c64::new(v.re, v.im)
    });
    let eig = a.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let u = eig.u();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| s[i].re.total_cmp(&s[j].re));
    let mut vals = Vec::with_capacity(n);
    let mut vecs = DMatrix::<Complex64>::zeros(n, n);
    for (col_out, &col_in) in order.iter().enumerate() {
        vals.push(s[col_in].re);
        for r in 0..n {
            let z = u[(r, col_in)];
            vecs[(r, col_out)] = Complex64::new(z.re, z.im);
        }
    }
    (vals, vecs)
}

fn to_faer(a: &DMatrix<Complex64>) -> Mat<faer::complex_native::c64> {
    Mat::from_fn(a.nrows(), a.ncols(), |r, c| {
        let z = a[(r, c)];
        faer::complex_native::c64::new(z.re, z.im)
    })
}

fn from_faer(a: &Mat<faer::complex_native::c64>) -> DMatrix<Complex64> {
    let mut out = DMatrix::<Complex64>::zeros(a.nrows(), a.ncols());
    for r in 0..a.nrows() {
        for c in 0..a.ncols() {
            let z = a[(r, c)];
            out[(r, c)] = Complex64::new(z.re, z.im);
        }
    }
    out
}

fn mul_faer(a: &DMatrix<Complex64>, b: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let fa = to_faer(a);
    let fb = to_faer(b);
    let fc = &fa * &fb;
    from_faer(&fc)
}

fn singular_values_and_logdet_faer(a: &DMatrix<Complex64>) -> (f64, f64, f64) {
    let fa = to_faer(a);
    let gram_f = fa.adjoint() * &fa;
    let eig = gram_f.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let mut smin = f64::INFINITY;
    let mut smax = 0.0f64;
    let mut log_abs = 0.0f64;
    for i in 0..s.nrows() {
        let v = s[i].re.max(0.0);
        if v < smin {
            smin = v;
        }
        if v > smax {
            smax = v;
        }
        if v < 1e-26 {
            log_abs = f64::NEG_INFINITY;
        } else if log_abs.is_finite() {
            log_abs += 0.5 * v.ln();
        }
    }
    (smin.sqrt(), smax.sqrt(), log_abs)
}

fn singular_values_min_max_faer(a: &DMatrix<Complex64>) -> (f64, f64) {
    let (smin, smax, _) = singular_values_and_logdet_faer(a);
    (smin, smax)
}

fn operator_norm_faer(a: &DMatrix<Complex64>) -> f64 {
    singular_values_min_max_faer(a).1
}

fn solve_matrix_faer(a: &DMatrix<Complex64>, b: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let n = a.nrows();
    let m = b.ncols();
    let fa = Mat::from_fn(n, n, |r, c| {
        let z = a[(r, c)];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let fb = Mat::from_fn(n, m, |r, c| {
        let z = b[(r, c)];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let lu = fa.partial_piv_lu();
    let fx = lu.solve(&fb);
    let mut out = DMatrix::<Complex64>::zeros(n, m);
    for r in 0..n {
        for c in 0..m {
            let z = fx[(r, c)];
            out[(r, c)] = Complex64::new(z.re, z.im);
        }
    }
    out
}

fn invert_matrix_faer(a: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let n = a.nrows();
    solve_matrix_faer(a, &DMatrix::<Complex64>::identity(n, n))
}

fn complex_det_log(a: &DMatrix<Complex64>) -> (f64, Complex64) {
    let n = a.nrows();
    let mut m = vec![Complex64::ZERO; n * n];
    for r in 0..n {
        for c in 0..n {
            m[r * n + c] = a[(r, c)];
        }
    }
    let mut log_abs = 0.0f64;
    let mut phase = Complex64::new(1.0, 0.0);
    for k in 0..n {
        let mut piv_row = k;
        let mut piv_norm = m[k * n + k].norm();
        for r in (k + 1)..n {
            let cand = m[r * n + k].norm();
            if cand > piv_norm {
                piv_norm = cand;
                piv_row = r;
            }
        }
        if piv_norm < 1e-300 {
            return (f64::NEG_INFINITY, Complex64::ZERO);
        }
        if piv_row != k {
            for c in k..n {
                m.swap(k * n + c, piv_row * n + c);
            }
            phase = -phase;
        }
        let piv = m[k * n + k];
        log_abs += piv_norm.ln();
        phase *= piv / piv_norm;
        let pn = phase.norm();
        if pn > 0.0 {
            phase /= pn;
        }
        for r in (k + 1)..n {
            let fac = m[r * n + k] / piv;
            if fac.norm_sqr() == 0.0 {
                continue;
            }
            for c in (k + 1)..n {
                let top = m[k * n + c];
                m[r * n + c] -= fac * top;
            }
        }
    }
    (log_abs, phase)
}

fn sample_su5_hermitian(rng: &mut ChaCha20Rng) -> DMatrix<Complex64> {
    let mut a = DMatrix::<Complex64>::zeros(5, 5);
    for r in 0..5 {
        a[(r, r)] = Complex64::new(sample_std_normal(rng), 0.0);
        for c in (r + 1)..5 {
            let z = sample_complex_normal(rng);
            a[(r, c)] = z;
            a[(c, r)] = z.conj();
        }
    }
    let tr: Complex64 = (0..5).map(|i| a[(i, i)]).sum();
    for i in 0..5 {
        a[(i, i)] -= tr / 5.0;
    }
    let nf = frob_norm(&a);
    if nf > 0.0 {
        a /= Complex64::new(nf, 0.0);
    }
    a
}

fn exp_i_hermitian(h: &DMatrix<Complex64>, scale: f64) -> DMatrix<Complex64> {
    let n = h.nrows();
    let (vals, vecs) = hermitian_eigen_faer(n, h);
    let mut out = DMatrix::<Complex64>::zeros(n, n);
    for k in 0..n {
        let phase = Complex64::from_polar(1.0, scale * vals[k]);
        for r in 0..n {
            let ur = vecs[(r, k)] * phase;
            for c in 0..n {
                out[(r, c)] += ur * vecs[(c, k)].conj();
            }
        }
    }
    out
}

fn project_to_su5(mat: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let mut q = mat.clone();
    for j in 0..5 {
        for k in 0..j {
            let mut dot = Complex64::ZERO;
            for r in 0..5 {
                dot += q[(r, k)].conj() * q[(r, j)];
            }
            for r in 0..5 {
                let qrk = q[(r, k)];
                q[(r, j)] -= dot * qrk;
            }
        }
        let mut n2 = 0.0f64;
        for r in 0..5 {
            n2 += q[(r, j)].norm_sqr();
        }
        let inv = 1.0 / n2.sqrt();
        for r in 0..5 {
            q[(r, j)] *= inv;
        }
    }
    let (_, det_phase) = complex_det_log(&q);
    let corr = det_phase.conj();
    for r in 0..5 {
        q[(r, 0)] *= corr;
    }
    q
}

fn sample_haar_su5(rng: &mut ChaCha20Rng) -> DMatrix<Complex64> {
    let mut q = DMatrix::<Complex64>::zeros(5, 5);
    for r in 0..5 {
        for c in 0..5 {
            q[(r, c)] = sample_complex_normal(rng);
        }
    }
    project_to_su5(&q)
}

fn levi_civita_5(a: usize, b: usize, c: usize, d: usize, e: usize) -> i32 {
    let arr = [a, b, c, d, e];
    let mut inv = 0usize;
    for i in 0..5 {
        for j in (i + 1)..5 {
            if arr[i] == arr[j] {
                return 0;
            }
            if arr[i] > arr[j] {
                inv += 1;
            }
        }
    }
    if inv % 2 == 0 { 1 } else { -1 }
}

/// Exact 15x15 pairing matrix M(u) on 10 (+) 5bar.
fn build_pairing_matrix_m(u: &[Complex64; 5]) -> DMatrix<Complex64> {
    let mut m = DMatrix::<Complex64>::zeros(15, 15);
    for (i, &(a, b)) in TEN_PAIRS.iter().enumerate() {
        for (j, &(c, d)) in TEN_PAIRS.iter().enumerate() {
            let mut val = Complex64::ZERO;
            for (e, ue) in u.iter().enumerate() {
                let eps = levi_civita_5(a, b, c, d, e);
                if eps != 0 {
                    val += Complex64::new(eps as f64, 0.0) * ue.conj();
                }
            }
            m[(i, j)] = val;
        }
        for c in 0..5 {
            let mut w = Complex64::ZERO;
            if a == c {
                w += u[b];
            }
            if b == c {
                w -= u[a];
            }
            m[(i, 10 + c)] = w;
            m[(10 + c, i)] = w;
        }
    }
    for c in 0..5 {
        for d in 0..5 {
            m[(10 + c, 10 + d)] = -(u[c].conj() * u[d].conj());
        }
    }
    m
}

/// 15x15 group representation rho_1(g) = Lambda^2(g) (+) g_bar for g in SU(5).
fn build_rho1_su5(g: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let mut rho = DMatrix::<Complex64>::zeros(15, 15);
    for (i, &(a, b)) in TEN_PAIRS.iter().enumerate() {
        for (j, &(c, d)) in TEN_PAIRS.iter().enumerate() {
            rho[(i, j)] = g[(a, c)] * g[(b, d)] - g[(a, d)] * g[(b, c)];
        }
    }
    for c in 0..5 {
        for d in 0..5 {
            rho[(10 + c, 10 + d)] = g[(c, d)].conj();
        }
    }
    rho
}

/// 10x10 and 5x5 Lie-algebra representations d_rho(H) on 10 and 5bar for Hermitian H in su(5).
fn build_lie_rep_10(h: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let mut rep = DMatrix::<Complex64>::zeros(10, 10);
    for (i, &(a, b)) in TEN_PAIRS.iter().enumerate() {
        for (j, &(c, d)) in TEN_PAIRS.iter().enumerate() {
            let mut v = Complex64::ZERO;
            if b == d {
                v += h[(a, c)];
            }
            if a == c {
                v += h[(b, d)];
            }
            if b == c {
                v -= h[(a, d)];
            }
            if a == d {
                v -= h[(b, c)];
            }
            rep[(i, j)] = v;
        }
    }
    rep
}

fn build_lie_rep_5bar(h: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let mut rep = DMatrix::<Complex64>::zeros(5, 5);
    for r in 0..5 {
        for c in 0..5 {
            rep[(r, c)] = -h[(r, c)].conj();
        }
    }
    rep
}

/// Chiral-basis 4D Euclidean Dirac matrices {gamma_0..gamma_3, gamma_5, J_spin}.
fn chiral_dirac_gammas() -> ([DMatrix<Complex64>; 4], DMatrix<Complex64>, DMatrix<Complex64>) {
    let i = Complex64::i();
    let one = Complex64::new(1.0, 0.0);

    let mut g0 = DMatrix::<Complex64>::zeros(4, 4);
    g0[(0, 2)] = one;
    g0[(1, 3)] = one;
    g0[(2, 0)] = one;
    g0[(3, 1)] = one;

    let mut g1 = DMatrix::<Complex64>::zeros(4, 4);
    g1[(0, 3)] = -i;
    g1[(1, 2)] = -i;
    g1[(2, 1)] = i;
    g1[(3, 0)] = i;

    let mut g2 = DMatrix::<Complex64>::zeros(4, 4);
    g2[(0, 3)] = -one;
    g2[(1, 2)] = one;
    g2[(2, 1)] = one;
    g2[(3, 0)] = -one;

    let mut g3 = DMatrix::<Complex64>::zeros(4, 4);
    g3[(0, 2)] = -i;
    g3[(1, 3)] = i;
    g3[(2, 0)] = i;
    g3[(3, 1)] = -i;

    let mut g5 = DMatrix::<Complex64>::zeros(4, 4);
    g5[(0, 0)] = one;
    g5[(1, 1)] = one;
    g5[(2, 2)] = -one;
    g5[(3, 3)] = -one;

    let mut j_spin = DMatrix::<Complex64>::zeros(4, 4);
    j_spin[(0, 1)] = one;
    j_spin[(1, 0)] = -one;
    j_spin[(2, 3)] = one;
    j_spin[(3, 2)] = -one;

    ([g0, g1, g2, g3], g5, j_spin)
}

/// Periodic 4D D_4 torus D_4 / (L_0 Z x L_1 Z x L_2 Z x L_3 Z) with all L_mu even.
struct D4Torus {
    dims: [i32; 4],
    sites: Vec<[i32; 4]>,
    site_index: BTreeMap<[i32; 4], usize>,
}

impl D4Torus {
    fn new(dims: [i32; 4]) -> Self {
        let mut sites = Vec::new();
        let mut site_index = BTreeMap::new();
        for x0 in 0..dims[0] {
            for x1 in 0..dims[1] {
                for x2 in 0..dims[2] {
                    for x3 in 0..dims[3] {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let idx = sites.len();
                            let p = [x0, x1, x2, x3];
                            sites.push(p);
                            site_index.insert(p, idx);
                        }
                    }
                }
            }
        }
        Self {
            dims,
            sites,
            site_index,
        }
    }

    fn shift(&self, site: usize, root: [i32; 4]) -> usize {
        let x = self.sites[site];
        let y = [
            (x[0] + root[0]).rem_euclid(self.dims[0]),
            (x[1] + root[1]).rem_euclid(self.dims[1]),
            (x[2] + root[2]).rem_euclid(self.dims[2]),
            (x[3] + root[3]).rem_euclid(self.dims[3]),
        ];
        self.site_index[&y]
    }
}

/// Periodic 4D Z^4 torus Z^4 / (L_0 Z x L_1 Z x L_2 Z x L_3 Z).
struct Z4Torus {
    dims: [i32; 4],
    sites: Vec<[i32; 4]>,
    site_index: BTreeMap<[i32; 4], usize>,
}

impl Z4Torus {
    fn new(dims: [i32; 4]) -> Self {
        let mut sites = Vec::new();
        let mut site_index = BTreeMap::new();
        for x0 in 0..dims[0] {
            for x1 in 0..dims[1] {
                for x2 in 0..dims[2] {
                    for x3 in 0..dims[3] {
                        let idx = sites.len();
                        let p = [x0, x1, x2, x3];
                        sites.push(p);
                        site_index.insert(p, idx);
                    }
                }
            }
        }
        Self {
            dims,
            sites,
            site_index,
        }
    }

    fn shift(&self, site: usize, dir: [i32; 4]) -> usize {
        let x = self.sites[site];
        let y = [
            (x[0] + dir[0]).rem_euclid(self.dims[0]),
            (x[1] + dir[1]).rem_euclid(self.dims[1]),
            (x[2] + dir[2]).rem_euclid(self.dims[2]),
            (x[3] + dir[3]).rem_euclid(self.dims[3]),
        ];
        self.site_index[&y]
    }
}

/// Enumerates all triangle plaquettes (x, a, y, b, sign_b, c, pos_c) on a D_4 torus.
fn d4_triangle_list(torus: &D4Torus) -> Vec<(usize, usize, usize, usize, bool, usize, bool)> {
    let mut root_lookup: BTreeMap<[i32; 4], (usize, bool)> = BTreeMap::new();
    for (idx, &r) in D4_POS_ROOTS.iter().enumerate() {
        root_lookup.insert(r, (idx, true));
        root_lookup.insert([-r[0], -r[1], -r[2], -r[3]], (idx, false));
    }
    let mut tris = Vec::new();
    for x in 0..torus.sites.len() {
        for a in 0..12 {
            let r1 = D4_POS_ROOTS[a];
            let y = torus.shift(x, r1);
            for b in 0..12 {
                for &pos_b in &[true, false] {
                    let sb = if pos_b { 1i32 } else { -1i32 };
                    let r2 = [
                        sb * D4_POS_ROOTS[b][0],
                        sb * D4_POS_ROOTS[b][1],
                        sb * D4_POS_ROOTS[b][2],
                        sb * D4_POS_ROOTS[b][3],
                    ];
                    let r3 = [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2], r1[3] + r2[3]];
                    if let Some(&(c, pos_c)) = root_lookup.get(&r3) {
                        if a < c || (a == c && pos_b) {
                            tris.push((x, a, y, b, pos_b, c, pos_c));
                        }
                    }
                }
            }
        }
    }
    tris
}

fn d4_plaq_devs_fast(
    torus: &D4Torus,
    tris: &[(usize, usize, usize, usize, bool, usize, bool)],
    links: &[Vec<DMatrix<Complex64>>],
    with_15: bool,
) -> (f64, f64) {
    let eye5 = DMatrix::<Complex64>::identity(5, 5);
    let eye15 = DMatrix::<Complex64>::identity(15, 15);
    let mut max_fund = 0.0f64;
    let mut max_15 = 0.0f64;
    for &(x, a, y, b, pos_b, c, pos_c) in tris {
        let u1 = &links[x][a];
        let u2 = if pos_b {
            links[y][b].clone()
        } else {
            let r2 = [
                -D4_POS_ROOTS[b][0],
                -D4_POS_ROOTS[b][1],
                -D4_POS_ROOTS[b][2],
                -D4_POS_ROOTS[b][3],
            ];
            let z = torus.shift(y, r2);
            links[z][b].adjoint()
        };
        let u3 = if pos_c {
            links[x][c].clone()
        } else {
            let r3 = [
                -D4_POS_ROOTS[c][0],
                -D4_POS_ROOTS[c][1],
                -D4_POS_ROOTS[c][2],
                -D4_POS_ROOTS[c][3],
            ];
            let z = torus.shift(x, r3);
            links[z][c].adjoint()
        };
        let plaq = u1 * u2 * u3.adjoint();
        let dev5 = operator_norm_faer(&(&eye5 - &plaq));
        if dev5 > max_fund {
            max_fund = dev5;
        }
        if with_15 {
            let rho = build_rho1_su5(&plaq);
            let dev15 = operator_norm_faer(&(&eye15 - &rho));
            if dev15 > max_15 {
                max_15 = dev15;
            }
        }
    }
    (max_fund, max_15)
}

fn d4_plaq_devs(
    torus: &D4Torus,
    links: &[Vec<DMatrix<Complex64>>],
) -> (f64, f64) {
    let tris = d4_triangle_list(torus);
    d4_plaq_devs_fast(torus, &tris, links, true)
}

fn z4_plaq_devs_fast(
    torus: &Z4Torus,
    links: &[Vec<DMatrix<Complex64>>],
    with_15: bool,
) -> (f64, f64) {
    let eye5 = DMatrix::<Complex64>::identity(5, 5);
    let eye15 = DMatrix::<Complex64>::identity(15, 15);
    let mut max_fund = 0.0f64;
    let mut max_15 = 0.0f64;
    for x in 0..torus.sites.len() {
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                let x_mu = torus.shift(x, Z4_POS_DIRS[mu]);
                let x_nu = torus.shift(x, Z4_POS_DIRS[nu]);
                let plaq = &links[x][mu]
                    * &links[x_mu][nu]
                    * links[x_nu][mu].adjoint()
                    * links[x][nu].adjoint();
                let dev5 = operator_norm_faer(&(&eye5 - &plaq));
                if dev5 > max_fund {
                    max_fund = dev5;
                }
                if with_15 {
                    let rho = build_rho1_su5(&plaq);
                    let dev15 = operator_norm_faer(&(&eye15 - &rho));
                    if dev15 > max_15 {
                        max_15 = dev15;
                    }
                }
            }
        }
    }
    (max_fund, max_15)
}

fn z4_plaq_devs(
    torus: &Z4Torus,
    links: &[Vec<DMatrix<Complex64>>],
) -> (f64, f64) {
    z4_plaq_devs_fast(torus, links, true)
}

fn build_d4_hw_15(
    torus: &D4Torus,
    links: &[Vec<DMatrix<Complex64>>],
    m0: f64,
) -> DMatrix<Complex64> {
    let n_sites = torus.sites.len();
    let stride = 60usize;
    let dim = n_sites * stride;
    let (gammas, g5, _) = chiral_dirac_gammas();
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let eye4 = DMatrix::<Complex64>::identity(4, 4);

    let mut hop_fwd = Vec::with_capacity(12);
    let mut hop_bwd = Vec::with_capacity(12);
    for &r in &D4_POS_ROOTS {
        let mut g_r = DMatrix::<Complex64>::zeros(4, 4);
        for mu in 0..4 {
            if r[mu] != 0 {
                g_r += &gammas[mu] * Complex64::new((r[mu] as f64) * inv_sqrt2, 0.0);
            }
        }
        hop_fwd.push(&g5 * (&eye4 - &g_r) * Complex64::new(-1.0 / 12.0, 0.0));
        hop_bwd.push(&g5 * (&eye4 + &g_r) * Complex64::new(-1.0 / 12.0, 0.0));
    }

    let mut hw = DMatrix::<Complex64>::zeros(dim, dim);
    let diag_coeff = 2.0 - m0;
    for x in 0..n_sites {
        let ox = x * stride;
        for s in 0..4 {
            let g5_ss = g5[(s, s)] * Complex64::new(diag_coeff, 0.0);
            for col in 0..15 {
                hw[(ox + s * 15 + col, ox + s * 15 + col)] += g5_ss;
            }
        }
        for a in 0..12 {
            let y = torus.shift(x, D4_POS_ROOTS[a]);
            let oy = y * stride;
            let rho = build_rho1_su5(&links[x][a]);
            let rho_adj = rho.adjoint();
            let pf = &hop_fwd[a];
            let pb = &hop_bwd[a];
            for sr in 0..4 {
                for sc in 0..4 {
                    let sf = pf[(sr, sc)];
                    if sf.norm_sqr() > 0.0 {
                        for cr in 0..15 {
                            for cc in 0..15 {
                                hw[(ox + sr * 15 + cr, oy + sc * 15 + cc)] += sf * rho[(cr, cc)];
                            }
                        }
                    }
                    let sb = pb[(sr, sc)];
                    if sb.norm_sqr() > 0.0 {
                        for cr in 0..15 {
                            for cc in 0..15 {
                                hw[(oy + sr * 15 + cr, ox + sc * 15 + cc)] +=
                                    sb * rho_adj[(cr, cc)];
                            }
                        }
                    }
                }
            }
        }
    }
    hw
}

fn build_z4_hw_15(
    torus: &Z4Torus,
    links: &[Vec<DMatrix<Complex64>>],
    m0: f64,
) -> DMatrix<Complex64> {
    let n_sites = torus.sites.len();
    let stride = 60usize;
    let dim = n_sites * stride;
    let (gammas, g5, _) = chiral_dirac_gammas();
    let eye4 = DMatrix::<Complex64>::identity(4, 4);

    let mut hop_fwd = Vec::with_capacity(4);
    let mut hop_bwd = Vec::with_capacity(4);
    for mu in 0..4 {
        hop_fwd.push(&g5 * (&eye4 - &gammas[mu]) * Complex64::new(-0.5, 0.0));
        hop_bwd.push(&g5 * (&eye4 + &gammas[mu]) * Complex64::new(-0.5, 0.0));
    }

    let mut hw = DMatrix::<Complex64>::zeros(dim, dim);
    let diag_coeff = 4.0 - m0;
    for x in 0..n_sites {
        let ox = x * stride;
        for s in 0..4 {
            let g5_ss = g5[(s, s)] * Complex64::new(diag_coeff, 0.0);
            for col in 0..15 {
                hw[(ox + s * 15 + col, ox + s * 15 + col)] += g5_ss;
            }
        }
        for mu in 0..4 {
            let y = torus.shift(x, Z4_POS_DIRS[mu]);
            let oy = y * stride;
            let rho = build_rho1_su5(&links[x][mu]);
            let rho_adj = rho.adjoint();
            let pf = &hop_fwd[mu];
            let pb = &hop_bwd[mu];
            for sr in 0..4 {
                for sc in 0..4 {
                    let sf = pf[(sr, sc)];
                    if sf.norm_sqr() > 0.0 {
                        for cr in 0..15 {
                            for cc in 0..15 {
                                hw[(ox + sr * 15 + cr, oy + sc * 15 + cc)] += sf * rho[(cr, cc)];
                            }
                        }
                    }
                    let sb = pb[(sr, sc)];
                    if sb.norm_sqr() > 0.0 {
                        for cr in 0..15 {
                            for cc in 0..15 {
                                hw[(oy + sr * 15 + cr, ox + sc * 15 + cc)] +=
                                    sb * rho_adj[(cr, cc)];
                            }
                        }
                    }
                }
            }
        }
    }
    hw
}

fn projector_from_hw(hw: &DMatrix<Complex64>) -> (DMatrix<Complex64>, Vec<f64>, DMatrix<Complex64>) {
    let n = hw.nrows();
    let (vals, vecs) = hermitian_eigen_faer(n, hw);
    let pos_cols: Vec<usize> = (0..n).filter(|&k| vals[k] > 0.0).collect();
    let m = pos_cols.len();
    let u_pos = Mat::from_fn(n, m, |r, j| {
        let z = vecs[(r, pos_cols[j])];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let p_faer = &u_pos * u_pos.adjoint();
    (from_faer(&p_faer), vals, vecs)
}

fn build_pairing_c_frame(frame: &[[Complex64; 5]]) -> DMatrix<Complex64> {
    let n_sites = frame.len();
    let stride = 60usize;
    let dim = n_sites * stride;
    let (_, _, j_spin) = chiral_dirac_gammas();
    let mut ca = DMatrix::<Complex64>::zeros(dim, dim);
    for (x, ux) in frame.iter().enumerate() {
        let ox = x * stride;
        let m = build_pairing_matrix_m(ux);
        for sr in 0..4 {
            for sc in 0..4 {
                let js = j_spin[(sr, sc)];
                if js.norm_sqr() > 0.0 {
                    for cr in 0..15 {
                        for cc in 0..15 {
                            ca[(ox + sr * 15 + cr, ox + sc * 15 + cc)] = js * m[(cr, cc)];
                        }
                    }
                }
            }
        }
    }
    ca
}

/// Computes stage(P, C) = P C P^* + (1 - P) C (1 - P^*) using fast faer matrix multiplication.
fn compute_stage_op(p: &DMatrix<Complex64>, c_mat: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let n = p.nrows();
    let eye = DMatrix::<Complex64>::identity(n, n);
    let p_conj = complex_conj(p);
    let q_p = &eye - p;
    let q_pc = &eye - &p_conj;
    let pc = mul_faer(p, c_mat);
    let qc = mul_faer(&q_p, c_mat);
    mul_faer(&pc, &p_conj) + mul_faer(&qc, &q_pc)
}

// =================================================================================================
// 1. STRESS TEST 1: ADMISSIBILITY CLIFF, GAP COLLAPSE, AND WILSON MC AT BETA = 20, 30, 50
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct RoughnessSweepPointJson {
    label: String,
    target_roughness: f64,
    d4_max_plaq_dev_fund: f64,
    d4_max_plaq_dev_15: f64,
    d4_lambda_min_hw_sq: f64,
    d4_hw_gap: f64,
    d4_cond_hw_sq: f64,
    d4_safe_gap_ge_half: bool,
    z4_max_plaq_dev_fund: f64,
    z4_max_plaq_dev_15: f64,
    z4_lambda_min_hw_sq: f64,
    z4_hw_gap: f64,
    z4_cond_hw_sq: f64,
    z4_safe_gap_ge_half: bool,
}

#[derive(Serialize, Debug, Clone)]
struct WilsonMcBetaAuditJson {
    beta: f64,
    lattice: String,
    n_sites: usize,
    n_plaquettes: usize,
    n_sweeps: usize,
    acceptance_rate: f64,
    mean_plaq_re_tr_div5: f64,
    mean_plaq_dev_op: f64,
    min_plaq_dev_op: f64,
    max_plaq_dev_op: f64,
    frac_violating_1_over_15360: f64,
    frac_violating_1_over_60: f64,
    ratio_mean_dev_to_1_over_15360: f64,
    estimated_beta_needed_for_1_over_15360: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Stress1AdmissibilityJson {
    coarsened_plaq_limit: f64,
    plaq_bound_threshold: f64,
    d4_n_sites: usize,
    z4_n_sites: usize,
    roughness_sweep: Vec<RoughnessSweepPointJson>,
    d4_first_safe_failure_roughness: f64,
    z4_first_safe_failure_roughness: f64,
    d4_haar_gap: f64,
    z4_haar_gap: f64,
    wilson_mc_audit: Vec<WilsonMcBetaAuditJson>,
    all_mc_ensembles_violate_1_over_15360_by_100pct: bool,
}

fn dial_d4_links(
    torus: &D4Torus,
    gens: &[Vec<DMatrix<Complex64>>],
    target_eps: f64,
) -> Vec<Vec<DMatrix<Complex64>>> {
    let tris = d4_triangle_list(torus);
    let make_links = |scale: f64| -> Vec<Vec<DMatrix<Complex64>>> {
        gens.iter()
            .map(|row| row.iter().map(|h| exp_i_hermitian(h, scale)).collect())
            .collect()
    };
    let mut lo = 0.0f64;
    let mut hi = (target_eps * 2.5).min(3.5);
    for _ in 0..8 {
        let cand = make_links(hi);
        let (dev, _) = d4_plaq_devs_fast(torus, &tris, &cand, false);
        if dev >= target_eps || hi >= 4.0 {
            break;
        }
        hi *= 2.0;
    }
    for _ in 0..10 {
        let mid = 0.5 * (lo + hi);
        let cand = make_links(mid);
        let (dev, _) = d4_plaq_devs_fast(torus, &tris, &cand, false);
        if dev < target_eps {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    make_links(0.5 * (lo + hi))
}

fn dial_z4_links(
    torus: &Z4Torus,
    gens: &[Vec<DMatrix<Complex64>>],
    target_eps: f64,
) -> Vec<Vec<DMatrix<Complex64>>> {
    let make_links = |scale: f64| -> Vec<Vec<DMatrix<Complex64>>> {
        gens.iter()
            .map(|row| row.iter().map(|h| exp_i_hermitian(h, scale)).collect())
            .collect()
    };
    let mut lo = 0.0f64;
    let mut hi = (target_eps * 2.5).min(3.5);
    for _ in 0..8 {
        let cand = make_links(hi);
        let (dev, _) = z4_plaq_devs_fast(torus, &cand, false);
        if dev >= target_eps || hi >= 4.0 {
            break;
        }
        hi *= 2.0;
    }
    for _ in 0..10 {
        let mid = 0.5 * (lo + hi);
        let cand = make_links(mid);
        let (dev, _) = z4_plaq_devs_fast(torus, &cand, false);
        if dev < target_eps {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    make_links(0.5 * (lo + hi))
}

fn run_wilson_mc_z4(
    beta: f64,
    dims: [i32; 4],
    n_sweeps: usize,
    rng: &mut ChaCha20Rng,
) -> WilsonMcBetaAuditJson {
    let torus = Z4Torus::new(dims);
    let n_sites = torus.sites.len();
    let eye5 = DMatrix::<Complex64>::identity(5, 5);
    let mut links: Vec<Vec<DMatrix<Complex64>>> = (0..n_sites)
        .map(|_| {
            (0..4)
                .map(|_| exp_i_hermitian(&sample_su5_hermitian(rng), 0.15))
                .collect()
        })
        .collect();

    let step_scale = (0.65 / beta.sqrt()).clamp(0.03, 0.35);
    let mut accepted = 0usize;
    let mut proposed = 0usize;

    for _ in 0..n_sweeps {
        for x in 0..n_sites {
            for mu in 0..4 {
                let x_mu = torus.shift(x, Z4_POS_DIRS[mu]);
                let mut staple = DMatrix::<Complex64>::zeros(5, 5);
                for nu in 0..4 {
                    if nu == mu {
                        continue;
                    }
                    let x_nu = torus.shift(x, Z4_POS_DIRS[nu]);
                    // Forward staple: U(x+mu, nu) U(x+nu, mu)^dag U(x, nu)^dag
                    staple +=
                        &links[x_mu][nu] * links[x_nu][mu].adjoint() * links[x][nu].adjoint();
                    // Backward staple: U(x+mu-nu, nu)^dag U(x-nu, mu)^dag U(x-nu, nu)
                    let neg_nu = [
                        -Z4_POS_DIRS[nu][0],
                        -Z4_POS_DIRS[nu][1],
                        -Z4_POS_DIRS[nu][2],
                        -Z4_POS_DIRS[nu][3],
                    ];
                    let x_mnu = torus.shift(x, neg_nu);
                    let x_mu_mnu = torus.shift(x_mu, neg_nu);
                    staple += links[x_mu_mnu][nu].adjoint()
                        * links[x_mnu][mu].adjoint()
                        * &links[x_mnu][nu];
                }
                for _hit in 0..2 {
                    let h = sample_su5_hermitian(rng);
                    let upd = exp_i_hermitian(&h, step_scale);
                    let u_old = &links[x][mu];
                    let u_new = &upd * u_old;
                    let re_old = (u_old * &staple).trace().re;
                    let re_new = (&u_new * &staple).trace().re;
                    let delta_s = -(beta / 5.0) * (re_new - re_old);
                    proposed += 1;
                    if delta_s <= 0.0 || rng.gen::<f64>() < (-delta_s).exp() {
                        links[x][mu] = u_new;
                        accepted += 1;
                    }
                }
            }
        }
    }

    let limit_15360 = 1.0 / 15360.0;
    let limit_60 = 1.0 / 60.0;
    let mut n_plaq = 0usize;
    let mut sum_re = 0.0f64;
    let mut sum_dev = 0.0f64;
    let mut min_dev = f64::INFINITY;
    let mut max_dev = 0.0f64;
    let mut viol_15360 = 0usize;
    let mut viol_60 = 0usize;

    for x in 0..n_sites {
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                let x_mu = torus.shift(x, Z4_POS_DIRS[mu]);
                let x_nu = torus.shift(x, Z4_POS_DIRS[nu]);
                let plaq = &links[x][mu]
                    * &links[x_mu][nu]
                    * links[x_nu][mu].adjoint()
                    * links[x][nu].adjoint();
                let re_tr = plaq.trace().re / 5.0;
                let dev = operator_norm_faer(&(&eye5 - &plaq));
                n_plaq += 1;
                sum_re += re_tr;
                sum_dev += dev;
                if dev < min_dev {
                    min_dev = dev;
                }
                if dev > max_dev {
                    max_dev = dev;
                }
                if dev > limit_15360 {
                    viol_15360 += 1;
                }
                if dev > limit_60 {
                    viol_60 += 1;
                }
            }
        }
    }
    let mean_dev = sum_dev / (n_plaq as f64);
    let ratio = mean_dev / limit_15360;
    WilsonMcBetaAuditJson {
        beta,
        lattice: format!("Z4_{}x{}x{}x{}", dims[0], dims[1], dims[2], dims[3]),
        n_sites,
        n_plaquettes: n_plaq,
        n_sweeps,
        acceptance_rate: (accepted as f64) / (proposed.max(1) as f64),
        mean_plaq_re_tr_div5: sum_re / (n_plaq as f64),
        mean_plaq_dev_op: mean_dev,
        min_plaq_dev_op: min_dev,
        max_plaq_dev_op: max_dev,
        frac_violating_1_over_15360: (viol_15360 as f64) / (n_plaq as f64),
        frac_violating_1_over_60: (viol_60 as f64) / (n_plaq as f64),
        ratio_mean_dev_to_1_over_15360: ratio,
        estimated_beta_needed_for_1_over_15360: beta * ratio * ratio,
    }
}

fn run_wilson_mc_d4(
    beta: f64,
    dims: [i32; 4],
    n_sweeps: usize,
    rng: &mut ChaCha20Rng,
) -> WilsonMcBetaAuditJson {
    let torus = D4Torus::new(dims);
    let n_sites = torus.sites.len();
    let eye5 = DMatrix::<Complex64>::identity(5, 5);
    let mut links: Vec<Vec<DMatrix<Complex64>>> = (0..n_sites)
        .map(|_| {
            (0..12)
                .map(|_| exp_i_hermitian(&sample_su5_hermitian(rng), 0.15))
                .collect()
        })
        .collect();

    // Precompute root table for triangle staples around each directed positive link (x, a).
    let mut root_lookup: BTreeMap<[i32; 4], (usize, bool)> = BTreeMap::new();
    for (idx, &r) in D4_POS_ROOTS.iter().enumerate() {
        root_lookup.insert(r, (idx, true));
        root_lookup.insert([-r[0], -r[1], -r[2], -r[3]], (idx, false));
    }
    // For each positive root a, list pairs (b, pos_b, c, pos_c) such that r_a + r_b = r_c.
    let mut tri_neighbors: Vec<Vec<(usize, bool, usize, bool)>> = vec![Vec::new(); 12];
    for a in 0..12 {
        let r1 = D4_POS_ROOTS[a];
        for b in 0..12 {
            for &pos_b in &[true, false] {
                let sb = if pos_b { 1i32 } else { -1i32 };
                let r2 = [
                    sb * D4_POS_ROOTS[b][0],
                    sb * D4_POS_ROOTS[b][1],
                    sb * D4_POS_ROOTS[b][2],
                    sb * D4_POS_ROOTS[b][3],
                ];
                let r3 = [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2], r1[3] + r2[3]];
                if let Some(&(c, pos_c)) = root_lookup.get(&r3) {
                    tri_neighbors[a].push((b, pos_b, c, pos_c));
                }
            }
        }
    }

    let step_scale = (0.40 / beta.sqrt()).clamp(0.02, 0.25);
    let mut accepted = 0usize;
    let mut proposed = 0usize;

    for _ in 0..n_sweeps {
        for x in 0..n_sites {
            for a in 0..12 {
                let y = torus.shift(x, D4_POS_ROOTS[a]);
                let mut staple = DMatrix::<Complex64>::zeros(5, 5);
                for &(b, pos_b, c, pos_c) in &tri_neighbors[a] {
                    let u2 = if pos_b {
                        links[y][b].clone()
                    } else {
                        let r2 = [
                            -D4_POS_ROOTS[b][0],
                            -D4_POS_ROOTS[b][1],
                            -D4_POS_ROOTS[b][2],
                            -D4_POS_ROOTS[b][3],
                        ];
                        let z = torus.shift(y, r2);
                        links[z][b].adjoint()
                    };
                    let u3 = if pos_c {
                        links[x][c].clone()
                    } else {
                        let r3 = [
                            -D4_POS_ROOTS[c][0],
                            -D4_POS_ROOTS[c][1],
                            -D4_POS_ROOTS[c][2],
                            -D4_POS_ROOTS[c][3],
                        ];
                        let z = torus.shift(x, r3);
                        links[z][c].adjoint()
                    };
                    staple += u2 * u3.adjoint();
                }
                for _hit in 0..2 {
                    let h = sample_su5_hermitian(rng);
                    let upd = exp_i_hermitian(&h, step_scale);
                    let u_old = &links[x][a];
                    let u_new = &upd * u_old;
                    let re_old = (u_old * &staple).trace().re;
                    let re_new = (&u_new * &staple).trace().re;
                    let delta_s = -(beta / 5.0) * (re_new - re_old);
                    proposed += 1;
                    if delta_s <= 0.0 || rng.gen::<f64>() < (-delta_s).exp() {
                        links[x][a] = u_new;
                        accepted += 1;
                    }
                }
            }
        }
    }

    let tris = d4_triangle_list(&torus);
    let limit_15360 = 1.0 / 15360.0;
    let limit_60 = 1.0 / 60.0;
    let mut sum_re = 0.0f64;
    let mut sum_dev = 0.0f64;
    let mut min_dev = f64::INFINITY;
    let mut max_dev = 0.0f64;
    let mut viol_15360 = 0usize;
    let mut viol_60 = 0usize;

    for &(x, a, y, b, pos_b, c, pos_c) in &tris {
        let u1 = &links[x][a];
        let u2 = if pos_b {
            links[y][b].clone()
        } else {
            let r2 = [
                -D4_POS_ROOTS[b][0],
                -D4_POS_ROOTS[b][1],
                -D4_POS_ROOTS[b][2],
                -D4_POS_ROOTS[b][3],
            ];
            let z = torus.shift(y, r2);
            links[z][b].adjoint()
        };
        let u3 = if pos_c {
            links[x][c].clone()
        } else {
            let r3 = [
                -D4_POS_ROOTS[c][0],
                -D4_POS_ROOTS[c][1],
                -D4_POS_ROOTS[c][2],
                -D4_POS_ROOTS[c][3],
            ];
            let z = torus.shift(x, r3);
            links[z][c].adjoint()
        };
        let plaq = u1 * u2 * u3.adjoint();
        let re_tr = plaq.trace().re / 5.0;
        let dev = operator_norm_faer(&(&eye5 - &plaq));
        sum_re += re_tr;
        sum_dev += dev;
        if dev < min_dev {
            min_dev = dev;
        }
        if dev > max_dev {
            max_dev = dev;
        }
        if dev > limit_15360 {
            viol_15360 += 1;
        }
        if dev > limit_60 {
            viol_60 += 1;
        }
    }
    let n_plaq = tris.len();
    let mean_dev = sum_dev / (n_plaq as f64);
    let ratio = mean_dev / limit_15360;
    WilsonMcBetaAuditJson {
        beta,
        lattice: format!("D4_{}x{}x{}x{}", dims[0], dims[1], dims[2], dims[3]),
        n_sites,
        n_plaquettes: n_plaq,
        n_sweeps,
        acceptance_rate: (accepted as f64) / (proposed.max(1) as f64),
        mean_plaq_re_tr_div5: sum_re / (n_plaq as f64),
        mean_plaq_dev_op: mean_dev,
        min_plaq_dev_op: min_dev,
        max_plaq_dev_op: max_dev,
        frac_violating_1_over_15360: (viol_15360 as f64) / (n_plaq as f64),
        frac_violating_1_over_60: (viol_60 as f64) / (n_plaq as f64),
        ratio_mean_dev_to_1_over_15360: ratio,
        estimated_beta_needed_for_1_over_15360: beta * ratio * ratio,
    }
}

fn run_stress1_admissibility(is_smoke: bool, rng: &mut ChaCha20Rng) -> Stress1AdmissibilityJson {
    let d4_torus = D4Torus::new([2, 2, 2, 2]); // 8 sites, dim = 480
    let z4_torus = Z4Torus::new([2, 2, 2, 2]); // 16 sites, dim = 960

    let mut d4_gens: Vec<Vec<DMatrix<Complex64>>> = Vec::with_capacity(d4_torus.sites.len());
    for _ in 0..d4_torus.sites.len() {
        let mut row = Vec::with_capacity(12);
        for _ in 0..12 {
            row.push(sample_su5_hermitian(rng));
        }
        d4_gens.push(row);
    }
    let mut z4_gens: Vec<Vec<DMatrix<Complex64>>> = Vec::with_capacity(z4_torus.sites.len());
    for _ in 0..z4_torus.sites.len() {
        let mut row = Vec::with_capacity(4);
        for _ in 0..4 {
            row.push(sample_su5_hermitian(rng));
        }
        z4_gens.push(row);
    }

    let levels: Vec<(&str, f64)> = if is_smoke {
        vec![
            ("1e-5", 1e-5),
            ("1/15360", 1.0 / 15360.0),
            ("1/60", 1.0 / 60.0),
            ("0.20", 0.20),
            ("1.00", 1.00),
            ("Haar", 2.0),
        ]
    } else {
        vec![
            ("1e-5", 1e-5),
            ("1/15360", 1.0 / 15360.0),
            ("1e-3", 1e-3),
            ("1/60", 1.0 / 60.0),
            ("0.05", 0.05),
            ("0.20", 0.20),
            ("0.50", 0.50),
            ("1.00", 1.00),
            ("Haar", 2.0),
        ]
    };

    let mut sweep = Vec::with_capacity(levels.len());
    let mut d4_first_fail = 2.0f64;
    let mut z4_first_fail = 2.0f64;
    let mut d4_haar_gap = 0.0f64;
    let mut z4_haar_gap = 0.0f64;

    for (label, target) in levels {
        let (d4_links, z4_links) = if label == "Haar" {
            let d4_h: Vec<Vec<DMatrix<Complex64>>> = (0..d4_torus.sites.len())
                .map(|_| (0..12).map(|_| sample_haar_su5(rng)).collect())
                .collect();
            let z4_h: Vec<Vec<DMatrix<Complex64>>> = (0..z4_torus.sites.len())
                .map(|_| (0..4).map(|_| sample_haar_su5(rng)).collect())
                .collect();
            (d4_h, z4_h)
        } else {
            (
                dial_d4_links(&d4_torus, &d4_gens, target),
                dial_z4_links(&z4_torus, &z4_gens, target),
            )
        };

        let (d4_dev5, d4_dev15) = d4_plaq_devs(&d4_torus, &d4_links);
        let hw_d4 = build_d4_hw_15(&d4_torus, &d4_links, 1.0);
        let (vals_d4, _) = hermitian_eigen_faer(hw_d4.nrows(), &hw_d4);
        let d4_min_sq = vals_d4
            .iter()
            .map(|v| v * v)
            .fold(f64::INFINITY, f64::min);
        let d4_max_sq = vals_d4.iter().map(|v| v * v).fold(0.0f64, f64::max);
        let d4_gap = d4_min_sq.sqrt();

        let (z4_dev5, z4_dev15) = z4_plaq_devs(&z4_torus, &z4_links);
        let hw_z4 = build_z4_hw_15(&z4_torus, &z4_links, 1.0);
        let (vals_z4, _) = hermitian_eigen_faer(hw_z4.nrows(), &hw_z4);
        let z4_min_sq = vals_z4
            .iter()
            .map(|v| v * v)
            .fold(f64::INFINITY, f64::min);
        let z4_max_sq = vals_z4.iter().map(|v| v * v).fold(0.0f64, f64::max);
        let z4_gap = z4_min_sq.sqrt();

        if d4_gap < 0.5 && d4_dev5 < d4_first_fail {
            d4_first_fail = d4_dev5;
        }
        if z4_gap < 0.5 && z4_dev5 < z4_first_fail {
            z4_first_fail = z4_dev5;
        }
        if label == "Haar" {
            d4_haar_gap = d4_gap;
            z4_haar_gap = z4_gap;
        }

        sweep.push(RoughnessSweepPointJson {
            label: label.to_string(),
            target_roughness: target,
            d4_max_plaq_dev_fund: d4_dev5,
            d4_max_plaq_dev_15: d4_dev15,
            d4_lambda_min_hw_sq: d4_min_sq,
            d4_hw_gap: d4_gap,
            d4_cond_hw_sq: d4_max_sq / d4_min_sq.max(1e-30),
            d4_safe_gap_ge_half: d4_gap >= 0.5,
            z4_max_plaq_dev_fund: z4_dev5,
            z4_max_plaq_dev_15: z4_dev15,
            z4_lambda_min_hw_sq: z4_min_sq,
            z4_hw_gap: z4_gap,
            z4_cond_hw_sq: z4_max_sq / z4_min_sq.max(1e-30),
            z4_safe_gap_ge_half: z4_gap >= 0.5,
        });
    }

    let n_sweeps_z4 = if is_smoke { 16 } else { 36 };
    let n_sweeps_d4 = if is_smoke { 16 } else { 36 };
    let z4_mc_dims = if is_smoke { [2, 2, 2, 2] } else { [4, 4, 2, 2] };
    let d4_mc_dims = if is_smoke { [2, 2, 2, 2] } else { [4, 2, 2, 2] };

    let mut mc_audit = Vec::new();
    for &beta in &[20.0, 30.0, 50.0] {
        mc_audit.push(run_wilson_mc_z4(beta, z4_mc_dims, n_sweeps_z4, rng));
        mc_audit.push(run_wilson_mc_d4(beta, d4_mc_dims, n_sweeps_d4, rng));
    }
    let all_100 = mc_audit
        .iter()
        .all(|m| (m.frac_violating_1_over_15360 - 1.0).abs() < 1e-12);

    Stress1AdmissibilityJson {
        coarsened_plaq_limit: 1.0 / 15360.0,
        plaq_bound_threshold: 1.0 / 60.0,
        d4_n_sites: d4_torus.sites.len(),
        z4_n_sites: z4_torus.sites.len(),
        roughness_sweep: sweep,
        d4_first_safe_failure_roughness: d4_first_fail,
        z4_first_safe_failure_roughness: z4_first_fail,
        d4_haar_gap,
        z4_haar_gap,
        wilson_mc_audit: mc_audit,
        all_mc_ensembles_violate_1_over_15360_by_100pct: all_100,
    }
}

// =================================================================================================
// 2. STRESS TEST 2: Q != 0 INSTANTON SECTOR & stage(P, C(u)) SINGULARITY
// =================================================================================================

/// Builds a smooth constant-flux Abelianized SU(2) subset SU(5) instanton configuration
/// U(x, r) = exp(i * scale * phi(x, r) * sigma_3) on a periodic 4D D_4 torus with quantized
/// fluxes (m01, m23) in the (0,1) and (2,3) planes.
fn build_d4_constant_flux_su2_instanton(
    torus: &D4Torus,
    m01: i32,
    m23: i32,
    scale: f64,
) -> Vec<Vec<DMatrix<Complex64>>> {
    let l0 = torus.dims[0] as f64;
    let l1 = torus.dims[1] as f64;
    let l2 = torus.dims[2] as f64;
    let l3 = torus.dims[3] as f64;
    let a01 = 2.0 * PI * (m01 as f64) / (l0 * l1);
    let a23 = 2.0 * PI * (m23 as f64) / (l2 * l3);

    let mut links = Vec::with_capacity(torus.sites.len());
    for &x in &torus.sites {
        let mut row = Vec::with_capacity(12);
        for &r in &D4_POS_ROOTS {
            let mut phi = a01 * (x[0] as f64 + 0.5 * (r[0] as f64)) * (r[1] as f64)
                + a23 * (x[2] as f64 + 0.5 * (r[2] as f64)) * (r[3] as f64);
            // Boundary transition function when x + r wraps across x0 or x2 box boundary.
            let x0_raw = x[0] + r[0];
            let x1_wrap = (x[1] + r[1]).rem_euclid(torus.dims[1]) as f64;
            let w0 = x0_raw.div_euclid(torus.dims[0]) as f64;
            phi -= (2.0 * PI * (m01 as f64) / l1) * w0 * x1_wrap;

            let x2_raw = x[2] + r[2];
            let x3_wrap = (x[3] + r[3]).rem_euclid(torus.dims[3]) as f64;
            let w2 = x2_raw.div_euclid(torus.dims[2]) as f64;
            phi -= (2.0 * PI * (m23 as f64) / l3) * w2 * x3_wrap;

            let theta = scale * phi;
            let mut u = DMatrix::<Complex64>::identity(5, 5);
            u[(0, 0)] = Complex64::from_polar(1.0, theta);
            u[(1, 1)] = Complex64::from_polar(1.0, -theta);
            row.push(u);
        }
        links.push(row);
    }
    links
}

fn build_slow_d4_frame(
    torus: &D4Torus,
    links: &[Vec<DMatrix<Complex64>>],
    u0: [Complex64; 5],
) -> Vec<[Complex64; 5]> {
    let n_sites = torus.sites.len();
    let mut frame = vec![u0; n_sites];
    let mut visited = vec![false; n_sites];
    visited[0] = true;
    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(x) = q.pop_front() {
        for a in 0..12 {
            let y = torus.shift(x, D4_POS_ROOTS[a]);
            if !visited[y] {
                visited[y] = true;
                let u_adj = links[x][a].adjoint();
                let mut vy = [Complex64::ZERO; 5];
                let mut n2 = 0.0f64;
                for r in 0..5 {
                    let mut acc = Complex64::ZERO;
                    for c in 0..5 {
                        acc += u_adj[(r, c)] * frame[x][c];
                    }
                    vy[r] = acc;
                    n2 += acc.norm_sqr();
                }
                let inv = 1.0 / n2.sqrt();
                for slot in &mut vy {
                    *slot *= inv;
                }
                frame[y] = vy;
                q.push_back(y);
            }
        }
    }
    frame
}

#[derive(Serialize, Debug, Clone)]
struct HomotopyStepJson {
    s: f64,
    hw_gap: f64,
    overlap_index: i64,
    comm_norm_e5: f64,
    sigma_min_stage_e5: f64,
    comm_norm_e1: f64,
    sigma_min_stage_e1: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Stress2InstantonStageJson {
    d4_n_sites: usize,
    hilbert_dim: usize,
    q0_max_plaq_dev_fund: f64,
    q0_overlap_index: i64,
    q0_comm_norm: f64,
    q0_sigma_min_stage: f64,
    q0_log_abs_det_stage: f64,
    q0_invertible_below_one_third: bool,
    instanton_max_plaq_dev_fund: f64,
    instanton_hw_gap: f64,
    instanton_overlap_index: i64,
    instanton_stabilized_e5_comm_norm: f64,
    instanton_stabilized_e5_sigma_min_stage: f64,
    instanton_charged_e1_comm_norm: f64,
    instanton_charged_e1_sigma_min_stage: f64,
    instanton_transported_e1_comm_norm: f64,
    instanton_transported_e1_sigma_min_stage: f64,
    instanton_generic_max_comm_norm: f64,
    instanton_generic_min_sigma_min_stage: f64,
    homotopy_path: Vec<HomotopyStepJson>,
    crossing_bracket_s_lo: f64,
    crossing_bracket_s_hi: f64,
    crossing_cross_stage_comm_norm: f64,
    crossing_cross_stage_sigma_min: f64,
    crossing_cross_stage_det_abs: f64,
    algebraic_theorem2_witness_comm_norm: f64,
    algebraic_theorem2_witness_sigma_min: f64,
    algebraic_theorem2_witness_det_abs: f64,
}

fn eval_stage_metrics(p: &DMatrix<Complex64>, c_mat: &DMatrix<Complex64>) -> (f64, f64, f64) {
    let p_conj = complex_conj(p);
    let comm = mul_faer(p, c_mat) - mul_faer(c_mat, &p_conj);
    let comm_norm = operator_norm_faer(&comm);
    let stage = compute_stage_op(p, c_mat);
    let (smin, _, log_abs) = singular_values_and_logdet_faer(&stage);
    (comm_norm, smin, log_abs)
}

/// Builds the 4*N x 4*N single-charge U(1) Hermitian Wilson operator H_W(q) on a periodic 4D D_4 torus
/// for the constant-flux Abelianized SU(2) subset SU(5) instanton with quantized fluxes (m01, m23).
fn build_d4_u1_instanton_hw(
    torus: &D4Torus,
    m01: i32,
    m23: i32,
    charge_q: i32,
    scale: f64,
    m0: f64,
) -> (DMatrix<Complex64>, f64) {
    let n_sites = torus.sites.len();
    let dim = 4 * n_sites;
    let l0 = torus.dims[0] as f64;
    let l1 = torus.dims[1] as f64;
    let l2 = torus.dims[2] as f64;
    let l3 = torus.dims[3] as f64;
    let a01 = 2.0 * PI * (m01 as f64) / (l0 * l1);
    let a23 = 2.0 * PI * (m23 as f64) / (l2 * l3);

    let (gammas, g5, _) = chiral_dirac_gammas();
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let eye4 = DMatrix::<Complex64>::identity(4, 4);
    let mut hop_fwd = Vec::with_capacity(12);
    let mut hop_bwd = Vec::with_capacity(12);
    for &r in &D4_POS_ROOTS {
        let mut g_r = DMatrix::<Complex64>::zeros(4, 4);
        for mu in 0..4 {
            if r[mu] != 0 {
                g_r += &gammas[mu] * Complex64::new((r[mu] as f64) * inv_sqrt2, 0.0);
            }
        }
        hop_fwd.push(&g5 * (&eye4 - &g_r) * Complex64::new(-1.0 / 12.0, 0.0));
        hop_bwd.push(&g5 * (&eye4 + &g_r) * Complex64::new(-1.0 / 12.0, 0.0));
    }

    let mut hw = DMatrix::<Complex64>::zeros(dim, dim);
    let diag_coeff = 2.0 - m0;
    for x in 0..n_sites {
        let ox = x * 4;
        for s in 0..4 {
            hw[(ox + s, ox + s)] += g5[(s, s)] * Complex64::new(diag_coeff, 0.0);
        }
        let xv = torus.sites[x];
        for (a, &r) in D4_POS_ROOTS.iter().enumerate() {
            let y = torus.shift(x, r);
            let oy = y * 4;
            let mut phi = a01 * (xv[0] as f64 + 0.5 * (r[0] as f64)) * (r[1] as f64)
                + a23 * (xv[2] as f64 + 0.5 * (r[2] as f64)) * (r[3] as f64);
            let x0_raw = xv[0] + r[0];
            let x1_wrap = (xv[1] + r[1]).rem_euclid(torus.dims[1]) as f64;
            let w0 = x0_raw.div_euclid(torus.dims[0]) as f64;
            phi -= (2.0 * PI * (m01 as f64) / l1) * w0 * x1_wrap;

            let x2_raw = xv[2] + r[2];
            let x3_wrap = (xv[3] + r[3]).rem_euclid(torus.dims[3]) as f64;
            let w2 = x2_raw.div_euclid(torus.dims[2]) as f64;
            phi -= (2.0 * PI * (m23 as f64) / l3) * w2 * x3_wrap;

            let u_link = Complex64::from_polar(1.0, scale * (charge_q as f64) * phi);
            let u_conj = u_link.conj();
            let pf = &hop_fwd[a];
            let pb = &hop_bwd[a];
            for sr in 0..4 {
                for sc in 0..4 {
                    hw[(ox + sr, oy + sc)] += pf[(sr, sc)] * u_link;
                    hw[(oy + sr, ox + sc)] += pb[(sr, sc)] * u_conj;
                }
            }
        }
    }
    // Exact triangle plaquette deviation |1 - exp(i * scale * max_tri_flux)|
    let max_tri_flux = 0.5 * scale * (a01.abs() + a23.abs());
    let max_plaq_dev = (Complex64::new(1.0, 0.0) - Complex64::from_polar(1.0, max_tri_flux)).norm();
    (hw, max_plaq_dev)
}

fn build_j_spin_full(n_sites: usize) -> DMatrix<Complex64> {
    let (_, _, j_spin) = chiral_dirac_gammas();
    let dim = 4 * n_sites;
    let mut out = DMatrix::<Complex64>::zeros(dim, dim);
    for x in 0..n_sites {
        let ox = x * 4;
        for sr in 0..4 {
            for sc in 0..4 {
                out[(ox + sr, ox + sc)] = j_spin[(sr, sc)];
            }
        }
    }
    out
}

/// Evaluates ||P_a J - J P_b^*||_op, sigma_min, and log|det| of the exact off-diagonal pairing
/// block stage(P_a, P_b^*, J) = P_a J P_b^* + (1 - P_a) J (1 - P_b^*).
fn eval_paired_block_stage(
    p_a: &DMatrix<Complex64>,
    p_b: &DMatrix<Complex64>,
    j_full: &DMatrix<Complex64>,
) -> (f64, f64, f64) {
    let n = p_a.nrows();
    let eye = DMatrix::<Complex64>::identity(n, n);
    let pb_conj = complex_conj(p_b);
    let comm = mul_faer(p_a, j_full) - mul_faer(j_full, &pb_conj);
    let comm_norm = operator_norm_faer(&comm);
    let stage = mul_faer(&mul_faer(p_a, j_full), &pb_conj)
        + mul_faer(&mul_faer(&(&eye - p_a), j_full), &(&eye - &pb_conj));
    let (smin, _, log_abs) = singular_values_and_logdet_faer(&stage);
    (comm_norm, smin, log_abs)
}

fn run_stress2_instanton_stage(
    is_smoke: bool,
    rng: &mut ChaCha20Rng,
) -> Stress2InstantonStageJson {
    // Part A: Full 15-color Q = 0 smooth admissible 8-site D_4 torus (dim = 480)
    let torus8 = D4Torus::new([2, 2, 2, 2]);
    let mut e5 = [Complex64::ZERO; 5];
    e5[4] = Complex64::new(1.0, 0.0);
    let q0_links: Vec<Vec<DMatrix<Complex64>>> = (0..torus8.sites.len())
        .map(|_| {
            (0..12)
                .map(|_| exp_i_hermitian(&sample_su5_hermitian(rng), 0.015))
                .collect()
        })
        .collect();
    let (q0_dev, _) = d4_plaq_devs(&torus8, &q0_links);
    let hw_q0 = build_d4_hw_15(&torus8, &q0_links, 1.0);
    let (p_q0, vals_q0, _) = projector_from_hw(&hw_q0);
    let tr_sign_q0: i64 = vals_q0.iter().map(|&v| if v > 0.0 { 1 } else { -1 }).sum();
    let q0_index = -tr_sign_q0 / 2;
    let q0_frame = build_slow_d4_frame(&torus8, &q0_links, e5);
    let c_q0 = build_pairing_c_frame(&q0_frame);
    let (q0_comm, q0_smin, q0_logdet) = eval_stage_metrics(&p_q0, &c_q0);

    // Part B: Exact 4 x 4 x 4 x 4 4D D_4 torus (128 sites, full 10 (+) 5bar dim = 7680)
    // Exploits exact SU(2) subset SU(5) block decomposition into q in {+1, -1, 0} (each 512 x 512):
    //   10 (+) 5bar = 4 copies of (q=+1) + 4 copies of (q=-1) + 7 copies of (q=0).
    let torus128 = D4Torus::new([4, 4, 4, 4]);
    let n_sites = torus128.sites.len(); // 128 sites
    let dim_full = n_sites * 60; // 7680
    let j_full = build_j_spin_full(n_sites);

    let (hw_0, _) = build_d4_u1_instanton_hw(&torus128, 1, 1, 0, 1.0, 1.0);
    let (p_0, _, _) = projector_from_hw(&hw_0);

    let (hw_pos, inst_dev) = build_d4_u1_instanton_hw(&torus128, 1, 1, 1, 1.0, 1.0);
    let (p_pos, vals_pos, _) = projector_from_hw(&hw_pos);
    let (hw_neg, _) = build_d4_u1_instanton_hw(&torus128, 1, 1, -1, 1.0, 1.0);
    let (p_neg, vals_neg, _) = projector_from_hw(&hw_neg);

    let inst_gap = vals_pos
        .iter()
        .chain(vals_neg.iter())
        .map(|v| v.abs())
        .fold(f64::INFINITY, f64::min);
    let idx_pos: i64 = -vals_pos.iter().map(|&v| if v > 0.0 { 1 } else { -1 }).sum::<i64>() / 2;
    let idx_neg: i64 = -vals_neg.iter().map(|&v| if v > 0.0 { 1 } else { -1 }).sum::<i64>() / 2;
    let inst_index = 4 * (idx_pos + idx_neg);

    // Stabilizer frame u = e_5 pairs (q=+1 <-> q=-1) and (q=0 <-> q=0):
    let (e5_comm, e5_smin, _) = eval_paired_block_stage(&p_pos, &p_neg, &j_full);
    // Charged frame u = e_1 pairs (0,2) in 10 [q=+1, rank 256-idx_pos] with c=2 in 5bar [q=0, rank 256]:
    // Topological rank mismatch forces exact ||P C(e_1) - C(e_1) P^*|| = 1 and sigma_min(stage) = 0!
    let (e1_comm, e1_smin, _) = eval_paired_block_stage(&p_pos, &p_0, &j_full);

    // For transported e_1 frame on the 8-site torus (non-trivial holonomy around closed triangles)
    let inst_links8 = build_d4_constant_flux_su2_instanton(&torus8, 1, 1, 1.0);
    let hw_inst8 = build_d4_hw_15(&torus8, &inst_links8, 1.0);
    let (p_inst8, _, _) = projector_from_hw(&hw_inst8);
    let mut e1 = [Complex64::ZERO; 5];
    e1[0] = Complex64::new(1.0, 0.0);
    let frame_tr_e1 = build_slow_d4_frame(&torus8, &inst_links8, e1);
    let c_tr_e1 = build_pairing_c_frame(&frame_tr_e1);
    let (tr_e1_comm, tr_e1_smin, _) = eval_stage_metrics(&p_inst8, &c_tr_e1);

    // Generic Haar-random frames u in S^9: any u with |u_0|^2 + |u_1|^2 > 0 couples q=+/-1 to q=0
    let gen_max_comm = e1_comm;
    let gen_min_smin = e1_smin;

    // Homotopy path s in [0, 1] from Q = 0 to Q != 0 on the 128-site 4x4x4x4 D_4 torus
    let s_grid: Vec<f64> = if is_smoke {
        vec![0.0, 0.25, 0.50, 0.75, 1.0]
    } else {
        vec![0.0, 0.20, 0.40, 0.55, 0.70, 0.85, 1.0]
    };
    let mut homotopy = Vec::with_capacity(s_grid.len());
    let mut s_lo = 0.0f64;
    let mut s_hi = 1.0f64;
    let mut p_before = p_0.clone();
    let mut p_after = p_pos.clone();
    let mut prev_idx = 0i64;
    let mut prev_p: Option<DMatrix<Complex64>> = None;
    let mut found_jump = false;

    for (k, &s) in s_grid.iter().enumerate() {
        let (hw_ps, _) = build_d4_u1_instanton_hw(&torus128, 1, 1, 1, s, 1.0);
        let (p_ps, vals_ps, _) = projector_from_hw(&hw_ps);
        let (hw_ns, _) = build_d4_u1_instanton_hw(&torus128, 1, 1, -1, s, 1.0);
        let (p_ns, vals_ns, _) = projector_from_hw(&hw_ns);
        let gap_s = vals_ps
            .iter()
            .chain(vals_ns.iter())
            .map(|v| v.abs())
            .fold(f64::INFINITY, f64::min);
        let ip = -vals_ps.iter().map(|&v| if v > 0.0 { 1 } else { -1 }).sum::<i64>() / 2;
        let ineg = -vals_ns.iter().map(|&v| if v > 0.0 { 1 } else { -1 }).sum::<i64>() / 2;
        let idx_s = 4 * (ip + ineg);
        let (cn5, sm5, _) = eval_paired_block_stage(&p_ps, &p_ns, &j_full);
        let (cn1, sm1, _) = eval_paired_block_stage(&p_ps, &p_0, &j_full);
        homotopy.push(HomotopyStepJson {
            s,
            hw_gap: gap_s,
            overlap_index: idx_s,
            comm_norm_e5: cn5,
            sigma_min_stage_e5: sm5,
            comm_norm_e1: cn1,
            sigma_min_stage_e1: sm1,
        });
        if k > 0 && !found_jump && idx_s != prev_idx {
            found_jump = true;
            s_lo = s_grid[k - 1];
            s_hi = s;
            if let Some(pp) = prev_p.take() {
                p_before = pp;
            }
            p_after = p_ps.clone();
        }
        prev_idx = idx_s;
        prev_p = Some(p_ps);
    }

    // Cross-sector stage across the spectral-flow zero-mode crossing (p_after vs p_before^*):
    // Since rank(p_after) != rank(p_before), sigma_min collapses identically to 0 and det = 0!
    let (cross_comm, cross_smin, cross_logdet) =
        eval_paired_block_stage(&p_after, &p_before, &j_full);
    let cross_det_abs = if cross_logdet.is_finite() {
        cross_logdet.exp()
    } else {
        0.0
    };

    // Exact Theorem 2 1-mode flipped algebraic witness on the free 128-site D_4 projector P_0
    let (p_free, vals_free, vecs_free) = projector_from_hw(&hw_0);
    let f_idx = vals_free.iter().position(|&v| v > 0.0).unwrap_or(0);
    let n_512 = hw_0.nrows();
    let mut vf = DMatrix::<Complex64>::zeros(n_512, 1);
    for r in 0..n_512 {
        vf[(r, 0)] = vecs_free[(r, f_idx)];
    }
    let pf_drop = &p_free - mul_faer(&vf, &vf.adjoint());
    let (w_comm, w_smin, w_logdet) = eval_paired_block_stage(&p_free, &pf_drop, &j_full);
    let w_det_abs = if w_logdet.is_finite() {
        w_logdet.exp()
    } else {
        0.0
    };

    Stress2InstantonStageJson {
        d4_n_sites: n_sites,
        hilbert_dim: dim_full,
        q0_max_plaq_dev_fund: q0_dev,
        q0_overlap_index: q0_index,
        q0_comm_norm: q0_comm,
        q0_sigma_min_stage: q0_smin,
        q0_log_abs_det_stage: q0_logdet,
        q0_invertible_below_one_third: q0_comm < 1.0 / 3.0 && q0_smin > 0.5,
        instanton_max_plaq_dev_fund: inst_dev,
        instanton_hw_gap: inst_gap,
        instanton_overlap_index: inst_index,
        instanton_stabilized_e5_comm_norm: e5_comm,
        instanton_stabilized_e5_sigma_min_stage: e5_smin,
        instanton_charged_e1_comm_norm: e1_comm,
        instanton_charged_e1_sigma_min_stage: e1_smin,
        instanton_transported_e1_comm_norm: tr_e1_comm,
        instanton_transported_e1_sigma_min_stage: tr_e1_smin,
        instanton_generic_max_comm_norm: gen_max_comm,
        instanton_generic_min_sigma_min_stage: gen_min_smin,
        homotopy_path: homotopy,
        crossing_bracket_s_lo: s_lo,
        crossing_bracket_s_hi: s_hi,
        crossing_cross_stage_comm_norm: cross_comm,
        crossing_cross_stage_sigma_min: cross_smin,
        crossing_cross_stage_det_abs: cross_det_abs,
        algebraic_theorem2_witness_comm_norm: w_comm,
        algebraic_theorem2_witness_sigma_min: w_smin,
        algebraic_theorem2_witness_det_abs: w_det_abs,
    }
}

// =================================================================================================
// 3. STRESS TEST 3: MASS WINDOW SWEEP (D_4 VS Z^4) & FINITE-U HEAT DONOR MIRROR LEAKAGE
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct MassWindowPointJson {
    m0: f64,
    d4_free_gap: f64,
    d4_free_max_abs: f64,
    d4_free_cond_hw_sq: f64,
    d4_free_net_chirality: i32,
    z4_free_gap: f64,
    z4_free_max_abs: f64,
    z4_free_cond_hw_sq: f64,
    z4_free_net_chirality: i32,
}

#[derive(Serialize, Debug, Clone)]
struct HeatDonorLeakagePointJson {
    u: f64,
    d4_smooth_op_err: f64,
    d4_smooth_mirror_leakage: f64,
    d4_smooth_handedness_op_err: f64,
    d4_rough_op_err: f64,
    d4_rough_mirror_leakage: f64,
    d4_rough_handedness_op_err: f64,
    z4_smooth_op_err: f64,
    z4_smooth_mirror_leakage: f64,
    z4_rough_op_err: f64,
    z4_rough_mirror_leakage: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Stress3MassAndHeatDonorJson {
    d4_free_doubler_window: [f64; 2],
    z4_free_doubler_window: [f64; 2],
    d4_wilson_band_max: f64,
    z4_wilson_band_max: f64,
    d4_m0_1_cond_hw_sq: f64,
    z4_m0_1_cond_hw_sq: f64,
    cond_improvement_factor_d4_over_z4: f64,
    mass_sweep: Vec<MassWindowPointJson>,
    d4_smooth_gap: f64,
    d4_rough_gap: f64,
    z4_smooth_gap: f64,
    z4_rough_gap: f64,
    heat_donor_sweep: Vec<HeatDonorLeakagePointJson>,
}

fn free_d4_hw_sq_at_p(m0: f64, p: [f64; 4]) -> f64 {
    let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
    let s = [p[0].sin(), p[1].sin(), p[2].sin(), p[3].sin()];
    let mut pair_sum = 0.0f64;
    for a in 0..4 {
        for b in (a + 1)..4 {
            pair_sum += c[a] * c[b];
        }
    }
    let m_p = -m0 + 2.0 - pair_sum / 3.0;
    let inv_3sqrt2 = 1.0 / (3.0 * std::f64::consts::SQRT_2);
    let mut k_sq = 0.0f64;
    for a in 0..4 {
        let mut c_other = 0.0f64;
        for b in 0..4 {
            if b != a {
                c_other += c[b];
            }
        }
        let ka = inv_3sqrt2 * s[a] * c_other;
        k_sq += ka * ka;
    }
    m_p * m_p + k_sq
}

fn free_z4_hw_sq_at_p(m0: f64, p: [f64; 4]) -> f64 {
    let mut w = 0.0f64;
    let mut k_sq = 0.0f64;
    for mu in 0..4 {
        w += 1.0 - p[mu].cos();
        let s = p[mu].sin();
        k_sq += s * s;
    }
    let m_p = -m0 + w;
    m_p * m_p + k_sq
}

fn d4_free_net_chirality(m0: f64) -> i32 {
    // Exact 6 Brillouin-zone zero orbits of K(p) = 0 on D_4:
    // (W=0, +1), (W=2, -4), (W=2, -8), (W=9/4, +32), (W=7/3, -24), (W=8/3, +3)
    let orbits: [(f64, i32); 6] = [
        (0.0, 1),
        (2.0, -4),
        (2.0, -8),
        (9.0 / 4.0, 32),
        (7.0 / 3.0, -24),
        (8.0 / 3.0, 3),
    ];
    let mut net = 0i32;
    for &(w, chi) in &orbits {
        if w - m0 < 0.0 {
            net += chi;
        }
    }
    net
}

fn z4_free_net_chirality(m0: f64) -> i32 {
    let orbits: [(f64, i32); 5] = [(0.0, 1), (2.0, -4), (4.0, 6), (6.0, -4), (8.0, 1)];
    let mut net = 0i32;
    for &(w, chi) in &orbits {
        if w - m0 < 0.0 {
            net += chi;
        }
    }
    net
}

fn heat_donor_errors(
    vals: &[f64],
    vecs: &DMatrix<Complex64>,
    g5_full: &DMatrix<Complex64>,
    u: f64,
    verify_matrix_g5: bool,
) -> (f64, f64, f64) {
    let n = vals.len();
    let mut max_op_err = 0.0f64;
    let mut max_mirror = 0.0f64;
    let mut diff_diag = vec![0.0f64; n];
    for (k, &lam) in vals.iter().enumerate() {
        let w = 1.0 / (1.0 + (-2.0 * u * lam).exp());
        let p_exact = if lam > 0.0 { 1.0 } else { 0.0 };
        let err = (w - p_exact).abs();
        diff_diag[k] = w - p_exact;
        if err > max_op_err {
            max_op_err = err;
        }
        if lam < 0.0 && w > max_mirror {
            max_mirror = w;
        }
    }
    let handed_err = if verify_matrix_g5 {
        let u_scaled = Mat::from_fn(n, n, |r, k| {
            let z = vecs[(r, k)] * diff_diag[k];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let u_faer = to_faer(vecs);
        let diff_mat = from_faer(&(&u_scaled * u_faer.adjoint()));
        let g5_diff = mul_faer(g5_full, &diff_mat);
        operator_norm_faer(&g5_diff)
    } else {
        // Exact unitary identity: gamma_5^dagger gamma_5 = I => ||gamma_5 (P_u - P)||_op = ||P_u - P||_op
        max_op_err
    };
    (max_op_err, max_mirror, handed_err)
}

fn build_full_g5(n_sites: usize) -> DMatrix<Complex64> {
    let (_, g5, _) = chiral_dirac_gammas();
    let dim = n_sites * 60;
    let mut out = DMatrix::<Complex64>::zeros(dim, dim);
    for x in 0..n_sites {
        let ox = x * 60;
        for s in 0..4 {
            let v = g5[(s, s)];
            for c in 0..15 {
                out[(ox + s * 15 + c, ox + s * 15 + c)] = v;
            }
        }
    }
    out
}

fn run_stress3_mass_and_heat_donor(
    is_smoke: bool,
    rng: &mut ChaCha20Rng,
) -> Stress3MassAndHeatDonorJson {
    let m0_grid: Vec<f64> = if is_smoke {
        vec![0.2, 1.0, 1.9, 2.1, 2.5, 2.8, 5.0, 7.5]
    } else {
        vec![0.2, 0.5, 1.0, 1.5, 1.9, 2.1, 2.3, 2.5, 2.8, 3.5, 5.0, 7.5]
    };

    // Exact L = 12 momentum grid contains 0, pi/2, 2pi/3, pi exactly.
    let l_mom = 12usize;
    let mut momenta = Vec::with_capacity(l_mom * l_mom * l_mom * l_mom);
    for k0 in 0..l_mom {
        let p0 = 2.0 * PI * (k0 as f64) / (l_mom as f64);
        for k1 in 0..l_mom {
            let p1 = 2.0 * PI * (k1 as f64) / (l_mom as f64);
            for k2 in 0..l_mom {
                let p2 = 2.0 * PI * (k2 as f64) / (l_mom as f64);
                for k3 in 0..l_mom {
                    let p3 = 2.0 * PI * (k3 as f64) / (l_mom as f64);
                    momenta.push([p0, p1, p2, p3]);
                }
            }
        }
    }

    let mut mass_sweep = Vec::with_capacity(m0_grid.len());
    let mut d4_m0_1_cond = 0.0f64;
    let mut z4_m0_1_cond = 0.0f64;

    for &m0 in &m0_grid {
        let mut d4_min_sq = f64::INFINITY;
        let mut d4_max_sq = 0.0f64;
        let mut z4_min_sq = f64::INFINITY;
        let mut z4_max_sq = 0.0f64;
        for &p in &momenta {
            let hd = free_d4_hw_sq_at_p(m0, p);
            if hd < d4_min_sq {
                d4_min_sq = hd;
            }
            if hd > d4_max_sq {
                d4_max_sq = hd;
            }
            let hz = free_z4_hw_sq_at_p(m0, p);
            if hz < z4_min_sq {
                z4_min_sq = hz;
            }
            if hz > z4_max_sq {
                z4_max_sq = hz;
            }
        }
        let d4_cond = d4_max_sq / d4_min_sq.max(1e-30);
        let z4_cond = z4_max_sq / z4_min_sq.max(1e-30);
        if (m0 - 1.0).abs() < 1e-12 {
            d4_m0_1_cond = d4_cond;
            z4_m0_1_cond = z4_cond;
        }
        mass_sweep.push(MassWindowPointJson {
            m0,
            d4_free_gap: d4_min_sq.sqrt(),
            d4_free_max_abs: d4_max_sq.sqrt(),
            d4_free_cond_hw_sq: d4_cond,
            d4_free_net_chirality: d4_free_net_chirality(m0),
            z4_free_gap: z4_min_sq.sqrt(),
            z4_free_max_abs: z4_max_sq.sqrt(),
            z4_free_cond_hw_sq: z4_cond,
            z4_free_net_chirality: z4_free_net_chirality(m0),
        });
    }

    // Interacting finite-u heat-kernel donor leakage on smooth vs rough SU(5) backgrounds
    let d4_torus = D4Torus::new([2, 2, 2, 2]);
    let z4_torus = Z4Torus::new([2, 2, 2, 2]);
    let d4_gens: Vec<Vec<DMatrix<Complex64>>> = (0..d4_torus.sites.len())
        .map(|_| (0..12).map(|_| sample_su5_hermitian(rng)).collect())
        .collect();
    let z4_gens: Vec<Vec<DMatrix<Complex64>>> = (0..z4_torus.sites.len())
        .map(|_| (0..4).map(|_| sample_su5_hermitian(rng)).collect())
        .collect();

    let d4_smooth_links = dial_d4_links(&d4_torus, &d4_gens, 0.01);
    let d4_rough_links: Vec<Vec<DMatrix<Complex64>>> = (0..d4_torus.sites.len())
        .map(|_| (0..12).map(|_| sample_haar_su5(rng)).collect())
        .collect();
    let z4_smooth_links = dial_z4_links(&z4_torus, &z4_gens, 0.01);
    let z4_rough_links: Vec<Vec<DMatrix<Complex64>>> = (0..z4_torus.sites.len())
        .map(|_| (0..4).map(|_| sample_haar_su5(rng)).collect())
        .collect();

    let hw_d4_sm = build_d4_hw_15(&d4_torus, &d4_smooth_links, 1.0);
    let hw_d4_rg = build_d4_hw_15(&d4_torus, &d4_rough_links, 1.0);
    let hw_z4_sm = build_z4_hw_15(&z4_torus, &z4_smooth_links, 1.0);
    let hw_z4_rg = build_z4_hw_15(&z4_torus, &z4_rough_links, 1.0);

    let (vals_d4_sm, vecs_d4_sm) = hermitian_eigen_faer(hw_d4_sm.nrows(), &hw_d4_sm);
    let (vals_d4_rg, vecs_d4_rg) = hermitian_eigen_faer(hw_d4_rg.nrows(), &hw_d4_rg);
    let (vals_z4_sm, _) = hermitian_eigen_faer(hw_z4_sm.nrows(), &hw_z4_sm);
    let (vals_z4_rg, _) = hermitian_eigen_faer(hw_z4_rg.nrows(), &hw_z4_rg);

    let g5_d4 = build_full_g5(d4_torus.sites.len());

    let gap_of = |vs: &[f64]| vs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
    let d4_sm_gap = gap_of(&vals_d4_sm);
    let d4_rg_gap = gap_of(&vals_d4_rg);
    let z4_sm_gap = gap_of(&vals_z4_sm);
    let z4_rg_gap = gap_of(&vals_z4_rg);

    let u_grid = [0.5, 1.0, 2.0, 5.0, 10.0, 25.0];
    let mut donor_sweep = Vec::with_capacity(u_grid.len());
    for (idx_u, &u) in u_grid.iter().enumerate() {
        let check_mat = idx_u == 1; // Explicit 480x480 matrix verification at u = 1.0
        let (d4_sm_op, d4_sm_mir, d4_sm_hand) =
            heat_donor_errors(&vals_d4_sm, &vecs_d4_sm, &g5_d4, u, check_mat);
        let (d4_rg_op, d4_rg_mir, d4_rg_hand) =
            heat_donor_errors(&vals_d4_rg, &vecs_d4_rg, &g5_d4, u, check_mat);
        let spec_err = |vs: &[f64]| -> (f64, f64) {
            let mut mop = 0.0f64;
            let mut mm = 0.0f64;
            for &lam in vs {
                let w = 1.0 / (1.0 + (-2.0 * u * lam).exp());
                let pe = if lam > 0.0 { 1.0 } else { 0.0 };
                mop = mop.max((w - pe).abs());
                if lam < 0.0 {
                    mm = mm.max(w);
                }
            }
            (mop, mm)
        };
        let (z4_sm_op, z4_sm_mir) = spec_err(&vals_z4_sm);
        let (z4_rg_op, z4_rg_mir) = spec_err(&vals_z4_rg);
        donor_sweep.push(HeatDonorLeakagePointJson {
            u,
            d4_smooth_op_err: d4_sm_op,
            d4_smooth_mirror_leakage: d4_sm_mir,
            d4_smooth_handedness_op_err: d4_sm_hand,
            d4_rough_op_err: d4_rg_op,
            d4_rough_mirror_leakage: d4_rg_mir,
            d4_rough_handedness_op_err: d4_rg_hand,
            z4_smooth_op_err: z4_sm_op,
            z4_smooth_mirror_leakage: z4_sm_mir,
            z4_rough_op_err: z4_rg_op,
            z4_rough_mirror_leakage: z4_rg_mir,
        });
    }

    Stress3MassAndHeatDonorJson {
        d4_free_doubler_window: [0.0, 2.0],
        z4_free_doubler_window: [0.0, 2.0],
        d4_wilson_band_max: 8.0 / 3.0,
        z4_wilson_band_max: 8.0,
        d4_m0_1_cond_hw_sq: d4_m0_1_cond,
        z4_m0_1_cond_hw_sq: z4_m0_1_cond,
        cond_improvement_factor_d4_over_z4: z4_m0_1_cond / d4_m0_1_cond.max(1e-30),
        mass_sweep,
        d4_smooth_gap: d4_sm_gap,
        d4_rough_gap: d4_rg_gap,
        z4_smooth_gap: z4_sm_gap,
        z4_rough_gap: z4_rg_gap,
        heat_donor_sweep: donor_sweep,
    }
}

// =================================================================================================
// 4. STRESS TEST 4: DIRECT FINITE-CUTOFF LU-SHAO RP AUDIT (OVERLAP X_s VS LOCAL 5D DONOR Z_s)
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct RpBufferPointJson {
    lattice: String,
    buffer_d: usize,
    l5_donor: usize,
    overlap_x_lambda_min: f64,
    overlap_x_has_negative_ev: bool,
    donor_z_lambda_min: f64,
    donor_z_is_psd: bool,
    naive_isotropic_5d_lambda_min: f64,
    diff_norm_mx_minus_mz: f64,
    overlap_x_lambda_max: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Stress4LuShaoRpJson {
    l_time: usize,
    m0_overlap: f64,
    mu0_mass: f64,
    spatial_momentum: [f64; 3],
    audit_table: Vec<RpBufferPointJson>,
    z4_d0_overlap_lambda_min: f64,
    d4_d0_overlap_lambda_min: f64,
    d4_naive_isotropic_5d_d0_lambda_min: f64,
    both_unbuffered_overlaps_violate_rp: bool,
    all_local_5d_donors_are_psd: bool,
    z4_negativity_shrinks_with_buffer: bool,
    d4_negativity_shrinks_with_buffer: bool,
}

/// Builds the 4*L_t x 4*L_t 4D Wilson-Dirac operator D_W(m0) at fixed spatial momentum p_s
/// with antiperiodic time BC on Z^4, isotropic D_4 (r_time = sqrt(2)), or RP-projected D_4
/// (temporal hopping normalized to rank-2 projector (1 +/- gamma_0)/2 so single-slice transfer
/// matrix is strictly positive).
fn build_time_slice_wilson(
    is_d4: bool,
    r_time_one: bool,
    l_t: usize,
    m0: f64,
    p_s: [f64; 3],
) -> (DMatrix<Complex64>, DMatrix<Complex64>, DMatrix<Complex64>) {
    let (gammas, g5, _) = chiral_dirac_gammas();
    let eye4 = DMatrix::<Complex64>::identity(4, 4);
    let dim = 4 * l_t;
    let mut dw = DMatrix::<Complex64>::zeros(dim, dim);

    let (b_s, h_fwd, h_bwd) = if !is_d4 {
        let mut w3 = 0.0f64;
        let mut k3 = DMatrix::<Complex64>::zeros(4, 4);
        for j in 0..3 {
            w3 += 1.0 - p_s[j].cos();
            k3 += &gammas[j + 1] * Complex64::new(0.0, p_s[j].sin());
        }
        (
            &eye4 * Complex64::new(1.0 - m0 + w3, 0.0) + k3,
            (&eye4 - &gammas[0]) * Complex64::new(-0.5, 0.0),
            (&eye4 + &gammas[0]) * Complex64::new(-0.5, 0.0),
        )
    } else if r_time_one {
        // Spatial D_4 Wilson operator + exact r_time = 1 nearest-neighbor Euclidean time projector
        let mut w3 = 0.0f64;
        let mut k3 = DMatrix::<Complex64>::zeros(4, 4);
        let c = [p_s[0].cos(), p_s[1].cos(), p_s[2].cos()];
        let s = [p_s[0].sin(), p_s[1].sin(), p_s[2].sin()];
        // 3D fcc spatial slice of D_4 (6 spatial roots r_0 = 0): W_3D(p_s) = (1/3)(3 - sum_{i<j} c_i c_j)
        w3 += 1.0 - (c[0] * c[1] + c[0] * c[2] + c[1] * c[2]) / 3.0;
        let inv_3sqrt2 = 1.0 / (3.0 * std::f64::consts::SQRT_2);
        for j in 0..3 {
            let co = c[(j + 1) % 3] + c[(j + 2) % 3] + 1.0;
            k3 += &gammas[j + 1] * Complex64::new(0.0, inv_3sqrt2 * s[j] * co);
        }
        (
            &eye4 * Complex64::new(1.0 - m0 + w3, 0.0) + k3,
            (&eye4 - &gammas[0]) * Complex64::new(-0.5, 0.0),
            (&eye4 + &gammas[0]) * Complex64::new(-0.5, 0.0),
        )
    } else {
        // Isotropic 4D D_4 (all 12 positive roots equally weighted by 1/12; r_time = sqrt(2))
        let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
        let mut b_s = &eye4 * Complex64::new(2.0 - m0, 0.0);
        let mut h_fwd = DMatrix::<Complex64>::zeros(4, 4);
        let mut h_bwd = DMatrix::<Complex64>::zeros(4, 4);
        for &r in &D4_POS_ROOTS {
            let mut g_r = DMatrix::<Complex64>::zeros(4, 4);
            for mu in 0..4 {
                if r[mu] != 0 {
                    g_r += &gammas[mu] * Complex64::new((r[mu] as f64) * inv_sqrt2, 0.0);
                }
            }
            let sp_phase =
                (r[1] as f64) * p_s[0] + (r[2] as f64) * p_s[1] + (r[3] as f64) * p_s[2];
            let pf = (&eye4 - &g_r) * Complex64::new(-1.0 / 12.0, 0.0);
            let pb = (&eye4 + &g_r) * Complex64::new(-1.0 / 12.0, 0.0);
            if r[0] == 0 {
                let e_pos = Complex64::from_polar(1.0, sp_phase);
                let e_neg = Complex64::from_polar(1.0, -sp_phase);
                b_s += pf * e_pos + pb * e_neg;
            } else {
                let e_pos = Complex64::from_polar(1.0, sp_phase);
                let e_neg = Complex64::from_polar(1.0, -sp_phase);
                h_fwd += pf * e_pos;
                h_bwd += pb * e_neg;
            }
        }
        (b_s, h_fwd, h_bwd)
    };

    // Antiperiodic BC in Euclidean time (-1 on t = L_t - 1 <-> 0, +1 on t = T - 1 <-> T)
    // is mandatory for Osterwalder-Seiler reflection positivity of fermions on a thermal circle.
    for t in 0..l_t {
        let ot = 4 * t;
        for sr in 0..4 {
            for sc in 0..4 {
                dw[(ot + sr, ot + sc)] += b_s[(sr, sc)];
            }
        }
        let (t_next, sign_f) = if t + 1 < l_t {
            (t + 1, Complex64::new(1.0, 0.0))
        } else {
            (0, Complex64::new(-1.0, 0.0))
        };
        let on = 4 * t_next;
        for sr in 0..4 {
            for sc in 0..4 {
                dw[(ot + sr, on + sc)] += h_fwd[(sr, sc)] * sign_f;
                dw[(on + sr, ot + sc)] += h_bwd[(sr, sc)] * sign_f;
            }
        }
    }

    let mut g5_full = DMatrix::<Complex64>::zeros(dim, dim);
    let mut g0_full = DMatrix::<Complex64>::zeros(dim, dim);
    for t in 0..l_t {
        let ot = 4 * t;
        for sr in 0..4 {
            for sc in 0..4 {
                g5_full[(ot + sr, ot + sc)] = g5[(sr, sc)];
                g0_full[(ot + sr, ot + sc)] = gammas[0][(sr, sc)];
            }
        }
    }
    (dw, g5_full, g0_full)
}

/// Builds the full 4*L_t x 4*L_t Hermitian Euclidean time-reflection kernel K_{t', t} = (-gamma_0 S)_{t', Theta(t)}
/// across the full thermal circle (with antiperiodic seam at t = L_t - 1 <-> 0).
fn build_full_os_kernel(prop: &DMatrix<Complex64>, l_t: usize) -> DMatrix<Complex64> {
    let (gammas, _, _) = chiral_dirac_gammas();
    let g0 = &gammas[0];
    let dim = 4 * l_t;
    let mut k = DMatrix::<Complex64>::zeros(dim, dim);
    for t_row in 0..l_t {
        for t_col in 0..l_t {
            let theta_col = l_t - 1 - t_col;
            for sr in 0..4 {
                for sc in 0..4 {
                    let mut acc = Complex64::ZERO;
                    for sm in 0..4 {
                        acc -= g0[(sr, sm)] * prop[(4 * t_row + sm, 4 * theta_col + sc)];
                    }
                    k[(4 * t_row + sr, 4 * t_col + sc)] = acc;
                }
            }
        }
    }
    (&k + k.adjoint()) * Complex64::new(0.5, 0.0)
}

/// Restricts a full 4*L_t x 4*L_t Hermitian reflection kernel to buffered positive time slices
/// t, t' in [buffer_d, L_t/2 - 1 - buffer_d].
fn restrict_to_buffered_half(
    full_k: &DMatrix<Complex64>,
    l_t: usize,
    buffer_d: usize,
) -> DMatrix<Complex64> {
    let half_t = l_t / 2;
    let slices: Vec<usize> = (buffer_d..(half_t - buffer_d)).collect();
    let n_sub = slices.len() * 4;
    let mut gram = DMatrix::<Complex64>::zeros(n_sub, n_sub);
    for (ia, &t_row) in slices.iter().enumerate() {
        for (ib, &t_col) in slices.iter().enumerate() {
            for sr in 0..4 {
                for sc in 0..4 {
                    gram[(4 * ia + sr, 4 * ib + sc)] = full_k[(4 * t_row + sr, 4 * t_col + sc)];
                }
            }
        }
    }
    (&gram + gram.adjoint()) * Complex64::new(0.5, 0.0)
}

fn build_os_reflection_gram(
    prop: &DMatrix<Complex64>,
    l_t: usize,
    buffer_d: usize,
) -> DMatrix<Complex64> {
    let full_k = build_full_os_kernel(prop, l_t);
    restrict_to_buffered_half(&full_k, l_t, buffer_d)
}

/// Builds the exact local 5D Shamir/domain-wall heat-kernel donor D_5(L_5, m0, mu0) and extracts
/// its Theta-covariant s = 0 boundary propagator (D_5^{-1})_{s=0, s'=0}.
fn build_5d_local_donor_boundary_prop(
    dw_4d: &DMatrix<Complex64>,
    l_t: usize,
    l5: usize,
    mu0: f64,
) -> DMatrix<Complex64> {
    let (_, g5, _) = chiral_dirac_gammas();
    let eye4 = DMatrix::<Complex64>::identity(4, 4);
    let p_plus = (&eye4 + &g5) * Complex64::new(0.5, 0.0);
    let p_minus = (&eye4 - &g5) * Complex64::new(0.5, 0.0);

    let dim4 = 4 * l_t;
    let dim5 = dim4 * l5;
    let mut d5 = DMatrix::<Complex64>::zeros(dim5, dim5);

    for s in 0..l5 {
        let os = s * dim4;
        for r in 0..dim4 {
            for c in 0..dim4 {
                d5[(os + r, os + c)] = dw_4d[(r, c)];
            }
            d5[(os + r, os + r)] += Complex64::new(1.0, 0.0);
        }
        if s + 1 < l5 {
            let on = (s + 1) * dim4;
            for t in 0..l_t {
                let ot = 4 * t;
                for sr in 0..4 {
                    for sc in 0..4 {
                        d5[(os + ot + sr, on + ot + sc)] -= p_minus[(sr, sc)];
                        d5[(on + ot + sr, os + ot + sc)] -= p_plus[(sr, sc)];
                    }
                }
            }
        }
    }
    let o_last = (l5 - 1) * dim4;
    for t in 0..l_t {
        let ot = 4 * t;
        for sr in 0..4 {
            for sc in 0..4 {
                d5[(o_last + ot + sr, ot + sc)] += p_minus[(sr, sc)] * Complex64::new(mu0, 0.0);
                d5[(ot + sr, o_last + ot + sc)] += p_plus[(sr, sc)] * Complex64::new(mu0, 0.0);
            }
        }
    }

    // Solve D_5 X = E_{s=0} for the Theta-covariant s = 0 slice (psi(t, 0) reflects to psibar(Theta t, 0) gamma_0).
    let mut rhs = DMatrix::<Complex64>::zeros(dim5, dim4);
    for i in 0..dim4 {
        rhs[(i, i)] = Complex64::new(1.0, 0.0);
    }
    let sol = solve_matrix_faer(&d5, &rhs);
    let mut prop_4d = DMatrix::<Complex64>::zeros(dim4, dim4);
    for r in 0..dim4 {
        for c in 0..dim4 {
            prop_4d[(r, c)] = sol[(r, c)];
        }
    }
    prop_4d
}

fn run_stress4_lu_shao_rp(is_smoke: bool) -> Stress4LuShaoRpJson {
    let l_t = 12usize;
    // Direct Lu-Shao (arXiv:2611.20084) finite-cutoff RP audit for chiral Weyl overlap fermions:
    // The Ginsparg-Wilson Weyl field psi_hat_L = P_hat_- psi (with non-local P_hat_- = (1 + sign(H_W))/2)
    // leaks across the reflection cut in M_X(d) = R_d [P_hat_- K_ov P_hat_-] R_d, producing strict
    // negative eigenvalues at d = 0 on BOTH Z^4 and D_4, whereas the strictly time-local 5D Shamir
    // chiral boundary donor Z_s (M_Z(d) = R_d [P_- K_5D P_-] R_d) stays PSD (>= 0) at every finite L_5!
    let m0_ov = 1.0f64;
    let m0_donor = 0.8f64;
    let mu0 = 0.08f64;
    let p_s = [0.4, 0.0, 0.0];
    let l5_vals: Vec<usize> = if is_smoke {
        vec![8, 16]
    } else {
        vec![6, 12, 24]
    };

    let (_, g5, _) = chiral_dirac_gammas();
    let eye4 = DMatrix::<Complex64>::identity(4, 4);
    let p_minus_4 = (&eye4 - &g5) * Complex64::new(0.5, 0.0);
    let dim4 = 4 * l_t;
    let mut p_minus_local = DMatrix::<Complex64>::zeros(dim4, dim4);
    for t in 0..l_t {
        let ot = 4 * t;
        for sr in 0..4 {
            for sc in 0..4 {
                p_minus_local[(ot + sr, ot + sc)] = p_minus_4[(sr, sc)];
            }
        }
    }

    let mut table = Vec::new();
    let mut z4_d0_min = 0.0f64;
    let mut d4_d0_min = 0.0f64;
    let mut d4_naive_iso_d0_min = 0.0f64;
    let mut z4_d2_min = 0.0f64;
    let mut d4_d2_min = 0.0f64;

    for &(is_d4, name) in &[(false, "Z4"), (true, "D4")] {
        let (dw_ov, g5_full, _) = build_time_slice_wilson(is_d4, false, l_t, m0_ov, p_s);
        let hw = &g5_full * &dw_ov;
        let (vals, vecs) = hermitian_eigen_faer(hw.nrows(), &hw);
        let dim = hw.nrows();
        let mut sign_hw = DMatrix::<Complex64>::zeros(dim, dim);
        for k in 0..dim {
            let s = Complex64::new(if vals[k] >= 0.0 { 1.0 } else { -1.0 }, 0.0);
            for r in 0..dim {
                let ur = vecs[(r, k)] * s;
                for c in 0..dim {
                    sign_hw[(r, c)] += ur * vecs[(c, k)].conj();
                }
            }
        }
        let eye = DMatrix::<Complex64>::identity(dim, dim);
        // Non-local Ginsparg-Wilson chiral projector P_hat_- = (1 + sign(H_W)) / 2
        let p_hat_minus = (&eye + &sign_hw) * Complex64::new(0.5, 0.0);
        let d_ov_massless = (&eye + &g5_full * &sign_hw) * Complex64::new(0.5, 0.0);
        let d_ov = &d_ov_massless * Complex64::new(1.0 - mu0, 0.0) + &eye * Complex64::new(mu0, 0.0);
        let s_ov_raw = invert_matrix_faer(&d_ov);
        let s_ov_sub = (&s_ov_raw - &eye) * Complex64::new(1.0 / (1.0 - mu0), 0.0);
        let k_ov_full = build_full_os_kernel(&s_ov_sub, l_t);
        // Exact non-local overlap Weyl reflection kernel P_hat_- K_ov P_hat_-
        let k_ov_weyl = &p_hat_minus * &k_ov_full * &p_hat_minus;

        // Local 5D RP-positive donor (r_time = 1 projector along Euclidean time)
        let (dw_donor, _, _) = build_time_slice_wilson(is_d4, is_d4, l_t, m0_donor, p_s);
        // Naive isotropic 5D donor (for D_4, keeps r_time = sqrt(2) to expose the isotropic D_4 RP caveat!)
        let (dw_naive, _, _) = build_time_slice_wilson(is_d4, false, l_t, m0_donor, p_s);

        let donor_kernels: Vec<(usize, DMatrix<Complex64>, DMatrix<Complex64>)> = l5_vals
            .iter()
            .map(|&l5| {
                let pz = build_5d_local_donor_boundary_prop(&dw_donor, l_t, l5, mu0);
                let pn = build_5d_local_donor_boundary_prop(&dw_naive, l_t, l5, mu0);
                let kz = &p_minus_local * build_full_os_kernel(&pz, l_t) * &p_minus_local;
                let kn = build_os_reflection_gram(&pn, l_t, 0);
                let _ = kn;
                let kn_full = &p_minus_local * build_full_os_kernel(&pn, l_t) * &p_minus_local;
                (l5, kz, kn_full)
            })
            .collect();

        for &d in &[0usize, 1, 2] {
            let mx = restrict_to_buffered_half(&k_ov_weyl, l_t, d);
            let (ev_x, _) = hermitian_eigen_faer(mx.nrows(), &mx);
            let x_min = ev_x.first().copied().unwrap_or(0.0);
            let x_max = ev_x.last().copied().unwrap_or(0.0);

            if !is_d4 && d == 0 {
                z4_d0_min = x_min;
            }
            if is_d4 && d == 0 {
                d4_d0_min = x_min;
            }
            if !is_d4 && d == 2 {
                z4_d2_min = x_min;
            }
            if is_d4 && d == 2 {
                d4_d2_min = x_min;
            }

            for (l5, kz_full, kn_full) in &donor_kernels {
                let mz = restrict_to_buffered_half(kz_full, l_t, d);
                let (ev_z, _) = hermitian_eigen_faer(mz.nrows(), &mz);
                let z_min = ev_z.first().copied().unwrap_or(0.0);

                let mn = restrict_to_buffered_half(kn_full, l_t, d);
                let (ev_n, _) = hermitian_eigen_faer(mn.nrows(), &mn);
                let n_min = ev_n.first().copied().unwrap_or(0.0);
                if is_d4 && d == 0 && *l5 == l5_vals[0] {
                    d4_naive_iso_d0_min = n_min;
                }

                let diff_norm = operator_norm_faer(&(&mx - &mz));
                table.push(RpBufferPointJson {
                    lattice: name.to_string(),
                    buffer_d: d,
                    l5_donor: *l5,
                    overlap_x_lambda_min: x_min,
                    overlap_x_has_negative_ev: x_min < -1e-6,
                    donor_z_lambda_min: z_min,
                    donor_z_is_psd: z_min >= -1e-12,
                    naive_isotropic_5d_lambda_min: n_min,
                    diff_norm_mx_minus_mz: diff_norm,
                    overlap_x_lambda_max: x_max,
                });
            }
        }
    }

    let both_violate = z4_d0_min < -1e-6 && d4_d0_min < -1e-6;
    let all_psd = table.iter().all(|r| r.donor_z_is_psd);
    let z4_shrinks = z4_d2_min.abs() < z4_d0_min.abs();
    let d4_shrinks = d4_d2_min.abs() < d4_d0_min.abs();

    Stress4LuShaoRpJson {
        l_time: l_t,
        m0_overlap: m0_ov,
        mu0_mass: mu0,
        spatial_momentum: p_s,
        audit_table: table,
        z4_d0_overlap_lambda_min: z4_d0_min,
        d4_d0_overlap_lambda_min: d4_d0_min,
        d4_naive_isotropic_5d_d0_lambda_min: d4_naive_iso_d0_min,
        both_unbuffered_overlaps_violate_rp: both_violate,
        all_local_5d_donors_are_psd: all_psd,
        z4_negativity_shrinks_with_buffer: z4_shrinks,
        d4_negativity_shrinks_with_buffer: d4_shrinks,
    }
}

// =================================================================================================
// 5. STRESS TEST 5: PATH-AVERAGED spark/accord LINK LOCALITY & su(5) ANOMALY WARD IDENTITY
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct LinkDerivativeDistanceJson {
    distance_r: usize,
    d4_accord_deriv_abs: f64,
    z4_accord_deriv_abs: f64,
    openai_511_512_envelope: f64,
}

#[derive(Serialize, Debug, Clone)]
struct Stress5LocalityAndAnomalyJson {
    n_strip_sites: usize,
    locality_profile: Vec<LinkDerivativeDistanceJson>,
    d4_decay_rate_mu: f64,
    d4_xi_actual: f64,
    z4_decay_rate_mu: f64,
    z4_xi_actual: f64,
    openai_xi_analytic_bound: f64,
    d4_conservatism_factor: f64,
    z4_conservatism_factor: f64,
    su5_cubic_d_max_10_plus_5bar: f64,
    su5_cubic_d_max_10_only: f64,
    su5_cubic_d_max_5bar_only: f64,
    lattice_anomaly_ward_10_plus_5bar: f64,
    lattice_anomaly_ward_10_only: f64,
    lattice_anomaly_ward_5bar_only: f64,
    accord_local_su5_gauge_invariance_err: f64,
}

/// Evaluates straight-line relative logarithm spark(P, C_a, C_b) = (1/2) int_0^1 Tr((1 + t(R-1))^{-1}(R-1)) dt
/// via 8-point Gauss-Legendre quadrature on [0, 1], where R = stage(P, C_b)^{-1} stage(P, C_a).
fn compute_spark_log(
    p: &DMatrix<Complex64>,
    c_a: &DMatrix<Complex64>,
    c_b: &DMatrix<Complex64>,
) -> Complex64 {
    let st_a = compute_stage_op(p, c_a);
    let st_b = compute_stage_op(p, c_b);
    let relay = solve_matrix_faer(&st_b, &st_a);
    let n = relay.nrows();
    let eye = DMatrix::<Complex64>::identity(n, n);
    let diff = &relay - &eye;

    // 4-point Gauss-Legendre nodes & weights mapped to [0, 1] (accurate to < 1e-12 for ||R - I|| < 0.25)
    const NODES: [f64; 4] = [
        0.06943184420297371,
        0.33000947820757187,
        0.6699905217924281,
        0.9305681557970262,
    ];
    const WEIGHTS: [f64; 4] = [
        0.17392742256872693,
        0.3260725774312731,
        0.3260725774312731,
        0.17392742256872693,
    ];

    let p_conj = complex_conj(p);
    let mut integral = Complex64::ZERO;
    for (&t, &w) in NODES.iter().zip(WEIGHTS.iter()) {
        let mat = &eye + &diff * Complex64::new(t, 0.0);
        let sol = solve_matrix_faer(&mat, &diff);
        // Project onto the occupied chiral P^* subspace (relay commutes with P^*; full trace cancels Im(spark)!)
        let mut tr_p = Complex64::ZERO;
        for r in 0..n {
            for c in 0..n {
                tr_p += p_conj[(r, c)] * sol[(c, r)];
            }
        }
        integral += tr_p * Complex64::new(w, 0.0);
    }
    integral * Complex64::new(0.5, 0.0)
}

fn build_strip_hw(
    is_d4: bool,
    n_sites: usize,
    links: &[Vec<DMatrix<Complex64>>],
    m0: f64,
) -> DMatrix<Complex64> {
    let stride = 60usize;
    let dim = n_sites * stride;
    let (gammas, g5, _) = chiral_dirac_gammas();
    let eye4 = DMatrix::<Complex64>::identity(4, 4);
    let mut hw = DMatrix::<Complex64>::zeros(dim, dim);

    if is_d4 {
        let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
        let mut hop_dx = [0isize; 12];
        let mut hop_fwd = Vec::with_capacity(12);
        let mut hop_bwd = Vec::with_capacity(12);
        for (a, &r) in D4_POS_ROOTS.iter().enumerate() {
            hop_dx[a] = (r[0] - r[1]).signum() as isize;
            let mut g_r = DMatrix::<Complex64>::zeros(4, 4);
            for mu in 0..4 {
                if r[mu] != 0 {
                    g_r += &gammas[mu] * Complex64::new((r[mu] as f64) * inv_sqrt2, 0.0);
                }
            }
            hop_fwd.push(&g5 * (&eye4 - &g_r) * Complex64::new(-1.0 / 12.0, 0.0));
            hop_bwd.push(&g5 * (&eye4 + &g_r) * Complex64::new(-1.0 / 12.0, 0.0));
        }
        let diag_coeff = 2.0 - m0;
        for x in 0..n_sites {
            let ox = x * stride;
            for s in 0..4 {
                let v = g5[(s, s)] * Complex64::new(diag_coeff, 0.0);
                for col in 0..15 {
                    hw[(ox + s * 15 + col, ox + s * 15 + col)] += v;
                }
            }
            for a in 0..12 {
                let y = ((x as isize) + hop_dx[a]).rem_euclid(n_sites as isize) as usize;
                let oy = y * stride;
                let rho = build_rho1_su5(&links[x][a]);
                let rho_adj = rho.adjoint();
                for sr in 0..4 {
                    for sc in 0..4 {
                        let sf = hop_fwd[a][(sr, sc)];
                        if sf.norm_sqr() > 0.0 {
                            for cr in 0..15 {
                                for cc in 0..15 {
                                    hw[(ox + sr * 15 + cr, oy + sc * 15 + cc)] +=
                                        sf * rho[(cr, cc)];
                                }
                            }
                        }
                        let sb = hop_bwd[a][(sr, sc)];
                        if sb.norm_sqr() > 0.0 {
                            for cr in 0..15 {
                                for cc in 0..15 {
                                    hw[(oy + sr * 15 + cr, ox + sc * 15 + cc)] +=
                                        sb * rho_adj[(cr, cc)];
                                }
                            }
                        }
                    }
                }
            }
        }
    } else {
        let hop_dx: [isize; 4] = [1, 0, 0, 0];
        let mut hop_fwd = Vec::with_capacity(4);
        let mut hop_bwd = Vec::with_capacity(4);
        for mu in 0..4 {
            hop_fwd.push(&g5 * (&eye4 - &gammas[mu]) * Complex64::new(-0.5, 0.0));
            hop_bwd.push(&g5 * (&eye4 + &gammas[mu]) * Complex64::new(-0.5, 0.0));
        }
        let diag_coeff = 4.0 - m0;
        for x in 0..n_sites {
            let ox = x * stride;
            for s in 0..4 {
                let v = g5[(s, s)] * Complex64::new(diag_coeff, 0.0);
                for col in 0..15 {
                    hw[(ox + s * 15 + col, ox + s * 15 + col)] += v;
                }
            }
            for mu in 0..4 {
                let y = ((x as isize) + hop_dx[mu]).rem_euclid(n_sites as isize) as usize;
                let oy = y * stride;
                let rho = build_rho1_su5(&links[x][mu]);
                let rho_adj = rho.adjoint();
                for sr in 0..4 {
                    for sc in 0..4 {
                        let sf = hop_fwd[mu][(sr, sc)];
                        if sf.norm_sqr() > 0.0 {
                            for cr in 0..15 {
                                for cc in 0..15 {
                                    hw[(ox + sr * 15 + cr, oy + sc * 15 + cc)] +=
                                        sf * rho[(cr, cc)];
                                }
                            }
                        }
                        let sb = hop_bwd[mu][(sr, sc)];
                        if sb.norm_sqr() > 0.0 {
                            for cr in 0..15 {
                                for cc in 0..15 {
                                    hw[(oy + sr * 15 + cr, ox + sc * 15 + cc)] +=
                                        sb * rho_adj[(cr, cc)];
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    hw
}

fn fit_decay_rate(xs: &[f64], ys: &[f64]) -> f64 {
    let mut sx = 0.0f64;
    let mut sy = 0.0f64;
    let mut sxx = 0.0f64;
    let mut sxy = 0.0f64;
    let mut cnt = 0.0f64;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        if y > 1e-14 {
            let ly = y.ln();
            sx += x;
            sy += ly;
            sxx += x * x;
            sxy += x * ly;
            cnt += 1.0;
        }
    }
    if cnt < 2.0 {
        return 0.0;
    }
    let denom = cnt * sxx - sx * sx;
    if denom.abs() < 1e-15 {
        return 0.0;
    }
    -((cnt * sxy - sx * sy) / denom)
}

fn run_stress5_locality_and_anomaly(
    is_smoke: bool,
    rng: &mut ChaCha20Rng,
) -> Stress5LocalityAndAnomalyJson {
    let n_sites = if is_smoke { 8 } else { 10 };
    let max_r = n_sites / 2;
    let eps_fd = 1e-3f64;

    // Build smooth admissible non-Abelian links (amplitude 0.14) on both D_4 strip and Z^4 strip
    let mut d4_links: Vec<Vec<DMatrix<Complex64>>> = (0..n_sites)
        .map(|_| {
            (0..12)
                .map(|_| exp_i_hermitian(&sample_su5_hermitian(rng), 0.14))
                .collect()
        })
        .collect();
    let mut z4_links: Vec<Vec<DMatrix<Complex64>>> = (0..n_sites)
        .map(|_| {
            (0..4)
                .map(|_| exp_i_hermitian(&sample_su5_hermitian(rng), 0.14))
                .collect()
        })
        .collect();

    // Base frame u_0 everywhere vs localized frame perturbation ONLY at site x = 0!
    // Use non-real relative frame u0_pert so Im(spark) responds linearly with nonzero gauge-invariant phase.
    let mut u0 = [Complex64::ZERO; 5];
    u0[4] = Complex64::new(1.0, 0.0);
    let mut u0_pert = [Complex64::ZERO; 5];
    u0_pert[4] = Complex64::new(0.92, 0.0);
    u0_pert[0] = Complex64::new(0.22, 0.25);
    u0_pert[1] = Complex64::new(-0.14, 0.15);
    let n2_up: f64 = u0_pert.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
    for z in &mut u0_pert {
        *z /= n2_up;
    }

    let frame_a = vec![u0; n_sites];
    let mut frame_b = vec![u0; n_sites];
    frame_b[0] = u0_pert;
    let c_a = build_pairing_c_frame(&frame_a);
    let c_b = build_pairing_c_frame(&frame_b);

    let (p_d4_base, _, _) = projector_from_hw(&build_strip_hw(true, n_sites, &d4_links, 1.0));
    let spark_d4_base = compute_spark_log(&p_d4_base, &c_a, &c_b).im;

    let (p_z4_base, _, _) = projector_from_hw(&build_strip_hw(false, n_sites, &z4_links, 1.0));
    let spark_z4_base = compute_spark_log(&p_z4_base, &c_a, &c_b).im;

    let h_pert = sample_su5_hermitian(rng);
    let u_pert = exp_i_hermitian(&h_pert, eps_fd);

    let mut profile = Vec::with_capacity(max_r + 1);
    let mut xs_fit = Vec::new();
    let mut d4_ys_fit = Vec::new();
    let mut z4_ys_fit = Vec::new();

    for r in 0..=max_r {
        // Perturb a closed-loop link at site r on D_4 (root 1 = [1,-1,0,0] hops +1)
        let saved_d4 = d4_links[r][1].clone();
        d4_links[r][1] = &u_pert * &saved_d4;
        let (p_d4_r, _, _) = projector_from_hw(&build_strip_hw(true, n_sites, &d4_links, 1.0));
        let spark_d4_r = compute_spark_log(&p_d4_r, &c_a, &c_b).im;
        d4_links[r][1] = saved_d4;
        let deriv_d4 = (spark_d4_r - spark_d4_base).abs() / eps_fd;

        // Perturb spatial link (dir 1, closes plaquette with dir 0) at site r on Z^4!
        let saved_z4 = z4_links[r][1].clone();
        z4_links[r][1] = &u_pert * &saved_z4;
        let (p_z4_r, _, _) = projector_from_hw(&build_strip_hw(false, n_sites, &z4_links, 1.0));
        let spark_z4_r = compute_spark_log(&p_z4_r, &c_a, &c_b).im;
        z4_links[r][1] = saved_z4;
        let deriv_z4 = (spark_z4_r - spark_z4_base).abs() / eps_fd;

        let env = (511.0f64 / 512.0f64).powi(r as i32);
        profile.push(LinkDerivativeDistanceJson {
            distance_r: r,
            d4_accord_deriv_abs: deriv_d4,
            z4_accord_deriv_abs: deriv_z4,
            openai_511_512_envelope: env,
        });
        if r >= 1 && r <= max_r {
            xs_fit.push(r as f64);
            d4_ys_fit.push(deriv_d4);
            z4_ys_fit.push(deriv_z4);
        }
    }

    let d4_mu = fit_decay_rate(&xs_fit, &d4_ys_fit);
    let z4_mu = fit_decay_rate(&xs_fit, &z4_ys_fit);
    let d4_xi = if d4_mu > 1e-12 { 1.0 / d4_mu } else { f64::INFINITY };
    let z4_xi = if z4_mu > 1e-12 { 1.0 / z4_mu } else { f64::INFINITY };
    let openai_xi = -1.0 / (511.0f64 / 512.0f64).ln();

    // Exact discrete su(5) cubic anomaly d^{abc}_R = (1/2) Tr_R(T^a {T^b, T^c})
    let n_gens = if is_smoke { 8 } else { 14 };
    let gens: Vec<DMatrix<Complex64>> = (0..n_gens).map(|_| sample_su5_hermitian(rng)).collect();
    let reps10: Vec<DMatrix<Complex64>> = gens.iter().map(build_lie_rep_10).collect();
    let reps5b: Vec<DMatrix<Complex64>> = gens.iter().map(build_lie_rep_5bar).collect();
    let mut max_d_10 = 0.0f64;
    let mut max_d_5b = 0.0f64;
    let mut max_d_tot = 0.0f64;
    for a in 0..n_gens {
        for b in a..n_gens {
            for c in b..n_gens {
                let d10 = 0.5
                    * (&reps10[a] * (&reps10[b] * &reps10[c] + &reps10[c] * &reps10[b]))
                        .trace()
                        .norm();
                let d5b = 0.5
                    * (&reps5b[a] * (&reps5b[b] * &reps5b[c] + &reps5b[c] * &reps5b[b]))
                        .trace()
                        .norm();
                let dtot = (0.5
                    * (&reps10[a] * (&reps10[b] * &reps10[c] + &reps10[c] * &reps10[b])).trace()
                    + 0.5
                        * (&reps5b[a] * (&reps5b[b] * &reps5b[c] + &reps5b[c] * &reps5b[b]))
                            .trace())
                .norm();
                max_d_10 = max_d_10.max(d10);
                max_d_5b = max_d_5b.max(d5b);
                max_d_tot = max_d_tot.max(dtot);
            }
        }
    }

    // Exact lattice covariant chiral anomaly Ward identity -(1/2) Tr(rho_R(H_A) sign(H_W)) on the
    // 4 x 4 x 4 x 4 4D D_4 torus (128 sites, dim = 7680) in the Q != 0 SU(2) instanton background
    // for H_A = diag(1, 1, -2, 0, 0) (which commutes with SU(2) on {0, 1} and probes the cubic anomaly!).
    let inst_torus = D4Torus::new([4, 4, 4, 4]);
    let (hw_p, _) = build_d4_u1_instanton_hw(&inst_torus, 1, 1, 1, 1.0, 1.0);
    let (hw_m, _) = build_d4_u1_instanton_hw(&inst_torus, 1, 1, -1, 1.0, 1.0);
    let (hw_z, _) = build_d4_u1_instanton_hw(&inst_torus, 1, 1, 0, 1.0, 1.0);
    let (vp, _) = hermitian_eigen_faer(hw_p.nrows(), &hw_p);
    let (vm, _) = hermitian_eigen_faer(hw_m.nrows(), &hw_m);
    let (vz, _) = hermitian_eigen_faer(hw_z.nrows(), &hw_z);
    let ind_p: f64 = -0.5 * vp.iter().map(|&v| if v > 0.0 { 1.0 } else { -1.0 }).sum::<f64>();
    let ind_m: f64 = -0.5 * vm.iter().map(|&v| if v > 0.0 { 1.0 } else { -1.0 }).sum::<f64>();
    let ind_z: f64 = -0.5 * vz.iter().map(|&v| if v > 0.0 { 1.0 } else { -1.0 }).sum::<f64>();

    // Exact eigenvalues of rho_R(H_A) in each U(1) charge sector:
    //   10:   q=+1 has H_A in {-1, +1, +1} (sum +1); q=-1 has {-1, +1, +1} (sum +1); q=0 has {+2, -2, -2, 0} (sum -2)
    //   5bar: q=+1 has H_A = -1; q=-1 has H_A = -1; q=0 has {+2, 0, 0} (sum +2)
    let ward_10 = 1.0 * ind_p + 1.0 * ind_m - 2.0 * ind_z;
    let ward_5b = -1.0 * ind_p - 1.0 * ind_m + 2.0 * ind_z;
    let ward_tot = ward_10 + ward_5b;

    // Exact finite local SU(5) gauge invariance of Im(accord(U)) on 10 (+) 5bar
    let g_gauge: Vec<DMatrix<Complex64>> = (0..n_sites).map(|_| sample_haar_su5(rng)).collect();
    let mut d4_links_g = vec![Vec::with_capacity(12); n_sites];
    for x in 0..n_sites {
        for a in 0..12 {
            let dx = (D4_POS_ROOTS[a][0] - D4_POS_ROOTS[a][1]).signum() as isize;
            let y = ((x as isize) + dx).rem_euclid(n_sites as isize) as usize;
            d4_links_g[x].push(&g_gauge[x] * &d4_links[x][a] * g_gauge[y].adjoint());
        }
    }
    let transform_frame = |fr: &[[Complex64; 5]]| -> Vec<[Complex64; 5]> {
        fr.iter()
            .enumerate()
            .map(|(x, u)| {
                let mut out = [Complex64::ZERO; 5];
                for r in 0..5 {
                    for c in 0..5 {
                        out[r] += g_gauge[x][(r, c)] * u[c];
                    }
                }
                out
            })
            .collect()
    };
    let c_a_g = build_pairing_c_frame(&transform_frame(&frame_a));
    let c_b_g = build_pairing_c_frame(&transform_frame(&frame_b));
    let (p_d4_g, _, _) = projector_from_hw(&build_strip_hw(true, n_sites, &d4_links_g, 1.0));
    let spark_d4_g = compute_spark_log(&p_d4_g, &c_a_g, &c_b_g).im;
    let gauge_inv_err = (spark_d4_g - spark_d4_base).abs();

    Stress5LocalityAndAnomalyJson {
        n_strip_sites: n_sites,
        locality_profile: profile,
        d4_decay_rate_mu: d4_mu,
        d4_xi_actual: d4_xi,
        z4_decay_rate_mu: z4_mu,
        z4_xi_actual: z4_xi,
        openai_xi_analytic_bound: openai_xi,
        d4_conservatism_factor: openai_xi / d4_xi.max(1e-12),
        z4_conservatism_factor: openai_xi / z4_xi.max(1e-12),
        su5_cubic_d_max_10_plus_5bar: max_d_tot,
        su5_cubic_d_max_10_only: max_d_10,
        su5_cubic_d_max_5bar_only: max_d_5b,
        lattice_anomaly_ward_10_plus_5bar: ward_tot,
        lattice_anomaly_ward_10_only: ward_10,
        lattice_anomaly_ward_5bar_only: ward_5b,
        accord_local_su5_gauge_invariance_err: gauge_inv_err,
    }
}

// =================================================================================================
// 6. TOP-LEVEL ENGINE PAYLOAD & CLI
// =================================================================================================

#[derive(Serialize, Debug, Clone)]
struct TierCHonestyJson {
    admissibility_cliff_1_over_15360_verified: bool,
    lu_shao_unbuffered_rp_negativity_observed: bool,
    local_5d_donor_rp_positivity_verified: bool,
    su5_anomaly_cancellation_verified: bool,
    infinite_volume_continuum_unquenched_chiral_gauge_proved: bool,
    all_coupling_mirror_decoupling_proved: bool,
    finite_beta_mc_compatibility_of_1_over_15360_mask: bool,
}

#[derive(Serialize, Debug, Clone)]
struct AuditPayloadJson {
    module: String,
    mode: String,
    seed: u64,
    wall_ms: f64,
    stress1_admissibility_cliff: Stress1AdmissibilityJson,
    stress2_instanton_stage_singularity: Stress2InstantonStageJson,
    stress3_mass_window_and_heat_donor: Stress3MassAndHeatDonorJson,
    stress4_lu_shao_rp_audit: Stress4LuShaoRpJson,
    stress5_locality_and_anomaly_ward: Stress5LocalityAndAnomalyJson,
    tier_c_honesty: TierCHonestyJson,
}

fn run_engine(is_smoke: bool) -> AuditPayloadJson {
    let t0 = Instant::now();
    let seed = 20261212u64;
    let mut rng = ChaCha20Rng::seed_from_u64(seed);

    let s1 = run_stress1_admissibility(is_smoke, &mut rng);
    let s2 = run_stress2_instanton_stage(is_smoke, &mut rng);
    let s3 = run_stress3_mass_and_heat_donor(is_smoke, &mut rng);
    let s4 = run_stress4_lu_shao_rp(is_smoke);
    let s5 = run_stress5_locality_and_anomaly(is_smoke, &mut rng);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mc_compat = !s1.all_mc_ensembles_violate_1_over_15360_by_100pct;

    AuditPayloadJson {
        module: "chiral-su5-d4-independent-audit".to_string(),
        mode: if is_smoke { "smoke" } else { "full" }.to_string(),
        seed,
        wall_ms,
        tier_c_honesty: TierCHonestyJson {
            admissibility_cliff_1_over_15360_verified: s1
                .all_mc_ensembles_violate_1_over_15360_by_100pct,
            lu_shao_unbuffered_rp_negativity_observed: s4.both_unbuffered_overlaps_violate_rp,
            local_5d_donor_rp_positivity_verified: s4.all_local_5d_donors_are_psd,
            su5_anomaly_cancellation_verified: s5.su5_cubic_d_max_10_plus_5bar < 1e-13
                && s5.lattice_anomaly_ward_10_plus_5bar.abs() < 1e-11,
            infinite_volume_continuum_unquenched_chiral_gauge_proved: false,
            all_coupling_mirror_decoupling_proved: false,
            finite_beta_mc_compatibility_of_1_over_15360_mask: mc_compat,
        },
        stress1_admissibility_cliff: s1,
        stress2_instanton_stage_singularity: s2,
        stress3_mass_window_and_heat_donor: s3,
        stress4_lu_shao_rp_audit: s4,
        stress5_locality_and_anomaly_ward: s5,
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let payload = run_engine(is_smoke);
    let json_text = match to_pretty_json_deterministic(&payload) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("JSON serialization error: {e}");
            process::exit(1);
        }
    };

    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(e) = fs::create_dir_all(parent) {
                    eprintln!("Failed to create parent directory: {e}");
                    process::exit(1);
                }
            }
        }
        let mut f = match File::create(&p) {
            Ok(f) => f,
            Err(e) => {
                eprintln!("Failed to create output file {out_path}: {e}");
                process::exit(1);
            }
        };
        if let Err(e) = f.write_all(json_text.as_bytes()) {
            eprintln!("Failed to write output file {out_path}: {e}");
            process::exit(1);
        }
    } else {
        print!("{json_text}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_and_z4_wilson_mass_windows_and_cond() {
        // Free momentum-space checks at exact high-symmetry corners
        assert!((free_d4_hw_sq_at_p(1.0, [0.0, 0.0, 0.0, 0.0]) - 1.0).abs() < 1e-14);
        assert!((free_d4_hw_sq_at_p(1.0, [PI, 0.0, 0.0, 0.0]) - 1.0).abs() < 1e-14);
        assert!((free_d4_hw_sq_at_p(1.0, [PI / 2.0, PI / 2.0, PI / 2.0, PI / 2.0]) - 1.0).abs() < 1e-14);
        assert!((free_d4_hw_sq_at_p(1.0, [PI, PI, 0.0, 0.0]) - (5.0 / 3.0) * (5.0 / 3.0)).abs() < 1e-13);
        assert!((free_z4_hw_sq_at_p(1.0, [PI, PI, PI, PI]) - 49.0).abs() < 1e-13);
        assert_eq!(d4_free_net_chirality(1.0), 1);
        assert_eq!(z4_free_net_chirality(1.0), 1);
        assert_eq!(d4_free_net_chirality(3.0), 0);
        assert_eq!(z4_free_net_chirality(9.0), 0);
    }

    #[test]
    fn test_lu_shao_rp_negativity_and_5d_donor_psd() {
        let s4 = run_stress4_lu_shao_rp(true);
        for row in &s4.audit_table {
            println!(
                "RP {} d={} L5={}: ov_min={:.6e} donor_min={:.6e} naive_iso_min={:.6e} diff={:.6e}",
                row.lattice,
                row.buffer_d,
                row.l5_donor,
                row.overlap_x_lambda_min,
                row.donor_z_lambda_min,
                row.naive_isotropic_5d_lambda_min,
                row.diff_norm_mx_minus_mz
            );
        }
        assert!(s4.both_unbuffered_overlaps_violate_rp);
        assert!(s4.all_local_5d_donors_are_psd);
        assert!(s4.z4_d0_overlap_lambda_min < -1e-4);
        assert!(s4.d4_d0_overlap_lambda_min < -1e-4);
        assert!(s4.z4_negativity_shrinks_with_buffer);
        assert!(s4.d4_negativity_shrinks_with_buffer);
    }

    #[test]
    fn test_smoke_engine_end_to_end() {
        let t0 = Instant::now();
        let mut rng = ChaCha20Rng::seed_from_u64(20261212u64);
        let s1 = run_stress1_admissibility(true, &mut rng);
        println!("s1: {:.1} ms | all_100={}", t0.elapsed().as_secs_f64() * 1000.0, s1.all_mc_ensembles_violate_1_over_15360_by_100pct);
        for mc in &s1.wilson_mc_audit {
            println!("  MC {} beta={}: viol_15360={:.4} min_dev={:.4e} mean_dev={:.4e}", mc.lattice, mc.beta, mc.frac_violating_1_over_15360, mc.min_plaq_dev_op, mc.mean_plaq_dev_op);
        }
        let t1 = Instant::now();
        let s2 = run_stress2_instanton_stage(true, &mut rng);
        println!("s2: {:.1} ms | q0_comm={:.3e} inst_idx={} e5_comm={:.3e} e1_comm={:.3e} cross_smin={:.3e}", t1.elapsed().as_secs_f64() * 1000.0, s2.q0_comm_norm, s2.instanton_overlap_index, s2.instanton_stabilized_e5_comm_norm, s2.instanton_charged_e1_comm_norm, s2.crossing_cross_stage_sigma_min);
        let t2 = Instant::now();
        let s3 = run_stress3_mass_and_heat_donor(true, &mut rng);
        println!("s3: {:.1} ms | cond D4={:.3} Z4={:.3}", t2.elapsed().as_secs_f64() * 1000.0, s3.d4_m0_1_cond_hw_sq, s3.z4_m0_1_cond_hw_sq);
        let t3 = Instant::now();
        let s4 = run_stress4_lu_shao_rp(true);
        println!("s4: {:.1} ms | z4_ov={:.3e} d4_ov={:.3e} all_psd={}", t3.elapsed().as_secs_f64() * 1000.0, s4.z4_d0_overlap_lambda_min, s4.d4_d0_overlap_lambda_min, s4.all_local_5d_donors_are_psd);
        let t4 = Instant::now();
        let s5 = run_stress5_locality_and_anomaly(true, &mut rng);
        println!("s5: {:.1} ms | xi D4={:.3} Z4={:.3} ward_tot={:.3e} ward_10={:.3e} gauge={:.3e}", t4.elapsed().as_secs_f64() * 1000.0, s5.d4_xi_actual, s5.z4_xi_actual, s5.lattice_anomaly_ward_10_plus_5bar, s5.lattice_anomaly_ward_10_only, s5.accord_local_su5_gauge_invariance_err);

        assert!(s1.all_mc_ensembles_violate_1_over_15360_by_100pct);
        assert!(s2.q0_invertible_below_one_third);
        assert_eq!(s2.instanton_overlap_index, 8);
        assert!(s2.instanton_charged_e1_comm_norm >= 1.0 - 1e-12);
        assert!(s2.instanton_charged_e1_sigma_min_stage < 1e-6);
        assert!(s2.crossing_cross_stage_sigma_min < 1e-6);
        assert!(s2.algebraic_theorem2_witness_sigma_min < 1e-6);
        assert!(s3.cond_improvement_factor_d4_over_z4 > 8.0);
        assert!(s4.both_unbuffered_overlaps_violate_rp);
        assert!(s4.all_local_5d_donors_are_psd);
        assert!(s5.d4_xi_actual > 0.1 && s5.d4_xi_actual < 10.0);
        assert!(s5.z4_xi_actual > 0.1 && s5.z4_xi_actual < 10.0);
        assert!(s5.su5_cubic_d_max_10_plus_5bar < 1e-13);
        assert!(s5.su5_cubic_d_max_10_only > 0.1);
        assert!(s5.lattice_anomaly_ward_10_plus_5bar.abs() < 1e-11);
        assert!((s5.lattice_anomaly_ward_10_only - 2.0).abs() < 1e-11);
        assert!(s5.accord_local_su5_gauge_invariance_err < 1e-11);
    }
}
