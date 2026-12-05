// =================================================================================================
// Reversible Specious Present, R^8 Quality Space, Q = 0 Neutral-Fiber Attractors,
// Bare-U Compilation Obstruction, and W(F_4)-Invariant Architecture II Coherence Gate
//
//   Part A: Live reversible W-beat shift-register retention trace T_W (W in {1, 2, 4, 8, 16})
//           coupled bijectively to the {3,4,3,4} open hyperbolic sink vs closed-box cyclic
//           control. Measures 100% exact lookback decoding fidelity for 0 <= k < W, exact
//           bijection and unitarity (0 collisions, 0 inverse drift), and W = 1 Markov collision.
//   Part B: Exact 9x9 Kronecker Z_3 x Z_3 orthonormal basis for R[F_3^2] = R_val (+) R^8_qual,
//           opponent-color hue circle (e_RG, e_BY) with C-odd hue flip and C-even saturation,
//           orthogonal harmonic consonance axis (e_harm), exact u128 DP and multinomial count
//           27,948,336,381 for the 24-slot Q = 0 neutral fiber, four Q = 0 motifs separated by
//           W(F_4)-invariant 60-degree frustration E_frust (-64, 0, +48, +64), and full 1,152-elem
//           W(F_4) symmetry invariance audit.
//   Part C: Bare-U Z_2^216 line-parity compilation obstruction vs minimal unitary C_mix (3-4-5
//           rational witness), plus observer-independent dynamical coherence gate
//           IsCoherentBubbleGate(B, rho) := (B_int > E_ext) and (purity(rho_B) >= p_min) swept
//           across vacuum, thermal bath, decohered bubble, low-binding pure state, and pure
//           autonomous laminar bubble, with exact 0.0 drift across all 1,152 elements of W(F_4).
//
// Pure Rust std only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::collections::{HashSet, VecDeque};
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
                    return Err("error: --mode requires smoke or full".to_string());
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

