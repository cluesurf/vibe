use std::collections::HashSet;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::thread;

// =================================================================================================
// Dynamical QEC, Finite-Density Bare-U Obstruction, Octahedral GF(3) Gauge QCA, Primitive Flux
// Selection, Curved 4D Regge Backreaction, and Master Physics Ledger Partition
//
//   Part 1: Exact 23 x 48 [[24, 1, 8]]_3 holographic stabilizer matrix over GF(3) (hcBulk23),
//           full 6-layer-type bare-U classification (Phi_odd, literal Eisenstein halfCoin2 D,
//           K, M_pair code-space identity vs 5/23 global preservation / 18/23 breaking, M_meet
//           role-spin DFS commutation, fixed-point-free stream S), and nontrivial 20-step det=+1
//           W(F_4)^+ code-preserving symplectic automorphism cycle (distinct from bare U and from
//           measurement-induced Hastings-Haah Floquet codes) with exact GF(3)-rank Page tent checks.
//   Part 1b (Theorem 3): Direct 24-slot Fock verification of k >= 3 occupancy M_pair freeze across
//           k = 3, 4, 5, 6, k = 2 active-M_pair positive control, and Z_2^{48} / Z_2^{216} line-
//           parity conservation across arbitrary-density configurations plus single-hop negative control.
//   Part 2: Exact closed 3D octahedral complex (6 vertices, 12 edges, 8 outward-oriented faces,
//           1-skeleton cycle rank 7, closed-complex H_1(S^2) = 0, rank d1 = 5, rank d2 = 7),
//           deterministic multithreaded GF(3)^{12} Bianchi & gauge-invariance sweep, deterministic
//           sampled Gauss checks across all 8 plaquette shifts and 12 covariant hops plus negative
//           controls, genuine 6-vertex 4-matching static background-field gauge-covariant unitary
//           QCA U_oct(A) with Aharonov-Bohm interference & pure-gauge null control, buCovHop2(pi/6)
//           corner transport (1/16), and Z_n minimal magnetic plaquette holonomy gap scaling.
//   Part 3: Witten-odd primitive flux selection E_flux(n) = n^2 over n in [0..5] linked to the
//           T^4_{D_4} / Z_3 orbifold index (unique minimizer |n| = 1, gap 8.0 to n = 3, 3 families,
//           plus explicit negative controls at n in {0, 2, 3, 4}).
//   Part 4: Genuine curved 4D edge-length perturbation Regge solver on the 16-simplex, 32-edge,
//           24-hinge 16-cell star via exact 4 x 4 metric Gram matrices G(l), central-difference
//           32 x 32 Regge Hessian R, off-shell linearized Bianchi ||J^T R|| < 1e-10 and
//           ||J^T E(l_curved)|| < 1e-10, 4D Ricci-flat Weyl vacuum curvature, gauge-fixed KKT +
//           nonlinear Newton-Regge solver for conserved mass vs non-conserved force negative control,
//           and 3D traceless Peters-Mathews binary quadrupole power vs static sphere control.
//   Part 5: Explicit 41-item physics domain ledger classified into four disjoint categories
//           (6 + 20 + 11 + 4 = 41) with counts derived directly from the ledger table.
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: --mode smoke|full [--out <path>] [--threads <n>]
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
    out_path: String,
    threads: usize,
}

fn parse_args_from(args: &[String]) -> Result<Config, String> {
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;
    let mut threads_override: Option<usize> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("error: --mode requires an argument (smoke|full)".to_string());
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        return Err(format!(
                            "error: invalid --mode '{other}', expected 'smoke' or 'full'"
                        ));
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
            "--threads" => {
                if i + 1 >= args.len() {
                    return Err("error: --threads requires a positive integer".to_string());
                }
                i += 1;
                match args[i].parse::<usize>() {
                    Ok(n) if n >= 1 => threads_override = Some(n),
                    _ => {
                        return Err(format!("error: invalid --threads value '{}'", args[i]));
                    }
                }
            }
            unknown => {
                return Err(format!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full [--out <path>] [--threads <n>]"
                ));
            }
        }
        i += 1;
    }

    let mode = mode.ok_or_else(|| "error: missing required --mode smoke|full".to_string())?;
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    let default_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let threads = threads_override.unwrap_or(default_threads).max(1);

    Ok(Config {
        mode,
        out_path,
        threads,
    })
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    match parse_args_from(&args) {
        Ok(cfg) => cfg,
        Err(msg) => {
            eprintln!("{msg}");
            process::exit(2);
        }
    }
}

// =================================================================================================
// COMPLEX ARITHMETIC & JSON FORMATTING HELPERS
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
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self::new(theta.cos(), theta.sin())
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float encountered in JSON output");
    let clean = if x == 0.0 { 0.0 } else { x };
    format!("{clean:?}")
}

fn fmt_usize_vec(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

// =================================================================================================
// PART 1: EXACT GF(3) [[24, 1, 8]]_3 HOLOGRAPHIC QEC & W(F_4)^+ SYMPLECTIC AUTOMORPHISM
// =================================================================================================

type Vec48 = [[u8; 24]; 2];
type LineVec = [[u8; 12]; 2];

// Exact 12 antipodal lines on the 24-cell (matching Vibe.HolographicCode).
const HC_LINE_OF: [usize; 24] = [
    0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
];
const HC_SIGN_OF: [u8; 24] = [
    1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
];
const HC_LINE_REP: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];
const HC_OPP_REP: [usize; 12] = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22];

// Exact 3-frame decomposition of the 24-cell roots.
const HC_FRAME_OF: [usize; 24] = [
    0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0,
];

// Exact 4 Bourbaki W(F_4) simple reflection permutations s_0..s_3 on Fin 24.
const HC_WF4_PERM: [[usize; 24]; 4] = [
    [
        4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19,
    ],
    [
        0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23,
    ],
    [
        0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22,
    ],
    [
        0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2,
    ],
];

// Canonical S_3-triality local-Clifford homomorphism W(F_4) -> GL_2(3): [a00, a01, a10, a11].
const HC_CLIFF_GEN: [[u8; 4]; 4] = [
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 2],
    [1, 1, 0, 2],
];

fn hc_opp_slot(r: usize) -> usize {
    let l = HC_LINE_OF[r];
    if r == HC_LINE_REP[l] {
        HC_OPP_REP[l]
    } else {
        HC_LINE_REP[l]
    }
}

fn hc_lift_even(v: &LineVec) -> Vec48 {
    let mut out = [[0u8; 24]; 2];
    for p in 0..2 {
        for r in 0..24 {
            out[p][r] = v[p][HC_LINE_OF[r]] % 3;
        }
    }
    out
}

fn hc_lift_odd(v: &LineVec) -> Vec48 {
    let mut out = [[0u8; 24]; 2];
    for p in 0..2 {
        for r in 0..24 {
            out[p][r] = (HC_SIGN_OF[r] * v[p][HC_LINE_OF[r]]) % 3;
        }
    }
    out
}

fn hc_w9_lines() -> [LineVec; 9] {
    let mut lines = [[[0u8; 12]; 2]; 9];
    // Row 0
    lines[0][0][0] = 1;
    lines[0][0][1] = 2;
    lines[0][1][10] = 2;
    lines[0][1][11] = 1;
    // Row 1
    lines[1][0][2] = 1;
    lines[1][0][3] = 2;
    lines[1][1][8] = 2;
    lines[1][1][9] = 1;
    // Row 2
    lines[2][0][4] = 1;
    lines[2][0][5] = 2;
    lines[2][1][6] = 2;
    lines[2][1][7] = 1;
    // Row 3
    lines[3][0][6] = 1;
    lines[3][0][7] = 2;
    lines[3][1][5] = 2;
    lines[3][1][6] = 2;
    lines[3][1][7] = 2;
    // Row 4
    lines[4][0][8] = 1;
    lines[4][0][9] = 2;
    lines[4][1][3] = 2;
    lines[4][1][8] = 2;
    lines[4][1][9] = 2;
    // Row 5
    lines[5][0][10] = 1;
    lines[5][0][11] = 2;
    lines[5][1][1] = 2;
    lines[5][1][10] = 2;
    lines[5][1][11] = 2;
    // Row 6
    lines[6][1][0] = 1;
    lines[6][1][1] = 1;
    lines[6][1][10] = 2;
    lines[6][1][11] = 2;
    // Row 7
    lines[7][1][2] = 1;
    lines[7][1][3] = 1;
    lines[7][1][8] = 2;
    lines[7][1][9] = 2;
    // Row 8
    lines[8][1][4] = 1;
    lines[8][1][5] = 1;
    lines[8][1][6] = 2;
    lines[8][1][7] = 2;
    lines
}

fn hc_lvm_lines() -> [LineVec; 12] {
    let mut lines = [[[0u8; 12]; 2]; 12];
    // Pure-X rows 0..8
    lines[0][0][0] = 1;
    lines[0][0][5] = 2;
    lines[0][0][9] = 2;
    lines[0][0][10] = 2;
    lines[0][0][11] = 1;

    lines[1][0][1] = 1;
    lines[1][0][5] = 2;
    lines[1][0][9] = 1;

    lines[2][0][2] = 1;
    lines[2][0][5] = 2;
    lines[2][0][10] = 2;

    lines[3][0][3] = 1;
    lines[3][0][5] = 2;
    lines[3][0][11] = 1;

    lines[4][0][4] = 1;
    lines[4][0][5] = 2;
    lines[4][0][10] = 2;
    lines[4][0][11] = 1;

    lines[5][0][6] = 1;
    lines[5][0][9] = 2;
    lines[5][0][10] = 2;

    lines[6][0][7] = 1;
    lines[6][0][9] = 2;
    lines[6][0][11] = 1;

    lines[7][0][8] = 1;
    lines[7][0][9] = 2;
    lines[7][0][10] = 2;
    lines[7][0][11] = 1;

    // Pure-Z rows 8..12
    lines[8][1][0] = 1;
    lines[8][1][3] = 1;
    lines[8][1][5] = 1;
    lines[8][1][7] = 1;
    lines[8][1][9] = 1;
    lines[8][1][10] = 2;

    lines[9][1][1] = 1;
    lines[9][1][3] = 1;
    lines[9][1][5] = 1;
    lines[9][1][6] = 2;
    lines[9][1][8] = 2;
    lines[9][1][10] = 2;

    lines[10][1][2] = 1;
    lines[10][1][3] = 2;
    lines[10][1][6] = 1;
    lines[10][1][7] = 2;
    lines[10][1][10] = 1;
    lines[10][1][11] = 1;

    lines[11][1][4] = 1;
    lines[11][1][5] = 2;
    lines[11][1][8] = 1;
    lines[11][1][9] = 2;
    lines[11][1][10] = 1;
    lines[11][1][11] = 2;

    lines
}

fn build_hc_bulk23() -> Vec<Vec48> {
    let mut rows = Vec::with_capacity(23);
    let mut all_x = [[0u8; 24]; 2];
    let mut all_z = [[0u8; 24]; 2];
    for r in 0..24 {
        all_x[0][r] = 1;
        all_z[1][r] = 1;
    }
    rows.push(all_x);
    rows.push(all_z);

    let w9 = hc_w9_lines();
    for line in &w9 {
        rows.push(hc_lift_even(line));
    }
    let lvm = hc_lvm_lines();
    for line in &lvm {
        rows.push(hc_lift_odd(line));
    }
    rows
}

fn build_hc_xl_frame() -> Vec48 {
    let mut v = [[0u8; 24]; 2];
    for r in 0..24 {
        v[0][r] = match HC_FRAME_OF[r] {
            0 => 1,
            1 => 2,
            _ => 0,
        };
    }
    v
}

fn build_hc_pure24() -> Vec<Vec48> {
    let mut rows = build_hc_bulk23();
    rows.push(build_hc_xl_frame());
    rows
}

fn hc_symp48(u: &Vec48, v: &Vec48) -> u8 {
    let mut acc = 0usize;
    for r in 0..24 {
        acc += (u[0][r] as usize) * (v[1][r] as usize)
            + 2 * (u[1][r] as usize) * (v[0][r] as usize);
    }
    (acc % 3) as u8
}

fn hc_act_wf4(k: usize, v: &Vec48) -> Vec48 {
    let [a00, a01, a10, a11] = HC_CLIFF_GEN[k];
    let perm = &HC_WF4_PERM[k];
    let mut out = [[0u8; 24]; 2];
    for r in 0..24 {
        let src = perm[r];
        let x = v[0][src] as usize;
        let z = v[1][src] as usize;
        out[0][r] = (((a00 as usize) * x + (a01 as usize) * z) % 3) as u8;
        out[1][r] = (((a10 as usize) * x + (a11 as usize) * z) % 3) as u8;
    }
    out
}

fn hc_act_word(word: &[usize], v: &Vec48) -> Vec48 {
    let mut cur = *v;
    for &k in word {
        cur = hc_act_wf4(k, &cur);
    }
    cur
}

fn hc_mat2_mul(a: [u8; 4], b: [u8; 4]) -> [u8; 4] {
    [
        ((a[0] as usize * b[0] as usize + a[1] as usize * b[2] as usize) % 3) as u8,
        ((a[0] as usize * b[1] as usize + a[1] as usize * b[3] as usize) % 3) as u8,
        ((a[2] as usize * b[0] as usize + a[3] as usize * b[2] as usize) % 3) as u8,
        ((a[2] as usize * b[1] as usize + a[3] as usize * b[3] as usize) % 3) as u8,
    ]
}

fn hc_mat2_det(a: [u8; 4]) -> u8 {
    ((a[0] as usize * a[3] as usize + 2 * a[1] as usize * a[2] as usize) % 3) as u8
}

/// Exact preservation predicate of bare M_pair(zeta_18) on a GF(3)^48 stabilizer row:
/// pure-Z (X-part vanishes everywhere) and constant antipodal-line Z-sum across all 12 lines.
fn bare_m_pair_preserves(v: &Vec48) -> bool {
    let pure_z = (0..24).all(|r| v[0][r] % 3 == 0);
    if !pure_z {
        return false;
    }
    let s0 = (v[1][HC_LINE_REP[0]] + v[1][HC_OPP_REP[0]]) % 3;
    (0..12).all(|l| (v[1][HC_LINE_REP[l]] + v[1][HC_OPP_REP[l]]) % 3 == s0)
}

fn flatten_vec48(v: &Vec48) -> Vec<u8> {
    let mut out = Vec::with_capacity(48);
    out.extend_from_slice(&v[0]);
    out.extend_from_slice(&v[1]);
    out
}

/// In-place Reduced Row Echelon Form over GF(3), returning pivot column indices.
fn gf3_rref(rows: &mut [Vec<u8>]) -> Vec<usize> {
    if rows.is_empty() {
        return Vec::new();
    }
    let nrows = rows.len();
    let ncols = rows[0].len();
    let mut pivots = Vec::new();
    let mut prow = 0usize;

    for col in 0..ncols {
        if prow >= nrows {
            break;
        }
        let mut found = None;
        for (r, row) in rows.iter().enumerate().skip(prow) {
            if row[col] % 3 != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(r_idx) = found else {
            continue;
        };
        rows.swap(prow, r_idx);
        let pval = rows[prow][col] % 3;
        if pval == 2 {
            for val in &mut rows[prow] {
                *val = (*val * 2) % 3;
            }
        }
        let pivot_snapshot = rows[prow].clone();
        for (r, row) in rows.iter_mut().enumerate() {
            if r == prow {
                continue;
            }
            let fac = row[col] % 3;
            if fac != 0 {
                let mult = (3 - fac) % 3;
                for (dst, &src) in row.iter_mut().zip(pivot_snapshot.iter()) {
                    *dst = (*dst + mult * src) % 3;
                }
            }
        }
        pivots.push(col);
        prow += 1;
    }
    pivots
}

fn gf3_in_span(rref_basis: &[Vec<u8>], pivots: &[usize], vec: &[u8]) -> bool {
    let mut rem: Vec<u8> = vec.iter().map(|&x| x % 3).collect();
    for (row_idx, &pcol) in pivots.iter().enumerate() {
        let fac = rem[pcol] % 3;
        if fac != 0 {
            let mult = (3 - fac) % 3;
            for (dst, &src) in rem.iter_mut().zip(rref_basis[row_idx].iter()) {
                *dst = (*dst + mult * src) % 3;
            }
        }
    }
    rem.iter().all(|&x| x % 3 == 0)
}

fn gf3_rank_on_sites(rows: &[Vec48], sites: &[usize]) -> usize {
    if sites.is_empty() {
        return 0;
    }
    let mut mat: Vec<Vec<u8>> = rows
        .iter()
        .map(|row| {
            let mut v = Vec::with_capacity(2 * sites.len());
            for &s in sites {
                v.push(row[0][s] % 3);
                v.push(row[1][s] % 3);
            }
            v
        })
        .collect();
    gf3_rref(&mut mat).len()
}

fn check_qutrit_page_tent_bounds(pure24: &[Vec48]) -> bool {
    let ln3 = 3.0_f64.ln();
    for k in 0..=24 {
        let sites_a: Vec<usize> = (0..k).collect();
        let sites_b: Vec<usize> = (k..24).collect();
        let rank_a = gf3_rank_on_sites(pure24, &sites_a);
        let rank_b = gf3_rank_on_sites(pure24, &sites_b);
        if rank_a < k || rank_b < (24 - k) {
            return false;
        }
        let ent_a_qutrits = rank_a - k;
        let ent_b_qutrits = rank_b - (24 - k);
        let tent_cap = k.min(24 - k);
        if ent_a_qutrits != ent_b_qutrits || ent_a_qutrits > tent_cap {
            return false;
        }
        let s_a = (ent_a_qutrits as f64) * ln3;
        let s_cap = (tent_cap as f64) * ln3;
        if s_a < 0.0 || s_a > s_cap + 1e-12 {
            return false;
        }
        if (k == 0 || k == 24) && ent_a_qutrits != 0 {
            return false;
        }
        // [[24, 0, 6]]_3 is 5-uniform: every subsystem of size k <= 5 is maximally mixed.
        if k <= 5 && ent_a_qutrits != k {
            return false;
        }
    }
    true
}

fn mat2_mul(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            let mut sum = C64::ZERO;
            for k in 0..2 {
                sum = sum.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = sum;
        }
    }
    out
}

