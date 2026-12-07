use crate::covers::ChainComplex4D;
use crate::gf3_core::{wilson_ci95, DetRng};
use std::collections::{HashMap, VecDeque};

const D4_POS_ROOTS: [[i32; 4]; 12] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [1, 0, 1, 0], [1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [0, 1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, 0, 1, 1], [0, 0, 1, -1],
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
fn mod_pos(x: i32, m: usize) -> usize {
    x.rem_euclid(m as i32) as usize
}

/// Build the exact 5-term cellular chain complex of the 4D `D_4 {3,3,4,3}` honeycomb on `T^4`
/// (`f = (L^4, 12 L^4, 32 L^4, 24 L^4, 3 L^4)`, `b = (1, 4, 6, 4, 1)`), with exact `Z` and `GF(3)`
/// boundaries so it runs directly inside the unified 80-Pauli `SUM_3` single-shot circuit harness.
pub fn build_d4_chain_complex(l: usize) -> ChainComplex4D {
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
    let mut d1_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n_verts];
    for u in 0..n_verts {
        let cu = decode_v(u);
        for r in 0..12 {
            let d = roots_n[r];
            let v = encode_v(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]);
            let eid = 12 * u + r;
            if u != v {
                d1_rows_z[u].push((eid, -1));
                d1_rows_z[v].push((eid, 1));
            }
        }
    }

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

    let get_edge_along_root = |u: usize, r: usize| -> (usize, i32) {
        if r < 12 {
            (12 * u + r, 1)
        } else {
            let d = roots_n[r];
            let cu = decode_v(u);
            let v = encode_v(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]);
            (12 * v + (r - 12), -1)
        }
    };

    let tri_edge_boundary = |u: usize, r1: usize, r2: usize| {
        let cu = decode_v(u);
        let d1 = roots_n[r1];
        let v1 = encode_v(cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]);
        let r12 = root_map[&[
            roots[r2][0] - roots[r1][0],
            roots[r2][1] - roots[r1][1],
            roots[r2][2] - roots[r1][2],
            roots[r2][3] - roots[r1][3],
        ]];
        let (e01, s01) = get_edge_along_root(u, r1);
        let (e12, s12) = get_edge_along_root(v1, r12);
        let (e02, s02) = get_edge_along_root(u, r2);
        let mut key = [e01, e12, e02];
        key.sort_unstable();
        (key, [e01, e12, e02], [s01, s12, -s02])
    };

    let mut face_by_key: HashMap<[usize; 3], (usize, [usize; 3], [i32; 3])> = HashMap::new();
    let mut face_edges = Vec::with_capacity(32 * n_verts);
    let mut face_signs = Vec::with_capacity(32 * n_verts);

    for u in 0..n_verts {
        for &(r1, r2) in &tri_pairs {
            let (key, es, ss) = tri_edge_boundary(u, r1, r2);
            if face_by_key.contains_key(&key) {
                continue;
            }
            let fid = face_edges.len();
            face_by_key.insert(key, (fid, es, ss));
            face_edges.push(es);
            face_signs.push(ss);
        }
    }
    let n_faces = face_edges.len();
    assert_eq!(n_faces, 32 * n_verts);

    let mut d2_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n_edges];
    for fid in 0..n_faces {
        for j in 0..3 {
            d2_rows_z[face_edges[fid][j]].push((fid, face_signs[fid][j]));
        }
    }

    let match_face_sign = |u: usize, r_a: usize, r_b: usize| -> (usize, i32) {
        let (key, es, ss) = tri_edge_boundary(u, r_a, r_b);
        let &(fid, rec_e, rec_s) = &face_by_key[&key];
        let mut stored_s = 0i32;
        for j in 0..3 {
            if rec_e[j] == es[0] {
                stored_s = rec_s[j];
            }
        }
        (fid, if stored_s == ss[0] { 1 } else { -1 })
    };

    let mut tet_by_key: HashMap<[usize; 4], (usize, [usize; 4], [i32; 4])> = HashMap::new();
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
            let ss = [m0, -m1, m2, -m3];
            tet_by_key.insert(key, (tid, fs, ss));
            tet_faces.push(fs);
            tet_signs.push(ss);
        }
    }
    let n_tets = tet_faces.len();
    assert_eq!(n_tets, 24 * n_verts);

    let mut d3_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(n_tets);
    for tid in 0..n_tets {
        let mut col = Vec::with_capacity(4);
        for j in 0..4 {
            col.push((tet_faces[tid][j], tet_signs[tid][j]));
        }
        d3_cols_z.push(col);
    }

    let cell4_specs: [([i32; 4], [[i32; 4]; 4]); 3] = [
        ([2, 0, 0, 0], [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]),
        ([1, 1, 1, 1], [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]]),
        ([1, 1, 1, -1], [[1, 1, 1, -1], [1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, 1, 1]]),
    ];
    let n_cells4 = 3 * n_verts;
    let mut cell4_tets = vec![[0usize; 16]; n_cells4];
    let mut cell4_signs = vec![[0i32; 16]; n_cells4];
    let mut tet_inc: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n_tets];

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
                for k in 0..4 {
                    for j in 0..4 {
                        xs[k][j] = (c2[j] + s_vec[k] * axes2[k][j]) / 2;
                    }
                }
                let n0 = x_to_d4_basis(xs[0]);
                let v0 = encode_v(cu[0] + n0[0], cu[1] + n0[1], cu[2] + n0[2], cu[3] + n0[3]);
                let r1 = root_map[&[xs[1][0] - xs[0][0], xs[1][1] - xs[0][1], xs[1][2] - xs[0][2], xs[1][3] - xs[0][3]]];
                let r2 = root_map[&[xs[2][0] - xs[0][0], xs[2][1] - xs[0][1], xs[2][2] - xs[0][2], xs[2][3] - xs[0][3]]];
                let r3 = root_map[&[xs[3][0] - xs[0][0], xs[3][1] - xs[0][1], xs[3][2] - xs[0][2], xs[3][3] - xs[0][3]]];
                let r12 = root_map[&[xs[2][0] - xs[1][0], xs[2][1] - xs[1][1], xs[2][2] - xs[1][2], xs[2][3] - xs[1][3]]];
                let r13 = root_map[&[xs[3][0] - xs[1][0], xs[3][1] - xs[1][1], xs[3][2] - xs[1][2], xs[3][3] - xs[1][3]]];
                let d1 = roots_n[r1];
                let v1 = encode_v(cu[0] + n0[0] + d1[0], cu[1] + n0[1] + d1[1], cu[2] + n0[2] + d1[2], cu[3] + n0[3] + d1[3]);
                let (f0, m0) = match_face_sign(v1, r12, r13);
                let (f1, _) = match_face_sign(v0, r2, r3);
                let (f2, _) = match_face_sign(v0, r1, r3);
                let (f3, _) = match_face_sign(v0, r1, r2);
                let mut tkey = [f0, f1, f2, f3];
                tkey.sort_unstable();
                let &(tid, rec_f, rec_s) = &tet_by_key[&tkey];
                let mut stored_s = 0i32;
                for j in 0..4 {
                    if rec_f[j] == f0 {
                        stored_s = rec_s[j];
                    }
                }
                let tet_rel = if stored_s == m0 { 1i32 } else { -1i32 };
                let parity = s_vec[0] * s_vec[1] * s_vec[2] * s_vec[3];
                let sgn = parity * tet_rel;
                cell4_tets[cid][mask_i] = tid;
                cell4_signs[cid][mask_i] = sgn;
                tet_inc[tid].push((cid, sgn));
            }
        }
    }

    let mut c4_orient = vec![0i32; n_cells4];
    c4_orient[0] = 1;
    let mut oq = VecDeque::new();
    oq.push_back(0usize);
    while let Some(c) = oq.pop_front() {
        let oc = c4_orient[c];
        for m in 0..16 {
            let tid = cell4_tets[c][m];
            let s_c = cell4_signs[c][m];
            for &(other_c, s_o) in &tet_inc[tid] {
                if other_c == c {
                    continue;
                }
                let want = -oc * s_c * s_o;
                if c4_orient[other_c] == 0 {
                    c4_orient[other_c] = want;
                    oq.push_back(other_c);
                } else {
                    assert_eq!(c4_orient[other_c], want, "D4 4-torus must be orientable");
                }
            }
        }
    }

    let mut d4_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(n_cells4);
    for c in 0..n_cells4 {
        let oc = c4_orient[c];
        let mut col = Vec::with_capacity(16);
        for m in 0..16 {
            col.push((cell4_tets[c][m], oc * cell4_signs[c][m]));
        }
        d4_cols_z.push(col);
    }

    let smallest_prime_factor = |n: usize| -> usize {
        let mut d = 2usize;
        while d * d <= n {
            if n % d == 0 {
                return d;
            }
            d += 1;
        }
        n
    };
    let involution_count = if l % 2 == 0 { 15 } else { 0 };
    let min_nontrivial_order = smallest_prime_factor(l);

    ChainComplex4D {
        name: format!("4D D_4 {{3,3,4,3}} (L={l})"),
        family: "Flat 4D D_4 {3,3,4,3}".to_string(),
        deck_group: format!("Z_{l}^4"),
        is_non_abelian: false,
        cover_degree: n_verts,
        involution_count,
        min_nontrivial_order,
        f0: n_verts,
        f1: n_edges,
        f2: n_faces,
        f3: n_tets,
        f4: n_cells4,
        d1_rows_z,
        d2_rows_z,
        d3_cols_z,
        d4_cols_z,
        base_pent_of: Vec::new(),
    }
}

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

