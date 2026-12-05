use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::time::Instant;

// =================================================================================================
// SIX-UNIVERSE KALUZA-KLEIN CHANNEL FOLDING, DIMENSIONAL ABLATION & CONCENTRIC DISPERSION ENGINE
// Pure Rust std only, strictly deterministic (zero PRNG), exact integer Lorentz & lattice graphs.
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Cpx {
    re: f64,
    im: f64,
}

impl Cpx {
    const ZERO: Cpx = Cpx { re: 0.0, im: 0.0 };
    const ONE: Cpx = Cpx { re: 1.0, im: 0.0 };

    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    fn from_angle(x: f64) -> Self {
        Self {
            re: x.cos(),
            im: x.sin(),
        }
    }

    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

#[derive(Clone, Debug)]
struct PatchGraph {
    id: &'static str,
    label: &'static str,
    dimension: usize,
    curvature: i32,
    degree: usize,
    channels: usize,
    radius: usize,
    num_cells: usize,
    shell_counts: Vec<usize>,
    /// adj[u][d] = Some((v, recip_d)) if inside patch, None if escaping across outer boundary
    adj: Vec<Vec<Option<(usize, usize)>>>,
    /// Closed/periodic neighbor table for closed-box vs open-sink comparison
    closed_adj: Vec<Vec<(usize, usize)>>,
    /// Opposite direction involution on 0..degree
    opp_dir: Vec<usize>,
}

// =================================================================================================
// 1. EXACT INTEGER COORDINATE & LORENTZ REFLECTION GRAPH BUILDERS FOR ALL 6 UNIVERSES
// =================================================================================================

fn build_e2_hex63(radius: usize) -> PatchGraph {
    let dirs: [(i64, i64); 6] = [(1, 0), (0, 1), (-1, 1), (-1, 0), (0, -1), (1, -1)];
    let opp_dir = vec![3, 4, 5, 0, 1, 2];

    let mut coords: Vec<(i64, i64)> = Vec::new();
    let mut index: HashMap<(i64, i64), usize> = HashMap::new();
    let mut shell_counts = vec![0usize; radius + 1];

    let r_i = radius as i64;
    // BFS by exact hex distance to order cells by shell
    let mut q: VecDeque<((i64, i64), usize)> = VecDeque::new();
    index.insert((0, 0), 0);
    coords.push((0, 0));
    shell_counts[0] = 1;
    q.push_back(((0, 0), 0));

    while let Some(((x, y), dist)) = q.pop_front() {
        if dist >= radius {
            continue;
        }
        for &(dx, dy) in &dirs {
            let nx = x + dx;
            let ny = y + dy;
            let hex_d = (nx.abs() + ny.abs() + (nx + ny).abs()) / 2;
            if hex_d <= r_i && !index.contains_key(&(nx, ny)) {
                let id = coords.len();
                index.insert((nx, ny), id);
                coords.push((nx, ny));
                shell_counts[dist + 1] += 1;
                q.push_back(((nx, ny), dist + 1));
            }
        }
    }

    let n = coords.len();
    let mut adj = vec![vec![None; 6]; n];
    for (u, &(x, y)) in coords.iter().enumerate() {
        for (d, &(dx, dy)) in dirs.iter().enumerate() {
            if let Some(&v) = index.get(&(x + dx, y + dy)) {
                adj[u][d] = Some((v, opp_dir[d]));
            }
        }
    }

    // Closed periodic hex torus of side L_t = 2 * radius + 1 (or capped at 16 for fast evolution)
    let side = (2 * radius + 1).min(17) as i64;
    let closed_n = (side * side) as usize;
    let mut closed_adj = vec![vec![(0usize, 0usize); 6]; closed_n];
    for x in 0..side {
        for y in 0..side {
            let u = (x * side + y) as usize;
            for (d, &(dx, dy)) in dirs.iter().enumerate() {
                let nx = (x + dx).rem_euclid(side);
                let ny = (y + dy).rem_euclid(side);
                let v = (nx * side + ny) as usize;
                closed_adj[u][d] = (v, opp_dir[d]);
            }
        }
    }

    PatchGraph {
        id: "e2_hex63",
        label: "Flat 2D {6,3}",
        dimension: 2,
        curvature: 0,
        degree: 6,
        channels: 4,
        radius,
        num_cells: n,
        shell_counts,
        adj,
        closed_adj,
        opp_dir,
    }
}

fn h2_reflect(v: [i128; 3], dir: usize) -> [i128; 3] {
    // Exact integer Lorentz metric G = diag(-4, 2, 6), normals v_m with <v_m, v_m>_G = 4
    // R_m(x) = x - (<x, v_m>_G / 2) * v_m
    let normals: [[i128; 3]; 6] = [
        [1, 2, 0],
        [1, 1, 1],
        [1, -1, 1],
        [1, -2, 0],
        [1, -1, -1],
        [1, 1, -1],
    ];
    let n = normals[dir];
    let half_dot = -2 * v[0] * n[0] + v[1] * n[1] + 3 * v[2] * n[2];
    [
        v[0] - half_dot * n[0],
        v[1] - half_dot * n[1],
        v[2] - half_dot * n[2],
    ]
}

fn build_h2_hex64(radius: usize) -> PatchGraph {
    let opp_dir = vec![3, 4, 5, 0, 1, 2];
    // For RACG reflection graphs, crossing facet d from cell w = R_{i1}...R_{ik} goes to w * R_d,
    // so the reciprocal facet on the neighbor is the SAME generator index d (since R_d^2 = I)!
    // Record exact 3x3 integer matrix M in O^+(2, 1, Z) acting on center c0 = (1, 0, 0).
    let id_mat: [[i128; 3]; 3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    let mut gen_mats = [[[0i128; 3]; 3]; 6];
    for d in 0..6 {
        for col in 0..3 {
            let mut e = [0i128; 3];
            e[col] = 1;
            let r = h2_reflect(e, d);
            for row in 0..3 {
                gen_mats[d][row][col] = r[row];
            }
        }
    }
    let mul3 = |a: [[i128; 3]; 3], b: [[i128; 3]; 3]| -> [[i128; 3]; 3] {
        let mut out = [[0i128; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut s = 0i128;
                for k in 0..3 {
                    s += a[i][k] * b[k][j];
                }
                out[i][j] = s;
            }
        }
        out
    };

    let center_of = |m: &[[i128; 3]; 3]| -> [i128; 3] { [m[0][0], m[1][0], m[2][0]] };

    let mut mats: Vec<[[i128; 3]; 3]> = Vec::new();
    let mut index: HashMap<[i128; 3], usize> = HashMap::new();
    let mut shell_counts = vec![0usize; radius + 1];
    let mut q: VecDeque<(usize, usize)> = VecDeque::new();

    mats.push(id_mat);
    index.insert(center_of(&id_mat), 0);
    shell_counts[0] = 1;
    q.push_back((0, 0));

    while let Some((u, dist)) = q.pop_front() {
        if dist >= radius {
            continue;
        }
        let mu = mats[u];
        for d in 0..6 {
            let mv = mul3(mu, gen_mats[d]);
            let c = center_of(&mv);
            if !index.contains_key(&c) {
                let v = mats.len();
                index.insert(c, v);
                mats.push(mv);
                shell_counts[dist + 1] += 1;
                q.push_back((v, dist + 1));
            }
        }
    }

    let n = mats.len();
    let mut adj = vec![vec![None; 6]; n];
    for u in 0..n {
        let mu = mats[u];
        for d in 0..6 {
            let mv = mul3(mu, gen_mats[d]);
            let c = center_of(&mv);
            if let Some(&v) = index.get(&c) {
                adj[u][d] = Some((v, d));
            }
        }
    }

    // Closed control: reflect outer ports back to self on same port
    let mut closed_adj = vec![vec![(0usize, 0usize); 6]; n];
    for u in 0..n {
        for d in 0..6 {
            closed_adj[u][d] = adj[u][d].unwrap_or((u, d));
        }
    }

    PatchGraph {
        id: "h2_hex64",
        label: "Curved 2D {6,4}",
        dimension: 2,
        curvature: -1,
        degree: 6,
        channels: 4,
        radius,
        num_cells: n,
        shell_counts,
        adj,
        closed_adj,
        opp_dir,
    }
}

fn d3_roots() -> [[i64; 3]; 12] {
    [
        [1, 1, 0],
        [1, -1, 0],
        [-1, 1, 0],
        [-1, -1, 0],
        [1, 0, 1],
        [1, 0, -1],
        [-1, 0, 1],
        [-1, 0, -1],
        [0, 1, 1],
        [0, 1, -1],
        [0, -1, 1],
        [0, -1, -1],
    ]
}

fn build_e3_d3(radius: usize) -> PatchGraph {
    let dirs = d3_roots();
    let mut opp_dir = vec![0usize; 12];
    for i in 0..12 {
        for j in 0..12 {
            if dirs[i][0] == -dirs[j][0] && dirs[i][1] == -dirs[j][1] && dirs[i][2] == -dirs[j][2] {
                opp_dir[i] = j;
            }
        }
    }

    let mut coords: Vec<[i64; 3]> = Vec::new();
    let mut index: HashMap<[i64; 3], usize> = HashMap::new();
    let mut shell_counts = vec![0usize; radius + 1];
    let mut q: VecDeque<([i64; 3], usize)> = VecDeque::new();

    coords.push([0, 0, 0]);
    index.insert([0, 0, 0], 0);
    shell_counts[0] = 1;
    q.push_back(([0, 0, 0], 0));

    while let Some((p, dist)) = q.pop_front() {
        if dist >= radius {
            continue;
        }
        for &dvec in &dirs {
            let np = [p[0] + dvec[0], p[1] + dvec[1], p[2] + dvec[2]];
            if !index.contains_key(&np) {
                let id = coords.len();
                index.insert(np, id);
                coords.push(np);
                shell_counts[dist + 1] += 1;
                q.push_back((np, dist + 1));
            }
        }
    }

    let n = coords.len();
    let mut adj = vec![vec![None; 12]; n];
    for (u, &p) in coords.iter().enumerate() {
        for (d, &dvec) in dirs.iter().enumerate() {
            let np = [p[0] + dvec[0], p[1] + dvec[1], p[2] + dvec[2]];
            if let Some(&v) = index.get(&np) {
                adj[u][d] = Some((v, opp_dir[d]));
            }
        }
    }

    // Periodic D3 torus mod M (even M = 8 gives 8^3/2 = 256 FCC cells)
    let m: i64 = if radius <= 3 { 6 } else { 8 };
    let mut t_coords: Vec<[i64; 3]> = Vec::new();
    let mut t_index: HashMap<[i64; 3], usize> = HashMap::new();
    for x in 0..m {
        for y in 0..m {
            for z in 0..m {
                if (x + y + z) % 2 == 0 {
                    let id = t_coords.len();
                    t_index.insert([x, y, z], id);
                    t_coords.push([x, y, z]);
                }
            }
        }
    }
    let tn = t_coords.len();
    let mut closed_adj = vec![vec![(0usize, 0usize); 12]; tn];
    for (u, &p) in t_coords.iter().enumerate() {
        for (d, &dvec) in dirs.iter().enumerate() {
            let np = [
                (p[0] + dvec[0]).rem_euclid(m),
                (p[1] + dvec[1]).rem_euclid(m),
                (p[2] + dvec[2]).rem_euclid(m),
            ];
            let v = t_index[&np];
            closed_adj[u][d] = (v, opp_dir[d]);
        }
    }

    PatchGraph {
        id: "e3_d3",
        label: "Flat 3D D3",
        dimension: 3,
        curvature: 0,
        degree: 12,
        channels: 2,
        radius,
        num_cells: n,
        shell_counts,
        adj,
        closed_adj,
        opp_dir,
    }
}

fn oct8_normals_3d() -> [[i64; 3]; 8] {
    let mut out = [[0i64; 3]; 8];
    for f in 0..8 {
        out[f][0] = if (f / 4) == 0 { 1 } else { -1 };
        out[f][1] = if (f / 2) % 2 == 0 { 1 } else { -1 };
        out[f][2] = if f % 2 == 0 { 1 } else { -1 };
    }
    out
}

fn build_h3_oct344(radius: usize) -> PatchGraph {
    let n3 = oct8_normals_3d();
    let opp_dir: Vec<usize> = (0..8).map(|f| 7 - f).collect();
    // Exact O^+(3, 1, Z) reflection matrices R_f(v) = v - <v, n_f>_J n_f with n_f = (1, +-1, +-1, +-1)
    let mut gen_mats = [[[0i128; 4]; 4]; 8];
    for f in 0..8 {
        let nf = [1i128, n3[f][0] as i128, n3[f][1] as i128, n3[f][2] as i128];
        for i in 0..4 {
            for j in 0..4 {
                let sgn = if j == 0 { -1i128 } else { 1i128 };
                let id_ij = if i == j { 1i128 } else { 0i128 };
                gen_mats[f][i][j] = id_ij - nf[i] * sgn * nf[j];
            }
        }
    }
    let mul4 = |a: [[i128; 4]; 4], b: [[i128; 4]; 4]| -> [[i128; 4]; 4] {
        let mut out = [[0i128; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0i128;
                for k in 0..4 {
                    s += a[i][k] * b[k][j];
                }
                out[i][j] = s;
            }
        }
        out
    };
    let center_of = |m: &[[i128; 4]; 4]| -> [i128; 4] { [m[0][0], m[1][0], m[2][0], m[3][0]] };
    let id_mat: [[i128; 4]; 4] = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
    ];

    let mut mats: Vec<[[i128; 4]; 4]> = Vec::new();
    let mut index: HashMap<[i128; 4], usize> = HashMap::new();
    let mut shell_counts = vec![0usize; radius + 1];
    let mut q: VecDeque<(usize, usize)> = VecDeque::new();

    mats.push(id_mat);
    index.insert(center_of(&id_mat), 0);
    shell_counts[0] = 1;
    q.push_back((0, 0));

    while let Some((u, dist)) = q.pop_front() {
        if dist >= radius {
            continue;
        }
        let mu = mats[u];
        for d in 0..8 {
            let mv = mul4(mu, gen_mats[d]);
            let c = center_of(&mv);
            if !index.contains_key(&c) {
                let v = mats.len();
                index.insert(c, v);
                mats.push(mv);
                shell_counts[dist + 1] += 1;
                q.push_back((v, dist + 1));
            }
        }
    }

    let n = mats.len();
    let mut adj = vec![vec![None; 8]; n];
    for u in 0..n {
        let mu = mats[u];
        for d in 0..8 {
            let mv = mul4(mu, gen_mats[d]);
            let c = center_of(&mv);
            if let Some(&v) = index.get(&c) {
                adj[u][d] = Some((v, d));
            }
        }
    }

    let mut closed_adj = vec![vec![(0usize, 0usize); 8]; n];
    for u in 0..n {
        for d in 0..8 {
            closed_adj[u][d] = adj[u][d].unwrap_or((u, d));
        }
    }

    PatchGraph {
        id: "h3_oct344",
        label: "Curved 3D {3,4,4}",
        dimension: 3,
        curvature: -1,
        degree: 8,
        channels: 3,
        radius,
        num_cells: n,
        shell_counts,
        adj,
        closed_adj,
        opp_dir,
    }
}

fn d4_roots() -> [[i64; 4]; 24] {
    [
        [1, 1, 0, 0],
        [1, -1, 0, 0],
        [-1, 1, 0, 0],
        [-1, -1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, -1, 0],
        [-1, 0, 1, 0],
        [-1, 0, -1, 0],
        [1, 0, 0, 1],
        [1, 0, 0, -1],
        [-1, 0, 0, 1],
        [-1, 0, 0, -1],
        [0, 1, 1, 0],
        [0, 1, -1, 0],
        [0, -1, 1, 0],
        [0, -1, -1, 0],
        [0, 1, 0, 1],
        [0, 1, 0, -1],
        [0, -1, 0, 1],
        [0, -1, 0, -1],
        [0, 0, 1, 1],
        [0, 0, 1, -1],
        [0, 0, -1, 1],
        [0, 0, -1, -1],
    ]
}

fn build_e4_d4(radius: usize) -> PatchGraph {
    let dirs = d4_roots();
    let mut opp_dir = vec![0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if dirs[i][0] == -dirs[j][0]
                && dirs[i][1] == -dirs[j][1]
                && dirs[i][2] == -dirs[j][2]
                && dirs[i][3] == -dirs[j][3]
            {
                opp_dir[i] = j;
            }
        }
    }

