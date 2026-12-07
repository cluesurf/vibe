use crate::gf3_core::{
    compute_edge_disjoint_schedule, compute_hemisphere_edge_disjoint_schedule,
    decode_meta_serial_bp_osd2, greedy_peel_gf3_residual, run_gf3_serial_bp, wilson_ci95, DetRng,
    EdgeDisjointSchedule, GF3SparseParity, MetaBpWorkspace, OrientedMetaGraph, SerialBpWorkspace,
};
use std::collections::{HashMap, HashSet, VecDeque};
use std::thread;

pub const D4_POS_ROOTS: [[i32; 4]; 12] = [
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

fn d4_roots() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    for i in 0..12 {
        out[i] = D4_POS_ROOTS[i];
        out[i + 12] = [
            -D4_POS_ROOTS[i][0],
            -D4_POS_ROOTS[i][1],
            -D4_POS_ROOTS[i][2],
            -D4_POS_ROOTS[i][3],
        ];
    }
    out
}

#[inline]
fn dot4(u: [i32; 4], v: [i32; 4]) -> i32 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

#[inline]
fn x_to_d4_basis(x: [i32; 4]) -> [i32; 4] {
    let [x0, x1, x2, x3] = x;
    let n3 = x3;
    let n2 = x2 - x3;
    let n0 = (x0 + x1 - x2 + x3) / 2;
    let n1 = (x0 - x1 + x2 - x3) / 2;
    [n0, n1, n2, n3]
}

#[inline]
fn d4_basis_to_x(n: [i32; 4]) -> [i32; 4] {
    let [n0, n1, n2, n3] = n;
    [n0 + n1, n0 - n1 + n2, n2 + n3, n3]
}

#[inline]
fn mod3_i32(x: i32) -> u8 {
    x.rem_euclid(3) as u8
}

#[inline]
fn mod_pos(x: i32, m: usize) -> usize {
    x.rem_euclid(m as i32) as usize
}

fn signed_tri_hit_2d(
    qx: f64,
    qy: f64,
    ax: f64,
    ay: f64,
    bx: f64,
    by: f64,
    cx: f64,
    cy: f64,
) -> i32 {
    let area2 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if area2.abs() < 1e-9 {
        return 0;
    }
    let c1 = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
    let c2 = (cx - bx) * (qy - by) - (cy - by) * (qx - bx);
    let c3 = (ax - cx) * (qy - cy) - (ay - cy) * (qx - cx);
    if area2 > 0.0 {
        if c1 > 0.0 && c2 > 0.0 && c3 > 0.0 { 1 } else { 0 }
    } else if c1 < 0.0 && c2 < 0.0 && c3 < 0.0 {
        -1
    } else {
        0
    }
}

