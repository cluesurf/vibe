#![forbid(unsafe_code)]
#![deny(warnings)]

// =================================================================================================
// Multi-Dock Chained Hyperbolic Associative Memory & Pure-Integer Discrete Tropical Attractors
// on the {3,4,3,4} Right-Angled Hyperbolic Honeycomb
//
// Zero External Dependencies (Rust std only), 100% Deterministic, Zero Unsafe
//
//   Part A: Variable-Width Multi-Dock Chained Ternary Records on Full B_4 (162,049 / 162,049 docks,
//           100% occupancy, 54,017 objects via 16-trit Bank 0+1 IDs closing the 3^8 = 6,561 cap),
//           1-hop Cartier-Foata facet-linked continuation chains, and Sparse Cartier-Foata B_5
//           addressing (|B_5| = 2,962,393 address space, 50,000 sparse depth-5 records, 5-hop
//           broadcast vs flat 2D NEWS / 3D cubic / 4D D_4).
//   Part B: 100% Pure-Integer Discrete Tropical / Quantized O^+(4,1; Z) Hyperbolic Dense
//           Associative Memory (exact 2 B(p,p) = -2 vs 2 B(p,q) <= -6 Voronoi margin, monotone
//           integer Lyapunov descent, exact Pythagorean-hyperbolic integer boost phase transition
//           vs flat 4D D_4 and classical linear Hopfield negative control) + 3-register Bennett
//           reversible chained CAM & 600-dim unitary bare-beat zero-attractor negative control.
//   Part C: Hetero-Associative Temporal Sequence Recall Across {3,4,3,4} Shells (L = 8, 16, 32
//           with per-step noisy integer cues) + 2-step context-window branch disambiguation vs
//           uncontextualized shared-node order-1 negative control (50% theoretical cap).
//   Part D: Static & Bit-for-Bit 2D-Dispatched WGSL SITDAC/ASC Wave & Tropical-Min Shader Parity
//           (src/sitdac_wave.wgsl verified against Rust CPU reference across all 162,049 B_4 docks
//           and 8,857 B_3 tropical attractors with 0 mismatches and 0 i32 overflows).
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{HashMap, HashSet};
use std::env;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const WGSL_SOURCE: &str = include_str!("sitdac_wave.wgsl");

const TERNARY_SLOTS: usize = 24;
const BANK_TRITS: usize = 8;
const BANK_RADIX: u32 = 6561; // 3^8
const OBJECT_ID_TRITS: usize = 16;
const OBJECT_ID_CAPACITY: u64 = 43_046_721; // 3^16

// 3-bit Potter .cmp. masks: bit 2 = lt (4), bit 1 = eq (2), bit 0 = gt (1)
#[cfg(test)]
const CMP_GT: u32 = 0b001;
const CMP_EQ: u32 = 0b010;
const CMP_GE: u32 = 0b011;
#[cfg(test)]
const CMP_LT: u32 = 0b100;
const CMP_LE: u32 = 0b110;
const CMP_DC: u32 = 0b111;

// Chained dock roles (2 trits: 0..8)
const ROLE_HEAD_TERMINAL: u32 = 1;
const ROLE_HEAD_CHAINED: u32 = 2;
const ROLE_CONT_TAIL: u32 = 4;
const ROLE_ATTR_RECORD: u32 = 5;
const FACET_END_OF_CHAIN: u32 = 24;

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
// 1. EXACT {3,4,3,4} COXETER GEOMETRY, CARTIER-FOATA WORDS, AND INTEGER O^+(4,1; Z)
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
    gens: [u8; 8],
}

impl CfWord {
    const EMPTY: CfWord = CfWord {
        len: 0,
        gens: [0; 8],
    };

    #[inline]
    fn key_u64(self) -> u64 {
        let mut k = (self.len as u64) << 40;
        for i in 0..(self.len as usize) {
            k |= (self.gens[i] as u64) << (5 * i);
        }
        k
    }
}

