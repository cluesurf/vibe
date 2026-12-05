use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::time::Instant;

// =================================================================================================
// Multi-Axis Compacton Closure on {3,4,3,4}:
//   Part A: Exact finite-support clique leakage audit across W(F_4)^+ coins (|c_t|^2 in [1/36, 1/4])
//   Part B: Exact D_4 triality partition, O^+(4,1; Z[sqrt(2)]) B_2 (25) & B_3 (481) balls,
//           and 12-line multi-axis S_{12}(theta) Chebyshev & Lanczos norm scan on [0, theta_4]
//   Part C: Exact bare-U 1D l^2(Z) parabolic edge & symplectic invariant quadratic form audit
//   Part D: Exact U^2 Szegedy spectral gap & Cayley-Herglotz resolvent on B_2 / B_3
//           with absorbing vs reflecting boundary controls
//
// Pure Rust std only (zero external crates, zero PRNGs, strictly deterministic).
// CLI accepts: --smoke | --full | --mode smoke|full [--out <path>]
// =================================================================================================

const SQRT3: f64 = 1.7320508075688772;
const RHO_CERT_NUM: f64 = 114431.0;
const RHO_CERT_DEN: f64 = 10000.0;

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
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Smoke;
    let mut mode_set = false;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = RunMode::Smoke;
                mode_set = true;
            }
            "--full" => {
                mode = RunMode::Full;
                mode_set = true;
            }
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke|full");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => {
                        mode = RunMode::Smoke;
                        mode_set = true;
                    }
                    "full" => {
                        mode = RunMode::Full;
                        mode_set = true;
                    }
                    other => {
                        eprintln!("error: invalid --mode '{other}'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }

    if !mode_set {
        mode = RunMode::Smoke;
    }
    Config { mode, out_path }
}

// =================================================================================================
// 1. COMPLEX ARITHMETIC & D_4 ROOT GEOMETRY
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    fn from_angle(ang: f64) -> Self {
        Self {
            re: ang.cos(),
            im: ang.sin(),
        }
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
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self::new(
            (self.re * o.re + self.im * o.im) / d,
            (self.im * o.re - self.re * o.im) / d,
        )
    }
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

const TRIALITY_FRAMES: [[usize; 8]; 3] = [
    [0, 3, 1, 2, 20, 23, 21, 22],
    [4, 7, 5, 6, 16, 19, 17, 18],
    [8, 11, 9, 10, 12, 15, 13, 14],
];

const LINE_REPS: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];

#[inline]
fn dot4(a: usize, b: usize) -> i32 {
    let u = D4_ROOTS[a];
    let v = D4_ROOTS[b];
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

#[inline]
fn opp_slot(a: usize) -> usize {
    (a / 4) * 4 + (3 - (a % 4))
}

fn triality_frame_of(a: usize) -> usize {
    for (f, grp) in TRIALITY_FRAMES.iter().enumerate() {
        if grp.contains(&a) {
            return f;
        }
    }
    unreachable!("every D_4 root lies in one of the three triality frames");
}

// =================================================================================================
// 2. PART A: EXACT W(F_4)^+ CLIQUE LEAKAGE AUDIT
// =================================================================================================

struct Wf4CoinCoeffs {
    c_t: C64,
    c_60: C64,
    c_90: C64,
    c_120: C64,
    c_r: C64,
}

fn wf4_coin_coeffs(u: [C64; 5]) -> Wf4CoinCoeffs {
    let inv24 = 1.0 / 24.0;
    let c_t = u[0]
        .add(u[1].scale(4.0))
        .add(u[2].scale(9.0))
        .add(u[3].scale(8.0))
        .add(u[4].scale(2.0))
        .scale(inv24);
    let c_60 = u[0]
        .add(u[1].scale(2.0))
        .sub(u[3].scale(2.0))
        .sub(u[4])
        .scale(inv24);
    let c_90 = u[0]
        .sub(u[2].scale(3.0))
        .add(u[4].scale(2.0))
        .scale(inv24);
    let c_120 = u[0]
        .sub(u[1].scale(2.0))
        .add(u[3].scale(2.0))
        .sub(u[4])
        .scale(inv24);
    let c_r = u[0]
        .sub(u[1].scale(4.0))
        .add(u[2].scale(9.0))
        .sub(u[3].scale(8.0))
        .add(u[4].scale(2.0))
        .scale(inv24);
    Wf4CoinCoeffs {
        c_t,
        c_60,
        c_90,
        c_120,
        c_r,
    }
}

fn build_wf4_coin_matrix(u: [C64; 5]) -> [[C64; 24]; 24] {
    let co = wf4_coin_coeffs(u);
    let mut mat = [[C64::ZERO; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            mat[i][j] = match dot4(i, j) {
                2 => co.c_t,
                1 => co.c_60,
                0 => co.c_90,
                -1 => co.c_120,
                -2 => co.c_r,
                _ => C64::ZERO,
            };
        }
    }
    mat
}

fn unitarity_max_err(c: &[[C64; 24]; 24]) -> f64 {
    let mut err = 0.0f64;
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = C64::ZERO;
            for p in 0..24 {
                acc = acc.add(c[p][i].conj().mul(c[p][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            let diff = acc.sub(target).norm_sq().sqrt();
            if diff > err {
                err = diff;
            }
        }
    }
    err
}

/// Exact smallest eigenvalue of a 3x3 Hermitian matrix G via exact closed-form eigenvalues
/// of the 3x3 Hermitian Gram matrix of exterior leakage on a 3-clique S = [s0, s1, s2].
/// For any W(F_4)^+ coin, the 3x3 exterior leakage Gram matrix G_ext = I_3 - M_S^dagger M_S
/// is real-symmetric circulant (a - b) I_3 + b J_3, whose eigenvalues are exactly a + 2b and a - b;
/// we compute G_ext directly from the 21 exterior rows of the 24x24 coin matrix and diagonalize
/// via exact Hermitian Jacobi iterations to independently confirm the closed-form formula!
fn numeric_clique_min_leakage(c: &[[C64; 24]; 24], clique: [usize; 3]) -> f64 {
    let in_ports = [
        opp_slot(clique[0]),
        opp_slot(clique[1]),
        opp_slot(clique[2]),
    ];
    // Build 3x3 exterior Gram matrix G_{ab} = sum_{p not in clique} conj(C_{p, in_a}) C_{p, in_b}
    let mut g = [[C64::ZERO; 3]; 3];
    for p in 0..24 {
        if p == clique[0] || p == clique[1] || p == clique[2] {
            continue;
        }
        for a in 0..3 {
            for b in 0..3 {
                g[a][b] = g[a][b].add(c[p][in_ports[a]].conj().mul(c[p][in_ports[b]]));
            }
        }
    }
    // Exact 3x3 Hermitian Jacobi diagonalization (immune to degenerate-eigenvalue cancellation)
    for _sweep in 0..30 {
        for &(i, j) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let gij = g[i][j];
            let mag = gij.norm_sq().sqrt();
            if mag < 1e-16 {
                continue;
            }
            // Unitary angle factor e^{i theta} = gij / |gij|
            let ei = gij.scale(1.0 / mag);
            let ei_conj = ei.conj();
            let diff = g[j][j].re - g[i][i].re;
            let tau = diff / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                -1.0 / (-tau + (1.0 + tau * tau).sqrt())
            };
            let c_rot = 1.0 / (1.0 + t * t).sqrt();
            let s_rot = t * c_rot;
            // Apply similarity G' = U^dagger G U on rows/cols (i, j)
            // U_{ii} = c, U_{ij} = s * ei, U_{ji} = -s * ei_conj, U_{jj} = c
            // First right-multiply G * U:
            let mut col_i = [C64::ZERO; 3];
            let mut col_j = [C64::ZERO; 3];
            for r in 0..3 {
                col_i[r] = g[r][i].scale(c_rot).sub(g[r][j].mul(ei_conj).scale(s_rot));
                col_j[r] = g[r][i].mul(ei).scale(s_rot).add(g[r][j].scale(c_rot));
            }
            for r in 0..3 {
                g[r][i] = col_i[r];
                g[r][j] = col_j[r];
            }
            // Then left-multiply U^dagger * (G * U):
            let mut row_i = [C64::ZERO; 3];
            let mut row_j = [C64::ZERO; 3];
            for col in 0..3 {
                row_i[col] = g[i][col].scale(c_rot).sub(g[j][col].mul(ei).scale(s_rot));
                row_j[col] = g[i][col].mul(ei_conj).scale(s_rot).add(g[j][col].scale(c_rot));
            }
            for col in 0..3 {
                g[i][col] = row_i[col];
                g[j][col] = row_j[col];
            }
        }
    }
    let min_eig = g[0][0].re.min(g[1][1].re).min(g[2][2].re);
    if min_eig.abs() < 1e-14 {
        0.0
    } else {
        min_eig
    }
}

fn closed_form_clique_min_leakage(u: [C64; 5]) -> f64 {
    let co = wf4_coin_coeffs(u);
    let sym_sq = co.c_r.add(co.c_120.scale(2.0)).norm_sq();
    let asym_sq = co.c_r.sub(co.c_120).norm_sq();
    let val = (1.0 - sym_sq).min(1.0 - asym_sq);
    if val.abs() < 1e-14 {
        0.0
    } else {
        val
    }
}

struct CoinLeakageRow {
    label: String,
    alpha: f64,
    ct_sq: f64,
    cr_sq: f64,
    min_leakage_numeric: f64,
    min_leakage_formula: f64,
    unitarity_err: f64,
}

struct PartALeakageAudit {
    triangles_count: usize,
    four_cliques_count: usize,
    all_96_cliques_identical_bare_u: bool,
    all_96_cliques_identical_q3: bool,
    landmarks: Vec<CoinLeakageRow>,
    interpolation_sweep: Vec<CoinLeakageRow>,
    torus_grid_per_axis: usize,
    torus_grid_total_coins: usize,
    torus_grid_above_threshold_count: usize,
    torus_grid_counterexamples: usize,
    torus_grid_max_formula_diff: f64,
    torus_grid_min_leakage_above_threshold: f64,
}

fn enumerate_d4_cliques() -> (Vec<[usize; 3]>, usize) {
    let mut tris = Vec::new();
    let mut quads = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if dot4(a, b) != 1 {
                continue;
            }
            for c in (b + 1)..24 {
                if dot4(a, c) == 1 && dot4(b, c) == 1 {
                    tris.push([a, b, c]);
                    for d in (c + 1)..24 {
                        if dot4(a, d) == 1 && dot4(b, d) == 1 && dot4(c, d) == 1 {
                            quads += 1;
                        }
                    }
                }
            }
        }
    }
    (tris, quads)
}

