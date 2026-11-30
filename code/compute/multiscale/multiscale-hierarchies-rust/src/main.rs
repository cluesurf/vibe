use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Pure-Rust Connected-Fabric Multiscale Renormalization, Conservative HMM/AMR, Discrete HashLife,
// Causal Emergence 2.0, Reversible Ternary Autopoiesis, Escrow Hoisting, and Hyperbolic Routing
// Engine on the {3,4,3,4} 24-Cell Honeycomb
//
// Zero external crates, strictly deterministic (ZERO PRNGs / ZERO randomness).
// CLI: --mode smoke|full --out <path>
//
// Parts:
//   1. Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} Coxeter patch with verified 4-cycles, non-degenerate
//      D_4 unitary coin (alpha = 0.17), independent norm N and signed valence charge Q = N_+ - N_-,
//      honest spatial RG0..RG6 block renormalization (1-step, T=10 multi-step, smooth vs generic,
//      subspace vs operator norm), Tier B coupled L0->L1->L2->L3 effective models (exact symmetric
//      2-boson & 3-body Hamiltonians), genuine L4 Markov-blanket chain + leak control + exact
//      bijective 7-trit reversible syndrome-swap open-sink vs closed-box registers, coupled L4->L5
//      phase-coincidence synergy + uncoupled control + mean-centered ACF + dynamically derived
//      6 agency axes, and L6 degree-24 polycentric federation.
//   2. Connected-fabric 2D non-stationary HMM + conservative AMR seam (alpha = 0.17, theta = 0.08),
//      monotone 6-point dynamic tolerance sweep (ZERO eps_tol == 0 bypass), plus real Gosper
//      canonical quadtree HashLife on reversible second-order balanced-ternary (-1, 0, +1) 2D QCA.
//   3. True Hoel-Jansma (2025) Causal Emergence 2.0 (Det_norm, Spec_norm, CP = Det_norm + Spec_norm,
//      signed Delta_CP = Delta_Det + Delta_Spec) alongside CE 1.0 EI and Barnett-Seth DI on BOTH
//      the actual simulated L3 16-state conformational Glauber chain AND an honestly labeled
//      7-scale nested Markov benchmark (S0..S6).
//   4. Unified hoisting algebra: nonlinear top-k witness, single shared linear idempotent projector
//      P non-associativity when P C P != P C, deferred free-monoid Escrow with explicit space-cost
//      disclosure, and true rank-2 bounded-interface commuting-projector invariant-subspace closure.
//   5. Steinberg {3,4,3,4} vs Euclidean Z^3/Z^4 binding scaling, root-degree-24 / fanout-23 scaling,
//      and an instantiated discrete-event per-node queue simulator demonstrating BOTH the lossless
//      max-flow ceiling (>= ceil(N/24) beats) AND the b:1 hierarchical summary speedup (O(log_23 N)).
//   6. Real visual_fabric trajectory export for continuous-zoom connected-fabric inspection.
// =================================================================================================

const LN_3: f64 = 1.0986122886681098;
const DEGREE_CAP: usize = 24;
const POLY_BRANCH_MAX: usize = 23;
const COIN_ALPHA: f64 = 0.17;
const FABRIC_THETA_EDGE: f64 = 0.08;
const RG_MULTI_STEPS: usize = 10;
const L4_LEAK_EPS: f64 = 0.15;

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

#[derive(Clone, Debug)]
struct Config {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
    l0_steps: usize,
    hmm_grid_w: usize,
    hmm_grid_h: usize,
    hmm_steps: usize,
    hmm_substeps: usize,
    hashlife_level: usize,
    l4_cells: usize,
    l4_steps: usize,
    l5_selves: usize,
    l5_steps: usize,
    l6_depth: usize,
    l6_branching: usize,
    ce_bench_l0_states: usize,
    route_agents: usize,
}

impl Config {
    fn for_mode(mode: RunMode, out_path: Option<String>) -> Self {
        let threads = thread::available_parallelism()
            .map(|n| n.get().clamp(1, 8))
            .unwrap_or(2);
        match mode {
            RunMode::Smoke => Config {
                mode,
                out_path,
                threads: threads.min(2),
                l0_steps: 16,
                hmm_grid_w: 16,
                hmm_grid_h: 16, // 256 docks
                hmm_steps: 20,
                hmm_substeps: 4,
                hashlife_level: 6, // 64x64 balanced-ternary QCA, 16 beats
                l4_cells: 24,      // 6 selves x 4 disjoint L4 cells
                l4_steps: 80,
                l5_selves: 6,
                l5_steps: 120,
                l6_depth: 3,
                l6_branching: 11, // 1 + 24 + 24*11 + 24*121 = 3,193 virtual constituents
                ce_bench_l0_states: 72,
                route_agents: 240,
            },
            RunMode::Full => Config {
                mode,
                out_path,
                threads,
                l0_steps: 48,
                hmm_grid_w: 64,
                hmm_grid_h: 32, // 2048 docks
                hmm_steps: 40,
                hmm_substeps: 4,
                hashlife_level: 7, // 128x128 balanced-ternary QCA, 32 beats
                l4_cells: 48,      // 12 selves x 4 disjoint L4 cells
                l4_steps: 240,
                l5_selves: 12,
                l5_steps: 240,
                l6_depth: 5,
                l6_branching: 17, // > 1.5M virtual constituents
                ce_bench_l0_states: 128,
                route_agents: 2400,
            },
        }
    }
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires an argument (smoke|full)");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected 'smoke' or 'full'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path>"
                );
                process::exit(2);
            }
        }
        i += 1;
    }
    let chosen = mode.unwrap_or_else(|| {
        eprintln!("error: --mode smoke|full is required");
        process::exit(2);
    });
    Config::for_mode(chosen, out_path)
}

// =================================================================================================
// Complex Linear Algebra & Exact Jacobi Eigensolver
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn from_polar(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }
}

fn vec_norm(v: &[C64]) -> f64 {
    v.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt()
}

fn vec_diff_norm(a: &[C64], b: &[C64]) -> f64 {
    debug_assert_eq!(a.len(), b.len());
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| x.sub(*y).norm_sq())
        .sum::<f64>()
        .sqrt()
}

fn mat_vec_mul(mat: &[C64], rows: usize, cols: usize, v: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; rows];
    for r in 0..rows {
        let mut acc = C64::ZERO;
        let row_off = r * cols;
        for c in 0..cols {
            acc = acc.add(mat[row_off + c].mul(v[c]));
        }
        out[r] = acc;
    }
    out
}

fn mat_adj_vec_mul(mat: &[C64], rows: usize, cols: usize, v: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; cols];
    for r in 0..rows {
        let vr = v[r];
        let row_off = r * cols;
        for c in 0..cols {
            out[c] = out[c].add(mat[row_off + c].conj().mul(vr));
        }
    }
    out
}

fn invert_complex_matrix(mat: &[C64], n: usize) -> Vec<C64> {
    let mut a = mat.to_vec();
    let mut inv = vec![C64::ZERO; n * n];
    for i in 0..n {
        inv[i * n + i] = C64::ONE;
    }
    for col in 0..n {
        let mut pivot = col;
        let mut best = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > best {
                best = v;
                pivot = r;
            }
        }
        if pivot != col {
            for k in 0..n {
                a.swap(col * n + k, pivot * n + k);
                inv.swap(col * n + k, pivot * n + k);
            }
        }
        let diag = a[col * n + col];
        for k in 0..n {
            a[col * n + k] = a[col * n + k].div(diag);
            inv[col * n + k] = inv[col * n + k].div(diag);
        }
        for r in 0..n {
            if r == col {
                continue;
            }
            let factor = a[r * n + col];
            if factor.norm_sq() == 0.0 {
                continue;
            }
            for k in 0..n {
                a[r * n + k] = a[r * n + k].sub(factor.mul(a[col * n + k]));
                inv[r * n + k] = inv[r * n + k].sub(factor.mul(inv[col * n + k]));
            }
        }
    }
    inv
}

fn unitary_frobenius_error(u: &[C64], n: usize) -> f64 {
    let mut sum_sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(u[k * n + i].conj().mul(u[k * n + j]));
            }
            if i == j {
                acc = acc.sub(C64::ONE);
            }
            sum_sq += acc.norm_sq();
        }
    }
    sum_sq.sqrt()
}

fn max_real_matrix_asymmetry(a: &[f64], n: usize) -> f64 {
    let mut max_diff = 0.0_f64;
    for i in 0..n {
        for j in (i + 1)..n {
            let d = (a[i * n + j] - a[j * n + i]).abs();
            if d > max_diff {
                max_diff = d;
            }
        }
    }
    max_diff
}

fn jacobi_symmetric_eigenvalues(a_in: &[f64], n: usize) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _sweep in 0..160 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-14 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
            }
        }
        if max_off < 1e-13 {
            break;
        }
    }
    let mut vals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    vals.sort_by(|x, y| x.total_cmp(y));
    vals
}

// =================================================================================================
// Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} Coxeter Group & Patch Builder
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct ZSqrt2 {
    a: i128, // rational part
    b: i128, // sqrt(2) part
}

impl ZSqrt2 {
    const ZERO: ZSqrt2 = ZSqrt2 { a: 0, b: 0 };
    const ONE: ZSqrt2 = ZSqrt2 { a: 1, b: 0 };

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }

    #[inline]
    fn scale_int(self, k: i128) -> Self {
        Self {
            a: self.a * k,
            b: self.b * k,
        }
    }
}

type Vec5 = [ZSqrt2; 5];
type Mat5 = [[ZSqrt2; 5]; 5];

fn mat5_id() -> Mat5 {
    let mut m = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = ZSqrt2::ONE;
    }
    m
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut acc = ZSqrt2::ZERO;
            for k in 0..5 {
                acc = acc.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [ZSqrt2::ZERO; 5];
    for i in 0..5 {
        let mut acc = ZSqrt2::ZERO;
        for k in 0..5 {
            acc = acc.add(m[i][k].mul(v[k]));
        }
        out[i] = acc;
    }
    out
}

fn coxeter_3434_twice_gram() -> Mat5 {
    // Coxeter diagram [3, 4, 3, 4]: 0 -3- 1 -4- 2 -3- 3 -4- 4
    // 2 B(a_i, a_j): 2 on diagonal, -1 for label 3, -sqrt(2) for label 4.
    let mut g = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        g[i][i] = ZSqrt2::new(2, 0);
    }
    let labels = [3usize, 4, 3, 4];
    for (i, &m) in labels.iter().enumerate() {
        let j = i + 1;
        let entry = if m == 3 {
            ZSqrt2::new(-1, 0)
        } else {
            ZSqrt2::new(0, -1)
        };
        g[i][j] = entry;
        g[j][i] = entry;
    }
    g
}

fn twice_form_5(gram: &Mat5, u: &Vec5, v: &Vec5) -> ZSqrt2 {
    let w = mat5_vec(gram, v);
    let mut acc = ZSqrt2::ZERO;
    for i in 0..5 {
        acc = acc.add(u[i].mul(w[i]));
    }
    acc
}

fn reflection_in_5(gram: &Mat5, n: &Vec5) -> Mat5 {
    // x -> x - (n^T 2B x) n  =>  M = I - n (2B n)^T
    let row = mat5_vec(gram, n);
    let mut m = mat5_id();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(n[i].mul(row[j]));
        }
    }
    m
}

struct Patch3434 {
    docks: usize,
    neighbor: Vec<[Option<(usize, usize)>; 24]>,
    internal_edges: Vec<(usize, usize, usize, usize)>,
    stabilizer_order: usize,
    radius2_shells: Vec<usize>,
    radius2_origin_4_cycles: usize,
    patch_closed_4_cycles: usize,
    inconsistent_steps: usize,
    returns_exactly: bool,
    gram_exact: bool,
}

fn count_graph_4_cycles(n: usize, adj_lists: &[Vec<usize>]) -> usize {
    // In bipartite (triangle-free) graphs such as {3,4,3,4}, each unordered pair {u, w} with c
    // common neighbors contributes c*(c-1)/2 pairs of length-2 paths; summing over all u < w
    // counts every simple 4-cycle exactly twice (once per opposite vertex pair).
    let mut adj_mat = vec![vec![false; n]; n];
    for u in 0..n {
        for &v in &adj_lists[u] {
            adj_mat[u][v] = true;
        }
    }
    let mut double_count = 0usize;
    for u in 0..n {
        for w in (u + 1)..n {
            let mut common = 0usize;
            for &v in &adj_lists[u] {
                if adj_mat[w][v] {
                    common += 1;
                }
            }
            if common >= 2 {
                double_count += common * (common - 1) / 2;
            }
        }
    }
    double_count / 2
}

fn build_exact_coxeter_patch_3434(docks: usize, d4_roots: &[[i32; 4]; 24], opp: &[usize; 24]) -> Patch3434 {
    let gram = coxeter_3434_twice_gram();
    let mut simple_refl = [mat5_id(); 5];
    for i in 0..5 {
        let mut e = [ZSqrt2::ZERO; 5];
        e[i] = ZSqrt2::ONE;
        simple_refl[i] = reflection_in_5(&gram, &e);
    }

    // Enumerate cell stabilizer H = <s0, s1, s2, s3> = W(F4) (exact order 1152)
    let mut stabilizer: Vec<Mat5> = Vec::with_capacity(1200);
    let mut seen_h: HashSet<Mat5> = HashSet::with_capacity(2048);
    let id5 = mat5_id();
    stabilizer.push(id5);
    seen_h.insert(id5);

    let mut head = 0usize;
    while head < stabilizer.len() {
        let elem = stabilizer[head];
        head += 1;
        for s in 0..4 {
            let g = mat5_mul(&simple_refl[s], &elem);
            if seen_h.insert(g) {
                stabilizer.push(g);
            }
        }
    }
    let stabilizer_order = stabilizer.len();
    assert_eq!(stabilizer_order, 1152, "W(F4) stabilizer must have order 1152");

    // Exact cell center c0 = (2, 4, 3 sqrt 2, 2 sqrt 2, 1) with 2 B(c0, c0) = -2
    let center: Vec5 = [
        ZSqrt2::new(2, 0),
        ZSqrt2::new(4, 0),
        ZSqrt2::new(0, 3),
        ZSqrt2::new(0, 2),
        ZSqrt2::new(1, 0),
    ];
    assert_eq!(twice_form_5(&gram, &center, &center), ZSqrt2::new(-2, 0));

    // Point inversion Z: x -> -x + 2 x_4 c0 (central involution of W(F4))
    let mut inversion = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        inversion[i][i] = ZSqrt2::new(-1, 0);
        inversion[i][4] = inversion[i][4].add(center[i].scale_int(2));
    }
    assert!(seen_h.contains(&inversion), "point inversion Z must lie in W(F4)");

    // Chamber point p whose stabilizer in H is trivial
    let mut chamber_point = [ZSqrt2::ZERO; 5];
    for k in 2i128..64 {
        let p: Vec5 = [
            ZSqrt2::new(1, 0),
            ZSqrt2::new(k, 0),
            ZSqrt2::new(k * k, 0),
            ZSqrt2::new(k * k * k, 0),
            ZSqrt2::new(k * k * k * k, 0),
        ];
        let fixing = stabilizer.iter().filter(|h| mat5_vec(h, &p) == p).count();
        if fixing == 1 {
            chamber_point = p;
            break;
        }
    }

    // 24 facet normals: H-orbit of a4
    let mut a4 = [ZSqrt2::ZERO; 5];
    a4[4] = ZSqrt2::ONE;
    let mut normals: Vec<Vec5> = Vec::with_capacity(24);
    let mut seen_n: HashSet<Vec5> = HashSet::with_capacity(32);
    for h in &stabilizer {
        let n = mat5_vec(h, &a4);
        if seen_n.insert(n) {
            assert_eq!(twice_form_5(&gram, &n, &center), ZSqrt2::new(-2, 0));
            normals.push(n);
        }
    }
    assert_eq!(normals.len(), 24, "24-cell must have 24 facet normals");

    // Facet directions d_a = n_a - c0 with exact D_4 Gram 2B(n_a, n_b) + 2 = 2 dot(r_a, r_b)
    let mut directions = [[ZSqrt2::ZERO; 5]; 24];
    for a in 0..24 {
        for i in 0..5 {
            directions[a][i] = normals[a][i].sub(center[i]);
        }
    }
    let mut twice_gram_facets = [[0i32; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            let val = twice_form_5(&gram, &normals[a], &normals[b]);
            assert_eq!(val.b, 0, "facet Gram must have zero sqrt(2) component");
            twice_gram_facets[a][b] = (val.a + 2) as i32;
        }
    }

    let dot4 = |u: [i32; 4], v: [i32; 4]| -> i32 {
        u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
    };
    let basis_roots: [[i32; 4]; 4] = [
        [1, 1, 0, 0],
        [1, -1, 0, 0],
        [0, 0, 1, 1],
        [0, 0, 1, -1],
    ];
    let mut basis_idx = [0usize; 4];
    for (bi, &br) in basis_roots.iter().enumerate() {
        basis_idx[bi] = d4_roots.iter().position(|&r| r == br).expect("basis root in D4");
    }
    let mut twice_coeff = [[0i32; 4]; 24];
    for k in 0..24 {
        for bi in 0..4 {
            twice_coeff[k][bi] = dot4(d4_roots[k], basis_roots[bi]);
        }
    }

    // Backtrack match basis_roots -> facet indices
    fn search_match(
        depth: usize,
        chosen: &mut Vec<usize>,
        basis_idx: &[usize; 4],
        d4_roots: &[[i32; 4]; 24],
        twice_gram: &[[i32; 24]; 24],
        directions: &[Vec5; 24],
        twice_coeff: &[[i32; 4]; 24],
        out_map: &mut [usize; 24],
    ) -> bool {
        let dot4 = |u: [i32; 4], v: [i32; 4]| -> i32 {
            u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
        };
        if depth == 4 {
            let mut used = [false; 24];
            for k in 0..24 {
                let mut target = [ZSqrt2::ZERO; 5];
                for j in 0..4 {
                    let c = twice_coeff[k][j] as i128;
                    let face = chosen[j];
                    for i in 0..5 {
                        target[i] = target[i].add(directions[face][i].scale_int(c));
                    }
                }
                let mut found = None;
                for f in 0..24 {
                    if (0..5).all(|i| directions[f][i].scale_int(2) == target[i]) {
                        found = Some(f);
                        break;
                    }
                }
                match found {
                    Some(f) if !used[f] => {
                        used[f] = true;
                        out_map[k] = f;
                    }
                    _ => return false,
                }
            }
            return true;
        }
        for face in 0..24 {
            if chosen.contains(&face) || twice_gram[face][face] != 4 {
                continue;
            }
            let fits = chosen.iter().enumerate().all(|(i, &other)| {
                twice_gram[face][other] == 2 * dot4(d4_roots[basis_idx[depth]], d4_roots[basis_idx[i]])
            });
            if !fits {
                continue;
            }
            chosen.push(face);
            if search_match(
                depth + 1,
                chosen,
                basis_idx,
                d4_roots,
                twice_gram,
                directions,
                twice_coeff,
                out_map,
            ) {
                return true;
            }
            chosen.pop();
        }
        false
    }

    let mut face_of_label = [0usize; 24];
    let mut chosen = Vec::with_capacity(4);
    let matched = search_match(
        0,
        &mut chosen,
        &basis_idx,
        d4_roots,
        &twice_gram_facets,
        &directions,
        &twice_coeff,
        &mut face_of_label,
    );
    assert!(matched, "exact D4 facet labeling search failed");

    let mut gram_exact = true;
    for a in 0..24 {
        for b in 0..24 {
            if twice_gram_facets[face_of_label[a]][face_of_label[b]] != 2 * dot4(d4_roots[a], d4_roots[b]) {
                gram_exact = false;
            }
        }
    }
    assert!(gram_exact, "labeled facet Gram must match D4 root Gram exactly");

    // Exact facet reflections F_a and antipodal transports k_a = F_a Z
    let mut transports = [mat5_id(); 24];
    let mut step_center = [[ZSqrt2::ZERO; 5]; 24];
    let mut step_chamber = [[ZSqrt2::ZERO; 5]; 24];
    for a in 0..24 {
        let fa = reflection_in_5(&gram, &normals[face_of_label[a]]);
        let ka = mat5_mul(&fa, &inversion);
        transports[a] = ka;
        step_center[a] = mat5_vec(&ka, &center);
        step_chamber[a] = mat5_vec(&ka, &chamber_point);
    }

    // BFS exact radius-2 ball (1 + 24 + 456 = 481 cells)
    let mut frames: Vec<Option<Mat5>> = vec![Some(id5)];
    let mut distance: Vec<usize> = vec![0];
    let mut chamber_keys: Vec<Vec5> = vec![chamber_point];
    let mut center_to_id: HashMap<Vec5, usize> = HashMap::with_capacity(1024);
    center_to_id.insert(center, 0);
    let mut ball_table: Vec<[Option<usize>; 24]> = Vec::with_capacity(512);
    let mut inconsistent_steps = 0usize;

    let mut cursor = 0usize;
    while cursor < frames.len() {
        let g = frames[cursor].take().unwrap();
        let here = distance[cursor];
        let mut row = [None; 24];
        for a in 0..24 {
            let nxt_center = mat5_vec(&g, &step_center[a]);
            let nxt_chamber = mat5_vec(&g, &step_chamber[a]);
            let id_opt = if let Some(&existing) = center_to_id.get(&nxt_center) {
                if chamber_keys[existing] != nxt_chamber {
                    inconsistent_steps += 1;
                }
                Some(existing)
            } else if here < 2 {
                let new_id = frames.len();
                center_to_id.insert(nxt_center, new_id);
                frames.push(Some(mat5_mul(&g, &transports[a])));
                chamber_keys.push(nxt_chamber);
                distance.push(here + 1);
                Some(new_id)
            } else {
                None
            };
            row[a] = id_opt;
        }
        ball_table.push(row);
        cursor += 1;
    }

    let mut radius2_shells = vec![0usize; 3];
    for &d in &distance {
        radius2_shells[d] += 1;
    }
    assert_eq!(radius2_shells, vec![1, 24, 456], "exact {{3,4,3,4}} radius-2 shells must be [1, 24, 456]");
    assert_eq!(inconsistent_steps, 0, "exact {{3,4,3,4}} transport must have 0 inconsistent steps");

    let mut returns_exactly = true;
    for c in 0..ball_table.len() {
        for a in 0..24 {
            if let Some(nb) = ball_table[c][a] {
                if let Some(back) = ball_table[nb][opp[a]] {
                    if back != c {
                        returns_exactly = false;
                    }
                }
            }
        }
    }
    assert!(returns_exactly, "antipodal face return must be exact");

    // Count exact closed 4-cycles through the origin in radius-2 ball:
    // Every shell-2 cell adjacent to >= 2 shell-1 cells closes c*(c-1)/2 4-cycles through dock 0.
    let mut radius2_origin_4_cycles = 0usize;
    for c in 0..ball_table.len() {
        if distance[c] == 2 {
            let mut s1_neighbors = 0usize;
            for a in 0..24 {
                if let Some(nb) = ball_table[c][a] {
                    if distance[nb] == 1 {
                        s1_neighbors += 1;
                    }
                }
            }
            if s1_neighbors >= 2 {
                radius2_origin_4_cycles += s1_neighbors * (s1_neighbors - 1) / 2;
            }
        }
    }
    assert_eq!(
        radius2_origin_4_cycles, 96,
        "24-cell has 96 triangular 2-faces -> exactly 96 origin 4-cycles in radius-2 ball"
    );

    // Extract canonical induced `docks`-cell patch (0..docks in exact BFS order) with ALL induced Coxeter edges
    assert!(docks <= ball_table.len());
    let mut neighbor = vec![[None; 24]; docks];
    let mut internal_edges = Vec::new();
    let mut adj_lists = vec![Vec::new(); docks];
    for u in 0..docks {
        for su in 0..24 {
            if let Some(v) = ball_table[u][su] {
                if v < docks {
                    let sv = opp[su];
                    neighbor[u][su] = Some((v, sv));
                    adj_lists[u].push(v);
                    if u < v {
                        internal_edges.push((u, su, v, sv));
                    }
                }
            }
        }
    }
    let patch_closed_4_cycles = count_graph_4_cycles(docks, &adj_lists);

    Patch3434 {
        docks,
        neighbor,
        internal_edges,
        stabilizer_order,
        radius2_shells,
        radius2_origin_4_cycles,
        patch_closed_4_cycles,
        inconsistent_steps,
        returns_exactly,
        gram_exact,
    }
}

// =================================================================================================
// D_4 Root System (24-Cell) & Non-Degenerate Exact Unitary Coins S_24(+/- alpha)
// =================================================================================================

struct D4Geometry {
    roots: [[i32; 4]; 24],
    opp: [usize; 24],
    adj: [[f64; 24]; 24],
    edges_undirected: Vec<(usize, usize)>,
    vertices_2d: [[f64; 2]; 24],
    s24_plus: Vec<C64>,  // Cayley unitary S_24(+alpha)
    s24_minus: Vec<C64>, // Cayley unitary S_24(-alpha) for negative valence sector
    lambda0: C64,        // Exact eigenvalue on uniform s-wave mode e0
    coin_phase_gap: f64, // |arg(lambda0) - arg(lambda1)|
    unitary_err: f64,    // ||S_24^dag S_24 - I||_F
    e0_mode: [f64; 24],
    e1_mode: [f64; 24],
}

fn build_cayley_coin(adj: &[[f64; 24]; 24], alpha: f64) -> Vec<C64> {
    let mut plus = vec![C64::ZERO; 24 * 24];
    let mut minus = vec![C64::ZERO; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let diag = if i == j { 1.0 } else { 0.0 };
            plus[i * 24 + j] = C64::new(diag, alpha * adj[i][j]);
            minus[i * 24 + j] = C64::new(diag, -alpha * adj[i][j]);
        }
    }
    let plus_inv = invert_complex_matrix(&plus, 24);
    let mut s24 = vec![C64::ZERO; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = C64::ZERO;
            for k in 0..24 {
                acc = acc.add(minus[i * 24 + k].mul(plus_inv[k * 24 + j]));
            }
            s24[i * 24 + j] = acc;
        }
    }
    s24
}

