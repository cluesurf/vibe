#![forbid(unsafe_code)]
#![deny(warnings)]
#![recursion_limit = "256"]

use base::cli::RunArgs;
use base::d4::dot4_i32;
use base::json::to_pretty_json_deterministic;
use base::linalg::solve_linear_real;
use clap::Parser;
use serde_json::{json, Value};
use std::collections::{BTreeMap, HashMap, VecDeque};
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 HASH/PRNG (ZERO RANDOMNESS, BIT-FOR-BIT TS PARITY)
// =================================================================================================

const BASE_SEED: u64 = 0x5649_4245_3232_3134; // "VIBE2214"
const GOLDEN64: u64 = 0x9e37_79b9_7f4a_7c15;
const MIX_MUL1: u64 = 0xbf58_476d_1ce4_e5b9;
const MIX_MUL2: u64 = 0x94d0_49bb_1331_11eb;

#[inline]
fn mix64(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(MIX_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(MIX_MUL2);
    z ^ (z >> 31)
}

#[inline]
fn det_edge_sign(seed: u64, u: usize, v: usize) -> f64 {
    let a = u.min(v) as u64;
    let b = u.max(v) as u64;
    let h = mix64(seed ^ a.wrapping_mul(GOLDEN64) ^ b.wrapping_mul(MIX_MUL1));
    if (h & 1) == 0 { 1.0 } else { -1.0 }
}

// =================================================================================================
// 2. D4 ROOTS & RIGHT-ANGLED COXETER GROUP W({3,4,3,4}) EXACT WORD ARITHMETIC
// =================================================================================================

const ROOTS24: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    dot4_i32(a, b)
}

struct CoxeterTables {
    comm: [u32; 24],
}

impl CoxeterTables {
    fn new() -> Self {
        let mut comm = [0u32; 24];
        for a in 0..24 {
            let mut cnt = 0usize;
            for b in 0..24 {
                if dot4(ROOTS24[a], ROOTS24[b]) == 1 {
                    comm[a] |= 1u32 << b;
                    cnt += 1;
                }
            }
            assert_eq!(cnt, 8);
        }
        Self { comm }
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

    #[inline]
    fn mul_gen(&self, a: u8, tab: &CoxeterTables) -> Self {
        let l = self.len as usize;
        let comm_a = tab.comm[a as usize];
        let mut pos = l;
        while pos > 0 {
            let prev = self.letters[pos - 1];
            if prev == a {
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
            blocked |= !tab.comm[g as usize];
        }
        (out, cnt)
    }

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
// 3. PART 1: O^+(5, F_p) EXACT RADIUS-4 BALL B_4 (|B_4| = 162,049), COLLISION WITNESSES & C_8 AUDIT
// =================================================================================================

type Mat5 = [[i32; 5]; 5];

fn mat5_id() -> Mat5 {
    let mut m = [[0i32; 5]; 5];
    for i in 0..5 {
        m[i][i] = 1;
    }
    m
}

fn refl_mod_p(a: usize, p: i32) -> Mat5 {
    let r = ROOTS24[a];
    let n = [r[0], r[1], r[2], r[3], 1];
    let eta = [1, 1, 1, 1, -1];
    let mut m = [[0i32; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let delta = if i == j { 1 } else { 0 };
            m[i][j] = (delta - 2 * n[i] * n[j] * eta[j]).rem_euclid(p);
        }
    }
    m
}

fn mat5_mul_mod(a: &Mat5, b: &Mat5, p: i32) -> Mat5 {
    let mut c = [[0i32; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = 0i32;
            for k in 0..5 {
                s += a[i][k] * b[k][j];
            }
            c[i][j] = s.rem_euclid(p);
        }
    }
    c
}

#[inline]
fn apply_refl_mat5_left(a: usize, m: &Mat5, p: i32) -> Mat5 {
    let r = ROOTS24[a];
    let mut out = *m;
    for j in 0..5 {
        let d = (r[0] * m[0][j] + r[1] * m[1][j] + r[2] * m[2][j] + r[3] * m[3][j] - m[4][j])
            .rem_euclid(p);
        let t = (2 * d) % p;
        if t != 0 {
            for k in 0..4 {
                if r[k] != 0 {
                    out[k][j] = (m[k][j] - t * r[k]).rem_euclid(p);
                }
            }
            out[4][j] = (m[4][j] - t).rem_euclid(p);
        }
    }
    out
}

#[inline]
fn mat5_key_u128(m: &Mat5, p: i32) -> (u128, u128) {
    let base = p as u128;
    let mut lo = 0u128;
    for i in 0..3 {
        for j in 0..5 {
            lo = lo * base + (m[i][j] as u128);
        }
    }
    let mut hi = 0u128;
    for i in 3..5 {
        for j in 0..5 {
            hi = hi * base + (m[i][j] as u128);
        }
    }
    (lo, hi)
}

fn det_mod_p(mut a: Mat5, p: i32) -> i32 {
    let mut det = 1i32;
    for col in 0..5 {
        let mut piv = None;
        for row in col..5 {
            if a[row][col] != 0 {
                piv = Some(row);
                break;
            }
        }
        let Some(pr) = piv else { return 0; };
        if pr != col {
            a.swap(col, pr);
            det = (p - det) % p;
        }
        let pv = a[col][col];
        det = (det * pv) % p;
        let mut inv = 1i32;
        for x in 1..p {
            if (pv * x) % p == 1 {
                inv = x;
                break;
            }
        }
        for row in (col + 1)..5 {
            let f = (a[row][col] * inv) % p;
            if f != 0 {
                for j in col..5 {
                    a[row][j] = (a[row][j] - f * a[col][j]).rem_euclid(p);
                }
            }
        }
    }
    det.rem_euclid(p)
}

struct CongruenceR4Entry {
    prime_p: i32,
    orthogonal_involutions: usize,
    all_det_minus_one: bool,
    commuting_pairs: usize,
    opposite_pair_order: usize,
    opposite_pair_trace_5d: i32,
    opposite_pair_trace_2d: i32,
    shells: [usize; 5],
    b3_size: usize,
    b3_collisions: usize,
    b4_size: usize,
    b4_collisions: usize,
    radius3_exact: bool,
    radius4_exact: bool,
    zero_spurious_cycles_le_8: bool,
    first_collision_radius: usize,
    witness_word_u: Vec<u8>,
    witness_word_v: Vec<u8>,
}

fn eval_word_mat5(word: &[u8], p: i32) -> Mat5 {
    // Matches Lean `wordMat p (a :: ws) = reflMod p a * wordMat p ws`
    let mut m = mat5_id();
    for &a in word.iter().rev() {
        m = apply_refl_mat5_left(a as usize, &m, p);
    }
    m
}

fn verify_congruence_r4(p: i32, tab: &CoxeterTables) -> CongruenceR4Entry {
    let gens: Vec<Mat5> = (0..24).map(|a| refl_mod_p(a, p)).collect();
    let id = mat5_id();
    let eta = [
        [1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, p - 1],
    ];
    let mut orth_inv = 0usize;
    let mut all_det_m1 = true;
    for a in 0..24 {
        let mut tr = [[0i32; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                tr[i][j] = gens[a][j][i];
            }
        }
        let o1 = mat5_mul_mod(&tr, &eta, p);
        let o2 = mat5_mul_mod(&o1, &gens[a], p);
        let sq = mat5_mul_mod(&gens[a], &gens[a], p);
        if o2 == eta && sq == id {
            orth_inv += 1;
        }
        if det_mod_p(gens[a], p) != p - 1 {
            all_det_m1 = false;
        }
    }
    let mut comm = 0usize;
    let mut opp_ord = 0usize;
    let mut opp_tr5 = 0i32;
    let mut opp_tr2 = 0i32;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = mat5_mul_mod(&gens[a], &gens[b], p);
            let ba = mat5_mul_mod(&gens[b], &gens[a], p);
            if ab == ba {
                comm += 1;
            }
            if a == 0 && dot4(ROOTS24[a], ROOTS24[b]) == -2 {
                opp_tr5 = (ab[0][0] + ab[1][1] + ab[2][2] + ab[3][3] + ab[4][4]).rem_euclid(p);
                opp_tr2 = (opp_tr5 - 3).rem_euclid(p);
                let mut cur = ab;
                for k in 1..=256 {
                    if cur == id {
                        opp_ord = k;
                        break;
                    }
                    cur = mat5_mul_mod(&cur, &ab, p);
                }
            }
        }
    }

    // BFS up to radius 4 tracking canonical RACG word of each visited matrix to catch exact first collision!
    let mut seen: HashMap<(u128, u128), usize> = HashMap::with_capacity(200_000);
    let mut mats: Vec<Mat5> = Vec::with_capacity(165_000);
    let mut words: Vec<RacgWord> = Vec::with_capacity(165_000);
    let mut dists: Vec<usize> = Vec::with_capacity(165_000);
    seen.insert(mat5_key_u128(&id, p), 0);
    mats.push(id);
    words.push(RacgWord::ID);
    dists.push(0);
    let mut shells = [0usize; 5];
    shells[0] = 1;
    let mut head = 0usize;
    let mut witness_u: Vec<u8> = Vec::new();
    let mut witness_v: Vec<u8> = Vec::new();
    let mut first_coll_r = 0usize;

    while head < mats.len() {
        let d = dists[head];
        if d >= 4 {
            head += 1;
            continue;
        }
        let cur_m = mats[head];
        let cur_w = words[head];
        head += 1;
        for a in 0u8..24 {
            // Left multiplication by R_a corresponds to prepending `a` to the word: R_a * wordMat(w) = wordMat(a :: w)
            let mut nxt_w = RacgWord::ID.mul_gen(a, tab);
            nxt_w = nxt_w.mul(&cur_w, tab);
            if nxt_w.len as usize <= d {
                continue;
            }
            let nxt_m = apply_refl_mat5_left(a as usize, &cur_m, p);
            let k = mat5_key_u128(&nxt_m, p);
            if let Some(&prev_id) = seen.get(&k) {
                if words[prev_id] != nxt_w && witness_u.is_empty() {
                    first_coll_r = d + 1;
                    witness_u = words[prev_id].letters[..(words[prev_id].len as usize)].to_vec();
                    witness_v = nxt_w.letters[..(nxt_w.len as usize)].to_vec();
                }
            } else {
                let nid = mats.len();
                seen.insert(k, nid);
                mats.push(nxt_m);
                words.push(nxt_w);
                dists.push(d + 1);
                shells[d + 1] += 1;
            }
        }
    }
    let b3 = shells[0] + shells[1] + shells[2] + shells[3];
    let b4 = b3 + shells[4];
    let r3_exact = b3 == 8857 && shells[0] == 1 && shells[1] == 24 && shells[2] == 456 && shells[3] == 8376;
    let r4_exact = r3_exact && shells[4] == 153192 && b4 == 162049;
    CongruenceR4Entry {
        prime_p: p,
        orthogonal_involutions: orth_inv,
        all_det_minus_one: all_det_m1,
        commuting_pairs: comm,
        opposite_pair_order: opp_ord,
        opposite_pair_trace_5d: opp_tr5,
        opposite_pair_trace_2d: opp_tr2,
        shells,
        b3_size: b3,
        b3_collisions: 8857usize.saturating_sub(b3),
        b4_size: b4,
        b4_collisions: 162049usize.saturating_sub(b4),
        radius3_exact: r3_exact,
        radius4_exact: r4_exact,
        zero_spurious_cycles_le_8: r4_exact && all_det_m1,
        first_collision_radius: first_coll_r,
        witness_word_u: witness_u,
        witness_word_v: witness_v,
    }
}

struct ExactB4CrossCheck {
    n_sites: usize,
    s4_to_s4_edges: usize,
    undirected_4cycles_origin: usize,
    undirected_6cycles_origin: usize,
    undirected_8cycles_origin: usize,
}

/// Independent verification on the exact B_4 ball of O^+(5, F_23):
/// confirms 0 S_4-S_4 edges and directly counts simple 4-, 6-, and 8-cycles through origin 0.
fn verify_b4_ball_o5_f23_cycles() -> ExactB4CrossCheck {
    let p = 23i32;
    let id = mat5_id();
    let mut seen: HashMap<(u128, u128), usize> = HashMap::with_capacity(200_000);
    let mut mats: Vec<Mat5> = Vec::with_capacity(165_000);
    let mut dist: Vec<u8> = Vec::with_capacity(165_000);
    seen.insert(mat5_key_u128(&id, p), 0);
    mats.push(id);
    dist.push(0);
    let mut head = 0usize;
    while head < mats.len() {
        let d = dist[head];
        if d >= 4 {
            head += 1;
            continue;
        }
        let cur = mats[head];
        head += 1;
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &cur, p);
            let k = mat5_key_u128(&nxt, p);
            if let std::collections::hash_map::Entry::Vacant(e) = seen.entry(k) {
                let nid = mats.len();
                e.insert(nid);
                mats.push(nxt);
                dist.push(d + 1);
            }
        }
    }
    let n = mats.len();
    assert_eq!(n, 162049);
    // Build adjacency only within B_4 (checking for any S_4-S_4 edges!)
    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); n];
    let mut s4_s4 = 0usize;
    for u in 0..n {
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &mats[u], p);
            if let Some(&v) = seen.get(&mat5_key_u128(&nxt, p)) {
                adj[u].push(v);
                if dist[u] == 4 && dist[v] == 4 {
                    s4_s4 += 1;
                }
            }
        }
    }
    assert_eq!(s4_s4, 0);

    // Count simple 4-cycles, 6-cycles, 8-cycles through origin 0 via exact meet-in-the-middle on B_4!
    // Simple length-2 paths from 0 -> v2
    let mut p2_map: HashMap<usize, Vec<usize>> = HashMap::new();
    for &v1 in &adj[0] {
        for &v2 in &adj[v1] {
            if v2 != 0 {
                p2_map.entry(v2).or_default().push(v1);
            }
        }
    }
    let mut c4 = 0usize;
    for paths in p2_map.values() {
        let k = paths.len();
        if k >= 2 {
            c4 += k * (k - 1) / 2;
        }
    }

    // Simple length-3 paths from 0 -> v3 (stores [v1, v2])
    let mut p3_map: HashMap<usize, Vec<[usize; 2]>> = HashMap::with_capacity(9000);
    for &v1 in &adj[0] {
        for &v2 in &adj[v1] {
            if v2 == 0 { continue; }
            for &v3 in &adj[v2] {
                if v3 == v1 || v3 == 0 { continue; }
                p3_map.entry(v3).or_default().push([v1, v2]);
            }
        }
    }
    let mut c6 = 0usize;
    for paths in p3_map.values() {
        let k = paths.len();
        for i in 0..k {
            let [a1, a2] = paths[i];
            for j in (i + 1)..k {
                let [b1, b2] = paths[j];
                if a1 != b1 && a1 != b2 && a2 != b1 && a2 != b2 {
                    c6 += 1;
                }
            }
        }
    }

    // Simple length-4 paths from 0 -> v4 (stores [v1, v2, v3])
    let mut p4_map: HashMap<usize, Vec<[usize; 3]>> = HashMap::with_capacity(165_000);
    for &v1 in &adj[0] {
        for &v2 in &adj[v1] {
            if v2 == 0 { continue; }
            for &v3 in &adj[v2] {
                if v3 == v1 || v3 == 0 { continue; }
                for &v4 in &adj[v3] {
                    if v4 == v2 || v4 == v1 || v4 == 0 { continue; }
                    p4_map.entry(v4).or_default().push([v1, v2, v3]);
                }
            }
        }
    }
    let mut c8 = 0usize;
    for paths in p4_map.values() {
        let k = paths.len();
        if k < 2 { continue; }
        for i in 0..k {
            let [a1, a2, a3] = paths[i];
            for j in (i + 1)..k {
                let [b1, b2, b3] = paths[j];
                if a1 != b1 && a1 != b2 && a1 != b3
                    && a2 != b1 && a2 != b2 && a2 != b3
                    && a3 != b1 && a3 != b2 && a3 != b3
                {
                    c8 += 1;
                }
            }
        }
    }

    ExactB4CrossCheck {
        n_sites: n,
        s4_to_s4_edges: s4_s4,
        undirected_4cycles_origin: c4,
        undirected_6cycles_origin: c6,
        undirected_8cycles_origin: c8,
    }
}

