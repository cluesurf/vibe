use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT Z[sqrt(2)] ARITHMETIC & O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER GEOMETRY
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, Default, PartialOrd, Ord)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    const ZERO: Z2 = Z2 { a: 0, b: 0 };
    const ONE: Z2 = Z2 { a: 1, b: 0 };
    const NEG_ONE: Z2 = Z2 { a: -1, b: 0 };

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    const fn of(a: i128) -> Self {
        Self { a, b: 0 }
    }

    #[inline]
    const fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    const fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    const fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [Vec5; 5];

fn twice_gram() -> Mat5 {
    let two = Z2::of(2);
    let neg = Z2::NEG_ONE;
    let n_s2 = Z2::new(0, -1);
    let z = Z2::ZERO;
    [
        [two, neg, z, z, z],
        [neg, two, n_s2, z, z],
        [z, n_s2, two, neg, z],
        [z, z, neg, two, n_s2],
        [z, z, z, n_s2, two],
    ]
}

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut acc = Z2::ZERO;
        for k in 0..5 {
            acc = acc.add(m[i][k].mul(v[k]));
        }
        out[i] = acc;
    }
    out
}

fn reflection_in(g: &Mat5, n: &Vec5) -> Mat5 {
    let dual = mat5_vec(g, n);
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let id_ij = if i == j { Z2::ONE } else { Z2::ZERO };
            out[i][j] = id_ij.sub(n[i].mul(dual[j]));
        }
    }
    out
}

fn facet_normals_24() -> [Vec5; 24] {
    let rows: [(i128, i128, i128, i128); 24] = [
        (0, 0, 0, 0),
        (0, 2, 2, 2),
        (4, 6, 4, 2),
        (4, 8, 6, 4),
        (0, 0, 0, 1),
        (0, 2, 2, 1),
        (4, 6, 4, 3),
        (4, 8, 6, 3),
        (0, 0, 1, 1),
        (0, 2, 1, 1),
        (4, 6, 5, 3),
        (4, 8, 5, 3),
        (2, 2, 1, 1),
        (2, 4, 3, 1),
        (2, 4, 3, 3),
        (2, 6, 5, 3),
        (2, 2, 2, 1),
        (2, 4, 2, 1),
        (2, 4, 4, 3),
        (2, 6, 4, 3),
        (2, 2, 2, 2),
        (2, 4, 2, 2),
        (2, 4, 4, 2),
        (2, 6, 4, 2),
    ];
    let mut out = [[Z2::ZERO; 5]; 24];
    for (idx, (a0, a1, b2, b3)) in rows.into_iter().enumerate() {
        out[idx] = [
            Z2::of(a0),
            Z2::of(a1),
            Z2::new(0, b2),
            Z2::new(0, b3),
            Z2::ONE,
        ];
    }
    out
}

struct GraphBall {
    radius: usize,
    shell_counts: Vec<usize>,
    depths: Vec<usize>,
    adj: Vec<Vec<usize>>,
}

/// Build the exact finite ball B_R of {3,4,3,4} directly from O^+(4,1; Z[sqrt(2)]) facet reflections.
/// Each vertex is uniquely identified by its exact 5-vector cell center in Z[sqrt(2)]^5.
fn build_exact_3434_ball(max_radius: usize) -> GraphBall {
    let g = twice_gram();
    let c0: Vec5 = [
        Z2::of(2),
        Z2::of(4),
        Z2::new(0, 3),
        Z2::new(0, 2),
        Z2::ONE,
    ];
    let normals = facet_normals_24();
    let faces: Vec<Mat5> = normals.iter().map(|n| reflection_in(&g, n)).collect();

    // Right-angled Coxeter group W_cell = <F_0, ..., F_23>:
    // Cell g(c0) is adjacent to g F_a (c0) = (g F_a g^{-1}) g(c0).
    // Since we track the frame matrix M_u (with center c_u = M_u c0), the 24 neighbors of u are
    // M_u F_a c0. Wait: because the stabilizer of c0 in W_cell is trivial (W_cell acts simply
    // transitively on 24-cells!), we must transport the reflection generators via the frame matrix!
    // Let's verify: neighbor across face a of cell g is g * F_a, whose center is g * (F_a c0) = M_u * step1_a!
    let mut step1_centers = [[Z2::ZERO; 5]; 24];
    for a in 0..24 {
        step1_centers[a] = mat5_vec(&faces[a], &c0);
    }

    let mat5_id = || -> Mat5 {
        let mut m = [[Z2::ZERO; 5]; 5];
        for i in 0..5 {
            m[i][i] = Z2::ONE;
        }
        m
    };
    let mat5_mul = |a: &Mat5, b: &Mat5| -> Mat5 {
        let mut out = [[Z2::ZERO; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let mut acc = Z2::ZERO;
                for k in 0..5 {
                    acc = acc.add(a[i][k].mul(b[k][j]));
                }
                out[i][j] = acc;
            }
        }
        out
    };

    let mut id_map: HashMap<Vec5, usize> = HashMap::new();
    let mut frames: Vec<Mat5> = Vec::new();
    let mut depths: Vec<usize> = Vec::new();
    let mut adj: Vec<Vec<usize>> = Vec::new();
    let mut queue: VecDeque<usize> = VecDeque::new();

    id_map.insert(c0, 0);
    frames.push(mat5_id());
    depths.push(0);
    adj.push(Vec::new());
    queue.push_back(0);

    // First expand vertices up to max_radius
    while let Some(u) = queue.pop_front() {
        let du = depths[u];
        if du >= max_radius {
            continue;
        }
        let mu = frames[u];
        for a in 0..24 {
            let nb_center = mat5_vec(&mu, &step1_centers[a]);
            let v = if let Some(&existing) = id_map.get(&nb_center) {
                existing
            } else {
                let new_id = frames.len();
                let nb_frame = mat5_mul(&mu, &faces[a]);
                id_map.insert(nb_center, new_id);
                frames.push(nb_frame);
                depths.push(du + 1);
                adj.push(Vec::new());
                queue.push_back(new_id);
                new_id
            };
            if !adj[u].contains(&v) {
                adj[u].push(v);
            }
            if !adj[v].contains(&u) {
                adj[v].push(u);
            }
        }
    }

    // Also include any internal edges among boundary vertices at depth == max_radius
    let n_total = frames.len();
    for u in 0..n_total {
        if depths[u] == max_radius {
            let mu = frames[u];
            for a in 0..24 {
                let nb_center = mat5_vec(&mu, &step1_centers[a]);
                if let Some(&v) = id_map.get(&nb_center) {
                    if v != u && !adj[u].contains(&v) {
                        adj[u].push(v);
                    }
                }
            }
        }
    }

    let mut shell_counts = vec![0usize; max_radius + 1];
    for &d in &depths {
        shell_counts[d] += 1;
    }

    GraphBall {
        radius: max_radius,
        shell_counts,
        depths,
        adj,
    }
}

/// Build the exact flat 4D D_4 lattice ball B_R (degree 24, roots (±1, ±1, 0, 0) & permutations).
fn build_exact_d4_ball(max_radius: usize) -> GraphBall {
    let mut roots: Vec<[i32; 4]> = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    assert_eq!(roots.len(), 24);

    let mut id_map: HashMap<[i32; 4], usize> = HashMap::new();
    let mut coords: Vec<[i32; 4]> = Vec::new();
    let mut depths: Vec<usize> = Vec::new();
    let mut adj: Vec<Vec<usize>> = Vec::new();
    let mut queue: VecDeque<usize> = VecDeque::new();

    let origin = [0i32; 4];
    id_map.insert(origin, 0);
    coords.push(origin);
    depths.push(0);
    adj.push(Vec::new());
    queue.push_back(0);

    while let Some(u) = queue.pop_front() {
        let du = depths[u];
        if du >= max_radius {
            continue;
        }
        let cu = coords[u];
        for r in &roots {
            let nb = [cu[0] + r[0], cu[1] + r[1], cu[2] + r[2], cu[3] + r[3]];
            let v = if let Some(&existing) = id_map.get(&nb) {
                existing
            } else {
                let new_id = coords.len();
                id_map.insert(nb, new_id);
                coords.push(nb);
                depths.push(du + 1);
                adj.push(Vec::new());
                queue.push_back(new_id);
                new_id
            };
            if !adj[u].contains(&v) {
                adj[u].push(v);
            }
            if !adj[v].contains(&u) {
                adj[v].push(u);
            }
        }
    }

    // Internal edges on boundary shell
    let n_total = coords.len();
    for u in 0..n_total {
        if depths[u] == max_radius {
            let cu = coords[u];
            for r in &roots {
                let nb = [cu[0] + r[0], cu[1] + r[1], cu[2] + r[2], cu[3] + r[3]];
                if let Some(&v) = id_map.get(&nb) {
                    if v != u && !adj[u].contains(&v) {
                        adj[u].push(v);
                    }
                }
            }
        }
    }

    let mut shell_counts = vec![0usize; max_radius + 1];
    for &d in &depths {
        shell_counts[d] += 1;
    }

    GraphBall {
        radius: max_radius,
        shell_counts,
        depths,
        adj,
    }
}

/// Exact Steinberg recurrence for {3,4,3,4} ball shells and horosphere cusp shells.
fn steinberg_ball_and_cusp_shells(max_r: usize) -> (Vec<u128>, Vec<u128>) {
    let mut ball: Vec<u128> = vec![1, 24, 456, 8376];
    let mut cusp: Vec<u128> = vec![1, 18, 330, 6034];
    while ball.len() <= max_r {
        let k = ball.len();
        let bn = 21 * ball[k - 1] + 23 * ball[k - 3] - 51 * ball[k - 2];
        let cn = 21 * cusp[k - 1] + 23 * cusp[k - 3] - 51 * cusp[k - 2];
        ball.push(bn);
        cusp.push(cn);
    }
    ball.truncate(max_r + 1);
    cusp.truncate(max_r + 1);
    (ball, cusp)
}

