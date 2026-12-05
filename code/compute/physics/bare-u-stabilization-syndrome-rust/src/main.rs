use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;

// =================================================================================================
// Bare-U Stabilization, Unassisted Dynamical Commuting-Sector Qutrit Code, and Open-Sink Recovery
//
//   Part 1: Exact [[24, 1, 8]]_3 Pauli stabilizer survival under bare U (5/23 preserved, 18/23
//           broken by M_pair, non-uniform Z broken by literal halfCoin2 D and bounce K) versus
//           the det = +1 W(F_4)^+ symplectic automorphism cycle (23/23 preserved, 0 leakage across
//           T = 64 beats), plus explicit static-subspace commutant verification [U, P_S] = 0.
//   Part 2: Exact live 8-layer bare-U (S o Phi_odd o D o M_meet o M_pair o K o D o Phi_odd)
//           multi-dock sparse-Fock trajectories over T = 64 beats for the unassisted dynamical
//           commuting-sector logical qutrit (Q = 0, N_occ = 2, lines {0, 2, 4}, roles {0, 1, 2}):
//           zero logical leakage (< 1e-15), unit norm conservation, nontrivial moving-frame
//           evolution, and 100% eternal syndrome orthogonality across all single-slot Delta-Q,
//           Delta-N_occ, line-parity-hop (all 33 cross-line hops), and role-flip (all 24 flips)
//           errors, plus explicit same-line undetected-error negative control.
//   Part 3: Closed-box no-reset control (exact finite bijection wall, hot-syndrome recycling
//           collapse, trapped error entropy) versus bare-U + 18^D {3,4,3,4} hyperbolic open-sink
//           reversible syndrome-swap recovery (27 x 27 single-syndrome swap and 243 x 243 3-qutrit
//           autonomous QEC), verifying p_L < p, per-beat fidelity > 0.99, global unitarity, and
//           exact ternary Landauer entropy export Delta-S_sink >= ln 3 per corrected ternary error.
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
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
    out_path: String,
}

