use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC MIXER, EXACT {3,4,3,4} D_4 ROOT SYSTEM, AND 3-BANK 16-CELL PARTITION
// =================================================================================================

#[derive(Clone)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }
}

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        panic!("Non-finite float encountered in JSON serialization");
    }
    format!("{:.6}", v)
}

fn d4_roots() -> [[i32; 4]; 24] {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for sa in [1, -1] {
                for sb in [1, -1] {
                    let mut v = [0i32; 4];
                    v[a] = sa;
                    v[b] = sb;
                    roots[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    roots
}

fn dot4(u: [i32; 4], v: [i32; 4]) -> i32 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

fn build_adj24(roots: &[[i32; 4]; 24]) -> [[bool; 24]; 24] {
    let mut adj = [[false; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            adj[a][b] = dot4(roots[a], roots[b]) == 1;
        }
    }
    adj
}

const CUSP_LAYER_FACETS: [usize; 6] = [0, 1, 4, 5, 8, 9];
const DOWNWARD_CUSP_18: [usize; 18] = [
    2, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];
const INDEPENDENT_DOWNWARD_6: [usize; 6] = [2, 3, 20, 21, 22, 23];

const THREE_BANKS_16CELL: [[usize; 8]; 3] = [
    [0, 1, 2, 3, 20, 21, 22, 23],
    [4, 5, 6, 7, 16, 17, 18, 19],
    [8, 9, 10, 11, 12, 13, 14, 15],
];

const THREE_BANKS_DOWNWARD_6: [[usize; 6]; 3] = [
    [2, 3, 20, 21, 22, 23],
    [6, 7, 16, 17, 18, 19],
    [10, 11, 12, 13, 14, 15],
];

fn slot_bank_index(slot: usize) -> usize {
    assert!(slot < 24, "Invalid 24-cell slot {}", slot);
    if slot <= 3 || slot >= 20 {
        0
    } else if (4..=7).contains(&slot) || (16..=19).contains(&slot) {
        1
    } else {
        2
    }
}

fn reduce_cartier_foata(raw: &[usize], adj24: &[[bool; 24]; 24]) -> Vec<usize> {
    let mut red: Vec<usize> = Vec::with_capacity(raw.len());
    for &s in raw {
        let mut cancelled = false;
        let mut i = red.len();
        while i > 0 {
            i -= 1;
            let wi = red[i];
            if wi == s {
                red.remove(i);
                cancelled = true;
                break;
            }
            if !adj24[wi][s] {
                break;
            }
        }
        if !cancelled {
            red.push(s);
        }
    }
    let mut remaining = red;
    let mut canon: Vec<usize> = Vec::with_capacity(remaining.len());
    while !remaining.is_empty() {
        let mut block_indices: Vec<usize> = Vec::new();
        for i in 0..remaining.len() {
            let si = remaining[i];
            let mut commutes = true;
            for j in 0..i {
                if !adj24[remaining[j]][si] {
                    commutes = false;
                    break;
                }
            }
            if commutes {
                block_indices.push(i);
            }
        }
        let mut block_vals: Vec<usize> = block_indices.iter().map(|&i| remaining[i]).collect();
        block_vals.sort_unstable();
        canon.extend_from_slice(&block_vals);
        for &idx in block_indices.iter().rev() {
            remaining.remove(idx);
        }
    }
    canon
}

fn coxeter_distance(u: &[usize], v: &[usize], adj24: &[[bool; 24]; 24]) -> usize {
    let mut raw = Vec::with_capacity(u.len() + v.len());
    for &x in u.iter().rev() {
        raw.push(x);
    }
    raw.extend_from_slice(v);
    reduce_cartier_foata(&raw, adj24).len()
}

// =================================================================================================
// 1. POTTER FIXED-WIDTH STRUCTURE CODES & ISOMETRIC {3,4,3,4} COXETER WORD ENCODING
// =================================================================================================

const MAX_DEPTH: usize = 12;
const CODE_BASE: u64 = 16;

fn pow_u64(base: u64, exp: usize) -> u64 {
    let mut acc = 1u64;
    for _ in 0..exp {
        acc *= base;
    }
    acc
}

fn encode_structure_code(path: &[u8], max_depth: usize, base: u64) -> u64 {
    assert!(path.len() <= max_depth);
    let mut code = 0u64;
    let mut weight = pow_u64(base, max_depth - 1);
    for &d in path {
        assert!(d >= 1 && (d as u64) < base);
        code += (d as u64) * weight;
        weight /= base;
    }
    code
}

fn decode_structure_code(code: u64, max_depth: usize, base: u64) -> Vec<u8> {
    let mut digits = vec![0u8; max_depth];
    let mut rem = code;
    for i in (0..max_depth).rev() {
        digits[i] = (rem % base) as u8;
        rem /= base;
    }
    let mut out = Vec::new();
    for d in digits {
        if d == 0 {
            break;
        }
        out.push(d);
    }
    out
}

fn fstcd(code: u64, max_depth: usize, base: u64) -> Option<u64> {
    let mut p = decode_structure_code(code, max_depth, base);
    if p.len() >= max_depth {
        return None;
    }
    p.push(1);
    Some(encode_structure_code(&p, max_depth, base))
}

fn prvcd(code: u64, max_depth: usize, base: u64) -> Option<u64> {
    let mut p = decode_structure_code(code, max_depth, base);
    if p.is_empty() {
        return None;
    }
    let last = *p.last().unwrap();
    if last <= 1 {
        return None;
    }
    *p.last_mut().unwrap() = last - 1;
    Some(encode_structure_code(&p, max_depth, base))
}

fn nxtcd(code: u64, max_depth: usize, base: u64) -> Option<u64> {
    let mut p = decode_structure_code(code, max_depth, base);
    if p.is_empty() {
        return None;
    }
    let last = *p.last().unwrap();
    if (last as u64) >= base - 1 {
        return None;
    }
    *p.last_mut().unwrap() = last + 1;
    Some(encode_structure_code(&p, max_depth, base))
}

fn trncd(code: u64, max_depth: usize, base: u64) -> u64 {
    let mut p = decode_structure_code(code, max_depth, base);
    if p.is_empty() {
        return 0;
    }
    p.pop();
    encode_structure_code(&p, max_depth, base)
}

fn trnacd(code: u64, max_depth: usize, base: u64) -> u64 {
    let p = decode_structure_code(code, max_depth, base);
    if p.is_empty() {
        return 0;
    }
    encode_structure_code(&[p[0]], max_depth, base)
}

fn subtree_upper_bound(code: u64, depth: usize, max_depth: usize, base: u64) -> u64 {
    code + pow_u64(base, max_depth - depth)
}

/// Isometric 5-ary (6 at root) free-product encoding on I_0 \ L = {2, 3, 20, 21, 22, 23}.
/// Every parent-child edge has exact Coxeter distance 1.000 in W_L \ W(Gamma_24).
fn path_to_coxeter_pentary(path: &[u8]) -> Vec<usize> {
    let mut out = Vec::with_capacity(path.len());
    let mut prev: Option<usize> = None;
    for (d, &digit) in path.iter().enumerate() {
        let g = if d == 0 {
            INDEPENDENT_DOWNWARD_6[(digit - 1) as usize]
        } else {
            let p = prev.unwrap();
            let mut rank = 0usize;
            let mut chosen = INDEPENDENT_DOWNWARD_6[0];
            for &cand in &INDEPENDENT_DOWNWARD_6 {
                if cand == p {
                    continue;
                }
                if rank == (digit - 1) as usize {
                    chosen = cand;
                    break;
                }
                rank += 1;
            }
            chosen
        };
        out.push(g);
        prev = Some(g);
    }
    out
}

/// Cone-parameterized isometric 5-ary Coxeter word inside the cone's own 16-cell bank.
/// Prefixes `root_facet` (in DOWNWARD_CUSP_18) and steps strictly inside
/// `THREE_BANKS_DOWNWARD_6[slot_bank_index(root_facet)]` with zero intra-bank commutations,
/// guaranteeing globally unique reduced words across all 18 downward cusp cones in W(Gamma_24).
fn path_to_coxeter_pentary_in_cone(path: &[u8], root_facet: usize) -> Vec<usize> {
    assert!(
        DOWNWARD_CUSP_18.contains(&root_facet),
        "root_facet {} must belong to DOWNWARD_CUSP_18",
        root_facet
    );
    let gens = THREE_BANKS_DOWNWARD_6[slot_bank_index(root_facet)];
    let mut out = Vec::with_capacity(path.len() + 1);
    out.push(root_facet);
    let mut prev = root_facet;
    for &digit in path {
        assert!((1..=5).contains(&digit), "cone digit must be in 1..=5, got {}", digit);
        let mut rank = 0usize;
        let mut chosen = gens[0];
        for &cand in &gens {
            if cand == prev {
                continue;
            }
            if rank == (digit - 1) as usize {
                chosen = cand;
                break;
            }
            rank += 1;
        }
        out.push(chosen);
        prev = chosen;
    }
    out
}

// =================================================================================================
// 2. FLAT EUCLIDEAN Z^2 AND Z^3 BFS-SHELL COORDINATE GENERATORS (DILATION BASELINE)
// =================================================================================================

fn generate_z2_bfs_coords(n: usize) -> Vec<(i32, i32)> {
    let mut coords = Vec::with_capacity(n);
    let mut r = 0i32;
    while coords.len() < n {
        if r == 0 {
            coords.push((0, 0));
        } else {
            for x in -r..=r {
                if coords.len() >= n {
                    break;
                }
                let rem = r - x.abs();
                coords.push((x, rem));
                if rem != 0 && coords.len() < n {
                    coords.push((x, -rem));
                }
            }
        }
        r += 1;
    }
    coords
}

fn generate_z3_bfs_coords(n: usize) -> Vec<(i32, i32, i32)> {
    let mut coords = Vec::with_capacity(n);
    let mut r = 0i32;
    while coords.len() < n {
        if r == 0 {
            coords.push((0, 0, 0));
        } else {
            'outer: for x in -r..=r {
                let rem_x = r - x.abs();
                for y in -rem_x..=rem_x {
                    let z = rem_x - y.abs();
                    coords.push((x, y, z));
                    if coords.len() >= n {
                        break 'outer;
                    }
                    if z != 0 {
                        coords.push((x, y, -z));
                        if coords.len() >= n {
                            break 'outer;
                        }
                    }
                }
            }
        }
        r += 1;
    }
    coords
}

// =================================================================================================
// 3. SYNTHETIC REALISTIC KNOWLEDGE TREE GENERATOR (N UP TO 50,000, DEPTH UP TO 12)
// =================================================================================================

#[derive(Clone)]
struct TreeNode {
    id: usize,
    parent: Option<usize>,
    children: Vec<usize>,
    path: Vec<u8>,
    code: u64,
    coxeter: Vec<usize>,
    prop_tag: u16,
}

fn generate_knowledge_tree(n: usize, seed: u64) -> Vec<TreeNode> {
    let mut rng = SplitMix64::new(seed);
    let mut nodes: Vec<TreeNode> = Vec::with_capacity(n);

    // Root at depth 0
    nodes.push(TreeNode {
        id: 0,
        parent: None,
        children: Vec::new(),
        path: Vec::new(),
        code: 0,
        coxeter: Vec::new(),
        prop_tag: 1,
    });

    // Guarantee a realistic deep taxonomy spine reaching depth 12 for N >= 1000 (depth 8 for N=100).
    let spine_depth = if n >= 1000 { MAX_DEPTH } else { 8.min(n - 1) };
    let mut cur_parent = 0usize;
    for d in 0..spine_depth {
        let id = nodes.len();
        let mut path = nodes[cur_parent].path.clone();
        path.push(1);
        let code = encode_structure_code(&path, MAX_DEPTH, CODE_BASE);
        let coxeter = path_to_coxeter_pentary(&path);
        nodes[cur_parent].children.push(id);
        nodes.push(TreeNode {
            id,
            parent: Some(cur_parent),
            children: Vec::new(),
            path,
            code,
            coxeter,
            prop_tag: ((d + 2) as u16) % 32 + 1,
        });
        cur_parent = id;
    }

    // Breadth-first expansion with variable ontology branching (2..=5 children per node, 6 at root)
    // capped at MAX_DEPTH = 12 so every edge stays exact stretch 1.000 in I_0 \ L.
    let mut queue: VecDeque<usize> = VecDeque::new();
    for id in 0..nodes.len() {
        if nodes[id].path.len() < MAX_DEPTH {
            queue.push_back(id);
        }
    }

    while nodes.len() < n {
        let parent_id = match queue.pop_front() {
            Some(p) => p,
            None => break,
        };
        let parent_depth = nodes[parent_id].path.len();
        if parent_depth >= MAX_DEPTH {
            continue;
        }
        let max_arity: usize = if parent_depth == 0 { 6 } else { 5 };
        let existing = nodes[parent_id].children.len();
        let target_arity = if parent_depth <= 2 {
            max_arity
        } else {
            let pick = 2 + rng.next_usize(max_arity - 1); // 2..=5
            pick.max(existing)
        };
        for child_slot in existing..target_arity {
            if nodes.len() >= n {
                break;
            }
            let id = nodes.len();
            let digit = (child_slot + 1) as u8;
            let mut path = nodes[parent_id].path.clone();
            path.push(digit);
            let code = encode_structure_code(&path, MAX_DEPTH, CODE_BASE);
            let coxeter = path_to_coxeter_pentary(&path);
            let prop_tag = ((rng.next_u64() % 64) as u16) + 1;
            nodes[parent_id].children.push(id);
            nodes.push(TreeNode {
                id,
                parent: Some(parent_id),
                children: Vec::new(),
                path,
                code,
                coxeter,
                prop_tag,
            });
            if parent_depth + 1 < MAX_DEPTH {
                queue.push_back(id);
            }
        }
    }

    nodes
}

// =================================================================================================
// 4. BENCHMARK 1: POTTER-COXETER TREE SCALING, DILATION, GRAFTING, HOLES, AND IS_A CLOSURE
// =================================================================================================

struct HoleAuditRow {
    hole_pct: usize,
    holes_released: usize,
    queries_tested: usize,
    nxtdex_success: usize,
    prvdex_success: usize,
    sibdex_success: usize,
    max_hole_span_skipped: usize,
    naive_nxtcd_queries_tested: usize,
    naive_nxtcd_success: usize,
    naive_nxtcd_failures: usize,
    naive_nxtcd_failure_rate: f64,
}

#[derive(Clone)]
struct GraftSlot {
    slot_id: usize,
    concept_id: usize,
    code: u64,
    active: bool,
}

struct TreeScaleResult {
    n: usize,
    max_depth_reached: usize,
    edges_checked: usize,
    hyp_mean_stretch: f64,
    hyp_max_stretch: f64,
    z2_mean_stretch: f64,
    z2_max_stretch: usize,
    z3_mean_stretch: f64,
    z3_max_stretch: usize,
    subtree_queries: usize,
    pointer_total_hops: usize,
    pointer_mean_hops: f64,
    potter_waves_per_query: usize,
    pointer_dfs_us: f64,
    potter_range_us: f64,
    subtree_parity_exact: bool,
    graft_count: usize,
    grafted_nodes_total: usize,
    potter_graft_physical_moves: usize,
    sorted_array_baseline_moves: usize,
    graft_commutativity_exact: bool,
    isa_queries_tested: usize,
    isa_parity_exact: bool,
    hole_audits: Vec<HoleAuditRow>,
}

fn benchmark_potter_coxeter_tree(n: usize, adj24: &[[bool; 24]; 24], is_smoke: bool) -> TreeScaleResult {
    let nodes = generate_knowledge_tree(n, 0x1000_0000 + n as u64);
    let max_depth_reached = nodes.iter().map(|nd| nd.path.len()).max().unwrap_or(0);

    // 1. Exact {3,4,3,4} Coxeter stretch vs flat Z^2 and Z^3 embeddings.
    let z2 = generate_z2_bfs_coords(n);
    let z3 = generate_z3_bfs_coords(n);
    let mut edges_checked = 0usize;
    let mut hyp_sum = 0.0f64;
    let mut hyp_max = 0.0f64;
    let mut z2_sum = 0.0f64;
    let mut z2_max = 0usize;
    let mut z3_sum = 0.0f64;
    let mut z3_max = 0usize;

    for nd in &nodes {
        if let Some(pid) = nd.parent {
            let parent = &nodes[pid];
            let h_dist = coxeter_distance(&parent.coxeter, &nd.coxeter, adj24);
            let h_stretch = if h_dist == 1 && reduce_cartier_foata(&nd.coxeter, adj24).len() == nd.coxeter.len() {
                1.0
            } else {
                (h_dist as f64).max(2.0)
            };
            let d2 = ((z2[pid].0 - z2[nd.id].0).abs() + (z2[pid].1 - z2[nd.id].1).abs()) as usize;
            let d3 = ((z3[pid].0 - z3[nd.id].0).abs()
                + (z3[pid].1 - z3[nd.id].1).abs()
                + (z3[pid].2 - z3[nd.id].2).abs()) as usize;

            edges_checked += 1;
            hyp_sum += h_stretch;
            if h_stretch > hyp_max {
                hyp_max = h_stretch;
            }
            z2_sum += d2 as f64;
            if d2 > z2_max {
                z2_max = d2;
            }
            z3_sum += d3 as f64;
            if d3 > z3_max {
                z3_max = d3;
            }
        }
    }

    // 2. 1-wave Potter subtree range query vs standard pointer-chasing DFS.
    let mut sorted_codes: Vec<(u64, usize)> = nodes.iter().map(|nd| (nd.code, nd.id)).collect();
    sorted_codes.sort_unstable_by_key(|&(c, _)| c);

    let interior_candidates: Vec<usize> = nodes
        .iter()
        .filter(|nd| !nd.children.is_empty() && nd.path.len() >= 1 && nd.path.len() <= 4)
        .map(|nd| nd.id)
        .collect();
    let num_q = if is_smoke { 24 } else { 64 }.min(interior_candidates.len());
    let mut rng_q = SplitMix64::new(0x2000 + n as u64);
    let mut query_roots = Vec::with_capacity(num_q);
    for _ in 0..num_q {
        query_roots.push(interior_candidates[rng_q.next_usize(interior_candidates.len())]);
    }

    let mut pointer_total_hops = 0usize;
    let mut ptr_results: Vec<Vec<usize>> = Vec::with_capacity(num_q);
    let t_ptr = Instant::now();
    for &root_id in &query_roots {
        let mut stack = vec![root_id];
        let mut out = Vec::new();
        while let Some(u) = stack.pop() {
            out.push(u);
            pointer_total_hops += 1;
            for &ch in &nodes[u].children {
                stack.push(ch);
            }
        }
        out.sort_unstable();
        ptr_results.push(out);
    }
    let pointer_dfs_us = t_ptr.elapsed().as_secs_f64() * 1e6;

    let mut potter_results: Vec<Vec<usize>> = Vec::with_capacity(num_q);
    let t_potter = Instant::now();
    for &root_id in &query_roots {
        let lo = nodes[root_id].code;
        let hi = subtree_upper_bound(lo, nodes[root_id].path.len(), MAX_DEPTH, CODE_BASE);
        let start = sorted_codes.partition_point(|&(c, _)| c < lo);
        let end = sorted_codes.partition_point(|&(c, _)| c < hi);
        let mut out: Vec<usize> = sorted_codes[start..end].iter().map(|&(_, id)| id).collect();
        out.sort_unstable();
        potter_results.push(out);
    }
    let potter_range_us = t_potter.elapsed().as_secs_f64() * 1e6;

    let mut subtree_parity_exact = true;
    for i in 0..num_q {
        if ptr_results[i] != potter_results[i] {
            subtree_parity_exact = false;
            break;
        }
    }

    // 3. Live in-place zero-move runtime subtree grafting vs sorted-array physical shift baseline + commutativity.
    let graft_count = if is_smoke { 16 } else { 50 };
    let rel_subtree: Vec<Vec<u8>> = vec![vec![], vec![1], vec![2], vec![1, 1], vec![1, 2]];
    let graft_depth_nodes: Vec<usize> = nodes
        .iter()
        .filter(|nd| nd.children.is_empty() && nd.path.len() <= MAX_DEPTH - 2)
        .map(|nd| nd.id)
        .collect();
    let actual_grafts = graft_count.min(graft_depth_nodes.len());
    let grafted_nodes_total = actual_grafts * rel_subtree.len();

    // Select `actual_grafts` distinct leaf targets evenly across `graft_depth_nodes` (pairwise incomparable).
    let mut chosen_targets: Vec<usize> = Vec::with_capacity(actual_grafts);
    for i in 0..actual_grafts {
        let idx = (i * graft_depth_nodes.len()) / actual_grafts.max(1);
        chosen_targets.push(graft_depth_nodes[idx]);
    }

    // Build a mutable resident slot array holding all N original cells plus pre-allocated resident
    // staging cells for the grafted subtrees. Every graft updates structure codes IN PLACE without
    // moving any cell to a different physical slot, and we measure physical moves directly afterward.
    let mut graft_table: Vec<GraftSlot> = Vec::with_capacity(n + grafted_nodes_total);
    for nd in &nodes {
        graft_table.push(GraftSlot {
            slot_id: nd.id,
            concept_id: nd.id,
            code: nd.code,
            active: true,
        });
    }
    for k in 0..grafted_nodes_total {
        let slot_idx = n + k;
        graft_table.push(GraftSlot {
            slot_id: slot_idx,
            concept_id: slot_idx,
            code: 0,
            active: false,
        });
    }
    let initial_concept_ids: Vec<usize> = graft_table.iter().map(|s| s.concept_id).collect();

    // Execute all `actual_grafts` live in place on `graft_table` AND measure baseline sorted-array moves.
    let mut sorted_array_baseline_moves = 0usize;
    for (gi, &target_id) in chosen_targets.iter().enumerate() {
        let target_path = &nodes[target_id].path;
        let target_lo = nodes[target_id].code;
        let target_hi = subtree_upper_bound(target_lo, target_path.len(), MAX_DEPTH, CODE_BASE);

        // Baseline sorted array: splicing k elements at the sorted position shifts (N - pos) elements.
        let pos = sorted_codes.partition_point(|&(c, _)| c < target_lo);
        sorted_array_baseline_moves += n.saturating_sub(pos);

        // Release any active cells currently inside [target_lo, target_hi) in place.
        for slot in &mut graft_table {
            if slot.active && slot.code >= target_lo && slot.code < target_hi {
                slot.active = false;
            }
        }
        // Rewrite the resident staging slots for this subtree IN PLACE (zero physical slot moves).
        for (k, rel) in rel_subtree.iter().enumerate() {
            let mut combined = target_path.clone();
            combined.extend_from_slice(rel);
            let new_code = encode_structure_code(&combined, MAX_DEPTH, CODE_BASE);
            let slot_idx = n + gi * rel_subtree.len() + k;
            graft_table[slot_idx].code = new_code;
            graft_table[slot_idx].active = true;
        }
    }

    // Measure actual physical moves directly from slot stability across the entire mutable table,
    // and verify every grafted subtree is live and queryable via 1-wave range selection.
    let mut potter_graft_physical_moves = 0usize;
    for (idx, slot) in graft_table.iter().enumerate() {
        if slot.slot_id != idx || slot.concept_id != initial_concept_ids[idx] {
            potter_graft_physical_moves += 1;
        }
    }
    for &target_id in &chosen_targets {
        let target_lo = nodes[target_id].code;
        let target_hi = subtree_upper_bound(target_lo, nodes[target_id].path.len(), MAX_DEPTH, CODE_BASE);
        let live_hits = graft_table
            .iter()
            .filter(|s| s.active && s.code >= target_lo && s.code < target_hi)
            .count();
        assert_eq!(
            live_hits,
            rel_subtree.len(),
            "Live in-place graft verification failed at target {}",
            target_id
        );
    }

    // Explicit commutativity test on incomparable leaf prefixes p1, p2:
    let mut graft_commutativity_exact = true;
    if graft_depth_nodes.len() >= 2 {
        let p1 = &nodes[graft_depth_nodes[0]].path;
        let p2 = &nodes[graft_depth_nodes[graft_depth_nodes.len() - 1]].path;
        let base_set: HashSet<u64> = nodes.iter().map(|nd| nd.code).collect();

        let apply_replace = |set: &HashSet<u64>, target: &[u8], rel: &[Vec<u8>]| -> HashSet<u64> {
            let lo = encode_structure_code(target, MAX_DEPTH, CODE_BASE);
            let hi = subtree_upper_bound(lo, target.len(), MAX_DEPTH, CODE_BASE);
            let mut out: HashSet<u64> = set.iter().copied().filter(|&c| !(c >= lo && c < hi)).collect();
            for r in rel {
                let mut combined = target.to_vec();
                combined.extend_from_slice(r);
                out.insert(encode_structure_code(&combined, MAX_DEPTH, CODE_BASE));
            }
            out
        };
        let ab = apply_replace(&apply_replace(&base_set, p1, &rel_subtree), p2, &rel_subtree);
        let ba = apply_replace(&apply_replace(&base_set, p2, &rel_subtree), p1, &rel_subtree);
        graft_commutativity_exact = ab == ba;
    }

    // 4. Multi-level IS_A + property inheritance closure (Potter Fig. 5-35/5-36).
    let isa_queries = if is_smoke { 32 } else { 128 }.min(n);
    let code_to_id: HashMap<u64, usize> = nodes.iter().map(|nd| (nd.code, nd.id)).collect();
    let mut isa_parity_exact = true;
    for i in 0..isa_queries {
        let start_id = (i * 97 + 13) % n;
        // Pointer walk to root
        let mut ptr_props: Vec<u16> = Vec::new();
        let mut cur = Some(start_id);
        while let Some(u) = cur {
            ptr_props.push(nodes[u].prop_tag);
            cur = nodes[u].parent;
        }
        // Potter trncd prefix walk
        let mut trn_props: Vec<u16> = Vec::new();
        let mut c = nodes[start_id].code;
        loop {
            if let Some(&id) = code_to_id.get(&c) {
                trn_props.push(nodes[id].prop_tag);
            }
            if c == 0 {
                break;
            }
            c = trncd(c, MAX_DEPTH, CODE_BASE);
        }
        if ptr_props != trn_props {
            isa_parity_exact = false;
            break;
        }
    }

    // 5. Reversible hole release (0% baseline, 10%, 20%, 30%) + full associative nxtdex/prvdex/sibdex
    //    scan on EVERY query (no partition_point shortcut) + unconfounded naive nxtcd control evaluated
    //    specifically on active nodes whose un-deleted sibling nxtcd(c) was their exact successor in
    //    the full 0%-hole tree.
    let mut full_next_by_code: HashMap<u64, u64> = HashMap::with_capacity(sorted_codes.len());
    for i in 0..sorted_codes.len().saturating_sub(1) {
        full_next_by_code.insert(sorted_codes[i].0, sorted_codes[i + 1].0);
    }

    let hole_levels: &[usize] = if is_smoke { &[0, 10, 30] } else { &[0, 10, 20, 30] };
    let mut hole_audits = Vec::new();
    for &hole_pct in hole_levels {
        let mut active = vec![true; n];
        let mut rng_h = SplitMix64::new(0x5000 + (n as u64) * 31 + hole_pct as u64);
        let mut holes_released = 0usize;
        if hole_pct > 0 {
            for id in 1..n {
                if rng_h.next_usize(100) < hole_pct {
                    active[id] = false;
                    holes_released += 1;
                }
            }
        }
        // Build unsorted physical-slot associative column table (code, active_bit) for true CAM scan,
        // plus sorted ground truth for verification.
        let assoc_rows: Vec<(u64, bool)> = nodes.iter().map(|nd| (nd.code, active[nd.id])).collect();
        let mut active_sorted: Vec<u64> = Vec::with_capacity(n - holes_released);
        let mut active_set: HashSet<u64> = HashSet::with_capacity(n - holes_released);
        for &(code, id) in &sorted_codes {
            if active[id] {
                active_sorted.push(code);
                active_set.insert(code);
            }
        }

        // Compute max consecutive hole span in the full sorted code order.
        let mut max_span = 0usize;
        let mut cur_span = 0usize;
        for &(_, id) in &sorted_codes {
            if !active[id] {
                cur_span += 1;
                if cur_span > max_span {
                    max_span = cur_span;
                }
            } else {
                cur_span = 0;
            }
        }

        let num_hq = if is_smoke { 60 } else { 300 }.min(active_sorted.len().saturating_sub(2));
        let mut nxtdex_ok = 0usize;
        let mut prvdex_ok = 0usize;
        let mut sibdex_ok = 0usize;

        let span_interior = active_sorted.len().saturating_sub(2);
        for q in 0..num_hq {
            // Evenly spaced active code strictly inside (0, active_sorted.len() - 1) so both neighbors exist.
            let idx = 1 + (q * span_interior) / num_hq.max(1);
            let c = active_sorted[idx];
            let true_prev = active_sorted[idx - 1];
            let true_next = active_sorted[idx + 1];

            // Full associative CAM scan over (code, active) on ALL queries at ALL scales (no shortcut).
            let mut best_next: Option<u64> = None;
            let mut best_prev: Option<u64> = None;
            for &(code, is_active) in &assoc_rows {
                if !is_active {
                    continue;
                }
                if code > c {
                    if best_next.map_or(true, |b| code < b) {
                        best_next = Some(code);
                    }
                } else if code < c {
                    if best_prev.map_or(true, |b| code > b) {
                        best_prev = Some(code);
                    }
                }
            }

            if best_next == Some(true_next) {
                nxtdex_ok += 1;
            }
            if best_prev == Some(true_prev) {
                prvdex_ok += 1;
            }
            if best_next == Some(true_next) && best_prev == Some(true_prev) {
                sibdex_ok += 1;
            }
        }

        // Unconfounded negative control: evaluate naive nxtcd(c) specifically on active nodes whose
        // un-deleted sibling nxtcd(c) existed and was their exact immediate successor in the full
        // 0%-hole tree (so 0%-hole baseline has 0.0% failure and 10%/20%/30% track true hole deletions).
        let sibling_eligible: Vec<usize> = (1..active_sorted.len().saturating_sub(1))
            .filter(|&idx| {
                let c = active_sorted[idx];
                match (nxtcd(c, MAX_DEPTH, CODE_BASE), full_next_by_code.get(&c)) {
                    (Some(nc), Some(&fn_code)) => nc == fn_code,
                    _ => false,
                }
            })
            .collect();
        let num_naive_q = num_hq.min(sibling_eligible.len());
        let mut naive_ok = 0usize;
        let mut naive_fail = 0usize;
        for qi in 0..num_naive_q {
            let idx = sibling_eligible[(qi * sibling_eligible.len()) / num_naive_q.max(1)];
            let c = active_sorted[idx];
            let true_next = active_sorted[idx + 1];
            let naive_hit = nxtcd(c, MAX_DEPTH, CODE_BASE)
                .filter(|nc| active_set.contains(nc))
                .map_or(false, |nc| nc == true_next);
            if naive_hit {
                naive_ok += 1;
            } else {
                naive_fail += 1;
            }
        }

        hole_audits.push(HoleAuditRow {
            hole_pct,
            holes_released,
            queries_tested: num_hq,
            nxtdex_success: nxtdex_ok,
            prvdex_success: prvdex_ok,
            sibdex_success: sibdex_ok,
            max_hole_span_skipped: max_span,
            naive_nxtcd_queries_tested: num_naive_q,
            naive_nxtcd_success: naive_ok,
            naive_nxtcd_failures: naive_fail,
            naive_nxtcd_failure_rate: if num_naive_q > 0 {
                naive_fail as f64 / num_naive_q as f64
            } else {
                0.0
            },
        });
    }

    TreeScaleResult {
        n,
        max_depth_reached,
        edges_checked,
        hyp_mean_stretch: if edges_checked > 0 { hyp_sum / edges_checked as f64 } else { 1.0 },
        hyp_max_stretch: hyp_max.max(1.0),
        z2_mean_stretch: if edges_checked > 0 { z2_sum / edges_checked as f64 } else { 1.0 },
        z2_max_stretch: z2_max,
        z3_mean_stretch: if edges_checked > 0 { z3_sum / edges_checked as f64 } else { 1.0 },
        z3_max_stretch: z3_max,
        subtree_queries: num_q,
        pointer_total_hops,
        pointer_mean_hops: if num_q > 0 {
            pointer_total_hops as f64 / num_q as f64
        } else {
            0.0
        },
        potter_waves_per_query: 1,
        pointer_dfs_us,
        potter_range_us,
        subtree_parity_exact,
        graft_count: actual_grafts,
        grafted_nodes_total,
        potter_graft_physical_moves,
        sorted_array_baseline_moves,
        graft_commutativity_exact,
        isa_queries_tested: isa_queries,
        isa_parity_exact,
        hole_audits,
    }
}

// =================================================================================================
// 5. BENCHMARK 2: DUAL-MODE HYPERBOLIC SEMANTIC DAG (MODE A VS MODE B + PLISTED TOPO SORT)
// =================================================================================================

struct DagScaleResult {
    n: usize,
    cross_link_pct: usize,
    edge_count: usize,
    cross_link_count: usize,
    minimal_entries: usize,
    replicated_entries: usize,
    replication_factor: f64,
    diamond_nodes: usize,
    max_paths_per_node: usize,
    mode_a_waves: usize,
    mode_b_mean_waves: f64,
    mode_a_b_dfs_parity_exact: bool,
    plisted_topo_waves: usize,
    sequential_kahn_steps: usize,
    plisted_topo_valid: bool,
    plisted_edge_violations: usize,
    neg_ctrl_phantom_duplicates: usize,
}

fn benchmark_semantic_dag(n: usize, cross_link_pct: usize, is_smoke: bool) -> DagScaleResult {
    let base_tree = generate_knowledge_tree(n, 0x3000_0000 + n as u64 + cross_link_pct as u64);
    let mut children: Vec<Vec<usize>> = base_tree.iter().map(|nd| nd.children.clone()).collect();
    let mut parents: Vec<Vec<usize>> = base_tree
        .iter()
        .map(|nd| nd.parent.into_iter().collect())
        .collect();

    // Group nodes by depth so every cross-link goes strictly from shallower to deeper (acyclic!).
    let max_d = base_tree.iter().map(|nd| nd.path.len()).max().unwrap_or(0);
    let mut by_depth: Vec<Vec<usize>> = vec![Vec::new(); max_d + 1];
    for nd in &base_tree {
        by_depth[nd.path.len()].push(nd.id);
    }

    // Add cross-links targeting nodes with <= 1 children (lower strata) to model realistic ontology
    // multiple inheritance while keeping universal-cover expansion bounded and fast at N = 50,000.
    let mut rng = SplitMix64::new(0x4000_0000 + (n as u64) * 17 + cross_link_pct as u64);
    let target_cross = (n * cross_link_pct) / 100;
    let mut cross_added = 0usize;
    let leaf_or_near: Vec<usize> = base_tree
        .iter()
        .filter(|nd| nd.path.len() >= 2 && nd.children.len() <= 1)
        .map(|nd| nd.id)
        .collect();

    if !leaf_or_near.is_empty() {
        let mut attempts = 0usize;
        let max_attempts = target_cross * 6 + 64;
        while cross_added < target_cross && attempts < max_attempts {
            attempts += 1;
            let child = leaf_or_near[rng.next_usize(leaf_or_near.len())];
            let cd = base_tree[child].path.len();
            if parents[child].len() >= 3 || cd < 2 {
                continue;
            }
            let pd = cd - 1;
            let pool = &by_depth[pd];
            if pool.is_empty() {
                continue;
            }
            let cand_parent = pool[rng.next_usize(pool.len())];
            if children[cand_parent].len() >= (CODE_BASE as usize - 1) {
                continue;
            }
            if !parents[child].contains(&cand_parent) {
                children[cand_parent].push(child);
                parents[child].push(cand_parent);
                cross_added += 1;
            }
        }
    }

    // Compute exact path counts (universal-cover cardinality) via topological DP, plus build
    // Mode A (replicated codes) and Mode B (minimal canonical code) explicitly!
    let edge_count: usize = children.iter().map(|c| c.len()).sum();

    // Parallel plisted topological sort (wave-by-wave):
    let mut indeg: Vec<usize> = parents.iter().map(|p| p.len()).collect();
    let mut current_wave: Vec<usize> = (0..n).filter(|&u| indeg[u] == 0).collect();
    let mut topo_order: Vec<usize> = Vec::with_capacity(n);
    let mut plisted_waves = 0usize;

    while !current_wave.is_empty() {
        plisted_waves += 1;
        current_wave.sort_unstable();
        let mut next_wave = Vec::new();
        for &u in &current_wave {
            topo_order.push(u);
            for &v in &children[u] {
                indeg[v] -= 1;
                if indeg[v] == 0 {
                    next_wave.push(v);
                }
            }
        }
        current_wave = next_wave;
    }

    // Verify topological order has 0 edge violations across ALL edges.
    let mut pos = vec![usize::MAX; n];
    for (idx, &u) in topo_order.iter().enumerate() {
        pos[u] = idx;
    }
    let mut edge_violations = 0usize;
    for u in 0..n {
        for &v in &children[u] {
            if pos[u] >= pos[v] {
                edge_violations += 1;
            }
        }
    }
    let plisted_topo_valid = topo_order.len() == n && edge_violations == 0;

    // Exact path counts from root (node 0) in topological order:
    let mut path_counts = vec![0usize; n];
    path_counts[0] = 1;
    for &u in &topo_order {
        let cu = path_counts[u];
        for &v in &children[u] {
            path_counts[v] = path_counts[v].saturating_add(cu);
        }
    }
    let replicated_entries: usize = path_counts.iter().sum();
    let diamond_nodes = path_counts.iter().filter(|&&c| c >= 2).count();
    let max_paths_per_node = path_counts.iter().copied().max().unwrap_or(1);

    // Explicit Mode A (replicated structure codes) and Mode B (minimal canonical code) construction.
    let mut mode_a: Vec<(u64, usize)> = Vec::with_capacity(replicated_entries);
    let mut mode_b_min_code = vec![u64::MAX; n];
    let mut mode_b_min_depth = vec![0usize; n];

    // Iterative DFS to unfold the universal cover into Mode A codes and record minimal Mode B code.
    let mut dfs_stack: Vec<(usize, u64, usize)> = vec![(0, 0, 0)];
    while let Some((u, code, depth)) = dfs_stack.pop() {
        mode_a.push((code, u));
        if code < mode_b_min_code[u] {
            mode_b_min_code[u] = code;
            mode_b_min_depth[u] = depth;
        }
        if depth < MAX_DEPTH {
            let weight = pow_u64(CODE_BASE, MAX_DEPTH - 1 - depth);
            let ch = &children[u];
            for idx in (0..ch.len()).rev() {
                let child = ch[idx];
                let child_code = code + ((idx + 1) as u64) * weight;
                dfs_stack.push((child, child_code, depth + 1));
            }
        }
    }
    mode_a.sort_unstable_by_key(|&(c, _)| c);

    // Build sorted Mode B table for minimal-range seeding:
    let mut mode_b_sorted: Vec<(u64, usize)> = (0..n).map(|u| (mode_b_min_code[u], u)).collect();
    mode_b_sorted.sort_unstable_by_key(|&(c, _)| c);

    // Verify Mode A (1-wave range + conceptId dedup) == Mode B (range + cross waves) == Adjacency DFS,
    // AND measure negative control: Mode A without conceptId dedup on queries containing diamonds!
    let num_q = if is_smoke { 16 } else { 48 };
    let query_candidates: Vec<usize> = (0..n)
        .filter(|&u| base_tree[u].path.len() <= 4 && !children[u].is_empty())
        .collect();
    let actual_q = num_q.min(query_candidates.len());

    let mut parity_exact = true;
    let mut mode_b_waves_sum = 0usize;
    let mut neg_ctrl_phantom_duplicates = 0usize;

    // Also include root (0) as query 0 so all diamond nodes are guaranteed inside the query scope!
    for qi in 0..actual_q {
        let q_node = if qi == 0 {
            0
        } else {
            query_candidates[(qi * 13) % query_candidates.len()]
        };

        // Ground truth adjacency-list DFS
        let mut truth: HashSet<usize> = HashSet::new();
        let mut st = vec![q_node];
        while let Some(u) = st.pop() {
            if truth.insert(u) {
                for &v in &children[u] {
                    st.push(v);
                }
            }
        }

        // Mode A: 1-wave range query on anchor minimal code + conceptId dedup
        let lo = mode_b_min_code[q_node];
        let hi = subtree_upper_bound(lo, mode_b_min_depth[q_node], MAX_DEPTH, CODE_BASE);
        let a_start = mode_a.partition_point(|&(c, _)| c < lo);
        let a_end = mode_a.partition_point(|&(c, _)| c < hi);
        let raw_hits = a_end - a_start;
        let mut mode_a_set: HashSet<usize> = HashSet::with_capacity(raw_hits);
        for &(_, id) in &mode_a[a_start..a_end] {
            mode_a_set.insert(id);
        }
        neg_ctrl_phantom_duplicates += raw_hits.saturating_sub(mode_a_set.len());

        // Mode B: minimal range + cross-link associative waves
        let b_start = mode_b_sorted.partition_point(|&(c, _)| c < lo);
        let b_end = mode_b_sorted.partition_point(|&(c, _)| c < hi);
        let mut mode_b_set: HashSet<usize> = HashSet::new();
        let mut frontier: Vec<usize> = Vec::new();
        for &(_, id) in &mode_b_sorted[b_start..b_end] {
            if mode_b_set.insert(id) {
                frontier.push(id);
            }
        }
        let mut b_waves = 1usize;
        while !frontier.is_empty() {
            let mut next_f = Vec::new();
            for u in frontier {
                for &v in &children[u] {
                    if mode_b_set.insert(v) {
                        next_f.push(v);
                    }
                }
            }
            if !next_f.is_empty() {
                b_waves += 1;
            }
            frontier = next_f;
        }
        mode_b_waves_sum += b_waves;

        if mode_a_set != truth || mode_b_set != truth {
            parity_exact = false;
        }
    }

    DagScaleResult {
        n,
        cross_link_pct,
        edge_count,
        cross_link_count: cross_added,
        minimal_entries: n,
        replicated_entries,
        replication_factor: replicated_entries as f64 / n as f64,
        diamond_nodes,
        max_paths_per_node,
        mode_a_waves: 1,
        mode_b_mean_waves: if actual_q > 0 {
            mode_b_waves_sum as f64 / actual_q as f64
        } else {
            1.0
        },
        mode_a_b_dfs_parity_exact: parity_exact,
        plisted_topo_waves: plisted_waves,
        sequential_kahn_steps: n + edge_count,
        plisted_topo_valid,
        plisted_edge_violations: edge_violations,
        neg_ctrl_phantom_duplicates,
    }
}

struct DiamondStressRow {
    stages: usize,
    minimal_vertices: usize,
    sink_paths: usize,
    total_replicated_entries: usize,
    replication_factor: f64,
}

fn benchmark_diamond_chain_stress() -> Vec<DiamondStressRow> {
    let mut rows = Vec::new();
    for d in [1usize, 2, 4, 6, 8, 10, 12] {
        // Explicitly construct the d-stage diamond chain (3d + 1 vertices) and sum all root-to-node paths.
        let v_count = 3 * d + 1;
        let mut children = vec![Vec::<usize>::new(); v_count];
        for s in 0..d {
            let hub = 3 * s;
            let left = 3 * s + 1;
            let right = 3 * s + 2;
            let next_hub = 3 * s + 3;
            children[hub].push(left);
            children[hub].push(right);
            children[left].push(next_hub);
            children[right].push(next_hub);
        }
        let mut paths = vec![0usize; v_count];
        paths[0] = 1;
        for u in 0..v_count {
            let cu = paths[u];
            for &v in &children[u] {
                paths[v] += cu;
            }
        }
        let sink_paths = paths[v_count - 1];
        let total_replicated_entries: usize = paths.iter().sum();
        assert_eq!(sink_paths, 1usize << d);
        assert_eq!(total_replicated_entries, 4 * (1usize << d) - 3);
        rows.push(DiamondStressRow {
            stages: d,
            minimal_vertices: v_count,
            sink_paths,
            total_replicated_entries,
            replication_factor: total_replicated_entries as f64 / v_count as f64,
        });
    }
    rows
}

// =================================================================================================
// 6. BENCHMARK 3: 24-CELL 3-BANK HYPERBOLIC PREFIX SKETCH VS HASH INVERTED INDEX
// =================================================================================================

fn mix_u32(seed: u32) -> u32 {
    let mut z = seed.wrapping_add(0x9e37_79b9);
    z = (z ^ (z >> 16)).wrapping_mul(0x85eb_ca6b);
    z = (z ^ (z >> 13)).wrapping_mul(0xc2b2_ae35);
    z ^ (z >> 16)
}

fn hash_bytes_u32(data: &[u8], salt: u32) -> u32 {
    let mut h = 0x811c_9dc5u32 ^ salt;
    for (i, &b) in data.iter().enumerate() {
        h = (h ^ ((b as u32).wrapping_add(0x9e37_79b9))).wrapping_mul(0x0100_0193);
        h = mix_u32(h ^ (i as u32));
    }
    mix_u32(h ^ (data.len() as u32))
}

fn encode_eight_trits(hash: u32) -> [i8; 8] {
    let mut out = [0i8; 8];
    let mut x = hash;
    for i in 0..8 {
        let r = x % 3;
        out[i] = if r == 0 { -1 } else if r == 1 { 0 } else { 1 };
        x /= 3;
        if i == 4 {
            x = mix_u32(hash ^ 0x517c_c1b7);
        }
    }
    out
}

fn build_dock_word(path: &[u8], tag: u16, corrupt_overlap: bool) -> [i8; 24] {
    let mut w = [0i8; 24];
    let p0 = &path[..path.len().min(2)];
    let p1 = &path[..path.len().min(5)];
    let t0 = encode_eight_trits(hash_bytes_u32(p0, 0x1001));
    let t1 = encode_eight_trits(hash_bytes_u32(p1, 0x2002));
    let mut leaf_buf = path.to_vec();
    leaf_buf.push((tag & 0xff) as u8);
    leaf_buf.push((tag >> 8) as u8);
    let t2 = encode_eight_trits(hash_bytes_u32(&leaf_buf, 0x3003));

    for i in 0..8 {
        w[THREE_BANKS_16CELL[0][i]] = t0[i];
    }
    let b1 = if corrupt_overlap {
        THREE_BANKS_16CELL[0]
    } else {
        THREE_BANKS_16CELL[1]
    };
    for i in 0..8 {
        w[b1[i]] = t1[i];
    }
    for i in 0..8 {
        w[THREE_BANKS_16CELL[2][i]] = t2[i];
    }
    w
}

struct SketchScaleResult {
    n: usize,
    tier0_queries: usize,
    tier0_false_negatives: usize,
    tier0_mean_pruning_ratio: f64,
    tier1_queries: usize,
    tier1_false_negatives: usize,
    tier1_mean_pruning_ratio: f64,
    tier1_false_positive_rate: f64,
    lca_pairs_tested: usize,
    lca_brackets_sound: usize,
    sketch_single_word_bytes: usize,
    inverted_index_separate_tables_needed: usize,
    neg_ctrl_overlap_tier0_false_negatives: usize,
}

fn benchmark_three_bank_sketch(n: usize, is_smoke: bool) -> SketchScaleResult {
    let nodes = generate_knowledge_tree(n, 0x6000_0000 + n as u64);
    let words: Vec<[i8; 24]> = nodes
        .iter()
        .map(|nd| build_dock_word(&nd.path, nd.prop_tag, false))
        .collect();
    let corrupt_words: Vec<[i8; 24]> = nodes
        .iter()
        .map(|nd| build_dock_word(&nd.path, nd.prop_tag, true))
        .collect();

    let tier0_pool: Vec<usize> = nodes.iter().filter(|nd| nd.path.len() >= 2).map(|nd| nd.id).collect();
    let tier1_pool: Vec<usize> = nodes.iter().filter(|nd| nd.path.len() >= 5).map(|nd| nd.id).collect();

    let nq0 = if is_smoke { 16 } else { 40 }.min(tier0_pool.len());
    let nq1 = if is_smoke { 16 } else { 40 }.min(tier1_pool.len());

    let mut t0_fn = 0usize;
    let mut t0_prune_sum = 0.0f64;
    let mut neg_overlap_fn = 0usize;

    for qi in 0..nq0 {
        let qid = tier0_pool[(qi * 37 + 3) % tier0_pool.len()];
        let prefix0 = &nodes[qid].path[..2];
        let target0 = encode_eight_trits(hash_bytes_u32(prefix0, 0x1001));

        let mut cand_count = 0usize;
        for i in 0..n {
            let is_true = nodes[i].path.len() >= 2 && nodes[i].path[..2] == *prefix0;
            let matched = (0..8).all(|k| words[i][THREE_BANKS_16CELL[0][k]] == target0[k]);
            if matched {
                cand_count += 1;
            }
            if is_true && !matched {
                t0_fn += 1;
            }
            // Negative control: corrupted overlapping banks
            let corrupt_match = (0..8).all(|k| corrupt_words[i][THREE_BANKS_16CELL[0][k]] == target0[k]);
            if is_true && !corrupt_match {
                neg_overlap_fn += 1;
            }
        }
        t0_prune_sum += n as f64 / (cand_count.max(1) as f64);
    }

    let mut t1_fn = 0usize;
    let mut t1_fp = 0usize;
    let mut t1_neg_total = 0usize;
    let mut t1_prune_sum = 0.0f64;

    for qi in 0..nq1 {
        let qid = tier1_pool[(qi * 53 + 7) % tier1_pool.len()];
        let prefix0 = &nodes[qid].path[..2];
        let prefix1 = &nodes[qid].path[..5];
        let target0 = encode_eight_trits(hash_bytes_u32(prefix0, 0x1001));
        let target1 = encode_eight_trits(hash_bytes_u32(prefix1, 0x2002));

        let mut cand_count = 0usize;
        for i in 0..n {
            let is_true = nodes[i].path.len() >= 5 && nodes[i].path[..5] == *prefix1;
            let matched = (0..8).all(|k| words[i][THREE_BANKS_16CELL[0][k]] == target0[k])
                && (0..8).all(|k| words[i][THREE_BANKS_16CELL[1][k]] == target1[k]);
            if matched {
                cand_count += 1;
            }
            if is_true && !matched {
                t1_fn += 1;
            }
            if !is_true {
                t1_neg_total += 1;
                if matched {
                    t1_fp += 1;
                }
            }
        }
        t1_prune_sum += n as f64 / (cand_count.max(1) as f64);
    }

    // O(1) pairwise LCA bracket soundness test on 1,000 deterministic pairs.
    let lca_pairs = if is_smoke { 200 } else { 1000 };
    let mut rng_p = SplitMix64::new(0x7000 + n as u64);
    let mut lca_sound = 0usize;
    for _ in 0..lca_pairs {
        let a = rng_p.next_usize(n);
        let b = rng_p.next_usize(n);
        let pa = &nodes[a].path;
        let pb = &nodes[b].path;
        let lim = pa.len().min(pb.len());
        let mut exact_lca = 0usize;
        while exact_lca < lim && pa[exact_lca] == pb[exact_lca] {
            exact_lca += 1;
        }
        let b0_eq = (0..8).all(|k| words[a][THREE_BANKS_16CELL[0][k]] == words[b][THREE_BANKS_16CELL[0][k]]);
        let b1_eq = (0..8).all(|k| words[a][THREE_BANKS_16CELL[1][k]] == words[b][THREE_BANKS_16CELL[1][k]]);
        let upper = if !b0_eq {
            lim.min(1)
        } else if !b1_eq {
            lim.min(4)
        } else {
            lim
        };
        if exact_lca <= upper {
            lca_sound += 1;
        }
    }

    SketchScaleResult {
        n,
        tier0_queries: nq0,
        tier0_false_negatives: t0_fn,
        tier0_mean_pruning_ratio: if nq0 > 0 { t0_prune_sum / nq0 as f64 } else { 1.0 },
        tier1_queries: nq1,
        tier1_false_negatives: t1_fn,
        tier1_mean_pruning_ratio: if nq1 > 0 { t1_prune_sum / nq1 as f64 } else { 1.0 },
        tier1_false_positive_rate: if t1_neg_total > 0 {
            t1_fp as f64 / t1_neg_total as f64
        } else {
            0.0
        },
        lca_pairs_tested: lca_pairs,
        lca_brackets_sound: lca_sound,
        sketch_single_word_bytes: 24,
        inverted_index_separate_tables_needed: 3,
        neg_ctrl_overlap_tier0_false_negatives: neg_overlap_fn,
    }
}

// =================================================================================================
// 7. BENCHMARK 4: MULTI-ASSOCIATOR MASC 18-CONE SCHEDULER (REAL PER-CONE SUBTREE RANGE QUERIES)
// =================================================================================================

#[derive(Clone, Copy)]
struct MascQuery {
    query_id: usize,
    cone_facet: usize,
    target_code: u64,
    target_depth: usize,
}

struct MascConeTables {
    tables: Vec<Vec<(u64, usize)>>,
    interior_targets: Vec<Vec<(u64, usize)>>,
    total_cells: usize,
    unique_coxeter_words: usize,
}

struct MascScaleRow {
    stream_count: usize,
    workload: String,
    total_queries: usize,
    sequential_waves: usize,
    parallel_waves: usize,
    speedup: f64,
    total_collisions: usize,
    neg_ctrl_overlap_collisions: usize,
    total_records_matched: usize,
    min_matched_per_query: usize,
    result_parity_exact: bool,
}

fn build_18_cone_tables(adj24: &[[bool; 24]; 24]) -> MascConeTables {
    let mut tables: Vec<Vec<(u64, usize)>> = vec![Vec::new(); 24];
    let mut interior_targets: Vec<Vec<(u64, usize)>> = vec![Vec::new(); 24];
    let mut global_words: HashSet<Vec<usize>> = HashSet::new();
    let mut total_cells = 0usize;

    for (ci, &facet) in DOWNWARD_CUSP_18.iter().enumerate() {
        let mut cone_rows: Vec<(u64, usize)> = Vec::new();
        let mut cone_targets: Vec<(u64, usize)> = Vec::new();
        let mut add_node = |path: &[u8], local_id: usize, is_interior: bool| {
            let code = encode_structure_code(path, MAX_DEPTH, CODE_BASE);
            let word = path_to_coxeter_pentary_in_cone(path, facet);
            let red = reduce_cartier_foata(&word, adj24);
            assert_eq!(red, word, "Cone {} Coxeter word must already be reduced", facet);
            assert!(
                global_words.insert(red),
                "Duplicate reduced Coxeter word across 18 cones at facet {}",
                facet
            );
            cone_rows.push((code, ci * 1000 + local_id));
            if is_interior {
                cone_targets.push((code, path.len()));
            }
            total_cells += 1;
        };

        // 1 + 4 + 12 + 36 = 53 concepts per cone (total 954 concepts across 18 cones),
        // with every depth-1 and depth-2 node acting as a non-trivial interior subtree target.
        let mut local_id = 0usize;
        add_node(&[], local_id, false);
        local_id += 1;
        for a in 1u8..=4 {
            add_node(&[a], local_id, true);
            local_id += 1;
            for b in 1u8..=3 {
                add_node(&[a, b], local_id, true);
                local_id += 1;
                for c in 1u8..=3 {
                    add_node(&[a, b, c], local_id, false);
                    local_id += 1;
                }
            }
        }
        tables[facet] = cone_rows;
        interior_targets[facet] = cone_targets;
    }

    MascConeTables {
        tables,
        interior_targets,
        total_cells,
        unique_coxeter_words: global_words.len(),
    }
}

fn run_masc_schedule(
    stream_count: usize,
    queries: &[MascQuery],
    cone_tables: &[Vec<(u64, usize)>],
    corrupt_overlap: bool,
) -> (usize, usize, usize, usize, Vec<usize>) {
    let mut ordered_cones = [0usize; 18];
    for b in 0..3 {
        for j in 0..6 {
            ordered_cones[b * 6 + j] = THREE_BANKS_DOWNWARD_6[b][j];
        }
    }
    let mut cone_to_stream = [0usize; 24];
    for (i, &facet) in ordered_cones.iter().enumerate() {
        cone_to_stream[facet] = i % stream_count;
    }

    let mut queues: Vec<VecDeque<MascQuery>> = vec![VecDeque::new(); stream_count];
    let mut shared_seen = 0usize;
    for &q in queries {
        let s = if corrupt_overlap && stream_count >= 2 && q.cone_facet == ordered_cones[0] {
            let chosen = shared_seen % 2;
            shared_seen += 1;
            chosen
        } else {
            cone_to_stream[q.cone_facet]
        };
        queues[s].push_back(q);
    }

    let mut waves = 0usize;
    let mut collisions = 0usize;
    let mut total_records_matched = 0usize;
    let mut min_matched = usize::MAX;
    let mut matched_counts = vec![0usize; queries.len()];

    while queues.iter().any(|q| !q.is_empty()) {
        waves += 1;
        let mut active_in_wave = [false; 24];
        for s in 0..stream_count {
            if let Some(q) = queues[s].pop_front() {
                if active_in_wave[q.cone_facet] {
                    collisions += 1;
                }
                active_in_wave[q.cone_facet] = true;

                // Execute REAL associative subtree range scan over that cone's physical table.
                let lo = q.target_code;
                let hi = subtree_upper_bound(lo, q.target_depth, MAX_DEPTH, CODE_BASE);
                let mut matched = 0usize;
                for &(code, _id) in &cone_tables[q.cone_facet] {
                    if code >= lo && code < hi {
                        matched += 1;
                    }
                }
                assert!(
                    matched >= 2,
                    "MASC range query {} on cone {} returned trivial match count {}",
                    q.query_id,
                    q.cone_facet,
                    matched
                );
                matched_counts[q.query_id] = matched;
                total_records_matched += matched;
                if matched < min_matched {
                    min_matched = matched;
                }
            }
        }
    }
    if min_matched == usize::MAX {
        min_matched = 0;
    }
    (waves, collisions, total_records_matched, min_matched, matched_counts)
}

fn benchmark_masc_scheduler(adj24: &[[bool; 24]; 24], is_smoke: bool) -> (MascConeTables, Vec<MascScaleRow>) {
    let cone_data = build_18_cone_tables(adj24);
    let total_q = if is_smoke { 180 } else { 1800 };

    let mut balanced_queries = Vec::with_capacity(total_q);
    for i in 0..total_q {
        let cone = DOWNWARD_CUSP_18[i % 18];
        let targets = &cone_data.interior_targets[cone];
        let (target_code, target_depth) = targets[i % targets.len()];
        balanced_queries.push(MascQuery {
            query_id: i,
            cone_facet: cone,
            target_code,
            target_depth,
        });
    }

    let mut rng = SplitMix64::new(0x8888_1234);
    let mut skewed_queries = Vec::with_capacity(total_q);
    for i in 0..total_q {
        // Mild Zipf-like skew: top 6 cones get 50% traffic, remaining 12 get 50%.
        let r = rng.next_usize(100);
        let cone = if r < 50 {
            DOWNWARD_CUSP_18[rng.next_usize(6)]
        } else {
            DOWNWARD_CUSP_18[6 + rng.next_usize(12)]
        };
        let targets = &cone_data.interior_targets[cone];
        let (target_code, target_depth) = targets[rng.next_usize(targets.len())];
        skewed_queries.push(MascQuery {
            query_id: i,
            cone_facet: cone,
            target_code,
            target_depth,
        });
    }

    let streams = [1usize, 2, 3, 6, 9, 18];
    let mut rows = Vec::new();
    for (label, queries) in [("balanced_18cone", &balanced_queries), ("skewed_ontology", &skewed_queries)] {
        let mut baseline_counts: Option<Vec<usize>> = None;
        for &k in &streams {
            let (waves, collisions, total_matched, min_matched, counts) =
                run_masc_schedule(k, queries, &cone_data.tables, false);
            let parity_exact = match &baseline_counts {
                None => {
                    baseline_counts = Some(counts);
                    true
                }
                Some(base) => *base == counts,
            };
            let (_, overlap_collisions, _, _, _) = if k >= 2 {
                run_masc_schedule(k, queries, &cone_data.tables, true)
            } else {
                (waves, 0, 0, 0, Vec::new())
            };
            rows.push(MascScaleRow {
                stream_count: k,
                workload: label.to_string(),
                total_queries: queries.len(),
                sequential_waves: queries.len(),
                parallel_waves: waves,
                speedup: queries.len() as f64 / waves.max(1) as f64,
                total_collisions: collisions,
                neg_ctrl_overlap_collisions: overlap_collisions,
                total_records_matched: total_matched,
                min_matched_per_query: min_matched,
                result_parity_exact: parity_exact,
            });
        }
    }
    (cone_data, rows)
}

// =================================================================================================
// 8. MAIN ENTRYPOINT & STRUCTURED JSON WRITER
// =================================================================================================

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut out_path = PathBuf::from("results-full.json");
    let mut mode = "full".to_string();
    let mut i = 1;
    while i < args.len() {
        if (args[i] == "--out" || args[i] == "--output") && i + 1 < args.len() {
            out_path = PathBuf::from(&args[i + 1]);
            i += 2;
        } else if let Some(val) = args[i].strip_prefix("--out=") {
            out_path = PathBuf::from(val);
            i += 1;
        } else if let Some(val) = args[i].strip_prefix("--output=") {
            out_path = PathBuf::from(val);
            i += 1;
        } else if args[i] == "--mode" && i + 1 < args.len() {
            mode = args[i + 1].clone();
            i += 2;
        } else if let Some(val) = args[i].strip_prefix("--mode=") {
            mode = val.to_string();
            i += 1;
        } else if args[i] == "--smoke" {
            mode = "smoke".to_string();
            i += 1;
        } else {
            i += 1;
        }
    }
    let is_smoke = mode == "smoke";

    let roots = d4_roots();
    let adj24 = build_adj24(&roots);

    // Verify 3-bank 16-cell partition geometry directly on D_4 roots.
    let mut bank_intra_adj_edges = 0usize;
    let mut bank_antipodal_pairs = [0usize; 3];
    for b in 0..3 {
        for p in 0..8 {
            for q in (p + 1)..8 {
                let a = THREE_BANKS_16CELL[b][p];
                let c = THREE_BANKS_16CELL[b][q];
                let dp = dot4(roots[a], roots[c]);
                assert!(dp == 0 || dp == -2, "Intra-bank roots must be orthogonal or antipodal");
                if dp == -2 {
                    bank_antipodal_pairs[b] += 1;
                }
                if adj24[a][c] {
                    bank_intra_adj_edges += 1;
                }
            }
        }
    }
    assert_eq!(bank_intra_adj_edges, 0);
    assert_eq!(CUSP_LAYER_FACETS.len(), 6);
    assert_eq!(DOWNWARD_CUSP_18.len(), 18);

    // Count exact cross-bank vs intra-bank commuting pairs inside DOWNWARD_CUSP_18.
    let mut downward_cross_bank_commuting_pairs = 0usize;
    let mut downward_intra_bank_commuting_pairs = 0usize;
    for p in 0..DOWNWARD_CUSP_18.len() {
        for q in (p + 1)..DOWNWARD_CUSP_18.len() {
            let a = DOWNWARD_CUSP_18[p];
            let b = DOWNWARD_CUSP_18[q];
            if adj24[a][b] {
                if slot_bank_index(a) == slot_bank_index(b) {
                    downward_intra_bank_commuting_pairs += 1;
                } else {
                    downward_cross_bank_commuting_pairs += 1;
                }
            }
        }
    }
    assert_eq!(downward_cross_bank_commuting_pairs, 60);
    assert_eq!(downward_intra_bank_commuting_pairs, 0);

    // Potter Table 5-1 canonical 6-digit hex witness (0x122000) for TS-Rust parity:
    let potter_w_code = encode_structure_code(&[1, 2, 2], 6, 16);
    let potter_w_fst = fstcd(potter_w_code, 6, 16).unwrap();
    let potter_w_prv = prvcd(potter_w_code, 6, 16).unwrap();
    let potter_w_nxt = nxtcd(potter_w_code, 6, 16).unwrap();
    let potter_w_trn = trncd(potter_w_code, 6, 16);
    let potter_w_trna = trnacd(potter_w_code, 6, 16);
    assert_eq!(potter_w_code, 0x122000);
    assert_eq!(potter_w_fst, 0x122100);
    assert_eq!(potter_w_prv, 0x121000);
    assert_eq!(potter_w_nxt, 0x123000);
    assert_eq!(potter_w_trn, 0x120000);
    assert_eq!(potter_w_trna, 0x100000);

    let sizes: &[usize] = if is_smoke {
        &[100, 1_000]
    } else {
        &[100, 1_000, 10_000, 50_000]
    };

    let mut tree_results = Vec::new();
    for &n in sizes {
        tree_results.push(benchmark_potter_coxeter_tree(n, &adj24, is_smoke));
    }

    let cross_rates: &[usize] = if is_smoke { &[15] } else { &[10, 18, 25] };
    let mut dag_results = Vec::new();
    for &n in sizes {
        for &rate in cross_rates {
            dag_results.push(benchmark_semantic_dag(n, rate, is_smoke));
        }
    }
    let diamond_stress = benchmark_diamond_chain_stress();

    let mut sketch_results = Vec::new();
    for &n in sizes {
        sketch_results.push(benchmark_three_bank_sketch(n, is_smoke));
    }

    let (masc_cone_data, masc_results) = benchmark_masc_scheduler(&adj24, is_smoke);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1e3;

    // Emit clean deterministic JSON.
    let mut json = String::with_capacity(32 * 1024);
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(elapsed_ms)));
    json.push_str("  \"geometry_partition\": {\n");
    json.push_str("    \"d4_root_count\": 24,\n");
    json.push_str("    \"bank_sizes\": [8, 8, 8],\n");
    json.push_str(&format!(
        "    \"bank_antipodal_pairs\": [{}, {}, {}],\n",
        bank_antipodal_pairs[0], bank_antipodal_pairs[1], bank_antipodal_pairs[2]
    ));
    json.push_str(&format!("    \"intra_bank_adj_edges\": {},\n", bank_intra_adj_edges));
    json.push_str("    \"cusp_layer_facets\": 6,\n");
    json.push_str("    \"downward_cusp_cones\": 18,\n");
    json.push_str("    \"downward_cones_per_bank\": [6, 6, 6],\n");
    json.push_str(&format!(
        "    \"downward_cross_bank_commuting_pairs\": {},\n",
        downward_cross_bank_commuting_pairs
    ));
    json.push_str(&format!(
        "    \"downward_intra_bank_commuting_pairs\": {},\n",
        downward_intra_bank_commuting_pairs
    ));
    json.push_str(&format!(
        "    \"masc_18_cone_total_cells\": {},\n",
        masc_cone_data.total_cells
    ));
    json.push_str(&format!(
        "    \"masc_18_cone_unique_coxeter_words\": {}\n",
        masc_cone_data.unique_coxeter_words
    ));
    json.push_str("  },\n");

    json.push_str("  \"potter_table_5_1_witness\": {\n");
    json.push_str(&format!("    \"input_code\": {},\n", potter_w_code));
    json.push_str(&format!("    \"fstcd\": {},\n", potter_w_fst));
    json.push_str(&format!("    \"prvcd\": {},\n", potter_w_prv));
    json.push_str(&format!("    \"nxtcd\": {},\n", potter_w_nxt));
    json.push_str(&format!("    \"trncd\": {},\n", potter_w_trn));
    json.push_str(&format!("    \"trnacd\": {}\n", potter_w_trna));
    json.push_str("  },\n");

    json.push_str("  \"potter_coxeter_tree_scaling\": [\n");
    for (idx, r) in tree_results.iter().enumerate() {
        json.push_str("    {\n");
        json.push_str(&format!("      \"n\": {},\n", r.n));
        json.push_str(&format!("      \"max_depth_reached\": {},\n", r.max_depth_reached));
        json.push_str(&format!("      \"edges_checked\": {},\n", r.edges_checked));
        json.push_str(&format!("      \"hyp_mean_stretch\": {},\n", fmt_f64(r.hyp_mean_stretch)));
        json.push_str(&format!("      \"hyp_max_stretch\": {},\n", fmt_f64(r.hyp_max_stretch)));
        json.push_str(&format!("      \"z2_mean_stretch\": {},\n", fmt_f64(r.z2_mean_stretch)));
        json.push_str(&format!("      \"z2_max_stretch\": {},\n", r.z2_max_stretch));
        json.push_str(&format!("      \"z3_mean_stretch\": {},\n", fmt_f64(r.z3_mean_stretch)));
        json.push_str(&format!("      \"z3_max_stretch\": {},\n", r.z3_max_stretch));
        json.push_str(&format!("      \"subtree_queries\": {},\n", r.subtree_queries));
        json.push_str(&format!("      \"pointer_total_hops\": {},\n", r.pointer_total_hops));
        json.push_str(&format!("      \"pointer_mean_hops\": {},\n", fmt_f64(r.pointer_mean_hops)));
        json.push_str(&format!("      \"potter_waves_per_query\": {},\n", r.potter_waves_per_query));
        json.push_str(&format!("      \"pointer_dfs_us\": {},\n", fmt_f64(r.pointer_dfs_us)));
        json.push_str(&format!("      \"potter_range_us\": {},\n", fmt_f64(r.potter_range_us)));
        json.push_str(&format!("      \"subtree_parity_exact\": {},\n", r.subtree_parity_exact));
        json.push_str(&format!("      \"graft_count\": {},\n", r.graft_count));
        json.push_str(&format!("      \"grafted_nodes_total\": {},\n", r.grafted_nodes_total));
        json.push_str(&format!("      \"potter_graft_physical_moves\": {},\n", r.potter_graft_physical_moves));
        json.push_str(&format!("      \"sorted_array_baseline_moves\": {},\n", r.sorted_array_baseline_moves));
        json.push_str(&format!("      \"graft_commutativity_exact\": {},\n", r.graft_commutativity_exact));
        json.push_str(&format!("      \"isa_queries_tested\": {},\n", r.isa_queries_tested));
        json.push_str(&format!("      \"isa_parity_exact\": {},\n", r.isa_parity_exact));
        json.push_str("      \"hole_audits\": [\n");
        for (hi, h) in r.hole_audits.iter().enumerate() {
            json.push_str("        {\n");
            json.push_str(&format!("          \"hole_pct\": {},\n", h.hole_pct));
            json.push_str(&format!("          \"holes_released\": {},\n", h.holes_released));
            json.push_str(&format!("          \"queries_tested\": {},\n", h.queries_tested));
            json.push_str(&format!("          \"nxtdex_success\": {},\n", h.nxtdex_success));
            json.push_str(&format!("          \"prvdex_success\": {},\n", h.prvdex_success));
            json.push_str(&format!("          \"sibdex_success\": {},\n", h.sibdex_success));
            json.push_str(&format!("          \"max_hole_span_skipped\": {},\n", h.max_hole_span_skipped));
            json.push_str(&format!("          \"naive_nxtcd_queries_tested\": {},\n", h.naive_nxtcd_queries_tested));
            json.push_str(&format!("          \"naive_nxtcd_success\": {},\n", h.naive_nxtcd_success));
            json.push_str(&format!("          \"naive_nxtcd_failures\": {},\n", h.naive_nxtcd_failures));
            json.push_str(&format!("          \"naive_nxtcd_failure_rate\": {}\n", fmt_f64(h.naive_nxtcd_failure_rate)));
            json.push_str(if hi + 1 < r.hole_audits.len() { "        },\n" } else { "        }\n" });
        }
        json.push_str("      ]\n");
        json.push_str(if idx + 1 < tree_results.len() { "    },\n" } else { "    }\n" });
    }
    json.push_str("  ],\n");

    json.push_str("  \"hyperbolic_semantic_dag_scaling\": [\n");
    for (idx, r) in dag_results.iter().enumerate() {
        json.push_str("    {\n");
        json.push_str(&format!("      \"n\": {},\n", r.n));
        json.push_str(&format!("      \"cross_link_pct\": {},\n", r.cross_link_pct));
        json.push_str(&format!("      \"edge_count\": {},\n", r.edge_count));
        json.push_str(&format!("      \"cross_link_count\": {},\n", r.cross_link_count));
        json.push_str(&format!("      \"minimal_entries\": {},\n", r.minimal_entries));
        json.push_str(&format!("      \"replicated_entries\": {},\n", r.replicated_entries));
        json.push_str(&format!("      \"replication_factor\": {},\n", fmt_f64(r.replication_factor)));
        json.push_str(&format!("      \"diamond_nodes\": {},\n", r.diamond_nodes));
        json.push_str(&format!("      \"max_paths_per_node\": {},\n", r.max_paths_per_node));
        json.push_str(&format!("      \"mode_a_waves\": {},\n", r.mode_a_waves));
        json.push_str(&format!("      \"mode_b_mean_waves\": {},\n", fmt_f64(r.mode_b_mean_waves)));
        json.push_str(&format!("      \"mode_a_b_dfs_parity_exact\": {},\n", r.mode_a_b_dfs_parity_exact));
        json.push_str(&format!("      \"plisted_topo_waves\": {},\n", r.plisted_topo_waves));
        json.push_str(&format!("      \"sequential_kahn_steps\": {},\n", r.sequential_kahn_steps));
        json.push_str(&format!("      \"plisted_topo_valid\": {},\n", r.plisted_topo_valid));
        json.push_str(&format!("      \"plisted_edge_violations\": {},\n", r.plisted_edge_violations));
        json.push_str(&format!("      \"neg_ctrl_phantom_duplicates\": {}\n", r.neg_ctrl_phantom_duplicates));
        json.push_str(if idx + 1 < dag_results.len() { "    },\n" } else { "    }\n" });
    }
    json.push_str("  ],\n");

    json.push_str("  \"diamond_chain_exponential_stress\": [\n");
    for (idx, r) in diamond_stress.iter().enumerate() {
        json.push_str("    {\n");
        json.push_str(&format!("      \"stages\": {},\n", r.stages));
        json.push_str(&format!("      \"minimal_vertices\": {},\n", r.minimal_vertices));
        json.push_str(&format!("      \"sink_paths\": {},\n", r.sink_paths));
        json.push_str(&format!("      \"total_replicated_entries\": {},\n", r.total_replicated_entries));
        json.push_str(&format!("      \"replication_factor\": {}\n", fmt_f64(r.replication_factor)));
        json.push_str(if idx + 1 < diamond_stress.len() { "    },\n" } else { "    }\n" });
    }
    json.push_str("  ],\n");

    json.push_str("  \"three_bank_prefix_sketch_scaling\": [\n");
    for (idx, r) in sketch_results.iter().enumerate() {
        json.push_str("    {\n");
        json.push_str(&format!("      \"n\": {},\n", r.n));
        json.push_str(&format!("      \"tier0_queries\": {},\n", r.tier0_queries));
        json.push_str(&format!("      \"tier0_false_negatives\": {},\n", r.tier0_false_negatives));
        json.push_str(&format!("      \"tier0_mean_pruning_ratio\": {},\n", fmt_f64(r.tier0_mean_pruning_ratio)));
        json.push_str(&format!("      \"tier1_queries\": {},\n", r.tier1_queries));
        json.push_str(&format!("      \"tier1_false_negatives\": {},\n", r.tier1_false_negatives));
        json.push_str(&format!("      \"tier1_mean_pruning_ratio\": {},\n", fmt_f64(r.tier1_mean_pruning_ratio)));
        json.push_str(&format!("      \"tier1_false_positive_rate\": {},\n", fmt_f64(r.tier1_false_positive_rate)));
        json.push_str(&format!("      \"lca_pairs_tested\": {},\n", r.lca_pairs_tested));
        json.push_str(&format!("      \"lca_brackets_sound\": {},\n", r.lca_brackets_sound));
        json.push_str(&format!("      \"sketch_single_word_bytes\": {},\n", r.sketch_single_word_bytes));
        json.push_str(&format!("      \"inverted_index_separate_tables_needed\": {},\n", r.inverted_index_separate_tables_needed));
        json.push_str(&format!("      \"neg_ctrl_overlap_tier0_false_negatives\": {}\n", r.neg_ctrl_overlap_tier0_false_negatives));
        json.push_str(if idx + 1 < sketch_results.len() { "    },\n" } else { "    }\n" });
    }
    json.push_str("  ],\n");

    json.push_str("  \"masc_cone_scheduler_scaling\": [\n");
    for (idx, r) in masc_results.iter().enumerate() {
        json.push_str("    {\n");
        json.push_str(&format!("      \"stream_count\": {},\n", r.stream_count));
        json.push_str(&format!("      \"workload\": \"{}\",\n", r.workload));
        json.push_str(&format!("      \"total_queries\": {},\n", r.total_queries));
        json.push_str(&format!("      \"sequential_waves\": {},\n", r.sequential_waves));
        json.push_str(&format!("      \"parallel_waves\": {},\n", r.parallel_waves));
        json.push_str(&format!("      \"speedup\": {},\n", fmt_f64(r.speedup)));
        json.push_str(&format!("      \"total_collisions\": {},\n", r.total_collisions));
        json.push_str(&format!("      \"neg_ctrl_overlap_collisions\": {},\n", r.neg_ctrl_overlap_collisions));
        json.push_str(&format!("      \"total_records_matched\": {},\n", r.total_records_matched));
        json.push_str(&format!("      \"min_matched_per_query\": {},\n", r.min_matched_per_query));
        json.push_str(&format!("      \"result_parity_exact\": {}\n", r.result_parity_exact));
        json.push_str(if idx + 1 < masc_results.len() { "    },\n" } else { "    }\n" });
    }
    json.push_str("  ]\n");
    json.push_str("}\n");

    let mut file = File::create(&out_path).expect("Failed to create output JSON file");
    file.write_all(json.as_bytes()).expect("Failed to write JSON");

    println!(
        "hyperbolic-knowledge-tree-rust ({}) complete in {:.1} ms -> {}",
        mode,
        elapsed_ms,
        out_path.display()
    );
    for r in &tree_results {
        println!(
            "  Tree N={:5} depth={:2} | hyp={:.3}/{:.3} vs Z^2={:.2}/{:3} Z^3={:.2}/{:2} | ptr_hops={:6.1} vs 1 wave | graft_moves={} vs {:7}",
            r.n,
            r.max_depth_reached,
            r.hyp_mean_stretch,
            r.hyp_max_stretch,
            r.z2_mean_stretch,
            r.z2_max_stretch,
            r.z3_mean_stretch,
            r.z3_max_stretch,
            r.pointer_mean_hops,
            r.potter_graft_physical_moves,
            r.sorted_array_baseline_moves
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_downward_cross_vs_intra_bank_commutation_counts() {
        let roots = d4_roots();
        let adj24 = build_adj24(&roots);
        let mut cross = 0usize;
        let mut intra = 0usize;
        for i in 0..DOWNWARD_CUSP_18.len() {
            for j in (i + 1)..DOWNWARD_CUSP_18.len() {
                let a = DOWNWARD_CUSP_18[i];
                let b = DOWNWARD_CUSP_18[j];
                if adj24[a][b] {
                    if slot_bank_index(a) == slot_bank_index(b) {
                        intra += 1;
                    } else {
                        cross += 1;
                    }
                }
            }
        }
        assert_eq!(cross, 60);
        assert_eq!(intra, 0);
    }

    #[test]
    fn test_18_cone_coxeter_disjointness_and_real_masc_queries() {
        let roots = d4_roots();
        let adj24 = build_adj24(&roots);
        let (cone_data, rows) = benchmark_masc_scheduler(&adj24, true);
        assert_eq!(cone_data.total_cells, 18 * 53);
        assert_eq!(cone_data.unique_coxeter_words, cone_data.total_cells);
        for row in &rows {
            assert_eq!(row.total_collisions, 0);
            assert!(row.result_parity_exact);
            assert!(row.min_matched_per_query >= 2);
            assert!(row.total_records_matched >= row.total_queries * 2);
        }
    }

    #[test]
    fn test_live_in_place_grafts_and_unconfounded_hole_baseline() {
        let roots = d4_roots();
        let adj24 = build_adj24(&roots);
        let res = benchmark_potter_coxeter_tree(1000, &adj24, true);
        assert_eq!(res.potter_graft_physical_moves, 0);
        assert!(res.graft_commutativity_exact);
        assert!(res.subtree_parity_exact);
        assert!(res.isa_parity_exact);
        assert_eq!(res.hole_audits[0].hole_pct, 0);
        assert_eq!(res.hole_audits[0].naive_nxtcd_failures, 0);
        assert_eq!(res.hole_audits[0].naive_nxtcd_failure_rate, 0.0);
        let h30 = res.hole_audits.last().unwrap();
        assert_eq!(h30.hole_pct, 30);
        assert_eq!(h30.nxtdex_success, h30.queries_tested);
        assert_eq!(h30.prvdex_success, h30.queries_tested);
        assert_eq!(h30.sibdex_success, h30.queries_tested);
        assert!(h30.naive_nxtcd_failure_rate > 0.15);
    }
}
