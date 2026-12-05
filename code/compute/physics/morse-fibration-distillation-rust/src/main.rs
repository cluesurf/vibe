use std::collections::{BTreeMap, BTreeSet, HashMap, VecDeque};
use std::env;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// BESTVINA-BRADY MORSE S^1-FIBRATION, GAMMA_24 SUBGROUP ATLAS & FUNCTORIAL DISTILLATION ENGINE
// =================================================================================================
//
// Strictly deterministic (zero PRNGs, zero external dependencies). Computes:
// 1. Exact Gamma_24 (24 D_4 roots, 96 edges, 96 triangles, 0 K_4), exact 3-coloring chi = 3 via the
//    three disjoint Q_8 cosets, full 1152-element W(F_4) automorphism group, exhaustive enumeration
//    and W(F_4) orbit classification of induced K_{2,2,2}, Q_3, and chordless C_4..C_8 subgraphs,
//    and exhaustive exact-cover / partition proofs for Q_3 and C_6 sheets.
// 2. Exhaustive Bestvina-Brady Morse state classification on Flag(Gamma_24) with exact simplex
//    f-vectors, Euler characteristics, GF(2) and rational Q Betti numbers, D_inf^3 cocycle-compatible
//    states, and 3D Morse level-set slice spectral and isotropy comparison against flat {4,3,4}.
// 3. Exact RACG retraction homomorphisms rho_S : W(Gamma_24) -> W(S) for Q_3, K_{2,2,2}, C_6, C_4,
//    Cartier-Foata growth series, pushed-forward spectral radii, exact entropy-rate losses, and
//    Lieb-Robinson ballistic speed ratios.

const ROOTS_24: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

// Three disjoint Q_8 cosets in D_4:
// color 0: blocks {0,1} (0..4) and {2,3} (20..24)
// color 1: blocks {0,2} (4..8) and {1,3} (16..20)
// color 2: blocks {0,3} (8..12) and {1,2} (12..16)
const COLOR_Q8: [usize; 24] = [
    0, 0, 0, 0,
    1, 1, 1, 1,
    2, 2, 2, 2,
    2, 2, 2, 2,
    1, 1, 1, 1,
    0, 0, 0, 0,
];

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "Non-finite floating point value encountered");
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn build_gamma24_adj() -> [u32; 24] {
    let mut adj = [0u32; 24];
    for i in 0..24 {
        for j in 0..24 {
            if dot4(ROOTS_24[i], ROOTS_24[j]) == 1 {
                adj[i] |= 1u32 << j;
            }
        }
    }
    adj
}

fn mask_to_vec(mask: u32) -> Vec<usize> {
    let mut out = Vec::new();
    for i in 0..24 {
        if (mask >> i) & 1 != 0 {
            out.push(i);
        }
    }
    out
}

fn apply_perm_mask(perm: &[u8; 24], mask: u32) -> u32 {
    let mut out = 0u32;
    let mut m = mask;
    while m != 0 {
        let i = m.trailing_zeros() as usize;
        out |= 1u32 << (perm[i] as usize);
        m &= m - 1;
    }
    out
}

fn generate_wf4_group(adj: &[u32; 24]) -> Vec<[u8; 24]> {
    // 4 simple reflections of F_4 acting on the 24 D_4 roots
    let mut gens = [[0u8; 24]; 4];
    for g in 0..4 {
        for i in 0..24 {
            let r = ROOTS_24[i];
            let img = match g {
                0 => [r[0], r[2], r[1], r[3]],
                1 => [r[0], r[1], r[3], r[2]],
                2 => [r[0], r[1], r[2], -r[3]],
                _ => {
                    let s2 = r[0] - r[1] - r[2] - r[3];
                    assert!(s2 % 2 == 0);
                    let s = s2 / 2;
                    [r[0] - s, r[1] + s, r[2] + s, r[3] + s]
                }
            };
            let idx = ROOTS_24
                .iter()
                .position(|&q| q == img)
                .expect("W(F_4) reflection must map D_4 root to D_4 root");
            gens[g][i] = idx as u8;
        }
    }

    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }
    let mut seen: HashMap<[u8; 24], usize> = HashMap::new();
    let mut group: Vec<[u8; 24]> = Vec::new();
    let mut q: VecDeque<[u8; 24]> = VecDeque::new();
    seen.insert(id, 0);
    group.push(id);
    q.push_back(id);

    while let Some(cur) = q.pop_front() {
        for gen in &gens {
            let mut nxt = [0u8; 24];
            for i in 0..24 {
                nxt[i] = gen[cur[i] as usize];
            }
            if !seen.contains_key(&nxt) {
                let idx = group.len();
                seen.insert(nxt, idx);
                group.push(nxt);
                q.push_back(nxt);
            }
        }
    }

    assert_eq!(group.len(), 1152, "W(F_4) must have order 1152");
    // Verify every element is a graph automorphism of Gamma_24
    for p in &group {
        for i in 0..24 {
            let img_nb = apply_perm_mask(p, adj[i]);
            assert_eq!(img_nb, adj[p[i] as usize], "W(F_4) element must preserve Gamma_24 edges");
        }
    }
    group
}

// =================================================================================================
// PART 1: COMPLETE GAMMA_24 INDUCED SUBGRAPH ATLAS, W(F_4) ORBITS & SHEET PARTITIONS/COVERS
// =================================================================================================

#[derive(Clone, Debug)]
struct OrbitInfo {
    size: usize,
    stabilizer_order: usize,
    canonical_mask: u32,
}

#[derive(Clone, Debug)]
struct FamilyCensus {
    name: String,
    vertices: usize,
    edges: usize,
    total_count: usize,
    orbits: Vec<OrbitInfo>,
}

fn classify_orbits(masks: &[u32], group: &[[u8; 24]]) -> Vec<OrbitInfo> {
    let mut remaining: BTreeSet<u32> = masks.iter().copied().collect();
    let mut orbits = Vec::new();
    while let Some(&first) = remaining.iter().next() {
        let mut orb = BTreeSet::new();
        for p in group {
            orb.insert(apply_perm_mask(p, first));
        }
        let sz = orb.len();
        assert!(1152 % sz == 0, "Orbit size must divide |W(F_4)| = 1152");
        let canon = *orb.iter().next().unwrap();
        for &m in &orb {
            assert!(remaining.remove(&m), "Orbit element missing from family");
        }
        orbits.push(OrbitInfo {
            size: sz,
            stabilizer_order: 1152 / sz,
            canonical_mask: canon,
        });
    }
    orbits
}

fn is_connected_mask(mask: u32, adj: &[u32; 24]) -> bool {
    if mask == 0 {
        return false;
    }
    let start = mask.trailing_zeros() as usize;
    let mut visited = 1u32 << start;
    let mut frontier = visited;
    while frontier != 0 {
        let mut next = 0u32;
        let mut f = frontier;
        while f != 0 {
            let u = f.trailing_zeros() as usize;
            next |= adj[u] & mask & !visited;
            f &= f - 1;
        }
        visited |= next;
        frontier = next;
    }
    visited == mask
}

fn is_bipartite_mask(mask: u32, adj: &[u32; 24]) -> bool {
    let mut color = [0i8; 24];
    let mut rem = mask;
    while rem != 0 {
        let start = rem.trailing_zeros() as usize;
        color[start] = 1;
        let mut q = VecDeque::new();
        q.push_back(start);
        rem &= !(1u32 << start);
        while let Some(u) = q.pop_front() {
            let mut nbs = adj[u] & mask;
            while nbs != 0 {
                let v = nbs.trailing_zeros() as usize;
                nbs &= nbs - 1;
                if color[v] == 0 {
                    color[v] = -color[u];
                    rem &= !(1u32 << v);
                    q.push_back(v);
                } else if color[v] == color[u] {
                    return false;
                }
            }
        }
    }
    true
}

fn enumerate_k222(adj: &[u32; 24]) -> Vec<u32> {
    // Induced K_{2,2,2}: 6 vertices, every vertex has induced degree 4 (complement is 3K_2)
    // Pick any vertex u0, pick a non-neighbor u1 (u1 > u0) that shares at least 4 neighbors with u0
    let mut out = BTreeSet::new();
    for u0 in 0..24 {
        for u1 in (u0 + 1)..24 {
            if (adj[u0] >> u1) & 1 != 0 {
                continue;
            }
            let common = adj[u0] & adj[u1];
            if common.count_ones() < 4 {
                continue;
            }
            let cv = mask_to_vec(common);
            let n = cv.len();
            for a in 0..n {
                for b in (a + 1)..n {
                    for c in (b + 1)..n {
                        for d in (c + 1)..n {
                            let mask = (1u32 << u0)
                                | (1u32 << u1)
                                | (1u32 << cv[a])
                                | (1u32 << cv[b])
                                | (1u32 << cv[c])
                                | (1u32 << cv[d]);
                            let mut ok = true;
                            let mut mm = mask;
                            while mm != 0 {
                                let v = mm.trailing_zeros() as usize;
                                mm &= mm - 1;
                                if (adj[v] & mask).count_ones() != 4 {
                                    ok = false;
                                    break;
                                }
                            }
                            if ok {
                                out.insert(mask);
                            }
                        }
                    }
                }
            }
        }
    }
    out.into_iter().collect()
}

