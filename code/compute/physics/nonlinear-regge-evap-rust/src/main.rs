use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Multi-Level 4D Simplicial Regge RG, Minisuperspace GR Convergence, and Code-Preserving Evaporation:
//   Part 1: Exact 3-Level Nested 4D D_4 Simplicial Regge Schur-Complement RG Hierarchy (fine -> mid -> coarse)
//           - Full 144-simplex 4D simplicial Regge calculus stars:
//             * Nested 2-Level 1-5 Pachner 144-simplex 4D 16-cell star (132 full 4D DOFs: 4 coarse
//               + 64 mid + 64 fine, full B_4 hyperoctahedral symmetry)
//             * 2-Shell + Inner 1-5 Pachner 144-simplex 4D star (100 full 4D DOFs: 4 coarse + 32 mid
//               + 64 fine, exercising ALL 6 blocks A, B, C, D, E, F with ||C||_F > 0)
//           - Separates exact algebraic Crabtree-Haynsworth Schur semigroup associativity on curved
//             4D Regge saddle Hessians (||S_2(S_1) - S_{12}||_F < 1e-12, schur_vs_direct_fd_err < 1e-4,
//             orientation_flips = 0, at lambda = 68*alpha = 5.67x continuum S^4 Einstein 12*alpha)
//             from SPD Loewner contraction (strict on the PSD zero-mode benchmark and on positive-
//             definite coarse modes, whereas Euclidean 4D Regge S_R - lam V_4 on the asymmetric
//             2-shell star exhibits indefinite conformal-mode saddle eigenvalues), plus Schlaefli
//             gradient identity, rigid-translation invariance, and discrete linearized Bianchi check
//   Part 2: Symmetry-Reduced 1D Variational Minisuperspace Einstein-Hilbert Solvers
//           (explicitly distinguished from full 144-simplex 4D simplicial Regge calculus in Part 1)
//           - Part 2A: 1D spherically symmetric variational minisuperspace Schwarzschild exterior
//             r/r_s in [2, 12], N = 8, 16, 32, 64 (and 128 in full mode), solved nonlinearly from
//             flat linear initial guess; verifies O(a^2) convergence to G_{mu nu} = 0, radial
//             curvature 2GM/r^3, Kretschmann 48G^2M^2/r^6, and Symanzik O(a^4) acceleration
//           - Part 2B: 1D homogeneous variational minisuperspace FLRW dust (w=0, k=0), radiation
//             (w=1/3, k=0), and curved closed dust (w=0, k=+1) solver via exact analytic tridiagonal
//             Newton across N = 8, 16, 32, 64 (+ 128 in full); verifies O(dt^2) decay of scale-factor
//             error, Friedmann constraint, and discrete Bianchi conservation
//   Part 3: Exact GF(3) Symplectic [[24, 1, 8]]_3 Verification & Unitary Logical-Qutrit Page Curve
//           (n = 8 smoke, n = 10 full) vs Analytic k ln 3 Thermal Hawking Negative Control
//           - 23/23 stabilizers preserved across t = 1..24 beats under explicit Sp(48, 3) scrambler
//             vs 5/23 surviving (18/23 broken) and both logicals broken under bare U's M_pair
//           - Exact unitary non-Clifford zeta_9 abstract logical-qutrit Page curve returning to
//             S(final) < 1e-12 vs strictly monotonic analytic thermal Hawking entropy k ln 3
//
// Pure Rust standard library + std::thread (zero external crates, zero PRNGs, 100% deterministic).
// CLI: --mode smoke|full [--out <path>]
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
    regge_grid_ns: Vec<usize>,
    page_n_qutrits: usize,
    extra_curvatures: bool,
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
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full [--out <path>]"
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

    let (regge_grid_ns, page_n_qutrits, extra_curvatures) = match mode {
        RunMode::Smoke => (vec![8usize, 16, 32, 64], 8usize, false),
        RunMode::Full => (vec![8usize, 16, 32, 64, 128], 10usize, true),
    };

    Config {
        mode,
        out_path,
        threads,
        regge_grid_ns,
        page_n_qutrits,
        extra_curvatures,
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
    if s.starts_with(concat!("-", "0.000000")) || s == concat!("-", "0.0") {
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
// LINEAR ALGEBRA PRIMITIVES (4x4 INVERSE, DENSE LINEAR SOLVER, SYMMETRIC & HERMITIAN EIGENSOLVERS)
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

/// Exact O(n) Thomas algorithm for tridiagonal linear systems:
///   sub[i] * x[i - 1] + diag[i] * x[i] + sup[i] * x[i + 1] = rhs[i].
fn solve_tridiagonal(sub: &[f64], diag: &[f64], sup: &[f64], rhs: &[f64]) -> Vec<f64> {
    let m = diag.len();
    assert_eq!(sub.len(), m);
    assert_eq!(sup.len(), m);
    assert_eq!(rhs.len(), m);
    if m == 0 {
        return Vec::new();
    }
    if m == 1 {
        assert!(diag[0].abs() > 1e-18, "singular 1x1 tridiagonal system");
        return vec![rhs[0] / diag[0]];
    }
    let mut c_prime = vec![0.0f64; m];
    let mut d_prime = vec![0.0f64; m];

    assert!(diag[0].abs() > 1e-18, "singular tridiagonal pivot at i=0");
    c_prime[0] = sup[0] / diag[0];
    d_prime[0] = rhs[0] / diag[0];

    for i in 1..m {
        let denom = diag[i] - sub[i] * c_prime[i - 1];
        assert!(denom.abs() > 1e-18, "singular tridiagonal pivot at i={i}");
        if i + 1 < m {
            c_prime[i] = sup[i] / denom;
        }
        d_prime[i] = (rhs[i] - sub[i] * d_prime[i - 1]) / denom;
    }

    let mut x = vec![0.0f64; m];
    x[m - 1] = d_prime[m - 1];
    for i in (0..(m - 1)).rev() {
        x[i] = d_prime[i] - c_prime[i] * x[i + 1];
    }
    x
}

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

/// Exact Hermitian eigensolver via Householder tridiagonalization to real symmetric tridiagonal
/// matrix followed by implicit QL with Wilkinson shifts. O(n^3) with small constant (~15 ms at n=243).
fn hermitian_eigenvalues(n: usize, h_re: &[f64], h_im: &[f64]) -> Vec<f64> {
    if n == 0 {
        return Vec::new();
    }
    if n == 1 {
        return vec![h_re[0]];
    }
    // Symmetrize into complex Hermitian matrix a = (ar, ai)
    let mut ar = vec![0.0f64; n * n];
    let mut ai = vec![0.0f64; n * n];
    for i in 0..n {
        ar[i * n + i] = h_re[i * n + i];
        for j in (i + 1)..n {
            let re = 0.5 * (h_re[i * n + j] + h_re[j * n + i]);
            let im = 0.5 * (h_im[i * n + j] - h_im[j * n + i]);
            ar[i * n + j] = re;
            ai[i * n + j] = im;
            ar[j * n + i] = re;
            ai[j * n + i] = -im;
        }
    }

    let mut d = vec![0.0f64; n];
    let mut e = vec![0.0f64; n]; // off-diagonal e[0..n-1]

    // Complex Householder tridiagonalization: reduce A to real symmetric tridiagonal (d, e)
    for k in 0..(n - 1) {
        // Column k below diagonal: rows (k+1)..n
        let mut norm_sq = 0.0f64;
        for i in (k + 1)..n {
            let re = ar[i * n + k];
            let im = ai[i * n + k];
            norm_sq += re * re + im * im;
        }
        let norm = norm_sq.sqrt();
        if norm < 1e-30 {
            e[k] = 0.0;
            continue;
        }

        // Choose phase alpha = -e^{i arg(x_0)} * norm so x_0 - alpha has maximal magnitude
        let x0_re = ar[(k + 1) * n + k];
        let x0_im = ai[(k + 1) * n + k];
        let x0_abs = x0_re.hypot(x0_im);
        let (ph_re, ph_im) = if x0_abs > 1e-30 {
            (x0_re / x0_abs, x0_im / x0_abs)
        } else {
            (1.0, 0.0)
        };
        // After reflection, subdiagonal entry becomes -ph * norm (real magnitude = norm; phase absorbed into diagonal gauge)
        e[k] = norm;

        // Householder vector v of length m = n - k - 1
        let m = n - (k + 1);
        let mut vr = vec![0.0f64; m];
        let mut vi = vec![0.0f64; m];
        vr[0] = x0_re + ph_re * norm;
        vi[0] = x0_im + ph_im * norm;
        for idx in 1..m {
            vr[idx] = ar[(k + 1 + idx) * n + k];
            vi[idx] = ai[(k + 1 + idx) * n + k];
        }
        let mut v_norm_sq = 0.0f64;
        for idx in 0..m {
            v_norm_sq += vr[idx] * vr[idx] + vi[idx] * vi[idx];
        }
        if v_norm_sq < 1e-30 {
            continue;
        }
        let beta = 2.0 / v_norm_sq;

        // p = beta * A_sub * v
        let mut pr = vec![0.0f64; m];
        let mut pi = vec![0.0f64; m];
        for i in 0..m {
            let row = k + 1 + i;
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..m {
                let col = k + 1 + j;
                let are = ar[row * n + col];
                let aim = ai[row * n + col];
                sr += are * vr[j] - aim * vi[j];
                si += are * vi[j] + aim * vr[j];
            }
            pr[i] = beta * sr;
            pi[i] = beta * si;
        }

        // gamma = (beta / 2) * (v^H p) (strictly real since A_sub is Hermitian)
        let mut vhp_re = 0.0f64;
        for i in 0..m {
            vhp_re += vr[i] * pr[i] + vi[i] * pi[i];
        }
        let gamma = 0.5 * beta * vhp_re;

        // w = p - gamma * v
        let mut wr = vec![0.0f64; m];
        let mut wi = vec![0.0f64; m];
        for i in 0..m {
            wr[i] = pr[i] - gamma * vr[i];
            wi[i] = pi[i] - gamma * vi[i];
        }

        // Update trailing Hermitian submatrix A_sub <- A_sub - v w^H - w v^H
        for i in 0..m {
            let row = k + 1 + i;
            for j in i..m {
                let col = k + 1 + j;
                // v_i conj(w_j) + w_i conj(v_j)
                let re_sub =
                    (vr[i] * wr[j] + vi[i] * wi[j]) + (wr[i] * vr[j] + wi[i] * vi[j]);
                let im_sub =
                    (vi[i] * wr[j] - vr[i] * wi[j]) + (wi[i] * vr[j] - wr[i] * vi[j]);
                ar[row * n + col] -= re_sub;
                ai[row * n + col] -= im_sub;
                if i == j {
                    ai[row * n + col] = 0.0;
                } else {
                    ar[col * n + row] = ar[row * n + col];
                    ai[col * n + row] = -ai[row * n + col];
                }
            }
        }
    }
    for i in 0..n {
        d[i] = ar[i * n + i];
    }
    e[n - 1] = 0.0;

    // Implicit QL algorithm with Wilkinson shifts on real symmetric tridiagonal (d, e)
    let mut e_work = e;
    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e_work[m].abs() <= 1e-15 * dd + 1e-300 {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 80 {
                panic!("tridiagonal QL did not converge at l={l}");
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e_work[l]);
            let r = g.hypot(1.0);
            g = d[m] - d[l] + e_work[l] / (g + r.copysign(g));
            let mut s = 1.0f64;
            let mut c = 1.0f64;
            let mut p = 0.0f64;
            let mut broke_zero = false;
            let mut i = m;
            while i > l {
                i -= 1;
                let f = s * e_work[i];
                let b = c * e_work[i];
                let r_step = f.hypot(g);
                e_work[i + 1] = r_step;
                if r_step == 0.0 {
                    d[i + 1] -= p;
                    e_work[m] = 0.0;
                    broke_zero = true;
                    break;
                }
                s = f / r_step;
                c = g / r_step;
                g = d[i + 1] - p;
                let rr = (d[i] - g) * s + 2.0 * c * b;
                p = s * rr;
                d[i + 1] = g + p;
                g = c * rr - b;
            }
            if !broke_zero {
                d[l] -= p;
                e_work[l] = g;
                e_work[m] = 0.0;
            }
        }
    }
    d.sort_by(|x, y| x.partial_cmp(y).unwrap());
    d
}

fn frob_diff(a: &[f64], b: &[f64]) -> f64 {
    assert_eq!(a.len(), b.len());
    let mut acc = 0.0f64;
    for i in 0..a.len() {
        let d = a[i] - b[i];
        acc += d * d;
    }
    acc.sqrt()
}

fn frob_norm(a: &[f64]) -> f64 {
    a.iter().map(|v| v * v).sum::<f64>().sqrt()
}

// =================================================================================================
// PART 1: EXACT 3-LEVEL NESTED 4D D_4 REGGE SCHUR-COMPLEMENT RG HIERARCHY
// =================================================================================================

struct MultiDofReggeMesh {
    n_verts: usize,
    edges: Vec<(usize, usize)>,
    simp_verts: Vec<[usize; 5]>,
    simp_edges: Vec<[usize; 10]>,
    tris: Vec<[usize; 3]>,
    tri_is_bnd: Vec<bool>,
    simp_tris: Vec<[usize; 10]>,
    tri_edges: Vec<[usize; 3]>,
    /// Interior vertex indices ordered as: [coarse..., mid..., fine...]
    int_verts: Vec<usize>,
    n_coarse_verts: usize,
    n_mid_verts: usize,
    n_fine_verts: usize,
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
    n_coarse_verts: usize,
    n_mid_verts: usize,
    n_fine_verts: usize,
) -> MultiDofReggeMesh {
    assert_eq!(int_verts.len(), n_coarse_verts + n_mid_verts + n_fine_verts);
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
        edges,
        simp_verts: simplices,
        simp_edges,
        tris,
        tri_is_bnd,
        simp_tris,
        tri_edges,
        int_verts,
        n_coarse_verts,
        n_mid_verts,
        n_fine_verts,
    }
}

/// Un-subdivided 4D 16-cell star (16 simplices, 4 coarse DOFs).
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
    let mesh = build_multi_dof_mesh(9, &is_bnd, simplices, vec![0], 1, 0, 0);
    (mesh, base_q)
}

/// Nested 2-Level 1-5 Pachner 4D 16-Cell Star (full B_4 hyperoctahedral symmetry):
///   Vertex 0: coarse center (0,0,0,0) -> 4 coarse DOFs (x)
///   Vertices 1..=8: outer boundary at ±1.0 e_mu -> fixed boundary
///   Vertices 9..=24: 16 mid 1-5 Pachner vertices at 0.2*(s0,s1,s2,s3) -> 64 mid DOFs (y)
///   Vertices 25..=40: 16 fine 1-5 Pachner vertices inside outer children O_m at 0.24*(s0,s1,s2,s3) -> 64 fine DOFs (z)
///   Total: 144 actual 4-simplices (64 inner + 80 outer 2nd-level), 132 interior DOFs.
fn build_nested_pachner2_16cell_mesh() -> (MultiDofReggeMesh, Vec<[f64; 4]>) {
    let mut base_q = vec![[0.0f64; 4]; 41];
    for ax in 0..4 {
        base_q[1 + 2 * ax][ax] = 1.0;
        base_q[1 + 2 * ax + 1][ax] = -1.0;
    }
    let mut is_bnd = vec![false; 41];
    for v in 1..=8 {
        is_bnd[v] = true;
    }
    let mut simplices = Vec::with_capacity(144);
    for mask in 0..16usize {
        let s0 = if (mask & 1) == 0 { 1.0 } else { -1.0 };
        let s1 = if (mask & 2) == 0 { 1.0 } else { -1.0 };
        let s2 = if (mask & 4) == 0 { 1.0 } else { -1.0 };
        let s3 = if (mask & 8) == 0 { 1.0 } else { -1.0 };
        let v0 = 1 + if (mask & 1) == 0 { 0 } else { 1 };
        let v1 = 3 + if (mask & 2) == 0 { 0 } else { 1 };
        let v2 = 5 + if (mask & 4) == 0 { 0 } else { 1 };
        let v3 = 7 + if (mask & 8) == 0 { 0 } else { 1 };
        let w_mid = 9 + mask;
        let z_fine = 25 + mask;
        // Level-1 barycenter of [0, v0, v1, v2, v3]: 0.2 * (s0, s1, s2, s3)
        base_q[w_mid] = [0.2 * s0, 0.2 * s1, 0.2 * s2, 0.2 * s3];
        // Level-2 barycenter of outer child [w_mid, v0, v1, v2, v3]: (0.2 + 1.0)/5 = 0.24 * (s0, s1, s2, s3)
        base_q[z_fine] = [0.24 * s0, 0.24 * s1, 0.24 * s2, 0.24 * s3];

        // 4 inner children containing vertex 0
        let parent = [0, v0, v1, v2, v3];
        for m in 1..5 {
            let mut sub = [0usize; 5];
            sub[0] = w_mid;
            let mut k = 1;
            for j in 0..5 {
                if j != m {
                    sub[k] = parent[j];
                    k += 1;
                }
            }
            simplices.push(sub);
        }
        // 5 level-2 sub-simplices replacing outer child [w_mid, v0, v1, v2, v3]
        let outer_child = [w_mid, v0, v1, v2, v3];
        for m in 0..5 {
            let mut sub = [0usize; 5];
            sub[0] = z_fine;
            let mut k = 1;
            for j in 0..5 {
                if j != m {
                    sub[k] = outer_child[j];
                    k += 1;
                }
            }
            simplices.push(sub);
        }
    }
    let mut int_verts = Vec::with_capacity(33);
    int_verts.push(0); // coarse (1 vert = 4 DOFs)
    for v in 9..=24 {
        int_verts.push(v); // mid (16 verts = 64 DOFs)
    }
    for v in 25..=40 {
        int_verts.push(v); // fine (16 verts = 64 DOFs)
    }
    let mesh = build_multi_dof_mesh(41, &is_bnd, simplices, int_verts, 1, 16, 16);
    (mesh, base_q)
}

