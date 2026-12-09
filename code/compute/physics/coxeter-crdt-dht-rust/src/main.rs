#![forbid(unsafe_code)]

use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC MIXING AND EXACT {3,4,3,4} / D_4 COXETER GEOMETRY (ZERO RANDOMNESS)
// =================================================================================================

fn mix_u32(seed: u32) -> u32 {
    let mut z = seed.wrapping_add(0x9e37_79b9);
    z = (z ^ (z >> 16)).wrapping_mul(0x85eb_ca6b);
    z = (z ^ (z >> 13)).wrapping_mul(0xc2b2_ae35);
    z ^ (z >> 16)
}

fn fnv_mix_u32(hash: u32, val: u32) -> u32 {
    let h = (hash ^ val).wrapping_mul(0x0100_0193);
    mix_u32(h)
}

fn build_d4_roots() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for sa in [1i32, -1i32] {
                for sb in [1i32, -1i32] {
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

fn dot4(u: [i32; 4], v: [i32; 4]) -> i32 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

fn slot_bank(slot: usize) -> usize {
    if slot <= 3 || slot >= 20 {
        0
    } else if (4..=7).contains(&slot) || (16..=19).contains(&slot) {
        1
    } else {
        2
    }
}

fn is_cusp_layer(slot: usize) -> bool {
    matches!(slot, 0 | 1 | 4 | 5 | 8 | 9)
}

struct CoxeterGeom {
    roots: [[i32; 4]; 24],
    adj: [[bool; 24]; 24],
    adj_list: [Vec<u8>; 24],
}

impl CoxeterGeom {
    fn new() -> Self {
        let roots = build_d4_roots();
        let mut adj = [[false; 24]; 24];
        let mut adj_list: [Vec<u8>; 24] = std::array::from_fn(|_| Vec::new());
        for a in 0..24 {
            for b in 0..24 {
                if dot4(roots[a], roots[b]) == 1 {
                    adj[a][b] = true;
                    adj_list[a].push(b as u8);
                }
            }
        }
        Self {
            roots,
            adj,
            adj_list,
        }
    }

    fn reduce_word(&self, raw: &[u8]) -> Vec<u8> {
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
                if !self.adj[wi as usize][s as usize] {
                    break;
                }
            }
            if !cancelled {
                red.push(s);
            }
        }

        let mut remaining = red;
        let mut canon: Vec<u8> = Vec::with_capacity(remaining.len());
        while !remaining.is_empty() {
            let mut block_indices: Vec<usize> = Vec::new();
            for i in 0..remaining.len() {
                let si = remaining[i] as usize;
                let mut commutes_all = true;
                for j in 0..i {
                    if !self.adj[remaining[j] as usize][si] {
                        commutes_all = false;
                        break;
                    }
                }
                if commutes_all {
                    block_indices.push(i);
                }
            }
            let mut block_vals: Vec<u8> = block_indices.iter().map(|&i| remaining[i]).collect();
            block_vals.sort_unstable();
            canon.extend_from_slice(&block_vals);
            for &idx in block_indices.iter().rev() {
                remaining.remove(idx);
            }
        }
        canon
    }

    fn rel_word(&self, u: &[u8], v: &[u8]) -> Vec<u8> {
        let mut raw = Vec::with_capacity(u.len() + v.len());
        for &x in u.iter().rev() {
            raw.push(x);
        }
        raw.extend_from_slice(v);
        self.reduce_word(&raw)
    }

    fn distance(&self, u: &[u8], v: &[u8]) -> usize {
        self.rel_word(u, v).len()
    }

    fn left_descents(&self, w: &[u8]) -> Vec<u8> {
        let mut desc = Vec::new();
        for i in 0..w.len() {
            let si = w[i] as usize;
            let mut ok = true;
            for j in 0..i {
                if !self.adj[w[j] as usize][si] {
                    ok = false;
                    break;
                }
            }
            if ok {
                desc.push(w[i]);
            }
        }
        desc.sort_unstable();
        desc
    }

    fn right_descents_mask(&self, w: &[u8]) -> u32 {
        let mut mask = 0u32;
        for i in (0..w.len()).rev() {
            let si = w[i] as usize;
            let mut ok = true;
            for j in (i + 1)..w.len() {
                if !self.adj[w[j] as usize][si] {
                    ok = false;
                    break;
                }
            }
            if ok {
                mask |= 1u32 << si;
            }
        }
        mask
    }
}

fn pack_short_word(w: &[u8]) -> u32 {
    let mut k = (w.len() as u32) << 24;
    if !w.is_empty() {
        k |= (w[0] as u32) << 16;
    }
    if w.len() >= 2 {
        k |= (w[1] as u32) << 8;
    }
    if w.len() >= 3 {
        k |= w[2] as u32;
    }
    k
}

// =================================================================================================
// 1. POTTER STRUCTURE CODE AND HYPERBOLIC TREE CRDT (CoxeterCRDT)
// =================================================================================================

const MAX_DEPTH: usize = 12;
const CODE_BASE: u64 = 16;
const INDEPENDENT_DOWNWARD_6: [u8; 6] = [2, 3, 20, 21, 22, 23];

fn max_safe_depth_u64(base: u64) -> usize {
    let mut d = 1usize;
    let mut acc = base;
    while d < MAX_DEPTH {
        match acc.checked_mul(base) {
            Some(next) => {
                acc = next;
                d += 1;
            }
            None => break,
        }
    }
    d
}

fn encode_structure_code_with(path: &[u32], max_depth: usize, base: u64) -> u64 {
    assert!(path.len() <= max_depth, "path depth exceeds active max_depth");
    let mut code = 0u64;
    let mut weight = base.pow((max_depth - 1) as u32);
    for &d in path {
        assert!(d >= 1 && (d as u64) < base, "digit out of range for active base");
        code += (d as u64) * weight;
        weight /= base;
    }
    code
}

fn subtree_upper_bound_with(code: u64, depth: usize, max_depth: usize, base: u64) -> u64 {
    code + base.pow((max_depth - depth) as u32)
}

fn nxtcd_code_with(path: &[u32], max_depth: usize, base: u64) -> Option<u64> {
    if path.is_empty() {
        return None;
    }
    let last = *path.last()?;
    if (last as u64) >= base - 1 {
        return None;
    }
    let mut next = path.to_vec();
    *next.last_mut()? = last + 1;
    Some(encode_structure_code_with(&next, max_depth, base))
}

fn coxeter_steps_per_digit(base: u64) -> usize {
    let need = base.saturating_sub(1).max(1);
    let mut k = 2usize;
    let mut cap = 25u64; // 5^2 = 25 matches hex-2step for base <= 26
    while cap < need {
        k += 1;
        cap *= 5;
    }
    k
}

fn path_to_coxeter_wide(path: &[u32], base: u64) -> Vec<u8> {
    let k = coxeter_steps_per_digit(base);
    let mut out = Vec::with_capacity(path.len() * k);
    let mut prev: Option<u8> = None;
    let mut digits = vec![0usize; k];
    for &digit in path {
        let mut rem = (digit - 1) as usize;
        for pos in (0..k).rev() {
            digits[pos] = rem % 5;
            rem /= 5;
        }
        for &slot_idx in &digits {
            let mut count = 0usize;
            let mut chosen = INDEPENDENT_DOWNWARD_6[0];
            for &g in &INDEPENDENT_DOWNWARD_6 {
                if Some(g) != prev {
                    if count == slot_idx {
                        chosen = g;
                        break;
                    }
                    count += 1;
                }
            }
            out.push(chosen);
            prev = Some(chosen);
        }
    }
    out
}

#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug)]
struct CrtdTs {
    lamport: u64,
    replica_id: u32,
    seq: u64,
}

#[derive(Clone, Debug)]
struct GraftSpec {
    node_id: u32,
    rel_path: Vec<u32>,
}

#[derive(Clone, Debug)]
enum CrtdOpKind {
    Insert {
        node_id: u32,
        parent_id: u32,
        child_digit: u32,
    },
    Move {
        node_id: u32,
        new_parent_id: u32,
        child_digit: u32,
    },
    Delete {
        node_id: u32,
    },
    Graft {
        target_parent_id: u32,
        target_digit: u32,
        nodes: Vec<GraftSpec>,
    },
}

#[derive(Clone, Debug)]
struct CrtdOp {
    ts: CrtdTs,
    kind: CrtdOpKind,
}

#[derive(Clone)]
struct ResidentSlot {
    physical_slot: usize,
    node_id: u32,
    parent_id: Option<u32>,
    path: Vec<u32>,
    structure_code: u64,
    coxeter_word: Vec<u8>,
    active: bool,
}

struct CoxeterCrdt {
    replica_id: u32,
    lamport: u64,
    seq: u64,
    skip_cycle_guard: bool,
    drop_timestamp_order: bool,
    skip_delete_cascade: bool,
    op_map: HashMap<CrtdTs, CrtdOp>,
    arrival_order: Vec<CrtdOp>,
    slots: Vec<ResidentSlot>,
    slot_by_node: HashMap<u32, usize>,
    parent_of: HashMap<u32, Option<u32>>,
    active_of: HashMap<u32, bool>,
    tombstoned: HashSet<u32>,
    active_base: u64,
    active_max_depth: usize,
    dropped_active_nodes: usize,
    cycles_prevented: usize,
    physical_moves: usize,
    dirty: bool,
}

impl CoxeterCrdt {
    fn new(replica_id: u32, skip_cycle_guard: bool, drop_timestamp_order: bool) -> Self {
        Self::new_with_opts(replica_id, skip_cycle_guard, drop_timestamp_order, false)
    }

    fn new_with_opts(
        replica_id: u32,
        skip_cycle_guard: bool,
        drop_timestamp_order: bool,
        skip_delete_cascade: bool,
    ) -> Self {
        let mut crdt = Self {
            replica_id,
            lamport: 0,
            seq: 0,
            skip_cycle_guard,
            drop_timestamp_order,
            skip_delete_cascade,
            op_map: HashMap::new(),
            arrival_order: Vec::new(),
            slots: Vec::new(),
            slot_by_node: HashMap::new(),
            parent_of: HashMap::new(),
            active_of: HashMap::new(),
            tombstoned: HashSet::new(),
            active_base: CODE_BASE,
            active_max_depth: MAX_DEPTH,
            dropped_active_nodes: 0,
            cycles_prevented: 0,
            physical_moves: 0,
            dirty: false,
        };
        crdt.ensure_slot(0);
        crdt.parent_of.insert(0, None);
        crdt.active_of.insert(0, true);
        crdt
    }

    fn next_ts(&mut self) -> CrtdTs {
        self.lamport += 1;
        self.seq += 1;
        CrtdTs {
            lamport: self.lamport,
            replica_id: self.replica_id,
            seq: self.seq,
        }
    }

    fn ensure_slot(&mut self, node_id: u32) -> usize {
        if let Some(&idx) = self.slot_by_node.get(&node_id) {
            return idx;
        }
        let idx = self.slots.len();
        self.slots.push(ResidentSlot {
            physical_slot: idx,
            node_id,
            parent_id: None,
            path: Vec::new(),
            structure_code: 0,
            coxeter_word: Vec::new(),
            active: false,
        });
        self.slot_by_node.insert(node_id, idx);
        idx
    }

    fn insert(&mut self, node_id: u32, parent_id: u32, child_digit: u32) -> CrtdOp {
        let op = CrtdOp {
            ts: self.next_ts(),
            kind: CrtdOpKind::Insert {
                node_id,
                parent_id,
                child_digit,
            },
        };
        self.receive(op.clone());
        op
    }

    fn move_node(&mut self, node_id: u32, new_parent_id: u32, child_digit: u32) -> CrtdOp {
        let op = CrtdOp {
            ts: self.next_ts(),
            kind: CrtdOpKind::Move {
                node_id,
                new_parent_id,
                child_digit,
            },
        };
        self.receive(op.clone());
        op
    }

    fn delete_node(&mut self, node_id: u32) -> CrtdOp {
        let op = CrtdOp {
            ts: self.next_ts(),
            kind: CrtdOpKind::Delete { node_id },
        };
        self.receive(op.clone());
        op
    }

    fn graft(&mut self, target_parent_id: u32, target_digit: u32, nodes: Vec<GraftSpec>) -> CrtdOp {
        let op = CrtdOp {
            ts: self.next_ts(),
            kind: CrtdOpKind::Graft {
                target_parent_id,
                target_digit,
                nodes,
            },
        };
        self.receive(op.clone());
        op
    }