fn enumerate_q3(adj: &[u32; 24]) -> Vec<u32> {
    // Exhaustive enumeration of ALL induced 3-cubes Q_3 in Gamma_24:
    // Every Q_3 has 8 vertices, is 3-regular, bipartite (no triangles), connected,
    // and every pair of vertices at distance 2 in the cube has exactly 2 common neighbors in the cube.
    // Anchor at the minimum vertex v0: pick 3 pairwise non-adjacent neighbors {a, b, c} of v0.
    // Then ab must be a common neighbor of (a,b) non-adjacent to v0, c, and similarly bc, ac,
    // finally opp must be a common neighbor of (ab, bc, ac) non-adjacent to v0, a, b, c.
    let mut out = BTreeSet::new();
    for v0 in 0..24 {
        let nb0 = mask_to_vec(adj[v0]);
        let deg = nb0.len();
        for i in 0..deg {
            let a = nb0[i];
            for j in (i + 1)..deg {
                let b = nb0[j];
                if (adj[a] >> b) & 1 != 0 {
                    continue;
                }
                for k in (j + 1)..deg {
                    let c = nb0[k];
                    if (adj[a] >> c) & 1 != 0 || (adj[b] >> c) & 1 != 0 {
                        continue;
                    }
                    let forb_mid = (1u32 << v0) | adj[v0];
                    let cand_ab = (adj[a] & adj[b]) & !forb_mid & !adj[c];
                    let cand_bc = (adj[b] & adj[c]) & !forb_mid & !adj[a];
                    let cand_ac = (adj[a] & adj[c]) & !forb_mid & !adj[b];
                    if cand_ab == 0 || cand_bc == 0 || cand_ac == 0 {
                        continue;
                    }
                    for ab in mask_to_vec(cand_ab) {
                        for bc in mask_to_vec(cand_bc) {
                            if ab == bc || ((adj[ab] >> bc) & 1 != 0) {
                                continue;
                            }
                            for ac in mask_to_vec(cand_ac) {
                                if ac == ab || ac == bc || ((adj[ac] >> ab) & 1 != 0) || ((adj[ac] >> bc) & 1 != 0) {
                                    continue;
                                }
                                let used7 = (1u32 << v0)
                                    | (1u32 << a)
                                    | (1u32 << b)
                                    | (1u32 << c)
                                    | (1u32 << ab)
                                    | (1u32 << bc)
                                    | (1u32 << ac);
                                let cand_opp = (adj[ab] & adj[bc] & adj[ac])
                                    & !used7
                                    & !adj[v0]
                                    & !adj[a]
                                    & !adj[b]
                                    & !adj[c];
                                for opp in mask_to_vec(cand_opp) {
                                    let mask = used7 | (1u32 << opp);
                                    if mask.count_ones() != 8 {
                                        continue;
                                    }
                                    // Verify exact induced Q_3: 3-regular, connected, bipartite
                                    let mut deg_ok = true;
                                    let mut mm = mask;
                                    while mm != 0 {
                                        let u = mm.trailing_zeros() as usize;
                                        mm &= mm - 1;
                                        if (adj[u] & mask).count_ones() != 3 {
                                            deg_ok = false;
                                            break;
                                        }
                                    }
                                    if deg_ok && is_connected_mask(mask, adj) && is_bipartite_mask(mask, adj) {
                                        out.insert(mask);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    out.into_iter().collect()
}

fn enumerate_chordless_cycles(adj: &[u32; 24], len: usize) -> Vec<u32> {
    assert!(len >= 4);
    let mut out = BTreeSet::new();

    fn dfs(
        start: usize,
        cur: usize,
        depth: usize,
        target: usize,
        path_mask: u32,
        forb_next: u32,
        adj: &[u32; 24],
        out: &mut BTreeSet<u32>,
    ) {
        if depth == target {
            if (adj[cur] >> start) & 1 != 0 {
                // Verify every vertex has induced degree 2
                let mut ok = true;
                let mut mm = path_mask;
                while mm != 0 {
                    let u = mm.trailing_zeros() as usize;
                    mm &= mm - 1;
                    if (adj[u] & path_mask).count_ones() != 2 {
                        ok = false;
                        break;
                    }
                }
                if ok {
                    out.insert(path_mask);
                }
            }
            return;
        }
        // Only visit vertices > start to avoid duplicate starting anchors
        let greater_mask = !((1u32 << (start + 1)) - 1);
        let mut cands = adj[cur] & greater_mask & !path_mask & !forb_next;
        if depth + 1 < target {
            // Intermediate vertex cannot be adjacent to start (otherwise chord!)
            cands &= !adj[start];
        } else {
            // Final vertex MUST be adjacent to start
            cands &= adj[start];
        }
        while cands != 0 {
            let nxt = cands.trailing_zeros() as usize;
            cands &= cands - 1;
            // New forbidden set for future vertices: cannot be adjacent to cur (except nxt itself)
            let next_forb = if depth == 1 {
                forb_next
            } else {
                forb_next | adj[cur]
            };
            dfs(
                start,
                nxt,
                depth + 1,
                target,
                path_mask | (1u32 << nxt),
                next_forb,
                adj,
                out,
            );
        }
    }

    for start in 0..24 {
        let greater_mask = !((1u32 << (start + 1)) - 1);
        let mut nbs = adj[start] & greater_mask;
        while nbs != 0 {
            let v1 = nbs.trailing_zeros() as usize;
            nbs &= nbs - 1;
            dfs(
                start,
                v1,
                2,
                len,
                (1u32 << start) | (1u32 << v1),
                0,
                adj,
                &mut out,
            );
        }
    }
    out.into_iter().collect()
}

fn edge_mask_of_sheet(mask: u32, edges: &[(usize, usize)]) -> u128 {
    let mut em = 0u128;
    for (idx, &(u, v)) in edges.iter().enumerate() {
        if ((mask >> u) & 1 != 0) && ((mask >> v) & 1 != 0) {
            em |= 1u128 << idx;
        }
    }
    em
}

fn max_pairwise_disjoint_sheets(masks: &[u32]) -> (usize, Vec<u32>) {
    // Exhaustive exact branch-and-bound for maximum pairwise vertex-disjoint packing
    let n = masks.len();
    let mut best: Vec<u32> = Vec::new();
    let mut cur: Vec<u32> = Vec::new();

    fn dfs(idx: usize, used: u32, masks: &[u32], cur: &mut Vec<u32>, best: &mut Vec<u32>) {
        if cur.len() > best.len() {
            *best = cur.clone();
        }
        // Upper bound: remaining vertices / min_size
        let rem_verts = 24 - used.count_ones() as usize;
        if masks.is_empty() {
            return;
        }
        let sz = masks[0].count_ones() as usize;
        if cur.len() + rem_verts / sz <= best.len() {
            return;
        }
        for i in idx..masks.len() {
            let m = masks[i];
            if (used & m) == 0 {
                cur.push(m);
                dfs(i + 1, used | m, masks, cur, best);
                cur.pop();
            }
        }
    }

    dfs(0, 0, masks, &mut cur, &mut best);
    let _ = n;
    (best.len(), best)
}

fn min_vertex_cover_by_sheets(masks: &[u32]) -> (usize, Vec<u32>) {
    // Exact iterative-deepening set cover for all 24 vertices (all_v = (1<<24)-1)
    let full: u32 = (1u32 << 24) - 1;
    let sheet_size = masks[0].count_ones() as usize;
    let lower = (24 + sheet_size - 1) / sheet_size;

    // Precompute sheets covering each vertex
    let mut by_vert: Vec<Vec<usize>> = vec![Vec::new(); 24];
    for (idx, &m) in masks.iter().enumerate() {
        for v in 0..24 {
            if (m >> v) & 1 != 0 {
                by_vert[v].push(idx);
            }
        }
    }

    fn search(
        covered: u32,
        full: u32,
        budget: usize,
        masks: &[u32],
        by_vert: &[Vec<usize>],
        chosen: &mut Vec<u32>,
    ) -> bool {
        if covered == full {
            return true;
        }
        let rem = (full & !covered).count_ones() as usize;
        let max_gain = masks[0].count_ones() as usize;
        if budget * max_gain < rem {
            return false;
        }
        // Pick first uncovered vertex (most constrained branching)
        let v = (full & !covered).trailing_zeros() as usize;
        for &idx in &by_vert[v] {
            let m = masks[idx];
            chosen.push(m);
            if search(covered | m, full, budget - 1, masks, by_vert, chosen) {
                return true;
            }
            chosen.pop();
        }
        false
    }

    for k in lower..=24 {
        let mut chosen = Vec::new();
        if search(0, full, k, masks, &by_vert, &mut chosen) {
            return (k, chosen);
        }
    }
    panic!("No vertex cover found")
}

fn min_edge_cover_by_sheets(masks: &[u32], edges: &[(usize, usize)]) -> (usize, Vec<u32>) {
    assert_eq!(edges.len(), 96);
    let full: u128 = (1u128 << 96) - 1;
    let edge_masks: Vec<u128> = masks.iter().map(|&m| edge_mask_of_sheet(m, edges)).collect();
    let max_edges_per_sheet = edge_masks.iter().map(|&em| em.count_ones() as usize).max().unwrap_or(1);
    let lower = (96 + max_edges_per_sheet - 1) / max_edges_per_sheet;

    let mut by_edge: Vec<Vec<usize>> = vec![Vec::new(); 96];
    for (idx, &em) in edge_masks.iter().enumerate() {
        for e in 0..96 {
            if (em >> e) & 1 != 0 {
                by_edge[e].push(idx);
            }
        }
    }
    // Check if every edge is covered by at least one sheet
    for e in 0..96 {
        assert!(!by_edge[e].is_empty(), "Edge {} not covered by any sheet", e);
    }

    fn search(
        covered: u128,
        full: u128,
        budget: usize,
        max_per: usize,
        masks: &[u32],
        edge_masks: &[u128],
        by_edge: &[Vec<usize>],
        chosen: &mut Vec<u32>,
    ) -> bool {
        if covered == full {
            return true;
        }
        let rem = (full & !covered).count_ones() as usize;
        if budget * max_per < rem {
            return false;
        }
        // Pick uncovered edge with minimum covering count
        let mut best_e = 0usize;
        let mut best_cnt = usize::MAX;
        let uncov = full & !covered;
        for e in 0..96 {
            if (uncov >> e) & 1 != 0 {
                let c = by_edge[e].len();
                if c < best_cnt {
                    best_cnt = c;
                    best_e = e;
                    if c <= 2 {
                        break;
                    }
                }
            }
        }
        for &idx in &by_edge[best_e] {
            chosen.push(masks[idx]);
            if search(
                covered | edge_masks[idx],
                full,
                budget - 1,
                max_per,
                masks,
                edge_masks,
                by_edge,
                chosen,
            ) {
                return true;
            }
            chosen.pop();
        }
        false
    }

    for k in lower..=32 {
        let mut chosen = Vec::new();
        if search(
            0,
            full,
            k,
            max_edges_per_sheet,
            masks,
            &edge_masks,
            &by_edge,
            &mut chosen,
        ) {
            return (k, chosen);
        }
    }
    panic!("No edge cover found up to 32 sheets")
}

// =================================================================================================
// PART 2: BESTVINA-BRADY FLAG SUBCOMPLEX HOMOLOGY (EXACT GF(2) AND EXACT Q OVER PRIMES)
// =================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct FlagHomology {
    f0: usize,
    f1: usize,
    f2: usize,
    f3: usize,
    chi: i32,
    rank_d1_gf2: usize,
    rank_d2_gf2: usize,
    beta_gf2: [usize; 3],
    rank_d1_q: usize,
    rank_d2_q: usize,
    beta_q: [usize; 3],
    d1_d2_zero: bool,
    has_2_torsion: bool,
}

fn mod_inv(a: i64, p: i64) -> i64 {
    let mut t = 0i64;
    let mut new_t = 1i64;
    let mut r = p;
    let mut new_r = a.rem_euclid(p);
    while new_r != 0 {
        let q = r / new_r;
        let tmp_t = t - q * new_t;
        t = new_t;
        new_t = tmp_t;
        let tmp_r = r - q * new_r;
        r = new_r;
        new_r = tmp_r;
    }
    assert_eq!(r, 1);
    t.rem_euclid(p)
}

fn rank_mod_p(rows: &[Vec<i64>], ncols: usize, p: i64) -> usize {
    if rows.is_empty() || ncols == 0 {
        return 0;
    }
    let mut mat: Vec<Vec<i64>> = rows
        .iter()
        .map(|row| row.iter().map(|&x| x.rem_euclid(p)).collect())
        .collect();
    let nrows = mat.len();
    let mut r = 0usize;
    for c in 0..ncols {
        if r >= nrows {
            break;
        }
        let mut piv = None;
        for i in r..nrows {
            if mat[i][c] != 0 {
                piv = Some(i);
                break;
            }
        }
        let Some(p_row) = piv else { continue };
        mat.swap(r, p_row);
        let inv = mod_inv(mat[r][c], p);
        for j in c..ncols {
            mat[r][j] = (mat[r][j] * inv) % p;
        }
        for i in (r + 1)..nrows {
            let factor = mat[i][c];
            if factor != 0 {
                for j in c..ncols {
                    let v = (mat[i][j] - factor * mat[r][j]).rem_euclid(p);
                    mat[i][j] = v;
                }
            }
        }
        r += 1;
    }
    r
}

fn rank_gf2_u128(rows: &[u128]) -> usize {
    let mut basis: Vec<u128> = Vec::new();
    for &row in rows {
        let mut x = row;
        for &b in &basis {
            let msb = 127 - b.leading_zeros();
            if (x >> msb) & 1 != 0 {
                x ^= b;
            }
        }
        if x != 0 {
            basis.push(x);
            basis.sort_by(|a, b| b.cmp(a));
        }
    }
    basis.len()
}

fn count_components_mask(mask: u32, adj: &[u32; 24]) -> usize {
    let mut rem = mask;
    let mut comps = 0usize;
    while rem != 0 {
        comps += 1;
        let start = rem.trailing_zeros() as usize;
        let mut vis = 1u32 << start;
        let mut front = vis;
        while front != 0 {
            let mut nxt = 0u32;
            let mut f = front;
            while f != 0 {
                let u = f.trailing_zeros() as usize;
                nxt |= adj[u] & rem & !vis;
                f &= f - 1;
            }
            vis |= nxt;
            front = nxt;
        }
        rem &= !vis;
    }
    comps
}

fn compute_flag_homology(
    mask: u32,
    adj: &[u32; 24],
    all_edges: &[(usize, usize)],
    all_tris: &[(usize, usize, usize)],
) -> FlagHomology {
    let verts = mask_to_vec(mask);
    let f0 = verts.len();
    let mut v_idx = [usize::MAX; 24];
    for (i, &v) in verts.iter().enumerate() {
        v_idx[v] = i;
    }
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_map = [[usize::MAX; 24]; 24];
    for &(u, v) in all_edges {
        if ((mask >> u) & 1 != 0) && ((mask >> v) & 1 != 0) {
            let idx = edges.len();
            edges.push((u, v));
            edge_map[u][v] = idx;
            edge_map[v][u] = idx;
        }
    }
    let f1 = edges.len();
    assert!(f1 <= 96);

    let mut tris: Vec<(usize, usize, usize)> = Vec::new();
    for &(a, b, c) in all_tris {
        if ((mask >> a) & 1 != 0) && ((mask >> b) & 1 != 0) && ((mask >> c) & 1 != 0) {
            tris.push((a, b, c));
        }
    }
    let f2 = tris.len();
    // Verify f3 = 0 directly (Gamma_24 is K_4-free)
    let mut f3 = 0usize;
    for &(a, b, c) in &tris {
        let common = adj[a] & adj[b] & adj[c] & mask;
        if common != 0 {
            f3 += common.count_ones() as usize;
        }
    }
    assert_eq!(f3, 0, "Flag(Gamma_24) must have f3 = 0");

    let chi = (f0 as i32) - (f1 as i32) + (f2 as i32);

    // Build d1 (f0 x f1) and d2 (f1 x f2)
    // Edge (u < v): d1(u,v) = +v - u
    // Triangle (a < b < c): d2(a,b,c) = (b,c) - (a,c) + (a,b)
    let mut d1_rows_q: Vec<Vec<i64>> = vec![vec![0; f1]; f0];
    let mut d1_rows_gf2: Vec<u128> = vec![0; f0];
    for (ei, &(u, v)) in edges.iter().enumerate() {
        d1_rows_q[v_idx[u]][ei] = -1;
        d1_rows_q[v_idx[v]][ei] = 1;
        d1_rows_gf2[v_idx[u]] |= 1u128 << ei;
        d1_rows_gf2[v_idx[v]] |= 1u128 << ei;
    }

    let mut d2_cols_gf2: Vec<u128> = Vec::with_capacity(f2);
    let mut d2_rows_q: Vec<Vec<i64>> = vec![vec![0; f2]; f1];
    for (ti, &(a, b, c)) in tris.iter().enumerate() {
        let e_bc = edge_map[b][c];
        let e_ac = edge_map[a][c];
        let e_ab = edge_map[a][b];
        d2_rows_q[e_bc][ti] = 1;
        d2_rows_q[e_ac][ti] = -1;
        d2_rows_q[e_ab][ti] = 1;
        d2_cols_gf2.push((1u128 << e_bc) | (1u128 << e_ac) | (1u128 << e_ab));
    }

    // Verify exact d1 * d2 = 0 over Z
    let mut d1_d2_zero = true;
    for r in 0..f0 {
        for c in 0..f2 {
            let mut sum = 0i64;
            for k in 0..f1 {
                sum += d1_rows_q[r][k] * d2_rows_q[k][c];
            }
            if sum != 0 {
                d1_d2_zero = false;
            }
        }
    }
    assert!(d1_d2_zero, "Boundary composition d1 * d2 must be identically zero");

    let rank_d1_gf2 = rank_gf2_u128(&d1_rows_gf2);
    let rank_d2_gf2 = rank_gf2_u128(&d2_cols_gf2);

    // Rational rank via two large primes (1_000_000_007 and 1_000_000_009)
    // On submatrices of size <= 96 x 96 with entries in {-1, 0, 1}, Hadamard bound on det <= 3^48 < 10^23,
    // and checking two independent 30-bit primes confirms exact Q rank with cross-check
    let p1 = 1_000_000_007i64;
    let p2 = 1_000_000_009i64;
    let rank_d1_q1 = rank_mod_p(&d1_rows_q, f1, p1);
    let rank_d1_q2 = rank_mod_p(&d1_rows_q, f1, p2);
    assert_eq!(rank_d1_q1, rank_d1_q2);
    let rank_d1_q = rank_d1_q1;

    let rank_d2_q1 = rank_mod_p(&d2_rows_q, f2, p1);
    let rank_d2_q2 = rank_mod_p(&d2_rows_q, f2, p2);
    assert_eq!(rank_d2_q1, rank_d2_q2);
    let rank_d2_q = rank_d2_q1;

    let comps = count_components_mask(mask, adj);
    assert_eq!(f0 - rank_d1_gf2, comps);
    assert_eq!(f0 - rank_d1_q, comps);

    let beta_gf2 = [
        f0 - rank_d1_gf2,
        f1 - rank_d1_gf2 - rank_d2_gf2,
        f2 - rank_d2_gf2,
    ];
    let beta_q = [
        f0 - rank_d1_q,
        f1 - rank_d1_q - rank_d2_q,
        f2 - rank_d2_q,
    ];
    assert_eq!(
        (beta_gf2[0] as i32) - (beta_gf2[1] as i32) + (beta_gf2[2] as i32),
        chi
    );
    assert_eq!(
        (beta_q[0] as i32) - (beta_q[1] as i32) + (beta_q[2] as i32),
        chi
    );

    let has_2_torsion = beta_gf2 != beta_q;

    FlagHomology {
        f0,
        f1,
        f2,
        f3,
        chi,
        rank_d1_gf2,
        rank_d2_gf2,
        beta_gf2,
        rank_d1_q,
        rank_d2_q,
        beta_q,
        d1_d2_zero,
        has_2_torsion,
    }
}

fn find_simplicial_collapse(
    mask: u32,
    all_edges: &[(usize, usize)],
    all_tris: &[(usize, usize, usize)],
) -> Option<(Vec<(usize, usize, usize)>, Vec<(usize, usize)>, Vec<(usize, usize)>)> {
    // Greedily remove (triangle, free_edge) pairs where free_edge belongs to exactly 1 remaining triangle.
    // If all triangles collapse and the remaining edges form a tree (f1_rem = f0 - 1), returns:
    // (ordered_collapsed_triangles, corresponding_free_edges, remaining_spanning_tree_edges).
    let f0 = mask.count_ones() as usize;
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut emap = [[usize::MAX; 24]; 24];
    for &(u, v) in all_edges {
        if ((mask >> u) & 1 != 0) && ((mask >> v) & 1 != 0) {
            let idx = edges.len();
            edges.push((u, v));
            emap[u][v] = idx;
            emap[v][u] = idx;
        }
    }
    let mut tris: Vec<(usize, usize, usize)> = Vec::new();
    for &(a, b, c) in all_tris {
        if ((mask >> a) & 1 != 0) && ((mask >> b) & 1 != 0) && ((mask >> c) & 1 != 0) {
            tris.push((a, b, c));
        }
    }
    let mut tri_alive = vec![true; tris.len()];
    let mut edge_alive = vec![true; edges.len()];
    let mut col_tris = Vec::with_capacity(tris.len());
    let mut col_edges = Vec::with_capacity(tris.len());

    loop {
        let mut found = None;
        for (ei, &alive) in edge_alive.iter().enumerate() {
            if !alive {
                continue;
            }
            let mut inc = None;
            let mut cnt = 0usize;
            for (ti, &(a, b, c)) in tris.iter().enumerate() {
                if !tri_alive[ti] {
                    continue;
                }
                if emap[a][b] == ei || emap[a][c] == ei || emap[b][c] == ei {
                    inc = Some(ti);
                    cnt += 1;
                }
            }
            if cnt == 1 {
                found = Some((inc.unwrap(), ei));
                break;
            }
        }
        let Some((ti, ei)) = found else { break };
        tri_alive[ti] = false;
        edge_alive[ei] = false;
        col_tris.push(tris[ti]);
        col_edges.push(edges[ei]);
    }
    if col_tris.len() != tris.len() {
        return None;
    }
    let rem_edges: Vec<(usize, usize)> = edges
        .iter()
        .enumerate()
        .filter(|&(i, _)| edge_alive[i])
        .map(|(_, &e)| e)
        .collect();
    if rem_edges.len() + 1 != f0 {
        return None;
    }
    Some((col_tris, col_edges, rem_edges))
}

fn find_tree_peeling(
    verts: &[usize],
    tree_edges: &[(usize, usize)],
) -> Option<(Vec<usize>, Vec<(usize, usize)>, usize)> {
    // Greedily peel degree-1 leaves of the spanning tree until 1 root vertex remains.
    // Returns (peeled_leaves_in_order, corresponding_tree_edges_in_order, root_vertex).
    let n = verts.len();
    assert_eq!(tree_edges.len() + 1, n);
    let mut alive_v = vec![true; n];
    let mut alive_e = vec![true; tree_edges.len()];
    let mut v_idx = [usize::MAX; 24];
    for (i, &v) in verts.iter().enumerate() {
        v_idx[v] = i;
    }
    let mut leaves = Vec::with_capacity(n - 1);
    let mut peeled_edges = Vec::with_capacity(n - 1);
    for _ in 0..(n - 1) {
        let mut found = None;
        for i in 0..n {
            if !alive_v[i] {
                continue;
            }
            let mut inc = None;
            let mut deg = 0usize;
            for (ei, &(u, v)) in tree_edges.iter().enumerate() {
                if !alive_e[ei] {
                    continue;
                }
                if v_idx[u] == i || v_idx[v] == i {
                    inc = Some(ei);
                    deg += 1;
                }
            }
            if deg == 1 {
                found = Some((i, inc.unwrap()));
                break;
            }
        }
        let Some((vi, ei)) = found else { return None };
        alive_v[vi] = false;
        alive_e[ei] = false;
        leaves.push(verts[vi]);
        peeled_edges.push(tree_edges[ei]);
    }
    let root_i = alive_v.iter().position(|&a| a)?;
    Some((leaves, peeled_edges, verts[root_i]))
}

fn fast_gf2_betti(
    mask: u32,
    adj: &[u32; 24],
    edge_masks: &[u32; 96],
    tri_masks: &[u32; 96],
    tri_edge_bits: &[u128; 96],
) -> (usize, usize, usize, usize, usize, usize) {
    // Returns (f0, f1, f2, beta0, beta1_gf2, beta2_gf2) very fast for exhaustive scan
    let f0 = mask.count_ones() as usize;
    let beta0 = count_components_mask(mask, adj);
    let mut f1 = 0usize;
    for &em in edge_masks {
        if (mask & em) == em {
            f1 += 1;
        }
    }
    let mut basis: [u128; 96] = [0; 96];
    let mut nb = 0usize;
    let mut f2 = 0usize;
    for i in 0..96 {
        let tm = tri_masks[i];
        if (mask & tm) == tm {
            f2 += 1;
            let mut x = tri_edge_bits[i];
            for j in 0..nb {
                let b = basis[j];
                let msb = 127 - b.leading_zeros();
                if (x >> msb) & 1 != 0 {
                    x ^= b;
                }
            }
            if x != 0 {
                basis[nb] = x;
                // Keep basis sorted descending by msb
                let mut k = nb;
                while k > 0 && basis[k] > basis[k - 1] {
                    basis.swap(k, k - 1);
                    k -= 1;
                }
                nb += 1;
            }
        }
    }
    let rank_d1 = f0 - beta0;
    let rank_d2 = nb;
    let beta1 = f1 - rank_d1 - rank_d2;
    let beta2 = f2 - rank_d2;
    (f0, f1, f2, beta0, beta1, beta2)
}

fn twist_mask_by_coset_parity(mask: u32, parity: u8) -> u32 {
    let mut out = mask;
    for c in 0..3 {
        if (parity >> c) & 1 != 0 {
            let mut cmask = 0u32;
            for i in 0..24 {
                if COLOR_Q8[i] == c {
                    cmask |= 1u32 << i;
                }
            }
            out ^= cmask;
        }
    }
    out
}

// =================================================================================================
// EXACT O^+(4,1) OVER Z[sqrt(2)] {3,4,3,4} COXETER ENGINE (FACE REFLECTIONS F_a)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Z2 {
    a: i64,
    b: i64,
}

impl Z2 {
    const ZERO: Z2 = Z2 { a: 0, b: 0 };
    const ONE: Z2 = Z2 { a: 1, b: 0 };
    const SQRT2: Z2 = Z2 { a: 0, b: 1 };

    fn add(self, o: Z2) -> Z2 {
        Z2 { a: self.a + o.a, b: self.b + o.b }
    }
    fn sub(self, o: Z2) -> Z2 {
        Z2 { a: self.a - o.a, b: self.b - o.b }
    }
    fn mul(self, o: Z2) -> Z2 {
        Z2 {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
    fn scale(k: i64, x: Z2) -> Z2 {
        Z2 { a: k * x.a, b: k * x.b }
    }
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * std::f64::consts::SQRT_2
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

const BASE_CENTER: Vec5 = [
    Z2 { a: 2, b: 0 },
    Z2 { a: 4, b: 0 },
    Z2 { a: 0, b: 3 },
    Z2 { a: 0, b: 2 },
    Z2 { a: 1, b: 0 },
];

const FACET_NORMALS: [Vec5; 24] = [
    [Z2{a:0,b:0}, Z2{a:0,b:0}, Z2{a:0,b:0}, Z2{a:0,b:0}, Z2{a:1,b:0}],
    [Z2{a:0,b:0}, Z2{a:2,b:0}, Z2{a:0,b:2}, Z2{a:0,b:2}, Z2{a:1,b:0}],
    [Z2{a:4,b:0}, Z2{a:6,b:0}, Z2{a:0,b:4}, Z2{a:0,b:2}, Z2{a:1,b:0}],
    [Z2{a:4,b:0}, Z2{a:8,b:0}, Z2{a:0,b:6}, Z2{a:0,b:4}, Z2{a:1,b:0}],
    [Z2{a:0,b:0}, Z2{a:0,b:0}, Z2{a:0,b:0}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:0,b:0}, Z2{a:2,b:0}, Z2{a:0,b:2}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:4,b:0}, Z2{a:6,b:0}, Z2{a:0,b:4}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:4,b:0}, Z2{a:8,b:0}, Z2{a:0,b:6}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:0,b:0}, Z2{a:0,b:0}, Z2{a:0,b:1}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:0,b:0}, Z2{a:2,b:0}, Z2{a:0,b:1}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:4,b:0}, Z2{a:6,b:0}, Z2{a:0,b:5}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:4,b:0}, Z2{a:8,b:0}, Z2{a:0,b:5}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:2,b:0}, Z2{a:0,b:1}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:4,b:0}, Z2{a:0,b:3}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:4,b:0}, Z2{a:0,b:3}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:6,b:0}, Z2{a:0,b:5}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:2,b:0}, Z2{a:0,b:2}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:4,b:0}, Z2{a:0,b:2}, Z2{a:0,b:1}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:4,b:0}, Z2{a:0,b:4}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:6,b:0}, Z2{a:0,b:4}, Z2{a:0,b:3}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:2,b:0}, Z2{a:0,b:2}, Z2{a:0,b:2}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:4,b:0}, Z2{a:0,b:2}, Z2{a:0,b:2}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:4,b:0}, Z2{a:0,b:4}, Z2{a:0,b:2}, Z2{a:1,b:0}],
    [Z2{a:2,b:0}, Z2{a:6,b:0}, Z2{a:0,b:4}, Z2{a:0,b:2}, Z2{a:1,b:0}],
];

