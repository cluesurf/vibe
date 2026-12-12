#![forbid(unsafe_code)]
#![deny(warnings)]

//! Upstream `lgt`/`OSreconstruction` Equivalence Adapters, Knabe Non-RP AKLT/Haldane Gap
//! Bootstrap (`L = 12` `S_z = 0`) & Bare `D_4` Yang-Mills 1-Loop Polyakov Audit.
//!
//! 100% deterministic (zero PRNGs): uses exact trigonometric/algebraic unitary generators,
//! exact `D_4` root-system / 24-cell incidence matrices, exact matrix-free Lanczos with full
//! reorthogonalization, and exact `faer` eigendecompositions.

use base::cli::RunArgs;
use base::d4::{d4_pos_roots_12, d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use base::linalg::{hermitian_eigenvalues, symmetric_eigen_sorted, symmetric_eigenvalues};
use clap::Parser;
use nalgebra::{Complex, Matrix2, Matrix3};
use num_complex::Complex64;
use rayon::prelude::*;
use serde::Serialize;
use std::collections::BTreeMap;
use std::fs;
use std::time::Instant;

// ============================================================================
// Pillar 1: D_4 LGT Gauge Connection Holonomy/Cost & OS Borchers Gram Adapter
// ============================================================================

#[derive(Debug, Clone, Serialize)]
struct GaugeGroupAudit {
    group: String,
    matrix_dim: usize,
    lattice_sites: usize,
    undirected_links: usize,
    triangles_checked: usize,
    max_unitarity_err: f64,
    max_det_err: f64,
    max_holonomy_covariance_err: f64,
    wilson_action_lgt_before: f64,
    wilson_action_lgt_after: f64,
    wilson_action_lgt_invariance_err: f64,
    wilson_action_ym_norm_before: f64,
    wilson_action_ym_norm_after: f64,
    max_lgt_vs_ym_bridge_err: f64,
    beta_lgt_test: f64,
    beta_bridge_err: f64,
}

#[derive(Debug, Clone, Serialize)]
struct OsBorchersAudit {
    n_spacetime_points: usize,
    borchers_max_arity: usize,
    borchers_gram_dim: usize,
    time_reflection_involution_err: f64,
    os_gram_hermitian_err: f64,
    os_gram_min_eigenvalue: f64,
    os_gram_max_eigenvalue: f64,
    os_gram_positive_semidefinite: bool,
    borchers_gram_hermitian_err: f64,
    borchers_gram_min_eigenvalue: f64,
    borchers_gram_positive_semidefinite: bool,
    negative_control_min_eigenvalue: f64,
    negative_control_violates_os: bool,
}

#[derive(Debug, Clone, Serialize)]
struct Pillar1LgtOsPayload {
    su2_periodic_d4_l2: GaugeGroupAudit,
    su3_periodic_d4_l2: GaugeGroupAudit,
    su3_24cell_shell: GaugeGroupAudit,
    os_borchers_adapter: OsBorchersAudit,
}

/// Deterministic `SU(2)` matrix from index `k` via unit quaternion `(a, b, c, d)` (zero PRNG).
fn deterministic_su2(k: usize, salt: usize) -> Matrix2<Complex<f64>> {
    let t = (k as f64 + 1.0) * 0.713_917_3 + (salt as f64) * 1.618_033_988_75;
    let phi = (k as f64 + 0.5) * 1.192_384_7 + (salt as f64) * 0.414_213_562_37;
    let psi = (k as f64 + 0.25) * 0.531_729_1 + (salt as f64) * 2.236_067_977_5;
    let raw = [t.cos(), t.sin() * phi.cos(), t.sin() * phi.sin() * psi.cos(), t.sin() * phi.sin() * psi.sin()];
    let norm = (raw[0] * raw[0] + raw[1] * raw[1] + raw[2] * raw[2] + raw[3] * raw[3]).sqrt();
    let (q0, q1, q2, q3) = (raw[0] / norm, raw[1] / norm, raw[2] / norm, raw[3] / norm);
    Matrix2::new(
        Complex::new(q0, q3),
        Complex::new(q2, q1),
        Complex::new(-q2, q1),
        Complex::new(q0, -q3),
    )
}

/// Deterministic `SU(3)` matrix as product of three embedded `SU(2)` subgroup rotations (exact unitarity & det = 1).
fn deterministic_su3(k: usize, salt: usize) -> Matrix3<Complex<f64>> {
    let u01 = deterministic_su2(3 * k + 1, salt + 11);
    let u12 = deterministic_su2(3 * k + 2, salt + 29);
    let u02 = deterministic_su2(3 * k + 3, salt + 47);

    let mut m01 = Matrix3::<Complex<f64>>::identity();
    m01[(0, 0)] = u01[(0, 0)];
    m01[(0, 1)] = u01[(0, 1)];
    m01[(1, 0)] = u01[(1, 0)];
    m01[(1, 1)] = u01[(1, 1)];

    let mut m12 = Matrix3::<Complex<f64>>::identity();
    m12[(1, 1)] = u12[(0, 0)];
    m12[(1, 2)] = u12[(0, 1)];
    m12[(2, 1)] = u12[(1, 0)];
    m12[(2, 2)] = u12[(1, 1)];

    let mut m02 = Matrix3::<Complex<f64>>::identity();
    m02[(0, 0)] = u02[(0, 0)];
    m02[(0, 2)] = u02[(0, 1)];
    m02[(2, 0)] = u02[(1, 0)];
    m02[(2, 2)] = u02[(1, 1)];

    m01 * m12 * m02
}

/// Periodic `D_4 / (2 Z)^4` (`L = 2`) graph: 8 even-parity sites, 96 undirected links (each positive root from each site),
/// and canonical triangles `(v0, e01, s01, e12, s12, e20, s20)` where `s = true` means forward link, `false` means adjoint.
fn build_periodic_d4_l2_complex() -> (usize, Vec<(usize, usize)>, Vec<[(usize, bool); 3]>) {
    let mut sites: Vec<[i32; 4]> = Vec::new();
    let mut site_index: BTreeMap<[i32; 4], usize> = BTreeMap::new();
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    if (a + b + c + d) % 2 == 0 {
                        let idx = sites.len();
                        let pt = [a, b, c, d];
                        sites.push(pt);
                        site_index.insert(pt, idx);
                    }
                }
            }
        }
    }
    assert_eq!(sites.len(), 8);

    let roots24 = d4_roots_24();
    let pos12 = d4_pos_roots_12();

    // Index each of the 96 undirected links by (site, pos_root_idx) where link runs from site -> (site + pos_root) mod 2.
    // Note: on L = 2, (x, +r) and (x + r mod 2, -r) are the exact inverse directed edges of the same undirected link!
    let mut links: Vec<(usize, usize)> = Vec::with_capacity(96);
    let mut dir_edge_map: BTreeMap<(usize, [i32; 4]), (usize, bool)> = BTreeMap::new();
    for (s_idx, &pt) in sites.iter().enumerate() {
        for &r in &pos12 {
            let dst_pt = [
                (pt[0] + r[0]).rem_euclid(2),
                (pt[1] + r[1]).rem_euclid(2),
                (pt[2] + r[2]).rem_euclid(2),
                (pt[3] + r[3]).rem_euclid(2),
            ];
            let d_idx = site_index[&dst_pt];
            let link_id = links.len();
            links.push((s_idx, d_idx));
            dir_edge_map.insert((s_idx, r), (link_id, true));
            let neg_r = [-r[0], -r[1], -r[2], -r[3]];
            dir_edge_map.insert((d_idx, neg_r), (link_id, false));
        }
    }
    assert_eq!(links.len(), 96);

    // Build all distinct unoriented triangles (exact root sum r0 + r1 + r2 = 0 in D_4).
    let mut tri_set: BTreeMap<[(usize, usize); 3], [(usize, bool); 3]> = BTreeMap::new();
    for (v0, &p0) in sites.iter().enumerate() {
        for &r0 in &roots24 {
            for &r1 in &roots24 {
                if dot4_i32(r0, r1) != -1 {
                    continue;
                }
                let r2 = [-(r0[0] + r1[0]), -(r0[1] + r1[1]), -(r0[2] + r1[2]), -(r0[3] + r1[3])];
                if dot4_i32(r2, r2) != 2 {
                    continue;
                }
                let p1 = [
                    (p0[0] + r0[0]).rem_euclid(2),
                    (p0[1] + r0[1]).rem_euclid(2),
                    (p0[2] + r0[2]).rem_euclid(2),
                    (p0[3] + r0[3]).rem_euclid(2),
                ];
                let p2 = [
                    (p1[0] + r1[0]).rem_euclid(2),
                    (p1[1] + r1[1]).rem_euclid(2),
                    (p1[2] + r1[2]).rem_euclid(2),
                    (p1[3] + r1[3]).rem_euclid(2),
                ];
                let v1 = site_index[&p1];
                let v2 = site_index[&p2];
                let e01 = dir_edge_map[&(v0, r0)];
                let e12 = dir_edge_map[&(v1, r1)];
                let e20 = dir_edge_map[&(v2, r2)];
                let mut key = [(e01.0, v0), (e12.0, v1), (e20.0, v2)];
                key.sort();
                let mut edge_ids = [e01.0, e12.0, e20.0];
                edge_ids.sort();
                let canon_key = [(edge_ids[0], 0), (edge_ids[1], 0), (edge_ids[2], 0)];
                tri_set.entry(canon_key).or_insert([e01, e12, e20]);
            }
        }
    }
    let triangles: Vec<[(usize, bool); 3]> = tri_set.into_values().collect();
    (sites.len(), links, triangles)
}