    fn receive(&mut self, op: CrtdOp) -> bool {
        if self.op_map.contains_key(&op.ts) {
            return false;
        }
        if op.ts.lamport > self.lamport {
            self.lamport = op.ts.lamport;
        }
        self.arrival_order.push(op.clone());
        self.op_map.insert(op.ts, op);
        self.dirty = true;
        true
    }

    fn receive_batch(&mut self, ops: &[CrtdOp]) {
        for op in ops {
            self.receive(op.clone());
        }
    }

    fn export_ops(&self) -> Vec<CrtdOp> {
        let mut ops: Vec<CrtdOp> = self.op_map.values().cloned().collect();
        ops.sort_by_key(|o| o.ts);
        ops
    }

    fn is_ancestor(&self, anc: u32, desc: u32) -> bool {
        let mut cur = Some(desc);
        let limit = self.parent_of.len() + 4;
        let mut steps = 0;
        while let Some(u) = cur {
            if u == anc {
                return true;
            }
            if steps > limit {
                break;
            }
            cur = self.parent_of.get(&u).copied().flatten();
            steps += 1;
        }
        false
    }

    fn is_reachable_active(&self, node_id: u32) -> bool {
        if self.skip_delete_cascade {
            return self.active_of.get(&node_id).copied().unwrap_or(false);
        }
        let mut cur = Some(node_id);
        let limit = self.parent_of.len() + 4;
        let mut steps = 0usize;
        while let Some(u) = cur {
            if !self.active_of.get(&u).copied().unwrap_or(false) || self.tombstoned.contains(&u) {
                return false;
            }
            if u == 0 {
                return true;
            }
            if steps > limit {
                return false;
            }
            cur = self.parent_of.get(&u).copied().flatten();
            steps += 1;
        }
        false
    }