    let mut coords: Vec<[i64; 4]> = Vec::new();
    let mut index: HashMap<[i64; 4], usize> = HashMap::new();
    let mut shell_counts = vec![0usize; radius + 1];
    let mut q: VecDeque<([i64; 4], usize)> = VecDeque::new();

    coords.push([0, 0, 0, 0]);
    index.insert([0, 0, 0, 0], 0);
    shell_counts[0] = 1;
    q.push_back(([0, 0, 0, 0], 0));

    while let Some((p, dist)) = q.pop_front() {
        if dist >= radius {
            continue;
        }
        for &dvec in &dirs {
            let np = [
                p[0] + dvec[0],
                p[1] + dvec[1],
                p[2] + dvec[2],
                p[3] + dvec[3],
            ];
            if !index.contains_key(&np) {
                let id = coords.len();
                index.insert(np, id);
                coords.push(np);
                shell_counts[dist + 1] += 1;
                q.push_back((np, dist + 1));
            }
        }
    }

    let n = coords.len();
    let mut adj = vec![vec![None; 24]; n];
    for (u, &p) in coords.iter().enumerate() {
        for (d, &dvec) in dirs.iter().enumerate() {
            let np = [
                p[0] + dvec[0],
                p[1] + dvec[1],
                p[2] + dvec[2],
                p[3] + dvec[3],
            ];
            if let Some(&v) = index.get(&np) {
                adj[u][d] = Some((v, opp_dir[d]));
            }
        }
    }

    // Periodic D4 torus mod 4 (4^4 / 2 = 128 cells) or mod 6 (648 cells)
    let m: i64 = 4;
    let mut t_coords: Vec<[i64; 4]> = Vec::new();
    let mut t_index: HashMap<[i64; 4], usize> = HashMap::new();
    for a in 0..m {
        for b in 0..m {
            for c in 0..m {
                for e in 0..m {
                    if (a + b + c + e) % 2 == 0 {
                        let id = t_coords.len();
                        t_index.insert([a, b, c, e], id);
                        t_coords.push([a, b, c, e]);
                    }
                }
            }
        }
    }
    let tn = t_coords.len();
    let mut closed_adj = vec![vec![(0usize, 0usize); 24]; tn];
    for (u, &p) in t_coords.iter().enumerate() {
        for (d, &dvec) in dirs.iter().enumerate() {
            let np = [
                (p[0] + dvec[0]).rem_euclid(m),
                (p[1] + dvec[1]).rem_euclid(m),
                (p[2] + dvec[2]).rem_euclid(m),
                (p[3] + dvec[3]).rem_euclid(m),
            ];
            let v = t_index[&np];
            closed_adj[u][d] = (v, opp_dir[d]);
        }
    }

    PatchGraph {
        id: "e4_d4",
        label: "Flat 4D D4 {3,4,3,3}",
        dimension: 4,
        curvature: 0,
        degree: 24,
        channels: 1,
        radius,
        num_cells: n,
        shell_counts,
        adj,
        closed_adj,
        opp_dir,
    }
}

