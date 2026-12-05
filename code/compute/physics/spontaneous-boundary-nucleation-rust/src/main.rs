// =================================================================================================
// Spontaneous 4D Self-Maintaining Boundary Nucleation on {3,4,3,4}
//
//   Part 1: Exact {3,4,3,4} Coxeter ball B_2 (481 cells, shells [1, 24, 456], z = 24, open outer
//           shell 456 cells > 17/18) via O^+(4, 1, Z[sqrt(2)]) reflections over i128, paired with
//           an exact matched-size flat 4D D_4 periodic torus (512 cells, z = 24).
//   Part 2: Identical local translation-invariant cooperative boundary-repair and waste-diffusion
//           dynamics initialized from the exact same deterministic unengineered multi-mode soup
//           (zero pre-placed boundary or membrane) across T = 120 beats:
//             - Primary: Hyperbolic {3,4,3,4} open-sink (spontaneous nucleation, persistent core
//               droplet I(t), B_int(t) - E_ext(t) sign flip from < 0 to > 0, 0 SSA crossings,
//               high rotated Petz Markov blanket fidelity F_root(t) = 1 - I(I:E|B)/2).
//             - Control 1: Subcritical soup on {3,4,3,4} open-sink (dissolves to vacuum).
//             - Control 2: Flat 4D D_4 periodic torus, identical local rule & z = 24 (waste
//               backpressure builds past w_crit and melts the droplet to m -> 0).
//             - Control 3: Closed-box {3,4,3,4} with reflecting outer shell, sink off (waste
//               rebounds and melts the droplet to m -> 0).
//             - Control 4: Non-cooperative linear k = 1 rule on {3,4,3,4} open-sink (dissolves
//               everywhere to m -> 0).
//   Part 3: Initial-mean amplitude sweep across subcritical and supercritical regimes on
//           {3,4,3,4} open-sink plus exact analytical 0D cooperative map sanity check matching
//           the Lean 4 theorems in Vibe.SpontaneousBoundaryNucleation3434.
//
// Pure Rust std only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::PI;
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

struct Config {
    mode: RunMode,
    out_path: String,
}

fn parse_args_from(args: &[String]) -> Result<Config, String> {
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = Some(RunMode::Smoke),
            "--full" => mode = Some(RunMode::Full),
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("error: --mode requires 'smoke' or 'full'".to_string());
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        return Err(format!("error: invalid --mode '{other}', expected smoke|full"));
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    return Err("error: --out requires a file path".to_string());
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                return Err(format!(
                    "error: unsupported flag '{unknown}', usage: [--smoke | --full | --mode smoke|full] [--out <path>]"
                ));
            }
        }
        i += 1;
    }

    let mode = mode.unwrap_or(RunMode::Full);
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    Ok(Config { mode, out_path })
}

#[inline]
fn check_finite(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 detected: {x}");
    if x == 0.0 {
        0.0
    } else {
        x
    }
}

#[inline]
fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 detected: {x}");
    if x == 0.0 || x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{v:.12}");
        if s == "-0.000000000000" || s == "0.000000000000" {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_opt_usize(opt: Option<usize>) -> String {
    match opt {
        Some(v) => v.to_string(),
        None => "null".to_string(),
    }
}

// =================================================================================================
// PART 1: EXACT {3,4,3,4} O^+(4, 1, Z[sqrt(2)]) COXETER BALL B_2 & FLAT 4D D_4 PERIODIC TORUS
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2 {
    a: i128,
    b: i128,
}

impl Q2 {
    const ZERO: Q2 = Q2 { a: 0, b: 0 };
    const ONE: Q2 = Q2 { a: 1, b: 0 };

    #[inline]
    fn new(a: i128, b: i128) -> Self {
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
}

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn eye5_q2() -> Mat5Q2 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2::ONE;
    }
    m
}

fn dot5_q2(u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for i in 0..5 {
        out[i] = dot5_q2(&m[i], v);
    }
    out
}

fn mat_mul5_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn det_q2_rec(n: usize, mat: &[Vec<Q2>]) -> Q2 {
    if n == 1 {
        return mat[0][0];
    }
    let mut total = Q2::ZERO;
    for col in 0..n {
        let entry = mat[0][col];
        if entry == Q2::ZERO {
            continue;
        }
        let mut minor = Vec::with_capacity(n - 1);
        for row in 1..n {
            let mut r = Vec::with_capacity(n - 1);
            for j in 0..n {
                if j != col {
                    r.push(mat[row][j]);
                }
            }
            minor.push(r);
        }
        let term = entry.mul(det_q2_rec(n - 1, &minor));
        if col % 2 == 0 {
            total = total.add(term);
        } else {
            total = total.sub(term);
        }
    }
    total
}

fn det5_q2(m: &Mat5Q2) -> Q2 {
    let v: Vec<Vec<Q2>> = m.iter().map(|r| r.to_vec()).collect();
    det_q2_rec(5, &v)
}

fn build_twice_gram() -> Mat5Q2 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2::new(2, 0);
            } else if i.abs_diff(j) == 1 {
                let mn = i.min(j);
                g[i][j] = if mn % 2 == 0 {
                    Q2::new(-1, 0)
                } else {
                    Q2::new(0, -1)
                };
            }
        }
    }
    g
}

fn twice_form(g: &Mat5Q2, u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    dot5_q2(u, &mat_vec5_q2(g, v))
}

fn reflect5_q2(g: &Mat5Q2, normal: &Vec5Q2) -> Mat5Q2 {
    let dual = mat_vec5_q2(g, normal);
    let mut out = eye5_q2();
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = out[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

fn build_d4_roots() -> [[i128; 4]; 24] {
    let mut roots = [[0i128; 4]; 24];
    let mut idx = 0usize;
    let signs = [1i128, -1i128];
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &signs {
                for &sj in &signs {
                    let mut c = [0i128; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots[idx] = c;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    roots
}

fn build_opposite_slot(roots: &[[i128; 4]; 24]) -> [usize; 24] {
    let mut opp = [0usize; 24];
    for i in 0..24 {
        let mut found = None;
        for j in 0..24 {
            if roots[j][0] == -roots[i][0]
                && roots[j][1] == -roots[i][1]
                && roots[j][2] == -roots[i][2]
                && roots[j][3] == -roots[i][3]
            {
                found = Some(j);
                break;
            }
        }
        opp[i] = found.expect("antipodal D_4 root");
    }
    opp
}

struct Coxeter3434Generators {
    roots: [[i128; 4]; 24],
    opp: [usize; 24],
    base_center: Vec5Q2,
    transports: [Mat5Q2; 24],
}

fn build_coxeter_generators() -> Coxeter3434Generators {
    let roots = build_d4_roots();
    let opp = build_opposite_slot(&roots);
    let g = build_twice_gram();
    let eye = eye5_q2();
    let base_center: Vec5Q2 = [
        Q2::new(2, 0),
        Q2::new(4, 0),
        Q2::new(0, 3),
        Q2::new(0, 2),
        Q2::new(1, 0),
    ];

    let mut central_inv = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].a } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].b } else { 0 };
            central_inv[i][j] = Q2::new(a, b);
        }
    }
    assert_eq!(det5_q2(&central_inv), Q2::ONE);

    let stab_gens: [Mat5Q2; 4] = [
        reflect5_q2(&g, &eye[0]),
        reflect5_q2(&g, &eye[1]),
        reflect5_q2(&g, &eye[2]),
        reflect5_q2(&g, &eye[3]),
    ];

    let mut facet_normals: Vec<Vec5Q2> = vec![eye[4]];
    let mut seen: HashMap<Vec5Q2, usize> = HashMap::new();
    seen.insert(eye[4], 0);
    let mut head = 0usize;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for gen in &stab_gens {
            let nxt = mat_vec5_q2(gen, &cur);
            if !seen.contains_key(&nxt) {
                let id = facet_normals.len();
                seen.insert(nxt, id);
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i128 {
        let tf = twice_form(&g, &facet_normals[a], &facet_normals[b]);
        assert_eq!(tf.b, 0);
        (tf.a + 2) / 2
    };

    let mut ortho_basis: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho_basis.len() == 4 {
            break;
        }
        if ortho_basis.iter().all(|&prev| facet_dot(f, prev) == 0) {
            ortho_basis.push(f);
        }
    }
    assert_eq!(ortho_basis.len(), 4);

    let mut facet_roots = [[0i128; 4]; 24];
    for f in 0..24 {
        let c0 = facet_dot(f, ortho_basis[0]);
        let c1 = facet_dot(f, ortho_basis[1]);
        let c2 = facet_dot(f, ortho_basis[2]);
        let c3 = facet_dot(f, ortho_basis[3]);
        facet_roots[f] = [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2];
    }

    let mut transports = [eye; 24];
    for (s, root) in roots.iter().enumerate() {
        let f_idx = facet_roots
            .iter()
            .position(|fr| fr == root)
            .expect("exact D_4 root match");
        let t_s = mat_mul5_q2(&reflect5_q2(&g, &facet_normals[f_idx]), &central_inv);
        assert_eq!(det5_q2(&t_s), Q2::new(-1, 0));
        transports[s] = t_s;
    }

    for s in 0..24 {
        let prod = mat_mul5_q2(&transports[s], &transports[opp[s]]);
        assert_eq!(prod, eye);
    }

    Coxeter3434Generators {
        roots,
        opp,
        base_center,
        transports,
    }
}

