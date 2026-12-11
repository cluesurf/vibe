use crate::gf3_core::{
    apply_gf3_rows, compute_edge_disjoint_schedule, decode_gf3_serial_bp_osd2,
    decode_meta_serial_bp_osd2, det4, gf3_rank, greedy_peel_gf3_residual, hamming_weight,
    run_gf3_serial_bp, sparse_from_dense, to_gf3_sparse, transpose_sparse_z, v4_dot, v4_neg,
    v4_scale, v4_sub, weight_histogram, wilson_ci95, BitPackedGF3Span, DetRng,
    EdgeDisjointSchedule, GF3SpanScratch, GF3SparseParity, MetaBpWorkspace, OrientedMetaGraph,
    SerialBpWorkspace, Vec4, ZPhi,
};
use rayon::prelude::*;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, HashMap, VecDeque};
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. EXACT 120-CELL / 600-CELL GEOMETRY OVER Z[phi]
// =================================================================================================

pub struct Polytope120 {
    pub verts: Vec<Vec4>,
    pub neg: Vec<usize>,
    pub refl: Vec<Vec<usize>>,
    pub pentagons: Vec<[usize; 2]>,
    pub pent_map: HashMap<[usize; 2], usize>,
    pub edges: Vec<[usize; 3]>,
    pub edge_map: HashMap<[usize; 3], usize>,
    pub p_verts: Vec<[usize; 4]>,
    pub p_vert_map: HashMap<[usize; 4], usize>,
    pub edge_endpoints: Vec<([usize; 2], [usize; 2])>,
    pub pent_edges: Vec<Vec<(usize, usize)>>,
    pub dodec_pents: Vec<Vec<(usize, usize)>>,
}

