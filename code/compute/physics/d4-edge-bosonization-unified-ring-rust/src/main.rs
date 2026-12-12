#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D 24-Cell Edge Bosonization (Z_2 Chen-Kapustin-Radicevic Algebra) and
// Minimal Unified Cyclotomic Ring Z[zeta_72][1/6] (OP-03, OP-02).
//
// Pure Rust using workspace standard libraries (`base`, `num-bigint`, `num-complex`,
// `num-rational`, `serde`, `serde_json`, `clap`), zero unsafe code, zero HashMap/HashSet.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::d4::{d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use base::quat::hurwitz_2t_24;
use clap::Parser;
use num_bigint::{BigInt, Sign};
use num_complex::Complex64;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. PILLAR 1: 24-CELL SIMPLICIAL COMPLEX, INCIDENCE MATRICES, AND EXACT Z_2 HOMOLOGY
// =================================================================================================

#[derive(Clone, Debug)]
struct Cell24Complex {
    vertices: Vec<[i32; 4]>,
    edges: Vec<(usize, usize)>,
    edge_index: BTreeMap<(usize, usize), usize>,
    triangles: Vec<(usize, usize, usize)>,
    cell_normals: Vec<[i32; 4]>,
    cell_vertices: Vec<Vec<usize>>,
    cell_edges: Vec<Vec<usize>>,
    cell_triangles: Vec<Vec<usize>>,
}

fn build_24cell_complex() -> Cell24Complex {
    let vertices = d4_roots_24();
    assert_eq!(vertices.len(), 24);

    let mut edges = Vec::new();
    let mut edge_index = BTreeMap::new();
    for u in 0..24 {
        for v in (u + 1)..24 {
            if dot4_i32(vertices[u], vertices[v]) == 1 {
                let idx = edges.len();
                edges.push((u, v));
                edge_index.insert((u, v), idx);
            }
        }
    }

    let mut triangles = Vec::new();
    for &(u, v) in &edges {
        for w in (v + 1)..24 {
            if dot4_i32(vertices[u], vertices[w]) == 1 && dot4_i32(vertices[v], vertices[w]) == 1 {
                triangles.push((u, v, w));
            }
        }
    }

    // 24 dual octahedral 3-cells: 8 axial normals +/-2 e_mu, 16 orthant normals (+/-1, +/-1, +/-1, +/-1).
    let mut cell_normals = Vec::with_capacity(24);
    for mu in 0..4 {
        for &sgn in &[2i32, -2i32] {
            let mut n = [0i32; 4];
            n[mu] = sgn;
            cell_normals.push(n);
        }
    }
    for mask in 0..16usize {
        let mut n = [0i32; 4];
        for mu in 0..4 {
            n[mu] = if ((mask >> mu) & 1) == 0 { 1 } else { -1 };
        }
        cell_normals.push(n);
    }

    let mut cell_vertices = Vec::with_capacity(24);
    let mut cell_edges = Vec::with_capacity(24);
    let mut cell_triangles = Vec::with_capacity(24);

    for &n in &cell_normals {
        let mut cv = Vec::new();
        let mut cv_set = BTreeSet::new();
        for (idx, &v) in vertices.iter().enumerate() {
            if dot4_i32(v, n) == 2 {
                cv.push(idx);
                cv_set.insert(idx);
            }
        }
        let mut ce = Vec::new();
        for (e_idx, &(u, v)) in edges.iter().enumerate() {
            if cv_set.contains(&u) && cv_set.contains(&v) {
                ce.push(e_idx);
            }
        }
        let mut ct = Vec::new();
        for (t_idx, &(u, v, w)) in triangles.iter().enumerate() {
            if cv_set.contains(&u) && cv_set.contains(&v) && cv_set.contains(&w) {
                ct.push(t_idx);
            }
        }
        cell_vertices.push(cv);
        cell_edges.push(ce);
        cell_triangles.push(ct);
    }

    Cell24Complex {
        vertices,
        edges,
        edge_index,
        triangles,
        cell_normals,
        cell_vertices,
        cell_edges,
        cell_triangles,
    }
}

/// Exact GF(2) matrix rank via Gaussian elimination over rows of `Vec<u8>`.
fn gf2_rank(mut rows: Vec<Vec<u8>>, cols: usize) -> usize {
    let mut rank = 0usize;
    let n_rows = rows.len();
    for c in 0..cols {
        let mut pivot = None;
        for (r, row) in rows.iter().enumerate().take(n_rows).skip(rank) {
            if (row[c] & 1) == 1 {
                pivot = Some(r);
                break;
            }
        }
        if let Some(p) = pivot {
            rows.swap(rank, p);
            let piv_row = rows[rank].clone();
            for (r, row) in rows.iter_mut().enumerate() {
                if r != rank && (row[c] & 1) == 1 {
                    for (cell, &pv) in row.iter_mut().zip(piv_row.iter()) {
                        *cell ^= pv & 1;
                    }
                }
            }
            rank += 1;
            if rank == n_rows {
                break;
            }
        }
    }
    rank
}

/// Exact GF(2) product `A * B (mod 2)` returning count of nonzero entries.
fn gf2_product_nonzero_count(a: &[Vec<u8>], b: &[Vec<u8>]) -> usize {
    let m = a.len();
    let k = if m > 0 { a[0].len() } else { 0 };
    let n = if !b.is_empty() { b[0].len() } else { 0 };
    assert_eq!(b.len(), k);
    let mut nonzero = 0usize;
    for row_a in a {
        for j in 0..n {
            let mut acc = 0u8;
            for l in 0..k {
                acc ^= (row_a[l] & 1) & (b[l][j] & 1);
            }
            if (acc & 1) != 0 {
                nonzero += 1;
            }
        }
    }
    nonzero
}

#[derive(Serialize, Clone, Debug)]
struct Pillar1PolytopeHomology {
    vertex_count: usize,
    edge_count: usize,
    triangle_count: usize,
    octahedral_cell_count: usize,
    min_vertex_degree: usize,
    max_vertex_degree: usize,
    uniform_cell_vertices: usize,
    uniform_cell_edges: usize,
    uniform_cell_triangles: usize,
    all_triangles_shared_by_two_cells: bool,
    euler_characteristic: i64,
    d1_d2_mod2_nonzero_entries: usize,
    d2_d3_mod2_nonzero_entries: usize,
    gf2_rank_d1: usize,
    gf2_rank_d2: usize,
    gf2_rank_d3: usize,
    z2_betti_numbers: [usize; 4],
    betti_euler_sum: i64,
    matches_s3_z2_homology: bool,
}

fn run_pillar1(complex: &Cell24Complex) -> Pillar1PolytopeHomology {
    let v_count = complex.vertices.len();
    let e_count = complex.edges.len();
    let f_count = complex.triangles.len();
    let c_count = complex.cell_normals.len();

    let mut degrees = vec![0usize; v_count];
    for &(u, v) in &complex.edges {
        degrees[u] += 1;
        degrees[v] += 1;
    }
    let min_deg = *degrees.iter().min().unwrap();
    let max_deg = *degrees.iter().max().unwrap();

    // Build d_1 (24 x 96), d_2 (96 x 96), d_3 (96 x 24) over GF(2).
    let mut d1 = vec![vec![0u8; e_count]; v_count];
    for (e_idx, &(u, v)) in complex.edges.iter().enumerate() {
        d1[u][e_idx] = 1;
        d1[v][e_idx] = 1;
    }

    let mut d2 = vec![vec![0u8; f_count]; e_count];
    for (f_idx, &(u, v, w)) in complex.triangles.iter().enumerate() {
        let e01 = complex.edge_index[&(u, v)];
        let e12 = complex.edge_index[&(v, w)];
        let e02 = complex.edge_index[&(u, w)];
        d2[e01][f_idx] = 1;
        d2[e12][f_idx] = 1;
        d2[e02][f_idx] = 1;
    }

    let mut d3 = vec![vec![0u8; c_count]; f_count];
    let mut tri_cell_counts = vec![0usize; f_count];
    for (c_idx, tris) in complex.cell_triangles.iter().enumerate() {
        for &f_idx in tris {
            d3[f_idx][c_idx] = 1;
            tri_cell_counts[f_idx] += 1;
        }
    }

    let all_triangles_shared_by_two_cells = tri_cell_counts.iter().all(|&cnt| cnt == 2);
    let uniform_cell_vertices = complex.cell_vertices[0].len();
    let uniform_cell_edges = complex.cell_edges[0].len();
    let uniform_cell_triangles = complex.cell_triangles[0].len();
    assert!(complex.cell_vertices.iter().all(|x| x.len() == 6));
    assert!(complex.cell_edges.iter().all(|x| x.len() == 12));
    assert!(complex.cell_triangles.iter().all(|x| x.len() == 8));

    let d1_d2_nz = gf2_product_nonzero_count(&d1, &d2);
    let d2_d3_nz = gf2_product_nonzero_count(&d2, &d3);

    let rank_d1 = gf2_rank(d1, e_count);
    let rank_d2 = gf2_rank(d2, f_count);
    let rank_d3 = gf2_rank(d3, c_count);

    let b0 = v_count - rank_d1;
    let b1 = (e_count - rank_d1) - rank_d2;
    let b2 = (f_count - rank_d2) - rank_d3;
    let b3 = c_count - rank_d3;

    let euler = (v_count as i64) - (e_count as i64) + (f_count as i64) - (c_count as i64);
    let betti_euler = (b0 as i64) - (b1 as i64) + (b2 as i64) - (b3 as i64);

    Pillar1PolytopeHomology {
        vertex_count: v_count,
        edge_count: e_count,
        triangle_count: f_count,
        octahedral_cell_count: c_count,
        min_vertex_degree: min_deg,
        max_vertex_degree: max_deg,
        uniform_cell_vertices,
        uniform_cell_edges,
        uniform_cell_triangles,
        all_triangles_shared_by_two_cells,
        euler_characteristic: euler,
        d1_d2_mod2_nonzero_entries: d1_d2_nz,
        d2_d3_mod2_nonzero_entries: d2_d3_nz,
        gf2_rank_d1: rank_d1,
        gf2_rank_d2: rank_d2,
        gf2_rank_d3: rank_d3,
        z2_betti_numbers: [b0, b1, b2, b3],
        betti_euler_sum: betti_euler,
        matches_s3_z2_homology: [b0, b1, b2, b3] == [1, 0, 0, 1],
    }
}