struct LatticeGraph {
    num_cells: usize,
    neighbors: Vec<[i32; 24]>,
    shell_of: Vec<usize>,
    shell_counts: Vec<usize>,
    num_boundary_ports: usize,
    inconsistent_steps: usize,
}

fn build_coxeter_ball_b2(gens: &Coxeter3434Generators) -> LatticeGraph {
    let radius = 2usize;
    let eye = eye5_q2();
    let mut frames: Vec<Mat5Q2> = vec![eye];
    let mut parities: Vec<i8> = vec![1];
    let mut shell_of: Vec<usize> = vec![0];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1i32; 24]];
    let mut center_to_id: HashMap<Vec5Q2, usize> = HashMap::new();
    center_to_id.insert(gens.base_center, 0);

    let mut queue: VecDeque<usize> = VecDeque::new();
    queue.push_back(0);
    let mut shell_counts = vec![0usize; radius + 1];
    shell_counts[0] = 1;
    let mut inconsistent_steps = 0usize;

    while let Some(u) = queue.pop_front() {
        let r_u = shell_of[u];
        if r_u >= radius {
            continue;
        }
        let u_frame = frames[u];
        let u_par = parities[u];
        for s in 0..24 {
            if neighbors[u][s] >= 0 {
                continue;
            }
            let next_frame = mat_mul5_q2(&u_frame, &gens.transports[s]);
            let next_center = mat_vec5_q2(&next_frame, &gens.base_center);
            let next_id = if let Some(&id) = center_to_id.get(&next_center) {
                if frames[id] != next_frame || parities[id] != -u_par {
                    inconsistent_steps += 1;
                }
                id
            } else {
                let id = frames.len();
                center_to_id.insert(next_center, id);
                frames.push(next_frame);
                parities.push(-u_par);
                shell_of.push(r_u + 1);
                shell_counts[r_u + 1] += 1;
                neighbors.push([-1i32; 24]);
                if r_u + 1 < radius {
                    queue.push_back(id);
                }
                id
            };
            neighbors[u][s] = next_id as i32;
            neighbors[next_id][gens.opp[s]] = u as i32;
        }
    }

    let num_cells = frames.len();
    assert_eq!(num_cells, 481);
    assert_eq!(shell_counts, vec![1, 24, 456]);
    let mut num_boundary_ports = 0usize;
    for v in 0..num_cells {
        for s in 0..24 {
            let nb = neighbors[v][s];
            if nb < 0 {
                assert_eq!(shell_of[v], radius);
                num_boundary_ports += 1;
            } else {
                let nu = nb as usize;
                assert_eq!(neighbors[nu][gens.opp[s]], v as i32);
            }
        }
    }

    LatticeGraph {
        num_cells,
        neighbors,
        shell_of,
        shell_counts,
        num_boundary_ports,
        inconsistent_steps,
    }
}

/// Exact matched-size flat 4D D_4 periodic torus: even-sum sublattice of Z_4 x Z_4 x Z_8 x Z_8,
/// yielding 4 * 4 * 8 * 8 / 2 = 512 cells with exact z = 24 coordination and zero boundary ports.
fn build_flat_d4_torus_512(roots: &[[i128; 4]; 24], opp: &[usize; 24]) -> LatticeGraph {
    let dims: [i128; 4] = [4, 4, 8, 8];
    let mut coord_to_id: HashMap<[i128; 4], usize> = HashMap::new();
    let mut coords: Vec<[i128; 4]> = Vec::with_capacity(512);

    for x0 in 0..dims[0] {
        for x1 in 0..dims[1] {
            for x2 in 0..dims[2] {
                for x3 in 0..dims[3] {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = coords.len();
                        let c = [x0, x1, x2, x3];
                        coords.push(c);
                        coord_to_id.insert(c, id);
                    }
                }
            }
        }
    }
    let num_cells = coords.len();
    assert_eq!(num_cells, 512);

    let mut neighbors = vec![[-1i32; 24]; num_cells];
    for u in 0..num_cells {
        let c = coords[u];
        for s in 0..24 {
            let nc = [
                (c[0] + roots[s][0]).rem_euclid(dims[0]),
                (c[1] + roots[s][1]).rem_euclid(dims[1]),
                (c[2] + roots[s][2]).rem_euclid(dims[2]),
                (c[3] + roots[s][3]).rem_euclid(dims[3]),
            ];
            let v = *coord_to_id.get(&nc).expect("even-parity D_4 neighbor");
            assert_ne!(u, v);
            neighbors[u][s] = v as i32;
        }
    }
    for u in 0..num_cells {
        for s in 0..24 {
            let v = neighbors[u][s] as usize;
            assert_eq!(neighbors[v][opp[s]], u as i32);
        }
    }

    // BFS graph distance shells from origin cell 0 for reference comparison
    let mut shell_of = vec![usize::MAX; num_cells];
    let mut q = VecDeque::new();
    shell_of[0] = 0;
    q.push_back(0);
    let mut max_shell = 0usize;
    while let Some(u) = q.pop_front() {
        let du = shell_of[u];
        for s in 0..24 {
            let v = neighbors[u][s] as usize;
            if shell_of[v] == usize::MAX {
                shell_of[v] = du + 1;
                if du + 1 > max_shell {
                    max_shell = du + 1;
                }
                q.push_back(v);
            }
        }
    }
    let mut shell_counts = vec![0usize; max_shell + 1];
    for &sh in &shell_of {
        assert_ne!(sh, usize::MAX);
        shell_counts[sh] += 1;
    }

    LatticeGraph {
        num_cells,
        neighbors,
        shell_of,
        shell_counts,
        num_boundary_ports: 0,
        inconsistent_steps: 0,
    }
}