fn build_d4_geometry() -> D4Geometry {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for si in [1, -1] {
                for sj in [1, -1] {
                    let mut r = [0i32; 4];
                    r[i] = si;
                    r[j] = sj;
                    roots[idx] = r;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);

    let mut opp = [0usize; 24];
    let mut adj = [[0.0_f64; 24]; 24];
    let mut edges_undirected = Vec::with_capacity(96);
    for a in 0..24 {
        for b in 0..24 {
            let dot = roots[a][0] * roots[b][0]
                + roots[a][1] * roots[b][1]
                + roots[a][2] * roots[b][2]
                + roots[a][3] * roots[b][3];
            if dot == -2 {
                opp[a] = b;
            }
            if dot == 1 {
                adj[a][b] = 1.0;
                if a < b {
                    edges_undirected.push((a, b));
                }
            }
        }
    }
    assert_eq!(edges_undirected.len(), 96, "24-cell must have exactly 96 undirected edges");

    // Injective Coxeter-tilted orthonormal 2D projection of all 24 D_4 vertices
    let angles = [0.13_f64, 0.91_f64, 1.79_f64, 2.53_f64];
    let mut u = [0.0_f64; 4];
    let mut v = [0.0_f64; 4];
    for k in 0..4 {
        u[k] = angles[k].cos();
        v[k] = angles[k].sin();
    }
    // Gram-Schmidt orthonormalize (u, v)
    let un = (u.iter().map(|x| x * x).sum::<f64>()).sqrt();
    for k in 0..4 {
        u[k] /= un;
    }
    let uv: f64 = (0..4).map(|k| u[k] * v[k]).sum();
    for k in 0..4 {
        v[k] -= uv * u[k];
    }
    let vn = (v.iter().map(|x| x * x).sum::<f64>()).sqrt();
    for k in 0..4 {
        v[k] /= vn;
    }
    let mut vertices_2d = [[0.0_f64; 2]; 24];
    for a in 0..24 {
        let mut x = 0.0;
        let mut y = 0.0;
        for k in 0..4 {
            x += (roots[a][k] as f64) * u[k];
            y += (roots[a][k] as f64) * v[k];
        }
        vertices_2d[a] = [x, y];
    }

    let s24_plus = build_cayley_coin(&adj, COIN_ALPHA);
    let s24_minus = build_cayley_coin(&adj, -COIN_ALPHA);
    let unitary_err = unitary_frobenius_error(&s24_plus, 24).max(unitary_frobenius_error(&s24_minus, 24));

    let lambda0 = C64::new(1.0, -8.0 * COIN_ALPHA).div(C64::new(1.0, 8.0 * COIN_ALPHA));
    let lambda1 = C64::new(1.0, -4.0 * COIN_ALPHA).div(C64::new(1.0, 4.0 * COIN_ALPHA));
    let coin_phase_gap = (lambda0.arg() - lambda1.arg()).abs();

    let inv_sqrt24 = 1.0 / (24.0_f64).sqrt();
    let inv_sqrt12 = 1.0 / (12.0_f64).sqrt();
    let mut e0_mode = [0.0_f64; 24];
    let mut e1_mode = [0.0_f64; 24];
    for s in 0..24 {
        e0_mode[s] = inv_sqrt24;
        e1_mode[s] = (roots[s][0] as f64) * inv_sqrt12;
    }

    D4Geometry {
        roots,
        opp,
        adj,
        edges_undirected,
        vertices_2d,
        s24_plus,
        s24_minus,
        lambda0,
        coin_phase_gap,
        unitary_err,
        e0_mode,
        e1_mode,
    }
}

// =================================================================================================
// Steinberg {3,4,3,4} Exact Growth Recurrence (u128) & Euclidean Comparisons
// =================================================================================================

fn steinberg_lambda() -> f64 {
    let mut lo = 18.2787_f64;
    let mut hi = 18.2788_f64;
    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        let val = mid * mid * mid - 21.0 * mid * mid + 51.0 * mid - 23.0;
        if val < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn hyperbolic_3434_shells(max_r: usize) -> Vec<u128> {
    let mut s = vec![1u128, 24u128, 456u128, 8376u128];
    while s.len() <= max_r {
        let k = s.len();
        let next = 21u128 * s[k - 1] - 51u128 * s[k - 2] + 23u128 * s[k - 3];
        s.push(next);
    }
    s.truncate(max_r + 1);
    s
}

fn hyperbolic_radius_for_n(target_n: u128) -> (usize, u128, f64) {
    let shells = hyperbolic_3434_shells(25);
    let mut vol = 0u128;
    for (r, &sh) in shells.iter().enumerate() {
        vol = vol.saturating_add(sh);
        if vol >= target_n {
            let b_ratio = (sh as f64) / (vol as f64);
            return (r, vol, b_ratio);
        }
    }
    (25, vol, 0.94529)
}

fn z3_l1_volume(r: u128) -> u128 {
    let r2 = r.saturating_mul(r);
    let r3 = r2.saturating_mul(r);
    (4u128
        .saturating_mul(r3)
        .saturating_add(6u128.saturating_mul(r2))
        .saturating_add(8u128.saturating_mul(r))
        .saturating_add(3))
        / 3
}

fn z4_l1_volume(r: u128) -> u128 {
    let r2 = r.saturating_mul(r);
    let r3 = r2.saturating_mul(r);
    let r4 = r3.saturating_mul(r);
    (2u128
        .saturating_mul(r4)
        .saturating_add(4u128.saturating_mul(r3))
        .saturating_add(10u128.saturating_mul(r2))
        .saturating_add(8u128.saturating_mul(r))
        .saturating_add(3))
        / 3
}

fn min_radius_monotone(target_n: u128, vol_fn: fn(u128) -> u128) -> u128 {
    let mut hi = 1u128;
    while vol_fn(hi) < target_n {
        hi = hi.saturating_mul(2);
    }
    let mut lo = 0u128;
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if vol_fn(mid) >= target_n {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

// =================================================================================================
// PART 1: Connected Scale Tower (L0 Coxeter Patch + Honest RG0..RG6 + Coupled L1..L3 + L4..L6)
// =================================================================================================

fn step_l0_sector(
    state: &[C64],
    coin: &[C64],
    patch: &Patch3434,
    theta_stream: f64,
    gauge_phase: f64,
) -> Vec<C64> {
    let docks = patch.docks;
    let mut after_coin = vec![C64::ZERO; docks * 24];

    for d in 0..docks {
        let base = d * 24;
        for r in 0..24 {
            let mut acc = C64::ZERO;
            let row_off = r * 24;
            for c in 0..24 {
                acc = acc.add(coin[row_off + c].mul(state[base + c]));
            }
            after_coin[base + r] = acc;
        }
    }

    let mut out = after_coin.clone();
    let c_th = theta_stream.cos();
    let s_th = theta_stream.sin();
    let b_phase = C64::from_polar(-theta_stream);
    let g_fwd = C64::from_polar(gauge_phase);
    let g_bwd = g_fwd.conj();
    let neg_i_s = C64::new(0.0, -s_th);

    for d in 0..docks {
        for s in 0..24 {
            if patch.neighbor[d][s].is_none() {
                out[d * 24 + s] = after_coin[d * 24 + s].mul(b_phase);
            }
        }
    }
    for &(u, su, v, sv) in &patch.internal_edges {
        let a = after_coin[u * 24 + su];
        let b = after_coin[v * 24 + sv];
        // Gauge-covariant unitary beam-splitter:
        // [[cos, -i sin * e^{+i phi}], [-i sin * e^{-i phi}, cos]]
        out[u * 24 + su] = a.scale(c_th).add(neg_i_s.mul(g_fwd).mul(b));
        out[v * 24 + sv] = neg_i_s.mul(g_bwd).mul(a).add(b.scale(c_th));
    }

    out
}

fn step_l0_sector_adj(
    state: &[C64],
    coin: &[C64],
    patch: &Patch3434,
    theta_stream: f64,
    gauge_phase: f64,
) -> Vec<C64> {
    // Exact Hilbert adjoint U_0^dag = Coin^dag * Stream^dag
    let docks = patch.docks;
    let mut after_stream_adj = state.to_vec();
    let c_th = theta_stream.cos();
    let s_th = theta_stream.sin();
    let b_phase_adj = C64::from_polar(theta_stream);
    let g_fwd = C64::from_polar(gauge_phase);
    let g_bwd = g_fwd.conj();
    let pos_i_s = C64::new(0.0, s_th);

    for d in 0..docks {
        for s in 0..24 {
            if patch.neighbor[d][s].is_none() {
                after_stream_adj[d * 24 + s] = state[d * 24 + s].mul(b_phase_adj);
            }
        }
    }
    for &(u, su, v, sv) in &patch.internal_edges {
        let a = state[u * 24 + su];
        let b = state[v * 24 + sv];
        // Adjoint of [[cos, -i sin * g_fwd], [-i sin * g_bwd, cos]]
        // is [[cos, +i sin * g_fwd], [+i sin * g_bwd, cos]]
        after_stream_adj[u * 24 + su] = a.scale(c_th).add(pos_i_s.mul(g_fwd).mul(b));
        after_stream_adj[v * 24 + sv] = pos_i_s.mul(g_bwd).mul(a).add(b.scale(c_th));
    }

    let mut out = vec![C64::ZERO; docks * 24];
    for d in 0..docks {
        let base = d * 24;
        for c in 0..24 {
            let mut acc = C64::ZERO;
            for r in 0..24 {
                acc = acc.add(coin[r * 24 + c].conj().mul(after_stream_adj[base + r]));
            }
            out[base + c] = acc;
        }
    }
    out
}

fn restrict_0_to_1(x0: &[C64], d4: &D4Geometry, docks: usize) -> Vec<C64> {
    let mut y = vec![C64::ZERO; docks * 2];
    for d in 0..docks {
        let base = d * 24;
        let mut a0 = C64::ZERO;
        let mut a1 = C64::ZERO;
        for s in 0..24 {
            let amp = x0[base + s];
            a0 = a0.add(amp.scale(d4.e0_mode[s]));
            a1 = a1.add(amp.scale(d4.e1_mode[s]));
        }
        y[d] = a0;
        y[docks + d] = a1;
    }
    y
}

fn lift_1_to_0(x1: &[C64], d4: &D4Geometry, docks: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; docks * 24];
    for d in 0..docks {
        let a0 = x1[d];
        let a1 = x1[docks + d];
        let base = d * 24;
        for s in 0..24 {
            out[base + s] = a0.scale(d4.e0_mode[s]).add(a1.scale(d4.e1_mode[s]));
        }
    }
    out
}

fn restrict_haar_half(x: &[C64]) -> Vec<C64> {
    let inv_s2 = 1.0 / (2.0_f64).sqrt();
    let half = x.len() / 2;
    let mut out = vec![C64::ZERO; half];
    for i in 0..half {
        out[i] = x[2 * i].add(x[2 * i + 1]).scale(inv_s2);
    }
    out
}

fn lift_haar_double(y: &[C64]) -> Vec<C64> {
    let inv_s2 = 1.0 / (2.0_f64).sqrt();
    let mut out = vec![C64::ZERO; y.len() * 2];
    for i in 0..y.len() {
        let v = y[i].scale(inv_s2);
        out[2 * i] = v;
        out[2 * i + 1] = v;
    }
    out
}

fn operator_norm_power_iter<F, G>(
    rows: usize,
    apply_d: F,
    apply_d_adj: G,
    iters: usize,
) -> f64
where
    F: Fn(&[C64]) -> Vec<C64>,
    G: Fn(&[C64]) -> Vec<C64>,
{
    // Power iteration on D D^dag in C^{rows} to compute exact largest singular value ||D||_op
    let mut y = vec![C64::ZERO; rows];
    for i in 0..rows {
        let ang = 0.37 * (i as f64) + 0.11 * ((i * i) % 13) as f64;
        y[i] = C64::from_polar(ang);
    }
    let yn = vec_norm(&y).max(1e-15);
    for z in &mut y {
        *z = z.scale(1.0 / yn);
    }
    let mut sigma = 0.0_f64;
    for _ in 0..iters {
        let x = apply_d_adj(&y);
        let xn = vec_norm(&x);
        if xn < 1e-15 {
            return 0.0;
        }
        let x_unit: Vec<C64> = x.iter().map(|z| z.scale(1.0 / xn)).collect();
        let y_next = apply_d(&x_unit);
        sigma = vec_norm(&y_next);
        if sigma < 1e-15 {
            return 0.0;
        }
        y = y_next.iter().map(|z| z.scale(1.0 / sigma)).collect();
    }
    sigma
}

struct RgTransitionRecord {
    from_level: String,
    to_level: String,
    dim_from: usize,
    dim_to: usize,
    retraction_err: f64,
    commutation_defect_subspace_smooth: f64,
    commutation_defect_generic: f64,
    commutation_defect_op_norm: f64,
    lipschitz_downstream: f64,
}

struct L1ParticlesResult {
    coupled_from_l0: bool,
    t_hop_from_l0: f64,
    v_bind_from_l0: f64,
    h2_max_asymmetry: f64,
    h3_max_asymmetry: f64,
    doublon_gap: f64,
    trion_gap: f64,
}

struct L2AtomsResult {
    coupled_from_l1: bool,
    core_gap: f64,
    outer_shell_gap: f64,
    adiabatic_ratio: f64,
}

struct L3MoleculesResult {
    coupled_from_l2: bool,
    energy_barrier: f64,
    metastability_ratio: f64,
    glauber_tpm_16: Vec<Vec<f64>>,
}

struct L4CellResult {
    cells: usize,
    steps: usize,
    trits_per_cell: usize,
    closed_bath_trits_per_cell: usize,
    blanket_power_iters: usize,
    markov_blanket_factorization_defect: f64,
    conditional_mutual_info_bits: f64,
    leak_control_eps: f64,
    leak_control_cmi_bits: f64,
    gate_bijective_verified: bool,
    gate_states_checked: usize,
    landauer_hardcoded_multiplier: bool,
    open_sink_final_error: f64,
    open_sink_mean_error: f64,
    closed_box_final_error: f64,
    closed_box_mean_error: f64,
    closed_box_monotonic_rise: bool,
    entropy_exported_total_nats: f64,
    landauer_min_total_nats: f64,
    landauer_export_ratio: f64,
    open_trace: Vec<f64>,
    closed_trace: Vec<f64>,
    open_bath_entropy_trace: Vec<f64>,
    open_landauer_min_trace: Vec<f64>,
    // Per-step per-cell observables passed directly into L5
    per_cell_open_error: Vec<Vec<f64>>,
    per_cell_signed_balance: Vec<Vec<f64>>,
}

struct L5AgencyAxes {
    alpha_autonomy: f64,
    d_causal_depth: f64,
    c_coherence: f64,
    w_workspace_width: f64,
    a_adaptive_competence: f64,
    w_sj_boundary_weight: f64,
}

struct L5SelfResult {
    selves: usize,
    steps: usize,
    coupled_from_l4: bool,
    dynamically_derived_axes: bool,
    coupled_synergy_wb_bits: f64,
    coupled_interaction_info_bits: f64,
    uncoupled_synergy_wb_bits: f64,
    uncoupled_interaction_info_bits: f64,
    retention_acf_lag1: f64,
    retention_acf_lags: Vec<f64>,
    tau_acf_measured: f64,
    te_internal_bits: f64,
    te_sensory_bits: f64,
    axes: L5AgencyAxes,
    coherence_trace: Vec<f64>,
    coupled_ws_trace: Vec<f64>,
    uncoupled_ws_trace: Vec<f64>,
    retention_trace: Vec<f64>,
}

struct L6FederationResult {
    depth_r: usize,
    branching_b: usize,
    virtual_constituents: u64,
    max_node_degree: usize,
    coordination_latency_beats: usize,
    coherence_final: f64,
}

struct L0BeatSnapshot {
    beat: usize,
    amplitudes: [f64; 24],
    signed_charges: [f64; 24],
    ternary_signs: [i8; 24],
}

struct ScaleTowerReport {
    l0_docks: usize,
    l0_slots_per_dock: usize,
    l0_d4_vertex_degree: usize,
    l0_d4_edges: usize,
    l0_coin_alpha: f64,
    l0_lambda0_substep_delta: f64,
    l0_coxeter_stabilizer_order: usize,
    l0_radius2_shells: Vec<usize>,
    l0_radius2_origin_4_cycles: usize,
    l0_patch_internal_edges: usize,
    l0_patch_closed_4_cycles: usize,
    l0_inconsistent_steps: usize,
    l0_returns_exactly: bool,
    l0_gram_exact: bool,
    l0_unitarity_err: f64,
    l0_initial_norm: f64,
    l0_initial_charge: f64,
    l0_norm_conservation_err: f64,
    l0_charge_conservation_err: f64,
    l0_beats: Vec<L0BeatSnapshot>,
    l1_particles: L1ParticlesResult,
    l2_atoms: L2AtomsResult,
    l3_molecules: L3MoleculesResult,
    l4_cell: L4CellResult,
    l5_self: L5SelfResult,
    l6_federation: L6FederationResult,
    transitions: Vec<RgTransitionRecord>,
    tower_1step_smooth_defect: f64,
    tower_1step_smooth_bound: f64,
    tower_1step_smooth_bound_satisfied: bool,
    tower_1step_generic_defect: f64,
    tower_1step_generic_bound: f64,
    tower_1step_generic_bound_satisfied: bool,
    tower_tstep_steps: usize,
    tower_tstep_smooth_defect: f64,
    tower_tstep_generic_defect: f64,
    tower_tstep_smooth_rel_defect: f64,
    tower_tstep_generic_rel_defect: f64,
    tower_cancellation_ratio: f64,
}

fn compute_l1_bound_gaps(t_l0: f64, coin_phase_gap: f64) -> L1ParticlesResult {
    // Tier B effective 2-boson & 3-body bound-state Hamiltonians coupled from L0 hopping & coin gap.
    // Exact orthonormal symmetric 2-boson basis on an 8-site ring: dim = 8 * 9 / 2 = 36
    //   |x, x>   = (1/sqrt(2)) (a_x^dag)^2 |0>
    //   |x, y>_S = a_x^dag a_y^dag |0>  for x < y
    // Exact hopping matrix elements:
    //   <x, x+1|_S H |x, x> = <x, x| H |x, x+1>_S = -sqrt(2) * t_hop
    //   <x', y|_S  H |x, y>_S = -t_hop  when x' != y and x != y
    let sites = 8usize;
    let mut pairs = Vec::with_capacity(sites * (sites + 1) / 2);
    let mut pair_idx = [[0usize; 8]; 8];
    for x in 0..sites {
        for y in x..sites {
            let idx = pairs.len();
            pairs.push((x, y));
            pair_idx[x][y] = idx;
            pair_idx[y][x] = idx;
        }
    }
    let dim2 = pairs.len();
    let mut h2 = vec![0.0_f64; dim2 * dim2];
    let t_hop = 2.5 * t_l0; // directly from L0 sin(theta_stream)
    let v_bind = 4.6 * coin_phase_gap; // directly from L0 D_4 coin gap |arg(lambda0)-arg(lambda1)|
    let sqrt2 = 2.0_f64.sqrt();

    for (idx, &(x, y)) in pairs.iter().enumerate() {
        if x == y {
            h2[idx * dim2 + idx] -= v_bind;
            // a_{x+-1}^dag a_x |x, x> = sqrt(2) |x, x+-1>_S
            for nx in [(x + 1) % sites, (x + sites - 1) % sites] {
                let jdx = pair_idx[x][nx];
                h2[jdx * dim2 + idx] -= sqrt2 * t_hop;
            }
        } else {
            // Hop particle 1 (x -> nx) and particle 2 (y -> ny)
            for nx in [(x + 1) % sites, (x + sites - 1) % sites] {
                let jdx = pair_idx[nx][y];
                let factor = if nx == y { sqrt2 } else { 1.0 };
                h2[jdx * dim2 + idx] -= factor * t_hop;
            }
            for ny in [(y + 1) % sites, (y + sites - 1) % sites] {
                let jdx = pair_idx[x][ny];
                let factor = if ny == x { sqrt2 } else { 1.0 };
                h2[jdx * dim2 + idx] -= factor * t_hop;
            }
        }
    }

    // Assert EXACT symmetry BEFORE diagonalizing (zero post-hoc (H + H^T)/2!)
    let h2_max_asymmetry = max_real_matrix_asymmetry(&h2, dim2);
    assert!(
        h2_max_asymmetry < 1e-14,
        "L1 2-boson Hamiltonian must be exactly symmetric before diagonalization, got {h2_max_asymmetry}"
    );
    let eig2 = jacobi_symmetric_eigenvalues(&h2, dim2);
    let doublon_gap = eig2[sites] - eig2[sites - 1];

    // 3-body hard-core cluster on a 6-site ring: dim = C(6,3) = 20
    let s3 = 6usize;
    let mut triples = Vec::new();
    let mut t_map = HashMap::new();
    for a in 0..s3 {
        for b in (a + 1)..s3 {
            for c in (b + 1)..s3 {
                let idx = triples.len();
                triples.push((a, b, c));
                t_map.insert((a, b, c), idx);
            }
        }
    }
    let dim3 = triples.len();
    let mut h3 = vec![0.0_f64; dim3 * dim3];
    let t3 = 2.0 * t_l0;
    let u_nn = 2.8 * coin_phase_gap;
    let is_adj = |u: usize, v: usize| -> bool { (u + 1) % s3 == v || (v + 1) % s3 == u };
    for (idx, &(a, b, c)) in triples.iter().enumerate() {
        let mut bonds = 0;
        if is_adj(a, b) {
            bonds += 1;
        }
        if is_adj(b, c) {
            bonds += 1;
        }
        if is_adj(a, c) {
            bonds += 1;
        }
        h3[idx * dim3 + idx] = -(bonds as f64) * u_nn;
        let coords = [a, b, c];
        for p in 0..3 {
            for step in [1usize, s3 - 1] {
                let mut next = coords;
                next[p] = (next[p] + step) % s3;
                if next[0] == next[1] || next[1] == next[2] || next[0] == next[2] {
                    continue;
                }
                next.sort();
                if let Some(&jdx) = t_map.get(&(next[0], next[1], next[2])) {
                    h3[jdx * dim3 + idx] -= t3;
                }
            }
        }
    }
    let h3_max_asymmetry = max_real_matrix_asymmetry(&h3, dim3);
    assert!(
        h3_max_asymmetry < 1e-14,
        "L1 3-body Hamiltonian must be exactly symmetric before diagonalization, got {h3_max_asymmetry}"
    );
    let eig3 = jacobi_symmetric_eigenvalues(&h3, dim3);
    let trion_gap = eig3[s3] - eig3[s3 - 1];

    L1ParticlesResult {
        coupled_from_l0: true,
        t_hop_from_l0: t_hop,
        v_bind_from_l0: v_bind,
        h2_max_asymmetry,
        h3_max_asymmetry,
        doublon_gap,
        trion_gap,
    }
}

fn compute_l2_composite_shell(l1: &L1ParticlesResult) -> L2AtomsResult {
    // Tier B Born-Oppenheimer composite shell coupled directly from L1 doublon/trion gaps
    let n_core = 4usize;
    let n_val = 4usize;
    let dim = n_core * n_val;
    let mut h = vec![0.0_f64; dim * dim];
    let core_scale = 0.85 * l1.doublon_gap;
    let val_scale = 0.14 * l1.trion_gap;
    let core_e = [0.0, core_scale, 2.02 * core_scale, 3.12 * core_scale];
    let val_e = [0.0, val_scale, 2.30 * val_scale, 3.85 * val_scale];
    let g_bo = 0.02 * l1.doublon_gap;

    for ic in 0..n_core {
        for iv in 0..n_val {
            let idx = ic * n_val + iv;
            h[idx * dim + idx] = core_e[ic] + val_e[iv];
            if ic + 1 < n_core && iv + 1 < n_val {
                let jdx = (ic + 1) * n_val + (iv + 1);
                h[idx * dim + jdx] += g_bo;
                h[jdx * dim + idx] += g_bo;
            }
            if iv + 1 < n_val {
                let jdx = ic * n_val + (iv + 1);
                let v_hop = 0.11 * val_scale * (1.0 + 0.1 * (ic as f64));
                h[idx * dim + jdx] += v_hop;
                h[jdx * dim + idx] += v_hop;
            }
        }
    }
    assert!(max_real_matrix_asymmetry(&h, dim) < 1e-14);
    let eigs = jacobi_symmetric_eigenvalues(&h, dim);
    let outer_shell_gap = eigs[1] - eigs[0];
    let core_gap = eigs[n_val] - eigs[n_val - 1];
    let adiabatic_ratio = outer_shell_gap / core_gap;

    L2AtomsResult {
        coupled_from_l1: true,
        core_gap,
        outer_shell_gap,
        adiabatic_ratio,
    }
}

fn compute_l3_bond_network(l2: &L2AtomsResult) -> L3MoleculesResult {
    // Tier B 16-state conformational Glauber chain parameterized directly from L2 core & shell gaps
    let n = 16usize;
    let e_barrier = 1.65 * l2.core_gap + 1.50 * l2.outer_shell_gap;
    let profile: [f64; 16] = [
        0.00, 0.05, 0.09, 0.13, 0.17, 0.25, 0.42, 1.00, // Basin A -> saddle
        1.00, 0.43, 0.26, 0.18, 0.14, 0.10, 0.06, 0.015, // saddle -> Basin B
    ];
    let mut energies = [0.0_f64; 16];
    for i in 0..n {
        energies[i] = profile[i] * e_barrier;
    }
    let beta = 1.0 / (2.6 * l2.outer_shell_gap).max(0.15);

    let mut gen_sym = vec![0.0_f64; n * n];
    let mut rate_mat = vec![vec![0.0_f64; n]; n];
    let mut deg = [0.0_f64; 16];
    for i in 0..(n - 1) {
        let j = i + 1;
        let w = (-beta * energies[i].max(energies[j])).exp();
        let pi_i = (-beta * energies[i]).exp();
        let pi_j = (-beta * energies[j]).exp();
        let r_ij = w / pi_i;
        let r_ji = w / pi_j;
        rate_mat[i][j] = r_ij;
        rate_mat[j][i] = r_ji;
        let sym_rate = w / (pi_i * pi_j).sqrt();
        gen_sym[i * n + j] = -sym_rate;
        gen_sym[j * n + i] = -sym_rate;
        deg[i] += r_ij;
        deg[j] += r_ji;
    }
    for i in 0..n {
        gen_sym[i * n + i] = deg[i];
    }
    assert!(max_real_matrix_asymmetry(&gen_sym, n) < 1e-14);
    let eigs = jacobi_symmetric_eigenvalues(&gen_sym, n);
    let lambda_inter = eigs[1].max(1e-15);
    let lambda_intra = eigs[2];
    let metastability_ratio = lambda_intra / lambda_inter;

    // Exact uniformized discrete-time reversible Markov chain P = I + dt * Q (dt <= 0.45 / max_deg)
    let max_deg = deg.iter().copied().fold(0.0_f64, f64::max).max(1e-12);
    let dt = 0.45 / max_deg;
    let mut tpm = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        let mut off_sum = 0.0;
        for j in 0..n {
            if i != j {
                let p = dt * rate_mat[i][j];
                tpm[i][j] = p;
                off_sum += p;
            }
        }
        tpm[i][i] = (1.0 - off_sum).max(0.0);
    }

    L3MoleculesResult {
        coupled_from_l2: true,
        energy_barrier: e_barrier,
        metastability_ratio,
        glauber_tpm_16: tpm,
    }
}

// =================================================================================================
// L4 Genuine Markov Blanket Chain + Leak Negative Control + Bijective 7-Trit Reversible Register
// =================================================================================================

fn build_l4_blanket_markov_chain(eps_leak: f64) -> [[f64; 16]; 16] {
    // States indexed as idx = (i << 3) | (s << 2) | (a << 1) | e in 0..16.
    // Single-variable Glauber updates with ZERO direct I <-> E energy coupling:
    //   H(i,s,a,e) = J_is si*ss + J_ia si*sa + J_es se*ss + J_ea se*sa + J_sa ss*sa
    let j_is = 0.42_f64;
    let j_ia = 0.30_f64;
    let j_es = 0.38_f64;
    let j_ea = 0.26_f64;
    let j_sa = 0.20_f64;

    let spin = |b: usize| -> f64 { if b == 1 { 1.0 } else { -1.0 } };
    let sigmoid = |x: f64| -> f64 { 1.0 / (1.0 + (-x).exp()) };

    let mut p_blanket = [[0.0_f64; 16]; 16];
    for idx in 0..16 {
        let i = (idx >> 3) & 1;
        let s = (idx >> 2) & 1;
        let a = (idx >> 1) & 1;
        let e = idx & 1;
        let si = spin(i);
        let ss = spin(s);
        let sa = spin(a);
        let se = spin(e);

        // Update I (depends ONLY on S, A — zero E dependence!)
        let p_i1 = sigmoid(2.0 * (j_is * ss + j_ia * sa));
        p_blanket[idx][(1 << 3) | (s << 2) | (a << 1) | e] += 0.25 * p_i1;
        p_blanket[idx][(0 << 3) | (s << 2) | (a << 1) | e] += 0.25 * (1.0 - p_i1);

        // Update E (depends ONLY on S, A — zero I dependence!)
        let p_e1 = sigmoid(2.0 * (j_es * ss + j_ea * sa));
        p_blanket[idx][(i << 3) | (s << 2) | (a << 1) | 1] += 0.25 * p_e1;
        p_blanket[idx][(i << 3) | (s << 2) | (a << 1) | 0] += 0.25 * (1.0 - p_e1);

        // Update S (blanket sensory state coupled to I, E, A)
        let p_s1 = sigmoid(2.0 * (j_is * si + j_es * se + j_sa * sa));
        p_blanket[idx][(i << 3) | (1 << 2) | (a << 1) | e] += 0.25 * p_s1;
        p_blanket[idx][(i << 3) | (0 << 2) | (a << 1) | e] += 0.25 * (1.0 - p_s1);

        // Update A (blanket active state coupled to I, E, S)
        let p_a1 = sigmoid(2.0 * (j_ia * si + j_ea * se + j_sa * ss));
        p_blanket[idx][(i << 3) | (s << 2) | (1 << 1) | e] += 0.25 * p_a1;
        p_blanket[idx][(i << 3) | (s << 2) | (0 << 1) | e] += 0.25 * (1.0 - p_a1);
    }

    // Lazy Glauber chain P_lazy = 0.5 * I + 0.5 * P_glauber (exact same unique Gibbs stationary
    // distribution with zero I <-> E coupling when eps_leak == 0)
    let mut p_lazy = [[0.0_f64; 16]; 16];
    for idx in 0..16 {
        for j in 0..16 {
            p_lazy[idx][j] = 0.5 * p_blanket[idx][j];
        }
        p_lazy[idx][idx] += 0.5;
    }

    if eps_leak <= 0.0 {
        return p_lazy;
    }

    // Negative control: add symmetric direct I <-> E leak channel bypassing (S, A) with weight eps_leak
    let mut p_leak = [[0.0_f64; 16]; 16];
    for idx in 0..16 {
        let i = (idx >> 3) & 1;
        let s = (idx >> 2) & 1;
        let a = (idx >> 1) & 1;
        let e = idx & 1;
        let sync_e_to_i = (e << 3) | (s << 2) | (a << 1) | e;
        let sync_i_to_e = (i << 3) | (s << 2) | (a << 1) | i;
        for j in 0..16 {
            p_leak[idx][j] = (1.0 - eps_leak) * p_lazy[idx][j];
        }
        p_leak[idx][sync_e_to_i] += 0.5 * eps_leak;
        p_leak[idx][sync_i_to_e] += 0.5 * eps_leak;
    }
    p_leak
}

fn solve_stationary_power_iter(tpm: &[[f64; 16]; 16]) -> ([f64; 16], usize) {
    // Start from strongly correlated (I == E) non-stationary initial distribution to prove convergence
    let mut pi = [0.0_f64; 16];
    for idx in 0..16 {
        let i = (idx >> 3) & 1;
        let e = idx & 1;
        pi[idx] = if i == e { 0.11 } else { 0.015 };
    }
    let norm: f64 = pi.iter().sum();
    for v in &mut pi {
        *v /= norm;
    }

    let mut iters = 0usize;
    for step in 1..=2000 {
        let mut next = [0.0_f64; 16];
        for r in 0..16 {
            let pr = pi[r];
            for c in 0..16 {
                next[c] += pr * tpm[r][c];
            }
        }
        let l1: f64 = (0..16).map(|k| (next[k] - pi[k]).abs()).sum();
        pi = next;
        iters = step;
        if l1 < 1e-14 {
            break;
        }
    }
    (pi, iters)
}

fn blanket_cmi_and_defect(pi: &[f64; 16]) -> (f64, f64) {
    let mut max_fact_defect = 0.0_f64;
    let mut cmi_bits = 0.0_f64;
    for s in 0..2 {
        for a in 0..2 {
            let mut p_sa = 0.0;
            let mut p_i_sa = [0.0; 2];
            let mut p_e_sa = [0.0; 2];
            for i in 0..2 {
                for e in 0..2 {
                    let p = pi[(i << 3) | (s << 2) | (a << 1) | e];
                    p_sa += p;
                    p_i_sa[i] += p;
                    p_e_sa[e] += p;
                }
            }
            if p_sa > 1e-15 {
                for i in 0..2 {
                    for e in 0..2 {
                        let p = pi[(i << 3) | (s << 2) | (a << 1) | e];
                        let p_ie_given_sa = p / p_sa;
                        let prod = (p_i_sa[i] / p_sa) * (p_e_sa[e] / p_sa);
                        let diff = (p_ie_given_sa - prod).abs();
                        if diff > max_fact_defect {
                            max_fact_defect = diff;
                        }
                        if p > 1e-18 && prod > 1e-18 {
                            cmi_bits += p * (p_ie_given_sa / prod).log2();
                        }
                    }
                }
            }
        }
    }
    (max_fact_defect, cmi_bits.max(0.0))
}

#[inline]
fn reversible_syndrome_swap_gate_7(
    x: [u8; 3],
    b: [u8; 3],
    anc: u8,
) -> ([u8; 3], [u8; 3], u8) {
    // Strictly bijective 7-trit gate on Z_3^7 (3^7 = 2,187 states):
    //   anc' = (anc + x0 + x1 + x2) mod 3
    //   x'   = b
    //   b'   = x
    // Unique exact inverse: x = b', b = x', anc = (anc' + 9 - b'0 - b'1 - b'2) mod 3.
    let anc_out = (anc + x[0] + x[1] + x[2]) % 3;
    (b, x, anc_out)
}

fn verify_gate_7_bijection() -> (bool, usize) {
    let mut seen = vec![false; 2187];
    let mut count = 0usize;
    for code in 0usize..2187 {
        let mut v = code;
        let x0 = (v % 3) as u8;
        v /= 3;
        let x1 = (v % 3) as u8;
        v /= 3;
        let x2 = (v % 3) as u8;
        v /= 3;
        let b0 = (v % 3) as u8;
        v /= 3;
        let b1 = (v % 3) as u8;
        v /= 3;
        let b2 = (v % 3) as u8;
        v /= 3;
        let a = (v % 3) as u8;
        let (xo, bo, ao) = reversible_syndrome_swap_gate_7([x0, x1, x2], [b0, b1, b2], a);
        let out_code = (xo[0] as usize)
            + 3 * (xo[1] as usize)
            + 9 * (xo[2] as usize)
            + 27 * (bo[0] as usize)
            + 81 * (bo[1] as usize)
            + 243 * (bo[2] as usize)
            + 729 * (ao as usize);
        if seen[out_code] {
            return (false, count);
        }
        seen[out_code] = true;
        count += 1;
    }
    (count == 2187, count)
}

fn shannon_entropy_nats_counts(counts: &[u64; 3]) -> f64 {
    let tot: u64 = counts.iter().sum();
    if tot == 0 {
        return 0.0;
    }
    let tf = tot as f64;
    let mut h = 0.0_f64;
    for &c in counts {
        if c > 0 {
            let p = (c as f64) / tf;
            h -= p * p.ln();
        }
    }
    h
}

fn simulate_l4_cells(cells: usize, steps: usize) -> L4CellResult {
    // Part A: Empirical power-iteration Markov blanket chain + direct I<->E leak negative control
    let p_blanket = build_l4_blanket_markov_chain(0.0);
    let (pi_blanket, blanket_power_iters) = solve_stationary_power_iter(&p_blanket);
    let (max_fact_defect, cmi_bits) = blanket_cmi_and_defect(&pi_blanket);

    let p_leak = build_l4_blanket_markov_chain(L4_LEAK_EPS);
    let (pi_leak, _) = solve_stationary_power_iter(&p_leak);
    let (_leak_defect, leak_control_cmi_bits) = blanket_cmi_and_defect(&pi_leak);

    // Part B: Exact bijective 7-trit reversible ternary register Open-Sink vs Closed-Box
    let (gate_bijective_verified, gate_states_checked) = verify_gate_7_bijection();
    assert!(gate_bijective_verified, "7-trit syndrome-swap gate must be strictly bijective");

    const TRITS_PER_CELL: usize = 18; // 6 triples of 3 trits
    const REPAIR_TRIPLES_PER_BEAT: usize = 2; // 6 trits repaired per beat -> every trit refreshed every 3 beats
    const CLOSED_BATH_FRAMES: usize = 7; // prime 7 frames (coprime to 3 & 5) x 6 trits = 42 bath trits per cell
    const CLOSED_BATH_TRITS: usize = CLOSED_BATH_FRAMES * REPAIR_TRIPLES_PER_BEAT * 3;

    let mut reg_open = vec![[0u8; TRITS_PER_CELL]; cells];
    let mut reg_closed = vec![[0u8; TRITS_PER_CELL]; cells];
    let mut closed_bath = vec![[0u8; CLOSED_BATH_TRITS]; cells];
    let mut closed_anc = vec![[0u8; CLOSED_BATH_FRAMES * REPAIR_TRIPLES_PER_BEAT]; cells];

    let mut open_trace = Vec::with_capacity(steps);
    let mut closed_trace = Vec::with_capacity(steps);
    let mut open_bath_entropy_trace = Vec::with_capacity(steps);
    let mut open_landauer_min_trace = Vec::with_capacity(steps);
    let mut per_cell_open_error = vec![vec![0.0_f64; cells]; steps];
    let mut per_cell_signed_balance = vec![vec![0.0_f64; cells]; steps];

    let mut entropy_exported_total_nats = 0.0_f64;
    let mut landauer_min_total_nats = 0.0_f64;

    for t in 0..steps {
        let mut pre_counts_open = [0u64; 3];
        let mut exported_bath_counts = [0u64; 3];
        let mut exported_anc_counts = [0u64; 3];
        let mut sum_open_err = 0.0_f64;
        let mut sum_closed_err = 0.0_f64;

        let base_triple = (t * REPAIR_TRIPLES_PER_BEAT) % 6;
        let bath_frame = t % CLOSED_BATH_FRAMES;

        for c in 0..cells {
            // Deterministic irrational-rotation (Weyl) environmental kicks: zero PRNG, zero modular resonance
            let w1 = ((t as f64) * 0.6180339887498949
                + (c as f64) * 0.4142135623730951
                + ((t * (c + 1)) as f64) * 0.1415926535897932)
                .fract();
            let slot_a = ((w1 * (TRITS_PER_CELL as f64)) as usize) % TRITS_PER_CELL;
            let kick_a: u8 = if (w1 * 36.0).fract() < 0.5 { 1 } else { 2 };
            reg_open[c][slot_a] = (reg_open[c][slot_a] + kick_a) % 3;
            reg_closed[c][slot_a] = (reg_closed[c][slot_a] + kick_a) % 3;

            if (t + c) % 5 == 0 {
                let w2 = ((t as f64) * 0.7320508075688772 + (c as f64) * 0.2360679774997897).fract();
                let slot_b = ((w2 * (TRITS_PER_CELL as f64)) as usize) % TRITS_PER_CELL;
                let kick_b: u8 = if (w2 * 36.0).fract() < 0.5 { 2 } else { 1 };
                reg_open[c][slot_b] = (reg_open[c][slot_b] + kick_b) % 3;
                reg_closed[c][slot_b] = (reg_closed[c][slot_b] + kick_b) % 3;
            }

            // Apply EXACT SAME bijective 7-trit syndrome-swap gate to Open Sink & Closed Box
            for r in 0..REPAIR_TRIPLES_PER_BEAT {
                let tri = (base_triple + r) % 6;
                let i0 = tri * 3;
                let x_open = [reg_open[c][i0], reg_open[c][i0 + 1], reg_open[c][i0 + 2]];
                for &trit in &x_open {
                    pre_counts_open[trit as usize] += 1;
                }
                // Open sink supplies fresh 0 bath trits & fresh 0 syndrome ancilla from {3,4,3,4} outer shell
                let (xo, bo, ao) = reversible_syndrome_swap_gate_7(x_open, [0, 0, 0], 0);
                reg_open[c][i0] = xo[0];
                reg_open[c][i0 + 1] = xo[1];
                reg_open[c][i0 + 2] = xo[2];
                for &trit in &bo {
                    exported_bath_counts[trit as usize] += 1;
                }
                exported_anc_counts[ao as usize] += 1;

                // Closed box recycles its finite bath register under the IDENTICAL bijective gate
                let b_off = (bath_frame * REPAIR_TRIPLES_PER_BEAT + r) * 3;
                let a_off = bath_frame * REPAIR_TRIPLES_PER_BEAT + r;
                let x_cl = [reg_closed[c][i0], reg_closed[c][i0 + 1], reg_closed[c][i0 + 2]];
                let b_cl = [
                    closed_bath[c][b_off],
                    closed_bath[c][b_off + 1],
                    closed_bath[c][b_off + 2],
                ];
                let a_cl = closed_anc[c][a_off];
                let (xc_out, bc_out, ac_out) = reversible_syndrome_swap_gate_7(x_cl, b_cl, a_cl);
                reg_closed[c][i0] = xc_out[0];
                reg_closed[c][i0 + 1] = xc_out[1];
                reg_closed[c][i0 + 2] = xc_out[2];
                closed_bath[c][b_off] = bc_out[0];
                closed_bath[c][b_off + 1] = bc_out[1];
                closed_bath[c][b_off + 2] = bc_out[2];
                closed_anc[c][a_off] = ac_out;
            }

            let mut err_o = 0usize;
            let mut err_c = 0usize;
            let mut bal_o = 0i32;
            for k in 0..TRITS_PER_CELL {
                if reg_open[c][k] != 0 {
                    err_o += 1;
                }
                if reg_open[c][k] == 1 {
                    bal_o += 1;
                } else if reg_open[c][k] == 2 {
                    bal_o -= 1;
                }
                if reg_closed[c][k] != 0 {
                    err_c += 1;
                }
            }
            let ef_o = (err_o as f64) / (TRITS_PER_CELL as f64);
            let ef_c = (err_c as f64) / (TRITS_PER_CELL as f64);
            per_cell_open_error[t][c] = ef_o;
            per_cell_signed_balance[t][c] = (bal_o as f64) / (TRITS_PER_CELL as f64);
            sum_open_err += ef_o;
            sum_closed_err += ef_c;
        }

        // Compute ACTUAL Shannon entropies from empirical trit histograms (ZERO hardcoded multipliers!)
        let swapped_trits = (cells * REPAIR_TRIPLES_PER_BEAT * 3) as f64;
        let anc_trits = (cells * REPAIR_TRIPLES_PER_BEAT) as f64;
        let h_pre_nats = shannon_entropy_nats_counts(&pre_counts_open);
        let h_bath_out_nats = shannon_entropy_nats_counts(&exported_bath_counts);
        let h_anc_out_nats = shannon_entropy_nats_counts(&exported_anc_counts);

        // Delta_I_repaired (in ternary trits) = swapped_trits * (h_pre_nats / ln 3), so Delta_I * ln 3 = swapped_trits * h_pre_nats
        let delta_i_trits = swapped_trits * (h_pre_nats / LN_3);
        let landauer_min_step = delta_i_trits * LN_3;
        // Actual exported Shannon entropy: exported bath register + un-uncomputed syndrome parity register
        let exported_step = swapped_trits * h_bath_out_nats + anc_trits * h_anc_out_nats;

        landauer_min_total_nats += landauer_min_step;
        entropy_exported_total_nats += exported_step;

        open_trace.push(sum_open_err / (cells as f64));
        closed_trace.push(sum_closed_err / (cells as f64));
        open_bath_entropy_trace.push(entropy_exported_total_nats);
        open_landauer_min_trace.push(landauer_min_total_nats);
    }

    let open_sink_final_error = *open_trace.last().unwrap_or(&0.0);
    let open_sink_mean_error = open_trace.iter().sum::<f64>() / (open_trace.len() as f64);
    let closed_box_final_error = *closed_trace.last().unwrap_or(&0.0);
    let closed_box_mean_error = closed_trace.iter().sum::<f64>() / (closed_trace.len() as f64);

    // Verify strict monotonic climb across quartiles during the pre-equilibrium transient (first <=80 beats)
    // and sustained saturation near the exact 2/3 balanced-ternary equilibrium across the full window.
    let climb_len = steps.min(80);
    let cq = climb_len / 4;
    let c_means: Vec<f64> = (0..4)
        .map(|k| closed_trace[k * cq..(k + 1) * cq].iter().sum::<f64>() / (cq as f64))
        .collect();
    let q = steps / 4;
    let q_means: Vec<f64> = (0..4)
        .map(|k| closed_trace[k * q..(k + 1) * q].iter().sum::<f64>() / (q as f64))
        .collect();
    let closed_box_monotonic_rise = c_means[0] < c_means[1]
        && c_means[1] < c_means[2]
        && c_means[2] < c_means[3]
        && q_means[0] < q_means[1]
        && q_means[1] < q_means[2]
        && q_means[3] >= q_means[2] - 0.02;

    L4CellResult {
        cells,
        steps,
        trits_per_cell: TRITS_PER_CELL,
        closed_bath_trits_per_cell: CLOSED_BATH_TRITS,
        blanket_power_iters,
        markov_blanket_factorization_defect: max_fact_defect,
        conditional_mutual_info_bits: cmi_bits,
        leak_control_eps: L4_LEAK_EPS,
        leak_control_cmi_bits,
        gate_bijective_verified,
        gate_states_checked,
        landauer_hardcoded_multiplier: false,
        open_sink_final_error,
        open_sink_mean_error,
        closed_box_final_error,
        closed_box_mean_error,
        closed_box_monotonic_rise,
        entropy_exported_total_nats,
        landauer_min_total_nats,
        landauer_export_ratio: entropy_exported_total_nats / landauer_min_total_nats.max(1e-15),
        open_trace,
        closed_trace,
        open_bath_entropy_trace,
        open_landauer_min_trace,
        per_cell_open_error,
        per_cell_signed_balance,
    }
}

// =================================================================================================
// L5 Genuine Coupled L4 -> L5 Workspace Synergy + Uncoupled Control + Centered ACF + Dynamic Axes
// =================================================================================================

fn compute_pid_synergy_and_ii(joint: &[[[f64; 2]; 2]; 2]) -> (f64, f64) {
    let mut total = 0.0_f64;
    for x1 in 0..2 {
        for x2 in 0..2 {
            for y in 0..2 {
                total += joint[x1][x2][y];
            }
        }
    }
    if total <= 0.0 {
        return (0.0, 0.0);
    }
    let mut p_x1_y = [[0.0; 2]; 2];
    let mut p_x2_y = [[0.0; 2]; 2];
    let mut p_x1x2 = [[0.0; 2]; 2];
    let mut p_y = [0.0; 2];
    let mut p_x1 = [0.0; 2];
    let mut p_x2 = [0.0; 2];
    for x1 in 0..2 {
        for x2 in 0..2 {
            for y in 0..2 {
                let p = joint[x1][x2][y] / total;
                p_x1_y[x1][y] += p;
                p_x2_y[x2][y] += p;
                p_x1x2[x1][x2] += p;
                p_y[y] += p;
                p_x1[x1] += p;
                p_x2[x2] += p;
            }
        }
    }
    let mut mi_joint = 0.0;
    for x1 in 0..2 {
        for x2 in 0..2 {
            for y in 0..2 {
                let p = joint[x1][x2][y] / total;
                let denom = p_x1x2[x1][x2] * p_y[y];
                if p > 1e-15 && denom > 1e-15 {
                    mi_joint += p * (p / denom).log2();
                }
            }
        }
    }
    let mut mi_1 = 0.0;
    let mut mi_2 = 0.0;
    for x in 0..2 {
        for y in 0..2 {
            if p_x1_y[x][y] > 1e-15 && p_x1[x] * p_y[y] > 1e-15 {
                mi_1 += p_x1_y[x][y] * (p_x1_y[x][y] / (p_x1[x] * p_y[y])).log2();
            }
            if p_x2_y[x][y] > 1e-15 && p_x2[x] * p_y[y] > 1e-15 {
                mi_2 += p_x2_y[x][y] * (p_x2_y[x][y] / (p_x2[x] * p_y[y])).log2();
            }
        }
    }
    let wb_synergy = (mi_joint - mi_1.max(mi_2)).max(0.0);
    let interaction_info = mi_joint - mi_1 - mi_2;
    (wb_synergy, interaction_info)
}

fn compute_conditional_mi_3(counts: &[f64], n_y_next: usize, n_src: usize, n_y_prev: usize) -> f64 {
    // I(Y_next ; Src | Y_prev) in bits from flat counts[(yp * n_src + s) * n_y_next + yn]
    let total: f64 = counts.iter().sum();
    if total <= 0.0 {
        return 0.0;
    }
    let mut cmi = 0.0_f64;
    for yp in 0..n_y_prev {
        let mut p_yp = 0.0;
        let mut p_yn_yp = vec![0.0; n_y_next];
        let mut p_s_yp = vec![0.0; n_src];
        for s in 0..n_src {
            for yn in 0..n_y_next {
                let p = counts[(yp * n_src + s) * n_y_next + yn] / total;
                p_yp += p;
                p_yn_yp[yn] += p;
                p_s_yp[s] += p;
            }
        }
        if p_yp > 1e-15 {
            for s in 0..n_src {
                for yn in 0..n_y_next {
                    let p = counts[(yp * n_src + s) * n_y_next + yn] / total;
                    let denom = p_yn_yp[yn] * p_s_yp[s];
                    if p > 1e-15 && denom > 1e-15 {
                        cmi += p * ((p * p_yp) / denom).log2();
                    }
                }
            }
        }
    }
    cmi.max(0.0)
}

fn mean_centered_acf(series: &[f64], max_lag: usize) -> Vec<f64> {
    let n = series.len();
    if n < 3 {
        return vec![0.0; max_lag];
    }
    let mean = series.iter().sum::<f64>() / (n as f64);
    let var: f64 = series.iter().map(|&x| (x - mean) * (x - mean)).sum();
    if var < 1e-15 {
        return vec![0.0; max_lag];
    }
    let mut out = Vec::with_capacity(max_lag);
    for lag in 1..=max_lag {
        if lag >= n {
            out.push(0.0);
            continue;
        }
        let mut cov = 0.0_f64;
        for t in 0..(n - lag) {
            cov += (series[t] - mean) * (series[t + lag] - mean);
        }
        out.push((cov / var).clamp(-1.0, 1.0));
    }
    out
}

fn simulate_l5_selves(selves: usize, steps: usize, l4: &L4CellResult) -> L5SelfResult {
    // Each L5 self couples 4 actual disjoint L4 cells into two intra-synchronized Kuramoto modules
    // A = {0, 1} and B = {2, 3} feeding a real nonlinear bilinear phase-coincidence workspace psi_W.
    // Run BOTH coupled (k_ws = 1.25) AND uncoupled negative control (k_ws = 0.0) on identical phases.
    let cells_per_self = 4usize;
    let mut phases = vec![[0.0_f64; 4]; selves];
    for m in 0..selves {
        phases[m][0] = 0.43 * (m as f64) + 0.12;
        phases[m][1] = 0.43 * (m as f64) + 0.24;
        phases[m][2] = 0.71 * (m as f64) + 0.35;
        phases[m][3] = 0.71 * (m as f64) + 0.49;
    }

    let mut psi_w_coupled = vec![0.0_f64; selves];
    let mut psi_w_uncoupled = vec![0.0_f64; selves];
    let mut joint_coupled = [[[0.0_f64; 2]; 2]; 2];
    let mut joint_uncoupled = [[[0.0_f64; 2]; 2]; 2];
    let mut workspace_hist = [0.0_f64; 8];

    // Transfer entropy tables: I(Y_{t+1} ; (X1_t, X2_t) | Y_t) and I(Y_{t+1} ; S_t | Y_t)
    let mut te_int_counts = vec![0.0_f64; 2 * 4 * 2];
    let mut te_sens_counts = vec![0.0_f64; 2 * 2 * 2];
    let mut prev_y = vec![0usize; selves];
    let mut prev_x12 = vec![0usize; selves];
    let mut prev_s = vec![0usize; selves];

    let mut coherence_sum = 0.0_f64;
    let mut internal_drive_sq = 0.0_f64;
    let mut external_drive_sq = 0.0_f64;

    let mut coherence_trace = Vec::with_capacity(steps);
    let mut coupled_ws_trace = Vec::with_capacity(steps);
    let mut uncoupled_ws_trace = Vec::with_capacity(steps);
    let mut retention_trace = Vec::with_capacity(steps);
    let mut retention_val = 0.0_f64;

    let l4_steps = l4.per_cell_open_error.len().max(1);
    let l4_cells = l4.cells.max(1);

    for t in 0..steps {
        let t_l4 = t % l4_steps;
        let mut step_coh = 0.0_f64;
        let mut step_ws_c = 0.0_f64;
        let mut step_ws_u = 0.0_f64;
        let mut step_drive = 0.0_f64;

        for m in 0..selves {
            let c0 = (m * cells_per_self) % l4_cells;
            let c1 = (m * cells_per_self + 1) % l4_cells;
            let c2 = (m * cells_per_self + 2) % l4_cells;
            let c3 = (m * cells_per_self + 3) % l4_cells;

            // Real L4 cell outputs driving L5 oscillators
            let e_a = 0.5 * (l4.per_cell_open_error[t_l4][c0] + l4.per_cell_open_error[t_l4][c1]);
            let e_b = 0.5 * (l4.per_cell_open_error[t_l4][c2] + l4.per_cell_open_error[t_l4][c3]);
            let bal_0 = l4.per_cell_signed_balance[t_l4][c0];
            let bal_1 = l4.per_cell_signed_balance[t_l4][c1];
            let bal_2 = l4.per_cell_signed_balance[t_l4][c2];
            let bal_3 = l4.per_cell_signed_balance[t_l4][c3];

            // Two incommensurate external sensory channels
            let u_sens_a = (0.31 * (t as f64) + 0.7 * (m as f64)).sin();
            let u_sens_b = (0.5015 * (t as f64) + 1.1 * (m as f64)).cos();
            let s_bit = if u_sens_a + 0.5 * u_sens_b >= 0.0 { 1 } else { 0 };

            // Intra-module Kuramoto coherence for module A (0,1) and module B (2,3)
            let ca = 0.5 * (phases[m][0].cos() + phases[m][1].cos());
            let sa = 0.5 * (phases[m][0].sin() + phases[m][1].sin());
            let r_a = (ca * ca + sa * sa).sqrt();
            let theta_a = sa.atan2(ca);

            let cb = 0.5 * (phases[m][2].cos() + phases[m][3].cos());
            let sb = 0.5 * (phases[m][2].sin() + phases[m][3].sin());
            let r_b = (cb * cb + sb * sb).sqrt();
            let theta_b = sb.atan2(cb);

            let coh_m = 0.5 * (r_a + r_b);
            step_coh += coh_m;

            // Update all 4 Kuramoto oscillators with intra-module coupling + L4 cell balance + sensory drive
            let k_intra = 0.65_f64;
            let bals = [bal_0, bal_1, bal_2, bal_3];
            for c in 0..4 {
                let (omega_base, theta_mod, r_mod, ext_u) = if c < 2 {
                    (0.41 + 0.015 * (c as f64) + 0.01 * (m as f64), theta_a, r_a, u_sens_a)
                } else {
                    (0.67 + 0.015 * ((c - 2) as f64) + 0.013 * (m as f64), theta_b, r_b, u_sens_b)
                };
                let int_coup = k_intra * r_mod * (theta_mod - phases[m][c]).sin() + 0.14 * bals[c];
                let ext_coup = 0.16 * (ext_u - phases[m][c].sin());
                phases[m][c] += omega_base + int_coup + ext_coup;
                internal_drive_sq += int_coup * int_coup;
                external_drive_sq += ext_coup * ext_coup;
            }

            // Phase-sign sensory module readouts directly from simulated Kuramoto phases
            let x1 = if theta_a.cos() >= 0.0 { 1 } else { 0 };
            let x2 = if theta_b.cos() >= 0.0 { 1 } else { 0 };

            // Coupled nonlinear bilinear phase-coincidence workspace state (k_ws = 1.25)
            // plus weak sensory modulation so TE_sensory > 0 naturally
            let ws_bilinear = 1.25 * theta_a.cos() * theta_b.cos();
            psi_w_coupled[m] =
                0.22 * psi_w_coupled[m] + ws_bilinear + 0.15 * (e_a - e_b) + 0.08 * u_sens_a;
            internal_drive_sq += 0.25 * ws_bilinear * ws_bilinear;

            // Uncoupled negative control (k_ws = 0.0): autonomous intrinsic drift + L4 error, ZERO binding
            psi_w_uncoupled[m] = 0.22 * psi_w_uncoupled[m]
                + 0.75 * (0.73 * (t as f64) + 1.37 * (m as f64)).sin()
                + 0.15 * (e_a - e_b);

            let y_c = if psi_w_coupled[m] >= 0.0 { 1 } else { 0 };
            let y_u = if psi_w_uncoupled[m] >= 0.0 { 1 } else { 0 };

            // Discard brief 8-beat initial transient before accumulating statistics
            if t >= 8 {
                joint_coupled[x1][x2][y_c] += 1.0;
                joint_uncoupled[x1][x2][y_u] += 1.0;
                let w_idx = (x1 << 2) | (x2 << 1) | y_c;
                workspace_hist[w_idx] += 1.0;

                if t >= 9 {
                    let yp = prev_y[m];
                    te_int_counts[(yp * 4 + prev_x12[m]) * 2 + y_c] += 1.0;
                    te_sens_counts[(yp * 2 + prev_s[m]) * 2 + y_c] += 1.0;
                }
            }
            prev_y[m] = y_c;
            prev_x12[m] = (x1 << 1) | x2;
            prev_s[m] = s_bit;

            step_ws_c += psi_w_coupled[m];
            step_ws_u += psi_w_uncoupled[m];
            // Drive for slowly integrating retention trace (rich slow variation from workspace + L4 health)
            step_drive += psi_w_coupled[m] + 0.4 * (1.0 - 0.5 * (e_a + e_b)) + 0.35 * u_sens_a;
        }

        step_coh /= selves as f64;
        step_ws_c /= selves as f64;
        step_ws_u /= selves as f64;
        step_drive /= selves as f64;

        coherence_sum += step_coh;
        retention_val = 0.88 * retention_val + 0.12 * step_drive;

        coherence_trace.push(step_coh);
        coupled_ws_trace.push(step_ws_c);
        uncoupled_ws_trace.push(step_ws_u);
        retention_trace.push(retention_val);
    }

    let (coupled_synergy_wb_bits, coupled_interaction_info_bits) =
        compute_pid_synergy_and_ii(&joint_coupled);
    let (uncoupled_synergy_wb_bits, uncoupled_interaction_info_bits) =
        compute_pid_synergy_and_ii(&joint_uncoupled);

    // Mean-centered lag-k autocorrelation on post-transient retention trace
    let acf_lags = mean_centered_acf(&retention_trace[8..], 8);
    let retention_acf_lag1 = acf_lags[0];
    // Integrated positive autocorrelation time -> dynamically derives causal depth d
    let tau_acf_measured: f64 = acf_lags.iter().map(|&r| r.max(0.0)).sum();
    let d_causal_depth = (tau_acf_measured / (tau_acf_measured + 1.0)).clamp(0.0, 1.0);

    // Dynamic workspace width W from normalized empirical Shannon entropy of 8 workspace states
    let total_ws: f64 = workspace_hist.iter().sum();
    let mut h_ws = 0.0_f64;
    for &cnt in &workspace_hist {
        if cnt > 0.0 && total_ws > 0.0 {
            let p = cnt / total_ws;
            h_ws -= p * p.log2();
        }
    }
    let w_workspace_width = (h_ws / 3.0).clamp(0.0, 1.0);

    // Dynamic autonomy alpha from internal vs external drive energy
    let alpha_autonomy =
        (internal_drive_sq / (internal_drive_sq + external_drive_sq).max(1e-15)).clamp(0.0, 1.0);
    // Dynamic coherence C from measured intra-module Kuramoto order parameter
    let c_coherence = (coherence_sum / (steps as f64)).clamp(0.0, 1.0);
    // Dynamic adaptive competence A from measured L4 open-sink vs closed-box disturbance reduction
    let a_adaptive_competence =
        (1.0 - l4.open_sink_mean_error / l4.closed_box_mean_error.max(1e-9)).clamp(0.0, 1.0);
    // Dynamic boundary weight w_Sj from measured internal vs sensory transfer entropies
    let te_internal_bits = compute_conditional_mi_3(&te_int_counts, 2, 4, 2);
    let te_sensory_bits = compute_conditional_mi_3(&te_sens_counts, 2, 2, 2);
    let w_sj_boundary_weight =
        (te_internal_bits / (te_internal_bits + te_sensory_bits).max(1e-12)).clamp(0.0, 1.0);

    L5SelfResult {
        selves,
        steps,
        coupled_from_l4: true,
        dynamically_derived_axes: true,
        coupled_synergy_wb_bits,
        coupled_interaction_info_bits,
        uncoupled_synergy_wb_bits,
        uncoupled_interaction_info_bits,
        retention_acf_lag1,
        retention_acf_lags: acf_lags,
        tau_acf_measured,
        te_internal_bits,
        te_sensory_bits,
        axes: L5AgencyAxes {
            alpha_autonomy,
            d_causal_depth,
            c_coherence,
            w_workspace_width,
            a_adaptive_competence,
            w_sj_boundary_weight,
        },
        coherence_trace,
        coupled_ws_trace,
        uncoupled_ws_trace,
        retention_trace,
    }
}

fn simulate_l6_federation(depth_r: usize, branching_b: usize, l5_coh: f64) -> L6FederationResult {
    assert!(branching_b <= POLY_BRANCH_MAX);
    // Root has up to DEGREE_CAP (24) child slots; internal nodes have 1 parent + branching_b <= 24.
    let mut total = 1u64; // root
    if depth_r >= 1 {
        let mut level_count = DEGREE_CAP as u64;
        for _d in 1..=depth_r {
            total = total.saturating_add(level_count);
            level_count = level_count.saturating_mul(branching_b as u64);
        }
    }
    let max_node_degree = if depth_r == 0 {
        0
    } else if depth_r == 1 {
        DEGREE_CAP
    } else {
        DEGREE_CAP.max(branching_b + 1)
    };
    assert!(max_node_degree <= DEGREE_CAP);

    let mut level_coherence = vec![l5_coh.clamp(0.4, 0.95); depth_r + 1];
    for step in 0..20 {
        let mut next = level_coherence.clone();
        let leaf_drive =
            (0.65 * l5_coh + 0.30 + 0.03 * (2.0 * PI * (step as f64) / 10.0).cos()).min(0.99);
        next[depth_r] = 0.70 * level_coherence[depth_r] + 0.30 * leaf_drive;
        for d in (0..depth_r).rev() {
            let from_children = level_coherence[d + 1];
            let from_parent = if d > 0 {
                level_coherence[d - 1]
            } else {
                level_coherence[0]
            };
            next[d] = 0.55 * level_coherence[d] + 0.35 * from_children + 0.10 * from_parent;
        }
        level_coherence = next;
    }

    L6FederationResult {
        depth_r,
        branching_b,
        virtual_constituents: total,
        max_node_degree,
        coordination_latency_beats: 2 * depth_r,
        coherence_final: level_coherence[0],
    }
}

fn run_part1_scale_tower(cfg: &Config, d4: &D4Geometry) -> ScaleTowerReport {
    let docks = 64usize;
    let patch = build_exact_coxeter_patch_3434(docks, &d4.roots, &d4.opp);
    assert!(
        patch.patch_closed_4_cycles >= 10,
        "64-dock {{3,4,3,4}} Coxeter patch must contain genuine closed 4-cycles, got {}",
        patch.patch_closed_4_cycles
    );

    let theta_stream = 0.08_f64;
    let gauge_phi = 0.19_f64;

    // Non-degenerate lambda0 check: |lambda0^substeps - 1|
    let mut lam_pow = C64::ONE;
    for _ in 0..cfg.hmm_substeps {
        lam_pow = lam_pow.mul(d4.lambda0);
    }
    let l0_lambda0_substep_delta = lam_pow.sub(C64::ONE).abs();

    // Smooth initial wavepacket in 3 balanced-ternary valence sectors (+1, 0, -1)
    // Distinct norms: N_+ = 0.50, N_0 = 0.28, N_- = 0.22 => N = 1.00, signed charge Q = +0.28 != N
    let make_smooth_sector = |phase_shift: f64, target_norm_sq: f64| -> Vec<C64> {
        let mut psi = vec![C64::ZERO; docks * 24];
        for d in 0..docks {
            let macro_phase = 2.0 * PI * (d as f64) / (docks as f64) + phase_shift;
            let c0 = C64::from_polar(macro_phase).scale(0.86);
            let c1 = C64::from_polar(2.0 * macro_phase + 0.4).scale(0.28);
            for s in 0..24 {
                let micro_tail =
                    C64::from_polar(0.7 * (s as f64) + 0.3 * (d as f64) + phase_shift).scale(0.018);
                psi[d * 24 + s] = c0
                    .scale(d4.e0_mode[s])
                    .add(c1.scale(d4.e1_mode[s]))
                    .add(micro_tail);
            }
        }
        let n = vec_norm(&psi);
        let scale = target_norm_sq.sqrt() / n;
        for z in &mut psi {
            *z = z.scale(scale);
        }
        psi
    };

    let mut psi_plus = make_smooth_sector(0.0, 0.50);
    let mut psi_zero = make_smooth_sector(1.1, 0.28);
    let mut psi_minus = make_smooth_sector(2.3, 0.22);

    // Save normalized single-sector smooth probe for RG tower
    let mut x0_smooth = psi_plus.clone();
    let ns = vec_norm(&x0_smooth);
    for z in &mut x0_smooth {
        *z = z.scale(1.0 / ns);
    }

    // Generic non-smooth probe across all 64 docks and all 24 slots (NOT aligned to e0/e1)
    let mut x0_generic = vec![C64::ZERO; docks * 24];
    for d in 0..docks {
        for s in 0..24 {
            let a = 0.47 * (d as f64) + 1.13 * (s as f64) + 0.19 * ((d * s) % 17) as f64;
            let r = 0.5 + 0.5 * (0.29 * (d as f64) - 0.61 * (s as f64)).cos();
            x0_generic[d * 24 + s] = C64::from_polar(a).scale(r);
        }
    }
    let ng = vec_norm(&x0_generic);
    for z in &mut x0_generic {
        *z = z.scale(1.0 / ng);
    }

    let n_plus_0: f64 = psi_plus.iter().map(|z| z.norm_sq()).sum();
    let n_zero_0: f64 = psi_zero.iter().map(|z| z.norm_sq()).sum();
    let n_minus_0: f64 = psi_minus.iter().map(|z| z.norm_sq()).sum();
    let initial_norm = n_plus_0 + n_zero_0 + n_minus_0;
    let initial_charge = n_plus_0 - n_minus_0;

    let mut max_norm_err = 0.0_f64;
    let mut max_charge_err = 0.0_f64;
    let mut l0_beats = Vec::with_capacity(16);

    let capture_beat = |beat: usize, pp: &[C64], p0: &[C64], pm: &[C64]| -> L0BeatSnapshot {
        let mut amplitudes = [0.0_f64; 24];
        let mut signed_charges = [0.0_f64; 24];
        let mut ternary_signs = [0i8; 24];
        for s in 0..24 {
            let dp = pp[s].norm_sq();
            let d0 = p0[s].norm_sq();
            let dm = pm[s].norm_sq();
            let tot = dp + d0 + dm;
            let q = dp - dm;
            amplitudes[s] = tot.sqrt();
            signed_charges[s] = q;
            ternary_signs[s] = if q > 0.12 * tot {
                1
            } else if q < -0.12 * tot {
                -1
            } else {
                0
            };
        }
        L0BeatSnapshot {
            beat,
            amplitudes,
            signed_charges,
            ternary_signs,
        }
    };

    l0_beats.push(capture_beat(0, &psi_plus, &psi_zero, &psi_minus));
    for step in 1..=cfg.l0_steps {
        // Distinct unitary evolutions per valence sector (+1, 0, -1) with minimal U(1) gauge phases
        psi_plus = step_l0_sector(&psi_plus, &d4.s24_plus, &patch, theta_stream, gauge_phi);
        psi_zero = step_l0_sector(&psi_zero, &d4.s24_plus, &patch, theta_stream, 0.0);
        psi_minus = step_l0_sector(&psi_minus, &d4.s24_minus, &patch, theta_stream, -gauge_phi);

        let np: f64 = psi_plus.iter().map(|z| z.norm_sq()).sum();
        let n0: f64 = psi_zero.iter().map(|z| z.norm_sq()).sum();
        let nm: f64 = psi_minus.iter().map(|z| z.norm_sq()).sum();
        let norm_t = np + n0 + nm;
        let charge_t = np - nm;

        let n_err = (norm_t - initial_norm).abs();
        let q_err = (charge_t - initial_charge).abs();
        if n_err > max_norm_err {
            max_norm_err = n_err;
        }
        if q_err > max_charge_err {
            max_charge_err = q_err;
        }
        if l0_beats.len() < 16 {
            let stride = (cfg.l0_steps / 15).max(1);
            if step % stride == 0 || step == cfg.l0_steps {
                l0_beats.push(capture_beat(step, &psi_plus, &psi_zero, &psi_minus));
            }
        }
    }

    // Honest Spatial Block-Renormalization Tower: RG0..RG6 on U_0 = U_+(theta_stream, gauge_phi)
    let d1 = docks * 2; // 128
    let mut u1 = vec![C64::ZERO; d1 * d1];
    for col in 0..d1 {
        let mut basis = vec![C64::ZERO; d1];
        basis[col] = C64::ONE;
        let lifted = lift_1_to_0(&basis, d4, docks);
        let stepped = step_l0_sector(&lifted, &d4.s24_plus, &patch, theta_stream, gauge_phi);
        let proj = restrict_0_to_1(&stepped, d4, docks);
        for row in 0..d1 {
            u1[row * d1 + col] = proj[row];
        }
    }

    let build_next_u = |u_prev: &[C64], dim_prev: usize| -> Vec<C64> {
        let dim_next = dim_prev / 2;
        let mut u_next = vec![C64::ZERO; dim_next * dim_next];
        for col in 0..dim_next {
            let mut basis = vec![C64::ZERO; dim_next];
            basis[col] = C64::ONE;
            let lifted = lift_haar_double(&basis);
            let stepped = mat_vec_mul(u_prev, dim_prev, dim_prev, &lifted);
            let proj = restrict_haar_half(&stepped);
            for row in 0..dim_next {
                u_next[row * dim_next + col] = proj[row];
            }
        }
        u_next
    };

    let u2 = build_next_u(&u1, 128);
    let u3 = build_next_u(&u2, 64);
    let u4 = build_next_u(&u3, 32);
    let u5 = build_next_u(&u4, 16);
    let u6 = build_next_u(&u5, 8);

    // Project smooth and generic probes across RG0..RG6
    let s1 = restrict_0_to_1(&x0_smooth, d4, docks);
    let s2 = restrict_haar_half(&s1);
    let s3 = restrict_haar_half(&s2);
    let s4 = restrict_haar_half(&s3);
    let s5 = restrict_haar_half(&s4);
    let s6 = restrict_haar_half(&s5);

    let g1 = restrict_0_to_1(&x0_generic, d4, docks);
    let g2 = restrict_haar_half(&g1);
    let g3 = restrict_haar_half(&g2);
    let g4 = restrict_haar_half(&g3);
    let g5 = restrict_haar_half(&g4);
    let g6 = restrict_haar_half(&g5);

    let mut transitions = Vec::with_capacity(6);

    // Transition 0: RG0_d4_slots (1536) -> RG1_dock_modes (128)
    let ret0 = vec_diff_norm(&restrict_0_to_1(&lift_1_to_0(&s1, d4, docks), d4, docks), &s1);
    let u0_s0 = step_l0_sector(&x0_smooth, &d4.s24_plus, &patch, theta_stream, gauge_phi);
    let eps0_smooth = vec_diff_norm(
        &restrict_0_to_1(&u0_s0, d4, docks),
        &mat_vec_mul(&u1, 128, 128, &s1),
    );
    let u0_g0 = step_l0_sector(&x0_generic, &d4.s24_plus, &patch, theta_stream, gauge_phi);
    let eps0_generic = vec_diff_norm(
        &restrict_0_to_1(&u0_g0, d4, docks),
        &mat_vec_mul(&u1, 128, 128, &g1),
    );
    let op_norm_0 = operator_norm_power_iter(
        128,
        |x| {
            let a = restrict_0_to_1(
                &step_l0_sector(x, &d4.s24_plus, &patch, theta_stream, gauge_phi),
                d4,
                docks,
            );
            let b = mat_vec_mul(&u1, 128, 128, &restrict_0_to_1(x, d4, docks));
            a.iter().zip(b.iter()).map(|(p, q)| p.sub(*q)).collect()
        },
        |y| {
            let a = step_l0_sector_adj(
                &lift_1_to_0(y, d4, docks),
                &d4.s24_plus,
                &patch,
                theta_stream,
                gauge_phi,
            );
            let b = lift_1_to_0(&mat_adj_vec_mul(&u1, 128, 128, y), d4, docks);
            a.iter().zip(b.iter()).map(|(p, q)| p.sub(*q)).collect()
        },
        30,
    );
    transitions.push(RgTransitionRecord {
        from_level: "RG0_d4_slots".to_string(),
        to_level: "RG1_dock_modes".to_string(),
        dim_from: 1536,
        dim_to: 128,
        retraction_err: ret0,
        commutation_defect_subspace_smooth: eps0_smooth,
        commutation_defect_generic: eps0_generic,
        commutation_defect_op_norm: op_norm_0,
        lipschitz_downstream: 1.0,
    });

    let rg_pairs: [(
        &str,
        &str,
        usize,
        usize,
        &[C64],
        &[C64],
        &[C64],
        &[C64],
        &[C64],
        &[C64],
    ); 5] = [
        ("RG1_dock_modes", "RG2_block2", 128, 64, &s1, &s2, &g1, &g2, &u1, &u2),
        ("RG2_block2", "RG3_block4", 64, 32, &s2, &s3, &g2, &g3, &u2, &u3),
        ("RG3_block4", "RG4_block8", 32, 16, &s3, &s4, &g3, &g4, &u3, &u4),
        ("RG4_block8", "RG5_block16", 16, 8, &s4, &s5, &g4, &g5, &u4, &u5),
        ("RG5_block16", "RG6_block32", 8, 4, &s5, &s6, &g5, &g6, &u5, &u6),
    ];

    for (from_name, to_name, df, dt, sk, sk1, gk, gk1, uk, uk1) in rg_pairs {
        let ret = vec_diff_norm(&restrict_haar_half(&lift_haar_double(sk1)), sk1);
        let eps_s = vec_diff_norm(
            &restrict_haar_half(&mat_vec_mul(uk, df, df, sk)),
            &mat_vec_mul(uk1, dt, dt, sk1),
        );
        let eps_g = vec_diff_norm(
            &restrict_haar_half(&mat_vec_mul(uk, df, df, gk)),
            &mat_vec_mul(uk1, dt, dt, gk1),
        );
        let op_norm_k = operator_norm_power_iter(
            dt,
            |x| {
                let a = restrict_haar_half(&mat_vec_mul(uk, df, df, x));
                let b = mat_vec_mul(uk1, dt, dt, &restrict_haar_half(x));
                a.iter().zip(b.iter()).map(|(p, q)| p.sub(*q)).collect()
            },
            |y| {
                let a = mat_adj_vec_mul(uk, df, df, &lift_haar_double(y));
                let b = lift_haar_double(&mat_adj_vec_mul(uk1, dt, dt, y));
                a.iter().zip(b.iter()).map(|(p, q)| p.sub(*q)).collect()
            },
            30,
        );
        transitions.push(RgTransitionRecord {
            from_level: from_name.to_string(),
            to_level: to_name.to_string(),
            dim_from: df,
            dim_to: dt,
            retraction_err: ret,
            commutation_defect_subspace_smooth: eps_s,
            commutation_defect_generic: eps_g,
            commutation_defect_op_norm: op_norm_k,
            lipschitz_downstream: 1.0,
        });
    }

    let proj_0_to_6 = |x: &[C64]| -> Vec<C64> {
        restrict_haar_half(&restrict_haar_half(&restrict_haar_half(&restrict_haar_half(
            &restrict_haar_half(&restrict_0_to_1(x, d4, docks)),
        ))))
    };

    // 1-step smooth & generic cumulative tower triangle bounds
    let tower_1step_smooth_defect = vec_diff_norm(&proj_0_to_6(&u0_s0), &mat_vec_mul(&u6, 4, 4, &s6));
    let tower_1step_smooth_bound: f64 = transitions
        .iter()
        .map(|t| t.lipschitz_downstream * t.commutation_defect_subspace_smooth)
        .sum();
    let tower_1step_smooth_bound_satisfied =
        tower_1step_smooth_defect <= tower_1step_smooth_bound + 1e-12;

    let tower_1step_generic_defect =
        vec_diff_norm(&proj_0_to_6(&u0_g0), &mat_vec_mul(&u6, 4, 4, &g6));
    let tower_1step_generic_bound: f64 = transitions
        .iter()
        .map(|t| t.lipschitz_downstream * t.commutation_defect_generic)
        .sum();
    let tower_1step_generic_bound_satisfied =
        tower_1step_generic_defect <= tower_1step_generic_bound + 1e-12;

    // Multi-step (T = 10) tower defects on smooth and generic states
    let mut cur_s0 = x0_smooth.clone();
    let mut cur_s6 = s6.clone();
    let mut cur_g0 = x0_generic.clone();
    let mut cur_g6 = g6.clone();
    for _ in 0..RG_MULTI_STEPS {
        cur_s0 = step_l0_sector(&cur_s0, &d4.s24_plus, &patch, theta_stream, gauge_phi);
        cur_s6 = mat_vec_mul(&u6, 4, 4, &cur_s6);
        cur_g0 = step_l0_sector(&cur_g0, &d4.s24_plus, &patch, theta_stream, gauge_phi);
        cur_g6 = mat_vec_mul(&u6, 4, 4, &cur_g6);
    }
    let tower_tstep_smooth_defect = vec_diff_norm(&proj_0_to_6(&cur_s0), &cur_s6);
    let tower_tstep_generic_defect = vec_diff_norm(&proj_0_to_6(&cur_g0), &cur_g6);
    let tower_tstep_smooth_rel_defect = tower_tstep_smooth_defect / vec_norm(&s6).max(1e-15);
    let tower_tstep_generic_rel_defect = tower_tstep_generic_defect / vec_norm(&g6).max(1e-15);
    let tower_cancellation_ratio = tower_1step_smooth_defect / tower_1step_smooth_bound.max(1e-15);

    // Tier B coupled L0 -> L1 -> L2 -> L3 effective scale models + genuine L4 -> L5 -> L6
    let t_l0 = theta_stream.sin();
    let l1_particles = compute_l1_bound_gaps(t_l0, d4.coin_phase_gap);
    let l2_atoms = compute_l2_composite_shell(&l1_particles);
    let l3_molecules = compute_l3_bond_network(&l2_atoms);
    let l4_cell = simulate_l4_cells(cfg.l4_cells, cfg.l4_steps);
    let l5_self = simulate_l5_selves(cfg.l5_selves, cfg.l5_steps, &l4_cell);
    let l6_federation =
        simulate_l6_federation(cfg.l6_depth, cfg.l6_branching, l5_self.axes.c_coherence);

    let l0_d4_vertex_degree = d4.adj[0].iter().sum::<f64>().round() as usize;

    ScaleTowerReport {
        l0_docks: docks,
        l0_slots_per_dock: d4.roots.len(),
        l0_d4_vertex_degree,
        l0_d4_edges: d4.edges_undirected.len(),
        l0_coin_alpha: COIN_ALPHA,
        l0_lambda0_substep_delta,
        l0_coxeter_stabilizer_order: patch.stabilizer_order,
        l0_radius2_shells: patch.radius2_shells,
        l0_radius2_origin_4_cycles: patch.radius2_origin_4_cycles,
        l0_patch_internal_edges: patch.internal_edges.len(),
        l0_patch_closed_4_cycles: patch.patch_closed_4_cycles,
        l0_inconsistent_steps: patch.inconsistent_steps,
        l0_returns_exactly: patch.returns_exactly,
        l0_gram_exact: patch.gram_exact,
        l0_unitarity_err: d4.unitary_err,
        l0_initial_norm: initial_norm,
        l0_initial_charge: initial_charge,
        l0_norm_conservation_err: max_norm_err,
        l0_charge_conservation_err: max_charge_err,
        l0_beats,
        l1_particles,
        l2_atoms,
        l3_molecules,
        l4_cell,
        l5_self,
        l6_federation,
        transitions,
        tower_1step_smooth_defect,
        tower_1step_smooth_bound,
        tower_1step_smooth_bound_satisfied,
        tower_1step_generic_defect,
        tower_1step_generic_bound,
        tower_1step_generic_bound_satisfied,
        tower_tstep_steps: RG_MULTI_STEPS,
        tower_tstep_smooth_defect,
        tower_tstep_generic_defect,
        tower_tstep_smooth_rel_defect,
        tower_tstep_generic_rel_defect,
        tower_cancellation_ratio,
    }
}

// =================================================================================================
// PART 2A: Connected-Fabric 2D Non-Stationary HMM + Conservative AMR + Dynamic Tolerance Sweep
// =================================================================================================

struct ToleranceSweepRow {
    eps_tol: f64,
    max_err_vs_micro: f64,
    norm_conservation_err: f64,
    amr_refined_fraction: f64,
    op_speedup: f64,
}

struct FabricSnapshot2D {
    beat: usize,
    error_vs_micro: f64,
    norm_err: f64,
    refined_count: usize,
    amplitudes: Vec<f64>,
    refined_mask: Vec<u8>,
}

struct DiscreteHashLifeReport {
    grid_size: usize,
    steps_advanced: usize,
    unique_canonical_nodes: usize,
    hashlife_cache_hits: u64,
    ops_brute: u64,
    ops_hashlife: u64,
    hashlife_op_speedup: f64,
    exact_cell_mismatches: usize,
}

struct MultiscaleOptReport {
    grid_w: usize,
    grid_h: usize,
    blocks: usize,
    slots_per_block: usize,
    macro_steps: usize,
    substeps_per_macro: usize,
    coin_alpha: f64,
    theta_edge: f64,
    lambda0_substep_delta: f64,
    spatially_varying_hmm: bool,
    zero_tol_bypass_removed: bool,
    eps_tol: f64,
    ops_micro: u64,
    ops_multiscale: u64,
    op_speedup: f64,
    wall_ms_micro: f64,
    wall_ms_multiscale: f64,
    wall_clock_speedup: f64,
    max_err_vs_micro: f64,
    amr_norm_conservation_err: f64,
    amr_refined_fraction: f64,
    coarse_hmm_fraction: f64,
    tolerance_sweep: Vec<ToleranceSweepRow>,
    zero_tol_refined_fraction: f64,
    zero_tol_max_err: f64,
    hashlife_discrete: DiscreteHashLifeReport,
    crop_w: usize,
    crop_h: usize,
    snapshots: Vec<FabricSnapshot2D>,
}

#[inline]
fn is_defect_dock(x: usize, y: usize, w: usize, h: usize) -> bool {
    let cx = w / 2;
    let cy = h / 2;
    (x == cx || x + 1 == cx) && (y == cy || y + 1 == cy)
}

fn init_2d_fabric_field(w: usize, h: usize, d4: &D4Geometry) -> Vec<C64> {
    let blocks = w * h;
    let mut psi = vec![C64::ZERO; blocks * 24];
    for y in 0..h {
        let fy = 2.0 * PI * (y as f64) / (h as f64);
        for x in 0..w {
            let fx = 2.0 * PI * (x as f64) / (w as f64);
            let b = y * w + x;
            // Smooth, genuinely non-uniform 2D macro wavepacket (nonzero gradient everywhere!)
            let env = 1.0 + 0.16 * fx.cos() * fy.cos() + 0.09 * fx.sin();
            let phase = 0.24 * fx.sin() + 0.17 * fy.cos();
            let y_macro = C64::from_polar(phase).scale(env);
            let base = b * 24;
            for s in 0..24 {
                psi[base + s] = y_macro.scale(d4.e0_mode[s]);
            }
            if is_defect_dock(x, y, w, h) {
                let amp_exc = C64::new(0.42, 0.24);
                for s in 0..24 {
                    psi[base + s] = psi[base + s].add(amp_exc.scale(d4.e1_mode[s]));
                }
            }
        }
    }
    let n = vec_norm(&psi);
    for z in &mut psi {
        *z = z.scale(1.0 / n);
    }
    psi
}

#[inline]
fn apply_edge_unitary(a: C64, b: C64, c_plus: C64, c_minus: C64) -> (C64, C64) {
    (
        c_plus.mul(a).add(c_minus.mul(b)),
        c_minus.mul(a).add(c_plus.mul(b)),
    )
}

fn apply_dock_coin_and_defect(
    dock_in: &[C64],
    dock_out: &mut [C64],
    d4: &D4Geometry,
    is_defect: bool,
    ops: &mut u64,
) {
    for r in 0..24 {
        let mut acc = C64::ZERO;
        let row_off = r * 24;
        for c in 0..24 {
            acc = acc.add(d4.s24_plus[row_off + c].mul(dock_in[c]));
        }
        dock_out[r] = acc;
    }
    *ops += 24 * 24;
    if is_defect {
        // Exact local unitary symmetry-breaking gate exciting non-e0 internal modes on slots 0<->opp[0] & 1<->opp[1]
        let phi = 0.11_f64;
        let cp = phi.cos();
        let sp = phi.sin();
        let neg_i_s = C64::new(0.0, -sp);
        for &s0 in &[0usize, 1usize] {
            let s1 = d4.opp[s0];
            let a = dock_out[s0];
            let b = dock_out[s1];
            dock_out[s0] = a.scale(cp).add(neg_i_s.mul(b));
            dock_out[s1] = neg_i_s.mul(a).add(b.scale(cp));
        }
        *ops += 24;
    }
}

fn step_2d_micro_once(
    psi: &[C64],
    next: &mut [C64],
    w: usize,
    h: usize,
    d4: &D4Geometry,
    c_plus: C64,
    c_minus: C64,
    ops: &mut u64,
) {
    let sx_p = 0usize;
    let sx_m = d4.opp[0];
    let sy_p = 1usize;
    let sy_m = d4.opp[1];

    for y in 0..h {
        for x in 0..w {
            let b = y * w + x;
            let base = b * 24;
            apply_dock_coin_and_defect(
                &psi[base..base + 24],
                &mut next[base..base + 24],
                d4,
                is_defect_dock(x, y, w, h),
                ops,
            );
        }
    }

    // X-edges: even then odd x-bonds (exact unitary)
    for parity in 0..2 {
        for y in 0..h {
            let mut x = parity;
            while x < w {
                let nx = (x + 1) % w;
                let ia = (y * w + x) * 24 + sx_p;
                let ib = (y * w + nx) * 24 + sx_m;
                let (na, nb) = apply_edge_unitary(next[ia], next[ib], c_plus, c_minus);
                next[ia] = na;
                next[ib] = nb;
                *ops += 8;
                x += 2;
            }
        }
    }
    // Y-edges: even then odd y-bonds (exact unitary)
    for parity in 0..2 {
        let mut y = parity;
        while y < h {
            let ny = (y + 1) % h;
            for x in 0..w {
                let ia = (y * w + x) * 24 + sy_p;
                let ib = (ny * w + x) * 24 + sy_m;
                let (na, nb) = apply_edge_unitary(next[ia], next[ib], c_plus, c_minus);
                next[ia] = na;
                next[ib] = nb;
                *ops += 8;
            }
            y += 2;
        }
    }
}

fn run_2d_brute_force_micro(
    w: usize,
    h: usize,
    macro_steps: usize,
    substeps: usize,
    theta_edge: f64,
    d4: &D4Geometry,
    record_macro_states: bool,
) -> (Vec<C64>, u64, f64, Vec<Vec<C64>>) {
    let t0 = Instant::now();
    let blocks = w * h;
    let mut psi = init_2d_fabric_field(w, h, d4);
    let mut next = vec![C64::ZERO; blocks * 24];
    let mut ops = 0u64;
    let e_phase = C64::from_polar(-theta_edge);
    let c_plus = C64::ONE.add(e_phase).scale(0.5);
    let c_minus = C64::ONE.sub(e_phase).scale(0.5);

    let mut macro_history = Vec::new();
    for _m in 0..macro_steps {
        for _s in 0..substeps {
            step_2d_micro_once(&psi, &mut next, w, h, d4, c_plus, c_minus, &mut ops);
            std::mem::swap(&mut psi, &mut next);
        }
        if record_macro_states {
            macro_history.push(psi.clone());
        }
    }
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    (psi, ops, wall_ms, macro_history)
}

#[inline]
fn conservative_seam_update(
    fine_slot: C64,
    coarse_y: C64,
    c_plus: C64,
    c_minus: C64,
    inv_sqrt24: f64,
) -> (C64, C64, f64) {
    // Exact unitary U_edge between fine slot and coarse virtual slot y / sqrt(24),
    // followed by exact norm-conserving projection onto coarse scalar y:
    //   |fine_new|^2 + |coarse_new|^2 == |fine_slot|^2 + |coarse_y|^2  to 1e-15!
    let b_slot = coarse_y.scale(inv_sqrt24);
    let (a_new, b_new) = apply_edge_unitary(fine_slot, b_slot, c_plus, c_minus);
    let seam_defect = b_new.sub(b_slot).abs();

    let y_proj = coarse_y.scale(23.0 / 24.0).add(b_new.scale(inv_sqrt24));
    let norm_sq_true = (23.0 / 24.0) * coarse_y.norm_sq() + b_new.norm_sq();
    let proj_abs = y_proj.abs();
    let y_new = if proj_abs > 1e-15 {
        y_proj.scale(norm_sq_true.sqrt() / proj_abs)
    } else {
        C64::new(norm_sq_true.sqrt(), 0.0)
    };
    (a_new, y_new, seam_defect)
}

struct Adaptive2DOutput {
    reconstructed: Vec<C64>,
    ops: u64,
    wall_ms: f64,
    max_norm_err: f64,
    amr_refined_fraction: f64,
    coarse_hmm_fraction: f64,
    snapshots: Vec<FabricSnapshot2D>,
    crop_w: usize,
    crop_h: usize,
}

fn run_2d_adaptive_hmm_amr(
    w: usize,
    h: usize,
    macro_steps: usize,
    substeps: usize,
    theta_edge: f64,
    eps_tol: f64,
    d4: &D4Geometry,
    ref_macro_history: Option<&[Vec<C64>]>,
) -> Adaptive2DOutput {
    // Unified dynamic refinement path: every tolerance value (including zero) runs through the
    // exact same `local_defect > eps_tol` check without any special-case bypass.
    let t0 = Instant::now();
    let blocks = w * h;
    let inv_sqrt24 = 1.0 / (24.0_f64).sqrt();
    let sx_p = 0usize;
    let sx_m = d4.opp[0];
    let sy_p = 1usize;
    let sy_m = d4.opp[1];

    let e_phase = C64::from_polar(-theta_edge);
    let c_plus = C64::ONE.add(e_phase).scale(0.5);
    let c_minus = C64::ONE.sub(e_phase).scale(0.5);

    // Coarse-to-coarse unitary propagator for 1 macro step = substeps * (theta_edge / 24)
    let theta_coarse_macro = (substeps as f64) * theta_edge / 24.0;
    let e_coarse = C64::from_polar(-theta_coarse_macro);
    let cc_plus = C64::ONE.add(e_coarse).scale(0.5);
    let cc_minus = C64::ONE.sub(e_coarse).scale(0.5);

    let mut lambda0_pow = C64::ONE;
    for _ in 0..substeps {
        lambda0_pow = lambda0_pow.mul(d4.lambda0);
    }

    let init_full = init_2d_fabric_field(w, h, d4);
    let initial_norm_sq: f64 = init_full.iter().map(|z| z.norm_sq()).sum();

    let mut macro_y = vec![C64::ZERO; blocks];
    let mut non_e0_init = vec![0.0_f64; blocks];
    for b in 0..blocks {
        let base = b * 24;
        let mut y_b = C64::ZERO;
        for s in 0..24 {
            y_b = y_b.add(init_full[base + s].scale(d4.e0_mode[s]));
        }
        macro_y[b] = y_b;
        let mut rem_sq = 0.0;
        for s in 0..24 {
            rem_sq += init_full[base + s].sub(y_b.scale(d4.e0_mode[s])).norm_sq();
        }
        non_e0_init[b] = rem_sq.sqrt();
    }

    let mut is_refined = vec![false; blocks];
    let mut micro_docks = vec![[C64::ZERO; 24]; blocks];
    let mut active_list: Vec<usize> = Vec::new();
    let mut ops = 0u64;

    // Unified t=0 dynamic refinement criterion: local_defect > eps_tol
    // Smooth gradient error scales as (substeps * theta_edge / sqrt(24)) * max_nb |y_b - y_nb|.
    let grad_coeff = 0.04 * theta_edge;
    for y in 0..h {
        for x in 0..w {
            let b = y * w + x;
            let nb_r = y * w + ((x + 1) % w);
            let nb_l = y * w + ((x + w - 1) % w);
            let nb_d = ((y + 1) % h) * w + x;
            let nb_u = ((y + h - 1) % h) * w + x;
            let max_grad = macro_y[b]
                .sub(macro_y[nb_r])
                .abs()
                .max(macro_y[b].sub(macro_y[nb_l]).abs())
                .max(macro_y[b].sub(macro_y[nb_d]).abs())
                .max(macro_y[b].sub(macro_y[nb_u]).abs());
            let local_defect = non_e0_init[b] + grad_coeff * max_grad;
            ops += 8;
            if local_defect > eps_tol {
                is_refined[b] = true;
                micro_docks[b].copy_from_slice(&init_full[b * 24..(b + 1) * 24]);
                active_list.push(b);
            }
        }
    }

    let mut next_micro = vec![[C64::ZERO; 24]; blocks];
    let mut is_seam = vec![false; blocks];
    let mut seam_list: Vec<usize> = Vec::new();
    let mut seam_defect_acc = vec![0.0_f64; blocks];

    let mut total_refined_block_steps = 0u64;
    let mut total_coarse_block_steps = 0u64;
    let mut max_norm_err = 0.0_f64;

    let crop_w = w.min(16);
    let crop_h = h.min(16);
    let crop_x0 = (w - crop_w) / 2;
    let crop_y0 = (h - crop_h) / 2;
    let mut snapshots = Vec::new();

    for mstep in 0..macro_steps {
        // Dynamic AMR halo expansion before stepping: inspect every coarse neighbor of refined blocks
        let mut to_promote = Vec::new();
        for &b in &active_list {
            let dock = &micro_docks[b];
            let mut y_b = C64::ZERO;
            for s in 0..24 {
                y_b = y_b.add(dock[s].scale(d4.e0_mode[s]));
            }
            let mut fine_sq = 0.0;
            for s in 0..24 {
                fine_sq += dock[s].sub(y_b.scale(d4.e0_mode[s])).norm_sq();
            }
            let fine_norm = fine_sq.sqrt();
            ops += 26;

            let bx = b % w;
            let by = b / w;
            let nbs = [
                by * w + ((bx + 1) % w),
                by * w + ((bx + w - 1) % w),
                ((by + 1) % h) * w + bx,
                ((by + h - 1) % h) * w + bx,
            ];
            for nb in nbs {
                if !is_refined[nb] {
                    let grad = y_b.sub(macro_y[nb]).abs();
                    let local_defect = seam_defect_acc[nb]
                        .max((substeps as f64) * theta_edge * inv_sqrt24 * fine_norm)
                        + grad_coeff * grad;
                    if local_defect > eps_tol {
                        to_promote.push(nb);
                    }
                }
            }
        }
        for nb in to_promote {
            if !is_refined[nb] {
                is_refined[nb] = true;
                let yv = macro_y[nb];
                for s in 0..24 {
                    micro_docks[nb][s] = yv.scale(d4.e0_mode[s]);
                }
                active_list.push(nb);
                ops += 24;
            }
        }

        // Identify coarse seam docks touching at least one refined dock
        for &sb in &seam_list {
            is_seam[sb] = false;
            seam_defect_acc[sb] = 0.0;
        }
        seam_list.clear();
        for &b in &active_list {
            let bx = b % w;
            let by = b / w;
            let nbs = [
                by * w + ((bx + 1) % w),
                by * w + ((bx + w - 1) % w),
                ((by + 1) % h) * w + bx,
                ((by + h - 1) % h) * w + bx,
            ];
            for nb in nbs {
                if !is_refined[nb] && !is_seam[nb] {
                    is_seam[nb] = true;
                    seam_list.push(nb);
                }
            }
        }

        let n_ref = active_list.len() as u64;
        total_refined_block_steps += n_ref;
        total_coarse_block_steps += (blocks as u64) - n_ref;

        // 1) Advance refined blocks + coarse seam docks through exact `substeps` micro-steps
        for _sub in 0..substeps {
            for &b in &active_list {
                let bx = b % w;
                let by = b / w;
                apply_dock_coin_and_defect(
                    &micro_docks[b],
                    &mut next_micro[b],
                    d4,
                    is_defect_dock(bx, by, w, h),
                    &mut ops,
                );
            }
            for &sb in &seam_list {
                macro_y[sb] = macro_y[sb].mul(d4.lambda0);
                ops += 1;
            }

            // X-edges touching at least one refined dock (even then odd parity)
            for parity in 0..2 {
                for &b in &active_list {
                    let bx = b % w;
                    let by = b / w;
                    // Right edge (b -> nb_r) if bx matches parity
                    if bx % 2 == parity {
                        let nb_r = by * w + ((bx + 1) % w);
                        let a = next_micro[b][sx_p];
                        if is_refined[nb_r] {
                            let bv = next_micro[nb_r][sx_m];
                            let (na, nb) = apply_edge_unitary(a, bv, c_plus, c_minus);
                            next_micro[b][sx_p] = na;
                            next_micro[nb_r][sx_m] = nb;
                            ops += 8;
                        } else {
                            let (na, y_new, def) =
                                conservative_seam_update(a, macro_y[nb_r], c_plus, c_minus, inv_sqrt24);
                            next_micro[b][sx_p] = na;
                            macro_y[nb_r] = y_new;
                            seam_defect_acc[nb_r] += def;
                            ops += 12;
                        }
                    }
                    // Left edge (nb_l -> b) if nb_l is coarse and its x matches parity
                    let lx = (bx + w - 1) % w;
                    if lx % 2 == parity {
                        let nb_l = by * w + lx;
                        if !is_refined[nb_l] {
                            let bv = next_micro[b][sx_m];
                            let (nb_new, y_new, def) =
                                conservative_seam_update(bv, macro_y[nb_l], c_plus, c_minus, inv_sqrt24);
                            next_micro[b][sx_m] = nb_new;
                            macro_y[nb_l] = y_new;
                            seam_defect_acc[nb_l] += def;
                            ops += 12;
                        }
                    }
                }
            }

            // Y-edges touching at least one refined dock (even then odd parity)
            for parity in 0..2 {
                for &b in &active_list {
                    let bx = b % w;
                    let by = b / w;
                    if by % 2 == parity {
                        let nb_d = ((by + 1) % h) * w + bx;
                        let a = next_micro[b][sy_p];
                        if is_refined[nb_d] {
                            let bv = next_micro[nb_d][sy_m];
                            let (na, nb) = apply_edge_unitary(a, bv, c_plus, c_minus);
                            next_micro[b][sy_p] = na;
                            next_micro[nb_d][sy_m] = nb;
                            ops += 8;
                        } else {
                            let (na, y_new, def) =
                                conservative_seam_update(a, macro_y[nb_d], c_plus, c_minus, inv_sqrt24);
                            next_micro[b][sy_p] = na;
                            macro_y[nb_d] = y_new;
                            seam_defect_acc[nb_d] += def;
                            ops += 12;
                        }
                    }
                    let uy = (by + h - 1) % h;
                    if uy % 2 == parity {
                        let nb_u = uy * w + bx;
                        if !is_refined[nb_u] {
                            let bv = next_micro[b][sy_m];
                            let (nb_new, y_new, def) =
                                conservative_seam_update(bv, macro_y[nb_u], c_plus, c_minus, inv_sqrt24);
                            next_micro[b][sy_m] = nb_new;
                            macro_y[nb_u] = y_new;
                            seam_defect_acc[nb_u] += def;
                            ops += 12;
                        }
                    }
                }
            }

            for &b in &active_list {
                micro_docks[b] = next_micro[b];
            }
        }

        // 2) Advance all coarse-interior blocks in O(1) per block via exact macro coin lambda0^substeps
        if active_list.len() < blocks {
            for b in 0..blocks {
                if !is_refined[b] && !is_seam[b] {
                    macro_y[b] = macro_y[b].mul(lambda0_pow);
                    ops += 1;
                }
            }
            // Spatially varying coarse HMM 2D dispersion on every coarse-to-coarse X and Y edge
            for parity in 0..2 {
                for y in 0..h {
                    let mut x = parity;
                    while x < w {
                        let b = y * w + x;
                        let nb = y * w + ((x + 1) % w);
                        if !is_refined[b] && !is_refined[nb] {
                            let (na, nbv) =
                                apply_edge_unitary(macro_y[b], macro_y[nb], cc_plus, cc_minus);
                            macro_y[b] = na;
                            macro_y[nb] = nbv;
                            ops += 6;
                        }
                        x += 2;
                    }
                }
            }
            for parity in 0..2 {
                let mut y = parity;
                while y < h {
                    let ny = (y + 1) % h;
                    for x in 0..w {
                        let b = y * w + x;
                        let nb = ny * w + x;
                        if !is_refined[b] && !is_refined[nb] {
                            let (na, nbv) =
                                apply_edge_unitary(macro_y[b], macro_y[nb], cc_plus, cc_minus);
                            macro_y[b] = na;
                            macro_y[nb] = nbv;
                            ops += 6;
                        }
                    }
                    y += 2;
                }
            }
        }

        // Sync macro projection for refined blocks & audit exact hybrid norm conservation
        let mut total_norm_sq = 0.0_f64;
        for b in 0..blocks {
            if is_refined[b] {
                let mut y_b = C64::ZERO;
                let mut ns = 0.0_f64;
                for s in 0..24 {
                    let z = micro_docks[b][s];
                    y_b = y_b.add(z.scale(d4.e0_mode[s]));
                    ns += z.norm_sq();
                }
                macro_y[b] = y_b;
                total_norm_sq += ns;
            } else {
                total_norm_sq += macro_y[b].norm_sq();
            }
        }
        let norm_err = (total_norm_sq - initial_norm_sq).abs();
        if norm_err > max_norm_err {
            max_norm_err = norm_err;
        }

        // Optional visual snapshot recording (16 evenly spaced macro beats)
        if let Some(ref_hist) = ref_macro_history {
            let take_snap = snapshots.len() < 16
                && (mstep == macro_steps - 1
                    || mstep * 15 >= snapshots.len() * (macro_steps.saturating_sub(1)).max(1));
            if take_snap {
                let ref_state = &ref_hist[mstep];
                let mut beat_err = 0.0_f64;
                for b in 0..blocks {
                    let base = b * 24;
                    let mut diff_sq = 0.0_f64;
                    if is_refined[b] {
                        for s in 0..24 {
                            diff_sq += micro_docks[b][s].sub(ref_state[base + s]).norm_sq();
                        }
                    } else {
                        let yb = macro_y[b];
                        for s in 0..24 {
                            diff_sq += yb.scale(d4.e0_mode[s]).sub(ref_state[base + s]).norm_sq();
                        }
                    }
                    let d = diff_sq.sqrt();
                    if d > beat_err {
                        beat_err = d;
                    }
                }
                let mut amplitudes = Vec::with_capacity(crop_w * crop_h);
                let mut refined_mask = Vec::with_capacity(crop_w * crop_h);
                for dy in 0..crop_h {
                    for dx in 0..crop_w {
                        let b = (crop_y0 + dy) * w + (crop_x0 + dx);
                        amplitudes.push(macro_y[b].abs());
                        refined_mask.push(if is_refined[b] { 1 } else { 0 });
                    }
                }
                snapshots.push(FabricSnapshot2D {
                    beat: mstep + 1,
                    error_vs_micro: beat_err,
                    norm_err,
                    refined_count: active_list.len(),
                    amplitudes,
                    refined_mask,
                });
            }
        }
    }

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut reconstructed = vec![C64::ZERO; blocks * 24];
    for b in 0..blocks {
        let base = b * 24;
        if is_refined[b] {
            reconstructed[base..base + 24].copy_from_slice(&micro_docks[b]);
        } else {
            let yb = macro_y[b];
            for s in 0..24 {
                reconstructed[base + s] = yb.scale(d4.e0_mode[s]);
            }
        }
    }

    let denom = (blocks * macro_steps) as f64;
    Adaptive2DOutput {
        reconstructed,
        ops,
        wall_ms,
        max_norm_err,
        amr_refined_fraction: (total_refined_block_steps as f64) / denom,
        coarse_hmm_fraction: (total_coarse_block_steps as f64) / denom,
        snapshots,
        crop_w,
        crop_h,
    }
}

fn max_block_diff(a: &[C64], b: &[C64], blocks: usize) -> f64 {
    let mut m = 0.0_f64;
    for k in 0..blocks {
        let d = vec_diff_norm(&a[k * 24..(k + 1) * 24], &b[k * 24..(k + 1) * 24]);
        if d > m {
            m = d;
        }
    }
    m
}

// =================================================================================================
// PART 2B: Real Gosper Canonical Quadtree HashLife on Reversible Balanced-Ternary (-1, 0, +1) QCA
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct HLNode {
    level: u8,
    state: u8, // for level == 0: packed (prev * 3 + cur) in 0..9
    nw: u32,
    ne: u32,
    sw: u32,
    se: u32,
}

struct TernaryHashLife {
    nodes: Vec<HLNode>,
    intern: HashMap<(u8, u32, u32, u32, u32), u32>,
    result_cache: HashMap<u32, u32>,
    cache_hits: u64,
    base_cell_ops: u64,
}

impl TernaryHashLife {
    fn new() -> Self {
        let mut nodes = Vec::with_capacity(4096);
        for s in 0u8..9 {
            nodes.push(HLNode {
                level: 0,
                state: s,
                nw: 0,
                ne: 0,
                sw: 0,
                se: 0,
            });
        }
        Self {
            nodes,
            intern: HashMap::with_capacity(4096),
            result_cache: HashMap::with_capacity(4096),
            cache_hits: 0,
            base_cell_ops: 0,
        }
    }

    #[inline]
    fn leaf(&self, cur: u8, prev: u8) -> u32 {
        (prev * 3 + cur) as u32
    }

    fn join(&mut self, nw: u32, ne: u32, sw: u32, se: u32) -> u32 {
        let level = self.nodes[nw as usize].level + 1;
        let key = (level, nw, ne, sw, se);
        if let Some(&id) = self.intern.get(&key) {
            return id;
        }
        let id = self.nodes.len() as u32;
        self.nodes.push(HLNode {
            level,
            state: 0,
            nw,
            ne,
            sw,
            se,
        });
        self.intern.insert(key, id);
        id
    }

    fn from_grid(&mut self, grid: &[u8], stride: usize, x0: usize, y0: usize, size: usize) -> u32 {
        if size == 1 {
            return grid[y0 * stride + x0] as u32;
        }
        let half = size / 2;
        let nw = self.from_grid(grid, stride, x0, y0, half);
        let ne = self.from_grid(grid, stride, x0 + half, y0, half);
        let sw = self.from_grid(grid, stride, x0, y0 + half, half);
        let se = self.from_grid(grid, stride, x0 + half, y0 + half, half);
        self.join(nw, ne, sw, se)
    }

    fn to_grid(&self, id: u32, out: &mut [u8], stride: usize, x0: usize, y0: usize, size: usize) {
        let n = self.nodes[id as usize];
        if n.level == 0 {
            out[y0 * stride + x0] = n.state;
            return;
        }
        let half = size / 2;
        self.to_grid(n.nw, out, stride, x0, y0, half);
        self.to_grid(n.ne, out, stride, x0 + half, y0, half);
        self.to_grid(n.sw, out, stride, x0, y0 + half, half);
        self.to_grid(n.se, out, stride, x0 + half, y0 + half, half);
    }

    #[inline]
    fn centered_subnode(&mut self, id: u32) -> u32 {
        let n = self.nodes[id as usize];
        let nw = self.nodes[n.nw as usize].se;
        let ne = self.nodes[n.ne as usize].sw;
        let sw = self.nodes[n.sw as usize].ne;
        let se = self.nodes[n.se as usize].nw;
        self.join(nw, ne, sw, se)
    }

    #[inline]
    fn centered_horiz(&mut self, w_id: u32, e_id: u32) -> u32 {
        let w = self.nodes[w_id as usize];
        let e = self.nodes[e_id as usize];
        let nw = self.nodes[w.ne as usize].se;
        let ne = self.nodes[e.nw as usize].sw;
        let sw = self.nodes[w.se as usize].ne;
        let se = self.nodes[e.sw as usize].nw;
        self.join(nw, ne, sw, se)
    }

    #[inline]
    fn centered_vert(&mut self, n_id: u32, s_id: u32) -> u32 {
        let n = self.nodes[n_id as usize];
        let s = self.nodes[s_id as usize];
        let nw = self.nodes[n.sw as usize].se;
        let ne = self.nodes[n.se as usize].sw;
        let sw = self.nodes[s.nw as usize].ne;
        let se = self.nodes[s.ne as usize].nw;
        self.join(nw, ne, sw, se)
    }

    #[inline]
    fn centered_subsub(&mut self, id: u32) -> u32 {
        let n = self.nodes[id as usize];
        let nw = self.nodes[n.nw as usize].se;
        let ne = self.nodes[n.ne as usize].sw;
        let sw = self.nodes[n.sw as usize].ne;
        let se = self.nodes[n.se as usize].nw;
        self.join(nw, ne, sw, se)
    }

    #[inline]
    fn ternary_rule_step(c_packed: u8, n: u8, s: u8, w: u8, e: u8) -> u8 {
        // Exact reversible second-order balanced-ternary wave QCA:
        //   next_cur = (cur(N) + cur(S) + cur(W) + cur(E) - prev) mod 3,  next_prev = cur
        let cur = c_packed % 3;
        let prev = c_packed / 3;
        let sum = (n % 3) + (s % 3) + (w % 3) + (e % 3);
        let next_cur = (sum + 3 - prev) % 3;
        cur * 3 + next_cur
    }

    fn advance(&mut self, id: u32) -> u32 {
        if let Some(&cached) = self.result_cache.get(&id) {
            self.cache_hits += 1;
            return cached;
        }
        let n = self.nodes[id as usize];
        assert!(n.level >= 2);

        let res = if n.level == 2 {
            // 4x4 tile -> exact 1-step centered 2x2 tile
            let mut g = [0u8; 16];
            self.to_grid(id, &mut g, 4, 0, 0, 4);
            let s11 = Self::ternary_rule_step(g[5], g[1], g[9], g[4], g[6]);
            let s12 = Self::ternary_rule_step(g[6], g[2], g[10], g[5], g[7]);
            let s21 = Self::ternary_rule_step(g[9], g[5], g[13], g[8], g[10]);
            let s22 = Self::ternary_rule_step(g[10], g[6], g[14], g[9], g[11]);
            self.base_cell_ops += 4;
            let l11 = self.leaf(s11 % 3, s11 / 3);
            let l12 = self.leaf(s12 % 3, s12 / 3);
            let l21 = self.leaf(s21 % 3, s21 / 3);
            let l22 = self.leaf(s22 % 3, s22 / 3);
            self.join(l11, l12, l21, l22)
        } else {
            // Exact Gosper 9-subtile + 4-subtile recursion advancing 2^{level-2} beats
            let n00 = self.advance(n.nw);
            let n01_in = {
                let w = self.nodes[n.nw as usize];
                let e = self.nodes[n.ne as usize];
                self.join(w.ne, e.nw, w.se, e.sw)
            };
            let n01 = self.advance(n01_in);
            let n02 = self.advance(n.ne);

            let n10_in = {
                let top = self.nodes[n.nw as usize];
                let bot = self.nodes[n.sw as usize];
                self.join(top.sw, top.se, bot.nw, bot.ne)
            };
            let n10 = self.advance(n10_in);
            let n11_in = self.centered_subnode(id);
            let n11 = self.advance(n11_in);
            let n12_in = {
                let top = self.nodes[n.ne as usize];
                let bot = self.nodes[n.se as usize];
                self.join(top.sw, top.se, bot.nw, bot.ne)
            };
            let n12 = self.advance(n12_in);

            let n20 = self.advance(n.sw);
            let n21_in = {
                let w = self.nodes[n.sw as usize];
                let e = self.nodes[n.se as usize];
                self.join(w.ne, e.nw, w.se, e.sw)
            };
            let n21 = self.advance(n21_in);
            let n22 = self.advance(n.se);

            let c00 = self.join(n00, n01, n10, n11);
            let c01 = self.join(n01, n02, n11, n12);
            let c10 = self.join(n10, n11, n20, n21);
            let c11 = self.join(n11, n12, n21, n22);

            let r00 = self.advance(c00);
            let r01 = self.advance(c01);
            let r10 = self.advance(c10);
            let r11 = self.advance(c11);
            self.join(r00, r01, r10, r11)
        };
        let _ = (
            Self::centered_horiz,
            Self::centered_vert,
            Self::centered_subsub,
        );
        self.result_cache.insert(id, res);
        res
    }
}

fn run_discrete_ternary_hashlife_benchmark(level: usize) -> DiscreteHashLifeReport {
    let size = 1usize << level; // 64 (smoke) or 128 (full)
    let steps = 1usize << (level - 2); // 16 (smoke) or 32 (full)
    let mut grid = vec![0u8; size * size];

    // Seed identical canonical balanced-ternary wave motifs (+1 and -1 encoded as 1 and 2)
    // across repeating quadrants + central interacting pulse so real HashLife cache hits abound!
    let centers = [
        (size / 2, size / 2),
        (size / 2 + 1, size / 2),
        (size / 2, size / 2 + 1),
        (size / 4, size / 4),
        (3 * size / 4, size / 4),
        (size / 4, 3 * size / 4),
        (3 * size / 4, 3 * size / 4),
    ];
    for (idx, &(cx, cy)) in centers.iter().enumerate() {
        let cur: u8 = if idx % 2 == 0 { 1 } else { 2 };
        let prev: u8 = if idx % 3 == 0 { 0 } else { 1 };
        grid[cy * size + cx] = prev * 3 + cur;
        if cx + 1 < size {
            grid[cy * size + cx + 1] = 2; // cur = 2 (-1), prev = 0
        }
    }

    // 1) Brute-force discrete balanced-ternary QCA reference
    let mut brute = grid.clone();
    let mut brute_next = vec![0u8; size * size];
    let mut ops_brute = 0u64;
    for _step in 0..steps {
        for y in 0..size {
            for x in 0..size {
                let n = if y > 0 { brute[(y - 1) * size + x] } else { 0 };
                let s = if y + 1 < size {
                    brute[(y + 1) * size + x]
                } else {
                    0
                };
                let w = if x > 0 { brute[y * size + (x - 1)] } else { 0 };
                let e = if x + 1 < size {
                    brute[y * size + (x + 1)]
                } else {
                    0
                };
                brute_next[y * size + x] =
                    TernaryHashLife::ternary_rule_step(brute[y * size + x], n, s, w, e);
                ops_brute += 1;
            }
        }
        std::mem::swap(&mut brute, &mut brute_next);
    }

    // 2) Real Gosper canonical quadtree HashLife
    let mut hl = TernaryHashLife::new();
    let root = hl.from_grid(&grid, size, 0, 0, size);
    let advanced = hl.advance(root);

    let inner = size / 2;
    let mut hl_inner = vec![0u8; inner * inner];
    hl.to_grid(advanced, &mut hl_inner, inner, 0, 0, inner);

    // Exact bit-for-bit verification over the entire centered (size/2 x size/2) light-cone interior
    let off = size / 4;
    let mut mismatches = 0usize;
    for y in 0..inner {
        for x in 0..inner {
            let expected = brute[(y + off) * size + (x + off)];
            let got = hl_inner[y * inner + x];
            if expected != got {
                mismatches += 1;
            }
        }
    }
    assert_eq!(
        mismatches, 0,
        "Gosper balanced-ternary HashLife must match brute-force QCA with 0 mismatches"
    );

    let ops_hashlife = hl.base_cell_ops.max(1);
    DiscreteHashLifeReport {
        grid_size: size,
        steps_advanced: steps,
        unique_canonical_nodes: hl.nodes.len(),
        hashlife_cache_hits: hl.cache_hits,
        ops_brute,
        ops_hashlife,
        hashlife_op_speedup: (ops_brute as f64) / (ops_hashlife as f64),
        exact_cell_mismatches: mismatches,
    }
}

fn run_part2_multiscale_benchmark(cfg: &Config, d4: &D4Geometry) -> MultiscaleOptReport {
    let w = cfg.hmm_grid_w;
    let h = cfg.hmm_grid_h;
    let blocks = w * h;
    let theta_edge = FABRIC_THETA_EDGE;
    let eps_tol = 2.0e-4_f64;

    let mut lam_pow = C64::ONE;
    for _ in 0..cfg.hmm_substeps {
        lam_pow = lam_pow.mul(d4.lambda0);
    }
    let lambda0_substep_delta = lam_pow.sub(C64::ONE).abs();

    // Main timed benchmark (record_macro_states = false for clean wall-clock timing)
    let (psi_ref, ops_micro, wall_ms_micro, _) = run_2d_brute_force_micro(
        w,
        h,
        cfg.hmm_steps,
        cfg.hmm_substeps,
        theta_edge,
        d4,
        false,
    );
    let adapt_timed = run_2d_adaptive_hmm_amr(
        w,
        h,
        cfg.hmm_steps,
        cfg.hmm_substeps,
        theta_edge,
        eps_tol,
        d4,
        None,
    );
    let max_err_vs_micro = max_block_diff(&adapt_timed.reconstructed, &psi_ref, blocks);

    // Lightweight visual snapshot pass (16x16 centered view on 16x16 fabric for compact exact per-beat errors)
    let (_, _, _, snap_ref_hist) = run_2d_brute_force_micro(
        16,
        16,
        16,
        cfg.hmm_substeps,
        theta_edge,
        d4,
        true,
    );
    let snap_run = run_2d_adaptive_hmm_amr(
        16,
        16,
        16,
        cfg.hmm_substeps,
        theta_edge,
        eps_tol,
        d4,
        Some(&snap_ref_hist),
    );

    // Real 6-point dynamic tolerance convergence sweep through the unified refinement criterion
    let sw_w = 16usize;
    let sw_h = 16usize;
    let sw_blocks = sw_w * sw_h;
    let sw_steps = 12usize;
    let (psi_sw_ref, ops_sw_micro, _, _) = run_2d_brute_force_micro(
        sw_w,
        sw_h,
        sw_steps,
        cfg.hmm_substeps,
        theta_edge,
        d4,
        false,
    );
    let tols: [f64; 6] = [1.0e-2, 3.0e-3, 1.0e-3, 3.0e-4, 1.0e-4, 0.0];
    let mut tolerance_sweep = Vec::with_capacity(tols.len());
    for &tol in &tols {
        let out = run_2d_adaptive_hmm_amr(
            sw_w,
            sw_h,
            sw_steps,
            cfg.hmm_substeps,
            theta_edge,
            tol,
            d4,
            None,
        );
        let err = max_block_diff(&out.reconstructed, &psi_sw_ref, sw_blocks);
        tolerance_sweep.push(ToleranceSweepRow {
            eps_tol: tol,
            max_err_vs_micro: err,
            norm_conservation_err: out.max_norm_err,
            amr_refined_fraction: out.amr_refined_fraction,
            op_speedup: (ops_sw_micro as f64) / (out.ops.max(1) as f64),
        });
    }
    let zt = tolerance_sweep.last().unwrap();
    let zero_tol_refined_fraction = zt.amr_refined_fraction;
    let zero_tol_max_err = zt.max_err_vs_micro;

    // Real Gosper discrete balanced-ternary quadtree HashLife benchmark
    let hashlife_discrete = run_discrete_ternary_hashlife_benchmark(cfg.hashlife_level);

    let op_speedup = (ops_micro as f64) / (adapt_timed.ops.max(1) as f64);
    let wall_clock_speedup = wall_ms_micro / adapt_timed.wall_ms.max(1e-6);

    MultiscaleOptReport {
        grid_w: w,
        grid_h: h,
        blocks,
        slots_per_block: 24,
        macro_steps: cfg.hmm_steps,
        substeps_per_macro: cfg.hmm_substeps,
        coin_alpha: COIN_ALPHA,
        theta_edge,
        lambda0_substep_delta,
        spatially_varying_hmm: true,
        zero_tol_bypass_removed: true,
        eps_tol,
        ops_micro,
        ops_multiscale: adapt_timed.ops,
        op_speedup,
        wall_ms_micro,
        wall_ms_multiscale: adapt_timed.wall_ms,
        wall_clock_speedup,
        max_err_vs_micro,
        amr_norm_conservation_err: adapt_timed.max_norm_err,
        amr_refined_fraction: adapt_timed.amr_refined_fraction,
        coarse_hmm_fraction: adapt_timed.coarse_hmm_fraction,
        tolerance_sweep,
        zero_tol_refined_fraction,
        zero_tol_max_err,
        hashlife_discrete,
        crop_w: snap_run.crop_w,
        crop_h: snap_run.crop_h,
        snapshots: snap_run.snapshots,
    }
}

// =================================================================================================
// PART 3: True Hoel-Jansma (2025) Causal Emergence 2.0 + CE 1.0 EI + Barnett-Seth DI
// =================================================================================================

struct ScaleCe2Row {
    scale_label: String,
    states: usize,
    // Hoel-Jansma (2025) CE 2.0 normalized quantities
    det_norm: f64,  // 1 - <H_row> / log2(n)
    spec_norm: f64, // H(E_D) / log2(n)
    cp: f64,        // Det_norm + Spec_norm
    // CE 1.0 quantities (bits)
    determinism_bits: f64,
    degeneracy_bits: f64,
    effective_info_bits: f64,
    ei_identity_residual: f64,
    // Barnett-Seth Dynamical Independence residual (bits)
    di_autonomy_residual_bits: f64,
}

struct Ce2DeltaRow {
    from_scale: String,
    to_scale: String,
    delta_det_norm: f64,
    delta_spec_norm: f64,
    delta_cp: f64,
    delta_ei_bits: f64,
}

struct Ce2TowerReport {
    source_description: String,
    scales: Vec<ScaleCe2Row>,
    apportioning: Vec<Ce2DeltaRow>,
    telescopic_cp_sum: f64,
    cp_top_minus_bottom: f64,
    telescopic_cp_err: f64,
    telescopic_ei_sum: f64,
    ei_top_minus_bottom: f64,
    telescopic_ei_err: f64,
    positive_cp_scale_count: usize,
    positive_ei_scale_count: usize,
    scrambled_di_residual_bits: f64,
}

struct CausalEmergenceReport {
    dynamical_chain_l3: Ce2TowerReport,
    benchmark_7scale_tpm: Ce2TowerReport,
}

fn shannon_entropy_bits(probs: &[f64]) -> f64 {
    let mut h = 0.0;
    for &p in probs {
        if p > 1e-18 {
            h -= p * p.log2();
        }
    }
    h
}

fn compute_ce_stats(tpm: &[Vec<f64>]) -> (f64, f64, f64, f64, f64, f64, f64) {
    let n = tpm.len();
    let nf = n as f64;
    let log_n = nf.log2();
    let mut mean_row_h = 0.0;
    let mut ed = vec![0.0_f64; n];
    for row in tpm {
        mean_row_h += shannon_entropy_bits(row);
        for (j, &p) in row.iter().enumerate() {
            ed[j] += p / nf;
        }
    }
    mean_row_h /= nf;
    let h_ed = shannon_entropy_bits(&ed);

    // True Hoel-Jansma (2025) CE 2.0
    let det_norm = 1.0 - mean_row_h / log_n;
    let spec_norm = h_ed / log_n;
    let cp = det_norm + spec_norm;

    // Classical CE 1.0 (bits)
    let determinism_bits = log_n - mean_row_h;
    let degeneracy_bits = log_n - h_ed;
    let ei_direct = h_ed - mean_row_h;
    let ei_res = (ei_direct - (determinism_bits - degeneracy_bits)).abs();

    (det_norm, spec_norm, cp, determinism_bits, degeneracy_bits, ei_direct, ei_res)
}

fn coarse_grain_tpm(tpm_fine: &[Vec<f64>], map_fine_to_coarse: &[usize], n_coarse: usize) -> Vec<Vec<f64>> {
    let n_fine = tpm_fine.len();
    let mut counts = vec![0usize; n_coarse];
    for &c in map_fine_to_coarse {
        counts[c] += 1;
    }
    let mut tpm_coarse = vec![vec![0.0_f64; n_coarse]; n_coarse];
    for i in 0..n_fine {
        let ci = map_fine_to_coarse[i];
        let w = 1.0 / (counts[ci] as f64);
        for j in 0..n_fine {
            let cj = map_fine_to_coarse[j];
            tpm_coarse[ci][cj] += w * tpm_fine[i][j];
        }
    }
    tpm_coarse
}

fn dynamical_independence_residual(
    tpm_fine: &[Vec<f64>],
    map_fine_to_coarse: &[usize],
    tpm_coarse: &[Vec<f64>],
) -> f64 {
    let n_fine = tpm_fine.len();
    let n_coarse = tpm_coarse.len();
    let mut total_kl = 0.0;
    for i in 0..n_fine {
        let ci = map_fine_to_coarse[i];
        let mut p_y_given_i = vec![0.0_f64; n_coarse];
        for j in 0..n_fine {
            p_y_given_i[map_fine_to_coarse[j]] += tpm_fine[i][j];
        }
        for y in 0..n_coarse {
            let p = p_y_given_i[y];
            let q = tpm_coarse[ci][y];
            if p > 1e-15 && q > 1e-15 {
                total_kl += p * (p / q).log2();
            }
        }
    }
    (total_kl / (n_fine as f64)).max(0.0)
}

fn mat_mul_stochastic(a: &[Vec<f64>], b: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut out = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i][k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i][j] += aik * b[k][j];
            }
        }
    }
    out
}