pub fn toric_2d_schedules(l: usize) -> (Vec<[(usize, u8); 4]>, Vec<[(usize, u8); 4]>) {
    let n_v = l * l;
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
                (2 * u + 0, 1),
                (2 * u + 1, 1),
                (2 * (xm + l * y) + 0, 2),
                (2 * (x + l * ym) + 1, 2),
            ];
            plaq_sched[u] = [
                (2 * u + 0, 1),
                (2 * (xp + l * y) + 1, 1),
                (2 * (x + l * yp) + 0, 2),
                (2 * u + 1, 2),
            ];
        }
    }
    (star_sched, plaq_sched)
}

pub fn compute_toric_2d_syndrome(sched: &[[(usize, u8); 4]], e: &[u8], out: &mut [u8]) {
    for (u, row) in sched.iter().enumerate() {
        let mut s = 0u8;
        for &(edge, sgn) in row {
            s = (s + sgn * e[edge]) % 3;
        }
        out[u] = s;
    }
}

/// Pair and cancel 2D qutrit toric code defects consistent with `toric_2d_schedules`:
/// - `!is_dual` decodes `e_z` from star syndromes `s_x = H_X e_z` (`+1` outgoing, `-1` incoming).
/// - `is_dual` decodes `e_x` from plaquette syndromes `s_z = H_Z e_x` (`+1` bottom/right, `-1` top/left).
pub fn pair_defects_2d(l: usize, s_work: &mut [u8], e_tgt: &mut [u8], is_dual: bool) {
    let n_v = l * l;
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
                    e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                } else {
                    let e = 2 * (nx + l * cy) + 0;
                    e_tgt[e] = (e_tgt[e] + q) % 3;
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
                    e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                } else {
                    let e = 2 * (cx + l * ny) + 1;
                    e_tgt[e] = (e_tgt[e] + q) % 3;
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
    let (star_sched, plaq_sched) = toric_2d_schedules(l);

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
            // 1. Star (H_X) extraction over 4 exact edge-disjoint Konig layers + per-layer idle noise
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

            // 2. Plaquette (H_Z) extraction over 4 exact edge-disjoint Konig layers + per-layer idle noise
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

            pair_defects_2d(l, &mut s_x, &mut e_z, false);
            pair_defects_2d(l, &mut s_z, &mut e_x, true);
        }

        // Ideal final syndrome measurement and decoding
        compute_toric_2d_syndrome(&star_sched, &e_z, &mut s_x);
        compute_toric_2d_syndrome(&plaq_sched, &e_x, &mut s_z);
        pair_defects_2d(l, &mut s_x, &mut e_z, false);
        pair_defects_2d(l, &mut s_z, &mut e_x, true);

        // Recompute exact syndromes H_X e_z and H_Z e_x from corrected errors before logical check!
        compute_toric_2d_syndrome(&star_sched, &e_z, &mut s_x);
        compute_toric_2d_syndrome(&plaq_sched, &e_x, &mut s_z);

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