pub fn build_polytope_120() -> Polytope120 {
    let mut set = BTreeSet::<Vec4>::new();
    let z = ZPhi::ZERO;
    let one = ZPhi::ONE;
    let two = ZPhi::new(2, 0);
    let phi = ZPhi::PHI;
    let phi_inv = ZPhi::new(-1, 1);

    for i in 0..4 {
        for &s in &[two, two.neg()] {
            let mut v = [z; 4];
            v[i] = s;
            set.insert(v);
        }
    }
    for m in 0..16 {
        let mut v = [z; 4];
        for i in 0..4 {
            v[i] = if (m & (1 << i)) != 0 { one } else { one.neg() };
        }
        set.insert(v);
    }
    let even_perms: [[usize; 4]; 12] = [
        [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
        [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
        [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
        [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0],
    ];
    for p in &even_perms {
        for m in 0..8 {
            let s0 = if (m & 1) != 0 { phi } else { phi.neg() };
            let s1 = if (m & 2) != 0 { one } else { one.neg() };
            let s2 = if (m & 4) != 0 { phi_inv } else { phi_inv.neg() };
            let mut v = [z; 4];
            v[p[0]] = s0;
            v[p[1]] = s1;
            v[p[2]] = s2;
            v[p[3]] = z;
            set.insert(v);
        }
    }

    let verts: Vec<Vec4> = set.into_iter().collect();
    assert_eq!(verts.len(), 120);
    let mut vmap = HashMap::<Vec4, usize>::new();
    for (i, &v) in verts.iter().enumerate() {
        assert_eq!(v4_dot(v, v), ZPhi::new(4, 0));
        vmap.insert(v, i);
    }

    let neg: Vec<usize> = verts.iter().map(|&v| *vmap.get(&v4_neg(v)).unwrap()).collect();

    let target_dot = ZPhi::new(0, 2);
    let mut adj_mat = vec![vec![false; 120]; 120];
    let mut adj_list = vec![Vec::new(); 120];
    for i in 0..120 {
        for j in (i + 1)..120 {
            if v4_dot(verts[i], verts[j]) == target_dot {
                adj_mat[i][j] = true;
                adj_mat[j][i] = true;
                adj_list[i].push(j);
                adj_list[j].push(i);
            }
        }
        assert_eq!(adj_list[i].len(), 12);
    }

    let mut refl = vec![vec![0usize; 120]; 120];
    for u in 0..120 {
        for x in 0..120 {
            let c = v4_dot(verts[x], verts[u]).div2_exact();
            let rx = v4_sub(verts[x], v4_scale(c, verts[u]));
            refl[u][x] = *vmap.get(&rx).expect("Reflection preserves 600-cell");
        }
    }

    let mut pentagons = Vec::with_capacity(720);
    let mut pent_map = HashMap::with_capacity(720);
    let mut edges = Vec::with_capacity(1200);
    let mut edge_map = HashMap::with_capacity(1200);
    let mut p_verts = Vec::with_capacity(600);
    let mut p_vert_map = HashMap::with_capacity(600);

    for a in 0..120 {
        for &b in &adj_list[a] {
            if b <= a {
                continue;
            }
            let pid = pentagons.len();
            pentagons.push([a, b]);
            pent_map.insert([a, b], pid);
            for &c in &adj_list[b] {
                if c <= b || !adj_mat[a][c] {
                    continue;
                }
                let eid = edges.len();
                edges.push([a, b, c]);
                edge_map.insert([a, b, c], eid);
                for &d in &adj_list[c] {
                    if d <= c || !adj_mat[a][d] || !adj_mat[b][d] {
                        continue;
                    }
                    let vid = p_verts.len();
                    p_verts.push([a, b, c, d]);
                    p_vert_map.insert([a, b, c, d], vid);
                }
            }
        }
    }
    assert_eq!(pentagons.len(), 720);
    assert_eq!(edges.len(), 1200);
    assert_eq!(p_verts.len(), 600);

    let mut edge_endpoints = Vec::with_capacity(1200);
    for &[a, b, c] in &edges {
        let mut common = Vec::new();
        for &d in &adj_list[a] {
            if adj_mat[b][d] && adj_mat[c][d] {
                let mut quad = [a, b, c, d];
                quad.sort();
                let vid = *p_vert_map.get(&quad).unwrap();
                common.push((vid, d));
            }
        }
        assert_eq!(common.len(), 2);
        common.sort_by_key(|&(vid, _)| vid);
        edge_endpoints.push(([common[0].0, common[1].0], [common[0].1, common[1].1]));
    }

    let mut pent_edges = Vec::with_capacity(720);
    for &[a, b] in &pentagons {
        let mut inc = Vec::new();
        for &c in &adj_list[a] {
            if adj_mat[b][c] {
                let mut tri = [a, b, c];
                tri.sort();
                let eid = *edge_map.get(&tri).unwrap();
                inc.push((eid, c));
            }
        }
        assert_eq!(inc.len(), 5);
        pent_edges.push(inc);
    }

    let mut dodec_pents = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::new();
        for &v in &adj_list[u] {
            let pair = if u < v { [u, v] } else { [v, u] };
            let pid = *pent_map.get(&pair).unwrap();
            inc.push((pid, v));
        }
        assert_eq!(inc.len(), 12);
        dodec_pents.push(inc);
    }

    Polytope120 {
        verts,
        neg,
        refl,
        pentagons,
        pent_map,
        edges,
        edge_map,
        p_verts,
        p_vert_map,
        edge_endpoints,
        pent_edges,
        dodec_pents,
    }
}

// =================================================================================================
// 2. DAVIS {5,3,3,5} BASE & FINITE-INDEX COVER CONSTRUCTORS
// =================================================================================================

pub struct DavisBaseData {
    pub gen_idx: Vec<usize>,
    pub gen_dir: Vec<i32>,
    pub canon_u: Vec<usize>,
    pub pent_relators: Vec<Vec<(usize, i32)>>,
    pub pent_orbit: Vec<usize>,
    pub edge_oriented_verts: Vec<(usize, usize)>,
    pub pent_edge_signs: Vec<Vec<(usize, i32)>>,
    pub dodec_pent_signs: Vec<Vec<(usize, i32)>>,
}

pub fn build_davis_base(p120: &Polytope120) -> DavisBaseData {
    let mut gen_idx = vec![0usize; 120];
    let mut gen_dir = vec![0i32; 120];
    let mut canon_u = Vec::with_capacity(60);
    for u in 0..120 {
        let nu = p120.neg[u];
        if u < nu {
            let gid = canon_u.len();
            canon_u.push(u);
            gen_idx[u] = gid;
            gen_dir[u] = 1;
            gen_idx[nu] = gid;
            gen_dir[nu] = -1;
        }
    }
    assert_eq!(canon_u.len(), 60);

    let mut pent_orbit = vec![usize::MAX; 720];
    let mut pent_relators = Vec::with_capacity(144);
    for p0 in 0..720 {
        if pent_orbit[p0] != usize::MAX {
            continue;
        }
        let oid = pent_relators.len();
        let [a0, b0] = p120.pentagons[p0];
        let mut cur_a = a0;
        let mut cur_b = b0;
        let mut cycle = Vec::new();
        let mut relator = Vec::new();
        for _step in 0..5 {
            let pair = if cur_a < cur_b { [cur_a, cur_b] } else { [cur_b, cur_a] };
            let pid = *p120.pent_map.get(&pair).unwrap();
            cycle.push(pid);
            let target = p120.neg[cur_a];
            relator.push((gen_idx[target], gen_dir[target]));
            let next_a = p120.refl[cur_a][cur_b];
            let next_b = p120.neg[cur_a];
            cur_a = next_a;
            cur_b = next_b;
        }
        assert_eq!(cur_a, a0);
        assert_eq!(cur_b, b0);
        for &pid in &cycle {
            pent_orbit[pid] = oid;
        }
        pent_relators.push(relator);
    }
    assert_eq!(pent_relators.len(), 144);

    let mut edge_orbit = vec![usize::MAX; 1200];
    let mut edge_oriented_verts = vec![(0usize, 0usize); 1200];
    let mut edge_dir_vec = vec![[ZPhi::ZERO; 4]; 1200];
    let mut n_edge_orbits = 0usize;

    for e0 in 0..1200 {
        if edge_orbit[e0] != usize::MAX {
            continue;
        }
        let oid = n_edge_orbits;
        n_edge_orbits += 1;
        let ([v0, v1], [z0, z1]) = p120.edge_endpoints[e0];
        let rep_dir = v4_sub(p120.verts[z1], p120.verts[z0]);
        let mut q = VecDeque::new();
        edge_orbit[e0] = oid;
        edge_oriented_verts[e0] = (v0, v1);
        edge_dir_vec[e0] = rep_dir;
        q.push_back(e0);
        let mut count = 0usize;
        while let Some(e) = q.pop_front() {
            count += 1;
            let tri = p120.edges[e];
            for &a in &tri {
                let mut ntri = [
                    p120.refl[a][tri[0]],
                    p120.refl[a][tri[1]],
                    p120.refl[a][tri[2]],
                ];
                ntri.sort();
                let ne = *p120.edge_map.get(&ntri).unwrap();
                if edge_orbit[ne] == usize::MAX {
                    edge_orbit[ne] = oid;
                    let ([nv0, nv1], [nz0, nz1]) = p120.edge_endpoints[ne];
                    let d = v4_sub(p120.verts[nz1], p120.verts[nz0]);
                    if d == rep_dir {
                        edge_oriented_verts[ne] = (nv0, nv1);
                        edge_dir_vec[ne] = d;
                    } else {
                        assert_eq!(v4_neg(d), rep_dir);
                        edge_oriented_verts[ne] = (nv1, nv0);
                        edge_dir_vec[ne] = v4_neg(d);
                    }
                    q.push_back(ne);
                }
            }
        }
        assert_eq!(count, 20);
    }
    assert_eq!(n_edge_orbits, 60);

    let mut orbit_frame = vec![([ZPhi::ZERO; 4], [ZPhi::ZERO; 4]); 144];
    let mut orbit_done = vec![false; 144];
    for p in 0..720 {
        let oid = pent_orbit[p];
        if orbit_done[oid] {
            continue;
        }
        let [u, v] = p120.pentagons[p];
        let e0 = p120.pent_edges[p][0].0;
        let t1 = edge_dir_vec[e0];
        let mut t2 = [ZPhi::ZERO; 4];
        for &(ek, _) in &p120.pent_edges[p][1..] {
            let cand = edge_dir_vec[ek];
            if det4(p120.verts[u], p120.verts[v], t1, cand).sign() != 0 {
                t2 = cand;
                break;
            }
        }
        orbit_frame[oid] = (t1, t2);
        orbit_done[oid] = true;
    }

    let mut pent_edge_signs = Vec::with_capacity(720);
    for p in 0..720 {
        let [u, v] = p120.pentagons[p];
        let (t1, t2) = orbit_frame[pent_orbit[p]];
        let s_frame = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
        assert_ne!(s_frame, 0);
        let mut inc = Vec::with_capacity(5);
        for &(eid, w) in &p120.pent_edges[p] {
            let s_edge = det4(p120.verts[u], p120.verts[v], p120.verts[w], edge_dir_vec[eid]).sign();
            assert_ne!(s_edge, 0);
            inc.push((eid, s_edge * s_frame));
        }
        pent_edge_signs.push(inc);
    }

    let mut dodec_pent_signs = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::with_capacity(12);
        for &(pid, v) in &p120.dodec_pents[u] {
            let (t1, t2) = orbit_frame[pent_orbit[pid]];
            let sgn = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
            assert_ne!(sgn, 0);
            inc.push((pid, sgn));
        }
        dodec_pent_signs.push(inc);
    }

    DavisBaseData {
        gen_idx,
        gen_dir,
        canon_u,
        pent_relators,
        pent_orbit,
        edge_oriented_verts,
        pent_edge_signs,
        dodec_pent_signs,
    }
}

pub struct ChainComplex4D {
    pub name: String,
    pub family: String,
    pub deck_group: String,
    pub is_non_abelian: bool,
    pub cover_degree: usize,
    pub base_chi: i64,
    pub involution_count: usize,
    pub min_nontrivial_order: usize,
    pub n_orbit_reps: usize,
    pub f0: usize,
    pub f1: usize,
    pub f2: usize,
    pub f3: usize,
    pub f4: usize,
    pub d1_rows_z: Vec<Vec<(usize, i32)>>,
    pub d2_rows_z: Vec<Vec<(usize, i32)>>,
    pub d3_cols_z: Vec<Vec<(usize, i32)>>,
    pub d4_cols_z: Vec<Vec<(usize, i32)>>,
    pub base_pent_of: Vec<usize>,
}

pub fn group_order_diagnostics(m: usize, group_mul: &dyn Fn(usize, usize) -> usize) -> (usize, usize) {
    if m <= 1 {
        return (0, 1);
    }
    let mut involutions = 0usize;
    let mut min_ord = usize::MAX;
    for g in 1..m {
        let mut cur = g;
        let mut ord = 1usize;
        while cur != 0 {
            cur = group_mul(cur, g);
            ord += 1;
            assert!(ord <= m, "Group element order exceeded group size");
        }
        if ord == 2 {
            involutions += 1;
        }
        if ord < min_ord {
            min_ord = ord;
        }
    }
    (involutions, min_ord)
}

/// Build an exact regular finite-index cover of `M_Davis {5,3,3,5}` with deck group `G` of order `m`.
/// Pentagons `0..144` are canonically ordered as one representative per `G`-orbit (one lift of each
/// of the 144 base pentagons), so left-multiplication deck-group symmetry makes exhaustive distance
/// searches starting from `q0 in 0..144` mathematically exact with an exact `m`-fold speedup.
pub fn build_davis_cover(
    name: &str,
    deck_group: &str,
    is_non_abelian: bool,
    p120: &Polytope120,
    base: &DavisBaseData,
    m: usize,
    group_mul: &dyn Fn(usize, usize) -> usize,
    gen_img: &[usize],
    gen_inv: &[usize],
) -> ChainComplex4D {
    let g_of_target = |target_u: usize| -> usize {
        let gid = base.gen_idx[target_u];
        if base.gen_dir[target_u] == 1 {
            gen_img[gid]
        } else {
            gen_inv[gid]
        }
    };

    for (r_idx, rel) in base.pent_relators.iter().enumerate() {
        let mut acc = 0usize;
        for &(gid, dir) in rel {
            let step = if dir == 1 { gen_img[gid] } else { gen_inv[gid] };
            acc = group_mul(acc, step);
        }
        assert_eq!(acc, 0, "relator {} failed in {}", r_idx, name);
    }

    let mut reached = vec![false; m];
    let mut q_grp = VecDeque::new();
    reached[0] = true;
    q_grp.push_back(0usize);
    let mut n_reached = 1usize;
    while let Some(g) = q_grp.pop_front() {
        for gid in 0..60 {
            for &s in &[gen_img[gid], gen_inv[gid]] {
                let ng = group_mul(g, s);
                if !reached[ng] {
                    reached[ng] = true;
                    n_reached += 1;
                    q_grp.push_back(ng);
                }
            }
        }
    }
    assert_eq!(n_reached, m, "Cover {} must be surjective ({}/{})", name, n_reached, m);

    if is_non_abelian {
        let mut found_noncomm = false;
        'outer: for i in 0..60 {
            for j in (i + 1)..60 {
                if group_mul(gen_img[i], gen_img[j]) != group_mul(gen_img[j], gen_img[i]) {
                    found_noncomm = true;
                    break 'outer;
                }
            }
        }
        assert!(found_noncomm, "Non-abelian cover {} must have non-commuting generators", name);
    }

    let (involution_count, min_nontrivial_order) = group_order_diagnostics(m, group_mul);

    let f4 = m;
    let f3 = 60 * m;

    let mut raw_pent_id = vec![usize::MAX; m * 720];
    let mut raw_pent_reps: Vec<(usize, usize)> = Vec::with_capacity(144 * m);
    for h0 in 0..m {
        for p0 in 0..720 {
            if raw_pent_id[h0 * 720 + p0] != usize::MAX {
                continue;
            }
            let id = raw_pent_reps.len();
            raw_pent_reps.push((h0, p0));
            let mut q = VecDeque::new();
            raw_pent_id[h0 * 720 + p0] = id;
            q.push_back((h0, p0));
            let mut sz = 0usize;
            while let Some((h, p)) = q.pop_front() {
                sz += 1;
                let [a, b] = p120.pentagons[p];
                for &(out_f, other_f) in &[(a, b), (b, a)] {
                    let target = p120.neg[out_f];
                    let nh = group_mul(h, g_of_target(target));
                    let nb = p120.refl[out_f][other_f];
                    let pair = if target < nb { [target, nb] } else { [nb, target] };
                    let np = *p120.pent_map.get(&pair).unwrap();
                    if raw_pent_id[nh * 720 + np] == usize::MAX {
                        raw_pent_id[nh * 720 + np] = id;
                        q.push_back((nh, np));
                    }
                }
            }
            assert_eq!(sz, 5);
        }
    }
    let f2 = raw_pent_reps.len();
    assert_eq!(f2, 144 * m);

    // Canonical orbit-representative ordering: place one lift per base pentagon bp in 0..144 first.
    let mut seen_bp = vec![false; 144];
    let mut first_ids = Vec::with_capacity(144);
    let mut rest_ids = Vec::with_capacity(f2 - 144);
    for (old_id, &(_, p)) in raw_pent_reps.iter().enumerate() {
        let bp = base.pent_orbit[p];
        if !seen_bp[bp] {
            seen_bp[bp] = true;
            first_ids.push(old_id);
        } else {
            rest_ids.push(old_id);
        }
    }
    assert_eq!(first_ids.len(), 144);
    let mut old_to_new = vec![0usize; f2];
    let mut pent_reps = Vec::with_capacity(f2);
    for (new_id, &old_id) in first_ids.iter().chain(rest_ids.iter()).enumerate() {
        old_to_new[old_id] = new_id;
        pent_reps.push(raw_pent_reps[old_id]);
    }
    let mut pent_id = vec![0usize; m * 720];
    for i in 0..(m * 720) {
        pent_id[i] = old_to_new[raw_pent_id[i]];
    }

    let mut edge_id = vec![usize::MAX; m * 1200];
    let mut edge_reps: Vec<(usize, usize)> = Vec::with_capacity(60 * m);
    for h0 in 0..m {
        for e0 in 0..1200 {
            if edge_id[h0 * 1200 + e0] != usize::MAX {
                continue;
            }
            let id = edge_reps.len();
            edge_reps.push((h0, e0));
            let mut q = VecDeque::new();
            edge_id[h0 * 1200 + e0] = id;
            q.push_back((h0, e0));
            let mut sz = 0usize;
            while let Some((h, e)) = q.pop_front() {
                sz += 1;
                let tri = p120.edges[e];
                for &out_f in &tri {
                    let target = p120.neg[out_f];
                    let nh = group_mul(h, g_of_target(target));
                    let mut ntri = [
                        p120.refl[out_f][tri[0]],
                        p120.refl[out_f][tri[1]],
                        p120.refl[out_f][tri[2]],
                    ];
                    ntri.sort();
                    let ne = *p120.edge_map.get(&ntri).unwrap();
                    if edge_id[nh * 1200 + ne] == usize::MAX {
                        edge_id[nh * 1200 + ne] = id;
                        q.push_back((nh, ne));
                    }
                }
            }
            assert_eq!(sz, 20);
        }
    }
    let f1 = edge_reps.len();
    assert_eq!(f1, 60 * m);

    let mut vert_id = vec![usize::MAX; m * 600];
    let mut vert_reps: Vec<(usize, usize)> = Vec::with_capacity(m);
    for h0 in 0..m {
        for v0 in 0..600 {
            if vert_id[h0 * 600 + v0] != usize::MAX {
                continue;
            }
            let id = vert_reps.len();
            vert_reps.push((h0, v0));
            let mut q = VecDeque::new();
            vert_id[h0 * 600 + v0] = id;
            q.push_back((h0, v0));
            let mut sz = 0usize;
            while let Some((h, v)) = q.pop_front() {
                sz += 1;
                let quad = p120.p_verts[v];
                for &out_f in &quad {
                    let target = p120.neg[out_f];
                    let nh = group_mul(h, g_of_target(target));
                    let mut nquad = [
                        p120.refl[out_f][quad[0]],
                        p120.refl[out_f][quad[1]],
                        p120.refl[out_f][quad[2]],
                        p120.refl[out_f][quad[3]],
                    ];
                    nquad.sort();
                    let nv = *p120.p_vert_map.get(&nquad).unwrap();
                    if vert_id[nh * 600 + nv] == usize::MAX {
                        vert_id[nh * 600 + nv] = id;
                        q.push_back((nh, nv));
                    }
                }
            }
            assert_eq!(sz, 600);
        }
    }
    let f0 = vert_reps.len();
    assert_eq!(f0, m);

    let mut d1_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f0];
    for (eid, &(h, e)) in edge_reps.iter().enumerate() {
        let (vf, vt) = base.edge_oriented_verts[e];
        let qvf = vert_id[h * 600 + vf];
        let qvt = vert_id[h * 600 + vt];
        if qvf != qvt {
            d1_rows_z[qvt].push((eid, 1));
            d1_rows_z[qvf].push((eid, -1));
        }
    }

    let mut d2_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f1];
    for (pid, &(h, p)) in pent_reps.iter().enumerate() {
        let mut acc = BTreeMap::<usize, i32>::new();
        for &(e_loc, sgn) in &base.pent_edge_signs[p] {
            let qe = edge_id[h * 1200 + e_loc];
            *acc.entry(qe).or_insert(0) += sgn;
        }
        for (qe, sgn) in acc {
            if sgn != 0 {
                d2_rows_z[qe].push((pid, sgn));
            }
        }
    }

    let mut d3_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f3);
    for h in 0..m {
        for gid in 0..60 {
            let u = base.canon_u[gid];
            let mut acc = BTreeMap::<usize, i32>::new();
            for &(p_loc, sgn) in &base.dodec_pent_signs[u] {
                let qp = pent_id[h * 720 + p_loc];
                *acc.entry(qp).or_insert(0) += sgn;
            }
            let col: Vec<(usize, i32)> = acc.into_iter().filter(|&(_, s)| s != 0).collect();
            d3_cols_z.push(col);
        }
    }

    let mut d4_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f4);
    for h in 0..m {
        let mut acc = BTreeMap::<usize, i32>::new();
        for gid in 0..60 {
            let c_plus = h * 60 + gid;
            *acc.entry(c_plus).or_insert(0) += 1;
            let h_other = group_mul(h, gen_img[gid]);
            let c_minus = h_other * 60 + gid;
            *acc.entry(c_minus).or_insert(0) -= 1;
        }
        let col: Vec<(usize, i32)> = acc.into_iter().filter(|&(_, s)| s != 0).collect();
        d4_cols_z.push(col);
    }

    let base_pent_of: Vec<usize> = pent_reps.iter().map(|&(_, p)| base.pent_orbit[p]).collect();

    ChainComplex4D {
        name: name.to_string(),
        family: "Davis {5,3,3,5}".to_string(),
        deck_group: deck_group.to_string(),
        is_non_abelian,
        cover_degree: m,
        base_chi: 26,
        involution_count,
        min_nontrivial_order,
        n_orbit_reps: 144,
        f0,
        f1,
        f2,
        f3,
        f4,
        d1_rows_z,
        d2_rows_z,
        d3_cols_z,
        d4_cols_z,
        base_pent_of,
    }
}