fn solve_small_gf3_linear(
    n_rows: usize,
    n_cols: usize,
    rows: &[Vec<(usize, u8)>],
    rhs: &[u8],
) -> Option<Vec<u8>> {
    let mut mat = vec![vec![0u8; n_cols + 1]; n_rows];
    for r in 0..n_rows {
        for &(c, v) in &rows[r] {
            mat[r][c] = (mat[r][c] + v) % 3;
        }
        mat[r][n_cols] = rhs[r] % 3;
    }
    let mut piv_col = vec![None; n_rows];
    let mut r_cur = 0usize;
    for c in 0..n_cols {
        let mut found = None;
        for r in r_cur..n_rows {
            if mat[r][c] != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(pr) = found else {
            continue;
        };
        mat.swap(r_cur, pr);
        let inv = mat[r_cur][c];
        for j in c..=n_cols {
            mat[r_cur][j] = (mat[r_cur][j] * inv) % 3;
        }
        for r in 0..n_rows {
            if r == r_cur {
                continue;
            }
            let f = mat[r][c];
            if f != 0 {
                let nf = (3 - f) % 3;
                for j in c..=n_cols {
                    mat[r][j] = (mat[r][j] + nf * mat[r_cur][j]) % 3;
                }
            }
        }
        piv_col[r_cur] = Some(c);
        r_cur += 1;
        if r_cur == n_rows {
            break;
        }
    }
    for r in r_cur..n_rows {
        if mat[r][n_cols] != 0 {
            return None;
        }
    }
    let mut x = vec![0u8; n_cols];
    for r in 0..r_cur {
        if let Some(c) = piv_col[r] {
            x[c] = mat[r][n_cols];
        }
    }
    Some(x)
}

fn rank_and_det_6x6_f3(mut m: [[u8; 6]; 6]) -> (usize, u8) {
    let mut det = 1u8;
    let mut rank = 0usize;
    for c in 0..6 {
        let mut piv = None;
        for r in rank..6 {
            if m[r][c] != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(pr) = piv else {
            return (rank, 0);
        };
        if pr != rank {
            m.swap(rank, pr);
            det = (2 * det) % 3;
        }
        let v = m[rank][c];
        det = (det * v) % 3;
        let inv = v;
        for j in c..6 {
            m[rank][j] = (m[rank][j] * inv) % 3;
        }
        for r in (rank + 1)..6 {
            let f = m[r][c];
            if f != 0 {
                let nf = (3 - f) % 3;
                for j in c..6 {
                    m[r][j] = (m[r][j] + nf * m[rank][j]) % 3;
                }
            }
        }
        rank += 1;
    }
    (rank, det)
}

pub fn decode_triangles_peierls(
    n_checks: usize,
    n_faces: usize,
    face_checks: &[[usize; 3]],
    face_signs: &[[u8; 3]],
    check_to_faces: &[Vec<(usize, u8)>],
    l_side: usize,
    s_in: &[u8],
    e_hat: &mut [u8],
) {
    e_hat.fill(0);
    let mut s = s_in.to_vec();
    let max_passes = 2 * l_side + 6;
    for _pass in 0..max_passes {
        let mut changed = 0usize;
        for f in 0..n_faces {
            let [e0, e1, e2] = face_checks[f];
            let s0 = s[e0];
            let s1 = s[e1];
            let s2 = s[e2];
            let v0 = (s0 != 0) as u8 + (s1 != 0) as u8 + (s2 != 0) as u8;
            if v0 < 2 {
                continue;
            }
            let [c0, c1, c2] = face_signs[f];
            let n01 = (s0 + 2 * c0) % 3;
            let n11 = (s1 + 2 * c1) % 3;
            let n21 = (s2 + 2 * c2) % 3;
            let v1 = (n01 != 0) as u8 + (n11 != 0) as u8 + (n21 != 0) as u8;
            let n02 = (s0 + c0) % 3;
            let n12 = (s1 + c1) % 3;
            let n22 = (s2 + c2) % 3;
            let v2 = (n02 != 0) as u8 + (n12 != 0) as u8 + (n22 != 0) as u8;
            if v1 < v0 && v1 <= v2 {
                e_hat[f] = (e_hat[f] + 1) % 3;
                s[e0] = n01;
                s[e1] = n11;
                s[e2] = n21;
                changed += 1;
            } else if v2 < v0 {
                e_hat[f] = (e_hat[f] + 2) % 3;
                s[e0] = n02;
                s[e1] = n12;
                s[e2] = n22;
                changed += 1;
            }
        }
        if changed == 0 {
            break;
        }
    }

    let rem: usize = s.iter().filter(|&&x| x != 0).count();
    if rem > 0 && rem <= 96 {
        for _pass in 0..3 {
            let mut improved = false;
            for e in 0..n_checks {
                if s[e] == 0 {
                    continue;
                }
                let mut done = false;
                for &(f1, s1) in &check_to_faces[e] {
                    let delta1 = (s[e] * s1) % 3;
                    let [a0, a1, a2] = face_checks[f1];
                    let [c0, c1, c2] = face_signs[f1];
                    let (old0, old1, old2) = (s[a0], s[a1], s[a2]);
                    let mul = (3 - delta1) % 3;
                    s[a0] = (old0 + mul * c0) % 3;
                    s[a1] = (old1 + mul * c1) % 3;
                    s[a2] = (old2 + mul * c2) % 3;
                    let before1 = (old0 != 0) as i32 + (old1 != 0) as i32 + (old2 != 0) as i32;
                    let after1 = (s[a0] != 0) as i32 + (s[a1] != 0) as i32 + (s[a2] != 0) as i32;
                    let step1_delta = after1 - before1;

                    let mut best_f2: Option<usize> = None;
                    let mut best_d2 = 0u8;
                    let mut best_net = 0i32;
                    for ae in [a0, a1, a2] {
                        if s[ae] == 0 {
                            continue;
                        }
                        for &(f2, _) in &check_to_faces[ae] {
                            if f2 == f1 {
                                continue;
                            }
                            let [b0, b1, b2] = face_checks[f2];
                            let vb0 = (s[b0] != 0) as i32 + (s[b1] != 0) as i32 + (s[b2] != 0) as i32;
                            if vb0 < 2 {
                                continue;
                            }
                            let [d0, d1, d2] = face_signs[f2];
                            for cand_d in [1u8, 2u8] {
                                let m2 = (3 - cand_d) % 3;
                                let nb0 = (s[b0] + m2 * d0) % 3;
                                let nb1 = (s[b1] + m2 * d1) % 3;
                                let nb2 = (s[b2] + m2 * d2) % 3;
                                let vb1 =
                                    (nb0 != 0) as i32 + (nb1 != 0) as i32 + (nb2 != 0) as i32;
                                let net = step1_delta + (vb1 - vb0);
                                if net < best_net {
                                    best_net = net;
                                    best_f2 = Some(f2);
                                    best_d2 = cand_d;
                                }
                            }
                        }
                    }
                    if let Some(f2) = best_f2 {
                        e_hat[f1] = (e_hat[f1] + delta1) % 3;
                        e_hat[f2] = (e_hat[f2] + best_d2) % 3;
                        let m2 = (3 - best_d2) % 3;
                        for j in 0..3 {
                            let ed = face_checks[f2][j];
                            s[ed] = (s[ed] + m2 * face_signs[f2][j]) % 3;
                        }
                        improved = true;
                        done = true;
                        break;
                    } else {
                        s[a0] = old0;
                        s[a1] = old1;
                        s[a2] = old2;
                    }
                }
                if done {
                    break;
                }
            }
            if !improved {
                break;
            }
        }
    }
}

#[allow(dead_code)]
pub struct D4ComplexUpgraded {
    pub l: usize,
    pub n_verts: usize,
    pub n_edges: usize,
    pub n_faces: usize,
    pub n_tets: usize,
    pub n_cells4: usize,

    pub mx_graph: OrientedMetaGraph,
    pub mz_graph: OrientedMetaGraph,
    pub hx_sparse: GF3SparseParity,
    pub hz_sparse: GF3SparseParity,

    pub face_edges: Vec<[usize; 3]>,
    pub face_signs: Vec<[u8; 3]>,
    pub edge_to_faces_raw: Vec<Vec<(usize, u8)>>, // baseline arbitrary face_id order
    pub edge_to_faces_opt: Vec<Vec<(usize, u8)>>, // contiguous-hemisphere hook-minimizing order!
    pub edge_link_tets: Vec<Vec<usize>>,

    pub tet_faces: Vec<[usize; 4]>,
    pub tet_signs: Vec<[u8; 4]>,
    pub tet_edges6: Vec<Vec<usize>>, // exact 6 primal edges on boundary of each tetrahedron!
    pub face_tets: Vec<[usize; 3]>,
    pub face_tet_signs: Vec<[u8; 3]>,
    pub tet_to_faces: Vec<Vec<(usize, u8)>>,

    pub tet_disp_2x: Vec<[i32; 4]>,
    pub cell4_tets: Vec<[usize; 16]>,
    pub cell4_signs: Vec<[u8; 16]>,

    pub dual_sheets: [Vec<(usize, u8)>; 6],
    pub primal_cycles: [Vec<(usize, u8)>; 6],
    pub pairing_rank_f3: usize,
    pub pairing_det_f3: u8,

    // Schedule audit metrics & genuine Konig layer schedules (all L including L=5)
    pub sched_x_raw: EdgeDisjointSchedule,
    pub sched_x_opt: EdgeDisjointSchedule,
    pub sched_z: EdgeDisjointSchedule,
    pub hx_sched_layers: usize,
    pub hz_sched_layers: usize,
    pub sched_collisions: usize,
    pub raw_max_midhook_dual_wt: usize,
    pub opt_max_midhook_dual_wt: usize,

    // Fast lookup tables for primal radial shell-peeling closer
    tri_lookup: Vec<i32>,
    opp_root: [usize; 24],
    root_adj: [u32; 24],
    v_adj_edge_root: Vec<usize>,
    v_adj_vert_root: Vec<usize>,
}

impl D4ComplexUpgraded {
    pub fn build(l: usize) -> Self {
        assert!(l >= 2);
        let roots = d4_roots();
        let mut root_map: HashMap<[i32; 4], usize> = HashMap::new();
        for (i, &r) in roots.iter().enumerate() {
            root_map.insert(r, i);
        }
        let mut roots_n = [[0i32; 4]; 24];
        for i in 0..24 {
            roots_n[i] = x_to_d4_basis(roots[i]);
        }

        let n_verts = l * l * l * l;
        let encode_v = |n0: i32, n1: i32, n2: i32, n3: i32| -> usize {
            let a0 = mod_pos(n0, l);
            let a1 = mod_pos(n1, l);
            let a2 = mod_pos(n2, l);
            let a3 = mod_pos(n3, l);
            ((a0 * l + a1) * l + a2) * l + a3
        };
        let decode_v = |mut id: usize| -> [i32; 4] {
            let a3 = (id % l) as i32;
            id /= l;
            let a2 = (id % l) as i32;
            id /= l;
            let a1 = (id % l) as i32;
            id /= l;
            let a0 = id as i32;
            [a0, a1, a2, a3]
        };

        let n_edges = 12 * n_verts;
        let mut mx_edges = Vec::with_capacity(n_edges);
        let mut v_adj_edge_root = vec![0usize; 24 * n_verts];
        let mut v_adj_vert_root = vec![0usize; 24 * n_verts];
        for u in 0..n_verts {
            let cu = decode_v(u);
            for r in 0..12 {
                let d = roots_n[r];
                let v = encode_v(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]);
                let eid = 12 * u + r;
                mx_edges.push((u, v));
                v_adj_edge_root[24 * u + r] = eid;
                v_adj_vert_root[24 * u + r] = v;
                v_adj_edge_root[24 * v + (r + 12)] = eid;
                v_adj_vert_root[24 * v + (r + 12)] = u;
            }
        }
        let mx_graph = OrientedMetaGraph::from_edges(n_verts, &mx_edges);

        let mut tri_pairs = Vec::new();
        for r1 in 0..24 {
            for r2 in (r1 + 1)..24 {
                if dot4(roots[r1], roots[r2]) == 1 {
                    tri_pairs.push((r1, r2));
                }
            }
        }
        let mut tet_triples = Vec::new();
        for r1 in 0..24 {
            for r2 in (r1 + 1)..24 {
                if dot4(roots[r1], roots[r2]) != 1 {
                    continue;
                }
                for r3 in (r2 + 1)..24 {
                    if dot4(roots[r1], roots[r3]) == 1 && dot4(roots[r2], roots[r3]) == 1 {
                        tet_triples.push((r1, r2, r3));
                    }
                }
            }
        }

        let get_edge_along_root = |u: usize, r: usize| -> (usize, u8) {
            if r < 12 {
                (12 * u + r, 1)
            } else {
                let d = roots_n[r];
                let cu = decode_v(u);
                let v = encode_v(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]);
                (12 * v + (r - 12), 2)
            }
        };

        let tri_edge_boundary = |u: usize, r1: usize, r2: usize| {
            let cu = decode_v(u);
            let d1 = roots_n[r1];
            let d2 = roots_n[r2];
            let p1 = [cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]];
            let p2 = [cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]];
            let v1 = encode_v(p1[0], p1[1], p1[2], p1[3]);
            let r12 = root_map[&[
                roots[r2][0] - roots[r1][0],
                roots[r2][1] - roots[r1][1],
                roots[r2][2] - roots[r1][2],
                roots[r2][3] - roots[r1][3],
            ]];
            let (e01, s01) = get_edge_along_root(u, r1);
            let (e12, s12) = get_edge_along_root(v1, r12);
            let (e02, s02) = get_edge_along_root(u, r2);
            let s02_neg = if s02 == 1 { 2 } else { 1 };
            let mut key = [e01, e12, e02];
            key.sort_unstable();
            (key, [e01, e12, e02], [s01, s12, s02_neg], cu, p1, p2)
        };

        let planes: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
        let mut face_by_key: HashMap<[usize; 3], (usize, [usize; 3], [u8; 3])> = HashMap::new();
        let mut face_edges = Vec::with_capacity(32 * n_verts);
        let mut face_signs = Vec::with_capacity(32 * n_verts);
        let mut dual_sheets: [Vec<(usize, u8)>; 6] = std::array::from_fn(|_| Vec::new());

        for u in 0..n_verts {
            for &(r1, r2) in &tri_pairs {
                let (key, es, ss, p0, p1, p2) = tri_edge_boundary(u, r1, r2);
                if face_by_key.contains_key(&key) {
                    continue;
                }
                let fid = face_edges.len();
                face_by_key.insert(key, (fid, es, ss));
                face_edges.push(es);
                face_signs.push(ss);

                for (pi, &(a, b)) in planes.iter().enumerate() {
                    let min_a = p0[a].min(p1[a]).min(p2[a]);
                    let max_a = p0[a].max(p1[a]).max(p2[a]);
                    let min_b = p0[b].min(p1[b]).min(p2[b]);
                    let max_b = p0[b].max(p1[b]).max(p2[b]);
                    let ka_lo = min_a.div_euclid(l as i32);
                    let ka_hi = max_a.div_euclid(l as i32);
                    let kb_lo = min_b.div_euclid(l as i32);
                    let kb_hi = max_b.div_euclid(l as i32);
                    let mut signed_sum = 0i32;
                    for ka in ka_lo..=ka_hi {
                        let qx = 0.37 + (ka as f64) * (l as f64);
                        for kb in kb_lo..=kb_hi {
                            let qy = 0.61 + (kb as f64) * (l as f64);
                            signed_sum += signed_tri_hit_2d(
                                qx,
                                qy,
                                p0[a] as f64,
                                p0[b] as f64,
                                p1[a] as f64,
                                p1[b] as f64,
                                p2[a] as f64,
                                p2[b] as f64,
                            );
                        }
                    }
                    let coeff = mod3_i32(signed_sum);
                    if coeff != 0 {
                        dual_sheets[pi].push((fid, coeff));
                    }
                }
            }
        }
        let n_faces = face_edges.len();
        assert_eq!(n_faces, 32 * n_verts);

        let match_face_sign = |u: usize, r_a: usize, r_b: usize| -> (usize, u8) {
            let (key, es, ss, _, _, _) = tri_edge_boundary(u, r_a, r_b);
            let &(fid, rec_e, rec_s) = &face_by_key[&key];
            let mut stored_s = 0u8;
            for j in 0..3 {
                if rec_e[j] == es[0] {
                    stored_s = rec_s[j];
                }
            }
            (fid, if stored_s == ss[0] { 1 } else { 2 })
        };

        let basis_x: [[i32; 4]; 4] = [
            d4_basis_to_x([1, 0, 0, 0]),
            d4_basis_to_x([0, 1, 0, 0]),
            d4_basis_to_x([0, 0, 1, 0]),
            d4_basis_to_x([0, 0, 0, 1]),
        ];
        let mut primal_cycles: [Vec<(usize, u8)>; 6] = std::array::from_fn(|_| Vec::new());
        for (pi, &(a, b)) in planes.iter().enumerate() {
            let ba = basis_x[a];
            let bb = basis_x[b];
            let dp = dot4(ba, bb);
            let mut acc = vec![0u8; n_faces];
            let mut add_oriented_tri = |v_n: [i32; 4], x_a: [i32; 4], x_b: [i32; 4], sgn: u8| {
                let u_id = encode_v(v_n[0], v_n[1], v_n[2], v_n[3]);
                let ra = root_map[&x_a];
                let rb = root_map[&x_b];
                let (fid, rel) = match_face_sign(u_id, ra, rb);
                acc[fid] = (acc[fid] + rel * sgn) % 3;
            };
            for ia in 0..(l as i32) {
                for ib in 0..(l as i32) {
                    let mut v0 = [0i32; 4];
                    v0[a] = ia;
                    v0[b] = ib;
                    if dp == 1 {
                        add_oriented_tri(v0, ba, bb, 1);
                        let mut va = v0;
                        va[a] += 1;
                        let diag = [bb[0] - ba[0], bb[1] - ba[1], bb[2] - ba[2], bb[3] - ba[3]];
                        add_oriented_tri(va, bb, diag, 1);
                    } else if dp == -1 {
                        let diag = [ba[0] + bb[0], ba[1] + bb[1], ba[2] + bb[2], ba[3] + bb[3]];
                        add_oriented_tri(v0, ba, diag, 1);
                        add_oriented_tri(v0, diag, bb, 1);
                    } else {
                        let m_x = roots
                            .iter()
                            .copied()
                            .find(|&r| dot4(r, ba) == 1 && dot4(r, bb) == 1)
                            .unwrap();
                        let m_minus_ba = [m_x[0] - ba[0], m_x[1] - ba[1], m_x[2] - ba[2], m_x[3] - ba[3]];
                        let m_minus_bb = [m_x[0] - bb[0], m_x[1] - bb[1], m_x[2] - bb[2], m_x[3] - bb[3]];
                        let mut va = v0;
                        va[a] += 1;
                        let mut vb = v0;
                        vb[b] += 1;
                        add_oriented_tri(v0, ba, m_x, 1);
                        add_oriented_tri(va, bb, m_minus_ba, 1);
                        add_oriented_tri(vb, m_minus_bb, ba, 1);
                        add_oriented_tri(v0, m_x, bb, 1);
                    }
                }
            }
            for f in 0..n_faces {
                if acc[f] != 0 {
                    primal_cycles[pi].push((f, acc[f]));
                }
            }
        }

        let mut pmat = [[0u8; 6]; 6];
        let mut mask = vec![0u8; n_faces];
        for q in 0..6 {
            for &(f, c) in &dual_sheets[q] {
                mask[f] = c;
            }
            for p in 0..6 {
                let mut s = 0u32;
                for &(f, c) in &primal_cycles[p] {
                    s += (c as u32) * (mask[f] as u32);
                }
                pmat[p][q] = (s % 3) as u8;
            }
            for &(f, _) in &dual_sheets[q] {
                mask[f] = 0;
            }
        }
        let (pairing_rank_f3, pairing_det_f3) = rank_and_det_6x6_f3(pmat);
        assert_eq!(pairing_rank_f3, 6);
        assert_ne!(pairing_det_f3, 0);

        let mut tet_by_key: HashMap<[usize; 4], (usize, [usize; 4], [u8; 4])> = HashMap::new();
        let mut tet_faces = Vec::with_capacity(24 * n_verts);
        let mut tet_signs = Vec::with_capacity(24 * n_verts);
        for u in 0..n_verts {
            let cu = decode_v(u);
            for &(r1, r2, r3) in &tet_triples {
                let d1 = roots_n[r1];
                let v1 = encode_v(cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]);
                let r12 = root_map[&[
                    roots[r2][0] - roots[r1][0],
                    roots[r2][1] - roots[r1][1],
                    roots[r2][2] - roots[r1][2],
                    roots[r2][3] - roots[r1][3],
                ]];
                let r13 = root_map[&[
                    roots[r3][0] - roots[r1][0],
                    roots[r3][1] - roots[r1][1],
                    roots[r3][2] - roots[r1][2],
                    roots[r3][3] - roots[r1][3],
                ]];
                let (f0, m0) = match_face_sign(v1, r12, r13);
                let (f1, m1) = match_face_sign(u, r2, r3);
                let (f2, m2) = match_face_sign(u, r1, r3);
                let (f3, m3) = match_face_sign(u, r1, r2);
                let mut key = [f0, f1, f2, f3];
                key.sort_unstable();
                if tet_by_key.contains_key(&key) {
                    continue;
                }
                let tid = tet_faces.len();
                let fs = [f0, f1, f2, f3];
                let ss = [m0, (2 * m1) % 3, m2, (2 * m3) % 3];
                tet_by_key.insert(key, (tid, fs, ss));
                tet_faces.push(fs);
                tet_signs.push(ss);
            }
        }
        let n_tets = tet_faces.len();
        assert_eq!(n_tets, 24 * n_verts);

        let cell4_specs: [([i32; 4], [[i32; 4]; 4]); 3] = [
            ([2, 0, 0, 0], [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]),
            ([1, 1, 1, 1], [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]]),
            ([1, 1, 1, -1], [[1, 1, 1, -1], [1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, 1, 1]]),
        ];
        let n_cells4 = 3 * n_verts;
        let mut cell4_tets = vec![[0usize; 16]; n_cells4];
        let mut cell4_signs = vec![[0u8; 16]; n_cells4];
        let mut tet_inc: Vec<Vec<(usize, u8, [i32; 4])>> = vec![Vec::new(); n_tets];

        for u in 0..n_verts {
            let cu = decode_v(u);
            for (ct, &(c2, axes2)) in cell4_specs.iter().enumerate() {
                let cid = 3 * u + ct;
                for mask_i in 0..16usize {
                    let s_vec = [
                        if (mask_i & 1) == 0 { 1i32 } else { -1 },
                        if (mask_i & 2) == 0 { 1i32 } else { -1 },
                        if (mask_i & 4) == 0 { 1i32 } else { -1 },
                        if (mask_i & 8) == 0 { 1i32 } else { -1 },
                    ];
                    let mut xs = [[0i32; 4]; 4];
                    let mut d4_vec = [0i32; 4];
                    for k in 0..4 {
                        for j in 0..4 {
                            xs[k][j] = (c2[j] + s_vec[k] * axes2[k][j]) / 2;
                            d4_vec[j] += s_vec[k] * axes2[k][j];
                        }
                    }
                    let n0 = x_to_d4_basis(xs[0]);
                    let v0 = encode_v(cu[0] + n0[0], cu[1] + n0[1], cu[2] + n0[2], cu[3] + n0[3]);
                    let r1 = root_map[&[
                        xs[1][0] - xs[0][0],
                        xs[1][1] - xs[0][1],
                        xs[1][2] - xs[0][2],
                        xs[1][3] - xs[0][3],
                    ]];
                    let r2 = root_map[&[
                        xs[2][0] - xs[0][0],
                        xs[2][1] - xs[0][1],
                        xs[2][2] - xs[0][2],
                        xs[2][3] - xs[0][3],
                    ]];
                    let r3 = root_map[&[
                        xs[3][0] - xs[0][0],
                        xs[3][1] - xs[0][1],
                        xs[3][2] - xs[0][2],
                        xs[3][3] - xs[0][3],
                    ]];
                    let r12 = root_map[&[
                        xs[2][0] - xs[1][0],
                        xs[2][1] - xs[1][1],
                        xs[2][2] - xs[1][2],
                        xs[2][3] - xs[1][3],
                    ]];
                    let r13 = root_map[&[
                        xs[3][0] - xs[1][0],
                        xs[3][1] - xs[1][1],
                        xs[3][2] - xs[1][2],
                        xs[3][3] - xs[1][3],
                    ]];
                    let d1 = roots_n[r1];
                    let v1 = encode_v(
                        cu[0] + n0[0] + d1[0],
                        cu[1] + n0[1] + d1[1],
                        cu[2] + n0[2] + d1[2],
                        cu[3] + n0[3] + d1[3],
                    );
                    let (f0, m0) = match_face_sign(v1, r12, r13);
                    let (f1, _) = match_face_sign(v0, r2, r3);
                    let (f2, _) = match_face_sign(v0, r1, r3);
                    let (f3, _) = match_face_sign(v0, r1, r2);
                    let mut tkey = [f0, f1, f2, f3];
                    tkey.sort_unstable();
                    let &(tid, rec_f, rec_s) = &tet_by_key[&tkey];
                    let mut stored_s = 0u8;
                    for j in 0..4 {
                        if rec_f[j] == f0 {
                            stored_s = rec_s[j];
                        }
                    }
                    let tet_rel = if stored_s == m0 { 1u8 } else { 2u8 };
                    let parity = if s_vec[0] * s_vec[1] * s_vec[2] * s_vec[3] == 1 {
                        1u8
                    } else {
                        2u8
                    };
                    let sgn = (parity * tet_rel) % 3;
                    cell4_tets[cid][mask_i] = tid;
                    cell4_signs[cid][mask_i] = sgn;
                    tet_inc[tid].push((cid, sgn, d4_vec));
                }
            }
        }

        let mut c4_orient = vec![0u8; n_cells4];
        c4_orient[0] = 1;
        let mut oq = VecDeque::new();
        oq.push_back(0usize);
        while let Some(c) = oq.pop_front() {
            let oc = c4_orient[c];
            for m in 0..16 {
                let tid = cell4_tets[c][m];
                let sc = (oc * cell4_signs[c][m]) % 3;
                for &(c2, s2, _) in &tet_inc[tid] {
                    if c2 == c {
                        continue;
                    }
                    let want = ((3 - sc) * s2) % 3;
                    if c4_orient[c2] == 0 {
                        c4_orient[c2] = want;
                        oq.push_back(c2);
                    } else {
                        assert_eq!(c4_orient[c2], want);
                    }
                }
            }
        }
        for c in 0..n_cells4 {
            if c4_orient[c] == 2 {
                for m in 0..16 {
                    cell4_signs[c][m] = (2 * cell4_signs[c][m]) % 3;
                }
            }
        }

        let mut mz_edges = Vec::with_capacity(n_tets);
        let mut tet_disp_2x = Vec::with_capacity(n_tets);
        for tid in 0..n_tets {
            let (c0, s0_raw, d0) = tet_inc[tid][0];
            let (c1, s1_raw, d1) = tet_inc[tid][1];
            let s0 = (c4_orient[c0] * s0_raw) % 3;
            let s1 = (c4_orient[c1] * s1_raw) % 3;
            assert_eq!((s0 + s1) % 3, 0);
            let (u, v, du, dv) = if s0 == 2 {
                (c0, c1, d0, d1)
            } else {
                (c1, c0, d1, d0)
            };
            mz_edges.push((u, v));
            let mut disp = [0i32; 4];
            for j in 0..4 {
                disp[j] = (du[j] - dv[j]) / 4;
            }
            tet_disp_2x.push(disp);
        }
        let mz_graph = OrientedMetaGraph::from_edges(n_cells4, &mz_edges);

        let mut edge_to_faces_raw = vec![Vec::with_capacity(8); n_edges];
        for f in 0..n_faces {
            for j in 0..3 {
                edge_to_faces_raw[face_edges[f][j]].push((f, face_signs[f][j]));
            }
        }

        let mut face_tets_tmp: Vec<Vec<(usize, u8)>> = vec![Vec::with_capacity(3); n_faces];
        let mut tet_to_faces = vec![Vec::with_capacity(4); n_tets];
        for t in 0..n_tets {
            for k in 0..4 {
                let f = tet_faces[t][k];
                let s = tet_signs[t][k];
                face_tets_tmp[f].push((t, s));
                tet_to_faces[t].push((f, s));
            }
        }
        let mut face_tets = vec![[0usize; 3]; n_faces];
        let mut face_tet_signs = vec![[0u8; 3]; n_faces];
        for f in 0..n_faces {
            for j in 0..3 {
                face_tets[f][j] = face_tets_tmp[f][j].0;
                face_tet_signs[f][j] = face_tets_tmp[f][j].1;
            }
        }

        // Exact 6 primal edges on the boundary of each tetrahedron (for O(1) Z-hook contraction!)
        let mut tet_edges6 = vec![Vec::with_capacity(6); n_tets];
        for t in 0..n_tets {
            let mut eset = HashSet::with_capacity(8);
            for &f in &tet_faces[t] {
                for j in 0..3 {
                    eset.insert(face_edges[f][j]);
                }
            }
            let mut ev: Vec<usize> = eset.into_iter().collect();
            ev.sort_unstable();
            assert_eq!(ev.len(), 6);
            tet_edges6[t] = ev;
        }

        // Exact 12 link-tetrahedra around each primal edge e + CONTIGUOUS HEMISPHERE ordering!
        let mut edge_link_tets = vec![Vec::with_capacity(12); n_edges];
        let mut edge_to_faces_opt = Vec::with_capacity(n_edges);
        let mut raw_max_midhook_dual_wt = 0usize;
        let mut opt_max_midhook_dual_wt = 0usize;

        let measure_midhook_wt = |sched: &[(usize, u8)], face_tets: &[[usize; 3]], face_tet_signs: &[[u8; 3]]| -> usize {
            // Measure dual Z-syndrome weight of a mid-circuit step-4 ancilla hook (suffix faces 4..8)
            let mut acc: HashMap<usize, u8> = HashMap::new();
            for &(fid, sgn) in &sched[4..8] {
                for j in 0..3 {
                    let t = face_tets[fid][j];
                    let ts = face_tet_signs[fid][j];
                    let entry = acc.entry(t).or_insert(0);
                    *entry = (*entry + sgn * ts) % 3;
                }
            }
            acc.values().filter(|&&v| v != 0).count()
        };

        for e in 0..n_edges {
            let mut tset = HashSet::with_capacity(16);
            for &(f, _) in &edge_to_faces_raw[e] {
                for j in 0..3 {
                    tset.insert(face_tets[f][j]);
                }
            }
            let mut tv: Vec<usize> = tset.into_iter().collect();
            tv.sort_unstable();
            assert_eq!(tv.len(), 12);
            edge_link_tets[e] = tv;

            // Build face-adjacency graph on the 8 faces of the octahedron (two faces are adjacent
            // iff they share a link tetrahedron!). A 4-face hemisphere is a 4-cycle in the dual cube!
            // In the octahedron, every face has 3 adjacent faces; any 4-cycle in the 3-regular cube
            // is a 4-face hemisphere around one of the 6 octahedral vertices, with boundary perimeter 4!
            let f8 = &edge_to_faces_raw[e];
            let mut adj = [[false; 8]; 8];
            for i in 0..8 {
                for j in (i + 1)..8 {
                    let shared = face_tets[f8[i].0]
                        .iter()
                        .any(|t| face_tets[f8[j].0].contains(t));
                    if shared {
                        adj[i][j] = true;
                        adj[j][i] = true;
                    }
                }
            }
            // Find a 4-cycle (a, b, c, d) in the dual cube -> Hemisphere 1 = [a, b, c, d],
            // Hemisphere 2 = remaining 4 faces ordered as a 4-cycle!
            let mut hemi1 = Vec::new();
            'find_cyc: for a in 0..8 {
                for b in 0..8 {
                    if !adj[a][b] {
                        continue;
                    }
                    for c in 0..8 {
                        if c == a || !adj[b][c] {
                            continue;
                        }
                        for d in 0..8 {
                            if d == a || d == b || d == c || !adj[c][d] || !adj[d][a] {
                                continue;
                            }
                            hemi1 = vec![a, b, c, d];
                            break 'find_cyc;
                        }
                    }
                }
            }
            assert_eq!(hemi1.len(), 4);
            let mut rem: Vec<usize> = (0..8).filter(|x| !hemi1.contains(x)).collect();
            // Order rem as a 4-cycle too
            let mut hemi2 = vec![rem.remove(0)];
            while !rem.is_empty() {
                let last = *hemi2.last().unwrap();
                let pos = rem.iter().position(|&x| adj[last][x]).unwrap();
                hemi2.push(rem.remove(pos));
            }
            let mut opt_sched = Vec::with_capacity(8);
            for &idx in hemi1.iter().chain(hemi2.iter()) {
                opt_sched.push(f8[idx]);
            }
            raw_max_midhook_dual_wt = raw_max_midhook_dual_wt
                .max(measure_midhook_wt(f8, &face_tets, &face_tet_signs));
            opt_max_midhook_dual_wt = opt_max_midhook_dual_wt
                .max(measure_midhook_wt(&opt_sched, &face_tets, &face_tet_signs));
            edge_to_faces_opt.push(opt_sched);
        }

        // Compute genuine edge-disjoint Konig schedules for ALL L (including L=5):
        // 8 layers X (contiguous-hemisphere 4+4 split for upgraded, raw 8-layer for baseline),
        // 4 layers Z, 0 collisions across every size.
        let sched_x_raw = compute_edge_disjoint_schedule(n_faces, &edge_to_faces_raw);
        let sched_x_opt = compute_hemisphere_edge_disjoint_schedule(n_faces, &edge_to_faces_opt);
        let sched_z = compute_edge_disjoint_schedule(n_faces, &tet_to_faces);
        let hx_sched_layers = sched_x_opt.n_layers;
        let hz_sched_layers = sched_z.n_layers;
        let sched_collisions = sched_x_raw.collisions + sched_x_opt.collisions + sched_z.collisions;
        assert_eq!(sched_collisions, 0, "4D D_4 L={l} Konig schedule must have 0 collisions");

        let hx_sparse = GF3SparseParity::build(n_faces, edge_to_faces_opt.clone());
        let hz_sparse = GF3SparseParity::build(n_faces, tet_to_faces.clone());

        let mut opp_root = [0usize; 24];
        let mut root_adj = [0u32; 24];
        for r1 in 0..24 {
            opp_root[r1] = if r1 < 12 { r1 + 12 } else { r1 - 12 };
            for r2 in 0..24 {
                if dot4(roots[r1], roots[r2]) == 1 {
                    root_adj[r1] |= 1u32 << r2;
                }
            }
        }
        let mut tri_lookup = vec![-1i32; n_verts * 576];
        for u in 0..n_verts {
            for r1 in 0..24 {
                for r2 in 0..24 {
                    if dot4(roots[r1], roots[r2]) == 1 {
                        let (fid, rel) = match_face_sign(u, r1, r2);
                        tri_lookup[(u * 24 + r1) * 24 + r2] = (fid as i32) * 3 + (rel as i32);
                    }
                }
            }
        }

        Self {
            l,
            n_verts,
            n_edges,
            n_faces,
            n_tets,
            n_cells4,
            mx_graph,
            mz_graph,
            hx_sparse,
            hz_sparse,
            face_edges,
            face_signs,
            edge_to_faces_raw,
            edge_to_faces_opt,
            edge_link_tets,
            tet_faces,
            tet_signs,
            tet_edges6,
            face_tets,
            face_tet_signs,
            tet_to_faces,
            tet_disp_2x,
            cell4_tets,
            cell4_signs,
            dual_sheets,
            primal_cycles,
            pairing_rank_f3,
            pairing_det_f3,
            sched_x_raw,
            sched_x_opt,
            sched_z,
            hx_sched_layers,
            hz_sched_layers,
            sched_collisions,
            raw_max_midhook_dual_wt,
            opt_max_midhook_dual_wt,
            tri_lookup,
            opp_root,
            root_adj,
            v_adj_edge_root,
            v_adj_vert_root,
        }
    }

    pub fn apply_hx(&self, e_z: &[u8], s_x: &mut [u8]) {
        s_x.fill(0);
        for f in 0..self.n_faces {
            let ef = e_z[f];
            if ef != 0 {
                for j in 0..3 {
                    let ed = self.face_edges[f][j];
                    s_x[ed] = (s_x[ed] + ef * self.face_signs[f][j]) % 3;
                }
            }
        }
    }

    pub fn apply_hz(&self, e_x: &[u8], s_z: &mut [u8]) {
        s_z.fill(0);
        for f in 0..self.n_faces {
            let ef = e_x[f];
            if ef != 0 {
                for j in 0..3 {
                    let t = self.face_tets[f][j];
                    s_z[t] = (s_z[t] + ef * self.face_tet_signs[f][j]) % 3;
                }
            }
        }
    }

    /// Local O(1) tetrahedral Z-hook contraction pass for primal X-sector (Z-errors):
    /// A weight-4 Z-check hook on tetrahedron `t` flips 2 of the 4 faces in `tet_faces[t]`,
    /// creating a 4-edge boundary loop on the 6 primal edges `tet_edges6[t]`. Solving the tiny
    /// 6x3 local GF(3) system (min-weight mod the 4-face Z-stabilizer) clears Z-hooks in O(1)!
    pub fn contract_tet_hooks_x(&self, s_x: &mut [u8], e_hat_z: &mut [u8]) {
        for t in 0..self.n_tets {
            let edges6 = &self.tet_edges6[t];
            let act_cnt = edges6.iter().filter(|&&ed| s_x[ed] != 0).count();
            if act_cnt < 3 {
                continue;
            }
            let faces4 = self.tet_faces[t];
            let signs4 = self.tet_signs[t];
            let mut rows = vec![Vec::new(); 6];
            for fi in 0..3 {
                let fid = faces4[fi];
                for j in 0..3 {
                    let ed = self.face_edges[fid][j];
                    let pos = edges6.binary_search(&ed).unwrap();
                    rows[pos].push((fi, self.face_signs[fid][j]));
                }
            }
            let rhs: Vec<u8> = edges6.iter().map(|&ed| s_x[ed]).collect();
            if let Some(sol3) = solve_small_gf3_linear(6, 3, &rows, &rhs) {
                let mut x4 = [0u8; 4];
                for fi in 0..3 {
                    x4[fi] = sol3[fi];
                }
                let mut best_x = x4;
                let mut best_w = x4.iter().filter(|&&v| v != 0).count();
                for mult in [1u8, 2u8] {
                    let mut cand = [0u8; 4];
                    for fi in 0..4 {
                        cand[fi] = (x4[fi] + mult * signs4[fi]) % 3;
                    }
                    let w = cand.iter().filter(|&&v| v != 0).count();
                    if w < best_w {
                        best_w = w;
                        best_x = cand;
                    }
                }
                for fi in 0..4 {
                    let v = best_x[fi];
                    if v != 0 {
                        let fid = faces4[fi];
                        e_hat_z[fid] = (e_hat_z[fid] + v) % 3;
                        let sub = (3 - v) % 3;
                        for j in 0..3 {
                            let ed = self.face_edges[fid][j];
                            s_x[ed] = (s_x[ed] + sub * self.face_signs[fid][j]) % 3;
                        }
                    }
                }
            }
        }
    }

    pub fn contract_edge_link_hooks_z(&self, s_z: &mut [u8], e_hat_x: &mut [u8]) {
        for e in 0..self.n_edges {
            let link = &self.edge_link_tets[e];
            let act_cnt = link.iter().filter(|&&t| s_z[t] != 0).count();
            if act_cnt < 3 {
                continue;
            }
            let faces8 = &self.edge_to_faces_raw[e];
            let mut rows = vec![Vec::new(); 12];
            for fi in 0..7 {
                let fid = faces8[fi].0;
                for j in 0..3 {
                    let t = self.face_tets[fid][j];
                    let pos = link.binary_search(&t).unwrap();
                    rows[pos].push((fi, self.face_tet_signs[fid][j]));
                }
            }
            let rhs: Vec<u8> = link.iter().map(|&t| s_z[t]).collect();
            if let Some(sol7) = solve_small_gf3_linear(12, 7, &rows, &rhs) {
                let mut x8 = [0u8; 8];
                for fi in 0..7 {
                    x8[fi] = sol7[fi];
                }
                let mut best_x = x8;
                let mut best_w = x8.iter().filter(|&&v| v != 0).count();
                for mult in [1u8, 2u8] {
                    let mut cand = [0u8; 8];
                    for fi in 0..8 {
                        cand[fi] = (x8[fi] + mult * faces8[fi].1) % 3;
                    }
                    let w = cand.iter().filter(|&&v| v != 0).count();
                    if w < best_w {
                        best_w = w;
                        best_x = cand;
                    }
                }
                for fi in 0..8 {
                    let v = best_x[fi];
                    if v != 0 {
                        let fid = faces8[fi].0;
                        e_hat_x[fid] = (e_hat_x[fid] + v) % 3;
                        let sub = (3 - v) % 3;
                        for j in 0..3 {
                            let t = self.face_tets[fid][j];
                            s_z[t] = (s_z[t] + sub * self.face_tet_signs[fid][j]) % 3;
                        }
                    }
                }
            }
        }
    }

    pub fn check_logical_z_error(&self, e_z: &[u8], s_x: &[u8]) -> bool {
        if s_x.iter().any(|&x| x != 0) {
            return true;
        }
        for p in 0..6 {
            let mut sum = 0u32;
            for &(f, c) in &self.dual_sheets[p] {
                sum += (c as u32) * (e_z[f] as u32);
            }
            if sum % 3 != 0 {
                return true;
            }
        }
        false
    }

    pub fn check_logical_x_error(&self, e_x: &[u8], s_z: &[u8]) -> bool {
        if s_z.iter().any(|&x| x != 0) {
            return true;
        }
        for p in 0..6 {
            let mut sum = 0u32;
            for &(f, c) in &self.primal_cycles[p] {
                sum += (c as u32) * (e_x[f] as u32);
            }
            if sum % 3 != 0 {
                return true;
            }
        }
        false
    }

    pub fn close_ideal_x(&self, e_z: &mut [u8], s_in: &[u8]) -> bool {
        let mut s = s_in.to_vec();
        if s.iter().all(|&x| x == 0) {
            return self.check_logical_z_error(e_z, &s);
        }
        let roots = d4_roots();

        let add_tri = |u: usize, r1: usize, r2: usize, mult: u8, e_z: &mut [u8], s: &mut [u8]| {
            let packed = self.tri_lookup[(u * 24 + r1) * 24 + r2] as usize;
            let fid = packed / 3;
            let sign = (packed % 3) as u8;
            let delta = (sign * mult) % 3;
            e_z[fid] = (e_z[fid] + delta) % 3;
            for j in 0..3 {
                let ed = self.face_edges[fid][j];
                s[ed] = (s[ed] + delta * self.face_signs[fid][j]) % 3;
            }
        };

        let mut visited_v = vec![false; self.n_verts];
        for v0 in 0..self.n_verts {
            if visited_v[v0] {
                continue;
            }
            let has_act = (0..24).any(|r| s[self.v_adj_edge_root[24 * v0 + r]] != 0);
            if !has_act {
                continue;
            }
            let mut mod_to_lift: HashMap<usize, [i32; 4]> = HashMap::new();
            let mut q = VecDeque::new();
            visited_v[v0] = true;
            mod_to_lift.insert(v0, [0, 0, 0, 0]);
            q.push_back(v0);
            while let Some(u) = q.pop_front() {
                let cu = mod_to_lift[&u];
                for r in 0..24 {
                    let eid = self.v_adj_edge_root[24 * u + r];
                    if s[eid] == 0 {
                        continue;
                    }
                    let nb = self.v_adj_vert_root[24 * u + r];
                    let d = roots[r];
                    let cn = [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]];
                    if let Some(&prev) = mod_to_lift.get(&nb) {
                        if prev != cn {
                            return true;
                        }
                    } else {
                        visited_v[nb] = true;
                        mod_to_lift.insert(nb, cn);
                        q.push_back(nb);
                    }
                }
            }

            let (mut mn, mut mx) = ([i32::MAX; 4], [i32::MIN; 4]);
            for &pt in mod_to_lift.values() {
                for j in 0..4 {
                    mn[j] = mn[j].min(pt[j]);
                    mx[j] = mx[j].max(pt[j]);
                }
            }
            let mut cen = [
                (mn[0] + mx[0]).div_euclid(2),
                (mn[1] + mx[1]).div_euclid(2),
                (mn[2] + mx[2]).div_euclid(2),
                (mn[3] + mx[3]).div_euclid(2),
            ];
            if ((cen[0] + cen[1] + cen[2] + cen[3]) & 1) != 0 {
                cen[0] += 1;
            }

            let mut active: HashMap<[i32; 4], (usize, [u8; 24])> = HashMap::new();
            let add_flux = |c1: [i32; 4],
                            v1: usize,
                            r12: usize,
                            qval: u8,
                            active: &mut HashMap<[i32; 4], (usize, [u8; 24])>| {
                if qval == 0 {
                    return;
                }
                let d = roots[r12];
                let c2 = [c1[0] + d[0], c1[1] + d[1], c1[2] + d[2], c1[3] + d[3]];
                let r21 = self.opp_root[r12];
                let v2 = self.v_adj_vert_root[24 * v1 + r12];
                let ent1 = active.entry(c1).or_insert((v1, [0u8; 24]));
                ent1.1[r12] = (ent1.1[r12] + qval) % 3;
                if ent1.1.iter().all(|&x| x == 0) {
                    active.remove(&c1);
                }
                let ent2 = active.entry(c2).or_insert((v2, [0u8; 24]));
                ent2.1[r21] = (ent2.1[r21] + 3 - qval) % 3;
                if ent2.1.iter().all(|&x| x == 0) {
                    active.remove(&c2);
                }
            };

            let mut seen_e = HashSet::new();
            for (&u, &cu) in &mod_to_lift {
                let c_sh = [cu[0] - cen[0], cu[1] - cen[1], cu[2] - cen[2], cu[3] - cen[3]];
                for r in 0..24 {
                    let eid = self.v_adj_edge_root[24 * u + r];
                    let sv = s[eid];
                    if sv != 0 && seen_e.insert(eid) {
                        let out_q = if r < 12 { sv } else { (3 - sv) % 3 };
                        add_flux(c_sh, u, r, out_q, &mut active);
                    }
                }
            }

            for _step in 0..4096 {
                if active.is_empty() {
                    break;
                }
                let (&best_c, &(best_v, best_flux)) = active
                    .iter()
                    .max_by(|(a, _), (b, _)| d4_shell_cmp(**a, **b))
                    .unwrap();
                let lower_m = lower_link_mask(best_c, &roots);
                let mut act_roots = Vec::new();
                for r in 0..24 {
                    if best_flux[r] != 0 {
                        if ((lower_m >> r) & 1) == 0 {
                            return true;
                        }
                        act_roots.push(r);
                    }
                }
                if act_roots.len() < 2 {
                    return true;
                }
                let r_src = act_roots[0];
                let r_dst = act_roots[1];
                let qval = best_flux[r_src];
                let mut prev_r = [-1i8; 24];
                let mut qr = VecDeque::new();
                prev_r[r_src] = r_src as i8;
                qr.push_back(r_src);
                while let Some(cur) = qr.pop_front() {
                    if cur == r_dst {
                        break;
                    }
                    let adj = self.root_adj[cur] & lower_m;
                    for nb in 0..24 {
                        if ((adj >> nb) & 1) != 0 && prev_r[nb] == -1 {
                            prev_r[nb] = cur as i8;
                            qr.push_back(nb);
                        }
                    }
                }
                if prev_r[r_dst] == -1 {
                    return true;
                }
                let mut path = Vec::new();
                let mut cur = r_dst;
                while cur != r_src {
                    path.push(cur);
                    cur = prev_r[cur] as usize;
                }
                path.push(r_src);
                path.reverse();
                for k in 0..(path.len() - 1) {
                    let ra = path[k];
                    let rb = path[k + 1];
                    let mult = (3 - qval) % 3;
                    add_tri(best_v, ra, rb, mult, e_z, &mut s);
                    add_flux(best_c, best_v, ra, mult, &mut active);
                    add_flux(best_c, best_v, rb, qval, &mut active);
                    let da = roots[ra];
                    let db = roots[rb];
                    let ca = [
                        best_c[0] + da[0],
                        best_c[1] + da[1],
                        best_c[2] + da[2],
                        best_c[3] + da[3],
                    ];
                    let va = self.v_adj_vert_root[24 * best_v + ra];
                    let diff = [db[0] - da[0], db[1] - da[1], db[2] - da[2], db[3] - da[3]];
                    let rab = (0..24).find(|&rr| roots[rr] == diff).unwrap();
                    add_flux(ca, va, rab, mult, &mut active);
                }
            }
            if !active.is_empty() {
                return true;
            }
        }
        self.check_logical_z_error(e_z, &s)
    }

    pub fn close_ideal_z(&self, e_x: &mut [u8], s_in: &[u8]) -> bool {
        let mut s = s_in.to_vec();
        if s.iter().all(|&x| x == 0) {
            return self.check_logical_x_error(e_x, &s);
        }
        let g = &self.mz_graph;
        let mut visited_c = vec![false; self.n_cells4];
        for c0 in 0..self.n_cells4 {
            if visited_c[c0] {
                continue;
            }
            let has_act = (g.v_off[c0]..g.v_off[c0 + 1]).any(|idx| s[g.v_adj_edge[idx]] != 0);
            if !has_act {
                continue;
            }
            let mut mod_to_lift: HashMap<usize, [i32; 4]> = HashMap::new();
            let mut q = VecDeque::new();
            visited_c[c0] = true;
            mod_to_lift.insert(c0, [0, 0, 0, 0]);
            q.push_back(c0);
            let mut comp_tets = HashSet::new();
            while let Some(u) = q.pop_front() {
                let cu = mod_to_lift[&u];
                for idx in g.v_off[u]..g.v_off[u + 1] {
                    let tid = g.v_adj_edge[idx];
                    if s[tid] == 0 {
                        continue;
                    }
                    comp_tets.insert(tid);
                    let nb = g.v_adj_vert[idx];
                    let sgn = g.v_adj_sign[idx];
                    let d = self.tet_disp_2x[tid];
                    let cn = if sgn == 2 {
                        [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]]
                    } else {
                        [cu[0] - d[0], cu[1] - d[1], cu[2] - d[2], cu[3] - d[3]]
                    };
                    if let Some(&prev) = mod_to_lift.get(&nb) {
                        if prev != cn {
                            return true;
                        }
                    } else {
                        visited_c[nb] = true;
                        mod_to_lift.insert(nb, cn);
                        q.push_back(nb);
                    }
                }
            }
            if mod_to_lift.len() > 140 {
                return true;
            }
            let (mut mn, mut mx) = ([i32::MAX; 4], [i32::MIN; 4]);
            for &pt in mod_to_lift.values() {
                for a in 0..4 {
                    mn[a] = mn[a].min(pt[a]);
                    mx[a] = mx[a].max(pt[a]);
                }
            }

            let mut solved = false;
            let mut lift_verts: HashMap<[i32; 4], usize> = HashMap::new();
            for (&cid, &pt) in &mod_to_lift {
                lift_verts.insert(pt, cid);
            }
            for stage in 0..3usize {
                let pad: i32 = match stage {
                    0 => 0,
                    1 => 1,
                    _ => 100,
                };
                let cur_pts: Vec<([i32; 4], usize)> = if stage == 0 {
                    mod_to_lift.iter().map(|(&c, &p)| (p, c)).collect()
                } else {
                    lift_verts.iter().map(|(&p, &c)| (p, c)).collect()
                };
                for (pt, cid) in cur_pts {
                    for idx in g.v_off[cid]..g.v_off[cid + 1] {
                        let tid = g.v_adj_edge[idx];
                        let nb = g.v_adj_vert[idx];
                        let sgn = g.v_adj_sign[idx];
                        let d = self.tet_disp_2x[tid];
                        let np = if sgn == 2 {
                            [pt[0] + d[0], pt[1] + d[1], pt[2] + d[2], pt[3] + d[3]]
                        } else {
                            [pt[0] - d[0], pt[1] - d[1], pt[2] - d[2], pt[3] - d[3]]
                        };
                        let in_box = (0..4).all(|a| np[a] >= mn[a] - pad && np[a] <= mx[a] + pad);
                        if in_box {
                            lift_verts.entry(np).or_insert(nb);
                        }
                    }
                }
                if lift_verts.len() > 600 {
                    break;
                }
                let mut lifted_edges: HashMap<([i32; 4], usize), usize> = HashMap::new();
                let mut edge_list: Vec<([i32; 4], usize, u8)> = Vec::new();
                for (&pt, &cid) in &lift_verts {
                    for idx in g.v_off[cid]..g.v_off[cid + 1] {
                        let sgn = g.v_adj_sign[idx];
                        if sgn != 2 {
                            continue;
                        }
                        let tid = g.v_adj_edge[idx];
                        let d = self.tet_disp_2x[tid];
                        let np = [pt[0] + d[0], pt[1] + d[1], pt[2] + d[2], pt[3] + d[3]];
                        if lift_verts.contains_key(&np) {
                            let eidx = edge_list.len();
                            lifted_edges.insert((pt, tid), eidx);
                            let rhs_v = if comp_tets.contains(&tid)
                                && mod_to_lift.get(&cid) == Some(&pt)
                            {
                                s[tid]
                            } else {
                                0
                            };
                            edge_list.push((pt, tid, rhs_v));
                        }
                    }
                }
                let mut face_cols: Vec<(usize, [(usize, u8); 3])> = Vec::new();
                let mut seen_lifted_f: HashSet<([i32; 4], usize)> = HashSet::new();
                for &(pt, tid, _) in &edge_list {
                    for &(fid, _) in &self.tet_to_faces[tid] {
                        let ts = self.face_tets[fid];
                        let ss = self.face_tet_signs[fid];
                        let pos_in_f = (0..3).find(|&j| ts[j] == tid).unwrap();
                        let mut tet_u_pos = [None; 3];
                        tet_u_pos[pos_in_f] = Some(pt);
                        for _ in 0..3 {
                            for j in 0..3 {
                                let Some(pu) = tet_u_pos[j] else { continue };
                                let tj = ts[j];
                                let dj = self.tet_disp_2x[tj];
                                let pv = [pu[0] + dj[0], pu[1] + dj[1], pu[2] + dj[2], pu[3] + dj[3]];
                                let cu_j = g.edge_u[tj];
                                let cv_j = g.edge_v[tj];
                                for j2 in 0..3 {
                                    if tet_u_pos[j2].is_some() {
                                        continue;
                                    }
                                    let t2 = ts[j2];
                                    let d2 = self.tet_disp_2x[t2];
                                    let cu2 = g.edge_u[t2];
                                    let cv2 = g.edge_v[t2];
                                    if cu2 == cu_j {
                                        tet_u_pos[j2] = Some(pu);
                                    } else if cu2 == cv_j {
                                        tet_u_pos[j2] = Some(pv);
                                    } else if cv2 == cu_j {
                                        tet_u_pos[j2] = Some([
                                            pu[0] - d2[0],
                                            pu[1] - d2[1],
                                            pu[2] - d2[2],
                                            pu[3] - d2[3],
                                        ]);
                                    } else if cv2 == cv_j {
                                        tet_u_pos[j2] = Some([
                                            pv[0] - d2[0],
                                            pv[1] - d2[1],
                                            pv[2] - d2[2],
                                            pv[3] - d2[3],
                                        ]);
                                    }
                                }
                            }
                        }
                        if let (Some(p0), Some(p1), Some(p2)) =
                            (tet_u_pos[0], tet_u_pos[1], tet_u_pos[2])
                        {
                            if seen_lifted_f.insert((p0, fid)) {
                                if let (Some(&e0), Some(&e1), Some(&e2)) = (
                                    lifted_edges.get(&(p0, ts[0])),
                                    lifted_edges.get(&(p1, ts[1])),
                                    lifted_edges.get(&(p2, ts[2])),
                                ) {
                                    face_cols.push((fid, [(e0, ss[0]), (e1, ss[1]), (e2, ss[2])]));
                                }
                            }
                        }
                    }
                }
                let n_rows = edge_list.len();
                let n_cols = face_cols.len();
                if n_rows > 1600 || n_cols > 1600 || n_cols == 0 {
                    continue;
                }
                let mut rows = vec![Vec::new(); n_rows];
                for (col_idx, &(_, entries)) in face_cols.iter().enumerate() {
                    for (r_idx, coeff) in entries {
                        rows[r_idx].push((col_idx, coeff));
                    }
                }
                let rhs: Vec<u8> = edge_list.iter().map(|e| e.2).collect();
                if let Some(sol) = solve_small_gf3_linear(n_rows, n_cols, &rows, &rhs) {
                    for (col_idx, &val) in sol.iter().enumerate() {
                        if val != 0 {
                            let fid = face_cols[col_idx].0;
                            let sub = (3 - val) % 3;
                            e_x[fid] = (e_x[fid] + sub) % 3;
                            for j in 0..3 {
                                let t = self.face_tets[fid][j];
                                s[t] = (s[t] + sub * self.face_tet_signs[fid][j]) % 3;
                            }
                        }
                    }
                    solved = true;
                    break;
                }
            }
            if !solved {
                return true;
            }
        }
        self.check_logical_x_error(e_x, &s)
    }
}