fn build_h4_3434(radius: usize) -> PatchGraph {
    let roots = d4_roots();
    let mut opp_dir = vec![0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if roots[i][0] == -roots[j][0]
                && roots[i][1] == -roots[j][1]
                && roots[i][2] == -roots[j][2]
                && roots[i][3] == -roots[j][3]
            {
                opp_dir[i] = j;
            }
        }
    }

    // Exact integer O^+(4, 1, Z) reflection matrices R_k = I - 2 n_k n_k^T J
    // with unit spacelike normals n_k = (1, r_k), <n_k, n_k>_J = -1 + 2 = 1.
    let mut gen_mats = [[[0i128; 5]; 5]; 24];
    for f in 0..24 {
        let nf = [
            1i128,
            roots[f][0] as i128,
            roots[f][1] as i128,
            roots[f][2] as i128,
            roots[f][3] as i128,
        ];
        for i in 0..5 {
            for j in 0..5 {
                let sgn = if j == 0 { -1i128 } else { 1i128 };
                let id_ij = if i == j { 1i128 } else { 0i128 };
                gen_mats[f][i][j] = id_ij - 2 * nf[i] * sgn * nf[j];
            }
        }
    }

    let mul5 = |a: [[i128; 5]; 5], b: [[i128; 5]; 5]| -> [[i128; 5]; 5] {
        let mut out = [[0i128; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let mut s = 0i128;
                for k in 0..5 {
                    s += a[i][k] * b[k][j];
                }
                out[i][j] = s;
            }
        }
        out
    };
    let center_of = |m: &[[i128; 5]; 5]| -> [i128; 5] {
        [m[0][0], m[1][0], m[2][0], m[3][0], m[4][0]]
    };
    let id_mat: [[i128; 5]; 5] = [
        [1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, 1],
    ];

    let mut mats: Vec<[[i128; 5]; 5]> = Vec::new();
    let mut index: HashMap<[i128; 5], usize> = HashMap::new();
    let mut shell_counts = vec![0usize; radius + 1];
    let mut q: VecDeque<(usize, usize)> = VecDeque::new();

    mats.push(id_mat);
    index.insert(center_of(&id_mat), 0);
    shell_counts[0] = 1;
    q.push_back((0, 0));

    while let Some((u, dist)) = q.pop_front() {
        if dist >= radius {
            continue;
        }
        let mu = mats[u];
        for d in 0..24 {
            let mv = mul5(mu, gen_mats[d]);
            let c = center_of(&mv);
            if !index.contains_key(&c) {
                let v = mats.len();
                index.insert(c, v);
                mats.push(mv);
                shell_counts[dist + 1] += 1;
                q.push_back((v, dist + 1));
            }
        }
    }

    let n = mats.len();
    let mut adj = vec![vec![None; 24]; n];
    for u in 0..n {
        let mu = mats[u];
        for d in 0..24 {
            let mv = mul5(mu, gen_mats[d]);
            let c = center_of(&mv);
            if let Some(&v) = index.get(&c) {
                adj[u][d] = Some((v, d));
            }
        }
    }

    let mut closed_adj = vec![vec![(0usize, 0usize); 24]; n];
    for u in 0..n {
        for d in 0..24 {
            closed_adj[u][d] = adj[u][d].unwrap_or((u, d));
        }
    }

    PatchGraph {
        id: "h4_3434",
        label: "Curved 4D {3,4,3,4}",
        dimension: 4,
        curvature: -1,
        degree: 24,
        channels: 1,
        radius,
        num_cells: n,
        shell_counts,
        adj,
        closed_adj,
        opp_dir,
    }
}

// =================================================================================================
// 2. ROTATIONAL 4TH-ORDER ANISOTROPY DEFECT MEASUREMENT
// =================================================================================================

#[derive(Clone, Debug)]
struct IsotropyMetrics {
    axial_m4: f64,
    three_cross_m4: f64,
    quartic_tensor_defect: f64,
    unit_sphere_min_m4: f64,
    unit_sphere_max_m4: f64,
    relative_anisotropy: f64,
    exact_axis_vs_diag_split: f64,
    is_fourth_order_isotropic: bool,
}

fn measure_isotropy(vectors: &[Vec<f64>], dim: usize) -> IsotropyMetrics {
    let mut sum_x4 = 0.0f64;
    let mut sum_x2y2 = 0.0f64;
    for v in vectors {
        sum_x4 += v[0].powi(4);
        sum_x2y2 += v[0].powi(2) * v[1].powi(2);
    }
    let three_cross = 3.0 * sum_x2y2;
    let tensor_defect = (sum_x4 - three_cross).abs();

    let eval_m4 = |k: &[f64]| -> f64 {
        let mut s = 0.0f64;
        for v in vectors {
            let mut dot = 0.0f64;
            for c in 0..dim {
                dot += v[c] * k[c];
            }
            s += dot.powi(4);
        }
        s
    };

    let mut axis = vec![0.0f64; dim];
    axis[0] = 1.0;
    let diag = vec![1.0 / (dim as f64).sqrt(); dim];
    let exact_axis_vs_diag_split = (eval_m4(&diag) - eval_m4(&axis)).abs();

    // Deterministic angular sampling over S^{dim-1}
    let mut min_v = f64::INFINITY;
    let mut max_v = f64::NEG_INFINITY;
    let mut sum_v = 0.0f64;
    let mut count = 0usize;

    let mut push_dir = |k: &[f64]| {
        let val = eval_m4(k);
        assert!(val.is_finite());
        if val < min_v {
            min_v = val;
        }
        if val > max_v {
            max_v = val;
        }
        sum_v += val;
        count += 1;
    };

    push_dir(&axis);
    push_dir(&diag);
    if dim == 2 {
        let steps = 720usize;
        for i in 0..steps {
            let a = 2.0 * PI * (i as f64) / (steps as f64);
            push_dir(&[a.cos(), a.sin()]);
        }
    } else if dim == 3 {
        let n_pts = 600usize;
        let phi = (1.0 + 5.0f64.sqrt()) / 2.0;
        for i in 0..n_pts {
            let z = 1.0 - 2.0 * ((i as f64) + 0.5) / (n_pts as f64);
            let r = (1.0 - z * z).max(0.0).sqrt();
            let th = 2.0 * PI * (i as f64) / phi;
            push_dir(&[r * th.cos(), r * th.sin(), z]);
        }
    } else {
        // Deterministic Hopf grid on S^3
        let na = 14usize;
        let nb = 14usize;
        let nc = 10usize;
        for ia in 0..na {
            let a = PI * ((ia as f64) + 0.5) / (2.0 * (na as f64));
            for ib in 0..nb {
                let b = 2.0 * PI * (ib as f64) / (nb as f64);
                for ic in 0..nc {
                    let c = 2.0 * PI * (ic as f64) / (nc as f64);
                    push_dir(&[
                        a.cos() * b.cos(),
                        a.cos() * b.sin(),
                        a.sin() * c.cos(),
                        a.sin() * c.sin(),
                    ]);
                }
            }
        }
    }

    let mean_v = sum_v / (count as f64);
    let rel_aniso = (max_v - min_v) / mean_v;
    assert!(rel_aniso.is_finite());

    IsotropyMetrics {
        axial_m4: sum_x4,
        three_cross_m4: three_cross,
        quartic_tensor_defect: tensor_defect,
        unit_sphere_min_m4: min_v,
        unit_sphere_max_m4: max_v,
        relative_anisotropy: rel_aniso,
        exact_axis_vs_diag_split,
        is_fourth_order_isotropic: tensor_defect < 1e-10 && rel_aniso < 1e-10,
    }
}

fn local_vectors_for(g: &PatchGraph) -> Vec<Vec<f64>> {
    match g.id {
        "e2_hex63" | "h2_hex64" => {
            let s3 = 3.0f64.sqrt();
            vec![
                vec![2.0, 0.0],
                vec![1.0, s3],
                vec![-1.0, s3],
                vec![-2.0, 0.0],
                vec![-1.0, -s3],
                vec![1.0, -s3],
            ]
        }
        "e3_d3" => d3_roots()
            .iter()
            .map(|r| vec![r[0] as f64, r[1] as f64, r[2] as f64])
            .collect(),
        "h3_oct344" => oct8_normals_3d()
            .iter()
            .map(|r| vec![r[0] as f64, r[1] as f64, r[2] as f64])
            .collect(),
        "e4_d4" | "h4_3434" => d4_roots()
            .iter()
            .map(|r| vec![r[0] as f64, r[1] as f64, r[2] as f64, r[3] as f64])
            .collect(),
        _ => unreachable!(),
    }
}

// =================================================================================================
// 3. APPLES-TO-APPLES DIRICHLET BALL, INFINITE-LATTICE RETURN WALK & BULK ENTROPY EXPORT
// =================================================================================================
// Every universe is evaluated under the EXACT SAME open-ball boundary conditions and observables
// (zero curvature-gated code paths). We separate:
//   (a) single-walker Polya return on infinite lattices (3D D3 & 4D D4 ARE transient O(t^{-d/2}),
//       2D {6,3} is recurrent, and hyperbolic lattices decay exponentially O(rho^{2t})), from
//   (b) constant-density bulk entropy export capacity |dB_R| / |B_R|, which vanishes as O(d/R) on
//       ALL Euclidean lattices while staying strictly positive on ALL hyperbolic lattices.

#[derive(Clone, Debug)]
struct SpectralAndSinkMetrics {
    matched_ball_radius: usize,
    matched_ball_num_cells: usize,
    matched_ball_dirichlet_rho_norm: f64,
    matched_ball_dirichlet_gap_upper_bound: f64,
    matched_return_walk_prob: f64,
    matched_return_walk_rho_est: f64,
    matched_boundary_to_volume_ratio: f64,
    matched_unitary_core_return: f64,
    matched_unitary_trapped_norm: f64,
    full_ball_dirichlet_rho_norm: f64,
    full_ball_dirichlet_gap_upper_bound: f64,
    full_return_walk_prob: f64,
    full_return_walk_rho_est: f64,
    open_ball_markov_return_prob: f64,
    single_walker_qec_margin: f64,
    single_walker_qec_fidelity: f64,
    shell_growth_ratio_last: f64,
    full_boundary_to_volume_ratio: f64,
    boundary_ratio_r10: f64,
    boundary_ratio_r50: f64,
    bulk_trapped_eta_r50: f64,
    bulk_qec_margin_r50: f64,
    bulk_qec_fidelity_r50: f64,
    bulk_qec_bath_entropy_r50: f64,
    constant_density_bulk_cooling_sustained: bool,
    single_walker_polya_regime: &'static str,
}