fn mod_inv_prime(x: usize, p: usize) -> usize {
    for y in 1..p {
        if (x * y) % p == 1 {
            return y;
        }
    }
    unreachable!("No inverse for {x} mod {p}")
}

fn mod_pow(mut base: usize, mut exp: usize, modulus: usize) -> usize {
    let mut acc = 1usize % modulus;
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

fn nullspace_mod_p(mut mat: Vec<Vec<usize>>, n: usize, p: usize) -> Vec<Vec<usize>> {
    let m = mat.len();
    let mut piv_col = vec![None::<usize>; m];
    let mut is_piv = vec![false; n];
    let mut row = 0usize;
    for col in 0..n {
        let mut found = None;
        for r in row..m {
            if mat[r][col] != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(r_piv) = found else {
            continue;
        };
        mat.swap(row, r_piv);
        let s = mod_inv_prime(mat[row][col], p);
        for c in col..n {
            mat[row][c] = (mat[row][c] * s) % p;
        }
        for r in 0..m {
            if r != row && mat[r][col] != 0 {
                let f = mat[r][col];
                for c in col..n {
                    mat[r][c] = (mat[r][c] + p - (f * mat[row][c]) % p) % p;
                }
            }
        }
        piv_col[row] = Some(col);
        is_piv[col] = true;
        row += 1;
    }
    let free_cols: Vec<usize> = (0..n).filter(|&c| !is_piv[c]).collect();
    let mut basis = Vec::with_capacity(free_cols.len());
    for &fc in &free_cols {
        let mut v = vec![0usize; n];
        v[fc] = 1;
        for r in 0..row {
            let pc = piv_col[r].unwrap();
            let val = mat[r][fc];
            if val != 0 {
                v[pc] = (p - val) % p;
            }
        }
        basis.push(v);
    }
    basis
}

fn solve_linear_mod_p(mat_in: &[Vec<usize>], rhs_in: &[usize], n: usize, p: usize) -> Option<Vec<usize>> {
    let m = mat_in.len();
    let mut mat = vec![vec![0usize; n + 1]; m];
    for r in 0..m {
        for c in 0..n {
            mat[r][c] = mat_in[r][c] % p;
        }
        mat[r][n] = rhs_in[r] % p;
    }
    let mut piv_col = vec![None::<usize>; m];
    let mut row = 0usize;
    for col in 0..n {
        let mut found = None;
        for r in row..m {
            if mat[r][col] != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(r_piv) = found else {
            continue;
        };
        mat.swap(row, r_piv);
        let s = mod_inv_prime(mat[row][col], p);
        for c in col..=n {
            mat[row][c] = (mat[row][c] * s) % p;
        }
        for r in 0..m {
            if r != row && mat[r][col] != 0 {
                let f = mat[r][col];
                for c in col..=n {
                    mat[r][c] = (mat[r][c] + p - (f * mat[row][c]) % p) % p;
                }
            }
        }
        piv_col[row] = Some(col);
        row += 1;
    }
    for r in row..m {
        if mat[r][n] != 0 {
            return None;
        }
    }
    let mut x = vec![0usize; n];
    for r in 0..row {
        if let Some(pc) = piv_col[r] {
            x[pc] = mat[r][n];
        }
    }
    Some(x)
}

pub fn extract_davis_h1_basis_mod_p(base: &DavisBaseData, p: usize) -> Vec<Vec<usize>> {
    let n = 60;
    let m = base.pent_relators.len();
    let mut mat = vec![vec![0usize; n]; m];
    for (r, rel) in base.pent_relators.iter().enumerate() {
        for &(gid, dir) in rel {
            let v = if dir == 1 { 1 } else { p - 1 };
            mat[r][gid] = (mat[r][gid] + v) % p;
        }
    }
    nullspace_mod_p(mat, n, p)
}

pub fn select_best_abelian_cover(
    basis: &[Vec<usize>],
    p: usize,
    dim: usize,
    seed: u64,
) -> (Vec<usize>, Vec<usize>, usize) {
    let b_len = basis.len();
    let mut rng = DetRng::new(seed);
    let mut best_nonzero = 0usize;
    let mut best_distinct = 0usize;
    let mut best_vecs: Vec<Vec<usize>> = Vec::new();

    for _ in 0..600 {
        let mut vecs = Vec::with_capacity(dim);
        for d in 0..dim {
            let mut v = vec![0usize; 60];
            for i in 0..b_len {
                let coeff = (rng.next_u64() as usize) % p;
                if coeff != 0 {
                    for g in 0..60 {
                        v[g] = (v[g] + coeff * basis[i][g]) % p;
                    }
                }
            }
            if v.iter().all(|&x| x == 0) {
                v = basis[d % b_len].clone();
            }
            vecs.push(v);
        }
        let mut nonzero = 0usize;
        let mut distinct = BTreeSet::new();
        for g in 0..60 {
            let mut code = 0usize;
            for d in 0..dim {
                code = code * p + vecs[d][g];
            }
            if code != 0 {
                nonzero += 1;
                distinct.insert(code);
            }
        }
        if nonzero > best_nonzero || (nonzero == best_nonzero && distinct.len() > best_distinct) {
            best_nonzero = nonzero;
            best_distinct = distinct.len();
            best_vecs = vecs;
            if best_nonzero == 60 && best_distinct >= (p.pow(dim as u32) - 1).min(60) {
                break;
            }
        }
    }

    let mut gen_img = vec![0usize; 60];
    let mut gen_inv = vec![0usize; 60];
    for g in 0..60 {
        let mut code = 0usize;
        let mut inv_code = 0usize;
        for d in 0..dim {
            let c = best_vecs[d][g];
            let ic = (p - c) % p;
            code = code * p + c;
            inv_code = inv_code * p + ic;
        }
        gen_img[g] = code;
        gen_inv[g] = inv_code;
    }
    (gen_img, gen_inv, best_nonzero)
}

pub fn fp_pow_mul(p: usize, dim: usize, a: usize, b: usize) -> usize {
    let mut aa = a;
    let mut bb = b;
    let mut out = 0usize;
    let mut place = 1usize;
    for _ in 0..dim {
        let da = aa % p;
        let db = bb % p;
        out += ((da + db) % p) * place;
        aa /= p;
        bb /= p;
        place *= p;
    }
    out
}

/// Multiplication in odd-order metabelian semidirect product `Z_p |x|_u Z_q` (order `p * q`),
/// where `u^q == 1 (mod p)` and `u != 1 (mod p)`. Element `(a, b)` encoded as `b * p + a`.
pub fn metabelian_mul(p: usize, q: usize, u: usize, x: usize, y: usize) -> usize {
    let b1 = x / p;
    let a1 = x % p;
    let b2 = y / p;
    let a2 = y % p;
    let ub1 = mod_pow(u, b1, p);
    let a = (a1 + ub1 * a2) % p;
    let b = (b1 + b2) % q;
    b * p + a
}

/// Search for a surjective non-abelian odd-order metabelian cover `pi_1(M_Davis) -> Z_p |x|_u Z_q`
/// via twisted first cohomology `H^1(M_Davis; F_p(chi))` where `chi(g) = u^{b_g} mod p`.
pub fn find_odd_metabelian_davis_cover(
    base: &DavisBaseData,
    b_fq: &[Vec<usize>],
    p: usize,
    q: usize,
    u: usize,
    max_attempts: usize,
    seed: u64,
) -> Option<(Vec<usize>, Vec<usize>)> {
    assert_eq!(mod_pow(u, q, p), 1);
    assert_ne!(u % p, 1);

    let mut rng = DetRng::new(seed);
    let mut candidates: Vec<Vec<usize>> = Vec::new();
    for _ in 0..max_attempts {
        let mut v = vec![0usize; 60];
        for b in b_fq {
            let coeff = rng.next_usize(q);
            if coeff != 0 {
                for g in 0..60 {
                    v[g] = (v[g] + coeff * b[g]) % q;
                }
            }
        }
        if v.iter().any(|&x| x != 0) {
            candidates.push(v);
        }
    }
    candidates.sort_by_key(|v| std::cmp::Reverse(v.iter().filter(|&&x| x != 0).count()));
    for v in b_fq {
        candidates.push(v.clone());
    }

    let mut best_cover: Option<(Vec<usize>, Vec<usize>, usize, usize)> = None;

    for b_vec in candidates {
        if b_vec.iter().all(|&x| x == 0) {
            continue;
        }
        let m_rel = base.pent_relators.len();
        let mut mat = vec![vec![0usize; 60]; m_rel];
        for (ri, rel) in base.pent_relators.iter().enumerate() {
            let mut acc_b = 0usize;
            for &(gid, dir) in rel {
                let bg = b_vec[gid];
                if dir == 1 {
                    let c = mod_pow(u, acc_b, p);
                    mat[ri][gid] = (mat[ri][gid] + c) % p;
                    acc_b = (acc_b + bg) % q;
                } else {
                    acc_b = (acc_b + q - bg) % q;
                    let c = (p - mod_pow(u, acc_b, p)) % p;
                    mat[ri][gid] = (mat[ri][gid] + c) % p;
                }
            }
            assert_eq!(acc_b, 0);
        }
        let z1 = nullspace_mod_p(mat, 60, p);
        if z1.len() <= 1 {
            continue;
        }
        let cob: Vec<usize> = (0..60)
            .map(|g| (1 + p - mod_pow(u, b_vec[g], p)) % p)
            .collect();
        let is_cob_mult = |cand: &[usize]| -> bool {
            let mut ratio = None;
            for g in 0..60 {
                if cob[g] == 0 {
                    if cand[g] != 0 {
                        return false;
                    }
                } else {
                    let r = (cand[g] * mod_inv_prime(cob[g], p)) % p;
                    if let Some(prev) = ratio {
                        if prev != r {
                            return false;
                        }
                    } else {
                        ratio = Some(r);
                    }
                }
            }
            true
        };

        let mut a_cands: Vec<Vec<usize>> = Vec::new();
        for _ in 0..48 {
            let mut v = vec![0usize; 60];
            for basis_v in &z1 {
                let c = rng.next_usize(p);
                if c != 0 {
                    for g in 0..60 {
                        v[g] = (v[g] + c * basis_v[g]) % p;
                    }
                }
            }
            if !is_cob_mult(&v) {
                a_cands.push(v);
            }
        }
        for basis_v in &z1 {
            if !is_cob_mult(basis_v) {
                a_cands.push(basis_v.clone());
            }
        }

        for cand in a_cands {
            let mut gen_img = vec![0usize; 60];
            let mut gen_inv = vec![0usize; 60];
            let mut nz = 0usize;
            let mut distinct = BTreeSet::new();
            for g in 0..60 {
                let bg = b_vec[g];
                let ag = cand[g];
                let inv_b = (q - bg) % q;
                let u_inv_b = mod_pow(u, inv_b, p);
                let inv_a = ((p - u_inv_b) * ag) % p;
                let elt = bg * p + ag;
                gen_img[g] = elt;
                gen_inv[g] = inv_b * p + inv_a;
                if elt != 0 {
                    nz += 1;
                    distinct.insert(elt);
                }
            }
            let m = p * q;
            let mut reached = vec![false; m];
            let mut qq = VecDeque::new();
            reached[0] = true;
            qq.push_back(0usize);
            let mut cnt = 1usize;
            while let Some(cur) = qq.pop_front() {
                for g in 0..60 {
                    for &s in &[gen_img[g], gen_inv[g]] {
                        let nxt = metabelian_mul(p, q, u, cur, s);
                        if !reached[nxt] {
                            reached[nxt] = true;
                            cnt += 1;
                            qq.push_back(nxt);
                        }
                    }
                }
            }
            if cnt == m {
                let dist_n = distinct.len();
                let better = best_cover.as_ref().map_or(true, |b| {
                    nz > b.2 || (nz == b.2 && dist_n > b.3)
                });
                if better {
                    best_cover = Some((gen_img, gen_inv, nz, dist_n));
                    if nz == 60 && dist_n >= (m - 1).min(36) {
                        return best_cover.map(|(gi, ginv, _, _)| (gi, ginv));
                    }
                }
            }
        }
        if best_cover.as_ref().map_or(false, |b| b.2 == 60) {
            break;
        }
    }
    best_cover.map(|(gi, ginv, _, _)| (gi, ginv))
}

/// Multiplication in odd-order Heisenberg group `Heis(F_q)` (order `q^3`, exponent `q`, 0 involutions).
pub fn heisenberg_mul(q: usize, a: usize, b: usize) -> usize {
    let z1 = a % q;
    let y1 = (a / q) % q;
    let x1 = a / (q * q);
    let z2 = b % q;
    let y2 = (b / q) % q;
    let x2 = b / (q * q);
    let x = (x1 + x2) % q;
    let y = (y1 + y2) % q;
    let z = (z1 + z2 + x1 * y2) % q;
    (x * q + y) * q + z
}

pub fn heisenberg_inv(q: usize, a: usize) -> usize {
    let z = a % q;
    let y = (a / q) % q;
    let x = a / (q * q);
    let ix = (q - x) % q;
    let iy = (q - y) % q;
    let iz = (q - z + x * y) % q;
    (ix * q + iy) * q + iz
}

/// Construct a genuine surjective odd-order non-abelian Heisenberg cover `pi_1(M_Davis) -> Heis(F_q)`
/// (including `q = 3` order `27` -> `n = 3,888` and `q = 5` order `125` -> `n = 18,000`!).
pub fn find_heisenberg_davis_cover(
    base: &DavisBaseData,
    b_fq: &[Vec<usize>],
    q: usize,
    seed: u64,
) -> Option<(Vec<usize>, Vec<usize>)> {
    let m_rel = base.pent_relators.len();
    let mut mat_ab = vec![vec![0usize; 60]; m_rel];
    for (r, rel) in base.pent_relators.iter().enumerate() {
        for &(gid, dir) in rel {
            let v = if dir == 1 { 1 } else { q - 1 };
            mat_ab[r][gid] = (mat_ab[r][gid] + v) % q;
        }
    }

    let test_pair = |x_vec: &[usize], y_vec: &[usize]| -> Option<(Vec<usize>, Vec<usize>, usize)> {
        let mut noncomm = false;
        'nc: for g1 in 0..60 {
            for g2 in (g1 + 1)..60 {
                if (x_vec[g1] * y_vec[g2]) % q != (y_vec[g1] * x_vec[g2]) % q {
                    noncomm = true;
                    break 'nc;
                }
            }
        }
        if !noncomm {
            return None;
        }
        let mut rhs = vec![0usize; m_rel];
        for (r, rel) in base.pent_relators.iter().enumerate() {
            let mut cur = 0usize;
            for &(gid, dir) in rel {
                let elt = (x_vec[gid] * q + y_vec[gid]) * q;
                let step = if dir == 1 { elt } else { heisenberg_inv(q, elt) };
                cur = heisenberg_mul(q, cur, step);
            }
            assert_eq!(cur / q, 0, "Abelian x,y components must vanish on relator");
            let z0 = cur % q;
            rhs[r] = (q - z0) % q;
        }
        let z_base = solve_linear_mod_p(&mat_ab, &rhs, 60, q)?;
        let mut best_local: Option<(Vec<usize>, Vec<usize>, usize, usize)> = None;
        let mut shift_rng = DetRng::new(seed ^ 0x9182_7364);
        for shift_try in 0..80 {
            let mut z_vec = z_base.clone();
            if shift_try > 0 {
                for b in b_fq {
                    let c = shift_rng.next_usize(q);
                    if c != 0 {
                        for g in 0..60 {
                            z_vec[g] = (z_vec[g] + c * b[g]) % q;
                        }
                    }
                }
            }
            let mut gen_img = vec![0usize; 60];
            let mut gen_inv = vec![0usize; 60];
            let mut nz = 0usize;
            let mut dist = BTreeSet::new();
            for g in 0..60 {
                let elt = (x_vec[g] * q + y_vec[g]) * q + z_vec[g];
                gen_img[g] = elt;
                gen_inv[g] = heisenberg_inv(q, elt);
                if elt != 0 {
                    nz += 1;
                    dist.insert(elt);
                }
            }
            let dist_n = dist.len();
            if best_local.as_ref().map_or(true, |b| nz > b.2 || (nz == b.2 && dist_n > b.3)) {
                best_local = Some((gen_img, gen_inv, nz, dist_n));
                if nz == 60 && dist_n >= (q * q * q - 1).min(40) {
                    break;
                }
            }
        }
        let (gen_img, gen_inv, nz, _) = best_local?;
        let order = q * q * q;
        let mut reached = vec![false; order];
        let mut qq = VecDeque::new();
        reached[0] = true;
        qq.push_back(0usize);
        let mut cnt = 1usize;
        while let Some(u) = qq.pop_front() {
            for g in 0..60 {
                for &s in &[gen_img[g], gen_inv[g]] {
                    let nxt = heisenberg_mul(q, u, s);
                    if !reached[nxt] {
                        reached[nxt] = true;
                        cnt += 1;
                        qq.push_back(nxt);
                    }
                }
            }
        }
        if cnt == order {
            Some((gen_img, gen_inv, nz))
        } else {
            None
        }
    };

    let mut best: Option<(Vec<usize>, Vec<usize>, usize)> = None;
    let mut rng = DetRng::new(seed);

    for i in 0..b_fq.len() {
        for j in (i + 1)..b_fq.len() {
            if let Some((gi, ginv, nz)) = test_pair(&b_fq[i], &b_fq[j]) {
                if best.as_ref().map_or(true, |b| nz > b.2) {
                    best = Some((gi, ginv, nz));
                    if nz == 60 {
                        return best.map(|(a, b, _)| (a, b));
                    }
                }
            }
        }
    }
    for _ in 0..800 {
        let mut xv = vec![0usize; 60];
        let mut yv = vec![0usize; 60];
        for b in b_fq {
            let cx = rng.next_usize(q);
            let cy = rng.next_usize(q);
            if cx != 0 {
                for g in 0..60 {
                    xv[g] = (xv[g] + cx * b[g]) % q;
                }
            }
            if cy != 0 {
                for g in 0..60 {
                    yv[g] = (yv[g] + cy * b[g]) % q;
                }
            }
        }
        if let Some((gi, ginv, nz)) = test_pair(&xv, &yv) {
            if best.as_ref().map_or(true, |b| nz > b.2) {
                best = Some((gi, ginv, nz));
                if nz == 60 {
                    break;
                }
            }
        }
    }
    best.map(|(gi, ginv, _)| (gi, ginv))
}

/// Negative control: dihedral `S_3 = Z_3 |x| Z_2` cover (contains 3 order-2 involutions).
pub fn semidirect_z2_mul(p: usize, chi_mask: usize, x: usize, y: usize) -> usize {
    let h1 = x / p;
    let a1 = x % p;
    let h2 = y / p;
    let a2 = y % p;
    let a = if (h1 & chi_mask).count_ones() % 2 == 0 {
        (a1 + a2) % p
    } else {
        (a1 + p - a2) % p
    };
    (h1 ^ h2) * p + a
}

pub fn find_dihedral_davis_cover(
    base: &DavisBaseData,
    b_f2: &[Vec<usize>],
    p: usize,
    max_attempts: usize,
    seed: u64,
) -> Option<(Vec<usize>, Vec<usize>)> {
    let mut rng = DetRng::new(seed);
    let mut candidates: Vec<Vec<usize>> = Vec::new();
    for v in b_f2 {
        candidates.push(v.clone());
    }
    for i in 0..b_f2.len() {
        for j in (i + 1)..b_f2.len() {
            let mut v = vec![0usize; 60];
            for g in 0..60 {
                v[g] = b_f2[i][g] ^ b_f2[j][g];
            }
            candidates.push(v);
        }
    }
    for _ in 0..max_attempts {
        let mut v = vec![0usize; 60];
        for b in b_f2 {
            if (rng.next_u64() & 1) != 0 {
                for g in 0..60 {
                    v[g] ^= b[g];
                }
            }
        }
        if v.iter().any(|&x| x != 0) {
            candidates.push(v);
        }
    }
    for chi_vec in candidates {
        let chi_sgn = |h: usize| -> usize { if (h & 1) == 0 { 1 } else { p - 1 } };
        if (0..60).all(|g| chi_sgn(chi_vec[g]) == 1) {
            continue;
        }
        let m_rel = base.pent_relators.len();
        let mut mat = vec![vec![0usize; 60]; m_rel];
        for (ri, rel) in base.pent_relators.iter().enumerate() {
            let mut acc_h = 0usize;
            for &(gid, dir) in rel {
                let hg = chi_vec[gid];
                if dir == 1 {
                    mat[ri][gid] = (mat[ri][gid] + chi_sgn(acc_h)) % p;
                    acc_h ^= hg;
                } else {
                    acc_h ^= hg;
                    mat[ri][gid] = (mat[ri][gid] + p - chi_sgn(acc_h)) % p;
                }
            }
        }
        let z1 = nullspace_mod_p(mat, 60, p);
        if z1.len() <= 1 {
            continue;
        }
        let cob: Vec<usize> = (0..60)
            .map(|g| (1 + p - chi_sgn(chi_vec[g])) % p)
            .collect();
        for cand in &z1 {
            let mut ratio = None;
            let mut is_mult = true;
            for g in 0..60 {
                if cob[g] == 0 {
                    if cand[g] != 0 {
                        is_mult = false;
                        break;
                    }
                } else {
                    let r = (cand[g] * mod_inv_prime(cob[g], p)) % p;
                    if let Some(prev) = ratio {
                        if prev != r {
                            is_mult = false;
                            break;
                        }
                    } else {
                        ratio = Some(r);
                    }
                }
            }
            if !is_mult {
                let mut gen_img = vec![0usize; 60];
                let mut gen_inv = vec![0usize; 60];
                for g in 0..60 {
                    let h = chi_vec[g];
                    let a = cand[g];
                    let inv_a = ((p - chi_sgn(h)) * a) % p;
                    gen_img[g] = h * p + a;
                    gen_inv[g] = h * p + inv_a;
                }
                return Some((gen_img, gen_inv));
            }
        }
    }
    None
}

// =================================================================================================
// 3. COMPACT RIGHT-ANGLED 120-CELL {5,3,3,4} MANIFOLDS
// =================================================================================================

fn gf2_rank_4(vecs: &[u8]) -> usize {
    let mut basis = [0u8; 8];
    let mut rk = 0usize;
    for &raw in vecs {
        let mut x = raw;
        while x != 0 {
            let b = x.trailing_zeros() as usize;
            if basis[b] == 0 {
                basis[b] = x;
                rk += 1;
                break;
            }
            x ^= basis[b];
        }
    }
    rk
}

pub fn find_right_angled_120cell_coloring(p120: &Polytope120, r: usize) -> Option<Vec<u8>> {
    assert!(r >= 5 && r <= 7);
    let palette: Vec<u8> = (1u8..(1u8 << r))
        .filter(|&x| x.count_ones() % 2 == 1)
        .collect();
    let mut vert_cliques = vec![Vec::<[usize; 4]>::new(); 120];
    for &q in &p120.p_verts {
        for &u in &q {
            vert_cliques[u].push(q);
        }
    }
    let mut rng = DetRng::new(0x5334_1200 + (r as u64));
    for attempt in 0..300 {
        let mut color = vec![0u8; 120];
        let mut order: Vec<usize> = (0..120).collect();
        if attempt > 0 {
            for i in (1..120).rev() {
                let j = rng.next_usize(i + 1);
                order.swap(i, j);
            }
        }
        let mut ok_all = true;
        for &u in &order {
            let mut valid = Vec::new();
            for &c in &palette {
                let mut ok = true;
                for &q in &vert_cliques[u] {
                    let mut tmp = [0u8; 4];
                    let mut len = 0usize;
                    tmp[len] = c;
                    len += 1;
                    for &v in &q {
                        if v != u && color[v] != 0 {
                            tmp[len] = color[v];
                            len += 1;
                        }
                    }
                    if gf2_rank_4(&tmp[..len]) < len {
                        ok = false;
                        break;
                    }
                }
                if ok {
                    valid.push(c);
                }
            }
            if valid.is_empty() {
                ok_all = false;
                break;
            }
            color[u] = valid[rng.next_usize(valid.len())];
        }
        if ok_all {
            let mut span_b = [0u8; 8];
            let mut rk_all = 0usize;
            for &c in &color {
                let mut x = c;
                while x != 0 {
                    let b = x.trailing_zeros() as usize;
                    if span_b[b] == 0 {
                        span_b[b] = x;
                        rk_all += 1;
                        break;
                    }
                    x ^= span_b[b];
                }
            }
            if rk_all < r {
                continue;
            }
            return Some(color);
        }
    }
    None
}

pub fn build_right_angled_120cell_manifold(
    name: &str,
    p120: &Polytope120,
    r: usize,
    color: &[u8],
) -> ChainComplex4D {
    let n_sheets = 1usize << r;
    let mut edge_dir_vec = Vec::with_capacity(1200);
    let mut edge_oriented_verts = Vec::with_capacity(1200);
    for e in 0..1200 {
        let ([v0, v1], [z0, z1]) = p120.edge_endpoints[e];
        edge_oriented_verts.push((v0, v1));
        edge_dir_vec.push(v4_sub(p120.verts[z1], p120.verts[z0]));
    }
    let mut pent_frame = Vec::with_capacity(720);
    let mut pent_edge_signs = Vec::with_capacity(720);
    for p in 0..720 {
        let [u, v] = p120.pentagons[p];
        let t1 = edge_dir_vec[p120.pent_edges[p][0].0];
        let mut t2 = [ZPhi::ZERO; 4];
        for &(ek, _) in &p120.pent_edges[p][1..] {
            let cand = edge_dir_vec[ek];
            if det4(p120.verts[u], p120.verts[v], t1, cand).sign() != 0 {
                t2 = cand;
                break;
            }
        }
        let s_frame = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
        let mut inc = Vec::with_capacity(5);
        for &(eid, w) in &p120.pent_edges[p] {
            let s_edge = det4(p120.verts[u], p120.verts[v], p120.verts[w], edge_dir_vec[eid]).sign();
            inc.push((eid, s_edge * s_frame));
        }
        pent_frame.push((t1, t2));
        pent_edge_signs.push(inc);
    }
    let mut dodec_pent_signs = Vec::with_capacity(120);
    for u in 0..120 {
        let mut inc = Vec::with_capacity(12);
        for &(pid, v) in &p120.dodec_pents[u] {
            let (t1, t2) = pent_frame[pid];
            let sgn = det4(p120.verts[u], p120.verts[v], t1, t2).sign();
            inc.push((pid, sgn));
        }
        dodec_pent_signs.push(inc);
    }

    let coset_min = |h: usize, gens: &[u8]| -> usize {
        let mut best = h;
        let k = gens.len();
        for mask in 1..(1usize << k) {
            let mut x = h;
            for i in 0..k {
                if (mask & (1 << i)) != 0 {
                    x ^= gens[i] as usize;
                }
            }
            if x < best {
                best = x;
            }
        }
        best
    };

    let f4 = n_sheets;
    let mut d3_map = HashMap::<(usize, usize), usize>::new();
    let mut d3_reps: Vec<(usize, usize)> = Vec::with_capacity(60 * n_sheets);
    for h in 0..n_sheets {
        for u in 0..120 {
            let ch = coset_min(h, &[color[u]]);
            if ch == h {
                let id = d3_reps.len();
                d3_map.insert((ch, u), id);
                d3_reps.push((ch, u));
            }
        }
    }
    let f3 = d3_reps.len();
    assert_eq!(f3, 60 * n_sheets);

    let mut d2_map = HashMap::<(usize, usize), usize>::new();
    let mut d2_reps: Vec<(usize, usize)> = Vec::with_capacity(180 * n_sheets);
    // Place h = 0 (one coset rep for each of the 720 base 120-cell pentagons) first for exact orbit symmetry.
    for h in 0..n_sheets {
        for p in 0..720 {
            let [u, v] = p120.pentagons[p];
            let ch = coset_min(h, &[color[u], color[v]]);
            if ch == h {
                let id = d2_reps.len();
                d2_map.insert((ch, p), id);
                d2_reps.push((ch, p));
            }
        }
    }
    let f2 = d2_reps.len();
    assert_eq!(f2, 180 * n_sheets);

    let mut d1_map = HashMap::<(usize, usize), usize>::new();
    let mut d1_reps: Vec<(usize, usize)> = Vec::with_capacity(150 * n_sheets);
    for h in 0..n_sheets {
        for e in 0..1200 {
            let [u, v, w] = p120.edges[e];
            let ch = coset_min(h, &[color[u], color[v], color[w]]);
            if ch == h {
                let id = d1_reps.len();
                d1_map.insert((ch, e), id);
                d1_reps.push((ch, e));
            }
        }
    }
    let f1 = d1_reps.len();
    assert_eq!(f1, 150 * n_sheets);

    let mut d0_map = HashMap::<(usize, usize), usize>::new();
    let mut d0_reps: Vec<(usize, usize)> = Vec::with_capacity(600 * n_sheets / 16);
    for h in 0..n_sheets {
        for v in 0..600 {
            let [a, b, c, d] = p120.p_verts[v];
            let ch = coset_min(h, &[color[a], color[b], color[c], color[d]]);
            if ch == h {
                let id = d0_reps.len();
                d0_map.insert((ch, v), id);
                d0_reps.push((ch, v));
            }
        }
    }
    let f0 = d0_reps.len();
    assert_eq!(f0 * 16, 600 * n_sheets);

    let mut d1_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f0];
    for (eid, &(h, e)) in d1_reps.iter().enumerate() {
        let (vf, vt) = edge_oriented_verts[e];
        let [a0, b0, c0, d0] = p120.p_verts[vf];
        let qvf = *d0_map
            .get(&(coset_min(h, &[color[a0], color[b0], color[c0], color[d0]]), vf))
            .unwrap();
        let [a1, b1, c1, d1] = p120.p_verts[vt];
        let qvt = *d0_map
            .get(&(coset_min(h, &[color[a1], color[b1], color[c1], color[d1]]), vt))
            .unwrap();
        assert_ne!(qvf, qvt);
        d1_rows_z[qvt].push((eid, 1));
        d1_rows_z[qvf].push((eid, -1));
    }

    let mut d2_rows_z: Vec<Vec<(usize, i32)>> = vec![Vec::new(); f1];
    for (pid, &(h, p)) in d2_reps.iter().enumerate() {
        for &(e_loc, sgn) in &pent_edge_signs[p] {
            let [u, v, w] = p120.edges[e_loc];
            let qe = *d1_map
                .get(&(coset_min(h, &[color[u], color[v], color[w]]), e_loc))
                .unwrap();
            d2_rows_z[qe].push((pid, sgn));
        }
    }

    let mut d3_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f3);
    for &(h, u) in &d3_reps {
        let mut col = Vec::with_capacity(12);
        for &(p_loc, sgn) in &dodec_pent_signs[u] {
            let [a, b] = p120.pentagons[p_loc];
            let qp = *d2_map
                .get(&(coset_min(h, &[color[a], color[b]]), p_loc))
                .unwrap();
            col.push((qp, sgn));
        }
        d3_cols_z.push(col);
    }

    let mut d4_cols_z: Vec<Vec<(usize, i32)>> = Vec::with_capacity(f4);
    for h in 0..n_sheets {
        let parity_sign: i32 = if h.count_ones() % 2 == 0 { 1 } else { -1 };
        let mut col = Vec::with_capacity(120);
        for u in 0..120 {
            let ch = coset_min(h, &[color[u]]);
            let c3 = *d3_map.get(&(ch, u)).unwrap();
            col.push((c3, parity_sign));
        }
        d4_cols_z.push(col);
    }

    ChainComplex4D {
        name: name.to_string(),
        family: "Right-Angled 120-Cell {5,3,3,4}".to_string(),
        deck_group: format!("F_2^{r} (N={n_sheets})"),
        is_non_abelian: false,
        cover_degree: n_sheets,
        base_chi: 17, // chi = 17 * (N / 2) for odd-weight coloring (f0 = 37.5 N, chi = 8.5 N)
        involution_count: n_sheets - 1,
        min_nontrivial_order: 2,
        n_orbit_reps: 720,
        f0,
        f1,
        f2,
        f3,
        f4,
        d1_rows_z,
        d2_rows_z,
        d3_cols_z,
        d4_cols_z,
        base_pent_of: Vec::new(),
    }
}