// =================================================================================================
// 4. PART 2A: EXACT 2-CONNECTED STAR-GRAPH EXPANSION TO ORDER 12 (ISING, POTTS-3, SPIN-GLASS)
// =================================================================================================

#[derive(Clone, Debug)]
struct StarGraph {
    n: usize,
    m: usize,
    adj: [u16; 12],
    edges: Vec<(usize, usize)>,
    aut_size: u64,
    canon_key: Vec<u16>,
    sub_stars: Vec<(usize, u64)>,
}

fn is_biconnected(n: usize, adj: &[u16; 12]) -> bool {
    if n < 3 { return false; }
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
        if vis.count_ones() as usize != n { return false; }
    }
    true
}

fn has_k23(n: usize, adj: &[u16; 12]) -> bool {
    for u in 0..n {
        for v in (u + 1)..n {
            if (adj[u] & adj[v]).count_ones() >= 3 { return true; }
        }
    }
    false
}

fn canonicalize_and_aut(n: usize, adj: &[u16; 12]) -> (Vec<u16>, u64) {
    let mut sig = [(0u32, 0u64); 12];
    let mut deg = [0u32; 12];
    for u in 0..n { deg[u] = adj[u].count_ones(); }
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
            if (*used & (1u16 << v)) != 0 { continue; }
            let mut row = 0u16;
            for j in 0..pos {
                if (adj[v] & (1u16 << perm[j])) != 0 {
                    row |= 1u16 << (11 - j);
                }
            }
            if !best.is_empty() {
                let mut cmp = std::cmp::Ordering::Equal;
                for j in 0..pos {
                    cmp = cur_rows[j].cmp(&best[j]);
                    if cmp != std::cmp::Ordering::Equal { break; }
                }
                if cmp == std::cmp::Ordering::Equal && row < best[pos] { continue; }
                if cmp == std::cmp::Ordering::Less { continue; }
            }
            perm[pos] = v;
            cur_rows[pos] = row;
            *used |= 1u16 << v;
            dfs(pos + 1, n, adj, classes, nc_idx, nc_rem, perm, used, cur_rows, best, aut_cnt);
            *used &= !(1u16 << v);
        }
    }

    let mut cur_rows = [0u16; 12];
    dfs(0, n, adj, &classes, 0, classes[0].len(), &mut perm, &mut used, &mut cur_rows, &mut best, &mut aut_cnt);
    (best, aut_cnt)
}