/// 2-Shell + Inner 1-5 Pachner Nested 4D 16-Cell Star:
///   Vertex 0: coarse center (0,0,0,0) -> 4 coarse DOFs (x)
///   Vertices 1..=8: mid shell at ±0.5 e_mu -> 32 mid DOFs (y)
///   Vertices 17..=32: 16 fine 1-5 Pachner vertices inside inner simplices -> 64 fine DOFs (z)
///   Vertices 9..=16: outer boundary at ±1.0 e_mu -> fixed boundary
///   Total: 144 actual 4-simplices (80 inner Pachner + 64 outer Freudenthal), 100 interior DOFs.
///   All 3 off-diagonal coupling blocks B = H_{xy}, C = H_{xz}, E = H_{yz} are genuinely non-zero!
fn build_2shell_pachner_nested_mesh() -> (MultiDofReggeMesh, Vec<[f64; 4]>) {
    let mut base_q = vec![[0.0f64; 4]; 33];
    for ax in 0..4 {
        base_q[1 + 2 * ax][ax] = 0.5;
        base_q[1 + 2 * ax + 1][ax] = -0.5;
        base_q[9 + 2 * ax][ax] = 1.0;
        base_q[9 + 2 * ax + 1][ax] = -1.0;
    }
    let mut is_bnd = vec![false; 33];
    for v in 9..=16 {
        is_bnd[v] = true;
    }
    let mut simplices = Vec::with_capacity(144);
    for mask in 0..16usize {
        let s0 = if (mask & 1) == 0 { 1.0 } else { -1.0 };
        let s1 = if (mask & 2) == 0 { 1.0 } else { -1.0 };
        let s2 = if (mask & 4) == 0 { 1.0 } else { -1.0 };
        let s3 = if (mask & 8) == 0 { 1.0 } else { -1.0 };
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
        let v_pach = 17 + mask;
        // Flat barycenter of [0, a0, a1, a2, a3] is 0.1 * (s0, s1, s2, s3)
        base_q[v_pach] = [0.1 * s0, 0.1 * s1, 0.1 * s2, 0.1 * s3];
        let parent = [0, a[0], a[1], a[2], a[3]];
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
        // Outer Freudenthal shell (a -> b)
        simplices.push([a[0], a[1], a[2], a[3], b[3]]);
        simplices.push([a[0], a[1], a[2], b[2], b[3]]);
        simplices.push([a[0], a[1], b[1], b[2], b[3]]);
        simplices.push([a[0], b[0], b[1], b[2], b[3]]);
    }
    let mut int_verts = Vec::with_capacity(25);
    int_verts.push(0); // coarse (1 vert = 4 DOFs)
    for v in 1..=8 {
        int_verts.push(v); // mid (8 verts = 32 DOFs)
    }
    for v in 17..=32 {
        int_verts.push(v); // fine (16 verts = 64 DOFs)
    }
    let mesh = build_multi_dof_mesh(33, &is_bnd, simplices, int_verts, 1, 8, 16);
    (mesh, base_q)
}

#[inline]
fn embed_4d_chart(q: [f64; 4], alpha: f64) -> ([f64; 5], f64) {
    if alpha.abs() < 1e-15 {
        return ([q[0], q[1], q[2], q[3], 0.0], 0.0);
    }
    let q2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
    if alpha > 0.0 {
        let l2 = 0.25 / alpha;
        assert!(
            q2 < l2,
            "vertex coordinate left S^4 chart hemisphere: q2={q2:.6e} >= l2={l2:.6e} (alpha={alpha:.6e})"
        );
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
    grad_q: Vec<[f64; 4]>,
}

fn eval_multi_dof_regge(
    mesh: &MultiDofReggeMesh,
    verts_q: &[[f64; 4]],
    alpha: f64,
    lam: f64,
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

    for (s_idx, se) in mesh.simp_edges.iter().enumerate() {
        let st = &mesh.simp_tris[s_idx];
        let r = [edge_sq[se[0]], edge_sq[se[1]], edge_sq[se[2]], edge_sq[se[3]]];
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
                grad_q: vec![[f64::NAN; 4]; n_v],
            };
        }
        let v_s = det_g.sqrt() / 24.0;
        v4_tot += v_s;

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

        for a in 0..4 {
            let cos_th = (row_k[a] / (sum_k * k_inv[a][a]).sqrt()).clamp(-1.0, 1.0);
            tri_theta[st[a]] += cos_th.acos();
        }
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

    let mut grad_q = vec![[0.0f64; 4]; n_v];
    for (ei, &(u, v)) in mesh.edges.iter().enumerate() {
        let g_e = grad_sq[ei];
        let dw_uv = p5[u][4] - p5[v][4];
        let sign_w = if alpha > 0.0 {
            -1.0
        } else if alpha < 0.0 {
            1.0
        } else {
            0.0
        };
        for mu in 0..4 {
            let dq_uv = p5[u][mu] - p5[v][mu];
            // d(l^2)/dq_u = 2 (q_u - q_v) + 2 sign(alpha) (w_u - w_v) * dw_u/dq_u
            // For alpha > 0: l^2 = |dq|^2 + (w_u - w_v)^2, dw_u/dq_u = -q_u / w_u -> -2 dw_uv q_u / w_u
            // For alpha < 0: l^2 = |dq|^2 - (w_u - w_v)^2, dw_u/dq_u = +q_u / w_u -> -2 dw_uv q_u / w_u
            // Notice BOTH signs give -2 * dw_uv * q_u * inv_w[u] when alpha != 0!
            let w_term_u = if sign_w != 0.0 {
                -2.0 * dw_uv * p5[u][mu] * inv_w[u]
            } else {
                0.0
            };
            let w_term_v = if sign_w != 0.0 {
                2.0 * dw_uv * p5[v][mu] * inv_w[v]
            } else {
                0.0
            };
            grad_q[u][mu] += g_e * (2.0 * dq_uv + w_term_u);
            grad_q[v][mu] += g_e * (-2.0 * dq_uv + w_term_v);
        }
    }

    MultiDofEval {
        s_on_shell: s_int + s_bnd - lam * v4_tot,
        s_int,
        grad_q,
    }
}

/// Multi-threaded full vertex Hessian via central finite differences of analytic Schlaefli gradient.
fn compute_full_vertex_hessian_parallel(
    mesh: &MultiDofReggeMesh,
    verts_q: &[[f64; 4]],
    alpha: f64,
    lam: f64,
    threads: usize,
) -> Vec<f64> {
    let n_dof = 4 * mesh.int_verts.len();
    let dh = 1e-6;
    let n_threads = threads.min(n_dof).max(1);

    let cols: Vec<Vec<f64>> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let start = tid * n_dof / n_threads;
            let end = (tid + 1) * n_dof / n_threads;
            handles.push(s.spawn(move || {
                let mut local_cols = Vec::with_capacity(end - start);
                let mut q_work = verts_q.to_vec();
                for col in start..end {
                    let j_v = col / 4;
                    let mu_j = col % 4;
                    let vid_j = mesh.int_verts[j_v];
                    let orig = q_work[vid_j][mu_j];
                    q_work[vid_j][mu_j] = orig + dh;
                    let gp = eval_multi_dof_regge(mesh, &q_work, alpha, lam).grad_q;
                    q_work[vid_j][mu_j] = orig - dh;
                    let gm = eval_multi_dof_regge(mesh, &q_work, alpha, lam).grad_q;
                    q_work[vid_j][mu_j] = orig;
                    let mut col_vec = vec![0.0f64; n_dof];
                    for (i_v, &vid_i) in mesh.int_verts.iter().enumerate() {
                        for mu_i in 0..4 {
                            col_vec[4 * i_v + mu_i] = (gp[vid_i][mu_i] - gm[vid_i][mu_i]) / (2.0 * dh);
                        }
                    }
                    local_cols.push((col, col_vec));
                }
                local_cols
            }));
        }
        let mut all_cols = vec![Vec::new(); n_dof];
        for h in handles {
            for (col, vec_col) in h.join().expect("hessian thread panicked") {
                all_cols[col] = vec_col;
            }
        }
        all_cols
    });

    let mut hess = vec![0.0f64; n_dof * n_dof];
    for col in 0..n_dof {
        for row in 0..n_dof {
            hess[row * n_dof + col] = cols[col][row];
        }
    }
    hess
}

/// Signed 4x4 determinant via partial-pivoting Gaussian elimination (for 4-simplex orientation checks).
fn det4(mut a: [[f64; 4]; 4]) -> f64 {
    let mut det = 1.0f64;
    for col in 0..4 {
        let mut piv = col;
        let mut mx = a[col][col].abs();
        for r in (col + 1)..4 {
            let v = a[r][col].abs();
            if v > mx {
                mx = v;
                piv = r;
            }
        }
        if mx < 1e-18 {
            return 0.0;
        }
        if piv != col {
            a.swap(piv, col);
            det = -det;
        }
        let pv = a[col][col];
        det *= pv;
        for r in (col + 1)..4 {
            let f = a[r][col] / pv;
            for c in (col + 1)..4 {
                a[r][c] -= f * a[col][c];
            }
        }
    }
    det
}

/// Signed chart-space 4-simplex orientation determinants det([q_{v1}-q_{v0}, ..., q_{v4}-q_{v0}]).
/// Unlike the unsigned Gram determinant det_g = (24 V_4)^2 >= 0, these detect inverted/folded simplices.
fn simplex_orientations(mesh: &MultiDofReggeMesh, verts_q: &[[f64; 4]]) -> Vec<f64> {
    mesh.simp_verts
        .iter()
        .map(|s| {
            let q0 = verts_q[s[0]];
            let mut m = [[0.0f64; 4]; 4];
            for k in 0..4 {
                let qk = verts_q[s[k + 1]];
                for mu in 0..4 {
                    m[k][mu] = qk[mu] - q0[mu];
                }
            }
            det4(m)
        })
        .collect()
}