fn mat2_frob_norm_diff(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> f64 {
    let mut sum_sq = 0.0;
    for i in 0..2 {
        for j in 0..2 {
            sum_sq += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    sum_sq.sqrt()
}

fn mat4_mul_c64_helper(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> [[C64; 4]; 4] {
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut sum = C64::ZERO;
            for k in 0..4 {
                sum = sum.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = sum;
        }
    }
    out
}

fn mat4_frob_norm_diff(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> f64 {
    let mut sum_sq = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            sum_sq += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    sum_sq.sqrt()
}

struct QecClassificationResult {
    hc_bulk_total_stabilizers: usize,
    m_pair_preserved: usize,
    m_pair_broken: usize,
    m_pair_code_space_identity: bool,
    m_pair_sole_pair_nonzero_z_syndrome_count: usize,
    half_coin_d_commutes_with_z: bool,
    half_coin_d_commutes_with_uniform_z: bool,
    half_coin_d_breaks_odd_lift_z: bool,
    six_layer_types_classified: usize,
    phi_odd_commutes_with_z: bool,
    phi_odd_breaks_x: bool,
    bounce_k_commutes_with_uniform_z: bool,
    bounce_k_breaks_odd_lift_z: bool,
    role_meet_m_meet_commutes_with_role_spin: bool,
    stream_s_fixed_points_on_24cell: usize,
    wf4_automorphism_cycle_preserved: usize,
    wf4_automorphism_cycle_syndrome_leakage: f64,
    wf4_automorphism_cycle_nontrivial_action: bool,
    wf4_automorphism_cycle_moved_stabilizers: usize,
    wf4_automorphism_page_entropy_checks_passed: bool,
}

fn compute_qec_8layer_classification() -> QecClassificationResult {
    let bulk23 = build_hc_bulk23();
    let total = bulk23.len();

    // Verify isotropy and full GF(3) rank 23 of hcBulk23.
    for i in 0..total {
        for j in 0..total {
            assert_eq!(
                hc_symp48(&bulk23[i], &bulk23[j]),
                0,
                "hcBulk23 must be strictly isotropic"
            );
        }
    }
    let mut rref_bulk: Vec<Vec<u8>> = bulk23.iter().map(flatten_vec48).collect();
    let pivots_bulk = gf3_rref(&mut rref_bulk);
    assert_eq!(pivots_bulk.len(), 23, "hcBulk23 must have full GF(3) rank 23");

    // 1. M_pair global operator commutation vs s = 0 code-space identity.
    //    Global commutation preserves 5/23 stabilizers and breaks 18/23 on excited pair sectors;
    //    on the s = 0 code subspace C, every sole-pair dock carries nonzero Z^{otimes 24} charge
    //    syndrome (2t != 0 mod 3), so no codeword has support there and M_pair acts as identity on C.
    let mut m_pair_preserved = 0usize;
    let mut m_pair_broken = 0usize;
    for row in &bulk23 {
        if bare_m_pair_preserves(row) {
            m_pair_preserved += 1;
        } else {
            m_pair_broken += 1;
        }
    }
    let mut m_pair_sole_pair_nonzero_z_syndrome_count = 0usize;
    for l in 0..12 {
        for tone in [1u8, 2u8] {
            let mut dock_x = [0u8; 24];
            dock_x[HC_LINE_REP[l]] = tone;
            dock_x[HC_OPP_REP[l]] = tone;
            let z_syndrome: usize = (0..24)
                .map(|r| (bulk23[1][1][r] as usize) * (dock_x[r] as usize))
                .sum::<usize>()
                % 3;
            if z_syndrome != 0 {
                m_pair_sole_pair_nonzero_z_syndrome_count += 1;
            }
        }
    }
    let m_pair_code_space_identity = m_pair_sole_pair_nonzero_z_syndrome_count == 24;
    assert!(
        m_pair_code_space_identity,
        "all 24 sole-pair docks must carry nonzero Z^{{otimes 24}} syndrome"
    );

    // 2. Literal Eisenstein half-coin D = (1/2)[[2+omega, -omega], [-omega, 2+omega]]
    //    (|D_00|^2 = 3/4, |D_01|^2 = 1/4) checked against all diag(omega^a, omega^b) in ZMod 3.
    let sqrt3 = 3.0_f64.sqrt();
    let omega = C64::new(-0.5, sqrt3 * 0.5);
    let omega2 = C64::new(-0.5, -sqrt3 * 0.5);
    let zeta6 = C64::new(0.5, sqrt3 * 0.5);
    let omega_pows = [C64::ONE, omega, omega2];

    let d_diag = C64::new(0.75, sqrt3 * 0.25); // (2 + omega) / 2
    let d_off = C64::new(0.25, -sqrt3 * 0.25); // -omega / 2
    assert!((d_diag.norm_sq() - 0.75).abs() < 1e-14);
    assert!((d_off.norm_sq() - 0.25).abs() < 1e-14);
    let half_coin_d = [[d_diag, d_off], [d_off, d_diag]];
    let d_dag = [
        [d_diag.conj(), d_off.conj()],
        [d_off.conj(), d_diag.conj()],
    ];
    let id2 = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]];
    assert!(
        mat2_frob_norm_diff(mat2_mul(d_dag, half_coin_d), id2) < 1e-14,
        "literal half-coin D must be unitary"
    );
    let mut d_comm_uniform = true;
    let mut d_breaks_odd = true;
    for a in 0..3 {
        for b in 0..3 {
            let z_ab = [[omega_pows[a], C64::ZERO], [C64::ZERO, omega_pows[b]]];
            let comm = mat2_frob_norm_diff(
                mat2_mul(half_coin_d, z_ab),
                mat2_mul(z_ab, half_coin_d),
            );
            if a == b {
                if comm > 1e-12 {
                    d_comm_uniform = false;
                }
            } else if comm < 0.5 {
                d_breaks_odd = false;
            }
        }
    }
    let pauli_z = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]];
    let comm_frob = mat2_frob_norm_diff(
        mat2_mul(half_coin_d, pauli_z),
        mat2_mul(pauli_z, half_coin_d),
    );
    let half_coin_d_commutes_with_z = comm_frob <= 1e-12;

    // 3. Remaining beat layers: K (opposite-sign antipodal bounce), Phi_odd (4-body diagonal
    //    chiral phase), and M_meet (like-sign role-spin DFS meeting).
    let neg_one = C64::new(-1.0, 0.0);
    let bounce_k = [[C64::ZERO, neg_one], [neg_one, C64::ZERO]];
    assert!(mat2_frob_norm_diff(mat2_mul(bounce_k, bounce_k), id2) < 1e-14);
    let mut k_comm_uniform = true;
    let mut k_breaks_odd = true;
    for a in 0..3 {
        for b in 0..3 {
            let z_ab = [[omega_pows[a], C64::ZERO], [C64::ZERO, omega_pows[b]]];
            let comm = mat2_frob_norm_diff(mat2_mul(bounce_k, z_ab), mat2_mul(z_ab, bounce_k));
            if a == b {
                if comm > 1e-12 {
                    k_comm_uniform = false;
                }
            } else if comm < 1.0 {
                k_breaks_odd = false;
            }
        }
    }

    let phi_odd_mat = [[C64::ONE, C64::ZERO], [C64::ZERO, zeta6]];
    let flip_x2 = [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]];
    let mut phi_odd_comm_z = true;
    for a in 0..3 {
        for b in 0..3 {
            let z_ab = [[omega_pows[a], C64::ZERO], [C64::ZERO, omega_pows[b]]];
            if mat2_frob_norm_diff(mat2_mul(phi_odd_mat, z_ab), mat2_mul(z_ab, phi_odd_mat)) > 1e-12
            {
                phi_odd_comm_z = false;
            }
        }
    }
    let phi_odd_breaks_x =
        mat2_frob_norm_diff(mat2_mul(phi_odd_mat, flip_x2), mat2_mul(flip_x2, phi_odd_mat)) > 0.5;

    // Exact 4 x 4 two-role meeting M_meet on {|00>, |01>, |10>, |11>} vs collective role spin.
    let meet_keep = C64::new(zeta6.re * 0.5, zeta6.im * 0.5);
    let meet_swap = C64::new((omega.re - 1.0) * 0.5, omega.im * 0.5);
    let m_meet = [
        [omega, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ZERO, meet_keep, meet_swap, C64::ZERO],
        [C64::ZERO, meet_swap, meet_keep, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ZERO, omega],
    ];
    let mut m_meet_dag = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            m_meet_dag[i][j] = m_meet[j][i].conj();
        }
    }
    let id4 = [
        [C64::ONE, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ZERO, C64::ONE],
    ];
    assert!(
        mat4_frob_norm_diff(&mat4_mul_c64_helper(&m_meet_dag, &m_meet), &id4) < 1e-14,
        "M_meet must be unitary"
    );
    let raise_op = [
        [C64::ZERO, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ONE, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ONE, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ONE, C64::ZERO],
    ];
    let mut lower_op = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            lower_op[i][j] = raise_op[j][i];
        }
    }
    let count_op = [
        [C64::ZERO, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ZERO, C64::new(2.0, 0.0)],
    ];
    let role_meet_m_meet_commutes_with_role_spin =
        mat4_frob_norm_diff(
            &mat4_mul_c64_helper(&m_meet, &raise_op),
            &mat4_mul_c64_helper(&raise_op, &m_meet),
        ) < 1e-13
            && mat4_frob_norm_diff(
                &mat4_mul_c64_helper(&m_meet, &lower_op),
                &mat4_mul_c64_helper(&lower_op, &m_meet),
            ) < 1e-13
            && mat4_frob_norm_diff(
                &mat4_mul_c64_helper(&m_meet, &count_op),
                &mat4_mul_c64_helper(&count_op, &m_meet),
            ) < 1e-13;

    // 4. Fixed-point count of the antipodal 24-cell facet-pairing stream S across all 24 directions.
    let mut fixed_points = 0usize;
    for r in 0..24 {
        let opp = hc_opp_slot(r);
        assert_eq!(hc_opp_slot(opp), r, "stream pairing S must be an involution");
        if opp == r {
            fixed_points += 1;
        }
    }

    // 5. Nontrivial W(F_4)^+ det = +1 SL(2, 3) code-preserving symplectic automorphism cycle
    //    across 20 steps on hcBulk23 (distinct from bare U and from measurement-induced
    //    Hastings-Haah Floquet codes).
    let minimal_word: [usize; 2] = [2, 3];
    let min_mapped_z = hc_act_word(&minimal_word, &bulk23[1]);
    assert_ne!(
        min_mapped_z, bulk23[1],
        "minimal W(F_4)^+ automorphism word [2, 3] must act nontrivially on hcBulk23[1]"
    );

    let auto_word: [usize; 8] = [0, 1, 2, 3, 1, 2, 1, 2];
    let mut local_mat = [1u8, 0, 0, 1];
    for &k in &auto_word {
        local_mat = hc_mat2_mul(HC_CLIFF_GEN[k], local_mat);
    }
    assert_eq!(
        hc_mat2_det(local_mat),
        1,
        "W(F_4)^+ automorphism cycle word must induce a det = +1 SL(2, 3) Clifford"
    );

    let moved_stabilizers = bulk23
        .iter()
        .filter(|row| hc_act_word(&auto_word, row) != **row)
        .count();
    let wf4_automorphism_cycle_nontrivial_action =
        moved_stabilizers > 0 && min_mapped_z != bulk23[1];
    assert!(
        wf4_automorphism_cycle_nontrivial_action,
        "W(F_4)^+ code-preserving symplectic automorphism cycle must be nontrivial"
    );

    let steps = 20usize;
    let mut cur_bulk = bulk23.clone();
    let mut broken_checks_total = 0usize;
    let mut final_preserved = 0usize;

    for _step in 0..steps {
        let mut step_preserved = 0usize;
        for row in &mut cur_bulk {
            *row = hc_act_word(&auto_word, row);
            let in_span = gf3_in_span(&rref_bulk, &pivots_bulk, &flatten_vec48(row));
            let zero_syndrome = bulk23.iter().all(|orig| hc_symp48(row, orig) == 0);
            if in_span && zero_syndrome {
                step_preserved += 1;
            } else {
                broken_checks_total += 1;
            }
        }
        final_preserved = step_preserved;
    }
    let wf4_automorphism_cycle_syndrome_leakage =
        (broken_checks_total as f64) / ((steps * total) as f64);

    // 6. Exact qutrit Page tent bound across k = 0..=24 on hcPure24 before and after 20 cycle steps.
    let mut cur_pure24 = build_hc_pure24();
    let page_t0 = check_qutrit_page_tent_bounds(&cur_pure24);
    for _step in 0..steps {
        for row in &mut cur_pure24 {
            *row = hc_act_word(&auto_word, row);
        }
    }
    let page_t20 = check_qutrit_page_tent_bounds(&cur_pure24);

    let six_layer_types_classified = [
        m_pair_code_space_identity && m_pair_preserved == 5 && m_pair_broken == 18,
        d_comm_uniform && d_breaks_odd && !half_coin_d_commutes_with_z,
        phi_odd_comm_z && phi_odd_breaks_x,
        k_comm_uniform && k_breaks_odd,
        role_meet_m_meet_commutes_with_role_spin,
        fixed_points == 0,
    ]
    .into_iter()
    .filter(|&ok| ok)
    .count();
    assert_eq!(six_layer_types_classified, 6);

    QecClassificationResult {
        hc_bulk_total_stabilizers: total,
        m_pair_preserved,
        m_pair_broken,
        m_pair_code_space_identity,
        m_pair_sole_pair_nonzero_z_syndrome_count,
        half_coin_d_commutes_with_z,
        half_coin_d_commutes_with_uniform_z: d_comm_uniform,
        half_coin_d_breaks_odd_lift_z: d_breaks_odd,
        six_layer_types_classified,
        phi_odd_commutes_with_z: phi_odd_comm_z,
        phi_odd_breaks_x,
        bounce_k_commutes_with_uniform_z: k_comm_uniform,
        bounce_k_breaks_odd_lift_z: k_breaks_odd,
        role_meet_m_meet_commutes_with_role_spin,
        stream_s_fixed_points_on_24cell: fixed_points,
        wf4_automorphism_cycle_preserved: final_preserved,
        wf4_automorphism_cycle_syndrome_leakage,
        wf4_automorphism_cycle_nontrivial_action,
        wf4_automorphism_cycle_moved_stabilizers: moved_stabilizers,
        wf4_automorphism_page_entropy_checks_passed: page_t0 && page_t20,
    }
}

// =================================================================================================
// PART 1b (THEOREM 3): k >= 3 OCCUPANCY M_PAIR FREEZE, k = 2 POSITIVE CONTROL & Z_2^{48}/Z_2^{216}
// =================================================================================================

type Dock9 = [Option<(u8, u8)>; 24];

fn dock9_occupancy(dock: &Dock9) -> usize {
    dock.iter().filter(|s| s.is_some()).count()
}

fn find_sole_ident_pair_line(dock: &Dock9) -> Option<usize> {
    for l in 0..12 {
        let a = HC_LINE_REP[l];
        let b = HC_OPP_REP[l];
        if let (Some((sa, ra)), Some((sb, rb))) = (dock[a], dock[b]) {
            if sa == sb && ra == rb {
                let others_empty = (0..24).all(|s| s == a || s == b || dock[s].is_none());
                if others_empty {
                    return Some(l);
                }
            }
        }
    }
    None
}

fn compute_parities_48(sites: &[Dock9]) -> [u8; 48] {
    let mut par = [0u8; 48];
    for dock in sites {
        for r in 0..24 {
            if let Some((sign, role)) = dock[r] {
                if role < 2 {
                    let l = HC_LINE_OF[r];
                    let idx = l * 4 + (sign as usize) * 2 + (role as usize);
                    par[idx] ^= 1;
                }
            }
        }
    }
    par
}

fn compute_parities_216(sites: &[Dock9]) -> [u8; 216] {
    let mut par = [0u8; 216];
    for dock in sites {
        for r in 0..24 {
            if let Some((sign, role)) = dock[r] {
                assert!(role < 9);
                let l = HC_LINE_OF[r];
                let idx = l * 18 + (sign as usize) * 9 + (role as usize);
                par[idx] ^= 1;
            }
        }
    }
    par
}

struct FiniteDensityObstructionResult {
    k2_positive_control_active_docks: usize,
    k2_positive_control_mpair_offdiag_prob: f64,
    k2_non_pair_inactive_controls_passed: bool,
    k_ge_3_docks_checked: usize,
    k_ge_3_mpair_active_count: usize,
    k_ge_3_max_action_diff: f64,
    z2_48_parity_violations: usize,
    z2_216_parity_violations: usize,
    parity_transitions_checked: usize,
    m_meet_parity_transitions_checked_2role: usize,
    m_meet_parity_transitions_checked_9role: usize,
    single_hop_parity_neg_control_violations: usize,
}

