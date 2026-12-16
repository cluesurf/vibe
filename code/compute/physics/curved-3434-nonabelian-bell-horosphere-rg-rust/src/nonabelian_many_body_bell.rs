#![forbid(unsafe_code)]
#![deny(warnings)]

//! Pillar 2: LIVE Non-Abelian `SU(2)` (`3,200,000 -> 139` intertwiners) and Abelian `U(1)`
//! (`32,768 -> 67` Cluster B) Many-Body Curved `{3,4,3,4}` Bell Survival and Dynamical
//! Non-Overlapping Meson/Baryon String Breaking.

use std::collections::BTreeMap;

use nalgebra::{Complex as NComplex, DMatrix, Matrix3, Matrix4};
use num_complex::Complex64;
use serde::Serialize;

use crate::nonabelian_gauge_matter::{
    hermitian_exp_neg_i, matrix_to_sparse_rows, su2_singlet_intertwiners, So5LinkOps, Su2Complex,
    Su2MatterOps,
};

const POW4: [usize; 4] = [1, 4, 16, 64];
const POW5: [usize; 5] = [1, 5, 25, 125, 625];
const BARE_GM_DIM: usize = 256 * 3125; // 800,000
const BARE_FULL_COLOR_DIM: usize = 4 * BARE_GM_DIM; // 3,200,000

struct SpinNetState {
    entries: Vec<(usize, f64)>,
    active_links: usize,
    transverse_links: usize,
    matter_exc_count: usize,
    doublet_site_count: usize,
    baryon_site_count: usize,
    flux_a_casimir: f64,
    flux_b_casimir: f64,
    screen_a: bool,
    screen_b: bool,
    is_intact_tube: bool,
    is_broken_two_meson: bool,
}

#[derive(Clone, Copy)]
enum VertexLeg {
    ExtA,
    ExtB,
    Matter(usize),
    LinkSrc(usize),
    LinkDst(usize),
}

fn build_su2_hinge_physical_basis(cx: &Su2Complex) -> Vec<SpinNetState> {
    let mut basis = Vec::new();
    let ext_at = [true, false, false, true];

    for mask in 0usize..(1 << 5) {
        let mut active_deg = [0usize; 4];
        for (e_idx, edge) in cx.edges.iter().enumerate() {
            if (mask & (1 << e_idx)) != 0 {
                active_deg[edge.src] += 1;
                active_deg[edge.dst] += 1;
            }
        }
        let mut mat_is_doublet = [false; 4];
        let mut spin0_verts = Vec::new();
        for (v, is_dbl) in mat_is_doublet.iter_mut().enumerate() {
            let total_non_matter = active_deg[v] + usize::from(ext_at[v]);
            if total_non_matter % 2 == 1 {
                *is_dbl = true;
            } else {
                spin0_verts.push(v);
            }
        }
        let z = spin0_verts.len();
        if z % 2 != 0 {
            continue;
        }
        let need_full = z / 2;

        let mut matter_singlet_assignments = Vec::new();
        for sub in 0usize..(1 << z) {
            if sub.count_ones() as usize != need_full {
                continue;
            }
            let mut m_fixed = [0usize; 4];
            for (bit_idx, &v) in spin0_verts.iter().enumerate() {
                if (sub & (1 << bit_idx)) != 0 {
                    m_fixed[v] = 3;
                }
            }
            matter_singlet_assignments.push(m_fixed);
        }

        let mut vert_legs: Vec<Vec<VertexLeg>> = Vec::with_capacity(4);
        let mut vert_intertwiners: Vec<Vec<Vec<f64>>> = Vec::with_capacity(4);
        for (v, &is_dbl) in mat_is_doublet.iter().enumerate() {
            let mut legs = Vec::new();
            if v == 0 {
                legs.push(VertexLeg::ExtA);
            }
            if v == 3 {
                legs.push(VertexLeg::ExtB);
            }
            if is_dbl {
                legs.push(VertexLeg::Matter(v));
            }
            for (e_idx, edge) in cx.edges.iter().enumerate() {
                if (mask & (1 << e_idx)) != 0 {
                    if edge.src == v {
                        legs.push(VertexLeg::LinkSrc(e_idx));
                    }
                    if edge.dst == v {
                        legs.push(VertexLeg::LinkDst(e_idx));
                    }
                }
            }
            assert_eq!(legs.len() % 2, 0);
            let ints = su2_singlet_intertwiners(legs.len());
            vert_legs.push(legs);
            vert_intertwiners.push(ints);
        }

        let active_links = mask.count_ones() as usize;
        let transverse_links =
            usize::from((mask & (1 << 1)) != 0)
                + usize::from((mask & (1 << 2)) != 0)
                + usize::from((mask & (1 << 3)) != 0);
        let flux_a_casimir = 0.75
            * ((usize::from((mask & (1 << 0)) != 0) + usize::from((mask & (1 << 3)) != 0)) as f64);
        let flux_b_casimir = 0.75
            * ((usize::from((mask & (1 << 2)) != 0) + usize::from((mask & (1 << 4)) != 0)) as f64);

        for m_fixed in &matter_singlet_assignments {
            let mut matter_exc_count = 0usize;
            let mut doublet_site_count = 0usize;
            let mut baryon_site_count = 0usize;
            for v in 0..4 {
                let n_v: i32 = if mat_is_doublet[v] {
                    1
                } else if m_fixed[v] == 3 {
                    2
                } else {
                    0
                };
                let vac_n: i32 = if cx.staggered[v] == 1 { 2 } else { 0 };
                let exc = (n_v - vac_n).unsigned_abs() as usize;
                matter_exc_count += exc;
                if exc == 1 {
                    doublet_site_count += 1;
                } else if exc == 2 {
                    baryon_site_count += 1;
                }
            }
            let screen_a = mat_is_doublet[0];
            let screen_b = mat_is_doublet[3];
            let is_intact_tube = mask == ((1 << 0) | (1 << 4)) && matter_exc_count == 0;
            let is_broken_two_meson =
                mask == 0 && screen_a && screen_b && m_fixed[1] == 0 && m_fixed[2] == 3;

            for i0 in 0..vert_intertwiners[0].len() {
                for i1 in 0..vert_intertwiners[1].len() {
                    for i2 in 0..vert_intertwiners[2].len() {
                        for i3 in 0..vert_intertwiners[3].len() {
                            let ints = [
                                &vert_intertwiners[0][i0],
                                &vert_intertwiners[1][i1],
                                &vert_intertwiners[2][i2],
                                &vert_intertwiners[3][i3],
                            ];
                            let nz: Vec<Vec<(usize, f64)>> = ints
                                .iter()
                                .map(|vec| {
                                    vec.iter()
                                        .enumerate()
                                        .filter(|&(_, &c)| c.abs() > 1e-14)
                                        .map(|(cfg, &c)| (cfg, c))
                                        .collect()
                                })
                                .collect();

                            let mut entries_map = BTreeMap::<usize, f64>::new();
                            for &(c0, a0) in &nz[0] {
                                for &(c1, a1) in &nz[1] {
                                    for &(c2, a2) in &nz[2] {
                                        for &(c3, a3) in &nz[3] {
                                            let amp = a0 * a1 * a2 * a3;
                                            let cfgs = [c0, c1, c2, c3];
                                            let mut s_a = 0usize;
                                            let mut s_b = 0usize;
                                            let mut m_state = *m_fixed;
                                            let mut l_src = [0usize; 5];
                                            let mut l_dst = [0usize; 5];
                                            for v in 0..4 {
                                                let legs = &vert_legs[v];
                                                let k = legs.len();
                                                let cfg = cfgs[v];
                                                for (pos, &leg) in legs.iter().enumerate() {
                                                    let spin = (cfg >> (k - 1 - pos)) & 1;
                                                    match leg {
                                                        VertexLeg::ExtA => s_a = spin,
                                                        VertexLeg::ExtB => s_b = spin,
                                                        VertexLeg::Matter(mv) => {
                                                            m_state[mv] = 1 + spin;
                                                        }
                                                        VertexLeg::LinkSrc(e) => l_src[e] = spin,
                                                        VertexLeg::LinkDst(e) => l_dst[e] = spin,
                                                    }
                                                }
                                            }
                                            let ext_code = 2 * s_a + s_b;
                                            let m_code = m_state[0]
                                                + 4 * m_state[1]
                                                + 16 * m_state[2]
                                                + 64 * m_state[3];
                                            let mut l_code = 0usize;
                                            for e in 0..5 {
                                                let le = if (mask & (1 << e)) != 0 {
                                                    1 + 2 * l_src[e] + l_dst[e]
                                                } else {
                                                    0
                                                };
                                                l_code += le * POW5[e];
                                            }
                                            let bare_idx =
                                                ext_code * BARE_GM_DIM + m_code * 3125 + l_code;
                                            *entries_map.entry(bare_idx).or_insert(0.0) += amp;
                                        }
                                    }
                                }
                            }
                            let entries: Vec<(usize, f64)> = entries_map
                                .into_iter()
                                .filter(|&(_, v)| v.abs() > 1e-14)
                                .collect();
                            basis.push(SpinNetState {
                                entries,
                                active_links,
                                transverse_links,
                                matter_exc_count,
                                doublet_site_count,
                                baryon_site_count,
                                flux_a_casimir,
                                flux_b_casimir,
                                screen_a,
                                screen_b,
                                is_intact_tube,
                                is_broken_two_meson,
                            });
                        }
                    }
                }
            }
        }
    }

    basis
}