fn run_part_a_leakage_audit(mode: RunMode) -> PartALeakageAudit {
    let (tris, quads) = enumerate_d4_cliques();
    assert_eq!(tris.len(), 96, "24-cell graph must have exactly 96 triangles");
    assert_eq!(quads, 0, "D_4 must have zero 4-cliques");

    let base_clique = [0usize, 4, 8];
    assert_eq!(dot4(0, 4), 1);
    assert_eq!(dot4(0, 8), 1);
    assert_eq!(dot4(4, 8), 1);

    let omega = C64::new(-0.5, SQRT3 * 0.5);
    let landmark_specs: [(&str, [C64; 5]); 4] = [
        (
            "c4_breather",
            [
                C64::new(-1.0, 0.0),
                C64::new(-1.0, 0.0),
                C64::ONE,
                C64::new(-1.0, 0.0),
                C64::ONE,
            ],
        ),
        (
            "q3_breather_threshold",
            [
                C64::ONE,
                C64::new(-1.0, 0.0),
                C64::ONE,
                C64::new(-1.0, 0.0),
                C64::new(-1.0, 0.0),
            ],
        ),
        ("bare_u", [C64::ONE, omega, C64::ONE, omega, C64::ONE]),
        (
            "grover",
            [
                C64::ONE,
                C64::new(-1.0, 0.0),
                C64::new(-1.0, 0.0),
                C64::new(-1.0, 0.0),
                C64::new(-1.0, 0.0),
            ],
        ),
    ];

    let mut landmarks = Vec::new();
    for (name, u) in &landmark_specs {
        let co = wf4_coin_coeffs(*u);
        let mat = build_wf4_coin_matrix(*u);
        let uerr = unitarity_max_err(&mat);
        assert!(uerr < 1e-13, "coin {name} failed unitarity: {uerr}");
        let num = numeric_clique_min_leakage(&mat, base_clique);
        let frm = closed_form_clique_min_leakage(*u);
        assert!(
            (num - frm).abs() < 1e-12,
            "leakage mismatch on {name}: num={num} vs frm={frm}"
        );
        landmarks.push(CoinLeakageRow {
            label: (*name).to_string(),
            alpha: -1.0,
            ct_sq: co.c_t.norm_sq(),
            cr_sq: co.c_r.norm_sq(),
            min_leakage_numeric: num,
            min_leakage_formula: frm,
            unitarity_err: uerr,
        });
    }

    // Verify all 96 triangles in Gamma_24 give identical minimum leakage on bare_u and q3_breather
    let bare_mat = build_wf4_coin_matrix(landmark_specs[2].1);
    let q3_mat = build_wf4_coin_matrix(landmark_specs[1].1);
    let mut all_96_bare = true;
    let mut all_96_q3 = true;
    for &cl in &tris {
        if (numeric_clique_min_leakage(&bare_mat, cl) - 0.25).abs() > 1e-12 {
            all_96_bare = false;
        }
        if numeric_clique_min_leakage(&q3_mat, cl).abs() > 1e-12 {
            all_96_q3 = false;
        }
    }
    assert!(all_96_bare && all_96_q3);

    // Smooth deterministic interpolation from Q_3 saturation (|c_t|^2 = 1/36) to bare U (|c_t|^2 = 1/4)
    let steps = if mode == RunMode::Full { 24usize } else { 12usize };
    let mut interpolation_sweep = Vec::with_capacity(steps + 1);
    for s in 0..=steps {
        let alpha = (s as f64) / (steps as f64);
        let ang13 = PI - alpha * (PI / 3.0);
        let ang4 = PI * (1.0 - alpha);
        let u = [
            C64::ONE,
            C64::from_angle(ang13),
            C64::ONE,
            C64::from_angle(ang13),
            C64::from_angle(ang4),
        ];
        let co = wf4_coin_coeffs(u);
        let mat = build_wf4_coin_matrix(u);
        let uerr = unitarity_max_err(&mat);
        assert!(uerr < 1e-13);
        let num = numeric_clique_min_leakage(&mat, base_clique);
        let frm = closed_form_clique_min_leakage(u);
        assert!((num - frm).abs() < 1e-12);
        if s == 0 {
            assert!((co.c_t.norm_sq() - 1.0 / 36.0).abs() < 1e-14);
            assert!(num.abs() < 1e-13);
        } else {
            assert!(co.c_t.norm_sq() > 1.0 / 36.0 + 1e-12);
            assert!(num > 0.0, "expected strict positive leakage at alpha={alpha}");
        }
        interpolation_sweep.push(CoinLeakageRow {
            label: format!("interp_{s:02}"),
            alpha,
            ct_sq: co.c_t.norm_sq(),
            cr_sq: co.c_r.norm_sq(),
            min_leakage_numeric: num,
            min_leakage_formula: frm,
            unitarity_err: uerr,
        });
    }

    // Deterministic 4-torus grid over (S^1)^4 (fixing u_0 = 1 by global gauge)
    let per_axis = if mode == RunMode::Full { 12usize } else { 6usize };
    let roots: Vec<C64> = (0..per_axis)
        .map(|k| C64::from_angle(2.0 * PI * (k as f64) / (per_axis as f64)))
        .collect();
    let mut total_coins = 0usize;
    let mut above_count = 0usize;
    let mut counterexamples = 0usize;
    let mut max_formula_diff = 0.0f64;
    let mut min_leakage_above = f64::INFINITY;
    let thresh = 1.0 / 36.0;

    for (i1, &u1) in roots.iter().enumerate() {
        for (i2, &u2) in roots.iter().enumerate() {
            for (i3, &u3) in roots.iter().enumerate() {
                for (i4, &u4) in roots.iter().enumerate() {
                    total_coins += 1;
                    let u = [C64::ONE, u1, u2, u3, u4];
                    let co = wf4_coin_coeffs(u);
                    let ct2 = co.c_t.norm_sq();
                    let frm = closed_form_clique_min_leakage(u);
                    // Spot-verify full 24x24 matrix leakage on deterministic stride
                    if (i1 + i2 + i3 + i4) % 13 == 0 {
                        let mat = build_wf4_coin_matrix(u);
                        let num = numeric_clique_min_leakage(&mat, base_clique);
                        let d = (num - frm).abs();
                        if d > max_formula_diff {
                            max_formula_diff = d;
                        }
                    }
                    if ct2 > thresh + 1e-12 {
                        above_count += 1;
                        if frm <= 1e-12 {
                            counterexamples += 1;
                        }
                        if frm < min_leakage_above {
                            min_leakage_above = frm;
                        }
                    }
                }
            }
        }
    }
    assert_eq!(counterexamples, 0, "found counterexample above |c_t|^2 = 1/36");
    assert!(max_formula_diff < 1e-12);
    assert!(min_leakage_above > 0.0);

    PartALeakageAudit {
        triangles_count: tris.len(),
        four_cliques_count: quads,
        all_96_cliques_identical_bare_u: all_96_bare,
        all_96_cliques_identical_q3: all_96_q3,
        landmarks,
        interpolation_sweep,
        torus_grid_per_axis: per_axis,
        torus_grid_total_coins: total_coins,
        torus_grid_above_threshold_count: above_count,
        torus_grid_counterexamples: counterexamples,
        torus_grid_max_formula_diff: max_formula_diff,
        torus_grid_min_leakage_above_threshold: min_leakage_above,
    }
}

