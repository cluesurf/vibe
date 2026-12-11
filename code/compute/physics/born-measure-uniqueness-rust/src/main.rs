#![forbid(unsafe_code)]
#![deny(warnings)]

// Zero-PRNG Unitary Born Measure Uniqueness & L^q Countermodel Solver on {3,4,3,4}:
//   Part A: Exact unitary multi-trial evolution on N = 1..20 (2^20 = 1,048,576 amplitudes) for
//           Vibe {3,4,3,4} coins C (1/4, 3/4) and D (3/4, 1/4), verifying L^2 Chernoff-Hoeffding
//           exponential concentration vs L^q (q != 2) wrong-frequency drift.
//   Part B: Exact orthogonal m-way fine-graining sweep and E-QTM-0204 6x6 cyclotomic splitter.
//   Part C: Exact E-QTM-0205 (36/36 Z_6 x Z_6 and 24/24 S_4) envariance and exhaustive
//           S_n x {+-1}^n signed-permutation unitary countermodel audit (n = 2, 3, 4).
//
// CLI: [--smoke | --full] [--mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use num_complex::Complex64;
use serde::Serialize;
use serde_json::json;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 0. CLI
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
    let args = RunArgs::parse();
    if let Some(ref m) = args.mode {
        if !m.eq_ignore_ascii_case("smoke") && !m.eq_ignore_ascii_case("full") {
            eprintln!("error: invalid --mode '{m}'");
            process::exit(2);
        }
    }
    let mode = if args.is_smoke(false) {
        RunMode::Smoke
    } else {
        RunMode::Full
    };
    CliConfig {
        mode,
        out_path: args.out.map(PathBuf::from),
    }
}

// =================================================================================================
// 1. EXACT COMPLEX & EISENSTEIN ARITHMETIC
// =================================================================================================

type C64 = Complex64;

#[inline]
fn c_eis(a: i64, b: i64) -> C64 {
    // a + b * omega where omega = -1/2 + i * sqrt(3)/2
    let sq3_2 = 3.0_f64.sqrt() * 0.5;
    C64::new(a as f64 - 0.5 * (b as f64), (b as f64) * sq3_2)
}