// =================================================================================================
// PART 2: EXACT 8-SUBSYSTEM GAUSSIAN COVARIANCE SSA, AUTONOMOUS CUT LAMINARITY & PETZ FIDELITY
// =================================================================================================

/// Invert an n x n symmetric positive-definite matrix via Cholesky decomposition L L^T = A.
fn cholesky_spd_inverse(n: usize, a: &[f64]) -> Vec<f64> {
    let mut l = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut sum = a[i * n + j];
            for k in 0..j {
                sum -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                assert!(sum > 1e-14, "matrix not SPD at pivot {i}: {sum}");
                l[i * n + j] = sum.sqrt();
            } else {
                l[i * n + j] = sum / l[j * n + j];
            }
        }
    }
    // Invert lower triangular L -> Linv
    let mut linv = vec![0.0_f64; n * n];
    for i in 0..n {
        linv[i * n + i] = 1.0 / l[i * n + i];
        for j in (i + 1)..n {
            let mut sum = 0.0_f64;
            for k in i..j {
                sum -= l[j * n + k] * linv[k * n + i];
            }
            linv[j * n + i] = sum / l[j * n + j];
        }
    }
    // A^{-1} = Linv^T * Linv
    let mut inv = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut s = 0.0_f64;
            for k in i.max(j)..n {
                s += linv[k * n + i] * linv[k * n + j];
            }
            inv[i * n + j] = s;
        }
    }
    inv
}

/// Exact log-determinant of a symmetric positive-definite principal submatrix via Cholesky.
fn spd_log_det_submatrix(n: usize, sigma: &[f64], mask: usize) -> f64 {
    if mask == 0 {
        return 0.0;
    }
    let mut idx = Vec::with_capacity(n);
    for i in 0..n {
        if (mask & (1usize << i)) != 0 {
            idx.push(i);
        }
    }
    let m = idx.len();
    let mut l = vec![0.0_f64; m * m];
    let mut log_det = 0.0_f64;
    for i in 0..m {
        for j in 0..=i {
            let mut sum = sigma[idx[i] * n + idx[j]];
            for k in 0..j {
                sum -= l[i * m + k] * l[j * m + k];
            }
            if i == j {
                assert!(sum > 1e-14, "submatrix not SPD for mask {mask}: {sum}");
                let d = sum.sqrt();
                l[i * m + j] = d;
                log_det += 2.0 * d.ln();
            } else {
                l[i * m + j] = sum / l[j * m + j];
            }
        }
    }
    check_finite(log_det)
}

struct SsaBlanketAudit {
    b_int_nats: f64,
    e_ext_nats: f64,
    margin_nats: f64,
    i_cond_ie_given_b_nats: f64,
    i_ib_nats: f64,
    petz_root_fidelity_linear: f64,
    petz_root_fidelity_exp: f64,
    core_is_autonomous_cut: bool,
    autonomous_cut_count: usize,
    ssa_violations: usize,
    laminar_crossings: usize,
}

/// Build the exact 8-subsystem Gaussian precision matrix K(t) directly from live lattice means
/// (m_I, m_B, m_E, w_B) and evaluate exhaustive 2^8 SSA entropies, autonomous cuts, laminarity,
/// and rotated Petz Markov blanket fidelity on (I = {0,1,2,3}, B = {4,5}, E = {6,7}).
fn audit_ssa_markov_blanket(
    m_i: f64,
    m_b: f64,
    m_e: f64,
    w_b: f64,
) -> SsaBlanketAudit {
    const N: usize = 8;
    const MASK_I: usize = 0b0000_1111;
    const MASK_B: usize = 0b0011_0000;
    const MASK_E: usize = 0b1100_0000;
    const MASK_ALL: usize = 0b1111_1111;

    let w_base = 0.02_f64;
    let g_coop = 4.0_f64;
    let b_scale = 2.5_f64;
    let c_leak = 0.04_f64;
    let diag_floor = 0.25_f64;

    let c_ii = w_base + g_coop * m_i * m_i;
    let c_ib = b_scale * (w_base + g_coop * m_i * m_b);
    let c_bb = w_base + g_coop * m_b * m_b;
    let c_be = b_scale * (w_base + g_coop * m_b * m_e) + 0.10;
    let c_ee = w_base + g_coop * m_e * m_e + 0.05;
    let c_ie = c_leak * w_b.max(0.0);

    let mut k_mat = vec![0.0_f64; N * N];
    let mut set_edge = |u: usize, v: usize, weight: f64| {
        k_mat[u * N + v] = -weight;
        k_mat[v * N + u] = -weight;
    };

    // Internal droplet clique I = {0, 1, 2, 3}
    for u in 0..4 {
        for v in (u + 1)..4 {
            set_edge(u, v, c_ii);
        }
    }
    // Droplet-to-membrane boundary edges I <-> B
    for u in 0..4 {
        for v in 4..6 {
            set_edge(u, v, c_ib);
        }
    }
    // Membrane internal edge B_0 <-> B_1
    set_edge(4, 5, c_bb);
    // Membrane-to-exterior edges B <-> E
    for u in 4..6 {
        for v in 6..8 {
            set_edge(u, v, c_be);
        }
    }
    // Exterior internal edge E_0 <-> E_1
    set_edge(6, 7, c_ee);
    // Waste-backpressure 2-hop leakage I <-> E across hot membrane
    if c_ie > 0.0 {
        for u in 0..4 {
            for v in 6..8 {
                set_edge(u, v, c_ie);
            }
        }
    }

    // Strict diagonal dominance guarantees K > 0
    for i in 0..N {
        let mut row_abs = 0.0_f64;
        for j in 0..N {
            if i != j {
                row_abs += k_mat[i * N + j].abs();
            }
        }
        k_mat[i * N + i] = diag_floor + row_abs;
    }

    let sigma = cholesky_spd_inverse(N, &k_mat);

    // Exact differential-entropy shift S(X) = 0.5 * ln det(Sigma_XX) for all 256 subsets
    let mut ent = [0.0_f64; 256];
    for mask in 1..256usize {
        ent[mask] = 0.5 * spd_log_det_submatrix(N, &sigma, mask);
    }

    let mi = |a: usize, b: usize| -> f64 {
        check_finite(ent[a] + ent[b] - ent[a | b])
    };
    let cmi = |a: usize, b: usize, c: usize| -> f64 {
        check_finite(ent[a | c] + ent[b | c] - ent[c] - ent[a | b | c])
    };

    // Verify Strong Subadditivity across all distinct subset pairs with non-empty intersection
    let mut ssa_violations = 0usize;
    for a in 1..255usize {
        for b in (a + 1)..256usize {
            let lhs = ent[a | b] + ent[a & b];
            let rhs = ent[a] + ent[b];
            if lhs > rhs + 1e-10 {
                ssa_violations += 1;
            }
        }
    }

    // Exact B_int(I) and E_ext(I) for core droplet I = {0,1,2,3}
    let e_ext_nats = mi(MASK_I, MASK_ALL ^ MASK_I);
    let mut b_int_nats = f64::INFINITY;
    for sub in 1..MASK_I {
        if (sub & MASK_I) == sub {
            let val = mi(sub, MASK_I ^ sub);
            if val < b_int_nats {
                b_int_nats = val;
            }
        }
    }
    let margin_nats = check_finite(b_int_nats - e_ext_nats);

    // Exhaustive autonomous-cut enumeration over all proper subsets A with |A| >= 2
    let mut autonomous_cuts: Vec<usize> = Vec::new();
    for a in 1..MASK_ALL {
        if a.count_ones() < 2 {
            continue;
        }
        let ext_a = mi(a, MASK_ALL ^ a);
        let mut is_auto = true;
        let mut sub = (a - 1) & a;
        while sub > 0 {
            let int_cut = mi(sub, a ^ sub);
            if !(ext_a < int_cut - 1e-12) {
                is_auto = false;
                break;
            }
            sub = (sub - 1) & a;
        }
        if is_auto {
            autonomous_cuts.push(a);
        }
    }

    let mut laminar_crossings = 0usize;
    for i in 0..autonomous_cuts.len() {
        for j in (i + 1)..autonomous_cuts.len() {
            let a = autonomous_cuts[i];
            let b = autonomous_cuts[j];
            let disj = (a & b) == 0;
            let a_sub_b = (a & b) == a;
            let b_sub_a = (a & b) == b;
            if !disj && !a_sub_b && !b_sub_a {
                laminar_crossings += 1;
            }
        }
    }

    let core_is_autonomous_cut = autonomous_cuts.contains(&MASK_I);
    let i_cond = cmi(MASK_I, MASK_E, MASK_B).max(0.0);
    let i_ib = mi(MASK_I, MASK_B).max(0.0);
    let petz_lin = check_finite((1.0 - 0.5 * i_cond).clamp(0.0, 1.0));
    let petz_exp = check_finite((-0.5 * i_cond).exp().clamp(0.0, 1.0));

    SsaBlanketAudit {
        b_int_nats: check_finite(b_int_nats),
        e_ext_nats: check_finite(e_ext_nats),
        margin_nats,
        i_cond_ie_given_b_nats: check_finite(i_cond),
        i_ib_nats: check_finite(i_ib),
        petz_root_fidelity_linear: petz_lin,
        petz_root_fidelity_exp: petz_exp,
        core_is_autonomous_cut,
        autonomous_cut_count: autonomous_cuts.len(),
        ssa_violations,
        laminar_crossings,
    }
}

