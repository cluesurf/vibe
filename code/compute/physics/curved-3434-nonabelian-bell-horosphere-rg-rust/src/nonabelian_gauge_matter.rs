#![forbid(unsafe_code)]
#![deny(warnings)]

//! Pillar 1: Exact Non-Abelian `SU(2)` Dynamical Gauge-Matter Vertex Algebra, Curved `{3,4,3,4}`
//! Diamond-Hinge Unitarity & Local Gauss-Law Commutation (`G_v^a = 0`, `a = 1, 2, 3`), and Exact
//! `SU(2)` Spin-Network Intertwiner Construction.

use nalgebra::{Complex as NComplex, DMatrix};
use num_complex::Complex64;
use serde::Serialize;

/// Directed edge `(src, dst)` in a finite simplicial 2-complex.
#[derive(Debug, Clone, Copy, Serialize)]
pub struct DirectedEdge {
    pub src: usize,
    pub dst: usize,
}

/// Oriented triangular plaquette `(e0, s0), (e1, s1), (e2, s2)`.
#[derive(Debug, Clone, Copy, Serialize)]
pub struct OrientedTriangle {
    pub edges: [usize; 3],
    pub signs: [i8; 3],
}

/// Finite oriented simplicial 2-complex with staggered matter parity `staggered[v] ∈ {0, 1}`.
#[derive(Debug, Clone)]
pub struct Su2Complex {
    pub num_vertices: usize,
    pub edges: Vec<DirectedEdge>,
    pub triangles: Vec<OrientedTriangle>,
    pub staggered: Vec<u8>,
}

impl Su2Complex {
    /// Curved 4-vertex, 5-link, 2-triangle diamond hinge connecting endpoints `A = v_0` and `B = v_3`.
    pub fn curved_diamond_hinge() -> Self {
        let edges = vec![
            DirectedEdge { src: 0, dst: 1 }, // e0
            DirectedEdge { src: 1, dst: 2 }, // e1 (shared hinge edge)
            DirectedEdge { src: 2, dst: 3 }, // e2
            DirectedEdge { src: 0, dst: 2 }, // e3
            DirectedEdge { src: 1, dst: 3 }, // e4
        ];
        let triangles = vec![
            OrientedTriangle {
                edges: [0, 1, 3],
                signs: [1, 1, -1],
            },
            OrientedTriangle {
                edges: [1, 2, 4],
                signs: [1, 1, -1],
            },
        ];
        let staggered = vec![1, 0, 1, 0];
        Self {
            num_vertices: 4,
            edges,
            triangles,
            staggered,
        }
    }
}

/// Exact `4 × 4` dynamical `SU(2)` matter doublet operators on `{|0⟩, |↑⟩, |↓⟩, |↑↓⟩}`.
pub struct Su2MatterOps {
    pub psi: [[[Complex64; 4]; 4]; 2],
    pub psi_dag: [[[Complex64; 4]; 4]; 2],
    pub q_gen: [[[Complex64; 4]; 4]; 3],
    pub num_diag: [usize; 4],
}

impl Su2MatterOps {
    pub fn build() -> Self {
        let z = Complex64::new(0.0, 0.0);
        let one = Complex64::new(1.0, 0.0);
        let half = Complex64::new(0.5, 0.0);
        let half_i = Complex64::new(0.0, 0.5);

        let mut psi = [[[z; 4]; 4]; 2];
        psi[0][0][1] = one;
        psi[0][2][3] = one;
        psi[1][0][2] = one;
        psi[1][1][3] = -one;

        let mut psi_dag = [[[z; 4]; 4]; 2];
        for c in 0..2 {
            for r in 0..4 {
                for col in 0..4 {
                    psi_dag[c][r][col] = psi[c][col][r].conj();
                }
            }
        }

        let mut q_gen = [[[z; 4]; 4]; 3];
        q_gen[0][1][2] = half;
        q_gen[0][2][1] = half;
        q_gen[1][1][2] = -half_i;
        q_gen[1][2][1] = half_i;
        q_gen[2][1][1] = half;
        q_gen[2][2][2] = -half;

        Self {
            psi,
            psi_dag,
            q_gen,
            num_diag: [0, 1, 1, 2],
        }
    }
}

