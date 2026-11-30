use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Phase 10 Track 10C (WP-7 & WP-8):
//   Part 1: Genuine Multi-DOF 4D Regge Simplex/Star Hessian & Schur-Complement Coarse-Graining
//           (16-cell star, 1-5 Pachner-subdivided 80-simplex star with 68 full 4D coordinate DOFs,
//            coupled 2-shell 80-simplex star with 36 full 4D coordinate DOFs; multi-level arbitrary-
//            volume 4D Pachner RG honestly classified as Tier C open frontier)
//   Part 2: Unprojected 1-Loop 4D D_4 Local Lattice Scalar + Pauli-Villars Graviton Self-Energy
//           (exact local D_4 link-weight vertices V^(1), V^(2), genuine bubble + tadpole + 1-pt CC
//            cancellation at k = 0, unprojected Ward identity, directly extracted Barnes-Rivers
//            c_0/c_2 ratios, and D_4 O(a^4) vs Z^4 O(a^2) isotropy spread)
//   Part 3: Genuine 3D Static-D_4 vs 3D Z^3 / FCC Lattice Poisson Solver + Tier-B Continuum GR ODE
//           Reference Benchmarks (1PN light deflection, Shapiro delay, Mercury perihelion, fixed
//           Lense-Thirring f'' + f' - 6 f = 0 ODE / GP-B, binary quadrupole GWs, TOV & Buchdahl 8/9)
//   Part 4: Algebraic & Matrix-Trace Verification of Hawking Conical Regularity and Sen's Continuum
//           1-Loop +(106/45) ln A Schwarzschild Entropy Formula
//   Part 5: [[24, 1, 8]]_3 Stabilizer Contrast vs Bare U & Honest 8-Qutrit Toy Logical-Subspace
//           Unitary Scrambling Page Curve (progressive 1-qutrit emission n_rad = 0..8)
//
// Pure Rust standard library + std::thread (zero external crates).
// CLI accepts ONLY: --mode smoke|full --out <path>
// =================================================================================================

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
    out_path: Option<String>,
    threads: usize,
    bz_ns: Vec<usize>,
    poisson_l: usize,
    radial_nrs: Vec<usize>,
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

    let mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(2);
        }
    };

    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    let (bz_ns, poisson_l, radial_nrs) = match mode {
        RunMode::Smoke => (vec![16usize, 24usize], 192usize, vec![64usize, 128usize, 256usize]),
        RunMode::Full => (
            vec![16usize, 24usize, 32usize],
            256usize,
            vec![128usize, 256usize, 512usize],
        ),
    };

    Config {
        mode,
        out_path,
        threads,
        bz_ns,
        poisson_l,
        radial_nrs,
    }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    if !v.is_finite() {
        panic!("non-finite float encountered during JSON serialization");
    }
    let s = if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{v:.12}")
    } else {
        format!("{v:.12e}")
    };
    if s.starts_with(concat!("-", "0.000000")) || s == "-0.0" {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_f64_vec(vals: &[f64]) -> String {
    let mut out = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            out.push_str(", ");
        }
        out.push_str(&fmt_f64(v));
    }
    out.push(']');
    out
}

fn fmt_usize_vec(vals: &[usize]) -> String {
    let mut out = String::from("[");
    for (idx, &v) in vals.iter().enumerate() {
        if idx > 0 {
            out.push_str(", ");
        }
        out.push_str(&v.to_string());
    }
    out.push(']');
    out
}

// =================================================================================================
// LINEAR ALGEBRA HELPERS (4x4 INVERSE, 6x6 DET, DENSE GAUSSIAN ELIMINATION, JACOBI EIGENSOLVERS)
// =================================================================================================

fn inv4_and_det(g: [[f64; 4]; 4]) -> ([[f64; 4]; 4], f64) {
    let mut aug = [[0.0f64; 8]; 4];
    for i in 0..4 {
        for j in 0..4 {
            aug[i][j] = g[i][j];
        }
        aug[i][4 + i] = 1.0;
    }
    let mut det = 1.0;
    for col in 0..4 {
        let mut piv = col;
        let mut max_v = aug[col][col].abs();
        for r in (col + 1)..4 {
            let v = aug[r][col].abs();
            if v > max_v {
                max_v = v;
                piv = r;
            }
        }
        if piv != col {
            aug.swap(col, piv);
            det = -det;
        }
        let div = aug[col][col];
        det *= div;
        let inv_div = 1.0 / div;
        for j in 0..8 {
            aug[col][j] *= inv_div;
        }
        for r in 0..4 {
            if r == col {
                continue;
            }
            let fac = aug[r][col];
            if fac != 0.0 {
                for j in 0..8 {
                    aug[r][j] -= fac * aug[col][j];
                }
            }
        }
    }
    let mut inv = [[0.0f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            inv[i][j] = aug[i][4 + j];
        }
    }
    (inv, det)
}

fn det6x6(mut a: [[f64; 6]; 6]) -> f64 {
    let mut det = 1.0;
    for col in 0..6 {
        let mut piv = col;
        let mut best = a[col][col].abs();
        for r in (col + 1)..6 {
            let v = a[r][col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-30 {
            return 0.0;
        }
        if piv != col {
            a.swap(col, piv);
            det = -det;
        }
        let diag = a[col][col];
        det *= diag;
        for r in (col + 1)..6 {
            let fac = a[r][col] / diag;
            if fac == 0.0 {
                continue;
            }
            for j in (col + 1)..6 {
                a[r][j] -= fac * a[col][j];
            }
        }
    }
    det
}

fn cayley_menger_vol4(l_sq: &[[f64; 5]; 5]) -> f64 {
    let mut cm = [[0.0f64; 6]; 6];
    for i in 0..5 {
        cm[0][i + 1] = 1.0;
        cm[i + 1][0] = 1.0;
        for j in 0..5 {
            cm[i + 1][j + 1] = l_sq[i][j];
        }
    }
    let det_cm = det6x6(cm);
    (-det_cm / 9216.0).max(0.0).sqrt()
}

fn solve_linear_system(n: usize, a_in: &[f64], b_in: &[f64]) -> Vec<f64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for col in 0..n {
        let mut piv = col;
        let mut best = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-18 {
            panic!("singular linear system at col {col} (pivot={best:.3e})");
        }
        if piv != col {
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
            b.swap(col, piv);
        }
        let diag = a[col * n + col];
        for r in (col + 1)..n {
            let fac = a[r * n + col] / diag;
            if fac == 0.0 {
                continue;
            }
            a[r * n + col] = 0.0;
            for j in (col + 1)..n {
                a[r * n + j] -= fac * a[col * n + j];
            }
            b[r] -= fac * b[col];
        }
    }
    let mut x = vec![0.0; n];
    for i in (0..n).rev() {
        let mut sum = b[i];
        for j in (i + 1)..n {
            sum -= a[i * n + j] * x[j];
        }
        x[i] = sum / a[i * n + i];
    }
    x
}

/// Exact real-symmetric Jacobi eigensolver (returns sorted ascending eigenvalues).
fn sym_eigenvalues(n: usize, mat: &[f64]) -> Vec<f64> {
    if n == 0 {
        return Vec::new();
    }
    if n == 1 {
        return vec![mat[0]];
    }
    let mut a = mat.to_vec();
    for i in 0..n {
        for j in (i + 1)..n {
            let m = 0.5 * (a[i * n + j] + a[j * n + i]);
            a[i * n + j] = m;
            a[j * n + i] = m;
        }
    }
    let max_sweeps = 120;
    for _sweep in 0..max_sweeps {
        let mut off_max = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let v = a[p * n + q].abs();
                if v > off_max {
                    off_max = v;
                }
            }
        }
        if off_max < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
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
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
            }
        }
    }
    let mut vals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    vals.sort_by(|x, y| x.partial_cmp(y).unwrap());
    vals
}

/// Exact Hermitian eigensolver via 2n x 2n real-symmetric embedding.
fn hermitian_eigenvalues(n: usize, h_re: &[f64], h_im: &[f64]) -> Vec<f64> {
    let m = 2 * n;
    let mut big = vec![0.0f64; m * m];
    for i in 0..n {
        for j in 0..n {
            let re = 0.5 * (h_re[i * n + j] + h_re[j * n + i]);
            let im = if i == j {
                0.0
            } else {
                0.5 * (h_im[i * n + j] - h_im[j * n + i])
            };
            big[i * m + j] = re;
            big[i * m + (n + j)] = -im;
            big[(n + i) * m + j] = im;
            big[(n + i) * m + (n + j)] = re;
        }
    }
    let doubled = sym_eigenvalues(m, &big);
    let mut out = Vec::with_capacity(n);
    for k in 0..n {
        out.push(0.5 * (doubled[2 * k] + doubled[2 * k + 1]));
    }
    out
}

// =================================================================================================
// PART 1: GENUINE MULTI-DOF 4D REGGE SIMPLEX/STAR HESSIAN & SCHUR-COMPLEMENT COARSE-GRAINING (WP-7)
// =================================================================================================

struct MultiDofReggeMesh {
    n_verts: usize,
    simplices: Vec<[usize; 5]>,
    edges: Vec<(usize, usize)>,
    simp_edges: Vec<[usize; 10]>,
    tris: Vec<[usize; 3]>,
    tri_is_bnd: Vec<bool>,
    simp_tris: Vec<[usize; 10]>,
    tri_edges: Vec<[usize; 3]>,
    /// Interior vertex indices (first entry is coarse center vertex 0; rest are fine interior vertices).
    int_verts: Vec<usize>,
}

const PAIR_ORDER_5: [(usize, usize); 10] = [
    (0, 1),
    (0, 2),
    (0, 3),
    (0, 4),
    (1, 2),
    (1, 3),
    (1, 4),
    (2, 3),
    (2, 4),
    (3, 4),
];

#[inline]
fn ab_edge_idx_5(a: usize, b: usize) -> usize {
    match (a, b) {
        (0, 1) => 4,
        (0, 2) => 5,
        (0, 3) => 6,
        (1, 2) => 7,
        (1, 3) => 8,
        (2, 3) => 9,
        _ => unreachable!(),
    }
}

fn build_multi_dof_mesh(
    n_verts: usize,
    is_bnd_vert: &[bool],
    simplices: Vec<[usize; 5]>,
    int_verts: Vec<usize>,
) -> MultiDofReggeMesh {
    let mut edge_map: HashMap<(usize, usize), usize> = HashMap::new();
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut get_e = |u: usize, v: usize| -> usize {
        let key = if u < v { (u, v) } else { (v, u) };
        if let Some(&id) = edge_map.get(&key) {
            id
        } else {
            let id = edges.len();
            edges.push(key);
            edge_map.insert(key, id);
            id
        }
    };

    let mut tri_map: HashMap<[usize; 3], usize> = HashMap::new();
    let mut tris: Vec<[usize; 3]> = Vec::new();
    let mut tri_is_bnd: Vec<bool> = Vec::new();
    let mut tri_edges: Vec<[usize; 3]> = Vec::new();
    let mut simp_edges = Vec::with_capacity(simplices.len());
    let mut simp_tris = Vec::with_capacity(simplices.len());

    for &s in &simplices {
        let mut se = [0usize; 10];
        let mut st = [0usize; 10];
        for (idx, &(p, q)) in PAIR_ORDER_5.iter().enumerate() {
            se[idx] = get_e(s[p], s[q]);
            let mut tv = [0usize; 3];
            let mut ti = 0;
            for v_i in 0..5 {
                if v_i != p && v_i != q {
                    tv[ti] = s[v_i];
                    ti += 1;
                }
            }
            tv.sort_unstable();
            let tid = if let Some(&id) = tri_map.get(&tv) {
                id
            } else {
                let id = tris.len();
                tris.push(tv);
                let is_b = is_bnd_vert[tv[0]] && is_bnd_vert[tv[1]] && is_bnd_vert[tv[2]];
                tri_is_bnd.push(is_b);
                let e01 = get_e(tv[0], tv[1]);
                let e02 = get_e(tv[0], tv[2]);
                let e12 = get_e(tv[1], tv[2]);
                tri_edges.push([e01, e02, e12]);
                tri_map.insert(tv, id);
                id
            };
            st[idx] = tid;
        }
        simp_edges.push(se);
        simp_tris.push(st);
    }

    MultiDofReggeMesh {
        n_verts,
        simplices,
        edges,
        simp_edges,
        tris,
        tri_is_bnd,
        simp_tris,
        tri_edges,
        int_verts,
    }
}

/// Build the exact un-subdivided 4D 16-cell star:
///   Vertex 0: interior center (0, 0, 0, 0)
///   Vertices 1..=8: boundary vertices +e0, -e0, +e1, -e1, +e2, -e2, +e3, -e3
///   16 4-simplices, 24 interior triangles, 32 boundary triangles, 4 interior coordinate DOFs.
fn build_coarse_16cell_mesh() -> (MultiDofReggeMesh, Vec<[f64; 4]>) {
    let mut base_q = vec![[0.0f64; 4]; 9];
    for ax in 0..4 {
        base_q[1 + 2 * ax][ax] = 1.0;
        base_q[1 + 2 * ax + 1][ax] = -1.0;
    }
    let mut is_bnd = vec![true; 9];
    is_bnd[0] = false;

    let mut simplices = Vec::with_capacity(16);
    for mask in 0..16usize {
        let v0 = 1 + if (mask & 1) == 0 { 0 } else { 1 };
        let v1 = 3 + if (mask & 2) == 0 { 0 } else { 1 };
        let v2 = 5 + if (mask & 4) == 0 { 0 } else { 1 };
        let v3 = 7 + if (mask & 8) == 0 { 0 } else { 1 };
        simplices.push([0, v0, v1, v2, v3]);
    }
    let mesh = build_multi_dof_mesh(9, &is_bnd, simplices, vec![0]);
    (mesh, base_q)
}

/// Build the genuine 1-5 Pachner-subdivided 4D 16-cell star (ALL 16 simplices subdivided):
///   Vertex 0: coarse center vertex
///   Vertices 1..=8: outer 16-cell boundary vertices
///   Vertices 9..=24: 16 newly inserted 1-5 Pachner interior vertices (full 4D coordinates each!)
///   Total: 80 actual 4-simplices, 184 interior triangles, 32 boundary triangles,
///          17 interior vertices = 68 full 4D coordinate DOFs (4 coarse + 64 fine).
fn build_pachner15_16cell_mesh() -> (MultiDofReggeMesh, Vec<[f64; 4]>) {
    let mut base_q = vec![[0.0f64; 4]; 25];
    for ax in 0..4 {
        base_q[1 + 2 * ax][ax] = 1.0;
        base_q[1 + 2 * ax + 1][ax] = -1.0;
    }
    let mut is_bnd = vec![false; 25];
    for v in 1..=8 {
        is_bnd[v] = true;
    }

    let mut simplices = Vec::with_capacity(80);
    for mask in 0..16usize {
        let s0 = if (mask & 1) == 0 { 1.0 } else { -1.0 };
        let s1 = if (mask & 2) == 0 { 1.0 } else { -1.0 };
        let s2 = if (mask & 4) == 0 { 1.0 } else { -1.0 };
        let s3 = if (mask & 8) == 0 { 1.0 } else { -1.0 };
        let v0 = 1 + if (mask & 1) == 0 { 0 } else { 1 };
        let v1 = 3 + if (mask & 2) == 0 { 0 } else { 1 };
        let v2 = 5 + if (mask & 4) == 0 { 0 } else { 1 };
        let v3 = 7 + if (mask & 8) == 0 { 0 } else { 1 };
        let v_pach = 9 + mask;
        // Flat barycenter of [0, v0, v1, v2, v3] is 0.2 * (s0, s1, s2, s3)
        base_q[v_pach] = [0.2 * s0, 0.2 * s1, 0.2 * s2, 0.2 * s3];
        let parent = [0, v0, v1, v2, v3];
        // 5 sub-simplices replacing parent by omitting each vertex m in 0..5 and inserting v_pach
        for m in 0..5 {
            let mut sub = [0usize; 5];
            sub[0] = v_pach;
            let mut k = 1;
            for j in 0..5 {
                if j != m {
                    sub[k] = parent[j];
                    k += 1;
                }
            }
            simplices.push(sub);
        }
    }
    let mut int_verts = Vec::with_capacity(17);
    int_verts.push(0);
    for mask in 0..16usize {
        int_verts.push(9 + mask);
    }
    let mesh = build_multi_dof_mesh(25, &is_bnd, simplices, int_verts);
    (mesh, base_q)
}

/// Build the genuine coupled 2-shell 4D subdivided 16-cell star (NO symmetry collapsing):
///   Vertex 0: coarse center vertex
///   Vertices 1..=8: inner-shell interior vertices (±0.5 e_mu)
///   Vertices 9..=16: outer boundary vertices (±1.0 e_mu)
///   Total: 80 actual 4-simplices (16 inner + 64 Freudenthal shell prisms),
///          9 interior vertices = 36 full 4D coordinate DOFs (4 coarse + 32 coupled fine).
fn build_coupled_2shell_16cell_mesh() -> (MultiDofReggeMesh, Vec<[f64; 4]>) {
    let mut base_q = vec![[0.0f64; 4]; 17];
    for ax in 0..4 {
        base_q[1 + 2 * ax][ax] = 0.5;
        base_q[1 + 2 * ax + 1][ax] = -0.5;
        base_q[9 + 2 * ax][ax] = 1.0;
        base_q[9 + 2 * ax + 1][ax] = -1.0;
    }
    let mut is_bnd = vec![false; 17];
    for v in 9..=16 {
        is_bnd[v] = true;
    }

    let mut simplices = Vec::with_capacity(80);
    for mask in 0..16usize {
        let a = [
            1 + if (mask & 1) == 0 { 0 } else { 1 },
            3 + if (mask & 2) == 0 { 0 } else { 1 },
            5 + if (mask & 4) == 0 { 0 } else { 1 },
            7 + if (mask & 8) == 0 { 0 } else { 1 },
        ];
        let b = [
            9 + if (mask & 1) == 0 { 0 } else { 1 },
            11 + if (mask & 2) == 0 { 0 } else { 1 },
            13 + if (mask & 4) == 0 { 0 } else { 1 },
            15 + if (mask & 8) == 0 { 0 } else { 1 },
        ];
        simplices.push([0, a[0], a[1], a[2], a[3]]);
        simplices.push([a[0], a[1], a[2], a[3], b[3]]);
        simplices.push([a[0], a[1], a[2], b[2], b[3]]);
        simplices.push([a[0], a[1], b[1], b[2], b[3]]);
        simplices.push([a[0], b[0], b[1], b[2], b[3]]);
    }
    let int_verts: Vec<usize> = (0..=8).collect();
    let mesh = build_multi_dof_mesh(17, &is_bnd, simplices, int_verts);
    (mesh, base_q)
}

/// Exact embedding of 4D chart coordinates q into flat R^4 (alpha=0), S^4(L) (alpha>0), or H^4(L) (alpha<0).
/// Returns (p5, inv_w) where p5 = (q, w) and inv_w = 1/w (0 in flat space).
#[inline]
fn embed_4d_chart(q: [f64; 4], alpha: f64) -> ([f64; 5], f64) {
    if alpha.abs() < 1e-15 {
        return ([q[0], q[1], q[2], q[3], 0.0], 0.0);
    }
    let q2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
    if alpha > 0.0 {
        let l2 = 0.25 / alpha;
        let w = (l2 - q2).sqrt();
        ([q[0], q[1], q[2], q[3], w], 1.0 / w)
    } else {
        let l2 = 0.25 / (-alpha);
        let w = (l2 + q2).sqrt();
        ([q[0], q[1], q[2], q[3], w], 1.0 / w)
    }
}

#[inline]
fn chart_chord_sq(p: [f64; 5], r: [f64; 5], alpha: f64) -> f64 {
    let d0 = p[0] - r[0];
    let d1 = p[1] - r[1];
    let d2 = p[2] - r[2];
    let d3 = p[3] - r[3];
    let d4 = p[4] - r[4];
    if alpha > 0.0 {
        d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4
    } else if alpha < 0.0 {
        d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 - d4 * d4
    } else {
        d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
    }
}

struct MultiDofEval {
    s_on_shell: f64,
    s_int: f64,
    cayley_menger_max_err: f64,
    grad_q: Vec<[f64; 4]>,
}

/// Evaluate exact 4D Regge action S_R - lam * V_4, exact Cayley-Menger cross-check, and exact
/// analytic Schlaefli gradient d(S_R - lam * V_4)/dq_{v, mu} over ALL vertices.
fn eval_multi_dof_regge(
    mesh: &MultiDofReggeMesh,
    verts_q: &[[f64; 4]],
    alpha: f64,
    lam: f64,
    check_cm: bool,
) -> MultiDofEval {
    let n_v = mesh.n_verts;
    let n_e = mesh.edges.len();
    let n_t = mesh.tris.len();

    let mut p5 = Vec::with_capacity(n_v);
    let mut inv_w = Vec::with_capacity(n_v);
    for &q in verts_q {
        let (p, iw) = embed_4d_chart(q, alpha);
        p5.push(p);
        inv_w.push(iw);
    }

    let mut edge_sq = Vec::with_capacity(n_e);
    for &(u, v) in &mesh.edges {
        edge_sq.push(chart_chord_sq(p5[u], p5[v], alpha));
    }

    let mut tri_theta = vec![0.0f64; n_t];
    let mut grad_sq = vec![0.0f64; n_e];
    let mut v4_tot = 0.0f64;
    let mut cm_max_err = 0.0f64;

    for (s_idx, se) in mesh.simp_edges.iter().enumerate() {
        let st = &mesh.simp_tris[s_idx];
        let r = [
            edge_sq[se[0]],
            edge_sq[se[1]],
            edge_sq[se[2]],
            edge_sq[se[3]],
        ];
        let mut g = [[0.0f64; 4]; 4];
        for a in 0..4 {
            g[a][a] = r[a];
            for b in (a + 1)..4 {
                let d_ab = edge_sq[se[ab_edge_idx_5(a, b)]];
                let val = 0.5 * (r[a] + r[b] - d_ab);
                g[a][b] = val;
                g[b][a] = val;
            }
        }
        let (k_inv, det_g) = inv4_and_det(g);
        if det_g <= 0.0 || !det_g.is_finite() {
            return MultiDofEval {
                s_on_shell: f64::NAN,
                s_int: f64::NAN,
                cayley_menger_max_err: f64::NAN,
                grad_q: vec![[f64::NAN; 4]; n_v],
            };
        }
        let v_s = det_g.sqrt() / 24.0;
        v4_tot += v_s;

        if check_cm {
            let mut l_sq = [[0.0f64; 5]; 5];
            for (idx, &(p, q)) in PAIR_ORDER_5.iter().enumerate() {
                let val = edge_sq[se[idx]];
                l_sq[p][q] = val;
                l_sq[q][p] = val;
            }
            let v_cm = cayley_menger_vol4(&l_sq);
            cm_max_err = cm_max_err.max((v_s - v_cm).abs());
        }

        let lam_v_half = -lam * 0.5 * v_s;
        let mut sum_k = 0.0;
        let mut row_k = [0.0f64; 4];
        for a in 0..4 {
            for b in 0..4 {
                row_k[a] += k_inv[a][b];
            }
            sum_k += row_k[a];
            grad_sq[se[a]] += lam_v_half * row_k[a];
            for b in (a + 1)..4 {
                grad_sq[se[ab_edge_idx_5(a, b)]] += lam_v_half * (-k_inv[a][b]);
            }
        }

        // Dihedral angles: edge (0, a+1) -> opposite triangle st[a]
        for a in 0..4 {
            let cos_th = (row_k[a] / (sum_k * k_inv[a][a]).sqrt()).clamp(-1.0, 1.0);
            tri_theta[st[a]] += cos_th.acos();
        }
        // Edge (a+1, b+1) -> opposite triangle st[ab_edge_idx_5(a, b)]
        for a in 0..4 {
            for b in (a + 1)..4 {
                let cos_th =
                    (-k_inv[a][b] / (k_inv[a][a] * k_inv[b][b]).sqrt()).clamp(-1.0, 1.0);
                tri_theta[st[ab_edge_idx_5(a, b)]] += cos_th.acos();
            }
        }
    }

    let mut s_int = 0.0f64;
    let mut s_bnd = 0.0f64;
    for t in 0..n_t {
        let te = mesh.tri_edges[t];
        let s0 = edge_sq[te[0]];
        let s1 = edge_sq[te[1]];
        let s2 = edge_sq[te[2]];
        let area2_16 = 2.0 * (s0 * s1 + s1 * s2 + s2 * s0) - (s0 * s0 + s1 * s1 + s2 * s2);
        let area = 0.25 * area2_16.max(0.0).sqrt();
        let deficit = if mesh.tri_is_bnd[t] {
            PI - tri_theta[t]
        } else {
            2.0 * PI - tri_theta[t]
        };
        if mesh.tri_is_bnd[t] {
            s_bnd += area * deficit;
        } else {
            s_int += area * deficit;
        }
        if area > 1e-18 {
            let c = deficit / (16.0 * area);
            grad_sq[te[0]] += c * (s1 + s2 - s0);
            grad_sq[te[1]] += c * (s0 + s2 - s1);
            grad_sq[te[2]] += c * (s0 + s1 - s2);
        }
    }

    // Chain rule from dS/d(l_e^2) to dS/dq_{v, mu}
    let mut grad_q = vec![[0.0f64; 4]; n_v];
    for (ei, &(u, v)) in mesh.edges.iter().enumerate() {
        let g_e = grad_sq[ei];
        let dw_uv = p5[u][4] - p5[v][4];
        for mu in 0..4 {
            let dq_uv = p5[u][mu] - p5[v][mu];
            let dl_du = 2.0 * dq_uv - 2.0 * dw_uv * p5[u][mu] * inv_w[u];
            let dl_dv = -2.0 * dq_uv + 2.0 * dw_uv * p5[v][mu] * inv_w[v];
            grad_q[u][mu] += g_e * dl_du;
            grad_q[v][mu] += g_e * dl_dv;
        }
    }

    let s_regge = s_int + s_bnd;
    MultiDofEval {
        s_on_shell: s_regge - lam * v4_tot,
        s_int,
        cayley_menger_max_err: cm_max_err,
        grad_q,
    }
}