fn solve_noncoarse_onshell(
    mesh: &MultiDofReggeMesh,
    verts_q_init: &[[f64; 4]],
    orig_orient: &[f64],
    alpha: f64,
    lam: f64,
    threads: usize,
) -> (Vec<[f64; 4]>, f64, usize) {
    let mut q = verts_q_init.to_vec();
    let active_verts = &mesh.int_verts[mesh.n_coarse_verts..];
    let n_act = 4 * active_verts.len();
    if n_act == 0 {
        return (q, 0.0, 0);
    }

    let get_grad = |qv: &[[f64; 4]]| -> Vec<f64> {
        let ev = eval_multi_dof_regge(mesh, qv, alpha, lam);
        let mut g = Vec::with_capacity(n_act);
        for &vid in active_verts {
            for mu in 0..4 {
                g.push(ev.grad_q[vid][mu]);
            }
        }
        g
    };

    let mut iters = 0usize;
    let dh = 1e-6;
    let n_threads = threads.min(n_act).max(1);

    for it in 0..60 {
        let g0 = get_grad(&q);
        let max_res = g0.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
        let l2_0: f64 = g0.iter().map(|v| v * v).sum::<f64>().sqrt();
        if max_res < 1e-13 {
            break;
        }
        iters = it + 1;

        let q_snap = q.clone();
        let jac_cols: Vec<(usize, Vec<f64>)> = thread::scope(|s| {
            let mut handles = Vec::with_capacity(n_threads);
            for tid in 0..n_threads {
                let start = tid * n_act / n_threads;
                let end = (tid + 1) * n_act / n_threads;
                let q_ref = &q_snap;
                handles.push(s.spawn(move || {
                    let mut out = Vec::with_capacity(end - start);
                    let mut q_work = q_ref.clone();
                    for col in start..end {
                        let jv = col / 4;
                        let mj = col % 4;
                        let vid_j = active_verts[jv];
                        let orig = q_work[vid_j][mj];
                        q_work[vid_j][mj] = orig + dh;
                        let gp = eval_multi_dof_regge(mesh, &q_work, alpha, lam).grad_q;
                        q_work[vid_j][mj] = orig - dh;
                        let gm = eval_multi_dof_regge(mesh, &q_work, alpha, lam).grad_q;
                        q_work[vid_j][mj] = orig;
                        let mut cvec = vec![0.0f64; n_act];
                        for (iv, &vid_i) in active_verts.iter().enumerate() {
                            for mi in 0..4 {
                                cvec[4 * iv + mi] = (gp[vid_i][mi] - gm[vid_i][mi]) / (2.0 * dh);
                            }
                        }
                        out.push((col, cvec));
                    }
                    out
                }));
            }
            let mut merged = Vec::with_capacity(n_act);
            for h in handles {
                merged.extend(h.join().expect("newton jacobian thread panicked"));
            }
            merged
        });

        let mut jac = vec![0.0f64; n_act * n_act];
        for (col, cvec) in jac_cols {
            for row in 0..n_act {
                jac[row * n_act + col] = cvec[row];
            }
        }
        let rhs: Vec<f64> = g0.iter().map(|&v| -v).collect();
        let dx = solve_linear_system(n_act, &jac, &rhs);

        let mut step = 1.0;
        let mut accepted = false;
        for _ in 0..24 {
            let mut trial = q.clone();
            for (iv, &vid) in active_verts.iter().enumerate() {
                for mi in 0..4 {
                    trial[vid][mi] += step * dx[4 * iv + mi];
                }
            }
            let trial_orient = simplex_orientations(mesh, &trial);
            let orient_ok = trial_orient
                .iter()
                .zip(orig_orient.iter())
                .all(|(&o, &o0)| o * o0 > 1e-12);
            if orient_ok {
                let gt = get_grad(&trial);
                if gt.iter().all(|v| v.is_finite()) {
                    let nr_l2: f64 = gt.iter().map(|v| v * v).sum::<f64>().sqrt();
                    if nr_l2 < l2_0 {
                        q = trial;
                        accepted = true;
                        break;
                    }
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

struct BlockSpectrum {
    min_eig: f64,
    max_eig: f64,
    min_abs_eig: f64,
    n_neg_eigs: usize,
}

/// Exact Schur complement S = H_bb - H_bi H_ii^{-1} H_ib on symmetric block matrix of size (n_b + n_i).
/// Reports the full signed spectral summary (min_eig, max_eig, min_abs_eig, n_neg_eigs) of H_ii
/// without masking negative conformal-mode saddle eigenvalues.
fn compute_schur_complement(
    h_full: &[f64],
    n_b: usize,
    n_i: usize,
) -> (Vec<f64>, Vec<f64>, BlockSpectrum, f64) {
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
            h_ii[r * n_i + c] =
                0.5 * (h_full[(n_b + r) * n + (n_b + c)] + h_full[(n_b + c) * n + (n_b + r)]);
        }
    }

    let eigs_ii = sym_eigenvalues(n_i, &h_ii);
    let min_eig = clean_zero(*eigs_ii.first().expect("non-empty Schur block"));
    let max_eig = clean_zero(*eigs_ii.last().expect("non-empty Schur block"));
    let min_abs_eig = eigs_ii.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
    let n_neg_eigs = eigs_ii.iter().filter(|&&v| v < -1e-12).count();
    let spec = BlockSpectrum {
        min_eig,
        max_eig,
        min_abs_eig,
        n_neg_eigs,
    };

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
    (h_bb, h_eff, spec, sym_err)
}

/// Extract sub-block M[r0..r0+nr, c0..c0+nc] from a square matrix of stride n.
fn extract_block(mat: &[f64], n: usize, r0: usize, nr: usize, c0: usize, nc: usize) -> Vec<f64> {
    let mut out = vec![0.0f64; nr * nc];
    for r in 0..nr {
        for c in 0..nc {
            out[r * nc + c] = mat[(r0 + r) * n + (c0 + c)];
        }
    }
    out
}

/// Common O(alpha) bulk cosmological constant multiplier inside the strict interior-equilibrium
/// window shared by all 144-simplex 3-level nested 4D Regge stars (both B_4-symmetric nested
/// 2-level 1-5 Pachner and 2-shell + inner Pachner hierarchies at alpha = 0.01 and 0.02).
/// Note: lambda = 68 * alpha is 5.67x the continuum S^4 Einstein value 12 * alpha (68/12 = 17/3),
/// reflecting a coarse 2-shell chordal-star discretization offset rather than a continuum match.
const MATCHED_REGGE_LAM_MULT: f64 = 68.0;

struct ThreeLevelRgHierarchyReport {
    name: &'static str,
    alpha: f64,
    coarse_ref_eig_signed: f64,
    n_simplices: usize,
    n_interior_triangles: usize,
    n_boundary_triangles: usize,
    n_coarse_dofs: usize,
    n_mid_dofs: usize,
    n_fine_dofs: usize,
    n_total_dofs: usize,
    flat_hessian_max_abs_eig: f64,
    curved_eom_max_res: f64,
    curved_newton_iters: usize,
    orientation_flips: usize,
    coupling_b_frob: f64,
    coupling_c_frob: f64,
    coupling_e_frob: f64,
    fine_f_min_eig: f64,
    fine_f_max_eig: f64,
    fine_f_n_neg_eigs: usize,
    fine_f_min_abs_eig: f64,
    mid_d1_min_eig: f64,
    mid_d1_max_eig: f64,
    mid_d1_n_neg_eigs: usize,
    mid_d1_min_abs_eig: f64,
    joint_yz_min_eig: f64,
    joint_yz_max_eig: f64,
    joint_yz_n_neg_eigs: usize,
    joint_yz_min_abs_eig: f64,
    s2_n_neg_eigs: usize,
    is_saddle_hessian: bool,
    a0_coarse_eigs: Vec<f64>,
    a1_after_fine_eigs: Vec<f64>,
    s2_of_s1_eigs: Vec<f64>,
    s12_direct_eigs: Vec<f64>,
    semigroup_frob_err: f64,
    s2_of_s1_sym_err: f64,
    s12_sym_err: f64,
    schur_vs_direct_fd_err: f64,
    rg_contraction_a1_over_a0: f64,
    rg_contraction_s2_over_a1: f64,
    rg_contraction_s2_over_a0: f64,
    rg_ratio_to_unsubdivided_coarse: f64,
    strict_eigenvalue_contraction: bool,
}

fn analyze_three_level_hierarchy(
    name: &'static str,
    mesh: &MultiDofReggeMesh,
    base_q: &[[f64; 4]],
    alpha: f64,
    coarse_ref_eig_signed: f64,
    threads: usize,
) -> ThreeLevelRgHierarchyReport {
    let m = 4 * mesh.n_coarse_verts;
    let n = 4 * mesh.n_mid_verts;
    let p = 4 * mesh.n_fine_verts;
    let total = m + n + p;

    let n_int_tris = mesh.tri_is_bnd.iter().filter(|&&b| !b).count();
    let n_bnd_tris = mesh.tri_is_bnd.iter().filter(|&&b| b).count();

    // 1. Flat space (alpha = 0): exact zero modes across ALL 3 levels
    let h_flat = compute_full_vertex_hessian_parallel(mesh, base_q, 0.0, 0.0, threads);
    let flat_eigs = sym_eigenvalues(total, &h_flat);
    let flat_hessian_max_abs_eig = flat_eigs.iter().map(|v| v.abs()).fold(0.0f64, f64::max);

    // 2. Curved on-shell background S^4(L) at alpha with matched bulk lambda = 68 * alpha
    let lam = MATCHED_REGGE_LAM_MULT * alpha;
    let r_bnd = (1.0 - alpha).sqrt();
    let q_init: Vec<[f64; 4]> = base_q
        .iter()
        .map(|q| [q[0] * r_bnd, q[1] * r_bnd, q[2] * r_bnd, q[3] * r_bnd])
        .collect();
    let orig_orient = simplex_orientations(mesh, &q_init);
    let (q_onshell, curved_eom_max_res, curved_newton_iters) =
        solve_noncoarse_onshell(mesh, &q_init, &orig_orient, alpha, lam, threads);
    let opt_orient = simplex_orientations(mesh, &q_onshell);
    let orientation_flips = opt_orient
        .iter()
        .zip(orig_orient.iter())
        .filter(|&(&o, &o0)| !(o * o0 > 0.0))
        .count();

    // 3. Full (m + n + p) x (m + n + p) symmetric Hessian
    let mut h_full = compute_full_vertex_hessian_parallel(mesh, &q_onshell, alpha, lam, threads);
    for r in 0..total {
        for c in (r + 1)..total {
            let avg = 0.5 * (h_full[r * total + c] + h_full[c * total + r]);
            h_full[r * total + c] = avg;
            h_full[c * total + r] = avg;
        }
    }

    let a0 = extract_block(&h_full, total, 0, m, 0, m);
    let b_blk = extract_block(&h_full, total, 0, m, m, n);
    let c_blk = extract_block(&h_full, total, 0, m, m + n, p);
    let e_blk = extract_block(&h_full, total, m, n, m + n, p);

    let coupling_b_frob = frob_norm(&b_blk);
    let coupling_c_frob = frob_norm(&c_blk);
    let coupling_e_frob = frob_norm(&e_blk);

    // Step 1: Integrate out FINE block z (size p) -> intermediate effective Hessian S_1 of size (m + n)
    let (_h_xy, s1_mat, fine_f_spec, _s1_sym_err) =
        compute_schur_complement(&h_full, m + n, p);
    let a1 = extract_block(&s1_mat, m + n, 0, m, 0, m);

    // Step 2: Integrate out MID block y (size n) from S_1 -> 2-step coarse effective Hessian S_2(S_1) of size m
    let (_a1_dup, s2_of_s1, mid_d1_spec, s2_of_s1_sym_err) =
        compute_schur_complement(&s1_mat, m, n);

    // Direct 1-step joint elimination of (mid, fine) = (y, z) of size (n + p) -> S_{12} of size m
    let (_a0_dup, s12_direct, joint_yz_spec, s12_sym_err) =
        compute_schur_complement(&h_full, m, n + p);

    // Exact algebraic Crabtree-Haynsworth RG semigroup associativity check: ||S_2(S_1) - S_{12}||_F
    // Holds identically on invertible saddle Hessians regardless of eigenvalue signs.
    let semigroup_frob_err = frob_diff(&s2_of_s1, &s12_direct);

    // Independent direct finite-difference Hessian of on-shell action S_on(x, y*(x), z*(x, y*(x)))
    // Fail-closed: assert Newton convergence and zero simplex orientation flips on every +-dx_fd solve.
    let dx_fd = 1e-5;
    let mut h_fd = vec![0.0f64; m * m];
    for col in 0..m {
        let mut qp = q_onshell.clone();
        qp[0][col] += dx_fd;
        let (qp_opt, res_p, iters_p) =
            solve_noncoarse_onshell(mesh, &qp, &orig_orient, alpha, lam, threads);
        let flips_p = simplex_orientations(mesh, &qp_opt)
            .iter()
            .zip(orig_orient.iter())
            .filter(|&(&o, &o0)| !(o * o0 > 0.0))
            .count();
        assert!(
            res_p < 1e-11 && flips_p == 0,
            "{name} +dx_fd solve failed at col={col}: res={res_p:.3e}, iters={iters_p}, flips={flips_p}"
        );
        let gp = eval_multi_dof_regge(mesh, &qp_opt, alpha, lam).grad_q[0];

        let mut qm = q_onshell.clone();
        qm[0][col] -= dx_fd;
        let (qm_opt, res_m, iters_m) =
            solve_noncoarse_onshell(mesh, &qm, &orig_orient, alpha, lam, threads);
        let flips_m = simplex_orientations(mesh, &qm_opt)
            .iter()
            .zip(orig_orient.iter())
            .filter(|&(&o, &o0)| !(o * o0 > 0.0))
            .count();
        assert!(
            res_m < 1e-11 && flips_m == 0,
            "{name} -dx_fd solve failed at col={col}: res={res_m:.3e}, iters={iters_m}, flips={flips_m}"
        );
        let gm = eval_multi_dof_regge(mesh, &qm_opt, alpha, lam).grad_q[0];

        for row in 0..m {
            h_fd[row * m + col] = (gp[row] - gm[row]) / (2.0 * dx_fd);
        }
    }
    let schur_vs_direct_fd_err = frob_diff(&s2_of_s1, &h_fd);

    let a0_coarse_eigs = sym_eigenvalues(m, &a0);
    let a1_after_fine_eigs = sym_eigenvalues(m, &a1);
    let s2_of_s1_eigs = sym_eigenvalues(m, &s2_of_s1);
    let s12_direct_eigs = sym_eigenvalues(m, &s12_direct);

    // Unsigned mean-|lambda| spectral-magnitude ratios (reported transparently alongside signed
    // spectra; NOT monotone SPD contraction when saddle blocks or S_2(S_1) are indefinite).
    let mean_abs = |v: &[f64]| -> f64 { v.iter().map(|x| x.abs()).sum::<f64>() / (v.len() as f64) };
    let a0_mean = mean_abs(&a0_coarse_eigs);
    let a1_mean = mean_abs(&a1_after_fine_eigs);
    let s2_mean = mean_abs(&s2_of_s1_eigs);

    let s2_n_neg_eigs = s2_of_s1_eigs.iter().filter(|&&v| v < -1e-12).count();
    let is_saddle_hessian = fine_f_spec.n_neg_eigs > 0
        || mid_d1_spec.n_neg_eigs > 0
        || joint_yz_spec.n_neg_eigs > 0
        || s2_n_neg_eigs > 0;

    // Positive-definite coarse-mode contraction check (holds strictly on B_4-isotropic positive-
    // definite modes; false on indefinite conformal-mode saddle Hessians).
    let strict_eigenvalue_contraction = (0..m).all(|k| {
        s2_of_s1_eigs[k] > 0.0
            && s2_of_s1_eigs[k] < a1_after_fine_eigs[k] + 1e-12
            && a1_after_fine_eigs[k] <= a0_coarse_eigs[k] + 1e-12
            && s2_of_s1_eigs[k] < a0_coarse_eigs[k]
    });

    ThreeLevelRgHierarchyReport {
        name,
        alpha,
        coarse_ref_eig_signed,
        n_simplices: mesh.simp_edges.len(),
        n_interior_triangles: n_int_tris,
        n_boundary_triangles: n_bnd_tris,
        n_coarse_dofs: m,
        n_mid_dofs: n,
        n_fine_dofs: p,
        n_total_dofs: total,
        flat_hessian_max_abs_eig,
        curved_eom_max_res,
        curved_newton_iters,
        orientation_flips,
        coupling_b_frob,
        coupling_c_frob,
        coupling_e_frob,
        fine_f_min_eig: fine_f_spec.min_eig,
        fine_f_max_eig: fine_f_spec.max_eig,
        fine_f_n_neg_eigs: fine_f_spec.n_neg_eigs,
        fine_f_min_abs_eig: fine_f_spec.min_abs_eig,
        mid_d1_min_eig: mid_d1_spec.min_eig,
        mid_d1_max_eig: mid_d1_spec.max_eig,
        mid_d1_n_neg_eigs: mid_d1_spec.n_neg_eigs,
        mid_d1_min_abs_eig: mid_d1_spec.min_abs_eig,
        joint_yz_min_eig: joint_yz_spec.min_eig,
        joint_yz_max_eig: joint_yz_spec.max_eig,
        joint_yz_n_neg_eigs: joint_yz_spec.n_neg_eigs,
        joint_yz_min_abs_eig: joint_yz_spec.min_abs_eig,
        s2_n_neg_eigs,
        is_saddle_hessian,
        a0_coarse_eigs,
        a1_after_fine_eigs,
        s2_of_s1_eigs,
        s12_direct_eigs,
        semigroup_frob_err,
        s2_of_s1_sym_err,
        s12_sym_err,
        schur_vs_direct_fd_err,
        rg_contraction_a1_over_a0: a1_mean / a0_mean,
        rg_contraction_s2_over_a1: s2_mean / a1_mean,
        rg_contraction_s2_over_a0: s2_mean / a0_mean,
        rg_ratio_to_unsubdivided_coarse: s2_mean / coarse_ref_eig_signed.abs(),
        strict_eigenvalue_contraction,
    }
}

struct Part1Report {
    schlaefli_grad_max_err: f64,
    rigid_translation_max_err: f64,
    discrete_bianchi_flat_star_res: f64,
    zero_mode_2level_preservation_err: f64,
    zero_mode_2level_semigroup_err: f64,
    zero_mode_2level_strict_loewner_contraction: bool,
    zero_mode_2level_a0_eigs: Vec<f64>,
    zero_mode_2level_a1_eigs: Vec<f64>,
    zero_mode_2level_s2_eigs: Vec<f64>,
    coarse_ref_eig_alpha02: f64,
    coarse_ref_eigs_alpha02: Vec<f64>,
    nested_pachner2_132dof: ThreeLevelRgHierarchyReport,
    two_shell_pachner_100dof: ThreeLevelRgHierarchyReport,
    extra_alpha01_pachner_100dof: Option<ThreeLevelRgHierarchyReport>,
    tier_c_boundary_note: &'static str,
}

fn run_part1_multilevel_rg(threads: usize, extra_curvatures: bool) -> Part1Report {
    let (coarse_mesh, coarse_base) = build_coarse_16cell_mesh();
    let alpha02: f64 = 0.02;
    let lam02: f64 = MATCHED_REGGE_LAM_MULT * alpha02;
    let r_bnd02 = (1.0 - alpha02).sqrt();
    let coarse_q02: Vec<[f64; 4]> = coarse_base
        .iter()
        .map(|q| [q[0] * r_bnd02, q[1] * r_bnd02, q[2] * r_bnd02, q[3] * r_bnd02])
        .collect();
    let h_coarse02 = compute_full_vertex_hessian_parallel(&coarse_mesh, &coarse_q02, alpha02, lam02, threads);
    let eigs_coarse02 = sym_eigenvalues(4, &h_coarse02);
    // Report signed mean coarse reference eigenvalue without masking signs via .abs().
    let coarse_ref_eig_alpha02 = clean_zero(eigs_coarse02.iter().sum::<f64>() / 4.0);

    // 1. Schlaefli analytic gradient vs central finite differences on displaced curved coarse star
    let mut q_disp = coarse_q02.clone();
    q_disp[0] = [0.02, -0.015, 0.01, -0.008];
    let ev_ana = eval_multi_dof_regge(&coarse_mesh, &q_disp, alpha02, lam02);
    let dh = 1e-6;
    let mut schlaefli_grad_max_err = 0.0f64;
    for mu in 0..4 {
        let mut qp = q_disp.clone();
        qp[0][mu] += dh;
        let sp = eval_multi_dof_regge(&coarse_mesh, &qp, alpha02, lam02).s_on_shell;
        let mut qm = q_disp.clone();
        qm[0][mu] -= dh;
        let sm = eval_multi_dof_regge(&coarse_mesh, &qm, alpha02, lam02).s_on_shell;
        let fd = (sp - sm) / (2.0 * dh);
        schlaefli_grad_max_err = schlaefli_grad_max_err.max((fd - ev_ana.grad_q[0][mu]).abs());
    }

    // 2. Rigid 4D translation invariance of flat-perturbed 16-cell Regge action
    let mut q_flat_pert = coarse_base.clone();
    q_flat_pert[0] = [0.04, -0.03, 0.02, -0.01];
    q_flat_pert[1][0] += 0.025;
    q_flat_pert[3][1] -= 0.018;
    let ev_base = eval_multi_dof_regge(&coarse_mesh, &q_flat_pert, 0.0, 0.0);
    let shift = [0.37, -1.24, 0.89, -0.53];
    let q_shifted: Vec<[f64; 4]> = q_flat_pert
        .iter()
        .map(|q| [q[0] + shift[0], q[1] + shift[1], q[2] + shift[2], q[3] + shift[3]])
        .collect();
    let ev_shifted = eval_multi_dof_regge(&coarse_mesh, &q_shifted, 0.0, 0.0);
    let rigid_translation_max_err = (ev_base.s_on_shell - ev_shifted.s_on_shell)
        .abs()
        .max((ev_base.s_int - ev_shifted.s_int).abs());

    // 3. Exact discrete linearized Bianchi identity on flat-perturbed 16-cell star
    let discrete_bianchi_flat_star_res = verify_discrete_bianchi_flat_16cell(&coarse_mesh, &coarse_base);

    // 4. Exact 2-level PSD zero-mode preservation & strict Loewner contraction check
    let (
        zero_mode_2level_preservation_err,
        zero_mode_2level_semigroup_err,
        zero_mode_2level_strict_loewner_contraction,
        zero_mode_2level_a0_eigs,
        zero_mode_2level_a1_eigs,
        zero_mode_2level_s2_eigs,
    ) = verify_zero_mode_2level_schur();

    // 5. Genuine 3-level nested 4D simplicial Regge hierarchies (both 144 simplices!)
    let (mesh_pach2, base_pach2) = build_nested_pachner2_16cell_mesh();
    let nested_pachner2_132dof = analyze_three_level_hierarchy(
        "nested_pachner2_16cell_144s_132dof",
        &mesh_pach2,
        &base_pach2,
        alpha02,
        coarse_ref_eig_alpha02,
        threads,
    );

    let (mesh_pach, base_pach) = build_2shell_pachner_nested_mesh();
    let two_shell_pachner_100dof = analyze_three_level_hierarchy(
        "2shell_inner_pachner_144s_100dof",
        &mesh_pach,
        &base_pach,
        alpha02,
        coarse_ref_eig_alpha02,
        threads,
    );

    let extra_alpha01_pachner_100dof = if extra_curvatures {
        let alpha01: f64 = 0.01;
        let lam01: f64 = MATCHED_REGGE_LAM_MULT * alpha01;
        let r_bnd01 = (1.0 - alpha01).sqrt();
        let coarse_q01: Vec<[f64; 4]> = coarse_base
            .iter()
            .map(|q| [q[0] * r_bnd01, q[1] * r_bnd01, q[2] * r_bnd01, q[3] * r_bnd01])
            .collect();
        let h_c01 = compute_full_vertex_hessian_parallel(&coarse_mesh, &coarse_q01, alpha01, lam01, threads);
        let ref_c01 = clean_zero(sym_eigenvalues(4, &h_c01).iter().sum::<f64>() / 4.0);
        Some(analyze_three_level_hierarchy(
            "2shell_inner_pachner_144s_100dof_alpha01",
            &mesh_pach,
            &base_pach,
            alpha01,
            ref_c01,
            threads,
        ))
    } else {
        None
    };

    Part1Report {
        schlaefli_grad_max_err,
        rigid_translation_max_err,
        discrete_bianchi_flat_star_res,
        zero_mode_2level_preservation_err,
        zero_mode_2level_semigroup_err,
        zero_mode_2level_strict_loewner_contraction,
        zero_mode_2level_a0_eigs,
        zero_mode_2level_a1_eigs,
        zero_mode_2level_s2_eigs,
        coarse_ref_eig_alpha02,
        coarse_ref_eigs_alpha02: eigs_coarse02,
        nested_pachner2_132dof,
        two_shell_pachner_100dof,
        extra_alpha01_pachner_100dof,
        tier_c_boundary_note: "Tier C boundary: 3-level finite-star 4D simplicial Regge RG (144 simplices, 132/100 DOFs) verifies exact algebraic Crabtree-Haynsworth Schur semigroup associativity on curved 4D Regge saddle Hessians at lambda = 68*alpha (5.67x the continuum S^4 Einstein value 12*alpha, a coarse 2-shell chordal-star discretization offset), separately from SPD Loewner contraction (strict on the PSD zero-mode benchmark and on positive-definite coarse modes such as nested_pachner2_132dof, whereas Euclidean 4D Regge S_R - lambda V_4 on the asymmetric 2-shell star exhibits indefinite conformal-mode saddle eigenvalues); arbitrary-volume UV-complete 4D quantum gravity remains open",
    }
}

fn eval_edge_regge_action_and_grad(mesh: &MultiDofReggeMesh, edge_sq: &[f64]) -> Vec<f64> {
    let n_e = mesh.edges.len();
    let n_t = mesh.tris.len();
    let mut tri_theta = vec![0.0f64; n_t];
    for (s_idx, se) in mesh.simp_edges.iter().enumerate() {
        let st = &mesh.simp_tris[s_idx];
        let r = [edge_sq[se[0]], edge_sq[se[1]], edge_sq[se[2]], edge_sq[se[3]]];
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
        assert!(det_g > 0.0, "degenerate simplex in Bianchi test");
        let mut sum_k = 0.0;
        let mut row_k = [0.0f64; 4];
        for a in 0..4 {
            for b in 0..4 {
                row_k[a] += k_inv[a][b];
            }
            sum_k += row_k[a];
        }
        for a in 0..4 {
            let cos_th = (row_k[a] / (sum_k * k_inv[a][a]).sqrt()).clamp(-1.0, 1.0);
            tri_theta[st[a]] += cos_th.acos();
        }
        for a in 0..4 {
            for b in (a + 1)..4 {
                let cos_th =
                    (-k_inv[a][b] / (k_inv[a][a] * k_inv[b][b]).sqrt()).clamp(-1.0, 1.0);
                tri_theta[st[ab_edge_idx_5(a, b)]] += cos_th.acos();
            }
        }
    }
    let mut grad_sq = vec![0.0f64; n_e];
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
        if area > 1e-18 {
            let c = deficit / (16.0 * area);
            grad_sq[te[0]] += c * (s1 + s2 - s0);
            grad_sq[te[1]] += c * (s0 + s2 - s1);
            grad_sq[te[2]] += c * (s0 + s1 - s2);
        }
    }
    grad_sq
}

fn verify_discrete_bianchi_flat_16cell(mesh: &MultiDofReggeMesh, base_q: &[[f64; 4]]) -> f64 {
    let n_e = mesh.edges.len();
    let mut base_sq = Vec::with_capacity(n_e);
    for &(u, v) in &mesh.edges {
        let mut d2 = 0.0;
        for mu in 0..4 {
            let d = base_q[u][mu] - base_q[v][mu];
            d2 += d * d;
        }
        base_sq.push(d2);
    }
    // Center-vertex diffeomorphism Jacobian J[e][mu] = d(l_e^2) / d(x_{0, mu})
    let mut jac = vec![[0.0f64; 4]; n_e];
    for (ei, &(u, v)) in mesh.edges.iter().enumerate() {
        if u == 0 {
            for mu in 0..4 {
                jac[ei][mu] = 2.0 * (base_q[0][mu] - base_q[v][mu]);
            }
        } else if v == 0 {
            for mu in 0..4 {
                jac[ei][mu] = 2.0 * (base_q[0][mu] - base_q[u][mu]);
            }
        }
    }
    // Curved (non-flat) arbitrary edge-length perturbation dl_sq
    // Use 4th-order Richardson central differentiation at eps = 1e-4 and eps / 2 = 5e-5
    // so both O(eps^2) truncation and O(eps_mach / eps) roundoff drop below 1e-11.
    let eps1 = 1e-4;
    let eps2 = 0.5 * eps1;
    let mut dir = vec![0.0f64; n_e];
    for ei in 0..n_e {
        // Deterministic non-trivial curved perturbation across radial and boundary edges
        let phase = ((ei + 1) as f64) * 0.73;
        dir[ei] = phase.sin() + 0.35 * (2.0 * phase).cos();
    }
    let sq_p1: Vec<f64> = (0..n_e).map(|i| base_sq[i] + eps1 * dir[i]).collect();
    let sq_m1: Vec<f64> = (0..n_e).map(|i| base_sq[i] - eps1 * dir[i]).collect();
    let sq_p2: Vec<f64> = (0..n_e).map(|i| base_sq[i] + eps2 * dir[i]).collect();
    let sq_m2: Vec<f64> = (0..n_e).map(|i| base_sq[i] - eps2 * dir[i]).collect();
    let gp1 = eval_edge_regge_action_and_grad(mesh, &sq_p1);
    let gm1 = eval_edge_regge_action_and_grad(mesh, &sq_m1);
    let gp2 = eval_edge_regge_action_and_grad(mesh, &sq_p2);
    let gm2 = eval_edge_regge_action_and_grad(mesh, &sq_m2);
    // Linearized discrete Regge Einstein tensor E_e = (H_edge * dir)_e
    let mut e_lin = vec![0.0f64; n_e];
    for ei in 0..n_e {
        let d1 = (gp1[ei] - gm1[ei]) / (2.0 * eps1);
        let d2 = (gp2[ei] - gm2[ei]) / (2.0 * eps2);
        e_lin[ei] = (4.0 * d2 - d1) / 3.0;
    }
    // Check discrete linearized Bianchi identity: sum_e J_{e, mu} * E_e = 0 for all mu = 0..4
    let mut max_res = 0.0f64;
    for mu in 0..4 {
        let mut acc = 0.0;
        for ei in 0..n_e {
            acc += jac[ei][mu] * e_lin[ei];
        }
        max_res = max_res.max(acc.abs());
    }
    max_res
}

fn verify_zero_mode_2level_schur() -> (f64, f64, bool, Vec<f64>, Vec<f64>, Vec<f64>) {
    // Construct an exact symmetric PSD 16x16 block matrix (m=4 coarse, n=6 mid, p=6 fine)
    // with H = L^T L where L annihilates a coupled gauge zero-mode v = [v_x, v_y, v_z] with v_x = [1, -1, 1, -1]/2.
    let m = 4usize;
    let n = 6usize;
    let p = 6usize;
    let tot = m + n + p;

    let mut v_null = vec![0.0f64; tot];
    v_null[0] = 0.5;
    v_null[1] = -0.5;
    v_null[2] = 0.5;
    v_null[3] = -0.5;
    for i in 0..n {
        v_null[m + i] = ((i as f64 + 1.0) * 0.41).cos() * 0.25;
    }
    for i in 0..p {
        v_null[m + n + i] = ((i as f64 + 1.0) * 0.67).sin() * 0.25;
    }
    let v_norm2: f64 = v_null.iter().map(|x| x * x).sum();

    // Build deterministic full-rank rows projected orthogonal to v_null
    let mut h = vec![0.0f64; tot * tot];
    for k in 0..(tot - 1) {
        let mut row = vec![0.0f64; tot];
        for j in 0..tot {
            row[j] = (((k + 1) * (j + 2)) as f64 * 0.37).sin()
                + if k + 1 == j { 1.8 } else { 0.0 };
        }
        let dot: f64 = (0..tot).map(|j| row[j] * v_null[j]).sum();
        for j in 0..tot {
            row[j] -= (dot / v_norm2) * v_null[j];
        }
        for i in 0..tot {
            for j in 0..tot {
                h[i * tot + j] += row[i] * row[j];
            }
        }
    }

    let a0 = extract_block(&h, tot, 0, m, 0, m);
    let (_h_xy, s1, _, _) = compute_schur_complement(&h, m + n, p);
    let a1 = extract_block(&s1, m + n, 0, m, 0, m);
    let (_a1_dup, s2_of_s1, _, _) = compute_schur_complement(&s1, m, n);
    let (_a0_dup, s12, _, _) = compute_schur_complement(&h, m, n + p);

    let a0_eigs = sym_eigenvalues(m, &a0);
    let a1_eigs = sym_eigenvalues(m, &a1);
    let s2_eigs = sym_eigenvalues(m, &s2_of_s1);

    // Exact 2-level Loewner eigenvalue contraction: lambda_k(S_2) <= lambda_k(A_1) <= lambda_k(A_0)
    // with strict contraction on all non-null modes (k = 1..m) and zero-mode at k = 0
    let strict_loewner = s2_eigs[0].abs() < 1e-12
        && (0..m).all(|k| s2_eigs[k] <= a1_eigs[k] + 1e-12 && a1_eigs[k] <= a0_eigs[k] + 1e-12)
        && (1..m).all(|k| s2_eigs[k] > 1e-6 && s2_eigs[k] < a0_eigs[k] - 1e-6);

    let semi_err = frob_diff(&s2_of_s1, &s12);
    // Check ||S_2(S_1) v_x||_2 == 0
    let mut norm_sv = 0.0f64;
    for i in 0..m {
        let mut acc = 0.0;
        for j in 0..m {
            acc += s2_of_s1[i * m + j] * v_null[j];
        }
        norm_sv += acc * acc;
    }
    (norm_sv.sqrt(), semi_err, strict_loewner, a0_eigs, a1_eigs, s2_eigs)
}

// =================================================================================================
// PART 2: SYMMETRY-REDUCED 1D VARIATIONAL MINISUPERSPACE GR SOLVERS (SCHWARZSCHILD + FLRW)
// (Explicitly distinct from full 144-simplex 4D simplicial Regge calculus in Part 1)
// =================================================================================================

struct SchwarzschildGridPoint {
    n_shells: usize,
    h_spacing: f64,
    newton_iters: usize,
    newton_eom_res: f64,
    max_u_err: f64,
    max_b_err: f64,
    max_radial_deficit_err: f64,
    max_einstein_g_res: f64,
    max_kretschmann_rel_err: f64,
    sample_radii: Vec<f64>,
    sample_u: Vec<f64>,
    sample_kretschmann: Vec<f64>,
}

struct SchwarzschildReggeReport {
    r_s: f64,
    r_min: f64,
    r_max: f64,
    grids: Vec<SchwarzschildGridPoint>,
    u_err_order_o2: f64,
    b_err_order_o2: f64,
    radial_deficit_order_o2: f64,
    einstein_g_order_o2: f64,
    kretschmann_order_o2: f64,
    symanzik_u_errs: Vec<f64>,
    symanzik_kretschmann_rel_errs: Vec<f64>,
    symanzik_u_order_o4: f64,
    symanzik_kretschmann_order_o4: f64,
}

/// Symmetry-reduced 1D spherically symmetric variational minisuperspace discretization of the
/// static Schwarzschild Einstein-Hilbert exterior (distinct from full 4D simplicial Regge calculus).
fn solve_regge_schwarzschild(n_shells: usize, r_s: f64, r_min: f64, r_max: f64) -> SchwarzschildGridPoint {
    let h = (r_max - r_min) / (n_shells as f64);
    let r: Vec<f64> = (0..=n_shells).map(|i| r_min + (i as f64) * h).collect();
    let r_mid: Vec<f64> = (0..n_shells).map(|i| 0.5 * (r[i] + r[i + 1])).collect();

    let u0 = (1.0 - r_s / r_min).sqrt();
    let u_end = (1.0 - r_s / r_max).sqrt();

    // Flat linear initial guess (zero interior Schwarzschild data!)
    let mut u: Vec<f64> = (0..=n_shells)
        .map(|i| {
            let t = (i as f64) / (n_shells as f64);
            u0 + t * (u_end - u0)
        })
        .collect();
    let mut b: Vec<f64> = (0..n_shells)
        .map(|i| {
            let um = 0.5 * (u[i] + u[i + 1]);
            let du = u[i + 1] - u[i];
            (h * h + 2.0 * r_mid[i] * h * du / um).sqrt()
        })
        .collect();

    // Coupled nonlinear 1D variational minisuperspace Euler-Lagrange residual vector:
    //   f_u[i-1] = dS_1D / du_i  for i = 1..n_shells-1  (n_shells - 1 equations)
    //   f_b[i]   = dS_1D / db_i  for i = 0..n_shells-1  (n_shells equations)
    let n_u = n_shells - 1;
    let n_var = n_u + n_shells;

    let eval_res = |u_vec: &[f64], b_vec: &[f64]| -> Vec<f64> {
        let mut res = vec![0.0f64; n_var];
        for i in 1..n_shells {
            let bm = b_vec[i - 1];
            let bp = b_vec[i];
            let f_u = 0.5 * (bm + bp)
                + 0.5 * h * h * (1.0 / bm + 1.0 / bp)
                + 2.0 * h * (r_mid[i - 1] / bm - r_mid[i] / bp);
            res[i - 1] = f_u;
        }
        for i in 0..n_shells {
            let um = 0.5 * (u_vec[i] + u_vec[i + 1]);
            let du = u_vec[i + 1] - u_vec[i];
            let bi = b_vec[i];
            let f_b = um - (um * h * h + 2.0 * r_mid[i] * h * du) / (bi * bi);
            res[n_u + i] = f_b;
        }
        res
    };

    let mut iters = 0usize;
    for it in 0..40 {
        let f0 = eval_res(&u, &b);
        let max_res = f0.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
        let l2_0: f64 = f0.iter().map(|v| v * v).sum::<f64>().sqrt();
        if max_res < 1e-13 {
            break;
        }
        iters = it + 1;

        // Exact analytic Jacobian of the coupled (2N - 1) 1D variational minisuperspace system
        let mut jac = vec![0.0f64; n_var * n_var];
        // Rows 0..n_u: f_u[i-1] depends only on b[i-1] and b[i]
        for i in 1..n_shells {
            let row = i - 1;
            let bm = b[i - 1];
            let bp = b[i];
            let df_dbm = 0.5 - (0.5 * h * h + 2.0 * h * r_mid[i - 1]) / (bm * bm);
            let df_dbp = 0.5 - (0.5 * h * h - 2.0 * h * r_mid[i]) / (bp * bp);
            jac[row * n_var + (n_u + i - 1)] = df_dbm;
            jac[row * n_var + (n_u + i)] = df_dbp;
        }
        // Rows n_u..n_var: f_b[i] depends on u[i], u[i+1], and b[i]
        for i in 0..n_shells {
            let row = n_u + i;
            let um = 0.5 * (u[i] + u[i + 1]);
            let du = u[i + 1] - u[i];
            let bi = b[i];
            let inv_b2 = 1.0 / (bi * bi);
            if i > 0 {
                // d(f_b[i])/d(u[i]): d(um)/du_i = 0.5, d(du)/du_i = -1
                jac[row * n_var + (i - 1)] = 0.5 - (0.5 * h * h - 2.0 * r_mid[i] * h) * inv_b2;
            }
            if i + 1 < n_shells {
                // d(f_b[i])/d(u[i+1]): d(um)/du_{i+1} = 0.5, d(du)/du_{i+1} = +1
                jac[row * n_var + i] = 0.5 - (0.5 * h * h + 2.0 * r_mid[i] * h) * inv_b2;
            }
            jac[row * n_var + (n_u + i)] =
                2.0 * (um * h * h + 2.0 * r_mid[i] * h * du) / (bi * bi * bi);
        }

        let rhs: Vec<f64> = f0.iter().map(|&v| -v).collect();
        let step_vec = solve_linear_system(n_var, &jac, &rhs);

        let mut lam_step = 1.0;
        for _ in 0..20 {
            let mut u_try = u.clone();
            let mut b_try = b.clone();
            let mut valid = true;
            for i in 1..n_shells {
                u_try[i] += lam_step * step_vec[i - 1];
                if u_try[i] <= 1e-6 {
                    valid = false;
                }
            }
            for i in 0..n_shells {
                b_try[i] += lam_step * step_vec[n_u + i];
                if b_try[i] <= 1e-6 * h {
                    valid = false;
                }
            }
            if valid {
                let ft = eval_res(&u_try, &b_try);
                let nr_l2: f64 = ft.iter().map(|v| v * v).sum::<f64>().sqrt();
                if nr_l2 < l2_0 {
                    u = u_try;
                    b = b_try;
                    break;
                }
            }
            lam_step *= 0.5;
        }
    }

    let final_res = eval_res(&u, &b)
        .iter()
        .map(|v| v.abs())
        .fold(0.0f64, f64::max);

    // Measure discrete errors against analytical Schwarzschild solution on the fixed physical
    // interior region r in [r_min + (r_max - r_min)/8, r_max - (r_max - r_min)/8] shared by all
    // refinement grids N = 8, 16, 32, 64, 128 so moving-endpoint radial bias is eliminated.
    let gm = 0.5 * r_s;
    let stride = n_shells / 8;

    // Proper radial derivatives q_{i+1/2} = (u_{i+1} - u_i) / b_i
    let q_half: Vec<f64> = (0..n_shells).map(|i| (u[i + 1] - u[i]) / b[i]).collect();

    let mut max_u_err = 0.0f64;
    let mut max_b_err = 0.0f64;
    let mut max_radial_deficit_err = 0.0f64;
    let mut max_einstein_g_res = 0.0f64;
    let mut max_kretschmann_rel_err = 0.0f64;
    let mut kretsch_all = vec![0.0f64; n_shells + 1];

    for i in 1..n_shells {
        let ri = r[i];
        let ds_i = 0.5 * (b[i - 1] + b[i]);
        let inv_sqrt_b_m = h / b[i - 1];
        let inv_sqrt_b_p = h / b[i];
        let inv_sqrt_b_i = 0.5 * (inv_sqrt_b_m + inv_sqrt_b_p);
        let inv_b_i = 0.5 * (inv_sqrt_b_m * inv_sqrt_b_m + inv_sqrt_b_p * inv_sqrt_b_p);

        // 4 centered 1D minisuperspace sectional curvatures at interior shell i
        let k_tr = -((q_half[i] - q_half[i - 1]) / ds_i) / u[i];
        let k_tp = (1.0 - inv_b_i) / (ri * ri);
        let k_t_th = -(0.5 * (q_half[i - 1] + q_half[i])) * inv_sqrt_b_i / (u[i] * ri);
        let k_r_th = -(inv_sqrt_b_p - inv_sqrt_b_m) / (ds_i * ri);

        // Discrete Kretschmann scalar K = 4 (K_{tr}^2 + K_{tp}^2 + 2 K_{t,th}^2 + 2 K_{r,th}^2)
        let kretsch_disc =
            4.0 * (k_tr * k_tr + k_tp * k_tp + 2.0 * k_t_th * k_t_th + 2.0 * k_r_th * k_r_th);
        kretsch_all[i] = kretsch_disc;

        if i >= stride && i <= n_shells - stride {
            let u_exact = (1.0 - r_s / ri).sqrt();
            max_u_err = max_u_err.max((u[i] - u_exact).abs());

            let b_disc_node = 0.5 * ((b[i - 1] / h).powi(2) + (b[i] / h).powi(2));
            let b_exact = 1.0 / (1.0 - r_s / ri);
            max_b_err = max_b_err.max((b_disc_node - b_exact).abs());

            let k_exact_radial = 2.0 * gm / (ri * ri * ri);
            max_radial_deficit_err = max_radial_deficit_err
                .max((k_tr - k_exact_radial).abs())
                .max((k_tp - k_exact_radial).abs());

            // Discrete vacuum Einstein tensor components G_{aa} = Ric_{aa} - (1/2) R
            let g_tt = -(k_tp + 2.0 * k_r_th);
            let g_rr = -(k_tp + 2.0 * k_t_th);
            let g_th = -(k_tr + k_t_th + k_r_th);
            max_einstein_g_res = max_einstein_g_res
                .max(g_tt.abs())
                .max(g_rr.abs())
                .max(g_th.abs());

            let kretsch_exact = 48.0 * gm * gm / ri.powi(6);
            let rel_err = (kretsch_disc - kretsch_exact).abs() / kretsch_exact;
            max_kretschmann_rel_err = max_kretschmann_rel_err.max(rel_err);
        }
    }

    // Sample on the 7 common interior grid nodes of N = 8: k = 1..7 -> idx = k * (n_shells / 8)
    let mut sample_radii = Vec::with_capacity(7);
    let mut sample_u = Vec::with_capacity(7);
    let mut sample_kretschmann = Vec::with_capacity(7);
    for k in 1..=7 {
        let idx = k * stride;
        sample_radii.push(r[idx]);
        sample_u.push(u[idx]);
        sample_kretschmann.push(kretsch_all[idx]);
    }

    SchwarzschildGridPoint {
        n_shells,
        h_spacing: h,
        newton_iters: iters,
        newton_eom_res: final_res,
        max_u_err,
        max_b_err,
        max_radial_deficit_err,
        max_einstein_g_res,
        max_kretschmann_rel_err,
        sample_radii,
        sample_u,
        sample_kretschmann,
    }
}

fn convergence_order(err_coarse: f64, err_fine: f64) -> f64 {
    (err_coarse / err_fine).log2()
}

struct FlrwGridPoint {
    n_steps: usize,
    dt: f64,
    newton_iters: usize,
    newton_eom_res: f64,
    max_a_err: f64,
    max_friedmann_res: f64,
    max_bianchi_res: f64,
}

struct FlrwCosmologyBranch {
    label: &'static str,
    eos_w: f64,
    spatial_k: f64,
    t_start: f64,
    t_end: f64,
    grids: Vec<FlrwGridPoint>,
    a_err_order_o2: f64,
    friedmann_order_o2: f64,
    bianchi_order_o2: f64,
}

/// Exact parametric closed-dust (k = +1, w = 0) FLRW scale factor a(t) via Newton on cycloid:
///   t(eta) = (a_max / 2) * (eta - sin eta),  a(eta) = (a_max / 2) * (1 - cos eta)
///   Satisfies (da/dt)^2 / a^2 + 1 / a^2 = a_max / a^3 identically.
fn exact_closed_dust_a(t: f64, a_max: f64) -> f64 {
    let target = 2.0 * t / a_max;
    let mut lo = 0.0f64;
    let mut hi = 2.0 * PI;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if mid - mid.sin() < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let eta = 0.5 * (lo + hi);
    0.5 * a_max * (1.0 - eta.cos())
}

/// Symmetry-reduced 1D homogeneous variational minisuperspace discretization of FLRW
/// Einstein-Hilbert cosmology (distinct from full 4D simplicial Regge calculus in Part 1),
/// solved via Newton's method with the exact analytic symmetric tridiagonal Jacobian and
/// O(N) Thomas elimination.
fn solve_regge_flrw_branch(
    label: &'static str,
    eos_w: f64,
    spatial_k: f64,
    t_start: f64,
    t_end: f64,
    rho0_scaled: f64, // equals (8 pi G / 3) * rho_0
    a_exact_fn: impl Fn(f64) -> f64,
    grid_ns: &[usize],
) -> FlrwCosmologyBranch {
    let mut grids = Vec::with_capacity(grid_ns.len());
    // Continuum 1D minisuperspace FLRW Lagrangian:
    //   L = -a (a')^2 + k a - V_m(a),  V_m(a) = (8 pi G / 3) a^3 rho(a) = rho0_scaled * a^{-3 w}.
    // Euler-Lagrange: d/dt(dL/da') - dL/da = 0 => 2 a a'' + (a')^2 + k = V_m'(a) = -3 w rho0_scaled a^{-3w-1}.
    // Combined with Friedmann (a')^2 + k = (8 pi G / 3) a^2 rho => a''/a = -(4 pi G / 3)(1 + 3 w) rho.
    for &n_steps in grid_ns {
        let dt = (t_end - t_start) / (n_steps as f64);
        let t_nodes: Vec<f64> = (0..=n_steps)
            .map(|n| t_start + (n as f64) * dt)
            .collect();
        let a_start = a_exact_fn(t_start);
        let a_end = a_exact_fn(t_end);

        // Linear flat initial guess (zero interior exact data!)
        let mut a: Vec<f64> = (0..=n_steps)
            .map(|n| {
                let s = (n as f64) / (n_steps as f64);
                a_start + s * (a_end - a_start)
            })
            .collect();

        let n_int = n_steps - 1;
        // Time-reversible O(dt^2) 1D variational minisuperspace action with trapezoidal matter potential:
        //   S_disc = sum_n [ -a_mid (a_{n+1} - a_n)^2 / dt + k dt a_mid - 0.5 dt (V_m(a_n) + V_m(a_{n+1})) ]
        let eval_grad = |av: &[f64]| -> Vec<f64> {
            let mut g = vec![0.0f64; n_int];
            for n in 1..n_steps {
                let am = 0.5 * (av[n - 1] + av[n]);
                let dam = av[n] - av[n - 1];
                let gm = -0.5 * dam * dam / dt - 2.0 * am * dam / dt + 0.5 * spatial_k * dt;

                let ap = 0.5 * (av[n] + av[n + 1]);
                let dap = av[n + 1] - av[n];
                let gp = -0.5 * dap * dap / dt + 2.0 * ap * dap / dt + 0.5 * spatial_k * dt;

                let dvm_n = if eos_w == 0.0 {
                    0.0
                } else {
                    -3.0 * eos_w * rho0_scaled * av[n].powf(-3.0 * eos_w - 1.0)
                };
                g[n - 1] = gm + gp - dt * dvm_n;
            }
            g
        };

        let res_tol = 1e-12 * (1.0 + 1.0 / dt);
        let mut iters = 0usize;
        for it in 0..25 {
            let g0 = eval_grad(&a);
            let max_res = g0.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
            let l2_0: f64 = g0.iter().map(|v| v * v).sum::<f64>().sqrt();
            if max_res < 1e-13 {
                break;
            }

            // Exact analytic symmetric tridiagonal Jacobian J = d(eval_grad)/da:
            //   d(gm + gp)/da_{n-1} = (a_{n-1} + a_n) / dt
            //   d(gm + gp)/da_n     = (a_{n-1} - 6 a_n + a_{n+1}) / dt
            //   d(gm + gp)/da_{n+1} = (a_n + a_{n+1}) / dt
            //   d(-dt * dvm_n)/da_n = -dt * 3 w (3 w + 1) rho0_scaled * a_n^{-3 w - 2}
            let mut sub = vec![0.0f64; n_int];
            let mut diag = vec![0.0f64; n_int];
            let mut sup = vec![0.0f64; n_int];
            for i in 0..n_int {
                let n = i + 1;
                let d2vm_n = if eos_w == 0.0 {
                    0.0
                } else {
                    3.0 * eos_w
                        * (3.0 * eos_w + 1.0)
                        * rho0_scaled
                        * a[n].powf(-3.0 * eos_w - 2.0)
                };
                if i > 0 {
                    sub[i] = (a[n - 1] + a[n]) / dt;
                }
                diag[i] = (a[n - 1] - 6.0 * a[n] + a[n + 1]) / dt - dt * d2vm_n;
                if i + 1 < n_int {
                    sup[i] = (a[n] + a[n + 1]) / dt;
                }
            }
            let rhs: Vec<f64> = g0.iter().map(|&v| -v).collect();
            let da_step = solve_tridiagonal(&sub, &diag, &sup, &rhs);
            let step_inf = da_step.iter().map(|v| v.abs()).fold(0.0f64, f64::max);

            iters = it + 1;
            let mut step = 1.0;
            let mut accepted = false;
            for _ in 0..20 {
                let mut a_try = a.clone();
                let mut ok = true;
                for i in 0..n_int {
                    a_try[i + 1] += step * da_step[i];
                    if a_try[i + 1] <= 1e-6 {
                        ok = false;
                    }
                }
                if ok {
                    let gt = eval_grad(&a_try);
                    let nr_l2: f64 = gt.iter().map(|v| v * v).sum::<f64>().sqrt();
                    let nr_max = gt.iter().map(|v| v.abs()).fold(0.0f64, f64::max);
                    if nr_l2 < l2_0 || (nr_max < res_tol && step * step_inf < 1e-13) {
                        a = a_try;
                        accepted = true;
                        break;
                    }
                }
                step *= 0.5;
            }
            let post_max = eval_grad(&a).iter().map(|v| v.abs()).fold(0.0f64, f64::max);
            if (post_max < res_tol && step * step_inf < 1e-13) || !accepted {
                break;
            }
        }

        let newton_eom_res = eval_grad(&a)
            .iter()
            .map(|v| v.abs())
            .fold(0.0f64, f64::max);

        // Slab-midpoint Friedmann constraints for centered nodal conservation drift
        let mut fried_slabs = Vec::with_capacity(n_steps);
        for n in 0..n_steps {
            let a_mid = 0.5 * (a[n] + a[n + 1]);
            let da_dt = (a[n + 1] - a[n]) / dt;
            let h_hub = da_dt / a_mid;
            let rho_scaled = rho0_scaled * a_mid.powf(-3.0 * (1.0 + eos_w));
            fried_slabs.push(h_hub * h_hub + spatial_k / (a_mid * a_mid) - rho_scaled);
        }

        // Evaluate scale-factor error, centered nodal Friedmann constraint, and centered nodal
        // discrete Bianchi conservation residual on the fixed physical interior interval
        // t in [t_start + T/8, t_end - T/8] shared across all refinement grids.
        let stride = n_steps / 8;
        let mut max_a_err = 0.0f64;
        let mut max_friedmann_res = 0.0f64;
        let mut max_bianchi_res = 0.0f64;
        for n in stride..=(n_steps - stride) {
            max_a_err = max_a_err.max((a[n] - a_exact_fn(t_nodes[n])).abs());

            let da_dt_n = (a[n + 1] - a[n - 1]) / (2.0 * dt);
            let h_hub_n = da_dt_n / a[n];
            let rho_n = rho0_scaled * a[n].powf(-3.0 * (1.0 + eos_w));
            let f_res_n = h_hub_n * h_hub_n + spatial_k / (a[n] * a[n]) - rho_n;
            max_friedmann_res = max_friedmann_res.max(f_res_n.abs());

            let rho_m = rho0_scaled * a[n - 1].powf(-3.0 * (1.0 + eos_w));
            let rho_p = rho0_scaled * a[n + 1].powf(-3.0 * (1.0 + eos_w));
            let cont_res = ((rho_p - rho_m) / (2.0 * dt) + 3.0 * h_hub_n * (1.0 + eos_w) * rho_n).abs();
            let drift = ((fried_slabs[n] - fried_slabs[n - 1]) / dt).abs();
            max_bianchi_res = max_bianchi_res.max(cont_res).max(drift);
        }

        grids.push(FlrwGridPoint {
            n_steps,
            dt,
            newton_iters: iters,
            newton_eom_res,
            max_a_err,
            max_friedmann_res,
            max_bianchi_res,
        });
    }

    let last = grids.len() - 1;
    let prev = last - 1;
    FlrwCosmologyBranch {
        label,
        eos_w,
        spatial_k,
        t_start,
        t_end,
        a_err_order_o2: convergence_order(grids[prev].max_a_err, grids[last].max_a_err),
        friedmann_order_o2: convergence_order(
            grids[prev].max_friedmann_res,
            grids[last].max_friedmann_res,
        ),
        bianchi_order_o2: convergence_order(
            grids[prev].max_bianchi_res,
            grids[last].max_bianchi_res,
        ),
        grids,
    }
}

struct Part2Report {
    discretization_scope: &'static str,
    schwarzschild: SchwarzschildReggeReport,
    flrw_dust_flat: FlrwCosmologyBranch,
    flrw_radiation_flat: FlrwCosmologyBranch,
    flrw_dust_closed_k1: FlrwCosmologyBranch,
}

fn run_part2_nonlinear_regge_gr(grid_ns: &[usize]) -> Part2Report {
    let r_s = 1.0;
    let r_min = 2.0 * r_s;
    let r_max = 12.0 * r_s;
    let gm = 0.5 * r_s;

    // Run Schwarzschild grids and FLRW branches in parallel across threads
    let (schw_grids, flrw_dust_flat, flrw_radiation_flat, flrw_dust_closed_k1) = thread::scope(|s| {
        let h_schw = s.spawn(|| {
            let mut out = Vec::with_capacity(grid_ns.len());
            for &n in grid_ns {
                out.push(solve_regge_schwarzschild(n, r_s, r_min, r_max));
            }
            out
        });
        let h_dust = s.spawn(|| {
            solve_regge_flrw_branch(
                "flrw_flat_dust_w0",
                0.0,
                0.0,
                1.0,
                4.0,
                4.0 / 9.0,
                |t| t.powf(2.0 / 3.0),
                grid_ns,
            )
        });
        let h_rad = s.spawn(|| {
            solve_regge_flrw_branch(
                "flrw_flat_radiation_w1_3",
                1.0 / 3.0,
                0.0,
                1.0,
                4.0,
                0.25,
                |t| t.sqrt(),
                grid_ns,
            )
        });
        let h_closed = s.spawn(|| {
            let a_max = 4.0;
            let eta0 = PI / 4.0;
            let eta1 = 0.75 * PI;
            let t0 = 0.5 * a_max * (eta0 - eta0.sin());
            let t1 = 0.5 * a_max * (eta1 - eta1.sin());
            solve_regge_flrw_branch(
                "flrw_closed_dust_k1",
                0.0,
                1.0,
                t0,
                t1,
                a_max,
                move |t| exact_closed_dust_a(t, a_max),
                grid_ns,
            )
        });
        (
            h_schw.join().expect("schwarzschild thread panicked"),
            h_dust.join().expect("flrw dust thread panicked"),
            h_rad.join().expect("flrw radiation thread panicked"),
            h_closed.join().expect("flrw closed dust thread panicked"),
        )
    });

    // Compute Symanzik / Richardson O(h^4) extrapolated errors on the 7 common interior radii
    let mut symanzik_u_errs = Vec::new();
    let mut symanzik_kretschmann_rel_errs = Vec::new();
    for pair in 0..(schw_grids.len() - 1) {
        let gc = &schw_grids[pair];
        let gf = &schw_grids[pair + 1];
        let mut max_sym_u = 0.0f64;
        let mut max_sym_k = 0.0f64;
        for k in 0..7 {
            let ri = gc.sample_radii[k];
            let u_sym = (4.0 * gf.sample_u[k] - gc.sample_u[k]) / 3.0;
            let u_exact = (1.0 - r_s / ri).sqrt();
            max_sym_u = max_sym_u.max((u_sym - u_exact).abs());

            let k_sym = (4.0 * gf.sample_kretschmann[k] - gc.sample_kretschmann[k]) / 3.0;
            let k_exact = 48.0 * gm * gm / ri.powi(6);
            max_sym_k = max_sym_k.max((k_sym - k_exact).abs() / k_exact);
        }
        symanzik_u_errs.push(max_sym_u);
        symanzik_kretschmann_rel_errs.push(max_sym_k);
    }

    let last = schw_grids.len() - 1;
    let prev = last - 1;
    let s_last = symanzik_u_errs.len() - 1;
    let s_prev = s_last - 1;

    let schwarzschild = SchwarzschildReggeReport {
        r_s,
        r_min,
        r_max,
        u_err_order_o2: convergence_order(schw_grids[prev].max_u_err, schw_grids[last].max_u_err),
        b_err_order_o2: convergence_order(schw_grids[prev].max_b_err, schw_grids[last].max_b_err),
        radial_deficit_order_o2: convergence_order(
            schw_grids[prev].max_radial_deficit_err,
            schw_grids[last].max_radial_deficit_err,
        ),
        einstein_g_order_o2: convergence_order(
            schw_grids[prev].max_einstein_g_res,
            schw_grids[last].max_einstein_g_res,
        ),
        kretschmann_order_o2: convergence_order(
            schw_grids[prev].max_kretschmann_rel_err,
            schw_grids[last].max_kretschmann_rel_err,
        ),
        symanzik_u_order_o4: convergence_order(symanzik_u_errs[s_prev], symanzik_u_errs[s_last]),
        symanzik_kretschmann_order_o4: convergence_order(
            symanzik_kretschmann_rel_errs[s_prev],
            symanzik_kretschmann_rel_errs[s_last],
        ),
        symanzik_u_errs,
        symanzik_kretschmann_rel_errs,
        grids: schw_grids,
    };

    Part2Report {
        discretization_scope: "Symmetry-reduced 1D variational minisuperspace discretizations of Schwarzschild and FLRW Einstein-Hilbert gravity (distinct from full 144-simplex 4D simplicial Regge calculus in Part 1)",
        schwarzschild,
        flrw_dust_flat,
        flrw_radiation_flat,
        flrw_dust_closed_k1,
    }
}

// =================================================================================================
// PART 3: EXACT GF(3) SYMPLECTIC [[24, 1, 8]]_3 VERIFICATION & UNITARY QUTRIT PAGE CURVE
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

fn hc_wf4_perm(k: usize, a: usize) -> usize {
    const PERMS: [[usize; 24]; 4] = [
        [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19],
        [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23],
        [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22],
        [0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2],
    ];
    PERMS[k][a]
}

fn hc_cliff_gen(k: usize) -> [u8; 4] {
    match k {
        0 | 1 => [1, 0, 0, 1],
        2 => [1, 0, 0, 2],
        _ => [1, 1, 0, 2],
    }
}

fn hc_act_wf4(k: usize, v: &([u8; 24], [u8; 24])) -> ([u8; 24], [u8; 24]) {
    let a = hc_cliff_gen(k);
    let mut ox = [0u8; 24];
    let mut oz = [0u8; 24];
    for r in 0..24 {
        let src = hc_wf4_perm(k, r);
        ox[r] = (a[0] * v.0[src] + a[1] * v.1[src]) % 3;
        oz[r] = (a[2] * v.0[src] + a[3] * v.1[src]) % 3;
    }
    (ox, oz)
}

fn hc_act_word(word: &[usize], v: &([u8; 24], [u8; 24])) -> ([u8; 24], [u8; 24]) {
    let mut cur = *v;
    for &k in word.iter().rev() {
        cur = hc_act_wf4(k, &cur);
    }
    cur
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
        let inv = mat[rank][col]; // over GF(3), 1^-1 = 1, 2^-1 = 2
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

fn bare_mpair_preserves(s: &([u8; 24], [u8; 24])) -> bool {
    const LINE_REPS: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];
    const OPP_REPS: [usize; 12] = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22];
    let pure_z = s.0.iter().all(|&x| x % 3 == 0);
    let line0_sum = (s.1[LINE_REPS[0]] + s.1[OPP_REPS[0]]) % 3;
    let const_line_sum =
        (0..12).all(|l| (s.1[LINE_REPS[l]] + s.1[OPP_REPS[l]]) % 3 == line0_sum);
    pure_z && const_line_sum
}

/// Deterministic 2-qutrit non-Clifford unitary scrambler gate on abstract logical qutrits:
///   U_scram = (F_3 otimes F_3) * diag(zeta_9^{phi}) * C_ADD_3.
/// Note: the diagonal zeta_9 phases are non-Clifford and act directly on abstract logical qutrits
/// (distinct from the GF(3) Sp(48, 3) stabilizer check on physical 24-qutrit blocks above).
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

fn vn_entropy(eigs: &[f64]) -> f64 {
    let mut s = 0.0;
    for &ev in eigs {
        let p = ev.clamp(0.0, 1.0);
        if p > 1e-15 && p < 1.0 - 1e-15 {
            s -= p * p.ln();
        }
    }
    s.max(0.0)
}

fn build_reduced_rho_r_parallel(
    psi_re: &[f64],
    psi_im: &[f64],
    d_r: usize,
    d_b: usize,
    threads: usize,
) -> (Vec<f64>, Vec<f64>) {
    let n_threads = threads.min(d_r).max(1);
    let rows_out: Vec<(usize, Vec<f64>, Vec<f64>)> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let r_start = tid * d_r / n_threads;
            let r_end = (tid + 1) * d_r / n_threads;
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(r_end - r_start);
                for r1 in r_start..r_end {
                    let mut rr = vec![0.0f64; d_r - r1];
                    let mut ri = vec![0.0f64; d_r - r1];
                    for r2 in r1..d_r {
                        let mut sr = 0.0;
                        let mut si = 0.0;
                        for b in 0..d_b {
                            let i1 = r1 + d_r * b;
                            let i2 = r2 + d_r * b;
                            sr += psi_re[i1] * psi_re[i2] + psi_im[i1] * psi_im[i2];
                            si += psi_im[i1] * psi_re[i2] - psi_re[i1] * psi_im[i2];
                        }
                        rr[r2 - r1] = sr;
                        ri[r2 - r1] = si;
                    }
                    local.push((r1, rr, ri));
                }
                local
            }));
        }
        let mut merged = Vec::with_capacity(d_r);
        for h in handles {
            merged.extend(h.join().expect("rho_r thread panicked"));
        }
        merged
    });

    let mut re = vec![0.0f64; d_r * d_r];
    let mut im = vec![0.0f64; d_r * d_r];
    for (r1, rr, ri) in rows_out {
        for off in 0..rr.len() {
            let r2 = r1 + off;
            re[r1 * d_r + r2] = rr[off];
            im[r1 * d_r + r2] = ri[off];
            re[r2 * d_r + r1] = rr[off];
            im[r2 * d_r + r1] = -ri[off];
        }
    }
    (re, im)
}