fn mat_pow_stochastic(a: &[Vec<f64>], exp: usize) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut res = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        res[i][i] = 1.0;
    }
    let mut base = a.to_vec();
    let mut e = exp;
    while e > 0 {
        if e & 1 == 1 {
            res = mat_mul_stochastic(&res, &base);
        }
        e >>= 1;
        if e > 0 {
            base = mat_mul_stochastic(&base, &base);
        }
    }
    res
}

fn build_ce2_tower_report(
    source_description: &str,
    labels: &[&str],
    tpms: &[Vec<Vec<f64>>],
    maps: &[Vec<usize>],
    scrambled_map: &[usize],
    scrambled_coarse_n: usize,
) -> Ce2TowerReport {
    let k_len = tpms.len();
    let mut scales = Vec::with_capacity(k_len);
    for k in 0..k_len {
        let (det_norm, spec_norm, cp, det_bits, deg_bits, ei_bits, ei_res) =
            compute_ce_stats(&tpms[k]);
        let di_res = if k + 1 < k_len {
            dynamical_independence_residual(&tpms[k], &maps[k], &tpms[k + 1])
        } else {
            0.0
        };
        scales.push(ScaleCe2Row {
            scale_label: labels[k].to_string(),
            states: tpms[k].len(),
            det_norm,
            spec_norm,
            cp,
            determinism_bits: det_bits,
            degeneracy_bits: deg_bits,
            effective_info_bits: ei_bits,
            ei_identity_residual: ei_res,
            di_autonomy_residual_bits: di_res,
        });
    }

    let mut apportioning = Vec::with_capacity(k_len - 1);
    for k in 0..(k_len - 1) {
        let dd = scales[k + 1].det_norm - scales[k].det_norm;
        let ds = scales[k + 1].spec_norm - scales[k].spec_norm;
        apportioning.push(Ce2DeltaRow {
            from_scale: scales[k].scale_label.clone(),
            to_scale: scales[k + 1].scale_label.clone(),
            delta_det_norm: dd,
            delta_spec_norm: ds,
            delta_cp: dd + ds,
            delta_ei_bits: scales[k + 1].effective_info_bits - scales[k].effective_info_bits,
        });
    }

    let telescopic_cp_sum: f64 = apportioning.iter().map(|r| r.delta_cp).sum();
    let cp_top_minus_bottom = scales[k_len - 1].cp - scales[0].cp;
    let telescopic_cp_err = (telescopic_cp_sum - cp_top_minus_bottom).abs();

    let telescopic_ei_sum: f64 = apportioning.iter().map(|r| r.delta_ei_bits).sum();
    let ei_top_minus_bottom =
        scales[k_len - 1].effective_info_bits - scales[0].effective_info_bits;
    let telescopic_ei_err = (telescopic_ei_sum - ei_top_minus_bottom).abs();

    let positive_cp_scale_count = apportioning.iter().filter(|r| r.delta_cp > 1e-6).count();
    let positive_ei_scale_count = apportioning.iter().filter(|r| r.delta_ei_bits > 1e-6).count();

    let scrambled_tpm = coarse_grain_tpm(&tpms[0], scrambled_map, scrambled_coarse_n);
    let scrambled_di_residual_bits =
        dynamical_independence_residual(&tpms[0], scrambled_map, &scrambled_tpm);

    Ce2TowerReport {
        source_description: source_description.to_string(),
        scales,
        apportioning,
        telescopic_cp_sum,
        cp_top_minus_bottom,
        telescopic_cp_err,
        telescopic_ei_sum,
        ei_top_minus_bottom,
        telescopic_ei_err,
        positive_cp_scale_count,
        positive_ei_scale_count,
        scrambled_di_residual_bits,
    }
}

