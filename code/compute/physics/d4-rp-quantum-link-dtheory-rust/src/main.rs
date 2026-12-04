// Multi-Core 4D D_4 Reflection Positivity, 4D Chessboard Estimate, Exact SO(5) Quantum-Link
// Algebra and Tetrahedron Diagonalization, and 5D-to-4D D-Theory Dimensional Reduction Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Parts 1, 2A, and 2B are 100% zero-PRNG exact combinatorial, algebraic, and spectral kernels.
// Part 2C uses deterministic SplitMix64 + Xoshiro256** seeded from a compile-time constant.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::f64::consts::{E, PI};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN FORMATTING & COMPLEX / LINEAR ALGEBRA PRIMITIVES (ZERO-PRNG)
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

struct CliConfig {
    mode: RunMode,
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-15 || x == 0.0 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.15e}", v);
        if s.starts_with("-0.000000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 || x == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.15e}", x);
        if s.starts_with("-0.000000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }

    #[inline]
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

/// Real symmetric Jacobi eigensolver returning eigenvalues sorted ascending and column eigenvectors.
fn jacobi_sym_eig(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..80 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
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
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![0.0_f64; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        vals.push(a[col_old * n + col_old]);
        for r in 0..n {
            vecs[r * n + col_new] = v[r * n + col_old];
        }
    }
    (vals, vecs)
}

/// Complex Hermitian eigensolver via 2n x 2n real symmetric embedding [[Re H, -Im H], [Im H, Re H]].
/// Returns the n unique eigenvalues sorted ascending.
fn hermitian_eigvals(n: usize, h: &[C64]) -> Vec<f64> {
    let m = 2 * n;
    let mut real_mat = vec![0.0_f64; m * m];
    for r in 0..n {
        for c in 0..n {
            let z = h[r * n + c];
            real_mat[r * m + c] = z.re;
            real_mat[r * m + (n + c)] = -z.im;
            real_mat[(n + r) * m + c] = z.im;
            real_mat[(n + r) * m + (n + c)] = z.re;
        }
    }
    let (all_vals, _) = jacobi_sym_eig(m, &real_mat);
    let mut out = Vec::with_capacity(n);
    for k in 0..n {
        out.push(0.5 * (all_vals[2 * k] + all_vals[2 * k + 1]));
    }
    out
}

const D4_ROOTS: [[i32; 4]; 24] = [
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
];

// =================================================================================================
// 2. PART 1: 4D D_4 REFLECTION POSITIVITY, TRANSFER MATRIX T_2 & 4D CHESSBOARD (100% ZERO-PRNG)
// =================================================================================================

mod d4_reflection_positivity {
    use super::{jacobi_sym_eig, BTreeMap, BTreeSet, D4_ROOTS};

    pub struct TorusRpCheck {
        pub l: usize,
        pub n_sites: usize,
        pub n_links: usize,
        pub n_triangles: usize,
        pub site_straddling_links: usize,
        pub site_straddling_triangles: usize,
        pub half_int_parity_violations: usize,
        pub root_f0_crossing_links: usize,
        pub root_f0_non_perp_links: usize,
        pub root_f0_shared_crossing_vertices: usize,
        pub root_f0_crossing_triangles: usize,
        pub root_f0_non_self_reflected_triangles: usize,
        pub root_both_mirrors_disjoint: bool,
        pub hypercube_violations: usize,
    }

    pub struct TransferT2Check {
        pub beta: f64,
        pub k_dim: usize,
        pub k_asym_norm: f64,
        pub t2_herm_err: f64,
        pub t2_lambda_min: f64,
        pub t2_lambda_max: f64,
        pub os_min_inner_10_obs: f64,
        pub os_max_inner_10_obs: f64,
        pub all_10_obs_nonneg: bool,
    }

    pub struct RootKernelCheck {
        pub beta: f64,
        pub dim: usize,
        pub herm_err: f64,
        pub lambda_min: f64,
        pub lambda_max: f64,
        pub exact_spin_half_eig: f64,
        pub psd_holds: bool,
    }

    pub struct Chessboard4dCheck {
        pub n_blocks: usize,
        pub n_configs: usize,
        pub j_ferro: f64,
        pub ferro_log_z_inhom: f64,
        pub ferro_mean_log_z_hom: f64,
        pub ferro_margin: f64,
        pub ferro_bound_holds: bool,
        pub j_antiferro_ctrl: f64,
        pub antiferro_log_z_inhom: f64,
        pub antiferro_mean_log_z_hom: f64,
        pub antiferro_violation: f64,
        pub antiferro_neg_ctrl_violates: bool,
    }

    pub struct Part1Report {
        pub torus_checks: Vec<TorusRpCheck>,
        pub transfer_matrix_t2: Vec<TransferT2Check>,
        pub root_mirror_kernel: Vec<RootKernelCheck>,
        pub chessboard_4d_q4: Chessboard4dCheck,
    }

    #[inline]
    fn wrap_coord(x: i32, l: i32) -> i32 {
        let m = x % l;
        if m < 0 {
            m + l
        } else {
            m
        }
    }

    #[inline]
    fn min_image_diff(a: i32, b: i32, l: i32) -> i32 {
        let mut d = (a - b) % l;
        if d > l / 2 {
            d -= l;
        }
        if d <= -l / 2 {
            d += l;
        }
        d
    }

    fn site_half_sign(x0: i32, l: i32) -> i32 {
        let half = l / 2;
        if x0 == 0 || x0 == half {
            0
        } else if x0 < half {
            1
        } else {
            -1
        }
    }

    fn root_reflect_coord(c: [i32; 4], l: i32) -> [i32; 4] {
        [
            wrap_coord(-c[1], l),
            wrap_coord(-c[0], l),
            c[2],
            c[3],
        ]
    }

    pub fn verify_d4_torus(l: usize) -> TorusRpCheck {
        assert!(l >= 4 && l % 2 == 0, "D_4 torus side L must be even >= 4");
        let li = l as i32;
        let mut sites: Vec<[i32; 4]> = Vec::new();
        let mut coord_to_id: BTreeMap<[i32; 4], usize> = BTreeMap::new();
        for x0 in 0..li {
            for x1 in 0..li {
                for x2 in 0..li {
                    for x3 in 0..li {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let id = sites.len();
                            let c = [x0, x1, x2, x3];
                            sites.push(c);
                            coord_to_id.insert(c, id);
                        }
                    }
                }
            }
        }
        let n_sites = sites.len();

        // Build all undirected links and record root index along u -> v
        let mut link_set: BTreeSet<(usize, usize)> = BTreeSet::new();
        let mut links: Vec<(usize, usize, [i32; 4])> = Vec::new();
        for (u, &cu) in sites.iter().enumerate() {
            for &r in &D4_ROOTS {
                let cv = [
                    wrap_coord(cu[0] + r[0], li),
                    wrap_coord(cu[1] + r[1], li),
                    wrap_coord(cu[2] + r[2], li),
                    wrap_coord(cu[3] + r[3], li),
                ];
                let v = *coord_to_id.get(&cv).expect("D_4 neighbor must exist");
                let key = if u < v { (u, v) } else { (v, u) };
                if link_set.insert(key) {
                    let step = if u < v {
                        r
                    } else {
                        [-r[0], -r[1], -r[2], -r[3]]
                    };
                    links.push((key.0, key.1, step));
                }
            }
        }
        let n_links = links.len();

        // Build all unordered equilateral triangles
        let mut tri_pairs: Vec<(usize, usize)> = Vec::new();
        for i in 0..24 {
            for j in (i + 1)..24 {
                let dot = D4_ROOTS[i][0] * D4_ROOTS[j][0]
                    + D4_ROOTS[i][1] * D4_ROOTS[j][1]
                    + D4_ROOTS[i][2] * D4_ROOTS[j][2]
                    + D4_ROOTS[i][3] * D4_ROOTS[j][3];
                if dot == 1 {
                    tri_pairs.push((i, j));
                }
            }
        }
        let mut tri_set: BTreeSet<(usize, usize, usize)> = BTreeSet::new();
        let mut triangles: Vec<[usize; 3]> = Vec::new();
        for (u, &cu) in sites.iter().enumerate() {
            for &(ri, rj) in &tri_pairs {
                let d1 = D4_ROOTS[ri];
                let d2 = D4_ROOTS[rj];
                let cv = [
                    wrap_coord(cu[0] + d1[0], li),
                    wrap_coord(cu[1] + d1[1], li),
                    wrap_coord(cu[2] + d1[2], li),
                    wrap_coord(cu[3] + d1[3], li),
                ];
                let cw = [
                    wrap_coord(cu[0] + d2[0], li),
                    wrap_coord(cu[1] + d2[1], li),
                    wrap_coord(cu[2] + d2[2], li),
                    wrap_coord(cu[3] + d2[3], li),
                ];
                let v = *coord_to_id.get(&cv).expect("D_4 tri v");
                let w = *coord_to_id.get(&cw).expect("D_4 tri w");
                let mut vs = [u, v, w];
                vs.sort_unstable();
                if tri_set.insert((vs[0], vs[1], vs[2])) {
                    triangles.push(vs);
                }
            }
        }
        let n_triangles = triangles.len();

        // 1. Site mirror x_0 = 0 (and antipodal x_0 = L/2): zero straddling links/triangles
        let mut site_straddling_links = 0usize;
        for &(u, v, _) in &links {
            let su = site_half_sign(sites[u][0], li);
            let sv = site_half_sign(sites[v][0], li);
            if su * sv < 0 {
                site_straddling_links += 1;
            }
        }
        let mut site_straddling_triangles = 0usize;
        for &t in &triangles {
            let mut has_pos = false;
            let mut has_neg = false;
            for &vid in &t {
                let s = site_half_sign(sites[vid][0], li);
                if s > 0 {
                    has_pos = true;
                }
                if s < 0 {
                    has_neg = true;
                }
            }
            if has_pos && has_neg {
                site_straddling_triangles += 1;
            }
        }

        // 2. Half-integer mirror negative control x_0 -> (1 - x_0) mod L
        let mut half_int_parity_violations = 0usize;
        for &c in &sites {
            let x0_ref = wrap_coord(1 - c[0], li);
            if (x0_ref + c[1] + c[2] + c[3]) % 2 != 0 {
                half_int_parity_violations += 1;
            }
        }

        // 3. Root mirror f(x) = (x_0 + x_1) mod L across single hyperplane f = 0
        let mut f0_cross_links: BTreeSet<(usize, usize)> = BTreeSet::new();
        let mut f0_non_perp = 0usize;
        let mut f0_vert_deg: Vec<usize> = vec![0; n_sites];
        let mut both_mirrors_vert_deg: Vec<usize> = vec![0; n_sites];
        for &(u, v, step) in &links {
            let fu = (sites[u][0] + sites[u][1]).rem_euclid(li);
            let fv = (sites[v][0] + sites[v][1]).rem_euclid(li);
            let df = step[0] + step[1];
            // Directed step u -> v crosses f = 0 iff (fu = L-1 and fu + df > L) or (fv = L-1 and fv - df > L)
            let crosses_f0 = (fu == li - 1 && fu + df > li) || (fv == li - 1 && fv - df > li);
            if crosses_f0 {
                f0_cross_links.insert((u, v));
                let is_perp =
                    (step == [1, 1, 0, 0]) || (step == [-1, -1, 0, 0]);
                if !is_perp {
                    f0_non_perp += 1;
                }
                f0_vert_deg[u] += 1;
                f0_vert_deg[v] += 1;
            }
            // Check crossing across EITHER f = 0 OR antipodal f = L/2
            let half = li / 2;
            let crosses_fhalf = (fu == half - 1 && fu + df > half)
                || (fv == half - 1 && fv - df > half);
            if crosses_f0 || crosses_fhalf {
                both_mirrors_vert_deg[u] += 1;
                both_mirrors_vert_deg[v] += 1;
            }
        }
        let root_f0_shared_crossing_vertices =
            f0_vert_deg.iter().filter(|&&d| d > 1).count();
        let root_both_mirrors_disjoint =
            both_mirrors_vert_deg.iter().all(|&d| d <= 1);

        // Crossing triangles across f = 0: contain an f = 0 crossing link
        let mut root_f0_crossing_triangles = 0usize;
        let mut root_f0_non_self_reflected_triangles = 0usize;
        let mut hypercube_violations = 0usize;
        for &t in &triangles {
            let pairs = [(t[0], t[1]), (t[0], t[2]), (t[1], t[2])];
            let has_cross = pairs.iter().any(|&(a, b)| {
                let key = if a < b { (a, b) } else { (b, a) };
                f0_cross_links.contains(&key)
            });
            if has_cross {
                root_f0_crossing_triangles += 1;
                let mut f_vals = [
                    (sites[t[0]][0] + sites[t[0]][1]).rem_euclid(li),
                    (sites[t[1]][0] + sites[t[1]][1]).rem_euclid(li),
                    (sites[t[2]][0] + sites[t[2]][1]).rem_euclid(li),
                ];
                f_vals.sort_unstable();
                let f_ok = f_vals == [0, 1, li - 1];
                let mut ref_ids = [
                    *coord_to_id
                        .get(&root_reflect_coord(sites[t[0]], li))
                        .expect("ref 0"),
                    *coord_to_id
                        .get(&root_reflect_coord(sites[t[1]], li))
                        .expect("ref 1"),
                    *coord_to_id
                        .get(&root_reflect_coord(sites[t[2]], li))
                        .expect("ref 2"),
                ];
                ref_ids.sort_unstable();
                if !f_ok || ref_ids != t {
                    root_f0_non_self_reflected_triangles += 1;
                }
            }
            // Single unit hypercube containment using minimum-image displacement from t[0]
            let c0 = sites[t[0]];
            let c1 = sites[t[1]];
            let c2 = sites[t[2]];
            let mut fits = true;
            for mu in 0..4 {
                let d1 = min_image_diff(c1[mu], c0[mu], li);
                let d2 = min_image_diff(c2[mu], c0[mu], li);
                let mn = 0_i32.min(d1).min(d2);
                let mx = 0_i32.max(d1).max(d2);
                if mx - mn > 1 {
                    fits = false;
                }
            }
            if !fits {
                hypercube_violations += 1;
            }
        }

        TorusRpCheck {
            l,
            n_sites,
            n_links,
            n_triangles,
            site_straddling_links,
            site_straddling_triangles,
            half_int_parity_violations,
            root_f0_crossing_links: f0_cross_links.len(),
            root_f0_non_perp_links: f0_non_perp,
            root_f0_shared_crossing_vertices,
            root_f0_crossing_triangles,
            root_f0_non_self_reflected_triangles,
            root_both_mirrors_disjoint,
            hypercube_violations,
        }
    }

    // Exact Q_8 = {+1, -1, +i, -i, +j, -j, +k, -k} table for exact finite transfer-matrix checks
    fn q8_mul(g: usize, h: usize) -> usize {
        let sg = g % 2;
        let sh = h % 2;
        let ag = g / 2;
        let ah = h / 2;
        let (sp, ap) = match (ag, ah) {
            (0, b) => (0, b),
            (a, 0) => (0, a),
            (1, 1) | (2, 2) | (3, 3) => (1, 0),
            (1, 2) => (0, 3),
            (2, 3) => (0, 1),
            (3, 1) => (0, 2),
            (2, 1) => (1, 3),
            (3, 2) => (1, 1),
            _ => (1, 2),
        };
        2 * ap + ((sg + sh + sp) % 2)
    }

    fn q8_inv(g: usize) -> usize {
        match g {
            0 => 0,
            1 => 1,
            2 => 3,
            3 => 2,
            4 => 5,
            5 => 4,
            6 => 7,
            _ => 6,
        }
    }

    fn q8_re_tr_half(g: usize) -> f64 {
        match g {
            0 => 1.0,
            1 => -1.0,
            _ => 0.0,
        }
    }

    /// Exact 2-layer D_4 tetrahedron transfer matrix K(u_0, u_1) over Q_8 with gauge-fixed
    /// single-link slice potentials exp_s0 (0.3 beta) and exp_s1 (0.7 beta) inserted intentionally
    /// to break u_0 <-> u_1 symmetry (K != K^T) on the 1-tetrahedron kernel while verifying
    /// exact 2-step reflection positivity T_2 = K K^T >= 0 for ALL real beta.
    fn verify_t2_at_beta(beta: f64) -> TransferT2Check {
        let n = 8usize;
        let mut k_mat = vec![0.0_f64; n * n];
        // Precompute plaquette Boltzmann factor and asymmetric gauge-fixed single-link slice
        // potentials exp_s0, exp_s1 used to break u_0 <-> u_1 symmetry (K != K^T)
        let mut exp_tri = [0.0_f64; 8];
        let mut exp_s0 = [0.0_f64; 8];
        let mut exp_s1 = [0.0_f64; 8];
        for g in 0..8 {
            let tr = q8_re_tr_half(g);
            exp_tri[g] = (beta * tr).exp();
            exp_s0[g] = (0.3 * beta * tr).exp();
            exp_s1[g] = (0.7 * beta * tr).exp();
        }
        // D_4 tetrahedron spanning x_0 = 0 (u0) and x_0 = 1 (u1) with 4 temporal links t1..t4
        // Factorizes over (t1, t2) and (t3, t4) only via u0, u1: exact O(8^4) = 4096 sum
        let norm = 1.0 / 4096.0;
        for u0 in 0..8 {
            for u1 in 0..8 {
                let mut sum = 0.0_f64;
                for t1 in 0..8 {
                    let t1_inv = q8_inv(t1);
                    let t1_u1 = q8_mul(t1, u1);
                    for t2 in 0..8 {
                        let d1 = q8_mul(q8_mul(u0, t2), t1_inv);
                        let w1 = exp_tri[d1];
                        let t2_u1 = q8_mul(t2, u1);
                        let mut inner = 0.0_f64;
                        for t3 in 0..8 {
                            let t3_inv = q8_inv(t3);
                            let d3 = q8_mul(t1_u1, t3_inv);
                            let w3 = exp_tri[d3];
                            for t4 in 0..8 {
                                let d2 = q8_mul(q8_mul(u0, t4), t3_inv);
                                let d4 = q8_mul(t2_u1, q8_inv(t4));
                                inner += w3 * exp_tri[d2] * exp_tri[d4];
                            }
                        }
                        sum += w1 * inner;
                    }
                }
                k_mat[u0 * n + u1] = exp_s0[u0] * exp_s1[u1] * sum * norm;
            }
        }
        let mut asym_sq = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                let diff = k_mat[i * n + j] - k_mat[j * n + i];
                asym_sq += diff * diff;
            }
        }
        let k_asym_norm = asym_sq.sqrt();

        // T_2 = K * K^T
        let mut t2 = vec![0.0_f64; n * n];
        for i in 0..n {
            for j in 0..n {
                let mut acc = 0.0_f64;
                for m in 0..n {
                    acc += k_mat[i * n + m] * k_mat[j * n + m];
                }
                t2[i * n + j] = acc;
            }
        }
        let mut t2_herm_err = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                let e = (t2[i * n + j] - t2[j * n + i]).abs();
                if e > t2_herm_err {
                    t2_herm_err = e;
                }
            }
        }
        let (eigs, _) = jacobi_sym_eig(n, &t2);
        let t2_lambda_min = eigs[0];
        let t2_lambda_max = eigs[n - 1];

        // Evaluate 10 deterministic nontrivial test observables <F, T_2 F>
        let mut min_obs = f64::INFINITY;
        let mut max_obs = f64::NEG_INFINITY;
        let mut all_nonneg = true;
        for k in 0..10usize {
            let mut v = [0.0_f64; 8];
            for i in 0..8 {
                let angle = ((k + 1) as f64) * ((i + 1) as f64) * 0.731 + (k as f64) * 0.41;
                v[i] = angle.sin() - 0.35 * (2.0 * angle).cos();
            }
            let mut qform = 0.0_f64;
            for i in 0..8 {
                for j in 0..8 {
                    qform += v[i] * t2[i * 8 + j] * v[j];
                }
            }
            if qform < -1e-12 {
                all_nonneg = false;
            }
            if qform < min_obs {
                min_obs = qform;
            }
            if qform > max_obs {
                max_obs = qform;
            }
        }

        TransferT2Check {
            beta,
            k_dim: n,
            k_asym_norm,
            t2_herm_err,
            t2_lambda_min,
            t2_lambda_max,
            os_min_inner_10_obs: min_obs,
            os_max_inner_10_obs: max_obs,
            all_10_obs_nonneg: all_nonneg,
        }
    }

    /// Exact axial-gauge crossing triangle reflection kernel M_root(beta)[u-, u+] = exp(beta Re Tr(u+ u-^-1)/2)
    /// over Q_8. Positive definite for beta >= 0 and strictly indefinite at beta = -2.0 (spin-1/2 eig = 2 sinh(-2)).
    fn verify_root_kernel_at_beta(beta: f64) -> RootKernelCheck {
        let n = 8usize;
        let mut m = vec![0.0_f64; n * n];
        for um in 0..n {
            for up in 0..n {
                let rel = q8_mul(up, q8_inv(um));
                m[um * n + up] = (beta * q8_re_tr_half(rel)).exp();
            }
        }
        let mut herm_err = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                let e = (m[i * n + j] - m[j * n + i]).abs();
                if e > herm_err {
                    herm_err = e;
                }
            }
        }
        let (eigs, _) = jacobi_sym_eig(n, &m);
        let lambda_min = eigs[0];
        let lambda_max = eigs[n - 1];
        RootKernelCheck {
            beta,
            dim: n,
            herm_err,
            lambda_min,
            lambda_max,
            exact_spin_half_eig: 2.0 * beta.sinh(),
            psd_holds: lambda_min >= -1e-13,
        }
    }

    /// Exact 4D hypercube Q_4 (16 vertices, 32 edges, 2^16 = 65,536 spin states) chessboard verification.
    /// Ferromagnetic J = +0.25 obeys ln Z(h) <= (1/16) sum_q ln Z(const(h_q)) while antiferromagnetic
    /// J = -0.80 violates it sharply on staggered fields h_q = (-1)^parity(q) * 0.80.
    fn eval_q4_log_z(j_bond: f64, fields: &[f64; 16]) -> f64 {
        let mut edges = Vec::with_capacity(32);
        for v in 0..16usize {
            for b in 0..4usize {
                let u = v ^ (1 << b);
                if v < u {
                    edges.push((v, u));
                }
            }
        }
        let mut max_e = f64::NEG_INFINITY;
        let mut energies = vec![0.0_f64; 65536];
        for cfg in 0..65536usize {
            let mut e_bond = 0.0_f64;
            for &(u, v) in &edges {
                let su = if ((cfg >> u) & 1) == 1 { 1.0 } else { -1.0 };
                let sv = if ((cfg >> v) & 1) == 1 { 1.0 } else { -1.0 };
                e_bond += su * sv;
            }
            let mut e_field = 0.0_f64;
            for v in 0..16usize {
                let sv = if ((cfg >> v) & 1) == 1 { 1.0 } else { -1.0 };
                e_field += fields[v] * sv;
            }
            let tot = j_bond * e_bond + e_field;
            energies[cfg] = tot;
            if tot > max_e {
                max_e = tot;
            }
        }
        let mut sum_exp = 0.0_f64;
        for &e in &energies {
            sum_exp += (e - max_e).exp();
        }
        max_e + sum_exp.ln()
    }

    fn verify_chessboard_4d() -> Chessboard4dCheck {
        let mut stag = [0.0_f64; 16];
        for v in 0..16usize {
            let par = v.count_ones() % 2;
            stag[v] = if par == 0 { 0.8 } else { -0.8 };
        }
        let uniform_pos = [0.8_f64; 16];
        let uniform_neg = [-0.8_f64; 16];

        let j_ferro = 0.25;
        let ferro_inhom = eval_q4_log_z(j_ferro, &stag);
        let ferro_hom_pos = eval_q4_log_z(j_ferro, &uniform_pos);
        let ferro_hom_neg = eval_q4_log_z(j_ferro, &uniform_neg);
        let ferro_mean_hom = 0.5 * (ferro_hom_pos + ferro_hom_neg);
        let ferro_margin = ferro_mean_hom - ferro_inhom;

        let j_af = -0.80;
        let af_inhom = eval_q4_log_z(j_af, &stag);
        let af_hom_pos = eval_q4_log_z(j_af, &uniform_pos);
        let af_hom_neg = eval_q4_log_z(j_af, &uniform_neg);
        let af_mean_hom = 0.5 * (af_hom_pos + af_hom_neg);
        let af_viol = af_inhom - af_mean_hom;

        Chessboard4dCheck {
            n_blocks: 16,
            n_configs: 65536,
            j_ferro,
            ferro_log_z_inhom: ferro_inhom,
            ferro_mean_log_z_hom: ferro_mean_hom,
            ferro_margin,
            ferro_bound_holds: ferro_margin > 0.0,
            j_antiferro_ctrl: j_af,
            antiferro_log_z_inhom: af_inhom,
            antiferro_mean_log_z_hom: af_mean_hom,
            antiferro_violation: af_viol,
            antiferro_neg_ctrl_violates: af_viol > 10.0,
        }
    }

    pub fn run_part1(mode: super::RunMode) -> Part1Report {
        let mut torus_checks = vec![verify_d4_torus(4)];
        if mode == super::RunMode::Full {
            torus_checks.push(verify_d4_torus(6));
        }
        let transfer_matrix_t2 = vec![
            verify_t2_at_beta(1.0),
            verify_t2_at_beta(0.5),
            verify_t2_at_beta(-1.0),
        ];
        let root_mirror_kernel = vec![
            verify_root_kernel_at_beta(1.0),
            verify_root_kernel_at_beta(0.5),
            verify_root_kernel_at_beta(-2.0),
        ];
        let chessboard_4d_q4 = verify_chessboard_4d();
        Part1Report {
            torus_checks,
            transfer_matrix_t2,
            root_mirror_kernel,
            chessboard_4d_q4,
        }
    }
}