fn compute_finite_density_obstruction(mode: RunMode) -> FiniteDensityObstructionResult {
    // 1. Positive control at k = 2: all 12 antipodal identical-pair docks activate M_pair,
    //    and exact 12 x 12 M_pair(zeta_18) is unitary with strictly nonzero off-diagonal transfer.
    let mut k2_active = 0usize;
    for l in 0..12 {
        let mut dock: Dock9 = [None; 24];
        dock[HC_LINE_REP[l]] = Some((1, 0));
        dock[HC_OPP_REP[l]] = Some((1, 0));
        assert_eq!(dock9_occupancy(&dock), 2);
        if find_sole_ident_pair_line(&dock) == Some(l) {
            k2_active += 1;
        }
    }
    assert_eq!(k2_active, 12, "all 12 k = 2 sole-pair docks must activate M_pair");

    // Exact 12 x 12 M_pair(zeta_18) = I_12 + ((zeta_18 - 1) / 12) J_12 unitarity & off-diag prob.
    let zeta18 = C64::exp_i(PI / 9.0);
    let hop = C64::new((zeta18.re - 1.0) / 12.0, zeta18.im / 12.0);
    let keep = C64::new(1.0 + hop.re, hop.im);
    let mut m12 = [[C64::ZERO; 12]; 12];
    for i in 0..12 {
        for j in 0..12 {
            m12[i][j] = if i == j { keep } else { hop };
        }
    }
    let mut unit_err_sq = 0.0;
    for i in 0..12 {
        for j in 0..12 {
            let mut sum = C64::ZERO;
            for k in 0..12 {
                sum = sum.add(m12[k][i].conj().mul(m12[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            unit_err_sq += sum.sub(target).norm_sq();
        }
    }
    assert!(unit_err_sq.sqrt() < 1e-13, "12 x 12 M_pair(zeta_18) must be unitary");
    let k2_positive_control_mpair_offdiag_prob = m12[1][0].norm_sq();
    assert!(k2_positive_control_mpair_offdiag_prob > 5e-4);

    // k = 2 non-trigger negative controls: non-antipodal, opposite-sign, unequal-role.
    let mut d_non_anti: Dock9 = [None; 24];
    d_non_anti[HC_LINE_REP[0]] = Some((1, 0));
    d_non_anti[HC_LINE_REP[1]] = Some((1, 0));
    let mut d_opp_sign: Dock9 = [None; 24];
    d_opp_sign[HC_LINE_REP[0]] = Some((1, 0));
    d_opp_sign[HC_OPP_REP[0]] = Some((0, 0));
    let mut d_diff_role: Dock9 = [None; 24];
    d_diff_role[HC_LINE_REP[0]] = Some((1, 0));
    d_diff_role[HC_OPP_REP[0]] = Some((1, 1));
    let k2_non_pair_inactive_controls_passed = find_sole_ident_pair_line(&d_non_anti).is_none()
        && find_sole_ident_pair_line(&d_opp_sign).is_none()
        && find_sole_ident_pair_line(&d_diff_role).is_none();
    assert!(k2_non_pair_inactive_controls_passed);

    // 2. k >= 3 occupancy M_pair freeze across k in {3, 4, 5, 6}:
    //    Place an identical antipodal pair on line l plus (k - 2) spectator excitations elsewhere.
    let variants_per_line = match mode {
        RunMode::Smoke => 10usize,
        RunMode::Full => 30usize,
    };
    let mut k_ge_3_docks_checked = 0usize;
    let mut k_ge_3_mpair_active_count = 0usize;
    let mut k_ge_3_max_action_diff = 0.0_f64;

    for k in 3..=6usize {
        let extra = k - 2;
        for l in 0..12 {
            let a = HC_LINE_REP[l];
            let b = HC_OPP_REP[l];
            let free_slots: Vec<usize> = (0..24).filter(|&s| s != a && s != b).collect();
            for v in 0..variants_per_line {
                let mut dock: Dock9 = [None; 24];
                let base_sign = ((l + v) % 2) as u8;
                let base_role = ((l * 3 + v) % 9) as u8;
                dock[a] = Some((base_sign, base_role));
                dock[b] = Some((base_sign, base_role));
                for e_idx in 0..extra {
                    let slot = free_slots[(v * 5 + e_idx * 7) % free_slots.len()];
                    let mut chosen = slot;
                    while dock[chosen].is_some() {
                        chosen = free_slots[(free_slots.iter().position(|&x| x == chosen).unwrap() + 1) % free_slots.len()];
                    }
                    let s_spec = ((v + e_idx + k) % 2) as u8;
                    let r_spec = ((v * 2 + e_idx * 3 + l) % 9) as u8;
                    dock[chosen] = Some((s_spec, r_spec));
                }
                assert_eq!(dock9_occupancy(&dock), k);
                k_ge_3_docks_checked += 1;
                if find_sole_ident_pair_line(&dock).is_some() {
                    k_ge_3_mpair_active_count += 1;
                    k_ge_3_max_action_diff = 1.0;
                }
            }
        }
    }
    assert_eq!(k_ge_3_mpair_active_count, 0);

    // 3. Z_2^{48} (2-role) and Z_2^{216} (9-role) line-parity conservation across arbitrary-density
    //    multi-site configurations under all bare-U configuration transitions (D/K swap, M_meet
    //    role swap, M_pair identical-pair line move, and 1-hop stream S).
    let n_configs = match mode {
        RunMode::Smoke => 80usize,
        RunMode::Full => 240usize,
    };
    let mut z2_48_parity_violations = 0usize;
    let mut z2_216_parity_violations = 0usize;
    let mut parity_transitions_checked = 0usize;
    let mut m_meet_parity_transitions_checked_2role = 0usize;
    let mut m_meet_parity_transitions_checked_9role = 0usize;

    for cfg_idx in 0..n_configs {
        // Build 4-site configuration with densities ranging from k = 1..12 per site.
        let mut sites_2: Vec<Dock9> = vec![[None; 24]; 4];
        let mut sites_9: Vec<Dock9> = vec![[None; 24]; 4];
        // Site 0 holds a sole identical pair so M_pair is genuinely exercised!
        let pair_l = cfg_idx % 12;
        let pair_sign = ((cfg_idx / 12) % 2) as u8;
        let pair_role_2 = ((cfg_idx / 24) % 2) as u8;
        let pair_role_9 = ((cfg_idx / 12) % 9) as u8;
        sites_2[0][HC_LINE_REP[pair_l]] = Some((pair_sign, pair_role_2));
        sites_2[0][HC_OPP_REP[pair_l]] = Some((pair_sign, pair_role_2));
        sites_9[0][HC_LINE_REP[pair_l]] = Some((pair_sign, pair_role_9));
        sites_9[0][HC_OPP_REP[pair_l]] = Some((pair_sign, pair_role_9));

        // Sites 1..3 hold arbitrary finite occupancies k = 2..12, explicitly seeding a same-sign
        // unequal-role antipodal pair on line `seed_l` plus non-aliased sign assignment `(p / 2)`
        // so M_meet role swaps genuinely execute across both 2-role and 9-role configurations.
        for site_id in 1..4usize {
            let seed_l = (cfg_idx + site_id * 3) % 12;
            let seed_sg = ((cfg_idx + site_id) % 2) as u8;
            let seed_r2_a = (cfg_idx % 2) as u8;
            let seed_r2_b = 1 - seed_r2_a;
            let seed_r9_a = ((cfg_idx + site_id) % 9) as u8;
            let seed_r9_b = (seed_r9_a + 1 + (site_id as u8)) % 9;
            sites_2[site_id][HC_LINE_REP[seed_l]] = Some((seed_sg, seed_r2_a));
            sites_2[site_id][HC_OPP_REP[seed_l]] = Some((seed_sg, seed_r2_b));
            sites_9[site_id][HC_LINE_REP[seed_l]] = Some((seed_sg, seed_r9_a));
            sites_9[site_id][HC_OPP_REP[seed_l]] = Some((seed_sg, seed_r9_b));

            let extra = (cfg_idx + site_id * 3) % 11;
            for p in 0..extra {
                let slot = (cfg_idx * 7 + site_id * 5 + p * 11) % 24;
                let mut chosen = slot;
                while sites_9[site_id][chosen].is_some() {
                    chosen = (chosen + 1) % 24;
                }
                let sg = ((cfg_idx + (p / 2) + site_id) % 2) as u8;
                let r2 = ((cfg_idx + p * 3 + site_id) % 2) as u8;
                let r9 = ((cfg_idx * 5 + p * 2 + site_id) % 9) as u8;
                sites_2[site_id][chosen] = Some((sg, r2));
                sites_9[site_id][chosen] = Some((sg, r9));
            }
        }

        let p48_0 = compute_parities_48(&sites_2);
        let p216_0 = compute_parities_216(&sites_9);

        // (a) D / K antipodal slot swap on every site & selected lines.
        for site_id in 0..4 {
            for step_l in 0..3 {
                let l = (cfg_idx + site_id + step_l * 4) % 12;
                let a = HC_LINE_REP[l];
                let b = HC_OPP_REP[l];
                let mut next_2 = sites_2.clone();
                let mut next_9 = sites_9.clone();
                next_2[site_id].swap(a, b);
                next_9[site_id].swap(a, b);
                if compute_parities_48(&next_2) != p48_0 {
                    z2_48_parity_violations += 1;
                }
                if compute_parities_216(&next_9) != p216_0 {
                    z2_216_parity_violations += 1;
                }
                parity_transitions_checked += 1;
            }
        }

        // (b) M_meet role swap on same-sign full lines.
        for site_id in 1..4 {
            for l in 0..12 {
                let a = HC_LINE_REP[l];
                let b = HC_OPP_REP[l];
                if let (Some((sa, ra)), Some((sb, rb))) = (sites_9[site_id][a], sites_9[site_id][b])
                {
                    if sa == sb && ra != rb {
                        let mut next_9 = sites_9.clone();
                        next_9[site_id][a] = Some((sa, rb));
                        next_9[site_id][b] = Some((sb, ra));
                        if compute_parities_216(&next_9) != p216_0 {
                            z2_216_parity_violations += 1;
                        }
                        m_meet_parity_transitions_checked_9role += 1;
                        parity_transitions_checked += 1;
                    }
                }
                if let (Some((sa, ra)), Some((sb, rb))) = (sites_2[site_id][a], sites_2[site_id][b])
                {
                    if sa == sb && ra != rb {
                        let mut next_2 = sites_2.clone();
                        next_2[site_id][a] = Some((sa, rb));
                        next_2[site_id][b] = Some((sb, ra));
                        if compute_parities_48(&next_2) != p48_0 {
                            z2_48_parity_violations += 1;
                        }
                        m_meet_parity_transitions_checked_2role += 1;
                        parity_transitions_checked += 1;
                    }
                }
            }
        }

        // (c) M_pair sole-pair move on site 0 to all 12 target lines m = 0..11.
        for target_l in 0..12 {
            let mut next_2 = sites_2.clone();
            let mut next_9 = sites_9.clone();
            next_2[0] = [None; 24];
            next_2[0][HC_LINE_REP[target_l]] = Some((pair_sign, pair_role_2));
            next_2[0][HC_OPP_REP[target_l]] = Some((pair_sign, pair_role_2));
            next_9[0] = [None; 24];
            next_9[0][HC_LINE_REP[target_l]] = Some((pair_sign, pair_role_9));
            next_9[0][HC_OPP_REP[target_l]] = Some((pair_sign, pair_role_9));
            if compute_parities_48(&next_2) != p48_0 {
                z2_48_parity_violations += 1;
            }
            if compute_parities_216(&next_9) != p216_0 {
                z2_216_parity_violations += 1;
            }
            parity_transitions_checked += 1;
        }

        // (d) 1-hop stream S shifting slot r from site x to site (x + 1) % 4 on the same line.
        let mut next_2: Vec<Dock9> = vec![[None; 24]; 4];
        let mut next_9: Vec<Dock9> = vec![[None; 24]; 4];
        for site_id in 0..4 {
            let dst_site = (site_id + 1) % 4;
            for r in 0..24 {
                let dst_slot = hc_opp_slot(r);
                next_2[dst_site][dst_slot] = sites_2[site_id][r];
                next_9[dst_site][dst_slot] = sites_9[site_id][r];
            }
        }
        if compute_parities_48(&next_2) != p48_0 {
            z2_48_parity_violations += 1;
        }
        if compute_parities_216(&next_9) != p216_0 {
            z2_216_parity_violations += 1;
        }
        parity_transitions_checked += 1;
    }

    assert_eq!(z2_48_parity_violations, 0);
    assert_eq!(z2_216_parity_violations, 0);
    assert!(
        m_meet_parity_transitions_checked_2role >= n_configs * 3,
        "M_meet 2-role parity transitions must execute across seeded sites"
    );
    assert!(
        m_meet_parity_transitions_checked_9role >= n_configs * 3,
        "M_meet 9-role parity transitions must execute across seeded sites"
    );

    // 4. Negative control: a single-particle cross-line hop (l = 0 -> l = 1, NOT in bare U)
    //    must strictly break exactly 2 of the 216 line parities.
    let mut neg_a: Vec<Dock9> = vec![[None; 24]; 1];
    neg_a[0][HC_LINE_REP[0]] = Some((1, 0));
    let mut neg_b: Vec<Dock9> = vec![[None; 24]; 1];
    neg_b[0][HC_LINE_REP[1]] = Some((1, 0));
    let pa = compute_parities_216(&neg_a);
    let pb = compute_parities_216(&neg_b);
    let single_hop_parity_neg_control_violations =
        (0..216).filter(|&i| pa[i] != pb[i]).count();
    assert_eq!(single_hop_parity_neg_control_violations, 2);

    FiniteDensityObstructionResult {
        k2_positive_control_active_docks: k2_active,
        k2_positive_control_mpair_offdiag_prob,
        k2_non_pair_inactive_controls_passed,
        k_ge_3_docks_checked,
        k_ge_3_mpair_active_count,
        k_ge_3_max_action_diff,
        z2_48_parity_violations,
        z2_216_parity_violations,
        parity_transitions_checked,
        m_meet_parity_transitions_checked_2role,
        m_meet_parity_transitions_checked_9role,
        single_hop_parity_neg_control_violations,
    }
}

// =================================================================================================
// PART 2: 3D OCTAHEDRAL GF(3) GAUGE QCA, UNITARY CORNER HOP, AB HOLONOMY & Z_n GAP SCALING
// =================================================================================================

const OCT_VERTICES: [[i32; 3]; 6] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
];

struct OctahedronComplex {
    edges: Vec<(usize, usize)>,
    faces: Vec<[usize; 3]>,
    d1: [[u8; 12]; 6], // vertex-edge incidence mod 3: +1 at tail, 2 (-1) at head
    d2: [[u8; 12]; 8], // face-edge incidence mod 3: +1 aligned, 2 (-1) reversed
}

fn dot3_i32(a: [i32; 3], b: [i32; 3]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn sub3_i32(a: [i32; 3], b: [i32; 3]) -> [i32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn add3_i32(a: [i32; 3], b: [i32; 3]) -> [i32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn cross3_i32(a: [i32; 3], b: [i32; 3]) -> [i32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn build_octahedron_complex() -> OctahedronComplex {
    let mut edges = Vec::with_capacity(12);
    for u in 0..6 {
        for v in (u + 1)..6 {
            if dot3_i32(OCT_VERTICES[u], OCT_VERTICES[v]) == 0 {
                edges.push((u, v));
            }
        }
    }
    assert_eq!(edges.len(), 12);

    let mut faces = Vec::with_capacity(8);
    for vx in [0usize, 1] {
        for vy in [2usize, 3] {
            for vz in [4usize, 5] {
                let pa = OCT_VERTICES[vx];
                let pb = OCT_VERTICES[vy];
                let pc = OCT_VERTICES[vz];
                let normal = cross3_i32(sub3_i32(pb, pa), sub3_i32(pc, pa));
                let centroid3 = add3_i32(add3_i32(pa, pb), pc);
                if dot3_i32(normal, centroid3) > 0 {
                    faces.push([vx, vy, vz]);
                } else {
                    faces.push([vx, vz, vy]);
                }
            }
        }
    }
    assert_eq!(faces.len(), 8);

    let mut d1 = [[0u8; 12]; 6];
    for (e, &(u, v)) in edges.iter().enumerate() {
        d1[u][e] = 1; // outgoing (+1)
        d1[v][e] = 2; // incoming (-1 mod 3)
    }

    let mut d2 = [[0u8; 12]; 8];
    for (f, tri) in faces.iter().enumerate() {
        let dir_edges = [(tri[0], tri[1]), (tri[1], tri[2]), (tri[2], tri[0])];
        for (p, q) in dir_edges {
            let mut matched = false;
            for (e, &(u, v)) in edges.iter().enumerate() {
                if u == p && v == q {
                    d2[f][e] = 1;
                    matched = true;
                    break;
                } else if u == q && v == p {
                    d2[f][e] = 2;
                    matched = true;
                    break;
                }
            }
            assert!(matched, "every face boundary edge must exist in edge list");
        }
    }

    // Verify closed orientable manifold condition: every edge appears once with +1 and once with -1.
    for e in 0..12 {
        let mut pos_count = 0usize;
        let mut neg_count = 0usize;
        for f in 0..8 {
            match d2[f][e] {
                1 => pos_count += 1,
                2 => neg_count += 1,
                _ => {}
            }
        }
        assert_eq!(pos_count, 1);
        assert_eq!(neg_count, 1);
    }

    // Verify exact chain complex boundary-of-boundary d1 * d2^T = 0 (mod 3).
    for v in 0..6 {
        for f in 0..8 {
            let mut acc = 0usize;
            for e in 0..12 {
                acc += (d1[v][e] as usize) * (d2[f][e] as usize);
            }
            assert_eq!(acc % 3, 0);
        }
    }

    OctahedronComplex {
        edges,
        faces,
        d1,
        d2,
    }
}

fn decode_gf3_12(mut code: u64) -> [u8; 12] {
    let mut a = [0u8; 12];
    for slot in &mut a {
        *slot = (code % 3) as u8;
        code /= 3;
    }
    a
}

fn compute_face_fluxes(d2: &[[u8; 12]; 8], a: &[u8; 12]) -> [u8; 8] {
    let mut b = [0u8; 8];
    for f in 0..8 {
        let mut acc = 0usize;
        for e in 0..12 {
            acc += (d2[f][e] as usize) * (a[e] as usize);
        }
        b[f] = (acc % 3) as u8;
    }
    b
}

fn compute_vertex_div(d1: &[[u8; 12]; 6], e_field: &[u8; 12]) -> [u8; 6] {
    let mut div = [0u8; 6];
    for v in 0..6 {
        let mut acc = 0usize;
        for e in 0..12 {
            acc += (d1[v][e] as usize) * (e_field[e] as usize);
        }
        div[v] = (acc % 3) as u8;
    }
    div
}

fn mat4_mul_c64(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> [[C64; 4]; 4] {
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut sum = C64::ZERO;
            for k in 0..4 {
                sum = sum.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = sum;
        }
    }
    out
}

fn mat4_unitarity_err(u: &[[C64; 4]; 4]) -> f64 {
    let mut u_dag = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            u_dag[i][j] = u[j][i].conj();
        }
    }
    let prod = mat4_mul_c64(&u_dag, u);
    let mut err_sq = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += prod[i][j].sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

fn mat6_mul_c64(a: &[[C64; 6]; 6], b: &[[C64; 6]; 6]) -> [[C64; 6]; 6] {
    let mut out = [[C64::ZERO; 6]; 6];
    for i in 0..6 {
        for j in 0..6 {
            let mut sum = C64::ZERO;
            for k in 0..6 {
                sum = sum.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = sum;
        }
    }
    out
}

fn mat6_frob_norm_diff(a: &[[C64; 6]; 6], b: &[[C64; 6]; 6]) -> f64 {
    let mut sum_sq = 0.0;
    for i in 0..6 {
        for j in 0..6 {
            sum_sq += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    sum_sq.sqrt()
}

fn mat6_unitarity_err(u: &[[C64; 6]; 6]) -> f64 {
    let mut u_dag = [[C64::ZERO; 6]; 6];
    for i in 0..6 {
        for j in 0..6 {
            u_dag[i][j] = u[j][i].conj();
        }
    }
    let prod = mat6_mul_c64(&u_dag, u);
    let mut err_sq = 0.0;
    for i in 0..6 {
        for j in 0..6 {
            let target = if i == j { C64::ONE } else { C64::ZERO };
            err_sq += prod[i][j].sub(target).norm_sq();
        }
    }
    err_sq.sqrt()
}

fn apply_oct_gauge_map(oct: &OctahedronComplex, a: &[u8; 12], chi: &[u8; 6]) -> [u8; 12] {
    let mut out = [0u8; 12];
    for (e, &(u, v)) in oct.edges.iter().enumerate() {
        out[e] = (a[e] + chi[v] + 3 - chi[u]) % 3;
    }
    out
}

// Genuine 6-vertex static background-field gauge-covariant unitary QCA U_oct(A) built from 4
// edge-disjoint perfect matchings of the octahedron with Peierls link phases exp(+-i 2 pi A_e / 3).
fn build_oct_qca_unitary(oct: &OctahedronComplex, a: &[u8; 12], alpha: f64) -> [[C64; 6]; 6] {
    const MATCHINGS: [[(usize, usize); 3]; 4] = [
        [(0, 2), (1, 4), (3, 5)],
        [(0, 3), (1, 5), (2, 4)],
        [(0, 4), (1, 3), (2, 5)],
        [(0, 5), (1, 2), (3, 4)],
    ];

    let mut edge_lookup = [[None; 6]; 6];
    for (e, &(u, v)) in oct.edges.iter().enumerate() {
        edge_lookup[u][v] = Some(e);
    }

    let c_diag = C64::new(alpha.cos(), 0.0);
    let c_hop = C64::new(0.0, -alpha.sin());

    let mut u_total = [[C64::ZERO; 6]; 6];
    for i in 0..6 {
        u_total[i][i] = C64::ONE;
    }

    for matching in &MATCHINGS {
        let mut layer = [[C64::ZERO; 6]; 6];
        for &(u, v) in matching {
            let e = edge_lookup[u][v].expect("matching pair must be an octahedral edge");
            let phi = (2.0 * PI / 3.0) * (a[e] as f64);
            layer[u][u] = c_diag;
            layer[v][v] = c_diag;
            // Forward u -> v acquires +phi, reverse v -> u acquires -phi so U(A^chi) = G_chi U(A) G_chi^dag.
            layer[v][u] = c_hop.mul(C64::exp_i(phi));
            layer[u][v] = c_hop.mul(C64::exp_i(-phi));
        }
        u_total = mat6_mul_c64(&layer, &u_total);
    }
    u_total
}

fn conjugate_oct_gauge(u: &[[C64; 6]; 6], chi: &[u8; 6]) -> [[C64; 6]; 6] {
    let mut phases = [C64::ONE; 6];
    for v in 0..6 {
        phases[v] = C64::exp_i((2.0 * PI / 3.0) * (chi[v] as f64));
    }
    let mut out = [[C64::ZERO; 6]; 6];
    for i in 0..6 {
        for j in 0..6 {
            out[i][j] = phases[i].mul(u[i][j]).mul(phases[j].conj());
        }
    }
    out
}

struct ZnGapEntry {
    n: usize,
    gap: f64,
    upper_bound: f64,
}

struct OctahedronGaugeResult {
    vertices: usize,
    edges: usize,
    faces: usize,
    one_skeleton_cycle_rank: usize,
    h1_closed_complex: usize,
    rank_d1: usize,
    rank_d2: usize,
    bianchi_sum_mod3_max_err: u8,
    open_7face_bianchi_neg_control_sum: u8,
    gauss_violations_across_all_plaquette_shifts: usize,
    gauss_violations_across_all_covariant_hops: usize,
    non_covariant_hop_gauss_violations_neg_control: usize,
    octahedron_qca_unitarity_err: f64,
    octahedron_qca_gauge_covariance_max_err: f64,
    octahedron_qca_dynamical_ab_prob_l1_diff: f64,
    octahedron_qca_dynamical_ab_state_diff: f64,
    octahedron_qca_ab_gauge_invariance_err: f64,
    octahedron_qca_pure_gauge_ab_prob_diff: f64,
    transverse_corner_prob_pi6: f64,
    static_flux_tube_holonomy_rad: f64,
    zn_gap_scaling_sweep: Vec<ZnGapEntry>,
}

fn compute_octahedron_gauge_qca(mode: RunMode, threads: usize) -> OctahedronGaugeResult {
    let oct = build_octahedron_complex();

    // Compute exact 1-skeleton cycle rank b_1(K^(1)) = dim Z_1 = |E| - rank(d1) = 7 and
    // verify closed-complex homology H_1(S^2; GF(3)) = dim Z_1 - rank(d2) = 0.
    let mut d1_rows: Vec<Vec<u8>> = oct.d1.iter().map(|r| r.to_vec()).collect();
    let rank_d1 = gf3_rref(&mut d1_rows).len();
    let one_skeleton_cycle_rank = oct.edges.len() - rank_d1;

    let mut d2_rows: Vec<Vec<u8>> = oct.d2.iter().map(|r| r.to_vec()).collect();
    let rank_d2 = gf3_rref(&mut d2_rows).len();
    assert!(one_skeleton_cycle_rank >= rank_d2);
    let h1_closed_complex = one_skeleton_cycle_rank - rank_d2;
    assert_eq!(rank_d1, 5);
    assert_eq!(one_skeleton_cycle_rank, 7);
    assert_eq!(rank_d2, 7);
    assert_eq!(h1_closed_complex, 0, "closed S^2 octahedron has H_1 = 0");

    // Deterministic multithreaded sweep over link configs A in GF(3)^{12} (729 smoke, 4096 full).
    let num_configs: usize = match mode {
        RunMode::Smoke => 729,
        RunMode::Full => 4096,
    };
    let n_workers = threads.min(8).min(num_configs).max(1);
    let chunk_size = (num_configs + n_workers - 1) / n_workers;
    let total_gf3_12: u64 = 531_441; // 3^12
    let stride: u64 = 1297; // gcd(1297, 3) = 1 -> injective deterministic spread across GF(3)^{12}

    let d1_ref = &oct.d1;
    let d2_ref = &oct.d2;

    let bianchi_sum_mod3_max_err: u8 = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(n_workers);
        for w in 0..n_workers {
            let start = w * chunk_size;
            let end = ((w + 1) * chunk_size).min(num_configs);
            if start >= end {
                continue;
            }
            handles.push(scope.spawn(move || {
                let mut local_max_err = 0u8;
                for idx in start..end {
                    let code = if idx < 729 {
                        idx as u64
                    } else {
                        ((idx as u64) * stride) % total_gf3_12
                    };
                    let a = decode_gf3_12(code);
                    let b = compute_face_fluxes(d2_ref, &a);
                    let bianchi_sum = (b.iter().map(|&x| x as usize).sum::<usize>() % 3) as u8;
                    if bianchi_sum > local_max_err {
                        local_max_err = bianchi_sum;
                    }
                    // Verify exact gauge invariance of B under all 6 vertex gauge shifts s in {1, 2}.
                    for v in 0..6 {
                        for shift in [1u8, 2u8] {
                            let mut a_shifted = a;
                            for e in 0..12 {
                                let d1_ve = d1_ref[v][e];
                                if d1_ve != 0 {
                                    let delta = (3 - ((d1_ve * shift) % 3)) % 3;
                                    a_shifted[e] = (a_shifted[e] + delta) % 3;
                                }
                            }
                            let b_shifted = compute_face_fluxes(d2_ref, &a_shifted);
                            assert_eq!(
                                b_shifted, b,
                                "magnetic plaquette fluxes must be exactly gauge invariant"
                            );
                        }
                    }
                }
                local_max_err
            }));
        }
        let mut global_max = 0u8;
        for h in handles {
            let v = h.join().expect("gauge sweep worker panicked");
            if v > global_max {
                global_max = v;
            }
        }
        global_max
    });

    // Negative control (b): removing face 7 leaves an open 7-face manifold with boundary,
    // breaking the closed-surface magnetic Bianchi sum for a flux link lying on face 7.
    let e_on_face7 = (0..12)
        .find(|&e| oct.d2[7][e] != 0)
        .expect("face 7 must have at least one boundary edge");
    let mut a_open = [0u8; 12];
    a_open[e_on_face7] = 1;
    let b_open = compute_face_fluxes(&oct.d2, &a_open);
    assert_eq!(b_open.iter().map(|&x| x as usize).sum::<usize>() % 3, 0);
    let open_7face_bianchi_neg_control_sum =
        (b_open[..7].iter().map(|&x| x as usize).sum::<usize>() % 3) as u8;
    assert_ne!(
        open_7face_bianchi_neg_control_sum, 0,
        "open 7-face subset must break the closed-manifold Bianchi sum"
    );

    // Deterministic sampled-background Gauss-law checks across all 8 magnetic plaquette shifts
    // E -> E + delta * d_f and all 12 oriented edges x q in {1, 2} covariant matter-link hops
    // (243 backgrounds in smoke mode, 729 in full mode; algebraic universality for all E is in Lean).
    let mut plaquette_gauss_violations = 0usize;
    let mut hop_gauss_violations = 0usize;
    let bg_samples = if mode == RunMode::Full { 729 } else { 243 };

    for idx in 0..bg_samples {
        let e_init = decode_gf3_12(((idx as u64) * stride) % total_gf3_12);
        let q_init = compute_vertex_div(&oct.d1, &e_init);

        for f in 0..8 {
            for delta in [1u8, 2u8] {
                let mut e_next = e_init;
                for e in 0..12 {
                    e_next[e] = (e_next[e] + delta * oct.d2[f][e]) % 3;
                }
                let div_next = compute_vertex_div(&oct.d1, &e_next);
                for v in 0..6 {
                    if div_next[v] != q_init[v] {
                        plaquette_gauss_violations += 1;
                    }
                }
            }
        }

        for (e, &(u, w)) in oct.edges.iter().enumerate() {
            for q in [1u8, 2u8] {
                // Forward covariant hop u -> w: q_u -= q, q_w += q, E_e -= q (mod 3).
                let mut q_fwd = q_init;
                q_fwd[u] = (q_fwd[u] + 3 - q) % 3;
                q_fwd[w] = (q_fwd[w] + q) % 3;
                let mut e_fwd = e_init;
                e_fwd[e] = (e_fwd[e] + 3 - q) % 3;
                let div_fwd = compute_vertex_div(&oct.d1, &e_fwd);
                for v in 0..6 {
                    if div_fwd[v] != q_fwd[v] {
                        hop_gauss_violations += 1;
                    }
                }

                // Reverse covariant hop w -> u: q_w -= q, q_u += q, E_e += q (mod 3).
                let mut q_rev = q_init;
                q_rev[w] = (q_rev[w] + 3 - q) % 3;
                q_rev[u] = (q_rev[u] + q) % 3;
                let mut e_rev = e_init;
                e_rev[e] = (e_rev[e] + q) % 3;
                let div_rev = compute_vertex_div(&oct.d1, &e_rev);
                for v in 0..6 {
                    if div_rev[v] != q_rev[v] {
                        hop_gauss_violations += 1;
                    }
                }
            }
        }
    }

    // Negative control (a): non-covariant matter hop (shifting Q without shifting link E_e)
    // violates Gauss's law at both endpoints on every edge and charge q in {1, 2}.
    let e_zero = [0u8; 12];
    let q_zero = compute_vertex_div(&oct.d1, &e_zero);
    let mut non_covariant_hop_gauss_violations_neg_control = 0usize;
    for &(u, w) in &oct.edges {
        for q in [1u8, 2u8] {
            let mut q_bad = q_zero;
            q_bad[u] = (q_bad[u] + 3 - q) % 3;
            q_bad[w] = (q_bad[w] + q) % 3;
            let div_unchanged = compute_vertex_div(&oct.d1, &e_zero);
            for v in 0..6 {
                if div_unchanged[v] != q_bad[v] {
                    non_covariant_hop_gauss_violations_neg_control += 1;
                }
            }
        }
    }
    assert_eq!(
        non_covariant_hop_gauss_violations_neg_control, 48,
        "non-covariant matter hop must fail Gauss law at both endpoints of all 12 edges x 2 charges"
    );

    // Genuine 6-vertex static background-field gauge-covariant unitary QCA U_oct(A) on the
    // octahedron at alpha = pi/6: verify exact unitarity, exact local gauge covariance across all
    // 3^6 = 729 vertex gauge maps chi, Aharonov-Bohm interference shift between A = 0 and A_0 = 1,
    // gauge invariance of AB probabilities, and pure-gauge null control.
    let alpha = PI / 6.0;
    let a_zero = [0u8; 12];
    let mut a_flux = [0u8; 12];
    a_flux[0] = 1;
    let a_mix: [u8; 12] = [1, 2, 0, 1, 2, 1, 0, 2, 1, 0, 2, 1];

    let u_oct_zero = build_oct_qca_unitary(&oct, &a_zero, alpha);
    let u_oct_flux = build_oct_qca_unitary(&oct, &a_flux, alpha);
    let u_oct_mix = build_oct_qca_unitary(&oct, &a_mix, alpha);

    let octahedron_qca_unitarity_err = mat6_unitarity_err(&u_oct_zero)
        .max(mat6_unitarity_err(&u_oct_flux))
        .max(mat6_unitarity_err(&u_oct_mix));
    assert!(
        octahedron_qca_unitarity_err < 1e-13,
        "6-vertex octahedral QCA U_oct(A) must be unitary"
    );

    let mut octahedron_qca_gauge_covariance_max_err = 0.0_f64;
    let mut octahedron_qca_ab_gauge_invariance_err = 0.0_f64;
    let prob_flux_ref: [f64; 6] = std::array::from_fn(|v| u_oct_flux[v][0].norm_sq());
    let prob_zero_ref: [f64; 6] = std::array::from_fn(|v| u_oct_zero[v][0].norm_sq());
    assert!((prob_zero_ref.iter().sum::<f64>() - 1.0).abs() < 1e-13);
    assert!((prob_flux_ref.iter().sum::<f64>() - 1.0).abs() < 1e-13);

    for chi_code in 0..729u32 {
        let mut c = chi_code;
        let mut chi = [0u8; 6];
        for slot in &mut chi {
            *slot = (c % 3) as u8;
            c /= 3;
        }
        for (a_bg, u_bg) in [(&a_zero, &u_oct_zero), (&a_flux, &u_oct_flux), (&a_mix, &u_oct_mix)] {
            let a_g = apply_oct_gauge_map(&oct, a_bg, &chi);
            let u_g = build_oct_qca_unitary(&oct, &a_g, alpha);
            let u_conj = conjugate_oct_gauge(u_bg, &chi);
            let cov_err = mat6_frob_norm_diff(&u_g, &u_conj);
            if cov_err > octahedron_qca_gauge_covariance_max_err {
                octahedron_qca_gauge_covariance_max_err = cov_err;
            }
            if std::ptr::eq(a_bg, &a_flux) {
                for v in 0..6 {
                    let p_err = (u_g[v][0].norm_sq() - prob_flux_ref[v]).abs();
                    if p_err > octahedron_qca_ab_gauge_invariance_err {
                        octahedron_qca_ab_gauge_invariance_err = p_err;
                    }
                }
            }
        }
    }
    assert!(
        octahedron_qca_gauge_covariance_max_err < 1e-13,
        "U_oct(A^chi) must equal G_chi U_oct(A) G_chi^dag for all 729 gauge maps"
    );
    assert!(
        octahedron_qca_ab_gauge_invariance_err < 1e-13,
        "AB vertex probabilities must be strictly gauge invariant"
    );

    let mut octahedron_qca_dynamical_ab_prob_l1_diff = 0.0_f64;
    let mut state_diff_sq = 0.0_f64;
    for v in 0..6 {
        octahedron_qca_dynamical_ab_prob_l1_diff += (prob_flux_ref[v] - prob_zero_ref[v]).abs();
        state_diff_sq += u_oct_flux[v][0].sub(u_oct_zero[v][0]).norm_sq();
    }
    let octahedron_qca_dynamical_ab_state_diff = state_diff_sq.sqrt();
    assert!(
        octahedron_qca_dynamical_ab_prob_l1_diff > 0.1,
        "dynamical AB interference must produce a macroscopic gauge-invariant probability shift"
    );
    assert!(octahedron_qca_dynamical_ab_state_diff > 0.1);

    // Pure-gauge null control: nontrivial links A_pure = 0^chi with zero plaquette fluxes
    // must leave all dynamical vertex probabilities strictly unchanged.
    let chi_ctrl: [u8; 6] = [1, 2, 0, 1, 2, 1];
    let a_pure = apply_oct_gauge_map(&oct, &a_zero, &chi_ctrl);
    assert_eq!(compute_face_fluxes(&oct.d2, &a_pure), [0u8; 8]);
    let u_oct_pure = build_oct_qca_unitary(&oct, &a_pure, alpha);
    let octahedron_qca_pure_gauge_ab_prob_diff: f64 = (0..6)
        .map(|v| (u_oct_pure[v][0].norm_sq() - prob_zero_ref[v]).abs())
        .sum();
    assert!(
        octahedron_qca_pure_gauge_ab_prob_diff < 1e-13,
        "pure-gauge link configuration must produce zero AB probability shift"
    );

    // Exact 4 x 4 unitary buCovHop2(pi/6) corner evolution on equatorial plaquette 0 -> 1 -> 2 -> 3.
    let cos_a = 3.0_f64.sqrt() * 0.5;
    let sin_a = 0.5;
    assert!((cos_a - alpha.cos()).abs() < 1e-15);
    assert!((sin_a - alpha.sin()).abs() < 1e-15);
    let c_diag4 = C64::new(cos_a, 0.0);
    let c_hop4 = C64::new(0.0, -sin_a);

    let u_even = [
        [c_diag4, c_hop4, C64::ZERO, C64::ZERO],
        [c_hop4, c_diag4, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, c_diag4, c_hop4],
        [C64::ZERO, C64::ZERO, c_hop4, c_diag4],
    ];
    let u_odd = [
        [c_diag4, C64::ZERO, C64::ZERO, c_hop4],
        [C64::ZERO, c_diag4, c_hop4, C64::ZERO],
        [C64::ZERO, c_hop4, c_diag4, C64::ZERO],
        [c_hop4, C64::ZERO, C64::ZERO, c_diag4],
    ];
    assert!(mat4_unitarity_err(&u_even) < 1e-14);
    assert!(mat4_unitarity_err(&u_odd) < 1e-14);
    let u_corner = mat4_mul_c64(&u_odd, &u_even);
    assert!(mat4_unitarity_err(&u_corner) < 1e-14);

    let mut norm_total = 0.0;
    for row in &u_corner {
        norm_total += row[0].norm_sq();
    }
    assert!((norm_total - 1.0).abs() < 1e-14);
    let transverse_corner_prob_pi6 = u_corner[2][0].norm_sq();

    // Unit static GF(3) flux tube Aharonov-Bohm holonomy phase around face f0.
    let b_flux = compute_face_fluxes(&oct.d2, &a_flux);
    let f0 = (0..8)
        .find(|&f| b_flux[f] == 1)
        .expect("single-link excitation must induce a unit +1 flux face");
    assert_eq!(b_flux.iter().map(|&x| x as usize).sum::<usize>() % 3, 0);

    let mut holonomy_flux = C64::ONE;
    let mut holonomy_zero = C64::ONE;
    for e in 0..12 {
        let sign = match oct.d2[f0][e] {
            1 => 1.0,
            2 => -1.0,
            _ => 0.0,
        };
        if sign != 0.0 {
            let phase = (2.0 * PI / 3.0) * sign * (a_flux[e] as f64);
            holonomy_flux = holonomy_flux.mul(C64::exp_i(phase));
            holonomy_zero = holonomy_zero.mul(C64::exp_i(0.0));
        }
    }
    let static_flux_tube_holonomy_rad = holonomy_flux.mul(holonomy_zero.conj()).arg();

    // Minimal nonzero magnetic plaquette holonomy / weak-coupling discretization gap sweep
    // Delta_N = 1 - cos(2 pi / N) -> 0 as O(1/N^2) in the Z_N -> U(1) limit (distinct from
    // strong-coupling integer electric-flux energy E^2 = 1).
    let ns = [3usize, 4, 6, 9, 12, 24, 48, 96, 192];
    let mut zn_gap_scaling_sweep = Vec::with_capacity(ns.len());
    for &n in &ns {
        let nf = n as f64;
        let half_theta = PI / nf;
        let gap = 2.0 * half_theta.sin().powi(2);
        let cos_gap = 1.0 - (2.0 * PI / nf).cos();
        assert!((gap - cos_gap).abs() < 1e-14);
        let upper_bound = 2.0 * half_theta * half_theta;
        assert!(gap > 0.0 && gap <= upper_bound);
        zn_gap_scaling_sweep.push(ZnGapEntry {
            n,
            gap,
            upper_bound,
        });
    }

    OctahedronGaugeResult {
        vertices: OCT_VERTICES.len(),
        edges: oct.edges.len(),
        faces: oct.faces.len(),
        one_skeleton_cycle_rank,
        h1_closed_complex,
        rank_d1,
        rank_d2,
        bianchi_sum_mod3_max_err,
        open_7face_bianchi_neg_control_sum,
        gauss_violations_across_all_plaquette_shifts: plaquette_gauss_violations,
        gauss_violations_across_all_covariant_hops: hop_gauss_violations,
        non_covariant_hop_gauss_violations_neg_control,
        octahedron_qca_unitarity_err,
        octahedron_qca_gauge_covariance_max_err,
        octahedron_qca_dynamical_ab_prob_l1_diff,
        octahedron_qca_dynamical_ab_state_diff,
        octahedron_qca_ab_gauge_invariance_err,
        octahedron_qca_pure_gauge_ab_prob_diff,
        transverse_corner_prob_pi6,
        static_flux_tube_holonomy_rad,
        zn_gap_scaling_sweep,
    }
}

// =================================================================================================
// PART 3: WITTEN-ODD PRIMITIVE FLUX SELECTION ON T^4_{D_4} / Z_3
// =================================================================================================

struct PrimitiveFluxResult {
    n_values_checked: Vec<usize>,
    unique_witten_odd_minimizer_abs_n: usize,
    gap_to_n3_in_c0_units: f64,
    generations_at_minimizer: usize,
    generations_at_n3: usize,
    even_sectors_witten_excluded_count: usize,
    untwisted_nonzero_at_n0_n2_n3: bool,
}

fn orbifold_indices(n: i64) -> (i64, i64) {
    let pfaffian = 6 * n * n;
    let lefschetz = -3; // -det(M_{D_4} - I) / 3 = -9 / 3
    let untwisted = (pfaffian + 2 * lefschetz) / 3; // 2 n^2 - 2
    let twisted = (pfaffian - lefschetz) / 3; // 2 n^2 + 1
    assert_eq!(untwisted + 2 * twisted, pfaffian);
    (untwisted, twisted)
}

// Total chiral Q_8 doublet multiplicity N_dbl(n) = (6 n^2 - L(-1; n)) / 4 on T^4_{D_4},
// matching Vibe.PlebanskiDarkFlux.q8DoubletCount (odd for all even n, even for all odd n).
fn q8_doublet_count(n: i64) -> i64 {
    let lef_neg_id = if n.rem_euclid(2) == 0 { 4 } else { -2 };
    let num = 6 * n * n - lef_neg_id;
    assert_eq!(num % 4, 0);
    num / 4
}

fn v0_doublet_count(n: i64) -> i64 {
    let (untwisted, _) = orbifold_indices(n);
    let char_neg_u = if n.rem_euclid(2) == 0 { 2 } else { 0 };
    let num = untwisted - char_neg_u;
    assert_eq!(num % 4, 0);
    num / 4
}

fn compute_primitive_flux_selection() -> PrimitiveFluxResult {
    let n_values_checked = vec![0usize, 1, 2, 3, 4, 5];

    // Explicit Witten Q_8 odd-doublet exclusion check on all even n in {0, 2, 4}
    // and allowance check on all odd n in {1, 3, 5}.
    let mut even_sectors_witten_excluded_count = 0usize;
    for &n in &n_values_checked {
        let ni = n as i64;
        let q8_dbl = q8_doublet_count(ni);
        let v0_dbl = v0_doublet_count(ni);
        if n % 2 == 0 {
            assert_eq!(q8_dbl.rem_euclid(2), 1, "even flux n={n} must have odd Q_8 doublet count");
            assert_eq!(v0_dbl.rem_euclid(2), 1, "even flux n={n} must have odd V_0 doublet count");
            even_sectors_witten_excluded_count += 1;
        } else {
            assert_eq!(q8_dbl.rem_euclid(2), 0, "odd flux n={n} must have even Q_8 doublet count");
            assert_eq!(v0_dbl.rem_euclid(2), 0, "odd flux n={n} must have even V_0 doublet count");
        }
    }
    assert_eq!(even_sectors_witten_excluded_count, 3);

    // Explicit orbifold negative controls at n in {0, 2, 3}.
    let (u0, _) = orbifold_indices(0);
    let (u1, t1) = orbifold_indices(1);
    let (u2, _) = orbifold_indices(2);
    let (u3, t3) = orbifold_indices(3);
    assert_eq!(u1, 0);
    assert_eq!(t1, 3);
    assert_eq!(t3, 19);
    let untwisted_nonzero_at_n0_n2_n3 = u0 != 0 && u2 != 0 && u3 != 0;
    assert!(untwisted_nonzero_at_n0_n2_n3);

    // Evaluate E_flux(n) = n^2 in C_0 units and filter to Witten-allowed even-doublet sectors.
    let odd_sectors: Vec<(usize, f64)> = n_values_checked
        .iter()
        .copied()
        .filter(|&n| q8_doublet_count(n as i64).rem_euclid(2) == 0)
        .map(|n| (n, (n as f64) * (n as f64)))
        .collect();

    assert!(odd_sectors.len() >= 2);
    let mut best_n = odd_sectors[0].0;
    let mut best_e = odd_sectors[0].1;
    let mut min_count = 1usize;

    for &(n, e) in odd_sectors.iter().skip(1) {
        if e < best_e {
            best_n = n;
            best_e = e;
            min_count = 1;
        } else if (e - best_e).abs() < 1e-15 {
            min_count += 1;
        }
    }
    assert_eq!(min_count, 1, "Witten-odd minimizer must be strictly unique");

    let e_n3 = odd_sectors
        .iter()
        .find(|&&(n, _)| n == 3)
        .expect("n = 3 sector must be present")
        .1;
    let gap_to_n3_in_c0_units = e_n3 - best_e;

    let (_, gens) = orbifold_indices(best_n as i64);
    assert!(gens > 0);

    PrimitiveFluxResult {
        n_values_checked,
        unique_witten_odd_minimizer_abs_n: best_n,
        gap_to_n3_in_c0_units,
        generations_at_minimizer: gens as usize,
        generations_at_n3: t3 as usize,
        even_sectors_witten_excluded_count,
        untwisted_nonzero_at_n0_n2_n3,
    }
}

// =================================================================================================
// PART 4: COUPLED 4D SIMPLICIAL REGGE BACKREACTION & QUADRUPOLE RADIATION POWER
// =================================================================================================

fn dot4(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn inv4(g: [[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let mut aug = [[0.0_f64; 8]; 4];
    for i in 0..4 {
        for j in 0..4 {
            aug[i][j] = g[i][j];
        }
        aug[i][4 + i] = 1.0;
    }
    for col in 0..4 {
        let mut piv = col;
        let mut best = aug[col][col].abs();
        for (r, row) in aug.iter().enumerate().skip(col + 1) {
            if row[col].abs() > best {
                best = row[col].abs();
                piv = r;
            }
        }
        assert!(best > 1e-14, "singular 4x4 Gram matrix");
        if piv != col {
            aug.swap(col, piv);
        }
        let inv_diag = 1.0 / aug[col][col];
        for val in &mut aug[col] {
            *val *= inv_diag;
        }
        let piv_row = aug[col];
        for (r, row) in aug.iter_mut().enumerate() {
            if r == col {
                continue;
            }
            let fac = row[col];
            if fac != 0.0 {
                for (dst, &src) in row.iter_mut().zip(piv_row.iter()) {
                    *dst -= fac * src;
                }
            }
        }
    }
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        out[i].copy_from_slice(&aug[i][4..8]);
    }
    out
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
        assert!(best > 1e-13, "singular linear system at column {col}");
        if piv != col {
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
            b.swap(col, piv);
        }
        let diag = a[col * n + col];
        for r in (col + 1)..n {
            let fac = a[r * n + col] / diag;
            if fac != 0.0 {
                a[r * n + col] = 0.0;
                for j in (col + 1)..n {
                    a[r * n + j] -= fac * a[col * n + j];
                }
                b[r] -= fac * b[col];
            }
        }
    }
    let mut x = vec![0.0_f64; n];
    for i in (0..n).rev() {
        let mut sum = b[i];
        for j in (i + 1)..n {
            sum -= a[i * n + j] * x[j];
        }
        x[i] = sum / a[i * n + i];
    }
    x
}

fn binary_quadrupole(amp: f64, omega: f64, t: f64) -> [[f64; 3]; 3] {
    let phase = 2.0 * omega * t;
    let c = amp * phase.cos();
    let s = amp * phase.sin();
    let d = amp / 3.0;
    [[c + d, s, 0.0], [s, -c + d, 0.0], [0.0, 0.0, -2.0 * d]]
}

fn binary_quadrupole_d3_analytic(amp: f64, omega: f64, t: f64) -> [[f64; 3]; 3] {
    let phase = 2.0 * omega * t;
    let scale = 8.0 * amp * omega * omega * omega;
    let s = scale * phase.sin();
    let c = -scale * phase.cos();
    [[s, c, 0.0], [c, -s, 0.0], [0.0, 0.0, 0.0]]
}

fn static_spherical_quadrupole(mass: f64, radius: f64) -> [[f64; 3]; 3] {
    // Moment of inertia I_ij = (2/5) M R^2 delta_ij -> traceless Q_ij = I_ij - (1/3) Tr(I) delta_ij.
    let i_iso = 0.4 * mass * radius * radius;
    let inertia = [[i_iso, 0.0, 0.0], [0.0, i_iso, 0.0], [0.0, 0.0, i_iso]];
    let tr_third = (inertia[0][0] + inertia[1][1] + inertia[2][2]) / 3.0;
    let mut q = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            q[i][j] = inertia[i][j] - if i == j { tr_third } else { 0.0 };
        }
    }
    q
}

fn quadrupole_d3_fd_6pt_o4(f: impl Fn(f64) -> [[f64; 3]; 3], t: f64, h: f64) -> [[f64; 3]; 3] {
    let fp3 = f(t + 3.0 * h);
    let fp2 = f(t + 2.0 * h);
    let fp1 = f(t + h);
    let fm1 = f(t - h);
    let fm2 = f(t - 2.0 * h);
    let fm3 = f(t - 3.0 * h);
    let denom = 8.0 * h * h * h;
    let mut out = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = (-fp3[i][j] + 8.0 * fp2[i][j] - 13.0 * fp1[i][j] + 13.0 * fm1[i][j]
                - 8.0 * fm2[i][j]
                + fm3[i][j])
                / denom;
        }
    }
    out
}

fn tensor3_frob_sq(m: &[[f64; 3]; 3]) -> f64 {
    let mut s = 0.0;
    for row in m {
        for &v in row {
            s += v * v;
        }
    }
    s
}

struct Star16Cell {
    verts: [[f64; 4]; 8],
    hinges: [(usize, usize); 24],
    pair_to_hinge: [[Option<usize>; 8]; 8],
    simplices: [[usize; 4]; 16],
}

fn build_16cell_star() -> Star16Cell {
    let verts: [[f64; 4]; 8] = [
        [1.0, 0.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ];
    let mut hinges = [(0usize, 0usize); 24];
    let mut pair_to_hinge = [[None; 8]; 8];
    let mut h_idx = 0usize;
    for i in 0..8 {
        for j in (i + 1)..8 {
            if dot4(verts[i], verts[j]).abs() < 1e-12 {
                hinges[h_idx] = (i, j);
                pair_to_hinge[i][j] = Some(h_idx);
                pair_to_hinge[j][i] = Some(h_idx);
                h_idx += 1;
            }
        }
    }
    assert_eq!(h_idx, 24);

    let mut simplices = [[0usize; 4]; 16];
    let mut s_idx = 0usize;
    for s0 in [0usize, 1] {
        for s1 in [2usize, 3] {
            for s2 in [4usize, 5] {
                for s3 in [6usize, 7] {
                    simplices[s_idx] = [s0, s1, s2, s3];
                    s_idx += 1;
                }
            }
        }
    }
    assert_eq!(s_idx, 16);

    Star16Cell {
        verts,
        hinges,
        pair_to_hinge,
        simplices,
    }
}

// Exact 4D simplicial geometry from 32 actual edge lengths l[0..32]:
//   - edges 0..8: radial edges (center, v_r)
//   - edges 8..32: boundary edges (v_i, v_j) paired 1-to-1 with the 24 hinges
// Computes exact Heron hinge areas A_h(l), exact analytic partial derivatives dA_h/dl_e,
// exact 4 x 4 Gram matrices G_{pq}(l) = (l_{0p}^2 + l_{0q}^2 - l_{pq}^2) / 2,
// exact 4D dihedral angles theta_{sigma, h}(l) = arccos(-G^{-1}_{cd} / sqrt(G^{-1}_{cc} G^{-1}_{dd})),
// cancellation-free hinge deficits delta_h(l) = sum_{sigma in star(h)} arcsin(cos_theta) = 2 pi - sum theta,
// and exact Regge variation E_e(l) = sum_{h ni e} (dA_h / dl_e) delta_h(l).
fn eval_star_regge(star: &Star16Cell, l: &[f64; 32]) -> ([f64; 24], [f64; 32], f64) {
    let mut areas = [0.0_f64; 24];
    let mut da_da = [0.0_f64; 24];
    let mut da_db = [0.0_f64; 24];
    let mut da_dc = [0.0_f64; 24];

    for (h, &(i, j)) in star.hinges.iter().enumerate() {
        let a = l[i];
        let b = l[j];
        let c = l[8 + h];
        let a2 = a * a;
        let b2 = b * b;
        let c2 = c * c;
        let area16_sq = 2.0 * (a2 * b2 + b2 * c2 + c2 * a2) - (a2 * a2 + b2 * b2 + c2 * c2);
        assert!(area16_sq > 0.0, "degenerate triangle on hinge {h}");
        let area = 0.25 * area16_sq.sqrt();
        areas[h] = area;
        da_da[h] = a * (b2 + c2 - a2) / (8.0 * area);
        da_db[h] = b * (a2 + c2 - b2) / (8.0 * area);
        da_dc[h] = c * (a2 + b2 - c2) / (8.0 * area);
    }

    let mut deltas = [0.0_f64; 24];
    let mut angle_sums_acos = [0.0_f64; 24];

    for &simp in &star.simplices {
        let mut gram = [[0.0_f64; 4]; 4];
        for p in 0..4 {
            let lp = l[simp[p]];
            gram[p][p] = lp * lp;
            for q in (p + 1)..4 {
                let lq = l[simp[q]];
                let h_pq = star.pair_to_hinge[simp[p]][simp[q]]
                    .expect("simplex boundary vertices must be orthogonal");
                let l_pq = l[8 + h_pq];
                let val = 0.5 * (lp * lp + lq * lq - l_pq * l_pq);
                gram[p][q] = val;
                gram[q][p] = val;
            }
        }
        let g_inv = inv4(gram);
        for c in 0..4 {
            for d in (c + 1)..4 {
                let cos_theta =
                    (-g_inv[c][d] / (g_inv[c][c] * g_inv[d][d]).sqrt()).clamp(-1.0, 1.0);
                let mut o_verts = [0usize; 2];
                let mut o_pos = 0usize;
                for idx in 0..4 {
                    if idx != c && idx != d {
                        o_verts[o_pos] = simp[idx];
                        o_pos += 1;
                    }
                }
                let h_idx = star.pair_to_hinge[o_verts[0]][o_verts[1]]
                    .expect("every simplex interior 2-face must be a hinge");
                // Since star(h) has 4 simplices, 2 pi - sum arccos(y) = sum arcsin(y) identically.
                deltas[h_idx] += cos_theta.asin();
                angle_sums_acos[h_idx] += cos_theta.acos();
            }
        }
    }

    let mut max_acos_deficit_abs = 0.0_f64;
    for h in 0..24 {
        let def_acos = 2.0 * PI - angle_sums_acos[h];
        assert!(
            (deltas[h] - def_acos).abs() < 1e-12,
            "arcsin and arccos deficit definitions must match identically"
        );
        if def_acos.abs() > max_acos_deficit_abs {
            max_acos_deficit_abs = def_acos.abs();
        }
    }

    let mut e_regge = [0.0_f64; 32];
    for (h, &(i, j)) in star.hinges.iter().enumerate() {
        let d_h = deltas[h];
        e_regge[i] += da_da[h] * d_h;
        e_regge[j] += da_db[h] * d_h;
        e_regge[8 + h] += da_dc[h] * d_h;
    }

    let _ = areas;
    (deltas, e_regge, max_acos_deficit_abs)
}

struct ReggeBackreactionResult {
    flat_vacuum_deficit_err: f64,
    off_shell_bianchi_jt_r_norm: f64,
    off_shell_bianchi_jt_e_curved_norm: f64,
    off_shell_bianchi_jt_e_curved_rel_ratio: f64,
    curved_perturbation_max_deficit: f64,
    weyl_vacuum_max_deficit: f64,
    weyl_vacuum_linearized_einstein_err: f64,
    conserved_mass_kkt_einstein_residual: f64,
    conserved_mass_kkt_lambda_norm: f64,
    conserved_mass_curved_max_deficit: f64,
    conserved_mass_nonlinear_einstein_residual: f64,
    positive_mass_deficit_ratio: f64,
    nonconserved_source_lambda_norm: f64,
    nonconserved_source_regge_residual: f64,
    bianchi_residual: f64,
    binary_power_avg: f64,
    binary_power_analytic: f64,
    binary_power_rel_err: f64,
    orbiting_binary_quadrupole_power_positive: bool,
    static_spherical_quadrupole_power: f64,
}

fn compute_4d_regge_backreaction(mode: RunMode) -> ReggeBackreactionResult {
    let star = build_16cell_star();

    // 1. Flat 16-cell star (l_radial = 1, l_bdy = sqrt(2)): verify max |delta_h| < 1e-13.
    let mut l_flat = [0.0_f64; 32];
    for r in 0..8 {
        l_flat[r] = 1.0;
    }
    let sqrt2 = 2.0_f64.sqrt();
    for h in 0..24 {
        l_flat[8 + h] = sqrt2;
    }
    let (deltas_flat, e_flat, flat_vacuum_deficit_err) = eval_star_regge(&star, &l_flat);
    assert!(flat_vacuum_deficit_err < 1e-13);
    assert!(deltas_flat.iter().all(|&d| d.abs() < 1e-13));
    assert!(e_flat.iter().all(|&e| e.abs() < 1e-13));

    // 2. Central-vertex translation zero-mode Jacobian J_{e, mu} = dl_e / dx_{0, mu} (32 x 4)
    //    and 4-point O(h^4) central-difference 32 x 32 Regge Hessian R_{e, e'} = dE_e / dl_{e'}.
    let mut j_mat = [[0.0_f64; 4]; 32];
    for r in 0..8 {
        for mu in 0..4 {
            j_mat[r][mu] = -star.verts[r][mu];
        }
    }

    let h_fd_regge = 5e-4_f64;
    let mut r_mat = [[0.0_f64; 32]; 32];
    for e2 in 0..32 {
        let mut lp2 = l_flat;
        let mut lp1 = l_flat;
        let mut lm1 = l_flat;
        let mut lm2 = l_flat;
        lp2[e2] += 2.0 * h_fd_regge;
        lp1[e2] += h_fd_regge;
        lm1[e2] -= h_fd_regge;
        lm2[e2] -= 2.0 * h_fd_regge;
        let (_, ep2, _) = eval_star_regge(&star, &lp2);
        let (_, ep1, _) = eval_star_regge(&star, &lp1);
        let (_, em1, _) = eval_star_regge(&star, &lm1);
        let (_, em2, _) = eval_star_regge(&star, &lm2);
        for e1 in 0..32 {
            r_mat[e1][e2] = (-ep2[e1] + 8.0 * ep1[e1] - 8.0 * em1[e1] + em2[e1])
                / (12.0 * h_fd_regge);
        }
    }

    // Verify off-shell linearized Bianchi identity ||J^T R||_F < 1e-10 across all 32 edge columns.
    let mut jt_r_norm_sq = 0.0_f64;
    for mu in 0..4 {
        for e2 in 0..32 {
            let mut sum = 0.0_f64;
            for e1 in 0..32 {
                sum += j_mat[e1][mu] * r_mat[e1][e2];
            }
            jt_r_norm_sq += sum * sum;
        }
    }
    let off_shell_bianchi_jt_r_norm = jt_r_norm_sq.sqrt();
    assert!(
        off_shell_bianchi_jt_r_norm < 1e-10,
        "off-shell linearized Bianchi ||J^T R|| must vanish below 1e-10"
    );

    // Verify off-shell linearized Bianchi ||J^T E(l_curved)||_2 = O(eps^2) < 1e-10 (and relative
    // suppression ||J^T E(l_curved)||_2 / ||E(l_curved)||_2 < 1e-4) on a non-trivial asymmetric
    // curved 32-edge perturbation with strictly nonzero hinge deficits max |delta_h| > 0.
    let eps_curved = 2e-7_f64;
    let asym_rad: [f64; 8] = [1.0, -0.4, 0.7, 0.3, -0.6, 0.5, 0.2, -0.8];
    let mut l_curved = l_flat;
    for r in 0..8 {
        l_curved[r] += eps_curved * asym_rad[r];
    }
    for h in 0..24 {
        let sign = if h % 3 == 0 {
            0.9
        } else if h % 3 == 1 {
            -0.5
        } else {
            0.3
        };
        l_curved[8 + h] += eps_curved * sign;
    }
    let (deltas_curved, e_curved, _) = eval_star_regge(&star, &l_curved);
    let curved_perturbation_max_deficit = deltas_curved
        .iter()
        .fold(0.0_f64, |acc, &d| acc.max(d.abs()));
    assert!(
        curved_perturbation_max_deficit > 1e-7,
        "curved edge perturbation must produce strictly nonzero hinge deficits"
    );
    let e_curved_norm = e_curved.iter().map(|v| v * v).sum::<f64>().sqrt();
    assert!(
        e_curved_norm > 1e-7,
        "curved edge perturbation must have strictly nonzero ||E(l_curved)||"
    );
    let mut jt_e_curved_sq = 0.0_f64;
    for mu in 0..4 {
        let mut sum = 0.0_f64;
        for e in 0..32 {
            sum += j_mat[e][mu] * e_curved[e];
        }
        jt_e_curved_sq += sum * sum;
    }
    let off_shell_bianchi_jt_e_curved_norm = jt_e_curved_sq.sqrt();
    let off_shell_bianchi_jt_e_curved_rel_ratio = off_shell_bianchi_jt_e_curved_norm / e_curved_norm;
    assert!(
        off_shell_bianchi_jt_e_curved_norm < 1e-10,
        "off-shell linearized Bianchi ||J^T E(l_curved)|| must hold below 1e-10"
    );
    assert!(
        off_shell_bianchi_jt_e_curved_rel_ratio < 1e-4,
        "off-shell linearized Bianchi relative ratio ||J^T E|| / ||E|| must stay below 1e-4"
    );

    // 3. 4D Ricci-flat Weyl vacuum mode: pure boundary tidal perturbation (+eps_w on planes
    //    (0,1) and (2,3); -eps_w on planes (0,2) and (1,3)) yields nonzero 4D Riemann/Weyl
    //    deficits max |delta_h| > 5e-3 while solving the vacuum linearized Einstein equation R dl = 0.
    let eps_weyl = 1e-3_f64;
    let mut dl_weyl = [0.0_f64; 32];
    for (h, &(i, j)) in star.hinges.iter().enumerate() {
        let a0 = i / 2;
        let a1 = j / 2;
        if (a0 == 0 && a1 == 1) || (a0 == 2 && a1 == 3) {
            dl_weyl[8 + h] = eps_weyl;
        } else if (a0 == 0 && a1 == 2) || (a0 == 1 && a1 == 3) {
            dl_weyl[8 + h] = -eps_weyl;
        }
    }
    let mut l_weyl = l_flat;
    for e in 0..32 {
        l_weyl[e] += dl_weyl[e];
    }
    let (deltas_weyl, _, _) = eval_star_regge(&star, &l_weyl);
    let weyl_vacuum_max_deficit = deltas_weyl
        .iter()
        .fold(0.0_f64, |acc, &d| acc.max(d.abs()));
    let mut r_weyl_sq = 0.0_f64;
    for e1 in 0..32 {
        let mut sum = 0.0_f64;
        for e2 in 0..32 {
            sum += r_mat[e1][e2] * dl_weyl[e2];
        }
        r_weyl_sq += sum * sum;
    }
    let weyl_vacuum_linearized_einstein_err = r_weyl_sq.sqrt();
    assert!(
        weyl_vacuum_max_deficit > 1e-3,
        "4D Weyl vacuum mode must carry strictly nonzero hinge curvature"
    );
    assert!(
        weyl_vacuum_linearized_einstein_err < 1e-10,
        "4D Weyl vacuum mode must satisfy linearized vacuum Einstein equations R dl_weyl = 0"
    );

    // 4. Coupled gauge-fixed 12 x 12 KKT system [[R_rad, J_rad], [J_rad^T, 0]] on the 8 interior
    //    radial edge lengths (boundary edges fixed to Dirichlet data) with diffeomorphism gauge
    //    condition J_rad^T dl = 0.
    let dim = 12usize;
    let mut kkt = vec![0.0_f64; dim * dim];
    for i in 0..8 {
        for j in 0..8 {
            assert!(
                (r_mat[i][j] - r_mat[j][i]).abs() < 1e-10,
                "radial Regge Hessian must be symmetric"
            );
            kkt[i * dim + j] = 0.5 * (r_mat[i][j] + r_mat[j][i]);
        }
        for mu in 0..4 {
            kkt[i * dim + (8 + mu)] = j_mat[i][mu];
            kkt[(8 + mu) * dim + i] = j_mat[i][mu];
        }
    }

    // 4a. Conserved positive-mass source T_conserved (J^T T = 0):
    //     linear KKT solve followed by nonlinear Newton-KKT refinement on exact 4D dihedral angles.
    let kappa = 8.0 * PI * 1e-4;
    let t_conserved: [f64; 8] = [1.25, 1.25, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75];
    for mu in 0..4 {
        let mut jt_t = 0.0;
        for r in 0..8 {
            jt_t += j_mat[r][mu] * t_conserved[r];
        }
        assert!(jt_t.abs() < 1e-15, "T_conserved must satisfy J^T T = 0");
    }

    let mut rhs_conserved = vec![0.0_f64; dim];
    for r in 0..8 {
        rhs_conserved[r] = kappa * t_conserved[r];
    }
    let sol_conserved = solve_linear_system(dim, &kkt, &rhs_conserved);
    let dl_lin = &sol_conserved[..8];
    let lam_lin = &sol_conserved[8..12];

    let conserved_mass_kkt_lambda_norm = lam_lin.iter().map(|v| v * v).sum::<f64>().sqrt();
    let mut kkt_ein_err_sq = 0.0_f64;
    for i in 0..8 {
        let mut r_dl = 0.0;
        for j in 0..8 {
            r_dl += r_mat[i][j] * dl_lin[j];
        }
        let diff = r_dl - kappa * t_conserved[i];
        kkt_ein_err_sq += diff * diff;
    }
    let conserved_mass_kkt_einstein_residual = kkt_ein_err_sq.sqrt();
    assert!(conserved_mass_kkt_lambda_norm < 1e-10);
    assert!(conserved_mass_kkt_einstein_residual < 1e-10);

    // Nonlinear Newton-KKT refinement solving the exact curved 4D Regge equation E_rad(l_nl) = kappa T.
    let mut l_nl = l_flat;
    for r in 0..8 {
        l_nl[r] += dl_lin[r];
    }
    for _iter in 0..6 {
        let (_, e_cur, _) = eval_star_regge(&star, &l_nl);
        let mut rhs_step = vec![0.0_f64; dim];
        for r in 0..8 {
            rhs_step[r] = kappa * t_conserved[r] - e_cur[r];
        }
        for mu in 0..4 {
            let mut g_res = 0.0;
            for r in 0..8 {
                g_res += j_mat[r][mu] * (l_nl[r] - l_flat[r]);
            }
            rhs_step[8 + mu] = -g_res;
        }
        let step = solve_linear_system(dim, &kkt, &rhs_step);
        for r in 0..8 {
            l_nl[r] += step[r];
        }
    }
    let (deltas_nl, e_nl, _) = eval_star_regge(&star, &l_nl);
    assert!(
        deltas_nl.iter().all(|&d| d > 0.0),
        "localized positive mass must produce strictly positive hinge deficits on all 24 hinges"
    );
    let conserved_mass_curved_max_deficit =
        deltas_nl.iter().fold(0.0_f64, |acc, &d| acc.max(d.abs()));
    let conserved_mass_nonlinear_einstein_residual = (0..8)
        .map(|r| {
            let diff = e_nl[r] - kappa * t_conserved[r];
            diff * diff
        })
        .sum::<f64>()
        .sqrt();
    assert!(conserved_mass_curved_max_deficit > 1e-4);
    assert!(conserved_mass_nonlinear_einstein_residual < 1e-10);

    let sum_e_nl: f64 = (0..8).map(|r| e_nl[r]).sum();
    let sum_t_cons: f64 = t_conserved.iter().sum();
    let positive_mass_deficit_ratio = sum_e_nl / (kappa * sum_t_cons);

    let mut bianchi_res_sq = 0.0_f64;
    for mu in 0..4 {
        let mut acc = 0.0;
        for r in 0..8 {
            acc += j_mat[r][mu] * e_nl[r];
        }
        bianchi_res_sq += acc * acc;
    }
    let bianchi_residual = bianchi_res_sq.sqrt();
    assert!(bianchi_residual < 1e-10);

    // 4b. Non-conserved source NEGATIVE CONTROL T_bad (net force on central vertex, J^T T_bad != 0):
    //     KKT solver must produce a strictly nonzero Bianchi-obstruction multiplier ||lambda_bad|| > 0.1
    //     and strictly nonzero Regge Einstein residual ||R dl - kappa T_bad|| > 0.1.
    let kappa_t_bad: [f64; 8] = [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
    let mut rhs_bad = vec![0.0_f64; dim];
    for r in 0..8 {
        rhs_bad[r] = kappa_t_bad[r];
    }
    let sol_bad = solve_linear_system(dim, &kkt, &rhs_bad);
    let dl_bad = &sol_bad[..8];
    let lam_bad = &sol_bad[8..12];
    let nonconserved_source_lambda_norm = lam_bad.iter().map(|v| v * v).sum::<f64>().sqrt();
    let mut bad_res_sq = 0.0_f64;
    for i in 0..8 {
        let mut r_dl = 0.0;
        for j in 0..8 {
            r_dl += r_mat[i][j] * dl_bad[j];
        }
        let diff = r_dl - kappa_t_bad[i];
        bad_res_sq += diff * diff;
    }
    let nonconserved_source_regge_residual = bad_res_sq.sqrt();
    assert!(
        nonconserved_source_lambda_norm > 0.1,
        "non-conserved source must trigger a strictly nonzero Bianchi Lagrange multiplier"
    );
    assert!(
        nonconserved_source_regge_residual > 0.1,
        "non-conserved source cannot solve R dl = kappa T_bad"
    );

    // 5. 3D traceless symmetric quadrupole radiation power: orbiting circular binary
    //    (G = 1, c = 1, mu = 0.5, r = 2.0, omega = 0.25) vs static spherical mass control.
    let g_const = 1.0_f64;
    let c_const = 1.0_f64;
    let mu_mass = 0.5_f64;
    let r_sep = 2.0_f64;
    let omega = 0.25_f64;
    let amp = 0.5 * mu_mass * r_sep * r_sep;
    let binary_power_analytic = (32.0 / 5.0)
        * (g_const / c_const.powi(5))
        * mu_mass
        * mu_mass
        * r_sep.powi(4)
        * omega.powi(6);

    let n_samples = match mode {
        RunMode::Smoke => 64usize,
        RunMode::Full => 256usize,
    };
    let period = 2.0 * PI / omega;
    let h_fd = 1e-2;
    let mut binary_power_acc = 0.0;
    let mut static_power_acc = 0.0;

    for s in 0..n_samples {
        let t = (s as f64) * period / (n_samples as f64);
        let q_bin = binary_quadrupole(amp, omega, t);
        let tr_q = q_bin[0][0] + q_bin[1][1] + q_bin[2][2];
        assert!(tr_q.abs() < 1e-14, "binary quadrupole Q(t) must be traceless");
        for i in 0..3 {
            for j in 0..3 {
                assert!((q_bin[i][j] - q_bin[j][i]).abs() < 1e-14);
            }
        }
        let q3_bin = binary_quadrupole_d3_analytic(amp, omega, t);
        let q3_bin_fd = quadrupole_d3_fd_6pt_o4(|tau| binary_quadrupole(amp, omega, tau), t, h_fd);
        for i in 0..3 {
            for j in 0..3 {
                assert!(
                    (q3_bin[i][j] - q3_bin_fd[i][j]).abs() < 1e-7,
                    "analytic and 6-point O(h^4) finite-difference Q''' must agree"
                );
            }
        }
        binary_power_acc += (g_const / (5.0 * c_const.powi(5))) * tensor3_frob_sq(&q3_bin_fd);

        let q3_static =
            quadrupole_d3_fd_6pt_o4(|_tau| static_spherical_quadrupole(1.0, 1.0), t, h_fd);
        static_power_acc += (g_const / (5.0 * c_const.powi(5))) * tensor3_frob_sq(&q3_static);
    }

    let binary_power_avg = binary_power_acc / (n_samples as f64);
    let binary_power_rel_err =
        (binary_power_avg - binary_power_analytic).abs() / binary_power_analytic;
    assert!(
        binary_power_rel_err < 1e-7,
        "numerical binary Peters-Mathews quadrupole power must match analytic formula within 1e-7"
    );
    let static_spherical_quadrupole_power = static_power_acc / (n_samples as f64);
    let orbiting_binary_quadrupole_power_positive = binary_power_avg > 0.0;

    ReggeBackreactionResult {
        flat_vacuum_deficit_err,
        off_shell_bianchi_jt_r_norm,
        off_shell_bianchi_jt_e_curved_norm,
        off_shell_bianchi_jt_e_curved_rel_ratio,
        curved_perturbation_max_deficit,
        weyl_vacuum_max_deficit,
        weyl_vacuum_linearized_einstein_err,
        conserved_mass_kkt_einstein_residual,
        conserved_mass_kkt_lambda_norm,
        conserved_mass_curved_max_deficit,
        conserved_mass_nonlinear_einstein_residual,
        positive_mass_deficit_ratio,
        nonconserved_source_lambda_norm,
        nonconserved_source_regge_residual,
        bianchi_residual,
        binary_power_avg,
        binary_power_analytic,
        binary_power_rel_err,
        orbiting_binary_quadrupole_power_positive,
        static_spherical_quadrupole_power,
    }
}

// =================================================================================================
// PART 5: EXPLICIT 41-ITEM MASTER PHYSICS LEDGER PARTITION (6 + 20 + 11 + 4 = 41)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum LedgerCategory {
    ClosedBareRule,
    ClosedMinimalExtensions,
    IrreduciblePhysicsFrontier,
    PostulateOrLabExecution,
}

struct LedgerEntry {
    domain: &'static str,
    slug: &'static str,
    category: LedgerCategory,
}

const MASTER_LEDGER: [LedgerEntry; 41] = [
    // Closed directly on the bare rule (6 items)
    LedgerEntry { domain: "spacetime", slug: "3434-uniqueness", category: LedgerCategory::ClosedBareRule },
    LedgerEntry { domain: "spacetime", slug: "light-cone-speed-limit", category: LedgerCategory::ClosedBareRule },
    LedgerEntry { domain: "spacetime", slug: "c-p-t-cpt", category: LedgerCategory::ClosedBareRule },
    LedgerEntry { domain: "quantum-mechanics", slug: "unitarity", category: LedgerCategory::ClosedBareRule },
    LedgerEntry { domain: "quantum-mechanics", slug: "interference", category: LedgerCategory::ClosedBareRule },
    LedgerEntry { domain: "quantum-mechanics", slug: "no-signaling", category: LedgerCategory::ClosedBareRule },
    // Closed with minimal structural or dynamical extensions (20 items)
    LedgerEntry { domain: "spacetime", slug: "time-dilation", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "spacetime", slug: "length-contraction", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "quantum-mechanics", slug: "tunneling", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "quantum-mechanics", slug: "bell-violation", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "quantum-mechanics", slug: "error-correction", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "standard-model", slug: "charges", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "standard-model", slug: "anomaly-cancellation", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "standard-model", slug: "gauge-group", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "standard-model", slug: "three-generations", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "standard-model", slug: "spinors", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "electromagnetism", slug: "maxwells-equations", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "electromagnetism", slug: "coulombs-law", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "electromagnetism", slug: "landau-levels", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "electromagnetism", slug: "aharonov-bohm-phase", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "electromagnetism", slug: "quantum-hall-effects", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "gravity-cosmology", slug: "linearized-einstein-gravity", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "gravity-cosmology", slug: "schwarzschild-metric", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "gravity-cosmology", slug: "gravitational-waves", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "computation-mind", slug: "universal-reversible-computation", category: LedgerCategory::ClosedMinimalExtensions },
    LedgerEntry { domain: "computation-mind", slug: "content-addressable-memory", category: LedgerCategory::ClosedMinimalExtensions },
    // Irreducible physics and single-rule unification frontiers (11 items)
    LedgerEntry { domain: "spacetime", slug: "lorentz-symmetry", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "standard-model", slug: "electroweak-breaking", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "standard-model", slug: "cp-violation", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "standard-model", slug: "neutrinos", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "gravity-cosmology", slug: "cmb-peaks", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "gravity-cosmology", slug: "leptogenesis", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "open-problems", slug: "continuum-yang-mills-mass-gap", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "open-problems", slug: "cosmological-constant", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "open-problems", slug: "cabibbo-angle", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "open-problems", slug: "nonlinear-gravity-from-the-bare-rule", category: LedgerCategory::IrreduciblePhysicsFrontier },
    LedgerEntry { domain: "open-problems", slug: "dynamical-non-abelian-gauge-fields", category: LedgerCategory::IrreduciblePhysicsFrontier },
    // Base postulates and empirical or observational lab boundaries (4 items)
    LedgerEntry { domain: "computation-mind", slug: "information-synergy", category: LedgerCategory::PostulateOrLabExecution },
    LedgerEntry { domain: "computation-mind", slug: "intrinsic-valence", category: LedgerCategory::PostulateOrLabExecution },
    LedgerEntry { domain: "posited", slug: "selfless-elementary-experience", category: LedgerCategory::PostulateOrLabExecution },
    LedgerEntry { domain: "posited", slug: "born-rule-weighting", category: LedgerCategory::PostulateOrLabExecution },
];

struct MasterLedgerPartition {
    total_items: usize,
    closed_bare_rule: usize,
    closed_minimal_extensions: usize,
    irreducible_physics_frontiers: usize,
    postulates_or_lab_execution: usize,
}

fn compute_master_ledger_partition() -> MasterLedgerPartition {
    let mut seen_slugs: HashSet<&'static str> = HashSet::with_capacity(MASTER_LEDGER.len());
    let mut closed_bare_rule = 0usize;
    let mut closed_minimal_extensions = 0usize;
    let mut irreducible_physics_frontiers = 0usize;
    let mut postulates_or_lab_execution = 0usize;

    for entry in &MASTER_LEDGER {
        assert!(!entry.domain.is_empty(), "ledger domain must be non-empty");
        assert!(
            seen_slugs.insert(entry.slug),
            "duplicate ledger slug '{}'",
            entry.slug
        );
        match entry.category {
            LedgerCategory::ClosedBareRule => closed_bare_rule += 1,
            LedgerCategory::ClosedMinimalExtensions => closed_minimal_extensions += 1,
            LedgerCategory::IrreduciblePhysicsFrontier => irreducible_physics_frontiers += 1,
            LedgerCategory::PostulateOrLabExecution => postulates_or_lab_execution += 1,
        }
    }

    let total_items = MASTER_LEDGER.len();
    assert_eq!(
        closed_bare_rule
            + closed_minimal_extensions
            + irreducible_physics_frontiers
            + postulates_or_lab_execution,
        total_items
    );

    MasterLedgerPartition {
        total_items,
        closed_bare_rule,
        closed_minimal_extensions,
        irreducible_physics_frontiers,
        postulates_or_lab_execution,
    }
}

// =================================================================================================
// JSON SERIALIZATION & ENTRY POINT
// =================================================================================================

fn build_results_json(
    mode: RunMode,
    qec: &QecClassificationResult,
    fd_obs: &FiniteDensityObstructionResult,
    oct: &OctahedronGaugeResult,
    flux: &PrimitiveFluxResult,
    regge: &ReggeBackreactionResult,
    ledger: &MasterLedgerPartition,
) -> String {
    let mut out = String::with_capacity(8192);
    out.push_str("{\n");
    out.push_str("  \"schema_version\": \"dqg-v2\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));

    out.push_str("  \"qec_8layer_classification\": {\n");
    out.push_str(&format!(
        "    \"hc_bulk_total_stabilizers\": {},\n",
        qec.hc_bulk_total_stabilizers
    ));
    out.push_str(&format!(
        "    \"m_pair_preserved\": {},\n",
        qec.m_pair_preserved
    ));
    out.push_str(&format!("    \"m_pair_broken\": {},\n", qec.m_pair_broken));
    out.push_str(&format!(
        "    \"m_pair_code_space_identity\": {},\n",
        qec.m_pair_code_space_identity
    ));
    out.push_str(&format!(
        "    \"m_pair_sole_pair_nonzero_z_syndrome_count\": {},\n",
        qec.m_pair_sole_pair_nonzero_z_syndrome_count
    ));
    out.push_str(&format!(
        "    \"half_coin_d_commutes_with_z\": {},\n",
        qec.half_coin_d_commutes_with_z
    ));
    out.push_str(&format!(
        "    \"half_coin_d_commutes_with_uniform_z\": {},\n",
        qec.half_coin_d_commutes_with_uniform_z
    ));
    out.push_str(&format!(
        "    \"half_coin_d_breaks_odd_lift_z\": {},\n",
        qec.half_coin_d_breaks_odd_lift_z
    ));
    out.push_str(&format!(
        "    \"six_layer_types_classified\": {},\n",
        qec.six_layer_types_classified
    ));
    out.push_str(&format!(
        "    \"phi_odd_commutes_with_z\": {},\n",
        qec.phi_odd_commutes_with_z
    ));
    out.push_str(&format!(
        "    \"phi_odd_breaks_x\": {},\n",
        qec.phi_odd_breaks_x
    ));
    out.push_str(&format!(
        "    \"bounce_k_commutes_with_uniform_z\": {},\n",
        qec.bounce_k_commutes_with_uniform_z
    ));
    out.push_str(&format!(
        "    \"bounce_k_breaks_odd_lift_z\": {},\n",
        qec.bounce_k_breaks_odd_lift_z
    ));
    out.push_str(&format!(
        "    \"role_meet_m_meet_commutes_with_role_spin\": {},\n",
        qec.role_meet_m_meet_commutes_with_role_spin
    ));
    out.push_str(&format!(
        "    \"stream_s_fixed_points_on_24cell\": {},\n",
        qec.stream_s_fixed_points_on_24cell
    ));
    out.push_str(&format!(
        "    \"wf4_automorphism_cycle_preserved\": {},\n",
        qec.wf4_automorphism_cycle_preserved
    ));
    out.push_str(&format!(
        "    \"wf4_automorphism_cycle_syndrome_leakage\": {},\n",
        fmt_f64(qec.wf4_automorphism_cycle_syndrome_leakage)
    ));
    out.push_str(&format!(
        "    \"wf4_automorphism_cycle_nontrivial_action\": {},\n",
        qec.wf4_automorphism_cycle_nontrivial_action
    ));
    out.push_str(&format!(
        "    \"wf4_automorphism_cycle_moved_stabilizers\": {},\n",
        qec.wf4_automorphism_cycle_moved_stabilizers
    ));
    out.push_str(&format!(
        "    \"wf4_automorphism_page_entropy_checks_passed\": {}\n",
        qec.wf4_automorphism_page_entropy_checks_passed
    ));
    out.push_str("  },\n");

    out.push_str("  \"finite_density_bare_u_obstruction\": {\n");
    out.push_str(&format!(
        "    \"k2_positive_control_active_docks\": {},\n",
        fd_obs.k2_positive_control_active_docks
    ));
    out.push_str(&format!(
        "    \"k2_positive_control_mpair_offdiag_prob\": {},\n",
        fmt_f64(fd_obs.k2_positive_control_mpair_offdiag_prob)
    ));
    out.push_str(&format!(
        "    \"k2_non_pair_inactive_controls_passed\": {},\n",
        fd_obs.k2_non_pair_inactive_controls_passed
    ));
    out.push_str(&format!(
        "    \"k_ge_3_docks_checked\": {},\n",
        fd_obs.k_ge_3_docks_checked
    ));
    out.push_str(&format!(
        "    \"k_ge_3_mpair_active_count\": {},\n",
        fd_obs.k_ge_3_mpair_active_count
    ));
    out.push_str(&format!(
        "    \"k_ge_3_max_action_diff\": {},\n",
        fmt_f64(fd_obs.k_ge_3_max_action_diff)
    ));
    out.push_str(&format!(
        "    \"z2_48_parity_violations\": {},\n",
        fd_obs.z2_48_parity_violations
    ));
    out.push_str(&format!(
        "    \"z2_216_parity_violations\": {},\n",
        fd_obs.z2_216_parity_violations
    ));
    out.push_str(&format!(
        "    \"parity_transitions_checked\": {},\n",
        fd_obs.parity_transitions_checked
    ));
    out.push_str(&format!(
        "    \"m_meet_parity_transitions_checked_2role\": {},\n",
        fd_obs.m_meet_parity_transitions_checked_2role
    ));
    out.push_str(&format!(
        "    \"m_meet_parity_transitions_checked_9role\": {},\n",
        fd_obs.m_meet_parity_transitions_checked_9role
    ));
    out.push_str(&format!(
        "    \"single_hop_parity_neg_control_violations\": {}\n",
        fd_obs.single_hop_parity_neg_control_violations
    ));
    out.push_str("  },\n");

    out.push_str("  \"octahedron_gf3_gauge_qca\": {\n");
    out.push_str(&format!("    \"vertices\": {},\n", oct.vertices));
    out.push_str(&format!("    \"edges\": {},\n", oct.edges));
    out.push_str(&format!("    \"faces\": {},\n", oct.faces));
    out.push_str(&format!(
        "    \"one_skeleton_cycle_rank\": {},\n",
        oct.one_skeleton_cycle_rank
    ));
    out.push_str(&format!(
        "    \"h1_closed_complex\": {},\n",
        oct.h1_closed_complex
    ));
    out.push_str(&format!("    \"rank_d1\": {},\n", oct.rank_d1));
    out.push_str(&format!("    \"rank_d2\": {},\n", oct.rank_d2));
    out.push_str(&format!(
        "    \"bianchi_sum_mod3_max_err\": {},\n",
        oct.bianchi_sum_mod3_max_err
    ));
    out.push_str(&format!(
        "    \"open_7face_bianchi_neg_control_sum\": {},\n",
        oct.open_7face_bianchi_neg_control_sum
    ));
    out.push_str(&format!(
        "    \"gauss_violations_across_all_plaquette_shifts\": {},\n",
        oct.gauss_violations_across_all_plaquette_shifts
    ));
    out.push_str(&format!(
        "    \"gauss_violations_across_all_covariant_hops\": {},\n",
        oct.gauss_violations_across_all_covariant_hops
    ));
    out.push_str(&format!(
        "    \"non_covariant_hop_gauss_violations_neg_control\": {},\n",
        oct.non_covariant_hop_gauss_violations_neg_control
    ));
    out.push_str(&format!(
        "    \"octahedron_qca_unitarity_err\": {},\n",
        fmt_f64(oct.octahedron_qca_unitarity_err)
    ));
    out.push_str(&format!(
        "    \"octahedron_qca_gauge_covariance_max_err\": {},\n",
        fmt_f64(oct.octahedron_qca_gauge_covariance_max_err)
    ));
    out.push_str(&format!(
        "    \"octahedron_qca_dynamical_ab_prob_l1_diff\": {},\n",
        fmt_f64(oct.octahedron_qca_dynamical_ab_prob_l1_diff)
    ));
    out.push_str(&format!(
        "    \"octahedron_qca_dynamical_ab_state_diff\": {},\n",
        fmt_f64(oct.octahedron_qca_dynamical_ab_state_diff)
    ));
    out.push_str(&format!(
        "    \"octahedron_qca_ab_gauge_invariance_err\": {},\n",
        fmt_f64(oct.octahedron_qca_ab_gauge_invariance_err)
    ));
    out.push_str(&format!(
        "    \"octahedron_qca_pure_gauge_ab_prob_diff\": {},\n",
        fmt_f64(oct.octahedron_qca_pure_gauge_ab_prob_diff)
    ));
    out.push_str(&format!(
        "    \"transverse_corner_prob_pi6\": {},\n",
        fmt_f64(oct.transverse_corner_prob_pi6)
    ));
    out.push_str(&format!(
        "    \"static_flux_tube_holonomy_rad\": {},\n",
        fmt_f64(oct.static_flux_tube_holonomy_rad)
    ));
    out.push_str("    \"zn_gap_scaling_sweep\": [\n");
    for (idx, item) in oct.zn_gap_scaling_sweep.iter().enumerate() {
        let comma = if idx + 1 < oct.zn_gap_scaling_sweep.len() {
            ","
        } else {
            ""
        };
        out.push_str(&format!(
            "      {{ \"n\": {}, \"gap\": {}, \"upper_bound\": {} }}{}\n",
            item.n,
            fmt_f64(item.gap),
            fmt_f64(item.upper_bound),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    out.push_str("  \"primitive_flux_selection\": {\n");
    out.push_str(&format!(
        "    \"n_values_checked\": {},\n",
        fmt_usize_vec(&flux.n_values_checked)
    ));
    out.push_str(&format!(
        "    \"unique_witten_odd_minimizer_abs_n\": {},\n",
        flux.unique_witten_odd_minimizer_abs_n
    ));
    out.push_str(&format!(
        "    \"gap_to_n3_in_c0_units\": {},\n",
        fmt_f64(flux.gap_to_n3_in_c0_units)
    ));
    out.push_str(&format!(
        "    \"generations_at_minimizer\": {},\n",
        flux.generations_at_minimizer
    ));
    out.push_str(&format!(
        "    \"generations_at_n3\": {},\n",
        flux.generations_at_n3
    ));
    out.push_str(&format!(
        "    \"even_sectors_witten_excluded_count\": {},\n",
        flux.even_sectors_witten_excluded_count
    ));
    out.push_str(&format!(
        "    \"untwisted_nonzero_at_n0_n2_n3\": {}\n",
        flux.untwisted_nonzero_at_n0_n2_n3
    ));
    out.push_str("  },\n");

    out.push_str("  \"coupled_4d_regge_backreaction\": {\n");
    out.push_str(&format!(
        "    \"flat_vacuum_deficit_err\": {},\n",
        fmt_f64(regge.flat_vacuum_deficit_err)
    ));
    out.push_str(&format!(
        "    \"off_shell_bianchi_jt_r_norm\": {},\n",
        fmt_f64(regge.off_shell_bianchi_jt_r_norm)
    ));
    out.push_str(&format!(
        "    \"off_shell_bianchi_jt_e_curved_norm\": {},\n",
        fmt_f64(regge.off_shell_bianchi_jt_e_curved_norm)
    ));
    out.push_str(&format!(
        "    \"off_shell_bianchi_jt_e_curved_rel_ratio\": {},\n",
        fmt_f64(regge.off_shell_bianchi_jt_e_curved_rel_ratio)
    ));
    out.push_str(&format!(
        "    \"curved_perturbation_max_deficit\": {},\n",
        fmt_f64(regge.curved_perturbation_max_deficit)
    ));
    out.push_str(&format!(
        "    \"weyl_vacuum_max_deficit\": {},\n",
        fmt_f64(regge.weyl_vacuum_max_deficit)
    ));
    out.push_str(&format!(
        "    \"weyl_vacuum_linearized_einstein_err\": {},\n",
        fmt_f64(regge.weyl_vacuum_linearized_einstein_err)
    ));
    out.push_str(&format!(
        "    \"conserved_mass_kkt_einstein_residual\": {},\n",
        fmt_f64(regge.conserved_mass_kkt_einstein_residual)
    ));
    out.push_str(&format!(
        "    \"conserved_mass_kkt_lambda_norm\": {},\n",
        fmt_f64(regge.conserved_mass_kkt_lambda_norm)
    ));
    out.push_str(&format!(
        "    \"conserved_mass_curved_max_deficit\": {},\n",
        fmt_f64(regge.conserved_mass_curved_max_deficit)
    ));
    out.push_str(&format!(
        "    \"conserved_mass_nonlinear_einstein_residual\": {},\n",
        fmt_f64(regge.conserved_mass_nonlinear_einstein_residual)
    ));
    out.push_str(&format!(
        "    \"positive_mass_deficit_ratio\": {},\n",
        fmt_f64(regge.positive_mass_deficit_ratio)
    ));
    out.push_str(&format!(
        "    \"nonconserved_source_lambda_norm\": {},\n",
        fmt_f64(regge.nonconserved_source_lambda_norm)
    ));
    out.push_str(&format!(
        "    \"nonconserved_source_regge_residual\": {},\n",
        fmt_f64(regge.nonconserved_source_regge_residual)
    ));
    out.push_str(&format!(
        "    \"bianchi_residual\": {},\n",
        fmt_f64(regge.bianchi_residual)
    ));
    out.push_str(&format!(
        "    \"binary_power_avg\": {},\n",
        fmt_f64(regge.binary_power_avg)
    ));
    out.push_str(&format!(
        "    \"binary_power_analytic\": {},\n",
        fmt_f64(regge.binary_power_analytic)
    ));
    out.push_str(&format!(
        "    \"binary_power_rel_err\": {},\n",
        fmt_f64(regge.binary_power_rel_err)
    ));
    out.push_str(&format!(
        "    \"orbiting_binary_quadrupole_power_positive\": {},\n",
        regge.orbiting_binary_quadrupole_power_positive
    ));
    out.push_str(&format!(
        "    \"static_spherical_quadrupole_power\": {}\n",
        fmt_f64(regge.static_spherical_quadrupole_power)
    ));
    out.push_str("  },\n");

    out.push_str("  \"master_ledger_partition\": {\n");
    out.push_str(&format!("    \"total_items\": {},\n", ledger.total_items));
    out.push_str(&format!(
        "    \"closed_bare_rule\": {},\n",
        ledger.closed_bare_rule
    ));
    out.push_str(&format!(
        "    \"closed_minimal_extensions\": {},\n",
        ledger.closed_minimal_extensions
    ));
    out.push_str(&format!(
        "    \"irreducible_physics_frontiers\": {},\n",
        ledger.irreducible_physics_frontiers
    ));
    out.push_str(&format!(
        "    \"postulates_or_lab_execution\": {}\n",
        ledger.postulates_or_lab_execution
    ));
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let config = parse_args();

    let qec = compute_qec_8layer_classification();
    let fd_obs = compute_finite_density_obstruction(config.mode);
    let oct = compute_octahedron_gauge_qca(config.mode, config.threads);
    let flux = compute_primitive_flux_selection();
    let regge = compute_4d_regge_backreaction(config.mode);
    let ledger = compute_master_ledger_partition();

    let json = build_results_json(config.mode, &qec, &fd_obs, &oct, &flux, &regge, &ledger);

    if let Some(parent) = Path::new(&config.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            if let Err(err) = fs::create_dir_all(parent) {
                eprintln!(
                    "error: failed to create parent directory '{}': {err}",
                    parent.display()
                );
                process::exit(1);
            }
        }
    }
    if let Err(err) = fs::write(&config.out_path, &json) {
        eprintln!("error: failed to write '{}': {err}", config.out_path);
        process::exit(1);
    }
}

// =================================================================================================
// UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    fn compose_perm_pow(a: &[usize; 24], b: &[usize; 24], pow: usize) -> [usize; 24] {
        let mut cur = [0usize; 24];
        for (i, slot) in cur.iter_mut().enumerate() {
            *slot = i;
        }
        for _ in 0..pow {
            let mut next = [0usize; 24];
            for i in 0..24 {
                next[i] = a[b[cur[i]]];
            }
            cur = next;
        }
        cur
    }

    #[test]
    fn test_wf4_coxeter_relations_and_hc_bulk23_covariance() {
        let id: [usize; 24] = std::array::from_fn(|i| i);
        for k in 0..4 {
            assert_eq!(compose_perm_pow(&HC_WF4_PERM[k], &HC_WF4_PERM[k], 1), id);
        }
        assert_eq!(compose_perm_pow(&HC_WF4_PERM[0], &HC_WF4_PERM[1], 3), id);
        assert_eq!(compose_perm_pow(&HC_WF4_PERM[1], &HC_WF4_PERM[2], 4), id);
        assert_eq!(compose_perm_pow(&HC_WF4_PERM[2], &HC_WF4_PERM[3], 3), id);
        assert_eq!(compose_perm_pow(&HC_WF4_PERM[0], &HC_WF4_PERM[2], 2), id);
        assert_eq!(compose_perm_pow(&HC_WF4_PERM[0], &HC_WF4_PERM[3], 2), id);
        assert_eq!(compose_perm_pow(&HC_WF4_PERM[1], &HC_WF4_PERM[3], 2), id);

        let bulk23 = build_hc_bulk23();
        let mut rref: Vec<Vec<u8>> = bulk23.iter().map(flatten_vec48).collect();
        let pivots = gf3_rref(&mut rref);
        assert_eq!(pivots.len(), 23);

        for k in 0..4 {
            for row in &bulk23 {
                let mapped = hc_act_wf4(k, row);
                assert!(gf3_in_span(&rref, &pivots, &flatten_vec48(&mapped)));
            }
        }
    }

    #[test]
    fn test_qec_8layer_classification() {
        let res = compute_qec_8layer_classification();
        assert_eq!(res.hc_bulk_total_stabilizers, 23);
        assert_eq!(res.m_pair_preserved, 5);
        assert_eq!(res.m_pair_broken, 18);
        assert!(res.m_pair_code_space_identity);
        assert_eq!(res.m_pair_sole_pair_nonzero_z_syndrome_count, 24);
        assert!(!res.half_coin_d_commutes_with_z);
        assert!(res.half_coin_d_commutes_with_uniform_z);
        assert!(res.half_coin_d_breaks_odd_lift_z);
        assert_eq!(res.six_layer_types_classified, 6);
        assert!(res.phi_odd_commutes_with_z);
        assert!(res.phi_odd_breaks_x);
        assert!(res.bounce_k_commutes_with_uniform_z);
        assert!(res.bounce_k_breaks_odd_lift_z);
        assert!(res.role_meet_m_meet_commutes_with_role_spin);
        assert_eq!(res.stream_s_fixed_points_on_24cell, 0);
        assert_eq!(res.wf4_automorphism_cycle_preserved, 23);
        assert_eq!(res.wf4_automorphism_cycle_syndrome_leakage, 0.0);
        assert!(res.wf4_automorphism_cycle_nontrivial_action);
        assert!(res.wf4_automorphism_cycle_moved_stabilizers > 0);
        assert!(res.wf4_automorphism_page_entropy_checks_passed);
    }

    #[test]
    fn test_finite_density_bare_u_obstruction() {
        let res = compute_finite_density_obstruction(RunMode::Smoke);
        assert_eq!(res.k2_positive_control_active_docks, 12);
        assert!(res.k2_positive_control_mpair_offdiag_prob > 5e-4);
        assert!(res.k2_non_pair_inactive_controls_passed);
        assert!(res.k_ge_3_docks_checked >= 480);
        assert_eq!(res.k_ge_3_mpair_active_count, 0);
        assert_eq!(res.k_ge_3_max_action_diff, 0.0);
        assert_eq!(res.z2_48_parity_violations, 0);
        assert_eq!(res.z2_216_parity_violations, 0);
        assert!(res.parity_transitions_checked > 1000);
        assert!(res.m_meet_parity_transitions_checked_2role >= 240);
        assert!(res.m_meet_parity_transitions_checked_9role >= 240);
        assert_eq!(res.single_hop_parity_neg_control_violations, 2);
    }

    #[test]
    fn test_octahedron_gf3_gauge_qca() {
        let res = compute_octahedron_gauge_qca(RunMode::Smoke, 2);
        assert_eq!(res.vertices, 6);
        assert_eq!(res.edges, 12);
        assert_eq!(res.faces, 8);
        assert_eq!(res.one_skeleton_cycle_rank, 7);
        assert_eq!(res.h1_closed_complex, 0);
        assert_eq!(res.rank_d1, 5);
        assert_eq!(res.rank_d2, 7);
        assert_eq!(res.bianchi_sum_mod3_max_err, 0);
        assert_ne!(res.open_7face_bianchi_neg_control_sum, 0);
        assert_eq!(res.gauss_violations_across_all_plaquette_shifts, 0);
        assert_eq!(res.gauss_violations_across_all_covariant_hops, 0);
        assert_eq!(res.non_covariant_hop_gauss_violations_neg_control, 48);
        assert!(res.octahedron_qca_unitarity_err < 1e-13);
        assert!(res.octahedron_qca_gauge_covariance_max_err < 1e-13);
        assert!(res.octahedron_qca_dynamical_ab_prob_l1_diff > 0.1);
        assert!(res.octahedron_qca_dynamical_ab_state_diff > 0.1);
        assert!(res.octahedron_qca_ab_gauge_invariance_err < 1e-13);
        assert!(res.octahedron_qca_pure_gauge_ab_prob_diff < 1e-13);
        assert!((res.transverse_corner_prob_pi6 - 0.0625).abs() < 1e-15);
        assert!((res.static_flux_tube_holonomy_rad - 2.0 * PI / 3.0).abs() < 1e-14);
        assert_eq!(res.zn_gap_scaling_sweep.len(), 9);
        assert_eq!(res.zn_gap_scaling_sweep[0].n, 3);
        assert!((res.zn_gap_scaling_sweep[0].gap - 1.5).abs() < 1e-14);
        for item in &res.zn_gap_scaling_sweep {
            assert!(item.gap > 0.0 && item.gap <= item.upper_bound);
        }
        for win in res.zn_gap_scaling_sweep.windows(2) {
            assert!(win[1].gap < win[0].gap);
        }
    }

    #[test]
    fn test_primitive_flux_selection() {
        let res = compute_primitive_flux_selection();
        assert_eq!(res.n_values_checked, vec![0, 1, 2, 3, 4, 5]);
        assert_eq!(res.unique_witten_odd_minimizer_abs_n, 1);
        assert!((res.gap_to_n3_in_c0_units - 8.0).abs() < 1e-15);
        assert_eq!(res.generations_at_minimizer, 3);
        assert_eq!(res.generations_at_n3, 19);
        assert_eq!(res.even_sectors_witten_excluded_count, 3);
        assert!(res.untwisted_nonzero_at_n0_n2_n3);
    }

    #[test]
    fn test_coupled_4d_regge_backreaction() {
        let res = compute_4d_regge_backreaction(RunMode::Smoke);
        assert!(res.flat_vacuum_deficit_err < 1e-13);
        assert!(res.off_shell_bianchi_jt_r_norm < 1e-10);
        assert!(res.off_shell_bianchi_jt_e_curved_norm < 1e-10);
        assert!(res.off_shell_bianchi_jt_e_curved_rel_ratio < 1e-4);
        assert!(res.curved_perturbation_max_deficit > 1e-7);
        assert!(res.weyl_vacuum_max_deficit > 1e-3);
        assert!(res.weyl_vacuum_linearized_einstein_err < 1e-10);
        assert!(res.conserved_mass_kkt_einstein_residual < 1e-10);
        assert!(res.conserved_mass_kkt_lambda_norm < 1e-10);
        assert!(res.conserved_mass_curved_max_deficit > 1e-4);
        assert!(res.conserved_mass_nonlinear_einstein_residual < 1e-10);
        assert!((res.positive_mass_deficit_ratio - 1.0).abs() < 1e-10);
        assert!(res.nonconserved_source_lambda_norm > 0.1);
        assert!(res.nonconserved_source_regge_residual > 0.1);
        assert!(res.bianchi_residual < 1e-10);
        assert!(res.binary_power_rel_err < 1e-7);
        assert!((res.binary_power_analytic - 0.00625).abs() < 1e-15);
        assert!(res.orbiting_binary_quadrupole_power_positive);
        assert_eq!(res.static_spherical_quadrupole_power, 0.0);
    }

    #[test]
    fn test_master_ledger_partition() {
        let res = compute_master_ledger_partition();
        assert_eq!(res.total_items, 41);
        assert_eq!(res.closed_bare_rule, 6);
        assert_eq!(res.closed_minimal_extensions, 20);
        assert_eq!(res.irreducible_physics_frontiers, 11);
        assert_eq!(res.postulates_or_lab_execution, 4);
    }

    #[test]
    fn test_cli_argument_parsing() {
        let ok = parse_args_from(&[
            "bin".to_string(),
            "--mode".to_string(),
            "full".to_string(),
            "--threads".to_string(),
            "4".to_string(),
        ])
        .expect("valid full args must parse");
        assert_eq!(ok.mode, RunMode::Full);
        assert_eq!(ok.out_path, "results-full.json");
        assert_eq!(ok.threads, 4);

        let smoke = parse_args_from(&["bin".to_string(), "--mode".to_string(), "smoke".to_string()])
            .expect("valid smoke args must parse");
        assert_eq!(smoke.mode, RunMode::Smoke);
        assert_eq!(smoke.out_path, "results-smoke.json");

        assert!(parse_args_from(&["bin".to_string()]).is_err());
        assert!(parse_args_from(&[
            "bin".to_string(),
            "--mode".to_string(),
            "invalid".to_string()
        ])
        .is_err());
        assert!(parse_args_from(&[
            "bin".to_string(),
            "--mode".to_string(),
            "smoke".to_string(),
            "--bad".to_string()
        ])
        .is_err());
    }
}