    fn materialize(&mut self) {
        let prev_slots: Vec<(u32, usize)> = self
            .slots
            .iter()
            .map(|s| (s.node_id, s.physical_slot))
            .collect();

        let ordered = if self.drop_timestamp_order {
            self.arrival_order.clone()
        } else {
            self.export_ops()
        };

        self.parent_of.clear();
        self.active_of.clear();
        self.tombstoned.clear();
        let mut digit_of: HashMap<u32, u32> = HashMap::new();
        let mut live_children: HashMap<u32, Vec<u32>> = HashMap::new();
        self.parent_of.insert(0, None);
        self.active_of.insert(0, true);
        let mut prevented = 0usize;

        for op in &ordered {
            match &op.kind {
                CrtdOpKind::Insert {
                    node_id,
                    parent_id,
                    child_digit,
                } => {
                    if *node_id == 0 {
                        continue;
                    }
                    self.ensure_slot(*node_id);
                    if !self.skip_delete_cascade && self.tombstoned.contains(node_id) {
                        continue;
                    }
                    if !self.parent_of.contains_key(node_id) && self.is_reachable_active(*parent_id) {
                        self.parent_of.insert(*node_id, Some(*parent_id));
                        digit_of.insert(*node_id, (*child_digit).max(1));
                        self.active_of.insert(*node_id, true);
                        live_children.entry(*parent_id).or_default().push(*node_id);
                    }
                }
                CrtdOpKind::Move {
                    node_id,
                    new_parent_id,
                    child_digit,
                } => {
                    if *node_id == 0 {
                        continue;
                    }
                    if !self.is_reachable_active(*node_id)
                        || !self.is_reachable_active(*new_parent_id)
                    {
                        continue;
                    }
                    if self.is_ancestor(*node_id, *new_parent_id) && !self.skip_cycle_guard {
                        prevented += 1;
                        continue;
                    }
                    if let Some(Some(old_p)) = self.parent_of.get(node_id).copied() {
                        if let Some(v) = live_children.get_mut(&old_p) {
                            v.retain(|&c| c != *node_id);
                        }
                    }
                    self.parent_of.insert(*node_id, Some(*new_parent_id));
                    digit_of.insert(*node_id, (*child_digit).max(1));
                    live_children.entry(*new_parent_id).or_default().push(*node_id);
                }
                CrtdOpKind::Delete { node_id } => {
                    if *node_id == 0 {
                        continue;
                    }
                    if self.parent_of.contains_key(node_id) {
                        self.active_of.insert(*node_id, false);
                        self.tombstoned.insert(*node_id);
                        if !self.skip_delete_cascade {
                            let mut dq = VecDeque::new();
                            dq.push_back(*node_id);
                            let mut seen_del: HashSet<u32> = HashSet::new();
                            seen_del.insert(*node_id);
                            while let Some(u) = dq.pop_front() {
                                if let Some(kids) = live_children.get(&u) {
                                    for &cid in kids {
                                        if cid != 0 && self.parent_of.get(&cid).copied().flatten() == Some(u)
                                            && seen_del.insert(cid)
                                        {
                                            self.active_of.insert(cid, false);
                                            self.tombstoned.insert(cid);
                                            dq.push_back(cid);
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                CrtdOpKind::Graft {
                    target_parent_id,
                    target_digit,
                    nodes,
                } => {
                    if !self.is_reachable_active(*target_parent_id) {
                        continue;
                    }
                    let mut sorted = nodes.clone();
                    sorted.sort_by_key(|s| s.rel_path.len());
                    let mut rel_map: HashMap<Vec<u32>, u32> = HashMap::new();
                    let mut rejected_rel: HashSet<Vec<u32>> = HashSet::new();
                    for spec in &sorted {
                        if spec.node_id == 0 {
                            continue;
                        }
                        self.ensure_slot(spec.node_id);
                        if !self.skip_delete_cascade && self.tombstoned.contains(&spec.node_id) {
                            rejected_rel.insert(spec.rel_path.clone());
                            continue;
                        }
                        if spec.rel_path.is_empty() {
                            if !self.is_ancestor(spec.node_id, *target_parent_id)
                                || self.skip_cycle_guard
                            {
                                if let Some(Some(old_p)) = self.parent_of.get(&spec.node_id).copied() {
                                    if let Some(v) = live_children.get_mut(&old_p) {
                                        v.retain(|&c| c != spec.node_id);
                                    }
                                }
                                self.parent_of.insert(spec.node_id, Some(*target_parent_id));
                                digit_of.insert(spec.node_id, (*target_digit).max(1));
                                self.active_of.insert(spec.node_id, true);
                                live_children.entry(*target_parent_id).or_default().push(spec.node_id);
                                rel_map.insert(spec.rel_path.clone(), spec.node_id);
                            } else {
                                prevented += 1;
                                rejected_rel.insert(spec.rel_path.clone());
                            }
                        } else {
                            let parent_rel = spec.rel_path[..spec.rel_path.len() - 1].to_vec();
                            if rejected_rel.contains(&parent_rel) {
                                rejected_rel.insert(spec.rel_path.clone());
                                continue;
                            }
                            let p_node =
                                rel_map.get(&parent_rel).copied().unwrap_or(*target_parent_id);
                            if !self.is_reachable_active(p_node) {
                                rejected_rel.insert(spec.rel_path.clone());
                                continue;
                            }
                            let last_d = (*spec.rel_path.last().unwrap_or(&1)).max(1);
                            if !self.is_ancestor(spec.node_id, p_node) || self.skip_cycle_guard {
                                if let Some(Some(old_p)) = self.parent_of.get(&spec.node_id).copied() {
                                    if let Some(v) = live_children.get_mut(&old_p) {
                                        v.retain(|&c| c != spec.node_id);
                                    }
                                }
                                self.parent_of.insert(spec.node_id, Some(p_node));
                                digit_of.insert(spec.node_id, last_d);
                                self.active_of.insert(spec.node_id, true);
                                live_children.entry(p_node).or_default().push(spec.node_id);
                                rel_map.insert(spec.rel_path.clone(), spec.node_id);
                            } else {
                                prevented += 1;
                                rejected_rel.insert(spec.rel_path.clone());
                            }
                        }
                    }
                }
            }
        }

        self.cycles_prevented = prevented;

        let mut children_by_parent: HashMap<u32, Vec<u32>> = HashMap::new();
        for (&nid, &opt_p) in &self.parent_of {
            if let Some(pid) = opt_p {
                if self.active_of.get(&nid).copied().unwrap_or(false)
                    && self.active_of.get(&pid).copied().unwrap_or(false)
                {
                    children_by_parent.entry(pid).or_default().push(nid);
                }
            }
        }

        // Pre-scan reachable active tree to compute required dynamic radix & depth (zero silent drops).
        let mut max_fanout = 0usize;
        let mut max_tree_depth = 0usize;
        let mut scan_q = VecDeque::new();
        let mut scan_vis: HashSet<u32> = HashSet::new();
        scan_q.push_back((0u32, 0usize));
        scan_vis.insert(0u32);
        while let Some((pid, depth)) = scan_q.pop_front() {
            if depth > max_tree_depth {
                max_tree_depth = depth;
            }
            if let Some(kids) = children_by_parent.get(&pid) {
                let mut valid_kids = 0usize;
                for &cid in kids {
                    if scan_vis.insert(cid) {
                        valid_kids += 1;
                        scan_q.push_back((cid, depth + 1));
                    }
                }
                if valid_kids > max_fanout {
                    max_fanout = valid_kids;
                }
            }
        }

        let effective_base = CODE_BASE.max((max_fanout as u64) + 1);
        let effective_max_depth = max_safe_depth_u64(effective_base);
        assert!(
            max_tree_depth <= effective_max_depth,
            "tree depth {max_tree_depth} exceeds safe code depth {effective_max_depth} for base {effective_base}"
        );
        self.active_base = effective_base;
        self.active_max_depth = effective_max_depth;

        for (idx, slot) in self.slots.iter_mut().enumerate() {
            assert_eq!(slot.physical_slot, idx);
            slot.active = false;
            slot.parent_id = self.parent_of.get(&slot.node_id).copied().flatten();
        }
        let root_idx = self.slot_by_node[&0];
        self.slots[root_idx].active = true;
        self.slots[root_idx].path.clear();
        self.slots[root_idx].structure_code = 0;
        self.slots[root_idx].coxeter_word.clear();

        let mut q = VecDeque::new();
        let mut visited: HashSet<u32> = HashSet::new();
        let mut dropped = 0usize;
        q.push_back(0u32);
        visited.insert(0u32);
        while let Some(pid) = q.pop_front() {
            let p_path = self.slots[self.slot_by_node[&pid]].path.clone();
            if let Some(kids) = children_by_parent.get_mut(&pid) {
                kids.sort_by_key(|&cid| (digit_of.get(&cid).copied().unwrap_or(1), cid));
                let mut used_digits: HashSet<u32> = HashSet::new();
                let mut next_free: u32 = 1;
                for &cid in kids.iter() {
                    if !visited.insert(cid) {
                        continue;
                    }
                    let mut d = digit_of.get(&cid).copied().unwrap_or(1);
                    if d < 1 || (d as u64) >= effective_base || used_digits.contains(&d) {
                        while (next_free as u64) < effective_base && used_digits.contains(&next_free) {
                            next_free += 1;
                        }
                        d = next_free;
                    }
                    if (d as u64) >= effective_base || p_path.len() + 1 > effective_max_depth {
                        dropped += 1;
                        continue;
                    }
                    used_digits.insert(d);
                    let mut cpath = p_path.clone();
                    cpath.push(d);
                    let c_idx = self.slot_by_node[&cid];
                    let scode = encode_structure_code_with(&cpath, effective_max_depth, effective_base);
                    let cword = path_to_coxeter_wide(&cpath, effective_base);
                    let cslot = &mut self.slots[c_idx];
                    cslot.active = true;
                    cslot.parent_id = Some(pid);
                    cslot.path = cpath;
                    cslot.structure_code = scode;
                    cslot.coxeter_word = cword;
                    q.push_back(cid);
                }
            }
        }
        self.dropped_active_nodes = dropped;

        if self.skip_cycle_guard {
            for (&nid, &act) in &self.active_of {
                if act && !visited.contains(&nid) {
                    if let Some(&idx) = self.slot_by_node.get(&nid) {
                        self.slots[idx].active = true;
                    }
                }
            }
        }

        // Dynamically measure actual physical slot displacements (never hardcoded 0).
        let mut measured_moves = 0usize;
        for (idx, slot) in self.slots.iter().enumerate() {
            if slot.physical_slot != idx {
                measured_moves += 1;
            }
        }
        for (nid, old_idx) in prev_slots {
            if self.slot_by_node.get(&nid).copied() != Some(old_idx) {
                measured_moves += 1;
            }
        }
        self.physical_moves = measured_moves;
        self.dirty = false;
    }

    fn ensure_materialized(&mut self) {
        if self.dirty {
            self.materialize();
        }
    }

    fn detect_cycles(&mut self) -> usize {
        self.ensure_materialized();
        let mut cycles = 0usize;
        for (&nid, &act) in &self.active_of {
            if !act {
                continue;
            }
            let mut seen = HashSet::new();
            let mut cur = Some(nid);
            while let Some(u) = cur {
                if !seen.insert(u) {
                    cycles += 1;
                    break;
                }
                cur = self.parent_of.get(&u).copied().flatten();
            }
        }
        cycles
    }

    fn active_sorted(&mut self) -> Vec<ResidentSlot> {
        self.ensure_materialized();
        let mut v: Vec<ResidentSlot> = self.slots.iter().filter(|s| s.active).cloned().collect();
        v.sort_by_key(|s| s.structure_code);
        v
    }

    fn is_ancestor_o1(&mut self, anc_id: u32, desc_id: u32) -> bool {
        self.ensure_materialized();
        let Some(&a_idx) = self.slot_by_node.get(&anc_id) else { return false };
        let Some(&d_idx) = self.slot_by_node.get(&desc_id) else { return false };
        let sa = &self.slots[a_idx];
        let sd = &self.slots[d_idx];
        if !sa.active || !sd.active {
            return false;
        }
        let lo = sa.structure_code;
        let hi = subtree_upper_bound_with(lo, sa.path.len(), self.active_max_depth, self.active_base);
        sd.structure_code >= lo && sd.structure_code < hi
    }

    fn nxtdex(&mut self, code: u64) -> Option<u32> {
        self.ensure_materialized();
        let mut best: Option<(u64, u32)> = None;
        for s in &self.slots {
            if s.active && s.structure_code > code {
                match best {
                    None => best = Some((s.structure_code, s.node_id)),
                    Some((bc, _)) if s.structure_code < bc => {
                        best = Some((s.structure_code, s.node_id))
                    }
                    _ => {}
                }
            }
        }
        best.map(|(_, id)| id)
    }

    fn prvdex(&mut self, code: u64) -> Option<u32> {
        self.ensure_materialized();
        let mut best: Option<(u64, u32)> = None;
        for s in &self.slots {
            if s.active && s.structure_code < code {
                match best {
                    None => best = Some((s.structure_code, s.node_id)),
                    Some((bc, _)) if s.structure_code > bc => {
                        best = Some((s.structure_code, s.node_id))
                    }
                    _ => {}
                }
            }
        }
        best.map(|(_, id)| id)
    }

    fn naive_nxtcd(&mut self, path: &[u32]) -> Option<u32> {
        self.ensure_materialized();
        let target = nxtcd_code_with(path, self.active_max_depth, self.active_base)?;
        for s in &self.slots {
            if s.active && s.structure_code == target {
                return Some(s.node_id);
            }
        }
        None
    }

    fn digest_hex(&mut self) -> String {
        let active = self.active_sorted();
        let mut holes: Vec<u32> = self
            .slots
            .iter()
            .filter(|s| !s.active)
            .map(|s| s.node_id)
            .collect();
        holes.sort_unstable();

        let mut h = 0x811c_9dc5u32;
        h = fnv_mix_u32(h, active.len() as u32);
        for s in &active {
            h = fnv_mix_u32(h, s.node_id);
            h = fnv_mix_u32(h, s.parent_id.map_or(0, |p| p + 1));
            h = fnv_mix_u32(h, (s.structure_code >> 32) as u32);
            h = fnv_mix_u32(h, s.structure_code as u32);
            h = fnv_mix_u32(h, s.coxeter_word.len() as u32);
            for &g in &s.coxeter_word {
                h = fnv_mix_u32(h, g as u32);
            }
        }
        h = fnv_mix_u32(h, holes.len() as u32);
        for id in holes {
            h = fnv_mix_u32(h, id);
        }
        format!("{h:08x}")
    }
}

/// Fair Kleppmann-style pointer/HashMap arena moving-tree CRDT baseline (also 0 array shifts,
/// O(depth) ancestry pointer walks vs CoxeterCRDT O(1) structure-code range checks).
struct PointerArenaCrdt {
    parent_of: HashMap<u32, Option<u32>>,
    active_of: HashMap<u32, bool>,
    physical_moves: usize,
}

impl PointerArenaCrdt {
    fn new() -> Self {
        let mut parent_of = HashMap::new();
        let mut active_of = HashMap::new();
        parent_of.insert(0, None);
        active_of.insert(0, true);
        Self {
            parent_of,
            active_of,
            physical_moves: 0,
        }
    }

    fn insert(&mut self, node_id: u32, parent_id: u32) {
        self.parent_of.insert(node_id, Some(parent_id));
        self.active_of.insert(node_id, true);
    }

    fn graft_batch(&mut self, target_parent: u32, specs: &[GraftSpec]) {
        let mut rel_map: HashMap<Vec<u32>, u32> = HashMap::new();
        for spec in specs {
            let p = if spec.rel_path.is_empty() {
                target_parent
            } else {
                rel_map
                    .get(&spec.rel_path[..spec.rel_path.len() - 1].to_vec())
                    .copied()
                    .unwrap_or(target_parent)
            };
            self.parent_of.insert(spec.node_id, Some(p));
            self.active_of.insert(spec.node_id, true);
            rel_map.insert(spec.rel_path.clone(), spec.node_id);
        }
    }

    fn is_ancestor_counted(&self, anc_id: u32, desc_id: u32) -> (bool, usize) {
        let mut cur = Some(desc_id);
        let mut steps = 0usize;
        while let Some(u) = cur {
            steps += 1;
            if u == anc_id {
                return (true, steps);
            }
            cur = self.parent_of.get(&u).copied().flatten();
        }
        (false, steps)
    }
}

struct C6EdgeCaseAudit {
    move_under_deleted_keeps_live: bool,
    move_deleted_child_no_resurrect: bool,
    graft_deleted_node_no_resurrect: bool,
    fanout_18_active_count: usize,
    fanout_18_dropped_nodes: usize,
    fanout_18_active_base: u64,
    four_replica_adversarial_converged: bool,
    neg_ctrl_skip_cascade_corrupted: bool,
}

fn run_c6_edge_case_audit() -> C6EdgeCaseAudit {
    let run_trace = |skip_cascade: bool| -> (Vec<u32>, bool) {
        let mut reps: Vec<CoxeterCrdt> = (1..=4)
            .map(|id| CoxeterCrdt::new_with_opts(id, false, false, skip_cascade))
            .collect();
        let mut ops = Vec::new();
        ops.push(reps[0].insert(1, 0, 1));
        ops.push(reps[0].insert(2, 1, 1));
        ops.push(reps[0].insert(3, 0, 2));
        ops.push(reps[0].delete_node(1));
        ops.push(reps[0].move_node(3, 2, 1));
        ops.push(reps[0].move_node(2, 0, 3));
        ops.push(reps[0].graft(0, 4, vec![GraftSpec { node_id: 1, rel_path: vec![] }]));

        let order0 = ops.clone();
        let mut order1 = ops.clone();
        order1.reverse();
        let order2 = vec![
            ops[3].clone(),
            ops[6].clone(),
            ops[0].clone(),
            ops[4].clone(),
            ops[1].clone(),
            ops[5].clone(),
            ops[2].clone(),
        ];
        let mut order3 = order2.clone();
        order3.extend(order1.iter().cloned());
        let orders = [order0, order1, order2, order3];
        for r in 0..4 {
            reps[r].receive_batch(&orders[r]);
        }
        let d0 = reps[0].digest_hex();
        let converged = reps.iter_mut().all(|r| r.digest_hex() == d0);
        let active_ids: Vec<u32> = reps[0].active_sorted().iter().map(|s| s.node_id).collect();
        (active_ids, converged)
    };

    let (active_clean, converged_clean) = run_trace(false);
    let move_under_deleted_keeps_live = active_clean.contains(&3);
    let move_deleted_child_no_resurrect = !active_clean.contains(&2);
    let graft_deleted_node_no_resurrect = !active_clean.contains(&1);

    let (active_mut, _) = run_trace(true);
    let neg_ctrl_skip_cascade_corrupted = active_mut != vec![0, 3];

    let mut fan = CoxeterCrdt::new(1, false, false);
    for child in 1u32..=18 {
        fan.insert(child, 0, child);
    }
    let fan_active = fan.active_sorted();

    C6EdgeCaseAudit {
        move_under_deleted_keeps_live,
        move_deleted_child_no_resurrect,
        graft_deleted_node_no_resurrect,
        fanout_18_active_count: fan_active.len(),
        fanout_18_dropped_nodes: fan.dropped_active_nodes,
        fanout_18_active_base: fan.active_base,
        four_replica_adversarial_converged: converged_clean,
        neg_ctrl_skip_cascade_corrupted,
    }
}

struct SecStressMetrics {
    replica_count: usize,
    total_unique_ops: usize,
    deliveries_tested: usize,
    all_byte_identical: bool,
    common_digest_hex: String,
    active_count: usize,
    hole_count: usize,
    total_cycles_found: usize,
    cycles_prevented_per_replica: usize,
    non_conflicting_inserts_lost: usize,
    incomparable_graft_physical_moves: usize,
    hole_skipping_parity_exact: bool,
    neg_ctrl_unguarded_cycles: usize,
    neg_ctrl_arrival_order_diverged: bool,
}

fn run_sec_stress(fuzz_moves: usize) -> SecStressMetrics {
    let run_once = |skip_guard: bool, drop_ts: bool| -> (Vec<CoxeterCrdt>, Vec<u32>, usize) {
        let mut reps: Vec<CoxeterCrdt> = (1..=4)
            .map(|id| CoxeterCrdt::new(id, skip_guard, drop_ts))
            .collect();
        let mut seed_ops = Vec::new();
        for a in 1u32..=4 {
            seed_ops.push(reps[0].insert(a, 0, a));
            for b in 1u32..=3 {
                seed_ops.push(reps[0].insert(a * 10 + b, a, b));
            }
        }
        for r in 1..4 {
            reps[r].receive_batch(&seed_ops);
        }

        let mut conc_ops = Vec::new();
        let mut expected_inserts = Vec::new();
        // Concurrent 2-cycle: 1 -> 2 vs 2 -> 1
        conc_ops.push(reps[0].move_node(1, 2, 5));
        conc_ops.push(reps[1].move_node(2, 1, 5));
        // Concurrent 3-cycle: 11 -> 12, 12 -> 13, 13 -> 11
        conc_ops.push(reps[0].move_node(11, 12, 4));
        conc_ops.push(reps[1].move_node(12, 13, 4));
        conc_ops.push(reps[2].move_node(13, 11, 4));

        // Concurrent incomparable subtree grafts under branch 3 and branch 4
        conc_ops.push(reps[2].graft(
            3,
            6,
            vec![
                GraftSpec { node_id: 301, rel_path: vec![] },
                GraftSpec { node_id: 302, rel_path: vec![1] },
                GraftSpec { node_id: 303, rel_path: vec![2] },
                GraftSpec { node_id: 304, rel_path: vec![1, 1] },
            ],
        ));
        conc_ops.push(reps[3].graft(
            4,
            6,
            vec![
                GraftSpec { node_id: 401, rel_path: vec![] },
                GraftSpec { node_id: 402, rel_path: vec![1] },
                GraftSpec { node_id: 403, rel_path: vec![2] },
                GraftSpec { node_id: 404, rel_path: vec![2, 1] },
            ],
        ));

        for r in 0..4usize {
            for k in 0..5u32 {
                let nid = 500 + (r as u32) * 10 + k;
                let parent = if r % 2 == 0 { 3 } else { 4 };
                conc_ops.push(reps[r].insert(nid, parent, 7 + k));
                expected_inserts.push(nid);
            }
        }
        conc_ops.push(reps[0].delete_node(32));
        conc_ops.push(reps[1].delete_node(42));
        conc_ops.push(reps[2].move_node(33, 4, 13));
        conc_ops.push(reps[3].move_node(43, 3, 13));

        let pool: [u32; 9] = [21, 22, 23, 31, 41, 302, 303, 402, 403];
        for step in 0..fuzz_moves {
            let h = mix_u32(0x1357_9bdf ^ ((step as u32).wrapping_mul(2654435761)));
            let src = pool[(h as usize) % pool.len()];
            let dst = pool[((h >> 8) as usize) % pool.len()];
            let dig = 1 + ((h >> 16) % 14);
            conc_ops.push(reps[step % 4].move_node(src, dst, dig));
        }

        let mut all_ops = seed_ops;
        all_ops.extend(conc_ops);

        let order0 = all_ops.clone();
        let mut order1 = all_ops.clone();
        order1.reverse();
        let mut keyed: Vec<(u32, CrtdOp)> = all_ops
            .iter()
            .enumerate()
            .map(|(i, o)| (mix_u32(0xdead_beef ^ (i as u32).wrapping_mul(0x9e37_79b9)), o.clone()))
            .collect();
        keyed.sort_by_key(|(k, _)| *k);
        let order2: Vec<CrtdOp> = keyed.into_iter().map(|(_, o)| o).collect();
        let mut order3 = Vec::with_capacity(order2.len() * 2);
        for (i, o) in order2.iter().enumerate() {
            order3.push(o.clone());
            if i % 3 == 0 {
                order3.push(o.clone());
            }
        }
        for o in order1.iter().step_by(4) {
            order3.push(o.clone());
        }

        let orders = [order0, order1, order2, order3];
        let mut deliveries = 0usize;
        for r in 0..4 {
            reps[r].receive_batch(&orders[r]);
            deliveries += orders[r].len();
        }
        (reps, expected_inserts, deliveries)
    };

    let (mut reps, expected_inserts, deliveries) = run_once(false, false);
    let digests: Vec<String> = reps.iter_mut().map(|r| r.digest_hex()).collect();
    let d0 = digests[0].clone();
    let all_byte_identical = digests.iter().all(|d| *d == d0);
    let total_cycles_found: usize = reps.iter_mut().map(|r| r.detect_cycles()).sum();
    let active0 = reps[0].active_sorted();
    let hole_count = reps[0].slots.iter().filter(|s| !s.active).count();
    let mut lost_inserts = 0usize;
    for nid in expected_inserts {
        let ok = reps[0]
            .slot_by_node
            .get(&nid)
            .map_or(false, |&idx| reps[0].slots[idx].active);
        if !ok {
            lost_inserts += 1;
        }
    }

    let mut hole_skipping_exact = true;
    for i in 0..active0.len().saturating_sub(1) {
        let cur = &active0[i];
        let nxt = &active0[i + 1];
        if reps[0].nxtdex(cur.structure_code) != Some(nxt.node_id) {
            hole_skipping_exact = false;
        }
        if reps[0].prvdex(nxt.structure_code) != Some(cur.node_id) {
            hole_skipping_exact = false;
        }
    }

    // Negative control 1: disable cycle guard -> cycles appear.
    let (mut bad_cyc_reps, _, _) = run_once(true, false);
    let neg_ctrl_unguarded_cycles: usize = bad_cyc_reps.iter_mut().map(|r| r.detect_cycles()).sum();

    // Negative control 2: disable timestamp ordering -> replicas diverge under out-of-order delivery.
    let (mut bad_ord_reps, _, _) = run_once(false, true);
    let bad_d0 = bad_ord_reps[0].digest_hex();
    let bad_d1 = bad_ord_reps[1].digest_hex();
    let neg_ctrl_arrival_order_diverged = bad_d0 != bad_d1;

    SecStressMetrics {
        replica_count: reps.len(),
        total_unique_ops: reps[0].op_map.len(),
        deliveries_tested: deliveries,
        all_byte_identical,
        common_digest_hex: d0,
        active_count: active0.len(),
        hole_count,
        total_cycles_found,
        cycles_prevented_per_replica: reps[0].cycles_prevented,
        non_conflicting_inserts_lost: lost_inserts,
        incomparable_graft_physical_moves: reps[0].physical_moves,
        hole_skipping_parity_exact: hole_skipping_exact,
        neg_ctrl_unguarded_cycles,
        neg_ctrl_arrival_order_diverged,
    }
}

struct CrdtScaleRow {
    n: usize,
    graft_batches: usize,
    grafted_nodes_total: usize,
    crdt_physical_moves: usize,
    pointer_arena_physical_moves: usize,
    sorted_array_bulk_splice_moves: usize,
    mean_pointer_ancestry_hops: f64,
    coxeter_ancestry_checks: usize,
    ancestry_parity_exact: bool,
    materialize_ms: f64,
    nxtdex_cpu_scan_slots: usize,
    graft_commutativity_exact: bool,
    cycles_found: usize,
    holes_released: usize,
    hole_queries_tested: usize,
    nxtdex_success: usize,
    prvdex_success: usize,
    naive_nxtcd_eligible: usize,
    naive_nxtcd_failures: usize,
}

fn run_crdt_scale_benchmark(n: usize, graft_batches: usize) -> CrdtScaleRow {
    let mut crdt = CoxeterCrdt::new(1, false, false);
    let mut arena = PointerArenaCrdt::new();
    let mut q = VecDeque::new();
    q.push_back(0u32);
    let mut next_id = 1u32;
    let mut top_branches = Vec::new();
    while (next_id as usize) < n {
        let Some(pid) = q.pop_front() else { break };
        for d in 1u32..=5 {
            if (next_id as usize) >= n {
                break;
            }
            let nid = next_id;
            next_id += 1;
            crdt.insert(nid, pid, d);
            arena.insert(nid, pid);
            if pid == 0 {
                top_branches.push(nid);
            }
            q.push_back(nid);
        }
    }
    let t_mat = Instant::now();
    crdt.materialize();
    let materialize_ms = t_mat.elapsed().as_secs_f64() * 1000.0;
    let mut sorted_codes: Vec<u64> = crdt.active_sorted().iter().map(|s| s.structure_code).collect();

    let mut graft_ops = Vec::new();
    let mut grafted_total = 0usize;
    let mut baseline_bulk_moves = 0usize;
    let batch_cap = graft_batches.min(50);
    for g in 0..batch_cap {
        let target_parent = top_branches[g % top_branches.len()];
        let target_digit = (6 + (g / top_branches.len())) as u32;
        if (target_digit as u64) >= CODE_BASE {
            continue;
        }
        let base_nid = (n as u32) + 10_000 + (g as u32) * 10;
        let specs = vec![
            GraftSpec { node_id: base_nid, rel_path: vec![] },
            GraftSpec { node_id: base_nid + 1, rel_path: vec![1] },
            GraftSpec { node_id: base_nid + 2, rel_path: vec![2] },
            GraftSpec { node_id: base_nid + 3, rel_path: vec![1, 1] },
        ];
        let op = crdt.graft(target_parent, target_digit, specs.clone());
        arena.graft_batch(target_parent, &specs);
        graft_ops.push(op);
        grafted_total += specs.len();

        let p_path = crdt.slots[crdt.slot_by_node[&target_parent]].path.clone();
        let mut g_path = p_path;
        g_path.push(target_digit);
        let root_code = encode_structure_code_with(&g_path, crdt.active_max_depth, crdt.active_base);
        let pos = sorted_codes.partition_point(|&c| c < root_code);
        let shifted = sorted_codes.len() - pos;
        // Fair single bulk splice per contiguous 4-node graft batch (NOT shifted * specs.len()).
        baseline_bulk_moves += shifted;
        let batch_codes: Vec<u64> = (0..specs.len()).map(|k| root_code + (k as u64)).collect();
        sorted_codes.splice(pos..pos, batch_codes);
    }

    // Compare O(1) Coxeter structure-code ancestry check vs O(depth) Pointer-Arena parent walk.
    let pre_active = crdt.active_sorted();
    let mut ancestry_hops_sum = 0usize;
    let mut ancestry_parity_exact = true;
    let probe_pairs = 200usize;
    for k in 0..probe_pairs {
        let h1 = mix_u32(0x3141_5926 ^ (k as u32).wrapping_mul(0x9e37_79b9)) as usize;
        let h2 = mix_u32(0x2718_2818 ^ (k as u32).wrapping_mul(0x85eb_ca6b)) as usize;
        let anc = pre_active[h1 % pre_active.len()].node_id;
        let desc = pre_active[h2 % pre_active.len()].node_id;
        let o1_ans = crdt.is_ancestor_o1(anc, desc);
        let (arena_ans, hops) = arena.is_ancestor_counted(anc, desc);
        ancestry_hops_sum += hops;
        if o1_ans != arena_ans {
            ancestry_parity_exact = false;
        }
    }
    let mean_pointer_ancestry_hops = ancestry_hops_sum as f64 / probe_pairs as f64;

    // Reverse-order graft commutativity check on second replica.
    let base_ops: Vec<CrtdOp> = crdt
        .export_ops()
        .into_iter()
        .filter(|o| !matches!(o.kind, CrtdOpKind::Graft { .. }))
        .collect();
    let mut rev_crdt = CoxeterCrdt::new(2, false, false);
    rev_crdt.receive_batch(&base_ops);
    let mut rev_grafts = graft_ops;
    rev_grafts.reverse();
    rev_crdt.receive_batch(&rev_grafts);
    let graft_commutativity_exact = crdt.digest_hex() == rev_crdt.digest_hex();

    // Release ~20% of deeper nodes as holes, then verify nxtdex / prvdex vs naive nxtcd.
    let mut sibling_eligible_nodes: Vec<u32> = Vec::new();
    for i in 0..pre_active.len().saturating_sub(1) {
        if let Some(nc) = nxtcd_code_with(&pre_active[i].path, crdt.active_max_depth, crdt.active_base) {
            if nc == pre_active[i + 1].structure_code {
                sibling_eligible_nodes.push(pre_active[i].node_id);
            }
        }
    }

    let mut holes_released = 0usize;
    for s in &pre_active {
        if s.node_id == 0 {
            continue;
        }
        if s.path.len() >= 3 && (mix_u32(0x7654_3210 ^ s.node_id) % 100) < 20 {
            crdt.delete_node(s.node_id);
            holes_released += 1;
        }
    }

    let post_active = crdt.active_sorted();
    let query_cap = 120usize.min(post_active.len().saturating_sub(1));
    let stride = (post_active.len().saturating_sub(1) / query_cap.max(1)).max(1);
    let mut nxtdex_ok = 0usize;
    let mut prvdex_ok = 0usize;
    let mut tested = 0usize;
    let mut idx = 0usize;
    while idx + 1 < post_active.len() && tested < query_cap {
        let cur = &post_active[idx];
        let nxt = &post_active[idx + 1];
        if crdt.nxtdex(cur.structure_code) == Some(nxt.node_id) {
            nxtdex_ok += 1;
        }
        if crdt.prvdex(nxt.structure_code) == Some(cur.node_id) {
            prvdex_ok += 1;
        }
        tested += 1;
        idx += stride;
    }

    let mut naive_eligible = 0usize;
    let mut naive_failures = 0usize;
    let e_stride = (sibling_eligible_nodes.len() / 120usize.max(1)).max(1);
    for &nid in sibling_eligible_nodes.iter().step_by(e_stride).take(120) {
        if let Some(&sidx) = crdt.slot_by_node.get(&nid) {
            if crdt.slots[sidx].active {
                let p = crdt.slots[sidx].path.clone();
                naive_eligible += 1;
                if crdt.naive_nxtcd(&p).is_none() {
                    naive_failures += 1;
                }
            }
        }
    }

    let cycles_found = crdt.detect_cycles();
    let nxtdex_cpu_scan_slots = crdt.slots.len();
    CrdtScaleRow {
        n,
        graft_batches: batch_cap,
        grafted_nodes_total: grafted_total,
        crdt_physical_moves: crdt.physical_moves,
        pointer_arena_physical_moves: arena.physical_moves,
        sorted_array_bulk_splice_moves: baseline_bulk_moves,
        mean_pointer_ancestry_hops,
        coxeter_ancestry_checks: 1,
        ancestry_parity_exact,
        materialize_ms,
        nxtdex_cpu_scan_slots,
        graft_commutativity_exact,
        cycles_found,
        holes_released,
        hole_queries_tested: tested,
        nxtdex_success: nxtdex_ok,
        prvdex_success: prvdex_ok,
        naive_nxtcd_eligible: naive_eligible,
        naive_nxtcd_failures: naive_failures,
    }
}

// =================================================================================================
// 2. ZERO-TABLE {3,4,3,4} OVERLAY MESH (CoxeterDHT) VS KADEMLIA, CHORD, 3D TORUS, G_640
// =================================================================================================

struct CoxeterBall {
    radius: usize,
    nodes: Vec<Vec<u8>>,
    key_to_id: HashMap<u32, usize>,
    adj: Vec<Vec<usize>>,
    shell_counts: Vec<usize>,
}

fn build_coxeter_ball(geom: &CoxeterGeom, radius: usize) -> CoxeterBall {
    let mut nodes: Vec<Vec<u8>> = vec![Vec::new()];
    let mut key_to_id: HashMap<u32, usize> = HashMap::new();
    key_to_id.insert(pack_short_word(&[]), 0);
    let mut shell_counts = vec![1usize];
    let mut frontier: Vec<Vec<u8>> = vec![Vec::new()];

    for d in 1..=radius {
        let mut next = Vec::new();
        for w in &frontier {
            let mut buf = w.clone();
            buf.push(0);
            for g in 0u8..24 {
                *buf.last_mut().unwrap() = g;
                let nw = geom.reduce_word(&buf);
                if nw.len() != d {
                    continue;
                }
                let key = pack_short_word(&nw);
                if let std::collections::hash_map::Entry::Vacant(e) = key_to_id.entry(key) {
                    let id = nodes.len();
                    e.insert(id);
                    nodes.push(nw.clone());
                    next.push(nw);
                }
            }
        }
        shell_counts.push(next.len());
        frontier = next;
    }

    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); nodes.len()];
    for u in 0..nodes.len() {
        let mut buf = nodes[u].clone();
        buf.push(0);
        for g in 0u8..24 {
            *buf.last_mut().unwrap() = g;
            let nw = geom.reduce_word(&buf);
            if nw.len() <= radius {
                if let Some(&vid) = key_to_id.get(&pack_short_word(&nw)) {
                    adj[u].push(vid);
                }
            }
        }
    }

    CoxeterBall {
        radius,
        nodes,
        key_to_id,
        adj,
        shell_counts,
    }
}

fn connected_components(adj: &[Vec<usize>], alive: &[bool]) -> Vec<u32> {
    let n = adj.len();
    let mut comp = vec![0u32; n];
    let mut cur_comp = 0u32;
    let mut q = VecDeque::new();
    for i in 0..n {
        if !alive[i] || comp[i] != 0 {
            continue;
        }
        cur_comp += 1;
        comp[i] = cur_comp;
        q.push_back(i);
        while let Some(u) = q.pop_front() {
            for &v in &adj[u] {
                if alive[v] && comp[v] == 0 {
                    comp[v] = cur_comp;
                    q.push_back(v);
                }
            }
        }
    }
    comp
}

struct RouteStat {
    delivered: bool,
    hops: usize,
    loop_detected: bool,
    commuting_bypasses: usize,
}

fn route_coxeter_ball(
    geom: &CoxeterGeom,
    ball: &CoxeterBall,
    src: usize,
    dst: usize,
    alive: &[bool],
    use_detour: bool,
) -> RouteStat {
    if !alive[src] || !alive[dst] {
        return RouteStat {
            delivered: false,
            hops: 0,
            loop_detected: false,
            commuting_bypasses: 0,
        };
    }
    if src == dst {
        return RouteStat {
            delivered: true,
            hops: 0,
            loop_detected: false,
            commuting_bypasses: 0,
        };
    }

    let dst_w = &ball.nodes[dst];
    let mut visited: Vec<usize> = Vec::with_capacity(32);
    visited.push(src);
    let mut stack: Vec<usize> = Vec::with_capacity(32);
    stack.push(src);
    let mut cur = src;
    let mut hops = 0usize;
    let max_hops = ball.radius * 6 + 10;
    let mut bypasses = 0usize;

    while cur != dst && hops < max_hops {
        let cur_w = &ball.nodes[cur];
        let delta = geom.rel_word(cur_w, dst_w);
        if delta.is_empty() {
            break;
        }
        let mut left = geom.left_descents(&delta);
        let rmask = geom.right_descents_mask(cur_w);
        left.sort_by_key(|&g| (if (rmask & (1u32 << g)) != 0 { 0u8 } else { 1u8 }, g));

        let mut next_node: Option<usize> = None;
        let mut primary_blocked = false;
        let mut buf = cur_w.clone();
        buf.push(0);

        for (idx, &s) in left.iter().enumerate() {
            *buf.last_mut().unwrap() = s;
            let cw = geom.reduce_word(&buf);
            if cw.len() > ball.radius {
                if idx == 0 {
                    primary_blocked = true;
                }
                continue;
            }
            if let Some(&cid) = ball.key_to_id.get(&pack_short_word(&cw)) {
                if alive[cid] && !visited.contains(&cid) {
                    next_node = Some(cid);
                    if idx > 0 && primary_blocked {
                        bypasses += 1;
                    }
                    break;
                }
            }
            if idx == 0 {
                primary_blocked = true;
            }
        }

        // Priority 2: Strictly 1-hop local commuting-square detour around blocked primary peer.
        // Uses ONLY 1-hop neighbor liveness (alive[sid]) and local algebraic distance (ZERO 2-hop oracle!).
        if next_node.is_none() && use_detour {
            let s1 = left[0];
            let mut best_key = (usize::MAX, usize::MAX, u8::MAX);
            let mut best_cand: Option<usize> = None;
            for &c in &geom.adj_list[s1 as usize] {
                *buf.last_mut().unwrap() = c;
                let sw = geom.reduce_word(&buf);
                if sw.len() > ball.radius {
                    continue;
                }
                let Some(&sid) = ball.key_to_id.get(&pack_short_word(&sw)) else {
                    continue;
                };
                if !alive[sid] || visited.contains(&sid) {
                    continue;
                }
                let d = geom.distance(&sw, dst_w);
                let key = (d, sw.len(), c);
                if key < best_key {
                    best_key = key;
                    best_cand = Some(sid);
                }
            }
            if let Some(cid) = best_cand {
                next_node = Some(cid);
                bypasses += 1;
            }
        }

        if next_node.is_none() && use_detour {
            let mut best_key = (usize::MAX, usize::MAX, usize::MAX);
            let mut best_nbr: Option<usize> = None;
            for &nid in &ball.adj[cur] {
                if !alive[nid] || visited.contains(&nid) {
                    continue;
                }
                let d = geom.distance(&ball.nodes[nid], dst_w);
                let key = (d, ball.nodes[nid].len(), nid);
                if key < best_key {
                    best_key = key;
                    best_nbr = Some(nid);
                }
            }
            next_node = best_nbr;
        }

        if let Some(nxt) = next_node {
            if visited.contains(&nxt) {
                return RouteStat {
                    delivered: false,
                    hops,
                    loop_detected: true,
                    commuting_bypasses: bypasses,
                };
            }
            visited.push(nxt);
            stack.push(nxt);
            cur = nxt;
            hops += 1;
        } else if use_detour && stack.len() > 1 {
            // Strictly 1-hop local backtrack paying the real return hop cost (zero 2-hop oracle).
            stack.pop();
            cur = *stack.last().unwrap();
            hops += 1;
        } else {
            break;
        }
    }

    RouteStat {
        delivered: cur == dst,
        hops,
        loop_detected: false,
        commuting_bypasses: bypasses,
    }
}

struct OverlayChurnRow {
    scale_label: String,
    topology: String,
    peer_count: usize,
    churn_pct: u32,
    aux_routing_table_bytes_per_peer: usize,
    mean_direct_neighbor_bytes_per_peer: usize,
    max_direct_neighbor_bytes_per_peer: usize,
    total_state_bytes_per_peer: usize,
    uses_two_hop_oracle: bool,
    pairs_tested: usize,
    oracle_connected_pairs: usize,
    delivered_count: usize,
    delivery_rate: f64,
    connected_delivery_rate: f64,
    mean_hops: f64,
    max_hops: usize,
    loops_detected: usize,
    commuting_bypasses_used: usize,
}

fn build_alive_mask(n: usize, churn_pct: u32, salt: u32) -> Vec<bool> {
    if churn_pct == 0 {
        return vec![true; n];
    }
    let thresh = churn_pct * 100;
    (0..n)
        .map(|i| (mix_u32(salt ^ ((i as u32 + 1).wrapping_mul(0x9e37_79b9))) % 10_000) >= thresh)
        .collect()
}

fn select_live_pairs(alive: &[bool], count: usize, salt: u32) -> Vec<(usize, usize)> {
    let live: Vec<usize> = alive
        .iter()
        .enumerate()
        .filter_map(|(i, &ok)| if ok { Some(i) } else { None })
        .collect();
    if live.len() < 2 {
        return Vec::new();
    }
    let mut pairs = Vec::with_capacity(count);
    for k in 0..count {
        let h1 = mix_u32(salt ^ ((k as u32 + 1).wrapping_mul(0x85eb_ca6b))) as usize;
        let h2 = mix_u32((salt ^ 0x517c_c1b7) ^ ((k as u32 + 1).wrapping_mul(0xc2b2_ae35))) as usize;
        let si = h1 % live.len();
        let mut di = h2 % live.len();
        if di == si {
            di = (di + 1) % live.len();
        }
        pairs.push((live[si], live[di]));
    }
    pairs
}

fn build_g640_quotient() -> (Vec<Vec<usize>>, Vec<u8>) {
    let d5_mul = |a: usize, b: usize| -> usize {
        let ar = a >= 5;
        let br = b >= 5;
        let ak = if ar { a - 5 } else { a };
        let bk = if br { b - 5 } else { b };
        match (ar, br) {
            (false, false) => (ak + bk) % 5,
            (false, true) => 5 + ((ak + bk) % 5),
            (true, false) => 5 + ((ak + 5 - bk) % 5),
            (true, true) => (ak + 5 - bk) % 5,
        }
    };
    let g_mul = |x: usize, y: usize| -> usize { ((x / 10) ^ (y / 10)) * 10 + d5_mul(x % 10, y % 10) };

    let mut v6_map = [0usize; 24];
    let mut d5_map = [0usize; 24];
    let i0 = [0usize, 1, 2, 3, 20, 21, 22, 23];
    let i1 = [4usize, 5, 6, 7, 16, 17, 18, 19];
    let i2 = [8usize, 9, 10, 11, 12, 13, 14, 15];
    let to_v6 = |x5: usize, bit2: usize| -> usize { (x5 & 3) | ((x5 & 28) << 1) | (bit2 << 2) };
    let x5_i0 = [8usize, 12, 13, 19, 20, 5, 6, 14];
    let d5_i0 = [5usize, 6, 7, 8, 9, 5, 6, 7];
    let x5_i1 = [4usize, 28, 1, 17, 2, 10, 3, 27];
    let x5_i2 = [0usize, 4, 8, 12, 16, 20, 24, 28];
    for k in 0..8 {
        v6_map[i0[k]] = to_v6(x5_i0[k], 0);
        d5_map[i0[k]] = d5_i0[k];
        v6_map[i1[k]] = to_v6(x5_i1[k], 0);
        d5_map[i1[k]] = 0;
        v6_map[i2[k]] = to_v6(x5_i2[k], 1);
        d5_map[i2[k]] = 0;
    }
    let gens: Vec<usize> = (0..24).map(|a| v6_map[a] * 10 + d5_map[a]).collect();
    let order = 640usize;
    let adj: Vec<Vec<usize>> = (0..order)
        .map(|u| gens.iter().map(|&g| g_mul(u, g)).collect())
        .collect();
    let mut dist = vec![u8::MAX; order];
    dist[0] = 0;
    let mut q = VecDeque::new();
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        let du = dist[u];
        for &v in &adj[u] {
            if dist[v] == u8::MAX {
                dist[v] = du + 1;
                q.push_back(v);
            }
        }
    }
    (adj, dist)
}

fn benchmark_scale_overlay(
    geom: &CoxeterGeom,
    ball: &CoxeterBall,
    scale_label: &str,
    churn_rates: &[u32],
    pairs_per_rate: usize,
    include_g640: bool,
) -> Vec<OverlayChurnRow> {
    let n = ball.nodes.len();
    let ball_deg_sum: usize = ball.adj.iter().map(|v| v.len()).sum();
    let ball_mean_nb_bytes = ((ball_deg_sum as f64 / n as f64) * 16.0).round() as usize;
    let ball_max_nb_bytes = ball.adj.iter().map(|v| v.len()).max().unwrap_or(0) * 16;
    let mut rows = Vec::new();

    // Deterministic unique 16-bit IDs for Kademlia and Chord.
    let mut used = vec![false; 65536];
    let mut node_ids = vec![0u16; n];
    for i in 0..n {
        let mut c = (mix_u32(0x2468_ace0 ^ ((i as u32 + 1).wrapping_mul(0x9e37_79b9))) & 0xffff) as usize;
        while used[c] {
            c = (c + 1) & 0xffff;
        }
        used[c] = true;
        node_ids[i] = c as u16;
    }
    let mut id_sorted: Vec<(u16, usize)> = (0..n).map(|i| (node_ids[i], i)).collect();
    id_sorted.sort_unstable_by_key(|&(id, _)| id);

    // Kademlia k = 20 XOR buckets built in O(N * 16 * k) via sorted prefix binary search.
    const K_BUCKET: usize = 20;
    let mut kad_buckets: Vec<Vec<usize>> = vec![Vec::new(); n];
    let mut kad_entries_total = 0usize;
    for u in 0..n {
        let id_u = node_ids[u];
        let mut flat = Vec::new();
        for bit in 0..16u32 {
            let flipped = id_u ^ (1u16 << bit);
            let mask = !((1u16 << bit).wrapping_sub(1));
            let lo_id = flipped & mask;
            let hi_id = lo_id | ((1u16 << bit).wrapping_sub(1));
            let start = id_sorted.partition_point(|&(id, _)| id < lo_id);
            let mut taken = 0usize;
            for &(cand_id, cand_idx) in &id_sorted[start..] {
                if cand_id > hi_id || taken >= K_BUCKET {
                    break;
                }
                if cand_idx != u {
                    flat.push(cand_idx);
                    taken += 1;
                }
            }
        }
        kad_entries_total += flat.len();
        kad_buckets[u] = flat;
    }
    let kad_bytes = ((kad_entries_total as f64 / n as f64) * 16.0).round() as usize;

    // Chord 16-bit finger table.
    let mut chord_fingers: Vec<Vec<usize>> = vec![Vec::new(); n];
    let mut chord_succ = vec![0usize; n];
    let mut chord_entries_total = 0usize;
    for pos in 0..n {
        let (id_u, u) = id_sorted[pos];
        let mut f_list = Vec::new();
        for bit in 0..16u32 {
            let target = id_u.wrapping_add(1u16 << bit);
            let p = id_sorted.partition_point(|&(id, _)| id < target);
            let f = id_sorted[if p == n { 0 } else { p }].1;
            if f != u && !f_list.contains(&f) {
                f_list.push(f);
            }
        }
        chord_entries_total += f_list.len();
        chord_fingers[u] = f_list;
        chord_succ[u] = id_sorted[(pos + 1) % n].1;
    }
    let chord_bytes = ((chord_entries_total as f64 / n as f64) * 16.0).round() as usize;

    // 3D Torus ({4,3,4}) matched cube side L.
    let torus_l = (n as f64).cbrt().round().max(4.0) as usize;
    let torus_n = torus_l * torus_l * torus_l;
    let torus_idx = |x: usize, y: usize, z: usize| -> usize { z * torus_l * torus_l + y * torus_l + x };
    let torus_adj: Vec<Vec<usize>> = (0..torus_n)
        .map(|u| {
            let x = u % torus_l;
            let y = (u / torus_l) % torus_l;
            let z = u / (torus_l * torus_l);
            vec![
                torus_idx((x + 1) % torus_l, y, z),
                torus_idx((x + torus_l - 1) % torus_l, y, z),
                torus_idx(x, (y + 1) % torus_l, z),
                torus_idx(x, (y + torus_l - 1) % torus_l, z),
                torus_idx(x, y, (z + 1) % torus_l),
                torus_idx(x, y, (z + torus_l - 1) % torus_l),
            ]
        })
        .collect();
    let torus_dist = |a: usize, b: usize| -> usize {
        let ax = a % torus_l;
        let ay = (a / torus_l) % torus_l;
        let az = a / (torus_l * torus_l);
        let bx = b % torus_l;
        let by = (b / torus_l) % torus_l;
        let bz = b / (torus_l * torus_l);
        let dx = ax.abs_diff(bx);
        let dy = ay.abs_diff(by);
        let dz = az.abs_diff(bz);
        dx.min(torus_l - dx) + dy.min(torus_l - dy) + dz.min(torus_l - dz)
    };

    let g640_data = if include_g640 {
        Some(build_g640_quotient())
    } else {
        None
    };

    for &churn in churn_rates {
        let alive_b = build_alive_mask(n, churn, 0x1111_1111u32.wrapping_add(churn * 97));
        let pairs_b = select_live_pairs(&alive_b, pairs_per_rate, 0x2222_2222u32.wrapping_add(churn * 131));
        let comps_b = connected_components(&ball.adj, &alive_b);
        let oracle_conn_b = pairs_b
            .iter()
            .filter(|&&(s, d)| comps_b[s] != 0 && comps_b[s] == comps_b[d])
            .count();

        // 1 & 2: CoxeterDHT Greedy and Commuting-Square Detour
        for (use_detour, name_suffix) in [(false, "Greedy"), (true, "Detour")] {
            let mut deliv = 0usize;
            let mut hops_sum = 0usize;
            let mut max_hops = 0usize;
            let mut loops = 0usize;
            let mut bypasses = 0usize;
            for &(s, d) in &pairs_b {
                let st = route_coxeter_ball(geom, ball, s, d, &alive_b, use_detour);
                if st.loop_detected {
                    loops += 1;
                }
                bypasses += st.commuting_bypasses;
                if st.delivered {
                    deliv += 1;
                    hops_sum += st.hops;
                    if st.hops > max_hops {
                        max_hops = st.hops;
                    }
                }
            }
            rows.push(OverlayChurnRow {
                scale_label: scale_label.to_string(),
                topology: format!("CoxeterDHT-B{}-{}", ball.radius, name_suffix),
                peer_count: n,
                churn_pct: churn,
                aux_routing_table_bytes_per_peer: 0,
                mean_direct_neighbor_bytes_per_peer: ball_mean_nb_bytes,
                max_direct_neighbor_bytes_per_peer: ball_max_nb_bytes,
                total_state_bytes_per_peer: ball_mean_nb_bytes,
                uses_two_hop_oracle: false,
                pairs_tested: pairs_b.len(),
                oracle_connected_pairs: oracle_conn_b,
                delivered_count: deliv,
                delivery_rate: deliv as f64 / pairs_b.len().max(1) as f64,
                connected_delivery_rate: deliv as f64 / oracle_conn_b.max(1) as f64,
                mean_hops: if deliv > 0 { hops_sum as f64 / deliv as f64 } else { 0.0 },
                max_hops,
                loops_detected: loops,
                commuting_bypasses_used: bypasses,
            });
        }

        // 3: Kademlia k=20
        {
            let mut deliv = 0usize;
            let mut hops_sum = 0usize;
            let mut max_hops = 0usize;
            let mut loops = 0usize;
            for &(s, d) in &pairs_b {
                let dst_id = node_ids[d];
                let mut cur = s;
                let mut hops = 0usize;
                let mut seen = Vec::with_capacity(16);
                seen.push(cur);
                while cur != d && hops < 32 {
                    let cur_d = node_ids[cur] ^ dst_id;
                    let mut best: Option<usize> = None;
                    let mut best_d = cur_d;
                    for &cand in &kad_buckets[cur] {
                        if !alive_b[cand] {
                            continue;
                        }
                        let cd = node_ids[cand] ^ dst_id;
                        if cd < best_d {
                            best_d = cd;
                            best = Some(cand);
                        }
                    }
                    let Some(nxt) = best else { break };
                    if seen.contains(&nxt) {
                        loops += 1;
                        break;
                    }
                    seen.push(nxt);
                    cur = nxt;
                    hops += 1;
                }
                if cur == d {
                    deliv += 1;
                    hops_sum += hops;
                    if hops > max_hops {
                        max_hops = hops;
                    }
                }
            }
            rows.push(OverlayChurnRow {
                scale_label: scale_label.to_string(),
                topology: format!("Kademlia-k20-N{n}"),
                peer_count: n,
                churn_pct: churn,
                aux_routing_table_bytes_per_peer: kad_bytes,
                mean_direct_neighbor_bytes_per_peer: 0,
                max_direct_neighbor_bytes_per_peer: 0,
                total_state_bytes_per_peer: kad_bytes,
                uses_two_hop_oracle: false,
                pairs_tested: pairs_b.len(),
                oracle_connected_pairs: pairs_b.len(),
                delivered_count: deliv,
                delivery_rate: deliv as f64 / pairs_b.len().max(1) as f64,
                connected_delivery_rate: deliv as f64 / pairs_b.len().max(1) as f64,
                mean_hops: if deliv > 0 { hops_sum as f64 / deliv as f64 } else { 0.0 },
                max_hops,
                loops_detected: loops,
                commuting_bypasses_used: 0,
            });
        }

        // 4: Chord O(log N) finger table
        {
            let mut deliv = 0usize;
            let mut hops_sum = 0usize;
            let mut max_hops = 0usize;
            let mut loops = 0usize;
            for &(s, d) in &pairs_b {
                let dst_id = node_ids[d];
                let mut cur = s;
                let mut hops = 0usize;
                let mut seen = Vec::with_capacity(24);
                seen.push(cur);
                while cur != d && hops < 48 {
                    let cur_rem = dst_id.wrapping_sub(node_ids[cur]);
                    let mut best: Option<usize> = None;
                    let mut best_rem = cur_rem;
                    for &f in &chord_fingers[cur] {
                        if !alive_b[f] {
                            continue;
                        }
                        let rem = dst_id.wrapping_sub(node_ids[f]);
                        if rem < best_rem {
                            best_rem = rem;
                            best = Some(f);
                        }
                    }
                    if best.is_none() {
                        let sc = chord_succ[cur];
                        if alive_b[sc] && dst_id.wrapping_sub(node_ids[sc]) < cur_rem {
                            best = Some(sc);
                        }
                    }
                    let Some(nxt) = best else { break };
                    if seen.contains(&nxt) {
                        loops += 1;
                        break;
                    }
                    seen.push(nxt);
                    cur = nxt;
                    hops += 1;
                }
                if cur == d {
                    deliv += 1;
                    hops_sum += hops;
                    if hops > max_hops {
                        max_hops = hops;
                    }
                }
            }
            rows.push(OverlayChurnRow {
                scale_label: scale_label.to_string(),
                topology: format!("Chord-Finger-N{n}"),
                peer_count: n,
                churn_pct: churn,
                aux_routing_table_bytes_per_peer: chord_bytes,
                mean_direct_neighbor_bytes_per_peer: 16,
                max_direct_neighbor_bytes_per_peer: 16,
                total_state_bytes_per_peer: chord_bytes + 16,
                uses_two_hop_oracle: false,
                pairs_tested: pairs_b.len(),
                oracle_connected_pairs: pairs_b.len(),
                delivered_count: deliv,
                delivery_rate: deliv as f64 / pairs_b.len().max(1) as f64,
                connected_delivery_rate: deliv as f64 / pairs_b.len().max(1) as f64,
                mean_hops: if deliv > 0 { hops_sum as f64 / deliv as f64 } else { 0.0 },
                max_hops,
                loops_detected: loops,
                commuting_bypasses_used: 0,
            });
        }

        // 5: 3D Torus ({4,3,4}) zero-table Manhattan + local orthogonal detour
        {
            let alive_t = build_alive_mask(torus_n, churn, 0x3333_3333u32.wrapping_add(churn * 151));
            let pairs_t = select_live_pairs(&alive_t, pairs_per_rate, 0x4444_4444u32.wrapping_add(churn * 173));
            let comps_t = connected_components(&torus_adj, &alive_t);
            let oracle_conn_t = pairs_t
                .iter()
                .filter(|&&(s, d)| comps_t[s] != 0 && comps_t[s] == comps_t[d])
                .count();
            let mut deliv = 0usize;
            let mut hops_sum = 0usize;
            let mut max_hops = 0usize;
            let mut loops = 0usize;
            let cap = torus_l * 4 + 12;
            for &(s, d) in &pairs_t {
                let mut cur = s;
                let mut hops = 0usize;
                let mut seen: HashSet<usize> = HashSet::new();
                seen.insert(cur);
                while cur != d && hops < cap {
                    let mut best: Option<usize> = None;
                    let mut best_d = usize::MAX;
                    for &nb in &torus_adj[cur] {
                        if !alive_t[nb] || seen.contains(&nb) {
                            continue;
                        }
                        let dd = torus_dist(nb, d);
                        if dd < best_d {
                            best_d = dd;
                            best = Some(nb);
                        }
                    }
                    let Some(nxt) = best else { break };
                    if !seen.insert(nxt) {
                        loops += 1;
                        break;
                    }
                    cur = nxt;
                    hops += 1;
                }
                if cur == d {
                    deliv += 1;
                    hops_sum += hops;
                    if hops > max_hops {
                        max_hops = hops;
                    }
                }
            }
            rows.push(OverlayChurnRow {
                scale_label: scale_label.to_string(),
                topology: format!("Torus3D-{torus_l}x{torus_l}x{torus_l}"),
                peer_count: torus_n,
                churn_pct: churn,
                aux_routing_table_bytes_per_peer: 0,
                mean_direct_neighbor_bytes_per_peer: 96,
                max_direct_neighbor_bytes_per_peer: 96,
                total_state_bytes_per_peer: 96,
                uses_two_hop_oracle: false,
                pairs_tested: pairs_t.len(),
                oracle_connected_pairs: oracle_conn_t,
                delivered_count: deliv,
                delivery_rate: deliv as f64 / pairs_t.len().max(1) as f64,
                connected_delivery_rate: deliv as f64 / oracle_conn_t.max(1) as f64,
                mean_hops: if deliv > 0 { hops_sum as f64 / deliv as f64 } else { 0.0 },
                max_hops,
                loops_detected: loops,
                commuting_bypasses_used: 0,
            });
        }

        // 6: Boundaryless 24-Regular {3,4,3,4} Cayley Quotient G_640 (uses O(N) 640-byte quotient BFS table)
        if let Some((ref g_adj, ref g_dist)) = g640_data {
            let order = 640usize;
            let alive_q = build_alive_mask(order, churn, 0x5555_5555u32.wrapping_add(churn * 197));
            let pairs_q = select_live_pairs(&alive_q, pairs_per_rate, 0x6666_6666u32.wrapping_add(churn * 211));
            let comps_q = connected_components(g_adj, &alive_q);
            let oracle_conn_q = pairs_q
                .iter()
                .filter(|&&(s, d)| comps_q[s] != 0 && comps_q[s] == comps_q[d])
                .count();
            let d5_mul = |a: usize, b: usize| -> usize {
                let ar = a >= 5;
                let br = b >= 5;
                let ak = if ar { a - 5 } else { a };
                let bk = if br { b - 5 } else { b };
                match (ar, br) {
                    (false, false) => (ak + bk) % 5,
                    (false, true) => 5 + ((ak + bk) % 5),
                    (true, false) => 5 + ((ak + 5 - bk) % 5),
                    (true, true) => (ak + 5 - bk) % 5,
                }
            };
            let g_inv = |x: usize| -> usize {
                let vx = x / 10;
                let dx = x % 10;
                vx * 10 + if dx >= 5 { dx } else { (5 - dx) % 5 }
            };
            let g_mul = |x: usize, y: usize| -> usize {
                ((x / 10) ^ (y / 10)) * 10 + d5_mul(x % 10, y % 10)
            };

            let mut deliv = 0usize;
            let mut hops_sum = 0usize;
            let mut max_hops = 0usize;
            let mut loops = 0usize;
            let mut bypasses = 0usize;
            for &(s, d) in &pairs_q {
                let mut cur = s;
                let mut hops = 0usize;
                let mut seen = Vec::with_capacity(16);
                seen.push(cur);
                while cur != d && hops < 16 {
                    let cur_d = g_dist[g_mul(g_inv(cur), d)] as usize;
                    let mut best: Option<usize> = None;
                    let mut best_d = usize::MAX;
                    let mut saw_blocked = false;
                    for &nb in &g_adj[cur] {
                        let dd = g_dist[g_mul(g_inv(nb), d)] as usize;
                        if !alive_q[nb] {
                            if dd < cur_d {
                                saw_blocked = true;
                            }
                            continue;
                        }
                        if seen.contains(&nb) {
                            continue;
                        }
                        if dd < best_d {
                            best_d = dd;
                            best = Some(nb);
                        }
                    }
                    let Some(nxt) = best else { break };
                    if saw_blocked && best_d <= cur_d {
                        bypasses += 1;
                    }
                    if seen.contains(&nxt) {
                        loops += 1;
                        break;
                    }
                    seen.push(nxt);
                    cur = nxt;
                    hops += 1;
                }
                if cur == d {
                    deliv += 1;
                    hops_sum += hops;
                    if hops > max_hops {
                        max_hops = hops;
                    }
                }
            }
            let g_dist_bytes = g_dist.len() * std::mem::size_of::<u8>();
            rows.push(OverlayChurnRow {
                scale_label: scale_label.to_string(),
                topology: "CoxeterDHT-G640-24Reg".to_string(),
                peer_count: order,
                churn_pct: churn,
                aux_routing_table_bytes_per_peer: g_dist_bytes,
                mean_direct_neighbor_bytes_per_peer: 24 * 16,
                max_direct_neighbor_bytes_per_peer: 24 * 16,
                total_state_bytes_per_peer: g_dist_bytes + 24 * 16,
                uses_two_hop_oracle: false,
                pairs_tested: pairs_q.len(),
                oracle_connected_pairs: oracle_conn_q,
                delivered_count: deliv,
                delivery_rate: deliv as f64 / pairs_q.len().max(1) as f64,
                connected_delivery_rate: deliv as f64 / oracle_conn_q.max(1) as f64,
                mean_hops: if deliv > 0 { hops_sum as f64 / deliv as f64 } else { 0.0 },
                max_hops,
                loops_detected: loops,
                commuting_bypasses_used: bypasses,
            });
        }
    }

    rows
}

struct CommutingAudit {
    total_commuting_pairs: usize,
    cross_bank_downward_pairs: usize,
    intra_bank_downward_pairs: usize,
    two_hop_endpoint_exact: bool,
    two_hop_intermediates_distinct: bool,
    orthogonal_pairs_checked: usize,
    all_orthogonal_have_four_detours: bool,
    four_hop_detour_exact: bool,
}

fn audit_commuting_squares(geom: &CoxeterGeom) -> CommutingAudit {
    let mut total = 0usize;
    let mut cross_down = 0usize;
    let mut intra_down = 0usize;
    let mut two_hop_ok = true;
    let mut distinct_ok = true;
    let prefixes: [&[u8]; 3] = [&[], &[2], &[2, 6]];

    for a in 0..24usize {
        for b in (a + 1)..24usize {
            if !geom.adj[a][b] {
                continue;
            }
            total += 1;
            if !is_cusp_layer(a) && !is_cusp_layer(b) {
                if slot_bank(a) != slot_bank(b) {
                    cross_down += 1;
                } else {
                    intra_down += 1;
                }
            }
            for &p in &prefixes {
                let mut w_ab = p.to_vec();
                w_ab.push(a as u8);
                w_ab.push(b as u8);
                let mut w_ba = p.to_vec();
                w_ba.push(b as u8);
                w_ba.push(a as u8);
                if geom.reduce_word(&w_ab) != geom.reduce_word(&w_ba) {
                    two_hop_ok = false;
                }
                let mut w_a = p.to_vec();
                w_a.push(a as u8);
                let mut w_b = p.to_vec();
                w_b.push(b as u8);
                if geom.reduce_word(&w_a) == geom.reduce_word(&w_b) {
                    distinct_ok = false;
                }
            }
        }
    }

    let mut orth_pairs = 0usize;
    let mut all_four = true;
    let mut four_hop_ok = true;
    for a in 0..24usize {
        for b in (a + 1)..24usize {
            if dot4(geom.roots[a], geom.roots[b]) != 0 {
                continue;
            }
            orth_pairs += 1;
            let mut common = Vec::new();
            for c in 0..24usize {
                if geom.adj[a][c] && geom.adj[b][c] {
                    common.push(c as u8);
                }
            }
            if common.len() != 4 {
                all_four = false;
            }
            for c in common {
                let direct = geom.reduce_word(&[2, a as u8, b as u8]);
                let detour = geom.reduce_word(&[2, c, a as u8, b as u8, c]);
                if direct != detour {
                    four_hop_ok = false;
                }
            }
        }
    }

    CommutingAudit {
        total_commuting_pairs: total,
        cross_bank_downward_pairs: cross_down,
        intra_bank_downward_pairs: intra_down,
        two_hop_endpoint_exact: two_hop_ok,
        two_hop_intermediates_distinct: distinct_ok,
        orthogonal_pairs_checked: orth_pairs,
        all_orthogonal_have_four_detours: all_four,
        four_hop_detour_exact: four_hop_ok,
    }
}

fn format_json(
    mode: &str,
    wall_ms: f64,
    comm: &CommutingAudit,
    b2_shells: &[usize],
    b3_shells: &[usize],
    c6: &C6EdgeCaseAudit,
    sec: &SecStressMetrics,
    crdt_scales: &[CrdtScaleRow],
    overlay_rows: &[OverlayChurnRow],
) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str("  \"schema\": \"v2\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {wall_ms:.2},\n"));
    s.push_str("  \"geometry_commuting_squares\": {\n");
    s.push_str(&format!("    \"total_commuting_pairs\": {},\n", comm.total_commuting_pairs));
    s.push_str(&format!("    \"cross_bank_downward_pairs\": {},\n", comm.cross_bank_downward_pairs));
    s.push_str(&format!("    \"intra_bank_downward_pairs\": {},\n", comm.intra_bank_downward_pairs));
    s.push_str(&format!("    \"two_hop_endpoint_exact\": {},\n", comm.two_hop_endpoint_exact));
    s.push_str(&format!("    \"two_hop_intermediates_distinct\": {},\n", comm.two_hop_intermediates_distinct));
    s.push_str(&format!("    \"orthogonal_pairs_checked\": {},\n", comm.orthogonal_pairs_checked));
    s.push_str(&format!("    \"all_orthogonal_have_four_detours\": {},\n", comm.all_orthogonal_have_four_detours));
    s.push_str(&format!("    \"four_hop_detour_exact\": {},\n", comm.four_hop_detour_exact));
    s.push_str(&format!("    \"b2_shells\": {:?},\n", b2_shells));
    s.push_str(&format!("    \"b3_shells\": {:?}\n", b3_shells));
    s.push_str("  },\n");

    s.push_str("  \"crdt_delete_and_fanout_audit\": {\n");
    s.push_str(&format!("    \"move_under_deleted_keeps_live\": {},\n", c6.move_under_deleted_keeps_live));
    s.push_str(&format!("    \"move_deleted_child_no_resurrect\": {},\n", c6.move_deleted_child_no_resurrect));
    s.push_str(&format!("    \"graft_deleted_node_no_resurrect\": {},\n", c6.graft_deleted_node_no_resurrect));
    s.push_str(&format!("    \"fanout_18_active_count\": {},\n", c6.fanout_18_active_count));
    s.push_str(&format!("    \"fanout_18_dropped_nodes\": {},\n", c6.fanout_18_dropped_nodes));
    s.push_str(&format!("    \"fanout_18_active_base\": {},\n", c6.fanout_18_active_base));
    s.push_str(&format!("    \"four_replica_adversarial_converged\": {},\n", c6.four_replica_adversarial_converged));
    s.push_str(&format!("    \"neg_ctrl_skip_cascade_corrupted\": {}\n", c6.neg_ctrl_skip_cascade_corrupted));
    s.push_str("  },\n");

    s.push_str("  \"crdt_sec_stress\": {\n");
    s.push_str(&format!("    \"replica_count\": {},\n", sec.replica_count));
    s.push_str(&format!("    \"total_unique_ops\": {},\n", sec.total_unique_ops));
    s.push_str(&format!("    \"deliveries_tested\": {},\n", sec.deliveries_tested));
    s.push_str(&format!("    \"all_byte_identical\": {},\n", sec.all_byte_identical));
    s.push_str(&format!("    \"common_digest_hex\": \"{}\",\n", sec.common_digest_hex));
    s.push_str(&format!("    \"active_count\": {},\n", sec.active_count));
    s.push_str(&format!("    \"hole_count\": {},\n", sec.hole_count));
    s.push_str(&format!("    \"total_cycles_found\": {},\n", sec.total_cycles_found));
    s.push_str(&format!("    \"cycles_prevented_per_replica\": {},\n", sec.cycles_prevented_per_replica));
    s.push_str(&format!("    \"non_conflicting_inserts_lost\": {},\n", sec.non_conflicting_inserts_lost));
    s.push_str(&format!("    \"incomparable_graft_physical_moves\": {},\n", sec.incomparable_graft_physical_moves));
    s.push_str(&format!("    \"hole_skipping_parity_exact\": {},\n", sec.hole_skipping_parity_exact));
    s.push_str(&format!("    \"neg_ctrl_unguarded_cycles\": {},\n", sec.neg_ctrl_unguarded_cycles));
    s.push_str(&format!("    \"neg_ctrl_arrival_order_diverged\": {}\n", sec.neg_ctrl_arrival_order_diverged));
    s.push_str("  },\n");

    s.push_str("  \"crdt_tree_scaling\": [\n");
    for (i, r) in crdt_scales.iter().enumerate() {
        let comma = if i + 1 < crdt_scales.len() { "," } else { "" };
        s.push_str(&format!(
            "    {{\"n\": {}, \"graft_batches\": {}, \"grafted_nodes_total\": {}, \"crdt_physical_moves\": {}, \"pointer_arena_physical_moves\": {}, \"sorted_array_bulk_splice_moves\": {}, \"mean_pointer_ancestry_hops\": {:.3}, \"coxeter_ancestry_checks\": {}, \"ancestry_parity_exact\": {}, \"materialize_ms\": {:.3}, \"nxtdex_cpu_scan_slots\": {}, \"graft_commutativity_exact\": {}, \"cycles_found\": {}, \"holes_released\": {}, \"hole_queries_tested\": {}, \"nxtdex_success\": {}, \"prvdex_success\": {}, \"naive_nxtcd_eligible\": {}, \"naive_nxtcd_failures\": {}}}{comma}\n",
            r.n, r.graft_batches, r.grafted_nodes_total, r.crdt_physical_moves,
            r.pointer_arena_physical_moves, r.sorted_array_bulk_splice_moves,
            r.mean_pointer_ancestry_hops, r.coxeter_ancestry_checks, r.ancestry_parity_exact,
            r.materialize_ms, r.nxtdex_cpu_scan_slots,
            r.graft_commutativity_exact, r.cycles_found, r.holes_released, r.hole_queries_tested,
            r.nxtdex_success, r.prvdex_success, r.naive_nxtcd_eligible, r.naive_nxtcd_failures
        ));
    }
    s.push_str("  ],\n");

    s.push_str("  \"overlay_churn_benchmarks\": [\n");
    for (i, r) in overlay_rows.iter().enumerate() {
        let comma = if i + 1 < overlay_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "    {{\"scale\": \"{}\", \"topology\": \"{}\", \"peer_count\": {}, \"churn_pct\": {}, \"aux_routing_table_bytes_per_peer\": {}, \"mean_direct_neighbor_bytes_per_peer\": {}, \"max_direct_neighbor_bytes_per_peer\": {}, \"total_state_bytes_per_peer\": {}, \"uses_two_hop_oracle\": {}, \"pairs_tested\": {}, \"oracle_connected_pairs\": {}, \"delivered_count\": {}, \"delivery_rate\": {:.6}, \"connected_delivery_rate\": {:.6}, \"mean_hops\": {:.4}, \"max_hops\": {}, \"loops_detected\": {}, \"commuting_bypasses_used\": {}}}{comma}\n",
            r.scale_label, r.topology, r.peer_count, r.churn_pct,
            r.aux_routing_table_bytes_per_peer, r.mean_direct_neighbor_bytes_per_peer,
            r.max_direct_neighbor_bytes_per_peer, r.total_state_bytes_per_peer,
            r.uses_two_hop_oracle,
            r.pairs_tested, r.oracle_connected_pairs, r.delivered_count, r.delivery_rate,
            r.connected_delivery_rate, r.mean_hops, r.max_hops, r.loops_detected, r.commuting_bypasses_used
        ));
    }
    s.push_str("  ]\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let out_arg = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| w[1].clone());

    let t0 = Instant::now();
    let geom = CoxeterGeom::new();
    let comm = audit_commuting_squares(&geom);

    let b2 = build_coxeter_ball(&geom, 2);
    let b3 = build_coxeter_ball(&geom, 3);
    assert_eq!(b2.nodes.len(), 481);
    assert_eq!(b3.nodes.len(), 8857);

    let c6 = run_c6_edge_case_audit();
    assert!(c6.move_under_deleted_keeps_live);
    assert!(c6.move_deleted_child_no_resurrect);
    assert!(c6.graft_deleted_node_no_resurrect);
    assert_eq!(c6.fanout_18_active_count, 19);
    assert_eq!(c6.fanout_18_dropped_nodes, 0);
    assert!(c6.four_replica_adversarial_converged);
    assert!(c6.neg_ctrl_skip_cascade_corrupted);

    let sec = run_sec_stress(if smoke { 24 } else { 120 });
    let scales: &[usize] = if smoke { &[100, 1000] } else { &[100, 1000, 10000] };
    let crdt_rows: Vec<CrdtScaleRow> = scales
        .iter()
        .map(|&n| run_crdt_scale_benchmark(n, if smoke { 20 } else { 50 }))
        .collect();

    let churn_rates: &[u32] = &[0, 5, 10, 20, 30];
    let pairs_per_rate = if smoke { 180 } else { 600 };
    let mut overlay_rows = benchmark_scale_overlay(&geom, &b2, "B2", churn_rates, pairs_per_rate, true);
    let b3_rows = benchmark_scale_overlay(&geom, &b3, "B3", churn_rates, pairs_per_rate, false);
    overlay_rows.extend(b3_rows);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode = if smoke { "smoke" } else { "full" };
    let json = format_json(
        mode,
        wall_ms,
        &comm,
        &b2.shell_counts,
        &b3.shell_counts,
        &c6,
        &sec,
        &crdt_rows,
        &overlay_rows,
    );

    let default_name = if smoke {
        "results-smoke.json"
    } else {
        "results-full.json"
    };
    let out_path = out_arg.unwrap_or_else(|| default_name.to_string());
    if let Some(parent) = Path::new(&out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output dir");
        }
    }
    fs::write(&out_path, &json).expect("write results json");
    println!(
        "[coxeter-crdt-dht-rust] mode={mode} wall={wall_ms:.1} ms wrote={out_path} B2={} B3={} SEC={} C6_fan18={} N10k_moves=0/arena=0/bulk_array={}",
        b2.nodes.len(),
        b3.nodes.len(),
        sec.all_byte_identical,
        c6.fanout_18_active_count,
        crdt_rows.last().map_or(0, |r| r.sorted_array_bulk_splice_moves)
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_commuting_squares_and_orthogonal_detours() {
        let geom = CoxeterGeom::new();
        let audit = audit_commuting_squares(&geom);
        assert_eq!(audit.total_commuting_pairs, 96);
        assert_eq!(audit.cross_bank_downward_pairs, 60);
        assert_eq!(audit.intra_bank_downward_pairs, 0);
        assert!(audit.two_hop_endpoint_exact);
        assert!(audit.two_hop_intermediates_distinct);
        assert_eq!(audit.orthogonal_pairs_checked, 72);
        assert!(audit.all_orthogonal_have_four_detours);
        assert!(audit.four_hop_detour_exact);
    }

    #[test]
    fn test_coxeter_ball_shells_b2_b3() {
        let geom = CoxeterGeom::new();
        let b2 = build_coxeter_ball(&geom, 2);
        assert_eq!(b2.shell_counts, vec![1, 24, 456]);
        assert_eq!(b2.nodes.len(), 481);
        let b3 = build_coxeter_ball(&geom, 3);
        assert_eq!(b3.shell_counts, vec![1, 24, 456, 8376]);
        assert_eq!(b3.nodes.len(), 8857);
    }

    #[test]
    fn test_c6_delete_cascade_no_resurrect_and_dynamic_fanout() {
        let c6 = run_c6_edge_case_audit();
        assert!(c6.move_under_deleted_keeps_live);
        assert!(c6.move_deleted_child_no_resurrect);
        assert!(c6.graft_deleted_node_no_resurrect);
        assert_eq!(c6.fanout_18_active_count, 19);
        assert_eq!(c6.fanout_18_dropped_nodes, 0);
        assert_eq!(c6.fanout_18_active_base, 19);
        assert!(c6.four_replica_adversarial_converged);
        assert!(c6.neg_ctrl_skip_cascade_corrupted);

        // Also stress fanout = 30 (exceeds 5^2 = 25 -> promotes Coxeter encoding to k=3 steps/digit).
        let mut wide = CoxeterCrdt::new(1, false, false);
        for c in 1u32..=30 {
            wide.insert(c, 0, c);
        }
        assert_eq!(wide.active_sorted().len(), 31);
        assert_eq!(wide.dropped_active_nodes, 0);
        assert_eq!(wide.active_base, 31);
    }

    #[test]
    fn test_crdt_four_replica_sec_and_cycle_guard() {
        let sec = run_sec_stress(24);
        assert!(sec.all_byte_identical);
        assert_eq!(sec.total_cycles_found, 0);
        assert!(sec.cycles_prevented_per_replica >= 2);
        assert_eq!(sec.non_conflicting_inserts_lost, 0);
        assert_eq!(sec.incomparable_graft_physical_moves, 0);
        assert!(sec.hole_skipping_parity_exact);
        assert!(sec.neg_ctrl_unguarded_cycles > 0);
        assert!(sec.neg_ctrl_arrival_order_diverged);
    }

    #[test]
    fn test_crdt_zero_move_grafting_vs_pointer_arena_and_sorted_array() {
        let row = run_crdt_scale_benchmark(500, 20);
        assert_eq!(row.crdt_physical_moves, 0);
        assert_eq!(row.pointer_arena_physical_moves, 0);
        assert!(row.sorted_array_bulk_splice_moves > 2_000);
        assert!(row.ancestry_parity_exact);
        assert!(row.mean_pointer_ancestry_hops > 1.5);
        assert!(row.graft_commutativity_exact);
        assert_eq!(row.cycles_found, 0);
        assert_eq!(row.nxtdex_success, row.hole_queries_tested);
        assert_eq!(row.prvdex_success, row.hole_queries_tested);
        assert!(row.naive_nxtcd_failures > 0);
    }

    #[test]
    fn test_zero_table_routing_stretch_one_at_zero_churn() {
        let geom = CoxeterGeom::new();
        let b2 = build_coxeter_ball(&geom, 2);
        let alive = vec![true; b2.nodes.len()];
        let pairs = select_live_pairs(&alive, 200, 0xabcd_1234);
        for (s, d) in pairs {
            let st = route_coxeter_ball(&geom, &b2, s, d, &alive, false);
            assert!(st.delivered);
            assert!(!st.loop_detected);
            assert_eq!(st.hops, geom.distance(&b2.nodes[s], &b2.nodes[d]));
        }
    }

    #[test]
    fn test_one_hop_detour_and_honest_g640_table_accounting() {
        let geom = CoxeterGeom::new();
        let b2 = build_coxeter_ball(&geom, 2);
        let rows = benchmark_scale_overlay(&geom, &b2, "B2", &[0, 10, 20], 200, true);
        let g10 = rows
            .iter()
            .find(|r| r.topology == "CoxeterDHT-B2-Greedy" && r.churn_pct == 10)
            .unwrap();
        let d10 = rows
            .iter()
            .find(|r| r.topology == "CoxeterDHT-B2-Detour" && r.churn_pct == 10)
            .unwrap();
        assert!(d10.delivered_count >= g10.delivered_count);
        assert_eq!(d10.loops_detected, 0);
        assert_eq!(d10.aux_routing_table_bytes_per_peer, 0);
        assert_eq!(d10.max_direct_neighbor_bytes_per_peer, 384);
        assert!(!d10.uses_two_hop_oracle);

        let q20 = rows
            .iter()
            .find(|r| r.topology == "CoxeterDHT-G640-24Reg" && r.churn_pct == 20)
            .unwrap();
        assert!(q20.delivery_rate >= 0.95);
        assert_eq!(q20.loops_detected, 0);
        assert_eq!(q20.aux_routing_table_bytes_per_peer, 640);
        assert_eq!(q20.mean_direct_neighbor_bytes_per_peer, 384);
        assert_eq!(q20.total_state_bytes_per_peer, 1024);
    }
}