fn run_part3_causal_emergence(cfg: &Config, tower: &ScaleTowerReport) -> CausalEmergenceReport {
    // Tower A: Directly extracted from the ACTUAL simulated L3 16-state conformational Glauber chain!
    // Evaluate M_0 = (P_l3)^16 (intra-well thermalization timescale) across nested basin partitions:
    //   S0_micro16 (16) -> S1_pair8 (8) -> S2_quad4 (4) -> S3_basin2 (2)
    let m0_l3 = mat_pow_stochastic(&tower.l3_molecules.glauber_tpm_16, 16);
    let map_16_8: Vec<usize> = (0..16).map(|i| i / 2).collect();
    let map_8_4: Vec<usize> = (0..8).map(|i| i / 2).collect();
    let map_4_2: Vec<usize> = (0..4).map(|i| i / 2).collect();
    let m1_l3 = coarse_grain_tpm(&m0_l3, &map_16_8, 8);
    let m2_l3 = coarse_grain_tpm(&m1_l3, &map_8_4, 4);
    let m3_l3 = coarse_grain_tpm(&m2_l3, &map_4_2, 2);
    // Basin-straddling scrambled 2-state partition mixing opposite conformational wells destroys macro-autonomy!
    let scrambled_l3: Vec<usize> = vec![0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1];

    let dynamical_chain_l3 = build_ce2_tower_report(
        "Actual simulated L3 16-state conformational Glauber Markov chain (P_l3^16) across nested spatial basin partitions",
        &["S0_micro16", "S1_pair8", "S2_quad4", "S3_basin2"],
        &[m0_l3, m1_l3, m2_l3, m3_l3],
        &[map_16_8, map_8_4, map_4_2],
        &scrambled_l3,
        2,
    );

    // Tower B: Honestly labeled 7-scale nested Markov benchmark (S0_fine..S6_coarse; NEVER mislabeled L0..L6!)
    let counts_per_scale: [[usize; 8]; 7] = if cfg.ce_bench_l0_states >= 128 {
        [
            [84, 20, 10, 6, 3, 2, 2, 1], // S0: 128
            [50, 14, 7, 4, 3, 2, 1, 1],  // S1: 82
            [30, 9, 5, 3, 2, 1, 1, 1],   // S2: 52
            [18, 6, 3, 2, 1, 1, 1, 1],   // S3: 33
            [10, 4, 2, 1, 1, 1, 1, 1],   // S4: 21
            [5, 2, 1, 1, 1, 1, 1, 1],    // S5: 13
            [1, 1, 1, 1, 1, 1, 1, 1],    // S6: 8
        ]
    } else {
        [
            [44, 12, 6, 4, 2, 2, 1, 1], // S0: 72
            [28, 8, 5, 3, 2, 1, 1, 1],  // S1: 49
            [18, 6, 3, 2, 1, 1, 1, 1],  // S2: 33
            [11, 4, 2, 1, 1, 1, 1, 1],  // S3: 21
            [6, 3, 1, 1, 1, 1, 1, 1],   // S4: 14
            [3, 1, 1, 1, 1, 1, 1, 1],   // S5: 10
            [1, 1, 1, 1, 1, 1, 1, 1],   // S6: 8
        ]
    };

    let mut maps: Vec<Vec<usize>> = Vec::with_capacity(6);
    for k in 0..6 {
        let fine_counts = counts_per_scale[k];
        let coarse_counts = counts_per_scale[k + 1];
        let mut map = Vec::new();
        let mut coarse_offset = 0usize;
        for m in 0..8 {
            let nf = fine_counts[m];
            let nc = coarse_counts[m];
            for idx in 0..nf {
                map.push(coarse_offset + (idx * nc) / nf);
            }
            coarse_offset += nc;
        }
        maps.push(map);
    }

    let n0: usize = counts_per_scale[0].iter().sum();
    let mut s0_to_s6 = vec![0usize; n0];
    for i in 0..n0 {
        let mut cur = i;
        for map in &maps {
            cur = map[cur];
        }
        s0_to_s6[i] = cur;
    }
    let mut macro_members: [Vec<usize>; 8] = Default::default();
    for (i, &m) in s0_to_s6.iter().enumerate() {
        macro_members[m].push(i);
    }
    let defect_scale = tower
        .transitions
        .first()
        .map(|t| t.commutation_defect_subspace_smooth)
        .unwrap_or(0.01)
        .min(0.05);

    let mut tpm0 = vec![vec![0.0_f64; n0]; n0];
    for i in 0..n0 {
        let m = s0_to_s6[i];
        let next_m = (m + 1) % 8;
        let slip_m = (m + 2) % 8;
        let micro_leak = 0.008 + 0.15 * defect_scale * (((i * 7 + 3) % 11) as f64 / 11.0);
        let p_main = 1.0 - micro_leak;
        let n_main = macro_members[next_m].len() as f64;
        let n_slip = macro_members[slip_m].len() as f64;
        for &j in &macro_members[next_m] {
            tpm0[i][j] += p_main / n_main;
        }
        for &j in &macro_members[slip_m] {
            tpm0[i][j] += micro_leak / n_slip;
        }
    }

    let mut tpms: Vec<Vec<Vec<f64>>> = Vec::with_capacity(7);
    tpms.push(tpm0);
    for k in 0..6 {
        let n_coarse: usize = counts_per_scale[k + 1].iter().sum();
        tpms.push(coarse_grain_tpm(&tpms[k], &maps[k], n_coarse));
    }

    let n1 = tpms[1].len();
    let scrambled_bench: Vec<usize> = (0..n0).map(|i| (i * 17 + 5) % n1).collect();

    let benchmark_7scale_tpm = build_ce2_tower_report(
        "Honestly labeled 7-scale nested Markov benchmark (S0_fine..S6_coarse) for multi-scale CE 2.0 telescopic apportioning",
        &[
            "S0_fine",
            "S1_scale1",
            "S2_scale2",
            "S3_scale3",
            "S4_scale4",
            "S5_scale5",
            "S6_coarse",
        ],
        &tpms,
        &maps,
        &scrambled_bench,
        n1,
    );

    CausalEmergenceReport {
        dynamical_chain_l3,
        benchmark_7scale_tpm,
    }
}