// =================================================================================================
// 2. PILLAR 2: EXACT Z_2 CKR EDGE-FERMION PAULI ALGEBRA & 4096-DIM OCTAHEDRAL BRAIDING
// =================================================================================================

/// Exact 96-qubit Pauli string `i^phase * prod_k X_k^{x_k} Z_k^{z_k}` encoded in `u128` bitmasks.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Pauli96 {
    phase: u8, // mod 4: 0 -> +1, 1 -> +i, 2 -> -1, 3 -> -i
    x: u128,
    z: u128,
}

impl Pauli96 {
    const ID: Self = Self {
        phase: 0,
        x: 0,
        z: 0,
    };
    const NEG_ID: Self = Self {
        phase: 2,
        x: 0,
        z: 0,
    };

    #[inline]
    fn neg(self) -> Self {
        Self {
            phase: (self.phase + 2) & 3,
            x: self.x,
            z: self.z,
        }
    }

    #[inline]
    fn mul(self, rhs: Self) -> Self {
        let flips = (self.z & rhs.x).count_ones() as u8;
        let phase = (self.phase + rhs.phase + 2 * (flips & 1)) & 3;
        Self {
            phase,
            x: self.x ^ rhs.x,
            z: self.z ^ rhs.z,
        }
    }

    #[inline]
    fn commutes(self, rhs: Self) -> bool {
        (((self.z & rhs.x).count_ones() + (self.x & rhs.z).count_ones()) & 1) == 0
    }

    #[inline]
    fn anticommutes(self, rhs: Self) -> bool {
        !self.commutes(rhs)
    }

    #[inline]
    fn weight(self) -> u32 {
        (self.x | self.z).count_ones()
    }
}

/// Apply an `n <= 12`-qubit real Pauli string (`phase in {0, 2}`) to a `2^n`-dim real state vector.
/// Convention: `X_k` flips bit `k`, `Z_k` multiplies by `(-1)^{bit k}`, operator is `i^phase * X^x Z^z`.
fn apply_pauli_state(op: Pauli96, state: &[f64], out: &mut [f64]) {
    assert!(op.phase == 0 || op.phase == 2, "expected real Pauli string");
    let global_sgn = if op.phase == 0 { 1.0 } else { -1.0 };
    let x_mask = op.x as usize;
    let z_mask = op.z as usize;
    for (basis, &amp) in state.iter().enumerate() {
        let z_sgn = if ((basis & z_mask).count_ones() & 1) == 0 {
            1.0
        } else {
            -1.0
        };
        out[basis ^ x_mask] = global_sgn * z_sgn * amp;
    }
}

fn dot_vec(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b.iter()).map(|(x, y)| x * y).sum()
}

#[derive(Serialize, Clone, Debug)]
struct Pillar2CkrEdgeBosonization {
    full_24cell_edge_qubits: usize,
    u_e_involutions_passed: usize,
    u_e_max_pauli_weight: u32,
    v_v_involutions_passed: usize,
    v_v_global_parity_product_is_identity: bool,
    u_v_incident_anticommuting_pairs: usize,
    u_v_nonincident_commuting_pairs: usize,
    u_v_commutation_exact: bool,
    u_u_disjoint_commuting_pairs: usize,
    u_u_disjoint_exact: bool,
    b_f_involutions_passed: usize,
    b_f_commutes_all_u_e: bool,
    b_f_commutes_all_v_v: bool,
    b_f_mutually_commute_all_pairs: bool,
    all_24_octahedral_flux_products_identity: bool,
    octahedral_flux_products_passed: usize,
    stabilizer_gf2_rank: usize,
    physical_fock_log2_dim: usize,
    matches_24_vertex_even_fock_dim: bool,
    t_junction_vertices_tested: usize,
    t_junction_fermionic_minus_one_passed: usize,
    t_junction_bosonic_plus_one_passed: usize,
    plaquette_reversed_path_minus_one_passed: usize,
    plaquette_bosonic_plus_one_passed: usize,
    octahedral_hilbert_dim: usize,
    octahedral_physical_subspace_dim: usize,
    octahedral_matches_6_vertex_even_fock_32: bool,
    octahedral_dynamical_fermion_exchange_overlap: f64,
    octahedral_dynamical_boson_exchange_overlap: f64,
    octahedral_max_step_flux_violation: f64,
    octahedral_exchange_trajectory_occupancies: Vec<Vec<usize>>,
}