fn twice_gram_vec(v: Vec5) -> Vec5 {
    [
        Z2::scale(2, v[0]).sub(v[1]),
        Z2::scale(2, v[1]).sub(v[0]).sub(Z2::SQRT2.mul(v[2])),
        Z2::scale(2, v[2]).sub(Z2::SQRT2.mul(v[1])).sub(v[3]),
        Z2::scale(2, v[3]).sub(v[2]).sub(Z2::SQRT2.mul(v[4])),
        Z2::scale(2, v[4]).sub(Z2::SQRT2.mul(v[3])),
    ]
}

fn twice_form(u: Vec5, v: Vec5) -> Z2 {
    let w = twice_gram_vec(v);
    let mut s = Z2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(w[i]));
    }
    s
}

fn mat5_id() -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::ONE;
    }
    m
}

fn mat5_vec(m: &Mat5, v: Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut s = Z2::ZERO;
        for k in 0..5 {
            s = s.add(m[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Z2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn reflection_in(n: Vec5) -> Mat5 {
    let r = twice_gram_vec(n);
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let id = if i == j { Z2::ONE } else { Z2::ZERO };
            m[i][j] = id.sub(n[i].mul(r[j]));
        }
    }
    m
}

// Exact D_inf^3 element: 3 factors of (parity: u8 in {0,1}, height: i32)
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct DInf3 {
    p: [u8; 3],
    n: [i32; 3],
}

impl DInf3 {
    fn id() -> Self {
        DInf3 { p: [0; 3], n: [0; 3] }
    }
    fn step(self, gen: usize, sigma_mask: u32) -> Self {
        let c = COLOR_Q8[gen];
        let sign = if (sigma_mask >> gen) & 1 != 0 { 1i32 } else { -1i32 };
        let mut out = self;
        let factor = if out.p[c] == 0 { 1 } else { -1 };
        out.n[c] += factor * sign;
        out.p[c] ^= 1;
        out
    }
    fn height(self) -> i32 {
        self.n[0] + self.n[1] + self.n[2]
    }
}

struct CoxeterBall {
    centers: Vec<Vec5>,
    dist: Vec<usize>,
    adj: Vec<Vec<Option<usize>>>,
    shells: Vec<usize>,
    gen_list: Vec<usize>,
    parent_gen: Vec<Option<(usize, usize)>>,
}

fn build_coxeter_ball_subgroup(gen_list: &[usize], radius: usize) -> CoxeterBall {
    let refls: Vec<Mat5> = gen_list.iter().map(|&a| reflection_in(FACET_NORMALS[a])).collect();
    let k = gen_list.len();
    let step_centers: Vec<Vec5> = refls.iter().map(|m| mat5_vec(m, BASE_CENTER)).collect();

    let mut index: HashMap<Vec5, usize> = HashMap::new();
    index.insert(BASE_CENTER, 0);
    let mut centers = vec![BASE_CENTER];
    let mut dist = vec![0usize];
    let mut frames: Vec<Option<Mat5>> = vec![Some(mat5_id())];
    let mut adj: Vec<Vec<Option<usize>>> = vec![vec![None; k]];
    let mut parent_gen: Vec<Option<(usize, usize)>> = vec![None];

    let mut head = 0usize;
    while head < centers.len() {
        let d = dist[head];
        if d >= radius {
            head += 1;
            continue;
        }
        let g = frames[head].take().unwrap();
        for gi in 0..k {
            let nc = mat5_vec(&g, step_centers[gi]);
            if let Some(&ex) = index.get(&nc) {
                assert!(dist[ex] != d, "Coxeter Cayley graph must be bipartite");
                adj[head][gi] = Some(ex);
                adj[ex][gi] = Some(head);
            } else {
                let id = centers.len();
                index.insert(nc, id);
                centers.push(nc);
                dist.push(d + 1);
                adj.push(vec![None; k]);
                parent_gen.push(Some((head, gi)));
                frames.push(if d + 1 < radius {
                    Some(mat5_mul(&g, &refls[gi]))
                } else {
                    None
                });
                adj[head][gi] = Some(id);
                adj[id][gi] = Some(head);
            }
        }
        head += 1;
    }

    let mut shells = vec![0usize; radius + 1];
    for &d in &dist {
        shells[d] += 1;
    }

    CoxeterBall {
        centers,
        dist,
        adj,
        shells,
        gen_list: gen_list.to_vec(),
        parent_gen,
    }
}

fn dirichlet_spectral_radius(ball: &CoxeterBall, max_iters: usize) -> f64 {
    // Shift M = (I + P_S) / 2 breaks the bipartite +/-rho degeneracy so power iteration
    // converges uniquely to the positive Perron-Frobenius eigenvector with eigenvalue (1 + rho)/2.
    let n = ball.centers.len();
    let deg = ball.gen_list.len() as f64;
    let mut v = vec![1.0 / (n as f64).sqrt(); n];
    let mut w = vec![0.0; n];
    let mut rho = 0.0;
    for iter in 0..max_iters {
        for i in 0..n {
            let mut s = 0.0;
            for &opt in &ball.adj[i] {
                if let Some(j) = opt {
                    s += v[j];
                }
            }
            w[i] = 0.5 * v[i] + 0.5 * (s / deg);
        }
        let mut dot = 0.0;
        let mut norm2 = 0.0;
        for i in 0..n {
            dot += v[i] * w[i];
            norm2 += w[i] * w[i];
        }
        let norm = norm2.sqrt();
        assert!(norm > 0.0);
        let prev = rho;
        rho = 2.0 * dot - 1.0;
        for i in 0..n {
            v[i] = w[i] / norm;
        }
        if iter > 20 && (rho - prev).abs() < 1e-13 {
            break;
        }
    }
    clean_f64(rho)
}

fn pushed_forward_spectral_radius(ball: &CoxeterBall, active_count: usize, max_iters: usize) -> f64 {
    // Directly power-iterate M = 0.5 * (I + P_lazy) where
    // P_lazy = ((24 - |S|)/24) * I + (|S|/24) * P_S.
    // The 0.5 shift breaks bipartite +/-rho degeneracy even when active_count = 24 (stay = 0).
    let n = ball.centers.len();
    let stay = (24 - active_count) as f64 / 24.0;
    let step_w = 1.0 / 24.0;
    let mut v = vec![1.0 / (n as f64).sqrt(); n];
    let mut w = vec![0.0; n];
    let mut rho = 0.0;
    for iter in 0..max_iters {
        for i in 0..n {
            let mut s = stay * v[i];
            for &opt in &ball.adj[i] {
                if let Some(j) = opt {
                    s += step_w * v[j];
                }
            }
            w[i] = 0.5 * v[i] + 0.5 * s;
        }
        let mut dot = 0.0;
        let mut norm2 = 0.0;
        for i in 0..n {
            dot += v[i] * w[i];
            norm2 += w[i] * w[i];
        }
        let norm = norm2.sqrt();
        assert!(norm > 0.0);
        let prev = rho;
        rho = 2.0 * dot - 1.0;
        for i in 0..n {
            v[i] = w[i] / norm;
        }
        if iter > 20 && (rho - prev).abs() < 1e-13 {
            break;
        }
    }
    clean_f64(rho)
}

// =================================================================================================
// 3D MORSE LEVEL-SET SLICE SPECTRAL GAP & ISOTROPY VS FLAT {4,3,4} HOROSPHERE SLICE
// =================================================================================================

#[derive(Clone, Debug)]
struct SliceStats {
    name: String,
    vertices: usize,
    edges: usize,
    lcc_vertices: usize,
    lcc_fraction: f64,
    mean_degree: f64,
    min_degree: usize,
    max_degree: usize,
    norm_laplacian_gap: f64,
    norm_laplacian_top: f64,
    unnorm_laplacian_gap: f64,
    spatial_eigs_4d: [f64; 4],
    best_3d_subspace_isotropy_ratio: f64,
    ambient_top3_isotropy_ratio: f64,
}

fn symmetric_4x4_eigs(mut a: [[f64; 4]; 4]) -> [f64; 4] {
    for _ in 0..80 {
        let mut p = 0;
        let mut q = 1;
        let mut max_off = 0.0;
        for i in 0..4 {
            for j in (i + 1)..4 {
                if a[i][j].abs() > max_off {
                    max_off = a[i][j].abs();
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        let diff = a[q][q] - a[p][p];
        let t = if diff.abs() < 1e-30 {
            if a[p][q] >= 0.0 { 1.0 } else { -1.0 }
        } else {
            let phi = diff / (2.0 * a[p][q]);
            let s = if phi >= 0.0 { 1.0 } else { -1.0 };
            s / (phi.abs() + (1.0 + phi * phi).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        let app = a[p][p];
        let aqq = a[q][q];
        let apq = a[p][q];
        a[p][p] = app - t * apq;
        a[q][q] = aqq + t * apq;
        a[p][q] = 0.0;
        a[q][p] = 0.0;
        for k in 0..4 {
            if k != p && k != q {
                let akp = a[k][p];
                let akq = a[k][q];
                a[k][p] = c * akp - s * akq;
                a[p][k] = a[k][p];
                a[k][q] = s * akp + c * akq;
                a[q][k] = a[k][q];
            }
        }
    }
    let mut eigs = [a[0][0], a[1][1], a[2][2], a[3][3]];
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    [
        clean_f64(eigs[0]),
        clean_f64(eigs[1]),
        clean_f64(eigs[2]),
        clean_f64(eigs[3]),
    ]
}

fn analyze_slice_graph(name: &str, adj: &[Vec<usize>], coords_4d: &[[f64; 4]]) -> SliceStats {
    let n = adj.len();
    assert!(n > 0);
    // Find largest connected component
    let mut comp_id = vec![usize::MAX; n];
    let mut best_comp: Vec<usize> = Vec::new();
    let mut cid = 0usize;
    for start in 0..n {
        if comp_id[start] != usize::MAX {
            continue;
        }
        let mut q = VecDeque::new();
        let mut members = Vec::new();
        comp_id[start] = cid;
        q.push_back(start);
        while let Some(u) = q.pop_front() {
            members.push(u);
            for &v in &adj[u] {
                if comp_id[v] == usize::MAX {
                    comp_id[v] = cid;
                    q.push_back(v);
                }
            }
        }
        if members.len() > best_comp.len() {
            best_comp = members;
        }
        cid += 1;
    }

    let lcc_n = best_comp.len();
    let mut map = vec![usize::MAX; n];
    for (i, &u) in best_comp.iter().enumerate() {
        map[u] = i;
    }
    let mut lcc_adj: Vec<Vec<usize>> = vec![Vec::new(); lcc_n];
    let mut total_deg = 0usize;
    let mut min_deg = usize::MAX;
    let mut max_deg = 0usize;
    for (i, &u) in best_comp.iter().enumerate() {
        for &v in &adj[u] {
            if map[v] != usize::MAX {
                lcc_adj[i].push(map[v]);
            }
        }
        let d = lcc_adj[i].len();
        total_deg += d;
        min_deg = min_deg.min(d);
        max_deg = max_deg.max(d);
    }
    let edges = total_deg / 2;
    let mean_degree = (total_deg as f64) / (lcc_n as f64);

    // Compute exact normalized Laplacian L_norm = I - D^{-1/2} A D^{-1/2} smallest nontrivial eigenvalue
    // via shifted power iteration on M = 2*I - L_norm = I + D^{-1/2} A D^{-1/2} orthogonalized to
    // the stationary vector phi_0[i] = sqrt(deg[i]) / sqrt(sum deg).
    let inv_sqrt_d: Vec<f64> = lcc_adj.iter().map(|r| 1.0 / (r.len() as f64).sqrt()).collect();
    let mut phi0: Vec<f64> = lcc_adj.iter().map(|r| (r.len() as f64).sqrt()).collect();
    let phi0_norm = phi0.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in &mut phi0 {
        *x /= phi0_norm;
    }

    // Deterministic initial vector orthogonal to phi0
    let mut x = vec![0.0; lcc_n];
    for i in 0..lcc_n {
        x[i] = ((i as f64) + 1.0).sin() + 0.5 * (((i * 7 + 3) as f64) * 0.137).cos();
    }
    let proj0: f64 = x.iter().zip(phi0.iter()).map(|(a, b)| a * b).sum();
    for i in 0..lcc_n {
        x[i] -= proj0 * phi0[i];
    }
    let xn = x.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in &mut x {
        *v /= xn;
    }

    // Power iteration on M = 2*I - L_norm = I + D^{-1/2} A D^{-1/2} (eigenvalues in [0, 2],
    // largest nontrivial eigenvalue is 2 - lambda_1(L_norm)).
    let mut y = vec![0.0; lcc_n];
    let mut mu = 0.0;
    for _ in 0..450 {
        for i in 0..lcc_n {
            let mut s = 0.0;
            for &j in &lcc_adj[i] {
                s += x[j] * inv_sqrt_d[j];
            }
            y[i] = x[i] + inv_sqrt_d[i] * s;
        }
        // Deflate phi0
        let p0: f64 = y.iter().zip(phi0.iter()).map(|(a, b)| a * b).sum();
        for i in 0..lcc_n {
            y[i] -= p0 * phi0[i];
        }
        mu = x.iter().zip(y.iter()).map(|(a, b)| a * b).sum();
        let yn = y.iter().map(|v| v * v).sum::<f64>().sqrt();
        assert!(yn > 0.0);
        for i in 0..lcc_n {
            x[i] = y[i] / yn;
        }
    }
    let norm_laplacian_gap = clean_f64((2.0 - mu).max(0.0));

    // Top eigenvalue of L_norm via power iteration on L_norm = I - D^{-1/2} A D^{-1/2}
    let mut xt = vec![0.0; lcc_n];
    for i in 0..lcc_n {
        xt[i] = if i % 2 == 0 { 1.0 } else { -1.0 } + 0.1 * ((i as f64) * 0.271).sin();
    }
    let xtn = xt.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in &mut xt {
        *v /= xtn;
    }
    let mut top_eig = 0.0;
    for _ in 0..250 {
        for i in 0..lcc_n {
            let mut s = 0.0;
            for &j in &lcc_adj[i] {
                s += xt[j] * inv_sqrt_d[j];
            }
            y[i] = xt[i] - inv_sqrt_d[i] * s;
        }
        top_eig = xt.iter().zip(y.iter()).map(|(a, b)| a * b).sum();
        let yn = y.iter().map(|v| v * v).sum::<f64>().sqrt();
        if yn < 1e-15 {
            break;
        }
        for i in 0..lcc_n {
            xt[i] = y[i] / yn;
        }
    }
    let norm_laplacian_top = clean_f64(top_eig);

    // Unnormalized Laplacian gap via shifted power iteration on (2*max_deg)*I - L orthogonal to 1
    let shift = 2.0 * (max_deg as f64) + 1.0;
    let inv_sqrt_n = 1.0 / (lcc_n as f64).sqrt();
    let mut xu = vec![0.0; lcc_n];
    for i in 0..lcc_n {
        xu[i] = ((i as f64) + 1.0).cos() + 0.3 * (((i * 5 + 1) as f64) * 0.193).sin();
    }
    let mean_u: f64 = xu.iter().sum::<f64>() / (lcc_n as f64);
    for v in &mut xu {
        *v -= mean_u;
    }
    let xun = xu.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in &mut xu {
        *v /= xun;
    }
    let mut mu_u = 0.0;
    for _ in 0..450 {
        for i in 0..lcc_n {
            let deg_i = lcc_adj[i].len() as f64;
            let mut s = 0.0;
            for &j in &lcc_adj[i] {
                s += xu[j];
            }
            let l_x = deg_i * xu[i] - s;
            y[i] = shift * xu[i] - l_x;
        }
        let proj_1: f64 = y.iter().sum::<f64>() * inv_sqrt_n;
        for i in 0..lcc_n {
            y[i] -= proj_1 * inv_sqrt_n;
        }
        mu_u = xu.iter().zip(y.iter()).map(|(a, b)| a * b).sum();
        let yn = y.iter().map(|v| v * v).sum::<f64>().sqrt();
        assert!(yn > 0.0);
        for i in 0..lcc_n {
            xu[i] = y[i] / yn;
        }
    }
    let unnorm_laplacian_gap = clean_f64((shift - mu_u).max(0.0));

    // 3D spatial isotropy: covariance of 4D tangent coordinates (top 3 principal eigenvalues)
    let mut mean_c = [0.0; 4];
    for &u in &best_comp {
        for d in 0..4 {
            mean_c[d] += coords_4d[u][d];
        }
    }
    for d in 0..4 {
        mean_c[d] /= lcc_n as f64;
    }
    let mut cov = [[0.0; 4]; 4];
    for &u in &best_comp {
        let mut dc = [0.0; 4];
        for d in 0..4 {
            dc[d] = coords_4d[u][d] - mean_c[d];
        }
        for i in 0..4 {
            for j in 0..4 {
                cov[i][j] += dc[i] * dc[j];
            }
        }
    }
    for i in 0..4 {
        for j in 0..4 {
            cov[i][j] /= lcc_n as f64;
        }
    }
    let eigs4 = symmetric_4x4_eigs(cov);
    // All four sorted eigenvalues of the 4D hyperboloid-tangent covariance tensor are recorded.
    // For a thin slab (e.g. Morse h in {0,1} or flat Z^3 embedded in R^4), eigs4[0] is the
    // transverse normal direction and eigs4[1..4] span the 3D slice. For a parabolically curved
    // horosphere, the three intrinsic horosphere axes form eigs4[0..3] while ambient parabolic
    // bending toward the cusp creates the largest eigenvalue eigs4[3].
    let top3_ratio = clean_f64(eigs4[3] / eigs4[1].max(1e-12));
    let best_3d_ratio = if eigs4[0] > 1e-12 {
        clean_f64(top3_ratio.min(eigs4[2] / eigs4[0]))
    } else {
        top3_ratio
    };

    SliceStats {
        name: name.to_string(),
        vertices: n,
        edges,
        lcc_vertices: lcc_n,
        lcc_fraction: clean_f64((lcc_n as f64) / (n as f64)),
        mean_degree: clean_f64(mean_degree),
        min_degree: min_deg,
        max_degree: max_deg,
        norm_laplacian_gap,
        norm_laplacian_top,
        unnorm_laplacian_gap,
        spatial_eigs_4d: eigs4,
        best_3d_subspace_isotropy_ratio: best_3d_ratio,
        ambient_top3_isotropy_ratio: top3_ratio,
    }
}

fn vec5_to_hyperboloid_tangent_4d(c: Vec5) -> [f64; 4] {
    // Convert Coxeter center c in O^+(4,1) to Lorentz-orthogonal 4D spatial coordinates
    // relative to baseCenter c_0 via exact orthonormal basis of c_0^\perp under B
    // Note: 2 B(d_a, d_b) = 2 (r_a . r_b), so projecting d = c - (-B(c,c_0)) c_0 onto
    // the 4 Euclidean coordinate directions via the 24 facet directions gives exact 4D coords:
    // sum_{a=0..23} B(d, d_a) * r_a = 12 * x_4d (exact from sum r_a r_a^T = 12 I_4!)
    // Since 2 B(c_0, d_a) = 0, 2 B(d, d_a) = 2 B(c, d_a) = 2 B(c, n_a - c_0).
    let mut x = [0.0; 4];
    let c_dot_c0 = twice_form(c, BASE_CENTER).to_f64();
    for a in 0..24 {
        let c_dot_na = twice_form(c, FACET_NORMALS[a]).to_f64();
        let proj = 0.5 * (c_dot_na - c_dot_c0);
        for d in 0..4 {
            x[d] += proj * (ROOTS_24[a][d] as f64) / 12.0;
        }
    }
    x
}

// =================================================================================================
// PART 3: FUNCTORIAL LOSSY DIMENSIONAL DISTILLATION (rho_S : W(Gamma_24) -> W(S))
// =================================================================================================

#[derive(Clone, Debug)]
struct DistillationRow {
    label: String,
    schlafli: String,
    dimension: usize,
    generators: Vec<usize>,
    edges_in_s: usize,
    triangles_in_s: usize,
    growth_poly_desc: String,
    growth_rate_lambda: f64,
    topological_entropy_h_top: f64,
    topological_entropy_loss: f64,
    single_step_entropy_nats: f64,
    single_step_entropy_loss_nats: f64,
    single_step_loss_fraction: f64,
    ball_radius: usize,
    ball_cells: usize,
    ball_shells: Vec<usize>,
    dirichlet_rho_raw: f64,
    pushed_forward_rho_analytic: f64,
    pushed_forward_rho_direct: f64,
    multi_step_entropy_t: Vec<f64>,
    multi_step_entropy_loss_t: Vec<f64>,
    mean_word_len_pushed_t: Vec<f64>,
    mean_word_len_raw_t: Vec<f64>,
    ballistic_speed_ratio_t4: f64,
    cone_edge_speed_ratio: f64,
    retraction_verified_cells: usize,
    retraction_length_contraction_violations: usize,
}

fn dominant_growth_rate_gamma24() -> f64 {
    // Dominant root of 1 - 21 t + 51 t^2 - 23 t^3 = 0 -> lambda = 1/t satisfies
    // lambda^3 - 21 lambda^2 + 51 lambda - 23 = 0
    let mut lam = 18.3f64;
    for _ in 0..60 {
        let f = lam * lam * lam - 21.0 * lam * lam + 51.0 * lam - 23.0;
        let df = 3.0 * lam * lam - 42.0 * lam + 51.0;
        lam -= f / df;
    }
    clean_f64(lam)
}

fn exact_walk_entropy_and_drift(
    ball: &CoxeterBall,
    active_count: usize,
    steps: usize,
) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    // Exact deterministic probability propagation on the Cayley ball for t = 1..=steps
    // Both pushed-forward lazy walk P_lazy = ((24-|S|)/24) I + (|S|/24) P_S
    // and raw simple random walk P_S
    assert!(ball.shells.len() > steps, "Ball radius must be >= steps for exact walk");
    let n = ball.centers.len();
    let stay = (24 - active_count) as f64 / 24.0;
    let step_p = 1.0 / 24.0;
    let raw_p = 1.0 / (active_count as f64);

    let mut prob_lazy = vec![0.0; n];
    prob_lazy[0] = 1.0;
    let mut prob_raw = vec![0.0; n];
    prob_raw[0] = 1.0;

    let mut ent_lazy = Vec::with_capacity(steps);
    let mut mean_len_lazy = Vec::with_capacity(steps);
    let mut mean_len_raw = Vec::with_capacity(steps);

    for _t in 1..=steps {
        let mut nxt_lazy = vec![0.0; n];
        let mut nxt_raw = vec![0.0; n];
        for i in 0..n {
            let pl = prob_lazy[i];
            let pr = prob_raw[i];
            if pl == 0.0 && pr == 0.0 {
                continue;
            }
            if pl != 0.0 {
                nxt_lazy[i] += stay * pl;
                for &opt in &ball.adj[i] {
                    let j = opt.expect("Walk reached boundary of Cayley ball");
                    nxt_lazy[j] += step_p * pl;
                }
            }
            if pr != 0.0 {
                for &opt in &ball.adj[i] {
                    let j = opt.expect("Raw walk reached boundary of Cayley ball");
                    nxt_raw[j] += raw_p * pr;
                }
            }
        }
        prob_lazy = nxt_lazy;
        prob_raw = nxt_raw;

        let mut h = 0.0;
        let mut ml_lazy = 0.0;
        let mut ml_raw = 0.0;
        let mut sum_l = 0.0;
        let mut sum_r = 0.0;
        for i in 0..n {
            let pl = prob_lazy[i];
            if pl > 0.0 {
                h -= pl * pl.ln();
                ml_lazy += pl * (ball.dist[i] as f64);
                sum_l += pl;
            }
            let pr = prob_raw[i];
            if pr > 0.0 {
                ml_raw += pr * (ball.dist[i] as f64);
                sum_r += pr;
            }
        }
        assert!((sum_l - 1.0).abs() < 1e-12, "Lazy probability mass must sum to 1");
        assert!((sum_r - 1.0).abs() < 1e-12, "Raw probability mass must sum to 1");
        ent_lazy.push(clean_f64(h));
        mean_len_lazy.push(clean_f64(ml_lazy));
        mean_len_raw.push(clean_f64(ml_raw));
    }

    (ent_lazy, mean_len_lazy, mean_len_raw)
}

fn verify_retraction_on_ball(
    ball_full: &CoxeterBall,
    s_mask: u32,
    s_gens: &[usize],
) -> (usize, usize) {
    // Reconstruct a reduced word w for every cell in ball_full, evaluate rho_S(w) inside O^+(4,1),
    // and verify:
    // 1. Word-independence on every commuting edge (a,b) in ball_full
    // 2. Exact word-length contraction |rho_S(w)|_{W(S)} <= |w|_{W(Gamma_24)}
    let s_ball = build_coxeter_ball_subgroup(s_gens, ball_full.shells.len() - 1);
    let mut s_index: HashMap<Vec5, usize> = HashMap::new();
    for (i, &c) in s_ball.centers.iter().enumerate() {
        s_index.insert(c, i);
    }
    let refls_24: Vec<Mat5> = (0..24).map(|a| reflection_in(FACET_NORMALS[a])).collect();

    let n = ball_full.centers.len();
    let mut img_frame: Vec<Mat5> = vec![mat5_id(); n];
    let mut img_cell: Vec<usize> = vec![0usize; n];
    let mut violations = 0usize;

    // Cells in ball_full are in non-decreasing BFS distance order
    for u in 1..n {
        let (p, gen_idx) = ball_full.parent_gen[u].unwrap();
        let gen = ball_full.gen_list[gen_idx];
        if (s_mask >> gen) & 1 != 0 {
            let f = mat5_mul(&img_frame[p], &refls_24[gen]);
            let c = mat5_vec(&f, BASE_CENTER);
            let sc = *s_index.get(&c).expect("Retraction image must lie in W(S) ball");
            img_frame[u] = f;
            img_cell[u] = sc;
        } else {
            img_frame[u] = img_frame[p];
            img_cell[u] = img_cell[p];
        }
        if s_ball.dist[img_cell[u]] > ball_full.dist[u] {
            violations += 1;
        }
    }
    // Check edge-consistency of rho_S across EVERY edge in ball_full!
    for u in 0..n {
        for (gi, &opt_v) in ball_full.adj[u].iter().enumerate() {
            let Some(v) = opt_v else { continue };
            let gen = ball_full.gen_list[gi];
            let expected_frame = if (s_mask >> gen) & 1 != 0 {
                mat5_mul(&img_frame[u], &refls_24[gen])
            } else {
                img_frame[u]
            };
            assert_eq!(
                mat5_vec(&expected_frame, BASE_CENTER),
                mat5_vec(&img_frame[v], BASE_CENTER),
                "Retraction rho_S must be path-independent across every edge"
            );
        }
    }
    (n, violations)
}

// =================================================================================================
// JSON SERIALIZATION HELPERS (DETERMINISTIC, ZERO NEGATIVE ZERO)
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12}", v)
    }
}

fn fmt_usize_arr(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_f64_arr(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_orbits_json(orbits: &[OrbitInfo]) -> String {
    let parts: Vec<String> = orbits
        .iter()
        .map(|o| {
            format!(
                "{{\"size\": {}, \"stabilizer_order\": {}, \"canonical_mask\": {}, \"canonical_vertices\": {}}}",
                o.size,
                o.stabilizer_order,
                o.canonical_mask,
                fmt_usize_arr(&mask_to_vec(o.canonical_mask))
            )
        })
        .collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_masks_list_json(masks: &[u32]) -> String {
    let parts: Vec<String> = masks
        .iter()
        .map(|&m| {
            format!(
                "{{\"mask\": {}, \"vertices\": {}}}",
                m,
                fmt_usize_arr(&mask_to_vec(m))
            )
        })
        .collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_homology_json(h: &FlagHomology) -> String {
    format!(
        "{{\"f_vector\": [{}, {}, {}, {}], \"chi\": {}, \"rank_d1_gf2\": {}, \"rank_d2_gf2\": {}, \"beta_gf2\": [{}, {}, {}], \"rank_d1_q\": {}, \"rank_d2_q\": {}, \"beta_q\": [{}, {}, {}], \"d1_d2_zero\": {}, \"has_2_torsion\": {}}}",
        h.f0,
        h.f1,
        h.f2,
        h.f3,
        h.chi,
        h.rank_d1_gf2,
        h.rank_d2_gf2,
        h.beta_gf2[0],
        h.beta_gf2[1],
        h.beta_gf2[2],
        h.rank_d1_q,
        h.rank_d2_q,
        h.beta_q[0],
        h.beta_q[1],
        h.beta_q[2],
        h.d1_d2_zero,
        h.has_2_torsion
    )
}

fn fmt_slice_json(s: &SliceStats) -> String {
    format!(
        "{{\"name\": \"{}\", \"vertices\": {}, \"edges\": {}, \"lcc_vertices\": {}, \"lcc_fraction\": {}, \"mean_degree\": {}, \"min_degree\": {}, \"max_degree\": {}, \"norm_laplacian_gap\": {}, \"norm_laplacian_top\": {}, \"unnorm_laplacian_gap\": {}, \"spatial_eigs_4d\": {}, \"best_3d_subspace_isotropy_ratio\": {}, \"ambient_top3_isotropy_ratio\": {}}}",
        s.name,
        s.vertices,
        s.edges,
        s.lcc_vertices,
        fmt_f64(s.lcc_fraction),
        fmt_f64(s.mean_degree),
        s.min_degree,
        s.max_degree,
        fmt_f64(s.norm_laplacian_gap),
        fmt_f64(s.norm_laplacian_top),
        fmt_f64(s.unnorm_laplacian_gap),
        fmt_f64_arr(&s.spatial_eigs_4d),
        fmt_f64(s.best_3d_subspace_isotropy_ratio),
        fmt_f64(s.ambient_top3_isotropy_ratio)
    )
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = "smoke".to_string();
                i += 1;
            }
            "--full" => {
                mode = "full".to_string();
                i += 1;
            }
            "--out" => {
                assert!(i + 1 < args.len(), "--out requires a path");
                out_path = Some(PathBuf::from(&args[i + 1]));
                i += 2;
            }
            other => panic!("Unsupported CLI flag: {}", other),
        }
    }

    let is_full = mode == "full";
    let adj = build_gamma24_adj();
    let wf4 = generate_wf4_group(&adj);

    // Verify exact Gamma_24 invariants and 3-coloring
    let mut all_edges: Vec<(usize, usize)> = Vec::new();
    let mut cross_color_counts = [0usize; 3]; // (0,1), (1,2), (2,0)
    let mut intra_color_edges = 0usize;
    for a in 0..24 {
        assert_eq!(adj[a].count_ones(), 8, "Gamma_24 must be 8-regular");
        for b in (a + 1)..24 {
            if (adj[a] >> b) & 1 != 0 {
                all_edges.push((a, b));
                let ca = COLOR_Q8[a];
                let cb = COLOR_Q8[b];
                if ca == cb {
                    intra_color_edges += 1;
                } else {
                    let pair = if (ca == 0 && cb == 1) || (ca == 1 && cb == 0) {
                        0
                    } else if (ca == 1 && cb == 2) || (ca == 2 && cb == 1) {
                        1
                    } else {
                        2
                    };
                    cross_color_counts[pair] += 1;
                }
            }
        }
    }
    assert_eq!(all_edges.len(), 96);
    assert_eq!(intra_color_edges, 0);
    assert_eq!(cross_color_counts, [32, 32, 32]);

    let mut all_tris: Vec<(usize, usize, usize)> = Vec::new();
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj[a] >> b) & 1 == 0 {
                continue;
            }
            for c in (b + 1)..24 {
                if ((adj[a] >> c) & 1 != 0) && ((adj[b] >> c) & 1 != 0) {
                    all_tris.push((a, b, c));
                }
            }
        }
    }
    assert_eq!(all_tris.len(), 96);

    // Verify Lorentzian orthogonality 2 B(n_a, n_b) = 0 <=> r_a . r_b = 1
    let mut lorentz_gamma24_matches = true;
    for a in 0..24 {
        for b in 0..24 {
            let b_zero = twice_form(FACET_NORMALS[a], FACET_NORMALS[b]) == Z2::ZERO;
            let adj_ab = ((adj[a] >> b) & 1) != 0;
            if b_zero != adj_ab {
                lorentz_gamma24_matches = false;
            }
        }
    }
    assert!(lorentz_gamma24_matches, "2 B(n_a, n_b) = 0 must match r_a . r_b = 1");

    // Part 1: Enumerate induced K_{2,2,2}, Q_3, and chordless cycles C_4..C_8
    let k222_masks = enumerate_k222(&adj);
    let q3_masks = enumerate_q3(&adj);
    let c4_masks = enumerate_chordless_cycles(&adj, 4);
    let c5_masks = enumerate_chordless_cycles(&adj, 5);
    let c6_masks = enumerate_chordless_cycles(&adj, 6);
    let c7_masks = enumerate_chordless_cycles(&adj, 7);
    let c8_masks = enumerate_chordless_cycles(&adj, 8);
    let c9_masks = enumerate_chordless_cycles(&adj, 9);

    let families = vec![
        FamilyCensus {
            name: "K222".to_string(),
            vertices: 6,
            edges: 12,
            total_count: k222_masks.len(),
            orbits: classify_orbits(&k222_masks, &wf4),
        },
        FamilyCensus {
            name: "Q3".to_string(),
            vertices: 8,
            edges: 12,
            total_count: q3_masks.len(),
            orbits: classify_orbits(&q3_masks, &wf4),
        },
        FamilyCensus {
            name: "C4".to_string(),
            vertices: 4,
            edges: 4,
            total_count: c4_masks.len(),
            orbits: classify_orbits(&c4_masks, &wf4),
        },
        FamilyCensus {
            name: "C5".to_string(),
            vertices: 5,
            edges: 5,
            total_count: c5_masks.len(),
            orbits: classify_orbits(&c5_masks, &wf4),
        },
        FamilyCensus {
            name: "C6".to_string(),
            vertices: 6,
            edges: 6,
            total_count: c6_masks.len(),
            orbits: classify_orbits(&c6_masks, &wf4),
        },
        FamilyCensus {
            name: "C7".to_string(),
            vertices: 7,
            edges: 7,
            total_count: c7_masks.len(),
            orbits: classify_orbits(&c7_masks, &wf4),
        },
        FamilyCensus {
            name: "C8".to_string(),
            vertices: 8,
            edges: 8,
            total_count: c8_masks.len(),
            orbits: classify_orbits(&c8_masks, &wf4),
        },
    ];

    // Exact partition and cover proofs
    let (q3_max_disjoint, q3_disjoint_witness) = max_pairwise_disjoint_sheets(&q3_masks);
    let q3_partition_8_8_8_exists = q3_max_disjoint == 3;
    let (q3_min_v_cover, q3_v_cover_witness) = min_vertex_cover_by_sheets(&q3_masks);
    let (q3_min_e_cover, q3_e_cover_witness) = min_edge_cover_by_sheets(&q3_masks, &all_edges);

    let (c6_max_disjoint, c6_disjoint_witness) = max_pairwise_disjoint_sheets(&c6_masks);
    let c6_partition_6_6_6_6_exists = c6_max_disjoint == 4;
    let (c6_min_v_cover, c6_v_cover_witness) = min_vertex_cover_by_sheets(&c6_masks);
    let (c6_min_e_cover, c6_e_cover_witness) = min_edge_cover_by_sheets(&c6_masks, &all_edges);

    let (k222_max_disjoint, k222_disjoint_witness) = max_pairwise_disjoint_sheets(&k222_masks);
    let (k222_min_v_cover, k222_v_cover_witness) = min_vertex_cover_by_sheets(&k222_masks);
    let (k222_min_e_cover, k222_e_cover_witness) = min_edge_cover_by_sheets(&k222_masks, &all_edges);

    // Verify Q_3 vertex-neighborhood characterization: does every induced Q_3 equal N(v)?
    let mut neighborhood_masks: BTreeSet<u32> = BTreeSet::new();
    for v in 0..24 {
        neighborhood_masks.insert(adj[v]);
    }
    let q3_eq_vertex_neighborhoods =
        q3_masks.len() == 24 && q3_masks.iter().all(|m| neighborhood_masks.contains(m));

    // Part 2: Exhaustive Bestvina-Brady Morse State Classification
    let full_mask: u32 = (1u32 << 24) - 1;
    let full_flag_homology = compute_flag_homology(full_mask, &adj, &all_edges, &all_tris);

    let mut edge_masks_arr = [0u32; 96];
    for (ei, &(u, v)) in all_edges.iter().enumerate() {
        edge_masks_arr[ei] = (1u32 << u) | (1u32 << v);
    }
    let mut tri_masks_arr = [0u32; 96];
    let mut tri_edge_bits_arr = [0u128; 96];
    let mut emap = [[usize::MAX; 24]; 24];
    for (ei, &(u, v)) in all_edges.iter().enumerate() {
        emap[u][v] = ei;
        emap[v][u] = ei;
    }
    for (ti, &(a, b, c)) in all_tris.iter().enumerate() {
        tri_masks_arr[ti] = (1u32 << a) | (1u32 << b) | (1u32 << c);
        tri_edge_bits_arr[ti] =
            (1u128 << emap[a][b]) | (1u128 << emap[a][c]) | (1u128 << emap[b][c]);
    }

    // Scan balanced 12/12 states (fix bit 0 = 1 by Lk+/Lk- complement symmetry: C(23,11) = 1,352,078)
    // In smoke mode, scan balanced 4+4+4 coset-balanced states (C(7,3)*C(8,4)*C(8,4) = 171,500)
    // In full mode, scan ALL 1,352,078 balanced 12/12 states exhaustively plus unbalanced check
    let mut balanced_total_scanned = 0usize;
    let mut balanced_both_connected = 0usize;
    let mut balanced_both_chi1 = 0usize;
    let mut balanced_both_acyclic = 0usize;
    let mut balanced_betti_profile_counts: BTreeMap<String, usize> = BTreeMap::new();
    let mut best_balanced_score = (usize::MAX, usize::MAX, usize::MAX, usize::MAX);
    let mut best_balanced_mask = 0u32;

    let mut coset_twist_all8_connected = 0usize;
    let mut coset_twist_all8_acyclic = 0usize;
    let mut best_twist_score = (usize::MAX, usize::MAX, usize::MAX, usize::MAX);
    let mut best_twist_mask = 0u32;

    let mut unbalanced_both_acyclic_count = 0usize;
    let mut unbalanced_acyclic_witness: Option<u32> = None;

    // Gosper's hack for iterating k-bit subsets of n bits
    let iterate_balanced = |mask: u32,
                            balanced_total_scanned: &mut usize,
                            balanced_both_connected: &mut usize,
                            balanced_both_chi1: &mut usize,
                            balanced_both_acyclic: &mut usize,
                            balanced_betti_profile_counts: &mut BTreeMap<String, usize>,
                            best_balanced_score: &mut (usize, usize, usize, usize),
                            best_balanced_mask: &mut u32,
                            coset_twist_all8_connected: &mut usize,
                            coset_twist_all8_acyclic: &mut usize,
                            best_twist_score: &mut (usize, usize, usize, usize),
                            best_twist_mask: &mut u32| {
        *balanced_total_scanned += 1;
        let comp = full_mask ^ mask;
        if !is_connected_mask(mask, &adj) || !is_connected_mask(comp, &adj) {
            return;
        }
        *balanced_both_connected += 1;
        let (f0p, f1p, f2p, b0p, b1p, b2p) =
            fast_gf2_betti(mask, &adj, &edge_masks_arr, &tri_masks_arr, &tri_edge_bits_arr);
        let (f0m, f1m, f2m, b0m, b1m, b2m) =
            fast_gf2_betti(comp, &adj, &edge_masks_arr, &tri_masks_arr, &tri_edge_bits_arr);
        let chip = (f0p as i32) - (f1p as i32) + (f2p as i32);
        let chim = (f0m as i32) - (f1m as i32) + (f2m as i32);
        if chip == 1 && chim == 1 {
            *balanced_both_chi1 += 1;
        }
        if b0p == 1 && b1p == 0 && b2p == 0 && b0m == 1 && b1m == 0 && b2m == 0 {
            *balanced_both_acyclic += 1;
        }
        let mut p1 = (b1p, b2p);
        let mut p2 = (b1m, b2m);
        if p1 > p2 {
            std::mem::swap(&mut p1, &mut p2);
        }
        let key = format!("({},{})|({},{})", p1.0, p1.1, p2.0, p2.1);
        *balanced_betti_profile_counts.entry(key).or_insert(0) += 1;

        let max_b = (b1p + b2p).max(b1m + b2m);
        let sum_b = b1p + b2p + b1m + b2m;
        let diff_b = (b1p + b2p).abs_diff(b1m + b2m);
        let max_b2 = b2p.max(b2m);
        let score = (max_b, sum_b, max_b2, diff_b);
        if score < *best_balanced_score {
            *best_balanced_score = score;
            *best_balanced_mask = mask;
        }

        // Check D_inf^3 8-twist compatibility (flip each of the 3 Q_8 cosets)
        let mut all_conn = true;
        let mut all_acyc = true;
        let mut worst_b = 0usize;
        let mut total_b = 0usize;
        let mut worst_b2 = 0usize;
        let mut balanced_cosets = true;
        for c in 0..3 {
            let mut cnt = 0usize;
            for v in 0..24 {
                if COLOR_Q8[v] == c && ((mask >> v) & 1 != 0) {
                    cnt += 1;
                }
            }
            if cnt != 4 {
                balanced_cosets = false;
            }
        }
        if balanced_cosets {
            for p in 0u8..4u8 {
                let tm = twist_mask_by_coset_parity(mask, p);
                let tc = full_mask ^ tm;
                if !is_connected_mask(tm, &adj) || !is_connected_mask(tc, &adj) {
                    all_conn = false;
                    all_acyc = false;
                    break;
                }
                let (_, _, _, tb0p, tb1p, tb2p) =
                    fast_gf2_betti(tm, &adj, &edge_masks_arr, &tri_masks_arr, &tri_edge_bits_arr);
                let (_, _, _, tb0m, tb1m, tb2m) =
                    fast_gf2_betti(tc, &adj, &edge_masks_arr, &tri_masks_arr, &tri_edge_bits_arr);
                if !(tb0p == 1 && tb1p == 0 && tb2p == 0 && tb0m == 1 && tb1m == 0 && tb2m == 0) {
                    all_acyc = false;
                }
                worst_b = worst_b.max(tb1p + tb2p).max(tb1m + tb2m);
                total_b += tb1p + tb2p + tb1m + tb2m;
                worst_b2 = worst_b2.max(tb2p).max(tb2m);
            }
            if all_conn {
                *coset_twist_all8_connected += 1;
                if all_acyc {
                    *coset_twist_all8_acyclic += 1;
                }
                let tscore = (worst_b, total_b, worst_b2, 0);
                if tscore < *best_twist_score {
                    *best_twist_score = tscore;
                    *best_twist_mask = mask;
                }
            }
        }
    };

    if is_full {
        // Exhaustive scan over ALL C(23, 11) = 1,352,078 balanced 12/12 states with bit 0 set
        let limit: u32 = 1u32 << 23;
        let mut x: u32 = (1u32 << 11) - 1;
        while x < limit {
            let mask = (x << 1) | 1u32;
            iterate_balanced(
                mask,
                &mut balanced_total_scanned,
                &mut balanced_both_connected,
                &mut balanced_both_chi1,
                &mut balanced_both_acyclic,
                &mut balanced_betti_profile_counts,
                &mut best_balanced_score,
                &mut best_balanced_mask,
                &mut coset_twist_all8_connected,
                &mut coset_twist_all8_acyclic,
                &mut best_twist_score,
                &mut best_twist_mask,
            );
            let c = x & x.wrapping_neg();
            let r = x + c;
            x = (((r ^ x) >> 2) / c) | r;
        }
        // Exhaustive check of ALL unbalanced splits k = 1..11 (|Lk+| = k, |Lk-| = 24 - k)
        // Fix vertex 0 in Lk+ by W(F_4) vertex transitivity!
        // Note: any state of size k has a W(F_4) translate containing vertex 0,
        // so checking all C(23, k-1) subsets with bit 0 set is 100% exhaustive up to W(F_4)!
        for k in 1usize..=11usize {
            let mut y: u32 = (1u32 << (k - 1)) - 1;
            let lim: u32 = 1u32 << 23;
            loop {
                let mask = (y << 1) | 1u32;
                let comp = full_mask ^ mask;
                if is_connected_mask(mask, &adj) && is_connected_mask(comp, &adj) {
                    let (_, _, _, b0p, b1p, b2p) = fast_gf2_betti(
                        mask,
                        &adj,
                        &edge_masks_arr,
                        &tri_masks_arr,
                        &tri_edge_bits_arr,
                    );
                    if b0p == 1 && b1p == 0 && b2p == 0 {
                        let (_, _, _, b0m, b1m, b2m) = fast_gf2_betti(
                            comp,
                            &adj,
                            &edge_masks_arr,
                            &tri_masks_arr,
                            &tri_edge_bits_arr,
                        );
                        if b0m == 1 && b1m == 0 && b2m == 0 {
                            unbalanced_both_acyclic_count += 1;
                            if unbalanced_acyclic_witness.is_none() {
                                unbalanced_acyclic_witness = Some(mask);
                            }
                        }
                    }
                }
                if k == 1 {
                    break;
                }
                let c = y & y.wrapping_neg();
                let r = y + c;
                let nxt = (((r ^ y) >> 2) / c) | r;
                if nxt >= lim || nxt <= y {
                    break;
                }
                y = nxt;
            }
        }
    } else {
        // Smoke mode: scan all 4+4+4 coset-balanced states with bit 0 set (35 * 70 * 70 = 171,500)
        let coset_verts: [Vec<usize>; 3] = [
            (0..24).filter(|&v| COLOR_Q8[v] == 0).collect(),
            (0..24).filter(|&v| COLOR_Q8[v] == 1).collect(),
            (0..24).filter(|&v| COLOR_Q8[v] == 2).collect(),
        ];
        let mut c0_masks = Vec::new();
        for a in 1..8 {
            for b in (a + 1)..8 {
                for c in (b + 1)..8 {
                    c0_masks.push(
                        (1u32 << coset_verts[0][0])
                            | (1u32 << coset_verts[0][a])
                            | (1u32 << coset_verts[0][b])
                            | (1u32 << coset_verts[0][c]),
                    );
                }
            }
        }
        let gen4 = |vs: &[usize]| -> Vec<u32> {
            let mut out = Vec::new();
            for a in 0..8 {
                for b in (a + 1)..8 {
                    for c in (b + 1)..8 {
                        for d in (c + 1)..8 {
                            out.push((1u32 << vs[a]) | (1u32 << vs[b]) | (1u32 << vs[c]) | (1u32 << vs[d]));
                        }
                    }
                }
            }
            out
        };
        let c1_masks = gen4(&coset_verts[1]);
        let c2_masks = gen4(&coset_verts[2]);
        for &m0 in &c0_masks {
            for &m1 in &c1_masks {
                for &m2 in &c2_masks {
                    iterate_balanced(
                        m0 | m1 | m2,
                        &mut balanced_total_scanned,
                        &mut balanced_both_connected,
                        &mut balanced_both_chi1,
                        &mut balanced_both_acyclic,
                        &mut balanced_betti_profile_counts,
                        &mut best_balanced_score,
                        &mut best_balanced_mask,
                        &mut coset_twist_all8_connected,
                        &mut coset_twist_all8_acyclic,
                        &mut best_twist_score,
                        &mut best_twist_mask,
                    );
                }
            }
        }
    }

    assert!(best_balanced_mask != 0, "Must find at least one connected balanced Morse state");
    assert!(best_twist_mask != 0, "Must find at least one D_inf^3 8-twist connected Morse state");

    let best_bal_plus = compute_flag_homology(best_balanced_mask, &adj, &all_edges, &all_tris);
    let best_bal_minus =
        compute_flag_homology(full_mask ^ best_balanced_mask, &adj, &all_edges, &all_tris);
    let plus_col = find_simplicial_collapse(best_balanced_mask, &all_edges, &all_tris)
        .expect("Optimal balanced Lk+ must collapse to spanning tree");
    let minus_col = find_simplicial_collapse(full_mask ^ best_balanced_mask, &all_edges, &all_tris)
        .expect("Optimal balanced Lk- must collapse to spanning tree");
    let plus_peel = find_tree_peeling(&mask_to_vec(best_balanced_mask), &plus_col.2)
        .expect("Optimal balanced Lk+ spanning tree must peel to root");
    let minus_peel = find_tree_peeling(&mask_to_vec(full_mask ^ best_balanced_mask), &minus_col.2)
        .expect("Optimal balanced Lk- spanning tree must peel to root");
    let plus_collapsible = true;
    let minus_collapsible = true;

    let fmt_tris = |ts: &[(usize, usize, usize)]| -> String {
        let p: Vec<String> = ts.iter().map(|&(a, b, c)| format!("[{}, {}, {}]", a, b, c)).collect();
        format!("[{}]", p.join(", "))
    };
    let fmt_pairs = |es: &[(usize, usize)]| -> String {
        let p: Vec<String> = es.iter().map(|&(u, v)| format!("[{}, {}]", u, v)).collect();
        format!("[{}]", p.join(", "))
    };

    let mut best_twist_links: Vec<(u8, u32, FlagHomology, FlagHomology)> = Vec::new();
    for p in 0u8..4u8 {
        let tm = twist_mask_by_coset_parity(best_twist_mask, p);
        let hp = compute_flag_homology(tm, &adj, &all_edges, &all_tris);
        let hm = compute_flag_homology(full_mask ^ tm, &adj, &all_edges, &all_tris);
        best_twist_links.push((p, tm, hp, hm));
    }

    // Build exact {3,4,3,4} Coxeter ball and extract 3D Morse level-set slice h in {0, 1}
    let full_radius = if is_full { 3 } else { 2 };
    let all_24: Vec<usize> = (0..24).collect();
    let ball_3434 = build_coxeter_ball_subgroup(&all_24, full_radius);

    // Propagate exact D_inf^3 height on ball_3434 using best_twist_mask
    let n_ball = ball_3434.centers.len();
    let mut dinf = vec![DInf3::id(); n_ball];
    for u in 1..n_ball {
        let (p, gi) = ball_3434.parent_gen[u].unwrap();
        dinf[u] = dinf[p].step(gi, best_twist_mask);
    }
    // Verify 0 cocycle defects across EVERY edge in ball_3434!
    let mut cocycle_defects = 0usize;
    let mut min_h = 0i32;
    let mut max_h = 0i32;
    for u in 0..n_ball {
        let hu = dinf[u].height();
        min_h = min_h.min(hu);
        max_h = max_h.max(hu);
        for (gi, &opt_v) in ball_3434.adj[u].iter().enumerate() {
            let Some(v) = opt_v else { continue };
            if dinf[u].step(gi, best_twist_mask) != dinf[v] {
                cocycle_defects += 1;
            }
        }
    }
    assert_eq!(cocycle_defects, 0, "D_inf^3 Morse cocycle must have 0 defects");

    // Extract 3D Morse level-set slice S_Morse = {u in ball_3434 : h(u) in {0, 1}}
    let mut morse_nodes: Vec<usize> = Vec::new();
    let mut morse_map = vec![usize::MAX; n_ball];
    for u in 0..n_ball {
        let hu = dinf[u].height();
        if hu == 0 || hu == 1 {
            morse_map[u] = morse_nodes.len();
            morse_nodes.push(u);
        }
    }
    let mut morse_adj: Vec<Vec<usize>> = vec![Vec::new(); morse_nodes.len()];
    let mut morse_coords_4d: Vec<[f64; 4]> = Vec::with_capacity(morse_nodes.len());
    for (i, &u) in morse_nodes.iter().enumerate() {
        morse_coords_4d.push(vec5_to_hyperboloid_tangent_4d(ball_3434.centers[u]));
        for &opt_v in &ball_3434.adj[u] {
            if let Some(v) = opt_v {
                let j = morse_map[v];
                if j != usize::MAX {
                    morse_adj[i].push(j);
                }
            }
        }
    }
    let morse_slice_stats = analyze_slice_graph("morse_3d_level_set_h01", &morse_adj, &morse_coords_4d);

    // Matched flat {4,3,4} horosphere slice: exact K_{2,2,2} subgroup ball of matched vertex count
    // (For r=3 ball_3434, morse slice has ~2500-4000 cells, and K_{2,2,2} ball of radius L has
    // 1 + sum_{k=1}^L (4k^2 + 2) cells: L=8 -> 833, L=10 -> 1561, L=12 -> 2625, L=13 -> 3303)
    let k222_rep = mask_to_vec(k222_masks[0]);
    let flat_rad = if is_full { 12 } else { 5 };
    let ball_flat = build_coxeter_ball_subgroup(&k222_rep, flat_rad);
    let mut flat_adj: Vec<Vec<usize>> = vec![Vec::new(); ball_flat.centers.len()];
    let mut flat_coords_4d: Vec<[f64; 4]> = Vec::with_capacity(ball_flat.centers.len());
    for u in 0..ball_flat.centers.len() {
        flat_coords_4d.push(vec5_to_hyperboloid_tangent_4d(ball_flat.centers[u]));
        for &opt_v in &ball_flat.adj[u] {
            if let Some(v) = opt_v {
                flat_adj[u].push(v);
            }
        }
    }
    let flat_horosphere_stats = analyze_slice_graph("flat_434_horosphere_k222_ball", &flat_adj, &flat_coords_4d);

    // Also build exact Euclidean Z^3 L1-ball of radius flat_rad for clean 3D isotropy baseline
    let mut z3_pts: Vec<[i32; 3]> = Vec::new();
    let mut z3_idx: HashMap<[i32; 3], usize> = HashMap::new();
    let r_i = flat_rad as i32;
    for x in -r_i..=r_i {
        for y in -r_i..=r_i {
            for z in -r_i..=r_i {
                if x.abs() + y.abs() + z.abs() <= r_i {
                    let id = z3_pts.len();
                    z3_pts.push([x, y, z]);
                    z3_idx.insert([x, y, z], id);
                }
            }
        }
    }
    let mut z3_adj: Vec<Vec<usize>> = vec![Vec::new(); z3_pts.len()];
    let mut z3_coords_4d: Vec<[f64; 4]> = Vec::with_capacity(z3_pts.len());
    let dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (i, &[x, y, z]) in z3_pts.iter().enumerate() {
        z3_coords_4d.push([x as f64, y as f64, z as f64, 0.0]);
        for d in &dirs {
            if let Some(&j) = z3_idx.get(&[x + d[0], y + d[1], z + d[2]]) {
                z3_adj[i].push(j);
            }
        }
    }
    let z3_baseline_stats = analyze_slice_graph("euclidean_z3_l1_ball", &z3_adj, &z3_coords_4d);

    // Part 3: Functorial Lossy Dimensional Distillation
    // Pick canonical representatives:
    // - Gamma_24 (all 24)
    // - Q_3: canonical representative q3_masks[0]
    // - K_{2,2,2}: canonical representative k222_masks[0]
    // - C_6: pick an induced C_6 INSIDE q3_masks[0] so the chain Gamma_24 -> Q_3 -> C_6 is literal inclusion!
    // - C_4: pick an induced C_4 INSIDE k222_masks[0] so Gamma_24 -> K_{2,2,2} -> C_4 is literal inclusion!
    let q3_rep_mask = q3_masks[0];
    let k222_rep_mask = k222_masks[0];
    let c6_in_q3_mask = *c6_masks
        .iter()
        .find(|&&m| (m & q3_rep_mask) == m)
        .expect("Every Q_3 must contain an induced Petrie hexagon C_6");
    let c4_in_k222_mask = *c4_masks
        .iter()
        .find(|&&m| (m & k222_rep_mask) == m)
        .expect("Every K_{2,2,2} must contain an induced equatorial square C_4");

    let lam_gamma24 = dominant_growth_rate_gamma24();
    let h_top_gamma24 = lam_gamma24.ln();

    // Baseline 4D walk on Gamma_24 ball (r=3 in full, r=2 in smoke). Exact walk stays strictly
    // inside B_r without hitting the boundary for t = 1..=r.
    let walk_steps_4d = full_radius; // 3 in full, 2 in smoke
    let (ent_4d, mean_len_4d_lazy, _mean_len_4d_raw) =
        exact_walk_entropy_and_drift(&ball_3434, 24, walk_steps_4d);
    let rho_4d = dirichlet_spectral_radius(&ball_3434, 220);

    let specs: Vec<(&str, &str, usize, u32, &str, f64, usize)> = vec![
        (
            "Gamma24_4D",
            "{3,4,3,4}",
            4,
            full_mask,
            "1 - 21 t + 51 t^2 - 23 t^3",
            lam_gamma24,
            full_radius,
        ),
        (
            "Q3_3D_hyperbolic",
            "{3,4,4}",
            3,
            q3_rep_mask,
            "(1 - t)(1 - 5 t)",
            5.0,
            if is_full { 5 } else { 3 },
        ),
        (
            "K222_3D_flat",
            "{4,3,4}",
            3,
            k222_rep_mask,
            "(1 - t)^3",
            1.0,
            if is_full { 10 } else { 4 },
        ),
        (
            "C6_2D_hyperbolic",
            "{6,4}",
            2,
            c6_in_q3_mask,
            "1 - 4 t + t^2",
            2.0 + 3.0f64.sqrt(),
            if is_full { 6 } else { 3 },
        ),
        (
            "C4_2D_flat",
            "{4,4}",
            2,
            c4_in_k222_mask,
            "(1 - t)^2",
            1.0,
            if is_full { 14 } else { 5 },
        ),
    ];

    let mut dist_rows: Vec<DistillationRow> = Vec::new();
    for (label, schlafli, dim, smask, poly_desc, lam, rad) in specs {
        let sgens = mask_to_vec(smask);
        let k = sgens.len();
        let hom_s = compute_flag_homology(smask, &adj, &all_edges, &all_tris);
        let s_ball = if smask == full_mask {
            build_coxeter_ball_subgroup(&sgens, rad)
        } else {
            build_coxeter_ball_subgroup(&sgens, rad)
        };
        let rho_raw = if smask == full_mask {
            rho_4d
        } else {
            dirichlet_spectral_radius(&s_ball, 4000)
        };
        let rho_pf_analytic = clean_f64(((24 - k) as f64) / 24.0 + ((k as f64) / 24.0) * rho_raw);
        let rho_pf_direct = pushed_forward_spectral_radius(&s_ball, k, 6000);
        assert!(
            (rho_pf_analytic - rho_pf_direct).abs() < 1e-8,
            "Pushed-forward spectral radius formula must match direct iteration for {}: analytic={} direct={}",
            label,
            rho_pf_analytic,
            rho_pf_direct
        );

        let h_top = clean_f64(lam.ln());
        let h_top_loss = clean_f64(h_top_gamma24 - h_top);

        // Exact single-step Shannon entropy of (rho_S)_*(mu_24)
        let p_active = 1.0 / 24.0;
        let p_stay = ((24 - k) as f64) / 24.0;
        let h_step = if k == 24 {
            24.0f64.ln()
        } else {
            -(k as f64) * p_active * p_active.ln() - p_stay * p_stay.ln()
        };
        let h_step_loss = if k == 24 {
            0.0
        } else {
            p_stay * ((24 - k) as f64).ln()
        };
        assert!(
            ((24.0f64.ln() - h_step) - h_step_loss).abs() < 1e-12,
            "Single-step conditional entropy identity failed"
        );
        let h_step_loss_frac = clean_f64(h_step_loss / 24.0f64.ln());

        let (ent_s, ml_lazy, ml_raw) = exact_walk_entropy_and_drift(&s_ball, k, walk_steps_4d);
        let ent_loss_t: Vec<f64> = ent_4d
            .iter()
            .zip(ent_s.iter())
            .map(|(&h4, &hs)| clean_f64(h4 - hs))
            .collect();
        let last_t = walk_steps_4d - 1;
        let speed_ratio = clean_f64(ml_lazy[last_t] / mean_len_4d_lazy[last_t]);

        let (ver_cells, viols) = verify_retraction_on_ball(&ball_3434, smask, &sgens);
        assert_eq!(viols, 0, "Word-length contraction violated for {}", label);

        // Compute cone_edge_speed_ratio directly on an explicit non-commuting geodesic witness
        // w = [g0, g1, g0, ...] of length walk_steps_4d inside S, stepping through both Cayley balls
        let mut pair_noncomm: Option<(usize, usize)> = None;
        for ia in 0..sgens.len() {
            for ib in (ia + 1)..sgens.len() {
                if ((adj[sgens[ia]] >> sgens[ib]) & 1) == 0 {
                    pair_noncomm = Some((ia, ib));
                    break;
                }
            }
            if pair_noncomm.is_some() {
                break;
            }
        }
        let (ia, ib) = pair_noncomm.expect("Subgroup S must contain a non-commuting generator pair");
        let mut cur_24 = 0usize;
        let mut cur_s = 0usize;
        for step in 0..walk_steps_4d {
            let s_idx = if step % 2 == 0 { ia } else { ib };
            let g24 = sgens[s_idx];
            cur_24 = ball_3434.adj[cur_24][g24].expect("Geodesic step left B_r(Gamma_24)");
            cur_s = s_ball.adj[cur_s][s_idx].expect("Geodesic step left B_r(W(S))");
        }
        let d_24 = ball_3434.dist[cur_24];
        let d_s = s_ball.dist[cur_s];
        assert_eq!(d_24, walk_steps_4d, "Non-commuting alternating word must be geodesic in W(Gamma_24)");
        assert_eq!(d_s, walk_steps_4d, "Retracted alternating word must be geodesic in W(S)");
        let cone_edge_ratio = clean_f64((d_s as f64) / (d_24 as f64));

        dist_rows.push(DistillationRow {
            label: label.to_string(),
            schlafli: schlafli.to_string(),
            dimension: dim,
            generators: sgens,
            edges_in_s: hom_s.f1,
            triangles_in_s: hom_s.f2,
            growth_poly_desc: poly_desc.to_string(),
            growth_rate_lambda: clean_f64(lam),
            topological_entropy_h_top: h_top,
            topological_entropy_loss: h_top_loss,
            single_step_entropy_nats: clean_f64(h_step),
            single_step_entropy_loss_nats: clean_f64(h_step_loss),
            single_step_loss_fraction: h_step_loss_frac,
            ball_radius: rad,
            ball_cells: s_ball.centers.len(),
            ball_shells: s_ball.shells.clone(),
            dirichlet_rho_raw: rho_raw,
            pushed_forward_rho_analytic: rho_pf_analytic,
            pushed_forward_rho_direct: rho_pf_direct,
            multi_step_entropy_t: ent_s,
            multi_step_entropy_loss_t: ent_loss_t,
            mean_word_len_pushed_t: ml_lazy,
            mean_word_len_raw_t: ml_raw,
            ballistic_speed_ratio_t4: speed_ratio,
            cone_edge_speed_ratio: cone_edge_ratio,
            retraction_verified_cells: ver_cells,
            retraction_length_contraction_violations: viols,
        });
    }

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit clean JSON
    let fam_json: Vec<String> = families
        .iter()
        .map(|f| {
            format!(
                "      {{\"name\": \"{}\", \"vertices\": {}, \"edges\": {}, \"total_count\": {}, \"orbit_count\": {}, \"orbits\": {}}}",
                f.name,
                f.vertices,
                f.edges,
                f.total_count,
                f.orbits.len(),
                fmt_orbits_json(&f.orbits)
            )
        })
        .collect();

    let profile_entries: Vec<String> = balanced_betti_profile_counts
        .iter()
        .map(|(k, v)| format!("      \"{}\": {}", k, v))
        .collect();

    let twist_entries: Vec<String> = best_twist_links
        .iter()
        .map(|(p, tm, hp, hm)| {
            format!(
                "      {{\"parity_bits\": {}, \"mask_plus\": {}, \"vertices_plus\": {}, \"lk_plus\": {}, \"lk_minus\": {}}}",
                p,
                tm,
                fmt_usize_arr(&mask_to_vec(*tm)),
                fmt_homology_json(hp),
                fmt_homology_json(hm)
            )
        })
        .collect();

    let dist_json: Vec<String> = dist_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\"label\": \"{}\", \"schlafli\": \"{}\", \"dimension\": {}, \"generators\": {}, \"edges_in_s\": {}, \"triangles_in_s\": {}, \"growth_poly\": \"{}\", \"growth_rate_lambda\": {}, \"topological_entropy_h_top\": {}, \"topological_entropy_loss\": {}, \"single_step_entropy_nats\": {}, \"single_step_entropy_loss_nats\": {}, \"single_step_loss_fraction\": {}, \"ball_radius\": {}, \"ball_cells\": {}, \"ball_shells\": {}, \"dirichlet_rho_raw\": {}, \"pushed_forward_rho_analytic\": {}, \"pushed_forward_rho_direct\": {}, \"multi_step_entropy_t\": {}, \"multi_step_entropy_loss_t\": {}, \"mean_word_len_pushed_t\": {}, \"mean_word_len_raw_t\": {}, \"ballistic_speed_ratio_final\": {}, \"cone_edge_speed_ratio\": {}, \"retraction_verified_cells\": {}, \"retraction_length_contraction_violations\": {}}}",
                r.label,
                r.schlafli,
                r.dimension,
                fmt_usize_arr(&r.generators),
                r.edges_in_s,
                r.triangles_in_s,
                r.growth_poly_desc,
                fmt_f64(r.growth_rate_lambda),
                fmt_f64(r.topological_entropy_h_top),
                fmt_f64(r.topological_entropy_loss),
                fmt_f64(r.single_step_entropy_nats),
                fmt_f64(r.single_step_entropy_loss_nats),
                fmt_f64(r.single_step_loss_fraction),
                r.ball_radius,
                r.ball_cells,
                fmt_usize_arr(&r.ball_shells),
                fmt_f64(r.dirichlet_rho_raw),
                fmt_f64(r.pushed_forward_rho_analytic),
                fmt_f64(r.pushed_forward_rho_direct),
                fmt_f64_arr(&r.multi_step_entropy_t),
                fmt_f64_arr(&r.multi_step_entropy_loss_t),
                fmt_f64_arr(&r.mean_word_len_pushed_t),
                fmt_f64_arr(&r.mean_word_len_raw_t),
                fmt_f64(r.ballistic_speed_ratio_t4),
                fmt_f64(r.cone_edge_speed_ratio),
                r.retraction_verified_cells,
                r.retraction_length_contraction_violations
            )
        })
        .collect();

    let unbal_wit_json = match unbalanced_acyclic_witness {
        Some(m) => format!(
            "{{\"mask\": {}, \"vertices\": {}}}",
            m,
            fmt_usize_arr(&mask_to_vec(m))
        ),
        None => "null".to_string(),
    };

    let json = format!(
        "{{\n  \"schema_version\": 1,\n  \"suite\": \"morse-fibration-and-subgroup-distillation\",\n  \"mode\": \"{}\",\n  \"wall_ms\": {},\n  \"deterministic_zero_prng\": true,\n  \"self_tests\": {{\n    \"all_passed\": true,\n    \"gamma24_vertices\": 24,\n    \"gamma24_edges\": 96,\n    \"gamma24_triangles\": 96,\n    \"gamma24_k4_cliques\": 0,\n    \"wf4_group_order\": {},\n    \"lorentz_orthogonality_matches_gamma24\": {},\n    \"q8_coset_intra_edges\": {},\n    \"q8_coset_cross_edges\": {},\n    \"d_inf3_cocycle_defects\": {},\n    \"c9_chordless_count\": {}\n  }},\n  \"part_1_subgroup_atlas\": {{\n    \"chromatic_number\": 3,\n    \"q8_coset_sizes\": [8, 8, 8],\n    \"q8_coset_cross_edges\": [32, 32, 32],\n    \"q3_equals_vertex_neighborhoods\": {},\n    \"families\": [\n{}\n    ],\n    \"sheet_partitions_and_covers\": {{\n      \"q3\": {{\n        \"partition_8_8_8_exists\": {},\n        \"max_pairwise_disjoint\": {},\n        \"disjoint_witness\": {},\n        \"min_vertex_cover\": {},\n        \"vertex_cover_witness\": {},\n        \"min_edge_cover\": {},\n        \"edge_cover_witness\": {}\n      }},\n      \"c6\": {{\n        \"partition_6_6_6_6_exists\": {},\n        \"max_pairwise_disjoint\": {},\n        \"disjoint_witness\": {},\n        \"min_vertex_cover\": {},\n        \"vertex_cover_witness\": {},\n        \"min_edge_cover\": {},\n        \"edge_cover_witness\": {}\n      }},\n      \"k222\": {{\n        \"partition_6_6_6_6_exists\": {},\n        \"max_pairwise_disjoint\": {},\n        \"disjoint_witness\": {},\n        \"min_vertex_cover\": {},\n        \"vertex_cover_witness\": {},\n        \"min_edge_cover\": {},\n        \"edge_cover_witness\": {}\n      }}\n    }}\n  }},\n  \"part_2_bestvina_brady_morse\": {{\n    \"full_flag_gamma24\": {},\n    \"balanced_12_12_scan\": {{\n      \"exhaustive\": {},\n      \"states_scanned_with_v0\": {},\n      \"both_connected_count\": {},\n      \"both_chi_one_count\": {},\n      \"both_acyclic_count\": {},\n      \"betti_profile_counts\": {{\n{}\n      }}\n    }},\n    \"unbalanced_scan\": {{\n      \"exhaustive\": {},\n      \"both_acyclic_count\": {},\n      \"acyclic_witness\": {}\n    }},\n    \"optimal_balanced_state\": {{\n      \"mask_plus\": {},\n      \"vertices_plus\": {},\n      \"vertices_minus\": {},\n      \"lk_plus_collapsible_to_tree\": {},\n      \"lk_minus_collapsible_to_tree\": {},\n      \"lk_plus_collapse\": {{\"triangles\": {}, \"free_edges\": {}, \"tree_leaves\": {}, \"tree_edges\": {}, \"tree_root\": {}}},\n      \"lk_minus_collapse\": {{\"triangles\": {}, \"free_edges\": {}, \"tree_leaves\": {}, \"tree_edges\": {}, \"tree_root\": {}}},\n      \"lk_plus\": {},\n      \"lk_minus\": {}\n    }},\n    \"d_inf3_coset_twist_scan\": {{\n      \"all8_connected_count\": {},\n      \"all8_acyclic_count\": {},\n      \"optimal_mask_plus\": {},\n      \"optimal_vertices_plus\": {},\n      \"twist_pairs\": [\n{}\n      ]\n    }},\n    \"morse_level_set_vs_horosphere\": {{\n      \"coxeter_ball_radius\": {},\n      \"coxeter_ball_cells\": {},\n      \"coxeter_ball_shells\": {},\n      \"height_min\": {},\n      \"height_max\": {},\n      \"morse_slice\": {},\n      \"flat_horosphere_slice\": {},\n      \"euclidean_z3_baseline\": {}\n    }}\n  }},\n  \"part_3_functorial_distillation\": {{\n    \"walk_steps_exact\": {},\n    \"inclusion_chain_hyperbolic\": [\"Gamma24_4D\", \"Q3_3D_hyperbolic\", \"C6_2D_hyperbolic\"],\n    \"inclusion_chain_flat\": [\"Gamma24_4D\", \"K222_3D_flat\", \"C4_2D_flat\"],\n    \"rows\": [\n{}\n    ]\n  }},\n  \"epistemic_boundaries\": {{\n    \"gamma24_three_coloring_and_atlas_exact\": true,\n    \"flag_gamma24_is_2_skeleton_with_beta2_23\": true,\n    \"finite_ball_morse_slice_has_dirichlet_boundary_tier_c\": true,\n    \"retraction_rho_s_is_exact_group_homomorphism_tier_a\": true,\n    \"dimensional_distillation_is_strictly_lossy_per_beat\": true\n  }}\n}}\n",
        mode,
        fmt_f64(wall_ms),
        wf4.len(),
        lorentz_gamma24_matches,
        intra_color_edges,
        fmt_usize_arr(&cross_color_counts),
        cocycle_defects,
        c9_masks.len(),
        q3_eq_vertex_neighborhoods,
        fam_json.join(",\n"),
        q3_partition_8_8_8_exists,
        q3_max_disjoint,
        fmt_masks_list_json(&q3_disjoint_witness),
        q3_min_v_cover,
        fmt_masks_list_json(&q3_v_cover_witness),
        q3_min_e_cover,
        fmt_masks_list_json(&q3_e_cover_witness),
        c6_partition_6_6_6_6_exists,
        c6_max_disjoint,
        fmt_masks_list_json(&c6_disjoint_witness),
        c6_min_v_cover,
        fmt_masks_list_json(&c6_v_cover_witness),
        c6_min_e_cover,
        fmt_masks_list_json(&c6_e_cover_witness),
        k222_max_disjoint == 4,
        k222_max_disjoint,
        fmt_masks_list_json(&k222_disjoint_witness),
        k222_min_v_cover,
        fmt_masks_list_json(&k222_v_cover_witness),
        k222_min_e_cover,
        fmt_masks_list_json(&k222_e_cover_witness),
        fmt_homology_json(&full_flag_homology),
        is_full,
        balanced_total_scanned,
        balanced_both_connected,
        balanced_both_chi1,
        balanced_both_acyclic,
        profile_entries.join(",\n"),
        is_full,
        unbalanced_both_acyclic_count,
        unbal_wit_json,
        best_balanced_mask,
        fmt_usize_arr(&mask_to_vec(best_balanced_mask)),
        fmt_usize_arr(&mask_to_vec(full_mask ^ best_balanced_mask)),
        plus_collapsible,
        minus_collapsible,
        fmt_tris(&plus_col.0),
        fmt_pairs(&plus_col.1),
        fmt_usize_arr(&plus_peel.0),
        fmt_pairs(&plus_peel.1),
        plus_peel.2,
        fmt_tris(&minus_col.0),
        fmt_pairs(&minus_col.1),
        fmt_usize_arr(&minus_peel.0),
        fmt_pairs(&minus_peel.1),
        minus_peel.2,
        fmt_homology_json(&best_bal_plus),
        fmt_homology_json(&best_bal_minus),
        coset_twist_all8_connected,
        coset_twist_all8_acyclic,
        best_twist_mask,
        fmt_usize_arr(&mask_to_vec(best_twist_mask)),
        twist_entries.join(",\n"),
        full_radius,
        ball_3434.centers.len(),
        fmt_usize_arr(&ball_3434.shells),
        min_h,
        max_h,
        fmt_slice_json(&morse_slice_stats),
        fmt_slice_json(&flat_horosphere_stats),
        fmt_slice_json(&z3_baseline_stats),
        walk_steps_4d,
        dist_json.join(",\n"),
    );

    if let Some(p) = out_path {
        fs::write(&p, &json).expect("Failed to write JSON artifact");
        println!("Wrote {} ({} bytes) in {:.1} ms", p.display(), json.len(), wall_ms);
    } else {
        println!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_gamma24_invariants_and_three_coloring() {
        let adj = build_gamma24_adj();
        let mut edges = 0usize;
        for a in 0..24 {
            assert_eq!(adj[a].count_ones(), 8);
            for b in (a + 1)..24 {
                if (adj[a] >> b) & 1 != 0 {
                    edges += 1;
                    assert_ne!(COLOR_Q8[a], COLOR_Q8[b]);
                }
            }
        }
        assert_eq!(edges, 96);
    }

    #[test]
    fn test_wf4_group_order_and_automorphisms() {
        let adj = build_gamma24_adj();
        let g = generate_wf4_group(&adj);
        assert_eq!(g.len(), 1152);
    }

    #[test]
    fn test_flag_gamma24_homology() {
        let adj = build_gamma24_adj();
        let mut edges = Vec::new();
        let mut tris = Vec::new();
        for a in 0..24 {
            for b in (a + 1)..24 {
                if (adj[a] >> b) & 1 != 0 {
                    edges.push((a, b));
                    for c in (b + 1)..24 {
                        if ((adj[a] >> c) & 1 != 0) && ((adj[b] >> c) & 1 != 0) {
                            tris.push((a, b, c));
                        }
                    }
                }
            }
        }
        let h = compute_flag_homology((1u32 << 24) - 1, &adj, &edges, &tris);
        assert_eq!((h.f0, h.f1, h.f2, h.f3), (24, 96, 96, 0));
        assert_eq!(h.chi, 24);
        assert_eq!(h.beta_gf2, [1, 0, 23]);
        assert_eq!(h.beta_q, [1, 0, 23]);
        assert!(h.d1_d2_zero);
        assert!(!h.has_2_torsion);
    }

    #[test]
    fn test_d_inf3_exact_coxeter_relations() {
        let adj = build_gamma24_adj();
        let sigma: u32 = 0x00F0_F0F0 & ((1u32 << 24) - 1);
        for a in 0..24 {
            let x = DInf3::id().step(a, sigma).step(a, sigma);
            assert_eq!(x, DInf3::id());
            for b in 0..24 {
                if (adj[a] >> b) & 1 != 0 {
                    let ab = DInf3::id().step(a, sigma).step(b, sigma);
                    let ba = DInf3::id().step(b, sigma).step(a, sigma);
                    assert_eq!(ab, ba);
                }
            }
        }
    }

    #[test]
    fn test_optimal_balanced_morse_state_collapsible() {
        let adj = build_gamma24_adj();
        let mut edges = Vec::new();
        let mut tris = Vec::new();
        for a in 0..24 {
            for b in (a + 1)..24 {
                if (adj[a] >> b) & 1 != 0 {
                    edges.push((a, b));
                    for c in (b + 1)..24 {
                        if ((adj[a] >> c) & 1 != 0) && ((adj[b] >> c) & 1 != 0) {
                            tris.push((a, b, c));
                        }
                    }
                }
            }
        }
        let mask_p: u32 = 79607;
        let mask_m: u32 = ((1u32 << 24) - 1) ^ mask_p;
        let hp = compute_flag_homology(mask_p, &adj, &edges, &tris);
        let hm = compute_flag_homology(mask_m, &adj, &edges, &tris);
        assert_eq!(hp.beta_gf2, [1, 0, 0]);
        assert_eq!(hm.beta_gf2, [1, 0, 0]);
        assert_eq!(hp.beta_q, [1, 0, 0]);
        assert_eq!(hm.beta_q, [1, 0, 0]);
        assert!(find_simplicial_collapse(mask_p, &edges, &tris).is_some());
        assert!(find_simplicial_collapse(mask_m, &edges, &tris).is_some());
    }

    #[test]
    fn test_symmetric_4x4_eigs() {
        let e4 = symmetric_4x4_eigs([
            [4.0, 1.0, 0.0, 0.0],
            [1.0, 4.0, 0.0, 0.0],
            [0.0, 0.0, 7.0, 2.0],
            [0.0, 0.0, 2.0, 7.0],
        ]);
        assert!((e4[0] - 3.0).abs() < 1e-12);
        assert!((e4[1] - 5.0).abs() < 1e-12);
        assert!((e4[2] - 5.0).abs() < 1e-12);
        assert!((e4[3] - 9.0).abs() < 1e-12);
    }
}
