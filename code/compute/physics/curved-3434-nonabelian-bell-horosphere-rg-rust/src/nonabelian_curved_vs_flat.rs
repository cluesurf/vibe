#![forbid(unsafe_code)]
#![deny(warnings)]

//! Pillar 3: Curved `{3,4,3,4}` Hyperbolic Fan vs Flat `D_4` Strip Non-Abelian `SU(2)` Casimir
//! String Tension, `883`-State `CurvedFan(3)` Spin-Network Spectrum, and Exact DAG Transfer Gap.

use std::collections::{BTreeMap, VecDeque};

use nalgebra::{Complex as NComplex, DMatrix};
use num_complex::Complex64;
use serde::Serialize;

use crate::nonabelian_gauge_matter::{
    su2_singlet_intertwiners, DirectedEdge, OrientedTriangle, So5LinkOps,
};

struct PureGaugeComplex {
    num_vertices: usize,
    edges: Vec<DirectedEdge>,
    triangles: Vec<OrientedTriangle>,
    spine_edge_count: usize,
    outer_detour_length: usize,
    src_vertex: usize,
    dst_vertex: usize,
}

impl PureGaugeComplex {
    fn flat_strip(l: usize) -> Self {
        let num_vertices = 2 * l + 2;
        let w = |k: usize| l + 1 + k;
        let mut edges = Vec::new();
        let mut edge_map = BTreeMap::<(usize, usize), usize>::new();
        let mut add_edge = |u: usize, v: usize| -> usize {
            if let Some(&idx) = edge_map.get(&(u, v)) {
                idx
            } else {
                let idx = edges.len();
                edges.push(DirectedEdge { src: u, dst: v });
                edge_map.insert((u, v), idx);
                idx
            }
        };

        let mut spine = Vec::with_capacity(l);
        for k in 0..l {
            spine.push(add_edge(k, k + 1));
        }
        let r0 = add_edge(0, w(0));
        let mut rungs = vec![r0];
        for k in 1..=l {
            rungs.push(add_edge(w(k), k));
        }
        let mut rail = Vec::with_capacity(l);
        for k in 0..l {
            rail.push(add_edge(w(k), w(k + 1)));
        }
        let mut diag = Vec::with_capacity(l);
        for k in 0..l {
            diag.push(add_edge(k, w(k + 1)));
        }

        let mut triangles = Vec::with_capacity(2 * l);
        triangles.push(OrientedTriangle {
            edges: [r0, rail[0], diag[0]],
            signs: [1, 1, -1],
        });
        triangles.push(OrientedTriangle {
            edges: [diag[0], rungs[1], spine[0]],
            signs: [1, 1, -1],
        });
        for k in 1..l {
            triangles.push(OrientedTriangle {
                edges: [rungs[k], diag[k], rail[k]],
                signs: [1, 1, -1],
            });
            triangles.push(OrientedTriangle {
                edges: [diag[k], rungs[k + 1], spine[k]],
                signs: [1, 1, -1],
            });
        }

        Self {
            num_vertices,
            edges,
            triangles,
            spine_edge_count: l,
            outer_detour_length: l + 2,
            src_vertex: 0,
            dst_vertex: l,
        }
    }

    fn curved_fan(l: usize) -> Self {
        let num_vertices = 3 * l + 1;
        let u = |j: usize| l + 1 + j;
        let mut edges = Vec::new();
        let mut edge_map = BTreeMap::<(usize, usize), usize>::new();
        let mut add_edge = |a: usize, b: usize| -> usize {
            if let Some(&idx) = edge_map.get(&(a, b)) {
                idx
            } else {
                let idx = edges.len();
                edges.push(DirectedEdge { src: a, dst: b });
                edge_map.insert((a, b), idx);
                idx
            }
        };

        let mut spine = Vec::with_capacity(l);
        for k in 0..l {
            spine.push(add_edge(k, k + 1));
        }
        let mut outer = Vec::with_capacity(2 * l - 1);
        for j in 0..(2 * l - 1) {
            outer.push(add_edge(u(j), u(j + 1)));
        }
        let mut left_spoke = Vec::with_capacity(l);
        let mut diag = Vec::with_capacity(l);
        let mut right_spoke = Vec::with_capacity(l);
        for k in 0..l {
            left_spoke.push(add_edge(k, u(2 * k)));
            diag.push(add_edge(k, u(2 * k + 1)));
            right_spoke.push(add_edge(u(2 * k + 1), k + 1));
        }

        let mut triangles = Vec::with_capacity(3 * l - 1);
        for k in 0..l {
            triangles.push(OrientedTriangle {
                edges: [left_spoke[k], outer[2 * k], diag[k]],
                signs: [1, 1, -1],
            });
            triangles.push(OrientedTriangle {
                edges: [diag[k], right_spoke[k], spine[k]],
                signs: [1, 1, -1],
            });
        }
        for k in 0..(l - 1) {
            triangles.push(OrientedTriangle {
                edges: [right_spoke[k], left_spoke[k + 1], outer[2 * k + 1]],
                signs: [1, 1, -1],
            });
        }

        Self {
            num_vertices,
            edges,
            triangles,
            spine_edge_count: l,
            outer_detour_length: 2 * l + 1,
            src_vertex: 0,
            dst_vertex: l,
        }
    }