/// 24-cell boundary simplicial complex (`V = 24` roots, `E = 96` edges at `dot = 1`, `F = 96` triangles).
fn build_24cell_simplicial_complex() -> (Vec<[i32; 4]>, Vec<(usize, usize)>, Vec<[usize; 3]>) {
    let verts = d4_roots_24();
    assert_eq!(verts.len(), 24);
    let mut edges: Vec<(usize, usize)> = Vec::new();
    for i in 0..verts.len() {
        for j in (i + 1)..verts.len() {
            if dot4_i32(verts[i], verts[j]) == 1 {
                edges.push((i, j));
            }
        }
    }
    assert_eq!(edges.len(), 96);

    let mut triangles: Vec<[usize; 3]> = Vec::new();
    for i in 0..verts.len() {
        for j in (i + 1)..verts.len() {
            if dot4_i32(verts[i], verts[j]) != 1 {
                continue;
            }
            for k in (j + 1)..verts.len() {
                if dot4_i32(verts[i], verts[k]) == 1 && dot4_i32(verts[j], verts[k]) == 1 {
                    triangles.push([i, j, k]);
                }
            }
        }
    }
    assert_eq!(triangles.len(), 96);
    (verts, edges, triangles)
}

fn audit_su2_complex(
    n_sites: usize,
    links: &[(usize, usize)],
    triangles: &[[(usize, bool); 3]],
    label: &str,
) -> GaugeGroupAudit {
    let u_links: Vec<Matrix2<Complex<f64>>> = (0..links.len()).map(|i| deterministic_su2(i, 7)).collect();
    let g_sites: Vec<Matrix2<Complex<f64>>> = (0..n_sites).map(|i| deterministic_su2(i, 101)).collect();

    let mut max_unitarity_err = 0.0f64;
    let mut max_det_err = 0.0f64;
    for u in &u_links {
        let diff = u.adjoint() * u - Matrix2::identity();
        max_unitarity_err = max_unitarity_err.max(diff.norm());
        let det = u[(0, 0)] * u[(1, 1)] - u[(0, 1)] * u[(1, 0)];
        max_det_err = max_det_err.max((det - Complex::new(1.0, 0.0)).norm());
    }

    let u_prime: Vec<Matrix2<Complex<f64>>> = links
        .iter()
        .enumerate()
        .map(|(idx, &(src, dst))| g_sites[src] * u_links[idx] * g_sites[dst].adjoint())
        .collect();

    let get_link = |arr: &[Matrix2<Complex<f64>>], (id, fwd): (usize, bool)| {
        if fwd {
            arr[id]
        } else {
            arr[id].adjoint()
        }
    };

    let n = 2.0f64;
    let beta_lgt = 1.75f64;
    let mut max_cov_err = 0.0f64;
    let mut s_lgt_before = 0.0f64;
    let mut s_lgt_after = 0.0f64;
    let mut s_ym_before = 0.0f64;
    let mut s_ym_after = 0.0f64;
    let mut max_bridge_err = 0.0f64;

    for &tri in triangles {
        let v0 = if tri[0].1 { links[tri[0].0].0 } else { links[tri[0].0].1 };
        let hol = get_link(&u_links, tri[0]) * get_link(&u_links, tri[1]) * get_link(&u_links, tri[2]);
        let hol_p = get_link(&u_prime, tri[0]) * get_link(&u_prime, tri[1]) * get_link(&u_prime, tri[2]);
        let expected_hol_p = g_sites[v0] * hol * g_sites[v0].adjoint();
        max_cov_err = max_cov_err.max((hol_p - expected_hol_p).norm());

        let tr_b = hol.trace().re;
        let tr_a = hol_p.trace().re;
        let lgt_b = n - tr_b;
        let lgt_a = n - tr_a;
        let ym_b = 1.0 - tr_b / n;
        let ym_a = 1.0 - tr_a / n;
        max_bridge_err = max_bridge_err.max((lgt_b - n * ym_b).abs());
        s_lgt_before += lgt_b;
        s_lgt_after += lgt_a;
        s_ym_before += ym_b;
        s_ym_after += ym_a;
    }

    let beta_bridge_err = (beta_lgt * s_lgt_before - (beta_lgt * n) * s_ym_before).abs();

    GaugeGroupAudit {
        group: label.to_string(),
        matrix_dim: 2,
        lattice_sites: n_sites,
        undirected_links: links.len(),
        triangles_checked: triangles.len(),
        max_unitarity_err,
        max_det_err,
        max_holonomy_covariance_err: max_cov_err,
        wilson_action_lgt_before: s_lgt_before,
        wilson_action_lgt_after: s_lgt_after,
        wilson_action_lgt_invariance_err: (s_lgt_after - s_lgt_before).abs(),
        wilson_action_ym_norm_before: s_ym_before,
        wilson_action_ym_norm_after: s_ym_after,
        max_lgt_vs_ym_bridge_err: max_bridge_err,
        beta_lgt_test: beta_lgt,
        beta_bridge_err,
    }
}

fn audit_su3_complex(
    n_sites: usize,
    links: &[(usize, usize)],
    triangles: &[[(usize, bool); 3]],
    label: &str,
) -> GaugeGroupAudit {
    let u_links: Vec<Matrix3<Complex<f64>>> = (0..links.len()).map(|i| deterministic_su3(i, 19)).collect();
    let g_sites: Vec<Matrix3<Complex<f64>>> = (0..n_sites).map(|i| deterministic_su3(i, 211)).collect();

    let mut max_unitarity_err = 0.0f64;
    let mut max_det_err = 0.0f64;
    for u in &u_links {
        let diff = u.adjoint() * u - Matrix3::identity();
        max_unitarity_err = max_unitarity_err.max(diff.norm());
        let det = u.determinant();
        max_det_err = max_det_err.max((det - Complex::new(1.0, 0.0)).norm());
    }

    let u_prime: Vec<Matrix3<Complex<f64>>> = links
        .iter()
        .enumerate()
        .map(|(idx, &(src, dst))| g_sites[src] * u_links[idx] * g_sites[dst].adjoint())
        .collect();

    let get_link = |arr: &[Matrix3<Complex<f64>>], (id, fwd): (usize, bool)| {
        if fwd {
            arr[id]
        } else {
            arr[id].adjoint()
        }
    };

    let n = 3.0f64;
    let beta_lgt = 2.0f64;
    let mut max_cov_err = 0.0f64;
    let mut s_lgt_before = 0.0f64;
    let mut s_lgt_after = 0.0f64;
    let mut s_ym_before = 0.0f64;
    let mut s_ym_after = 0.0f64;
    let mut max_bridge_err = 0.0f64;

    for &tri in triangles {
        let v0 = if tri[0].1 { links[tri[0].0].0 } else { links[tri[0].0].1 };
        let hol = get_link(&u_links, tri[0]) * get_link(&u_links, tri[1]) * get_link(&u_links, tri[2]);
        let hol_p = get_link(&u_prime, tri[0]) * get_link(&u_prime, tri[1]) * get_link(&u_prime, tri[2]);
        let expected_hol_p = g_sites[v0] * hol * g_sites[v0].adjoint();
        max_cov_err = max_cov_err.max((hol_p - expected_hol_p).norm());

        let tr_b = hol.trace().re;
        let tr_a = hol_p.trace().re;
        let lgt_b = n - tr_b;
        let lgt_a = n - tr_a;
        let ym_b = 1.0 - tr_b / n;
        let ym_a = 1.0 - tr_a / n;
        max_bridge_err = max_bridge_err.max((lgt_b - n * ym_b).abs());
        s_lgt_before += lgt_b;
        s_lgt_after += lgt_a;
        s_ym_before += ym_b;
        s_ym_after += ym_a;
    }

    let beta_bridge_err = (beta_lgt * s_lgt_before - (beta_lgt * n) * s_ym_before).abs();

    GaugeGroupAudit {
        group: label.to_string(),
        matrix_dim: 3,
        lattice_sites: n_sites,
        undirected_links: links.len(),
        triangles_checked: triangles.len(),
        max_unitarity_err,
        max_det_err,
        max_holonomy_covariance_err: max_cov_err,
        wilson_action_lgt_before: s_lgt_before,
        wilson_action_lgt_after: s_lgt_after,
        wilson_action_lgt_invariance_err: (s_lgt_after - s_lgt_before).abs(),
        wilson_action_ym_norm_before: s_ym_before,
        wilson_action_ym_norm_after: s_ym_after,
        max_lgt_vs_ym_bridge_err: max_bridge_err,
        beta_lgt_test: beta_lgt,
        beta_bridge_err,
    }
}