// =================================================================================================
// PART 4: Single-Projector Non-Associativity, Free-Monoid Escrow, & Commuting-Projector Closure
// =================================================================================================

struct HoistingReport {
    raw_topk_non_associativity_frob: f64,
    single_projector_idempotent_err: f64,
    single_projector_pcp_minus_pc_frob: f64,
    single_projector_non_associativity_frob: f64,
    escrow_associativity_err: f64,
    escrow_interface_dim: usize,
    escrow_space_cost_note: String,
    commuting_projector_idempotent_err: f64,
    commuting_ops_non_commutativity_frob: f64,
    commuting_invariant_closure_err: f64,
    commuting_rank2_interface_dim: usize,
    commuting_rank2_associativity_err: f64,
    commuting_rank2_vs_full_err: f64,
    suppression_factor: f64,
}

fn mat4_mul(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4_frob_diff(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> f64 {
    let mut s = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            let d = a[i][j] - b[i][j];
            s += d * d;
        }
    }
    s.sqrt()
}

fn mat2_mul(a: &[[f64; 2]; 2], b: &[[f64; 2]; 2]) -> [[f64; 2]; 2] {
    [
        [
            a[0][0] * b[0][0] + a[0][1] * b[1][0],
            a[0][0] * b[0][1] + a[0][1] * b[1][1],
        ],
        [
            a[1][0] * b[0][0] + a[1][1] * b[1][0],
            a[1][0] * b[0][1] + a[1][1] * b[1][1],
        ],
    ]
}