fn build_reduced_rho_b_parallel(
    psi_re: &[f64],
    psi_im: &[f64],
    d_r: usize,
    d_b: usize,
    threads: usize,
) -> (Vec<f64>, Vec<f64>) {
    let n_threads = threads.min(d_b).max(1);
    let rows_out: Vec<(usize, Vec<f64>, Vec<f64>)> = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for tid in 0..n_threads {
            let b_start = tid * d_b / n_threads;
            let b_end = (tid + 1) * d_b / n_threads;
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(b_end - b_start);
                for b1 in b_start..b_end {
                    let mut rr = vec![0.0f64; d_b - b1];
                    let mut ri = vec![0.0f64; d_b - b1];
                    for b2 in b1..d_b {
                        let mut sr = 0.0;
                        let mut si = 0.0;
                        for r in 0..d_r {
                            let i1 = r + d_r * b1;
                            let i2 = r + d_r * b2;
                            sr += psi_re[i1] * psi_re[i2] + psi_im[i1] * psi_im[i2];
                            si += psi_im[i1] * psi_re[i2] - psi_re[i1] * psi_im[i2];
                        }
                        rr[b2 - b1] = sr;
                        ri[b2 - b1] = si;
                    }
                    local.push((b1, rr, ri));
                }
                local
            }));
        }
        let mut merged = Vec::with_capacity(d_b);
        for h in handles {
            merged.extend(h.join().expect("rho_b thread panicked"));
        }
        merged
    });

    let mut re = vec![0.0f64; d_b * d_b];
    let mut im = vec![0.0f64; d_b * d_b];
    for (b1, rr, ri) in rows_out {
        for off in 0..rr.len() {
            let b2 = b1 + off;
            re[b1 * d_b + b2] = rr[off];
            im[b1 * d_b + b2] = ri[off];
            re[b2 * d_b + b1] = rr[off];
            im[b2 * d_b + b1] = -ri[off];
        }
    }
    (re, im)
}