// =================================================================================================
// PART 3: TRANSLATION-INVARIANT COOPERATIVE LATTICE DYNAMICS & NEGATIVE CONTROLS
// =================================================================================================

#[derive(Clone, Copy)]
enum BoundaryMode {
    OpenSink,
    ReflectingBox,
}

#[derive(Clone, Copy)]
enum ProductionLaw {
    CooperativeQuadratic,
    LinearControl,
}

#[derive(Clone, Copy)]
struct DynamicsParams {
    kappa: f64,
    kappa_linear: f64,
    gamma: f64,
    sigma: f64,
    dt: f64,
    d_m: f64,
    d_w: f64,
    droplet_threshold: f64,
    m_mean: f64,
    soup_amp: f64,
}

impl DynamicsParams {
    fn canonical() -> Self {
        Self {
            kappa: 4.0,
            kappa_linear: 0.30,
            gamma: 0.50,
            sigma: 0.25,
            dt: 0.25,
            d_m: 0.25,
            d_w: 0.90,
            droplet_threshold: 0.40,
            m_mean: 0.22,
            soup_amp: 0.02,
        }
    }
}

/// Unengineered deterministic multi-mode soup across every cell (zero PRNG, zero hand-placed droplet).
fn build_unengineered_soup(num_cells: usize, m_mean: f64, soup_amp: f64) -> (Vec<f64>, Vec<f64>) {
    let mut m = Vec::with_capacity(num_cells);
    let nf = num_cells as f64;
    for v in 0..num_cells {
        let theta = 2.0 * PI * (v as f64) / nf;
        let delta =
            0.50 * (3.0 * theta + 0.3).cos()
            + 0.30 * (7.0 * theta + 1.1).cos()
            + 0.20 * (13.0 * theta + 2.4).cos();
        let val = (m_mean + soup_amp * delta).clamp(0.0, 1.0);
        m.push(val);
    }
    let w = vec![0.0_f64; num_cells];
    (m, w)
}

struct DropletTopology {
    droplet_size: usize,
    membrane_size: usize,
    exterior_size: usize,
    mean_m_core: f64,
    mean_m_membrane: f64,
    mean_m_exterior: f64,
    mean_w_core: f64,
    mean_w_membrane: f64,
    graph_cut_contrast: f64,
}

fn measure_droplet_topology(
    graph: &LatticeGraph,
    m: &[f64],
    w: &[f64],
    threshold: f64,
    boundary: BoundaryMode,
) -> DropletTopology {
    let n = graph.num_cells;
    let active: Vec<bool> = m.iter().map(|&val| val >= threshold).collect();
    let mut visited = vec![false; n];
    let mut best_comp: Vec<usize> = Vec::new();

    for v in 0..n {
        if !active[v] || visited[v] {
            continue;
        }
        let mut comp = Vec::new();
        let mut q = VecDeque::new();
        visited[v] = true;
        q.push_back(v);
        while let Some(u) = q.pop_front() {
            comp.push(u);
            for s in 0..24 {
                let nb = graph.neighbors[u][s];
                if nb >= 0 {
                    let nu = nb as usize;
                    if active[nu] && !visited[nu] {
                        visited[nu] = true;
                        q.push_back(nu);
                    }
                }
            }
        }
        if comp.len() > best_comp.len() {
            best_comp = comp;
        }
    }

    let droplet_size = best_comp.len();
    let mut in_core = vec![false; n];
    let core_cells: Vec<usize> = if droplet_size > 0 {
        for &u in &best_comp {
            in_core[u] = true;
        }
        best_comp
    } else {
        // Pre-nucleation / melted reference ball (shells 0 and 1, 25 cells on B_2 and D_4)
        let mut fallback = Vec::new();
        for v in 0..n {
            if graph.shell_of[v] <= 1 {
                in_core[v] = true;
                fallback.push(v);
            }
        }
        fallback
    };

    let mut in_membrane = vec![false; n];
    let mut membrane_cells = Vec::new();
    for &u in &core_cells {
        for s in 0..24 {
            let nb = graph.neighbors[u][s];
            if nb >= 0 {
                let nu = nb as usize;
                if !in_core[nu] && !in_membrane[nu] {
                    in_membrane[nu] = true;
                    membrane_cells.push(nu);
                }
            }
        }
    }

    let mut exterior_cells = Vec::new();
    for v in 0..n {
        if !in_core[v] && !in_membrane[v] {
            exterior_cells.push(v);
        }
    }

    let mean_slice = |cells: &[usize], arr: &[f64], default_val: f64| -> f64 {
        if cells.is_empty() {
            return default_val;
        }
        let s: f64 = cells.iter().map(|&u| arr[u]).sum();
        check_finite(s / (cells.len() as f64))
    };

    let mean_m_core = mean_slice(&core_cells, m, 0.0);
    let mean_w_core = mean_slice(&core_cells, w, 0.0);
    let mean_m_membrane = mean_slice(&membrane_cells, m, 0.0);
    let mean_w_membrane = mean_slice(&membrane_cells, w, mean_w_core);
    let mean_m_exterior = match boundary {
        BoundaryMode::OpenSink => {
            if exterior_cells.is_empty() {
                0.0
            } else {
                mean_slice(&exterior_cells, m, 0.0)
            }
        }
        BoundaryMode::ReflectingBox => {
            if exterior_cells.is_empty() {
                mean_m_membrane
            } else {
                mean_slice(&exterior_cells, m, mean_m_membrane)
            }
        }
    };

    // Live cooperative edge weight contrast between internal droplet edges and boundary edges
    let w_base = 0.02_f64;
    let g_coop = 4.0_f64;
    let mut int_edge_sum = 0.0_f64;
    let mut int_edge_cnt = 0usize;
    let mut ext_edge_sum = 0.0_f64;
    let mut ext_edge_cnt = 0usize;
    for &u in &core_cells {
        for s in 0..24 {
            let nb = graph.neighbors[u][s];
            if nb >= 0 {
                let nu = nb as usize;
                let j_uv = w_base + g_coop * m[u] * m[nu];
                if in_core[nu] {
                    int_edge_sum += j_uv;
                    int_edge_cnt += 1;
                } else {
                    ext_edge_sum += j_uv;
                    ext_edge_cnt += 1;
                }
            } else {
                let m_out = match boundary {
                    BoundaryMode::OpenSink => 0.0,
                    BoundaryMode::ReflectingBox => m[u],
                };
                ext_edge_sum += w_base + g_coop * m[u] * m_out;
                ext_edge_cnt += 1;
            }
        }
    }
    let avg_int = if int_edge_cnt > 0 {
        int_edge_sum / (int_edge_cnt as f64)
    } else {
        w_base
    };
    let avg_ext = if ext_edge_cnt > 0 {
        ext_edge_sum / (ext_edge_cnt as f64)
    } else {
        w_base
    };
    let graph_cut_contrast = check_finite(avg_int / avg_ext);

    let ext_effective_size = if exterior_cells.is_empty() && matches!(boundary, BoundaryMode::OpenSink) {
        graph.num_boundary_ports
    } else {
        exterior_cells.len()
    };

    DropletTopology {
        droplet_size,
        membrane_size: if droplet_size > 0 { membrane_cells.len() } else { 0 },
        exterior_size: ext_effective_size,
        mean_m_core,
        mean_m_membrane,
        mean_m_exterior,
        mean_w_core,
        mean_w_membrane,
        graph_cut_contrast,
    }
}