    fn solve_u1_sector(&self, g_sq: f64, plaq_k: f64, with_sources: bool) -> PureGaugeSpectrum {
        let bare_string: u64 = if with_sources {
            (1u64 << self.spine_edge_count) - 1
        } else {
            0u64
        };
        let mut basis = vec![bare_string];
        let mut idx_map = BTreeMap::<u64, usize>::new();
        idx_map.insert(bare_string, 0);
        let mut queue = VecDeque::new();
        queue.push_back(bare_string);

        let plaq_masks: Vec<(u64, u64)> = self
            .triangles
            .iter()
            .map(|tri| {
                let mut toggle = 0u64;
                let mut fwd = 0u64;
                for k in 0..3 {
                    let bit = 1u64 << tri.edges[k];
                    toggle |= bit;
                    if tri.signs[k] > 0 {
                        fwd |= bit;
                    }
                }
                (toggle, fwd)
            })
            .collect();

        while let Some(st) = queue.pop_front() {
            for &(toggle, fwd) in &plaq_masks {
                let masked = st & toggle;
                if masked == fwd || masked == (toggle ^ fwd) {
                    let next = st ^ toggle;
                    if let std::collections::btree_map::Entry::Vacant(entry) = idx_map.entry(next) {
                        let nid = basis.len();
                        entry.insert(nid);
                        basis.push(next);
                        queue.push_back(next);
                    }
                }
            }
        }

        let dim = basis.len();
        let mut h = DMatrix::<f64>::zeros(dim, dim);
        let spine_mask: u64 = (1u64 << self.spine_edge_count) - 1;
        let mut trans_counts = Vec::with_capacity(dim);
        for (i, &st) in basis.iter().enumerate() {
            let total = st.count_ones() as usize;
            trans_counts.push((st & !spine_mask).count_ones() as usize);
            h[(i, i)] = 0.5 * g_sq * (total as f64);
            for &(toggle, fwd) in &plaq_masks {
                let masked = st & toggle;
                if masked == fwd || masked == (toggle ^ fwd) {
                    let j = idx_map[&(st ^ toggle)];
                    h[(i, j)] -= plaq_k;
                }
            }
        }
        let eig = h.symmetric_eigen();
        let mut order: Vec<usize> = (0..dim).collect();
        order.sort_by(|&a, &b| eig.eigenvalues[a].total_cmp(&eig.eigenvalues[b]));
        let gs_e = eig.eigenvalues[order[0]];
        let ex_e = if dim > 1 { eig.eigenvalues[order[1]] } else { gs_e };
        let gs = eig.eigenvectors.column(order[0]);
        let bare_weight = gs[0] * gs[0];
        let mut mean_trans = 0.0;
        for i in 0..dim {
            mean_trans += (gs[i] * gs[i]) * (trans_counts[i] as f64);
        }
        let e_bare = if with_sources {
            0.5 * g_sq * (self.spine_edge_count as f64)
        } else {
            0.0
        };
        PureGaugeSpectrum {
            parity_subgraph_count: dim,
            sector_dim: dim,
            ground_energy: gs_e,
            vacuum_energy: 0.0,
            static_potential_v_qq: gs_e,
            first_excited_energy: ex_e,
            transverse_gap: ex_e - gs_e,
            plaquette_energy_shift: gs_e - e_bare,
            bare_string_weight: bare_weight,
            mean_transverse_links: mean_trans,
        }
    }

