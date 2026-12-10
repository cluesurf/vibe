#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{BTreeMap, BTreeSet, HashMap, VecDeque};
use std::time::Instant;

// =================================================================================================
// 1. D4 ROOTS & RIGHT-ANGLED COXETER GROUP W({3,4,3,4}) EXACT WORD ARITHMETIC
// =================================================================================================

const ROOTS24: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

struct CoxeterTables {
    comm: [u32; 24],
    ridge_list: [[u8; 8]; 24],
}

impl CoxeterTables {
    fn new() -> Self {
        let mut comm = [0u32; 24];
        let mut ridge_list = [[0u8; 8]; 24];
        for a in 0..24 {
            let mut idx = 0usize;
            for b in 0..24 {
                let d = ROOTS24[a][0] * ROOTS24[b][0]
                    + ROOTS24[a][1] * ROOTS24[b][1]
                    + ROOTS24[a][2] * ROOTS24[b][2]
                    + ROOTS24[a][3] * ROOTS24[b][3];
                if d == 1 {
                    comm[a] |= 1u32 << b;
                    ridge_list[a][idx] = b as u8;
                    idx += 1;
                }
            }
            assert_eq!(idx, 8);
        }
        Self { comm, ridge_list }
    }
}

/// Exact canonical shortlex normal form of an element of W({3,4,3,4}) up to length 12.
#[derive(Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Debug)]
struct RacgWord {
    len: u8,
    letters: [u8; 12],
}

impl RacgWord {
    const ID: Self = Self { len: 0, letters: [0; 12] };

    /// Multiply on the right by generator `a`, maintaining exact shortlex canonical form!
    /// By Tits' deletion condition for RACGs:
    /// - If `a` can slide left past a suffix of commuting letters to cancel an existing `a`, delete it.
    /// - Otherwise, insert `a` as far left as possible among commuting letters so the result stays shortlex minimal.
    #[inline]
    fn mul_gen(&self, a: u8, tab: &CoxeterTables) -> Self {
        let l = self.len as usize;
        let comm_a = tab.comm[a as usize];
        // Scan right-to-left while letters commute with `a` (or equal `a`)
        let mut pos = l;
        while pos > 0 {
            let prev = self.letters[pos - 1];
            if prev == a {
                // Cancel prev! Since removing a letter from a shortlex-minimal RACG word
                // can expose a bubble-left opportunity for letters to the right of `pos-1`,
                // re-canonicalize the suffix (len <= 11, super fast).
                let mut res = Self::ID;
                for i in 0..(pos - 1) {
                    res.letters[i] = self.letters[i];
                }
                res.len = (pos - 1) as u8;
                for i in pos..l {
                    res = res.mul_gen_no_cancel(self.letters[i], tab);
                }
                return res;
            }
            if ((comm_a >> prev) & 1) == 0 {
                break;
            }
            pos -= 1;
        }
        self.mul_gen_no_cancel(a, tab)
    }

    #[inline]
    fn mul_gen_no_cancel(&self, a: u8, tab: &CoxeterTables) -> Self {
        let l = self.len as usize;
        let comm_a = tab.comm[a as usize];
        // Find leftmost position where `a` can be inserted such that all letters to its right commute with `a`,
        // keeping shortlex order: place `a` at the earliest index `best` where it is smaller than `letters[best]`
        // and commutes with everything from `best..l`.
        let mut ins = l;
        let mut p = l;
        while p > 0 {
            let prev = self.letters[p - 1];
            if ((comm_a >> prev) & 1) == 0 {
                break;
            }
            if a < prev {
                ins = p - 1;
            }
            p -= 1;
        }
        let mut out = *self;
        for i in (ins..l).rev() {
            out.letters[i + 1] = out.letters[i];
        }
        out.letters[ins] = a;
        out.len = (l + 1) as u8;
        out
    }

    #[inline]
    fn inv(&self, tab: &CoxeterTables) -> Self {
        let mut out = Self::ID;
        for i in (0..(self.len as usize)).rev() {
            out = out.mul_gen(self.letters[i], tab);
        }
        out
    }

    #[inline]
    fn mul(&self, other: &Self, tab: &CoxeterTables) -> Self {
        let mut out = *self;
        for i in 0..(other.len as usize) {
            out = out.mul_gen(other.letters[i], tab);
        }
        out
    }

    /// Return all generators `a` such that `|self * a| = |self| - 1` (size <= 3 in W({3,4,3,4})).
    #[inline]
    fn right_descents(&self, tab: &CoxeterTables) -> ([u8; 4], usize) {
        let mut out = [0u8; 4];
        let mut cnt = 0usize;
        let l = self.len as usize;
        let mut blocked = 0u32;
        for i in (0..l).rev() {
            let g = self.letters[i];
            if ((blocked >> g) & 1) == 0 {
                out[cnt] = g;
                cnt += 1;
            }
            // Any earlier letter that does NOT commute with `g` cannot pass `g` to the right
            blocked |= !tab.comm[g as usize];
        }
        (out, cnt)
    }