struct BeatRecord {
    t: usize,
    droplet_size: usize,
    membrane_size: usize,
    exterior_size: usize,
    max_m: f64,
    mean_m_all: f64,
    mean_m_core: f64,
    mean_m_membrane: f64,
    mean_w_core: f64,
    mean_w_membrane: f64,
    graph_cut_contrast: f64,
    b_int_nats: f64,
    e_ext_nats: f64,
    margin_nats: f64,
    i_cond_ie_given_b_nats: f64,
    i_ib_nats: f64,
    petz_root_fidelity_linear: f64,
    petz_root_fidelity_exp: f64,
    core_is_autonomous_cut: bool,
    autonomous_cut_count: usize,
    ssa_violations: usize,
    laminar_crossings: usize,
}

struct RunSummary {
    label: String,
    num_cells: usize,
    t_steps: usize,
    initial_margin_nats: f64,
    final_margin_nats: f64,
    first_nucleation_t: Option<usize>,
    first_positive_margin_t: Option<usize>,
    sustained_positive_margin_after_t_nuc: bool,
    final_droplet_size: usize,
    final_membrane_size: usize,
    final_max_m: f64,
    final_mean_m_core: f64,
    final_mean_w_core: f64,
    peak_mean_w_core: f64,
    final_petz_root_fidelity_linear: f64,
    final_petz_root_fidelity_exp: f64,
    final_i_cond_nats: f64,
    total_ssa_violations: usize,
    total_laminar_crossings: usize,
    beats: Vec<BeatRecord>,
}

fn simulate_lattice(
    label: &str,
    graph: &LatticeGraph,
    params: DynamicsParams,
    boundary: BoundaryMode,
    law: ProductionLaw,
    t_steps: usize,
    record_all_beats: bool,
) -> RunSummary {
    let n = graph.num_cells;
    let (mut m, mut w) = build_unengineered_soup(n, params.m_mean, params.soup_amp);
    let mut m_next = vec![0.0_f64; n];
    let mut w_next = vec![0.0_f64; n];

    let mut beats = Vec::with_capacity(if record_all_beats { t_steps + 1 } else { 2 });
    let mut first_nucleation_t: Option<usize> = None;
    let mut first_positive_margin_t: Option<usize> = None;
    let mut total_ssa_violations = 0usize;
    let mut total_laminar_crossings = 0usize;
    let mut peak_mean_w_core = 0.0_f64;
    let mut initial_margin_nats = 0.0_f64;
    let mut sustained_positive = true;

    let mut final_rec_snapshot: Option<BeatRecord> = None;

    for t in 0..=t_steps {
        let topo = measure_droplet_topology(graph, &m, &w, params.droplet_threshold, boundary);
        let audit = audit_ssa_markov_blanket(
            topo.mean_m_core,
            topo.mean_m_membrane,
            topo.mean_m_exterior,
            topo.mean_w_membrane,
        );

        let max_m = m.iter().copied().fold(0.0_f64, f64::max);
        let mean_m_all = check_finite(m.iter().sum::<f64>() / (n as f64));
        if topo.mean_w_core > peak_mean_w_core {
            peak_mean_w_core = topo.mean_w_core;
        }
        total_ssa_violations += audit.ssa_violations;
        total_laminar_crossings += audit.laminar_crossings;

        if t == 0 {
            initial_margin_nats = audit.margin_nats;
        }
        if first_nucleation_t.is_none() && topo.droplet_size >= 2 {
            first_nucleation_t = Some(t);
        }
        if first_positive_margin_t.is_none() && audit.margin_nats > 0.0 && audit.core_is_autonomous_cut {
            first_positive_margin_t = Some(t);
        }
        if let Some(t_pos) = first_positive_margin_t {
            if t >= t_pos && !(audit.margin_nats > 0.0 && audit.core_is_autonomous_cut) {
                sustained_positive = false;
            }
        }

        let rec = BeatRecord {
            t,
            droplet_size: topo.droplet_size,
            membrane_size: topo.membrane_size,
            exterior_size: topo.exterior_size,
            max_m: check_finite(max_m),
            mean_m_all,
            mean_m_core: topo.mean_m_core,
            mean_m_membrane: topo.mean_m_membrane,
            mean_w_core: topo.mean_w_core,
            mean_w_membrane: topo.mean_w_membrane,
            graph_cut_contrast: topo.graph_cut_contrast,
            b_int_nats: audit.b_int_nats,
            e_ext_nats: audit.e_ext_nats,
            margin_nats: audit.margin_nats,
            i_cond_ie_given_b_nats: audit.i_cond_ie_given_b_nats,
            i_ib_nats: audit.i_ib_nats,
            petz_root_fidelity_linear: audit.petz_root_fidelity_linear,
            petz_root_fidelity_exp: audit.petz_root_fidelity_exp,
            core_is_autonomous_cut: audit.core_is_autonomous_cut,
            autonomous_cut_count: audit.autonomous_cut_count,
            ssa_violations: audit.ssa_violations,
            laminar_crossings: audit.laminar_crossings,
        };

        if t == t_steps {
            final_rec_snapshot = Some(BeatRecord { ..rec });
        }
        if record_all_beats || t == 0 || t == t_steps {
            beats.push(rec);
        }

        if t == t_steps {
            break;
        }

        // Synchronous translation-invariant local update across all cells
        for v in 0..n {
            let mut sum_m = 0.0_f64;
            let mut sum_w = 0.0_f64;
            let nbs = &graph.neighbors[v];
            for s in 0..24 {
                let nb = nbs[s];
                if nb >= 0 {
                    let nu = nb as usize;
                    sum_m += m[nu];
                    sum_w += w[nu];
                } else {
                    match boundary {
                        BoundaryMode::OpenSink => {
                            // Fresh hyperbolic exterior vacuum (m = 0, w = 0)
                        }
                        BoundaryMode::ReflectingBox => {
                            sum_m += m[v];
                            sum_w += w[v];
                        }
                    }
                }
            }
            let m_avg = sum_m / 24.0;
            let w_avg = sum_w / 24.0;
            let mv = m[v];
            let wv = w[v];
            let free_capacity = (1.0 - wv).max(0.0);

            let prod = match law {
                ProductionLaw::CooperativeQuadratic => {
                    params.kappa * mv * mv * (1.0 - mv) * free_capacity
                }
                ProductionLaw::LinearControl => {
                    params.kappa_linear * mv * (1.0 - mv) * free_capacity
                }
            };

            let dm = prod - params.gamma * mv + params.d_m * (m_avg - mv);
            m_next[v] = check_finite((mv + params.dt * dm).clamp(0.0, 1.0));
            let w_diff = (1.0 - params.d_w) * wv + params.d_w * w_avg;
            w_next[v] = check_finite((w_diff + params.sigma * prod).clamp(0.0, 1.0));
        }

        std::mem::swap(&mut m, &mut m_next);
        std::mem::swap(&mut w, &mut w_next);
    }

    let fin = final_rec_snapshot.expect("final beat snapshot");
    if first_positive_margin_t.is_none() {
        sustained_positive = false;
    }

    RunSummary {
        label: label.to_string(),
        num_cells: n,
        t_steps,
        initial_margin_nats,
        final_margin_nats: fin.margin_nats,
        first_nucleation_t,
        first_positive_margin_t,
        sustained_positive_margin_after_t_nuc: sustained_positive,
        final_droplet_size: fin.droplet_size,
        final_membrane_size: fin.membrane_size,
        final_max_m: fin.max_m,
        final_mean_m_core: fin.mean_m_core,
        final_mean_w_core: fin.mean_w_core,
        peak_mean_w_core: check_finite(peak_mean_w_core),
        final_petz_root_fidelity_linear: fin.petz_root_fidelity_linear,
        final_petz_root_fidelity_exp: fin.petz_root_fidelity_exp,
        final_i_cond_nats: fin.i_cond_ie_given_b_nats,
        total_ssa_violations,
        total_laminar_crossings,
        beats,
    }
}