    fn solve_u1(&self, g_sq: f64, plaq_k: f64) -> PureGaugeSpectrum {
        let mut sp = self.solve_u1_sector(g_sq, plaq_k, true);
        let vac = self.solve_u1_sector(g_sq, plaq_k, false);
        sp.vacuum_energy = vac.ground_energy;
        sp.static_potential_v_qq = sp.ground_energy - vac.ground_energy;
        sp
    }

    fn solve_su2_sector(
        &self,
        ops: &So5LinkOps,
        g_sq: f64,
        plaq_k: f64,
        with_sources: bool,
    ) -> PureGaugeSpectrum {
        let e_count = self.edges.len();
        let v_count = self.num_vertices;
        let spine_mask: u32 = if with_sources {
            (1u32 << self.spine_edge_count) - 1
        } else {
            0u32
        };

        #[derive(Clone)]
        struct SnBasis {
            mask: u32,
            vert_int_idx: Vec<u8>,
        }

        let mut basis = Vec::<SnBasis>::new();
        let mut parity_subgraph_count = 0usize;

        for mask in 0u32..(1u32 << e_count) {
            let mut deg = vec![0usize; v_count];
            for (e_idx, edge) in self.edges.iter().enumerate() {
                if (mask & (1u32 << e_idx)) != 0 {
                    deg[edge.src] += 1;
                    deg[edge.dst] += 1;
                }
            }
            let mut ok = true;
            for (v, &dv) in deg.iter().enumerate() {
                let ext = usize::from(with_sources && (v == self.src_vertex || v == self.dst_vertex));
                if (dv + ext) % 2 != 0 {
                    ok = false;
                    break;
                }
            }
            if !ok {
                continue;
            }
            parity_subgraph_count += 1;

            let choices: Vec<usize> = (0..v_count)
                .map(|v| {
                    let k = deg[v]
                        + usize::from(with_sources && (v == self.src_vertex || v == self.dst_vertex));
                    su2_singlet_intertwiners(k).len()
                })
                .collect();

            let total_ints: usize = choices.iter().product();
            for mut code in 0..total_ints {
                let mut vert_int_idx = vec![0u8; v_count];
                for v in 0..v_count {
                    vert_int_idx[v] = (code % choices[v]) as u8;
                    code /= choices[v];
                }
                basis.push(SnBasis { mask, vert_int_idx });
            }
        }

        let dim = basis.len();
        let p_125 = ops.triangle_plaquette_matrix_125([1, 1, -1]);

        let vertex_legs = |v: usize, mask: u32| -> Vec<usize> {
            let mut legs = Vec::new();
            if with_sources && (v == self.src_vertex || v == self.dst_vertex) {
                legs.push(0);
            }
            for (e_idx, edge) in self.edges.iter().enumerate() {
                if (mask & (1u32 << e_idx)) != 0 {
                    if edge.src == v {
                        legs.push(1 + 2 * e_idx);
                    }
                    if edge.dst == v {
                        legs.push(2 + 2 * e_idx);
                    }
                }
            }
            legs
        };

        let mut h = DMatrix::<NComplex<f64>>::zeros(dim, dim);
        for (i, st) in basis.iter().enumerate() {
            let active = st.mask.count_ones() as f64;
            h[(i, i)] = NComplex::new(0.75 * g_sq * active, 0.0);
        }

        for tri in &self.triangles {
            let [e0, e1, e2] = tri.edges;
            let tri_edge_mask = (1u32 << e0) | (1u32 << e1) | (1u32 << e2);
            let mut tri_verts = Vec::with_capacity(3);
            for &e in &tri.edges {
                let edge = self.edges[e];
                if !tri_verts.contains(&edge.src) {
                    tri_verts.push(edge.src);
                }
                if !tri_verts.contains(&edge.dst) {
                    tri_verts.push(edge.dst);
                }
            }
            tri_verts.sort_unstable();
            assert_eq!(tri_verts.len(), 3);

            let mut buckets = BTreeMap::<(u32, Vec<u8>), Vec<usize>>::new();
            for (idx, st) in basis.iter().enumerate() {
                let ext_mask = st.mask & !tri_edge_mask;
                let mut ext_ints = Vec::with_capacity(v_count - 3);
                for (v, &iv) in st.vert_int_idx.iter().enumerate() {
                    if !tri_verts.contains(&v) {
                        ext_ints.push(iv);
                    }
                }
                buckets.entry((ext_mask, ext_ints)).or_default().push(idx);
            }

            for indices in buckets.values() {
                let mut local_tensors: Vec<Vec<(usize, usize, f64)>> = Vec::with_capacity(indices.len());
                for &b_idx in indices {
                    let st = &basis[b_idx];
                    let mut entries = Vec::new();
                    let mut v_nz = Vec::with_capacity(3);
                    let mut v_leg_lists = Vec::with_capacity(3);
                    for &v in &tri_verts {
                        let legs = vertex_legs(v, st.mask);
                        let ints = su2_singlet_intertwiners(legs.len());
                        let vec = &ints[st.vert_int_idx[v] as usize];
                        let nz: Vec<(usize, f64)> = vec
                            .iter()
                            .enumerate()
                            .filter(|&(_, &c)| c.abs() > 1e-14)
                            .map(|(cfg, &c)| (cfg, c))
                            .collect();
                        v_leg_lists.push(legs);
                        v_nz.push(nz);
                    }
                    let act = [
                        (st.mask & (1u32 << e0)) != 0,
                        (st.mask & (1u32 << e1)) != 0,
                        (st.mask & (1u32 << e2)) != 0,
                    ];

                    for &(c0, a0) in &v_nz[0] {
                        for &(c1, a1) in &v_nz[1] {
                            for &(c2, a2) in &v_nz[2] {
                                let amp = a0 * a1 * a2;
                                let cfgs = [c0, c1, c2];
                                let mut ext_code = 0usize;
                                let mut tri_src = [0usize; 3];
                                let mut tri_dst = [0usize; 3];
                                for lv in 0..3 {
                                    let legs = &v_leg_lists[lv];
                                    let k = legs.len();
                                    let cfg = cfgs[lv];
                                    for (pos, &leg) in legs.iter().enumerate() {
                                        let spin = (cfg >> (k - 1 - pos)) & 1;
                                        if leg == 1 + 2 * e0 {
                                            tri_src[0] = spin;
                                        } else if leg == 2 + 2 * e0 {
                                            tri_dst[0] = spin;
                                        } else if leg == 1 + 2 * e1 {
                                            tri_src[1] = spin;
                                        } else if leg == 2 + 2 * e1 {
                                            tri_dst[1] = spin;
                                        } else if leg == 1 + 2 * e2 {
                                            tri_src[2] = spin;
                                        } else if leg == 2 + 2 * e2 {
                                            tri_dst[2] = spin;
                                        } else {
                                            ext_code = (ext_code << 1) | spin;
                                        }
                                    }
                                }
                                let d0 = if act[0] { 1 + 2 * tri_src[0] + tri_dst[0] } else { 0 };
                                let d1 = if act[1] { 1 + 2 * tri_src[1] + tri_dst[1] } else { 0 };
                                let d2 = if act[2] { 1 + 2 * tri_src[2] + tri_dst[2] } else { 0 };
                                let loc_125 = d0 * 25 + d1 * 5 + d2;
                                entries.push((ext_code, loc_125, amp));
                            }
                        }
                    }
                    local_tensors.push(entries);
                }

                for (li, &bi) in indices.iter().enumerate() {
                    let ti = &local_tensors[li];
                    for (lj, &bj) in indices.iter().enumerate().skip(li) {
                        let tj = &local_tensors[lj];
                        if (basis[bi].mask ^ basis[bj].mask) != tri_edge_mask {
                            continue;
                        }
                        let mut val = NComplex::new(0.0, 0.0);
                        for &(ei, r_loc, ai) in ti {
                            for &(ej, c_loc, aj) in tj {
                                if ei == ej {
                                    let p = p_125[(r_loc, c_loc)];
                                    if p.norm_sqr() > 1e-28 {
                                        val += p * (ai * aj);
                                    }
                                }
                            }
                        }
                        if val.norm_sqr() > 1e-26 {
                            let term = -val * plaq_k;
                            h[(bi, bj)] += term;
                            if bi != bj {
                                h[(bj, bi)] += term.conj();
                            }
                        }
                    }
                }
            }
        }

        let herm_err = (&h - h.adjoint()).norm();
        assert!(herm_err < 1e-12, "SU(2) spin-network Hamiltonian not Hermitian: {herm_err}");

        let eig = h.symmetric_eigen();
        let mut order: Vec<usize> = (0..dim).collect();
        order.sort_by(|&a, &b| eig.eigenvalues[a].total_cmp(&eig.eigenvalues[b]));

        let gs_e = eig.eigenvalues[order[0]];
        let ex_e = if dim > 1 { eig.eigenvalues[order[1]] } else { gs_e };
        let gs = eig.eigenvectors.column(order[0]);
        let bare_idx = basis
            .iter()
            .position(|st| st.mask == spine_mask)
            .expect("bare spine flux tube in SU(2) sector");
        let bare_weight = gs[bare_idx].norm_sqr();
        let mut mean_trans = 0.0;
        for (i, st) in basis.iter().enumerate() {
            let trans = (st.mask & !spine_mask).count_ones() as f64;
            mean_trans += gs[i].norm_sqr() * trans;
        }
        let e_bare = if with_sources {
            0.75 * g_sq * (self.spine_edge_count as f64)
        } else {
            0.0
        };

        PureGaugeSpectrum {
            parity_subgraph_count,
            sector_dim: dim,
            ground_energy: gs_e,
            vacuum_energy: 0.0,
            static_potential_v_qq: gs_e,
            first_excited_energy: ex_e,
            transverse_gap: ex_e - gs_e,
            plaquette_energy_shift: gs_e - e_bare,
            bare_string_weight: bare_weight,
            mean_transverse_links: mean_trans,
        }
    }