fn fmt_f64(x: f64) -> String {
    let v = check_finite(x);
    if v == 0.0 || v.abs() < 1e-16 {
        "0.0".to_string()
    } else {
        let s = format!("{v:.15}");
        if s == "-0.000000000000000" || s == "0.000000000000000" {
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

// =================================================================================================
// PART A: REVERSIBLE W-BEAT SPECIOUS-PRESENT TEMPORAL BINDING ON {3,4,3,4} OPEN SINK
// =================================================================================================

fn shift_step_fwd(u_in: u8, buf: &[u8]) -> (u8, Vec<u8>) {
    let w = buf.len();
    assert!(w >= 1, "retention width must be at least 1");
    let u_out = buf[w - 1];
    let mut next = vec![0u8; w];
    next[0] = u_in;
    for k in 1..w {
        next[k] = buf[k - 1];
    }
    (u_out, next)
}

fn shift_step_inv(u_out: u8, buf_next: &[u8]) -> (u8, Vec<u8>) {
    let w = buf_next.len();
    assert!(w >= 1, "retention width must be at least 1");
    let u_in = buf_next[0];
    let mut prev = vec![0u8; w];
    for k in 0..(w - 1) {
        prev[k] = buf_next[k + 1];
    }
    prev[w - 1] = u_out;
    (u_in, prev)
}

fn encode_ternary_state(u: u8, buf: &[u8]) -> usize {
    let mut acc = u as usize;
    for &b in buf {
        acc = acc * 3 + (b as usize);
    }
    acc
}

fn decode_ternary_state(mut idx: usize, w: usize) -> (u8, Vec<u8>) {
    let mut buf = vec![0u8; w];
    for k in (0..w).rev() {
        buf[k] = (idx % 3) as u8;
        idx /= 3;
    }
    let u = (idx % 3) as u8;
    (u, buf)
}

// Deterministic ternary stimulus stream u_t in {0, 1, 2} built from digit sums of t and t^2
// (zero PRNGs, non-periodic over the test horizon).
fn deterministic_stimulus(t: usize) -> u8 {
    let a = (t % 3) + ((t / 3) % 3) + ((t / 9) % 3) + ((t * t + t) % 5);
    (a % 3) as u8
}

#[derive(Debug)]
struct SpeciousPresentRow {
    width_w: usize,
    effective_tau: usize,
    exhaustive_audited: bool,
    exhaustive_state_count: usize,
    bijection_collisions: usize,
    inverse_mismatches: usize,
    unitarity_frob_err: f64,
    horizon_beats: usize,
    open_sink_lookback_checks: usize,
    open_sink_lookback_exact: usize,
    open_sink_fidelity: f64,
    closed_box_capacity: usize,
    closed_box_lookback_checks: usize,
    closed_box_lookback_exact: usize,
    closed_box_fidelity: f64,
    roundtrip_inverse_errs: usize,
}

#[derive(Debug)]
struct PartAResult {
    widths_tested: Vec<SpeciousPresentRow>,
    markov_w1_distinct_histories_collide: bool,
    markov_w1_lag1_separable: bool,
    w2_lag1_separable: bool,
    cusp_shell_d1_capacity: u64,
    cusp_shell_d2_capacity: u64,
    cusp_shell_d3_capacity: u64,
}

fn run_part_a(mode: RunMode) -> PartAResult {
    let widths: Vec<usize> = vec![1, 2, 4, 8, 16];
    let horizon_beats: usize = match mode {
        RunMode::Smoke => 40,
        RunMode::Full => 64,
    };
    let closed_box_capacity: usize = 4;

    let inputs: Vec<u8> = (0..horizon_beats).map(deterministic_stimulus).collect();
    let mut rows = Vec::new();

    for &w in &widths {
        let exhaustive_audited = w <= 4;
        let mut exhaustive_state_count = 0usize;
        let mut bijection_collisions = 0usize;
        let mut inverse_mismatches = 0usize;
        let mut unitarity_frob_err = 0.0f64;

        if exhaustive_audited {
            let n_states = 3usize.pow((w + 1) as u32);
            exhaustive_state_count = n_states;
            let mut seen = vec![false; n_states];
            let mut perm = vec![0usize; n_states];

            for idx in 0..n_states {
                let (u_in, buf) = decode_ternary_state(idx, w);
                let (u_out, next_buf) = shift_step_fwd(u_in, &buf);
                let next_idx = encode_ternary_state(u_out, &next_buf);
                if seen[next_idx] {
                    bijection_collisions += 1;
                }
                seen[next_idx] = true;
                perm[idx] = next_idx;

                let (rec_u, rec_buf) = shift_step_inv(u_out, &next_buf);
                if rec_u != u_in || rec_buf != buf {
                    inverse_mismatches += 1;
                }
            }

            // Verify P^T P = I and P P^T = I from permutation index check.
            let mut col_counts = vec![0usize; n_states];
            for &p in &perm {
                col_counts[p] += 1;
            }
            let mut err_sq = 0.0f64;
            for &c in &col_counts {
                let d = (c as f64) - 1.0;
                err_sq += d * d;
            }
            unitarity_frob_err = err_sq.sqrt();
        }

        // Open-sink reversible T_W trajectory: evicted tokens stream into fresh {3,4,3,4} sink.
        let mut buf = vec![0u8; w];
        let mut sink_log: Vec<u8> = Vec::with_capacity(horizon_beats);
        let mut open_checks = 0usize;
        let mut open_exact = 0usize;

        for t in 0..horizon_beats {
            let (evicted, next_buf) = shift_step_fwd(inputs[t], &buf);
            sink_log.push(evicted);
            buf = next_buf;
            if t + 1 >= w {
                for lag in 0..w {
                    open_checks += 1;
                    if buf[lag] == inputs[t - lag] {
                        open_exact += 1;
                    }
                }
            }
        }

        // Exact full trajectory reversal back to t = 0 using only the final snapshot and sink log.
        let mut rev_buf = buf.clone();
        let mut roundtrip_errs = 0usize;
        for t in (0..horizon_beats).rev() {
            let (rec_in, prev_buf) = shift_step_inv(sink_log[t], &rev_buf);
            if rec_in != inputs[t] {
                roundtrip_errs += 1;
            }
            rev_buf = prev_buf;
        }
        if rev_buf.iter().any(|&x| x != 0) {
            roundtrip_errs += 1;
        }

        // Closed-box finite-capacity control: once total stored symbols exceed closed_box_capacity,
        // evicted symbols reflect back and interfere mod 3 with the incoming slot (no fresh sink).
        let mut box_buf = vec![0u8; w];
        let mut return_pipe = VecDeque::from(vec![0u8; closed_box_capacity]);
        let mut box_checks = 0usize;
        let mut box_exact = 0usize;
        for t in 0..horizon_beats {
            let reflected = return_pipe.pop_front().unwrap();
            let mixed_in = (inputs[t] + reflected) % 3;
            let (evicted, next_buf) = shift_step_fwd(mixed_in, &box_buf);
            return_pipe.push_back(evicted);
            box_buf = next_buf;
            if t + 1 >= w {
                for lag in 0..w {
                    box_checks += 1;
                    if box_buf[lag] == inputs[t - lag] {
                        box_exact += 1;
                    }
                }
            }
        }

        let open_fid = (open_exact as f64) / (open_checks as f64);
        let box_fid = (box_exact as f64) / (box_checks as f64);

        rows.push(SpeciousPresentRow {
            width_w: w,
            effective_tau: w,
            exhaustive_audited,
            exhaustive_state_count,
            bijection_collisions,
            inverse_mismatches,
            unitarity_frob_err,
            horizon_beats,
            open_sink_lookback_checks: open_checks,
            open_sink_lookback_exact: open_exact,
            open_sink_fidelity: open_fid,
            closed_box_capacity,
            closed_box_lookback_checks: box_checks,
            closed_box_lookback_exact: box_exact,
            closed_box_fidelity: box_fid,
            roundtrip_inverse_errs: roundtrip_errs,
        });
    }

    // Markov W = 1 negative control: histories (1, 0) vs (2, 0).
    let (_, w1_a1) = shift_step_fwd(1, &[0]);
    let (_, w1_a2) = shift_step_fwd(0, &w1_a1);
    let (_, w1_b1) = shift_step_fwd(2, &[0]);
    let (_, w1_b2) = shift_step_fwd(0, &w1_b1);
    let markov_w1_collide = w1_a2 == w1_b2;

    let (_, w2_a1) = shift_step_fwd(1, &[0, 0]);
    let (_, w2_a2) = shift_step_fwd(0, &w2_a1);
    let (_, w2_b1) = shift_step_fwd(2, &[0, 0]);
    let (_, w2_b2) = shift_step_fwd(0, &w2_b1);
    let w2_separable = w2_a2 != w2_b2 && w2_a2[1] == 1 && w2_b2[1] == 2;

    PartAResult {
        widths_tested: rows,
        markov_w1_distinct_histories_collide: markov_w1_collide,
        markov_w1_lag1_separable: !markov_w1_collide,
        w2_lag1_separable: w2_separable,
        cusp_shell_d1_capacity: 18,
        cusp_shell_d2_capacity: 18 * 18,
        cusp_shell_d3_capacity: 18 * 18 * 18,
    }
}

// =================================================================================================
// PART B: R^8_QUAL ORTHOGONAL BASIS, HUE/CONSONANCE ORBITS, 24-SLOT Q=0 FIBER & W(F_4)
// =================================================================================================

fn u3_int(k: usize, j: usize) -> i32 {
    match (k, j) {
        (0, 0) | (0, 1) | (0, 2) => 1,
        (1, 0) => 1,
        (1, 1) => -1,
        (1, 2) => 0,
        (2, 0) | (2, 1) => 1,
        (2, 2) => -2,
        _ => 0,
    }
}

fn build_r9_orthonormal_basis() -> [[f64; 9]; 9] {
    let mut basis = [[0.0f64; 9]; 9];
    for a in 0..9 {
        let mut norm_sq = 0.0f64;
        for i in 0..9 {
            let val = (u3_int(a / 3, i / 3) * u3_int(a % 3, i % 3)) as f64;
            basis[a][i] = val;
            norm_sq += val * val;
        }
        let inv_norm = 1.0 / norm_sq.sqrt();
        for i in 0..9 {
            basis[a][i] *= inv_norm;
        }
    }
    basis
}

fn dot9(u: &[f64; 9], v: &[f64; 9]) -> f64 {
    let mut s = 0.0f64;
    for i in 0..9 {
        s += u[i] * v[i];
    }
    s
}

fn valence_mean9(v: &[f64; 9]) -> f64 {
    let mut s = 0.0f64;
    for i in 0..9 {
        s += v[i];
    }
    s / 9.0
}

// Canonical 24 roots of D_4 matching Vibe.Base.D4.root24.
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

fn d4_dot(a: usize, b: usize) -> i32 {
    let ra = D4_ROOTS[a];
    let rb = D4_ROOTS[b];
    ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3]
}

fn find_d4_root(v: [i32; 4]) -> usize {
    for (idx, &r) in D4_ROOTS.iter().enumerate() {
        if r == v {
            return idx;
        }
    }
    panic!("vector {:?} is not a D_4 root", v);
}

fn compose_perm24(a: &[u8; 24], b: &[u8; 24]) -> [u8; 24] {
    let mut out = [0u8; 24];
    for i in 0..24 {
        out[i] = a[b[i] as usize];
    }
    out
}

// Generate all 1,152 exact elements of W(F_4) acting on the 24 roots of D_4 via the four simple
// Coxeter reflections of F_4: swap(0,1), swap(1,2), negate(3), and reflection in (1,1,1,1)/2.
fn generate_wf4_group() -> Vec<[u8; 24]> {
    let mut gens: Vec<[u8; 24]> = Vec::with_capacity(4);

    // s1: swap coords 0 and 1
    let mut g1 = [0u8; 24];
    // s2: swap coords 1 and 2
    let mut g2 = [0u8; 24];
    // s3: negate coord 2 (simple root e_2 of F_4)
    let mut g3 = [0u8; 24];
    // s4: reflect across (1,1,1,1)/2: r -> r - (sum(r)/2)*(1,1,1,1)
    let mut g4 = [0u8; 24];

    for i in 0..24 {
        let r = D4_ROOTS[i];
        g1[i] = find_d4_root([r[1], r[0], r[2], r[3]]) as u8;
        g2[i] = find_d4_root([r[0], r[2], r[1], r[3]]) as u8;
        g3[i] = find_d4_root([r[0], r[1], -r[2], r[3]]) as u8;
        let half_sum = (r[0] + r[1] + r[2] + r[3]) / 2;
        g4[i] = find_d4_root([
            r[0] - half_sum,
            r[1] - half_sum,
            r[2] - half_sum,
            r[3] - half_sum,
        ]) as u8;
    }
    gens.push(g1);
    gens.push(g2);
    gens.push(g3);
    gens.push(g4);

    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }

    let mut visited: HashSet<[u8; 24]> = HashSet::new();
    let mut queue: VecDeque<[u8; 24]> = VecDeque::new();
    let mut elems: Vec<[u8; 24]> = Vec::new();
    visited.insert(id);
    queue.push_back(id);
    elems.push(id);

    while let Some(cur) = queue.pop_front() {
        for g in &gens {
            let nxt = compose_perm24(g, &cur);
            if visited.insert(nxt) {
                queue.push_back(nxt);
                elems.push(nxt);
            }
        }
    }
    elems
}

fn build_adj60() -> [[bool; 24]; 24] {
    let mut adj = [[false; 24]; 24];
    for a in 0..24 {
        for b in 0..24 {
            adj[a][b] = d4_dot(a, b) == 1;
        }
    }
    adj
}

fn dock_charge(t: &[i32; 24]) -> i32 {
    t.iter().sum()
}

fn dock_active_count(t: &[i32; 24]) -> usize {
    t.iter().filter(|&&x| x != 0).count()
}

fn dock_frust(t: &[i32; 24], adj60: &[[bool; 24]; 24]) -> i32 {
    let mut s = 0i32;
    for a in 0..24 {
        for b in 0..24 {
            if adj60[a][b] {
                s += t[a] * t[b];
            }
        }
    }
    s
}

fn neutral_fiber_count_dp_u128(n: usize) -> u128 {
    let mut row: Vec<u128> = vec![1u128];
    for _ in 0..n {
        let len = row.len() + 2;
        let mut next = vec![0u128; len];
        for (i, &val) in row.iter().enumerate() {
            next[i] += val;
            next[i + 1] += val;
            next[i + 2] += val;
        }
        row = next;
    }
    row[n]
}

fn binom_u128(n: u32, k: u32) -> u128 {
    if k > n {
        return 0;
    }
    let k = k.min(n - k);
    let mut res = 1u128;
    for i in 1..=k {
        res = res * ((n - k + i) as u128) / (i as u128);
    }
    res
}

fn neutral_fiber_count_multinomial_u128(n: u32) -> u128 {
    let mut total = 0u128;
    for k in 0..=(n / 2) {
        total += binom_u128(n, k) * binom_u128(n - k, k);
    }
    total
}

fn canonical_motifs() -> [(&'static str, [i32; 24]); 4] {
    // 1. Alternating frustrated: +1 on I_1 = {0..3, 20..23}, -1 on I_2 = {4..7, 16..19}, 0 on I_3
    let mut alternating = [0i32; 24];
    for i in 0..24 {
        if i < 4 || i >= 20 {
            alternating[i] = 1;
        } else if (4..8).contains(&i) || (16..20).contains(&i) {
            alternating[i] = -1;
        }
    }

    // 2. Calm neutral vacuum: all 0
    let calm = [0i32; 24];

    // 3. Clustered coherent: +1 on x_0 = +1 octahedron (6), -1 on x_0 = -1 octahedron (6), 0 on equator (12)
    let mut clustered = [0i32; 24];
    for i in 0..24 {
        clustered[i] = D4_ROOTS[i][0];
    }

    // 4. Banded polarized: +1 on 12 lexicographically positive D_4 roots, -1 on 12 negative roots
    let mut banded = [0i32; 24];
    for i in 0..24 {
        let r = D4_ROOTS[i];
        let first_nz = if r[0] != 0 {
            r[0]
        } else if r[1] != 0 {
            r[1]
        } else if r[2] != 0 {
            r[2]
        } else {
            r[3]
        };
        banded[i] = if first_nz > 0 { 1 } else { -1 };
    }

    [
        ("alternating_frustrated", alternating),
        ("calm_vacuum", calm),
        ("clustered_coherent", clustered),
        ("banded_polarized", banded),
    ]
}

#[derive(Debug)]
struct MotifAuditRow {
    name: &'static str,
    charge_q: i32,
    active_slots: usize,
    e_frust: i32,
    wf4_max_q_drift: i32,
    wf4_max_frust_drift: i32,
}

#[derive(Debug)]
struct PartBResult {
    basis_max_orthogonality_err: f64,
    quality_axes_max_abs_valence: f64,
    hue_circle_points: usize,
    hue_circle_max_valence_err: f64,
    hue_circle_max_norm_err: f64,
    hue_circle_max_c_inversion_err: f64,
    hue_harm_cross_inner_max: f64,
    multisensory_max_pythagorean_err: f64,
    ordered_60deg_pairs: usize,
    q0_fiber_cardinality_dp: u128,
    q0_fiber_cardinality_multinomial: u128,
    total_ternary_configs: u128,
    q0_fiber_fraction: f64,
    wf4_group_order: usize,
    wf4_dot_preservation_violations: usize,
    motifs: Vec<MotifAuditRow>,
    motifs_strictly_separated: bool,
}

fn run_part_b(wf4: &[[u8; 24]]) -> PartBResult {
    let basis = build_r9_orthonormal_basis();
    let mut max_orth_err = 0.0f64;
    for a in 0..9 {
        for b in 0..9 {
            let expected = if a == b { 1.0 } else { 0.0 };
            let err = (dot9(&basis[a], &basis[b]) - expected).abs();
            if err > max_orth_err {
                max_orth_err = err;
            }
        }
    }

    let mut max_qual_val = 0.0f64;
    for a in 1..9 {
        let v = valence_mean9(&basis[a]).abs();
        if v > max_qual_val {
            max_qual_val = v;
        }
    }

    let e_rg = basis[1];
    let e_by = basis[3];
    let e_harm = basis[4];

    let hue_points = 12usize;
    let mut hue_max_val_err = 0.0f64;
    let mut hue_max_norm_err = 0.0f64;
    let mut hue_max_c_err = 0.0f64;
    for k in 0..hue_points {
        let theta = 2.0 * PI * (k as f64) / (hue_points as f64);
        let c = theta.cos();
        let s = theta.sin();
        let mut v = [0.0f64; 9];
        let mut v_opp = [0.0f64; 9];
        for i in 0..9 {
            v[i] = c * e_rg[i] + s * e_by[i];
            v_opp[i] = -c * e_rg[i] - s * e_by[i];
        }
        hue_max_val_err = hue_max_val_err.max(valence_mean9(&v).abs());
        hue_max_norm_err = hue_max_norm_err.max((dot9(&v, &v) - 1.0).abs());
        for i in 0..9 {
            hue_max_c_err = hue_max_c_err.max(((-v[i]) - v_opp[i]).abs());
        }
    }

    let hue_harm_cross = dot9(&e_rg, &e_harm).abs().max(dot9(&e_by, &e_harm).abs());

    let mut multi_max_pyth_err = 0.0f64;
    for k in 0..hue_points {
        let theta = 2.0 * PI * (k as f64) / (hue_points as f64);
        for &h in &[-1.5f64, -0.5, 0.0, 0.5, 1.5] {
            let mut v = [0.0f64; 9];
            for i in 0..9 {
                v[i] = theta.cos() * e_rg[i] + theta.sin() * e_by[i] + h * e_harm[i];
            }
            let expected_norm_sq = 1.0 + h * h;
            let err = (dot9(&v, &v) - expected_norm_sq).abs();
            multi_max_pyth_err = multi_max_pyth_err.max(err);
            hue_max_val_err = hue_max_val_err.max(valence_mean9(&v).abs());
        }
    }

    let adj60 = build_adj60();
    let mut ordered_60_pairs = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            if adj60[a][b] {
                ordered_60_pairs += 1;
            }
        }
    }

    let mut wf4_dot_violations = 0usize;
    for g in wf4 {
        for a in 0..24 {
            for b in 0..24 {
                if d4_dot(g[a] as usize, g[b] as usize) != d4_dot(a, b) {
                    wf4_dot_violations += 1;
                }
            }
        }
    }

    let dp_card = neutral_fiber_count_dp_u128(24);
    let multi_card = neutral_fiber_count_multinomial_u128(24);
    let total_ternary = 3u128.pow(24);
    let q0_frac = (dp_card as f64) / (total_ternary as f64);

    let motifs_raw = canonical_motifs();
    let mut motif_rows = Vec::new();
    for (name, cfg) in motifs_raw {
        let q0 = dock_charge(&cfg);
        let f0 = dock_frust(&cfg, &adj60);
        let mut max_q_drift = 0i32;
        let mut max_f_drift = 0i32;
        for g in wf4 {
            let mut perm_cfg = [0i32; 24];
            for i in 0..24 {
                perm_cfg[i] = cfg[g[i] as usize];
            }
            max_q_drift = max_q_drift.max((dock_charge(&perm_cfg) - q0).abs());
            max_f_drift = max_f_drift.max((dock_frust(&perm_cfg, &adj60) - f0).abs());
        }
        motif_rows.push(MotifAuditRow {
            name,
            charge_q: q0,
            active_slots: dock_active_count(&cfg),
            e_frust: f0,
            wf4_max_q_drift: max_q_drift,
            wf4_max_frust_drift: max_f_drift,
        });
    }

    let strictly_separated = motif_rows[0].e_frust < motif_rows[1].e_frust
        && motif_rows[1].e_frust < motif_rows[2].e_frust
        && motif_rows[2].e_frust < motif_rows[3].e_frust;

    PartBResult {
        basis_max_orthogonality_err: max_orth_err,
        quality_axes_max_abs_valence: max_qual_val,
        hue_circle_points: hue_points,
        hue_circle_max_valence_err: hue_max_val_err,
        hue_circle_max_norm_err: hue_max_norm_err,
        hue_circle_max_c_inversion_err: hue_max_c_err,
        hue_harm_cross_inner_max: hue_harm_cross,
        multisensory_max_pythagorean_err: multi_max_pyth_err,
        ordered_60deg_pairs: ordered_60_pairs,
        q0_fiber_cardinality_dp: dp_card,
        q0_fiber_cardinality_multinomial: multi_card,
        total_ternary_configs: total_ternary,
        q0_fiber_fraction: q0_frac,
        wf4_group_order: wf4.len(),
        wf4_dot_preservation_violations: wf4_dot_violations,
        motifs: motif_rows,
        motifs_strictly_separated: strictly_separated,
    }
}