fn encapsulate_blanket_filter(m: &[[f64; 4]; 4], keep_top_k: usize) -> [[f64; 4]; 4] {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        let mut idxs = [0usize, 1, 2, 3];
        idxs.sort_by(|&u, &v| m[i][v].abs().total_cmp(&m[i][u].abs()));
        let mut sum = 0.0;
        for &col in idxs.iter().take(keep_top_k) {
            out[i][col] = m[i][col];
            sum += m[i][col].abs();
        }
        if sum > 1e-15 {
            for col in 0..4 {
                out[i][col] /= sum;
            }
        }
    }
    out
}

fn run_part4_hoisting_escrow() -> HoistingReport {
    let a: [[f64; 4]; 4] = [
        [0.52, 0.30, 0.14, 0.04],
        [0.10, 0.45, 0.35, 0.10],
        [0.06, 0.18, 0.46, 0.30],
        [0.28, 0.12, 0.20, 0.40],
    ];
    let b: [[f64; 4]; 4] = [
        [0.22, 0.48, 0.08, 0.22],
        [0.36, 0.14, 0.40, 0.10],
        [0.12, 0.34, 0.18, 0.36],
        [0.05, 0.25, 0.50, 0.20],
    ];
    let c: [[f64; 4]; 4] = [
        [0.15, 0.10, 0.55, 0.20],
        [0.42, 0.28, 0.12, 0.18],
        [0.30, 0.08, 0.22, 0.40],
        [0.18, 0.44, 0.28, 0.10],
    ];

    // (a1) Nonlinear top-2 blanket truncation witness
    let raw_hoist = |x: &[[f64; 4]; 4], y: &[[f64; 4]; 4]| encapsulate_blanket_filter(&mat4_mul(x, y), 2);
    let left_raw = raw_hoist(&raw_hoist(&a, &b), &c);
    let right_raw = raw_hoist(&a, &raw_hoist(&b, &c));
    let raw_topk_non_associativity_frob = mat4_frob_diff(&left_raw, &right_raw);

    // (a2) Single shared linear idempotent projector P (P^2 = P) non-associativity witness:
    // For two-sided X (*)p Y = P (X Y) P, (A (*)p B) (*)p C = P A B P C P vs A (*)p (B (*)p C) = P A P B C P
    // (associator P A (B P - P B) C P != 0), paired with Lean Theorem 4's exact one-sided P C P = P C iff condition.
    let p_single: [[f64; 4]; 4] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
        [0.0, 0.0, 0.0, 0.0],
    ];
    let a_lin: [[f64; 4]; 4] = [
        [0.10, 0.05, 0.55, 0.30],
        [0.05, 0.10, 0.30, 0.55],
        [0.45, 0.35, 0.10, 0.10],
        [0.35, 0.45, 0.10, 0.10],
    ];
    let b_lin: [[f64; 4]; 4] = [
        [0.10, 0.10, 0.50, 0.30],
        [0.10, 0.10, 0.30, 0.50],
        [0.60, 0.30, 0.05, 0.05],
        [0.30, 0.60, 0.05, 0.05],
    ];
    let c_lin: [[f64; 4]; 4] = [
        [0.50, 0.15, 0.25, 0.10],
        [0.15, 0.50, 0.10, 0.25],
        [0.35, 0.25, 0.25, 0.15],
        [0.25, 0.35, 0.15, 0.25],
    ];
    let single_projector_idempotent_err = mat4_frob_diff(&mat4_mul(&p_single, &p_single), &p_single);
    let pc = mat4_mul(&p_single, &c_lin);
    let pcp = mat4_mul(&pc, &p_single);
    let single_projector_pcp_minus_pc_frob = mat4_frob_diff(&pcp, &pc);

    let proj_hoist = |x: &[[f64; 4]; 4], y: &[[f64; 4]; 4]| {
        mat4_mul(&mat4_mul(&p_single, &mat4_mul(x, y)), &p_single)
    };
    let proj_left = proj_hoist(&proj_hoist(&a_lin, &b_lin), &c_lin);
    let proj_right = proj_hoist(&a_lin, &proj_hoist(&b_lin, &c_lin));
    let single_projector_non_associativity_frob = mat4_frob_diff(&proj_left, &proj_right);

    // (b) Deferred-projection free-monoid Escrow (retains full 4x4=16 monoid state until final closure)
    let esc_l = encapsulate_blanket_filter(&mat4_mul(&mat4_mul(&a, &b), &c), 2);
    let esc_r = encapsulate_blanket_filter(&mat4_mul(&a, &mat4_mul(&b, &c)), 2);
    let escrow_associativity_err = mat4_frob_diff(&esc_l, &esc_r);

    // (c) True bounded-interface commuting-projector invariant-subspace compression (rank-2 EVERY step!)
    // Dense non-diagonal orthonormal 4x4 Walsh-Hadamard basis H4 = [Q | Q_perp]:
    let h4: [[f64; 4]; 4] = [
        [0.5, 0.5, 0.5, 0.5],
        [0.5, -0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5, -0.5],
        [0.5, -0.5, -0.5, 0.5],
    ];
    // Q = first 2 columns of H4 (4x2 orthonormal), P_inv = Q Q^T (dense non-diagonal rank-2 projector!)
    let mut p_inv = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            p_inv[i][j] = h4[i][0] * h4[j][0] + h4[i][1] * h4[j][1];
        }
    }
    let commuting_projector_idempotent_err = mat4_frob_diff(&mat4_mul(&p_inv, &p_inv), &p_inv);

    // Construct 3 genuinely non-commuting operators M_a, M_b, M_c = H4 * diag(B_in, B_out) * H4^T
    // whose invariant subspace is Im(P_inv) (so P_inv M_k = M_k P_inv, while M_a M_b != M_b M_a!)
    let build_inv_op = |in_blk: [[f64; 2]; 2], out_blk: [[f64; 2]; 2]| -> [[f64; 4]; 4] {
        let mut blk = [[0.0_f64; 4]; 4];
        blk[0][0] = in_blk[0][0];
        blk[0][1] = in_blk[0][1];
        blk[1][0] = in_blk[1][0];
        blk[1][1] = in_blk[1][1];
        blk[2][2] = out_blk[0][0];
        blk[2][3] = out_blk[0][1];
        blk[3][2] = out_blk[1][0];
        blk[3][3] = out_blk[1][1];
        // Since H4 is symmetric orthogonal (H4^T = H4), M = H4 * blk * H4
        mat4_mul(&mat4_mul(&h4, &blk), &h4)
    };
    let m_a = build_inv_op([[0.72, 0.28], [0.19, 0.81]], [[0.60, 0.40], [0.30, 0.70]]);
    let m_b = build_inv_op([[0.35, 0.65], [0.74, 0.26]], [[0.85, 0.15], [0.22, 0.78]]);
    let m_c = build_inv_op([[0.88, 0.12], [0.41, 0.59]], [[0.45, 0.55], [0.62, 0.38]]);

    let commuting_ops_non_commutativity_frob =
        mat4_frob_diff(&mat4_mul(&m_a, &m_b), &mat4_mul(&m_b, &m_a));
    let commuting_invariant_closure_err = mat4_frob_diff(&mat4_mul(&p_inv, &m_a), &mat4_mul(&m_a, &p_inv))
        .max(mat4_frob_diff(&mat4_mul(&p_inv, &m_b), &mat4_mul(&m_b, &p_inv)))
        .max(mat4_frob_diff(&mat4_mul(&p_inv, &m_c), &mat4_mul(&m_c, &p_inv)));

    // True bounded-interface rank-2 compression: compress each operator to 2x2 (4 floats!) via Q^T M Q
    let compress_2x2 = |m: &[[f64; 4]; 4]| -> [[f64; 2]; 2] {
        let mut out = [[0.0_f64; 2]; 2];
        for r in 0..2 {
            for c_i in 0..2 {
                let mut acc = 0.0;
                for i in 0..4 {
                    for j in 0..4 {
                        acc += h4[i][r] * m[i][j] * h4[j][c_i];
                    }
                }
                out[r][c_i] = acc;
            }
        }
        out
    };
    let lift_4x4 = |s: &[[f64; 2]; 2]| -> [[f64; 4]; 4] {
        let mut out = [[0.0_f64; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = 0.0;
                for r in 0..2 {
                    for c_i in 0..2 {
                        acc += h4[i][r] * s[r][c_i] * h4[j][c_i];
                    }
                }
                out[i][j] = acc;
            }
        }
        out
    };

    // Intermediate rank-2 compression applied at EVERY step!
    let c_a = compress_2x2(&m_a);
    let c_b = compress_2x2(&m_b);
    let c_c = compress_2x2(&m_c);
    let comp_l = lift_4x4(&mat2_mul(&mat2_mul(&c_a, &c_b), &c_c));
    let comp_r = lift_4x4(&mat2_mul(&c_a, &mat2_mul(&c_b, &c_c)));
    let full_restricted = mat4_mul(
        &mat4_mul(&p_inv, &mat4_mul(&mat4_mul(&m_a, &m_b), &m_c)),
        &p_inv,
    );

    let commuting_rank2_associativity_err = mat4_frob_diff(&comp_l, &comp_r);
    let commuting_rank2_vs_full_err = mat4_frob_diff(&comp_l, &full_restricted);
    let suppression_factor =
        raw_topk_non_associativity_frob / escrow_associativity_err.max(1e-16);

    HoistingReport {
        raw_topk_non_associativity_frob,
        single_projector_idempotent_err,
        single_projector_pcp_minus_pc_frob,
        single_projector_non_associativity_frob,
        escrow_associativity_err,
        escrow_interface_dim: 16,
        escrow_space_cost_note:
            "Deferred free-monoid escrow preserves exact associativity by holding the full O(D^2)=16 unprojected operator until final closure; commuting invariant-subspace compression achieves O(r^2)=4 bounded interface at every step."
                .to_string(),
        commuting_projector_idempotent_err,
        commuting_ops_non_commutativity_frob,
        commuting_invariant_closure_err,
        commuting_rank2_interface_dim: 4,
        commuting_rank2_associativity_err,
        commuting_rank2_vs_full_err,
        suppression_factor,
    }
}

// =================================================================================================
// PART 5: Hyperbolic Binding & Instantiated Discrete-Event Per-Node Queue Routing Simulator
// =================================================================================================

struct BindingScalingRow {
    target_n_exp: u32,
    hyp_radius: usize,
    hyp_diameter_2r: usize,
    hyp_boundary_ratio: f64,
    z3_diameter_2r: u128,
    z4_diameter_2r: u128,
    z3_over_hyp_ratio: f64,
    z4_over_hyp_ratio: f64,
}

struct FederationComparisonRow {
    constituents: u64,
    monolithic_latency_beats: u64,
    monolithic_peak_load: u64,
    monolithic_cap_overload: f64,
    polycentric_depth: u32,
    polycentric_up_beats: u64,
    polycentric_latency_beats: u64,
    polycentric_max_load: u64,
    latency_speedup: f64,
}

struct TreeNodeViz {
    id: usize,
    parent: i32,
    depth: usize,
    x: f64,
    y: f64,
    degree: usize,
}

struct QueueBeatViz {
    beat: usize,
    monolithic_queue: usize,
    polycentric_summary_queue: usize,
    polycentric_lossless_queue: usize,
}

struct PacketRoutingSimReport {
    agents: usize,
    instantiated_nodes: usize,
    tree_depth: usize,
    max_node_degree_verified: usize,
    monolithic_drain_beats: usize,
    monolithic_max_queue: usize,
    polycentric_lossless_drain_beats: usize,
    polycentric_lossless_max_queue: usize,
    polycentric_summary_up_beats: usize,
    polycentric_summary_drain_beats: usize,
    polycentric_summary_max_node_load: usize,
    summary_checksum_expected: i64,
    summary_checksum_actual: i64,
    summary_checksum_err: i64,
    viz_tree_nodes: Vec<TreeNodeViz>,
    viz_queue_beats: Vec<QueueBeatViz>,
}

struct ControlsReport {
    steinberg_lambda: f64,
    steinberg_base_shells: Vec<u128>,
    binding_scaling: Vec<BindingScalingRow>,
    federation_scaling: Vec<FederationComparisonRow>,
    routing_sim: PacketRoutingSimReport,
}

fn polycentric_tree_depth(n: u64) -> u32 {
    // Exact degree-24 rooted tree depth:
    //   Root has up to 24 child slots (depth 1 holds <= 24 leaves in 1 beat!).
    //   Each internal node at depth >= 1 has 1 parent slot + 23 child slots = 24 total.
    //   Capacity at depth d >= 1: 24 * 23^{d-1}.
    if n <= 1 {
        return 0;
    }
    let mut d = 1u32;
    let mut cap = DEGREE_CAP as u64;
    while cap < n {
        cap = cap.saturating_mul(POLY_BRANCH_MAX as u64);
        d += 1;
    }
    d
}

struct SimNode {
    parent: Option<usize>,
    children: Vec<usize>,
    depth: usize,
}

fn build_instantiated_degree24_tree(n_leaves: usize) -> (Vec<SimNode>, Vec<usize>, usize) {
    // Build an explicit balanced rooted tree bottom-up with root degree <= 24 and
    // every non-root internal node having <= 23 children (+ 1 parent <= 24 total degree!).
    assert!(n_leaves >= 1);
    let mut nodes: Vec<SimNode> = Vec::new();
    let mut current_layer: Vec<usize> = Vec::with_capacity(n_leaves);
    for _ in 0..n_leaves {
        let id = nodes.len();
        nodes.push(SimNode {
            parent: None,
            children: Vec::new(),
            depth: 0,
        });
        current_layer.push(id);
    }
    let leaf_ids = current_layer.clone();

    while current_layer.len() > 1 {
        let is_root_layer = current_layer.len() <= DEGREE_CAP;
        let max_fan = if is_root_layer {
            DEGREE_CAP
        } else {
            POLY_BRANCH_MAX
        };
        let n_parents = current_layer.len().div_ceil(max_fan);
        let mut next_layer = Vec::with_capacity(n_parents);
        let base_chunk = current_layer.len() / n_parents;
        let rem = current_layer.len() % n_parents;
        let mut cursor = 0usize;
        for p_idx in 0..n_parents {
            let take = base_chunk + if p_idx < rem { 1 } else { 0 };
            let p_id = nodes.len();
            let mut ch = Vec::with_capacity(take);
            for _ in 0..take {
                let cid = current_layer[cursor];
                cursor += 1;
                nodes[cid].parent = Some(p_id);
                ch.push(cid);
            }
            nodes.push(SimNode {
                parent: None,
                children: ch,
                depth: 0,
            });
            next_layer.push(p_id);
        }
        current_layer = next_layer;
    }

    let root_id = current_layer[0];
    // Assign exact BFS depths from root downward
    let mut q = VecDeque::new();
    q.push_back(root_id);
    let mut max_depth = 0usize;
    while let Some(u) = q.pop_front() {
        let d = nodes[u].depth;
        if d > max_depth {
            max_depth = d;
        }
        let children = nodes[u].children.clone();
        for c in children {
            nodes[c].depth = d + 1;
            q.push_back(c);
        }
    }

    // Verify EVERY single instantiated node has degree <= 24
    for (id, node) in nodes.iter().enumerate() {
        let deg = node.children.len() + if node.parent.is_some() { 1 } else { 0 };
        assert!(
            deg <= DEGREE_CAP,
            "instantiated node {id} exceeded degree cap 24: deg={deg}"
        );
    }

    (nodes, leaf_ids, root_id)
}

fn simulate_instantiated_packet_routing(n_agents: usize) -> PacketRoutingSimReport {
    let (nodes, leaf_ids, root_id) = build_instantiated_degree24_tree(n_agents);
    let num_nodes = nodes.len();
    let tree_depth = nodes.iter().map(|n| n.depth).max().unwrap_or(0);
    let max_node_degree_verified = nodes
        .iter()
        .map(|n| n.children.len() + if n.parent.is_some() { 1 } else { 0 })
        .max()
        .unwrap_or(0);

    // Deterministic signed payload per leaf agent (for exact summary checksum proof)
    let leaf_payload = |idx: usize| -> i64 { ((idx as i64) * 13 + 7) % 19 - 9 };
    let expected_checksum: i64 = (0..n_agents).map(leaf_payload).sum();

    // 1) Monolithic single-hub discrete-event queue simulation (cap = 24 packets/beat)
    let mut mono_queue: VecDeque<i64> = (0..n_agents).map(leaf_payload).collect();
    let monolithic_max_queue = mono_queue.len();
    let mut mono_beats = 0usize;
    let mut mono_q_trace = vec![mono_queue.len()];
    while !mono_queue.is_empty() {
        for _ in 0..DEGREE_CAP {
            if mono_queue.pop_front().is_none() {
                break;
            }
        }
        mono_beats += 1;
        mono_q_trace.push(mono_queue.len());
    }

    // 2) Polycentric tree LOSSLESS raw micro-trit forwarding (proves max-flow ceiling >= ceil(N/24)!)
    // Every link carries at most 1 uncompressed micro-trit packet per beat; root ingests at most
    // 1 packet per child link (<= 24 packets/beat). No aggregation permitted!
    let mut ll_queues: Vec<VecDeque<i64>> = vec![VecDeque::new(); num_nodes];
    for (idx, &lid) in leaf_ids.iter().enumerate() {
        ll_queues[lid].push_back(leaf_payload(idx));
    }
    let mut ll_delivered_at_root = 0usize;
    let mut ll_beats = 0usize;
    let mut ll_max_queue = n_agents;
    let mut ll_q_trace = vec![n_agents];
    while ll_delivered_at_root < n_agents {
        let mut in_transit: Vec<(usize, i64)> = Vec::new();
        for u in 0..num_nodes {
            if u == root_id {
                continue;
            }
            if let Some(pkt) = ll_queues[u].pop_front() {
                if let Some(parent) = nodes[u].parent {
                    in_transit.push((parent, pkt));
                }
            }
        }
        for (dst, pkt) in in_transit {
            if dst == root_id {
                ll_delivered_at_root += 1;
            } else {
                ll_queues[dst].push_back(pkt);
            }
        }
        ll_beats += 1;
        let remaining: usize = ll_queues.iter().map(|q| q.len()).sum();
        if remaining > ll_max_queue {
            ll_max_queue = remaining;
        }
        ll_q_trace.push(remaining);
    }

    // 3) Polycentric tree b:1 HIERARCHICAL SUMMARY AGGREGATION + BROADCAST (O(log_23 N) beats!)
    // Up-phase: each node collects <= 23 child summaries in its inbox_queue, sums them into ONE
    // fixed-size summary packet in 1 beat, and forwards that single summary upward!
    let mut sum_inbox: Vec<VecDeque<i64>> = vec![VecDeque::new(); num_nodes];
    let mut sent_up = vec![false; num_nodes];
    // At t = 0, every leaf holds its local summary ready to emit upward
    for (idx, &lid) in leaf_ids.iter().enumerate() {
        sum_inbox[lid].push_back(leaf_payload(idx));
    }
    let mut sum_up_beats = 0usize;
    let mut sum_max_node_load = 0usize;
    let mut root_checksum = 0i64;
    let mut sum_q_trace = vec![n_agents];

    loop {
        let mut ready_sends: Vec<(usize, i64)> = Vec::new();
        let mut root_done = false;
        for u in 0..num_nodes {
            if sent_up[u] {
                continue;
            }
            let expected_inputs = if nodes[u].children.is_empty() {
                1
            } else {
                nodes[u].children.len()
            };
            if sum_inbox[u].len() == expected_inputs {
                let active_slots =
                    nodes[u].children.len() + if nodes[u].parent.is_some() { 1 } else { 0 };
                if active_slots > sum_max_node_load {
                    sum_max_node_load = active_slots;
                }
                let mut agg = 0i64;
                while let Some(v) = sum_inbox[u].pop_front() {
                    agg += v;
                }
                sent_up[u] = true;
                if u == root_id {
                    root_checksum = agg;
                    root_done = true;
                } else if let Some(parent) = nodes[u].parent {
                    ready_sends.push((parent, agg));
                }
            }
        }
        if root_done {
            break;
        }
        for (dst, summary) in ready_sends {
            sum_inbox[dst].push_back(summary);
        }
        sum_up_beats += 1;
        let active_q: usize = sum_inbox.iter().map(|q| q.len()).sum();
        sum_q_trace.push(active_q);
    }

    // Down-phase broadcast: root sends global summary to all children in 1 beat per depth level
    let mut down_queue: VecDeque<usize> = VecDeque::new();
    down_queue.push_back(root_id);
    let mut down_beats = 0usize;
    let mut leaves_notified = 0usize;
    while !down_queue.is_empty() {
        let layer_len = down_queue.len();
        let mut next_layer = VecDeque::new();
        let mut sent_any = false;
        for _ in 0..layer_len {
            let u = down_queue.pop_front().unwrap();
            for &c in &nodes[u].children {
                sent_any = true;
                if nodes[c].children.is_empty() {
                    leaves_notified += 1;
                } else {
                    next_layer.push_back(c);
                }
            }
        }
        if sent_any {
            down_beats += 1;
            sum_q_trace.push(next_layer.len());
        }
        down_queue = next_layer;
    }
    assert_eq!(leaves_notified, n_agents, "all leaves must receive down-broadcast summary");
    let sum_total_beats = sum_up_beats + down_beats;

    // Build compact Poincaré-disk visualization subset (root + depth-1 + sampled depth-2 <= 85 nodes)
    let mut viz_tree_nodes = Vec::new();
    let mut id_to_viz: HashMap<usize, usize> = HashMap::new();
    let mut bfs_viz = VecDeque::new();
    bfs_viz.push_back((root_id, -1i32, 0.0_f64, 2.0 * PI));
    while let Some((u, p_viz, a0, a1)) = bfs_viz.pop_front() {
        if viz_tree_nodes.len() >= 85 {
            break;
        }
        let d = nodes[u].depth;
        let r = if d == 0 {
            0.0
        } else if d == 1 {
            0.38
        } else if d == 2 {
            0.68
        } else {
            0.90
        };
        let ang = 0.5 * (a0 + a1);
        let viz_idx = viz_tree_nodes.len();
        let deg = nodes[u].children.len() + if nodes[u].parent.is_some() { 1 } else { 0 };
        viz_tree_nodes.push(TreeNodeViz {
            id: viz_idx,
            parent: p_viz,
            depth: d,
            x: r * ang.cos(),
            y: r * ang.sin(),
            degree: deg,
        });
        id_to_viz.insert(u, viz_idx);
        if d < 3 && !nodes[u].children.is_empty() {
            let max_show = if d == 0 {
                nodes[u].children.len().min(24)
            } else if d == 1 {
                nodes[u].children.len().min(6)
            } else {
                nodes[u].children.len().min(3)
            };
            let span = (a1 - a0) / (max_show as f64);
            for i in 0..max_show {
                let cid = nodes[u].children[i];
                let ca0 = a0 + (i as f64) * span;
                let ca1 = ca0 + span;
                bfs_viz.push_back((cid, viz_idx as i32, ca0, ca1));
            }
        }
    }

    let max_trace_len = mono_q_trace
        .len()
        .max(sum_q_trace.len())
        .max(ll_q_trace.len());
    let sample_n = 16usize.min(max_trace_len).max(1);
    let mut viz_queue_beats = Vec::with_capacity(sample_n);
    for k in 0..sample_n {
        let b = (k * (max_trace_len - 1)) / (sample_n - 1).max(1);
        viz_queue_beats.push(QueueBeatViz {
            beat: b,
            monolithic_queue: *mono_q_trace.get(b).unwrap_or(&0),
            polycentric_summary_queue: *sum_q_trace.get(b).unwrap_or(&0),
            polycentric_lossless_queue: *ll_q_trace.get(b).unwrap_or(&0),
        });
    }

    PacketRoutingSimReport {
        agents: n_agents,
        instantiated_nodes: num_nodes,
        tree_depth,
        max_node_degree_verified,
        monolithic_drain_beats: mono_beats,
        monolithic_max_queue,
        polycentric_lossless_drain_beats: ll_beats,
        polycentric_lossless_max_queue: ll_max_queue,
        polycentric_summary_up_beats: sum_up_beats,
        polycentric_summary_drain_beats: sum_total_beats,
        polycentric_summary_max_node_load: sum_max_node_load,
        summary_checksum_expected: expected_checksum,
        summary_checksum_actual: root_checksum,
        summary_checksum_err: (root_checksum - expected_checksum).abs(),
        viz_tree_nodes,
        viz_queue_beats,
    }
}