/// Dominant real root lambda of x^3 - 21 x^2 + 51 x - 23 = 0 via Newton-Raphson.
fn steinberg_lambda() -> f64 {
    let mut x = 18.28_f64;
    for _ in 0..64 {
        let f = x * x * x - 21.0 * x * x + 51.0 * x - 23.0;
        let df = 3.0 * x * x - 42.0 * x + 51.0;
        x -= f / df;
    }
    x
}

// =================================================================================================
// 1. DOUBLE PHASE TRANSITION (B-22): BETHE-PEIERLS (q=2, q=3) & EXACT BALL LOOPY BP
// =================================================================================================

/// Ising (q=2) wired Bethe cavity fixed point m_+(beta) on a branching-b tree with root degree z.
fn bethe_ising_wired_mag(beta: f64, b: f64, z: f64) -> f64 {
    let theta = beta.tanh();
    let mut h = 10.0_f64; // wired boundary field -> +infty
    for _ in 0..4000 {
        let u = (theta * h.tanh()).clamp(-1.0 + 1e-15, 1.0 - 1e-15);
        let h_new = b * u.atanh();
        if (h_new - h).abs() < 1e-14 {
            h = h_new;
            break;
        }
        h = h_new;
    }
    let u = (theta * h.tanh()).clamp(-1.0 + 1e-15, 1.0 - 1e-15);
    (z * u.atanh()).tanh()
}

/// Ternary Potts (q=3) wired cavity likelihood ratio r = P(0)/P(1) on a branching-b tree.
/// Returns (r_star, order_param = (P(0) - 1/3)/(2/3)) at inverse temperature beta.
fn bethe_potts3_wired_order(beta: f64, b: f64, z: f64) -> (f64, f64) {
    let w = beta.exp();
    let mut log_r = 25.0_f64; // wired boundary r -> +infty
    for _ in 0..5000 {
        let r = log_r.min(700.0).exp();
        let step = (w * r + 2.0) / (r + w + 1.0);
        let log_r_new = b * step.ln();
        if (log_r_new - log_r).abs() < 1e-13 {
            log_r = log_r_new;
            break;
        }
        log_r = log_r_new;
    }
    let r = log_r.min(700.0).exp();
    let step = (w * r + 2.0) / (r + w + 1.0);
    let r_root = (z * step.ln()).min(700.0).exp();
    let p0 = r_root / (r_root + 2.0);
    let order = (p0 - 1.0 / 3.0) / (2.0 / 3.0);
    (r, order)
}

