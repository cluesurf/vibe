#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

const DIM: usize = 96;
const HALF: usize = 48;
const PI: f64 = std::f64::consts::PI;

// PDG 2026 reference constants (MS-bar at M_Z and pole masses)
const M_Z_GEV: f64 = 91.1876;
const M_T_POLE_GEV: f64 = 172.60;
const V_EW_GEV: f64 = 246.22;
const ALPHA_EM_INV_MZ_PDG: f64 = 127.951;
const SIN2_THETA_W_MZ_PDG: f64 = 0.23122;
const ALPHA_S_MZ_PDG: f64 = 0.1180;
const M_H_PDG_GEV: f64 = 125.20;
const Y_T_MT_PDG: f64 = 0.9350;
const LAMBDA_H_MT_PDG: f64 = 0.12928;

// PDG 2026 charged-lepton and quark mass ratios (reference for bare-24-cell falsification)
const RATIO_TAU_E_PDG: f64 = 3477.228;
const RATIO_MU_E_PDG: f64 = 206.768;
const RATIO_TOP_UP_MZ_PDG: f64 = 135_000.0;
const RATIO_BOT_DOWN_MZ_PDG: f64 = 1050.0;

#[derive(Clone, Copy, Debug, PartialEq)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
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
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

#[derive(Clone)]
struct Mat96 {
    data: Vec<C64>,
}

impl Mat96 {
    fn zero() -> Self {
        Self {
            data: vec![C64::ZERO; DIM * DIM],
        }
    }

    fn identity() -> Self {
        let mut m = Self::zero();
        for i in 0..DIM {
            m.set(i, i, C64::ONE);
        }
        m
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.data[r * DIM + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.data[r * DIM + c] = v;
    }

    #[inline]
    fn add_at(&mut self, r: usize, c: usize, v: C64) {
        let idx = r * DIM + c;
        self.data[idx] = self.data[idx].add(v);
    }

    fn dagger(&self) -> Self {
        let mut out = Self::zero();
        for r in 0..DIM {
            for c in 0..DIM {
                out.set(c, r, self.get(r, c).conj());
            }
        }
        out
    }

    fn transpose(&self) -> Self {
        let mut out = Self::zero();
        for r in 0..DIM {
            for c in 0..DIM {
                out.set(c, r, self.get(r, c));
            }
        }
        out
    }

    fn conj_entrywise(&self) -> Self {
        let mut out = Self::zero();
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].conj();
        }
        out
    }

    fn sub(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].sub(o.data[i]);
        }
        out
    }

    fn add(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].add(o.data[i]);
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for r in 0..DIM {
            let row_off = r * DIM;
            for k in 0..DIM {
                let a = self.data[row_off + k];
                if a.re == 0.0 && a.im == 0.0 {
                    continue;
                }
                let k_off = k * DIM;
                for c in 0..DIM {
                    let b = o.data[k_off + c];
                    if b.re == 0.0 && b.im == 0.0 {
                        continue;
                    }
                    out.data[row_off + c] = out.data[row_off + c].add(a.mul(b));
                }
            }
        }
        out
    }

    fn comm(&self, o: &Self) -> Self {
        self.mul(o).sub(&o.mul(self))
    }

    fn anticomm(&self, o: &Self) -> Self {
        self.mul(o).add(&o.mul(self))
    }

    fn trace(&self) -> C64 {
        let mut acc = C64::ZERO;
        for i in 0..DIM {
            acc = acc.add(self.get(i, i));
        }
        acc
    }

    fn frob_norm(&self) -> f64 {
        let mut acc = 0.0;
        for v in &self.data {
            acc += v.norm_sq();
        }
        acc.sqrt()
    }

    /// Charge-conjugation swap C M C where C swaps 0..48 <-> 48..96.
    fn swap_conjugate(&self) -> Self {
        let mut out = Self::zero();
        for r in 0..DIM {
            let rr = (r + HALF) % DIM;
            for c in 0..DIM {
                let cc = (c + HALF) % DIM;
                out.set(rr, cc, self.get(r, c));
            }
        }
        out
    }

    /// J_F X J_F^{-1} = C conj(X) C for J_F = C o K.
    fn j_conj(&self) -> Self {
        self.conj_entrywise().swap_conjugate()
    }

    /// Opposite-algebra action b^o = J_F pi(b)^dag J_F^{-1} = C pi(b)^T C.
    fn opposite(&self) -> Self {
        self.transpose().swap_conjugate()
    }

    fn to_sparse(&self) -> Vec<(usize, usize, C64)> {
        let mut entries = Vec::new();
        for r in 0..DIM {
            for c in 0..DIM {
                let v = self.get(r, c);
                if v.norm_sq() > 0.0 {
                    entries.push((r, c, v));
                }
            }
        }
        entries
    }
}

/// Fast commutator [A, S] where S is given as sparse nonzero triples.
fn comm_dense_sparse(a: &Mat96, s: &[(usize, usize, C64)]) -> Mat96 {
    let mut out = Mat96::zero();
    // + A * S
    for &(k, c, sv) in s {
        for r in 0..DIM {
            let av = a.get(r, k);
            if av.re != 0.0 || av.im != 0.0 {
                out.add_at(r, c, av.mul(sv));
            }
        }
    }
    // - S * A
    for &(r, k, sv) in s {
        for c in 0..DIM {
            let av = a.get(k, c);
            if av.re != 0.0 || av.im != 0.0 {
                let prod = sv.mul(av);
                out.add_at(r, c, C64::new(-prod.re, -prod.im));
            }
        }
    }
    out
}

#[inline]
fn idx_p(g: usize, ew: usize, c: usize) -> usize {
    16 * g + 4 * ew + c
}

#[inline]
fn idx_pbar(g: usize, ew: usize, c: usize) -> usize {
    HALF + 16 * g + 4 * ew + c
}

type Mat3 = [[C64; 3]; 3];

fn mat3_zero() -> Mat3 {
    [[C64::ZERO; 3]; 3]
}

fn mat3_diag(d0: f64, d1: f64, d2: f64) -> Mat3 {
    let mut m = mat3_zero();
    m[0][0] = C64::new(d0, 0.0);
    m[1][1] = C64::new(d1, 0.0);
    m[2][2] = C64::new(d2, 0.0);
    m
}