fn mat_mul<const N: usize>(a: &[[C64; N]; N], b: &[[C64; N]; N]) -> [[C64; N]; N] {
    let mut out = [[C64::new(0.0, 0.0); N]; N];
    for i in 0..N {
        for j in 0..N {
            let mut acc = C64::new(0.0, 0.0);
            for k in 0..N {
                acc += a[i][k] * b[k][j];
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat_unitarity_err<const N: usize>(u: &[[C64; N]; N]) -> f64 {
    let mut dag = [[C64::new(0.0, 0.0); N]; N];
    for i in 0..N {
        for j in 0..N {
            dag[i][j] = u[j][i].conj();
        }
    }
    let left = mat_mul(&dag, u);
    let right = mat_mul(u, &dag);
    let mut err = 0.0_f64;
    for i in 0..N {
        for j in 0..N {
            let target = if i == j { 1.0 } else { 0.0 };
            let dl = (left[i][j] - C64::new(target, 0.0)).norm();
            let dr = (right[i][j] - C64::new(target, 0.0)).norm();
            err = err.max(dl).max(dr);
        }
    }
    err
}

// =================================================================================================
// 2. PART A: EXACT UNITARY MULTI-TRIAL AMPLITUDE EVOLUTION (N = 1..20)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct QNormStats {
    q: f64,
    deformed_prob_theory: f64,
    mean_freq: f64,
    var_freq: f64,
    tail_eps05: f64,
    tail_eps10: f64,
    born_band_eps05: f64,
}

#[derive(Clone, Debug, Serialize)]
struct TrialRecord {
    n_trials: usize,
    n_amplitudes: usize,
    total_norm_sq: f64,
    norm_err: f64,
    l2_var_theory: f64,
    chebyshev_bound_05: f64,
    chebyshev_bound_10: f64,
    chernoff_bound_05: f64,
    chernoff_bound_10: f64,
    q0: QNormStats,
    q1: QNormStats,
    q2: QNormStats,
    q3: QNormStats,
    q4: QNormStats,
}

struct CoinSpec {
    _name: &'static str,
    u0: C64,
    u1: C64,
    p_true: f64,
}

fn deformed_prob(q: f64, p: f64) -> f64 {
    if q == 0.0 {
        0.5
    } else {
        let a = p.powf(0.5 * q);
        let b = (1.0 - p).powf(0.5 * q);
        a / (a + b)
    }
}

fn compute_q_stats(
    q: f64,
    n: usize,
    p_true: f64,
    hist: &[f64],
    total_weight: f64,
) -> QNormStats {
    let nf = n as f64;
    let mut mean_freq = 0.0_f64;
    for (k, &w) in hist.iter().enumerate() {
        let pk = w / total_weight;
        mean_freq += ((k as f64) / nf) * pk;
    }
    let mut var_freq = 0.0_f64;
    let mut tail_eps05 = 0.0_f64;
    let mut tail_eps10 = 0.0_f64;
    let mut born_band_eps05 = 0.0_f64;
    for (k, &w) in hist.iter().enumerate() {
        let pk = w / total_weight;
        let f = (k as f64) / nf;
        let dm = f - mean_freq;
        var_freq += dm * dm * pk;
        let dp = (f - p_true).abs();
        if dp >= 0.05 - 1e-12 {
            tail_eps05 += pk;
        }
        if dp <= 0.05 + 1e-12 {
            born_band_eps05 += pk;
        }
        if dp >= 0.10 - 1e-12 {
            tail_eps10 += pk;
        }
    }
    QNormStats {
        q,
        deformed_prob_theory: deformed_prob(q, p_true),
        mean_freq,
        var_freq,
        tail_eps05,
        tail_eps10,
        born_band_eps05,
    }
}

fn run_coin_trial_evolution(spec: &CoinSpec, max_n: usize) -> Vec<TrialRecord> {
    let max_cap = 1usize << max_n;
    let mut amps = Vec::with_capacity(max_cap);
    amps.push(C64::new(1.0, 0.0));
    let mut records = Vec::with_capacity(max_n);

    for n in 1..=max_n {
        let prev_len = amps.len();
        amps.resize(prev_len * 2, C64::new(0.0, 0.0));
        // Unitary controlled-record gate U_{rec, n-1}:
        // |x> |0> -> u0 |x> |1> + u1 |x> |0> (bit 1 denotes target outcome hit)
        // Here |x>|0> splits across indices [0..prev_len) (bit=0, amp u1) and [prev_len..2*prev_len) (bit=1, amp u0)
        for i in 0..prev_len {
            let psi = amps[i];
            amps[i] = psi * spec.u1;
            amps[i + prev_len] = psi * spec.u0;
        }

        let mut h0 = vec![0.0_f64; n + 1];
        let mut h1 = vec![0.0_f64; n + 1];
        let mut h2 = vec![0.0_f64; n + 1];
        let mut h3 = vec![0.0_f64; n + 1];
        let mut h4 = vec![0.0_f64; n + 1];

        for (idx, &z) in amps.iter().enumerate() {
            let k = idx.count_ones() as usize;
            let p2 = z.norm_sqr();
            let p1 = p2.sqrt();
            h0[k] += 1.0;
            h1[k] += p1;
            h2[k] += p2;
            h3[k] += p2 * p1;
            h4[k] += p2 * p2;
        }

        let tot0: f64 = h0.iter().sum();
        let tot1: f64 = h1.iter().sum();
        let tot2: f64 = h2.iter().sum();
        let tot3: f64 = h3.iter().sum();
        let tot4: f64 = h4.iter().sum();

        let nf = n as f64;
        let l2_var_theory = spec.p_true * (1.0 - spec.p_true) / nf;
        let chebyshev_bound_05 = l2_var_theory / (0.05 * 0.05);
        let chebyshev_bound_10 = l2_var_theory / (0.10 * 0.10);
        let chernoff_bound_05 = 2.0 * (-2.0 * nf * 0.05 * 0.05).exp();
        let chernoff_bound_10 = 2.0 * (-2.0 * nf * 0.10 * 0.10).exp();

        records.push(TrialRecord {
            n_trials: n,
            n_amplitudes: amps.len(),
            total_norm_sq: tot2,
            norm_err: (tot2 - 1.0).abs(),
            l2_var_theory,
            chebyshev_bound_05,
            chebyshev_bound_10,
            chernoff_bound_05,
            chernoff_bound_10,
            q0: compute_q_stats(0.0, n, spec.p_true, &h0, tot0),
            q1: compute_q_stats(1.0, n, spec.p_true, &h1, tot1),
            q2: compute_q_stats(2.0, n, spec.p_true, &h2, tot2),
            q3: compute_q_stats(3.0, n, spec.p_true, &h3, tot3),
            q4: compute_q_stats(4.0, n, spec.p_true, &h4, tot4),
        });
    }
    records
}

// =================================================================================================
// 3. PART B: ORTHOGONAL FINE-GRAINING SWEEP & E-QTM-0204 6x6 CYCLOTOMIC SPLITTER
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct FineGrainingRow {
    state_label: &'static str,
    a: f64,
    b: f64,
    m_split: usize,
    q: f64,
    split_norm_sq: f64,
    coarse_weight: f64,
    split_weight: f64,
    defect_observed: f64,
    defect_analytic: f64,
    defect_err: f64,
}

#[derive(Clone, Debug, Serialize)]
struct Splitter6Check {
    unitarity_err: f64,
    port0_norm_sq: f64,
    port1_norm_sq: f64,
    q0_branch_count_port0: f64,
    q1_port0: f64,
    q2_port0: f64,
    q3_port0: f64,
    q4_port0: f64,
}

fn lq_weight_slice(q: f64, vec: &[f64]) -> Vec<f64> {
    let raw: Vec<f64> = vec
        .iter()
        .map(|&x| {
            if x == 0.0 {
                0.0
            } else if q == 0.0 {
                1.0
            } else {
                x.abs().powf(q)
            }
        })
        .collect();
    let sum: f64 = raw.iter().sum();
    raw.into_iter().map(|v| v / sum).collect()
}

fn run_fine_graining_sweep() -> (Vec<FineGrainingRow>, Splitter6Check) {
    let states = [
        ("vibe_c_coin_1_4_3_4", 0.5_f64, 3.0_f64.sqrt() * 0.5),
        ("rational_3_5_4_5", 0.6_f64, 0.8_f64),
    ];
    let ms = [2usize, 3, 4, 6, 8];
    let qs = [0.0_f64, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0];

    let mut rows = Vec::new();
    for &(label, a, b) in &states {
        for &m in &ms {
            let mf = m as f64;
            let inv_sqrt_m = 1.0 / mf.sqrt();
            let mut split_vec = Vec::with_capacity(m + 1);
            for _ in 0..m {
                split_vec.push(a * inv_sqrt_m);
            }
            split_vec.push(b);
            let split_norm_sq: f64 = split_vec.iter().map(|&x| x * x).sum();

            for &q in &qs {
                let w_coarse = lq_weight_slice(q, &[a, b])[0];
                let w_split_vec = lq_weight_slice(q, &split_vec);
                let w_split: f64 = w_split_vec[0..m].iter().sum();
                let defect_observed = w_split - w_coarse;
                let defect_analytic = if q == 0.0 {
                    (mf - 1.0) / (2.0 * (mf + 1.0))
                } else {
                    let aq = a.powf(q);
                    let bq = b.powf(q);
                    let m_pow = mf.powf(1.0 - 0.5 * q);
                    (aq * bq * (m_pow - 1.0)) / ((m_pow * aq + bq) * (aq + bq))
                };
                let defect_err = (defect_observed - defect_analytic).abs();
                rows.push(FineGrainingRow {
                    state_label: label,
                    a,
                    b,
                    m_split: m,
                    q,
                    split_norm_sq,
                    coarse_weight: w_coarse,
                    split_weight: w_split,
                    defect_observed,
                    defect_analytic,
                    defect_err,
                });
            }
        }
    }

    // Build exact E-QTM-0204 6x6 unitary splitter U_tot = U_3 * U_2 * U_1 over C
    let mut u1 = [[C64::new(0.0, 0.0); 6]; 6];
    let mut u2 = [[C64::new(0.0, 0.0); 6]; 6];
    let mut u3 = [[C64::new(0.0, 0.0); 6]; 6];

    for i in 0..6 {
        for j in 0..6 {
            let pi = i / 3;
            let ri = i % 3;
            let pj = j / 3;
            let rj = j % 3;
            if ri == rj {
                u1[i][j] = if pi == pj {
                    c_eis(1, 1) * 0.5
                } else {
                    c_eis(1, -1) * 0.5
                };
            }
            if pi == 0 && pj == 0 {
                if ri == rj {
                    u2[i][j] = C64::new(1.0, 0.0);
                }
            } else if pi == 1 && pj == 1 {
                let exp_k = (ri * (rj + 1)) % 3;
                let om_k = match exp_k {
                    0 => c_eis(1, 0),
                    1 => c_eis(0, 1),
                    _ => c_eis(-1, -1),
                };
                u2[i][j] = (c_eis(-1, -2) * om_k) * (1.0 / 3.0);
            }
            let target = if j == 1 {
                3
            } else if j == 3 {
                1
            } else {
                j
            };
            if i == target {
                u3[i][j] = C64::new(1.0, 0.0);
            }
        }
    }

    let u_tot = mat_mul(&u3, &mat_mul(&u2, &u1));
    let unitarity_err = mat_unitarity_err(&u_tot);

    let out_mags: Vec<f64> = (0..6).map(|i| u_tot[i][0].norm()).collect();
    let port0_norm_sq = out_mags[0].powi(2) + out_mags[1].powi(2) + out_mags[2].powi(2);
    let port1_norm_sq = out_mags[3].powi(2) + out_mags[4].powi(2) + out_mags[5].powi(2);

    // Since entry 2 and 3 have tiny rounding ~1e-16, zero out exact algebraic zeros (<1e-12) before q=0 count
    let clean_mags: Vec<f64> = out_mags
        .iter()
        .map(|&v| if v < 1e-12 { 0.0 } else { v })
        .collect();
    let w0 = lq_weight_slice(0.0, &clean_mags);
    let w1 = lq_weight_slice(1.0, &clean_mags);
    let w2 = lq_weight_slice(2.0, &clean_mags);
    let w3 = lq_weight_slice(3.0, &clean_mags);
    let w4 = lq_weight_slice(4.0, &clean_mags);

    let splitter_check = Splitter6Check {
        unitarity_err,
        port0_norm_sq,
        port1_norm_sq,
        q0_branch_count_port0: w0[0] + w0[1] + w0[2],
        q1_port0: w1[0] + w1[1] + w1[2],
        q2_port0: w2[0] + w2[1] + w2[2],
        q3_port0: w3[0] + w3[1] + w3[2],
        q4_port0: w4[0] + w4[1] + w4[2],
    };

    (rows, splitter_check)
}

// =================================================================================================
// 4. PART C: E-QTM-0205 ENVARIANCE & EXHAUSTIVE COUNTERMODEL AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct PartCAudit {
    z6x6_count: usize,
    z6x6_max_state_err: f64,
    z6x6_max_unitarity_err: f64,
    s4_count: usize,
    s4_max_state_err: f64,
    s4_max_unitarity_err: f64,
    countermodel_unitary_count: usize,
    countermodel_max_orth_err: f64,
    countermodel_max_equiv_err: f64,
    coin_w2_branch0: f64,
    coin_w_count_branch0: f64,
    coin_w1_branch0: f64,
    coin_w4_branch0: f64,
    coin_gap_count_vs_born: f64,
    coin_gap_w1_vs_born: f64,
    coin_gap_w4_vs_born: f64,
}

fn generate_perms(n: usize) -> Vec<Vec<usize>> {
    let mut current: Vec<usize> = (0..n).collect();
    let mut out = Vec::new();
    fn heap(k: usize, arr: &mut Vec<usize>, out: &mut Vec<Vec<usize>>) {
        if k == 1 {
            out.push(arr.clone());
            return;
        }
        heap(k - 1, arr, out);
        for i in 0..(k - 1) {
            if k % 2 == 0 {
                arr.swap(i, k - 1);
            } else {
                arr.swap(0, k - 1);
            }
            heap(k - 1, arr, out);
        }
    }
    heap(n, &mut current, &mut out);
    out
}

fn run_part_c_audit() -> PartCAudit {
    // 1. E-QTM-0205 36/36 Z_6 x Z_6 phase envariance on |Psi_2>
    let zeta6 = c_eis(1, 1);
    let mut zeta6_pow = [C64::new(1.0, 0.0); 6];
    for k in 1..6 {
        zeta6_pow[k] = zeta6_pow[k - 1] * zeta6;
    }
    let psi2 = [
        [c_eis(1, 1) * 0.5, C64::new(0.0, 0.0)],
        [C64::new(0.0, 0.0), c_eis(1, -1) * 0.5],
    ];
    let mut z6_max_state_err = 0.0_f64;
    let mut z6_max_unit_err = 0.0_f64;
    let mut z6_count = 0usize;
    for p0 in 0..6usize {
        for p1 in 0..6usize {
            z6_count += 1;
            let us = [
                [zeta6_pow[p0], C64::new(0.0, 0.0)],
                [C64::new(0.0, 0.0), zeta6_pow[p1]],
            ];
            let ue = [
                [zeta6_pow[(6 - p0) % 6], C64::new(0.0, 0.0)],
                [C64::new(0.0, 0.0), zeta6_pow[(6 - p1) % 6]],
            ];
            z6_max_unit_err = z6_max_unit_err
                .max(mat_unitarity_err(&us))
                .max(mat_unitarity_err(&ue));
            for s in 0..2 {
                for e in 0..2 {
                    let mut acc = C64::new(0.0, 0.0);
                    for sp in 0..2 {
                        for ep in 0..2 {
                            acc += us[s][sp] * ue[e][ep] * psi2[sp][ep];
                        }
                    }
                    let d = (acc - psi2[s][e]).norm();
                    z6_max_state_err = z6_max_state_err.max(d);
                }
            }
        }
    }

    // 2. E-QTM-0205 24/24 S_4 swap-and-phase envariance on |Psi_4>
    let active_idx = [0usize, 3, 4, 5];
    let diag4 = [
        c_eis(1, 1) * 0.5,
        C64::new(0.0, 0.0),
        C64::new(0.0, 0.0),
        c_eis(-1, -1) * 0.5,
        c_eis(1, 0) * 0.5,
        c_eis(0, 1) * 0.5,
    ];
    let mut psi4 = [[C64::new(0.0, 0.0); 6]; 6];
    for s in 0..6 {
        psi4[s][s] = diag4[s];
    }
    let s4_perms = generate_perms(4);
    let mut s4_max_state_err = 0.0_f64;
    let mut s4_max_unit_err = 0.0_f64;
    for perm in &s4_perms {
        let mut f = [0usize, 1, 2, 3, 4, 5];
        for (slot, &target_slot) in perm.iter().enumerate() {
            f[active_idx[slot]] = active_idx[target_slot];
        }
        let mut us = [[C64::new(0.0, 0.0); 6]; 6];
        let mut ue = [[C64::new(0.0, 0.0); 6]; 6];
        for j in 0..6 {
            us[f[j]][j] = C64::new(1.0, 0.0);
            let active = j == 0 || j == 3 || j == 4 || j == 5;
            ue[f[j]][j] = if active {
                (diag4[f[j]] * diag4[j].conj()) * 4.0
            } else {
                C64::new(1.0, 0.0)
            };
        }
        s4_max_unit_err = s4_max_unit_err
            .max(mat_unitarity_err(&us))
            .max(mat_unitarity_err(&ue));
        for s in 0..6 {
            for e in 0..6 {
                let mut acc = C64::new(0.0, 0.0);
                for sp in 0..6 {
                    for ep in 0..6 {
                        acc += us[s][sp] * ue[e][ep] * psi4[sp][ep];
                    }
                }
                let d = (acc - psi4[s][e]).norm();
                s4_max_state_err = s4_max_state_err.max(d);
            }
        }
    }

    // 3. Exhaustive S_n x {+-1}^n countermodel equivariance audit (n = 2, 3, 4)
    let test_states: [Vec<f64>; 3] = [
        vec![0.5, 3.0_f64.sqrt() * 0.5],
        vec![0.6, 0.0, 0.8],
        vec![0.5, 0.5, 0.5, 0.5],
    ];
    let mut cm_count = 0usize;
    let mut cm_max_orth_err = 0.0_f64;
    let mut cm_max_equiv_err = 0.0_f64;
    for psi in &test_states {
        let n = psi.len();
        let perms = generate_perms(n);
        let n_signs = 1usize << n;
        let w_orig = [
            lq_weight_slice(0.0, psi),
            lq_weight_slice(1.0, psi),
            lq_weight_slice(2.0, psi),
            lq_weight_slice(4.0, psi),
        ];
        for perm in &perms {
            for smask in 0..n_signs {
                cm_count += 1;
                let signs: Vec<f64> = (0..n)
                    .map(|j| if ((smask >> j) & 1) == 0 { 1.0 } else { -1.0 })
                    .collect();
                let mut mat = vec![vec![0.0_f64; n]; n];
                let mut phi = vec![0.0_f64; n];
                for j in 0..n {
                    mat[perm[j]][j] = signs[j];
                    phi[perm[j]] = signs[j] * psi[j];
                }
                for i in 0..n {
                    for j in 0..n {
                        let mut dot_l = 0.0_f64;
                        let mut dot_r = 0.0_f64;
                        for k in 0..n {
                            dot_l += mat[k][i] * mat[k][j];
                            dot_r += mat[i][k] * mat[j][k];
                        }
                        let target = if i == j { 1.0 } else { 0.0 };
                        cm_max_orth_err = cm_max_orth_err
                            .max((dot_l - target).abs())
                            .max((dot_r - target).abs());
                    }
                }
                let w_new = [
                    lq_weight_slice(0.0, &phi),
                    lq_weight_slice(1.0, &phi),
                    lq_weight_slice(2.0, &phi),
                    lq_weight_slice(4.0, &phi),
                ];
                for rule_idx in 0..4 {
                    for i in 0..n {
                        let err = (w_new[rule_idx][perm[i]] - w_orig[rule_idx][i]).abs();
                        cm_max_equiv_err = cm_max_equiv_err.max(err);
                    }
                }
            }
        }
    }

    let coin_psi = [0.5_f64, 3.0_f64.sqrt() * 0.5];
    let coin_w0 = lq_weight_slice(0.0, &coin_psi)[0];
    let coin_w1 = lq_weight_slice(1.0, &coin_psi)[0];
    let coin_w2 = lq_weight_slice(2.0, &coin_psi)[0];
    let coin_w4 = lq_weight_slice(4.0, &coin_psi)[0];

    PartCAudit {
        z6x6_count: z6_count,
        z6x6_max_state_err: z6_max_state_err,
        z6x6_max_unitarity_err: z6_max_unit_err,
        s4_count: s4_perms.len(),
        s4_max_state_err: s4_max_state_err,
        s4_max_unitarity_err: s4_max_unit_err,
        countermodel_unitary_count: cm_count,
        countermodel_max_orth_err: cm_max_orth_err,
        countermodel_max_equiv_err: cm_max_equiv_err,
        coin_w2_branch0: coin_w2,
        coin_w_count_branch0: coin_w0,
        coin_w1_branch0: coin_w1,
        coin_w4_branch0: coin_w4,
        coin_gap_count_vs_born: (coin_w0 - coin_w2).abs(),
        coin_gap_w1_vs_born: (coin_w1 - coin_w2).abs(),
        coin_gap_w4_vs_born: (coin_w4 - coin_w2).abs(),
    }
}

// =================================================================================================
// 5. JSON SERIALIZATION
// =================================================================================================

fn format_json(
    mode: RunMode,
    max_n: usize,
    wall_ms: f64,
    coin_d_unit_err: f64,
    coin_c_unit_err: f64,
    d_sq_eq_c_err: f64,
    c_records: &[TrialRecord],
    d_records: &[TrialRecord],
    fg_rows: &[FineGrainingRow],
    splitter: &Splitter6Check,
    part_c: &PartCAudit,
) -> String {
    let report = json!({
        "mode": mode.as_str(),
        "max_trials": max_n,
        "max_amplitudes": 1usize << max_n,
        "wall_ms": wall_ms,
        "coin_gates": {
            "coin_d_unitarity_err": coin_d_unit_err,
            "coin_c_unitarity_err": coin_c_unit_err,
            "d_squared_minus_c_err": d_sq_eq_c_err,
        },
        "part_a_multi_trial": {
            "coin_c_records": c_records,
            "coin_d_records": d_records,
        },
        "part_b_fine_graining": {
            "sweep": fg_rows,
            "splitter_6x6": splitter,
        },
        "part_c_envariance_and_countermodels": part_c,
    });
    to_pretty_json_deterministic(&report).expect("failed to serialize JSON")
}

fn build_coin_matrices() -> (f64, f64, f64, CoinSpec, CoinSpec) {
    let mat_d = [
        [c_eis(2, 1) * 0.5, c_eis(0, -1) * 0.5],
        [c_eis(0, -1) * 0.5, c_eis(2, 1) * 0.5],
    ];
    let mat_c = [
        [c_eis(1, 1) * 0.5, c_eis(1, -1) * 0.5],
        [c_eis(1, -1) * 0.5, c_eis(1, 1) * 0.5],
    ];
    let d_sq = mat_mul(&mat_d, &mat_d);
    let mut d_sq_err = 0.0_f64;
    for i in 0..2 {
        for j in 0..2 {
            let err = (d_sq[i][j] - mat_c[i][j]).norm();
            d_sq_err = d_sq_err.max(err);
        }
    }
    let coin_d_unit_err = mat_unitarity_err(&mat_d);
    let coin_c_unit_err = mat_unitarity_err(&mat_c);

    // Note: mat_c[0][0] has |.|^2 = 1/4, mat_c[1][0] has |.|^2 = 3/4
    let spec_c = CoinSpec {
        _name: "full_coin_C",
        u0: mat_c[0][0],
        u1: mat_c[1][0],
        p_true: 0.25,
    };
    // mat_d[0][0] has |.|^2 = 3/4, mat_d[1][0] has |.|^2 = 1/4
    let spec_d = CoinSpec {
        _name: "half_coin_D",
        u0: mat_d[0][0],
        u1: mat_d[1][0],
        p_true: 0.75,
    };
    (coin_d_unit_err, coin_c_unit_err, d_sq_err, spec_c, spec_d)
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();
    let max_n = match cfg.mode {
        RunMode::Smoke => 12usize,
        RunMode::Full => 20usize,
    };

    let (coin_d_unit_err, coin_c_unit_err, d_sq_err, spec_c, spec_d) = build_coin_matrices();
    assert!(coin_d_unit_err < 1e-13, "half-coin D unitarity failed");
    assert!(coin_c_unit_err < 1e-13, "full-coin C unitarity failed");
    assert!(d_sq_err < 1e-13, "D^2 != C");

    let c_records = run_coin_trial_evolution(&spec_c, max_n);
    let d_records = run_coin_trial_evolution(&spec_d, max_n);
    let (fg_rows, splitter) = run_fine_graining_sweep();
    let part_c = run_part_c_audit();

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = format_json(
        cfg.mode,
        max_n,
        wall_ms,
        coin_d_unit_err,
        coin_c_unit_err,
        d_sq_err,
        &c_records,
        &d_records,
        &fg_rows,
        &splitter,
        &part_c,
    );

    if let Some(ref out_path) = cfg.out_path {
        if let Some(parent) = out_path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut file = File::create(out_path).expect("failed to create JSON output file");
        file.write_all(json.as_bytes())
            .expect("failed to write JSON output");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coin_identities_and_smoke_evolution() {
        let (d_err, c_err, dsq_err, spec_c, spec_d) = build_coin_matrices();
        assert!(d_err < 1e-14);
        assert!(c_err < 1e-14);
        assert!(dsq_err < 1e-14);
        assert_eq!(spec_c._name, "full_coin_C");
        assert_eq!(spec_d._name, "half_coin_D");

        let recs = run_coin_trial_evolution(&spec_c, 12);
        assert_eq!(recs.len(), 12);
        for r in &recs {
            assert!(r.norm_err < 1e-12);
            assert!((r.q2.mean_freq - 0.25).abs() < 1e-13);
            assert!((r.q2.var_freq - r.l2_var_theory).abs() < 1e-13);
            assert!(r.q2.tail_eps05 <= r.chebyshev_bound_05 + 1e-12);
            assert!(r.q2.tail_eps05 <= r.chernoff_bound_05 + 1e-12);
            assert!((r.q4.mean_freq - 0.10).abs() < 1e-13);
            assert!((r.q0.mean_freq - 0.50).abs() < 1e-13);
        }
    }

    #[test]
    fn test_fine_graining_uniqueness_and_eqtm0205_countermodels() {
        let (rows, splitter) = run_fine_graining_sweep();
        assert!(splitter.unitarity_err < 1e-13);
        assert!((splitter.port0_norm_sq - 0.5).abs() < 1e-13);
        assert!((splitter.port1_norm_sq - 0.5).abs() < 1e-13);
        for row in &rows {
            assert!((row.split_norm_sq - 1.0).abs() < 1e-13);
            assert!(row.defect_err < 1e-13);
            if (row.q - 2.0).abs() < 1e-12 {
                assert!(row.defect_observed.abs() < 1e-13);
            } else {
                assert!(row.defect_observed.abs() > 1e-3);
            }
        }

        let part_c = run_part_c_audit();
        assert_eq!(part_c.z6x6_count, 36);
        assert_eq!(part_c.s4_count, 24);
        assert!(part_c.z6x6_max_state_err < 1e-13);
        assert!(part_c.s4_max_state_err < 1e-13);
        assert!(part_c.countermodel_max_orth_err < 1e-14);
        assert!(part_c.countermodel_max_equiv_err < 1e-14);
        assert!((part_c.coin_w2_branch0 - 0.25).abs() < 1e-14);
        assert!((part_c.coin_w_count_branch0 - 0.50).abs() < 1e-14);
        assert!((part_c.coin_w4_branch0 - 0.10).abs() < 1e-14);
    }
}