/// Compute bipartite von Neumann entropy S(R_k) along with two separated accuracy checks:
///   - `schmidt_sym_err`: `Some(|S(R) - S(B)|)` on equal-dimension cuts (`d_r == d_b`, or `Some(0.0)`
///     at endpoints `n_rad == 0` / `n_tot`) and `None` on unequal cuts;
///   - `eig_purity_err`: `|sum_i lambda_i^2 - Tr(rho^2)|` checking eigensolver trace-squared fidelity.
fn cut_entropy_and_purity(
    psi_re: &[f64],
    psi_im: &[f64],
    n_tot: usize,
    n_rad: usize,
    threads: usize,
) -> (f64, Option<f64>, f64) {
    if n_rad == 0 || n_rad == n_tot {
        return (0.0, Some(0.0), 0.0);
    }
    let d_r = 3usize.pow(n_rad as u32);
    let d_b = 3usize.pow((n_tot - n_rad) as u32);

    if d_r == d_b {
        let (rr_re, rr_im) = build_reduced_rho_r_parallel(psi_re, psi_im, d_r, d_b, threads);
        let (rb_re, rb_im) = build_reduced_rho_b_parallel(psi_re, psi_im, d_r, d_b, threads);
        let (er, eb) = thread::scope(|s| {
            let h1 = s.spawn(|| hermitian_eigenvalues(d_r, &rr_re, &rr_im));
            let h2 = s.spawn(|| hermitian_eigenvalues(d_b, &rb_re, &rb_im));
            (h1.join().unwrap(), h2.join().unwrap())
        });
        let sr = vn_entropy(&er);
        let sb = vn_entropy(&eb);
        let schmidt_sym_err = (sr - sb).abs();
        let tr_eig_r: f64 = er.iter().map(|v| v * v).sum();
        let tr_mat_r: f64 = (0..(d_r * d_r))
            .map(|i| rr_re[i] * rr_re[i] + rr_im[i] * rr_im[i])
            .sum();
        let tr_eig_b: f64 = eb.iter().map(|v| v * v).sum();
        let tr_mat_b: f64 = (0..(d_b * d_b))
            .map(|i| rb_re[i] * rb_re[i] + rb_im[i] * rb_im[i])
            .sum();
        let eig_purity_err = (tr_eig_r - tr_mat_r).abs().max((tr_eig_b - tr_mat_b).abs());
        (sr, Some(schmidt_sym_err), eig_purity_err)
    } else if d_r < d_b {
        let (rr_re, rr_im) = build_reduced_rho_r_parallel(psi_re, psi_im, d_r, d_b, threads);
        let er = hermitian_eigenvalues(d_r, &rr_re, &rr_im);
        let sr = vn_entropy(&er);
        let tr_eig: f64 = er.iter().map(|v| v * v).sum();
        let tr_mat: f64 = (0..(d_r * d_r))
            .map(|i| rr_re[i] * rr_re[i] + rr_im[i] * rr_im[i])
            .sum();
        (sr, None, (tr_eig - tr_mat).abs())
    } else {
        let (rb_re, rb_im) = build_reduced_rho_b_parallel(psi_re, psi_im, d_r, d_b, threads);
        let eb = hermitian_eigenvalues(d_b, &rb_re, &rb_im);
        let sb = vn_entropy(&eb);
        let tr_eig: f64 = eb.iter().map(|v| v * v).sum();
        let tr_mat: f64 = (0..(d_b * d_b))
            .map(|i| rb_re[i] * rb_re[i] + rb_im[i] * rb_im[i])
            .sum();
        (sb, None, (tr_eig - tr_mat).abs())
    }
}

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