    /// Return common neighbors of `u` and `v` in W({3,4,3,4}) (0, 1, or 2 elements).
    #[inline]
    fn common_neighbors(u: &Self, v: &Self, tab: &CoxeterTables) -> ([Self; 2], usize) {
        let diff = u.inv(tab).mul(v, tab);
        if diff.len != 2 {
            return ([Self::ID; 2], 0);
        }
        let a = diff.letters[0];
        let b = diff.letters[1];
        if ((tab.comm[a as usize] >> b) & 1) != 0 {
            ([u.mul_gen(a, tab), u.mul_gen(b, tab)], 2)
        } else {
            ([u.mul_gen(a, tab), Self::ID], 1)
        }
    }
}

// =================================================================================================
// 2. EXHAUSTIVE GENERATION OF 2-CONNECTED BIPARTITE K_{2,3}-FREE GRAPHS (m <= 12)
// =================================================================================================

#[derive(Clone, Debug)]
struct StarGraph {
    n: usize,
    m: usize,
    adj: [u16; 12],
    edges: Vec<(usize, usize)>,
    aut_size: u64,
    canon_key: Vec<u16>,
    // Proper 2-connected subgraphs (index, multiplicity) for Mobius inversion
    sub_stars: Vec<(usize, u64)>,
}

fn is_biconnected(n: usize, adj: &[u16; 12]) -> bool {
    if n < 3 {
        return false;
    }
    for skip in 0..n {
        let start = if skip == 0 { 1 } else { 0 };
        let mut vis = (1u16 << start) | (1u16 << skip);
        let mut stack = 1u16 << start;
        while stack != 0 {
            let u = stack.trailing_zeros() as usize;
            stack &= stack - 1;
            let nxt = adj[u] & !vis;
            vis |= nxt;
            stack |= nxt;
        }
        if vis.count_ones() as usize != n {
            return false;
        }
    }
    true
}

fn has_k23(n: usize, adj: &[u16; 12]) -> bool {
    for u in 0..n {
        for v in (u + 1)..n {
            if (adj[u] & adj[v]).count_ones() >= 3 {
                return true;
            }
        }
    }
    false
}

/// Exact canonical adjacency vector and automorphism count via partition refinement + backtracking.
fn canonicalize_and_aut(n: usize, adj: &[u16; 12]) -> (Vec<u16>, u64) {
    // Compute WL-like vertex signature: (deg, sorted neighbor degs, 2-hop deg sum)
    let mut sig = [(0u32, 0u64); 12];
    let mut deg = [0u32; 12];
    for u in 0..n {
        deg[u] = adj[u].count_ones();
    }
    for u in 0..n {
        let mut d2 = 0u64;
        let mut nb_degs = [0u8; 12];
        let mut k = 0usize;
        let mut mask = adj[u];
        while mask != 0 {
            let v = mask.trailing_zeros() as usize;
            mask &= mask - 1;
            nb_degs[k] = deg[v] as u8;
            k += 1;
            d2 += (adj[v].count_ones() as u64) * 17;
        }
        nb_degs[..k].sort_unstable();
        let mut h = d2;
        for &x in &nb_degs[..k] {
            h = h.wrapping_mul(31).wrapping_add(x as u64);
        }
        sig[u] = (deg[u], h);
    }
    // Group vertices by signature (sorted ascending)
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&u| sig[u]);
    let mut classes: Vec<Vec<usize>> = Vec::new();
    for u in order {
        if let Some(last) = classes.last_mut() {
            if sig[last[0]] == sig[u] {
                last.push(u);
                continue;
            }
        }
        classes.push(vec![u]);
    }
    // Backtrack over permutations respecting classes to find lex-max upper-triangular adjacency
    let mut best: Vec<u16> = Vec::new();
    let mut aut_cnt = 0u64;
    let mut perm = [0usize; 12];
    let mut used = 0u16;

    fn dfs(
        pos: usize,
        n: usize,
        adj: &[u16; 12],
        classes: &[Vec<usize>],
        c_idx: usize,
        c_rem: usize,
        perm: &mut [usize; 12],
        used: &mut u16,
        cur_rows: &mut [u16; 12],
        best: &mut Vec<u16>,
        aut_cnt: &mut u64,
    ) {
        if pos == n {
            let cand = cur_rows[..n].to_vec();
            if best.is_empty() || cand > *best {
                *best = cand;
                *aut_cnt = 1;
            } else if cand == *best {
                *aut_cnt += 1;
            }
            return;
        }
        let (nc_idx, nc_rem) = if c_rem == 1 {
            (c_idx + 1, if c_idx + 1 < classes.len() { classes[c_idx + 1].len() } else { 0 })
        } else {
            (c_idx, c_rem - 1)
        };
        for &v in &classes[c_idx] {
            if (*used & (1u16 << v)) != 0 {
                continue;
            }
            let mut row = 0u16;
            for j in 0..pos {
                if (adj[v] & (1u16 << perm[j])) != 0 {
                    row |= 1u16 << (11 - j);
                }
            }
            // Prune if strictly worse than best on prefix
            if !best.is_empty() {
                let mut cmp = std::cmp::Ordering::Equal;
                for j in 0..pos {
                    cmp = cur_rows[j].cmp(&best[j]);
                    if cmp != std::cmp::Ordering::Equal {
                        break;
                    }
                }
                if cmp == std::cmp::Ordering::Equal && row < best[pos] {
                    continue;
                }
                if cmp == std::cmp::Ordering::Less {
                    continue;
                }
            }
            perm[pos] = v;
            cur_rows[pos] = row;
            *used |= 1u16 << v;
            dfs(pos + 1, n, adj, classes, nc_idx, nc_rem, perm, used, cur_rows, best, aut_cnt);
            *used &= !(1u16 << v);
        }
    }

    let mut cur_rows = [0u16; 12];
    dfs(
        0,
        n,
        adj,
        &classes,
        0,
        classes[0].len(),
        &mut perm,
        &mut used,
        &mut cur_rows,
        &mut best,
        &mut aut_cnt,
    );
    (best, aut_cnt)
}

