// =================================================================================================
// Jerry Potter SITDAC/ASC Hyperbolic Associative Computer on {3,4,3,4} Coxeter Balls B_1..B_4
// Zero External Dependencies (Rust std only), 100% Deterministic
//
//   Part A: Exact {3,4,3,4} Coxeter Balls B_1 (25), B_2 (481), B_3 (8,857), B_4 (162,049)
//           Wave-Front Broadcast/Reduce Latency vs Optimal Flat 2D NEWS, 3D Cubic, and 4D D_4
//   Part B: Universal 3-Bit .cmp. Mixed-Operator Sweep, andext Extension Fields, and Constant-Width
//           MSB-to-LSB Bit-Slice Extremum Search (maxval/minval/maxdex/mindex) Independent of N
//   Part C: Multi-Wave andif / andfor / andcons Cross-Row Semantic Join over Universal
//           (object, attribute, value) Triples Packed in 24-Slot Signed Ternary Dock Words
//   Part D: Simultaneous 2^n - 2 Multi-View Recall (n=4 -> 14, n=6 -> 62) Without Re-Sorting
//   Part E: Two-Flavor Comparison: Base Reversible CAM vs Emergent Dissipative Hyperbolic
//           Minkowski/Krotov Dense Attractor Memory vs Flat D_4 Capacity AND Unitary Bare-Beat
//           Zero-Attractor Negative Control
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct CliConfig {
    mode: RunMode,
    out_path: String,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    CliConfig { mode, out_path }
}

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 MIXER (ZERO ENTROPY)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }
}

// =================================================================================================
// 1. EXACT {3,4,3,4} COXETER GEOMETRY, CARTIER-FOATA WORDS, AND INTEGER O^+(4,1) CENTERS
// =================================================================================================

fn build_d4_roots() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for sa in [1, -1] {
                for sb in [1, -1] {
                    let mut v = [0i32; 4];
                    v[a] = sa;
                    v[b] = sb;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    out
}

fn build_adj24(roots: &[[i32; 4]; 24]) -> [[bool; 24]; 24] {
    let mut adj = [[false; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            let dot = roots[i][0] * roots[j][0]
                + roots[i][1] * roots[j][1]
                + roots[i][2] * roots[j][2]
                + roots[i][3] * roots[j][3];
            adj[i][j] = dot == 1;
        }
    }
    adj
}

fn build_antipode24(roots: &[[i32; 4]; 24]) -> [usize; 24] {
    let mut anti = [0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if roots[i][0] == -roots[j][0]
                && roots[i][1] == -roots[j][1]
                && roots[i][2] == -roots[j][2]
                && roots[i][3] == -roots[j][3]
            {
                anti[i] = j;
                break;
            }
        }
    }
    anti
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct CfWord {
    len: u8,
    gens: [u8; 5],
}

impl CfWord {
    const EMPTY: CfWord = CfWord {
        len: 0,
        gens: [0; 5],
    };

    #[inline]
    fn key(self) -> u32 {
        let mut k = (self.len as u32) << 25;
        for i in 0..(self.len as usize) {
            k |= (self.gens[i] as u32) << (5 * i);
        }
        k
    }
}

fn reduce_cf(raw: &[u8], adj: &[[bool; 24]; 24]) -> CfWord {
    let mut red = [0u8; 8];
    let mut red_len = 0usize;
    for &s in raw {
        let mut cancelled = false;
        let mut i = red_len;
        while i > 0 {
            i -= 1;
            let wi = red[i];
            if wi == s {
                for k in i..(red_len - 1) {
                    red[k] = red[k + 1];
                }
                red_len -= 1;
                cancelled = true;
                break;
            }
            if !adj[wi as usize][s as usize] {
                break;
            }
        }
        if !cancelled {
            red[red_len] = s;
            red_len += 1;
        }
    }

    let mut rem = [0u8; 8];
    rem[..red_len].copy_from_slice(&red[..red_len]);
    let mut rem_len = red_len;

    let mut out = CfWord::EMPTY;
    let mut out_len = 0usize;
    while rem_len > 0 {
        let mut blk_idx = [0usize; 8];
        let mut blk_val = [0u8; 8];
        let mut blk_len = 0usize;
        for i in 0..rem_len {
            let si = rem[i];
            let mut comm = true;
            for j in 0..i {
                if !adj[rem[j] as usize][si as usize] {
                    comm = false;
                    break;
                }
            }
            if comm {
                blk_idx[blk_len] = i;
                blk_val[blk_len] = si;
                blk_len += 1;
            }
        }
        // Insertion sort tiny block (max size 3 in {3,4,3,4})
        for a in 1..blk_len {
            let key = blk_val[a];
            let mut b = a;
            while b > 0 && blk_val[b - 1] > key {
                blk_val[b] = blk_val[b - 1];
                b -= 1;
            }
            blk_val[b] = key;
        }
        for a in 0..blk_len {
            out.gens[out_len] = blk_val[a];
            out_len += 1;
        }
        // Remove block indices in reverse order
        for k in (0..blk_len).rev() {
            let pos = blk_idx[k];
            for m in pos..(rem_len - 1) {
                rem[m] = rem[m + 1];
            }
            rem_len -= 1;
        }
    }
    out.len = out_len as u8;
    out
}

/// Exact integer Minkowski inner product B(u, v) = u0*v0 + u1*v1 + u2*v2 + u3*v3 - u4*v4.
#[inline]
fn mink_dot_i64(u: &[i64; 5], v: &[i64; 5]) -> i64 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4]
}

/// Exact integer O^+(4,1; Z) reflection F_a(x) = x - 2 * B(n_a, x) * n_a
/// with n_a = (r_a[0], r_a[1], r_a[2], r_a[3], 1), B(n_a, n_a) = 1.
#[inline]
fn reflect_mink_i64(x: &[i64; 5], root: &[i32; 4]) -> [i64; 5] {
    let n = [
        root[0] as i64,
        root[1] as i64,
        root[2] as i64,
        root[3] as i64,
        1i64,
    ];
    let b = mink_dot_i64(&n, x);
    let two_b = 2 * b;
    [
        x[0] - two_b * n[0],
        x[1] - two_b * n[1],
        x[2] - two_b * n[2],
        x[3] - two_b * n[3],
        x[4] - two_b * n[4],
    ]
}

struct CoxeterBall {
    radius: usize,
    shell_counts: Vec<usize>,
    depths: Vec<u8>,
    centers: Vec<[i64; 5]>,
    adj: Vec<Vec<u32>>,
    all_on_hyperboloid: bool,
    all_centers_unique: bool,
}

fn build_coxeter_ball(
    radius: usize,
    roots: &[[i32; 4]; 24],
    adj24: &[[bool; 24]; 24],
    build_edges: bool,
) -> CoxeterBall {
    let mut words: Vec<CfWord> = Vec::new();
    let mut depths: Vec<u8> = Vec::new();
    let mut centers: Vec<[i64; 5]> = Vec::new();
    let mut key_to_id: HashMap<u32, u32> = HashMap::new();
    let mut shell_counts: Vec<usize> = Vec::with_capacity(radius + 1);

    let c0 = [0i64, 0, 0, 0, 1];
    words.push(CfWord::EMPTY);
    depths.push(0);
    centers.push(c0);
    key_to_id.insert(CfWord::EMPTY.key(), 0);
    shell_counts.push(1);

    let mut shell_start = 0usize;
    let mut shell_end = 1usize;

    // Adjacency edges (undirected, bipartite between shell d and d+1)
    let mut edge_pairs: Vec<(u32, u32)> = Vec::new();

    for d in 1..=radius {
        let next_start = words.len();
        for u_idx in shell_start..shell_end {
            let wu = words[u_idx];
            let cu = centers[u_idx];
            let mut raw = [0u8; 6];
            raw[..(wu.len as usize)].copy_from_slice(&wu.gens[..(wu.len as usize)]);
            for g in 0..24u8 {
                raw[wu.len as usize] = g;
                let nw = reduce_cf(&raw[..=(wu.len as usize)], adj24);
                if (nw.len as usize) != d {
                    continue;
                }
                let k = nw.key();
                let v_id = if let Some(&existing) = key_to_id.get(&k) {
                    existing
                } else {
                    let nid = words.len() as u32;
                    key_to_id.insert(k, nid);
                    words.push(nw);
                    depths.push(d as u8);
                    // Right multiplication w * s_g corresponds to applying F_{w_0}...F_{w_{l-1}} F_g(c_0),
                    // or left multiplication s_g * w maps center c_w -> F_g(c_w).
                    // Since W is right-angled symmetric under reversal, let us apply left reflection F_g(c_u)
                    // on the reversed word order, wait: to guarantee exact bijection with reduced words,
                    // compute center directly from canonical word by folding left-to-right on c_0!
                    let mut c = c0;
                    for pos in (0..(nw.len as usize)).rev() {
                        c = reflect_mink_i64(&c, &roots[nw.gens[pos] as usize]);
                    }
                    let _ = cu;
                    centers.push(c);
                    nid
                };
                if build_edges {
                    edge_pairs.push((u_idx as u32, v_id));
                }
            }
        }
        let next_end = words.len();
        shell_counts.push(next_end - next_start);
        shell_start = next_start;
        shell_end = next_end;
    }

    let n = words.len();
    let mut adj = if build_edges {
        vec![Vec::new(); n]
    } else {
        Vec::new()
    };
    if build_edges {
        for (u, v) in edge_pairs {
            adj[u as usize].push(v);
            adj[v as usize].push(u);
        }
    }

    let mut all_on_hyperboloid = true;
    let mut center_set: HashSet<[i64; 5]> = HashSet::with_capacity(n);
    for c in &centers {
        if mink_dot_i64(c, c) != -1 || c[4] < 1 {
            all_on_hyperboloid = false;
        }
        center_set.insert(*c);
    }
    let all_centers_unique = center_set.len() == n;

    CoxeterBall {
        radius,
        shell_counts,
        depths,
        centers,
        adj,
        all_on_hyperboloid,
        all_centers_unique,
    }
}

struct WaveStats {
    broadcast_hops: usize,
    round_trip_hops: usize,
    mean_hop_dist: f64,
    visited: usize,
}

fn bfs_wave_stats_adj(adj: &[Vec<u32>], seed: usize) -> WaveStats {
    let n = adj.len();
    let mut dist = vec![u32::MAX; n];
    let mut q = VecDeque::with_capacity(n);
    dist[seed] = 0;
    q.push_back(seed as u32);
    let mut max_d = 0u32;
    let mut sum_d = 0u64;
    let mut visited = 0usize;
    while let Some(u) = q.pop_front() {
        let du = dist[u as usize];
        visited += 1;
        sum_d += du as u64;
        if du > max_d {
            max_d = du;
        }
        for &v in &adj[u as usize] {
            if dist[v as usize] == u32::MAX {
                dist[v as usize] = du + 1;
                q.push_back(v);
            }
        }
    }
    WaveStats {
        broadcast_hops: max_d as usize,
        round_trip_hops: 2 * (max_d as usize),
        mean_hop_dist: (sum_d as f64) / (visited.max(1) as f64),
        visited,
    }
}

/// Optimal centered L1 ball in flat 2D NEWS grid Z^2 of exact size `target_n`.
fn flat_2d_news_wave(target_n: usize) -> WaveStats {
    let mut count = 0usize;
    let mut sum_d = 0u64;
    let mut r = 0usize;
    let mut max_d = 0usize;
    while count < target_n {
        let shell = if r == 0 { 1 } else { 4 * r };
        let take = shell.min(target_n - count);
        count += take;
        sum_d += (take as u64) * (r as u64);
        max_d = r;
        r += 1;
    }
    WaveStats {
        broadcast_hops: max_d,
        round_trip_hops: 2 * max_d,
        mean_hop_dist: (sum_d as f64) / (target_n as f64),
        visited: target_n,
    }
}