/// Exact `5 × 5` minimal `SO(5)` `SU(2)` quantum-link operators matching Lean `so5U1`.
pub struct So5LinkOps {
    pub left: [[[Complex64; 5]; 5]; 3],
    pub right: [[[Complex64; 5]; 5]; 3],
    pub u_mat: [[[[Complex64; 5]; 5]; 2]; 2],
    pub u_dag: [[[[Complex64; 5]; 5]; 2]; 2],
    pub casimir_diag: [f64; 5],
}

impl So5LinkOps {
    pub fn build() -> Self {
        let z = Complex64::new(0.0, 0.0);
        let im = Complex64::new(0.0, 1.0);
        let half = Complex64::new(0.5, 0.0);
        let half_i = Complex64::new(0.0, 0.5);

        let mut left = [[[z; 5]; 5]; 3];
        left[0][1][3] = half;
        left[0][3][1] = half;
        left[0][2][4] = half;
        left[0][4][2] = half;
        left[1][1][3] = -half_i;
        left[1][3][1] = half_i;
        left[1][2][4] = -half_i;
        left[1][4][2] = half_i;
        left[2][1][1] = half;
        left[2][2][2] = half;
        left[2][3][3] = -half;
        left[2][4][4] = -half;

        let mut right = [[[z; 5]; 5]; 3];
        right[0][1][2] = half;
        right[0][2][1] = half;
        right[0][3][4] = half;
        right[0][4][3] = half;
        right[1][1][2] = -half_i;
        right[1][2][1] = half_i;
        right[1][3][4] = -half_i;
        right[1][4][3] = half_i;
        right[2][1][1] = half;
        right[2][2][2] = -half;
        right[2][3][3] = half;
        right[2][4][4] = -half;

        let mut u_mat = [[[[z; 5]; 5]; 2]; 2];
        u_mat[0][0][0][2] = im;
        u_mat[0][0][3][0] = im;
        u_mat[0][1][0][1] = -im;
        u_mat[0][1][4][0] = im;
        u_mat[1][0][0][4] = im;
        u_mat[1][0][1][0] = -im;
        u_mat[1][1][0][3] = -im;
        u_mat[1][1][2][0] = -im;

        let mut u_dag = [[[[z; 5]; 5]; 2]; 2];
        for i in 0..2 {
            for j in 0..2 {
                for r in 0..5 {
                    for c in 0..5 {
                        u_dag[i][j][r][c] = u_mat[j][i][c][r].conj();
                    }
                }
            }
        }

        Self {
            left,
            right,
            u_mat,
            u_dag,
            casimir_diag: [0.0, 0.75, 0.75, 0.75, 0.75],
        }
    }

    /// Exact `80 × 80` gauge-covariant non-Abelian hopping operator.
    pub fn edge_hopping_matrix_80(&self, matter: &Su2MatterOps) -> DMatrix<NComplex<f64>> {
        let mut h = DMatrix::<NComplex<f64>>::zeros(80, 80);
        for mu_r in 0..4 {
            for mv_r in 0..4 {
                for l_r in 0..5 {
                    let row = (mu_r * 4 + mv_r) * 5 + l_r;
                    for mu_c in 0..4 {
                        for mv_c in 0..4 {
                            for l_c in 0..5 {
                                let col = (mu_c * 4 + mv_c) * 5 + l_c;
                                let mut acc = Complex64::new(0.0, 0.0);
                                for i in 0..2 {
                                    for j in 0..2 {
                                        let a = matter.psi_dag[i][mu_r][mu_c]
                                            * matter.psi[j][mv_r][mv_c]
                                            * self.u_mat[i][j][l_r][l_c];
                                        let b = matter.psi_dag[j][mv_r][mv_c]
                                            * matter.psi[i][mu_r][mu_c]
                                            * self.u_mat[i][j][l_c][l_r].conj();
                                        acc += a + b;
                                    }
                                }
                                if acc.norm_sqr() > 1e-28 {
                                    h[(row, col)] = NComplex::new(acc.re, acc.im);
                                }
                            }
                        }
                    }
                }
            }
        }
        h
    }