struct SweepRow {
    m_mean: f64,
    nucleated: bool,
    first_nucleation_t: Option<usize>,
    final_droplet_size: usize,
    final_max_m: f64,
    final_margin_nats: f64,
    final_petz_root_fidelity_linear: f64,
}

struct AnalyticalMapCheck {
    subcritical_m0: f64,
    subcritical_m_t120: f64,
    supercritical_m0: f64,
    supercritical_m1: f64,
    supercritical_m_t120: f64,
    supercritical_w_t120: f64,
    closed_box_m_t120: f64,
    closed_box_w_t120: f64,
}

fn run_analytical_0d_map_check(t_steps: usize) -> AnalyticalMapCheck {
    let step = |m: f64, w: f64, lam: f64| -> (f64, f64) {
        let prod = 4.0 * m * m * (1.0 - m) * (1.0 - w).max(0.0);
        let mn = (m + 0.25 * (prod - 0.5 * m)).clamp(0.0, 1.0);
        let wn = ((1.0 - lam) * w + 0.25 * prod).clamp(0.0, 1.0);
        (mn, wn)
    };

    let lam_hyp = 17.0 / 18.0;

    let (mut m_sub, mut w_sub) = (0.10, 0.0);
    for _ in 0..t_steps {
        let (mn, wn) = step(m_sub, w_sub, lam_hyp);
        m_sub = mn;
        w_sub = wn;
    }

    let (mut m_sup, mut w_sup) = (0.50, 0.0);
    let (m1, w1) = step(m_sup, w_sup, lam_hyp);
    m_sup = m1;
    w_sup = w1;
    for _ in 1..t_steps {
        let (mn, wn) = step(m_sup, w_sup, lam_hyp);
        m_sup = mn;
        w_sup = wn;
    }

    let (mut m_box, mut w_box) = (0.50, 0.0);
    for _ in 0..t_steps {
        let (mn, wn) = step(m_box, w_box, 0.0);
        m_box = mn;
        w_box = wn;
    }

    AnalyticalMapCheck {
        subcritical_m0: 0.10,
        subcritical_m_t120: check_finite(m_sub),
        supercritical_m0: 0.50,
        supercritical_m1: check_finite(m1),
        supercritical_m_t120: check_finite(m_sup),
        supercritical_w_t120: check_finite(w_sup),
        closed_box_m_t120: check_finite(m_box),
        closed_box_w_t120: check_finite(w_box),
    }
}

fn format_beat_json(b: &BeatRecord) -> String {
    format!(
        "      {{\"t\":{},\"droplet_size\":{},\"membrane_size\":{},\"exterior_size\":{},\"max_m\":{},\"mean_m_all\":{},\"mean_m_core\":{},\"mean_m_membrane\":{},\"mean_w_core\":{},\"mean_w_membrane\":{},\"graph_cut_contrast\":{},\"b_int_nats\":{},\"e_ext_nats\":{},\"margin_nats\":{},\"i_cond_ie_given_b_nats\":{},\"i_ib_nats\":{},\"petz_root_fidelity_linear\":{},\"petz_root_fidelity_exp\":{},\"core_is_autonomous_cut\":{},\"autonomous_cut_count\":{},\"ssa_violations\":{},\"laminar_crossings\":{}}}",
        b.t,
        b.droplet_size,
        b.membrane_size,
        b.exterior_size,
        fmt_f64(b.max_m),
        fmt_f64(b.mean_m_all),
        fmt_f64(b.mean_m_core),
        fmt_f64(b.mean_m_membrane),
        fmt_f64(b.mean_w_core),
        fmt_f64(b.mean_w_membrane),
        fmt_f64(b.graph_cut_contrast),
        fmt_f64(b.b_int_nats),
        fmt_f64(b.e_ext_nats),
        fmt_f64(b.margin_nats),
        fmt_f64(b.i_cond_ie_given_b_nats),
        fmt_f64(b.i_ib_nats),
        fmt_f64(b.petz_root_fidelity_linear),
        fmt_f64(b.petz_root_fidelity_exp),
        b.core_is_autonomous_cut,
        b.autonomous_cut_count,
        b.ssa_violations,
        b.laminar_crossings,
    )
}

fn format_run_json(r: &RunSummary) -> String {
    let beats_joined: String = r
        .beats
        .iter()
        .map(format_beat_json)
        .collect::<Vec<_>>()
        .join(",\n");
    format!(
        "    {{\n      \"label\": \"{}\",\n      \"num_cells\": {},\n      \"t_steps\": {},\n      \"initial_margin_nats\": {},\n      \"final_margin_nats\": {},\n      \"first_nucleation_t\": {},\n      \"first_positive_margin_t\": {},\n      \"sustained_positive_margin_after_t_nuc\": {},\n      \"final_droplet_size\": {},\n      \"final_membrane_size\": {},\n      \"final_max_m\": {},\n      \"final_mean_m_core\": {},\n      \"final_mean_w_core\": {},\n      \"peak_mean_w_core\": {},\n      \"final_petz_root_fidelity_linear\": {},\n      \"final_petz_root_fidelity_exp\": {},\n      \"final_i_cond_nats\": {},\n      \"total_ssa_violations\": {},\n      \"total_laminar_crossings\": {},\n      \"beats\": [\n{}\n      ]\n    }}",
        r.label,
        r.num_cells,
        r.t_steps,
        fmt_f64(r.initial_margin_nats),
        fmt_f64(r.final_margin_nats),
        fmt_opt_usize(r.first_nucleation_t),
        fmt_opt_usize(r.first_positive_margin_t),
        r.sustained_positive_margin_after_t_nuc,
        r.final_droplet_size,
        r.final_membrane_size,
        fmt_f64(r.final_max_m),
        fmt_f64(r.final_mean_m_core),
        fmt_f64(r.final_mean_w_core),
        fmt_f64(r.peak_mean_w_core),
        fmt_f64(r.final_petz_root_fidelity_linear),
        fmt_f64(r.final_petz_root_fidelity_exp),
        fmt_f64(r.final_i_cond_nats),
        r.total_ssa_violations,
        r.total_laminar_crossings,
        beats_joined,
    )
}