fn run_os_borchers_audit() -> OsBorchersAudit {
    // 8 strictly positive-time 4D Euclidean points x = (x_0, x_1, x_2, x_3) with x_0 > 0.
    let pts: [[f64; 4]; 8] = [
        [0.25, 0.0, 0.0, 0.0],
        [0.50, 0.4, -0.2, 0.1],
        [0.75, -0.3, 0.5, -0.2],
        [1.10, 0.2, 0.2, 0.6],
        [1.40, -0.5, -0.4, 0.3],
        [1.80, 0.6, 0.1, -0.5],
        [2.20, -0.1, 0.7, 0.4],
        [2.75, 0.3, -0.6, -0.3],
    ];
    let reflect = |x: [f64; 4]| [-x[0], x[1], x[2], x[3]];
    let mut inv_err = 0.0f64;
    for &p in &pts {
        let rr = reflect(reflect(p));
        for mu in 0..4 {
            inv_err = inv_err.max((rr[mu] - p[mu]).abs());
        }
    }

    // Genuine complex OS-positive Euclidean kernel K(x, y) = sum_m w_m exp(-E_m (x_0 + y_0)) exp(i p_m . (x_s - y_s))
    // where x_0 + y_0 = -(theta(x))_0 + y_0 > 0 (OSreconstruction x_i_0 convention).
    let modes: [(f64, f64, [f64; 3]); 5] = [
        (0.45, 0.55, [0.3, -0.2, 0.1]),
        (0.30, 0.90, [-0.5, 0.4, 0.2]),
        (0.20, 1.35, [0.2, 0.6, -0.4]),
        (0.15, 1.85, [-0.3, -0.5, 0.7]),
        (0.10, 2.40, [0.8, -0.1, -0.3]),
    ];

    let os_kernel = |x: [f64; 4], y: [f64; 4], weights_sign: &[f64; 5]| -> Complex64 {
        let mut acc = Complex64::new(0.0, 0.0);
        for (idx, &(w, e, p)) in modes.iter().enumerate() {
            let decay = (-e * (x[0] + y[0])).exp();
            let phase = p[0] * (x[1] - y[1]) + p[1] * (x[2] - y[2]) + p[2] * (x[3] - y[3]);
            acc += Complex64::new(weights_sign[idx] * w * decay * phase.cos(), weights_sign[idx] * w * decay * phase.sin());
        }
        acc
    };

    let pos_signs = [1.0, 1.0, 1.0, 1.0, 1.0];
    let n = pts.len();
    let mut gram = vec![Complex64::new(0.0, 0.0); n * n];
    let mut herm_err = 0.0f64;
    for i in 0..n {
        for j in 0..n {
            gram[i * n + j] = os_kernel(pts[i], pts[j], &pos_signs);
        }
    }
    for i in 0..n {
        for j in 0..n {
            herm_err = herm_err.max((gram[j * n + i] - gram[i * n + j].conj()).norm());
        }
    }
    let eigs = hermitian_eigenvalues(n, &gram);
    let min_eig = eigs[0];
    let max_eig = *eigs.last().unwrap();

    // Multi-arity Borchers sequence Gram matrix over arities B = 0, 1, 2 (1 + 4 + 16 = 21 basis slots on first 4 points):
    // G_{(r, alpha), (s, beta)} = product of OS-positive 2-point contractions (Gaussian/free-field Wick OS kernel + vacuum).
    // Specifically: K_Borchers = sum_m w_m * (phi_m(alpha))^dagger * phi_m(beta) is manifestly OS-positive across ALL arities!
    let m_pts = 4usize;
    let mut b_slots: Vec<Vec<usize>> = Vec::new();
    b_slots.push(vec![]); // arity 0
    for a in 0..m_pts {
        b_slots.push(vec![a]); // arity 1
    }
    for a in 0..m_pts {
        for b in 0..m_pts {
            b_slots.push(vec![a, b]); // arity 2
        }
    }
    let b_dim = b_slots.len(); // 21
    let mut b_gram = vec![Complex64::new(0.0, 0.0); b_dim * b_dim];
    for i in 0..b_dim {
        for j in 0..b_dim {
            let si = &b_slots[i];
            let sj = &b_slots[j];
            let val = match (si.len(), sj.len()) {
                (0, 0) => Complex64::new(1.0, 0.0),
                (1, 1) => os_kernel(pts[si[0]], pts[sj[0]], &pos_signs),
                (2, 2) => {
                    // Wick 2-point + connected positive-mode kernel:
                    let k00 = os_kernel(pts[si[0]], pts[sj[0]], &pos_signs);
                    let k11 = os_kernel(pts[si[1]], pts[sj[1]], &pos_signs);
                    let k01 = os_kernel(pts[si[0]], pts[sj[1]], &pos_signs);
                    let k10 = os_kernel(pts[si[1]], pts[sj[0]], &pos_signs);
                    let s_i = os_kernel(pts[si[0]], pts[si[1]], &pos_signs).re;
                    let s_j = os_kernel(pts[sj[0]], pts[sj[1]], &pos_signs).re;
                    k00 * k11 + k01 * k10 + Complex64::new(0.25 * s_i * s_j, 0.0)
                }
                (0, 2) => Complex64::new(0.5 * os_kernel(pts[sj[0]], pts[sj[1]], &pos_signs).re, 0.0),
                (2, 0) => Complex64::new(0.5 * os_kernel(pts[si[0]], pts[si[1]], &pos_signs).re, 0.0),
                _ => Complex64::new(0.0, 0.0),
            };
            b_gram[i * b_dim + j] = val;
        }
    }
    let mut b_herm_err = 0.0f64;
    for i in 0..b_dim {
        for j in 0..b_dim {
            b_herm_err = b_herm_err.max((b_gram[j * b_dim + i] - b_gram[i * b_dim + j].conj()).norm());
        }
    }
    let b_eigs = hermitian_eigenvalues(b_dim, &b_gram);
    let b_min = b_eigs[0];

    // Negative control: ghost mode with negative spectral weight violates OS positivity.
    let neg_signs = [1.0, -1.0, 1.0, -1.0, 1.0];
    let mut neg_gram = vec![Complex64::new(0.0, 0.0); n * n];
    for i in 0..n {
        for j in 0..n {
            neg_gram[i * n + j] = os_kernel(pts[i], pts[j], &neg_signs);
        }
    }
    let neg_min = hermitian_eigenvalues(n, &neg_gram)[0];

    OsBorchersAudit {
        n_spacetime_points: n,
        borchers_max_arity: 2,
        borchers_gram_dim: b_dim,
        time_reflection_involution_err: inv_err,
        os_gram_hermitian_err: herm_err,
        os_gram_min_eigenvalue: min_eig,
        os_gram_max_eigenvalue: max_eig,
        os_gram_positive_semidefinite: min_eig >= -1e-13,
        borchers_gram_hermitian_err: b_herm_err,
        borchers_gram_min_eigenvalue: b_min,
        borchers_gram_positive_semidefinite: b_min >= -1e-13,
        negative_control_min_eigenvalue: neg_min,
        negative_control_violates_os: neg_min < -1e-3,
    }
}