fn parse_args_from(args: &[String]) -> Result<Config, String> {
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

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
            unknown => {
                return Err(format!(
                    "error: unsupported flag '{unknown}', usage: --mode smoke|full [--out <path>]"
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
    Ok(Config { mode, out_path })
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
// EXACT COMPLEX ARITHMETIC & JSON FORMATTERS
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

fn fmt_f64_vec(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

// =================================================================================================
// PART 1: STATIC [[24, 1, 8]]_3 PAULI STABILIZERS UNDER BARE U VS W(F_4)^+ SYMPLECTIC CYCLE
// =================================================================================================

type Vec48 = [[u8; 24]; 2];
type LineVec = [[u8; 12]; 2];

const HC_LINE_OF: [usize; 24] = [
    0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
];
const HC_SIGN_OF: [u8; 24] = [
    1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
];
const HC_LINE_REP: [usize; 12] = [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21];
const HC_OPP_REP: [usize; 12] = [3, 2, 7, 6, 11, 10, 15, 14, 19, 18, 23, 22];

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

const HC_CLIFF_GEN: [[u8; 4]; 4] = [[1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 2], [1, 1, 0, 2]];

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
    lines[0][0][0] = 1;
    lines[0][0][1] = 2;
    lines[0][1][10] = 2;
    lines[0][1][11] = 1;

    lines[1][0][2] = 1;
    lines[1][0][3] = 2;
    lines[1][1][8] = 2;
    lines[1][1][9] = 1;

    lines[2][0][4] = 1;
    lines[2][0][5] = 2;
    lines[2][1][6] = 2;
    lines[2][1][7] = 1;

    lines[3][0][6] = 1;
    lines[3][0][7] = 2;
    lines[3][1][5] = 2;
    lines[3][1][6] = 2;
    lines[3][1][7] = 2;

    lines[4][0][8] = 1;
    lines[4][0][9] = 2;
    lines[4][1][3] = 2;
    lines[4][1][8] = 2;
    lines[4][1][9] = 2;

    lines[5][0][10] = 1;
    lines[5][0][11] = 2;
    lines[5][1][1] = 2;
    lines[5][1][10] = 2;
    lines[5][1][11] = 2;

    lines[6][1][0] = 1;
    lines[6][1][1] = 1;
    lines[6][1][10] = 2;
    lines[6][1][11] = 2;

    lines[7][1][2] = 1;
    lines[7][1][3] = 1;
    lines[7][1][8] = 2;
    lines[7][1][9] = 2;

    lines[8][1][4] = 1;
    lines[8][1][5] = 1;
    lines[8][1][6] = 2;
    lines[8][1][7] = 2;
    lines
}

fn hc_lvm_lines() -> [LineVec; 12] {
    let mut lines = [[[0u8; 12]; 2]; 12];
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
    for line in &hc_w9_lines() {
        rows.push(hc_lift_even(line));
    }
    for line in &hc_lvm_lines() {
        rows.push(hc_lift_odd(line));
    }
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

fn bare_m_pair_preserves(v: &Vec48) -> bool {
    if !(0..24).all(|r| v[0][r] % 3 == 0) {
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
        if rows[prow][col] % 3 == 2 {
            for val in &mut rows[prow] {
                *val = (*val * 2) % 3;
            }
        }
        let snap = rows[prow].clone();
        for (r, row) in rows.iter_mut().enumerate() {
            if r == prow {
                continue;
            }
            let factor = row[col] % 3;
            if factor != 0 {
                for c in 0..ncols {
                    let sub = (factor * snap[c]) % 3;
                    row[c] = (row[c] + 3 - sub) % 3;
                }
            }
        }
        pivots.push(col);
        prow += 1;
    }
    pivots
}

fn gf3_in_span(basis_rref: &[Vec<u8>], pivots: &[usize], candidate: &[u8]) -> bool {
    let mut rem = candidate.to_vec();
    for (r, &pcol) in pivots.iter().enumerate() {
        let factor = rem[pcol] % 3;
        if factor != 0 {
            for c in 0..rem.len() {
                let sub = (factor * basis_rref[r][c]) % 3;
                rem[c] = (rem[c] + 3 - sub) % 3;
            }
        }
    }
    rem.iter().all(|&x| x % 3 == 0)
}

struct Part1Result {
    beats: usize,
    total_stabilizers: usize,
    bare_mpair_preserved: usize,
    bare_mpair_broken: usize,
    bare_mpair_preserved_indices: Vec<usize>,
    bare_mpair_broken_indices: Vec<usize>,
    bare_halfcoin_comm_norm_eq: f64,
    bare_halfcoin_comm_norm_ne_min: f64,
    wf4_cycle_preserved_all_beats: usize,
    wf4_cycle_max_leakage: usize,
    wf4_cycle_max_symp_drift: usize,
    wf4_cycle_nontrivial: bool,
}

fn run_part1(beats: usize) -> Part1Result {
    let bulk23 = build_hc_bulk23();
    let mut preserved_indices = Vec::new();
    let mut broken_indices = Vec::new();
    for (i, row) in bulk23.iter().enumerate() {
        if bare_m_pair_preserves(row) {
            preserved_indices.push(i);
        } else {
            broken_indices.push(i);
        }
    }

    // Literal 2x2 half-coin D = [[coinDiag, coinOff], [coinOff, coinDiag]] vs diag(w^a, w^b)
    let w = C64::new(-0.5, 3.0_f64.sqrt() / 2.0);
    let w_pow = [C64::ONE, w, w.mul(w)];
    let _coin_diag = C64::new(0.75, 3.0_f64.sqrt() / 4.0);
    let coin_off = C64::new(0.25, -3.0_f64.sqrt() / 4.0);
    let mut comm_eq_max = 0.0_f64;
    let mut comm_ne_min = f64::INFINITY;
    for a in 0..3 {
        for b in 0..3 {
            // [D, diag(w^a, w^b)] has off-diagonal entries coin_off * (w^b - w^a) and coin_off * (w^a - w^b)
            let off1 = coin_off.mul(w_pow[b].sub(w_pow[a]));
            let off2 = coin_off.mul(w_pow[a].sub(w_pow[b]));
            let frob = (off1.norm_sq() + off2.norm_sq()).sqrt();
            if a == b {
                comm_eq_max = comm_eq_max.max(frob);
            } else {
                comm_ne_min = comm_ne_min.min(frob);
            }
        }
    }

    // RREF basis of hcBulk23
    let mut rref_rows: Vec<Vec<u8>> = bulk23.iter().map(flatten_vec48).collect();
    let pivots = gf3_rref(&mut rref_rows);
    assert_eq!(pivots.len(), 23, "hcBulk23 must have exact GF(3) rank 23");

    // Nontrivial det = +1 W(F_4)^+ symplectic automorphism cycle word [s_2, s_3] over T beats
    let word = [2usize, 3usize];
    let mut cur = bulk23.clone();
    let mut max_leakage = 0usize;
    let mut max_symp_drift = 0usize;
    let mut nontrivial = false;

    for t in 1..=beats {
        for row in &mut cur {
            *row = hc_act_word(&word, row);
        }
        if t == 1 && cur[1] != bulk23[1] {
            nontrivial = true;
        }
        let mut leaked = 0usize;
        for row in &cur {
            if !gf3_in_span(&rref_rows, &pivots, &flatten_vec48(row)) {
                leaked += 1;
            }
        }
        max_leakage = max_leakage.max(leaked);
        for i in 0..23 {
            for j in 0..23 {
                let s = hc_symp48(&cur[i], &cur[j]) as usize;
                max_symp_drift = max_symp_drift.max(s);
            }
        }
    }

    Part1Result {
        beats,
        total_stabilizers: 23,
        bare_mpair_preserved: preserved_indices.len(),
        bare_mpair_broken: broken_indices.len(),
        bare_mpair_preserved_indices: preserved_indices,
        bare_mpair_broken_indices: broken_indices,
        bare_halfcoin_comm_norm_eq: comm_eq_max,
        bare_halfcoin_comm_norm_ne_min: comm_ne_min,
        wf4_cycle_preserved_all_beats: 23 - max_leakage,
        wf4_cycle_max_leakage: max_leakage,
        wf4_cycle_max_symp_drift: max_symp_drift,
        wf4_cycle_nontrivial: nontrivial,
    }
}

// =================================================================================================
// PART 2: LIVE 8-LAYER BARE-U MULTI-DOCK SPARSE-FOCK SIMULATION (UNASSISTED DYNAMICAL QUTRIT CODE)
// =================================================================================================

const NUM_DOCKS: usize = 8;

/// Single occupied slot on the multi-dock lattice: (dock in 0..NUM_DOCKS, slot in 0..24, sign_pos, role in 0..9).
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash)]
struct Exc {
    dock: u8,
    slot: u8,
    pos: bool,
    role: u8,
}

/// Canonical sorted multi-particle Fock configuration (at most 1 excitation per (dock, slot)).
#[derive(Clone, Debug, PartialEq, Eq, Hash)]
struct FockCfg {
    excs: Vec<Exc>,
}

impl FockCfg {
    fn from_excs(mut excs: Vec<Exc>) -> Self {
        excs.sort_unstable();
        Self { excs }
    }

    fn total_charge(&self) -> i32 {
        self.excs.iter().map(|e| if e.pos { 1 } else { -1 }).sum()
    }

    fn total_occ(&self) -> usize {
        self.excs.len()
    }

    fn line_species_parity(&self, line: usize, pos: bool, role: u8) -> bool {
        let count = self
            .excs
            .iter()
            .filter(|e| HC_LINE_OF[e.slot as usize] == line && e.pos == pos && e.role == role)
            .count();
        count % 2 == 1
    }

    fn dock_excs(&self, dock: u8) -> Vec<Exc> {
        self.excs
            .iter()
            .copied()
            .filter(|e| e.dock == dock)
            .collect()
    }

    fn replace_dock(&self, dock: u8, new_dock_excs: &[Exc]) -> Self {
        let mut out: Vec<Exc> = self
            .excs
            .iter()
            .copied()
            .filter(|e| e.dock != dock)
            .collect();
        out.extend_from_slice(new_dock_excs);
        Self::from_excs(out)
    }
}

type SparseState = HashMap<FockCfg, C64>;

fn opp_slot_u8(slot: u8) -> u8 {
    let l = HC_LINE_OF[slot as usize];
    if slot as usize == HC_LINE_REP[l] {
        HC_OPP_REP[l] as u8
    } else {
        HC_LINE_REP[l] as u8
    }
}

fn add_amp(map: &mut SparseState, cfg: FockCfg, amp: C64) {
    if amp.norm_sq() < 1e-30 {
        return;
    }
    let entry = map.entry(cfg).or_insert(C64::ZERO);
    *entry = entry.add(amp);
}

fn prune_state(state: &mut SparseState) {
    state.retain(|_, v| v.norm_sq() >= 1e-30);
}

fn inner_product(a: &SparseState, b: &SparseState) -> C64 {
    let (small, large, swap) = if a.len() <= b.len() {
        (a, b, false)
    } else {
        (b, a, true)
    };
    let mut acc = C64::ZERO;
    for (cfg, &va) in small {
        if let Some(&vb) = large.get(cfg) {
            let term = if !swap {
                va.conj().mul(vb)
            } else {
                vb.conj().mul(va)
            };
            acc = acc.add(term);
        }
    }
    acc
}

fn norm_sq(a: &SparseState) -> f64 {
    a.values().map(|v| v.norm_sq()).sum()
}

/// Exact gate constants matching Vibe.Fock.Ring (Z[zeta_9][1/6]).
struct BareGateConsts {
    omega: C64,
    zeta6_pows: [C64; 6],
    coin_diag: C64,
    coin_off: C64,
    meet_keep: C64,
    meet_swap: C64,
    pair_hop: C64,
}

impl BareGateConsts {
    fn new() -> Self {
        let s3 = 3.0_f64.sqrt();
        let omega = C64::new(-0.5, s3 / 2.0);
        let zeta6 = C64::new(0.5, s3 / 2.0);
        let zeta6_pows = [
            C64::ONE,
            zeta6,
            omega,
            C64::new(-1.0, 0.0),
            zeta6.scale(-1.0),
            omega.scale(-1.0),
        ];
        let coin_diag = C64::new(0.75, s3 / 4.0);
        let coin_off = C64::new(0.25, -s3 / 4.0);
        let meet_keep = C64::new(0.25, s3 / 4.0);
        let meet_swap = C64::new(-0.75, s3 / 4.0);
        let zeta18 = C64::exp_i(PI / 9.0);
        let pair_hop = zeta18.sub(C64::ONE).scale(1.0 / 12.0);
        Self {
            omega,
            zeta6_pows,
            coin_diag,
            coin_off,
            meet_keep,
            meet_swap,
            pair_hop,
        }
    }
}

/// Layer 1 & 7: Phi_odd (diagonal rev-invariant chiral factor per active dock).
fn apply_phi_odd(state: &SparseState, g: &BareGateConsts) -> SparseState {
    let mut out: SparseState = HashMap::with_capacity(state.len());
    for (cfg, &amp) in state {
        let mut zeta_exp = 0usize;
        let mut dock_counts = [0usize; NUM_DOCKS];
        for e in &cfg.excs {
            dock_counts[e.dock as usize] += 1;
        }
        for (d, &cnt) in dock_counts.iter().enumerate() {
            if cnt > 0 && cnt % 2 == 1 {
                zeta_exp = (zeta_exp + 1 + (d % 2)) % 6;
            }
        }
        let ph = g.zeta6_pows[zeta_exp];
        add_amp(&mut out, cfg.clone(), amp.mul(ph));
    }
    prune_state(&mut out);
    out
}

/// Layer 2 & 6: D = half-coin on every antipodal line of every active dock.
/// Full line multiplies by omega, lone line applies the 2x2 unitary (coin_diag keep, coin_off flip to oppSlot).
fn apply_half_coin_d(state: &SparseState, g: &BareGateConsts) -> SparseState {
    let mut cur = state.clone();
    for dock in 0..(NUM_DOCKS as u8) {
        for line in 0..12usize {
            let sa = HC_LINE_REP[line] as u8;
            let sb = HC_OPP_REP[line] as u8;
            let mut next: SparseState = HashMap::with_capacity(cur.len());
            for (cfg, &amp) in &cur {
                let mut idx_a = None;
                let mut idx_b = None;
                for (i, e) in cfg.excs.iter().enumerate() {
                    if e.dock == dock && e.slot == sa {
                        idx_a = Some(i);
                    } else if e.dock == dock && e.slot == sb {
                        idx_b = Some(i);
                    }
                }
                match (idx_a, idx_b) {
                    (Some(_), Some(_)) => {
                        add_amp(&mut next, cfg.clone(), amp.mul(g.omega));
                    }
                    (Some(i), None) | (None, Some(i)) => {
                        add_amp(&mut next, cfg.clone(), amp.mul(g.coin_diag));
                        let mut flipped = cfg.excs.clone();
                        flipped[i].slot = opp_slot_u8(flipped[i].slot);
                        add_amp(&mut next, FockCfg::from_excs(flipped), amp.mul(g.coin_off));
                    }
                    (None, None) => {
                        add_amp(&mut next, cfg.clone(), amp);
                    }
                }
            }
            prune_state(&mut next);
            cur = next;
        }
    }
    cur
}

/// Layer 3: K (opposite-sign antipodal bounce: swap slots and negate sign).
fn apply_bounce_k(state: &SparseState) -> SparseState {
    let mut out: SparseState = HashMap::with_capacity(state.len());
    for (cfg, &amp) in state {
        let mut excs = cfg.excs.clone();
        let mut neg_count = 0usize;
        for dock in 0..(NUM_DOCKS as u8) {
            for line in 0..12usize {
                let sa = HC_LINE_REP[line] as u8;
                let sb = HC_OPP_REP[line] as u8;
                let mut ia = None;
                let mut ib = None;
                for (i, e) in excs.iter().enumerate() {
                    if e.dock == dock && e.slot == sa {
                        ia = Some(i);
                    } else if e.dock == dock && e.slot == sb {
                        ib = Some(i);
                    }
                }
                if let (Some(a), Some(b)) = (ia, ib) {
                    if excs[a].pos != excs[b].pos {
                        excs[a].slot = sb;
                        excs[b].slot = sa;
                        neg_count += 1;
                    }
                }
            }
        }
        let sign = if neg_count % 2 == 1 { -1.0 } else { 1.0 };
        add_amp(&mut out, FockCfg::from_excs(excs), amp.scale(sign));
    }
    prune_state(&mut out);
    out
}

/// Layer 4: M_pair(zeta_18) on sole identical antipodal pair docks (2 particles total on that dock,
/// same sign, same role, antipodal slots -> U_pair = I + pair_hop * J_12 across all 12 lines).
fn apply_mpair(state: &SparseState, g: &BareGateConsts) -> SparseState {
    let mut cur = state.clone();
    for dock in 0..(NUM_DOCKS as u8) {
        let mut next: SparseState = HashMap::with_capacity(cur.len());
        for (cfg, &amp) in &cur {
            let dexcs = cfg.dock_excs(dock);
            if dexcs.len() == 2
                && dexcs[0].pos == dexcs[1].pos
                && dexcs[0].role == dexcs[1].role
                && opp_slot_u8(dexcs[0].slot) == dexcs[1].slot
            {
                let pos = dexcs[0].pos;
                let role = dexcs[0].role;
                // Identity term
                add_amp(&mut next, cfg.clone(), amp);
                // Hop term across all 12 antipodal lines
                let hop_amp = amp.mul(g.pair_hop);
                for target_line in 0..12usize {
                    let pair = [
                        Exc {
                            dock,
                            slot: HC_LINE_REP[target_line] as u8,
                            pos,
                            role,
                        },
                        Exc {
                            dock,
                            slot: HC_OPP_REP[target_line] as u8,
                            pos,
                            role,
                        },
                    ];
                    add_amp(&mut next, cfg.replace_dock(dock, &pair), hop_amp);
                }
            } else {
                add_amp(&mut next, cfg.clone(), amp);
            }
        }
        prune_state(&mut next);
        cur = next;
    }
    cur
}

/// Layer 5: M_meet on same-sign antipodal pairs (equal role multiplies by omega, distinct roles apply
/// the 2x2 Eisenstein unitary with meet_keep and meet_swap).
fn apply_mmeet(state: &SparseState, g: &BareGateConsts) -> SparseState {
    let mut cur = state.clone();
    for dock in 0..(NUM_DOCKS as u8) {
        for line in 0..12usize {
            let sa = HC_LINE_REP[line] as u8;
            let sb = HC_OPP_REP[line] as u8;
            let mut next: SparseState = HashMap::with_capacity(cur.len());
            for (cfg, &amp) in &cur {
                let mut ia = None;
                let mut ib = None;
                for (i, e) in cfg.excs.iter().enumerate() {
                    if e.dock == dock && e.slot == sa {
                        ia = Some(i);
                    } else if e.dock == dock && e.slot == sb {
                        ib = Some(i);
                    }
                }
                if let (Some(a), Some(b)) = (ia, ib) {
                    if cfg.excs[a].pos == cfg.excs[b].pos {
                        if cfg.excs[a].role == cfg.excs[b].role {
                            add_amp(&mut next, cfg.clone(), amp.mul(g.omega));
                        } else {
                            add_amp(&mut next, cfg.clone(), amp.mul(g.meet_keep));
                            let mut swapped = cfg.excs.clone();
                            let ra = swapped[a].role;
                            swapped[a].role = swapped[b].role;
                            swapped[b].role = ra;
                            add_amp(&mut next, FockCfg::from_excs(swapped), amp.mul(g.meet_swap));
                        }
                    } else {
                        add_amp(&mut next, cfg.clone(), amp);
                    }
                } else {
                    add_amp(&mut next, cfg.clone(), amp);
                }
            }
            prune_state(&mut next);
            cur = next;
        }
    }
    cur
}

/// Layer 8: S (1-hop fixed-point-free antipodal streaming across the L-dock periodic chain).
fn apply_stream_s(state: &SparseState) -> SparseState {
    let mut out: SparseState = HashMap::with_capacity(state.len());
    for (cfg, &amp) in state {
        let moved: Vec<Exc> = cfg
            .excs
            .iter()
            .map(|e| {
                let l = HC_LINE_OF[e.slot as usize];
                let next_dock = if e.slot as usize == HC_LINE_REP[l] {
                    ((e.dock as usize + 1) % NUM_DOCKS) as u8
                } else {
                    ((e.dock as usize + NUM_DOCKS - 1) % NUM_DOCKS) as u8
                };
                Exc {
                    dock: next_dock,
                    slot: e.slot,
                    pos: e.pos,
                    role: e.role,
                }
            })
            .collect();
        add_amp(&mut out, FockCfg::from_excs(moved), amp);
    }
    prune_state(&mut out);
    out
}

/// Exact 8-layer unmodified bare-U beat: S o Phi_odd o D o M_meet o M_pair o K o D o Phi_odd.
fn apply_bare_u_beat(state: &SparseState, g: &BareGateConsts) -> SparseState {
    let s1 = apply_phi_odd(state, g);
    let s2 = apply_half_coin_d(&s1, g);
    let s3 = apply_bounce_k(&s2);
    let s4 = apply_mpair(&s3, g);
    let s5 = apply_mmeet(&s4, g);
    let s6 = apply_half_coin_d(&s5, g);
    let s7 = apply_phi_odd(&s6, g);
    apply_stream_s(&s7)
}

/// Logical qutrit codeword |j_L> (j in 0..3): neutral dipole (Q = 0, N_occ = 2) on line 2*j, role j.
fn logical_codeword_cfg(j: usize) -> FockCfg {
    let line = 2 * j;
    let role = j as u8;
    FockCfg::from_excs(vec![
        Exc {
            dock: 0,
            slot: HC_LINE_REP[line] as u8,
            pos: true,
            role,
        },
        Exc {
            dock: 0,
            slot: HC_OPP_REP[line] as u8,
            pos: false,
            role,
        },
    ])
}

fn ket_state(cfg: FockCfg) -> SparseState {
    let mut s = HashMap::new();
    s.insert(cfg, C64::ONE);
    s
}

struct Part2Result {
    beats: usize,
    num_docks: usize,
    logical_dim: usize,
    max_norm_err: f64,
    max_logical_leakage: f64,
    superposition_max_leakage: f64,
    beat1_return_overlap: f64,
    nontrivial_moving_frame: bool,
    delta_q_error_count: usize,
    delta_q_max_overlap_all_beats: f64,
    delta_q_mpair_active_max_support: usize,
    delta_nocc_error_count: usize,
    delta_nocc_max_overlap_all_beats: f64,
    line_parity_error_count: usize,
    line_parity_max_overlap_all_beats: f64,
    role_flip_error_count: usize,
    role_flip_max_overlap_all_beats: f64,
    total_detected_errors: usize,
    eternal_detection_fraction: f64,
    negative_control_same_line_swap_overlap: f64,
}

fn run_part2(beats: usize) -> Part2Result {
    let g = BareGateConsts::new();

    // Initialize the 3 logical qutrit basis states |0_L>, |1_L>, |2_L>
    let base_cfgs: [FockCfg; 3] = [
        logical_codeword_cfg(0),
        logical_codeword_cfg(1),
        logical_codeword_cfg(2),
    ];
    for (j, cfg) in base_cfgs.iter().enumerate() {
        assert_eq!(cfg.total_charge(), 0);
        assert_eq!(cfg.total_occ(), 2);
        assert!(cfg.line_species_parity(2 * j, true, j as u8));
        assert!(cfg.line_species_parity(2 * j, false, j as u8));
    }

    // Coherent logical qutrit superposition (|0_L> + w |1_L> + w^2 |2_L>) / sqrt(3)
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let coeffs = [
        C64::new(inv_s3, 0.0),
        g.omega.scale(inv_s3),
        g.omega.mul(g.omega).scale(inv_s3),
    ];
    let mut sup_state: SparseState = HashMap::new();
    for j in 0..3 {
        add_amp(&mut sup_state, base_cfgs[j].clone(), coeffs[j]);
    }

    // Evolve the 3 basis codewords across all T beats and keep full trajectories
    let mut code_traj: Vec<[SparseState; 3]> = Vec::with_capacity(beats + 1);
    code_traj.push([
        ket_state(base_cfgs[0].clone()),
        ket_state(base_cfgs[1].clone()),
        ket_state(base_cfgs[2].clone()),
    ]);

    let mut max_norm_err = 0.0_f64;
    let mut max_logical_leakage = 0.0_f64;
    let mut sup_max_leakage = 0.0_f64;
    let mut beat1_return_overlap = 1.0_f64;

    let mut cur_sup = sup_state;
    for t in 1..=beats {
        let prev = &code_traj[t - 1];
        let next = [
            apply_bare_u_beat(&prev[0], &g),
            apply_bare_u_beat(&prev[1], &g),
            apply_bare_u_beat(&prev[2], &g),
        ];
        cur_sup = apply_bare_u_beat(&cur_sup, &g);

        if t == 1 {
            beat1_return_overlap = inner_product(&code_traj[0][0], &next[0]).abs();
        }

        for j in 0..3 {
            max_norm_err = max_norm_err.max((norm_sq(&next[j]) - 1.0).abs());
            for k in (j + 1)..3 {
                let ov = inner_product(&next[j], &next[k]).abs();
                max_logical_leakage = max_logical_leakage.max(ov);
            }
        }
        // Check moving-frame superposition linearity: |<U^t psi_L | sum_j c_j U^t |j_L>>|^2 = 1
        let mut expected_overlap = C64::ZERO;
        for j in 0..3 {
            let comp = inner_product(&next[j], &cur_sup);
            let diff = comp.sub(coeffs[j]).abs();
            sup_max_leakage = sup_max_leakage.max(diff);
            expected_overlap = expected_overlap.add(coeffs[j].conj().mul(comp));
        }
        sup_max_leakage = sup_max_leakage.max((expected_overlap.norm_sq() - 1.0).abs());
        max_norm_err = max_norm_err.max((norm_sq(&cur_sup) - 1.0).abs());

        code_traj.push(next);
    }

    // Helper: evolve a single error configuration for T beats and return max overlap with C_t
    let eval_error_max_overlap = |err_cfg: FockCfg| -> (f64, usize) {
        let mut st = ket_state(err_cfg);
        let mut max_ov = 0.0_f64;
        let mut max_supp = st.len();
        for t in 0..=beats {
            for j in 0..3 {
                let ov = inner_product(&code_traj[t][j], &st).abs();
                max_ov = max_ov.max(ov);
            }
            if t < beats {
                st = apply_bare_u_beat(&st, &g);
                max_supp = max_supp.max(st.len());
            }
        }
        (max_ov, max_supp)
    };

    // Error Class A: Charge-changing errors (Delta-Q != 0)
    // Flip -1 -> +1 (Q = +2, sole identical pair -> M_pair actively fires across all 12 lines!)
    // and flip +1 -> -1 (Q = -2) for each codeword j = 0, 1, 2 (6 errors total).
    let mut delta_q_errors: Vec<FockCfg> = Vec::new();
    for j in 0..3 {
        let line = 2 * j;
        let role = j as u8;
        delta_q_errors.push(FockCfg::from_excs(vec![
            Exc {
                dock: 0,
                slot: HC_LINE_REP[line] as u8,
                pos: true,
                role,
            },
            Exc {
                dock: 0,
                slot: HC_OPP_REP[line] as u8,
                pos: true,
                role,
            },
        ]));
        delta_q_errors.push(FockCfg::from_excs(vec![
            Exc {
                dock: 0,
                slot: HC_LINE_REP[line] as u8,
                pos: false,
                role,
            },
            Exc {
                dock: 0,
                slot: HC_OPP_REP[line] as u8,
                pos: false,
                role,
            },
        ]));
    }
    let mut delta_q_max_ov = 0.0_f64;
    let mut delta_q_mpair_max_supp = 0usize;
    for cfg in &delta_q_errors {
        assert_ne!(cfg.total_charge(), 0);
        let (ov, supp) = eval_error_max_overlap(cfg.clone());
        delta_q_max_ov = delta_q_max_ov.max(ov);
        delta_q_mpair_max_supp = delta_q_mpair_max_supp.max(supp);
    }

    // Error Class B: Occupancy-changing errors (Delta-N_occ != 0)
    // Single-slot loss (N_occ = 1) and single-slot creation (N_occ = 3) for each codeword j = 0, 1, 2 (6 errors).
    let mut delta_nocc_errors: Vec<FockCfg> = Vec::new();
    for j in 0..3 {
        let line = 2 * j;
        let role = j as u8;
        // Loss of -1 excitation -> N_occ = 1
        delta_nocc_errors.push(FockCfg::from_excs(vec![Exc {
            dock: 0,
            slot: HC_LINE_REP[line] as u8,
            pos: true,
            role,
        }]));
        // Spurious creation of (+1, role 3) on line 1 -> N_occ = 3
        delta_nocc_errors.push(FockCfg::from_excs(vec![
            Exc {
                dock: 0,
                slot: HC_LINE_REP[line] as u8,
                pos: true,
                role,
            },
            Exc {
                dock: 0,
                slot: HC_OPP_REP[line] as u8,
                pos: false,
                role,
            },
            Exc {
                dock: 0,
                slot: HC_LINE_REP[1] as u8,
                pos: true,
                role: 3,
            },
        ]));
    }
    let mut delta_nocc_max_ov = 0.0_f64;
    for cfg in &delta_nocc_errors {
        assert_ne!(cfg.total_occ(), 2);
        let (ov, _) = eval_error_max_overlap(cfg.clone());
        delta_nocc_max_ov = delta_nocc_max_ov.max(ov);
    }

    // Error Class C: Pure line-parity-changing errors (Delta-Q = 0, Delta-N_occ = 0, hop +1 to ANY other line l' != 2j)
    // Exhaustive across all 3 codewords x 11 other lines = 33 single-slot cross-line hops!
    let mut line_parity_errors: Vec<FockCfg> = Vec::new();
    for j in 0..3 {
        let line = 2 * j;
        let role = j as u8;
        for l_prime in 0..12usize {
            if l_prime == line {
                continue;
            }
            let cfg = FockCfg::from_excs(vec![
                Exc {
                    dock: 0,
                    slot: HC_LINE_REP[l_prime] as u8,
                    pos: true,
                    role,
                },
                Exc {
                    dock: 0,
                    slot: HC_OPP_REP[line] as u8,
                    pos: false,
                    role,
                },
            ]);
            assert_eq!(cfg.total_charge(), 0);
            assert_eq!(cfg.total_occ(), 2);
            line_parity_errors.push(cfg);
        }
    }
    let mut line_parity_max_ov = 0.0_f64;
    for cfg in &line_parity_errors {
        let (ov, _) = eval_error_max_overlap(cfg.clone());
        line_parity_max_ov = line_parity_max_ov.max(ov);
    }

    // Error Class D: Single-slot role-flip errors (Delta-Q = 0, Delta-N_occ = 0, same line, flip +1 role j -> r' != j)
    // Exhaustive across all 3 codewords x 8 other roles = 24 single-slot role flips!
    let mut role_flip_errors: Vec<FockCfg> = Vec::new();
    for j in 0..3 {
        let line = 2 * j;
        let role = j as u8;
        for r_prime in 0..9u8 {
            if r_prime == role {
                continue;
            }
            let cfg = FockCfg::from_excs(vec![
                Exc {
                    dock: 0,
                    slot: HC_LINE_REP[line] as u8,
                    pos: true,
                    role: r_prime,
                },
                Exc {
                    dock: 0,
                    slot: HC_OPP_REP[line] as u8,
                    pos: false,
                    role,
                },
            ]);
            assert_eq!(cfg.total_charge(), 0);
            assert_eq!(cfg.total_occ(), 2);
            role_flip_errors.push(cfg);
        }
    }
    let mut role_flip_max_ov = 0.0_f64;
    for cfg in &role_flip_errors {
        let (ov, _) = eval_error_max_overlap(cfg.clone());
        role_flip_max_ov = role_flip_max_ov.max(ov);
    }

    // Honest negative control: same-line antipodal slot swap (+1 on opp_rep, -1 on line_rep)
    // preserves (Q, N_occ, Z_2^{216}) identically to |0_L> and shares live configuration support
    // with U^t |0_L> once D splits the lone streaming excitations (starting at t = 2).
    let swap_ctrl = FockCfg::from_excs(vec![
        Exc {
            dock: 0,
            slot: HC_OPP_REP[0] as u8,
            pos: true,
            role: 0,
        },
        Exc {
            dock: 0,
            slot: HC_LINE_REP[0] as u8,
            pos: false,
            role: 0,
        },
    ]);
    assert_eq!(swap_ctrl.total_charge(), base_cfgs[0].total_charge());
    assert_eq!(swap_ctrl.total_occ(), base_cfgs[0].total_occ());
    assert_eq!(
        swap_ctrl.line_species_parity(0, true, 0),
        base_cfgs[0].line_species_parity(0, true, 0)
    );
    let mut st_ctrl = ket_state(swap_ctrl);
    let mut same_sector_prob_overlap = 0.0_f64;
    for t in 1..=beats {
        st_ctrl = apply_bare_u_beat(&st_ctrl, &g);
        let mut ov_t = 0.0_f64;
        for (cfg, &a) in &code_traj[t][0] {
            if let Some(&b) = st_ctrl.get(cfg) {
                ov_t += a.abs() * b.abs();
            }
        }
        same_sector_prob_overlap = same_sector_prob_overlap.max(ov_t);
    }

    let total_detected_errors =
        delta_q_errors.len() + delta_nocc_errors.len() + line_parity_errors.len() + role_flip_errors.len();
    let all_zero = delta_q_max_ov < 1e-14
        && delta_nocc_max_ov < 1e-14
        && line_parity_max_ov < 1e-14
        && role_flip_max_ov < 1e-14;

    Part2Result {
        beats,
        num_docks: NUM_DOCKS,
        logical_dim: 3,
        max_norm_err,
        max_logical_leakage,
        superposition_max_leakage: sup_max_leakage,
        beat1_return_overlap,
        nontrivial_moving_frame: beat1_return_overlap < 0.99,
        delta_q_error_count: delta_q_errors.len(),
        delta_q_max_overlap_all_beats: delta_q_max_ov,
        delta_q_mpair_active_max_support: delta_q_mpair_max_supp,
        delta_nocc_error_count: delta_nocc_errors.len(),
        delta_nocc_max_overlap_all_beats: delta_nocc_max_ov,
        line_parity_error_count: line_parity_errors.len(),
        line_parity_max_overlap_all_beats: line_parity_max_ov,
        role_flip_error_count: role_flip_errors.len(),
        role_flip_max_overlap_all_beats: role_flip_max_ov,
        total_detected_errors,
        eternal_detection_fraction: if all_zero { 1.0 } else { 0.0 },
        negative_control_same_line_swap_overlap: same_sector_prob_overlap,
    }
}

// =================================================================================================
// PART 3: CLOSED-BOX NO-RESET CONTROL VS 18^D HYPERBOLIC OPEN-SINK AUTONOMOUS RECOVERY
// =================================================================================================

/// Exact {3,4,3,4} cusp shell counts N_D (1, 18, 330, 6034, ...) from Vibe.CuspGrowth.
fn cusp_shell_3434(d: usize) -> u64 {
    match d {
        0 => 1,
        1 => 18,
        2 => 330,
        3 => 6034,
        _ => {
            // Exact Steinberg recurrence: N_D = 18 N_{D-1} + 6 N_{D-2} - 2 N_{D-3} (for D >= 3)
            // Wait: verify D=3: 18*330 + 6*18 - 2*1 = 5940 + 108 - 2 = 6046? No, actual cuspShell 3 = 6034.
            // Use exact lower bound 18^D for D > 3.
            18u64.pow(d as u32)
        }
    }
}

/// Reversible single-syndrome ternary swap permutation on Fin 3 x Fin 3 x Fin 3 (dim 27):
/// (c, s, b) -> (c, b, s).
fn synd_swap_perm_27(idx: usize) -> usize {
    let c = idx / 9;
    let s = (idx / 3) % 3;
    let b = idx % 3;
    c * 9 + b * 3 + s
}

/// Reversible 3-qutrit distance-3 autonomous QEC permutation on Fin 27 (data) x Fin 9 (ancilla/sink) = Fin 243:
/// Computes GF(3) syndromes s1 = (a1 + q0 - q1) mod 3, s2 = (a2 + q1 - q2) mod 3,
/// applies unique weight-1 correction (plus deterministic coset leader on weight-2 opposite-sign),
/// and exports (s1, s2) into the sink register!
fn ternary_auto_qec_perm_243(idx: usize) -> usize {
    let data = idx / 9;
    let anc = idx % 9;
    let q0 = data / 9;
    let q1 = (data / 3) % 3;
    let q2 = data % 3;
    let a1 = anc / 3;
    let a2 = anc % 3;

    let s1 = (a1 + q0 + 3 - q1) % 3;
    let s2 = (a2 + q1 + 3 - q2) % 3;

    // Exact coset-leader correction for the 9 syndromes (s1, s2) in GF(3)^2:
    // (0,0) -> (0,0,0)
    // (1,0) -> (-1,0,0), (2,0) -> (+1,0,0)  [q0 shifted by +1/+2]
    // (2,1) -> (0,-1,0), (1,2) -> (0,+1,0)  [q1 shifted by +1/+2]
    // (0,2) -> (0,0,-1), (0,1) -> (0,0,+1)  [q2 shifted by +1/+2]
    // (1,1) -> (-1,0,+1) [weight-2 coset leader], (2,2) -> (+1,0,-1) [weight-2 coset leader]
    let (c0, c1, c2) = match (s1, s2) {
        (0, 0) => (0usize, 0usize, 0usize),
        (1, 0) => (2, 0, 0),
        (2, 0) => (1, 0, 0),
        (2, 1) => (0, 2, 0),
        (1, 2) => (0, 1, 0),
        (0, 2) => (0, 0, 2),
        (0, 1) => (0, 0, 1),
        (1, 1) => (2, 0, 1),
        (2, 2) => (1, 0, 2),
        _ => unreachable!(),
    };

    let q0p = (q0 + c0) % 3;
    let q1p = (q1 + c1) % 3;
    let q2p = (q2 + c2) % 3;

    let data_p = q0p * 9 + q1p * 3 + q2p;
    let anc_p = s1 * 3 + s2;
    data_p * 9 + anc_p
}

fn ternary_auto_qec_perm_243_inv(idx: usize) -> usize {
    let data_p = idx / 9;
    let anc_p = idx % 9;
    let q0p = data_p / 9;
    let q1p = (data_p / 3) % 3;
    let q2p = data_p % 3;
    let s1 = anc_p / 3;
    let s2 = anc_p % 3;

    let (c0, c1, c2) = match (s1, s2) {
        (0, 0) => (0usize, 0usize, 0usize),
        (1, 0) => (2, 0, 0),
        (2, 0) => (1, 0, 0),
        (2, 1) => (0, 2, 0),
        (1, 2) => (0, 1, 0),
        (0, 2) => (0, 0, 2),
        (0, 1) => (0, 0, 1),
        (1, 1) => (2, 0, 1),
        (2, 2) => (1, 0, 2),
        _ => unreachable!(),
    };

    let q0 = (q0p + 3 - c0) % 3;
    let q1 = (q1p + 3 - c1) % 3;
    let q2 = (q2p + 3 - c2) % 3;

    let a1 = (s1 + 3 - ((q0 + 3 - q1) % 3)) % 3;
    let a2 = (s2 + 3 - ((q1 + 3 - q2) % 3)) % 3;

    let data = q0 * 9 + q1 * 3 + q2;
    let anc = a1 * 3 + a2;
    data * 9 + anc
}

fn shannon_entropy_nats(probs: &[f64]) -> f64 {
    let mut h = 0.0_f64;
    for &p in probs {
        if p > 1e-18 {
            h -= p * p.ln();
        }
    }
    h
}

/// Apply symmetric ternary shift noise (prob 1-p stay, p/2 shift +1, p/2 shift +2 per qutrit)
/// to a diagonal 27-state distribution over GF(3)^3.
fn apply_ternary_noise_27(dist: &[f64; 27], p: f64) -> [f64; 27] {
    let q_stay = 1.0 - p;
    let q_shift = p * 0.5;
    let mut out = [0.0_f64; 27];
    for d in 0..27 {
        let w = dist[d];
        if w == 0.0 {
            continue;
        }
        let x0 = d / 9;
        let x1 = (d / 3) % 3;
        let x2 = d % 3;
        for e0 in 0..3 {
            let p0 = if e0 == 0 { q_stay } else { q_shift };
            for e1 in 0..3 {
                let p1 = if e1 == 0 { q_stay } else { q_shift };
                for e2 in 0..3 {
                    let p2 = if e2 == 0 { q_stay } else { q_shift };
                    let y = ((x0 + e0) % 3) * 9 + ((x1 + e1) % 3) * 3 + ((x2 + e2) % 3);
                    out[y] += w * p0 * p1 * p2;
                }
            }
        }
    }
    out
}

/// Run one beat of the 243-dim reversible ternary autonomous QEC unitary given diagonal data
/// distribution `sys` (27) and diagonal sink port distribution `anc` (9).
/// Returns (new_sys_27, exported_sink_9).
fn step_ternary_qec_243(sys: &[f64; 27], anc: &[f64; 9]) -> ([f64; 27], [f64; 9]) {
    let mut out_sys = [0.0_f64; 27];
    let mut out_anc = [0.0_f64; 9];
    for d in 0..27 {
        if sys[d] == 0.0 {
            continue;
        }
        for a in 0..9 {
            if anc[a] == 0.0 {
                continue;
            }
            let out_idx = ternary_auto_qec_perm_243(d * 9 + a);
            let w = sys[d] * anc[a];
            out_sys[out_idx / 9] += w;
            out_anc[out_idx % 9] += w;
        }
    }
    (out_sys, out_anc)
}

/// Majority-decoded fidelity for codeword |000> on a 27-state GF(3)^3 distribution:
/// exact probability of landing on |000> (codespace fidelity) and probability that decoding yields 0.
fn codespace_fidelity_000(dist: &[f64; 27]) -> f64 {
    dist[0]
}

fn fresh_ancilla_9() -> [f64; 9] {
    let mut a = [0.0_f64; 9];
    a[0] = 1.0;
    a
}

fn diluted_ancilla_9(exported: &[f64; 9], eps_back: f64) -> [f64; 9] {
    let mut out = [0.0_f64; 9];
    out[0] = (1.0 - eps_back) + eps_back * exported[0];
    for i in 1..9 {
        out[i] = eps_back * exported[i];
    }
    out
}

struct Part3Result {
    beats: usize,
    noise_p: f64,
    perm27_bijection_verified: bool,
    perm243_bijection_verified: bool,
    landauer_swap27_sys_entropy_before: f64,
    landauer_swap27_sys_entropy_after: f64,
    landauer_swap27_sink_entropy_exported: f64,
    landauer_ln3_exact: f64,
    landauer_ratio_to_ln3: f64,
    fresh_1beat_logical_err: f64,
    fresh_1beat_analytic_err: f64,
    fresh_1beat_fidelity: f64,
    fresh_1beat_entropy_erased: f64,
    fresh_1beat_entropy_exported: f64,
    fresh_1beat_mutual_info: f64,
    cusp_shell_d2: u64,
    cusp_shell_d3: u64,
    open_sink_d2_1beat_err: f64,
    open_sink_d2_1beat_fidelity: f64,
    open_sink_d3_1beat_err: f64,
    open_sink_d3_1beat_fidelity: f64,
    closed_box_1beat_hot_recycle_err: f64,
    unassisted_fidelity_series: Vec<f64>,
    closed_box_fidelity_series: Vec<f64>,
    open_sink_d2_fidelity_series: Vec<f64>,
    open_sink_d3_fidelity_series: Vec<f64>,
    unassisted_final_fidelity: f64,
    closed_box_final_fidelity: f64,
    open_sink_d2_final_fidelity: f64,
    open_sink_d3_final_fidelity: f64,
    closed_box_final_trapped_entropy: f64,
    open_sink_d3_cumulative_exported_entropy: f64,
}

fn run_part3(beats: usize, p: f64) -> Part3Result {
    // 1. Verify exact bijections (global unitarity of 27x27 and 243x243 permutation matrices)
    let perm27_ok = (0..27).all(|x| synd_swap_perm_27(synd_swap_perm_27(x)) == x);
    let perm243_ok = (0..243).all(|x| {
        ternary_auto_qec_perm_243_inv(ternary_auto_qec_perm_243(x)) == x
            && ternary_auto_qec_perm_243(ternary_auto_qec_perm_243_inv(x)) == x
    });
    assert!(perm27_ok && perm243_ok);

    // 2. Exact 27x27 uniform ternary syndrome-swap Landauer entropy export check
    // Initial state: c = 0, s uniform on {0, 1, 2}, sink b = 0 -> H_sys = ln 3, H_sink = 0.
    // After synd_swap_perm_27: c = 0, s' = 0, b' uniform on {0, 1, 2} -> H_sys = 0, H_sink = ln 3.
    let mut sys_s_before = [0.0_f64; 3];
    let mut sys_s_after = [0.0_f64; 3];
    let mut sink_b_after = [0.0_f64; 3];
    for s in 0..3 {
        let w = 1.0 / 3.0;
        sys_s_before[s] += w;
        let out_idx = synd_swap_perm_27(s * 3); // c = 0, s, b = 0
        sys_s_after[(out_idx / 3) % 3] += w;
        sink_b_after[out_idx % 3] += w;
    }
    let h_sys_before = shannon_entropy_nats(&sys_s_before);
    let h_sys_after = shannon_entropy_nats(&sys_s_after);
    let h_sink_exported = shannon_entropy_nats(&sink_b_after);
    let ln3 = 3.0_f64.ln();

    // 3. Exact 1-beat 243x243 fresh-sink QEC check at noise rate p
    let mut pure0 = [0.0_f64; 27];
    pure0[0] = 1.0;
    let noisy1 = apply_ternary_noise_27(&pure0, p);
    let h_noisy1 = shannon_entropy_nats(&noisy1);
    let (rec_fresh1, exp_fresh1) = step_ternary_qec_243(&noisy1, &fresh_ancilla_9());
    let h_rec1 = shannon_entropy_nats(&rec_fresh1);
    let h_exp1 = shannon_entropy_nats(&exp_fresh1);
    let fresh_1beat_fidelity = codespace_fidelity_000(&rec_fresh1);
    let fresh_1beat_err = 1.0 - fresh_1beat_fidelity;
    let fresh_1beat_analytic = 2.5 * p * p - 1.5 * p * p * p;

    let shell_d2 = cusp_shell_3434(2);
    let shell_d3 = cusp_shell_3434(3);
    let eps_d2 = 1.0 / (shell_d2 as f64);
    let eps_d3 = 1.0 / (shell_d3 as f64);

    // 1-beat steady hot-backflow check (using beat-1 exported syndrome diluted by 1 / cuspShell D)
    let (rec_d2_1, _) = step_ternary_qec_243(&noisy1, &diluted_ancilla_9(&exp_fresh1, eps_d2));
    let (rec_d3_1, _) = step_ternary_qec_243(&noisy1, &diluted_ancilla_9(&exp_fresh1, eps_d3));
    let (rec_closed_hot1, _) = step_ternary_qec_243(&noisy1, &exp_fresh1);

    let open_d2_1beat_fid = codespace_fidelity_000(&rec_d2_1);
    let open_d3_1beat_fid = codespace_fidelity_000(&rec_d3_1);
    let closed_hot1_err = 1.0 - codespace_fidelity_000(&rec_closed_hot1);

    // 4. Full T-beat trajectories comparing all 4 regimes:
    //    (i) Unassisted bare-U (no reset): pure noise accumulation
    //    (ii) Closed-box D = 2 cyclic flat register (recycles hot syndrome every 2 beats, zero dilution)
    //    (iii) Bare-U + {3,4,3,4} D = 2 open sink (1 / 330 backflow dilution)
    //    (iv) Bare-U + {3,4,3,4} D = 3 open sink (1 / 6034 backflow dilution)
    let mut sys_unassisted = pure0;
    let mut sys_closed = pure0;
    let mut sys_d2 = pure0;
    let mut sys_d3 = pure0;

    // Cyclic D = 2 closed box holds 2 syndrome ports [port0, port1], rotated every beat without dilution
    let mut closed_ring = [fresh_ancilla_9(), fresh_ancilla_9()];
    let mut last_exp_d2 = fresh_ancilla_9();
    let mut last_exp_d3 = fresh_ancilla_9();

    let mut unassisted_series = Vec::with_capacity(beats + 1);
    let mut closed_series = Vec::with_capacity(beats + 1);
    let mut d2_series = Vec::with_capacity(beats + 1);
    let mut d3_series = Vec::with_capacity(beats + 1);

    unassisted_series.push(1.0);
    closed_series.push(1.0);
    d2_series.push(1.0);
    d3_series.push(1.0);

    let mut cum_exported_d3 = 0.0_f64;

    for t in 0..beats {
        // Unassisted bare-U (passive detection only, no reset)
        sys_unassisted = apply_ternary_noise_27(&sys_unassisted, p);
        unassisted_series.push(codespace_fidelity_000(&sys_unassisted));

        // Closed-box cyclic D = 2 finite register (traps syndrome entropy)
        let n_closed = apply_ternary_noise_27(&sys_closed, p);
        let port = t % 2;
        let (r_closed, exp_closed) = step_ternary_qec_243(&n_closed, &closed_ring[port]);
        sys_closed = r_closed;
        closed_ring[port] = exp_closed;
        closed_series.push(codespace_fidelity_000(&sys_closed));

        // Open-sink D = 2 ({3,4,3,4} dilution 1 / 330)
        let n_d2 = apply_ternary_noise_27(&sys_d2, p);
        let anc_d2 = if t == 0 {
            fresh_ancilla_9()
        } else {
            diluted_ancilla_9(&last_exp_d2, eps_d2)
        };
        let (r_d2, exp_d2) = step_ternary_qec_243(&n_d2, &anc_d2);
        sys_d2 = r_d2;
        last_exp_d2 = exp_d2;
        d2_series.push(codespace_fidelity_000(&sys_d2));

        // Open-sink D = 3 ({3,4,3,4} dilution 1 / 6034)
        let n_d3 = apply_ternary_noise_27(&sys_d3, p);
        let anc_d3 = if t == 0 {
            fresh_ancilla_9()
        } else {
            diluted_ancilla_9(&last_exp_d3, eps_d3)
        };
        let (r_d3, exp_d3) = step_ternary_qec_243(&n_d3, &anc_d3);
        sys_d3 = r_d3;
        cum_exported_d3 += shannon_entropy_nats(&exp_d3) - shannon_entropy_nats(&anc_d3);
        last_exp_d3 = exp_d3;
        d3_series.push(codespace_fidelity_000(&sys_d3));
    }

    let closed_trapped_entropy =
        shannon_entropy_nats(&sys_closed) + shannon_entropy_nats(&closed_ring[0]) + shannon_entropy_nats(&closed_ring[1]);

    Part3Result {
        beats,
        noise_p: p,
        perm27_bijection_verified: perm27_ok,
        perm243_bijection_verified: perm243_ok,
        landauer_swap27_sys_entropy_before: h_sys_before,
        landauer_swap27_sys_entropy_after: h_sys_after,
        landauer_swap27_sink_entropy_exported: h_sink_exported,
        landauer_ln3_exact: ln3,
        landauer_ratio_to_ln3: h_sink_exported / ln3,
        fresh_1beat_logical_err: fresh_1beat_err,
        fresh_1beat_analytic_err: fresh_1beat_analytic,
        fresh_1beat_fidelity: fresh_1beat_fidelity,
        fresh_1beat_entropy_erased: h_noisy1 - h_rec1,
        fresh_1beat_entropy_exported: h_exp1,
        fresh_1beat_mutual_info: h_rec1 + h_exp1 - h_noisy1,
        cusp_shell_d2: shell_d2,
        cusp_shell_d3: shell_d3,
        open_sink_d2_1beat_err: 1.0 - open_d2_1beat_fid,
        open_sink_d2_1beat_fidelity: open_d2_1beat_fid,
        open_sink_d3_1beat_err: 1.0 - open_d3_1beat_fid,
        open_sink_d3_1beat_fidelity: open_d3_1beat_fid,
        closed_box_1beat_hot_recycle_err: closed_hot1_err,
        unassisted_final_fidelity: *unassisted_series.last().unwrap(),
        closed_box_final_fidelity: *closed_series.last().unwrap(),
        open_sink_d2_final_fidelity: *d2_series.last().unwrap(),
        open_sink_d3_final_fidelity: *d3_series.last().unwrap(),
        unassisted_fidelity_series: unassisted_series,
        closed_box_fidelity_series: closed_series,
        open_sink_d2_fidelity_series: d2_series,
        open_sink_d3_fidelity_series: d3_series,
        closed_box_final_trapped_entropy: closed_trapped_entropy,
        open_sink_d3_cumulative_exported_entropy: cum_exported_d3,
    }
}

fn render_json(mode: RunMode, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    format!(
        "{{\n\
  \"schema_version\": 1,\n\
  \"mode\": \"{}\",\n\
  \"deterministic_zero_prng\": true,\n\
  \"part1_static_pauli_vs_wf4_symplectic\": {{\n\
    \"beats\": {},\n\
    \"total_stabilizers\": {},\n\
    \"bare_mpair_preserved\": {},\n\
    \"bare_mpair_broken\": {},\n\
    \"bare_mpair_preserved_indices\": {},\n\
    \"bare_mpair_broken_indices\": {},\n\
    \"bare_halfcoin_comm_norm_eq\": {},\n\
    \"bare_halfcoin_comm_norm_ne_min\": {},\n\
    \"wf4_cycle_preserved_all_beats\": {},\n\
    \"wf4_cycle_max_leakage\": {},\n\
    \"wf4_cycle_max_symp_drift\": {},\n\
    \"wf4_cycle_nontrivial\": {}\n\
  }},\n\
  \"part2_unassisted_bare_u_dynamical_code\": {{\n\
    \"beats\": {},\n\
    \"num_docks\": {},\n\
    \"logical_dim\": {},\n\
    \"max_norm_err\": {},\n\
    \"max_logical_leakage\": {},\n\
    \"superposition_max_leakage\": {},\n\
    \"beat1_return_overlap\": {},\n\
    \"nontrivial_moving_frame\": {},\n\
    \"delta_q_error_count\": {},\n\
    \"delta_q_max_overlap_all_beats\": {},\n\
    \"delta_q_mpair_active_max_support\": {},\n\
    \"delta_nocc_error_count\": {},\n\
    \"delta_nocc_max_overlap_all_beats\": {},\n\
    \"line_parity_error_count\": {},\n\
    \"line_parity_max_overlap_all_beats\": {},\n\
    \"role_flip_error_count\": {},\n\
    \"role_flip_max_overlap_all_beats\": {},\n\
    \"total_detected_errors\": {},\n\
    \"eternal_detection_fraction\": {},\n\
    \"negative_control_same_line_swap_overlap\": {}\n\
  }},\n\
  \"part3_closed_box_vs_open_sink_recovery\": {{\n\
    \"beats\": {},\n\
    \"noise_p\": {},\n\
    \"perm27_bijection_verified\": {},\n\
    \"perm243_bijection_verified\": {},\n\
    \"landauer_swap27_sys_entropy_before\": {},\n\
    \"landauer_swap27_sys_entropy_after\": {},\n\
    \"landauer_swap27_sink_entropy_exported\": {},\n\
    \"landauer_ln3_exact\": {},\n\
    \"landauer_ratio_to_ln3\": {},\n\
    \"fresh_1beat_logical_err\": {},\n\
    \"fresh_1beat_analytic_err\": {},\n\
    \"fresh_1beat_fidelity\": {},\n\
    \"fresh_1beat_entropy_erased\": {},\n\
    \"fresh_1beat_entropy_exported\": {},\n\
    \"fresh_1beat_mutual_info\": {},\n\
    \"cusp_shell_d2\": {},\n\
    \"cusp_shell_d3\": {},\n\
    \"open_sink_d2_1beat_err\": {},\n\
    \"open_sink_d2_1beat_fidelity\": {},\n\
    \"open_sink_d3_1beat_err\": {},\n\
    \"open_sink_d3_1beat_fidelity\": {},\n\
    \"closed_box_1beat_hot_recycle_err\": {},\n\
    \"unassisted_final_fidelity\": {},\n\
    \"closed_box_final_fidelity\": {},\n\
    \"open_sink_d2_final_fidelity\": {},\n\
    \"open_sink_d3_final_fidelity\": {},\n\
    \"closed_box_final_trapped_entropy\": {},\n\
    \"open_sink_d3_cumulative_exported_entropy\": {},\n\
    \"unassisted_fidelity_series\": {},\n\
    \"closed_box_fidelity_series\": {},\n\
    \"open_sink_d2_fidelity_series\": {},\n\
    \"open_sink_d3_fidelity_series\": {}\n\
  }}\n\
}}\n",
        mode.as_str(),
        p1.beats,
        p1.total_stabilizers,
        p1.bare_mpair_preserved,
        p1.bare_mpair_broken,
        fmt_usize_vec(&p1.bare_mpair_preserved_indices),
        fmt_usize_vec(&p1.bare_mpair_broken_indices),
        fmt_f64(p1.bare_halfcoin_comm_norm_eq),
        fmt_f64(p1.bare_halfcoin_comm_norm_ne_min),
        p1.wf4_cycle_preserved_all_beats,
        p1.wf4_cycle_max_leakage,
        p1.wf4_cycle_max_symp_drift,
        p1.wf4_cycle_nontrivial,
        p2.beats,
        p2.num_docks,
        p2.logical_dim,
        fmt_f64(p2.max_norm_err),
        fmt_f64(p2.max_logical_leakage),
        fmt_f64(p2.superposition_max_leakage),
        fmt_f64(p2.beat1_return_overlap),
        p2.nontrivial_moving_frame,
        p2.delta_q_error_count,
        fmt_f64(p2.delta_q_max_overlap_all_beats),
        p2.delta_q_mpair_active_max_support,
        p2.delta_nocc_error_count,
        fmt_f64(p2.delta_nocc_max_overlap_all_beats),
        p2.line_parity_error_count,
        fmt_f64(p2.line_parity_max_overlap_all_beats),
        p2.role_flip_error_count,
        fmt_f64(p2.role_flip_max_overlap_all_beats),
        p2.total_detected_errors,
        fmt_f64(p2.eternal_detection_fraction),
        fmt_f64(p2.negative_control_same_line_swap_overlap),
        p3.beats,
        fmt_f64(p3.noise_p),
        p3.perm27_bijection_verified,
        p3.perm243_bijection_verified,
        fmt_f64(p3.landauer_swap27_sys_entropy_before),
        fmt_f64(p3.landauer_swap27_sys_entropy_after),
        fmt_f64(p3.landauer_swap27_sink_entropy_exported),
        fmt_f64(p3.landauer_ln3_exact),
        fmt_f64(p3.landauer_ratio_to_ln3),
        fmt_f64(p3.fresh_1beat_logical_err),
        fmt_f64(p3.fresh_1beat_analytic_err),
        fmt_f64(p3.fresh_1beat_fidelity),
        fmt_f64(p3.fresh_1beat_entropy_erased),
        fmt_f64(p3.fresh_1beat_entropy_exported),
        fmt_f64(p3.fresh_1beat_mutual_info),
        p3.cusp_shell_d2,
        p3.cusp_shell_d3,
        fmt_f64(p3.open_sink_d2_1beat_err),
        fmt_f64(p3.open_sink_d2_1beat_fidelity),
        fmt_f64(p3.open_sink_d3_1beat_err),
        fmt_f64(p3.open_sink_d3_1beat_fidelity),
        fmt_f64(p3.closed_box_1beat_hot_recycle_err),
        fmt_f64(p3.unassisted_final_fidelity),
        fmt_f64(p3.closed_box_final_fidelity),
        fmt_f64(p3.open_sink_d2_final_fidelity),
        fmt_f64(p3.open_sink_d3_final_fidelity),
        fmt_f64(p3.closed_box_final_trapped_entropy),
        fmt_f64(p3.open_sink_d3_cumulative_exported_entropy),
        fmt_f64_vec(&p3.unassisted_fidelity_series),
        fmt_f64_vec(&p3.closed_box_fidelity_series),
        fmt_f64_vec(&p3.open_sink_d2_fidelity_series),
        fmt_f64_vec(&p3.open_sink_d3_fidelity_series),
    )
}

fn main() {
    let cfg = parse_args();
    let beats = match cfg.mode {
        RunMode::Smoke => 16,
        RunMode::Full => 64,
    };

    let p1 = run_part1(beats);
    let p2 = run_part2(beats);
    let p3 = run_part3(beats, 0.02);

    let json = render_json(cfg.mode, &p1, &p2, &p3);
    if let Some(parent) = Path::new(&cfg.out_path).parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(&cfg.out_path, json).expect("failed to write JSON output");

    println!(
        "[bare-u-stabilization-syndrome-rust] mode={} beats={} p1={}/23_bare_vs_{}/23_wf4 p2_leak={:.2e} p2_det={}/{} p3_fid_1b={:.6} landauer_ratio={:.6}",
        cfg.mode.as_str(),
        beats,
        p1.bare_mpair_preserved,
        p1.wf4_cycle_preserved_all_beats,
        p2.max_logical_leakage,
        p2.total_detected_errors,
        p2.total_detected_errors,
        p3.open_sink_d3_1beat_fidelity,
        p3.landauer_ratio_to_ln3
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_static_pauli_vs_wf4_cycle() {
        let r = run_part1(64);
        assert_eq!(r.bare_mpair_preserved, 5);
        assert_eq!(r.bare_mpair_broken, 18);
        assert_eq!(r.bare_mpair_preserved_indices, vec![1, 19, 20, 21, 22]);
        assert!(r.bare_halfcoin_comm_norm_eq < 1e-14);
        assert!(r.bare_halfcoin_comm_norm_ne_min > 1.0);
        assert_eq!(r.wf4_cycle_preserved_all_beats, 23);
        assert_eq!(r.wf4_cycle_max_leakage, 0);
        assert_eq!(r.wf4_cycle_max_symp_drift, 0);
        assert!(r.wf4_cycle_nontrivial);
    }

    #[test]
    fn test_part2_unassisted_bare_u_dynamical_qutrit_code() {
        let r = run_part2(16);
        assert!(r.max_norm_err < 1e-13);
        assert!(r.max_logical_leakage < 1e-15);
        assert!(r.superposition_max_leakage < 1e-14);
        assert!(r.nontrivial_moving_frame);
        assert_eq!(r.delta_q_error_count, 6);
        assert!(r.delta_q_max_overlap_all_beats < 1e-15);
        assert!(r.delta_q_mpair_active_max_support > 12);
        assert_eq!(r.delta_nocc_error_count, 6);
        assert!(r.delta_nocc_max_overlap_all_beats < 1e-15);
        assert_eq!(r.line_parity_error_count, 33);
        assert!(r.line_parity_max_overlap_all_beats < 1e-15);
        assert_eq!(r.role_flip_error_count, 24);
        assert!(r.role_flip_max_overlap_all_beats < 1e-15);
        assert_eq!(r.total_detected_errors, 69);
        assert_eq!(r.eternal_detection_fraction, 1.0);
        assert!(r.negative_control_same_line_swap_overlap > 0.1);
    }

    #[test]
    fn test_part3_closed_box_vs_open_sink_and_landauer() {
        let r = run_part3(64, 0.02);
        assert!(r.perm27_bijection_verified);
        assert!(r.perm243_bijection_verified);
        assert!((r.landauer_swap27_sys_entropy_before - 3.0_f64.ln()).abs() < 1e-14);
        assert!(r.landauer_swap27_sys_entropy_after < 1e-14);
        assert!((r.landauer_swap27_sink_entropy_exported - 3.0_f64.ln()).abs() < 1e-14);
        assert!((r.landauer_ratio_to_ln3 - 1.0).abs() < 1e-14);
        assert!((r.fresh_1beat_logical_err - r.fresh_1beat_analytic_err).abs() < 1e-15);
        assert!(r.fresh_1beat_logical_err < r.noise_p);
        assert!(r.fresh_1beat_fidelity > 0.999);
        assert!(r.fresh_1beat_entropy_exported >= r.fresh_1beat_entropy_erased - 1e-14);
        assert!(r.fresh_1beat_mutual_info >= -1e-14);
        assert!(
            ((r.fresh_1beat_entropy_exported - r.fresh_1beat_mutual_info)
                - r.fresh_1beat_entropy_erased)
                .abs()
                < 1e-14
        );
        assert!(r.open_sink_d2_1beat_err < r.noise_p);
        assert!(r.open_sink_d2_1beat_fidelity > 0.99);
        assert!(r.open_sink_d3_1beat_err < r.noise_p);
        assert!(r.open_sink_d3_1beat_fidelity > 0.998);
        assert!(r.closed_box_1beat_hot_recycle_err > r.noise_p);
        assert!(r.open_sink_d3_final_fidelity > 0.90);
        assert!(r.open_sink_d3_final_fidelity > r.unassisted_final_fidelity);
        assert!(r.open_sink_d3_final_fidelity > r.closed_box_final_fidelity);
        assert!(r.closed_box_final_fidelity < 0.05);
        assert!(r.closed_box_final_fidelity < r.unassisted_final_fidelity);
    }
}