// =================================================================================================
// 4. EXACT HOMOLOGY, SYSTOLIC DISTANCE & SCALING EXPONENT AUDIT
// =================================================================================================

#[derive(Serialize)]
pub struct CoverAuditResult {
    pub name: String,
    pub family: String,
    pub deck_group: String,
    pub is_non_abelian: bool,
    pub cover_degree: usize,
    pub involution_count: usize,
    pub min_nontrivial_order: usize,
    #[serde(rename = "f_vector")]
    pub f: [usize; 5],
    pub chi: i64,
    pub chi_multiplicative_ok: bool,
    #[serde(rename = "z_chain_defects")]
    pub z_defects: [usize; 3],
    #[serde(rename = "gf3_chain_defects")]
    pub gf3_defects: [usize; 3],
    pub betti_gf3: [usize; 5],
    pub poincare_duality_ok: bool,
    pub n: usize,
    pub k: usize,
    pub rate: f64,
    pub max_check_weight: usize,
    pub hx_max_wt: usize,
    pub hz_max_wt: usize,
    pub mx_wt_range: [usize; 2],
    pub mz_wt_range: [usize; 2],
    pub mx_constraint_ratio: f64,
    pub mz_constraint_ratio: f64,
    pub dz_lower: usize,
    pub dz_upper: usize,
    pub dz_exact: bool,
    pub dx_lower: usize,
    pub dx_upper: usize,
    pub dx_exact: bool,
    pub alpha_lower: f64,
    pub alpha_upper: f64,
    pub elapsed_ms: u128,
}

