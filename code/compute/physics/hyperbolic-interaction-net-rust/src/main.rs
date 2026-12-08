use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC MIXER, EXACT O^+(4,1; Z) {3,4,3,4} GEOMETRY, AND 60 COMMUTING-FACET SQUARES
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

const DOWNWARD_CUSP_18: [usize; 18] = [
    2, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];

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
    if slot <= 3 || slot >= 20 {
        0
    } else if (4..=7).contains(&slot) || (16..=19).contains(&slot) {
        1
    } else {
        2
    }
}

type Vec5 = [i128; 5];
const BASE_CENTER: Vec5 = [0, 0, 0, 0, 1];

fn facet_normals(roots: &[[i32; 4]; 24]) -> [Vec5; 24] {
    let mut out = [[0i128; 5]; 24];
    for i in 0..24 {
        out[i] = [
            roots[i][0] as i128,
            roots[i][1] as i128,
            roots[i][2] as i128,
            roots[i][3] as i128,
            1,
        ];
    }
    out
}

fn twice_b(x: Vec5, y: Vec5) -> i128 {
    let s = x[0]
        .checked_mul(y[0])
        .and_then(|v| v.checked_add(x[1].checked_mul(y[1])?))
        .and_then(|v| v.checked_add(x[2].checked_mul(y[2])?))
        .and_then(|v| v.checked_add(x[3].checked_mul(y[3])?))
        .and_then(|v| v.checked_sub(x[4].checked_mul(y[4])?))
        .expect("i128 overflow in twice_b");
    s.checked_mul(2).expect("i128 overflow in twice_b*2")
}

fn reflect_vec(normals: &[Vec5; 24], facet: usize, x: Vec5) -> Vec5 {
    let n = normals[facet];
    let p = twice_b(n, x);
    [
        x[0].checked_sub(p.checked_mul(n[0]).unwrap()).unwrap(),
        x[1].checked_sub(p.checked_mul(n[1]).unwrap()).unwrap(),
        x[2].checked_sub(p.checked_mul(n[2]).unwrap()).unwrap(),
        x[3].checked_sub(p.checked_mul(n[3]).unwrap()).unwrap(),
        x[4].checked_sub(p.checked_mul(n[4]).unwrap()).unwrap(),
    ]
}

fn apply_word_to_base(normals: &[Vec5; 24], word: &[usize]) -> Vec5 {
    let mut v = BASE_CENTER;
    for &f in word.iter().rev() {
        v = reflect_vec(normals, f, v);
    }
    v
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
        let mut block_idx: Vec<usize> = Vec::new();
        for i in 0..remaining.len() {
            let si = remaining[i];
            let mut comm = true;
            for j in 0..i {
                if !adj24[remaining[j]][si] {
                    comm = false;
                    break;
                }
            }
            if comm {
                block_idx.push(i);
            }
        }
        let mut block_vals: Vec<usize> = block_idx.iter().map(|&i| remaining[i]).collect();
        block_vals.sort_unstable();
        canon.extend_from_slice(&block_vals);
        for &idx in block_idx.iter().rev() {
            remaining.remove(idx);
        }
    }
    canon
}

fn coxeter_distance(u: &[usize], v: &[usize], adj24: &[[bool; 24]; 24]) -> usize {
    let mut raw: Vec<usize> = Vec::with_capacity(u.len() + v.len());
    for &x in u.iter().rev() {
        raw.push(x);
    }
    raw.extend_from_slice(v);
    reduce_cartier_foata(&raw, adj24).len()
}

fn build_commuting_pairs_60(adj24: &[[bool; 24]; 24]) -> Vec<(usize, usize)> {
    let mut out = Vec::with_capacity(60);
    for i in 0..DOWNWARD_CUSP_18.len() {
        let a = DOWNWARD_CUSP_18[i];
        for j in (i + 1)..DOWNWARD_CUSP_18.len() {
            let b = DOWNWARD_CUSP_18[j];
            if adj24[a][b] {
                out.push((a, b));
            }
        }
    }
    out
}

fn encode_bank_word(idx: usize, bank: usize) -> Vec<usize> {
    let gens = THREE_BANKS_DOWNWARD_6[bank];
    let mut w = Vec::with_capacity(12);
    let mut rem = idx + 1;
    let mut prev: Option<usize> = None;
    while rem > 0 {
        let modulo = if prev.is_none() { 6 } else { 5 };
        let d = rem % modulo;
        rem /= modulo;
        let choice = match prev {
            Some(p) if d >= p => d + 1,
            _ => d,
        };
        w.push(gens[choice]);
        prev = Some(choice);
    }
    w
}

// =================================================================================================
// 1. INTERACTION NET REPRESENTATION, AST COMPILER, AND MULTI-THREADED MUTEX-FREE SLAB REDUCER
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
#[allow(dead_code)]
enum Op2Kind {
    Add,
    Sub,
    Mul,
    Mod3,
}