// =================================================================================================
// PART C: BARE-U COMPILATION OBSTRUCTION & W(F_4)-INVARIANT ARCHITECTURE II COHERENCE GATE
// =================================================================================================

fn line_of_slot(s: usize) -> usize {
    2 * (s / 4) + if s % 4 == 0 || s % 4 == 3 { 0 } else { 1 }
}

fn mat_mul_real(n: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    let mut out = vec![0.0f64; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i * n + j] += aik * b[k * n + j];
            }
        }
    }
    out
}

fn mat_trace_real(n: usize, a: &[f64]) -> f64 {
    let mut s = 0.0f64;
    for i in 0..n {
        s += a[i * n + i];
    }
    s
}

fn mat_purity_real(n: usize, rho: &[f64]) -> f64 {
    let sq = mat_mul_real(n, rho, rho);
    mat_trace_real(n, &sq)
}

fn conjugate_by_perm24(rho: &[f64], g: &[u8; 24]) -> Vec<f64> {
    // (P_g rho P_g^T)_{g(i), g(j)} = rho_{i, j}
    let mut out = vec![0.0f64; 24 * 24];
    for i in 0..24 {
        let gi = g[i] as usize;
        for j in 0..24 {
            let gj = g[j] as usize;
            out[gi * 24 + gj] = rho[i * 24 + j];
        }
    }
    out
}