fn generate_all_stars(max_edges: usize) -> Vec<StarGraph> {
    let mut map: BTreeMap<Vec<u16>, usize> = BTreeMap::new();
    let mut stars: Vec<StarGraph> = Vec::new();
    let mut queue: VecDeque<usize> = VecDeque::new();

    let mut try_add = |n: usize, adj: [u16; 12], map: &mut BTreeMap<Vec<u16>, usize>, stars: &mut Vec<StarGraph>, queue: &mut VecDeque<usize>| {
        let m = (0..n).map(|u| adj[u].count_ones() as usize).sum::<usize>() / 2;
        if m > max_edges || has_k23(n, &adj) || !is_biconnected(n, &adj) {
            return;
        }
        let (canon_key, aut_size) = canonicalize_and_aut(n, &adj);
        if !map.contains_key(&canon_key) {
            let mut edges = Vec::with_capacity(m);
            for u in 0..n {
                for v in (u + 1)..n {
                    if (adj[u] & (1u16 << v)) != 0 {
                        edges.push((u, v));
                    }
                }
            }
            let id = stars.len();
            map.insert(canon_key.clone(), id);
            stars.push(StarGraph {
                n,
                m,
                adj,
                edges,
                aut_size,
                canon_key,
                sub_stars: Vec::new(),
            });
            queue.push_back(id);
        }
    };

    // Seed even cycles C_4, C_6, C_8, C_10, C_12
    for len in (4..=max_edges).step_by(2) {
        let mut adj = [0u16; 12];
        for i in 0..len {
            let j = (i + 1) % len;
            adj[i] |= 1u16 << j;
            adj[j] |= 1u16 << i;
        }
        try_add(len, adj, &mut map, &mut stars, &mut queue);
    }

    // Whitney ear decomposition preserving bipartiteness and K_{2,3}-freeness
    while let Some(id) = queue.pop_front() {
        let n = stars[id].n;
        let m = stars[id].m;
        let adj = stars[id].adj;
        if m >= max_edges {
            continue;
        }
        // Compute 2-coloring
        let mut color = [2u8; 12];
        let mut q = VecDeque::new();
        color[0] = 0;
        q.push_back(0usize);
        while let Some(u) = q.pop_front() {
            for v in 0..n {
                if (adj[u] & (1u16 << v)) != 0 && color[v] == 2 {
                    color[v] = color[u] ^ 1;
                    q.push_back(v);
                }
            }
        }
        let rem = max_edges - m;
        for u in 0..n {
            for v in (u + 1)..n {
                let same_col = color[u] == color[v];
                let min_k = if same_col { 2 } else { 1 };
                for k in (min_k..=rem).step_by(2) {
                    if k == 1 && (adj[u] & (1u16 << v)) != 0 {
                        continue;
                    }
                    let new_n = n + (k - 1);
                    if new_n > max_edges {
                        continue;
                    }
                    let mut nadj = adj;
                    if k == 1 {
                        nadj[u] |= 1u16 << v;
                        nadj[v] |= 1u16 << u;
                    } else {
                        let first = n;
                        nadj[u] |= 1u16 << first;
                        nadj[first] |= 1u16 << u;
                        for step in 0..(k - 2) {
                            let a = n + step;
                            let b = n + step + 1;
                            nadj[a] |= 1u16 << b;
                            nadj[b] |= 1u16 << a;
                        }
                        let last = n + k - 2;
                        nadj[last] |= 1u16 << v;
                        nadj[v] |= 1u16 << last;
                    }
                    try_add(new_n, nadj, &mut map, &mut stars, &mut queue);
                }
            }
        }
    }

    // Sort by (m, n, canon_key) so every proper subgraph appears strictly earlier
    stars.sort_by(|a, b| a.m.cmp(&b.m).then(a.n.cmp(&b.n)).then(a.canon_key.cmp(&b.canon_key)));
    map.clear();
    for (i, s) in stars.iter().enumerate() {
        map.insert(s.canon_key.clone(), i);
    }

    // Compute exact proper 2-connected subgraphs of each star by iterating over all 2^m - 1 proper edge subsets
    for i in 0..stars.len() {
        let m = stars[i].m;
        let edges = stars[i].edges.clone();
        let mut counts: BTreeMap<usize, u64> = BTreeMap::new();
        for mask in 1usize..((1usize << m) - 1) {
            let pop = mask.count_ones() as usize;
            if pop < 4 {
                continue;
            }
            let mut sub_adj = [0u16; 12];
            let mut active = 0u16;
            for (ei, &(u, v)) in edges.iter().enumerate() {
                if ((mask >> ei) & 1) != 0 {
                    sub_adj[u] |= 1u16 << v;
                    sub_adj[v] |= 1u16 << u;
                    active |= (1u16 << u) | (1u16 << v);
                }
            }
            // Quick min-deg >= 2 check
            let mut ok = true;
            let mut verts = [0usize; 12];
            let mut vn = 0usize;
            for u in 0..12 {
                if ((active >> u) & 1) != 0 {
                    if sub_adj[u].count_ones() < 2 {
                        ok = false;
                        break;
                    }
                    verts[vn] = u;
                    vn += 1;
                }
            }
            if !ok {
                continue;
            }
            // Relabel active vertices to 0..vn
            let mut comp_adj = [0u16; 12];
            let mut idx_of = [0usize; 12];
            for (ni, &ov) in verts[..vn].iter().enumerate() {
                idx_of[ov] = ni;
            }
            for (ei, &(u, v)) in edges.iter().enumerate() {
                if ((mask >> ei) & 1) != 0 {
                    let a = idx_of[u];
                    let b = idx_of[v];
                    comp_adj[a] |= 1u16 << b;
                    comp_adj[b] |= 1u16 << a;
                }
            }
            if !is_biconnected(vn, &comp_adj) {
                continue;
            }
            let (ck, _) = canonicalize_and_aut(vn, &comp_adj);
            if let Some(&sid) = map.get(&ck) {
                *counts.entry(sid).or_insert(0) += 1;
            } else {
                panic!("missing proper 2-connected subgraph!");
            }
        }
        stars[i].sub_stars = counts.into_iter().collect();
    }

    stars
}