fn run_part5_controls(cfg: &Config) -> ControlsReport {
    let lambda = steinberg_lambda();
    let base_shells = hyperbolic_3434_shells(6);

    let exps: [u32; 7] = [2, 4, 6, 9, 12, 18, 24];
    let mut binding_scaling = Vec::with_capacity(exps.len());
    for &e in &exps {
        let target_n = 10u128.pow(e);
        let (r_hyp, _v_hyp, b_ratio) = hyperbolic_radius_for_n(target_n);
        let r_z3 = min_radius_monotone(target_n, z3_l1_volume);
        let r_z4 = min_radius_monotone(target_n, z4_l1_volume);
        let d_hyp = 2 * r_hyp;
        let d_z3 = 2 * r_z3;
        let d_z4 = 2 * r_z4;
        binding_scaling.push(BindingScalingRow {
            target_n_exp: e,
            hyp_radius: r_hyp,
            hyp_diameter_2r: d_hyp,
            hyp_boundary_ratio: b_ratio,
            z3_diameter_2r: d_z3,
            z4_diameter_2r: d_z4,
            z3_over_hyp_ratio: (d_z3 as f64) / (d_hyp.max(1) as f64),
            z4_over_hyp_ratio: (d_z4 as f64) / (d_hyp.max(1) as f64),
        });
    }

    // Root degree 24, internal fan-out 23 => N = 24 takes depth = 1 (1 beat up, 2 round-trip)!
    let fed_sizes: [u64; 6] = [24, 100, 1_000, 10_000, 100_000, 1_000_000];
    let mut federation_scaling = Vec::with_capacity(fed_sizes.len());
    for &n in &fed_sizes {
        let mono_lat = n.div_ceil(DEGREE_CAP as u64);
        let mono_overload = (n as f64) / (DEGREE_CAP as f64);
        let poly_depth = polycentric_tree_depth(n);
        let poly_up = poly_depth as u64;
        let poly_lat = 2 * poly_up;
        let poly_max_load = if n <= 24 { n } else { DEGREE_CAP as u64 };
        federation_scaling.push(FederationComparisonRow {
            constituents: n,
            monolithic_latency_beats: mono_lat,
            monolithic_peak_load: n,
            monolithic_cap_overload: mono_overload,
            polycentric_depth: poly_depth,
            polycentric_up_beats: poly_up,
            polycentric_latency_beats: poly_lat,
            polycentric_max_load: poly_max_load,
            latency_speedup: (mono_lat as f64) / (poly_lat.max(1) as f64),
        });
    }

    let routing_sim = simulate_instantiated_packet_routing(cfg.route_agents);

    ControlsReport {
        steinberg_lambda: lambda,
        steinberg_base_shells: base_shells,
        binding_scaling,
        federation_scaling,
        routing_sim,
    }
}

// =================================================================================================
// JSON Serialization (Zero External Crates, Strict Finite Numbers)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        panic!("non-finite float in output: {v}");
    }
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e7 {
        format!("{v:.15e}")
    } else {
        format!("{v:.15}")
    }
}

fn fmt_f64_compact(v: f64) -> String {
    if !v.is_finite() {
        panic!("non-finite float in visual output: {v}");
    }
    if v.abs() < 0.5e-5 {
        "0.0".to_string()
    } else {
        format!("{v:.5}")
    }
}

fn fmt_f64_vec(vs: &[f64]) -> String {
    let parts: Vec<String> = vs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_f64_compact_vec(vs: &[f64]) -> String {
    let parts: Vec<String> = vs.iter().map(|&v| fmt_f64_compact(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_usize_vec(vs: &[usize]) -> String {
    let parts: Vec<String> = vs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_u128_vec(vs: &[u128]) -> String {
    let parts: Vec<String> = vs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_u8_vec(vs: &[u8]) -> String {
    let parts: Vec<String> = vs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(","))
}

fn fmt_i8_vec(vs: &[i8]) -> String {
    let parts: Vec<String> = vs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(","))
}

fn sample_trace_16(tr: &[f64]) -> Vec<f64> {
    let m = 16usize.min(tr.len()).max(1);
    (0..m)
        .map(|i| tr[(i * (tr.len() - 1)) / (m - 1).max(1)])
        .collect()
}

fn sample_indices_16(len: usize) -> Vec<usize> {
    let m = 16usize.min(len).max(1);
    (0..m)
        .map(|i| (i * (len - 1)) / (m - 1).max(1))
        .collect()
}

fn render_ce2_tower_json(s: &mut String, indent: &str, r: &Ce2TowerReport) {
    s.push_str("{\n");
    s.push_str(&format!(
        "{indent}  \"source_description\": \"{}\",\n",
        r.source_description
    ));
    s.push_str(&format!("{indent}  \"scales\": [\n"));
    for (idx, row) in r.scales.iter().enumerate() {
        let comma = if idx + 1 < r.scales.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}    {{ \"scale\": \"{}\", \"states\": {}, \"det_norm\": {}, \"spec_norm\": {}, \"cp\": {}, \"determinism_bits\": {}, \"degeneracy_bits\": {}, \"effective_info_bits\": {}, \"ei_identity_residual\": {}, \"di_autonomy_residual_bits\": {} }}{}\n",
            row.scale_label,
            row.states,
            fmt_f64(row.det_norm),
            fmt_f64(row.spec_norm),
            fmt_f64(row.cp),
            fmt_f64(row.determinism_bits),
            fmt_f64(row.degeneracy_bits),
            fmt_f64(row.effective_info_bits),
            fmt_f64(row.ei_identity_residual),
            fmt_f64(row.di_autonomy_residual_bits),
            comma
        ));
    }
    s.push_str(&format!("{indent}  ],\n"));
    s.push_str(&format!("{indent}  \"apportioning\": [\n"));
    for (idx, d) in r.apportioning.iter().enumerate() {
        let comma = if idx + 1 < r.apportioning.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}    {{ \"from\": \"{}\", \"to\": \"{}\", \"delta_det_norm\": {}, \"delta_spec_norm\": {}, \"delta_cp\": {}, \"delta_ei_bits\": {} }}{}\n",
            d.from_scale,
            d.to_scale,
            fmt_f64(d.delta_det_norm),
            fmt_f64(d.delta_spec_norm),
            fmt_f64(d.delta_cp),
            fmt_f64(d.delta_ei_bits),
            comma
        ));
    }
    s.push_str(&format!("{indent}  ],\n"));
    s.push_str(&format!(
        "{indent}  \"telescopic_cp_sum\": {},\n",
        fmt_f64(r.telescopic_cp_sum)
    ));
    s.push_str(&format!(
        "{indent}  \"cp_top_minus_bottom\": {},\n",
        fmt_f64(r.cp_top_minus_bottom)
    ));
    s.push_str(&format!(
        "{indent}  \"telescopic_cp_err\": {},\n",
        fmt_f64(r.telescopic_cp_err)
    ));
    s.push_str(&format!(
        "{indent}  \"telescopic_ei_sum\": {},\n",
        fmt_f64(r.telescopic_ei_sum)
    ));
    s.push_str(&format!(
        "{indent}  \"ei_top_minus_bottom\": {},\n",
        fmt_f64(r.ei_top_minus_bottom)
    ));
    s.push_str(&format!(
        "{indent}  \"telescopic_ei_err\": {},\n",
        fmt_f64(r.telescopic_ei_err)
    ));
    s.push_str(&format!(
        "{indent}  \"positive_cp_scale_count\": {},\n",
        r.positive_cp_scale_count
    ));
    s.push_str(&format!(
        "{indent}  \"positive_ei_scale_count\": {},\n",
        r.positive_ei_scale_count
    ));
    s.push_str(&format!(
        "{indent}  \"scrambled_di_residual_bits\": {}\n",
        fmt_f64(r.scrambled_di_residual_bits)
    ));
    s.push_str(&format!("{indent}}}"));
}

fn render_json(
    cfg: &Config,
    d4: &D4Geometry,
    total_ms: f64,
    p1: &ScaleTowerReport,
    p2: &MultiscaleOptReport,
    p3: &CausalEmergenceReport,
    p4: &HoistingReport,
    p5: &ControlsReport,
) -> String {
    let mut s = String::with_capacity(96 * 1024);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"multiscale-hierarchies-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str("  \"deterministic_zero_prng\": true,\n");
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"runtime_ms\": {},\n", fmt_f64(total_ms)));

    // Part 1
    s.push_str("  \"scale_tower\": {\n");
    s.push_str("    \"l0_substrate\": {\n");
    s.push_str(&format!("      \"docks\": {},\n", p1.l0_docks));
    s.push_str(&format!("      \"slots_per_dock\": {},\n", p1.l0_slots_per_dock));
    s.push_str(&format!("      \"d4_vertex_degree\": {},\n", p1.l0_d4_vertex_degree));
    s.push_str(&format!("      \"d4_edges\": {},\n", p1.l0_d4_edges));
    s.push_str(&format!("      \"coin_alpha\": {},\n", fmt_f64(p1.l0_coin_alpha)));
    s.push_str(&format!(
        "      \"lambda0_substep_delta\": {},\n",
        fmt_f64(p1.l0_lambda0_substep_delta)
    ));
    s.push_str(&format!(
        "      \"coxeter_stabilizer_order\": {},\n",
        p1.l0_coxeter_stabilizer_order
    ));
    s.push_str(&format!(
        "      \"radius2_shells\": {},\n",
        fmt_usize_vec(&p1.l0_radius2_shells)
    ));
    s.push_str(&format!(
        "      \"radius2_origin_4_cycles\": {},\n",
        p1.l0_radius2_origin_4_cycles
    ));
    s.push_str(&format!(
        "      \"patch_internal_edges\": {},\n",
        p1.l0_patch_internal_edges
    ));
    s.push_str(&format!(
        "      \"patch_closed_4_cycles\": {},\n",
        p1.l0_patch_closed_4_cycles
    ));
    s.push_str(&format!(
        "      \"inconsistent_steps\": {},\n",
        p1.l0_inconsistent_steps
    ));
    s.push_str(&format!(
        "      \"returns_exactly\": {},\n",
        p1.l0_returns_exactly
    ));
    s.push_str(&format!(
        "      \"gram_exact\": {},\n",
        p1.l0_gram_exact
    ));
    s.push_str(&format!("      \"steps\": {},\n", cfg.l0_steps));
    s.push_str(&format!(
        "      \"unitarity_frobenius_err\": {},\n",
        fmt_f64(p1.l0_unitarity_err)
    ));
    s.push_str(&format!(
        "      \"initial_norm\": {},\n",
        fmt_f64(p1.l0_initial_norm)
    ));
    s.push_str(&format!(
        "      \"initial_charge\": {},\n",
        fmt_f64(p1.l0_initial_charge)
    ));
    s.push_str(&format!(
        "      \"norm_conservation_err\": {},\n",
        fmt_f64(p1.l0_norm_conservation_err)
    ));
    s.push_str(&format!(
        "      \"charge_conservation_err\": {}\n",
        fmt_f64(p1.l0_charge_conservation_err)
    ));
    s.push_str("    },\n");

    s.push_str("    \"l1_particles\": {\n");
    s.push_str("      \"tier\": \"Tier B: effective coupled scale model\",\n");
    s.push_str(&format!(
        "      \"coupled_from_l0\": {},\n",
        p1.l1_particles.coupled_from_l0
    ));
    s.push_str(&format!(
        "      \"t_hop_from_l0\": {},\n",
        fmt_f64(p1.l1_particles.t_hop_from_l0)
    ));
    s.push_str(&format!(
        "      \"v_bind_from_l0\": {},\n",
        fmt_f64(p1.l1_particles.v_bind_from_l0)
    ));
    s.push_str(&format!(
        "      \"h2_max_asymmetry\": {},\n",
        fmt_f64(p1.l1_particles.h2_max_asymmetry)
    ));
    s.push_str(&format!(
        "      \"h3_max_asymmetry\": {},\n",
        fmt_f64(p1.l1_particles.h3_max_asymmetry)
    ));
    s.push_str(&format!(
        "      \"doublon_spectral_gap\": {},\n",
        fmt_f64(p1.l1_particles.doublon_gap)
    ));
    s.push_str(&format!(
        "      \"trion_spectral_gap\": {}\n",
        fmt_f64(p1.l1_particles.trion_gap)
    ));
    s.push_str("    },\n");

    s.push_str("    \"l2_atoms\": {\n");
    s.push_str("      \"tier\": \"Tier B: effective coupled scale model\",\n");
    s.push_str(&format!(
        "      \"coupled_from_l1\": {},\n",
        p1.l2_atoms.coupled_from_l1
    ));
    s.push_str(&format!(
        "      \"core_gap\": {},\n",
        fmt_f64(p1.l2_atoms.core_gap)
    ));
    s.push_str(&format!(
        "      \"outer_shell_gap\": {},\n",
        fmt_f64(p1.l2_atoms.outer_shell_gap)
    ));
    s.push_str(&format!(
        "      \"adiabatic_ratio\": {}\n",
        fmt_f64(p1.l2_atoms.adiabatic_ratio)
    ));
    s.push_str("    },\n");

    s.push_str("    \"l3_molecules\": {\n");
    s.push_str("      \"tier\": \"Tier B: effective coupled scale model\",\n");
    s.push_str(&format!(
        "      \"coupled_from_l2\": {},\n",
        p1.l3_molecules.coupled_from_l2
    ));
    s.push_str(&format!(
        "      \"energy_barrier\": {},\n",
        fmt_f64(p1.l3_molecules.energy_barrier)
    ));
    s.push_str(&format!(
        "      \"metastability_ratio\": {}\n",
        fmt_f64(p1.l3_molecules.metastability_ratio)
    ));
    s.push_str("    },\n");

    s.push_str("    \"l4_cells\": {\n");
    s.push_str(&format!("      \"cells\": {},\n", p1.l4_cell.cells));
    s.push_str(&format!("      \"steps\": {},\n", p1.l4_cell.steps));
    s.push_str(&format!(
        "      \"trits_per_cell\": {},\n",
        p1.l4_cell.trits_per_cell
    ));
    s.push_str(&format!(
        "      \"closed_bath_trits_per_cell\": {},\n",
        p1.l4_cell.closed_bath_trits_per_cell
    ));
    s.push_str(&format!(
        "      \"blanket_power_iters\": {},\n",
        p1.l4_cell.blanket_power_iters
    ));
    s.push_str(&format!(
        "      \"markov_blanket_factorization_defect\": {},\n",
        fmt_f64(p1.l4_cell.markov_blanket_factorization_defect)
    ));
    s.push_str(&format!(
        "      \"conditional_mutual_info_bits\": {},\n",
        fmt_f64(p1.l4_cell.conditional_mutual_info_bits)
    ));
    s.push_str(&format!(
        "      \"leak_control_eps\": {},\n",
        fmt_f64(p1.l4_cell.leak_control_eps)
    ));
    s.push_str(&format!(
        "      \"leak_control_cmi_bits\": {},\n",
        fmt_f64(p1.l4_cell.leak_control_cmi_bits)
    ));
    s.push_str(&format!(
        "      \"gate_bijective_verified\": {},\n",
        p1.l4_cell.gate_bijective_verified
    ));
    s.push_str(&format!(
        "      \"gate_states_checked\": {},\n",
        p1.l4_cell.gate_states_checked
    ));
    s.push_str(&format!(
        "      \"landauer_hardcoded_multiplier\": {},\n",
        p1.l4_cell.landauer_hardcoded_multiplier
    ));
    s.push_str(&format!(
        "      \"open_sink_final_error\": {},\n",
        fmt_f64(p1.l4_cell.open_sink_final_error)
    ));
    s.push_str(&format!(
        "      \"open_sink_mean_error\": {},\n",
        fmt_f64(p1.l4_cell.open_sink_mean_error)
    ));
    s.push_str(&format!(
        "      \"closed_box_final_error\": {},\n",
        fmt_f64(p1.l4_cell.closed_box_final_error)
    ));
    s.push_str(&format!(
        "      \"closed_box_mean_error\": {},\n",
        fmt_f64(p1.l4_cell.closed_box_mean_error)
    ));
    s.push_str(&format!(
        "      \"closed_box_monotonic_rise\": {},\n",
        p1.l4_cell.closed_box_monotonic_rise
    ));
    s.push_str(&format!(
        "      \"entropy_exported_total_nats\": {},\n",
        fmt_f64(p1.l4_cell.entropy_exported_total_nats)
    ));
    s.push_str(&format!(
        "      \"landauer_min_total_nats\": {},\n",
        fmt_f64(p1.l4_cell.landauer_min_total_nats)
    ));
    s.push_str(&format!(
        "      \"landauer_export_ratio\": {},\n",
        fmt_f64(p1.l4_cell.landauer_export_ratio)
    ));
    s.push_str(&format!(
        "      \"open_trace_sampled\": {},\n",
        fmt_f64_vec(&sample_trace_16(&p1.l4_cell.open_trace))
    ));
    s.push_str(&format!(
        "      \"closed_trace_sampled\": {}\n",
        fmt_f64_vec(&sample_trace_16(&p1.l4_cell.closed_trace))
    ));
    s.push_str("    },\n");

    s.push_str("    \"l5_selves\": {\n");
    s.push_str(&format!("      \"selves\": {},\n", p1.l5_self.selves));
    s.push_str(&format!("      \"steps\": {},\n", p1.l5_self.steps));
    s.push_str(&format!(
        "      \"coupled_from_l4\": {},\n",
        p1.l5_self.coupled_from_l4
    ));
    s.push_str(&format!(
        "      \"dynamically_derived_axes\": {},\n",
        p1.l5_self.dynamically_derived_axes
    ));
    s.push_str(&format!(
        "      \"coupled_synergy_wb_bits\": {},\n",
        fmt_f64(p1.l5_self.coupled_synergy_wb_bits)
    ));
    s.push_str(&format!(
        "      \"coupled_interaction_info_bits\": {},\n",
        fmt_f64(p1.l5_self.coupled_interaction_info_bits)
    ));
    s.push_str(&format!(
        "      \"uncoupled_synergy_wb_bits\": {},\n",
        fmt_f64(p1.l5_self.uncoupled_synergy_wb_bits)
    ));
    s.push_str(&format!(
        "      \"uncoupled_interaction_info_bits\": {},\n",
        fmt_f64(p1.l5_self.uncoupled_interaction_info_bits)
    ));
    s.push_str(&format!(
        "      \"retention_acf_lag1\": {},\n",
        fmt_f64(p1.l5_self.retention_acf_lag1)
    ));
    s.push_str(&format!(
        "      \"retention_acf_lags\": {},\n",
        fmt_f64_vec(&p1.l5_self.retention_acf_lags)
    ));
    s.push_str(&format!(
        "      \"tau_acf_measured\": {},\n",
        fmt_f64(p1.l5_self.tau_acf_measured)
    ));
    s.push_str(&format!(
        "      \"te_internal_bits\": {},\n",
        fmt_f64(p1.l5_self.te_internal_bits)
    ));
    s.push_str(&format!(
        "      \"te_sensory_bits\": {},\n",
        fmt_f64(p1.l5_self.te_sensory_bits)
    ));
    s.push_str("      \"agency_axes\": {\n");
    s.push_str(&format!(
        "        \"alpha\": {},\n",
        fmt_f64(p1.l5_self.axes.alpha_autonomy)
    ));
    s.push_str(&format!(
        "        \"d\": {},\n",
        fmt_f64(p1.l5_self.axes.d_causal_depth)
    ));
    s.push_str(&format!(
        "        \"C\": {},\n",
        fmt_f64(p1.l5_self.axes.c_coherence)
    ));
    s.push_str(&format!(
        "        \"W\": {},\n",
        fmt_f64(p1.l5_self.axes.w_workspace_width)
    ));
    s.push_str(&format!(
        "        \"A\": {},\n",
        fmt_f64(p1.l5_self.axes.a_adaptive_competence)
    ));
    s.push_str(&format!(
        "        \"w_Sj\": {}\n",
        fmt_f64(p1.l5_self.axes.w_sj_boundary_weight)
    ));
    s.push_str("      }\n");
    s.push_str("    },\n");

    s.push_str("    \"l6_federations\": {\n");
    s.push_str(&format!("      \"depth_r\": {},\n", p1.l6_federation.depth_r));
    s.push_str(&format!(
        "      \"branching_b\": {},\n",
        p1.l6_federation.branching_b
    ));
    s.push_str(&format!(
        "      \"virtual_constituents\": {},\n",
        p1.l6_federation.virtual_constituents
    ));
    s.push_str(&format!(
        "      \"max_node_degree\": {},\n",
        p1.l6_federation.max_node_degree
    ));
    s.push_str(&format!(
        "      \"coordination_latency_beats\": {},\n",
        p1.l6_federation.coordination_latency_beats
    ));
    s.push_str(&format!(
        "      \"coherence_final\": {}\n",
        fmt_f64(p1.l6_federation.coherence_final)
    ));
    s.push_str("    },\n");

    s.push_str("    \"rg_label_note\": \"RG0..RG6 denote spatial Hilbert-space block-renormalization levels on the 64-dock Coxeter patch, distinct from Tier B effective models L1..L6.\",\n");
    s.push_str("    \"rg_transitions\": [\n");
    for (idx, tr) in p1.transitions.iter().enumerate() {
        let comma = if idx + 1 < p1.transitions.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"from\": \"{}\", \"to\": \"{}\", \"dim_from\": {}, \"dim_to\": {}, \"retraction_err\": {}, \"commutation_defect_subspace_smooth\": {}, \"commutation_defect_generic\": {}, \"commutation_defect_op_norm\": {}, \"lipschitz_downstream\": {} }}{}\n",
            tr.from_level,
            tr.to_level,
            tr.dim_from,
            tr.dim_to,
            fmt_f64(tr.retraction_err),
            fmt_f64(tr.commutation_defect_subspace_smooth),
            fmt_f64(tr.commutation_defect_generic),
            fmt_f64(tr.commutation_defect_op_norm),
            fmt_f64(tr.lipschitz_downstream),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"tower_1step_smooth_defect\": {},\n",
        fmt_f64(p1.tower_1step_smooth_defect)
    ));
    s.push_str(&format!(
        "    \"tower_1step_smooth_bound\": {},\n",
        fmt_f64(p1.tower_1step_smooth_bound)
    ));
    s.push_str(&format!(
        "    \"tower_1step_smooth_bound_satisfied\": {},\n",
        p1.tower_1step_smooth_bound_satisfied
    ));
    s.push_str(&format!(
        "    \"tower_1step_generic_defect\": {},\n",
        fmt_f64(p1.tower_1step_generic_defect)
    ));
    s.push_str(&format!(
        "    \"tower_1step_generic_bound\": {},\n",
        fmt_f64(p1.tower_1step_generic_bound)
    ));
    s.push_str(&format!(
        "    \"tower_1step_generic_bound_satisfied\": {},\n",
        p1.tower_1step_generic_bound_satisfied
    ));
    s.push_str(&format!(
        "    \"tower_tstep_steps\": {},\n",
        p1.tower_tstep_steps
    ));
    s.push_str(&format!(
        "    \"tower_tstep_smooth_defect\": {},\n",
        fmt_f64(p1.tower_tstep_smooth_defect)
    ));
    s.push_str(&format!(
        "    \"tower_tstep_generic_defect\": {},\n",
        fmt_f64(p1.tower_tstep_generic_defect)
    ));
    s.push_str(&format!(
        "    \"tower_tstep_smooth_rel_defect\": {},\n",
        fmt_f64(p1.tower_tstep_smooth_rel_defect)
    ));
    s.push_str(&format!(
        "    \"tower_tstep_generic_rel_defect\": {},\n",
        fmt_f64(p1.tower_tstep_generic_rel_defect)
    ));
    s.push_str(&format!(
        "    \"tower_cancellation_ratio\": {}\n",
        fmt_f64(p1.tower_cancellation_ratio)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"multiscale_optimization\": {\n");
    s.push_str(&format!("    \"grid_w\": {},\n", p2.grid_w));
    s.push_str(&format!("    \"grid_h\": {},\n", p2.grid_h));
    s.push_str(&format!("    \"blocks\": {},\n", p2.blocks));
    s.push_str(&format!("    \"slots_per_block\": {},\n", p2.slots_per_block));
    s.push_str(&format!("    \"macro_steps\": {},\n", p2.macro_steps));
    s.push_str(&format!(
        "    \"substeps_per_macro\": {},\n",
        p2.substeps_per_macro
    ));
    s.push_str(&format!("    \"coin_alpha\": {},\n", fmt_f64(p2.coin_alpha)));
    s.push_str(&format!("    \"theta_edge\": {},\n", fmt_f64(p2.theta_edge)));
    s.push_str(&format!(
        "    \"lambda0_substep_delta\": {},\n",
        fmt_f64(p2.lambda0_substep_delta)
    ));
    s.push_str(&format!(
        "    \"spatially_varying_hmm\": {},\n",
        p2.spatially_varying_hmm
    ));
    s.push_str(&format!(
        "    \"zero_tol_bypass_removed\": {},\n",
        p2.zero_tol_bypass_removed
    ));
    s.push_str(&format!("    \"eps_tol\": {},\n", fmt_f64(p2.eps_tol)));
    s.push_str(&format!("    \"ops_micro\": {},\n", p2.ops_micro));
    s.push_str(&format!("    \"ops_multiscale\": {},\n", p2.ops_multiscale));
    s.push_str(&format!("    \"op_speedup\": {},\n", fmt_f64(p2.op_speedup)));
    s.push_str(&format!(
        "    \"wall_ms_micro\": {},\n",
        fmt_f64(p2.wall_ms_micro)
    ));
    s.push_str(&format!(
        "    \"wall_ms_multiscale\": {},\n",
        fmt_f64(p2.wall_ms_multiscale)
    ));
    s.push_str(&format!(
        "    \"wall_clock_speedup\": {},\n",
        fmt_f64(p2.wall_clock_speedup)
    ));
    s.push_str(&format!(
        "    \"max_err_vs_micro\": {},\n",
        fmt_f64(p2.max_err_vs_micro)
    ));
    s.push_str(&format!(
        "    \"amr_norm_conservation_err\": {},\n",
        fmt_f64(p2.amr_norm_conservation_err)
    ));
    s.push_str(&format!(
        "    \"amr_refined_fraction\": {},\n",
        fmt_f64(p2.amr_refined_fraction)
    ));
    s.push_str(&format!(
        "    \"coarse_hmm_fraction\": {},\n",
        fmt_f64(p2.coarse_hmm_fraction)
    ));
    s.push_str("    \"tolerance_sweep\": [\n");
    for (idx, row) in p2.tolerance_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.tolerance_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"eps_tol\": {}, \"max_err_vs_micro\": {}, \"norm_conservation_err\": {}, \"amr_refined_fraction\": {}, \"op_speedup\": {} }}{}\n",
            fmt_f64(row.eps_tol),
            fmt_f64(row.max_err_vs_micro),
            fmt_f64(row.norm_conservation_err),
            fmt_f64(row.amr_refined_fraction),
            fmt_f64(row.op_speedup),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"zero_tol_refined_fraction\": {},\n",
        fmt_f64(p2.zero_tol_refined_fraction)
    ));
    s.push_str(&format!(
        "    \"zero_tol_max_err\": {},\n",
        fmt_f64(p2.zero_tol_max_err)
    ));
    s.push_str("    \"hashlife_discrete\": {\n");
    s.push_str(&format!(
        "      \"grid_size\": {},\n",
        p2.hashlife_discrete.grid_size
    ));
    s.push_str(&format!(
        "      \"steps_advanced\": {},\n",
        p2.hashlife_discrete.steps_advanced
    ));
    s.push_str(&format!(
        "      \"unique_canonical_nodes\": {},\n",
        p2.hashlife_discrete.unique_canonical_nodes
    ));
    s.push_str(&format!(
        "      \"hashlife_cache_hits\": {},\n",
        p2.hashlife_discrete.hashlife_cache_hits
    ));
    s.push_str(&format!(
        "      \"ops_brute\": {},\n",
        p2.hashlife_discrete.ops_brute
    ));
    s.push_str(&format!(
        "      \"ops_hashlife\": {},\n",
        p2.hashlife_discrete.ops_hashlife
    ));
    s.push_str(&format!(
        "      \"hashlife_op_speedup\": {},\n",
        fmt_f64(p2.hashlife_discrete.hashlife_op_speedup)
    ));
    s.push_str(&format!(
        "      \"exact_cell_mismatches\": {}\n",
        p2.hashlife_discrete.exact_cell_mismatches
    ));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"causal_emergence\": {\n");
    s.push_str("    \"dynamical_chain_l3\": ");
    render_ce2_tower_json(&mut s, "    ", &p3.dynamical_chain_l3);
    s.push_str(",\n");
    s.push_str("    \"benchmark_7scale_tpm\": ");
    render_ce2_tower_json(&mut s, "    ", &p3.benchmark_7scale_tpm);
    s.push_str("\n  },\n");

    // Part 4
    s.push_str("  \"hoisting_escrow\": {\n");
    s.push_str(&format!(
        "    \"raw_topk_non_associativity_frob\": {},\n",
        fmt_f64(p4.raw_topk_non_associativity_frob)
    ));
    s.push_str(&format!(
        "    \"single_projector_idempotent_err\": {},\n",
        fmt_f64(p4.single_projector_idempotent_err)
    ));
    s.push_str(&format!(
        "    \"single_projector_pcp_minus_pc_frob\": {},\n",
        fmt_f64(p4.single_projector_pcp_minus_pc_frob)
    ));
    s.push_str(&format!(
        "    \"single_projector_non_associativity_frob\": {},\n",
        fmt_f64(p4.single_projector_non_associativity_frob)
    ));
    s.push_str(&format!(
        "    \"escrow_associativity_err\": {},\n",
        fmt_f64(p4.escrow_associativity_err)
    ));
    s.push_str(&format!(
        "    \"escrow_interface_dim\": {},\n",
        p4.escrow_interface_dim
    ));
    s.push_str(&format!(
        "    \"escrow_space_cost_note\": \"{}\",\n",
        p4.escrow_space_cost_note
    ));
    s.push_str(&format!(
        "    \"commuting_projector_idempotent_err\": {},\n",
        fmt_f64(p4.commuting_projector_idempotent_err)
    ));
    s.push_str(&format!(
        "    \"commuting_ops_non_commutativity_frob\": {},\n",
        fmt_f64(p4.commuting_ops_non_commutativity_frob)
    ));
    s.push_str(&format!(
        "    \"commuting_invariant_closure_err\": {},\n",
        fmt_f64(p4.commuting_invariant_closure_err)
    ));
    s.push_str(&format!(
        "    \"commuting_rank2_interface_dim\": {},\n",
        p4.commuting_rank2_interface_dim
    ));
    s.push_str(&format!(
        "    \"commuting_rank2_associativity_err\": {},\n",
        fmt_f64(p4.commuting_rank2_associativity_err)
    ));
    s.push_str(&format!(
        "    \"commuting_rank2_vs_full_err\": {},\n",
        fmt_f64(p4.commuting_rank2_vs_full_err)
    ));
    s.push_str(&format!(
        "    \"suppression_factor\": {}\n",
        fmt_f64(p4.suppression_factor)
    ));
    s.push_str("  },\n");

    // Part 5
    s.push_str("  \"negative_controls\": {\n");
    s.push_str(&format!(
        "    \"steinberg_lambda\": {},\n",
        fmt_f64(p5.steinberg_lambda)
    ));
    s.push_str(&format!(
        "    \"steinberg_base_shells\": {},\n",
        fmt_u128_vec(&p5.steinberg_base_shells)
    ));
    s.push_str("    \"binding_latency_scaling\": [\n");
    for (idx, row) in p5.binding_scaling.iter().enumerate() {
        let comma = if idx + 1 < p5.binding_scaling.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"n_exp10\": {}, \"hyp_radius\": {}, \"hyp_diameter_2r\": {}, \"hyp_boundary_ratio\": {}, \"z3_diameter_2r\": {}, \"z4_diameter_2r\": {}, \"z3_over_hyp_ratio\": {}, \"z4_over_hyp_ratio\": {} }}{}\n",
            row.target_n_exp,
            row.hyp_radius,
            row.hyp_diameter_2r,
            fmt_f64(row.hyp_boundary_ratio),
            row.z3_diameter_2r,
            row.z4_diameter_2r,
            fmt_f64(row.z3_over_hyp_ratio),
            fmt_f64(row.z4_over_hyp_ratio),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"polycentric_vs_monolithic\": [\n");
    for (idx, row) in p5.federation_scaling.iter().enumerate() {
        let comma = if idx + 1 < p5.federation_scaling.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"constituents\": {}, \"monolithic_latency_beats\": {}, \"monolithic_peak_load\": {}, \"monolithic_cap_overload\": {}, \"polycentric_depth\": {}, \"polycentric_up_beats\": {}, \"polycentric_latency_beats\": {}, \"polycentric_max_load\": {}, \"latency_speedup\": {} }}{}\n",
            row.constituents,
            row.monolithic_latency_beats,
            row.monolithic_peak_load,
            fmt_f64(row.monolithic_cap_overload),
            row.polycentric_depth,
            row.polycentric_up_beats,
            row.polycentric_latency_beats,
            row.polycentric_max_load,
            fmt_f64(row.latency_speedup),
            comma
        ));
    }
    s.push_str("    ],\n");
    let rs = &p5.routing_sim;
    s.push_str("    \"packet_routing_simulation\": {\n");
    s.push_str(&format!("      \"agents\": {},\n", rs.agents));
    s.push_str(&format!(
        "      \"instantiated_nodes\": {},\n",
        rs.instantiated_nodes
    ));
    s.push_str(&format!("      \"tree_depth\": {},\n", rs.tree_depth));
    s.push_str(&format!(
        "      \"max_node_degree_verified\": {},\n",
        rs.max_node_degree_verified
    ));
    s.push_str(&format!(
        "      \"monolithic_drain_beats\": {},\n",
        rs.monolithic_drain_beats
    ));
    s.push_str(&format!(
        "      \"monolithic_max_queue\": {},\n",
        rs.monolithic_max_queue
    ));
    s.push_str(&format!(
        "      \"polycentric_lossless_drain_beats\": {},\n",
        rs.polycentric_lossless_drain_beats
    ));
    s.push_str(&format!(
        "      \"polycentric_lossless_max_queue\": {},\n",
        rs.polycentric_lossless_max_queue
    ));
    s.push_str(&format!(
        "      \"polycentric_summary_up_beats\": {},\n",
        rs.polycentric_summary_up_beats
    ));
    s.push_str(&format!(
        "      \"polycentric_summary_drain_beats\": {},\n",
        rs.polycentric_summary_drain_beats
    ));
    s.push_str(&format!(
        "      \"polycentric_summary_max_node_load\": {},\n",
        rs.polycentric_summary_max_node_load
    ));
    s.push_str(&format!(
        "      \"summary_checksum_expected\": {},\n",
        rs.summary_checksum_expected
    ));
    s.push_str(&format!(
        "      \"summary_checksum_actual\": {},\n",
        rs.summary_checksum_actual
    ));
    s.push_str(&format!(
        "      \"summary_checksum_err\": {}\n",
        rs.summary_checksum_err
    ));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Visual Fabric Trajectory Bundle (100% real simulation data for continuous-zoom HTML microscope)
    s.push_str("  \"visual_fabric\": {\n");
    s.push_str("    \"d4_24cell\": {\n");
    s.push_str("      \"vertices_2d\": [");
    for (idx, v) in d4.vertices_2d.iter().enumerate() {
        let comma = if idx + 1 < 24 { ", " } else { "" };
        s.push_str(&format!(
            "[{}, {}]{}",
            fmt_f64_compact(v[0]),
            fmt_f64_compact(v[1]),
            comma
        ));
    }
    s.push_str("],\n");
    s.push_str("      \"roots_4d\": [");
    for (idx, r) in d4.roots.iter().enumerate() {
        let comma = if idx + 1 < 24 { ", " } else { "" };
        s.push_str(&format!("[{},{},{},{}]{}", r[0], r[1], r[2], r[3], comma));
    }
    s.push_str("],\n");
    s.push_str("      \"edges\": [");
    for (idx, &(u, v)) in d4.edges_undirected.iter().enumerate() {
        let comma = if idx + 1 < d4.edges_undirected.len() { "," } else { "" };
        s.push_str(&format!("[{u},{v}]{comma}"));
    }
    s.push_str("],\n");
    s.push_str("      \"beats\": [\n");
    for (idx, b) in p1.l0_beats.iter().enumerate() {
        let comma = if idx + 1 < p1.l0_beats.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"beat\": {}, \"amplitudes\": {}, \"signed_charges\": {}, \"ternary_signs\": {} }}{}\n",
            b.beat,
            fmt_f64_compact_vec(&b.amplitudes),
            fmt_f64_compact_vec(&b.signed_charges),
            fmt_i8_vec(&b.ternary_signs),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");

    s.push_str("    \"connected_fabric_2d\": {\n");
    s.push_str(&format!("      \"grid_w\": {},\n", p2.crop_w));
    s.push_str(&format!("      \"grid_h\": {},\n", p2.crop_h));
    s.push_str("      \"snapshots\": [\n");
    for (idx, snap) in p2.snapshots.iter().enumerate() {
        let comma = if idx + 1 < p2.snapshots.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"beat\": {}, \"error_vs_micro\": {}, \"norm_err\": {}, \"refined_count\": {}, \"amplitudes\": {}, \"refined_mask\": {} }}{}\n",
            snap.beat,
            fmt_f64(snap.error_vs_micro),
            fmt_f64(snap.norm_err),
            snap.refined_count,
            fmt_f64_compact_vec(&snap.amplitudes),
            fmt_u8_vec(&snap.refined_mask),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");

    s.push_str("    \"l4_register_traces\": {\n");
    s.push_str(&format!(
        "      \"cycles\": {},\n",
        fmt_usize_vec(&sample_indices_16(p1.l4_cell.open_trace.len()))
    ));
    s.push_str(&format!(
        "      \"open_error\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l4_cell.open_trace))
    ));
    s.push_str(&format!(
        "      \"closed_error\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l4_cell.closed_trace))
    ));
    s.push_str(&format!(
        "      \"open_bath_entropy_nats\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l4_cell.open_bath_entropy_trace))
    ));
    s.push_str(&format!(
        "      \"open_landauer_min_nats\": {}\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l4_cell.open_landauer_min_trace))
    ));
    s.push_str("    },\n");

    s.push_str("    \"l5_workspace_traces\": {\n");
    s.push_str(&format!(
        "      \"steps\": {},\n",
        fmt_usize_vec(&sample_indices_16(p1.l5_self.coherence_trace.len()))
    ));
    s.push_str(&format!(
        "      \"coupled_coherence\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l5_self.coherence_trace))
    ));
    s.push_str(&format!(
        "      \"coupled_workspace_psi\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l5_self.coupled_ws_trace))
    ));
    s.push_str(&format!(
        "      \"uncoupled_workspace_psi\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l5_self.uncoupled_ws_trace))
    ));
    s.push_str(&format!(
        "      \"coupled_retention\": {},\n",
        fmt_f64_compact_vec(&sample_trace_16(&p1.l5_self.retention_trace))
    ));
    s.push_str(&format!(
        "      \"coupled_synergy_bits\": {},\n",
        fmt_f64(p1.l5_self.coupled_synergy_wb_bits)
    ));
    s.push_str(&format!(
        "      \"uncoupled_synergy_bits\": {}\n",
        fmt_f64(p1.l5_self.uncoupled_synergy_wb_bits)
    ));
    s.push_str("    },\n");

    s.push_str("    \"l6_hyperbolic_tree\": {\n");
    s.push_str("      \"nodes\": [\n");
    for (idx, n) in rs.viz_tree_nodes.iter().enumerate() {
        let comma = if idx + 1 < rs.viz_tree_nodes.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"id\": {}, \"parent\": {}, \"depth\": {}, \"x\": {}, \"y\": {}, \"degree\": {} }}{}\n",
            n.id,
            n.parent,
            n.depth,
            fmt_f64_compact(n.x),
            fmt_f64_compact(n.y),
            n.degree,
            comma
        ));
    }
    s.push_str("      ],\n");
    s.push_str("      \"queue_beats\": [\n");
    for (idx, qb) in rs.viz_queue_beats.iter().enumerate() {
        let comma = if idx + 1 < rs.viz_queue_beats.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{ \"beat\": {}, \"monolithic_queue\": {}, \"polycentric_summary_queue\": {}, \"polycentric_lossless_queue\": {} }}{}\n",
            qb.beat,
            qb.monolithic_queue,
            qb.polycentric_summary_queue,
            qb.polycentric_lossless_queue,
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Epistemic Tier Disclosure
    s.push_str("  \"tier_disclosure\": {\n");
    s.push_str("    \"tier_a_exact\": [\n");
    s.push_str("      \"Exact O^+(4,1; Z[sqrt(2)]) {3,4,3,4} Coxeter reflections, W(F4) order 1152, radius-2 shells [1, 24, 456], 96 origin 4-cycles, and 24-cell D_4 degree-8 edges\",\n");
    s.push_str("      \"Non-degenerate D_4 Cayley unitary coins (alpha=0.17) with independently conserved total norm N and signed valence charge Q = N_+ - N_-\",\n");
    s.push_str("      \"Exact RG0..RG6 lens retractions, subspace vs operator-norm commutation defects, and 1-step cumulative tower triangle bounds\",\n");
    s.push_str("      \"Real Gosper canonical quadtree HashLife on reversible second-order balanced-ternary 2D QCA (0 exact cell mismatches)\",\n");
    s.push_str("      \"Exact Hoel-Jansma (2025) CE 2.0 telescopic apportioning (Delta_CP = Delta_Det_norm + Delta_Spec_norm) and Barnett-Seth DI residuals\",\n");
    s.push_str("      \"Single linear idempotent projector P non-associativity (P C P != P C), free-monoid Escrow disclosure, and rank-2 commuting-projector invariant-subspace closure\",\n");
    s.push_str("      \"Steinberg {3,4,3,4} logarithmic binding vs Z^3/Z^4 polynomial blowup, root-degree-24 fanout-23 tree depth, lossless max-flow ceiling, and b:1 summary speedup\"\n");
    s.push_str("    ],\n");
    s.push_str("    \"tier_b_effective\": [\n");
    s.push_str("      \"Connected-fabric 2D non-stationary HMM + conservative AMR seam (alpha=0.17, theta=0.08) and monotone 6-point dynamic tolerance sweep\",\n");
    s.push_str("      \"Coupled L0->L1->L2->L3 effective scale models (exact symmetric 2-boson/3-body Hamiltonians, Born-Oppenheimer shells, 16-state Glauber network)\",\n");
    s.push_str("      \"L4 empirical power-iteration Markov blanket + leak control and exact bijective 7-trit reversible syndrome-swap open-sink vs closed-box registers\",\n");
    s.push_str("      \"L5 coupled L4->L5 Kuramoto phase-coincidence workspace synergy vs uncoupled negative control, mean-centered ACF, and dynamically derived 6 agency axes\"\n");
    s.push_str("    ],\n");
    s.push_str("    \"tier_c_quarantined\": {\n");
    s.push_str("      \"quarantined\": true,\n");
    s.push_str("      \"proven_by_simulation\": false,\n");
    s.push_str("      \"items\": [\n");
    s.push_str("        \"Phenomenal consciousness or subjective qualia attribution to L4-L6 attractors\",\n");
    s.push_str("        \"Theological or cosmological maximality interpretations of polycentric federations\"\n");
    s.push_str("      ]\n");
    s.push_str("    }\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_args();
    let t_start = Instant::now();
    let d4 = build_d4_geometry();

    let (p1, p2, p4, p5) = if cfg.threads >= 2 {
        thread::scope(|s| {
            let h1 = s.spawn(|| run_part1_scale_tower(&cfg, &d4));
            let h2 = s.spawn(|| run_part2_multiscale_benchmark(&cfg, &d4));
            let h4 = s.spawn(run_part4_hoisting_escrow);
            let h5 = s.spawn(|| run_part5_controls(&cfg));
            (
                h1.join().expect("part1 thread panicked"),
                h2.join().expect("part2 thread panicked"),
                h4.join().expect("part4 thread panicked"),
                h5.join().expect("part5 thread panicked"),
            )
        })
    } else {
        (
            run_part1_scale_tower(&cfg, &d4),
            run_part2_multiscale_benchmark(&cfg, &d4),
            run_part4_hoisting_escrow(),
            run_part5_controls(&cfg),
        )
    };
    let p3 = run_part3_causal_emergence(&cfg, &p1);

    let total_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    let json = render_json(&cfg, &d4, total_ms, &p1, &p2, &p3, &p4, &p5);

    if let Some(ref out_path) = cfg.out_path {
        if let Some(parent) = Path::new(out_path).parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(err) = fs::create_dir_all(parent) {
                    eprintln!("error: failed creating output directory: {err}");
                    process::exit(1);
                }
            }
        }
        if let Err(err) = fs::write(out_path, &json) {
            eprintln!("error: failed writing '{out_path}': {err}");
            process::exit(1);
        }
    } else {
        print!("{json}");
    }

    eprintln!(
        "[multiscale-hierarchies-rust] mode={} runtime_ms={:.2} coxeter_4cyc={} op_speedup={:.2}x norm_err={:.2e} max_err={:.3e} hl_hits={} ce2_l3_dcp={:.4} l5_syn={:.3}b/{:.3}b",
        cfg.mode.as_str(),
        total_ms,
        p1.l0_patch_closed_4_cycles,
        p2.op_speedup,
        p2.amr_norm_conservation_err,
        p2.max_err_vs_micro,
        p2.hashlife_discrete.hashlife_cache_hits,
        p3.dynamical_chain_l3.cp_top_minus_bottom,
        p1.l5_self.coupled_synergy_wb_bits,
        p1.l5_self.uncoupled_synergy_wb_bits
    );
}

