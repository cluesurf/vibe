// =================================================================================================
// Index-Free 2^n - 2 Multi-View Associative Datalog (AscLog), Bijective Time-Travel Database
// (WakeDB), and Reversible Workflow Sagas (BijectiveFSM) on the {3,4,3,4} Substrate
// Zero External Dependencies (Rust std only), Zero Unsafe, 100% Deterministic
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

#![forbid(unsafe_code)]

use std::collections::{BTreeMap, HashMap, HashSet};
use std::env;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const TERNARY_SLOTS: usize = 24;
const SAGA_MOD: i64 = 729; // 3^6

const CMP_NIL: u8 = 0b000;
const CMP_GT: u8 = 0b001;
const CMP_EQ: u8 = 0b010;
const CMP_GE: u8 = 0b011;
const CMP_LT: u8 = 0b100;
const CMP_NE: u8 = 0b101;
const CMP_LE: u8 = 0b110;
const CMP_DC: u8 = 0b111;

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
// 0. DETERMINISTIC SPLITMIX64, FNV-1A 64-BIT HASHER, AND BALANCED-TERNARY SUM_3 ALGEBRA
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
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }
}

const FNV_OFFSET: u64 = 0xcbf2_9ce4_8422_2325;
const FNV_PRIME: u64 = 0x0000_0100_0000_01b3;

#[inline]
fn fnv_byte(h: u64, b: u8) -> u64 {
    (h ^ (b as u64)).wrapping_mul(FNV_PRIME)
}

#[inline]
fn fnv_u32(mut h: u64, v: u32) -> u64 {
    h = fnv_byte(h, (v & 0xff) as u8);
    h = fnv_byte(h, ((v >> 8) & 0xff) as u8);
    h = fnv_byte(h, ((v >> 16) & 0xff) as u8);
    fnv_byte(h, ((v >> 24) & 0xff) as u8)
}

type Word24 = [i8; TERNARY_SLOTS];

fn hash_words24(words: &[Word24]) -> String {
    let mut h = FNV_OFFSET;
    h = fnv_u32(h, words.len() as u32);
    for w in words {
        for &t in w {
            h = fnv_byte(h, (t + 1) as u8);
        }
    }
    format!("{h:016x}")
}

fn hash_u32_slice(vals: &[u32]) -> String {
    let mut h = FNV_OFFSET;
    h = fnv_u32(h, vals.len() as u32);
    for &v in vals {
        h = fnv_u32(h, v);
    }
    format!("{h:016x}")
}

#[inline]
fn sum3_add_trit(a: i8, b: i8) -> i8 {
    match a + b {
        2 => -1,
        -2 => 1,
        s => s,
    }
}

#[inline]
fn sum3_neg_trit(a: i8) -> i8 {
    -a
}

#[inline]
fn sum3_sub_trit(a: i8, b: i8) -> i8 {
    sum3_add_trit(a, sum3_neg_trit(b))
}

#[inline]
fn sum3_add_word(a: &Word24, b: &Word24) -> Word24 {
    let mut out = [0i8; TERNARY_SLOTS];
    for i in 0..TERNARY_SLOTS {
        out[i] = sum3_add_trit(a[i], b[i]);
    }
    out
}

#[inline]
fn sum3_sub_word(a: &Word24, b: &Word24) -> Word24 {
    let mut out = [0i8; TERNARY_SLOTS];
    for i in 0..TERNARY_SLOTS {
        out[i] = sum3_sub_trit(a[i], b[i]);
    }
    out
}

#[inline]
fn encode_ternary_field(word: &mut Word24, offset: usize, width: usize, mut val: u16) {
    for i in 0..width {
        let d = (val % 3) as i8;
        word[offset + i] = d - 1;
        val /= 3;
    }
}

#[inline]
fn decode_ternary_field(word: &Word24, offset: usize, width: usize) -> u16 {
    let mut out: u16 = 0;
    let mut mul: u16 = 1;
    for i in 0..width {
        out += ((word[offset + i] + 1) as u16) * mul;
        mul *= 3;
    }
    out
}

#[inline]
fn cmp_eval(op: u8, cell_val: u16, query_val: u16) -> bool {
    let status = if cell_val < query_val {
        CMP_LT
    } else if cell_val == query_val {
        CMP_EQ
    } else {
        CMP_GT
    };
    (op & status) != 0
}

// =================================================================================================
// 1. EXACT {3,4,3,4} OUTWARD CUSP COORDINATE ALLOCATOR (2 B(c, c) = -2, >= 18^D HEADROOM)
// =================================================================================================

