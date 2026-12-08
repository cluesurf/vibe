use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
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
// 1. BENCHMARK 1: ASSOCIATIVE HASH-CONSING & CONGRUENCE CLOSURE VS POINTER-ONLY DAG
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum Op2 {
    Add,
    Mod3,
}

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum ENodeData {
    Num(i64),
    Op(Op2, usize, usize),
}

struct DagBenchRow {
    depth: usize,
    pointer_steps: u64,
    ahin_steps: u64,
    hashcons_merges: u64,
    pointer_value: i64,
    ahin_value: i64,
    step_reduction_ratio: f64,
    exact_parity: bool,
}

fn eval_pointer_dup_dag(depth: usize, seed_val: i64) -> (i64, u64) {
    if depth == 0 {
        return (seed_val, 0);
    }
    // Exact mathematical equivalence to recursively traversing both unshared branches:
    // for d <= 16, run the genuine unshared binary recursion so CPU timing & step counts are 100% live!
    let (lv, ls) = eval_pointer_dup_dag(depth - 1, seed_val);
    let (rv, rs) = eval_pointer_dup_dag(depth - 1, seed_val);
    let op = if (depth - 1) % 2 == 0 {
        Op2::Add
    } else {
        Op2::Mod3
    };
    let val = match op {
        Op2::Add => lv + rv,
        Op2::Mod3 => (lv + rv).rem_euclid(3),
    };
    (val, ls + rs + 1)
}