fn generate_all_stars(max_edges: usize) -> Vec<StarGraph> {
    let mut map: BTreeMap<Vec<u16>, usize> = BTreeMap::new();
    let mut stars: Vec<StarGraph> = Vec::new();
    let mut queue: VecDeque<usize> = VecDeque::new();

    let try_add = |n: usize, adj: [u16; 12], map: &mut BTreeMap<Vec<u16>, usize>, stars: &mut Vec<StarGraph>, queue: &mut VecDeque<usize>| {
        let m = (0..n).map(|u| adj[u].count_ones() as usize).sum::<usize>() / 2;
        if m > max_edges || has_k23(n, &adj) || !is_biconnected(n, &adj) { return; }
        let (canon_key, aut_size) = canonicalize_and_aut(n, &adj);
        if !map.contains_key(&canon_key) {
            let mut edges = Vec::with_capacity(m);
            for u in 0..n {
                for v in (u + 1)..n {
                    if (adj[u] & (1u16 << v)) != 0 { edges.push((u, v)); }
                }
            }
            let id = stars.len();
            map.insert(canon_key.clone(), id);
            stars.push(StarGraph { n, m, adj, edges, aut_size, canon_key, sub_stars: Vec::new() });
            queue.push_back(id);
        }
    };

    for len in (4..=max_edges).step_by(2) {
        let mut adj = [0u16; 12];
        for i in 0..len {
            let j = (i + 1) % len;
            adj[i] |= 1u16 << j;
            adj[j] |= 1u16 << i;
        }
        try_add(len, adj, &mut map, &mut stars, &mut queue);
    }

    while let Some(id) = queue.pop_front() {
        let n = stars[id].n;
        let m = stars[id].m;
        let adj = stars[id].adj;
        if m >= max_edges { continue; }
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
                let min_k = if color[u] == color[v] { 2 } else { 1 };
                for k in (min_k..=rem).step_by(2) {
                    if k == 1 && (adj[u] & (1u16 << v)) != 0 { continue; }
                    let new_n = n + (k - 1);
                    if new_n > max_edges { continue; }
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

    stars.sort_by(|a, b| a.m.cmp(&b.m).then(a.n.cmp(&b.n)).then(a.canon_key.cmp(&b.canon_key)));
    map.clear();
    for (i, s) in stars.iter().enumerate() {
        map.insert(s.canon_key.clone(), i);
    }

    for i in 0..stars.len() {
        let m = stars[i].m;
        let edges = stars[i].edges.clone();
        let mut counts: BTreeMap<usize, u64> = BTreeMap::new();
        for mask in 1usize..((1usize << m) - 1) {
            if (mask.count_ones() as usize) < 4 { continue; }
            let mut sub_adj = [0u16; 12];
            let mut active = 0u16;
            for (ei, &(u, v)) in edges.iter().enumerate() {
                if ((mask >> ei) & 1) != 0 {
                    sub_adj[u] |= 1u16 << v;
                    sub_adj[v] |= 1u16 << u;
                    active |= (1u16 << u) | (1u16 << v);
                }
            }
            let mut ok = true;
            let mut verts = [0usize; 12];
            let mut vn = 0usize;
            for u in 0..12 {
                if ((active >> u) & 1) != 0 {
                    if sub_adj[u].count_ones() < 2 { ok = false; break; }
                    verts[vn] = u;
                    vn += 1;
                }
            }
            if !ok { continue; }
            let mut comp_adj = [0u16; 12];
            let mut idx_of = [0usize; 12];
            for (ni, &ov) in verts[..vn].iter().enumerate() { idx_of[ov] = ni; }
            for (ei, &(u, v)) in edges.iter().enumerate() {
                if ((mask >> ei) & 1) != 0 {
                    let a = idx_of[u];
                    let b = idx_of[v];
                    comp_adj[a] |= 1u16 << b;
                    comp_adj[b] |= 1u16 << a;
                }
            }
            if !is_biconnected(vn, &comp_adj) { continue; }
            let (ck, _) = canonicalize_and_aut(vn, &comp_adj);
            let sid = *map.get(&ck).expect("missing proper 2-connected subgraph");
            *counts.entry(sid).or_insert(0) += 1;
        }
        stars[i].sub_stars = counts.into_iter().collect();
    }
    stars
}

const ORD: usize = 12;
const LCM12: i128 = 27720;
type Poly = [i128; ORD + 1];

fn poly_zero() -> Poly { [0; ORD + 1] }

fn poly_mul(a: &Poly, b: &Poly) -> Poly {
    let mut c = [0i128; ORD + 1];
    for i in 0..=ORD {
        if a[i] == 0 { continue; }
        for j in 0..=(ORD - i) { c[i + j] += a[i] * b[j]; }
    }
    c
}

fn poly_div_unit(a: &Poly, b: &Poly) -> Poly {
    let mut q = [0i128; ORD + 1];
    for k in 0..=ORD {
        let mut s = a[k];
        for j in 1..=k { s -= q[k - j] * b[j]; }
        q[k] = s;
    }
    q
}

fn poly24_div_unit(a: &[i128; 25], b: &[i128; 25]) -> [i128; 25] {
    let mut q = [0i128; 25];
    for k in 0..=24 {
        let mut s = a[k];
        for j in 1..=k { s -= q[k - j] * b[j]; }
        q[k] = s;
    }
    q
}

fn star_raw_inv_chi(n: usize, m: usize, c_mat: &[[Poly; 12]; 12]) -> Poly {
    let mut y = [[0i128; ORD + 1]; 12];
    for i in 0..n { y[i][0] = 1; }
    for k in 1..=ORD {
        for i in 0..n {
            let mut s = 0i128;
            for j in 0..n {
                for t in 1..=k {
                    let a = c_mat[i][j][t];
                    if a != 0 { s -= a * y[j][k - t]; }
                }
            }
            y[i][k] = s;
        }
    }
    let mut total = [0i128; ORD + 1];
    for k in 0..=ORD {
        let mut s = 0i128;
        for i in 0..n { s += y[i][k]; }
        total[k] = s;
    }
    total[0] -= n as i128;
    for k in 1..=ORD {
        let edge_term = if k % 2 == 1 { -2i128 } else { 2i128 };
        total[k] -= (m as i128) * edge_term;
    }
    total
}

fn poly_log_scaled(p: &Poly) -> Poly {
    let mut out = [0i128; ORD + 1];
    let mut pow = *p;
    for k in 1..=ORD {
        let coeff = if k % 2 == 1 { LCM12 / (k as i128) } else { -(LCM12 / (k as i128)) };
        for i in 0..=ORD { out[i] += coeff * pow[i]; }
        if k < ORD { pow = poly_mul(&pow, p); }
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
        let chords: Vec<usize> = (0..m).filter(|&ei| !tree_edge[ei]).collect();
        let nullity = chords.len();
        let tree_path_signed = |mut u: usize, mut v: usize| -> [i8; 12] {
            let mut vec = [0i8; 12];
            while depth[u] > depth[v] {
                let p = parent[u];
                let ei = parent_edge[u];
                vec[ei] = if g.edges[ei].0 == u { 1 } else { -1 };
                u = p;
            }
            while depth[v] > depth[u] {
                let p = parent[v];
                let ei = parent_edge[v];
                vec[ei] = if g.edges[ei].0 == p { 1 } else { -1 };
                v = p;
            }
            while u != v {
                let pu = parent[u];
                let eiu = parent_edge[u];
                vec[eiu] = if g.edges[eiu].0 == u { 1 } else { -1 };
                u = pu;
                let pv = parent[v];
                let eiv = parent_edge[v];
                vec[eiv] = if g.edges[eiv].0 == pv { 1 } else { -1 };
                v = pv;
            }
            vec
        };
        let mut basis_z2 = Vec::with_capacity(nullity);
        let mut basis_z3 = Vec::with_capacity(nullity);
        for &ce in &chords {
            let (a, b) = g.edges[ce];
            let mut p = tree_path_signed(b, a);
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
        let n_z2 = 1usize << nullity;
        let mut cycles_z2 = Vec::with_capacity(n_z2);
        for cm in 0..n_z2 {
            let mut mask = 0u16;
            for b in 0..nullity {
                if ((cm >> b) & 1) != 0 { mask ^= basis_z2[b]; }
            }
            cycles_z2.push(mask);
        }

        // Ising
        let mut d_ising = poly_zero();
        for &c in &cycles_z2 {
            let w = c.count_ones() as usize;
            if w <= ORD { d_ising[w] += 1; }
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
                for ei in 0..m { if p_s[ei] != 0 { p_mask |= 1u16 << ei; } }
                let mut num = poly_zero();
                for &c in &cycles_z2 {
                    let w = (p_mask ^ c).count_ones() as usize;
                    if w <= ORD { num[w] += 1; }
                }
                let qij = poly_div_unit(&num, &d_ising);
                c_ising[i][j] = qij;
                c_ising[j][i] = qij;
            }
        }
        let raw_ising_inv_chi = star_raw_inv_chi(n, m, &c_ising);

        // Spin Glass (exact over all 2^nullity frustration gauge classes, order w^12 = v^24)
        let mut c_sg = [[poly_zero(); 12]; 12];
        for i in 0..n { c_sg[i][i][0] = 1; }
        let mut d_tau = vec![[0i128; 25]; n_z2];
        for tau in 0..n_z2 {
            for cm in 0..n_z2 {
                let sgn = if ((tau & cm).count_ones() & 1) == 0 { 1i128 } else { -1i128 };
                let w = cycles_z2[cm].count_ones() as usize;
                if w <= 24 { d_tau[tau][w] += sgn; }
            }
        }
        for i in 0..n {
            for j in (i + 1)..n {
                let p_s = tree_path_signed(i, j);
                let mut p_mask = 0u16;
                for ei in 0..m { if p_s[ei] != 0 { p_mask |= 1u16 << ei; } }
                let mut sum_sq_w = poly_zero();
                for tau in 0..n_z2 {
                    let mut num = [0i128; 25];
                    for cm in 0..n_z2 {
                        let sgn = if ((tau & cm).count_ones() & 1) == 0 { 1i128 } else { -1i128 };
                        let w = (p_mask ^ cycles_z2[cm]).count_ones() as usize;
                        if w <= 24 { num[w] += sgn; }
                    }
                    let qv = poly24_div_unit(&num, &d_tau[tau]);
                    for k in 0..=ORD {
                        let target = 2 * k;
                        let mut s = 0i128;
                        for a in 0..=target { s += qv[a] * qv[target - a]; }
                        sum_sq_w[k] += s;
                    }
                }
                for k in 0..=ORD {
                    assert_eq!(sum_sq_w[k] % (n_z2 as i128), 0);
                    let val = sum_sq_w[k] / (n_z2 as i128);
                    c_sg[i][j][k] = val;
                    c_sg[j][i][k] = val;
                }
            }
        }
        let raw_sg_inv_chi = star_raw_inv_chi(n, m, &c_sg);

        // Potts-3 (exact over all 3^nullity Z_3 flows)
        let mut n_z3 = 1usize;
        for _ in 0..nullity { n_z3 *= 3; }
        let mut flows_z3 = Vec::with_capacity(n_z3);
        for code in 0..n_z3 {
            let mut f = [0u8; 12];
            let mut rem = code;
            for b in 0..nullity {
                let coef = (rem % 3) as u8;
                rem /= 3;
                if coef != 0 {
                    for ei in 0..m { f[ei] = (f[ei] + coef * basis_z3[b][ei]) % 3; }
                }
            }
            flows_z3.push(f);
        }
        let mut d_p3 = poly_zero();
        for f in &flows_z3 {
            let w = (0..m).filter(|&ei| f[ei] != 0).count();
            if w <= ORD { d_p3[w] += 1; }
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
                    p_z3[ei] = match p_s[ei] { 1 => 1, -1 => 2, _ => 0 };
                }
                let mut num = poly_zero();
                for f in &flows_z3 {
                    let mut w = 0usize;
                    for ei in 0..m { if (p_z3[ei] + f[ei]) % 3 != 0 { w += 1; } }
                    if w <= ORD { num[w] += 1; }
                }
                let qij = poly_div_unit(&num, &d_p3);
                c_p3[i][j] = qij;
                c_p3[j][i] = qij;
            }
        }
        let raw_p3_inv_chi = star_raw_inv_chi(n, m, &c_p3);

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
        for k in 0..m {
            assert_eq!(phi_ising_inv_chi[k], 0);
            assert_eq!(phi_ising_lnz_scaled[k], 0);
            assert_eq!(phi_potts3_inv_chi[k], 0);
            assert_eq!(phi_potts3_lnz_scaled[k], 0);
            assert_eq!(phi_sg_inv_chi[k], 0);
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

fn count_embeddings_z2(g: &StarGraph) -> u64 {
    let n = g.n;
    let mut order = Vec::with_capacity(n);
    let mut placed = 0u16;
    order.push(0);
    placed |= 1;
    while order.len() < n {
        let mut best_v = 0;
        let mut best_score = (0usize, 0usize);
        for v in 0..n {
            if (placed & (1u16 << v)) != 0 { continue; }
            let sc = ((g.adj[v] & placed).count_ones() as usize, g.adj[v].count_ones() as usize);
            if sc > best_score { best_score = sc; best_v = v; }
        }
        order.push(best_v);
        placed |= 1u16 << best_v;
    }
    let mut prev_nbs = vec![Vec::new(); n];
    for (idx, &v) in order.iter().enumerate() {
        for j in 0..idx {
            if (g.adj[v] & (1u16 << order[j])) != 0 { prev_nbs[idx].push(j); }
        }
    }
    let mut coords = [(0i32, 0i32); 12];
    const DIRS: [(i32, i32); 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];
    let mut count = 0u64;
    fn dfs_z2(idx: usize, n: usize, prev_nbs: &[Vec<usize>], coords: &mut [(i32, i32); 12], count: &mut u64) {
        if idx == n { *count += 1; return; }
        let (x0, y0) = coords[prev_nbs[idx][0]];
        for &(dx, dy) in &DIRS {
            let nx = x0 + dx;
            let ny = y0 + dy;
            let mut ok = true;
            for &pj in &prev_nbs[idx][1..] {
                let (xj, yj) = coords[pj];
                if (nx - xj).abs() + (ny - yj).abs() != 1 { ok = false; break; }
            }
            if !ok { continue; }
            for k in 0..idx {
                if coords[k] == (nx, ny) { ok = false; break; }
            }
            if !ok { continue; }
            coords[idx] = (nx, ny);
            dfs_z2(idx + 1, n, prev_nbs, coords, count);
        }
    }
    coords[0] = (0, 0);
    coords[1] = (1, 0);
    dfs_z2(2, n, &prev_nbs, &mut coords, &mut count);
    (count * 4) / g.aut_size
}

fn build_wf4_perms() -> Vec<[u8; 24]> {
    let find_root = |r: [i32; 4]| -> u8 {
        (0..24).find(|&i| ROOTS24[i] == r).expect("root") as u8
    };
    let mut p01 = [0u8; 24];
    let mut p12 = [0u8; 24];
    let mut p23 = [0u8; 24];
    let mut neg3 = [0u8; 24];
    let mut had = [0u8; 24];
    for i in 0..24 {
        let r = ROOTS24[i];
        p01[i] = find_root([r[1], r[0], r[2], r[3]]);
        p12[i] = find_root([r[0], r[2], r[1], r[3]]);
        p23[i] = find_root([r[0], r[1], r[3], r[2]]);
        neg3[i] = find_root([r[0], r[1], r[2], -r[3]]);
        let s = (r[0] + r[1] + r[2] + r[3]) / 2;
        had[i] = find_root([r[0] - s, r[1] - s, r[2] - s, r[3] - s]);
    }
    let gen_perms = [p01, p12, p23, neg3, had];
    let id: [u8; 24] = std::array::from_fn(|i| i as u8);
    let mut seen: HashMap<[u8; 24], usize> = HashMap::with_capacity(2048);
    let mut elems: Vec<[u8; 24]> = Vec::with_capacity(1152);
    seen.insert(id, 0);
    elems.push(id);
    let mut head = 0usize;
    while head < elems.len() {
        let cur = elems[head];
        head += 1;
        for g in &gen_perms {
            let mut nxt = [0u8; 24];
            for i in 0..24 { nxt[i] = g[cur[i] as usize]; }
            if !seen.contains_key(&nxt) {
                let nid = elems.len();
                seen.insert(nxt, nid);
                elems.push(nxt);
            }
        }
    }
    assert_eq!(elems.len(), 1152);
    elems
}

struct PathTables {
    p3: HashMap<RacgWord, Vec<[RacgWord; 2]>>,
    p4: HashMap<RacgWord, Vec<[RacgWord; 3]>>,
}

fn build_path_tables(tab: &CoxeterTables) -> PathTables {
    let mut p3: HashMap<RacgWord, Vec<[RacgWord; 2]>> = HashMap::with_capacity(10_000);
    let mut p4: HashMap<RacgWord, Vec<[RacgWord; 3]>> = HashMap::with_capacity(180_000);
    let id = RacgWord::ID;
    for a in 0u8..24 {
        let v1 = id.mul_gen(a, tab);
        for b in 0u8..24 {
            if b == a { continue; }
            let v2 = v1.mul_gen(b, tab);
            for c in 0u8..24 {
                if c == b { continue; }
                let v3 = v2.mul_gen(c, tab);
                p3.entry(v3).or_default().push([v1, v2]);
                for d in 0u8..24 {
                    if d == c { continue; }
                    let v4 = v3.mul_gen(d, tab);
                    if v4 == id || v4 == v2 { continue; }
                    p4.entry(v4).or_default().push([v1, v2, v3]);
                }
            }
        }
    }
    PathTables { p3, p4 }
}

enum EmbedOp {
    CommonNb { u: usize, p1: usize, p2: usize, extra_nbs: Vec<usize> },
    Ear3 { p1: usize, u1: usize, u2: usize, p2: usize },
    Ear4 { p1: usize, u1: usize, u2: usize, u3: usize, p2: usize },
    StepTo { u: usize, p: usize, target: usize, max_dist: u8, extra_nbs: Vec<usize> },
    StepFree { u: usize, p: usize, extra_nbs: Vec<usize> },
}

fn plan_embedding_ops(g: &StarGraph, init_placed: &[usize]) -> Vec<EmbedOp> {
    let n = g.n;
    let mut placed_mask = 0u16;
    for &v in init_placed { placed_mask |= 1u16 << v; }
    let mut ops = Vec::new();
    while placed_mask.count_ones() as usize != n {
        let mut best_u = None;
        let mut best_cnt = 1usize;
        for u in 0..n {
            if (placed_mask & (1u16 << u)) != 0 { continue; }
            let cnt = (g.adj[u] & placed_mask).count_ones() as usize;
            if cnt > best_cnt { best_cnt = cnt; best_u = Some(u); }
        }
        if let Some(u) = best_u {
            let nbs: Vec<usize> = (0..n).filter(|&v| ((g.adj[u] & placed_mask) & (1u16 << v)) != 0).collect();
            ops.push(EmbedOp::CommonNb { u, p1: nbs[0], p2: nbs[1], extra_nbs: nbs[2..].to_vec() });
            placed_mask |= 1u16 << u;
            continue;
        }
        let mut best_path: Option<Vec<usize>> = None;
        for s in 0..n {
            if (placed_mask & (1u16 << s)) == 0 { continue; }
            let mut par = [usize::MAX; 12];
            let mut vis = placed_mask;
            let mut q = VecDeque::new();
            for u in 0..n {
                if (g.adj[s] & (1u16 << u)) != 0 && (placed_mask & (1u16 << u)) == 0 {
                    par[u] = s;
                    vis |= 1u16 << u;
                    q.push_back(u);
                }
            }
            while let Some(cur) = q.pop_front() {
                for nxt in 0..n {
                    if (g.adj[cur] & (1u16 << nxt)) == 0 { continue; }
                    if (placed_mask & (1u16 << nxt)) != 0 && nxt != s {
                        let mut path = vec![nxt, cur];
                        let mut x = cur;
                        while par[x] != s { x = par[x]; path.push(x); }
                        path.push(s);
                        path.reverse();
                        if best_path.as_ref().map_or(true, |bp| path.len() < bp.len()) {
                            best_path = Some(path);
                        }
                    } else if (vis & (1u16 << nxt)) == 0 {
                        vis |= 1u16 << nxt;
                        par[nxt] = cur;
                        q.push_back(nxt);
                    }
                }
            }
        }
        if let Some(path) = best_path {
            let edge_len = path.len() - 1;
            if edge_len == 3 {
                let (p1, u1, u2, p2) = (path[0], path[1], path[2], path[3]);
                if (g.adj[u1] & placed_mask) == (1u16 << p1) && (g.adj[u2] & placed_mask) == (1u16 << p2) {
                    ops.push(EmbedOp::Ear3 { p1, u1, u2, p2 });
                    placed_mask |= (1u16 << u1) | (1u16 << u2);
                    continue;
                }
            } else if edge_len == 4 {
                let (p1, u1, u2, u3, p2) = (path[0], path[1], path[2], path[3], path[4]);
                if (g.adj[u1] & placed_mask) == (1u16 << p1)
                    && (g.adj[u2] & placed_mask) == 0
                    && (g.adj[u3] & placed_mask) == (1u16 << p2)
                    && (g.adj[u1] & (1u16 << u3)) == 0
                {
                    ops.push(EmbedOp::Ear4 { p1, u1, u2, u3, p2 });
                    placed_mask |= (1u16 << u1) | (1u16 << u2) | (1u16 << u3);
                    continue;
                }
            }
            let p = path[0];
            let u = path[1];
            let target = *path.last().unwrap();
            let extra: Vec<usize> = (0..n).filter(|&v| v != p && ((g.adj[u] & placed_mask) & (1u16 << v)) != 0).collect();
            ops.push(EmbedOp::StepTo { u, p, target, max_dist: (edge_len - 1) as u8, extra_nbs: extra });
            placed_mask |= 1u16 << u;
        } else {
            let mut picked = None;
            'outer: for u in 0..n {
                if (placed_mask & (1u16 << u)) != 0 { continue; }
                for p in 0..n {
                    if ((g.adj[u] & placed_mask) & (1u16 << p)) != 0 { picked = Some((u, p)); break 'outer; }
                }
            }
            let (u, p) = picked.expect("connected");
            ops.push(EmbedOp::StepFree { u, p, extra_nbs: Vec::new() });
            placed_mask |= 1u16 << u;
        }
    }
    ops
}

fn run_ops(op_idx: usize, ops: &[EmbedOp], pos: &mut [RacgWord; 12], placed_mask: u16, tab: &CoxeterTables, pt: &PathTables, count: &mut u64) {
    if op_idx == ops.len() { *count += 1; return; }
    let not_used = |w: &RacgWord, pos: &[RacgWord; 12], mask: u16| -> bool {
        let mut m = mask;
        while m != 0 {
            let i = m.trailing_zeros() as usize;
            m &= m - 1;
            if pos[i] == *w { return false; }
        }
        true
    };
    let adj_all = |w: &RacgWord, extra: &[usize], pos: &[RacgWord; 12], tab: &CoxeterTables| -> bool {
        extra.iter().all(|&e| w.inv(tab).mul(&pos[e], tab).len == 1)
    };
    match &ops[op_idx] {
        EmbedOp::CommonNb { u, p1, p2, extra_nbs } => {
            let (cands, cnt) = RacgWord::common_neighbors(&pos[*p1], &pos[*p2], tab);
            for i in 0..cnt {
                let w = cands[i];
                if not_used(&w, pos, placed_mask) && adj_all(&w, extra_nbs, pos, tab) {
                    pos[*u] = w;
                    run_ops(op_idx + 1, ops, pos, placed_mask | (1u16 << *u), tab, pt, count);
                }
            }
        }
        EmbedOp::Ear3 { p1, u1, u2, p2 } => {
            let diff = pos[*p1].inv(tab).mul(&pos[*p2], tab);
            if let Some(paths) = pt.p3.get(&diff) {
                let base = pos[*p1];
                let nmask = placed_mask | (1u16 << *u1) | (1u16 << *u2);
                for &[r1, r2] in paths {
                    let w1 = base.mul(&r1, tab);
                    if !not_used(&w1, pos, placed_mask) { continue; }
                    let w2 = base.mul(&r2, tab);
                    if !not_used(&w2, pos, placed_mask) { continue; }
                    pos[*u1] = w1;
                    pos[*u2] = w2;
                    run_ops(op_idx + 1, ops, pos, nmask, tab, pt, count);
                }
            }
        }
        EmbedOp::Ear4 { p1, u1, u2, u3, p2 } => {
            let diff = pos[*p1].inv(tab).mul(&pos[*p2], tab);
            if let Some(paths) = pt.p4.get(&diff) {
                let base = pos[*p1];
                let nmask = placed_mask | (1u16 << *u1) | (1u16 << *u2) | (1u16 << *u3);
                for &[r1, r2, r3] in paths {
                    let w1 = base.mul(&r1, tab);
                    if !not_used(&w1, pos, placed_mask) { continue; }
                    let w2 = base.mul(&r2, tab);
                    if !not_used(&w2, pos, placed_mask) { continue; }
                    let w3 = base.mul(&r3, tab);
                    if !not_used(&w3, pos, placed_mask) { continue; }
                    pos[*u1] = w1;
                    pos[*u2] = w2;
                    pos[*u3] = w3;
                    run_ops(op_idx + 1, ops, pos, nmask, tab, pt, count);
                }
            }
        }
        EmbedOp::StepTo { u, p, target, max_dist, extra_nbs } => {
            let diff_p = pos[*target].inv(tab).mul(&pos[*p], tab);
            let dp = diff_p.len;
            if dp > *max_dist + 1 { return; }
            let nmask = placed_mask | (1u16 << *u);
            if dp == *max_dist + 1 {
                let (descs, cnt) = diff_p.right_descents(tab);
                for i in 0..cnt {
                    let w = pos[*p].mul_gen(descs[i], tab);
                    if not_used(&w, pos, placed_mask) && adj_all(&w, extra_nbs, pos, tab) {
                        pos[*u] = w;
                        run_ops(op_idx + 1, ops, pos, nmask, tab, pt, count);
                    }
                }
            } else {
                for a in 0u8..24 {
                    let w = pos[*p].mul_gen(a, tab);
                    let nd = diff_p.mul_gen(a, tab).len;
                    if nd <= *max_dist && (nd & 1) == (*max_dist & 1) && not_used(&w, pos, placed_mask) && adj_all(&w, extra_nbs, pos, tab) {
                        pos[*u] = w;
                        run_ops(op_idx + 1, ops, pos, nmask, tab, pt, count);
                    }
                }
            }
        }
        EmbedOp::StepFree { u, p, extra_nbs } => {
            let nmask = placed_mask | (1u16 << *u);
            for a in 0u8..24 {
                let w = pos[*p].mul_gen(a, tab);
                if not_used(&w, pos, placed_mask) && adj_all(&w, extra_nbs, pos, tab) {
                    pos[*u] = w;
                    run_ops(op_idx + 1, ops, pos, nmask, tab, pt, count);
                }
            }
        }
    }
}

fn count_embeddings_3434(g: &StarGraph, tab: &CoxeterTables, pt: &PathTables, wf4: &[[u8; 24]]) -> u64 {
    let n = g.n;
    let mut found_c4 = None;
    'c4: for v0 in 0..n {
        for v1 in 0..n {
            if (g.adj[v0] & (1u16 << v1)) == 0 { continue; }
            for v2 in (v1 + 1)..n {
                if (g.adj[v0] & (1u16 << v2)) == 0 { continue; }
                let common = (g.adj[v1] & g.adj[v2]) & !(1u16 << v0);
                if common != 0 {
                    found_c4 = Some((v0, v1, v2, common.trailing_zeros() as usize));
                    break 'c4;
                }
            }
        }
    }
    if let Some((v0, v1, v2, v3)) = found_c4 {
        let mut pos = [RacgWord::ID; 12];
        pos[v0] = RacgWord::ID;
        pos[v1] = RacgWord::ID.mul_gen(0, tab);
        pos[v2] = RacgWord::ID.mul_gen(4, tab);
        pos[v3] = pos[v1].mul_gen(4, tab);
        let ops = plan_embedding_ops(g, &[v0, v1, v2, v3]);
        let mask = (1u16 << v0) | (1u16 << v1) | (1u16 << v2) | (1u16 << v3);
        let mut cnt = 0u64;
        run_ops(0, &ops, &mut pos, mask, tab, pt, &mut cnt);
        let total_labeled = cnt * 192;
        assert_eq!(total_labeled % g.aut_size, 0);
        return total_labeled / g.aut_size;
    }
    let v0 = (0..n).max_by_key(|&u| g.adj[u].count_ones()).unwrap();
    let nbs0: Vec<usize> = (0..n).filter(|&v| (g.adj[v0] & (1u16 << v)) != 0).collect();
    let (v1, v2) = (nbs0[0], nbs0[1]);
    let (v3, v3_parent_is_v0) = if nbs0.len() >= 3 {
        (nbs0[2], true)
    } else {
        ((g.adj[v1] & !(1u16 << v0)).trailing_zeros() as usize, false)
    };
    let ops = plan_embedding_ops(g, &[v0, v1, v2, v3]);
    let mask = (1u16 << v0) | (1u16 << v1) | (1u16 << v2) | (1u16 << v3);
    let stab0: Vec<&[u8; 24]> = wf4.iter().filter(|p| p[0] == 0).collect();
    let mut seen_pair = [[false; 24]; 24];
    let mut total_labeled = 0u64;
    for b in 1u8..24 {
        for c in 0u8..24 {
            if v3_parent_is_v0 { if c == 0 || c == b { continue; } } else if c == 0 { continue; }
            if seen_pair[b as usize][c as usize] { continue; }
            let mut orb_size = 0u64;
            for p in &stab0 {
                let pb = p[b as usize] as usize;
                let pc = p[c as usize] as usize;
                if !seen_pair[pb][pc] { seen_pair[pb][pc] = true; orb_size += 1; }
            }
            let mut pos = [RacgWord::ID; 12];
            pos[v0] = RacgWord::ID;
            pos[v1] = RacgWord::ID.mul_gen(0, tab);
            pos[v2] = RacgWord::ID.mul_gen(b, tab);
            pos[v3] = if v3_parent_is_v0 { RacgWord::ID.mul_gen(c, tab) } else { pos[v1].mul_gen(c, tab) };
            let mut cnt = 0u64;
            run_ops(0, &ops, &mut pos, mask, tab, pt, &mut cnt);
            total_labeled += cnt * 24 * orb_size;
        }
    }
    assert_eq!(total_labeled % g.aut_size, 0);
    total_labeled / g.aut_size
}

fn invert_series_from_inv_chi(inv_chi: &Poly) -> Poly {
    let mut one = poly_zero();
    one[0] = 1;
    poly_div_unit(&one, inv_chi)
}

// =================================================================================================
// 5. PART 2B: DLOG-PADE & RATIO EXTRAPOLATION
// =================================================================================================

struct DlogPadePole {
    deg_l: usize,
    deg_m: usize,
    x_crit: f64,
    gamma_exp: f64,
    valid: bool,
}

fn solve_linear_system(a: Vec<Vec<f64>>, b: Vec<f64>) -> Option<Vec<f64>> {
    let n = b.len();
    let mut flat = Vec::with_capacity(n * n);
    for row in &a {
        flat.extend_from_slice(row);
    }
    solve_linear_real(n, &flat, &b)
}

/// Compute Dlog-Pade [L/M] of S(x) = sum_{n=0}^{12} c_n x^n (where L + M <= 11).
/// Uses normalized variable y = scale * x (with scale = 23.0 for {3,4,3,4} or 3.0 for Z^2) for rock-solid conditioning!
fn dlog_pade_approximant(coeffs: &[i128; 13], scale: f64, deg_l: usize, deg_m: usize, target_y_lo: f64, target_y_hi: f64) -> DlogPadePole {
    let mut s = [0.0f64; 13];
    let mut sp = [0.0f64; 12];
    let mut pow_s = 1.0f64;
    for n in 0..=12 {
        s[n] = (coeffs[n] as f64) / pow_s;
        pow_s *= scale;
    }
    for n in 0..12 {
        sp[n] = ((n + 1) as f64) * s[n + 1];
    }
    // d(y) = S'(y) / S(y) up to y^11
    let mut d = [0.0f64; 12];
    for k in 0..12 {
        let mut acc = sp[k];
        for j in 1..=k {
            acc -= d[k - j] * s[j];
        }
        d[k] = acc / s[0];
    }
    // Solve Q(y) d(y) = P(y) + O(y^{L+M+1}), Q(y) = 1 + q_1 y + ... + q_M y^M
    // For k = L+1 ..= L+M: sum_{j=1}^M q_j d[k - j] = -d[k]
    let mut mat = vec![vec![0.0f64; deg_m]; deg_m];
    let mut rhs = vec![0.0f64; deg_m];
    for r in 0..deg_m {
        let k = deg_l + 1 + r;
        rhs[r] = -d[k];
        for j in 1..=deg_m {
            mat[r][j - 1] = if k >= j { d[k - j] } else { 0.0 };
        }
    }
    let Some(q_tail) = solve_linear_system(mat, rhs) else {
        return DlogPadePole { deg_l, deg_m, x_crit: f64::NAN, gamma_exp: f64::NAN, valid: false };
    };
    let mut q = vec![1.0f64];
    q.extend_from_slice(&q_tail);
    let mut p = vec![0.0f64; deg_l + 1];
    for k in 0..=deg_l {
        let mut acc = 0.0;
        for j in 0..=deg_m.min(k) {
            acc += q[j] * d[k - j];
        }
        p[k] = acc;
    }
    let eval_q = |y: f64| -> (f64, f64) {
        let mut v = 0.0;
        let mut dv = 0.0;
        let mut py = 1.0;
        for (j, &qj) in q.iter().enumerate() {
            v += qj * py;
            if j >= 1 { dv += (j as f64) * qj * (py / y); }
            py *= y;
        }
        (v, dv)
    };
    let eval_p = |y: f64| -> f64 {
        let mut v = 0.0;
        let mut py = 1.0;
        for &pj in &p { v += pj * py; py *= y; }
        v
    };
    // Scan [target_y_lo, target_y_hi] for sign changes of Q(y) and refine by bisection + Newton
    let steps = 4000usize;
    let mut best_y = None;
    let mut best_gamma = 0.0;
    let mut prev_y = target_y_lo;
    let mut prev_q = eval_q(prev_y).0;
    for st in 1..=steps {
        let cy = target_y_lo + (target_y_hi - target_y_lo) * (st as f64) / (steps as f64);
        let cq = eval_q(cy).0;
        if prev_q * cq <= 0.0 {
            let mut a = prev_y;
            let mut b = cy;
            let mut qa = prev_q;
            for _ in 0..60 {
                let mid = 0.5 * (a + b);
                let qm = eval_q(mid).0;
                if qa * qm <= 0.0 { b = mid; } else { a = mid; qa = qm; }
            }
            let y_root = 0.5 * (a + b);
            let (_, dq) = eval_q(y_root);
            let pv = eval_p(y_root);
            let gamma = -pv / dq;
            // Reject spurious Froissart defect poles (residue ~ 0)
            if gamma > 0.3 && gamma < 3.0 {
                if best_y.map_or(true, |by: f64| (y_root - 1.0).abs() < (by - 1.0).abs()) {
                    best_y = Some(y_root);
                    best_gamma = gamma;
                }
            }
        }
        prev_y = cy;
        prev_q = cq;
    }
    match best_y {
        Some(yr) => DlogPadePole { deg_l, deg_m, x_crit: yr / scale, gamma_exp: best_gamma, valid: true },
        None => DlogPadePole { deg_l, deg_m, x_crit: f64::NAN, gamma_exp: f64::NAN, valid: false },
    }
}

struct SeriesAnalysis {
    ratios_4_to_12: Vec<f64>,
    neville_12: f64,
    pade_poles: Vec<DlogPadePole>,
    x_crit_median: f64,
    gamma_median: f64,
}

fn analyze_series(coeffs: &[i128; 13], scale: f64, y_lo: f64, y_hi: f64) -> SeriesAnalysis {
    let mut ratios = Vec::new();
    for n in 4..=12 {
        ratios.push((coeffs[n] as f64) / (coeffs[n - 1] as f64));
    }
    let r11 = (coeffs[11] as f64) / (coeffs[10] as f64);
    let r12 = (coeffs[12] as f64) / (coeffs[11] as f64);
    let neville_12 = 12.0 * r12 - 11.0 * r11;
    let specs = [(4, 4), (5, 4), (4, 5), (5, 5), (6, 5), (5, 6)];
    let mut poles = Vec::new();
    let mut xs = Vec::new();
    let mut gs = Vec::new();
    for &(l, m) in &specs {
        let pole = dlog_pade_approximant(coeffs, scale, l, m, y_lo, y_hi);
        if pole.valid {
            xs.push(pole.x_crit);
            gs.push(pole.gamma_exp);
        }
        poles.push(pole);
    }
    xs.sort_by(|a, b| a.partial_cmp(b).unwrap());
    gs.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let med = |v: &[f64]| -> f64 {
        if v.is_empty() { 1.0 / neville_12 } else if v.len() % 2 == 1 { v[v.len() / 2] } else { 0.5 * (v[v.len() / 2 - 1] + v[v.len() / 2]) }
    };
    SeriesAnalysis {
        ratios_4_to_12: ratios,
        neville_12,
        pade_poles: poles,
        x_crit_median: med(&xs),
        gamma_median: med(&gs),
    }
}

// =================================================================================================
// 6. PART 2C: 24-CELL KIKUCHI CVM FREE-ENERGY FUNCTIONALS (ISING BETHE/C4/Q3 & POTTS-3 BETHE/C4)
// =================================================================================================

/// Exact Ising Bethe-Peierls paramagnetic reduced free energy f(v) = ln(Z / (2^N cosh^{12N} beta)) / N = 0!
/// Exact Ising 4-cycle CVM (c_sq=24, c_e=-84, c_v=73) returns (reduced_free_energy, inv_chi_schur).
fn cvm_ising_square(beta: f64, z: f64, n_sq: f64) -> (f64, f64) {
    let base_f = 2.0f64.ln() + 0.5 * z * beta.cosh().ln();
    if n_sq == 0.0 {
        return (0.0, (1.0 - z) + z / (1.0 + beta.tanh()));
    }
    let c_sq = n_sq;
    let c_e = 0.5 * z - 4.0 * n_sq;
    let c_v = 1.0 + 4.0 * n_sq - z;
    let orbits: [(f64, f64, f64, f64, f64, f64); 4] = [
        (2.0, 4.0, 2.0, 1.0, 4.0, 4.0),
        (8.0, 0.0, 0.0, -1.0, 2.0, -2.0),
        (4.0, 0.0, -2.0, 1.0, 0.0, 0.0),
        (2.0, -4.0, 2.0, 1.0, 0.0, 0.0),
    ];
    let mut z0 = 0.0;
    let mut s1 = 0.0;
    let mut s2 = 0.0;
    let mut s4 = 0.0;
    for &(mult, e1, e2, e4, _, _) in &orbits {
        let w = mult * (beta * e1).exp();
        z0 += w;
        s1 += w * e1 * 0.25;
        s2 += w * e2 * 0.5;
        s4 += w * e4;
    }
    let (mut c1, mut c2, mut c4) = (s1 / z0, s2 / z0, s4 / z0);
    for _ in 0..60 {
        let mut p = [0.0f64; 4];
        for i in 0..4 {
            let (_, e1, e2, e4, _, _) = orbits[i];
            p[i] = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        }
        let mut g = [-0.5 * z * beta + 0.5 * c_e * ((1.0 + c1) / (1.0 - c1)).ln(), 0.0, 0.0];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits[i];
            let lp = p[i].ln();
            g[0] += (c_sq / 16.0) * mult * e1 * lp;
            g[1] += (c_sq / 16.0) * mult * e2 * lp;
            g[2] += (c_sq / 16.0) * mult * e4 * lp;
        }
        if (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]).sqrt() < 1e-14 { break; }
        let mut jm = [[0.0f64; 3]; 3];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits[i];
            let v = [e1, e2, e4];
            let w = ((c_sq / 256.0) * mult) / p[i];
            for a in 0..3 { for b in 0..3 { jm[a][b] += w * v[a] * v[b]; } }
        }
        jm[0][0] += c_e / (1.0 - c1 * c1);
        let det = jm[0][0] * (jm[1][1] * jm[2][2] - jm[1][2] * jm[2][1])
            - jm[0][1] * (jm[1][0] * jm[2][2] - jm[1][2] * jm[2][0])
            + jm[0][2] * (jm[1][0] * jm[2][1] - jm[1][1] * jm[2][0]);
        let inv = [
            [(jm[1][1] * jm[2][2] - jm[1][2] * jm[2][1]) / det, (jm[0][2] * jm[2][1] - jm[0][1] * jm[2][2]) / det, (jm[0][1] * jm[1][2] - jm[0][2] * jm[1][1]) / det],
            [(jm[1][2] * jm[2][0] - jm[1][0] * jm[2][2]) / det, (jm[0][0] * jm[2][2] - jm[0][2] * jm[2][0]) / det, (jm[0][2] * jm[1][0] - jm[0][0] * jm[1][2]) / det],
            [(jm[1][0] * jm[2][1] - jm[1][1] * jm[2][0]) / det, (jm[0][1] * jm[2][0] - jm[0][0] * jm[2][1]) / det, (jm[0][0] * jm[1][1] - jm[0][1] * jm[1][0]) / det],
        ];
        let d0 = inv[0][0] * g[0] + inv[0][1] * g[1] + inv[0][2] * g[2];
        let d1 = inv[1][0] * g[0] + inv[1][1] * g[1] + inv[1][2] * g[2];
        let d2 = inv[2][0] * g[0] + inv[2][1] * g[1] + inv[2][2] * g[2];
        let mut step = 1.0;
        while step > 1e-6 {
            let (nc1, nc2, nc4) = (c1 - step * d0, c2 - step * d1, c4 - step * d2);
            let mut ok = nc1.abs() < 1.0;
            if ok {
                for &(_, e1, e2, e4, _, _) in &orbits {
                    if 1.0 + nc1 * e1 + nc2 * e2 + nc4 * e4 <= 1e-12 { ok = false; break; }
                }
            }
            if ok { c1 = nc1; c2 = nc2; c4 = nc4; break; }
            step *= 0.5;
        }
    }
    let mut s_sq = 0.0;
    let mut h_mm = c_v + (2.0 * c_e) / (1.0 + c1);
    let mut h_mt = 0.0;
    let mut h_tt = 0.0;
    for &(mult, e1, e2, e4, m1, m3) in &orbits {
        let pi = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        s_sq -= mult * pi * pi.ln();
        let w = ((c_sq / 256.0) * mult) / pi;
        h_mm += w * m1 * m1;
        h_mt += w * m1 * m3;
        h_tt += w * m3 * m3;
    }
    let p_plus = 0.25 * (1.0 + c1);
    let p_minus = 0.25 * (1.0 - c1);
    let s_e = -2.0 * p_plus * p_plus.ln() - 2.0 * p_minus * p_minus.ln();
    let s_v = 2.0f64.ln();
    let full_f = 0.5 * z * beta * c1 + c_sq * s_sq + c_e * s_e + c_v * s_v;
    (full_f - base_f, h_mm - (h_mt * h_mt) / h_tt)
}