fn check_composition_z(
    n_rows_a: usize,
    a_cols: &[Vec<(usize, i32)>],
    b_cols: &[Vec<(usize, i32)>],
) -> (usize, usize) {
    let mut z_defects = 0usize;
    let mut f3_defects = 0usize;
    let mut acc = vec![0i32; n_rows_a];
    let mut touched = Vec::new();
    for bcol in b_cols {
        for &(mid, bv) in bcol {
            for &(row, av) in &a_cols[mid] {
                if acc[row] == 0 {
                    touched.push(row);
                }
                acc[row] += av * bv;
            }
        }
        let mut bad_z = false;
        let mut bad_f3 = false;
        for &r in &touched {
            if acc[r] != 0 {
                bad_z = true;
                if acc[r] % 3 != 0 {
                    bad_f3 = true;
                }
            }
            acc[r] = 0;
        }
        touched.clear();
        if bad_z {
            z_defects += 1;
        }
        if bad_f3 {
            f3_defects += 1;
        }
    }
    (z_defects, f3_defects)
}

/// Exact exhaustive low-weight `GF(3)` logical distance search up to `max_w`.
/// When `n_start_reps < n` and indices `0..n_start_reps` contain one representative from every
/// deck-group orbit (exact sign-preserving automorphism action), restricting `q0 in 0..n_start_reps`
/// is 100% mathematically exact (every nonempty logical support shifts to intersect `0..n_start_reps`).
pub fn exhaustive_low_weight_gf3_distance(
    n: usize,
    n_start_reps: usize,
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
    max_w: usize,
) -> Option<usize> {
    let start_limit = n_start_reps.min(n);
    for q in 0..start_limit {
        if h_cols[q].is_empty() && !stab_span.in_span(&[(q, 1)]) {
            return Some(1);
        }
    }
    if max_w < 2 {
        return None;
    }
    let max_col_wt = h_cols.iter().map(|c| c.len()).max().unwrap_or(1);

    let mut syn = vec![0u8; h_rows.len()];
    let mut chosen: Vec<(usize, u8)> = Vec::with_capacity(max_w);
    let mut active_checks: Vec<usize> = Vec::new();
    let mut in_active = vec![false; h_rows.len()];

    fn dfs(
        min_q: usize,
        rem: usize,
        max_col_wt: usize,
        h_rows: &[Vec<(usize, u8)>],
        h_cols: &[Vec<(usize, u8)>],
        syn: &mut [u8],
        active_checks: &mut Vec<usize>,
        in_active: &mut [bool],
        chosen: &mut Vec<(usize, u8)>,
        stab_span: &mut BitPackedGF3Span,
    ) -> bool {
        let mut first_unsat = None;
        let mut unsat_count = 0usize;
        let mut best_deg = usize::MAX;
        for &chk in active_checks.iter() {
            if syn[chk] != 0 {
                unsat_count += 1;
                let deg = h_rows[chk].len();
                if deg < best_deg {
                    best_deg = deg;
                    first_unsat = Some(chk);
                }
            }
        }
        if unsat_count == 0 {
            return !stab_span.in_span(chosen);
        }
        if rem == 0 || unsat_count > rem * max_col_wt {
            return false;
        }
        let chk = first_unsat.unwrap();
        for &(q, coeff_chk) in &h_rows[chk] {
            if q <= min_q {
                continue;
            }
            if chosen.iter().any(|&(cq, _)| cq == q) {
                continue;
            }
            let vals: &[u8] = if rem == 1 {
                if h_cols[q].len() < unsat_count {
                    continue;
                }
                let v = ((3 - syn[chk]) * coeff_chk) % 3;
                if v == 1 { &[1] } else { &[2] }
            } else {
                &[1, 2]
            };
            for &val in vals {
                let prev_active_len = active_checks.len();
                for &(c, coeff) in &h_cols[q] {
                    syn[c] = (syn[c] + coeff * val) % 3;
                    if !in_active[c] {
                        in_active[c] = true;
                        active_checks.push(c);
                    }
                }
                chosen.push((q, val));
                let found = dfs(
                    min_q,
                    rem - 1,
                    max_col_wt,
                    h_rows,
                    h_cols,
                    syn,
                    active_checks,
                    in_active,
                    chosen,
                    stab_span,
                );
                chosen.pop();
                for &(c, coeff) in &h_cols[q] {
                    syn[c] = (syn[c] + 2 * coeff * val) % 3;
                }
                while active_checks.len() > prev_active_len {
                    let c = active_checks.pop().unwrap();
                    in_active[c] = false;
                }
                if found {
                    return true;
                }
            }
        }
        false
    }

    for target_w in 2..=max_w {
        for q0 in 0..start_limit {
            let prev_len = active_checks.len();
            for &(c, coeff) in &h_cols[q0] {
                syn[c] = (syn[c] + coeff) % 3;
                if !in_active[c] {
                    in_active[c] = true;
                    active_checks.push(c);
                }
            }
            chosen.push((q0, 1));
            let found = dfs(
                q0,
                target_w - 1,
                max_col_wt,
                h_rows,
                h_cols,
                &mut syn,
                &mut active_checks,
                &mut in_active,
                &mut chosen,
                stab_span,
            );
            chosen.pop();
            for &(c, coeff) in &h_cols[q0] {
                syn[c] = (syn[c] + 2 * coeff) % 3;
            }
            while active_checks.len() > prev_len {
                let c = active_checks.pop().unwrap();
                in_active[c] = false;
            }
            if found {
                return Some(target_w);
            }
        }
    }
    None
}