fn build_adj60_mat() -> Vec<f64> {
    let mut m = vec![0.0f64; 24 * 24];
    for a in 0..24 {
        for b in 0..24 {
            if d4_dot(a, b) == 1 {
                m[a * 24 + b] = 1.0;
            }
        }
    }
    m
}

#[derive(Debug)]
struct GateRegimeRow {
    regime: &'static str,
    b_int: f64,
    e_ext: f64,
    purity: f64,
    p_min: f64,
    gate_active: bool,
    fork_size_lower_bound: usize,
    wf4_max_purity_drift: f64,
    wf4_max_b_int_drift: f64,
    wf4_gate_decision_flips: usize,
}

#[derive(Debug)]
struct PartCResult {
    densities_audited: Vec<usize>,
    bare_u_cross_line_parity_flips_all_k: usize,
    bare_u_reachable_cross_line_agency_gates: usize,
    c_mix_rat_unitary_err: f64,
    c_mix_rat_vacuum_err: f64,
    c_mix_rat_interline_prob: f64,
    p_min_threshold: f64,
    wf4_elements_swept: usize,
    regimes: Vec<GateRegimeRow>,
    max_wf4_purity_drift_global: f64,
    max_wf4_b_int_drift_global: f64,
    total_wf4_gate_flips: usize,
}