fn dirichlet_ball_rho_norm(g: &PatchGraph) -> f64 {
    let n = g.num_cells;
    let d_f = g.degree as f64;
    let mut vec_x = vec![1.0 / (n as f64).sqrt(); n];
    let mut vec_y = vec![0.0f64; n];
    let mut rayleigh = 0.0f64;
    for _ in 0..80 {
        for u in 0..n {
            let mut s = 0.0f64;
            for edge in &g.adj[u] {
                if let Some((v, _)) = *edge {
                    s += vec_x[v];
                }
            }
            vec_y[u] = s;
        }
        let mut dot_xy = 0.0f64;
        let mut norm_y2 = 0.0f64;
        for u in 0..n {
            dot_xy += vec_x[u] * vec_y[u];
            norm_y2 += vec_y[u] * vec_y[u];
        }
        rayleigh = dot_xy;
        let inv = 1.0 / norm_y2.sqrt();
        for u in 0..n {
            vec_x[u] = vec_y[u] * inv;
        }
    }
    let rho_norm = rayleigh / d_f;
    assert!(rho_norm.is_finite() && rho_norm > 0.0 && rho_norm <= 1.0 + 1e-12);
    rho_norm
}

/// Exact boundary-free simple random walk return probability p_{2t}(0, 0) on infinite graph
/// up to max_steps = 2 * g.radius (no walk returning to origin can reach the boundary).
fn exact_infinite_return_walk(g: &PatchGraph) -> (f64, f64, f64) {
    let n = g.num_cells;
    let d_f = g.degree as f64;
    let max_steps = 2 * g.radius;
    let mut prob = vec![0.0f64; n];
    let mut next_prob = vec![0.0f64; n];
    prob[0] = 1.0;
    let mut p_2r = 0.0f64;
    let mut cum_return = 0.0f64;
    for step in 1..=max_steps {
        for v in next_prob.iter_mut() {
            *v = 0.0;
        }
        for u in 0..n {
            let pu = prob[u];
            if pu == 0.0 {
                continue;
            }
            let share = pu / d_f;
            for edge in &g.adj[u] {
                if let Some((v, _)) = *edge {
                    next_prob[v] += share;
                }
            }
        }
        std::mem::swap(&mut prob, &mut next_prob);
        if step % 2 == 0 {
            cum_return += prob[0];
            if step == max_steps {
                p_2r = prob[0];
            }
        }
    }
    assert!(p_2r.is_finite() && p_2r > 0.0);
    let rho_est = p_2r.powf(1.0 / (max_steps as f64));
    assert!(rho_est.is_finite() && rho_est > 0.0 && rho_est <= 1.0 + 1e-12);
    (p_2r, rho_est, cum_return)
}

/// Exact volumetric boundary-to-volume ratio |dB_R| / |B_R| from the verified shell recurrence
/// of each geometry (cross-checked against g.shell_counts up to g.radius).
fn exact_shell_boundary_ratio(id: &str, r_target: usize, verified_shells: &[usize]) -> f64 {
    let mut shells: Vec<f64> = Vec::with_capacity(r_target + 1);
    shells.push(1.0);
    match id {
        "e2_hex63" => {
            for r in 1..=r_target {
                shells.push((6 * r) as f64);
            }
        }
        "h2_hex64" => {
            if r_target >= 1 {
                shells.push(6.0);
            }
            if r_target >= 2 {
                shells.push(24.0);
            }
            for r in 3..=r_target {
                shells.push(4.0 * shells[r - 1] - shells[r - 2]);
            }
        }
        "e3_d3" => {
            for r in 1..=r_target {
                shells.push((10 * r * r + 2) as f64);
            }
        }
        "h3_oct344" => {
            if r_target >= 1 {
                shells.push(8.0);
            }
            if r_target >= 2 {
                shells.push(44.0);
            }
            for r in 3..=r_target {
                shells.push(6.0 * shells[r - 1] - 5.0 * shells[r - 2]);
            }
        }
        "e4_d4" => {
            for r in 1..=r_target {
                shells.push((16 * r * r * r + 8 * r) as f64);
            }
        }
        "h4_3434" => {
            if r_target >= 1 {
                shells.push(24.0);
            }
            if r_target >= 2 {
                shells.push(456.0);
            }
            if r_target >= 3 {
                shells.push(8376.0);
            }
            for r in 4..=r_target {
                shells.push(21.0 * shells[r - 1] - 51.0 * shells[r - 2] + 23.0 * shells[r - 3]);
            }
        }
        _ => unreachable!(),
    }
    // Fail-closed consistency check against the exact generated BFS shell counts
    let check_len = verified_shells.len().min(shells.len());
    for r in 0..check_len {
        assert!((shells[r] - (verified_shells[r] as f64)).abs() < 1e-6);
    }
    let vol: f64 = shells.iter().sum();
    let ratio = shells[r_target] / vol;
    assert!(ratio.is_finite() && ratio > 0.0 && ratio < 1.0);
    ratio
}

/// Identical open-ball 24-slot ballistic forward-Grover unitary walk U_bal = P o P_opp o G_24
/// evaluated on the matched-radius open ball for every universe.
fn measure_matched_ball_unitary_walk(g: &PatchGraph, beats: usize) -> (f64, f64) {
    let cells = g.num_cells;
    let mut psi = vec![0.0f64; cells * 24];
    let mut tmp = vec![0.0f64; cells * 24];
    let amp0 = 1.0 / (24.0f64).sqrt();
    for s in 0..24 {
        psi[s] = amp0;
    }
    let mut core_return_sum = 0.0f64;
    let mut trapped_norm = 0.0f64;
    for _beat in 0..beats {
        for u in 0..cells {
            let base = u * 24;
            let mut sum24 = 0.0f64;
            for s in 0..24 {
                sum24 += psi[base + s];
            }
            let two_mean = sum24 / 12.0;
            let mut loc = [0.0f64; 24];
            for f in 0..g.degree {
                let of = g.opp_dir[f];
                for c in 0..g.channels {
                    loc[of * g.channels + c] = two_mean - psi[base + f * g.channels + c];
                }
            }
            for s in 0..24 {
                psi[base + s] = loc[s];
            }
        }
        for v in tmp.iter_mut() {
            *v = 0.0;
        }
        for u in 0..cells {
            let base_u = u * 24;
            for f in 0..g.degree {
                if let Some((v, rf)) = g.adj[u][f] {
                    let base_v = v * 24;
                    for c in 0..g.channels {
                        tmp[base_v + rf * g.channels + c] = psi[base_u + f * g.channels + c];
                    }
                }
            }
        }
        std::mem::swap(&mut psi, &mut tmp);
        let mut norm2 = 0.0f64;
        for &x in &psi {
            norm2 += x * x;
        }
        let mut core_prob = 0.0f64;
        for s in 0..24 {
            core_prob += psi[s] * psi[s];
        }
        core_return_sum += core_prob;
        trapped_norm = norm2;
    }
    let core_avg = (core_return_sum / (beats as f64)).clamp(0.0, 1.0);
    let trap = trapped_norm.clamp(0.0, 1.0);
    assert!(core_avg.is_finite() && trap.is_finite());
    (core_avg, trap)
}

fn run_autonomous_qec_channel(eta: f64, qec_cycles: usize) -> (f64, f64, f64) {
    let p_noise = 0.02f64;
    let mut e_bath = 0.0f64;
    let mut logical_err = 0.0f64;
    for _ in 0..qec_cycles {
        let e_in = eta * e_bath;
        e_bath = (1.0 - 2.0 * p_noise) * e_in + p_noise;
        let p_eff = p_noise + (1.0 - 2.0 * p_noise) * e_bath * 0.5;
        let p_maj = 3.0 * p_eff * p_eff - 2.0 * p_eff * p_eff * p_eff;
        logical_err = logical_err * (1.0 - p_maj) + (1.0 - logical_err) * p_maj;
    }
    let margin = 0.5 - e_bath;
    let fidelity = 1.0 - logical_err;
    let entropy = if e_bath <= 1e-15 || e_bath >= 1.0 - 1e-15 {
        0.0
    } else {
        -(e_bath * e_bath.ln() + (1.0 - e_bath) * (1.0 - e_bath).ln())
    };
    assert!(margin.is_finite() && fidelity.is_finite() && entropy.is_finite());
    (margin, fidelity, entropy)
}