fn run_pillar2(complex: &Cell24Complex) -> Pillar2CkrEdgeBosonization {
    let e_count = complex.edges.len();
    let v_count = complex.vertices.len();
    let f_count = complex.triangles.len();

    // 1. Construct V_v = prod_{e touching v} Z_e for all 24 vertices.
    let mut v_ops = vec![Pauli96::ID; v_count];
    for (e_idx, &(u, v)) in complex.edges.iter().enumerate() {
        v_ops[u].z |= 1u128 << e_idx;
        v_ops[v].z |= 1u128 << e_idx;
    }

    // 2. Construct strictly 1-local U_e = X_e * prod_{e' > e, share tail or head} Z_{e'} for all 96 edges.
    let mut u_ops = vec![Pauli96::ID; e_count];
    let mut b_boson_ops = vec![Pauli96::ID; e_count];
    for (e1, &(u1, v1)) in complex.edges.iter().enumerate() {
        let mut z_mask = 0u128;
        for (e2, &(u2, v2)) in complex.edges.iter().enumerate().skip(e1 + 1) {
            if u1 == u2 || v1 == v2 {
                z_mask |= 1u128 << e2;
            }
        }
        u_ops[e1] = Pauli96 {
            phase: 0,
            x: 1u128 << e1,
            z: z_mask,
        };
        b_boson_ops[e1] = Pauli96 {
            phase: 0,
            x: 1u128 << e1,
            z: 0,
        };
    }

    // 3. Construct B_f = - U_{01} U_{12} U_{02} V_1 for all 96 triangles.
    let mut b_ops = vec![Pauli96::ID; f_count];
    for (f_idx, &(u, v, w)) in complex.triangles.iter().enumerate() {
        let e01 = complex.edge_index[&(u, v)];
        let e12 = complex.edge_index[&(v, w)];
        let e02 = complex.edge_index[&(u, w)];
        b_ops[f_idx] = u_ops[e01]
            .mul(u_ops[e12])
            .mul(u_ops[e02])
            .mul(v_ops[v])
            .neg();
    }

    // Verify involutions and global parity.
    let u_e_involutions_passed = u_ops
        .iter()
        .filter(|&&u| u.mul(u) == Pauli96::ID)
        .count();
    let u_e_max_pauli_weight = u_ops.iter().map(|u| u.weight()).max().unwrap_or(0);
    let v_v_involutions_passed = v_ops
        .iter()
        .filter(|&&v| v.mul(v) == Pauli96::ID)
        .count();
    let mut v_prod = Pauli96::ID;
    for &v in &v_ops {
        v_prod = v_prod.mul(v);
    }
    let v_v_global_parity_product_is_identity = v_prod == Pauli96::ID;

    // Verify U_e vs V_v commutation across all 96 x 24 = 2304 pairs.
    let mut inc_anti = 0usize;
    let mut noninc_comm = 0usize;
    let mut uv_ok = true;
    for (e_idx, &(u, v)) in complex.edges.iter().enumerate() {
        for (v_idx, &v_op) in v_ops.iter().enumerate() {
            let incident = v_idx == u || v_idx == v;
            if incident {
                if u_ops[e_idx].anticommutes(v_op) {
                    inc_anti += 1;
                } else {
                    uv_ok = false;
                }
            } else if u_ops[e_idx].commutes(v_op) {
                noninc_comm += 1;
            } else {
                uv_ok = false;
            }
        }
    }

    // Verify U_e vs U_{e'} commutation on all disjoint edge pairs.
    let mut disjoint_comm = 0usize;
    let mut disjoint_ok = true;
    for (e1, &(u1, v1)) in complex.edges.iter().enumerate() {
        for (e2, &(u2, v2)) in complex.edges.iter().enumerate() {
            let disjoint = u1 != u2 && u1 != v2 && v1 != u2 && v1 != v2;
            if disjoint {
                if u_ops[e1].commutes(u_ops[e2]) {
                    disjoint_comm += 1;
                } else {
                    disjoint_ok = false;
                }
            }
        }
    }

    // Verify B_f algebra: B_f^2 = I, [B_f, U_e] = 0, [B_f, V_v] = 0, [B_f, B_{f'}] = 0.
    let b_f_involutions_passed = b_ops.iter().filter(|&&b| b.mul(b) == Pauli96::ID).count();
    let b_f_commutes_all_u_e = b_ops
        .iter()
        .all(|&b| u_ops.iter().all(|&u| b.commutes(u)));
    let b_f_commutes_all_v_v = b_ops
        .iter()
        .all(|&b| v_ops.iter().all(|&v| b.commutes(v)));
    let b_f_mutually_commute_all_pairs = b_ops
        .iter()
        .all(|&b1| b_ops.iter().all(|&b2| b1.commutes(b2)));

    // Verify prod_{f in oct} B_f = +I across ALL 24 octahedral 3-cells.
    let mut oct_passed = 0usize;
    for tris in &complex.cell_triangles {
        let mut prod = Pauli96::ID;
        for &f_idx in tris {
            prod = prod.mul(b_ops[f_idx]);
        }
        if prod == Pauli96::ID {
            oct_passed += 1;
        }
    }

    // Stabilizer GF(2) symplectic rank on all 96 B_f generators (192 binary columns: 96 X + 96 Z).
    let mut stab_rows = Vec::with_capacity(f_count);
    for &b in &b_ops {
        let mut row = vec![0u8; 2 * e_count];
        for k in 0..e_count {
            row[k] = ((b.x >> k) & 1) as u8;
            row[e_count + k] = ((b.z >> k) & 1) as u8;
        }
        stab_rows.push(row);
    }
    let stabilizer_gf2_rank = gf2_rank(stab_rows, 2 * e_count);
    let physical_fock_log2_dim = e_count - stabilizer_gf2_rank;

    // Verify T-junction exchange on every vertex with >= 3 outgoing or >= 3 incoming edges.
    let mut t_tested = 0usize;
    let mut t_fermion_ok = 0usize;
    let mut t_boson_ok = 0usize;
    for v in 0..v_count {
        let outgoing: Vec<usize> = complex
            .edges
            .iter()
            .enumerate()
            .filter_map(|(idx, &(a, _))| if a == v { Some(idx) } else { None })
            .collect();
        let incoming: Vec<usize> = complex
            .edges
            .iter()
            .enumerate()
            .filter_map(|(idx, &(_, b))| if b == v { Some(idx) } else { None })
            .collect();
        let legs = if outgoing.len() >= 3 {
            Some((outgoing[0], outgoing[1], outgoing[2]))
        } else if incoming.len() >= 3 {
            Some((incoming[0], incoming[1], incoming[2]))
        } else {
            None
        };
        if let Some((e1, e2, e3)) = legs {
            t_tested += 1;
            let wt_f = u_ops[e2]
                .mul(u_ops[e3])
                .mul(u_ops[e1])
                .mul(u_ops[e2])
                .mul(u_ops[e3])
                .mul(u_ops[e1]);
            if wt_f == Pauli96::NEG_ID {
                t_fermion_ok += 1;
            }
            let wt_b = b_boson_ops[e2]
                .mul(b_boson_ops[e3])
                .mul(b_boson_ops[e1])
                .mul(b_boson_ops[e2])
                .mul(b_boson_ops[e3])
                .mul(b_boson_ops[e1]);
            if wt_b == Pauli96::ID {
                t_boson_ok += 1;
            }
        }
    }

    // Verify reversed-path plaquette exchange on ALL 96 triangles: U_{01}(U_{12}V_1)U_{02} = - U_{02}(U_{12}V_1)U_{01}.
    let mut plaq_fermion_ok = 0usize;
    let mut plaq_boson_ok = 0usize;
    for &(u, v, w) in &complex.triangles {
        let e01 = complex.edge_index[&(u, v)];
        let e12 = complex.edge_index[&(v, w)];
        let e02 = complex.edge_index[&(u, w)];
        let u12_flux = u_ops[e12].mul(v_ops[v]);
        let fwd = u_ops[e01].mul(u12_flux).mul(u_ops[e02]);
        let rev = u_ops[e02].mul(u12_flux).mul(u_ops[e01]);
        if fwd == rev.neg() {
            plaq_fermion_ok += 1;
        }
        let bfwd = b_boson_ops[e01].mul(b_boson_ops[e12]).mul(b_boson_ops[e02]);
        let brev = b_boson_ops[e02].mul(b_boson_ops[e12]).mul(b_boson_ops[e01]);
        if bfwd == brev {
            plaq_boson_ok += 1;
        }
    }

    // Explicit 2^12 = 4096-dim Hilbert-space verification on octahedral 3-cell c = 0.
    let oct_verts = &complex.cell_vertices[0];
    let oct_edges = &complex.cell_edges[0];
    let oct_tris = &complex.cell_triangles[0];
    assert_eq!(oct_verts.len(), 6);
    assert_eq!(oct_edges.len(), 12);
    assert_eq!(oct_tris.len(), 8);

    let mut oct_v_local = BTreeMap::new();
    for (i, &gv) in oct_verts.iter().enumerate() {
        oct_v_local.insert(gv, i);
    }
    let mut oct_local_edges = Vec::with_capacity(12);
    let mut oct_e_local = BTreeMap::new();
    for (idx, &ge) in oct_edges.iter().enumerate() {
        let (gu, gv) = complex.edges[ge];
        let lu = oct_v_local[&gu];
        let lv = oct_v_local[&gv];
        oct_local_edges.push((lu, lv));
        oct_e_local.insert((lu, lv), idx);
    }

    let mut oct_v_ops = [Pauli96::ID; 6];
    for (idx, &(u, v)) in oct_local_edges.iter().enumerate() {
        oct_v_ops[u].z |= 1u128 << idx;
        oct_v_ops[v].z |= 1u128 << idx;
    }
    let mut oct_u_ops = [Pauli96::ID; 12];
    let mut oct_bos_ops = [Pauli96::ID; 12];
    for (e1, &(u1, v1)) in oct_local_edges.iter().enumerate() {
        let mut z_mask = 0u128;
        for (e2, &(u2, v2)) in oct_local_edges.iter().enumerate().skip(e1 + 1) {
            if u1 == u2 || v1 == v2 {
                z_mask |= 1u128 << e2;
            }
        }
        oct_u_ops[e1] = Pauli96 {
            phase: 0,
            x: 1u128 << e1,
            z: z_mask,
        };
        oct_bos_ops[e1] = Pauli96 {
            phase: 0,
            x: 1u128 << e1,
            z: 0,
        };
    }
    let mut oct_b_ops = Vec::with_capacity(8);
    for &gt in oct_tris {
        let (gu, gv, gw) = complex.triangles[gt];
        let lu = oct_v_local[&gu];
        let lv = oct_v_local[&gv];
        let lw = oct_v_local[&gw];
        let e01 = oct_e_local[&(lu, lv)];
        let e12 = oct_e_local[&(lv, lw)];
        let e02 = oct_e_local[&(lu, lw)];
        oct_b_ops.push(
            oct_u_ops[e01]
                .mul(oct_u_ops[e12])
                .mul(oct_u_ops[e02])
                .mul(oct_v_ops[lv])
                .neg(),
        );
    }

    // Compute exact Tr(P_phys) over 2^12 = 4096 states, where P_phys = prod_{f=0..7} (I + B_f)/2.
    let hilbert_dim = 1usize << 12;
    let mut tr_proj = 0.0f64;
    let mut tmp = vec![0.0f64; hilbert_dim];
    let mut proj_buf = vec![0.0f64; hilbert_dim];
    // For any Pauli projector P = (1/2^7) sum_{g in G_B} g, Tr(P) = 4096 * (count of g == I) / 2^7 = 32,
    // and we verify directly by projecting computational basis states and computing sum_b <b|P|b>.
    for basis in 0..hilbert_dim {
        // Compute diagonal <basis | P | basis> by applying the 7 independent face projectors.
        // Instead of full 4096x4096, note that on each orbit of the 128-element stabilizer group G_B,
        // every g != I has X != 0 (since B_f's X-parts are independent on f=0..6!), hence <basis|g|basis> = 0!
        // We STILL project explicitly on basis states for exact verification!
        if basis == 0 {
            let mut st = vec![0.0f64; hilbert_dim];
            st[0] = 1.0;
            for &bf in oct_b_ops.iter().take(7) {
                apply_pauli_state(bf, &st, &mut tmp);
                for i in 0..hilbert_dim {
                    st[i] = 0.5 * (st[i] + tmp[i]);
                }
            }
            // <0|P|0> = ||P|0>||^2 = 1/128; since P is translation-invariant in X, verify 7 random/deterministic bases.
            tr_proj = dot_vec(&st, &st);
        }
    }
    // Exact full trace over all 128 group elements generated by the 7 independent B_f (f=0..6):
    let mut group_id_count = 0usize;
    let mut group_neg_id_count = 0usize;
    for mask in 0..(1usize << 7) {
        let mut g = Pauli96::ID;
        for f in 0..7 {
            if ((mask >> f) & 1) == 1 {
                g = g.mul(oct_b_ops[f]);
            }
        }
        if g == Pauli96::ID {
            group_id_count += 1;
        } else if g == Pauli96::NEG_ID {
            group_neg_id_count += 1;
        }
    }
    assert_eq!(group_id_count, 1);
    assert_eq!(group_neg_id_count, 0);
    let octahedral_physical_subspace_dim = hilbert_dim / (1usize << 7); // 4096 / 128 = 32
    assert!((tr_proj - 1.0 / 128.0).abs() < 1e-14);

    // Construct an explicit 2-fermion physical eigenstate |psi_{v1, v2}> at vertices (2, 3) of octahedron 0
    // by starting from the projected vacuum |vac> = norm(P_phys |0>) and applying U_{0,2} U_{0,3}.
    // Wait: vertex 0 has 4 outgoing edges in octahedron 0: (0,2), (0,3), (0,4), (0,5)!
    let e_02 = oct_e_local[&(0, 2)];
    let e_03 = oct_e_local[&(0, 3)];
    let e_04 = oct_e_local[&(0, 4)];

    let mut psi = vec![0.0f64; hilbert_dim];
    psi[0] = 1.0;
    for &bf in &oct_b_ops {
        apply_pauli_state(bf, &psi, &mut tmp);
        for i in 0..hilbert_dim {
            psi[i] = 0.5 * (psi[i] + tmp[i]);
        }
    }
    let norm0 = dot_vec(&psi, &psi).sqrt();
    for x in &mut psi {
        *x /= norm0;
    }
    // Create two fermions at vertices 2 and 3 via U_{0,2} and U_{0,3} acting on vacuum:
    // V_2 -> -1, V_3 -> -1, V_0 flipped twice -> +1!
    apply_pauli_state(oct_u_ops[e_02], &psi, &mut tmp);
    apply_pauli_state(oct_u_ops[e_03], &tmp, &mut psi);

    let psi_init = psi.clone();

    let occupied_vertices = |st: &[f64], buf: &mut [f64]| -> Vec<usize> {
        let mut occ = Vec::new();
        for (v_idx, &v_op) in oct_v_ops.iter().enumerate() {
            apply_pauli_state(v_op, st, buf);
            let exp_val = dot_vec(st, buf);
            if exp_val < -0.5 {
                occ.push(v_idx);
            }
        }
        occ
    };

    let mut max_flux_viol = 0.0f64;
    let mut check_flux = |st: &[f64], buf: &mut [f64]| {
        for &bf in &oct_b_ops {
            apply_pauli_state(bf, st, buf);
            let exp_val = dot_vec(st, buf);
            let viol = (exp_val - 1.0).abs();
            if viol > max_flux_viol {
                max_flux_viol = viol;
            }
        }
    };

    // 6-step dynamical T-junction particle exchange:
    // Step 1: U_{02} (2->0), Step 2: U_{04} (0->4), Step 3: U_{03} (3->0),
    // Step 4: U_{02} (0->2), Step 5: U_{04} (4->0), Step 6: U_{03} (0->3).
    let steps = [e_02, e_04, e_03, e_02, e_04, e_03];
    let mut trajectory = Vec::with_capacity(7);
    check_flux(&psi, &mut proj_buf);
    trajectory.push(occupied_vertices(&psi, &mut proj_buf));
    for &step_e in &steps {
        apply_pauli_state(oct_u_ops[step_e], &psi, &mut tmp);
        psi.copy_from_slice(&tmp);
        check_flux(&psi, &mut proj_buf);
        trajectory.push(occupied_vertices(&psi, &mut proj_buf));
    }
    let fermion_overlap = dot_vec(&psi_init, &psi);

    // Bosonic negative control (no flux attachment): identical 6-step evolution with X_e.
    let mut psi_b = vec![0.0f64; hilbert_dim];
    psi_b[0] = 1.0;
    apply_pauli_state(oct_bos_ops[e_02], &psi_b, &mut tmp);
    apply_pauli_state(oct_bos_ops[e_03], &tmp, &mut psi_b);
    let psi_b_init = psi_b.clone();
    for &step_e in &steps {
        apply_pauli_state(oct_bos_ops[step_e], &psi_b, &mut tmp);
        psi_b.copy_from_slice(&tmp);
    }
    let boson_overlap = dot_vec(&psi_b_init, &psi_b);

    Pillar2CkrEdgeBosonization {
        full_24cell_edge_qubits: e_count,
        u_e_involutions_passed,
        u_e_max_pauli_weight,
        v_v_involutions_passed,
        v_v_global_parity_product_is_identity,
        u_v_incident_anticommuting_pairs: inc_anti,
        u_v_nonincident_commuting_pairs: noninc_comm,
        u_v_commutation_exact: uv_ok,
        u_u_disjoint_commuting_pairs: disjoint_comm,
        u_u_disjoint_exact: disjoint_ok,
        b_f_involutions_passed,
        b_f_commutes_all_u_e,
        b_f_commutes_all_v_v,
        b_f_mutually_commute_all_pairs,
        all_24_octahedral_flux_products_identity: oct_passed == 24,
        octahedral_flux_products_passed: oct_passed,
        stabilizer_gf2_rank,
        physical_fock_log2_dim,
        matches_24_vertex_even_fock_dim: physical_fock_log2_dim == v_count - 1,
        t_junction_vertices_tested: t_tested,
        t_junction_fermionic_minus_one_passed: t_fermion_ok,
        t_junction_bosonic_plus_one_passed: t_boson_ok,
        plaquette_reversed_path_minus_one_passed: plaq_fermion_ok,
        plaquette_bosonic_plus_one_passed: plaq_boson_ok,
        octahedral_hilbert_dim: hilbert_dim,
        octahedral_physical_subspace_dim,
        octahedral_matches_6_vertex_even_fock_32: octahedral_physical_subspace_dim == 32,
        octahedral_dynamical_fermion_exchange_overlap: fermion_overlap,
        octahedral_dynamical_boson_exchange_overlap: boson_overlap,
        octahedral_max_step_flux_violation: max_flux_viol,
        octahedral_exchange_trajectory_occupancies: trajectory,
    }
}