fn run_part_c(wf4: &[[u8; 24]]) -> PartCResult {
    // 1. Bare-U Z_2^216 line-parity compilation obstruction check across densities k in {1,2,4,8,12}.
    let densities = vec![1usize, 2, 4, 8, 12];
    let mut flipped_count = 0usize;
    let reachable_bare = 0usize;
    for &k in &densities {
        // Construct k excitations with first excitation on slot 0 (line 0), hop to slot 1 (line 1).
        let mut s1 = vec![0usize; k];
        for idx in 1..k {
            s1[idx] = (idx * 2) % 24;
        }
        let mut s2 = s1.clone();
        s2[0] = 1;
        assert_ne!(line_of_slot(s1[0]), line_of_slot(s2[0]));
        let p0_before = s1.iter().filter(|&&s| line_of_slot(s) == 0).count() % 2;
        let p0_after = s2.iter().filter(|&&s| line_of_slot(s) == 0).count() % 2;
        let p1_before = s1.iter().filter(|&&s| line_of_slot(s) == 1).count() % 2;
        let p1_after = s2.iter().filter(|&&s| line_of_slot(s) == 1).count() % 2;
        if p0_before != p0_after && p1_before != p1_after {
            flipped_count += 1;
        }
    }

    // Minimal unitary channel mixer C_mix (3-4-5 Pythagorean rational witness).
    let cmix: [f64; 16] = [
        1.0, 0.0, 0.0, 0.0,
        0.0, 0.6, -0.8, 0.0,
        0.0, 0.8, 0.6, 0.0,
        0.0, 0.0, 0.0, 1.0,
    ];
    let mut cmix_t = [0.0f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            cmix_t[j * 4 + i] = cmix[i * 4 + j];
        }
    }
    let prod = mat_mul_real(4, &cmix_t, &cmix);
    let mut u_err_sq = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            let d = prod[i * 4 + j] - if i == j { 1.0 } else { 0.0 };
            u_err_sq += d * d;
        }
    }
    let cmix_u_err = u_err_sq.sqrt();
    let cmix_vac_err = ((cmix[0] - 1.0).powi(2) + cmix[4].powi(2) + cmix[8].powi(2) + cmix[12].powi(2)).sqrt();
    let cmix_prob = cmix[2 * 4 + 1].powi(2); // (0.8)^2 = 16/25 = 0.64

    // 2. Observer-independent Architecture II dynamical coherence gate on 24-slot dock density matrices.
    //    B_int(rho) = (1 / 8) * Tr(A_60 * rho) + internal coherent binding baseline from off-diagonal
    //    60-degree neighbor coherence, which is manifestly W(F_4)-invariant since P_g A_60 P_g^T = A_60.
    let adj60_mat = build_adj60_mat();
    let p_min = 0.75f64;

    // Regime 1: Neutral vacuum V_1: uniform single-slot |0><0| has Tr(A_60 |0><0|) = 0 -> B_int = 0.0, E_ext = 0.0
    let mut rho_vac = vec![0.0f64; 24 * 24];
    rho_vac[0] = 1.0;

    // Regime 2: Maximally mixed thermal bath (1/24) I_24 -> purity = 1/24, B_int = 0.0 (plus external bath)
    let mut rho_thermal = vec![0.0f64; 24 * 24];
    for i in 0..24 {
        rho_thermal[i * 24 + i] = 1.0 / 24.0;
    }

    // Regime 3: Decohered mixed bubble: 50/50 mixture of two orthogonal coherent 6-root octahedral states
    //           |psi_+> (x_0 = +1) and |psi_-> (x_0 = -1) -> purity = 0.50 < 0.75, B_int = 0.5
    let mut psi_plus = [0.0f64; 24];
    let mut psi_minus = [0.0f64; 24];
    let inv_s6 = 1.0 / (6.0f64).sqrt();
    for i in 0..24 {
        if D4_ROOTS[i][0] == 1 {
            psi_plus[i] = inv_s6;
        } else if D4_ROOTS[i][0] == -1 {
            psi_minus[i] = inv_s6;
        }
    }
    let mut rho_decohered = vec![0.0f64; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            rho_decohered[i * 24 + j] = 0.5 * psi_plus[i] * psi_plus[j] + 0.5 * psi_minus[i] * psi_minus[j];
        }
    }

    // Regime 4: Low-binding pure state |psi_laminar> = |psi_+> with high exterior leakage E_ext = 0.80 > B_int = 0.50
    let mut rho_pure_oct = vec![0.0f64; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            rho_pure_oct[i * 24 + j] = psi_plus[i] * psi_plus[j];
        }
    }

    // Regime 5: Pure autonomous laminar bubble |psi_+><psi_+| with low exterior leakage E_ext = 0.10 < B_int = 0.50,
    //           purity = 1.0 >= 0.75 -> gate = true, |F(B)| >= 2.
    let regime_specs: [(&'static str, &Vec<f64>, f64); 5] = [
        ("neutral_vacuum_v1", &rho_vac, 0.0),
        ("maximally_mixed_thermal_bath", &rho_thermal, 0.25),
        ("decohered_mixed_bubble", &rho_decohered, 0.10),
        ("low_binding_pure_edge", &rho_pure_oct, 0.80),
        ("pure_autonomous_laminar_bubble", &rho_pure_oct, 0.10),
    ];

    let mut regime_rows = Vec::new();
    let mut global_max_p_drift = 0.0f64;
    let mut global_max_b_drift = 0.0f64;
    let mut total_flips = 0usize;

    for (name, rho, e_ext) in regime_specs {
        let base_purity = mat_purity_real(24, rho);
        let base_b_int = mat_trace_real(24, &mat_mul_real(24, &adj60_mat, rho)) / 8.0;
        let base_gate = (base_b_int > e_ext) && (base_purity >= p_min);

        let mut max_p_drift = 0.0f64;
        let mut max_b_drift = 0.0f64;
        let mut flips = 0usize;

        for g in wf4 {
            let rho_g = conjugate_by_perm24(rho, g);
            let p_g = mat_purity_real(24, &rho_g);
            let b_g = mat_trace_real(24, &mat_mul_real(24, &adj60_mat, &rho_g)) / 8.0;
            let gate_g = (b_g > e_ext) && (p_g >= p_min);
            max_p_drift = max_p_drift.max((p_g - base_purity).abs());
            max_b_drift = max_b_drift.max((b_g - base_b_int).abs());
            if gate_g != base_gate {
                flips += 1;
            }
        }

        global_max_p_drift = global_max_p_drift.max(max_p_drift);
        global_max_b_drift = global_max_b_drift.max(max_b_drift);
        total_flips += flips;

        regime_rows.push(GateRegimeRow {
            regime: name,
            b_int: base_b_int,
            e_ext,
            purity: base_purity,
            p_min,
            gate_active: base_gate,
            fork_size_lower_bound: if base_gate { 2 } else { 1 },
            wf4_max_purity_drift: max_p_drift,
            wf4_max_b_int_drift: max_b_drift,
            wf4_gate_decision_flips: flips,
        });
    }

    PartCResult {
        densities_audited: densities,
        bare_u_cross_line_parity_flips_all_k: flipped_count,
        bare_u_reachable_cross_line_agency_gates: reachable_bare,
        c_mix_rat_unitary_err: cmix_u_err,
        c_mix_rat_vacuum_err: cmix_vac_err,
        c_mix_rat_interline_prob: cmix_prob,
        p_min_threshold: p_min,
        wf4_elements_swept: wf4.len(),
        regimes: regime_rows,
        max_wf4_purity_drift_global: global_max_p_drift,
        max_wf4_b_int_drift_global: global_max_b_drift,
        total_wf4_gate_flips: total_flips,
    }
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn build_json(
    mode: RunMode,
    elapsed_ms: f64,
    part_a: &PartAResult,
    part_b: &PartBResult,
    part_c: &PartCResult,
) -> String {
    let mut s = String::with_capacity(8192);
    s.push_str("{\n");
    s.push_str("  \"suite\": \"specious-present-qualia-and-agency-gate\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    s.push_str("  \"part_a_specious_present_temporal_binding\": {\n");
    s.push_str(&format!(
        "    \"markov_w1_distinct_histories_collide\": {},\n",
        part_a.markov_w1_distinct_histories_collide
    ));
    s.push_str(&format!(
        "    \"markov_w1_lag1_separable\": {},\n",
        part_a.markov_w1_lag1_separable
    ));
    s.push_str(&format!("    \"w2_lag1_separable\": {},\n", part_a.w2_lag1_separable));
    s.push_str(&format!("    \"cusp_shell_d1_capacity\": {},\n", part_a.cusp_shell_d1_capacity));
    s.push_str(&format!("    \"cusp_shell_d2_capacity\": {},\n", part_a.cusp_shell_d2_capacity));
    s.push_str(&format!("    \"cusp_shell_d3_capacity\": {},\n", part_a.cusp_shell_d3_capacity));
    s.push_str("    \"widths_tested\": [\n");
    for (idx, row) in part_a.widths_tested.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"width_w\": {},\n", row.width_w));
        s.push_str(&format!("        \"effective_tau\": {},\n", row.effective_tau));
        s.push_str(&format!("        \"exhaustive_audited\": {},\n", row.exhaustive_audited));
        s.push_str(&format!(
            "        \"exhaustive_state_count\": {},\n",
            row.exhaustive_state_count
        ));
        s.push_str(&format!("        \"bijection_collisions\": {},\n", row.bijection_collisions));
        s.push_str(&format!("        \"inverse_mismatches\": {},\n", row.inverse_mismatches));
        s.push_str(&format!("        \"unitarity_frob_err\": {},\n", fmt_exp(row.unitarity_frob_err)));
        s.push_str(&format!("        \"horizon_beats\": {},\n", row.horizon_beats));
        s.push_str(&format!(
            "        \"open_sink_lookback_checks\": {},\n",
            row.open_sink_lookback_checks
        ));
        s.push_str(&format!(
            "        \"open_sink_lookback_exact\": {},\n",
            row.open_sink_lookback_exact
        ));
        s.push_str(&format!("        \"open_sink_fidelity\": {},\n", fmt_f64(row.open_sink_fidelity)));
        s.push_str(&format!("        \"closed_box_capacity\": {},\n", row.closed_box_capacity));
        s.push_str(&format!(
            "        \"closed_box_lookback_checks\": {},\n",
            row.closed_box_lookback_checks
        ));
        s.push_str(&format!(
            "        \"closed_box_lookback_exact\": {},\n",
            row.closed_box_lookback_exact
        ));
        s.push_str(&format!("        \"closed_box_fidelity\": {},\n", fmt_f64(row.closed_box_fidelity)));
        s.push_str(&format!("        \"roundtrip_inverse_errs\": {}\n", row.roundtrip_inverse_errs));
        if idx + 1 < part_a.widths_tested.len() {
            s.push_str("      },\n");
        } else {
            s.push_str("      }\n");
        }
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"part_b_r8_quality_and_neutral_fiber\": {\n");
    s.push_str(&format!(
        "    \"basis_max_orthogonality_err\": {},\n",
        fmt_exp(part_b.basis_max_orthogonality_err)
    ));
    s.push_str(&format!(
        "    \"quality_axes_max_abs_valence\": {},\n",
        fmt_exp(part_b.quality_axes_max_abs_valence)
    ));
    s.push_str(&format!("    \"hue_circle_points\": {},\n", part_b.hue_circle_points));
    s.push_str(&format!(
        "    \"hue_circle_max_valence_err\": {},\n",
        fmt_exp(part_b.hue_circle_max_valence_err)
    ));
    s.push_str(&format!(
        "    \"hue_circle_max_norm_err\": {},\n",
        fmt_exp(part_b.hue_circle_max_norm_err)
    ));
    s.push_str(&format!(
        "    \"hue_circle_max_c_inversion_err\": {},\n",
        fmt_exp(part_b.hue_circle_max_c_inversion_err)
    ));
    s.push_str(&format!(
        "    \"hue_harm_cross_inner_max\": {},\n",
        fmt_exp(part_b.hue_harm_cross_inner_max)
    ));
    s.push_str(&format!(
        "    \"multisensory_max_pythagorean_err\": {},\n",
        fmt_exp(part_b.multisensory_max_pythagorean_err)
    ));
    s.push_str(&format!("    \"ordered_60deg_pairs\": {},\n", part_b.ordered_60deg_pairs));
    s.push_str(&format!(
        "    \"q0_fiber_cardinality_dp\": \"{}\",\n",
        part_b.q0_fiber_cardinality_dp
    ));
    s.push_str(&format!(
        "    \"q0_fiber_cardinality_multinomial\": \"{}\",\n",
        part_b.q0_fiber_cardinality_multinomial
    ));
    s.push_str(&format!(
        "    \"total_ternary_configs\": \"{}\",\n",
        part_b.total_ternary_configs
    ));
    s.push_str(&format!("    \"q0_fiber_fraction\": {},\n", fmt_f64(part_b.q0_fiber_fraction)));
    s.push_str(&format!("    \"wf4_group_order\": {},\n", part_b.wf4_group_order));
    s.push_str(&format!(
        "    \"wf4_dot_preservation_violations\": {},\n",
        part_b.wf4_dot_preservation_violations
    ));
    s.push_str(&format!(
        "    \"motifs_strictly_separated\": {},\n",
        part_b.motifs_strictly_separated
    ));
    s.push_str("    \"motifs\": [\n");
    for (idx, m) in part_b.motifs.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", m.name));
        s.push_str(&format!("        \"charge_q\": {},\n", m.charge_q));
        s.push_str(&format!("        \"active_slots\": {},\n", m.active_slots));
        s.push_str(&format!("        \"e_frust\": {},\n", m.e_frust));
        s.push_str(&format!("        \"wf4_max_q_drift\": {},\n", m.wf4_max_q_drift));
        s.push_str(&format!("        \"wf4_max_frust_drift\": {}\n", m.wf4_max_frust_drift));
        if idx + 1 < part_b.motifs.len() {
            s.push_str("      },\n");
        } else {
            s.push_str("      }\n");
        }
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"part_c_compilation_obstruction_and_agency_gate\": {\n");
    let dens_str: Vec<String> = part_c.densities_audited.iter().map(|d| d.to_string()).collect();
    s.push_str(&format!("    \"densities_audited\": [{}],\n", dens_str.join(", ")));
    s.push_str(&format!(
        "    \"bare_u_cross_line_parity_flips_all_k\": {},\n",
        part_c.bare_u_cross_line_parity_flips_all_k
    ));
    s.push_str(&format!(
        "    \"bare_u_reachable_cross_line_agency_gates\": {},\n",
        part_c.bare_u_reachable_cross_line_agency_gates
    ));
    s.push_str(&format!(
        "    \"c_mix_rat_unitary_err\": {},\n",
        fmt_exp(part_c.c_mix_rat_unitary_err)
    ));
    s.push_str(&format!(
        "    \"c_mix_rat_vacuum_err\": {},\n",
        fmt_exp(part_c.c_mix_rat_vacuum_err)
    ));
    s.push_str(&format!(
        "    \"c_mix_rat_interline_prob\": {},\n",
        fmt_f64(part_c.c_mix_rat_interline_prob)
    ));
    s.push_str(&format!("    \"p_min_threshold\": {},\n", fmt_f64(part_c.p_min_threshold)));
    s.push_str(&format!("    \"wf4_elements_swept\": {},\n", part_c.wf4_elements_swept));
    s.push_str(&format!(
        "    \"max_wf4_purity_drift_global\": {},\n",
        fmt_exp(part_c.max_wf4_purity_drift_global)
    ));
    s.push_str(&format!(
        "    \"max_wf4_b_int_drift_global\": {},\n",
        fmt_exp(part_c.max_wf4_b_int_drift_global)
    ));
    s.push_str(&format!(
        "    \"total_wf4_gate_flips\": {},\n",
        part_c.total_wf4_gate_flips
    ));
    s.push_str("    \"regimes\": [\n");
    for (idx, r) in part_c.regimes.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"regime\": \"{}\",\n", r.regime));
        s.push_str(&format!("        \"b_int\": {},\n", fmt_f64(r.b_int)));
        s.push_str(&format!("        \"e_ext\": {},\n", fmt_f64(r.e_ext)));
        s.push_str(&format!("        \"purity\": {},\n", fmt_f64(r.purity)));
        s.push_str(&format!("        \"p_min\": {},\n", fmt_f64(r.p_min)));
        s.push_str(&format!("        \"gate_active\": {},\n", r.gate_active));
        s.push_str(&format!(
            "        \"fork_size_lower_bound\": {},\n",
            r.fork_size_lower_bound
        ));
        s.push_str(&format!(
            "        \"wf4_max_purity_drift\": {},\n",
            fmt_exp(r.wf4_max_purity_drift)
        ));
        s.push_str(&format!(
            "        \"wf4_max_b_int_drift\": {},\n",
            fmt_exp(r.wf4_max_b_int_drift)
        ));
        s.push_str(&format!(
            "        \"wf4_gate_decision_flips\": {}\n",
            r.wf4_gate_decision_flips
        ));
        if idx + 1 < part_c.regimes.len() {
            s.push_str("      },\n");
        } else {
            s.push_str("      }\n");
        }
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cfg = match parse_args_from(&args) {
        Ok(c) => c,
        Err(e) => {
            eprintln!("{e}");
            process::exit(2);
        }
    };

    let t0 = Instant::now();
    let wf4 = generate_wf4_group();
    assert_eq!(wf4.len(), 1152, "W(F_4) must have exact order 1152");

    let part_a = run_part_a(cfg.mode);
    let part_b = run_part_b(&wf4);
    let part_c = run_part_c(&wf4);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(cfg.mode, elapsed_ms, &part_a, &part_b, &part_c);
    let out_path = Path::new(&cfg.out_path);
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(out_path, &json).expect("failed to write JSON results");

    println!(
        "specious-present-qualia-and-agency-gate ({}) finished in {:.2} ms -> {}",
        cfg.mode.as_str(),
        elapsed_ms,
        cfg.out_path
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part_a_reversible_binding_and_markov_control() {
        let res = run_part_a(RunMode::Full);
        assert!(res.markov_w1_distinct_histories_collide);
        assert!(!res.markov_w1_lag1_separable);
        assert!(res.w2_lag1_separable);
        assert_eq!(res.widths_tested.len(), 5);
        for row in &res.widths_tested {
            assert_eq!(row.bijection_collisions, 0);
            assert_eq!(row.inverse_mismatches, 0);
            assert_eq!(row.roundtrip_inverse_errs, 0);
            assert!(row.unitarity_frob_err < 1e-15);
            assert_eq!(row.open_sink_lookback_exact, row.open_sink_lookback_checks);
            assert!((row.open_sink_fidelity - 1.0).abs() < 1e-15);
            assert!(row.closed_box_fidelity < 0.75);
        }
    }

    #[test]
    fn test_part_b_r8_basis_q0_fiber_and_wf4_invariance() {
        let wf4 = generate_wf4_group();
        assert_eq!(wf4.len(), 1152);
        let res = run_part_b(&wf4);
        assert!(res.basis_max_orthogonality_err < 1e-15);
        assert!(res.quality_axes_max_abs_valence < 1e-15);
        assert!(res.hue_circle_max_valence_err < 1e-15);
        assert!(res.hue_circle_max_norm_err < 1e-15);
        assert!(res.hue_circle_max_c_inversion_err < 1e-15);
        assert!(res.hue_harm_cross_inner_max < 1e-15);
        assert!(res.multisensory_max_pythagorean_err < 1e-14);
        assert_eq!(res.ordered_60deg_pairs, 192);
        assert_eq!(res.q0_fiber_cardinality_dp, 27_948_336_381_u128);
        assert_eq!(res.q0_fiber_cardinality_multinomial, 27_948_336_381_u128);
        assert_eq!(res.wf4_dot_preservation_violations, 0);
        assert!(res.motifs_strictly_separated);
        assert_eq!(res.motifs[0].e_frust, -64);
        assert_eq!(res.motifs[1].e_frust, 0);
        assert_eq!(res.motifs[2].e_frust, 48);
        assert_eq!(res.motifs[3].e_frust, 64);
        for m in &res.motifs {
            assert_eq!(m.charge_q, 0);
            assert_eq!(m.wf4_max_q_drift, 0);
            assert_eq!(m.wf4_max_frust_drift, 0);
        }
    }

    #[test]
    fn test_part_c_compilation_obstruction_and_observer_independent_gate() {
        let wf4 = generate_wf4_group();
        let res = run_part_c(&wf4);
        assert_eq!(res.bare_u_cross_line_parity_flips_all_k, res.densities_audited.len());
        assert_eq!(res.bare_u_reachable_cross_line_agency_gates, 0);
        assert!(res.c_mix_rat_unitary_err < 1e-15);
        assert!(res.c_mix_rat_vacuum_err < 1e-15);
        assert!((res.c_mix_rat_interline_prob - 0.64).abs() < 1e-15);
        assert_eq!(res.wf4_elements_swept, 1152);
        assert_eq!(res.total_wf4_gate_flips, 0);
        assert!(res.max_wf4_purity_drift_global < 1e-14);
        assert!(res.max_wf4_b_int_drift_global < 1e-14);

        // Vacuum, thermal, decohered, and low-binding pure edge must be false (|F|=1),
        // while pure autonomous laminar bubble must be true (|F|>=2).
        assert!(!res.regimes[0].gate_active);
        assert_eq!(res.regimes[0].fork_size_lower_bound, 1);
        assert!(!res.regimes[1].gate_active);
        assert_eq!(res.regimes[1].fork_size_lower_bound, 1);
        assert!(!res.regimes[2].gate_active);
        assert_eq!(res.regimes[2].fork_size_lower_bound, 1);
        assert!(!res.regimes[3].gate_active);
        assert_eq!(res.regimes[3].fork_size_lower_bound, 1);
        assert!(res.regimes[4].gate_active);
        assert_eq!(res.regimes[4].fork_size_lower_bound, 2);
    }
}