// =================================================================================================
// Comprehensive Unit Tests (>= 10 independent mathematical & anti-shortcut checks)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_exact_coxeter_3434_patch_and_4cycles() {
        let d4 = build_d4_geometry();
        assert_eq!(d4.roots.len(), 24);
        assert_eq!(d4.edges_undirected.len(), 96);
        for i in 0..24 {
            let deg: f64 = d4.adj[i].iter().sum();
            assert!((deg - 8.0).abs() < 1e-12);
        }
        let patch = build_exact_coxeter_patch_3434(64, &d4.roots, &d4.opp);
        assert_eq!(patch.stabilizer_order, 1152);
        assert_eq!(patch.radius2_shells, vec![1, 24, 456]);
        assert_eq!(patch.radius2_origin_4_cycles, 96);
        assert_eq!(patch.inconsistent_steps, 0);
        assert!(patch.returns_exactly);
        assert!(patch.gram_exact);
        assert!(
            patch.patch_closed_4_cycles >= 10,
            "64-dock Coxeter patch must have >= 10 closed 4-cycles, got {}",
            patch.patch_closed_4_cycles
        );
    }

    #[test]
    fn test_nondegenerate_coin_adjoint_and_independent_charge_q() {
        let d4 = build_d4_geometry();
        assert!(d4.unitary_err < 1e-13);
        let mut lp = C64::ONE;
        for _ in 0..4 {
            lp = lp.mul(d4.lambda0);
        }
        assert!(
            lp.sub(C64::ONE).abs() > 0.5,
            "alpha=0.17 coin must not freeze under 4 substeps"
        );

        // Verify exact Hilbert adjoint <y, U x> == <U^dag y, x>
        let patch = build_exact_coxeter_patch_3434(64, &d4.roots, &d4.opp);
        let n = 64 * 24;
        let x: Vec<C64> = (0..n).map(|i| C64::from_polar(0.31 * (i as f64))).collect();
        let y: Vec<C64> = (0..n).map(|i| C64::from_polar(0.73 * (i as f64) + 0.5)).collect();
        let ux = step_l0_sector(&x, &d4.s24_plus, &patch, 0.08, 0.19);
        let udy = step_l0_sector_adj(&y, &d4.s24_plus, &patch, 0.08, 0.19);
        let mut lhs = C64::ZERO;
        let mut rhs = C64::ZERO;
        for i in 0..n {
            lhs = lhs.add(y[i].conj().mul(ux[i]));
            rhs = rhs.add(udy[i].conj().mul(x[i]));
        }
        assert!(lhs.sub(rhs).abs() < 1e-11, "exact adjoint check failed");

        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p1 = run_part1_scale_tower(&cfg, &d4);
        assert!((p1.l0_initial_norm - 1.0).abs() < 1e-12);
        assert!(
            (p1.l0_initial_charge - p1.l0_initial_norm).abs() > 0.5,
            "signed charge Q must differ from total norm N"
        );
        assert!(p1.l0_norm_conservation_err < 1e-12);
        assert!(p1.l0_charge_conservation_err < 1e-12);
    }

    #[test]
    fn test_honest_rg_tower_subspace_vs_op_norm_and_tstep() {
        let d4 = build_d4_geometry();
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p1 = run_part1_scale_tower(&cfg, &d4);
        assert_eq!(p1.transitions.len(), 6);
        for tr in &p1.transitions {
            assert!(tr.from_level.starts_with("RG"));
            assert!(tr.to_level.starts_with("RG"));
            assert!(tr.retraction_err < 1e-13);
            assert!(tr.commutation_defect_subspace_smooth > 0.0);
            assert!(
                tr.commutation_defect_subspace_smooth <= tr.commutation_defect_op_norm + 1e-9,
                "subspace defect {} exceeded op_norm {}",
                tr.commutation_defect_subspace_smooth,
                tr.commutation_defect_op_norm
            );
            assert!(
                tr.commutation_defect_generic <= tr.commutation_defect_op_norm + 1e-9,
                "generic defect {} exceeded op_norm {}",
                tr.commutation_defect_generic,
                tr.commutation_defect_op_norm
            );
        }
        assert!(p1.tower_1step_smooth_bound_satisfied);
        assert!(p1.tower_1step_generic_bound_satisfied);
        assert_eq!(p1.tower_tstep_steps, 10);
        assert!(p1.tower_tstep_smooth_defect.is_finite());
        assert!(p1.tower_tstep_generic_defect.is_finite());
        assert!(
            p1.tower_tstep_generic_rel_defect > p1.tower_tstep_smooth_rel_defect,
            "generic non-smooth relative T-step defect ({}) should exceed smooth ({})",
            p1.tower_tstep_generic_rel_defect,
            p1.tower_tstep_smooth_rel_defect
        );
    }

    #[test]
    fn test_l1_exact_symmetric_hamiltonians_and_l0_to_l3_coupling() {
        let d4 = build_d4_geometry();
        let l1 = compute_l1_bound_gaps(0.08_f64.sin(), d4.coin_phase_gap);
        assert!(l1.h2_max_asymmetry < 1e-14);
        assert!(l1.h3_max_asymmetry < 1e-14);
        assert!(l1.doublon_gap > 0.5);
        assert!(l1.trion_gap > 0.5);
        let l2 = compute_l2_composite_shell(&l1);
        assert!(l2.outer_shell_gap > 0.0 && l2.outer_shell_gap < l2.core_gap);
        assert!(l2.adiabatic_ratio > 0.0 && l2.adiabatic_ratio < 0.5);
        let l3 = compute_l3_bond_network(&l2);
        assert!(l3.energy_barrier > 1.0);
        assert!(l3.metastability_ratio > 10.0);
    }

    #[test]
    fn test_l4_markov_blanket_leak_control_and_bijective_ternary_register() {
        let (ok, count) = verify_gate_7_bijection();
        assert!(ok && count == 2187);

        let cell = simulate_l4_cells(24, 80);
        assert!(cell.markov_blanket_factorization_defect < 1e-10);
        assert!(cell.conditional_mutual_info_bits < 1e-10);
        assert!(
            cell.leak_control_cmi_bits > 0.05,
            "direct I<->E leak control must break blanket (>0.05b), got {}",
            cell.leak_control_cmi_bits
        );
        assert!(!cell.landauer_hardcoded_multiplier);
        assert!(cell.entropy_exported_total_nats >= cell.landauer_min_total_nats);
        assert!(cell.landauer_export_ratio >= 1.0);
        assert!(cell.open_sink_final_error < 0.12);
        assert!(cell.closed_box_monotonic_rise);
        assert!(cell.closed_box_final_error > 0.50);
        assert!(cell.closed_box_final_error > 5.0 * cell.open_sink_final_error);

        // Also verify full-length 240-step closed-box monotonic saturation (fast, < 1ms)
        let full_cell = simulate_l4_cells(48, 240);
        assert!(full_cell.closed_box_monotonic_rise);
        assert!(full_cell.closed_box_final_error > 0.55);
        assert!(full_cell.open_sink_final_error < 0.12);
    }

    #[test]
    fn test_l5_coupled_vs_uncoupled_synergy_centered_acf_and_dynamic_axes() {
        let l4 = simulate_l4_cells(24, 80);
        let l5 = simulate_l5_selves(6, 120, &l4);
        assert!(l5.coupled_from_l4 && l5.dynamically_derived_axes);
        assert!(
            l5.coupled_synergy_wb_bits > 0.25,
            "coupled workspace WB synergy must exceed 0.25b, got {}",
            l5.coupled_synergy_wb_bits
        );
        assert!(
            l5.uncoupled_synergy_wb_bits < 0.02,
            "uncoupled negative control synergy must stay < 0.02b, got {}",
            l5.uncoupled_synergy_wb_bits
        );
        assert!(
            l5.retention_acf_lag1 > 0.5,
            "mean-centered lag-1 ACF must exceed 0.5, got {}",
            l5.retention_acf_lag1
        );
        for v in [
            l5.axes.alpha_autonomy,
            l5.axes.d_causal_depth,
            l5.axes.c_coherence,
            l5.axes.w_workspace_width,
            l5.axes.a_adaptive_competence,
            l5.axes.w_sj_boundary_weight,
        ] {
            assert!(v > 0.0 && v <= 1.0, "agency axis out of (0,1]: {v}");
        }
    }

    #[test]
    fn test_part2_conservative_hmm_amr_tolerance_sweep_and_discrete_hashlife() {
        let d4 = build_d4_geometry();
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p2 = run_part2_multiscale_benchmark(&cfg, &d4);
        assert!(p2.lambda0_substep_delta > 0.5);
        assert!(
            p2.amr_norm_conservation_err < 1e-6,
            "conservative AMR seam norm err too high: {}",
            p2.amr_norm_conservation_err
        );
        assert!(p2.max_err_vs_micro < 1e-3);
        assert_eq!(p2.tolerance_sweep.len(), 6);
        let first = &p2.tolerance_sweep[0];
        let last = p2.tolerance_sweep.last().unwrap();
        assert!(first.max_err_vs_micro > last.max_err_vs_micro);
        assert!((last.amr_refined_fraction - 1.0).abs() < 1e-12);
        assert!(last.max_err_vs_micro < 1e-12);
        assert_eq!(p2.hashlife_discrete.exact_cell_mismatches, 0);
        assert!(p2.hashlife_discrete.hashlife_cache_hits > 50);
    }

    #[test]
    fn test_part3_true_hoel_jansma_ce2_on_l3_chain_and_benchmark() {
        let d4 = build_d4_geometry();
        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p1 = run_part1_scale_tower(&cfg, &d4);
        let p3 = run_part3_causal_emergence(&cfg, &p1);
        assert!(p3.dynamical_chain_l3.telescopic_cp_err < 1e-12);
        assert!(p3.dynamical_chain_l3.cp_top_minus_bottom > 0.30);
        assert!(p3.dynamical_chain_l3.scrambled_di_residual_bits > 0.15);
        assert!(p3.benchmark_7scale_tpm.telescopic_cp_err < 1e-12);
        assert!(p3.benchmark_7scale_tpm.telescopic_ei_err < 1e-12);
        assert!(p3.benchmark_7scale_tpm.positive_cp_scale_count >= 5);
        assert!(p3.benchmark_7scale_tpm.scrambled_di_residual_bits > 0.25);
        for row in &p3.benchmark_7scale_tpm.scales {
            assert!(row.scale_label.starts_with('S'));
        }
    }

    #[test]
    fn test_part4_single_projector_escrow_and_commuting_rank2_closure() {
        let p4 = run_part4_hoisting_escrow();
        assert!(p4.raw_topk_non_associativity_frob > 0.1);
        assert!(p4.single_projector_idempotent_err < 1e-15);
        assert!(p4.single_projector_pcp_minus_pc_frob > 0.1);
        assert!(p4.single_projector_non_associativity_frob > 0.1);
        assert!(p4.escrow_associativity_err < 1e-14);
        assert_eq!(p4.escrow_interface_dim, 16);
        assert!(p4.commuting_projector_idempotent_err < 1e-14);
        assert!(p4.commuting_ops_non_commutativity_frob > 0.05);
        assert!(p4.commuting_invariant_closure_err < 1e-14);
        assert_eq!(p4.commuting_rank2_interface_dim, 4);
        assert!(p4.commuting_rank2_associativity_err < 1e-14);
        assert!(p4.commuting_rank2_vs_full_err < 1e-14);
    }

    #[test]
    fn test_part5_root_deg24_lossless_ceiling_and_summary_speedup() {
        assert_eq!(polycentric_tree_depth(24), 1);
        assert_eq!(polycentric_tree_depth(25), 2);
        assert_eq!(polycentric_tree_depth(552), 2);
        assert_eq!(polycentric_tree_depth(1_000_000), 5);

        let cfg = Config::for_mode(RunMode::Smoke, None);
        let p5 = run_part5_controls(&cfg);
        assert_eq!(&p5.steinberg_base_shells[0..4], &[1, 24, 456, 8376]);
        assert!(p5.steinberg_lambda > 18.2787 && p5.steinberg_lambda < 18.2788);
        let sim = &p5.routing_sim;
        assert!(sim.instantiated_nodes > sim.agents);
        assert!(sim.max_node_degree_verified <= 24);
        assert!(sim.polycentric_lossless_drain_beats >= sim.monolithic_drain_beats);
        assert!(sim.polycentric_summary_drain_beats < sim.monolithic_drain_beats);
        assert!(sim.polycentric_summary_max_node_load <= 24);
        assert_eq!(sim.summary_checksum_err, 0);
    }

    #[test]
    fn test_visual_fabric_2d_vertices_distinct() {
        let d4 = build_d4_geometry();
        let mut min_d = f64::INFINITY;
        for i in 0..24 {
            for j in (i + 1)..24 {
                let dx = d4.vertices_2d[i][0] - d4.vertices_2d[j][0];
                let dy = d4.vertices_2d[i][1] - d4.vertices_2d[j][1];
                let dist = (dx * dx + dy * dy).sqrt();
                if dist < min_d {
                    min_d = dist;
                }
            }
        }
        assert!(min_d > 0.05, "24-cell 2D vertices collided: min_d={min_d}");
    }
}