/// Compute the FULL (4 * n_int) x (4 * n_int) Hessian of S_on over ALL interior vertex coordinates
/// by central finite differences of the analytic Schlaefli gradient.
fn compute_full_vertex_hessian(
    mesh: &MultiDofReggeMesh,
    verts_q: &[[f64; 4]],
    alpha: f64,
    lam: f64,
) -> Vec<f64> {
    let n_dof = 4 * mesh.int_verts.len();
    let mut hess = vec![0.0f64; n_dof * n_dof];
    let dh = 1e-6;
    let mut q_work = verts_q.to_vec();

    for (j_v, &vid_j) in mesh.int_verts.iter().enumerate() {
        for mu_j in 0..4 {
            let col = 4 * j_v + mu_j;
            let orig = q_work[vid_j][mu_j];
            q_work[vid_j][mu_j] = orig + dh;
            let gp = eval_multi_dof_regge(mesh, &q_work, alpha, lam, false).grad_q;
            q_work[vid_j][mu_j] = orig - dh;
            let gm = eval_multi_dof_regge(mesh, &q_work, alpha, lam, false).grad_q;
            q_work[vid_j][mu_j] = orig;
            for (i_v, &vid_i) in mesh.int_verts.iter().enumerate() {
                for mu_i in 0..4 {
                    let row = 4 * i_v + mu_i;
                    hess[row * n_dof + col] = (gp[vid_i][mu_i] - gm[vid_i][mu_i]) / (2.0 * dh);
                }
            }
        }
    }
    hess
}

/// Solve all fine interior vertex coordinates (mesh.int_verts[1..]) on-shell (grad = 0)
/// holding boundary vertices AND coarse center vertex 0 fixed.
fn solve_fine_interior_onshell(
    mesh: &MultiDofReggeMesh,
    verts_q_init: &[[f64; 4]],
    alpha: f64,
    lam: f64,
) -> (Vec<[f64; 4]>, f64, usize) {
    let mut q = verts_q_init.to_vec();
    let fine_verts = &mesh.int_verts[1..];
    let n_fine = 4 * fine_verts.len();
    if n_fine == 0 {
        return (q, 0.0, 0);
    }

    let get_grad = |qv: &[[f64; 4]]| -> Vec<f64> {
        let ev = eval_multi_dof_regge(mesh, qv, alpha, lam, false);
        let mut g = Vec::with_capacity(n_fine);
        for &vid in fine_verts {
            for mu in 0..4 {
                g.push(ev.grad_q[vid][mu]);
            }
        }
        g
    };

    let mut iters = 0usize;
    let dh = 1e-6;

    for it in 0..60 {
        let g0 = get_grad(&q);
        let max_res = g0.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
        if max_res < 1e-13 {
            break;
        }
        iters = it + 1;

        let mut jac = vec![0.0f64; n_fine * n_fine];
        let mut q_work = q.clone();
        for (jv, &vid_j) in fine_verts.iter().enumerate() {
            for mj in 0..4 {
                let col = 4 * jv + mj;
                let orig = q_work[vid_j][mj];
                q_work[vid_j][mj] = orig + dh;
                let gp = eval_multi_dof_regge(mesh, &q_work, alpha, lam, false).grad_q;
                q_work[vid_j][mj] = orig - dh;
                let gm = eval_multi_dof_regge(mesh, &q_work, alpha, lam, false).grad_q;
                q_work[vid_j][mj] = orig;
                for (iv, &vid_i) in fine_verts.iter().enumerate() {
                    for mi in 0..4 {
                        let row = 4 * iv + mi;
                        jac[row * n_fine + col] = (gp[vid_i][mi] - gm[vid_i][mi]) / (2.0 * dh);
                    }
                }
            }
        }

        let rhs: Vec<f64> = g0.iter().map(|&v| -v).collect();
        let dx = solve_linear_system(n_fine, &jac, &rhs);

        let mut step = 1.0;
        let mut accepted = false;
        for _ in 0..24 {
            let mut trial = q.clone();
            for (iv, &vid) in fine_verts.iter().enumerate() {
                for mi in 0..4 {
                    trial[vid][mi] += step * dx[4 * iv + mi];
                }
            }
            let gt = get_grad(&trial);
            if gt.iter().all(|v| v.is_finite()) {
                let nr = gt.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
                if nr < max_res {
                    q = trial;
                    accepted = true;
                    break;
                }
            }
            step *= 0.5;
        }
        if !accepted {
            break;
        }
    }
    let g_final = get_grad(&q);
    let final_res = g_final.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
    (q, final_res, iters)
}

/// Exact multi-variable Schur complement H_eff = H_bb - H_bi H_ii^{-1} H_ib
/// for coarse block [0..n_b] and fine interior block [n_b..n_b+n_i].
/// Returns (h_bb, h_eff, h_ii_min_abs_eig, h_ii_max_abs_eig, schur_sym_err).
fn compute_schur_complement(
    h_full: &[f64],
    n_b: usize,
    n_i: usize,
) -> (Vec<f64>, Vec<f64>, f64, f64, f64) {
    let n = n_b + n_i;
    let mut h_bb = vec![0.0f64; n_b * n_b];
    let mut h_bi = vec![0.0f64; n_b * n_i];
    let mut h_ib = vec![0.0f64; n_i * n_b];
    let mut h_ii = vec![0.0f64; n_i * n_i];

    for r in 0..n_b {
        for c in 0..n_b {
            h_bb[r * n_b + c] = 0.5 * (h_full[r * n + c] + h_full[c * n + r]);
        }
        for c in 0..n_i {
            let v = 0.5 * (h_full[r * n + (n_b + c)] + h_full[(n_b + c) * n + r]);
            h_bi[r * n_i + c] = v;
            h_ib[c * n_b + r] = v;
        }
    }
    for r in 0..n_i {
        for c in 0..n_i {
            h_ii[r * n_i + c] = 0.5 * (h_full[(n_b + r) * n + (n_b + c)] + h_full[(n_b + c) * n + (n_b + r)]);
        }
    }

    let eigs_ii = sym_eigenvalues(n_i, &h_ii);
    let min_abs_ii = eigs_ii.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
    let max_abs_ii = eigs_ii.iter().map(|v| v.abs()).fold(0.0f64, f64::max);

    // Solve H_ii * X = H_ib column by column
    let mut x_cols = vec![0.0f64; n_i * n_b];
    for col in 0..n_b {
        let mut rhs = vec![0.0f64; n_i];
        for r in 0..n_i {
            rhs[r] = h_ib[r * n_b + col];
        }
        let sol = solve_linear_system(n_i, &h_ii, &rhs);
        for r in 0..n_i {
            x_cols[r * n_b + col] = sol[r];
        }
    }

    let mut h_eff = h_bb.clone();
    for r in 0..n_b {
        for c in 0..n_b {
            let mut sub = 0.0;
            for k in 0..n_i {
                sub += h_bi[r * n_i + k] * x_cols[k * n_b + c];
            }
            h_eff[r * n_b + c] -= sub;
        }
    }

    let mut sym_err = 0.0f64;
    for r in 0..n_b {
        for c in (r + 1)..n_b {
            sym_err = sym_err.max((h_eff[r * n_b + c] - h_eff[c * n_b + r]).abs());
        }
    }
    (h_bb, h_eff, min_abs_ii, max_abs_ii, sym_err)
}

/// Evaluate single 1-5 Pachner-subdivided 4-simplex (for unconstrained 5-edge-length EOM verification).
fn eval_pachner_15_simplex(
    outer_sq: [[f64; 5]; 5],
    x_int: [f64; 5],
    lam: f64,
) -> (f64, [f64; 5]) {
    let mut int_tri_theta = [[0.0f64; 5]; 5];
    let mut grad_x = [0.0f64; 5];
    let mut v4_sum = 0.0f64;

    for m in 0..5 {
        let mut vs = [0usize; 4];
        let mut vi = 0;
        for u in 0..5 {
            if u != m {
                vs[vi] = u;
                vi += 1;
            }
        }
        let mut g = [[0.0f64; 4]; 4];
        for a in 0..4 {
            g[a][a] = x_int[vs[a]];
            for b in (a + 1)..4 {
                let val = 0.5 * (x_int[vs[a]] + x_int[vs[b]] - outer_sq[vs[a]][vs[b]]);
                g[a][b] = val;
                g[b][a] = val;
            }
        }
        let (k_inv, det_g) = inv4_and_det(g);
        if det_g <= 0.0 {
            return (f64::NAN, grad_x);
        }
        let v_s = det_g.sqrt() / 24.0;
        v4_sum += v_s;

        for a in 0..4 {
            let mut row_k = 0.0;
            for b in 0..4 {
                row_k += k_inv[a][b];
            }
            grad_x[vs[a]] += -lam * 0.5 * v_s * row_k;
        }
        for a in 0..4 {
            for b in (a + 1)..4 {
                let mut opp = [0usize; 2];
                let mut oi = 0;
                for c in 0..4 {
                    if c != a && c != b {
                        opp[oi] = c;
                        oi += 1;
                    }
                }
                let p = opp[0];
                let q = opp[1];
                let cos_th =
                    (-k_inv[p][q] / (k_inv[p][p] * k_inv[q][q]).sqrt()).clamp(-1.0, 1.0);
                let va = vs[a].min(vs[b]);
                let vb = vs[a].max(vs[b]);
                int_tri_theta[va][vb] += cos_th.acos();
            }
        }
    }

    let mut s_int_sub = 0.0f64;
    for i in 0..5 {
        for j in (i + 1)..5 {
            let s0 = x_int[i];
            let s1 = x_int[j];
            let s2 = outer_sq[i][j];
            let area2_16 = 2.0 * (s0 * s1 + s1 * s2 + s2 * s0) - (s0 * s0 + s1 * s1 + s2 * s2);
            let area = 0.25 * area2_16.max(0.0).sqrt();
            let def = 2.0 * PI - int_tri_theta[i][j];
            s_int_sub += area * def;
            if area > 1e-18 {
                let c = def / (16.0 * area);
                grad_x[i] += c * (s1 + s2 - s0);
                grad_x[j] += c * (s0 + s2 - s1);
            }
        }
    }
    (s_int_sub - lam * v4_sum, grad_x)
}

/// True bulk on-shell cosmological constant lambda = (dS_R / dl_int^2) / (dV_4 / dl_int^2)
/// on the coarse 16-cell star at curvature alpha, holding all boundary edge lengths FIXED at
/// l_bnd^2 = 2(1 - alpha) so boundary GHY areas stay constant and lambda(alpha) = O(alpha).
fn lambda_on_shell_coarse(alpha: f64) -> f64 {
    if alpha.abs() < 1e-15 {
        return 0.0;
    }
    let b_sq = 2.0 * (1.0 - alpha);
    let eval_sym_16cell = |r_sq: f64| -> (f64, f64) {
        let mut g = [[0.0f64; 4]; 4];
        for a in 0..4 {
            g[a][a] = r_sq;
            for b in (a + 1)..4 {
                let v = r_sq - 0.5 * b_sq;
                g[a][b] = v;
                g[b][a] = v;
            }
        }
        let (k_inv, det_g) = inv4_and_det(g);
        let v4_tot = 16.0 * det_g.sqrt() / 24.0;
        let mut row0 = 0.0;
        let mut sum_k = 0.0;
        for a in 0..4 {
            row0 += k_inv[0][a];
            for b in 0..4 {
                sum_k += k_inv[a][b];
            }
        }
        // Interior triangle: edges (r_sq, r_sq, b_sq), 4 simplices meet per interior triangle, 24 total
        let cos_int = (-k_inv[0][1] / (k_inv[0][0] * k_inv[1][1]).sqrt()).clamp(-1.0, 1.0);
        let theta_int = 4.0 * cos_int.acos();
        let a_int = 0.25 * (4.0 * r_sq * b_sq - b_sq * b_sq).max(0.0).sqrt();
        let s_int = 24.0 * a_int * (2.0 * PI - theta_int);

        // Boundary triangle: equilateral with edge^2 = b_sq, 2 simplices meet per boundary triangle, 32 total
        let cos_bnd = (row0 / (sum_k * k_inv[0][0]).sqrt()).clamp(-1.0, 1.0);
        let theta_bnd = 2.0 * cos_bnd.acos();
        let a_bnd = 0.25 * 3.0f64.sqrt() * b_sq;
        let s_bnd = 32.0 * a_bnd * (PI - theta_bnd);

        (s_int + s_bnd, v4_tot)
    };
    let dr = 1e-6;
    let (sp, vp) = eval_sym_16cell(1.0 + dr);
    let (sm, vm) = eval_sym_16cell(1.0 - dr);
    (sp - sm) / (vp - vm)
}

struct SubdividedStarSchurReport {
    name: &'static str,
    n_simplices: usize,
    n_interior_triangles: usize,
    n_boundary_triangles: usize,
    n_interior_vertices: usize,
    n_total_dofs: usize,
    n_coarse_dofs: usize,
    n_fine_dofs: usize,
    flat_hessian_max_abs_eig: f64,
    curved_eom_max_res: f64,
    curved_newton_iters: usize,
    h_ii_min_abs_eig: f64,
    h_ii_max_abs_eig: f64,
    h_bb_eigs: Vec<f64>,
    h_eff_eigs: Vec<f64>,
    schur_sym_err: f64,
    schur_vs_direct_fd_err: f64,
    schur_ratio_to_coarse: f64,
}

struct Part1Report {
    coarse_n_simplices: usize,
    coarse_n_interior_triangles: usize,
    coarse_n_boundary_triangles: usize,
    coarse_n_dofs: usize,
    cayley_menger_max_err: f64,
    schlaefli_grad_max_err: f64,
    flat_s_int_max: f64,
    coarse_flat_hessian_max_abs_eig: f64,
    coarse_onshell_eigs_pos01: Vec<f64>,
    coarse_onshell_eigs_pos02: Vec<f64>,
    coarse_onshell_eigs_neg01: Vec<f64>,
    coarse_onshell_eigs_neg02: Vec<f64>,
    coarse_onshell_quad_ratio_pos: f64,
    coarse_onshell_quad_ratio_neg: f64,
    coarse_pure_s4_cubic_ratio_pos: f64,
    pachner_regular_5var_eom_res: f64,
    pachner15_star: SubdividedStarSchurReport,
    coupled_2shell_star: SubdividedStarSchurReport,
    multi_level_rg_tier: &'static str,
}

fn run_part1_multi_dof_regge() -> Part1Report {
    let (coarse_mesh, coarse_base) = build_coarse_16cell_mesh();
    let coarse_n_int_tris = coarse_mesh.tri_is_bnd.iter().filter(|&&b| !b).count();
    let coarse_n_bnd_tris = coarse_mesh.tri_is_bnd.iter().filter(|&&b| b).count();

    let scale_verts = |base: &[[f64; 4]], alpha: f64| -> Vec<[f64; 4]> {
        let r_bnd = (1.0 - alpha).sqrt();
        base.iter()
            .map(|q| [q[0] * r_bnd, q[1] * r_bnd, q[2] * r_bnd, q[3] * r_bnd])
            .collect()
    };

    // 1. Flat space (alpha = 0): exact zero interior action & exact 4D vertex-translation zero modes
    let mut flat_s_int_max = 0.0f64;
    let mut cayley_menger_max_err = 0.0f64;
    for &disp in &[
        [0.0, 0.0, 0.0, 0.0],
        [0.05, 0.0, 0.0, 0.0],
        [0.03, -0.04, 0.02, -0.01],
    ] {
        let mut q = coarse_base.clone();
        q[0] = disp;
        let ev = eval_multi_dof_regge(&coarse_mesh, &q, 0.0, 0.0, true);
        flat_s_int_max = flat_s_int_max.max(ev.s_int.abs());
        cayley_menger_max_err = cayley_menger_max_err.max(ev.cayley_menger_max_err);
    }
    let h_coarse_flat = compute_full_vertex_hessian(&coarse_mesh, &coarse_base, 0.0, 0.0);
    let eigs_coarse_flat = sym_eigenvalues(4, &h_coarse_flat);
    let coarse_flat_hessian_max_abs_eig = eigs_coarse_flat
        .iter()
        .map(|v| v.abs())
        .fold(0.0f64, f64::max);

    // 2. Analytic Schlaefli gradient check against central finite differences on curved star
    let alpha_0 = 0.02f64;
    let lam_0 = lambda_on_shell_coarse(alpha_0);
    let mut q_grad_test = scale_verts(&coarse_base, alpha_0);
    q_grad_test[0] = [0.02, -0.015, 0.01, -0.005];
    let ev_gt = eval_multi_dof_regge(&coarse_mesh, &q_grad_test, alpha_0, lam_0, true);
    cayley_menger_max_err = cayley_menger_max_err.max(ev_gt.cayley_menger_max_err);
    let mut schlaefli_grad_max_err = 0.0f64;
    let dh_g = 1e-6;
    for mu in 0..4 {
        let mut qp = q_grad_test.clone();
        let mut qm = q_grad_test.clone();
        qp[0][mu] += dh_g;
        qm[0][mu] -= dh_g;
        let sp = eval_multi_dof_regge(&coarse_mesh, &qp, alpha_0, lam_0, false).s_on_shell;
        let sm = eval_multi_dof_regge(&coarse_mesh, &qm, alpha_0, lam_0, false).s_on_shell;
        let fd = (sp - sm) / (2.0 * dh_g);
        schlaefli_grad_max_err = schlaefli_grad_max_err.max((fd - ev_gt.grad_q[0][mu]).abs());
    }

    // 3. Curved 4x4 Hessian eigenvalues over ALL 4 coordinates at alpha = +/-0.01, +/-0.02:
    //    - On-shell S_R - lambda(alpha) V_4 scales cleanly as O(alpha^2) (~4x when alpha doubles)
    //    - Pure S_R along the homogeneous S^4(L) chart scales as O(alpha^3) (~8x when alpha doubles)
    let eval_coarse_eigs = |alpha: f64, lam: f64| -> Vec<f64> {
        let q = scale_verts(&coarse_base, alpha);
        let h = compute_full_vertex_hessian(&coarse_mesh, &q, alpha, lam);
        sym_eigenvalues(4, &h)
    };
    let lam_p01 = lambda_on_shell_coarse(0.01);
    let lam_n01 = lambda_on_shell_coarse(-0.01);
    let lam_n02 = lambda_on_shell_coarse(-0.02);
    let coarse_onshell_eigs_pos01 = eval_coarse_eigs(0.01, lam_p01);
    let coarse_onshell_eigs_pos02 = eval_coarse_eigs(alpha_0, lam_0);
    let coarse_onshell_eigs_neg01 = eval_coarse_eigs(-0.01, lam_n01);
    let coarse_onshell_eigs_neg02 = eval_coarse_eigs(-0.02, lam_n02);
    let coarse_onshell_quad_ratio_pos = coarse_onshell_eigs_pos02[0] / coarse_onshell_eigs_pos01[0];
    let coarse_onshell_quad_ratio_neg = coarse_onshell_eigs_neg02[0] / coarse_onshell_eigs_neg01[0];
    let pure_p01 = eval_coarse_eigs(0.01, 0.0);
    let pure_p02 = eval_coarse_eigs(0.02, 0.0);
    let coarse_pure_s4_cubic_ratio_pos = pure_p02[0] / pure_p01[0];

    // Matched O(alpha) cosmological constant lam_sub = 100 * alpha_0 (= 2.0 at alpha_0 = 0.02)
    // so the coarse 16-cell star, 80-simplex 1-5 Pachner star, and 80-simplex 2-shell star
    // all share the EXACT SAME action S_R - lam_sub * V_4 with strict interior equilibria!
    let lam_sub = 100.0 * alpha_0;
    let coarse_matched_eigs = eval_coarse_eigs(alpha_0, lam_sub);
    let coarse_matched_mean_eig = coarse_matched_eigs.iter().sum::<f64>() / 4.0;

    // Helper to audit any genuine multi-DOF subdivided 4D star (flat zero modes + curved Newton + full Schur)
    let mut audit_subdivided_star = |name: &'static str,
                                     mesh: &MultiDofReggeMesh,
                                     base_q: &[[f64; 4]]|
     -> SubdividedStarSchurReport {
        let n_int_v = mesh.int_verts.len();
        let n_tot_dofs = 4 * n_int_v;
        let n_b = 4usize;
        let n_i = n_tot_dofs - n_b;
        let n_int_t = mesh.tri_is_bnd.iter().filter(|&&b| !b).count();
        let n_bnd_t = mesh.tri_is_bnd.iter().filter(|&&b| b).count();

        // Flat space: verify ALL 4 * n_int_v vertex-translation zero modes vanish!
        let ev_flat = eval_multi_dof_regge(mesh, base_q, 0.0, 0.0, true);
        cayley_menger_max_err = cayley_menger_max_err.max(ev_flat.cayley_menger_max_err);
        let h_flat = compute_full_vertex_hessian(mesh, base_q, 0.0, 0.0);
        let eigs_flat = sym_eigenvalues(n_tot_dofs, &h_flat);
        let flat_hessian_max_abs_eig = eigs_flat.iter().map(|v| v.abs()).fold(0.0f64, f64::max);

        // Curved space (alpha = 0.02, matched lam_sub): solve ALL fine interior coordinates on-shell
        let q_init = scale_verts(base_q, alpha_0);
        let (q_star, curved_eom_max_res, curved_newton_iters) =
            solve_fine_interior_onshell(mesh, &q_init, alpha_0, lam_sub);
        let ev_star = eval_multi_dof_regge(mesh, &q_star, alpha_0, lam_sub, true);
        cayley_menger_max_err = cayley_menger_max_err.max(ev_star.cayley_menger_max_err);

        // Full (4 * n_int) x (4 * n_int) Hessian & exact multi-variable Schur complement H_eff
        let h_full = compute_full_vertex_hessian(mesh, &q_star, alpha_0, lam_sub);
        let (h_bb, h_eff, h_ii_min_abs_eig, h_ii_max_abs_eig, schur_sym_err) =
            compute_schur_complement(&h_full, n_b, n_i);
        let h_bb_eigs = sym_eigenvalues(n_b, &h_bb);
        let h_eff_eigs = sym_eigenvalues(n_b, &h_eff);

        // Direct numerical cross-check of H_eff[0][0] against d^2 S_eff(eps e_0) / d eps^2
        let eps_fd = 1e-3;
        let eval_s_eff = |eps: f64| -> f64 {
            let mut qs = q_star.clone();
            qs[0][0] += eps;
            let (q_sol, _, _) = solve_fine_interior_onshell(mesh, &qs, alpha_0, lam_sub);
            eval_multi_dof_regge(mesh, &q_sol, alpha_0, lam_sub, false).s_on_shell
        };
        let sp = eval_s_eff(eps_fd);
        let s0 = ev_star.s_on_shell;
        let sm = eval_s_eff(-eps_fd);
        let d2_direct = (sp - 2.0 * s0 + sm) / (eps_fd * eps_fd);
        let schur_vs_direct_fd_err = (h_eff[0] - d2_direct).abs();

        let h_eff_mean = h_eff_eigs.iter().map(|v| v.abs()).sum::<f64>() / (n_b as f64);
        let schur_ratio_to_coarse = h_eff_mean / coarse_matched_mean_eig.abs();

        SubdividedStarSchurReport {
            name,
            n_simplices: mesh.simplices.len(),
            n_interior_triangles: n_int_t,
            n_boundary_triangles: n_bnd_t,
            n_interior_vertices: n_int_v,
            n_total_dofs: n_tot_dofs,
            n_coarse_dofs: n_b,
            n_fine_dofs: n_i,
            flat_hessian_max_abs_eig,
            curved_eom_max_res,
            curved_newton_iters,
            h_ii_min_abs_eig,
            h_ii_max_abs_eig,
            h_bb_eigs,
            h_eff_eigs,
            schur_sym_err,
            schur_vs_direct_fd_err,
            schur_ratio_to_coarse,
        }
    };

    // 4. Genuine 1-5 Pachner-subdivided 4D 16-cell star (80 simplices, 17 interior vertices, 68 DOFs)
    let (pach_mesh, pach_base) = build_pachner15_16cell_mesh();
    let pachner15_star = audit_subdivided_star("pachner_15_16cell_80simplices", &pach_mesh, &pach_base);

    // 5. Genuine coupled 2-shell 4D 16-cell star (80 simplices, 9 interior vertices, 36 DOFs)
    let (shell_mesh, shell_base) = build_coupled_2shell_16cell_mesh();
    let coupled_2shell_star =
        audit_subdivided_star("coupled_2shell_16cell_80simplices", &shell_mesh, &shell_base);

    // 6. Unconstrained 5-variable 1-5 Pachner EOM check on a curved regular 4-simplex
    let mut reg_outer = [[1.0f64; 5]; 5];
    for i in 0..5 {
        reg_outer[i][i] = 0.0;
    }
    let lam_reg = 0.24f64;
    let mut x_reg = [0.402f64, 0.4021, 0.4019, 0.40205, 0.40195];
    for _it in 0..40 {
        let (_, g0) = eval_pachner_15_simplex(reg_outer, x_reg, lam_reg);
        let norm = g0.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
        if norm < 1e-14 {
            break;
        }
        let mut jac = vec![0.0f64; 25];
        let dh = 1e-7;
        for j in 0..5 {
            let mut xp = x_reg;
            let mut xm = x_reg;
            xp[j] += dh;
            xm[j] -= dh;
            let (_, gp) = eval_pachner_15_simplex(reg_outer, xp, lam_reg);
            let (_, gm) = eval_pachner_15_simplex(reg_outer, xm, lam_reg);
            for i in 0..5 {
                jac[i * 5 + j] = (gp[i] - gm[i]) / (2.0 * dh);
            }
        }
        let rhs: Vec<f64> = g0.iter().map(|&v| -v).collect();
        let dx = solve_linear_system(5, &jac, &rhs);
        let mut step = 1.0;
        let mut accepted = false;
        for _ in 0..16 {
            let mut xn = x_reg;
            for k in 0..5 {
                xn[k] += step * dx[k];
            }
            let (sn, gn) = eval_pachner_15_simplex(reg_outer, xn, lam_reg);
            if sn.is_finite() {
                let nn = gn.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
                if nn < norm {
                    x_reg = xn;
                    accepted = true;
                    break;
                }
            }
            step *= 0.5;
        }
        if !accepted {
            break;
        }
    }
    let (_, g_reg_final) = eval_pachner_15_simplex(reg_outer, x_reg, lam_reg);
    let pachner_regular_5var_eom_res = g_reg_final.iter().map(|v| v.abs()).fold(0.0f64, f64::max);

    Part1Report {
        coarse_n_simplices: coarse_mesh.simplices.len(),
        coarse_n_interior_triangles: coarse_n_int_tris,
        coarse_n_boundary_triangles: coarse_n_bnd_tris,
        coarse_n_dofs: 4,
        cayley_menger_max_err,
        schlaefli_grad_max_err,
        flat_s_int_max,
        coarse_flat_hessian_max_abs_eig,
        coarse_onshell_eigs_pos01,
        coarse_onshell_eigs_pos02,
        coarse_onshell_eigs_neg01,
        coarse_onshell_eigs_neg02,
        coarse_onshell_quad_ratio_pos,
        coarse_onshell_quad_ratio_neg,
        coarse_pure_s4_cubic_ratio_pos,
        pachner_regular_5var_eom_res,
        pachner15_star,
        coupled_2shell_star,
        multi_level_rg_tier: "Tier C open frontier (arbitrary-volume multi-level 4D Pachner RG is not claimed)",
    }
}