// =================================================================================================
// 3. EXACT INTEGER POWER SERIES ARITHMETIC (TRUNCATED AT ORDER 12)
// =================================================================================================

const ORD: usize = 12;
type Poly = [i128; ORD + 1];

fn poly_zero() -> Poly {
    [0; ORD + 1]
}

fn poly_add(a: &Poly, b: &Poly) -> Poly {
    let mut c = [0i128; ORD + 1];
    for i in 0..=ORD {
        c[i] = a[i] + b[i];
    }
    c
}

fn poly_sub(a: &Poly, b: &Poly) -> Poly {
    let mut c = [0i128; ORD + 1];
    for i in 0..=ORD {
        c[i] = a[i] - b[i];
    }
    c
}

fn poly_mul(a: &Poly, b: &Poly) -> Poly {
    let mut c = [0i128; ORD + 1];
    for i in 0..=ORD {
        if a[i] == 0 {
            continue;
        }
        for j in 0..=(ORD - i) {
            c[i + j] += a[i] * b[j];
        }
    }
    c
}

/// Exact division a / b where b[0] == 1.
fn poly_div_unit(a: &Poly, b: &Poly) -> Poly {
    debug_assert_eq!(b[0], 1);
    let mut q = [0i128; ORD + 1];
    for k in 0..=ORD {
        let mut s = a[k];
        for j in 1..=k {
            s -= q[k - j] * b[j];
        }
        q[k] = s;
    }
    q
}

/// Exact division a / b for degree <= 24 where b[0] == 1 (for spin-glass v -> w = v^2).
fn poly24_div_unit(a: &[i128; 25], b: &[i128; 25]) -> [i128; 25] {
    debug_assert_eq!(b[0], 1);
    let mut q = [0i128; 25];
    for k in 0..=24 {
        let mut s = a[k];
        for j in 1..=k {
            s -= q[k - j] * b[j];
        }
        q[k] = s;
    }
    q
}

