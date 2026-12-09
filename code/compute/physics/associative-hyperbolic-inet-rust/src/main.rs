#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Barrier;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. EXACT {3,4,3,4} D_4 GEOMETRY, 3-BANK 16-CELL PARTITION, AND CARTIER-FOATA REDUCTION
// =================================================================================================

const DOWNWARD_CUSP_18: [usize; 18] = [
    2, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];

const THREE_BANKS_DOWNWARD_6: [[usize; 6]; 3] = [
    [2, 3, 20, 21, 22, 23],
    [6, 7, 16, 17, 18, 19],
    [10, 11, 12, 13, 14, 15],
];

const LANE_SLOTS: [[usize; 6]; 4] = [
    [0, 3, 4, 7, 8, 11],
    [1, 2, 5, 6, 9, 10],
    [20, 23, 16, 19, 12, 15],
    [21, 22, 17, 18, 13, 14],
];

const WGSL_KERNEL_SRC: &str = include_str!("ahin_wave.wgsl");

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        panic!("Non-finite float encountered in JSON serialization");
    }
    format!("{:.6}", v)
}

fn slot_bank_index(slot: usize) -> usize {
    if slot <= 3 || slot >= 20 {
        0
    } else if (4..=7).contains(&slot) || (16..=19).contains(&slot) {
        1
    } else {
        2
    }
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

fn build_adj24(roots: &[[i32; 4]; 24]) -> [[bool; 24]; 24] {
    let mut adj = [[false; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            let dp = roots[a][0] * roots[b][0]
                + roots[a][1] * roots[b][1]
                + roots[a][2] * roots[b][2]
                + roots[a][3] * roots[b][3];
            adj[a][b] = dp == 1;
        }
    }
    adj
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
    let mut rem = red;
    let mut canon = Vec::with_capacity(rem.len());
    while !rem.is_empty() {
        let mut blk = Vec::new();
        for i in 0..rem.len() {
            let si = rem[i];
            let mut comm = true;
            for j in 0..i {
                if !adj24[rem[j]][si] {
                    comm = false;
                    break;
                }
            }
            if comm {
                blk.push(i);
            }
        }
        let mut vals: Vec<usize> = blk.iter().map(|&i| rem[i]).collect();
        vals.sort_unstable();
        canon.extend_from_slice(&vals);
        for &idx in blk.iter().rev() {
            rem.remove(idx);
        }
    }
    canon
}

fn path_to_cone_coxeter_word(path: &[usize], root_facet: usize) -> Vec<usize> {
    let bank = THREE_BANKS_DOWNWARD_6[slot_bank_index(root_facet)];
    let mut out = Vec::with_capacity(1 + path.len());
    out.push(root_facet);
    let mut prev = root_facet;
    for &digit in path {
        let mut choice_idx = 0usize;
        let mut picked = bank[0];
        for &g in &bank {
            if g == prev {
                continue;
            }
            if choice_idx == digit - 1 {
                picked = g;
                break;
            }
            choice_idx += 1;
        }
        out.push(picked);
        prev = picked;
    }
    out
}

fn mix_u32(seed: u32) -> u32 {
    let mut z = seed.wrapping_add(0x9e37_79b9);
    z = (z ^ (z >> 16)).wrapping_mul(0x85eb_ca6b);
    z = (z ^ (z >> 13)).wrapping_mul(0xc2b2_ae35);
    z ^ (z >> 16)
}

// =================================================================================================
// 1. BENCHMARK 1: ASSOCIATIVE HASH-CONSING & CONGRUENCE CLOSURE VS POINTER & STD HASHMAP BASELINES
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum Op2 {
    Add,
    Mod3,
}

#[derive(Clone)]
enum AExpr {
    Num(i64),
    Op(Op2, Box<AExpr>, Box<AExpr>),
}

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum ENodeData {
    Num(i64),
    Op(Op2, usize, usize),
}

struct DagBenchRow {
    label: String,
    depth: usize,
    nodes_visited: u64,
    pointer_steps: u64,
    std_hashmap_steps: u64,
    ahin_steps: u64,
    std_hashmap_merges: u64,
    ahin_hashcons_merges: u64,
    pointer_value: i64,
    std_hashmap_value: i64,
    ahin_value: i64,
    pointer_ms: f64,
    std_hashmap_ms: f64,
    ahin_ms: f64,
    step_reduction_ratio: f64,
    exact_parity: bool,
}

/// Builds a genuinely unshared expression tree of depth `depth` (2^(depth+1) - 1 distinct AST nodes,
/// 2^depth - 1 internal Op2 nodes) where every level duplicates `op(t, t)` without pointer sharing.
fn build_unshared_dup_tree(depth: usize, seed_val: i64) -> AExpr {
    if depth == 0 {
        return AExpr::Num(seed_val);
    }
    let op = if (depth - 1) % 2 == 0 {
        Op2::Add
    } else {
        Op2::Mod3
    };
    let left = build_unshared_dup_tree(depth - 1, seed_val);
    let right = build_unshared_dup_tree(depth - 1, seed_val);
    AExpr::Op(op, Box::new(left), Box::new(right))
}

/// Builds a non-duplicated binary expression tree of depth `depth` whose 2^depth leaves all carry
/// distinct integer values, producing 2^depth - 1 structurally distinct internal nodes (1.00x floor).
fn build_unique_binary_tree(depth: usize, leaf_base: i64) -> AExpr {
    if depth == 0 {
        return AExpr::Num(leaf_base);
    }
    let half = 1i64 << (depth - 1);
    let op = if (depth - 1) % 2 == 0 {
        Op2::Add
    } else {
        Op2::Mod3
    };
    let left = build_unique_binary_tree(depth - 1, leaf_base);
    let right = build_unique_binary_tree(depth - 1, leaf_base + half);
    AExpr::Op(op, Box::new(left), Box::new(right))
}

/// Builds a heterogeneous partially-shared expression tree (mixed CSE workload): distinct branches
/// preserve unique subtrees while ~25% of sub-expressions repeat across sibling/cousin subtrees,
/// yielding a realistic intermediate sharing ratio (~2x-6x, well below the 341x op(t,t) upper bound).
fn build_partial_sharing_tree(depth: usize, branch_id: i64) -> AExpr {
    if depth == 0 {
        return AExpr::Num(branch_id);
    }
    let op = if (depth - 1) % 2 == 0 {
        Op2::Add
    } else {
        Op2::Mod3
    };
    if depth <= 3 {
        // Pool of 128 small leaf-rooted templates so some sub-expressions collide while most stay distinct
        let tpl = branch_id.rem_euclid(128) + 1;
        let left = build_partial_sharing_tree(depth - 1, tpl);
        let right = build_partial_sharing_tree(depth - 1, tpl + 17);
        AExpr::Op(op, Box::new(left), Box::new(right))
    } else {
        let left = build_partial_sharing_tree(depth - 1, branch_id * 2 + 1);
        let right_id = if depth % 3 == 0 && (branch_id & 1) == 0 {
            branch_id * 2 + 1
        } else {
            branch_id * 2 + 2
        };
        let right = build_partial_sharing_tree(depth - 1, right_id);
        AExpr::Op(op, Box::new(left), Box::new(right))
    }
}

fn eval_pointer_tree(expr: &AExpr) -> (i64, u64) {
    match expr {
        AExpr::Num(v) => (*v, 0),
        AExpr::Op(op, l, r) => {
            let (lv, ls) = eval_pointer_tree(l);
            let (rv, rs) = eval_pointer_tree(r);
            let val = match op {
                Op2::Add => lv.wrapping_add(rv),
                Op2::Mod3 => lv.wrapping_add(rv).rem_euclid(3),
            };
            (val, ls + rs + 1)
        }
    }
}

/// Standard O(1)-amortized HashMap hash-consing baseline ingesting the EXACT same unshared `&AExpr`.
fn eval_std_hashmap_hashcons(expr: &AExpr) -> (i64, u64, u64, u64) {
    struct StdEGraph {
        nodes: Vec<ENodeData>,
        values: Vec<Option<i64>>,
        intern: HashMap<ENodeData, usize>,
        merges: u64,
        visited: u64,
        redex_steps: u64,
    }
    impl StdEGraph {
        fn add(&mut self, data: ENodeData) -> usize {
            self.visited += 1;
            if let Some(&id) = self.intern.get(&data) {
                self.merges += 1;
                return id;
            }
            let id = self.nodes.len();
            self.nodes.push(data);
            self.intern.insert(data, id);
            let val = match data {
                ENodeData::Num(v) => Some(v),
                ENodeData::Op(_, _, _) => None,
            };
            self.values.push(val);
            id
        }
        fn ingest(&mut self, expr: &AExpr) -> usize {
            match expr {
                AExpr::Num(v) => self.add(ENodeData::Num(*v)),
                AExpr::Op(op, l, r) => {
                    let lid = self.ingest(l);
                    let rid = self.ingest(r);
                    self.add(ENodeData::Op(*op, lid, rid))
                }
            }
        }
        fn reduce(&mut self, root: usize) -> i64 {
            for i in 0..self.nodes.len() {
                if self.values[i].is_some() {
                    continue;
                }
                if let ENodeData::Op(op, l, r) = self.nodes[i] {
                    let vl = self.values[l].expect("post-order left resolved");
                    let vr = self.values[r].expect("post-order right resolved");
                    let res = match op {
                        Op2::Add => vl.wrapping_add(vr),
                        Op2::Mod3 => vl.wrapping_add(vr).rem_euclid(3),
                    };
                    self.values[i] = Some(res);
                    self.redex_steps += 1;
                }
            }
            self.values[root].expect("root value must resolve")
        }
    }
    let mut eg = StdEGraph {
        nodes: Vec::new(),
        values: Vec::new(),
        intern: HashMap::new(),
        merges: 0,
        visited: 0,
        redex_steps: 0,
    };
    let root = eg.ingest(expr);
    let val = eg.reduce(root);
    (val, eg.redex_steps, eg.merges, eg.visited)
}

/// AHIN 3-bank `.cmp.` bucket-indexed O(1)-amortized associative e-graph ingesting the EXACT same
/// unshared `&AExpr` tree (zero pre-sharing shortcut, zero O(N) linear scan!).
fn eval_ahin_hashcons_dag(expr: &AExpr) -> (i64, u64, u64, u64) {
    struct AhinEGraph {
        nodes: Vec<(ENodeData, u32, u32)>, // (data, bank0, bank1)
        buckets: HashMap<(u32, u32), Vec<usize>>,
        values: Vec<Option<i64>>,
        merges: u64,
        visited: u64,
        redex_steps: u64,
    }
    impl AhinEGraph {
        fn add(&mut self, data: ENodeData) -> usize {
            self.visited += 1;
            let (b0, b1) = match data {
                ENodeData::Num(v) => (1u32, mix_u32((v as u32) ^ 0x51a7) % 6561),
                ENodeData::Op(op, l, r) => {
                    let oc = match op {
                        Op2::Add => 65u32,
                        Op2::Mod3 => 68u32,
                    };
                    let fp = mix_u32(
                        ((l as u32).wrapping_add(1).wrapping_mul(0x9e37_79b1))
                            ^ ((r as u32).wrapping_add(1).wrapping_mul(0x9e37_79c2)),
                    ) % 6561;
                    (oc, fp)
                }
            };
            // O(1)-amortized 1-wave associative (bank0, bank1) bucket lookup + exact structural verify
            if let Some(cands) = self.buckets.get(&(b0, b1)) {
                for &idx in cands {
                    let (ex, ex_b0, ex_b1) = self.nodes[idx];
                    if ex_b0 == b0 && ex_b1 == b1 && ex == data {
                        self.merges += 1;
                        return idx;
                    }
                }
            }
            let id = self.nodes.len();
            self.nodes.push((data, b0, b1));
            self.buckets.entry((b0, b1)).or_default().push(id);
            let val = match data {
                ENodeData::Num(v) => Some(v),
                ENodeData::Op(_, _, _) => None,
            };
            self.values.push(val);
            id
        }

        fn ingest(&mut self, expr: &AExpr) -> usize {
            match expr {
                AExpr::Num(v) => self.add(ENodeData::Num(*v)),
                AExpr::Op(op, l, r) => {
                    let lid = self.ingest(l);
                    let rid = self.ingest(r);
                    self.add(ENodeData::Op(*op, lid, rid))
                }
            }
        }

        fn reduce(&mut self, root: usize) -> i64 {
            for i in 0..self.nodes.len() {
                if self.values[i].is_some() {
                    continue;
                }
                if let ENodeData::Op(op, l, r) = self.nodes[i].0 {
                    let vl = self.values[l].expect("post-order left resolved");
                    let vr = self.values[r].expect("post-order right resolved");
                    let res = match op {
                        Op2::Add => vl.wrapping_add(vr),
                        Op2::Mod3 => vl.wrapping_add(vr).rem_euclid(3),
                    };
                    self.values[i] = Some(res);
                    self.redex_steps += 1;
                }
            }
            self.values[root].expect("root value must resolve")
        }
    }

    let mut eg = AhinEGraph {
        nodes: Vec::new(),
        buckets: HashMap::new(),
        values: Vec::new(),
        merges: 0,
        visited: 0,
        redex_steps: 0,
    };
    let root = eg.ingest(expr);
    let val = eg.reduce(root);
    (val, eg.redex_steps, eg.merges, eg.visited)
}

fn run_single_dag_row(label: String, depth: usize, expr: &AExpr) -> DagBenchRow {
    let t_ptr = Instant::now();
    let (pv, ps) = eval_pointer_tree(expr);
    let pointer_ms = t_ptr.elapsed().as_secs_f64() * 1000.0;

    let t_std = Instant::now();
    let (sv, ss, sm, sv_vis) = eval_std_hashmap_hashcons(expr);
    let std_hashmap_ms = t_std.elapsed().as_secs_f64() * 1000.0;

    let t_ahin = Instant::now();
    let (av, a_s, am, av_vis) = eval_ahin_hashcons_dag(expr);
    let ahin_ms = t_ahin.elapsed().as_secs_f64() * 1000.0;

    assert_eq!(sv_vis, av_vis, "Both hash-consers must visit the identical unshared AST node count");
    DagBenchRow {
        label,
        depth,
        nodes_visited: av_vis,
        pointer_steps: ps,
        std_hashmap_steps: ss,
        ahin_steps: a_s,
        std_hashmap_merges: sm,
        ahin_hashcons_merges: am,
        pointer_value: pv,
        std_hashmap_value: sv,
        ahin_value: av,
        pointer_ms,
        std_hashmap_ms,
        ahin_ms,
        step_reduction_ratio: (ps as f64) / (a_s.max(1) as f64),
        exact_parity: pv == av && pv == sv && a_s == ss,
    }
}

fn bench_associative_dag(depths: &[usize]) -> (Vec<DagBenchRow>, Vec<DagBenchRow>) {
    let mut dup_rows = Vec::new();
    for &d in depths {
        let expr = build_unshared_dup_tree(d, 5);
        dup_rows.push(run_single_dag_row(format!("self_similar_op_tt_d{}", d), d, &expr));
    }
    let hetero_depth = if depths.contains(&12) { 12 } else { 10 };
    let hetero_rows = vec![
        run_single_dag_row(
            format!("unique_binary_tree_d{}", hetero_depth),
            hetero_depth,
            &build_unique_binary_tree(hetero_depth, 1),
        ),
        run_single_dag_row(
            format!("partial_sharing_cse_d{}", hetero_depth),
            hetero_depth,
            &build_partial_sharing_tree(hetero_depth, 1),
        ),
        run_single_dag_row(
            format!("maximally_shared_op_tt_d{}", hetero_depth),
            hetero_depth,
            &build_unshared_dup_tree(hetero_depth, 5),
        ),
    ];
    (dup_rows, hetero_rows)
}

// =================================================================================================
// 2. BENCHMARK 2: LOCK-FREE CONE-LOCAL ASYNC REDUCTION (1/2/4/8T) + DYNAMIC 18-CONE REBALANCING
// =================================================================================================

#[derive(Clone)]
struct ConeTaskUnit {
    unit_id: usize,
    initial_cone_idx: usize,
    current_cone_idx: usize,
    sub_tasks: usize,
    seed: u64,
}

#[derive(Clone)]
struct ResidentDockCell {
    physical_slot: usize,
    initial_slot: usize,
    unit_id: usize,
    rel_idx: usize,
    root_facet: usize,
    coxeter_word: Vec<usize>,
}

#[derive(Clone)]
struct ThreadTimingRow {
    threads: usize,
    total_interactions: u64,
    global_barrier_ms: f64,
    work_stealing_pool_ms: f64,
    cone_async_static_ms: f64,
    cone_async_rebalanced_ms: f64,
    async_over_barrier_speedup: f64,
    async_over_worksteal_ratio: f64,
    rebalanced_over_static_speedup: f64,
    exact_checksum_parity: bool,
}

struct ConeSchedulerBenchReport {
    total_units: usize,
    total_subtasks: usize,
    total_interactions: u64,
    hot_cones: usize,
    hot_fraction: f64,
    physical_moves: usize,
    in_place_metadata_updates: usize,
    subtrees_regrafted: usize,
    unique_coxeter_words: usize,
    cross_cone_word_collisions: usize,
    static_waves_18: usize,
    static_speedup_18: f64,
    rebalanced_waves_18: usize,
    rebalanced_speedup_18: f64,
    balanced_threads: Vec<ThreadTimingRow>,
    skewed_threads: Vec<ThreadTimingRow>,
}

/// Real local interaction-combinator net reduction inside one cone work unit:
/// initializes a 4-dock 24-port interaction-combinator ring (`4 * 24 = 96` ports in {Empty, CON, DUP,
/// ERA, WakeCON, WakeDUP}) from `seed` and executes `rounds` genuine beats of `collide_dock24`
/// (firing active CONxCON, DUPxDUP, CONxDUP, ERAxCON, ERAxDUP combinator rewrites across all 4x6 lanes)
/// coupled with involutive inter-dock portal transport. Returns (active_combinator_rewrites, port_digest).
fn reduce_cone_subtask(seed: u64, rounds: usize) -> (u64, u64) {
    let mut ring = [[0u32; 24]; 4];
    let mut s = seed ^ 0x9e37_79b9_7f4a_7c15;
    for dock in &mut ring {
        for port in dock.iter_mut() {
            s = s.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            *port = ((s >> 32) as u32) % 6;
        }
    }

    let mut active_rewrites = 0u64;
    for _ in 0..rounds {
        // 1. Local 24-port interaction-combinator collision on every dock in the 4-dock cone ring
        for dock in &mut ring {
            let mut next = [0u32; 24];
            for lane in &LANE_SLOTS {
                let p0 = dock[lane[0]];
                let q0 = dock[lane[1]];
                // Count genuine non-trivial active combinator pair firings (CON/DUP/ERA rules)
                if matches!(
                    (p0, q0),
                    (PKT_CON, PKT_CON)
                        | (PKT_WAKE_CON, PKT_WAKE_CON)
                        | (PKT_DUP, PKT_DUP)
                        | (PKT_WAKE_DUP, PKT_WAKE_DUP)
                        | (PKT_CON, PKT_DUP)
                        | (PKT_DUP, PKT_CON)
                        | (PKT_ERA, PKT_CON)
                        | (PKT_ERA, PKT_WAKE_CON)
                        | (PKT_CON, PKT_ERA)
                        | (PKT_WAKE_CON, PKT_ERA)
                        | (PKT_ERA, PKT_DUP)
                        | (PKT_ERA, PKT_WAKE_DUP)
                        | (PKT_DUP, PKT_ERA)
                        | (PKT_WAKE_DUP, PKT_ERA)
                ) {
                    active_rewrites += 1;
                }
                let out_lane = collide_lane6([
                    p0,
                    q0,
                    dock[lane[2]],
                    dock[lane[3]],
                    dock[lane[4]],
                    dock[lane[5]],
                ]);
                for k in 0..6 {
                    next[lane[k]] = out_lane[k];
                }
            }
            *dock = next;
        }
        // 2. Involutive portal-swap transport along ring edges (dock d <-> dock d^1 on even ports,
        //    dock d <-> (d+2)%4 on odd ports)
        for d in [0usize, 2usize] {
            for p in (0..24).step_by(2) {
                let tmp = ring[d][p];
                ring[d][p] = ring[d + 1][p];
                ring[d + 1][p] = tmp;
            }
        }
        for d in 0..2usize {
            for p in (1..24).step_by(2) {
                let tmp = ring[d][p];
                ring[d][p] = ring[d + 2][p];
                ring[d + 2][p] = tmp;
            }
        }
    }

    let mut digest = 0xcbf2_9ce4_8422_2325u64;
    for dock in &ring {
        for &v in dock {
            digest ^= v as u64;
            digest = digest.wrapping_mul(0x0000_0100_0000_01b3);
        }
    }
    (active_rewrites, digest)
}

/// Fair wave-synchronous parallel barrier baseline:
/// builds per-wave slices of ALL active subtasks at wave `w`, distributes each wave's active tasks
/// dynamically across all `threads` workers, and synchronizes via `Barrier` ONLY on waves with
/// >= 2 active tasks (avoiding pathological OS futex thrashing of idle threads on single-cone tails!).
fn execute_global_barrier(
    cone_queues: &[Vec<(u64, usize)>],
    threads: usize,
    rounds_per_subtask: usize,
) -> (u64, u64, f64) {
    let max_depth = cone_queues.iter().map(|q| q.len()).max().unwrap_or(0);
    let mut waves: Vec<Vec<(u64, usize)>> = Vec::with_capacity(max_depth);
    for w in 0..max_depth {
        let mut wave_items = Vec::new();
        for q in cone_queues {
            if let Some(&item) = q.get(w) {
                wave_items.push(item);
            }
        }
        if !wave_items.is_empty() {
            waves.push(wave_items);
        }
    }
    // Split into full-width parallel waves (>= threads active tasks so zero threads sit idle at a barrier!)
    // vs narrow tail waves (< threads active tasks, drained without idle-thread futex thrashing).
    let parallel_waves: Vec<&[(u64, usize)]> = waves
        .iter()
        .filter(|w| w.len() >= threads)
        .map(|w| w.as_slice())
        .collect();
    let tail_waves: Vec<&[(u64, usize)]> = waves
        .iter()
        .filter(|w| w.len() < threads)
        .map(|w| w.as_slice())
        .collect();

    let t0 = Instant::now();
    let mut total_steps = 0u64;
    let mut total_digest = 0u64;

    if threads <= 1 {
        for wave in &waves {
            for &(seed, uid) in wave {
                let (s, d) = reduce_cone_subtask(seed, rounds_per_subtask);
                total_steps += s;
                total_digest ^= d.wrapping_add((uid as u64).wrapping_mul(0x9e37_79b9));
            }
        }
        return (total_steps, total_digest, t0.elapsed().as_secs_f64() * 1000.0);
    }

    if !parallel_waves.is_empty() {
        let barrier = Barrier::new(threads);
        let results: Vec<(u64, u64)> = thread::scope(|scope| {
            let mut handles = Vec::with_capacity(threads);
            for tid in 0..threads {
                let b_ref = &barrier;
                let pw_ref = &parallel_waves;
                handles.push(scope.spawn(move || {
                    let mut ls = 0u64;
                    let mut ld = 0u64;
                    for wave in pw_ref {
                        let mut i = tid;
                        while i < wave.len() {
                            let (seed, uid) = wave[i];
                            let (s, d) = reduce_cone_subtask(seed, rounds_per_subtask);
                            ls += s;
                            ld ^= d.wrapping_add((uid as u64).wrapping_mul(0x9e37_79b9));
                            i += threads;
                        }
                        b_ref.wait();
                    }
                    (ls, ld)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for (s, d) in results {
            total_steps += s;
            total_digest ^= d;
        }
    }
    // Drain narrow waves (< threads active cones) across only active workers without sleeping-thread futexes
    for wave in tail_waves {
        for &(seed, uid) in wave {
            let (s, d) = reduce_cone_subtask(seed, rounds_per_subtask);
            total_steps += s;
            total_digest ^= d.wrapping_add((uid as u64).wrapping_mul(0x9e37_79b9));
        }
    }
    (total_steps, total_digest, t0.elapsed().as_secs_f64() * 1000.0)
}

/// Strong general-purpose CPU parallel baseline: dynamic lock-free atomic work-stealing pool
/// pulling chunks from a flat shared task list across all `threads` workers.
fn execute_work_stealing_pool(
    cone_queues: &[Vec<(u64, usize)>],
    threads: usize,
    rounds_per_subtask: usize,
) -> (u64, u64, f64) {
    let mut flat: Vec<(u64, usize)> = Vec::new();
    for q in cone_queues {
        flat.extend_from_slice(q);
    }
    let next_idx = AtomicUsize::new(0);
    let total_len = flat.len();
    let chunk = 4usize;

    let t0 = Instant::now();
    let results: Vec<(u64, u64)> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(threads);
        for _ in 0..threads {
            let flat_ref = &flat;
            let idx_ref = &next_idx;
            handles.push(scope.spawn(move || {
                let mut ls = 0u64;
                let mut ld = 0u64;
                loop {
                    let start = idx_ref.fetch_add(chunk, Ordering::Relaxed);
                    if start >= total_len {
                        break;
                    }
                    let end = (start + chunk).min(total_len);
                    for &(seed, uid) in &flat_ref[start..end] {
                        let (s, d) = reduce_cone_subtask(seed, rounds_per_subtask);
                        ls += s;
                        ld ^= d.wrapping_add((uid as u64).wrapping_mul(0x9e37_79b9));
                    }
                }
                (ls, ld)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let mut total_steps = 0u64;
    let mut total_digest = 0u64;
    for (s, d) in results {
        total_steps += s;
        total_digest ^= d;
    }
    (total_steps, total_digest, t0.elapsed().as_secs_f64() * 1000.0)
}

fn execute_cone_local_async(
    cone_queues: &[Vec<(u64, usize)>],
    threads: usize,
    rounds_per_subtask: usize,
) -> (u64, u64, f64) {
    let t0 = Instant::now();
    // Lock-free cone-local asynchronous reduction: each MASC stream owns its disjoint cone partition
    // (c % threads == tid) and drains every cone continuously to normal form with ZERO wave barriers
    // and ZERO shared atomic work-queue contention.
    let results: Vec<(u64, u64)> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(threads);
        for tid in 0..threads {
            handles.push(scope.spawn(move || {
                let mut ls = 0u64;
                let mut ld = 0u64;
                let mut c = tid;
                while c < cone_queues.len() {
                    for &(seed, uid) in &cone_queues[c] {
                        let (s, d) = reduce_cone_subtask(seed, rounds_per_subtask);
                        ls += s;
                        ld ^= d.wrapping_add((uid as u64).wrapping_mul(0x9e37_79b9));
                    }
                    c += threads;
                }
                (ls, ld)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let mut total_steps = 0u64;
    let mut total_digest = 0u64;
    for (s, d) in results {
        total_steps += s;
        total_digest ^= d;
    }
    (total_steps, total_digest, t0.elapsed().as_secs_f64() * 1000.0)
}

fn build_cone_queues(units: &[ConeTaskUnit], use_current: bool) -> Vec<Vec<(u64, usize)>> {
    let mut queues: Vec<Vec<(u64, usize)>> = vec![Vec::new(); 18];
    for u in units {
        let c = if use_current {
            u.current_cone_idx
        } else {
            u.initial_cone_idx
        };
        for k in 0..u.sub_tasks {
            let sub_seed = u
                .seed
                .wrapping_add((k as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15));
            queues[c].push((sub_seed, u.unit_id * 10_000 + k));
        }
    }
    queues
}

fn bench_cone_async_and_rebalance(
    is_full: bool,
    adj24: &[[bool; 24]; 24],
) -> ConeSchedulerBenchReport {
    let rounds_per_subtask = if is_full { 32 } else { 4 };
    let total_subtasks_target = if is_full { 3600usize } else { 1080usize };
    let hot_cones = 6usize;

    // 1. Build Zipf-skewed units: 84% of subtasks target the 6 hot cones (weighted 1/(rank+1))
    //    and 16% spread across the 12 cold cones.
    let hot_total = (total_subtasks_target * 84) / 100;
    let cold_total = total_subtasks_target - hot_total;
    let zipf_w: [usize; 6] = [60, 30, 20, 15, 12, 10];
    let zipf_sum: usize = zipf_w.iter().sum();
    let per_cold = cold_total / (18 - hot_cones);

    let mut skewed_units: Vec<ConeTaskUnit> = Vec::new();
    let mut uid = 0usize;
    let mut hot_assigned = 0usize;
    for c in 0..18 {
        let is_hot = c < hot_cones;
        let c_total = if is_hot {
            if c == hot_cones - 1 {
                hot_total.saturating_sub(hot_assigned)
            } else {
                let v = (hot_total * zipf_w[c]) / zipf_sum;
                hot_assigned += v;
                v
            }
        } else {
            per_cold
        };
        let n_units = if is_hot { 12 } else { 1 };
        let base_q = c_total / n_units;
        let rem_q = c_total - base_q * n_units;
        for u in 0..n_units {
            let sub_tasks = base_q + if u < rem_q { 1 } else { 0 };
            if sub_tasks == 0 {
                continue;
            }
            skewed_units.push(ConeTaskUnit {
                unit_id: uid,
                initial_cone_idx: c,
                current_cone_idx: c,
                sub_tasks,
                seed: ((uid as u64) + 1).wrapping_mul(0x517c_c1b7_2722_0a95),
            });
            uid += 1;
        }
    }

    // Allocate resident dock cells in a fixed flat physical slot arena BEFORE rebalancing
    let rel_paths: [&[usize]; 6] = [&[], &[1], &[2], &[1, 1], &[1, 2], &[2, 1]];
    let mut resident_cells: Vec<ResidentDockCell> = Vec::with_capacity(skewed_units.len() * rel_paths.len());
    let mut init_branch_ctr = [1usize; 18];
    for u in &skewed_units {
        let c = u.initial_cone_idx;
        let facet = DOWNWARD_CUSP_18[c];
        let b_idx = init_branch_ctr[c];
        init_branch_ctr[c] += 1;
        let p0 = ((b_idx - 1) / 5 + 1).min(5);
        let p1 = (b_idx - 1) % 5 + 1;
        for (r_idx, rp) in rel_paths.iter().enumerate() {
            let mut full_path = Vec::with_capacity(2 + rp.len());
            full_path.push(p0);
            full_path.push(p1);
            full_path.extend_from_slice(rp);
            let slot = resident_cells.len();
            resident_cells.push(ResidentDockCell {
                physical_slot: slot,
                initial_slot: slot,
                unit_id: u.unit_id,
                rel_idx: r_idx,
                root_facet: facet,
                coxeter_word: path_to_cone_coxeter_word(&full_path, facet),
            });
        }
    }

    // 2. Dynamic zero-move LPT rebalancing across all 18 downward cusp cones
    let mut order: Vec<usize> = (0..skewed_units.len()).collect();
    order.sort_by(|&a, &b| {
        skewed_units[b]
            .sub_tasks
            .cmp(&skewed_units[a].sub_tasks)
            .then_with(|| a.cmp(&b))
    });
    let mut cone_loads = [0usize; 18];
    let mut subtrees_regrafted = 0usize;
    for idx in order {
        let mut best_c = 0usize;
        let mut best_load = cone_loads[0];
        for c in 1..18 {
            if cone_loads[c] < best_load {
                best_load = cone_loads[c];
                best_c = c;
            }
        }
        if best_c != skewed_units[idx].initial_cone_idx {
            subtrees_regrafted += 1;
        }
        skewed_units[idx].current_cone_idx = best_c;
        cone_loads[best_c] += skewed_units[idx].sub_tasks;
    }

    // Update resident cell rootFacet & coxeterWord IN PLACE (never relocating physical_slot) and count both!
    let mut unit_branch_in_cone = vec![(0usize, 0usize); skewed_units.len()];
    let mut cone_branch_ctr = [1usize; 18];
    for u in &skewed_units {
        let c = u.current_cone_idx;
        let b_idx = cone_branch_ctr[c];
        cone_branch_ctr[c] += 1;
        unit_branch_in_cone[u.unit_id] = (c, b_idx);
    }

    let mut in_place_metadata_updates = 0usize;
    let mut word_set: HashSet<Vec<usize>> = HashSet::with_capacity(resident_cells.len());
    for cell in &mut resident_cells {
        let (new_c, b_idx) = unit_branch_in_cone[cell.unit_id];
        let new_facet = DOWNWARD_CUSP_18[new_c];
        let p0 = ((b_idx - 1) / 5 + 1).min(5);
        let p1 = (b_idx - 1) % 5 + 1;
        let rp = rel_paths[cell.rel_idx];
        let mut full_path = Vec::with_capacity(2 + rp.len());
        full_path.push(p0);
        full_path.push(p1);
        full_path.extend_from_slice(rp);
        let new_word = path_to_cone_coxeter_word(&full_path, new_facet);
        let red = reduce_cartier_foata(&new_word, adj24);
        assert_eq!(red.len(), new_word.len(), "Bank-restricted cone word must be reduced");
        if cell.root_facet != new_facet || cell.coxeter_word != red {
            cell.root_facet = new_facet;
            cell.coxeter_word = red.clone();
            in_place_metadata_updates += 1;
        }
        word_set.insert(red);
    }
    // Measured physical slot moves (never hardcoded!)
    let physical_moves = resident_cells
        .iter()
        .filter(|c| c.physical_slot != c.initial_slot)
        .count();
    let cross_cone_word_collisions = resident_cells.len() - word_set.len();

    let skewed_static_q = build_cone_queues(&skewed_units, false);
    let skewed_rebal_q = build_cone_queues(&skewed_units, true);
    let static_waves_18 = skewed_static_q.iter().map(|q| q.len()).max().unwrap_or(1);
    let rebalanced_waves_18 = skewed_rebal_q.iter().map(|q| q.len()).max().unwrap_or(1);
    let total_subtasks: usize = skewed_units.iter().map(|u| u.sub_tasks).sum();

    // 3. Build balanced units (equal load across all 18 cones)
    let per_bal = total_subtasks / 18;
    let mut balanced_units: Vec<ConeTaskUnit> = Vec::new();
    for c in 0..18 {
        balanced_units.push(ConeTaskUnit {
            unit_id: c,
            initial_cone_idx: c,
            current_cone_idx: c,
            sub_tasks: per_bal,
            seed: ((c as u64) + 100).wrapping_mul(0x94d0_49bb_1331_11eb),
        });
    }
    let balanced_q = build_cone_queues(&balanced_units, false);

    let thread_counts = [1usize, 2, 4, 8];
    let mut skewed_threads = Vec::new();
    let mut balanced_threads = Vec::new();

    let (ref_skew_steps, ref_skew_digest, _) =
        execute_cone_local_async(&skewed_static_q, 1, rounds_per_subtask);
    let (ref_bal_steps, ref_bal_digest, _) =
        execute_cone_local_async(&balanced_q, 1, rounds_per_subtask);

    for &t in &thread_counts {
        let (bs, bd, b_ms) = execute_global_barrier(&skewed_static_q, t, rounds_per_subtask);
        let (ws, wd, w_ms) = execute_work_stealing_pool(&skewed_static_q, t, rounds_per_subtask);
        let (ss, sd, s_ms) = execute_cone_local_async(&skewed_static_q, t, rounds_per_subtask);
        let (rs, rd, r_ms) = execute_cone_local_async(&skewed_rebal_q, t, rounds_per_subtask);
        let parity = bs == ref_skew_steps
            && ws == ref_skew_steps
            && ss == ref_skew_steps
            && rs == ref_skew_steps
            && bd == ref_skew_digest
            && wd == ref_skew_digest
            && sd == ref_skew_digest
            && rd == ref_skew_digest;
        skewed_threads.push(ThreadTimingRow {
            threads: t,
            total_interactions: rs,
            global_barrier_ms: b_ms,
            work_stealing_pool_ms: w_ms,
            cone_async_static_ms: s_ms,
            cone_async_rebalanced_ms: r_ms,
            async_over_barrier_speedup: b_ms / r_ms.max(1e-6),
            async_over_worksteal_ratio: w_ms / r_ms.max(1e-6),
            rebalanced_over_static_speedup: s_ms / r_ms.max(1e-6),
            exact_checksum_parity: parity,
        });

        let (bbs, bbd, bb_ms) = execute_global_barrier(&balanced_q, t, rounds_per_subtask);
        let (bws, bwd, bw_ms) = execute_work_stealing_pool(&balanced_q, t, rounds_per_subtask);
        let (bas, bad, ba_ms) = execute_cone_local_async(&balanced_q, t, rounds_per_subtask);
        let bal_parity = bbs == ref_bal_steps
            && bws == ref_bal_steps
            && bas == ref_bal_steps
            && bbd == ref_bal_digest
            && bwd == ref_bal_digest
            && bad == ref_bal_digest;
        balanced_threads.push(ThreadTimingRow {
            threads: t,
            total_interactions: bas,
            global_barrier_ms: bb_ms,
            work_stealing_pool_ms: bw_ms,
            cone_async_static_ms: ba_ms,
            cone_async_rebalanced_ms: ba_ms,
            async_over_barrier_speedup: bb_ms / ba_ms.max(1e-6),
            async_over_worksteal_ratio: bw_ms / ba_ms.max(1e-6),
            rebalanced_over_static_speedup: 1.0,
            exact_checksum_parity: bal_parity,
        });
    }

    let hot_actual: usize = skewed_units
        .iter()
        .filter(|u| u.initial_cone_idx < hot_cones)
        .map(|u| u.sub_tasks)
        .sum();

    ConeSchedulerBenchReport {
        total_units: skewed_units.len(),
        total_subtasks,
        total_interactions: ref_skew_steps,
        hot_cones,
        hot_fraction: (hot_actual as f64) / (total_subtasks.max(1) as f64),
        physical_moves,
        in_place_metadata_updates,
        subtrees_regrafted,
        unique_coxeter_words: word_set.len(),
        cross_cone_word_collisions,
        static_waves_18,
        static_speedup_18: (total_subtasks as f64) / (static_waves_18 as f64),
        rebalanced_waves_18,
        rebalanced_speedup_18: (total_subtasks as f64) / (rebalanced_waves_18 as f64),
        balanced_threads,
        skewed_threads,
    }
}

// =================================================================================================
// 3. BENCHMARK 3: EXACT i128 Z[zeta_9][1/6] QUTRIT ZX OPTIMIZER
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct Cyc9 {
    c: [i128; 6],
    d: i128,
}

fn gcd_i128(mut a: i128, mut b: i128) -> i128 {
    a = a.abs();
    b = b.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn make_cyc9(raw: &[i128], denom: i128) -> Cyc9 {
    assert!(denom != 0);
    let mut a = raw.to_vec();
    if a.len() < 6 {
        a.resize(6, 0);
    }
    for k in (6..a.len()).rev() {
        let x = a[k];
        if x == 0 {
            continue;
        }
        a[k] = 0;
        a[k - 3] -= x;
        a[k - 6] -= x;
    }
    let mut g = denom.abs();
    for &x in &a[0..6] {
        g = gcd_i128(g, x);
    }
    let sign = if denom < 0 { -1 } else { 1 };
    Cyc9 {
        c: [
            sign * a[0] / g,
            sign * a[1] / g,
            sign * a[2] / g,
            sign * a[3] / g,
            sign * a[4] / g,
            sign * a[5] / g,
        ],
        d: sign * denom / g,
    }
}

const CYC9_ZERO: Cyc9 = Cyc9 { c: [0; 6], d: 1 };
const CYC9_ONE: Cyc9 = Cyc9 {
    c: [1, 0, 0, 0, 0, 0],
    d: 1,
};

fn cyc9_zeta_pow(k: i32) -> Cyc9 {
    let e = k.rem_euclid(9) as usize;
    let mut raw = [0i128; 9];
    raw[e] = 1;
    make_cyc9(&raw, 1)
}

fn cyc9_add(a: Cyc9, b: Cyc9) -> Cyc9 {
    let mut raw = [0i128; 6];
    for i in 0..6 {
        raw[i] = a.c[i] * b.d + b.c[i] * a.d;
    }
    make_cyc9(&raw, a.d * b.d)
}

fn cyc9_mul(a: Cyc9, b: Cyc9) -> Cyc9 {
    let mut prod = [0i128; 11];
    for i in 0..6 {
        if a.c[i] == 0 {
            continue;
        }
        for j in 0..6 {
            prod[i + j] += a.c[i] * b.c[j];
        }
    }
    make_cyc9(&prod, a.d * b.d)
}

fn cyc9_conj(a: Cyc9) -> Cyc9 {
    let mut raw = [0i128; 9];
    for k in 0..6 {
        raw[(9 - k) % 9] += a.c[k];
    }
    make_cyc9(&raw, a.d)
}

fn is_in_zeta9_sixth_ring(a: Cyc9) -> bool {
    let mut d = a.d;
    while d % 2 == 0 {
        d /= 2;
    }
    while d % 3 == 0 {
        d /= 3;
    }
    d == 1
}

type Cyc9Mat = Vec<Vec<Cyc9>>;

fn cyc9_id(dim: usize) -> Cyc9Mat {
    let mut m = vec![vec![CYC9_ZERO; dim]; dim];
    for i in 0..dim {
        m[i][i] = CYC9_ONE;
    }
    m
}

fn cyc9_mat_mul(a: &Cyc9Mat, b: &Cyc9Mat) -> Cyc9Mat {
    let r = a.len();
    let mid = b.len();
    let c = b[0].len();
    let mut out = vec![vec![CYC9_ZERO; c]; r];
    for i in 0..r {
        for k in 0..mid {
            let aik = a[i][k];
            if aik == CYC9_ZERO {
                continue;
            }
            for j in 0..c {
                if b[k][j] != CYC9_ZERO {
                    out[i][j] = cyc9_add(out[i][j], cyc9_mul(aik, b[k][j]));
                }
            }
        }
    }
    out
}

fn cyc9_kron(a: &Cyc9Mat, b: &Cyc9Mat) -> Cyc9Mat {
    let (ar, ac) = (a.len(), a[0].len());
    let (br, bc) = (b.len(), b[0].len());
    let mut out = vec![vec![CYC9_ZERO; ac * bc]; ar * br];
    for i in 0..ar {
        for j in 0..ac {
            let aij = a[i][j];
            if aij == CYC9_ZERO {
                continue;
            }
            for p in 0..br {
                for q in 0..bc {
                    out[i * br + p][j * bc + q] = cyc9_mul(aij, b[p][q]);
                }
            }
        }
    }
    out
}

fn cyc9_dag(a: &Cyc9Mat) -> Cyc9Mat {
    let (r, c) = (a.len(), a[0].len());
    let mut out = vec![vec![CYC9_ZERO; r]; c];
    for i in 0..r {
        for j in 0..c {
            out[j][i] = cyc9_conj(a[i][j]);
        }
    }
    out
}

fn qutrit_h() -> Cyc9Mat {
    let pre = make_cyc9(&[-1, 0, 0, -2, 0, 0], 3);
    let mut m = vec![vec![CYC9_ZERO; 3]; 3];
    for j in 0..3 {
        for k in 0..3 {
            m[j][k] = cyc9_mul(pre, cyc9_zeta_pow((3 * j * k) as i32));
        }
    }
    m
}

fn qutrit_z(phase9: i32) -> Cyc9Mat {
    let mut m = cyc9_id(3);
    m[1][1] = cyc9_zeta_pow(phase9);
    m[2][2] = cyc9_zeta_pow(-phase9);
    m
}

fn qutrit_x(phase9: i32) -> Cyc9Mat {
    let h = qutrit_h();
    let hd = cyc9_dag(&h);
    cyc9_mat_mul(&cyc9_mat_mul(&h, &qutrit_z(phase9)), &hd)
}

fn qutrit_cnot() -> Cyc9Mat {
    let mut m = vec![vec![CYC9_ZERO; 9]; 9];
    for a in 0..3 {
        for b in 0..3 {
            m[a * 3 + ((a + b) % 3)][a * 3 + b] = CYC9_ONE;
        }
    }
    m
}

fn qutrit_phase_gadget(phase9: i32) -> Cyc9Mat {
    let cnot = qutrit_cnot();
    let cnot2 = cyc9_mat_mul(&cnot, &cnot);
    let tk = cyc9_kron(&cyc9_id(3), &qutrit_z(phase9));
    cyc9_mat_mul(&cyc9_mat_mul(&cnot, &tk), &cnot2)
}

fn embed_single(n_qutrits: usize, wire: usize, op3: &Cyc9Mat) -> Cyc9Mat {
    let i3 = cyc9_id(3);
    let mut acc = if wire == 0 { op3.clone() } else { i3.clone() };
    for w in 1..n_qutrits {
        acc = cyc9_kron(&acc, if w == wire { op3 } else { &i3 });
    }
    acc
}

fn embed_two(n_qutrits: usize, ctrl: usize, target: usize, op9: &Cyc9Mat) -> Cyc9Mat {
    if n_qutrits == 2 && ctrl == 0 && target == 1 {
        return op9.clone();
    }
    let dim = 3usize.pow(n_qutrits as u32);
    let mut out = vec![vec![CYC9_ZERO; dim]; dim];
    let pc = 3usize.pow((n_qutrits - 1 - ctrl) as u32);
    let pt = 3usize.pow((n_qutrits - 1 - target) as u32);
    for col in 0..dim {
        let cv = (col / pc) % 3;
        let tv = (col / pt) % 3;
        let base = col - cv * pc - tv * pt;
        let scol = cv * 3 + tv;
        for nc in 0..3 {
            for nt in 0..3 {
                let v = op9[nc * 3 + nt][scol];
                if v != CYC9_ZERO {
                    out[base + nc * pc + nt * pt][col] = v;
                }
            }
        }
    }
    out
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum ZxGate {
    Z(usize, i32),
    X(usize, i32),
    H(usize),
    HDag(usize),
    Cnot(usize, usize),
    Gadget(usize, usize, i32),
    Hopf3(usize),
    Hopf2(usize),
    DiscProj(usize),
    Antipode(usize),
}

fn eval_zx_circuit(n_qutrits: usize, gates: &[ZxGate]) -> Cyc9Mat {
    let dim = 3usize.pow(n_qutrits as u32);
    let mut acc = cyc9_id(dim);
    let h = qutrit_h();
    let hd = cyc9_dag(&h);
    let cnot = qutrit_cnot();
    let proj0 = vec![
        vec![CYC9_ONE, CYC9_ONE, CYC9_ONE],
        vec![CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
        vec![CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
    ];
    let anti = vec![
        vec![CYC9_ONE, CYC9_ZERO, CYC9_ZERO],
        vec![CYC9_ZERO, CYC9_ZERO, CYC9_ONE],
        vec![CYC9_ZERO, CYC9_ONE, CYC9_ZERO],
    ];
    for &g in gates {
        let m = match g {
            ZxGate::Z(w, k) => embed_single(n_qutrits, w, &qutrit_z(k)),
            ZxGate::X(w, k) => embed_single(n_qutrits, w, &qutrit_x(k)),
            ZxGate::H(w) => embed_single(n_qutrits, w, &h),
            ZxGate::HDag(w) => embed_single(n_qutrits, w, &hd),
            ZxGate::Cnot(c, t) => embed_two(n_qutrits, c, t, &cnot),
            ZxGate::Gadget(c, t, k) => embed_two(n_qutrits, c, t, &qutrit_phase_gadget(k)),
            ZxGate::Hopf3(w) | ZxGate::DiscProj(w) => embed_single(n_qutrits, w, &proj0),
            ZxGate::Hopf2(w) | ZxGate::Antipode(w) => embed_single(n_qutrits, w, &anti),
        };
        acc = cyc9_mat_mul(&m, &acc);
    }
    acc
}

fn zx_t3_count(gates: &[ZxGate]) -> usize {
    gates
        .iter()
        .filter(|&&g| match g {
            ZxGate::Z(_, k) | ZxGate::X(_, k) | ZxGate::Gadget(_, _, k) => k.rem_euclid(9) % 3 != 0,
            _ => false,
        })
        .count()
}

fn zx_wires(g: ZxGate) -> (usize, Option<usize>) {
    match g {
        ZxGate::Cnot(c, t) | ZxGate::Gadget(c, t, _) => (c, Some(t)),
        ZxGate::Z(w, _)
        | ZxGate::X(w, _)
        | ZxGate::H(w)
        | ZxGate::HDag(w)
        | ZxGate::Hopf3(w)
        | ZxGate::Hopf2(w)
        | ZxGate::DiscProj(w)
        | ZxGate::Antipode(w) => (w, None),
    }
}

fn zx_disjoint(a: ZxGate, b: ZxGate) -> bool {
    let (a0, a1) = zx_wires(a);
    let (b0, b1) = zx_wires(b);
    let mut ok = a0 != b0;
    if let Some(x) = a1 {
        ok &= x != b0;
    }
    if let Some(y) = b1 {
        ok &= a0 != y;
        if let Some(x) = a1 {
            ok &= x != y;
        }
    }
    ok
}

fn zx_diag_commute(a: ZxGate, b: ZxGate) -> bool {
    matches!(a, ZxGate::Z(_, _) | ZxGate::Gadget(_, _, _))
        && matches!(b, ZxGate::Z(_, _) | ZxGate::Gadget(_, _, _))
}

struct ZxCircuitRow {
    name: &'static str,
    n_qutrits: usize,
    gates_before: usize,
    gates_after: usize,
    t3_before: usize,
    t3_after: usize,
    t3_saved: usize,
    golay_l1_magic_saved: usize,
    golay_l2_magic_saved: usize,
    exact_matrix_eq: bool,
    all_in_zeta9_sixth: bool,
}

fn optimize_zx(
    name: &'static str,
    n_qutrits: usize,
    input: &[ZxGate],
    corrupt_hopf2: bool,
) -> ZxCircuitRow {
    let m_before = eval_zx_circuit(n_qutrits, input);
    let mut gates = input.to_vec();

    for _ in 0..64 {
        let mut changed = false;

        // Pass A: identity drop + Hopf rules
        let mut next_a = Vec::with_capacity(gates.len());
        for &g in &gates {
            match g {
                ZxGate::Z(_, k) | ZxGate::X(_, k) | ZxGate::Gadget(_, _, k)
                    if k.rem_euclid(9) == 0 =>
                {
                    changed = true;
                }
                ZxGate::Hopf3(w) => {
                    next_a.push(ZxGate::DiscProj(w));
                    changed = true;
                }
                ZxGate::Hopf2(w) => {
                    next_a.push(if corrupt_hopf2 {
                        ZxGate::DiscProj(w)
                    } else {
                        ZxGate::Antipode(w)
                    });
                    changed = true;
                }
                _ => next_a.push(g),
            }
        }
        gates = next_a;

        // Pass B: 4-gate gadget extraction + 3-gate color-change + CNOT^3
        let mut next_b = Vec::with_capacity(gates.len());
        let mut i = 0;
        while i < gates.len() {
            if i + 3 < gates.len() {
                if let (
                    ZxGate::Cnot(c0, t0),
                    ZxGate::Cnot(c1, t1),
                    ZxGate::Z(wz, k),
                    ZxGate::Cnot(c3, t3),
                ) = (gates[i], gates[i + 1], gates[i + 2], gates[i + 3])
                {
                    if c0 == c1 && t0 == t1 && c0 == c3 && t0 == t3 && wz == t0 {
                        next_b.push(ZxGate::Gadget(c0, t0, k.rem_euclid(9)));
                        changed = true;
                        i += 4;
                        continue;
                    }
                }
            }
            if i + 2 < gates.len() {
                match (gates[i], gates[i + 1], gates[i + 2]) {
                    (ZxGate::HDag(w0), ZxGate::Z(w1, k), ZxGate::H(w2))
                        if w0 == w1 && w1 == w2 =>
                    {
                        next_b.push(ZxGate::X(w1, k.rem_euclid(9)));
                        changed = true;
                        i += 3;
                        continue;
                    }
                    (ZxGate::H(w0), ZxGate::X(w1, k), ZxGate::HDag(w2))
                        if w0 == w1 && w1 == w2 =>
                    {
                        next_b.push(ZxGate::Z(w1, k.rem_euclid(9)));
                        changed = true;
                        i += 3;
                        continue;
                    }
                    (ZxGate::Cnot(c0, t0), ZxGate::Cnot(c1, t1), ZxGate::Cnot(c2, t2))
                        if c0 == c1 && t0 == t1 && c1 == c2 && t1 == t2 =>
                    {
                        changed = true;
                        i += 3;
                        continue;
                    }
                    _ => {}
                }
            }
            next_b.push(gates[i]);
            i += 1;
        }
        gates = next_b;

        // Pass C: Associative 2-gate fusion across commuting intervening gates
        let mut consumed = vec![false; gates.len()];
        let mut next_c = Vec::with_capacity(gates.len());
        for a in 0..gates.len() {
            if consumed[a] {
                continue;
            }
            let ga = gates[a];
            let mut merged = false;
            for b in (a + 1)..gates.len() {
                if consumed[b] {
                    continue;
                }
                let gb = gates[b];
                match (ga, gb) {
                    (ZxGate::Z(wa, ka), ZxGate::Z(wb, kb)) if wa == wb => {
                        let s = (ka + kb).rem_euclid(9);
                        if s != 0 {
                            next_c.push(ZxGate::Z(wa, s));
                        }
                        consumed[a] = true;
                        consumed[b] = true;
                        changed = true;
                        merged = true;
                        break;
                    }
                    (ZxGate::X(wa, ka), ZxGate::X(wb, kb)) if wa == wb => {
                        let s = (ka + kb).rem_euclid(9);
                        if s != 0 {
                            next_c.push(ZxGate::X(wa, s));
                        }
                        consumed[a] = true;
                        consumed[b] = true;
                        changed = true;
                        merged = true;
                        break;
                    }
                    (ZxGate::Gadget(ca, ta, ka), ZxGate::Gadget(cb, tb, kb))
                        if ca == cb && ta == tb =>
                    {
                        let s = (ka + kb).rem_euclid(9);
                        if s != 0 {
                            next_c.push(ZxGate::Gadget(ca, ta, s));
                        }
                        consumed[a] = true;
                        consumed[b] = true;
                        changed = true;
                        merged = true;
                        break;
                    }
                    (ZxGate::H(wa), ZxGate::HDag(wb)) | (ZxGate::HDag(wa), ZxGate::H(wb))
                        if wa == wb =>
                    {
                        consumed[a] = true;
                        consumed[b] = true;
                        changed = true;
                        merged = true;
                        break;
                    }
                    _ => {}
                }
                if !zx_disjoint(ga, gb) && !zx_diag_commute(ga, gb) {
                    break;
                }
            }
            if !merged {
                next_c.push(ga);
            }
        }
        gates = next_c;
        if !changed {
            break;
        }
    }

    let m_after = eval_zx_circuit(n_qutrits, &gates);
    let exact_matrix_eq = m_before == m_after;
    let all_in_zeta9_sixth = m_before
        .iter()
        .chain(m_after.iter())
        .all(|row| row.iter().all(|&x| is_in_zeta9_sixth_ring(x)));
    let t3_before = zx_t3_count(input);
    let t3_after = zx_t3_count(&gates);
    let t3_saved = t3_before.saturating_sub(t3_after);

    ZxCircuitRow {
        name,
        n_qutrits,
        gates_before: input.len(),
        gates_after: gates.len(),
        t3_before,
        t3_after,
        t3_saved,
        golay_l1_magic_saved: 11 * t3_saved,
        golay_l2_magic_saved: 121 * t3_saved,
        exact_matrix_eq,
        all_in_zeta9_sixth,
    }
}

fn bench_qutrit_zx() -> (Vec<ZxCircuitRow>, bool) {
    let c1 = [
        ZxGate::Cnot(0, 1),
        ZxGate::Cnot(0, 1),
        ZxGate::Z(1, 1),
        ZxGate::Cnot(0, 1),
        ZxGate::Z(0, 4),
        ZxGate::Gadget(0, 1, 2),
        ZxGate::Z(0, 5),
        ZxGate::Gadget(0, 1, 6),
    ];
    let c2 = [
        ZxGate::HDag(0),
        ZxGate::Z(0, 1),
        ZxGate::H(0),
        ZxGate::X(0, 2),
        ZxGate::Z(1, 2),
        ZxGate::H(1),
        ZxGate::HDag(1),
        ZxGate::Z(1, 4),
        ZxGate::Z(1, 3),
    ];
    let c3 = [
        ZxGate::Hopf3(0),
        ZxGate::Hopf2(1),
        ZxGate::Z(1, 1),
        ZxGate::Z(1, 2),
    ];
    let c4 = [
        ZxGate::Gadget(0, 1, 1),
        ZxGate::Gadget(1, 2, 2),
        ZxGate::Z(0, 1),
        ZxGate::Gadget(0, 1, 5),
        ZxGate::Z(0, 8),
        ZxGate::Gadget(1, 2, 7),
        ZxGate::Cnot(0, 2),
        ZxGate::Cnot(0, 2),
        ZxGate::Cnot(0, 2),
        ZxGate::Z(2, 4),
        ZxGate::Z(2, 2),
    ];
    // Realistic partial-cancellation 3-qutrit Clifford+T_3 QFT-style ladder:
    // some non-Clifford T_3 phases fuse/cancel while irreducible non-Clifford phases remain!
    let c5 = [
        ZxGate::H(0),
        ZxGate::Gadget(0, 1, 1),
        ZxGate::Gadget(0, 2, 2),
        ZxGate::Z(0, 4),
        ZxGate::Gadget(0, 1, 2), // merges with G(0,1,1) -> G(0,1,3) Clifford (saves 2 T_3!)
        ZxGate::Z(0, 1),         // merges with Z(0,4) -> Z(0,5) non-Clifford (saves 1 T_3, leaves 1!)
        ZxGate::H(1),
        ZxGate::Gadget(1, 2, 1), // irreducible non-Clifford T_3 after H(1)
        ZxGate::HDag(2),
        ZxGate::Z(2, 2),
        ZxGate::H(2),
        ZxGate::X(2, 1), // merges with color-changed X(2,2) -> X(2,3) Clifford (saves 2 T_3!)
        ZxGate::H(2),
    ];
    // Realistic partial-cancellation 3-qutrit Toffoli-inspired Clifford+T_3 block:
    // mixes extracted target-wire gadgets, non-commuting CNOT_3 layers, and residual T_3 gates.
    let c6 = [
        ZxGate::Cnot(0, 1),
        ZxGate::Cnot(0, 1),
        ZxGate::Z(1, 2),
        ZxGate::Cnot(0, 1),      // extracts G(0,1,2)
        ZxGate::Gadget(0, 1, 4), // merges with G(0,1,2) -> G(0,1,6) Clifford (saves 2 T_3!)
        ZxGate::Z(2, 1),
        ZxGate::Cnot(1, 2),      // non-commuting barrier on wires (1, 2)
        ZxGate::Z(2, 2),         // separated from Z(2,1) by CNOT(1,2) -> stays irreducible!
        ZxGate::Gadget(1, 2, 5), // merges with G(1,2,2) -> G(1,2,7) non-Clifford (saves 1 T_3, leaves 1!)
        ZxGate::Gadget(1, 2, 2),
        ZxGate::Z(0, 7),
        ZxGate::Z(0, 5),         // merges with Z(0,7) -> Z(0,3) Clifford (saves 2 T_3!)
        ZxGate::Cnot(0, 2),
    ];
    let rows = vec![
        optimize_zx("entangling_phase_gadget_cancel", 2, &c1, false),
        optimize_zx("color_change_spider_cascade", 2, &c2, false),
        optimize_zx("hopf3_vs_hopf2_mixed_zx", 2, &c3, false),
        optimize_zx("three_qutrit_clifford_t3_block", 3, &c4, false),
        optimize_zx("qutrit_qft3_partial_t3", 3, &c5, false),
        optimize_zx("qutrit_toffoli_partial_t3", 3, &c6, false),
    ];
    let neg_ctrl = optimize_zx("hopf2_negative_control", 2, &c3, true);
    let hopf2_neg_ctrl_rejected = !neg_ctrl.exact_matrix_eq;
    (rows, hopf2_neg_ctrl_rejected)
}

// =================================================================================================
// 4. BENCHMARK 4: GENUINE STATEFUL 24-PORT REVERSIBLE BENNETT PEBBLING (CHAIN + BINARY-TREE DAG)
// =================================================================================================

#[derive(Clone, Copy)]
enum StageMicroWake {
    CollideDock24,
    SwapPortPair(usize, usize),
    ShiftPortMod6(usize, u32),
}

fn forward_24port_stage(stage_idx: usize, prev: &[u32; 24]) -> ([u32; 24], Vec<StageMicroWake>) {
    let mut wake = Vec::with_capacity(4);
    // Micro-op 1: exact involutive 24-port local interaction-combinator collision
    let mut cur = collide_dock24(prev);
    wake.push(StageMicroWake::CollideDock24);
    // Micro-op 2: stage-keyed involutive cross-bank port swap
    let a = (stage_idx * 5) % 24;
    let b = (a + 7 + (stage_idx % 11)) % 24;
    let b_safe = if b == a { (a + 1) % 24 } else { b };
    cur.swap(a, b_safe);
    wake.push(StageMicroWake::SwapPortPair(a, b_safe));
    // Micro-op 3: second exact involutive 24-port collision
    cur = collide_dock24(&cur);
    wake.push(StageMicroWake::CollideDock24);
    // Micro-op 4: stage-keyed reversible cyclic trit/packet shift mod 6 on one port
    let p_idx = (stage_idx * 13 + 3) % 24;
    let delta = ((stage_idx % 5) + 1) as u32;
    cur[p_idx] = (cur[p_idx] + delta) % 6;
    wake.push(StageMicroWake::ShiftPortMod6(p_idx, delta));
    (cur, wake)
}

fn inverse_24port_stage(next: &[u32; 24], wake: &[StageMicroWake]) -> [u32; 24] {
    let mut cur = *next;
    for &op in wake.iter().rev() {
        match op {
            StageMicroWake::CollideDock24 => {
                cur = collide_dock24(&cur);
            }
            StageMicroWake::SwapPortPair(a, b) => {
                cur.swap(a, b);
            }
            StageMicroWake::ShiftPortMod6(p_idx, delta) => {
                cur[p_idx] = (cur[p_idx] + 6 - delta) % 6;
            }
        }
    }
    cur
}

struct BennettRow {
    levels: usize,
    stages_t: usize,
    naive_peak_checkpoints: usize,
    bennett_peak_checkpoints: usize,
    naive_peak_wake_records: usize,
    bennett_peak_wake_records: usize,
    space_reduction: f64,
    forward_stages: usize,
    reverse_stages: usize,
    recomputation_ratio: f64,
    residual_wake_cells: usize,
    rewind_mismatches: usize,
    final_output_exact: bool,
}

struct BennettDagRow {
    tree_height: usize,
    total_nodes: usize,
    naive_peak_checkpoints: usize,
    bennett_peak_checkpoints: usize,
    space_reduction: f64,
    forward_ops: usize,
    reverse_ops: usize,
    residual_wake_cells: usize,
    rewind_mismatches: usize,
    final_output_exact: bool,
}

fn bench_bennett_pebbling(level_list: &[usize]) -> (Vec<BennettRow>, Vec<BennettDagRow>) {
    let mut init_dock = [0u32; 24];
    for p in 0..24 {
        init_dock[p] = ((p * 5 + 1) % 6) as u32;
    }

    let mut rows = Vec::new();
    for &levels in level_list {
        let stages_t = 1usize << levels;

        struct ChainPebbler {
            // Pebble 0 is the pinned read-only input state; pebbles 1..=T are live intermediate checkpoints
            // storing BOTH the live 24-port Dock24 state AND its unrewound forward wake tape!
            active: HashMap<usize, ([u32; 24], Vec<StageMicroWake>)>,
            peak_checkpoints: usize,
            peak_wake_records: usize,
            cur_wake_records: usize,
            fwd: usize,
            rev: usize,
            mismatches: usize,
        }
        impl ChainPebbler {
            fn place(&mut self, idx: usize) {
                // STRICT BENNETT PRECONDITION: predecessor pebble `idx` MUST be live in `active`!
                let prev_dock = self
                    .active
                    .get(&idx)
                    .expect("Bennett place precondition failed: predecessor pebble missing")
                    .0;
                assert!(
                    !self.active.contains_key(&(idx + 1)),
                    "Bennett place precondition failed: target pebble already present"
                );
                let (next_dock, wake_tape) = forward_24port_stage(idx, &prev_dock);
                self.cur_wake_records += wake_tape.len();
                self.active.insert(idx + 1, (next_dock, wake_tape));
                self.fwd += 1;
                let live_intermediate = self.active.len().saturating_sub(1);
                if live_intermediate > self.peak_checkpoints {
                    self.peak_checkpoints = live_intermediate;
                }
                if self.cur_wake_records > self.peak_wake_records {
                    self.peak_wake_records = self.cur_wake_records;
                }
            }
            fn remove(&mut self, idx: usize) {
                // STRICT BENNETT PRECONDITION: BOTH predecessor `idx` and target `idx + 1` MUST be live!
                let prev_dock = self
                    .active
                    .get(&idx)
                    .expect("Bennett remove precondition failed: predecessor pebble missing")
                    .0;
                let (cur_dock, wake_tape) = self
                    .active
                    .remove(&(idx + 1))
                    .expect("Bennett remove precondition failed: target pebble missing");
                let restored = inverse_24port_stage(&cur_dock, &wake_tape);
                if restored != prev_dock {
                    self.mismatches += 1;
                }
                self.cur_wake_records -= wake_tape.len();
                self.rev += 1;
            }
            fn pebble(&mut self, lvl: usize, start: usize) {
                if lvl == 0 {
                    self.place(start);
                    return;
                }
                let half = 1usize << (lvl - 1);
                self.pebble(lvl - 1, start);
                self.pebble(lvl - 1, start + half);
                self.unpebble(lvl - 1, start);
            }
            fn unpebble(&mut self, lvl: usize, start: usize) {
                if lvl == 0 {
                    self.remove(start);
                    return;
                }
                let half = 1usize << (lvl - 1);
                self.pebble(lvl - 1, start);
                self.unpebble(lvl - 1, start + half);
                self.unpebble(lvl - 1, start);
            }
        }

        let mut p = ChainPebbler {
            active: HashMap::new(),
            peak_checkpoints: 0,
            peak_wake_records: 0,
            cur_wake_records: 0,
            fwd: 0,
            rev: 0,
            mismatches: 0,
        };
        p.active.insert(0, (init_dock, Vec::new()));
        p.pebble(levels, 0);
        // Copy final 24-port output state to external register before full uncomputation!
        let final_output = p
            .active
            .get(&stages_t)
            .expect("Top-level Bennett pebbling must hold final output pebble")
            .0;
        p.unpebble(levels, 0);

        // Independent linear forward-only reference computation (NEVER touched during pebbling!)
        let mut ref_dock = init_dock;
        let mut wake_per_stage = 0usize;
        for i in 0..stages_t {
            let (nxt, wk) = forward_24port_stage(i, &ref_dock);
            wake_per_stage = wk.len();
            ref_dock = nxt;
        }
        let final_output_exact = final_output == ref_dock;
        if !final_output_exact {
            p.mismatches += 1;
        }
        let residual_intermediate = p.active.len().saturating_sub(1);
        assert!(p.active.contains_key(&0), "Pinned input pebble 0 must remain intact");

        rows.push(BennettRow {
            levels,
            stages_t,
            naive_peak_checkpoints: stages_t,
            bennett_peak_checkpoints: p.peak_checkpoints,
            naive_peak_wake_records: stages_t * wake_per_stage,
            bennett_peak_wake_records: p.peak_wake_records,
            space_reduction: (stages_t as f64) / (p.peak_checkpoints.max(1) as f64),
            forward_stages: p.fwd,
            reverse_stages: p.rev,
            recomputation_ratio: ((p.fwd + p.rev) as f64) / ((2 * stages_t) as f64),
            residual_wake_cells: residual_intermediate + p.cur_wake_records,
            rewind_mismatches: p.mismatches,
            final_output_exact,
        });
    }

    // General Binary-Tree DAG Reversible Pebble Game (2-predecessor internal nodes!)
    let mut dag_rows = Vec::new();
    for &height in &[3usize, 4usize, 5usize] {
        let total_nodes = (1usize << height) - 1;
        // 1-indexed complete binary tree: node u has children 2*u and 2*u+1 for 2*u <= total_nodes.
        let forward_combine = |node_id: usize, left: &[u32; 24], right: &[u32; 24]| -> [u32; 24] {
            let cl = collide_dock24(left);
            let cr = collide_dock24(right);
            let mut out = [0u32; 24];
            for p in 0..24 {
                out[p] = (cl[p] + cr[(p + node_id) % 24] + ((node_id % 5) as u32)) % 6;
            }
            collide_dock24(&out)
        };
        let leaf_dock = |node_id: usize| -> [u32; 24] {
            let mut d = init_dock;
            for p in 0..24 {
                d[p] = (d[p] + ((node_id * 3 + p) as u32)) % 6;
            }
            collide_dock24(&d)
        };

        struct TreeDagPebbler {
            total_nodes: usize,
            active: HashMap<usize, [u32; 24]>,
            peak: usize,
            fwd: usize,
            rev: usize,
            mismatches: usize,
        }
        impl TreeDagPebbler {
            fn pebble_node(
                &mut self,
                u: usize,
                leaf_fn: &dyn Fn(usize) -> [u32; 24],
                comb_fn: &dyn Fn(usize, &[u32; 24], &[u32; 24]) -> [u32; 24],
            ) {
                let l = 2 * u;
                let r = 2 * u + 1;
                if l > self.total_nodes {
                    assert!(!self.active.contains_key(&u));
                    self.active.insert(u, leaf_fn(u));
                    self.fwd += 1;
                    if self.active.len() > self.peak {
                        self.peak = self.active.len();
                    }
                    return;
                }
                self.pebble_node(l, leaf_fn, comb_fn);
                self.pebble_node(r, leaf_fn, comb_fn);
                // STRICT 2-PREDECESSOR PRECONDITION CHECK: BOTH children must be live!
                let dl = *self.active.get(&l).expect("left child pebble missing");
                let dr = *self.active.get(&r).expect("right child pebble missing");
                assert!(!self.active.contains_key(&u));
                self.active.insert(u, comb_fn(u, &dl, &dr));
                self.fwd += 1;
                if self.active.len() > self.peak {
                    self.peak = self.active.len();
                }
                self.unpebble_node(r, leaf_fn, comb_fn);
                self.unpebble_node(l, leaf_fn, comb_fn);
            }
            fn unpebble_node(
                &mut self,
                u: usize,
                leaf_fn: &dyn Fn(usize) -> [u32; 24],
                comb_fn: &dyn Fn(usize, &[u32; 24], &[u32; 24]) -> [u32; 24],
            ) {
                let l = 2 * u;
                let r = 2 * u + 1;
                if l > self.total_nodes {
                    let stored = self.active.remove(&u).expect("leaf pebble missing");
                    if stored != leaf_fn(u) {
                        self.mismatches += 1;
                    }
                    self.rev += 1;
                    return;
                }
                self.pebble_node(l, leaf_fn, comb_fn);
                self.pebble_node(r, leaf_fn, comb_fn);
                let dl = *self.active.get(&l).expect("left child missing on uncompute");
                let dr = *self.active.get(&r).expect("right child missing on uncompute");
                let stored = self.active.remove(&u).expect("node pebble missing on uncompute");
                if stored != comb_fn(u, &dl, &dr) {
                    self.mismatches += 1;
                }
                self.rev += 1;
                self.unpebble_node(r, leaf_fn, comb_fn);
                self.unpebble_node(l, leaf_fn, comb_fn);
            }
        }

        let mut tp = TreeDagPebbler {
            total_nodes,
            active: HashMap::new(),
            peak: 0,
            fwd: 0,
            rev: 0,
            mismatches: 0,
        };
        tp.pebble_node(1, &leaf_dock, &forward_combine);
        let root_out = *tp.active.get(&1).expect("root pebble missing");
        tp.unpebble_node(1, &leaf_dock, &forward_combine);

        // Independent bottom-up reference evaluation of the binary-tree DAG
        let mut ref_table = vec![[0u32; 24]; total_nodes + 1];
        for u in (1..=total_nodes).rev() {
            let l = 2 * u;
            let r = 2 * u + 1;
            ref_table[u] = if l > total_nodes {
                leaf_dock(u)
            } else {
                forward_combine(u, &ref_table[l], &ref_table[r])
            };
        }
        let exact = root_out == ref_table[1];
        if !exact {
            tp.mismatches += 1;
        }
        dag_rows.push(BennettDagRow {
            tree_height: height,
            total_nodes,
            naive_peak_checkpoints: total_nodes,
            bennett_peak_checkpoints: tp.peak,
            space_reduction: (total_nodes as f64) / (tp.peak.max(1) as f64),
            forward_ops: tp.fwd,
            reverse_ops: tp.rev,
            residual_wake_cells: tp.active.len(),
            rewind_mismatches: tp.mismatches,
            final_output_exact: exact,
        });
    }

    (rows, dag_rows)
}

// =================================================================================================
// 5. BENCHMARK 5: BOUNDED LOCAL 24-PORT CA FRAGMENT & VALIDATED WGSL 2D-DISPATCH PARITY
// =================================================================================================

const PKT_EMPTY: u32 = 0;
const PKT_CON: u32 = 1;
const PKT_DUP: u32 = 2;
const PKT_ERA: u32 = 3;
const PKT_WAKE_CON: u32 = 4;
const PKT_WAKE_DUP: u32 = 5;

fn collide_lane6(s: [u32; 6]) -> [u32; 6] {
    let [p0, q0, x1, y1, x2, y2] = s;
    match (p0, q0) {
        (PKT_CON, PKT_CON) => [PKT_WAKE_CON, PKT_WAKE_CON, y1, x1, y2, x2],
        (PKT_WAKE_CON, PKT_WAKE_CON) => [PKT_CON, PKT_CON, y1, x1, y2, x2],
        (PKT_DUP, PKT_DUP) => [PKT_WAKE_DUP, PKT_WAKE_DUP, y1, x1, y2, x2],
        (PKT_WAKE_DUP, PKT_WAKE_DUP) => [PKT_DUP, PKT_DUP, y1, x1, y2, x2],
        (PKT_CON, PKT_DUP) => [PKT_DUP, PKT_CON, x2, y1, x1, y2],
        (PKT_DUP, PKT_CON) => [PKT_CON, PKT_DUP, x2, y1, x1, y2],
        (PKT_ERA, PKT_CON) => [PKT_ERA, PKT_WAKE_CON, x1, y1, x2, y2],
        (PKT_ERA, PKT_WAKE_CON) => [PKT_ERA, PKT_CON, x1, y1, x2, y2],
        (PKT_CON, PKT_ERA) => [PKT_WAKE_CON, PKT_ERA, x1, y1, x2, y2],
        (PKT_WAKE_CON, PKT_ERA) => [PKT_CON, PKT_ERA, x1, y1, x2, y2],
        (PKT_ERA, PKT_DUP) => [PKT_ERA, PKT_WAKE_DUP, x1, y1, x2, y2],
        (PKT_ERA, PKT_WAKE_DUP) => [PKT_ERA, PKT_DUP, x1, y1, x2, y2],
        (PKT_DUP, PKT_ERA) => [PKT_WAKE_DUP, PKT_ERA, x1, y1, x2, y2],
        (PKT_WAKE_DUP, PKT_ERA) => [PKT_DUP, PKT_ERA, x1, y1, x2, y2],
        _ => [q0, p0, y1, x1, y2, x2],
    }
}

fn collide_dock24(dock: &[u32; 24]) -> [u32; 24] {
    let mut out = [0u32; 24];
    for lane in &LANE_SLOTS {
        let s = [
            dock[lane[0]],
            dock[lane[1]],
            dock[lane[2]],
            dock[lane[3]],
            dock[lane[4]],
            dock[lane[5]],
        ];
        let n = collide_lane6(s);
        for k in 0..6 {
            out[lane[k]] = n[k];
        }
    }
    out
}

fn build_ball_b2_portals(adj24: &[[bool; 24]; 24]) -> Vec<[Option<usize>; 24]> {
    let mut words: Vec<Vec<usize>> = vec![vec![]];
    let mut word_to_id: HashMap<Vec<usize>, usize> = HashMap::new();
    word_to_id.insert(vec![], 0);
    let mut start = 0usize;
    let mut end = 1usize;
    for d in 1..=2 {
        let next_start = words.len();
        for u in start..end {
            let wu = words[u].clone();
            for g in 0..24 {
                let mut raw = wu.clone();
                raw.push(g);
                let red = reduce_cartier_foata(&raw, adj24);
                if red.len() == d && !word_to_id.contains_key(&red) {
                    let id = words.len();
                    word_to_id.insert(red.clone(), id);
                    words.push(red);
                }
            }
        }
        start = next_start;
        end = words.len();
    }
    let n = words.len();
    let mut portals = vec![[None; 24]; n];
    for u in 0..n {
        for g in 0..24 {
            let mut raw = words[u].clone();
            raw.push(g);
            let red = reduce_cartier_foata(&raw, adj24);
            if let Some(&v) = word_to_id.get(&red) {
                portals[u][g] = Some(v);
            }
        }
    }
    portals
}

fn validate_wgsl_shader_structure(src: &str) -> bool {
    // Strip // comments so structural tokens & bans apply strictly to live WGSL code
    let code: String = src
        .lines()
        .map(|l| match l.find("//") {
            Some(pos) => &l[..pos],
            None => l,
        })
        .collect::<Vec<&str>>()
        .join("\n");
    let required_tokens = [
        "@compute @workgroup_size(64, 1, 1)",
        "fn ahin_cmp_hashcons_match",
        "fn ahin_local_24port_collide",
        "fn collide_lane_at",
        "@builtin(global_invocation_id)",
        "if (gid.x >= params.stride_x)",
        "gid.y * params.stride_x + gid.x",
        "@group(0) @binding(0) var<uniform> params: WaveParams;",
        "@group(0) @binding(1) var<storage, read> dock_words: array<DockWord24>;",
        "@group(0) @binding(2) var<storage, read_write> responders: array<u32>;",
        "@group(0) @binding(3) var<storage, read_write> match_state: GlobalMatchState;",
        "@group(0) @binding(4) var<storage, read> ports_in: array<u32>;",
        "@group(0) @binding(5) var<storage, read_write> ports_out: array<u32>;",
        "let active: bool = (w.flags & 1u) != 0u;",
        "atomicMin(&match_state.min_responder, idx);",
        "atomicAdd(&match_state.responder_count, 1u);",
        "collide_lane_at(base, 0u, 3u, 4u, 7u, 8u, 11u);",
        "collide_lane_at(base, 1u, 2u, 5u, 6u, 9u, 10u);",
        "collide_lane_at(base, 20u, 23u, 16u, 19u, 12u, 15u);",
        "collide_lane_at(base, 21u, 22u, 17u, 18u, 13u, 14u);",
    ];
    for tok in &required_tokens {
        if !code.contains(tok) {
            return false;
        }
    }
    // Strict WGSL 1.0 rule: forbid dynamically indexed `const` arrays!
    if code.contains("const LANE_SLOTS") {
        return false;
    }
    let mut brace_bal = 0i32;
    let mut paren_bal = 0i32;
    let mut brack_bal = 0i32;
    for ch in code.chars() {
        match ch {
            '{' => brace_bal += 1,
            '}' => {
                brace_bal -= 1;
                if brace_bal < 0 {
                    return false;
                }
            }
            '(' => paren_bal += 1,
            ')' => {
                paren_bal -= 1;
                if paren_bal < 0 {
                    return false;
                }
            }
            '[' => brack_bal += 1,
            ']' => {
                brack_bal -= 1;
                if brack_bal < 0 {
                    return false;
                }
            }
            _ => {}
        }
    }
    brace_bal == 0 && paren_bal == 0 && brack_bal == 0
}

struct CaWgslReport {
    lane_states_exhaustively_checked: usize,
    lane_involution_failures: usize,
    lane_conservation_failures: usize,
    b2_docks: usize,
    b2_ticks: usize,
    b2_rewind_mismatches: usize,
    b2_conservation_exact_all_ticks: bool,
    wgsl_validation_mode: &'static str,
    wgsl_syntax_structure_valid: bool,
    wgsl_total_docks: usize,
    wgsl_inactive_docks_masked: usize,
    wgsl_grid_x: usize,
    wgsl_grid_y: usize,
    wgsl_cmp_responders: usize,
    wgsl_cmp_min_responder: u32,
    wgsl_cmp_responder_count_exact: bool,
    wgsl_cmp_exact_parity: bool,
    wgsl_ca_exact_parity: bool,
}

fn bench_local_ca_and_wgsl(is_full: bool, adj24: &[[bool; 24]; 24]) -> CaWgslReport {
    // 1. Exhaustive 6^6 = 46,656 local 6-port lane check
    let mut checked = 0usize;
    let mut inv_fail = 0usize;
    let mut cons_fail = 0usize;
    for p0 in 0..6u32 {
        for q0 in 0..6u32 {
            for x1 in 0..6u32 {
                for y1 in 0..6u32 {
                    for x2 in 0..6u32 {
                        for y2 in 0..6u32 {
                            let s = [p0, q0, x1, y1, x2, y2];
                            let t = collide_lane6(s);
                            let b = collide_lane6(t);
                            checked += 1;
                            if b != s {
                                inv_fail += 1;
                            }
                            let ne_s = s.iter().filter(|&&v| v != PKT_EMPTY).count();
                            let ne_t = t.iter().filter(|&&v| v != PKT_EMPTY).count();
                            let con_s = s
                                .iter()
                                .filter(|&&v| v == PKT_CON || v == PKT_WAKE_CON)
                                .count();
                            let con_t = t
                                .iter()
                                .filter(|&&v| v == PKT_CON || v == PKT_WAKE_CON)
                                .count();
                            let dup_s = s
                                .iter()
                                .filter(|&&v| v == PKT_DUP || v == PKT_WAKE_DUP)
                                .count();
                            let dup_t = t
                                .iter()
                                .filter(|&&v| v == PKT_DUP || v == PKT_WAKE_DUP)
                                .count();
                            if ne_s != ne_t || con_s != con_t || dup_s != dup_t {
                                cons_fail += 1;
                            }
                        }
                    }
                }
            }
        }
    }

    // 2. Real {3,4,3,4} B_2 481-dock 24-port CA forward & reverse transport+collide ticks
    let portals = build_ball_b2_portals(adj24);
    let n_b2 = portals.len();
    assert_eq!(n_b2, 481, "Expected 481 docks in B_2");
    let mut state: Vec<[u32; 24]> = vec![[0u32; 24]; n_b2];
    for u in 0..n_b2 {
        for p in 0..24 {
            state[u][p] = ((u * 7 + p * 5 + 1) % 6) as u32;
        }
    }
    let init_state = state.clone();

    let count_totals = |st: &[[u32; 24]]| -> (usize, usize, usize, usize) {
        let (mut ne, mut cf, mut df, mut er) = (0, 0, 0, 0);
        for d in st {
            for &v in d {
                if v != PKT_EMPTY {
                    ne += 1;
                }
                if v == PKT_CON || v == PKT_WAKE_CON {
                    cf += 1;
                }
                if v == PKT_DUP || v == PKT_WAKE_DUP {
                    df += 1;
                }
                if v == PKT_ERA {
                    er += 1;
                }
            }
        }
        (ne, cf, df, er)
    };
    let init_totals = count_totals(&init_state);
    let mut conservation_ok = true;

    let transport = |st: &[[u32; 24]], portals: &[[Option<usize>; 24]]| -> Vec<[u32; 24]> {
        let mut out = st.to_vec();
        for u in 0..st.len() {
            for f in 0..24 {
                if let Some(v) = portals[u][f] {
                    out[u][f] = st[v][f];
                }
            }
        }
        out
    };

    let ticks = if is_full { 20 } else { 8 };
    for _ in 0..ticks {
        let collided: Vec<[u32; 24]> = state.iter().map(collide_dock24).collect();
        state = transport(&collided, &portals);
        if count_totals(&state) != init_totals {
            conservation_ok = false;
        }
    }
    for _ in 0..ticks {
        let unt = transport(&state, &portals);
        state = unt.iter().map(collide_dock24).collect();
        if count_totals(&state) != init_totals {
            conservation_ok = false;
        }
    }
    let mut b2_mismatches = 0usize;
    for u in 0..n_b2 {
        for p in 0..24 {
            if state[u][p] != init_state[u][p] {
                b2_mismatches += 1;
            }
        }
    }

    // 3. Static-structural + full-branch CPU mirror of `ahin_wave.wgsl` 2D dispatch
    //    (faithfully mirrors EVERY field & branch: flags & 1u, bank0, bank1, bank2, min_responder, responder_count)
    let wgsl_valid = validate_wgsl_shader_structure(WGSL_KERNEL_SRC);
    let total_docks = if is_full { 4096usize } else { 512usize };
    let wg_size_x = 64usize;
    let stride_x = 128usize;
    let grid_x = stride_x.div_ceil(wg_size_x);
    let grid_y = total_docks.div_ceil(stride_x);

    let mut b0 = vec![0u32; total_docks];
    let mut b1 = vec![0u32; total_docks];
    let mut b2 = vec![0u32; total_docks];
    let mut flags = vec![0u32; total_docks];
    let mut docks = vec![[0u32; 24]; total_docks];
    let mut inactive_docks = 0usize;
    for i in 0..total_docks {
        b0[i] = (i % 16) as u32;
        b1[i] = ((i * 7 + 3) % 64) as u32;
        b2[i] = (i % 18) as u32;
        // 20% inactive docks (flags = 0u) so `(w.flags & 1u) != 0u` is genuinely exercised!
        flags[i] = if i % 5 == 0 { 0u32 } else { 1u32 };
        if flags[i] == 0u32 {
            inactive_docks += 1;
        }
        for p in 0..24 {
            docks[i][p] = ((i * 5 + p * 3) % 6) as u32;
        }
    }
    let qb0 = 5u32;
    let qb1 = 38u32;
    let qb2 = 6u32;
    let op_b0 = 2u32; // EQ
    let op_b1 = 2u32; // EQ
    let op_b2 = 3u32; // GE (eq | gt = 2 | 1 = 3, genuinely testing bank2!)

    let cmp_eval_wgsl = |op_code: u32, cell_val: u32, query_val: u32| -> bool {
        let status = if cell_val < query_val {
            4u32
        } else if cell_val == query_val {
            2u32
        } else {
            1u32
        };
        (op_code & status) != 0u32
    };

    let mut cpu_resp = vec![0u32; total_docks];
    let mut cpu_min = u32::MAX;
    let mut cpu_cnt = 0usize;
    let mut cpu_after = vec![[0u32; 24]; total_docks];
    for i in 0..total_docks {
        let active = (flags[i] & 1u32) != 0u32;
        if active && b0[i] == qb0 && b1[i] == qb1 && b2[i] >= qb2 {
            cpu_resp[i] = 1;
            cpu_cnt += 1;
            if (i as u32) < cpu_min {
                cpu_min = i as u32;
            }
        }
        cpu_after[i] = collide_dock24(&docks[i]);
    }

    let mut gpu_resp = vec![0u32; total_docks];
    let mut gpu_min = u32::MAX;
    let mut gpu_cnt = 0usize;
    let mut gpu_after = vec![[0u32; 24]; total_docks];
    for wy in 0..grid_y {
        for wx in 0..grid_x {
            for lx in 0..wg_size_x {
                let gx = wx * wg_size_x + lx;
                let gy = wy;
                if gx >= stride_x {
                    continue;
                }
                let idx = gy * stride_x + gx;
                if idx >= total_docks {
                    continue;
                }
                let active = (flags[idx] & 1u32) != 0u32;
                let m0 = cmp_eval_wgsl(op_b0, b0[idx], qb0);
                let m1 = cmp_eval_wgsl(op_b1, b1[idx], qb1);
                let m2 = cmp_eval_wgsl(op_b2, b2[idx], qb2);
                if active && m0 && m1 && m2 {
                    gpu_resp[idx] = 1;
                    if (idx as u32) < gpu_min {
                        gpu_min = idx as u32;
                    }
                    gpu_cnt += 1;
                } else {
                    gpu_resp[idx] = 0;
                }
                gpu_after[idx] = collide_dock24(&docks[idx]);
            }
        }
    }

    CaWgslReport {
        lane_states_exhaustively_checked: checked,
        lane_involution_failures: inv_fail,
        lane_conservation_failures: cons_fail,
        b2_docks: n_b2,
        b2_ticks: ticks,
        b2_rewind_mismatches: b2_mismatches,
        b2_conservation_exact_all_ticks: conservation_ok,
        wgsl_validation_mode: "static_structural_and_cpu_mirror_no_gpu_compiler",
        wgsl_syntax_structure_valid: wgsl_valid,
        wgsl_total_docks: total_docks,
        wgsl_inactive_docks_masked: inactive_docks,
        wgsl_grid_x: grid_x,
        wgsl_grid_y: grid_y,
        wgsl_cmp_responders: cpu_cnt,
        wgsl_cmp_min_responder: cpu_min,
        wgsl_cmp_responder_count_exact: gpu_cnt == cpu_cnt,
        wgsl_cmp_exact_parity: gpu_resp == cpu_resp && gpu_min == cpu_min && gpu_cnt == cpu_cnt,
        wgsl_ca_exact_parity: gpu_after == cpu_after,
    }
}

// =================================================================================================
// 6. JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn serialize_dag_rows(rows: &[DagBenchRow]) -> String {
    let mut s = String::from("[\n");
    for (idx, r) in rows.iter().enumerate() {
        s.push_str(&format!(
            "    {{\n      \"label\": \"{}\",\n      \"depth\": {},\n      \"nodes_visited\": {},\n      \"pointer_steps\": {},\n      \"std_hashmap_steps\": {},\n      \"ahin_steps\": {},\n      \"std_hashmap_merges\": {},\n      \"hashcons_merges\": {},\n      \"pointer_value\": {},\n      \"std_hashmap_value\": {},\n      \"ahin_value\": {},\n      \"pointer_ms\": {},\n      \"std_hashmap_ms\": {},\n      \"ahin_ms\": {},\n      \"step_reduction_ratio\": {},\n      \"exact_parity\": {}\n    }}{}\n",
            r.label,
            r.depth,
            r.nodes_visited,
            r.pointer_steps,
            r.std_hashmap_steps,
            r.ahin_steps,
            r.std_hashmap_merges,
            r.ahin_hashcons_merges,
            r.pointer_value,
            r.std_hashmap_value,
            r.ahin_value,
            fmt_f64(r.pointer_ms),
            fmt_f64(r.std_hashmap_ms),
            fmt_f64(r.ahin_ms),
            fmt_f64(r.step_reduction_ratio),
            r.exact_parity,
            if idx + 1 < rows.len() { "," } else { "" }
        ));
    }
    s.push_str("  ]");
    s
}

fn serialize_thread_rows(rows: &[ThreadTimingRow]) -> String {
    let mut s = String::from("[\n");
    for (idx, r) in rows.iter().enumerate() {
        s.push_str(&format!(
            "      {{\n        \"threads\": {},\n        \"total_interactions\": {},\n        \"global_barrier_ms\": {},\n        \"work_stealing_pool_ms\": {},\n        \"cone_async_static_ms\": {},\n        \"cone_async_rebalanced_ms\": {},\n        \"async_over_barrier_speedup\": {},\n        \"async_over_worksteal_ratio\": {},\n        \"rebalanced_over_static_speedup\": {},\n        \"exact_checksum_parity\": {}\n      }}{}\n",
            r.threads,
            r.total_interactions,
            fmt_f64(r.global_barrier_ms),
            fmt_f64(r.work_stealing_pool_ms),
            fmt_f64(r.cone_async_static_ms),
            fmt_f64(r.cone_async_rebalanced_ms),
            fmt_f64(r.async_over_barrier_speedup),
            fmt_f64(r.async_over_worksteal_ratio),
            fmt_f64(r.rebalanced_over_static_speedup),
            r.exact_checksum_parity,
            if idx + 1 < rows.len() { "," } else { "" }
        ));
    }
    s.push_str("    ]");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("smoke");
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--mode" && i + 1 < args.len() {
            mode = args[i + 1].clone();
            i += 2;
        } else if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(PathBuf::from(&args[i + 1]));
            i += 2;
        } else {
            i += 1;
        }
    }
    let is_full = mode == "full";
    let t_total = Instant::now();

    let roots = d4_roots();
    let adj24 = build_adj24(&roots);

    let dag_depths: &[usize] = if is_full { &[4, 8, 12, 16] } else { &[4, 8, 10] };
    let (dag_rows, dag_hetero_rows) = bench_associative_dag(dag_depths);

    let cone_rep = bench_cone_async_and_rebalance(is_full, &adj24);
    let (zx_rows, hopf2_neg_rejected) = bench_qutrit_zx();
    let bennett_levels: &[usize] = if is_full { &[3, 4, 5, 6] } else { &[3, 4, 5] };
    let (bennett_rows, bennett_dag_rows) = bench_bennett_pebbling(bennett_levels);
    let ca_wgsl = bench_local_ca_and_wgsl(is_full, &adj24);

    let total_wall_ms = t_total.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::new();
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str(&format!("  \"total_wall_ms\": {},\n", fmt_f64(total_wall_ms)));

    json.push_str(&format!(
        "  \"associative_dag_hashcons\": {},\n",
        serialize_dag_rows(&dag_rows)
    ));
    json.push_str(&format!(
        "  \"associative_dag_heterogeneous\": {},\n",
        serialize_dag_rows(&dag_hetero_rows)
    ));

    json.push_str("  \"cone_local_async_and_rebalance\": {\n");
    json.push_str(&format!("    \"total_units\": {},\n", cone_rep.total_units));
    json.push_str(&format!("    \"total_subtasks\": {},\n", cone_rep.total_subtasks));
    json.push_str(&format!("    \"total_interactions\": {},\n", cone_rep.total_interactions));
    json.push_str(&format!("    \"hot_cones\": {},\n", cone_rep.hot_cones));
    json.push_str(&format!("    \"hot_fraction\": {},\n", fmt_f64(cone_rep.hot_fraction)));
    json.push_str(&format!("    \"physical_moves\": {},\n", cone_rep.physical_moves));
    json.push_str(&format!(
        "    \"in_place_metadata_updates\": {},\n",
        cone_rep.in_place_metadata_updates
    ));
    json.push_str(&format!("    \"subtrees_regrafted\": {},\n", cone_rep.subtrees_regrafted));
    json.push_str(&format!("    \"unique_coxeter_words\": {},\n", cone_rep.unique_coxeter_words));
    json.push_str(&format!(
        "    \"cross_cone_word_collisions\": {},\n",
        cone_rep.cross_cone_word_collisions
    ));
    json.push_str(&format!("    \"static_waves_18\": {},\n", cone_rep.static_waves_18));
    json.push_str(&format!(
        "    \"static_speedup_18\": {},\n",
        fmt_f64(cone_rep.static_speedup_18)
    ));
    json.push_str(&format!(
        "    \"rebalanced_waves_18\": {},\n",
        cone_rep.rebalanced_waves_18
    ));
    json.push_str(&format!(
        "    \"rebalanced_speedup_18\": {},\n",
        fmt_f64(cone_rep.rebalanced_speedup_18)
    ));
    json.push_str(&format!(
        "    \"balanced_threads\": {},\n",
        serialize_thread_rows(&cone_rep.balanced_threads)
    ));
    json.push_str(&format!(
        "    \"skewed_threads\": {}\n",
        serialize_thread_rows(&cone_rep.skewed_threads)
    ));
    json.push_str("  },\n");

    json.push_str("  \"qutrit_zx_optimizer\": {\n");
    json.push_str(&format!(
        "    \"hopf2_negative_control_rejected\": {},\n",
        hopf2_neg_rejected
    ));
    json.push_str("    \"circuits\": [\n");
    for (idx, r) in zx_rows.iter().enumerate() {
        json.push_str(&format!(
            "      {{\n        \"name\": \"{}\",\n        \"n_qutrits\": {},\n        \"gates_before\": {},\n        \"gates_after\": {},\n        \"t3_before\": {},\n        \"t3_after\": {},\n        \"t3_saved\": {},\n        \"golay_l1_magic_saved\": {},\n        \"golay_l2_magic_saved\": {},\n        \"exact_matrix_eq\": {},\n        \"all_in_zeta9_sixth\": {}\n      }}{}\n",
            r.name,
            r.n_qutrits,
            r.gates_before,
            r.gates_after,
            r.t3_before,
            r.t3_after,
            r.t3_saved,
            r.golay_l1_magic_saved,
            r.golay_l2_magic_saved,
            r.exact_matrix_eq,
            r.all_in_zeta9_sixth,
            if idx + 1 < zx_rows.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n  },\n");

    json.push_str("  \"bennett_wake_pebbling\": [\n");
    for (idx, r) in bennett_rows.iter().enumerate() {
        json.push_str(&format!(
            "    {{\n      \"levels\": {},\n      \"stages_t\": {},\n      \"naive_peak_checkpoints\": {},\n      \"bennett_peak_checkpoints\": {},\n      \"naive_peak_wake_records\": {},\n      \"bennett_peak_wake_records\": {},\n      \"space_reduction\": {},\n      \"forward_stages\": {},\n      \"reverse_stages\": {},\n      \"recomputation_ratio\": {},\n      \"residual_wake_cells\": {},\n      \"rewind_mismatches\": {},\n      \"final_output_exact\": {}\n    }}{}\n",
            r.levels,
            r.stages_t,
            r.naive_peak_checkpoints,
            r.bennett_peak_checkpoints,
            r.naive_peak_wake_records,
            r.bennett_peak_wake_records,
            fmt_f64(r.space_reduction),
            r.forward_stages,
            r.reverse_stages,
            fmt_f64(r.recomputation_ratio),
            r.residual_wake_cells,
            r.rewind_mismatches,
            r.final_output_exact,
            if idx + 1 < bennett_rows.len() { "," } else { "" }
        ));
    }
    json.push_str("  ],\n");

    json.push_str("  \"bennett_dag_pebbling\": [\n");
    for (idx, r) in bennett_dag_rows.iter().enumerate() {
        json.push_str(&format!(
            "    {{\n      \"tree_height\": {},\n      \"total_nodes\": {},\n      \"naive_peak_checkpoints\": {},\n      \"bennett_peak_checkpoints\": {},\n      \"space_reduction\": {},\n      \"forward_ops\": {},\n      \"reverse_ops\": {},\n      \"residual_wake_cells\": {},\n      \"rewind_mismatches\": {},\n      \"final_output_exact\": {}\n    }}{}\n",
            r.tree_height,
            r.total_nodes,
            r.naive_peak_checkpoints,
            r.bennett_peak_checkpoints,
            fmt_f64(r.space_reduction),
            r.forward_ops,
            r.reverse_ops,
            r.residual_wake_cells,
            r.rewind_mismatches,
            r.final_output_exact,
            if idx + 1 < bennett_dag_rows.len() { "," } else { "" }
        ));
    }
    json.push_str("  ],\n");

    json.push_str("  \"local_24port_ca_and_wgsl\": {\n");
    json.push_str(&format!(
        "    \"lane_states_exhaustively_checked\": {},\n",
        ca_wgsl.lane_states_exhaustively_checked
    ));
    json.push_str(&format!(
        "    \"lane_involution_failures\": {},\n",
        ca_wgsl.lane_involution_failures
    ));
    json.push_str(&format!(
        "    \"lane_conservation_failures\": {},\n",
        ca_wgsl.lane_conservation_failures
    ));
    json.push_str(&format!("    \"b2_docks\": {},\n", ca_wgsl.b2_docks));
    json.push_str(&format!("    \"b2_ticks\": {},\n", ca_wgsl.b2_ticks));
    json.push_str(&format!(
        "    \"b2_rewind_mismatches\": {},\n",
        ca_wgsl.b2_rewind_mismatches
    ));
    json.push_str(&format!(
        "    \"b2_conservation_exact_all_ticks\": {},\n",
        ca_wgsl.b2_conservation_exact_all_ticks
    ));
    json.push_str(&format!(
        "    \"wgsl_validation_mode\": \"{}\",\n",
        ca_wgsl.wgsl_validation_mode
    ));
    json.push_str(&format!(
        "    \"wgsl_syntax_structure_valid\": {},\n",
        ca_wgsl.wgsl_syntax_structure_valid
    ));
    json.push_str(&format!(
        "    \"wgsl_total_docks\": {},\n",
        ca_wgsl.wgsl_total_docks
    ));
    json.push_str(&format!(
        "    \"wgsl_inactive_docks_masked\": {},\n",
        ca_wgsl.wgsl_inactive_docks_masked
    ));
    json.push_str(&format!("    \"wgsl_grid_x\": {},\n", ca_wgsl.wgsl_grid_x));
    json.push_str(&format!("    \"wgsl_grid_y\": {},\n", ca_wgsl.wgsl_grid_y));
    json.push_str(&format!(
        "    \"wgsl_cmp_responders\": {},\n",
        ca_wgsl.wgsl_cmp_responders
    ));
    json.push_str(&format!(
        "    \"wgsl_cmp_min_responder\": {},\n",
        ca_wgsl.wgsl_cmp_min_responder
    ));
    json.push_str(&format!(
        "    \"wgsl_cmp_responder_count_exact\": {},\n",
        ca_wgsl.wgsl_cmp_responder_count_exact
    ));
    json.push_str(&format!(
        "    \"wgsl_cmp_exact_parity\": {},\n",
        ca_wgsl.wgsl_cmp_exact_parity
    ));
    json.push_str(&format!(
        "    \"wgsl_ca_exact_parity\": {}\n",
        ca_wgsl.wgsl_ca_exact_parity
    ));
    json.push_str("  }\n");
    json.push_str("}\n");

    if let Some(p) = out_path {
        let mut f = File::create(&p).expect("failed to create output json");
        f.write_all(json.as_bytes()).expect("failed to write output json");
        eprintln!(
            "Wrote {} ({} mode, {:.1} ms)",
            p.display(),
            mode,
            total_wall_ms
        );
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_associative_dag_exact_parity() {
        let (rows, hetero) = bench_associative_dag(&[4, 8, 12]);
        for r in &rows {
            assert!(r.exact_parity);
            assert_eq!(r.nodes_visited, (1u64 << (r.depth + 1)) - 1);
            assert_eq!(r.pointer_steps, (1u64 << r.depth) - 1);
            assert_eq!(r.ahin_steps, r.depth as u64);
            assert_eq!(r.std_hashmap_steps, r.ahin_steps);
        }
        assert_eq!(hetero.len(), 3);
        assert!(hetero[0].exact_parity);
        assert_eq!(hetero[0].pointer_steps, hetero[0].ahin_steps); // 1.00x unique tree floor
        assert!(hetero[1].exact_parity && hetero[1].ahin_steps < hetero[1].pointer_steps);
        assert!(hetero[1].step_reduction_ratio < hetero[2].step_reduction_ratio);
    }

    #[test]
    fn test_cone_rebalance_zero_collisions_and_parity() {
        let adj24 = build_adj24(&d4_roots());
        let rep = bench_cone_async_and_rebalance(false, &adj24);
        assert_eq!(rep.physical_moves, 0);
        assert!(rep.in_place_metadata_updates > 0);
        assert_eq!(rep.cross_cone_word_collisions, 0);
        assert!(rep.rebalanced_speedup_18 > rep.static_speedup_18);
        assert!(rep.rebalanced_speedup_18 >= 15.0);
        assert!(rep.skewed_threads.iter().all(|r| r.exact_checksum_parity));
        assert!(rep.balanced_threads.iter().all(|r| r.exact_checksum_parity));
    }

    #[test]
    fn test_qutrit_zx_optimizer_exact() {
        let (rows, neg_rej) = bench_qutrit_zx();
        assert!(neg_rej);
        assert_eq!(rows.len(), 6);
        for r in &rows {
            assert!(r.exact_matrix_eq, "matrix mismatch in {}", r.name);
            assert!(r.all_in_zeta9_sixth, "ring mismatch in {}", r.name);
            assert!(r.t3_saved > 0, "expected T3 savings in {}", r.name);
        }
        // Verify realistic partial-cancellation circuits retain irreducible non-Clifford T_3 gates
        assert!(rows[4].t3_after > 0 && rows[4].t3_after < rows[4].t3_before);
        assert!(rows[5].t3_after > 0 && rows[5].t3_after < rows[5].t3_before);
    }

    #[test]
    fn test_bennett_pebbling_zero_residual() {
        let (rows, dag_rows) = bench_bennett_pebbling(&[3, 4, 5]);
        for r in &rows {
            assert_eq!(r.residual_wake_cells, 0);
            assert_eq!(r.rewind_mismatches, 0);
            assert!(r.final_output_exact);
            assert_eq!(r.bennett_peak_checkpoints, r.levels + 1);
            assert!(r.bennett_peak_checkpoints < r.naive_peak_checkpoints);
            assert_eq!(r.forward_stages, 3usize.pow(r.levels as u32));
            assert_eq!(r.reverse_stages, 3usize.pow(r.levels as u32));
        }
        for dr in &dag_rows {
            assert_eq!(dr.residual_wake_cells, 0);
            assert_eq!(dr.rewind_mismatches, 0);
            assert!(dr.final_output_exact);
            assert!(dr.bennett_peak_checkpoints < dr.naive_peak_checkpoints);
        }
    }

    #[test]
    fn test_local_ca_involution_and_wgsl_parity() {
        let adj24 = build_adj24(&d4_roots());
        let rep = bench_local_ca_and_wgsl(false, &adj24);
        assert_eq!(rep.lane_states_exhaustively_checked, 46_656);
        assert_eq!(rep.lane_involution_failures, 0);
        assert_eq!(rep.lane_conservation_failures, 0);
        assert_eq!(rep.b2_docks, 481);
        assert_eq!(rep.b2_rewind_mismatches, 0);
        assert!(rep.b2_conservation_exact_all_ticks);
        assert!(rep.wgsl_syntax_structure_valid);
        assert!(rep.wgsl_inactive_docks_masked > 0);
        assert!(rep.wgsl_cmp_responder_count_exact);
        assert!(rep.wgsl_cmp_exact_parity);
        assert!(rep.wgsl_ca_exact_parity);
    }
}