fn measure_spectral_and_sink(
    g_full: &PatchGraph,
    g_matched: &PatchGraph,
    qec_cycles: usize,
) -> SpectralAndSinkMetrics {
    // 1. Apples-to-apples matched-radius Dirichlet open ball B_{R_m}
    let matched_rho_norm = dirichlet_ball_rho_norm(g_matched);
    let matched_gap_ub = (1.0 - matched_rho_norm).max(0.0);
    let (matched_p2r, matched_rho_est, _matched_cum) = exact_infinite_return_walk(g_matched);
    let matched_b_ratio =
        (*g_matched.shell_counts.last().unwrap() as f64) / (g_matched.num_cells as f64);
    let (matched_u_core, matched_u_trap) = measure_matched_ball_unitary_walk(g_matched, 12);

    // 2. Full-patch Dirichlet open ball B_{R_full} & infinite-lattice boundary-free return walk
    let full_rho_norm = dirichlet_ball_rho_norm(g_full);
    let full_gap_ub = (1.0 - full_rho_norm).max(0.0);
    let (full_p2r, full_rho_est, full_cum_ret) = exact_infinite_return_walk(g_full);
    let markov_ret_prob = 1.0 - 1.0 / (1.0 + full_cum_ret);
    let (sw_margin, sw_fidelity, _sw_ent) = run_autonomous_qec_channel(markov_ret_prob, qec_cycles);

    let last_idx = g_full.shell_counts.len() - 1;
    let shell_growth_ratio_last =
        (g_full.shell_counts[last_idx] as f64) / (g_full.shell_counts[last_idx - 1] as f64);
    let full_b_ratio =
        (g_full.shell_counts[last_idx] as f64) / (g_full.num_cells as f64);

    // 3. Exact volumetric boundary-to-volume ratio |dB_R| / |B_R| at R = 10 and R = 50
    // Under constant-density bulk entropy generation, max boundary export fraction per tick is
    // |dB_R| / |B_R|, so minimum trapped bulk fraction is eta_bulk(R) = 1 - |dB_R| / |B_R|.
    let b_ratio_r10 = exact_shell_boundary_ratio(g_full.id, 10, &g_full.shell_counts);
    let b_ratio_r50 = exact_shell_boundary_ratio(g_full.id, 50, &g_full.shell_counts);
    let bulk_eta_r50 = (1.0 - b_ratio_r50).clamp(0.0, 1.0);
    let (bulk_m50, bulk_f50, bulk_s50) = run_autonomous_qec_channel(bulk_eta_r50, qec_cycles);

    // Honest classification of single-walker Polya transience vs bulk volumetric capacity
    let polya_regime = match g_full.id {
        "e2_hex63" => "recurrent_2d_flat_log",
        "e3_d3" | "e4_d4" => "polya_transient_flat_polynomial",
        "h2_hex64" | "h3_oct344" | "h4_3434" => "hyperbolic_exponential_transient",
        _ => unreachable!(),
    };

    SpectralAndSinkMetrics {
        matched_ball_radius: g_matched.radius,
        matched_ball_num_cells: g_matched.num_cells,
        matched_ball_dirichlet_rho_norm: matched_rho_norm,
        matched_ball_dirichlet_gap_upper_bound: matched_gap_ub,
        matched_return_walk_prob: matched_p2r,
        matched_return_walk_rho_est: matched_rho_est,
        matched_boundary_to_volume_ratio: matched_b_ratio,
        matched_unitary_core_return: matched_u_core,
        matched_unitary_trapped_norm: matched_u_trap,
        full_ball_dirichlet_rho_norm: full_rho_norm,
        full_ball_dirichlet_gap_upper_bound: full_gap_ub,
        full_return_walk_prob: full_p2r,
        full_return_walk_rho_est: full_rho_est,
        open_ball_markov_return_prob: markov_ret_prob,
        single_walker_qec_margin: sw_margin,
        single_walker_qec_fidelity: sw_fidelity,
        shell_growth_ratio_last,
        full_boundary_to_volume_ratio: full_b_ratio,
        boundary_ratio_r10: b_ratio_r10,
        boundary_ratio_r50: b_ratio_r50,
        bulk_trapped_eta_r50: bulk_eta_r50,
        bulk_qec_margin_r50: bulk_m50,
        bulk_qec_fidelity_r50: bulk_f50,
        bulk_qec_bath_entropy_r50: bulk_s50,
        constant_density_bulk_cooling_sustained: b_ratio_r50 > 0.5 && bulk_m50 > 0.35,
        single_walker_polya_regime: polya_regime,
    }
}

// =================================================================================================
// 4. LINE-PARITY & KALUZA-KLEIN CHANNEL-MIXING AUDIT (3 COINS ACROSS ALL 6 UNIVERSES)
// =================================================================================================

#[derive(Clone, Debug)]
struct ChannelMixingMetrics {
    bare_line_parity_max_drift: i64,
    holonomy_reversibility_errors: usize,
    holonomy_delta_q: i64,
    holonomy_delta_v1: i64,
    holonomy_z_l_commutator_errors: usize,
    holonomy_line_parity_max_drift: i64,
    dft24_unitarity_max_err: f64,
    dft24_line_parity_broken: bool,
    dft24_channel_mixing_entropy: f64,
}

fn measure_channel_mixing(g: &PatchGraph) -> ChannelMixingMetrics {
    let n = g.closed_adj.len();
    let d = g.degree;
    let l = g.channels;
    assert_eq!(d * l, 24);

    // Build deterministic ternary initial state S0 in {-1, 0, +1}^{n * 24} (zero PRNG)
    let mut s0 = vec![0i8; n * 24];
    for u in 0..n.min(24) {
        let f = u % d;
        let c = (u / d) % l;
        s0[u * 24 + f * l + c] = if u % 2 == 0 { 1 } else { -1 };
    }
    // Add an asymmetric excitation on origin cell 0, face 0, channel 0
    s0[0] = 1;
    s0[1] = -1;

    // Pair opposite spatial slots into 12 opposite pairs (f < opp[f], channel c)
    let mut line_pairs: Vec<(usize, usize)> = Vec::new();
    for f in 0..d {
        let of = g.opp_dir[f];
        if f < of {
            for c in 0..l {
                line_pairs.push((f * l + c, of * l + c));
            }
        }
    }
    assert_eq!(line_pairs.len(), 12);

    let line_parities = |state: &[i8]| -> [i64; 12] {
        let mut out = [0i64; 12];
        for (p_idx, &(a, b)) in line_pairs.iter().enumerate() {
            let mut acc = 0i64;
            for u in 0..n {
                acc += state[u * 24 + a] as i64 + state[u * 24 + b] as i64;
            }
            out[p_idx] = acc;
        }
        out
    };

    let p0 = line_parities(&s0);

    // Propagation on closed_adj with opposite-pair preserving swap on reflection graphs
    let propagate_ternary = |src: &[i8], dst: &mut [i8]| {
        for u in 0..n {
            for f in 0..d {
                let (v, rf) = g.closed_adj[u][f];
                for c in 0..l {
                    dst[v * 24 + rf * l + c] = src[u * 24 + f * l + c];
                }
            }
        }
    };

    // Coin A: Bare opposite-pair lineon swap C_line(f, c) = s(opp(f), c)
    let mut state_a = s0.clone();
    let mut buf = vec![0i8; n * 24];
    let mut max_drift_bare = 0i64;
    for _ in 0..16 {
        for u in 0..n {
            for f in 0..d {
                let of = g.opp_dir[f];
                for c in 0..l {
                    buf[u * 24 + f * l + c] = state_a[u * 24 + of * l + c];
                }
            }
        }
        propagate_ternary(&buf, &mut state_a);
        let pa = line_parities(&state_a);
        for i in 0..12 {
            let dr = (pa[i] - p0[i]).abs();
            if dr > max_drift_bare {
                max_drift_bare = dr;
            }
        }
    }

    // Coin B: Face-dependent Z_L fiber holonomy collision C_hol(f, c) = s(opp(f), (c + h(f)) mod L)
    // For {3,4,4} (d=8, L=3), this matches Lean Theorem 2 kkHolonomyCollision identically!
    let hol_shift = |f: usize| -> usize {
        if l == 1 {
            0
        } else if l == 3 {
            let parity = (f / 4 + (f / 2) % 2 + f % 2) % 2;
            if parity == 0 { 1 } else { 2 }
        } else {
            let parity = f % 2;
            if parity == 0 { 1 % l } else { (l - 1) % l }
        }
    };

    let apply_hol = |src: &[i8], dst: &mut [i8]| {
        for u in 0..n {
            for f in 0..d {
                let of = g.opp_dir[f];
                let sh = hol_shift(f);
                for c in 0..l {
                    dst[u * 24 + f * l + c] = src[u * 24 + of * l + ((c + sh) % l)];
                }
            }
        }
    };
    let apply_hol_inv = |src: &[i8], dst: &mut [i8]| {
        for u in 0..n {
            for f in 0..d {
                let of = g.opp_dir[f];
                let sh = hol_shift(of);
                for c in 0..l {
                    dst[u * 24 + f * l + c] = src[u * 24 + of * l + ((c + l - sh) % l)];
                }
            }
        }
    };
    let z_l_shift = |src: &[i8]| -> Vec<i8> {
        let mut out = vec![0i8; n * 24];
        for u in 0..n {
            for f in 0..d {
                for c in 0..l {
                    out[u * 24 + f * l + c] = src[u * 24 + f * l + ((c + 1) % l)];
                }
            }
        }
        out
    };

    let q_of = |st: &[i8]| -> i64 { st.iter().map(|&x| x as i64).sum() };
    let v1_of = |st: &[i8]| -> i64 { st.iter().map(|&x| (x as i64).abs()).sum() };

    let q0 = q_of(&s0);
    let v1_0 = v1_of(&s0);

    // Forward 12 steps, then exact inverse 12 steps
    let mut state_b = s0.clone();
    let mut max_drift_hol = 0i64;
    for _ in 0..12 {
        apply_hol(&state_b, &mut buf);
        propagate_ternary(&buf, &mut state_b);
        let pb = line_parities(&state_b);
        for i in 0..12 {
            let dr = (pb[i] - p0[i]).abs();
            if dr > max_drift_hol {
                max_drift_hol = dr;
            }
        }
    }
    let delta_q = q_of(&state_b) - q0;
    let delta_v1 = v1_of(&state_b) - v1_0;

    // Check Z_L fiber commutation: U(T_omega S0) == T_omega(U S0)
    let mut u_s0 = vec![0i8; n * 24];
    apply_hol(&s0, &mut buf);
    propagate_ternary(&buf, &mut u_s0);
    let t_u_s0 = z_l_shift(&u_s0);

    let t_s0 = z_l_shift(&s0);
    let mut u_t_s0 = vec![0i8; n * 24];
    apply_hol(&t_s0, &mut buf);
    propagate_ternary(&buf, &mut u_t_s0);

    let z_l_comm_errs = t_u_s0
        .iter()
        .zip(u_t_s0.iter())
        .filter(|(a, b)| a != b)
        .count();

    // Reverse 12 steps using U^{-1} = C_hol^{-1} o P^{-1} (P is involutive!)
    for _ in 0..12 {
        propagate_ternary(&state_b, &mut buf);
        apply_hol_inv(&buf, &mut state_b);
    }
    let rev_errs = state_b
        .iter()
        .zip(s0.iter())
        .filter(|(a, b)| a != b)
        .count();

    // Coin C: Full 24-slot unitary DFT/Fourier mixer F_24[j, k] = exp(2 pi i j k / 24) / sqrt(24)
    let mut f24 = [[Cpx::ZERO; 24]; 24];
    let inv_s24 = 1.0 / (24.0f64).sqrt();
    for j in 0..24 {
        for k in 0..24 {
            let ang = 2.0 * PI * ((j * k) as f64) / 24.0;
            f24[j][k] = Cpx::from_angle(ang).scale(inv_s24);
        }
    }
    let mut psi = vec![Cpx::ZERO; n * 24];
    let mut psi_tmp = vec![Cpx::ZERO; n * 24];
    psi[0] = Cpx::ONE; // Single-slot localized excitation in line pair 0
    let mut max_unit_err = 0.0f64;
    for _ in 0..12 {
        for u in 0..n {
            let base = u * 24;
            let mut loc = [Cpx::ZERO; 24];
            for j in 0..24 {
                let mut acc = Cpx::ZERO;
                for k in 0..24 {
                    acc = acc.add(f24[j][k].mul(psi[base + k]));
                }
                loc[j] = acc;
            }
            for j in 0..24 {
                psi[base + j] = loc[j];
            }
        }
        for u in 0..n {
            for f in 0..d {
                let (v, rf) = g.closed_adj[u][f];
                for c in 0..l {
                    psi_tmp[v * 24 + rf * l + c] = psi[u * 24 + f * l + c];
                }
            }
        }
        std::mem::swap(&mut psi, &mut psi_tmp);
        let norm2: f64 = psi.iter().map(|z| z.norm_sq()).sum();
        let err = (norm2 - 1.0).abs();
        if err > max_unit_err {
            max_unit_err = err;
        }
    }

    // Measure probability distribution across the 12 line pairs
    let mut pair_weights = [0.0f64; 12];
    for (p_idx, &(a, b)) in line_pairs.iter().enumerate() {
        let mut w = 0.0f64;
        for u in 0..n {
            w += psi[u * 24 + a].norm_sq() + psi[u * 24 + b].norm_sq();
        }
        pair_weights[p_idx] = w;
    }
    let mut entropy = 0.0f64;
    for &w in &pair_weights {
        if w > 1e-15 {
            entropy -= w * w.ln();
        }
    }
    assert!(entropy.is_finite() && max_unit_err.is_finite());

    ChannelMixingMetrics {
        bare_line_parity_max_drift: max_drift_bare,
        holonomy_reversibility_errors: rev_errs,
        holonomy_delta_q: delta_q,
        holonomy_delta_v1: delta_v1,
        holonomy_z_l_commutator_errors: z_l_comm_errs,
        holonomy_line_parity_max_drift: max_drift_hol,
        dft24_unitarity_max_err: max_unit_err,
        dft24_line_parity_broken: pair_weights[0] < 0.5 && entropy > 1.5,
        dft24_channel_mixing_entropy: entropy,
    }
}