/// Compute 1^T C^{-1} 1 - n - 2*m*(-x/(1+x)) where C = I + A (A[0] = 0).
/// Actually returns psi(Gamma) = 1^T C^{-1} 1 - n - m * (-2 x / (1 + x)).
fn star_raw_inv_chi(n: usize, m: usize, c_mat: &[[Poly; 12]; 12]) -> Poly {
    // Invert C = I + A via row-sum iteration: solve C * y = 1 where y = sum_{k>=0} (-A)^k 1
    // Wait: C * y = 1 <=> y = 1 - A * y!
    // In formal power series: y_i[0] = 1, y_i[k] = - sum_j sum_{t=1}^k A_{ij}[t] * y_j[k - t]!
    // That computes y = C^{-1} 1 in O(n^2 * ORD^2) operations!
    let mut y = [[0i128; ORD + 1]; 12];
    for i in 0..n {
        y[i][0] = 1;
    }
    for k in 1..=ORD {
        for i in 0..n {
            let mut s = 0i128;
            for j in 0..n {
                for t in 1..=k {
                    let a_ij_t = c_mat[i][j][t];
                    if a_ij_t != 0 {
                        s -= a_ij_t * y[j][k - t];
                    }
                }
            }
            y[i][k] = s;
        }
    }
    let mut total = [0i128; ORD + 1];
    for k in 0..=ORD {
        let mut s = 0i128;
        for i in 0..n {
            s += y[i][k];
        }
        total[k] = s;
    }
    // Subtract n (single vertices) and m * (-2 x / (1 + x)) (single edges)
    total[0] -= n as i128;
    for k in 1..=ORD {
        let edge_term = if k % 2 == 1 { -2i128 } else { 2i128 };
        total[k] -= (m as i128) * edge_term;
    }
    total
}

/// Exact scaled logarithm: returns 27720 * ln(1 + p) where p[0] == 0.
const LCM12: i128 = 27720;
fn poly_log_scaled(p: &Poly) -> Poly {
    debug_assert_eq!(p[0], 0);
    let mut out = [0i128; ORD + 1];
    let mut pow = *p;
    for k in 1..=ORD {
        let coeff = if k % 2 == 1 { LCM12 / (k as i128) } else { -(LCM12 / (k as i128)) };
        for i in 0..=ORD {
            out[i] += coeff * pow[i];
        }
        if k < ORD {
            pow = poly_mul(&pow, p);
        }
    }
    out
}

struct StarWeights {
    phi_ising_inv_chi: Poly,
    phi_ising_lnz_scaled: Poly,
    phi_potts3_inv_chi: Poly,
    phi_potts3_lnz_scaled: Poly,
    phi_sg_inv_chi: Poly,
}