/// Exact 3-Cube Q_3 (4-cycle + 6-cycle octahedral-edge-dual) Kikuchi CVM on {3,4,3,4}.
/// Mobius weights: (c_cube, c_sq, c_e, c_v) = (12, -48, 60, -23).
fn cvm_ising_cube(beta: f64, z: f64, n_cube: f64, n_sq: f64) -> (f64, f64) {
    let base_f = 2.0f64.ln() + 0.5 * z * beta.cosh().ln();
    if n_cube == 0.0 {
        return cvm_ising_square(beta, z, n_sq);
    }
    let c_cube = n_cube;
    let c_sq = n_sq - 6.0 * n_cube;
    let c_e = 0.5 * z - 4.0 * n_sq + 12.0 * n_cube;
    let c_v = 1.0 - z + 4.0 * n_sq - 8.0 * n_cube;
    let edges: [(usize, usize); 12] = [
        (0, 1), (2, 3), (4, 5), (6, 7),
        (0, 2), (1, 3), (4, 6), (5, 7),
        (0, 4), (1, 5), (2, 6), (3, 7),
    ];
    let fdiags: [(usize, usize); 12] = [
        (0, 3), (1, 2), (4, 7), (5, 6),
        (0, 5), (1, 4), (2, 7), (3, 6),
        (0, 6), (2, 4), (1, 7), (3, 5),
    ];
    let faces: [[usize; 4]; 6] = [
        [0, 1, 3, 2], [4, 5, 7, 6],
        [0, 1, 5, 4], [2, 3, 7, 6],
        [0, 2, 6, 4], [1, 3, 7, 5],
    ];
    let mut cfg = [(0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64); 256];
    for mask in 0..256usize {
        let mut s = [0.0f64; 8];
        for v in 0..8 { s[v] = if ((mask >> v) & 1) == 0 { 1.0 } else { -1.0 }; }
        let mut e1 = 0.0;
        for &(u, v) in &edges { e1 += s[u] * s[v]; }
        let mut e2 = 0.0;
        for &(u, v) in &fdiags { e2 += s[u] * s[v]; }
        let mut e4 = 0.0;
        let mut m3 = 0.0;
        for f in &faces {
            let p = s[f[0]] * s[f[1]] * s[f[2]] * s[f[3]];
            e4 += p;
            m3 += p * (s[f[0]] + s[f[1]] + s[f[2]] + s[f[3]]);
        }
        let m1: f64 = s.iter().sum::<f64>() / 8.0;
        cfg[mask] = (e1, e2, e4, m1, m3 / 24.0);
    }
    let orbits_sq: [(f64, f64, f64, f64, f64, f64); 4] = [
        (2.0, 4.0, 2.0, 1.0, 1.0, 1.0),
        (8.0, 0.0, 0.0, -1.0, 0.5, -0.5),
        (4.0, 0.0, -2.0, 1.0, 0.0, 0.0),
        (2.0, -4.0, 2.0, 1.0, 0.0, 0.0),
    ];
    let (mut l1, mut l2, mut l4) = (beta, 0.0, 0.0);
    let (mut c1, mut c2, mut c4) = (0.0, 0.0, 0.0);
    let mut zc_final = 1.0;
    for _ in 0..45 {
        let mut zc = 0.0;
        let mut m_e = [0.0f64; 3];
        let mut s_ee = [[0.0f64; 3]; 3];
        for &(e1, e2, e4, _, _) in &cfg {
            let w = (l1 * e1 + l2 * e2 + l4 * e4).exp();
            zc += w;
            let v = [e1, e2, e4];
            for a in 0..3 {
                m_e[a] += w * v[a];
                for b in 0..3 { s_ee[a][b] += w * v[a] * v[b]; }
            }
        }
        zc_final = zc;
        for a in 0..3 { m_e[a] /= zc; }
        c1 = m_e[0] / 12.0;
        c2 = m_e[1] / 12.0;
        c4 = m_e[2] / 6.0;
        let scales = [12.0, 12.0, 6.0];
        let mut dc_dl = [[0.0f64; 3]; 3];
        for a in 0..3 {
            for b in 0..3 { dc_dl[a][b] = (s_ee[a][b] / zc - m_e[a] * m_e[b]) / scales[a]; }
        }
        let mut p_sq = [0.0f64; 4];
        for i in 0..4 {
            let (_, e1, e2, e4, _, _) = orbits_sq[i];
            p_sq[i] = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        }
        let mut g = [
            c_cube * 12.0 * l1 + 0.5 * c_e * ((1.0 + c1) / (1.0 - c1)).ln() - 0.5 * z * beta,
            c_cube * 12.0 * l2,
            c_cube * 6.0 * l4,
        ];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits_sq[i];
            let lp = p_sq[i].ln();
            g[0] += (c_sq / 16.0) * mult * e1 * lp;
            g[1] += (c_sq / 16.0) * mult * e2 * lp;
            g[2] += (c_sq / 16.0) * mult * e4 * lp;
        }
        if (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]).sqrt() < 1e-13 { break; }
        let mut dg_dc = [[0.0f64; 3]; 3];
        for i in 0..4 {
            let (mult, e1, e2, e4, _, _) = orbits_sq[i];
            let v = [e1, e2, e4];
            let w = ((c_sq / 256.0) * mult) / p_sq[i];
            for a in 0..3 { for b in 0..3 { dg_dc[a][b] += w * v[a] * v[b]; } }
        }
        dg_dc[0][0] += c_e / (1.0 - c1 * c1);
        let mut jm = [[0.0f64; 3]; 3];
        for a in 0..3 {
            jm[a][a] = c_cube * scales[a];
            for b in 0..3 { for k in 0..3 { jm[a][b] += dg_dc[a][k] * dc_dl[k][b]; } }
        }
        let det = jm[0][0] * (jm[1][1] * jm[2][2] - jm[1][2] * jm[2][1])
            - jm[0][1] * (jm[1][0] * jm[2][2] - jm[1][2] * jm[2][0])
            + jm[0][2] * (jm[1][0] * jm[2][1] - jm[1][1] * jm[2][0]);
        let inv = [
            [(jm[1][1] * jm[2][2] - jm[1][2] * jm[2][1]) / det, (jm[0][2] * jm[2][1] - jm[0][1] * jm[2][2]) / det, (jm[0][1] * jm[1][2] - jm[0][2] * jm[1][1]) / det],
            [(jm[1][2] * jm[2][0] - jm[1][0] * jm[2][2]) / det, (jm[0][0] * jm[2][2] - jm[0][2] * jm[2][0]) / det, (jm[0][2] * jm[1][0] - jm[0][0] * jm[1][2]) / det],
            [(jm[1][0] * jm[2][1] - jm[1][1] * jm[2][0]) / det, (jm[0][1] * jm[2][0] - jm[0][0] * jm[2][1]) / det, (jm[0][0] * jm[1][1] - jm[0][1] * jm[1][0]) / det],
        ];
        l1 -= inv[0][0] * g[0] + inv[0][1] * g[1] + inv[0][2] * g[2];
        l2 -= inv[1][0] * g[0] + inv[1][1] * g[1] + inv[1][2] * g[2];
        l4 -= inv[2][0] * g[0] + inv[2][1] * g[1] + inv[2][2] * g[2];
    }
    let s_cube = zc_final.ln() - (12.0 * l1 * c1 + 12.0 * l2 * c2 + 6.0 * l4 * c4);
    let mut s_sq = 0.0;
    for &(mult, e1, e2, e4, _, _) in &orbits_sq {
        let p = (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        s_sq -= mult * p * p.ln();
    }
    let p_plus = 0.25 * (1.0 + c1);
    let p_minus = 0.25 * (1.0 - c1);
    let s_e = -2.0 * p_plus * p_plus.ln() - 2.0 * p_minus * p_minus.ln();
    let s_v = 2.0f64.ln();
    let full_f = 0.5 * z * beta * c1 + c_cube * s_cube + c_sq * s_sq + c_e * s_e + c_v * s_v;

    let mut zc = 0.0;
    let mut cv_c = [[0.0f64; 2]; 2];
    for &(e1, e2, e4, m1, m3) in &cfg {
        let w = (l1 * e1 + l2 * e2 + l4 * e4).exp();
        zc += w;
        cv_c[0][0] += w * m1 * m1;
        cv_c[0][1] += w * m1 * m3;
        cv_c[1][1] += w * m3 * m3;
    }
    cv_c[0][0] /= zc; cv_c[0][1] /= zc; cv_c[1][0] = cv_c[0][1]; cv_c[1][1] /= zc;
    let det_c = cv_c[0][0] * cv_c[1][1] - cv_c[0][1] * cv_c[0][1];
    let mut cv_s = [[0.0f64; 2]; 2];
    for &(mult, e1, e2, e4, m1, m3) in &orbits_sq {
        let p = mult * (1.0 + c1 * e1 + c2 * e2 + c4 * e4) / 16.0;
        cv_s[0][0] += p * m1 * m1;
        cv_s[0][1] += p * m1 * m3;
        cv_s[1][1] += p * m3 * m3;
    }
    let det_s = cv_s[0][0] * cv_s[1][1] - cv_s[0][1] * cv_s[0][1];
    let h00 = c_cube * (cv_c[1][1] / det_c) + c_sq * (cv_s[1][1] / det_s) + c_e * (2.0 / (1.0 + c1)) + c_v;
    let h01 = c_cube * (-cv_c[0][1] / det_c) + c_sq * (-cv_s[0][1] / det_s);
    let h11 = c_cube * (cv_c[0][0] / det_c) + c_sq * (cv_s[0][0] / det_s);
    (full_f - base_f, h00 - (h01 * h01) / h11)
}