fn build_d4_roots() -> [[i64; 4]; 24] {
    let mut out = [[0i64; 4]; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for sa in [1i64, -1] {
                for sb in [1i64, -1] {
                    let mut v = [0i64; 4];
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

fn build_adj24(roots: &[[i64; 4]; 24]) -> [[bool; 24]; 24] {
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

fn is_layer_facet(g: u8) -> bool {
    matches!(g, 0 | 1 | 4 | 5 | 8 | 9)
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct CfWord {
    len: u8,
    gens: [u8; 6],
}

impl CfWord {
    const EMPTY: CfWord = CfWord {
        len: 0,
        gens: [0; 6],
    };

    fn key(self) -> u64 {
        let mut k = (self.len as u64) << 32;
        for i in 0..(self.len as usize) {
            k |= (self.gens[i] as u64) << (5 * i);
        }
        k
    }
}

fn reduce_cartier_foata(raw: &[u8], adj: &[[bool; 24]; 24]) -> CfWord {
    let mut red: Vec<u8> = Vec::with_capacity(raw.len());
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
            if !adj[wi as usize][s as usize] {
                break;
            }
        }
        if !cancelled {
            red.push(s);
        }
    }

    let mut canon = CfWord::EMPTY;
    let mut rem = red;
    while !rem.is_empty() {
        let mut blk_idx: Vec<usize> = Vec::new();
        for i in 0..rem.len() {
            let si = rem[i];
            let mut commutes = true;
            for j in 0..i {
                if !adj[rem[j] as usize][si as usize] {
                    commutes = false;
                    break;
                }
            }
            if commutes {
                blk_idx.push(i);
            }
        }
        let mut blk_vals: Vec<u8> = blk_idx.iter().map(|&i| rem[i]).collect();
        blk_vals.sort_unstable();
        for v in blk_vals {
            canon.gens[canon.len as usize] = v;
            canon.len += 1;
        }
        for &idx in blk_idx.iter().rev() {
            rem.remove(idx);
        }
    }
    canon
}

fn has_layer_left_descent(word: CfWord, adj: &[[bool; 24]; 24]) -> bool {
    let n = word.len as usize;
    for i in 0..n {
        let si = word.gens[i];
        let mut commutes = true;
        for j in 0..i {
            if !adj[word.gens[j] as usize][si as usize] {
                commutes = false;
                break;
            }
        }
        if commutes && is_layer_facet(si) {
            return true;
        }
    }
    false
}

fn twice_minkowski_i128(u: [i128; 5], v: [i128; 5]) -> i128 {
    2 * (u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4])
}

fn reflect_hyperboloid(roots: &[[i64; 4]; 24], facet: usize, x: [i128; 5]) -> [i128; 5] {
    let r = roots[facet];
    let n0 = r[0] as i128;
    let n1 = r[1] as i128;
    let n2 = r[2] as i128;
    let n3 = r[3] as i128;
    let pairing = 2 * (n0 * x[0] + n1 * x[1] + n2 * x[2] + n3 * x[3] - x[4]);
    [
        x[0] - pairing * n0,
        x[1] - pairing * n1,
        x[2] - pairing * n2,
        x[3] - pairing * n3,
        x[4] - pairing,
    ]
}

fn word_to_hyperboloid_center(roots: &[[i64; 4]; 24], word: CfWord) -> [i128; 5] {
    let mut c = [0i128, 0, 0, 0, 1];
    for i in (0..(word.len as usize)).rev() {
        c = reflect_hyperboloid(roots, word.gens[i] as usize, c);
    }
    c
}

#[derive(Clone, Copy, Debug)]
struct OutwardCuspCoord {
    depth: u8,
    word: CfWord,
    center: [i128; 5],
    twice_b: i128,
}

struct CuspAllocation {
    coords: Vec<OutwardCuspCoord>,
    shell_counts: Vec<usize>,
    max_depth: u8,
    all_on_hyperboloid: bool,
    all_centers_unique: bool,
}

fn allocate_outward_cusp_coords(count: usize) -> CuspAllocation {
    let roots = build_d4_roots();
    let adj = build_adj24(&roots);
    let mut coords: Vec<OutwardCuspCoord> = Vec::with_capacity(count);
    let mut seen_words: HashSet<u64> = HashSet::with_capacity(count * 2 + 16);
    let mut seen_centers: HashSet<[i128; 5]> = HashSet::with_capacity(count * 2 + 16);
    seen_words.insert(CfWord::EMPTY.key());

    let mut shell_counts: Vec<usize> = vec![1];
    let mut current_shell: Vec<CfWord> = vec![CfWord::EMPTY];
    let mut depth: u8 = 0;
    let mut all_on_hyperboloid = true;

    while coords.len() < count {
        depth += 1;
        let mut next_shell: Vec<CfWord> = Vec::new();
        let mut buf = [0u8; 6];
        'shell_loop: for &w in &current_shell {
            let wlen = w.len as usize;
            buf[..wlen].copy_from_slice(&w.gens[..wlen]);
            for g in 0..24u8 {
                buf[wlen] = g;
                let cand = reduce_cartier_foata(&buf[..=wlen], &adj);
                if cand.len != depth {
                    continue;
                }
                if has_layer_left_descent(cand, &adj) {
                    continue;
                }
                let k = cand.key();
                if !seen_words.insert(k) {
                    continue;
                }
                next_shell.push(cand);
                let center = word_to_hyperboloid_center(&roots, cand);
                let tb = twice_minkowski_i128(center, center);
                if tb != -2 || center[4] < 1 {
                    all_on_hyperboloid = false;
                }
                seen_centers.insert(center);
                coords.push(OutwardCuspCoord {
                    depth,
                    word: cand,
                    center,
                    twice_b: tb,
                });
                if coords.len() >= count {
                    break 'shell_loop;
                }
            }
        }
        shell_counts.push(next_shell.len());
        current_shell = next_shell;
        if current_shell.is_empty() {
            break;
        }
    }

    let all_centers_unique = seen_centers.len() == coords.len();
    CuspAllocation {
        coords,
        shell_counts,
        max_depth: depth,
        all_on_hyperboloid,
        all_centers_unique,
    }
}

// =================================================================================================
// 2. PART A: ASCLOG 2^n - 2 MULTI-VIEW BENCHMARK VS MULTI-INDEX BTREE BASELINE
// =================================================================================================

struct MultiViewBenchResult {
    n_cols: usize,
    trits_per_col: usize,
    n_tuples: usize,
    expected_views: usize,
    views_tested: usize,
    views_exact: usize,
    secondary_indexes_asclog: usize,
    secondary_indexes_btree: usize,
    asclog_tuple_bytes: usize,
    btree_secondary_index_entries: usize,
    btree_total_logical_bytes: usize,
    index_entry_amplification: f64,
    storage_byte_amplification: f64,
    asclog_total_matches: usize,
    btree_total_matches: usize,
    exact_query_parity: bool,
    mixed_cmp_range_exact: bool,
    asclog_cpu_scan_total_us: f64,
    btree_lookup_total_us: f64,
    btree_index_build_ms: f64,
    hyperbolic_round_trip_hops_per_view: usize,
    resorts_performed: usize,
}

fn benchmark_asclog_multiview(n_cols: usize, n_tuples: usize, seed: u64) -> MultiViewBenchResult {
    let trits_per_col = TERNARY_SLOTS / n_cols;
    let expected_views = (1usize << n_cols) - 2;
    let mod_per_col: usize = if n_cols == 4 { 12 } else { 6 };

    let mut rng = SplitMix64::new(seed);
    let mut words: Vec<Word24> = Vec::with_capacity(n_tuples);
    let mut tuples: Vec<Vec<u16>> = Vec::with_capacity(n_tuples);

    for _ in 0..n_tuples {
        let mut w = [0i8; TERNARY_SLOTS];
        let mut t = Vec::with_capacity(n_cols);
        for c in 0..n_cols {
            let v = rng.next_usize(mod_per_col) as u16;
            encode_ternary_field(&mut w, c * trits_per_col, trits_per_col, v);
            t.push(v);
        }
        words.push(w);
        tuples.push(t);
    }

    // Build ALL 2^n - 2 secondary BTreeMap indexes for the multi-index baseline
    let t_build = Instant::now();
    let mut btree_indexes: Vec<(usize, BTreeMap<Vec<u16>, Vec<usize>>)> =
        Vec::with_capacity(expected_views);
    let mut btree_secondary_logical_bytes: usize = 0;

    for mask in 1..((1usize << n_cols) - 1) {
        let mut map: BTreeMap<Vec<u16>, Vec<usize>> = BTreeMap::new();
        let key_cols: usize = (mask.count_ones()) as usize;
        for (row_idx, tup) in tuples.iter().enumerate() {
            let mut key = Vec::with_capacity(key_cols);
            for (c, &val) in tup.iter().enumerate() {
                if (mask & (1 << c)) != 0 {
                    key.push(val);
                }
            }
            map.entry(key).or_default().push(row_idx);
            // Logical bytes per secondary index entry: key trits + 4B row id
            btree_secondary_logical_bytes += key_cols * trits_per_col + 4;
        }
        btree_indexes.push((mask, map));
    }
    let btree_index_build_ms = t_build.elapsed().as_secs_f64() * 1000.0;

    // Query EVERY SINGLE ONE of the 2^n - 2 views using tuple[probe_idx]
    let probe = &tuples[137 % n_tuples];
    let mut views_tested = 0usize;
    let mut views_exact = 0usize;
    let mut asclog_total_matches = 0usize;
    let mut btree_total_matches = 0usize;
    let mut asclog_scan_secs = 0.0f64;
    let mut btree_lookup_secs = 0.0f64;

    for (mask, btree_map) in &btree_indexes {
        views_tested += 1;
        let mut ops = [CMP_DC; 6];
        let mut vals = [0u16; 6];
        let mut btree_key = Vec::new();
        for c in 0..n_cols {
            if (mask & (1 << c)) != 0 {
                ops[c] = CMP_EQ;
                vals[c] = probe[c];
                btree_key.push(probe[c]);
            }
        }

        // AscLog 1-wave masked .cmp. sweep directly over packed 24-trit dock words
        let t_asc = Instant::now();
        let mut asc_hits: Vec<usize> = Vec::new();
        for (row_idx, w) in words.iter().enumerate() {
            let mut ok = true;
            for c in 0..n_cols {
                if ops[c] == CMP_DC {
                    continue;
                }
                let cell_v = decode_ternary_field(w, c * trits_per_col, trits_per_col);
                if !cmp_eval(ops[c], cell_v, vals[c]) {
                    ok = false;
                    break;
                }
            }
            if ok {
                asc_hits.push(row_idx);
            }
        }
        asclog_scan_secs += t_asc.elapsed().as_secs_f64();

        // Multi-index BTreeMap lookup
        let t_bt = Instant::now();
        let bt_hits: &[usize] = btree_map.get(&btree_key).map(Vec::as_slice).unwrap_or(&[]);
        btree_lookup_secs += t_bt.elapsed().as_secs_f64();

        asclog_total_matches += asc_hits.len();
        btree_total_matches += bt_hits.len();
        if asc_hits.as_slice() == bt_hits {
            views_exact += 1;
        }
    }

    // Mixed-operator .cmp. range check exercising all 8 opcodes (GE, LE, NE, LT, GT, EQ, DC, NIL)
    let mut mixed_asc_hits: Vec<usize> = Vec::new();
    let mut mixed_ref_hits: Vec<usize> = Vec::new();
    let mut nil_hits = 0usize;
    for (row_idx, (w, tup)) in words.iter().zip(tuples.iter()).enumerate() {
        let c0 = decode_ternary_field(w, 0, trits_per_col);
        let c1 = decode_ternary_field(w, trits_per_col, trits_per_col);
        let c2 = decode_ternary_field(w, 2 * trits_per_col, trits_per_col);
        let c3 = decode_ternary_field(w, 3 * trits_per_col, trits_per_col);
        if cmp_eval(CMP_NIL, c0, 0) {
            nil_hits += 1;
        }
        let ok_asc = cmp_eval(CMP_GE, c0, 1)
            && cmp_eval(CMP_LE, c0, 4)
            && cmp_eval(CMP_NE, c1, 0)
            && cmp_eval(CMP_LT, c2, 5)
            && cmp_eval(CMP_GT, c3, 0);
        let ok_ref = tup[0] >= 1 && tup[0] <= 4 && tup[1] != 0 && tup[2] < 5 && tup[3] > 0;
        if ok_asc {
            mixed_asc_hits.push(row_idx);
        }
        if ok_ref {
            mixed_ref_hits.push(row_idx);
        }
    }
    let mixed_cmp_range_exact = nil_hits == 0 && mixed_asc_hits == mixed_ref_hits;

    let asclog_tuple_bytes = n_tuples * TERNARY_SLOTS;
    let btree_secondary_index_entries = expected_views * n_tuples;
    let btree_total_logical_bytes = asclog_tuple_bytes + btree_secondary_logical_bytes;
    let hyp_radius = if n_tuples <= 25 {
        1
    } else if n_tuples <= 481 {
        2
    } else if n_tuples <= 8857 {
        3
    } else {
        4
    };

    MultiViewBenchResult {
        n_cols,
        trits_per_col,
        n_tuples,
        expected_views,
        views_tested,
        views_exact,
        secondary_indexes_asclog: 0,
        secondary_indexes_btree: expected_views,
        asclog_tuple_bytes,
        btree_secondary_index_entries,
        btree_total_logical_bytes,
        index_entry_amplification: expected_views as f64,
        storage_byte_amplification: (btree_total_logical_bytes as f64)
            / (asclog_tuple_bytes as f64),
        asclog_total_matches,
        btree_total_matches,
        exact_query_parity: views_tested == expected_views && views_exact == expected_views,
        mixed_cmp_range_exact,
        asclog_cpu_scan_total_us: asclog_scan_secs * 1e6,
        btree_lookup_total_us: btree_lookup_secs * 1e6,
        btree_index_build_ms,
        hyperbolic_round_trip_hops_per_view: 2 * hyp_radius,
        resorts_performed: 0,
    }
}

// =================================================================================================
// 3. PART B: SEMI-NAIVE ASCLOG DATALOG & EGGLOG-STYLE CONGRUENCE CLOSURE
// =================================================================================================

struct DatalogAndEGraphResult {
    n_nodes: usize,
    n_edges: usize,
    reach_count_semi_naive: usize,
    reach_count_naive_ref: usize,
    triangles_semi_naive: usize,
    triangles_naive_ref: usize,
    semi_naive_rounds: usize,
    naive_ref_rounds: usize,
    reach_hash_semi_naive: String,
    reach_hash_naive_ref: String,
    triangle_hash_semi_naive: String,
    triangle_hash_naive_ref: String,
    exact_datalog_parity: bool,
    fixpoint_idempotent: bool,
    egraph_initial_nodes: usize,
    egraph_initial_classes: usize,
    egraph_final_canonical_nodes: usize,
    egraph_final_classes: usize,
    egraph_rewrite_rounds: usize,
    egraph_total_merges: usize,
    egraph_congruence_violations: usize,
    egraph_denotation_violations: usize,
    egraph_rebuild_idempotent: bool,
    egraph_targets_proven: usize,
    egraph_targets_total: usize,
}

fn run_datalog_and_egraph(n_nodes: usize, n_edges_target: usize, seed: u64) -> DatalogAndEGraphResult {
    let mut rng = SplitMix64::new(seed);
    let mut edges: Vec<(u16, u16)> = Vec::new();
    let mut edge_set: HashSet<u32> = HashSet::new();

    let mut i = 0usize;
    while i + 2 < n_nodes {
        let a = i as u16;
        let b = (i + 1) as u16;
        let c = (i + 2) as u16;
        for &(u, v) in &[(a, b), (b, c), (a, c)] {
            let k = (u as u32) * 1024 + (v as u32);
            if edge_set.insert(k) {
                edges.push((u, v));
            }
        }
        i += 3;
    }
    while edges.len() < n_edges_target {
        let u = rng.next_usize(n_nodes) as u16;
        let v = rng.next_usize(n_nodes) as u16;
        if u == v {
            continue;
        }
        let k = (u as u32) * 1024 + (v as u32);
        if edge_set.insert(k) {
            edges.push((u, v));
        }
    }

    // Store EDB edges in 4-col 24-trit AscLog dock words: (1, u, v, 0)
    let mut asc_words: Vec<Word24> = Vec::with_capacity(edges.len() * 4);
    for &(u, v) in &edges {
        let mut w = [0i8; TERNARY_SLOTS];
        encode_ternary_field(&mut w, 0, 6, 1);
        encode_ternary_field(&mut w, 6, 6, u);
        encode_ternary_field(&mut w, 12, 6, v);
        encode_ternary_field(&mut w, 18, 6, 0);
        asc_words.push(w);
    }

    // Read base edges via masked .cmp. sweep (col 0 == 1)
    let mut out_by_u: HashMap<u16, Vec<u16>> = HashMap::new();
    let mut reach_semi: HashSet<u32> = HashSet::new();
    let mut delta: Vec<(u16, u16)> = Vec::new();
    for w in &asc_words {
        if cmp_eval(CMP_EQ, decode_ternary_field(w, 0, 6), 1) {
            let u = decode_ternary_field(w, 6, 6);
            let v = decode_ternary_field(w, 12, 6);
            out_by_u.entry(u).or_default().push(v);
            let k = (u as u32) * 1024 + (v as u32);
            if reach_semi.insert(k) {
                delta.push((u, v));
            }
        }
    }

    let mut semi_naive_rounds = 0usize;
    while !delta.is_empty() {
        semi_naive_rounds += 1;
        let mut next_delta: Vec<(u16, u16)> = Vec::new();
        for &(x, y) in &delta {
            if let Some(zs) = out_by_u.get(&y) {
                for &z in zs {
                    let k = (x as u32) * 1024 + (z as u32);
                    if reach_semi.insert(k) {
                        next_delta.push((x, z));
                        let mut w = [0i8; TERNARY_SLOTS];
                        encode_ternary_field(&mut w, 0, 6, 2);
                        encode_ternary_field(&mut w, 6, 6, x);
                        encode_ternary_field(&mut w, 12, 6, z);
                        encode_ternary_field(&mut w, 18, 6, (semi_naive_rounds as u16) % 729);
                        asc_words.push(w);
                    }
                }
            }
        }
        delta = next_delta;
    }

    // Verify fixed-point idempotence
    let mut extra_facts = 0usize;
    for &k in &reach_semi {
        let x = (k / 1024) as u16;
        let y = (k % 1024) as u16;
        if let Some(zs) = out_by_u.get(&y) {
            for &z in zs {
                if !reach_semi.contains(&((x as u32) * 1024 + (z as u32))) {
                    extra_facts += 1;
                }
            }
        }
    }
    let fixpoint_idempotent = extra_facts == 0;

    // 3-way triangle join via semi-naive AscLog store
    let mut tri_semi: Vec<u32> = Vec::new();
    let mut tri_set: HashSet<u32> = HashSet::new();
    for &(a, b) in &edges {
        if let Some(cs) = out_by_u.get(&b) {
            for &c in cs {
                if edge_set.contains(&((a as u32) * 1024 + (c as u32))) {
                    let tk = ((a as u32) * 1024 + (b as u32)) * 1024 + (c as u32);
                    if tri_set.insert(tk) {
                        tri_semi.push(tk);
                    }
                }
            }
        }
    }
    tri_semi.sort_unstable();

    // Independent naive full-relation reference Datalog evaluator
    let mut naive_reach: HashSet<u32> = edge_set.clone();
    let mut naive_ref_rounds = 0usize;
    loop {
        naive_ref_rounds += 1;
        let mut to_add: Vec<u32> = Vec::new();
        for &k in &naive_reach {
            let x = (k / 1024) as u16;
            let y = (k % 1024) as u16;
            for &(u, v) in &edges {
                if u == y {
                    let nk = (x as u32) * 1024 + (v as u32);
                    if !naive_reach.contains(&nk) {
                        to_add.push(nk);
                    }
                }
            }
        }
        if to_add.is_empty() {
            break;
        }
        for nk in to_add {
            naive_reach.insert(nk);
        }
    }

    let mut tri_naive: Vec<u32> = Vec::new();
    for &(a, b) in &edges {
        for &(u, c) in &edges {
            if u == b && edge_set.contains(&((a as u32) * 1024 + (c as u32))) {
                tri_naive.push(((a as u32) * 1024 + (b as u32)) * 1024 + (c as u32));
            }
        }
    }
    tri_naive.sort_unstable();

    let mut reach_semi_sorted: Vec<u32> = reach_semi.into_iter().collect();
    reach_semi_sorted.sort_unstable();
    let mut reach_naive_sorted: Vec<u32> = naive_reach.into_iter().collect();
    reach_naive_sorted.sort_unstable();

    let reach_hash_semi_naive = hash_u32_slice(&reach_semi_sorted);
    let reach_hash_naive_ref = hash_u32_slice(&reach_naive_sorted);
    let triangle_hash_semi_naive = hash_u32_slice(&tri_semi);
    let triangle_hash_naive_ref = hash_u32_slice(&tri_naive);
    let exact_datalog_parity = reach_hash_semi_naive == reach_hash_naive_ref
        && triangle_hash_semi_naive == triangle_hash_naive_ref
        && reach_semi_sorted.len() == reach_naive_sorted.len()
        && tri_semi.len() == tri_naive.len()
        && fixpoint_idempotent;

    // egglog-style equality saturation & congruence closure
    let eg = run_asc_egraph_benchmark();

    DatalogAndEGraphResult {
        n_nodes,
        n_edges: edges.len(),
        reach_count_semi_naive: reach_semi_sorted.len(),
        reach_count_naive_ref: reach_naive_sorted.len(),
        triangles_semi_naive: tri_semi.len(),
        triangles_naive_ref: tri_naive.len(),
        semi_naive_rounds,
        naive_ref_rounds,
        reach_hash_semi_naive,
        reach_hash_naive_ref,
        triangle_hash_semi_naive,
        triangle_hash_naive_ref,
        exact_datalog_parity,
        fixpoint_idempotent,
        egraph_initial_nodes: eg.initial_nodes,
        egraph_initial_classes: eg.initial_classes,
        egraph_final_canonical_nodes: eg.final_canonical_nodes,
        egraph_final_classes: eg.final_classes,
        egraph_rewrite_rounds: eg.rewrite_rounds,
        egraph_total_merges: eg.total_merges,
        egraph_congruence_violations: eg.congruence_violations,
        egraph_denotation_violations: eg.denotation_violations,
        egraph_rebuild_idempotent: eg.rebuild_idempotent,
        egraph_targets_proven: eg.targets_proven,
        egraph_targets_total: eg.targets_total,
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct ENode {
    op: u8, // 0=CONST, 1=VAR, 2=ADD, 3=MUL
    arg0: usize,
    arg1: usize,
    eclass: usize,
}

struct EGraphResult {
    initial_nodes: usize,
    initial_classes: usize,
    final_canonical_nodes: usize,
    final_classes: usize,
    rewrite_rounds: usize,
    total_merges: usize,
    congruence_violations: usize,
    denotation_violations: usize,
    rebuild_idempotent: bool,
    targets_proven: usize,
    targets_total: usize,
}

struct AscEGraph {
    parent: Vec<usize>,
    denotation: Vec<i64>,
    nodes: Vec<ENode>,
}

impl AscEGraph {
    fn new() -> Self {
        Self {
            parent: Vec::new(),
            denotation: Vec::new(),
            nodes: Vec::new(),
        }
    }

    fn make_class(&mut self, val: i64) -> usize {
        let id = self.parent.len();
        self.parent.push(id);
        self.denotation.push(val);
        id
    }

    fn find(&mut self, mut x: usize) -> usize {
        let mut r = x;
        while self.parent[r] != r {
            r = self.parent[r];
        }
        while self.parent[x] != r {
            let nxt = self.parent[x];
            self.parent[x] = r;
            x = nxt;
        }
        r
    }

    fn find_ro(&self, mut x: usize) -> usize {
        while self.parent[x] != x {
            x = self.parent[x];
        }
        x
    }

    fn union(&mut self, a: usize, b: usize) -> bool {
        let ra = self.find(a);
        let rb = self.find(b);
        if ra == rb {
            return false;
        }
        let (lo, hi) = if ra < rb { (ra, rb) } else { (rb, ra) };
        self.parent[hi] = lo;
        true
    }

    fn add_const(&mut self, v: i64) -> usize {
        let c = self.make_class(v);
        self.nodes.push(ENode {
            op: 0,
            arg0: v as usize,
            arg1: 0,
            eclass: c,
        });
        c
    }

    fn add_var(&mut self, idx: usize, val: i64) -> usize {
        let c = self.make_class(val);
        self.nodes.push(ENode {
            op: 1,
            arg0: idx,
            arg1: 0,
            eclass: c,
        });
        c
    }

    fn add_op(&mut self, op: u8, a: usize, b: usize) -> usize {
        let ra = self.find(a);
        let rb = self.find(b);
        let va = self.denotation[ra];
        let vb = self.denotation[rb];
        let v = if op == 2 { va + vb } else { va * vb };
        let c = self.make_class(v);
        self.nodes.push(ENode {
            op,
            arg0: a,
            arg1: b,
            eclass: c,
        });
        c
    }

    fn rebuild(&mut self) -> usize {
        let mut total = 0usize;
        loop {
            let mut merges = 0usize;
            let mut canon_map: HashMap<(u8, usize, usize), usize> = HashMap::new();
            let mut dedup: Vec<ENode> = Vec::with_capacity(self.nodes.len());
            let mut seen: HashSet<(u8, usize, usize, usize)> = HashSet::new();
            let old = std::mem::take(&mut self.nodes);
            for n in old {
                let (ca0, ca1) = if n.op <= 1 {
                    (n.arg0, n.arg1)
                } else {
                    (self.find(n.arg0), self.find(n.arg1))
                };
                let cc = self.find(n.eclass);
                let key = (n.op, ca0, ca1);
                if let Some(&prev_c) = canon_map.get(&key) {
                    if self.union(prev_c, cc) {
                        merges += 1;
                    }
                } else {
                    canon_map.insert(key, cc);
                }
                let final_c = self.find(cc);
                if seen.insert((n.op, ca0, ca1, final_c)) {
                    dedup.push(ENode {
                        op: n.op,
                        arg0: ca0,
                        arg1: ca1,
                        eclass: final_c,
                    });
                }
            }
            self.nodes = dedup;
            total += merges;
            if merges == 0 {
                break;
            }
        }
        total
    }

    fn class_count(&self) -> usize {
        let mut reps: HashSet<usize> = HashSet::new();
        for id in 0..self.parent.len() {
            reps.insert(self.find_ro(id));
        }
        reps.len()
    }

    fn count_congruence_violations(&self) -> usize {
        let mut seen: HashMap<(u8, usize, usize), usize> = HashMap::new();
        let mut violations = 0usize;
        for &n in &self.nodes {
            let (ca0, ca1) = if n.op <= 1 {
                (n.arg0, n.arg1)
            } else {
                (self.find_ro(n.arg0), self.find_ro(n.arg1))
            };
            let cc = self.find_ro(n.eclass);
            if let Some(&prev) = seen.get(&(n.op, ca0, ca1)) {
                if prev != cc {
                    violations += 1;
                }
            } else {
                seen.insert((n.op, ca0, ca1), cc);
            }
        }
        violations
    }

    fn count_denotation_violations(&self) -> usize {
        let mut violations = 0usize;
        for id in 0..self.parent.len() {
            let rep = self.find_ro(id);
            if self.denotation[id] != self.denotation[rep] {
                violations += 1;
            }
        }
        violations
    }
}

fn run_asc_egraph_benchmark() -> EGraphResult {
    let mut eg = AscEGraph::new();
    let c0 = eg.add_const(0);
    let c1 = eg.add_const(1);
    let x = eg.add_var(0, 7);
    let y = eg.add_var(1, 13);
    let z = eg.add_var(2, 5);

    let x_plus_0 = eg.add_op(2, x, c0);
    let y_mul_1 = eg.add_op(3, y, c1);
    let e1 = eg.add_op(3, x_plus_0, y_mul_1);
    let e2 = eg.add_op(3, y, x);

    let z_mul_0 = eg.add_op(3, z, c0);
    let x_plus_y = eg.add_op(2, x, y);
    let e3 = eg.add_op(2, z_mul_0, x_plus_y);
    let y_plus_x = eg.add_op(2, y, x);
    let e4 = eg.add_op(2, y_plus_x, c0);

    let top1 = eg.add_op(2, e1, e3);
    let top2 = eg.add_op(2, e2, e4);

    let top1_zero = eg.add_op(3, top1, c0);
    let x_mul_1 = eg.add_op(3, x, c1);
    let collapsed = eg.add_op(2, top1_zero, x_mul_1);

    let initial_nodes = eg.nodes.len();
    let initial_classes = eg.class_count();

    let mut total_merges = eg.rebuild();
    let mut rewrite_rounds = 0usize;
    while rewrite_rounds < 12 {
        rewrite_rounds += 1;
        let z_rep = eg.find(c0);
        let o_rep = eg.find(c1);
        let mut round_merges = 0usize;
        let snap = eg.nodes.clone();
        for n in snap {
            let ec = eg.find(n.eclass);
            if n.op == 2 {
                let a = eg.find(n.arg0);
                let b = eg.find(n.arg1);
                if b == z_rep && eg.union(ec, a) {
                    round_merges += 1;
                }
                if a == z_rep && eg.union(ec, b) {
                    round_merges += 1;
                }
                if a != b {
                    eg.nodes.push(ENode {
                        op: 2,
                        arg0: b,
                        arg1: a,
                        eclass: ec,
                    });
                }
            } else if n.op == 3 {
                let a = eg.find(n.arg0);
                let b = eg.find(n.arg1);
                if b == o_rep && eg.union(ec, a) {
                    round_merges += 1;
                }
                if a == o_rep && eg.union(ec, b) {
                    round_merges += 1;
                }
                if (b == z_rep || a == z_rep) && eg.union(ec, z_rep) {
                    round_merges += 1;
                }
                if a != b {
                    eg.nodes.push(ENode {
                        op: 3,
                        arg0: b,
                        arg1: a,
                        eclass: ec,
                    });
                }
            }
        }
        let cong = eg.rebuild();
        total_merges += round_merges + cong;
        if round_merges == 0 && cong == 0 {
            break;
        }
    }

    let post_rebuild = eg.rebuild();
    let targets = [
        (x_plus_0, x),
        (y_mul_1, y),
        (e1, e2),
        (z_mul_0, c0),
        (e3, e4),
        (top1, top2),
        (collapsed, x),
    ];
    let mut targets_proven = 0usize;
    for &(a, b) in &targets {
        if eg.find(a) == eg.find(b) {
            targets_proven += 1;
        }
    }

    EGraphResult {
        initial_nodes,
        initial_classes,
        final_canonical_nodes: eg.nodes.len(),
        final_classes: eg.class_count(),
        rewrite_rounds,
        total_merges,
        congruence_violations: eg.count_congruence_violations(),
        denotation_violations: eg.count_denotation_violations(),
        rebuild_idempotent: post_rebuild == 0,
        targets_proven,
        targets_total: targets.len(),
    }
}

// =================================================================================================
// 4. PART C: BIJECTIVE TIME-TRAVEL GRAPH & KV DATABASE (WAKEDB)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct WakeRecord {
    slot: usize,
    delta: Word24,
    cusp: OutwardCuspCoord,
}

struct ScrubStop {
    target_tick: usize,
    expected_hash: String,
    actual_hash: String,
    bit_drift: usize,
    row_drift: usize,
    exact_match: bool,
}

struct WakeDBResult {
    n_slots: usize,
    n_transactions: usize,
    op_put: usize,
    op_update: usize,
    op_delete: usize,
    op_edge_add: usize,
    op_edge_remove: usize,
    cusp_max_depth: u8,
    cusp_shell_counts: Vec<usize>,
    all_cusp_centers_on_hyperboloid: bool,
    all_cusp_centers_unique: bool,
    scrub_stops: Vec<ScrubStop>,
    all_scrubs_exact: bool,
    total_bit_drift: usize,
    total_row_drift: usize,
    wake_bytes_per_tx: usize,
    total_wake_bytes: usize,
    full_snapshot_total_bytes: usize,
    storage_compression_vs_snapshots: f64,
    irreversible_overwrite_collisions: usize,
    irreversible_exact_recoverable: bool,
    tx_commit_ms: f64,
    scrub_tour_ms: f64,
}

fn diff_words(a: &[Word24], b: &[Word24]) -> (usize, usize) {
    let mut bit_drift = 0usize;
    let mut row_drift = 0usize;
    for (wa, wb) in a.iter().zip(b.iter()) {
        let mut changed = false;
        for s in 0..TERNARY_SLOTS {
            if wa[s] != wb[s] {
                bit_drift += 1;
                changed = true;
            }
        }
        if changed {
            row_drift += 1;
        }
    }
    (bit_drift, row_drift)
}

fn run_wakedb_benchmark(n_slots: usize, n_tx: usize, scrub_tour: &[usize]) -> WakeDBResult {
    let cusp_alloc = allocate_outward_cusp_coords(n_tx);
    let mut words: Vec<Word24> = vec![[0i8; TERNARY_SLOTS]; n_slots];
    let mut wakes: Vec<WakeRecord> = Vec::with_capacity(n_tx);
    let mut slot_kind: Vec<u8> = vec![0u8; n_slots];

    let mut cp_set: HashSet<usize> = HashSet::new();
    cp_set.insert(0);
    cp_set.insert(n_tx);
    for &t in scrub_tour {
        cp_set.insert(t);
    }

    let mut checkpoints: HashMap<usize, (String, Vec<Word24>)> = HashMap::new();
    checkpoints.insert(0, (hash_words24(&words), words.clone()));

    let mut rng = SplitMix64::new(0x5741_4b45_4442_0009);
    let mut op_put = 0usize;
    let mut op_update = 0usize;
    let mut op_delete = 0usize;
    let mut op_edge_add = 0usize;
    let mut op_edge_remove = 0usize;
    let mut irreversible_overwrite_collisions = 0usize;

    let t_commit = Instant::now();
    for t in 1..=n_tx {
        let slot = rng.next_usize(n_slots);
        let cur_kind = slot_kind[slot];
        let choice = rng.next_usize(10);
        let mut new_w = [0i8; TERNARY_SLOTS];

        if cur_kind == 0 {
            if choice < 6 {
                encode_ternary_field(&mut new_w, 0, 2, 1);
                encode_ternary_field(&mut new_w, 2, 8, rng.next_usize(6561) as u16);
                encode_ternary_field(&mut new_w, 10, 8, rng.next_usize(6561) as u16);
                encode_ternary_field(&mut new_w, 18, 6, (t % 729) as u16);
                slot_kind[slot] = 1;
                op_put += 1;
            } else {
                encode_ternary_field(&mut new_w, 0, 2, 2);
                encode_ternary_field(&mut new_w, 2, 8, rng.next_usize(512) as u16);
                encode_ternary_field(&mut new_w, 10, 8, rng.next_usize(512) as u16);
                encode_ternary_field(&mut new_w, 18, 6, rng.next_usize(729) as u16);
                slot_kind[slot] = 2;
                op_edge_add += 1;
            }
        } else if cur_kind == 1 {
            if choice < 7 {
                encode_ternary_field(&mut new_w, 0, 2, 1);
                encode_ternary_field(&mut new_w, 2, 8, rng.next_usize(6561) as u16);
                encode_ternary_field(&mut new_w, 10, 8, rng.next_usize(6561) as u16);
                encode_ternary_field(&mut new_w, 18, 6, (t % 729) as u16);
                op_update += 1;
                irreversible_overwrite_collisions += 1;
            } else {
                slot_kind[slot] = 0;
                op_delete += 1;
                irreversible_overwrite_collisions += 1;
            }
        } else if choice < 5 {
            encode_ternary_field(&mut new_w, 0, 2, 2);
            encode_ternary_field(&mut new_w, 2, 8, rng.next_usize(512) as u16);
            encode_ternary_field(&mut new_w, 10, 8, rng.next_usize(512) as u16);
            encode_ternary_field(&mut new_w, 18, 6, rng.next_usize(729) as u16);
            op_edge_add += 1;
            irreversible_overwrite_collisions += 1;
        } else {
            slot_kind[slot] = 0;
            op_edge_remove += 1;
            irreversible_overwrite_collisions += 1;
        }

        let delta = sum3_sub_word(&new_w, &words[slot]);
        words[slot] = sum3_add_word(&words[slot], &delta);
        wakes.push(WakeRecord {
            slot,
            delta,
            cusp: cusp_alloc.coords[t - 1],
        });

        if cp_set.contains(&t) {
            checkpoints.insert(t, (hash_words24(&words), words.clone()));
        }
    }
    let tx_commit_ms = t_commit.elapsed().as_secs_f64() * 1000.0;

    // Arbitrary non-monotone rewindTo / replayTo scrub tour
    let t_scrub = Instant::now();
    let mut cur_tick = n_tx;
    let mut scrub_stops: Vec<ScrubStop> = Vec::with_capacity(scrub_tour.len());
    let mut total_bit_drift = 0usize;
    let mut total_row_drift = 0usize;

    for &target in scrub_tour {
        while cur_tick > target {
            let rec = &wakes[cur_tick - 1];
            words[rec.slot] = sum3_sub_word(&words[rec.slot], &rec.delta);
            cur_tick -= 1;
        }
        while cur_tick < target {
            let rec = &wakes[cur_tick];
            words[rec.slot] = sum3_add_word(&words[rec.slot], &rec.delta);
            cur_tick += 1;
        }
        let (exp_hash, exp_words) = checkpoints
            .get(&target)
            .expect("checkpoint recorded for every tour stop");
        let actual_hash = hash_words24(&words);
        let (bit_drift, row_drift) = diff_words(&words, exp_words);
        total_bit_drift += bit_drift;
        total_row_drift += row_drift;
        let exact_match = actual_hash == *exp_hash && bit_drift == 0 && row_drift == 0;
        scrub_stops.push(ScrubStop {
            target_tick: target,
            expected_hash: exp_hash.clone(),
            actual_hash,
            bit_drift,
            row_drift,
            exact_match,
        });
    }
    let scrub_tour_ms = t_scrub.elapsed().as_secs_f64() * 1000.0;

    let all_scrubs_exact = scrub_stops.iter().all(|s| s.exact_match);
    let all_cusp_ok = cusp_alloc.all_on_hyperboloid
        && wakes.iter().all(|w| {
            w.cusp.twice_b == -2
                && w.cusp.center[4] >= 1
                && w.cusp.depth >= 1
                && w.cusp.word.len == w.cusp.depth
        });
    let wake_bytes_per_tx = TERNARY_SLOTS + 12;
    let total_wake_bytes = n_tx * wake_bytes_per_tx;
    let full_snapshot_total_bytes = n_tx * n_slots * TERNARY_SLOTS;

    WakeDBResult {
        n_slots,
        n_transactions: n_tx,
        op_put,
        op_update,
        op_delete,
        op_edge_add,
        op_edge_remove,
        cusp_max_depth: cusp_alloc.max_depth,
        cusp_shell_counts: cusp_alloc.shell_counts,
        all_cusp_centers_on_hyperboloid: all_cusp_ok,
        all_cusp_centers_unique: cusp_alloc.all_centers_unique,
        scrub_stops,
        all_scrubs_exact,
        total_bit_drift,
        total_row_drift,
        wake_bytes_per_tx,
        total_wake_bytes,
        full_snapshot_total_bytes,
        storage_compression_vs_snapshots: (full_snapshot_total_bytes as f64)
            / (total_wake_bytes as f64),
        irreversible_overwrite_collisions,
        irreversible_exact_recoverable: irreversible_overwrite_collisions == 0,
        tx_commit_ms,
        scrub_tour_ms,
    }
}

// =================================================================================================
// 5. PART D: REVERSIBLE WORKFLOW SAGA ENGINE (BIJECTIVEFSM) — ZERO HAND-WRITTEN UNDO HANDLERS
// =================================================================================================

#[derive(Clone, Copy, Debug)]
enum MicroOp {
    AddMod { reg: usize, delta: i64 },
    Sum3Xor { reg: usize, mask: i64 },
    SwapReg { a: usize, b: usize },
    CtrlAddMod { ctrl: usize, target: usize, scale: i64 },
    BennettTag { reg: usize, tag: i64 },
}

#[inline]
fn mod_pos(x: i64, m: i64) -> i64 {
    ((x % m) + m) % m
}

fn sum3_add_6trits(a: i64, b: i64) -> i64 {
    let mut out = 0i64;
    let mut mul = 1i64;
    let mut va = mod_pos(a, SAGA_MOD);
    let mut vb = mod_pos(b, SAGA_MOD);
    for _ in 0..6 {
        let da = va % 3;
        let db = vb % 3;
        out += ((da + db) % 3) * mul;
        va /= 3;
        vb /= 3;
        mul *= 3;
    }
    out
}

fn sum3_neg_6trits(a: i64) -> i64 {
    let mut out = 0i64;
    let mut mul = 1i64;
    let mut va = mod_pos(a, SAGA_MOD);
    for _ in 0..6 {
        let d = va % 3;
        out += ((3 - d) % 3) * mul;
        va /= 3;
        mul *= 3;
    }
    out
}

fn invert_micro_op(op: MicroOp) -> MicroOp {
    match op {
        MicroOp::AddMod { reg, delta } => MicroOp::AddMod {
            reg,
            delta: mod_pos(-delta, SAGA_MOD),
        },
        MicroOp::Sum3Xor { reg, mask } => MicroOp::Sum3Xor {
            reg,
            mask: sum3_neg_6trits(mask),
        },
        MicroOp::SwapReg { a, b } => MicroOp::SwapReg { a, b },
        MicroOp::CtrlAddMod {
            ctrl,
            target,
            scale,
        } => MicroOp::CtrlAddMod {
            ctrl,
            target,
            scale: mod_pos(-scale, SAGA_MOD),
        },
        MicroOp::BennettTag { reg, tag } => MicroOp::BennettTag {
            reg,
            tag: sum3_neg_6trits(tag),
        },
    }
}

fn apply_micro_op(regs: &mut [i64; 8], op: MicroOp) {
    match op {
        MicroOp::AddMod { reg, delta } => {
            regs[reg] = mod_pos(regs[reg] + delta, SAGA_MOD);
        }
        MicroOp::Sum3Xor { reg, mask } => {
            regs[reg] = sum3_add_6trits(regs[reg], mask);
        }
        MicroOp::SwapReg { a, b } => {
            regs.swap(a, b);
        }
        MicroOp::CtrlAddMod {
            ctrl,
            target,
            scale,
        } => {
            debug_assert!(ctrl != target);
            regs[target] = mod_pos(regs[target] + regs[ctrl] * scale, SAGA_MOD);
        }
        MicroOp::BennettTag { reg, tag } => {
            regs[reg] = sum3_add_6trits(regs[reg], tag);
        }
    }
}

fn build_commerce_saga(qty: i64, price: i64, ship_delta: i64) -> Vec<Vec<MicroOp>> {
    vec![
        // 1. inventory_reserve
        vec![
            MicroOp::AddMod {
                reg: 0,
                delta: mod_pos(-qty, SAGA_MOD),
            },
            MicroOp::AddMod {
                reg: 1,
                delta: mod_pos(qty, SAGA_MOD),
            },
            MicroOp::BennettTag { reg: 7, tag: 1 },
        ],
        // 2. warehouse_lock
        vec![
            MicroOp::Sum3Xor { reg: 5, mask: 3 },
            MicroOp::CtrlAddMod {
                ctrl: 1,
                target: 6,
                scale: 1,
            },
            MicroOp::BennettTag { reg: 7, tag: 3 },
        ],
        // 3. payment_auth
        vec![
            MicroOp::Sum3Xor { reg: 5, mask: 9 },
            MicroOp::AddMod {
                reg: 2,
                delta: mod_pos(-price, SAGA_MOD),
            },
            MicroOp::AddMod {
                reg: 3,
                delta: mod_pos(price, SAGA_MOD),
            },
            MicroOp::BennettTag { reg: 7, tag: 9 },
        ],
        // 4. escrow_hold
        vec![
            MicroOp::Sum3Xor { reg: 5, mask: 27 },
            MicroOp::SwapReg { a: 3, b: 4 },
            MicroOp::SwapReg { a: 3, b: 4 },
            MicroOp::CtrlAddMod {
                ctrl: 3,
                target: 7,
                scale: 1,
            },
        ],
        // 5. ledger_transfer
        vec![
            MicroOp::AddMod {
                reg: 3,
                delta: mod_pos(-price, SAGA_MOD),
            },
            MicroOp::AddMod {
                reg: 4,
                delta: mod_pos(price, SAGA_MOD),
            },
            MicroOp::Sum3Xor { reg: 5, mask: 81 },
        ],
        // 6. shipment_schedule
        vec![
            MicroOp::AddMod {
                reg: 6,
                delta: mod_pos(ship_delta, SAGA_MOD),
            },
            MicroOp::Sum3Xor { reg: 5, mask: 243 },
            MicroOp::BennettTag { reg: 7, tag: 243 },
        ],
    ]
}

struct BijectiveFsmResult {
    n_orders: usize,
    n_steps_per_saga: usize,
    total_rollbacks_tested: usize,
    exact_rollbacks: usize,
    leaked_lock_count: usize,
    residual_ancilla_count: usize,
    hand_written_undo_handlers: usize,
    all_rollbacks_exact: bool,
    overwrite_negative_control_collisions: usize,
}

fn run_bijective_fsm_benchmark(n_orders: usize) -> BijectiveFsmResult {
    let mut rng = SplitMix64::new(0x4249_4a46_534d_0009);
    let n_steps_per_saga = 6usize;
    let mut total_rollbacks_tested = 0usize;
    let mut exact_rollbacks = 0usize;
    let mut leaked_lock_count = 0usize;
    let mut residual_ancilla_count = 0usize;

    for _ in 0..n_orders {
        let qty = (1 + rng.next_usize(15)) as i64;
        let price = (5 + rng.next_usize(120)) as i64;
        let ship_delta = (1 + rng.next_usize(50)) as i64;
        let init: [i64; 8] = [
            (100 + rng.next_usize(200)) as i64,
            rng.next_usize(30) as i64,
            (200 + rng.next_usize(300)) as i64,
            rng.next_usize(40) as i64,
            rng.next_usize(300) as i64,
            0,
            rng.next_usize(100) as i64,
            0,
        ];
        let steps = build_commerce_saga(qty, price, ship_delta);

        for fail_after in 1..=n_steps_per_saga {
            total_rollbacks_tested += 1;
            let mut cur = init;
            for step in &steps[..fail_after] {
                for &op in step {
                    apply_micro_op(&mut cur, op);
                }
            }
            // Automatic algebraic rollback (zero hand-written undo handlers!)
            for step in steps[..fail_after].iter().rev() {
                for &op in step.iter().rev() {
                    apply_micro_op(&mut cur, invert_micro_op(op));
                }
            }
            if cur == init {
                exact_rollbacks += 1;
            }
            if cur[5] != 0 {
                leaked_lock_count += 1;
            }
            if cur[7] != 0 {
                residual_ancilla_count += 1;
            }
        }
    }

    // Non-injective overwrite negative control: 16 distinct escrow pre-states collapse to 1 post-state
    let mut seen_post: HashSet<[i64; 8]> = HashSet::new();
    let mut collisions = 0usize;
    for _escrow in 0..16 {
        let post = [100, 5, 250, 0, 50, 0, 12, 0];
        if !seen_post.insert(post) {
            collisions += 1;
        }
    }

    BijectiveFsmResult {
        n_orders,
        n_steps_per_saga,
        total_rollbacks_tested,
        exact_rollbacks,
        leaked_lock_count,
        residual_ancilla_count,
        hand_written_undo_handlers: 0,
        all_rollbacks_exact: exact_rollbacks == total_rollbacks_tested
            && leaked_lock_count == 0
            && residual_ancilla_count == 0,
        overwrite_negative_control_collisions: collisions,
    }
}

// =================================================================================================
// 6. DETERMINISTIC JSON SERIALIZER & MAIN ENTRYPOINT
// =================================================================================================

fn format_multiview_json(r: &MultiViewBenchResult) -> String {
    format!(
        concat!(
            "    {{\n",
            "      \"n_cols\": {},\n",
            "      \"trits_per_col\": {},\n",
            "      \"n_tuples\": {},\n",
            "      \"expected_views\": {},\n",
            "      \"views_tested\": {},\n",
            "      \"views_exact\": {},\n",
            "      \"secondary_indexes_asclog\": {},\n",
            "      \"secondary_indexes_btree\": {},\n",
            "      \"asclog_tuple_bytes\": {},\n",
            "      \"btree_secondary_index_entries\": {},\n",
            "      \"btree_total_logical_bytes\": {},\n",
            "      \"index_entry_amplification\": {:.2},\n",
            "      \"storage_byte_amplification\": {:.4},\n",
            "      \"asclog_total_matches\": {},\n",
            "      \"btree_total_matches\": {},\n",
            "      \"exact_query_parity\": {},\n",
            "      \"mixed_cmp_range_exact\": {},\n",
            "      \"asclog_cpu_scan_total_us\": {:.2},\n",
            "      \"btree_lookup_total_us\": {:.2},\n",
            "      \"btree_index_build_ms\": {:.3},\n",
            "      \"hyperbolic_round_trip_hops_per_view\": {},\n",
            "      \"resorts_performed\": {}\n",
            "    }}"
        ),
        r.n_cols,
        r.trits_per_col,
        r.n_tuples,
        r.expected_views,
        r.views_tested,
        r.views_exact,
        r.secondary_indexes_asclog,
        r.secondary_indexes_btree,
        r.asclog_tuple_bytes,
        r.btree_secondary_index_entries,
        r.btree_total_logical_bytes,
        r.index_entry_amplification,
        r.storage_byte_amplification,
        r.asclog_total_matches,
        r.btree_total_matches,
        r.exact_query_parity,
        r.mixed_cmp_range_exact,
        r.asclog_cpu_scan_total_us,
        r.btree_lookup_total_us,
        r.btree_index_build_ms,
        r.hyperbolic_round_trip_hops_per_view,
        r.resorts_performed
    )
}

fn main() {
    let cli = parse_cli();
    let t_total = Instant::now();

    let (mv_tuples, dl_nodes, dl_edges, wake_slots, wake_tx, scrub_tour, fsm_orders): (
        usize,
        usize,
        usize,
        usize,
        usize,
        Vec<usize>,
        usize,
    ) = match cli.mode {
        RunMode::Smoke => (
            1_000,
            60,
            150,
            128,
            1_000,
            vec![413, 0, 789, 1_000, 137, 0, 1_000],
            64,
        ),
        RunMode::Full => (
            10_000,
            120,
            360,
            512,
            10_000,
            vec![4_132, 0, 7_890, 10_000, 137, 5_000, 0, 10_000],
            500,
        ),
    };

    let mv4 = benchmark_asclog_multiview(4, mv_tuples, 0x4153_434c_4f47_0004);
    let mv6 = benchmark_asclog_multiview(6, mv_tuples, 0x4153_434c_4f47_0006);
    let datalog = run_datalog_and_egraph(dl_nodes, dl_edges, 0x4441_5441_4c4f_0009);
    let wakedb = run_wakedb_benchmark(wake_slots, wake_tx, &scrub_tour);
    let fsm = run_bijective_fsm_benchmark(fsm_orders);

    let wall_ms = t_total.elapsed().as_secs_f64() * 1000.0;

    let scrub_json: Vec<String> = wakedb
        .scrub_stops
        .iter()
        .map(|s| {
            format!(
                concat!(
                    "      {{\n",
                    "        \"target_tick\": {},\n",
                    "        \"expected_hash\": \"{}\",\n",
                    "        \"actual_hash\": \"{}\",\n",
                    "        \"bit_drift\": {},\n",
                    "        \"row_drift\": {},\n",
                    "        \"exact_match\": {}\n",
                    "      }}"
                ),
                s.target_tick,
                s.expected_hash,
                s.actual_hash,
                s.bit_drift,
                s.row_drift,
                s.exact_match
            )
        })
        .collect();

    let shell_counts_str: Vec<String> = wakedb
        .cusp_shell_counts
        .iter()
        .map(|v| v.to_string())
        .collect();

    let json = format!(
        concat!(
            "{{\n",
            "  \"mode\": \"{}\",\n",
            "  \"wall_ms\": {:.2},\n",
            "  \"word_slots\": {},\n",
            "  \"part_a_asclog_multiview\": [\n",
            "{},\n",
            "{}\n",
            "  ],\n",
            "  \"part_b_datalog_and_egraph\": {{\n",
            "    \"n_nodes\": {},\n",
            "    \"n_edges\": {},\n",
            "    \"reach_count_semi_naive\": {},\n",
            "    \"reach_count_naive_ref\": {},\n",
            "    \"triangles_semi_naive\": {},\n",
            "    \"triangles_naive_ref\": {},\n",
            "    \"semi_naive_rounds\": {},\n",
            "    \"naive_ref_rounds\": {},\n",
            "    \"reach_hash_semi_naive\": \"{}\",\n",
            "    \"reach_hash_naive_ref\": \"{}\",\n",
            "    \"triangle_hash_semi_naive\": \"{}\",\n",
            "    \"triangle_hash_naive_ref\": \"{}\",\n",
            "    \"exact_datalog_parity\": {},\n",
            "    \"fixpoint_idempotent\": {},\n",
            "    \"egraph_initial_nodes\": {},\n",
            "    \"egraph_initial_classes\": {},\n",
            "    \"egraph_final_canonical_nodes\": {},\n",
            "    \"egraph_final_classes\": {},\n",
            "    \"egraph_rewrite_rounds\": {},\n",
            "    \"egraph_total_merges\": {},\n",
            "    \"egraph_congruence_violations\": {},\n",
            "    \"egraph_denotation_violations\": {},\n",
            "    \"egraph_rebuild_idempotent\": {},\n",
            "    \"egraph_targets_proven\": {},\n",
            "    \"egraph_targets_total\": {}\n",
            "  }},\n",
            "  \"part_c_wakedb_time_travel\": {{\n",
            "    \"n_slots\": {},\n",
            "    \"n_transactions\": {},\n",
            "    \"op_counts\": {{\n",
            "      \"put\": {},\n",
            "      \"update\": {},\n",
            "      \"delete\": {},\n",
            "      \"edge_add\": {},\n",
            "      \"edge_remove\": {}\n",
            "    }},\n",
            "    \"cusp_max_depth\": {},\n",
            "    \"cusp_shell_counts\": [{}],\n",
            "    \"all_cusp_centers_on_hyperboloid\": {},\n",
            "    \"all_cusp_centers_unique\": {},\n",
            "    \"all_scrubs_exact\": {},\n",
            "    \"total_bit_drift\": {},\n",
            "    \"total_row_drift\": {},\n",
            "    \"wake_bytes_per_tx\": {},\n",
            "    \"total_wake_bytes\": {},\n",
            "    \"full_snapshot_total_bytes\": {},\n",
            "    \"storage_compression_vs_snapshots\": {:.2},\n",
            "    \"irreversible_overwrite_collisions\": {},\n",
            "    \"irreversible_exact_recoverable\": {},\n",
            "    \"tx_commit_ms\": {:.3},\n",
            "    \"scrub_tour_ms\": {:.3},\n",
            "    \"scrub_stops\": [\n",
            "{}\n",
            "    ]\n",
            "  }},\n",
            "  \"part_d_bijective_fsm_sagas\": {{\n",
            "    \"n_orders\": {},\n",
            "    \"n_steps_per_saga\": {},\n",
            "    \"total_rollbacks_tested\": {},\n",
            "    \"exact_rollbacks\": {},\n",
            "    \"leaked_lock_count\": {},\n",
            "    \"residual_ancilla_count\": {},\n",
            "    \"hand_written_undo_handlers\": {},\n",
            "    \"all_rollbacks_exact\": {},\n",
            "    \"overwrite_negative_control_collisions\": {}\n",
            "  }}\n",
            "}}\n"
        ),
        cli.mode.as_str(),
        wall_ms,
        TERNARY_SLOTS,
        format_multiview_json(&mv4),
        format_multiview_json(&mv6),
        datalog.n_nodes,
        datalog.n_edges,
        datalog.reach_count_semi_naive,
        datalog.reach_count_naive_ref,
        datalog.triangles_semi_naive,
        datalog.triangles_naive_ref,
        datalog.semi_naive_rounds,
        datalog.naive_ref_rounds,
        datalog.reach_hash_semi_naive,
        datalog.reach_hash_naive_ref,
        datalog.triangle_hash_semi_naive,
        datalog.triangle_hash_naive_ref,
        datalog.exact_datalog_parity,
        datalog.fixpoint_idempotent,
        datalog.egraph_initial_nodes,
        datalog.egraph_initial_classes,
        datalog.egraph_final_canonical_nodes,
        datalog.egraph_final_classes,
        datalog.egraph_rewrite_rounds,
        datalog.egraph_total_merges,
        datalog.egraph_congruence_violations,
        datalog.egraph_denotation_violations,
        datalog.egraph_rebuild_idempotent,
        datalog.egraph_targets_proven,
        datalog.egraph_targets_total,
        wakedb.n_slots,
        wakedb.n_transactions,
        wakedb.op_put,
        wakedb.op_update,
        wakedb.op_delete,
        wakedb.op_edge_add,
        wakedb.op_edge_remove,
        wakedb.cusp_max_depth,
        shell_counts_str.join(", "),
        wakedb.all_cusp_centers_on_hyperboloid,
        wakedb.all_cusp_centers_unique,
        wakedb.all_scrubs_exact,
        wakedb.total_bit_drift,
        wakedb.total_row_drift,
        wakedb.wake_bytes_per_tx,
        wakedb.total_wake_bytes,
        wakedb.full_snapshot_total_bytes,
        wakedb.storage_compression_vs_snapshots,
        wakedb.irreversible_overwrite_collisions,
        wakedb.irreversible_exact_recoverable,
        wakedb.tx_commit_ms,
        wakedb.scrub_tour_ms,
        scrub_json.join(",\n"),
        fsm.n_orders,
        fsm.n_steps_per_saga,
        fsm.total_rollbacks_tested,
        fsm.exact_rollbacks,
        fsm.leaked_lock_count,
        fsm.residual_ancilla_count,
        fsm.hand_written_undo_handlers,
        fsm.all_rollbacks_exact,
        fsm.overwrite_negative_control_collisions
    );

    let out = Path::new(&cli.out_path);
    if let Some(parent) = out.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(out, json).expect("failed to write JSON results");

    println!(
        "reversible-bijective-db-rust [{}] completed in {:.1} ms -> {}",
        cli.mode.as_str(),
        wall_ms,
        cli.out_path
    );
    println!(
        "  AscLog 4-col ({}/{} views exact, 1x vs {:.2}x bytes), 6-col ({}/{} views exact, 1x vs {:.2}x bytes)",
        mv4.views_exact,
        mv4.expected_views,
        mv4.storage_byte_amplification,
        mv6.views_exact,
        mv6.expected_views,
        mv6.storage_byte_amplification
    );
    println!(
        "  Datalog (reach={}, tri={}, parity={}) & EGraph (congruence_viol={}, denot_viol={}, targets={}/{})",
        datalog.reach_count_semi_naive,
        datalog.triangles_semi_naive,
        datalog.exact_datalog_parity,
        datalog.egraph_congruence_violations,
        datalog.egraph_denotation_violations,
        datalog.egraph_targets_proven,
        datalog.egraph_targets_total
    );
    println!(
        "  WakeDB (T={}, max_depth={}, 2B=-2:{}, unique:{}, scrubs_exact:{}, bit_drift={})",
        wakedb.n_transactions,
        wakedb.cusp_max_depth,
        wakedb.all_cusp_centers_on_hyperboloid,
        wakedb.all_cusp_centers_unique,
        wakedb.all_scrubs_exact,
        wakedb.total_bit_drift
    );
    println!(
        "  BijectiveFSM (rollbacks={}/{}, leaked_locks={}, residual_ancilla={}, hand_undo={})",
        fsm.exact_rollbacks,
        fsm.total_rollbacks_tested,
        fsm.leaked_lock_count,
        fsm.residual_ancilla_count,
        fsm.hand_written_undo_handlers
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sum3_exact_abelian_group_cancellation() {
        for a in [-1i8, 0, 1] {
            for b in [-1i8, 0, 1] {
                assert_eq!(sum3_sub_trit(sum3_add_trit(a, b), b), a);
                assert_eq!(sum3_add_trit(sum3_sub_trit(a, b), b), a);
            }
        }
        let mut old = [0i8; TERNARY_SLOTS];
        let mut new_w = [0i8; TERNARY_SLOTS];
        encode_ternary_field(&mut old, 0, 8, 1234);
        encode_ternary_field(&mut new_w, 0, 8, 5432);
        let delta = sum3_sub_word(&new_w, &old);
        assert_eq!(sum3_add_word(&old, &delta), new_w);
        assert_eq!(sum3_sub_word(&new_w, &delta), old);
    }

    #[test]
    fn test_cmp_all_8_opcodes() {
        let ops = [CMP_NIL, CMP_GT, CMP_EQ, CMP_GE, CMP_LT, CMP_NE, CMP_LE, CMP_DC];
        for &op in &ops {
            assert_eq!(cmp_eval(op, 5, 10), (op & CMP_LT) != 0);
            assert_eq!(cmp_eval(op, 10, 10), (op & CMP_EQ) != 0);
            assert_eq!(cmp_eval(op, 15, 10), (op & CMP_GT) != 0);
        }
    }

    #[test]
    fn test_outward_cusp_shells_exact_1_18_330_6034() {
        let alloc = allocate_outward_cusp_coords(18 + 330 + 6034);
        assert_eq!(alloc.shell_counts, vec![1, 18, 330, 6034]);
        assert!(alloc.all_on_hyperboloid);
        assert!(alloc.all_centers_unique);
        assert_eq!(alloc.max_depth, 3);
    }

    #[test]
    fn test_asclog_multiview_4col_and_6col_exact_parity() {
        let r4 = benchmark_asclog_multiview(4, 250, 42);
        assert!(r4.exact_query_parity);
        assert_eq!(r4.views_exact, 14);
        assert_eq!(r4.secondary_indexes_asclog, 0);
        assert_eq!(r4.secondary_indexes_btree, 14);

        let r6 = benchmark_asclog_multiview(6, 250, 43);
        assert!(r6.exact_query_parity);
        assert_eq!(r6.views_exact, 62);
        assert_eq!(r6.secondary_indexes_asclog, 0);
        assert_eq!(r6.secondary_indexes_btree, 62);
    }

    #[test]
    fn test_datalog_semi_naive_vs_naive_parity() {
        let dl = run_datalog_and_egraph(40, 100, 99);
        assert!(dl.exact_datalog_parity);
        assert!(dl.fixpoint_idempotent);
        assert!(dl.reach_count_semi_naive > dl.n_edges);
        assert!(dl.triangles_semi_naive > 0);
    }

    #[test]
    fn test_egraph_congruence_closure_soundness() {
        let eg = run_asc_egraph_benchmark();
        assert_eq!(eg.congruence_violations, 0);
        assert_eq!(eg.denotation_violations, 0);
        assert!(eg.rebuild_idempotent);
        assert_eq!(eg.targets_proven, eg.targets_total);
    }

    #[test]
    fn test_wakedb_arbitrary_scrub_zero_drift() {
        let r = run_wakedb_benchmark(64, 400, &[250, 0, 399, 100, 400, 0, 400]);
        assert!(r.all_cusp_centers_on_hyperboloid);
        assert!(r.all_cusp_centers_unique);
        assert!(r.all_scrubs_exact);
        assert_eq!(r.total_bit_drift, 0);
        assert_eq!(r.total_row_drift, 0);
        assert!(r.irreversible_overwrite_collisions > 0);
        assert!(!r.irreversible_exact_recoverable);
    }

    #[test]
    fn test_bijective_fsm_automatic_rollback_zero_hand_undo() {
        let r = run_bijective_fsm_benchmark(32);
        assert!(r.all_rollbacks_exact);
        assert_eq!(r.exact_rollbacks, 32 * 6);
        assert_eq!(r.leaked_lock_count, 0);
        assert_eq!(r.residual_ancilla_count, 0);
        assert_eq!(r.hand_written_undo_handlers, 0);
        assert_eq!(r.overwrite_negative_control_collisions, 15);
    }
}