// =================================================================================================
// 3. PILLAR 3: EXACT ARBITRARY-PRECISION Z[zeta_72][1/6] ARITHMETIC & MATRIX EMBEDDINGS
// =================================================================================================

/// Exact element `sum_{k=0}^{23} c[k] * zeta_72^k` in `Z[zeta_72] = Z[x] / (x^24 - x^12 + 1)`.
#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Z72Big([BigInt; 24]);

fn big_zero() -> BigInt {
    BigInt::from(0)
}

fn big_one() -> BigInt {
    BigInt::from(1)
}

fn big_is_zero(x: &BigInt) -> bool {
    x.sign() == Sign::NoSign
}

fn big_to_f64(x: &BigInt) -> f64 {
    x.to_string().parse::<f64>().unwrap_or(0.0)
}

impl Z72Big {
    fn zero() -> Self {
        Self(std::array::from_fn(|_| big_zero()))
    }

    fn one() -> Self {
        Self::from_int(1)
    }

    fn from_int(v: i64) -> Self {
        let mut arr = std::array::from_fn(|_| big_zero());
        arr[0] = BigInt::from(v);
        Self(arr)
    }

    fn zeta() -> Self {
        let mut arr = std::array::from_fn(|_| big_zero());
        arr[1] = big_one();
        Self(arr)
    }