fn d4_shell_cmp(a: [i32; 4], b: [i32; 4]) -> std::cmp::Ordering {
    let ra = a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3];
    let rb = b[0] * b[0] + b[1] * b[1] + b[2] * b[2] + b[3] * b[3];
    ra.cmp(&rb).then_with(|| a.cmp(&b))
}

fn lower_link_mask(c: [i32; 4], roots: &[[i32; 4]; 24]) -> u32 {
    let mut mask = 0u32;
    for r in 0..24 {
        let d = roots[r];
        let nb = [c[0] + d[0], c[1] + d[1], c[2] + d[2], c[3] + d[3]];
        if d4_shell_cmp(nb, c) == std::cmp::Ordering::Less {
            mask |= 1u32 << r;
        }
    }
    mask
}

#[derive(Clone, Debug)]
pub struct D4CircuitStats {
    pub l: usize,
    pub mode: String,
    pub p: f64,
    pub trials: usize,
    pub rounds: usize,
    pub fail_x_sector: usize,
    pub fail_z_sector: usize,
    pub fail_any: usize,
    pub rate_x: f64,
    pub ci_x: [f64; 2],
    pub rate_z: f64,
    pub ci_z: [f64; 2],
    pub rate_any: f64,
    pub ci_any: [f64; 2],
    pub violated_mx_after_repair: usize,
    pub violated_mz_after_repair: usize,
    pub hook_events_x_to_data: usize,
    pub hook_events_z_to_data: usize,
}