/// Exact Potts-3 (q = 3) 4-cycle Kikuchi CVM paramagnetic free energy & stability Hessian.
/// Returns (reduced_free_energy_above_bethe, inv_chi_schur).
fn cvm_potts3_square(beta: f64, z: f64, n_sq: f64) -> (f64, f64) {
    let base_f = 3.0f64.ln() + 0.5 * z * ((beta.exp() + 2.0) / 3.0).ln();
    let u = (beta.exp() - 1.0) / (beta.exp() + 2.0);
    if n_sq == 0.0 {
        return (0.0, 2.0 * (1.0 - (z - 1.0) * u) / (1.0 + u));
    }
    let c_sq = n_sq;
    let c_e = 0.5 * z - 4.0 * n_sq;
    let c_v = 1.0 + 4.0 * n_sq - z;
    // Exact 6 S_3 x D_4 orbits of C_4 (81 configs): (mult, e1_matching_edges)
    let orbits: [(f64, f64); 6] = [
        (3.0, 4.0), (24.0, 2.0), (12.0, 2.0), (6.0, 0.0), (24.0, 1.0), (12.0, 0.0),
    ];
    let re_of = |lam: f64| -> (f64, f64, f64) {
        let mut zq = 0.0;
        let mut e1_sum = 0.0;
        let mut e1_sq = 0.0;
        for &(m, e1) in &orbits {
            let w = m * (lam * e1).exp();
            zq += w;
            e1_sum += w * e1;
            e1_sq += w * e1 * e1;
        }
        let mean_e1 = e1_sum / zq;
        let var_e1 = e1_sq / zq - mean_e1 * mean_e1;
        (mean_e1 / 4.0, var_e1 / 4.0, zq)
    };
    // Solve g(lam) = 0.5*z*beta - 4*c_sq*lam - c_e * ln(2*re/(1-re)) = 0 by Newton!
    let mut lam = beta;
    for _ in 0..50 {
        let (re, dre_dlam, _) = re_of(lam);
        let g = 0.5 * z * beta - 4.0 * c_sq * lam - c_e * ((2.0 * re) / (1.0 - re)).ln();
        if g.abs() < 1e-14 { break; }
        let dg = -4.0 * c_sq - c_e * dre_dlam / (re * (1.0 - re));
        lam -= g / dg;
    }
    let (re, _, zq) = re_of(lam);
    let s_sq = zq.ln() - 4.0 * lam * re;
    let s_e = -re * (re / 3.0).ln() - (1.0 - re) * ((1.0 - re) / 6.0).ln();
    let s_v = 3.0f64.ln();
    let full_f = 0.5 * z * beta * re + c_sq * s_sq + c_e * s_e + c_v * s_v;

    // Exact 2x2 odd-mode covariance over all 81 configurations of C_4 (m1 = avg phi, m3 = edge-coupled odd mode)
    let phi = [1.0f64, -0.5, -0.5];
    let mut cov = [[0.0f64; 2]; 2];
    let mut z81 = 0.0;
    for s0 in 0..3usize {
        for s1 in 0..3usize {
            for s2 in 0..3usize {
                for s3 in 0..3usize {
                    let e1 = usize::from(s0 == s1) + usize::from(s1 == s2) + usize::from(s2 == s3) + usize::from(s3 == s0);
                    let w = (lam * (e1 as f64)).exp();
                    z81 += w;
                    let m1 = 0.25 * (phi[s0] + phi[s1] + phi[s2] + phi[s3]);
                    // Edge-correlated odd observable m2 = avg_{(a,b)} delta(s_a, s_b) * (phi(s_a) + phi(s_b))/2
                    let mut m2 = 0.0;
                    if s0 == s1 { m2 += phi[s0]; }
                    if s1 == s2 { m2 += phi[s1]; }
                    if s2 == s3 { m2 += phi[s2]; }
                    if s3 == s0 { m2 += phi[s3]; }
                    m2 *= 0.25;
                    cov[0][0] += w * m1 * m1;
                    cov[0][1] += w * m1 * m2;
                    cov[1][1] += w * m2 * m2;
                }
            }
        }
    }
    cov[0][0] /= z81; cov[0][1] /= z81; cov[1][0] = cov[0][1]; cov[1][1] /= z81;
    // Edge covariance of (m1_e, m2_e) where m1_e = (phi_a+phi_b)/2, m2_e = delta(a,b)*phi_a
    // Wait: for edge, m1_e and m2_e are collinear on equal states? Check:
    // Equal states (prob re): phi_a = phi_b -> m1_e = phi_a, m2_e = phi_a. Var = re * (1/2)
    // Unequal states (prob 1-re): phi_a + phi_b = -phi_c -> m1_e = -phi_c/2, m2_e = 0. Var(m1_e) = (1-re) * (1/8)
    // So Cov_e = [[(4*re + (1-re))/8, re/2], [re/2, re/2]] = [[(1+3*re)/8, re/2], [re/2, re/2]]!
    let cov_e00 = (1.0 + 3.0 * re) / 8.0;
    let cov_e01 = 0.5 * re;
    let cov_e11 = 0.5 * re;
    let det_e = cov_e00 * cov_e11 - cov_e01 * cov_e01;
    let det_s = cov[0][0] * cov[1][1] - cov[0][1] * cov[0][1];
    // Vertex: Var(phi) = 1/2 -> H_v = 2
    let h00 = c_sq * (cov[1][1] / det_s) + c_e * (cov_e11 / det_e) + c_v * 2.0;
    let h01 = c_sq * (-cov[0][1] / det_s) + c_e * (-cov_e01 / det_e);
    let h11 = c_sq * (cov[0][0] / det_s) + c_e * (cov_e00 / det_e);
    (full_f - base_f, h00 - (h01 * h01) / h11)
}