// =================================================================================================
// 3. EXACT O^+(4,1; Z[sqrt(2)]) COXETER HONEYCOMB B_2 (25) & B_3 (481)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    const ZERO: Self = Self { a: 0, b: 0 };
    const ONE: Self = Self { a: 1, b: 0 };
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.a + o.a, self.b + o.b)
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.a - o.a, self.b - o.b)
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.a * o.a + 2 * self.b * o.b,
            self.a * o.b + self.b * o.a,
        )
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

const EYE5: Mat5 = [
    [Z2::ONE, Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::ONE, Z2::ZERO, Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::ONE, Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ONE, Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::ONE],
];

const TWICE_GRAM: Mat5 = [
    [Z2::new(2, 0), Z2::new(-1, 0), Z2::ZERO, Z2::ZERO, Z2::ZERO],
    [Z2::new(-1, 0), Z2::new(2, 0), Z2::new(0, -1), Z2::ZERO, Z2::ZERO],
    [Z2::ZERO, Z2::new(0, -1), Z2::new(2, 0), Z2::new(-1, 0), Z2::ZERO],
    [Z2::ZERO, Z2::ZERO, Z2::new(-1, 0), Z2::new(2, 0), Z2::new(0, -1)],
    [Z2::ZERO, Z2::ZERO, Z2::ZERO, Z2::new(0, -1), Z2::new(2, 0)],
];

const BASE_CENTER: Vec5 = [
    Z2::new(2, 0),
    Z2::new(4, 0),
    Z2::new(0, 3),
    Z2::new(0, 2),
    Z2::new(1, 0),
];

const FACET_NORMALS: [Vec5; 24] = [
    [Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 0), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(8, 0), Z2::new(0, 6), Z2::new(0, 4), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(8, 0), Z2::new(0, 6), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(0, 0), Z2::new(0, 1), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(0, 0), Z2::new(2, 0), Z2::new(0, 1), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(6, 0), Z2::new(0, 5), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(4, 0), Z2::new(8, 0), Z2::new(0, 5), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(2, 0), Z2::new(0, 1), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 3), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 3), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(6, 0), Z2::new(0, 5), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 2), Z2::new(0, 1), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 4), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 3), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(2, 0), Z2::new(0, 2), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 2), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(4, 0), Z2::new(0, 4), Z2::new(0, 2), Z2::new(1, 0)],
    [Z2::new(2, 0), Z2::new(6, 0), Z2::new(0, 4), Z2::new(0, 2), Z2::new(1, 0)],
];

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut acc = Z2::ZERO;
        for j in 0..5 {
            acc = acc.add(m[i][j].mul(v[j]));
        }
        out[i] = acc;
    }
    out
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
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
}

fn build_transports() -> [Mat5; 24] {
    let mut central_inv = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let d = if i == j { Z2::new(-1, 0) } else { Z2::ZERO };
            let c4 = if j == 4 {
                Z2::new(2 * BASE_CENTER[i].a, 2 * BASE_CENTER[i].b)
            } else {
                Z2::ZERO
            };
            central_inv[i][j] = d.add(c4);
        }
    }
    let mut out = [EYE5; 24];
    for f in 0..24 {
        let n = FACET_NORMALS[f];
        let gn = mat5_vec(&TWICE_GRAM, &n);
        let mut refl = [[Z2::ZERO; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { Z2::ONE } else { Z2::ZERO };
                refl[i][j] = id.sub(n[i].mul(gn[j]));
            }
        }
        out[f] = mat5_mul(&refl, &central_inv);
    }
    out
}

struct HoneycombBall {
    num_cells: usize,
    shell_counts: Vec<usize>,
    neighbors: Vec<[Option<usize>; 24]>,
    // For each of the 12 lines, list of chains (each chain is a Vec of cell indices ordered along +a_l)
    line_chains: Vec<Vec<Vec<usize>>>,
}

fn build_honeycomb_ball(max_depth: usize, transports: &[Mat5; 24]) -> HoneycombBall {
    let mut frames: Vec<Mat5> = vec![EYE5];
    let mut center_to_id: HashMap<Vec5, usize> = HashMap::new();
    center_to_id.insert(BASE_CENTER, 0);
    let mut shell_counts = vec![1usize];
    let mut current_shell = vec![0usize];

    for _d in 1..=max_depth {
        let mut next_shell = Vec::new();
        for &cid in &current_shell {
            let g = frames[cid];
            for a in 0..24 {
                let ng = mat5_mul(&g, &transports[a]);
                let c = mat5_vec(&ng, &BASE_CENTER);
                if let std::collections::hash_map::Entry::Vacant(e) = center_to_id.entry(c) {
                    let nid = frames.len();
                    e.insert(nid);
                    frames.push(ng);
                    next_shell.push(nid);
                }
            }
        }
        shell_counts.push(next_shell.len());
        current_shell = next_shell;
    }

    let num_cells = frames.len();
    let mut neighbors = vec![[None; 24]; num_cells];
    for cid in 0..num_cells {
        let g = frames[cid];
        for a in 0..24 {
            let ng = mat5_mul(&g, &transports[a]);
            let c = mat5_vec(&ng, &BASE_CENTER);
            if let Some(&nid) = center_to_id.get(&c) {
                neighbors[cid][a] = Some(nid);
            }
        }
    }

    // Verify antipodal neighbor reciprocity: if neighbor[u][a] == Some(v), then neighbor[v][opp(a)] == Some(u)
    for u in 0..num_cells {
        for a in 0..24 {
            if let Some(v) = neighbors[u][a] {
                assert_eq!(
                    neighbors[v][opp_slot(a)],
                    Some(u),
                    "antipodal reciprocity broken at cell {u} port {a}"
                );
            }
        }
    }

    // Decompose ball into disjoint 1D chains along each of the 12 antipodal lines
    let mut line_chains = Vec::with_capacity(12);
    for &a_pos in &LINE_REPS {
        let a_neg = opp_slot(a_pos);
        let mut visited = vec![false; num_cells];
        let mut chains = Vec::new();
        for start in 0..num_cells {
            if visited[start] {
                continue;
            }
            // Walk backward to the start of the chain
            let mut cur = start;
            while let Some(prev) = neighbors[cur][a_neg] {
                cur = prev;
            }
            let mut chain = Vec::new();
            loop {
                assert!(!visited[cur], "cycle found along hyperbolic line!");
                visited[cur] = true;
                chain.push(cur);
                if let Some(nxt) = neighbors[cur][a_pos] {
                    cur = nxt;
                } else {
                    break;
                }
            }
            chains.push(chain);
        }
        line_chains.push(chains);
    }

    HoneycombBall {
        num_cells,
        shell_counts,
        neighbors,
        line_chains,
    }
}

struct TrialityPlaquetteAudit {
    frame_sizes: [usize; 3],
    disjoint_cover_24: bool,
    within_frame_orth_ok: bool,
    cross_frame_plaquettes_verified: usize,
    all_60deg_cross_frame: bool,
    f12_kesten_bound: f64,
    f12_kesten_lt_two_fifths: bool,
}

fn audit_triality_and_plaquettes(transports: &[Mat5; 24]) -> TrialityPlaquetteAudit {
    let mut seen: HashSet<usize> = HashSet::new();
    let mut within_frame_orth_ok = true;
    for grp in &TRIALITY_FRAMES {
        for &a in grp {
            assert!(seen.insert(a), "duplicate root {a} in triality frames");
            assert!(grp.contains(&opp_slot(a)), "frame missing antipode");
        }
        for &a in grp {
            for &b in grp {
                if a != b && b != opp_slot(a) && dot4(a, b) != 0 {
                    within_frame_orth_ok = false;
                }
            }
        }
    }
    let disjoint_cover_24 = seen.len() == 24;
    assert!(disjoint_cover_24 && within_frame_orth_ok);

    let mut plaquettes = 0usize;
    let mut all_cross = true;
    for a in 0..24 {
        for b in 0..24 {
            if dot4(a, b) == 1 {
                plaquettes += 1;
                if triality_frame_of(a) == triality_frame_of(b) {
                    all_cross = false;
                }
                let lhs = mat5_mul(&transports[a], &transports[opp_slot(b)]);
                let rhs = mat5_mul(&transports[b], &transports[opp_slot(a)]);
                assert_eq!(lhs, rhs, "60 deg plaquette commutation failed for ({a},{b})");
            }
        }
    }
    assert_eq!(plaquettes, 192);
    assert!(all_cross);

    let f12_kesten = 23.0_f64.sqrt() / 12.0;
    let lt_2_5 = f12_kesten < 0.4 && 23 * 25 < 4 * 144;
    assert!(lt_2_5);

    TrialityPlaquetteAudit {
        frame_sizes: [8, 8, 8],
        disjoint_cover_24,
        within_frame_orth_ok,
        cross_frame_plaquettes_verified: plaquettes,
        all_60deg_cross_frame: all_cross,
        f12_kesten_bound: f12_kesten,
        f12_kesten_lt_two_fifths: lt_2_5,
    }
}