// =================================================================================================
// 5. CONCENTRIC L-SHELL RADIAL PROPAGATION DISPERSION (L = 1, 2, 3, 4) VIA EXACT 2L x 2L UNITARY
// =================================================================================================

#[derive(Clone, Debug)]
struct DispersionResult {
    shells_l: usize,
    theta: f64,
    max_unitarity_err: f64,
    max_dispersion_residual: f64,
    numerical_mass_gap: f64,
    analytic_mass_gap: f64,
    mass_gap_err: f64,
    max_abs_group_velocity: f64,
    theoretical_speed_cap: f64,
    sub_cap_within_tol: bool,
    strictly_sub_cap: bool,
}

fn build_concentric_unitary(l: usize, k: f64, theta: f64) -> Vec<Vec<Cpx>> {
    let dim = 2 * l;
    let mut u = vec![vec![Cpx::ZERO; dim]; dim];
    // Basis index: dir * l + j (dir = 0 right-moving, dir = 1 left-moving, j in 0..l)
    // Step 1: local 2x2 Dirac coin on j = 0
    // Step 2: radial shift j -> j+1, wrapping l-1 -> 0 with Bloch factor exp(+-i k)
    let c_th = Cpx::new(theta.cos(), 0.0);
    let i_s_th = Cpx::new(0.0, theta.sin());
    let ek_p = Cpx::from_angle(k);
    let ek_m = Cpx::from_angle(-k);

    for col_dir in 0..2 {
        for col_j in 0..l {
            let col = col_dir * l + col_j;
            // After coin, amplitude lands on (d_out, col_j)
            let coin_out: Vec<(usize, Cpx)> = if col_j == 0 {
                if col_dir == 0 {
                    vec![(0, c_th), (1, i_s_th)]
                } else {
                    vec![(0, i_s_th), (1, c_th)]
                }
            } else {
                vec![(col_dir, Cpx::ONE)]
            };
            for (d_out, amp) in coin_out {
                if col_j + 1 < l {
                    let row = d_out * l + (col_j + 1);
                    u[row][col] = u[row][col].add(amp);
                } else {
                    let row = d_out * l;
                    let factor = if d_out == 0 { ek_p } else { ek_m };
                    u[row][col] = u[row][col].add(factor.mul(amp));
                }
            }
        }
    }
    u
}

fn jacobi_hermitian_eigen(mat: &[Vec<Cpx>]) -> (Vec<f64>, Vec<Vec<Cpx>>) {
    let n = mat.len();
    let mut a = mat.to_vec();
    let mut v = vec![vec![Cpx::ZERO; n]; n];
    for i in 0..n {
        v[i][i] = Cpx::ONE;
    }

    for _sweep in 0..80 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                let mag = apq.norm_sq().sqrt();
                if mag > max_off {
                    max_off = mag;
                }
                if mag < 1e-15 {
                    continue;
                }
                let app = a[p][p].re;
                let aqq = a[q][q].re;
                // Rotate complex argument so rotated off-diagonal is real positive
                let rot_factor = Cpx::new(apq.re / mag, apq.im / mag);
                let tau = (aqq - app) / (2.0 * mag);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                // Givens rotation on (p, q):
                // R_pp = c, R_pq = s * rot_factor, R_qp = -s * conj(rot_factor), R_qq = c
                let sp = rot_factor.scale(s);
                let sp_conj = rot_factor.conj().scale(s);

                // Left multiply A <- R^dagger A
                for col in 0..n {
                    let ap = a[p][col];
                    let aq = a[q][col];
                    a[p][col] = ap.scale(c).sub(sp.mul(aq));
                    a[q][col] = sp_conj.mul(ap).add(aq.scale(c));
                }
                // Right multiply A <- A R
                for row in 0..n {
                    let ap = a[row][p];
                    let aq = a[row][q];
                    a[row][p] = ap.scale(c).sub(aq.mul(sp_conj));
                    a[row][q] = ap.mul(sp).add(aq.scale(c));
                }
                // Accumulate eigenvectors V <- V R
                for row in 0..n {
                    let vp = v[row][p];
                    let vq = v[row][q];
                    v[row][p] = vp.scale(c).sub(vq.mul(sp_conj));
                    v[row][q] = vp.mul(sp).add(vq.scale(c));
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }

    let evals: Vec<f64> = (0..n).map(|i| a[i][i].re).collect();
    (evals, v)
}

fn unitary_eigenangles(u: &[Vec<Cpx>]) -> Vec<f64> {
    let n = u.len();
    // Diagonalize H_cos = (U + U^dagger) / 2 and read sin(omega) from H_sin = (U - U^dagger)/(2i)
    // Wait: degenerate cos(omega) pairs (+omega, -omega) are split cleanly by diagonalizing
    // H_rot = (e^{i alpha} U + e^{-i alpha} U^dagger) / 2 with generic non-resonant alpha = 0.37!
    let alpha = 0.37f64;
    let rot = Cpx::from_angle(alpha);
    let mut h_rot = vec![vec![Cpx::ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            let e_u = rot.mul(u[i][j]);
            let e_ud = rot.conj().mul(u[j][i].conj());
            h_rot[i][j] = e_u.add(e_ud).scale(0.5);
        }
    }
    let (_evals, evecs) = jacobi_hermitian_eigen(&h_rot);
    let mut angles = Vec::with_capacity(n);
    for col in 0..n {
        // Rayleigh quotient <v | U | v> = exp(i omega)
        let mut rq = Cpx::ZERO;
        for i in 0..n {
            let mut uv_i = Cpx::ZERO;
            for j in 0..n {
                uv_i = uv_i.add(u[i][j].mul(evecs[j][col]));
            }
            rq = rq.add(evecs[i][col].conj().mul(uv_i));
        }
        let w = rq.im.atan2(rq.re);
        assert!(w.is_finite());
        angles.push(w);
    }
    angles.sort_by(|a, b| a.partial_cmp(b).unwrap());
    angles
}

fn measure_concentric_dispersion(l: usize, theta: f64, k_samples: usize) -> DispersionResult {
    let dim = 2 * l;
    let mut max_u_err = 0.0f64;
    let mut max_disp_res = 0.0f64;
    let mut max_vg = 0.0f64;
    let dk = 1e-5f64;

    for idx in 0..k_samples {
        let k = -PI + 2.0 * PI * (idx as f64) / (k_samples as f64);
        let u = build_concentric_unitary(l, k, theta);
        // Check U^dagger U = I
        for i in 0..dim {
            for j in 0..dim {
                let mut acc = Cpx::ZERO;
                for m in 0..dim {
                    acc = acc.add(u[m][i].conj().mul(u[m][j]));
                }
                let target = if i == j { Cpx::ONE } else { Cpx::ZERO };
                let err = acc.sub(target).norm_sq().sqrt();
                if err > max_u_err {
                    max_u_err = err;
                }
            }
        }

        let omegas = unitary_eigenangles(&u);
        for &w in &omegas {
            let res = (((l as f64) * w).cos() - theta.cos() * k.cos()).abs();
            if res > max_disp_res {
                max_disp_res = res;
            }
        }

        // Numerical group velocity via central difference on sorted non-degenerate points
        if k.abs() > 0.05 && (PI - k.abs()).abs() > 0.05 {
            let w_p = unitary_eigenangles(&build_concentric_unitary(l, k + dk, theta));
            let w_m = unitary_eigenangles(&build_concentric_unitary(l, k - dk, theta));
            for b in 0..dim {
                let mut dw = w_p[b] - w_m[b];
                if dw > PI {
                    dw -= 2.0 * PI;
                } else if dw < -PI {
                    dw += 2.0 * PI;
                }
                let vg = (dw / (2.0 * dk)).abs();
                if vg > max_vg {
                    max_vg = vg;
                }
            }
        }
    }

    // Mass gap at k = 0
    let w0 = unitary_eigenangles(&build_concentric_unitary(l, 0.0, theta));
    let num_gap = w0
        .iter()
        .map(|w| w.abs())
        .fold(f64::INFINITY, f64::min);
    let analytic_gap = theta / (l as f64);
    let gap_err = (num_gap - analytic_gap).abs();
    let speed_cap = 1.0 / (l as f64);

    assert!(max_u_err.is_finite() && max_disp_res.is_finite() && max_vg.is_finite());

    DispersionResult {
        shells_l: l,
        theta,
        max_unitarity_err: max_u_err,
        max_dispersion_residual: max_disp_res,
        numerical_mass_gap: num_gap,
        analytic_mass_gap: analytic_gap,
        mass_gap_err: gap_err,
        max_abs_group_velocity: max_vg,
        theoretical_speed_cap: speed_cap,
        sub_cap_within_tol: max_vg <= speed_cap + 1e-6,
        strictly_sub_cap: theta > 0.0 && max_vg < speed_cap,
    }
}