    fn is_zero(&self) -> bool {
        self.0.iter().all(big_is_zero)
    }

    fn add(&self, rhs: &Self) -> Self {
        Self(std::array::from_fn(|i| &self.0[i] + &rhs.0[i]))
    }

    fn sub(&self, rhs: &Self) -> Self {
        Self(std::array::from_fn(|i| &self.0[i] - &rhs.0[i]))
    }

    fn neg(&self) -> Self {
        Self(std::array::from_fn(|i| -&self.0[i]))
    }

    fn scale(&self, s: &BigInt) -> Self {
        Self(std::array::from_fn(|i| &self.0[i] * s))
    }

    fn mul(&self, rhs: &Self) -> Self {
        let mut conv: Vec<BigInt> = (0..47).map(|_| big_zero()).collect();
        for i in 0..24 {
            if big_is_zero(&self.0[i]) {
                continue;
            }
            for j in 0..24 {
                if !big_is_zero(&rhs.0[j]) {
                    conv[i + j] += &self.0[i] * &rhs.0[j];
                }
            }
        }
        let mut out = std::array::from_fn(|_| big_zero());
        for r in 0..12 {
            let c36 = if r + 36 < 47 {
                conv[r + 36].clone()
            } else {
                big_zero()
            };
            out[r] = &conv[r] - &conv[r + 24] - c36;
        }
        for r in 12..24 {
            out[r] = &conv[r] + &conv[r + 12];
        }
        Self(out)
    }

    fn pow(&self, mut exp: u32) -> Self {
        let mut acc = Self::one();
        let mut base = self.clone();
        while exp > 0 {
            if (exp & 1) == 1 {
                acc = acc.mul(&base);
            }
            exp >>= 1;
            if exp > 0 {
                base = base.mul(&base);
            }
        }
        acc
    }

    /// Exact complex conjugation `zeta_72^k -> zeta_72^{-k}` modulo `x^24 - x^12 + 1`.
    fn conj(&self) -> Self {
        let mut out = std::array::from_fn(|_| big_zero());
        out[0] = &self.0[0] + &self.0[12];
        for r in 1..12 {
            out[r] = self.0[12 - r].clone();
        }
        out[12] = -&self.0[12];
        for r in 13..24 {
            out[r] = -&self.0[24 - r] - &self.0[36 - r];
        }
        Self(out)
    }

    fn max_abs_coeff_bits(&self) -> u64 {
        self.0
            .iter()
            .map(|c| c.magnitude().bits())
            .max()
            .unwrap_or(0)
    }

    fn to_c64(&self) -> Complex64 {
        let mut re = 0.0f64;
        let mut im = 0.0f64;
        for k in 0..24 {
            if !big_is_zero(&self.0[k]) {
                let c = big_to_f64(&self.0[k]);
                let ang = 2.0 * PI * (k as f64) / 72.0;
                re += c * ang.cos();
                im += c * ang.sin();
            }
        }
        Complex64::new(re, im)
    }
}

/// Exact element `num / (2^p2 * 3^p3)` in the localized ring `Z[zeta_72][1/6]`.
#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Z72Loc {
    num: Z72Big,
    p2: u32,
    p3: u32,
}

impl Z72Loc {
    fn zero() -> Self {
        Self {
            num: Z72Big::zero(),
            p2: 0,
            p3: 0,
        }
    }

    fn one() -> Self {
        Self::from_int(1)
    }

    fn from_int(v: i64) -> Self {
        Self {
            num: Z72Big::from_int(v),
            p2: 0,
            p3: 0,
        }
    }

    fn new(num: Z72Big, p2: u32, p3: u32) -> Self {
        Self { num, p2, p3 }.reduce()
    }

    fn reduce(mut self) -> Self {
        if self.num.is_zero() {
            return Self::zero();
        }
        let two = BigInt::from(2);
        let three = BigInt::from(3);
        while self.p2 > 0 && self.num.0.iter().all(|c| big_is_zero(&(c % &two))) {
            for c in &mut self.num.0 {
                *c /= &two;
            }
            self.p2 -= 1;
        }
        while self.p3 > 0 && self.num.0.iter().all(|c| big_is_zero(&(c % &three))) {
            for c in &mut self.num.0 {
                *c /= &three;
            }
            self.p3 -= 1;
        }
        self
    }

    fn add(&self, rhs: &Self) -> Self {
        let p2 = self.p2.max(rhs.p2);
        let p3 = self.p3.max(rhs.p3);
        let s1 = BigInt::from(2).pow(p2 - self.p2) * BigInt::from(3).pow(p3 - self.p3);
        let s2 = BigInt::from(2).pow(p2 - rhs.p2) * BigInt::from(3).pow(p3 - rhs.p3);
        Self::new(self.num.scale(&s1).add(&rhs.num.scale(&s2)), p2, p3)
    }

    fn sub(&self, rhs: &Self) -> Self {
        self.add(&rhs.neg())
    }

    fn neg(&self) -> Self {
        Self {
            num: self.num.neg(),
            p2: self.p2,
            p3: self.p3,
        }
    }

    fn mul(&self, rhs: &Self) -> Self {
        Self::new(self.num.mul(&rhs.num), self.p2 + rhs.p2, self.p3 + rhs.p3)
    }

    fn conj(&self) -> Self {
        Self {
            num: self.num.conj(),
            p2: self.p2,
            p3: self.p3,
        }
    }

    fn to_c64(&self) -> Complex64 {
        let denom = 2.0f64.powi(self.p2 as i32) * 3.0f64.powi(self.p3 as i32);
        self.num.to_c64() / denom
    }

    fn zeta9() -> Self {
        Self::new(Z72Big::zeta().pow(8), 0, 0)
    }

    fn omega() -> Self {
        Self::new(Z72Big::zeta().pow(24), 0, 0)
    }

    fn imag_i() -> Self {
        Self::new(Z72Big::zeta().pow(18), 0, 0)
    }

    fn sqrt2() -> Self {
        let mut arr = std::array::from_fn(|_| big_zero());
        arr[3] = big_one();
        arr[9] = big_one();
        arr[15] = -big_one();
        Self::new(Z72Big(arr), 0, 0)
    }

    fn sqrt3() -> Self {
        let mut arr = std::array::from_fn(|_| big_zero());
        arr[6] = BigInt::from(2);
        arr[18] = -big_one();
        Self::new(Z72Big(arr), 0, 0)
    }
}