/// Evaluate 4D D_4 {3,3,4,3} under full 80-Pauli SUM_3 circuit-level single-shot noise.
/// `upgraded == false`: baseline (6-iter parallel BP on M_X/M_Z + greedy Peierls + raw schedule).
/// `upgraded == true`: upgraded (12-iter Serial Damped BP + Order-2 OSD meta-check repair +
///   Serial Damped BP data decoder + Peierls polish + BOTH tetrahedral Z-hook and octahedral
///   X-hook contraction + contiguous-hemisphere hook-minimizing SUM_3 schedule).
pub fn eval_d4_circuit_single_shot(
    c: &D4ComplexUpgraded,
    p: f64,
    rounds: usize,
    trials: usize,
    upgraded: bool,
    base_seed: u64,
) -> D4CircuitStats {
    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(10))
        .unwrap_or(4);
    let chunk = (trials + n_threads - 1) / n_threads;

    let partial: Vec<(usize, usize, usize, usize, usize, usize, usize)> = thread::scope(|scope| {
        let mut handles = Vec::new();
        for tid in 0..n_threads {
            let start = tid * chunk;
            if start >= trials {
                break;
            }
            let end = (start + chunk).min(trials);
            handles.push(scope.spawn(move || {
                let mut bp_mx = MetaBpWorkspace::new(&c.mx_graph);
                let mut bp_mz = MetaBpWorkspace::new(&c.mz_graph);
                let mut ws_hx = SerialBpWorkspace::new(&c.hx_sparse);
                let mut ws_hz = SerialBpWorkspace::new(&c.hz_sparse);

                let mut e_x = vec![0u8; c.n_faces];
                let mut e_z = vec![0u8; c.n_faces];
                let mut anc_x_hx = vec![0u8; c.n_edges];
                let mut anc_z_hx = vec![0u8; c.n_edges];
                let mut anc_x_hz = vec![0u8; c.n_tets];
                let mut anc_z_hz = vec![0u8; c.n_tets];
                let mut face_stamp = vec![0u32; c.n_faces];
                let mut stamp = 0u32;

                let mut s_obs_x = vec![0u8; c.n_edges];
                let mut s_obs_z = vec![0u8; c.n_tets];
                let mut sig_x = vec![0u8; c.n_verts];
                let mut sig_z = vec![0u8; c.n_cells4];
                let mut m_hat_x = vec![0u8; c.n_edges];
                let mut m_hat_z = vec![0u8; c.n_tets];
                let mut s_hat_x = vec![0u8; c.n_edges];
                let mut s_hat_z = vec![0u8; c.n_tets];
                let mut sig_chk_x = vec![0u8; c.n_verts];
                let mut sig_chk_z = vec![0u8; c.n_cells4];
                let mut e_hat_z = vec![0u8; c.n_faces];
                let mut e_hat_x = vec![0u8; c.n_faces];
                let mut e_tmp = vec![0u8; c.n_faces];

                let p_meas_eff_x = (1.0 - (1.0 - p).powi(2) * (1.0 - 0.675 * p).powi(8)).min(0.45);
                let p_meas_eff_z = (1.0 - (1.0 - p).powi(2) * (1.0 - 0.675 * p).powi(4)).min(0.45);
                let p_data_z = (10.0 * p).clamp(1e-5, 0.25);
                let p_data_x = (10.5 * p).clamp(1e-5, 0.25);
                let p_syn_nz_x = (1.0 - (1.0 - p_data_z).powi(8)).clamp(1e-4, 0.45);
                let p_syn_nz_z = (1.0 - (1.0 - p_data_x).powi(4)).clamp(1e-4, 0.45);
                let p_res_syn_x = (0.20 * p_meas_eff_x).clamp(1e-5, 0.15);
                let p_res_syn_z = (0.20 * p_meas_eff_z).clamp(1e-5, 0.15);

                let x_sched = if upgraded {
                    &c.sched_x_opt
                } else {
                    &c.sched_x_raw
                };
                let meta_iters = if upgraded { 10 } else { 6 };

                let mut fail_x = 0usize;
                let mut fail_z = 0usize;
                let mut fail_any = 0usize;
                let mut viol_mx = 0usize;
                let mut viol_mz = 0usize;
                let mut hooks_x = 0usize;
                let mut hooks_z = 0usize;

                for trial_idx in start..end {
                    let mut rng = DetRng::from_stream(base_seed, trial_idx as u64);
                    e_x.fill(0);
                    e_z.fill(0);

                    for _r in 0..rounds {
                        // X-check extraction: genuine 8-layer Konig schedule (0 idle ancillas) + per-layer idle noise on idle faces
                        for ed in 0..c.n_edges {
                            anc_x_hx[ed] = 0;
                            anc_z_hx[ed] = if p > 0.0 && rng.next_unit() < p {
                                rng.sample_trit_nz()
                            } else {
                                0
                            };
                        }
                        for layer in 0..x_sched.n_layers {
                            stamp = stamp.wrapping_add(1);
                            for &(ed, f, sgn) in &x_sched.layer_ops[layer] {
                                face_stamp[f] = stamp;
                                if anc_x_hx[ed] != 0 {
                                    e_x[f] = (e_x[f] + sgn * anc_x_hx[ed]) % 3;
                                    hooks_x += 1;
                                }
                                anc_z_hx[ed] = (anc_z_hx[ed] + 2 * sgn * e_z[f]) % 3;
                                if p > 0.0 && rng.next_unit() < p {
                                    let (dax, daz, dfx, dfz) = rng.sample_pauli2();
                                    anc_x_hx[ed] = (anc_x_hx[ed] + dax) % 3;
                                    anc_z_hx[ed] = (anc_z_hx[ed] + daz) % 3;
                                    e_x[f] = (e_x[f] + dfx) % 3;
                                    e_z[f] = (e_z[f] + dfz) % 3;
                                }
                            }
                            if p > 0.0 {
                                for f in 0..c.n_faces {
                                    if face_stamp[f] != stamp && rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        e_x[f] = (e_x[f] + dx) % 3;
                                        e_z[f] = (e_z[f] + dz) % 3;
                                    }
                                }
                            }
                        }
                        for ed in 0..c.n_edges {
                            let mut meas = (3 - anc_z_hx[ed]) % 3;
                            if p > 0.0 && rng.next_unit() < p {
                                meas = (meas + rng.sample_trit_nz()) % 3;
                            }
                            s_obs_x[ed] = meas;
                        }

                        // Z-check extraction: genuine 4-layer Konig schedule (0 idle ancillas) + per-layer idle noise on idle faces
                        for t in 0..c.n_tets {
                            anc_x_hz[t] = if p > 0.0 && rng.next_unit() < p {
                                rng.sample_trit_nz()
                            } else {
                                0
                            };
                            anc_z_hz[t] = 0;
                        }
                        for layer in 0..c.sched_z.n_layers {
                            stamp = stamp.wrapping_add(1);
                            for &(t, f, sgn) in &c.sched_z.layer_ops[layer] {
                                face_stamp[f] = stamp;
                                anc_x_hz[t] = (anc_x_hz[t] + sgn * e_x[f]) % 3;
                                if anc_z_hz[t] != 0 {
                                    e_z[f] = (e_z[f] + 2 * sgn * anc_z_hz[t]) % 3;
                                    hooks_z += 1;
                                }
                                if p > 0.0 && rng.next_unit() < p {
                                    let (dfx, dfz, dax, daz) = rng.sample_pauli2();
                                    e_x[f] = (e_x[f] + dfx) % 3;
                                    e_z[f] = (e_z[f] + dfz) % 3;
                                    anc_x_hz[t] = (anc_x_hz[t] + dax) % 3;
                                    anc_z_hz[t] = (anc_z_hz[t] + daz) % 3;
                                }
                            }
                            if p > 0.0 {
                                for f in 0..c.n_faces {
                                    if face_stamp[f] != stamp && rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        e_x[f] = (e_x[f] + dx) % 3;
                                        e_z[f] = (e_z[f] + dz) % 3;
                                    }
                                }
                            }
                        }
                        for t in 0..c.n_tets {
                            let mut meas = anc_x_hz[t];
                            if p > 0.0 && rng.next_unit() < p {
                                meas = (meas + rng.sample_trit_nz()) % 3;
                            }
                            s_obs_z[t] = meas;
                        }

                        // Single-shot X-sector decode (M_X -> H_X)
                        c.mx_graph.apply(&s_obs_x, &mut sig_x);
                        decode_meta_serial_bp_osd2(
                            &c.mx_graph,
                            &s_obs_x,
                            &sig_x,
                            p_syn_nz_x,
                            p_meas_eff_x,
                            meta_iters,
                            upgraded,
                            upgraded,
                            &mut bp_mx,
                            &mut m_hat_x,
                        );
                        for ed in 0..c.n_edges {
                            s_hat_x[ed] = (s_obs_x[ed] + 2 * m_hat_x[ed]) % 3;
                        }
                        c.mx_graph.apply(&s_hat_x, &mut sig_chk_x);
                        viol_mx += sig_chk_x.iter().filter(|&&v| v != 0).count();

                        if upgraded {
                            // Serial damped GF(3) BP on H_X (soft syndrome) -> greedy peeling -> Peierls + Z-hook contraction!
                            run_gf3_serial_bp(
                                &c.hx_sparse,
                                &s_hat_x,
                                p_data_z,
                                p_res_syn_x,
                                8,
                                0.50,
                                &mut ws_hx,
                                &mut e_hat_z,
                            );
                            greedy_peel_gf3_residual(&c.hx_sparse, &s_hat_x, &mut e_hat_z, &ws_hx.post_err, 3);
                            // Compute remaining syndrome after BP+peeling
                            for f in 0..c.n_faces {
                                if e_hat_z[f] != 0 {
                                    let sub = (3 - e_hat_z[f]) % 3;
                                    for j in 0..3 {
                                        let ed = c.face_edges[f][j];
                                        s_hat_x[ed] = (s_hat_x[ed] + sub * c.face_signs[f][j]) % 3;
                                    }
                                }
                            }
                            decode_triangles_peierls(
                                c.n_edges,
                                c.n_faces,
                                &c.face_edges,
                                &c.face_signs,
                                &c.edge_to_faces_raw,
                                c.l,
                                &s_hat_x,
                                &mut e_tmp,
                            );
                            for f in 0..c.n_faces {
                                if e_tmp[f] != 0 {
                                    e_hat_z[f] = (e_hat_z[f] + e_tmp[f]) % 3;
                                    let sub = (3 - e_tmp[f]) % 3;
                                    for j in 0..3 {
                                        let ed = c.face_edges[f][j];
                                        s_hat_x[ed] = (s_hat_x[ed] + sub * c.face_signs[f][j]) % 3;
                                    }
                                }
                            }
                            c.contract_tet_hooks_x(&mut s_hat_x, &mut e_hat_z);
                        } else {
                            decode_triangles_peierls(
                                c.n_edges,
                                c.n_faces,
                                &c.face_edges,
                                &c.face_signs,
                                &c.edge_to_faces_raw,
                                c.l,
                                &s_hat_x,
                                &mut e_hat_z,
                            );
                        }
                        for f in 0..c.n_faces {
                            e_z[f] = (e_z[f] + 2 * e_hat_z[f]) % 3;
                        }

                        // Single-shot Z-sector decode (M_Z -> H_Z)
                        c.mz_graph.apply(&s_obs_z, &mut sig_z);
                        decode_meta_serial_bp_osd2(
                            &c.mz_graph,
                            &s_obs_z,
                            &sig_z,
                            p_syn_nz_z,
                            p_meas_eff_z,
                            meta_iters,
                            upgraded,
                            upgraded,
                            &mut bp_mz,
                            &mut m_hat_z,
                        );
                        for t in 0..c.n_tets {
                            s_hat_z[t] = (s_obs_z[t] + 2 * m_hat_z[t]) % 3;
                        }
                        c.mz_graph.apply(&s_hat_z, &mut sig_chk_z);
                        viol_mz += sig_chk_z.iter().filter(|&&v| v != 0).count();

                        if upgraded {
                            run_gf3_serial_bp(
                                &c.hz_sparse,
                                &s_hat_z,
                                p_data_x,
                                p_res_syn_z,
                                8,
                                0.50,
                                &mut ws_hz,
                                &mut e_hat_x,
                            );
                            greedy_peel_gf3_residual(&c.hz_sparse, &s_hat_z, &mut e_hat_x, &ws_hz.post_err, 3);
                            for f in 0..c.n_faces {
                                if e_hat_x[f] != 0 {
                                    let sub = (3 - e_hat_x[f]) % 3;
                                    for j in 0..3 {
                                        let t = c.face_tets[f][j];
                                        s_hat_z[t] = (s_hat_z[t] + sub * c.face_tet_signs[f][j]) % 3;
                                    }
                                }
                            }
                            decode_triangles_peierls(
                                c.n_tets,
                                c.n_faces,
                                &c.face_tets,
                                &c.face_tet_signs,
                                &c.tet_to_faces,
                                c.l,
                                &s_hat_z,
                                &mut e_tmp,
                            );
                            for f in 0..c.n_faces {
                                if e_tmp[f] != 0 {
                                    e_hat_x[f] = (e_hat_x[f] + e_tmp[f]) % 3;
                                    let sub = (3 - e_tmp[f]) % 3;
                                    for j in 0..3 {
                                        let t = c.face_tets[f][j];
                                        s_hat_z[t] = (s_hat_z[t] + sub * c.face_tet_signs[f][j]) % 3;
                                    }
                                }
                            }
                            c.contract_edge_link_hooks_z(&mut s_hat_z, &mut e_hat_x);
                        } else {
                            decode_triangles_peierls(
                                c.n_tets,
                                c.n_faces,
                                &c.face_tets,
                                &c.face_tet_signs,
                                &c.tet_to_faces,
                                c.l,
                                &s_hat_z,
                                &mut e_hat_x,
                            );
                            for f in 0..c.n_faces {
                                if e_hat_x[f] != 0 {
                                    let sub = (3 - e_hat_x[f]) % 3;
                                    for j in 0..3 {
                                        let t = c.face_tets[f][j];
                                        s_hat_z[t] = (s_hat_z[t] + sub * c.face_tet_signs[f][j]) % 3;
                                    }
                                }
                            }
                            c.contract_edge_link_hooks_z(&mut s_hat_z, &mut e_hat_x);
                        }
                        for f in 0..c.n_faces {
                            e_x[f] = (e_x[f] + 2 * e_hat_x[f]) % 3;
                        }
                    }

                    // Final ideal readout projection in BOTH sectors
                    c.apply_hx(&e_z, &mut s_hat_x);
                    if upgraded && s_hat_x.iter().any(|&x| x != 0) {
                        run_gf3_serial_bp(
                            &c.hx_sparse,
                            &s_hat_x,
                            p_data_z.max(0.01),
                            0.0,
                            14,
                            0.50,
                            &mut ws_hx,
                            &mut e_hat_z,
                        );
                        greedy_peel_gf3_residual(&c.hx_sparse, &s_hat_x, &mut e_hat_z, &ws_hx.post_err, 4);
                        for f in 0..c.n_faces {
                            e_z[f] = (e_z[f] + 2 * e_hat_z[f]) % 3;
                        }
                        c.apply_hx(&e_z, &mut s_hat_x);
                    }
                    decode_triangles_peierls(
                        c.n_edges,
                        c.n_faces,
                        &c.face_edges,
                        &c.face_signs,
                        &c.edge_to_faces_raw,
                        c.l,
                        &s_hat_x,
                        &mut e_hat_z,
                    );
                    for f in 0..c.n_faces {
                        e_z[f] = (e_z[f] + 2 * e_hat_z[f]) % 3;
                    }
                    c.apply_hx(&e_z, &mut s_hat_x);
                    if upgraded {
                        e_hat_z.fill(0);
                        c.contract_tet_hooks_x(&mut s_hat_x, &mut e_hat_z);
                        for f in 0..c.n_faces {
                            e_z[f] = (e_z[f] + 2 * e_hat_z[f]) % 3;
                        }
                        c.apply_hx(&e_z, &mut s_hat_x);
                    }
                    let fx = c.close_ideal_x(&mut e_z, &s_hat_x);

                    c.apply_hz(&e_x, &mut s_hat_z);
                    if upgraded && s_hat_z.iter().any(|&x| x != 0) {
                        run_gf3_serial_bp(
                            &c.hz_sparse,
                            &s_hat_z,
                            p_data_x.max(0.01),
                            0.0,
                            14,
                            0.50,
                            &mut ws_hz,
                            &mut e_hat_x,
                        );
                        greedy_peel_gf3_residual(&c.hz_sparse, &s_hat_z, &mut e_hat_x, &ws_hz.post_err, 4);
                        for f in 0..c.n_faces {
                            e_x[f] = (e_x[f] + 2 * e_hat_x[f]) % 3;
                        }
                        c.apply_hz(&e_x, &mut s_hat_z);
                    }
                    decode_triangles_peierls(
                        c.n_tets,
                        c.n_faces,
                        &c.face_tets,
                        &c.face_tet_signs,
                        &c.tet_to_faces,
                        c.l,
                        &s_hat_z,
                        &mut e_hat_x,
                    );
                    for f in 0..c.n_faces {
                        if e_hat_x[f] != 0 {
                            let sub = (3 - e_hat_x[f]) % 3;
                            for j in 0..3 {
                                let t = c.face_tets[f][j];
                                s_hat_z[t] = (s_hat_z[t] + sub * c.face_tet_signs[f][j]) % 3;
                            }
                        }
                    }
                    c.contract_edge_link_hooks_z(&mut s_hat_z, &mut e_hat_x);
                    for f in 0..c.n_faces {
                        e_x[f] = (e_x[f] + 2 * e_hat_x[f]) % 3;
                    }
                    c.apply_hz(&e_x, &mut s_hat_z);
                    let fz = c.close_ideal_z(&mut e_x, &s_hat_z);

                    if fx {
                        fail_x += 1;
                    }
                    if fz {
                        fail_z += 1;
                    }
                    if fx || fz {
                        fail_any += 1;
                    }
                }

                (fail_x, fail_z, fail_any, viol_mx, viol_mz, hooks_x, hooks_z)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut fail_x = 0usize;
    let mut fail_z = 0usize;
    let mut fail_any = 0usize;
    let mut viol_mx = 0usize;
    let mut viol_mz = 0usize;
    let mut hooks_x = 0usize;
    let mut hooks_z = 0usize;
    for (fx, fz, fa, vmx, vmz, hx, hz) in partial {
        fail_x += fx;
        fail_z += fz;
        fail_any += fa;
        viol_mx += vmx;
        viol_mz += vmz;
        hooks_x += hx;
        hooks_z += hz;
    }
    let tf = trials as f64;
    D4CircuitStats {
        l: c.l,
        mode: if upgraded { "upgraded" } else { "baseline" }.to_string(),
        p,
        trials,
        rounds,
        fail_x_sector: fail_x,
        fail_z_sector: fail_z,
        fail_any,
        rate_x: (fail_x as f64) / tf,
        ci_x: wilson_ci95(fail_x, trials),
        rate_z: (fail_z as f64) / tf,
        ci_z: wilson_ci95(fail_z, trials),
        rate_any: (fail_any as f64) / tf,
        ci_any: wilson_ci95(fail_any, trials),
        violated_mx_after_repair: viol_mx,
        violated_mz_after_repair: viol_mz,
        hook_events_x_to_data: hooks_x,
        hook_events_z_to_data: hooks_z,
    }
}

// =================================================================================================
// 2D SINGLE-ROUND TORIC CONTROL UNDER IDENTICAL 80-PAULI SUM_3 NOISE
// =================================================================================================

#[derive(Clone, Debug)]
pub struct Toric2DCircuitStats {
    pub l: usize,
    pub p: f64,
    pub trials: usize,
    pub rounds: usize,
    pub fail_x_sector: usize,
    pub fail_z_sector: usize,
    pub fail_any: usize,
    pub rate_x: f64,
    pub ci_x: [f64; 2],
    pub rate_z: f64,
    pub ci_z: [f64; 2],
    pub rate_any: f64,
    pub ci_any: [f64; 2],
}

pub fn eval_2d_toric_circuit_level(
    l: usize,
    p: f64,
    rounds: usize,
    trials: usize,
    seed: u64,
) -> Toric2DCircuitStats {
    let n_v = l * l;
    let n_e = 2 * n_v;

    let mut star_sched = vec![[(0usize, 0u8); 4]; n_v];
    let mut plaq_sched = vec![[(0usize, 0u8); 4]; n_v];
    for y in 0..l {
        for x in 0..l {
            let u = x + l * y;
            let xm = (x + l - 1) % l;
            let ym = (y + l - 1) % l;
            let xp = (x + 1) % l;
            let yp = (y + 1) % l;
            star_sched[u] = [
                (2 * u + 1, 2),
                (2 * u + 0, 2),
                (2 * (xm + l * y) + 0, 1),
                (2 * (x + l * ym) + 1, 1),
            ];
            plaq_sched[u] = [
                (2 * u + 0, 1),
                (2 * (xp + l * y) + 1, 1),
                (2 * (x + l * yp) + 0, 2),
                (2 * u + 1, 2),
            ];
        }
    }

    let pair_defects_2d = |s_work: &mut [u8], e_tgt: &mut [u8], is_dual: bool| {
        let mut defects: Vec<usize> = (0..n_v).filter(|&v| s_work[v] != 0).collect();
        while defects.len() >= 2 {
            let mut bi = 0usize;
            let mut bj = 1usize;
            let mut bsc = usize::MAX;
            for i in 0..defects.len() {
                let u = defects[i];
                let (ux, uy) = (u % l, u / l);
                for j in (i + 1)..defects.len() {
                    let v = defects[j];
                    let (vx, vy) = (v % l, v / l);
                    let dx = ux.abs_diff(vx).min(l - ux.abs_diff(vx));
                    let dy = uy.abs_diff(vy).min(l - uy.abs_diff(vy));
                    let opp = (s_work[u] + s_work[v]) % 3 == 0;
                    let sc = 2 * (dx + dy) + if opp { 0 } else { 1 };
                    if sc < bsc {
                        bsc = sc;
                        bi = i;
                        bj = j;
                    }
                }
            }
            let u = defects[bi];
            let v = defects[bj];
            let q = s_work[u];
            let (mut cx, mut cy) = (u % l, u / l);
            let (tx, ty) = (v % l, v / l);
            let dx_fwd = (tx + l - cx) % l;
            let step_x = if dx_fwd <= l / 2 { 1isize } else { -1 };
            while cx != tx {
                let nx = ((cx as isize + step_x).rem_euclid(l as isize)) as usize;
                if !is_dual {
                    if step_x == 1 {
                        let e = 2 * (cx + l * cy) + 0;
                        e_tgt[e] = (e_tgt[e] + q) % 3;
                    } else {
                        let e = 2 * (nx + l * cy) + 0;
                        e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                    }
                } else if step_x == 1 {
                    let e = 2 * (nx + l * cy) + 1;
                    e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                } else {
                    let e = 2 * (cx + l * cy) + 1;
                    e_tgt[e] = (e_tgt[e] + q) % 3;
                }
                cx = nx;
            }
            let dy_fwd = (ty + l - cy) % l;
            let step_y = if dy_fwd <= l / 2 { 1isize } else { -1 };
            while cy != ty {
                let ny = ((cy as isize + step_y).rem_euclid(l as isize)) as usize;
                if !is_dual {
                    if step_y == 1 {
                        let e = 2 * (cx + l * cy) + 1;
                        e_tgt[e] = (e_tgt[e] + q) % 3;
                    } else {
                        let e = 2 * (cx + l * ny) + 1;
                        e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                    }
                } else if step_y == 1 {
                    let e = 2 * (cx + l * ny) + 0;
                    e_tgt[e] = (e_tgt[e] + q) % 3;
                } else {
                    let e = 2 * (cx + l * cy) + 0;
                    e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                }
                cy = ny;
            }
            s_work[u] = 0;
            s_work[v] = (s_work[v] + q) % 3;
            defects.remove(bj);
            defects.remove(bi);
            if s_work[v] != 0 {
                defects.push(v);
            }
        }
    };

    let mut fail_x = 0usize;
    let mut fail_z = 0usize;
    let mut fail_any = 0usize;
    let mut e_x = vec![0u8; n_e];
    let mut e_z = vec![0u8; n_e];
    let mut anc_x = vec![0u8; n_v];
    let mut anc_z = vec![0u8; n_v];
    let mut s_x = vec![0u8; n_v];
    let mut s_z = vec![0u8; n_v];
    let mut edge_stamp = vec![0u32; n_e];
    let mut stamp = 0u32;

    for tr in 0..trials {
        let mut rng = DetRng::from_stream(seed, tr as u64);
        e_x.fill(0);
        e_z.fill(0);
        for _r in 0..rounds {
            for u in 0..n_v {
                anc_x[u] = 0;
                anc_z[u] = if p > 0.0 && rng.next_unit() < p { rng.sample_trit_nz() } else { 0 };
            }
            for layer in 0..4usize {
                stamp = stamp.wrapping_add(1);
                for u in 0..n_v {
                    let (e, sgn) = star_sched[u][layer];
                    edge_stamp[e] = stamp;
                    if anc_x[u] != 0 {
                        e_x[e] = (e_x[e] + sgn * anc_x[u]) % 3;
                    }
                    anc_z[u] = (anc_z[u] + 2 * sgn * e_z[e]) % 3;
                    if p > 0.0 && rng.next_unit() < p {
                        let (dax, daz, dex, dez) = rng.sample_pauli2();
                        anc_x[u] = (anc_x[u] + dax) % 3;
                        anc_z[u] = (anc_z[u] + daz) % 3;
                        e_x[e] = (e_x[e] + dex) % 3;
                        e_z[e] = (e_z[e] + dez) % 3;
                    }
                }
                if p > 0.0 {
                    for e in 0..n_e {
                        if edge_stamp[e] != stamp && rng.next_unit() < p {
                            let (dx, dz) = rng.sample_pauli1();
                            e_x[e] = (e_x[e] + dx) % 3;
                            e_z[e] = (e_z[e] + dz) % 3;
                        }
                    }
                }
            }
            for u in 0..n_v {
                let mut meas = (3 - anc_z[u]) % 3;
                if p > 0.0 && rng.next_unit() < p {
                    meas = (meas + rng.sample_trit_nz()) % 3;
                }
                s_x[u] = meas;
            }

            for u in 0..n_v {
                anc_x[u] = if p > 0.0 && rng.next_unit() < p { rng.sample_trit_nz() } else { 0 };
                anc_z[u] = 0;
            }
            for layer in 0..4usize {
                stamp = stamp.wrapping_add(1);
                for u in 0..n_v {
                    let (e, sgn) = plaq_sched[u][layer];
                    edge_stamp[e] = stamp;
                    anc_x[u] = (anc_x[u] + sgn * e_x[e]) % 3;
                    if anc_z[u] != 0 {
                        e_z[e] = (e_z[e] + 2 * sgn * anc_z[u]) % 3;
                    }
                    if p > 0.0 && rng.next_unit() < p {
                        let (dex, dez, dax, daz) = rng.sample_pauli2();
                        e_x[e] = (e_x[e] + dex) % 3;
                        e_z[e] = (e_z[e] + dez) % 3;
                        anc_x[u] = (anc_x[u] + dax) % 3;
                        anc_z[u] = (anc_z[u] + daz) % 3;
                    }
                }
                if p > 0.0 {
                    for e in 0..n_e {
                        if edge_stamp[e] != stamp && rng.next_unit() < p {
                            let (dx, dz) = rng.sample_pauli1();
                            e_x[e] = (e_x[e] + dx) % 3;
                            e_z[e] = (e_z[e] + dz) % 3;
                        }
                    }
                }
            }
            for u in 0..n_v {
                let mut meas = anc_x[u];
                if p > 0.0 && rng.next_unit() < p {
                    meas = (meas + rng.sample_trit_nz()) % 3;
                }
                s_z[u] = meas;
            }
            pair_defects_2d(&mut s_x, &mut e_z, false);
            pair_defects_2d(&mut s_z, &mut e_x, true);
        }

        for u in 0..n_v {
            let mut sx = 0u8;
            for &(e, sgn) in &star_sched[u] {
                sx = (sx + sgn * e_z[e]) % 3;
            }
            s_x[u] = sx;
            let mut sz = 0u8;
            for &(e, sgn) in &plaq_sched[u] {
                sz = (sz + sgn * e_x[e]) % 3;
            }
            s_z[u] = sz;
        }
        pair_defects_2d(&mut s_x, &mut e_z, false);
        pair_defects_2d(&mut s_z, &mut e_x, true);

        // Recompute syndromes from corrected errors before evaluating logical failure
        for u in 0..n_v {
            let mut sx = 0u8;
            for &(e, sgn) in &star_sched[u] {
                sx = (sx + sgn * e_z[e]) % 3;
            }
            s_x[u] = sx;
            let mut sz = 0u8;
            for &(e, sgn) in &plaq_sched[u] {
                sz = (sz + sgn * e_x[e]) % 3;
            }
            s_z[u] = sz;
        }

        let mut lz0 = 0u8;
        let mut lz1 = 0u8;
        let mut lx0 = 0u8;
        let mut lx1 = 0u8;
        for i in 0..l {
            lz0 = (lz0 + e_z[2 * (0 + l * i) + 0]) % 3;
            lz1 = (lz1 + e_z[2 * (i + l * 0) + 1]) % 3;
            lx0 = (lx0 + e_x[2 * (i + l * 0) + 0]) % 3;
            lx1 = (lx1 + e_x[2 * (0 + l * i) + 1]) % 3;
        }
        let fx = lz0 != 0 || lz1 != 0 || s_x.iter().any(|&v| v != 0);
        let fz = lx0 != 0 || lx1 != 0 || s_z.iter().any(|&v| v != 0);
        if fx {
            fail_x += 1;
        }
        if fz {
            fail_z += 1;
        }
        if fx || fz {
            fail_any += 1;
        }
    }

    let tf = trials as f64;
    Toric2DCircuitStats {
        l,
        p,
        trials,
        rounds,
        fail_x_sector: fail_x,
        fail_z_sector: fail_z,
        fail_any,
        rate_x: (fail_x as f64) / tf,
        ci_x: wilson_ci95(fail_x, trials),
        rate_z: (fail_z as f64) / tf,
        ci_z: wilson_ci95(fail_z, trials),
        rate_any: (fail_any as f64) / tf,
        ci_any: wilson_ci95(fail_any, trials),
    }
}