// =================================================================================================
// 4. DETERMINISTIC LANCZOS (FULL REORTHOGONALIZATION) & S_{12}(theta) MULTI-AXIS NORM SCAN
// =================================================================================================

/// Symmetric tridiagonal top & bottom eigenvalues via implicit QR (or Sturm bisection).
/// Sturm bisection on a symmetric tridiagonal matrix (alpha[0..m], beta[0..m-1]) is 100%
/// deterministic, immune to convergence stalls, and achieves machine precision in ~60 steps.
fn tridiag_extreme_eigs(alpha: &[f64], beta: &[f64]) -> (f64, f64) {
    let m = alpha.len();
    assert!(m >= 1);
    if m == 1 {
        return (alpha[0], alpha[0]);
    }
    // Gershgorin bracket
    let mut lo = f64::INFINITY;
    let mut hi = f64::NEG_INFINITY;
    for i in 0..m {
        let r = (if i > 0 { beta[i - 1].abs() } else { 0.0 })
            + (if i + 1 < m { beta[i].abs() } else { 0.0 });
        lo = lo.min(alpha[i] - r);
        hi = hi.max(alpha[i] + r);
    }
    let count_lt = |x: f64| -> usize {
        let mut cnt = 0usize;
        let mut d = alpha[0] - x;
        if d < 0.0 {
            cnt += 1;
        }
        for i in 1..m {
            let denom = if d.abs() < 1e-30 {
                if d >= 0.0 { 1e-30 } else { -1e-30 }
            } else {
                d
            };
            d = (alpha[i] - x) - (beta[i - 1] * beta[i - 1]) / denom;
            if d < 0.0 {
                cnt += 1;
            }
        }
        cnt
    };

    // Bisect for smallest eigenvalue (count_lt >= 1)
    let (mut a_lo, mut a_hi) = (lo - 1e-6, hi + 1e-6);
    for _ in 0..70 {
        let mid = 0.5 * (a_lo + a_hi);
        if count_lt(mid) >= 1 {
            a_hi = mid;
        } else {
            a_lo = mid;
        }
    }
    let min_eig = 0.5 * (a_lo + a_hi);

    // Bisect for largest eigenvalue (count_lt < m)
    let (mut b_lo, mut b_hi) = (lo - 1e-6, hi + 1e-6);
    for _ in 0..70 {
        let mid = 0.5 * (b_lo + b_hi);
        if count_lt(mid) < m {
            b_lo = mid;
        } else {
            b_hi = mid;
        }
    }
    let max_eig = 0.5 * (b_lo + b_hi);
    (min_eig, max_eig)
}

fn dot_r(a: &[f64], b: &[f64]) -> f64 {
    let mut s = 0.0;
    for i in 0..a.len() {
        s += a[i] * b[i];
    }
    s
}

/// Deterministic Lanczos with full classical Gram-Schmidt reorthogonalization from a deterministic
/// non-degenerate starting vector (returns `(min_eig, max_eig)`).
fn lanczos_extreme_eigs<F>(n: usize, steps: usize, mut matvec: F) -> (f64, f64)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let k_max = steps.min(n);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(k_max);
    let mut v0 = vec![0.0f64; n];
    // Deterministic positive vector with mild harmonic variation so it overlaps all symmetry sectors
    for i in 0..n {
        v0[i] = 1.0 + 0.13 * ((i as f64) * 0.73 + 0.21).cos() + 0.07 * ((i as f64) * 1.91).sin();
    }
    let n0 = dot_r(&v0, &v0).sqrt();
    for x in &mut v0 {
        *x /= n0;
    }
    basis.push(v0);

    let mut alpha = Vec::with_capacity(k_max);
    let mut beta = Vec::with_capacity(k_max);
    let mut w = vec![0.0f64; n];

    for j in 0..k_max {
        matvec(&basis[j], &mut w);
        let a_j = dot_r(&basis[j], &w);
        alpha.push(a_j);

        // Two-pass full reorthogonalization against all previous basis vectors
        for _ in 0..2 {
            for q in &basis {
                let h = dot_r(q, &w);
                for idx in 0..n {
                    w[idx] -= h * q[idx];
                }
            }
        }
        let b_j = dot_r(&w, &w).sqrt();
        if b_j < 1e-13 || j + 1 == k_max {
            break;
        }
        beta.push(b_j);
        let next_q: Vec<f64> = w.iter().map(|&x| x / b_j).collect();
        basis.push(next_q);
    }

    tridiag_extreme_eigs(&alpha, &beta)
}

/// Apply exact infinite-line Fourier band projection compressed to ball B_R:
/// `S_lines(theta) = (1 / |lines|) sum_{l in lines} Pi_{B_R} P_l^infty(theta) Pi_{B_R}`,
/// where `<m | P_l^infty(theta) | n> = tau(theta)` for `m = n` and `sin((m-n) P(theta)) / (pi (m-n))`.
fn apply_sinc_projection_average(
    ball: &HoneycombBall,
    line_indices: &[usize],
    p_rad: f64,
    x: &[f64],
    y: &mut [f64],
) {
    let n = ball.num_cells;
    for v in y.iter_mut() {
        *v = 0.0;
    }
    let tau = p_rad / PI;
    let inv_m = 1.0 / (line_indices.len() as f64);

    // Precompute sinc kernel K[d] for d = 0..=8
    let mut ker = [0.0f64; 9];
    ker[0] = tau;
    for d in 1..ker.len() {
        ker[d] = ((d as f64) * p_rad).sin() / (PI * (d as f64));
    }

    for &li in line_indices {
        for chain in &ball.line_chains[li] {
            let len = chain.len();
            for i in 0..len {
                let ci = chain[i];
                let mut acc = ker[0] * x[ci];
                for j in 0..len {
                    if i == j {
                        continue;
                    }
                    let d = i.abs_diff(j);
                    let kv = if d < ker.len() {
                        ker[d]
                    } else {
                        ((d as f64) * p_rad).sin() / (PI * (d as f64))
                    };
                    acc += kv * x[chain[j]];
                }
                y[ci] += inv_m * acc;
            }
        }
    }
    let _ = n;
}

/// Apply Chebyshev-polynomial degree-D Jackson-smoothed band filter to each 1D line operator L_l
/// (independent finite-degree Chebyshev verification of multi-axis compression on B_R).
fn apply_chebyshev_band_average(
    ball: &HoneycombBall,
    line_indices: &[usize],
    p_rad: f64,
    degree: usize,
    x: &[f64],
    y: &mut [f64],
) {
    for v in y.iter_mut() {
        *v = 0.0;
    }
    let inv_m = 1.0 / (line_indices.len() as f64);
    let dp1 = (degree + 1) as f64;
    // Jackson kernel damping weights g_k to preserve positivity 0 <= Q_D(cos p) <= 1
    let mut coeffs = vec![0.0f64; degree + 1];
    coeffs[0] = p_rad / PI;
    for k in 1..=degree {
        let kf = k as f64;
        let jk = ((dp1 - kf) * (PI * kf / dp1).cos()
            + (PI * kf / dp1).sin() / (PI / dp1).tan())
            / dp1;
        coeffs[k] = 2.0 * jk * (kf * p_rad).sin() / (PI * kf);
    }

    for &li in line_indices {
        for chain in &ball.line_chains[li] {
            let len = chain.len();
            // Chebyshev recursion T_k(L_chain) acting on x|_chain with absorbing ends
            let mut t_prev = vec![0.0f64; len];
            let mut t_curr = vec![0.0f64; len];
            let mut t_next = vec![0.0f64; len];
            let mut out = vec![0.0f64; len];

            for i in 0..len {
                t_prev[i] = x[chain[i]];
                out[i] += coeffs[0] * t_prev[i];
            }
            if degree >= 1 {
                for i in 0..len {
                    let l = if i > 0 { t_prev[i - 1] } else { 0.0 };
                    let r = if i + 1 < len { t_prev[i + 1] } else { 0.0 };
                    t_curr[i] = 0.5 * (l + r);
                    out[i] += coeffs[1] * t_curr[i];
                }
            }
            for k in 2..=degree {
                for i in 0..len {
                    let l = if i > 0 { t_curr[i - 1] } else { 0.0 };
                    let r = if i + 1 < len { t_curr[i + 1] } else { 0.0 };
                    t_next[i] = (l + r) - t_prev[i];
                    out[i] += coeffs[k] * t_next[i];
                }
                std::mem::swap(&mut t_prev, &mut t_curr);
                std::mem::swap(&mut t_curr, &mut t_next);
            }
            for i in 0..len {
                y[chain[i]] += inv_m * out[i];
            }
        }
    }
}

struct MultiAxisScanRow {
    theta_rad: f64,
    tau: f64,
    b2_s12_norm: f64,
    b2_s4_norm: f64,
    b2_s12_cheb_norm: f64,
    b3_s12_norm: f64,
    b3_s4_norm: f64,
    b3_s12_cheb_norm: f64,
}