fn compute_all_star_weights(stars: &[StarGraph]) -> Vec<StarWeights> {
    let mut out: Vec<StarWeights> = Vec::with_capacity(stars.len());

    for g in stars {
        let n = g.n;
        let m = g.m;
        // Build spanning tree + fundamental cycles
        let mut parent = [usize::MAX; 12];
        let mut parent_edge = [usize::MAX; 12];
        let mut depth = [0usize; 12];
        let mut in_tree = [false; 12];
        let mut q = VecDeque::new();
        in_tree[0] = true;
        q.push_back(0usize);
        let mut tree_edge = vec![false; m];
        while let Some(u) = q.pop_front() {
            for (ei, &(a, b)) in g.edges.iter().enumerate() {
                let v = if a == u { b } else if b == u { a } else { continue };
                if !in_tree[v] {
                    in_tree[v] = true;
                    parent[v] = u;
                    parent_edge[v] = ei;
                    depth[v] = depth[u] + 1;
                    tree_edge[ei] = true;
                    q.push_back(v);
                }
            }
        }
        // Oriented fundamental cycles: for each chord (a, b), path from a to b in tree + chord
        // Store both bitmask (for Z_2) and signed edge vector (for Z_3)
        let mut chords: Vec<usize> = Vec::new();
        for ei in 0..m {
            if !tree_edge[ei] {
                chords.push(ei);
            }
        }
        let nullity = chords.len();
        assert_eq!(nullity, m - n + 1);
        assert!(nullity <= 5);

        // Tree path from u to v as oriented edge values in {-1, 0, +1} (relative to edge (a, b) oriented a -> b)
        let tree_path_signed = |mut u: usize, mut v: usize| -> [i8; 12] {
            let mut vec = [0i8; 12];
            while depth[u] > depth[v] {
                let p = parent[u];
                let ei = parent_edge[u];
                let (a, _b) = g.edges[ei];
                vec[ei] = if a == u { 1 } else { -1 };
                u = p;
            }
            while depth[v] > depth[u] {
                let p = parent[v];
                let ei = parent_edge[v];
                let (a, _b) = g.edges[ei];
                vec[ei] = if a == p { 1 } else { -1 };
                v = p;
            }
            while u != v {
                let pu = parent[u];
                let eiu = parent_edge[u];
                let (au, _) = g.edges[eiu];
                vec[eiu] = if au == u { 1 } else { -1 };
                u = pu;
                let pv = parent[v];
                let eiv = parent_edge[v];
                let (av, _) = g.edges[eiv];
                vec[eiv] = if av == pv { 1 } else { -1 };
                v = pv;
            }
            vec
        };

        let mut basis_z2: Vec<u16> = Vec::with_capacity(nullity);
        let mut basis_z3: Vec<[u8; 12]> = Vec::with_capacity(nullity);
        for &ce in &chords {
            let (a, b) = g.edges[ce];
            let mut p = tree_path_signed(b, a); // path from b to a, plus edge a->b closes cycle
            p[ce] = 1;
            let mut mask = 0u16;
            let mut z3 = [0u8; 12];
            for ei in 0..m {
                if p[ei] != 0 {
                    mask |= 1u16 << ei;
                    z3[ei] = if p[ei] > 0 { 1 } else { 2 };
                }
            }
            basis_z2.push(mask);
            basis_z3.push(z3);
        }

        // Enumerate all 2^nullity Z_2 cycles
        let n_z2 = 1usize << nullity;
        let mut cycles_z2 = Vec::with_capacity(n_z2);
        for cm in 0..n_z2 {
            let mut mask = 0u16;
            for b in 0..nullity {
                if ((cm >> b) & 1) != 0 {
                    mask ^= basis_z2[b];
                }
            }
            cycles_z2.push(mask);
        }

        // --- ISING ---
        let mut d_ising = poly_zero();
        for &c in &cycles_z2 {
            let w = c.count_ones() as usize;
            if w <= ORD {
                d_ising[w] += 1;
            }
        }
        let mut d_ising_p = d_ising;
        d_ising_p[0] = 0;
        let raw_ising_lnz = poly_log_scaled(&d_ising_p);

        let mut c_ising = [[poly_zero(); 12]; 12];
        for i in 0..n {
            c_ising[i][i][0] = 1;
            for j in (i + 1)..n {
                let p_s = tree_path_signed(i, j);
                let mut p_mask = 0u16;
                for ei in 0..m {
                    if p_s[ei] != 0 {
                        p_mask |= 1u16 << ei;
                    }
                }
                let mut num = poly_zero();
                for &c in &cycles_z2 {
                    let w = (p_mask ^ c).count_ones() as usize;
                    if w <= ORD {
                        num[w] += 1;
                    }
                }
                let qij = poly_div_unit(&num, &d_ising);
                c_ising[i][j] = qij;
                c_ising[j][i] = qij;
            }
        }
        let raw_ising_inv_chi = star_raw_inv_chi(n, m, &c_ising);

        // --- SPIN GLASS (exact over all 2^nullity frustration patterns, order w^12 = v^24) ---
        // Wait: for gauge pattern tau in 0..2^nullity, chord b has sign (-1)^{tau_b}, tree edges have sign +1.
        // The sign of a cycle `cm` (which uses chords specified by bits of `cm`) is (-1)^{popcount(tau & cm)}.
        // The sign of `p_mask ^ c` (where p_mask uses ONLY tree edges!) is ALSO (-1)^{popcount(tau & cm)}!
        let mut c_sg = [[poly_zero(); 12]; 12];
        for i in 0..n {
            c_sg[i][i][0] = 1;
        }
        let mut d_tau = vec![[0i128; 25]; n_z2];
        for tau in 0..n_z2 {
            for cm in 0..n_z2 {
                let sgn = if ((tau & cm).count_ones() & 1) == 0 { 1i128 } else { -1i128 };
                let w = cycles_z2[cm].count_ones() as usize;
                if w <= 24 {
                    d_tau[tau][w] += sgn;
                }
            }
        }
        for i in 0..n {
            for j in (i + 1)..n {
                let p_s = tree_path_signed(i, j);
                let mut p_mask = 0u16;
                for ei in 0..m {
                    if p_s[ei] != 0 {
                        p_mask |= 1u16 << ei;
                    }
                }
                let mut sum_sq_w = poly_zero();
                for tau in 0..n_z2 {
                    let mut num = [0i128; 25];
                    for cm in 0..n_z2 {
                        let sgn = if ((tau & cm).count_ones() & 1) == 0 { 1i128 } else { -1i128 };
                        let w = (p_mask ^ cycles_z2[cm]).count_ones() as usize;
                        if w <= 24 {
                            num[w] += sgn;
                        }
                    }
                    let qv = poly24_div_unit(&num, &d_tau[tau]);
                    // Square qv and extract even powers v^{2k} = w^k
                    for k in 0..=ORD {
                        let target = 2 * k;
                        let mut s = 0i128;
                        for a in 0..=target {
                            s += qv[a] * qv[target - a];
                        }
                        sum_sq_w[k] += s;
                    }
                }
                for k in 0..=ORD {
                    assert_eq!(sum_sq_w[k] % (n_z2 as i128), 0, "SG correlation must be exact integer");
                    let val = sum_sq_w[k] / (n_z2 as i128);
                    c_sg[i][j][k] = val;
                    c_sg[j][i][k] = val;
                }
            }
        }
        let raw_sg_inv_chi = star_raw_inv_chi(n, m, &c_sg);

        // --- POTTS-3 (exact over all 3^nullity Z_3 flows) ---
        let mut n_z3 = 1usize;
        for _ in 0..nullity {
            n_z3 *= 3;
        }
        let mut flows_z3: Vec<[u8; 12]> = Vec::with_capacity(n_z3);
        for code in 0..n_z3 {
            let mut f = [0u8; 12];
            let mut rem = code;
            for b in 0..nullity {
                let coef = (rem % 3) as u8;
                rem /= 3;
                if coef != 0 {
                    for ei in 0..m {
                        f[ei] = (f[ei] + coef * basis_z3[b][ei]) % 3;
                    }
                }
            }
            flows_z3.push(f);
        }
        let mut d_p3 = poly_zero();
        for f in &flows_z3 {
            let w = (0..m).filter(|&ei| f[ei] != 0).count();
            if w <= ORD {
                d_p3[w] += 1;
            }
        }
        let mut d_p3_p = d_p3;
        d_p3_p[0] = 0;
        let raw_p3_lnz = poly_log_scaled(&d_p3_p);

        let mut c_p3 = [[poly_zero(); 12]; 12];
        for i in 0..n {
            c_p3[i][i][0] = 1;
            for j in (i + 1)..n {
                let p_s = tree_path_signed(i, j);
                let mut p_z3 = [0u8; 12];
                for ei in 0..m {
                    p_z3[ei] = match p_s[ei] {
                        1 => 1,
                        -1 => 2,
                        _ => 0,
                    };
                }
                let mut num = poly_zero();
                for f in &flows_z3 {
                    let mut w = 0usize;
                    for ei in 0..m {
                        if (p_z3[ei] + f[ei]) % 3 != 0 {
                            w += 1;
                        }
                    }
                    if w <= ORD {
                        num[w] += 1;
                    }
                }
                let qij = poly_div_unit(&num, &d_p3);
                c_p3[i][j] = qij;
                c_p3[j][i] = qij;
            }
        }
        let raw_p3_inv_chi = star_raw_inv_chi(n, m, &c_p3);

        // Mobius subtraction over all proper 2-connected subgraphs
        let mut phi_ising_inv_chi = raw_ising_inv_chi;
        let mut phi_ising_lnz_scaled = raw_ising_lnz;
        let mut phi_potts3_inv_chi = raw_p3_inv_chi;
        let mut phi_potts3_lnz_scaled = raw_p3_lnz;
        let mut phi_sg_inv_chi = raw_sg_inv_chi;

        for &(sid, mult) in &g.sub_stars {
            let m128 = mult as i128;
            for k in 0..=ORD {
                phi_ising_inv_chi[k] -= m128 * out[sid].phi_ising_inv_chi[k];
                phi_ising_lnz_scaled[k] -= m128 * out[sid].phi_ising_lnz_scaled[k];
                phi_potts3_inv_chi[k] -= m128 * out[sid].phi_potts3_inv_chi[k];
                phi_potts3_lnz_scaled[k] -= m128 * out[sid].phi_potts3_lnz_scaled[k];
                phi_sg_inv_chi[k] -= m128 * out[sid].phi_sg_inv_chi[k];
            }
        }

        // Sanity check: every phi MUST vanish for all k < m!
        for k in 0..m {
            assert_eq!(phi_ising_inv_chi[k], 0, "Ising inv_chi order violation at m={}, k={}", m, k);
            assert_eq!(phi_ising_lnz_scaled[k], 0, "Ising lnz order violation at m={}, k={}", m, k);
            assert_eq!(phi_potts3_inv_chi[k], 0, "Potts3 inv_chi order violation at m={}, k={}", m, k);
            assert_eq!(phi_potts3_lnz_scaled[k], 0, "Potts3 lnz order violation at m={}, k={}", m, k);
            assert_eq!(phi_sg_inv_chi[k], 0, "SG inv_chi order violation at m={}, k={}", m, k);
        }

        out.push(StarWeights {
            phi_ising_inv_chi,
            phi_ising_lnz_scaled,
            phi_potts3_inv_chi,
            phi_potts3_lnz_scaled,
            phi_sg_inv_chi,
        });
    }

    out
}