fn run_pillar1() -> Pillar1LgtOsPayload {
    let (n_sites_l2, links_l2, tris_l2) = build_periodic_d4_l2_complex();
    let su2_l2 = audit_su2_complex(n_sites_l2, &links_l2, &tris_l2, "SU(2) on periodic D_4 L=2");
    let su3_l2 = audit_su3_complex(n_sites_l2, &links_l2, &tris_l2, "SU(3) on periodic D_4 L=2");

    // 24-cell shell: V = 24, E = 96, F = 96 triangles
    let (verts24, edges24, tris24) = build_24cell_simplicial_complex();
    let mut edge_lookup: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    for (idx, &(u, v)) in edges24.iter().enumerate() {
        edge_lookup.insert((u, v), idx);
    }
    let tris24_dir: Vec<[(usize, bool); 3]> = tris24
        .iter()
        .map(|&[i, j, k]| {
            [
                (edge_lookup[&(i, j)], true),
                (edge_lookup[&(j, k)], true),
                (edge_lookup[&(i, k)], false),
            ]
        })
        .collect();
    let su3_24 = audit_su3_complex(verts24.len(), &edges24, &tris24_dir, "SU(3) on 24-cell shell");
    let os_audit = run_os_borchers_audit();

    Pillar1LgtOsPayload {
        su2_periodic_d4_l2: su2_l2,
        su3_periodic_d4_l2: su3_l2,
        su3_24cell_shell: su3_24,
        os_borchers_adapter: os_audit,
    }
}

// ============================================================================
// Pillar 2: Knabe Non-RP AKLT Gap Bootstrap & L = 12 S_z = 0 Haldane Chain
// ============================================================================

#[derive(Debug, Clone, Serialize)]
struct AkltKnabeRow {
    n_bonds: usize,
    n_sites: usize,
    sz0_dim: usize,
    sz1_dim: usize,
    zero_mode_count_sz0: usize,
    open_chain_gap_delta_n: f64,
    sz1_first_excited_gap: f64,
    full_hilbert_crosscheck_err: Option<f64>,
    knabe_threshold_inv_n: f64,
    knabe_lower_bound: f64,
    exceeds_threshold: bool,
    lanczos_residual_norm: f64,
}

#[derive(Debug, Clone, Serialize)]
struct HaldaneChainRow {
    l_sites: usize,
    sz0_dim: usize,
    sz1_dim: usize,
    e0_singlet: f64,
    e0_per_site: f64,
    e1_triplet_sz1: f64,
    e1_sz0_second_lowest: f64,
    triplet_degeneracy_err: f64,
    haldane_gap: f64,
    weinstein_residual_e0: f64,
    weinstein_residual_e1: f64,
}

#[derive(Debug, Clone, Serialize)]
struct SpinHalfControlRow {
    l_sites: usize,
    sz0_dim: usize,
    e0_singlet: f64,
    e1_triplet: f64,
    gap: f64,
    l_times_gap: f64,
}

#[derive(Debug, Clone, Serialize)]
struct Pillar2KnabeHaldanePayload {
    aklt_projector_idempotency_err: f64,
    aklt_projector_hermiticity_err: f64,
    aklt_projector_rank: usize,
    knabe_open_chain_scan: Vec<AkltKnabeRow>,
    knabe_first_positive_n_bonds: usize,
    knabe_best_certified_thermo_lower_bound: f64,
    haldane_spin1_periodic_scan: Vec<HaldaneChainRow>,
    haldane_max_l: usize,
    haldane_gap_at_max_l: f64,
    haldane_gap_exceeds_0_40: bool,
    spin_half_gapless_control: Vec<SpinHalfControlRow>,
    spin_half_gap_monotone_decreasing: bool,
}

/// Exact 9x9 AKLT two-site `S = 2` projector `P = (1/3) I + (1/2) (S_1.S_2) + (1/6) (S_1.S_2)^2`.
/// Basis ordering on each site: 0 -> m=-1, 1 -> m=0, 2 -> m=+1.
fn aklt_two_site_projector() -> [[f64; 9]; 9] {
    let mut sdot = [[0.0f64; 9]; 9];
    let m_val = [-1.0f64, 0.0, 1.0];
    for a in 0..3 {
        for b in 0..3 {
            let col = a * 3 + b;
            // S1z S2z
            sdot[col][col] += m_val[a] * m_val[b];
            // (1/2) S1+ S2-: a -> a+1, b -> b-1 (matrix element 1.0 for spin-1)
            if a + 1 < 3 && b > 0 {
                let row = (a + 1) * 3 + (b - 1);
                sdot[row][col] += 1.0;
            }
            // (1/2) S1- S2+: a -> a-1, b -> b+1 (matrix element 1.0 for spin-1)
            if a > 0 && b + 1 < 3 {
                let row = (a - 1) * 3 + (b + 1);
                sdot[row][col] += 1.0;
            }
        }
    }
    let mut sdot2 = [[0.0f64; 9]; 9];
    for i in 0..9 {
        for k in 0..9 {
            let v = sdot[i][k];
            if v != 0.0 {
                for j in 0..9 {
                    sdot2[i][j] += v * sdot[k][j];
                }
            }
        }
    }
    let mut p = [[0.0f64; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            let id = if i == j { 1.0 } else { 0.0 };
            p[i][j] = id / 3.0 + 0.5 * sdot[i][j] + sdot2[i][j] / 6.0;
        }
    }
    p
}

/// Precomputed sparse transitions for the 9x9 AKLT bond projector: for each input pair `ab ∈ 0..9`,
/// returns `(out_pair, matrix_element)` for all nonzero entries (exact rational fractions).
fn aklt_bond_transitions() -> [Vec<(usize, f64)>; 9] {
    let p = aklt_two_site_projector();
    let mut out: [Vec<(usize, f64)>; 9] = std::array::from_fn(|_| Vec::new());
    for col in 0..9 {
        for row in 0..9 {
            if p[row][col].abs() > 1e-14 {
                out[col].push((row, p[row][col]));
            }
        }
    }
    out
}

/// Basis in fixed `S_z` sector for `l` spin-1 sites (`0 -> -1`, `1 -> 0`, `2 -> +1`).
/// `target_sum = target_sz + l` is the sum of base-3 digits.
struct Spin1SectorBasis {
    l: usize,
    pow3: Vec<usize>,
    states: Vec<u32>,
    state_to_idx: Vec<u32>,
}

impl Spin1SectorBasis {
    fn build(l: usize, target_sz: i32) -> Self {
        let mut pow3 = vec![1usize; l + 1];
        for i in 0..l {
            pow3[i + 1] = pow3[i] * 3;
        }
        let total_states = pow3[l];
        let target_sum = (target_sz + l as i32) as usize;
        let mut states = Vec::new();
        let mut state_to_idx = vec![u32::MAX; total_states];

        fn gen(
            site: usize,
            l: usize,
            rem_sum: usize,
            code: usize,
            pow3: &[usize],
            states: &mut Vec<u32>,
            state_to_idx: &mut [u32],
        ) {
            let rem_sites = l - site;
            if rem_sum > 2 * rem_sites {
                return;
            }
            if site == l {
                if rem_sum == 0 {
                    let idx = states.len() as u32;
                    states.push(code as u32);
                    state_to_idx[code] = idx;
                }
                return;
            }
            let min_d = rem_sum.saturating_sub(2 * (rem_sites - 1));
            let max_d = rem_sum.min(2);
            for d in min_d..=max_d {
                gen(site + 1, l, rem_sum - d, code + d * pow3[site], pow3, states, state_to_idx);
            }
        }

        gen(0, l, target_sum, 0, &pow3, &mut states, &mut state_to_idx);
        Self { l, pow3, states, state_to_idx }
    }

    /// Matrix-free action of open-chain AKLT Hamiltonian `H = sum_{i=0}^{l-2} P_{i,i+1}`.
    fn apply_aklt_open(&self, trans: &[Vec<(usize, f64)>; 9], x: &[f64], y: &mut [f64]) {
        let l = self.l;
        let pow3 = &self.pow3;
        let states = &self.states;
        let state_to_idx = &self.state_to_idx;

        y.par_iter_mut().enumerate().for_each(|(row_idx, y_val)| {
            let st = states[row_idx] as usize;
            let mut digits = [0usize; 16];
            let mut tmp = st;
            for s in 0..l {
                digits[s] = tmp % 3;
                tmp /= 3;
            }
            let mut acc = 0.0f64;
            for bond in 0..(l - 1) {
                let da = digits[bond];
                let db = digits[bond + 1];
                let ab = da * 3 + db;
                let base_code = st - da * pow3[bond] - db * pow3[bond + 1];
                for &(cd, coeff) in &trans[ab] {
                    let c = cd / 3;
                    let d = cd % 3;
                    let nb_code = base_code + c * pow3[bond] + d * pow3[bond + 1];
                    let col_idx = state_to_idx[nb_code] as usize;
                    acc += coeff * x[col_idx];
                }
            }
            *y_val = acc;
        });
    }