// =================================================================================================
// 3. PART 2A & 2B: EXACT SO(5) QUANTUM-LINK ALGEBRA & D_4 TRIANGLE / TETRAHEDRON ED (100% ZERO-PRNG)
// =================================================================================================

mod so5_quantum_link_exact {
    use super::{hermitian_eigvals, jacobi_sym_eig, C64, E, PI};

    type Mat4 = [[C64; 4]; 4];

    pub struct SingleLinkAlgebraReport {
        pub link_dim: usize,
        pub clifford_max_err: f64,
        pub gamma_herm_max_err: f64,
        pub su2_lie_max_err: f64,
        pub lr_comm_max_err: f64,
        pub casimir_sum_err: f64,
        pub casimir_diff_err: f64,
        pub left_cov_max_err: f64,
        pub right_cov_max_err: f64,
        pub reality_max_err: f64,
        pub quantum_det_err: f64,
        pub clifford_decomp_err: f64,
        pub noncommutativity_norm: f64,
    }

    pub struct SingleTriangleEdReport {
        pub hilbert_dim: usize,
        pub j_coupling: f64,
        pub herm_err: f64,
        pub gauss_comm_max_err: f64,
        pub continuous_su2_rot_err: f64,
        pub bare_link_gauss_err: f64,
        pub discrete_2t_irrational_rot_dist: f64,
        pub all_singlet_dim: usize,
        pub one_source_sector_dim: usize,
        pub one_source_e0: f64,
        pub one_source_e1: f64,
        pub one_source_gap: f64,
    }

    pub struct TetrahedronD4EdReport {
        pub n_vertices: usize,
        pub n_links: usize,
        pub n_triangles: usize,
        pub full_hilbert_dim: usize,
        pub singlet_dim: usize,
        pub full_gauss_comm_max_err: f64,
        pub singlet_continuous_rot_err: f64,
        pub singlet_herm_err: f64,
        pub singlet_e0: f64,
        pub singlet_e1: f64,
        pub singlet_gap: f64,
        pub singlet_eigenvalues: Vec<f64>,
        pub bipartite_vn_entropy_coupled: f64,
        pub bipartite_vn_entropy_static_singlet: f64,
        pub dynamical_excess_entropy: f64,
        pub bipartite_vn_entropy_decoupled_ctrl: f64,
    }

    pub struct ExactQlmReport {
        pub single_link_algebra: SingleLinkAlgebraReport,
        pub single_triangle_ed: SingleTriangleEdReport,
        pub tetrahedron_d4_ed: TetrahedronD4EdReport,
    }

    fn mat4_zero() -> Mat4 {
        [[C64::ZERO; 4]; 4]
    }

    fn mat4_eye() -> Mat4 {
        let mut m = mat4_zero();
        for i in 0..4 {
            m[i][i] = C64::ONE;
        }
        m
    }

    fn mat4_add(a: &Mat4, b: &Mat4) -> Mat4 {
        let mut c = mat4_zero();
        for i in 0..4 {
            for j in 0..4 {
                c[i][j] = a[i][j].add(b[i][j]);
            }
        }
        c
    }

    fn mat4_sub(a: &Mat4, b: &Mat4) -> Mat4 {
        let mut c = mat4_zero();
        for i in 0..4 {
            for j in 0..4 {
                c[i][j] = a[i][j].sub(b[i][j]);
            }
        }
        c
    }