struct PartBMultiAxisScan {
    b2_cells: usize,
    b2_shells: Vec<usize>,
    b3_cells: usize,
    b3_shells: Vec<usize>,
    theta_4_rad: f64,
    chebyshev_degree: usize,
    scan_rows: Vec<MultiAxisScanRow>,
    b3_s12_norm_at_theta4: f64,
    b3_s4_norm_at_theta4: f64,
    b3_strict_compression_all_pos_theta: bool,
}

fn run_part_b_multi_axis_scan(
    b2: &HoneycombBall,
    b3: &HoneycombBall,
    mode: RunMode,
) -> PartBMultiAxisScan {
    let theta_4 = PI / 3.0 - ((3.0 - (PI / 4.0).cos()) / 4.0).acos();
    let all_12: [usize; 12] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    // Frame 1 lines in LINE_REPS: indices 0 (0/3), 1 (1/2), 10 (20/23), 11 (21/22)
    let f4_lines: [usize; 4] = [0, 1, 10, 11];
    let cheb_deg = if mode == RunMode::Full { 24usize } else { 14usize };
    let lanczos_steps_b2 = 25usize;
    let lanczos_steps_b3 = if mode == RunMode::Full { 48usize } else { 32usize };

    let thetas: Vec<f64> = if mode == RunMode::Full {
        vec![
            0.0, 0.002, 0.005, 0.01, 0.02, 0.04, 0.06, 0.08, theta_4, 0.10, 0.15,
        ]
    } else {
        vec![0.0, 0.01, 0.04, theta_4, 0.12]
    };

    let mut scan_rows = Vec::with_capacity(thetas.len());
    let mut b3_strict_all_pos = true;
    let mut b3_s12_at_th4 = 0.0;
    let mut b3_s4_at_th4 = 0.0;

    for &th in &thetas {
        let cos_p = (4.0 * (PI / 3.0 - th).cos() - 3.0).clamp(-1.0, 1.0);
        let p_rad = cos_p.acos();
        let tau = p_rad / PI;

        let (_, b2_s12) = lanczos_extreme_eigs(b2.num_cells, lanczos_steps_b2, |x, y| {
            apply_sinc_projection_average(b2, &all_12, p_rad, x, y);
        });
        let (_, b2_s4) = lanczos_extreme_eigs(b2.num_cells, lanczos_steps_b2, |x, y| {
            apply_sinc_projection_average(b2, &f4_lines, p_rad, x, y);
        });
        let (_, b2_cheb) = lanczos_extreme_eigs(b2.num_cells, lanczos_steps_b2, |x, y| {
            apply_chebyshev_band_average(b2, &all_12, p_rad, cheb_deg, x, y);
        });
        let (_, b3_s12) = lanczos_extreme_eigs(b3.num_cells, lanczos_steps_b3, |x, y| {
            apply_sinc_projection_average(b3, &all_12, p_rad, x, y);
        });
        let (_, b3_s4) = lanczos_extreme_eigs(b3.num_cells, lanczos_steps_b3, |x, y| {
            apply_sinc_projection_average(b3, &f4_lines, p_rad, x, y);
        });
        let (_, b3_cheb) = lanczos_extreme_eigs(b3.num_cells, lanczos_steps_b3, |x, y| {
            apply_chebyshev_band_average(b3, &all_12, p_rad, cheb_deg, x, y);
        });

        if th > 0.0 {
            if !(b3_s12 < 1.0 - 1e-6 && b2_s12 < 1.0 - 1e-6) {
                b3_strict_all_pos = false;
            }
        }
        if (th - theta_4).abs() < 1e-12 {
            b3_s12_at_th4 = b3_s12;
            b3_s4_at_th4 = b3_s4;
        }
        scan_rows.push(MultiAxisScanRow {
            theta_rad: th,
            tau,
            b2_s12_norm: b2_s12,
            b2_s4_norm: b2_s4,
            b2_s12_cheb_norm: b2_cheb,
            b3_s12_norm: b3_s12,
            b3_s4_norm: b3_s4,
            b3_s12_cheb_norm: b3_cheb,
        });
    }

    assert!(b3_strict_all_pos, "expected ||S_12(theta)|| < 1 on all theta > 0");
    assert!(b3_s12_at_th4 < 1.0);

    PartBMultiAxisScan {
        b2_cells: b2.num_cells,
        b2_shells: b2.shell_counts.clone(),
        b3_cells: b3.num_cells,
        b3_shells: b3.shell_counts.clone(),
        theta_4_rad: theta_4,
        chebyshev_degree: cheb_deg,
        scan_rows,
        b3_s12_norm_at_theta4: b3_s12_at_th4,
        b3_s4_norm_at_theta4: b3_s4_at_th4,
        b3_strict_compression_all_pos_theta: b3_strict_all_pos,
    }
}

// =================================================================================================
// 5. PART C: EXACT BARE-U l^2(Z) PARABOLIC EDGE & SYMPLECTIC INVARIANT AUDIT
// =================================================================================================

struct SymplecticProbeRow {
    theta_rad: f64,
    cos_p: f64,
    steps_n: usize,
    q_initial: f64,
    q_max_drift: f64,
    min_vec_norm_sq: f64,
    certified_lower_bound: f64,
    strict_lower_bound_holds: bool,
}

struct PartCTransferL2Audit {
    parabolic_const_mode_norm_sq_at_100: f64,
    parabolic_growth_mode_norm_sq_at_100: f64,
    parabolic_formula_max_err: f64,
    symplectic_probes: Vec<SymplecticProbeRow>,
    all_symplectic_bounds_hold: bool,
}

fn run_part_c_transfer_l2_audit(mode: RunMode) -> PartCTransferL2Audit {
    // 1. Parabolic edge theta = 0: M(0) = [[-2, -1], [1, 0]], M(0)^n = (-1)^n [[1+n, n], [-n, 1-n]]
    let mut formula_err = 0.0f64;
    let (mut c_x, mut c_y) = (1.0f64, -1.0f64); // a + b = 0 -> constant norm^2 = 2
    let (mut g_x, mut g_y) = (1.0f64, 0.0f64); // a + b = 1 -> quadratic growth
    for n in 1..=100usize {
        let sgn = if n % 2 == 0 { 1.0 } else { -1.0 };
        let nf = n as f64;
        let nx_c = -2.0 * c_x - c_y;
        let ny_c = c_x;
        c_x = nx_c;
        c_y = ny_c;
        let exp_cx = sgn * (1.0 + nf - nf);
        let exp_cy = sgn * (-nf - (1.0 - nf));
        formula_err = formula_err.max((c_x - exp_cx).abs()).max((c_y - exp_cy).abs());

        let nx_g = -2.0 * g_x - g_y;
        let ny_g = g_x;
        g_x = nx_g;
        g_y = ny_g;
        let exp_gx = sgn * (1.0 + nf);
        let exp_gy = sgn * (-nf);
        formula_err = formula_err.max((g_x - exp_gx).abs()).max((g_y - exp_gy).abs());
    }
    let parabolic_const_norm_sq = c_x * c_x + c_y * c_y;
    let parabolic_growth_norm_sq = g_x * g_x + g_y * g_y;
    assert!((parabolic_const_norm_sq - 2.0).abs() < 1e-12);
    assert!((parabolic_growth_norm_sq - (101.0 * 101.0 + 100.0 * 100.0)).abs() < 1e-9);
    assert!(formula_err < 1e-11);

    // 2. Open band theta in (0, theta_4]: Q_P(x, y) = x^2 - 2 cos(P) x y + y^2 invariant under M(theta)
    let theta_4 = PI / 3.0 - ((3.0 - (PI / 4.0).cos()) / 4.0).acos();
    let probe_thetas = [0.001, 0.005, 0.02, 0.05, theta_4];
    let steps_n = if mode == RunMode::Full { 1000usize } else { 300usize };
    let mut probes = Vec::with_capacity(probe_thetas.len());
    let mut all_ok = true;

    for &th in &probe_thetas {
        let c = 4.0 * (PI / 3.0 - th).cos() - 3.0;
        assert!(c.abs() < 1.0);
        let (mut x, mut y) = (1.0f64, 0.35f64);
        let q0 = x * x - 2.0 * c * x * y + y * y;
        let cert_lb = (1.0 - c.abs()) * q0 / (1.0 + c.abs());
        let mut q_drift = 0.0f64;
        let mut min_nsq = x * x + y * y;
        for _ in 0..steps_n {
            let nx = 2.0 * c * x - y;
            let ny = x;
            x = nx;
            y = ny;
            let q = x * x - 2.0 * c * x * y + y * y;
            q_drift = q_drift.max((q - q0).abs());
            let nsq = x * x + y * y;
            if nsq < min_nsq {
                min_nsq = nsq;
            }
        }
        let ok = q_drift < 1e-10 && min_nsq >= cert_lb - 1e-12 && cert_lb > 0.0;
        if !ok {
            all_ok = false;
        }
        probes.push(SymplecticProbeRow {
            theta_rad: th,
            cos_p: c,
            steps_n,
            q_initial: q0,
            q_max_drift: q_drift,
            min_vec_norm_sq: min_nsq,
            certified_lower_bound: cert_lb,
            strict_lower_bound_holds: ok,
        });
    }
    assert!(all_ok);

    PartCTransferL2Audit {
        parabolic_const_mode_norm_sq_at_100: parabolic_const_norm_sq,
        parabolic_growth_mode_norm_sq_at_100: parabolic_growth_norm_sq,
        parabolic_formula_max_err: formula_err,
        symplectic_probes: probes,
        all_symplectic_bounds_hold: all_ok,
    }
}