struct Part3Report {
    model_scope_label: &'static str,
    code_rank: usize,
    code_isotropy_violations: usize,
    logical_symp_pairing: u8,
    logical_comm_violations: usize,
    sp48_symplectic_violations: usize,
    sp48_beats_checked: usize,
    sp48_stabilizers_preserved_all_beats: usize,
    sp48_stabilizers_broken_all_beats: usize,
    sp48_logical_comm_violations_all_beats: usize,
    bare_u_mpair_surviving_stabilizers: usize,
    bare_u_mpair_broken_stabilizers: usize,
    bare_u_mpair_surviving_indices: Vec<usize>,
    bare_u_mpair_breaks_both_logicals: bool,
    n_total_qutrits: usize,
    hilbert_dim: usize,
    n_rad_peak: usize,
    s_rad_n0: f64,
    s_rad_peak: f64,
    s_rad_page_analytic_peak: f64,
    s_rad_max_bound: f64,
    s_rad_nend: f64,
    is_strictly_unimodal: bool,
    schmidt_sym_err: f64,
    max_eig_purity_err: f64,
    max_unitarity_norm_drift: f64,
    s_rad_curve: Vec<f64>,
    page_analytic_curve: Vec<f64>,
    hawking_thermal_curve: Vec<f64>,
    hawking_final_entropy: f64,
    hawking_is_monotone_increasing: bool,
    page_vs_hawking_final_gap: f64,
}