fn mat3_dag_mul(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut out = mat3_zero();
    for i in 0..3 {
        for j in 0..3 {
            let mut acc = C64::ZERO;
            for k in 0..3 {
                acc = acc.add(a[k][i].conj().mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat3_mul(a: &Mat3, b: &Mat3) -> Mat3 {
    let mut out = mat3_zero();
    for i in 0..3 {
        for j in 0..3 {
            let mut acc = C64::ZERO;
            for k in 0..3 {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat3_trace_re(a: &Mat3) -> f64 {
    a[0][0].re + a[1][1].re + a[2][2].re
}

struct YukawaPack {
    y_nu: Mat3,
    y_e: Mat3,
    y_u: Mat3,
    y_d: Mat3,
    y_r: Mat3, // complex symmetric: y_r[i][j] == y_r[j][i]
}

struct SpectralMoments {
    a: f64,
    b: f64,
    c: f64,
    d: f64,
    e: f64,
    b_over_a2: f64,
    d_over_c2: f64,
    e_over_ac: f64,
    tr_df2_matrix: f64,
    tr_df2_formula: f64,
    tr_df2_err: f64,
    tr_df4_matrix: f64,
    tr_df4_formula: f64,
    tr_df4_err: f64,
}

fn build_gamma_f() -> Mat96 {
    let mut g_mat = Mat96::zero();
    for g in 0..3 {
        for ew in 0..4 {
            let sign_p = if ew < 2 { -1.0 } else { 1.0 }; // R = -1, L = +1 on H_P
            for c in 0..4 {
                g_mat.set(idx_p(g, ew, c), idx_p(g, ew, c), C64::new(sign_p, 0.0));
                g_mat.set(
                    idx_pbar(g, ew, c),
                    idx_pbar(g, ew, c),
                    C64::new(-sign_p, 0.0),
                );
            }
        }
    }
    g_mat
}

fn build_dirac_f(pack: &YukawaPack) -> Mat96 {
    let mut d = Mat96::zero();
    for g1 in 0..3 {
        for g2 in 0..3 {
            // Color 0: leptons (nu, e)
            let v_nu = pack.y_nu[g1][g2];
            let v_e = pack.y_e[g1][g2];
            // Particle S: L <- R is Y, R <- L is Y^dag
            d.set(idx_p(g1, 2, 0), idx_p(g2, 0, 0), v_nu);
            d.set(idx_p(g2, 0, 0), idx_p(g1, 2, 0), v_nu.conj());
            d.set(idx_p(g1, 3, 0), idx_p(g2, 1, 0), v_e);
            d.set(idx_p(g2, 1, 0), idx_p(g1, 3, 0), v_e.conj());

            // Antiparticle bar(S)
            d.set(idx_pbar(g1, 2, 0), idx_pbar(g2, 0, 0), v_nu.conj());
            d.set(idx_pbar(g2, 0, 0), idx_pbar(g1, 2, 0), v_nu);
            d.set(idx_pbar(g1, 3, 0), idx_pbar(g2, 1, 0), v_e.conj());
            d.set(idx_pbar(g2, 1, 0), idx_pbar(g1, 3, 0), v_e);

            // Colors 1, 2, 3: quarks (u, d)
            let v_u = pack.y_u[g1][g2];
            let v_d = pack.y_d[g1][g2];
            for c in 1..4 {
                d.set(idx_p(g1, 2, c), idx_p(g2, 0, c), v_u);
                d.set(idx_p(g2, 0, c), idx_p(g1, 2, c), v_u.conj());
                d.set(idx_p(g1, 3, c), idx_p(g2, 1, c), v_d);
                d.set(idx_p(g2, 1, c), idx_p(g1, 3, c), v_d.conj());

                d.set(idx_pbar(g1, 2, c), idx_pbar(g2, 0, c), v_u.conj());
                d.set(idx_pbar(g2, 0, c), idx_pbar(g1, 2, c), v_u);
                d.set(idx_pbar(g1, 3, c), idx_pbar(g2, 1, c), v_d.conj());
                d.set(idx_pbar(g2, 1, c), idx_pbar(g1, 3, c), v_d);
            }

            // Majorana block T: nu_R (ew=0, c=0) -> nu_R_bar (ew=0, c=0)
            let v_r = pack.y_r[g1][g2];
            d.set(idx_pbar(g1, 0, 0), idx_p(g2, 0, 0), v_r);
            d.set(idx_p(g2, 0, 0), idx_pbar(g1, 0, 0), v_r.conj());
        }
    }
    d
}

fn compute_spectral_moments(pack: &YukawaPack, d_f: &Mat96) -> SpectralMoments {
    let nu2 = mat3_dag_mul(&pack.y_nu, &pack.y_nu);
    let e2 = mat3_dag_mul(&pack.y_e, &pack.y_e);
    let u2 = mat3_dag_mul(&pack.y_u, &pack.y_u);
    let d2 = mat3_dag_mul(&pack.y_d, &pack.y_d);
    let r2 = mat3_dag_mul(&pack.y_r, &pack.y_r);

    let a = mat3_trace_re(&nu2)
        + mat3_trace_re(&e2)
        + 3.0 * mat3_trace_re(&u2)
        + 3.0 * mat3_trace_re(&d2);
    let b = mat3_trace_re(&mat3_mul(&nu2, &nu2))
        + mat3_trace_re(&mat3_mul(&e2, &e2))
        + 3.0 * mat3_trace_re(&mat3_mul(&u2, &u2))
        + 3.0 * mat3_trace_re(&mat3_mul(&d2, &d2));
    let c = mat3_trace_re(&r2);
    let d = mat3_trace_re(&mat3_mul(&r2, &r2));
    let e = mat3_trace_re(&mat3_mul(&r2, &nu2));

    let df2 = d_f.mul(d_f);
    let df4 = df2.mul(&df2);
    let tr_df2_matrix = df2.trace().re;
    let tr_df4_matrix = df4.trace().re;
    let tr_df2_formula = 4.0 * a + 2.0 * c;
    let tr_df4_formula = 4.0 * b + 2.0 * d + 8.0 * e;

    SpectralMoments {
        a,
        b,
        c,
        d,
        e,
        b_over_a2: b / (a * a),
        d_over_c2: if c > 0.0 { d / (c * c) } else { 0.0 },
        e_over_ac: if c > 0.0 { e / (a * c) } else { 0.0 },
        tr_df2_matrix,
        tr_df2_formula,
        tr_df2_err: (tr_df2_matrix - tr_df2_formula).abs(),
        tr_df4_matrix,
        tr_df4_formula,
        tr_df4_err: (tr_df4_matrix - tr_df4_formula).abs(),
    }
}

/// Representation of Pati-Salam algebra A_PS = H_R (+) H_L (+) M_4(C) on H_F (dim 96).
fn pi_ps(q_r: [[C64; 2]; 2], q_l: [[C64; 2]; 2], m4: [[C64; 4]; 4]) -> Mat96 {
    let mut m = Mat96::zero();
    for g in 0..3 {
        for c in 0..4 {
            for r in 0..2 {
                for k in 0..2 {
                    m.set(idx_p(g, r, c), idx_p(g, k, c), q_r[r][k]);
                    m.set(idx_p(g, 2 + r, c), idx_p(g, 2 + k, c), q_l[r][k]);
                }
            }
        }
        for ew in 0..4 {
            for r in 0..4 {
                for k in 0..4 {
                    m.set(idx_pbar(g, ew, r), idx_pbar(g, ew, k), m4[r][k]);
                }
            }
        }
    }
    m
}

/// Representation of Standard Model algebra A_SM = C (+) H (+) M_3(C) on H_F (dim 96).
fn pi_sm(lambda: C64, q_l: [[C64; 2]; 2], m3: [[C64; 3]; 3]) -> Mat96 {
    let q_r = [[lambda, C64::ZERO], [C64::ZERO, lambda.conj()]];
    let mut m4 = [[C64::ZERO; 4]; 4];
    m4[0][0] = lambda;
    for r in 0..3 {
        for k in 0..3 {
            m4[1 + r][1 + k] = m3[r][k];
        }
    }
    pi_ps(q_r, q_l, m4)
}

fn quat_basis() -> [[[C64; 2]; 2]; 4] {
    [
        [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]], // 1
        [[C64::I, C64::ZERO], [C64::ZERO, C64::new(0.0, -1.0)]], // i
        [[C64::ZERO, C64::ONE], [C64::new(-1.0, 0.0), C64::ZERO]], // j
        [[C64::ZERO, C64::I], [C64::I, C64::ZERO]],     // k
    ]
}

fn build_ps_generators() -> Vec<(String, Mat96)> {
    let z2 = [[C64::ZERO; 2]; 2];
    let z4 = [[C64::ZERO; 4]; 4];
    let qb = quat_basis();
    let qnames = ["1", "i", "j", "k"];
    let mut gens = Vec::with_capacity(40);
    for (idx, q) in qb.iter().enumerate() {
        gens.push((format!("H_R({})", qnames[idx]), pi_ps(*q, z2, z4)));
    }
    for (idx, q) in qb.iter().enumerate() {
        gens.push((format!("H_L({})", qnames[idx]), pi_ps(z2, *q, z4)));
    }
    for r in 0..4 {
        for c in 0..4 {
            let mut m4_re = z4;
            m4_re[r][c] = C64::ONE;
            gens.push((format!("M4_re({},{})", r, c), pi_ps(z2, z2, m4_re)));
            let mut m4_im = z4;
            m4_im[r][c] = C64::I;
            gens.push((format!("M4_im({},{})", r, c), pi_ps(z2, z2, m4_im)));
        }
    }
    gens
}

fn build_sm_generators() -> Vec<(String, Mat96)> {
    let z2 = [[C64::ZERO; 2]; 2];
    let z3 = [[C64::ZERO; 3]; 3];
    let qb = quat_basis();
    let qnames = ["1", "i", "j", "k"];
    let mut gens = Vec::with_capacity(24);
    gens.push(("C(1)".to_string(), pi_sm(C64::ONE, z2, z3)));
    gens.push(("C(i)".to_string(), pi_sm(C64::I, z2, z3)));
    for (idx, q) in qb.iter().enumerate() {
        gens.push((format!("H_L({})", qnames[idx]), pi_sm(C64::ZERO, *q, z3)));
    }
    for r in 0..3 {
        for c in 0..3 {
            let mut m3_re = z3;
            m3_re[r][c] = C64::ONE;
            gens.push((format!("M3_re({},{})", r, c), pi_sm(C64::ZERO, z2, m3_re)));
            let mut m3_im = z3;
            m3_im[r][c] = C64::I;
            gens.push((format!("M3_im({},{})", r, c), pi_sm(C64::ZERO, z2, m3_im)));
        }
    }
    gens
}

struct AlgebraAudit {
    generator_count: usize,
    pair_count: usize,
    max_grading_comm: f64,
    max_order_zero: f64,
    max_order_one: f64,
    order_one_violations: usize,
}

fn audit_algebra(gens: &[(String, Mat96)], gamma_f: &Mat96, d_f: &Mat96) -> AlgebraAudit {
    let n = gens.len();
    let opp_sparse: Vec<Vec<(usize, usize, C64)>> =
        gens.iter().map(|(_, m)| m.opposite().to_sparse()).collect();
    let gen_sparse: Vec<Vec<(usize, usize, C64)>> =
        gens.iter().map(|(_, m)| m.to_sparse()).collect();

    let mut max_grading_comm = 0.0f64;
    let mut max_order_zero = 0.0f64;
    let mut max_order_one = 0.0f64;
    let mut order_one_violations = 0usize;

    for i in 0..n {
        let gc = comm_dense_sparse(gamma_f, &gen_sparse[i]).frob_norm();
        if gc > max_grading_comm {
            max_grading_comm = gc;
        }
        let da = comm_dense_sparse(d_f, &gen_sparse[i]);
        for j in 0..n {
            let o0 = comm_dense_sparse(&gens[i].1, &opp_sparse[j]).frob_norm();
            if o0 > max_order_zero {
                max_order_zero = o0;
            }
            let o1 = comm_dense_sparse(&da, &opp_sparse[j]).frob_norm();
            if o1 > max_order_one {
                max_order_one = o1;
            }
            if o1 > 1e-10 {
                order_one_violations += 1;
            }
        }
    }

    AlgebraAudit {
        generator_count: n,
        pair_count: n * n,
        max_grading_comm,
        max_order_zero,
        max_order_one,
        order_one_violations,
    }
}

/// 24-cell unit Hurwitz quaternions (binary tetrahedral group 2T = SL(2, 3), order 24).
struct Cell24Geometry {
    vertex_count: usize,
    edge_count: usize,
    degree_min: usize,
    degree_max: usize,
    group_2t_closed: bool,
    tr_a1: f64,
    tr_a2: f64,
    tr_a3: f64,
    tr_a4: f64,
    eigenvalues_sorted: Vec<f64>,
    coset_quotient_3x3: [[f64; 3]; 3],
    bare_2t_singular_values: [f64; 3],
    zeta9_twist_singular_values: [f64; 3],
    q4_half_int_edges: usize,
}

fn qmul(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    // Represented as doubled coordinates (2*w, 2*x, 2*y, 2*z), so product divides by 2.
    let w = (a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3]) / 2;
    let x = (a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2]) / 2;
    let y = (a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1]) / 2;
    let z = (a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]) / 2;
    [w, x, y, z]
}

fn build_24cell_geometry() -> Cell24Geometry {
    let mut verts: Vec<[i32; 4]> = Vec::with_capacity(24);
    // 8 axial vertices (+-2, 0, 0, 0) permutations = Q_8 (coset 0)
    for axis in 0..4 {
        for &sgn in &[2, -2] {
            let mut v = [0; 4];
            v[axis] = sgn;
            verts.push(v);
        }
    }
    // 16 half-integer vertices (+-1, +-1, +-1, +-1) split by sign parity into coset 1 (even # of -1) and coset 2 (odd # of -1)
    let mut even_v = Vec::new();
    let mut odd_v = Vec::new();
    for mask in 0u32..16 {
        let mut v = [0; 4];
        let mut negs = 0u32;
        for k in 0..4 {
            if ((mask >> k) & 1) == 1 {
                v[k] = -1;
                negs += 1;
            } else {
                v[k] = 1;
            }
        }
        if negs % 2 == 0 {
            even_v.push(v);
        } else {
            odd_v.push(v);
        }
    }
    verts.extend(even_v);
    verts.extend(odd_v);
    assert_eq!(verts.len(), 24);

    // Verify 2T group closure under quaternion multiplication
    let mut group_2t_closed = true;
    for &a in &verts {
        for &b in &verts {
            let p = qmul(a, b);
            if !verts.contains(&p) {
                group_2t_closed = false;
            }
        }
    }

    // Adjacency matrix A_24: u . v = 1/2 in unit coords <=> u_2 . v_2 = 2 in doubled coords
    let mut adj = [[0.0f64; 24]; 24];
    let mut degs = [0usize; 24];
    let mut edge_double = 0usize;
    let mut q4_half_double = 0usize;
    for i in 0..24 {
        for j in 0..24 {
            let dot2: i32 = (0..4).map(|k| verts[i][k] * verts[j][k]).sum();
            if dot2 == 2 {
                adj[i][j] = 1.0;
                degs[i] += 1;
                edge_double += 1;
                if i >= 8 && j >= 8 {
                    q4_half_double += 1;
                }
            }
        }
    }

    // Exact power traces Tr(A^k) for k = 1..4
    let mat24_mul = |x: &[[f64; 24]; 24], y: &[[f64; 24]; 24]| -> [[f64; 24]; 24] {
        let mut out = [[0.0; 24]; 24];
        for r in 0..24 {
            for k in 0..24 {
                let xrk = x[r][k];
                if xrk == 0.0 {
                    continue;
                }
                for c in 0..24 {
                    out[r][c] += xrk * y[k][c];
                }
            }
        }
        out
    };
    let a2 = mat24_mul(&adj, &adj);
    let a3 = mat24_mul(&a2, &adj);
    let a4 = mat24_mul(&a2, &a2);
    let tr_a1: f64 = (0..24).map(|i| adj[i][i]).sum();
    let tr_a2: f64 = (0..24).map(|i| a2[i][i]).sum();
    let tr_a3: f64 = (0..24).map(|i| a3[i][i]).sum();
    let tr_a4: f64 = (0..24).map(|i| a4[i][i]).sum();

    // Cyclic Jacobi symmetric eigensolver for A_24
    let mut m = adj;
    for _sweep in 0..40 {
        let mut max_off = 0.0f64;
        for p in 0..24 {
            for q in (p + 1)..24 {
                let apq = m[p][q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-15 {
                    continue;
                }
                let app = m[p][p];
                let aqq = m[q][q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                for i in 0..24 {
                    if i != p && i != q {
                        let mip = m[i][p];
                        let miq = m[i][q];
                        m[i][p] = c * mip - s * miq;
                        m[p][i] = m[i][p];
                        m[i][q] = s * mip + c * miq;
                        m[q][i] = m[i][q];
                    }
                }
                m[p][p] = c * c * app - 2.0 * s * c * apq + s * s * aqq;
                m[q][q] = s * s * app + 2.0 * s * c * apq + c * c * aqq;
                m[p][q] = 0.0;
                m[q][p] = 0.0;
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    let mut evals: Vec<f64> = (0..24).map(|i| m[i][i]).collect();
    evals.sort_by(|a, b| b.total_cmp(a));

    // Q_8 coset quotient 3x3 matrix (each coset has 8 vertices)
    let mut quotient = [[0.0f64; 3]; 3];
    for c1 in 0..3 {
        for c2 in 0..3 {
            let mut sum = 0.0;
            for i in (8 * c1)..(8 * (c1 + 1)) {
                for j in (8 * c2)..(8 * (c2 + 1)) {
                    sum += adj[i][j];
                }
            }
            quotient[c1][c2] = sum / 8.0;
        }
    }

    // Bare 2T coset quotient singular values: M_2T = 4*(J_3 - I_3) -> eigenvalues {+8, -4, -4}
    let bare_2t_singular_values = [8.0, 4.0, 4.0];

    // Canonical Z[zeta_9] phase-twisted Hermitian triality circulant H(2*pi/9):
    // eigenvalues = 2 cos(2pi/9 + 2pi k / 3) for k = 0, 1, 2
    let theta = 2.0 * PI / 9.0;
    let mut z9_sv = [
        (2.0 * theta.cos()).abs(),
        (2.0 * (theta + 2.0 * PI / 3.0).cos()).abs(),
        (2.0 * (theta + 4.0 * PI / 3.0).cos()).abs(),
    ];
    z9_sv.sort_by(|a, b| b.total_cmp(a));

    Cell24Geometry {
        vertex_count: 24,
        edge_count: edge_double / 2,
        degree_min: *degs.iter().min().unwrap(),
        degree_max: *degs.iter().max().unwrap(),
        group_2t_closed,
        tr_a1,
        tr_a2,
        tr_a3,
        tr_a4,
        eigenvalues_sorted: evals,
        coset_quotient_3x3: quotient,
        bare_2t_singular_values,
        zeta9_twist_singular_values: z9_sv,
        q4_half_int_edges: q4_half_double / 2,
    }
}

/// Build the bare unweighted 24-cell induced Q_4 adjacency Dirac operator on H_F (dim 96).
/// Canonical bijection between the 16 half-integer vertices b = (b0,b1,b2,b3) in {0,1}^4 and
/// 1-generation particle states (ew = 2*chi + ud, color = 2*b2 + b3):
///   b1 = ud, b2 = color >> 1, b3 = color & 1, b0 = chi ^ b1 ^ b2 ^ b3 (so popcount(b)%2 == chi).
/// Flipping b0 or b1 preserves color (EW Higgs doublet edges); flipping b2 or b3 mixes lepton/quark colors!
fn build_d24_bare(keep_only_order_one_edges: bool) -> Mat96 {
    let mut d = Mat96::zero();
    for g in 0..3 {
        for b in 0usize..16 {
            let b0 = (b >> 3) & 1;
            let b1 = (b >> 2) & 1;
            let b2 = (b >> 1) & 1;
            let b3 = b & 1;
            let chi = b0 ^ b1 ^ b2 ^ b3;
            let ew = 2 * chi + b1;
            let col = 2 * b2 + b3;
            let p_idx = idx_p(g, ew, col);
            let pb_idx = idx_pbar(g, ew, col);

            for bit in 0usize..4 {
                // bit=3 flips b0 (neutral Higgs); bit=2 flips b1 (charged Higgs);
                // bit=1 flips b2 (leptoquark); bit=0 flips b3 (leptoquark)
                if keep_only_order_one_edges && bit < 2 {
                    continue;
                }
                let nb = b ^ (1 << bit);
                let nb0 = (nb >> 3) & 1;
                let nb1 = (nb >> 2) & 1;
                let nb2 = (nb >> 1) & 1;
                let nb3 = nb & 1;
                let nchi = nb0 ^ nb1 ^ nb2 ^ nb3;
                let new_ew = 2 * nchi + nb1;
                let new_col = 2 * nb2 + nb3;
                let np_idx = idx_p(g, new_ew, new_col);
                let npb_idx = idx_pbar(g, new_ew, new_col);

                d.set(p_idx, np_idx, C64::ONE);
                d.set(pb_idx, npb_idx, C64::ONE);
            }
        }
    }
    d
}

struct GaugeTraceAudit {
    tr_y2_one_gen_p: f64,
    tr_t3l2_one_gen_p: f64,
    tr_t3c2_one_gen_p: f64,
    tr_q2_one_gen_p: f64,
    tr_t3l_y_one_gen_p: f64,
    tr_y2_full_96: f64,
    tr_t3l2_full_96: f64,
    tr_t3c2_full_96: f64,
    tr_q2_full_96: f64,
    sin2_theta_w_gut: f64,
    g1_gut_norm_sq_factor: f64,
    anomaly_tr_y: f64,
    anomaly_tr_y3: f64,
    anomaly_tr_t3l2_y: f64,
    anomaly_tr_t3c2_y: f64,
}

fn build_gauge_traces() -> GaugeTraceAudit {
    // Explicit 96x96 diagonal gauge generators derived from unimodular Ad(u) = pi(u) J_F pi(u) J_F^{-1}
    let mut y_mat = Mat96::zero();
    let mut t3l_mat = Mat96::zero();
    let mut t3c_mat = Mat96::zero();
    let mut q_mat = Mat96::zero();

    // Per-state charges on H_P^{(1)}: ew in {0:R_up, 1:R_dn, 2:L_up, 3:L_dn}, c in {0:lep, 1:r, 2:g, 3:b}
    let y_charge = |ew: usize, c: usize| -> f64 {
        let q_r_part = match ew {
            0 => 0.5,
            1 => -0.5,
            _ => 0.0,
        };
        let b_minus_l_half = if c == 0 { -0.5 } else { 1.0 / 6.0 };
        q_r_part + b_minus_l_half
    };
    let t3l_charge = |ew: usize| -> f64 {
        match ew {
            2 => 0.5,
            3 => -0.5,
            _ => 0.0,
        }
    };
    let t3c_charge = |c: usize| -> f64 {
        match c {
            1 => 0.5,
            2 => -0.5,
            _ => 0.0,
        }
    };

    for g in 0..3 {
        for ew in 0..4 {
            for c in 0..4 {
                let y = y_charge(ew, c);
                let t3l = t3l_charge(ew);
                let t3c = t3c_charge(c);
                let q = t3l + y;

                let ip = idx_p(g, ew, c);
                let ipb = idx_pbar(g, ew, c);
                y_mat.set(ip, ip, C64::new(y, 0.0));
                y_mat.set(ipb, ipb, C64::new(-y, 0.0));
                t3l_mat.set(ip, ip, C64::new(t3l, 0.0));
                t3l_mat.set(ipb, ipb, C64::new(-t3l, 0.0));
                t3c_mat.set(ip, ip, C64::new(t3c, 0.0));
                t3c_mat.set(ipb, ipb, C64::new(-t3c, 0.0));
                q_mat.set(ip, ip, C64::new(q, 0.0));
                q_mat.set(ipb, ipb, C64::new(-q, 0.0));
            }
        }
    }

    let tr_y2_full_96 = y_mat.mul(&y_mat).trace().re;
    let tr_t3l2_full_96 = t3l_mat.mul(&t3l_mat).trace().re;
    let tr_t3c2_full_96 = t3c_mat.mul(&t3c_mat).trace().re;
    let tr_q2_full_96 = q_mat.mul(&q_mat).trace().re;

    // 1-generation chiral anomaly checks on left-handed Weyl basis (particles L with +1, R flipped to L-conj with -1)
    let mut tr_y = 0.0;
    let mut tr_y3 = 0.0;
    let mut tr_t3l2_y = 0.0;
    let mut tr_t3c2_y = 0.0;
    let mut tr_t3l_y = 0.0;
    for ew in 0..4 {
        let chi_sgn = if ew >= 2 { 1.0 } else { -1.0 }; // L = +1, R = -1
        for c in 0..4 {
            let y = y_charge(ew, c);
            let t3l = t3l_charge(ew);
            let t3c = t3c_charge(c);
            tr_y += chi_sgn * y;
            tr_y3 += chi_sgn * y * y * y;
            tr_t3l2_y += chi_sgn * t3l * t3l * y;
            tr_t3c2_y += chi_sgn * t3c * t3c * y;
            tr_t3l_y += t3l * y;
        }
    }

    let tr_y2_one = tr_y2_full_96 / 6.0;
    let tr_t3l2_one = tr_t3l2_full_96 / 6.0;
    let tr_t3c2_one = tr_t3c2_full_96 / 6.0;
    let tr_q2_one = tr_q2_full_96 / 6.0;

    GaugeTraceAudit {
        tr_y2_one_gen_p: tr_y2_one,
        tr_t3l2_one_gen_p: tr_t3l2_one,
        tr_t3c2_one_gen_p: tr_t3c2_one,
        tr_q2_one_gen_p: tr_q2_one,
        tr_t3l_y_one_gen_p: tr_t3l_y,
        tr_y2_full_96,
        tr_t3l2_full_96,
        tr_t3c2_full_96,
        tr_q2_full_96,
        sin2_theta_w_gut: tr_t3l2_full_96 / tr_q2_full_96,
        g1_gut_norm_sq_factor: tr_y2_one / tr_t3l2_one,
        anomaly_tr_y: tr_y,
        anomaly_tr_y3: tr_y3,
        anomaly_tr_t3l2_y: tr_t3l2_y,
        anomaly_tr_t3c2_y: tr_t3c2_y,
    }
}

/// Full 2-loop Standard Model RGE beta functions for [g1 (GUT norm), g2, g3, yt, lambda_H].
/// Potential convention: V(H) = -mu^2 (H^dag H) + lambda_H (H^dag H)^2, m_H = sqrt(2 lambda_H) v.
fn beta_sm_2loop(s: [f64; 5]) -> [f64; 5] {
    let [g1, g2, g3, yt, lam] = s;
    let k1 = 1.0 / (16.0 * PI * PI);
    let k2 = k1 * k1;
    let g1s = g1 * g1;
    let g2s = g2 * g2;
    let g3s = g3 * g3;
    let yts = yt * yt;
    let gys = 0.6 * g1s;

    let dg1_1 = (41.0 / 10.0) * g1 * g1s;
    let dg2_1 = (-19.0 / 6.0) * g2 * g2s;
    let dg3_1 = -7.0 * g3 * g3s;
    let dyt_1 = yt * (4.5 * yts - 8.0 * g3s - 2.25 * g2s - (17.0 / 20.0) * g1s);
    let dlam_1 = 24.0 * lam * lam + 12.0 * lam * yts - 6.0 * yts * yts
        - 3.0 * lam * (3.0 * g2s + gys)
        + 0.375 * (2.0 * g2s * g2s + (g2s + gys) * (g2s + gys));

    let dg1_2 = g1 * g1s * ((199.0 / 50.0) * g1s + (27.0 / 10.0) * g2s + (44.0 / 5.0) * g3s - (17.0 / 10.0) * yts);
    let dg2_2 = g2 * g2s * ((9.0 / 10.0) * g1s + (35.0 / 6.0) * g2s + 12.0 * g3s - 1.5 * yts);
    let dg3_2 = g3 * g3s * ((11.0 / 10.0) * g1s + 4.5 * g2s - 26.0 * g3s - 2.0 * yts);
    let dyt_2 = yt
        * (-12.0 * yts * yts + 6.0 * lam * lam - 12.0 * lam * yts
            + yts * ((131.0 / 16.0) * gys + (225.0 / 16.0) * g2s + 36.0 * g3s)
            + (1187.0 / 216.0) * gys * gys
            - 0.75 * g2s * gys
            + (19.0 / 9.0) * gys * g3s
            - (23.0 / 4.0) * g2s * g2s
            + 9.0 * g2s * g3s
            - 108.0 * g3s * g3s);
    let dlam_2 = -312.0 * lam * lam * lam
        - 144.0 * lam * lam * yts
        + 36.0 * lam * lam * (3.0 * g2s + gys)
        - 3.0 * lam * yts * yts
        + lam * yts * ((85.0 / 6.0) * gys + 22.5 * g2s + 80.0 * g3s)
        + lam * ((-73.0 / 8.0) * g2s * g2s + (39.0 / 4.0) * g2s * gys + (629.0 / 24.0) * gys * gys)
        + 30.0 * yts * yts * yts
        - yts * yts * (32.0 * g3s + (8.0 / 3.0) * gys)
        - (9.0 / 4.0) * yts * g2s * g2s
        + (21.0 / 2.0) * yts * g2s * gys
        - (19.0 / 4.0) * yts * gys * gys
        + (305.0 / 16.0) * g2s * g2s * g2s
        - (289.0 / 48.0) * g2s * g2s * gys
        - (559.0 / 48.0) * g2s * gys * gys
        - (379.0 / 48.0) * gys * gys * gys;

    [
        k1 * dg1_1 + k2 * dg1_2,
        k1 * dg2_1 + k2 * dg2_2,
        k1 * dg3_1 + k2 * dg3_2,
        k1 * dyt_1 + k2 * dyt_2,
        k1 * dlam_1 + k2 * dlam_2,
    ]
}

fn rk4_sm(mut s: [f64; 5], mu_start: f64, mu_end: f64, steps: usize) -> [f64; 5] {
    let dt = (mu_end.ln() - mu_start.ln()) / (steps as f64);
    for _ in 0..steps {
        let k1 = beta_sm_2loop(s);
        let mut s2 = [0.0; 5];
        for j in 0..5 {
            s2[j] = s[j] + 0.5 * dt * k1[j];
        }
        let k2 = beta_sm_2loop(s2);
        let mut s3 = [0.0; 5];
        for j in 0..5 {
            s3[j] = s[j] + 0.5 * dt * k2[j];
        }
        let k3 = beta_sm_2loop(s3);
        let mut s4 = [0.0; 5];
        for j in 0..5 {
            s4[j] = s[j] + dt * k3[j];
        }
        let k4 = beta_sm_2loop(s4);
        for j in 0..5 {
            s[j] += (dt / 6.0) * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }
    }
    s
}

/// Coupled 2-loop SM + 1-loop (y_nu, lambda_{H sigma}, lambda_sigma) portal RGEs
/// (Chamseddine-Connes 2012 / Elias-Miro et al. 2012 approximation; 2-loop portal terms
/// and the 1-loop Majorana Yukawa y_R loop above m_sigma are explicitly omitted).
/// State: [g1, g2, g3, yt, ynu, lamH, lamHS, lamS]
/// Potential: V = lamH (H^dag H)^2 + (1/2) lamHS (H^dag H) s^2 + (1/4) lamS s^4.
fn beta_coupled_sigma(s: [f64; 8]) -> [f64; 8] {
    let [g1, g2, g3, yt, ynu, lam_h, lam_hs, lam_s] = s;
    let [dg1, dg2, dg3, dyt0, dlam0] = beta_sm_2loop([g1, g2, g3, yt, lam_h]);
    let k1 = 1.0 / (16.0 * PI * PI);
    let g1s = g1 * g1;
    let g2s = g2 * g2;
    let gys = 0.6 * g1s;
    let yts = yt * yt;
    let ynus = ynu * ynu;

    let dyt = dyt0 + k1 * yt * ynus;
    let dynu = k1 * ynu * (2.5 * ynus + 3.0 * yts - 2.25 * g2s - (9.0 / 20.0) * g1s);
    let dlam_h = dlam0 + k1 * (0.5 * lam_hs * lam_hs + 4.0 * lam_h * ynus - 2.0 * ynus * ynus);
    let dlam_hs = k1
        * lam_hs
        * (12.0 * lam_h + 6.0 * lam_s + 4.0 * lam_hs + 6.0 * yts + 2.0 * ynus
            - 4.5 * g2s
            - 1.5 * gys);
    let dlam_s = k1 * (18.0 * lam_s * lam_s + 2.0 * lam_hs * lam_hs);

    [dg1, dg2, dg3, dyt, dynu, dlam_h, dlam_hs, dlam_s]
}

fn rk4_coupled(mut s: [f64; 8], mu_start: f64, mu_end: f64, steps: usize) -> [f64; 8] {
    let dt = (mu_end.ln() - mu_start.ln()) / (steps as f64);
    for _ in 0..steps {
        let k1 = beta_coupled_sigma(s);
        let mut s2 = [0.0; 8];
        for j in 0..8 {
            s2[j] = s[j] + 0.5 * dt * k1[j];
        }
        let k2 = beta_coupled_sigma(s2);
        let mut s3 = [0.0; 8];
        for j in 0..8 {
            s3[j] = s[j] + 0.5 * dt * k2[j];
        }
        let k3 = beta_coupled_sigma(s3);
        let mut s4 = [0.0; 8];
        for j in 0..8 {
            s4[j] = s[j] + dt * k3[j];
        }
        let k4 = beta_coupled_sigma(s4);
        for j in 0..8 {
            s[j] += (dt / 6.0) * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }
    }
    s
}

struct GaugeTriangleAudit {
    g1_mz: f64,
    g2_mz: f64,
    g3_mz: f64,
    mu_12_gev: f64,
    g_at_12: [f64; 3],
    mu_13_gev: f64,
    g_at_13: [f64; 3],
    mu_23_gev: f64,
    g_at_23: [f64; 3],
    triangle_decades: f64,
    down_from_mu12_sin2w: f64,
    down_from_mu12_alphas: f64,
    down_from_mu23_sin2w: f64,
    down_from_mu23_alphas: f64,
    pati_salam_m_ps_gev: f64,
    pati_salam_m_gut_gev: f64,
    pati_salam_alpha_gut_inv: f64,
}

fn run_gauge_triangle_audit(steps: usize) -> GaugeTriangleAudit {
    let alpha1_inv = 0.6 * (1.0 - SIN2_THETA_W_MZ_PDG) * ALPHA_EM_INV_MZ_PDG;
    let alpha2_inv = SIN2_THETA_W_MZ_PDG * ALPHA_EM_INV_MZ_PDG;
    let alpha3_inv = 1.0 / ALPHA_S_MZ_PDG;
    let g1_mz = (4.0 * PI / alpha1_inv).sqrt();
    let g2_mz = (4.0 * PI / alpha2_inv).sqrt();
    let g3_mz = (4.0 * PI / alpha3_inv).sqrt();

    // Match yt(M_Z), lam(M_Z) by running PDG m_t values down to M_Z first
    let s_mz_from_mt = rk4_sm(
        [g1_mz, g2_mz, g3_mz, Y_T_MT_PDG, LAMBDA_H_MT_PDG],
        M_T_POLE_GEV,
        M_Z_GEV,
        steps / 4,
    );
    let yt_mz = s_mz_from_mt[3];
    let lam_mz = s_mz_from_mt[4];

    let mut s = [g1_mz, g2_mz, g3_mz, yt_mz, lam_mz];
    let t_min = M_Z_GEV.ln();
    let t_max = (1e19f64).ln();
    let dt = (t_max - t_min) / (steps as f64);

    let mut mu_12 = 0.0;
    let mut g_at_12 = [0.0; 3];
    let mut mu_13 = 0.0;
    let mut g_at_13 = [0.0; 3];
    let mut mu_23 = 0.0;
    let mut g_at_23 = [0.0; 3];

    for i in 1..=steps {
        let prev = s;
        let t_prev = t_min + ((i - 1) as f64) * dt;
        let k1 = beta_sm_2loop(s);
        let mut s2 = [0.0; 5];
        for j in 0..5 {
            s2[j] = s[j] + 0.5 * dt * k1[j];
        }
        let k2 = beta_sm_2loop(s2);
        let mut s3 = [0.0; 5];
        for j in 0..5 {
            s3[j] = s[j] + 0.5 * dt * k2[j];
        }
        let k3 = beta_sm_2loop(s3);
        let mut s4 = [0.0; 5];
        for j in 0..5 {
            s4[j] = s[j] + dt * k3[j];
        }
        let k4 = beta_sm_2loop(s4);
        for j in 0..5 {
            s[j] += (dt / 6.0) * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }

        let check_cross = |a0: f64, a1: f64, b0: f64, b1: f64| -> Option<f64> {
            let d0 = a0 - b0;
            let d1 = a1 - b1;
            if d0 * d1 <= 0.0 && (d1 - d0).abs() > 0.0 {
                Some((-d0 / (d1 - d0)).clamp(0.0, 1.0))
            } else {
                None
            }
        };

        if mu_12 == 0.0 {
            if let Some(f) = check_cross(prev[0], s[0], prev[1], s[1]) {
                mu_12 = (t_prev + f * dt).exp();
                for j in 0..3 {
                    g_at_12[j] = prev[j] + f * (s[j] - prev[j]);
                }
            }
        }
        if mu_13 == 0.0 {
            if let Some(f) = check_cross(prev[0], s[0], prev[2], s[2]) {
                mu_13 = (t_prev + f * dt).exp();
                for j in 0..3 {
                    g_at_13[j] = prev[j] + f * (s[j] - prev[j]);
                }
            }
        }
        if mu_23 == 0.0 {
            if let Some(f) = check_cross(prev[1], s[1], prev[2], s[2]) {
                mu_23 = (t_prev + f * dt).exp();
                for j in 0..3 {
                    g_at_23[j] = prev[j] + f * (s[j] - prev[j]);
                }
            }
        }
    }

    // Run DOWN from exact g1 = g2 = g3 = gU at mu_12 and mu_23 to measure exact M_Z discrepancies
    let s_up_12 = rk4_sm([g1_mz, g2_mz, g3_mz, yt_mz, lam_mz], M_Z_GEV, mu_12, steps / 2);
    let g_u12 = 0.5 * (g_at_12[0] + g_at_12[1]);
    let s_dn_12 = rk4_sm([g_u12, g_u12, g_u12, s_up_12[3], s_up_12[4]], mu_12, M_Z_GEV, steps / 2);
    let gy12_sq = 0.6 * s_dn_12[0] * s_dn_12[0];
    let down_from_mu12_sin2w = gy12_sq / (s_dn_12[1] * s_dn_12[1] + gy12_sq);
    let down_from_mu12_alphas = s_dn_12[2] * s_dn_12[2] / (4.0 * PI);

    let s_up_23 = rk4_sm([g1_mz, g2_mz, g3_mz, yt_mz, lam_mz], M_Z_GEV, mu_23, steps / 2);
    let g_u23 = 0.5 * (g_at_23[1] + g_at_23[2]);
    let s_dn_23 = rk4_sm([g_u23, g_u23, g_u23, s_up_23[3], s_up_23[4]], mu_23, M_Z_GEV, steps / 2);
    let gy23_sq = 0.6 * s_dn_23[0] * s_dn_23[0];
    let down_from_mu23_sin2w = gy23_sq / (s_dn_23[1] * s_dn_23[1] + gy23_sq);
    let down_from_mu23_alphas = s_dn_23[2] * s_dn_23[2] / (4.0 * PI);

    // Exact 1-loop intermediate Pati-Salam A_PS threshold scale (SU(4)_C x SU(2)_L x SU(2)_R)
    // Minimal PS scalar content from A_PS = H_R (+) H_L (+) M_4(C): bidoublet (1,2,2) + right-triplet (10,1,3)
    // 1-loop SM beta: b1 = 41/10, b2 = -19/6, b3 = -7
    // 1-loop PS beta (3 gens + (1,2,2) + (10,1,3)): b_4C = -23/3, b_2L = -3, b_2R = +11/3
    // Matching at M_PS: a1^-1 = (3/5) a_2R^-1 + (2/5) a_4C^-1, a2^-1 = a_2L^-1, a3^-1 = a_4C^-1
    // Unification at M_GUT: a_4C^-1(M_GUT) = a_2L^-1(M_GUT) = a_2R^-1(M_GUT) = a_GUT^-1
    let b1_sm = 41.0 / 10.0;
    let b2_sm = -19.0 / 6.0;
    let b3_sm = -7.0;
    let b4_ps = -23.0 / 3.0;
    let b2l_ps = -3.0;
    let b2r_ps = 11.0 / 3.0;
    let b1_eff_ps = 0.6 * b2r_ps + 0.4 * b4_ps;
    // Two linear equations in x = ln(M_PS / M_Z)/(2 pi) and y = ln(M_GUT / M_PS)/(2 pi):
    // (a1^-1 - a2^-1) = (b1_sm - b2_sm) x + (b1_eff_ps - b2l_ps) y
    // (a2^-1 - a3^-1) = (b2_sm - b3_sm) x + (b2l_ps - b4_ps) y
    let m11 = b1_sm - b2_sm;
    let m12 = b1_eff_ps - b2l_ps;
    let m21 = b2_sm - b3_sm;
    let m22 = b2l_ps - b4_ps;
    let r1 = alpha1_inv - alpha2_inv;
    let r2 = alpha2_inv - alpha3_inv;
    let det = m11 * m22 - m12 * m21;
    let x_ps = (r1 * m22 - r2 * m12) / det;
    let y_gut = (m11 * r2 - m21 * r1) / det;
    let m_ps_gev = M_Z_GEV * (2.0 * PI * x_ps).exp();
    let m_gut_gev = m_ps_gev * (2.0 * PI * y_gut).exp();
    let alpha_gut_inv = alpha3_inv - b3_sm * x_ps - b4_ps * y_gut;

    GaugeTriangleAudit {
        g1_mz,
        g2_mz,
        g3_mz,
        mu_12_gev: mu_12,
        g_at_12,
        mu_13_gev: mu_13,
        g_at_13,
        mu_23_gev: mu_23,
        g_at_23,
        triangle_decades: (mu_23 / mu_12).log10(),
        down_from_mu12_sin2w,
        down_from_mu12_alphas,
        down_from_mu23_sin2w,
        down_from_mu23_alphas,
        pati_salam_m_ps_gev: m_ps_gev,
        pati_salam_m_gut_gev: m_gut_gev,
        pati_salam_alpha_gut_inv: alpha_gut_inv,
    }
}

struct BareCandidateResult {
    label: String,
    lambda_scale_gev: f64,
    b_over_a2: f64,
    g2_at_lambda: f64,
    yt_at_lambda: f64,
    lambda_h_sm_at_lambda: f64,
    lambda_h_ccm_at_lambda: f64,
    yt_at_mt: f64,
    mt_pred_gev: f64,
    lambda_h_at_mt: f64,
    mh_pred_gev: f64,
    delta_mh_vs_pdg_gev: f64,
    ruled_out_gt_5sigma: bool,
}

struct SigmaSweepRow {
    rho: f64,
    m_sigma_gev: f64,
    b_over_a2: f64,
    yt_uv_matched: f64,
    yt_at_mt: f64,
    mt_msbar_gev: f64,
    lambda_h_uv: f64,
    lambda_hs_uv: f64,
    lambda_s_uv: f64,
    lambda_h_at_ms: f64,
    threshold_shift: f64,
    lambda_eff_at_ms: f64,
    lambda_h_at_mt: f64,
    mh_pred_gev: f64,
    vacuum_stable_at_ms: bool,
}

fn eval_sigma_given_yt_uv(
    s_uv: [f64; 5],
    lambda_uv: f64,
    m_sigma: f64,
    rho: f64,
    yt_uv: f64,
    steps_hi: usize,
    steps_lo: usize,
) -> ([f64; 8], [f64; 5], f64, f64, f64, f64, f64) {
    let g2s = s_uv[1] * s_uv[1];
    let a = 3.0 + rho * rho;
    let b = 3.0 + rho.powi(4);
    let lam_h_uv = 4.0 * g2s * b / (a * a);
    let lam_s_uv = 8.0 * g2s;
    let lam_hs_uv = 16.0 * g2s * (rho * rho) / a;

    let s_ms = rk4_coupled(
        [
            s_uv[0],
            s_uv[1],
            s_uv[2],
            yt_uv,
            rho * yt_uv,
            lam_h_uv,
            lam_hs_uv,
            lam_s_uv,
        ],
        lambda_uv,
        m_sigma,
        steps_hi,
    );
    let shift = (s_ms[6] * s_ms[6]) / (4.0 * s_ms[7]);
    let lam_eff = s_ms[5] - shift;
    let s_mt = rk4_sm(
        [s_ms[0], s_ms[1], s_ms[2], s_ms[3], lam_eff],
        m_sigma,
        M_T_POLE_GEV,
        steps_lo,
    );
    (s_ms, s_mt, lam_h_uv, lam_hs_uv, lam_s_uv, shift, lam_eff)
}

/// Evaluate coupled 2-loop SM + 1-loop (y_nu, lambda_{H sigma}, lambda_sigma) portal RGE point,
/// secant-shooting y_t(Lambda) so that y_t(m_t) = Y_T_MT_PDG = 0.9350 (< 1e-10) consistently
/// with y_nu = rho * y_t active above m_sigma.
fn eval_sigma_point(
    s_uv: [f64; 5],
    lambda_uv: f64,
    m_sigma: f64,
    rho: f64,
    steps_hi: usize,
    steps_lo: usize,
) -> SigmaSweepRow {
    let a = 3.0 + rho * rho;
    let b = 3.0 + rho.powi(4);
    let b_over_a2 = b / (a * a);

    let mut y0 = s_uv[3];
    let (_, mt0, _, _, _, _, _) =
        eval_sigma_given_yt_uv(s_uv, lambda_uv, m_sigma, rho, y0, steps_hi, steps_lo);
    let mut f0 = mt0[3] - Y_T_MT_PDG;

    let mut y1 = y0 * 0.99;
    let mut res = eval_sigma_given_yt_uv(s_uv, lambda_uv, m_sigma, rho, y1, steps_hi, steps_lo);
    let mut f1 = res.1[3] - Y_T_MT_PDG;

    for _ in 0..10 {
        if f1.abs() < 1e-12 {
            break;
        }
        let denom = f1 - f0;
        if denom.abs() < 1e-18 {
            break;
        }
        let y2 = y1 - f1 * (y1 - y0) / denom;
        y0 = y1;
        f0 = f1;
        y1 = y2;
        res = eval_sigma_given_yt_uv(s_uv, lambda_uv, m_sigma, rho, y1, steps_hi, steps_lo);
        f1 = res.1[3] - Y_T_MT_PDG;
    }

    let (s_ms, s_mt, lam_h_uv, lam_hs_uv, lam_s_uv, shift, lam_eff) = res;
    let yt_at_mt = s_mt[3];
    let mt_msbar_gev = yt_at_mt * V_EW_GEV / 2.0f64.sqrt();
    let mh = if s_mt[4] > 0.0 {
        (2.0 * s_mt[4]).sqrt() * V_EW_GEV
    } else {
        -((-2.0 * s_mt[4]).sqrt() * V_EW_GEV)
    };

    SigmaSweepRow {
        rho,
        m_sigma_gev: m_sigma,
        b_over_a2,
        yt_uv_matched: y1,
        yt_at_mt,
        mt_msbar_gev,
        lambda_h_uv: lam_h_uv,
        lambda_hs_uv: lam_hs_uv,
        lambda_s_uv: lam_s_uv,
        lambda_h_at_ms: s_ms[5],
        threshold_shift: shift,
        lambda_eff_at_ms: lam_eff,
        lambda_h_at_mt: s_mt[4],
        mh_pred_gev: mh,
        vacuum_stable_at_ms: lam_eff > 0.0,
    }
}

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "null".to_string()
    } else if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e7 {
        format!("{:.15e}", v)
    } else {
        format!("{:.15}", v)
    }
}

fn run_pipeline(mode: &str) -> String {
    let t0 = Instant::now();
    let rge_steps = if mode == "smoke" { 2000 } else { 8000 };
    let hi_steps = if mode == "smoke" { 500 } else { 1500 };
    let lo_steps = if mode == "smoke" { 1500 } else { 4500 };

    // Part 1: Exact 96x96 KO-dimension 6 spectral triple & algebra audits
    let gamma_f = build_gamma_f();
    // Representative non-degenerate complex 3-gen Yukawa + symmetric complex Majorana pack
    // (chosen deterministically from exact 24-cell / Z[zeta_9] rational entries, zero PRNG)
    let mut y_nu = mat3_diag(0.05, 0.25, 1.0);
    y_nu[0][2] = C64::new(0.04, 0.03);
    y_nu[2][0] = C64::new(0.04, -0.03);
    let y_e = mat3_diag(0.002, 0.06, 0.35);
    let mut y_u = mat3_diag(0.01, 0.12, 1.0);
    y_u[1][2] = C64::new(0.05, 0.02);
    y_u[2][1] = C64::new(0.05, -0.02);
    let y_d = mat3_diag(0.005, 0.04, 0.28);
    let mut y_r = mat3_diag(0.3, 0.7, 1.5);
    y_r[0][1] = C64::new(0.11, 0.07);
    y_r[1][0] = C64::new(0.11, 0.07); // complex symmetric!
    y_r[1][2] = C64::new(0.19, -0.13);
    y_r[2][1] = C64::new(0.19, -0.13);

    let full_pack = YukawaPack {
        y_nu,
        y_e,
        y_u,
        y_d,
        y_r,
    };
    let d_f = build_dirac_f(&full_pack);
    let id96 = Mat96::identity();

    let gamma_sq_err = gamma_f.mul(&gamma_f).sub(&id96).frob_norm();
    let gamma_herm_err = gamma_f.dagger().sub(&gamma_f).frob_norm();
    let gamma_trace = gamma_f.trace().re;
    let df_herm_err = d_f.dagger().sub(&d_f).frob_norm();
    let df_gamma_anticomm_err = d_f.anticomm(&gamma_f).frob_norm();
    // J_F^2 = +I => eps = +1
    // J_F D_F J_F^{-1} = +D_F => eps' = +1
    let j_df_comm_err = d_f.j_conj().sub(&d_f).frob_norm();
    // J_F gamma_F J_F^{-1} = -gamma_F => eps'' = -1
    let j_gamma_anticomm_err = gamma_f.j_conj().add(&gamma_f).frob_norm();

    let ps_gens = build_ps_generators();
    let sm_gens = build_sm_generators();
    let audit_ps = audit_algebra(&ps_gens, &gamma_f, &d_f);
    let audit_sm = audit_algebra(&sm_gens, &gamma_f, &d_f);

    // Explicit 3-channel Pati-Salam order-one obstruction breakdown
    let z2 = [[C64::ZERO; 2]; 2];
    let z4 = [[C64::ZERO; 4]; 4];
    let q_j = [[C64::ZERO, C64::ONE], [C64::new(-1.0, 0.0), C64::ZERO]];
    let a_hr_off = pi_ps(q_j, z2, z4);
    let b_ci = pi_sm(C64::I, z2, [[C64::ZERO; 3]; 3]);
    let obs_hr_beta = d_f.comm(&a_hr_off).comm(&a_hr_off.opposite()).frob_norm();

    let mut m4_lq = z4;
    m4_lq[0][1] = C64::ONE;
    let a_lq = pi_ps(z2, z2, m4_lq);
    let obs_m4_leptoquark = d_f.comm(&a_lq).comm(&b_ci.opposite()).frob_norm();

    let q_r_u1 = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]];
    let a_u1_mismatch = pi_ps(q_r_u1, z2, z4); // lambda_R = 1, mu_lep = 0 => lambda != mu
    let obs_u1_lambda_neq_mu = d_f
        .comm(&a_u1_mismatch)
        .comm(&pi_ps(z2, z2, {
            let mut m = z4;
            m[0][0] = C64::I;
            m
        })
        .opposite())
        .frob_norm();

    // Bare 24-cell geometry + D_24_bare order-one audit
    let cell24 = build_24cell_geometry();
    let d24_bare = build_d24_bare(false);
    let d24_bare_herm_err = d24_bare.dagger().sub(&d24_bare).frob_norm();
    let d24_bare_gamma_anticomm_err = d24_bare.anticomm(&gamma_f).frob_norm();
    let d24_bare_j_comm_err = d24_bare.j_conj().sub(&d24_bare).frob_norm();
    let audit_d24_bare_sm = audit_algebra(&sm_gens, &gamma_f, &d24_bare);
    let audit_d24_bare_ps = audit_algebra(&ps_gens, &gamma_f, &d24_bare);

    let d24_o1_proj = build_d24_bare(true);
    let audit_d24_proj_sm = audit_algebra(&sm_gens, &gamma_f, &d24_o1_proj);

    // Part 2: Exact Seeley-DeWitt traces & gauge unification
    let moments_full = compute_spectral_moments(&full_pack, &d_f);

    // Zero-fit 24-cell 2T coset-quotient pack: Y_nu = Y_e = Y_u = Y_d = (1/4) M_2T = J_3 - I_3
    let mut m_2t = mat3_zero();
    for i in 0..3 {
        for j in 0..3 {
            if i != j {
                m_2t[i][j] = C64::ONE;
            }
        }
    }
    let pack_2t = YukawaPack {
        y_nu: m_2t,
        y_e: m_2t,
        y_u: m_2t,
        y_d: m_2t,
        y_r: m_2t,
    };
    let d_f_2t = build_dirac_f(&pack_2t);
    let moments_2t = compute_spectral_moments(&pack_2t, &d_f_2t);

    // Zero-fit hierarchical Y_nu = Y_u GUT-locked pack (3rd gen dominant)
    let y_top = mat3_diag(0.0, 0.0, 1.0);
    let pack_top_gut = YukawaPack {
        y_nu: y_top,
        y_e: mat3_zero(),
        y_u: y_top,
        y_d: mat3_zero(),
        y_r: y_top,
    };
    let d_f_top = build_dirac_f(&pack_top_gut);
    let moments_top_gut = compute_spectral_moments(&pack_top_gut, &d_f_top);

    let gauge_traces = build_gauge_traces();

    // Part 3: Full 2-loop SM RGEs & confrontation against PDG 2026
    let triangle = run_gauge_triangle_audit(rge_steps);

    // Compute SM baseline at m_t -> run up to 1e17 GeV (single clean M_Z -> m_t round-trip)
    let s_mz_tmp = rk4_sm(
        [triangle.g1_mz, triangle.g2_mz, triangle.g3_mz, Y_T_MT_PDG, LAMBDA_H_MT_PDG],
        M_T_POLE_GEV,
        M_Z_GEV,
        rge_steps / 4,
    );
    let s_mt_base = rk4_sm(
        [triangle.g1_mz, triangle.g2_mz, triangle.g3_mz, s_mz_tmp[3], s_mz_tmp[4]],
        M_Z_GEV,
        M_T_POLE_GEV,
        rge_steps / 4,
    );
    let s_mt_pdg_init = [
        s_mt_base[0],
        s_mt_base[1],
        s_mt_base[2],
        Y_T_MT_PDG,
        LAMBDA_H_MT_PDG,
    ];
    let s_uv_1e17 = rk4_sm(s_mt_pdg_init, M_T_POLE_GEV, 1e17, rge_steps);
    let s_uv_1e15 = rk4_sm(s_mt_pdg_init, M_T_POLE_GEV, 1e15, rge_steps);

    let eval_bare = |label: &str,
                     scale: f64,
                     g_uv: [f64; 3],
                     b_over_a2: f64,
                     yt_uv: f64|
     -> BareCandidateResult {
        let g2_uv = g_uv[1];
        let lam_sm = 4.0 * g2_uv * g2_uv * b_over_a2;
        let lam_ccm = g2_uv * g2_uv * b_over_a2;
        let s_lo = rk4_sm([g_uv[0], g_uv[1], g_uv[2], yt_uv, lam_sm], scale, M_T_POLE_GEV, rge_steps);
        let mh = (2.0 * s_lo[4].max(0.0)).sqrt() * V_EW_GEV;
        let mt = s_lo[3] * V_EW_GEV / 2.0f64.sqrt();
        let delta = mh - M_H_PDG_GEV;
        BareCandidateResult {
            label: label.to_string(),
            lambda_scale_gev: scale,
            b_over_a2,
            g2_at_lambda: g2_uv,
            yt_at_lambda: yt_uv,
            lambda_h_sm_at_lambda: lam_sm,
            lambda_h_ccm_at_lambda: lam_ccm,
            yt_at_mt: s_lo[3],
            mt_pred_gev: mt,
            lambda_h_at_mt: s_lo[4],
            mh_pred_gev: mh,
            delta_mh_vs_pdg_gev: delta,
            ruled_out_gt_5sigma: delta.abs() > 0.55,
        }
    };

    let g_u_1e17 = s_uv_1e17[1];
    let g_u_1e15 = s_uv_1e15[1];

    let bare_candidates = vec![
        // A1: Bare 24-cell 2T coset-quotient operator (b/a^2 = 1/16, sum-rule yt_max = g2 / sqrt(3))
        eval_bare(
            "bare_24cell_2T_sumrule_1e17",
            1e17,
            [g_u_1e17, g_u_1e17, g_u_1e17],
            moments_2t.b_over_a2,
            g_u_1e17 / 3.0f64.sqrt(),
        ),
        // A2a: Zero-fit hierarchical Y_nu = Y_u (b/a^2 = 1/4, strict CCM sum rule yt = g2 at 1e15 GeV)
        eval_bare(
            "bare_ccm_ynu_eq_yu_sumrule_1e15",
            1e15,
            [g_u_1e15, g_u_1e15, g_u_1e15],
            moments_top_gut.b_over_a2,
            g_u_1e15,
        ),
        // A2b: Zero-fit hierarchical Y_nu = Y_u (b/a^2 = 1/4, strict CCM sum rule yt = g2 at 1e17 GeV)
        eval_bare(
            "bare_ccm_ynu_eq_yu_sumrule_1e17",
            1e17,
            [g_u_1e17, g_u_1e17, g_u_1e17],
            moments_top_gut.b_over_a2,
            g_u_1e17,
        ),
        // A2c: Hierarchical Y_nu = Y_u (b/a^2 = 1/4, IR-matched PDG yt(m_t) = 0.935 at 1e17 GeV)
        eval_bare(
            "bare_ccm_ynu_eq_yu_ir_yt_1e17",
            1e17,
            [s_uv_1e17[0], s_uv_1e17[1], s_uv_1e17[2]],
            moments_top_gut.b_over_a2,
            s_uv_1e17[3],
        ),
        // A2d: Pure top-only Y_nu = 0 (b/a^2 = 1/3, IR-matched PDG yt(m_t) = 0.935 at 1e17 GeV)
        eval_bare(
            "bare_ccm_ynu_zero_ir_yt_1e17",
            1e17,
            [s_uv_1e17[0], s_uv_1e17[1], s_uv_1e17[2]],
            1.0 / 3.0,
            s_uv_1e17[3],
        ),
    ];

    // Candidate B: Chamseddine-Connes sigma Majorana singlet sweep at m_sigma = 1e13 GeV
    let rhos = [0.0, 0.8, 1.0, 1.15, 1.24, 1.25, 1.28, 1.30];
    let mut sigma_sweep = Vec::with_capacity(rhos.len());
    for &rho in &rhos {
        sigma_sweep.push(eval_sigma_point(s_uv_1e17, 1e17, 1e13, rho, hi_steps, lo_steps));
    }

    // Bisect exact rho_* landing on m_H = 125.20 GeV at m_sigma = 1e13 GeV
    let mut lo_r = 1.15;
    let mut hi_r = 1.29;
    for _ in 0..40 {
        let mid = 0.5 * (lo_r + hi_r);
        let pt = eval_sigma_point(s_uv_1e17, 1e17, 1e13, mid, hi_steps, lo_steps);
        if pt.mh_pred_gev > M_H_PDG_GEV {
            lo_r = mid;
        } else {
            hi_r = mid;
        }
    }
    let rho_star = 0.5 * (lo_r + hi_r);
    let sigma_at_rho_star = eval_sigma_point(s_uv_1e17, 1e17, 1e13, rho_star, hi_steps, lo_steps);
    let sigma_at_rho_star_1e11 =
        eval_sigma_point(s_uv_1e17, 1e17, 1e11, rho_star, hi_steps, lo_steps);
    let sigma_at_rho_star_1e15 =
        eval_sigma_point(s_uv_1e17, 1e17, 1e15, rho_star, hi_steps, lo_steps);
    let rho_stability_wall = 3.0f64.powf(0.25);

    let wall_seconds = t0.elapsed().as_secs_f64();

    // Serialize clean deterministic JSON
    let mut out = String::with_capacity(16_384);
    out.push_str("{\n");
    out.push_str("  \"schema\": \"vibe.spectral_triple_24cell.v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    out.push_str(&format!("  \"rge_steps\": {},\n", rge_steps));
    out.push_str(&format!("  \"wall_seconds\": {},\n", fmt_f64(wall_seconds)));

    // Part 1
    out.push_str("  \"part1_finite_spectral_triple\": {\n");
    out.push_str(&format!("    \"hilbert_dim\": {},\n", DIM));
    out.push_str("    \"generations\": 3,\n");
    out.push_str("    \"states_per_generation\": 32,\n");
    out.push_str("    \"ko_dimension_mod_8\": 6,\n");
    out.push_str("    \"ko_signs\": { \"epsilon_j2\": 1, \"epsilon_jd\": 1, \"epsilon_jgamma\": -1 },\n");
    out.push_str(&format!("    \"gamma_sq_err\": {},\n", fmt_f64(gamma_sq_err)));
    out.push_str(&format!("    \"gamma_herm_err\": {},\n", fmt_f64(gamma_herm_err)));
    out.push_str(&format!("    \"gamma_trace\": {},\n", fmt_f64(gamma_trace)));
    out.push_str(&format!("    \"df_herm_err\": {},\n", fmt_f64(df_herm_err)));
    out.push_str(&format!("    \"df_gamma_anticomm_err\": {},\n", fmt_f64(df_gamma_anticomm_err)));
    out.push_str(&format!("    \"j_df_comm_err\": {},\n", fmt_f64(j_df_comm_err)));
    out.push_str(&format!("    \"j_gamma_anticomm_err\": {},\n", fmt_f64(j_gamma_anticomm_err)));

    let push_audit = |buf: &mut String, key: &str, a: &AlgebraAudit, comma: bool| {
        buf.push_str(&format!("    \"{}\": {{\n", key));
        buf.push_str(&format!("      \"generator_count\": {},\n", a.generator_count));
        buf.push_str(&format!("      \"pair_count\": {},\n", a.pair_count));
        buf.push_str(&format!("      \"max_grading_comm\": {},\n", fmt_f64(a.max_grading_comm)));
        buf.push_str(&format!("      \"max_order_zero\": {},\n", fmt_f64(a.max_order_zero)));
        buf.push_str(&format!("      \"max_order_one\": {},\n", fmt_f64(a.max_order_one)));
        buf.push_str(&format!("      \"order_one_violations\": {}\n", a.order_one_violations));
        buf.push_str(if comma { "    },\n" } else { "    }\n" });
    };

    push_audit(&mut out, "algebra_sm_with_df", &audit_sm, true);
    push_audit(&mut out, "algebra_ps_with_df", &audit_ps, true);
    out.push_str("    \"ps_order_one_obstruction_channels\": {\n");
    out.push_str(&format!("      \"hr_offdiag_beta_frob\": {},\n", fmt_f64(obs_hr_beta)));
    out.push_str(&format!("      \"m4_leptoquark_frob\": {},\n", fmt_f64(obs_m4_leptoquark)));
    out.push_str(&format!("      \"u1_lambda_neq_mu_frob\": {}\n", fmt_f64(obs_u1_lambda_neq_mu)));
    out.push_str("    },\n");
    out.push_str("    \"bare_24cell_q4_dirac\": {\n");
    out.push_str(&format!("      \"herm_err\": {},\n", fmt_f64(d24_bare_herm_err)));
    out.push_str(&format!("      \"gamma_anticomm_err\": {},\n", fmt_f64(d24_bare_gamma_anticomm_err)));
    out.push_str(&format!("      \"j_comm_err\": {},\n", fmt_f64(d24_bare_j_comm_err)));
    out.push_str(&format!("      \"sm_max_order_one\": {},\n", fmt_f64(audit_d24_bare_sm.max_order_one)));
    out.push_str(&format!("      \"sm_order_one_violations\": {},\n", audit_d24_bare_sm.order_one_violations));
    out.push_str(&format!("      \"ps_max_order_one\": {},\n", fmt_f64(audit_d24_bare_ps.max_order_one)));
    out.push_str(&format!("      \"ps_order_one_violations\": {},\n", audit_d24_bare_ps.order_one_violations));
    out.push_str(&format!("      \"projected_o1_sm_max_order_one\": {},\n", fmt_f64(audit_d24_proj_sm.max_order_one)));
    out.push_str(&format!("      \"projected_o1_sm_violations\": {}\n", audit_d24_proj_sm.order_one_violations));
    out.push_str("    },\n");

    out.push_str("    \"cell24_2t_geometry\": {\n");
    out.push_str(&format!("      \"vertex_count\": {},\n", cell24.vertex_count));
    out.push_str(&format!("      \"edge_count\": {},\n", cell24.edge_count));
    out.push_str(&format!("      \"degree_min\": {},\n", cell24.degree_min));
    out.push_str(&format!("      \"degree_max\": {},\n", cell24.degree_max));
    out.push_str(&format!("      \"q4_half_int_edges\": {},\n", cell24.q4_half_int_edges));
    out.push_str(&format!("      \"group_2t_closed\": {},\n", cell24.group_2t_closed));
    out.push_str(&format!("      \"tr_a1\": {},\n", fmt_f64(cell24.tr_a1)));
    out.push_str(&format!("      \"tr_a2\": {},\n", fmt_f64(cell24.tr_a2)));
    out.push_str(&format!("      \"tr_a3\": {},\n", fmt_f64(cell24.tr_a3)));
    out.push_str(&format!("      \"tr_a4\": {},\n", fmt_f64(cell24.tr_a4)));
    out.push_str("      \"eigenvalues_sorted\": [");
    for (i, ev) in cell24.eigenvalues_sorted.iter().enumerate() {
        if i > 0 {
            out.push_str(", ");
        }
        out.push_str(&fmt_f64(*ev));
    }
    out.push_str("],\n");
    out.push_str(&format!(
        "      \"coset_quotient_diag\": {},\n",
        fmt_f64(cell24.coset_quotient_3x3[0][0])
    ));
    out.push_str(&format!(
        "      \"coset_quotient_offdiag\": {},\n",
        fmt_f64(cell24.coset_quotient_3x3[0][1])
    ));
    out.push_str(&format!(
        "      \"bare_2t_singular_values\": [{}, {}, {}],\n",
        fmt_f64(cell24.bare_2t_singular_values[0]),
        fmt_f64(cell24.bare_2t_singular_values[1]),
        fmt_f64(cell24.bare_2t_singular_values[2])
    ));
    out.push_str(&format!(
        "      \"zeta9_twist_singular_values\": [{}, {}, {}]\n",
        fmt_f64(cell24.zeta9_twist_singular_values[0]),
        fmt_f64(cell24.zeta9_twist_singular_values[1]),
        fmt_f64(cell24.zeta9_twist_singular_values[2])
    ));
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part 2
    out.push_str("  \"part2_spectral_action_and_unification\": {\n");
    out.push_str("    \"gauge_traces\": {\n");
    out.push_str(&format!("      \"tr_y2_one_gen_p\": {},\n", fmt_f64(gauge_traces.tr_y2_one_gen_p)));
    out.push_str(&format!("      \"tr_t3l2_one_gen_p\": {},\n", fmt_f64(gauge_traces.tr_t3l2_one_gen_p)));
    out.push_str(&format!("      \"tr_t3c2_one_gen_p\": {},\n", fmt_f64(gauge_traces.tr_t3c2_one_gen_p)));
    out.push_str(&format!("      \"tr_q2_one_gen_p\": {},\n", fmt_f64(gauge_traces.tr_q2_one_gen_p)));
    out.push_str(&format!("      \"tr_t3l_y_one_gen_p\": {},\n", fmt_f64(gauge_traces.tr_t3l_y_one_gen_p)));
    out.push_str(&format!("      \"tr_y2_full_96\": {},\n", fmt_f64(gauge_traces.tr_y2_full_96)));
    out.push_str(&format!("      \"tr_t3l2_full_96\": {},\n", fmt_f64(gauge_traces.tr_t3l2_full_96)));
    out.push_str(&format!("      \"tr_t3c2_full_96\": {},\n", fmt_f64(gauge_traces.tr_t3c2_full_96)));
    out.push_str(&format!("      \"tr_q2_full_96\": {},\n", fmt_f64(gauge_traces.tr_q2_full_96)));
    out.push_str(&format!("      \"sin2_theta_w_gut\": {},\n", fmt_f64(gauge_traces.sin2_theta_w_gut)));
    out.push_str(&format!("      \"g1_gut_norm_sq_factor\": {},\n", fmt_f64(gauge_traces.g1_gut_norm_sq_factor)));
    out.push_str(&format!("      \"anomaly_tr_y\": {},\n", fmt_f64(gauge_traces.anomaly_tr_y)));
    out.push_str(&format!("      \"anomaly_tr_y3\": {},\n", fmt_f64(gauge_traces.anomaly_tr_y3)));
    out.push_str(&format!("      \"anomaly_tr_t3l2_y\": {},\n", fmt_f64(gauge_traces.anomaly_tr_t3l2_y)));
    out.push_str(&format!("      \"anomaly_tr_t3c2_y\": {}\n", fmt_f64(gauge_traces.anomaly_tr_t3c2_y)));
    out.push_str("    },\n");

    let push_moments = |buf: &mut String, key: &str, m: &SpectralMoments, comma: bool| {
        buf.push_str(&format!("    \"{}\": {{\n", key));
        buf.push_str(&format!("      \"a\": {},\n", fmt_f64(m.a)));
        buf.push_str(&format!("      \"b\": {},\n", fmt_f64(m.b)));
        buf.push_str(&format!("      \"c\": {},\n", fmt_f64(m.c)));
        buf.push_str(&format!("      \"d\": {},\n", fmt_f64(m.d)));
        buf.push_str(&format!("      \"e\": {},\n", fmt_f64(m.e)));
        buf.push_str(&format!("      \"b_over_a2\": {},\n", fmt_f64(m.b_over_a2)));
        buf.push_str(&format!("      \"d_over_c2\": {},\n", fmt_f64(m.d_over_c2)));
        buf.push_str(&format!("      \"e_over_ac\": {},\n", fmt_f64(m.e_over_ac)));
        buf.push_str(&format!("      \"tr_df2_matrix\": {},\n", fmt_f64(m.tr_df2_matrix)));
        buf.push_str(&format!("      \"tr_df2_formula\": {},\n", fmt_f64(m.tr_df2_formula)));
        buf.push_str(&format!("      \"tr_df2_err\": {},\n", fmt_f64(m.tr_df2_err)));
        buf.push_str(&format!("      \"tr_df4_matrix\": {},\n", fmt_f64(m.tr_df4_matrix)));
        buf.push_str(&format!("      \"tr_df4_formula\": {},\n", fmt_f64(m.tr_df4_formula)));
        buf.push_str(&format!("      \"tr_df4_err\": {}\n", fmt_f64(m.tr_df4_err)));
        buf.push_str(if comma { "    },\n" } else { "    }\n" });
    };

    push_moments(&mut out, "moments_full_3gen", &moments_full, true);
    push_moments(&mut out, "moments_bare_2t", &moments_2t, true);
    push_moments(&mut out, "moments_hierarchical_top_gut", &moments_top_gut, false);
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"part3_pdg2026_rge_confrontation\": {\n");
    out.push_str("    \"pdg2026_reference\": {\n");
    out.push_str(&format!("      \"m_z_gev\": {},\n", fmt_f64(M_Z_GEV)));
    out.push_str(&format!("      \"m_t_pole_gev\": {},\n", fmt_f64(M_T_POLE_GEV)));
    out.push_str(&format!("      \"v_ew_gev\": {},\n", fmt_f64(V_EW_GEV)));
    out.push_str(&format!("      \"alpha_em_inv_mz\": {},\n", fmt_f64(ALPHA_EM_INV_MZ_PDG)));
    out.push_str(&format!("      \"sin2_theta_w_mz\": {},\n", fmt_f64(SIN2_THETA_W_MZ_PDG)));
    out.push_str(&format!("      \"alpha_s_mz\": {},\n", fmt_f64(ALPHA_S_MZ_PDG)));
    out.push_str(&format!("      \"m_h_gev\": {},\n", fmt_f64(M_H_PDG_GEV)));
    out.push_str(&format!("      \"ratio_tau_e\": {},\n", fmt_f64(RATIO_TAU_E_PDG)));
    out.push_str(&format!("      \"ratio_mu_e\": {},\n", fmt_f64(RATIO_MU_E_PDG)));
    out.push_str(&format!("      \"ratio_top_up_mz\": {},\n", fmt_f64(RATIO_TOP_UP_MZ_PDG)));
    out.push_str(&format!("      \"ratio_bot_down_mz\": {}\n", fmt_f64(RATIO_BOT_DOWN_MZ_PDG)));
    out.push_str("    },\n");

    out.push_str("    \"gauge_triangle_2loop\": {\n");
    out.push_str(&format!("      \"g1_mz\": {},\n", fmt_f64(triangle.g1_mz)));
    out.push_str(&format!("      \"g2_mz\": {},\n", fmt_f64(triangle.g2_mz)));
    out.push_str(&format!("      \"g3_mz\": {},\n", fmt_f64(triangle.g3_mz)));
    out.push_str(&format!("      \"mu_12_gev\": {},\n", fmt_f64(triangle.mu_12_gev)));
    out.push_str(&format!(
        "      \"g_at_12\": [{}, {}, {}],\n",
        fmt_f64(triangle.g_at_12[0]),
        fmt_f64(triangle.g_at_12[1]),
        fmt_f64(triangle.g_at_12[2])
    ));
    out.push_str(&format!("      \"mu_13_gev\": {},\n", fmt_f64(triangle.mu_13_gev)));
    out.push_str(&format!(
        "      \"g_at_13\": [{}, {}, {}],\n",
        fmt_f64(triangle.g_at_13[0]),
        fmt_f64(triangle.g_at_13[1]),
        fmt_f64(triangle.g_at_13[2])
    ));
    out.push_str(&format!("      \"mu_23_gev\": {},\n", fmt_f64(triangle.mu_23_gev)));
    out.push_str(&format!(
        "      \"g_at_23\": [{}, {}, {}],\n",
        fmt_f64(triangle.g_at_23[0]),
        fmt_f64(triangle.g_at_23[1]),
        fmt_f64(triangle.g_at_23[2])
    ));
    out.push_str(&format!("      \"triangle_decades\": {},\n", fmt_f64(triangle.triangle_decades)));
    out.push_str(&format!("      \"down_from_mu12_sin2w\": {},\n", fmt_f64(triangle.down_from_mu12_sin2w)));
    out.push_str(&format!("      \"down_from_mu12_alphas\": {},\n", fmt_f64(triangle.down_from_mu12_alphas)));
    out.push_str(&format!("      \"down_from_mu23_sin2w\": {},\n", fmt_f64(triangle.down_from_mu23_sin2w)));
    out.push_str(&format!("      \"down_from_mu23_alphas\": {},\n", fmt_f64(triangle.down_from_mu23_alphas)));
    out.push_str(&format!("      \"pati_salam_m_ps_gev\": {},\n", fmt_f64(triangle.pati_salam_m_ps_gev)));
    out.push_str(&format!("      \"pati_salam_m_gut_gev\": {},\n", fmt_f64(triangle.pati_salam_m_gut_gev)));
    out.push_str(&format!("      \"pati_salam_alpha_gut_inv\": {}\n", fmt_f64(triangle.pati_salam_alpha_gut_inv)));
    out.push_str("    },\n");

    out.push_str("    \"bare_mass_ratio_falsification\": {\n");
    out.push_str(&format!(
        "      \"bare_2t_max_to_min\": {},\n",
        fmt_f64(cell24.bare_2t_singular_values[0] / cell24.bare_2t_singular_values[2])
    ));
    out.push_str(&format!(
        "      \"zeta9_twist_max_to_min\": {},\n",
        fmt_f64(cell24.zeta9_twist_singular_values[0] / cell24.zeta9_twist_singular_values[2])
    ));
    out.push_str(&format!(
        "      \"pdg_tau_to_e_shortfall_factor_2t\": {},\n",
        fmt_f64(RATIO_TAU_E_PDG / (cell24.bare_2t_singular_values[0] / cell24.bare_2t_singular_values[2]))
    ));
    out.push_str(&format!(
        "      \"pdg_tau_to_e_shortfall_factor_zeta9\": {},\n",
        fmt_f64(RATIO_TAU_E_PDG / (cell24.zeta9_twist_singular_values[0] / cell24.zeta9_twist_singular_values[2]))
    ));
    out.push_str("      \"linear_24cell_yukawa_falsified\": true\n");
    out.push_str("    },\n");

    out.push_str("    \"bare_candidates_no_sigma\": [\n");
    for (idx, c) in bare_candidates.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!("        \"label\": \"{}\",\n", c.label));
        out.push_str(&format!("        \"lambda_scale_gev\": {},\n", fmt_f64(c.lambda_scale_gev)));
        out.push_str(&format!("        \"b_over_a2\": {},\n", fmt_f64(c.b_over_a2)));
        out.push_str(&format!("        \"g2_at_lambda\": {},\n", fmt_f64(c.g2_at_lambda)));
        out.push_str(&format!("        \"yt_at_lambda\": {},\n", fmt_f64(c.yt_at_lambda)));
        out.push_str(&format!("        \"lambda_h_sm_at_lambda\": {},\n", fmt_f64(c.lambda_h_sm_at_lambda)));
        out.push_str(&format!("        \"lambda_h_ccm_at_lambda\": {},\n", fmt_f64(c.lambda_h_ccm_at_lambda)));
        out.push_str(&format!("        \"yt_at_mt\": {},\n", fmt_f64(c.yt_at_mt)));
        out.push_str(&format!("        \"mt_pred_gev\": {},\n", fmt_f64(c.mt_pred_gev)));
        out.push_str(&format!("        \"lambda_h_at_mt\": {},\n", fmt_f64(c.lambda_h_at_mt)));
        out.push_str(&format!("        \"mh_pred_gev\": {},\n", fmt_f64(c.mh_pred_gev)));
        out.push_str(&format!("        \"delta_mh_vs_pdg_gev\": {},\n", fmt_f64(c.delta_mh_vs_pdg_gev)));
        out.push_str(&format!("        \"ruled_out_gt_5sigma\": {}\n", c.ruled_out_gt_5sigma));
        out.push_str(if idx + 1 < bare_candidates.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    out.push_str("    ],\n");

    let push_sigma_row = |buf: &mut String, r: &SigmaSweepRow, indent: &str| {
        buf.push_str(&format!("{}{{\n", indent));
        buf.push_str(&format!("{}  \"rho\": {},\n", indent, fmt_f64(r.rho)));
        buf.push_str(&format!("{}  \"m_sigma_gev\": {},\n", indent, fmt_f64(r.m_sigma_gev)));
        buf.push_str(&format!("{}  \"b_over_a2\": {},\n", indent, fmt_f64(r.b_over_a2)));
        buf.push_str(&format!("{}  \"yt_uv_matched\": {},\n", indent, fmt_f64(r.yt_uv_matched)));
        buf.push_str(&format!("{}  \"yt_at_mt\": {},\n", indent, fmt_f64(r.yt_at_mt)));
        buf.push_str(&format!("{}  \"mt_msbar_gev\": {},\n", indent, fmt_f64(r.mt_msbar_gev)));
        buf.push_str(&format!("{}  \"lambda_h_uv\": {},\n", indent, fmt_f64(r.lambda_h_uv)));
        buf.push_str(&format!("{}  \"lambda_hs_uv\": {},\n", indent, fmt_f64(r.lambda_hs_uv)));
        buf.push_str(&format!("{}  \"lambda_s_uv\": {},\n", indent, fmt_f64(r.lambda_s_uv)));
        buf.push_str(&format!("{}  \"lambda_h_at_ms\": {},\n", indent, fmt_f64(r.lambda_h_at_ms)));
        buf.push_str(&format!("{}  \"threshold_shift\": {},\n", indent, fmt_f64(r.threshold_shift)));
        buf.push_str(&format!("{}  \"lambda_eff_at_ms\": {},\n", indent, fmt_f64(r.lambda_eff_at_ms)));
        buf.push_str(&format!("{}  \"lambda_h_at_mt\": {},\n", indent, fmt_f64(r.lambda_h_at_mt)));
        buf.push_str(&format!("{}  \"mh_pred_gev\": {},\n", indent, fmt_f64(r.mh_pred_gev)));
        buf.push_str(&format!("{}  \"vacuum_stable_at_ms\": {}\n", indent, r.vacuum_stable_at_ms));
        buf.push_str(&format!("{}}}", indent));
    };

    out.push_str("    \"sigma_singlet_extension\": {\n");
    out.push_str("      \"rge_approximation\": \"2loop_sm_plus_1loop_sigma_portal_omitting_2loop_portal_and_yr\",\n");
    out.push_str(&format!("      \"rho_stability_wall_3_pow_quarter\": {},\n", fmt_f64(rho_stability_wall)));
    out.push_str(&format!("      \"rho_star_for_125_20_gev\": {},\n", fmt_f64(rho_star)));
    out.push_str("      \"at_rho_star_ms_1e13\": ");
    push_sigma_row(&mut out, &sigma_at_rho_star, "      ");
    out.push_str(",\n");
    out.push_str("      \"at_rho_star_ms_1e11\": ");
    push_sigma_row(&mut out, &sigma_at_rho_star_1e11, "      ");
    out.push_str(",\n");
    out.push_str("      \"at_rho_star_ms_1e15\": ");
    push_sigma_row(&mut out, &sigma_at_rho_star_1e15, "      ");
    out.push_str(",\n");
    out.push_str("      \"rho_sweep_ms_1e13\": [\n");
    for (idx, r) in sigma_sweep.iter().enumerate() {
        push_sigma_row(&mut out, r, "        ");
        if idx + 1 < sigma_sweep.len() {
            out.push_str(",\n");
        } else {
            out.push('\n');
        }
    }
    out.push_str("      ]\n");
    out.push_str("    }\n");
    out.push_str("  }\n");
    out.push_str("}\n");

    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            _ => {}
        }
        i += 1;
    }

    if mode != "smoke" && mode != "full" {
        eprintln!("Invalid --mode '{}'; expected 'smoke' or 'full'", mode);
        std::process::exit(2);
    }

    let json = run_pipeline(&mode);
    if let Some(p) = out_path {
        fs::write(&p, &json).expect("Failed to write JSON output");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ko_dim_6_and_order_one_selection() {
        let gamma_f = build_gamma_f();
        let mut y_r = mat3_diag(0.5, 1.0, 2.0);
        y_r[0][2] = C64::new(0.2, 0.3);
        y_r[2][0] = C64::new(0.2, 0.3);
        let pack = YukawaPack {
            y_nu: mat3_diag(0.1, 0.3, 1.0),
            y_e: mat3_diag(0.01, 0.05, 0.2),
            y_u: mat3_diag(0.02, 0.15, 1.0),
            y_d: mat3_diag(0.01, 0.04, 0.25),
            y_r,
        };
        let d_f = build_dirac_f(&pack);
        assert!(gamma_f.mul(&gamma_f).sub(&Mat96::identity()).frob_norm() < 1e-15);
        assert!(gamma_f.trace().re.abs() < 1e-15);
        assert!(d_f.dagger().sub(&d_f).frob_norm() < 1e-15);
        assert!(d_f.anticomm(&gamma_f).frob_norm() < 1e-15);
        assert!(d_f.j_conj().sub(&d_f).frob_norm() < 1e-15);
        assert!(gamma_f.j_conj().add(&gamma_f).frob_norm() < 1e-15);

        let sm_gens = build_sm_generators();
        let ps_gens = build_ps_generators();
        let sm_audit = audit_algebra(&sm_gens, &gamma_f, &d_f);
        let ps_audit = audit_algebra(&ps_gens, &gamma_f, &d_f);

        assert!(sm_audit.max_order_zero < 1e-14);
        assert!(sm_audit.max_order_one < 1e-14);
        assert_eq!(sm_audit.order_one_violations, 0);

        assert!(ps_audit.max_order_zero < 1e-14);
        assert!(ps_audit.max_order_one > 1.0);
        assert!(ps_audit.order_one_violations > 0);
    }

    #[test]
    fn test_sparse_comm_matches_dense() {
        let gamma_f = build_gamma_f();
        let pack = YukawaPack {
            y_nu: mat3_diag(0.2, 0.4, 1.0),
            y_e: mat3_diag(0.1, 0.2, 0.3),
            y_u: mat3_diag(0.1, 0.5, 1.0),
            y_d: mat3_diag(0.05, 0.1, 0.2),
            y_r: mat3_diag(0.3, 0.6, 0.9),
        };
        let d_f = build_dirac_f(&pack);
        let ps_gens = build_ps_generators();
        for (_, g) in ps_gens.iter().take(10) {
            let dense = d_f.comm(g);
            let sparse = comm_dense_sparse(&d_f, &g.to_sparse());
            assert!(dense.sub(&sparse).frob_norm() < 1e-14);
            let gc_dense = gamma_f.comm(g);
            let gc_sparse = comm_dense_sparse(&gamma_f, &g.to_sparse());
            assert!(gc_dense.sub(&gc_sparse).frob_norm() < 1e-14);
        }
    }

    #[test]
    fn test_24cell_geometry_and_d24_bare_obstruction() {
        let g = build_24cell_geometry();
        assert_eq!(g.vertex_count, 24);
        assert_eq!(g.edge_count, 96);
        assert_eq!(g.degree_min, 8);
        assert_eq!(g.degree_max, 8);
        assert_eq!(g.q4_half_int_edges, 32);
        assert!(g.group_2t_closed);
        assert!((g.tr_a1 - 0.0).abs() < 1e-12);
        assert!((g.tr_a2 - 192.0).abs() < 1e-12);
        assert!((g.eigenvalues_sorted[0] - 8.0).abs() < 1e-11);
        assert!((g.eigenvalues_sorted[23] + 4.0).abs() < 1e-11);

        let gamma_f = build_gamma_f();
        let d24_bare = build_d24_bare(false);
        let d24_proj = build_d24_bare(true);
        let sm_gens = build_sm_generators();
        let bare_audit = audit_algebra(&sm_gens, &gamma_f, &d24_bare);
        let proj_audit = audit_algebra(&sm_gens, &gamma_f, &d24_proj);
        assert!(bare_audit.max_order_one > 1.0);
        assert!(proj_audit.max_order_one < 1e-14);
    }

    #[test]
    fn test_gauge_traces_and_moments_identity() {
        let gt = build_gauge_traces();
        assert!((gt.tr_y2_one_gen_p - 10.0 / 3.0).abs() < 1e-14);
        assert!((gt.tr_t3l2_one_gen_p - 2.0).abs() < 1e-14);
        assert!((gt.tr_t3c2_one_gen_p - 2.0).abs() < 1e-14);
        assert!((gt.tr_q2_one_gen_p - 16.0 / 3.0).abs() < 1e-14);
        assert!((gt.sin2_theta_w_gut - 0.375).abs() < 1e-14);
        assert!(gt.anomaly_tr_y.abs() < 1e-14);
        assert!(gt.anomaly_tr_y3.abs() < 1e-14);
        assert!(gt.anomaly_tr_t3l2_y.abs() < 1e-14);
        assert!(gt.anomaly_tr_t3c2_y.abs() < 1e-14);

        let mut y_r = mat3_diag(0.3, 0.7, 1.5);
        y_r[0][1] = C64::new(0.11, 0.07);
        y_r[1][0] = C64::new(0.11, 0.07);
        let pack = YukawaPack {
            y_nu: mat3_diag(0.1, 0.3, 1.0),
            y_e: mat3_diag(0.01, 0.05, 0.2),
            y_u: mat3_diag(0.02, 0.15, 1.0),
            y_d: mat3_diag(0.01, 0.04, 0.25),
            y_r,
        };
        let d_f = build_dirac_f(&pack);
        let mom = compute_spectral_moments(&pack, &d_f);
        assert!(mom.tr_df2_err < 1e-12);
        assert!(mom.tr_df4_err < 1e-11);
    }

    #[test]
    fn test_rge_bare_vs_sigma() {
        let tri = run_gauge_triangle_audit(2000);
        assert!(tri.triangle_decades > 3.0 && tri.triangle_decades < 4.0);
        assert!(tri.pati_salam_m_ps_gev > 1e10 && tri.pati_salam_m_ps_gev < 1e15);
        let s_mz_tmp = rk4_sm(
            [tri.g1_mz, tri.g2_mz, tri.g3_mz, Y_T_MT_PDG, LAMBDA_H_MT_PDG],
            M_T_POLE_GEV,
            M_Z_GEV,
            500,
        );
        let s_mt = rk4_sm(
            [tri.g1_mz, tri.g2_mz, tri.g3_mz, s_mz_tmp[3], s_mz_tmp[4]],
            M_Z_GEV,
            M_T_POLE_GEV,
            500,
        );
        let s_uv = rk4_sm([s_mt[0], s_mt[1], s_mt[2], Y_T_MT_PDG, LAMBDA_H_MT_PDG], M_T_POLE_GEV, 1e17, 2000);
        let row = eval_sigma_point(s_uv, 1e17, 1e13, 1.24, 500, 1500);
        assert!((row.yt_at_mt - Y_T_MT_PDG).abs() < 1e-10);
        assert!(row.mh_pred_gev > 120.0 && row.mh_pred_gev < 135.0);
    }
}