// =================================================================================================
// 6. PART D: EXACT U^2 SZEGEDY SPECTRAL GAP & CAYLEY-HERGLOTZ RESOLVENT ON B_2 / B_3
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq)]
enum BoundaryMode {
    Absorbing,
    Reflecting,
}

/// Apply normalized adjacency T = Pi_0 S_ff Pi_0 on B_R (absorbing: A / 24, reflecting: Markov).
fn apply_normalized_adj(ball: &HoneycombBall, bmode: BoundaryMode, x: &[f64], y: &mut [f64]) {
    let inv24 = 1.0 / 24.0;
    for u in 0..ball.num_cells {
        let mut acc = 0.0f64;
        for a in 0..24 {
            match ball.neighbors[u][a] {
                Some(v) => acc += x[v],
                None => {
                    if bmode == BoundaryMode::Reflecting {
                        acc += x[u];
                    }
                }
            }
        }
        y[u] = acc * inv24;
    }
}

/// Apply one step of the 24*N coined Grover flip-flop walk U = S_ff (2 Pi_0 - I) on B_R.
fn apply_grover_walk_step(
    ball: &HoneycombBall,
    bmode: BoundaryMode,
    src: &[C64],
    dst: &mut [C64],
) {
    let n = ball.num_cells;
    for v in dst.iter_mut() {
        *v = C64::ZERO;
    }
    let inv12 = 1.0 / 12.0; // 2 / 24
    for u in 0..n {
        let base = u * 24;
        let mut sum = C64::ZERO;
        for a in 0..24 {
            sum = sum.add(src[base + a]);
        }
        let two_avg = sum.scale(inv12);
        for a in 0..24 {
            let post = two_avg.sub(src[base + a]);
            match ball.neighbors[u][a] {
                Some(v) => {
                    dst[v * 24 + opp_slot(a)] = post;
                }
                None => {
                    if bmode == BoundaryMode::Reflecting {
                        // Self-loop reflection makes S_refl an exact unitary involution (S_refl^2 = I)
                        dst[base + a] = post;
                    }
                }
            }
        }
    }
}

struct ResolventAngleSample {
    angle_rad: f64,
    im_resolvent: f64,
    re_resolvent: f64,
    poisson_density: f64,
}

struct BallU2Audit {
    label: String,
    num_cells: usize,
    walk_dim: usize,
    abs_adj_mu_max: f64,
    abs_u2_cos2e_max: f64,
    abs_u2_gap_frac_s1: f64,
    refl_adj_mu_max: f64,
    refl_u2_cos2e_max: f64,
    eta: f64,
    series_terms: usize,
    abs_series_tail_norm: f64,
    refl_series_tail_norm: f64,
    abs_poisson_at_gap_0: f64,
    abs_poisson_at_band_pi: f64,
    refl_poisson_at_gap_0: f64,
    refl_poisson_at_band_pi: f64,
    abs_gap_to_band_ratio: f64,
    refl_to_abs_gap_spike_ratio: f64,
    abs_resolvent_samples: Vec<ResolventAngleSample>,
    refl_resolvent_samples: Vec<ResolventAngleSample>,
}

/// Compute exact moments m_k = <e_0, (U^2)^k e_0> for k = 0..=max_k on the 24*N walk space,
/// then evaluate the exact convergent Laurent resolvent:
///   R(z) = <e_0, (U^2 - z I)^{-1} e_0> = -(1 / z) sum_{k=0}^{K} m_k z^{-k}
/// and Caratheodory/Poisson spectral density:
///   P(z) = (1 / (2 pi)) Re <e_0, (z + U^2)(z - U^2)^{-1} e_0> = (1 / (2 pi)) Re(1 + 2 sum_{k>=1} m_k z^{-k})
/// for z = (1 + eta) e^{i phi}.
fn compute_u2_moments(
    ball: &HoneycombBall,
    bmode: BoundaryMode,
    max_k: usize,
) -> (Vec<f64>, f64) {
    let dim = ball.num_cells * 24;
    let mut cur = vec![C64::ZERO; dim];
    let mut tmp = vec![C64::ZERO; dim];
    let mut nxt = vec![C64::ZERO; dim];
    let inv_sqrt24 = 1.0 / 24.0_f64.sqrt();
    for a in 0..24 {
        cur[a] = C64::new(inv_sqrt24, 0.0);
    }

    let mut moments = Vec::with_capacity(max_k + 1);
    moments.push(1.0); // k = 0: <e_0, e_0> = 1
    let mut last_norm = 1.0;

    for _k in 1..=max_k {
        apply_grover_walk_step(ball, bmode, &cur, &mut tmp);
        apply_grover_walk_step(ball, bmode, &tmp, &mut nxt);
        let mut ip = 0.0f64;
        for a in 0..24 {
            ip += inv_sqrt24 * nxt[a].re;
        }
        moments.push(ip);
        let mut nsq = 0.0f64;
        for v in &nxt {
            nsq += v.norm_sq();
        }
        last_norm = nsq.sqrt();
        std::mem::swap(&mut cur, &mut nxt);
    }
    (moments, last_norm)
}

fn eval_resolvent_from_moments(
    moments: &[f64],
    eta: f64,
    angles: &[f64],
) -> Vec<ResolventAngleSample> {
    let r = 1.0 + eta;
    let mut out = Vec::with_capacity(angles.len());
    for &ang in angles {
        let z = C64::from_angle(ang).scale(r);
        let z_inv = C64::ONE.div(z);
        let mut z_pow = C64::ONE; // z^{-k}
        let mut series = C64::ZERO; // sum_{k=0}^K m_k z^{-k}
        for &mk in moments {
            series = series.add(z_pow.scale(mk));
            z_pow = z_pow.mul(z_inv);
        }
        // R(z) = <e_0, (U^2 - z)^{-1} e_0> = -z^{-1} * series
        let res = z_inv.scale(-1.0).mul(series);
        // Caratheodory/Poisson kernel: (1/(2 pi)) Re(2 * series - 1)
        let poisson = (2.0 * series.re - 1.0) / (2.0 * PI);
        out.push(ResolventAngleSample {
            angle_rad: ang,
            im_resolvent: res.im,
            re_resolvent: res.re,
            poisson_density: poisson,
        });
    }
    out
}