fn greedy_reduce_logical(z: &mut [u8], stab_rows: &[Vec<(usize, u8)>]) -> usize {
    let mut wt = hamming_weight(z);
    for _pass in 0..8 {
        let mut improved = false;
        for row in stab_rows {
            for mult in 1u8..=2u8 {
                let mut delta: isize = 0;
                for &(q, c) in row {
                    let old = z[q];
                    let nv = (old + c * mult) % 3;
                    if old == 0 && nv != 0 {
                        delta += 1;
                    } else if old != 0 && nv == 0 {
                        delta -= 1;
                    }
                }
                if delta < 0 {
                    for &(q, c) in row {
                        z[q] = (z[q] + c * mult) % 3;
                    }
                    wt = (wt as isize + delta) as usize;
                    improved = true;
                    break;
                }
            }
        }
        if !improved {
            break;
        }
    }
    wt
}

pub fn find_weight2_cycles(
    n: usize,
    h_cols: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
) -> Vec<(usize, usize, u8)> {
    let mut out = Vec::new();
    for p1 in 0..n {
        for p2 in (p1 + 1)..n {
            if h_cols[p1].len() != h_cols[p2].len() {
                continue;
            }
            for c2 in 1u8..=2u8 {
                let mut ok = true;
                for (a, b) in h_cols[p1].iter().zip(h_cols[p2].iter()) {
                    if a.0 != b.0 || (a.1 + b.1 * c2) % 3 != 0 {
                        ok = false;
                        break;
                    }
                }
                if ok && !stab_span.in_span(&[(p1, 1), (p2, c2)]) {
                    out.push((p1, p2, c2));
                }
            }
        }
    }
    out
}

fn transfer_component_upper_bound(
    n: usize,
    base_pent_of: &[usize],
    base_wt2: &[(usize, usize, u8)],
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_rows: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
) -> usize {
    if base_pent_of.is_empty() || base_wt2.is_empty() {
        return n + 1;
    }
    let mut preimage = vec![Vec::<usize>::new(); 144];
    for (qp, &bp) in base_pent_of.iter().enumerate() {
        preimage[bp].push(qp);
    }
    let mut best_wt = n + 1;
    let mut in_subset = vec![0u8; n];
    let mut visited = vec![false; n];
    for &(p1, p2, c2) in base_wt2 {
        let mut nodes = Vec::with_capacity(preimage[p1].len() + preimage[p2].len());
        for &q in &preimage[p1] {
            in_subset[q] = 1;
            visited[q] = false;
            nodes.push(q);
        }
        for &q in &preimage[p2] {
            in_subset[q] = c2;
            visited[q] = false;
            nodes.push(q);
        }
        for &start in &nodes {
            if visited[start] {
                continue;
            }
            let mut comp = Vec::new();
            let mut q = VecDeque::new();
            visited[start] = true;
            q.push_back(start);
            while let Some(u) = q.pop_front() {
                comp.push(u);
                for &(chk, _) in &h_cols[u] {
                    for &(v, _) in &h_rows[chk] {
                        if in_subset[v] != 0 && !visited[v] {
                            visited[v] = true;
                            q.push_back(v);
                        }
                    }
                }
            }
            let mut z = vec![0u8; n];
            for &u in &comp {
                z[u] = in_subset[u];
            }
            let syn = apply_gf3_rows(h_rows, &z);
            if !syn.iter().all(|&s| s == 0) {
                continue;
            }
            let sp = sparse_from_dense(&z);
            if stab_span.in_span(&sp) {
                continue;
            }
            let wt = greedy_reduce_logical(&mut z, stab_rows);
            if wt < best_wt {
                let syn_r = apply_gf3_rows(h_rows, &z);
                assert!(syn_r.iter().all(|&s| s == 0));
                let sp_r = sparse_from_dense(&z);
                assert!(!stab_span.in_span(&sp_r));
                best_wt = wt;
            }
        }
        for &u in &nodes {
            in_subset[u] = 0;
        }
    }
    best_wt
}

fn bposd_impulse_upper_bound(
    n: usize,
    h_rows: &[Vec<(usize, u8)>],
    h_cols: &[Vec<(usize, u8)>],
    stab_rows: &[Vec<(usize, u8)>],
    stab_span: &mut BitPackedGF3Span,
    n_impulse_trials: usize,
    seed: u64,
    pre_best: usize,
) -> usize {
    let mut rng = DetRng::new(seed);
    let mut best_wt = pre_best;

    let verify_and_record = |z: &mut [u8], stab_span: &mut BitPackedGF3Span, best_wt: &mut usize| {
        let wt = greedy_reduce_logical(z, stab_rows);
        if wt < *best_wt {
            let syn = apply_gf3_rows(h_rows, z);
            assert!(syn.iter().all(|&s| s == 0));
            let sp_red = sparse_from_dense(z);
            assert!(!stab_span.in_span(&sp_red));
            *best_wt = wt;
        }
    };

    if n_impulse_trials > 0 {
        let h_sp = GF3SparseParity::build(n, h_rows.to_vec());
        let mut ws = SerialBpWorkspace::new(&h_sp);
        let mut e0 = vec![0u8; n];
        let mut syn = vec![0u8; h_sp.n_checks];
        let mut e_hat = vec![0u8; n];
        let mut z = vec![0u8; n];

        for t in 0..n_impulse_trials {
            e0.fill(0);
            let burst = 4 + (t % 9);
            let mut cur = rng.next_usize(n);
            e0[cur] = rng.sample_trit_nz();
            for _ in 1..burst {
                if !h_cols[cur].is_empty() {
                    let (chk, _) = h_cols[cur][rng.next_usize(h_cols[cur].len())];
                    if !h_rows[chk].is_empty() {
                        cur = h_rows[chk][rng.next_usize(h_rows[chk].len())].0;
                    }
                }
                e0[cur] = rng.sample_trit_nz();
            }
            h_sp.apply(&e0, &mut syn);
            let ok = if n <= 2000 {
                decode_gf3_serial_bp_osd2(&h_sp, &syn, 0.08, 12, 0.5, 12, 6, &mut ws, &mut e_hat)
            } else {
                run_gf3_serial_bp(&h_sp, &syn, 0.08, 0.0, 12, 0.5, &mut ws, &mut e_hat)
            };
            if !ok {
                continue;
            }
            let mut nz = 0usize;
            for q in 0..n {
                z[q] = (e0[q] + 2 * e_hat[q]) % 3;
                if z[q] != 0 {
                    nz += 1;
                }
            }
            if nz > 0 && nz < best_wt {
                let sp = sparse_from_dense(&z);
                if !stab_span.in_span(&sp) {
                    verify_and_record(&mut z, stab_span, &mut best_wt);
                }
            }
        }
    }

    if best_wt > n {
        let mut h_span = BitPackedGF3Span::new(n, h_rows.len());
        for row in h_rows {
            h_span.add_row(row);
        }
        let free_cols = h_span.free_columns();
        let mut found_nontrivial = 0usize;
        for &fc in free_cols.iter().rev() {
            let mut z = h_span.extract_kernel_vector(fc);
            let sp = sparse_from_dense(&z);
            if !stab_span.in_span(&sp) {
                verify_and_record(&mut z, stab_span, &mut best_wt);
                found_nontrivial += 1;
                if found_nontrivial >= 6 {
                    break;
                }
            }
        }
    }

    assert!(
        best_wt >= 1 && best_wt <= n,
        "Logical distance upper bound must lie in [1, n={n}], got {best_wt}"
    );
    best_wt
}