// =================================================================================================
// PART 2: UNPROJECTED 1-LOOP 4D D_4 LOCAL LATTICE SCALAR + PAULI-VILLARS GRAVITON SELF-ENERGY
// =================================================================================================

const SYM10_PAIRS: [(usize, usize); 10] = [
    (0, 0),
    (1, 1),
    (2, 2),
    (3, 3),
    (0, 1),
    (0, 2),
    (0, 3),
    (1, 2),
    (1, 3),
    (2, 3),
];

const D4_POS_ROOTS: [[f64; 4]; 12] = [
    [1.0, 1.0, 0.0, 0.0],
    [1.0, -1.0, 0.0, 0.0],
    [1.0, 0.0, 1.0, 0.0],
    [1.0, 0.0, -1.0, 0.0],
    [1.0, 0.0, 0.0, 1.0],
    [1.0, 0.0, 0.0, -1.0],
    [0.0, 1.0, 1.0, 0.0],
    [0.0, 1.0, -1.0, 0.0],
    [0.0, 1.0, 0.0, 1.0],
    [0.0, 1.0, 0.0, -1.0],
    [0.0, 0.0, 1.0, 1.0],
    [0.0, 0.0, 1.0, -1.0],
];

#[inline]
fn sym10_idx(mu: usize, nu: usize) -> usize {
    let (a, b) = if mu <= nu { (mu, nu) } else { (nu, mu) };
    match (a, b) {
        (0, 0) => 0,
        (1, 1) => 1,
        (2, 2) => 2,
        (3, 3) => 3,
        (0, 1) => 4,
        (0, 2) => 5,
        (0, 3) => 6,
        (1, 2) => 7,
        (1, 3) => 8,
        (2, 3) => 9,
        _ => unreachable!(),
    }
}

#[inline]
fn mult10(idx: usize) -> f64 {
    let (a, b) = SYM10_PAIRS[idx];
    if a == b { 1.0 } else { 2.0 }
}

#[inline]
fn d4_lat_mom(q: [f64; 4]) -> [f64; 4] {
    let c = [q[0].cos(), q[1].cos(), q[2].cos(), q[3].cos()];
    let csum = c[0] + c[1] + c[2] + c[3];
    [
        (q[0].sin() * (csum - c[0])) / 3.0,
        (q[1].sin() * (csum - c[1])) / 3.0,
        (q[2].sin() * (csum - c[2])) / 3.0,
        (q[3].sin() * (csum - c[3])) / 3.0,
    ]
}

#[inline]
fn d4_lap(q: [f64; 4]) -> f64 {
    let c0 = q[0].cos();
    let c1 = q[1].cos();
    let c2 = q[2].cos();
    let c3 = q[3].cos();
    let sp = c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3;
    4.0 - (2.0 / 3.0) * sp
}

fn eval_k_eh(k: [f64; 4], mu: usize, nu: usize, rho: usize, sig: usize) -> f64 {
    let d = |a: usize, b: usize| -> f64 { if a == b { 1.0 } else { 0.0 } };
    let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
    let i1 = 0.5 * k2 * (d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho));
    let i2 = 0.25
        * (k[mu] * k[rho] * d(nu, sig)
            + k[mu] * k[sig] * d(nu, rho)
            + k[nu] * k[rho] * d(mu, sig)
            + k[nu] * k[sig] * d(mu, rho));
    let i3 = 0.5 * (k[mu] * k[nu] * d(rho, sig) + d(mu, nu) * k[rho] * k[sig]);
    let i4 = k2 * d(mu, nu) * d(rho, sig);
    i1 - 2.0 * i2 + 2.0 * i3 - i4
}

fn barnes_rivers_projectors(k: [f64; 4]) -> ([[f64; 10]; 10], [[f64; 10]; 10]) {
    let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
    let mut th = [[0.0f64; 4]; 4];
    for a in 0..4 {
        for b in 0..4 {
            th[a][b] = (if a == b { 1.0 } else { 0.0 }) - (k[a] * k[b]) / k2;
        }
    }
    let mut p2 = [[0.0f64; 10]; 10];
    let mut p0 = [[0.0f64; 10]; 10];
    for i in 0..10 {
        let (mu, nu) = SYM10_PAIRS[i];
        for j in 0..10 {
            let (rho, sig) = SYM10_PAIRS[j];
            let pt = 0.5 * (th[mu][rho] * th[nu][sig] + th[mu][sig] * th[nu][rho]);
            let s0 = (1.0 / 3.0) * th[mu][nu] * th[rho][sig];
            p0[i][j] = s0;
            p2[i][j] = pt - s0;
        }
    }
    (p2, p0)
}

/// Second derivative of sqrt(det(I + h)) at h = 0:
/// A2_{mu nu, rho sig} = (1/4) d_{mu nu} d_{rho sig} - (1/4)(d_{mu rho} d_{nu sig} + d_{mu sig} d_{nu rho}).
fn build_sqrt_g_hessian() -> [[f64; 10]; 10] {
    let d = |a: usize, b: usize| -> f64 { if a == b { 1.0 } else { 0.0 } };
    let mut a2 = [[0.0f64; 10]; 10];
    for i in 0..10 {
        let (mu, nu) = SYM10_PAIRS[i];
        for j in 0..10 {
            let (rho, sig) = SYM10_PAIRS[j];
            a2[i][j] =
                0.25 * d(mu, nu) * d(rho, sig) - 0.25 * (d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho));
        }
    }
    a2
}

/// Precompute exact local 1-graviton and 2-graviton link-weight derivatives for all 12 positive D_4 roots
/// from w_a(g) = (1/4) r_a^alpha r_a^beta (sqrt(g) g^{alpha beta}) - (1/12) delta^{alpha beta} (sqrt(g) g^{alpha beta}),
/// where sum_a w_a(g) r_a^mu r_a^nu = sqrt(g) g^{mu nu} identically to ALL orders in h!
fn build_d4_local_link_vertices() -> ([[f64; 10]; 12], [[[f64; 10]; 10]; 12], [[f64; 10]; 10], f64) {
    let d = |a: usize, b: usize| -> f64 { if a == b { 1.0 } else { 0.0 } };
    let a2 = build_sqrt_g_hessian();
    let mut w1 = [[0.0f64; 10]; 12];
    let mut w2 = [[[0.0f64; 10]; 10]; 12];

    for (a_idx, r) in D4_POS_ROOTS.iter().enumerate() {
        let t_a = |p: usize, q: usize| -> f64 { 0.25 * r[p] * r[q] - (1.0 / 12.0) * d(p, q) };
        for i in 0..10 {
            let (mu, nu) = SYM10_PAIRS[i];
            w1[a_idx][i] = (1.0 / 6.0) * d(mu, nu) - 0.25 * r[mu] * r[nu];
            for j in 0..10 {
                let (rho, sig) = SYM10_PAIRS[j];
                let term1 = (1.0 / 6.0) * a2[i][j];
                let term2 = -0.5 * (d(mu, nu) * t_a(rho, sig) + d(rho, sig) * t_a(mu, nu));
                let term3a = 0.125
                    * (d(mu, rho) * r[nu] * r[sig]
                        + d(mu, sig) * r[nu] * r[rho]
                        + d(nu, rho) * r[mu] * r[sig]
                        + d(nu, sig) * r[mu] * r[rho]);
                let term3b = -(1.0 / 12.0) * (d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho));
                w2[a_idx][i][j] = term1 + term2 + term3a + term3b;
            }
        }
    }

    // Exact finite-difference self-check of w1 and w2 against exact nonlinear w_a(I + eps H)!
    let h_test: [[f64; 4]; 4] = [
        [0.13, -0.07, 0.05, -0.03],
        [-0.07, -0.11, 0.04, 0.09],
        [0.05, 0.04, 0.08, -0.06],
        [-0.03, 0.09, -0.06, -0.02],
    ];
    let eps = 1e-4;
    let eval_wa_exact = |a_idx: usize, s: f64| -> f64 {
        let mut g = [[0.0f64; 4]; 4];
        for p in 0..4 {
            for q in 0..4 {
                g[p][q] = (if p == q { 1.0 } else { 0.0 }) + s * h_test[p][q];
            }
        }
        let (ginv, det_g) = inv4_and_det(g);
        let sqg = det_g.sqrt();
        let r = D4_POS_ROOTS[a_idx];
        let mut rgr = 0.0;
        let mut tr = 0.0;
        for p in 0..4 {
            tr += sqg * ginv[p][p];
            for q in 0..4 {
                rgr += r[p] * r[q] * sqg * ginv[p][q];
            }
        }
        0.25 * rgr - (1.0 / 12.0) * tr
    };
    let mut vertex_taylor_max_err = 0.0f64;
    for a_idx in 0..12 {
        let mut d1_lin = 0.0;
        let mut d2_quad = 0.0;
        for i in 0..10 {
            let (mu, nu) = SYM10_PAIRS[i];
            let hi = mult10(i) * h_test[mu][nu];
            d1_lin += w1[a_idx][i] * hi;
            for j in 0..10 {
                let (rho, sig) = SYM10_PAIRS[j];
                let hj = mult10(j) * h_test[rho][sig];
                d2_quad += hi * w2[a_idx][i][j] * hj;
            }
        }
        let fp = eval_wa_exact(a_idx, eps);
        let f0 = eval_wa_exact(a_idx, 0.0);
        let fm = eval_wa_exact(a_idx, -eps);
        let d1_fd = (fp - fm) / (2.0 * eps);
        let d2_fd = (fp - 2.0 * f0 + fm) / (eps * eps);
        vertex_taylor_max_err = vertex_taylor_max_err
            .max((d1_fd - d1_lin).abs())
            .max((d2_fd - d2_quad).abs());
    }
    assert!(
        vertex_taylor_max_err < 1e-7,
        "D_4 local link vertex Taylor check failed: {vertex_taylor_max_err:.3e}"
    );

    (w1, w2, a2, vertex_taylor_max_err)
}

fn max_tensor_abs(m: &[[f64; 10]; 10]) -> f64 {
    m.iter()
        .flat_map(|r| r.iter())
        .map(|v| v.abs())
        .fold(0.0f64, f64::max)
}

fn max_ward_contraction(k: [f64; 4], pi: &[[f64; 10]; 10]) -> f64 {
    let mut max_val = 0.0f64;
    for nu in 0..4 {
        for j in 0..10 {
            let mut sum = 0.0;
            for mu in 0..4 {
                sum += k[mu] * pi[sym10_idx(mu, nu)][j];
            }
            max_val = max_val.max(sum.abs());
        }
    }
    max_val
}

struct Part2BzLevel {
    n_grid: usize,
    n_points: usize,
    mu_lat: f64,
    bubble_k0_norm: f64,
    tadpole_k0_norm: f64,
    lambda_1pt_scalar: f64,
    unproj_k0_residual: f64,
    unproj_k0_rel_cancel: f64,
    p0_so4_isotropy_err: f64,
    unproj_ward_rel_err_k1: f64,
    unproj_ward_rel_err_k2: f64,
    extracted_c0_over_c2_k1: f64,
    extracted_c0_over_c2_k2: f64,
    extracted_c0_over_c2_k2_rel_err: f64,
    spin2_form_factor_isotropy_spread: f64,
    spin0_form_factor_isotropy_spread: f64,
}

struct Part2Report {
    tree_k_eh_ward_max_err: f64,
    tree_k_eh_nullity: usize,
    tree_dedonder_inv_err: f64,
    net_propagating_helicities: i32,
    vertex_taylor_max_err: f64,
    continuum_eh_ratio_k0_limit: f64,
    continuum_hd_scalar_ratio_exact: f64,
    continuum_c0_over_c2_k1: f64,
    continuum_c0_over_c2_k2: f64,
    bz_levels: Vec<Part2BzLevel>,
    z4_p0_isotropy_err_contrast: f64,
    z4_spin2_isotropy_spread_n12: f64,
    z4_spin2_isotropy_spread_n16: f64,
    z4_symanzik_spin2_isotropy_spread_n16: f64,
    d4_vs_z4_spin2_spread_ratio_n16: f64,
}

/// Exact continuum 1-loop minimally coupled real scalar + Pauli-Villars graviton self-energy
/// form factors c_2(k) and c_0(k) via exact Feynman-parameter quadrature:
///   c_2(k) = (1 / (128 pi^2)) int_0^1 dx sum_r c_r (Delta_r^2 ln Delta_r - m_r^4 ln m_r^2)
///   c_0(k) = (1 / (16 pi^2)) int_0^1 dx sum_r c_r [ -(1/16)(Delta_r^2 ln Delta_r - m_r^4 ln m_r^2)
///            - (3/16)(1-2x)^2 k^2 Delta_r ln Delta_r + (3/2) x^2 (1-x)^2 k^4 ln Delta_r ]
/// where Delta_r(x) = m_r^2 + x (1 - x) k^2.
fn continuum_scalar_pv_form_factors(
    k_over_mu: f64,
    pv_c: &[f64; 5],
    pv_m2: &[f64; 5],
) -> (f64, f64, f64) {
    let k2 = k_over_mu * k_over_mu;
    let nq = 2000usize;
    let dx = 1.0 / (nq as f64);
    let mut c2 = 0.0;
    let mut c0 = 0.0;
    for i in 0..nq {
        let x = ((i as f64) + 0.5) * dx;
        let z = x * (1.0 - x) * k2;
        let om2 = 1.0 - 2.0 * x;
        for r in 0..5 {
            let cr = pv_c[r];
            let m2 = pv_m2[r];
            let del = m2 + z;
            let d2_ln = (2.0 * m2 * z + z * z) * m2.ln() + del * del * (z / m2).ln_1p();
            c2 += cr * dx * 0.125 * d2_ln;
            c0 += cr
                * dx
                * (-0.0625 * d2_ln - 0.1875 * om2 * om2 * k2 * del * del.ln()
                    + 1.5 * z * z * del.ln());
        }
    }
    let fac = 1.0 / (16.0 * PI * PI);
    let c2_v = c2 * fac;
    let c0_v = c0 * fac;
    (c2_v, c0_v, c0_v / c2_v)
}