fn audit_ball_u2(label: &str, ball: &HoneycombBall, mode: RunMode) -> BallU2Audit {
    let lanczos_steps = if ball.num_cells <= 30 {
        25
    } else if mode == RunMode::Full {
        48
    } else {
        32
    };

    let (abs_min, abs_max) = lanczos_extreme_eigs(ball.num_cells, lanczos_steps, |x, y| {
        apply_normalized_adj(ball, BoundaryMode::Absorbing, x, y);
    });
    let abs_mu_max = abs_min.abs().max(abs_max.abs());
    let abs_cos2e_max = 2.0 * abs_mu_max * abs_mu_max - 1.0;
    let abs_gap_frac = 2.0 * abs_mu_max.acos() / PI;

    let (refl_min, refl_max) = lanczos_extreme_eigs(ball.num_cells, lanczos_steps, |x, y| {
        apply_normalized_adj(ball, BoundaryMode::Reflecting, x, y);
    });
    let refl_mu_max = refl_min.abs().max(refl_max.abs());
    let refl_cos2e_max = 2.0 * refl_mu_max * refl_mu_max - 1.0;

    let rho_over_24 = RHO_CERT_NUM / (24.0 * RHO_CERT_DEN);
    assert!(
        abs_mu_max < rho_over_24,
        "{label}: absorbing mu_max={abs_mu_max} exceeded certified rho/24={rho_over_24}"
    );
    assert!(abs_cos2e_max < -0.5, "{label}: cos(2E) max >= -1/2");
    assert!(abs_gap_frac > 0.68, "{label}: U^2 gap frac <= 68%");
    assert!(
        (refl_mu_max - 1.0).abs() < 1e-10,
        "{label}: reflecting Markov control mu_max != 1.0 (got {refl_mu_max})"
    );

    let eta: f64 = 0.05;
    let max_k = if mode == RunMode::Full { 320usize } else { 220usize };
    let (abs_moments, abs_tail) = compute_u2_moments(ball, BoundaryMode::Absorbing, max_k);
    let (refl_moments, refl_tail) = compute_u2_moments(ball, BoundaryMode::Reflecting, max_k);
    let abs_tail_weighted = abs_tail / (1.0_f64 + eta).powi(max_k as i32);
    let refl_tail_weighted = refl_tail / (1.0_f64 + eta).powi(max_k as i32);
    assert!(abs_tail_weighted < 1e-3 && refl_tail_weighted < 1e-3);

    // Independent Szegedy check on k = 1 moment: <e_0, U^2 e_0> = 2 <e_0, T^2 e_0> - 1
    // Since T e_0 has weight 1/24 on each of the 24 depth-1 neighbors, <e_0, T^2 e_0> = 24 / 24^2 = 1/24
    // Therefore <e_0, U^2 e_0> = 2/24 - 1 = -11/12 = -0.9166666666666666 EXACTLY for both B_2 and B_3!
    let expected_m1 = -11.0 / 12.0;
    assert!(
        (abs_moments[1] - expected_m1).abs() < 1e-13,
        "{label}: exact Szegedy m_1 mismatch: {} vs {expected_m1}",
        abs_moments[1]
    );
    assert!(
        (refl_moments[1] - expected_m1).abs() < 1e-13,
        "{label}: exact reflecting m_1 mismatch: {} vs {expected_m1}",
        refl_moments[1]
    );

    let angles = [
        0.0,
        PI / 6.0,
        PI / 3.0,
        PI / 2.0,
        2.0 * PI / 3.0,
        5.0 * PI / 6.0,
        PI,
    ];
    let abs_samples = eval_resolvent_from_moments(&abs_moments, eta, &angles);
    let refl_samples = eval_resolvent_from_moments(&refl_moments, eta, &angles);

    let abs_p0 = abs_samples[0].poisson_density;
    let abs_ppi = abs_samples[angles.len() - 1].poisson_density;
    let refl_p0 = refl_samples[0].poisson_density;
    let refl_ppi = refl_samples[angles.len() - 1].poisson_density;
    assert!(
        abs_p0 < 0.05 && abs_ppi > 5.0 * abs_p0,
        "{label}: absorbing U^2 gap not open at phi=0: p0={abs_p0}, ppi={abs_ppi}"
    );
    assert!(
        refl_p0 > 2.0 * abs_p0,
        "{label}: reflecting control did not show gap spike at phi=0: refl={refl_p0}, abs={abs_p0}"
    );

    BallU2Audit {
        label: label.to_string(),
        num_cells: ball.num_cells,
        walk_dim: ball.num_cells * 24,
        abs_adj_mu_max: abs_mu_max,
        abs_u2_cos2e_max: abs_cos2e_max,
        abs_u2_gap_frac_s1: abs_gap_frac,
        refl_adj_mu_max: refl_mu_max,
        refl_u2_cos2e_max: refl_cos2e_max,
        eta,
        series_terms: max_k,
        abs_series_tail_norm: abs_tail_weighted,
        refl_series_tail_norm: refl_tail_weighted,
        abs_poisson_at_gap_0: abs_p0,
        abs_poisson_at_band_pi: abs_ppi,
        refl_poisson_at_gap_0: refl_p0,
        refl_poisson_at_band_pi: refl_ppi,
        abs_gap_to_band_ratio: abs_p0 / abs_ppi,
        refl_to_abs_gap_spike_ratio: refl_p0 / abs_p0,
        abs_resolvent_samples: abs_samples,
        refl_resolvent_samples: refl_samples,
    }
}

struct PartDSzegedyU2Audit {
    certified_rho_over_24: f64,
    certified_cos2e_upper: f64,
    certified_half_gap_s1_pct: f64,
    certified_full_u2_gap_s1_pct: f64,
    b2_audit: BallU2Audit,
    b3_audit: BallU2Audit,
}

fn run_part_d_szegedy_u2(
    b2: &HoneycombBall,
    b3: &HoneycombBall,
    mode: RunMode,
) -> PartDSzegedyU2Audit {
    let rho_over_24 = RHO_CERT_NUM / (24.0 * RHO_CERT_DEN);
    let cos2e_upper = 2.0 * rho_over_24 * rho_over_24 - 1.0;
    let alpha = rho_over_24.acos();
    let half_gap_pct = 100.0 * alpha / PI;
    let full_u2_gap_pct = 100.0 * (2.0 * alpha) / PI;
    assert!(cos2e_upper < -0.5);
    assert!(half_gap_pct > 34.0);
    assert!(full_u2_gap_pct > 68.0);

    let b2_audit = audit_ball_u2("B_2", b2, mode);
    let b3_audit = audit_ball_u2("B_3", b3, mode);

    PartDSzegedyU2Audit {
        certified_rho_over_24: rho_over_24,
        certified_cos2e_upper: cos2e_upper,
        certified_half_gap_s1_pct: half_gap_pct,
        certified_full_u2_gap_s1_pct: full_u2_gap_pct,
        b2_audit,
        b3_audit,
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION
// =================================================================================================

fn format_coin_rows(rows: &[CoinLeakageRow]) -> String {
    let mut s = String::from("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"alpha\": {:.6}, \"ct_sq\": {:.12}, \"cr_sq\": {:.12}, \"min_leakage_numeric\": {:.12}, \"min_leakage_formula\": {:.12}, \"unitarity_err\": {:.3e}}}{}\n",
            r.label, r.alpha, r.ct_sq, r.cr_sq, r.min_leakage_numeric, r.min_leakage_formula, r.unitarity_err, comma
        ));
    }
    s.push_str("    ]");
    s
}

fn format_samples(samples: &[ResolventAngleSample]) -> String {
    let mut s = String::from("[\n");
    for (idx, r) in samples.iter().enumerate() {
        let comma = if idx + 1 < samples.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"angle_rad\": {:.10}, \"im_resolvent\": {:.10}, \"re_resolvent\": {:.10}, \"poisson_density\": {:.10}}}{}\n",
            r.angle_rad, r.im_resolvent, r.re_resolvent, r.poisson_density, comma
        ));
    }
    s.push_str("      ]");
    s
}

fn format_ball_audit(b: &BallU2Audit) -> String {
    format!(
        "    {{\n\
      \"label\": \"{}\",\n\
      \"num_cells\": {},\n\
      \"walk_dim\": {},\n\
      \"abs_adj_mu_max\": {:.12},\n\
      \"abs_u2_cos2e_max\": {:.12},\n\
      \"abs_u2_gap_frac_s1\": {:.12},\n\
      \"refl_adj_mu_max\": {:.12},\n\
      \"refl_u2_cos2e_max\": {:.12},\n\
      \"eta\": {:.6},\n\
      \"series_terms\": {},\n\
      \"abs_series_tail_norm\": {:.3e},\n\
      \"refl_series_tail_norm\": {:.3e},\n\
      \"abs_poisson_at_gap_0\": {:.10},\n\
      \"abs_poisson_at_band_pi\": {:.10},\n\
      \"refl_poisson_at_gap_0\": {:.10},\n\
      \"refl_poisson_at_band_pi\": {:.10},\n\
      \"abs_gap_to_band_ratio\": {:.10},\n\
      \"refl_to_abs_gap_spike_ratio\": {:.10},\n\
      \"abs_resolvent_samples\": {},\n\
      \"refl_resolvent_samples\": {}\n\
    }}",
        b.label,
        b.num_cells,
        b.walk_dim,
        b.abs_adj_mu_max,
        b.abs_u2_cos2e_max,
        b.abs_u2_gap_frac_s1,
        b.refl_adj_mu_max,
        b.refl_u2_cos2e_max,
        b.eta,
        b.series_terms,
        b.abs_series_tail_norm,
        b.refl_series_tail_norm,
        b.abs_poisson_at_gap_0,
        b.abs_poisson_at_band_pi,
        b.refl_poisson_at_gap_0,
        b.refl_poisson_at_band_pi,
        b.abs_gap_to_band_ratio,
        b.refl_to_abs_gap_spike_ratio,
        format_samples(&b.abs_resolvent_samples),
        format_samples(&b.refl_resolvent_samples)
    )
}