/// Optimal centered L1 ball in flat 3D cubic {4,3,4} grid Z^3 of exact size `target_n`.
/// Exact shell count of Z^3 at L1 radius r >= 1 is 4 r^2 + 2.
fn flat_3d_cubic_wave(target_n: usize) -> WaveStats {
    let mut count = 0usize;
    let mut sum_d = 0u64;
    let mut r = 0usize;
    let mut max_d = 0usize;
    while count < target_n {
        let shell = if r == 0 { 1 } else { 4 * r * r + 2 };
        let take = shell.min(target_n - count);
        count += take;
        sum_d += (take as u64) * (r as u64);
        max_d = r;
        r += 1;
    }
    WaveStats {
        broadcast_hops: max_d,
        round_trip_hops: 2 * max_d,
        mean_hop_dist: (sum_d as f64) / (target_n as f64),
        visited: target_n,
    }
}

/// Exact BFS wave on flat 4D D_4 lattice (24-regular, same degree as {3,4,3,4}) of exact size `target_n`.
#[inline]
fn pack_d4_coord(c: [i16; 4]) -> u64 {
    ((c[0] as u16) as u64)
        | (((c[1] as u16) as u64) << 16)
        | (((c[2] as u16) as u64) << 32)
        | (((c[3] as u16) as u64) << 48)
}

fn flat_4d_d4_wave(target_n: usize, roots: &[[i32; 4]; 24]) -> WaveStats {
    let mut visited_set: HashSet<u64> = HashSet::with_capacity(target_n * 2);
    let mut q: VecDeque<([i16; 4], u32)> = VecDeque::with_capacity(target_n);
    let origin = [0i16; 4];
    visited_set.insert(pack_d4_coord(origin));
    q.push_back((origin, 0));

    let mut count = 0usize;
    let mut sum_d = 0u64;
    let mut max_d = 0u32;

    while let Some((cur, d)) = q.pop_front() {
        count += 1;
        sum_d += d as u64;
        if d > max_d {
            max_d = d;
        }
        if count == target_n {
            break;
        }
        if visited_set.len() < target_n {
            for r in roots {
                let nxt = [
                    cur[0] + r[0] as i16,
                    cur[1] + r[1] as i16,
                    cur[2] + r[2] as i16,
                    cur[3] + r[3] as i16,
                ];
                let pk = pack_d4_coord(nxt);
                if visited_set.insert(pk) {
                    q.push_back((nxt, d + 1));
                    if visited_set.len() == target_n {
                        break;
                    }
                }
            }
        }
    }
    WaveStats {
        broadcast_hops: max_d as usize,
        round_trip_hops: 2 * (max_d as usize),
        mean_hop_dist: (sum_d as f64) / (count.max(1) as f64),
        visited: count,
    }
}

fn fit_loglog_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let lx = x.ln();
        let ly = y.ln();
        sx += lx;
        sy += ly;
        sxx += lx * lx;
        sxy += lx * ly;
    }
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

// =================================================================================================
// 2. 24-SLOT SIGNED TERNARY CELL WORDS, .cmp., andext, BIT-SLICE EXTREMUM & MULTI-VIEW ENGINE
// =================================================================================================

const CMP_NIL: u8 = 0b000;
const CMP_GT: u8 = 0b001;
const CMP_EQ: u8 = 0b010;
const CMP_GE: u8 = 0b011;
const CMP_LT: u8 = 0b100;
const CMP_NE: u8 = 0b101;
const CMP_LE: u8 = 0b110;
const CMP_DC: u8 = 0b111;

#[inline]
fn cmp_status(cell_val: i64, query_val: i64) -> u8 {
    if cell_val < query_val {
        CMP_LT
    } else if cell_val == query_val {
        CMP_EQ
    } else {
        CMP_GT
    }
}

#[inline]
fn cmp_eval(op: u8, cell_val: i64, query_val: i64) -> bool {
    (op & cmp_status(cell_val, query_val)) != 0
}

fn eval_andext(row_matches: &[bool], group_ids: &[u32]) -> bool {
    let mut nonzero_groups: HashMap<u32, bool> = HashMap::new();
    for (&m, &g) in row_matches.iter().zip(group_ids.iter()) {
        if g == 0 {
            if m {
                return true;
            }
        } else {
            let entry = nonzero_groups.entry(g).or_insert(true);
            *entry = *entry && m;
        }
    }
    nonzero_groups.values().any(|&v| v)
}

/// 24-slot signed ternary cell word (each slot in {-1, 0, +1}, total 3^24 states).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct TernaryWord24 {
    slots: [i8; 24],
}

impl TernaryWord24 {
    const ZERO: TernaryWord24 = TernaryWord24 { slots: [0; 24] };

    /// Encode non-negative integer `v` into `width` ternary slots starting at `offset` using digits {0, +1, -1} (base-3 via offset +1).
    fn set_field_u32(&mut self, offset: usize, width: usize, mut v: u32) {
        for i in 0..width {
            let d = (v % 3) as i8; // 0, 1, 2 -> map to -1, 0, +1
            self.slots[offset + i] = d - 1;
            v /= 3;
        }
    }

    fn get_field_u32(&self, offset: usize, width: usize) -> u32 {
        let mut out = 0u32;
        let mut mul = 1u32;
        for i in 0..width {
            let d = (self.slots[offset + i] + 1) as u32;
            out += d * mul;
            mul *= 3;
        }
        out
    }

    /// Encode `b`-bit unsigned integer directly into binary subset {0, +1} of the 24 ternary slots.
    fn set_binary_u32(&mut self, offset: usize, bits: usize, v: u32) {
        for i in 0..bits {
            self.slots[offset + i] = if ((v >> i) & 1) == 1 { 1 } else { 0 };
        }
    }

    #[inline]
    fn get_binary_bit(&self, offset: usize, bit: usize) -> u8 {
        if self.slots[offset + bit] > 0 { 1 } else { 0 }
    }

    fn get_binary_u32(&self, offset: usize, bits: usize) -> u32 {
        let mut out = 0u32;
        for i in 0..bits {
            if self.slots[offset + i] > 0 {
                out |= 1u32 << i;
            }
        }
        out
    }
}

struct ExtremumResult {
    value: u32,
    indices: Vec<usize>,
    bit_slice_steps: usize,
}

fn bitslice_maxdex(words: &[TernaryWord24], active: &[bool], offset: usize, bits: usize) -> ExtremumResult {
    let n = words.len();
    let mut resp = active.to_vec();
    let mut steps = 0usize;
    for b in (0..bits).rev() {
        let mut has_one = false;
        for r in 0..n {
            if resp[r] && words[r].get_binary_bit(offset, b) == 1 {
                has_one = true;
                break;
            }
        }
        if has_one {
            for r in 0..n {
                if resp[r] && words[r].get_binary_bit(offset, b) == 0 {
                    resp[r] = false;
                }
            }
        }
        steps += 1;
    }
    let mut indices = Vec::new();
    for r in 0..n {
        if resp[r] {
            indices.push(r);
        }
    }
    let value = if let Some(&first) = indices.first() {
        words[first].get_binary_u32(offset, bits)
    } else {
        0
    };
    ExtremumResult {
        value,
        indices,
        bit_slice_steps: steps,
    }
}

fn bitslice_mindex(words: &[TernaryWord24], active: &[bool], offset: usize, bits: usize) -> ExtremumResult {
    let n = words.len();
    let mut resp = active.to_vec();
    let mut steps = 0usize;
    for b in (0..bits).rev() {
        let mut has_zero = false;
        for r in 0..n {
            if resp[r] && words[r].get_binary_bit(offset, b) == 0 {
                has_zero = true;
                break;
            }
        }
        if has_zero {
            for r in 0..n {
                if resp[r] && words[r].get_binary_bit(offset, b) == 1 {
                    resp[r] = false;
                }
            }
        }
        steps += 1;
    }
    let mut indices = Vec::new();
    for r in 0..n {
        if resp[r] {
            indices.push(r);
        }
    }
    let value = if let Some(&first) = indices.first() {
        words[first].get_binary_u32(offset, bits)
    } else {
        0
    };
    ExtremumResult {
        value,
        indices,
        bit_slice_steps: steps,
    }
}

// =================================================================================================
// 2B. REUSABLE MULTI-WAVE andif / andfor / andcons ENGINE & 3-REGISTER BENNETT REVERSIBLE CAM
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct TripleClause {
    object_op: u8,
    object_val: i64,
    attr_op: u8,
    attr_val: i64,
    value_op: u8,
    value_val: i64,
}

#[derive(Clone, Copy, Debug)]
enum BindField {
    Object,
    #[allow(dead_code)]
    Attribute,
    #[allow(dead_code)]
    Value,
}

#[derive(Clone, Copy, Debug)]
enum ClauseSpec {
    Fixed(TripleClause),
    BoundObject {
        var_slot: usize,
        attr_op: u8,
        attr_val: i64,
        value_op: u8,
        value_val: i64,
    },
}

impl ClauseSpec {
    fn resolve(self, env: &[u32; 4]) -> TripleClause {
        match self {
            ClauseSpec::Fixed(c) => c,
            ClauseSpec::BoundObject {
                var_slot,
                attr_op,
                attr_val,
                value_op,
                value_val,
            } => TripleClause {
                object_op: CMP_EQ,
                object_val: env[var_slot] as i64,
                attr_op,
                attr_val,
                value_op,
                value_val,
            },
        }
    }
}

enum AndNode {
    AndIf {
        clause: ClauseSpec,
        child: Option<Box<AndNode>>,
        record_joined_var: Option<usize>,
        fire_action: bool,
    },
    AndFor {
        var_slot: usize,
        bind_field: BindField,
        clause: ClauseSpec,
        child: Box<AndNode>,
        fire_action: bool,
    },
}

struct AndConsStats {
    succeeded: bool,
    wave_count: usize,
    root_candidates: usize,
    actions_fired: usize,
    joined_objects: HashSet<u32>,
    responder_unwind_exact: bool,
}

fn search_triple_clause(
    words: &[TernaryWord24],
    active: &[bool],
    responders: &mut [bool],
    clause: TripleClause,
) -> Vec<usize> {
    let mut hits = Vec::new();
    for d in 0..words.len() {
        let ok = active[d]
            && cmp_eval(clause.object_op, words[d].get_field_u32(0, 8) as i64, clause.object_val)
            && cmp_eval(clause.attr_op, words[d].get_field_u32(8, 4) as i64, clause.attr_val)
            && cmp_eval(clause.value_op, words[d].get_field_u32(12, 8) as i64, clause.value_val);
        responders[d] = ok;
        if ok {
            hits.push(d);
        }
    }
    hits
}

fn restore_responders(responders: &mut [bool], docks: &[usize]) {
    responders.fill(false);
    for &d in docks {
        responders[d] = true;
    }
}

fn responders_match_slice(responders: &[bool], expected: &[usize]) -> bool {
    let mut count = 0usize;
    for &d in expected {
        if !responders[d] {
            return false;
        }
    }
    for &flag in responders {
        if flag {
            count += 1;
        }
    }
    count == expected.len()
}