// =================================================================================================
// 7. PART 3: DETERMINISTIC CAVITY / BP VARIANCE PROPAGATION ON EXACT B_3(O^+(5, F_11))
// =================================================================================================

struct B3QuotientGraph {
    n_sites: usize,
    dist: Vec<u8>,
    adj: Vec<Vec<usize>>,
    missing_deg: Vec<usize>,
}

fn build_b3_o5_f11() -> B3QuotientGraph {
    let p = 11i32;
    let id = mat5_id();
    let mut seen: HashMap<(u128, u128), usize> = HashMap::with_capacity(12_000);
    let mut mats: Vec<Mat5> = Vec::with_capacity(9_000);
    let mut dist: Vec<u8> = Vec::with_capacity(9_000);
    seen.insert(mat5_key_u128(&id, p), 0);
    mats.push(id);
    dist.push(0);
    let mut head = 0usize;
    while head < mats.len() {
        let d = dist[head];
        if d >= 3 { head += 1; continue; }
        let cur = mats[head];
        head += 1;
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &cur, p);
            let k = mat5_key_u128(&nxt, p);
            if let std::collections::hash_map::Entry::Vacant(e) = seen.entry(k) {
                let nid = mats.len();
                e.insert(nid);
                mats.push(nxt);
                dist.push(d + 1);
            }
        }
    }
    let n = mats.len();
    assert_eq!(n, 8857);
    let mut adj = vec![Vec::new(); n];
    let mut missing_deg = vec![0usize; n];
    for u in 0..n {
        for a in 0..24 {
            let nxt = apply_refl_mat5_left(a, &mats[u], p);
            if let Some(&v) = seen.get(&mat5_key_u128(&nxt, p)) {
                adj[u].push(v);
            } else {
                missing_deg[u] += 1;
            }
        }
    }
    B3QuotientGraph { n_sites: n, dist, adj, missing_deg }
}

struct BpPhasePoint {
    beta: f64,
    ferro_wired_m_core: f64,
    ferro_free_m_core: f64,
    sg_linear_growth_rate: f64,
    sg_q_ea_core: f64,
    sg_bp_var_h_core: f64,
    bethe_sg_growth_rate: f64,
    regime: &'static str,
}