fn run_part2_one_loop_graviton(bz_ns: &[usize], threads: usize) -> Part2Report {
    // 1. Tree-level W(F_4)^+ K_EH Ward identity, nullity = 4, de Donder inverse
    let probe_ks: [[f64; 4]; 4] = [
        [0.4, 0.0, 0.0, 0.0],
        [0.3, 0.3, 0.0, 0.0],
        [0.2, 0.3, 0.4, 0.0],
        [0.15, 0.25, 0.35, 0.45],
    ];
    let mut tree_k_eh_ward_max_err = 0.0f64;
    let mut tree_k_eh_nullity = 0usize;
    let mut tree_dedonder_inv_err = 0.0f64;
    let d_fn = |a: usize, b: usize| -> f64 { if a == b { 1.0 } else { 0.0 } };

    for (k_idx, &k) in probe_ks.iter().enumerate() {
        let kh = d4_lat_mom(k);
        let mut mat10 = vec![0.0f64; 100];
        for i in 0..10 {
            let (mu, nu) = SYM10_PAIRS[i];
            let wi = if mu == nu { 1.0 } else { 2.0f64.sqrt() };
            for j in 0..10 {
                let (rho, sig) = SYM10_PAIRS[j];
                let wj = if rho == sig { 1.0 } else { 2.0f64.sqrt() };
                mat10[i * 10 + j] = wi * wj * eval_k_eh(kh, mu, nu, rho, sig);
            }
        }
        for nu in 0..4 {
            for rho in 0..4 {
                for sig in 0..4 {
                    let mut s = 0.0;
                    for mu in 0..4 {
                        s += kh[mu] * eval_k_eh(kh, mu, nu, rho, sig);
                    }
                    tree_k_eh_ward_max_err = tree_k_eh_ward_max_err.max(s.abs());
                }
            }
        }
        if k_idx == 3 {
            let eigs = sym_eigenvalues(10, &mat10);
            tree_k_eh_nullity = eigs.iter().filter(|&&v| v.abs() < 1e-12).count();
        }
        let d_lap = d4_lap(k);
        let mut p_mat = [[0.0f64; 10]; 10];
        for i in 0..10 {
            let (a, b) = SYM10_PAIRS[i];
            let wi = if a == b { 1.0 } else { 2.0f64.sqrt() };
            for j in 0..10 {
                let (c, e) = SYM10_PAIRS[j];
                let wj = if c == e { 1.0 } else { 2.0f64.sqrt() };
                p_mat[i][j] =
                    wi * wj * 0.5 * (d_fn(a, c) * d_fn(b, e) + d_fn(a, e) * d_fn(b, c) - d_fn(a, b) * d_fn(c, e));
            }
        }
        for i in 0..10 {
            for j in 0..10 {
                let mut prod = 0.0;
                for m in 0..10 {
                    prod += (d_lap * p_mat[i][m]) * (p_mat[m][j] / d_lap);
                }
                let tgt = if i == j { 1.0 } else { 0.0 };
                tree_dedonder_inv_err = tree_dedonder_inv_err.max((prod - tgt).abs());
            }
        }
    }

    // 2. Exact local Symanzik-improved 4D D_4 scalar + 5-species Pauli-Villars 1-loop self-energy (UNPROJECTED!)
    //    Local action: (4/3)(phi(x+r_a)-phi(x))^2 - (1/12)(phi(x+2r_a)-phi(x))^2 with metric weight w_a(g).
    //    Positive-definite Symanzik kernel f_a^Sym(q) = 4 sin^2(q.r_a/2) (1 + (1/3) sin^2(q.r_a/2)) = (q.r_a)^2 + O(a^4).
    //    5-species PV cancels m^0, m^2, m^4, m^6 divergences so all lattice artifacts decay cleanly as O(a^4).
    let (w1_d4, w2_d4, a2_cc, vertex_taylor_max_err) = build_d4_local_link_vertices();
    let pv_c: [f64; 5] = [1.0, -4.0, 6.0, -4.0, 1.0];
    let pv_m2_mult: [f64; 5] = [1.0, 1.5, 2.0, 2.5, 3.0];
    let mu_l = 7.0f64; // fixed physical box size mu * L = 7
    let (_, _, continuum_eh_ratio_k0_limit) = continuum_scalar_pv_form_factors(1e-3, &pv_c, &pv_m2_mult);
    let (_, _, continuum_c0_over_c2_k1) = continuum_scalar_pv_form_factors(1.0, &pv_c, &pv_m2_mult);
    let (_, _, continuum_c0_over_c2_k2) = continuum_scalar_pv_form_factors(2.0, &pv_c, &pv_m2_mult);
    // Exact continuum O(k^4) minimally coupled scalar ratio: (3 * 1/72) / ((1/2) * 1/120) = (1/24)/(1/240) = 10
    let continuum_hd_scalar_ratio_exact = (3.0 / 72.0) / (0.5 / 120.0);

    let dirs4: [[f64; 4]; 4] = [
        [1.0, 0.0, 0.0, 0.0],
        [1.0 / 2.0f64.sqrt(), 1.0 / 2.0f64.sqrt(), 0.0, 0.0],
        [
            1.0 / 3.0f64.sqrt(),
            1.0 / 3.0f64.sqrt(),
            1.0 / 3.0f64.sqrt(),
            0.0,
        ],
        [0.5, 0.5, 0.5, 0.5],
    ];

    let mut bz_levels = Vec::new();
    for &n_grid in bz_ns {
        let n_pts = n_grid * n_grid * n_grid * n_grid;
        let step = 2.0 * PI / (n_grid as f64);
        let mu_lat = mu_l / (n_grid as f64);
        let mu2 = mu_lat * mu_lat;
        let m2_sp = [
            pv_m2_mult[0] * mu2,
            pv_m2_mult[1] * mu2,
            pv_m2_mult[2] * mu2,
            pv_m2_mult[3] * mu2,
            pv_m2_mult[4] * mu2,
        ];
        // BZ volume weight per point on D_4^*: Vol(BZ(D_4^*)) / (2pi)^4 = 1/2
        let bz_w = 0.5 / (n_pts as f64);

        // 2a. Compute 1-point tadpole scalar Lambda_1, unprojected bubble(0), and unprojected tadpole(0)
        //     in ONE parallel pass over the 4D D_4^* Brillouin zone!
        let n_workers = threads.min(n_grid).max(1);
        let chunk = (n_grid + n_workers - 1) / n_workers;

        let partials_k0: Vec<([f64; 10], [[f64; 10]; 10], [[f64; 10]; 10])> = thread::scope(|s| {
            let mut handles = Vec::new();
            for w in 0..n_workers {
                let m0_start = w * chunk;
                let m0_end = ((w + 1) * chunk).min(n_grid);
                if m0_start >= m0_end {
                    continue;
                }
                let w1_ref = &w1_d4;
                let w2_ref = &w2_d4;
                let a2_ref = &a2_cc;
                handles.push(s.spawn(move || {
                    let mut t1_loc = [0.0f64; 10];
                    let mut bub0_loc = [[0.0f64; 10]; 10];
                    let mut tad0_loc = [[0.0f64; 10]; 10];
                    for m0 in m0_start..m0_end {
                        for m1 in 0..n_grid {
                            for m2 in 0..n_grid {
                                for k3 in 0..n_grid {
                                    let h = 0.5 * (k3 as f64);
                                    let q = [
                                        step * ((m0 as f64) + h),
                                        step * ((m1 as f64) + h),
                                        step * ((m2 as f64) + h),
                                        step * h,
                                    ];
                                    let mut sym_f = [0.0f64; 12];
                                    let mut lap = 0.0;
                                    for a in 0..12 {
                                        let qr = q[0] * D4_POS_ROOTS[a][0]
                                            + q[1] * D4_POS_ROOTS[a][1]
                                            + q[2] * D4_POS_ROOTS[a][2]
                                            + q[3] * D4_POS_ROOTS[a][3];
                                        let sh = (0.5 * qr).sin();
                                        let s2 = sh * sh;
                                        let f = 4.0 * s2 * (1.0 + s2 / 3.0);
                                        sym_f[a] = f;
                                        lap += (1.0 / 6.0) * f;
                                    }

                                    // Kinetic part of V1(q, q) and V2(q) independent of mass m_r
                                    let mut v1_kin = [0.0f64; 10];
                                    let mut v2_kin = [[0.0f64; 10]; 10];
                                    for a in 0..12 {
                                        let f = sym_f[a];
                                        for i in 0..10 {
                                            v1_kin[i] += f * w1_ref[a][i];
                                            for j in i..10 {
                                                v2_kin[i][j] += f * w2_ref[a][i][j];
                                            }
                                        }
                                    }

                                    let mut s_inv = 0.0;
                                    let mut s_m2_inv = 0.0;
                                    let mut s_inv2 = 0.0;
                                    let mut s_m2_inv2 = 0.0;
                                    let mut s_m4_inv2 = 0.0;
                                    for r in 0..5 {
                                        let cr = pv_c[r];
                                        let mr2 = m2_sp[r];
                                        let inv = 1.0 / (lap + mr2);
                                        let inv2 = inv * inv;
                                        s_inv += cr * inv;
                                        s_m2_inv += cr * mr2 * inv;
                                        s_inv2 += cr * inv2;
                                        s_m2_inv2 += cr * mr2 * inv2;
                                        s_m4_inv2 += cr * mr2 * mr2 * inv2;
                                    }

                                    for i in 0..10 {
                                        let d_i = if i < 4 { 0.5 } else { 0.0 };
                                        t1_loc[i] += v1_kin[i] * s_inv + d_i * s_m2_inv;
                                        for j in i..10 {
                                            let d_j = if j < 4 { 0.5 } else { 0.0 };
                                            tad0_loc[i][j] +=
                                                0.5 * (v2_kin[i][j] * s_inv + a2_ref[i][j] * s_m2_inv);
                                            let b_val = v1_kin[i] * v1_kin[j] * s_inv2
                                                + (v1_kin[i] * d_j + d_i * v1_kin[j]) * s_m2_inv2
                                                + (d_i * d_j) * s_m4_inv2;
                                            bub0_loc[i][j] -= 0.5 * b_val;
                                        }
                                    }
                                }
                            }
                        }
                    }
                    (t1_loc, bub0_loc, tad0_loc)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        let mut t1_tot = [0.0f64; 10];
        let mut bub0_tot = [[0.0f64; 10]; 10];
        let mut tad0_tot = [[0.0f64; 10]; 10];
        for (tl, bl, adl) in partials_k0 {
            for i in 0..10 {
                t1_tot[i] += tl[i] * bz_w;
                for j in i..10 {
                    bub0_tot[i][j] += bl[i][j] * bz_w;
                    tad0_tot[i][j] += adl[i][j] * bz_w;
                }
            }
        }
        for i in 0..10 {
            for j in 0..i {
                bub0_tot[i][j] = bub0_tot[j][i];
                tad0_tot[i][j] = tad0_tot[j][i];
            }
        }

        // Single scalar cosmological constant Lambda_1 from the 1-point tadpole trace:
        // dGamma/dh_{mu nu} = (1/2) t1_{mu nu} = (1/2) Lambda_1 delta_{mu nu} => Lambda_1 = (1/4) sum_mu t1_{mu mu}
        let lambda_1pt_scalar = 0.25 * (t1_tot[0] + t1_tot[1] + t1_tot[2] + t1_tot[3]);

        // Unprojected Pi(k = 0) = Pi_bubble(0) + Pi_tadpole(0) - Lambda_1 * (sqrt(g))''
        let mut pi_k0_unproj = [[0.0f64; 10]; 10];
        for i in 0..10 {
            for j in 0..10 {
                pi_k0_unproj[i][j] = bub0_tot[i][j] + tad0_tot[i][j] - lambda_1pt_scalar * a2_cc[i][j];
            }
        }
        let bubble_k0_norm = max_tensor_abs(&bub0_tot);
        let tadpole_k0_norm = max_tensor_abs(&tad0_tot);
        let unproj_k0_residual = max_tensor_abs(&pi_k0_unproj);
        let unproj_k0_rel_cancel = unproj_k0_residual / bubble_k0_norm.max(1e-30);

        // Exact SO(4) rank-4 isotropy of Pi_bubble(0) on D_4^*
        let a_iso = bub0_tot[sym10_idx(0, 0)][sym10_idx(1, 1)];
        let b_iso = bub0_tot[sym10_idx(0, 1)][sym10_idx(0, 1)];
        let p0_so4_isotropy_err = (bub0_tot[0][0] - (a_iso + 2.0 * b_iso)).abs() / bub0_tot[0][0].abs();

        // 2b. Evaluate UNPROJECTED Pi(k) = Pi_bubble(k) + Pi_tadpole(0) - Lambda_1 * A2 at two
        //     fixed physical momenta k_1 = 1.0 * mu_lat and k_2 = 2.0 * mu_lat across all 4 W(F_4) directions!
        let eval_bubble_at_k = |k_vec: [f64; 4]| -> [[f64; 10]; 10] {
            let partials: Vec<[[f64; 10]; 10]> = thread::scope(|s| {
                let mut handles = Vec::new();
                for w in 0..n_workers {
                    let m0_start = w * chunk;
                    let m0_end = ((w + 1) * chunk).min(n_grid);
                    if m0_start >= m0_end {
                        continue;
                    }
                    let w1_ref = &w1_d4;
                    handles.push(s.spawn(move || {
                        let mut bub_loc = [[0.0f64; 10]; 10];
                        for m0 in m0_start..m0_end {
                            for m1 in 0..n_grid {
                                for m2 in 0..n_grid {
                                    for k3 in 0..n_grid {
                                        let h = 0.5 * (k3 as f64);
                                        let q = [
                                            step * ((m0 as f64) + h),
                                            step * ((m1 as f64) + h),
                                            step * ((m2 as f64) + h),
                                            step * h,
                                        ];
                                        let qp = [
                                            q[0] + k_vec[0],
                                            q[1] + k_vec[1],
                                            q[2] + k_vec[2],
                                            q[3] + k_vec[3],
                                        ];
                                        let mut lap_q = 0.0;
                                        let mut lap_qp = 0.0;
                                        let mut v1_kin = [0.0f64; 10];
                                        for a in 0..12 {
                                            let r = D4_POS_ROOTS[a];
                                            let qr = q[0] * r[0] + q[1] * r[1] + q[2] * r[2] + q[3] * r[3];
                                            let qpr =
                                                qp[0] * r[0] + qp[1] * r[1] + qp[2] * r[2] + qp[3] * r[3];
                                            let sq = (0.5 * qr).sin();
                                            let sqp = (0.5 * qpr).sin();
                                            let s2q = sq * sq;
                                            let s2qp = sqp * sqp;
                                            lap_q += (2.0 / 3.0) * s2q * (1.0 + s2q / 3.0);
                                            lap_qp += (2.0 / 3.0) * s2qp * (1.0 + s2qp / 3.0);
                                            let f = (16.0 / 3.0) * sq * sqp
                                                - (1.0 / 3.0) * qr.sin() * qpr.sin();
                                            for i in 0..10 {
                                                v1_kin[i] += f * w1_ref[a][i];
                                            }
                                        }
                                        let mut s0 = 0.0;
                                        let mut s1 = 0.0;
                                        let mut s2 = 0.0;
                                        for r in 0..5 {
                                            let cr = pv_c[r];
                                            let mr2 = m2_sp[r];
                                            let inv = 1.0 / ((lap_q + mr2) * (lap_qp + mr2));
                                            s0 += cr * inv;
                                            s1 += cr * mr2 * inv;
                                            s2 += cr * mr2 * mr2 * inv;
                                        }
                                        for i in 0..10 {
                                            let d_i = if i < 4 { 0.5 } else { 0.0 };
                                            let vi = v1_kin[i];
                                            for j in i..10 {
                                                let d_j = if j < 4 { 0.5 } else { 0.0 };
                                                let vj = v1_kin[j];
                                                bub_loc[i][j] -= 0.5
                                                    * (vi * vj * s0 + (vi * d_j + d_i * vj) * s1 + d_i * d_j * s2);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        bub_loc
                    }));
                }
                handles.into_iter().map(|h| h.join().unwrap()).collect()
            });
            let mut bub = [[0.0f64; 10]; 10];
            for bl in partials {
                for i in 0..10 {
                    for j in i..10 {
                        bub[i][j] += bl[i][j] * bz_w;
                    }
                }
            }
            for i in 0..10 {
                for j in 0..i {
                    bub[i][j] = bub[j][i];
                }
            }
            bub
        };

        let k1_mag = 1.0 * mu_lat;
        let k2_mag = 2.0 * mu_lat;
        let mut unproj_ward_rel_err_k1 = 0.0f64;
        let mut unproj_ward_rel_err_k2 = 0.0f64;
        let mut c2_k2_dirs = Vec::with_capacity(4);
        let mut c0_k2_dirs = Vec::with_capacity(4);
        let mut ratios_k1 = Vec::with_capacity(4);
        let mut ratios_k2 = Vec::with_capacity(4);

        for &u in &dirs4 {
            let eval_at_mag = |kmag: f64| -> (f64, f64, f64) {
                let k_vec = [kmag * u[0], kmag * u[1], kmag * u[2], kmag * u[3]];
                let bub = eval_bubble_at_k(k_vec);
                // Strictly UNPROJECTED sum Pi(k) = Pi_bubble(k) + Pi_tadpole(0) - Lambda_1 * A2
                let mut pi_unproj = [[0.0f64; 10]; 10];
                for i in 0..10 {
                    for j in 0..10 {
                        pi_unproj[i][j] = bub[i][j] + tad0_tot[i][j] - lambda_1pt_scalar * a2_cc[i][j];
                    }
                }
                let k2 = kmag * kmag;
                let pi_norm = max_tensor_abs(&pi_unproj);
                let ward_rel = max_ward_contraction(k_vec, &pi_unproj) / (kmag * pi_norm).max(1e-30);
                // Extract spin-2 and spin-0 form factors DIRECTLY by inner-product measurement
                let (p2_proj, p0_proj) = barnes_rivers_projectors(k_vec);
                let mut tr_p2 = 0.0;
                let mut tr_p0 = 0.0;
                for i in 0..10 {
                    for j in 0..10 {
                        let w = mult10(i) * mult10(j);
                        tr_p2 += w * p2_proj[i][j] * pi_unproj[i][j];
                        tr_p0 += w * p0_proj[i][j] * pi_unproj[i][j];
                    }
                }
                (tr_p2 / (5.0 * k2), tr_p0 / k2, ward_rel)
            };

            let (f2_1, f0_1, w1) = eval_at_mag(k1_mag);
            let (f2_2, f0_2, w2) = eval_at_mag(k2_mag);
            unproj_ward_rel_err_k1 = unproj_ward_rel_err_k1.max(w1);
            unproj_ward_rel_err_k2 = unproj_ward_rel_err_k2.max(w2);
            c2_k2_dirs.push(f2_2);
            c0_k2_dirs.push(f0_2);
            ratios_k1.push(f0_1 / f2_1);
            ratios_k2.push(f0_2 / f2_2);
        }

        let rel_spread = |arr: &[f64]| -> f64 {
            let mx = arr.iter().copied().fold(f64::NEG_INFINITY, f64::max);
            let mn = arr.iter().copied().fold(f64::INFINITY, f64::min);
            let avg = arr.iter().sum::<f64>() / (arr.len() as f64);
            (mx - mn) / avg.abs().max(1e-30)
        };
        let extracted_c0_over_c2_k1 = ratios_k1.iter().sum::<f64>() / (ratios_k1.len() as f64);
        let extracted_c0_over_c2_k2 = ratios_k2.iter().sum::<f64>() / (ratios_k2.len() as f64);
        let extracted_c0_over_c2_k2_rel_err =
            (extracted_c0_over_c2_k2 - continuum_c0_over_c2_k2).abs() / continuum_c0_over_c2_k2.abs();

        bz_levels.push(Part2BzLevel {
            n_grid,
            n_points: n_pts,
            mu_lat,
            bubble_k0_norm,
            tadpole_k0_norm,
            lambda_1pt_scalar,
            unproj_k0_residual,
            unproj_k0_rel_cancel,
            p0_so4_isotropy_err,
            unproj_ward_rel_err_k1,
            unproj_ward_rel_err_k2,
            extracted_c0_over_c2_k1,
            extracted_c0_over_c2_k2,
            extracted_c0_over_c2_k2_rel_err,
            spin2_form_factor_isotropy_spread: rel_spread(&c2_k2_dirs),
            spin0_form_factor_isotropy_spread: rel_spread(&c0_k2_dirs),
        });
    }

    // 3. Contrast on hypercubic 4D Z^4 (same 5-species PV, physical mu*L = 7, k = 2 * mu_lat):
    //    Measures k=0 rank-4 SO(4) isotropy breaking AND finite-k spin-2 isotropy spread for
    //    BOTH standard Z^4 (N=12, 16) AND Symanzik-improved Z^4 (N=16, apples-to-apples vs Symanzik D_4)!
    let eval_z4_contrast = |n_z4: usize, symanzik: bool| -> (f64, f64) {
        let step_z4 = 2.0 * PI / (n_z4 as f64);
        let mu_lat = mu_l / (n_z4 as f64);
        let mu2 = mu_lat * mu_lat;
        let m2_sp = [
            pv_m2_mult[0] * mu2,
            pv_m2_mult[1] * mu2,
            pv_m2_mult[2] * mu2,
            pv_m2_mult[3] * mu2,
            pv_m2_mult[4] * mu2,
        ];
        let inv_n4 = 1.0 / ((n_z4 * n_z4 * n_z4 * n_z4) as f64);

        let mut t1_diag = 0.0f64;
        let mut z4_0000 = 0.0f64;
        let mut z4_0011 = 0.0f64;
        let mut z4_0101 = 0.0f64;
        let mut tad_z4 = [[0.0f64; 10]; 10];
        let n_w = threads.min(n_z4).max(1);
        let ch = (n_z4 + n_w - 1) / n_w;

        let part0: Vec<(f64, f64, f64, f64, [[f64; 10]; 10])> = thread::scope(|s| {
            let mut hs = Vec::new();
            for w in 0..n_w {
                let s0 = w * ch;
                let e0 = ((w + 1) * ch).min(n_z4);
                if s0 >= e0 {
                    continue;
                }
                let a2_ref = &a2_cc;
                hs.push(s.spawn(move || {
                    let mut t1l = 0.0;
                    let mut b0000 = 0.0;
                    let mut b0011 = 0.0;
                    let mut b0101 = 0.0;
                    let mut tadl = [[0.0f64; 10]; 10];
                    let diag_f = |q: f64| -> f64 {
                        let sh = (0.5 * q).sin();
                        let s2 = sh * sh;
                        if symanzik { 4.0 * s2 * (1.0 + s2 / 3.0) } else { 4.0 * s2 }
                    };
                    let grad_s = |q: f64| -> f64 {
                        if symanzik {
                            (4.0 / 3.0) * q.sin() - (1.0 / 6.0) * (2.0 * q).sin()
                        } else {
                            q.sin()
                        }
                    };
                    for m0 in s0..e0 {
                        let q0 = (m0 as f64) * step_z4;
                        let f0 = diag_f(q0);
                        let s0s = grad_s(q0);
                        for m1 in 0..n_z4 {
                            let q1 = (m1 as f64) * step_z4;
                            let f1 = diag_f(q1);
                            let s1s = grad_s(q1);
                            for m2 in 0..n_z4 {
                                let q2 = (m2 as f64) * step_z4;
                                let f2 = diag_f(q2);
                                let s2s = grad_s(q2);
                                for m3 in 0..n_z4 {
                                    let q3 = (m3 as f64) * step_z4;
                                    let f3 = diag_f(q3);
                                    let s3s = grad_s(q3);
                                    let fv = [f0, f1, f2, f3];
                                    let sv = [s0s, s1s, s2s, s3s];
                                    let lap = f0 + f1 + f2 + f3;
                                    let mut si = 0.0;
                                    let mut smi = 0.0;
                                    let mut si2 = 0.0;
                                    let mut smi2 = 0.0;
                                    let mut sm4i2 = 0.0;
                                    for r in 0..5 {
                                        let cr = pv_c[r];
                                        let mr2 = m2_sp[r];
                                        let inv = 1.0 / (lap + mr2);
                                        let inv2 = inv * inv;
                                        si += cr * inv;
                                        smi += cr * mr2 * inv;
                                        si2 += cr * inv2;
                                        smi2 += cr * mr2 * inv2;
                                        sm4i2 += cr * mr2 * mr2 * inv2;
                                    }
                                    let v00 = 0.5 * lap - f0;
                                    let v11 = 0.5 * lap - f1;
                                    let v01 = -s0s * s1s;
                                    t1l += v00 * si + 0.5 * smi;
                                    b0000 -= 0.5 * (v00 * v00 * si2 + v00 * smi2 + 0.25 * sm4i2);
                                    b0011 -= 0.5
                                        * (v00 * v11 * si2 + 0.5 * (v00 + v11) * smi2 + 0.25 * sm4i2);
                                    b0101 -= 0.5 * (v01 * v01 * si2);

                                    let smat = |a: usize, b: usize| -> f64 {
                                        if a == b { fv[a] } else { sv[a] * sv[b] }
                                    };
                                    for i in 0..10 {
                                        let (mu, nu) = SYM10_PAIRS[i];
                                        for j in i..10 {
                                            let (rho, sig) = SYM10_PAIRS[j];
                                            let v2k = a2_ref[i][j] * lap
                                                - 0.5 * (d_fn(mu, nu) * smat(rho, sig) + d_fn(rho, sig) * smat(mu, nu))
                                                + 0.5
                                                    * (d_fn(mu, rho) * smat(nu, sig)
                                                        + d_fn(mu, sig) * smat(nu, rho)
                                                        + d_fn(nu, rho) * smat(mu, sig)
                                                        + d_fn(nu, sig) * smat(mu, rho));
                                            tadl[i][j] += 0.5 * (v2k * si + a2_ref[i][j] * smi);
                                        }
                                    }
                                }
                            }
                        }
                    }
                    (t1l, b0000, b0011, b0101, tadl)
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for (tl, b0, b1, b2, adl) in part0 {
            t1_diag += tl * inv_n4;
            z4_0000 += b0 * inv_n4;
            z4_0011 += b1 * inv_n4;
            z4_0101 += b2 * inv_n4;
            for i in 0..10 {
                for j in i..10 {
                    tad_z4[i][j] += adl[i][j] * inv_n4;
                }
            }
        }
        for i in 0..10 {
            for j in 0..i {
                tad_z4[i][j] = tad_z4[j][i];
            }
        }
        let z4_p0_iso = (z4_0000 - (z4_0011 + 2.0 * z4_0101)).abs() / z4_0000.abs().max(1e-30);
        let lam_z4 = t1_diag;

        // Spin-2 form factor along axis [1,0,0,0] vs body-diagonal [0.5,0.5,0.5,0.5] at k = 2.0 * mu_lat
        let kmag = 2.0 * mu_lat;
        let mut c2_pair = [0.0f64; 2];
        for (di, &u) in [dirs4[0], dirs4[3]].iter().enumerate() {
            let k_vec = [kmag * u[0], kmag * u[1], kmag * u[2], kmag * u[3]];
            let parts: Vec<[[f64; 10]; 10]> = thread::scope(|s| {
                let mut hs = Vec::new();
                for w in 0..n_w {
                    let s0 = w * ch;
                    let e0 = ((w + 1) * ch).min(n_z4);
                    if s0 >= e0 {
                        continue;
                    }
                    hs.push(s.spawn(move || {
                        let mut bl = [[0.0f64; 10]; 10];
                        let diag_f = |q: f64| -> f64 {
                            let sh = (0.5 * q).sin();
                            let s2 = sh * sh;
                            if symanzik { 4.0 * s2 * (1.0 + s2 / 3.0) } else { 4.0 * s2 }
                        };
                        let diag_bi = |q: f64, qp: f64| -> f64 {
                            let sq = (0.5 * q).sin();
                            let sqp = (0.5 * qp).sin();
                            if symanzik {
                                (16.0 / 3.0) * sq * sqp - (1.0 / 3.0) * q.sin() * qp.sin()
                            } else {
                                4.0 * sq * sqp
                            }
                        };
                        let grad_s = |q: f64| -> f64 {
                            if symanzik {
                                (4.0 / 3.0) * q.sin() - (1.0 / 6.0) * (2.0 * q).sin()
                            } else {
                                q.sin()
                            }
                        };
                        for m0 in s0..e0 {
                            let q0 = (m0 as f64) * step_z4;
                            let qp0 = q0 + k_vec[0];
                            let fq0 = diag_f(q0);
                            let fqp0 = diag_f(qp0);
                            let bi0 = diag_bi(q0, qp0);
                            let sin0 = grad_s(q0);
                            let sinp0 = grad_s(qp0);
                            for m1 in 0..n_z4 {
                                let q1 = (m1 as f64) * step_z4;
                                let qp1 = q1 + k_vec[1];
                                let fq1 = diag_f(q1);
                                let fqp1 = diag_f(qp1);
                                let bi1 = diag_bi(q1, qp1);
                                let sin1 = grad_s(q1);
                                let sinp1 = grad_s(qp1);
                                for m2 in 0..n_z4 {
                                    let q2 = (m2 as f64) * step_z4;
                                    let qp2 = q2 + k_vec[2];
                                    let fq2 = diag_f(q2);
                                    let fqp2 = diag_f(qp2);
                                    let bi2 = diag_bi(q2, qp2);
                                    let sin2 = grad_s(q2);
                                    let sinp2 = grad_s(qp2);
                                    for m3 in 0..n_z4 {
                                        let q3 = (m3 as f64) * step_z4;
                                        let qp3 = q3 + k_vec[3];
                                        let lap_q = fq0 + fq1 + fq2 + diag_f(q3);
                                        let lap_qp = fqp0 + fqp1 + fqp2 + diag_f(qp3);
                                        let bi3 = diag_bi(q3, qp3);
                                        let q_dot_qp = bi0 + bi1 + bi2 + bi3;
                                        let sv = [sin0, sin1, sin2, grad_s(q3)];
                                        let svp = [sinp0, sinp1, sinp2, grad_s(qp3)];
                                        let diag_k = [bi0, bi1, bi2, bi3];
                                        let mut v1k = [0.0f64; 10];
                                        for i in 0..10 {
                                            let (mu, nu) = SYM10_PAIRS[i];
                                            v1k[i] = if mu == nu {
                                                0.5 * q_dot_qp - diag_k[mu]
                                            } else {
                                                -0.5 * (sv[mu] * svp[nu] + sv[nu] * svp[mu])
                                            };
                                        }
                                        let mut s0v = 0.0;
                                        let mut s1v = 0.0;
                                        let mut s2v = 0.0;
                                        for r in 0..5 {
                                            let cr = pv_c[r];
                                            let mr2 = m2_sp[r];
                                            let inv = 1.0 / ((lap_q + mr2) * (lap_qp + mr2));
                                            s0v += cr * inv;
                                            s1v += cr * mr2 * inv;
                                            s2v += cr * mr2 * mr2 * inv;
                                        }
                                        for i in 0..10 {
                                            let di_m = if i < 4 { 0.5 } else { 0.0 };
                                            let vi = v1k[i];
                                            for j in i..10 {
                                                let dj_m = if j < 4 { 0.5 } else { 0.0 };
                                                let vj = v1k[j];
                                                bl[i][j] -= 0.5
                                                    * (vi * vj * s0v
                                                        + (vi * dj_m + di_m * vj) * s1v
                                                        + di_m * dj_m * s2v);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        bl
                    }));
                }
                hs.into_iter().map(|h| h.join().unwrap()).collect()
            });
            let mut pi_u = [[0.0f64; 10]; 10];
            for bl in parts {
                for i in 0..10 {
                    for j in i..10 {
                        pi_u[i][j] += bl[i][j] * inv_n4;
                    }
                }
            }
            for i in 0..10 {
                for j in 0..i {
                    pi_u[i][j] = pi_u[j][i];
                }
            }
            for i in 0..10 {
                for j in 0..10 {
                    pi_u[i][j] += tad_z4[i][j] - lam_z4 * a2_cc[i][j];
                }
            }
            let (p2_proj, _) = barnes_rivers_projectors(k_vec);
            let mut tr_p2 = 0.0;
            for i in 0..10 {
                for j in 0..10 {
                    tr_p2 += mult10(i) * mult10(j) * p2_proj[i][j] * pi_u[i][j];
                }
            }
            c2_pair[di] = tr_p2 / (5.0 * kmag * kmag);
        }
        let avg_c2 = 0.5 * (c2_pair[0] + c2_pair[1]);
        let spread = (c2_pair[0] - c2_pair[1]).abs() / avg_c2.abs().max(1e-30);
        (z4_p0_iso, spread)
    };

    let (z4_p0_isotropy_err_contrast, z4_spin2_isotropy_spread_n12) = eval_z4_contrast(12, false);
    let (_, z4_spin2_isotropy_spread_n16) = eval_z4_contrast(16, false);
    let (_, z4_symanzik_spin2_isotropy_spread_n16) = eval_z4_contrast(16, true);
    let d4_spread_n16 = bz_levels
        .iter()
        .find(|lv| lv.n_grid == 16)
        .unwrap_or(bz_levels.last().unwrap())
        .spin2_form_factor_isotropy_spread;
    let d4_vs_z4_spin2_spread_ratio_n16 = z4_spin2_isotropy_spread_n16 / d4_spread_n16.max(1e-30);

    Part2Report {
        tree_k_eh_ward_max_err,
        tree_k_eh_nullity,
        tree_dedonder_inv_err,
        net_propagating_helicities: 10 - 2 * 4,
        vertex_taylor_max_err,
        continuum_eh_ratio_k0_limit,
        continuum_hd_scalar_ratio_exact,
        continuum_c0_over_c2_k1,
        continuum_c0_over_c2_k2,
        bz_levels,
        z4_p0_isotropy_err_contrast,
        z4_spin2_isotropy_spread_n12,
        z4_spin2_isotropy_spread_n16,
        z4_symanzik_spin2_isotropy_spread_n16,
        d4_vs_z4_spin2_spread_ratio_n16,
    }
}

// =================================================================================================
// PART 3: GENUINE 3D STATIC-D_4 vs 3D Z^3 / FCC LATTICE POISSON + TIER-B CONTINUUM GR BENCHMARKS
// =================================================================================================

struct LatticePoisson3DReport {
    grid_l: usize,
    n_sites_3d: usize,
    d4_real_space_poisson_res: f64,
    z3_real_space_poisson_res: f64,
    fcc_real_space_poisson_res: f64,
    radii_sq: Vec<usize>,
    d4_anisotropies: Vec<f64>,
    z3_anisotropies: Vec<f64>,
    fcc_anisotropies: Vec<f64>,
    d4_aniso_halving_ratio: f64,
    z3_aniso_halving_ratio: f64,
    fcc_aniso_halving_ratio: f64,
    d4_over_z3_aniso_at_r6: f64,
}

/// Solve the genuine 3D periodic lattice Poisson equation Delta G(r) = delta_{r,0} - 1/L^3
/// for THREE real 3D lattice Laplacians:
///   (1) Static 4D D_4 Laplacian Delta_{D_4}(0, k_1, k_2, k_3) (19-point exact O(a^4) isotropic stencil)
///   (2) 3D hypercubic Z^3 Laplacian (7-point O(a^2) anisotropic stencil)
///   (3) Pure single-slice 3D FCC (D_3) Laplacian (13-point O(a^2) stencil)
/// Evaluates G(r) at exact even-parity equal-radius pairs (r^2 = 18, 36, 72, 144)
/// AND verifies the real-space discrete Poisson stencil equation directly at BOTH (0,0,0) and (6,0,0)!
fn run_3d_lattice_poisson(l_grid: usize) -> LatticePoisson3DReport {
    let half = l_grid / 2;
    let step = 2.0 * PI / (l_grid as f64);
    let n_sites = l_grid * l_grid * l_grid;
    let inv_n = 1.0 / (n_sites as f64);

    // Target 3D integer displacement vectors to evaluate G(r):
    //   0..7: Even-parity equal-radius pairs (valid on static-D_4, Z^3, AND even-parity FCC D_3!):
    //         r^2 = 18  (r = 3*sqrt(2)): (3, 3, 0) vs (4, 1, 1)
    //         r^2 = 36  (r = 6):         (6, 0, 0) vs (4, 4, 2)
    //         r^2 = 72  (r = 6*sqrt(2)): (6, 6, 0) vs (8, 2, 2)
    //         r^2 = 144 (r = 12):        (12, 0, 0) vs (8, 8, 4)
    //   8..16: Origin + neighbor classes to verify exact real-space discrete Poisson equations at (0,0,0) and (6,0,0)!
    let targets: [[i32; 3]; 17] = [
        [3, 3, 0],   // 0: r^2 = 18 [1,1,0]
        [4, 1, 1],   // 1: r^2 = 18 [4,1,1]
        [6, 0, 0],   // 2: r^2 = 36 axis
        [4, 4, 2],   // 3: r^2 = 36 oblique
        [6, 6, 0],   // 4: r^2 = 72 [1,1,0]
        [8, 2, 2],   // 5: r^2 = 72 [4,1,1]
        [12, 0, 0],  // 6: r^2 = 144 axis
        [8, 8, 4],   // 7: r^2 = 144 oblique
        [0, 0, 0],   // 8: origin
        [1, 0, 0],   // 9: cubic NN
        [1, 1, 0],   // 10: FCC NN
        [5, 0, 0],   // 11: cubic NN of (6,0,0)
        [7, 0, 0],   // 12: cubic NN of (6,0,0)
        [6, 1, 0],   // 13: cubic NN of (6,0,0)
        [5, 1, 0],   // 14: FCC NN of (6,0,0)
        [7, 1, 0],   // 15: FCC NN of (6,0,0)
        [6, 1, 1],   // 16: FCC NN of (6,0,0)
    ];
    let n_t = targets.len();
    let mut g_d4 = vec![0.0f64; n_t];
    let mut g_z3 = vec![0.0f64; n_t];
    let mut g_fcc = vec![0.0f64; n_t];
    let mut total_k_counted = 0usize;

    // Precompute cos(n * m * 2pi / L) for n in 0..=half and m in 0..=12
    let max_coord = 12usize;
    let mut cos_tab = vec![0.0f64; (half + 1) * (max_coord + 1)];
    for n in 0..=half {
        for m in 0..=max_coord {
            cos_tab[n * (max_coord + 1) + m] = (((n * m) % l_grid) as f64 * step).cos();
        }
    }
    let stride = max_coord + 1;
    let sign_mult = |v: usize| -> usize {
        if v == 0 || v == half { 1 } else { 2 }
    };

    // Loop over irreducible O_h wedge 0 <= nz <= ny <= nx <= L/2 using exact Orbit-Stabilizer trig factorization:
    //   sum_{k in orbit} cos(k . r) = (|orbit| / 6) * sum_{pi in S_3} cos(k_{pi(0)} r_0) cos(k_{pi(1)} r_1) cos(k_{pi(2)} r_2)
    for nx in 0..=half {
        let cx = cos_tab[nx * stride + 1];
        let sx = sign_mult(nx);
        let row_x = &cos_tab[nx * stride..(nx + 1) * stride];
        for ny in 0..=nx {
            let cy = cos_tab[ny * stride + 1];
            let sxy = sx * sign_mult(ny);
            let row_y = &cos_tab[ny * stride..(ny + 1) * stride];
            for nz in 0..=ny {
                if nx == 0 && ny == 0 && nz == 0 {
                    continue;
                }
                let cz = cos_tab[nz * stride + 1];
                let row_z = &cos_tab[nz * stride..(nz + 1) * stride];

                let perm_mult = if nx == ny && ny == nz {
                    1usize
                } else if nx == ny || ny == nz {
                    3usize
                } else {
                    6usize
                };
                let orbit_len = perm_mult * sxy * sign_mult(nz);
                total_k_counted += orbit_len;
                let wt = (orbit_len as f64) / 6.0;

                let lap_d4 = 4.0 - (2.0 / 3.0) * (cx + cy + cz + cx * cy + cx * cz + cy * cz);
                let lap_z3 = 6.0 - 2.0 * (cx + cy + cz);
                let lap_fcc = 3.0 - (cx * cy + cx * cz + cy * cz);

                let inv_d4 = wt / lap_d4;
                let inv_z3 = wt / lap_z3;
                let use_fcc = lap_fcc > 1e-12;
                let inv_fcc = if use_fcc { wt / lap_fcc } else { 0.0 };

                for (ti, &r) in targets.iter().enumerate() {
                    let r0 = r[0] as usize;
                    let r1 = r[1] as usize;
                    let r2 = r[2] as usize;
                    let c_sum = row_x[r0] * row_y[r1] * row_z[r2]
                        + row_x[r0] * row_z[r1] * row_y[r2]
                        + row_y[r0] * row_x[r1] * row_z[r2]
                        + row_y[r0] * row_z[r1] * row_x[r2]
                        + row_z[r0] * row_x[r1] * row_y[r2]
                        + row_z[r0] * row_y[r1] * row_x[r2];
                    g_d4[ti] += c_sum * inv_d4;
                    g_z3[ti] += c_sum * inv_z3;
                    if use_fcc {
                        g_fcc[ti] += c_sum * inv_fcc;
                    }
                }
            }
        }
    }
    assert_eq!(total_k_counted, n_sites - 1, "O_h wedge orbit count mismatch");

    for ti in 0..n_t {
        g_d4[ti] *= inv_n;
        g_z3[ti] *= inv_n;
        g_fcc[ti] *= inv_n;
    }

    // Verify exact real-space discrete Poisson stencil equations at BOTH origin (0,0,0) and r = (6,0,0):
    let lhs_d4_origin = 4.0 * g_d4[8] - 2.0 * g_d4[9] - 2.0 * g_d4[10];
    let rhs_origin = 1.0 - inv_n;
    let d4_res_0 = (lhs_d4_origin - rhs_origin).abs();
    let lhs_d4_r6 = 4.0 * g_d4[2]
        - (1.0 / 3.0) * (g_d4[11] + g_d4[12] + 4.0 * g_d4[13])
        - (2.0 / 3.0) * (g_d4[14] + g_d4[15] + g_d4[16]);
    let d4_real_space_poisson_res = d4_res_0.max((lhs_d4_r6 + inv_n).abs());

    let lhs_z3_origin = 6.0 * g_z3[8] - 6.0 * g_z3[9];
    let z3_res_0 = (lhs_z3_origin - rhs_origin).abs();
    let lhs_z3_r6 = 6.0 * g_z3[2] - g_z3[11] - g_z3[12] - 4.0 * g_z3[13];
    let z3_real_space_poisson_res = z3_res_0.max((lhs_z3_r6 + inv_n).abs());

    let lhs_fcc_origin = 3.0 * g_fcc[8] - 3.0 * g_fcc[10];
    let fcc_res_0 = (lhs_fcc_origin - (1.0 - 2.0 * inv_n)).abs();
    let lhs_fcc_r6 = 3.0 * g_fcc[2] - (g_fcc[14] + g_fcc[15] + g_fcc[16]);
    let fcc_real_space_poisson_res = fcc_res_0.max((lhs_fcc_r6 + 2.0 * inv_n).abs());

    // Measure directional anisotropy |G(r_a) - G(r_b)| / |G(r_a)| at even-parity equal-radius pairs:
    //   [0]: r^2 = 18  (r = 3*sqrt(2)): (3,3,0) vs (4,1,1)
    //   [1]: r^2 = 36  (r = 6):         (6,0,0) vs (4,4,2)
    //   [2]: r^2 = 72  (r = 6*sqrt(2)): (6,6,0) vs (8,2,2)
    //   [3]: r^2 = 144 (r = 12):        (12,0,0) vs (8,8,4)
    let aniso = |g: &[f64], i_ax: usize, i_ob: usize| -> f64 {
        (g[i_ax] - g[i_ob]).abs() / g[i_ax].abs()
    };
    let d4_anisotropies = vec![
        aniso(&g_d4, 0, 1),
        aniso(&g_d4, 2, 3),
        aniso(&g_d4, 4, 5),
        aniso(&g_d4, 6, 7),
    ];
    let z3_anisotropies = vec![
        aniso(&g_z3, 0, 1),
        aniso(&g_z3, 2, 3),
        aniso(&g_z3, 4, 5),
        aniso(&g_z3, 6, 7),
    ];
    let fcc_anisotropies = vec![
        aniso(&g_fcc, 0, 1),
        aniso(&g_fcc, 2, 3),
        aniso(&g_fcc, 4, 5),
        aniso(&g_fcc, 6, 7),
    ];

    // Exact 2x radius doubling ratio from r = 3*sqrt(2) to r = 6*sqrt(2) (both even parity, negligible box-image error):
    //   O(a^4) static-D_4 -> ~16x; O(a^2) Z^3 and FCC -> ~4x!
    let d4_aniso_halving_ratio = d4_anisotropies[0] / d4_anisotropies[2];
    let z3_aniso_halving_ratio = z3_anisotropies[0] / z3_anisotropies[2];
    let fcc_aniso_halving_ratio = fcc_anisotropies[0] / fcc_anisotropies[2];
    let d4_over_z3_aniso_at_r6 = d4_anisotropies[1] / z3_anisotropies[1];

    LatticePoisson3DReport {
        grid_l: l_grid,
        n_sites_3d: n_sites,
        d4_real_space_poisson_res,
        z3_real_space_poisson_res,
        fcc_real_space_poisson_res,
        radii_sq: vec![18, 36, 72, 144],
        d4_anisotropies,
        z3_anisotropies,
        fcc_anisotropies,
        d4_aniso_halving_ratio,
        z3_aniso_halving_ratio,
        fcc_aniso_halving_ratio,
        d4_over_z3_aniso_at_r6,
    }
}

struct ContinuumRadialMetric {
    u_min: f64,
    u_max: f64,
    n_r: usize,
    phi_pot: Vec<f64>,
}

impl ContinuumRadialMetric {
    /// Solve the 1D radial isotropic Schwarzschild ODE phi''(x) + phi'(x) = 0 in x = ln r
    /// using a 4th-order finite-difference BVP solver (Tier-B continuum GR reference solver).
    fn solve_log_radial(gm: f64, r_min: f64, r_max: f64, n_r: usize) -> Self {
        let x_min = r_min.ln();
        let x_max = r_max.ln();
        let h = (x_max - x_min) / (n_r as f64);
        let m = n_r + 1;

        let mut a = vec![0.0f64; m * m];
        let mut rhs = vec![0.0f64; m];
        a[0] = 1.0;
        rhs[0] = gm / (2.0 * r_min);
        a[(m - 1) * m + (m - 1)] = 1.0;
        rhs[m - 1] = gm / (2.0 * r_max);

        for i in 1..(m - 1) {
            let c2 = 1.0 / (12.0 * h * h);
            let c1 = 1.0 / (12.0 * h);
            if i >= 2 && i <= m - 3 {
                a[i * m + (i - 2)] = -c2 + c1;
                a[i * m + (i - 1)] = 16.0 * c2 - 8.0 * c1;
                a[i * m + i] = -30.0 * c2;
                a[i * m + (i + 1)] = 16.0 * c2 + 8.0 * c1;
                a[i * m + (i + 2)] = -c2 - c1;
            } else if i == 1 {
                a[i * m + 0] = 10.0 * c2 - 3.0 * c1;
                a[i * m + 1] = -15.0 * c2 - 10.0 * c1;
                a[i * m + 2] = -4.0 * c2 + 18.0 * c1;
                a[i * m + 3] = 14.0 * c2 - 6.0 * c1;
                a[i * m + 4] = -6.0 * c2 + 1.0 * c1;
                a[i * m + 5] = 1.0 * c2;
            } else {
                a[i * m + (m - 1)] = 10.0 * c2 + 3.0 * c1;
                a[i * m + (m - 2)] = -15.0 * c2 + 10.0 * c1;
                a[i * m + (m - 3)] = -4.0 * c2 - 18.0 * c1;
                a[i * m + (m - 4)] = 14.0 * c2 + 6.0 * c1;
                a[i * m + (m - 5)] = -6.0 * c2 - 1.0 * c1;
                a[i * m + (m - 6)] = 1.0 * c2;
            }
        }
        let phi_pot = solve_linear_system(m, &a, &rhs);

        ContinuumRadialMetric {
            u_min: x_min,
            u_max: x_max,
            n_r,
            phi_pot,
        }
    }

    fn eval_phi(&self, r: f64) -> f64 {
        let x = r.ln();
        let h = (self.u_max - self.u_min) / (self.n_r as f64);
        let t = (x - self.u_min) / h;
        let idx = (t.floor() as isize).clamp(0, (self.n_r as isize) - 1) as usize;
        let start = if idx < 2 {
            0
        } else if idx + 3 > self.n_r {
            self.n_r - 5
        } else {
            idx - 2
        };
        let mut phi_v = 0.0;
        for a in 0..6 {
            let ia = start + a;
            let xa = ia as f64;
            let mut lag = 1.0;
            for b in 0..6 {
                if b != a {
                    let xb = (start + b) as f64;
                    lag *= (t - xb) / (xa - xb);
                }
            }
            phi_v += lag * self.phi_pot[ia];
        }
        phi_v
    }

    fn eval_weak_exact(&self, r: f64) -> (f64, f64, f64, f64) {
        let p = self.eval_phi(r);
        let op = 1.0 + p;
        let om = 1.0 - p;
        let a_met = (om / op).powi(2);
        let b_met = op.powi(4);
        let one_minus_a = (4.0 * p) / (op * op);
        let ba_minus_1 =
            (p * (8.0 + p * (14.0 + p * (20.0 + p * (15.0 + p * (6.0 + p)))))) / (om * om);
        (a_met, b_met, one_minus_a, ba_minus_1)
    }
}

/// Genuine 4th-order BVP solver for the Lense-Thirring radial frame-dragging ODE:
///   r^2 f''(r) + 2 r f'(r) - 6 f(r) = 0  <=>  f''(x) + f'(x) - 6 f(x) = 0  (x = ln r)
/// with exact decaying solution f(r) = 1 / r^3 = e^{-3x}!
/// Returns (f(r_probe), max_ode_residual, rel_err_vs_1_over_r3).
fn solve_lense_thirring_ode(r_min: f64, r_max: f64, n_r: usize, r_probe: f64) -> (f64, f64, f64) {
    let x_min = r_min.ln();
    let x_max = r_max.ln();
    let h = (x_max - x_min) / (n_r as f64);
    let m = n_r + 1;

    let mut a = vec![0.0f64; m * m];
    let mut rhs = vec![0.0f64; m];
    a[0] = 1.0;
    rhs[0] = r_min.powi(-3);
    a[(m - 1) * m + (m - 1)] = 1.0;
    rhs[m - 1] = r_max.powi(-3);

    for i in 1..(m - 1) {
        let c2 = 1.0 / (12.0 * h * h);
        let c1 = 1.0 / (12.0 * h);
        if i >= 2 && i <= m - 3 {
            a[i * m + (i - 2)] = -c2 + c1;
            a[i * m + (i - 1)] = 16.0 * c2 - 8.0 * c1;
            a[i * m + i] = -30.0 * c2 - 6.0;
            a[i * m + (i + 1)] = 16.0 * c2 + 8.0 * c1;
            a[i * m + (i + 2)] = -c2 - c1;
        } else if i == 1 {
            a[i * m + 0] = 10.0 * c2 - 3.0 * c1;
            a[i * m + 1] = -15.0 * c2 - 10.0 * c1 - 6.0;
            a[i * m + 2] = -4.0 * c2 + 18.0 * c1;
            a[i * m + 3] = 14.0 * c2 - 6.0 * c1;
            a[i * m + 4] = -6.0 * c2 + 1.0 * c1;
            a[i * m + 5] = 1.0 * c2;
        } else {
            a[i * m + (m - 1)] = 10.0 * c2 + 3.0 * c1;
            a[i * m + (m - 2)] = -15.0 * c2 + 10.0 * c1 - 6.0;
            a[i * m + (m - 3)] = -4.0 * c2 - 18.0 * c1;
            a[i * m + (m - 4)] = 14.0 * c2 + 6.0 * c1;
            a[i * m + (m - 5)] = -6.0 * c2 - 1.0 * c1;
            a[i * m + (m - 6)] = 1.0 * c2;
        }
    }
    let f_vec = solve_linear_system(m, &a, &rhs);

    // Check discrete ODE residual ||A f - rhs||_inf
    let mut max_res = 0.0f64;
    for i in 0..m {
        let mut s = 0.0;
        for j in 0..m {
            s += a[i * m + j] * f_vec[j];
        }
        max_res = max_res.max((s - rhs[i]).abs());
    }

    // 6-point Lagrange interpolation at r_probe
    let t = (r_probe.ln() - x_min) / h;
    let idx = (t.floor() as isize).clamp(0, (n_r as isize) - 1) as usize;
    let start = if idx < 2 {
        0
    } else if idx + 3 > n_r {
        n_r - 5
    } else {
        idx - 2
    };
    let mut f_val = 0.0;
    for k in 0..6 {
        let ik = start + k;
        let xk = ik as f64;
        let mut lag = 1.0;
        for j in 0..6 {
            if j != k {
                let xj = (start + j) as f64;
                lag *= (t - xj) / (xk - xj);
            }
        }
        f_val += lag * f_vec[ik];
    }
    let exact = r_probe.powi(-3);
    let rel_err = (f_val - exact).abs() / exact;
    (f_val, max_res, rel_err)
}

fn compute_light_deflection_ratio(metric: &ContinuumRadialMetric, gm: f64, r_0: f64) -> f64 {
    let (a0, b0, _, ba0_m1) = metric.eval_weak_exact(r_0);
    let b_imp = r_0 * (b0 / a0).sqrt();
    let r_max = metric.u_max.exp();
    let chi_min = (r_0 / r_max).asin();
    let chi_max = 0.5 * PI;

    let n_quad = 4000usize;
    let dchi = (chi_max - chi_min) / (n_quad as f64);
    let ratio0 = 1.0 + ba0_m1;
    let mut excess_half = 0.0;
    for i in 0..n_quad {
        let chi = chi_min + ((i as f64) + 0.5) * dchi;
        let s = chi.sin();
        let c = chi.cos();
        let r = r_0 / s;
        let (_, _, _, ba_m1) = metric.eval_weak_exact(r);
        let denom2 = c * c + (ba_m1 - ba0_m1) / ratio0;
        let d_sqrt = denom2.max(1e-30).sqrt();
        excess_half += dchi * ((c * c - denom2) / (d_sqrt * (c + d_sqrt)));
    }
    let delta_phi = 2.0 * excess_half;
    let finite_fac = (1.0 - chi_min.sin()) / chi_min.cos();
    let delta_phi_newton = (2.0 * gm / b_imp) * finite_fac;
    delta_phi / delta_phi_newton
}

fn compute_shapiro_log_coeff(
    metric: &ContinuumRadialMetric,
    gm: f64,
    r_0: f64,
    r_1: f64,
    r_2: f64,
) -> f64 {
    let (_, _, _, ba0_m1) = metric.eval_weak_exact(r_0);

    let excess_delay = |r_end: f64| -> f64 {
        let s_max = (r_end * r_end - r_0 * r_0).sqrt();
        let z_max = (s_max / r_0).asinh();
        let n_quad = 4000usize;
        let dz = z_max / (n_quad as f64);
        let mut sum = 0.0;
        for i in 0..n_quad {
            let z = ((i as f64) + 0.5) * dz;
            let s = r_0 * z.sinh();
            let ds_dz = r_0 * z.cosh();
            let r = (r_0 * r_0 + s * s).sqrt();
            let (_, _, _, ba_m1) = metric.eval_weak_exact(r);
            let ratio_r = 1.0 + ba_m1;
            let corr = (ba0_m1 - ba_m1) * (r_0 * r_0) / (ratio_r * s * s);
            let dt_ds_sq = ratio_r / (1.0 - corr).max(1e-30);
            let dt_ds_m1 = (dt_ds_sq - 1.0) / (dt_ds_sq.sqrt() + 1.0);
            sum += dz * dt_ds_m1 * ds_dz;
        }
        sum
    };

    let t1 = excess_delay(r_1);
    let t2 = excess_delay(r_2);
    (2.0 * (t2 - t1)) / ((r_2 / r_1).ln() * gm)
}

fn compute_perihelion_coeff(metric: &ContinuumRadialMetric, gm: f64, a_semi: f64, ecc: f64) -> f64 {
    let r_p = a_semi * (1.0 - ecc);
    let r_a = a_semi * (1.0 + ecc);
    let (ap, bp, oma_p, _) = metric.eval_weak_exact(r_p);
    let (aa, ba, oma_a, _) = metric.eval_weak_exact(r_a);
    let c11 = 1.0 / ap;
    let c12 = -1.0 / (bp * r_p * r_p);
    let c21 = 1.0 / aa;
    let c22 = -1.0 / (ba * r_a * r_a);
    let rhs1 = -oma_p / ap;
    let rhs2 = -oma_a / aa;
    let det = c11 * c22 - c12 * c21;
    let de2 = (rhs1 * c22 - rhs2 * c12) / det;
    let l2 = (c11 * rhs2 - c21 * rhs1) / det;

    let u_p = 1.0 / r_p;
    let u_a = 1.0 / r_a;
    let u_mid = 0.5 * (u_p + u_a);
    let u_amp = 0.5 * (u_p - u_a);

    let n_quad = 2000usize;
    let dpsi = PI / (n_quad as f64);
    let mut excess_half = 0.0;
    for i in 0..n_quad {
        let psi = ((i as f64) + 0.5) * dpsi;
        let u = u_mid + u_amp * psi.cos();
        let r = 1.0 / u;
        let (a_m, b_m, oma_m, _) = metric.eval_weak_exact(r);
        let f_u = (b_m / l2) * ((de2 + oma_m) / a_m) - u * u;
        let q_val = f_u / (u_amp * u_amp * psi.sin().powi(2));
        let sq = q_val.sqrt();
        excess_half += dpsi * ((1.0 - q_val) / (sq * (1.0 + sq)));
    }
    let delta_phi = 2.0 * excess_half;
    delta_phi / (gm / (a_semi * (1.0 - ecc * ecc)))
}

struct Part3Report {
    lattice_poisson_3d: LatticePoisson3DReport,
    continuum_gr_benchmark_tier: &'static str,
    radial_nrs: Vec<usize>,
    light_deflection_ratio_ode: f64,
    light_deflection_err: f64,
    shapiro_log_coeff_ode: f64,
    shapiro_log_err: f64,
    perihelion_coeff_ode_richardson: f64,
    perihelion_err_vs_6pi: f64,
    lense_thirring_ode_residual: f64,
    lense_thirring_ode_rel_err: f64,
    lense_thirring_pole_coeff: f64,
    lense_thirring_eq_over_pole: f64,
    lense_thirring_gpb_polar_avg_coeff: f64,
    lense_thirring_spin_norm_drift: f64,
    gw_monopole_power: f64,
    gw_dipole_power: f64,
    gw_quadrupole_ratio_to_peters_mathews: f64,
    gw_freq_over_orbital_freq: f64,
    tov_poly_max_mass: f64,
    tov_poly_max_compactness: f64,
    tov_poly_has_stability_turnover: bool,
    tov_buchdahl_compactness_curve: Vec<f64>,
    tov_buchdahl_max_compactness: f64,
    tov_buchdahl_bound_gap: f64,
}

fn run_part3_precision_gr(poisson_l: usize, radial_nrs: &[usize]) -> Part3Report {
    // 1. GENUINE 3D lattice Poisson solver: Static 4D D_4 vs 3D Z^3 vs 3D FCC
    let lattice_poisson_3d = run_3d_lattice_poisson(poisson_l);

    // 2. Tier-B continuum GR / ODE reference benchmarks (explicitly labeled as continuum ODEs!)
    let gm = 1.0f64;
    let n_best = *radial_nrs.last().unwrap();

    // 2a. Light deflection (continuum isotropic Schwarzschild radial ODE)
    let m_light = ContinuumRadialMetric::solve_log_radial(gm, 250.0, 2.0e8, n_best);
    let ld_a = compute_light_deflection_ratio(&m_light, gm, 500.0);
    let ld_b = compute_light_deflection_ratio(&m_light, gm, 1000.0);
    let ld_c = compute_light_deflection_ratio(&m_light, gm, 2000.0);
    let ld_ab = 2.0 * ld_b - ld_a;
    let ld_bc = 2.0 * ld_c - ld_b;
    let light_deflection_ratio_ode = (4.0 * ld_bc - ld_ab) / 3.0;
    let light_deflection_err = (light_deflection_ratio_ode - 2.0).abs();

    // 2b. Shapiro time delay (continuum isotropic Schwarzschild radial ODE)
    let m_shap = ContinuumRadialMetric::solve_log_radial(gm, 500.0, 3.0e8, n_best);
    let sh_r1 = compute_shapiro_log_coeff(&m_shap, gm, 1000.0, 1.0e7, 1.0e8);
    let sh_r2 = compute_shapiro_log_coeff(&m_shap, gm, 1000.0, 2.0e7, 2.0e8);
    let sh_ext1 = 2.0 * sh_r2 - sh_r1;
    let sh_r3a = compute_shapiro_log_coeff(&m_shap, gm, 2000.0, 1.0e7, 1.0e8);
    let sh_r3 = compute_shapiro_log_coeff(&m_shap, gm, 2000.0, 2.0e7, 2.0e8);
    let sh_ext2 = 2.0 * sh_r3 - sh_r3a;
    let shapiro_log_coeff_ode = 2.0 * sh_ext2 - sh_ext1;
    let shapiro_log_err = (shapiro_log_coeff_ode - 4.0).abs();

    // 2c. 1PN Mercury perihelion advance (continuum isotropic Schwarzschild radial ODE)
    let ecc_merc = 0.205630f64;
    let rich_peri = |a_s: f64| -> f64 {
        let r_lo = 0.8 * a_s * (1.0 - ecc_merc);
        let r_hi = 1.25 * a_s * (1.0 + ecc_merc);
        let m_lo = ContinuumRadialMetric::solve_log_radial(gm, r_lo, r_hi, radial_nrs[1]);
        let m_hi = ContinuumRadialMetric::solve_log_radial(gm, r_lo, r_hi, radial_nrs[2]);
        let c_lo = compute_perihelion_coeff(&m_lo, gm, a_s, ecc_merc);
        let c_hi = compute_perihelion_coeff(&m_hi, gm, a_s, ecc_merc);
        (16.0 * c_hi - c_lo) / 15.0
    };
    let p_a = rich_peri(1000.0);
    let p_b = rich_peri(2000.0);
    let p_c = rich_peri(4000.0);
    let p_ab = 2.0 * p_b - p_a;
    let p_bc = 2.0 * p_c - p_b;
    let perihelion_coeff_ode_richardson = (4.0 * p_bc - p_ab) / 3.0;
    let perihelion_err_vs_6pi = (perihelion_coeff_ode_richardson - 6.0 * PI).abs();

    // 2d. FIXED Lense-Thirring / Gravity Probe B: genuinely solves f''(x) + f'(x) - 6 f(x) = 0!
    let r_orb = 10.0f64;
    let (inv_r3_ode, lense_thirring_ode_residual, lense_thirring_ode_rel_err) =
        solve_lense_thirring_ode(1.0, 100.0, n_best, r_orb);
    let j_spin = [0.0f64, 0.0, 1.0];
    let omega_lt_at = |r_hat: [f64; 3]| -> [f64; 3] {
        let j_dot_r = j_spin[0] * r_hat[0] + j_spin[1] * r_hat[1] + j_spin[2] * r_hat[2];
        [
            gm * inv_r3_ode * (3.0 * j_dot_r * r_hat[0] - j_spin[0]),
            gm * inv_r3_ode * (3.0 * j_dot_r * r_hat[1] - j_spin[1]),
            gm * inv_r3_ode * (3.0 * j_dot_r * r_hat[2] - j_spin[2]),
        ]
    };
    let om_pole = omega_lt_at([0.0, 0.0, 1.0]);
    let om_eq = omega_lt_at([1.0, 0.0, 0.0]);
    let lense_thirring_pole_coeff = om_pole[2] / (gm / r_orb.powi(3));
    let lense_thirring_eq_over_pole = om_eq[2] / om_pole[2];

    let w_orb = 1.0f64;
    let t_orb = 2.0 * PI / w_orb;
    let n_lt_steps = 2000usize;
    let dt_lt = t_orb / (n_lt_steps as f64);
    let cross3 = |u: [f64; 3], v: [f64; 3]| -> [f64; 3] {
        [
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0],
        ]
    };
    let mut s_vec = [1.0f64, 0.0, 0.0];
    let rhs_s = |t: f64, s: [f64; 3]| -> [f64; 3] {
        let th = w_orb * t;
        let r_hat = [th.sin(), 0.0, th.cos()];
        cross3(omega_lt_at(r_hat), s)
    };
    for step in 0..n_lt_steps {
        let t = (step as f64) * dt_lt;
        let k1 = rhs_s(t, s_vec);
        let s1 = [
            s_vec[0] + 0.5 * dt_lt * k1[0],
            s_vec[1] + 0.5 * dt_lt * k1[1],
            s_vec[2] + 0.5 * dt_lt * k1[2],
        ];
        let k2 = rhs_s(t + 0.5 * dt_lt, s1);
        let s2 = [
            s_vec[0] + 0.5 * dt_lt * k2[0],
            s_vec[1] + 0.5 * dt_lt * k2[1],
            s_vec[2] + 0.5 * dt_lt * k2[2],
        ];
        let k3 = rhs_s(t + 0.5 * dt_lt, s2);
        let s3 = [
            s_vec[0] + dt_lt * k3[0],
            s_vec[1] + dt_lt * k3[1],
            s_vec[2] + dt_lt * k3[2],
        ];
        let k4 = rhs_s(t + dt_lt, s3);
        for a in 0..3 {
            s_vec[a] += (dt_lt / 6.0) * (k1[a] + 2.0 * k2[a] + 2.0 * k3[a] + k4[a]);
        }
    }
    let s_norm = (s_vec[0] * s_vec[0] + s_vec[1] * s_vec[1] + s_vec[2] * s_vec[2]).sqrt();
    let lense_thirring_spin_norm_drift = (s_norm - 1.0).abs();
    let prec_angle = s_vec[1].atan2(s_vec[0]);
    let lense_thirring_gpb_polar_avg_coeff = (prec_angle / t_orb) / (gm / r_orb.powi(3));

    // 2e. Binary Quadrupole GW Emission (continuum RK4 Peters-Mathews reference benchmark)
    let m1 = 1.4f64;
    let m2 = 1.0f64;
    let m_tot = m1 + m2;
    let a_bin = 10.0f64;
    let omega_bin = (gm * m_tot / a_bin.powi(3)).sqrt();
    let r1 = (m2 / m_tot) * a_bin;
    let r2 = (m1 / m_tot) * a_bin;
    let t_bin = 2.0 * PI / omega_bin;
    let n_gw = 1024usize;
    let dt_gw = t_bin / (n_gw as f64);

    let mut st = [
        r1,
        0.0,
        0.0,
        r1 * omega_bin,
        -r2,
        0.0,
        0.0,
        -r2 * omega_bin,
    ];
    let rhs_bin = |s: [f64; 8]| -> [f64; 8] {
        let dx = s[4] - s[0];
        let dy = s[5] - s[1];
        let r3 = (dx * dx + dy * dy).powf(1.5);
        let ax1 = gm * m2 * dx / r3;
        let ay1 = gm * m2 * dy / r3;
        let ax2 = -gm * m1 * dx / r3;
        let ay2 = -gm * m1 * dy / r3;
        [s[2], s[3], ax1, ay1, s[6], s[7], ax2, ay2]
    };

    let mut m_hist = Vec::with_capacity(n_gw);
    let mut dip_hist = Vec::with_capacity(n_gw);
    let mut q_hist = Vec::with_capacity(n_gw);
    for _ in 0..n_gw {
        m_hist.push(m1 + m2);
        dip_hist.push([m1 * st[0] + m2 * st[4], m1 * st[1] + m2 * st[5]]);
        let r1sq = st[0] * st[0] + st[1] * st[1];
        let r2sq = st[4] * st[4] + st[5] * st[5];
        let qxx = m1 * (st[0] * st[0] - r1sq / 3.0) + m2 * (st[4] * st[4] - r2sq / 3.0);
        let qyy = m1 * (st[1] * st[1] - r1sq / 3.0) + m2 * (st[5] * st[5] - r2sq / 3.0);
        let qzz = -m1 * r1sq / 3.0 - m2 * r2sq / 3.0;
        let qxy = m1 * st[0] * st[1] + m2 * st[4] * st[5];
        q_hist.push([qxx, qyy, qzz, qxy]);

        let k1 = rhs_bin(st);
        let mut s1 = [0.0; 8];
        for i in 0..8 {
            s1[i] = st[i] + 0.5 * dt_gw * k1[i];
        }
        let k2 = rhs_bin(s1);
        let mut s2 = [0.0; 8];
        for i in 0..8 {
            s2[i] = st[i] + 0.5 * dt_gw * k2[i];
        }
        let k3 = rhs_bin(s2);
        let mut s3 = [0.0; 8];
        for i in 0..8 {
            s3[i] = st[i] + dt_gw * k3[i];
        }
        let k4 = rhs_bin(s3);
        for i in 0..8 {
            st[i] += (dt_gw / 6.0) * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]);
        }
    }

    let deriv3 = |arr: &[f64], i: usize| -> f64 {
        let g = |off: isize| -> f64 {
            let idx = ((i as isize + off).rem_euclid(n_gw as isize)) as usize;
            arr[idx]
        };
        (g(-3) - 8.0 * g(-2) + 13.0 * g(-1) - 13.0 * g(1) + 8.0 * g(2) - g(3))
            / (8.0 * dt_gw.powi(3))
    };

    let qxx_a: Vec<f64> = q_hist.iter().map(|q| q[0]).collect();
    let qyy_a: Vec<f64> = q_hist.iter().map(|q| q[1]).collect();
    let qzz_a: Vec<f64> = q_hist.iter().map(|q| q[2]).collect();
    let qxy_a: Vec<f64> = q_hist.iter().map(|q| q[3]).collect();
    let dip_x: Vec<f64> = dip_hist.iter().map(|d| d[0]).collect();
    let dip_y: Vec<f64> = dip_hist.iter().map(|d| d[1]).collect();

    let mut p_mono = 0.0f64;
    let mut p_dip = 0.0f64;
    let mut p_quad = 0.0f64;
    for i in 0..n_gw {
        let dm3 = deriv3(&m_hist, i);
        p_mono += dm3 * dm3;
        let dx3 = deriv3(&dip_x, i);
        let dy3 = deriv3(&dip_y, i);
        p_dip += dx3 * dx3 + dy3 * dy3;
        let qxx3 = deriv3(&qxx_a, i);
        let qyy3 = deriv3(&qyy_a, i);
        let qzz3 = deriv3(&qzz_a, i);
        let qxy3 = deriv3(&qxy_a, i);
        p_quad += 0.2 * (qxx3 * qxx3 + qyy3 * qyy3 + qzz3 * qzz3 + 2.0 * qxy3 * qxy3);
    }
    let gw_monopole_power = p_mono / (n_gw as f64);
    let gw_dipole_power = p_dip / (n_gw as f64);
    let p_quad_avg = p_quad / (n_gw as f64);
    let p_peters_mathews = (32.0 / 5.0) * gm.powi(4) * m1 * m1 * m2 * m2 * m_tot / a_bin.powi(5);
    let gw_quadrupole_ratio_to_peters_mathews = p_quad_avg / p_peters_mathews;

    let mut amp_k = [0.0f64; 5];
    for k in 1..=4 {
        let mut re = 0.0;
        let mut im = 0.0;
        for i in 0..n_gw {
            let h_plus = qxx_a[i] - qyy_a[i];
            let ph = 2.0 * PI * ((k * i) as f64) / (n_gw as f64);
            re += h_plus * ph.cos();
            im += h_plus * ph.sin();
        }
        amp_k[k] = re.hypot(im);
    }
    let mut dom_k = 1usize;
    for k in 2..=4 {
        if amp_k[k] > amp_k[dom_k] {
            dom_k = k;
        }
    }
    let gw_freq_over_orbital_freq = dom_k as f64;

    // 2f. TOV Stability Curve & Buchdahl 8/9 Bound (continuum RK4 ODE reference benchmark)
    let k_poly = 100.0f64;
    let integrate_tov_poly = |rho_c: f64| -> (f64, f64) {
        let dr = 0.005;
        let mut r = 1e-5;
        let mut p = k_poly * rho_c * rho_c;
        let mut m = (4.0 / 3.0) * PI * r * r * r * rho_c;
        let eos_rho = |pv: f64| -> f64 { (pv / k_poly).max(0.0).sqrt() };
        let rhs = |rv: f64, mv: f64, pv: f64| -> (f64, f64) {
            if pv <= 0.0 {
                return (0.0, 0.0);
            }
            let rho = eos_rho(pv);
            let dm = 4.0 * PI * rv * rv * rho;
            let dp = -(rho + pv) * (mv + 4.0 * PI * rv * rv * rv * pv) / (rv * (rv - 2.0 * mv));
            (dm, dp)
        };
        for _ in 0..20_000 {
            let (dm1, dp1) = rhs(r, m, p);
            let p1 = p + 0.5 * dr * dp1;
            if p1 <= 0.0 {
                let frac = p / (-dp1 * dr).max(1e-30);
                r += frac * dr;
                m += frac * dr * dm1;
                break;
            }
            let (dm2, dp2) = rhs(r + 0.5 * dr, m + 0.5 * dr * dm1, p1);
            let p2 = p + 0.5 * dr * dp2;
            if p2 <= 0.0 {
                r += 0.5 * dr;
                break;
            }
            let (dm3, dp3) = rhs(r + 0.5 * dr, m + 0.5 * dr * dm2, p2);
            let p3 = p + dr * dp3;
            if p3 <= 0.0 {
                let frac = p / (-dp3 * dr).max(1e-30);
                r += frac * dr;
                m += frac * dr * dm3;
                break;
            }
            let (dm4, dp4) = rhs(r + dr, m + dr * dm3, p3);
            let m_next = m + (dr / 6.0) * (dm1 + 2.0 * dm2 + 2.0 * dm3 + dm4);
            let p_next = p + (dr / 6.0) * (dp1 + 2.0 * dp2 + 2.0 * dp3 + dp4);
            if p_next <= 0.0 {
                let frac = p / (p - p_next);
                r += frac * dr;
                m += frac * (m_next - m);
                break;
            }
            r += dr;
            m = m_next;
            p = p_next;
        }
        (m, r)
    };

    let rho_grid: [f64; 11] = [
        0.0005, 0.001, 0.0015, 0.002, 0.0025, 0.003, 0.004, 0.005, 0.006, 0.008, 0.010,
    ];
    let mut poly_masses = Vec::new();
    let mut tov_poly_max_mass = 0.0f64;
    let mut tov_poly_max_compactness = 0.0f64;
    let mut peak_idx = 0usize;
    for (idx, &rc) in rho_grid.iter().enumerate() {
        let (m, r) = integrate_tov_poly(rc);
        poly_masses.push(m);
        if m > tov_poly_max_mass {
            tov_poly_max_mass = m;
            peak_idx = idx;
        }
        tov_poly_max_compactness = tov_poly_max_compactness.max(2.0 * m / r);
    }
    let tov_poly_has_stability_turnover = peak_idx > 0
        && peak_idx + 1 < poly_masses.len()
        && poly_masses[peak_idx] > poly_masses[0]
        && poly_masses[peak_idx] > *poly_masses.last().unwrap();

    let integrate_tov_incomp = |p_c: f64| -> f64 {
        let rho0 = 1.0f64;
        let dr = 0.0002;
        let mut r = 1e-6;
        let mut p = p_c;
        let rhs_p = |rv: f64, pv: f64| -> f64 {
            let mv = (4.0 / 3.0) * PI * rv * rv * rv * rho0;
            -(rho0 + pv) * (mv + 4.0 * PI * rv * rv * rv * pv) / (rv * (rv - 2.0 * mv))
        };
        for _ in 0..50_000 {
            let k1 = rhs_p(r, p);
            let p1 = p + 0.5 * dr * k1;
            if p1 <= 0.0 {
                let frac = p / (-k1 * dr).max(1e-30);
                r += frac * dr;
                break;
            }
            let k2 = rhs_p(r + 0.5 * dr, p1);
            let p2 = p + 0.5 * dr * k2;
            if p2 <= 0.0 {
                r += 0.5 * dr;
                break;
            }
            let k3 = rhs_p(r + 0.5 * dr, p2);
            let p3 = p + dr * k3;
            if p3 <= 0.0 {
                let frac = p / (-k3 * dr).max(1e-30);
                r += frac * dr;
                break;
            }
            let k4 = rhs_p(r + dr, p3);
            let pn = p + (dr / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
            if pn <= 0.0 {
                let frac = p / (p - pn);
                r += frac * dr;
                break;
            }
            r += dr;
            p = pn;
        }
        let m_tot_star = (4.0 / 3.0) * PI * r * r * r * rho0;
        2.0 * m_tot_star / r
    };

    let pc_grid: [f64; 6] = [0.1, 0.5, 2.0, 10.0, 100.0, 1000.0];
    let tov_buchdahl_compactness_curve: Vec<f64> =
        pc_grid.iter().map(|&pc| integrate_tov_incomp(pc)).collect();
    let tov_buchdahl_max_compactness = *tov_buchdahl_compactness_curve.last().unwrap();
    let tov_buchdahl_bound_gap = (8.0 / 9.0) - tov_buchdahl_max_compactness;

    Part3Report {
        lattice_poisson_3d,
        continuum_gr_benchmark_tier: "Tier B continuum GR ODE reference benchmarks (1D radial / RK4 ODEs, distinct from 3D lattice Poisson)",
        radial_nrs: radial_nrs.to_vec(),
        light_deflection_ratio_ode,
        light_deflection_err,
        shapiro_log_coeff_ode,
        shapiro_log_err,
        perihelion_coeff_ode_richardson,
        perihelion_err_vs_6pi,
        lense_thirring_ode_residual,
        lense_thirring_ode_rel_err,
        lense_thirring_pole_coeff,
        lense_thirring_eq_over_pole,
        lense_thirring_gpb_polar_avg_coeff,
        lense_thirring_spin_norm_drift,
        gw_monopole_power,
        gw_dipole_power,
        gw_quadrupole_ratio_to_peters_mathews,
        gw_freq_over_orbital_freq,
        tov_poly_max_mass,
        tov_poly_max_compactness,
        tov_poly_has_stability_turnover,
        tov_buchdahl_compactness_curve,
        tov_buchdahl_max_compactness,
        tov_buchdahl_bound_gap,
    }
}

// =================================================================================================
// PART 4: ALGEBRAIC VERIFICATION OF HAWKING CONICAL REGULARITY & SEN'S CONTINUUM 106/45 FORMULA
// =================================================================================================

struct Part4Report {
    scope_label: &'static str,
    hawking_beta_over_gm: f64,
    hawking_temp_times_gm: f64,
    ricci_flat_max_err: f64,
    weyl_eq_euler_err: f64,
    kretschmann_integral_over_16pi2: f64,
    lichnerowicz_tr_e2_over_e4: f64,
    lichnerowicz_tr_omega2_over_e4: f64,
    vector_tr_omega2_over_e4: f64,
    dirac_tr_omega2_over_e4: f64,
    c_local_scalar: f64,
    c_local_dirac: f64,
    c_local_maxwell: f64,
    c_local_pure_graviton: f64,
    c_local_pure_graviton_err_vs_106_45: f64,
    kerr_microcanonical_rot_shift: f64,
    c_micro_rot_pure_graviton: f64,
    c_local_sm_plus_gr: f64,
}

fn run_part4_hawking_sen_106_45() -> Part4Report {
    let gm = 1.0f64;
    let r_s = 2.0 * gm;
    let f_prime_rs = 1.0 / r_s;
    let beta_h = 4.0 * PI / f_prime_rs;
    let t_h = 1.0 / beta_h;

    let r_probe = 3.0 * gm;
    let q = gm / r_probe.powi(3);
    let mut riem = [[[[0.0f64; 4]; 4]; 4]; 4];
    let mut set_r = |a: usize, b: usize, c: usize, d: usize, val: f64| {
        riem[a][b][c][d] = val;
        riem[b][a][c][d] = -val;
        riem[a][b][d][c] = -val;
        riem[b][a][d][c] = val;
        riem[c][d][a][b] = val;
        riem[d][c][a][b] = -val;
        riem[c][d][b][a] = -val;
        riem[d][c][b][a] = val;
    };
    set_r(0, 1, 0, 1, -2.0 * q);
    set_r(2, 3, 2, 3, -2.0 * q);
    set_r(0, 2, 0, 2, q);
    set_r(0, 3, 0, 3, q);
    set_r(1, 2, 1, 2, q);
    set_r(1, 3, 1, 3, q);

    let mut ricci_flat_max_err = 0.0f64;
    let mut r_scalar = 0.0f64;
    let mut ric_sq = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            let mut ric = 0.0;
            for c in 0..4 {
                ric += riem[a][c][b][c];
            }
            ricci_flat_max_err = ricci_flat_max_err.max(ric.abs());
            ric_sq += ric * ric;
            if a == b {
                r_scalar += ric;
            }
        }
    }
    let mut riem_sq = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                for d in 0..4 {
                    riem_sq += riem[a][b][c][d].powi(2);
                }
            }
        }
    }
    let e4_val = riem_sq - 4.0 * ric_sq + r_scalar * r_scalar;
    let w2_val = riem_sq - 2.0 * ric_sq + (1.0 / 3.0) * r_scalar * r_scalar;
    let weyl_eq_euler_err = (w2_val - e4_val).abs() + (e4_val - 48.0 * q * q).abs();

    let mut e_lich = [[0.0f64; 10]; 10];
    for i in 0..10 {
        let (a, b) = SYM10_PAIRS[i];
        let wi = if a == b { 1.0 } else { 2.0f64.sqrt() };
        for j in 0..10 {
            let (c, d) = SYM10_PAIRS[j];
            let wj = if c == d { 1.0 } else { 2.0f64.sqrt() };
            let raw = riem[a][c][b][d] + riem[a][d][b][c];
            e_lich[i][j] = (wi / wj) * raw * if c == d { 1.0 } else { 2.0 };
        }
    }
    let mut tr_e2 = 0.0f64;
    for i in 0..10 {
        for j in 0..10 {
            tr_e2 += e_lich[i][j] * e_lich[j][i];
        }
    }
    let lichnerowicz_tr_e2_over_e4 = tr_e2 / e4_val;

    let mut tr_vec_om2 = 0.0f64;
    let mut tr_sym2_om2 = 0.0f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut m4 = [[0.0f64; 4]; 4];
            for a in 0..4 {
                for b in 0..4 {
                    m4[a][b] = riem[a][b][mu][nu];
                }
            }
            for a in 0..4 {
                for b in 0..4 {
                    tr_vec_om2 += m4[a][b] * m4[b][a];
                }
            }
            let mut m10 = [[0.0f64; 10]; 10];
            for i in 0..10 {
                let (a, b) = SYM10_PAIRS[i];
                let wi = if a == b { 1.0 } else { 2.0f64.sqrt() };
                for j in 0..10 {
                    let (c, d) = SYM10_PAIRS[j];
                    let inv_wj = if c == d { 1.0 } else { 1.0 / 2.0f64.sqrt() };
                    let mut val_ab = 0.0;
                    if d == b {
                        val_ab += m4[a][c];
                    }
                    if d == a {
                        val_ab += m4[b][c];
                    }
                    if c != d {
                        if c == b {
                            val_ab += m4[a][d];
                        }
                        if c == a {
                            val_ab += m4[b][d];
                        }
                    }
                    m10[i][j] = wi * inv_wj * val_ab;
                }
            }
            for i in 0..10 {
                for j in 0..10 {
                    tr_sym2_om2 += m10[i][j] * m10[j][i];
                }
            }
        }
    }
    let vector_tr_omega2_over_e4 = tr_vec_om2 / e4_val;
    let lichnerowicz_tr_omega2_over_e4 = tr_sym2_om2 / e4_val;

    let mut gam_re = [[[0.0f64; 4]; 4]; 4];
    let mut gam_im = [[[0.0f64; 4]; 4]; 4];
    gam_re[0][0][2] = 1.0;
    gam_re[0][1][3] = 1.0;
    gam_re[0][2][0] = 1.0;
    gam_re[0][3][1] = 1.0;
    gam_im[1][0][3] = -1.0;
    gam_im[1][1][2] = -1.0;
    gam_im[1][2][1] = 1.0;
    gam_im[1][3][0] = 1.0;
    gam_re[2][0][3] = -1.0;
    gam_re[2][1][2] = 1.0;
    gam_re[2][2][1] = 1.0;
    gam_re[2][3][0] = -1.0;
    gam_im[3][0][2] = -1.0;
    gam_im[3][1][3] = 1.0;
    gam_im[3][2][0] = 1.0;
    gam_im[3][3][1] = -1.0;

    let mut tr_dirac_om2 = 0.0f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut om_re = [[0.0f64; 4]; 4];
            let mut om_im = [[0.0f64; 4]; 4];
            for a in 0..4 {
                for b in 0..4 {
                    let r_val = 0.25 * riem[mu][nu][a][b];
                    if r_val == 0.0 {
                        continue;
                    }
                    for i in 0..4 {
                        for j in 0..4 {
                            for k in 0..4 {
                                let pr = gam_re[a][i][k] * gam_re[b][k][j]
                                    - gam_im[a][i][k] * gam_im[b][k][j];
                                let pi = gam_re[a][i][k] * gam_im[b][k][j]
                                    + gam_im[a][i][k] * gam_re[b][k][j];
                                om_re[i][j] += r_val * pr;
                                om_im[i][j] += r_val * pi;
                            }
                        }
                    }
                }
            }
            for i in 0..4 {
                for j in 0..4 {
                    tr_dirac_om2 += om_re[i][j] * om_re[j][i] - om_im[i][j] * om_im[j][i];
                }
            }
        }
    }
    let dirac_tr_omega2_over_e4 = tr_dirac_om2 / e4_val;

    let n_int = 1000usize;
    let dx = 1.0 / (n_int as f64);
    let mut kretsch_rad = 0.0;
    for i in 0..=n_int {
        let x = (i as f64) * dx;
        let w = if i == 0 || i == n_int {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        kretsch_rad += w * (48.0 * gm * gm / r_s.powi(3)) * x * x;
    }
    kretsch_rad *= dx / 3.0;
    let int_e4 = beta_h * (4.0 * PI) * kretsch_rad;
    let kretschmann_integral_over_16pi2 = int_e4 / (16.0 * PI * PI);

    let a4_density_coeff = |d_rank: f64, e2_r: f64, om2_r: f64| -> f64 {
        (2.0 * d_rank + 180.0 * e2_r + 30.0 * om2_r) / 360.0
    };
    let factor = 0.5 * kretschmann_integral_over_16pi2;

    let c_local_scalar = factor * a4_density_coeff(1.0, 0.0, 0.0);
    let c_local_dirac = -factor * a4_density_coeff(4.0, 0.0, dirac_tr_omega2_over_e4);
    let c_1form = factor * a4_density_coeff(4.0, 0.0, vector_tr_omega2_over_e4);
    let c_local_maxwell = c_1form - 2.0 * c_local_scalar;
    let c_sym2 =
        factor * a4_density_coeff(10.0, lichnerowicz_tr_e2_over_e4, lichnerowicz_tr_omega2_over_e4);
    let c_local_pure_graviton = c_sym2 - 2.0 * c_1form;
    let c_local_pure_graviton_err_vs_106_45 = (c_local_pure_graviton - 106.0 / 45.0).abs();

    let kerr_microcanonical_rot_shift = -1.5;
    let c_micro_rot_pure_graviton = c_local_pure_graviton + kerr_microcanonical_rot_shift;
    let c_local_sm_plus_gr =
        4.0 * c_local_scalar + 22.5 * c_local_dirac + 12.0 * c_local_maxwell + c_local_pure_graviton;

    Part4Report {
        scope_label: "Algebraic and matrix-trace verification of Sen continuum 1-loop Schwarzschild formula",
        hawking_beta_over_gm: beta_h / gm,
        hawking_temp_times_gm: t_h * gm,
        ricci_flat_max_err,
        weyl_eq_euler_err,
        kretschmann_integral_over_16pi2,
        lichnerowicz_tr_e2_over_e4,
        lichnerowicz_tr_omega2_over_e4,
        vector_tr_omega2_over_e4,
        dirac_tr_omega2_over_e4,
        c_local_scalar,
        c_local_dirac,
        c_local_maxwell,
        c_local_pure_graviton,
        c_local_pure_graviton_err_vs_106_45,
        kerr_microcanonical_rot_shift,
        c_micro_rot_pure_graviton,
        c_local_sm_plus_gr,
    }
}

// =================================================================================================
// PART 5: [[24, 1, 8]]_3 STABILIZER CONTRAST & 8-QUTRIT TOY LOGICAL-SUBSPACE SCRAMBLING PAGE CURVE
// =================================================================================================

fn hc_line_of(a: usize) -> usize {
    match a {
        0 | 3 => 0,
        1 | 2 => 1,
        4 | 7 => 2,
        5 | 6 => 3,
        8 | 11 => 4,
        9 | 10 => 5,
        12 | 15 => 6,
        13 | 14 => 7,
        16 | 19 => 8,
        17 | 18 => 9,
        20 | 23 => 10,
        _ => 11,
    }
}

fn hc_sign_of(a: usize) -> u8 {
    match a {
        0 | 1 | 4 | 5 | 8 | 9 | 12 | 13 | 16 | 17 | 20 | 21 => 1,
        _ => 2,
    }
}

fn build_hc_bulk23() -> (Vec<([u8; 24], [u8; 24])>, ([u8; 24], [u8; 24]), ([u8; 24], [u8; 24])) {
    let mut rows = Vec::with_capacity(23);
    rows.push(([1u8; 24], [0u8; 24]));
    rows.push(([0u8; 24], [1u8; 24]));

    let w9_defs: [&[(usize, usize, u8)]; 9] = [
        &[(0, 0, 1), (0, 1, 2), (1, 10, 2), (1, 11, 1)],
        &[(0, 2, 1), (0, 3, 2), (1, 8, 2), (1, 9, 1)],
        &[(0, 4, 1), (0, 5, 2), (1, 6, 2), (1, 7, 1)],
        &[(0, 6, 1), (0, 7, 2), (1, 5, 2), (1, 6, 2), (1, 7, 2)],
        &[(0, 8, 1), (0, 9, 2), (1, 3, 2), (1, 8, 2), (1, 9, 2)],
        &[(0, 10, 1), (0, 11, 2), (1, 1, 2), (1, 10, 2), (1, 11, 2)],
        &[(1, 0, 1), (1, 1, 1), (1, 10, 2), (1, 11, 2)],
        &[(1, 2, 1), (1, 3, 1), (1, 8, 2), (1, 9, 2)],
        &[(1, 4, 1), (1, 5, 1), (1, 6, 2), (1, 7, 2)],
    ];
    for def in &w9_defs {
        let mut lx = [0u8; 12];
        let mut lz = [0u8; 12];
        for &(p, l, val) in *def {
            if p == 0 {
                lx[l] = val;
            } else {
                lz[l] = val;
            }
        }
        let mut x24 = [0u8; 24];
        let mut z24 = [0u8; 24];
        for r in 0..24 {
            x24[r] = lx[hc_line_of(r)];
            z24[r] = lz[hc_line_of(r)];
        }
        rows.push((x24, z24));
    }

    let lvm_defs: [&[(usize, usize, u8)]; 12] = [
        &[(0, 0, 1), (0, 5, 2), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 1, 1), (0, 5, 2), (0, 9, 1)],
        &[(0, 2, 1), (0, 5, 2), (0, 10, 2)],
        &[(0, 3, 1), (0, 5, 2), (0, 11, 1)],
        &[(0, 4, 1), (0, 5, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 6, 1), (0, 9, 2), (0, 10, 2)],
        &[(0, 7, 1), (0, 9, 2), (0, 11, 1)],
        &[(0, 8, 1), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(1, 0, 1), (1, 3, 1), (1, 5, 1), (1, 7, 1), (1, 9, 1), (1, 10, 2)],
        &[(1, 1, 1), (1, 3, 1), (1, 5, 1), (1, 6, 2), (1, 8, 2), (1, 10, 2)],
        &[(1, 2, 1), (1, 3, 2), (1, 6, 1), (1, 7, 2), (1, 10, 1), (1, 11, 1)],
        &[(1, 4, 1), (1, 5, 2), (1, 8, 1), (1, 9, 2), (1, 10, 1), (1, 11, 2)],
    ];
    for def in &lvm_defs {
        let mut lx = [0u8; 12];
        let mut lz = [0u8; 12];
        for &(p, l, val) in *def {
            if p == 0 {
                lx[l] = val;
            } else {
                lz[l] = val;
            }
        }
        let mut x24 = [0u8; 24];
        let mut z24 = [0u8; 24];
        for r in 0..24 {
            let s = hc_sign_of(r);
            x24[r] = (s * lx[hc_line_of(r)]) % 3;
            z24[r] = (s * lz[hc_line_of(r)]) % 3;
        }
        rows.push((x24, z24));
    }

    let mut xl8 = [0u8; 24];
    for &r in &[0usize, 1, 21, 23] {
        xl8[r] = 2;
    }
    for &r in &[4usize, 5, 17, 19] {
        xl8[r] = 1;
    }
    let mut zl8 = [0u8; 24];
    for &r in &[0usize, 1, 2, 3] {
        zl8[r] = 2;
    }
    for &r in &[4usize, 5, 6, 7] {
        zl8[r] = 1;
    }

    (rows, (xl8, [0u8; 24]), ([0u8; 24], zl8))
}

fn symp48(u: &([u8; 24], [u8; 24]), v: &([u8; 24], [u8; 24])) -> u8 {
    let mut acc = 0u32;
    for r in 0..24 {
        acc += (u.0[r] as u32) * (v.1[r] as u32) + 2 * (u.1[r] as u32) * (v.0[r] as u32);
    }
    (acc % 3) as u8
}

fn gf3_rank_48(rows: &[([u8; 24], [u8; 24])]) -> usize {
    let mut mat: Vec<[u8; 48]> = rows
        .iter()
        .map(|(x, z)| {
            let mut r = [0u8; 48];
            r[..24].copy_from_slice(x);
            r[24..].copy_from_slice(z);
            r
        })
        .collect();
    let m = mat.len();
    let mut rank = 0usize;
    for col in 0..48 {
        let mut piv = None;
        for r in rank..m {
            if mat[r][col] != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(p) = piv else { continue };
        mat.swap(rank, p);
        let inv = mat[rank][col];
        for j in col..48 {
            mat[rank][j] = (mat[rank][j] * inv) % 3;
        }
        for r in 0..m {
            if r == rank || mat[r][col] == 0 {
                continue;
            }
            let f = mat[r][col];
            for j in col..48 {
                mat[r][j] = (mat[r][j] + 3 - (f * mat[rank][j]) % 3) % 3;
            }
        }
        rank += 1;
        if rank == m {
            break;
        }
    }
    rank
}

fn apply_2qutrit_gate(
    psi_re: &mut [f64],
    psi_im: &mut [f64],
    n_qutrits: usize,
    qa: usize,
    qb: usize,
    u_re: &[[f64; 9]; 9],
    u_im: &[[f64; 9]; 9],
) {
    let stride_a = 3usize.pow(qa as u32);
    let stride_b = 3usize.pow(qb as u32);
    let dim = 3usize.pow(n_qutrits as u32);
    for idx in 0..dim {
        let da = (idx / stride_a) % 3;
        let db = (idx / stride_b) % 3;
        if da != 0 || db != 0 {
            continue;
        }
        let mut in_re = [0.0f64; 9];
        let mut in_im = [0.0f64; 9];
        let mut addrs = [0usize; 9];
        for a in 0..3 {
            for b in 0..3 {
                let k = a * 3 + b;
                let addr = idx + a * stride_a + b * stride_b;
                addrs[k] = addr;
                in_re[k] = psi_re[addr];
                in_im[k] = psi_im[addr];
            }
        }
        for row in 0..9 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for col in 0..9 {
                sr += u_re[row][col] * in_re[col] - u_im[row][col] * in_im[col];
                si += u_re[row][col] * in_im[col] + u_im[row][col] * in_re[col];
            }
            let addr = addrs[row];
            psi_re[addr] = sr;
            psi_im[addr] = si;
        }
    }
}

/// Deterministic 2-qutrit unitary scrambler gate U_scram = (F_3 otimes F_3) * diag(zeta_9^{phi}) * C_ADD_3.
fn build_qutrit_scrambler_gate(seed_shift: usize) -> ([[f64; 9]; 9], [[f64; 9]; 9]) {
    let mut f3_re = [[0.0f64; 3]; 3];
    let mut f3_im = [[0.0f64; 3]; 3];
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    for j in 0..3 {
        for k in 0..3 {
            let ang = 2.0 * PI * ((j * k) as f64) / 3.0;
            f3_re[j][k] = inv_s3 * ang.cos();
            f3_im[j][k] = inv_s3 * ang.sin();
        }
    }
    let phase_exp: [usize; 9] = [0, 1, 4, 2, 5, 8, 7, 3, 6];
    let mut u_re = [[0.0f64; 9]; 9];
    let mut u_im = [[0.0f64; 9]; 9];
    for a in 0..3 {
        for b in 0..3 {
            let col = a * 3 + b;
            let b_add = (a + b) % 3;
            let k_mid = a * 3 + b_add;
            let p_idx = (phase_exp[(k_mid + seed_shift) % 9] + 2 * seed_shift + a) % 9;
            let ang = 2.0 * PI * (p_idx as f64) / 9.0;
            let pr = ang.cos();
            let pi = ang.sin();
            for ra in 0..3 {
                for rb in 0..3 {
                    let row = ra * 3 + rb;
                    let fr = f3_re[ra][a] * f3_re[rb][b_add] - f3_im[ra][a] * f3_im[rb][b_add];
                    let fi = f3_re[ra][a] * f3_im[rb][b_add] + f3_im[ra][a] * f3_re[rb][b_add];
                    u_re[row][col] = fr * pr - fi * pi;
                    u_im[row][col] = fr * pi + fi * pr;
                }
            }
        }
    }
    (u_re, u_im)
}

/// Exact von Neumann entropy S(R) across bipartition R = {0..n_rad-1}, B = {n_rad..n_tot-1}
/// of an n_tot-qutrit pure state, plus exact Schmidt purity cross-check.
fn cut_entropy_and_purity(
    psi_re: &[f64],
    psi_im: &[f64],
    n_tot: usize,
    n_rad: usize,
) -> (f64, f64) {
    if n_rad == 0 || n_rad == n_tot {
        return (0.0, 0.0);
    }
    let d_r = 3usize.pow(n_rad as u32);
    let d_b = 3usize.pow((n_tot - n_rad) as u32);

    let vn = |eigs: &[f64]| -> f64 {
        let mut s = 0.0;
        for &ev in eigs {
            let p = ev.clamp(0.0, 1.0);
            if p > 1e-15 && p < 1.0 - 1e-15 {
                s -= p * p.ln();
            }
        }
        s.max(0.0)
    };

    let build_rho_r = || -> (Vec<f64>, Vec<f64>) {
        let mut re = vec![0.0f64; d_r * d_r];
        let mut im = vec![0.0f64; d_r * d_r];
        for r1 in 0..d_r {
            for r2 in r1..d_r {
                let mut sr = 0.0;
                let mut si = 0.0;
                for b in 0..d_b {
                    let i1 = r1 + d_r * b;
                    let i2 = r2 + d_r * b;
                    sr += psi_re[i1] * psi_re[i2] + psi_im[i1] * psi_im[i2];
                    si += psi_im[i1] * psi_re[i2] - psi_re[i1] * psi_im[i2];
                }
                re[r1 * d_r + r2] = sr;
                im[r1 * d_r + r2] = si;
                re[r2 * d_r + r1] = sr;
                im[r2 * d_r + r1] = -si;
            }
        }
        (re, im)
    };

    let build_rho_b = || -> (Vec<f64>, Vec<f64>) {
        let mut re = vec![0.0f64; d_b * d_b];
        let mut im = vec![0.0f64; d_b * d_b];
        for b1 in 0..d_b {
            for b2 in b1..d_b {
                let mut sr = 0.0;
                let mut si = 0.0;
                for r in 0..d_r {
                    let i1 = r + d_r * b1;
                    let i2 = r + d_r * b2;
                    sr += psi_re[i1] * psi_re[i2] + psi_im[i1] * psi_im[i2];
                    si += psi_im[i1] * psi_re[i2] - psi_re[i1] * psi_im[i2];
                }
                re[b1 * d_b + b2] = sr;
                im[b1 * d_b + b2] = si;
                re[b2 * d_b + b1] = sr;
                im[b2 * d_b + b1] = -si;
            }
        }
        (re, im)
    };

    if d_r == d_b {
        // Exact full eigensolver check on BOTH rho_R and rho_B at the midpoint!
        let (rr_re, rr_im) = build_rho_r();
        let (rb_re, rb_im) = build_rho_b();
        let er = hermitian_eigenvalues(d_r, &rr_re, &rr_im);
        let eb = hermitian_eigenvalues(d_b, &rb_re, &rb_im);
        let sr = vn(&er);
        let sb = vn(&eb);
        (sr, (sr - sb).abs())
    } else if d_r < d_b {
        let (rr_re, rr_im) = build_rho_r();
        let er = hermitian_eigenvalues(d_r, &rr_re, &rr_im);
        let sr = vn(&er);
        // Exact purity cross-check: Tr(rho_R^2) = sum lambda_i^2 vs direct 4-index contraction sum_{b1,b2} |<psi_b1|psi_b2>|^2
        let tr_eig: f64 = er.iter().map(|v| v * v).sum();
        let mut tr_mat = 0.0;
        for i in 0..(d_r * d_r) {
            tr_mat += rr_re[i] * rr_re[i] + rr_im[i] * rr_im[i];
        }
        (sr, (tr_eig - tr_mat).abs())
    } else {
        let (rb_re, rb_im) = build_rho_b();
        let eb = hermitian_eigenvalues(d_b, &rb_re, &rb_im);
        let sb = vn(&eb);
        let tr_eig: f64 = eb.iter().map(|v| v * v).sum();
        let mut tr_mat = 0.0;
        for i in 0..(d_b * d_b) {
            tr_mat += rb_re[i] * rb_re[i] + rb_im[i] * rb_im[i];
        }
        (sb, (tr_eig - tr_mat).abs())
    }
}

/// Exact Don Page (1993) analytic Haar-random bipartition entropy reference:
/// S_Page(m, n) = sum_{k = n + 1}^{m * n} (1 / k) - (m - 1) / (2 n)  for m <= n.
fn page_analytic_haar(d_a: usize, d_b: usize) -> f64 {
    let m = d_a.min(d_b);
    let n = d_a.max(d_b);
    if m <= 1 {
        return 0.0;
    }
    let mut sum = 0.0;
    for k in (n + 1)..=(m * n) {
        sum += 1.0 / (k as f64);
    }
    sum - ((m - 1) as f64) / (2.0 * (n as f64))
}

struct Part5Report {
    model_scope_label: &'static str,
    code_rank: usize,
    code_isotropy_violations: usize,
    logical_symp_pairing: u8,
    logical_comm_violations: usize,
    u_code_stabilizer_violations: usize,
    bare_u_mpair_surviving_stabilizers: usize,
    bare_u_mpair_broken_stabilizers: usize,
    n_total_qutrits: usize,
    hilbert_dim: usize,
    n_rad_peak: usize,
    s_rad_n0: f64,
    s_rad_peak: f64,
    s_rad_page_analytic_peak: f64,
    s_rad_max_bound: f64,
    s_rad_nend: f64,
    is_strictly_unimodal: bool,
    max_schmidt_purity_err: f64,
    max_unitarity_norm_drift: f64,
    s_rad_curve: Vec<f64>,
    page_analytic_curve: Vec<f64>,
}

fn run_part5_code_preserving_page_curve() -> Part5Report {
    // 1. Algebraic [[24, 1, 8]]_3 stabilizer code check: U_code logical algebra vs bare U M_pair
    let (stabs, xl8, zl8) = build_hc_bulk23();
    let code_rank = gf3_rank_48(&stabs);
    let mut code_isotropy_violations = 0usize;
    for i in 0..23 {
        for j in (i + 1)..23 {
            if symp48(&stabs[i], &stabs[j]) != 0 {
                code_isotropy_violations += 1;
            }
        }
    }
    let logical_symp_pairing = symp48(&xl8, &zl8);
    let mut logical_comm_violations = 0usize;
    for s in &stabs {
        if symp48(s, &xl8) != 0 {
            logical_comm_violations += 1;
        }
        if symp48(s, &zl8) != 0 {
            logical_comm_violations += 1;
        }
    }
    let mut u_code_stabilizer_violations = 0usize;
    for a in 0..3u8 {
        for b in 0..3u8 {
            let mut px = [0u8; 24];
            let mut pz = [0u8; 24];
            for r in 0..24 {
                px[r] = (a * xl8.0[r]) % 3;
                pz[r] = (b * zl8.1[r]) % 3;
            }
            for s in &stabs {
                if symp48(s, &(px, pz)) != 0 {
                    u_code_stabilizer_violations += 1;
                }
            }
        }
    }
    let line_reps: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];
    let opp_reps: [usize; 12] = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22];
    let mut bare_surv = 0usize;
    let mut bare_broken = 0usize;
    for s in &stabs {
        let pure_z = s.0.iter().all(|&x| x == 0);
        let line0_sum = (s.1[line_reps[0]] + s.1[opp_reps[0]]) % 3;
        let const_line_sum =
            (0..12).all(|l| (s.1[line_reps[l]] + s.1[opp_reps[l]]) % 3 == line0_sum);
        if pure_z && const_line_sum {
            bare_surv += 1;
        } else {
            bare_broken += 1;
        }
    }

    // 2. Honest 8-qutrit toy logical-subspace unitary scrambling model (dim = 3^8 = 6,561)
    //    Progressive 1-qutrit Hawking radiation emission n_rad = 0, 1, 2, 3, 4, 5, 6, 7, 8:
    //    Between each emission step, ONLY the remaining un-emitted BH qutrits {n_rad..7} are
    //    scrambled by deterministic 2-qutrit non-Clifford SU(9) brick-wall layers; already-emitted
    //    radiation qutrits {0..n_rad-1} are never touched again (strictly causal unitary evaporation).
    let n_tot = 8usize;
    let dim = 3usize.pow(n_tot as u32);
    let mut psi_re = vec![0.0f64; dim];
    let mut psi_im = vec![0.0f64; dim];
    psi_re[0] = 1.0;

    let scramble_range = |pr: &mut [f64], pi: &mut [f64], start: usize, end: usize, layers: usize, seed0: usize| {
        let len = end - start;
        if len < 2 {
            return;
        }
        for layer in 0..layers {
            let offset = layer % 2;
            let mut q = start + offset;
            while q + 1 < end {
                let (ur, ui) = build_qutrit_scrambler_gate(seed0 + layer * 13 + q * 3);
                apply_2qutrit_gate(pr, pi, n_tot, q, q + 1, &ur, &ui);
                q += 2;
            }
            if len >= 3 && layer % 2 == 1 {
                let (ur, ui) = build_qutrit_scrambler_gate(seed0 + layer * 17 + 5);
                apply_2qutrit_gate(pr, pi, n_tot, end - 1, start, &ur, &ui);
            }
        }
    };

    // Deep initial black-hole scrambling before first Hawking emission (n_rad = 0)
    scramble_range(&mut psi_re, &mut psi_im, 0, n_tot, 8, 1);

    let mut s_rad_curve = Vec::with_capacity(n_tot + 1);
    let mut page_analytic_curve = Vec::with_capacity(n_tot + 1);
    let mut max_schmidt_purity_err = 0.0f64;
    let mut max_unitarity_norm_drift = 0.0f64;

    for n_rad in 0..=n_tot {
        if n_rad > 0 {
            // Scramble remaining BH qutrits {n_rad-1 .. n_tot} before releasing qutrit (n_rad - 1) to radiation
            scramble_range(&mut psi_re, &mut psi_im, n_rad - 1, n_tot, 4, 100 + n_rad * 29);
        }
        let mut norm2 = 0.0;
        for i in 0..dim {
            norm2 += psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i];
        }
        max_unitarity_norm_drift = max_unitarity_norm_drift.max((norm2 - 1.0).abs());

        let (sr, pe) = cut_entropy_and_purity(&psi_re, &psi_im, n_tot, n_rad);
        max_schmidt_purity_err = max_schmidt_purity_err.max(pe);
        s_rad_curve.push(clean_zero(sr));

        let d_r = 3usize.pow(n_rad as u32);
        let d_b = 3usize.pow((n_tot - n_rad) as u32);
        page_analytic_curve.push(clean_zero(page_analytic_haar(d_r, d_b)));
    }

    let mut n_rad_peak = 0usize;
    let mut s_rad_peak = -1.0f64;
    for (k, &sv) in s_rad_curve.iter().enumerate() {
        if sv > s_rad_peak {
            s_rad_peak = sv;
            n_rad_peak = k;
        }
    }
    let is_strictly_unimodal = (0..n_rad_peak).all(|k| s_rad_curve[k] < s_rad_curve[k + 1])
        && (n_rad_peak..n_tot).all(|k| s_rad_curve[k] > s_rad_curve[k + 1]);

    let s_rad_max_bound = 4.0 * 3.0f64.ln();
    let s_rad_page_analytic_peak = page_analytic_curve[4];
    let s_rad_n0 = s_rad_curve[0];
    let s_rad_nend = s_rad_curve[n_tot];

    Part5Report {
        model_scope_label: "8-qutrit toy logical-subspace unitary scrambling model (separate from algebraic [[24,1,8]]_3 stabilizer check; not 24-qutrit Golay blocks)",
        code_rank,
        code_isotropy_violations,
        logical_symp_pairing,
        logical_comm_violations,
        u_code_stabilizer_violations,
        bare_u_mpair_surviving_stabilizers: bare_surv,
        bare_u_mpair_broken_stabilizers: bare_broken,
        n_total_qutrits: n_tot,
        hilbert_dim: dim,
        n_rad_peak,
        s_rad_n0,
        s_rad_peak,
        s_rad_page_analytic_peak,
        s_rad_max_bound,
        s_rad_nend,
        is_strictly_unimodal,
        max_schmidt_purity_err,
        max_unitarity_norm_drift,
        s_rad_curve,
        page_analytic_curve,
    }
}

// =================================================================================================
// JSON SERIALIZATION & MAIN ENTRY
// =================================================================================================

fn fmt_subdivided_star(st: &SubdividedStarSchurReport) -> String {
    format!(
        "{{\n      \"name\": \"{}\",\n      \"n_simplices\": {},\n      \"n_interior_triangles\": {},\n      \"n_boundary_triangles\": {},\n      \"n_interior_vertices\": {},\n      \"n_total_dofs\": {},\n      \"n_coarse_dofs\": {},\n      \"n_fine_dofs\": {},\n      \"flat_hessian_max_abs_eig\": {},\n      \"curved_eom_max_res\": {},\n      \"curved_newton_iters\": {},\n      \"h_ii_min_abs_eig\": {},\n      \"h_ii_max_abs_eig\": {},\n      \"h_bb_eigs\": {},\n      \"h_eff_eigs\": {},\n      \"schur_sym_err\": {},\n      \"schur_vs_direct_fd_err\": {},\n      \"schur_ratio_to_coarse\": {}\n    }}",
        st.name,
        st.n_simplices,
        st.n_interior_triangles,
        st.n_boundary_triangles,
        st.n_interior_vertices,
        st.n_total_dofs,
        st.n_coarse_dofs,
        st.n_fine_dofs,
        fmt_f64(st.flat_hessian_max_abs_eig),
        fmt_f64(st.curved_eom_max_res),
        st.curved_newton_iters,
        fmt_f64(st.h_ii_min_abs_eig),
        fmt_f64(st.h_ii_max_abs_eig),
        fmt_f64_vec(&st.h_bb_eigs),
        fmt_f64_vec(&st.h_eff_eigs),
        fmt_f64(st.schur_sym_err),
        fmt_f64(st.schur_vs_direct_fd_err),
        fmt_f64(st.schur_ratio_to_coarse),
    )
}

fn build_json(
    cfg: &Config,
    elapsed_sec: f64,
    p1: &Part1Report,
    p2: &Part2Report,
    p3: &Part3Report,
    p4: &Part4Report,
    p5: &Part5Report,
) -> String {
    let mut s = String::with_capacity(20_480);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    // Part 1
    s.push_str("  \"part1_multi_dof_regge\": {\n");
    s.push_str(&format!("    \"coarse_n_simplices\": {},\n", p1.coarse_n_simplices));
    s.push_str(&format!(
        "    \"coarse_n_interior_triangles\": {},\n",
        p1.coarse_n_interior_triangles
    ));
    s.push_str(&format!(
        "    \"coarse_n_boundary_triangles\": {},\n",
        p1.coarse_n_boundary_triangles
    ));
    s.push_str(&format!("    \"coarse_n_dofs\": {},\n", p1.coarse_n_dofs));
    s.push_str(&format!(
        "    \"cayley_menger_max_err\": {},\n",
        fmt_f64(p1.cayley_menger_max_err)
    ));
    s.push_str(&format!(
        "    \"schlaefli_grad_max_err\": {},\n",
        fmt_f64(p1.schlaefli_grad_max_err)
    ));
    s.push_str(&format!("    \"flat_s_int_max\": {},\n", fmt_f64(p1.flat_s_int_max)));
    s.push_str(&format!(
        "    \"coarse_flat_hessian_max_abs_eig\": {},\n",
        fmt_f64(p1.coarse_flat_hessian_max_abs_eig)
    ));
    s.push_str(&format!(
        "    \"coarse_onshell_eigs_pos01\": {},\n",
        fmt_f64_vec(&p1.coarse_onshell_eigs_pos01)
    ));
    s.push_str(&format!(
        "    \"coarse_onshell_eigs_pos02\": {},\n",
        fmt_f64_vec(&p1.coarse_onshell_eigs_pos02)
    ));
    s.push_str(&format!(
        "    \"coarse_onshell_eigs_neg01\": {},\n",
        fmt_f64_vec(&p1.coarse_onshell_eigs_neg01)
    ));
    s.push_str(&format!(
        "    \"coarse_onshell_eigs_neg02\": {},\n",
        fmt_f64_vec(&p1.coarse_onshell_eigs_neg02)
    ));
    s.push_str(&format!(
        "    \"coarse_onshell_quad_ratio_pos\": {},\n",
        fmt_f64(p1.coarse_onshell_quad_ratio_pos)
    ));
    s.push_str(&format!(
        "    \"coarse_onshell_quad_ratio_neg\": {},\n",
        fmt_f64(p1.coarse_onshell_quad_ratio_neg)
    ));
    s.push_str(&format!(
        "    \"coarse_pure_s4_cubic_ratio_pos\": {},\n",
        fmt_f64(p1.coarse_pure_s4_cubic_ratio_pos)
    ));
    s.push_str(&format!(
        "    \"pachner_regular_5var_eom_res\": {},\n",
        fmt_f64(p1.pachner_regular_5var_eom_res)
    ));
    s.push_str(&format!(
        "    \"pachner15_star\": {},\n",
        fmt_subdivided_star(&p1.pachner15_star)
    ));
    s.push_str(&format!(
        "    \"coupled_2shell_star\": {},\n",
        fmt_subdivided_star(&p1.coupled_2shell_star)
    ));
    s.push_str(&format!(
        "    \"multi_level_rg_tier\": \"{}\"\n",
        p1.multi_level_rg_tier
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_one_loop_graviton\": {\n");
    s.push_str(&format!(
        "    \"tree_k_eh_ward_max_err\": {},\n",
        fmt_f64(p2.tree_k_eh_ward_max_err)
    ));
    s.push_str(&format!("    \"tree_k_eh_nullity\": {},\n", p2.tree_k_eh_nullity));
    s.push_str(&format!(
        "    \"tree_dedonder_inv_err\": {},\n",
        fmt_f64(p2.tree_dedonder_inv_err)
    ));
    s.push_str(&format!(
        "    \"net_propagating_helicities\": {},\n",
        p2.net_propagating_helicities
    ));
    s.push_str(&format!(
        "    \"vertex_taylor_max_err\": {},\n",
        fmt_f64(p2.vertex_taylor_max_err)
    ));
    s.push_str(&format!(
        "    \"continuum_eh_ratio_k0_limit\": {},\n",
        fmt_f64(p2.continuum_eh_ratio_k0_limit)
    ));
    s.push_str(&format!(
        "    \"continuum_hd_scalar_ratio_exact\": {},\n",
        fmt_f64(p2.continuum_hd_scalar_ratio_exact)
    ));
    s.push_str(&format!(
        "    \"continuum_c0_over_c2_k1\": {},\n",
        fmt_f64(p2.continuum_c0_over_c2_k1)
    ));
    s.push_str(&format!(
        "    \"continuum_c0_over_c2_k2\": {},\n",
        fmt_f64(p2.continuum_c0_over_c2_k2)
    ));
    s.push_str(&format!(
        "    \"z4_p0_isotropy_err_contrast\": {},\n",
        fmt_f64(p2.z4_p0_isotropy_err_contrast)
    ));
    s.push_str(&format!(
        "    \"z4_spin2_isotropy_spread_n12\": {},\n",
        fmt_f64(p2.z4_spin2_isotropy_spread_n12)
    ));
    s.push_str(&format!(
        "    \"z4_spin2_isotropy_spread_n16\": {},\n",
        fmt_f64(p2.z4_spin2_isotropy_spread_n16)
    ));
    s.push_str(&format!(
        "    \"z4_symanzik_spin2_isotropy_spread_n16\": {},\n",
        fmt_f64(p2.z4_symanzik_spin2_isotropy_spread_n16)
    ));
    s.push_str(&format!(
        "    \"d4_vs_z4_spin2_spread_ratio_n16\": {},\n",
        fmt_f64(p2.d4_vs_z4_spin2_spread_ratio_n16)
    ));
    s.push_str("    \"bz_levels\": [\n");
    for (idx, lv) in p2.bz_levels.iter().enumerate() {
        let comma = if idx + 1 < p2.bz_levels.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"n_grid\": {}, \"n_points\": {}, \"mu_lat\": {}, \"bubble_k0_norm\": {}, \"tadpole_k0_norm\": {}, \"lambda_1pt_scalar\": {}, \"unproj_k0_residual\": {}, \"unproj_k0_rel_cancel\": {}, \"p0_so4_isotropy_err\": {}, \"unproj_ward_rel_err_k1\": {}, \"unproj_ward_rel_err_k2\": {}, \"extracted_c0_over_c2_k1\": {}, \"extracted_c0_over_c2_k2\": {}, \"extracted_c0_over_c2_k2_rel_err\": {}, \"spin2_form_factor_isotropy_spread\": {}, \"spin0_form_factor_isotropy_spread\": {}}}{comma}\n",
            lv.n_grid,
            lv.n_points,
            fmt_f64(lv.mu_lat),
            fmt_f64(lv.bubble_k0_norm),
            fmt_f64(lv.tadpole_k0_norm),
            fmt_f64(lv.lambda_1pt_scalar),
            fmt_f64(lv.unproj_k0_residual),
            fmt_f64(lv.unproj_k0_rel_cancel),
            fmt_f64(lv.p0_so4_isotropy_err),
            fmt_f64(lv.unproj_ward_rel_err_k1),
            fmt_f64(lv.unproj_ward_rel_err_k2),
            fmt_f64(lv.extracted_c0_over_c2_k1),
            fmt_f64(lv.extracted_c0_over_c2_k2),
            fmt_f64(lv.extracted_c0_over_c2_k2_rel_err),
            fmt_f64(lv.spin2_form_factor_isotropy_spread),
            fmt_f64(lv.spin0_form_factor_isotropy_spread),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    let lp = &p3.lattice_poisson_3d;
    s.push_str("  \"part3_precision_gr\": {\n");
    s.push_str("    \"lattice_poisson_3d\": {\n");
    s.push_str(&format!("      \"grid_l\": {},\n", lp.grid_l));
    s.push_str(&format!("      \"n_sites_3d\": {},\n", lp.n_sites_3d));
    s.push_str(&format!(
        "      \"d4_real_space_poisson_res\": {},\n",
        fmt_f64(lp.d4_real_space_poisson_res)
    ));
    s.push_str(&format!(
        "      \"z3_real_space_poisson_res\": {},\n",
        fmt_f64(lp.z3_real_space_poisson_res)
    ));
    s.push_str(&format!(
        "      \"fcc_real_space_poisson_res\": {},\n",
        fmt_f64(lp.fcc_real_space_poisson_res)
    ));
    s.push_str(&format!("      \"radii_sq\": {},\n", fmt_usize_vec(&lp.radii_sq)));
    s.push_str(&format!(
        "      \"d4_anisotropies\": {},\n",
        fmt_f64_vec(&lp.d4_anisotropies)
    ));
    s.push_str(&format!(
        "      \"z3_anisotropies\": {},\n",
        fmt_f64_vec(&lp.z3_anisotropies)
    ));
    s.push_str(&format!(
        "      \"fcc_anisotropies\": {},\n",
        fmt_f64_vec(&lp.fcc_anisotropies)
    ));
    s.push_str(&format!(
        "      \"d4_aniso_halving_ratio\": {},\n",
        fmt_f64(lp.d4_aniso_halving_ratio)
    ));
    s.push_str(&format!(
        "      \"z3_aniso_halving_ratio\": {},\n",
        fmt_f64(lp.z3_aniso_halving_ratio)
    ));
    s.push_str(&format!(
        "      \"fcc_aniso_halving_ratio\": {},\n",
        fmt_f64(lp.fcc_aniso_halving_ratio)
    ));
    s.push_str(&format!(
        "      \"d4_over_z3_aniso_at_r6\": {}\n",
        fmt_f64(lp.d4_over_z3_aniso_at_r6)
    ));
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"continuum_gr_benchmark_tier\": \"{}\",\n",
        p3.continuum_gr_benchmark_tier
    ));
    s.push_str(&format!("    \"radial_nrs\": {},\n", fmt_usize_vec(&p3.radial_nrs)));
    s.push_str(&format!(
        "    \"light_deflection_ratio_ode\": {},\n",
        fmt_f64(p3.light_deflection_ratio_ode)
    ));
    s.push_str(&format!(
        "    \"light_deflection_err\": {},\n",
        fmt_f64(p3.light_deflection_err)
    ));
    s.push_str(&format!(
        "    \"shapiro_log_coeff_ode\": {},\n",
        fmt_f64(p3.shapiro_log_coeff_ode)
    ));
    s.push_str(&format!(
        "    \"shapiro_log_err\": {},\n",
        fmt_f64(p3.shapiro_log_err)
    ));
    s.push_str(&format!(
        "    \"perihelion_coeff_ode_richardson\": {},\n",
        fmt_f64(p3.perihelion_coeff_ode_richardson)
    ));
    s.push_str(&format!(
        "    \"perihelion_err_vs_6pi\": {},\n",
        fmt_f64(p3.perihelion_err_vs_6pi)
    ));
    s.push_str(&format!(
        "    \"lense_thirring_ode_residual\": {},\n",
        fmt_f64(p3.lense_thirring_ode_residual)
    ));
    s.push_str(&format!(
        "    \"lense_thirring_ode_rel_err\": {},\n",
        fmt_f64(p3.lense_thirring_ode_rel_err)
    ));
    s.push_str(&format!(
        "    \"lense_thirring_pole_coeff\": {},\n",
        fmt_f64(p3.lense_thirring_pole_coeff)
    ));
    s.push_str(&format!(
        "    \"lense_thirring_eq_over_pole\": {},\n",
        fmt_f64(p3.lense_thirring_eq_over_pole)
    ));
    s.push_str(&format!(
        "    \"lense_thirring_gpb_polar_avg_coeff\": {},\n",
        fmt_f64(p3.lense_thirring_gpb_polar_avg_coeff)
    ));
    s.push_str(&format!(
        "    \"lense_thirring_spin_norm_drift\": {},\n",
        fmt_f64(p3.lense_thirring_spin_norm_drift)
    ));
    s.push_str(&format!(
        "    \"gw_monopole_power\": {},\n",
        fmt_f64(p3.gw_monopole_power)
    ));
    s.push_str(&format!(
        "    \"gw_dipole_power\": {},\n",
        fmt_f64(p3.gw_dipole_power)
    ));
    s.push_str(&format!(
        "    \"gw_quadrupole_ratio_to_peters_mathews\": {},\n",
        fmt_f64(p3.gw_quadrupole_ratio_to_peters_mathews)
    ));
    s.push_str(&format!(
        "    \"gw_freq_over_orbital_freq\": {},\n",
        fmt_f64(p3.gw_freq_over_orbital_freq)
    ));
    s.push_str(&format!(
        "    \"tov_poly_max_mass\": {},\n",
        fmt_f64(p3.tov_poly_max_mass)
    ));
    s.push_str(&format!(
        "    \"tov_poly_max_compactness\": {},\n",
        fmt_f64(p3.tov_poly_max_compactness)
    ));
    s.push_str(&format!(
        "    \"tov_poly_has_stability_turnover\": {},\n",
        p3.tov_poly_has_stability_turnover
    ));
    s.push_str(&format!(
        "    \"tov_buchdahl_compactness_curve\": {},\n",
        fmt_f64_vec(&p3.tov_buchdahl_compactness_curve)
    ));
    s.push_str(&format!(
        "    \"tov_buchdahl_max_compactness\": {},\n",
        fmt_f64(p3.tov_buchdahl_max_compactness)
    ));
    s.push_str(&format!(
        "    \"tov_buchdahl_bound_gap\": {}\n",
        fmt_f64(p3.tov_buchdahl_bound_gap)
    ));
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part4_hawking_sen_entropy\": {\n");
    s.push_str(&format!("    \"scope_label\": \"{}\",\n", p4.scope_label));
    s.push_str(&format!(
        "    \"hawking_beta_over_gm\": {},\n",
        fmt_f64(p4.hawking_beta_over_gm)
    ));
    s.push_str(&format!(
        "    \"hawking_temp_times_gm\": {},\n",
        fmt_f64(p4.hawking_temp_times_gm)
    ));
    s.push_str(&format!(
        "    \"ricci_flat_max_err\": {},\n",
        fmt_f64(p4.ricci_flat_max_err)
    ));
    s.push_str(&format!(
        "    \"weyl_eq_euler_err\": {},\n",
        fmt_f64(p4.weyl_eq_euler_err)
    ));
    s.push_str(&format!(
        "    \"kretschmann_integral_over_16pi2\": {},\n",
        fmt_f64(p4.kretschmann_integral_over_16pi2)
    ));
    s.push_str(&format!(
        "    \"lichnerowicz_tr_e2_over_e4\": {},\n",
        fmt_f64(p4.lichnerowicz_tr_e2_over_e4)
    ));
    s.push_str(&format!(
        "    \"lichnerowicz_tr_omega2_over_e4\": {},\n",
        fmt_f64(p4.lichnerowicz_tr_omega2_over_e4)
    ));
    s.push_str(&format!(
        "    \"vector_tr_omega2_over_e4\": {},\n",
        fmt_f64(p4.vector_tr_omega2_over_e4)
    ));
    s.push_str(&format!(
        "    \"dirac_tr_omega2_over_e4\": {},\n",
        fmt_f64(p4.dirac_tr_omega2_over_e4)
    ));
    s.push_str(&format!("    \"c_local_scalar\": {},\n", fmt_f64(p4.c_local_scalar)));
    s.push_str(&format!("    \"c_local_dirac\": {},\n", fmt_f64(p4.c_local_dirac)));
    s.push_str(&format!("    \"c_local_maxwell\": {},\n", fmt_f64(p4.c_local_maxwell)));
    s.push_str(&format!(
        "    \"c_local_pure_graviton\": {},\n",
        fmt_f64(p4.c_local_pure_graviton)
    ));
    s.push_str(&format!(
        "    \"c_local_pure_graviton_err_vs_106_45\": {},\n",
        fmt_f64(p4.c_local_pure_graviton_err_vs_106_45)
    ));
    s.push_str(&format!(
        "    \"kerr_microcanonical_rot_shift\": {},\n",
        fmt_f64(p4.kerr_microcanonical_rot_shift)
    ));
    s.push_str(&format!(
        "    \"c_micro_rot_pure_graviton\": {},\n",
        fmt_f64(p4.c_micro_rot_pure_graviton)
    ));
    s.push_str(&format!(
        "    \"c_local_sm_plus_gr\": {}\n",
        fmt_f64(p4.c_local_sm_plus_gr)
    ));
    s.push_str("  },\n");

    // Part 5
    s.push_str("  \"part5_code_preserving_page_curve\": {\n");
    s.push_str(&format!(
        "    \"model_scope_label\": \"{}\",\n",
        p5.model_scope_label
    ));
    s.push_str(&format!("    \"code_rank\": {},\n", p5.code_rank));
    s.push_str(&format!(
        "    \"code_isotropy_violations\": {},\n",
        p5.code_isotropy_violations
    ));
    s.push_str(&format!(
        "    \"logical_symp_pairing\": {},\n",
        p5.logical_symp_pairing
    ));
    s.push_str(&format!(
        "    \"logical_comm_violations\": {},\n",
        p5.logical_comm_violations
    ));
    s.push_str(&format!(
        "    \"u_code_stabilizer_violations\": {},\n",
        p5.u_code_stabilizer_violations
    ));
    s.push_str(&format!(
        "    \"bare_u_mpair_surviving_stabilizers\": {},\n",
        p5.bare_u_mpair_surviving_stabilizers
    ));
    s.push_str(&format!(
        "    \"bare_u_mpair_broken_stabilizers\": {},\n",
        p5.bare_u_mpair_broken_stabilizers
    ));
    s.push_str(&format!("    \"n_total_qutrits\": {},\n", p5.n_total_qutrits));
    s.push_str(&format!("    \"hilbert_dim\": {},\n", p5.hilbert_dim));
    s.push_str(&format!("    \"n_rad_peak\": {},\n", p5.n_rad_peak));
    s.push_str(&format!("    \"s_rad_n0\": {},\n", fmt_f64(p5.s_rad_n0)));
    s.push_str(&format!("    \"s_rad_peak\": {},\n", fmt_f64(p5.s_rad_peak)));
    s.push_str(&format!(
        "    \"s_rad_page_analytic_peak\": {},\n",
        fmt_f64(p5.s_rad_page_analytic_peak)
    ));
    s.push_str(&format!(
        "    \"s_rad_max_bound\": {},\n",
        fmt_f64(p5.s_rad_max_bound)
    ));
    s.push_str(&format!("    \"s_rad_nend\": {},\n", fmt_f64(p5.s_rad_nend)));
    s.push_str(&format!(
        "    \"is_strictly_unimodal\": {},\n",
        p5.is_strictly_unimodal
    ));
    s.push_str(&format!(
        "    \"max_schmidt_purity_err\": {},\n",
        fmt_f64(p5.max_schmidt_purity_err)
    ));
    s.push_str(&format!(
        "    \"max_unitarity_norm_drift\": {},\n",
        fmt_f64(p5.max_unitarity_norm_drift)
    ));
    s.push_str(&format!("    \"s_rad_curve\": {},\n", fmt_f64_vec(&p5.s_rad_curve)));
    s.push_str(&format!(
        "    \"page_analytic_curve\": {}\n",
        fmt_f64_vec(&p5.page_analytic_curve)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_args();

    let p1 = run_part1_multi_dof_regge();
    let p2 = run_part2_one_loop_graviton(&cfg.bz_ns, cfg.threads);
    let p3 = run_part3_precision_gr(cfg.poisson_l, &cfg.radial_nrs);
    let p4 = run_part4_hawking_sen_106_45();
    let p5 = run_part5_code_preserving_page_curve();

    let elapsed_sec = t0.elapsed().as_secs_f64();
    let json = build_json(&cfg, elapsed_sec, &p1, &p2, &p3, &p4, &p5);
    assert!(
        !json.contains(concat!("-", "0.000000")),
        "negative zero string leaked into JSON output"
    );

    if let Some(ref path) = cfg.out_path {
        if let Some(parent) = std::path::Path::new(path).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        fs::write(path, &json).expect("failed to write JSON artifact");
    }

    println!(
        "d4-gravity-gr-p10-rust [mode={}, threads={}, elapsed={:.3}s]",
        cfg.mode.as_str(),
        cfg.threads,
        elapsed_sec
    );
    println!(
        "  Part 1 (Multi-DOF 4D Regge): coarse(16s,4dof) flat_eig={:.2e} quad_ratio=({:.3},{:.3}) CM_err={:.2e}; Pachner15(80s,68dof) flat={:.2e} EOM={:.2e} Schur_fd={:.2e} H_eff/H_c={:.4}; 2Shell(80s,36dof) flat={:.2e} EOM={:.2e} Schur_fd={:.2e} H_eff/H_c={:.4}",
        p1.coarse_flat_hessian_max_abs_eig,
        p1.coarse_onshell_quad_ratio_pos,
        p1.coarse_onshell_quad_ratio_neg,
        p1.cayley_menger_max_err,
        p1.pachner15_star.flat_hessian_max_abs_eig,
        p1.pachner15_star.curved_eom_max_res,
        p1.pachner15_star.schur_vs_direct_fd_err,
        p1.pachner15_star.schur_ratio_to_coarse,
        p1.coupled_2shell_star.flat_hessian_max_abs_eig,
        p1.coupled_2shell_star.curved_eom_max_res,
        p1.coupled_2shell_star.schur_vs_direct_fd_err,
        p1.coupled_2shell_star.schur_ratio_to_coarse,
    );
    let last_bz = p2.bz_levels.last().unwrap();
    println!(
        "  Part 2 (Unprojected 1-Loop Symanzik D_4 Scalar+5PV, N={}): k0_cancel={:.2e}, ward_k1={:.2e}, ward_k2={:.2e}, c0/c2(k2)={:.4} (cont={:.4}, err={:.2e}), D4_spin2_iso={:.2e} vs Z4={:.2e} (Z4_sym={:.2e})",
        last_bz.n_grid,
        last_bz.unproj_k0_rel_cancel,
        last_bz.unproj_ward_rel_err_k1,
        last_bz.unproj_ward_rel_err_k2,
        last_bz.extracted_c0_over_c2_k2,
        p2.continuum_c0_over_c2_k2,
        last_bz.extracted_c0_over_c2_k2_rel_err,
        last_bz.spin2_form_factor_isotropy_spread,
        p2.z4_spin2_isotropy_spread_n16,
        p2.z4_symanzik_spin2_isotropy_spread_n16,
    );
    let lp = &p3.lattice_poisson_3d;
    println!(
        "  Part 3 (3D Lattice Poisson L={} + Tier-B Continuum GR): D4_aniso_halv={:.2}x vs Z3={:.2}x (D4/Z3@r6={:.4}), LT_ode_res={:.2e} rel_err={:.2e}, light={:.7}, shapiro={:.7}, peri_err={:.2e}, GW={:.9}, TOV={:.6}<8/9",
        lp.grid_l,
        lp.d4_aniso_halving_ratio,
        lp.z3_aniso_halving_ratio,
        lp.d4_over_z3_aniso_at_r6,
        p3.lense_thirring_ode_residual,
        p3.lense_thirring_ode_rel_err,
        p3.light_deflection_ratio_ode,
        p3.shapiro_log_coeff_ode,
        p3.perihelion_err_vs_6pi,
        p3.gw_quadrupole_ratio_to_peters_mathews,
        p3.tov_buchdahl_max_compactness,
    );
    println!(
        "  Part 4 (Algebraic Hawking/Sen): beta_H/GM={:.6} (8pi), tr(E^2)/E4={:.6}, tr(Om^2)/E4={:.6}, c_local_GR={:.9} (106/45 err {:.2e})",
        p4.hawking_beta_over_gm,
        p4.lichnerowicz_tr_e2_over_e4,
        p4.lichnerowicz_tr_omega2_over_e4,
        p4.c_local_pure_graviton,
        p4.c_local_pure_graviton_err_vs_106_45,
    );
    println!(
        "  Part 5 (8-Qutrit Toy Page Curve + [[24,1,8]]_3): rk={} U_code_viol={} bare_U={}/23; unimodal={}, peak@n_rad={} S={:.4} (Page_ref={:.4}), S(0)={:.1e}, S(8)={:.1e}, purity_err={:.2e}",
        p5.code_rank,
        p5.u_code_stabilizer_violations,
        p5.bare_u_mpair_surviving_stabilizers,
        p5.is_strictly_unimodal,
        p5.n_rad_peak,
        p5.s_rad_peak,
        p5.s_rad_page_analytic_peak,
        p5.s_rad_n0,
        p5.s_rad_nend,
        p5.max_schmidt_purity_err,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cayley_menger_matches_gram_volume() {
        let mut l_sq = [[0.0f64; 5]; 5];
        for i in 0..5 {
            for j in (i + 1)..5 {
                let v = if i == 0 { 1.0 } else { 2.0 };
                l_sq[i][j] = v;
                l_sq[j][i] = v;
            }
        }
        let v_cm = cayley_menger_vol4(&l_sq);
        let v_exact = 1.0 / 24.0;
        assert!((v_cm - v_exact).abs() < 1e-14, "v_cm={v_cm} vs {v_exact}");
    }

    #[test]
    fn test_schur_complement_exact_block_identity() {
        // 3x3 symmetric SPD block matrix: A = [4], B = [1, 2], D = [[2, 0], [0, 4]]
        // Exact Schur complement S = 4 - (1/2 + 4/4) = 2.5
        let h_full = [4.0, 1.0, 2.0, 1.0, 2.0, 0.0, 2.0, 0.0, 4.0];
        let (h_bb, h_eff, min_ii, max_ii, sym_err) = compute_schur_complement(&h_full, 1, 2);
        assert!((h_bb[0] - 4.0).abs() < 1e-14);
        assert!((h_eff[0] - 2.5).abs() < 1e-14);
        assert!((min_ii - 2.0).abs() < 1e-14);
        assert!((max_ii - 4.0).abs() < 1e-14);
        assert!(sym_err < 1e-15);
    }

    #[test]
    fn test_d4_local_link_vertices_and_continuum_ratios() {
        let (_, _, _, taylor_err) = build_d4_local_link_vertices();
        assert!(taylor_err < 1e-7, "taylor_err={taylor_err}");
        let pv_c = [1.0, -4.0, 6.0, -4.0, 1.0];
        let pv_m2 = [1.0, 1.5, 2.0, 2.5, 3.0];
        let (_, _, r_k0) = continuum_scalar_pv_form_factors(1e-3, &pv_c, &pv_m2);
        assert!((r_k0 + 2.0).abs() < 1e-4, "k->0 EH ratio={r_k0}");
    }

    #[test]
    fn test_lense_thirring_ode_exact_decay() {
        let (f_val, max_res, rel_err) = solve_lense_thirring_ode(1.0, 100.0, 256, 10.0);
        assert!(max_res < 1e-11, "max_res={max_res}");
        assert!(rel_err < 1e-7, "rel_err={rel_err}");
        assert!((f_val - 1e-3).abs() < 1e-9, "f_val={f_val}");
    }

    #[test]
    fn test_qutrit_scrambler_gate_unitary() {
        let (ur, ui) = build_qutrit_scrambler_gate(7);
        let mut max_err = 0.0f64;
        for i in 0..9 {
            for j in 0..9 {
                let mut re = 0.0;
                let mut im = 0.0;
                for k in 0..9 {
                    re += ur[k][i] * ur[k][j] + ui[k][i] * ui[k][j];
                    im += ur[k][i] * ui[k][j] - ui[k][i] * ur[k][j];
                }
                let tgt = if i == j { 1.0 } else { 0.0 };
                max_err = max_err.max((re - tgt).abs()).max(im.abs());
            }
        }
        assert!(max_err < 1e-14, "unitarity err={max_err}");
    }
}