impl Op2Kind {
    fn eval(self, a: i64, b: i64) -> i64 {
        match self {
            Op2Kind::Add => a + b,
            Op2Kind::Sub => a - b,
            Op2Kind::Mul => a * b,
            Op2Kind::Mod3 => (a + b).rem_euclid(3),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[allow(dead_code)]
enum AgentKind {
    Free(u32),             // interface port id (0 = ROOT)
    Con,                   // LAM / APP
    Dup(u32),              // duplication fan with label
    Sup(u32),              // superposition with label
    Era,                   // eraser
    Ref(u16),              // closed pure template id
    Num(i64),              // integer payload
    Op2(Op2Kind),          // arity 3: port 0=left, 1=right, 2=res
    Op2R(Op2Kind, i64),    // arity 2: port 0=right, 1=res
    Swi,                   // arity 3: port 0=num, 1=branches CON, 2=res
}

impl AgentKind {
    fn arity(self) -> usize {
        match self {
            AgentKind::Free(_) | AgentKind::Era | AgentKind::Ref(_) | AgentKind::Num(_) => 1,
            AgentKind::Op2R(_, _) => 2,
            AgentKind::Con
            | AgentKind::Dup(_)
            | AgentKind::Sup(_)
            | AgentKind::Op2(_)
            | AgentKind::Swi => 3,
        }
    }

    fn rank(self) -> u8 {
        match self {
            AgentKind::Era => 0,
            AgentKind::Ref(_) => 1,
            AgentKind::Num(_) => 2,
            AgentKind::Swi => 3,
            AgentKind::Op2(_) | AgentKind::Op2R(_, _) => 4,
            AgentKind::Con => 5,
            AgentKind::Dup(_) => 6,
            AgentKind::Sup(_) => 7,
            AgentKind::Free(_) => 99,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct PortRef {
    node: usize,
    port: u8,
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct Node {
    id: usize,
    kind: AgentKind,
    ports: [Option<PortRef>; 3],
    arity: u8,
}

impl Node {
    fn new(id: usize, kind: AgentKind) -> Self {
        Self {
            id,
            kind,
            ports: [None, None, None],
            arity: kind.arity() as u8,
        }
    }
}

#[derive(Clone)]
#[allow(dead_code)]
enum Expr {
    Var(String),
    Lam(String, Box<Expr>),
    App(Box<Expr>, Box<Expr>),
    Ref(u16),
    Num(i64),
    Op2(Op2Kind, Box<Expr>, Box<Expr>),
    Swi(Box<Expr>, Box<Expr>, Box<Expr>),
    Era,
}

fn count_free_var(expr: &Expr, name: &str) -> usize {
    match expr {
        Expr::Var(s) => usize::from(s == name),
        Expr::Lam(p, body) => {
            if p == name {
                0
            } else {
                count_free_var(body, name)
            }
        }
        Expr::App(f, a) => count_free_var(f, name) + count_free_var(a, name),
        Expr::Op2(_, l, r) => count_free_var(l, name) + count_free_var(r, name),
        Expr::Swi(s, z, p) => {
            count_free_var(s, name) + count_free_var(z, name) + count_free_var(p, name)
        }
        Expr::Ref(_) | Expr::Num(_) | Expr::Era => 0,
    }
}

fn church_expr(n: usize) -> Expr {
    let mut body = Expr::Var("x".to_string());
    for _ in 0..n {
        body = Expr::App(Box::new(Expr::Var("f".to_string())), Box::new(body));
    }
    Expr::Lam("f".to_string(), Box::new(Expr::Lam("x".to_string(), Box::new(body))))
}

fn scott_expr(n: usize) -> Expr {
    if n == 0 {
        Expr::Lam(
            "z".to_string(),
            Box::new(Expr::Lam("s".to_string(), Box::new(Expr::Var("z".to_string())))),
        )
    } else {
        Expr::Lam(
            "z".to_string(),
            Box::new(Expr::Lam(
                "s".to_string(),
                Box::new(Expr::App(
                    Box::new(Expr::Var("s".to_string())),
                    Box::new(scott_expr(n - 1)),
                )),
            )),
        )
    }
}

// Standard library Ref IDs
const REF_SCOTT_SUCC: u16 = 0;
const REF_SCOTT_ADD: u16 = 1;
const REF_SCOTT_ADD_STEP: u16 = 2;
const REF_SCOTT_MUL: u16 = 3;
const REF_SCOTT_MUL_STEP: u16 = 4;
const REF_SCOTT_FACT: u16 = 5;
const REF_SCOTT_FACT_STEP: u16 = 6;
const REF_TREE_SUM: u16 = 7;
const REF_TREE_SUM_STEP: u16 = 8;

fn build_std_defs() -> Vec<Expr> {
    let v = |s: &str| Expr::Var(s.to_string());
    let lam = |p: &str, b: Expr| Expr::Lam(p.to_string(), Box::new(b));
    let app = |f: Expr, a: Expr| Expr::App(Box::new(f), Box::new(a));
    let op2 = |k: Op2Kind, l: Expr, r: Expr| Expr::Op2(k, Box::new(l), Box::new(r));
    let swi = |s: Expr, z: Expr, p: Expr| Expr::Swi(Box::new(s), Box::new(z), Box::new(p));

    let scott_zero = lam("z", lam("s", v("z")));
    let scott_succ = lam("n", lam("z", lam("s", app(v("s"), v("n")))));
    let scott_add = lam("m", app(app(v("m"), lam("n", v("n"))), Expr::Ref(REF_SCOTT_ADD_STEP)));
    let scott_add_step = lam(
        "p",
        lam(
            "n",
            app(
                Expr::Ref(REF_SCOTT_SUCC),
                app(app(Expr::Ref(REF_SCOTT_ADD), v("p")), v("n")),
            ),
        ),
    );
    let scott_mul = lam(
        "m",
        app(app(v("m"), lam("n", scott_zero.clone())), Expr::Ref(REF_SCOTT_MUL_STEP)),
    );
    let scott_mul_step = lam(
        "p",
        lam(
            "n",
            app(
                app(Expr::Ref(REF_SCOTT_ADD), v("n")),
                app(app(Expr::Ref(REF_SCOTT_MUL), v("p")), v("n")),
            ),
        ),
    );
    let scott_fact = lam(
        "n",
        app(
            app(v("n"), app(Expr::Ref(REF_SCOTT_SUCC), scott_zero)),
            Expr::Ref(REF_SCOTT_FACT_STEP),
        ),
    );
    let scott_fact_step = lam(
        "p",
        app(
            app(Expr::Ref(REF_SCOTT_MUL), app(Expr::Ref(REF_SCOTT_SUCC), v("p"))),
            app(Expr::Ref(REF_SCOTT_FACT), v("p")),
        ),
    );
    let tree_sum = lam(
        "d",
        swi(v("d"), lam("lo", v("lo")), Expr::Ref(REF_TREE_SUM_STEP)),
    );
    let tree_sum_step = lam(
        "p",
        lam(
            "lo",
            op2(
                Op2Kind::Add,
                app(
                    app(Expr::Ref(REF_TREE_SUM), v("p")),
                    op2(Op2Kind::Mul, v("lo"), Expr::Num(2)),
                ),
                app(
                    app(Expr::Ref(REF_TREE_SUM), v("p")),
                    op2(
                        Op2Kind::Add,
                        op2(Op2Kind::Mul, v("lo"), Expr::Num(2)),
                        Expr::Num(1),
                    ),
                ),
            ),
        ),
    );

    vec![
        scott_succ,
        scott_add,
        scott_add_step,
        scott_mul,
        scott_mul_step,
        scott_fact,
        scott_fact_step,
        tree_sum,
        tree_sum_step,
    ]
}

/// Compact pre-compiled template for O(1)-per-node mutex-free REF instantiation inside any worker slab.
#[derive(Clone)]
struct CompiledTemplate {
    nodes: Vec<Node>,
    root: PortRef,
    dup_label_count: u32,
}

fn compile_template(expr: &Expr) -> CompiledTemplate {
    let mut net = InteractionNet::new(Vec::new());
    let root = net.compile_sub_expr(expr, &mut HashMap::new());
    let nodes: Vec<Node> = net.nodes.into_iter().map(|o| o.unwrap()).collect();
    CompiledTemplate {
        nodes,
        root,
        dup_label_count: net.next_dup_label - 1,
    }
}

#[derive(Clone)]
struct WakeRecord {
    step: usize,
    sink_word: Vec<usize>,
    sink_center: Vec5,
    prev_len: usize,
    prev_dup_label: u32,
    destroyed: [Node; 2],
    created_ids: Vec<usize>,
    ext_backups: Vec<(usize, u8, Option<PortRef>)>,
}

#[derive(Clone)]
struct InteractionNet {
    nodes: Vec<Option<Node>>,
    free_slots: Vec<usize>,
    next_dup_label: u32,
    steps: usize,
    closed_loops: usize,
    peak_live: usize,
    live_count: usize,
    templates: Vec<CompiledTemplate>,
    wake_sink: Vec<WakeRecord>,
    record_wake: bool,
    wake_cursor: usize,
}

impl InteractionNet {
    fn new(templates: Vec<CompiledTemplate>) -> Self {
        Self {
            nodes: Vec::new(),
            free_slots: Vec::new(),
            next_dup_label: 1,
            steps: 0,
            closed_loops: 0,
            peak_live: 0,
            live_count: 0,
            templates,
            wake_sink: Vec::new(),
            record_wake: false,
            wake_cursor: 0,
        }
    }

    fn add_node(&mut self, kind: AgentKind) -> usize {
        let id = if !self.record_wake {
            if let Some(slot) = self.free_slots.pop() {
                slot
            } else {
                let id = self.nodes.len();
                self.nodes.push(None);
                id
            }
        } else {
            let id = self.nodes.len();
            self.nodes.push(None);
            id
        };
        self.nodes[id] = Some(Node::new(id, kind));
        self.live_count += 1;
        if self.live_count > self.peak_live {
            self.peak_live = self.live_count;
        }
        id
    }

    fn wire(&mut self, a: usize, ap: u8, b: usize, bp: u8) {
        self.nodes[a].as_mut().unwrap().ports[ap as usize] = Some(PortRef { node: b, port: bp });
        self.nodes[b].as_mut().unwrap().ports[bp as usize] = Some(PortRef { node: a, port: ap });
    }

    fn compile_root(&mut self, expr: &Expr) -> usize {
        let root_id = self.add_node(AgentKind::Free(0));
        let mut env = HashMap::new();
        let entry = self.compile_sub_expr(expr, &mut env);
        self.wire(root_id, 0, entry.node, entry.port);
        root_id
    }

    fn compile_sub_expr(&mut self, expr: &Expr, env: &mut HashMap<String, Vec<PortRef>>) -> PortRef {
        match expr {
            Expr::Var(name) => env
                .get_mut(name)
                .and_then(|v| v.pop())
                .unwrap_or_else(|| panic!("Unbound variable {}", name)),
            Expr::Era => {
                let id = self.add_node(AgentKind::Era);
                PortRef { node: id, port: 0 }
            }
            Expr::Ref(fn_id) => {
                let id = self.add_node(AgentKind::Ref(*fn_id));
                PortRef { node: id, port: 0 }
            }
            Expr::Num(v) => {
                let id = self.add_node(AgentKind::Num(*v));
                PortRef { node: id, port: 0 }
            }
            Expr::Lam(param, body) => {
                let lam_id = self.add_node(AgentKind::Con);
                let occ = count_free_var(body, param);
                let mut var_ports = Vec::with_capacity(occ);
                if occ == 0 {
                    let era = self.add_node(AgentKind::Era);
                    self.wire(lam_id, 1, era, 0);
                } else if occ == 1 {
                    var_ports.push(PortRef {
                        node: lam_id,
                        port: 1,
                    });
                } else {
                    fn build_fan(
                        net: &mut InteractionNet,
                        count: usize,
                        parent: PortRef,
                        out: &mut Vec<PortRef>,
                    ) {
                        if count == 1 {
                            out.push(parent);
                            return;
                        }
                        let lbl = net.next_dup_label;
                        net.next_dup_label += 1;
                        let dup = net.add_node(AgentKind::Dup(lbl));
                        net.wire(parent.node, parent.port, dup, 0);
                        let left = count / 2;
                        let right = count - left;
                        build_fan(net, left, PortRef { node: dup, port: 1 }, out);
                        build_fan(net, right, PortRef { node: dup, port: 2 }, out);
                    }
                    build_fan(
                        self,
                        occ,
                        PortRef {
                            node: lam_id,
                            port: 1,
                        },
                        &mut var_ports,
                    );
                }
                var_ports.reverse(); // so pop() gives left-to-right order
                let prev = env.insert(param.clone(), var_ports);
                let body_ref = self.compile_sub_expr(body, env);
                if let Some(old) = prev {
                    env.insert(param.clone(), old);
                } else {
                    env.remove(param);
                }
                self.wire(lam_id, 2, body_ref.node, body_ref.port);
                PortRef {
                    node: lam_id,
                    port: 0,
                }
            }
            Expr::App(f, a) => {
                let app_id = self.add_node(AgentKind::Con);
                let f_ref = self.compile_sub_expr(f, env);
                let a_ref = self.compile_sub_expr(a, env);
                self.wire(app_id, 0, f_ref.node, f_ref.port);
                self.wire(app_id, 1, a_ref.node, a_ref.port);
                PortRef {
                    node: app_id,
                    port: 2,
                }
            }
            Expr::Op2(op, l, r) => {
                let op_id = self.add_node(AgentKind::Op2(*op));
                let l_ref = self.compile_sub_expr(l, env);
                let r_ref = self.compile_sub_expr(r, env);
                self.wire(op_id, 0, l_ref.node, l_ref.port);
                self.wire(op_id, 1, r_ref.node, r_ref.port);
                PortRef {
                    node: op_id,
                    port: 2,
                }
            }
            Expr::Swi(s, z, p) => {
                let swi_id = self.add_node(AgentKind::Swi);
                let br_id = self.add_node(AgentKind::Con);
                let s_ref = self.compile_sub_expr(s, env);
                let z_ref = self.compile_sub_expr(z, env);
                let p_ref = self.compile_sub_expr(p, env);
                self.wire(swi_id, 0, s_ref.node, s_ref.port);
                self.wire(swi_id, 1, br_id, 0);
                self.wire(br_id, 1, z_ref.node, z_ref.port);
                self.wire(br_id, 2, p_ref.node, p_ref.port);
                PortRef {
                    node: swi_id,
                    port: 2,
                }
            }
        }
    }

    fn find_active_pairs(&self) -> Vec<(usize, usize)> {
        let mut pairs = Vec::new();
        for node_opt in &self.nodes {
            let Some(node) = node_opt else { continue };
            if matches!(node.kind, AgentKind::Free(_)) {
                continue;
            }
            let Some(p0) = node.ports[0] else { continue };
            if p0.port != 0 || node.id >= p0.node {
                continue;
            }
            if let Some(other) = &self.nodes[p0.node] {
                if !matches!(other.kind, AgentKind::Free(_)) {
                    pairs.push((node.id, other.id));
                }
            }
        }
        pairs
    }

    fn move_endpoint(&mut self, old_id: usize, old_port: u8, new_id: usize, new_port: u8) {
        let tgt = self.nodes[old_id].as_mut().unwrap().ports[old_port as usize].take();
        self.nodes[new_id].as_mut().unwrap().ports[new_port as usize] = tgt;
        if let Some(t) = tgt {
            self.nodes[t.node].as_mut().unwrap().ports[t.port as usize] = Some(PortRef {
                node: new_id,
                port: new_port,
            });
        }
    }

    fn splice_annihilate(&mut self, a: usize, ap: u8, b: usize, bp: u8) {
        let r1 = self.nodes[a].as_mut().unwrap().ports[ap as usize].take();
        let r2 = self.nodes[b].as_mut().unwrap().ports[bp as usize].take();
        let (Some(p1), Some(p2)) = (r1, r2) else {
            return;
        };
        if p1.node == b && p1.port == bp && p2.node == a && p2.port == ap {
            self.closed_loops += 1;
            return;
        }
        self.nodes[p1.node].as_mut().unwrap().ports[p1.port as usize] = Some(p2);
        self.nodes[p2.node].as_mut().unwrap().ports[p2.port as usize] = Some(p1);
    }

    fn destroy_node(&mut self, id: usize) {
        if self.nodes[id].take().is_some() {
            self.live_count -= 1;
            if !self.record_wake {
                self.free_slots.push(id);
            }
        }
    }

    fn reduce_pair_seq(&mut self, id_a: usize, id_b: usize, normals: Option<&[Vec5; 24]>) -> Vec<usize> {
        let snap_a = self.nodes[id_a].as_ref().unwrap().clone();
        let snap_b = self.nodes[id_b].as_ref().unwrap().clone();
        let prev_len = self.nodes.len();
        let prev_dup_label = self.next_dup_label;
        let mut ext_backups = Vec::new();
        if self.record_wake {
            let mut seen = HashSet::new();
            for nd in [&snap_a, &snap_b] {
                for p in 1..(nd.arity as usize) {
                    if let Some(tgt) = nd.ports[p] {
                        if tgt.node != id_a && tgt.node != id_b && seen.insert((tgt.node, tgt.port))
                        {
                            let cur = self.nodes[tgt.node].as_ref().unwrap().ports[tgt.port as usize];
                            ext_backups.push((tgt.node, tgt.port, cur));
                        }
                    }
                }
            }
        }

        let (a_id, b_id, a_kind, b_kind) = if snap_a.kind.rank() <= snap_b.kind.rank() {
            (id_a, id_b, snap_a.kind, snap_b.kind)
        } else {
            (id_b, id_a, snap_b.kind, snap_a.kind)
        };

        let mut created_ids = Vec::new();
        let mut keep_b = false;

        match (a_kind, b_kind) {
            (AgentKind::Era, AgentKind::Era | AgentKind::Num(_) | AgentKind::Ref(_)) => {}
            (AgentKind::Era, _) => {
                let ar = b_kind.arity();
                for p in 1..ar {
                    let e = self.add_node(AgentKind::Era);
                    created_ids.push(e);
                    self.move_endpoint(b_id, p as u8, e, 0);
                }
            }
            (AgentKind::Ref(fn_id), AgentKind::Dup(_) | AgentKind::Sup(_)) => {
                let r1 = self.add_node(AgentKind::Ref(fn_id));
                let r2 = self.add_node(AgentKind::Ref(fn_id));
                created_ids.push(r1);
                created_ids.push(r2);
                self.move_endpoint(b_id, 1, r1, 0);
                self.move_endpoint(b_id, 2, r2, 0);
            }
            (AgentKind::Ref(fn_id), _) => {
                keep_b = true;
                self.nodes[a_id].as_mut().unwrap().ports[0] = None;
                self.nodes[b_id].as_mut().unwrap().ports[0] = None;
                self.destroy_node(a_id);
                let tpl = self.templates[fn_id as usize].clone();
                let label_offset = self.next_dup_label - 1;
                self.next_dup_label += tpl.dup_label_count;
                let mut id_map = vec![0usize; tpl.nodes.len()];
                for (i, tn) in tpl.nodes.iter().enumerate() {
                    let kind = match tn.kind {
                        AgentKind::Dup(l) => AgentKind::Dup(l + label_offset),
                        AgentKind::Sup(l) => AgentKind::Sup(l + label_offset),
                        other => other,
                    };
                    let nid = self.add_node(kind);
                    id_map[i] = nid;
                    created_ids.push(nid);
                }
                for (i, tn) in tpl.nodes.iter().enumerate() {
                    let src = id_map[i];
                    for p in 0..(tn.arity as usize) {
                        if let Some(tref) = tn.ports[p] {
                            self.nodes[src].as_mut().unwrap().ports[p] = Some(PortRef {
                                node: id_map[tref.node],
                                port: tref.port,
                            });
                        }
                    }
                }
                let root_node = id_map[tpl.root.node];
                self.wire(root_node, tpl.root.port, b_id, 0);
            }
            (AgentKind::Num(v), AgentKind::Dup(_) | AgentKind::Sup(_)) => {
                let n1 = self.add_node(AgentKind::Num(v));
                let n2 = self.add_node(AgentKind::Num(v));
                created_ids.push(n1);
                created_ids.push(n2);
                self.move_endpoint(b_id, 1, n1, 0);
                self.move_endpoint(b_id, 2, n2, 0);
            }
            (AgentKind::Num(x), AgentKind::Op2(op)) => {
                let opr = self.add_node(AgentKind::Op2R(op, x));
                created_ids.push(opr);
                self.move_endpoint(b_id, 1, opr, 0);
                self.move_endpoint(b_id, 2, opr, 1);
            }
            (AgentKind::Num(y), AgentKind::Op2R(op, x)) => {
                let res = self.add_node(AgentKind::Num(op.eval(x, y)));
                created_ids.push(res);
                self.move_endpoint(b_id, 1, res, 0);
            }
            (AgentKind::Num(0), AgentKind::Swi) => {
                let sel = self.add_node(AgentKind::Con);
                let era = self.add_node(AgentKind::Era);
                created_ids.push(sel);
                created_ids.push(era);
                self.move_endpoint(b_id, 1, sel, 0);
                self.move_endpoint(b_id, 2, sel, 1);
                self.wire(sel, 2, era, 0);
            }
            (AgentKind::Num(n), AgentKind::Swi) => {
                let sel = self.add_node(AgentKind::Con);
                let era = self.add_node(AgentKind::Era);
                let app_p = self.add_node(AgentKind::Con);
                let pred = self.add_node(AgentKind::Num(n - 1));
                created_ids.extend_from_slice(&[sel, era, app_p, pred]);
                self.move_endpoint(b_id, 1, sel, 0);
                self.wire(sel, 1, era, 0);
                self.wire(sel, 2, app_p, 0);
                self.wire(app_p, 1, pred, 0);
                self.move_endpoint(b_id, 2, app_p, 2);
            }
            (AgentKind::Con, AgentKind::Con) => {
                self.splice_annihilate(a_id, 1, b_id, 1);
                self.splice_annihilate(a_id, 2, b_id, 2);
            }
            (AgentKind::Dup(l1) | AgentKind::Sup(l1), AgentKind::Dup(l2) | AgentKind::Sup(l2))
                if l1 == l2 =>
            {
                self.splice_annihilate(a_id, 1, b_id, 1);
                self.splice_annihilate(a_id, 2, b_id, 2);
            }
            (AgentKind::Op2R(op, x), AgentKind::Dup(_) | AgentKind::Sup(_)) => {
                let o1 = self.add_node(AgentKind::Op2R(op, x));
                let o2 = self.add_node(AgentKind::Op2R(op, x));
                let dr = self.add_node(b_kind);
                created_ids.extend_from_slice(&[o1, o2, dr]);
                self.wire(o1, 1, dr, 1);
                self.wire(o2, 1, dr, 2);
                self.move_endpoint(a_id, 1, dr, 0);
                self.move_endpoint(b_id, 1, o1, 0);
                self.move_endpoint(b_id, 2, o2, 0);
            }
            (
                AgentKind::Con | AgentKind::Op2(_) | AgentKind::Swi | AgentKind::Dup(_) | AgentKind::Sup(_),
                AgentKind::Dup(_) | AgentKind::Sup(_),
            ) => {
                let a1 = self.add_node(a_kind);
                let a2 = self.add_node(a_kind);
                let b1 = self.add_node(b_kind);
                let b2 = self.add_node(b_kind);
                created_ids.extend_from_slice(&[a1, a2, b1, b2]);
                self.wire(a1, 1, b1, 1);
                self.wire(a1, 2, b2, 1);
                self.wire(a2, 1, b1, 2);
                self.wire(a2, 2, b2, 2);
                self.move_endpoint(a_id, 1, b1, 0);
                self.move_endpoint(a_id, 2, b2, 0);
                self.move_endpoint(b_id, 1, a1, 0);
                self.move_endpoint(b_id, 2, a2, 0);
            }
            _ => panic!("Unsupported active pair {:?} x {:?}", a_kind, b_kind),
        }

        if !keep_b {
            self.destroy_node(a_id);
            self.destroy_node(b_id);
        }

        let touched_ext: [Option<usize>; 6] = [
            snap_a.ports[1].map(|r| r.node),
            snap_a.ports[2].map(|r| r.node),
            snap_b.ports[1].map(|r| r.node),
            snap_b.ports[2].map(|r| r.node),
            if keep_b { Some(b_id) } else { None },
            None,
        ];
        let created_copy = if self.record_wake {
            created_ids.clone()
        } else {
            Vec::new()
        };

        if self.record_wake {
            let sw = encode_bank_word(self.wake_cursor, 2);
            self.wake_cursor += 1;
            let sc = match normals {
                Some(n) => apply_word_to_base(n, &sw),
                None => BASE_CENTER,
            };
            self.wake_sink.push(WakeRecord {
                step: self.steps,
                sink_word: sw,
                sink_center: sc,
                prev_len,
                prev_dup_label,
                destroyed: [snap_a, snap_b],
                created_ids: created_copy,
                ext_backups,
            });
        }
        self.steps += 1;

        // Collect all candidate nodes that could have formed a new port-0 active pair
        let mut cands = created_ids;
        for opt_n in touched_ext {
            if let Some(n) = opt_n {
                cands.push(n);
            }
        }
        cands
    }

    fn rewind_all(&mut self) -> usize {
        let mut count = 0;
        while let Some(rec) = self.wake_sink.pop() {
            for cid in rec.created_ids {
                if self.nodes[cid].take().is_some() {
                    self.live_count -= 1;
                }
            }
            self.nodes.truncate(rec.prev_len);
            for d in rec.destroyed {
                let did = d.id;
                if self.nodes[did].is_none() {
                    self.live_count += 1;
                }
                self.nodes[did] = Some(d);
            }
            for (nid, port, prev) in rec.ext_backups {
                self.nodes[nid].as_mut().unwrap().ports[port as usize] = prev;
            }
            self.next_dup_label = rec.prev_dup_label;
            self.wake_cursor -= 1;
            self.steps -= 1;
            count += 1;
        }
        count
    }

    fn normalize_strategy(&mut self, strategy: &str, seed: u64, normals: Option<&[Vec5; 24]>) {
        let mut rng = SplitMix64::new(seed);
        let mut queue: VecDeque<(usize, usize)> = self.find_active_pairs().into_iter().collect();
        let mut in_queue: HashSet<(usize, usize)> = queue.iter().copied().collect();

        while !queue.is_empty() {
            let pair = match strategy {
                "fifo" => queue.pop_front().unwrap(),
                "lifo" => queue.pop_back().unwrap(),
                "min_id" => {
                    let mut best_i = 0;
                    for i in 1..queue.len() {
                        if queue[i] < queue[best_i] {
                            best_i = i;
                        }
                    }
                    queue.remove(best_i).unwrap()
                }
                "max_id" => {
                    let mut best_i = 0;
                    for i in 1..queue.len() {
                        if queue[i] > queue[best_i] {
                            best_i = i;
                        }
                    }
                    queue.remove(best_i).unwrap()
                }
                "shuffle" => {
                    let idx = rng.next_usize(queue.len());
                    queue.remove(idx).unwrap()
                }
                _ => queue.pop_front().unwrap(),
            };
            in_queue.remove(&pair);
            let (a, b) = pair;
            let valid = match (self.nodes.get(a).and_then(|o| o.as_ref()), self.nodes.get(b).and_then(|o| o.as_ref())) {
                (Some(na), Some(nb)) => {
                    na.ports[0] == Some(PortRef { node: b, port: 0 })
                        && nb.ports[0] == Some(PortRef { node: a, port: 0 })
                }
                _ => false,
            };
            if !valid {
                continue;
            }
            let cands = self.reduce_pair_seq(a, b, normals);
            for cid in cands {
                let Some(nd) = self.nodes.get(cid).and_then(|o| o.as_ref()) else { continue };
                if matches!(nd.kind, AgentKind::Free(_)) {
                    continue;
                }
                let Some(PortRef { node: oid, port: 0 }) = nd.ports[0] else { continue };
                let Some(other) = self.nodes.get(oid).and_then(|o| o.as_ref()) else { continue };
                if matches!(other.kind, AgentKind::Free(_)) {
                    continue;
                }
                let np = if cid < oid { (cid, oid) } else { (oid, cid) };
                if in_queue.insert(np) {
                    queue.push_back(np);
                }
            }
        }
    }

    /// Mutex-free multi-threaded parallel wave reducer using `std::thread::scope`,
    /// atomic work-stealing over maximal conflict-free redex waves, and per-thread slab arenas
    /// with wave-barrier commit (zero mutexes, zero unsafe code, zero leaked nodes, deterministic normal form).
    fn normalize_parallel(&mut self, num_threads: usize) -> usize {
        let mut waves = 0usize;
        let max_tpl_nodes = self
            .templates
            .iter()
            .map(|t| t.nodes.len())
            .max()
            .unwrap_or(4)
            .max(4);
        let max_tpl_labels = self
            .templates
            .iter()
            .map(|t| t.dup_label_count)
            .max()
            .unwrap_or(2)
            .max(2);

        let mut frontier: Vec<(usize, usize)> = self.find_active_pairs();
        let mut claimed_gen: Vec<u32> = Vec::new();
        let mut gen_id: u32 = 0;
        let mut seen_pair_gen: Vec<u32> = Vec::new();
        let mut pair_gen_id: u32 = 0;

        while !frontier.is_empty() {
            gen_id = gen_id.wrapping_add(1);
            if gen_id == 0 {
                claimed_gen.fill(0);
                gen_id = 1;
            }
            if claimed_gen.len() < self.nodes.len() {
                claimed_gen.resize(self.nodes.len(), 0);
            }

            // Build maximal conflict-free wave: no two pairs in `wave` share any external node,
            // while cleanly supporting self-wired identity lambdas (a.1 == a.2 or b.1 == b.2)!
            let mut wave: Vec<(usize, usize)> = Vec::with_capacity(frontier.len());
            let mut deferred: Vec<(usize, usize)> = Vec::new();

            for &(a, b) in &frontier {
                let (Some(na), Some(nb)) = (self.nodes[a].as_ref(), self.nodes[b].as_ref()) else {
                    continue;
                };
                if na.ports[0] != Some(PortRef { node: b, port: 0 })
                    || nb.ports[0] != Some(PortRef { node: a, port: 0 })
                {
                    continue;
                }
                let mut ok = claimed_gen[a] != gen_id && claimed_gen[b] != gen_id;
                let mut touched: [usize; 6] = [0; 6];
                let mut tlen = 0;
                if ok {
                    let a_self = na.arity == 3 && na.ports[1] == Some(PortRef { node: a, port: 2 });
                    let b_self = nb.arity == 3 && nb.ports[1] == Some(PortRef { node: b, port: 2 });
                    for (nd, is_self) in [(na, a_self), (nb, b_self)] {
                        for p in 1..(nd.arity as usize) {
                            if let Some(tgt) = nd.ports[p] {
                                if tgt.node == a || tgt.node == b {
                                    // Allow single-node self-loop (identity lambda) when pair is CON-CON or ERA-*
                                    let supported_self = is_self
                                        && (matches!((na.kind, nb.kind), (AgentKind::Con, AgentKind::Con))
                                            || matches!(na.kind, AgentKind::Era)
                                            || matches!(nb.kind, AgentKind::Era))
                                        && !(a_self && b_self);
                                    if !supported_self {
                                        ok = false;
                                        break;
                                    }
                                    continue;
                                }
                                if claimed_gen[tgt.node] == gen_id {
                                    ok = false;
                                    break;
                                }
                                touched[tlen] = tgt.node;
                                tlen += 1;
                            }
                        }
                        if !ok {
                            break;
                        }
                    }
                }
                if ok {
                    claimed_gen[a] = gen_id;
                    claimed_gen[b] = gen_id;
                    for i in 0..tlen {
                        claimed_gen[touched[i]] = gen_id;
                    }
                    wave.push((a, b));
                } else {
                    deferred.push((a, b));
                }
            }

            if wave.is_empty() {
                // Rare double self-wire / cross-wire fallback: reduce first deferred pair sequentially
                if let Some((a, b)) = deferred.first().copied() {
                    self.reduce_pair_seq(a, b, None);
                    waves += 1;
                    frontier = self.find_active_pairs();
                    continue;
                }
                break;
            }

            waves += 1;

            // Pre-allocate compact slab IDs reusing free_slots before extending self.nodes!
            let stride = max_tpl_nodes;
            let label_stride = max_tpl_labels;
            let total_slots_needed = wave.len() * stride;
            let mut slot_pool: Vec<usize> = Vec::with_capacity(total_slots_needed);
            while slot_pool.len() < total_slots_needed {
                if let Some(fid) = self.free_slots.pop() {
                    slot_pool.push(fid);
                } else {
                    let nid = self.nodes.len();
                    self.nodes.push(None);
                    slot_pool.push(nid);
                }
            }
            let base_label = self.next_dup_label;
            self.next_dup_label += (wave.len() as u32) * label_stride;

            struct WorkerSlab {
                created: Vec<Node>,
                patches: Vec<(usize, u8, Option<PortRef>)>,
                destroyed: Vec<usize>,
                unused_slots: Vec<usize>,
                steps_done: usize,
            }

            let effective_threads = if num_threads <= 1 || wave.len() < 64 {
                1
            } else {
                num_threads.min(wave.len() / 16).max(1)
            };
            let cursor = AtomicUsize::new(0);
            let nodes_ref = &self.nodes;
            let templates_ref = &self.templates;
            let wave_ref = &wave;
            let slot_pool_ref = &slot_pool;

            let run_worker = || -> WorkerSlab {
                let mut slab = WorkerSlab {
                    created: Vec::with_capacity((wave_ref.len() / effective_threads + 4) * 4),
                    patches: Vec::with_capacity((wave_ref.len() / effective_threads + 4) * 4),
                    destroyed: Vec::with_capacity((wave_ref.len() / effective_threads + 4) * 2),
                    unused_slots: Vec::with_capacity((wave_ref.len() / effective_threads + 4) * stride),
                    steps_done: 0,
                };
                let chunk = if effective_threads == 1 { wave_ref.len() } else { 32 };
                loop {
                    let start = cursor.fetch_add(chunk, Ordering::Relaxed);
                    if start >= wave_ref.len() {
                        break;
                    }
                    let end = (start + chunk).min(wave_ref.len());
                    for pair_idx in start..end {
                        let (id_a, id_b) = wave_ref[pair_idx];
                        let na = nodes_ref[id_a].as_ref().unwrap();
                        let nb = nodes_ref[id_b].as_ref().unwrap();
                        let (a, b) = if na.kind.rank() <= nb.kind.rank() {
                            (na, nb)
                        } else {
                            (nb, na)
                        };
                        let slot_base = pair_idx * stride;
                        let mut slot_used = 0usize;
                        let local_label_base = base_label + (pair_idx as u32) * label_stride;

                        let alloc_node = |created: &mut Vec<Node>, used: &mut usize, kind: AgentKind| -> usize {
                            let nid = slot_pool_ref[slot_base + *used];
                            *used += 1;
                            created.push(Node::new(nid, kind));
                            nid
                        };

                        let set_local_port = |created: &mut [Node], nid: usize, p: u8, tgt: Option<PortRef>| {
                            for nd in created.iter_mut().rev() {
                                if nd.id == nid {
                                    nd.ports[p as usize] = tgt;
                                    return;
                                }
                            }
                        };

                        match (a.kind, b.kind) {
                            (AgentKind::Era, AgentKind::Era | AgentKind::Num(_) | AgentKind::Ref(_)) => {
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Era, _) => {
                                if b.arity == 3 && b.ports[1] == Some(PortRef { node: b.id, port: 2 }) {
                                    // ERA x (lambda x. x): two ERAs wired together (next wave vacuum!)
                                    let e1 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Era);
                                    let e2 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Era);
                                    set_local_port(&mut slab.created, e1, 0, Some(PortRef { node: e2, port: 0 }));
                                    set_local_port(&mut slab.created, e2, 0, Some(PortRef { node: e1, port: 0 }));
                                } else {
                                    for p in 1..(b.arity as usize) {
                                        let e = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Era);
                                        if let Some(ext) = b.ports[p] {
                                            set_local_port(&mut slab.created, e, 0, Some(ext));
                                            slab.patches.push((ext.node, ext.port, Some(PortRef { node: e, port: 0 })));
                                        }
                                    }
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Ref(fn_id), AgentKind::Dup(_) | AgentKind::Sup(_)) => {
                                let r1 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Ref(fn_id));
                                let r2 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Ref(fn_id));
                                if let Some(e1) = b.ports[1] {
                                    set_local_port(&mut slab.created, r1, 0, Some(e1));
                                    slab.patches.push((e1.node, e1.port, Some(PortRef { node: r1, port: 0 })));
                                }
                                if let Some(e2) = b.ports[2] {
                                    set_local_port(&mut slab.created, r2, 0, Some(e2));
                                    slab.patches.push((e2.node, e2.port, Some(PortRef { node: r2, port: 0 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Ref(fn_id), _) => {
                                let tpl = &templates_ref[fn_id as usize];
                                let lbl_off = local_label_base - 1;
                                let tpl_start = slot_base + slot_used;
                                slot_used += tpl.nodes.len();
                                for (i, tn) in tpl.nodes.iter().enumerate() {
                                    let kind = match tn.kind {
                                        AgentKind::Dup(l) => AgentKind::Dup(l + lbl_off),
                                        AgentKind::Sup(l) => AgentKind::Sup(l + lbl_off),
                                        other => other,
                                    };
                                    let mut nd = Node::new(slot_pool_ref[tpl_start + i], kind);
                                    for p in 0..(tn.arity as usize) {
                                        if let Some(tr) = tn.ports[p] {
                                            nd.ports[p] = Some(PortRef {
                                                node: slot_pool_ref[tpl_start + tr.node],
                                                port: tr.port,
                                            });
                                        }
                                    }
                                    slab.created.push(nd);
                                }
                                let root_nid = slot_pool_ref[tpl_start + tpl.root.node];
                                set_local_port(&mut slab.created, root_nid, tpl.root.port, Some(PortRef { node: b.id, port: 0 }));
                                slab.patches.push((b.id, 0, Some(PortRef { node: root_nid, port: tpl.root.port })));
                                slab.destroyed.push(a.id);
                            }
                            (AgentKind::Num(v), AgentKind::Dup(_) | AgentKind::Sup(_)) => {
                                let n1 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Num(v));
                                let n2 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Num(v));
                                if let Some(e1) = b.ports[1] {
                                    set_local_port(&mut slab.created, n1, 0, Some(e1));
                                    slab.patches.push((e1.node, e1.port, Some(PortRef { node: n1, port: 0 })));
                                }
                                if let Some(e2) = b.ports[2] {
                                    set_local_port(&mut slab.created, n2, 0, Some(e2));
                                    slab.patches.push((e2.node, e2.port, Some(PortRef { node: n2, port: 0 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Num(x), AgentKind::Op2(op)) => {
                                let opr = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Op2R(op, x));
                                if let Some(e1) = b.ports[1] {
                                    set_local_port(&mut slab.created, opr, 0, Some(e1));
                                    slab.patches.push((e1.node, e1.port, Some(PortRef { node: opr, port: 0 })));
                                }
                                if let Some(e2) = b.ports[2] {
                                    set_local_port(&mut slab.created, opr, 1, Some(e2));
                                    slab.patches.push((e2.node, e2.port, Some(PortRef { node: opr, port: 1 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Num(y), AgentKind::Op2R(op, x)) => {
                                let res = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Num(op.eval(x, y)));
                                if let Some(e1) = b.ports[1] {
                                    set_local_port(&mut slab.created, res, 0, Some(e1));
                                    slab.patches.push((e1.node, e1.port, Some(PortRef { node: res, port: 0 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Num(0), AgentKind::Swi) => {
                                let sel = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Con);
                                let era = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Era);
                                if let Some(e1) = b.ports[1] {
                                    set_local_port(&mut slab.created, sel, 0, Some(e1));
                                    slab.patches.push((e1.node, e1.port, Some(PortRef { node: sel, port: 0 })));
                                }
                                if let Some(e2) = b.ports[2] {
                                    set_local_port(&mut slab.created, sel, 1, Some(e2));
                                    slab.patches.push((e2.node, e2.port, Some(PortRef { node: sel, port: 1 })));
                                }
                                set_local_port(&mut slab.created, sel, 2, Some(PortRef { node: era, port: 0 }));
                                set_local_port(&mut slab.created, era, 0, Some(PortRef { node: sel, port: 2 }));
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Num(n), AgentKind::Swi) => {
                                let sel = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Con);
                                let era = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Era);
                                let app_p = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Con);
                                let pred = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Num(n - 1));
                                if let Some(e1) = b.ports[1] {
                                    set_local_port(&mut slab.created, sel, 0, Some(e1));
                                    slab.patches.push((e1.node, e1.port, Some(PortRef { node: sel, port: 0 })));
                                }
                                set_local_port(&mut slab.created, sel, 1, Some(PortRef { node: era, port: 0 }));
                                set_local_port(&mut slab.created, era, 0, Some(PortRef { node: sel, port: 1 }));
                                set_local_port(&mut slab.created, sel, 2, Some(PortRef { node: app_p, port: 0 }));
                                set_local_port(&mut slab.created, app_p, 0, Some(PortRef { node: sel, port: 2 }));
                                set_local_port(&mut slab.created, app_p, 1, Some(PortRef { node: pred, port: 0 }));
                                set_local_port(&mut slab.created, pred, 0, Some(PortRef { node: app_p, port: 1 }));
                                if let Some(e2) = b.ports[2] {
                                    set_local_port(&mut slab.created, app_p, 2, Some(e2));
                                    slab.patches.push((e2.node, e2.port, Some(PortRef { node: app_p, port: 2 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Con, AgentKind::Con) => {
                                if a.ports[1] == Some(PortRef { node: a.id, port: 2 }) {
                                    // Identity lambda on `a`: connect b.1 <-> b.2 directly!
                                    if let (Some(r1), Some(r2)) = (b.ports[1], b.ports[2]) {
                                        slab.patches.push((r1.node, r1.port, Some(r2)));
                                        slab.patches.push((r2.node, r2.port, Some(r1)));
                                    }
                                } else if b.ports[1] == Some(PortRef { node: b.id, port: 2 }) {
                                    // Identity lambda on `b`: connect a.1 <-> a.2 directly!
                                    if let (Some(r1), Some(r2)) = (a.ports[1], a.ports[2]) {
                                        slab.patches.push((r1.node, r1.port, Some(r2)));
                                        slab.patches.push((r2.node, r2.port, Some(r1)));
                                    }
                                } else {
                                    for p in 1..=2 {
                                        if let (Some(r1), Some(r2)) = (a.ports[p], b.ports[p]) {
                                            slab.patches.push((r1.node, r1.port, Some(r2)));
                                            slab.patches.push((r2.node, r2.port, Some(r1)));
                                        }
                                    }
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Dup(l1) | AgentKind::Sup(l1), AgentKind::Dup(l2) | AgentKind::Sup(l2))
                                if l1 == l2 =>
                            {
                                for p in 1..=2 {
                                    if let (Some(r1), Some(r2)) = (a.ports[p], b.ports[p]) {
                                        slab.patches.push((r1.node, r1.port, Some(r2)));
                                        slab.patches.push((r2.node, r2.port, Some(r1)));
                                    }
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (AgentKind::Op2R(op, x), AgentKind::Dup(_) | AgentKind::Sup(_)) => {
                                let o1 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Op2R(op, x));
                                let o2 = alloc_node(&mut slab.created, &mut slot_used, AgentKind::Op2R(op, x));
                                let dr = alloc_node(&mut slab.created, &mut slot_used, b.kind);
                                set_local_port(&mut slab.created, o1, 1, Some(PortRef { node: dr, port: 1 }));
                                set_local_port(&mut slab.created, dr, 1, Some(PortRef { node: o1, port: 1 }));
                                set_local_port(&mut slab.created, o2, 1, Some(PortRef { node: dr, port: 2 }));
                                set_local_port(&mut slab.created, dr, 2, Some(PortRef { node: o2, port: 1 }));
                                if let Some(ea) = a.ports[1] {
                                    set_local_port(&mut slab.created, dr, 0, Some(ea));
                                    slab.patches.push((ea.node, ea.port, Some(PortRef { node: dr, port: 0 })));
                                }
                                if let Some(eb1) = b.ports[1] {
                                    set_local_port(&mut slab.created, o1, 0, Some(eb1));
                                    slab.patches.push((eb1.node, eb1.port, Some(PortRef { node: o1, port: 0 })));
                                }
                                if let Some(eb2) = b.ports[2] {
                                    set_local_port(&mut slab.created, o2, 0, Some(eb2));
                                    slab.patches.push((eb2.node, eb2.port, Some(PortRef { node: o2, port: 0 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            (
                                AgentKind::Con | AgentKind::Op2(_) | AgentKind::Swi | AgentKind::Dup(_) | AgentKind::Sup(_),
                                AgentKind::Dup(_) | AgentKind::Sup(_),
                            ) => {
                                let a1 = alloc_node(&mut slab.created, &mut slot_used, a.kind);
                                let a2 = alloc_node(&mut slab.created, &mut slot_used, a.kind);
                                let b1 = alloc_node(&mut slab.created, &mut slot_used, b.kind);
                                let b2 = alloc_node(&mut slab.created, &mut slot_used, b.kind);
                                set_local_port(&mut slab.created, a1, 1, Some(PortRef { node: b1, port: 1 }));
                                set_local_port(&mut slab.created, b1, 1, Some(PortRef { node: a1, port: 1 }));
                                set_local_port(&mut slab.created, a1, 2, Some(PortRef { node: b2, port: 1 }));
                                set_local_port(&mut slab.created, b2, 1, Some(PortRef { node: a1, port: 2 }));
                                set_local_port(&mut slab.created, a2, 1, Some(PortRef { node: b1, port: 2 }));
                                set_local_port(&mut slab.created, b1, 2, Some(PortRef { node: a2, port: 1 }));
                                set_local_port(&mut slab.created, a2, 2, Some(PortRef { node: b2, port: 2 }));
                                set_local_port(&mut slab.created, b2, 2, Some(PortRef { node: a2, port: 2 }));
                                if let Some(ea1) = a.ports[1] {
                                    set_local_port(&mut slab.created, b1, 0, Some(ea1));
                                    slab.patches.push((ea1.node, ea1.port, Some(PortRef { node: b1, port: 0 })));
                                }
                                if let Some(ea2) = a.ports[2] {
                                    set_local_port(&mut slab.created, b2, 0, Some(ea2));
                                    slab.patches.push((ea2.node, ea2.port, Some(PortRef { node: b2, port: 0 })));
                                }
                                if let Some(eb1) = b.ports[1] {
                                    set_local_port(&mut slab.created, a1, 0, Some(eb1));
                                    slab.patches.push((eb1.node, eb1.port, Some(PortRef { node: a1, port: 0 })));
                                }
                                if let Some(eb2) = b.ports[2] {
                                    set_local_port(&mut slab.created, a2, 0, Some(eb2));
                                    slab.patches.push((eb2.node, eb2.port, Some(PortRef { node: a2, port: 0 })));
                                }
                                slab.destroyed.push(a.id);
                                slab.destroyed.push(b.id);
                            }
                            _ => panic!("Unsupported parallel active pair {:?} x {:?}", a.kind, b.kind),
                        }
                        for rem in slot_used..stride {
                            slab.unused_slots.push(slot_pool_ref[slot_base + rem]);
                        }
                        slab.steps_done += 1;
                    }
                }
                slab
            };

            let slabs: Vec<WorkerSlab> = if effective_threads == 1 {
                vec![run_worker()]
            } else {
                thread::scope(|s| {
                    let mut handles = Vec::with_capacity(effective_threads);
                    for _ in 0..effective_threads {
                        handles.push(s.spawn(&run_worker));
                    }
                    handles.into_iter().map(|h| h.join().unwrap()).collect()
                })
            };

            // Commit disjoint worker slabs & construct exact O(|wave|) next active-pair frontier!
            pair_gen_id = pair_gen_id.wrapping_add(1);
            if pair_gen_id == 0 {
                seen_pair_gen.fill(0);
                pair_gen_id = 1;
            }
            if seen_pair_gen.len() < self.nodes.len() {
                seen_pair_gen.resize(self.nodes.len(), 0);
            }

            let mut candidates: Vec<usize> = Vec::with_capacity(wave.len() * 4);
            for slab in slabs {
                self.steps += slab.steps_done;
                self.free_slots.extend_from_slice(&slab.unused_slots);
                for nd in slab.created {
                    let nid = nd.id;
                    if matches!(nd.ports[0], Some(PortRef { port: 0, .. }))
                        && !matches!(nd.kind, AgentKind::Free(_))
                    {
                        candidates.push(nid);
                    }
                    self.nodes[nid] = Some(nd);
                    self.live_count += 1;
                    if self.live_count > self.peak_live {
                        self.peak_live = self.live_count;
                    }
                }
                for (nid, port, val) in slab.patches {
                    self.nodes[nid].as_mut().unwrap().ports[port as usize] = val;
                    if port == 0 && matches!(val, Some(PortRef { port: 0, .. })) {
                        candidates.push(nid);
                    }
                }
                for did in slab.destroyed {
                    if self.nodes[did].take().is_some() {
                        self.live_count -= 1;
                        self.free_slots.push(did);
                    }
                }
            }

            let mut next_frontier = deferred;
            for &(u, _) in &next_frontier {
                if u < seen_pair_gen.len() {
                    seen_pair_gen[u] = pair_gen_id;
                }
            }
            for cid in candidates {
                let Some(nd) = self.nodes[cid].as_ref() else { continue };
                if matches!(nd.kind, AgentKind::Free(_)) {
                    continue;
                }
                let Some(PortRef { node: oid, port: 0 }) = nd.ports[0] else {
                    continue;
                };
                let Some(other) = self.nodes[oid].as_ref() else { continue };
                if matches!(other.kind, AgentKind::Free(_)) {
                    continue;
                }
                let (u, v) = if cid < oid { (cid, oid) } else { (oid, cid) };
                if seen_pair_gen[u] != pair_gen_id {
                    seen_pair_gen[u] = pair_gen_id;
                    next_frontier.push((u, v));
                }
            }
            frontier = next_frontier;
        }
        waves
    }

    fn canonical_normal_form(&self, root_id: usize) -> String {
        let mut visited: HashMap<usize, usize> = HashMap::new();
        let mut label_canon: HashMap<u32, usize> = HashMap::new();
        let mut queue: VecDeque<usize> = VecDeque::new();
        let mut next_cid = 0usize;
        let mut next_lbl = 0usize;
        visited.insert(root_id, next_cid);
        next_cid += 1;
        queue.push_back(root_id);

        let mut parts = Vec::new();
        while let Some(nid) = queue.pop_front() {
            let nd = self.nodes[nid].as_ref().unwrap();
            let cid = visited[&nid];
            let mut pstr = Vec::with_capacity(nd.arity as usize);
            for p in 0..(nd.arity as usize) {
                match nd.ports[p] {
                    None => pstr.push("null".to_string()),
                    Some(r) => {
                        let tid = *visited.entry(r.node).or_insert_with(|| {
                            let c = next_cid;
                            next_cid += 1;
                            queue.push_back(r.node);
                            c
                        });
                        pstr.push(format!("{}.{}", tid, r.port));
                    }
                }
            }
            let tag = match nd.kind {
                AgentKind::Free(f) => format!("FREE({})", f),
                AgentKind::Con => "CON".to_string(),
                AgentKind::Dup(l) => {
                    let cl = *label_canon.entry(l).or_insert_with(|| {
                        let x = next_lbl;
                        next_lbl += 1;
                        x
                    });
                    format!("DUP({})", cl)
                }
                AgentKind::Sup(l) => {
                    let cl = *label_canon.entry(l).or_insert_with(|| {
                        let x = next_lbl;
                        next_lbl += 1;
                        x
                    });
                    format!("SUP({})", cl)
                }
                AgentKind::Era => "ERA".to_string(),
                AgentKind::Ref(f) => format!("REF({})", f),
                AgentKind::Num(v) => format!("NUM({})", v),
                AgentKind::Op2(o) => format!("OP2({:?})", o),
                AgentKind::Op2R(o, x) => format!("OP2R({:?},{})", o, x),
                AgentKind::Swi => "SWI".to_string(),
            };
            parts.push(format!("{}:{}[{}]", cid, tag, pstr.join(",")));
        }
        parts.push(format!("live:{}", self.live_count));
        parts.join(";")
    }

    fn readback_num(&self, root_id: usize) -> Option<i64> {
        let r = self.nodes[root_id].as_ref()?.ports[0]?;
        match self.nodes[r.node].as_ref()?.kind {
            AgentKind::Num(v) => Some(v),
            _ => None,
        }
    }

    fn readback_church(&self, root_id: usize) -> Option<usize> {
        let mut stacks: HashMap<u32, Vec<u8>> = HashMap::new();
        let mut binders: HashMap<usize, usize> = HashMap::new();
        let mut next_var = 0usize;

        fn follow_lam(
            net: &InteractionNet,
            entry: PortRef,
            stacks: &mut HashMap<u32, Vec<u8>>,
            binders: &mut HashMap<usize, usize>,
            next_var: &mut usize,
            depth: usize,
        ) -> Option<Expr> {
            if depth > 4096 {
                return None;
            }
            let nd = net.nodes[entry.node].as_ref()?;
            match nd.kind {
                AgentKind::Dup(l) | AgentKind::Sup(l) => {
                    if entry.port == 1 || entry.port == 2 {
                        stacks.entry(l).or_default().push(entry.port);
                        let res = follow_lam(net, nd.ports[0]?, stacks, binders, next_var, depth + 1);
                        stacks.get_mut(&l).unwrap().pop();
                        res
                    } else {
                        let side = stacks.get_mut(&l)?.pop()?;
                        let res =
                            follow_lam(net, nd.ports[side as usize]?, stacks, binders, next_var, depth + 1);
                        stacks.get_mut(&l).unwrap().push(side);
                        res
                    }
                }
                AgentKind::Con => {
                    if entry.port == 0 {
                        let v = *next_var;
                        *next_var += 1;
                        let prev = binders.insert(nd.id, v);
                        let body = follow_lam(net, nd.ports[2]?, stacks, binders, next_var, depth + 1)?;
                        if let Some(p) = prev {
                            binders.insert(nd.id, p);
                        } else {
                            binders.remove(&nd.id);
                        }
                        Some(Expr::Lam(format!("v{}", v), Box::new(body)))
                    } else if entry.port == 1 {
                        let v = *binders.get(&nd.id)?;
                        Some(Expr::Var(format!("v{}", v)))
                    } else {
                        let snap = stacks.clone();
                        let f = follow_lam(net, nd.ports[0]?, stacks, binders, next_var, depth + 1)?;
                        *stacks = snap.clone();
                        let a = follow_lam(net, nd.ports[1]?, stacks, binders, next_var, depth + 1)?;
                        *stacks = snap;
                        Some(Expr::App(Box::new(f), Box::new(a)))
                    }
                }
                _ => None,
            }
        }

        let start = self.nodes[root_id].as_ref()?.ports[0]?;
        let term = follow_lam(self, start, &mut stacks, &mut binders, &mut next_var, 0)?;
        let Expr::Lam(f, inner) = term else { return None };
        let Expr::Lam(x, mut cur) = *inner else { return None };
        let mut count = 0;
        loop {
            match *cur {
                Expr::App(fn_e, arg_e) => {
                    if let Expr::Var(ref name) = *fn_e {
                        if name == &f {
                            count += 1;
                            cur = arg_e;
                            continue;
                        }
                    }
                    return None;
                }
                Expr::Var(ref name) if name == &x => return Some(count),
                _ => return None,
            }
        }
    }

    fn readback_scott(&self, root_id: usize) -> Option<usize> {
        let mut stacks: HashMap<u32, Vec<u8>> = HashMap::new();
        let mut binders: HashMap<usize, usize> = HashMap::new();
        let mut next_var = 0usize;

        fn follow_scott(
            net: &InteractionNet,
            entry: PortRef,
            stacks: &mut HashMap<u32, Vec<u8>>,
            binders: &mut HashMap<usize, usize>,
            next_var: &mut usize,
            depth: usize,
        ) -> Option<usize> {
            if depth > 4096 {
                return None;
            }
            // Expect outer lambda z, inner lambda s
            let mut cur = entry;
            let lam_z_id;
            loop {
                let nd = net.nodes[cur.node].as_ref()?;
                match nd.kind {
                    AgentKind::Dup(l) | AgentKind::Sup(l) => {
                        if cur.port == 1 || cur.port == 2 {
                            stacks.entry(l).or_default().push(cur.port);
                            cur = nd.ports[0]?;
                        } else {
                            let side = stacks.get_mut(&l)?.pop()?;
                            cur = nd.ports[side as usize]?;
                        }
                    }
                    AgentKind::Con if cur.port == 0 => {
                        lam_z_id = nd.id;
                        binders.insert(lam_z_id, *next_var);
                        *next_var += 1;
                        cur = nd.ports[2]?;
                        break;
                    }
                    _ => return None,
                }
            }
            let lam_s_id;
            loop {
                let nd = net.nodes[cur.node].as_ref()?;
                match nd.kind {
                    AgentKind::Dup(l) | AgentKind::Sup(l) => {
                        if cur.port == 1 || cur.port == 2 {
                            stacks.entry(l).or_default().push(cur.port);
                            cur = nd.ports[0]?;
                        } else {
                            let side = stacks.get_mut(&l)?.pop()?;
                            cur = nd.ports[side as usize]?;
                        }
                    }
                    AgentKind::Con if cur.port == 0 => {
                        lam_s_id = nd.id;
                        binders.insert(lam_s_id, *next_var);
                        *next_var += 1;
                        cur = nd.ports[2]?;
                        break;
                    }
                    _ => return None,
                }
            }
            // Body is either var z (-> 0) or app(var s, pred) (-> 1 + follow(pred))
            loop {
                let nd = net.nodes[cur.node].as_ref()?;
                match nd.kind {
                    AgentKind::Dup(l) | AgentKind::Sup(l) => {
                        if cur.port == 1 || cur.port == 2 {
                            stacks.entry(l).or_default().push(cur.port);
                            cur = nd.ports[0]?;
                        } else {
                            let side = stacks.get_mut(&l)?.pop()?;
                            cur = nd.ports[side as usize]?;
                        }
                    }
                    AgentKind::Con if cur.port == 1 && nd.id == lam_z_id => return Some(0),
                    AgentKind::Con if cur.port == 2 => {
                        let pred = follow_scott(net, nd.ports[1]?, stacks, binders, next_var, depth + 1)?;
                        return Some(1 + pred);
                    }
                    _ => return None,
                }
            }
        }

        let start = self.nodes[root_id].as_ref()?.ports[0]?;
        follow_scott(self, start, &mut stacks, &mut binders, &mut next_var, 0)
    }
}

// =================================================================================================
// 2. DYNAMIC {3,4,3,4} O^+(4,1; Z) i128 COXETER WIRE DILATION VS FLAT Z^2 AND Z^3 (UP TO N=50,000+)
// =================================================================================================

struct DilationBenchmarkRow {
    target_n: usize,
    allocated_agents: usize,
    k22_squares: usize,
    k22_internal_max_hop: usize,
    edges_measured: usize,
    bypass_edges: usize,
    bypass_fraction: f64,
    hyp_mean: f64,
    hyp_max: usize,
    z2_local_mean: f64,
    z2_local_max: usize,
    z2_local_ratio: f64,
    z3_local_mean: f64,
    z3_local_max: usize,
    z3_local_ratio: f64,
    z2_bfs_mean: f64,
    z2_bfs_max: usize,
    z2_bfs_ratio: f64,
    z3_bfs_mean: f64,
    z3_bfs_max: usize,
    z3_bfs_ratio: f64,
    all_hyperboloid_exact: bool,
    all_k22_2b_minus6: bool,
}

/// Anchor-local dynamic Z^2 allocator: places each newly spawned agent at the nearest unoccupied
/// lattice site to its parent anchor (exact minimum Manhattan distance around `anchor`).
struct DynamicFlatGrid2 {
    half: i32,
    span: usize,
    cells: Vec<u8>,
    overflow: HashSet<(i32, i32)>,
}

impl DynamicFlatGrid2 {
    fn new() -> Self {
        let half = 512i32;
        let span = (2 * half + 1) as usize;
        Self {
            half,
            span,
            cells: vec![0u8; span * span],
            overflow: HashSet::new(),
        }
    }

    #[inline]
    fn is_occupied(&self, x: i32, y: i32) -> bool {
        if x.abs() <= self.half && y.abs() <= self.half {
            let xi = (x + self.half) as usize;
            let yi = (y + self.half) as usize;
            self.cells[xi * self.span + yi] != 0
        } else {
            self.overflow.contains(&(x, y))
        }
    }

    #[inline]
    fn mark(&mut self, x: i32, y: i32) {
        if x.abs() <= self.half && y.abs() <= self.half {
            let xi = (x + self.half) as usize;
            let yi = (y + self.half) as usize;
            self.cells[xi * self.span + yi] = 1;
        } else {
            self.overflow.insert((x, y));
        }
    }

    fn allocate_near(&mut self, anchor: (i32, i32)) -> (i32, i32) {
        let (ax, ay) = anchor;
        const DIRS: [(i32, i32); 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];
        for (dx, dy) in DIRS {
            let (cx, cy) = (ax + dx, ay + dy);
            if !self.is_occupied(cx, cy) {
                self.mark(cx, cy);
                return (cx, cy);
            }
        }
        let mut r = 2i32;
        loop {
            for dx in -r..=r {
                let rem = r - dx.abs();
                let (cx, cy) = (ax + dx, ay + rem);
                if !self.is_occupied(cx, cy) {
                    self.mark(cx, cy);
                    return (cx, cy);
                }
                if rem != 0 {
                    let (cx2, cy2) = (ax + dx, ay - rem);
                    if !self.is_occupied(cx2, cy2) {
                        self.mark(cx2, cy2);
                        return (cx2, cy2);
                    }
                }
            }
            r += 1;
        }
    }
}

/// Anchor-local dynamic Z^3 allocator: places each newly spawned agent at the nearest unoccupied
/// lattice site to its parent anchor (exact minimum Manhattan distance around `anchor`).
struct DynamicFlatGrid3 {
    half: i32,
    span: usize,
    cells: Vec<u8>,
    overflow: HashSet<(i32, i32, i32)>,
}

impl DynamicFlatGrid3 {
    fn new() -> Self {
        let half = 64i32;
        let span = (2 * half + 1) as usize;
        Self {
            half,
            span,
            cells: vec![0u8; span * span * span],
            overflow: HashSet::new(),
        }
    }

    #[inline]
    fn is_occupied(&self, x: i32, y: i32, z: i32) -> bool {
        if x.abs() <= self.half && y.abs() <= self.half && z.abs() <= self.half {
            let xi = (x + self.half) as usize;
            let yi = (y + self.half) as usize;
            let zi = (z + self.half) as usize;
            self.cells[(xi * self.span + yi) * self.span + zi] != 0
        } else {
            self.overflow.contains(&(x, y, z))
        }
    }

    #[inline]
    fn mark(&mut self, x: i32, y: i32, z: i32) {
        if x.abs() <= self.half && y.abs() <= self.half && z.abs() <= self.half {
            let xi = (x + self.half) as usize;
            let yi = (y + self.half) as usize;
            let zi = (z + self.half) as usize;
            self.cells[(xi * self.span + yi) * self.span + zi] = 1;
        } else {
            self.overflow.insert((x, y, z));
        }
    }

    fn allocate_near(&mut self, anchor: (i32, i32, i32)) -> (i32, i32, i32) {
        let (ax, ay, az) = anchor;
        const DIRS: [(i32, i32, i32); 6] = [
            (1, 0, 0),
            (-1, 0, 0),
            (0, 1, 0),
            (0, -1, 0),
            (0, 0, 1),
            (0, 0, -1),
        ];
        for (dx, dy, dz) in DIRS {
            let (cx, cy, cz) = (ax + dx, ay + dy, az + dz);
            if !self.is_occupied(cx, cy, cz) {
                self.mark(cx, cy, cz);
                return (cx, cy, cz);
            }
        }
        let mut r = 2i32;
        loop {
            for dx in -r..=r {
                let rem1 = r - dx.abs();
                for dy in -rem1..=rem1 {
                    let dz = rem1 - dy.abs();
                    let (cx, cy, cz) = (ax + dx, ay + dy, az + dz);
                    if !self.is_occupied(cx, cy, cz) {
                        self.mark(cx, cy, cz);
                        return (cx, cy, cz);
                    }
                    if dz != 0 {
                        let (cx2, cy2, cz2) = (ax + dx, ay + dy, az - dz);
                        if !self.is_occupied(cx2, cy2, cz2) {
                            self.mark(cx2, cy2, cz2);
                            return (cx2, cy2, cz2);
                        }
                    }
                }
            }
            r += 1;
        }
    }
}

fn gen_z2_bfs(n: usize) -> Vec<(i32, i32)> {
    let mut out = Vec::with_capacity(n);
    out.push((0, 0));
    let mut r = 1i32;
    while out.len() < n {
        for dx in -r..=r {
            let rem = r - dx.abs();
            out.push((dx, rem));
            if out.len() == n {
                break;
            }
            if rem != 0 {
                out.push((dx, -rem));
                if out.len() == n {
                    break;
                }
            }
        }
        r += 1;
    }
    out
}

fn gen_z3_bfs(n: usize) -> Vec<(i32, i32, i32)> {
    let mut out = Vec::with_capacity(n);
    out.push((0, 0, 0));
    let mut r = 1i32;
    while out.len() < n {
        'outer: for dx in -r..=r {
            let rem1 = r - dx.abs();
            for dy in -rem1..=rem1 {
                let dz = rem1 - dy.abs();
                out.push((dx, dy, dz));
                if out.len() == n {
                    break 'outer;
                }
                if dz != 0 {
                    out.push((dx, dy, -dz));
                    if out.len() == n {
                        break 'outer;
                    }
                }
            }
        }
        r += 1;
    }
    out
}

fn run_dynamic_dilation_scale(
    target_n: usize,
    adj24: &[[bool; 24]; 24],
    normals: &[Vec5; 24],
    comm60: &[(usize, usize)],
) -> DilationBenchmarkRow {
    // Synthetic dynamic tree + K_{2,2} + fixed-ratio (~10.6%) bypass topology:
    //   - 3-way tree spawning inside Bank 0 (<S_6>) at exact 1-hop dilation,
    //   - dynamic K_{2,2} 4-cycle rewrites placed on native W(Gamma_24) commuting-facet squares,
    //   - bypassed annihilation wires across subtrees (fixed N/8 ratio, routed via zero-table Cartier-Foata geodesics).
    // Compared against BOTH an anchor-local DynamicFlatGrid2/3 (nearest free site to parent)
    // and an origin-centered BFS-spiral baseline on the exact same edge set.
    let mut words: Vec<Vec<usize>> = Vec::with_capacity(target_n + 64);
    let mut edges: Vec<(usize, usize)> = Vec::with_capacity(target_n * 2);
    let mut occupied: HashSet<Vec<usize>> = HashSet::with_capacity(target_n * 2);

    let mut grid2 = DynamicFlatGrid2::new();
    let mut grid3 = DynamicFlatGrid3::new();
    let mut z2_local: Vec<(i32, i32)> = Vec::with_capacity(target_n + 64);
    let mut z3_local: Vec<(i32, i32, i32)> = Vec::with_capacity(target_n + 64);

    words.push(Vec::new());
    occupied.insert(Vec::new());
    grid2.mark(0, 0);
    grid3.mark(0, 0, 0);
    z2_local.push((0, 0));
    z3_local.push((0, 0, 0));

    let mut parent_cursor = 0usize;
    let mut k22_squares = 0usize;
    let mut k22_internal_max_hop = 0usize;
    let mut all_k22_2b_minus6 = true;
    let mut rng = SplitMix64::new(0x51a7_3434_9999_0001 ^ (target_n as u64));

    while words.len() < target_n {
        let p_idx = parent_cursor;
        parent_cursor = (parent_cursor + 1) % words.len();
        let p_word = words[p_idx].clone();

        // Every 6th expansion executes a dynamic K_{2,2} commutation square on W(Gamma_24)!
        if words.len() + 4 <= target_n && p_idx % 6 == 3 {
            let mut placed = false;
            for &(fa, fb) in comm60 {
                let mut w_a = p_word.clone();
                w_a.push(fa);
                let w_a = reduce_cartier_foata(&w_a, adj24);
                if w_a.len() != p_word.len() + 1 || occupied.contains(&w_a) {
                    continue;
                }
                let mut w_b = p_word.clone();
                w_b.push(fb);
                let w_b = reduce_cartier_foata(&w_b, adj24);
                if w_b.len() != p_word.len() + 1 || occupied.contains(&w_b) {
                    continue;
                }
                let mut w_ab = p_word.clone();
                w_ab.push(fa);
                w_ab.push(fb);
                let w_ab = reduce_cartier_foata(&w_ab, adj24);
                if w_ab.len() != p_word.len() + 2 || occupied.contains(&w_ab) {
                    continue;
                }
                // Place 3 new vertices (b1=w_a, b2=w_b, a2=w_ab) anchored at existing p_idx (a1=p_word)
                let p2 = z2_local[p_idx];
                let p3 = z3_local[p_idx];
                let id_b1 = words.len();
                words.push(w_a.clone());
                occupied.insert(w_a.clone());
                let b1_2 = grid2.allocate_near(p2);
                let b1_3 = grid3.allocate_near(p3);
                z2_local.push(b1_2);
                z3_local.push(b1_3);

                let id_b2 = words.len();
                words.push(w_b.clone());
                occupied.insert(w_b.clone());
                let b2_2 = grid2.allocate_near(p2);
                let b2_3 = grid3.allocate_near(p3);
                z2_local.push(b2_2);
                z3_local.push(b2_3);

                let id_a2 = words.len();
                words.push(w_ab.clone());
                occupied.insert(w_ab.clone());
                let a2_2 = grid2.allocate_near(b1_2);
                let a2_3 = grid3.allocate_near(b1_3);
                z2_local.push(a2_2);
                z3_local.push(a2_3);

                edges.push((p_idx, id_b1));
                edges.push((p_idx, id_b2));
                edges.push((id_a2, id_b1));
                edges.push((id_a2, id_b2));

                let d1 = coxeter_distance(&p_word, &w_a, adj24);
                let d2 = coxeter_distance(&p_word, &w_b, adj24);
                let d3 = coxeter_distance(&w_ab, &w_a, adj24);
                let d4 = coxeter_distance(&w_ab, &w_b, adj24);
                k22_internal_max_hop = k22_internal_max_hop.max(d1).max(d2).max(d3).max(d4);

                // Certify exact O^+(4,1; Z) i128 2 B(u, v) = -6 on 100% of ALL K_{2,2} squares (zero sampling)
                let c0 = apply_word_to_base(normals, &p_word);
                let ca = apply_word_to_base(normals, &w_a);
                let cb = apply_word_to_base(normals, &w_b);
                let cab = apply_word_to_base(normals, &w_ab);
                let mut w_ba = p_word.clone();
                w_ba.push(fb);
                w_ba.push(fa);
                let cba = apply_word_to_base(normals, &w_ba);
                if cab != cba
                    || twice_b(c0, ca) != -6
                    || twice_b(c0, cb) != -6
                    || twice_b(cab, ca) != -6
                    || twice_b(cab, cb) != -6
                {
                    all_k22_2b_minus6 = false;
                }
                k22_squares += 1;
                placed = true;
                break;
            }
            if placed {
                continue;
            }
        }

        // Standard tree spawn along free non-backtracking downward generators in parent's bank (<S_6>)
        let last = p_word.last().copied();
        let bank = last.map(slot_bank_index).unwrap_or(0);
        let gens = THREE_BANKS_DOWNWARD_6[bank];
        let mut spawned = 0;
        for &g in &gens {
            if Some(g) == last || words.len() >= target_n {
                continue;
            }
            let mut cw = p_word.clone();
            cw.push(g);
            let cw = reduce_cartier_foata(&cw, adj24);
            if cw.len() == p_word.len() + 1 && !occupied.contains(&cw) {
                let cid = words.len();
                words.push(cw.clone());
                occupied.insert(cw);
                let c2 = grid2.allocate_near(z2_local[p_idx]);
                let c3 = grid3.allocate_near(z3_local[p_idx]);
                z2_local.push(c2);
                z3_local.push(c3);
                edges.push((p_idx, cid));
                spawned += 1;
                if spawned >= 3 {
                    break;
                }
            }
        }
    }

    // Add deterministic bypassed annihilation wires at constant ratio (N / 8, ~10.6% of edges across all scales)
    let bypass_count = words.len() / 8;
    let mut bypass_edges = 0usize;
    for _ in 0..bypass_count {
        let u = rng.next_usize(words.len());
        let v = rng.next_usize(words.len());
        if u != v {
            edges.push((u, v));
            bypass_edges += 1;
        }
    }

    let z2_bfs = gen_z2_bfs(words.len());
    let z3_bfs = gen_z3_bfs(words.len());

    // Certify 2 B(c, c) = -2 on 100% of ALL allocated cells (zero sampling)
    let mut all_hyperboloid_exact = true;
    for w in &words {
        let c = apply_word_to_base(normals, w);
        if twice_b(c, c) != -2 {
            all_hyperboloid_exact = false;
        }
    }

    let mut hyp_sum = 0u64;
    let mut hyp_max = 0usize;
    let mut z2_local_sum = 0u64;
    let mut z2_local_max = 0usize;
    let mut z3_local_sum = 0u64;
    let mut z3_local_max = 0usize;
    let mut z2_bfs_sum = 0u64;
    let mut z2_bfs_max = 0usize;
    let mut z3_bfs_sum = 0u64;
    let mut z3_bfs_max = 0usize;

    for &(u, v) in &edges {
        let dh = coxeter_distance(&words[u], &words[v], adj24);
        let d2l = ((z2_local[u].0 - z2_local[v].0).abs() + (z2_local[u].1 - z2_local[v].1).abs()) as usize;
        let d3l = ((z3_local[u].0 - z3_local[v].0).abs()
            + (z3_local[u].1 - z3_local[v].1).abs()
            + (z3_local[u].2 - z3_local[v].2).abs()) as usize;
        let d2b = ((z2_bfs[u].0 - z2_bfs[v].0).abs() + (z2_bfs[u].1 - z2_bfs[v].1).abs()) as usize;
        let d3b = ((z3_bfs[u].0 - z3_bfs[v].0).abs()
            + (z3_bfs[u].1 - z3_bfs[v].1).abs()
            + (z3_bfs[u].2 - z3_bfs[v].2).abs()) as usize;

        hyp_sum += dh as u64;
        if dh > hyp_max {
            hyp_max = dh;
        }
        z2_local_sum += d2l as u64;
        if d2l > z2_local_max {
            z2_local_max = d2l;
        }
        z3_local_sum += d3l as u64;
        if d3l > z3_local_max {
            z3_local_max = d3l;
        }
        z2_bfs_sum += d2b as u64;
        if d2b > z2_bfs_max {
            z2_bfs_max = d2b;
        }
        z3_bfs_sum += d3b as u64;
        if d3b > z3_bfs_max {
            z3_bfs_max = d3b;
        }
    }

    let m = edges.len().max(1) as f64;
    let hyp_mean = (hyp_sum as f64) / m;
    let z2_local_mean = (z2_local_sum as f64) / m;
    let z3_local_mean = (z3_local_sum as f64) / m;
    let z2_bfs_mean = (z2_bfs_sum as f64) / m;
    let z3_bfs_mean = (z3_bfs_sum as f64) / m;

    DilationBenchmarkRow {
        target_n,
        allocated_agents: words.len(),
        k22_squares,
        k22_internal_max_hop,
        edges_measured: edges.len(),
        bypass_edges,
        bypass_fraction: (bypass_edges as f64) / m,
        hyp_mean,
        hyp_max,
        z2_local_mean,
        z2_local_max,
        z2_local_ratio: z2_local_mean / hyp_mean,
        z3_local_mean,
        z3_local_max,
        z3_local_ratio: z3_local_mean / hyp_mean,
        z2_bfs_mean,
        z2_bfs_max,
        z2_bfs_ratio: z2_bfs_mean / hyp_mean,
        z3_bfs_mean,
        z3_bfs_max,
        z3_bfs_ratio: z3_bfs_mean / hyp_mean,
        all_hyperboloid_exact,
        all_k22_2b_minus6,
    }
}

// =================================================================================================
// 3. EXACT Z[zeta_9][1/6] QUTRIT ZX-INTERACTION-NET TENSOR ENGINE (6-TUPLE i128, ZERO FLOATS)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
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
        if x != 0 {
            a[k] = 0;
            a[k - 3] -= x;
            a[k - 6] -= x;
        }
    }
    let mut g = denom.abs();
    for i in 0..6 {
        g = gcd_i128(g, a[i]);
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
    let mut a = [0i128; 9];
    a[e] = 1;
    make_cyc9(&a, 1)
}

fn cyc9_add(a: Cyc9, b: Cyc9) -> Cyc9 {
    let mut out = [0i128; 6];
    for i in 0..6 {
        out[i] = a.c[i] * b.d + b.c[i] * a.d;
    }
    make_cyc9(&out, a.d * b.d)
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
    let mut out = [0i128; 9];
    for k in 0..6 {
        out[(9 - k) % 9] += a.c[k];
    }
    make_cyc9(&out, a.d)
}

fn mat_mul(a: &[Vec<Cyc9>], b: &[Vec<Cyc9>]) -> Vec<Vec<Cyc9>> {
    let rows = a.len();
    let mid = b.len();
    let cols = b[0].len();
    let mut out = vec![vec![CYC9_ZERO; cols]; rows];
    for i in 0..rows {
        for k in 0..mid {
            if a[i][k] == CYC9_ZERO {
                continue;
            }
            for j in 0..cols {
                out[i][j] = cyc9_add(out[i][j], cyc9_mul(a[i][k], b[k][j]));
            }
        }
    }
    out
}

fn mat_kron(a: &[Vec<Cyc9>], b: &[Vec<Cyc9>]) -> Vec<Vec<Cyc9>> {
    let (ar, ac) = (a.len(), a[0].len());
    let (br, bc) = (b.len(), b[0].len());
    let mut out = vec![vec![CYC9_ZERO; ac * bc]; ar * br];
    for i in 0..ar {
        for j in 0..ac {
            for p in 0..br {
                for q in 0..bc {
                    out[i * br + p][j * bc + q] = cyc9_mul(a[i][j], b[p][q]);
                }
            }
        }
    }
    out
}

fn mat_dag(a: &[Vec<Cyc9>]) -> Vec<Vec<Cyc9>> {
    let (r, c) = (a.len(), a[0].len());
    let mut out = vec![vec![CYC9_ZERO; r]; c];
    for i in 0..r {
        for j in 0..c {
            out[j][i] = cyc9_conj(a[i][j]);
        }
    }
    out
}

fn mat_id(dim: usize) -> Vec<Vec<Cyc9>> {
    let mut out = vec![vec![CYC9_ZERO; dim]; dim];
    for i in 0..dim {
        out[i][i] = CYC9_ONE;
    }
    out
}

fn qutrit_hadamard() -> Vec<Vec<Cyc9>> {
    let pre = make_cyc9(&[-1, 0, 0, -2, 0, 0], 3);
    let mut h = vec![vec![CYC9_ZERO; 3]; 3];
    for j in 0..3 {
        for k in 0..3 {
            h[j][k] = cyc9_mul(pre, cyc9_zeta_pow((3 * j * k) as i32));
        }
    }
    h
}

fn qutrit_z_spider(inputs: usize, outputs: usize, phase9: i32) -> Vec<Vec<Cyc9>> {
    let in_dim = 3usize.pow(inputs as u32);
    let out_dim = 3usize.pow(outputs as u32);
    let mut mat = vec![vec![CYC9_ZERO; in_dim]; out_dim];
    for j in 0..3usize {
        let mut row = 0;
        for _ in 0..outputs {
            row = row * 3 + j;
        }
        let mut col = 0;
        for _ in 0..inputs {
            col = col * 3 + j;
        }
        mat[row][col] = match j {
            0 => CYC9_ONE,
            1 => cyc9_zeta_pow(phase9),
            _ => cyc9_zeta_pow(-phase9),
        };
    }
    mat
}

fn qutrit_x_add(inputs: usize) -> Vec<Vec<Cyc9>> {
    let in_dim = 3usize.pow(inputs as u32);
    let mut mat = vec![vec![CYC9_ZERO; in_dim]; 3];
    for col in 0..in_dim {
        let mut tmp = col;
        let mut sum = 0;
        for _ in 0..inputs {
            sum += tmp % 3;
            tmp /= 3;
        }
        mat[sum % 3][col] = CYC9_ONE;
    }
    mat
}

struct ZxAuditResult {
    hadamard_unitary: bool,
    spider_fusion: bool,
    bialgebra_exact: bool,
    hopf_3wire_disconnected: bool,
    hopf_2wire_antipode_rank3: bool,
    t3_target_cnot_noncommuting: bool,
    t3_gadget_non_factorizable: bool,
    t3_gadget_fusion_exact: bool,
    t3_cnot_gadget_identity: bool,
    d4_dock_24port_clean: bool,
}

fn qutrit_target_phase_gadget(cnot: &[Vec<Cyc9>], cnot_inv: &[Vec<Cyc9>], i3: &[Vec<Cyc9>], k: i32) -> Vec<Vec<Cyc9>> {
    let target_tk = mat_kron(i3, &qutrit_z_spider(1, 1, k));
    mat_mul(&mat_mul(cnot, &target_tk), cnot_inv)
}

fn run_zx_audit() -> ZxAuditResult {
    let h = qutrit_hadamard();
    let hdag = mat_dag(&h);
    let i3 = mat_id(3);
    let i9 = mat_id(9);
    let hadamard_unitary = mat_mul(&h, &hdag) == i3 && mat_mul(&hdag, &h) == i3;

    let z_fuse = mat_mul(&qutrit_z_spider(1, 2, 5), &qutrit_z_spider(2, 1, 2))
        == qutrit_z_spider(2, 2, 7);
    let x1 = mat_mul(&mat_mul(&mat_kron(&h, &h), &qutrit_z_spider(1, 2, 4)), &hdag);
    let x2 = mat_mul(&mat_mul(&h, &qutrit_z_spider(2, 1, 3)), &mat_kron(&hdag, &hdag));
    let x_target = mat_mul(
        &mat_mul(&mat_kron(&h, &h), &qutrit_z_spider(2, 2, 7)),
        &mat_kron(&hdag, &hdag),
    );
    let spider_fusion = z_fuse && mat_mul(&x1, &x2) == x_target;

    let dz = qutrit_z_spider(1, 2, 0);
    let mx = qutrit_x_add(2);
    let mut swap4 = vec![vec![CYC9_ZERO; 81]; 81];
    for a in 0..3 {
        for b in 0..3 {
            for c in 0..3 {
                for d in 0..3 {
                    swap4[((a * 3 + c) * 3 + b) * 3 + d][((a * 3 + b) * 3 + c) * 3 + d] = CYC9_ONE;
                }
            }
        }
    }
    let bialgebra_exact = mat_mul(&dz, &mx)
        == mat_mul(&mat_mul(&mat_kron(&mx, &mx), &swap4), &mat_kron(&dz, &dz));

    let hopf3 = mat_mul(&qutrit_x_add(3), &qutrit_z_spider(1, 3, 0));
    let disc = vec![
        vec![CYC9_ONE, CYC9_ONE, CYC9_ONE],
        vec![CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
        vec![CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
    ];
    let hopf_3wire_disconnected = hopf3 == disc;

    let hopf2 = mat_mul(&qutrit_x_add(2), &qutrit_z_spider(1, 2, 0));
    let antipode = vec![
        vec![CYC9_ONE, CYC9_ZERO, CYC9_ZERO],
        vec![CYC9_ZERO, CYC9_ZERO, CYC9_ONE],
        vec![CYC9_ZERO, CYC9_ONE, CYC9_ZERO],
    ];
    let hopf_2wire_antipode_rank3 = hopf2 == antipode && hopf2 != disc;

    // Real non-commuting entangling target-wire CNOT_3 phase gadget over exact Z[zeta_9][1/6]:
    //   [I_3 x T_3, CNOT_3] != 0
    //   G(k) = CNOT_3 * (I_3 x T_3^k) * CNOT_3^2  (diagonal: |a, b> -> (T_3^k)_{(b-a) mod 3} |a, b>)
    //   G(1) is non-factorizable as A x B (G(1)|0,0>*G(1)|1,2> != G(1)|0,2>*G(1)|1,0>),
    //   G(1) * G(2) = G(3), and G(1) * G(2) * G(6) = I_9.
    let mut cnot = vec![vec![CYC9_ZERO; 9]; 9];
    for a in 0..3 {
        for b in 0..3 {
            cnot[a * 3 + (a + b) % 3][a * 3 + b] = CYC9_ONE;
        }
    }
    let cnot_inv = mat_mul(&cnot, &cnot);
    let target_t1 = mat_kron(&i3, &qutrit_z_spider(1, 1, 1));
    let t3_target_cnot_noncommuting = mat_mul(&target_t1, &cnot) != mat_mul(&cnot, &target_t1);

    let g1 = qutrit_target_phase_gadget(&cnot, &cnot_inv, &i3, 1);
    let g2 = qutrit_target_phase_gadget(&cnot, &cnot_inv, &i3, 2);
    let g3 = qutrit_target_phase_gadget(&cnot, &cnot_inv, &i3, 3);
    let g6 = qutrit_target_phase_gadget(&cnot, &cnot_inv, &i3, 6);

    let mut g1_diag = true;
    for r in 0..9 {
        for c in 0..9 {
            if r != c && g1[r][c] != CYC9_ZERO {
                g1_diag = false;
            }
        }
    }
    let t3_gadget_non_factorizable =
        g1_diag && cyc9_mul(g1[0][0], g1[5][5]) != cyc9_mul(g1[2][2], g1[3][3]);
    let g12 = mat_mul(&g1, &g2);
    let t3_gadget_fusion_exact = g12 == g3;
    let circ = mat_mul(&g12, &g6);
    let t3_cnot_gadget_identity = t3_target_cnot_noncommuting
        && t3_gadget_non_factorizable
        && t3_gadget_fusion_exact
        && circ == i9;

    // 24-port D_4 dock 3-bank embedding check (8 agents x 3 ports = 24 unique slots)
    let mut seen_slots = HashSet::new();
    for bank in THREE_BANKS_16CELL {
        for slot in bank {
            seen_slots.insert(slot);
        }
    }
    let d4_dock_24port_clean = seen_slots.len() == 24;

    ZxAuditResult {
        hadamard_unitary,
        spider_fusion,
        bialgebra_exact,
        hopf_3wire_disconnected,
        hopf_2wire_antipode_rank3,
        t3_target_cnot_noncommuting,
        t3_gadget_non_factorizable,
        t3_gadget_fusion_exact,
        t3_cnot_gadget_identity,
        d4_dock_24port_clean,
    }
}

// =================================================================================================
// 4. BENCHMARK DRIVER & JSON SERIALIZER
// =================================================================================================

fn run_confluence_program(
    expr: &Expr,
    templates: &[CompiledTemplate],
    expected_kind: &str,
    expected_val: i64,
    shuffle_seeds: usize,
) -> (usize, bool, bool, usize) {
    let run_one = |strat: &str, seed: u64, threads: Option<usize>| -> (String, usize, i64, usize) {
        let mut net = InteractionNet::new(templates.to_vec());
        let root = net.compile_root(expr);
        if let Some(t) = threads {
            net.normalize_parallel(t);
        } else {
            net.normalize_strategy(strat, seed, None);
        }
        let canon = net.canonical_normal_form(root);
        let decoded = match expected_kind {
            "church" => net.readback_church(root).expect("church readback failed") as i64,
            "scott" => net.readback_scott(root).expect("scott readback failed") as i64,
            "num" => net.readback_num(root).expect("num readback failed"),
            _ => panic!("unknown expected_kind"),
        };
        (canon, net.steps, decoded, net.live_count)
    };

    let (ref_canon, ref_steps, ref_val, _ref_live) = run_one("fifo", 0, None);
    let mut all_canon_equal = ref_val == expected_val;
    let mut all_steps_equal = true;
    let mut runs = 1;

    for strat in ["lifo", "min_id", "max_id"] {
        let (c, s, v, _) = run_one(strat, 0, None);
        runs += 1;
        if c != ref_canon || v != expected_val {
            all_canon_equal = false;
        }
        if s != ref_steps {
            all_steps_equal = false;
        }
    }
    for k in 0..shuffle_seeds {
        let (c, s, v, _) = run_one("shuffle", 0x9e37_79b9_0000_0001u64 + (k as u64), None);
        runs += 1;
        if c != ref_canon || v != expected_val {
            all_canon_equal = false;
        }
        if s != ref_steps {
            all_steps_equal = false;
        }
    }
    for threads in [1usize, 2, 4, 8] {
        let (c, s, v, _) = run_one("wave", 0, Some(threads));
        runs += 1;
        if c != ref_canon || v != expected_val {
            all_canon_equal = false;
        }
        if s != ref_steps {
            all_steps_equal = false;
        }
    }

    (ref_steps, all_canon_equal, all_steps_equal, runs)
}

fn run_benchmark(full_mode: bool) -> String {
    let t0 = Instant::now();
    let roots = d4_roots();
    let adj24 = build_adj24(&roots);
    let normals = facet_normals(&roots);
    let comm60 = build_commuting_pairs_60(&adj24);
    assert_eq!(comm60.len(), 60, "Expected exactly 60 downward commuting pairs");

    let defs = build_std_defs();
    let templates: Vec<CompiledTemplate> = defs.iter().map(compile_template).collect();

    // 1. Confluence benchmarks across FIFO, LIFO, MinId, MaxId, 16 shuffles, and WaveParallel(1,2,4,8)
    let shuffle_count = if full_mode { 16 } else { 4 };
    let c22 = Expr::App(Box::new(church_expr(2)), Box::new(church_expr(2)));
    let c32 = Expr::App(Box::new(church_expr(3)), Box::new(church_expr(2)));
    let c23 = Expr::App(Box::new(church_expr(2)), Box::new(church_expr(3)));
    let s_fact5 = Expr::App(Box::new(Expr::Ref(REF_SCOTT_FACT)), Box::new(scott_expr(5)));

    let (c22_steps, c22_canon_ok, c22_steps_ok, c22_runs) =
        run_confluence_program(&c22, &templates, "church", 4, shuffle_count);
    let (c32_steps, c32_canon_ok, c32_steps_ok, _) =
        run_confluence_program(&c32, &templates, "church", 8, shuffle_count);
    let (c23_steps, c23_canon_ok, c23_steps_ok, _) =
        run_confluence_program(&c23, &templates, "church", 9, shuffle_count);
    let (sf5_steps, sf5_canon_ok, sf5_steps_ok, _) =
        run_confluence_program(&s_fact5, &templates, "scott", 120, shuffle_count);

    // 2. Large parallel treeSum(depth, 0) across 1, 2, 4, 8 threads
    let tree_depth: i64 = if full_mode { 14 } else { 10 };
    let leaves: i64 = 1i64 << tree_depth;
    let expected_sum: i64 = (leaves * (leaves - 1)) / 2;
    let tree_expr = Expr::App(
        Box::new(Expr::App(
            Box::new(Expr::Ref(REF_TREE_SUM)),
            Box::new(Expr::Num(tree_depth)),
        )),
        Box::new(Expr::Num(0)),
    );

    let mut parallel_rows = Vec::new();
    let mut ref_tree_canon = String::new();
    let mut ref_tree_steps = 0usize;
    let mut parallel_exact_parity = true;

    for threads in [1usize, 2, 4, 8] {
        let mut net = InteractionNet::new(templates.clone());
        let root = net.compile_root(&tree_expr);
        let ts = Instant::now();
        let waves = net.normalize_parallel(threads);
        let ms = ts.elapsed().as_secs_f64() * 1000.0;
        let val = net.readback_num(root).expect("treeSum num readback");
        let canon = net.canonical_normal_form(root);
        if threads == 1 {
            ref_tree_canon = canon.clone();
            ref_tree_steps = net.steps;
        }
        if val != expected_sum || canon != ref_tree_canon || net.steps != ref_tree_steps || net.live_count != 2 {
            parallel_exact_parity = false;
        }
        let ips = (net.steps as f64) / (ms / 1000.0).max(1e-6);
        parallel_rows.push((threads, net.steps, waves, net.peak_live, net.live_count, ms, ips));
    }

    // Also verify FIFO parity on smaller tree_depth=10 (or same depth in smoke)
    {
        let mut net = InteractionNet::new(templates.clone());
        let root = net.compile_root(&tree_expr);
        net.normalize_strategy("fifo", 0, None);
        if net.readback_num(root) != Some(expected_sum)
            || net.canonical_normal_form(root) != ref_tree_canon
            || net.steps != ref_tree_steps
        {
            parallel_exact_parity = false;
        }
    }

    // 3. Coupled reversible (Net, WakeSink) forward + rewind_all audit
    let mut rewind_programs_tested = 0usize;
    let mut rewind_total_steps = 0usize;
    let mut rewind_mismatches = 0usize;
    let mut rewind_unique_sink_coords = true;
    let tree8_expr = Expr::App(
        Box::new(Expr::App(
            Box::new(Expr::Ref(REF_TREE_SUM)),
            Box::new(Expr::Num(8)),
        )),
        Box::new(Expr::Num(0)),
    );
    for prog in [&c22, &c32, &s_fact5, &tree8_expr] {
        let mut net = InteractionNet::new(templates.clone());
        net.record_wake = true;
        let _root = net.compile_root(prog);
        let initial_nodes = net.nodes.clone();
        let initial_dup = net.next_dup_label;
        net.normalize_strategy("fifo", 0, Some(&normals));
        let mut seen_sink: HashSet<Vec<usize>> = HashSet::new();
        for (idx, w) in net.wake_sink.iter().enumerate() {
            if w.step != idx
                || !seen_sink.insert(w.sink_word.clone())
                || twice_b(w.sink_center, w.sink_center) != -2
            {
                rewind_unique_sink_coords = false;
            }
        }
        let rewound = net.rewind_all();
        rewind_total_steps += rewound;
        rewind_programs_tested += 1;
        if net.nodes != initial_nodes || net.next_dup_label != initial_dup || net.steps != 0 || !net.wake_sink.is_empty() {
            rewind_mismatches += 1;
        }
    }

    // 4. Dynamic {3,4,3,4} O^+(4,1; Z) i128 wire dilation vs Z^2 and Z^3 up to N = 50,000
    let scales: &[usize] = if full_mode {
        &[200, 1_000, 10_000, 50_000]
    } else {
        &[200, 1_000, 5_000]
    };
    let dilation_rows: Vec<DilationBenchmarkRow> = scales
        .iter()
        .map(|&n| run_dynamic_dilation_scale(n, &adj24, &normals, &comm60))
        .collect();

    // 5. Exact Z[zeta_9][1/6] qutrit ZX audit
    let zx = run_zx_audit();
    let total_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit clean deterministic JSON
    let mut out = String::new();
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", if full_mode { "full" } else { "smoke" }));
    out.push_str(&format!("  \"total_wall_ms\": {},\n", fmt_f64(total_ms)));
    out.push_str(&format!("  \"commuting_squares_60\": {},\n", comm60.len()));
    out.push_str("  \"confluence\": {\n");
    out.push_str(&format!("    \"schedules_per_program\": {},\n", c22_runs));
    out.push_str(&format!("    \"church_2_pow_2_steps\": {},\n", c22_steps));
    out.push_str(&format!("    \"church_2_pow_2_canon_ok\": {},\n", c22_canon_ok));
    out.push_str(&format!("    \"church_2_pow_2_steps_ok\": {},\n", c22_steps_ok));
    out.push_str(&format!("    \"church_2_pow_3_steps\": {},\n", c32_steps));
    out.push_str(&format!("    \"church_2_pow_3_canon_ok\": {},\n", c32_canon_ok));
    out.push_str(&format!("    \"church_2_pow_3_steps_ok\": {},\n", c32_steps_ok));
    out.push_str(&format!("    \"church_3_pow_2_steps\": {},\n", c23_steps));
    out.push_str(&format!("    \"church_3_pow_2_canon_ok\": {},\n", c23_canon_ok));
    out.push_str(&format!("    \"church_3_pow_2_steps_ok\": {},\n", c23_steps_ok));
    out.push_str(&format!("    \"scott_fact_5_steps\": {},\n", sf5_steps));
    out.push_str(&format!("    \"scott_fact_5_canon_ok\": {},\n", sf5_canon_ok));
    out.push_str(&format!("    \"scott_fact_5_steps_ok\": {}\n", sf5_steps_ok));
    out.push_str("  },\n");
    out.push_str("  \"parallel_tree_fold\": {\n");
    out.push_str(&format!("    \"depth\": {},\n", tree_depth));
    out.push_str(&format!("    \"leaves\": {},\n", leaves));
    out.push_str(&format!("    \"expected_sum\": {},\n", expected_sum));
    out.push_str(&format!("    \"exact_parity_all_threads_and_fifo\": {},\n", parallel_exact_parity));
    out.push_str("    \"threads\": [\n");
    for (idx, (t, steps, waves, peak, live, ms, ips)) in parallel_rows.iter().enumerate() {
        let comma = if idx + 1 < parallel_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{ \"threads\": {}, \"steps\": {}, \"waves\": {}, \"peak_live_nodes\": {}, \"final_live_nodes\": {}, \"wall_ms\": {}, \"interactions_per_sec\": {} }}{}\n",
            t, steps, waves, peak, live, fmt_f64(*ms), fmt_f64(*ips), comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");
    out.push_str("  \"reversible_rewind\": {\n");
    out.push_str(&format!("    \"programs_tested\": {},\n", rewind_programs_tested));
    out.push_str(&format!("    \"total_steps_rewound\": {},\n", rewind_total_steps));
    out.push_str(&format!("    \"mismatches\": {},\n", rewind_mismatches));
    out.push_str(&format!("    \"all_wake_coords_unique_hyperboloid\": {}\n", rewind_unique_sink_coords));
    out.push_str("  },\n");
    out.push_str("  \"dynamic_dilation\": [\n");
    for (idx, r) in dilation_rows.iter().enumerate() {
        let comma = if idx + 1 < dilation_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "    {{ \"target_n\": {}, \"allocated_agents\": {}, \"k22_squares\": {}, \"k22_internal_max_hop\": {}, \"edges_measured\": {}, \"bypass_edges\": {}, \"bypass_fraction\": {}, \"hyp_mean\": {}, \"hyp_max\": {}, \"z2_local_mean\": {}, \"z2_local_max\": {}, \"z2_local_ratio\": {}, \"z3_local_mean\": {}, \"z3_local_max\": {}, \"z3_local_ratio\": {}, \"z2_bfs_mean\": {}, \"z2_bfs_max\": {}, \"z2_bfs_ratio\": {}, \"z3_bfs_mean\": {}, \"z3_bfs_max\": {}, \"z3_bfs_ratio\": {}, \"all_hyperboloid_exact\": {}, \"all_k22_2b_minus6\": {} }}{}\n",
            r.target_n,
            r.allocated_agents,
            r.k22_squares,
            r.k22_internal_max_hop,
            r.edges_measured,
            r.bypass_edges,
            fmt_f64(r.bypass_fraction),
            fmt_f64(r.hyp_mean),
            r.hyp_max,
            fmt_f64(r.z2_local_mean),
            r.z2_local_max,
            fmt_f64(r.z2_local_ratio),
            fmt_f64(r.z3_local_mean),
            r.z3_local_max,
            fmt_f64(r.z3_local_ratio),
            fmt_f64(r.z2_bfs_mean),
            r.z2_bfs_max,
            fmt_f64(r.z2_bfs_ratio),
            fmt_f64(r.z3_bfs_mean),
            r.z3_bfs_max,
            fmt_f64(r.z3_bfs_ratio),
            r.all_hyperboloid_exact,
            r.all_k22_2b_minus6,
            comma
        ));
    }
    out.push_str("  ],\n");
    out.push_str("  \"qutrit_zx_zeta9\": {\n");
    out.push_str(&format!("    \"hadamard_unitary\": {},\n", zx.hadamard_unitary));
    out.push_str(&format!("    \"spider_fusion\": {},\n", zx.spider_fusion));
    out.push_str(&format!("    \"bialgebra_exact\": {},\n", zx.bialgebra_exact));
    out.push_str(&format!("    \"hopf_3wire_disconnected\": {},\n", zx.hopf_3wire_disconnected));
    out.push_str(&format!("    \"hopf_2wire_antipode_rank3\": {},\n", zx.hopf_2wire_antipode_rank3));
    out.push_str(&format!("    \"t3_target_cnot_noncommuting\": {},\n", zx.t3_target_cnot_noncommuting));
    out.push_str(&format!("    \"t3_gadget_non_factorizable\": {},\n", zx.t3_gadget_non_factorizable));
    out.push_str(&format!("    \"t3_gadget_fusion_exact\": {},\n", zx.t3_gadget_fusion_exact));
    out.push_str(&format!("    \"t3_cnot_gadget_identity\": {},\n", zx.t3_cnot_gadget_identity));
    out.push_str(&format!("    \"d4_dock_24port_clean\": {}\n", zx.d4_dock_24port_clean));
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full_mode = false;
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--full" => full_mode = true,
            "--smoke" => full_mode = false,
            "--mode" => {
                if i + 1 < args.len() {
                    i += 1;
                    full_mode = args[i] == "full";
                }
            }
            "--out" => {
                if i + 1 < args.len() {
                    i += 1;
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            _ => {}
        }
        i += 1;
    }

    let json = run_benchmark(full_mode);
    let default_name = if full_mode {
        "results-full.json"
    } else {
        "results-smoke.json"
    };
    let path = out_path.unwrap_or_else(|| PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(default_name));
    let mut f = File::create(&path).expect("failed to create JSON output file");
    f.write_all(json.as_bytes()).expect("failed to write JSON output");
    println!(
        "hyperbolic-interaction-net-rust: mode={} wrote {}",
        if full_mode { "full" } else { "smoke" },
        path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_church_2_squared_exact_14_and_confluence() {
        let defs = build_std_defs();
        let templates: Vec<CompiledTemplate> = defs.iter().map(compile_template).collect();
        let c22 = Expr::App(Box::new(church_expr(2)), Box::new(church_expr(2)));
        let (steps, canon_ok, steps_ok, _) = run_confluence_program(&c22, &templates, "church", 4, 8);
        assert_eq!(steps, 14);
        assert!(canon_ok);
        assert!(steps_ok);
    }

    #[test]
    fn test_commuting_squares_60_and_exact_2b() {
        let roots = d4_roots();
        let adj24 = build_adj24(&roots);
        let normals = facet_normals(&roots);
        let comm60 = build_commuting_pairs_60(&adj24);
        assert_eq!(comm60.len(), 60);
        for &(a, b) in &comm60 {
            let ca = apply_word_to_base(&normals, &[a]);
            let cb = apply_word_to_base(&normals, &[b]);
            let cab = apply_word_to_base(&normals, &[a, b]);
            let cba = apply_word_to_base(&normals, &[b, a]);
            assert_eq!(cab, cba);
            assert_eq!(twice_b(BASE_CENTER, ca), -6);
            assert_eq!(twice_b(BASE_CENTER, cb), -6);
            assert_eq!(twice_b(cab, ca), -6);
            assert_eq!(twice_b(cab, cb), -6);
        }
    }

    #[test]
    fn test_qutrit_zx_exact() {
        let z = run_zx_audit();
        assert!(z.hadamard_unitary);
        assert!(z.spider_fusion);
        assert!(z.bialgebra_exact);
        assert!(z.hopf_3wire_disconnected);
        assert!(z.hopf_2wire_antipode_rank3);
        assert!(z.t3_target_cnot_noncommuting);
        assert!(z.t3_gadget_non_factorizable);
        assert!(z.t3_gadget_fusion_exact);
        assert!(z.t3_cnot_gadget_identity);
        assert!(z.d4_dock_24port_clean);
    }

    #[test]
    fn test_dynamic_dilation_anchor_local_and_constant_bypass() {
        let roots = d4_roots();
        let adj24 = build_adj24(&roots);
        let normals = facet_normals(&roots);
        let comm60 = build_commuting_pairs_60(&adj24);
        let r1 = run_dynamic_dilation_scale(200, &adj24, &normals, &comm60);
        let r2 = run_dynamic_dilation_scale(1000, &adj24, &normals, &comm60);
        assert!(r1.all_hyperboloid_exact && r1.all_k22_2b_minus6 && r1.k22_internal_max_hop == 1);
        assert!(r2.all_hyperboloid_exact && r2.all_k22_2b_minus6 && r2.k22_internal_max_hop == 1);
        assert!((r1.bypass_fraction - r2.bypass_fraction).abs() < 0.01);
        assert!(r2.z2_local_mean <= r2.z2_bfs_mean);
        assert!(r2.z3_local_mean <= r2.z3_bfs_mean);
        assert!(r2.hyp_mean < r2.z2_local_mean && r2.hyp_mean < r2.z3_local_mean);
    }

    #[test]
    fn test_parallel_and_rewind_exact() {
        let defs = build_std_defs();
        let templates: Vec<CompiledTemplate> = defs.iter().map(compile_template).collect();
        let tree6 = Expr::App(
            Box::new(Expr::App(Box::new(Expr::Ref(REF_TREE_SUM)), Box::new(Expr::Num(6)))),
            Box::new(Expr::Num(0)),
        );
        let mut n1 = InteractionNet::new(templates.clone());
        let r1 = n1.compile_root(&tree6);
        n1.normalize_parallel(1);
        let mut n4 = InteractionNet::new(templates.clone());
        let r4 = n4.compile_root(&tree6);
        n4.normalize_parallel(4);
        assert_eq!(n1.readback_num(r1), Some(2016));
        assert_eq!(n4.readback_num(r4), Some(2016));
        assert_eq!(n1.steps, n4.steps);
        assert_eq!(n1.canonical_normal_form(r1), n4.canonical_normal_form(r4));

        let mut nr = InteractionNet::new(templates);
        nr.record_wake = true;
        nr.compile_root(&tree6);
        let snap = nr.nodes.clone();
        nr.normalize_strategy("fifo", 0, None);
        nr.rewind_all();
        assert_eq!(nr.nodes, snap);
    }
}