    /// Exact `125 × 125` canonical `i`-phased Hermitian triangular plaquette operator.
    pub fn triangle_plaquette_matrix_125(&self, signs: [i8; 3]) -> DMatrix<NComplex<f64>> {
        let get_u = |s: i8, i: usize, j: usize| -> &[[Complex64; 5]; 5] {
            if s > 0 {
                &self.u_mat[i][j]
            } else {
                &self.u_dag[i][j]
            }
        };
        let mut h = DMatrix::<NComplex<f64>>::zeros(125, 125);
        for r0 in 0..5 {
            for r1 in 0..5 {
                for r2 in 0..5 {
                    let row = r0 * 25 + r1 * 5 + r2;
                    for c0 in 0..5 {
                        for c1 in 0..5 {
                            for c2 in 0..5 {
                                let mut val = Complex64::new(0.0, 0.0);
                                for a in 0..2 {
                                    for b in 0..2 {
                                        for c in 0..2 {
                                            let u0 = get_u(signs[0], a, b)[r0][c0];
                                            if u0.norm_sqr() == 0.0 {
                                                continue;
                                            }
                                            let u1 = get_u(signs[1], b, c)[r1][c1];
                                            if u1.norm_sqr() == 0.0 {
                                                continue;
                                            }
                                            let u2 = get_u(signs[2], c, a)[r2][c2];
                                            val += u0 * u1 * u2;
                                        }
                                    }
                                }
                                if val.norm_sqr() > 1e-24 {
                                    h[(row, c0 * 25 + c1 * 5 + c2)] = NComplex::new(val.re, val.im);
                                }
                            }
                        }
                    }
                }
            }
        }
        h
    }
}

/// Exact matrix exponential `exp(-i * angle * H)` for a Hermitian matrix `H`.
pub fn hermitian_exp_neg_i(h: &DMatrix<NComplex<f64>>, angle: f64) -> DMatrix<NComplex<f64>> {
    let n = h.nrows();
    let eig = h.clone().symmetric_eigen();
    let mut u = DMatrix::<NComplex<f64>>::zeros(n, n);
    for k in 0..n {
        let lam = eig.eigenvalues[k];
        let phase = NComplex::new((-angle * lam).cos(), (-angle * lam).sin());
        let col = eig.eigenvectors.column(k);
        for r in 0..n {
            let vr = col[r] * phase;
            for c in 0..n {
                u[(r, c)] += vr * col[c].conj();
            }
        }
    }
    u
}

/// Sparse row representation of a small local operator.
pub fn matrix_to_sparse_rows(m: &DMatrix<NComplex<f64>>) -> Vec<Vec<(usize, Complex64)>> {
    let n = m.nrows();
    let mut rows = vec![Vec::new(); n];
    for (r, row_vec) in rows.iter_mut().enumerate().take(n) {
        for c in 0..n {
            let v = m[(r, c)];
            if v.norm_sqr() > 1e-28 {
                row_vec.push((c, Complex64::new(v.re, v.im)));
            }
        }
    }
    rows
}

fn matrix_to_sparse_cols(m: &DMatrix<NComplex<f64>>) -> Vec<Vec<(usize, Complex64)>> {
    let n = m.nrows();
    let mut cols = vec![Vec::new(); n];
    for (c, col_vec) in cols.iter_mut().enumerate().take(n) {
        for r in 0..n {
            let v = m[(r, c)];
            if v.norm_sqr() > 1e-28 {
                col_vec.push((r, Complex64::new(v.re, v.im)));
            }
        }
    }
    cols
}

/// Exact orthonormal `SU(2)` singlet intertwiners for `k ∈ {0, 2, 4}` fundamental `j = 1/2` legs.
pub fn su2_singlet_intertwiners(k: usize) -> Vec<Vec<f64>> {
    match k {
        0 => vec![vec![1.0]],
        2 => {
            let s = std::f64::consts::FRAC_1_SQRT_2;
            vec![vec![0.0, s, -s, 0.0]]
        }
        4 => {
            let mut e1 = vec![0.0; 16];
            e1[0b0101] = 0.5;
            e1[0b0110] = -0.5;
            e1[0b1001] = -0.5;
            e1[0b1010] = 0.5;

            let inv_s3 = 1.0 / 3.0f64.sqrt();
            let mut e2 = vec![0.0; 16];
            e2[0b0011] = inv_s3;
            e2[0b1100] = inv_s3;
            e2[0b0101] = -0.5 * inv_s3;
            e2[0b0110] = -0.5 * inv_s3;
            e2[0b1001] = -0.5 * inv_s3;
            e2[0b1010] = -0.5 * inv_s3;
            vec![e1, e2]
        }
        _ => panic!("unsupported leg count k = {k} (expected even k <= 4)"),
    }
}

const POW4: [usize; 4] = [1, 4, 16, 64];
const POW5: [usize; 5] = [1, 5, 25, 125, 625];
const BARE_HINGE_DIM: usize = 256 * 3125; // 800,000