fn run_pipeline(mode: RunMode) -> String {
    let t0 = Instant::now();
    let part_a = run_part_a_leakage_audit(mode);
    let transports = build_transports();
    let triality = audit_triality_and_plaquettes(&transports);
    let b2 = build_honeycomb_ball(1, &transports);
    let b3 = build_honeycomb_ball(2, &transports);
    assert_eq!(b2.num_cells, 25);
    assert_eq!(b3.num_cells, 481);

    let part_b = run_part_b_multi_axis_scan(&b2, &b3, mode);
    let part_c = run_part_c_transfer_l2_audit(mode);
    let part_d = run_part_d_szegedy_u2(&b2, &b3, mode);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut scan_json = String::from("[\n");
    for (idx, r) in part_b.scan_rows.iter().enumerate() {
        let comma = if idx + 1 < part_b.scan_rows.len() { "," } else { "" };
        scan_json.push_str(&format!(
            "      {{\"theta_rad\": {:.10}, \"tau\": {:.10}, \"b2_s12_norm\": {:.10}, \"b2_s4_norm\": {:.10}, \"b2_s12_cheb_norm\": {:.10}, \"b3_s12_norm\": {:.10}, \"b3_s4_norm\": {:.10}, \"b3_s12_cheb_norm\": {:.10}}}{}\n",
            r.theta_rad, r.tau, r.b2_s12_norm, r.b2_s4_norm, r.b2_s12_cheb_norm, r.b3_s12_norm, r.b3_s4_norm, r.b3_s12_cheb_norm, comma
        ));
    }
    scan_json.push_str("    ]");

    let mut symp_json = String::from("[\n");
    for (idx, r) in part_c.symplectic_probes.iter().enumerate() {
        let comma = if idx + 1 < part_c.symplectic_probes.len() { "," } else { "" };
        symp_json.push_str(&format!(
            "      {{\"theta_rad\": {:.10}, \"cos_p\": {:.10}, \"steps_n\": {}, \"q_initial\": {:.10}, \"q_max_drift\": {:.3e}, \"min_vec_norm_sq\": {:.10}, \"certified_lower_bound\": {:.10}, \"strict_lower_bound_holds\": {}}}{}\n",
            r.theta_rad, r.cos_p, r.steps_n, r.q_initial, r.q_max_drift, r.min_vec_norm_sq, r.certified_lower_bound, r.strict_lower_bound_holds, comma
        ));
    }
    symp_json.push_str("    ]");

    format!(
        "{{\n\
  \"mode\": \"{}\",\n\
  \"elapsed_ms\": {:.3},\n\
  \"part_a_clique_leakage_audit\": {{\n\
    \"triangles_count\": {},\n\
    \"four_cliques_count\": {},\n\
    \"all_96_cliques_identical_bare_u\": {},\n\
    \"all_96_cliques_identical_q3\": {},\n\
    \"torus_grid_per_axis\": {},\n\
    \"torus_grid_total_coins\": {},\n\
    \"torus_grid_above_threshold_count\": {},\n\
    \"torus_grid_counterexamples\": {},\n\
    \"torus_grid_max_formula_diff\": {:.3e},\n\
    \"torus_grid_min_leakage_above_threshold\": {:.12},\n\
    \"landmarks\": {},\n\
    \"interpolation_sweep\": {}\n\
  }},\n\
  \"part_b_triality_and_multi_axis_scan\": {{\n\
    \"triality_frame_sizes\": [{}, {}, {}],\n\
    \"triality_disjoint_cover_24\": {},\n\
    \"triality_within_frame_orth_ok\": {},\n\
    \"cross_frame_plaquettes_verified\": {},\n\
    \"all_60deg_cross_frame\": {},\n\
    \"f12_kesten_bound\": {:.12},\n\
    \"f12_kesten_lt_two_fifths\": {},\n\
    \"b2_cells\": {},\n\
    \"b2_shells\": {:?},\n\
    \"b3_cells\": {},\n\
    \"b3_shells\": {:?},\n\
    \"theta_4_rad\": {:.12},\n\
    \"chebyshev_degree\": {},\n\
    \"b3_s12_norm_at_theta4\": {:.10},\n\
    \"b3_s4_norm_at_theta4\": {:.10},\n\
    \"b3_strict_compression_all_pos_theta\": {},\n\
    \"scan_rows\": {}\n\
  }},\n\
  \"part_c_bare_u_l2_transfer_audit\": {{\n\
    \"parabolic_const_mode_norm_sq_at_100\": {:.10},\n\
    \"parabolic_growth_mode_norm_sq_at_100\": {:.10},\n\
    \"parabolic_formula_max_err\": {:.3e},\n\
    \"all_symplectic_bounds_hold\": {},\n\
    \"symplectic_probes\": {}\n\
  }},\n\
  \"part_d_u2_szegedy_gap_and_resolvent\": {{\n\
    \"certified_rho_over_24\": {:.12},\n\
    \"certified_cos2e_upper\": {:.12},\n\
    \"certified_half_gap_s1_pct\": {:.10},\n\
    \"certified_full_u2_gap_s1_pct\": {:.10},\n\
    \"b2_audit\": {},\n\
    \"b3_audit\": {}\n\
  }}\n\
}}\n",
        mode.as_str(),
        elapsed_ms,
        part_a.triangles_count,
        part_a.four_cliques_count,
        part_a.all_96_cliques_identical_bare_u,
        part_a.all_96_cliques_identical_q3,
        part_a.torus_grid_per_axis,
        part_a.torus_grid_total_coins,
        part_a.torus_grid_above_threshold_count,
        part_a.torus_grid_counterexamples,
        part_a.torus_grid_max_formula_diff,
        part_a.torus_grid_min_leakage_above_threshold,
        format_coin_rows(&part_a.landmarks),
        format_coin_rows(&part_a.interpolation_sweep),
        triality.frame_sizes[0],
        triality.frame_sizes[1],
        triality.frame_sizes[2],
        triality.disjoint_cover_24,
        triality.within_frame_orth_ok,
        triality.cross_frame_plaquettes_verified,
        triality.all_60deg_cross_frame,
        triality.f12_kesten_bound,
        triality.f12_kesten_lt_two_fifths,
        part_b.b2_cells,
        part_b.b2_shells,
        part_b.b3_cells,
        part_b.b3_shells,
        part_b.theta_4_rad,
        part_b.chebyshev_degree,
        part_b.b3_s12_norm_at_theta4,
        part_b.b3_s4_norm_at_theta4,
        part_b.b3_strict_compression_all_pos_theta,
        scan_json,
        part_c.parabolic_const_mode_norm_sq_at_100,
        part_c.parabolic_growth_mode_norm_sq_at_100,
        part_c.parabolic_formula_max_err,
        part_c.all_symplectic_bounds_hold,
        symp_json,
        part_d.certified_rho_over_24,
        part_d.certified_cos2e_upper,
        part_d.certified_half_gap_s1_pct,
        part_d.certified_full_u2_gap_s1_pct,
        format_ball_audit(&part_d.b2_audit),
        format_ball_audit(&part_d.b3_audit),
    )
}

fn main() {
    let cfg = parse_args();
    let json = run_pipeline(cfg.mode);
    if let Some(path) = cfg.out_path {
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes())
            .expect("failed to write output JSON");
        eprintln!("wrote {} bytes to {}", json.len(), path);
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part_a_exact_clique_leakage_threshold() {
        let audit = run_part_a_leakage_audit(RunMode::Smoke);
        assert_eq!(audit.triangles_count, 96);
        assert_eq!(audit.four_cliques_count, 0);
        assert_eq!(audit.torus_grid_counterexamples, 0);
        assert!(audit.all_96_cliques_identical_bare_u);
        assert!(audit.all_96_cliques_identical_q3);
        // Bare U has exact |c_t|^2 = 1/4 and min leakage = 1/4
        let bare = audit
            .landmarks
            .iter()
            .find(|r| r.label == "bare_u")
            .expect("missing bare_u");
        assert!((bare.ct_sq - 0.25).abs() < 1e-13);
        assert!((bare.min_leakage_numeric - 0.25).abs() < 1e-13);
        // Q_3 threshold has exact |c_t|^2 = 1/36 and min leakage = 0
        let q3 = audit
            .landmarks
            .iter()
            .find(|r| r.label == "q3_breather_threshold")
            .expect("missing q3");
        assert!((q3.ct_sq - 1.0 / 36.0).abs() < 1e-13);
        assert!(q3.min_leakage_numeric.abs() < 1e-13);
    }

    #[test]
    fn test_triality_balls_multi_axis_and_u2_gap() {
        let transports = build_transports();
        let tri = audit_triality_and_plaquettes(&transports);
        assert_eq!(tri.cross_frame_plaquettes_verified, 192);
        assert!(tri.f12_kesten_lt_two_fifths);

        let b2 = build_honeycomb_ball(1, &transports);
        let b3 = build_honeycomb_ball(2, &transports);
        assert_eq!(b2.num_cells, 25);
        assert_eq!(b2.shell_counts, vec![1, 24]);
        assert_eq!(b3.num_cells, 481);
        assert_eq!(b3.shell_counts, vec![1, 24, 456]);

        let scan = run_part_b_multi_axis_scan(&b2, &b3, RunMode::Smoke);
        assert!(scan.b3_strict_compression_all_pos_theta);
        assert!(scan.b3_s12_norm_at_theta4 < 1.0);

        let l2 = run_part_c_transfer_l2_audit(RunMode::Smoke);
        assert!(l2.all_symplectic_bounds_hold);

        let u2 = run_part_d_szegedy_u2(&b2, &b3, RunMode::Smoke);
        assert!(u2.certified_cos2e_upper < -0.5);
        assert!(u2.certified_half_gap_s1_pct > 34.0);
        assert!(u2.b3_audit.abs_adj_mu_max < u2.certified_rho_over_24);
        assert!(u2.b3_audit.refl_to_abs_gap_spike_ratio > 2.0);
    }
}