// =================================================================================================
// 4. EMBEDDING INTO Z^2 (EXACT BENCHMARK VALIDATION)
// =================================================================================================

fn count_embeddings_z2(g: &StarGraph) -> u64 {
    let n = g.n;
    // Order vertices by BFS / max already-placed neighbors
    let mut order = Vec::with_capacity(n);
    let mut placed = 0u16;
    order.push(0);
    placed |= 1;
    while order.len() < n {
        let mut best_v = 0;
        let mut best_score = (0usize, 0usize);
        for v in 0..n {
            if (placed & (1u16 << v)) != 0 {
                continue;
            }
            let pn = (g.adj[v] & placed).count_ones() as usize;
            let deg = g.adj[v].count_ones() as usize;
            if (pn, deg) > best_score {
                best_score = (pn, deg);
                best_v = v;
            }
        }
        order.push(best_v);
        placed |= 1u16 << best_v;
    }
    let mut prev_nbs = vec![Vec::new(); n];
    let mut seen = 0u16;
    for (idx, &v) in order.iter().enumerate() {
        for j in 0..idx {
            let u = order[j];
            if (g.adj[v] & (1u16 << u)) != 0 {
                prev_nbs[idx].push(j);
            }
        }
        seen |= 1u16 << v;
    }
    let _ = seen;

    let mut coords = [(0i32, 0i32); 12];
    const DIRS: [(i32, i32); 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];
    let mut count = 0u64;

    fn dfs_z2(
        idx: usize,
        n: usize,
        prev_nbs: &[Vec<usize>],
        coords: &mut [(i32, i32); 12],
        count: &mut u64,
    ) {
        if idx == n {
            *count += 1;
            return;
        }
        let p0 = prev_nbs[idx][0];
        let (x0, y0) = coords[p0];
        for &(dx, dy) in &DIRS {
            let nx = x0 + dx;
            let ny = y0 + dy;
            // Check adjacency to all other prev_nbs
            let mut ok = true;
            for &pj in &prev_nbs[idx][1..] {
                let (xj, yj) = coords[pj];
                if (nx - xj).abs() + (ny - yj).abs() != 1 {
                    ok = false;
                    break;
                }
            }
            if !ok {
                continue;
            }
            for k in 0..idx {
                if coords[k] == (nx, ny) {
                    ok = false;
                    break;
                }
            }
            if !ok {
                continue;
            }
            coords[idx] = (nx, ny);
            dfs_z2(idx + 1, n, prev_nbs, coords, count);
        }
    }

    // Fix vertex 0 at (0, 0) and vertex 1 at (1, 0) -> factor 4!
    coords[0] = (0, 0);
    coords[1] = (1, 0);
    dfs_z2(2, n, &prev_nbs, &mut coords, &mut count);
    let total_labeled = count * 4;
    assert_eq!(total_labeled % g.aut_size, 0);
    total_labeled / g.aut_size
}