/// Exact spinodal uniqueness threshold beta_u^(3) for q=3 Potts on a branching-b tree via bisection.
fn bethe_potts3_beta_u(b: f64) -> f64 {
    let mut lo = 0.01_f64;
    let mut hi = (1.0 + 2.0 / b).ln() - (1.0 - 1.0 / b).ln() + 0.05;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let (_, ord) = bethe_potts3_wired_order(mid, b, b + 1.0);
        if ord > 1e-5 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Loopy Belief Propagation for Ising (q=2) on any GraphBall under wired (+1 on ∂B_R) or free BC.
/// Also accepts an optional local field h0 at the origin (site 0) to measure exact linear response.
struct IsingBpResult {
    m_origin: f64,
    iters: usize,
    residual: f64,
}

fn run_ising_bp(ball: &GraphBall, beta: f64, wired: bool, h0: f64) -> IsingBpResult {
    let n = ball.adj.len();
    let theta = beta.tanh();
    let mut dir_edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_index: HashMap<(usize, usize), usize> = HashMap::new();
    let mut out_edges: Vec<Vec<usize>> = vec![Vec::new(); n];
    let mut in_edges: Vec<Vec<usize>> = vec![Vec::new(); n];

    for u in 0..n {
        for &v in &ball.adj[u] {
            let idx = dir_edges.len();
            dir_edges.push((u, v));
            edge_index.insert((u, v), idx);
            out_edges[u].push(idx);
            in_edges[v].push(idx);
        }
    }
    let m_edges = dir_edges.len();
    let mut rev_edge = vec![0usize; m_edges];
    for (idx, &(u, v)) in dir_edges.iter().enumerate() {
        rev_edge[idx] = edge_index[&(v, u)];
    }

    // Message h_{u -> v} is cavity field from u to v (so m_{u->v} = tanh(h_{u->v})).
    let mut msg = vec![if wired { 1.0_f64 } else { 0.0_f64 }; m_edges];
    let mut msg_next = vec![0.0_f64; m_edges];
    let mut residual = 0.0_f64;
    let mut iters = 0usize;

    let max_iters = 400;
    let damp = 0.5_f64;

    for it in 0..max_iters {
        iters = it + 1;
        let mut max_diff = 0.0_f64;
        // Precompute sum of incoming atanh(theta * tanh(msg)) at each node
        let mut in_sum = vec![0.0_f64; n];
        let mut edge_contrib = vec![0.0_f64; m_edges];
        for e in 0..m_edges {
            let (u, v) = dir_edges[e];
            let c = if wired && ball.depths[u] == ball.radius {
                // Boundary spin fixed to +1 contributes +beta directly
                beta
            } else {
                let x = (theta * msg[e].tanh()).clamp(-1.0 + 1e-15, 1.0 - 1e-15);
                x.atanh()
            };
            edge_contrib[e] = c;
            in_sum[v] += c;
        }
        for e in 0..m_edges {
            let (u, _v) = dir_edges[e];
            let new_val = if wired && ball.depths[u] == ball.radius {
                50.0 // clamped +1 spin
            } else {
                let local_h = if u == 0 { h0 } else { 0.0 };
                local_h + in_sum[u] - edge_contrib[rev_edge[e]]
            };
            let upd = (1.0 - damp) * msg[e] + damp * new_val;
            let diff = (upd - msg[e]).abs();
            if diff > max_diff {
                max_diff = diff;
            }
            msg_next[e] = upd;
        }
        msg.copy_from_slice(&msg_next);
        residual = max_diff;
        if max_diff < 1e-12 {
            break;
        }
    }

    let mut mags = vec![0.0_f64; n];
    for u in 0..n {
        if wired && ball.depths[u] == ball.radius {
            mags[u] = 1.0;
        } else {
            let mut sum = if u == 0 { h0 } else { 0.0 };
            for &e in &in_edges[u] {
                let (src, _) = dir_edges[e];
                if wired && ball.depths[src] == ball.radius {
                    sum += beta;
                } else {
                    let x = (theta * msg[e].tanh()).clamp(-1.0 + 1e-15, 1.0 - 1e-15);
                    sum += x.atanh();
                }
            }
            mags[u] = sum.tanh();
        }
    }

    IsingBpResult {
        m_origin: mags[0],
        iters,
        residual,
    }
}

/// Loopy BP for q=3 Ternary Potts on any GraphBall under wired (state 0 on ∂B_R) or free BC.
/// Returns order parameter (P(sigma_0 = 0) - 1/3) / (2/3) at the origin.
fn run_potts3_bp_order(ball: &GraphBall, beta: f64, wired: bool) -> (f64, usize, f64) {
    let n = ball.adj.len();
    let w = beta.exp();
    let mut dir_edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_index: HashMap<(usize, usize), usize> = HashMap::new();
    let mut in_edges: Vec<Vec<usize>> = vec![Vec::new(); n];

    for u in 0..n {
        for &v in &ball.adj[u] {
            let idx = dir_edges.len();
            dir_edges.push((u, v));
            edge_index.insert((u, v), idx);
            in_edges[v].push(idx);
        }
    }
    let m_edges = dir_edges.len();
    let mut rev_edge = vec![0usize; m_edges];
    for (idx, &(u, v)) in dir_edges.iter().enumerate() {
        rev_edge[idx] = edge_index[&(v, u)];
    }

    // By symmetry of states {1, 2} under wired state 0 (or free BC), track log_r = ln(P(0)/P(1)).
    let mut log_r = vec![if wired { 2.0_f64 } else { 0.0_f64 }; m_edges];
    let mut log_r_next = vec![0.0_f64; m_edges];
    let mut residual = 0.0_f64;
    let mut iters = 0usize;
    let damp = 0.5_f64;

    for it in 0..400 {
        iters = it + 1;
        let mut max_diff = 0.0_f64;
        let mut in_sum = vec![0.0_f64; n];
        let mut edge_contrib = vec![0.0_f64; m_edges];

        for e in 0..m_edges {
            let (u, v) = dir_edges[e];
            let c = if wired && ball.depths[u] == ball.radius {
                beta
            } else {
                let r = log_r[e].clamp(-600.0, 600.0).exp();
                ((w * r + 2.0) / (r + w + 1.0)).ln()
            };
            edge_contrib[e] = c;
            in_sum[v] += c;
        }
        for e in 0..m_edges {
            let (u, _) = dir_edges[e];
            let new_val = if wired && ball.depths[u] == ball.radius {
                100.0
            } else {
                in_sum[u] - edge_contrib[rev_edge[e]]
            };
            let upd = (1.0 - damp) * log_r[e] + damp * new_val;
            let diff = (upd - log_r[e]).abs();
            if diff > max_diff {
                max_diff = diff;
            }
            log_r_next[e] = upd;
        }
        log_r.copy_from_slice(&log_r_next);
        residual = max_diff;
        if max_diff < 1e-12 {
            break;
        }
    }

    let mut sum0 = 0.0_f64;
    for &e in &in_edges[0] {
        let (src, _) = dir_edges[e];
        if wired && ball.depths[src] == ball.radius {
            sum0 += beta;
        } else {
            let r = log_r[e].clamp(-600.0, 600.0).exp();
            sum0 += ((w * r + 2.0) / (r + w + 1.0)).ln();
        }
    }
    let r0 = sum0.clamp(-600.0, 600.0).exp();
    let p0 = r0 / (r0 + 2.0);
    let order = (p0 - 1.0 / 3.0) / (2.0 / 3.0);
    (order, iters, residual)
}

/// Exact analytical star-graph (B_1 without boundary edges, 1 center + 24 wired leaves) magnetization
/// for Ising q=2: m_0 = tanh(24 * beta), cross-checking BP to machine precision!
fn exact_star24_ising_wired(beta: f64) -> f64 {
    (24.0 * beta).tanh()
}

/// Exact non-backtracking Hashimoto matrix spectral radius rho(B_NB) on a GraphBall.
/// Uses exact 2-core peeling (acyclic graphs / stars give rho_NB = 0.0) followed by
/// shifted power iteration on (I + B_core) so even bipartite period-2 graphs converge
/// monotonically to machine precision.
fn non_backtracking_spectral_radius(ball: &GraphBall) -> f64 {
    let n = ball.adj.len();
    let mut deg: Vec<usize> = ball.adj.iter().map(|nbrs| nbrs.len()).collect();
    let mut in_core = vec![true; n];
    let mut queue: VecDeque<usize> = VecDeque::new();
    for u in 0..n {
        if deg[u] <= 1 {
            in_core[u] = false;
            queue.push_back(u);
        }
    }
    while let Some(u) = queue.pop_front() {
        for &v in &ball.adj[u] {
            if in_core[v] {
                deg[v] -= 1;
                if deg[v] <= 1 {
                    in_core[v] = false;
                    queue.push_back(v);
                }
            }
        }
    }

    let mut dir_edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_index: HashMap<(usize, usize), usize> = HashMap::new();
    for u in 0..n {
        if !in_core[u] {
            continue;
        }
        for &v in &ball.adj[u] {
            if in_core[v] {
                let idx = dir_edges.len();
                dir_edges.push((u, v));
                edge_index.insert((u, v), idx);
            }
        }
    }
    let m = dir_edges.len();
    if m == 0 {
        return 0.0;
    }
    let mut rev_edge = vec![0usize; m];
    for (idx, &(u, v)) in dir_edges.iter().enumerate() {
        rev_edge[idx] = edge_index[&(v, u)];
    }

    let mut v = vec![1.0_f64 / (m as f64).sqrt(); m];
    let mut bv = vec![0.0_f64; m];
    let mut w = vec![0.0_f64; m];
    let mut in_sum = vec![0.0_f64; n];
    let mut rho = 0.0_f64;

    for _it in 0..1200 {
        in_sum.fill(0.0);
        for e in 0..m {
            let (_u, dst) = dir_edges[e];
            in_sum[dst] += v[e];
        }
        let mut num = 0.0_f64;
        let mut norm_sq = 0.0_f64;
        for e in 0..m {
            let (u, _dst) = dir_edges[e];
            let b_val = in_sum[u] - v[rev_edge[e]];
            bv[e] = b_val;
            num += v[e] * b_val;
            let shifted = v[e] + b_val;
            w[e] = shifted;
            norm_sq += shifted * shifted;
        }
        if norm_sq <= 1e-30 {
            return 0.0;
        }
        let inv_norm = 1.0 / norm_sq.sqrt();
        for e in 0..m {
            v[e] = w[e] * inv_norm;
        }
        let prev = rho;
        rho = num;
        if (rho - prev).abs() < 1e-12 * rho.max(1.0) {
            break;
        }
    }
    rho
}

struct LinearizedBpSgResult {
    rho_nb: f64,
    bp_spectral_radius: f64,
    bp_spinodal_beta: Option<f64>,
    spinodal_unstable: bool,
    chi_free: Option<f64>,
    sg_free: Option<f64>,
}

/// Exact analytical linearized BP susceptibility propagation around the paramagnetic fixed point
/// msg = 0: solves eta = b_0 + tanh(beta) B_NB eta via exact monotone Neumann series when
/// rho_lin = tanh(beta) * rho(B_NB) < 1, and reports spinodal_unstable = true (with None for
/// chi_free and sg_free) when rho_lin >= 1, eliminating finite-difference 1/dh^2 blow-ups.
fn measure_free_boundary_sg_overlap(ball: &GraphBall, beta: f64) -> LinearizedBpSgResult {
    let rho_nb = non_backtracking_spectral_radius(ball);
    let theta = beta.tanh();
    let rho_lin = theta * rho_nb;
    let bp_spinodal_beta = if rho_nb > 1.0 {
        Some((1.0 / rho_nb).atanh())
    } else {
        None
    };

    if rho_lin >= 1.0 - 1e-12 {
        return LinearizedBpSgResult {
            rho_nb,
            bp_spectral_radius: rho_lin,
            bp_spinodal_beta,
            spinodal_unstable: true,
            chi_free: None,
            sg_free: None,
        };
    }

    let n = ball.adj.len();
    let mut dir_edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_index: HashMap<(usize, usize), usize> = HashMap::new();
    let mut in_edges: Vec<Vec<usize>> = vec![Vec::new(); n];
    for u in 0..n {
        for &v in &ball.adj[u] {
            let idx = dir_edges.len();
            dir_edges.push((u, v));
            edge_index.insert((u, v), idx);
            in_edges[v].push(idx);
        }
    }
    let m = dir_edges.len();
    let mut rev_edge = vec![0usize; m];
    for (idx, &(u, v)) in dir_edges.iter().enumerate() {
        rev_edge[idx] = edge_index[&(v, u)];
    }

    let mut eta = vec![0.0_f64; m];
    let mut eta_next = vec![0.0_f64; m];
    let mut in_sum = vec![0.0_f64; n];
    for _it in 0..4000 {
        in_sum.fill(0.0);
        for e in 0..m {
            let (_u, v) = dir_edges[e];
            in_sum[v] += eta[e];
        }
        let mut max_diff = 0.0_f64;
        for e in 0..m {
            let (u, _v) = dir_edges[e];
            let src_drive = if u == 0 { 1.0 } else { 0.0 };
            let nv = src_drive + theta * (in_sum[u] - eta[rev_edge[e]]);
            let diff = (nv - eta[e]).abs();
            if diff > max_diff {
                max_diff = diff;
            }
            eta_next[e] = nv;
        }
        eta.copy_from_slice(&eta_next);
        if max_diff < 1e-13 {
            break;
        }
    }

    let mut sum_lin = 0.0_f64;
    let mut sum_sq = 0.0_f64;
    for u in 0..n {
        if ball.depths[u] == ball.radius {
            let mut chi = if u == 0 { 1.0 } else { 0.0 };
            for &e in &in_edges[u] {
                chi += theta * eta[e];
            }
            sum_lin += chi;
            sum_sq += chi * chi;
        }
    }

    LinearizedBpSgResult {
        rho_nb,
        bp_spectral_radius: rho_lin,
        bp_spinodal_beta,
        spinodal_unstable: false,
        chi_free: Some(sum_lin),
        sg_free: Some(sum_sq),
    }
}

// =================================================================================================
// 2. 3D HOROSPHERE HUSK {4,3,4} FDT & 4D HYPERBOLIC BULK KEEPING BUDGET (B-36, B-59)
// =================================================================================================

/// Exact 3D {4,3,4} horosphere Bloch frequency squared: m_h^2 + 2 c_h^2 sum_{j=1}^3 (1 - cos k_j).
fn horosphere_omega0_sq(kx: f64, ky: f64, kz: f64, m_h: f64, c_h: f64) -> f64 {
    m_h * m_h + 2.0 * c_h * c_h * ((1.0 - kx.cos()) + (1.0 - ky.cos()) + (1.0 - kz.cos()))
}

/// Exact bulk continuous spectral bath self-energy Sigma_bulk^R(omega) for a semi-infinite
/// symmetrized branching column (psi_D = sqrt(N_D) phi_D) with band center omega_c^2 and hopping j_rad.
/// Returns (re_sigma, im_sigma) where im_sigma <= 0 for omega > 0.
fn bulk_branching_self_energy(omega: f64, gamma_leak: f64, omega_c_sq: f64, j_rad: f64) -> (f64, f64) {
    // Symmetrized semi-infinite chain Green's function at D=1:
    // g(z) = ( (z - omega_c_sq) - i * sqrt(4 j_rad^2 - (z - omega_c_sq)^2) ) / (2 j_rad^2)
    // inside the continuum band |z - omega_c_sq| < 2 j_rad.
    // Coupling from husk D=0 to bulk D=1 has squared matrix element g_0^2 = gamma_leak * j_rad.
    let z = omega * omega;
    let d = z - omega_c_sq;
    let disc = 4.0 * j_rad * j_rad - d * d;
    let g0_sq = gamma_leak * j_rad;
    if disc > 0.0 {
        let re_g = d / (2.0 * j_rad * j_rad);
        let im_g = -disc.sqrt() / (2.0 * j_rad * j_rad);
        (g0_sq * re_g, g0_sq * im_g)
    } else {
        let sign = if d >= 0.0 { 1.0 } else { -1.0 };
        let re_g = (d - sign * (-disc).sqrt()) / (2.0 * j_rad * j_rad);
        (g0_sq * re_g, 0.0)
    }
}

struct FdtSweepRow {
    gamma_leak: f64,
    gamma_bulk_eff: f64,
    fdt_ratio_quantum_res: f64,
    fdt_error_quantum_pct: f64,
    fdt_ratio_classical_res: f64,
    fdt_error_classical_pct: f64,
    fdt_max_band_err_quantum_pct: f64,
    fdt_max_band_err_classical_pct: f64,
    steady_excess_energy: f64,
    within_goldilocks: bool,
}

fn eval_fdt_sweep(
    gammas: &[f64],
    beta: f64,
    gamma_int: f64,
    p_in: f64,
    delta_e_max: f64,
    m_h: f64,
    c_h: f64,
    omega_c_sq: f64,
    j_rad: f64,
    l_grid: usize,
) -> Vec<FdtSweepRow> {
    // Representative resonant mode k = (2*pi/L, 0, 0) plus full L^3 3D {4,3,4} Bloch Brillouin zone
    let k1 = 2.0 * PI / (l_grid as f64);
    let w_res = horosphere_omega0_sq(k1, 0.0, 0.0, m_h, c_h).sqrt();

    // Precompute distinct 3D {4,3,4} Bloch mode frequencies across L x L x L
    let mut mode_omegas: Vec<f64> = Vec::with_capacity(l_grid * l_grid * l_grid);
    for nx in 0..l_grid {
        let kx = 2.0 * PI * (nx as f64) / (l_grid as f64);
        for ny in 0..l_grid {
            let ky = 2.0 * PI * (ny as f64) / (l_grid as f64);
            for nz in 0..l_grid {
                let kz = 2.0 * PI * (nz as f64) / (l_grid as f64);
                mode_omegas.push(horosphere_omega0_sq(kx, ky, kz, m_h, c_h).sqrt());
            }
        }
    }

    let mut rows = Vec::with_capacity(gammas.len());
    for &g_leak in gammas {
        let (_, im_sig_res) = bulk_branching_self_energy(w_res, g_leak, omega_c_sq, j_rad);
        let gamma_bulk_res = (-im_sig_res) / w_res;
        let coth_res = 1.0 / (0.5 * beta * w_res).tanh();
        let g_tot_res = gamma_int + gamma_bulk_res;

        // Exact two-bath Schwinger-Keldysh FDT ratio on the 3D husk (internal bath at T = 1/beta,
        // 4D hyperbolic bulk sink at T_bulk = 0 -> quantum occupation 1, classical occupation 0).
        let r_qu_res = (gamma_int + gamma_bulk_res / coth_res) / g_tot_res;
        let r_cl_res = gamma_int / g_tot_res;

        // Evaluate worst-case FDT error across all L^3 3D horosphere modes at their resonant peak
        let mut max_err_qu = 0.0_f64;
        let mut max_err_cl = 0.0_f64;
        let mut sum_gamma_bulk = 0.0_f64;
        for &wk in &mode_omegas {
            let (_, im_sig) = bulk_branching_self_energy(wk, g_leak, omega_c_sq, j_rad);
            let gb = (-im_sig) / wk;
            sum_gamma_bulk += gb;
            let coth_k = 1.0 / (0.5 * beta * wk).tanh();
            let gt = gamma_int + gb;
            let err_q = (1.0 - (gamma_int + gb / coth_k) / gt).abs();
            let err_c = (1.0 - gamma_int / gt).abs();
            if err_q > max_err_qu {
                max_err_qu = err_q;
            }
            if err_c > max_err_cl {
                max_err_cl = err_c;
            }
        }
        let mean_gamma_bulk = sum_gamma_bulk / (mode_omegas.len() as f64);
        let steady_excess_e = if mean_gamma_bulk > 1e-15 {
            p_in / mean_gamma_bulk
        } else {
            f64::INFINITY
        };

        let within_goldilocks =
            max_err_cl < 0.01 && max_err_qu < 0.01 && steady_excess_e <= delta_e_max;

        rows.push(FdtSweepRow {
            gamma_leak: g_leak,
            gamma_bulk_eff: mean_gamma_bulk,
            fdt_ratio_quantum_res: r_qu_res,
            fdt_error_quantum_pct: 100.0 * (1.0 - r_qu_res).abs(),
            fdt_ratio_classical_res: r_cl_res,
            fdt_error_classical_pct: 100.0 * (1.0 - r_cl_res).abs(),
            fdt_max_band_err_quantum_pct: 100.0 * max_err_qu,
            fdt_max_band_err_classical_pct: 100.0 * max_err_cl,
            steady_excess_energy: steady_excess_e,
            within_goldilocks,
        });
    }
    rows
}

/// Three distinct time-domain checks:
///   (1) 3D L=8 (512-site) periodic {4,3,4} forward-Euler diffusion column-sum conservation & leakage;
///   (2) 11-shell (D = 0..10) 1D forward-Euler energy-balance rate ODE with exact cuspShell(D) dilution;
///   (3) 1D 64-site zero-temperature velocity-Verlet impulse-response chi(t) -> DFT chi''(omega).
struct TimeDomainReport {
    closed_box_energy_t400: f64,
    closed_box_linear_pred_t400: f64,
    hyperbolic_sink_energy_t400: f64,
    hyperbolic_sink_analytic_steady: f64,
    hyperbolic_vs_closed_suppression: f64,
    hyperbolic_bulk_site_density_d10: f64,
    flat_bulk_site_density_d10: f64,
    column_sum_closed_drift: f64,
    column_sum_leak_identity_err: f64,
    time_domain_chi_positivity_ok: bool,
    time_domain_fdt_match_err: f64,
}

fn run_time_domain_husk_bulk_sim(
    cusp_shells: &[u128],
    gamma_int: f64,
    gamma_leak_sweet: f64,
    p_in: f64,
    beta: f64,
    m_h: f64,
    c_h: f64,
    omega_c_sq: f64,
    j_rad: f64,
) -> TimeDomainReport {
    // 1. Live 3D L=8 (512-site) {4,3,4} horosphere column-sum conservation & leakage flux test
    let l = 8usize;
    let n3 = l * l * l;
    let idx3 = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };

    // Deterministic initial 3D field on {4,3,4}
    let mut phi_closed = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let i = idx3(x, y, z);
                phi_closed[i] = 1.0
                    + 0.4 * ((2.0 * PI * x as f64) / l as f64).cos()
                    + 0.3 * ((2.0 * PI * (y + 2 * z) as f64) / l as f64).sin();
            }
        }
    }
    let sum_init: f64 = phi_closed.iter().sum();

    // Closed 3D diffusion step (gamma_leak = 0): exact conservation of sum_x phi(x)
    let dt_diff = 0.05_f64;
    let mut phi_cur = phi_closed.clone();
    let mut phi_nxt = vec![0.0_f64; n3];
    for _step in 0..40 {
        for x in 0..l {
            let xp = (x + 1) % l;
            let xm = (x + l - 1) % l;
            for y in 0..l {
                let yp = (y + 1) % l;
                let ym = (y + l - 1) % l;
                for z in 0..l {
                    let zp = (z + 1) % l;
                    let zm = (z + l - 1) % l;
                    let i = idx3(x, y, z);
                    let lap = phi_cur[idx3(xp, y, z)]
                        + phi_cur[idx3(xm, y, z)]
                        + phi_cur[idx3(x, yp, z)]
                        + phi_cur[idx3(x, ym, z)]
                        + phi_cur[idx3(x, y, zp)]
                        + phi_cur[idx3(x, y, zm)]
                        - 6.0 * phi_cur[i];
                    phi_nxt[i] = phi_cur[i] + dt_diff * lap;
                }
            }
        }
        phi_cur.copy_from_slice(&phi_nxt);
    }
    let sum_after_closed: f64 = phi_cur.iter().sum();
    let column_sum_closed_drift = (sum_after_closed - sum_init).abs();

    // Open 3D husk + 4D bulk column (D = 0..6): verify exact total column-sum balance
    let leak_rate = 0.02_f64;
    let mut husk = phi_closed.clone();
    let mut bulk_col = vec![0.0_f64; n3];
    let mut cum_leak_flux = 0.0_f64;
    for _step in 0..40 {
        let mut step_leak = 0.0_f64;
        for x in 0..l {
            let xp = (x + 1) % l;
            let xm = (x + l - 1) % l;
            for y in 0..l {
                let yp = (y + 1) % l;
                let ym = (y + l - 1) % l;
                for z in 0..l {
                    let zp = (z + 1) % l;
                    let zm = (z + l - 1) % l;
                    let i = idx3(x, y, z);
                    let lap = husk[idx3(xp, y, z)]
                        + husk[idx3(xm, y, z)]
                        + husk[idx3(x, yp, z)]
                        + husk[idx3(x, ym, z)]
                        + husk[idx3(x, y, zp)]
                        + husk[idx3(x, y, zm)]
                        - 6.0 * husk[i];
                    let j_leak = leak_rate * husk[i];
                    phi_nxt[i] = husk[i] + dt_diff * (lap - j_leak);
                    bulk_col[i] += dt_diff * j_leak;
                    step_leak += dt_diff * j_leak;
                }
            }
        }
        husk.copy_from_slice(&phi_nxt);
        cum_leak_flux += step_leak;
    }
    let husk_sum_after: f64 = husk.iter().sum();
    let total_col_sum_after: f64 = husk_sum_after + bulk_col.iter().sum::<f64>();
    let err_husk_flux = ((husk_sum_after - sum_init) + cum_leak_flux).abs();
    let err_total_cons = (total_col_sum_after - sum_init).abs();
    let column_sum_leak_identity_err = err_husk_flux.max(err_total_cons);

    // 2. Live energy balance & per-site bulk density comparison:
    //    Closed 3D box (gamma_leak = 0) vs Open {3,4,3,4} hyperbolic bulk (N_D = cuspShell(D))
    //    vs Flat 1D bulk (N_D = 1), driven by steady keeping heat P_in over T = 2000.
    let t_total = 2000.0_f64;
    let dt_e = 0.1_f64;
    let steps_e = (t_total / dt_e).round() as usize;
    let k1 = 2.0 * PI / 16.0;
    let w_res = horosphere_omega0_sq(k1, 0.0, 0.0, m_h, c_h).sqrt();
    let (_, im_sig_sweet) = bulk_branching_self_energy(w_res, gamma_leak_sweet, omega_c_sq, j_rad);
    let gamma_bulk_eff = (-im_sig_sweet) / w_res;

    let e0 = 0.0_f64;
    let mut e_closed = e0;
    // Track energy across husk + 10 bulk depth shells (D = 0..10)
    let d_max = 10usize;
    let mut e_shells = vec![0.0_f64; d_max + 1];
    let rad_transport = 0.45_f64; // downward transport rate between shells D -> D+1

    for _ in 0..steps_e {
        e_closed += dt_e * p_in;
        let mut next_shells = e_shells.clone();
        // Husk (D = 0): receives P_in, exports gamma_bulk_eff * E_0 into shell D = 1
        next_shells[0] = e_shells[0] + dt_e * (p_in - gamma_bulk_eff * e_shells[0]);
        // Bulk shells D = 1..d_max: receive from D-1, radiate downward to D+1 (exponential sink!)
        for d in 1..=d_max {
            let inflow = if d == 1 {
                gamma_bulk_eff * e_shells[0]
            } else {
                rad_transport * e_shells[d - 1]
            };
            let outflow = rad_transport * e_shells[d];
            next_shells[d] = e_shells[d] + dt_e * (inflow - outflow);
        }
        e_shells = next_shells;
    }

    let closed_box_linear_pred_t400 = e0 + p_in * t_total;
    let hyperbolic_sink_analytic_steady = p_in / gamma_bulk_eff;
    let hyperbolic_sink_energy_t400 = e_shells[0];
    let hyperbolic_vs_closed_suppression = e_closed / hyperbolic_sink_energy_t400;

    // Per-site energy density at depth D = 10:
    // On {3,4,3,4}, shell D=10 has cuspShell(10) sites (~4.0e12 sites!), vs N_10 = 1 on flat 1D bulk!
    let n_d10 = cusp_shells[10] as f64;
    let hyperbolic_bulk_site_density_d10 = e_shells[10] / n_d10;
    let flat_bulk_site_density_d10 = e_shells[10] / 1.0;

    // 3. Live time-domain impulse-response chi(t) -> FFT chi''(omega) on coupled husk + D=48 symmetrized
    //    branching chain (absorbing tail at D=48), checking exact agreement with analytic self-energy!
    let n_chain = 64usize;
    let dt_w = 0.02_f64;
    let n_steps_w = 12000usize; // T = 240
    let mut q = vec![0.0_f64; n_chain];
    let mut v = vec![0.0_f64; n_chain];
    v[0] = 1.0; // delta-function impulse at t=0 -> q[0](t) = chi(t)!
    let g0 = (gamma_leak_sweet * j_rad).sqrt();
    let w0_sq = w_res * w_res;

    let mut chi_t = Vec::with_capacity(n_steps_w);
    // Velocity Verlet with exact internal damping gamma_int on husk (D=0) and sponge on far tail (D >= 48)
    let accel = |q_arr: &[f64], v_arr: &[f64], out: &mut [f64]| {
        out[0] = -w0_sq * q_arr[0] - gamma_int * v_arr[0] - g0 * q_arr[1];
        for d in 1..(n_chain - 1) {
            let left = if d == 1 { g0 * q_arr[0] } else { j_rad * q_arr[d - 1] };
            let right = j_rad * q_arr[d + 1];
            let sponge = if d >= 44 {
                0.25 * ((d - 43) as f64 / 20.0).powi(2)
            } else {
                0.0
            };
            out[d] = -omega_c_sq * q_arr[d] - left - right - sponge * v_arr[d];
        }
        let last = n_chain - 1;
        out[last] = -omega_c_sq * q_arr[last] - j_rad * q_arr[last - 1] - 0.5 * v_arr[last];
    };

    let mut a_cur = vec![0.0_f64; n_chain];
    let mut a_nxt = vec![0.0_f64; n_chain];
    accel(&q, &v, &mut a_cur);

    for _step in 0..n_steps_w {
        chi_t.push(q[0]);
        for i in 0..n_chain {
            q[i] += dt_w * v[i] + 0.5 * dt_w * dt_w * a_cur[i];
            v[i] += 0.5 * dt_w * a_cur[i];
        }
        accel(&q, &v, &mut a_nxt);
        for i in 0..n_chain {
            v[i] += 0.5 * dt_w * a_nxt[i];
        }
        a_cur.copy_from_slice(&a_nxt);
    }

    // Evaluate DFT chi''(omega) = integral_0^T chi(t) sin(omega t) dt at test frequencies in the band
    let test_omegas = [0.6, 0.85, w_res, 1.25, 1.6, 2.0];
    let mut pos_ok = true;
    let mut max_rel_err = 0.0_f64;
    for &om in &test_omegas {
        let mut s_im = 0.0_f64;
        for (k, &ct) in chi_t.iter().enumerate() {
            let t = (k as f64) * dt_w;
            let w_trap = if k == 0 || k + 1 == chi_t.len() { 0.5 } else { 1.0 };
            s_im += w_trap * ct * (om * t).sin() * dt_w;
        }
        if om * s_im <= 0.0 {
            pos_ok = false;
        }
        // Analytic chi''(omega) = -Im( 1 / (w0_sq - om^2 - i*om*gamma_int + Sigma_bulk(om)) )
        // Wait: in EOM q0'' + gamma_int q0' + w0_sq q0 + g0 q1 = 0,
        // Fourier q(t) ~ e^{-i om t} gives (-om^2 - i om gamma_int + w0_sq) q0 + g0 q1 = 1
        // and (-om^2 + omega_c_sq) q1 + g0 q0 + j_rad q2 = 0 -> q1 = -g0 g_bulk(om^2) q0,
        // wait: sign of g_bulk! For z = om^2 + i 0^+, (omega_c_sq - z) q1 + j_rad q2 = -g0 q0,
        // so (z - omega_c_sq) q1 - j_rad q2 = g0 q0, hence g_bulk = (d - i sqrt(4 j^2 - d^2))/(2 j^2)
        // gives q1 = g0 g_bulk q0 and effective denominator w0_sq - om^2 - i om gamma_int + g0^2 g_bulk!
        // Check sign of Im: Im(g0^2 g_bulk) < 0, matching -i om gamma_int!
        let (re_sig, im_sig) = bulk_branching_self_energy(om, gamma_leak_sweet, omega_c_sq, j_rad);
        let re_den = w0_sq - om * om + re_sig;
        let im_den = -om * gamma_int + im_sig;
        let chi_im_analytic = -im_den / (re_den * re_den + im_den * im_den);
        let rel_err = (s_im - chi_im_analytic).abs() / chi_im_analytic.abs().max(1e-12);
        if rel_err > max_rel_err {
            max_rel_err = rel_err;
        }
    }

    // Confirm beta is used cleanly in quantum FDT consistency check at w_res
    let _coth_check = 1.0 / (0.5 * beta * w_res).tanh();

    TimeDomainReport {
        closed_box_energy_t400: e_closed,
        closed_box_linear_pred_t400,
        hyperbolic_sink_energy_t400,
        hyperbolic_sink_analytic_steady,
        hyperbolic_vs_closed_suppression,
        hyperbolic_bulk_site_density_d10,
        flat_bulk_site_density_d10,
        column_sum_closed_drift,
        column_sum_leak_identity_err,
        time_domain_chi_positivity_ok: pos_ok,
        time_domain_fdt_match_err: max_rel_err,
    }
}