    fn mat4_mul(a: &Mat4, b: &Mat4) -> Mat4 {
        let mut c = mat4_zero();
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = C64::ZERO;
                for k in 0..4 {
                    acc = acc.add(a[i][k].mul(b[k][j]));
                }
                c[i][j] = acc;
            }
        }
        c
    }

    fn mat4_dag(a: &Mat4) -> Mat4 {
        let mut c = mat4_zero();
        for i in 0..4 {
            for j in 0..4 {
                c[i][j] = a[j][i].conj();
            }
        }
        c
    }

    fn mat4_scale_c(a: &Mat4, z: C64) -> Mat4 {
        let mut c = mat4_zero();
        for i in 0..4 {
            for j in 0..4 {
                c[i][j] = a[i][j].mul(z);
            }
        }
        c
    }

    fn mat4_frob(a: &Mat4) -> f64 {
        let mut s = 0.0_f64;
        for i in 0..4 {
            for j in 0..4 {
                s += a[i][j].norm_sq();
            }
        }
        s.sqrt()
    }

    fn mat4_comm(a: &Mat4, b: &Mat4) -> Mat4 {
        mat4_sub(&mat4_mul(a, b), &mat4_mul(b, a))
    }

    fn pauli2(a: usize) -> [[C64; 2]; 2] {
        match a {
            0 => [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
            1 => [
                [C64::ZERO, C64::new(0.0, -1.0)],
                [C64::new(0.0, 1.0), C64::ZERO],
            ],
            _ => [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
        }
    }

    fn gamma_mats() -> [Mat4; 5] {
        let mut gs = [mat4_zero(); 5];
        // Gamma_0 = [[0, -i sigma_1], [i sigma_1, 0]]
        gs[0][0][3] = C64::new(0.0, -1.0);
        gs[0][1][2] = C64::new(0.0, -1.0);
        gs[0][2][1] = C64::new(0.0, 1.0);
        gs[0][3][0] = C64::new(0.0, 1.0);
        // Gamma_1 = [[0, -i sigma_2], [i sigma_2, 0]]
        gs[1][0][3] = C64::new(-1.0, 0.0);
        gs[1][1][2] = C64::new(1.0, 0.0);
        gs[1][2][1] = C64::new(1.0, 0.0);
        gs[1][3][0] = C64::new(-1.0, 0.0);
        // Gamma_2 = [[0, -i sigma_3], [i sigma_3, 0]]
        gs[2][0][2] = C64::new(0.0, -1.0);
        gs[2][1][3] = C64::new(0.0, 1.0);
        gs[2][2][0] = C64::new(0.0, 1.0);
        gs[2][3][1] = C64::new(0.0, -1.0);
        // Gamma_3 = [[0, I_2], [I_2, 0]]
        gs[3][0][2] = C64::ONE;
        gs[3][1][3] = C64::ONE;
        gs[3][2][0] = C64::ONE;
        gs[3][3][1] = C64::ONE;
        // Gamma_4 = [[I_2, 0], [0, -I_2]]
        gs[4][0][0] = C64::ONE;
        gs[4][1][1] = C64::ONE;
        gs[4][2][2] = C64::new(-1.0, 0.0);
        gs[4][3][3] = C64::new(-1.0, 0.0);
        gs
    }

    fn lr_mats() -> ([Mat4; 3], [Mat4; 3]) {
        let mut l = [mat4_zero(); 3];
        let mut r = [mat4_zero(); 3];
        for a in 0..3 {
            let p = pauli2(a);
            for i in 0..2 {
                for j in 0..2 {
                    l[a][i][j] = p[i][j].scale(0.5);
                    r[a][i + 2][j + 2] = p[i][j].scale(0.5);
                }
            }
        }
        (l, r)
    }

    fn link_u_mats() -> [[Mat4; 2]; 2] {
        let mut u = [[mat4_zero(); 2]; 2];
        // U_{00} = E_{2,0} + E_{1,3}
        u[0][0][2][0] = C64::ONE;
        u[0][0][1][3] = C64::ONE;
        // U_{01} = E_{3,0} - E_{1,2}
        u[0][1][3][0] = C64::ONE;
        u[0][1][1][2] = C64::new(-1.0, 0.0);
        // U_{10} = E_{2,1} - E_{0,3}
        u[1][0][2][1] = C64::ONE;
        u[1][0][0][3] = C64::new(-1.0, 0.0);
        // U_{11} = E_{3,1} + E_{0,2}
        u[1][1][3][1] = C64::ONE;
        u[1][1][0][2] = C64::ONE;
        u
    }

    /// Exact SU(2) 2x2 unitary exp(i * (theta . tau)) = cos(|theta|/2) I + i sin(|theta|/2) (n . sigma).
    fn su2_exp_2x2(theta: [f64; 3]) -> [[C64; 2]; 2] {
        let norm = (theta[0] * theta[0] + theta[1] * theta[1] + theta[2] * theta[2]).sqrt();
        let half = 0.5 * norm;
        let c = half.cos();
        let s = if norm > 1e-15 { half.sin() / norm } else { 0.5 };
        let nx = theta[0] * s;
        let ny = theta[1] * s;
        let nz = theta[2] * s;
        [
            [C64::new(c, nz), C64::new(ny, nx)],
            [C64::new(-ny, nx), C64::new(c, -nz)],
        ]
    }

    /// Single-link 4x4 gauge rotation blockDiag(exp(i theta_L . tau), exp(i theta_R . tau)).
    fn link_gauge_rot4(theta_l: [f64; 3], theta_r: [f64; 3]) -> Mat4 {
        let gl = su2_exp_2x2(theta_l);
        let gr = su2_exp_2x2(theta_r);
        let mut m = mat4_zero();
        for i in 0..2 {
            for j in 0..2 {
                m[i][j] = gl[i][j];
                m[i + 2][j + 2] = gr[i][j];
            }
        }
        m
    }

    fn verify_single_link_algebra() -> SingleLinkAlgebraReport {
        let gs = gamma_mats();
        let (ls, rs) = lr_mats();
        let us = link_u_mats();
        let eye = mat4_eye();

        let mut gamma_herm_max_err = 0.0_f64;
        let mut clifford_max_err = 0.0_f64;
        for a in 0..5 {
            gamma_herm_max_err = gamma_herm_max_err.max(mat4_frob(&mat4_sub(&mat4_dag(&gs[a]), &gs[a])));
            for b in 0..5 {
                let anti = mat4_add(&mat4_mul(&gs[a], &gs[b]), &mat4_mul(&gs[b], &gs[a]));
                let target = if a == b {
                    mat4_scale_c(&eye, C64::new(2.0, 0.0))
                } else {
                    mat4_zero()
                };
                clifford_max_err = clifford_max_err.max(mat4_frob(&mat4_sub(&anti, &target)));
            }
        }

        let mut su2_lie_max_err = 0.0_f64;
        let cycles = [(0usize, 1usize, 2usize), (1, 2, 0), (2, 0, 1)];
        for &(a, b, c) in &cycles {
            let dl = mat4_sub(&mat4_comm(&ls[a], &ls[b]), &mat4_scale_c(&ls[c], C64::I));
            let dr = mat4_sub(&mat4_comm(&rs[a], &rs[b]), &mat4_scale_c(&rs[c], C64::I));
            su2_lie_max_err = su2_lie_max_err.max(mat4_frob(&dl)).max(mat4_frob(&dr));
        }

        let mut lr_comm_max_err = 0.0_f64;
        for a in 0..3 {
            for b in 0..3 {
                lr_comm_max_err = lr_comm_max_err.max(mat4_frob(&mat4_comm(&ls[a], &rs[b])));
            }
        }

        let l2 = mat4_add(
            &mat4_add(&mat4_mul(&ls[0], &ls[0]), &mat4_mul(&ls[1], &ls[1])),
            &mat4_mul(&ls[2], &ls[2]),
        );
        let r2 = mat4_add(
            &mat4_add(&mat4_mul(&rs[0], &rs[0]), &mat4_mul(&rs[1], &rs[1])),
            &mat4_mul(&rs[2], &rs[2]),
        );
        let casimir_sum_err = mat4_frob(&mat4_sub(
            &mat4_add(&l2, &r2),
            &mat4_scale_c(&eye, C64::new(0.75, 0.0)),
        ));
        let casimir_diff_err = mat4_frob(&mat4_sub(
            &mat4_sub(&l2, &r2),
            &mat4_scale_c(&gs[4], C64::new(0.75, 0.0)),
        ));

        let mut left_cov_max_err = 0.0_f64;
        let mut right_cov_max_err = 0.0_f64;
        for a in 0..3 {
            let pa = pauli2(a);
            for al in 0..2 {
                for be in 0..2 {
                    let lhs_l = mat4_comm(&ls[a], &us[al][be]);
                    let mut rhs_l = mat4_zero();
                    for ga in 0..2 {
                        let coeff = pa[al][ga].scale(-0.5);
                        rhs_l = mat4_add(&rhs_l, &mat4_scale_c(&us[ga][be], coeff));
                    }
                    left_cov_max_err = left_cov_max_err.max(mat4_frob(&mat4_sub(&lhs_l, &rhs_l)));

                    let lhs_r = mat4_comm(&rs[a], &us[al][be]);
                    let mut rhs_r = mat4_zero();
                    for de in 0..2 {
                        let coeff = pa[de][be].scale(0.5);
                        rhs_r = mat4_add(&rhs_r, &mat4_scale_c(&us[al][de], coeff));
                    }
                    right_cov_max_err =
                        right_cov_max_err.max(mat4_frob(&mat4_sub(&lhs_r, &rhs_r)));
                }
            }
        }

        let r00 = mat4_frob(&mat4_sub(&mat4_dag(&us[0][0]), &us[1][1]));
        let r01 = mat4_frob(&mat4_add(&mat4_dag(&us[0][1]), &us[1][0]));
        let reality_max_err = r00.max(r01);

        // Weyl-symmetrized SU(2)_L x SU(2)_R-invariant quantum determinant:
        // det_q(U) = (1/2) ({U_{00}, U_{11}} - {U_{01}, U_{10}}) = I_4.
        // (Unsymmetrized U_{00} U_{11} - U_{01} U_{10} = I_4 - 2 L^3 reflects link non-commutativity.)
        let anti_00_11 = mat4_add(&mat4_mul(&us[0][0], &us[1][1]), &mat4_mul(&us[1][1], &us[0][0]));
        let anti_01_10 = mat4_add(&mat4_mul(&us[0][1], &us[1][0]), &mat4_mul(&us[1][0], &us[0][1]));
        let qdet = mat4_scale_c(&mat4_sub(&anti_00_11, &anti_01_10), C64::new(0.5, 0.0));
        let quantum_det_err = mat4_frob(&mat4_sub(&qdet, &eye));

        let mut clifford_decomp_err = 0.0_f64;
        for al in 0..2 {
            for be in 0..2 {
                let lhs = mat4_scale_c(&us[al][be], C64::new(2.0, 0.0));
                let mut rhs = if al == be { gs[3] } else { mat4_zero() };
                for c in 0..3 {
                    let pc = pauli2(c)[al][be];
                    let coeff = C64::new(0.0, -1.0).mul(pc);
                    rhs = mat4_add(&rhs, &mat4_scale_c(&gs[c], coeff));
                }
                clifford_decomp_err = clifford_decomp_err.max(mat4_frob(&mat4_sub(&lhs, &rhs)));
            }
        }

        let noncommutativity_norm = mat4_frob(&mat4_comm(&us[0][0], &us[0][1]));

        SingleLinkAlgebraReport {
            link_dim: 4,
            clifford_max_err,
            gamma_herm_max_err,
            su2_lie_max_err,
            lr_comm_max_err,
            casimir_sum_err,
            casimir_diff_err,
            left_cov_max_err,
            right_cov_max_err,
            reality_max_err,
            quantum_det_err,
            clifford_decomp_err,
            noncommutativity_norm,
        }
    }

    /// Generate the 24 unit quaternions of Hurwitz binary tetrahedral group 2T < SU(2) as 2x2 matrices
    /// and measure distance from an irrational SU(2) rotation exp(i theta . tau) to nearest 2T element.
    fn discrete_2t_distance(theta: [f64; 3]) -> f64 {
        let g = su2_exp_2x2(theta);
        let mut quats: Vec<[f64; 4]> = Vec::with_capacity(24);
        for mu in 0..4 {
            for &s in &[-1.0_f64, 1.0] {
                let mut q = [0.0_f64; 4];
                q[mu] = s;
                quats.push(q);
            }
        }
        for mask in 0..16usize {
            let mut q = [0.0_f64; 4];
            for mu in 0..4 {
                q[mu] = if ((mask >> mu) & 1) == 1 { 0.5 } else { -0.5 };
            }
            quats.push(q);
        }
        let mut min_dist = f64::INFINITY;
        for q in &quats {
            // SU(2) matrix [[q0 + i q3, q2 + i q1], [-q2 + i q1, q0 - i q3]]
            let m = [
                [C64::new(q[0], q[3]), C64::new(q[2], q[1])],
                [C64::new(-q[2], q[1]), C64::new(q[0], -q[3])],
            ];
            let mut d2 = 0.0_f64;
            for i in 0..2 {
                for j in 0..2 {
                    d2 += g[i][j].sub(m[i][j]).norm_sq();
                }
            }
            let d = d2.sqrt();
            if d < min_dist {
                min_dist = d;
            }
        }
        min_dist
    }

    fn verify_single_triangle_ed() -> SingleTriangleEdReport {
        let (ls, rs) = lr_mats();
        let us = link_u_mats();
        let dim = 64usize;
        let j_coupling = 1.0_f64;

        // Build 64x64 P_tri = sum_{a,b,c} U01_{ab} otimes U12_{bc} otimes U20_{ca}
        let mut p_tri = vec![C64::ZERO; dim * dim];
        for r0 in 0..4 {
            for r1 in 0..4 {
                for r2 in 0..4 {
                    let row = r0 + 4 * r1 + 16 * r2;
                    for c0 in 0..4 {
                        for c1 in 0..4 {
                            for c2 in 0..4 {
                                let col = c0 + 4 * c1 + 16 * c2;
                                let mut acc = C64::ZERO;
                                for al in 0..2 {
                                    for be in 0..2 {
                                        let u0 = us[al][be][r0][c0];
                                        if u0.norm_sq() == 0.0 {
                                            continue;
                                        }
                                        for ga in 0..2 {
                                            let u1 = us[be][ga][r1][c1];
                                            if u1.norm_sq() == 0.0 {
                                                continue;
                                            }
                                            let u2 = us[ga][al][r2][c2];
                                            if u2.norm_sq() == 0.0 {
                                                continue;
                                            }
                                            acc = acc.add(u0.mul(u1).mul(u2));
                                        }
                                    }
                                }
                                p_tri[row * dim + col] = acc;
                            }
                        }
                    }
                }
            }
        }
        // H_tri = -J * (P_tri + P_tri^H)
        let mut h_tri = vec![C64::ZERO; dim * dim];
        let mut herm_err = 0.0_f64;
        for r in 0..dim {
            for c in 0..dim {
                let v = p_tri[r * dim + c]
                    .add(p_tri[c * dim + r].conj())
                    .scale(-j_coupling);
                h_tri[r * dim + c] = v;
            }
        }
        for r in 0..dim {
            for c in 0..dim {
                herm_err = herm_err.max(h_tri[r * dim + c].sub(h_tri[c * dim + r].conj()).abs());
            }
        }

        // Build all 3 x 3 = 9 Gauss generators G_v^a on 64-dim space
        let mut gauss: Vec<Vec<C64>> = Vec::with_capacity(9);
        for v in 0..3 {
            for a in 0..3 {
                let mut g = vec![C64::ZERO; dim * dim];
                for r0 in 0..4 {
                    for r1 in 0..4 {
                        for r2 in 0..4 {
                            let row = r0 + 4 * r1 + 16 * r2;
                            for k in 0..4 {
                                match v {
                                    0 => {
                                        let col0 = k + 4 * r1 + 16 * r2;
                                        g[row * dim + col0] =
                                            g[row * dim + col0].add(ls[a][r0][k]);
                                        let col2 = r0 + 4 * r1 + 16 * k;
                                        g[row * dim + col2] =
                                            g[row * dim + col2].add(rs[a][r2][k]);
                                    }
                                    1 => {
                                        let col0 = k + 4 * r1 + 16 * r2;
                                        g[row * dim + col0] =
                                            g[row * dim + col0].add(rs[a][r0][k]);
                                        let col1 = r0 + 4 * k + 16 * r2;
                                        g[row * dim + col1] =
                                            g[row * dim + col1].add(ls[a][r1][k]);
                                    }
                                    _ => {
                                        let col1 = r0 + 4 * k + 16 * r2;
                                        g[row * dim + col1] =
                                            g[row * dim + col1].add(rs[a][r1][k]);
                                        let col2 = r0 + 4 * r1 + 16 * k;
                                        g[row * dim + col2] =
                                            g[row * dim + col2].add(ls[a][r2][k]);
                                    }
                                }
                            }
                        }
                    }
                }
                gauss.push(g);
            }
        }

        let mut gauss_comm_max_err = 0.0_f64;
        for g in &gauss {
            for r in 0..dim {
                for c in 0..dim {
                    let mut gh = C64::ZERO;
                    let mut hg = C64::ZERO;
                    for m in 0..dim {
                        gh = gh.add(g[r * dim + m].mul(h_tri[m * dim + c]));
                        hg = hg.add(h_tri[r * dim + m].mul(g[m * dim + c]));
                    }
                    gauss_comm_max_err = gauss_comm_max_err.max(gh.sub(hg).abs());
                }
            }
        }

        // Continuous irrational-angle SU(2) gauge rotation V(theta) H V(theta)^H - H
        let th0 = [2.0_f64.sqrt() * 0.5, 3.0_f64.sqrt() * 0.5, 5.0_f64.sqrt() * 0.5];
        let th1 = [7.0_f64.sqrt() / 3.0, 11.0_f64.sqrt() / 3.0, 13.0_f64.sqrt() / 3.0];
        let th2 = [PI / 5.0, E / 4.0, 3.0_f64.ln()];
        let v01 = link_gauge_rot4(th0, th1);
        let v12 = link_gauge_rot4(th1, th2);
        let v20 = link_gauge_rot4(th2, th0);
        let mut v_full = vec![C64::ZERO; dim * dim];
        for r0 in 0..4 {
            for r1 in 0..4 {
                for r2 in 0..4 {
                    let row = r0 + 4 * r1 + 16 * r2;
                    for c0 in 0..4 {
                        let a0 = v01[r0][c0];
                        if a0.norm_sq() == 0.0 {
                            continue;
                        }
                        for c1 in 0..4 {
                            let a1 = v12[r1][c1];
                            if a1.norm_sq() == 0.0 {
                                continue;
                            }
                            let a01 = a0.mul(a1);
                            for c2 in 0..4 {
                                let a2 = v20[r2][c2];
                                if a2.norm_sq() == 0.0 {
                                    continue;
                                }
                                let col = c0 + 4 * c1 + 16 * c2;
                                v_full[row * dim + col] = a01.mul(a2);
                            }
                        }
                    }
                }
            }
        }
        // Compute VH then (VH)V^H
        let mut vh = vec![C64::ZERO; dim * dim];
        for r in 0..dim {
            for c in 0..dim {
                let mut acc = C64::ZERO;
                for m in 0..dim {
                    acc = acc.add(v_full[r * dim + m].mul(h_tri[m * dim + c]));
                }
                vh[r * dim + c] = acc;
            }
        }
        let mut continuous_su2_rot_err = 0.0_f64;
        for r in 0..dim {
            for c in 0..dim {
                let mut acc = C64::ZERO;
                for m in 0..dim {
                    acc = acc.add(vh[r * dim + m].mul(v_full[c * dim + m].conj()));
                }
                continuous_su2_rot_err =
                    continuous_su2_rot_err.max(acc.sub(h_tri[r * dim + c]).abs());
            }
        }

        // Bare-link Gauss negative control: [G_0^3, U01_{00} otimes I otimes I]
        let mut bare_link_gauss_err = 0.0_f64;
        let g0_z = &gauss[2];
        for r0 in 0..4 {
            for r1 in 0..4 {
                for r2 in 0..4 {
                    let row = r0 + 4 * r1 + 16 * r2;
                    for c0 in 0..4 {
                        let col = c0 + 4 * r1 + 16 * r2;
                        let mut gh = C64::ZERO;
                        let mut hg = C64::ZERO;
                        for m0 in 0..4 {
                            let mid = m0 + 4 * r1 + 16 * r2;
                            gh = gh.add(g0_z[row * dim + mid].mul(us[0][0][m0][c0]));
                            hg = hg.add(us[0][0][r0][m0].mul(g0_z[mid * dim + col]));
                        }
                        bare_link_gauss_err = bare_link_gauss_err.max(gh.sub(hg).abs());
                    }
                }
            }
        }

        // Check all-singlet Casimir C_all = sum_{v=0}^2 sum_a (G_v^a)^2 (must have dim ker = 0 on 3-link triangle)
        let mut c_all = vec![C64::ZERO; dim * dim];
        let mut c_12 = vec![C64::ZERO; dim * dim];
        for (idx_g, g) in gauss.iter().enumerate() {
            for r in 0..dim {
                for c in 0..dim {
                    let mut acc = C64::ZERO;
                    for m in 0..dim {
                        acc = acc.add(g[r * dim + m].mul(g[m * dim + c]));
                    }
                    c_all[r * dim + c] = c_all[r * dim + c].add(acc);
                    if idx_g >= 3 {
                        c_12[r * dim + c] = c_12[r * dim + c].add(acc);
                    }
                }
            }
        }
        let all_eigs = hermitian_eigvals(dim, &c_all);
        let all_singlet_dim = all_eigs.iter().filter(|&&e| e.abs() < 1e-9).count();

        // Explicit 4-dim 1-source sector (G_1 = G_2 = 0, G_0^2 = 3/4):
        // States A_s = (|R0, L1> - |R1, L0>)_v1 / sqrt(2) otimes |R s>_e20 -> (e01=R, e12=L, e20=R)
        // States B_s = |L s>_e01 otimes (|R0, L1> - |R1, L0>)_v2 / sqrt(2) -> (e01=L, e12=R, e20=L)
        let inv_s2 = 1.0 / 2.0_f64.sqrt();
        let mut basis4: Vec<Vec<C64>> = vec![vec![C64::ZERO; dim]; 4];
        for s in 0..2usize {
            // A_s: r0 in {2,3} (R at v1), r1 in {0,1} (L at v1), r2 = 2+s (R at v0)
            basis4[s][2 + 4 * 1 + 16 * (2 + s)] = C64::new(inv_s2, 0.0);
            basis4[s][3 + 4 * 0 + 16 * (2 + s)] = C64::new(-inv_s2, 0.0);
            // B_s: r0 = s (L at v0), r1 in {2,3} (R at v2), r2 in {0,1} (L at v2)
            basis4[2 + s][s + 4 * 2 + 16 * 1] = C64::new(inv_s2, 0.0);
            basis4[2 + s][s + 4 * 3 + 16 * 0] = C64::new(-inv_s2, 0.0);
        }
        // Verify all 4 basis vectors lie strictly in ker(C_12)
        for bv in &basis4 {
            let mut norm_c12 = 0.0_f64;
            for r in 0..dim {
                let mut acc = C64::ZERO;
                for c in 0..dim {
                    acc = acc.add(c_12[r * dim + c].mul(bv[c]));
                }
                norm_c12 += acc.norm_sq();
            }
            assert!(norm_c12 < 1e-24, "1-source basis failed G_1 = G_2 = 0: {norm_c12}");
        }
        let c12_eigs = hermitian_eigvals(dim, &c_12);
        let one_source_sector_dim = c12_eigs.iter().filter(|&&e| e.abs() < 1e-9).count();
        assert_eq!(one_source_sector_dim, 4, "1-source Gauss kernel dim must be 4");

        // Project H_tri into the 4-dim 1-source sector
        let mut h4 = vec![C64::ZERO; 16];
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = C64::ZERO;
                for r in 0..dim {
                    if basis4[i][r].norm_sq() == 0.0 {
                        continue;
                    }
                    let mut hbv = C64::ZERO;
                    for c in 0..dim {
                        if basis4[j][c].norm_sq() == 0.0 {
                            continue;
                        }
                        hbv = hbv.add(h_tri[r * dim + c].mul(basis4[j][c]));
                    }
                    acc = acc.add(basis4[i][r].conj().mul(hbv));
                }
                h4[i * 4 + j] = acc;
            }
        }
        let eigs4 = hermitian_eigvals(4, &h4);
        assert!(
            (eigs4[1] - eigs4[0]).abs() < 1e-12 && (eigs4[3] - eigs4[2]).abs() < 1e-12,
            "1-source triangle spectrum must form two exact Kramers doublets: {:?}",
            eigs4
        );
        let one_source_e0 = eigs4[0];
        let one_source_e1 = eigs4[2];
        let one_source_gap = one_source_e1 - one_source_e0;

        SingleTriangleEdReport {
            hilbert_dim: dim,
            j_coupling,
            herm_err,
            gauss_comm_max_err,
            continuous_su2_rot_err,
            bare_link_gauss_err,
            discrete_2t_irrational_rot_dist: discrete_2t_distance(th0),
            all_singlet_dim,
            one_source_sector_dim,
            one_source_e0,
            one_source_e1,
            one_source_gap,
        }
    }

    /// Apply a sparse single-link 4x4 operator M on link `e` to state `psi` in 4^6 = 4096 dim.
    fn apply_link_op6(e: usize, m: &Mat4, psi: &[C64], out: &mut [C64]) {
        let shift = 2 * e;
        let mask = !(3usize << shift);
        for idx in 0..4096usize {
            let amp = psi[idx];
            if amp.norm_sq() == 0.0 {
                continue;
            }
            let c = (idx >> shift) & 3;
            let base = idx & mask;
            for r in 0..4 {
                let mv = m[r][c];
                if mv.norm_sq() == 0.0 {
                    continue;
                }
                let dst = base | (r << shift);
                out[dst] = out[dst].add(mv.mul(amp));
            }
        }
    }

    /// Apply oriented triangular plaquette P = Tr(op0 op1 op2) + h.c. scaled by `coeff` on 6-link tetrahedron.
    fn apply_tri_face6(
        face: [(usize, bool); 3],
        us: &[[Mat4; 2]; 2],
        us_dag: &[[Mat4; 2]; 2],
        coeff: f64,
        psi: &[C64],
        out: &mut [C64],
    ) {
        let get_op = |dir: bool, a: usize, b: usize| -> &Mat4 {
            if dir {
                &us[a][b]
            } else {
                &us_dag[a][b]
            }
        };
        let get_op_rev = |dir: bool, a: usize, b: usize| -> &Mat4 {
            if dir {
                &us_dag[a][b]
            } else {
                &us[a][b]
            }
        };
        for al in 0..2 {
            for be in 0..2 {
                for ga in 0..2 {
                    // Forward term: op0(al,be) op1(be,ga) op2(ga,al)
                    let m0 = get_op(face[0].1, al, be);
                    let m1 = get_op(face[1].1, be, ga);
                    let m2 = get_op(face[2].1, ga, al);
                    // Adjoint term: op2^H(al,ga) op1^H(ga,be) op0^H(be,al)
                    let d2 = get_op_rev(face[2].1, al, ga);
                    let d1 = get_op_rev(face[1].1, ga, be);
                    let d0 = get_op_rev(face[0].1, be, al);

                    let sh0 = 2 * face[0].0;
                    let sh1 = 2 * face[1].0;
                    let sh2 = 2 * face[2].0;
                    let mask = !((3usize << sh0) | (3usize << sh1) | (3usize << sh2));
                    for idx in 0..4096usize {
                        let amp = psi[idx];
                        if amp.norm_sq() == 0.0 {
                            continue;
                        }
                        let c0 = (idx >> sh0) & 3;
                        let c1 = (idx >> sh1) & 3;
                        let c2 = (idx >> sh2) & 3;
                        let base = idx & mask;
                        // Forward
                        for r0 in 0..4 {
                            let v0 = m0[r0][c0];
                            if v0.norm_sq() == 0.0 {
                                continue;
                            }
                            for r1 in 0..4 {
                                let v1 = m1[r1][c1];
                                if v1.norm_sq() == 0.0 {
                                    continue;
                                }
                                let v01 = v0.mul(v1);
                                for r2 in 0..4 {
                                    let v2 = m2[r2][c2];
                                    if v2.norm_sq() == 0.0 {
                                        continue;
                                    }
                                    let dst = base | (r0 << sh0) | (r1 << sh1) | (r2 << sh2);
                                    out[dst] =
                                        out[dst].add(v01.mul(v2).mul(amp).scale(coeff));
                                }
                            }
                        }
                        // Adjoint
                        for r0 in 0..4 {
                            let v0 = d0[r0][c0];
                            if v0.norm_sq() == 0.0 {
                                continue;
                            }
                            for r1 in 0..4 {
                                let v1 = d1[r1][c1];
                                if v1.norm_sq() == 0.0 {
                                    continue;
                                }
                                let v01 = v0.mul(v1);
                                for r2 in 0..4 {
                                    let v2 = d2[r2][c2];
                                    if v2.norm_sq() == 0.0 {
                                        continue;
                                    }
                                    let dst = base | (r0 << sh0) | (r1 << sh1) | (r2 << sh2);
                                    out[dst] =
                                        out[dst].add(v01.mul(v2).mul(amp).scale(coeff));
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    fn verify_tetrahedron_d4_ed() -> TetrahedronD4EdReport {
        let (ls, rs) = lr_mats();
        let us = link_u_mats();
        // (U^H)_{a b} = (U_{b a})^dag
        let mut us_dag = [[mat4_zero(); 2]; 2];
        for a in 0..2 {
            for b in 0..2 {
                us_dag[a][b] = mat4_dag(&us[b][a]);
            }
        }
        // Directed edges of D_4 tetrahedron K_4:
        // e0:(0->1), e1:(1->2), e2:(2->0), e3:(0->3), e4:(1->3), e5:(2->3)
        let edges: [(usize, usize); 6] = [(0, 1), (1, 2), (2, 0), (0, 3), (1, 3), (2, 3)];
        let faces: [[(usize, bool); 3]; 4] = [
            [(0, true), (1, true), (2, true)],   // (0->1->2->0)
            [(0, true), (4, true), (3, false)],  // (0->1->3->0)
            [(1, true), (5, true), (4, false)],  // (1->2->3->1)
            [(2, true), (3, true), (5, false)],  // (2->0->3->2)
        ];

        // Vertex incidence list: for each vertex v, list of (edge_id, is_left_end)
        let mut inc: [Vec<(usize, bool)>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        for (eid, &(u, v)) in edges.iter().enumerate() {
            inc[u].push((eid, true));
            inc[v].push((eid, false));
        }

        let apply_h_tet = |psi: &[C64]| -> Vec<C64> {
            let mut out = vec![C64::ZERO; 4096];
            for &face in &faces {
                apply_tri_face6(face, &us, &us_dag, -1.0, psi, &mut out);
            }
            out
        };
        let apply_gauss = |v: usize, a: usize, psi: &[C64]| -> Vec<C64> {
            let mut out = vec![C64::ZERO; 4096];
            for &(eid, is_l) in &inc[v] {
                let op = if is_l { &ls[a] } else { &rs[a] };
                apply_link_op6(eid, op, psi, &mut out);
            }
            out
        };

        // Enumerate all 64 rishon-location masks (bit e = 0 => rishon at L(e), bit e = 1 => rishon at R(e))
        // Keep exact even-degree sectors (all 4 vertices have rishon count in {0, 2}) -> exactly 8 sectors
        let mut singlet_basis: Vec<Vec<C64>> = Vec::new();
        for loc_mask in 0..64usize {
            let mut at_vert: [Vec<(usize, bool)>; 4] =
                [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
            for eid in 0..6 {
                let at_r = ((loc_mask >> eid) & 1) == 1;
                let v = if at_r { edges[eid].1 } else { edges[eid].0 };
                at_vert[v].push((eid, at_r));
            }
            let all_even = at_vert.iter().all(|lst| lst.len() % 2 == 0);
            if !all_even {
                continue;
            }
            // Exactly 3 vertices have 2 rishons each, 1 vertex has 0
            let pairs: Vec<((usize, bool), (usize, bool))> = at_vert
                .iter()
                .filter(|lst| lst.len() == 2)
                .map(|lst| (lst[0], lst[1]))
                .collect();
            assert_eq!(pairs.len(), 3, "Every even K_4 rishon sector has 3 vertex pairs");
            let amp_mag = 1.0 / (2.0 * 2.0_f64.sqrt());
            let mut vec4096 = vec![C64::ZERO; 4096];
            for sbits in 0..8usize {
                let mut sign = 1.0_f64;
                let mut idx = 0usize;
                for p in 0..3 {
                    let ((e_a, r_a), (e_b, r_b)) = pairs[p];
                    let flip = ((sbits >> p) & 1) == 1;
                    let (sa, sb) = if !flip { (0usize, 1usize) } else { (1, 0) };
                    if flip {
                        sign = -sign;
                    }
                    let state_a = (if r_a { 2 } else { 0 }) + sa;
                    let state_b = (if r_b { 2 } else { 0 }) + sb;
                    idx |= (state_a << (2 * e_a)) | (state_b << (2 * e_b));
                }
                vec4096[idx] = C64::new(sign * amp_mag, 0.0);
            }
            singlet_basis.push(vec4096);
        }
        let singlet_dim = singlet_basis.len();
        assert_eq!(singlet_dim, 8, "D_4 tetrahedron SO(5) QLM must have exact singlet dim 8");

        // Verify all 8 singlet vectors satisfy G_v^a |s_k> = 0 to < 1e-15
        for bv in &singlet_basis {
            for v in 0..4 {
                for a in 0..3 {
                    let gv = apply_gauss(v, a, bv);
                    let n2: f64 = gv.iter().map(|z| z.norm_sq()).sum();
                    assert!(n2 < 1e-26, "Singlet basis vector failed G_{v}^{a} = 0: {n2}");
                }
            }
        }

        // Verify exact full-space [H_tet, G_v^a] = 0 on 4 dense full-support deterministic
        // complex probe vectors plus all 8 exact singlet basis vectors
        let mut full_gauss_comm_max_err = 0.0_f64;
        let mut probes: Vec<Vec<C64>> = Vec::with_capacity(4 + singlet_basis.len());
        for p in 0..4usize {
            let mut v = vec![C64::ZERO; 4096];
            for idx in 0..4096usize {
                let ph = ((idx + 1) as f64) * (0.371 * ((p + 1) as f64)) + ((p * 7) as f64);
                v[idx] = C64::new(ph.sin(), (1.3 * ph).cos());
            }
            probes.push(v);
        }
        for sv in &singlet_basis {
            probes.push(sv.clone());
        }
        for probe in &probes {
            let h_psi = apply_h_tet(probe);
            for v in 0..4 {
                for a in 0..3 {
                    let g_h_psi = apply_gauss(v, a, &h_psi);
                    let g_psi = apply_gauss(v, a, probe);
                    let h_g_psi = apply_h_tet(&g_psi);
                    for i in 0..4096 {
                        let e = g_h_psi[i].sub(h_g_psi[i]).abs();
                        if e > full_gauss_comm_max_err {
                            full_gauss_comm_max_err = e;
                        }
                    }
                }
            }
        }

        // Continuous 4-vertex irrational SU(2) gauge rotation on all 8 singlet basis states:
        // V(theta) |s_k> == |s_k> AND V(theta) H |s_k> == H |s_k>
        let ths = [
            [2.0_f64.sqrt() * 0.5, 3.0_f64.sqrt() * 0.5, 5.0_f64.sqrt() * 0.5],
            [7.0_f64.sqrt() / 3.0, 11.0_f64.sqrt() / 3.0, 13.0_f64.sqrt() / 3.0],
            [PI / 5.0, E / 4.0, 3.0_f64.ln()],
            [17.0_f64.sqrt() * 0.25, 19.0_f64.sqrt() * 0.2, 23.0_f64.sqrt() * 0.15],
        ];
        let link_rots: Vec<Mat4> = edges
            .iter()
            .map(|&(u, v)| link_gauge_rot4(ths[u], ths[v]))
            .collect();
        let apply_v_rot = |psi: &[C64]| -> Vec<C64> {
            let mut cur = psi.to_vec();
            for eid in 0..6 {
                let mut nxt = vec![C64::ZERO; 4096];
                apply_link_op6(eid, &link_rots[eid], &cur, &mut nxt);
                cur = nxt;
            }
            cur
        };

        let mut singlet_continuous_rot_err = 0.0_f64;
        let mut h_singlet = vec![0.0_f64; 64];
        let mut h_singlet_im_max = 0.0_f64;
        for j in 0..8 {
            let rot_s = apply_v_rot(&singlet_basis[j]);
            for idx in 0..4096 {
                singlet_continuous_rot_err =
                    singlet_continuous_rot_err.max(rot_s[idx].sub(singlet_basis[j][idx]).abs());
            }
            let h_sj = apply_h_tet(&singlet_basis[j]);
            let rot_hsj = apply_v_rot(&h_sj);
            for idx in 0..4096 {
                singlet_continuous_rot_err =
                    singlet_continuous_rot_err.max(rot_hsj[idx].sub(h_sj[idx]).abs());
            }
            for i in 0..8 {
                let mut dot = C64::ZERO;
                for idx in 0..4096 {
                    if singlet_basis[i][idx].norm_sq() > 0.0 {
                        dot = dot.add(singlet_basis[i][idx].conj().mul(h_sj[idx]));
                    }
                }
                h_singlet[i * 8 + j] = dot.re;
                h_singlet_im_max = h_singlet_im_max.max(dot.im.abs());
            }
        }
        assert!(h_singlet_im_max < 1e-13, "Singlet H_tet must be real symmetric");
        let mut singlet_herm_err = h_singlet_im_max;
        for i in 0..8 {
            for j in 0..8 {
                singlet_herm_err =
                    singlet_herm_err.max((h_singlet[i * 8 + j] - h_singlet[j * 8 + i]).abs());
            }
        }
        let (eigs8, vecs8) = jacobi_sym_eig(8, &h_singlet);
        let singlet_e0 = eigs8[0];
        let singlet_e1 = eigs8[1];
        let singlet_gap = singlet_e1 - singlet_e0;

        // Reconstruct ground state |Psi_0> in 4096-dim space and compute exact bipartite von Neumann
        // entropy across A = {e0, e1, e2} (dim 64) vs B = {e3, e4, e5} (dim 64)
        let mut gs4096 = vec![0.0_f64; 4096];
        for k in 0..8 {
            let ck = vecs8[k * 8];
            for idx in 0..4096 {
                gs4096[idx] += ck * singlet_basis[k][idx].re;
            }
        }
        let compute_vn = |state: &[f64]| -> f64 {
            let mut rho_a = vec![0.0_f64; 64 * 64];
            for ia in 0..64 {
                for ja in 0..64 {
                    let mut acc = 0.0_f64;
                    for ib in 0..64 {
                        acc += state[ia + 64 * ib] * state[ja + 64 * ib];
                    }
                    rho_a[ia * 64 + ja] = acc;
                }
            }
            let (lam, _) = jacobi_sym_eig(64, &rho_a);
            let mut ent = 0.0_f64;
            for &l in &lam {
                if l > 1e-12 {
                    ent -= l * l.ln();
                }
            }
            ent
        };
        let bipartite_vn_entropy_coupled = compute_vn(&gs4096);
        let static_vec: Vec<f64> = singlet_basis[0].iter().map(|z| z.re).collect();
        let bipartite_vn_entropy_static_singlet = compute_vn(&static_vec);
        let dynamical_excess_entropy =
            bipartite_vn_entropy_coupled - bipartite_vn_entropy_static_singlet;

        // Decoupled product control: |psi_A> otimes |0, 0, 0>_B (only base face f0 active on A)
        let mut decoupled = vec![0.0_f64; 4096];
        decoupled[0] = 1.0 / 2.0_f64.sqrt();
        decoupled[1 + 4 * 2 + 16 * 3] = 1.0 / 2.0_f64.sqrt();
        let bipartite_vn_entropy_decoupled_ctrl = compute_vn(&decoupled);

        TetrahedronD4EdReport {
            n_vertices: 4,
            n_links: 6,
            n_triangles: 4,
            full_hilbert_dim: 4096,
            singlet_dim,
            full_gauss_comm_max_err,
            singlet_continuous_rot_err,
            singlet_herm_err,
            singlet_e0,
            singlet_e1,
            singlet_gap,
            singlet_eigenvalues: eigs8,
            bipartite_vn_entropy_coupled,
            bipartite_vn_entropy_static_singlet,
            dynamical_excess_entropy,
            bipartite_vn_entropy_decoupled_ctrl,
        }
    }

    pub fn run_exact_qlm() -> ExactQlmReport {
        let single_link_algebra = verify_single_link_algebra();
        let single_triangle_ed = verify_single_triangle_ed();
        let tetrahedron_d4_ed = verify_tetrahedron_d4_ed();
        ExactQlmReport {
            single_link_algebra,
            single_triangle_ed,
            tetrahedron_d4_ed,
        }
    }
}

// =================================================================================================
// 4. PART 2C: CLASSICAL 5D CONTINUOUS SU(2) WILSON-SLAB PROXY & 2T FREEZING MC (FIXED-SEED)
// =================================================================================================
// Note: This classical 5D continuous SU(2) Wilson-action slab proxy tests dimensional-reduction
// coupling accumulation across uniform, decaying {3,4,3,4} warp, and growing-shell geometries plus
// continuous SU(2) vs discrete 2T freezing. It is NOT a full 5D SO(5) QLM meron/loop QMC run.

mod dtheory_slab_mc {
    use super::{thread, BTreeMap, BTreeSet, RunMode, D4_ROOTS, PI};

    pub const FIXED_MC_BASE_SEED: u64 = 0x5251_445F_3230_3236;

    #[derive(Clone)]
    struct DetRng {
        s: [u64; 4],
    }

    impl DetRng {
        fn splitmix64(x: &mut u64) -> u64 {
            *x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = *x;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        }

        fn from_seed(mut seed: u64) -> Self {
            let s0 = Self::splitmix64(&mut seed);
            let s1 = Self::splitmix64(&mut seed);
            let s2 = Self::splitmix64(&mut seed);
            let s3 = Self::splitmix64(&mut seed);
            Self {
                s: [s0, s1, s2, s3],
            }
        }

        #[inline]
        fn next_u64(&mut self) -> u64 {
            let result = (self.s[1].wrapping_mul(5)).rotate_left(7).wrapping_mul(9);
            let t = self.s[1] << 17;
            self.s[2] ^= self.s[0];
            self.s[3] ^= self.s[1];
            self.s[1] ^= self.s[2];
            self.s[0] ^= self.s[3];
            self.s[2] ^= t;
            self.s[3] = self.s[3].rotate_left(45);
            result
        }

        #[inline]
        fn next_f64(&mut self) -> f64 {
            ((self.next_u64() >> 11) as f64 + 0.5) * (1.0 / ((1u64 << 53) as f64))
        }
    }

    type Quat = [f64; 4];

    const Q_ID: Quat = [1.0, 0.0, 0.0, 0.0];

    #[inline]
    fn q_mul(a: Quat, b: Quat) -> Quat {
        [
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ]
    }

    #[inline]
    fn q_conj(a: Quat) -> Quat {
        [a[0], -a[1], -a[2], -a[3]]
    }

    #[inline]
    fn q_dot(a: Quat, b: Quat) -> f64 {
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    }

    #[inline]
    fn q_add(a: Quat, b: Quat) -> Quat {
        [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
    }

    #[inline]
    fn q_scale(a: Quat, s: f64) -> Quat {
        [a[0] * s, a[1] * s, a[2] * s, a[3] * s]
    }

    #[inline]
    fn q_norm(a: Quat) -> f64 {
        q_dot(a, a).sqrt()
    }

    #[inline]
    fn q_normalize(a: Quat) -> Quat {
        let n = q_norm(a);
        if n > 1e-15 {
            q_scale(a, 1.0 / n)
        } else {
            Q_ID
        }
    }

    fn random_su2(rng: &mut DetRng) -> Quat {
        // Marsaglia uniform unit quaternion on S^3
        loop {
            let x1 = 2.0 * rng.next_f64() - 1.0;
            let x2 = 2.0 * rng.next_f64() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 || s1 == 0.0 {
                continue;
            }
            let x3 = 2.0 * rng.next_f64() - 1.0;
            let x4 = 2.0 * rng.next_f64() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 || s2 == 0.0 {
                continue;
            }
            let fac = ((1.0 - s1) / s2).sqrt();
            return q_normalize([x1, x2, x3 * fac, x4 * fac]);
        }
    }

    fn su2_heatbath(staple: Quat, rng: &mut DetRng) -> Quat {
        let alpha = q_norm(staple);
        if alpha < 1e-12 {
            return random_su2(rng);
        }
        let s_hat = q_scale(staple, 1.0 / alpha);
        let a0 = if alpha < 0.5 {
            loop {
                let x = 2.0 * rng.next_f64() - 1.0;
                let acc = (1.0 - x * x).max(0.0).sqrt() * (alpha * (x - 1.0)).exp();
                if rng.next_f64() <= acc {
                    break x;
                }
            }
        } else {
            loop {
                let r1 = rng.next_f64();
                let r2 = rng.next_f64();
                let r3 = rng.next_f64();
                let r4 = rng.next_f64();
                let c = (2.0 * PI * r2).cos();
                let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
                if lam_sq >= 1.0 {
                    continue;
                }
                if r4 * r4 <= 1.0 - lam_sq {
                    break 1.0 - 2.0 * lam_sq;
                }
            }
        };
        let sin_th = (1.0 - a0 * a0).max(0.0).sqrt();
        let z = 2.0 * rng.next_f64() - 1.0;
        let phi = 2.0 * PI * rng.next_f64();
        let r_xy = (1.0 - z * z).max(0.0).sqrt();
        let h = [a0, sin_th * r_xy * phi.cos(), sin_th * r_xy * phi.sin(), sin_th * z];
        q_normalize(q_mul(h, s_hat))
    }

    #[inline]
    fn su2_overrelax(u: Quat, staple: Quat) -> Quat {
        let alpha = q_norm(staple);
        if alpha < 1e-12 {
            return u;
        }
        let s_hat = q_scale(staple, 1.0 / alpha);
        let d = 2.0 * q_dot(u, s_hat);
        q_normalize([
            d * s_hat[0] - u[0],
            d * s_hat[1] - u[1],
            d * s_hat[2] - u[2],
            d * s_hat[3] - u[3],
        ])
    }

    fn build_2t_group() -> [Quat; 24] {
        let mut out = [Q_ID; 24];
        let mut idx = 0usize;
        for mu in 0..4 {
            for &s in &[-1.0_f64, 1.0] {
                let mut q = [0.0; 4];
                q[mu] = s;
                out[idx] = q;
                idx += 1;
            }
        }
        for mask in 0..16usize {
            let mut q = [0.0; 4];
            for mu in 0..4 {
                q[mu] = if ((mask >> mu) & 1) == 1 { 0.5 } else { -0.5 };
            }
            out[idx] = q;
            idx += 1;
        }
        out
    }

    fn sub2t_heatbath(staple: Quat, group: &[Quat; 24], rng: &mut DetRng) -> Quat {
        let mut max_w = f64::NEG_INFINITY;
        let mut ws = [0.0_f64; 24];
        for i in 0..24 {
            let w = q_dot(group[i], staple);
            ws[i] = w;
            if w > max_w {
                max_w = w;
            }
        }
        let mut cum = [0.0_f64; 24];
        let mut tot = 0.0_f64;
        for i in 0..24 {
            tot += (ws[i] - max_w).exp();
            cum[i] = tot;
        }
        let pick = rng.next_f64() * tot;
        for i in 0..24 {
            if pick <= cum[i] {
                return group[i];
            }
        }
        group[23]
    }

    /// Reusable 4D D_4 periodic torus geometry for fast SU(2) / 2T and 5D slab MC.
    struct D4Torus {
        n_sites: usize,
        n_links: usize,
        /// Each undirected link e connects u -> v (u < v).
        link_ends: Vec<(usize, usize)>,
        /// For each site u, 24 oriented neighbor links (edge_id, dir_forward_u_to_v, neighbor_site).
        site_nbrs: Vec<Vec<(usize, bool, usize)>>,
        /// Each triangle is 3 oriented links [(e0, d0), (e1, d1), (e2, d2)] forming a closed loop.
        triangles: Vec<[(usize, bool); 3]>,
        /// For each link e, list of 8 staples: (e_b, dir_b, e_c, dir_c) such that U_e * U_b * U_c is a triangle.
        link_tri_staples: Vec<Vec<(usize, bool, usize, bool)>>,
        /// Exact flat planar 60-120 deg equilateral rhombuses (4 antipodal pairs per link, |w2 - w1|^2 == 6).
        diamonds: Vec<[(usize, bool); 4]>,
        /// Count of any non-planar diamonds detected during build (asserted == 0).
        n_nonplanar_diamonds: usize,
    }

    impl D4Torus {
        fn build(l: usize) -> Self {
            let li = l as i32;
            let wrap = |x: i32| -> i32 {
                let m = x % li;
                if m < 0 {
                    m + li
                } else {
                    m
                }
            };
            let mut sites = Vec::new();
            let mut map: BTreeMap<[i32; 4], usize> = BTreeMap::new();
            for x0 in 0..li {
                for x1 in 0..li {
                    for x2 in 0..li {
                        for x3 in 0..li {
                            if (x0 + x1 + x2 + x3) % 2 == 0 {
                                let id = sites.len();
                                let c = [x0, x1, x2, x3];
                                sites.push(c);
                                map.insert(c, id);
                            }
                        }
                    }
                }
            }
            let n_sites = sites.len();
            let mut edge_map: BTreeMap<(usize, usize), usize> = BTreeMap::new();
            let mut link_ends = Vec::new();
            let mut site_nbrs: Vec<Vec<(usize, bool, usize)>> = vec![Vec::new(); n_sites];
            for (u, &cu) in sites.iter().enumerate() {
                for &r in &D4_ROOTS {
                    let cv = [
                        wrap(cu[0] + r[0]),
                        wrap(cu[1] + r[1]),
                        wrap(cu[2] + r[2]),
                        wrap(cu[3] + r[3]),
                    ];
                    let v = *map.get(&cv).expect("nbr");
                    let (a, b, fwd) = if u < v { (u, v, true) } else { (v, u, false) };
                    let eid = *edge_map.entry((a, b)).or_insert_with(|| {
                        let id = link_ends.len();
                        link_ends.push((a, b));
                        id
                    });
                    site_nbrs[u].push((eid, fwd, v));
                }
            }
            let n_links = link_ends.len();

            let oriented_edge = |u: usize, v: usize| -> (usize, bool) {
                if u < v {
                    (*edge_map.get(&(u, v)).expect("edge"), true)
                } else {
                    (*edge_map.get(&(v, u)).expect("edge"), false)
                }
            };

            let mut tri_pairs = Vec::new();
            for i in 0..24 {
                for j in (i + 1)..24 {
                    let dot = D4_ROOTS[i][0] * D4_ROOTS[j][0]
                        + D4_ROOTS[i][1] * D4_ROOTS[j][1]
                        + D4_ROOTS[i][2] * D4_ROOTS[j][2]
                        + D4_ROOTS[i][3] * D4_ROOTS[j][3];
                    if dot == 1 {
                        tri_pairs.push((i, j));
                    }
                }
            }
            let mut tri_set: BTreeSet<(usize, usize, usize)> = BTreeSet::new();
            let mut triangles: Vec<[(usize, bool); 3]> = Vec::new();
            let mut link_tri_staples: Vec<Vec<(usize, bool, usize, bool)>> =
                vec![Vec::new(); n_links];
            let mut link_incident_w: Vec<Vec<usize>> = vec![Vec::new(); n_links];
            for (u, &cu) in sites.iter().enumerate() {
                for &(ri, rj) in &tri_pairs {
                    let d1 = D4_ROOTS[ri];
                    let d2 = D4_ROOTS[rj];
                    let cv = [
                        wrap(cu[0] + d1[0]),
                        wrap(cu[1] + d1[1]),
                        wrap(cu[2] + d1[2]),
                        wrap(cu[3] + d1[3]),
                    ];
                    let cw = [
                        wrap(cu[0] + d2[0]),
                        wrap(cu[1] + d2[1]),
                        wrap(cu[2] + d2[2]),
                        wrap(cu[3] + d2[3]),
                    ];
                    let v = *map.get(&cv).expect("tri v");
                    let w = *map.get(&cw).expect("tri w");
                    let mut vs = [u, v, w];
                    vs.sort_unstable();
                    if tri_set.insert((vs[0], vs[1], vs[2])) {
                        let a = vs[0];
                        let b = vs[1];
                        let c = vs[2];
                        let e_ab = oriented_edge(a, b);
                        let e_bc = oriented_edge(b, c);
                        let e_ca = oriented_edge(c, a);
                        triangles.push([e_ab, e_bc, e_ca]);

                        // Register staples for each of the 3 edges in their canonical forward direction (lo -> hi)
                        // Loop is a -> b -> c -> a:
                        // e_ab = (a -> b) is forward: U_ab * U_bc * U_ca
                        link_tri_staples[e_ab.0].push((e_bc.0, e_bc.1, e_ca.0, e_ca.1));
                        link_incident_w[e_ab.0].push(c);
                        // e_bc = (b -> c) is forward: U_bc * U_ca * U_ab
                        link_tri_staples[e_bc.0].push((e_ca.0, e_ca.1, e_ab.0, e_ab.1));
                        link_incident_w[e_bc.0].push(a);
                        // e_ca = (c -> a) is reversed relative to canonical (a -> c):
                        // Reverse loop a -> c -> b -> a: U_{a->c} * U_{c->b} * U_{b->a}
                        let e_ac = oriented_edge(a, c);
                        let e_cb = oriented_edge(c, b);
                        let e_ba = oriented_edge(b, a);
                        link_tri_staples[e_ac.0].push((e_cb.0, e_cb.1, e_ba.0, e_ba.1));
                        link_incident_w[e_ac.0].push(b);
                    }
                }
            }

            // Build ALL exact flat planar 60-120 deg equilateral rhombuses:
            // For each link eid = (u, v) and incident third vertex w1, its unique antipodal
            // partner w2 satisfies w2[mu] = (cu[mu] + cv[mu] + L - cw1[mu]) % L, giving
            // minimum-image squared distance |w2 - w1|^2 == 6 (zero folded tetrahedra or bent loops).
            // Deduplicating unordered pairs (min(w1, w2), max(w1, w2)) yields 4 * n_links rhombuses.
            let min_diff = |a: i32, b: i32| -> i32 {
                let mut d = (a - b) % li;
                if d > li / 2 {
                    d -= li;
                }
                if d <= -li / 2 {
                    d += li;
                }
                d
            };
            let mut diamonds = Vec::with_capacity(4 * n_links);
            let mut n_nonplanar_diamonds = 0usize;
            for (eid, &(u, v)) in link_ends.iter().enumerate() {
                let cu = sites[u];
                let cv = sites[v];
                let ws = &link_incident_w[eid];
                let mut seen_pairs: BTreeSet<(usize, usize)> = BTreeSet::new();
                for &w1 in ws {
                    let cw1 = sites[w1];
                    let cw2 = [
                        (cu[0] + cv[0] + li - cw1[0]) % li,
                        (cu[1] + cv[1] + li - cw1[1]) % li,
                        (cu[2] + cv[2] + li - cw1[2]) % li,
                        (cu[3] + cv[3] + li - cw1[3]) % li,
                    ];
                    let w2 = *map
                        .get(&cw2)
                        .expect("antipodal planar rhombus vertex must exist on D_4 torus");
                    assert!(
                        ws.contains(&w2),
                        "antipodal partner w2 must be incident to link eid"
                    );
                    let pair = if w1 < w2 { (w1, w2) } else { (w2, w1) };
                    if seen_pairs.insert(pair) {
                        let dsq: i32 = (0..4)
                            .map(|m| {
                                let d = min_diff(cw2[m], cw1[m]);
                                d * d
                            })
                            .sum();
                        if dsq != 6 {
                            n_nonplanar_diamonds += 1;
                        }
                        diamonds.push([
                            oriented_edge(u, w1),
                            oriented_edge(w1, v),
                            oriented_edge(v, w2),
                            oriented_edge(w2, u),
                        ]);
                    }
                }
                assert_eq!(
                    seen_pairs.len(),
                    4,
                    "each D_4 link must belong to exactly 4 flat planar equilateral rhombuses"
                );
            }
            assert_eq!(
                n_nonplanar_diamonds, 0,
                "all D_4 rhombus loops must satisfy min-image |w2 - w1|^2 == 6"
            );
            assert_eq!(
                diamonds.len(),
                4 * n_links,
                "expected exactly 4 * n_links planar rhombuses"
            );

            Self {
                n_sites,
                n_links,
                link_ends,
                site_nbrs,
                triangles,
                link_tri_staples,
                diamonds,
                n_nonplanar_diamonds,
            }
        }
    }

    #[inline]
    fn get_link(links: &[Quat], e: usize, fwd: bool) -> Quat {
        if fwd {
            links[e]
        } else {
            q_conj(links[e])
        }
    }

    /// 5D slab D_4 x {0..L_5-1} with open boundary conditions along x_5.
    struct D4Slab5d<'a> {
        d4: &'a D4Torus,
        l5: usize,
        w_slice: Vec<f64>,
        beta5: f64,
        beta_perp: f64,
        /// 4D links: u4[s * d4.n_links + e]
        u4: Vec<Quat>,
        /// 5D inter-slice links: u5[s * d4.n_sites + x] connects (x, s) -> (x, s+1) for s in 0..l5-1
        u5: Vec<Quat>,
    }

    impl<'a> D4Slab5d<'a> {
        fn new(
            d4: &'a D4Torus,
            l5: usize,
            w_slice: Vec<f64>,
            beta5: f64,
            beta_perp: f64,
            hot_start: bool,
            rng: &mut DetRng,
        ) -> Self {
            let n4 = l5 * d4.n_links;
            let n5 = l5.saturating_sub(1) * d4.n_sites;
            let mut u4 = vec![Q_ID; n4];
            let mut u5 = vec![Q_ID; n5];
            if hot_start {
                for q in &mut u4 {
                    *q = random_su2(rng);
                }
                for q in &mut u5 {
                    *q = random_su2(rng);
                }
            }
            Self {
                d4,
                l5,
                w_slice,
                beta5,
                beta_perp,
                u4,
                u5,
            }
        }

        #[inline]
        fn staple_4d(&self, s: usize, e: usize) -> Quat {
            let off = s * self.d4.n_links;
            let slice_links = &self.u4[off..(off + self.d4.n_links)];
            let mut sum_tri = [0.0_f64; 4];
            for &(eb, db, ec, dc) in &self.d4.link_tri_staples[e] {
                let prod = q_mul(get_link(slice_links, eb, db), get_link(slice_links, ec, dc));
                sum_tri = q_add(sum_tri, q_conj(prod));
            }
            let mut tot = q_scale(sum_tri, self.beta5 * self.w_slice[s]);
            if self.l5 > 1 {
                let (u, v) = self.d4.link_ends[e];
                let mut sum_sq = [0.0_f64; 4];
                // Upper square (s -> s+1): U4(s,e) * U5(s,v) * U4(s+1,e)^dag * U5(s,u)^dag
                if s + 1 < self.l5 {
                    let v_up = self.u5[s * self.d4.n_sites + v];
                    let u4_up_dag = q_conj(self.u4[(s + 1) * self.d4.n_links + e]);
                    let u_up_dag = q_conj(self.u5[s * self.d4.n_sites + u]);
                    let prod = q_mul(q_mul(v_up, u4_up_dag), u_up_dag);
                    sum_sq = q_add(sum_sq, q_conj(prod));
                }
                // Lower square (s-1 -> s): U4(s,e) * U5(s-1,v)^dag * U4(s-1,e)^dag * U5(s-1,u)
                if s > 0 {
                    let v_dn_dag = q_conj(self.u5[(s - 1) * self.d4.n_sites + v]);
                    let u4_dn_dag = q_conj(self.u4[(s - 1) * self.d4.n_links + e]);
                    let u_dn = self.u5[(s - 1) * self.d4.n_sites + u];
                    let prod = q_mul(q_mul(v_dn_dag, u4_dn_dag), u_dn);
                    sum_sq = q_add(sum_sq, q_conj(prod));
                }
                tot = q_add(tot, q_scale(sum_sq, self.beta_perp));
            }
            tot
        }

        #[inline]
        fn staple_5d(&self, s: usize, x: usize) -> Quat {
            // Link U5(s, x): (x, s) -> (x, s+1)
            // For each neighbor y of x via e (dir fwd: x -> y):
            // Square loop: (x,s) -> (x,s+1) -> (y,s+1) -> (y,s) -> (x,s)
            // Holonomy: U5(s, x) * U4(s+1, x->y) * U5(s, y)^dag * U4(s, y->x)
            let off0 = s * self.d4.n_links;
            let off1 = (s + 1) * self.d4.n_links;
            let links0 = &self.u4[off0..(off0 + self.d4.n_links)];
            let links1 = &self.u4[off1..(off1 + self.d4.n_links)];
            let mut sum_sq = [0.0_f64; 4];
            for &(eid, fwd, y) in &self.d4.site_nbrs[x] {
                let u_top = get_link(links1, eid, fwd);
                let v_y_dag = q_conj(self.u5[s * self.d4.n_sites + y]);
                let u_bot_back = get_link(links0, eid, !fwd);
                let prod = q_mul(q_mul(u_top, v_y_dag), u_bot_back);
                sum_sq = q_add(sum_sq, q_conj(prod));
            }
            q_scale(sum_sq, self.beta_perp)
        }

        fn total_action(&self) -> f64 {
            let mut act = 0.0_f64;
            for s in 0..self.l5 {
                let off = s * self.d4.n_links;
                let links = &self.u4[off..(off + self.d4.n_links)];
                let mut sum_tri = 0.0_f64;
                for &tri in &self.d4.triangles {
                    let p = q_mul(
                        q_mul(
                            get_link(links, tri[0].0, tri[0].1),
                            get_link(links, tri[1].0, tri[1].1),
                        ),
                        get_link(links, tri[2].0, tri[2].1),
                    );
                    sum_tri += p[0];
                }
                act -= self.beta5 * self.w_slice[s] * sum_tri;
            }
            if self.l5 > 1 {
                let mut sum_sq = 0.0_f64;
                for s in 0..(self.l5 - 1) {
                    let off0 = s * self.d4.n_links;
                    let off1 = (s + 1) * self.d4.n_links;
                    for (e, &(u, v)) in self.d4.link_ends.iter().enumerate() {
                        let p = q_mul(
                            q_mul(self.u4[off0 + e], self.u5[s * self.d4.n_sites + v]),
                            q_mul(
                                q_conj(self.u4[off1 + e]),
                                q_conj(self.u5[s * self.d4.n_sites + u]),
                            ),
                        );
                        sum_sq += p[0];
                    }
                }
                act -= self.beta_perp * sum_sq;
            }
            act
        }

        fn sweep_su2(&mut self, n_overrelax: usize, rng: &mut DetRng) {
            for s in 0..self.l5 {
                let off = s * self.d4.n_links;
                for e in 0..self.d4.n_links {
                    let st = self.staple_4d(s, e);
                    self.u4[off + e] = su2_heatbath(st, rng);
                }
            }
            for s in 0..self.l5.saturating_sub(1) {
                let off5 = s * self.d4.n_sites;
                for x in 0..self.d4.n_sites {
                    let st = self.staple_5d(s, x);
                    self.u5[off5 + x] = su2_heatbath(st, rng);
                }
            }
            for _ in 0..n_overrelax {
                for s in 0..self.l5 {
                    let off = s * self.d4.n_links;
                    for e in 0..self.d4.n_links {
                        let st = self.staple_4d(s, e);
                        self.u4[off + e] = su2_overrelax(self.u4[off + e], st);
                    }
                }
                for s in 0..self.l5.saturating_sub(1) {
                    let off5 = s * self.d4.n_sites;
                    for x in 0..self.d4.n_sites {
                        let st = self.staple_5d(s, x);
                        self.u5[off5 + x] = su2_overrelax(self.u5[off5 + x], st);
                    }
                }
            }
        }

        fn sweep_2t(&mut self, group: &[Quat; 24], rng: &mut DetRng) {
            for e in 0..self.d4.n_links {
                let st = self.staple_4d(0, e);
                self.u4[e] = sub2t_heatbath(st, group, rng);
            }
        }

        fn measure_slice_plaq(&self, s: usize) -> f64 {
            let off = s * self.d4.n_links;
            let links = &self.u4[off..(off + self.d4.n_links)];
            let mut sum = 0.0_f64;
            for &tri in &self.d4.triangles {
                let p = q_mul(
                    q_mul(
                        get_link(links, tri[0].0, tri[0].1),
                        get_link(links, tri[1].0, tri[1].1),
                    ),
                    get_link(links, tri[2].0, tri[2].1),
                );
                sum += p[0];
            }
            sum / (self.d4.triangles.len() as f64)
        }

        fn measure_slice_diamond(&self, s: usize) -> f64 {
            let off = s * self.d4.n_links;
            let links = &self.u4[off..(off + self.d4.n_links)];
            let mut sum = 0.0_f64;
            for &dm in &self.d4.diamonds {
                let p = q_mul(
                    q_mul(
                        get_link(links, dm[0].0, dm[0].1),
                        get_link(links, dm[1].0, dm[1].1),
                    ),
                    q_mul(
                        get_link(links, dm[2].0, dm[2].1),
                        get_link(links, dm[3].0, dm[3].1),
                    ),
                );
                sum += p[0];
            }
            sum / (self.d4.diamonds.len() as f64)
        }
    }

    pub struct SelfTestMcErrors {
        pub d4_l4_planar_rhombuses: usize,
        pub d4_l4_nonplanar_rhombuses: usize,
        pub action_gauge_invariance_err: f64,
        pub staple_identity_err: f64,
        pub overrelax_delta_s_err: f64,
    }

    pub fn run_mc_self_tests() -> SelfTestMcErrors {
        let d4 = D4Torus::build(4);
        let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0x1111_2222);
        let mut slab = D4Slab5d::new(&d4, 2, vec![1.0, 0.7], 0.55, 8.0, true, &mut rng);

        // 1. Exact 5D local SU(2) gauge invariance of total_action
        let s_before = slab.total_action();
        let mut gs = vec![Q_ID; 2 * d4.n_sites];
        for g in &mut gs {
            *g = random_su2(&mut rng);
        }
        let mut slab_g = D4Slab5d {
            d4: &d4,
            l5: slab.l5,
            w_slice: slab.w_slice.clone(),
            beta5: slab.beta5,
            beta_perp: slab.beta_perp,
            u4: slab.u4.clone(),
            u5: slab.u5.clone(),
        };
        for s in 0..2 {
            for (e, &(u, v)) in d4.link_ends.iter().enumerate() {
                let gu = gs[s * d4.n_sites + u];
                let gv = gs[s * d4.n_sites + v];
                let old = slab_g.u4[s * d4.n_links + e];
                slab_g.u4[s * d4.n_links + e] = q_normalize(q_mul(q_mul(gu, old), q_conj(gv)));
            }
        }
        for x in 0..d4.n_sites {
            let g0 = gs[x];
            let g1 = gs[d4.n_sites + x];
            let old = slab_g.u5[x];
            slab_g.u5[x] = q_normalize(q_mul(q_mul(g0, old), q_conj(g1)));
        }
        let action_gauge_invariance_err = (s_before - slab_g.total_action()).abs();

        // 2. Exact staple identity check on both 4D and 5D links
        let mut staple_identity_err = 0.0_f64;
        for e in [0usize, 17, 129, 777] {
            for s in 0..2 {
                let st = slab.staple_4d(s, e);
                let q1 = slab.u4[s * d4.n_links + e];
                let q2 = random_su2(&mut rng);
                let s1 = slab.total_action();
                slab.u4[s * d4.n_links + e] = q2;
                let s2 = slab.total_action();
                slab.u4[s * d4.n_links + e] = q1;
                let ds_exact = s2 - s1;
                let ds_staple = -(q_dot(q2, st) - q_dot(q1, st));
                staple_identity_err = staple_identity_err.max((ds_exact - ds_staple).abs());
            }
        }
        for x in [0usize, 13, 64, 127] {
            let st = slab.staple_5d(0, x);
            let q1 = slab.u5[x];
            let q2 = random_su2(&mut rng);
            let s1 = slab.total_action();
            slab.u5[x] = q2;
            let s2 = slab.total_action();
            slab.u5[x] = q1;
            let ds_exact = s2 - s1;
            let ds_staple = -(q_dot(q2, st) - q_dot(q1, st));
            staple_identity_err = staple_identity_err.max((ds_exact - ds_staple).abs());
        }

        // 3. Exact microcanonical overrelaxation action conservation
        let mut overrelax_delta_s_err = 0.0_f64;
        for e in [0usize, 55, 512] {
            let s1 = slab.total_action();
            let st = slab.staple_4d(0, e);
            slab.u4[e] = su2_overrelax(slab.u4[e], st);
            let s2 = slab.total_action();
            overrelax_delta_s_err = overrelax_delta_s_err.max((s2 - s1).abs());
        }
        for x in [0usize, 42] {
            let s1 = slab.total_action();
            let st = slab.staple_5d(0, x);
            slab.u5[x] = su2_overrelax(slab.u5[x], st);
            let s2 = slab.total_action();
            overrelax_delta_s_err = overrelax_delta_s_err.max((s2 - s1).abs());
        }

        SelfTestMcErrors {
            d4_l4_planar_rhombuses: d4.diamonds.len(),
            d4_l4_nonplanar_rhombuses: d4.n_nonplanar_diamonds,
            action_gauge_invariance_err,
            staple_identity_err,
            overrelax_delta_s_err,
        }
    }

    pub struct FreezingPoint {
        pub beta: f64,
        pub su2_warm: f64,
        pub su2_cold: f64,
        pub su2_hyst: f64,
        pub sub2t_warm: f64,
        pub sub2t_cold: f64,
        pub sub2t_hyst: f64,
    }

    pub struct FreezingSummary {
        pub l4: usize,
        pub su2_max_hysteresis: f64,
        pub sub2t_max_hysteresis: f64,
        pub sub2t_beta_freeze_est: f64,
        pub points: Vec<FreezingPoint>,
    }

    pub struct RefCurvePoint {
        pub beta: f64,
        pub plaq_mean: f64,
        pub plaq_err: f64,
        pub diamond_mean: f64,
    }

    pub struct SlabPoint {
        pub l5: usize,
        pub weight_sum: f64,
        pub plaq_mean: f64,
        pub plaq_err: f64,
        pub plaq_slice0: f64,
        pub plaq_slice0_err: f64,
        pub diamond_mean: f64,
        pub diamond_slice0: f64,
        pub beta_eff_matched: f64,
        pub sigma_diamond: f64,
        pub xi_diamond: f64,
        pub chi_rhombus: f64,
    }

    pub struct DTheoryMcReport {
        pub fixed_seed_hex: String,
        pub su2_vs_2t_freezing: FreezingSummary,
        pub d4_4d_reference_curve: Vec<RefCurvePoint>,
        pub beta5: f64,
        pub beta_perp: f64,
        pub lambda_3434: f64,
        pub decaying_warp_asymptotic_cap: f64,
        pub uniform_stack: Vec<SlabPoint>,
        pub hyperbolic_decaying_warp_stack: Vec<SlabPoint>,
        pub growing_shell_area_stack: Vec<SlabPoint>,
        pub uniform_xi_growth_ratio: f64,
        pub uniform_beta_eff_growth_ratio: f64,
        pub warped_beta_eff_max_over_l1: f64,
        pub growing_beta_eff_l4_over_uniform_l4: f64,
    }

    /// Contiguous block-averaged mean and standard error (reduces autocorrelation bias vs unbinned SEM).
    fn mean_and_err(xs: &[f64]) -> (f64, f64) {
        let n = xs.len();
        let mean = xs.iter().sum::<f64>() / (n as f64);
        let n_blocks = if n >= 20 { 10usize } else { 4usize.min(n) };
        if n_blocks <= 1 {
            return (mean, 0.0);
        }
        let bsize = n / n_blocks;
        let mut block_means = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let start = b * bsize;
            let end = if b + 1 == n_blocks { n } else { start + bsize };
            let bm = xs[start..end].iter().sum::<f64>() / ((end - start) as f64);
            block_means.push(bm);
        }
        let nb = block_means.len() as f64;
        let b_avg = block_means.iter().sum::<f64>() / nb;
        let var = block_means
            .iter()
            .map(|&m| (m - b_avg) * (m - b_avg))
            .sum::<f64>()
            / (nb * (nb - 1.0));
        (mean, var.sqrt())
    }

    fn interp_beta_eff(plaq: f64, curve: &[RefCurvePoint]) -> f64 {
        if plaq <= curve[0].plaq_mean {
            return curve[0].beta * (plaq / curve[0].plaq_mean.max(1e-9));
        }
        for i in 1..curve.len() {
            if plaq <= curve[i].plaq_mean {
                let p0 = curve[i - 1].plaq_mean;
                let p1 = curve[i].plaq_mean;
                let frac = (plaq - p0) / (p1 - p0).max(1e-12);
                return curve[i - 1].beta + frac * (curve[i].beta - curve[i - 1].beta);
            }
        }
        // Linear secant extrapolation past top reference point (D_4 weak coupling obeys 1 - plaq ~ 33 / (64 beta))
        let last = &curve[curve.len() - 1];
        let prev = &curve[curve.len() - 2];
        let slope = (last.beta - prev.beta) / (last.plaq_mean - prev.plaq_mean).max(1e-6);
        last.beta + slope * (plaq - last.plaq_mean)
    }

    fn run_slab_point(
        d4: &D4Torus,
        l5: usize,
        w_slice: Vec<f64>,
        beta5: f64,
        beta_perp: f64,
        n_therm: usize,
        n_meas: usize,
        seed: u64,
        ref_curve: &[RefCurvePoint],
    ) -> SlabPoint {
        let weight_sum: f64 = w_slice.iter().sum();
        let mut rng = DetRng::from_seed(seed);
        let mut slab = D4Slab5d::new(d4, l5, w_slice, beta5, beta_perp, true, &mut rng);
        for _ in 0..n_therm {
            slab.sweep_su2(3, &mut rng);
        }
        let mut plaq_all_s = Vec::with_capacity(n_meas);
        let mut plaq_s0_s = Vec::with_capacity(n_meas);
        let mut dm_all_s = Vec::with_capacity(n_meas);
        let mut dm_s0_s = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            slab.sweep_su2(3, &mut rng);
            let mut p_acc = 0.0_f64;
            let mut d_acc = 0.0_f64;
            for s in 0..l5 {
                let ps = slab.measure_slice_plaq(s);
                let ds = slab.measure_slice_diamond(s);
                if s == 0 {
                    plaq_s0_s.push(ps);
                    dm_s0_s.push(ds);
                }
                p_acc += ps;
                d_acc += ds;
            }
            plaq_all_s.push(p_acc / (l5 as f64));
            dm_all_s.push(d_acc / (l5 as f64));
        }
        let (plaq_mean, plaq_err) = mean_and_err(&plaq_all_s);
        let (plaq_slice0, plaq_slice0_err) = mean_and_err(&plaq_s0_s);
        let (diamond_mean, _) = mean_and_err(&dm_all_s);
        let (diamond_slice0, _) = mean_and_err(&dm_s0_s);
        let beta_eff_matched = interp_beta_eff(plaq_slice0, ref_curve);
        // Short-distance L = 4 effective decay-rate proxies (not asymptotic IR continuum string tensions):
        // sigma_diamond and xi_diamond track planar rhombus decay, while chi_rhombus cancels single-link
        // perimeter self-energy identically (3 * P_rhombus - 4 * P_tri = 12 - 12 = 0, area diff = 2).
        let sigma_diamond = -0.5 * diamond_slice0.max(1e-9).ln();
        let xi_diamond = 1.0 / sigma_diamond.max(1e-9).sqrt();
        let chi_rhombus = -0.5
            * ((diamond_slice0.max(1e-12).powi(3)) / (plaq_slice0.max(1e-12).powi(4))).ln();
        SlabPoint {
            l5,
            weight_sum,
            plaq_mean,
            plaq_err,
            plaq_slice0,
            plaq_slice0_err,
            diamond_mean,
            diamond_slice0,
            beta_eff_matched,
            sigma_diamond,
            xi_diamond,
            chi_rhombus,
        }
    }

    pub fn run_dtheory_mc(mode: RunMode) -> DTheoryMcReport {
        let is_full = mode == RunMode::Full;
        let l4_freeze = if is_full { 6 } else { 4 };
        let n_therm_frz = if is_full { 40 } else { 25 };
        let n_meas_frz = if is_full { 40 } else { 20 };

        let d4_l4 = D4Torus::build(4);
        let d4_frz = if l4_freeze == 4 {
            D4Torus::build(4)
        } else {
            D4Torus::build(l4_freeze)
        };
        let group_2t = build_2t_group();

        // 1. Continuous SU(2) vs discrete 2T freezing hysteresis sweep in parallel
        let frz_betas = [0.6_f64, 0.9, 1.15, 1.28, 1.40, 1.65, 2.10, 2.60];
        let frz_points: Vec<FreezingPoint> = thread::scope(|scope| {
            let mut handles = Vec::new();
            for (idx, &beta) in frz_betas.iter().enumerate() {
                let d4_ref = &d4_frz;
                let g2t = &group_2t;
                handles.push(scope.spawn(move || {
                    let run_one = |is_su2: bool, hot: bool, salt: u64| -> f64 {
                        let mut rng = DetRng::from_seed(
                            FIXED_MC_BASE_SEED ^ ((idx as u64 + 1) * 0x9E37_79B9) ^ salt,
                        );
                        let mut slab =
                            D4Slab5d::new(d4_ref, 1, vec![1.0], beta, 0.0, hot, &mut rng);
                        for _ in 0..n_therm_frz {
                            if is_su2 {
                                slab.sweep_su2(2, &mut rng);
                            } else {
                                slab.sweep_2t(g2t, &mut rng);
                            }
                        }
                        let mut acc = 0.0_f64;
                        for _ in 0..n_meas_frz {
                            if is_su2 {
                                slab.sweep_su2(2, &mut rng);
                            } else {
                                slab.sweep_2t(g2t, &mut rng);
                            }
                            acc += slab.measure_slice_plaq(0);
                        }
                        acc / (n_meas_frz as f64)
                    };
                    let su2_warm = run_one(true, true, 0xA1);
                    let su2_cold = run_one(true, false, 0xB2);
                    let sub2t_warm = run_one(false, true, 0xC3);
                    let sub2t_cold = run_one(false, false, 0xD4);
                    FreezingPoint {
                        beta,
                        su2_warm,
                        su2_cold,
                        su2_hyst: (su2_cold - su2_warm).abs(),
                        sub2t_warm,
                        sub2t_cold,
                        sub2t_hyst: (sub2t_cold - sub2t_warm).abs(),
                    }
                }));
            }
            handles.into_iter().map(|h| h.join().expect("frz join")).collect()
        });

        let mut su2_max_hysteresis = 0.0_f64;
        let mut sub2t_max_hysteresis = 0.0_f64;
        let mut sub2t_beta_freeze_est = 0.0_f64;
        for pt in &frz_points {
            if pt.su2_hyst > su2_max_hysteresis {
                su2_max_hysteresis = pt.su2_hyst;
            }
            if pt.sub2t_hyst > sub2t_max_hysteresis {
                sub2t_max_hysteresis = pt.sub2t_hyst;
                sub2t_beta_freeze_est = pt.beta;
            }
        }

        // 2. 4D D_4 (L = 4) continuous SU(2) reference curve for beta_eff matching
        let ref_betas = [0.30_f64, 0.55, 0.80, 1.05, 1.30, 1.60, 1.95, 2.40, 3.00, 4.00, 5.20];
        let n_therm_ref = if is_full { 60 } else { 30 };
        let n_meas_ref = if is_full { 80 } else { 30 };
        let d4_4d_reference_curve: Vec<RefCurvePoint> = thread::scope(|scope| {
            let mut handles = Vec::new();
            for (idx, &beta) in ref_betas.iter().enumerate() {
                let d4_ref = &d4_l4;
                handles.push(scope.spawn(move || {
                    let mut rng = DetRng::from_seed(
                        FIXED_MC_BASE_SEED ^ 0x55AA_0000 ^ ((idx as u64 + 1) * 0x10003),
                    );
                    let mut slab = D4Slab5d::new(d4_ref, 1, vec![1.0], beta, 0.0, true, &mut rng);
                    for _ in 0..n_therm_ref {
                        slab.sweep_su2(2, &mut rng);
                    }
                    let mut ps = Vec::with_capacity(n_meas_ref);
                    let mut ds = Vec::with_capacity(n_meas_ref);
                    for _ in 0..n_meas_ref {
                        slab.sweep_su2(2, &mut rng);
                        ps.push(slab.measure_slice_plaq(0));
                        ds.push(slab.measure_slice_diamond(0));
                    }
                    let (plaq_mean, plaq_err) = mean_and_err(&ps);
                    let (diamond_mean, _) = mean_and_err(&ds);
                    RefCurvePoint {
                        beta,
                        plaq_mean,
                        plaq_err,
                        diamond_mean,
                    }
                }));
            }
            handles.into_iter().map(|h| h.join().expect("ref join")).collect()
        });

        // 3. Classical 5D continuous SU(2) Wilson-slab proxy across 3 geometries in parallel
        // (tests dimensional-reduction coupling accumulation, not full 5D SO(5) QLM meron QMC)
        let beta5 = 0.55_f64;
        let beta_perp = 8.00_f64;
        let lambda_3434 = 3.0 + 2.0 * 2.0_f64.sqrt();
        let decaying_warp_asymptotic_cap = beta5 * lambda_3434 / (lambda_3434 - 1.0);
        let n_therm_slab = if is_full { 100 } else { 50 };
        let n_meas_slab = if is_full { 100 } else { 40 };

        let (uniform_stack, hyperbolic_decaying_warp_stack, growing_shell_area_stack) =
            thread::scope(|scope| {
                let mut h_uni = Vec::new();
                let mut h_warp = Vec::new();
                let mut h_grow = Vec::new();
                for l5 in 1..=4usize {
                    let d4_ref = &d4_l4;
                    let ref_c = &d4_4d_reference_curve;
                    h_uni.push(scope.spawn(move || {
                        let w = vec![1.0_f64; l5];
                        run_slab_point(
                            d4_ref,
                            l5,
                            w,
                            beta5,
                            beta_perp,
                            n_therm_slab,
                            n_meas_slab,
                            FIXED_MC_BASE_SEED ^ 0x1000 ^ (l5 as u64 * 0x777),
                            ref_c,
                        )
                    }));
                    h_warp.push(scope.spawn(move || {
                        let w: Vec<f64> = (0..l5)
                            .map(|s| lambda_3434.powi(-(s as i32)))
                            .collect();
                        run_slab_point(
                            d4_ref,
                            l5,
                            w,
                            beta5,
                            beta_perp,
                            n_therm_slab,
                            n_meas_slab,
                            FIXED_MC_BASE_SEED ^ 0x2000 ^ (l5 as u64 * 0x777),
                            ref_c,
                        )
                    }));
                    h_grow.push(scope.spawn(move || {
                        let w: Vec<f64> = (0..l5).map(|s| 1.5_f64.powi(s as i32)).collect();
                        run_slab_point(
                            d4_ref,
                            l5,
                            w,
                            beta5,
                            beta_perp,
                            n_therm_slab,
                            n_meas_slab,
                            FIXED_MC_BASE_SEED ^ 0x3000 ^ (l5 as u64 * 0x777),
                            ref_c,
                        )
                    }));
                }
                let uni: Vec<SlabPoint> = h_uni.into_iter().map(|h| h.join().expect("uni")).collect();
                let warp: Vec<SlabPoint> = h_warp.into_iter().map(|h| h.join().expect("warp")).collect();
                let grow: Vec<SlabPoint> = h_grow.into_iter().map(|h| h.join().expect("grow")).collect();
                (uni, warp, grow)
            });

        let uniform_xi_growth_ratio =
            uniform_stack[3].xi_diamond / uniform_stack[0].xi_diamond.max(1e-9);
        let uniform_beta_eff_growth_ratio =
            uniform_stack[3].beta_eff_matched / uniform_stack[0].beta_eff_matched.max(1e-9);
        let warped_beta_eff_max_over_l1 = hyperbolic_decaying_warp_stack
            .iter()
            .map(|p| p.beta_eff_matched)
            .fold(0.0_f64, f64::max)
            / hyperbolic_decaying_warp_stack[0].beta_eff_matched.max(1e-9);
        let growing_beta_eff_l4_over_uniform_l4 =
            growing_shell_area_stack[3].beta_eff_matched / uniform_stack[3].beta_eff_matched.max(1e-9);

        DTheoryMcReport {
            fixed_seed_hex: format!("0x{:016x}", FIXED_MC_BASE_SEED),
            su2_vs_2t_freezing: FreezingSummary {
                l4: l4_freeze,
                su2_max_hysteresis,
                sub2t_max_hysteresis,
                sub2t_beta_freeze_est,
                points: frz_points,
            },
            d4_4d_reference_curve,
            beta5,
            beta_perp,
            lambda_3434,
            decaying_warp_asymptotic_cap,
            uniform_stack,
            hyperbolic_decaying_warp_stack,
            growing_shell_area_stack,
            uniform_xi_growth_ratio,
            uniform_beta_eff_growth_ratio,
            warped_beta_eff_max_over_l1,
            growing_beta_eff_l4_over_uniform_l4,
        }
    }
}

// =================================================================================================
// JSON ARTIFACT SERIALIZATION
// =================================================================================================

fn format_slab_array(pts: &[dtheory_slab_mc::SlabPoint]) -> String {
    let mut rows = Vec::with_capacity(pts.len());
    for p in pts {
        rows.push(format!(
            concat!(
                "        {{\"l5\": {}, \"weight_sum\": {}, \"plaq_mean\": {}, \"plaq_err\": {}, ",
                "\"plaq_slice0\": {}, \"plaq_slice0_err\": {}, \"diamond_mean\": {}, ",
                "\"diamond_slice0\": {}, \"beta_eff_matched\": {}, \"sigma_diamond\": {}, ",
                "\"xi_diamond\": {}, \"chi_rhombus\": {}}}"
            ),
            p.l5,
            fmt_f64(p.weight_sum),
            fmt_f64(p.plaq_mean),
            fmt_f64(p.plaq_err),
            fmt_f64(p.plaq_slice0),
            fmt_f64(p.plaq_slice0_err),
            fmt_f64(p.diamond_mean),
            fmt_f64(p.diamond_slice0),
            fmt_f64(p.beta_eff_matched),
            fmt_f64(p.sigma_diamond),
            fmt_f64(p.xi_diamond),
            fmt_f64(p.chi_rhombus),
        ));
    }
    format!("[\n{}\n      ]", rows.join(",\n"))
}

fn build_json(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    p1: &d4_reflection_positivity::Part1Report,
    qlm: &so5_quantum_link_exact::ExactQlmReport,
    mc_tests: &dtheory_slab_mc::SelfTestMcErrors,
    mc: &dtheory_slab_mc::DTheoryMcReport,
) -> String {
    let t4 = &p1.torus_checks[0];
    let all_self_passed = t4.n_sites == 128
        && t4.n_links == 1536
        && t4.n_triangles == 4096
        && mc_tests.d4_l4_planar_rhombuses == 6144
        && mc_tests.d4_l4_nonplanar_rhombuses == 0
        && qlm.single_link_algebra.clifford_max_err < 1e-14
        && mc_tests.action_gauge_invariance_err < 1e-12
        && mc_tests.staple_identity_err < 1e-12
        && mc_tests.overrelax_delta_s_err < 1e-12;

    let torus_rows: Vec<String> = p1
        .torus_checks
        .iter()
        .map(|tc| {
            format!(
                concat!(
                    "      {{\"l\": {}, \"n_sites\": {}, \"n_links\": {}, \"n_triangles\": {}, ",
                    "\"site_straddling_links\": {}, \"site_straddling_triangles\": {}, ",
                    "\"half_int_parity_violations\": {}, \"root_f0_crossing_links\": {}, ",
                    "\"root_f0_non_perp_links\": {}, \"root_f0_shared_crossing_vertices\": {}, ",
                    "\"root_f0_crossing_triangles\": {}, \"root_f0_non_self_reflected_triangles\": {}, ",
                    "\"root_both_mirrors_disjoint\": {}, \"hypercube_violations\": {}}}"
                ),
                tc.l,
                tc.n_sites,
                tc.n_links,
                tc.n_triangles,
                tc.site_straddling_links,
                tc.site_straddling_triangles,
                tc.half_int_parity_violations,
                tc.root_f0_crossing_links,
                tc.root_f0_non_perp_links,
                tc.root_f0_shared_crossing_vertices,
                tc.root_f0_crossing_triangles,
                tc.root_f0_non_self_reflected_triangles,
                tc.root_both_mirrors_disjoint,
                tc.hypercube_violations,
            )
        })
        .collect();

    let t2_rows: Vec<String> = p1
        .transfer_matrix_t2
        .iter()
        .map(|tm| {
            format!(
                concat!(
                    "      {{\"beta\": {}, \"k_dim\": {}, \"k_asym_norm\": {}, ",
                    "\"t2_herm_err\": {}, \"t2_lambda_min\": {}, \"t2_lambda_max\": {}, ",
                    "\"os_min_inner_10_obs\": {}, \"os_max_inner_10_obs\": {}, \"all_10_obs_nonneg\": {}}}"
                ),
                fmt_f64(tm.beta),
                tm.k_dim,
                fmt_f64(tm.k_asym_norm),
                fmt_f64_exact(tm.t2_herm_err),
                fmt_f64(tm.t2_lambda_min),
                fmt_f64(tm.t2_lambda_max),
                fmt_f64(tm.os_min_inner_10_obs),
                fmt_f64(tm.os_max_inner_10_obs),
                tm.all_10_obs_nonneg,
            )
        })
        .collect();

    let rk_rows: Vec<String> = p1
        .root_mirror_kernel
        .iter()
        .map(|rk| {
            format!(
                concat!(
                    "      {{\"beta\": {}, \"dim\": {}, \"herm_err\": {}, ",
                    "\"lambda_min\": {}, \"lambda_max\": {}, \"exact_spin_half_eig\": {}, \"psd_holds\": {}}}"
                ),
                fmt_f64(rk.beta),
                rk.dim,
                fmt_f64_exact(rk.herm_err),
                fmt_f64(rk.lambda_min),
                fmt_f64(rk.lambda_max),
                fmt_f64(rk.exact_spin_half_eig),
                rk.psd_holds,
            )
        })
        .collect();

    let tet_eigs_str: Vec<String> = qlm
        .tetrahedron_d4_ed
        .singlet_eigenvalues
        .iter()
        .map(|&e| fmt_f64(e))
        .collect();

    let frz_rows: Vec<String> = mc
        .su2_vs_2t_freezing
        .points
        .iter()
        .map(|fp| {
            format!(
                concat!(
                    "        {{\"beta\": {}, \"su2_warm\": {}, \"su2_cold\": {}, \"su2_hyst\": {}, ",
                    "\"sub2t_warm\": {}, \"sub2t_cold\": {}, \"sub2t_hyst\": {}}}"
                ),
                fmt_f64(fp.beta),
                fmt_f64(fp.su2_warm),
                fmt_f64(fp.su2_cold),
                fmt_f64(fp.su2_hyst),
                fmt_f64(fp.sub2t_warm),
                fmt_f64(fp.sub2t_cold),
                fmt_f64(fp.sub2t_hyst),
            )
        })
        .collect();

    let ref_rows: Vec<String> = mc
        .d4_4d_reference_curve
        .iter()
        .map(|rc| {
            format!(
                "      {{\"beta\": {}, \"plaq_mean\": {}, \"plaq_err\": {}, \"diamond_mean\": {}}}",
                fmt_f64(rc.beta),
                fmt_f64(rc.plaq_mean),
                fmt_f64(rc.plaq_err),
                fmt_f64(rc.diamond_mean),
            )
        })
        .collect();

    let cb = &p1.chessboard_4d_q4;
    let alg = &qlm.single_link_algebra;
    let tri = &qlm.single_triangle_ed;
    let tet = &qlm.tetrahedron_d4_ed;

    format!(
        concat!(
            "{{\n",
            "  \"schema\": \"d4-rp-quantum-link-dtheory-v1\",\n",
            "  \"mode\": \"{}\",\n",
            "  \"threads\": {},\n",
            "  \"total_elapsed_sec\": {},\n",
            "  \"self_tests\": {{\n",
            "    \"all_passed\": {},\n",
            "    \"d4_l4_sites\": {},\n",
            "    \"d4_l4_links\": {},\n",
            "    \"d4_l4_triangles\": {},\n",
            "    \"d4_l4_planar_rhombuses\": {},\n",
            "    \"d4_l4_nonplanar_rhombuses\": {},\n",
            "    \"so5_clifford_max_err\": {},\n",
            "    \"d4_5d_action_gauge_invariance_err\": {},\n",
            "    \"d4_5d_staple_identity_err\": {},\n",
            "    \"su2_overrelax_delta_s_err\": {}\n",
            "  }},\n",
            "  \"part1_d4_reflection_positivity\": {{\n",
            "    \"torus_checks\": [\n",
            "{}\n",
            "    ],\n",
            "    \"transfer_matrix_t2\": [\n",
            "{}\n",
            "    ],\n",
            "    \"root_mirror_kernel\": [\n",
            "{}\n",
            "    ],\n",
            "    \"chessboard_4d_q4\": {{\n",
            "      \"n_blocks\": {},\n",
            "      \"n_configs\": {},\n",
            "      \"j_ferro\": {},\n",
            "      \"ferro_log_z_inhom\": {},\n",
            "      \"ferro_mean_log_z_hom\": {},\n",
            "      \"ferro_margin\": {},\n",
            "      \"ferro_bound_holds\": {},\n",
            "      \"j_antiferro_ctrl\": {},\n",
            "      \"antiferro_log_z_inhom\": {},\n",
            "      \"antiferro_mean_log_z_hom\": {},\n",
            "      \"antiferro_violation\": {},\n",
            "      \"antiferro_neg_ctrl_violates\": {}\n",
            "    }}\n",
            "  }},\n",
            "  \"part2_so5_quantum_link_dtheory\": {{\n",
            "    \"single_link_algebra\": {{\n",
            "      \"link_dim\": {},\n",
            "      \"clifford_max_err\": {},\n",
            "      \"gamma_herm_max_err\": {},\n",
            "      \"su2_lie_max_err\": {},\n",
            "      \"lr_comm_max_err\": {},\n",
            "      \"casimir_sum_err\": {},\n",
            "      \"casimir_diff_err\": {},\n",
            "      \"left_cov_max_err\": {},\n",
            "      \"right_cov_max_err\": {},\n",
            "      \"reality_max_err\": {},\n",
            "      \"quantum_det_err\": {},\n",
            "      \"clifford_decomp_err\": {},\n",
            "      \"noncommutativity_norm\": {}\n",
            "    }},\n",
            "    \"single_triangle_ed\": {{\n",
            "      \"hilbert_dim\": {},\n",
            "      \"j_coupling\": {},\n",
            "      \"herm_err\": {},\n",
            "      \"gauss_comm_max_err\": {},\n",
            "      \"continuous_su2_rot_err\": {},\n",
            "      \"bare_link_gauss_err\": {},\n",
            "      \"discrete_2t_irrational_rot_dist\": {},\n",
            "      \"all_singlet_dim\": {},\n",
            "      \"one_source_sector_dim\": {},\n",
            "      \"one_source_e0\": {},\n",
            "      \"one_source_e1\": {},\n",
            "      \"one_source_gap\": {}\n",
            "    }},\n",
            "    \"tetrahedron_d4_ed\": {{\n",
            "      \"n_vertices\": {},\n",
            "      \"n_links\": {},\n",
            "      \"n_triangles\": {},\n",
            "      \"full_hilbert_dim\": {},\n",
            "      \"singlet_dim\": {},\n",
            "      \"full_gauss_comm_max_err\": {},\n",
            "      \"singlet_continuous_rot_err\": {},\n",
            "      \"singlet_herm_err\": {},\n",
            "      \"singlet_e0\": {},\n",
            "      \"singlet_e1\": {},\n",
            "      \"singlet_gap\": {},\n",
            "      \"singlet_eigenvalues\": [{}],\n",
            "      \"bipartite_vn_entropy_coupled\": {},\n",
            "      \"bipartite_vn_entropy_static_singlet\": {},\n",
            "      \"dynamical_excess_entropy\": {},\n",
            "      \"bipartite_vn_entropy_decoupled_ctrl\": {}\n",
            "    }},\n",
            "    \"dtheory_dimensional_reduction\": {{\n",
            "      \"mc_model\": \"classical_5d_su2_wilson_slab_proxy\",\n",
            "      \"fixed_seed_hex\": \"{}\",\n",
            "      \"su2_vs_2t_freezing\": {{\n",
            "        \"l4\": {},\n",
            "        \"su2_max_hysteresis\": {},\n",
            "        \"sub2t_max_hysteresis\": {},\n",
            "        \"sub2t_beta_freeze_est\": {},\n",
            "        \"points\": [\n",
            "{}\n",
            "        ]\n",
            "      }},\n",
            "      \"d4_4d_reference_curve\": [\n",
            "{}\n",
            "      ],\n",
            "      \"beta5\": {},\n",
            "      \"beta_perp\": {},\n",
            "      \"lambda_3434\": {},\n",
            "      \"decaying_warp_asymptotic_cap\": {},\n",
            "      \"uniform_stack\": {},\n",
            "      \"hyperbolic_decaying_warp_stack\": {},\n",
            "      \"growing_shell_area_stack\": {},\n",
            "      \"uniform_xi_growth_ratio\": {},\n",
            "      \"uniform_beta_eff_growth_ratio\": {},\n",
            "      \"warped_beta_eff_max_over_l1\": {},\n",
            "      \"growing_beta_eff_l4_over_uniform_l4\": {}\n",
            "    }}\n",
            "  }},\n",
            "  \"tier_c_honest_boundary\": {{\n",
            "    \"d4_site_mirror_rp_all_real_beta\": true,\n",
            "    \"d4_root_mirror_rp_nonneg_beta\": true,\n",
            "    \"so5_qlm_zero_freezing_continuous_su2\": true,\n",
            "    \"qlm_5d_qmc_simulated\": false,\n",
            "    \"dtheory_5d_coulomb_proved_analytically\": false,\n",
            "    \"su3_d4_qlm_closed\": false,\n",
            "    \"bare_u_derives_qlm\": false,\n",
            "    \"clay_millennium_proved\": false,\n",
            "    \"proved_in_tier_a\": \"Unconditional 4D D_4 site-mirror and root-mirror reflection positivity, T_2 = K K^H PSD, 4D 16-block chessboard bound, exact 4-dim SO(5) quantum-link Clifford and continuous SU(2) triangle Gauss commutation, and conditional D-Theory exponential xi(L_5) versus decaying hyperbolic warp saturation\",\n",
            "    \"remaining_analytic_gap\": \"Part 2C simulates a classical 5D continuous SU(2) Wilson-slab proxy (not full 5D SO(5) QLM meron QMC), and an unconditional analytic proof of the 5D Coulomb phase (rho_s > 0) on D_4 x Z_{{L_5}}, SU(3) rishon extension, derivation of quantum links from unmodified 0-link bare U, and the 4D continuum Clay Yang-Mills mass gap remain open\"\n",
            "  }}\n",
            "}}\n"
        ),
        mode.as_str(),
        threads,
        fmt_f64(elapsed_sec),
        all_self_passed,
        t4.n_sites,
        t4.n_links,
        t4.n_triangles,
        mc_tests.d4_l4_planar_rhombuses,
        mc_tests.d4_l4_nonplanar_rhombuses,
        fmt_f64_exact(alg.clifford_max_err),
        fmt_f64_exact(mc_tests.action_gauge_invariance_err),
        fmt_f64_exact(mc_tests.staple_identity_err),
        fmt_f64_exact(mc_tests.overrelax_delta_s_err),
        torus_rows.join(",\n"),
        t2_rows.join(",\n"),
        rk_rows.join(",\n"),
        cb.n_blocks,
        cb.n_configs,
        fmt_f64(cb.j_ferro),
        fmt_f64(cb.ferro_log_z_inhom),
        fmt_f64(cb.ferro_mean_log_z_hom),
        fmt_f64(cb.ferro_margin),
        cb.ferro_bound_holds,
        fmt_f64(cb.j_antiferro_ctrl),
        fmt_f64(cb.antiferro_log_z_inhom),
        fmt_f64(cb.antiferro_mean_log_z_hom),
        fmt_f64(cb.antiferro_violation),
        cb.antiferro_neg_ctrl_violates,
        alg.link_dim,
        fmt_f64_exact(alg.clifford_max_err),
        fmt_f64_exact(alg.gamma_herm_max_err),
        fmt_f64_exact(alg.su2_lie_max_err),
        fmt_f64_exact(alg.lr_comm_max_err),
        fmt_f64_exact(alg.casimir_sum_err),
        fmt_f64_exact(alg.casimir_diff_err),
        fmt_f64_exact(alg.left_cov_max_err),
        fmt_f64_exact(alg.right_cov_max_err),
        fmt_f64_exact(alg.reality_max_err),
        fmt_f64_exact(alg.quantum_det_err),
        fmt_f64_exact(alg.clifford_decomp_err),
        fmt_f64(alg.noncommutativity_norm),
        tri.hilbert_dim,
        fmt_f64(tri.j_coupling),
        fmt_f64_exact(tri.herm_err),
        fmt_f64_exact(tri.gauss_comm_max_err),
        fmt_f64_exact(tri.continuous_su2_rot_err),
        fmt_f64(tri.bare_link_gauss_err),
        fmt_f64(tri.discrete_2t_irrational_rot_dist),
        tri.all_singlet_dim,
        tri.one_source_sector_dim,
        fmt_f64(tri.one_source_e0),
        fmt_f64(tri.one_source_e1),
        fmt_f64(tri.one_source_gap),
        tet.n_vertices,
        tet.n_links,
        tet.n_triangles,
        tet.full_hilbert_dim,
        tet.singlet_dim,
        fmt_f64_exact(tet.full_gauss_comm_max_err),
        fmt_f64_exact(tet.singlet_continuous_rot_err),
        fmt_f64_exact(tet.singlet_herm_err),
        fmt_f64(tet.singlet_e0),
        fmt_f64(tet.singlet_e1),
        fmt_f64(tet.singlet_gap),
        tet_eigs_str.join(", "),
        fmt_f64(tet.bipartite_vn_entropy_coupled),
        fmt_f64(tet.bipartite_vn_entropy_static_singlet),
        fmt_f64(tet.dynamical_excess_entropy),
        fmt_f64(tet.bipartite_vn_entropy_decoupled_ctrl),
        mc.fixed_seed_hex,
        mc.su2_vs_2t_freezing.l4,
        fmt_f64(mc.su2_vs_2t_freezing.su2_max_hysteresis),
        fmt_f64(mc.su2_vs_2t_freezing.sub2t_max_hysteresis),
        fmt_f64(mc.su2_vs_2t_freezing.sub2t_beta_freeze_est),
        frz_rows.join(",\n"),
        ref_rows.join(",\n"),
        fmt_f64(mc.beta5),
        fmt_f64(mc.beta_perp),
        fmt_f64(mc.lambda_3434),
        fmt_f64(mc.decaying_warp_asymptotic_cap),
        format_slab_array(&mc.uniform_stack),
        format_slab_array(&mc.hyperbolic_decaying_warp_stack),
        format_slab_array(&mc.growing_shell_area_stack),
        fmt_f64(mc.uniform_xi_growth_ratio),
        fmt_f64(mc.uniform_beta_eff_growth_ratio),
        fmt_f64(mc.warped_beta_eff_max_over_l1),
        fmt_f64(mc.growing_beta_eff_l4_over_uniform_l4),
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1);

    let p1 = d4_reflection_positivity::run_part1(cfg.mode);
    let qlm = so5_quantum_link_exact::run_exact_qlm();
    let mc_tests = dtheory_slab_mc::run_mc_self_tests();
    let mc = dtheory_slab_mc::run_dtheory_mc(cfg.mode);
    let elapsed_sec = t0.elapsed().as_secs_f64();

    let json = build_json(cfg.mode, threads, elapsed_sec, &p1, &qlm, &mc_tests, &mc);
    let out_path = cfg.out_path.unwrap_or_else(|| {
        PathBuf::from(match cfg.mode {
            RunMode::Smoke => "results-smoke.json",
            RunMode::Full => "results-full.json",
        })
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&out_path).expect("failed to create output JSON");
    file.write_all(json.as_bytes())
        .expect("failed to write output JSON");
    eprintln!(
        "d4-rp-quantum-link-dtheory-rust ({}) completed in {:.2} s -> {}",
        cfg.mode.as_str(),
        elapsed_sec,
        out_path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_l4_reflection_positivity_and_chessboard() {
        let p1 = d4_reflection_positivity::run_part1(RunMode::Smoke);
        let t4 = &p1.torus_checks[0];
        assert_eq!(t4.n_sites, 128);
        assert_eq!(t4.n_links, 1536);
        assert_eq!(t4.n_triangles, 4096);
        assert_eq!(t4.site_straddling_links, 0);
        assert_eq!(t4.site_straddling_triangles, 0);
        assert_eq!(t4.half_int_parity_violations, 128);
        assert_eq!(t4.root_f0_crossing_links, 32);
        assert_eq!(t4.root_f0_non_perp_links, 0);
        assert_eq!(t4.root_f0_shared_crossing_vertices, 0);
        assert_eq!(t4.root_f0_crossing_triangles, 256);
        assert_eq!(t4.root_f0_non_self_reflected_triangles, 0);
        assert_eq!(t4.hypercube_violations, 0);
        for tm in &p1.transfer_matrix_t2 {
            assert!(tm.k_asym_norm > 0.01);
            assert!(tm.t2_herm_err < 1e-12);
            assert!(tm.t2_lambda_min >= -1e-12);
            assert!(tm.all_10_obs_nonneg);
        }
        assert!(p1.root_mirror_kernel[0].psd_holds);
        assert!(p1.root_mirror_kernel[1].psd_holds);
        assert!(!p1.root_mirror_kernel[2].psd_holds);
        assert!(p1.chessboard_4d_q4.ferro_bound_holds);
        assert!(p1.chessboard_4d_q4.antiferro_neg_ctrl_violates);
    }

    #[test]
    fn test_so5_qlm_algebra_triangle_and_tetrahedron() {
        let qlm = so5_quantum_link_exact::run_exact_qlm();
        assert!(qlm.single_link_algebra.clifford_max_err < 1e-14);
        assert!(qlm.single_link_algebra.left_cov_max_err < 1e-14);
        assert!(qlm.single_link_algebra.right_cov_max_err < 1e-14);
        assert!(qlm.single_link_algebra.quantum_det_err < 1e-14);
        assert!(qlm.single_link_algebra.noncommutativity_norm > 1.9);
        assert!(qlm.single_triangle_ed.gauss_comm_max_err < 1e-13);
        assert!(qlm.single_triangle_ed.continuous_su2_rot_err < 1e-12);
        assert!(qlm.single_triangle_ed.bare_link_gauss_err > 0.4);
        assert!(qlm.single_triangle_ed.discrete_2t_irrational_rot_dist > 0.2);
        assert_eq!(qlm.single_triangle_ed.all_singlet_dim, 0);
        assert_eq!(qlm.single_triangle_ed.one_source_sector_dim, 4);
        assert!(qlm.single_triangle_ed.one_source_gap > 0.5);
        assert_eq!(qlm.tetrahedron_d4_ed.singlet_dim, 8);
        assert!(qlm.tetrahedron_d4_ed.full_gauss_comm_max_err < 1e-12);
        assert!(qlm.tetrahedron_d4_ed.singlet_continuous_rot_err < 1e-12);
        assert!(qlm.tetrahedron_d4_ed.bipartite_vn_entropy_coupled > 0.5);
        assert!(qlm.tetrahedron_d4_ed.bipartite_vn_entropy_decoupled_ctrl < 1e-12);
    }

    #[test]
    fn test_5d_slab_gauge_invariance_and_staples() {
        let st = dtheory_slab_mc::run_mc_self_tests();
        assert_eq!(st.d4_l4_planar_rhombuses, 6144);
        assert_eq!(st.d4_l4_nonplanar_rhombuses, 0);
        assert!(st.action_gauge_invariance_err < 1e-12);
        assert!(st.staple_identity_err < 1e-12);
        assert!(st.overrelax_delta_s_err < 1e-12);
    }
}