fn sparse_gauss_residual(
    cx: &Su2Complex,
    matter: &Su2MatterOps,
    links: &So5LinkOps,
    entries: &[(usize, f64)],
    vertex: usize,
    color: usize,
) -> f64 {
    let mut out = BTreeMap::<usize, Complex64>::new();
    let half = Complex64::new(0.5, 0.0);
    let half_i = Complex64::new(0.0, 0.5);
    let ext_t: [[Complex64; 2]; 2] = match color {
        0 => [[Complex64::new(0.0, 0.0), half], [half, Complex64::new(0.0, 0.0)]],
        1 => [[Complex64::new(0.0, 0.0), -half_i], [half_i, Complex64::new(0.0, 0.0)]],
        2 => [[half, Complex64::new(0.0, 0.0)], [Complex64::new(0.0, 0.0), -half]],
        _ => unreachable!(),
    };

    for &(bare_idx, amp_re) in entries {
        let amp = Complex64::new(amp_re, 0.0);
        let ext_code = bare_idx / BARE_GM_DIM;
        let rem = bare_idx % BARE_GM_DIM;
        let m_code = rem / 3125;
        let l_code = rem % 3125;

        if vertex == 0 {
            let s_a = ext_code / 2;
            let s_b = ext_code % 2;
            for (r, row) in ext_t.iter().enumerate() {
                let val = row[s_a];
                if val.norm_sqr() > 1e-30 {
                    let target = (2 * r + s_b) * BARE_GM_DIM + rem;
                    *out.entry(target).or_insert_with(|| Complex64::new(0.0, 0.0)) += val * amp;
                }
            }
        } else if vertex == 3 {
            let s_a = ext_code / 2;
            let s_b = ext_code % 2;
            for (r, row) in ext_t.iter().enumerate() {
                let val = row[s_b];
                if val.norm_sqr() > 1e-30 {
                    let target = (2 * s_a + r) * BARE_GM_DIM + rem;
                    *out.entry(target).or_insert_with(|| Complex64::new(0.0, 0.0)) += val * amp;
                }
            }
        }

        let mv = (m_code / POW4[vertex]) % 4;
        let m_base = m_code - mv * POW4[vertex];
        for (r, row) in matter.q_gen[color].iter().enumerate() {
            let val = row[mv];
            if val.norm_sqr() > 1e-30 {
                let target = ext_code * BARE_GM_DIM + (m_base + r * POW4[vertex]) * 3125 + l_code;
                *out.entry(target).or_insert_with(|| Complex64::new(0.0, 0.0)) += val * amp;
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
            let le = (l_code / POW5[e_idx]) % 5;
            let l_base = l_code - le * POW5[e_idx];
            for (r, row) in mat.iter().enumerate() {
                let val = row[le];
                if val.norm_sqr() > 1e-30 {
                    let target = ext_code * BARE_GM_DIM + m_code * 3125 + (l_base + r * POW5[e_idx]);
                    *out.entry(target).or_insert_with(|| Complex64::new(0.0, 0.0)) += val * amp;
                }
            }
        }
    }
    out.values().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn project_edge_hopping(
    cx: &Su2Complex,
    basis: &[SpinNetState],
    inv_index: &BTreeMap<usize, Vec<(usize, f64)>>,
    e_idx: usize,
    h_hop_rows_80: &[Vec<(usize, Complex64)>],
) -> (DMatrix<NComplex<f64>>, f64) {
    let d = basis.len();
    let edge = cx.edges[e_idx];
    let mut mat = DMatrix::<NComplex<f64>>::zeros(d, d);
    let mut max_leak = 0.0f64;

    let mut cols_80 = vec![Vec::<(usize, Complex64)>::new(); 80];
    for (r, row) in h_hop_rows_80.iter().enumerate() {
        for &(c, val) in row {
            cols_80[c].push((r, val));
        }
    }

    for (col_b, st) in basis.iter().enumerate() {
        let mut h_psi = BTreeMap::<usize, Complex64>::new();
        for &(bare_idx, amp_re) in &st.entries {
            let amp = Complex64::new(amp_re, 0.0);
            let ext_code = bare_idx / BARE_GM_DIM;
            let rem = bare_idx % BARE_GM_DIM;
            let m_code = rem / 3125;
            let l_code = rem % 3125;
            let mu = (m_code / POW4[edge.src]) % 4;
            let mv = (m_code / POW4[edge.dst]) % 4;
            let le = (l_code / POW5[e_idx]) % 5;
            let m_base = m_code - mu * POW4[edge.src] - mv * POW4[edge.dst];
            let l_base = l_code - le * POW5[e_idx];
            let loc_c = (mu * 4 + mv) * 5 + le;
            for &(loc_r, val) in &cols_80[loc_c] {
                let r_l = loc_r % 5;
                let r_m = loc_r / 5;
                let r_u = r_m / 4;
                let r_v = r_m % 4;
                let target = ext_code * BARE_GM_DIM
                    + (m_base + r_u * POW4[edge.src] + r_v * POW4[edge.dst]) * 3125
                    + (l_base + r_l * POW5[e_idx]);
                *h_psi.entry(target).or_insert_with(|| Complex64::new(0.0, 0.0)) += val * amp;
            }
        }
        let mut col_dots = BTreeMap::<usize, Complex64>::new();
        for (&bare_idx, &z) in &h_psi {
            if let Some(hits) = inv_index.get(&bare_idx) {
                for &(row_b, coeff) in hits {
                    *col_dots
                        .entry(row_b)
                        .or_insert_with(|| Complex64::new(0.0, 0.0)) += z * coeff;
                }
            }
        }
        let mut residual = h_psi;
        for (row_b, z) in col_dots {
            mat[(row_b, col_b)] = NComplex::new(z.re, z.im);
            for &(bare_idx, coeff) in &basis[row_b].entries {
                *residual
                    .entry(bare_idx)
                    .or_insert_with(|| Complex64::new(0.0, 0.0)) -= z * coeff;
            }
        }
        let leak = residual.values().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
        max_leak = max_leak.max(leak);
    }
    (mat, max_leak)
}

fn project_triangle_plaquette(
    basis: &[SpinNetState],
    inv_index: &BTreeMap<usize, Vec<(usize, f64)>>,
    edges: [usize; 3],
    p_rows_125: &[Vec<(usize, Complex64)>],
) -> (DMatrix<NComplex<f64>>, f64) {
    let d = basis.len();
    let mut mat = DMatrix::<NComplex<f64>>::zeros(d, d);
    let mut max_leak = 0.0f64;

    let mut cols_125 = vec![Vec::<(usize, Complex64)>::new(); 125];
    for (r, row) in p_rows_125.iter().enumerate() {
        for &(c, val) in row {
            cols_125[c].push((r, val));
        }
    }
    let p0 = POW5[edges[0]];
    let p1 = POW5[edges[1]];
    let p2 = POW5[edges[2]];

    for (col_b, st) in basis.iter().enumerate() {
        let mut p_psi = BTreeMap::<usize, Complex64>::new();
        for &(bare_idx, amp_re) in &st.entries {
            let amp = Complex64::new(amp_re, 0.0);
            let ext_code = bare_idx / BARE_GM_DIM;
            let rem = bare_idx % BARE_GM_DIM;
            let m_code = rem / 3125;
            let l_code = rem % 3125;
            let c0 = (l_code / p0) % 5;
            let c1 = (l_code / p1) % 5;
            let c2 = (l_code / p2) % 5;
            let l_base = l_code - c0 * p0 - c1 * p1 - c2 * p2;
            let loc_c = c0 * 25 + c1 * 5 + c2;
            for &(loc_r, val) in &cols_125[loc_c] {
                let r0 = loc_r / 25;
                let r1 = (loc_r / 5) % 5;
                let r2 = loc_r % 5;
                let target =
                    ext_code * BARE_GM_DIM + m_code * 3125 + (l_base + r0 * p0 + r1 * p1 + r2 * p2);
                *p_psi.entry(target).or_insert_with(|| Complex64::new(0.0, 0.0)) += val * amp;
            }
        }
        let mut col_dots = BTreeMap::<usize, Complex64>::new();
        for (&bare_idx, &z) in &p_psi {
            if let Some(hits) = inv_index.get(&bare_idx) {
                for &(row_b, coeff) in hits {
                    *col_dots
                        .entry(row_b)
                        .or_insert_with(|| Complex64::new(0.0, 0.0)) += z * coeff;
                }
            }
        }
        let mut residual = p_psi;
        for (row_b, z) in col_dots {
            mat[(row_b, col_b)] = NComplex::new(z.re, z.im);
            for &(bare_idx, coeff) in &basis[row_b].entries {
                *residual
                    .entry(bare_idx)
                    .or_insert_with(|| Complex64::new(0.0, 0.0)) -= z * coeff;
            }
        }
        let leak = residual.values().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
        max_leak = max_leak.max(leak);
    }
    (mat, max_leak)
}

fn apply_dense_unitary(u: &DMatrix<NComplex<f64>>, src: &[Complex64], dst: &mut [Complex64]) {
    let d = src.len();
    for (r, out_r) in dst.iter_mut().enumerate().take(d) {
        let mut acc = Complex64::new(0.0, 0.0);
        for (c, &s_c) in src.iter().enumerate().take(d) {
            let v = u[(r, c)];
            acc += Complex64::new(v.re, v.im) * s_c;
        }
        *out_r = acc;
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct TwoQubitBellMetrics {
    pub trace_err: f64,
    pub purity: f64,
    pub concurrence: f64,
    pub negativity: f64,
    pub horodecki_m1: f64,
    pub horodecki_m2: f64,
    pub horodecki_chsh: f64,
    pub garg_mermin_chsh_eta_90: f64,
    pub garg_mermin_chsh_eta_85: f64,
}

fn pauli_mat(idx: usize) -> [[NComplex<f64>; 2]; 2] {
    let z = NComplex::new(0.0, 0.0);
    let o = NComplex::new(1.0, 0.0);
    let i = NComplex::new(0.0, 1.0);
    match idx {
        0 => [[z, o], [o, z]],
        1 => [[z, -i], [i, z]],
        2 => [[o, z], [z, -o]],
        _ => unreachable!(),
    }
}

pub fn analyze_two_qubit_rho(rho: &Matrix4<NComplex<f64>>) -> TwoQubitBellMetrics {
    let tr = rho.trace().re;
    let trace_err = (tr - 1.0).abs();
    let purity = (rho * rho).trace().re;

    let mut t_mat = Matrix3::<f64>::zeros();
    for a in 0..3 {
        let sa = pauli_mat(a);
        for b in 0..3 {
            let sb = pauli_mat(b);
            let mut val = NComplex::new(0.0, 0.0);
            for (c0, sa_row) in sa.iter().enumerate() {
                for (c1, sb_row) in sb.iter().enumerate() {
                    let c = c0 * 2 + c1;
                    for (r0, &sa_val) in sa_row.iter().enumerate() {
                        for (r1, &sb_val) in sb_row.iter().enumerate() {
                            let r = r0 * 2 + r1;
                            val += rho[(r, c)] * sa_val * sb_val;
                        }
                    }
                }
            }
            t_mat[(a, b)] = val.re;
        }
    }

    let ttt = t_mat.transpose() * t_mat;
    let eig_t = ttt.symmetric_eigen();
    let mut m_vals = [eig_t.eigenvalues[0], eig_t.eigenvalues[1], eig_t.eigenvalues[2]];
    m_vals.sort_by(|a, b| b.total_cmp(a));
    let m1 = m_vals[0].max(0.0);
    let m2 = m_vals[1].max(0.0);
    let horodecki_chsh = 2.0 * (m1 + m2).sqrt();
    let gm = |eta: f64| -> f64 { eta * eta * horodecki_chsh + 2.0 * (1.0 - eta) * (1.0 - eta) };

    let mut rho_pt = Matrix4::<NComplex<f64>>::zeros();
    for r0 in 0..2 {
        for r1 in 0..2 {
            for c0 in 0..2 {
                for c1 in 0..2 {
                    rho_pt[(r0 * 2 + c1, c0 * 2 + r1)] = rho[(r0 * 2 + r1, c0 * 2 + c1)];
                }
            }
        }
    }
    let pt_eigs = rho_pt.symmetric_eigen().eigenvalues;
    let negativity: f64 = pt_eigs.iter().filter(|&&x| x < 0.0).map(|&x| -x).sum();

    let eig_rho = rho.symmetric_eigen();
    let mut sqrt_rho = Matrix4::<NComplex<f64>>::zeros();
    for k in 0..4 {
        let lam = eig_rho.eigenvalues[k].max(0.0).sqrt();
        let col = eig_rho.eigenvectors.column(k);
        for r in 0..4 {
            for c in 0..4 {
                sqrt_rho[(r, c)] += col[r] * col[c].conj() * lam;
            }
        }
    }
    let mut sy_sy = Matrix4::<NComplex<f64>>::zeros();
    sy_sy[(0, 3)] = NComplex::new(-1.0, 0.0);
    sy_sy[(1, 2)] = NComplex::new(1.0, 0.0);
    sy_sy[(2, 1)] = NComplex::new(1.0, 0.0);
    sy_sy[(3, 0)] = NComplex::new(-1.0, 0.0);

    let rho_tilde = sy_sy * rho.map(|z| z.conj()) * sy_sy;
    let r_sq = sqrt_rho * rho_tilde * sqrt_rho;
    let r_eigs = r_sq.symmetric_eigen().eigenvalues;
    let mut lambdas: Vec<f64> = r_eigs.iter().map(|&x| x.max(0.0).sqrt()).collect();
    lambdas.sort_by(|a, b| b.total_cmp(a));
    let concurrence = (lambdas[0] - lambdas[1] - lambdas[2] - lambdas[3]).max(0.0);

    TwoQubitBellMetrics {
        trace_err,
        purity,
        concurrence,
        negativity,
        horodecki_m1: m1,
        horodecki_m2: m2,
        horodecki_chsh,
        garg_mermin_chsh_eta_90: gm(0.90),
        garg_mermin_chsh_eta_85: gm(0.85),
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct NonAbelianStringBreakingPoint {
    pub mass: f64,
    pub g_sq: f64,
    pub string_length_l: usize,
    pub ratio_2m_over_sigma_su2_l: f64,
    pub phase_label: String,
    pub intact_tube_prob_avg: f64,
    pub broken_two_meson_prob_avg: f64,
    pub meson_pair_count_avg: f64,
    pub baryon_site_avg: f64,
    pub total_pair_count_avg: f64,
    pub transverse_flux_avg: f64,
    pub min_horodecki_chsh: f64,
    pub avg_horodecki_chsh: f64,
    pub final_horodecki_chsh: f64,
    pub avg_garg_mermin_eta_90: f64,
    pub avg_concurrence: f64,
    pub avg_negativity: f64,
    pub avg_purity: f64,
    pub bell_violates_horodecki: bool,
    pub bell_violates_garg_mermin_90: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct U1ClusterBBenchmark {
    pub full_bulk_hilbert_dim: usize,
    pub gauss_invariant_bulk_dim: usize,
    pub bell_plus_bulk_sector_dim: usize,
    pub confined_avg_horodecki_chsh: f64,
    pub confined_avg_garg_mermin_90: f64,
    pub broken_avg_horodecki_chsh: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct NonAbelianManyBodyBellAudit {
    pub num_vertices: usize,
    pub num_edges: usize,
    pub num_triangles: usize,
    pub bare_color_bulk_dim: usize,
    pub su2_gauss_invariant_bulk_dim: usize,
    pub bell_plus_bulk_sector_dim: usize,
    pub symmetry_compression_ratio: f64,
    pub max_basis_gauss_residual: f64,
    pub max_basis_orthonormality_err: f64,
    pub max_operator_subspace_leakage: f64,
    pub phys_plaquette_noncommutator_norm: f64,
    pub casimir_c2_fundamental: f64,
    pub string_length_l: usize,
    pub g_sq: f64,
    pub sigma_su2: f64,
    pub bare_string_energy: f64,
    pub critical_mass_m_c: f64,
    pub qca_steps: usize,
    pub dt: f64,
    pub max_norm_drift: f64,
    pub max_rho_trace_err: f64,
    pub max_meson_baryon_partition_err: f64,
    pub confined_benchmark: NonAbelianStringBreakingPoint,
    pub broken_benchmark: NonAbelianStringBreakingPoint,
    pub scan: Vec<NonAbelianStringBreakingPoint>,
    pub u1_cluster_b_benchmark: U1ClusterBBenchmark,
    pub passed: bool,
}

fn run_u1_cluster_b_benchmark() -> U1ClusterBBenchmark {
    let edges: [(usize, usize); 9] = [
        (0, 1),
        (1, 2),
        (2, 3),
        (0, 4),
        (4, 1),
        (4, 2),
        (1, 5),
        (5, 2),
        (5, 3),
    ];
    let triangles: [([usize; 3], [i8; 3]); 4] = [
        ([3, 4, 0], [1, 1, -1]),
        ([4, 1, 5], [1, 1, -1]),
        ([6, 7, 1], [1, 1, -1]),
        ([7, 2, 8], [1, 1, -1]),
    ];
    let staggered: [i32; 6] = [1, 0, 1, 0, 0, 1];
    let static_charges: [i32; 6] = [1, 0, 0, -1, 0, 0];

    let full_bulk_dim = 1usize << 15; // 32,768
    let mut basis = Vec::new();
    let mut state_to_idx = BTreeMap::new();
    for s in 0..full_bulk_dim {
        let mut g = [0i32; 6];
        for (e_idx, &(u, v)) in edges.iter().enumerate() {
            if (s & (1usize << (6 + e_idx))) != 0 {
                g[u] += 1;
                g[v] -= 1;
            }
        }
        for v in 0..6 {
            let n_v = if (s & (1usize << v)) != 0 { 1 } else { 0 };
            g[v] -= n_v - staggered[v];
        }
        if g == static_charges {
            let idx = basis.len();
            basis.push(s);
            state_to_idx.insert(s, idx);
        }
    }
    let d = basis.len();
    let vac_matter = (1usize << 0) | (1usize << 2) | (1usize << 5);
    let string_state = vac_matter | (1usize << 6) | (1usize << 7) | (1usize << 8);
    let string_idx = state_to_idx[&string_state];

    let mut hop_pairs = Vec::with_capacity(9);
    for (e_idx, &(u, v)) in edges.iter().enumerate() {
        let u_bit = 1usize << u;
        let v_bit = 1usize << v;
        let l_bit = 1usize << (6 + e_idx);
        let mut pairs = Vec::new();
        for (idx, &s) in basis.iter().enumerate() {
            if (s & u_bit) != 0 && (s & v_bit) == 0 && (s & l_bit) != 0 {
                let partner = ((s ^ u_bit) | v_bit) ^ l_bit;
                pairs.push((idx, state_to_idx[&partner]));
            }
        }
        hop_pairs.push(pairs);
    }

    let mut plaq_pairs = Vec::with_capacity(4);
    for &(te, ts) in &triangles {
        let mut toggle = 0usize;
        let mut fwd = 0usize;
        for k in 0..3 {
            let bit = 1usize << (6 + te[k]);
            toggle |= bit;
            if ts[k] > 0 {
                fwd |= bit;
            }
        }
        let mut pairs = Vec::new();
        for (idx, &s) in basis.iter().enumerate() {
            if (s & toggle) == fwd {
                pairs.push((idx, state_to_idx[&(s ^ toggle)]));
            }
        }
        plaq_pairs.push(pairs);
    }

    let mut link_count = Vec::with_capacity(d);
    let mut matter_exc = Vec::with_capacity(d);
    let mut flux_a = Vec::with_capacity(d);
    let mut flux_b = Vec::with_capacity(d);
    let mut screen_a = Vec::with_capacity(d);
    let mut screen_b = Vec::with_capacity(d);
    for &s in &basis {
        link_count.push((s >> 6).count_ones() as usize);
        let mut exc = 0usize;
        for (v, &st) in staggered.iter().enumerate() {
            let n_v = if (s & (1usize << v)) != 0 { 1 } else { 0 };
            exc += (n_v - st).unsigned_abs() as usize;
        }
        matter_exc.push(exc);
        flux_a.push(((s >> 6) & 1) as i32 + ((s >> 9) & 1) as i32);
        flux_b.push(((s >> 8) & 1) as i32 + ((s >> 14) & 1) as i32);
        screen_a.push(if (s & 1) == 0 { 1 } else { 0 });
        screen_b.push(if (s & (1 << 3)) != 0 { 1 } else { 0 });
    }

    let eval_mass = |mass: f64| -> (f64, f64) {
        let g_sq: f64 = 4.0;
        let dt: f64 = 0.08;
        let j_hop: f64 = 0.9;
        let k_plaq: f64 = 0.35;
        let lam_z: f64 = 0.9;
        let lam_x: f64 = 1.05;
        let sz_a = [1.0, 1.0, -1.0, -1.0];
        let sz_b = [1.0, -1.0, 1.0, -1.0];
        let ch = (dt * j_hop).cos();
        let sh = Complex64::new(0.0, -(dt * j_hop).sin());
        let cp = (dt * k_plaq).cos();
        let sp = Complex64::new(0.0, -(dt * k_plaq).sin());
        let cx_hf = (dt * lam_x).cos();
        let sx_hf = Complex64::new(0.0, -(dt * lam_x).sin());

        let mut psi = vec![Complex64::new(0.0, 0.0); 4 * d];
        let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
        psi[string_idx] = Complex64::new(inv_s2, 0.0);
        psi[3 * d + string_idx] = Complex64::new(inv_s2, 0.0);

        let mut sum_chsh = 0.0;
        let mut sum_gm90 = 0.0;
        let mut count = 0usize;
        for step in 1..=80usize {
            for s_idx in 0..4 {
                let off = s_idx * d;
                for b in 0..d {
                    let e = 0.5 * g_sq * (link_count[b] as f64)
                        + mass * (matter_exc[b] as f64)
                        + lam_z * (sz_a[s_idx] * (flux_a[b] as f64) + sz_b[s_idx] * (flux_b[b] as f64));
                    psi[off + b] *= Complex64::from_polar(1.0, -dt * e);
                }
            }
            for b in 0..d {
                if screen_a[b] == 1 {
                    for &(i0, i1) in &[(0usize, 2usize), (1usize, 3usize)] {
                        let a = psi[i0 * d + b];
                        let c = psi[i1 * d + b];
                        psi[i0 * d + b] = a * cx_hf + c * sx_hf;
                        psi[i1 * d + b] = a * sx_hf + c * cx_hf;
                    }
                }
                if screen_b[b] == 1 {
                    for &(i0, i1) in &[(0usize, 1usize), (2usize, 3usize)] {
                        let a = psi[i0 * d + b];
                        let c = psi[i1 * d + b];
                        psi[i0 * d + b] = a * cx_hf + c * sx_hf;
                        psi[i1 * d + b] = a * sx_hf + c * cx_hf;
                    }
                }
            }
            for pairs in &hop_pairs {
                for s_idx in 0..4 {
                    let off = s_idx * d;
                    for &(i, j) in pairs {
                        let a = psi[off + i];
                        let c = psi[off + j];
                        psi[off + i] = a * ch + c * sh;
                        psi[off + j] = a * sh + c * ch;
                    }
                }
            }
            for pairs in &plaq_pairs {
                for s_idx in 0..4 {
                    let off = s_idx * d;
                    for &(i, j) in pairs {
                        let a = psi[off + i];
                        let c = psi[off + j];
                        psi[off + i] = a * cp + c * sp;
                        psi[off + j] = a * sp + c * cp;
                    }
                }
            }
            if step >= 20 {
                let mut rho = Matrix4::<NComplex<f64>>::zeros();
                for i in 0..4 {
                    for j in 0..4 {
                        let mut acc = Complex64::new(0.0, 0.0);
                        for b in 0..d {
                            acc += psi[i * d + b] * psi[j * d + b].conj();
                        }
                        rho[(i, j)] = NComplex::new(acc.re, acc.im);
                    }
                }
                let m = analyze_two_qubit_rho(&rho);
                sum_chsh += m.horodecki_chsh;
                sum_gm90 += m.garg_mermin_chsh_eta_90;
                count += 1;
            }
        }
        (sum_chsh / (count as f64), sum_gm90 / (count as f64))
    };

    let (confined_chsh, confined_gm90) = eval_mass(9.0);
    let (broken_chsh, _) = eval_mass(0.45);
    U1ClusterBBenchmark {
        full_bulk_hilbert_dim: full_bulk_dim,
        gauss_invariant_bulk_dim: d,
        bell_plus_bulk_sector_dim: 4 * d,
        confined_avg_horodecki_chsh: confined_chsh,
        confined_avg_garg_mermin_90: confined_gm90,
        broken_avg_horodecki_chsh: broken_chsh,
    }
}

pub fn run_nonabelian_many_body_bell_audit(smoke: bool) -> NonAbelianManyBodyBellAudit {
    let cx = Su2Complex::curved_diamond_hinge();
    let matter = Su2MatterOps::build();
    let links = So5LinkOps::build();

    let basis = build_su2_hinge_physical_basis(&cx);
    let d = basis.len();

    let mut max_basis_gauss_residual = 0.0f64;
    for st in &basis {
        for v in 0..4 {
            for a in 0..3 {
                let res = sparse_gauss_residual(&cx, &matter, &links, &st.entries, v, a);
                max_basis_gauss_residual = max_basis_gauss_residual.max(res);
            }
        }
    }

    let mut inv_index = BTreeMap::<usize, Vec<(usize, f64)>>::new();
    for (idx, st) in basis.iter().enumerate() {
        for &(bare_idx, coeff) in &st.entries {
            inv_index.entry(bare_idx).or_default().push((idx, coeff));
        }
    }
    let mut max_basis_orthonormality_err = 0.0f64;
    for (i, st) in basis.iter().enumerate() {
        let mut dots = BTreeMap::<usize, f64>::new();
        for &(bare_idx, c_i) in &st.entries {
            for &(j, c_j) in &inv_index[&bare_idx] {
                *dots.entry(j).or_insert(0.0) += c_i * c_j;
            }
        }
        for (j, val) in dots {
            let target = if i == j { 1.0 } else { 0.0 };
            max_basis_orthonormality_err = max_basis_orthonormality_err.max((val - target).abs());
        }
    }

    let h_hop_80 = links.edge_hopping_matrix_80(&matter);
    let h_hop_rows = matrix_to_sparse_rows(&h_hop_80);
    let p_125 = links.triangle_plaquette_matrix_125([1, 1, -1]);
    let p_rows = matrix_to_sparse_rows(&p_125);

    let mut max_operator_subspace_leakage = 0.0f64;
    let mut hop_mats = Vec::with_capacity(5);
    for e_idx in 0..5 {
        let (m, leak) = project_edge_hopping(&cx, &basis, &inv_index, e_idx, &h_hop_rows);
        max_operator_subspace_leakage = max_operator_subspace_leakage.max(leak);
        hop_mats.push(m);
    }
    let mut plaq_mats = Vec::with_capacity(2);
    for tri in &cx.triangles {
        let (m, leak) = project_triangle_plaquette(&basis, &inv_index, tri.edges, &p_rows);
        max_operator_subspace_leakage = max_operator_subspace_leakage.max(leak);
        plaq_mats.push(m);
    }

    let phys_plaq_comm = &plaq_mats[0] * &plaq_mats[1] - &plaq_mats[1] * &plaq_mats[0];
    let phys_plaquette_noncommutator_norm = phys_plaq_comm.norm();

    let intact_idx = basis
        .iter()
        .position(|st| st.is_intact_tube)
        .expect("intact SU(2) flux tube state in physical sector");
    let broken_idx = basis
        .iter()
        .position(|st| st.is_broken_two_meson)
        .expect("broken SU(2) two-meson state in physical sector");

    let g_sq = 4.0;
    let sigma_su2 = 0.75 * g_sq;
    let string_length_l = 2usize;
    let bare_string_energy = sigma_su2 * (string_length_l as f64); // 6.0
    let critical_mass = 0.5 * bare_string_energy; // 3.0
    let hopping_j = 0.85;
    let plaq_k = 0.35;
    let lam_z = 0.90;
    let lam_x = 1.05;
    let dt = 0.075;
    let qca_steps = if smoke { 60usize } else { 100usize };
    let sample_start = if smoke { 15usize } else { 25usize };

    let u_hops: Vec<DMatrix<NComplex<f64>>> = hop_mats
        .iter()
        .map(|h| hermitian_exp_neg_i(h, dt * hopping_j))
        .collect();
    let u_plaqs: Vec<DMatrix<NComplex<f64>>> = plaq_mats
        .iter()
        .map(|p| hermitian_exp_neg_i(p, dt * plaq_k))
        .collect();

    let masses: &[f64] = if smoke {
        &[0.45, 2.25, 3.00, 9.00]
    } else {
        &[0.45, 0.90, 1.50, 2.25, 2.70, 3.00, 3.60, 4.80, 6.60, 9.00]
    };
    let mut scan = Vec::with_capacity(masses.len());
    let mut max_norm_drift = 0.0f64;
    let mut max_rho_trace_err = 0.0f64;
    let mut max_meson_baryon_partition_err = 0.0f64;

    let sz_a = [1.0, 1.0, -1.0, -1.0];
    let sz_b = [1.0, -1.0, 1.0, -1.0];
    let ca = (dt * lam_x).cos();
    let sa = Complex64::new(0.0, -(dt * lam_x).sin());
    let mut scratch = vec![Complex64::new(0.0, 0.0); d];

    for &mass in masses {
        let mut psi = vec![Complex64::new(0.0, 0.0); 4 * d];
        let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
        psi[intact_idx] = Complex64::new(inv_s2, 0.0);
        psi[3 * d + intact_idx] = Complex64::new(inv_s2, 0.0);

        let mut sum_intact = 0.0;
        let mut sum_broken = 0.0;
        let mut sum_meson = 0.0;
        let mut sum_baryon = 0.0;
        let mut sum_total_pair = 0.0;
        let mut sum_trans = 0.0;
        let mut sum_chsh = 0.0;
        let mut sum_gm90 = 0.0;
        let mut sum_conc = 0.0;
        let mut sum_neg = 0.0;
        let mut sum_pur = 0.0;
        let mut min_chsh = f64::INFINITY;
        let mut final_chsh = 0.0;
        let mut count = 0usize;

        for step in 1..=qca_steps {
            for s_idx in 0..4 {
                let off = s_idx * d;
                for (b, st) in basis.iter().enumerate() {
                    let e_diag = sigma_su2 * (st.active_links as f64)
                        + mass * (st.matter_exc_count as f64)
                        + lam_z * (sz_a[s_idx] * st.flux_a_casimir + sz_b[s_idx] * st.flux_b_casimir);
                    psi[off + b] *= Complex64::from_polar(1.0, -dt * e_diag);
                }
            }
            for (b, st) in basis.iter().enumerate() {
                if st.screen_a {
                    for &(i0, i1) in &[(0usize, 2usize), (1usize, 3usize)] {
                        let a = psi[i0 * d + b];
                        let c = psi[i1 * d + b];
                        psi[i0 * d + b] = a * ca + c * sa;
                        psi[i1 * d + b] = a * sa + c * ca;
                    }
                }
                if st.screen_b {
                    for &(i0, i1) in &[(0usize, 1usize), (2usize, 3usize)] {
                        let a = psi[i0 * d + b];
                        let c = psi[i1 * d + b];
                        psi[i0 * d + b] = a * ca + c * sa;
                        psi[i1 * d + b] = a * sa + c * ca;
                    }
                }
            }
            for u_h in &u_hops {
                for s_idx in 0..4 {
                    let off = s_idx * d;
                    apply_dense_unitary(u_h, &psi[off..off + d], &mut scratch);
                    psi[off..off + d].copy_from_slice(&scratch);
                }
            }
            for u_p in &u_plaqs {
                for s_idx in 0..4 {
                    let off = s_idx * d;
                    apply_dense_unitary(u_p, &psi[off..off + d], &mut scratch);
                    psi[off..off + d].copy_from_slice(&scratch);
                }
            }

            let norm_sq: f64 = psi.iter().map(|z| z.norm_sqr()).sum();
            max_norm_drift = max_norm_drift.max((norm_sq - 1.0).abs());

            if step >= sample_start {
                let mut rho = Matrix4::<NComplex<f64>>::zeros();
                for i in 0..4 {
                    for j in 0..4 {
                        let mut acc = Complex64::new(0.0, 0.0);
                        for b in 0..d {
                            acc += psi[i * d + b] * psi[j * d + b].conj();
                        }
                        rho[(i, j)] = NComplex::new(acc.re, acc.im);
                    }
                }
                let metrics = analyze_two_qubit_rho(&rho);
                max_rho_trace_err = max_rho_trace_err.max(metrics.trace_err);

                let mut p_intact = 0.0;
                let mut p_broken = 0.0;
                let mut meson_avg = 0.0;
                let mut baryon_avg = 0.0;
                let mut total_pair_avg = 0.0;
                let mut trans_avg = 0.0;
                for s_idx in 0..4 {
                    let off = s_idx * d;
                    p_intact += psi[off + intact_idx].norm_sqr();
                    p_broken += psi[off + broken_idx].norm_sqr();
                    for (b, st) in basis.iter().enumerate() {
                        let prob = psi[off + b].norm_sqr();
                        meson_avg += prob * (st.doublet_site_count as f64) * 0.5;
                        baryon_avg += prob * (st.baryon_site_count as f64);
                        total_pair_avg += prob * (st.matter_exc_count as f64) * 0.5;
                        trans_avg += prob * (st.transverse_links as f64);
                    }
                }

                sum_intact += p_intact;
                sum_broken += p_broken;
                sum_meson += meson_avg;
                sum_baryon += baryon_avg;
                sum_total_pair += total_pair_avg;
                sum_trans += trans_avg;
                sum_chsh += metrics.horodecki_chsh;
                sum_gm90 += metrics.garg_mermin_chsh_eta_90;
                sum_conc += metrics.concurrence;
                sum_neg += metrics.negativity;
                sum_pur += metrics.purity;
                min_chsh = min_chsh.min(metrics.horodecki_chsh);
                final_chsh = metrics.horodecki_chsh;
                count += 1;
            }
        }

        let inv_n = 1.0 / (count as f64);
        let ratio = (2.0 * mass) / bare_string_energy;
        let avg_chsh = sum_chsh * inv_n;
        let avg_gm90 = sum_gm90 * inv_n;
        let m_avg = sum_meson * inv_n;
        let b_avg = sum_baryon * inv_n;
        let t_avg = sum_total_pair * inv_n;
        max_meson_baryon_partition_err =
            max_meson_baryon_partition_err.max((m_avg + b_avg - t_avg).abs());
        let phase_label = if ratio < 0.95 {
            "broken_screened".to_string()
        } else if ratio <= 1.05 {
            "crossover".to_string()
        } else {
            "confined_unbroken".to_string()
        };

        scan.push(NonAbelianStringBreakingPoint {
            mass,
            g_sq,
            string_length_l,
            ratio_2m_over_sigma_su2_l: ratio,
            phase_label,
            intact_tube_prob_avg: sum_intact * inv_n,
            broken_two_meson_prob_avg: sum_broken * inv_n,
            meson_pair_count_avg: m_avg,
            baryon_site_avg: b_avg,
            total_pair_count_avg: t_avg,
            transverse_flux_avg: sum_trans * inv_n,
            min_horodecki_chsh: min_chsh,
            avg_horodecki_chsh: avg_chsh,
            final_horodecki_chsh: final_chsh,
            avg_garg_mermin_eta_90: avg_gm90,
            avg_concurrence: sum_conc * inv_n,
            avg_negativity: sum_neg * inv_n,
            avg_purity: sum_pur * inv_n,
            bell_violates_horodecki: avg_chsh > 2.0,
            bell_violates_garg_mermin_90: avg_gm90 > 2.0,
        });
    }

    let broken_benchmark = scan[0].clone();
    let confined_benchmark = scan[scan.len() - 1].clone();
    let u1_cluster_b_benchmark = run_u1_cluster_b_benchmark();

    let passed = d == 139
        && max_basis_gauss_residual < 1e-14
        && max_basis_orthonormality_err < 1e-14
        && max_operator_subspace_leakage < 1e-13
        && phys_plaquette_noncommutator_norm > 1.0
        && max_norm_drift < 1e-12
        && max_rho_trace_err < 1e-12
        && max_meson_baryon_partition_err < 1e-12
        && confined_benchmark.avg_horodecki_chsh > 2.75
        && confined_benchmark.avg_garg_mermin_eta_90 > 2.26
        && broken_benchmark.avg_horodecki_chsh < 1.0
        && broken_benchmark.meson_pair_count_avg > confined_benchmark.meson_pair_count_avg + 0.5
        && broken_benchmark.baryon_site_avg > confined_benchmark.baryon_site_avg + 0.5
        && u1_cluster_b_benchmark.full_bulk_hilbert_dim == 32_768
        && u1_cluster_b_benchmark.gauss_invariant_bulk_dim == 67
        && u1_cluster_b_benchmark.confined_avg_horodecki_chsh > 2.2
        && u1_cluster_b_benchmark.broken_avg_horodecki_chsh < 2.0;

    NonAbelianManyBodyBellAudit {
        num_vertices: cx.num_vertices,
        num_edges: cx.edges.len(),
        num_triangles: cx.triangles.len(),
        bare_color_bulk_dim: BARE_FULL_COLOR_DIM,
        su2_gauss_invariant_bulk_dim: d,
        bell_plus_bulk_sector_dim: 4 * d,
        symmetry_compression_ratio: (BARE_FULL_COLOR_DIM as f64) / (d as f64),
        max_basis_gauss_residual,
        max_basis_orthonormality_err,
        max_operator_subspace_leakage,
        phys_plaquette_noncommutator_norm,
        casimir_c2_fundamental: 0.75,
        string_length_l,
        g_sq,
        sigma_su2,
        bare_string_energy,
        critical_mass_m_c: critical_mass,
        qca_steps,
        dt,
        max_norm_drift,
        max_rho_trace_err,
        max_meson_baryon_partition_err,
        confined_benchmark,
        broken_benchmark,
        scan,
        u1_cluster_b_benchmark,
        passed,
    }
}