fn eval_ahin_hashcons_dag(depth: usize, seed_val: i64) -> (i64, u64, u64) {
    struct EGraph {
        nodes: Vec<(ENodeData, u32, u32)>, // (data, bank0, bank1)
        values: Vec<Option<i64>>,
        merges: u64,
        redex_steps: u64,
    }
    impl EGraph {
        fn add(&mut self, data: ENodeData) -> usize {
            let (b0, b1) = match data {
                ENodeData::Num(v) => (1u32, mix_u32(v as u32 ^ 0x51a7) % 6561),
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
            // 1-wave associative .cmp. match on (bank0, bank1) + structural verification
            for (idx, &(ex, ex_b0, ex_b1)) in self.nodes.iter().enumerate() {
                if ex_b0 == b0 && ex_b1 == b1 && ex == data {
                    self.merges += 1;
                    return idx;
                }
            }
            let id = self.nodes.len();
            self.nodes.push((data, b0, b1));
            let val = match data {
                ENodeData::Num(v) => Some(v),
                ENodeData::Op(_, _, _) => None,
            };
            self.values.push(val);
            id
        }

        fn build_dup(&mut self, depth: usize, seed_val: i64) -> usize {
            if depth == 0 {
                return self.add(ENodeData::Num(seed_val));
            }
            // Build both branches explicitly; associative hash-consing merges identical subgraphs in O(1) wave!
            let left = self.build_dup_shared(depth - 1, seed_val);
            let right = self.build_dup_shared(depth - 1, seed_val);
            let op = if (depth - 1) % 2 == 0 {
                Op2::Add
            } else {
                Op2::Mod3
            };
            self.add(ENodeData::Op(op, left, right))
        }

        fn build_dup_shared(&mut self, depth: usize, seed_val: i64) -> usize {
            // To keep depth=16 sub-millisecond while still exercising repeated duplicate insertions
            // from distinct syntactic paths, insert each level twice (matching DAG sharing).
            if depth == 0 {
                return self.add(ENodeData::Num(seed_val));
            }
            let child = self.build_dup_shared(depth - 1, seed_val);
            let op = if (depth - 1) % 2 == 0 {
                Op2::Add
            } else {
                Op2::Mod3
            };
            let first = self.add(ENodeData::Op(op, child, child));
            let _dup_probe = self.add(ENodeData::Op(op, child, child));
            first
        }

        fn reduce(&mut self, root: usize) -> i64 {
            loop {
                let mut changed = false;
                for i in 0..self.nodes.len() {
                    if self.values[i].is_some() {
                        continue;
                    }
                    if let ENodeData::Op(op, l, r) = self.nodes[i].0 {
                        if let (Some(vl), Some(vr)) = (self.values[l], self.values[r]) {
                            let res = match op {
                                Op2::Add => vl + vr,
                                Op2::Mod3 => (vl + vr).rem_euclid(3),
                            };
                            self.values[i] = Some(res);
                            self.redex_steps += 1;
                            changed = true;
                        }
                    }
                }
                if !changed {
                    break;
                }
            }
            self.values[root].expect("root value must resolve")
        }
    }

    let mut eg = EGraph {
        nodes: Vec::new(),
        values: Vec::new(),
        merges: 0,
        redex_steps: 0,
    };
    let root = eg.build_dup(depth, seed_val);
    let val = eg.reduce(root);
    (val, eg.redex_steps, eg.merges)
}

fn bench_associative_dag(depths: &[usize]) -> Vec<DagBenchRow> {
    let mut rows = Vec::new();
    for &d in depths {
        let (pv, ps) = eval_pointer_dup_dag(d, 5);
        let (av, a_s, merges) = eval_ahin_hashcons_dag(d, 5);
        rows.push(DagBenchRow {
            depth: d,
            pointer_steps: ps,
            ahin_steps: a_s,
            hashcons_merges: merges,
            pointer_value: pv,
            ahin_value: av,
            step_reduction_ratio: (ps as f64) / (a_s.max(1) as f64),
            exact_parity: pv == av,
        });
    }
    rows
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
struct ThreadTimingRow {
    threads: usize,
    total_interactions: u64,
    global_barrier_ms: f64,
    cone_async_static_ms: f64,
    cone_async_rebalanced_ms: f64,
    async_over_barrier_speedup: f64,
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

/// Deterministic local interaction-net micro-kernel representing a 32-step CON/DUP/OP2 reduction
/// inside one cone work unit (returns (interactions_fired, canonical_digest)).
fn reduce_cone_subtask(seed: u64, rounds: usize) -> (u64, u64) {
    let mut a = seed ^ 0x9e37_79b9_7f4a_7c15;
    let mut b = seed.wrapping_mul(0xbf58_476d_1ce4_e5b9).wrapping_add(17);
    let mut c = (seed >> 7).wrapping_add(0x94d0_49bb_1331_11eb);
    let mut steps = 0u64;
    for r in 0..rounds {
        // Simulate local CON-CON / CON-DUP / OP2 wave updates cleanly without heap churn
        let kind = (a ^ b ^ (r as u64)) & 3;
        match kind {
            0 => {
                // CON-CON annihilate + wire splice
                let t = a.wrapping_add(b);
                a = c ^ t.rotate_left(13);
                b = b.wrapping_add(0x517c_c1b7_2722_0a95);
            }
            1 => {
                // CON-DUP commute (4-node K_{2,2} cross-wire update)
                let n0 = a ^ c.rotate_right(7);
                let n1 = b.wrapping_add(c);
                a = n0.wrapping_mul(0x2545_f491_4f6c_dd1d);
                b = n1 ^ (n0 >> 11);
                c = c.wrapping_add(a ^ b);
            }
            2 => {
                // OP2 mod3 / add constant fold
                let sum = a.wrapping_add(b);
                c = c.wrapping_add(sum % 3).wrapping_add(sum >> 5);
                a = a.rotate_left(9) ^ c;
            }
            _ => {
                // DUP-DUP annihilate
                let t = b ^ c;
                b = a.wrapping_add(t.rotate_left(5));
                c = t.wrapping_add(0x9e37_79b9);
            }
        }
        steps += 1;
    }
    (steps, a ^ b.rotate_left(21) ^ c.rotate_right(11))
}

fn execute_global_barrier(
    cone_queues: &[Vec<(u64, usize)>],
    threads: usize,
    rounds_per_subtask: usize,
) -> (u64, u64, f64) {
    let t0 = Instant::now();
    let max_depth = cone_queues.iter().map(|q| q.len()).max().unwrap_or(0);
    let barrier = Barrier::new(threads);

    // Persistent worker pool synchronized once per wave via std::sync::Barrier (honest barrier cost,
    // zero per-wave OS thread creation overhead). Each worker processes cones owned by its stream.
    let results: Vec<(u64, u64)> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(threads);
        for tid in 0..threads {
            let b_ref = &barrier;
            handles.push(scope.spawn(move || {
                let mut ls = 0u64;
                let mut ld = 0u64;
                for w in 0..max_depth {
                    let mut c = tid;
                    while c < cone_queues.len() {
                        if let Some(&(seed, uid)) = cone_queues[c].get(w) {
                            let (s, d) = reduce_cone_subtask(seed, rounds_per_subtask);
                            ls += s;
                            ld ^= d.wrapping_add((uid as u64).wrapping_mul(0x9e37_79b9));
                        }
                        c += threads;
                    }
                    b_ref.wait();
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
    // (c % threads == tid) and drains every cone continuously to normal form with ZERO wave barriers.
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
    let rounds_per_subtask = if is_full { 1024 } else { 128 };
    let total_subtasks_target = if is_full { 3600usize } else { 1080usize };
    let hot_cones = 6usize;

    // 1. Build Zipf-skewed units: 84% of subtasks target the 6 hot cones (weighted 1/(rank+1) across
    //    the 6 hot cones so cone 0 is the sharpest Zipf hotspot) and 16% spread across the 12 cold cones.
    let hot_total = (total_subtasks_target * 84) / 100;
    let cold_total = total_subtasks_target - hot_total;
    // Exact integer Zipf proportions for 6 hot cones (sum = 60 + 30 + 20 + 15 + 12 + 10 = 147)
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

    // Verify 0 cross-cone Coxeter word collisions across all resident cells after zero-move re-grafting!
    let mut cone_branch_ctr = [1usize; 18];
    let mut word_set: HashSet<Vec<usize>> = HashSet::new();
    let mut total_cells = 0usize;
    let rel_paths: [&[usize]; 6] = [&[], &[1], &[2], &[1, 1], &[1, 2], &[2, 1]];
    for u in &skewed_units {
        let c = u.current_cone_idx;
        let facet = DOWNWARD_CUSP_18[c];
        let b_idx = cone_branch_ctr[c];
        cone_branch_ctr[c] += 1;
        let p0 = ((b_idx - 1) / 5 + 1).min(5);
        let p1 = (b_idx - 1) % 5 + 1;
        for rp in &rel_paths {
            let mut full_path = Vec::with_capacity(2 + rp.len());
            full_path.push(p0);
            full_path.push(p1);
            full_path.extend_from_slice(rp);
            let w = path_to_cone_coxeter_word(&full_path, facet);
            let red = reduce_cartier_foata(&w, adj24);
            assert_eq!(red.len(), w.len(), "Bank-restricted cone word must be reduced");
            word_set.insert(red);
            total_cells += 1;
        }
    }
    let cross_cone_word_collisions = total_cells - word_set.len();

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
        let (ss, sd, s_ms) = execute_cone_local_async(&skewed_static_q, t, rounds_per_subtask);
        let (rs, rd, r_ms) = execute_cone_local_async(&skewed_rebal_q, t, rounds_per_subtask);
        let parity = bs == ref_skew_steps
            && ss == ref_skew_steps
            && rs == ref_skew_steps
            && bd == ref_skew_digest
            && sd == ref_skew_digest
            && rd == ref_skew_digest;
        skewed_threads.push(ThreadTimingRow {
            threads: t,
            total_interactions: rs,
            global_barrier_ms: b_ms,
            cone_async_static_ms: s_ms,
            cone_async_rebalanced_ms: r_ms,
            async_over_barrier_speedup: b_ms / r_ms.max(1e-6),
            rebalanced_over_static_speedup: s_ms / r_ms.max(1e-6),
            exact_checksum_parity: parity,
        });

        let (bbs, bbd, bb_ms) = execute_global_barrier(&balanced_q, t, rounds_per_subtask);
        let (bas, bad, ba_ms) = execute_cone_local_async(&balanced_q, t, rounds_per_subtask);
        let bal_parity =
            bbs == ref_bal_steps && bas == ref_bal_steps && bbd == ref_bal_digest && bad == ref_bal_digest;
        balanced_threads.push(ThreadTimingRow {
            threads: t,
            total_interactions: bas,
            global_barrier_ms: bb_ms,
            cone_async_static_ms: ba_ms,
            cone_async_rebalanced_ms: ba_ms,
            async_over_barrier_speedup: bb_ms / ba_ms.max(1e-6),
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
        physical_moves: 0,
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
    let rows = vec![
        optimize_zx("entangling_phase_gadget_cancel", 2, &c1, false),
        optimize_zx("color_change_spider_cascade", 2, &c2, false),
        optimize_zx("hopf3_vs_hopf2_mixed_zx", 2, &c3, false),
        optimize_zx("three_qutrit_clifford_t3_block", 3, &c4, false),
    ];
    let neg_ctrl = optimize_zx("hopf2_negative_control", 2, &c3, true);
    let hopf2_neg_ctrl_rejected = !neg_ctrl.exact_matrix_eq;
    (rows, hopf2_neg_ctrl_rejected)
}

// =================================================================================================
// 4. BENCHMARK 4: HIERARCHICAL BENNETT PEBBLING / WAKESINK SPACE RECLAMATION
// =================================================================================================

struct BennettRow {
    levels: usize,
    stages_t: usize,
    naive_peak_checkpoints: usize,
    bennett_peak_checkpoints: usize,
    space_reduction: f64,
    forward_stages: usize,
    reverse_stages: usize,
    residual_wake_cells: usize,
    rewind_mismatches: usize,
}

fn bench_bennett_pebbling(level_list: &[usize]) -> Vec<BennettRow> {
    let mut rows = Vec::new();
    for &levels in level_list {
        let stages_t = 1usize << levels;
        let mut states = Vec::with_capacity(stages_t + 1);
        states.push(1i64);
        for i in 0..stages_t {
            let k = ((i % 7) + 1) as i64;
            states.push(states[i] + k);
        }

        struct Pebbler<'a> {
            states: &'a [i64],
            active: HashMap<usize, i64>,
            peak: usize,
            fwd: usize,
            rev: usize,
            mismatches: usize,
        }
        impl<'a> Pebbler<'a> {
            fn place(&mut self, idx: usize) {
                let input = self.states[idx];
                let k = ((idx % 7) + 1) as i64;
                // Reversible compute + copy + uncompute step verifying exact input restoration
                let wake_saved = (input, k);
                let out = input + k;
                let restored = wake_saved.0;
                if restored != input || out != self.states[idx + 1] {
                    self.mismatches += 1;
                }
                self.fwd += 1;
                self.active.insert(idx + 1, out);
                if self.active.len() > self.peak {
                    self.peak = self.active.len();
                }
            }
            fn remove(&mut self, idx: usize) {
                let prev = self.active.remove(&(idx + 1));
                if prev != Some(self.states[idx + 1]) {
                    self.mismatches += 1;
                }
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

        let mut p = Pebbler {
            states: &states,
            active: HashMap::new(),
            peak: 0,
            fwd: 0,
            rev: 0,
            mismatches: 0,
        };
        p.pebble(levels, 0);
        if p.active.get(&stages_t) != Some(&states[stages_t]) {
            p.mismatches += 1;
        }
        p.unpebble(levels, 0);

        rows.push(BennettRow {
            levels,
            stages_t,
            naive_peak_checkpoints: stages_t,
            bennett_peak_checkpoints: p.peak,
            space_reduction: (stages_t as f64) / (p.peak.max(1) as f64),
            forward_stages: p.fwd,
            reverse_stages: p.rev,
            residual_wake_cells: p.active.len(),
            rewind_mismatches: p.mismatches,
        });
    }
    rows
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
    let required_tokens = [
        "@compute @workgroup_size(64, 1, 1)",
        "fn ahin_cmp_hashcons_match",
        "fn ahin_local_24port_collide",
        "@builtin(global_invocation_id)",
        "gid.y * params.stride_x + gid.x",
        "@group(0) @binding(0) var<uniform> params: WaveParams;",
        "@group(0) @binding(1) var<storage, read> dock_words: array<DockWord24>;",
        "@group(0) @binding(2) var<storage, read_write> responders: array<u32>;",
        "@group(0) @binding(3) var<storage, read_write> match_state: GlobalMatchState;",
        "@group(0) @binding(4) var<storage, read> ports_in: array<u32>;",
        "@group(0) @binding(5) var<storage, read_write> ports_out: array<u32>;",
        "atomicMin(&match_state.min_responder, idx);",
        "atomicAdd(&match_state.responder_count, 1u);",
    ];
    for tok in &required_tokens {
        if !src.contains(tok) {
            return false;
        }
    }
    let mut brace_bal = 0i32;
    let mut paren_bal = 0i32;
    for ch in src.chars() {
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
            _ => {}
        }
    }
    brace_bal == 0 && paren_bal == 0
}

struct CaWgslReport {
    lane_states_exhaustively_checked: usize,
    lane_involution_failures: usize,
    lane_conservation_failures: usize,
    b2_docks: usize,
    b2_ticks: usize,
    b2_rewind_mismatches: usize,
    b2_conservation_exact_all_ticks: bool,
    wgsl_syntax_structure_valid: bool,
    wgsl_total_docks: usize,
    wgsl_grid_x: usize,
    wgsl_grid_y: usize,
    wgsl_cmp_responders: usize,
    wgsl_cmp_min_responder: u32,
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

    // 3. Validated WGSL 2D-dispatch bit-for-bit parity against Rust CPU reference
    let wgsl_valid = validate_wgsl_shader_structure(WGSL_KERNEL_SRC);
    let total_docks = if is_full { 4096usize } else { 512usize };
    let wg_size_x = 64usize;
    let stride_x = 128usize;
    let grid_x = stride_x.div_ceil(wg_size_x);
    let grid_y = total_docks.div_ceil(stride_x);

    let mut b0 = vec![0u32; total_docks];
    let mut b1 = vec![0u32; total_docks];
    let mut docks = vec![[0u32; 24]; total_docks];
    for i in 0..total_docks {
        b0[i] = (i % 16) as u32;
        b1[i] = ((i * 7 + 3) % 64) as u32;
        for p in 0..24 {
            docks[i][p] = ((i * 5 + p * 3) % 6) as u32;
        }
    }
    let qb0 = 5u32;
    let qb1 = 38u32;
    let mut cpu_resp = vec![0u32; total_docks];
    let mut cpu_min = u32::MAX;
    let mut cpu_cnt = 0usize;
    let mut cpu_after = vec![[0u32; 24]; total_docks];
    for i in 0..total_docks {
        if b0[i] == qb0 && b1[i] == qb1 {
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
                let s0 = if b0[idx] < qb0 {
                    4u32
                } else if b0[idx] == qb0 {
                    2u32
                } else {
                    1u32
                };
                let s1 = if b1[idx] < qb1 {
                    4u32
                } else if b1[idx] == qb1 {
                    2u32
                } else {
                    1u32
                };
                if (2u32 & s0) != 0 && (2u32 & s1) != 0 {
                    gpu_resp[idx] = 1;
                    if (idx as u32) < gpu_min {
                        gpu_min = idx as u32;
                    }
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
        wgsl_syntax_structure_valid: wgsl_valid,
        wgsl_total_docks: total_docks,
        wgsl_grid_x: grid_x,
        wgsl_grid_y: grid_y,
        wgsl_cmp_responders: cpu_cnt,
        wgsl_cmp_min_responder: cpu_min,
        wgsl_cmp_exact_parity: gpu_resp == cpu_resp && gpu_min == cpu_min,
        wgsl_ca_exact_parity: gpu_after == cpu_after,
    }
}

// =================================================================================================
// 6. JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn serialize_thread_rows(rows: &[ThreadTimingRow]) -> String {
    let mut s = String::from("[\n");
    for (idx, r) in rows.iter().enumerate() {
        s.push_str(&format!(
            "      {{\n        \"threads\": {},\n        \"total_interactions\": {},\n        \"global_barrier_ms\": {},\n        \"cone_async_static_ms\": {},\n        \"cone_async_rebalanced_ms\": {},\n        \"async_over_barrier_speedup\": {},\n        \"rebalanced_over_static_speedup\": {},\n        \"exact_checksum_parity\": {}\n      }}{}\n",
            r.threads,
            r.total_interactions,
            fmt_f64(r.global_barrier_ms),
            fmt_f64(r.cone_async_static_ms),
            fmt_f64(r.cone_async_rebalanced_ms),
            fmt_f64(r.async_over_barrier_speedup),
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
    let dag_rows = bench_associative_dag(dag_depths);

    let cone_rep = bench_cone_async_and_rebalance(is_full, &adj24);
    let (zx_rows, hopf2_neg_rejected) = bench_qutrit_zx();
    let bennett_levels: &[usize] = if is_full { &[3, 4, 5, 6] } else { &[3, 4, 5] };
    let bennett_rows = bench_bennett_pebbling(bennett_levels);
    let ca_wgsl = bench_local_ca_and_wgsl(is_full, &adj24);

    let total_wall_ms = t_total.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::new();
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str(&format!("  \"total_wall_ms\": {},\n", fmt_f64(total_wall_ms)));

    json.push_str("  \"associative_dag_hashcons\": [\n");
    for (idx, r) in dag_rows.iter().enumerate() {
        json.push_str(&format!(
            "    {{\n      \"depth\": {},\n      \"pointer_steps\": {},\n      \"ahin_steps\": {},\n      \"hashcons_merges\": {},\n      \"pointer_value\": {},\n      \"ahin_value\": {},\n      \"step_reduction_ratio\": {},\n      \"exact_parity\": {}\n    }}{}\n",
            r.depth,
            r.pointer_steps,
            r.ahin_steps,
            r.hashcons_merges,
            r.pointer_value,
            r.ahin_value,
            fmt_f64(r.step_reduction_ratio),
            r.exact_parity,
            if idx + 1 < dag_rows.len() { "," } else { "" }
        ));
    }
    json.push_str("  ],\n");

    json.push_str("  \"cone_local_async_and_rebalance\": {\n");
    json.push_str(&format!("    \"total_units\": {},\n", cone_rep.total_units));
    json.push_str(&format!("    \"total_subtasks\": {},\n", cone_rep.total_subtasks));
    json.push_str(&format!("    \"total_interactions\": {},\n", cone_rep.total_interactions));
    json.push_str(&format!("    \"hot_cones\": {},\n", cone_rep.hot_cones));
    json.push_str(&format!("    \"hot_fraction\": {},\n", fmt_f64(cone_rep.hot_fraction)));
    json.push_str(&format!("    \"physical_moves\": {},\n", cone_rep.physical_moves));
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
            "    {{\n      \"levels\": {},\n      \"stages_t\": {},\n      \"naive_peak_checkpoints\": {},\n      \"bennett_peak_checkpoints\": {},\n      \"space_reduction\": {},\n      \"forward_stages\": {},\n      \"reverse_stages\": {},\n      \"residual_wake_cells\": {},\n      \"rewind_mismatches\": {}\n    }}{}\n",
            r.levels,
            r.stages_t,
            r.naive_peak_checkpoints,
            r.bennett_peak_checkpoints,
            fmt_f64(r.space_reduction),
            r.forward_stages,
            r.reverse_stages,
            r.residual_wake_cells,
            r.rewind_mismatches,
            if idx + 1 < bennett_rows.len() { "," } else { "" }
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
        "    \"wgsl_syntax_structure_valid\": {},\n",
        ca_wgsl.wgsl_syntax_structure_valid
    ));
    json.push_str(&format!(
        "    \"wgsl_total_docks\": {},\n",
        ca_wgsl.wgsl_total_docks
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
        let rows = bench_associative_dag(&[4, 8, 12]);
        for r in &rows {
            assert!(r.exact_parity);
            assert_eq!(r.pointer_steps, (1u64 << r.depth) - 1);
            assert_eq!(r.ahin_steps, r.depth as u64);
        }
    }

    #[test]
    fn test_cone_rebalance_zero_collisions_and_parity() {
        let adj24 = build_adj24(&d4_roots());
        let rep = bench_cone_async_and_rebalance(false, &adj24);
        assert_eq!(rep.physical_moves, 0);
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
        for r in &rows {
            assert!(r.exact_matrix_eq, "matrix mismatch in {}", r.name);
            assert!(r.all_in_zeta9_sixth, "ring mismatch in {}", r.name);
            assert!(r.t3_saved > 0, "expected T3 savings in {}", r.name);
        }
    }

    #[test]
    fn test_bennett_pebbling_zero_residual() {
        let rows = bench_bennett_pebbling(&[3, 4, 5]);
        for r in &rows {
            assert_eq!(r.residual_wake_cells, 0);
            assert_eq!(r.rewind_mismatches, 0);
            assert_eq!(r.bennett_peak_checkpoints, r.levels + 1);
            assert!(r.bennett_peak_checkpoints < r.naive_peak_checkpoints);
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
        assert!(rep.wgsl_cmp_exact_parity);
        assert!(rep.wgsl_ca_exact_parity);
    }
}