fn vec_norm(v: &[Complex64]) -> f64 {
    v.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn apply_edge_op_800k(
    psi: &[Complex64],
    edge: DirectedEdge,
    e_idx: usize,
    cols_80: &[Vec<(usize, Complex64)>],
) -> Vec<Complex64> {
    let mut out = vec![Complex64::new(0.0, 0.0); BARE_HINGE_DIM];
    let pu = POW4[edge.src] * 3125;
    let pv = POW4[edge.dst] * 3125;
    let pl = POW5[e_idx];
    for (col_idx, &amp) in psi.iter().enumerate() {
        if amp.norm_sqr() < 1e-34 {
            continue;
        }
        let m_code = col_idx / 3125;
        let l_code = col_idx % 3125;
        let mu = (m_code / POW4[edge.src]) % 4;
        let mv = (m_code / POW4[edge.dst]) % 4;
        let le = (l_code / pl) % 5;
        let base = col_idx - mu * pu - mv * pv - le * pl;
        let loc_c = (mu * 4 + mv) * 5 + le;
        for &(loc_r, val) in &cols_80[loc_c] {
            let r_l = loc_r % 5;
            let r_m = loc_r / 5;
            let r_u = r_m / 4;
            let r_v = r_m % 4;
            out[base + r_u * pu + r_v * pv + r_l * pl] += val * amp;
        }
    }
    out
}

fn apply_tri_op_800k(
    psi: &[Complex64],
    edges: [usize; 3],
    cols_125: &[Vec<(usize, Complex64)>],
) -> Vec<Complex64> {
    let mut out = vec![Complex64::new(0.0, 0.0); BARE_HINGE_DIM];
    let p0 = POW5[edges[0]];
    let p1 = POW5[edges[1]];
    let p2 = POW5[edges[2]];
    for (col_idx, &amp) in psi.iter().enumerate() {
        if amp.norm_sqr() < 1e-34 {
            continue;
        }
        let l_code = col_idx % 3125;
        let c0 = (l_code / p0) % 5;
        let c1 = (l_code / p1) % 5;
        let c2 = (l_code / p2) % 5;
        let base = col_idx - c0 * p0 - c1 * p1 - c2 * p2;
        let loc_c = c0 * 25 + c1 * 5 + c2;
        for &(loc_r, val) in &cols_125[loc_c] {
            let r0 = loc_r / 25;
            let r1 = (loc_r / 5) % 5;
            let r2 = loc_r % 5;
            out[base + r0 * p0 + r1 * p1 + r2 * p2] += val * amp;
        }
    }
    out
}

fn apply_diag_elec_mass_800k(
    cx: &Su2Complex,
    matter: &Su2MatterOps,
    links: &So5LinkOps,
    psi: &mut [Complex64],
    dt: f64,
    g_sq: f64,
    mass: f64,
) {
    let mut matter_energy = [0.0f64; 256];
    for (m_code, em) in matter_energy.iter_mut().enumerate() {
        let mut e = 0.0;
        for (v, &p4) in POW4.iter().enumerate() {
            let mv = (m_code / p4) % 4;
            let n_v = matter.num_diag[mv] as i32;
            let vac_n = if cx.staggered[v] == 1 { 2 } else { 0 };
            e += mass * ((n_v - vac_n).abs() as f64);
        }
        *em = e;
    }
    let mut link_energy = [0.0f64; 3125];
    for (l_code, el) in link_energy.iter_mut().enumerate() {
        let mut e = 0.0;
        for p in POW5 {
            let le = (l_code / p) % 5;
            e += g_sq * links.casimir_diag[le];
        }
        *el = e;
    }
    for (idx, amp) in psi.iter_mut().enumerate() {
        if amp.norm_sqr() < 1e-34 {
            continue;
        }
        let e = matter_energy[idx / 3125] + link_energy[idx % 3125];
        *amp *= Complex64::from_polar(1.0, -dt * e);
    }
}

fn apply_gauss_800k(
    cx: &Su2Complex,
    matter: &Su2MatterOps,
    links: &So5LinkOps,
    psi: &[Complex64],
    vertex: usize,
    color: usize,
) -> Vec<Complex64> {
    let mut out = vec![Complex64::new(0.0, 0.0); BARE_HINGE_DIM];
    let pv_stride = POW4[vertex] * 3125;
    let q_mat = &matter.q_gen[color];

    for (col_idx, &amp) in psi.iter().enumerate() {
        if amp.norm_sqr() < 1e-34 {
            continue;
        }
        let m_code = col_idx / 3125;
        let l_code = col_idx % 3125;

        let mv = (m_code / POW4[vertex]) % 4;
        let m_base = col_idx - mv * pv_stride;
        for (r, row) in q_mat.iter().enumerate() {
            let val = row[mv];
            if val.norm_sqr() > 1e-30 {
                out[m_base + r * pv_stride] += val * amp;
            }
        }

        for (e_idx, edge) in cx.edges.iter().enumerate() {
            let mat = if edge.src == vertex {
                &links.left[color]
            } else if edge.dst == vertex {
                &links.right[color]
            } else {
                continue;
            };
            let pl = POW5[e_idx];
            let le = (l_code / pl) % 5;
            let l_base = col_idx - le * pl;
            for (r, row) in mat.iter().enumerate() {
                let val = row[le];
                if val.norm_sqr() > 1e-30 {
                    out[l_base + r * pl] += val * amp;
                }
            }
        }
    }
    out
}

fn build_hinge_singlet_test_vector() -> Vec<Complex64> {
    let mut psi = vec![Complex64::new(0.0, 0.0); BARE_HINGE_DIM];
    let vac_m = 51usize;
    psi[vac_m * 3125] = Complex64::new(0.6, 0.2);

    let s2 = su2_singlet_intertwiners(2)[0].clone();
    for s_m0 in 0..2usize {
        for s_l0 in 0..2usize {
            let c0 = s2[s_m0 * 2 + s_l0];
            if c0 == 0.0 {
                continue;
            }
            for s_r0 in 0..2usize {
                for s_m1 in 0..2usize {
                    let c1 = s2[s_r0 * 2 + s_m1];
                    if c1 == 0.0 {
                        continue;
                    }
                    let m0 = 1 + s_m0;
                    let m1 = 1 + s_m1;
                    let l0 = 1 + s_l0 * 2 + s_r0;
                    let m_code = m0 + 4 * m1 + 16 * 3;
                    psi[m_code * 3125 + l0] += Complex64::new(0.5, -0.3) * (c0 * c1);
                }
            }
        }
    }

    for l0_s in 0..2usize {
        for l3_s in 0..2usize {
            let c_v0 = s2[l0_s * 2 + l3_s];
            if c_v0 == 0.0 {
                continue;
            }
            for l0_d in 0..2usize {
                for l1_s in 0..2usize {
                    let c_v1 = s2[l0_d * 2 + l1_s];
                    if c_v1 == 0.0 {
                        continue;
                    }
                    for l1_d in 0..2usize {
                        for l3_d in 0..2usize {
                            let c_v2 = s2[l1_d * 2 + l3_d];
                            if c_v2 == 0.0 {
                                continue;
                            }
                            let l0 = 1 + l0_s * 2 + l0_d;
                            let l1 = 1 + l1_s * 2 + l1_d;
                            let l3 = 1 + l3_s * 2 + l3_d;
                            let l_code = l0 + 5 * l1 + 125 * l3;
                            psi[vac_m * 3125 + l_code] +=
                                Complex64::new(0.3, 0.4) * (c_v0 * c_v1 * c_v2);
                        }
                    }
                }
            }
        }
    }

    let n = vec_norm(&psi);
    for z in &mut psi {
        *z /= n;
    }
    psi
}

fn build_hinge_nonsinglet_test_vector() -> Vec<Complex64> {
    let mut psi = vec![Complex64::new(0.0, 0.0); BARE_HINGE_DIM];
    let encode_m = |m0: usize, m1: usize, m2: usize, m3: usize| m0 + 4 * m1 + 16 * m2 + 64 * m3;
    let encode_l = |l0: usize, l1: usize, l2: usize, l3: usize, l4: usize| {
        l0 + 5 * l1 + 25 * l2 + 125 * l3 + 625 * l4
    };
    let entries: [(usize, usize, f64, f64); 8] = [
        (encode_m(1, 1, 3, 0), encode_l(1, 2, 0, 0, 0), 0.5, 0.2),
        (encode_m(2, 0, 1, 1), encode_l(3, 0, 4, 1, 0), -0.3, 0.4),
        (encode_m(3, 2, 2, 2), encode_l(2, 1, 0, 0, 3), 0.4, -0.2),
        (encode_m(0, 1, 0, 3), encode_l(4, 0, 1, 0, 2), 0.2, 0.5),
        (encode_m(1, 2, 3, 1), encode_l(1, 3, 0, 2, 0), -0.4, -0.1),
        (encode_m(3, 0, 3, 0), encode_l(1, 1, 1, 0, 0), 0.3, 0.3),
        (encode_m(2, 1, 2, 0), encode_l(2, 0, 0, 4, 1), 0.25, -0.35),
        (encode_m(1, 3, 1, 2), encode_l(3, 2, 3, 0, 0), -0.2, 0.45),
    ];
    for (m_code, l_code, re, im) in entries {
        psi[m_code * 3125 + l_code] = Complex64::new(re, im);
    }
    let n = vec_norm(&psi);
    for z in &mut psi {
        *z /= n;
    }
    psi
}

/// Audit summary for Pillar 1: Non-Abelian `SU(2)` Gauge-Matter Vertex Algebra & Curved Hinge QCA.
#[derive(Debug, Clone, Serialize)]
pub struct NonAbelianVertexAndHingeAudit {
    pub num_vertices: usize,
    pub num_edges: usize,
    pub num_triangles: usize,
    pub matter_site_dim: usize,
    pub link_dim: usize,
    pub edge_space_dim: usize,
    pub bare_hinge_hilbert_dim: usize,
    pub edge_hop_hermiticity_err: f64,
    pub edge_hop_gauss_comm_err: f64,
    pub edge_hop_unitarity_err: f64,
    pub edge_hop_unitary_gauss_comm_err: f64,
    pub plaquette_hermiticity_err: f64,
    pub singlet_initial_gauss_residual: f64,
    pub nonsinglet_initial_gauss_norm: f64,
    pub hinge_qca_unitarity_err_singlet: f64,
    pub hinge_qca_unitarity_err_nonsinglet: f64,
    pub hinge_qca_gauss_comm_err_singlet: f64,
    pub hinge_qca_gauss_comm_err_nonsinglet: f64,
    pub plaquette_noncommutator_norm_singlet: f64,
    pub plaquette_noncommutator_norm_nonsinglet: f64,
    pub passed: bool,
}

pub fn run_nonabelian_vertex_and_hinge_audit(smoke: bool) -> NonAbelianVertexAndHingeAudit {
    let cx = Su2Complex::curved_diamond_hinge();
    let matter = Su2MatterOps::build();
    let links = So5LinkOps::build();

    let h_hop_80 = links.edge_hopping_matrix_80(&matter);
    let edge_hop_hermiticity_err = (&h_hop_80 - h_hop_80.adjoint()).norm();

    let dt = 0.21;
    let g_sq = 2.4;
    let mass = 1.3;
    let hopping_j = 0.72;
    let plaq_k = 0.45;

    let u_hop_80 = hermitian_exp_neg_i(&h_hop_80, dt * hopping_j);
    let u_hop_dag_80 = hermitian_exp_neg_i(&h_hop_80, -dt * hopping_j);
    let id_80 = DMatrix::<NComplex<f64>>::identity(80, 80);
    let edge_hop_unitarity_err = (&u_hop_80.adjoint() * &u_hop_80 - &id_80).norm();

    let mut edge_hop_gauss_comm_err = 0.0f64;
    let mut edge_hop_unitary_gauss_comm_err = 0.0f64;
    for color in 0..3 {
        let mut g_u = DMatrix::<NComplex<f64>>::zeros(80, 80);
        let mut g_v = DMatrix::<NComplex<f64>>::zeros(80, 80);
        for mu in 0..4 {
            for mv in 0..4 {
                for l in 0..5 {
                    let col = (mu * 4 + mv) * 5 + l;
                    for r_m in 0..4 {
                        let q_u = matter.q_gen[color][r_m][mu];
                        if q_u.norm_sqr() > 1e-30 {
                            g_u[((r_m * 4 + mv) * 5 + l, col)] += NComplex::new(q_u.re, q_u.im);
                        }
                        let q_v = matter.q_gen[color][r_m][mv];
                        if q_v.norm_sqr() > 1e-30 {
                            g_v[((mu * 4 + r_m) * 5 + l, col)] += NComplex::new(q_v.re, q_v.im);
                        }
                    }
                    for r_l in 0..5 {
                        let l_val = links.left[color][r_l][l];
                        if l_val.norm_sqr() > 1e-30 {
                            g_u[((mu * 4 + mv) * 5 + r_l, col)] += NComplex::new(l_val.re, l_val.im);
                        }
                        let r_val = links.right[color][r_l][l];
                        if r_val.norm_sqr() > 1e-30 {
                            g_v[((mu * 4 + mv) * 5 + r_l, col)] += NComplex::new(r_val.re, r_val.im);
                        }
                    }
                }
            }
        }
        for g in [&g_u, &g_v] {
            edge_hop_gauss_comm_err = edge_hop_gauss_comm_err.max((&h_hop_80 * g - g * &h_hop_80).norm());
            edge_hop_unitary_gauss_comm_err =
                edge_hop_unitary_gauss_comm_err.max((&u_hop_80 * g - g * &u_hop_80).norm());
        }
    }

    let p_mat_125 = links.triangle_plaquette_matrix_125([1, 1, -1]);
    let plaquette_hermiticity_err = (&p_mat_125 - p_mat_125.adjoint()).norm();
    let u_plaq_125 = hermitian_exp_neg_i(&p_mat_125, dt * plaq_k);
    let u_plaq_dag_125 = hermitian_exp_neg_i(&p_mat_125, -dt * plaq_k);

    let p_cols_125 = matrix_to_sparse_cols(&p_mat_125);
    let u_hop_cols = matrix_to_sparse_cols(&u_hop_80);
    let u_hop_dag_cols = matrix_to_sparse_cols(&u_hop_dag_80);
    let u_plaq_cols = matrix_to_sparse_cols(&u_plaq_125);
    let u_plaq_dag_cols = matrix_to_sparse_cols(&u_plaq_dag_125);

    let apply_u_hinge = |psi0: &[Complex64]| -> Vec<Complex64> {
        let mut psi = psi0.to_vec();
        apply_diag_elec_mass_800k(&cx, &matter, &links, &mut psi, dt, g_sq, mass);
        for (e_idx, &edge) in cx.edges.iter().enumerate() {
            psi = apply_edge_op_800k(&psi, edge, e_idx, &u_hop_cols);
        }
        for tri in &cx.triangles {
            psi = apply_tri_op_800k(&psi, tri.edges, &u_plaq_cols);
        }
        psi
    };

    let apply_u_hinge_dag = |psi0: &[Complex64]| -> Vec<Complex64> {
        let mut psi = psi0.to_vec();
        for tri in cx.triangles.iter().rev() {
            psi = apply_tri_op_800k(&psi, tri.edges, &u_plaq_dag_cols);
        }
        for (e_idx, &edge) in cx.edges.iter().enumerate().rev() {
            psi = apply_edge_op_800k(&psi, edge, e_idx, &u_hop_dag_cols);
        }
        apply_diag_elec_mass_800k(&cx, &matter, &links, &mut psi, -dt, g_sq, mass);
        psi
    };

    let psi_singlet = build_hinge_singlet_test_vector();
    let psi_nonsinglet = build_hinge_nonsinglet_test_vector();

    let mut singlet_initial_gauss_residual = 0.0f64;
    let mut nonsinglet_initial_gauss_norm = 0.0f64;
    for v in 0..4 {
        for a in 0..3 {
            let gs = apply_gauss_800k(&cx, &matter, &links, &psi_singlet, v, a);
            singlet_initial_gauss_residual = singlet_initial_gauss_residual.max(vec_norm(&gs));
            let gn = apply_gauss_800k(&cx, &matter, &links, &psi_nonsinglet, v, a);
            nonsinglet_initial_gauss_norm = nonsinglet_initial_gauss_norm.max(vec_norm(&gn));
        }
    }

    let u_sing = apply_u_hinge(&psi_singlet);
    let back_sing = apply_u_hinge_dag(&u_sing);
    let diff_s: Vec<Complex64> = back_sing
        .iter()
        .zip(psi_singlet.iter())
        .map(|(a, b)| a - b)
        .collect();
    let hinge_qca_unitarity_err_singlet = vec_norm(&diff_s);

    let u_nonsing = apply_u_hinge(&psi_nonsinglet);
    let back_nonsing = apply_u_hinge_dag(&u_nonsing);
    let diff_n: Vec<Complex64> = back_nonsing
        .iter()
        .zip(psi_nonsinglet.iter())
        .map(|(a, b)| a - b)
        .collect();
    let hinge_qca_unitarity_err_nonsinglet = vec_norm(&diff_n);

    let mut hinge_qca_gauss_comm_err_singlet = 0.0f64;
    let mut hinge_qca_gauss_comm_err_nonsinglet = 0.0f64;
    let v_limit = if smoke { 2 } else { 4 };
    for v in 0..v_limit {
        for a in 0..3 {
            let g_ps = apply_gauss_800k(&cx, &matter, &links, &psi_singlet, v, a);
            let ug_ps = apply_u_hinge(&g_ps);
            let gu_ps = apply_gauss_800k(&cx, &matter, &links, &u_sing, v, a);
            let c_s: Vec<Complex64> = ug_ps.iter().zip(gu_ps.iter()).map(|(x, y)| x - y).collect();
            hinge_qca_gauss_comm_err_singlet = hinge_qca_gauss_comm_err_singlet.max(vec_norm(&c_s));

            let g_pn = apply_gauss_800k(&cx, &matter, &links, &psi_nonsinglet, v, a);
            let ug_pn = apply_u_hinge(&g_pn);
            let gu_pn = apply_gauss_800k(&cx, &matter, &links, &u_nonsing, v, a);
            let c_n: Vec<Complex64> = ug_pn.iter().zip(gu_pn.iter()).map(|(x, y)| x - y).collect();
            hinge_qca_gauss_comm_err_nonsinglet =
                hinge_qca_gauss_comm_err_nonsinglet.max(vec_norm(&c_n));
        }
    }

    let p0_edges = cx.triangles[0].edges;
    let p1_edges = cx.triangles[1].edges;

    let p01_s = apply_tri_op_800k(&apply_tri_op_800k(&psi_singlet, p1_edges, &p_cols_125), p0_edges, &p_cols_125);
    let p10_s = apply_tri_op_800k(&apply_tri_op_800k(&psi_singlet, p0_edges, &p_cols_125), p1_edges, &p_cols_125);
    let comm_s: Vec<Complex64> = p01_s.iter().zip(p10_s.iter()).map(|(x, y)| x - y).collect();
    let plaquette_noncommutator_norm_singlet = vec_norm(&comm_s);

    let p01_n = apply_tri_op_800k(&apply_tri_op_800k(&psi_nonsinglet, p1_edges, &p_cols_125), p0_edges, &p_cols_125);
    let p10_n = apply_tri_op_800k(&apply_tri_op_800k(&psi_nonsinglet, p0_edges, &p_cols_125), p1_edges, &p_cols_125);
    let comm_n: Vec<Complex64> = p01_n.iter().zip(p10_n.iter()).map(|(x, y)| x - y).collect();
    let plaquette_noncommutator_norm_nonsinglet = vec_norm(&comm_n);

    let passed = edge_hop_hermiticity_err < 1e-14
        && edge_hop_gauss_comm_err < 1e-14
        && edge_hop_unitarity_err < 1e-13
        && edge_hop_unitary_gauss_comm_err < 1e-13
        && plaquette_hermiticity_err < 1e-14
        && singlet_initial_gauss_residual < 1e-14
        && nonsinglet_initial_gauss_norm > 0.2
        && hinge_qca_unitarity_err_singlet < 1e-13
        && hinge_qca_unitarity_err_nonsinglet < 1e-13
        && hinge_qca_gauss_comm_err_singlet < 1e-13
        && hinge_qca_gauss_comm_err_nonsinglet < 1e-13
        && plaquette_noncommutator_norm_singlet > 0.05
        && plaquette_noncommutator_norm_nonsinglet > 0.05;

    NonAbelianVertexAndHingeAudit {
        num_vertices: cx.num_vertices,
        num_edges: cx.edges.len(),
        num_triangles: cx.triangles.len(),
        matter_site_dim: 4,
        link_dim: 5,
        edge_space_dim: 80,
        bare_hinge_hilbert_dim: BARE_HINGE_DIM,
        edge_hop_hermiticity_err,
        edge_hop_gauss_comm_err,
        edge_hop_unitarity_err,
        edge_hop_unitary_gauss_comm_err,
        plaquette_hermiticity_err,
        singlet_initial_gauss_residual,
        nonsinglet_initial_gauss_norm,
        hinge_qca_unitarity_err_singlet,
        hinge_qca_unitarity_err_nonsinglet,
        hinge_qca_gauss_comm_err_singlet,
        hinge_qca_gauss_comm_err_nonsinglet,
        plaquette_noncommutator_norm_singlet,
        plaquette_noncommutator_norm_nonsinglet,
        passed,
    }
}