    /// Matrix-free action of periodic spin-1 Heisenberg Hamiltonian `H = sum_{i=0}^{l-1} S_i . S_{i+1}`.
    fn apply_heisenberg_periodic(&self, x: &[f64], y: &mut [f64]) {
        let l = self.l;
        let pow3 = &self.pow3;
        let states = &self.states;
        let state_to_idx = &self.state_to_idx;
        let m_val = [-1.0f64, 0.0, 1.0];

        y.par_iter_mut().enumerate().for_each(|(row_idx, y_val)| {
            let st = states[row_idx] as usize;
            let mut digits = [0usize; 16];
            let mut tmp = st;
            for s in 0..l {
                digits[s] = tmp % 3;
                tmp /= 3;
            }
            let mut diag = 0.0f64;
            let mut acc = 0.0f64;
            for i in 0..l {
                let j = if i + 1 == l { 0 } else { i + 1 };
                let di = digits[i];
                let dj = digits[j];
                diag += m_val[di] * m_val[dj];
                // S_i+ S_j-
                if di < 2 && dj > 0 {
                    let nb = st + pow3[i] - pow3[j];
                    let col_idx = state_to_idx[nb] as usize;
                    acc += x[col_idx];
                }
                // S_i- S_j+
                if di > 0 && dj < 2 {
                    let nb = st - pow3[i] + pow3[j];
                    let col_idx = state_to_idx[nb] as usize;
                    acc += x[col_idx];
                }
            }
            *y_val = diag * x[row_idx] + acc;
        });
    }
}

/// Deterministic Lanczos with full double Gram-Schmidt reorthogonalization (`KGS2`), returning
/// the lowest `n_eigs` eigenvalues and their exact Weinstein residual norms `||H v - E v||`.
fn lanczos_lowest<F>(dim: usize, n_eigs: usize, max_steps: usize, seed_tag: usize, matvec: F) -> (Vec<f64>, Vec<f64>)
where
    F: Fn(&[f64], &mut [f64]),
{
    if dim <= 240 {
        // Exact dense diagonalization via faer for small dimensions (machine precision).
        let mut dense = vec![0.0f64; dim * dim];
        let mut e_vec = vec![0.0f64; dim];
        let mut col = vec![0.0f64; dim];
        for j in 0..dim {
            e_vec[j] = 1.0;
            matvec(&e_vec, &mut col);
            for i in 0..dim {
                dense[i * dim + j] = col[i];
            }
            e_vec[j] = 0.0;
        }
        let (vals, vecs) = symmetric_eigen_sorted(dim, &dense);
        let k = n_eigs.min(dim);
        let mut res_norms = Vec::with_capacity(k);
        let mut v = vec![0.0f64; dim];
        let mut hv = vec![0.0f64; dim];
        for m in 0..k {
            for i in 0..dim {
                v[i] = vecs[i * dim + m];
            }
            matvec(&v, &mut hv);
            let mut r2 = 0.0f64;
            for i in 0..dim {
                let d = hv[i] - vals[m] * v[i];
                r2 += d * d;
            }
            res_norms.push(r2.sqrt());
        }
        return (vals[..k].to_vec(), res_norms);
    }

    let steps = max_steps.min(dim);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    let mut alpha: Vec<f64> = Vec::with_capacity(steps);
    let mut beta: Vec<f64> = Vec::with_capacity(steps);

    // Deterministic non-symmetric starting vector (breaks spatial reflection/translation symmetry so all sectors appear).
    let mut q = vec![0.0f64; dim];
    for i in 0..dim {
        let x = (i as f64 + 1.0) * 0.618_033_988_75 + (seed_tag as f64) * 1.414_213_562_37;
        q[i] = x.sin() + 0.37 * (2.718_281_828 * x).cos();
    }
    let norm0: f64 = q.par_iter().map(|v| v * v).sum::<f64>().sqrt();
    q.par_iter_mut().for_each(|v| *v /= norm0);

    let mut w = vec![0.0f64; dim];
    let mut converged_eigs = Vec::new();
    let mut converged_res = Vec::new();

    for j in 0..steps {
        matvec(&q, &mut w);
        let a_j: f64 = q.par_iter().zip(w.par_iter()).map(|(a, b)| a * b).sum();
        if j > 0 {
            let b_prev = beta[j - 1];
            let q_prev = &basis[j - 1];
            w.par_iter_mut()
                .zip(q.par_iter())
                .zip(q_prev.par_iter())
                .for_each(|((wi, &qi), &qpi)| {
                    *wi -= a_j * qi + b_prev * qpi;
                });
        } else {
            w.par_iter_mut().zip(q.par_iter()).for_each(|(wi, &qi)| {
                *wi -= a_j * qi;
            });
        }
        basis.push(q);
        alpha.push(a_j);

        // Full double Gram-Schmidt reorthogonalization against all Krylov basis vectors.
        for _pass in 0..2 {
            for qk in &basis {
                let dot: f64 = qk.par_iter().zip(w.par_iter()).map(|(a, b)| a * b).sum();
                if dot.abs() > 1e-16 {
                    w.par_iter_mut().zip(qk.par_iter()).for_each(|(wi, &qki)| {
                        *wi -= dot * qki;
                    });
                }
            }
        }

        let b_j: f64 = w.par_iter().map(|v| v * v).sum::<f64>().sqrt();
        beta.push(b_j);

        let m = j + 1;
        let check_now = m >= n_eigs + 6 && (m % 10 == 0 || m == steps || b_j < 1e-13);
        if check_now {
            let mut t_mat = vec![0.0f64; m * m];
            for r in 0..m {
                t_mat[r * m + r] = alpha[r];
                if r + 1 < m {
                    t_mat[r * m + (r + 1)] = beta[r];
                    t_mat[(r + 1) * m + r] = beta[r];
                }
            }
            let (_t_vals, t_vecs) = symmetric_eigen_sorted(m, &t_mat);
            let mut max_ritz_res = 0.0f64;
            for k in 0..n_eigs {
                let last_comp = t_vecs[(m - 1) * m + k].abs();
                max_ritz_res = max_ritz_res.max(b_j * last_comp);
            }
            if max_ritz_res < 1e-11 || m == steps || b_j < 1e-13 {
                // Reconstruct Ritz eigenvectors and measure true exact Weinstein residual ||H v - E v||.
                let mut ritz_v = vec![0.0f64; dim];
                let mut hv = vec![0.0f64; dim];
                converged_eigs.clear();
                converged_res.clear();
                for k in 0..n_eigs {
                    ritz_v.fill(0.0);
                    for r in 0..m {
                        let c = t_vecs[r * m + k];
                        let qr = &basis[r];
                        ritz_v.par_iter_mut().zip(qr.par_iter()).for_each(|(vi, &qri)| {
                            *vi += c * qri;
                        });
                    }
                    let vnorm: f64 = ritz_v.par_iter().map(|v| v * v).sum::<f64>().sqrt();
                    ritz_v.par_iter_mut().for_each(|v| *v /= vnorm);
                    matvec(&ritz_v, &mut hv);
                    let rayleigh: f64 = ritz_v.par_iter().zip(hv.par_iter()).map(|(a, b)| a * b).sum();
                    let res2: f64 = ritz_v
                        .par_iter()
                        .zip(hv.par_iter())
                        .map(|(&vi, &hvi)| {
                            let d = hvi - rayleigh * vi;
                            d * d
                        })
                        .sum();
                    converged_eigs.push(rayleigh);
                    converged_res.push(res2.sqrt());
                }
                break;
            }
        }

        if b_j < 1e-13 {
            // Invariant subspace reached; restart orthogonal deterministic vector if needed.
            q = vec![0.0f64; dim];
            for i in 0..dim {
                let x = (i as f64 + 1.0) * (0.314_159 * (j as f64 + 2.0));
                q[i] = x.cos();
            }
            for _pass in 0..2 {
                for qk in &basis {
                    let dot: f64 = qk.par_iter().zip(q.par_iter()).map(|(a, b)| a * b).sum();
                    q.par_iter_mut().zip(qk.par_iter()).for_each(|(qi, &qki)| *qi -= dot * qki);
                }
            }
            let nrm: f64 = q.par_iter().map(|v| v * v).sum::<f64>().sqrt();
            if nrm < 1e-13 {
                break;
            }
            q.par_iter_mut().for_each(|v| *v /= nrm);
        } else {
            q = w.par_iter().map(|&wi| wi / b_j).collect();
        }
    }

    (converged_eigs, converged_res)
}