fn run_part3_symplectic_code_and_evaporation(n_tot: usize, threads: usize) -> Part3Report {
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

    // Explicit Sp(48, 3) unitary local-Clifford word in 2T o 2T (even number of s_2/s_3 so det = +1):
    // word = [0, 1, 2, 3, 1, 2, 1, 2] = (s_0 s_1) * (s_2 s_3) * (s_1 s_2)^2
    let sp48_word: [usize; 8] = [0, 1, 2, 3, 1, 2, 1, 2];

    // Exhaustively verify M^T Omega M = Omega on ALL 48 basis vectors of GF(3)^48
    let mut basis = Vec::with_capacity(48);
    for p in 0..2 {
        for r in 0..24 {
            let mut x = [0u8; 24];
            let mut z = [0u8; 24];
            if p == 0 {
                x[r] = 1;
            } else {
                z[r] = 1;
            }
            basis.push((x, z));
        }
    }
    let img_basis: Vec<([u8; 24], [u8; 24])> =
        basis.iter().map(|v| hc_act_word(&sp48_word, v)).collect();
    let mut sp48_symplectic_violations = 0usize;
    for i in 0..48 {
        for j in 0..48 {
            if symp48(&img_basis[i], &img_basis[j]) != symp48(&basis[i], &basis[j]) {
                sp48_symplectic_violations += 1;
            }
        }
    }

    // Iterate U_code in Sp(48, 3) across t = 1..=24 beats and verify 23/23 stabilizers stay in span
    let sp48_beats_checked = 24usize;
    let mut cur_stabs = stabs.clone();
    let mut cur_xl = xl8;
    let mut cur_zl = zl8;
    let mut sp48_stabilizers_broken_all_beats = 0usize;
    let mut sp48_logical_comm_violations_all_beats = 0usize;
    for _beat in 1..=sp48_beats_checked {
        for s in &mut cur_stabs {
            *s = hc_act_word(&sp48_word, s);
        }
        cur_xl = hc_act_word(&sp48_word, &cur_xl);
        cur_zl = hc_act_word(&sp48_word, &cur_zl);

        // Verify every transformed stabilizer lies strictly in rowSpan(stabs) (rank stays 23)
        for s in &cur_stabs {
            let mut aug = stabs.clone();
            aug.push(*s);
            if gf3_rank_48(&aug) != 23 {
                sp48_stabilizers_broken_all_beats += 1;
            }
        }
        if symp48(&cur_xl, &cur_zl) != 1 {
            sp48_logical_comm_violations_all_beats += 1;
        }
        for s in &stabs {
            if symp48(s, &cur_xl) != 0 || symp48(s, &cur_zl) != 0 {
                sp48_logical_comm_violations_all_beats += 1;
            }
        }
    }
    let sp48_stabilizers_preserved_all_beats = if sp48_stabilizers_broken_all_beats == 0 {
        23
    } else {
        0
    };

    // Exact bare U M_pair stabilizer survival vs breaking contrast
    let mut bare_surv_indices = Vec::new();
    for (idx, s) in stabs.iter().enumerate() {
        if bare_mpair_preserves(s) {
            bare_surv_indices.push(idx);
        }
    }
    let bare_surv = bare_surv_indices.len();
    let bare_broken = 23 - bare_surv;
    let bare_u_mpair_breaks_both_logicals = !bare_mpair_preserves(&xl8) && !bare_mpair_preserves(&zl8);

    // Exact unitary qutrit evaporation Page curve (n_tot = 8 smoke, n_tot = 10 full)
    let dim = 3usize.pow(n_tot as u32);
    let mut psi_re = vec![0.0f64; dim];
    let mut psi_im = vec![0.0f64; dim];
    psi_re[0] = 1.0;

    let scramble_range =
        |pr: &mut [f64], pi: &mut [f64], start: usize, end: usize, layers: usize, seed0: usize| {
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

    // Deep initial black-hole scrambling prior to emission (n_rad = 0)
    scramble_range(&mut psi_re, &mut psi_im, 0, n_tot, 8, 1);

    let mut s_rad_curve = Vec::with_capacity(n_tot + 1);
    let mut page_analytic_curve = Vec::with_capacity(n_tot + 1);
    let mut hawking_thermal_curve = Vec::with_capacity(n_tot + 1);
    let mut schmidt_sym_err = 0.0f64;
    let mut max_eig_purity_err = 0.0f64;
    let mut max_unitarity_norm_drift = 0.0f64;

    // Analytic maximally mixed thermal Hawking control: k * ln(3) (each emitted qutrit has diag(1/3, 1/3, 1/3))
    let single_hawking_eigs = [1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0];
    let s1_hawking = vn_entropy(&single_hawking_eigs);

    for n_rad in 0..=n_tot {
        if n_rad > 0 {
            scramble_range(&mut psi_re, &mut psi_im, n_rad - 1, n_tot, 4, 100 + n_rad * 29);
        }
        let mut norm2 = 0.0;
        for i in 0..dim {
            norm2 += psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i];
        }
        max_unitarity_norm_drift = max_unitarity_norm_drift.max((norm2 - 1.0).abs());

        let (sr, schmidt_opt, eig_pur) =
            cut_entropy_and_purity(&psi_re, &psi_im, n_tot, n_rad, threads);
        if let Some(se) = schmidt_opt {
            schmidt_sym_err = schmidt_sym_err.max(se);
        }
        max_eig_purity_err = max_eig_purity_err.max(eig_pur);
        s_rad_curve.push(clean_zero(sr));

        let d_r = 3usize.pow(n_rad as u32);
        let d_b = 3usize.pow((n_tot - n_rad) as u32);
        page_analytic_curve.push(clean_zero(page_analytic_haar(d_r, d_b)));
        hawking_thermal_curve.push(clean_zero((n_rad as f64) * s1_hawking));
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
    let hawking_is_monotone_increasing =
        (0..n_tot).all(|k| hawking_thermal_curve[k] < hawking_thermal_curve[k + 1]);

    let mid = n_tot / 2;
    let s_rad_max_bound = (mid as f64) * 3.0f64.ln();
    let s_rad_page_analytic_peak = page_analytic_curve[mid];
    let s_rad_n0 = s_rad_curve[0];
    let s_rad_nend = s_rad_curve[n_tot];
    let hawking_final_entropy = hawking_thermal_curve[n_tot];
    let page_vs_hawking_final_gap = hawking_final_entropy - s_rad_nend;

    Part3Report {
        model_scope_label: "GF(3) [[24,1,8]]_3 Sp(48,3) code-normalizer vs bare M_pair + unitary non-Clifford zeta_9 abstract logical-qutrit Page curve vs analytic k ln 3 thermal Hawking control (Tier C: spontaneous code-preserving evaporation inside bare U remains open)",
        code_rank,
        code_isotropy_violations,
        logical_symp_pairing,
        logical_comm_violations,
        sp48_symplectic_violations,
        sp48_beats_checked,
        sp48_stabilizers_preserved_all_beats,
        sp48_stabilizers_broken_all_beats,
        sp48_logical_comm_violations_all_beats,
        bare_u_mpair_surviving_stabilizers: bare_surv,
        bare_u_mpair_broken_stabilizers: bare_broken,
        bare_u_mpair_surviving_indices: bare_surv_indices,
        bare_u_mpair_breaks_both_logicals,
        n_total_qutrits: n_tot,
        hilbert_dim: dim,
        n_rad_peak,
        s_rad_n0,
        s_rad_peak,
        s_rad_page_analytic_peak,
        s_rad_max_bound,
        s_rad_nend,
        is_strictly_unimodal,
        schmidt_sym_err,
        max_eig_purity_err,
        max_unitarity_norm_drift,
        s_rad_curve,
        page_analytic_curve,
        hawking_thermal_curve,
        hawking_final_entropy,
        hawking_is_monotone_increasing,
        page_vs_hawking_final_gap,
    }
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn fmt_hierarchy(h: &ThreeLevelRgHierarchyReport) -> String {
    let mut s = String::with_capacity(2048);
    s.push_str("{\n");
    s.push_str(&format!("      \"name\": \"{}\",\n", h.name));
    s.push_str(&format!("      \"alpha\": {},\n", fmt_f64(h.alpha)));
    s.push_str(&format!(
        "      \"coarse_ref_eig_signed\": {},\n",
        fmt_f64(h.coarse_ref_eig_signed)
    ));
    s.push_str(&format!("      \"n_simplices\": {},\n", h.n_simplices));
    s.push_str(&format!(
        "      \"n_interior_triangles\": {},\n",
        h.n_interior_triangles
    ));
    s.push_str(&format!(
        "      \"n_boundary_triangles\": {},\n",
        h.n_boundary_triangles
    ));
    s.push_str(&format!("      \"n_coarse_dofs\": {},\n", h.n_coarse_dofs));
    s.push_str(&format!("      \"n_mid_dofs\": {},\n", h.n_mid_dofs));
    s.push_str(&format!("      \"n_fine_dofs\": {},\n", h.n_fine_dofs));
    s.push_str(&format!("      \"n_total_dofs\": {},\n", h.n_total_dofs));
    s.push_str(&format!(
        "      \"flat_hessian_max_abs_eig\": {},\n",
        fmt_f64(h.flat_hessian_max_abs_eig)
    ));
    s.push_str(&format!(
        "      \"curved_eom_max_res\": {},\n",
        fmt_f64(h.curved_eom_max_res)
    ));
    s.push_str(&format!(
        "      \"curved_newton_iters\": {},\n",
        h.curved_newton_iters
    ));
    s.push_str(&format!(
        "      \"orientation_flips\": {},\n",
        h.orientation_flips
    ));
    s.push_str(&format!(
        "      \"coupling_b_frob\": {},\n",
        fmt_f64(h.coupling_b_frob)
    ));
    s.push_str(&format!(
        "      \"coupling_c_frob\": {},\n",
        fmt_f64(h.coupling_c_frob)
    ));
    s.push_str(&format!(
        "      \"coupling_e_frob\": {},\n",
        fmt_f64(h.coupling_e_frob)
    ));
    s.push_str(&format!(
        "      \"fine_f_min_eig\": {},\n",
        fmt_f64(h.fine_f_min_eig)
    ));
    s.push_str(&format!(
        "      \"fine_f_max_eig\": {},\n",
        fmt_f64(h.fine_f_max_eig)
    ));
    s.push_str(&format!(
        "      \"fine_f_n_neg_eigs\": {},\n",
        h.fine_f_n_neg_eigs
    ));
    s.push_str(&format!(
        "      \"fine_f_min_abs_eig\": {},\n",
        fmt_f64(h.fine_f_min_abs_eig)
    ));
    s.push_str(&format!(
        "      \"mid_d1_min_eig\": {},\n",
        fmt_f64(h.mid_d1_min_eig)
    ));
    s.push_str(&format!(
        "      \"mid_d1_max_eig\": {},\n",
        fmt_f64(h.mid_d1_max_eig)
    ));
    s.push_str(&format!(
        "      \"mid_d1_n_neg_eigs\": {},\n",
        h.mid_d1_n_neg_eigs
    ));
    s.push_str(&format!(
        "      \"mid_d1_min_abs_eig\": {},\n",
        fmt_f64(h.mid_d1_min_abs_eig)
    ));
    s.push_str(&format!(
        "      \"joint_yz_min_eig\": {},\n",
        fmt_f64(h.joint_yz_min_eig)
    ));
    s.push_str(&format!(
        "      \"joint_yz_max_eig\": {},\n",
        fmt_f64(h.joint_yz_max_eig)
    ));
    s.push_str(&format!(
        "      \"joint_yz_n_neg_eigs\": {},\n",
        h.joint_yz_n_neg_eigs
    ));
    s.push_str(&format!(
        "      \"joint_yz_min_abs_eig\": {},\n",
        fmt_f64(h.joint_yz_min_abs_eig)
    ));
    s.push_str(&format!("      \"s2_n_neg_eigs\": {},\n", h.s2_n_neg_eigs));
    s.push_str(&format!(
        "      \"is_saddle_hessian\": {},\n",
        h.is_saddle_hessian
    ));
    s.push_str(&format!(
        "      \"a0_coarse_eigs\": {},\n",
        fmt_f64_vec(&h.a0_coarse_eigs)
    ));
    s.push_str(&format!(
        "      \"a1_after_fine_eigs\": {},\n",
        fmt_f64_vec(&h.a1_after_fine_eigs)
    ));
    s.push_str(&format!(
        "      \"s2_of_s1_eigs\": {},\n",
        fmt_f64_vec(&h.s2_of_s1_eigs)
    ));
    s.push_str(&format!(
        "      \"s12_direct_eigs\": {},\n",
        fmt_f64_vec(&h.s12_direct_eigs)
    ));
    s.push_str(&format!(
        "      \"semigroup_frob_err\": {},\n",
        fmt_f64(h.semigroup_frob_err)
    ));
    s.push_str(&format!(
        "      \"s2_of_s1_sym_err\": {},\n",
        fmt_f64(h.s2_of_s1_sym_err)
    ));
    s.push_str(&format!(
        "      \"s12_sym_err\": {},\n",
        fmt_f64(h.s12_sym_err)
    ));
    s.push_str(&format!(
        "      \"schur_vs_direct_fd_err\": {},\n",
        fmt_f64(h.schur_vs_direct_fd_err)
    ));
    s.push_str(&format!(
        "      \"rg_contraction_a1_over_a0\": {},\n",
        fmt_f64(h.rg_contraction_a1_over_a0)
    ));
    s.push_str(&format!(
        "      \"rg_contraction_s2_over_a1\": {},\n",
        fmt_f64(h.rg_contraction_s2_over_a1)
    ));
    s.push_str(&format!(
        "      \"rg_contraction_s2_over_a0\": {},\n",
        fmt_f64(h.rg_contraction_s2_over_a0)
    ));
    s.push_str(&format!(
        "      \"rg_ratio_to_unsubdivided_coarse\": {},\n",
        fmt_f64(h.rg_ratio_to_unsubdivided_coarse)
    ));
    s.push_str(&format!(
        "      \"strict_eigenvalue_contraction\": {}\n",
        h.strict_eigenvalue_contraction
    ));
    s.push_str("    }");
    s
}

fn fmt_flrw_branch(b: &FlrwCosmologyBranch) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str(&format!("      \"label\": \"{}\",\n", b.label));
    s.push_str(&format!("      \"eos_w\": {},\n", fmt_f64(b.eos_w)));
    s.push_str(&format!("      \"spatial_k\": {},\n", fmt_f64(b.spatial_k)));
    s.push_str(&format!("      \"t_start\": {},\n", fmt_f64(b.t_start)));
    s.push_str(&format!("      \"t_end\": {},\n", fmt_f64(b.t_end)));
    s.push_str(&format!("      \"a_err_order_o2\": {},\n", fmt_f64(b.a_err_order_o2)));
    s.push_str(&format!(
        "      \"friedmann_order_o2\": {},\n",
        fmt_f64(b.friedmann_order_o2)
    ));
    s.push_str(&format!(
        "      \"bianchi_order_o2\": {},\n",
        fmt_f64(b.bianchi_order_o2)
    ));
    s.push_str("      \"grids\": [\n");
    for (idx, g) in b.grids.iter().enumerate() {
        let comma = if idx + 1 < b.grids.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"n_steps\": {}, \"dt\": {}, \"newton_iters\": {}, \"newton_eom_res\": {}, \"max_a_err\": {}, \"max_friedmann_res\": {}, \"max_bianchi_res\": {}}}{comma}\n",
            g.n_steps,
            fmt_f64(g.dt),
            g.newton_iters,
            fmt_f64(g.newton_eom_res),
            fmt_f64(g.max_a_err),
            fmt_f64(g.max_friedmann_res),
            fmt_f64(g.max_bianchi_res),
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    }");
    s
}

fn build_json(
    cfg: &Config,
    elapsed_sec: f64,
    p1: &Part1Report,
    p2: &Part2Report,
    p3: &Part3Report,
) -> String {
    let mut s = String::with_capacity(24_576);
    s.push_str("{\n");
    s.push_str("  \"schema_version\": \"nonlinear-regge-evap-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    s.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    // Part 1
    s.push_str("  \"part1_multilevel_regge_rg\": {\n");
    s.push_str(&format!(
        "    \"schlaefli_grad_max_err\": {},\n",
        fmt_f64(p1.schlaefli_grad_max_err)
    ));
    s.push_str(&format!(
        "    \"rigid_translation_max_err\": {},\n",
        fmt_f64(p1.rigid_translation_max_err)
    ));
    s.push_str(&format!(
        "    \"discrete_bianchi_flat_star_res\": {},\n",
        fmt_f64(p1.discrete_bianchi_flat_star_res)
    ));
    s.push_str(&format!(
        "    \"zero_mode_2level_preservation_err\": {},\n",
        fmt_f64(p1.zero_mode_2level_preservation_err)
    ));
    s.push_str(&format!(
        "    \"zero_mode_2level_semigroup_err\": {},\n",
        fmt_f64(p1.zero_mode_2level_semigroup_err)
    ));
    s.push_str(&format!(
        "    \"zero_mode_2level_strict_loewner_contraction\": {},\n",
        p1.zero_mode_2level_strict_loewner_contraction
    ));
    s.push_str(&format!(
        "    \"zero_mode_2level_a0_eigs\": {},\n",
        fmt_f64_vec(&p1.zero_mode_2level_a0_eigs)
    ));
    s.push_str(&format!(
        "    \"zero_mode_2level_a1_eigs\": {},\n",
        fmt_f64_vec(&p1.zero_mode_2level_a1_eigs)
    ));
    s.push_str(&format!(
        "    \"zero_mode_2level_s2_eigs\": {},\n",
        fmt_f64_vec(&p1.zero_mode_2level_s2_eigs)
    ));
    s.push_str(&format!(
        "    \"coarse_ref_eig_alpha02\": {},\n",
        fmt_f64(p1.coarse_ref_eig_alpha02)
    ));
    s.push_str(&format!(
        "    \"coarse_ref_eigs_alpha02\": {},\n",
        fmt_f64_vec(&p1.coarse_ref_eigs_alpha02)
    ));
    s.push_str(&format!(
        "    \"nested_pachner2_132dof\": {},\n",
        fmt_hierarchy(&p1.nested_pachner2_132dof)
    ));
    s.push_str(&format!(
        "    \"two_shell_pachner_100dof\": {},\n",
        fmt_hierarchy(&p1.two_shell_pachner_100dof)
    ));
    match &p1.extra_alpha01_pachner_100dof {
        Some(h) => s.push_str(&format!(
            "    \"extra_alpha01_pachner_100dof\": {},\n",
            fmt_hierarchy(h)
        )),
        None => s.push_str("    \"extra_alpha01_pachner_100dof\": null,\n"),
    }
    s.push_str(&format!(
        "    \"tier_c_boundary_note\": \"{}\"\n",
        p1.tier_c_boundary_note
    ));
    s.push_str("  },\n");

    // Part 2
    let sc = &p2.schwarzschild;
    s.push_str("  \"part2_nonlinear_regge_gr\": {\n");
    s.push_str(&format!(
        "    \"discretization_scope\": \"{}\",\n",
        p2.discretization_scope
    ));
    s.push_str("    \"schwarzschild\": {\n");
    s.push_str(&format!("      \"r_s\": {},\n", fmt_f64(sc.r_s)));
    s.push_str(&format!("      \"r_min\": {},\n", fmt_f64(sc.r_min)));
    s.push_str(&format!("      \"r_max\": {},\n", fmt_f64(sc.r_max)));
    s.push_str(&format!(
        "      \"u_err_order_o2\": {},\n",
        fmt_f64(sc.u_err_order_o2)
    ));
    s.push_str(&format!(
        "      \"b_err_order_o2\": {},\n",
        fmt_f64(sc.b_err_order_o2)
    ));
    s.push_str(&format!(
        "      \"radial_deficit_order_o2\": {},\n",
        fmt_f64(sc.radial_deficit_order_o2)
    ));
    s.push_str(&format!(
        "      \"einstein_g_order_o2\": {},\n",
        fmt_f64(sc.einstein_g_order_o2)
    ));
    s.push_str(&format!(
        "      \"kretschmann_order_o2\": {},\n",
        fmt_f64(sc.kretschmann_order_o2)
    ));
    s.push_str(&format!(
        "      \"symanzik_u_errs\": {},\n",
        fmt_f64_vec(&sc.symanzik_u_errs)
    ));
    s.push_str(&format!(
        "      \"symanzik_kretschmann_rel_errs\": {},\n",
        fmt_f64_vec(&sc.symanzik_kretschmann_rel_errs)
    ));
    s.push_str(&format!(
        "      \"symanzik_u_order_o4\": {},\n",
        fmt_f64(sc.symanzik_u_order_o4)
    ));
    s.push_str(&format!(
        "      \"symanzik_kretschmann_order_o4\": {},\n",
        fmt_f64(sc.symanzik_kretschmann_order_o4)
    ));
    s.push_str("      \"grids\": [\n");
    for (idx, g) in sc.grids.iter().enumerate() {
        let comma = if idx + 1 < sc.grids.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"n_shells\": {}, \"h_spacing\": {}, \"newton_iters\": {}, \"newton_eom_res\": {}, \"max_u_err\": {}, \"max_b_err\": {}, \"max_radial_deficit_err\": {}, \"max_einstein_g_res\": {}, \"max_kretschmann_rel_err\": {}}}{comma}\n",
            g.n_shells,
            fmt_f64(g.h_spacing),
            g.newton_iters,
            fmt_f64(g.newton_eom_res),
            fmt_f64(g.max_u_err),
            fmt_f64(g.max_b_err),
            fmt_f64(g.max_radial_deficit_err),
            fmt_f64(g.max_einstein_g_res),
            fmt_f64(g.max_kretschmann_rel_err),
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"flrw_dust_flat\": {},\n",
        fmt_flrw_branch(&p2.flrw_dust_flat)
    ));
    s.push_str(&format!(
        "    \"flrw_radiation_flat\": {},\n",
        fmt_flrw_branch(&p2.flrw_radiation_flat)
    ));
    s.push_str(&format!(
        "    \"flrw_dust_closed_k1\": {}\n",
        fmt_flrw_branch(&p2.flrw_dust_closed_k1)
    ));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_code_preserving_evaporation\": {\n");
    s.push_str(&format!(
        "    \"model_scope_label\": \"{}\",\n",
        p3.model_scope_label
    ));
    s.push_str(&format!("    \"code_rank\": {},\n", p3.code_rank));
    s.push_str(&format!(
        "    \"code_isotropy_violations\": {},\n",
        p3.code_isotropy_violations
    ));
    s.push_str(&format!(
        "    \"logical_symp_pairing\": {},\n",
        p3.logical_symp_pairing
    ));
    s.push_str(&format!(
        "    \"logical_comm_violations\": {},\n",
        p3.logical_comm_violations
    ));
    s.push_str(&format!(
        "    \"sp48_symplectic_violations\": {},\n",
        p3.sp48_symplectic_violations
    ));
    s.push_str(&format!(
        "    \"sp48_beats_checked\": {},\n",
        p3.sp48_beats_checked
    ));
    s.push_str(&format!(
        "    \"sp48_stabilizers_preserved_all_beats\": {},\n",
        p3.sp48_stabilizers_preserved_all_beats
    ));
    s.push_str(&format!(
        "    \"sp48_stabilizers_broken_all_beats\": {},\n",
        p3.sp48_stabilizers_broken_all_beats
    ));
    s.push_str(&format!(
        "    \"sp48_logical_comm_violations_all_beats\": {},\n",
        p3.sp48_logical_comm_violations_all_beats
    ));
    s.push_str(&format!(
        "    \"bare_u_mpair_surviving_stabilizers\": {},\n",
        p3.bare_u_mpair_surviving_stabilizers
    ));
    s.push_str(&format!(
        "    \"bare_u_mpair_broken_stabilizers\": {},\n",
        p3.bare_u_mpair_broken_stabilizers
    ));
    s.push_str(&format!(
        "    \"bare_u_mpair_surviving_indices\": {},\n",
        fmt_usize_vec(&p3.bare_u_mpair_surviving_indices)
    ));
    s.push_str(&format!(
        "    \"bare_u_mpair_breaks_both_logicals\": {},\n",
        p3.bare_u_mpair_breaks_both_logicals
    ));
    s.push_str(&format!("    \"n_total_qutrits\": {},\n", p3.n_total_qutrits));
    s.push_str(&format!("    \"hilbert_dim\": {},\n", p3.hilbert_dim));
    s.push_str(&format!("    \"n_rad_peak\": {},\n", p3.n_rad_peak));
    s.push_str(&format!("    \"s_rad_n0\": {},\n", fmt_f64(p3.s_rad_n0)));
    s.push_str(&format!("    \"s_rad_peak\": {},\n", fmt_f64(p3.s_rad_peak)));
    s.push_str(&format!(
        "    \"s_rad_page_analytic_peak\": {},\n",
        fmt_f64(p3.s_rad_page_analytic_peak)
    ));
    s.push_str(&format!(
        "    \"s_rad_max_bound\": {},\n",
        fmt_f64(p3.s_rad_max_bound)
    ));
    s.push_str(&format!("    \"s_rad_nend\": {},\n", fmt_f64(p3.s_rad_nend)));
    s.push_str(&format!(
        "    \"is_strictly_unimodal\": {},\n",
        p3.is_strictly_unimodal
    ));
    s.push_str(&format!(
        "    \"schmidt_sym_err\": {},\n",
        fmt_f64(p3.schmidt_sym_err)
    ));
    s.push_str(&format!(
        "    \"max_eig_purity_err\": {},\n",
        fmt_f64(p3.max_eig_purity_err)
    ));
    s.push_str(&format!(
        "    \"max_unitarity_norm_drift\": {},\n",
        fmt_f64(p3.max_unitarity_norm_drift)
    ));
    s.push_str(&format!("    \"s_rad_curve\": {},\n", fmt_f64_vec(&p3.s_rad_curve)));
    s.push_str(&format!(
        "    \"page_analytic_curve\": {},\n",
        fmt_f64_vec(&p3.page_analytic_curve)
    ));
    s.push_str(&format!(
        "    \"hawking_thermal_curve\": {},\n",
        fmt_f64_vec(&p3.hawking_thermal_curve)
    ));
    s.push_str(&format!(
        "    \"hawking_final_entropy\": {},\n",
        fmt_f64(p3.hawking_final_entropy)
    ));
    s.push_str(&format!(
        "    \"hawking_is_monotone_increasing\": {},\n",
        p3.hawking_is_monotone_increasing
    ));
    s.push_str(&format!(
        "    \"page_vs_hawking_final_gap\": {}\n",
        fmt_f64(p3.page_vs_hawking_final_gap)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_args();

    let p1 = run_part1_multilevel_rg(cfg.threads, cfg.extra_curvatures);
    let p2 = run_part2_nonlinear_regge_gr(&cfg.regge_grid_ns);
    let p3 = run_part3_symplectic_code_and_evaporation(cfg.page_n_qutrits, cfg.threads);

    let elapsed_sec = t0.elapsed().as_secs_f64();
    let json = build_json(&cfg, elapsed_sec, &p1, &p2, &p3);
    assert!(
        !json.contains(concat!("-", "0.000000")) && !json.contains(concat!("-", "0.0,")),
        "negative zero token leaked into JSON output"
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
        "nonlinear-regge-evap-rust [mode={}, threads={}, elapsed={:.3}s]",
        cfg.mode.as_str(),
        cfg.threads,
        elapsed_sec
    );
    println!(
        "  Part 1 (3-Level 4D Simplicial Regge RG): Pachner2(144s,132dof) semi_err={:.2e} s2/a0={:.4} spd_contr={} flips={}; 2shell+Pachner(144s,100dof) ||C||={:.2e} semi_err={:.2e} fd_err={:.2e} s2_neg={} saddle={} flips={}; Bianchi={:.2e} zero_mode={:.2e} spd_loewner={}",
        p1.nested_pachner2_132dof.semigroup_frob_err,
        p1.nested_pachner2_132dof.rg_contraction_s2_over_a0,
        p1.nested_pachner2_132dof.strict_eigenvalue_contraction,
        p1.nested_pachner2_132dof.orientation_flips,
        p1.two_shell_pachner_100dof.coupling_c_frob,
        p1.two_shell_pachner_100dof.semigroup_frob_err,
        p1.two_shell_pachner_100dof.schur_vs_direct_fd_err,
        p1.two_shell_pachner_100dof.s2_n_neg_eigs,
        p1.two_shell_pachner_100dof.is_saddle_hessian,
        p1.two_shell_pachner_100dof.orientation_flips,
        p1.discrete_bianchi_flat_star_res,
        p1.zero_mode_2level_preservation_err,
        p1.zero_mode_2level_strict_loewner_contraction,
    );
    let sc = &p2.schwarzschild;
    let sc_fin = sc.grids.last().unwrap();
    println!(
        "  Part 2 (1D Variational Minisuperspace GR, max N={}): Schw G_res={:.2e} (p={:.2}) K_rel={:.2e} (p={:.2}, Sym4={:.2}); FLRW orders dust=({:.2},{:.2},{:.2}) rad=({:.2},{:.2},{:.2}) k=+1=({:.2},{:.2},{:.2})",
        sc_fin.n_shells,
        sc_fin.max_einstein_g_res,
        sc.einstein_g_order_o2,
        sc_fin.max_kretschmann_rel_err,
        sc.kretschmann_order_o2,
        sc.symanzik_kretschmann_order_o4,
        p2.flrw_dust_flat.a_err_order_o2,
        p2.flrw_dust_flat.friedmann_order_o2,
        p2.flrw_dust_flat.bianchi_order_o2,
        p2.flrw_radiation_flat.a_err_order_o2,
        p2.flrw_radiation_flat.friedmann_order_o2,
        p2.flrw_radiation_flat.bianchi_order_o2,
        p2.flrw_dust_closed_k1.a_err_order_o2,
        p2.flrw_dust_closed_k1.friedmann_order_o2,
        p2.flrw_dust_closed_k1.bianchi_order_o2,
    );
    println!(
        "  Part 3 (GF(3) [[24,1,8]]_3 + Page n={}): Sp(48,3)={}/23 ({} beats, viol={}) vs bare_Mpair={}/23; S(0)={:.1e} -> S({})={:.4} (Page={:.4}) -> S({})={:.1e} vs Hawking={:.4} (schmidt_sym={:.1e}, eig_pur={:.1e})",
        p3.n_total_qutrits,
        p3.sp48_stabilizers_preserved_all_beats,
        p3.sp48_beats_checked,
        p3.sp48_stabilizers_broken_all_beats,
        p3.bare_u_mpair_surviving_stabilizers,
        p3.s_rad_n0,
        p3.n_rad_peak,
        p3.s_rad_peak,
        p3.s_rad_page_analytic_peak,
        p3.n_total_qutrits,
        p3.s_rad_nend,
        p3.hawking_final_entropy,
        p3.schmidt_sym_err,
        p3.max_eig_purity_err,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_two_step_schur_semigroup_and_zero_mode() {
        let (zm_err, semi_err, strict_loewner, a0_e, a1_e, s2_e) = verify_zero_mode_2level_schur();
        assert!(zm_err < 1e-12, "zero-mode preservation error={zm_err}");
        assert!(semi_err < 1e-12, "2-step Schur semigroup error={semi_err}");
        assert!(strict_loewner, "SPD Loewner contraction failed: a0={a0_e:?} a1={a1_e:?} s2={s2_e:?}");
    }

    #[test]
    fn test_discrete_bianchi_flat_16cell_star() {
        let (mesh, base_q) = build_coarse_16cell_mesh();
        let res = verify_discrete_bianchi_flat_16cell(&mesh, &base_q);
        assert!(res < 1e-10, "discrete linearized Bianchi residual={res}");
    }

    #[test]
    fn test_regge_schwarzschild_o2_and_symanzik_o4() {
        let g16 = solve_regge_schwarzschild(16, 1.0, 2.0, 12.0);
        let g32 = solve_regge_schwarzschild(32, 1.0, 2.0, 12.0);
        let g64 = solve_regge_schwarzschild(64, 1.0, 2.0, 12.0);
        assert!(g64.newton_eom_res < 1e-12, "eom_res={}", g64.newton_eom_res);
        let p_u = convergence_order(g32.max_u_err, g64.max_u_err);
        let p_g = convergence_order(g32.max_einstein_g_res, g64.max_einstein_g_res);
        let p_k = convergence_order(g32.max_kretschmann_rel_err, g64.max_kretschmann_rel_err);
        assert!((p_u - 2.0).abs() < 0.15, "p_u={p_u}");
        assert!((p_g - 2.0).abs() < 0.15, "p_g={p_g}");
        assert!((p_k - 2.0).abs() < 0.15, "p_k={p_k}");

        // Check Symanzik O(h^4) acceleration in the asymptotic regime between (16,32) and (32,64)
        let mut sym1 = 0.0f64;
        let mut sym2 = 0.0f64;
        for k in 0..7 {
            let ri = g16.sample_radii[k];
            let ue = (1.0 - 1.0 / ri).sqrt();
            sym1 = sym1.max(((4.0 * g32.sample_u[k] - g16.sample_u[k]) / 3.0 - ue).abs());
            sym2 = sym2.max(((4.0 * g64.sample_u[k] - g32.sample_u[k]) / 3.0 - ue).abs());
        }
        let p_sym = convergence_order(sym1, sym2);
        assert!(p_sym > 3.8 && p_sym < 4.3, "p_sym={p_sym}");
    }

    #[test]
    fn test_regge_flrw_dust_radiation_and_closed_o2() {
        let dust = solve_regge_flrw_branch(
            "dust",
            0.0,
            0.0,
            1.0,
            4.0,
            4.0 / 9.0,
            |t| t.powf(2.0 / 3.0),
            &[8, 16, 32, 64, 128],
        );
        let d_last = dust.grids.last().unwrap();
        assert!(d_last.newton_iters <= 10, "dust N=128 iters={}", d_last.newton_iters);
        assert!(d_last.newton_eom_res < 1e-12 * (1.0 + 1.0 / d_last.dt));
        assert!((dust.a_err_order_o2 - 2.0).abs() < 0.15);
        assert!((dust.friedmann_order_o2 - 2.0).abs() < 0.15);
        assert!((dust.bianchi_order_o2 - 2.0).abs() < 0.15);

        let rad = solve_regge_flrw_branch(
            "rad",
            1.0 / 3.0,
            0.0,
            1.0,
            4.0,
            0.25,
            |t| t.sqrt(),
            &[8, 16, 32, 64, 128],
        );
        let r_last = rad.grids.last().unwrap();
        assert!(r_last.newton_iters <= 10, "rad N=128 iters={}", r_last.newton_iters);
        assert!(r_last.newton_eom_res < 1e-12 * (1.0 + 1.0 / r_last.dt));
        assert!((rad.a_err_order_o2 - 2.0).abs() < 0.15);
        assert!((rad.friedmann_order_o2 - 2.0).abs() < 0.15);

        let a_max = 4.0;
        let eta0 = PI / 4.0;
        let eta1 = 0.75 * PI;
        let t0 = 0.5 * a_max * (eta0 - eta0.sin());
        let t1 = 0.5 * a_max * (eta1 - eta1.sin());
        let closed = solve_regge_flrw_branch(
            "closed_k1",
            0.0,
            1.0,
            t0,
            t1,
            a_max,
            move |t| exact_closed_dust_a(t, a_max),
            &[8, 16, 32, 64, 128],
        );
        let c_last = closed.grids.last().unwrap();
        assert!(c_last.newton_iters <= 10, "closed N=128 iters={}", c_last.newton_iters);
        assert!(c_last.newton_eom_res < 1e-12 * (1.0 + 1.0 / c_last.dt));
        assert!((closed.a_err_order_o2 - 2.0).abs() < 0.15);
        assert!((closed.friedmann_order_o2 - 2.0).abs() < 0.15);
    }

    #[test]
    fn test_3level_144simplex_meshes_geometry_and_flat_action() {
        let (m1, q1) = build_nested_pachner2_16cell_mesh();
        assert_eq!(m1.simp_edges.len(), 144);
        assert_eq!(4 * m1.int_verts.len(), 132);
        assert!(
            simplex_orientations(&m1, &q1).iter().all(|v| v.abs() > 1e-4),
            "pachner2 flat mesh has degenerate 4-simplex"
        );
        let ev1 = eval_multi_dof_regge(&m1, &q1, 0.0, 0.0);
        assert!(ev1.s_int.abs() < 1e-12, "pachner2 flat s_int={}", ev1.s_int);

        let (m2, q2) = build_2shell_pachner_nested_mesh();
        assert_eq!(m2.simp_edges.len(), 144);
        assert_eq!(4 * m2.int_verts.len(), 100);
        assert!(
            simplex_orientations(&m2, &q2).iter().all(|v| v.abs() > 1e-4),
            "2shell+pachner flat mesh has degenerate 4-simplex"
        );
        let ev2 = eval_multi_dof_regge(&m2, &q2, 0.0, 0.0);
        assert!(ev2.s_int.abs() < 1e-12, "2shell+pachner flat s_int={}", ev2.s_int);
    }

    #[test]
    fn test_hermitian_eigensolver_matches_known_spectrum() {
        // 3x3 Hermitian matrix with eigenvalues {1, 3, 6} via U diag(1,3,6) U^H
        let inv_s2 = 1.0 / 2.0f64.sqrt();
        // Diagonal 3x3 conjugated by complex rotation on (0,1)
        // H = [[2, -i, 0], [i, 2, 0], [0, 0, 6]] -> eigenvalues {1, 3, 6}
        let h_re = [2.0, 0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0, 6.0];
        let h_im = [0.0, -1.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0];
        let eigs = hermitian_eigenvalues(3, &h_re, &h_im);
        assert!((eigs[0] - 1.0).abs() < 1e-13, "eigs={eigs:?}");
        assert!((eigs[1] - 3.0).abs() < 1e-13, "eigs={eigs:?}");
        assert!((eigs[2] - 6.0).abs() < 1e-13, "eigs={eigs:?}");
        // Also test a dense 4x4 Hermitian matrix against 2n x 2n real-symmetric embedding
        let mut r4 = [0.0f64; 16];
        let mut i4 = [0.0f64; 16];
        for a in 0..4 {
            r4[a * 4 + a] = (a as f64 + 1.0) * 1.3;
            for b in (a + 1)..4 {
                let re = ((a + 2 * b + 1) as f64 * 0.5).cos() * inv_s2;
                let im = ((3 * a + b + 1) as f64 * 0.7).sin() * inv_s2;
                r4[a * 4 + b] = re;
                r4[b * 4 + a] = re;
                i4[a * 4 + b] = im;
                i4[b * 4 + a] = -im;
            }
        }
        let e_hh = hermitian_eigenvalues(4, &r4, &i4);
        let mut big = [0.0f64; 64];
        for a in 0..4 {
            for b in 0..4 {
                big[a * 8 + b] = r4[a * 4 + b];
                big[a * 8 + (4 + b)] = -i4[a * 4 + b];
                big[(4 + a) * 8 + b] = i4[a * 4 + b];
                big[(4 + a) * 8 + (4 + b)] = r4[a * 4 + b];
            }
        }
        let e_ref = sym_eigenvalues(8, &big);
        for k in 0..4 {
            let ref_k = 0.5 * (e_ref[2 * k] + e_ref[2 * k + 1]);
            assert!((e_hh[k] - ref_k).abs() < 1e-12, "k={k}: {} vs {}", e_hh[k], ref_k);
        }
    }

    #[test]
    fn test_hc_bulk23_symplectic_and_mpair_5_vs_18() {
        let (stabs, xl8, zl8) = build_hc_bulk23();
        assert_eq!(gf3_rank_48(&stabs), 23);
        let surv: Vec<usize> = stabs
            .iter()
            .enumerate()
            .filter(|(_, s)| bare_mpair_preserves(s))
            .map(|(i, _)| i)
            .collect();
        assert_eq!(surv, vec![1, 19, 20, 21, 22]);
        assert!(!bare_mpair_preserves(&xl8));
        assert!(!bare_mpair_preserves(&zl8));
        let word = [0usize, 1, 2, 3, 1, 2, 1, 2];
        for s in &stabs {
            let img = hc_act_word(&word, s);
            let mut aug = stabs.clone();
            aug.push(img);
            assert_eq!(gf3_rank_48(&aug), 23);
        }
    }

    #[test]
    fn test_qutrit_scrambler_unitarity_and_small_page_curve() {
        let (ur, ui) = build_qutrit_scrambler_gate(11);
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

        let p3 = run_part3_symplectic_code_and_evaporation(4, 2);
        assert_eq!(p3.n_rad_peak, 2);
        assert!(p3.s_rad_n0 < 1e-12);
        assert!(p3.s_rad_nend < 1e-12);
        assert!(p3.schmidt_sym_err < 1e-12);
        assert!(p3.max_eig_purity_err < 1e-12);
        assert!(p3.is_strictly_unimodal);
        assert!(p3.hawking_is_monotone_increasing);
        assert!((p3.hawking_final_entropy - 4.0 * 3.0f64.ln()).abs() < 1e-12);
    }
}