fn reduce_cf(raw: &[u8], adj: &[[bool; 24]; 24]) -> CfWord {
    let mut red = [0u8; 10];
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

    let mut rem = [0u8; 10];
    rem[..red_len].copy_from_slice(&red[..red_len]);
    let mut rem_len = red_len;

    let mut out = CfWord::EMPTY;
    let mut out_len = 0usize;
    while rem_len > 0 {
        let mut blk_idx = [0usize; 10];
        let mut blk_val = [0u8; 10];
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
    let two_b = 2 * mink_dot_i64(&n, x);
    [
        x[0] - two_b * n[0],
        x[1] - two_b * n[1],
        x[2] - two_b * n[2],
        x[3] - two_b * n[3],
        x[4] - two_b * n[4],
    ]
}

/// Apply canonical word w = s_{g_0} ... s_{g_{L-1}} to vector v in Z^5.
#[inline]
fn apply_word_i64(word: &CfWord, v: &[i64; 5], roots: &[[i32; 4]; 24]) -> [i64; 5] {
    let mut cur = *v;
    for pos in (0..(word.len as usize)).rev() {
        cur = reflect_mink_i64(&cur, &roots[word.gens[pos] as usize]);
    }
    cur
}

#[inline]
fn word_to_center_i64(word: &CfWord, roots: &[[i32; 4]; 24]) -> [i64; 5] {
    apply_word_i64(word, &[0, 0, 0, 0, 1], roots)
}

#[inline]
fn is_even_space_odd_time(c: &[i64; 5]) -> bool {
    c[0] % 2 == 0
        && c[1] % 2 == 0
        && c[2] % 2 == 0
        && c[3] % 2 == 0
        && c[4] >= 1
        && (c[4] & 1) == 1
        && mink_dot_i64(c, c) == -1
}

/// Exact Cartier-Foata shell counts |∂B_r| directly from the M_24 transfer matrix
/// (matching Vibe.CuspGrowth.ballShell identically for all r).
fn exact_ball_shells_3434(max_r: usize) -> Vec<u64> {
    let mut a0 = vec![0u64; max_r + 1];
    let mut a1 = vec![0u64; max_r + 1];
    let mut a2 = vec![0u64; max_r + 1];
    let mut a3 = vec![0u64; max_r + 1];
    a0[0] = 1;
    for r in 1..=max_r {
        a1[r] = a0[r - 1] + 15 * a1[r - 1] + 44 * a2[r - 1] + 36 * a3[r - 1];
        if r >= 2 {
            a2[r] = a0[r - 2] + 19 * a1[r - 2] + 63 * a2[r - 2] + 54 * a3[r - 2];
        }
        if r >= 3 {
            a3[r] = a0[r - 3] + 21 * a1[r - 3] + 75 * a2[r - 3] + 68 * a3[r - 3];
        }
    }
    (0..=max_r)
        .map(|r| a0[r] + 24 * a1[r] + 96 * a2[r] + 96 * a3[r])
        .collect()
}

struct CoxeterBall {
    radius: usize,
    shell_counts: Vec<usize>,
    words: Vec<CfWord>,
    depths: Vec<u8>,
    centers: Vec<[i64; 5]>,
    key_to_id: HashMap<u64, u32>,
    all_on_hyperboloid: bool,
    all_even_odd_parity: bool,
    all_centers_unique: bool,
}

fn build_coxeter_ball(
    radius: usize,
    roots: &[[i32; 4]; 24],
    adj24: &[[bool; 24]; 24],
) -> CoxeterBall {
    let mut words: Vec<CfWord> = Vec::new();
    let mut depths: Vec<u8> = Vec::new();
    let mut centers: Vec<[i64; 5]> = Vec::new();
    let mut key_to_id: HashMap<u64, u32> = HashMap::new();
    let mut shell_counts: Vec<usize> = Vec::with_capacity(radius + 1);

    let c0 = [0i64, 0, 0, 0, 1];
    words.push(CfWord::EMPTY);
    depths.push(0);
    centers.push(c0);
    key_to_id.insert(CfWord::EMPTY.key_u64(), 0);
    shell_counts.push(1);

    let mut shell_start = 0usize;
    let mut shell_end = 1usize;

    for d in 1..=radius {
        let next_start = words.len();
        for u_idx in shell_start..shell_end {
            let wu = words[u_idx];
            let mut raw = [0u8; 8];
            raw[..(wu.len as usize)].copy_from_slice(&wu.gens[..(wu.len as usize)]);
            for g in 0..24u8 {
                raw[wu.len as usize] = g;
                let nw = reduce_cf(&raw[..=(wu.len as usize)], adj24);
                if (nw.len as usize) != d {
                    continue;
                }
                let k = nw.key_u64();
                if let std::collections::hash_map::Entry::Vacant(e) = key_to_id.entry(k) {
                    let nid = words.len() as u32;
                    e.insert(nid);
                    words.push(nw);
                    depths.push(d as u8);
                    centers.push(word_to_center_i64(&nw, roots));
                }
            }
        }
        let next_end = words.len();
        shell_counts.push(next_end - next_start);
        shell_start = next_start;
        shell_end = next_end;
    }

    let mut all_on_hyperboloid = true;
    let mut all_even_odd_parity = true;
    let mut uniq: HashSet<[i64; 5]> = HashSet::with_capacity(centers.len());
    for c in &centers {
        if mink_dot_i64(c, c) != -1 || c[4] < 1 {
            all_on_hyperboloid = false;
        }
        if !is_even_space_odd_time(c) {
            all_even_odd_parity = false;
        }
        uniq.insert(*c);
    }

    let all_centers_unique = uniq.len() == centers.len();
    CoxeterBall {
        radius,
        shell_counts,
        words,
        depths,
        centers,
        key_to_id,
        all_on_hyperboloid,
        all_even_odd_parity,
        all_centers_unique,
    }
}

// =================================================================================================
// 2. EXACT FLAT GRID CONTROLS (2D NEWS, 3D CUBIC, 4D D_4 GRAPH-HOP & EUCLIDEAN BALLS)
// =================================================================================================

fn flat_2d_news_hops(target_n: u64) -> u64 {
    let mut count = 0u64;
    let mut r = 0u64;
    let mut max_r = 0u64;
    while count < target_n {
        let shell = if r == 0 { 1 } else { 4 * r };
        count += shell;
        max_r = r;
        r += 1;
    }
    max_r
}

fn flat_3d_cubic_hops(target_n: u64) -> u64 {
    let mut count = 0u64;
    let mut r = 0u64;
    let mut max_r = 0u64;
    while count < target_n {
        let shell = if r == 0 { 1 } else { 4 * r * r + 2 };
        count += shell;
        max_r = r;
        r += 1;
    }
    max_r
}

/// Exact number of D_4 lattice vertices at Cayley-graph hop distance <= r:
/// d_D4(x) = max(max_i |x_i|, (|x_0|+|x_1|+|x_2|+|x_3|) / 2) <= r, with sum x_i even.
fn flat_4d_d4_hop_ball_volume(r: i64) -> u64 {
    let mut total = 0u64;
    for a0 in 0..=r {
        let m0: u64 = if a0 == 0 { 1 } else { 2 };
        for a1 in 0..=r {
            if a0 + a1 > 2 * r {
                break;
            }
            let m1 = m0 * if a1 == 0 { 1 } else { 2 };
            for a2 in 0..=r {
                let s3 = a0 + a1 + a2;
                if s3 > 2 * r {
                    break;
                }
                let m2 = m1 * if a2 == 0 { 1 } else { 2 };
                let max_a3 = r.min(2 * r - s3);
                // Count a3 in 0..=max_a3 with a3 % 2 == s3 % 2, weighted by 1 if a3==0 else 2
                let parity = s3 & 1;
                if parity == 0 {
                    // a3 = 0, 2, 4, ..., 2*(max_a3/2)
                    let pos_evens = (max_a3 / 2) as u64;
                    total += m2 * (1 + 2 * pos_evens);
                } else if max_a3 >= 1 {
                    let pos_odds = ((max_a3 + 1) / 2) as u64;
                    total += m2 * (2 * pos_odds);
                }
            }
        }
    }
    total
}

fn flat_4d_d4_hops(target_n: u64) -> u64 {
    let mut r = 0i64;
    while flat_4d_d4_hop_ball_volume(r) < target_n {
        r += 1;
    }
    r as u64
}

/// Exact D_4 lattice points inside Euclidean ball of radius R * sqrt(2) (||x||^2 <= 2 R^2, even sum).
fn count_flat_d4_euclidean_ball(max_r: i64) -> u64 {
    let r_lim = max_r * 2;
    let r_sq_max = 2 * max_r * max_r;
    let mut count = 0u64;
    for x0 in -r_lim..=r_lim {
        let s0 = x0 * x0;
        if s0 > r_sq_max {
            continue;
        }
        for x1 in -r_lim..=r_lim {
            let s1 = s0 + x1 * x1;
            if s1 > r_sq_max {
                continue;
            }
            for x2 in -r_lim..=r_lim {
                let s2 = s1 + x2 * x2;
                if s2 > r_sq_max {
                    continue;
                }
                for x3 in -r_lim..=r_lim {
                    if ((x0 + x1 + x2 + x3) & 1) != 0 {
                        continue;
                    }
                    if s2 + x3 * x3 <= r_sq_max {
                        count += 1;
                    }
                }
            }
        }
    }
    count
}

fn build_flat_d4_euclidean_ball(max_r: i64) -> Vec<[i64; 4]> {
    let r_lim = max_r * 2;
    let r_sq_max = 2 * max_r * max_r;
    let mut pts = Vec::new();
    for x0 in -r_lim..=r_lim {
        for x1 in -r_lim..=r_lim {
            for x2 in -r_lim..=r_lim {
                for x3 in -r_lim..=r_lim {
                    if ((x0 + x1 + x2 + x3) & 1) != 0 {
                        continue;
                    }
                    if x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3 <= r_sq_max {
                        pts.push([x0, x1, x2, x3]);
                    }
                }
            }
        }
    }
    pts
}

// =================================================================================================
// 3. 24-TRIT 3-BANK CHAINED TERNARY DOCK WORDS & .cmp. / andcons ENGINE
// =================================================================================================

#[inline]
fn cmp_eval_u32(op: u32, cell_val: u32, query_val: u32) -> bool {
    let status = if cell_val < query_val {
        4u32
    } else if cell_val == query_val {
        2u32
    } else {
        1u32
    };
    (op & status) != 0
}

#[derive(Clone, Copy, Debug)]
struct ChainedDock {
    trits: [i8; TERNARY_SLOTS],
    busy: bool,
    // Pre-decoded fast shadow of the 3 disjoint 8-trit 16-cell banks (100% lossless bijection)
    bank0: u32,
    bank1: u32,
    bank2: u32,
}

impl ChainedDock {
    fn empty() -> Self {
        Self {
            trits: [-1i8; TERNARY_SLOTS],
            busy: false,
            bank0: 0,
            bank1: 0,
            bank2: 0,
        }
    }

    fn encode_bank(trits: &mut [i8; TERNARY_SLOTS], bank_idx: usize, val: u32) {
        assert!(val < BANK_RADIX, "bank value {val} >= 3^8");
        let offset = bank_idx * BANK_TRITS;
        let mut v = val;
        for i in 0..BANK_TRITS {
            trits[offset + i] = ((v % 3) as i8) - 1;
            v /= 3;
        }
    }

    fn decode_bank(trits: &[i8; TERNARY_SLOTS], bank_idx: usize) -> u32 {
        let offset = bank_idx * BANK_TRITS;
        let mut out = 0u32;
        let mut mul = 1u32;
        for i in 0..BANK_TRITS {
            out += ((trits[offset + i] + 1) as u32) * mul;
            mul *= 3;
        }
        out
    }

    /// Encode standard 16-trit object-ID attribute record:
    ///   Bank 0 [0..8):  obj_id % 6561
    ///   Bank 1 [8..16): obj_id / 6561  (full 3^16 = 43,046,721 distinct objects!)
    ///   Bank 2 [16..24): attr (2 trits: 0..8) + value (6 trits: 0..728) -> attr + 9 * value (< 6561)
    fn write_attr_record(&mut self, obj_id: u64, attr: u32, value: u32) {
        assert!(obj_id < OBJECT_ID_CAPACITY, "obj_id >= 3^16");
        assert!(attr < 9, "attr >= 3^2");
        assert!(value < 729, "value >= 3^6");
        let lo = (obj_id % (BANK_RADIX as u64)) as u32;
        let hi = (obj_id / (BANK_RADIX as u64)) as u32;
        let b2 = attr + 9 * value;
        Self::encode_bank(&mut self.trits, 0, lo);
        Self::encode_bank(&mut self.trits, 1, hi);
        Self::encode_bank(&mut self.trits, 2, b2);
        self.bank0 = lo;
        self.bank1 = hi;
        self.bank2 = b2;
        self.busy = true;
    }

    /// Encode 1-hop Cartier-Foata facet-linked HEAD dock:
    ///   Bank 0: obj_lo (8 trits), Bank 1: obj_hi (8 trits),
    ///   Bank 2: role (2 trits: 0..8) + next_facet (3 trits: 0..26) + head_class (3 trits: 0..26)
    fn write_chain_head(&mut self, obj_id: u64, next_facet: u32, head_class: u32) {
        assert!(obj_id < OBJECT_ID_CAPACITY);
        assert!(next_facet <= FACET_END_OF_CHAIN);
        assert!(head_class < 27);
        let lo = (obj_id % (BANK_RADIX as u64)) as u32;
        let hi = (obj_id / (BANK_RADIX as u64)) as u32;
        let role = if next_facet == FACET_END_OF_CHAIN {
            ROLE_HEAD_TERMINAL
        } else {
            ROLE_HEAD_CHAINED
        };
        let b2 = role + 9 * next_facet + 243 * head_class;
        Self::encode_bank(&mut self.trits, 0, lo);
        Self::encode_bank(&mut self.trits, 1, hi);
        Self::encode_bank(&mut self.trits, 2, b2);
        self.bank0 = lo;
        self.bank1 = hi;
        self.bank2 = b2;
        self.busy = true;
    }

    /// Encode 1-hop Cartier-Foata facet-linked CONTINUATION dock (full 8-trit attr + 8-trit value):
    ///   Bank 0: attr_full (8 trits: 0..6560)
    ///   Bank 1: value_full (8 trits: 0..6560)
    ///   Bank 2: role (2 trits) + next_facet (3 trits: 0..24) + prev_facet (3 trits: 0..23)
    fn write_chain_cont(&mut self, attr_full: u32, value_full: u32, prev_facet: u32, next_facet: u32) {
        assert!(attr_full < BANK_RADIX && value_full < BANK_RADIX);
        assert!(prev_facet < 24 && next_facet <= FACET_END_OF_CHAIN);
        let role = if next_facet == FACET_END_OF_CHAIN {
            ROLE_CONT_TAIL
        } else {
            3u32
        };
        let b2 = role + 9 * next_facet + 243 * prev_facet;
        Self::encode_bank(&mut self.trits, 0, attr_full);
        Self::encode_bank(&mut self.trits, 1, value_full);
        Self::encode_bank(&mut self.trits, 2, b2);
        self.bank0 = attr_full;
        self.bank1 = value_full;
        self.bank2 = b2;
        self.busy = true;
    }

    #[inline]
    fn read_obj_id_from_trits(&self) -> u64 {
        let lo = Self::decode_bank(&self.trits, 0) as u64;
        let hi = Self::decode_bank(&self.trits, 1) as u64;
        lo + (BANK_RADIX as u64) * hi
    }

    #[inline]
    fn read_attr_and_val(&self) -> (u32, u32) {
        (self.bank2 % 9, self.bank2 / 9)
    }

    #[inline]
    fn read_chain_bank2(&self) -> (u32, u32, u32) {
        let role = self.bank2 % 9;
        let next_facet = (self.bank2 / 9) % 27;
        let third = self.bank2 / 243;
        (role, next_facet, third)
    }
}

#[derive(Clone, Copy)]
struct ChainedClause {
    obj_lo_op: u32,
    obj_lo_val: u32,
    obj_hi_op: u32,
    obj_hi_val: u32,
    attr_op: u32,
    attr_val: u32,
    val_op: u32,
    val_val: u32,
}

impl ChainedClause {
    fn from_obj(obj_op_eq: bool, obj_id: u64, attr_op: u32, attr_val: u32, val_op: u32, val_val: u32) -> Self {
        let lo = (obj_id % (BANK_RADIX as u64)) as u32;
        let hi = (obj_id / (BANK_RADIX as u64)) as u32;
        Self {
            obj_lo_op: if obj_op_eq { CMP_EQ } else { CMP_DC },
            obj_lo_val: lo,
            obj_hi_op: if obj_op_eq { CMP_EQ } else { CMP_DC },
            obj_hi_val: hi,
            attr_op,
            attr_val,
            val_op,
            val_val,
        }
    }
}

struct CfPrefixTree {
    depths: Vec<u8>,
    dock_of_node: Vec<Option<usize>>,
    node_of_dock: Vec<usize>,
    child_offsets: Vec<usize>,
    child_nodes: Vec<usize>,
}

impl CfPrefixTree {
    fn from_words(words: &[CfWord]) -> Self {
        let mut depths: Vec<u8> = vec![0];
        let mut dock_of_node: Vec<Option<usize>> = vec![None];
        let mut temp_children: Vec<Vec<(u8, usize)>> = vec![Vec::new()];
        let mut node_of_dock: Vec<usize> = vec![0; words.len()];

        for (dock_idx, w) in words.iter().enumerate() {
            let mut cur = 0usize;
            for i in 0..(w.len as usize) {
                let g = w.gens[i];
                let next = if let Some(&(_, cid)) = temp_children[cur].iter().find(|&&(cg, _)| cg == g) {
                    cid
                } else {
                    let nid = depths.len();
                    depths.push((i + 1) as u8);
                    dock_of_node.push(None);
                    temp_children.push(Vec::new());
                    temp_children[cur].push((g, nid));
                    nid
                };
                cur = next;
            }
            assert!(
                dock_of_node[cur].is_none(),
                "duplicate Cartier-Foata word bound to two docks"
            );
            dock_of_node[cur] = Some(dock_idx);
            node_of_dock[dock_idx] = cur;
        }

        let mut child_offsets = Vec::with_capacity(depths.len() + 1);
        let mut child_nodes = Vec::with_capacity(depths.len());
        child_offsets.push(0);
        for ch in &temp_children {
            for &(_, cid) in ch {
                child_nodes.push(cid);
            }
            child_offsets.push(child_nodes.len());
        }

        Self {
            depths,
            dock_of_node,
            node_of_dock,
            child_offsets,
            child_nodes,
        }
    }

    fn eval_wave(
        &self,
        docks: &[ChainedDock],
        clause: ChainedClause,
        responders_out: &mut Vec<usize>,
    ) -> (bool, u64, u64) {
        responders_out.clear();
        let mut stack = Vec::with_capacity(64);
        stack.push(0usize);
        let mut max_depth: u64 = 0;
        let mut edges_traversed: u64 = 0;

        while let Some(u) = stack.pop() {
            let du = self.depths[u] as u64;
            if du > max_depth {
                max_depth = du;
            }
            if let Some(di) = self.dock_of_node[u] {
                let d = &docks[di];
                if d.busy {
                    let (attr, val) = d.read_attr_and_val();
                    if cmp_eval_u32(clause.obj_lo_op, d.bank0, clause.obj_lo_val)
                        && cmp_eval_u32(clause.obj_hi_op, d.bank1, clause.obj_hi_val)
                        && cmp_eval_u32(clause.attr_op, attr, clause.attr_val)
                        && cmp_eval_u32(clause.val_op, val, clause.val_val)
                    {
                        responders_out.push(di);
                    }
                }
            }
            let start = self.child_offsets[u];
            let end = self.child_offsets[u + 1];
            edges_traversed += ((end - start) as u64) * 2;
            for idx in (start..end).rev() {
                stack.push(self.child_nodes[idx]);
            }
        }
        (!responders_out.is_empty(), 2 * max_depth, edges_traversed)
    }
}

struct ChainedJoinBench {
    n_docks: usize,
    occupied_docks: usize,
    vacant_docks: usize,
    occupancy_fraction: f64,
    n_objects: usize,
    three_attr_objects: usize,
    max_obj_id: u64,
    id_collisions: usize,
    class_candidates: usize,
    joined_matches: usize,
    reference_matches: usize,
    exact_join_match: bool,
    responder_unwind_exact: bool,
    bnr_fail_branch_actions: usize,
    wave_count: usize,
    tree_routed_over_cf_words: bool,
    cf_tree_nodes: usize,
    max_live_broadcast_depth: u64,
    total_cf_tree_edges_traversed: u64,
    hyp_join_hops: u64,
    flat_2d_join_hops: u64,
    flat_3d_join_hops: u64,
    flat_4d_d4_join_hops: u64,
}

fn eval_chained_wave(
    docks: &[ChainedDock],
    clause: ChainedClause,
    responders_out: &mut Vec<usize>,
) -> bool {
    responders_out.clear();
    for (idx, d) in docks.iter().enumerate() {
        if !d.busy {
            continue;
        }
        let (attr, val) = d.read_attr_and_val();
        if cmp_eval_u32(clause.obj_lo_op, d.bank0, clause.obj_lo_val)
            && cmp_eval_u32(clause.obj_hi_op, d.bank1, clause.obj_hi_val)
            && cmp_eval_u32(clause.attr_op, attr, clause.attr_val)
            && cmp_eval_u32(clause.val_op, val, clause.val_val)
        {
            responders_out.push(idx);
        }
    }
    !responders_out.is_empty()
}

fn run_full_b4_chained_join_benchmark(
    cf_words: &[CfWord],
    expected_depth_bound: u64,
    address_space_n: u64,
    seed: u64,
) -> (ChainedJoinBench, Vec<ChainedDock>) {
    let n_docks = cf_words.len();
    let tree = CfPrefixTree::from_words(cf_words);
    let mut docks = vec![ChainedDock::empty(); n_docks];
    let mut rng = SplitMix64::new(seed);
    let three_attr_objects = n_docks / 3;
    let rem = n_docks % 3;

    // Select a sparse ~0.12% class=2 rate so full B_4 / sparse B_5 join completes rapidly while
    // exercising multi-wave joined matches routed over the live Cartier-Foata prefix tree.
    let mut ref_set: HashSet<u64> = HashSet::new();
    let mut seen_ids: HashSet<u64> = HashSet::with_capacity(three_attr_objects + rem);
    let mut id_collisions = 0usize;

    let base_id: u64 = 100_000;
    let mut max_obj_id = 0u64;

    for obj in 0..three_attr_objects {
        let obj_id = base_id + (obj as u64);
        if !seen_ids.insert(obj_id) {
            id_collisions += 1;
        }
        if obj_id > max_obj_id {
            max_obj_id = obj_id;
        }
        let cls = if obj == 0 || obj == three_attr_objects - 1 || rng.next_usize(800) == 0 {
            2u32
        } else {
            3 + (rng.next_usize(5) as u32)
        };
        let score = if obj == 0 || obj == three_attr_objects - 1 {
            88u32
        } else {
            1 + (rng.next_usize(100) as u32)
        };
        let energy = if obj == 0 || obj == three_attr_objects - 1 {
            22u32
        } else {
            1 + (rng.next_usize(100) as u32)
        };

        docks[obj].write_attr_record(obj_id, 1, cls);
        docks[three_attr_objects + obj].write_attr_record(obj_id, 2, score);
        docks[2 * three_attr_objects + obj].write_attr_record(obj_id, 3, energy);

        if cls == 2 && score >= 70 && energy <= 35 {
            ref_set.insert(obj_id);
        }
    }

    for r in 0..rem {
        let dock_idx = 3 * three_attr_objects + r;
        let obj_id = base_id + (three_attr_objects as u64) + (r as u64);
        if !seen_ids.insert(obj_id) {
            id_collisions += 1;
        }
        if obj_id > max_obj_id {
            max_obj_id = obj_id;
        }
        docks[dock_idx].write_attr_record(obj_id, 0, ROLE_HEAD_TERMINAL);
    }

    let occupied_docks = docks.iter().filter(|d| d.busy).count();
    let vacant_docks = n_docks - occupied_docks;

    // Multi-wave andcons(andfor X: attr=1, val=2 -> andif X, attr=2, val>=70 -> andif X, attr=3, val<=35)
    // genuinely broadcast down and reduced up through the live Cartier-Foata prefix tree.
    let mut wave_count = 0usize;
    let mut live_hyp_join_hops = 0u64;
    let mut total_cf_tree_edges_traversed = 0u64;
    let mut max_live_broadcast_depth = 0u64;
    let mut outer_resp = Vec::new();
    let mut mid_resp = Vec::new();
    let mut inner_resp = Vec::new();

    let (outer_ok, hops0, edges0) = tree.eval_wave(
        &docks,
        ChainedClause::from_obj(false, 0, CMP_EQ, 1, CMP_EQ, 2),
        &mut outer_resp,
    );
    wave_count += 1;
    live_hyp_join_hops += hops0;
    total_cf_tree_edges_traversed += edges0;
    max_live_broadcast_depth = max_live_broadcast_depth.max(hops0 / 2);
    let class_candidates = outer_resp.len();

    let mut joined: HashSet<u64> = HashSet::new();
    let mut responder_unwind_exact = outer_ok;
    let mut surviving_outer_docks: Vec<usize> = Vec::new();

    if outer_ok {
        let saved_outer = outer_resp.clone();
        for &cand_dock in &saved_outer {
            let x_id = docks[cand_dock].read_obj_id_from_trits();
            let (mid_ok, hops_m, edges_m) = tree.eval_wave(
                &docks,
                ChainedClause::from_obj(true, x_id, CMP_EQ, 2, CMP_GE, 70),
                &mut mid_resp,
            );
            wave_count += 1;
            live_hyp_join_hops += hops_m;
            total_cf_tree_edges_traversed += edges_m;
            max_live_broadcast_depth = max_live_broadcast_depth.max(hops_m / 2);
            if !mid_ok {
                continue;
            }
            let saved_mid = mid_resp.clone();
            let (inner_ok, hops_i, edges_i) = tree.eval_wave(
                &docks,
                ChainedClause::from_obj(true, x_id, CMP_EQ, 3, CMP_LE, 35),
                &mut inner_resp,
            );
            wave_count += 1;
            live_hyp_join_hops += hops_i;
            total_cf_tree_edges_traversed += edges_i;
            max_live_broadcast_depth = max_live_broadcast_depth.max(hops_i / 2);
            if inner_ok {
                if inner_resp.len() != 1 || docks[inner_resp[0]].read_obj_id_from_trits() != x_id {
                    responder_unwind_exact = false;
                }
                if (tree.depths[tree.node_of_dock[inner_resp[0]]] as u64) > expected_depth_bound {
                    responder_unwind_exact = false;
                }
                joined.insert(x_id);
                mid_resp = saved_mid;
                if mid_resp.len() != 1 || docks[mid_resp[0]].read_obj_id_from_trits() != x_id {
                    responder_unwind_exact = false;
                }
                surviving_outer_docks.push(cand_dock);
            }
        }
        outer_resp = surviving_outer_docks;
        if outer_resp.len() != joined.len() {
            responder_unwind_exact = false;
        }
    }

    // BNR fail-branch short-circuit test over the live Cartier-Foata prefix tree
    let mut bnr_fail_branch_actions = 0usize;
    let mut fail_resp = Vec::new();
    let (fail_ok, _, _) = tree.eval_wave(
        &docks,
        ChainedClause::from_obj(false, 0, CMP_EQ, 2, CMP_GE, 700),
        &mut fail_resp,
    );
    if fail_ok {
        bnr_fail_branch_actions += fail_resp.len();
    }

    assert_eq!(max_live_broadcast_depth, expected_depth_bound);
    let exact_join_match = joined == ref_set;
    let f2 = flat_2d_news_hops(address_space_n);
    let f3 = flat_3d_cubic_hops(address_space_n);
    let f4 = flat_4d_d4_hops(address_space_n);

    let bench = ChainedJoinBench {
        n_docks,
        occupied_docks,
        vacant_docks,
        occupancy_fraction: (occupied_docks as f64) / (n_docks as f64),
        n_objects: seen_ids.len(),
        three_attr_objects,
        max_obj_id,
        id_collisions,
        class_candidates,
        joined_matches: joined.len(),
        reference_matches: ref_set.len(),
        exact_join_match,
        responder_unwind_exact,
        bnr_fail_branch_actions,
        wave_count,
        tree_routed_over_cf_words: true,
        cf_tree_nodes: tree.depths.len(),
        max_live_broadcast_depth,
        total_cf_tree_edges_traversed,
        hyp_join_hops: live_hyp_join_hops,
        flat_2d_join_hops: (wave_count as u64) * 2 * f2,
        flat_3d_join_hops: (wave_count as u64) * 2 * f3,
        flat_4d_d4_join_hops: (wave_count as u64) * 2 * f4,
    };
    (bench, docks)
}

struct FacetChainReport {
    chains_built: usize,
    total_docks_linked: usize,
    forward_hops_exact: usize,
    reverse_hops_exact: usize,
    wide_attr_val_roundtrip_exact: usize,
    collisions: usize,
}

/// Build genuine 1-hop Cartier-Foata facet-linked chains rooted on ∂B_3 extending to ∂B_4:
/// head dock u in ∂B_3 stores 16-trit obj_id + next_facet g in 0..23;
/// 1-hop continuation dock v = reduce_cf(w_u · s_g) in ∂B_4 stores full 8-trit attr (0..6560),
/// full 8-trit value (0..6560), and prev_facet = g (involution s_g^2 = 1 returns to u!).
fn run_facet_linked_chain_benchmark(
    b4: &CoxeterBall,
    adj24: &[[bool; 24]; 24],
) -> FacetChainReport {
    let mut used_leaf: HashSet<u32> = HashSet::new();
    let mut head_docks: Vec<(u32, u32, u8, u64, u32, u32)> = Vec::new();
    let mut docks = vec![ChainedDock::empty(); b4.words.len()];

    let mut rng = SplitMix64::new(0x4641_4345_5431_0001);
    for (u_idx, &depth) in b4.depths.iter().enumerate() {
        if depth != 3 {
            continue;
        }
        let wu = b4.words[u_idx];
        let mut raw = [0u8; 8];
        raw[..(wu.len as usize)].copy_from_slice(&wu.gens[..(wu.len as usize)]);
        for g in 0..24u8 {
            raw[wu.len as usize] = g;
            let nw = reduce_cf(&raw[..=(wu.len as usize)], adj24);
            if nw.len != 4 {
                continue;
            }
            if let Some(&v_id) = b4.key_to_id.get(&nw.key_u64()) {
                if used_leaf.insert(v_id) {
                    let obj_id = 1_000_000u64 + (head_docks.len() as u64);
                    let attr_full = (rng.next_usize(BANK_RADIX as usize)) as u32;
                    let val_full = (rng.next_usize(BANK_RADIX as usize)) as u32;
                    let head_cls = (head_docks.len() % 27) as u32;
                    docks[u_idx].write_chain_head(obj_id, g as u32, head_cls);
                    docks[v_id as usize].write_chain_cont(
                        attr_full,
                        val_full,
                        g as u32,
                        FACET_END_OF_CHAIN,
                    );
                    head_docks.push((u_idx as u32, v_id, g, obj_id, attr_full, val_full));
                    break;
                }
            }
        }
    }

    let mut forward_hops_exact = 0usize;
    let mut reverse_hops_exact = 0usize;
    let mut wide_attr_val_roundtrip_exact = 0usize;
    let mut collisions = 0usize;
    let mut seen_objs = HashSet::with_capacity(head_docks.len());

    for &(u_id, expected_v, _g, expected_obj, expected_attr, expected_val) in &head_docks {
        let head = &docks[u_id as usize];
        let decoded_obj = head.read_obj_id_from_trits();
        if !seen_objs.insert(decoded_obj) {
            collisions += 1;
        }
        let (h_role, next_facet, _) = head.read_chain_bank2();
        if h_role != ROLE_HEAD_CHAINED || decoded_obj != expected_obj {
            continue;
        }
        // Traverse forward 1 hop in Cartier-Foata normal form via next_facet
        let wu = b4.words[u_id as usize];
        let mut raw_fwd = [0u8; 8];
        raw_fwd[..(wu.len as usize)].copy_from_slice(&wu.gens[..(wu.len as usize)]);
        raw_fwd[wu.len as usize] = next_facet as u8;
        let nw_fwd = reduce_cf(&raw_fwd[..=(wu.len as usize)], adj24);
        if let Some(&v_id) = b4.key_to_id.get(&nw_fwd.key_u64()) {
            if v_id == expected_v {
                forward_hops_exact += 1;
                let cont = &docks[v_id as usize];
                let (c_role, c_next, prev_facet) = cont.read_chain_bank2();
                let dec_attr = ChainedDock::decode_bank(&cont.trits, 0);
                let dec_val = ChainedDock::decode_bank(&cont.trits, 1);
                if c_role == ROLE_CONT_TAIL
                    && c_next == FACET_END_OF_CHAIN
                    && dec_attr == expected_attr
                    && dec_val == expected_val
                {
                    wide_attr_val_roundtrip_exact += 1;
                }
                // Traverse reverse 1 hop via involution s_g^2 = 1 back to head dock u_id
                let wv = b4.words[v_id as usize];
                let mut raw_rev = [0u8; 8];
                raw_rev[..(wv.len as usize)].copy_from_slice(&wv.gens[..(wv.len as usize)]);
                raw_rev[wv.len as usize] = prev_facet as u8;
                let nw_rev = reduce_cf(&raw_rev[..=(wv.len as usize)], adj24);
                if let Some(&back_u) = b4.key_to_id.get(&nw_rev.key_u64()) {
                    if back_u == u_id {
                        reverse_hops_exact += 1;
                    }
                }
            }
        }
    }

    FacetChainReport {
        chains_built: head_docks.len(),
        total_docks_linked: head_docks.len() * 2,
        forward_hops_exact,
        reverse_hops_exact,
        wide_attr_val_roundtrip_exact,
        collisions,
    }
}

struct SparseB5Report {
    b5_shell_count: u64,
    b5_total_address_space: u64,
    sparse_records_stored: usize,
    all_depth_5_canonical: bool,
    all_on_hyperboloid: bool,
    all_even_odd_parity: bool,
    key_collisions: usize,
    center_collisions: usize,
    hyp_broadcast_hops: u64,
    flat_2d_broadcast_hops: u64,
    flat_3d_broadcast_hops: u64,
    flat_4d_d4_broadcast_hops: u64,
    speedup_vs_2d: f64,
    speedup_vs_3d: f64,
    speedup_vs_4d_d4: f64,
    join: ChainedJoinBench,
}

fn run_sparse_b5_benchmark(
    b4: &CoxeterBall,
    roots: &[[i32; 4]; 24],
    adj24: &[[bool; 24]; 24],
    target_sparse: usize,
) -> (SparseB5Report, Vec<CfWord>, Vec<[i64; 5]>) {
    let shells = exact_ball_shells_3434(5);
    let b5_shell_count = shells[5];
    let b5_total_address_space: u64 = shells.iter().sum();

    let mut keys: HashSet<u64> = HashSet::with_capacity(target_sparse);
    let mut centers: HashSet<[i64; 5]> = HashSet::with_capacity(target_sparse);
    let mut b5_words: Vec<CfWord> = Vec::with_capacity(target_sparse);
    let mut b5_centers: Vec<[i64; 5]> = Vec::with_capacity(target_sparse);
    let mut all_depth_5_canonical = true;
    let mut all_on_hyperboloid = true;
    let mut all_even_odd_parity = true;
    let mut key_collisions = 0usize;
    let mut center_collisions = 0usize;

    // Deterministically sample distinct depth-5 canonical words across ∂B_4 parents
    let b4_shell_start = b4.words.len() - b4.shell_counts[4];
    let b4_shell_len = b4.shell_counts[4];
    let mut count = 0usize;
    let mut cursor = 0usize;
    let stride = 31usize;

    while count < target_sparse {
        let parent_idx = b4_shell_start + (cursor % b4_shell_len);
        let gen_offset = (cursor / b4_shell_len) % 24;
        cursor += stride;

        let wu = b4.words[parent_idx];
        let mut raw = [0u8; 8];
        raw[..(wu.len as usize)].copy_from_slice(&wu.gens[..(wu.len as usize)]);

        for step in 0..24 {
            let g = ((gen_offset + step) % 24) as u8;
            raw[wu.len as usize] = g;
            let nw = reduce_cf(&raw[..=(wu.len as usize)], adj24);
            if nw.len != 5 {
                continue;
            }
            let k = nw.key_u64();
            if keys.contains(&k) {
                continue;
            }
            let nw_check = reduce_cf(&nw.gens[..5], adj24);
            if nw_check != nw {
                all_depth_5_canonical = false;
            }
            if !keys.insert(k) {
                key_collisions += 1;
            }
            let c = word_to_center_i64(&nw, roots);
            if mink_dot_i64(&c, &c) != -1 || c[4] < 1 {
                all_on_hyperboloid = false;
            }
            if !is_even_space_odd_time(&c) {
                all_even_odd_parity = false;
            }
            if !centers.insert(c) {
                center_collisions += 1;
            }
            b5_words.push(nw);
            b5_centers.push(c);
            count += 1;
            break;
        }
    }

    // Bind every sparse B_5 record directly onto its actual depth-5 Cartier-Foata word node
    // and route every join wave across the live depth-5 Cartier-Foata prefix tree.
    let (join, _) = run_full_b4_chained_join_benchmark(
        &b5_words,
        5,
        b5_total_address_space,
        0x4235_4a4f_494e_0005,
    );

    let f2 = flat_2d_news_hops(b5_total_address_space);
    let f3 = flat_3d_cubic_hops(b5_total_address_space);
    let f4 = flat_4d_d4_hops(b5_total_address_space);

    let report = SparseB5Report {
        b5_shell_count,
        b5_total_address_space,
        sparse_records_stored: count,
        all_depth_5_canonical,
        all_on_hyperboloid,
        all_even_odd_parity,
        key_collisions,
        center_collisions,
        hyp_broadcast_hops: join.max_live_broadcast_depth,
        flat_2d_broadcast_hops: f2,
        flat_3d_broadcast_hops: f3,
        flat_4d_d4_broadcast_hops: f4,
        speedup_vs_2d: (f2 as f64) / (join.max_live_broadcast_depth as f64),
        speedup_vs_3d: (f3 as f64) / (join.max_live_broadcast_depth as f64),
        speedup_vs_4d_d4: (f4 as f64) / (join.max_live_broadcast_depth as f64),
        join,
    };
    (report, b5_words, b5_centers)
}

// =================================================================================================
// 4. 100% PURE-INTEGER DISCRETE TROPICAL O^+(4,1; Z) DENSE ASSOCIATIVE MEMORY
// =================================================================================================

/// Exact integer tropical energy E_trop(q) = min_mu (-2 * B(q, p_mu)) with deterministic smallest-idx tie-break.
#[inline]
fn tropical_recall_i64(q: &[i64; 5], patterns: &[[i64; 5]]) -> (i64, usize, i64) {
    let mut best_e = i64::MAX;
    let mut second_e = i64::MAX;
    let mut best_idx = 0usize;
    for (idx, p) in patterns.iter().enumerate() {
        let e = -2 * mink_dot_i64(q, p);
        if e < best_e {
            second_e = best_e;
            best_e = e;
            best_idx = idx;
        } else if e < second_e {
            second_e = e;
        }
    }
    let margin = if second_e == i64::MAX {
        0
    } else {
        second_e - best_e
    };
    (best_e, best_idx, margin)
}

/// Pure-integer Pythagorean-hyperbolic exact boost on H^4 (ZERO floating-point math!):
/// Given cell center p = w(c_0) and tangent vector t = w(u, 0) with B(p, t) = 0 and B(t, t) = norm_t > 0,
/// and integer parameters (s, k) with norm_t * k^2 < s^2:
///   q(k) = (s^2 + norm_t * k^2) * p + (2 * s * k) * t
/// satisfies exact integer hyperboloid equation B(q, q) = -M^2 where M = s^2 - norm_t * k^2 > 0!
#[inline]
fn integer_hyperbolic_boost(
    p: &[i64; 5],
    t: &[i64; 5],
    norm_t: i64,
    s: i64,
    k: i64,
) -> ([i64; 5], i64) {
    let a = s * s + norm_t * k * k;
    let b = 2 * s * k;
    let m = s * s - norm_t * k * k;
    let q = [
        a * p[0] + b * t[0],
        a * p[1] + b * t[1],
        a * p[2] + b * t[2],
        a * p[3] + b * t[3],
        a * p[4] + b * t[4],
    ];
    (q, m)
}

#[inline]
fn flat_d4_tropical_recall_i64(q: &[i64; 4], patterns: &[[i64; 4]], scale: i64) -> (i64, usize, i64) {
    let mut best_e = i64::MAX;
    let mut second_e = i64::MAX;
    let mut best_idx = 0usize;
    for (idx, p) in patterns.iter().enumerate() {
        let d0 = q[0] - scale * p[0];
        let d1 = q[1] - scale * p[1];
        let d2 = q[2] - scale * p[2];
        let d3 = q[3] - scale * p[3];
        let e = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
        if e < best_e {
            second_e = best_e;
            best_e = e;
            best_idx = idx;
        } else if e < second_e {
            second_e = e;
        }
    }
    let margin = if second_e == i64::MAX {
        0
    } else {
        second_e - best_e
    };
    (best_e, best_idx, margin)
}

struct VoronoiSeparationAudit {
    radius: usize,
    n_patterns: usize,
    pairs_checked: usize,
    max_diag_twice_b: i64,
    min_diag_twice_b: i64,
    max_offdiag_twice_b: i64,
    min_voronoi_margin: i64,
    all_even_odd_parity: bool,
}

fn audit_voronoi_separation(ball: &CoxeterBall, max_sample: usize) -> VoronoiSeparationAudit {
    let n = ball.centers.len();
    let sample_n = n.min(max_sample);
    let mut max_diag = i64::MIN;
    let mut min_diag = i64::MAX;
    let mut max_offdiag = i64::MIN;
    let mut pairs_checked = 0usize;

    for i in 0..sample_n {
        let ci = &ball.centers[i];
        let d_ii = 2 * mink_dot_i64(ci, ci);
        if d_ii > max_diag {
            max_diag = d_ii;
        }
        if d_ii < min_diag {
            min_diag = d_ii;
        }
        for j in (i + 1)..sample_n {
            let d_ij = 2 * mink_dot_i64(ci, &ball.centers[j]);
            if d_ij > max_offdiag {
                max_offdiag = d_ij;
            }
            pairs_checked += 1;
        }
    }
    VoronoiSeparationAudit {
        radius: ball.radius,
        n_patterns: n,
        pairs_checked,
        max_diag_twice_b: max_diag,
        min_diag_twice_b: min_diag,
        max_offdiag_twice_b: max_offdiag,
        min_voronoi_margin: min_diag - max_offdiag,
        all_even_odd_parity: ball.all_even_odd_parity,
    }
}

struct TropicalPhaseRow {
    noise_k: i64,
    scale_s: i64,
    geodesic_eta: f64,
    eta_over_voronoi_r: f64,
    cues_tested: usize,
    hyp_facet_recall_acc: f64,
    hyp_generic_recall_acc: f64,
    hyp_fixed_point_violations: usize,
    hyp_tie_boundary_hits: usize,
    hyp_monotone_lyapunov_all: bool,
    hyp_mean_energy_drop: f64,
    hyp_mean_voronoi_margin: f64,
    flat_d4_recall_acc: f64,
    flat_d4_tie_boundary_hits: usize,
}

struct CapacityComparisonRow {
    radius: usize,
    hyp_patterns: u64,
    flat_d4_patterns: u64,
    capacity_ratio_hyp_over_d4: f64,
    hyp_max_time_coord: u64,
    hyp_signed_bits_per_coord: u32,
    hyp_bits_per_5vec: u32,
    flat_d4_max_coord: u64,
    flat_d4_signed_bits_per_coord: u32,
    flat_d4_bits_per_4vec: u32,
    bit_width_ratio_hyp_over_d4: f64,
    flat_d4_equal_bitwidth_capacity_lb: u64,
}

fn signed_bits_for_mag(max_abs: u64) -> u32 {
    if max_abs == 0 {
        2
    } else {
        1 + (64 - max_abs.leading_zeros())
    }
}

struct ClassicalHopfieldControl {
    role: &'static str,
    dimension: usize,
    patterns_stored: usize,
    load_alpha: f64,
    exact_fixed_points: usize,
    spurious_final_states: usize,
    recall_accuracy: f64,
}

struct ModernHopfieldBetaRow {
    beta: f64,
    cues_tested: usize,
    argmax_recall_acc: f64,
    mean_top1_weight: f64,
    mean_continuous_l2_drift: f64,
    matches_tropical_argmax_all: bool,
    float_exp_calls_per_cue: usize,
}

struct ModernHopfieldBaseline {
    ball_radius: usize,
    patterns_stored: usize,
    noise_k: i64,
    scale_s: i64,
    tropical_recall_acc: f64,
    tropical_float_ops: usize,
    beta_rows: Vec<ModernHopfieldBetaRow>,
}

struct ExactL1OneNnBaseline {
    ball_radius: usize,
    patterns_stored: usize,
    noise_k: i64,
    scale_s: i64,
    cues_tested: usize,
    tropical_lorentz_acc: f64,
    raw_z5_l1_1nn_acc: f64,
    flat_d4_l1_1nn_acc: f64,
    flat_d4_l2_1nn_acc: f64,
}

struct UnstoredProbeRejectionReport {
    stored_ball_radius: usize,
    stored_patterns: usize,
    stored_probes_tested: usize,
    unstored_shell_probes_tested: usize,
    max_stored_energy: i64,
    min_unstored_energy: i64,
    stored_accepted_exact: usize,
    unstored_rejected_exact: usize,
    false_accepts: usize,
}

/// Classical 1982 Hebbian linear outer-product Hopfield network (bipolar {-1,+1}^24, M=25 patterns)
/// intentionally overloaded at alpha = 1.042 (> 0.138 N classical limit) as a classical control.
fn run_classical_hopfield_negative_control() -> ClassicalHopfieldControl {
    const DIM: usize = 24;
    const M: usize = 25;
    let mut rng = SplitMix64::new(0x484f_5046_4945_4c44);
    let mut patterns = [[0i32; DIM]; M];
    for p in &mut patterns {
        for x in p.iter_mut() {
            *x = if (rng.next_u64() & 1) == 0 { 1 } else { -1 };
        }
    }
    let mut w = [[0i32; DIM]; DIM];
    for p in &patterns {
        for i in 0..DIM {
            for j in 0..DIM {
                if i != j {
                    w[i][j] += p[i] * p[j];
                }
            }
        }
    }
    let mut exact_fixed_points = 0usize;
    let mut spurious_final_states = 0usize;
    for p in &patterns {
        let mut s = *p;
        for _ in 0..16 {
            let mut next = s;
            for i in 0..DIM {
                let mut h = 0i32;
                for j in 0..DIM {
                    h += w[i][j] * s[j];
                }
                next[i] = if h >= 0 { 1 } else { -1 };
            }
            if next == s {
                break;
            }
            s = next;
        }
        if s == *p {
            exact_fixed_points += 1;
        } else {
            let is_stored = patterns.iter().any(|cand| cand == &s);
            if !is_stored {
                spurious_final_states += 1;
            }
        }
    }
    ClassicalHopfieldControl {
        role: "classical_1982_hebbian_overloaded_control_above_0.138N",
        dimension: DIM,
        patterns_stored: M,
        load_alpha: (M as f64) / (DIM as f64),
        exact_fixed_points,
        spurious_final_states,
        recall_accuracy: (exact_fixed_points as f64) / (M as f64),
    }
}

/// Fair Modern Hopfield (Ramsauer / Demircigil exponential softmax energy) + exact brute-force
/// integer L_1 / L_2 1-NN comparison on the exact same B_R stored patterns and noisy cues.
fn run_modern_hopfield_and_1nn_baselines(
    ball: &CoxeterBall,
    roots: &[[i32; 4]; 24],
    cues_tested: usize,
) -> (ModernHopfieldBaseline, ExactL1OneNnBaseline) {
    let scale_s: i64 = 100;
    let noise_k: i64 = 20; // strictly inside Voronoi radius (k_crit = 29.29)
    let interior_count = (ball.words.len() - ball.shell_counts[ball.radius]).max(1);
    let mut rng = SplitMix64::new(0x4d4f_4448_4f50_0001 ^ (ball.radius as u64));

    let mut cues: Vec<(usize, [i64; 5], i64)> = Vec::with_capacity(cues_tested);
    for c_idx in 0..cues_tested {
        let target_idx = (c_idx * interior_count) / cues_tested;
        let r = roots[rng.next_usize(24)];
        let t_vec = apply_word_i64(
            &ball.words[target_idx],
            &[r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64, 0],
            roots,
        );
        let (q, m_scale) = integer_hyperbolic_boost(&ball.centers[target_idx], &t_vec, 2, scale_s, noise_k);
        cues.push((target_idx, q, m_scale));
    }

    let mut trop_hits = 0usize;
    let mut trop_preds = Vec::with_capacity(cues_tested);
    let mut raw_z5_l1_hits = 0usize;

    for &(target_idx, q, m_scale) in &cues {
        let (_, pred_t, _) = tropical_recall_i64(&q, &ball.centers);
        if pred_t == target_idx {
            trop_hits += 1;
        }
        trop_preds.push(pred_t);

        // Brute-force integer L_1 1-NN directly on rescaled Z^5 coordinates (q vs m_scale * p_mu)
        let mut best_l1 = i128::MAX;
        let mut best_l1_idx = 0usize;
        for (idx, p) in ball.centers.iter().enumerate() {
            let mut d: i128 = 0;
            for c in 0..5 {
                let diff = (q[c] as i128) - (m_scale as i128) * (p[c] as i128);
                d += diff.abs();
            }
            if d < best_l1 {
                best_l1 = d;
                best_l1_idx = idx;
            }
        }
        if best_l1_idx == target_idx {
            raw_z5_l1_hits += 1;
        }
    }

    // Modern Hopfield softmax retrieval across inverse temperatures beta = 0.5, 1.0, 4.0, 16.0
    // Score s_mu = B(q, p_mu) / m_scale = -cosh(d_H(q/m_scale, p_mu)), so exact target has highest score.
    let betas = [0.5f64, 1.0f64, 4.0f64, 16.0f64];
    let mut beta_rows = Vec::with_capacity(betas.len());
    let n_pat = ball.centers.len();
    for &beta in &betas {
        let mut hits = 0usize;
        let mut top1_w_sum = 0.0f64;
        let mut l2_drift_sum = 0.0f64;
        let mut matches_trop_all = true;

        for (ci, &(target_idx, q, m_scale)) in cues.iter().enumerate() {
            let inv_m = 1.0 / (m_scale as f64);
            let mut max_logit = f64::NEG_INFINITY;
            let mut logits = Vec::with_capacity(n_pat);
            for p in &ball.centers {
                let sim = (mink_dot_i64(&q, p) as f64) * inv_m; // negative cosh(dist)
                let lg = beta * sim;
                if lg > max_logit {
                    max_logit = lg;
                }
                logits.push(lg);
            }
            let mut sum_w = 0.0f64;
            let mut best_w = -1.0f64;
            let mut best_idx = 0usize;
            let mut bary = [0.0f64; 5];
            for (idx, &lg) in logits.iter().enumerate() {
                let w = (lg - max_logit).exp();
                sum_w += w;
                if w > best_w {
                    best_w = w;
                    best_idx = idx;
                }
                let p = ball.centers[idx];
                for c in 0..5 {
                    bary[c] += w * (p[c] as f64);
                }
            }
            let top1_prob = best_w / sum_w;
            top1_w_sum += top1_prob;
            let pt = ball.centers[target_idx];
            let mut l2_sq = 0.0f64;
            for c in 0..5 {
                let d = bary[c] / sum_w - (pt[c] as f64);
                l2_sq += d * d;
            }
            l2_drift_sum += l2_sq.sqrt();
            if best_idx == target_idx {
                hits += 1;
            }
            if best_idx != trop_preds[ci] {
                matches_trop_all = false;
            }
        }
        beta_rows.push(ModernHopfieldBetaRow {
            beta,
            cues_tested,
            argmax_recall_acc: (hits as f64) / (cues_tested as f64),
            mean_top1_weight: top1_w_sum / (cues_tested as f64),
            mean_continuous_l2_drift: l2_drift_sum / (cues_tested as f64),
            matches_tropical_argmax_all: matches_trop_all,
            float_exp_calls_per_cue: n_pat,
        });
    }

    // Native flat 4D D_4 L_1 and L_2 1-NN comparison at matched eta / r_V for noise_k = 20
    let voronoi_r = 3.0f64.acosh() * 0.5;
    let cosh_eta = ((scale_s * scale_s + 2 * noise_k * noise_k) as f64)
        / ((scale_s * scale_s - 2 * noise_k * noise_k) as f64);
    let ratio = cosh_eta.acosh() / voronoi_r;
    let flat_scale: i64 = 200;
    let d_step = (ratio * 100.0).round() as i64;
    let flat_pts = build_flat_d4_euclidean_ball(ball.radius as i64);
    let r2_limit = 2 * (ball.radius as i64) * (ball.radius as i64);
    let interior_flat: Vec<usize> = flat_pts
        .iter()
        .enumerate()
        .filter(|(_, p)| {
            roots.iter().all(|rt| {
                let nx0 = p[0] + rt[0] as i64;
                let nx1 = p[1] + rt[1] as i64;
                let nx2 = p[2] + rt[2] as i64;
                let nx3 = p[3] + rt[3] as i64;
                nx0 * nx0 + nx1 * nx1 + nx2 * nx2 + nx3 * nx3 <= r2_limit
            })
        })
        .map(|(i, _)| i)
        .collect();
    let flat_pool = if interior_flat.is_empty() {
        vec![0]
    } else {
        interior_flat
    };
    let mut flat_l1_hits = 0usize;
    let mut flat_l2_hits = 0usize;
    for c_idx in 0..cues_tested {
        let f_target_idx = flat_pool[c_idx % flat_pool.len()];
        let fp = flat_pts[f_target_idx];
        let r = roots[rng.next_usize(24)];
        let fq = [
            flat_scale * fp[0] + d_step * (r[0] as i64),
            flat_scale * fp[1] + d_step * (r[1] as i64),
            flat_scale * fp[2] + d_step * (r[2] as i64),
            flat_scale * fp[3] + d_step * (r[3] as i64),
        ];
        let (_, pred_l2, _) = flat_d4_tropical_recall_i64(&fq, &flat_pts, flat_scale);
        if pred_l2 == f_target_idx {
            flat_l2_hits += 1;
        }
        let mut best_l1 = i64::MAX;
        let mut best_l1_idx = 0usize;
        for (idx, p) in flat_pts.iter().enumerate() {
            let d = (fq[0] - flat_scale * p[0]).abs()
                + (fq[1] - flat_scale * p[1]).abs()
                + (fq[2] - flat_scale * p[2]).abs()
                + (fq[3] - flat_scale * p[3]).abs();
            if d < best_l1 {
                best_l1 = d;
                best_l1_idx = idx;
            }
        }
        if best_l1_idx == f_target_idx {
            flat_l1_hits += 1;
        }
    }

    let mh = ModernHopfieldBaseline {
        ball_radius: ball.radius,
        patterns_stored: n_pat,
        noise_k,
        scale_s,
        tropical_recall_acc: (trop_hits as f64) / (cues_tested as f64),
        tropical_float_ops: 0,
        beta_rows,
    };
    let nn = ExactL1OneNnBaseline {
        ball_radius: ball.radius,
        patterns_stored: n_pat,
        noise_k,
        scale_s,
        cues_tested,
        tropical_lorentz_acc: (trop_hits as f64) / (cues_tested as f64),
        raw_z5_l1_1nn_acc: (raw_z5_l1_hits as f64) / (cues_tested as f64),
        flat_d4_l1_1nn_acc: (flat_l1_hits as f64) / (cues_tested as f64),
        flat_d4_l2_1nn_acc: (flat_l2_hits as f64) / (cues_tested as f64),
    };
    (mh, nn)
}

/// Real non-tautological unstored-probe rejection test:
/// Queries stored centers in B_R (exact E_trop = 2) vs unstored centers from shell ∂B_{R+1}
/// (guaranteed E_trop >= 6 by Theorem 2's even-space / odd-time O^+(4,1; Z) separation).
fn run_unstored_probe_rejection_test(
    stored_ball: &CoxeterBall,
    outer_ball: &CoxeterBall,
    max_probes: usize,
) -> UnstoredProbeRejectionReport {
    let n_stored = stored_ball.centers.len();
    let stored_probes = n_stored.min(max_probes);
    let mut max_stored_e = i64::MIN;
    let mut stored_accepted = 0usize;
    for i in 0..stored_probes {
        let idx = (i * n_stored) / stored_probes;
        let (e, pred_idx, _) = tropical_recall_i64(&stored_ball.centers[idx], &stored_ball.centers);
        if e > max_stored_e {
            max_stored_e = e;
        }
        if e == 2 && pred_idx == idx {
            stored_accepted += 1;
        }
    }

    let shell_start = outer_ball.centers.len() - outer_ball.shell_counts[outer_ball.radius];
    let shell_len = outer_ball.shell_counts[outer_ball.radius];
    let unstored_probes = shell_len.min(max_probes);
    let mut min_unstored_e = i64::MAX;
    let mut unstored_rejected = 0usize;
    let mut false_accepts = 0usize;
    for i in 0..unstored_probes {
        let idx = shell_start + (i * shell_len) / unstored_probes;
        let (e, _, _) = tropical_recall_i64(&outer_ball.centers[idx], &stored_ball.centers);
        if e < min_unstored_e {
            min_unstored_e = e;
        }
        if e >= 6 {
            unstored_rejected += 1;
        } else {
            false_accepts += 1;
        }
    }

    UnstoredProbeRejectionReport {
        stored_ball_radius: stored_ball.radius,
        stored_patterns: n_stored,
        stored_probes_tested: stored_probes,
        unstored_shell_probes_tested: unstored_probes,
        max_stored_energy: max_stored_e,
        min_unstored_energy: min_unstored_e,
        stored_accepted_exact: stored_accepted,
        unstored_rejected_exact: unstored_rejected,
        false_accepts,
    }
}

fn run_tropical_phase_curve(
    ball: &CoxeterBall,
    roots: &[[i32; 4]; 24],
    cues_per_level: usize,
) -> Vec<TropicalPhaseRow> {
    let scale_s: i64 = 100;
    let k_levels: [i64; 10] = [5, 10, 15, 20, 25, 28, 29, 30, 36, 44];
    let voronoi_r = 3.0f64.acosh() * 0.5;
    let flat_pts = build_flat_d4_euclidean_ball(ball.radius as i64);
    let r2_limit = 2 * (ball.radius as i64) * (ball.radius as i64);
    let mut rows = Vec::with_capacity(k_levels.len());

    // Restrict flat interior strictly to points whose ALL 24 D_4 nearest neighbors lie inside the ball,
    // matching hyperbolic `depth < radius` so facet spillover crosses cleanly into a stored neighbor.
    let interior_flat: Vec<usize> = flat_pts
        .iter()
        .enumerate()
        .filter(|(_, p)| {
            roots.iter().all(|rt| {
                let nx0 = p[0] + rt[0] as i64;
                let nx1 = p[1] + rt[1] as i64;
                let nx2 = p[2] + rt[2] as i64;
                let nx3 = p[3] + rt[3] as i64;
                nx0 * nx0 + nx1 * nx1 + nx2 * nx2 + nx3 * nx3 <= r2_limit
            })
        })
        .map(|(i, _)| i)
        .collect();
    let flat_pool = if interior_flat.is_empty() {
        vec![0]
    } else {
        interior_flat
    };

    // Generic multi-root integer tangent vector at c_0: u = (2, 1, 1, 0, 0) has B(u,u) = 6 (non-facet aligned)
    let generic_u: [i64; 5] = [2, 1, 1, 0, 0];
    let generic_norm_t: i64 = 6;
    let mut rng = SplitMix64::new(0x5452_4f50_4943_414c ^ (ball.radius as u64));

    for &k in &k_levels {
        let cosh_eta = ((scale_s * scale_s + 2 * k * k) as f64)
            / ((scale_s * scale_s - 2 * k * k) as f64);
        let eta = cosh_eta.acosh();
        let ratio = eta / voronoi_r;

        let mut facet_hits = 0usize;
        let mut generic_hits = 0usize;
        let mut hyp_fp_violations = 0usize;
        let mut hyp_tie_hits = 0usize;
        let mut monotone_all = true;
        let mut drop_sum = 0.0f64;
        let mut margin_sum = 0.0f64;

        let k_gen = (((2.0 * (k as f64) * (k as f64)) / (generic_norm_t as f64)).sqrt().round()
            as i64)
            .max(1);

        for c_idx in 0..cues_per_level {
            let target_idx = (c_idx * (ball.words.len() - ball.shell_counts[ball.radius]).max(1))
                / cues_per_level;
            let p_target = ball.centers[target_idx];
            let w_target = &ball.words[target_idx];

            // 1. Facet-aligned integer boost t = w(r_a, 0), B(t, t) = 2
            let root_idx = rng.next_usize(24);
            let r = roots[root_idx];
            let t_base = [r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64, 0];
            let t_vec = apply_word_i64(w_target, &t_base, roots);
            debug_assert_eq!(mink_dot_i64(&p_target, &t_vec), 0);
            debug_assert_eq!(mink_dot_i64(&t_vec, &t_vec), 2);

            let (q, m_scale) = integer_hyperbolic_boost(&p_target, &t_vec, 2, scale_s, k);
            debug_assert_eq!(mink_dot_i64(&q, &q), -m_scale * m_scale);

            let (e0, pred_idx, margin) = tropical_recall_i64(&q, &ball.centers);
            if margin == 0 {
                hyp_tie_hits += 1;
            }
            if pred_idx == target_idx {
                facet_hits += 1;
            }
            // Exact integer Lyapunov and 2-step iterative fixed-point stability check
            let p_pred = ball.centers[pred_idx];
            let q_next = [
                m_scale * p_pred[0],
                m_scale * p_pred[1],
                m_scale * p_pred[2],
                m_scale * p_pred[3],
                m_scale * p_pred[4],
            ];
            let (e1, pred1, _) = tropical_recall_i64(&q_next, &ball.centers);
            if e1 > e0 || pred1 != pred_idx || e1 != 2 * m_scale {
                monotone_all = false;
                hyp_fp_violations += 1;
            }
            drop_sum += ((e0 - e1) as f64) / (2.0 * (m_scale as f64));
            margin_sum += (margin as f64) / (2.0 * (m_scale as f64));

            // 2. Generic multi-root integer boost t_gen = w(u, 0), B(t_gen, t_gen) = 6
            let t_gen = apply_word_i64(w_target, &generic_u, roots);
            let (q_gen, _) =
                integer_hyperbolic_boost(&p_target, &t_gen, generic_norm_t, scale_s, k_gen);
            let (_, pred_gen, _) = tropical_recall_i64(&q_gen, &ball.centers);
            if pred_gen == target_idx {
                generic_hits += 1;
            }
        }

        // Symmetric flat 4D D_4 pure-integer Euclidean tropical test at identical eta / r_V
        let flat_scale: i64 = 200;
        let d_step = (ratio * 100.0).round() as i64;
        let mut flat_hits = 0usize;
        let mut flat_ties = 0usize;
        for c_idx in 0..cues_per_level {
            let f_target_idx = flat_pool[c_idx % flat_pool.len()];
            let fp = flat_pts[f_target_idx];
            let r = roots[rng.next_usize(24)];
            let fq = [
                flat_scale * fp[0] + d_step * (r[0] as i64),
                flat_scale * fp[1] + d_step * (r[1] as i64),
                flat_scale * fp[2] + d_step * (r[2] as i64),
                flat_scale * fp[3] + d_step * (r[3] as i64),
            ];
            let (_, pred_f, margin_f) = flat_d4_tropical_recall_i64(&fq, &flat_pts, flat_scale);
            if margin_f == 0 {
                flat_ties += 1;
            }
            if pred_f == f_target_idx {
                flat_hits += 1;
            }
        }

        rows.push(TropicalPhaseRow {
            noise_k: k,
            scale_s,
            geodesic_eta: eta,
            eta_over_voronoi_r: ratio,
            cues_tested: cues_per_level,
            hyp_facet_recall_acc: (facet_hits as f64) / (cues_per_level as f64),
            hyp_generic_recall_acc: (generic_hits as f64) / (cues_per_level as f64),
            hyp_fixed_point_violations: hyp_fp_violations,
            hyp_tie_boundary_hits: hyp_tie_hits,
            hyp_monotone_lyapunov_all: monotone_all,
            hyp_mean_energy_drop: drop_sum / (cues_per_level as f64),
            hyp_mean_voronoi_margin: margin_sum / (cues_per_level as f64),
            flat_d4_recall_acc: (flat_hits as f64) / (cues_per_level as f64),
            flat_d4_tie_boundary_hits: flat_ties,
        });
    }

    rows
}

struct BennettChainedCamReport {
    n_docks: usize,
    target_obj_id: u64,
    matched_docks: usize,
    uncompute_residual_tags: usize,
    ancilla_bits_erased: usize,
    words_preserved_exact: bool,
    bijective_inverse_exact: bool,
    skip_uncompute_residual_tags: usize,
    skip_uncompute_inverse_exact: bool,
}

fn run_bennett_chained_cam(n_docks: usize) -> BennettChainedCamReport {
    let mut docks = vec![ChainedDock::empty(); n_docks];
    for (i, d) in docks.iter_mut().enumerate() {
        let obj_id = 500_000u64 + (i as u64);
        d.write_attr_record(obj_id, 1, (i % 100) as u32);
    }
    let target_obj_id = 500_000u64 + 1234u64;
    let target_lo = (target_obj_id % (BANK_RADIX as u64)) as u32;
    let target_hi = (target_obj_id / (BANK_RADIX as u64)) as u32;
    let snapshot: Vec<[i8; TERNARY_SLOTS]> = docks.iter().map(|d| d.trits).collect();

    let run_cycle = |skip_uncompute: bool| -> (usize, usize, bool, bool) {
        let mut ancilla = vec![0u8; n_docks];
        let mut output = vec![0u8; n_docks];
        let g_compute = |anc: &mut [u8]| {
            for (i, d) in docks.iter().enumerate() {
                if d.busy && d.bank0 == target_lo && d.bank1 == target_hi {
                    anc[i] ^= 1;
                }
            }
        };
        let g_copy = |anc: &[u8], out: &mut [u8]| {
            for i in 0..n_docks {
                out[i] ^= anc[i];
            }
        };

        g_compute(&mut ancilla);
        g_copy(&ancilla, &mut output);
        if !skip_uncompute {
            g_compute(&mut ancilla);
        }

        let matched = output.iter().filter(|&&b| b == 1).count();
        let residual = ancilla.iter().filter(|&&b| b != 0).count();
        let words_ok = docks
            .iter()
            .zip(snapshot.iter())
            .all(|(d, s)| d.trits == *s);

        // Explicit bijective inverse B^{-1} = G_compute o G_copy o G_uncompute
        g_compute(&mut ancilla);
        g_copy(&ancilla, &mut output);
        g_compute(&mut ancilla);
        let inv_ok = words_ok
            && ancilla.iter().all(|&b| b == 0)
            && output.iter().all(|&b| b == 0);
        (matched, residual, words_ok, inv_ok)
    };

    let (matched, residual, words_ok, inv_ok) = run_cycle(false);
    let (_, skip_res, _, skip_inv_ok) = run_cycle(true);

    BennettChainedCamReport {
        n_docks,
        target_obj_id,
        matched_docks: matched,
        uncompute_residual_tags: residual,
        ancilla_bits_erased: residual,
        words_preserved_exact: words_ok,
        bijective_inverse_exact: inv_ok,
        skip_uncompute_residual_tags: skip_res,
        skip_uncompute_inverse_exact: skip_inv_ok,
    }
}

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
    adj24: &[[bool; 24]; 24],
    antipode24: &[usize; 24],
) -> UnitaryControlReport {
    let n_docks = b1.words.len(); // 25
    let dim = n_docks * 24; // 600
    let n_beats = 64usize;

    let mut port_target = vec![0usize; dim];
    for d in 0..n_docks {
        let wd = b1.words[d];
        let mut raw = [0u8; 8];
        raw[..(wd.len as usize)].copy_from_slice(&wd.gens[..(wd.len as usize)]);
        for g in 0..24 {
            raw[wd.len as usize] = g as u8;
            let nw = reduce_cf(&raw[..=(wd.len as usize)], adj24);
            let src = d * 24 + g;
            if let Some(&nbr) = b1.key_to_id.get(&nw.key_u64()) {
                port_target[src] = (nbr as usize) * 24 + g;
            } else {
                let opp = antipode24[g];
                raw[wd.len as usize] = opp as u8;
                let nw_opp = reduce_cf(&raw[..=(wd.len as usize)], adj24);
                if b1.key_to_id.contains_key(&nw_opp.key_u64()) {
                    port_target[src] = src;
                } else {
                    port_target[src] = d * 24 + opp;
                }
            }
        }
    }

    let step = |state: &[f64]| -> Vec<f64> {
        let mut coined = vec![0.0f64; dim];
        for d in 0..n_docks {
            let base = d * 24;
            let mut sum = 0.0f64;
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

    let l2_dist = |a: &[f64], b: &[f64]| -> f64 {
        a.iter()
            .zip(b.iter())
            .map(|(x, y)| (x - y) * (x - y))
            .sum::<f64>()
            .sqrt()
    };
    let l2_norm = |a: &[f64]| -> f64 { a.iter().map(|x| x * x).sum::<f64>().sqrt() };

    let phi_star = vec![1.0 / (dim as f64).sqrt(); dim];
    let u_phi = step(&phi_star);
    let fixed_point_residual = l2_dist(&phi_star, &u_phi);

    let mut rng = SplitMix64::new(0x554e_4954_4152_5931);
    let mut delta = vec![0.0f64; dim];
    let mut mean = 0.0f64;
    for v in &mut delta {
        *v = rng.next_f64() * 2.0 - 1.0;
        mean += *v;
    }
    mean /= dim as f64;
    for v in &mut delta {
        *v -= mean;
    }
    let dn = l2_norm(&delta);
    for v in &mut delta {
        *v /= dn;
    }

    let eta = 0.45f64;
    let mut psi: Vec<f64> = (0..dim)
        .map(|i| eta.cos() * phi_star[i] + eta.sin() * delta[i])
        .collect();
    let initial_dist = l2_dist(&psi, &phi_star);
    let mut max_norm_err = (l2_norm(&psi) - 1.0).abs();
    let mut max_dist_drift = 0.0f64;

    for _ in 0..n_beats {
        psi = step(&psi);
        max_norm_err = max_norm_err.max((l2_norm(&psi) - 1.0).abs());
        let d_now = l2_dist(&psi, &phi_star);
        max_dist_drift = max_dist_drift.max((d_now - initial_dist).abs());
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
// 5. HETERO-ASSOCIATIVE TEMPORAL SEQUENCE RECALL ACROSS {3,4,3,4} SHELLS + CONTEXT SPLIT
// =================================================================================================

struct SequencePlaybackRow {
    seq_len: usize,
    sequences_tested: usize,
    per_step_noise_k: i64,
    scale_s: i64,
    exact_full_playbacks: usize,
    step_accuracy: f64,
    all_steps_coxeter_adjacent: bool,
    all_states_unique: bool,
}

struct ContextBranchReport {
    junction_pairs: usize,
    total_branches: usize,
    noise_k: i64,
    scale_s: i64,
    order1_uncontextualized_correct: usize,
    order1_accuracy: f64,
    order2_context_correct: usize,
    order2_accuracy: f64,
    min_context_energy_gap: i64,
}

/// Build a non-backtracking Coxeter trajectory of length `seq_len` inside `b3` (all vertices unique).
fn build_coxeter_trajectory(
    b3: &CoxeterBall,
    adj24: &[[bool; 24]; 24],
    start_dock: usize,
    seq_len: usize,
    seed: u64,
) -> Vec<usize> {
    let mut rng = SplitMix64::new(seed);
    let mut path = Vec::with_capacity(seq_len);
    let mut visited: HashSet<usize> = HashSet::with_capacity(seq_len);
    path.push(start_dock);
    visited.insert(start_dock);

    let neighbors_in_b3 = |u: usize| -> Vec<usize> {
        let w = b3.words[u];
        let mut raw = [0u8; 8];
        raw[..(w.len as usize)].copy_from_slice(&w.gens[..(w.len as usize)]);
        let mut out = Vec::new();
        for g in 0..24u8 {
            raw[w.len as usize] = g;
            let nw = reduce_cf(&raw[..=(w.len as usize)], adj24);
            if let Some(&nbr) = b3.key_to_id.get(&nw.key_u64()) {
                let nid = nbr as usize;
                if !out.contains(&nid) {
                    out.push(nid);
                }
            }
        }
        out
    };

    while path.len() < seq_len {
        let cur = *path.last().unwrap();
        let need_more = path.len() + 1 < seq_len;
        let mut cands = Vec::new();
        for nid in neighbors_in_b3(cur) {
            if visited.contains(&nid) {
                continue;
            }
            if need_more {
                // Only enter vertices that have at least one unvisited exit inside B_3
                let has_exit = neighbors_in_b3(nid)
                    .into_iter()
                    .any(|x| x != cur && !visited.contains(&x));
                if !has_exit {
                    continue;
                }
            }
            cands.push(nid);
        }
        assert!(!cands.is_empty(), "trajectory stuck at length {}", path.len());
        // Prefer outward/lateral moves across B_1..B_3 shells (including degree>=2 ∂B_3 bridges)
        let pick = cands[rng.next_usize(cands.len())];
        visited.insert(pick);
        path.push(pick);
    }
    path
}

fn run_hetero_sequence_benchmarks(
    b3: &CoxeterBall,
    roots: &[[i32; 4]; 24],
    adj24: &[[bool; 24]; 24],
) -> (Vec<SequencePlaybackRow>, ContextBranchReport) {
    let scale_s: i64 = 100;
    let noise_k: i64 = 20; // strictly inside Voronoi radius (k_crit = 29.29)
    let mut playback_rows = Vec::new();
    let mut rng = SplitMix64::new(0x4845_5445_524f_0001);

    for &seq_len in &[8usize, 16, 32] {
        let n_seqs = 6usize;
        let mut exact_full = 0usize;
        let mut total_steps = 0usize;
        let mut correct_steps = 0usize;
        let mut all_adj = true;
        let mut all_uniq = true;

        for s_idx in 0..n_seqs {
            let start_dock = 1 + (s_idx * 4) % 24; // distinct B_1 starts
            let traj = build_coxeter_trajectory(
                b3,
                adj24,
                start_dock,
                seq_len,
                0x5345_5100 + ((seq_len as u64) << 8) + (s_idx as u64),
            );
            let uniq_check: HashSet<usize> = traj.iter().copied().collect();
            if uniq_check.len() != seq_len {
                all_uniq = false;
            }
            for t in 0..(seq_len - 1) {
                if 2 * mink_dot_i64(&b3.centers[traj[t]], &b3.centers[traj[t + 1]]) != -6 {
                    all_adj = false;
                }
            }

            let mut dock_to_step: HashMap<usize, usize> = HashMap::with_capacity(seq_len);
            for (step, &d) in traj.iter().enumerate() {
                dock_to_step.insert(d, step);
            }
            let mut cur_state_idx = 0usize;
            let mut seq_exact = true;

            for t in 0..(seq_len - 1) {
                // Inject fresh pure-integer hyperbolic boost noise at EVERY playback step!
                let dock_id = traj[cur_state_idx];
                let p_cur = b3.centers[dock_id];
                let r = roots[rng.next_usize(24)];
                let t_vec = apply_word_i64(
                    &b3.words[dock_id],
                    &[r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64, 0],
                    roots,
                );
                let (q_noisy, _) = integer_hyperbolic_boost(&p_cur, &t_vec, 2, scale_s, noise_k);

                // Snap noisy cue against ALL 8,857 B_3 stored patterns (not just the seq_len subset!)
                let (_, snapped_dock, _) = tropical_recall_i64(&q_noisy, &b3.centers);
                let next_t = match dock_to_step.get(&snapped_dock) {
                    Some(&snapped_t) => {
                        if snapped_t + 1 < seq_len {
                            snapped_t + 1
                        } else {
                            snapped_t
                        }
                    }
                    None => usize::MAX,
                };
                total_steps += 1;
                if next_t == t + 1 {
                    correct_steps += 1;
                    cur_state_idx = next_t;
                } else {
                    seq_exact = false;
                    break;
                }
            }
            if seq_exact {
                exact_full += 1;
            }
        }

        playback_rows.push(SequencePlaybackRow {
            seq_len,
            sequences_tested: n_seqs,
            per_step_noise_k: noise_k,
            scale_s,
            exact_full_playbacks: exact_full,
            step_accuracy: (correct_steps as f64) / (total_steps as f64),
            all_steps_coxeter_adjacent: all_adj,
            all_states_unique: all_uniq,
        });
    }

    // Broadened shared-node branching junction experiment:
    // 16 distinct junction docks spanning BOTH ∂B_1 (8 junctions) and ∂B_2 (8 junctions) = 32 branches.
    // Order-1 baseline runs LIVE tropical_recall_i64 against ALL 8,857 B_3 patterns + order-1 map lookup.
    // Order-2 context recall searches across ALL 32 stored context-pair entries simultaneously!
    let mut junction_docks: Vec<usize> = Vec::with_capacity(16);
    for d in 1..=8usize {
        junction_docks.push(d); // 8 interior junctions on ∂B_1
    }
    let b2_start = 1 + b3.shell_counts[1];
    let b2_len = b3.shell_counts[2];
    for j in 0..8usize {
        junction_docks.push(b2_start + (j * b2_len) / 8); // 8 interior junctions on ∂B_2
    }
    let junction_pairs = junction_docks.len();
    let mut order1_next_map: HashMap<usize, usize> = HashMap::with_capacity(junction_pairs);
    let mut all_ctx_keys: Vec<([i64; 5], [i64; 5], usize)> = Vec::with_capacity(junction_pairs * 2);
    let mut branch_queries: Vec<(usize, usize, usize)> = Vec::with_capacity(junction_pairs * 2);

    for &j_dock in &junction_docks {
        let wj = b3.words[j_dock];
        let mut raw = [0u8; 8];
        raw[..(wj.len as usize)].copy_from_slice(&wj.gens[..(wj.len as usize)]);
        let mut nbrs = Vec::new();
        for g in 0..24u8 {
            raw[wj.len as usize] = g;
            let nw = reduce_cf(&raw[..=(wj.len as usize)], adj24);
            if let Some(&nid) = b3.key_to_id.get(&nw.key_u64()) {
                if !nbrs.contains(&(nid as usize)) {
                    nbrs.push(nid as usize);
                }
            }
        }
        assert!(nbrs.len() >= 4, "junction must have >= 4 distinct neighbors");
        let a_prev = nbrs[0];
        let a_next = nbrs[1];
        let b_prev = nbrs[2];
        let b_next = nbrs[3];

        // Order-1 deterministic successor map can store only one target per shared junction j_dock
        order1_next_map.insert(j_dock, a_next);
        all_ctx_keys.push((b3.centers[a_prev], b3.centers[j_dock], a_next));
        all_ctx_keys.push((b3.centers[b_prev], b3.centers[j_dock], b_next));
        branch_queries.push((a_prev, j_dock, a_next));
        branch_queries.push((b_prev, j_dock, b_next));
    }

    let mut order1_correct = 0usize;
    let mut order2_correct = 0usize;
    let mut min_ctx_gap = i64::MAX;

    for &(prev_dock, j_dock, expected_next) in &branch_queries {
        let r1 = roots[rng.next_usize(24)];
        let r2 = roots[rng.next_usize(24)];
        let t1 = apply_word_i64(
            &b3.words[prev_dock],
            &[r1[0] as i64, r1[1] as i64, r1[2] as i64, r1[3] as i64, 0],
            roots,
        );
        let t2 = apply_word_i64(
            &b3.words[j_dock],
            &[r2[0] as i64, r2[1] as i64, r2[2] as i64, r2[3] as i64, 0],
            roots,
        );
        let (q_prev, _) =
            integer_hyperbolic_boost(&b3.centers[prev_dock], &t1, 2, scale_s, noise_k);
        let (q_cur, _) =
            integer_hyperbolic_boost(&b3.centers[j_dock], &t2, 2, scale_s, noise_k);

        // LIVE order-1 tropical recall on noisy q_cur against ALL 8,857 B_3 patterns
        let (_, snapped_j, _) = tropical_recall_i64(&q_cur, &b3.centers);
        if order1_next_map.get(&snapped_j) == Some(&expected_next) {
            order1_correct += 1;
        }

        // LIVE order-2 product-hyperboloid tropical recall against ALL 32 stored context entries
        let mut best_e = i64::MAX;
        let mut second_e = i64::MAX;
        let mut best_next = usize::MAX;
        for &(u, v, nxt) in &all_ctx_keys {
            let e = -2 * mink_dot_i64(&q_prev, &u) - 2 * mink_dot_i64(&q_cur, &v);
            if e < best_e {
                second_e = best_e;
                best_e = e;
                best_next = nxt;
            } else if e < second_e {
                second_e = e;
            }
        }
        let gap = second_e - best_e;
        if gap < min_ctx_gap {
            min_ctx_gap = gap;
        }
        if best_next == expected_next {
            order2_correct += 1;
        }
    }

    let total_branches = branch_queries.len();
    let ctx_report = ContextBranchReport {
        junction_pairs,
        total_branches,
        noise_k,
        scale_s,
        order1_uncontextualized_correct: order1_correct,
        order1_accuracy: (order1_correct as f64) / (total_branches as f64),
        order2_context_correct: order2_correct,
        order2_accuracy: (order2_correct as f64) / (total_branches as f64),
        min_context_energy_gap: min_ctx_gap,
    };

    (playback_rows, ctx_report)
}

// =================================================================================================
// 6. VALIDATED 2D-DISPATCHED WGSL SITDAC/ASC WAVE & EMULATED-64-BIT TROPICAL-MIN PARITY
// =================================================================================================

struct WgslParityReport {
    wgsl_validation_mode: &'static str,
    shader_bytes: usize,
    wgsl_syntax_checks_passed: bool,
    has_workgroup_size_64_1_1: bool,
    has_2d_dispatch_indexing: bool,
    has_stride_x_bounds_guard: bool,
    all_bindings_group0: bool,
    has_emulated_i64_ops: bool,
    has_three_compute_entrypoints: bool,
    zero_float_ops_in_shader: bool,
    cmp_wave_docks_checked: usize,
    cmp_wave_dispatch_wg_x: u32,
    cmp_wave_dispatch_wg_y: u32,
    cmp_wave_bit_mismatches: usize,
    cmp_wave_global_or_match: bool,
    cmp_wave_bnr_empty_match: bool,
    tropical_scale_s_tested: i64,
    tropical_patterns_checked_b3: usize,
    tropical_cues_checked_b3: usize,
    tropical_bit_mismatches_b3: usize,
    tropical_patterns_checked_b4: usize,
    tropical_bit_mismatches_b4: usize,
    tropical_patterns_checked_b5: usize,
    tropical_bit_mismatches_b5: usize,
    tropical_b5_antipode_s48_exact: bool,
    tropical_b5_antipode_s100_exact: bool,
    tropical_b6_antipode_s100_exact: bool,
    legacy_i32_b5_antipode_corrupted: bool,
    tropical_i64_overflows: usize,
}

fn validate_wgsl_source(src: &str) -> (bool, bool, bool, bool, bool, bool, bool, bool) {
    let code: String = src
        .lines()
        .map(|l| match l.find("//") {
            Some(pos) => &l[..pos],
            None => l,
        })
        .collect::<Vec<&str>>()
        .join("\n");

    let mut brace = 0i32;
    let mut paren = 0i32;
    let mut brack = 0i32;
    let mut balanced = true;
    for ch in code.chars() {
        match ch {
            '{' => brace += 1,
            '}' => {
                brace -= 1;
                if brace < 0 {
                    balanced = false;
                }
            }
            '(' => paren += 1,
            ')' => {
                paren -= 1;
                if paren < 0 {
                    balanced = false;
                }
            }
            '[' => brack += 1,
            ']' => {
                brack -= 1;
                if brack < 0 {
                    balanced = false;
                }
            }
            _ => {}
        }
    }
    balanced = balanced && brace == 0 && paren == 0 && brack == 0;

    let has_wg_64 = code.contains("@workgroup_size(64, 1, 1)");
    let has_2d = code.contains("gid.y * params.stride_x + gid.x")
        && code.contains("gid.y * tparams.stride_x + gid.x");
    let has_stride_guard = code.contains("gid.x < params.stride_x")
        && code.contains("gid.x < tparams.stride_x");
    let all_group0 = !code.contains("@group(1)") && code.contains("@group(0) @binding(4)");
    let has_emulated_i64 = code.contains("struct Int64")
        && code.contains("fn i32_mul_i64")
        && code.contains("fn i64_add")
        && code.contains("fn i64_sub")
        && code.contains("fn i64_shl1")
        && code.contains("fn i64_neg")
        && code.contains("fn i64_lt");
    let has_entries = code.contains("fn sitdac_cmp_wave")
        && code.contains("fn tropical_lorentz_score")
        && code.contains("fn tropical_reduce_workgroups")
        && code.contains("workgroupBarrier()")
        && code.contains("atomicOr(&global_some_or");
    let zero_floats = !code.contains("f32")
        && !code.contains("f16")
        && !code.contains("exp(")
        && !code.contains("log(")
        && !code.contains("sqrt(");

    let all_ok = balanced
        && has_wg_64
        && has_2d
        && has_stride_guard
        && all_group0
        && has_emulated_i64
        && has_entries
        && zero_floats;
    (
        all_ok,
        has_wg_64,
        has_2d,
        has_stride_guard,
        all_group0,
        has_emulated_i64,
        has_entries,
        zero_floats,
    )
}

/// Bit-exact Rust mirror of WGSL `struct Int64 { lo: u32, hi: i32 }` operations in `sitdac_wave.wgsl`.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct WgslInt64 {
    lo: u32,
    hi: i32,
}

impl WgslInt64 {
    const MAX: WgslInt64 = WgslInt64 {
        lo: u32::MAX,
        hi: i32::MAX,
    };

    #[inline]
    fn to_i64(self) -> i64 {
        ((self.hi as i64) << 32) | (self.lo as i64)
    }

    #[inline]
    fn add(a: Self, b: Self) -> Self {
        let lo = a.lo.wrapping_add(b.lo);
        let carry = if lo < a.lo { 1u32 } else { 0u32 };
        let hi_u = (a.hi as u32)
            .wrapping_add(b.hi as u32)
            .wrapping_add(carry);
        Self {
            lo,
            hi: hi_u as i32,
        }
    }

    #[inline]
    fn neg(a: Self) -> Self {
        let inv_lo = !a.lo;
        let inv_hi = !(a.hi as u32);
        let lo = inv_lo.wrapping_add(1u32);
        let carry = if lo == 0u32 { 1u32 } else { 0u32 };
        let hi_u = inv_hi.wrapping_add(carry);
        Self {
            lo,
            hi: hi_u as i32,
        }
    }

    #[inline]
    fn sub(a: Self, b: Self) -> Self {
        Self::add(a, Self::neg(b))
    }

    #[inline]
    fn shl1(a: Self) -> Self {
        let carry = a.lo >> 31;
        let lo = a.lo << 1;
        let hi_u = ((a.hi as u32) << 1) | carry;
        Self {
            lo,
            hi: hi_u as i32,
        }
    }

    #[inline]
    fn u32_mul_u64(a: u32, b: u32) -> Self {
        let a_lo = a & 65535u32;
        let a_hi = a >> 16;
        let b_lo = b & 65535u32;
        let b_hi = b >> 16;
        let p00 = a_lo.wrapping_mul(b_lo);
        let p01 = a_lo.wrapping_mul(b_hi);
        let p10 = a_hi.wrapping_mul(b_lo);
        let p11 = a_hi.wrapping_mul(b_hi);
        let mid1 = (p00 >> 16)
            .wrapping_add(p01 & 65535u32)
            .wrapping_add(p10 & 65535u32);
        let lo = (p00 & 65535u32) | ((mid1 & 65535u32) << 16);
        let hi_u = p11
            .wrapping_add(p01 >> 16)
            .wrapping_add(p10 >> 16)
            .wrapping_add(mid1 >> 16);
        Self {
            lo,
            hi: hi_u as i32,
        }
    }

    #[inline]
    fn i32_mul_i64(a: i32, b: i32) -> Self {
        let neg_a = a < 0;
        let neg_b = b < 0;
        let ua = if neg_a {
            (!(a as u32)).wrapping_add(1u32)
        } else {
            a as u32
        };
        let ub = if neg_b {
            (!(b as u32)).wrapping_add(1u32)
        } else {
            b as u32
        };
        let prod = Self::u32_mul_u64(ua, ub);
        if neg_a != neg_b {
            Self::neg(prod)
        } else {
            prod
        }
    }

    #[inline]
    fn lt(a: Self, b: Self) -> bool {
        (a.hi < b.hi) || (a.hi == b.hi && a.lo < b.lo)
    }
}

/// Exact i128 reference tropical recall for verifying 64-bit WGSL parity without overflow.
fn tropical_recall_i128(q: &[i64; 5], patterns: &[[i64; 5]]) -> (i128, usize) {
    let mut best_e = i128::MAX;
    let mut best_idx = 0usize;
    for (idx, p) in patterns.iter().enumerate() {
        let dot: i128 = (q[0] as i128) * (p[0] as i128)
            + (q[1] as i128) * (p[1] as i128)
            + (q[2] as i128) * (p[2] as i128)
            + (q[3] as i128) * (p[3] as i128)
            - (q[4] as i128) * (p[4] as i128);
        let e = -2i128 * dot;
        if e < best_e {
            best_e = e;
            best_idx = idx;
        }
    }
    (best_e, best_idx)
}

#[derive(Clone, Copy)]
struct WgslDockWord {
    bank0_obj_lo: u32,
    bank1_obj_hi: u32,
    bank2_packed: u32,
    busy_and_scope: u32,
}

/// Exact bit-for-bit CPU execution of `sitdac_cmp_wave` 2D workgroup dispatch (@workgroup_size(64,1,1)).
fn sim_wgsl_sitdac_cmp_wave(
    docks: &[WgslDockWord],
    stride_x: u32,
    clause: ChainedClause,
) -> (Vec<u32>, u32, u32, u32) {
    let n_docks = docks.len() as u32;
    assert_eq!(stride_x % 64, 0);
    let wg_x = stride_x / 64;
    let wg_y = n_docks.div_ceil(stride_x);
    let mut responders = vec![0u32; docks.len()];
    let mut global_some_or = 0u32;

    for wy in 0..wg_y {
        for wx in 0..wg_x {
            let mut wg_or = [0u32; 64];
            for lx in 0..64u32 {
                let gx = wx * 64 + lx;
                let gy = wy;
                let in_bounds = gx < stride_x;
                let dock_id = gy * stride_x + gx;
                let mut matched = 0u32;
                if in_bounds && dock_id < n_docks {
                    let d = docks[dock_id as usize];
                    if (d.busy_and_scope & 3u32) == 3u32 {
                        let attr_val = (d.bank2_packed >> 4) & 255;
                        let payload_val = (d.bank2_packed >> 12) & 4095;
                        let ok0 = cmp_eval_u32(clause.obj_lo_op, d.bank0_obj_lo, clause.obj_lo_val);
                        let ok1 = cmp_eval_u32(clause.obj_hi_op, d.bank1_obj_hi, clause.obj_hi_val);
                        let ok2 = cmp_eval_u32(clause.attr_op, attr_val, clause.attr_val);
                        let ok3 = cmp_eval_u32(clause.val_op, payload_val, clause.val_val);
                        if ok0 && ok1 && ok2 && ok3 {
                            matched = 1;
                        }
                    }
                    responders[dock_id as usize] = matched;
                }
                wg_or[lx as usize] = matched;
            }
            let mut stride = 32usize;
            while stride > 0 {
                for lx in 0..stride {
                    wg_or[lx] |= wg_or[lx + stride];
                }
                stride >>= 1;
            }
            if wg_or[0] != 0 {
                global_some_or |= wg_or[0];
            }
        }
    }
    (responders, global_some_or, wg_x, wg_y)
}

/// Exact bit-for-bit CPU mirror of 2-pass WGSL `tropical_lorentz_score` + `tropical_reduce_workgroups`
/// executing the exact emulated dual-word `Int64 { lo: u32, hi: i32 }` arithmetic from `sitdac_wave.wgsl`.
fn sim_wgsl_tropical_2d_i64(
    q: &[i32; 5],
    patterns: &[[i32; 5]],
    stride_x: u32,
) -> (i64, u32, usize) {
    let n_patterns = patterns.len() as u32;
    assert_eq!(stride_x % 64, 0);
    let wg_x = stride_x / 64;
    let wg_y = n_patterns.div_ceil(stride_x);
    let n_wg = (wg_x * wg_y) as usize;
    let mut wg_mins = vec![(WgslInt64::MAX, u32::MAX); n_wg];
    let mut overflows = 0usize;

    let is_better = |ec: WgslInt64, ic: u32, eb: WgslInt64, ib: u32| -> bool {
        WgslInt64::lt(ec, eb) || (ec == eb && ic < ib)
    };

    for wy in 0..wg_y {
        for wx in 0..wg_x {
            let mut wg_e = [WgslInt64::MAX; 64];
            let mut wg_idx = [u32::MAX; 64];
            for lx in 0..64u32 {
                let gx = wx * 64 + lx;
                let in_bounds = gx < stride_x;
                let idx = wy * stride_x + gx;
                if in_bounds && idx < n_patterns {
                    let p = patterns[idx as usize];
                    let mut dot_b = WgslInt64::i32_mul_i64(q[0], p[0]);
                    dot_b = WgslInt64::add(dot_b, WgslInt64::i32_mul_i64(q[1], p[1]));
                    dot_b = WgslInt64::add(dot_b, WgslInt64::i32_mul_i64(q[2], p[2]));
                    dot_b = WgslInt64::add(dot_b, WgslInt64::i32_mul_i64(q[3], p[3]));
                    dot_b = WgslInt64::sub(dot_b, WgslInt64::i32_mul_i64(q[4], p[4]));
                    let lane_e = WgslInt64::neg(WgslInt64::shl1(dot_b));

                    // Cross-check against exact i128 to catch any i64 overflow!
                    let exact_128: i128 = -2i128
                        * ((q[0] as i128) * (p[0] as i128)
                            + (q[1] as i128) * (p[1] as i128)
                            + (q[2] as i128) * (p[2] as i128)
                            + (q[3] as i128) * (p[3] as i128)
                            - (q[4] as i128) * (p[4] as i128));
                    if (lane_e.to_i64() as i128) != exact_128 {
                        overflows += 1;
                    }
                    wg_e[lx as usize] = lane_e;
                    wg_idx[lx as usize] = idx;
                }
            }
            let mut stride = 32usize;
            while stride > 0 {
                for lx in 0..stride {
                    if is_better(wg_e[lx + stride], wg_idx[lx + stride], wg_e[lx], wg_idx[lx]) {
                        wg_e[lx] = wg_e[lx + stride];
                        wg_idx[lx] = wg_idx[lx + stride];
                    }
                }
                stride >>= 1;
            }
            let wg_id = (wy * wg_x + wx) as usize;
            wg_mins[wg_id] = (wg_e[0], wg_idx[0]);
        }
    }

    // Pass 2: tropical_reduce_workgroups (@workgroup_size(64, 1, 1))
    let mut wg_e = [WgslInt64::MAX; 64];
    let mut wg_idx = [u32::MAX; 64];
    for lx in 0..64usize {
        let mut best_e = WgslInt64::MAX;
        let mut best_i = u32::MAX;
        let mut i = lx;
        while i < n_wg {
            let (ce, ci) = wg_mins[i];
            if is_better(ce, ci, best_e, best_i) {
                best_e = ce;
                best_i = ci;
            }
            i += 64;
        }
        wg_e[lx] = best_e;
        wg_idx[lx] = best_i;
    }
    let mut stride = 32usize;
    while stride > 0 {
        for lx in 0..stride {
            if is_better(wg_e[lx + stride], wg_idx[lx + stride], wg_e[lx], wg_idx[lx]) {
                wg_e[lx] = wg_e[lx + stride];
                wg_idx[lx] = wg_idx[lx + stride];
            }
        }
        stride >>= 1;
    }
    (wg_e[0].to_i64(), wg_idx[0], overflows)
}

/// Legacy wrapping 32-bit i32 dot product used strictly as a regression negative control
/// to confirm that naive i32 wraps and corrupts argmin on B_5 antipodes while Int64 passes.
fn legacy_wrapping_i32_tropical_score(q: &[i32; 5], p: &[i32; 5]) -> i32 {
    let dot = q[0]
        .wrapping_mul(p[0])
        .wrapping_add(q[1].wrapping_mul(p[1]))
        .wrapping_add(q[2].wrapping_mul(p[2]))
        .wrapping_add(q[3].wrapping_mul(p[3]))
        .wrapping_sub(q[4].wrapping_mul(p[4]));
    (-2i32).wrapping_mul(dot)
}

fn run_wgsl_parity_audit(
    b4_docks: &[ChainedDock],
    b3: &CoxeterBall,
    b4: &CoxeterBall,
    b5_sample_centers: &[[i64; 5]],
    roots: &[[i32; 4]; 24],
    tropical_cues: usize,
) -> WgslParityReport {
    let (
        all_ok,
        has_wg64,
        has_2d,
        has_stride_guard,
        all_group0,
        has_emulated_i64,
        has_entries,
        zero_floats,
    ) = validate_wgsl_source(WGSL_SOURCE);

    // Pack all 162,049 B_4 docks into WGSL storage layout
    let wgsl_docks: Vec<WgslDockWord> = b4_docks
        .iter()
        .map(|d| {
            let (attr, val) = d.read_attr_and_val();
            let packed = ROLE_ATTR_RECORD | ((attr & 255) << 4) | ((val & 4095) << 12);
            WgslDockWord {
                bank0_obj_lo: d.bank0,
                bank1_obj_hi: d.bank1,
                bank2_packed: packed,
                busy_and_scope: if d.busy { 3u32 } else { 0u32 },
            }
        })
        .collect();

    let stride_x = 1024u32;
    let clause = ChainedClause::from_obj(false, 0, CMP_EQ, 2, CMP_GE, 70);
    let mut cpu_resp_ids = Vec::new();
    let cpu_some = eval_chained_wave(b4_docks, clause, &mut cpu_resp_ids);
    let mut cpu_bits = vec![0u32; b4_docks.len()];
    for id in cpu_resp_ids {
        cpu_bits[id] = 1;
    }

    let (gpu_bits, gpu_some, wg_x, wg_y) = sim_wgsl_sitdac_cmp_wave(&wgsl_docks, stride_x, clause);
    let mut cmp_mismatches = 0usize;
    for i in 0..b4_docks.len() {
        if cpu_bits[i] != gpu_bits[i] {
            cmp_mismatches += 1;
        }
    }
    let global_or_match = (gpu_some != 0) == cpu_some;

    let bnr_clause = ChainedClause::from_obj(false, 0, CMP_EQ, 2, CMP_GE, 700);
    let (bnr_bits, bnr_or, _, _) = sim_wgsl_sitdac_cmp_wave(&wgsl_docks, stride_x, bnr_clause);
    let bnr_empty_match = bnr_or == 0 && bnr_bits.iter().all(|&b| b == 0);

    // 1. Full B_3 (8,857 patterns) at FULL S = 100, k = 20 (NO shrinking S to 16!)
    let s_full: i64 = 100;
    let k_full: i64 = 20;
    let pats_b3_i32: Vec<[i32; 5]> = b3
        .centers
        .iter()
        .map(|c| [c[0] as i32, c[1] as i32, c[2] as i32, c[3] as i32, c[4] as i32])
        .collect();

    let mut trop_mismatches_b3 = 0usize;
    let mut trop_overflows = 0usize;
    let mut rng = SplitMix64::new(0x5747_534c_5452_4f50);
    for c_idx in 0..tropical_cues {
        let target_idx = (c_idx * b3.centers.len()) / tropical_cues;
        let r = roots[rng.next_usize(24)];
        let t_vec = apply_word_i64(
            &b3.words[target_idx],
            &[r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64, 0],
            roots,
        );
        let (q64, _) = integer_hyperbolic_boost(&b3.centers[target_idx], &t_vec, 2, s_full, k_full);
        let q32 = [
            i32::try_from(q64[0]).expect("q0 fits i32"),
            i32::try_from(q64[1]).expect("q1 fits i32"),
            i32::try_from(q64[2]).expect("q2 fits i32"),
            i32::try_from(q64[3]).expect("q3 fits i32"),
            i32::try_from(q64[4]).expect("q4 fits i32"),
        ];
        let (cpu_e, cpu_idx) = tropical_recall_i128(&q64, &b3.centers);
        let (gpu_e, gpu_idx, ovf) = sim_wgsl_tropical_2d_i64(&q32, &pats_b3_i32, stride_x);
        trop_overflows += ovf;
        if (gpu_e as i128) != cpu_e || (gpu_idx as usize) != cpu_idx {
            trop_mismatches_b3 += 1;
        }
    }

    // 2. B_4 extreme + strided sample (up to 2,048 patterns, always including max |p_4|=577 antipodes) at S = 100
    let mut b4_pats_64: Vec<[i64; 5]> = Vec::new();
    let b4_step = (b4.centers.len() / 2046).max(1);
    for idx in (0..b4.centers.len()).step_by(b4_step).take(2046) {
        b4_pats_64.push(b4.centers[idx]);
    }
    b4_pats_64.push([408, 408, 0, 0, 577]);
    b4_pats_64.push([-408, -408, 0, 0, 577]);
    let b4_pats_32: Vec<[i32; 5]> = b4_pats_64
        .iter()
        .map(|c| [c[0] as i32, c[1] as i32, c[2] as i32, c[3] as i32, c[4] as i32])
        .collect();
    let mut trop_mismatches_b4 = 0usize;
    let b4_probe_count = 16usize.min(b4_pats_64.len());
    for i in 0..b4_probe_count {
        let idx = if i == b4_probe_count - 1 {
            b4_pats_64.len() - 2 // extreme (408, 408, 0, 0, 577)
        } else {
            (i * b4_pats_64.len()) / b4_probe_count
        };
        let p = b4_pats_64[idx];
        let q64 = [s_full * p[0], s_full * p[1], s_full * p[2], s_full * p[3], s_full * p[4]];
        let q32 = [q64[0] as i32, q64[1] as i32, q64[2] as i32, q64[3] as i32, q64[4] as i32];
        let (cpu_e, cpu_idx) = tropical_recall_i128(&q64, &b4_pats_64);
        let (gpu_e, gpu_idx, ovf) = sim_wgsl_tropical_2d_i64(&q32, &b4_pats_32, stride_x);
        trop_overflows += ovf;
        if (gpu_e as i128) != cpu_e || (gpu_idx as usize) != cpu_idx {
            trop_mismatches_b4 += 1;
        }
    }

    // 3. Real B_5 sample (up to 4,096 patterns + exact depth-5 antipodes p=(2378,2378,0,0,3363) & p'=(-2378,-2378,0,0,3363))
    let b5_p_ext: [i64; 5] = [2378, 2378, 0, 0, 3363];
    let b5_p_anti: [i64; 5] = [-2378, -2378, 0, 0, 3363];
    debug_assert_eq!(mink_dot_i64(&b5_p_ext, &b5_p_ext), -1);
    debug_assert_eq!(mink_dot_i64(&b5_p_anti, &b5_p_anti), -1);

    let mut b5_pats_64: Vec<[i64; 5]> = Vec::new();
    let b5_step = (b5_sample_centers.len() / 4094).max(1);
    for c in b5_sample_centers.iter().step_by(b5_step).take(4094) {
        if *c != b5_p_ext && *c != b5_p_anti {
            b5_pats_64.push(*c);
        }
    }
    let ext_idx_b5 = b5_pats_64.len();
    b5_pats_64.push(b5_p_ext);
    b5_pats_64.push(b5_p_anti);
    let b5_pats_32: Vec<[i32; 5]> = b5_pats_64
        .iter()
        .map(|c| [c[0] as i32, c[1] as i32, c[2] as i32, c[3] as i32, c[4] as i32])
        .collect();

    let mut trop_mismatches_b5 = 0usize;
    let b5_probe_count = 16usize.min(b5_pats_64.len());
    for i in 0..b5_probe_count {
        let idx = (i * b5_pats_64.len()) / b5_probe_count;
        let p = b5_pats_64[idx];
        let q64 = [s_full * p[0], s_full * p[1], s_full * p[2], s_full * p[3], s_full * p[4]];
        let q32 = [q64[0] as i32, q64[1] as i32, q64[2] as i32, q64[3] as i32, q64[4] as i32];
        let (cpu_e, cpu_idx) = tropical_recall_i128(&q64, &b5_pats_64);
        let (gpu_e, gpu_idx, ovf) = sim_wgsl_tropical_2d_i64(&q32, &b5_pats_32, stride_x);
        trop_overflows += ovf;
        if (gpu_e as i128) != cpu_e || (gpu_idx as usize) != cpu_idx {
            trop_mismatches_b5 += 1;
        }
    }

    // Dedicated B_5 antipodal overflow regression check at S = 48 and S = 100
    let q_b5_s48_64 = [48 * b5_p_ext[0], 48 * b5_p_ext[1], 0, 0, 48 * b5_p_ext[4]];
    let q_b5_s48_32 = [
        q_b5_s48_64[0] as i32,
        q_b5_s48_64[1] as i32,
        0,
        0,
        q_b5_s48_64[4] as i32,
    ];
    let (cpu_e48, cpu_i48) = tropical_recall_i128(&q_b5_s48_64, &b5_pats_64);
    let (gpu_e48, gpu_i48, ovf48) = sim_wgsl_tropical_2d_i64(&q_b5_s48_32, &b5_pats_32, stride_x);
    trop_overflows += ovf48;
    let b5_s48_exact = (gpu_e48 as i128) == cpu_e48 && (gpu_i48 as usize) == cpu_i48 && cpu_i48 == ext_idx_b5;

    let q_b5_s100_64 = [100 * b5_p_ext[0], 100 * b5_p_ext[1], 0, 0, 100 * b5_p_ext[4]];
    let q_b5_s100_32 = [
        q_b5_s100_64[0] as i32,
        q_b5_s100_64[1] as i32,
        0,
        0,
        q_b5_s100_64[4] as i32,
    ];
    let (cpu_e100, cpu_i100) = tropical_recall_i128(&q_b5_s100_64, &b5_pats_64);
    let (gpu_e100, gpu_i100, ovf100) = sim_wgsl_tropical_2d_i64(&q_b5_s100_32, &b5_pats_32, stride_x);
    trop_overflows += ovf100;
    let b5_s100_exact =
        (gpu_e100 as i128) == cpu_e100 && (gpu_i100 as usize) == cpu_i100 && cpu_i100 == ext_idx_b5;

    // Verify legacy 32-bit i32 indeed corrupts B_5 antipode at S = 48 (antipode beats exact target!)
    let leg_self = legacy_wrapping_i32_tropical_score(
        &q_b5_s48_32,
        &[b5_p_ext[0] as i32, b5_p_ext[1] as i32, 0, 0, b5_p_ext[4] as i32],
    );
    let leg_anti = legacy_wrapping_i32_tropical_score(
        &q_b5_s48_32,
        &[b5_p_anti[0] as i32, b5_p_anti[1] as i32, 0, 0, b5_p_anti[4] as i32],
    );
    let legacy_i32_b5_corrupted = leg_anti < leg_self;

    // 4. Extreme B_6 antipodal probe at S = 100: p=(13860,13860,0,0,19601) vs antipode
    let b6_ext: [i64; 5] = [13860, 13860, 0, 0, 19601];
    let b6_anti: [i64; 5] = [-13860, -13860, 0, 0, 19601];
    debug_assert_eq!(mink_dot_i64(&b6_ext, &b6_ext), -1);
    let b6_pats_64 = vec![b6_ext, b6_anti, [0, 0, 0, 0, 1]];
    let b6_pats_32: Vec<[i32; 5]> = b6_pats_64
        .iter()
        .map(|c| [c[0] as i32, c[1] as i32, c[2] as i32, c[3] as i32, c[4] as i32])
        .collect();
    let q_b6_64 = [100 * b6_ext[0], 100 * b6_ext[1], 0, 0, 100 * b6_ext[4]];
    let q_b6_32 = [q_b6_64[0] as i32, q_b6_64[1] as i32, 0, 0, q_b6_64[4] as i32];
    let (cpu_b6_e, cpu_b6_i) = tropical_recall_i128(&q_b6_64, &b6_pats_64);
    let (gpu_b6_e, gpu_b6_i, ovf_b6) = sim_wgsl_tropical_2d_i64(&q_b6_32, &b6_pats_32, 64);
    trop_overflows += ovf_b6;
    let b6_s100_exact = (gpu_b6_e as i128) == cpu_b6_e && (gpu_b6_i as usize) == cpu_b6_i && cpu_b6_i == 0;

    WgslParityReport {
        wgsl_validation_mode: "static_structural_and_cpu_mirror_no_gpu_compiler",
        shader_bytes: WGSL_SOURCE.len(),
        wgsl_syntax_checks_passed: all_ok,
        has_workgroup_size_64_1_1: has_wg64,
        has_2d_dispatch_indexing: has_2d,
        has_stride_x_bounds_guard: has_stride_guard,
        all_bindings_group0: all_group0,
        has_emulated_i64_ops: has_emulated_i64,
        has_three_compute_entrypoints: has_entries,
        zero_float_ops_in_shader: zero_floats,
        cmp_wave_docks_checked: b4_docks.len(),
        cmp_wave_dispatch_wg_x: wg_x,
        cmp_wave_dispatch_wg_y: wg_y,
        cmp_wave_bit_mismatches: cmp_mismatches,
        cmp_wave_global_or_match: global_or_match,
        cmp_wave_bnr_empty_match: bnr_empty_match,
        tropical_scale_s_tested: s_full,
        tropical_patterns_checked_b3: b3.centers.len(),
        tropical_cues_checked_b3: tropical_cues,
        tropical_bit_mismatches_b3: trop_mismatches_b3,
        tropical_patterns_checked_b4: b4_pats_64.len(),
        tropical_bit_mismatches_b4: trop_mismatches_b4,
        tropical_patterns_checked_b5: b5_pats_64.len(),
        tropical_bit_mismatches_b5: trop_mismatches_b5,
        tropical_b5_antipode_s48_exact: b5_s48_exact,
        tropical_b5_antipode_s100_exact: b5_s100_exact,
        tropical_b6_antipode_s100_exact: b6_s100_exact,
        legacy_i32_b5_antipode_corrupted: legacy_i32_b5_corrupted,
        tropical_i64_overflows: trop_overflows,
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "0.0".to_string()
    } else if v != 0.0 && v.abs() < 1e-6 {
        format!("{v:.6e}")
    } else {
        format!("{v:.12}")
    }
}

fn format_join_json(j: &ChainedJoinBench, indent: &str) -> String {
    format!(
        "{indent}{{\n\
         {indent}  \"n_docks\": {},\n\
         {indent}  \"occupied_docks\": {},\n\
         {indent}  \"vacant_docks\": {},\n\
         {indent}  \"occupancy_fraction\": {},\n\
         {indent}  \"n_objects\": {},\n\
         {indent}  \"three_attr_objects\": {},\n\
         {indent}  \"max_obj_id\": {},\n\
         {indent}  \"id_collisions\": {},\n\
         {indent}  \"class_candidates\": {},\n\
         {indent}  \"joined_matches\": {},\n\
         {indent}  \"reference_matches\": {},\n\
         {indent}  \"exact_join_match\": {},\n\
         {indent}  \"responder_unwind_exact\": {},\n\
         {indent}  \"bnr_fail_branch_actions\": {},\n\
         {indent}  \"wave_count\": {},\n\
         {indent}  \"tree_routed_over_cf_words\": {},\n\
         {indent}  \"cf_tree_nodes\": {},\n\
         {indent}  \"max_live_broadcast_depth\": {},\n\
         {indent}  \"total_cf_tree_edges_traversed\": {},\n\
         {indent}  \"hyp_join_hops\": {},\n\
         {indent}  \"flat_2d_join_hops\": {},\n\
         {indent}  \"flat_3d_join_hops\": {},\n\
         {indent}  \"flat_4d_d4_join_hops\": {},\n\
         {indent}  \"hop_comparison_note\": \"hyp_join_hops measured live from Cartier-Foata prefix-tree broadcast/reduce traversal; flat_*_join_hops are analytical lattice diameter bounds\"\n\
         {indent}}}",
        j.n_docks,
        j.occupied_docks,
        j.vacant_docks,
        fmt_f64(j.occupancy_fraction),
        j.n_objects,
        j.three_attr_objects,
        j.max_obj_id,
        j.id_collisions,
        j.class_candidates,
        j.joined_matches,
        j.reference_matches,
        j.exact_join_match,
        j.responder_unwind_exact,
        j.bnr_fail_branch_actions,
        j.wave_count,
        j.tree_routed_over_cf_words,
        j.cf_tree_nodes,
        j.max_live_broadcast_depth,
        j.total_cf_tree_edges_traversed,
        j.hyp_join_hops,
        j.flat_2d_join_hops,
        j.flat_3d_join_hops,
        j.flat_4d_d4_join_hops,
    )
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();

    let roots = build_d4_roots();
    let adj24 = build_adj24(&roots);
    let antipode24 = build_antipode24(&roots);

    let b1 = build_coxeter_ball(1, &roots, &adj24);
    let b2 = build_coxeter_ball(2, &roots, &adj24);
    let b3 = build_coxeter_ball(3, &roots, &adj24);
    let b4 = build_coxeter_ball(4, &roots, &adj24);

    assert!(b1.all_on_hyperboloid && b1.all_centers_unique && b1.all_even_odd_parity);
    assert!(b2.all_on_hyperboloid && b2.all_centers_unique && b2.all_even_odd_parity);
    assert!(b3.all_on_hyperboloid && b3.all_centers_unique && b3.all_even_odd_parity);
    assert!(b4.all_on_hyperboloid && b4.all_centers_unique && b4.all_even_odd_parity);

    let (sparse_b5_target, phase_cues_b2, phase_cues_b3, wgsl_cues, baseline_cues) = match cfg.mode {
        RunMode::Smoke => (6_000usize, 24usize, 16usize, 16usize, 24usize),
        RunMode::Full => (50_000usize, 64usize, 48usize, 64usize, 48usize),
    };

    // Part A: Full B_4 100% chained occupancy, 1-hop Cartier-Foata chains, and Sparse B_5
    let (b4_join, b4_docks) = run_full_b4_chained_join_benchmark(
        &b4.words,
        4,
        b4.words.len() as u64,
        0x4234_4a4f_494e_0004,
    );
    let facet_chains = run_facet_linked_chain_benchmark(&b4, &adj24);
    let (sparse_b5, _b5_words, b5_centers) =
        run_sparse_b5_benchmark(&b4, &roots, &adj24, sparse_b5_target);

    // Part B: Pure-integer discrete tropical O^+(4,1; Z) memory, capacity + bit-width, phase curve, & fair baselines
    let voronoi_audits = vec![
        audit_voronoi_separation(&b1, 25),
        audit_voronoi_separation(&b2, 481),
        audit_voronoi_separation(&b3, 400),
        audit_voronoi_separation(&b4, 256),
    ];
    let phase_b2 = run_tropical_phase_curve(&b2, &roots, phase_cues_b2);
    let phase_b3 = run_tropical_phase_curve(&b3, &roots, phase_cues_b3);

    // Exact maximum |p_4| per Coxeter radius R = 1..5 (verified directly from balls and Pell recurrence 3, 17, 99, 577, 3363)
    let hyp_max_p4_by_r: [u64; 6] = [
        1,
        b1.centers.iter().map(|c| c[4] as u64).max().unwrap_or(1),
        b2.centers.iter().map(|c| c[4] as u64).max().unwrap_or(1),
        b3.centers.iter().map(|c| c[4] as u64).max().unwrap_or(1),
        b4.centers.iter().map(|c| c[4] as u64).max().unwrap_or(1),
        3363u64.max(b5_centers.iter().map(|c| c[4] as u64).max().unwrap_or(1)),
    ];
    let shells = exact_ball_shells_3434(5);
    let mut cum = 0u64;
    let mut capacity_rows = Vec::new();
    for r in 0..=5 {
        cum += shells[r];
        if r >= 1 {
            let flat_pts_r = build_flat_d4_euclidean_ball(r as i64);
            let flat_c = flat_pts_r.len() as u64;
            assert_eq!(flat_c, count_flat_d4_euclidean_ball(r as i64));
            let flat_max_coord = flat_pts_r
                .iter()
                .flat_map(|p| p.iter().map(|&v| v.unsigned_abs()))
                .max()
                .unwrap_or(1);
            let hyp_max_p4 = hyp_max_p4_by_r[r];
            let hyp_bits = signed_bits_for_mag(hyp_max_p4);
            let flat_bits = signed_bits_for_mag(flat_max_coord);
            let hyp_5vec_bits = 5 * hyp_bits;
            let flat_4vec_bits = 4 * flat_bits;
            // Lower bound on flat D_4 integer points fitting inside [-2^(hyp_bits-1), 2^(hyp_bits-1)-1]^4:
            // half of all 4-tuples have even coordinate sum -> (2^hyp_bits)^4 / 2 = 2^(4*hyp_bits - 1)
            let eq_shift = (4 * hyp_bits - 1).min(63);
            let flat_eq_bw_lb = 1u64 << eq_shift;
            capacity_rows.push(CapacityComparisonRow {
                radius: r,
                hyp_patterns: cum,
                flat_d4_patterns: flat_c,
                capacity_ratio_hyp_over_d4: (cum as f64) / (flat_c as f64),
                hyp_max_time_coord: hyp_max_p4,
                hyp_signed_bits_per_coord: hyp_bits,
                hyp_bits_per_5vec: hyp_5vec_bits,
                flat_d4_max_coord: flat_max_coord,
                flat_d4_signed_bits_per_coord: flat_bits,
                flat_d4_bits_per_4vec: flat_4vec_bits,
                bit_width_ratio_hyp_over_d4: (hyp_5vec_bits as f64) / (flat_4vec_bits as f64),
                flat_d4_equal_bitwidth_capacity_lb: flat_eq_bw_lb,
            });
        }
    }

    let hopfield_ctrl = run_classical_hopfield_negative_control();
    let (modern_hopfield_b2, exact_1nn_b2) =
        run_modern_hopfield_and_1nn_baselines(&b2, &roots, baseline_cues);
    let (modern_hopfield_b3, exact_1nn_b3) =
        run_modern_hopfield_and_1nn_baselines(&b3, &roots, baseline_cues.min(32));
    let unstored_b2 = run_unstored_probe_rejection_test(&b2, &b3, 256);
    let unstored_b3 = run_unstored_probe_rejection_test(&b3, &b4, 256);
    let bennett_cam = run_bennett_chained_cam(b3.words.len());
    let unitary_ctrl = run_unitary_zero_attractor_control(&b1, &adj24, &antipode24);

    // Part C: Hetero-associative temporal sequence recall & 2-step context branch disambiguation
    let (seq_rows, ctx_report) = run_hetero_sequence_benchmarks(&b3, &roots, &adj24);

    // Part D: Validated 2D-dispatched WGSL SITDAC/ASC parallel wave & emulated Int64 parity
    let wgsl_report = run_wgsl_parity_audit(&b4_docks, &b3, &b4, &b5_centers, &roots, wgsl_cues);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let voronoi_json: Vec<String> = voronoi_audits
        .iter()
        .map(|v| {
            format!(
                "      {{\n\
                 \"radius\": {},\n\
                 \"n_patterns\": {},\n\
                 \"pairs_checked\": {},\n\
                 \"max_diag_twice_b\": {},\n\
                 \"min_diag_twice_b\": {},\n\
                 \"max_offdiag_twice_b\": {},\n\
                 \"min_voronoi_margin\": {},\n\
                 \"all_even_odd_parity\": {}\n\
                 }}",
                v.radius,
                v.n_patterns,
                v.pairs_checked,
                v.max_diag_twice_b,
                v.min_diag_twice_b,
                v.max_offdiag_twice_b,
                v.min_voronoi_margin,
                v.all_even_odd_parity
            )
        })
        .collect();

    let fmt_phase = |rows: &[TropicalPhaseRow]| -> String {
        rows.iter()
            .map(|r| {
                format!(
                    "      {{\n\
                     \"noise_k\": {},\n\
                     \"scale_s\": {},\n\
                     \"geodesic_eta\": {},\n\
                     \"eta_over_voronoi_r\": {},\n\
                     \"cues_tested\": {},\n\
                     \"hyp_facet_recall_acc\": {},\n\
                     \"hyp_generic_recall_acc\": {},\n\
                     \"hyp_fixed_point_violations\": {},\n\
                     \"hyp_tie_boundary_hits\": {},\n\
                     \"hyp_monotone_lyapunov_all\": {},\n\
                     \"hyp_mean_energy_drop\": {},\n\
                     \"hyp_mean_voronoi_margin\": {},\n\
                     \"flat_d4_recall_acc\": {},\n\
                     \"flat_d4_tie_boundary_hits\": {}\n\
                     }}",
                    r.noise_k,
                    r.scale_s,
                    fmt_f64(r.geodesic_eta),
                    fmt_f64(r.eta_over_voronoi_r),
                    r.cues_tested,
                    fmt_f64(r.hyp_facet_recall_acc),
                    fmt_f64(r.hyp_generic_recall_acc),
                    r.hyp_fixed_point_violations,
                    r.hyp_tie_boundary_hits,
                    r.hyp_monotone_lyapunov_all,
                    fmt_f64(r.hyp_mean_energy_drop),
                    fmt_f64(r.hyp_mean_voronoi_margin),
                    fmt_f64(r.flat_d4_recall_acc),
                    r.flat_d4_tie_boundary_hits
                )
            })
            .collect::<Vec<String>>()
            .join(",\n")
    };

    let cap_json: Vec<String> = capacity_rows
        .iter()
        .map(|c| {
            format!(
                "      {{\n\
                 \"radius\": {},\n\
                 \"hyp_patterns\": {},\n\
                 \"flat_d4_patterns\": {},\n\
                 \"capacity_ratio_hyp_over_d4\": {},\n\
                 \"hyp_max_time_coord\": {},\n\
                 \"hyp_signed_bits_per_coord\": {},\n\
                 \"hyp_bits_per_5vec\": {},\n\
                 \"flat_d4_max_coord\": {},\n\
                 \"flat_d4_signed_bits_per_coord\": {},\n\
                 \"flat_d4_bits_per_4vec\": {},\n\
                 \"bit_width_ratio_hyp_over_d4\": {},\n\
                 \"flat_d4_equal_bitwidth_capacity_lb\": {}\n\
                 }}",
                c.radius,
                c.hyp_patterns,
                c.flat_d4_patterns,
                fmt_f64(c.capacity_ratio_hyp_over_d4),
                c.hyp_max_time_coord,
                c.hyp_signed_bits_per_coord,
                c.hyp_bits_per_5vec,
                c.flat_d4_max_coord,
                c.flat_d4_signed_bits_per_coord,
                c.flat_d4_bits_per_4vec,
                fmt_f64(c.bit_width_ratio_hyp_over_d4),
                c.flat_d4_equal_bitwidth_capacity_lb
            )
        })
        .collect();

    let fmt_mh = |m: &ModernHopfieldBaseline| -> String {
        let rows: Vec<String> = m
            .beta_rows
            .iter()
            .map(|b| {
                format!(
                    "          {{\n\
                     \"beta\": {},\n\
                     \"cues_tested\": {},\n\
                     \"argmax_recall_acc\": {},\n\
                     \"mean_top1_weight\": {},\n\
                     \"mean_continuous_l2_drift\": {},\n\
                     \"matches_tropical_argmax_all\": {},\n\
                     \"float_exp_calls_per_cue\": {}\n\
                     }}",
                    fmt_f64(b.beta),
                    b.cues_tested,
                    fmt_f64(b.argmax_recall_acc),
                    fmt_f64(b.mean_top1_weight),
                    fmt_f64(b.mean_continuous_l2_drift),
                    b.matches_tropical_argmax_all,
                    b.float_exp_calls_per_cue
                )
            })
            .collect();
        format!(
            "{{\n\
             \"ball_radius\": {},\n\
             \"patterns_stored\": {},\n\
             \"noise_k\": {},\n\
             \"scale_s\": {},\n\
             \"tropical_recall_acc\": {},\n\
             \"tropical_float_ops\": {},\n\
             \"beta_rows\": [\n{}\n        ]\n\
             }}",
            m.ball_radius,
            m.patterns_stored,
            m.noise_k,
            m.scale_s,
            fmt_f64(m.tropical_recall_acc),
            m.tropical_float_ops,
            rows.join(",\n")
        )
    };

    let fmt_1nn = |n: &ExactL1OneNnBaseline| -> String {
        format!(
            "{{\n\
             \"ball_radius\": {},\n\
             \"patterns_stored\": {},\n\
             \"noise_k\": {},\n\
             \"scale_s\": {},\n\
             \"cues_tested\": {},\n\
             \"tropical_lorentz_acc\": {},\n\
             \"raw_z5_l1_1nn_acc\": {},\n\
             \"flat_d4_l1_1nn_acc\": {},\n\
             \"flat_d4_l2_1nn_acc\": {}\n\
             }}",
            n.ball_radius,
            n.patterns_stored,
            n.noise_k,
            n.scale_s,
            n.cues_tested,
            fmt_f64(n.tropical_lorentz_acc),
            fmt_f64(n.raw_z5_l1_1nn_acc),
            fmt_f64(n.flat_d4_l1_1nn_acc),
            fmt_f64(n.flat_d4_l2_1nn_acc),
        )
    };

    let fmt_unstored = |u: &UnstoredProbeRejectionReport| -> String {
        format!(
            "{{\n\
             \"stored_ball_radius\": {},\n\
             \"stored_patterns\": {},\n\
             \"stored_probes_tested\": {},\n\
             \"unstored_shell_probes_tested\": {},\n\
             \"max_stored_energy\": {},\n\
             \"min_unstored_energy\": {},\n\
             \"stored_accepted_exact\": {},\n\
             \"unstored_rejected_exact\": {},\n\
             \"false_accepts\": {}\n\
             }}",
            u.stored_ball_radius,
            u.stored_patterns,
            u.stored_probes_tested,
            u.unstored_shell_probes_tested,
            u.max_stored_energy,
            u.min_unstored_energy,
            u.stored_accepted_exact,
            u.unstored_rejected_exact,
            u.false_accepts,
        )
    };

    let seq_json: Vec<String> = seq_rows
        .iter()
        .map(|s| {
            format!(
                "      {{\n\
                 \"seq_len\": {},\n\
                 \"sequences_tested\": {},\n\
                 \"per_step_noise_k\": {},\n\
                 \"scale_s\": {},\n\
                 \"exact_full_playbacks\": {},\n\
                 \"step_accuracy\": {},\n\
                 \"all_steps_coxeter_adjacent\": {},\n\
                 \"all_states_unique\": {}\n\
                 }}",
                s.seq_len,
                s.sequences_tested,
                s.per_step_noise_k,
                s.scale_s,
                s.exact_full_playbacks,
                fmt_f64(s.step_accuracy),
                s.all_steps_coxeter_adjacent,
                s.all_states_unique
            )
        })
        .collect();

    let json = format!(
        "{{\n\
         \"mode\": \"{}\",\n\
         \"wall_ms\": {},\n\
         \"word_slots\": {},\n\
         \"bank_trits\": {},\n\
         \"bank_radix\": {},\n\
         \"object_id_trits\": {},\n\
         \"object_id_capacity\": {},\n\
         \"legacy_object_id_capacity\": {},\n\
         \"part_a_chained_b4_and_sparse_b5\": {{\n\
           \"b4_full_join\": {},\n\
           \"b3_to_b4_facet_chains\": {{\n\
             \"chains_built\": {},\n\
             \"total_docks_linked\": {},\n\
             \"forward_hops_exact\": {},\n\
             \"reverse_hops_exact\": {},\n\
             \"wide_attr_val_roundtrip_exact\": {},\n\
             \"collisions\": {}\n\
           }},\n\
           \"sparse_b5\": {{\n\
             \"b5_shell_count\": {},\n\
             \"b5_total_address_space\": {},\n\
             \"sparse_records_stored\": {},\n\
             \"all_depth_5_canonical\": {},\n\
             \"all_on_hyperboloid\": {},\n\
             \"all_even_odd_parity\": {},\n\
             \"key_collisions\": {},\n\
             \"center_collisions\": {},\n\
             \"hyp_broadcast_hops\": {},\n\
             \"flat_2d_broadcast_hops\": {},\n\
             \"flat_3d_broadcast_hops\": {},\n\
             \"flat_4d_d4_broadcast_hops\": {},\n\
             \"speedup_vs_2d\": {},\n\
             \"speedup_vs_3d\": {},\n\
             \"speedup_vs_4d_d4\": {},\n\
             \"join\": {}\n\
           }}\n\
         }},\n\
         \"part_b_integer_tropical_memory\": {{\n\
           \"explicit_table_spurious_note\": \"Any explicit-table 1-NN argmin (tropical O+(4,1; Z), flat D4 1-NN, L1 1-NN, or beta->inf Modern Hopfield) returns an index in 0..M and has 0 out-of-table spurious states by construction; real discrimination is verified via fixed-point stability, tie-boundary counts, and unstored-probe rejection.\",\n\
           \"voronoi_separation_audits\": [\n{}\n           ],\n\
           \"phase_transition_b2\": [\n{}\n           ],\n\
           \"phase_transition_b3\": [\n{}\n           ],\n\
           \"capacity_vs_flat_d4\": [\n{}\n           ],\n\
           \"classical_hopfield_negative_control\": {{\n\
             \"role\": \"{}\",\n\
             \"dimension\": {},\n\
             \"patterns_stored\": {},\n\
             \"load_alpha\": {},\n\
             \"exact_fixed_points\": {},\n\
             \"spurious_final_states\": {},\n\
             \"recall_accuracy\": {}\n\
           }},\n\
           \"modern_hopfield_softmax_baselines\": [\n      {},\n      {}\n           ],\n\
           \"exact_l1_1nn_baselines\": [\n      {},\n      {}\n           ],\n\
           \"unstored_probe_rejection\": [\n      {},\n      {}\n           ],\n\
           \"bennett_reversible_chained_cam\": {{\n\
             \"n_docks\": {},\n\
             \"target_obj_id\": {},\n\
             \"matched_docks\": {},\n\
             \"uncompute_residual_tags\": {},\n\
             \"ancilla_bits_erased\": {},\n\
             \"words_preserved_exact\": {},\n\
             \"bijective_inverse_exact\": {},\n\
             \"skip_uncompute_residual_tags\": {},\n\
             \"skip_uncompute_inverse_exact\": {}\n\
           }},\n\
           \"unitary_zero_attractor_control\": {{\n\
             \"hilbert_dim\": {},\n\
             \"n_beats\": {},\n\
             \"fixed_point_residual\": {},\n\
             \"max_norm_err\": {},\n\
             \"initial_dist\": {},\n\
             \"final_dist\": {},\n\
             \"max_dist_drift\": {},\n\
             \"contraction_ratio\": {}\n\
           }}\n\
         }},\n\
         \"part_c_hetero_temporal_sequences\": {{\n\
           \"playback_search_scope\": \"full_b3_8857_patterns\",\n\
           \"noisy_playback_rows\": [\n{}\n           ],\n\
           \"shared_node_context_split\": {{\n\
             \"junction_pairs\": {},\n\
             \"total_branches\": {},\n\
             \"noise_k\": {},\n\
             \"scale_s\": {},\n\
             \"order1_uncontextualized_correct\": {},\n\
             \"order1_accuracy\": {},\n\
             \"order2_context_correct\": {},\n\
             \"order2_accuracy\": {},\n\
             \"min_context_energy_gap\": {}\n\
           }}\n\
         }},\n\
         \"part_d_wgsl_wave_parity\": {{\n\
           \"wgsl_validation_mode\": \"{}\",\n\
           \"shader_bytes\": {},\n\
           \"wgsl_syntax_checks_passed\": {},\n\
           \"has_workgroup_size_64_1_1\": {},\n\
           \"has_2d_dispatch_indexing\": {},\n\
           \"has_stride_x_bounds_guard\": {},\n\
           \"all_bindings_group0\": {},\n\
           \"has_emulated_i64_ops\": {},\n\
           \"has_three_compute_entrypoints\": {},\n\
           \"zero_float_ops_in_shader\": {},\n\
           \"cmp_wave_docks_checked\": {},\n\
           \"cmp_wave_dispatch_wg_x\": {},\n\
           \"cmp_wave_dispatch_wg_y\": {},\n\
           \"cmp_wave_bit_mismatches\": {},\n\
           \"cmp_wave_global_or_match\": {},\n\
           \"cmp_wave_bnr_empty_match\": {},\n\
           \"tropical_scale_s_tested\": {},\n\
           \"tropical_patterns_checked_b3\": {},\n\
           \"tropical_cues_checked_b3\": {},\n\
           \"tropical_bit_mismatches_b3\": {},\n\
           \"tropical_patterns_checked_b4\": {},\n\
           \"tropical_bit_mismatches_b4\": {},\n\
           \"tropical_patterns_checked_b5\": {},\n\
           \"tropical_bit_mismatches_b5\": {},\n\
           \"tropical_b5_antipode_s48_exact\": {},\n\
           \"tropical_b5_antipode_s100_exact\": {},\n\
           \"tropical_b6_antipode_s100_exact\": {},\n\
           \"legacy_i32_b5_antipode_corrupted\": {},\n\
           \"tropical_i64_overflows\": {}\n\
         }}\n\
        }}\n",
        cfg.mode.as_str(),
        fmt_f64(wall_ms),
        TERNARY_SLOTS,
        BANK_TRITS,
        BANK_RADIX,
        OBJECT_ID_TRITS,
        OBJECT_ID_CAPACITY,
        BANK_RADIX,
        format_join_json(&b4_join, "    "),
        facet_chains.chains_built,
        facet_chains.total_docks_linked,
        facet_chains.forward_hops_exact,
        facet_chains.reverse_hops_exact,
        facet_chains.wide_attr_val_roundtrip_exact,
        facet_chains.collisions,
        sparse_b5.b5_shell_count,
        sparse_b5.b5_total_address_space,
        sparse_b5.sparse_records_stored,
        sparse_b5.all_depth_5_canonical,
        sparse_b5.all_on_hyperboloid,
        sparse_b5.all_even_odd_parity,
        sparse_b5.key_collisions,
        sparse_b5.center_collisions,
        sparse_b5.hyp_broadcast_hops,
        sparse_b5.flat_2d_broadcast_hops,
        sparse_b5.flat_3d_broadcast_hops,
        sparse_b5.flat_4d_d4_broadcast_hops,
        fmt_f64(sparse_b5.speedup_vs_2d),
        fmt_f64(sparse_b5.speedup_vs_3d),
        fmt_f64(sparse_b5.speedup_vs_4d_d4),
        format_join_json(&sparse_b5.join, "      "),
        voronoi_json.join(",\n"),
        fmt_phase(&phase_b2),
        fmt_phase(&phase_b3),
        cap_json.join(",\n"),
        hopfield_ctrl.role,
        hopfield_ctrl.dimension,
        hopfield_ctrl.patterns_stored,
        fmt_f64(hopfield_ctrl.load_alpha),
        hopfield_ctrl.exact_fixed_points,
        hopfield_ctrl.spurious_final_states,
        fmt_f64(hopfield_ctrl.recall_accuracy),
        fmt_mh(&modern_hopfield_b2),
        fmt_mh(&modern_hopfield_b3),
        fmt_1nn(&exact_1nn_b2),
        fmt_1nn(&exact_1nn_b3),
        fmt_unstored(&unstored_b2),
        fmt_unstored(&unstored_b3),
        bennett_cam.n_docks,
        bennett_cam.target_obj_id,
        bennett_cam.matched_docks,
        bennett_cam.uncompute_residual_tags,
        bennett_cam.ancilla_bits_erased,
        bennett_cam.words_preserved_exact,
        bennett_cam.bijective_inverse_exact,
        bennett_cam.skip_uncompute_residual_tags,
        bennett_cam.skip_uncompute_inverse_exact,
        unitary_ctrl.hilbert_dim,
        unitary_ctrl.n_beats,
        fmt_f64(unitary_ctrl.fixed_point_residual),
        fmt_f64(unitary_ctrl.max_norm_err),
        fmt_f64(unitary_ctrl.initial_dist),
        fmt_f64(unitary_ctrl.final_dist),
        fmt_f64(unitary_ctrl.max_dist_drift),
        fmt_f64(unitary_ctrl.contraction_ratio),
        seq_json.join(",\n"),
        ctx_report.junction_pairs,
        ctx_report.total_branches,
        ctx_report.noise_k,
        ctx_report.scale_s,
        ctx_report.order1_uncontextualized_correct,
        fmt_f64(ctx_report.order1_accuracy),
        ctx_report.order2_context_correct,
        fmt_f64(ctx_report.order2_accuracy),
        ctx_report.min_context_energy_gap,
        wgsl_report.wgsl_validation_mode,
        wgsl_report.shader_bytes,
        wgsl_report.wgsl_syntax_checks_passed,
        wgsl_report.has_workgroup_size_64_1_1,
        wgsl_report.has_2d_dispatch_indexing,
        wgsl_report.has_stride_x_bounds_guard,
        wgsl_report.all_bindings_group0,
        wgsl_report.has_emulated_i64_ops,
        wgsl_report.has_three_compute_entrypoints,
        wgsl_report.zero_float_ops_in_shader,
        wgsl_report.cmp_wave_docks_checked,
        wgsl_report.cmp_wave_dispatch_wg_x,
        wgsl_report.cmp_wave_dispatch_wg_y,
        wgsl_report.cmp_wave_bit_mismatches,
        wgsl_report.cmp_wave_global_or_match,
        wgsl_report.cmp_wave_bnr_empty_match,
        wgsl_report.tropical_scale_s_tested,
        wgsl_report.tropical_patterns_checked_b3,
        wgsl_report.tropical_cues_checked_b3,
        wgsl_report.tropical_bit_mismatches_b3,
        wgsl_report.tropical_patterns_checked_b4,
        wgsl_report.tropical_bit_mismatches_b4,
        wgsl_report.tropical_patterns_checked_b5,
        wgsl_report.tropical_bit_mismatches_b5,
        wgsl_report.tropical_b5_antipode_s48_exact,
        wgsl_report.tropical_b5_antipode_s100_exact,
        wgsl_report.tropical_b6_antipode_s100_exact,
        wgsl_report.legacy_i32_b5_antipode_corrupted,
        wgsl_report.tropical_i64_overflows,
    );

    let out_p = Path::new(&cfg.out_path);
    if let Some(parent) = out_p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output dir");
        }
    }
    fs::write(out_p, json).expect("write results json");

    println!(
        "[chained-hyperbolic-asc-rust] mode={} wall={:.1} ms | B_4={}/{} ({:.1}%) objs={} matches={}/{} | B_5={} sparse={} cf_tree={} | WGSL cmp_err={} b3_err={} b4_err={} b5_err={} ovf={}",
        cfg.mode.as_str(),
        wall_ms,
        b4_join.occupied_docks,
        b4_join.n_docks,
        b4_join.occupancy_fraction * 100.0,
        b4_join.n_objects,
        b4_join.joined_matches,
        b4_join.reference_matches,
        sparse_b5.b5_total_address_space,
        sparse_b5.sparse_records_stored,
        sparse_b5.join.cf_tree_nodes,
        wgsl_report.cmp_wave_bit_mismatches,
        wgsl_report.tropical_bit_mismatches_b3,
        wgsl_report.tropical_bit_mismatches_b4,
        wgsl_report.tropical_bit_mismatches_b5,
        wgsl_report.tropical_i64_overflows,
    );
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    #[test]
    fn test_exact_ball_shells_through_b5() {
        let shells = exact_ball_shells_3434(5);
        assert_eq!(shells, vec![1, 24, 456, 8376, 153192, 2_800_344]);
        let vol5: u64 = shells.iter().sum();
        assert_eq!(vol5, 2_962_393);
    }

    #[test]
    fn test_d4_hop_ball_volume_matches_exact_bfs() {
        let roots = build_d4_roots();
        let mut visited: HashSet<[i32; 4]> = HashSet::new();
        let mut q: VecDeque<([i32; 4], usize)> = VecDeque::new();
        visited.insert([0, 0, 0, 0]);
        q.push_back(([0, 0, 0, 0], 0));
        let mut count_by_r = [0u64; 6];
        while let Some((p, d)) = q.pop_front() {
            for r in d..=5 {
                count_by_r[r] += 1;
            }
            if d < 5 {
                for rt in &roots {
                    let np = [p[0] + rt[0], p[1] + rt[1], p[2] + rt[2], p[3] + rt[3]];
                    if visited.insert(np) {
                        q.push_back((np, d + 1));
                    }
                }
            }
        }
        for r in 0..=5 {
            assert_eq!(flat_4d_d4_hop_ball_volume(r as i64), count_by_r[r]);
        }
        assert_eq!(flat_4d_d4_hops(25), 1);
        assert_eq!(flat_4d_d4_hops(481), 3);
        assert_eq!(flat_4d_d4_hops(8857), 7);
        assert_eq!(flat_4d_d4_hops(162049), 14);
    }

    #[test]
    fn test_chained_16_trit_record_bijection_above_legacy_cap() {
        let mut dock = ChainedDock::empty();
        for &obj_id in &[0u64, 6560, 6561, 54_016, 162_049, 2_962_393, 43_046_720] {
            dock.write_attr_record(obj_id, 5, 728);
            assert_eq!(dock.read_obj_id_from_trits(), obj_id);
            assert_eq!(dock.read_attr_and_val(), (5, 728));
        }
    }

    #[test]
    fn test_voronoi_separation_and_pythagorean_boost_exact() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let b2 = build_coxeter_ball(2, &roots, &adj24);
        let audit = audit_voronoi_separation(&b2, 481);
        assert_eq!(audit.max_diag_twice_b, -2);
        assert_eq!(audit.min_diag_twice_b, -2);
        assert_eq!(audit.max_offdiag_twice_b, -6);
        assert_eq!(audit.min_voronoi_margin, 4);
        assert!(audit.all_even_odd_parity);

        // Exact Voronoi boundary test at S=100: k=29 inside, k=30 crosses into F_0(c_0)
        let p0 = b2.centers[0];
        let t0 = [roots[0][0] as i64, roots[0][1] as i64, roots[0][2] as i64, roots[0][3] as i64, 0];
        let (q29, m29) = integer_hyperbolic_boost(&p0, &t0, 2, 100, 29);
        assert_eq!(mink_dot_i64(&q29, &q29), -m29 * m29);
        let (e29, idx29, margin29) = tropical_recall_i64(&q29, &b2.centers);
        assert_eq!(idx29, 0);
        assert!(margin29 > 0);
        assert!(e29 > 2 * m29);

        let (q30, m30) = integer_hyperbolic_boost(&p0, &t0, 2, 100, 30);
        assert_eq!(mink_dot_i64(&q30, &q30), -m30 * m30);
        let (_, idx30, _) = tropical_recall_i64(&q30, &b2.centers);
        assert_ne!(idx30, 0);
    }

    #[test]
    fn test_hetero_context_disambiguation_vs_order1_cap() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let b3 = build_coxeter_ball(3, &roots, &adj24);
        let (rows, ctx) = run_hetero_sequence_benchmarks(&b3, &roots, &adj24);
        for r in &rows {
            assert_eq!(r.exact_full_playbacks, r.sequences_tested);
            assert!((r.step_accuracy - 1.0).abs() < 1e-12);
            assert!(r.all_steps_coxeter_adjacent && r.all_states_unique);
        }
        assert_eq!(ctx.order1_uncontextualized_correct, ctx.junction_pairs);
        assert!((ctx.order1_accuracy - 0.5).abs() < 1e-12);
        assert_eq!(ctx.order2_context_correct, ctx.total_branches);
        assert!((ctx.order2_accuracy - 1.0).abs() < 1e-12);
        assert!(ctx.min_context_energy_gap > 0);
    }

    #[test]
    fn test_bennett_chained_cam_and_unitary_control() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let anti = build_antipode24(&roots);
        let b1 = build_coxeter_ball(1, &roots, &adj24);
        let cam = run_bennett_chained_cam(2000);
        assert_eq!(cam.matched_docks, 1);
        assert_eq!(cam.ancilla_bits_erased, 0);
        assert!(cam.words_preserved_exact && cam.bijective_inverse_exact);
        assert_eq!(cam.skip_uncompute_residual_tags, 1);
        assert!(!cam.skip_uncompute_inverse_exact);

        let uc = run_unitary_zero_attractor_control(&b1, &adj24, &anti);
        assert_eq!(uc.hilbert_dim, 600);
        assert!(uc.max_norm_err < 1e-13);
        assert!(uc.max_dist_drift < 1e-13);
        assert!((uc.contraction_ratio - 1.0).abs() < 1e-12);
    }

    #[test]
    fn test_wgsl_validation_and_bit_for_bit_parity() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let b2 = build_coxeter_ball(2, &roots, &adj24);
        let b3 = build_coxeter_ball(3, &roots, &adj24);
        let (_, b2_docks) = run_full_b4_chained_join_benchmark(&b2.words, 2, 481, 0x1234);
        let b5_sample = vec![[2378, 2378, 0, 0, 3363], [-2378, -2378, 0, 0, 3363], [0, 0, 0, 0, 1]];
        let rep = run_wgsl_parity_audit(&b2_docks, &b2, &b3, &b5_sample, &roots, 16);
        assert!(rep.wgsl_syntax_checks_passed);
        assert!(rep.has_workgroup_size_64_1_1 && rep.has_2d_dispatch_indexing);
        assert!(rep.has_stride_x_bounds_guard && rep.all_bindings_group0 && rep.has_emulated_i64_ops);
        assert!(rep.has_three_compute_entrypoints && rep.zero_float_ops_in_shader);
        assert_eq!(rep.cmp_wave_bit_mismatches, 0);
        assert!(rep.cmp_wave_global_or_match && rep.cmp_wave_bnr_empty_match);
        assert_eq!(rep.tropical_bit_mismatches_b3, 0);
        assert_eq!(rep.tropical_bit_mismatches_b4, 0);
        assert_eq!(rep.tropical_bit_mismatches_b5, 0);
        assert!(rep.tropical_b5_antipode_s48_exact);
        assert!(rep.tropical_b5_antipode_s100_exact);
        assert!(rep.tropical_b6_antipode_s100_exact);
        assert!(rep.legacy_i32_b5_antipode_corrupted);
        assert_eq!(rep.tropical_i64_overflows, 0);
    }

    #[test]
    fn test_wgsl_emulated_i64_edge_cases() {
        let vals = [i32::MIN, -1_000_000_000, -3363, -1, 0, 1, 3363, 19_601, 1_000_000_000, i32::MAX];
        for &a in &vals {
            for &b in &vals {
                let prod = WgslInt64::i32_mul_i64(a, b).to_i64();
                assert_eq!(prod, (a as i64) * (b as i64));
            }
        }
    }

    #[test]
    fn test_unstored_probe_rejection_and_modern_baselines() {
        let roots = build_d4_roots();
        let adj24 = build_adj24(&roots);
        let b2 = build_coxeter_ball(2, &roots, &adj24);
        let b3 = build_coxeter_ball(3, &roots, &adj24);
        let rej = run_unstored_probe_rejection_test(&b2, &b3, 64);
        assert_eq!(rej.max_stored_energy, 2);
        assert!(rej.min_unstored_energy >= 6);
        assert_eq!(rej.false_accepts, 0);
        let (mh, nn) = run_modern_hopfield_and_1nn_baselines(&b2, &roots, 16);
        assert!((mh.tropical_recall_acc - 1.0).abs() < 1e-12);
        assert!(mh.beta_rows.last().unwrap().matches_tropical_argmax_all);
        assert!((nn.flat_d4_l2_1nn_acc - 1.0).abs() < 1e-12);
    }

    #[test]
    fn test_cmp_eval_u32_complete() {
        assert!(cmp_eval_u32(CMP_LT, 3, 5));
        assert!(!cmp_eval_u32(CMP_LT, 5, 5));
        assert!(cmp_eval_u32(CMP_EQ, 5, 5));
        assert!(cmp_eval_u32(CMP_GT, 7, 5));
        assert!(cmp_eval_u32(CMP_GE, 5, 5) && cmp_eval_u32(CMP_GE, 6, 5));
        assert!(cmp_eval_u32(CMP_LE, 5, 5) && cmp_eval_u32(CMP_LE, 4, 5));
        assert!(cmp_eval_u32(CMP_DC, 0, 999));
    }
}