    fn solve_su2(&self, ops: &So5LinkOps, g_sq: f64, plaq_k: f64) -> PureGaugeSpectrum {
        let mut sp = self.solve_su2_sector(ops, g_sq, plaq_k, true);
        let vac = self.solve_su2_sector(ops, g_sq, plaq_k, false);
        sp.vacuum_energy = vac.ground_energy;
        sp.static_potential_v_qq = sp.ground_energy - vac.ground_energy;
        sp
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct PureGaugeSpectrum {
    pub parity_subgraph_count: usize,
    pub sector_dim: usize,
    pub ground_energy: f64,
    pub vacuum_energy: f64,
    pub static_potential_v_qq: f64,
    pub first_excited_energy: f64,
    pub transverse_gap: f64,
    pub plaquette_energy_shift: f64,
    pub bare_string_weight: f64,
    pub mean_transverse_links: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Su2VsU1LengthRow {
    pub length_l: usize,
    pub g_sq: f64,
    pub outer_detour_flat: usize,
    pub outer_detour_curved: usize,
    pub flat_su2: PureGaugeSpectrum,
    pub curved_su2: PureGaugeSpectrum,
    pub flat_u1: PureGaugeSpectrum,
    pub curved_u1: PureGaugeSpectrum,
    pub su2_gap_diff_curved_minus_flat: f64,
    pub su2_gap_rel_advantage: f64,
    pub u1_gap_rel_advantage: f64,
    pub su2_over_u1_potential_ratio_curved: f64,
    pub su2_over_u1_potential_ratio_flat: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Su2VsU1CouplingRow {
    pub g_sq: f64,
    pub bare_sigma_su2: f64,
    pub bare_sigma_u1: f64,
    pub flat_su2_gap_l3: f64,
    pub curved_su2_gap_l3: f64,
    pub curved_u1_gap_l3: f64,
    pub sigma_curved_su2_l1_to_l3: f64,
    pub sigma_flat_su2_l1_to_l3: f64,
    pub sigma_curved_u1_l1_to_l3: f64,
    pub sigma_ratio_su2_over_u1_curved: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct NonAbelianCurvedVsFlatAudit {
    pub plaq_k: f64,
    pub casimir_su2: f64,
    pub casimir_u1: f64,
    pub casimir_ratio_exact: f64,
    pub curved_fan3_su2_sector_dim: usize,
    pub flat_strip3_su2_sector_dim: usize,
    pub curved_fan4_u1_sector_dim: usize,
    pub flat_strip4_u1_sector_dim: usize,
    pub u1_l4_gap_rel_advantage: f64,
    pub l1_exact_dense_cross_check_err: f64,
    pub length_scan_g2: Vec<Su2VsU1LengthRow>,
    pub coupling_scan: Vec<Su2VsU1CouplingRow>,
    pub passed: bool,
}

fn cross_check_l1_su2_dense(ops: &So5LinkOps, g_sq: f64, plaq_k: f64) -> f64 {
    let flat1 = PureGaugeComplex::flat_strip(1);
    let sn_spec = flat1.solve_su2(ops, g_sq, plaq_k);

    let pow5 = [1usize, 5, 25, 125, 625];
    let p_125 = ops.triangle_plaquette_matrix_125([1, 1, -1]);
    let mut bare_vecs = Vec::<Vec<f64>>::new();
    for mask in 0u32..32 {
        let mut deg = [0usize; 4];
        for (e_idx, edge) in flat1.edges.iter().enumerate() {
            if (mask & (1u32 << e_idx)) != 0 {
                deg[edge.src] += 1;
                deg[edge.dst] += 1;
            }
        }
        if (deg[0] + 1) % 2 != 0 || (deg[1] + 1) % 2 != 0 || deg[2] % 2 != 0 || deg[3] % 2 != 0 {
            continue;
        }
        let mut vert_legs = Vec::new();
        let mut vert_ints = Vec::new();
        for v in 0..4 {
            let mut legs = Vec::new();
            if v == 0 || v == 1 {
                legs.push(0usize);
            }
            for (e_idx, edge) in flat1.edges.iter().enumerate() {
                if (mask & (1u32 << e_idx)) != 0 {
                    if edge.src == v {
                        legs.push(1 + 2 * e_idx);
                    }
                    if edge.dst == v {
                        legs.push(2 + 2 * e_idx);
                    }
                }
            }
            let ints = su2_singlet_intertwiners(legs.len());
            vert_legs.push(legs);
            vert_ints.push(ints);
        }
        for i0 in 0..vert_ints[0].len() {
            for i1 in 0..vert_ints[1].len() {
                for i2 in 0..vert_ints[2].len() {
                    for i3 in 0..vert_ints[3].len() {
                        let mut v_full = vec![0.0; 4 * 3125];
                        let nz: Vec<Vec<(usize, f64)>> = [
                            &vert_ints[0][i0],
                            &vert_ints[1][i1],
                            &vert_ints[2][i2],
                            &vert_ints[3][i3],
                        ]
                        .iter()
                        .map(|iv| {
                            iv.iter()
                                .enumerate()
                                .filter(|&(_, &c)| c.abs() > 1e-14)
                                .map(|(cfg, &c)| (cfg, c))
                                .collect()
                        })
                        .collect();
                        for &(c0, a0) in &nz[0] {
                            for &(c1, a1) in &nz[1] {
                                for &(c2, a2) in &nz[2] {
                                    for &(c3, a3) in &nz[3] {
                                        let cfgs = [c0, c1, c2, c3];
                                        let mut s_a = 0usize;
                                        let mut s_b = 0usize;
                                        let mut ls = [0usize; 5];
                                        let mut ld = [0usize; 5];
                                        for v in 0..4 {
                                            let legs = &vert_legs[v];
                                            let k = legs.len();
                                            for (pos, &leg) in legs.iter().enumerate() {
                                                let spin = (cfgs[v] >> (k - 1 - pos)) & 1;
                                                if leg == 0 {
                                                    if v == 0 {
                                                        s_a = spin;
                                                    } else {
                                                        s_b = spin;
                                                    }
                                                } else if leg % 2 == 1 {
                                                    ls[(leg - 1) / 2] = spin;
                                                } else {
                                                    ld[(leg - 2) / 2] = spin;
                                                }
                                            }
                                        }
                                        let mut l_code = 0usize;
                                        for e in 0..5 {
                                            let d_e = if (mask & (1u32 << e)) != 0 {
                                                1 + 2 * ls[e] + ld[e]
                                            } else {
                                                0
                                            };
                                            l_code += d_e * pow5[e];
                                        }
                                        v_full[(2 * s_a + s_b) * 3125 + l_code] += a0 * a1 * a2 * a3;
                                    }
                                }
                            }
                        }
                        bare_vecs.push(v_full);
                    }
                }
            }
        }
    }
    let d = bare_vecs.len();
    assert_eq!(d, sn_spec.sector_dim);
    let mut h_bare = DMatrix::<NComplex<f64>>::zeros(d, d);
    for col in 0..d {
        let mut h_v = vec![Complex64::new(0.0, 0.0); 4 * 3125];
        for (idx, &amp) in bare_vecs[col].iter().enumerate() {
            if amp.abs() < 1e-14 {
                continue;
            }
            let l_code = idx % 3125;
            let mut active = 0;
            for p in pow5 {
                if (l_code / p) % 5 != 0 {
                    active += 1;
                }
            }
            h_v[idx] += Complex64::new(0.75 * g_sq * (active as f64) * amp, 0.0);
            for tri in &flat1.triangles {
                let p0 = pow5[tri.edges[0]];
                let p1 = pow5[tri.edges[1]];
                let p2 = pow5[tri.edges[2]];
                let c0 = (l_code / p0) % 5;
                let c1 = (l_code / p1) % 5;
                let c2 = (l_code / p2) % 5;
                let base = idx - c0 * p0 - c1 * p1 - c2 * p2;
                let loc_c = c0 * 25 + c1 * 5 + c2;
                for loc_r in 0..125 {
                    let v = p_125[(loc_r, loc_c)];
                    if v.norm_sqr() > 1e-28 {
                        let r0 = loc_r / 25;
                        let r1 = (loc_r / 5) % 5;
                        let r2 = loc_r % 5;
                        h_v[base + r0 * p0 + r1 * p1 + r2 * p2] -=
                            Complex64::new(v.re, v.im) * (plaq_k * amp);
                    }
                }
            }
        }
        for row in 0..d {
            let mut acc = Complex64::new(0.0, 0.0);
            for (a, &b) in h_v.iter().zip(bare_vecs[row].iter()) {
                if b != 0.0 {
                    acc += *a * b;
                }
            }
            h_bare[(row, col)] = NComplex::new(acc.re, acc.im);
        }
    }
    let eig = h_bare.symmetric_eigen();
    let mut vals: Vec<f64> = eig.eigenvalues.iter().copied().collect();
    vals.sort_by(|a, b| a.total_cmp(b));
    (vals[0] - sn_spec.ground_energy)
        .abs()
        .max((vals[1] - sn_spec.first_excited_energy).abs())
}

pub fn run_nonabelian_curved_vs_flat_audit(smoke: bool) -> NonAbelianCurvedVsFlatAudit {
    let ops = So5LinkOps::build();
    let plaq_k = 0.5;
    let l1_exact_dense_cross_check_err = cross_check_l1_su2_dense(&ops, 2.0, plaq_k);

    let mut length_scan_g2 = Vec::new();
    for l in 1..=3 {
        let flat = PureGaugeComplex::flat_strip(l);
        let curved = PureGaugeComplex::curved_fan(l);
        let flat_su2 = flat.solve_su2(&ops, 2.0, plaq_k);
        let curved_su2 = curved.solve_su2(&ops, 2.0, plaq_k);
        let flat_u1 = flat.solve_u1(2.0, plaq_k);
        let curved_u1 = curved.solve_u1(2.0, plaq_k);
        let su2_rel = (curved_su2.transverse_gap - flat_su2.transverse_gap) / flat_su2.transverse_gap;
        let u1_rel = (curved_u1.transverse_gap - flat_u1.transverse_gap) / flat_u1.transverse_gap;
        length_scan_g2.push(Su2VsU1LengthRow {
            length_l: l,
            g_sq: 2.0,
            outer_detour_flat: flat.outer_detour_length,
            outer_detour_curved: curved.outer_detour_length,
            su2_gap_diff_curved_minus_flat: curved_su2.transverse_gap - flat_su2.transverse_gap,
            su2_gap_rel_advantage: su2_rel,
            u1_gap_rel_advantage: u1_rel,
            su2_over_u1_potential_ratio_curved: curved_su2.static_potential_v_qq
                / curved_u1.static_potential_v_qq,
            su2_over_u1_potential_ratio_flat: flat_su2.static_potential_v_qq
                / flat_u1.static_potential_v_qq,
            flat_su2,
            curved_su2,
            flat_u1,
            curved_u1,
        });
    }

    let couplings: &[f64] = if smoke {
        &[2.0, 8.0]
    } else {
        &[0.8, 1.2, 2.0, 4.0, 8.0]
    };
    let mut coupling_scan = Vec::new();
    let f1 = PureGaugeComplex::flat_strip(1);
    let f3 = PureGaugeComplex::flat_strip(3);
    let c1 = PureGaugeComplex::curved_fan(1);
    let c3 = PureGaugeComplex::curved_fan(3);

    for &g_sq in couplings {
        let f1_su2 = f1.solve_su2(&ops, g_sq, plaq_k);
        let f3_su2 = f3.solve_su2(&ops, g_sq, plaq_k);
        let c1_su2 = c1.solve_su2(&ops, g_sq, plaq_k);
        let c3_su2 = c3.solve_su2(&ops, g_sq, plaq_k);
        let c1_u1 = c1.solve_u1(g_sq, plaq_k);
        let c3_u1 = c3.solve_u1(g_sq, plaq_k);

        let sigma_curved_su2 = (c3_su2.static_potential_v_qq - c1_su2.static_potential_v_qq) / 2.0;
        let sigma_flat_su2 = (f3_su2.static_potential_v_qq - f1_su2.static_potential_v_qq) / 2.0;
        let sigma_curved_u1 = (c3_u1.static_potential_v_qq - c1_u1.static_potential_v_qq) / 2.0;

        coupling_scan.push(Su2VsU1CouplingRow {
            g_sq,
            bare_sigma_su2: 0.75 * g_sq,
            bare_sigma_u1: 0.5 * g_sq,
            flat_su2_gap_l3: f3_su2.transverse_gap,
            curved_su2_gap_l3: c3_su2.transverse_gap,
            curved_u1_gap_l3: c3_u1.transverse_gap,
            sigma_curved_su2_l1_to_l3: sigma_curved_su2,
            sigma_flat_su2_l1_to_l3: sigma_flat_su2,
            sigma_curved_u1_l1_to_l3: sigma_curved_u1,
            sigma_ratio_su2_over_u1_curved: sigma_curved_su2 / sigma_curved_u1,
        });
    }

    let f4_u1 = PureGaugeComplex::flat_strip(4).solve_u1(2.0, plaq_k);
    let c4_u1 = PureGaugeComplex::curved_fan(4).solve_u1(2.0, plaq_k);
    let u1_l4_gap_rel_advantage =
        (c4_u1.transverse_gap - f4_u1.transverse_gap) / f4_u1.transverse_gap;

    let curved_fan3_su2_sector_dim = length_scan_g2[2].curved_su2.sector_dim;
    let flat_strip3_su2_sector_dim = length_scan_g2[2].flat_su2.sector_dim;
    let strong = coupling_scan.last().expect("strong coupling row");
    let passed = l1_exact_dense_cross_check_err < 1e-13
        && curved_fan3_su2_sector_dim == 883
        && flat_strip3_su2_sector_dim == 169
        && c4_u1.sector_dim == 153
        && f4_u1.sector_dim == 55
        && u1_l4_gap_rel_advantage > 0.67
        && length_scan_g2[0].su2_gap_diff_curved_minus_flat.abs() < 1e-12
        && length_scan_g2[1].su2_gap_diff_curved_minus_flat > 0.2
        && length_scan_g2[2].su2_gap_diff_curved_minus_flat > 0.8
        && length_scan_g2[2].su2_gap_rel_advantage > 0.64
        && length_scan_g2[2].u1_gap_rel_advantage > 0.50
        && length_scan_g2[2].su2_over_u1_potential_ratio_curved > 1.35
        && (strong.sigma_ratio_su2_over_u1_curved - 1.5).abs() < 0.05;

    NonAbelianCurvedVsFlatAudit {
        plaq_k,
        casimir_su2: 0.75,
        casimir_u1: 0.5,
        casimir_ratio_exact: 1.5,
        curved_fan3_su2_sector_dim,
        flat_strip3_su2_sector_dim,
        curved_fan4_u1_sector_dim: c4_u1.sector_dim,
        flat_strip4_u1_sector_dim: f4_u1.sector_dim,
        u1_l4_gap_rel_advantage,
        l1_exact_dense_cross_check_err,
        length_scan_g2,
        coupling_scan,
        passed,
    }
}