fn run_cavity_bp_o5_f11(graph: &B3QuotientGraph, smoke: bool) -> Vec<BpPhasePoint> {
    let n = graph.n_sites;
    // Build directed edge table
    let mut edge_u = Vec::new();
    let mut edge_v = Vec::new();
    let mut edge_sign = Vec::new();
    let mut out_edges: Vec<Vec<usize>> = vec![Vec::new(); n];
    let mut rev_edge = Vec::new();
    let mut pair_to_eid: HashMap<(usize, usize), usize> = HashMap::new();
    for u in 0..n {
        for &v in &graph.adj[u] {
            let eid = edge_u.len();
            edge_u.push(u);
            edge_v.push(v);
            edge_sign.push(det_edge_sign(BASE_SEED, u, v));
            out_edges[u].push(eid);
            pair_to_eid.insert((u, v), eid);
        }
    }
    let m_dir = edge_u.len();
    rev_edge.resize(m_dir, 0);
    for eid in 0..m_dir {
        rev_edge[eid] = pair_to_eid[&(edge_v[eid], edge_u[eid])];
    }
    // Interior core vertices: B_2 (dist <= 2, 481 sites with full degree 24!)
    let core_sites: Vec<usize> = (0..n).filter(|&u| graph.dist[u] <= 2).collect();
    // Interior directed edges (u -> v with dist[u] <= 1 and dist[v] <= 2) for self-consistent cavity boundary pool
    let core_edges: Vec<usize> = (0..m_dir).filter(|&e| graph.dist[edge_u[e]] <= 1 && graph.dist[edge_v[e]] <= 2).collect();
    // Cleanly brackets both beta_u = 0.043536 (0.0435 vs 0.055) and beta_SG = 0.212107 (0.210 vs 0.220)
    let betas: [f64; 11] = [0.030, 0.040, 0.0435, 0.055, 0.100, 0.180, 0.210, 0.220, 0.240, 0.300, 0.450];
    let max_ferro_iters = 400usize;
    let lin_realizations = if smoke { 4usize } else { 6usize };
    let lin_warmup = 6usize;
    let lin_window = if smoke { 12usize } else { 16usize };
    let nl_iters = if smoke { 48usize } else { 80usize };
    let nl_avg_tail = 8usize;
    let mut out = Vec::with_capacity(betas.len());

    let mut h_cur = vec![0.0f64; m_dir];
    let mut h_nxt = vec![0.0f64; m_dir];
    let mut msg_buf = vec![0.0f64; m_dir];
    // Precompute deterministic quenched +/-J sign realizations and beta-independent
    // multi-step geometric-mean (Lyapunov) linear variance growth factor Lambda_SG^(0)
    // (since h_{t+1} = tanh(beta) * B_J h_t scales variance by tanh^2(beta) at every step).
    let pool_len = core_edges.len();
    let mut log_rate_sum = 0.0;
    let mut log_rate_cnt = 0usize;
    for r in 0..lin_realizations {
        let seed_r = BASE_SEED ^ ((r as u64).wrapping_add(1).wrapping_mul(GOLDEN64));
        let mut sgn_r = Vec::with_capacity(m_dir);
        for e in 0..m_dir {
            sgn_r.push(det_edge_sign(seed_r, edge_u[e], edge_v[e]));
        }
        let init_seed = BASE_SEED ^ 0xA5A5 ^ ((r as u64).wrapping_mul(MIX_MUL2));
        for e in 0..m_dir {
            h_cur[e] = det_edge_sign(init_seed, e, edge_v[e]) * 1e-4;
        }
        for it in 0..(lin_warmup + lin_window) {
            let var_before: f64 = core_edges.iter().map(|&e| h_cur[e] * h_cur[e]).sum::<f64>() / (pool_len as f64);
            let step_tag = ((r as u64) << 48) ^ ((it as u64) << 32);
            for u in 0..n {
                let mut total = 0.0;
                let md = graph.missing_deg[u];
                for k in 0..md {
                    let pick = (mix64(BASE_SEED ^ ((u as u64) << 16) ^ (k as u64) ^ step_tag) as usize) % pool_len;
                    let sgn = det_edge_sign(BASE_SEED ^ 0x55AA ^ ((r as u64) << 24), u * 31 + k, it + 7);
                    total += sgn * h_cur[core_edges[pick]];
                }
                for &out_e in &out_edges[u] {
                    let in_e = rev_edge[out_e];
                    total += sgn_r[in_e] * h_cur[in_e];
                }
                for &out_e in &out_edges[u] {
                    let in_e = rev_edge[out_e];
                    h_nxt[out_e] = total - sgn_r[in_e] * h_cur[in_e];
                }
            }
            let var_after: f64 = core_edges.iter().map(|&e| h_nxt[e] * h_nxt[e]).sum::<f64>() / (pool_len as f64);
            if var_before > 1e-30 && var_after > 1e-30 {
                if it >= lin_warmup {
                    log_rate_sum += (var_after / var_before).ln();
                    log_rate_cnt += 1;
                }
                let norm = (var_after / 1e-8).sqrt();
                if norm > 1e-18 {
                    for v in &mut h_nxt { *v /= norm; }
                }
            }
            std::mem::swap(&mut h_cur, &mut h_nxt);
        }
    }
    let sg_lyap_base = if log_rate_cnt > 0 { (log_rate_sum / (log_rate_cnt as f64)).exp() } else { 0.0 };

    for &beta in &betas {
        let tb = beta.tanh();

        // 1. Ferromagnetic BP with wired (+) boundary on B_3(O^+(5, F_11)), iterated to 1e-10 convergence (<= 400 iters)
        h_cur.fill(0.5);
        for _ in 0..max_ferro_iters {
            let mean_core: f64 = core_edges.iter().map(|&e| h_cur[e]).sum::<f64>() / (core_edges.len() as f64);
            let ext_msg = (tb * mean_core.tanh()).atanh();
            for e in 0..m_dir {
                msg_buf[e] = (tb * h_cur[e].tanh()).atanh();
            }
            let mut max_diff = 0.0f64;
            for u in 0..n {
                let mut total = (graph.missing_deg[u] as f64) * ext_msg;
                for &out_e in &out_edges[u] {
                    total += msg_buf[rev_edge[out_e]];
                }
                for &out_e in &out_edges[u] {
                    let v = total - msg_buf[rev_edge[out_e]];
                    let d = (v - h_cur[out_e]).abs();
                    if d > max_diff { max_diff = d; }
                    h_nxt[out_e] = v;
                }
            }
            std::mem::swap(&mut h_cur, &mut h_nxt);
            if max_diff < 1e-10 { break; }
        }
        let mut ferro_wired = 0.0;
        for &u in &core_sites {
            let mut h_tot = 0.0;
            for &out_e in &out_edges[u] {
                h_tot += (tb * h_cur[rev_edge[out_e]].tanh()).atanh();
            }
            ferro_wired += h_tot.tanh();
        }
        ferro_wired /= core_sites.len() as f64;

        // Free boundary on finite ball B_3(O^+(5, F_11)) (distinct from infinite-volume free-boundary magnetization)
        h_cur.fill(0.05);
        for _ in 0..max_ferro_iters {
            for e in 0..m_dir {
                msg_buf[e] = (tb * h_cur[e].tanh()).atanh();
            }
            let mut max_diff = 0.0f64;
            for u in 0..n {
                let mut total = 0.0;
                for &out_e in &out_edges[u] {
                    total += msg_buf[rev_edge[out_e]];
                }
                for &out_e in &out_edges[u] {
                    let v = total - msg_buf[rev_edge[out_e]];
                    let d = (v - h_cur[out_e]).abs();
                    if d > max_diff { max_diff = d; }
                    h_nxt[out_e] = v;
                }
            }
            std::mem::swap(&mut h_cur, &mut h_nxt);
            if max_diff < 1e-10 { break; }
        }
        let mut ferro_free = 0.0;
        for &u in &core_sites {
            let mut h_tot = 0.0;
            for &out_e in &out_edges[u] {
                h_tot += (tb * h_cur[rev_edge[out_e]].tanh()).atanh();
            }
            ferro_free += h_tot.tanh().abs();
        }
        ferro_free /= core_sites.len() as f64;

        // 2. Linearized spin-glass variance growth rate Lambda_SG(beta) = Lambda_SG^(0) * tanh^2(beta)
        let growth_rate = sg_lyap_base * tb * tb;

        // 3. Nonlinear Spin-Glass (+/- J) undamped synchronous Mezard-Parisi cavity BP (damp = 1.0)
        // Undamped synchronous updates preserve the exact Lambda = 1 spin-glass onset without artificial damping shift.
        for e in 0..m_dir {
            h_cur[e] = det_edge_sign(BASE_SEED ^ 0x3C3C, e, edge_v[e]) * 0.35;
        }
        let mut core_msg = vec![0.0f64; pool_len];
        let mut q_ea_acc = 0.0;
        let mut var_h_acc = 0.0;
        for it in 0..nl_iters {
            for e in 0..m_dir {
                msg_buf[e] = (tb * edge_sign[e] * h_cur[e].tanh()).clamp(-0.999999999, 0.999999999).atanh();
            }
            for p_idx in 0..pool_len {
                core_msg[p_idx] = (tb * h_cur[core_edges[p_idx]].tanh()).clamp(-0.999999999, 0.999999999).atanh();
            }
            for u in 0..n {
                let mut total = 0.0;
                let md = graph.missing_deg[u];
                for k in 0..md {
                    let pick = (mix64(BASE_SEED ^ ((u as u64) << 16) ^ (k as u64) ^ ((it as u64) << 32)) as usize) % pool_len;
                    let sgn = det_edge_sign(BASE_SEED ^ 0x7711, u * 31 + k, it + 13);
                    total += sgn * core_msg[pick];
                }
                for &out_e in &out_edges[u] {
                    total += msg_buf[rev_edge[out_e]];
                }
                for &out_e in &out_edges[u] {
                    h_nxt[out_e] = total - msg_buf[rev_edge[out_e]];
                }
            }
            std::mem::swap(&mut h_cur, &mut h_nxt);
            if it + nl_avg_tail >= nl_iters {
                let mut q_ea_it = 0.0;
                let mut var_h_it = 0.0;
                for &u in &core_sites {
                    let mut h_tot = 0.0;
                    for &out_e in &out_edges[u] {
                        let in_e = rev_edge[out_e];
                        let x = (tb * edge_sign[in_e] * h_cur[in_e].tanh()).clamp(-0.999999999, 0.999999999);
                        h_tot += x.atanh();
                    }
                    let m = h_tot.tanh();
                    q_ea_it += m * m;
                    var_h_it += h_tot * h_tot;
                }
                q_ea_acc += q_ea_it / (core_sites.len() as f64);
                var_h_acc += var_h_it / (core_sites.len() as f64);
            }
        }
        let q_ea = q_ea_acc / (nl_avg_tail as f64);
        let var_h = var_h_acc / (nl_avg_tail as f64);

        let regime = if beta < 0.043535 {
            "unique_gibbs"
        } else if beta < 0.212107 {
            "intermediate_nonunique_paramagnetic_free"
        } else {
            "spin_glass_rsb_reconstruction_and_lro_window"
        };
        out.push(BpPhasePoint {
            beta,
            ferro_wired_m_core: ferro_wired,
            ferro_free_m_core: ferro_free,
            sg_linear_growth_rate: growth_rate,
            sg_q_ea_core: q_ea,
            sg_bp_var_h_core: var_h,
            bethe_sg_growth_rate: 23.0 * tb * tb,
            regime,
        });
    }
    out
}

// =================================================================================================
// 8. JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn opt_f64_json(v: f64) -> Value {
    if v.is_finite() {
        json!(v)
    } else {
        Value::Null
    }
}

fn poly_json(p: &[i128; 13]) -> Vec<String> {
    p.iter().map(|v| v.to_string()).collect()
}

fn eval_lnz_series(lnz_scaled: &[i128; 13], x: f64) -> f64 {
    let mut sum = 0.0;
    let mut px = 1.0;
    for k in 0..=12 {
        if lnz_scaled[k] != 0 {
            sum += ((lnz_scaled[k] as f64) / (LCM12 as f64)) * px;
        }
        px *= x;
    }
    sum
}