// =================================================================================================
// 6. FULL COMPARATIVE ENGINE & DETERMINISTIC JSON SERIALIZATION
// =================================================================================================

#[derive(Clone, Debug)]
struct UniverseReport {
    graph: PatchGraph,
    isotropy: IsotropyMetrics,
    spectral: SpectralAndSinkMetrics,
    mixing: ChannelMixingMetrics,
}

fn run_engine(mode: &str) -> (Vec<UniverseReport>, Vec<DispersionResult>, f64) {
    let t0 = Instant::now();
    let is_full = mode == "full";
    let matched_r = if is_full { 3 } else { 2 };

    let full_graphs = vec![
        build_e2_hex63(if is_full { 14 } else { 6 }),
        build_h2_hex64(if is_full { 5 } else { 3 }),
        build_e3_d3(if is_full { 6 } else { 3 }),
        build_h3_oct344(if is_full { 4 } else { 2 }),
        build_e4_d4(if is_full { 4 } else { 2 }),
        build_h4_3434(if is_full { 3 } else { 2 }),
    ];
    let matched_graphs = vec![
        build_e2_hex63(matched_r),
        build_h2_hex64(matched_r),
        build_e3_d3(matched_r),
        build_h3_oct344(matched_r),
        build_e4_d4(matched_r),
        build_h4_3434(matched_r),
    ];

    let qec_cycles = if is_full { 80 } else { 25 };
    let mut reports = Vec::with_capacity(6);
    for (g_full, g_matched) in full_graphs.into_iter().zip(matched_graphs.iter()) {
        let vecs = local_vectors_for(&g_full);
        let iso = measure_isotropy(&vecs, g_full.dimension);
        let spec = measure_spectral_and_sink(&g_full, g_matched, qec_cycles);
        let mix = measure_channel_mixing(&g_full);
        reports.push(UniverseReport {
            graph: g_full,
            isotropy: iso,
            spectral: spec,
            mixing: mix,
        });
    }

    let k_samples = if is_full { 64 } else { 16 };
    let thetas = [0.0f64, 0.35f64, 0.70f64];
    let mut dispersions = Vec::new();
    for l in 1..=4 {
        for &th in &thetas {
            dispersions.push(measure_concentric_dispersion(l, th, k_samples));
        }
    }

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    (reports, dispersions, elapsed_ms)
}