pub fn audit_compact_cover(
    cx: &ChainComplex4D,
    exhaustive_limit: usize,
    impulse_trials: usize,
    base_wt2_z: &[(usize, usize, u8)],
    base_wt2_x: &[(usize, usize, u8)],
    seed: u64,
) -> CoverAuditResult {
    let t0 = Instant::now();
    let d1_cols_z = transpose_sparse_z(cx.f1, &cx.d1_rows_z);
    let d2_cols_z = transpose_sparse_z(cx.f2, &cx.d2_rows_z);

    let (z12, f12) = check_composition_z(cx.f0, &d1_cols_z, &d2_cols_z);
    let (z23, f23) = check_composition_z(cx.f1, &d2_cols_z, &cx.d3_cols_z);
    let (z34, f34) = check_composition_z(cx.f2, &cx.d3_cols_z, &cx.d4_cols_z);
    assert_eq!((z12, z23, z34), (0, 0, 0), "{} Z-chain defects", cx.name);
    assert_eq!((f12, f23, f34), (0, 0, 0), "{} GF(3)-chain defects", cx.name);

    let mx_rows = to_gf3_sparse(&cx.d1_rows_z);
    let hx_rows = to_gf3_sparse(&cx.d2_rows_z);
    let hz_rows = to_gf3_sparse(&cx.d3_cols_z);
    let mz_rows = to_gf3_sparse(&cx.d4_cols_z);
    let hx_cols = to_gf3_sparse(&d2_cols_z);
    let hz_cols = to_gf3_sparse(&transpose_sparse_z(cx.f2, &cx.d3_cols_z));

    let rk_d1 = gf3_rank(cx.f1, &mx_rows);
    let mut span_hx = BitPackedGF3Span::new(cx.f2, hx_rows.len());
    for r in &hx_rows {
        span_hx.add_row(r);
    }
    let rk_d2 = span_hx.rank;

    let mut span_hz = BitPackedGF3Span::new(cx.f2, hz_rows.len());
    for r in &hz_rows {
        span_hz.add_row(r);
    }
    let rk_d3 = span_hz.rank;
    let rk_d4 = gf3_rank(cx.f3, &mz_rows);

    let b0 = cx.f0 - rk_d1;
    let b1 = cx.f1 - rk_d1 - rk_d2;
    let b2 = cx.f2 - rk_d2 - rk_d3;
    let b3 = cx.f3 - rk_d3 - rk_d4;
    let b4 = cx.f4 - rk_d4;

    let chi = (cx.f0 as i64) - (cx.f1 as i64) + (cx.f2 as i64) - (cx.f3 as i64) + (cx.f4 as i64);
    let chi_betti = (b0 as i64) - (b1 as i64) + (b2 as i64) - (b3 as i64) + (b4 as i64);
    assert_eq!(chi, chi_betti);
    let chi_multiplicative_ok = if cx.family.starts_with("Davis") {
        chi == (cx.cover_degree as i64) * cx.base_chi
    } else {
        2 * chi == (cx.cover_degree as i64) * cx.base_chi
    };
    assert!(chi_multiplicative_ok, "Euler multiplicativity failed on {}: chi={}", cx.name, chi);
    let poincare_ok = b0 == 1 && b4 == 1 && b1 == b3 && chi == (2 - 2 * (b1 as i64) + (b2 as i64));
    assert!(poincare_ok, "Poincare duality failed on {}: b={:?}", cx.name, [b0, b1, b2, b3, b4]);

    let hx_hist = weight_histogram(&hx_rows);
    let hz_hist = weight_histogram(&hz_rows);
    let mx_hist = weight_histogram(&mx_rows);
    let mz_hist = weight_histogram(&mz_rows);
    let hx_max_wt = *hx_hist.keys().next_back().unwrap_or(&0);
    let hz_max_wt = *hz_hist.keys().next_back().unwrap_or(&0);
    let max_check_weight = hx_max_wt.max(hz_max_wt);
    assert!(max_check_weight <= 12);

    let mx_wt_range = [
        *mx_hist.keys().next().unwrap_or(&0),
        *mx_hist.keys().next_back().unwrap_or(&0),
    ];
    let mz_wt_range = [
        *mz_hist.keys().next().unwrap_or(&0),
        *mz_hist.keys().next_back().unwrap_or(&0),
    ];
    let mx_constraint_ratio = (rk_d1 as f64) / (cx.f1 as f64);
    let mz_constraint_ratio = (rk_d4 as f64) / (cx.f3 as f64);

    let dz_found = exhaustive_low_weight_gf3_distance(
        cx.f2,
        cx.n_orbit_reps,
        &hx_rows,
        &hx_cols,
        &mut span_hz,
        exhaustive_limit,
    );
    let (dz_lower, dz_upper, dz_exact) = if let Some(w) = dz_found {
        (w, w, true)
    } else {
        let up_tr = transfer_component_upper_bound(
            cx.f2,
            &cx.base_pent_of,
            base_wt2_z,
            &hx_rows,
            &hx_cols,
            &hz_rows,
            &mut span_hz,
        );
        let up = bposd_impulse_upper_bound(
            cx.f2,
            &hx_rows,
            &hx_cols,
            &hz_rows,
            &mut span_hz,
            impulse_trials,
            seed ^ 0x1111,
            up_tr,
        );
        let lo = exhaustive_limit + 1;
        assert!(lo <= up, "dz lower {lo} > upper {up} on {}", cx.name);
        (lo, up, lo == up)
    };

    let dx_found = exhaustive_low_weight_gf3_distance(
        cx.f2,
        cx.n_orbit_reps,
        &hz_rows,
        &hz_cols,
        &mut span_hx,
        exhaustive_limit,
    );
    let (dx_lower, dx_upper, dx_exact) = if let Some(w) = dx_found {
        (w, w, true)
    } else {
        let up_tr = transfer_component_upper_bound(
            cx.f2,
            &cx.base_pent_of,
            base_wt2_x,
            &hz_rows,
            &hz_cols,
            &hx_rows,
            &mut span_hx,
        );
        let up = bposd_impulse_upper_bound(
            cx.f2,
            &hz_rows,
            &hz_cols,
            &hx_rows,
            &mut span_hx,
            impulse_trials,
            seed ^ 0x2222,
            up_tr,
        );
        let lo = exhaustive_limit + 1;
        assert!(lo <= up, "dx lower {lo} > upper {up} on {}", cx.name);
        (lo, up, lo == up)
    };

    let n = cx.f2;
    let k = b2;
    let rate = (k as f64) / (n as f64);
    let d_min_lo = dz_lower.min(dx_lower) as f64;
    let d_min_hi = dz_upper.min(dx_upper) as f64;
    let ln_n = (n as f64).ln();
    let alpha_lower = d_min_lo.ln() / ln_n;
    let alpha_upper = d_min_hi.ln() / ln_n;

    CoverAuditResult {
        name: cx.name.clone(),
        family: cx.family.clone(),
        deck_group: cx.deck_group.clone(),
        is_non_abelian: cx.is_non_abelian,
        cover_degree: cx.cover_degree,
        involution_count: cx.involution_count,
        min_nontrivial_order: cx.min_nontrivial_order,
        f: [cx.f0, cx.f1, cx.f2, cx.f3, cx.f4],
        chi,
        chi_multiplicative_ok,
        z_defects: [z12, z23, z34],
        gf3_defects: [f12, f23, f34],
        betti_gf3: [b0, b1, b2, b3, b4],
        poincare_duality_ok: poincare_ok,
        n,
        k,
        rate,
        max_check_weight,
        hx_max_wt,
        hz_max_wt,
        mx_wt_range,
        mz_wt_range,
        mx_constraint_ratio,
        mz_constraint_ratio,
        dz_lower,
        dz_upper,
        dz_exact,
        dx_lower,
        dx_upper,
        dx_exact,
        alpha_lower,
        alpha_upper,
        elapsed_ms: t0.elapsed().as_millis(),
    }
}

// =================================================================================================
// 5. DIRECT 80-PAULI SUM_3 CIRCUIT-LEVEL SINGLE-SHOT SIMULATION + 2D TORIC NEGATIVE CONTROL
// =================================================================================================

pub struct CompactCircuitCode {
    pub name: String,
    pub n: usize,
    pub k: usize,
    pub hx: GF3SparseParity,
    pub hz: GF3SparseParity,
    pub mx: OrientedMetaGraph,
    pub mz: OrientedMetaGraph,
    pub span_hx: BitPackedGF3Span,
    pub span_hz: BitPackedGF3Span,
    pub sched_x: EdgeDisjointSchedule,
    pub sched_z: EdgeDisjointSchedule,
    pub hx_max_wt: usize,
    pub hz_max_wt: usize,
    pub mx_max_deg: usize,
    pub mz_max_deg: usize,
}