fn run_all(smoke: bool) -> String {
    let t0 = Instant::now();
    let mode = if smoke { "smoke" } else { "full" };
    let tab = CoxeterTables::new();

    // Part 1: O^+(5, F_p) Radius-4 congruence ladder + B_4(O^+(5, F_23)) independent cycle audit
    let primes: [i32; 6] = [7, 11, 13, 17, 19, 23];
    let r4_ladder: Vec<CongruenceR4Entry> = primes.iter().map(|&p| verify_congruence_r4(p, &tab)).collect();
    // Cross-verify p=11 collision witness is separated at p=23!
    let p11 = &r4_ladder[1];
    assert!(!p11.witness_word_u.is_empty() && p11.witness_word_u != p11.witness_word_v);
    assert_eq!(eval_word_mat5(&p11.witness_word_u, 11), eval_word_mat5(&p11.witness_word_v, 11));
    assert_ne!(eval_word_mat5(&p11.witness_word_u, 23), eval_word_mat5(&p11.witness_word_v, 23));
    let b4_f23_check = verify_b4_ball_o5_f23_cycles();

    // Steinberg exact universal-cover growth rate lambda_vol (root of x^3 - 21 x^2 + 51 x - 23 = 0)
    let mut lam_vol = 18.288f64;
    for _ in 0..30 {
        let f = lam_vol.powi(3) - 21.0 * lam_vol.powi(2) + 51.0 * lam_vol - 23.0;
        let df = 3.0 * lam_vol.powi(2) - 42.0 * lam_vol + 51.0;
        lam_vol -= f / df;
    }

    // Part 2A: Exact Order-12 Star-Graph Expansion (Z^2 benchmark + {3,4,3,4})
    let wf4 = build_wf4_perms();
    let pt = build_path_tables(&tab);
    let stars = generate_all_stars(ORD);
    let weights = compute_all_star_weights(&stars);

    let mut z2_ising_inv_chi = poly_zero();
    let mut z2_ising_lnz = poly_zero();
    let mut z2_sg_inv_chi = poly_zero();
    z2_ising_inv_chi[0] = 1;
    z2_sg_inv_chi[0] = 1;
    for k in 1..=ORD {
        let base = if k % 2 == 1 { -4i128 } else { 4i128 };
        z2_ising_inv_chi[k] = base;
        z2_sg_inv_chi[k] = base;
    }
    for (i, s) in stars.iter().enumerate() {
        let emb = count_embeddings_z2(s) as i128;
        if emb > 0 {
            for k in 0..=ORD {
                z2_ising_inv_chi[k] += emb * weights[i].phi_ising_inv_chi[k];
                z2_ising_lnz[k] += emb * weights[i].phi_ising_lnz_scaled[k];
                z2_sg_inv_chi[k] += emb * weights[i].phi_sg_inv_chi[k];
            }
        }
    }
    let z2_chi = invert_series_from_inv_chi(&z2_ising_inv_chi);
    let z2_chi_sg = invert_series_from_inv_chi(&z2_sg_inv_chi);
    assert_eq!(z2_chi, [1, 4, 12, 36, 100, 276, 740, 1972, 5172, 13492, 34876, 89764, 229628]);
    let z2_ana = analyze_series(&z2_chi, 3.0, 0.9, 1.5);

    let mut h_ising_inv_chi = poly_zero();
    let mut h_ising_lnz = poly_zero();
    let mut h_p3_inv_chi = poly_zero();
    let mut h_p3_lnz = poly_zero();
    let mut h_sg_inv_chi = poly_zero();
    h_ising_inv_chi[0] = 1;
    h_p3_inv_chi[0] = 1;
    h_sg_inv_chi[0] = 1;
    for k in 1..=ORD {
        let base = if k % 2 == 1 { -24i128 } else { 24i128 };
        h_ising_inv_chi[k] = base;
        h_p3_inv_chi[k] = base;
        h_sg_inv_chi[k] = base;
    }
    let mut nonzero_3434 = 0usize;
    let mut cyc_per_site = [0u64; 13];
    for (i, s) in stars.iter().enumerate() {
        let emb = count_embeddings_3434(s, &tab, &pt, &wf4);
        if emb > 0 {
            nonzero_3434 += 1;
            if s.n == s.m { cyc_per_site[s.m] = emb; }
            let e128 = emb as i128;
            for k in 0..=ORD {
                h_ising_inv_chi[k] += e128 * weights[i].phi_ising_inv_chi[k];
                h_ising_lnz[k] += e128 * weights[i].phi_ising_lnz_scaled[k];
                h_p3_inv_chi[k] += e128 * weights[i].phi_potts3_inv_chi[k];
                h_p3_lnz[k] += e128 * weights[i].phi_potts3_lnz_scaled[k];
                h_sg_inv_chi[k] += e128 * weights[i].phi_sg_inv_chi[k];
            }
        }
    }
    // Cross-check exact cycle counts against B_4(O^+(5, F_23)) direct count!
    assert_eq!(cyc_per_site[4] * 4, b4_f23_check.undirected_4cycles_origin as u64);
    assert_eq!(cyc_per_site[6] * 6, b4_f23_check.undirected_6cycles_origin as u64);
    assert_eq!(cyc_per_site[8] * 8, b4_f23_check.undirected_8cycles_origin as u64);

    let h_chi_ising = invert_series_from_inv_chi(&h_ising_inv_chi);
    let h_chi_p3 = invert_series_from_inv_chi(&h_p3_inv_chi);
    let h_chi_sg = invert_series_from_inv_chi(&h_sg_inv_chi);

    let mut bethe_chi = [0i128; 13];
    bethe_chi[0] = 1;
    let mut p23 = 1i128;
    for k in 1..=12 {
        bethe_chi[k] = 24 * p23;
        p23 *= 23;
    }

    let ising_ana = analyze_series(&h_chi_ising, 23.0, 0.99, 1.01);
    let p3_ana = analyze_series(&h_chi_p3, 23.0, 0.99, 1.01);
    let sg_ana = analyze_series(&h_chi_sg, 23.0, 0.99, 1.02);

    let beta_chi_ising = ising_ana.x_crit_median.atanh();
    let beta_chi_p3 = ((1.0 + 2.0 * p3_ana.x_crit_median) / (1.0 - p3_ana.x_crit_median)).ln();
    let beta_sg_loopy = sg_ana.x_crit_median.sqrt().atanh();
    let beta_u_bethe = (1.0f64 / 23.0).atanh();
    let beta_p3_bethe = (25.0f64 / 22.0).ln();
    let beta_sg_bethe = (1.0f64 / 23.0f64.sqrt()).atanh();

    // Part 2C: 24-Cell Kikuchi CVM Critical Couplings & Free-Energy Functional Residuals
    let solve_zero = |mut lo: f64, mut hi: f64, f: &dyn Fn(f64) -> f64| -> f64 {
        for _ in 0..70 {
            let mid = 0.5 * (lo + hi);
            if f(mid) > 0.0 { lo = mid; } else { hi = mid; }
        }
        0.5 * (lo + hi)
    };
    let ising_beta_cvm_c4 = solve_zero(0.04, 0.05, &|b| cvm_ising_square(b, 24.0, 24.0).1);
    let ising_beta_cvm_q3 = solve_zero(0.04, 0.05, &|b| cvm_ising_cube(b, 24.0, 12.0, 24.0).1);
    let potts3_beta_cvm_c4 = solve_zero(0.11, 0.14, &|b| cvm_potts3_square(b, 24.0, 24.0).1);

    let ising_f_betas = [0.020f64, 0.030, 0.040, 0.0435];
    let mut ising_cvm_f_pts = Vec::new();
    for &b in &ising_f_betas {
        let v = b.tanh();
        let f_exact = eval_lnz_series(&h_ising_lnz, v);
        let (f_c4, _) = cvm_ising_square(b, 24.0, 24.0);
        let (f_q3, _) = cvm_ising_cube(b, 24.0, 12.0, 24.0);
        ising_cvm_f_pts.push((b, f_exact, 0.0f64, f_c4, f_q3, f_exact.abs(), (f_c4 - f_exact).abs(), (f_q3 - f_exact).abs()));
    }
    let p3_f_betas = [0.050f64, 0.080, 0.110, 0.125];
    let mut p3_cvm_f_pts = Vec::new();
    for &b in &p3_f_betas {
        let u = (b.exp() - 1.0) / (b.exp() + 2.0);
        let f_exact = eval_lnz_series(&h_p3_lnz, u);
        let (f_c4, _) = cvm_potts3_square(b, 24.0, 24.0);
        p3_cvm_f_pts.push((b, f_exact, 0.0f64, f_c4, f_exact.abs(), (f_c4 - f_exact).abs()));
    }

    // Part 3: Cavity / BP Variance Propagation on Exact B_3(O^+(5, F_11))
    let b3_f11 = build_b3_o5_f11();
    let bp_points = run_cavity_bp_o5_f11(&b3_f11, smoke);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Serialize clean deterministic JSON
    let ladder_json: Vec<Value> = r4_ladder
        .iter()
        .map(|e| {
            json!({
                "primeP": e.prime_p,
                "orthogonalInvolutions": e.orthogonal_involutions,
                "allDetMinusOne": e.all_det_minus_one,
                "commutingPairs": e.commuting_pairs,
                "oppositePairOrder": e.opposite_pair_order,
                "oppositePairTrace5d": e.opposite_pair_trace_5d,
                "oppositePairTrace2d": e.opposite_pair_trace_2d,
                "s0": e.shells[0],
                "s1": e.shells[1],
                "s2": e.shells[2],
                "s3": e.shells[3],
                "s4": e.shells[4],
                "b3Size": e.b3_size,
                "b3Collisions": e.b3_collisions,
                "b4Size": e.b4_size,
                "b4Collisions": e.b4_collisions,
                "radius3Exact": e.radius3_exact,
                "radius4Exact": e.radius4_exact,
                "zeroSpuriousCyclesLe8": e.zero_spurious_cycles_le_8,
                "firstCollisionRadius": e.first_collision_radius,
                "witnessWordU": e.witness_word_u,
                "witnessWordV": e.witness_word_v,
            })
        })
        .collect();

    let ser_ana = |a: &SeriesAnalysis| -> Value {
        let ps: Vec<Value> = a
            .pade_poles
            .iter()
            .map(|p| {
                json!({
                    "degL": p.deg_l,
                    "degM": p.deg_m,
                    "xCrit": opt_f64_json(p.x_crit),
                    "gammaExp": opt_f64_json(p.gamma_exp),
                    "valid": p.valid,
                })
            })
            .collect();
        json!({
            "ratios4To12": a.ratios_4_to_12.iter().map(|&r| opt_f64_json(r)).collect::<Vec<_>>(),
            "neville12": opt_f64_json(a.neville_12),
            "padePoles": ps,
            "xCritMedian": opt_f64_json(a.x_crit_median),
            "gammaMedian": opt_f64_json(a.gamma_median),
        })
    };

    let ising_cvm_pts_json: Vec<Value> = ising_cvm_f_pts
        .iter()
        .map(|&(b, fe, fbp, fc4, fq3, ebp, ec4, eq3)| {
            json!({
                "beta": b,
                "fExact12": fe,
                "fBethe": fbp,
                "fCvmC4": fc4,
                "fCvmQ3": fq3,
                "errBethe": ebp,
                "errCvmC4": ec4,
                "errCvmQ3": eq3,
            })
        })
        .collect();

    let p3_cvm_pts_json: Vec<Value> = p3_cvm_f_pts
        .iter()
        .map(|&(b, fe, fbp, fc4, ebp, ec4)| {
            json!({
                "beta": b,
                "fExact12": fe,
                "fBethe": fbp,
                "fCvmC4": fc4,
                "errBethe": ebp,
                "errCvmC4": ec4,
            })
        })
        .collect();

    let bp_json: Vec<Value> = bp_points
        .iter()
        .map(|pt| {
            json!({
                "beta": pt.beta,
                "ferroWiredMCore": pt.ferro_wired_m_core,
                "ferroFreeMCore": pt.ferro_free_m_core,
                "sgLinearGrowthRate": pt.sg_linear_growth_rate,
                "sgQEaCore": pt.sg_q_ea_core,
                "sgBpVarHCore": pt.sg_bp_var_h_core,
                "betheSgGrowthRate": pt.bethe_sg_growth_rate,
                "regime": pt.regime,
            })
        })
        .collect();

    // Rigorous bounds from Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF
    let u4 = 237_833_635_627_383.0f64 / 20_779_385_000_000.0f64;
    let h_e_u4 = 24.0 - u4;
    let beta_fk_free_upper_ising = 0.5 * (1.0 + 2.0 / h_e_u4).ln();
    let beta_fk_free_upper_p3 = (1.0 + 3.0 / h_e_u4).ln();
    let mu_cut = 23.0 * (23.0f64 / 22.0).powi(22);
    let beta_lro_upper_ising = 0.5 * (2.0 * mu_cut - 1.0).ln();
    let beta_lro_upper_p3 = (3.0 * mu_cut - 2.0).ln();

    let report = json!({
        "mode": mode,
        "wallMs": wall_ms,
        "part1Radius4Quotients": {
            "universalCoverCliques": [1, 24, 96, 96, 0],
            "universalCoverShells": [1, 24, 456, 8376, 153192, 2800344],
            "universalCoverB3": 8857,
            "universalCoverB4": 162049,
            "volumeGrowthLambda": lam_vol,
            "congruenceLadder": ladder_json,
            "b4O5F23IndependentAudit": {
                "nSites": b4_f23_check.n_sites,
                "s4ToS4Edges": b4_f23_check.s4_to_s4_edges,
                "undirected4CyclesOrigin": b4_f23_check.undirected_4cycles_origin,
                "undirected6CyclesOrigin": b4_f23_check.undirected_6cycles_origin,
                "undirected8CyclesOrigin": b4_f23_check.undirected_8cycles_origin,
            },
        },
        "part2Order12SeriesAndCvm": {
            "totalStarTopologiesMLe12": stars.len(),
            "nonzero3434StarTopologies": nonzero_3434,
            "simpleCyclesPerSite": [
                cyc_per_site[4], cyc_per_site[6], cyc_per_site[8], cyc_per_site[10], cyc_per_site[12]
            ],
            "simpleCyclesThroughOrigin": [
                cyc_per_site[4] * 4, cyc_per_site[6] * 6, cyc_per_site[8] * 8,
                cyc_per_site[10] * 10, cyc_per_site[12] * 12
            ],
            "z2Validation": {
                "isingChi": poly_json(&z2_chi),
                "isingLnzScaled27720": poly_json(&z2_ising_lnz),
                "sgChi": poly_json(&z2_chi_sg),
                "isingDlogPade": ser_ana(&z2_ana),
                "exactOnsagerVc": 2.0f64.sqrt() - 1.0,
            },
            "betheT24Baseline": {
                "chi": poly_json(&bethe_chi),
                "betaUIsing": beta_u_bethe,
                "betaFKFreePotts3": beta_p3_bethe,
                "betaSg": beta_sg_bethe,
            },
            "ising3434": {
                "chi": poly_json(&h_chi_ising),
                "invChi": poly_json(&h_ising_inv_chi),
                "lnzScaled27720": poly_json(&h_ising_lnz),
                "analysis": ser_ana(&ising_ana),
                "betaChiExtrapolated": opt_f64_json(beta_chi_ising),
            },
            "potts33434": {
                "chi": poly_json(&h_chi_p3),
                "invChi": poly_json(&h_p3_inv_chi),
                "lnzScaled27720": poly_json(&h_p3_lnz),
                "analysis": ser_ana(&p3_ana),
                "betaChiExtrapolated": opt_f64_json(beta_chi_p3),
            },
            "kikuchiCvm24Cell": {
                "isingBetaBethe": beta_u_bethe,
                "isingBetaCvmC4": ising_beta_cvm_c4,
                "isingBetaCvmQ3": ising_beta_cvm_q3,
                "potts3BetaBethe": beta_p3_bethe,
                "potts3BetaCvmC4": potts3_beta_cvm_c4,
                "isingFreeEnergyPoints": ising_cvm_pts_json,
                "potts3FreeEnergyPoints": p3_cvm_pts_json,
            },
        },
        "part3SpinGlassAndPhaseDiagram": {
            "sg3434": {
                "chiSgW": poly_json(&h_chi_sg),
                "invChiSgW": poly_json(&h_sg_inv_chi),
                "analysis": ser_ana(&sg_ana),
                "betaSgExtrapolated": opt_f64_json(beta_sg_loopy),
                "loopShiftOverBethe": opt_f64_json(beta_sg_loopy - beta_sg_bethe),
            },
            "cavityBpO5F11B3": {
                "nSites": b3_f11.n_sites,
                "coreB2Sites": 481,
                "ferroFreeScopeNote": "ferroFreeMCore is finite-ball B_3(O^+(5, F_11)) loopy BP with free boundary (distinct from infinite-volume free-boundary magnetization)",
                "points": bp_json,
            },
            "phaseDiagramSummary": {
                "isingBetaULowerSaw4": (500.0f64 / 11493.0).atanh(),
                "isingBetaChiOrder12": opt_f64_json(beta_chi_ising),
                "isingBetaCvmQ3": ising_beta_cvm_q3,
                "isingBetaFkFreeUpperU4": beta_fk_free_upper_ising,
                "isingBetaSgBethe": beta_sg_bethe,
                "isingBetaSgOrder12": opt_f64_json(beta_sg_loopy),
                "isingBetaFLroUpperPeierls": beta_lro_upper_ising,
                "potts3BetaChiOrder12": opt_f64_json(beta_chi_p3),
                "potts3BetaCvmC4": potts3_beta_cvm_c4,
                "potts3BetaFkFreeUpperU4": beta_fk_free_upper_p3,
                "potts3BetaFLroUpperPeierls": beta_lro_upper_p3,
                "tierCCaveat": "Exact single-point analytic beta_f^LRO on infinite loopy {3,4,3,4} remains open inside the rigorous (beta_u, beta_Peierls] bracket",
            },
        },
    });

    format!(
        "{}\n",
        to_pretty_json_deterministic(&report).expect("serialize report")
    )
}

/// CLI entrypoint supporting `--mode smoke|full`, `--smoke`, `--full`, `--out <path>`.
fn main() {
    let cli = RunArgs::parse();
    let smoke = cli.is_smoke(false);
    let json = run_all(smoke);
    if let Some(p) = cli.out {
        let mut f = File::create(&p).expect("create output json");
        f.write_all(json.as_bytes()).expect("write output json");
    } else {
        print!("{}", json);
    }
}