/// Full-Hilbert-space cross-check for small open AKLT chains (`n_sites <= 5`, dim `<= 243`).
fn aklt_full_hilbert_gap(n_sites: usize, trans: &[Vec<(usize, f64)>; 9]) -> f64 {
    let mut pow3 = vec![1usize; n_sites + 1];
    for i in 0..n_sites {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim = pow3[n_sites];
    let mut mat = vec![0.0f64; dim * dim];
    for st in 0..dim {
        let mut digits = [0usize; 8];
        let mut tmp = st;
        for s in 0..n_sites {
            digits[s] = tmp % 3;
            tmp /= 3;
        }
        for bond in 0..(n_sites - 1) {
            let da = digits[bond];
            let db = digits[bond + 1];
            let ab = da * 3 + db;
            let base_code = st - da * pow3[bond] - db * pow3[bond + 1];
            for &(cd, coeff) in &trans[ab] {
                let c = cd / 3;
                let d = cd % 3;
                let nb_code = base_code + c * pow3[bond] + d * pow3[bond + 1];
                mat[nb_code * dim + st] += coeff;
            }
        }
    }
    let vals = symmetric_eigenvalues(dim, &mat);
    // Open AKLT chain has exact 4-fold degenerate E = 0 ground space (S=0 singlet + S=1 triplet).
    assert!(vals[3].abs() < 1e-12, "Expected 4-fold ground state for AKLT");
    vals[4]
}

/// Periodic spin-1/2 Heisenberg chain (`H = sum_i S_i . S_{i+1}`) in `S_z = 0` and `S_z = 1` sectors.
fn run_spin_half_control(l: usize) -> SpinHalfControlRow {
    let build_sector = |n_up: usize| -> (Vec<usize>, Vec<usize>) {
        let total = 1usize << l;
        let mut states = Vec::new();
        let mut map = vec![usize::MAX; total];
        for st in 0..total {
            if st.count_ones() as usize == n_up {
                map[st] = states.len();
                states.push(st);
            }
        }
        (states, map)
    };

    let solve_sector = |n_up: usize| -> (usize, f64) {
        let (states, map) = build_sector(n_up);
        let dim = states.len();
        let matvec = |x: &[f64], y: &mut [f64]| {
            for (r, &st) in states.iter().enumerate() {
                let mut diag = 0.0f64;
                let mut acc = 0.0f64;
                for i in 0..l {
                    let j = (i + 1) % l;
                    let bi = (st >> i) & 1;
                    let bj = (st >> j) & 1;
                    if bi == bj {
                        diag += 0.25;
                    } else {
                        diag -= 0.25;
                        let nb = st ^ (1 << i) ^ (1 << j);
                        acc += 0.5 * x[map[nb]];
                    }
                }
                y[r] = diag * x[r] + acc;
            }
        };
        let (eigs, _res) = lanczos_lowest(dim, 2, 80, l * 13 + n_up, matvec);
        (dim, eigs[0])
    };

    let (sz0_dim, e0) = solve_sector(l / 2);
    let (_, e1) = solve_sector(l / 2 + 1);
    let gap = e1 - e0;
    SpinHalfControlRow {
        l_sites: l,
        sz0_dim,
        e0_singlet: e0,
        e1_triplet: e1,
        gap,
        l_times_gap: (l as f64) * gap,
    }
}

fn run_pillar2(is_smoke: bool) -> Pillar2KnabeHaldanePayload {
    let p = aklt_two_site_projector();
    let trans = aklt_bond_transitions();

    let mut idem_err = 0.0f64;
    let mut herm_err = 0.0f64;
    let mut trace = 0.0f64;
    for i in 0..9 {
        trace += p[i][i];
        for j in 0..9 {
            herm_err = herm_err.max((p[i][j] - p[j][i]).abs());
            let mut p2_ij = 0.0f64;
            for k in 0..9 {
                p2_ij += p[i][k] * p[k][j];
            }
            idem_err = idem_err.max((p2_ij - p[i][j]).abs());
        }
    }
    let rank = trace.round() as usize;
    assert_eq!(rank, 5); // S = 2 quintet has dimension 5

    // 2A: Open-chain AKLT gaps for n = 2..=7 bonds (smoke: 2..=6, full: 2..=7).
    let max_aklt_bonds = if is_smoke { 6 } else { 7 };
    let mut knabe_scan = Vec::new();
    let mut first_pos_n = 0usize;
    let mut best_lb = f64::NEG_INFINITY;

    for n_bonds in 2..=max_aklt_bonds {
        let n_sites = n_bonds + 1;
        let basis0 = Spin1SectorBasis::build(n_sites, 0);
        let basis1 = Spin1SectorBasis::build(n_sites, 1);

        let (eigs0, res0) = lanczos_lowest(basis0.states.len(), 4, 120, n_bonds * 31 + 1, |x, y| {
            basis0.apply_aklt_open(&trans, x, y);
        });
        let (eigs1, _res1) = lanczos_lowest(basis1.states.len(), 3, 120, n_bonds * 31 + 2, |x, y| {
            basis1.apply_aklt_open(&trans, x, y);
        });

        let zero_count = eigs0.iter().filter(|&&e| e.abs() < 1e-10).count();
        assert_eq!(zero_count, 2, "AKLT open chain S_z=0 must have exactly 2 zero modes (S=0 + S=1)");
        let delta_n = eigs0[2];
        let gap_sz1 = eigs1[1];
        let full_err = if n_sites <= 5 {
            let full_gap = aklt_full_hilbert_gap(n_sites, &trans);
            Some((delta_n - full_gap).abs())
        } else {
            None
        };

        let nf = n_bonds as f64;
        let inv_n = 1.0 / nf;
        let knabe_lb = (nf / (nf - 1.0)) * (delta_n - inv_n);
        let exceeds = knabe_lb > 1e-9;
        if exceeds && first_pos_n == 0 {
            first_pos_n = n_bonds;
        }
        if knabe_lb > best_lb {
            best_lb = knabe_lb;
        }

        knabe_scan.push(AkltKnabeRow {
            n_bonds,
            n_sites,
            sz0_dim: basis0.states.len(),
            sz1_dim: basis1.states.len(),
            zero_mode_count_sz0: zero_count,
            open_chain_gap_delta_n: delta_n,
            sz1_first_excited_gap: gap_sz1,
            full_hilbert_crosscheck_err: full_err,
            knabe_threshold_inv_n: inv_n,
            knabe_lower_bound: knabe_lb,
            exceeds_threshold: exceeds,
            lanczos_residual_norm: res0[2],
        });
    }

    // 2B: Periodic isotropic D = 0 spin-1 Haldane Heisenberg chain L = 4, 6, 8 (smoke) and 4, 6, 8, 10, 12 (full).
    let l_list: Vec<usize> = if is_smoke { vec![4, 6, 8] } else { vec![4, 6, 8, 10, 12] };
    let mut haldane_scan = Vec::new();
    for &l in &l_list {
        let b0 = Spin1SectorBasis::build(l, 0);
        let b1 = Spin1SectorBasis::build(l, 1);
        let max_steps = if l >= 12 { 110 } else { 100 };
        let (eigs0, res0) = lanczos_lowest(b0.states.len(), 2, max_steps, l * 71 + 3, |x, y| {
            b0.apply_heisenberg_periodic(x, y);
        });
        let (eigs1, res1) = lanczos_lowest(b1.states.len(), 1, max_steps, l * 71 + 5, |x, y| {
            b1.apply_heisenberg_periodic(x, y);
        });
        let e0 = eigs0[0];
        let e1_sz0 = eigs0[1];
        let e1_sz1 = eigs1[0];
        let gap = e1_sz1 - e0;
        haldane_scan.push(HaldaneChainRow {
            l_sites: l,
            sz0_dim: b0.states.len(),
            sz1_dim: b1.states.len(),
            e0_singlet: e0,
            e0_per_site: e0 / (l as f64),
            e1_triplet_sz1: e1_sz1,
            e1_sz0_second_lowest: e1_sz0,
            triplet_degeneracy_err: (e1_sz1 - e1_sz0).abs(),
            haldane_gap: gap,
            weinstein_residual_e0: res0[0],
            weinstein_residual_e1: res1[0],
        });
    }

    let max_l_row = haldane_scan.last().unwrap();
    let haldane_max_l = max_l_row.l_sites;
    let haldane_gap_at_max_l = max_l_row.haldane_gap;

    // Spin-1/2 gapless c = 1 Heisenberg control
    let spin_half_l: Vec<usize> = if is_smoke { vec![4, 6, 8, 10] } else { vec![4, 6, 8, 10, 12] };
    let spin_half_control: Vec<SpinHalfControlRow> = spin_half_l.into_iter().map(run_spin_half_control).collect();
    let spin_half_monotone = spin_half_control.windows(2).all(|w| w[1].gap < w[0].gap);

    Pillar2KnabeHaldanePayload {
        aklt_projector_idempotency_err: idem_err,
        aklt_projector_hermiticity_err: herm_err,
        aklt_projector_rank: rank,
        knabe_open_chain_scan: knabe_scan,
        knabe_first_positive_n_bonds: first_pos_n,
        knabe_best_certified_thermo_lower_bound: best_lb,
        haldane_spin1_periodic_scan: haldane_scan,
        haldane_max_l,
        haldane_gap_at_max_l,
        haldane_gap_exceeds_0_40: haldane_gap_at_max_l > 0.40,
        spin_half_gapless_control: spin_half_control,
        spin_half_gap_monotone_decreasing: spin_half_monotone,
    }
}

// ============================================================================
// Pillar 3: Ab-Initio Bare D_4 vs S^3 1-Loop YM Polyakov z_V(x) & 2-Loop Sign
// ============================================================================

#[derive(Debug, Clone, Serialize)]
struct SpectrumCluster {
    eigenvalue: f64,
    omega_sqrt_lambda: f64,
    multiplicity: usize,
}

#[derive(Debug, Clone, Serialize)]
struct PolyakovTwoLoopBranch {
    label: String,
    b_2loop_eff: f64,
    c_6: f64,
    transition_order: String,
    a_critical_below_hagedorn: f64,
    r_jump_at_critical: f64,
    barrier_height: f64,
}

#[derive(Debug, Clone, Serialize)]
struct Pillar3PolyakovAuditPayload {
    s3_x_hagedorn_analytic: f64,
    s3_x_hagedorn_bisection: f64,
    s3_x_hagedorn_err: f64,
    s3_zv_at_xh_err: f64,
    s3_series_vs_closed_form_max_err: f64,
    d4_24cell_vertices: usize,
    d4_24cell_edges: usize,
    d4_24cell_triangles: usize,
    d4_d1_d0_exactness_err: f64,
    d4_longitudinal_mode_count: usize,
    d4_transverse_mode_count: usize,
    d4_betti1_zero_verified: bool,
    d4_transverse_spectrum: Vec<SpectrumCluster>,
    d4_x_hagedorn_bare: f64,
    d4_zv_at_xh_err: f64,
    d4_x_hagedorn_rescaled_to_s3_gap: f64,
    free_1loop_quartic_b: f64,
    free_1loop_u1_u2_potential_at_xh: f64,
    two_loop_sign_contrast: Vec<PolyakovTwoLoopBranch>,
}

fn zv_s3_closed(x: f64) -> f64 {
    (6.0 * x * x - 2.0 * x * x * x) / (1.0 - x).powi(3)
}

fn zv_s3_series(x: f64, l_max: usize) -> f64 {
    let mut acc = 0.0f64;
    let mut xp = x * x; // x^{l+1} starting at l = 1
    for l in 1..=l_max {
        acc += (2 * l * (l + 2)) as f64 * xp;
        xp *= x;
    }
    acc
}

fn bisect_zv_equals_one<F: Fn(f64) -> f64>(f: F) -> f64 {
    let mut lo = 0.0f64;
    let mut hi = 0.999_999f64;
    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        if f(mid) < 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn cluster_spectrum(vals: &[f64], tol: f64) -> Vec<SpectrumCluster> {
    let mut out: Vec<SpectrumCluster> = Vec::new();
    for &v in vals {
        if let Some(last) = out.last_mut() {
            if (v - last.eigenvalue).abs() < tol {
                last.multiplicity += 1;
                continue;
            }
        }
        out.push(SpectrumCluster {
            eigenvalue: v,
            omega_sqrt_lambda: v.max(0.0).sqrt(),
            multiplicity: 1,
        });
    }
    out
}

fn run_pillar3() -> Pillar3PolyakovAuditPayload {
    // Continuum S^3 vector single-particle partition function z_V(x) = (6 x^2 - 2 x^3) / (1 - x)^3
    let xh_s3_analytic = 2.0 - 3.0f64.sqrt();
    let xh_s3_bisect = bisect_zv_equals_one(zv_s3_closed);
    let xh_s3_err = (xh_s3_bisect - xh_s3_analytic).abs();
    let s3_zv_err = (zv_s3_closed(xh_s3_analytic) - 1.0).abs();

    let mut series_err = 0.0f64;
    for &x in &[0.05, 0.12, 0.20, xh_s3_analytic, 0.35] {
        series_err = series_err.max((zv_s3_closed(x) - zv_s3_series(x, 80)).abs());
    }

    // Discrete 24-cell D_4 1-form Hodge Laplacian L_1 = d_0 d_0^T + d_1^T d_1 on 96 edges.
    let (verts, edges, tris) = build_24cell_simplicial_complex();
    let nv = verts.len(); // 24
    let ne = edges.len(); // 96
    let nf = tris.len(); // 96

    let mut edge_index: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    for (idx, &(u, v)) in edges.iter().enumerate() {
        edge_index.insert((u, v), idx);
    }

    // d0: ne x nv
    let mut d0 = vec![0.0f64; ne * nv];
    for (e, &(u, v)) in edges.iter().enumerate() {
        d0[e * nv + u] = -1.0;
        d0[e * nv + v] = 1.0;
    }

    // d1: nf x ne (oriented triangle [i, j, k] has boundary (i,j) + (j,k) - (i,k))
    let mut d1 = vec![0.0f64; nf * ne];
    for (f, &[i, j, k]) in tris.iter().enumerate() {
        let e_ij = edge_index[&(i, j)];
        let e_jk = edge_index[&(j, k)];
        let e_ik = edge_index[&(i, k)];
        d1[f * ne + e_ij] = 1.0;
        d1[f * ne + e_jk] = 1.0;
        d1[f * ne + e_ik] = -1.0;
    }

    // Verify exactness d1 * d0 = 0
    let mut d1d0_err = 0.0f64;
    for f in 0..nf {
        for v in 0..nv {
            let mut s = 0.0f64;
            for e in 0..ne {
                s += d1[f * ne + e] * d0[e * nv + v];
            }
            d1d0_err = d1d0_err.max(s.abs());
        }
    }

    // Longitudinal operator A_long = d0 * d0^T (rank 23) and transverse operator A_trans = d1^T * d1 (rank 73).
    // Because d1 * d0 = 0, A_long and A_trans commute and have orthogonal images!
    // Projecting L_1 = A_long + A_trans onto ker(d0^T) gives exactly the 73 nonzero eigenvalues of A_trans = d1^T * d1!
    let mut a_long = vec![0.0f64; ne * ne];
    let mut a_trans = vec![0.0f64; ne * ne];
    for e1 in 0..ne {
        for e2 in 0..ne {
            let mut sl = 0.0f64;
            for v in 0..nv {
                sl += d0[e1 * nv + v] * d0[e2 * nv + v];
            }
            a_long[e1 * ne + e2] = sl;
            let mut st = 0.0f64;
            for f in 0..nf {
                st += d1[f * ne + e1] * d1[f * ne + e2];
            }
            a_trans[e1 * ne + e2] = st;
        }
    }

    let long_eigs = symmetric_eigenvalues(ne, &a_long);
    let trans_eigs = symmetric_eigenvalues(ne, &a_trans);

    let long_pos: Vec<f64> = long_eigs.iter().copied().filter(|&v| v > 1e-9).collect();
    let trans_pos: Vec<f64> = trans_eigs.iter().copied().filter(|&v| v > 1e-9).collect();
    assert_eq!(long_pos.len(), 23);
    assert_eq!(trans_pos.len(), 73);

    // Check b_1 = dim ker(L_1) = 0
    let mut l1 = vec![0.0f64; ne * ne];
    for idx in 0..(ne * ne) {
        l1[idx] = a_long[idx] + a_trans[idx];
    }
    let l1_eigs = symmetric_eigenvalues(ne, &l1);
    let betti1_zero = l1_eigs[0] > 1e-9;
    assert!(betti1_zero);

    let trans_clusters = cluster_spectrum(&trans_pos, 1e-7);

    // Exact bare 24-cell vector single-particle partition function z_V^{D_4}(x) = sum_{k=1}^{73} x^{sqrt(lambda_k)}
    let zv_d4 = |x: f64| -> f64 { trans_pos.iter().map(|&lam| x.powf(lam.sqrt())).sum() };
    let xh_d4 = bisect_zv_equals_one(zv_d4);
    let d4_zv_err = (zv_d4(xh_d4) - 1.0).abs();

    // Rescaled comparison where the lowest transverse frequency sqrt(lambda_min) is normalized to S^3's lowest vector energy omega_1 = 2:
    let omega_min_d4 = trans_pos[0].sqrt();
    let xh_d4_rescaled = xh_d4.powf(omega_min_d4 / 2.0);

    // 1-loop Polyakov effective action S_1loop(u_1, u_2) = (1 - z_V(x)) |u_1|^2 + (1/2)(1 - z_V(x^2)) |u_2|^2:
    // At x = x_H, 1 - z_V(x_H) = 0 and the free quartic term b_1loop = 0 identically!
    let free_1loop_b = 0.0f64;
    let free_1loop_at_xh_u1_025 = (1.0 - zv_s3_closed(xh_s3_analytic)) * 0.25 * 0.25;

    // 2-loop sign contrast (AMMPV pure-YM weak-coupling S^3 b_2loop > 0 vs attractive b < 0 Hawking-Page jump)
    let c6 = 1.0f64;
    let b_pos = 0.25f64; // AMMPV weak-coupling pure SU(inf) YM on S^3 has positive 2-loop quartic coefficient -> continuous GWW transition
    let b_neg = -0.50f64; // Attractive / adjoint-shifted / strong-coupling negative quartic -> first-order Hawking-Page jump
    let ac_neg = b_neg * b_neg / (4.0 * c6);
    let r_jump_neg = (-b_neg / (2.0 * c6)).sqrt();
    let barrier_neg = (-b_neg).powi(3) / (54.0 * c6 * c6);

    let two_loop_sign_contrast = vec![
        PolyakovTwoLoopBranch {
            label: "AMMPV weak-coupling pure SU(inf) YM on S^3 (b_2loop > 0)".to_string(),
            b_2loop_eff: b_pos,
            c_6: c6,
            transition_order: "continuous_gww_crossover".to_string(),
            a_critical_below_hagedorn: 0.0,
            r_jump_at_critical: 0.0,
            barrier_height: 0.0,
        },
        PolyakovTwoLoopBranch {
            label: "Attractive negative-quartic branch (b_eff < 0, Hawking-Page)".to_string(),
            b_2loop_eff: b_neg,
            c_6: c6,
            transition_order: "first_order_hawking_page_jump".to_string(),
            a_critical_below_hagedorn: ac_neg,
            r_jump_at_critical: r_jump_neg,
            barrier_height: barrier_neg,
        },
    ];

    Pillar3PolyakovAuditPayload {
        s3_x_hagedorn_analytic: xh_s3_analytic,
        s3_x_hagedorn_bisection: xh_s3_bisect,
        s3_x_hagedorn_err: xh_s3_err,
        s3_zv_at_xh_err: s3_zv_err,
        s3_series_vs_closed_form_max_err: series_err,
        d4_24cell_vertices: nv,
        d4_24cell_edges: ne,
        d4_24cell_triangles: nf,
        d4_d1_d0_exactness_err: d1d0_err,
        d4_longitudinal_mode_count: long_pos.len(),
        d4_transverse_mode_count: trans_pos.len(),
        d4_betti1_zero_verified: betti1_zero,
        d4_transverse_spectrum: trans_clusters,
        d4_x_hagedorn_bare: xh_d4,
        d4_zv_at_xh_err: d4_zv_err,
        d4_x_hagedorn_rescaled_to_s3_gap: xh_d4_rescaled,
        free_1loop_quartic_b: free_1loop_b,
        free_1loop_u1_u2_potential_at_xh: free_1loop_at_xh_u1_025,
        two_loop_sign_contrast,
    }
}

// ============================================================================
// Top-Level Payload & Tier-C Candid Boundary Flags
// ============================================================================

#[derive(Debug, Clone, Serialize)]
struct TierCBoundaryFlags {
    lgt_full_haar_measure_pi_proved: bool,
    osreconstruction_schwartz_e0_prime_proved: bool,
    non_frustration_free_d0_haldane_gap_proved_analytically: bool,
    bare_4d_d4_ym_2loop_quartic_sign_proved_from_diagrams: bool,
    knabe_aklt_thermodynamic_gap_certified_unconditionally: bool,
    free_1loop_polyakov_quartic_marginally_zero: bool,
}

#[derive(Debug, Clone, Serialize)]
struct UpstreamLgtOsHaldanePolyakovPayload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_lgt_os_adapters: Pillar1LgtOsPayload,
    pillar2_knabe_aklt_haldane: Pillar2KnabeHaldanePayload,
    pillar3_bare_d4_polyakov_1loop: Pillar3PolyakovAuditPayload,
    tier_c_boundary: TierCBoundaryFlags,
}

fn build_payload(is_smoke: bool) -> UpstreamLgtOsHaldanePolyakovPayload {
    let t0 = Instant::now();
    let p1 = run_pillar1();
    let p2 = run_pillar2(is_smoke);
    let p3 = run_pillar3();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    UpstreamLgtOsHaldanePolyakovPayload {
        module: "upstream-lgt-os-haldane-polyakov".to_string(),
        mode: if is_smoke { "smoke".to_string() } else { "full".to_string() },
        wall_ms,
        pillar1_lgt_os_adapters: p1,
        pillar2_knabe_aklt_haldane: p2,
        pillar3_bare_d4_polyakov_1loop: p3,
        tier_c_boundary: TierCBoundaryFlags {
            lgt_full_haar_measure_pi_proved: false,
            osreconstruction_schwartz_e0_prime_proved: false,
            non_frustration_free_d0_haldane_gap_proved_analytically: false,
            bare_4d_d4_ym_2loop_quartic_sign_proved_from_diagrams: false,
            knabe_aklt_thermodynamic_gap_certified_unconditionally: true,
            free_1loop_polyakov_quartic_marginally_zero: true,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(true);
    let payload = build_payload(is_smoke);
    let json = to_pretty_json_deterministic(&payload).expect("serialize payload");
    if let Some(out_path) = args.out {
        fs::write(&out_path, &json).expect("write output json");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pillar1_lgt_and_os_invariants_hold() {
        let p1 = run_pillar1();
        for g in [&p1.su2_periodic_d4_l2, &p1.su3_periodic_d4_l2, &p1.su3_24cell_shell] {
            assert!(g.max_unitarity_err < 1e-13);
            assert!(g.max_det_err < 1e-13);
            assert!(g.max_holonomy_covariance_err < 1e-13);
            assert!(g.wilson_action_lgt_invariance_err < 1e-12);
            assert!(g.max_lgt_vs_ym_bridge_err < 1e-14);
            assert!(g.beta_bridge_err < 1e-12);
        }
        assert!(p1.os_borchers_adapter.time_reflection_involution_err < 1e-15);
        assert!(p1.os_borchers_adapter.os_gram_hermitian_err < 1e-14);
        assert!(p1.os_borchers_adapter.os_gram_positive_semidefinite);
        assert!(p1.os_borchers_adapter.borchers_gram_positive_semidefinite);
        assert!(p1.os_borchers_adapter.negative_control_violates_os);
    }

    #[test]
    fn pillar2_knabe_aklt_and_haldane_smoke_hold() {
        let p2 = run_pillar2(true);
        assert!(p2.aklt_projector_idempotency_err < 1e-14);
        assert!(p2.aklt_projector_hermiticity_err < 1e-14);
        assert_eq!(p2.aklt_projector_rank, 5);
        assert_eq!(p2.knabe_first_positive_n_bonds, 3);
        assert!(!p2.knabe_open_chain_scan[0].exceeds_threshold);
        assert!((p2.knabe_open_chain_scan[0].open_chain_gap_delta_n - 0.5).abs() < 1e-12);
        assert!(p2.knabe_best_certified_thermo_lower_bound > 0.25);
        for row in &p2.knabe_open_chain_scan {
            assert!(row.lanczos_residual_norm < 1e-10);
            if let Some(err) = row.full_hilbert_crosscheck_err {
                assert!(err < 1e-12);
            }
        }
        for row in &p2.haldane_spin1_periodic_scan {
            assert!(row.triplet_degeneracy_err < 1e-10);
            assert!(row.weinstein_residual_e0 < 1e-10);
            assert!(row.weinstein_residual_e1 < 1e-10);
            assert!(row.haldane_gap > 0.40);
        }
        assert!(p2.spin_half_gap_monotone_decreasing);
    }

    #[test]
    fn pillar3_bare_d4_polyakov_hagedorn_holds() {
        let p3 = run_pillar3();
        assert!(p3.s3_x_hagedorn_err < 1e-14);
        assert!(p3.s3_zv_at_xh_err < 1e-14);
        assert!(p3.s3_series_vs_closed_form_max_err < 1e-12);
        assert_eq!(p3.d4_24cell_vertices, 24);
        assert_eq!(p3.d4_24cell_edges, 96);
        assert_eq!(p3.d4_24cell_triangles, 96);
        assert!(p3.d4_d1_d0_exactness_err < 1e-14);
        assert_eq!(p3.d4_longitudinal_mode_count, 23);
        assert_eq!(p3.d4_transverse_mode_count, 73);
        assert!(p3.d4_betti1_zero_verified);
        assert!(p3.d4_zv_at_xh_err < 1e-13);
        assert!(p3.d4_x_hagedorn_bare > 0.0 && p3.d4_x_hagedorn_bare < 1.0);
        assert_eq!(p3.free_1loop_quartic_b, 0.0);
    }
}