fn eval_andcons(words: &[TernaryWord24], active: &[bool], root: &AndNode) -> AndConsStats {
    let n = words.len();
    let mut responders = vec![false; n];
    let mut wave_count = 0usize;
    let mut root_candidates = 0usize;
    let mut actions_fired = 0usize;
    let mut joined_objects: HashSet<u32> = HashSet::new();
    let mut responder_unwind_exact = true;

    #[allow(clippy::too_many_arguments)]
    fn eval_node(
        node: &AndNode,
        env: &[u32; 4],
        is_root: bool,
        words: &[TernaryWord24],
        active: &[bool],
        responders: &mut [bool],
        wave_count: &mut usize,
        root_candidates: &mut usize,
        actions_fired: &mut usize,
        joined_objects: &mut HashSet<u32>,
        responder_unwind_exact: &mut bool,
    ) -> bool {
        match node {
            AndNode::AndIf {
                clause,
                child,
                record_joined_var,
                fire_action,
            } => {
                let resolved = clause.resolve(env);
                *wave_count += 1;
                let saved = search_triple_clause(words, active, responders, resolved);
                if is_root {
                    *root_candidates = saved.len();
                }
                if saved.is_empty() {
                    return false;
                }
                let ok = match child {
                    Some(c) => eval_node(
                        c,
                        env,
                        false,
                        words,
                        active,
                        responders,
                        wave_count,
                        root_candidates,
                        actions_fired,
                        joined_objects,
                        responder_unwind_exact,
                    ),
                    None => true,
                };
                if !ok {
                    return false;
                }
                restore_responders(responders, &saved);
                if !responders_match_slice(responders, &saved) {
                    *responder_unwind_exact = false;
                }
                if *fire_action {
                    *actions_fired += 1;
                }
                if let Some(slot) = record_joined_var {
                    joined_objects.insert(env[*slot]);
                }
                true
            }
            AndNode::AndFor {
                var_slot,
                bind_field,
                clause,
                child,
                fire_action,
            } => {
                let resolved = clause.resolve(env);
                *wave_count += 1;
                let saved = search_triple_clause(words, active, responders, resolved);
                if is_root {
                    *root_candidates = saved.len();
                }
                if saved.is_empty() {
                    return false;
                }
                let mut any_success = false;
                let mut succeeding = Vec::new();
                for &dock_id in &saved {
                    let bound_val = match bind_field {
                        BindField::Object => words[dock_id].get_field_u32(0, 8),
                        BindField::Attribute => words[dock_id].get_field_u32(8, 4),
                        BindField::Value => words[dock_id].get_field_u32(12, 8),
                    };
                    let mut next_env = *env;
                    next_env[*var_slot] = bound_val;
                    if eval_node(
                        child,
                        &next_env,
                        false,
                        words,
                        active,
                        responders,
                        wave_count,
                        root_candidates,
                        actions_fired,
                        joined_objects,
                        responder_unwind_exact,
                    ) {
                        any_success = true;
                        succeeding.push(dock_id);
                    }
                }
                if !any_success {
                    return false;
                }
                restore_responders(responders, &succeeding);
                if !responders_match_slice(responders, &succeeding) {
                    *responder_unwind_exact = false;
                }
                if *fire_action {
                    *actions_fired += 1;
                }
                true
            }
        }
    }

    let env0 = [0u32; 4];
    let succeeded = eval_node(
        root,
        &env0,
        true,
        words,
        active,
        &mut responders,
        &mut wave_count,
        &mut root_candidates,
        &mut actions_fired,
        &mut joined_objects,
        &mut responder_unwind_exact,
    );

    AndConsStats {
        succeeded,
        wave_count,
        root_candidates,
        actions_fired,
        joined_objects,
        responder_unwind_exact,
    }
}

struct BennettCamReport {
    n_docks: usize,
    matched_docks: usize,
    uncompute_residual_tags: usize,
    ancilla_bits_erased: usize,
    words_preserved_exact: bool,
    bijective_inverse_exact: bool,
}

/// Genuine 3-register Bennett compute-copy-uncompute reversible CAM cycle:
///   (words, ancilla, output)
///     --G_compute-->   (words, ancilla ^ match, output)
///     --G_copy-->      (words, ancilla ^ match, output ^ ancilla)
///     --G_uncompute--> (words, ancilla,         output ^ match)
/// Then runs the explicit inverse B^{-1} = G_compute o G_copy o G_uncompute on the output state
/// to verify exact bijective recovery of (words, 0, 0) across every dock.
fn run_bennett_reversible_cam(
    words_init: &[TernaryWord24],
    field_offset: usize,
    field_width: usize,
    target_value: u32,
    skip_uncompute: bool,
) -> BennettCamReport {
    let n = words_init.len();
    let words = words_init.to_vec();
    let mut ancilla = vec![0u8; n];
    let mut output = vec![0u8; n];

    let mut q_word = TernaryWord24::ZERO;
    q_word.set_field_u32(field_offset, field_width, target_value);

    let g_compute = |w: &[TernaryWord24], anc: &mut [u8]| {
        for i in 0..w.len() {
            let mut eq = true;
            for s in field_offset..(field_offset + field_width) {
                if w[i].slots[s] != q_word.slots[s] {
                    eq = false;
                    break;
                }
            }
            if eq {
                anc[i] ^= 1;
            }
        }
    };

    let g_copy = |anc: &[u8], out: &mut [u8]| {
        for i in 0..anc.len() {
            out[i] ^= anc[i];
        }
    };

    // Forward 3-register Bennett cycle: compute -> copy -> uncompute
    g_compute(&words, &mut ancilla);
    g_copy(&ancilla, &mut output);
    if !skip_uncompute {
        g_compute(&words, &mut ancilla);
    }

    let matched_docks = output.iter().filter(|&&b| b == 1).count();
    let uncompute_residual_tags = ancilla.iter().filter(|&&b| b != 0).count();
    let ancilla_bits_erased = uncompute_residual_tags;
    let words_preserved_exact = words == words_init;

    // Explicit bijective inverse B^{-1} = G_compute o G_copy o G_uncompute applied to (words, ancilla, output)
    let mut inv_ancilla = ancilla;
    let mut inv_output = output;
    g_compute(&words, &mut inv_ancilla);
    g_copy(&inv_ancilla, &mut inv_output);
    g_compute(&words, &mut inv_ancilla);

    let bijective_inverse_exact = words == words_init
        && inv_ancilla.iter().all(|&b| b == 0)
        && inv_output.iter().all(|&b| b == 0);

    BennettCamReport {
        n_docks: n,
        matched_docks,
        uncompute_residual_tags,
        ancilla_bits_erased,
        words_preserved_exact,
        bijective_inverse_exact,
    }
}

// =================================================================================================
// 3. PART E: HYPERBOLIC MINKOWSKI/KROTOV ATTRACTOR MEMORY & UNITARY ZERO-ATTRACTOR CONTROL
// =================================================================================================

#[inline]
fn mink_dot_f64(u: &[f64; 5], v: &[f64; 5]) -> f64 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4]
}

/// Cancellation-free squared Minkowski chord B(u - v, u - v) = 2 (cosh(d_H(u, v)) - 1) >= 0 on H^4.
#[inline]
fn hyp_chord_sq(u: &[f64; 5], v: &[f64; 5]) -> f64 {
    let d0 = u[0] - v[0];
    let d1 = u[1] - v[1];
    let d2 = u[2] - v[2];
    let d3 = u[3] - v[3];
    let d4 = u[4] - v[4];
    (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 - d4 * d4).max(0.0)
}

/// Cancellation-free Minkowski inner product on H^4:
/// B(u, v) = -1 - (1 / 2) B(u - v, u - v), exact whenever B(u, u) = B(v, v) = -1.
#[inline]
fn mink_dot_h4(u: &[f64; 5], v: &[f64; 5]) -> f64 {
    -1.0 - 0.5 * hyp_chord_sq(u, v)
}

/// Cancellation-free hyperbolic geodesic distance on H^4:
/// d_H(u, v) = 2 asinh((1 / 2) sqrt(B(u - v, u - v))), avoiding acosh(1 + eps) precision loss.
#[inline]
fn hyp_dist(u: &[f64; 5], v: &[f64; 5]) -> f64 {
    2.0 * (0.5 * hyp_chord_sq(u, v).sqrt()).asinh()
}

fn make_hyperbolic_cue(target: &[f64; 5], eta: f64, rng: &mut SplitMix64) -> [f64; 5] {
    // Draw a deterministic 5-vector, project orthogonal to target in R^{4,1}, normalize spacelike norm to 1
    let mut raw = [0.0f64; 5];
    for c in &mut raw {
        *c = rng.next_f64() * 2.0 - 1.0;
    }
    // Since B(target, target) = -1, tangent projection is v = raw + B(raw, target) * target
    let proj = mink_dot_f64(&raw, target);
    let mut tang = [0.0f64; 5];
    for i in 0..5 {
        tang[i] = raw[i] + proj * target[i];
    }
    let norm = mink_dot_f64(&tang, &tang).max(1e-18).sqrt();
    for c in &mut tang {
        *c /= norm;
    }
    let ch = eta.cosh();
    let sh = eta.sinh();
    let mut cue = [0.0f64; 5];
    for i in 0..4 {
        cue[i] = ch * target[i] + sh * tang[i];
    }
    // Exact positive-sum projection onto future sheet H^4 (zero cancellation)
    cue[4] = (1.0 + cue[0] * cue[0] + cue[1] * cue[1] + cue[2] * cue[2] + cue[3] * cue[3]).sqrt();
    cue
}

/// Exact Minkowski-inner-product Ramsauer/Krotov energy on the H^4 hyperboloid:
///   E_H(q) = -(1 / beta) ln sum_mu exp(beta * B(q, p_mu))
/// Since q -> B(q, p_mu) is linear in q and log-sum-exp is convex, E_H(q) is concave on R^{4,1};
/// its exact Majorization-Minimization (CCCP) update over H^4 is the Lorentz-normalized softmax
/// centroid q_next = a / sqrt(-B(a, a)), a = sum_mu softmax(beta * B(q, p_mu)) * p_mu.
fn hyp_krotov_energy(q: &[f64; 5], patterns: &[[f64; 5]], beta: f64) -> f64 {
    let mut max_b = f64::NEG_INFINITY;
    for p in patterns {
        let b = mink_dot_h4(q, p);
        if b > max_b {
            max_b = b;
        }
    }
    let mut sum_exp = 0.0;
    for p in patterns {
        let b = mink_dot_h4(q, p);
        sum_exp += (beta * (b - max_b)).exp();
    }
    -max_b - sum_exp.ln() / beta
}

fn hyp_krotov_step(q: &[f64; 5], patterns: &[[f64; 5]], beta: f64) -> [f64; 5] {
    let mut max_b = f64::NEG_INFINITY;
    let mut best_idx = 0usize;
    for (idx, p) in patterns.iter().enumerate() {
        let b = mink_dot_h4(q, p);
        if b > max_b {
            max_b = b;
            best_idx = idx;
        }
    }
    let p_best = &patterns[best_idx];
    // Cancellation-free Lorentz centroid: a = p_best + delta,
    // with -B(a, a) = 1 + sum_{mu != best} u_mu * B(p_mu - p_best, p_mu - p_best) - B(delta, delta).
    let mut delta_num = [0.0f64; 5];
    let mut chord_num = 0.0f64;
    let mut w_sum = 0.0f64;
    for (idx, p) in patterns.iter().enumerate() {
        let b = mink_dot_h4(q, p);
        let w = (beta * (b - max_b)).exp();
        if w > 1e-300 {
            w_sum += w;
            if idx != best_idx {
                let d0 = p[0] - p_best[0];
                let d1 = p[1] - p_best[1];
                let d2 = p[2] - p_best[2];
                let d3 = p[3] - p_best[3];
                let d4 = p[4] - p_best[4];
                delta_num[0] += w * d0;
                delta_num[1] += w * d1;
                delta_num[2] += w * d2;
                delta_num[3] += w * d3;
                delta_num[4] += w * d4;
                chord_num += w * (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 - d4 * d4).max(0.0);
            }
        }
    }
    let mut delta = [0.0f64; 5];
    for i in 0..5 {
        delta[i] = delta_num[i] / w_sum;
    }
    let neg_b_aa = (1.0 + (chord_num / w_sum) - mink_dot_f64(&delta, &delta)).max(1.0);
    let norm = neg_b_aa.sqrt();
    let mut out = [0.0f64; 5];
    for i in 0..4 {
        out[i] = (p_best[i] + delta[i]) / norm;
    }
    out[4] = (1.0 + out[0] * out[0] + out[1] * out[1] + out[2] * out[2] + out[3] * out[3]).sqrt();
    out
}