fn invert_series_from_inv_chi(inv_chi: &Poly) -> Poly {
    let mut one = poly_zero();
    one[0] = 1;
    poly_div_unit(&one, inv_chi)
}

fn main() {
    let t0 = Instant::now();
    let tab = CoxeterTables::new();
    let _ = tab;
    let stars = generate_all_stars(ORD);
    println!("Generated {} 2-connected bipartite K_{{2,3}}-free stars (m <= {}) in {:.1} ms",
        stars.len(), ORD, t0.elapsed().as_secs_f64() * 1000.0);
    let mut by_m = [0usize; ORD + 1];
    for s in &stars {
        by_m[s.m] += 1;
    }
    println!("Counts by m=4..12: {:?}", &by_m[4..=12]);

    let t1 = Instant::now();
    let weights = compute_all_star_weights(&stars);
    println!("Computed exact i128 Ising + Potts-3 + SG star weights in {:.1} ms",
        t1.elapsed().as_secs_f64() * 1000.0);

    // Validate on Z^2!
    let t2 = Instant::now();
    let mut z2_ising_inv_chi = poly_zero();
    let mut z2_ising_lnz = poly_zero();
    let mut z2_sg_inv_chi = poly_zero();
    // Base tree term for z = 4: 1 + (z/2) * (-2 x / (1 + x)) = 1 - 4 x + 4 x^2 - 4 x^3 + ...
    z2_ising_inv_chi[0] = 1;
    z2_sg_inv_chi[0] = 1;
    for k in 1..=ORD {
        let base = if k % 2 == 1 { -4i128 } else { 4i128 };
        z2_ising_inv_chi[k] = base;
        z2_sg_inv_chi[k] = base;
    }
    let mut nonzero_z2 = 0usize;
    for (i, s) in stars.iter().enumerate() {
        let emb = count_embeddings_z2(s) as i128;
        if emb > 0 {
            nonzero_z2 += 1;
            for k in 0..=ORD {
                z2_ising_inv_chi[k] += emb * weights[i].phi_ising_inv_chi[k];
                z2_ising_lnz[k] += emb * weights[i].phi_ising_lnz_scaled[k];
                z2_sg_inv_chi[k] += emb * weights[i].phi_sg_inv_chi[k];
            }
        }
    }
    let z2_chi = invert_series_from_inv_chi(&z2_ising_inv_chi);
    let z2_chi_sg = invert_series_from_inv_chi(&z2_sg_inv_chi);
    println!("Z^2 validation ({} non-zero stars) in {:.1} ms:", nonzero_z2, t2.elapsed().as_secs_f64() * 1000.0);
    println!("  Z^2 Ising chi(v)   = {:?}", z2_chi);
    let expected_z2: [i128; 13] = [1, 4, 12, 36, 100, 276, 740, 1972, 5172, 13492, 34876, 89764, 229628];
    assert_eq!(z2_chi, expected_z2, "Z^2 Ising chi MUST match OEIS A002902 bit-for-bit!");
    println!("  Z^2 Ising chi MATCHED OEIS A002902 13/13 EXACTLY!!");
    println!("  Z^2 Ising lnz*27720= {:?}", z2_ising_lnz);
    println!("  Z^2 SG chi_SG(w)   = {:?}", z2_chi_sg);
}
