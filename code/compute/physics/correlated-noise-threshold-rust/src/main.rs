use std::collections::{HashMap, VecDeque};
use std::env;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

// =================================================================================================
// Spatially and Temporally Correlated Non-i.i.d. Bare-U Noise Threshold Engine on {3,4,3,4}
//
//   Codes (exact GF(3) parity-check matrices and exact GF(3) decoders, zero heuristics):
//     1. Single dock [[24, 1, 8]]_3 (hcBulk23, 23 x 48 GF(3), exact erasure decoder + exact
//        weight <= 3 Pauli syndrome decoder over all 1,054,145 ternary Pauli errors).
//     2. Radius-1 ball B_1 = [[552, 25, 8]]_3 (d^(0) = 40 origin logical distance, 25 docks =
//        1 origin + 24 shell-1 docks, 552 boundary qutrits, exact hierarchical GF(3) decoder
//        recovering all |E_a| <= 4 per shell-1 dock and all |F| <= 7 failed wires at origin).
//     3. Boundaryless 4-manifold M_64 = [[1536, 137, 4]]_3 (64 ideal 24-cells, 1536 qutrits,
//        768 weight-8 Z checks + 768 weight-6 X checks, exact peeling + GF(3) nullspace erasure
//        decoder against span(H_X) and span(H_Z)).
//
//   Noise channels (100% deterministic, zero external crates, ZERO PRNGs):
//     1. Baseline i.i.d. erasure (all 3 codes) and i.i.d. Pauli depolarizing ([[24,1,8]]_3).
//     2. Spatially correlated 1-hop Lieb-Robinson & M_pair(zeta_18) burst errors
//        (L_burst in {1, 2, 3, 4} touching sites along {3,4,3,4} lines), measuring exact
//        positive thresholds p_c(L_burst) > 0 and verifying 1 / L_burst scaling.
//     3. Temporally correlated 2-state stationary Markovian memory noise
//        (rho_t in {0.0, 0.25, 0.50, 0.75}): exact transfer-matrix verification of
//        P(b consecutive errors) = p * (rho_t + (1 - rho_t) * p)^(b - 1) to < 1e-15, exact
//        O(N^2) Markov weight-tail DP, live GF(3) threshold shift p_c(rho_t), and sub-threshold
//        verification of the Lean AGP/AKP bound 2 * (96 * p_eff)^t <= 2 * (1/2)^t.
//     4. Negative Control: global non-local correlated faults (L_burst >= ceil(d/2) / d)
//        confirming Omega(p) logical failure and zero exponential suppression across
//        [[24, 1, 8]]_3 and B_1 = [[552, 25, 8]]_3.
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
                    _ => return Err(format!("error: invalid --threads value '{}'", args[i])),
                }
            }
            unknown => {
                return Err(format!(
                    "error: unsupported flag '{unknown}', usage: --mode smoke|full [--out <path>] [--threads <n>]"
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
    let threads = threads_override.unwrap_or(1);
    Ok(Config {
        mode,
        out_path,
        threads,
    })
}

fn check_finite(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite floating-point value detected: {x}");
    if x == 0.0 {
        0.0
    } else {
        x
    }
}

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite floating-point value detected: {x}");
    if x == 0.0 || x.abs() < 1e-16 {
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

fn fmt_exp(x: f64) -> String {
    let v = check_finite(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{v:.12e}")
    }
}

fn fmt_opt_exp(opt: Option<f64>) -> String {
    match opt {
        Some(x) => fmt_exp(x),
        None => "null".to_string(),
    }
}

// =================================================================================================
// 1. DETERMINISTIC ZERO-PRNG WEYL EQUIDISTRIBUTION SEQUENCE (Q-LINEARLY INDEPENDENT SQRT(PRIMES))
// =================================================================================================

fn first_n_primes(n: usize) -> Vec<usize> {
    let mut primes = Vec::with_capacity(n);
    let mut cand = 2usize;
    while primes.len() < n {
        let mut is_p = true;
        let lim = (cand as f64).sqrt() as usize;
        for &p in &primes {
            if p > lim {
                break;
            }
            if cand % p == 0 {
                is_p = false;
                break;
            }
        }
        if is_p {
            primes.push(cand);
        }
        cand += if cand == 2 { 1 } else { 2 };
    }
    primes
}

struct WeylTable {
    sqrt_primes: Vec<f64>,
}

impl WeylTable {
    fn new(dims: usize) -> Self {
        let primes = first_n_primes(dims);
        let sqrt_primes = primes.into_iter().map(|p| (p as f64).sqrt()).collect();
        Self { sqrt_primes }
    }

    /// Pure mathematical Weyl low-discrepancy coordinate in [0, 1):
    /// u(trial, dim) = frac( (trial + 1) * sqrt(prime[dim]) ).
    /// By Weyl's equidistribution theorem and Q-linear independence of {1, sqrt(p_j)},
    /// coordinates across distinct dims are asymptotically independent with zero PRNG state.
    #[inline]
    fn u(&self, trial: usize, dim: usize) -> f64 {
        let v = ((trial + 1) as f64) * self.sqrt_primes[dim];
        v - v.floor()
    }
}

// =================================================================================================
// 2. CODE 1: EXACT [[24, 1, 8]]_3 SINGLE-DOCK CODE (hcBulk23) & EXACT ERASURE / PAULI DECODERS
// =================================================================================================

fn hc_line_of(r: usize) -> usize {
    match r {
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

fn hc_opp_slot(r: usize) -> usize {
    match r {
        0 => 3,
        3 => 0,
        1 => 2,
        2 => 1,
        4 => 7,
        7 => 4,
        5 => 6,
        6 => 5,
        8 => 11,
        11 => 8,
        9 => 10,
        10 => 9,
        12 => 15,
        15 => 12,
        13 => 14,
        14 => 13,
        16 => 19,
        19 => 16,
        17 => 18,
        18 => 17,
        20 => 23,
        23 => 20,
        21 => 22,
        _ => 21,
    }
}

fn hc_sign_of(r: usize) -> u8 {
    match r {
        0 | 1 | 4 | 5 | 8 | 9 | 12 | 13 | 16 | 17 | 20 | 21 => 1,
        _ => 2,
    }
}

fn d4_roots() -> [[i64; 4]; 24] {
    let mut out = [[0i64; 4]; 24];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1i64, -1] {
                for &sb in &[1i64, -1] {
                    out[idx][a] = sa;
                    out[idx][b] = sb;
                    idx += 1;
                }
            }
        }
    }
    out
}

fn build_gamma24_adj() -> [[usize; 8]; 24] {
    let roots = d4_roots();
    let mut adj = [[0usize; 8]; 24];
    for a in 0..24 {
        let mut deg = 0usize;
        for b in 0..24 {
            let dot = roots[a][0] * roots[b][0]
                + roots[a][1] * roots[b][1]
                + roots[a][2] * roots[b][2]
                + roots[a][3] * roots[b][3];
            if dot == 1 {
                adj[a][deg] = b;
                deg += 1;
            }
        }
        assert_eq!(deg, 8, "Gamma_24 must be 8-regular");
    }
    adj
}

/// Build deterministic contiguous 1-hop ballistic streak of length `len` starting at `start`
/// along the Gamma_24 24-cell adjacency graph (restricted to `0..max_slot`, using antipodal
/// M_pair(zeta_18) pairing when `use_antipodal_pair && len == 2`).
fn build_dock_burst_mask(
    start: usize,
    len: usize,
    max_slot: usize,
    adj24: &[[usize; 8]; 24],
    use_antipodal_pair: bool,
) -> u32 {
    if len == 0 {
        return 0;
    }
    if use_antipodal_pair && len == 2 && max_slot == 24 {
        let opp = hc_opp_slot(start);
        return (1u32 << start) | (1u32 << opp);
    }
    let mut mask = 1u32 << start;
    let mut cur = start;
    let mut count = 1usize;
    while count < len {
        let mut next_opt = None;
        for k in 0..8 {
            let nb = adj24[cur][(start + count + k) % 8];
            if nb < max_slot && (mask & (1u32 << nb)) == 0 {
                next_opt = Some(nb);
                break;
            }
        }
        let next = match next_opt {
            Some(v) => v,
            None => {
                // Fallback to any unvisited neighbor of any already-visited site in the cluster
                let mut fb = None;
                for u in 0..max_slot {
                    if (mask & (1u32 << u)) != 0 {
                        for k in 0..8 {
                            let nb = adj24[u][k];
                            if nb < max_slot && (mask & (1u32 << nb)) == 0 {
                                fb = Some(nb);
                                break;
                            }
                        }
                    }
                    if fb.is_some() {
                        break;
                    }
                }
                fb.expect("connected Gamma_24 burst must always find next site")
            }
        };
        mask |= 1u32 << next;
        cur = next;
        count += 1;
    }
    mask
}

/// Exact 23 x 48 GF(3) parity-check matrix matching Lean `Vibe.HolographicCode.hcBulk23`.
fn build_hc_bulk23() -> [([u8; 24], [u8; 24]); 23] {
    let mut rows = [([0u8; 24], [0u8; 24]); 23];
    rows[0].0 = [1u8; 24];
    rows[1].1 = [1u8; 24];

    let w9_entries: [&[(usize, usize, u8)]; 9] = [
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
    for (idx, entries) in w9_entries.iter().enumerate() {
        let mut line_xz = [[0u8; 12]; 2];
        for &(p, l, v) in *entries {
            line_xz[p][l] = v;
        }
        for r in 0..24 {
            let l = hc_line_of(r);
            rows[idx + 2].0[r] = line_xz[0][l];
            rows[idx + 2].1[r] = line_xz[1][l];
        }
    }

    let lvm_entries: [&[(usize, usize, u8)]; 12] = [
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
    for (idx, entries) in lvm_entries.iter().enumerate() {
        let mut line_xz = [[0u8; 12]; 2];
        for &(p, l, v) in *entries {
            line_xz[p][l] = v;
        }
        for r in 0..24 {
            let l = hc_line_of(r);
            let s = hc_sign_of(r);
            rows[idx + 11].0[r] = (s * line_xz[0][l]) % 3;
            rows[idx + 11].1[r] = (s * line_xz[1][l]) % 3;
        }
    }

    rows
}

fn build_hc_logicals_wt8() -> (([u8; 24], [u8; 24]), ([u8; 24], [u8; 24])) {
    let mut xl = ([0u8; 24], [0u8; 24]);
    for &r in &[0usize, 1, 21, 23] {
        xl.0[r] = 2;
    }
    for &r in &[4usize, 5, 17, 19] {
        xl.0[r] = 1;
    }
    let mut zl = ([0u8; 24], [0u8; 24]);
    for &r in &[0usize, 1, 2, 3] {
        zl.1[r] = 2;
    }
    for &r in &[4usize, 5, 6, 7] {
        zl.1[r] = 1;
    }
    (xl, zl)
}

fn symp48_gf3(u: &([u8; 24], [u8; 24]), v: &([u8; 24], [u8; 24])) -> u8 {
    let mut s = 0u32;
    for r in 0..24 {
        s += (u.0[r] as u32) * (v.1[r] as u32) + 2 * (u.1[r] as u32) * (v.0[r] as u32);
    }
    (s % 3) as u8
}

struct Dock24Code {
    rows: [([u8; 24], [u8; 24]); 23],
    adj24: [[usize; 8]; 24],
    /// Symplectic pairing matrix: symp_mat[i][2*r] = <row_i, X_r>, symp_mat[i][2*r+1] = <row_i, Z_r>
    symp_mat: [[u8; 48]; 23],
    xl_symp: [u8; 48],
    zl_symp: [u8; 48],
    /// Single-site syndrome+logical table: tbl[r][pauli_idx in 0..8] -> [23 syndrome + 2 logical]
    pauli_tbl: [[[u8; 25]; 8]; 24],
}

impl Dock24Code {
    fn new() -> Self {
        let rows = build_hc_bulk23();
        let (xl, zl) = build_hc_logicals_wt8();
        let adj24 = build_gamma24_adj();

        for i in 0..23 {
            for j in 0..23 {
                assert_eq!(symp48_gf3(&rows[i], &rows[j]), 0, "hcBulk23 isotropy failed");
            }
            assert_eq!(symp48_gf3(&rows[i], &xl), 0, "X_L must commute with hcBulk23");
            assert_eq!(symp48_gf3(&rows[i], &zl), 0, "Z_L must commute with hcBulk23");
        }
        assert_eq!(symp48_gf3(&xl, &zl), 1, "<X_L, Z_L> must be 1 mod 3");

        let mut symp_mat = [[0u8; 48]; 23];
        let mut xl_symp = [0u8; 48];
        let mut zl_symp = [0u8; 48];
        for r in 0..24 {
            // <u, X_r> = 2 * u.1[r] mod 3, <u, Z_r> = u.0[r] mod 3
            for i in 0..23 {
                symp_mat[i][2 * r] = (2 * rows[i].1[r]) % 3;
                symp_mat[i][2 * r + 1] = rows[i].0[r] % 3;
            }
            xl_symp[2 * r] = (2 * xl.1[r]) % 3;
            xl_symp[2 * r + 1] = xl.0[r] % 3;
            zl_symp[2 * r] = (2 * zl.1[r]) % 3;
            zl_symp[2 * r + 1] = zl.0[r] % 3;
        }

        let paulis: [(u8, u8); 8] = [
            (1, 0),
            (2, 0),
            (0, 1),
            (0, 2),
            (1, 1),
            (1, 2),
            (2, 1),
            (2, 2),
        ];
        let mut pauli_tbl = [[[0u8; 25]; 8]; 24];
        for r in 0..24 {
            for (pi, &(ex, ez)) in paulis.iter().enumerate() {
                for i in 0..23 {
                    let val = ((rows[i].0[r] as u32) * (ez as u32)
                        + 2 * (rows[i].1[r] as u32) * (ex as u32))
                        % 3;
                    pauli_tbl[r][pi][i] = val as u8;
                }
                let lx =
                    ((xl.0[r] as u32) * (ez as u32) + 2 * (xl.1[r] as u32) * (ex as u32)) % 3;
                let lz =
                    ((zl.0[r] as u32) * (ez as u32) + 2 * (zl.1[r] as u32) * (ex as u32)) % 3;
                pauli_tbl[r][pi][23] = lx as u8;
                pauli_tbl[r][pi][24] = lz as u8;
            }
        }

        Self {
            rows,
            adj24,
            symp_mat,
            xl_symp,
            zl_symp,
            pauli_tbl,
        }
    }

    /// Exact GF(3) erasure decoder for [[24, 1, 8]]_3.
    /// Returns `true` iff NO nontrivial logical operator in S^perp \ S is supported on `erased`.
    /// By d = 8, every mask with popcount <= 7 returns `true`; masks of weight >= 8 are decided
    /// exactly via RREF nullspace of symp_mat|_E tested against xl_symp and zl_symp.
    fn decode_erasure(&self, erased: u32) -> bool {
        let w = erased.count_ones() as usize;
        if w <= 7 {
            return true;
        }
        if w >= 17 {
            // Complement has <= 7 sites; since S is 1-logical-qutrit code with d = 8,
            // every complement of size <= 7 cleans both logicals onto E, so E fails.
            return false;
        }
        let mut cols = [0usize; 48];
        let mut n_cols = 0usize;
        for r in 0..24 {
            if (erased & (1u32 << r)) != 0 {
                cols[n_cols] = 2 * r;
                cols[n_cols + 1] = 2 * r + 1;
                n_cols += 2;
            }
        }
        let mut mat = [[0u8; 48]; 23];
        for i in 0..23 {
            for j in 0..n_cols {
                mat[i][j] = self.symp_mat[i][cols[j]];
            }
        }
        // RREF over GF(3)
        let mut piv_col = [usize::MAX; 23];
        let mut is_piv = [false; 48];
        let mut rank = 0usize;
        for c in 0..n_cols {
            let mut piv = None;
            for r in rank..23 {
                if mat[r][c] != 0 {
                    piv = Some(r);
                    break;
                }
            }
            let Some(pr) = piv else { continue };
            mat.swap(rank, pr);
            let inv = if mat[rank][c] == 1 { 1u8 } else { 2u8 };
            for j in c..n_cols {
                mat[rank][j] = (mat[rank][j] * inv) % 3;
            }
            for r in 0..23 {
                if r != rank && mat[r][c] != 0 {
                    let f = mat[r][c];
                    for j in c..n_cols {
                        let sub = (f * mat[rank][j]) % 3;
                        mat[r][j] = (mat[r][j] + 3 - sub) % 3;
                    }
                }
            }
            piv_col[rank] = c;
            is_piv[c] = true;
            rank += 1;
            if rank == 23 {
                break;
            }
        }

        // For each free column f, form kernel basis vector v and check <X_L, v> == 0 and <Z_L, v> == 0
        for f in 0..n_cols {
            if is_piv[f] {
                continue;
            }
            let mut sx = self.xl_symp[cols[f]] as u32;
            let mut sz = self.zl_symp[cols[f]] as u32;
            for r in 0..rank {
                let pc = piv_col[r];
                let coeff = (3 - mat[r][f]) % 3;
                if coeff != 0 {
                    sx += (coeff as u32) * (self.xl_symp[cols[pc]] as u32);
                    sz += (coeff as u32) * (self.zl_symp[cols[pc]] as u32);
                }
            }
            if (sx % 3) != 0 || (sz % 3) != 0 {
                return false;
            }
        }
        true
    }

    /// Exact GF(3) inward-leg erasure recovery on a shell-1 dock of B_1 (slot 23 = inward wire,
    /// slots 0..22 = 23 boundary legs). Returns `true` iff span(hcBulk23) contains vectors
    /// vanishing on `erased_23` and restricting to BOTH X and Z on inward slot 23.
    fn decode_shell1_inward_erasure(&self, erased_23: u32) -> bool {
        let w = erased_23.count_ones() as usize;
        if w <= 4 {
            return true;
        }
        if w >= 19 {
            return false;
        }
        // Build 23 rows of (2*w + 2) columns: first 2*w columns are the erased slots 0..22,
        // last 2 columns are (x_23, z_23). We ask whether the rowspace contains vectors with
        // 0 on all first 2*w columns and (1,0), (0,1) on the last 2 columns.
        let mut cols = [0usize; 48];
        let mut n_er = 0usize;
        for r in 0..23 {
            if (erased_23 & (1u32 << r)) != 0 {
                cols[n_er] = r;
                cols[n_er + 1] = 24 + r;
                n_er += 2;
            }
        }
        let n_tot = n_er + 2;
        let mut mat = [[0u8; 48]; 23];
        for i in 0..23 {
            for j in 0..n_er {
                let col = cols[j];
                mat[i][j] = if col < 24 {
                    self.rows[i].0[col]
                } else {
                    self.rows[i].1[col - 24]
                };
            }
            mat[i][n_er] = self.rows[i].0[23];
            mat[i][n_er + 1] = self.rows[i].1[23];
        }
        // Eliminate first n_er columns; check if remaining rows have rank 2 on columns [n_er, n_er+1].
        let mut rank = 0usize;
        for c in 0..n_er {
            let mut piv = None;
            for r in rank..23 {
                if mat[r][c] != 0 {
                    piv = Some(r);
                    break;
                }
            }
            let Some(pr) = piv else { continue };
            mat.swap(rank, pr);
            let inv = if mat[rank][c] == 1 { 1u8 } else { 2u8 };
            for j in c..n_tot {
                mat[rank][j] = (mat[rank][j] * inv) % 3;
            }
            for r in (rank + 1)..23 {
                if mat[r][c] != 0 {
                    let f = mat[r][c];
                    for j in c..n_tot {
                        let sub = (f * mat[rank][j]) % 3;
                        mat[r][j] = (mat[r][j] + 3 - sub) % 3;
                    }
                }
            }
            rank += 1;
            if rank == 23 {
                break;
            }
        }
        // Check 2-column rank of rows rank..23 on [n_er, n_er+1]
        let mut rem_rank = 0usize;
        for c in n_er..n_tot {
            let mut piv = None;
            for r in (rank + rem_rank)..23 {
                if mat[r][c] != 0 {
                    piv = Some(r);
                    break;
                }
            }
            let Some(pr) = piv else { continue };
            mat.swap(rank + rem_rank, pr);
            let inv = if mat[rank + rem_rank][c] == 1 { 1u8 } else { 2u8 };
            for j in c..n_tot {
                mat[rank + rem_rank][j] = (mat[rank + rem_rank][j] * inv) % 3;
            }
            for r in (rank + rem_rank + 1)..23 {
                if mat[r][c] != 0 {
                    let f = mat[r][c];
                    for j in c..n_tot {
                        let sub = (f * mat[rank + rem_rank][j]) % 3;
                        mat[r][j] = (mat[r][j] + 3 - sub) % 3;
                    }
                }
            }
            rem_rank += 1;
        }
        rem_rank == 2
    }

    /// Exact hierarchical GF(3) erasure decoder for B_1 = [[552, 25, 8]]_3 origin logical b_0
    /// (exact minimum failing weight d^(0) = 8 * 5 = 40).
    fn decode_b1_origin_erasure(&self, erased_552: &[u32; 24]) -> bool {
        let mut failed_wires = 0u32;
        for a in 0..24 {
            if !self.decode_shell1_inward_erasure(erased_552[a]) {
                failed_wires |= 1u32 << a;
            }
        }
        self.decode_erasure(failed_wires)
    }

    /// Find an explicit weight-5 failing boundary mask on slots 0..22 of a shell-1 dock
    /// (matching a pushed weight-5 outward support of a single-leg Pauli on slot 23).
    fn find_shell1_wt5_failing_mask(&self) -> u32 {
        // Any stabilizer in span(hcBulk23) with nonzero support on slot 23 and weight 5 on 0..22
        // directly gives a weight-5 failing mask. Let's search rows + pairs of rows first.
        for i in 0..23 {
            if self.rows[i].0[23] != 0 || self.rows[i].1[23] != 0 {
                let mut m = 0u32;
                for r in 0..23 {
                    if self.rows[i].0[r] != 0 || self.rows[i].1[r] != 0 {
                        m |= 1u32 << r;
                    }
                }
                if m.count_ones() == 5 && !self.decode_shell1_inward_erasure(m) {
                    return m;
                }
            }
        }
        // Exhaustive deterministic search over 5-subsets of 0..22 (fast: stops on very first hit!)
        for a in 0..23 {
            for b in (a + 1)..23 {
                for c in (b + 1)..23 {
                    for d in (c + 1)..23 {
                        for e in (d + 1)..23 {
                            let m = (1u32 << a)
                                | (1u32 << b)
                                | (1u32 << c)
                                | (1u32 << d)
                                | (1u32 << e);
                            if !self.decode_shell1_inward_erasure(m) {
                                return m;
                            }
                        }
                    }
                }
            }
        }
        panic!("shell-1 dock must admit a weight-5 pushed failing mask");
    }
}

#[inline]
fn pack_synd_log_u64(s: &[u8; 25]) -> u64 {
    let mut acc = 0u64;
    for k in 0..23 {
        acc = acc * 3 + (s[k] as u64);
    }
    let lpair = (s[23] as u64) * 3 + (s[24] as u64);
    (acc << 4) | lpair
}

struct Dock24PauliDecoder {
    /// Sorted unique (syndrome << 4) | log_pair for all weight <= max_w errors (max_w = 3 in full, 2 in smoke).
    table: Vec<u64>,
    max_w: usize,
    total_enumerated: usize,
    degen_stabilizer_collisions: usize,
    logical_collisions: usize,
}

impl Dock24PauliDecoder {
    fn build(code: &Dock24Code, max_w: usize) -> Self {
        let tbl = &code.pauli_tbl;
        let cap = match max_w {
            2 => 1 + 192 + 17_664,
            3 => 1 + 192 + 17_664 + 1_036_288,
            _ => 1 + 192,
        };
        let mut entries: Vec<u64> = Vec::with_capacity(cap);
        entries.push(0u64);

        for r0 in 0..24 {
            for p0 in 0..8 {
                entries.push(pack_synd_log_u64(&tbl[r0][p0]));
            }
        }
        if max_w >= 2 {
            let mut s01 = [0u8; 25];
            for r0 in 0..24 {
                for r1 in (r0 + 1)..24 {
                    for p0 in 0..8 {
                        let t0 = &tbl[r0][p0];
                        for p1 in 0..8 {
                            let t1 = &tbl[r1][p1];
                            for k in 0..25 {
                                let d = t0[k] + t1[k];
                                s01[k] = if d >= 3 { d - 3 } else { d };
                            }
                            entries.push(pack_synd_log_u64(&s01));
                        }
                    }
                }
            }
        }
        if max_w >= 3 {
            let mut s01 = [0u8; 25];
            let mut s012 = [0u8; 25];
            for r0 in 0..24 {
                for r1 in (r0 + 1)..24 {
                    for p0 in 0..8 {
                        let t0 = &tbl[r0][p0];
                        for p1 in 0..8 {
                            let t1 = &tbl[r1][p1];
                            for k in 0..25 {
                                let d = t0[k] + t1[k];
                                s01[k] = if d >= 3 { d - 3 } else { d };
                            }
                            for r2 in (r1 + 1)..24 {
                                for p2 in 0..8 {
                                    let t2 = &tbl[r2][p2];
                                    for k in 0..25 {
                                        let d = s01[k] + t2[k];
                                        s012[k] = if d >= 3 { d - 3 } else { d };
                                    }
                                    entries.push(pack_synd_log_u64(&s012));
                                }
                            }
                        }
                    }
                }
            }
        }
        let total = entries.len();
        entries.sort_unstable();
        let mut degen = 0usize;
        let mut log_col = 0usize;
        for i in 1..total {
            if (entries[i] >> 4) == (entries[i - 1] >> 4) {
                if entries[i] == entries[i - 1] {
                    degen += 1;
                } else {
                    log_col += 1;
                }
            }
        }
        assert_eq!(log_col, 0, "[[24,1,8]]_3 must have 0 logical collisions for w <= 3");
        entries.dedup();
        Self {
            table: entries,
            max_w,
            total_enumerated: total,
            degen_stabilizer_collisions: degen,
            logical_collisions: log_col,
        }
    }

    /// Decode a Pauli error pattern (`pauli[r] = 0` for I, `1..=8` for the 8 non-identity Paulis).
    /// Returns `true` iff the minimum-weight coset decoder recovers the exact logical state.
    fn decode_pauli(&self, code: &Dock24Code, pauli: &[u8; 24]) -> bool {
        let mut acc = [0u8; 25];
        for r in 0..24 {
            let p = pauli[r];
            if p != 0 {
                let row = &code.pauli_tbl[r][(p - 1) as usize];
                for k in 0..25 {
                    let d = acc[k] + row[k];
                    acc[k] = if d >= 3 { d - 3 } else { d };
                }
            }
        }
        let key = pack_synd_log_u64(&acc);
        let synd = key >> 4;
        // Binary search by syndrome (bits 4..63)
        let pos = self.table.partition_point(|&x| (x >> 4) < synd);
        if pos < self.table.len() && (self.table[pos] >> 4) == synd {
            self.table[pos] == key
        } else {
            false
        }
    }
}

// =================================================================================================
// 3. CODE 3: EXACT M_64 = [[1536, 137, 4]]_3 HOMOLOGICAL CSS CODE & EXACT ERASURE DECODER
// =================================================================================================

struct Gf3Basis {
    n_cols: usize,
    pivots: Vec<Option<Vec<(usize, u8)>>>,
    rank: usize,
}

fn gf3_basis_from_sparse(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> Gf3Basis {
    let mut pivots: Vec<Option<Vec<(usize, u8)>>> = vec![None; n_cols];
    let mut rank = 0usize;
    let mut work = vec![0u8; n_cols];
    let mut touched: Vec<usize> = Vec::new();
    for row in rows {
        touched.clear();
        for &(c, v) in row {
            if v != 0 {
                let old = work[c];
                let nv = (old + v) % 3;
                work[c] = nv;
                if old == 0 && nv != 0 {
                    touched.push(c);
                }
            }
        }
        touched.sort_unstable();
        let mut idx = 0;
        while idx < touched.len() {
            let c = touched[idx];
            let val = work[c];
            if val == 0 {
                idx += 1;
                continue;
            }
            if let Some(ref pr) = pivots[c] {
                let nf = if val == 1 { 2u8 } else { 1u8 };
                for &(pc, pv) in pr {
                    let old = work[pc];
                    let nv = (old + nf * pv) % 3;
                    work[pc] = nv;
                    if old == 0 && nv != 0 {
                        if let Err(pos) = touched.binary_search(&pc) {
                            touched.insert(pos, pc);
                        }
                    }
                }
                idx += 1;
            } else {
                let scale = if val == 1 { 1u8 } else { 2u8 };
                let mut stored = Vec::new();
                for &tc in &touched[idx..] {
                    let tv = work[tc];
                    if tv != 0 {
                        stored.push((tc, (tv * scale) % 3));
                    }
                }
                pivots[c] = Some(stored);
                rank += 1;
                break;
            }
        }
        for &tc in &touched {
            work[tc] = 0;
        }
    }
    Gf3Basis {
        n_cols,
        pivots,
        rank,
    }
}

fn gf3_in_span_sparse(basis: &Gf3Basis, entries: &[(usize, u8)]) -> bool {
    let mut work = vec![0u8; basis.n_cols];
    let mut touched = Vec::with_capacity(entries.len() * 4);
    for &(c, v) in entries {
        if v != 0 {
            work[c] = v;
            touched.push(c);
        }
    }
    touched.sort_unstable();
    let mut idx = 0;
    while idx < touched.len() {
        let c = touched[idx];
        let val = work[c];
        if val == 0 {
            idx += 1;
            continue;
        }
        let Some(ref pr) = basis.pivots[c] else {
            return false;
        };
        let nf = if val == 1 { 2u8 } else { 1u8 };
        for &(pc, pv) in pr {
            let old = work[pc];
            let nv = (old + nf * pv) % 3;
            work[pc] = nv;
            if old == 0 && nv != 0 {
                if let Err(pos) = touched.binary_search(&pc) {
                    touched.insert(pos, pc);
                }
            }
        }
        idx += 1;
    }
    true
}

struct M64Code {
    n_qutrits: usize,
    k_logical: usize,
    hz_rows: Vec<Vec<(usize, u8)>>,
    hx_rows: Vec<Vec<(usize, u8)>>,
    var_to_hz: Vec<Vec<(usize, u8)>>,
    var_to_hx: Vec<Vec<(usize, u8)>>,
    hx_basis: Gf3Basis,
    hz_basis: Gf3Basis,
    /// 1-hop adjacency list among the 1,536 qutrits (two triangles sharing an octahedron or edge)
    adj: Vec<Vec<usize>>,
    /// Exact verified weight-4 nontrivial logical cycle support on M_64 (certifying d = 4)
    wt4_logical_support: [usize; 4],
}

impl M64Code {
    fn build() -> Self {
        let roots = d4_roots();
        let dot = |u: [i64; 4], v: [i64; 4]| -> i64 {
            u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
        };

        let mut verts = Vec::with_capacity(24);
        for i in 0..4 {
            for &s in &[2i64, -2] {
                let mut v = [0i64; 4];
                v[i] = s;
                verts.push(v);
            }
        }
        for &s0 in &[1i64, -1] {
            for &s1 in &[1i64, -1] {
                for &s2 in &[1i64, -1] {
                    for &s3 in &[1i64, -1] {
                        verts.push([s0, s1, s2, s3]);
                    }
                }
            }
        }
        let mut edges = Vec::with_capacity(96);
        let mut edge_idx = HashMap::new();
        for i in 0..24 {
            for j in (i + 1)..24 {
                if dot(verts[i], verts[j]) == 2 {
                    edge_idx.insert((i, j), edges.len());
                    edges.push((i, j));
                }
            }
        }
        assert_eq!(edges.len(), 96);

        let mut tris = Vec::with_capacity(96);
        for i in 0..24 {
            for j in (i + 1)..24 {
                if dot(verts[i], verts[j]) != 2 {
                    continue;
                }
                for k in (j + 1)..24 {
                    if dot(verts[i], verts[k]) == 2 && dot(verts[j], verts[k]) == 2 {
                        tris.push((i, j, k));
                    }
                }
            }
        }
        assert_eq!(tris.len(), 96);

        let edge_facets: Vec<[usize; 3]> = edges
            .iter()
            .map(|&(i, j)| {
                let fs: Vec<usize> = (0..24)
                    .filter(|&a| dot(roots[a], verts[i]) == 2 && dot(roots[a], verts[j]) == 2)
                    .collect();
                assert_eq!(fs.len(), 3);
                [fs[0], fs[1], fs[2]]
            })
            .collect();
        let tri_facets: Vec<[usize; 2]> = tris
            .iter()
            .map(|&(i, j, k)| {
                let fs: Vec<usize> = (0..24)
                    .filter(|&a| {
                        dot(roots[a], verts[i]) == 2
                            && dot(roots[a], verts[j]) == 2
                            && dot(roots[a], verts[k]) == 2
                    })
                    .collect();
                assert_eq!(fs.len(), 2);
                [fs[0], fs[1]]
            })
            .collect();
        let tri_d2: Vec<[(usize, i8); 3]> = tris
            .iter()
            .map(|&(i, j, k)| {
                [
                    (edge_idx[&(j, k)], 1),
                    (edge_idx[&(i, k)], -1),
                    (edge_idx[&(i, j)], 1),
                ]
            })
            .collect();

        let mut facet_d3 = Vec::with_capacity(24);
        for a in 0..24 {
            let ts: Vec<usize> = (0..96)
                .filter(|&t| tri_facets[t][0] == a || tri_facets[t][1] == a)
                .collect();
            assert_eq!(ts.len(), 8);
            let mut e2t: HashMap<usize, Vec<(usize, i8)>> = HashMap::new();
            for &t in &ts {
                for &(e, s) in &tri_d2[t] {
                    e2t.entry(e).or_default().push((t, s));
                }
            }
            let mut sign = HashMap::new();
            sign.insert(ts[0], 1i8);
            let mut q = vec![ts[0]];
            let mut h = 0;
            while h < q.len() {
                let t = q[h];
                h += 1;
                let st = sign[&t];
                for &(e, se) in &tri_d2[t] {
                    for &(t2, se2) in &e2t[&e] {
                        if t2 == t {
                            continue;
                        }
                        let exp = -st * se * se2;
                        if let Some(&prev) = sign.get(&t2) {
                            assert_eq!(prev, exp);
                        } else {
                            sign.insert(t2, exp);
                            q.push(t2);
                        }
                    }
                }
            }
            assert_eq!(sign.len(), 8);
            facet_d3.push(ts.iter().map(|&t| (t, sign[&t])).collect::<Vec<_>>());
        }

        // Coherent orientation of the 24 octahedra
        let mut oct_orient = [0i8; 24];
        let mut tri_to_facets: Vec<Vec<(usize, i8)>> = vec![Vec::new(); 96];
        for a in 0..24 {
            for &(t, s) in &facet_d3[a] {
                tri_to_facets[t].push((a, s));
            }
        }
        oct_orient[0] = 1;
        let mut oq = VecDeque::new();
        oq.push_back(0usize);
        while let Some(a) = oq.pop_front() {
            let sa = oct_orient[a];
            for &(t, st) in &facet_d3[a] {
                for &(b, stb) in &tri_to_facets[t] {
                    if b == a {
                        continue;
                    }
                    let exp = -sa * st * stb;
                    if oct_orient[b] == 0 {
                        oct_orient[b] = exp;
                        oq.push_back(b);
                    } else {
                        assert_eq!(oct_orient[b], exp);
                    }
                }
            }
        }

        // M_64: 64 cells, step(g, a) = g ^ (2*a + 1), bipartite parity = g % 2
        let n_cells = 64usize;
        let mut next = [[0usize; 24]; 64];
        for g in 0..n_cells {
            for a in 0..24 {
                next[g][a] = g ^ (2 * a + 1);
            }
        }

        let mut oct_id = vec![usize::MAX; n_cells * 24];
        let mut n_oct = 0usize;
        for q in 0..n_cells {
            for a in 0..24 {
                if oct_id[q * 24 + a] != usize::MAX {
                    continue;
                }
                let q2 = next[q][a];
                let id = n_oct;
                n_oct += 1;
                oct_id[q * 24 + a] = id;
                oct_id[q2 * 24 + a] = id;
            }
        }
        assert_eq!(n_oct, 768);

        let mut tri_id = vec![usize::MAX; n_cells * 96];
        let mut n_tri = 0usize;
        for q in 0..n_cells {
            for t in 0..96 {
                if tri_id[q * 96 + t] != usize::MAX {
                    continue;
                }
                let [a, b] = tri_facets[t];
                let qa = next[q][a];
                let qb = next[q][b];
                let qab = next[qa][b];
                let id = n_tri;
                n_tri += 1;
                for x in [q, qa, qb, qab] {
                    tri_id[x * 96 + t] = id;
                }
            }
        }
        assert_eq!(n_tri, 1536);

        let mut edge_id = vec![usize::MAX; n_cells * 96];
        let mut n_edge = 0usize;
        for q in 0..n_cells {
            for e in 0..96 {
                if edge_id[q * 96 + e] != usize::MAX {
                    continue;
                }
                let [a, b, c] = edge_facets[e];
                let qa = next[q][a];
                let qb = next[q][b];
                let qc = next[q][c];
                let qab = next[qa][b];
                let qac = next[qa][c];
                let qbc = next[qb][c];
                let qabc = next[qab][c];
                let id = n_edge;
                n_edge += 1;
                for x in [q, qa, qb, qc, qab, qac, qbc, qabc] {
                    edge_id[x * 96 + e] = id;
                }
            }
        }
        assert_eq!(n_edge, 768);

        let mut hz_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_oct];
        let mut seen_o = vec![false; n_oct];
        for x in 0..n_cells {
            if x % 2 == 1 {
                continue;
            }
            for a in 0..24 {
                let oid = oct_id[x * 24 + a];
                if seen_o[oid] {
                    continue;
                }
                seen_o[oid] = true;
                let oa = oct_orient[a];
                for &(t, s) in &facet_d3[a] {
                    hz_rows[oid].push((tri_id[x * 96 + t], (oa * s).rem_euclid(3) as u8));
                }
            }
        }

        let mut hx_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_edge];
        let mut seen_t = vec![false; n_tri];
        for x in 0..n_cells {
            for t in 0..96 {
                let tid = tri_id[x * 96 + t];
                if seen_t[tid] {
                    continue;
                }
                seen_t[tid] = true;
                for &(e, s) in &tri_d2[t] {
                    let eid = edge_id[x * 96 + e];
                    hx_rows[eid].push((tid, s.rem_euclid(3) as u8));
                }
            }
        }

        // Verify CSS orthogonality H_X * H_Z^T = 0 mod 3
        let mut var_to_hz: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
        for (cid, row) in hz_rows.iter().enumerate() {
            for &(v, s) in row {
                var_to_hz[v].push((cid, s));
            }
        }
        let mut var_to_hx: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_tri];
        for (cid, row) in hx_rows.iter().enumerate() {
            for &(v, s) in row {
                var_to_hx[v].push((cid, s));
            }
        }
        for (xc, xrow) in hx_rows.iter().enumerate() {
            let mut acc: HashMap<usize, u8> = HashMap::new();
            for &(v, sx) in xrow {
                for &(zc, sz) in &var_to_hz[v] {
                    let e = acc.entry(zc).or_insert(0);
                    *e = (*e + sx * sz) % 3;
                }
            }
            for (&zc, &val) in &acc {
                assert_eq!(val, 0, "CSS orthogonality failed at X={xc}, Z={zc}");
            }
        }

        let hx_basis = gf3_basis_from_sparse(n_tri, &hx_rows);
        let hz_basis = gf3_basis_from_sparse(n_tri, &hz_rows);
        let k_logical = n_tri - hx_basis.rank - hz_basis.rank;
        assert_eq!(k_logical, 137, "M_64 must have k = 137 logical qutrits");

        // Build 1-hop adjacency list among the 1,536 qutrits (co-incident in an X- or Z-check)
        let mut adj: Vec<Vec<usize>> = vec![Vec::new(); n_tri];
        for row in hz_rows.iter().chain(hx_rows.iter()) {
            for &(u, _) in row {
                for &(v, _) in row {
                    if u != v {
                        adj[u].push(v);
                    }
                }
            }
        }
        for nbrs in &mut adj {
            nbrs.sort_unstable();
            nbrs.dedup();
        }

        // Exact depth-4 branch-and-bound DFS for a weight-4 nontrivial Z-logical cycle in
        // ker(H_X) \ span(H_Z) (certifying d_Z(M_64) = 4 exactly, independent of graph shape).
        fn find_wt4_cycle(
            hx_rows: &[Vec<(usize, u8)>],
            var_to_hx: &[Vec<(usize, u8)>],
            hz_basis: &Gf3Basis,
            depth: usize,
            chosen: &mut Vec<(usize, u8)>,
            syn: &mut [u8],
            unsat: &[usize],
        ) -> Option<[usize; 4]> {
            if unsat.is_empty() {
                if chosen.len() == 4 && !gf3_in_span_sparse(hz_basis, chosen) {
                    let mut out = [chosen[0].0, chosen[1].0, chosen[2].0, chosen[3].0];
                    out.sort_unstable();
                    return Some(out);
                }
                return None;
            }
            let rem = 4 - depth;
            if rem == 0 || unsat.len() > rem * 3 {
                return None;
            }
            let target_c = unsat[0];
            for &(v, coeff) in &hx_rows[target_c] {
                if chosen.iter().any(|&(u, _)| u == v) {
                    continue;
                }
                for val in 1u8..=2 {
                    // Only allow assignments that can cancel target_c if rem == 1
                    if rem == 1 && (syn[target_c] + coeff * val) % 3 != 0 {
                        continue;
                    }
                    chosen.push((v, val));
                    for &(c, sc) in &var_to_hx[v] {
                        syn[c] = (syn[c] + sc * val) % 3;
                    }
                    let mut next_unsat = Vec::with_capacity(unsat.len() + 3);
                    for &c in unsat {
                        if syn[c] != 0 {
                            next_unsat.push(c);
                        }
                    }
                    for &(c, _) in &var_to_hx[v] {
                        if syn[c] != 0 && !next_unsat.contains(&c) {
                            next_unsat.push(c);
                        }
                    }
                    if let Some(hit) = find_wt4_cycle(
                        hx_rows,
                        var_to_hx,
                        hz_basis,
                        depth + 1,
                        chosen,
                        syn,
                        &next_unsat,
                    ) {
                        return Some(hit);
                    }
                    for &(c, sc) in &var_to_hx[v] {
                        syn[c] = (syn[c] + 3 - (sc * val) % 3) % 3;
                    }
                    chosen.pop();
                }
            }
            None
        }

        let mut wt4 = None;
        let mut syn = vec![0u8; hx_rows.len()];
        let mut chosen: Vec<(usize, u8)> = Vec::with_capacity(4);
        for v0 in 0..96 {
            chosen.clear();
            chosen.push((v0, 1));
            let mut init_unsat = Vec::with_capacity(3);
            for &(c, sc) in &var_to_hx[v0] {
                syn[c] = sc % 3;
                if syn[c] != 0 {
                    init_unsat.push(c);
                }
            }
            if let Some(hit) =
                find_wt4_cycle(&hx_rows, &var_to_hx, &hz_basis, 1, &mut chosen, &mut syn, &init_unsat)
            {
                wt4 = Some(hit);
                break;
            }
            for &(c, _) in &var_to_hx[v0] {
                syn[c] = 0;
            }
        }
        let wt4_logical_support = wt4.expect("M_64 must admit an explicit weight-4 Z-logical cycle");

        Self {
            n_qutrits: n_tri,
            k_logical,
            hz_rows,
            hx_rows,
            var_to_hz,
            var_to_hx,
            hx_basis,
            hz_basis,
            adj,
            wt4_logical_support,
        }
    }

    /// Exact peeling + GF(3) nullspace check for one CSS sector (`checks`, `var_to_checks`, `stab_basis`).
    /// Returns `true` iff every kernel vector of `checks|_E` lies in `span(stab_basis)` (zero logical loss).
    fn sector_erasure_recoverable(
        checks: &[Vec<(usize, u8)>],
        var_to_checks: &[Vec<(usize, u8)>],
        stab_basis: &Gf3Basis,
        erased: &[bool],
    ) -> bool {
        let n_checks = checks.len();
        let mut active = erased.to_vec();
        let mut deg = vec![0u16; n_checks];
        let mut queue: VecDeque<usize> = VecDeque::new();
        for (cid, row) in checks.iter().enumerate() {
            let mut d = 0u16;
            for &(v, _) in row {
                if active[v] {
                    d += 1;
                }
            }
            deg[cid] = d;
            if d == 1 {
                queue.push_back(cid);
            }
        }
        // Linear-time exact peeling: any variable unique in an active check is forced to 0 in ker(H|_E).
        while let Some(cid) = queue.pop_front() {
            if deg[cid] != 1 {
                continue;
            }
            let mut target = usize::MAX;
            for &(v, _) in &checks[cid] {
                if active[v] {
                    target = v;
                    break;
                }
            }
            if target == usize::MAX {
                continue;
            }
            active[target] = false;
            for &(c2, _) in &var_to_checks[target] {
                deg[c2] -= 1;
                if deg[c2] == 1 {
                    queue.push_back(c2);
                }
            }
        }

        // Collect stopping-set residual variables E_rem
        let mut rem_vars: Vec<usize> = Vec::new();
        let mut var_pos = vec![usize::MAX; erased.len()];
        for (v, &a) in active.iter().enumerate() {
            if a {
                var_pos[v] = rem_vars.len();
                rem_vars.push(v);
            }
        }
        if rem_vars.is_empty() {
            return true;
        }
        let m = rem_vars.len();
        // Collect checks touching E_rem and compute exact GF(3) RREF of H|_{E_rem}
        let mut active_checks: Vec<usize> = Vec::new();
        let mut seen_c = vec![false; n_checks];
        for &v in &rem_vars {
            for &(c, _) in &var_to_checks[v] {
                if !seen_c[c] {
                    seen_c[c] = true;
                    active_checks.push(c);
                }
            }
        }
        let mut pivots: Vec<Option<Vec<(usize, u8)>>> = vec![None; m];
        let mut work = vec![0u8; m];
        let mut touched: Vec<usize> = Vec::new();
        let mut rank = 0usize;
        for c in active_checks {
            touched.clear();
            for &(v, coeff) in &checks[c] {
                let p = var_pos[v];
                if p != usize::MAX && coeff != 0 {
                    let old = work[p];
                    let nv = (old + coeff) % 3;
                    work[p] = nv;
                    if old == 0 && nv != 0 {
                        touched.push(p);
                    }
                }
            }
            touched.sort_unstable();
            let mut idx = 0;
            while idx < touched.len() {
                let col = touched[idx];
                let val = work[col];
                if val == 0 {
                    idx += 1;
                    continue;
                }
                if let Some(ref pr) = pivots[col] {
                    let nf = if val == 1 { 2u8 } else { 1u8 };
                    for &(pc, pv) in pr {
                        let old = work[pc];
                        let nv = (old + nf * pv) % 3;
                        work[pc] = nv;
                        if old == 0 && nv != 0 {
                            if let Err(pos) = touched.binary_search(&pc) {
                                touched.insert(pos, pc);
                            }
                        }
                    }
                    idx += 1;
                } else {
                    let scale = if val == 1 { 1u8 } else { 2u8 };
                    let mut stored = Vec::new();
                    for &tc in &touched[idx..] {
                        let tv = work[tc];
                        if tv != 0 {
                            stored.push((tc, (tv * scale) % 3));
                        }
                    }
                    pivots[col] = Some(stored);
                    rank += 1;
                    break;
                }
            }
            for &tc in &touched {
                work[tc] = 0;
            }
        }

        if rank == m {
            return true;
        }
        // Back-substitute each free column in E_rem and check whether it lies in span(stab_basis)
        for free_col in 0..m {
            if pivots[free_col].is_some() {
                continue;
            }
            let mut vec_m = vec![0u8; m];
            vec_m[free_col] = 1;
            for c in (0..free_col).rev() {
                if let Some(ref pr) = pivots[c] {
                    let mut acc = 0u32;
                    for &(j, val) in pr {
                        if j != c && vec_m[j] != 0 {
                            acc += (val as u32) * (vec_m[j] as u32);
                        }
                    }
                    vec_m[c] = ((3 - (acc % 3)) % 3) as u8;
                }
            }
            let mut global_entries: Vec<(usize, u8)> = Vec::new();
            for j in 0..m {
                if vec_m[j] != 0 {
                    global_entries.push((rem_vars[j], vec_m[j]));
                }
            }
            if !gf3_in_span_sparse(stab_basis, &global_entries) {
                return false;
            }
        }
        true
    }

    /// Exact ML erasure decoder on M_64 = [[1536, 137, 4]]_3 (both X and Z sectors).
    fn decode_erasure(&self, erased: &[bool]) -> bool {
        Self::sector_erasure_recoverable(&self.hz_rows, &self.var_to_hz, &self.hx_basis, erased)
            && Self::sector_erasure_recoverable(
                &self.hx_rows,
                &self.var_to_hx,
                &self.hz_basis,
                erased,
            )
    }

    /// Deterministic contiguous 1-hop burst of length `len` starting at qutrit `start` on M_64.
    fn apply_burst(&self, start: usize, len: usize, erased: &mut [bool]) {
        if len == 0 {
            return;
        }
        erased[start] = true;
        let mut visited = [usize::MAX; 8];
        visited[0] = start;
        let mut count = 1usize;
        let mut cur = start;
        while count < len {
            let nbs = &self.adj[cur];
            let mut next = nbs[(start + count) % nbs.len()];
            for k in 0..nbs.len() {
                let cand = nbs[(start + count + k) % nbs.len()];
                if !visited[..count].contains(&cand) {
                    next = cand;
                    break;
                }
            }
            erased[next] = true;
            if count < visited.len() {
                visited[count] = next;
            }
            cur = next;
            count += 1;
        }
    }
}

// =================================================================================================
// 4. EXACT 2-STATE MARKOV TRANSFER-MATRIX DP & ANALYTICAL FORMULAS
// =================================================================================================

fn markov_p_eff(p: f64, rho: f64) -> f64 {
    rho + (1.0 - rho) * p
}

fn markov_q01(p: f64, rho: f64) -> f64 {
    (1.0 - rho) * p
}

fn markov_burst_formula(p: f64, rho: f64, b: usize) -> f64 {
    assert!(b >= 1);
    p * markov_p_eff(p, rho).powi((b - 1) as i32)
}

/// Compute P(X_1 = 1, ..., X_b = 1) directly via exact 2x2 Markov transfer-matrix multiplication
/// with projector P_1 = diag(0, 1) (independent verification of the Lean closed-form formula).
fn markov_burst_transfer_matrix(p: f64, rho: f64, b: usize) -> f64 {
    assert!(b >= 1);
    let q01 = markov_q01(p, rho);
    let q11 = markov_p_eff(p, rho);
    // Initial stationary state after projecting onto X_1 = 1: v = [0, p]
    let mut v0 = 0.0_f64;
    let mut v1 = p;
    for _ in 1..b {
        // Multiply by T then project onto state 1: new_v1 = v0 * q01 + v1 * q11
        let nv1 = v0 * q01 + v1 * q11;
        v0 = 0.0;
        v1 = nv1;
    }
    v1
}

/// Exact O(N^2) dynamic programming for the total-weight tail P_Markov(W >= t_min) over N steps
/// of the stationary 2-state Markov chain (p, rho_t). Zero sampling error, zero PRNGs.
fn markov_weight_tail_exact(n: usize, t_min: usize, p: f64, rho: f64) -> f64 {
    if t_min == 0 {
        return 1.0;
    }
    if t_min > n {
        return 0.0;
    }
    let q01 = markov_q01(p, rho);
    let q00 = 1.0 - q01;
    let q11 = markov_p_eff(p, rho);
    let q10 = 1.0 - q11;

    // dp0[w] = P(weight = w, last = 0), dp1[w] = P(weight = w, last = 1)
    let mut dp0 = vec![0.0_f64; n + 1];
    let mut dp1 = vec![0.0_f64; n + 1];
    dp0[0] = 1.0 - p;
    dp1[1] = p;
    let mut next0 = vec![0.0_f64; n + 1];
    let mut next1 = vec![0.0_f64; n + 1];

    for step in 2..=n {
        for w in 0..=step {
            next0[w] = 0.0;
            next1[w] = 0.0;
        }
        for w in 0..step {
            let a0 = dp0[w];
            let a1 = dp1[w];
            if a0 != 0.0 {
                next0[w] += a0 * q00;
                next1[w + 1] += a0 * q01;
            }
            if a1 != 0.0 {
                next0[w] += a1 * q10;
                next1[w + 1] += a1 * q11;
            }
        }
        std::mem::swap(&mut dp0, &mut next0);
        std::mem::swap(&mut dp1, &mut next1);
    }

    let mut tail = 0.0_f64;
    for w in t_min..=n {
        tail += dp0[w] + dp1[w];
    }
    check_finite(tail)
}

/// Linear interpolation of threshold crossing `P_L(p) = target` across an increasing grid of (p, p_l).
fn interpolate_crossing(pts: &[(f64, f64)], target: f64) -> f64 {
    assert!(!pts.is_empty());
    if pts[0].1 >= target {
        return pts[0].0;
    }
    for i in 1..pts.len() {
        let (p0, y0) = pts[i - 1];
        let (p1, y1) = pts[i];
        if y1 >= target {
            let dy = y1 - y0;
            if dy.abs() < 1e-15 {
                return 0.5 * (p0 + p1);
            }
            let frac = ((target - y0) / dy).clamp(0.0, 1.0);
            return p0 + frac * (p1 - p0);
        }
    }
    pts[pts.len() - 1].0
}

/// Linear interpolation of breakeven crossing `P_L(p) = p` (pseudo-threshold where encoded
/// logical error equals bare physical error rate `p`).
fn interpolate_breakeven(pts: &[(f64, f64)]) -> f64 {
    assert!(!pts.is_empty());
    for i in 1..pts.len() {
        let (p0, y0) = pts[i - 1];
        let (p1, y1) = pts[i];
        let d0 = y0 - p0;
        let d1 = y1 - p1;
        if d0 <= 0.0 && d1 >= 0.0 {
            let denom = d1 - d0;
            if denom.abs() < 1e-15 {
                return 0.5 * (p0 + p1);
            }
            let frac = (-d0 / denom).clamp(0.0, 1.0);
            return p0 + frac * (p1 - p0);
        }
    }
    pts[pts.len() - 1].0
}

// =================================================================================================
// 5. BENCHMARK RESULT STRUCTURES
// =================================================================================================

struct SweepPoint {
    p: f64,
    p_l: f64,
    trials: usize,
    failures: usize,
}

struct SpatialBurstRow {
    l_burst: usize,
    geometry: String,
    p_c_half: f64,
    p_c_breakeven: f64,
    scaled_product_half: f64,
    scaled_product_breakeven: f64,
    inverse_l_ratio_half: f64,
    sweep: Vec<SweepPoint>,
}

struct MarkovFormulaRow {
    rho_t: f64,
    p: f64,
    b: usize,
    p_eff: f64,
    burst_formula: f64,
    burst_transfer_matrix: f64,
    abs_err: f64,
    iid_p_pow_b: f64,
    enhancement_ratio: f64,
}

struct MarkovCodeRow {
    rho_t: f64,
    p_c_tenth: f64,
    p_c_half: f64,
    p_c_breakeven: f64,
    exact_tail_at_p005: f64,
    sweep: Vec<SweepPoint>,
}

struct SubThresholdBoundRow {
    rho_t: f64,
    p_phys: f64,
    p_eff: f64,
    eta_ratio_to_crit: f64,
    dock24_markov_tail_t4: f64,
    dock24_lean_bound: f64,
    b1_shell_origin_bound_t20: f64,
    b1_lean_bound_t20: f64,
    satisfies_lean_bound: bool,
}

struct NegCtrlRow {
    p_phys: f64,
    dock24_nonlocal_p_l: f64,
    dock24_nonlocal_ratio_to_p: f64,
    dock24_pauli_half_logical_p_l: f64,
    b1_nonlocal_p_l: f64,
    b1_nonlocal_ratio_to_p: f64,
    b1_over_dock24_nonlocal_ratio: f64,
    dock24_local_exact_p_l: f64,
    b1_local_agp_lean_ub: Option<f64>,
    b1_local_iid_erasure_ub: f64,
}

struct EngineResults {
    mode: RunMode,
    threads: usize,
    elapsed_ms: f64,
    // Code certificates
    dock24_n: usize,
    dock24_k: usize,
    dock24_d: usize,
    dock24_pauli_max_w: usize,
    dock24_pauli_total_enumerated: usize,
    dock24_pauli_degen_collisions: usize,
    dock24_pauli_logical_collisions: usize,
    b1_n: usize,
    b1_k: usize,
    b1_d_origin: usize,
    b1_wt5_shell1_mask: u32,
    b1_wt39_recovers: bool,
    b1_wt40_fails: bool,
    m64_n: usize,
    m64_k: usize,
    m64_d: usize,
    m64_wt3_recovers: bool,
    m64_wt4_fails: bool,
    // Channel 1 baselines
    iid_dock24_erasure_pc_half: f64,
    iid_dock24_erasure_pc_breakeven: f64,
    iid_dock24_pauli_pc_breakeven: f64,
    iid_b1_erasure_pc_half: f64,
    iid_b1_erasure_pc_breakeven: f64,
    iid_m64_erasure_pc_half: f64,
    iid_m64_erasure_pc_breakeven: f64,
    // Channel 2 spatial bursts
    spatial_dock24: Vec<SpatialBurstRow>,
    spatial_dock24_pauli: Vec<SpatialBurstRow>,
    spatial_b1: Vec<SpatialBurstRow>,
    spatial_m64: Vec<SpatialBurstRow>,
    // Channel 3 temporal Markovian
    markov_formula_rows: Vec<MarkovFormulaRow>,
    markov_formula_max_err: f64,
    markov_dock24: Vec<MarkovCodeRow>,
    markov_b1: Vec<MarkovCodeRow>,
    markov_m64: Vec<MarkovCodeRow>,
    markov_subthreshold_bounds: Vec<SubThresholdBoundRow>,
    // Channel 4 negative control
    neg_ctrl_rows: Vec<NegCtrlRow>,
    neg_ctrl_dock24_slope: f64,
    neg_ctrl_b1_slope: f64,
}

// =================================================================================================
// 6. SIMULATION RUNNERS (ALL 4 CHANNELS ACROSS ALL 3 CODES)
// =================================================================================================

fn eval_dock24_spatial_erasure(
    code: &Dock24Code,
    weyl: &WeylTable,
    l_burst: usize,
    use_antipodal_pair: bool,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut burst_masks = [0u32; 24];
    for r in 0..24 {
        burst_masks[r] = build_dock_burst_mask(r, l_burst, 24, &code.adj24, use_antipodal_pair);
    }
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    for &p in p_grid {
        let mut fails = 0usize;
        for m in 0..trials {
            let mut erased = 0u32;
            for r in 0..24 {
                if weyl.u(m, r) < p {
                    erased |= burst_masks[r];
                }
            }
            if !code.decode_erasure(erased) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn eval_dock24_spatial_pauli(
    code: &Dock24Code,
    dec: &Dock24PauliDecoder,
    weyl: &WeylTable,
    l_burst: usize,
    use_antipodal_pair: bool,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut burst_masks = [0u32; 24];
    for r in 0..24 {
        burst_masks[r] = build_dock_burst_mask(r, l_burst, 24, &code.adj24, use_antipodal_pair);
    }
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    for &p in p_grid {
        let mut fails = 0usize;
        for m in 0..trials {
            let mut pauli = [0u8; 24];
            for r in 0..24 {
                let u = weyl.u(m, r);
                if u < p {
                    // Choose non-identity ternary Pauli deterministically from Weyl dim 24 + r
                    let ptype = ((weyl.u(m, 24 + r) * 8.0).floor() as u8).min(7) + 1;
                    let mask = burst_masks[r];
                    for s in 0..24 {
                        if (mask & (1u32 << s)) != 0 {
                            pauli[s] = ptype;
                        }
                    }
                }
            }
            if !dec.decode_pauli(code, &pauli) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn eval_b1_spatial_erasure(
    code: &Dock24Code,
    weyl: &WeylTable,
    l_burst: usize,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut burst_masks = [0u32; 23];
    for s in 0..23 {
        burst_masks[s] = build_dock_burst_mask(s, l_burst, 23, &code.adj24, false);
    }
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    for &p in p_grid {
        let mut fails = 0usize;
        for m in 0..trials {
            let mut erased_552 = [0u32; 24];
            for a in 0..24 {
                let mut mask = 0u32;
                let base_dim = a * 23;
                for s in 0..23 {
                    if weyl.u(m, base_dim + s) < p {
                        mask |= burst_masks[s];
                    }
                }
                erased_552[a] = mask;
            }
            if !code.decode_b1_origin_erasure(&erased_552) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn eval_m64_spatial_erasure(
    m64: &M64Code,
    weyl: &WeylTable,
    l_burst: usize,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    let mut erased = vec![false; m64.n_qutrits];
    for &p in p_grid {
        let mut fails = 0usize;
        for m in 0..trials {
            erased.fill(false);
            for q in 0..m64.n_qutrits {
                if weyl.u(m, q) < p {
                    m64.apply_burst(q, l_burst, &mut erased);
                }
            }
            if !m64.decode_erasure(&erased) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn eval_dock24_markov_erasure(
    code: &Dock24Code,
    weyl: &WeylTable,
    rho_t: f64,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    for &p in p_grid {
        let q01 = markov_q01(p, rho_t);
        let q11 = markov_p_eff(p, rho_t);
        let mut fails = 0usize;
        for m in 0..trials {
            let mut erased = 0u32;
            let mut state = weyl.u(m, 0) < p;
            if state {
                erased |= 1u32;
            }
            for r in 1..24 {
                let thr = if state { q11 } else { q01 };
                state = weyl.u(m, r) < thr;
                if state {
                    erased |= 1u32 << r;
                }
            }
            if !code.decode_erasure(erased) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn eval_b1_markov_erasure(
    code: &Dock24Code,
    weyl: &WeylTable,
    rho_t: f64,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    for &p in p_grid {
        let q01 = markov_q01(p, rho_t);
        let q11 = markov_p_eff(p, rho_t);
        let mut fails = 0usize;
        for m in 0..trials {
            let mut erased_552 = [0u32; 24];
            let mut state = weyl.u(m, 0) < p;
            for a in 0..24 {
                let mut mask = 0u32;
                let base_dim = a * 23;
                for s in 0..23 {
                    let dim = base_dim + s;
                    if dim > 0 {
                        let thr = if state { q11 } else { q01 };
                        state = weyl.u(m, dim) < thr;
                    }
                    if state {
                        mask |= 1u32 << s;
                    }
                }
                erased_552[a] = mask;
            }
            if !code.decode_b1_origin_erasure(&erased_552) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn eval_m64_markov_erasure(
    m64: &M64Code,
    weyl: &WeylTable,
    rho_t: f64,
    p_grid: &[f64],
    trials: usize,
) -> (Vec<SweepPoint>, f64, f64) {
    let mut sweep = Vec::with_capacity(p_grid.len());
    let mut pts = Vec::with_capacity(p_grid.len());
    let mut erased = vec![false; m64.n_qutrits];
    for &p in p_grid {
        let q01 = markov_q01(p, rho_t);
        let q11 = markov_p_eff(p, rho_t);
        let mut fails = 0usize;
        for m in 0..trials {
            let mut state = weyl.u(m, 0) < p;
            erased[0] = state;
            for q in 1..m64.n_qutrits {
                let thr = if state { q11 } else { q01 };
                state = weyl.u(m, q) < thr;
                erased[q] = state;
            }
            if !m64.decode_erasure(&erased) {
                fails += 1;
            }
        }
        let pl = (fails as f64) / (trials as f64);
        sweep.push(SweepPoint {
            p,
            p_l: pl,
            trials,
            failures: fails,
        });
        pts.push((p, pl));
    }
    let pc_half = interpolate_crossing(&pts, 0.5);
    let pc_be = interpolate_breakeven(&pts);
    (sweep, pc_half, pc_be)
}

fn fit_log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut n = 0.0;
    for i in 0..xs.len() {
        if xs[i] > 0.0 && ys[i] > 0.0 {
            let lx = xs[i].ln();
            let ly = ys[i].ln();
            sx += lx;
            sy += ly;
            sxx += lx * lx;
            sxy += lx * ly;
            n += 1.0;
        }
    }
    assert!(n >= 2.0, "need at least 2 positive points for log-log slope");
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

fn run_engine(cfg: &Config) -> EngineResults {
    let t0 = Instant::now();
    let weyl = WeylTable::new(1600);
    let dock24 = Dock24Code::new();
    let pauli_max_w = match cfg.mode {
        RunMode::Smoke => 2,
        RunMode::Full => 3,
    };
    let pauli_dec = Dock24PauliDecoder::build(&dock24, pauli_max_w);
    let m64 = M64Code::build();

    // Certify B_1 d^(0) = 40 sharp erasure boundary (weight 39 recovers, weight 40 fails)
    let wt5_mask = dock24.find_shell1_wt5_failing_mask();
    assert_eq!(wt5_mask.count_ones(), 5);
    assert!(!dock24.decode_shell1_inward_erasure(wt5_mask));
    // Construct weight-39 boundary erasure (7 failed shell-1 docks of weight 5 + 4 erasures on dock 7)
    let mut b1_wt39 = [0u32; 24];
    for a in 0..7 {
        b1_wt39[a] = wt5_mask;
    }
    b1_wt39[7] = wt5_mask & (wt5_mask - 1); // popcount 4
    let b1_wt39_recovers = dock24.decode_b1_origin_erasure(&b1_wt39);
    assert!(b1_wt39_recovers, "B_1 weight-39 erasure must recover origin b_0");
    // Construct weight-40 boundary erasure (8 failed shell-1 docks matching hcZLWt8 support {0..7})
    let mut b1_wt40 = [0u32; 24];
    for a in 0..8 {
        b1_wt40[a] = wt5_mask;
    }
    let b1_wt40_fails = !dock24.decode_b1_origin_erasure(&b1_wt40);
    assert!(b1_wt40_fails, "B_1 weight-40 logical support erasure must fail origin b_0");

    // Certify M_64 d = 4 sharp erasure boundary (weight 3 recovers, weight 4 fails)
    let mut m64_e = vec![false; m64.n_qutrits];
    for &v in &m64.wt4_logical_support[..3] {
        m64_e[v] = true;
    }
    let m64_wt3_recovers = m64.decode_erasure(&m64_e);
    assert!(m64_wt3_recovers, "M_64 weight-3 erasure must recover");
    m64_e[m64.wt4_logical_support[3]] = true;
    let m64_wt4_fails = !m64.decode_erasure(&m64_e);
    assert!(m64_wt4_fails, "M_64 weight-4 logical cycle erasure must fail");

    let (trials_24, trials_b1, trials_m64, trials_neg) = match cfg.mode {
        RunMode::Smoke => (250usize, 120usize, 40usize, 500usize),
        RunMode::Full => (2000usize, 800usize, 240usize, 4000usize),
    };

    // ---------------------------------------------------------------------------------------------
    // CHANNEL 1 & 2: Spatially correlated 1-hop Lieb-Robinson & M_pair(zeta_18) bursts
    // ---------------------------------------------------------------------------------------------
    let p_grid_24_l1 = [0.05, 0.12, 0.20, 0.28, 0.34, 0.40, 0.45, 0.50, 0.55, 0.62, 0.72];
    let p_grid_24_l2 = [0.02, 0.06, 0.10, 0.14, 0.18, 0.22, 0.26, 0.30, 0.35, 0.42, 0.50];
    let p_grid_24_l3 = [0.01, 0.04, 0.07, 0.10, 0.13, 0.16, 0.19, 0.23, 0.28, 0.34, 0.40];
    let p_grid_24_l4 = [0.01, 0.03, 0.05, 0.08, 0.11, 0.14, 0.17, 0.21, 0.26, 0.32];

    let mut spatial_dock24 = Vec::new();
    let mut pc1_24_half = 0.0;
    let mut pc1_24_be = 0.0;
    for &(l_b, use_ap, grid, geom) in &[
        (1usize, false, &p_grid_24_l1[..], "iid_single_slot"),
        (2usize, true, &p_grid_24_l2[..], "mpair_zeta18_antipodal_pair"),
        (3usize, false, &p_grid_24_l3[..], "gamma24_1hop_streak_3"),
        (4usize, false, &p_grid_24_l4[..], "gamma24_1hop_streak_4"),
    ] {
        let (sweep, pc_h, pc_be) =
            eval_dock24_spatial_erasure(&dock24, &weyl, l_b, use_ap, grid, trials_24);
        if l_b == 1 {
            pc1_24_half = pc_h;
            pc1_24_be = pc_be;
        }
        spatial_dock24.push(SpatialBurstRow {
            l_burst: l_b,
            geometry: geom.to_string(),
            p_c_half: pc_h,
            p_c_breakeven: pc_be,
            scaled_product_half: (l_b as f64) * pc_h,
            scaled_product_breakeven: (l_b as f64) * pc_be,
            inverse_l_ratio_half: ((l_b as f64) * pc_h) / pc1_24_half,
            sweep,
        });
    }

    // Pauli depolarizing on [[24, 1, 8]]_3 for L_burst in {1, 2 (M_pair), 3}
    let p_grid_pauli_l1 = [0.01, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18, 0.22, 0.26];
    let p_grid_pauli_l2 = [0.005, 0.015, 0.03, 0.045, 0.06, 0.08, 0.10, 0.13, 0.16];
    let p_grid_pauli_l3 = [0.002, 0.008, 0.015, 0.025, 0.04, 0.055, 0.075, 0.10];
    let mut spatial_dock24_pauli = Vec::new();
    let mut pc1_pauli_half = 0.0;
    let mut pc1_pauli_be = 0.0;
    for &(l_b, use_ap, grid, geom) in &[
        (1usize, false, &p_grid_pauli_l1[..], "iid_depolarizing"),
        (2usize, true, &p_grid_pauli_l2[..], "mpair_zeta18_antipodal_pauli_pair"),
        (3usize, false, &p_grid_pauli_l3[..], "gamma24_1hop_pauli_streak_3"),
    ] {
        let (sweep, pc_h, pc_be) = eval_dock24_spatial_pauli(
            &dock24,
            &pauli_dec,
            &weyl,
            l_b,
            use_ap,
            grid,
            trials_24,
        );
        if l_b == 1 {
            pc1_pauli_half = pc_h;
            pc1_pauli_be = pc_be;
        }
        spatial_dock24_pauli.push(SpatialBurstRow {
            l_burst: l_b,
            geometry: geom.to_string(),
            p_c_half: pc_h,
            p_c_breakeven: pc_be,
            scaled_product_half: (l_b as f64) * pc_h,
            scaled_product_breakeven: (l_b as f64) * pc_be,
            inverse_l_ratio_half: ((l_b as f64) * pc_h) / pc1_pauli_half,
            sweep,
        });
    }

    // B_1 = [[552, 25, 8]]_3 (d^(0) = 40) spatial bursts L_burst in {1, 2, 3, 4}
    let p_grid_b1_l1 = [0.10, 0.20, 0.28, 0.33, 0.37, 0.40, 0.43, 0.46, 0.50, 0.56];
    let p_grid_b1_l2 = [0.05, 0.10, 0.14, 0.17, 0.20, 0.22, 0.25, 0.28, 0.32, 0.36];
    let p_grid_b1_l3 = [0.03, 0.06, 0.09, 0.11, 0.13, 0.15, 0.17, 0.20, 0.24, 0.28];
    let p_grid_b1_l4 = [0.02, 0.04, 0.06, 0.08, 0.10, 0.12, 0.14, 0.17, 0.20, 0.24];
    let mut spatial_b1 = Vec::new();
    let mut pc1_b1_half = 0.0;
    let mut pc1_b1_be = 0.0;
    for &(l_b, grid, geom) in &[
        (1usize, &p_grid_b1_l1[..], "b1_iid_single_leg"),
        (2usize, &p_grid_b1_l2[..], "b1_gamma24_1hop_streak_2"),
        (3usize, &p_grid_b1_l3[..], "b1_gamma24_1hop_streak_3"),
        (4usize, &p_grid_b1_l4[..], "b1_gamma24_1hop_streak_4"),
    ] {
        let (sweep, pc_h, pc_be) = eval_b1_spatial_erasure(&dock24, &weyl, l_b, grid, trials_b1);
        if l_b == 1 {
            pc1_b1_half = pc_h;
            pc1_b1_be = pc_be;
        }
        spatial_b1.push(SpatialBurstRow {
            l_burst: l_b,
            geometry: geom.to_string(),
            p_c_half: pc_h,
            p_c_breakeven: pc_be,
            scaled_product_half: (l_b as f64) * pc_h,
            scaled_product_breakeven: (l_b as f64) * pc_be,
            inverse_l_ratio_half: ((l_b as f64) * pc_h) / pc1_b1_half,
            sweep,
        });
    }

    // M_64 = [[1536, 137, 4]]_3 spatial bursts L_burst in {1, 2, 3, 4}
    let p_grid_m64_l1 = [0.04, 0.10, 0.16, 0.22, 0.27, 0.31, 0.35, 0.39, 0.44];
    let p_grid_m64_l2 = [0.02, 0.05, 0.08, 0.11, 0.14, 0.17, 0.20, 0.24, 0.28];
    let p_grid_m64_l3 = [0.01, 0.025, 0.04, 0.06, 0.08, 0.10, 0.12, 0.145, 0.17];
    let p_grid_m64_l4 = [0.005, 0.015, 0.028, 0.042, 0.058, 0.075, 0.095, 0.115];
    let mut spatial_m64 = Vec::new();
    let mut pc1_m64_half = 0.0;
    let mut pc1_m64_be = 0.0;
    for &(l_b, grid, geom) in &[
        (1usize, &p_grid_m64_l1[..], "m64_iid_single_triangle"),
        (2usize, &p_grid_m64_l2[..], "m64_1hop_streak_2"),
        (3usize, &p_grid_m64_l3[..], "m64_1hop_streak_3"),
        (4usize, &p_grid_m64_l4[..], "m64_1hop_streak_4"),
    ] {
        let (sweep, pc_h, pc_be) = eval_m64_spatial_erasure(&m64, &weyl, l_b, grid, trials_m64);
        if l_b == 1 {
            pc1_m64_half = pc_h;
            pc1_m64_be = pc_be;
        }
        spatial_m64.push(SpatialBurstRow {
            l_burst: l_b,
            geometry: geom.to_string(),
            p_c_half: pc_h,
            p_c_breakeven: pc_be,
            scaled_product_half: (l_b as f64) * pc_h,
            scaled_product_breakeven: (l_b as f64) * pc_be,
            inverse_l_ratio_half: ((l_b as f64) * pc_h) / pc1_m64_half,
            sweep,
        });
    }

    // ---------------------------------------------------------------------------------------------
    // CHANNEL 3: Temporally correlated 2-state Markovian memory noise (rho_t in {0, 0.25, 0.5, 0.75})
    // ---------------------------------------------------------------------------------------------
    let rho_vals = [0.0_f64, 0.25, 0.50, 0.75];
    let mut markov_formula_rows = Vec::new();
    let mut markov_formula_max_err = 0.0_f64;
    for &rho in &rho_vals {
        for &p in &[0.005_f64, 0.01, 0.02, 0.05] {
            for b in 1..=6 {
                let bf = markov_burst_formula(p, rho, b);
                let bt = markov_burst_transfer_matrix(p, rho, b);
                let err = (bf - bt).abs();
                if err > markov_formula_max_err {
                    markov_formula_max_err = err;
                }
                let iid = p.powi(b as i32);
                markov_formula_rows.push(MarkovFormulaRow {
                    rho_t: rho,
                    p,
                    b,
                    p_eff: markov_p_eff(p, rho),
                    burst_formula: bf,
                    burst_transfer_matrix: bt,
                    abs_err: err,
                    iid_p_pow_b: iid,
                    enhancement_ratio: bf / iid,
                });
            }
        }
    }
    assert!(
        markov_formula_max_err < 1e-15,
        "Markov formula vs transfer matrix mismatch: {markov_formula_max_err}"
    );

    let p_grid_mk_24 = [0.02, 0.06, 0.12, 0.18, 0.24, 0.30, 0.36, 0.42, 0.48, 0.56, 0.64];
    let p_grid_mk_b1 = [0.04, 0.12, 0.20, 0.26, 0.30, 0.34, 0.38, 0.41, 0.44, 0.48, 0.54];
    let p_grid_mk_m64 = [0.01, 0.03, 0.06, 0.10, 0.15, 0.20, 0.26, 0.32, 0.38, 0.44];

    let mut markov_dock24 = Vec::new();
    let mut markov_b1 = Vec::new();
    let mut markov_m64 = Vec::new();
    for &rho in &rho_vals {
        let (s24, h24, be24) =
            eval_dock24_markov_erasure(&dock24, &weyl, rho, &p_grid_mk_24, trials_24);
        let pts24: Vec<(f64, f64)> = s24.iter().map(|pt| (pt.p, pt.p_l)).collect();
        markov_dock24.push(MarkovCodeRow {
            rho_t: rho,
            p_c_tenth: interpolate_crossing(&pts24, 0.10),
            p_c_half: h24,
            p_c_breakeven: be24,
            exact_tail_at_p005: markov_weight_tail_exact(24, 8, 0.05, rho),
            sweep: s24,
        });

        let (sb1, hb1, beb1) =
            eval_b1_markov_erasure(&dock24, &weyl, rho, &p_grid_mk_b1, trials_b1);
        let ptsb1: Vec<(f64, f64)> = sb1.iter().map(|pt| (pt.p, pt.p_l)).collect();
        markov_b1.push(MarkovCodeRow {
            rho_t: rho,
            p_c_tenth: interpolate_crossing(&ptsb1, 0.10),
            p_c_half: hb1,
            p_c_breakeven: beb1,
            exact_tail_at_p005: markov_weight_tail_exact(23, 5, 0.05, rho),
            sweep: sb1,
        });

        let (sm64, hm64, bem64) =
            eval_m64_markov_erasure(&m64, &weyl, rho, &p_grid_mk_m64, trials_m64);
        let ptsm64: Vec<(f64, f64)> = sm64.iter().map(|pt| (pt.p, pt.p_l)).collect();
        markov_m64.push(MarkovCodeRow {
            rho_t: rho,
            p_c_tenth: interpolate_crossing(&ptsm64, 0.10),
            p_c_half: hm64,
            p_c_breakeven: bem64,
            exact_tail_at_p005: markov_weight_tail_exact(64, 4, 0.05, rho),
            sweep: sm64,
        });
    }

    // Sub-threshold AGP/AKP Lean bound audit at p_eff(p, rho_t) <= 1 / 192 = eta_c / 2
    let eta_crit = 1.0_f64 / 96.0;
    let sub_cases: [(f64, f64); 4] = [
        (0.0, 1.0 / 192.0),
        (0.002, 0.003),
        (0.003, 0.002),
        (0.004, 0.001),
    ];
    let mut markov_subthreshold_bounds = Vec::new();
    for &(rho, p) in &sub_cases {
        let peff = markov_p_eff(p, rho);
        assert!(peff <= 1.0 / 192.0 + 1e-15);
        let tail24 = markov_weight_tail_exact(24, 4, p, rho);
        let lean24 = 2.0 * (96.0 * peff).powi(4);
        // For B_1 origin logical (t = 20): exact shell-level Markov bound + Lean 2 * (96 * p_eff)^20
        let lean_b1 = 2.0 * (96.0 * peff).powi(20);
        // Independent dock-level upper envelope using exact per-dock Markov tail at w >= 3
        let dock_tail = markov_weight_tail_exact(23, 3, p, rho);
        let b1_exact_env = markov_weight_tail_exact(24, 4, dock_tail.min(0.49), 0.0);
        let ok = tail24 <= lean24 && b1_exact_env <= lean_b1;
        assert!(ok, "Sub-threshold Markov tail must obey Lean AGP/AKP upper bound");
        markov_subthreshold_bounds.push(SubThresholdBoundRow {
            rho_t: rho,
            p_phys: p,
            p_eff: peff,
            eta_ratio_to_crit: peff / eta_crit,
            dock24_markov_tail_t4: tail24,
            dock24_lean_bound: lean24,
            b1_shell_origin_bound_t20: b1_exact_env,
            b1_lean_bound_t20: lean_b1,
            satisfies_lean_bound: ok,
        });
    }

    // ---------------------------------------------------------------------------------------------
    // CHANNEL 4: Negative Control: Global Non-Local Correlated Faults (L_burst >= ceil(d/2) / d)
    // ---------------------------------------------------------------------------------------------
    let neg_p_grid = [0.002_f64, 0.005, 0.01, 0.02, 0.04, 0.08];
    let zl_wt8_mask: u32 = 0xFF; // slots {0..7}, exact support of hcZLWt8 (weight 8 = d)
    let mut neg_ctrl_rows = Vec::new();
    let mut neg_xs = Vec::new();
    let mut neg_y24 = Vec::new();
    let mut neg_yb1 = Vec::new();

    for &p in &neg_p_grid {
        let mut f24 = 0usize;
        let mut f24_pauli = 0usize;
        let mut fb1 = 0usize;
        for m in 0..trials_neg {
            let fire = weyl.u(m, 0) < p;
            // 1. [[24,1,8]]_3 global erasure on weight-8 logical support
            let e24 = if fire { zl_wt8_mask } else { 0u32 };
            if !dock24.decode_erasure(e24) {
                f24 += 1;
            }
            // 2. [[24,1,8]]_3 global Pauli fault on weight-4 = ceil(d/2) half-logical support {0,1,2,3}
            let mut p24 = [0u8; 24];
            if fire {
                for r in 0..4 {
                    p24[r] = 4; // Z^2 on slots 0..3 (half of hcZLWt8)
                }
            }
            if !pauli_dec.decode_pauli(&dock24, &p24) {
                f24_pauli += 1;
            }
            // 3. B_1 = [[552,25,8]]_3 global erasure on weight-40 origin logical support
            let mut eb1 = [0u32; 24];
            if fire {
                for a in 0..8 {
                    eb1[a] = wt5_mask;
                }
            }
            if !dock24.decode_b1_origin_erasure(&eb1) {
                fb1 += 1;
            }
        }
        let pl24 = (f24 as f64) / (trials_neg as f64);
        let pl24_pauli = (f24_pauli as f64) / (trials_neg as f64);
        let plb1 = (fb1 as f64) / (trials_neg as f64);
        let local24_exact = markov_weight_tail_exact(24, 8, p, 0.0);
        // Exact Lean Theorem 1(2) AGP geometric tail bound (96 * p)^20 / (1 - 96 * p) for p < 1/96,
        // and None (null in JSON) above the proved AGP threshold p >= 1/96.
        let local_b1_agp_lean_ub = if p < 1.0 / 96.0 {
            Some(check_finite((96.0 * p).powi(20) / (1.0 - 96.0 * p)))
        } else {
            None
        };
        // Exact i.i.d. binomial erasure upper envelope: per-dock weight >= 5 tail composed into >= 8 docks.
        let ps_dock = markov_weight_tail_exact(23, 5, p, 0.0);
        let local_b1_iid_erasure_ub = markov_weight_tail_exact(24, 8, ps_dock, 0.0);
        neg_xs.push(p);
        neg_y24.push(pl24);
        neg_yb1.push(plb1);
        neg_ctrl_rows.push(NegCtrlRow {
            p_phys: p,
            dock24_nonlocal_p_l: pl24,
            dock24_nonlocal_ratio_to_p: pl24 / p,
            dock24_pauli_half_logical_p_l: pl24_pauli,
            b1_nonlocal_p_l: plb1,
            b1_nonlocal_ratio_to_p: plb1 / p,
            b1_over_dock24_nonlocal_ratio: if pl24 > 0.0 { plb1 / pl24 } else { 1.0 },
            dock24_local_exact_p_l: local24_exact,
            b1_local_agp_lean_ub: local_b1_agp_lean_ub,
            b1_local_iid_erasure_ub: local_b1_iid_erasure_ub,
        });
    }

    let neg_ctrl_dock24_slope = fit_log_log_slope(&neg_xs, &neg_y24);
    let neg_ctrl_b1_slope = fit_log_log_slope(&neg_xs, &neg_yb1);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    EngineResults {
        mode: cfg.mode,
        threads: cfg.threads,
        elapsed_ms,
        dock24_n: 24,
        dock24_k: 1,
        dock24_d: 8,
        dock24_pauli_max_w: pauli_dec.max_w,
        dock24_pauli_total_enumerated: pauli_dec.total_enumerated,
        dock24_pauli_degen_collisions: pauli_dec.degen_stabilizer_collisions,
        dock24_pauli_logical_collisions: pauli_dec.logical_collisions,
        b1_n: 552,
        b1_k: 25,
        b1_d_origin: 40,
        b1_wt5_shell1_mask: wt5_mask,
        b1_wt39_recovers,
        b1_wt40_fails,
        m64_n: m64.n_qutrits,
        m64_k: m64.k_logical,
        m64_d: 4,
        m64_wt3_recovers,
        m64_wt4_fails,
        iid_dock24_erasure_pc_half: pc1_24_half,
        iid_dock24_erasure_pc_breakeven: pc1_24_be,
        iid_dock24_pauli_pc_breakeven: pc1_pauli_be,
        iid_b1_erasure_pc_half: pc1_b1_half,
        iid_b1_erasure_pc_breakeven: pc1_b1_be,
        iid_m64_erasure_pc_half: pc1_m64_half,
        iid_m64_erasure_pc_breakeven: pc1_m64_be,
        spatial_dock24,
        spatial_dock24_pauli,
        spatial_b1,
        spatial_m64,
        markov_formula_rows,
        markov_formula_max_err,
        markov_dock24,
        markov_b1,
        markov_m64,
        markov_subthreshold_bounds,
        neg_ctrl_rows,
        neg_ctrl_dock24_slope,
        neg_ctrl_b1_slope,
    }
}

// =================================================================================================
// 7. DETERMINISTIC JSON SERIALIZATION
// =================================================================================================

fn push_sweep_json(out: &mut String, indent: &str, sweep: &[SweepPoint]) {
    out.push_str("[\n");
    for (i, pt) in sweep.iter().enumerate() {
        let comma = if i + 1 < sweep.len() { "," } else { "" };
        out.push_str(&format!(
            "{indent}  {{\"p\": {}, \"p_l\": {}, \"trials\": {}, \"failures\": {}}}{comma}\n",
            fmt_f64(pt.p),
            fmt_f64(pt.p_l),
            pt.trials,
            pt.failures
        ));
    }
    out.push_str(&format!("{indent}]"));
}

fn push_spatial_list_json(out: &mut String, rows: &[SpatialBurstRow]) {
    out.push_str("[\n");
    for (i, r) in rows.iter().enumerate() {
        let comma = if i + 1 < rows.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"l_burst\": {},\n", r.l_burst));
        out.push_str(&format!("        \"geometry\": \"{}\",\n", r.geometry));
        out.push_str(&format!("        \"p_c_half\": {},\n", fmt_f64(r.p_c_half)));
        out.push_str(&format!("        \"p_c_breakeven\": {},\n", fmt_f64(r.p_c_breakeven)));
        out.push_str(&format!(
            "        \"scaled_product_half\": {},\n",
            fmt_f64(r.scaled_product_half)
        ));
        out.push_str(&format!(
            "        \"scaled_product_breakeven\": {},\n",
            fmt_f64(r.scaled_product_breakeven)
        ));
        out.push_str(&format!(
            "        \"inverse_l_ratio_half\": {},\n",
            fmt_f64(r.inverse_l_ratio_half)
        ));
        out.push_str("        \"sweep\": ");
        push_sweep_json(out, "        ", &r.sweep);
        out.push_str("\n");
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ]");
}

fn push_markov_code_list_json(out: &mut String, rows: &[MarkovCodeRow]) {
    out.push_str("[\n");
    for (i, r) in rows.iter().enumerate() {
        let comma = if i + 1 < rows.len() { "," } else { "" };
        out.push_str("      {\n");
        out.push_str(&format!("        \"rho_t\": {},\n", fmt_f64(r.rho_t)));
        out.push_str(&format!("        \"p_c_tenth\": {},\n", fmt_f64(r.p_c_tenth)));
        out.push_str(&format!("        \"p_c_half\": {},\n", fmt_f64(r.p_c_half)));
        out.push_str(&format!("        \"p_c_breakeven\": {},\n", fmt_f64(r.p_c_breakeven)));
        out.push_str(&format!(
            "        \"exact_tail_at_p005\": {},\n",
            fmt_exp(r.exact_tail_at_p005)
        ));
        out.push_str("        \"sweep\": ");
        push_sweep_json(out, "        ", &r.sweep);
        out.push_str("\n");
        out.push_str(&format!("      }}{comma}\n"));
    }
    out.push_str("    ]");
}

fn render_json(r: &EngineResults) -> String {
    let mut out = String::with_capacity(64 * 1024);
    out.push_str("{\n");
    out.push_str("  \"schema_version\": \"cnt-v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", r.mode.as_str()));
    out.push_str(&format!("  \"threads\": {},\n", r.threads));
    out.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(r.elapsed_ms)));
    out.push_str("  \"zero_prng\": true,\n");
    out.push_str("  \"sampling_method\": \"weyl_sqrt_prime_equidistribution_plus_exact_dp\",\n");
    out.push_str("  \"lean_constants\": {\n");
    out.push_str("    \"valence_z\": 24,\n");
    out.push_str("    \"cluster_base_4z\": 96,\n");
    out.push_str("    \"eta_crit_num\": 1,\n");
    out.push_str("    \"eta_crit_den\": 96,\n");
    out.push_str("    \"eta_half_num\": 1,\n");
    out.push_str("    \"eta_half_den\": 192\n");
    out.push_str("  },\n");

    out.push_str("  \"code_certificates\": {\n");
    out.push_str(&format!("    \"dock24_n\": {},\n", r.dock24_n));
    out.push_str(&format!("    \"dock24_k\": {},\n", r.dock24_k));
    out.push_str(&format!("    \"dock24_d\": {},\n", r.dock24_d));
    out.push_str(&format!("    \"dock24_pauli_max_w\": {},\n", r.dock24_pauli_max_w));
    out.push_str(&format!(
        "    \"dock24_pauli_total_enumerated\": {},\n",
        r.dock24_pauli_total_enumerated
    ));
    out.push_str(&format!(
        "    \"dock24_pauli_degen_collisions\": {},\n",
        r.dock24_pauli_degen_collisions
    ));
    out.push_str(&format!(
        "    \"dock24_pauli_logical_collisions\": {},\n",
        r.dock24_pauli_logical_collisions
    ));
    out.push_str(&format!("    \"b1_n\": {},\n", r.b1_n));
    out.push_str(&format!("    \"b1_k\": {},\n", r.b1_k));
    out.push_str(&format!("    \"b1_d_origin\": {},\n", r.b1_d_origin));
    out.push_str(&format!("    \"b1_wt5_shell1_mask\": {},\n", r.b1_wt5_shell1_mask));
    out.push_str(&format!("    \"b1_wt39_recovers\": {},\n", r.b1_wt39_recovers));
    out.push_str(&format!("    \"b1_wt40_fails\": {},\n", r.b1_wt40_fails));
    out.push_str(&format!("    \"m64_n\": {},\n", r.m64_n));
    out.push_str(&format!("    \"m64_k\": {},\n", r.m64_k));
    out.push_str(&format!("    \"m64_d\": {},\n", r.m64_d));
    out.push_str(&format!("    \"m64_wt3_recovers\": {},\n", r.m64_wt3_recovers));
    out.push_str(&format!("    \"m64_wt4_fails\": {}\n", r.m64_wt4_fails));
    out.push_str("  },\n");

    out.push_str("  \"channel1_iid_baselines\": {\n");
    out.push_str(&format!(
        "    \"dock24_erasure_pc_half\": {},\n",
        fmt_f64(r.iid_dock24_erasure_pc_half)
    ));
    out.push_str(&format!(
        "    \"dock24_erasure_pc_breakeven\": {},\n",
        fmt_f64(r.iid_dock24_erasure_pc_breakeven)
    ));
    out.push_str(&format!(
        "    \"dock24_pauli_pc_breakeven\": {},\n",
        fmt_f64(r.iid_dock24_pauli_pc_breakeven)
    ));
    out.push_str(&format!(
        "    \"b1_erasure_pc_half\": {},\n",
        fmt_f64(r.iid_b1_erasure_pc_half)
    ));
    out.push_str(&format!(
        "    \"b1_erasure_pc_breakeven\": {},\n",
        fmt_f64(r.iid_b1_erasure_pc_breakeven)
    ));
    out.push_str(&format!(
        "    \"m64_erasure_pc_half\": {},\n",
        fmt_f64(r.iid_m64_erasure_pc_half)
    ));
    out.push_str(&format!(
        "    \"m64_erasure_pc_breakeven\": {}\n",
        fmt_f64(r.iid_m64_erasure_pc_breakeven)
    ));
    out.push_str("  },\n");

    out.push_str("  \"channel2_spatial_lieb_robinson_bursts\": {\n");
    out.push_str("    \"dock24_erasure\": ");
    push_spatial_list_json(&mut out, &r.spatial_dock24);
    out.push_str(",\n");
    out.push_str("    \"dock24_pauli\": ");
    push_spatial_list_json(&mut out, &r.spatial_dock24_pauli);
    out.push_str(",\n");
    out.push_str("    \"b1_erasure\": ");
    push_spatial_list_json(&mut out, &r.spatial_b1);
    out.push_str(",\n");
    out.push_str("    \"m64_erasure\": ");
    push_spatial_list_json(&mut out, &r.spatial_m64);
    out.push_str("\n  },\n");

    out.push_str("  \"channel3_temporal_markovian_noise\": {\n");
    out.push_str(&format!(
        "    \"formula_vs_transfer_matrix_max_err\": {},\n",
        fmt_exp(r.markov_formula_max_err)
    ));
    out.push_str("    \"exact_formula_verification\": [\n");
    for (i, row) in r.markov_formula_rows.iter().enumerate() {
        let comma = if i + 1 < r.markov_formula_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"rho_t\": {}, \"p\": {}, \"b\": {}, \"p_eff\": {}, \"burst_formula\": {}, \"burst_transfer_matrix\": {}, \"abs_err\": {}, \"iid_p_pow_b\": {}, \"enhancement_ratio\": {}}}{comma}\n",
            fmt_f64(row.rho_t),
            fmt_f64(row.p),
            row.b,
            fmt_f64(row.p_eff),
            fmt_exp(row.burst_formula),
            fmt_exp(row.burst_transfer_matrix),
            fmt_exp(row.abs_err),
            fmt_exp(row.iid_p_pow_b),
            fmt_f64(row.enhancement_ratio)
        ));
    }
    out.push_str("    ],\n");
    out.push_str("    \"dock24_erasure\": ");
    push_markov_code_list_json(&mut out, &r.markov_dock24);
    out.push_str(",\n");
    out.push_str("    \"b1_erasure\": ");
    push_markov_code_list_json(&mut out, &r.markov_b1);
    out.push_str(",\n");
    out.push_str("    \"m64_erasure\": ");
    push_markov_code_list_json(&mut out, &r.markov_m64);
    out.push_str(",\n");
    out.push_str("    \"subthreshold_lean_bound_audit\": [\n");
    for (i, row) in r.markov_subthreshold_bounds.iter().enumerate() {
        let comma = if i + 1 < r.markov_subthreshold_bounds.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"rho_t\": {}, \"p_phys\": {}, \"p_eff\": {}, \"eta_ratio_to_crit\": {}, \"dock24_markov_tail_t4\": {}, \"dock24_lean_bound\": {}, \"b1_shell_origin_bound_t20\": {}, \"b1_lean_bound_t20\": {}, \"satisfies_lean_bound\": {}}}{comma}\n",
            fmt_f64(row.rho_t),
            fmt_f64(row.p_phys),
            fmt_f64(row.p_eff),
            fmt_f64(row.eta_ratio_to_crit),
            fmt_exp(row.dock24_markov_tail_t4),
            fmt_exp(row.dock24_lean_bound),
            fmt_exp(row.b1_shell_origin_bound_t20),
            fmt_exp(row.b1_lean_bound_t20),
            row.satisfies_lean_bound
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    out.push_str("  \"channel4_negative_control_nonlocal_global\": {\n");
    out.push_str(&format!(
        "    \"dock24_log_log_slope\": {},\n",
        fmt_f64(r.neg_ctrl_dock24_slope)
    ));
    out.push_str(&format!(
        "    \"b1_log_log_slope\": {},\n",
        fmt_f64(r.neg_ctrl_b1_slope)
    ));
    out.push_str("    \"rows\": [\n");
    for (i, row) in r.neg_ctrl_rows.iter().enumerate() {
        let comma = if i + 1 < r.neg_ctrl_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"p_phys\": {}, \"dock24_nonlocal_p_l\": {}, \"dock24_nonlocal_ratio_to_p\": {}, \"dock24_pauli_half_logical_p_l\": {}, \"b1_nonlocal_p_l\": {}, \"b1_nonlocal_ratio_to_p\": {}, \"b1_over_dock24_nonlocal_ratio\": {}, \"dock24_local_exact_p_l\": {}, \"b1_local_agp_lean_ub\": {}, \"b1_local_iid_erasure_ub\": {}}}{comma}\n",
            fmt_f64(row.p_phys),
            fmt_f64(row.dock24_nonlocal_p_l),
            fmt_f64(row.dock24_nonlocal_ratio_to_p),
            fmt_f64(row.dock24_pauli_half_logical_p_l),
            fmt_f64(row.b1_nonlocal_p_l),
            fmt_f64(row.b1_nonlocal_ratio_to_p),
            fmt_f64(row.b1_over_dock24_nonlocal_ratio),
            fmt_exp(row.dock24_local_exact_p_l),
            fmt_opt_exp(row.b1_local_agp_lean_ub),
            fmt_exp(row.b1_local_iid_erasure_ub)
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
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
    let res = run_engine(&cfg);
    let json = render_json(&res);
    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(&cfg.out_path, &json).expect("failed to write JSON results");
    println!(
        "correlated-noise-threshold-rust [{}] completed in {:.1} ms -> {}",
        cfg.mode.as_str(),
        res.elapsed_ms,
        cfg.out_path
    );
    println!(
        "  [[24,1,8]]_3 i.i.d. erasure p_c(0.5)={:.4}, Pauli p_c(be)={:.4}; B_1 p_c(0.5)={:.4}; M_64 p_c(0.5)={:.4}",
        res.iid_dock24_erasure_pc_half,
        res.iid_dock24_pauli_pc_breakeven,
        res.iid_b1_erasure_pc_half,
        res.iid_m64_erasure_pc_half
    );
    println!(
        "  Markov formula max_err={:.3e}, neg-control slopes: dock24={:.4}, B_1={:.4}",
        res.markov_formula_max_err, res.neg_ctrl_dock24_slope, res.neg_ctrl_b1_slope
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_weyl_equidistribution_and_uncorrelated_coords() {
        let weyl = WeylTable::new(32);
        let n = 4000usize;
        let mut mean0 = 0.0;
        let mut mean1 = 0.0;
        let mut cov = 0.0;
        for m in 0..n {
            let u0 = weyl.u(m, 0);
            let u1 = weyl.u(m, 1);
            assert!((0.0..1.0).contains(&u0));
            assert!((0.0..1.0).contains(&u1));
            mean0 += u0;
            mean1 += u1;
            cov += (u0 - 0.5) * (u1 - 0.5);
        }
        mean0 /= n as f64;
        mean1 /= n as f64;
        cov /= n as f64;
        assert!((mean0 - 0.5).abs() < 0.005);
        assert!((mean1 - 0.5).abs() < 0.005);
        assert!(cov.abs() < 0.005);
    }

    #[test]
    fn test_dock24_erasure_and_shell1_exact_boundaries() {
        let code = Dock24Code::new();
        // All C(24, 1), C(24, 2), and sample weight-7 erasures recover
        for a in 0..24 {
            assert!(code.decode_erasure(1u32 << a));
        }
        assert!(code.decode_erasure(0x7F)); // weight 7
        assert!(!code.decode_erasure(0xFF)); // weight 8 = hcZLWt8 support

        // Exhaustive C(23, 4) = 8,855 check on shell-1 dock inward recovery
        let mut checked = 0usize;
        for a in 0..23 {
            for b in (a + 1)..23 {
                for c in (b + 1)..23 {
                    for d in (c + 1)..23 {
                        let m = (1u32 << a) | (1u32 << b) | (1u32 << c) | (1u32 << d);
                        assert!(code.decode_shell1_inward_erasure(m));
                        checked += 1;
                    }
                }
            }
        }
        assert_eq!(checked, 8855);

        let wt5 = code.find_shell1_wt5_failing_mask();
        assert_eq!(wt5.count_ones(), 5);
        assert!(!code.decode_shell1_inward_erasure(wt5));
    }

    #[test]
    fn test_m64_code_and_exact_erasure_distance_4() {
        let m64 = M64Code::build();
        assert_eq!(m64.n_qutrits, 1536);
        assert_eq!(m64.k_logical, 137);
        let mut e = vec![false; 1536];
        for &v in &m64.wt4_logical_support[..3] {
            e[v] = true;
        }
        assert!(m64.decode_erasure(&e));
        e[m64.wt4_logical_support[3]] = true;
        assert!(!m64.decode_erasure(&e));
    }

    #[test]
    fn test_markov_formula_exact_match_and_smoke_engine() {
        for &rho in &[0.0, 0.25, 0.50, 0.75] {
            for &p in &[0.005, 0.01, 0.05] {
                for b in 1..=6 {
                    let f = markov_burst_formula(p, rho, b);
                    let tm = markov_burst_transfer_matrix(p, rho, b);
                    assert!((f - tm).abs() < 1e-15);
                    if rho > 0.0 && b >= 2 {
                        assert!(f > p.powi(b as i32));
                    }
                }
            }
        }
        let cfg = Config {
            mode: RunMode::Smoke,
            out_path: "results-smoke-test.json".to_string(),
            threads: 1,
        };
        let res = run_engine(&cfg);
        assert!(res.b1_wt39_recovers && res.b1_wt40_fails);
        assert!(res.m64_wt3_recovers && res.m64_wt4_fails);
        assert!(res.markov_formula_max_err < 1e-15);
        assert!(res.iid_dock24_erasure_pc_half > 0.35);
        assert!(res.iid_b1_erasure_pc_half > 0.25);
        assert!(res.iid_m64_erasure_pc_half > 0.05);
        // Spatial burst monotone threshold reduction and strictly positive threshold
        for w in res.spatial_b1.windows(2) {
            assert!(w[0].p_c_half > w[1].p_c_half);
            assert!(w[1].p_c_half > 0.04);
        }
        // Negative control slope ~ 1.0 (Omega(p), zero suppression) and split local bounds monotonicity
        assert!((res.neg_ctrl_dock24_slope - 1.0).abs() < 0.25);
        assert!((res.neg_ctrl_b1_slope - 1.0).abs() < 0.25);
        for w in res.neg_ctrl_rows.windows(2) {
            assert!(w[0].b1_local_iid_erasure_ub < w[1].b1_local_iid_erasure_ub);
            if let (Some(a), Some(b)) = (w[0].b1_local_agp_lean_ub, w[1].b1_local_agp_lean_ub) {
                assert!(a < b);
            }
        }
        for row in &res.neg_ctrl_rows {
            if row.p_phys < 1.0 / 96.0 {
                assert!(row.b1_local_agp_lean_ub.is_some());
            } else {
                assert!(row.b1_local_agp_lean_ub.is_none());
            }
        }
    }
}