/// Enumerate flat 4D D_4 points inside Euclidean geodesic ball of radius R * sqrt(2)
/// (so minimum pairwise separation matches hyperbolic d_min = acosh(3) after uniform scaling).
fn flat_d4_euclidean_ball_points(max_radius_steps: usize) -> Vec<[f64; 4]> {
    let r_lim = (max_radius_steps as i32) * 2;
    let r_sq_max = 2 * (max_radius_steps as i32) * (max_radius_steps as i32);
    let scale = 3.0f64.acosh() / 2.0f64.sqrt();
    let mut pts = Vec::new();
    for x0 in -r_lim..=r_lim {
        for x1 in -r_lim..=r_lim {
            for x2 in -r_lim..=r_lim {
                for x3 in -r_lim..=r_lim {
                    if (x0 + x1 + x2 + x3).rem_euclid(2) != 0 {
                        continue;
                    }
                    let sq = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3;
                    if sq <= r_sq_max {
                        pts.push([
                            (x0 as f64) * scale,
                            (x1 as f64) * scale,
                            (x2 as f64) * scale,
                            (x3 as f64) * scale,
                        ]);
                    }
                }
            }
        }
    }
    pts
}

#[inline]
fn euclid4_dist_sq(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    let d0 = a[0] - b[0];
    let d1 = a[1] - b[1];
    let d2 = a[2] - b[2];
    let d3 = a[3] - b[3];
    d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
}

#[inline]
fn euclid4_dist(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    euclid4_dist_sq(a, b).sqrt()
}

/// Exact bias-corrected Euclidean Ramsauer/Krotov energy for non-unit-norm lattice patterns:
///   E_E(q) = (1 / 2) ||q||^2 - (1 / beta) ln sum_mu exp(beta * (q . p_mu - (1 / 2) ||p_mu||^2))
///          = -(1 / beta) ln sum_mu exp(-(beta / 2) ||q - p_mu||^2)
/// Its exact CCCP/MM step is the Gaussian-softmax centroid q_next = sum_mu w_mu p_mu.
fn flat_krotov_energy(q: &[f64; 4], patterns: &[[f64; 4]], beta: f64) -> f64 {
    let mut min_half_d2 = f64::INFINITY;
    for p in patterns {
        let half_d2 = 0.5 * euclid4_dist_sq(q, p);
        if half_d2 < min_half_d2 {
            min_half_d2 = half_d2;
        }
    }
    let mut sum_exp = 0.0;
    for p in patterns {
        let half_d2 = 0.5 * euclid4_dist_sq(q, p);
        sum_exp += (-beta * (half_d2 - min_half_d2)).exp();
    }
    min_half_d2 - sum_exp.ln() / beta
}

fn flat_krotov_step(q: &[f64; 4], patterns: &[[f64; 4]], beta: f64) -> [f64; 4] {
    let mut min_half_d2 = f64::INFINITY;
    for p in patterns {
        let half_d2 = 0.5 * euclid4_dist_sq(q, p);
        if half_d2 < min_half_d2 {
            min_half_d2 = half_d2;
        }
    }
    let mut acc = [0.0f64; 4];
    let mut w_sum = 0.0;
    for p in patterns {
        let half_d2 = 0.5 * euclid4_dist_sq(q, p);
        let w = (-beta * (half_d2 - min_half_d2)).exp();
        if w > 1e-300 {
            w_sum += w;
            for i in 0..4 {
                acc[i] += w * p[i];
            }
        }
    }
    for i in 0..4 {
        acc[i] /= w_sum;
    }
    acc
}

/// Exact unitary bare-beat operator on B_1 (25 docks) x 24 ports = 600 states:
/// Local 24x24 Householder-Grover coin C_24 = (2/24) J - I composed with exact involutive
/// port-reflection shift S across internal edges and boundary self-reflections.
struct UnitaryControlReport {
    hilbert_dim: usize,
    n_beats: usize,
    fixed_point_residual: f64,
    max_norm_err: f64,
    initial_dist: f64,
    final_dist: f64,
    max_dist_drift: f64,
    contraction_ratio: f64,
}

fn run_unitary_zero_attractor_control(
    b1: &CoxeterBall,
    roots: &[[i32; 4]; 24],
    adj24: &[[bool; 24]; 24],
    anti24: &[usize; 24],
    eta: f64,
    n_beats: usize,
) -> UnitaryControlReport {
    let n_docks = b1.depths.len(); // 25
    let dim = n_docks * 24; // 600

    // Build exact neighbor map for B_1: dock 0 has 24 neighbors 1..24 via facet g;
    // dock g+1 connects back to dock 0 via facet g (involution s_g^2 = 1), and boundary ports reflect via anti24.
    let mut port_target = vec![0usize; dim];
    // Reconstruct exact key->id for B_1
    let mut key_to_id: HashMap<u32, usize> = HashMap::new();
    let mut words: Vec<CfWord> = Vec::with_capacity(n_docks);
    key_to_id.insert(CfWord::EMPTY.key(), 0);
    words.push(CfWord::EMPTY);
    for g in 0..24u8 {
        let w = reduce_cf(&[g], adj24);
        key_to_id.insert(w.key(), words.len());
        words.push(w);
    }
    let _ = roots;
    for d in 0..n_docks {
        let wd = words[d];
        for g in 0..24u8 {
            let mut raw = [0u8; 3];
            raw[..(wd.len as usize)].copy_from_slice(&wd.gens[..(wd.len as usize)]);
            raw[wd.len as usize] = g;
            let nw = reduce_cf(&raw[..=(wd.len as usize)], adj24);
            let src_idx = d * 24 + (g as usize);
            if let Some(&nbr) = key_to_id.get(&nw.key()) {
                // Exact involutive edge swap between (d, g) and (nbr, g)
                port_target[src_idx] = nbr * 24 + (g as usize);
            } else {
                // Boundary port: swap with antipode if antipode is also a boundary port, else reflect onto self
                let opp = anti24[g as usize] as u8;
                raw[wd.len as usize] = opp;
                let nw_opp = reduce_cf(&raw[..=(wd.len as usize)], adj24);
                if key_to_id.contains_key(&nw_opp.key()) {
                    port_target[src_idx] = src_idx;
                } else {
                    port_target[src_idx] = d * 24 + (opp as usize);
                }
            }
        }
    }
    for i in 0..dim {
        assert_eq!(port_target[port_target[i]], i, "shift must be an exact involution");
    }

    let step_unitary = |state: &[f64]| -> Vec<f64> {
        let mut coined = vec![0.0f64; dim];
        for d in 0..n_docks {
            let base = d * 24;
            let mut sum = 0.0;
            for p in 0..24 {
                sum += state[base + p];
            }
            let mean2 = (2.0 / 24.0) * sum;
            for p in 0..24 {
                coined[base + p] = mean2 - state[base + p];
            }
        }
        let mut next = vec![0.0f64; dim];
        for i in 0..dim {
            next[port_target[i]] = coined[i];
        }
        next
    };

    // Exact fixed-point attractor candidate phi_star = uniform unit vector (U phi_star = phi_star)
    let inv_sqrt_dim = 1.0 / (dim as f64).sqrt();
    let phi_star = vec![inv_sqrt_dim; dim];
    let u_phi = step_unitary(&phi_star);
    let fixed_point_residual = phi_star
        .iter()
        .zip(u_phi.iter())
        .map(|(a, b)| (a - b) * (a - b))
        .sum::<f64>()
        .sqrt();

    // Build orthogonal perturbation delta (sum delta = 0, ||delta|| = 1)
    let mut rng = SplitMix64::new(0x554e_4954_4152_5931);
    let mut delta = vec![0.0f64; dim];
    let mut mean = 0.0;
    for x in &mut delta {
        *x = rng.next_f64() * 2.0 - 1.0;
        mean += *x;
    }
    mean /= dim as f64;
    let mut d_norm_sq = 0.0;
    for x in &mut delta {
        *x -= mean;
        d_norm_sq += *x * *x;
    }
    let d_norm = d_norm_sq.sqrt();
    for x in &mut delta {
        *x /= d_norm;
    }

    // Perturbed cue psi_0 = cos(eta) phi_star + sin(eta) delta
    let c = eta.cos();
    let s = eta.sin();
    let mut psi: Vec<f64> = (0..dim).map(|i| c * phi_star[i] + s * delta[i]).collect();

    let l2_dist = |a: &[f64], b: &[f64]| -> f64 {
        a.iter()
            .zip(b.iter())
            .map(|(x, y)| (x - y) * (x - y))
            .sum::<f64>()
            .sqrt()
    };
    let l2_norm = |a: &[f64]| -> f64 { a.iter().map(|x| x * x).sum::<f64>().sqrt() };

    let initial_dist = l2_dist(&psi, &phi_star);
    let mut max_norm_err = (l2_norm(&psi) - 1.0).abs();
    let mut max_dist_drift = 0.0f64;

    for _ in 0..n_beats {
        psi = step_unitary(&psi);
        let ne = (l2_norm(&psi) - 1.0).abs();
        if ne > max_norm_err {
            max_norm_err = ne;
        }
        let d_now = l2_dist(&psi, &phi_star);
        let drift = (d_now - initial_dist).abs();
        if drift > max_dist_drift {
            max_dist_drift = drift;
        }
    }
    let final_dist = l2_dist(&psi, &phi_star);

    UnitaryControlReport {
        hilbert_dim: dim,
        n_beats,
        fixed_point_residual,
        max_norm_err,
        initial_dist,
        final_dist,
        max_dist_drift,
        contraction_ratio: final_dist / initial_dist,
    }
}

// =================================================================================================
// 4. BENCHMARK ORCHESTRATOR & JSON WRITER
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "0.0".to_string()
    } else {
        format!("{:.12e}", v)
    }
}