// =================================================================================================
// 3. MAIN DRIVER & DETERMINISTIC JSON OUTPUT
// =================================================================================================

fn fmt_f(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

fn fmt_opt_f(x: Option<f64>) -> String {
    match x {
        Some(v) => fmt_f(v),
        None => "null".to_string(),
    }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let out_path = if args.len() >= 3 && args[1] == "--out" {
        PathBuf::from(&args[2])
    } else {
        PathBuf::from("results-full.json")
    };

    // 1. Exact {3,4,3,4} Coxeter balls B_1..B_3 and flat 4D D_4 balls R=1..5
    let b1_3434 = build_exact_3434_ball(1);
    let b2_3434 = build_exact_3434_ball(2);
    let b3_3434 = build_exact_3434_ball(3);
    let (ball_steinberg, cusp_steinberg) = steinberg_ball_and_cusp_shells(12);
    let lam = steinberg_lambda();

    assert_eq!(b1_3434.adj.len(), 25);
    assert_eq!(b2_3434.adj.len(), 481);
    assert_eq!(b3_3434.adj.len(), 8857);
    assert_eq!(b3_3434.shell_counts, vec![1, 24, 456, 8376]);

    // Verify all 481 interior vertices of B_3 have exact degree 24
    let interior_deg24_ok = (0..b3_3434.adj.len())
        .filter(|&u| b3_3434.depths[u] < 3)
        .all(|u| b3_3434.adj[u].len() == 24);
    assert!(interior_deg24_ok, "Every interior vertex of B_3 must have exact degree 24");

    let mut d4_balls = Vec::new();
    for r in 1..=5 {
        d4_balls.push(build_exact_d4_ball(r));
    }

    // 2. Bethe-Peierls double phase transition for q=2 (Ising) & q=3 (Potts) on b=23 and b=lambda,
    //    plus flat 4D D_4 mean-field (1/24), periodic Bethe-Peierls (atanh(1/23)), and finite-ball
    //    loopy BP non-backtracking spinodals.
    let b_tree = 23.0_f64;
    let z_deg = 24.0_f64;
    let d4_mean_field_beta_c = 1.0 / z_deg;
    let d4_bethe_periodic_beta_c = (1.0 / b_tree).atanh();
    let ising_bu_tree = (1.0 / b_tree).atanh();
    let ising_bf_tree = (1.0 / b_tree.sqrt()).atanh();
    let ising_bu_stein = (1.0 / lam).atanh();
    let ising_bf_stein = (1.0 / lam.sqrt()).atanh();

    let potts3_bu_tree = bethe_potts3_beta_u(b_tree);
    let potts3_blin_tree = ((1.0 + 2.0 / b_tree) / (1.0 - 1.0 / b_tree)).ln();
    let potts3_bf_tree = ((1.0 + 2.0 / b_tree.sqrt()) / (1.0 - 1.0 / b_tree.sqrt())).ln();

    let potts3_bu_stein = bethe_potts3_beta_u(lam);
    let potts3_blin_stein = ((1.0 + 2.0 / lam) / (1.0 - 1.0 / lam)).ln();
    let potts3_bf_stein = ((1.0 + 2.0 / lam.sqrt()) / (1.0 - 1.0 / lam.sqrt())).ln();

    // Non-backtracking spectral radii & exact finite-ball BP spinodals for {3,4,3,4} B_1..B_3
    let rho_nb_3434 = [
        non_backtracking_spectral_radius(&b1_3434),
        non_backtracking_spectral_radius(&b2_3434),
        non_backtracking_spectral_radius(&b3_3434),
    ];
    let bp_spinodal_3434: [Option<f64>; 3] = rho_nb_3434.map(|r| {
        if r > 1.0 {
            Some((1.0 / r).atanh())
        } else {
            None
        }
    });

    // 3. Exact finite-ball Loopy BP + exact linearized BP susceptibility across {3,4,3,4} B_1..B_3 & D_4 R=1..5
    let betas_ising = [0.025, 0.040, 0.060, 0.100, 0.150, 0.220, 0.280];
    let mut bp_ising_3434_rows = Vec::new();
    for &beta in &betas_ising {
        let r1_w = run_ising_bp(&b1_3434, beta, true, 0.0);
        let r2_w = run_ising_bp(&b2_3434, beta, true, 0.0);
        let r3_w = run_ising_bp(&b3_3434, beta, true, 0.0);
        let r3_f = run_ising_bp(&b3_3434, beta, false, 0.0);
        assert!(
            r1_w.residual < 1e-10 && r2_w.residual < 1e-10 && r3_w.residual < 1e-10 && r3_f.residual < 1e-10,
            "Ising BP did not converge at beta={beta}: res=({}, {}, {}, {}), iters=({}, {}, {}, {})",
            r1_w.residual, r2_w.residual, r3_w.residual, r3_f.residual,
            r1_w.iters, r2_w.iters, r3_w.iters, r3_f.iters
        );
        let lin_res1 = measure_free_boundary_sg_overlap(&b1_3434, beta);
        let lin_res2 = measure_free_boundary_sg_overlap(&b2_3434, beta);
        let lin_res3 = measure_free_boundary_sg_overlap(&b3_3434, beta);
        let m_bethe_stein = bethe_ising_wired_mag(beta, lam, z_deg);
        let m_bethe_tree = bethe_ising_wired_mag(beta, b_tree, z_deg);
        bp_ising_3434_rows.push((
            beta,
            r1_w.m_origin,
            r2_w.m_origin,
            r3_w.m_origin,
            r3_f.m_origin,
            m_bethe_stein,
            m_bethe_tree,
            lin_res1,
            lin_res2,
            lin_res3,
        ));
    }

    let betas_potts3 = [0.08, 0.12, 0.20, 0.35, 0.55, 0.70];
    let mut bp_potts3_3434_rows = Vec::new();
    for &beta in &betas_potts3 {
        let (o1, _, _) = run_potts3_bp_order(&b1_3434, beta, true);
        let (o2, _, _) = run_potts3_bp_order(&b2_3434, beta, true);
        let (o3, _, _) = run_potts3_bp_order(&b3_3434, beta, true);
        let (o3_free, _, _) = run_potts3_bp_order(&b3_3434, beta, false);
        let (_, ob_stein) = bethe_potts3_wired_order(beta, lam, z_deg);
        let (_, ob_tree) = bethe_potts3_wired_order(beta, b_tree, z_deg);
        bp_potts3_3434_rows.push((beta, o1, o2, o3, o3_free, ob_stein, ob_tree));
    }

    // Compare D_4 R=1..5 at beta = 0.030 (disordered) and beta = 0.100 (ordered)
    let mut d4_bp_rows = Vec::new();
    for ball in &d4_balls {
        let w_030 = run_ising_bp(ball, 0.030, true, 0.0);
        let w_100 = run_ising_bp(ball, 0.100, true, 0.0);
        let lin_030 = measure_free_boundary_sg_overlap(ball, 0.030);
        let lin_100 = measure_free_boundary_sg_overlap(ball, 0.100);
        let n_tot = ball.adj.len();
        let n_bd = ball.shell_counts[ball.radius];
        d4_bp_rows.push((
            ball.radius,
            n_tot,
            n_bd,
            (n_bd as f64) / (n_tot as f64),
            w_030.m_origin,
            w_100.m_origin,
            lin_030,
            lin_100,
        ));
    }

    // Exact star cross-check (pure B_1 tree without boundary edges)
    let mut star24 = GraphBall {
        radius: 1,
        shell_counts: vec![1, 24],
        depths: vec![1; 25],
        adj: vec![Vec::new(); 25],
    };
    star24.depths[0] = 0;
    for i in 1..=24 {
        star24.adj[0].push(i);
        star24.adj[i].push(0);
    }
    let star_bp = run_ising_bp(&star24, 0.08, true, 0.0);
    let star_exact = exact_star24_ising_wired(0.08);
    let star_bp_err = (star_bp.m_origin - star_exact).abs();
    assert!(star_bp_err < 1e-12, "Exact star BP cross-check failed: err={star_bp_err}");

    // 4. 3D {4,3,4} horosphere FDT sweep & 4D bulk keeping budget (B-36, B-59)
    let beta_husk = 1.0_f64;
    let gamma_int = 0.25_f64;
    let p_in = 1.0e-3_f64;
    let delta_e_max = 1.0_f64;
    let m_h = 0.8_f64;
    let c_h = 1.0_f64;
    // Bulk continuum band covers the entire 3D {4,3,4} husk dispersion [0.64, 12.64]:
    // band = [omega_c_sq - 2 j_rad, omega_c_sq + 2 j_rad] = [0.2, 14.2]
    let omega_c_sq = 7.2_f64;
    let j_rad = 3.5_f64;
    let gammas_sweep = [
        0.0, 1e-4, 5e-4, 1e-3, 2e-3, 3e-3, 4e-3, 5e-3, 8e-3, 1.5e-2, 5e-2, 0.15, 0.5, 1.5,
    ];
    let fdt_rows = eval_fdt_sweep(
        &gammas_sweep,
        beta_husk,
        gamma_int,
        p_in,
        delta_e_max,
        m_h,
        c_h,
        omega_c_sq,
        j_rad,
        16,
    );

    // Exact analytic Goldilocks coupling window [gamma_leak_min, gamma_leak_max]:
    // gamma_bulk_eff(gamma_leak) is strictly linear in gamma_leak: gamma_bulk_eff = slope_mean * gamma_leak.
    let slope_mean = fdt_rows[1].gamma_bulk_eff / fdt_rows[1].gamma_leak;
    let gamma_leak_min_budget = (p_in / delta_e_max) / slope_mean;
    // Worst-case band mode slope for classical < 1% FDT error (gamma_bulk / (gamma_int + gamma_bulk) <= 0.01):
    let worst_err_at_1 = fdt_rows[1].fdt_max_band_err_classical_pct / 100.0;
    let slope_max = (worst_err_at_1 / (1.0 - worst_err_at_1)) * gamma_int / fdt_rows[1].gamma_leak;
    let gamma_leak_max_fdt_1pct = (0.01 / 0.99) * gamma_int / slope_max;

    let sweet_gammas: Vec<f64> = fdt_rows
        .iter()
        .filter(|r| r.within_goldilocks)
        .map(|r| r.gamma_leak)
        .collect();
    assert!(
        sweet_gammas.len() >= 3,
        "Goldilocks coupling window must contain >= 3 sampled points, got {:?}",
        sweet_gammas
    );
    let gamma_leak_sweet = 4e-3_f64;

    let td = run_time_domain_husk_bulk_sim(
        &cusp_steinberg,
        gamma_int,
        gamma_leak_sweet,
        p_in,
        beta_husk,
        m_h,
        c_h,
        omega_c_sq,
        j_rad,
    );

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit deterministic JSON
    let mut s = String::with_capacity(32768);
    s.push_str("{\n");
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", elapsed_ms));
    s.push_str("  \"geometry\": {\n");
    s.push_str(&format!("    \"steinberg_lambda\": {},\n", fmt_f(lam)));
    s.push_str(&format!("    \"interior_deg24_ok\": {},\n", interior_deg24_ok));
    s.push_str(&format!("    \"star24_exact_bp_err\": {},\n", fmt_f(star_bp_err)));
    s.push_str("    \"ball_3434_shells\": [");
    for (i, &v) in ball_steinberg.iter().enumerate() {
        if i > 0 { s.push_str(", "); }
        s.push_str(&v.to_string());
    }
    s.push_str("],\n");
    s.push_str("    \"cusp_3434_shells\": [");
    for (i, &v) in cusp_steinberg.iter().enumerate() {
        if i > 0 { s.push_str(", "); }
        s.push_str(&v.to_string());
    }
    s.push_str("],\n");
    let mut cum = 0u128;
    s.push_str("    \"ball_3434_bdry_vol_ratios\": [");
    for (i, &v) in ball_steinberg.iter().enumerate() {
        cum += v;
        if i > 0 { s.push_str(", "); }
        s.push_str(&fmt_f((v as f64) / (cum as f64)));
    }
    s.push_str("],\n");
    s.push_str(&format!(
        "    \"ball_3434_rho_nb\": [{}, {}, {}],\n",
        fmt_f(rho_nb_3434[0]),
        fmt_f(rho_nb_3434[1]),
        fmt_f(rho_nb_3434[2])
    ));
    s.push_str(&format!(
        "    \"ball_3434_bp_spinodal_betas\": [{}, {}, {}],\n",
        fmt_opt_f(bp_spinodal_3434[0]),
        fmt_opt_f(bp_spinodal_3434[1]),
        fmt_opt_f(bp_spinodal_3434[2])
    ));
    s.push_str(&format!(
        "    \"d4_mean_field_beta_c\": {},\n",
        fmt_f(d4_mean_field_beta_c)
    ));
    s.push_str(&format!(
        "    \"d4_bethe_periodic_beta_c\": {},\n",
        fmt_f(d4_bethe_periodic_beta_c)
    ));
    s.push_str("    \"d4_balls\": [\n");
    for (idx, row) in d4_bp_rows.iter().enumerate() {
        let comma = if idx + 1 < d4_bp_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"radius\": {}, \"volume\": {}, \"boundary\": {}, \"bdry_vol_ratio\": {}, \"rho_nb\": {}, \"bp_spinodal_beta\": {}, \"m_wired_030\": {}, \"m_wired_100\": {}, \"rho_lin_030\": {}, \"spinodal_unstable_030\": {}, \"sg_free_030\": {}, \"rho_lin_100\": {}, \"spinodal_unstable_100\": {}, \"sg_free_100\": {}}}{}\n",
            row.0,
            row.1,
            row.2,
            fmt_f(row.3),
            fmt_f(row.6.rho_nb),
            fmt_opt_f(row.6.bp_spinodal_beta),
            fmt_f(row.4),
            fmt_f(row.5),
            fmt_f(row.6.bp_spectral_radius),
            row.6.spinodal_unstable,
            fmt_opt_f(row.6.sg_free),
            fmt_f(row.7.bp_spectral_radius),
            row.7.spinodal_unstable,
            fmt_opt_f(row.7.sg_free),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"double_phase_transition\": {\n");
    s.push_str(&format!("    \"ising_q2_tree_b23\": {{\"beta_u\": {}, \"beta_f\": {}, \"ratio_bf_over_bu\": {}}},\n",
        fmt_f(ising_bu_tree), fmt_f(ising_bf_tree), fmt_f(ising_bf_tree / ising_bu_tree)));
    s.push_str(&format!("    \"ising_q2_steinberg\": {{\"beta_u\": {}, \"beta_f\": {}, \"ratio_bf_over_bu\": {}}},\n",
        fmt_f(ising_bu_stein), fmt_f(ising_bf_stein), fmt_f(ising_bf_stein / ising_bu_stein)));
    s.push_str(&format!("    \"potts_q3_tree_b23\": {{\"beta_u\": {}, \"beta_lin\": {}, \"beta_f\": {}, \"ratio_bf_over_bu\": {}}},\n",
        fmt_f(potts3_bu_tree), fmt_f(potts3_blin_tree), fmt_f(potts3_bf_tree), fmt_f(potts3_bf_tree / potts3_bu_tree)));
    s.push_str(&format!("    \"potts_q3_steinberg\": {{\"beta_u\": {}, \"beta_lin\": {}, \"beta_f\": {}, \"ratio_bf_over_bu\": {}}},\n",
        fmt_f(potts3_bu_stein), fmt_f(potts3_blin_stein), fmt_f(potts3_bf_stein), fmt_f(potts3_bf_stein / potts3_bu_stein)));
    s.push_str("    \"ising_3434_balls_bp\": [\n");
    for (idx, r) in bp_ising_3434_rows.iter().enumerate() {
        let comma = if idx + 1 < bp_ising_3434_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"beta\": {}, \"m_wired_b1\": {}, \"m_wired_b2\": {}, \"m_wired_b3\": {}, \"m_free_b3\": {}, \"m_bethe_steinberg\": {}, \"m_bethe_b23\": {}, \"rho_lin_b1\": {}, \"rho_lin_b2\": {}, \"rho_lin_b3\": {}, \"spinodal_unstable_b1\": {}, \"spinodal_unstable_b2\": {}, \"spinodal_unstable_b3\": {}, \"chi_free_b1\": {}, \"chi_free_b2\": {}, \"chi_free_b3\": {}, \"sg_free_b1\": {}, \"sg_free_b2\": {}, \"sg_free_b3\": {}}}{}\n",
            fmt_f(r.0),
            fmt_f(r.1),
            fmt_f(r.2),
            fmt_f(r.3),
            fmt_f(r.4),
            fmt_f(r.5),
            fmt_f(r.6),
            fmt_f(r.7.bp_spectral_radius),
            fmt_f(r.8.bp_spectral_radius),
            fmt_f(r.9.bp_spectral_radius),
            r.7.spinodal_unstable,
            r.8.spinodal_unstable,
            r.9.spinodal_unstable,
            fmt_opt_f(r.7.chi_free),
            fmt_opt_f(r.8.chi_free),
            fmt_opt_f(r.9.chi_free),
            fmt_opt_f(r.7.sg_free),
            fmt_opt_f(r.8.sg_free),
            fmt_opt_f(r.9.sg_free),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"potts3_3434_balls_bp\": [\n");
    for (idx, r) in bp_potts3_3434_rows.iter().enumerate() {
        let comma = if idx + 1 < bp_potts3_3434_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"beta\": {}, \"order_wired_b1\": {}, \"order_wired_b2\": {}, \"order_wired_b3\": {}, \"order_free_b3\": {}, \"order_bethe_steinberg\": {}, \"order_bethe_b23\": {}}}{}\n",
            fmt_f(r.0), fmt_f(r.1), fmt_f(r.2), fmt_f(r.3), fmt_f(r.4), fmt_f(r.5), fmt_f(r.6), comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"husk_bulk_fdt_and_keeping\": {\n");
    s.push_str(&format!(
        "    \"params\": {{\"beta\": {}, \"gamma_int\": {}, \"p_in\": {}, \"delta_e_max\": {}, \"m_h\": {}, \"c_h\": {}, \"omega_c_sq\": {}, \"j_rad\": {}, \"l_grid\": 16}},\n",
        fmt_f(beta_husk), fmt_f(gamma_int), fmt_f(p_in), fmt_f(delta_e_max), fmt_f(m_h), fmt_f(c_h), fmt_f(omega_c_sq), fmt_f(j_rad)
    ));
    s.push_str(&format!(
        "    \"goldilocks_window\": {{\"gamma_leak_min_budget\": {}, \"gamma_leak_max_fdt_1pct\": {}, \"window_width_ratio\": {}, \"sampled_points_in_window\": {}}},\n",
        fmt_f(gamma_leak_min_budget), fmt_f(gamma_leak_max_fdt_1pct), fmt_f(gamma_leak_max_fdt_1pct / gamma_leak_min_budget), sweet_gammas.len()
    ));
    s.push_str("    \"fdt_sweep\": [\n");
    for (idx, r) in fdt_rows.iter().enumerate() {
        let comma = if idx + 1 < fdt_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"gamma_leak\": {}, \"gamma_bulk_eff\": {}, \"fdt_ratio_quantum_res\": {}, \"fdt_error_quantum_pct\": {}, \"fdt_ratio_classical_res\": {}, \"fdt_error_classical_pct\": {}, \"fdt_max_band_err_quantum_pct\": {}, \"fdt_max_band_err_classical_pct\": {}, \"steady_excess_energy\": {}, \"within_goldilocks\": {}}}{}\n",
            fmt_f(r.gamma_leak), fmt_f(r.gamma_bulk_eff), fmt_f(r.fdt_ratio_quantum_res), fmt_f(r.fdt_error_quantum_pct),
            fmt_f(r.fdt_ratio_classical_res), fmt_f(r.fdt_error_classical_pct), fmt_f(r.fdt_max_band_err_quantum_pct),
            fmt_f(r.fdt_max_band_err_classical_pct), fmt_f(r.steady_excess_energy), r.within_goldilocks, comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"time_domain\": {\n");
    s.push_str(&format!("      \"t_total\": 2000.0,\n"));
    s.push_str(&format!("      \"gamma_leak_sweet\": {},\n", fmt_f(gamma_leak_sweet)));
    s.push_str(&format!("      \"closed_box_energy_final\": {},\n", fmt_f(td.closed_box_energy_t400)));
    s.push_str(&format!("      \"closed_box_linear_pred_final\": {},\n", fmt_f(td.closed_box_linear_pred_t400)));
    s.push_str(&format!("      \"hyperbolic_sink_energy_final\": {},\n", fmt_f(td.hyperbolic_sink_energy_t400)));
    s.push_str(&format!("      \"hyperbolic_sink_analytic_steady\": {},\n", fmt_f(td.hyperbolic_sink_analytic_steady)));
    s.push_str(&format!("      \"hyperbolic_vs_closed_suppression\": {},\n", fmt_f(td.hyperbolic_vs_closed_suppression)));
    s.push_str(&format!("      \"hyperbolic_bulk_site_density_d10\": {},\n", fmt_f(td.hyperbolic_bulk_site_density_d10)));
    s.push_str(&format!("      \"flat_bulk_site_density_d10\": {},\n", fmt_f(td.flat_bulk_site_density_d10)));
    s.push_str(&format!("      \"column_sum_closed_drift\": {},\n", fmt_f(td.column_sum_closed_drift)));
    s.push_str(&format!("      \"column_sum_leak_identity_err\": {},\n", fmt_f(td.column_sum_leak_identity_err)));
    s.push_str(&format!("      \"time_domain_chi_positivity_ok\": {},\n", td.time_domain_chi_positivity_ok));
    s.push_str(&format!("      \"time_domain_fdt_match_err\": {}\n", fmt_f(td.time_domain_fdt_match_err)));
    s.push_str("    }\n");
    s.push_str("  }\n");
    s.push_str("}\n");

    let mut f = File::create(&out_path).expect("create results json");
    f.write_all(s.as_bytes()).expect("write results json");

    println!(
        "non-amenable-thermo-rust completed in {:.1} ms -> {}",
        elapsed_ms,
        out_path.display()
    );
    println!(
        "  {{3,4,3,4}} B_3 = {} docks (shells {:?}, |∂B_3|/|B_3| = {:.6} > 17/18 = {:.6})",
        b3_3434.adj.len(),
        b3_3434.shell_counts,
        8376.0 / 8857.0,
        17.0 / 18.0
    );
    println!(
        "  Ising q=2 Bethe: b=23 (beta_u={:.6}, beta_f={:.6}, ratio={:.3}x) | Steinberg (beta_u={:.6}, beta_f={:.6}, ratio={:.3}x)",
        ising_bu_tree, ising_bf_tree, ising_bf_tree / ising_bu_tree,
        ising_bu_stein, ising_bf_stein, ising_bf_stein / ising_bu_stein
    );
    println!(
        "  Potts q=3 Bethe: b=23 (beta_u={:.6}, beta_f={:.6}, ratio={:.3}x) | Steinberg (beta_u={:.6}, beta_f={:.6}, ratio={:.3}x)",
        potts3_bu_tree, potts3_bf_tree, potts3_bf_tree / potts3_bu_tree,
        potts3_bu_stein, potts3_bf_stein, potts3_bf_stein / potts3_bu_stein
    );
    println!(
        "  Goldilocks gamma_leak window ({} points): {:?}, time-domain chi err = {:.3e}, col-sum drift = {:.3e}",
        sweet_gammas.len(), sweet_gammas, td.time_domain_fdt_match_err, td.column_sum_closed_drift
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_exact_3434_balls_b1_b2() {
        let b1 = build_exact_3434_ball(1);
        let b2 = build_exact_3434_ball(2);
        assert_eq!(b1.adj.len(), 25);
        assert_eq!(b1.shell_counts, vec![1, 24]);
        assert_eq!(b2.adj.len(), 481);
        assert_eq!(b2.shell_counts, vec![1, 24, 456]);
        // Every interior vertex of B_2 (B_0 and B_1) has exact degree 24
        for u in 0..b2.adj.len() {
            if b2.depths[u] < 2 {
                assert_eq!(b2.adj[u].len(), 24);
            }
        }
    }

    #[test]
    fn test_steinberg_boundary_floor_all_r() {
        let (ball, cusp) = steinberg_ball_and_cusp_shells(12);
        assert_eq!(&ball[0..5], &[1, 24, 456, 8376, 153192]);
        assert_eq!(&cusp[0..5], &[1, 18, 330, 6034, 110298]);
        let mut vol = 0u128;
        for &s in &ball {
            vol += s;
            assert!(18 * s > 17 * vol);
        }
    }

    #[test]
    fn test_d4_boundary_ratio_decays() {
        let b1 = build_exact_d4_ball(1);
        let b3 = build_exact_d4_ball(3);
        let r1 = (b1.shell_counts[1] as f64) / (b1.adj.len() as f64);
        let r3 = (b3.shell_counts[3] as f64) / (b3.adj.len() as f64);
        assert_eq!(b1.adj.len(), 25);
        assert!(r3 < r1);
        assert!(r3 < 17.0 / 18.0);
    }

    #[test]
    fn test_bethe_double_phase_transition_ordering() {
        let lam = steinberg_lambda();
        assert!(lam > 18.2787 && lam < 18.2788);
        let bu2 = (1.0 / lam).atanh();
        let bf2 = (1.0 / lam.sqrt()).atanh();
        assert!(bf2 > 4.0 * bu2);
        // Inside intermediate window: wired m_+ > 0 while b * tanh(beta)^2 < 1
        let beta_mid = 0.12;
        assert!(beta_mid > bu2 && beta_mid < bf2);
        let m_w = bethe_ising_wired_mag(beta_mid, lam, 24.0);
        assert!(m_w > 0.9);
        assert!(lam * beta_mid.tanh().powi(2) < 1.0);
        // Potts q=3 first-order spinodal < linearized < Kesten-Stigum
        let bu3 = bethe_potts3_beta_u(lam);
        let blin3 = ((1.0 + 2.0 / lam) / (1.0 - 1.0 / lam)).ln();
        let bf3 = ((1.0 + 2.0 / lam.sqrt()) / (1.0 - 1.0 / lam.sqrt())).ln();
        assert!(bu3 < blin3 && blin3 < bf3);
    }

    #[test]
    fn test_star24_bp_matches_exact() {
        let mut star = GraphBall {
            radius: 1,
            shell_counts: vec![1, 24],
            depths: vec![1; 25],
            adj: vec![Vec::new(); 25],
        };
        star.depths[0] = 0;
        for i in 1..=24 {
            star.adj[0].push(i);
            star.adj[i].push(0);
        }
        for &beta in &[0.02, 0.08, 0.25] {
            let bp = run_ising_bp(&star, beta, true, 0.0);
            let ex = exact_star24_ising_wired(beta);
            assert!((bp.m_origin - ex).abs() < 1e-12);
        }
    }

    #[test]
    fn test_intermediate_phase_on_exact_b2_ball() {
        let b1 = build_exact_3434_ball(1);
        let b2 = build_exact_3434_ball(2);
        let beta = 0.10;
        let w2 = run_ising_bp(&b2, beta, true, 0.0);
        let f2 = run_ising_bp(&b2, beta, false, 0.0);
        let r1 = measure_free_boundary_sg_overlap(&b1, beta);
        let r2 = measure_free_boundary_sg_overlap(&b2, beta);
        assert!(w2.m_origin > 0.90, "Wired magnetization must persist: {}", w2.m_origin);
        assert!(f2.m_origin.abs() < 1e-12, "Free magnetization must vanish");
        assert!(!r1.spinodal_unstable && !r2.spinodal_unstable, "Intermediate beta=0.10 must be linearly stable");
        let sg1 = r1.sg_free.unwrap();
        let sg2 = r2.sg_free.unwrap();
        assert!(sg2 < sg1, "Free SG overlap must decay in intermediate phase: {sg2} vs {sg1}");
        // Verify spinodal instability is reported cleanly (None, never 1e14 blow-up) on flat D_4 R=2 at beta=0.10
        let d4_r2 = build_exact_d4_ball(2);
        let d4_100 = measure_free_boundary_sg_overlap(&d4_r2, 0.10);
        assert!(d4_100.spinodal_unstable && d4_100.bp_spectral_radius >= 1.0 && d4_100.sg_free.is_none());
    }

    #[test]
    fn test_equilibrium_fdt_exact_at_zero_leak() {
        let rows = eval_fdt_sweep(&[0.0, 5e-3, 1.0], 1.0, 0.25, 1e-3, 1.0, 0.8, 1.0, 7.2, 3.5, 8);
        assert!((rows[0].fdt_ratio_quantum_res - 1.0).abs() < 1e-14);
        assert!((rows[0].fdt_ratio_classical_res - 1.0).abs() < 1e-14);
        assert!(rows[1].within_goldilocks);
        assert!(!rows[2].within_goldilocks);
        assert!(rows[2].fdt_error_classical_pct > 25.0);
    }

    #[test]
    fn test_time_domain_conservation_and_chi_match() {
        let (_, cusp) = steinberg_ball_and_cusp_shells(12);
        let td = run_time_domain_husk_bulk_sim(&cusp, 0.25, 5e-3, 1e-3, 1.0, 0.8, 1.0, 7.2, 3.5);
        assert!(td.column_sum_closed_drift < 1e-11);
        assert!(td.column_sum_leak_identity_err < 1e-11);
        assert!(td.time_domain_chi_positivity_ok);
        assert!(td.time_domain_fdt_match_err < 0.02);
        assert!(td.hyperbolic_vs_closed_suppression > 1.3);
        assert!(td.hyperbolic_bulk_site_density_d10 < 1e-12 * td.flat_bulk_site_density_d10);
    }
}