impl CompactCircuitCode {
    pub fn from_complex(cx: &ChainComplex4D) -> Self {
        let mx_rows = to_gf3_sparse(&cx.d1_rows_z);
        let hx_rows = to_gf3_sparse(&cx.d2_rows_z);
        let hz_rows = to_gf3_sparse(&cx.d3_cols_z);
        let mz_rows = to_gf3_sparse(&cx.d4_cols_z);

        let mut span_hx = BitPackedGF3Span::new(cx.f2, hx_rows.len());
        for r in &hx_rows {
            span_hx.add_row(r);
        }
        let mut span_hz = BitPackedGF3Span::new(cx.f2, hz_rows.len());
        for r in &hz_rows {
            span_hz.add_row(r);
        }
        let k = cx.f2 - span_hx.rank - span_hz.rank;

        let sched_x = compute_edge_disjoint_schedule(cx.f2, &hx_rows);
        let sched_z = compute_edge_disjoint_schedule(cx.f2, &hz_rows);
        assert_eq!(sched_x.collisions, 0);
        assert_eq!(sched_z.collisions, 0);

        let hx = GF3SparseParity::build(cx.f2, hx_rows);
        let hz = GF3SparseParity::build(cx.f2, hz_rows);
        let mx = OrientedMetaGraph::from_gf3_rows(cx.f0, cx.f1, &mx_rows);
        let mz = OrientedMetaGraph::from_gf3_rows(cx.f4, cx.f3, &mz_rows);

        Self {
            name: cx.name.clone(),
            n: cx.f2,
            k,
            hx_max_wt: hx.max_row_wt,
            hz_max_wt: hz.max_row_wt,
            mx_max_deg: mx.max_deg,
            mz_max_deg: mz.max_deg,
            hx,
            hz,
            mx,
            mz,
            span_hx,
            span_hz,
            sched_x,
            sched_z,
        }
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct CompactCircuitStats {
    pub name: String,
    pub n: usize,
    pub k: usize,
    pub p: f64,
    pub rounds: usize,
    pub trials: usize,
    #[serde(rename = "fail_x")]
    pub fail_x_sector: usize,
    pub rate_x: f64,
    pub ci_x: [f64; 2],
    #[serde(rename = "fail_z")]
    pub fail_z_sector: usize,
    pub rate_z: f64,
    pub ci_z: [f64; 2],
    pub fail_any: usize,
    pub rate_any: f64,
    pub ci_any: [f64; 2],
    pub violated_mx_after_repair: usize,
    pub violated_mz_after_repair: usize,
    pub hook_events_x_to_data: usize,
    pub hook_events_z_to_data: usize,
}

pub fn eval_compact_hyperbolic_circuit_single_shot(
    code: &CompactCircuitCode,
    p: f64,
    rounds: usize,
    trials: usize,
    base_seed: u64,
) -> CompactCircuitStats {
    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(10))
        .unwrap_or(4);
    let chunk = (trials + n_threads - 1) / n_threads;
    let ranges: Vec<(usize, usize)> = (0..n_threads)
        .filter_map(|tid| {
            let start = tid * chunk;
            if start >= trials {
                None
            } else {
                Some((start, (start + chunk).min(trials)))
            }
        })
        .collect();

    let partial: Vec<(usize, usize, usize, usize, usize, usize, usize)> = ranges
        .into_par_iter()
        .map(|(start, end)| {
                let mut ws_mx = MetaBpWorkspace::new(&code.mx);
                let mut ws_mz = MetaBpWorkspace::new(&code.mz);
                let mut ws_hx = SerialBpWorkspace::new(&code.hx);
                let mut ws_hz = SerialBpWorkspace::new(&code.hz);
                let mut sc_hx = GF3SpanScratch::new(code.span_hx.n_words);
                let mut sc_hz = GF3SpanScratch::new(code.span_hz.n_words);

                let mut e_x = vec![0u8; code.n];
                let mut e_z = vec![0u8; code.n];
                let mut anc_x_hx = vec![0u8; code.hx.n_checks];
                let mut anc_z_hx = vec![0u8; code.hx.n_checks];
                let mut anc_x_hz = vec![0u8; code.hz.n_checks];
                let mut anc_z_hz = vec![0u8; code.hz.n_checks];
                let mut data_stamp = vec![0u32; code.n];
                let mut anc_stamp_x = vec![0u32; code.hx.n_checks];
                let mut anc_stamp_z = vec![0u32; code.hz.n_checks];
                let mut stamp = 0u32;

                let mut s_obs_x = vec![0u8; code.hx.n_checks];
                let mut s_obs_z = vec![0u8; code.hz.n_checks];
                let mut sig_x = vec![0u8; code.mx.n_verts];
                let mut sig_z = vec![0u8; code.mz.n_verts];
                let mut m_hat_x = vec![0u8; code.hx.n_checks];
                let mut m_hat_z = vec![0u8; code.hz.n_checks];
                let mut s_hat_x = vec![0u8; code.hx.n_checks];
                let mut s_hat_z = vec![0u8; code.hz.n_checks];
                let mut sig_chk_x = vec![0u8; code.mx.n_verts];
                let mut sig_chk_z = vec![0u8; code.mz.n_verts];
                let mut e_hat_z = vec![0u8; code.n];
                let mut e_hat_x = vec![0u8; code.n];

                let wx = code.hx_max_wt as i32;
                let wz = code.hz_max_wt as i32;
                let lx = code.sched_x.n_layers as i32;
                let lz = code.sched_z.n_layers as i32;
                let idle_anc_x = (lx - wx).max(0);
                let idle_anc_z = (lz - wz).max(0);
                let p_meas_eff_x = (1.0
                    - (1.0 - p).powi(2) * (1.0 - 0.675 * p).powi(wx) * (1.0 - 0.75 * p).powi(idle_anc_x))
                .clamp(1e-6, 0.45);
                let p_meas_eff_z = (1.0
                    - (1.0 - p).powi(2) * (1.0 - 0.675 * p).powi(wz) * (1.0 - 0.75 * p).powi(idle_anc_z))
                .clamp(1e-6, 0.45);
                let total_layers = (lx + lz) as f64;
                let p_data_eff_z = (0.85 * total_layers * p).clamp(1e-5, 0.25);
                let p_data_eff_x = (0.85 * total_layers * p).clamp(1e-5, 0.25);
                let p_syn_nz_x = (1.0 - (1.0 - p_data_eff_z).powi(wx)).clamp(1e-4, 0.45);
                let p_syn_nz_z = (1.0 - (1.0 - p_data_eff_x).powi(wz)).clamp(1e-4, 0.45);

                let p_res_syn_x = if code.mx_max_deg <= 24 {
                    (0.35 * p_meas_eff_x).clamp(1e-5, 0.20)
                } else {
                    (0.90 * p_meas_eff_x).clamp(1e-5, 0.30)
                };
                let p_res_syn_z = if code.mz_max_deg <= 24 {
                    (0.35 * p_meas_eff_z).clamp(1e-5, 0.20)
                } else {
                    (0.90 * p_meas_eff_z).clamp(1e-5, 0.30)
                };

                let meta_iters_x = if code.mx_max_deg <= 24 { 10 } else { 4 };
                let meta_iters_z = if code.mz_max_deg <= 24 { 10 } else { 4 };
                let round_bp_iters = if code.n > 3000 { 8 } else { 10 };
                let final_bp_iters = if code.n > 3000 { 16 } else { 20 };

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
                        for c in 0..code.hx.n_checks {
                            anc_x_hx[c] = 0;
                            anc_z_hx[c] = if p > 0.0 && rng.next_unit() < p {
                                rng.sample_trit_nz()
                            } else {
                                0
                            };
                        }
                        for layer in 0..code.sched_x.n_layers {
                            stamp = stamp.wrapping_add(1);
                            for &(c, q, sgn) in &code.sched_x.layer_ops[layer] {
                                data_stamp[q] = stamp;
                                anc_stamp_x[c] = stamp;
                                if anc_x_hx[c] != 0 {
                                    e_x[q] = (e_x[q] + sgn * anc_x_hx[c]) % 3;
                                    hooks_x += 1;
                                }
                                anc_z_hx[c] = (anc_z_hx[c] + 2 * sgn * e_z[q]) % 3;
                                if p > 0.0 && rng.next_unit() < p {
                                    let (dax, daz, dqx, dqz) = rng.sample_pauli2();
                                    anc_x_hx[c] = (anc_x_hx[c] + dax) % 3;
                                    anc_z_hx[c] = (anc_z_hx[c] + daz) % 3;
                                    e_x[q] = (e_x[q] + dqx) % 3;
                                    e_z[q] = (e_z[q] + dqz) % 3;
                                }
                            }
                            if p > 0.0 {
                                for q in 0..code.n {
                                    if data_stamp[q] != stamp && rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        e_x[q] = (e_x[q] + dx) % 3;
                                        e_z[q] = (e_z[q] + dz) % 3;
                                    }
                                }
                                for c in 0..code.hx.n_checks {
                                    if anc_stamp_x[c] != stamp && rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        anc_x_hx[c] = (anc_x_hx[c] + dx) % 3;
                                        anc_z_hx[c] = (anc_z_hx[c] + dz) % 3;
                                    }
                                }
                            }
                        }
                        for c in 0..code.hx.n_checks {
                            let mut meas = (3 - anc_z_hx[c]) % 3;
                            if p > 0.0 && rng.next_unit() < p {
                                meas = (meas + rng.sample_trit_nz()) % 3;
                            }
                            s_obs_x[c] = meas;
                        }

                        for c in 0..code.hz.n_checks {
                            anc_x_hz[c] = if p > 0.0 && rng.next_unit() < p {
                                rng.sample_trit_nz()
                            } else {
                                0
                            };
                            anc_z_hz[c] = 0;
                        }
                        for layer in 0..code.sched_z.n_layers {
                            stamp = stamp.wrapping_add(1);
                            for &(c, q, sgn) in &code.sched_z.layer_ops[layer] {
                                data_stamp[q] = stamp;
                                anc_stamp_z[c] = stamp;
                                anc_x_hz[c] = (anc_x_hz[c] + sgn * e_x[q]) % 3;
                                if anc_z_hz[c] != 0 {
                                    e_z[q] = (e_z[q] + 2 * sgn * anc_z_hz[c]) % 3;
                                    hooks_z += 1;
                                }
                                if p > 0.0 && rng.next_unit() < p {
                                    let (dqx, dqz, dax, daz) = rng.sample_pauli2();
                                    e_x[q] = (e_x[q] + dqx) % 3;
                                    e_z[q] = (e_z[q] + dqz) % 3;
                                    anc_x_hz[c] = (anc_x_hz[c] + dax) % 3;
                                    anc_z_hz[c] = (anc_z_hz[c] + daz) % 3;
                                }
                            }
                            if p > 0.0 {
                                for q in 0..code.n {
                                    if data_stamp[q] != stamp && rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        e_x[q] = (e_x[q] + dx) % 3;
                                        e_z[q] = (e_z[q] + dz) % 3;
                                    }
                                }
                                for c in 0..code.hz.n_checks {
                                    if anc_stamp_z[c] != stamp && rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        anc_x_hz[c] = (anc_x_hz[c] + dx) % 3;
                                        anc_z_hz[c] = (anc_z_hz[c] + dz) % 3;
                                    }
                                }
                            }
                        }
                        for c in 0..code.hz.n_checks {
                            let mut meas = anc_x_hz[c];
                            if p > 0.0 && rng.next_unit() < p {
                                meas = (meas + rng.sample_trit_nz()) % 3;
                            }
                            s_obs_z[c] = meas;
                        }

                        code.mx.apply(&s_obs_x, &mut sig_x);
                        decode_meta_serial_bp_osd2(
                            &code.mx,
                            &s_obs_x,
                            &sig_x,
                            p_syn_nz_x,
                            p_meas_eff_x,
                            meta_iters_x,
                            true,
                            code.mx_max_deg <= 24,
                            &mut ws_mx,
                            &mut m_hat_x,
                        );
                        for i in 0..code.hx.n_checks {
                            s_hat_x[i] = (s_obs_x[i] + 2 * m_hat_x[i]) % 3;
                        }
                        code.mx.apply(&s_hat_x, &mut sig_chk_x);
                        viol_mx += sig_chk_x.iter().filter(|&&v| v != 0).count();

                        run_gf3_serial_bp(
                            &code.hx,
                            &s_hat_x,
                            p_data_eff_z,
                            p_res_syn_x,
                            round_bp_iters,
                            0.55,
                            &mut ws_hx,
                            &mut e_hat_z,
                        );
                        greedy_peel_gf3_residual(&code.hx, &s_hat_x, &mut e_hat_z, &ws_hx.post_err, 3);
                        for q in 0..code.n {
                            e_z[q] = (e_z[q] + 2 * e_hat_z[q]) % 3;
                        }

                        code.mz.apply(&s_obs_z, &mut sig_z);
                        decode_meta_serial_bp_osd2(
                            &code.mz,
                            &s_obs_z,
                            &sig_z,
                            p_syn_nz_z,
                            p_meas_eff_z,
                            meta_iters_z,
                            true,
                            code.mz_max_deg <= 24,
                            &mut ws_mz,
                            &mut m_hat_z,
                        );
                        for i in 0..code.hz.n_checks {
                            s_hat_z[i] = (s_obs_z[i] + 2 * m_hat_z[i]) % 3;
                        }
                        code.mz.apply(&s_hat_z, &mut sig_chk_z);
                        viol_mz += sig_chk_z.iter().filter(|&&v| v != 0).count();

                        run_gf3_serial_bp(
                            &code.hz,
                            &s_hat_z,
                            p_data_eff_x,
                            p_res_syn_z,
                            round_bp_iters,
                            0.55,
                            &mut ws_hz,
                            &mut e_hat_x,
                        );
                        greedy_peel_gf3_residual(&code.hz, &s_hat_z, &mut e_hat_x, &ws_hz.post_err, 3);
                        for q in 0..code.n {
                            e_x[q] = (e_x[q] + 2 * e_hat_x[q]) % 3;
                        }
                    }

                    code.hx.apply(&e_z, &mut s_hat_x);
                    let fx = if s_hat_x.iter().all(|&x| x == 0) {
                        !code.span_hz.dense_in_span_ro(&e_z, &mut sc_hz)
                    } else {
                        let bp_ok = run_gf3_serial_bp(
                            &code.hx,
                            &s_hat_x,
                            p_data_eff_z.max(0.01),
                            0.0,
                            final_bp_iters,
                            0.55,
                            &mut ws_hx,
                            &mut e_hat_z,
                        );
                        let solved = if bp_ok {
                            true
                        } else {
                            decode_gf3_serial_bp_osd2(
                                &code.hx,
                                &s_hat_x,
                                p_data_eff_z.max(0.01),
                                1,
                                0.55,
                                16,
                                8,
                                &mut ws_hx,
                                &mut e_hat_z,
                            )
                        };
                        if !solved {
                            true
                        } else {
                            for q in 0..code.n {
                                e_z[q] = (e_z[q] + 2 * e_hat_z[q]) % 3;
                            }
                            code.hx.apply(&e_z, &mut s_hat_x);
                            if s_hat_x.iter().any(|&x| x != 0) {
                                true
                            } else {
                                !code.span_hz.dense_in_span_ro(&e_z, &mut sc_hz)
                            }
                        }
                    };

                    code.hz.apply(&e_x, &mut s_hat_z);
                    let fz = if s_hat_z.iter().all(|&x| x == 0) {
                        !code.span_hx.dense_in_span_ro(&e_x, &mut sc_hx)
                    } else {
                        let bp_ok = run_gf3_serial_bp(
                            &code.hz,
                            &s_hat_z,
                            p_data_eff_x.max(0.01),
                            0.0,
                            final_bp_iters,
                            0.55,
                            &mut ws_hz,
                            &mut e_hat_x,
                        );
                        let solved = if bp_ok {
                            true
                        } else {
                            decode_gf3_serial_bp_osd2(
                                &code.hz,
                                &s_hat_z,
                                p_data_eff_x.max(0.01),
                                1,
                                0.55,
                                16,
                                8,
                                &mut ws_hz,
                                &mut e_hat_x,
                            )
                        };
                        if !solved {
                            true
                        } else {
                            for q in 0..code.n {
                                e_x[q] = (e_x[q] + 2 * e_hat_x[q]) % 3;
                            }
                            code.hz.apply(&e_x, &mut s_hat_z);
                            if s_hat_z.iter().any(|&x| x != 0) {
                                true
                            } else {
                                !code.span_hx.dense_in_span_ro(&e_x, &mut sc_hx)
                            }
                        }
                    };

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
        })
        .collect();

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
    CompactCircuitStats {
        name: code.name.clone(),
        n: code.n,
        k: code.k,
        p,
        rounds,
        trials,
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

#[derive(Clone, Debug, Serialize)]
pub struct Toric2DCircuitStats {
    #[serde(rename = "L")]
    pub l: usize,
    pub p: f64,
    pub trials: usize,
    pub rounds: usize,
    #[serde(rename = "fail_x")]
    pub fail_x_sector: usize,
    pub rate_x: f64,
    pub ci_x: [f64; 2],
    #[serde(rename = "fail_z")]
    pub fail_z_sector: usize,
    pub rate_z: f64,
    pub ci_z: [f64; 2],
    pub fail_any: usize,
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
                (2 * u, 1),
                (2 * u + 1, 1),
                (2 * (xm + l * y), 2),
                (2 * (x + l * ym) + 1, 2),
            ];
            plaq_sched[u] = [
                (2 * u, 1),
                (2 * (xp + l * y) + 1, 1),
                (2 * (x + l * yp), 2),
                (2 * u + 1, 2),
            ];
        }
    }
    (star_sched, plaq_sched)
}

fn compute_toric_2d_syndrome(sched: &[[(usize, u8); 4]], e: &[u8], out: &mut [u8]) {
    for (u, row) in sched.iter().enumerate() {
        let mut s = 0u8;
        for &(edge, sgn) in row {
            s = (s + sgn * e[edge]) % 3;
        }
        out[u] = s;
    }
}

fn pair_defects_2d(l: usize, s_work: &mut [u8], e_tgt: &mut [u8], is_dual: bool) {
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
                    let e = 2 * (cx + l * cy);
                    e_tgt[e] = (e_tgt[e] + 3 - q) % 3;
                } else {
                    let e = 2 * (nx + l * cy);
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
                let e = 2 * (cx + l * ny);
                e_tgt[e] = (e_tgt[e] + q) % 3;
            } else {
                let e = 2 * (cx + l * cy);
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

            pair_defects_2d(l, &mut s_x, &mut e_z, false);
            pair_defects_2d(l, &mut s_z, &mut e_x, true);
        }

        compute_toric_2d_syndrome(&star_sched, &e_z, &mut s_x);
        compute_toric_2d_syndrome(&plaq_sched, &e_x, &mut s_z);
        pair_defects_2d(l, &mut s_x, &mut e_z, false);
        pair_defects_2d(l, &mut s_z, &mut e_x, true);

        compute_toric_2d_syndrome(&star_sched, &e_z, &mut s_x);
        compute_toric_2d_syndrome(&plaq_sched, &e_x, &mut s_z);

        let mut lz0 = 0u8;
        let mut lz1 = 0u8;
        let mut lx0 = 0u8;
        let mut lx1 = 0u8;
        for i in 0..l {
            lz0 = (lz0 + e_z[2 * (l * i)]) % 3;
            lz1 = (lz1 + e_z[2 * i + 1]) % 3;
            lx0 = (lx0 + e_x[2 * i]) % 3;
            lx1 = (lx1 + e_x[2 * (l * i) + 1]) % 3;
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