fn main() {
    let cli = parse_cli();
    let t_start = Instant::now();

    let roots = build_d4_roots();
    let adj24 = build_adj24(&roots);
    let anti24 = build_antipode24(&roots);

    let max_ball_r = match cli.mode {
        RunMode::Smoke => 3,
        RunMode::Full => 4,
    };

    // ---------------------------------------------------------------------------------------------
    // PART A: Exact {3,4,3,4} Balls B_1..B_4 vs Optimal Flat 2D NEWS, 3D Cubic, 4D D_4 Controls
    // ---------------------------------------------------------------------------------------------
    let mut balls: Vec<CoxeterBall> = Vec::new();
    for r in 1..=max_ball_r {
        // Build explicit adjacency for real BFS on B_1..B_4!
        balls.push(build_coxeter_ball(r, &roots, &adj24, true));
    }

    struct PartARow {
        radius: usize,
        n_docks: usize,
        shell_count: usize,
        all_on_hyperboloid: bool,
        all_centers_unique: bool,
        hyp_broadcast_hops: usize,
        hyp_round_trip_hops: usize,
        hyp_mean_hop: f64,
        flat_2d_broadcast_hops: usize,
        flat_2d_round_trip_hops: usize,
        flat_2d_mean_hop: f64,
        flat_3d_broadcast_hops: usize,
        flat_3d_round_trip_hops: usize,
        flat_3d_mean_hop: f64,
        flat_4d_d4_broadcast_hops: usize,
        flat_4d_d4_round_trip_hops: usize,
        flat_4d_d4_mean_hop: f64,
        speedup_vs_2d: f64,
        speedup_vs_3d: f64,
        speedup_vs_4d_d4: f64,
        hyp_radius_over_ln_n: f64,
    }

    let mut part_a_rows: Vec<PartARow> = Vec::new();
    for b in &balls {
        let n = b.depths.len();
        let hyp_w = bfs_wave_stats_adj(&b.adj, 0);
        assert_eq!(hyp_w.visited, n);
        assert_eq!(hyp_w.broadcast_hops, b.radius);

        let w2 = flat_2d_news_wave(n);
        let w3 = flat_3d_cubic_wave(n);
        let w4 = flat_4d_d4_wave(n, &roots);

        part_a_rows.push(PartARow {
            radius: b.radius,
            n_docks: n,
            shell_count: *b.shell_counts.last().unwrap(),
            all_on_hyperboloid: b.all_on_hyperboloid,
            all_centers_unique: b.all_centers_unique,
            hyp_broadcast_hops: hyp_w.broadcast_hops,
            hyp_round_trip_hops: hyp_w.round_trip_hops,
            hyp_mean_hop: hyp_w.mean_hop_dist,
            flat_2d_broadcast_hops: w2.broadcast_hops,
            flat_2d_round_trip_hops: w2.round_trip_hops,
            flat_2d_mean_hop: w2.mean_hop_dist,
            flat_3d_broadcast_hops: w3.broadcast_hops,
            flat_3d_round_trip_hops: w3.round_trip_hops,
            flat_3d_mean_hop: w3.mean_hop_dist,
            flat_4d_d4_broadcast_hops: w4.broadcast_hops,
            flat_4d_d4_round_trip_hops: w4.round_trip_hops,
            flat_4d_d4_mean_hop: w4.mean_hop_dist,
            speedup_vs_2d: (w2.broadcast_hops as f64) / (hyp_w.broadcast_hops as f64),
            speedup_vs_3d: (w3.broadcast_hops as f64) / (hyp_w.broadcast_hops as f64),
            speedup_vs_4d_d4: (w4.broadcast_hops as f64) / (hyp_w.broadcast_hops as f64),
            hyp_radius_over_ln_n: (hyp_w.broadcast_hops as f64) / (n as f64).ln(),
        });
    }

    let ns_f64: Vec<f64> = part_a_rows.iter().map(|r| r.n_docks as f64).collect();
    let r2_f64: Vec<f64> = part_a_rows.iter().map(|r| r.flat_2d_broadcast_hops as f64).collect();
    let r3_f64: Vec<f64> = part_a_rows.iter().map(|r| r.flat_3d_broadcast_hops as f64).collect();
    let r4_f64: Vec<f64> = part_a_rows.iter().map(|r| r.flat_4d_d4_broadcast_hops as f64).collect();
    let slope_2d = fit_loglog_slope(&ns_f64, &r2_f64);
    let slope_3d = fit_loglog_slope(&ns_f64, &r3_f64);
    let slope_4d_d4 = fit_loglog_slope(&ns_f64, &r4_f64);

    // ---------------------------------------------------------------------------------------------
    // PART B: .cmp. Truth Table, andext Rules, and Bit-Slice maxval/minval Constant-Width Scaling
    // ---------------------------------------------------------------------------------------------
    let mut cmp_cells_checked = 0usize;
    let mut cmp_cells_passed = 0usize;
    let pairs = [(-5i64, 3i64), (7i64, 7i64), (11i64, 4i64)];
    for op in 0..8u8 {
        for &(a, b) in &pairs {
            cmp_cells_checked += 1;
            let expected = match op {
                CMP_NIL => false,
                CMP_GT => a > b,
                CMP_EQ => a == b,
                CMP_GE => a >= b,
                CMP_LT => a < b,
                CMP_NE => a != b,
                CMP_LE => a <= b,
                CMP_DC => true,
                _ => unreachable!(),
            };
            if cmp_eval(op, a, b) == expected {
                cmp_cells_passed += 1;
            }
        }
    }

    // Potter Fig 7-9 style mixed-operator andext table:
    // (age >= 10 AND age <= 18) [group 1] OR (age == 65) [group 0]
    let rule_ops = [CMP_GE, CMP_LE, CMP_EQ];
    let rule_vals = [10i64, 18i64, 65i64];
    let rule_groups = [1u32, 1u32, 0u32];
    let mut andext_cases_passed = 0usize;
    let andext_cases_total = 100usize;
    for age in 0..100i64 {
        let row_matches: Vec<bool> = (0..3)
            .map(|k| cmp_eval(rule_ops[k], age, rule_vals[k]))
            .collect();
        let got = eval_andext(&row_matches, &rule_groups);
        let expected = (age >= 10 && age <= 18) || age == 65;
        if got == expected {
            andext_cases_passed += 1;
        }
    }

    struct ExtremumBenchRow {
        radius: usize,
        n_docks: usize,
        bit_width: usize,
        max_steps: usize,
        min_steps: usize,
        max_value: u32,
        min_value: u32,
        max_exact_match: bool,
        min_exact_match: bool,
        hyp_wave_beats: usize,
        flat_2d_wave_beats: usize,
        flat_4d_d4_wave_beats: usize,
    }

    let bit_widths = [8usize, 12, 16];
    let mut extremum_rows: Vec<ExtremumBenchRow> = Vec::new();
    for row_a in &part_a_rows {
        let n = row_a.n_docks;
        for &bw in &bit_widths {
            let mask_val = (1u32 << bw) - 1;
            let mut rng = SplitMix64::new(0x4249_5453_4c49_4345 ^ ((n as u64) << 16) ^ (bw as u64));
            let mut words = vec![TernaryWord24::ZERO; n];
            let mut active = vec![true; n];
            let mut ref_max = 0u32;
            let mut ref_min = u32::MAX;
            for i in 0..n {
                // Leave ~10% idle holes to prove hole-skipping under active scope masking
                let is_act = (i % 10) != 9;
                active[i] = is_act;
                let v = (rng.next_u64() as u32) & mask_val;
                words[i].set_binary_u32(0, bw, v);
                if is_act {
                    if v > ref_max {
                        ref_max = v;
                    }
                    if v < ref_min {
                        ref_min = v;
                    }
                }
            }
            let mx = bitslice_maxdex(&words, &active, 0, bw);
            let mn = bitslice_mindex(&words, &active, 0, bw);

            let ref_max_cnt = (0..n)
                .filter(|&i| active[i] && words[i].get_binary_u32(0, bw) == ref_max)
                .count();
            let ref_min_cnt = (0..n)
                .filter(|&i| active[i] && words[i].get_binary_u32(0, bw) == ref_min)
                .count();

            extremum_rows.push(ExtremumBenchRow {
                radius: row_a.radius,
                n_docks: n,
                bit_width: bw,
                max_steps: mx.bit_slice_steps,
                min_steps: mn.bit_slice_steps,
                max_value: mx.value,
                min_value: mn.value,
                max_exact_match: mx.value == ref_max && mx.indices.len() == ref_max_cnt,
                min_exact_match: mn.value == ref_min && mn.indices.len() == ref_min_cnt,
                hyp_wave_beats: mx.bit_slice_steps * row_a.hyp_round_trip_hops,
                flat_2d_wave_beats: mx.bit_slice_steps * row_a.flat_2d_round_trip_hops,
                flat_4d_d4_wave_beats: mx.bit_slice_steps * row_a.flat_4d_d4_round_trip_hops,
            });
        }
    }

    // ---------------------------------------------------------------------------------------------
    // PART C: Multi-Wave andif / andfor / andcons Cross-Row Semantic Join on (object, attr, value)
    // ---------------------------------------------------------------------------------------------
    // 24-trit layout: object [0..8) (3^8 = 6,561), attribute [8..12) (3^4 = 81),
    //                 value [12..20) (3^8 = 6,561), tag [20..24) (3^4 = 81).
    const OBJECT_ID_TRITS: usize = 8;
    const OBJECT_ID_CAPACITY: usize = 6561; // 3^8
    const ATTR_CLASS: u32 = 1;
    const ATTR_SCORE: u32 = 2;
    const ATTR_ENERGY: u32 = 3;
    const TARGET_CLASS: u32 = 2;
    const SCORE_MIN: i64 = 70;
    const ENERGY_MAX: i64 = 35;

    struct JoinBenchRow {
        radius: usize,
        n_docks: usize,
        n_objects: usize,
        n_triples: usize,
        occupied_docks: usize,
        vacant_docks: usize,
        occupancy_fraction: f64,
        class_candidates: usize,
        joined_matches: usize,
        reference_matches: usize,
        exact_join_match: bool,
        responder_unwind_exact: bool,
        bnr_fail_branch_actions: usize,
        wave_count: usize,
        hyp_join_hops: usize,
        flat_2d_join_hops: usize,
        flat_3d_join_hops: usize,
        flat_4d_d4_join_hops: usize,
    }

    let join_tree = AndNode::AndFor {
        var_slot: 0,
        bind_field: BindField::Object,
        clause: ClauseSpec::Fixed(TripleClause {
            object_op: CMP_DC,
            object_val: 0,
            attr_op: CMP_EQ,
            attr_val: ATTR_CLASS as i64,
            value_op: CMP_EQ,
            value_val: TARGET_CLASS as i64,
        }),
        child: Box::new(AndNode::AndIf {
            clause: ClauseSpec::BoundObject {
                var_slot: 0,
                attr_op: CMP_EQ,
                attr_val: ATTR_SCORE as i64,
                value_op: CMP_GE,
                value_val: SCORE_MIN,
            },
            child: Some(Box::new(AndNode::AndIf {
                clause: ClauseSpec::BoundObject {
                    var_slot: 0,
                    attr_op: CMP_EQ,
                    attr_val: ATTR_ENERGY as i64,
                    value_op: CMP_LE,
                    value_val: ENERGY_MAX,
                },
                child: None,
                record_joined_var: Some(0),
                fire_action: true,
            })),
            record_joined_var: None,
            fire_action: true,
        }),
        fire_action: true,
    };

    let bnr_fail_tree = AndNode::AndIf {
        clause: ClauseSpec::Fixed(TripleClause {
            object_op: CMP_DC,
            object_val: 0,
            attr_op: CMP_EQ,
            attr_val: ATTR_CLASS as i64,
            value_op: CMP_EQ,
            value_val: TARGET_CLASS as i64,
        }),
        child: Some(Box::new(AndNode::AndIf {
            clause: ClauseSpec::Fixed(TripleClause {
                object_op: CMP_DC,
                object_val: 0,
                attr_op: CMP_EQ,
                attr_val: ATTR_SCORE as i64,
                value_op: CMP_GE,
                value_val: 5000,
            }),
            child: None,
            record_joined_var: None,
            fire_action: true,
        })),
        record_joined_var: None,
        fire_action: true,
    };

    let mut join_rows: Vec<JoinBenchRow> = Vec::new();
    for row_a in &part_a_rows {
        let n = row_a.n_docks;
        // 8-trit object-ID field caps distinct objects at 3^8 = 6,561; cap at 6,000 objects (18,000 triples).
        let max_objects = (n / 3).min(6000);
        let n_triples = max_objects * 3;
        let mut words = vec![TernaryWord24::ZERO; n];
        let mut active = vec![false; n];

        let mut rng = SplitMix64::new(0x4a4f_494e_5345_4d41 ^ (n as u64));
        let mut ref_objs: HashSet<u32> = HashSet::new();

        for obj in 0..max_objects {
            // Keep candidate class sparse (~2-3% so B_4 stays fast and realistic for rule matching)
            let class_id = if obj < 4 || rng.next_usize(48) == 0 {
                TARGET_CLASS
            } else {
                (rng.next_usize(12) as u32) + 3
            };
            let score = if obj == 0 {
                85
            } else {
                (rng.next_usize(100) as u32) + 1
            };
            let energy = if obj == 0 {
                20
            } else {
                (rng.next_usize(100) as u32) + 1
            };

            // Spread the three facts of each object across non-adjacent docks
            let d0 = obj;
            let d1 = max_objects + obj;
            let d2 = 2 * max_objects + obj;

            words[d0].set_field_u32(0, 8, obj as u32);
            words[d0].set_field_u32(8, 4, ATTR_CLASS);
            words[d0].set_field_u32(12, 8, class_id);
            active[d0] = true;

            words[d1].set_field_u32(0, 8, obj as u32);
            words[d1].set_field_u32(8, 4, ATTR_SCORE);
            words[d1].set_field_u32(12, 8, score);
            active[d1] = true;

            words[d2].set_field_u32(0, 8, obj as u32);
            words[d2].set_field_u32(8, 4, ATTR_ENERGY);
            words[d2].set_field_u32(12, 8, energy);
            active[d2] = true;

            if class_id == TARGET_CLASS && (score as i64) >= SCORE_MIN && (energy as i64) <= ENERGY_MAX {
                ref_objs.insert(obj as u32);
            }
        }

        // Execute multi-wave andcons(andfor -> andif -> andif) via reusable eval_andcons executor
        let join_stats = eval_andcons(&words, &active, &join_tree);
        assert!(join_stats.succeeded, "live join must succeed");
        assert!(join_stats.responder_unwind_exact, "andcons responder unwind must be exact");

        // Execute BNR fail-branch negative control via the same eval_andcons executor
        let fail_stats = eval_andcons(&words, &active, &bnr_fail_tree);
        assert!(!fail_stats.succeeded && fail_stats.actions_fired == 0, "BNR fail branch must run 0 actions");

        let wave_count = join_stats.wave_count;
        join_rows.push(JoinBenchRow {
            radius: row_a.radius,
            n_docks: n,
            n_objects: max_objects,
            n_triples,
            occupied_docks: n_triples,
            vacant_docks: n - n_triples,
            occupancy_fraction: (n_triples as f64) / (n as f64),
            class_candidates: join_stats.root_candidates,
            joined_matches: join_stats.joined_objects.len(),
            reference_matches: ref_objs.len(),
            exact_join_match: join_stats.joined_objects == ref_objs,
            responder_unwind_exact: join_stats.responder_unwind_exact,
            bnr_fail_branch_actions: fail_stats.actions_fired,
            wave_count,
            hyp_join_hops: wave_count * row_a.hyp_round_trip_hops,
            flat_2d_join_hops: wave_count * row_a.flat_2d_round_trip_hops,
            flat_3d_join_hops: wave_count * row_a.flat_3d_round_trip_hops,
            flat_4d_d4_join_hops: wave_count * row_a.flat_4d_d4_round_trip_hops,
        });
    }

    // ---------------------------------------------------------------------------------------------
    // PART D: Simultaneous 2^n - 2 Multi-View Recall Without Re-Sorting or Pointers
    // ---------------------------------------------------------------------------------------------
    struct MultiViewRow {
        radius: usize,
        n_docks: usize,
        n_components: usize,
        trits_per_component: usize,
        expected_views: usize,
        views_tested: usize,
        views_exact: usize,
        resorts_performed: usize,
        pointer_derefs: usize,
        hops_per_view_hyp: usize,
        hops_per_view_flat_2d: usize,
    }

    let mut multiview_rows: Vec<MultiViewRow> = Vec::new();
    let mv_configs: [(usize, usize, usize); 4] = [
        (2, 4, 6), // B_2 (481), n=4 -> 14 views (4*6 = 24 trits)
        (2, 6, 4), // B_2 (481), n=6 -> 62 views (6*4 = 24 trits)
        (3, 4, 6), // B_3 (8857), n=4 -> 14 views
        (3, 6, 4), // B_3 (8857), n=6 -> 62 views
    ];
    for (r_idx, n_comp, width) in mv_configs {
        let row_a = &part_a_rows[r_idx - 1];
        let n = row_a.n_docks;
        let mod_v = 3u32.pow(width as u32);
        let mut rng = SplitMix64::new(0x4d56_4945_5753_0001 ^ ((n as u64) << 8) ^ (n_comp as u64));
        let mut words = vec![TernaryWord24::ZERO; n];
        let mut raw_records: Vec<Vec<u32>> = Vec::with_capacity(n);
        for i in 0..n {
            let mut rec = Vec::with_capacity(n_comp);
            for c in 0..n_comp {
                // Keep small structured domain so multi-row views return rich responder sets
                let v = (rng.next_u64() as u32) % mod_v.min(12);
                words[i].set_field_u32(c * width, width, v);
                rec.push(v);
            }
            raw_records.push(rec);
        }

        let expected_views = (1usize << n_comp) - 2;
        let mut views_tested = 0usize;
        let mut views_exact = 0usize;
        // Pick a probe record from the middle of the ball and query EVERY nonempty proper key subset!
        let probe_rec = &raw_records[n / 2];

        for mask in 1usize..((1usize << n_comp) - 1) {
            views_tested += 1;
            // Build 24-trit comparand + slot mask for this subset of components
            let mut cmp_word = TernaryWord24::ZERO;
            let mut slot_mask = [false; 24];
            for c in 0..n_comp {
                if ((mask >> c) & 1) == 1 {
                    cmp_word.set_field_u32(c * width, width, probe_rec[c]);
                    for s in (c * width)..((c + 1) * width) {
                        slot_mask[s] = true;
                    }
                }
            }
            // Masked parallel CAM search on untouched memory (0 re-sorts, 0 pointers)
            let mut cam_hits = Vec::new();
            for i in 0..n {
                let mut ok = true;
                for s in 0..24 {
                    if slot_mask[s] && words[i].slots[s] != cmp_word.slots[s] {
                        ok = false;
                        break;
                    }
                }
                if ok {
                    cam_hits.push(i);
                }
            }
            // Reference direct record match
            let mut ref_hits = Vec::new();
            for i in 0..n {
                let mut ok = true;
                for c in 0..n_comp {
                    if ((mask >> c) & 1) == 1 && raw_records[i][c] != probe_rec[c] {
                        ok = false;
                        break;
                    }
                }
                if ok {
                    ref_hits.push(i);
                }
            }
            if cam_hits == ref_hits && !cam_hits.is_empty() {
                views_exact += 1;
            }
        }

        multiview_rows.push(MultiViewRow {
            radius: row_a.radius,
            n_docks: n,
            n_components: n_comp,
            trits_per_component: width,
            expected_views,
            views_tested,
            views_exact,
            resorts_performed: 0,
            pointer_derefs: 0,
            hops_per_view_hyp: row_a.hyp_round_trip_hops,
            hops_per_view_flat_2d: row_a.flat_2d_round_trip_hops,
        });
    }

    // ---------------------------------------------------------------------------------------------
    // PART E: Base Reversible CAM vs Emergent Hyperbolic Minkowski/Krotov Attractor vs Unitary Control
    // ---------------------------------------------------------------------------------------------
    // E1: Base Reversible CAM genuine 3-register Bennett compute-copy-uncompute + explicit inverse on B_3 (8,857)
    let b3 = &balls[2];
    let b3_n = b3.depths.len();
    let mut base_cam_words = vec![TernaryWord24::ZERO; b3_n];
    for i in 0..b3_n {
        base_cam_words[i].set_field_u32(0, 12, i as u32);
    }
    let query_target_id = 4242u32;
    let base_cam_rep = run_bennett_reversible_cam(&base_cam_words, 0, 12, query_target_id, false);
    assert!(
        base_cam_rep.matched_docks == 1
            && base_cam_rep.uncompute_residual_tags == 0
            && base_cam_rep.ancilla_bits_erased == 0
            && base_cam_rep.words_preserved_exact
            && base_cam_rep.bijective_inverse_exact,
        "3-register Bennett reversible CAM verification failed"
    );

    // E2: Emergent Dissipative Hyperbolic Minkowski/Krotov Attractor Memory on H^4 vs Flat D_4 Capacity
    struct AttractorRow {
        radius: usize,
        geodesic_radius: f64,
        hyp_patterns: usize,
        flat_d4_patterns: usize,
        capacity_ratio_hyp_over_d4: f64,
        min_pair_sep: f64,
        cues_tested: usize,
        hyp_recall_accuracy: f64,
        hyp_mean_initial_dist: f64,
        hyp_mean_final_dist: f64,
        hyp_mean_contraction_ratio: f64,
        hyp_mean_energy_drop: f64,
        hyp_energy_monotone_all_steps: bool,
        flat_d4_recall_accuracy: f64,
        flat_d4_mean_contraction_ratio: f64,
        flat_d4_mean_energy_drop: f64,
        flat_d4_energy_monotone_all_steps: bool,
    }

    let eta_cue = 0.45f64;
    let beta_krotov = 10.0f64;
    let descent_steps = 8usize;
    let d_min_sep = 3.0f64.acosh();
    let mut attractor_rows: Vec<AttractorRow> = Vec::new();

    for r_idx in 1..=3usize {
        let ball = &balls[r_idx - 1];
        let patterns_h: Vec<[f64; 5]> = ball
            .centers
            .iter()
            .map(|c| [c[0] as f64, c[1] as f64, c[2] as f64, c[3] as f64, c[4] as f64])
            .collect();
        let flat_pts = flat_d4_euclidean_ball_points(r_idx);

        let n_cues = match (cli.mode, r_idx) {
            (RunMode::Smoke, 3) => 32,
            (RunMode::Full, 3) => 96,
            _ => 48.min(patterns_h.len()),
        };

        let mut rng = SplitMix64::new(0x4b52_4f54_4f56_0001 ^ (r_idx as u64));
        let mut hyp_hits = 0usize;
        let mut hyp_init_sum = 0.0;
        let mut hyp_final_sum = 0.0;
        let mut hyp_edrop_sum = 0.0;
        let mut hyp_monotone_all = true;

        for c_i in 0..n_cues {
            let target_idx = (c_i * patterns_h.len()) / n_cues;
            let target = &patterns_h[target_idx];
            let mut q = make_hyperbolic_cue(target, eta_cue, &mut rng);
            let d0 = hyp_dist(&q, target);
            let e0 = hyp_krotov_energy(&q, &patterns_h, beta_krotov);
            let mut e_prev = e0;
            for _ in 0..descent_steps {
                q = hyp_krotov_step(&q, &patterns_h, beta_krotov);
                let e_now = hyp_krotov_energy(&q, &patterns_h, beta_krotov);
                if e_now > e_prev + 1e-13 {
                    hyp_monotone_all = false;
                }
                e_prev = e_now;
            }
            let df = hyp_dist(&q, target);
            let ef = e_prev;
            if !(ef < e0) {
                hyp_monotone_all = false;
            }
            hyp_init_sum += d0;
            hyp_final_sum += df;
            hyp_edrop_sum += e0 - ef;
            if df < 1e-3 {
                hyp_hits += 1;
            }
        }

        // Flat 4D D_4 exact bias-corrected Euclidean Ramsauer/Krotov recall at identical cue distance eta_cue = 0.45
        let n_cues_flat = n_cues.min(flat_pts.len());
        let mut flat_hits = 0usize;
        let mut flat_init_sum = 0.0;
        let mut flat_final_sum = 0.0;
        let mut flat_edrop_sum = 0.0;
        let mut flat_monotone_all = true;
        for c_i in 0..n_cues_flat {
            let target_idx = (c_i * flat_pts.len()) / n_cues_flat;
            let target = &flat_pts[target_idx];
            let mut dir = [0.0f64; 4];
            let mut norm_sq = 0.0;
            for x in &mut dir {
                *x = rng.next_f64() * 2.0 - 1.0;
                norm_sq += *x * *x;
            }
            let norm = norm_sq.sqrt().max(1e-18);
            let mut q = [0.0f64; 4];
            for j in 0..4 {
                q[j] = target[j] + eta_cue * (dir[j] / norm);
            }
            let d0 = euclid4_dist(&q, target);
            let e0 = flat_krotov_energy(&q, &flat_pts, beta_krotov);
            let mut e_prev = e0;
            for _ in 0..descent_steps {
                q = flat_krotov_step(&q, &flat_pts, beta_krotov);
                let e_now = flat_krotov_energy(&q, &flat_pts, beta_krotov);
                if e_now > e_prev + 1e-13 {
                    flat_monotone_all = false;
                }
                e_prev = e_now;
            }
            let df = euclid4_dist(&q, target);
            let ef = e_prev;
            if !(ef < e0) {
                flat_monotone_all = false;
            }
            flat_init_sum += d0;
            flat_final_sum += df;
            flat_edrop_sum += e0 - ef;
            if df < 1e-3 {
                flat_hits += 1;
            }
        }

        attractor_rows.push(AttractorRow {
            radius: r_idx,
            geodesic_radius: (r_idx as f64) * d_min_sep,
            hyp_patterns: patterns_h.len(),
            flat_d4_patterns: flat_pts.len(),
            capacity_ratio_hyp_over_d4: (patterns_h.len() as f64) / (flat_pts.len() as f64),
            min_pair_sep: d_min_sep,
            cues_tested: n_cues,
            hyp_recall_accuracy: (hyp_hits as f64) / (n_cues as f64),
            hyp_mean_initial_dist: hyp_init_sum / (n_cues as f64),
            hyp_mean_final_dist: hyp_final_sum / (n_cues as f64),
            hyp_mean_contraction_ratio: hyp_final_sum / hyp_init_sum,
            hyp_mean_energy_drop: hyp_edrop_sum / (n_cues as f64),
            hyp_energy_monotone_all_steps: hyp_monotone_all,
            flat_d4_recall_accuracy: (flat_hits as f64) / (n_cues_flat as f64),
            flat_d4_mean_contraction_ratio: flat_final_sum / flat_init_sum,
            flat_d4_mean_energy_drop: flat_edrop_sum / (n_cues_flat as f64),
            flat_d4_energy_monotone_all_steps: flat_monotone_all,
        });
    }

    // E3: Honest Unitary Bare-Beat Zero-Attractor Negative Control
    let unitary_ctrl = run_unitary_zero_attractor_control(&balls[0], &roots, &adj24, &anti24, eta_cue, 64);

    // Exact R=4 geodesic-ball packing capacity comparison (B_4 = 162,049 vs flat 4D D_4 at same d_min = acosh(3))
    let r4_flat_d4_patterns = flat_d4_euclidean_ball_points(4).len();
    let r4_hyp_patterns = 162049usize;
    let r4_capacity_ratio = (r4_hyp_patterns as f64) / (r4_flat_d4_patterns as f64);

    let wall_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // SERIALIZE JSON DETERMINISTICALLY (ZERO EXTERNAL SERDE DEPENDENCY)
    // ---------------------------------------------------------------------------------------------
    let mut json = String::with_capacity(64 * 1024);
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    json.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));
    json.push_str("  \"word_slots\": 24,\n");
    json.push_str("  \"ternary_states_per_dock\": 282429536481,\n");

    // Part A
    json.push_str("  \"part_a_wave_diameter\": {\n");
    json.push_str(&format!("    \"flat_2d_loglog_slope\": {},\n", fmt_f64(slope_2d)));
    json.push_str(&format!("    \"flat_3d_loglog_slope\": {},\n", fmt_f64(slope_3d)));
    json.push_str(&format!("    \"flat_4d_d4_loglog_slope\": {},\n", fmt_f64(slope_4d_d4)));
    json.push_str("    \"balls\": [\n");
    for (idx, r) in part_a_rows.iter().enumerate() {
        let comma = if idx + 1 < part_a_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"radius\": {}, \"n_docks\": {}, \"shell_count\": {}, \"all_on_hyperboloid\": {}, \"all_centers_unique\": {}, \"hyp_broadcast_hops\": {}, \"hyp_round_trip_hops\": {}, \"hyp_mean_hop\": {}, \"flat_2d_broadcast_hops\": {}, \"flat_2d_round_trip_hops\": {}, \"flat_2d_mean_hop\": {}, \"flat_3d_broadcast_hops\": {}, \"flat_3d_round_trip_hops\": {}, \"flat_3d_mean_hop\": {}, \"flat_4d_d4_broadcast_hops\": {}, \"flat_4d_d4_round_trip_hops\": {}, \"flat_4d_d4_mean_hop\": {}, \"speedup_vs_2d\": {}, \"speedup_vs_3d\": {}, \"speedup_vs_4d_d4\": {}, \"hyp_radius_over_ln_n\": {}}}{}\n",
            r.radius,
            r.n_docks,
            r.shell_count,
            r.all_on_hyperboloid,
            r.all_centers_unique,
            r.hyp_broadcast_hops,
            r.hyp_round_trip_hops,
            fmt_f64(r.hyp_mean_hop),
            r.flat_2d_broadcast_hops,
            r.flat_2d_round_trip_hops,
            fmt_f64(r.flat_2d_mean_hop),
            r.flat_3d_broadcast_hops,
            r.flat_3d_round_trip_hops,
            fmt_f64(r.flat_3d_mean_hop),
            r.flat_4d_d4_broadcast_hops,
            r.flat_4d_d4_round_trip_hops,
            fmt_f64(r.flat_4d_d4_mean_hop),
            fmt_f64(r.speedup_vs_2d),
            fmt_f64(r.speedup_vs_3d),
            fmt_f64(r.speedup_vs_4d_d4),
            fmt_f64(r.hyp_radius_over_ln_n),
            comma
        ));
    }
    json.push_str("    ]\n  },\n");

    // Part B
    json.push_str("  \"part_b_cmp_and_bitslice\": {\n");
    json.push_str(&format!("    \"cmp_truth_table_checked\": {},\n", cmp_cells_checked));
    json.push_str(&format!("    \"cmp_truth_table_passed\": {},\n", cmp_cells_passed));
    json.push_str(&format!("    \"andext_cases_total\": {},\n", andext_cases_total));
    json.push_str(&format!("    \"andext_cases_passed\": {},\n", andext_cases_passed));
    json.push_str("    \"extremum_rows\": [\n");
    for (idx, r) in extremum_rows.iter().enumerate() {
        let comma = if idx + 1 < extremum_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"radius\": {}, \"n_docks\": {}, \"bit_width\": {}, \"max_steps\": {}, \"min_steps\": {}, \"max_value\": {}, \"min_value\": {}, \"max_exact_match\": {}, \"min_exact_match\": {}, \"hyp_wave_beats\": {}, \"flat_2d_wave_beats\": {}, \"flat_4d_d4_wave_beats\": {}}}{}\n",
            r.radius,
            r.n_docks,
            r.bit_width,
            r.max_steps,
            r.min_steps,
            r.max_value,
            r.min_value,
            r.max_exact_match,
            r.min_exact_match,
            r.hyp_wave_beats,
            r.flat_2d_wave_beats,
            r.flat_4d_d4_wave_beats,
            comma
        ));
    }
    json.push_str("    ]\n  },\n");

    // Part C
    json.push_str("  \"part_c_semantic_joins\": {\n");
    json.push_str(&format!("    \"object_id_trits\": {},\n", OBJECT_ID_TRITS));
    json.push_str(&format!("    \"object_id_capacity\": {},\n", OBJECT_ID_CAPACITY));
    json.push_str("    \"rows\": [\n");
    for (idx, r) in join_rows.iter().enumerate() {
        let comma = if idx + 1 < join_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"radius\": {}, \"n_docks\": {}, \"n_objects\": {}, \"n_triples\": {}, \"occupied_docks\": {}, \"vacant_docks\": {}, \"occupancy_fraction\": {}, \"class_candidates\": {}, \"joined_matches\": {}, \"reference_matches\": {}, \"exact_join_match\": {}, \"responder_unwind_exact\": {}, \"bnr_fail_branch_actions\": {}, \"wave_count\": {}, \"hyp_join_hops\": {}, \"flat_2d_join_hops\": {}, \"flat_3d_join_hops\": {}, \"flat_4d_d4_join_hops\": {}}}{}\n",
            r.radius,
            r.n_docks,
            r.n_objects,
            r.n_triples,
            r.occupied_docks,
            r.vacant_docks,
            fmt_f64(r.occupancy_fraction),
            r.class_candidates,
            r.joined_matches,
            r.reference_matches,
            r.exact_join_match,
            r.responder_unwind_exact,
            r.bnr_fail_branch_actions,
            r.wave_count,
            r.hyp_join_hops,
            r.flat_2d_join_hops,
            r.flat_3d_join_hops,
            r.flat_4d_d4_join_hops,
            comma
        ));
    }
    json.push_str("    ]\n  },\n");

    // Part D
    json.push_str("  \"part_d_simultaneous_views\": {\n");
    json.push_str("    \"rows\": [\n");
    for (idx, r) in multiview_rows.iter().enumerate() {
        let comma = if idx + 1 < multiview_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"radius\": {}, \"n_docks\": {}, \"n_components\": {}, \"trits_per_component\": {}, \"expected_views\": {}, \"views_tested\": {}, \"views_exact\": {}, \"resorts_performed\": {}, \"pointer_derefs\": {}, \"hops_per_view_hyp\": {}, \"hops_per_view_flat_2d\": {}}}{}\n",
            r.radius,
            r.n_docks,
            r.n_components,
            r.trits_per_component,
            r.expected_views,
            r.views_tested,
            r.views_exact,
            r.resorts_performed,
            r.pointer_derefs,
            r.hops_per_view_hyp,
            r.hops_per_view_flat_2d,
            comma
        ));
    }
    json.push_str("    ]\n  },\n");

    // Part E
    json.push_str("  \"part_e_two_flavors_and_unitary_control\": {\n");
    json.push_str("    \"base_reversible_cam\": {\n");
    json.push_str(&format!("      \"n_docks\": {},\n", base_cam_rep.n_docks));
    json.push_str(&format!("      \"matched_docks\": {},\n", base_cam_rep.matched_docks));
    json.push_str(&format!("      \"uncompute_residual_tags\": {},\n", base_cam_rep.uncompute_residual_tags));
    json.push_str(&format!("      \"ancilla_bits_erased\": {},\n", base_cam_rep.ancilla_bits_erased));
    json.push_str(&format!("      \"words_preserved_exact\": {},\n", base_cam_rep.words_preserved_exact));
    json.push_str(&format!("      \"bijective_inverse_exact\": {}\n", base_cam_rep.bijective_inverse_exact));
    json.push_str("    },\n");
    json.push_str("    \"emergent_dissipative_attractors\": [\n");
    for (idx, r) in attractor_rows.iter().enumerate() {
        let comma = if idx + 1 < attractor_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"radius\": {}, \"geodesic_radius\": {}, \"hyp_patterns\": {}, \"flat_d4_patterns\": {}, \"capacity_ratio_hyp_over_d4\": {}, \"min_pair_sep\": {}, \"cues_tested\": {}, \"hyp_recall_accuracy\": {}, \"hyp_mean_initial_dist\": {}, \"hyp_mean_final_dist\": {}, \"hyp_mean_contraction_ratio\": {}, \"hyp_mean_energy_drop\": {}, \"hyp_energy_monotone_all_steps\": {}, \"flat_d4_recall_accuracy\": {}, \"flat_d4_mean_contraction_ratio\": {}, \"flat_d4_mean_energy_drop\": {}, \"flat_d4_energy_monotone_all_steps\": {}}}{}\n",
            r.radius,
            fmt_f64(r.geodesic_radius),
            r.hyp_patterns,
            r.flat_d4_patterns,
            fmt_f64(r.capacity_ratio_hyp_over_d4),
            fmt_f64(r.min_pair_sep),
            r.cues_tested,
            fmt_f64(r.hyp_recall_accuracy),
            fmt_f64(r.hyp_mean_initial_dist),
            fmt_f64(r.hyp_mean_final_dist),
            fmt_f64(r.hyp_mean_contraction_ratio),
            fmt_f64(r.hyp_mean_energy_drop),
            r.hyp_energy_monotone_all_steps,
            fmt_f64(r.flat_d4_recall_accuracy),
            fmt_f64(r.flat_d4_mean_contraction_ratio),
            fmt_f64(r.flat_d4_mean_energy_drop),
            r.flat_d4_energy_monotone_all_steps,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"r4_geodesic_packing_comparison\": {\n");
    json.push_str(&format!("      \"hyp_patterns\": {},\n", r4_hyp_patterns));
    json.push_str(&format!("      \"flat_d4_patterns\": {},\n", r4_flat_d4_patterns));
    json.push_str(&format!("      \"capacity_ratio_hyp_over_d4\": {}\n", fmt_f64(r4_capacity_ratio)));
    json.push_str("    },\n");
    json.push_str("    \"unitary_zero_attractor_control\": {\n");
    json.push_str(&format!("      \"hilbert_dim\": {},\n", unitary_ctrl.hilbert_dim));
    json.push_str(&format!("      \"n_beats\": {},\n", unitary_ctrl.n_beats));
    json.push_str(&format!("      \"fixed_point_residual\": {},\n", fmt_f64(unitary_ctrl.fixed_point_residual)));
    json.push_str(&format!("      \"max_norm_err\": {},\n", fmt_f64(unitary_ctrl.max_norm_err)));
    json.push_str(&format!("      \"initial_dist\": {},\n", fmt_f64(unitary_ctrl.initial_dist)));
    json.push_str(&format!("      \"final_dist\": {},\n", fmt_f64(unitary_ctrl.final_dist)));
    json.push_str(&format!("      \"max_dist_drift\": {},\n", fmt_f64(unitary_ctrl.max_dist_drift)));
    json.push_str(&format!("      \"contraction_ratio\": {}\n", fmt_f64(unitary_ctrl.contraction_ratio)));
    json.push_str("    }\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_p = Path::new(&cli.out_path);
    if let Some(parent) = out_p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    fs::write(out_p, &json).expect("write results JSON");

    println!(
        "[potter-hyperbolic-asc-rust] mode={} wall={:.1} ms wrote {}",
        cli.mode.as_str(),
        wall_ms,
        cli.out_path
    );
    for r in &part_a_rows {
        println!(
            "  B_{} (N={}): hyp_r={} vs 2D_r={} ({:.2}x), 3D_r={} ({:.2}x), 4D_D4_r={} ({:.2}x)",
            r.radius,
            r.n_docks,
            r.hyp_broadcast_hops,
            r.flat_2d_broadcast_hops,
            r.speedup_vs_2d,
            r.flat_3d_broadcast_hops,
            r.speedup_vs_3d,
            r.flat_4d_d4_broadcast_hops,
            r.speedup_vs_4d_d4
        );
    }
    println!(
        "  Unitary control (dim={}, {} beats): dist {:.6} -> {:.6}, max_drift={:.3e}, contraction={:.6}",
        unitary_ctrl.hilbert_dim,
        unitary_ctrl.n_beats,
        unitary_ctrl.initial_dist,
        unitary_ctrl.final_dist,
        unitary_ctrl.max_dist_drift,
        unitary_ctrl.contraction_ratio
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coxeter_ball_exact_counts_b1_b3() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let b3 = build_coxeter_ball(3, &roots, &adj24, true);
        assert_eq!(b3.shell_counts, vec![1, 24, 456, 8376]);
        assert_eq!(b3.depths.len(), 8857);
        assert!(b3.all_on_hyperboloid);
        assert!(b3.all_centers_unique);
        let w = bfs_wave_stats_adj(&b3.adj, 0);
        assert_eq!(w.visited, 8857);
        assert_eq!(w.broadcast_hops, 3);
    }

    #[test]
    fn test_cmp_and_andext_truth_table() {
        for &(a, b) in &[(-10, 5), (0, 0), (9, -2)] {
            assert!(cmp_eval(CMP_DC, a, b));
            assert!(!cmp_eval(CMP_NIL, a, b));
            assert_eq!(cmp_eval(CMP_LE, a, b), cmp_eval(CMP_LT, a, b) || cmp_eval(CMP_EQ, a, b));
            assert_eq!(cmp_eval(CMP_NE, a, b), cmp_eval(CMP_LT, a, b) || cmp_eval(CMP_GT, a, b));
            assert_eq!(cmp_eval(CMP_GE, a, b), cmp_eval(CMP_GT, a, b) || cmp_eval(CMP_EQ, a, b));
        }
        assert!(eval_andext(&[true, true, false], &[1, 1, 0]));
        assert!(!eval_andext(&[true, false, false], &[1, 1, 0]));
        assert!(eval_andext(&[true, false, true], &[1, 1, 0]));
    }

    #[test]
    fn test_ternary_word_roundtrip_and_bitslice() {
        let mut w = TernaryWord24::ZERO;
        w.set_field_u32(0, 6, 517);
        w.set_field_u32(6, 6, 728);
        w.set_field_u32(12, 8, 6123);
        w.set_field_u32(20, 4, 80);
        assert_eq!(w.get_field_u32(0, 6), 517);
        assert_eq!(w.get_field_u32(6, 6), 728);
        assert_eq!(w.get_field_u32(12, 8), 6123);
        assert_eq!(w.get_field_u32(20, 4), 80);
    }

    #[test]
    fn test_bennett_3register_reversible_cam_and_inverse() {
        let mut words = vec![TernaryWord24::ZERO; 64];
        for (i, w) in words.iter_mut().enumerate() {
            w.set_field_u32(0, 8, i as u32);
        }
        let clean = run_bennett_reversible_cam(&words, 0, 8, 37, false);
        assert_eq!(clean.matched_docks, 1);
        assert_eq!(clean.uncompute_residual_tags, 0);
        assert_eq!(clean.ancilla_bits_erased, 0);
        assert!(clean.words_preserved_exact);
        assert!(clean.bijective_inverse_exact);

        let broken = run_bennett_reversible_cam(&words, 0, 8, 37, true);
        assert_eq!(broken.matched_docks, 1);
        assert_eq!(broken.ancilla_bits_erased, 1);
        assert!(!broken.bijective_inverse_exact);
    }

    #[test]
    fn test_eval_andcons_join_unwind_and_bnr_fail() {
        let mut words = vec![TernaryWord24::ZERO; 9];
        let active = vec![true; 9];
        // Object 0: class=2, score=80, energy=20 (matches)
        // Object 1: class=2, score=50, energy=20 (fails score)
        // Object 2: class=3, score=95, energy=10 (fails class)
        let rows = [
            (0u32, 1u32, 2u32),
            (1, 1, 2),
            (2, 1, 3),
            (0, 2, 80),
            (1, 2, 50),
            (2, 2, 95),
            (0, 3, 20),
            (1, 3, 20),
            (2, 3, 10),
        ];
        for (i, &(obj, attr, val)) in rows.iter().enumerate() {
            words[i].set_field_u32(0, 8, obj);
            words[i].set_field_u32(8, 4, attr);
            words[i].set_field_u32(12, 8, val);
        }
        let tree = AndNode::AndFor {
            var_slot: 0,
            bind_field: BindField::Object,
            clause: ClauseSpec::Fixed(TripleClause {
                object_op: CMP_DC,
                object_val: 0,
                attr_op: CMP_EQ,
                attr_val: 1,
                value_op: CMP_EQ,
                value_val: 2,
            }),
            child: Box::new(AndNode::AndIf {
                clause: ClauseSpec::BoundObject {
                    var_slot: 0,
                    attr_op: CMP_EQ,
                    attr_val: 2,
                    value_op: CMP_GE,
                    value_val: 70,
                },
                child: Some(Box::new(AndNode::AndIf {
                    clause: ClauseSpec::BoundObject {
                        var_slot: 0,
                        attr_op: CMP_EQ,
                        attr_val: 3,
                        value_op: CMP_LE,
                        value_val: 35,
                    },
                    child: None,
                    record_joined_var: Some(0),
                    fire_action: true,
                })),
                record_joined_var: None,
                fire_action: true,
            }),
            fire_action: true,
        };
        let ok = eval_andcons(&words, &active, &tree);
        assert!(ok.succeeded);
        assert!(ok.responder_unwind_exact);
        assert_eq!(ok.joined_objects.len(), 1);
        assert!(ok.joined_objects.contains(&0));

        let fail_tree = AndNode::AndFor {
            var_slot: 0,
            bind_field: BindField::Object,
            clause: ClauseSpec::Fixed(TripleClause {
                object_op: CMP_DC,
                object_val: 0,
                attr_op: CMP_EQ,
                attr_val: 1,
                value_op: CMP_EQ,
                value_val: 2,
            }),
            child: Box::new(AndNode::AndIf {
                clause: ClauseSpec::BoundObject {
                    var_slot: 0,
                    attr_op: CMP_EQ,
                    attr_val: 2,
                    value_op: CMP_GE,
                    value_val: 5000,
                },
                child: None,
                record_joined_var: Some(0),
                fire_action: true,
            }),
            fire_action: true,
        };
        let fail = eval_andcons(&words, &active, &fail_tree);
        assert!(!fail.succeeded);
        assert_eq!(fail.actions_fired, 0);
        assert!(fail.joined_objects.is_empty());
    }

    #[test]
    fn test_minkowski_ramsauer_krotov_monotone_descent() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let b1 = build_coxeter_ball(1, &roots, &adj24, false);
        let patterns_h: Vec<[f64; 5]> = b1
            .centers
            .iter()
            .map(|c| [c[0] as f64, c[1] as f64, c[2] as f64, c[3] as f64, c[4] as f64])
            .collect();
        let mut rng = SplitMix64::new(0x1234_5678_9abc_def0);
        for target in &patterns_h {
            let mut q = make_hyperbolic_cue(target, 0.45, &mut rng);
            let e0 = hyp_krotov_energy(&q, &patterns_h, 10.0);
            let mut e_prev = e0;
            for _ in 0..8 {
                q = hyp_krotov_step(&q, &patterns_h, 10.0);
                let e_now = hyp_krotov_energy(&q, &patterns_h, 10.0);
                assert!(e_now <= e_prev + 1e-13);
                e_prev = e_now;
            }
            assert!(e_prev < e0);
            assert!(hyp_dist(&q, target) < 1e-6);
        }
    }

    #[test]
    fn test_unitary_control_preserves_distance() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let anti24 = build_antipode24(&roots);
        let b1 = build_coxeter_ball(1, &roots, &adj24, false);
        let rep = run_unitary_zero_attractor_control(&b1, &roots, &adj24, &anti24, 0.45, 32);
        assert!(rep.fixed_point_residual < 1e-13);
        assert!(rep.max_norm_err < 1e-13);
        assert!(rep.max_dist_drift < 1e-13);
        assert!((rep.contraction_ratio - 1.0).abs() < 1e-12);
    }
}