fn execute_suite(mode: RunMode) -> String {
    let t0 = Instant::now();
    let t_steps = match mode {
        RunMode::Smoke => 60,
        RunMode::Full => 120,
    };

    let gens = build_coxeter_generators();
    let hyp_b2 = build_coxeter_ball_b2(&gens);
    let flat_d4 = build_flat_d4_torus_512(&gens.roots, &gens.opp);

    let canonical = DynamicsParams::canonical();

    // Primary run: supercritical unengineered soup on hyperbolic {3,4,3,4} open-sink
    let primary = simulate_lattice(
        "hyperbolic_3434_open_sink",
        &hyp_b2,
        canonical,
        BoundaryMode::OpenSink,
        ProductionLaw::CooperativeQuadratic,
        t_steps,
        true,
    );

    // Control 1: subcritical seed on {3,4,3,4} open-sink
    let mut sub_params = canonical;
    sub_params.m_mean = 0.08;
    let ctrl_subcritical = simulate_lattice(
        "control_1_subcritical_3434",
        &hyp_b2,
        sub_params,
        BoundaryMode::OpenSink,
        ProductionLaw::CooperativeQuadratic,
        t_steps,
        false,
    );

    // Control 2: flat 4D D_4 periodic torus (512 cells, identical z = 24 and local rule)
    let ctrl_flat_d4 = simulate_lattice(
        "control_2_flat_d4_torus",
        &flat_d4,
        canonical,
        BoundaryMode::ReflectingBox,
        ProductionLaw::CooperativeQuadratic,
        t_steps,
        true,
    );

    // Control 3: closed-box {3,4,3,4} with reflecting outer shell (sink off)
    let ctrl_closed_box = simulate_lattice(
        "control_3_closed_box_3434",
        &hyp_b2,
        canonical,
        BoundaryMode::ReflectingBox,
        ProductionLaw::CooperativeQuadratic,
        t_steps,
        false,
    );

    // Control 4: non-cooperative linear k = 1 rule on {3,4,3,4} open-sink
    let ctrl_linear = simulate_lattice(
        "control_4_linear_k1_3434",
        &hyp_b2,
        canonical,
        BoundaryMode::OpenSink,
        ProductionLaw::LinearControl,
        t_steps,
        false,
    );

    // Amplitude sweep across subcritical and supercritical regimes on {3,4,3,4} open-sink
    let sweep_means: &[f64] = match mode {
        RunMode::Smoke => &[0.08, 0.14, 0.22, 0.26],
        RunMode::Full => &[0.06, 0.10, 0.14, 0.18, 0.22, 0.26, 0.30],
    };
    let mut sweep_rows = Vec::with_capacity(sweep_means.len());
    for &mm in sweep_means {
        let mut p = canonical;
        p.m_mean = mm;
        let run = simulate_lattice(
            "sweep",
            &hyp_b2,
            p,
            BoundaryMode::OpenSink,
            ProductionLaw::CooperativeQuadratic,
            t_steps,
            false,
        );
        sweep_rows.push(SweepRow {
            m_mean: mm,
            nucleated: run.final_droplet_size >= 2 && run.final_margin_nats > 0.0,
            first_nucleation_t: run.first_nucleation_t,
            final_droplet_size: run.final_droplet_size,
            final_max_m: run.final_max_m,
            final_margin_nats: run.final_margin_nats,
            final_petz_root_fidelity_linear: run.final_petz_root_fidelity_linear,
        });
    }

    let map_check = run_analytical_0d_map_check(t_steps);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let outer_shell_fraction = (hyp_b2.shell_counts[2] as f64) / (hyp_b2.num_cells as f64);
    let hyp_shells_json = format!(
        "[{}, {}, {}]",
        hyp_b2.shell_counts[0], hyp_b2.shell_counts[1], hyp_b2.shell_counts[2]
    );
    let d4_shells_json = format!(
        "[{}]",
        flat_d4
            .shell_counts
            .iter()
            .map(|c| c.to_string())
            .collect::<Vec<_>>()
            .join(", ")
    );
    let sweep_json = sweep_rows
        .iter()
        .map(|row| {
            format!(
                "    {{\"m_mean\":{},\"nucleated\":{},\"first_nucleation_t\":{},\"final_droplet_size\":{},\"final_max_m\":{},\"final_margin_nats\":{},\"final_petz_root_fidelity_linear\":{}}}",
                fmt_f64(row.m_mean),
                row.nucleated,
                fmt_opt_usize(row.first_nucleation_t),
                row.final_droplet_size,
                fmt_f64(row.final_max_m),
                fmt_f64(row.final_margin_nats),
                fmt_f64(row.final_petz_root_fidelity_linear),
            )
        })
        .collect::<Vec<_>>()
        .join(",\n");

    let controls_json = [
        format_run_json(&ctrl_subcritical),
        format_run_json(&ctrl_flat_d4),
        format_run_json(&ctrl_closed_box),
        format_run_json(&ctrl_linear),
    ]
    .join(",\n");

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsed_ms\": {},\n  \"epistemic_tier_ledger\": {{\n    \"tier_a_proven\": \"Lean 4.35.0 Vibe.SpontaneousBoundaryNucleation3434 certifies bare-U linear dilution obstruction, exact rational cooperative threshold and absorbing basin, hyperbolic 17/18 radial cooling vs flat D_4 / closed-box overheating meltdown, and emergent SSA laminar Markov blanket with QualiaIndependence AxiomE boundary.\",\n    \"tier_b_computed\": \"Deterministic zero-PRNG pure-Rust simulation on exact O^+(4,1,Z[sqrt(2)]) {{3,4,3,4}} ball B_2 (481 cells, z=24) vs matched flat 4D D_4 torus (512 cells, z=24) and four negative controls across T={} beats.\",\n    \"tier_c_boundary\": \"Structural self-maintenance, autonomous cuts, and Markov blankets are strictly third-person dynamical structures and do not entail subjective phenomenal consciousness without adjoining the calibrated psychophysical bridge AxiomE.\"\n  }},\n  \"geometry\": {{\n    \"hyperbolic_3434_num_cells\": {},\n    \"hyperbolic_3434_coordination\": 24,\n    \"hyperbolic_3434_shell_counts\": {},\n    \"hyperbolic_3434_outer_shell_cells\": {},\n    \"hyperbolic_3434_outer_shell_fraction\": {},\n    \"hyperbolic_3434_exceeds_17_over_18\": {},\n    \"hyperbolic_3434_boundary_ports\": {},\n    \"hyperbolic_3434_inconsistent_steps\": {},\n    \"flat_d4_torus_num_cells\": {},\n    \"flat_d4_torus_coordination\": 24,\n    \"flat_d4_torus_shell_counts\": {},\n    \"flat_d4_torus_boundary_ports\": {}\n  }},\n  \"parameters\": {{\n    \"kappa\": {},\n    \"kappa_linear\": {},\n    \"gamma\": {},\n    \"sigma\": {},\n    \"dt\": {},\n    \"d_m\": {},\n    \"d_w\": {},\n    \"droplet_threshold\": {},\n    \"supercritical_m_mean\": {},\n    \"subcritical_m_mean\": {},\n    \"soup_amp\": {}\n  }},\n  \"analytical_0d_map\": {{\n    \"subcritical_m0\": {},\n    \"subcritical_m_t_end\": {},\n    \"supercritical_m0\": {},\n    \"supercritical_m1\": {},\n    \"supercritical_m_t_end\": {},\n    \"supercritical_w_t_end\": {},\n    \"closed_box_m_t_end\": {},\n    \"closed_box_w_t_end\": {}\n  }},\n  \"primary_hyperbolic_3434\":\n{},\n  \"negative_controls\": [\n{}\n  ],\n  \"amplitude_sweep\": [\n{}\n  ]\n}}\n",
        mode.as_str(),
        fmt_f64(elapsed_ms),
        t_steps,
        hyp_b2.num_cells,
        hyp_shells_json,
        hyp_b2.shell_counts[2],
        fmt_f64(outer_shell_fraction),
        outer_shell_fraction > (17.0 / 18.0),
        hyp_b2.num_boundary_ports,
        hyp_b2.inconsistent_steps,
        flat_d4.num_cells,
        d4_shells_json,
        flat_d4.num_boundary_ports,
        fmt_f64(canonical.kappa),
        fmt_f64(canonical.kappa_linear),
        fmt_f64(canonical.gamma),
        fmt_f64(canonical.sigma),
        fmt_f64(canonical.dt),
        fmt_f64(canonical.d_m),
        fmt_f64(canonical.d_w),
        fmt_f64(canonical.droplet_threshold),
        fmt_f64(canonical.m_mean),
        fmt_f64(sub_params.m_mean),
        fmt_f64(canonical.soup_amp),
        fmt_f64(map_check.subcritical_m0),
        fmt_f64(map_check.subcritical_m_t120),
        fmt_f64(map_check.supercritical_m0),
        fmt_f64(map_check.supercritical_m1),
        fmt_f64(map_check.supercritical_m_t120),
        fmt_f64(map_check.supercritical_w_t120),
        fmt_f64(map_check.closed_box_m_t120),
        fmt_f64(map_check.closed_box_w_t120),
        format_run_json(&primary),
        controls_json,
        sweep_json,
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cfg = match parse_args_from(&args) {
        Ok(c) => c,
        Err(msg) => {
            eprintln!("{msg}");
            process::exit(2);
        }
    };

    let json = execute_suite(cfg.mode);
    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    fs::write(&cfg.out_path, &json).expect("write results JSON");
    println!(
        "spontaneous-boundary-nucleation-rust ({}) wrote {} ({} bytes)",
        cfg.mode.as_str(),
        cfg.out_path,
        json.len()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_geometry_3434_and_flat_d4_exact() {
        let gens = build_coxeter_generators();
        let hyp = build_coxeter_ball_b2(&gens);
        assert_eq!(hyp.num_cells, 481);
        assert_eq!(hyp.shell_counts, vec![1, 24, 456]);
        assert_eq!(hyp.inconsistent_steps, 0);
        let frac = (hyp.shell_counts[2] as f64) / (hyp.num_cells as f64);
        assert!(frac > 17.0 / 18.0);

        let d4 = build_flat_d4_torus_512(&gens.roots, &gens.opp);
        assert_eq!(d4.num_cells, 512);
        assert_eq!(d4.num_boundary_ports, 0);
        assert_eq!(d4.inconsistent_steps, 0);
        for v in 0..512 {
            for s in 0..24 {
                assert!(d4.neighbors[v][s] >= 0);
            }
        }
    }

    #[test]
    fn test_spontaneous_nucleation_and_four_controls() {
        let gens = build_coxeter_generators();
        let hyp = build_coxeter_ball_b2(&gens);
        let d4 = build_flat_d4_torus_512(&gens.roots, &gens.opp);
        let params = DynamicsParams::canonical();

        let primary = simulate_lattice(
            "primary",
            &hyp,
            params,
            BoundaryMode::OpenSink,
            ProductionLaw::CooperativeQuadratic,
            120,
            true,
        );
        assert!(
            primary.initial_margin_nats < 0.0,
            "initial margin must be negative: {}",
            primary.initial_margin_nats
        );
        assert!(
            primary.final_margin_nats > 0.0,
            "final margin must be positive: {}",
            primary.final_margin_nats
        );
        assert!(primary.first_nucleation_t.is_some());
        assert!(primary.first_positive_margin_t.is_some());
        assert!(primary.sustained_positive_margin_after_t_nuc);
        assert_eq!(primary.final_droplet_size, 25);
        assert_eq!(primary.final_membrane_size, 456);
        assert_eq!(primary.total_ssa_violations, 0);
        assert_eq!(primary.total_laminar_crossings, 0);
        assert!(primary.final_petz_root_fidelity_linear > 0.99);

        // Control 1: subcritical dissolves
        let mut sub_p = params;
        sub_p.m_mean = 0.08;
        let c1 = simulate_lattice(
            "c1",
            &hyp,
            sub_p,
            BoundaryMode::OpenSink,
            ProductionLaw::CooperativeQuadratic,
            120,
            false,
        );
        assert_eq!(c1.final_droplet_size, 0);
        assert!(c1.final_max_m < 1e-4, "c1 final_max_m={}", c1.final_max_m);
        assert!(c1.final_margin_nats < 0.0);

        // Control 2: flat D_4 torus overheats and melts
        let c2 = simulate_lattice(
            "c2",
            &d4,
            params,
            BoundaryMode::ReflectingBox,
            ProductionLaw::CooperativeQuadratic,
            120,
            false,
        );
        assert_eq!(c2.final_droplet_size, 0);
        assert!(c2.peak_mean_w_core > 0.50, "c2 peak_w={}", c2.peak_mean_w_core);
        assert!(c2.final_max_m < 1e-2, "c2 final_max_m={}", c2.final_max_m);
        assert!(c2.final_margin_nats < 0.0);

        // Control 3: closed-box {3,4,3,4} overheats and melts
        let c3 = simulate_lattice(
            "c3",
            &hyp,
            params,
            BoundaryMode::ReflectingBox,
            ProductionLaw::CooperativeQuadratic,
            120,
            false,
        );
        assert_eq!(c3.final_droplet_size, 0);
        assert!(c3.peak_mean_w_core > 0.50, "c3 peak_w={}", c3.peak_mean_w_core);
        assert!(c3.final_max_m < 1e-2, "c3 final_max_m={}", c3.final_max_m);
        assert!(c3.final_margin_nats < 0.0);

        // Control 4: linear k = 1 rule dissolves everywhere
        let c4 = simulate_lattice(
            "c4",
            &hyp,
            params,
            BoundaryMode::OpenSink,
            ProductionLaw::LinearControl,
            120,
            false,
        );
        assert_eq!(c4.final_droplet_size, 0);
        assert!(c4.final_max_m < 1e-4, "c4 final_max_m={}", c4.final_max_m);
        assert!(c4.final_margin_nats < 0.0);
    }

    #[test]
    fn test_analytical_0d_map_matches_lean() {
        let chk = run_analytical_0d_map_check(120);
        assert!(chk.subcritical_m_t120 < 1e-3);
        assert!(chk.supercritical_m1 > 0.50);
        assert!(chk.supercritical_m_t120 >= 0.50);
        assert!(chk.supercritical_w_t120 <= 0.25);
        assert!(chk.closed_box_w_t120 > 0.50);
        assert!(chk.closed_box_m_t120 < 0.05);
    }
}