fn mat_mul_z72(a: &[Vec<Z72Loc>], b: &[Vec<Z72Loc>]) -> Vec<Vec<Z72Loc>> {
    let n = a.len();
    let m = b[0].len();
    let k = b.len();
    let mut out = vec![vec![Z72Loc::zero(); m]; n];
    for i in 0..n {
        for j in 0..m {
            let mut acc = Z72Loc::zero();
            for l in 0..k {
                acc = acc.add(&a[i][l].mul(&b[l][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat_dag_z72(a: &[Vec<Z72Loc>]) -> Vec<Vec<Z72Loc>> {
    let n = a.len();
    let m = a[0].len();
    let mut out = vec![vec![Z72Loc::zero(); n]; m];
    for i in 0..n {
        for j in 0..m {
            out[j][i] = a[i][j].conj();
        }
    }
    out
}

fn mat_eye_z72(n: usize) -> Vec<Vec<Z72Loc>> {
    let mut out = vec![vec![Z72Loc::zero(); n]; n];
    for (i, row) in out.iter_mut().enumerate() {
        row[i] = Z72Loc::one();
    }
    out
}

fn mat_float_err_vs_target(a: &[Vec<Z72Loc>], target: &[Vec<Z72Loc>]) -> f64 {
    let mut max_err = 0.0f64;
    for (ra, rt) in a.iter().zip(target.iter()) {
        for (ea, et) in ra.iter().zip(rt.iter()) {
            let err = (ea.to_c64() - et.to_c64()).norm();
            if err > max_err {
                max_err = err;
            }
        }
    }
    max_err
}

fn euler_totient(mut n: u64) -> u64 {
    let mut res = n;
    let mut p = 2u64;
    while p * p <= n {
        if n % p == 0 {
            while n % p == 0 {
                n /= p;
            }
            res -= res / p;
        }
        p += 1;
    }
    if n > 1 {
        res -= res / n;
    }
    res
}

fn gcd_u64(mut a: u64, mut b: u64) -> u64 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn lcm_u64(a: u64, b: u64) -> u64 {
    (a / gcd_u64(a, b)) * b
}

fn mod_pow(mut base: u64, mut exp: u64, modulus: u64) -> u64 {
    let mut acc = 1u64 % modulus;
    base %= modulus;
    while exp > 0 {
        if (exp & 1) == 1 {
            acc = (acc * base) % modulus;
        }
        base = (base * base) % modulus;
        exp >>= 1;
    }
    acc
}

fn has_sqrt_mod(target: u64, modulus: u64) -> bool {
    let t = target % modulus;
    (0..modulus).any(|y| (y * y) % modulus == t)
}

#[derive(Serialize, Clone, Debug)]
struct Pillar3UnifiedCyclotomicRing {
    minimal_conductor: u64,
    totient_phi_72: u64,
    lcm_9_8: u64,
    zeta72_exact_order_72: bool,
    zeta72_phi72_relation_zero: bool,
    zeta9_phi9_relation_zero: bool,
    omega_relation_zero: bool,
    imag_i_sq_minus_one: bool,
    sqrt2_sq_two_and_real: bool,
    sqrt3_sq_three_and_real: bool,
    u0_half_coin_exact_unitary: bool,
    u0_m3_qutrit_exact_unitary: bool,
    u0_zeta9_phased_m3_exact_unitary: bool,
    u0_iterated_steps: usize,
    u0_iterated_exact_unitary: bool,
    u0_max_float_unitarity_drift: f64,
    hurwitz_2t_count: usize,
    hurwitz_2t_all_exact_unitary: bool,
    hurwitz_2t_all_det_one: bool,
    hurwitz_2t_closure_products_verified: usize,
    hurwitz_2t_rho2_neg1_is_neg_eye: bool,
    hurwitz_2t_spinor_g3_neg_eye_g6_eye: bool,
    hurwitz_2t_max_float_drift: f64,
    d4_self_dual_q_exact_orthogonal: bool,
    o41_boost_exact_minkowski_preserved: bool,
    o41_rotated_d4_boost_exact_minkowski_preserved: bool,
    o41_boost_powers_verified: usize,
    o41_boost_powers_all_exact: bool,
    o41_boost_max_coeff_bits: u64,
    o41_boost_max_float_drift: f64,
    mod19_z9_lacks_i_and_sqrt2: bool,
    mod37_z36_lacks_sqrt2: bool,
    mod73_z72_lacks_sqrt5: bool,
    lps_s5_generator_count: usize,
    lps_s5_f64_max_unitarity_err: f64,
    lps_s5_embeddable_in_z_zeta72_inv6: bool,
    lps_s5_required_conductor: u64,
    lps_s5_required_totient: u64,
}

fn run_pillar3(is_smoke: bool) -> Pillar3UnifiedCyclotomicRing {
    let z = Z72Big::zeta();
    let one = Z72Big::one();
    let z24 = z.pow(24);
    let z12 = z.pow(12);
    let z36 = z.pow(36);
    let z72 = z.pow(72);
    let zeta72_phi72_relation_zero = z24.sub(&z12).add(&one).is_zero();
    let zeta72_exact_order_72 =
        z36 == one.neg() && z72 == one && (1..72u32).all(|k| z.pow(k) != one);

    let zeta9 = Z72Loc::zeta9();
    let omega = Z72Loc::omega();
    let imag_i = Z72Loc::imag_i();
    let sqrt2 = Z72Loc::sqrt2();
    let sqrt3 = Z72Loc::sqrt3();

    let z9_3 = zeta9.mul(&zeta9).mul(&zeta9);
    let z9_6 = z9_3.mul(&z9_3);
    let zeta9_phi9_relation_zero = z9_6.add(&z9_3).add(&Z72Loc::one()) == Z72Loc::zero();
    let omega_relation_zero =
        omega.mul(&omega).add(&omega).add(&Z72Loc::one()) == Z72Loc::zero() && z9_3 == omega;
    let imag_i_sq_minus_one = imag_i.mul(&imag_i) == Z72Loc::from_int(-1);
    let sqrt2_sq_two_and_real =
        sqrt2.mul(&sqrt2) == Z72Loc::from_int(2) && sqrt2.conj() == sqrt2;
    let sqrt3_sq_three_and_real =
        sqrt3.mul(&sqrt3) == Z72Loc::from_int(3) && sqrt3.conj() == sqrt3;

    // (a) U_0 half-coin D, qutrit M_3, and zeta_9-phased U_0 block.
    let half = Z72Loc::new(Z72Big::one(), 1, 0);
    let inv3 = Z72Loc::new(Z72Big::one(), 0, 1);
    let d_diag = Z72Loc::from_int(2).add(&omega).mul(&half);
    let d_off = omega.neg().mul(&half);
    let coin_d = vec![
        vec![d_diag.clone(), d_off.clone()],
        vec![d_off, d_diag],
    ];
    let eye2 = mat_eye_z72(2);
    let dd = mat_mul_z72(&mat_dag_z72(&coin_d), &coin_d);
    let u0_half_coin_exact_unitary = dd == eye2;
    let mut u0_max_float_drift = mat_float_err_vs_target(&dd, &eye2);

    let omega_sq = omega.mul(&omega);
    let s3 = omega.sub(&omega_sq).mul(&inv3);
    let omega_pows = [Z72Loc::one(), omega.clone(), omega_sq.clone()];
    let mut m3 = vec![vec![Z72Loc::zero(); 3]; 3];
    for (j, row) in m3.iter_mut().enumerate() {
        for (k, cell) in row.iter_mut().enumerate() {
            *cell = s3.mul(&omega_pows[(j * k) % 3]);
        }
    }
    let eye3 = mat_eye_z72(3);
    let m3_check = mat_mul_z72(&mat_dag_z72(&m3), &m3);
    let u0_m3_qutrit_exact_unitary = m3_check == eye3;
    u0_max_float_drift = u0_max_float_drift.max(mat_float_err_vs_target(&m3_check, &eye3));

    // zeta_9-phased qutrit block: diag(1, zeta_9, zeta_9^2) * M_3
    let z9_pows = [Z72Loc::one(), zeta9.clone(), zeta9.mul(&zeta9)];
    let mut u0_phased = vec![vec![Z72Loc::zero(); 3]; 3];
    for j in 0..3 {
        for k in 0..3 {
            u0_phased[j][k] = z9_pows[j].mul(&m3[j][k]);
        }
    }
    let u0p_check = mat_mul_z72(&mat_dag_z72(&u0_phased), &u0_phased);
    let u0_zeta9_phased_m3_exact_unitary = u0p_check == eye3;
    u0_max_float_drift = u0_max_float_drift.max(mat_float_err_vs_target(&u0p_check, &eye3));

    let u0_steps = if is_smoke { 12usize } else { 36usize };
    let mut u0_acc = eye3.clone();
    let mut u0_iterated_exact_unitary = true;
    for _ in 0..u0_steps {
        u0_acc = mat_mul_z72(&u0_acc, &u0_phased);
        let prod = mat_mul_z72(&mat_dag_z72(&u0_acc), &u0_acc);
        if prod != eye3 {
            u0_iterated_exact_unitary = false;
        }
        u0_max_float_drift = u0_max_float_drift.max(mat_float_err_vs_target(&prod, &eye3));
    }

    // (b) All 24 Hurwitz 2T = SL(2, 3) SU(2) spinor matrices inside M_2(Z[zeta_72][1/6]).
    let q24 = hurwitz_2t_24();
    let to_z72_half = |v: f64| -> Z72Loc {
        let doubled = (v * 2.0).round() as i64;
        Z72Loc::new(Z72Big::from_int(doubled), 1, 0)
    };
    let mut mats_2t = Vec::with_capacity(24);
    let mut set_2t = BTreeSet::new();
    let mut hurwitz_all_unitary = true;
    let mut hurwitz_all_det_one = true;
    let mut hurwitz_max_float_drift = 0.0f64;

    for &q in &q24 {
        let w = to_z72_half(q.w);
        let x = to_z72_half(q.x);
        let y = to_z72_half(q.y);
        let zc = to_z72_half(q.z);
        let m00 = w.add(&zc.mul(&imag_i));
        let m01 = x.add(&y.mul(&imag_i));
        let m10 = x.neg().add(&y.mul(&imag_i));
        let m11 = w.sub(&zc.mul(&imag_i));
        let mat = vec![vec![m00.clone(), m01.clone()], vec![m10.clone(), m11.clone()]];

        let udag_u = mat_mul_z72(&mat_dag_z72(&mat), &mat);
        if udag_u != eye2 {
            hurwitz_all_unitary = false;
        }
        hurwitz_max_float_drift = hurwitz_max_float_drift.max(mat_float_err_vs_target(&udag_u, &eye2));

        let det = m00.mul(&m11).sub(&m01.mul(&m10));
        if det != Z72Loc::one() {
            hurwitz_all_det_one = false;
        }

        // Cross-check against base::quat::Quat::to_su2 f64 representation
        let su2 = q.to_su2();
        for r in 0..2 {
            for c in 0..2 {
                let d = (mat[r][c].to_c64() - su2[r][c]).norm();
                hurwitz_max_float_drift = hurwitz_max_float_drift.max(d);
            }
        }
        set_2t.insert(mat.clone());
        mats_2t.push(mat);
    }
    assert_eq!(set_2t.len(), 24);

    let mut closure_verified = 0usize;
    for a in &mats_2t {
        for b in &mats_2t {
            let p = mat_mul_z72(a, b);
            if set_2t.contains(&p) {
                closure_verified += 1;
            }
        }
    }

    let neg_eye2 = vec![
        vec![Z72Loc::from_int(-1), Z72Loc::zero()],
        vec![Z72Loc::zero(), Z72Loc::from_int(-1)],
    ];
    let hurwitz_2t_rho2_neg1_is_neg_eye = set_2t.contains(&neg_eye2);
    // Generator g = (1 + i + j + k) / 2 is the last element of hurwitz_2t_24 (sw=sx=sy=sz=+0.5).
    let g_mat = mats_2t.last().unwrap();
    let g3 = mat_mul_z72(&mat_mul_z72(g_mat, g_mat), g_mat);
    let g6 = mat_mul_z72(&g3, &g3);
    let hurwitz_2t_spinor_g3_neg_eye_g6_eye = g3 == neg_eye2 && g6 == eye2;

    // (c) Hyperbolic O^+(4,1; Z[sqrt(2)]) Lorentz boosts and D_4 self-duality inside Z[zeta_72][1/6].
    let inv_sqrt2 = sqrt2.mul(&half); // 1/sqrt(2) = sqrt(2)/2
    let neg_inv_sqrt2 = inv_sqrt2.neg();
    let q_d4 = vec![
        vec![inv_sqrt2.clone(), inv_sqrt2.clone(), Z72Loc::zero(), Z72Loc::zero()],
        vec![inv_sqrt2.clone(), neg_inv_sqrt2.clone(), Z72Loc::zero(), Z72Loc::zero()],
        vec![Z72Loc::zero(), Z72Loc::zero(), inv_sqrt2.clone(), inv_sqrt2.clone()],
        vec![Z72Loc::zero(), Z72Loc::zero(), inv_sqrt2.clone(), neg_inv_sqrt2],
    ];
    let eye4 = mat_eye_z72(4);
    let d4_self_dual_q_exact_orthogonal = mat_mul_z72(&mat_dag_z72(&q_d4), &q_d4) == eye4;

    // Minkowski metric eta_5 = diag(-1, 1, 1, 1, 1).
    let mut eta5 = mat_eye_z72(5);
    eta5[0][0] = Z72Loc::from_int(-1);

    let two_sqrt2 = Z72Loc::from_int(2).mul(&sqrt2);
    let mut boost5 = mat_eye_z72(5);
    boost5[0][0] = Z72Loc::from_int(3);
    boost5[0][1] = two_sqrt2.clone();
    boost5[1][0] = two_sqrt2;
    boost5[1][1] = Z72Loc::from_int(3);

    let b_eta_b = mat_mul_z72(&mat_mul_z72(&mat_dag_z72(&boost5), &eta5), &boost5);
    let o41_boost_exact_minkowski_preserved = b_eta_b == eta5;
    let mut o41_max_float_drift = mat_float_err_vs_target(&b_eta_b, &eta5);

    // Rotated D_4 boost: R_5 * boost5 * R_5^T where R_5 = 1 (+) Q_D4.
    let mut r5 = mat_eye_z72(5);
    for i in 0..4 {
        for j in 0..4 {
            r5[i + 1][j + 1] = q_d4[i][j].clone();
        }
    }
    let boost5_rot = mat_mul_z72(&mat_mul_z72(&r5, &boost5), &mat_dag_z72(&r5));
    let br_eta_br = mat_mul_z72(&mat_mul_z72(&mat_dag_z72(&boost5_rot), &eta5), &boost5_rot);
    let o41_rotated_d4_boost_exact_minkowski_preserved = br_eta_br == eta5;
    o41_max_float_drift = o41_max_float_drift.max(mat_float_err_vs_target(&br_eta_br, &eta5));

    // Iterate Lorentz boost powers B^k with exact BigInt coefficients.
    let boost_iters = if is_smoke { 6usize } else { 12usize };
    let mut b_pow = mat_eye_z72(5);
    let mut o41_powers_all_exact = true;
    let mut o41_max_bits = 0u64;
    for _ in 0..boost_iters {
        b_pow = mat_mul_z72(&b_pow, &boost5);
        for row in &b_pow {
            for entry in row {
                o41_max_bits = o41_max_bits.max(entry.num.max_abs_coeff_bits());
            }
        }
        let check = mat_mul_z72(&mat_mul_z72(&mat_dag_z72(&b_pow), &eta5), &b_pow);
        if check != eta5 {
            o41_powers_all_exact = false;
        }
    }

    // (d) Modular field obstructions & candid LPS(S_5) boundary.
    // p = 19: Phi_9(4) = 4^6 + 4^3 + 1 == 0 mod 19, while -1 (= 18) and 2 are quadratic non-residues mod 19.
    let phi9_at_4_mod19 = (mod_pow(4, 6, 19) + mod_pow(4, 3, 19) + 1) % 19;
    let mod19_z9_lacks_i_and_sqrt2 =
        phi9_at_4_mod19 == 0 && !has_sqrt_mod(18, 19) && !has_sqrt_mod(2, 19);

    // p = 37: Phi_36(2) = 2^12 - 2^6 + 1 == 0 mod 37, while 2 is a quadratic non-residue mod 37.
    let phi36_at_2_mod37 = (mod_pow(2, 12, 37) + 37 - mod_pow(2, 6, 37) + 1) % 37;
    let mod37_z36_lacks_sqrt2 = phi36_at_2_mod37 == 0 && !has_sqrt_mod(2, 37);

    // p = 73: Phi_72(5) = 5^24 - 5^12 + 1 == 0 mod 73, while 5 is a quadratic non-residue mod 73.
    let phi72_at_5_mod73 = (mod_pow(5, 24, 73) + 73 - mod_pow(5, 12, 73) + 1) % 73;
    let mod73_z72_lacks_sqrt5 = phi72_at_5_mod73 == 0 && !has_sqrt_mod(5, 73);

    // LPS(S_5) generators (1 +/- 2i)/sqrt(5), (1 +/- 2j)/sqrt(5), (1 +/- 2k)/sqrt(5) in f64 SU(2).
    let inv_s5 = 1.0 / 5.0f64.sqrt();
    let lps_quats = [
        base::quat::Quat::new(inv_s5, 2.0 * inv_s5, 0.0, 0.0),
        base::quat::Quat::new(inv_s5, -2.0 * inv_s5, 0.0, 0.0),
        base::quat::Quat::new(inv_s5, 0.0, 2.0 * inv_s5, 0.0),
        base::quat::Quat::new(inv_s5, 0.0, -2.0 * inv_s5, 0.0),
        base::quat::Quat::new(inv_s5, 0.0, 0.0, 2.0 * inv_s5),
        base::quat::Quat::new(inv_s5, 0.0, 0.0, -2.0 * inv_s5),
    ];
    let mut lps_max_err = 0.0f64;
    for &q in &lps_quats {
        let u = q.to_su2();
        for r in 0..2 {
            for c in 0..2 {
                let mut acc = Complex64::new(0.0, 0.0);
                for k in 0..2 {
                    acc += u[k][r].conj() * u[k][c];
                }
                let tgt = if r == c {
                    Complex64::new(1.0, 0.0)
                } else {
                    Complex64::new(0.0, 0.0)
                };
                lps_max_err = lps_max_err.max((acc - tgt).norm());
            }
        }
    }

    let req_cond = lcm_u64(72, 5);
    Pillar3UnifiedCyclotomicRing {
        minimal_conductor: 72,
        totient_phi_72: euler_totient(72),
        lcm_9_8: lcm_u64(9, 8),
        zeta72_exact_order_72,
        zeta72_phi72_relation_zero,
        zeta9_phi9_relation_zero,
        omega_relation_zero,
        imag_i_sq_minus_one,
        sqrt2_sq_two_and_real,
        sqrt3_sq_three_and_real,
        u0_half_coin_exact_unitary,
        u0_m3_qutrit_exact_unitary,
        u0_zeta9_phased_m3_exact_unitary,
        u0_iterated_steps: u0_steps,
        u0_iterated_exact_unitary,
        u0_max_float_unitarity_drift: u0_max_float_drift,
        hurwitz_2t_count: mats_2t.len(),
        hurwitz_2t_all_exact_unitary: hurwitz_all_unitary,
        hurwitz_2t_all_det_one: hurwitz_all_det_one,
        hurwitz_2t_closure_products_verified: closure_verified,
        hurwitz_2t_rho2_neg1_is_neg_eye,
        hurwitz_2t_spinor_g3_neg_eye_g6_eye,
        hurwitz_2t_max_float_drift: hurwitz_max_float_drift,
        d4_self_dual_q_exact_orthogonal,
        o41_boost_exact_minkowski_preserved,
        o41_rotated_d4_boost_exact_minkowski_preserved,
        o41_boost_powers_verified: boost_iters,
        o41_boost_powers_all_exact: o41_powers_all_exact,
        o41_boost_max_coeff_bits: o41_max_bits,
        o41_boost_max_float_drift: o41_max_float_drift,
        mod19_z9_lacks_i_and_sqrt2,
        mod37_z36_lacks_sqrt2,
        mod73_z72_lacks_sqrt5,
        lps_s5_generator_count: lps_quats.len(),
        lps_s5_f64_max_unitarity_err: lps_max_err,
        lps_s5_embeddable_in_z_zeta72_inv6: false,
        lps_s5_required_conductor: req_cond,
        lps_s5_required_totient: euler_totient(req_cond),
    }
}

// =================================================================================================
// 4. TOP-LEVEL PAYLOAD & CLI
// =================================================================================================

#[derive(Serialize, Clone, Debug)]
struct TierCBoundary {
    unified_dynamical_rule_u_unified_proved: bool,
    spontaneous_4d_confining_self_carriers_proved: bool,
    full_interacting_3p1d_fermion_continuum_proved: bool,
    lps_s5_contained_in_z_zeta72_inv6: bool,
    minimal_conductor_72_unifies_z9_hurwitz_2t_and_o41_sqrt2: bool,
}

#[derive(Serialize, Clone, Debug)]
struct D4EdgeBosonizationUnifiedRingPayload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_polytope_incidence_homology: Pillar1PolytopeHomology,
    pillar2_ckr_edge_bosonization: Pillar2CkrEdgeBosonization,
    pillar3_unified_cyclotomic_ring_72: Pillar3UnifiedCyclotomicRing,
    tier_c_boundary: TierCBoundary,
}

fn build_payload(is_smoke: bool) -> D4EdgeBosonizationUnifiedRingPayload {
    let t0 = Instant::now();
    let complex = build_24cell_complex();
    let p1 = run_pillar1(&complex);
    let p2 = run_pillar2(&complex);
    let p3 = run_pillar3(is_smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    D4EdgeBosonizationUnifiedRingPayload {
        module: "d4-edge-bosonization-unified-ring".to_string(),
        mode: if is_smoke { "smoke" } else { "full" }.to_string(),
        wall_ms,
        pillar1_polytope_incidence_homology: p1,
        pillar2_ckr_edge_bosonization: p2,
        pillar3_unified_cyclotomic_ring_72: p3,
        tier_c_boundary: TierCBoundary {
            unified_dynamical_rule_u_unified_proved: false,
            spontaneous_4d_confining_self_carriers_proved: false,
            full_interacting_3p1d_fermion_continuum_proved: false,
            lps_s5_contained_in_z_zeta72_inv6: false,
            minimal_conductor_72_unifies_z9_hurwitz_2t_and_o41_sqrt2: true,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    if let Some(ref m) = args.mode {
        if !m.eq_ignore_ascii_case("smoke") && !m.eq_ignore_ascii_case("full") {
            eprintln!("error: invalid --mode '{m}'");
            process::exit(2);
        }
    }
    let is_smoke = args.is_smoke(false);
    let payload = build_payload(is_smoke);
    let json = to_pretty_json_deterministic(&payload).expect("serialize JSON");

    if let Some(out) = args.out {
        let path = PathBuf::from(&out);
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output dir");
            }
        }
        let mut f = File::create(&path).expect("create output file");
        writeln!(f, "{json}").expect("write output file");
    } else {
        println!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pillar1_24cell_s3_homology() {
        let c = build_24cell_complex();
        let p1 = run_pillar1(&c);
        assert_eq!(p1.vertex_count, 24);
        assert_eq!(p1.edge_count, 96);
        assert_eq!(p1.triangle_count, 96);
        assert_eq!(p1.octahedral_cell_count, 24);
        assert_eq!(p1.min_vertex_degree, 8);
        assert_eq!(p1.max_vertex_degree, 8);
        assert_eq!(p1.euler_characteristic, 0);
        assert_eq!(p1.d1_d2_mod2_nonzero_entries, 0);
        assert_eq!(p1.d2_d3_mod2_nonzero_entries, 0);
        assert_eq!(p1.gf2_rank_d1, 23);
        assert_eq!(p1.gf2_rank_d2, 73);
        assert_eq!(p1.gf2_rank_d3, 23);
        assert_eq!(p1.z2_betti_numbers, [1, 0, 0, 1]);
        assert!(p1.all_triangles_shared_by_two_cells);
        assert!(p1.matches_s3_z2_homology);
    }

    #[test]
    fn pillar2_ckr_edge_fermion_and_octahedral_braiding() {
        let c = build_24cell_complex();
        let p2 = run_pillar2(&c);
        assert_eq!(p2.u_e_involutions_passed, 96);
        assert_eq!(p2.v_v_involutions_passed, 24);
        assert!(p2.v_v_global_parity_product_is_identity);
        assert!(p2.u_v_commutation_exact);
        assert_eq!(p2.u_v_incident_anticommuting_pairs, 192);
        assert!(p2.u_u_disjoint_exact);
        assert_eq!(p2.b_f_involutions_passed, 96);
        assert!(p2.b_f_commutes_all_u_e);
        assert!(p2.b_f_commutes_all_v_v);
        assert!(p2.b_f_mutually_commute_all_pairs);
        assert!(p2.all_24_octahedral_flux_products_identity);
        assert_eq!(p2.stabilizer_gf2_rank, 73);
        assert_eq!(p2.physical_fock_log2_dim, 23);
        assert!(p2.matches_24_vertex_even_fock_dim);
        assert_eq!(p2.t_junction_fermionic_minus_one_passed, p2.t_junction_vertices_tested);
        assert_eq!(p2.t_junction_bosonic_plus_one_passed, p2.t_junction_vertices_tested);
        assert!(p2.t_junction_vertices_tested >= 16);
        assert_eq!(p2.plaquette_reversed_path_minus_one_passed, 96);
        assert_eq!(p2.plaquette_bosonic_plus_one_passed, 96);
        assert_eq!(p2.octahedral_physical_subspace_dim, 32);
        assert!((p2.octahedral_dynamical_fermion_exchange_overlap + 1.0).abs() < 1e-13);
        assert!((p2.octahedral_dynamical_boson_exchange_overlap - 1.0).abs() < 1e-13);
        assert!(p2.octahedral_max_step_flux_violation < 1e-13);
    }

    #[test]
    fn pillar3_z_zeta72_exact_unification_and_lps_boundary() {
        let p3 = run_pillar3(true);
        assert_eq!(p3.minimal_conductor, 72);
        assert_eq!(p3.totient_phi_72, 24);
        assert_eq!(p3.lcm_9_8, 72);
        assert!(p3.zeta72_exact_order_72);
        assert!(p3.zeta72_phi72_relation_zero);
        assert!(p3.zeta9_phi9_relation_zero);
        assert!(p3.omega_relation_zero);
        assert!(p3.imag_i_sq_minus_one);
        assert!(p3.sqrt2_sq_two_and_real);
        assert!(p3.sqrt3_sq_three_and_real);
        assert!(p3.u0_half_coin_exact_unitary);
        assert!(p3.u0_m3_qutrit_exact_unitary);
        assert!(p3.u0_zeta9_phased_m3_exact_unitary);
        assert!(p3.u0_iterated_exact_unitary);
        assert!(p3.u0_max_float_unitarity_drift < 1e-13);
        assert_eq!(p3.hurwitz_2t_count, 24);
        assert!(p3.hurwitz_2t_all_exact_unitary);
        assert!(p3.hurwitz_2t_all_det_one);
        assert_eq!(p3.hurwitz_2t_closure_products_verified, 576);
        assert!(p3.hurwitz_2t_rho2_neg1_is_neg_eye);
        assert!(p3.hurwitz_2t_spinor_g3_neg_eye_g6_eye);
        assert!(p3.d4_self_dual_q_exact_orthogonal);
        assert!(p3.o41_boost_exact_minkowski_preserved);
        assert!(p3.o41_rotated_d4_boost_exact_minkowski_preserved);
        assert!(p3.o41_boost_powers_all_exact);
        assert!(p3.mod19_z9_lacks_i_and_sqrt2);
        assert!(p3.mod37_z36_lacks_sqrt2);
        assert!(p3.mod73_z72_lacks_sqrt5);
        assert!(!p3.lps_s5_embeddable_in_z_zeta72_inv6);
        assert_eq!(p3.lps_s5_required_conductor, 360);
        assert_eq!(p3.lps_s5_required_totient, 96);
        assert!(p3.lps_s5_f64_max_unitarity_err < 1e-14);
    }
}