fn fmt_usize_vec(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn serialize_json(
    mode: &str,
    reports: &[UniverseReport],
    dispersions: &[DispersionResult],
    elapsed_ms: f64,
) -> String {
    let mut out = String::new();
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    out.push_str(&format!("  \"elapsed_ms\": {:.3},\n", elapsed_ms));
    out.push_str("  \"boundary_protocol\": \"Apples-to-apples Dirichlet open balls at matched radius R_m plus full-patch boundary-free infinite-lattice return walks and exact volumetric boundary-to-volume ratios (zero curvature-branched observables)\",\n");
    out.push_str("  \"universes\": [\n");
    for (idx, r) in reports.iter().enumerate() {
        let g = &r.graph;
        let iso = &r.isotropy;
        let sp = &r.spectral;
        let mx = &r.mixing;
        out.push_str("    {\n");
        out.push_str(&format!("      \"id\": \"{}\",\n", g.id));
        out.push_str(&format!("      \"label\": \"{}\",\n", g.label));
        out.push_str(&format!("      \"dimension\": {},\n", g.dimension));
        out.push_str(&format!("      \"curvature\": {},\n", g.curvature));
        out.push_str(&format!("      \"degree\": {},\n", g.degree));
        out.push_str(&format!("      \"channels\": {},\n", g.channels));
        out.push_str(&format!("      \"slots_per_cell\": {},\n", g.degree * g.channels));
        out.push_str(&format!("      \"radius\": {},\n", g.radius));
        out.push_str(&format!("      \"num_cells\": {},\n", g.num_cells));
        out.push_str(&format!("      \"shell_counts\": {},\n", fmt_usize_vec(&g.shell_counts)));
        out.push_str("      \"isotropy\": {\n");
        out.push_str(&format!("        \"axial_m4\": {:.12},\n", iso.axial_m4));
        out.push_str(&format!("        \"three_cross_m4\": {:.12},\n", iso.three_cross_m4));
        out.push_str(&format!("        \"quartic_tensor_defect\": {:.12},\n", iso.quartic_tensor_defect));
        out.push_str(&format!("        \"unit_sphere_min_m4\": {:.12},\n", iso.unit_sphere_min_m4));
        out.push_str(&format!("        \"unit_sphere_max_m4\": {:.12},\n", iso.unit_sphere_max_m4));
        out.push_str(&format!("        \"relative_anisotropy\": {:.12},\n", iso.relative_anisotropy));
        out.push_str(&format!("        \"exact_axis_vs_diag_split\": {:.12},\n", iso.exact_axis_vs_diag_split));
        out.push_str(&format!("        \"is_fourth_order_isotropic\": {}\n", iso.is_fourth_order_isotropic));
        out.push_str("      },\n");
        out.push_str("      \"spectral_and_sink\": {\n");
        out.push_str(&format!("        \"matched_ball_radius\": {},\n", sp.matched_ball_radius));
        out.push_str(&format!("        \"matched_ball_num_cells\": {},\n", sp.matched_ball_num_cells));
        out.push_str(&format!("        \"matched_ball_dirichlet_rho_norm\": {:.12},\n", sp.matched_ball_dirichlet_rho_norm));
        out.push_str(&format!("        \"matched_ball_dirichlet_gap_upper_bound\": {:.12},\n", sp.matched_ball_dirichlet_gap_upper_bound));
        out.push_str(&format!("        \"matched_return_walk_prob\": {:.12e},\n", sp.matched_return_walk_prob));
        out.push_str(&format!("        \"matched_return_walk_rho_est\": {:.12},\n", sp.matched_return_walk_rho_est));
        out.push_str(&format!("        \"matched_boundary_to_volume_ratio\": {:.12},\n", sp.matched_boundary_to_volume_ratio));
        out.push_str(&format!("        \"matched_unitary_core_return\": {:.12},\n", sp.matched_unitary_core_return));
        out.push_str(&format!("        \"matched_unitary_trapped_norm\": {:.12},\n", sp.matched_unitary_trapped_norm));
        out.push_str(&format!("        \"full_ball_dirichlet_rho_norm\": {:.12},\n", sp.full_ball_dirichlet_rho_norm));
        out.push_str(&format!("        \"full_ball_dirichlet_gap_upper_bound\": {:.12},\n", sp.full_ball_dirichlet_gap_upper_bound));
        out.push_str(&format!("        \"full_return_walk_prob\": {:.12e},\n", sp.full_return_walk_prob));
        out.push_str(&format!("        \"full_return_walk_rho_est\": {:.12},\n", sp.full_return_walk_rho_est));
        out.push_str(&format!("        \"open_ball_markov_return_prob\": {:.12},\n", sp.open_ball_markov_return_prob));
        out.push_str(&format!("        \"single_walker_qec_margin\": {:.12},\n", sp.single_walker_qec_margin));
        out.push_str(&format!("        \"single_walker_qec_fidelity\": {:.12},\n", sp.single_walker_qec_fidelity));
        out.push_str(&format!("        \"shell_growth_ratio_last\": {:.12},\n", sp.shell_growth_ratio_last));
        out.push_str(&format!("        \"full_boundary_to_volume_ratio\": {:.12},\n", sp.full_boundary_to_volume_ratio));
        out.push_str(&format!("        \"boundary_ratio_r10\": {:.12},\n", sp.boundary_ratio_r10));
        out.push_str(&format!("        \"boundary_ratio_r50\": {:.12},\n", sp.boundary_ratio_r50));
        out.push_str(&format!("        \"bulk_trapped_eta_r50\": {:.12},\n", sp.bulk_trapped_eta_r50));
        out.push_str(&format!("        \"bulk_qec_margin_r50\": {:.12},\n", sp.bulk_qec_margin_r50));
        out.push_str(&format!("        \"bulk_qec_fidelity_r50\": {:.12},\n", sp.bulk_qec_fidelity_r50));
        out.push_str(&format!("        \"bulk_qec_bath_entropy_r50\": {:.12},\n", sp.bulk_qec_bath_entropy_r50));
        out.push_str(&format!("        \"constant_density_bulk_cooling_sustained\": {},\n", sp.constant_density_bulk_cooling_sustained));
        out.push_str(&format!("        \"single_walker_polya_regime\": \"{}\"\n", sp.single_walker_polya_regime));
        out.push_str("      },\n");
        out.push_str("      \"channel_mixing\": {\n");
        out.push_str(&format!("        \"bare_line_parity_max_drift\": {},\n", mx.bare_line_parity_max_drift));
        out.push_str(&format!("        \"holonomy_reversibility_errors\": {},\n", mx.holonomy_reversibility_errors));
        out.push_str(&format!("        \"holonomy_delta_q\": {},\n", mx.holonomy_delta_q));
        out.push_str(&format!("        \"holonomy_delta_v1\": {},\n", mx.holonomy_delta_v1));
        out.push_str(&format!("        \"holonomy_z_l_commutator_errors\": {},\n", mx.holonomy_z_l_commutator_errors));
        out.push_str(&format!("        \"holonomy_line_parity_max_drift\": {},\n", mx.holonomy_line_parity_max_drift));
        out.push_str(&format!("        \"dft24_unitarity_max_err\": {:.12e},\n", mx.dft24_unitarity_max_err));
        out.push_str(&format!("        \"dft24_line_parity_broken\": {},\n", mx.dft24_line_parity_broken));
        out.push_str(&format!("        \"dft24_channel_mixing_entropy\": {:.12}\n", mx.dft24_channel_mixing_entropy));
        out.push_str("      }\n");
        let comma = if idx + 1 < reports.len() { "," } else { "" };
        out.push_str(&format!("    }}{}\n", comma));
    }
    out.push_str("  ],\n");
    out.push_str("  \"concentric_dispersion\": [\n");
    for (idx, d) in dispersions.iter().enumerate() {
        out.push_str("    {\n");
        out.push_str(&format!("      \"shells_l\": {},\n", d.shells_l));
        out.push_str(&format!("      \"theta\": {:.6},\n", d.theta));
        out.push_str(&format!("      \"max_unitarity_err\": {:.12e},\n", d.max_unitarity_err));
        out.push_str(&format!("      \"max_dispersion_residual\": {:.12e},\n", d.max_dispersion_residual));
        out.push_str(&format!("      \"numerical_mass_gap\": {:.12},\n", d.numerical_mass_gap));
        out.push_str(&format!("      \"analytic_mass_gap\": {:.12},\n", d.analytic_mass_gap));
        out.push_str(&format!("      \"mass_gap_err\": {:.12e},\n", d.mass_gap_err));
        out.push_str(&format!("      \"max_abs_group_velocity\": {:.12},\n", d.max_abs_group_velocity));
        out.push_str(&format!("      \"theoretical_speed_cap\": {:.12},\n", d.theoretical_speed_cap));
        out.push_str(&format!("      \"sub_cap_within_tol\": {},\n", d.sub_cap_within_tol));
        out.push_str(&format!("      \"strictly_sub_cap\": {}\n", d.strictly_sub_cap));
        let comma = if idx + 1 < dispersions.len() { "," } else { "" };
        out.push_str(&format!("    }}{}\n", comma));
    }
    out.push_str("  ]\n");
    out.push_str("}\n");
    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full";
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = "smoke";
                i += 1;
            }
            "--full" => {
                mode = "full";
                i += 1;
            }
            "--out" => {
                assert!(i + 1 < args.len(), "Missing argument for --out");
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => panic!("Unknown CLI flag: {}", other),
        }
    }

    let (reports, dispersions, elapsed_ms) = run_engine(mode);

    println!("Six-Universe Kaluza-Klein Ablation Engine (mode={}, {:.1} ms)", mode, elapsed_ms);
    println!(
        "{:<22} {:>4} {:>5} {:>7} {:>8} {:>9} {:>9} {:>9} {:>9} {:>8}",
        "Universe", "d", "n*L", "Cells", "Q4Def", "DirGapM", "RetRhoM", "dB/B(50)", "BulkQEC", "BulkOK"
    );
    for r in &reports {
        let g = &r.graph;
        println!(
            "{:<22} {:>4} {:>2}*{:<2} {:>7} {:>8.3} {:>9.5} {:>9.5} {:>9.5} {:>9.5} {:>8}",
            g.label,
            g.dimension,
            g.degree,
            g.channels,
            g.num_cells,
            r.isotropy.quartic_tensor_defect,
            r.spectral.matched_ball_dirichlet_gap_upper_bound,
            r.spectral.matched_return_walk_rho_est,
            r.spectral.boundary_ratio_r50,
            r.spectral.bulk_qec_margin_r50,
            r.spectral.constant_density_bulk_cooling_sustained
        );
    }
    println!("\nConcentric L-Shell Dispersion (L = 1..4):");
    for d in &dispersions {
        println!(
            "  L={} theta={:.2}: u_err={:.2e}, disp_res={:.2e}, m_num={:.6} (m_an={:.6}), max|vg|={:.6} <= {:.6} (sub_tol={}, strict={})",
            d.shells_l,
            d.theta,
            d.max_unitarity_err,
            d.max_dispersion_residual,
            d.numerical_mass_gap,
            d.analytic_mass_gap,
            d.max_abs_group_velocity,
            d.theoretical_speed_cap,
            d.sub_cap_within_tol,
            d.strictly_sub_cap
        );
    }

    let json = serialize_json(mode, &reports, &dispersions, elapsed_ms);
    if let Some(path) = out_path {
        fs::write(&path, &json).expect("Failed to write JSON artifact");
        println!("\nWrote artifact to {}", path);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exact_shell_counts_match_closed_forms() {
        let e2 = build_e2_hex63(4);
        assert_eq!(e2.shell_counts, vec![1, 6, 12, 18, 24]);

        let h2 = build_h2_hex64(4);
        assert_eq!(h2.shell_counts, vec![1, 6, 24, 90, 336]);

        let e3 = build_e3_d3(3);
        assert_eq!(e3.shell_counts, vec![1, 12, 42, 92]);

        let h3 = build_h3_oct344(3);
        assert_eq!(h3.shell_counts, vec![1, 8, 44, 224]);

        let e4 = build_e4_d4(3);
        assert_eq!(e4.shell_counts, vec![1, 24, 144, 456]);

        let h4 = build_h4_3434(2);
        assert_eq!(h4.shell_counts, vec![1, 24, 456]);
    }

    #[test]
    fn exact_isotropy_separation_3d_fail_vs_4d_pass() {
        let e2 = build_e2_hex63(2);
        let e3 = build_e3_d3(2);
        let h3 = build_h3_oct344(2);
        let e4 = build_e4_d4(2);

        let iso_e2 = measure_isotropy(&local_vectors_for(&e2), 2);
        let iso_e3 = measure_isotropy(&local_vectors_for(&e3), 3);
        let iso_h3 = measure_isotropy(&local_vectors_for(&h3), 3);
        let iso_e4 = measure_isotropy(&local_vectors_for(&e4), 4);

        assert!(iso_e2.is_fourth_order_isotropic);
        assert!(!iso_e3.is_fourth_order_isotropic);
        assert!((iso_e3.quartic_tensor_defect - 4.0).abs() < 1e-12);
        assert!((iso_e3.exact_axis_vs_diag_split - 8.0 / 3.0).abs() < 1e-12);

        assert!(!iso_h3.is_fourth_order_isotropic);
        assert!((iso_h3.quartic_tensor_defect - 16.0).abs() < 1e-12);
        assert!((iso_h3.exact_axis_vs_diag_split - 32.0 / 3.0).abs() < 1e-12);

        assert!(iso_e4.is_fourth_order_isotropic);
        assert!(iso_e4.quartic_tensor_defect < 1e-12);
    }

    #[test]
    fn channel_folding_reversibility_and_z3_fiber_symmetry() {
        let h3 = build_h3_oct344(2);
        let mix = measure_channel_mixing(&h3);
        assert_eq!(mix.bare_line_parity_max_drift, 0);
        assert_eq!(mix.holonomy_reversibility_errors, 0);
        assert_eq!(mix.holonomy_delta_q, 0);
        assert_eq!(mix.holonomy_delta_v1, 0);
        assert_eq!(mix.holonomy_z_l_commutator_errors, 0);
        assert!(mix.holonomy_line_parity_max_drift > 0);
        assert!(mix.dft24_unitarity_max_err < 1e-13);
        assert!(mix.dft24_line_parity_broken);
    }

    #[test]
    fn concentric_dispersion_exact_for_all_four_shell_depths() {
        for l in 1..=4 {
            let d0 = measure_concentric_dispersion(l, 0.0, 24);
            assert!(d0.max_unitarity_err < 1e-13);
            assert!(d0.max_dispersion_residual < 1e-12);
            assert!(d0.mass_gap_err < 1e-12);
            assert!(d0.sub_cap_within_tol);
            assert!(!d0.strictly_sub_cap);

            let d1 = measure_concentric_dispersion(l, 0.45, 24);
            assert!(d1.max_unitarity_err < 1e-13);
            assert!(d1.max_dispersion_residual < 1e-12);
            assert!(d1.mass_gap_err < 1e-12);
            assert!(d1.sub_cap_within_tol);
            assert!(d1.strictly_sub_cap);
        }
    }

    #[test]
    fn smoke_mode_apples_to_apples_bulk_capacity_and_return_decay() {
        let (reports, _disp, _ms) = run_engine("smoke");
        assert_eq!(reports.len(), 6);
        // Volumetric boundary-to-volume ratio at R = 50: decays O(d/R) on all 3 flat lattices,
        // stays strictly > 0.70 and climbs strictly across {6,4} < {3,4,4} < {3,4,3,4}.
        assert!(reports[0].spectral.boundary_ratio_r50 < 0.10);
        assert!(reports[2].spectral.boundary_ratio_r50 < 0.10);
        assert!(reports[4].spectral.boundary_ratio_r50 < 0.10);
        let b_h2 = reports[1].spectral.boundary_ratio_r50;
        let b_h3 = reports[3].spectral.boundary_ratio_r50;
        let b_h4 = reports[5].spectral.boundary_ratio_r50;
        assert!(b_h2 > 0.70 && b_h3 > b_h2 && b_h4 > b_h3);

        // Matched-radius Dirichlet gap upper bound climbs strictly with curvature in each dimension
        assert!(
            reports[1].spectral.matched_ball_dirichlet_gap_upper_bound
                > reports[0].spectral.matched_ball_dirichlet_gap_upper_bound
        );
        assert!(
            reports[3].spectral.matched_ball_dirichlet_gap_upper_bound
                > reports[2].spectral.matched_ball_dirichlet_gap_upper_bound
        );
        assert!(
            reports[5].spectral.matched_ball_dirichlet_gap_upper_bound
                > reports[4].spectral.matched_ball_dirichlet_gap_upper_bound
        );

        // Constant-density bulk cooling sustained on all 3 hyperbolic, fails on all 3 flat
        assert!(!reports[0].spectral.constant_density_bulk_cooling_sustained);
        assert!(!reports[2].spectral.constant_density_bulk_cooling_sustained);
        assert!(!reports[4].spectral.constant_density_bulk_cooling_sustained);
        assert!(reports[1].spectral.constant_density_bulk_cooling_sustained);
        assert!(reports[3].spectral.constant_density_bulk_cooling_sustained);
        assert!(reports[5].spectral.constant_density_bulk_cooling_sustained);
    }
}
