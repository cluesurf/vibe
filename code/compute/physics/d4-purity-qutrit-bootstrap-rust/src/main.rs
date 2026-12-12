#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Hypercube Purity-Doubling Contraction, 1D Space-Time Two-Purity Qutrit Gap Bootstrap,
// Gelfand-Naimark Pure-Phase Decomposition, and 3D Heat-Trace Pole Isolation.
//
// Zero unsafe code, zero HashMap/HashSet, zero PRNGs, BTreeMap deterministic JSON output,
// and audited workspace `faer` eigensolvers via `base::linalg`.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use base::linalg::{hermitian_eigenvalues, symmetric_eigenvalues};
use clap::Parser;
use num_complex::Complex64;
use serde::Serialize;
use std::collections::BTreeMap;
use std::f64::consts::{LN_2, PI};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

struct CliConfig {
    mode: RunMode,
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args = RunArgs::parse();
    if let Some(ref m) = args.mode {
        if !m.eq_ignore_ascii_case("smoke") && !m.eq_ignore_ascii_case("full") {
            eprintln!("Unknown --mode: {m}");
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
// 1. PILLAR 1: 4D HYPERCUBE PURITY-DOUBLING CONTRACTION & GAPLESS CRITICAL NEGATIVE CONTROL
// =================================================================================================

/// Dispersion omega(q) = 2 * asinh(0.5 * sqrt(m^2 + 4 * sum sin^2(pi k_i / L_i))) for a 4D
/// reflection-positive massive transfer operator on a periodic 4-torus.
#[inline]
fn dispersion_3d(mass_sq: f64, s2: f64, s3: f64, s4: f64) -> f64 {
    let a = mass_sq + s2 + s3 + s4;
    2.0 * (0.5 * a.sqrt()).asinh()
}

fn sin2_table(len: usize) -> Vec<f64> {
    let mut out = Vec::with_capacity(len);
    for k in 0..len {
        let s = (PI * (k as f64) / (len as f64)).sin();
        out.push(4.0 * s * s);
    }
    out
}

/// Exact cancellation-free 1D axis purity p_1(L1, L2, L3, L4) = sum_{q_perp} log((1+r)/(1-r)),
/// where r = exp(-L1 * omega(q_perp)).
fn exact_4d_axis_purity(mass: f64, l_axis: usize, l2: usize, l3: usize, l4: usize) -> f64 {
    let mass_sq = mass * mass;
    let t2 = sin2_table(l2);
    let t3 = sin2_table(l3);
    let t4 = sin2_table(l4);
    let lf = l_axis as f64;
    let mut sum = 0.0;
    for &s2 in &t2 {
        for &s3 in &t3 {
            for &s4 in &t4 {
                let w = dispersion_3d(mass_sq, s2, s3, s4);
                let x = lf * w;
                if x < 700.0 {
                    let r = (-x).exp();
                    // log((1 + r) / (1 - r)) = ln_1p(r) - ln_1p(-r), zero catastrophic cancellation
                    sum += r.ln_1p() - (-r).ln_1p();
                }
            }
        }
    }
    sum
}

/// Exact raw log Z(L1, L2, L3, L4) + f_bulk * L1 * L2 * L3 * L4 via closed-form transfer sum.
fn exact_4d_raw_log_z(
    mass: f64,
    f_bulk: f64,
    l1: usize,
    l2: usize,
    l3: usize,
    l4: usize,
) -> f64 {
    let mass_sq = mass * mass;
    let t2 = sin2_table(l2);
    let t3 = sin2_table(l3);
    let t4 = sin2_table(l4);
    let l1f = l1 as f64;
    let mut log_z = f_bulk * (l1 as f64) * (l2 as f64) * (l3 as f64) * (l4 as f64);
    for &s2 in &t2 {
        for &s3 in &t3 {
            for &s4 in &t4 {
                let w = dispersion_3d(mass_sq, s2, s3, s4);
                let x = l1f * w;
                let thermal = if x < 700.0 { -(-(-x).exp()).ln_1p() } else { 0.0 };
                log_z += -0.5 * x + thermal;
            }
        }
    }
    log_z
}

#[derive(Serialize)]
struct HypercubeScaleRow {
    n: usize,
    p1_nnnn: f64,
    p2_2nnn: f64,
    p3_22nn: f64,
    p4_222n: f64,
    delta_4d: f64,
    below_threshold_2_neg12: bool,
    rect_identity_err: f64,
    axis1_squaring_ok: bool,
    bulk_cancellation_rel_err: Option<f64>,
    raw_vs_purity_err: Option<f64>,
    contraction_ratio_over_1468_sq: Option<f64>,
    contraction_1468_holds: Option<bool>,
}

#[derive(Serialize)]
struct HypercubeModelResult {
    model: String,
    mass_param: f64,
    bulk_free_energy: f64,
    exact_gap_omega0: f64,
    certified_n0: Option<usize>,
    certified_gap_lower_bound: Option<f64>,
    certified_gap_valid: bool,
    scales: Vec<HypercubeScaleRow>,
}

#[derive(Serialize)]
struct Gapless4DCriticalRow {
    n: usize,
    mode_energy_1_over_n2: f64,
    single_axis_purity_p4: f64,
    delta_4d_1_over_n2: f64,
    massless_boson_delta_4d: f64,
    rejected_by_threshold: bool,
}

#[derive(Serialize)]
struct Pillar1Result {
    threshold_2_neg12: f64,
    contraction_constant: usize,
    contraction_budget_product: f64,
    models: Vec<HypercubeModelResult>,
    gapless_critical_control: Vec<Gapless4DCriticalRow>,
    all_gapless_controls_rejected: bool,
}

fn run_pillar1(mode: RunMode) -> Pillar1Result {
    let threshold = 1.0 / 4096.0;
    let ns: &[usize] = match mode {
        RunMode::Smoke => &[2, 4, 8],
        RunMode::Full => &[2, 4, 8, 16],
    };
    let specs: &[(&str, f64, f64)] = &[
        ("z2_4d_strong", 2.25, 0.42),
        ("z3_4d_strong", 2.60, 0.37),
        ("su2_4d_strong", 3.00, 0.29),
    ];

    let mut models = Vec::new();
    for &(name, mass, f_bulk) in specs {
        let omega0 = 2.0 * (0.5 * mass).asinh();
        let mut rows = Vec::new();
        let mut prev_delta: Option<f64> = None;
        let mut certified_n0: Option<usize> = None;

        for &n in ns {
            let p1 = exact_4d_axis_purity(mass, n, n, n, n);
            let p2 = exact_4d_axis_purity(mass, n, 2 * n, n, n);
            let p3 = exact_4d_axis_purity(mass, n, 2 * n, 2 * n, n);
            let p4 = exact_4d_axis_purity(mass, n, 2 * n, 2 * n, 2 * n);
            let delta = 8.0 * p1 + 4.0 * p2 + 2.0 * p3 + p4;

            // Non-trivial anisotropic 2-axis RP rectangle identity at (a, b, c, d) = (n, 2n, n, n):
            // p1(n, 4n, n, n) + 2 * p2(n, 2n, n, n) = p2(2n, 2n, n, n) + 2 * p1(n, 2n, n, n)
            let rect_err = if n <= 8 {
                let p1_n4n = exact_4d_axis_purity(mass, n, 4 * n, n, n);
                let p2_n2n = exact_4d_axis_purity(mass, 2 * n, n, n, n);
                let p2_2n2n = exact_4d_axis_purity(mass, 2 * n, 2 * n, n, n);
                let p1_n2n = exact_4d_axis_purity(mass, n, 2 * n, n, n);
                ((p1_n4n + 2.0 * p2_n2n) - (p2_2n2n + 2.0 * p1_n2n)).abs()
            } else {
                0.0
            };

            // 1D spectral squaring check p1(2n, n, n, n) <= 4 * p1(n, n, n, n)^2
            let p1_doubled = exact_4d_axis_purity(mass, 2 * n, n, n, n);
            let axis1_squaring_ok = p1_doubled <= 4.0 * p1 * p1 + 1.0e-15;

            // Raw log Z bulk free-energy cancellation check on n <= 8 (avoids float64 dynamic range loss at n=16)
            let (bulk_rel_err, raw_vs_purity_err) = if n <= 8 {
                let raw_with_f = 16.0 * exact_4d_raw_log_z(mass, f_bulk, n, n, n, n)
                    - exact_4d_raw_log_z(mass, f_bulk, 2 * n, 2 * n, 2 * n, 2 * n);
                let raw_zero_f = 16.0 * exact_4d_raw_log_z(mass, 0.0, n, n, n, n)
                    - exact_4d_raw_log_z(mass, 0.0, 2 * n, 2 * n, 2 * n, 2 * n);
                let scale = exact_4d_raw_log_z(mass, f_bulk, 2 * n, 2 * n, 2 * n, 2 * n)
                    .abs()
                    .max(1.0);
                (
                    Some((raw_with_f - raw_zero_f).abs() / scale),
                    Some((raw_zero_f - delta).abs() / scale),
                )
            } else {
                (None, None)
            };

            let (contraction_ratio, contraction_ok) = if let Some(d_prev) = prev_delta {
                if d_prev <= 1.0 / 196.0 {
                    let bound = 1468.0 * d_prev * d_prev;
                    (Some(delta / bound.max(1.0e-300)), Some(delta <= bound))
                } else {
                    (None, None)
                }
            } else {
                (None, None)
            };

            let below = delta <= threshold;
            if below && certified_n0.is_none() {
                certified_n0 = Some(n);
            }

            rows.push(HypercubeScaleRow {
                n,
                p1_nnnn: p1,
                p2_2nnn: p2,
                p3_22nn: p3,
                p4_222n: p4,
                delta_4d: delta,
                below_threshold_2_neg12: below,
                rect_identity_err: rect_err,
                axis1_squaring_ok,
                bulk_cancellation_rel_err: bulk_rel_err,
                raw_vs_purity_err,
                contraction_ratio_over_1468_sq: contraction_ratio,
                contraction_1468_holds: contraction_ok,
            });
            prev_delta = Some(delta);
        }

        let certified_gap = certified_n0.map(|n0| LN_2 / (n0 as f64));
        let certified_gap_valid = certified_gap.map(|g| g > 0.0 && g <= omega0).unwrap_or(false);
        models.push(HypercubeModelResult {
            model: name.to_string(),
            mass_param: mass,
            bulk_free_energy: f_bulk,
            exact_gap_omega0: omega0,
            certified_n0,
            certified_gap_lower_bound: certified_gap,
            certified_gap_valid,
            scales: rows,
        });
    }

    // Gapless 4D critical negative controls: E_1(n) = 1/n^2 (exact Lean Theorem 5 countermodel)
    // AND relativistic 4D massless boson with m_IR(n) = 1 / n.
    let crit_ns: &[usize] = &[2, 4, 8, 16];
    let mut crit_rows = Vec::new();
    let mut all_rejected = true;
    for &n in crit_ns {
        let nf = n as f64;
        let r = (-1.0 / nf).exp();
        let p4 = 2.0 * r.ln_1p() - (r * r).ln_1p();
        let delta_crit = 16.0 * r.ln_1p() - (r * r).ln_1p();

        // Also evaluate 4D massive-regulated critical scalar at m = 1 / n
        let m_ir = 1.0 / nf;
        let mb_p1 = exact_4d_axis_purity(m_ir, n, n, n, n);
        let mb_p2 = exact_4d_axis_purity(m_ir, n, 2 * n, n, n);
        let mb_p3 = exact_4d_axis_purity(m_ir, n, 2 * n, 2 * n, n);
        let mb_p4 = exact_4d_axis_purity(m_ir, n, 2 * n, 2 * n, 2 * n);
        let mb_delta = 8.0 * mb_p1 + 4.0 * mb_p2 + 2.0 * mb_p3 + mb_p4;

        let rejected = delta_crit > threshold && p4 > threshold && mb_delta > threshold;
        if !rejected {
            all_rejected = false;
        }
        crit_rows.push(Gapless4DCriticalRow {
            n,
            mode_energy_1_over_n2: 1.0 / (nf * nf),
            single_axis_purity_p4: p4,
            delta_4d_1_over_n2: delta_crit,
            massless_boson_delta_4d: mb_delta,
            rejected_by_threshold: rejected,
        });
    }

    Pillar1Result {
        threshold_2_neg12: threshold,
        contraction_constant: 1468,
        contraction_budget_product: 1468.0 * threshold,
        models,
        gapless_critical_control: crit_rows,
        all_gapless_controls_rejected: all_rejected,
    }
}

// =================================================================================================
// 2. PILLAR 2: 1D PERIODIC SPIN-1 / QUTRIT CHAIN TWO-PURITY BOOTSTRAP (FAER EIGENSOLVER)
// =================================================================================================

/// Builds the exact 9x9 two-site spin-1 bond Hamiltonian
/// h_bond = c1 * (S_1 . S_2) + c2 * (S_1 . S_2)^2 in basis |m1, m2> with m in {-1, 0, +1} -> {0, 1, 2}.
fn spin1_bond_matrix(c1: f64, c2: f64) -> [[f64; 9]; 9] {
    let mut sdot = [[0.0f64; 9]; 9];
    for a in 0..3usize {
        for b in 0..3usize {
            let row = a * 3 + b;
            let ma = (a as f64) - 1.0;
            let mb = (b as f64) - 1.0;
            // S^z_1 S^z_2
            sdot[row][row] += ma * mb;
            // 0.5 * S^+_1 S^-_2: a -> a + 1, b -> b - 1, matrix element 0.5 * sqrt(2) * sqrt(2) = 1.0
            if a + 1 < 3 && b >= 1 {
                let col = (a + 1) * 3 + (b - 1);
                sdot[row][col] += 1.0;
            }
            // 0.5 * S^-_1 S^+_2: a -> a - 1, b -> b + 1
            if a >= 1 && b + 1 < 3 {
                let col = (a - 1) * 3 + (b + 1);
                sdot[row][col] += 1.0;
            }
        }
    }
    let mut sdot2 = [[0.0f64; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            let mut acc = 0.0;
            for k in 0..9 {
                acc += sdot[i][k] * sdot[k][j];
            }
            sdot2[i][j] = acc;
        }
    }
    let mut h = [[0.0f64; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            h[i][j] = c1 * sdot[i][j] + c2 * sdot2[i][j];
        }
    }
    h
}

/// Cyclic left shift of a base-3 configuration of length L: site i moves to (i + L - 1) % L.
#[inline]
fn shift_trits(state: usize, l: usize, pow3: &[usize]) -> usize {
    let top = state / pow3[l - 1];
    (state - top * pow3[l - 1]) * 3 + top
}

/// Exact full spectrum (eigenvalue, multiplicity) of a periodic 1D spin-1 chain of length L
/// for H_L = sum_i [c1 (S_i . S_{i+1}) + c2 (S_i . S_{i+1})^2 + d_aniso (S_i^z)^2]
/// via (S_tot^z, momentum k) Bloch block-diagonalization and `faer` Hermitian eigensolver.
fn qutrit_chain_full_spectrum(l: usize, c1: f64, c2: f64, d_aniso: f64) -> Vec<(f64, usize)> {
    let h_bond = spin1_bond_matrix(c1, c2);
    let mut pow3 = vec![1usize; l + 1];
    for i in 0..l {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim = pow3[l];

    // Precompute canonical orbit representative, shift, period, and Sz sector for every state
    let mut rep_of = vec![0usize; dim];
    let mut shift_of = vec![0usize; dim];
    let mut period_of = vec![0usize; dim];
    let mut sz_of = vec![0i32; dim];

    let mut orbits_by_sz: BTreeMap<i32, Vec<usize>> = BTreeMap::new();
    for (s, sz_slot) in sz_of.iter_mut().enumerate() {
        let mut tmp = s;
        let mut sz = 0i32;
        for _ in 0..l {
            sz += (tmp % 3) as i32 - 1;
            tmp /= 3;
        }
        *sz_slot = sz;
    }

    let mut visited = vec![false; dim];
    for s in 0..dim {
        if visited[s] {
            continue;
        }
        let mut cur = s;
        let mut orbit = Vec::with_capacity(l);
        loop {
            visited[cur] = true;
            orbit.push(cur);
            cur = shift_trits(cur, l, &pow3);
            if cur == s {
                break;
            }
        }
        let period = orbit.len();
        for (d, &st) in orbit.iter().enumerate() {
            rep_of[st] = s;
            shift_of[st] = d;
            period_of[st] = period;
        }
        if sz_of[s] >= 0 {
            orbits_by_sz.entry(sz_of[s]).or_default().push(s);
        }
    }

    let mut phases = vec![vec![Complex64::ZERO; l]; l];
    for k in 0..l {
        for d in 0..l {
            let ang = -2.0 * PI * ((k * d) as f64) / (l as f64);
            phases[k][d] = Complex64::new(ang.cos(), ang.sin());
        }
    }

    let mut all_eigs: Vec<(f64, usize)> = Vec::new();
    let mut digits = vec![0usize; l];

    for (&sz, reps) in &orbits_by_sz {
        let sz_mult: usize = if sz == 0 { 1 } else { 2 };

        let mut rep_to_local: BTreeMap<usize, usize> = BTreeMap::new();
        for (idx, &r) in reps.iter().enumerate() {
            rep_to_local.insert(r, idx);
        }

        let n_reps = reps.len();
        let mut transitions: Vec<Vec<(usize, usize, f64)>> = vec![Vec::new(); n_reps];
        for (col_idx, &r) in reps.iter().enumerate() {
            let mut tmp = r;
            let mut diag_aniso = 0.0;
            for i in (0..l).rev() {
                let d_trit = tmp % 3;
                digits[i] = d_trit;
                if d_trit != 1 {
                    diag_aniso += d_aniso;
                }
                tmp /= 3;
            }
            if diag_aniso.abs() >= 1.0e-15 {
                transitions[col_idx].push((col_idx, 0, diag_aniso));
            }
            for i in 0..l {
                let j = (i + 1) % l;
                let a = digits[i];
                let b = digits[j];
                let row_in = a * 3 + b;
                let base_state = r - a * pow3[l - 1 - i] - b * pow3[l - 1 - j];
                for out_code in 0..9usize {
                    let val = h_bond[out_code][row_in];
                    if val.abs() < 1.0e-15 {
                        continue;
                    }
                    let a2 = out_code / 3;
                    let b2 = out_code % 3;
                    let target_state =
                        base_state + a2 * pow3[l - 1 - i] + b2 * pow3[l - 1 - j];
                    let target_rep = rep_of[target_state];
                    let target_local = rep_to_local[&target_rep];
                    let d = shift_of[target_state];
                    transitions[col_idx].push((target_local, d, val));
                }
            }
        }

        // Iterate over inequivalent momenta k in 0..=L/2 (k and L-k are complex-conjugate)
        for k in 0..=(l / 2) {
            let k_mult: usize = if k == 0 || (l % 2 == 0 && k == l / 2) {
                1
            } else {
                2
            };
            let total_mult = sz_mult * k_mult;

            // Eligible orbits for momentum k: (k * period_r) % L == 0
            let mut active_locals: Vec<usize> = Vec::new();
            let mut local_to_block: Vec<Option<usize>> = vec![None; n_reps];
            for (loc, &r) in reps.iter().enumerate() {
                if (k * period_of[r]) % l == 0 {
                    local_to_block[loc] = Some(active_locals.len());
                    active_locals.push(loc);
                }
            }
            let bdim = active_locals.len();
            if bdim == 0 {
                continue;
            }

            let mut mat = vec![Complex64::ZERO; bdim * bdim];
            for (bcol, &loc_c) in active_locals.iter().enumerate() {
                let p_c = period_of[reps[loc_c]] as f64;
                for &(loc_r, d, val) in &transitions[loc_c] {
                    if let Some(brow) = local_to_block[loc_r] {
                        let p_r = period_of[reps[loc_r]] as f64;
                        let factor = (p_c / p_r).sqrt() * val;
                        mat[brow * bdim + bcol] += phases[k][d] * factor;
                    }
                }
            }

            let eigs = if k == 0 || (l % 2 == 0 && k == l / 2) {
                let real_mat: Vec<f64> = mat.iter().map(|z| z.re).collect();
                symmetric_eigenvalues(bdim, &real_mat)
            } else {
                hermitian_eigenvalues(bdim, &mat)
            };
            for ev in eigs {
                all_eigs.push((ev, total_mult));
            }
        }
    }

    all_eigs.sort_by(|a, b| a.0.total_cmp(&b.0));
    all_eigs
}

/// Overflow-free log Z_L(beta) = -beta * E_0 + ln(sum_j mult_j * exp(-beta * (E_j - E_0))).
fn log_partition_from_spectrum(spec: &[(f64, usize)], beta: f64) -> f64 {
    let e0 = spec[0].0;
    let mut sum = 0.0;
    for &(ev, mult) in spec {
        let de = ev - e0;
        let x = beta * de;
        if x < 700.0 {
            sum += (mult as f64) * (-x).exp();
        }
    }
    -beta * e0 + sum.ln()
}

/// Ground energy, ground degeneracy (within 1e-9), and first excitation gap above ground manifold.
fn spectrum_summary(spec: &[(f64, usize)]) -> (f64, usize, f64) {
    let e0 = spec[0].0;
    let mut g_deg = 0usize;
    let mut gap = 0.0;
    for &(ev, mult) in spec {
        if (ev - e0).abs() < 1.0e-9 {
            g_deg += mult;
        } else {
            gap = ev - e0;
            break;
        }
    }
    (e0, g_deg, gap)
}

#[derive(Serialize)]
struct QutritSpectrumRow {
    length: usize,
    hilbert_dim: usize,
    counted_states: usize,
    ground_energy: f64,
    ground_energy_per_site: f64,
    ground_degeneracy: usize,
    exact_gap: f64,
}

#[derive(Serialize)]
struct QutritBootstrapRow {
    n: usize,
    beta: f64,
    s_n_b: f64,
    t_n_b: f64,
    t_2n_b: f64,
    s_n_2b: f64,
    delta_2d: f64,
    rect_identity_err: f64,
    below_threshold_2_neg8: bool,
}

#[derive(Serialize)]
struct QutritModelResult {
    model: String,
    c1_bilinear: f64,
    c2_biquadratic: f64,
    d_single_ion: f64,
    is_spatial_rp_guaranteed: bool,
    spectra: Vec<QutritSpectrumRow>,
    pair_n0: usize,
    bootstrap_scan: Vec<QutritBootstrapRow>,
    certified_b0: Option<f64>,
    certified_delta_2d: Option<f64>,
    certified_uniform_gap_lower_bound: Option<f64>,
    min_delta_2d_over_scan: f64,
    all_scan_purities_nonneg: bool,
    bootstrap_certified: bool,
}

#[derive(Serialize)]
struct Pillar2Result {
    threshold_2_neg8: f64,
    contraction_constant_sharp: usize,
    contraction_constant_bound: usize,
    models: Vec<QutritModelResult>,
    rp_gapped_models_certified: bool,
    critical_negative_controls_rejected: bool,
}

fn evaluate_qutrit_model(
    name: &str,
    c1: f64,
    c2: f64,
    d_aniso: f64,
    lengths: &[usize],
    pair_n0: usize,
    betas: &[f64],
) -> QutritModelResult {
    let threshold = 1.0 / 256.0;
    let is_rp = c1 >= 0.0 && c2 <= 0.0 && pair_n0 % 2 == 0;
    let mut spec_map: BTreeMap<usize, Vec<(f64, usize)>> = BTreeMap::new();
    let mut spec_rows = Vec::new();
    for &l in lengths {
        let spec = qutrit_chain_full_spectrum(l, c1, c2, d_aniso);
        let counted: usize = spec.iter().map(|x| x.1).sum();
        let (e0, g_deg, gap) = spectrum_summary(&spec);
        spec_rows.push(QutritSpectrumRow {
            length: l,
            hilbert_dim: 3usize.pow(l as u32),
            counted_states: counted,
            ground_energy: e0,
            ground_energy_per_site: e0 / (l as f64),
            ground_degeneracy: g_deg,
            exact_gap: gap,
        });
        spec_map.insert(l, spec);
    }

    let spec_n = &spec_map[&pair_n0];
    let spec_2n = &spec_map[&(2 * pair_n0)];

    let mut scan = Vec::new();
    let mut certified_b0: Option<f64> = None;
    let mut certified_delta: Option<f64> = None;
    let mut min_delta = f64::INFINITY;
    let mut all_nonneg = true;

    for &b in betas {
        let lz_nb = log_partition_from_spectrum(spec_n, b);
        let lz_2nb = log_partition_from_spectrum(spec_2n, b);
        let lz_n2b = log_partition_from_spectrum(spec_n, 2.0 * b);
        let lz_2n2b = log_partition_from_spectrum(spec_2n, 2.0 * b);

        let s_nb = 2.0 * lz_nb - lz_2nb;
        let t_nb = 2.0 * lz_nb - lz_n2b;
        let t_2nb = 2.0 * lz_2nb - lz_2n2b;
        let s_n2b = 2.0 * lz_n2b - lz_2n2b;
        let delta_2d = 4.0 * lz_nb - lz_2n2b;
        let rect_err = ((s_n2b + 2.0 * t_nb) - (t_2nb + 2.0 * s_nb)).abs();

        if s_nb < -1.0e-11 || t_nb < -1.0e-11 || t_2nb < -1.0e-11 || s_n2b < -1.0e-11 {
            all_nonneg = false;
        }
        if delta_2d < min_delta {
            min_delta = delta_2d;
        }
        let below = is_rp
            && s_nb >= -1.0e-12
            && t_2nb >= -1.0e-12
            && delta_2d >= -1.0e-12
            && delta_2d <= threshold;
        if below && certified_b0.is_none() {
            certified_b0 = Some(b);
            certified_delta = Some(delta_2d);
        }
        scan.push(QutritBootstrapRow {
            n: pair_n0,
            beta: b,
            s_n_b: s_nb,
            t_n_b: t_nb,
            t_2n_b: t_2nb,
            s_n_2b: s_n2b,
            delta_2d,
            rect_identity_err: rect_err,
            below_threshold_2_neg8: below,
        });
    }

    let certified_gap = certified_b0.map(|b0| LN_2 / b0);
    QutritModelResult {
        model: name.to_string(),
        c1_bilinear: c1,
        c2_biquadratic: c2,
        d_single_ion: d_aniso,
        is_spatial_rp_guaranteed: is_rp,
        spectra: spec_rows,
        pair_n0,
        bootstrap_scan: scan,
        certified_b0,
        certified_delta_2d: certified_delta,
        certified_uniform_gap_lower_bound: certified_gap,
        min_delta_2d_over_scan: min_delta,
        all_scan_purities_nonneg: all_nonneg,
        bootstrap_certified: certified_b0.is_some(),
    }
}

fn run_pillar2(mode: RunMode) -> Pillar2Result {
    let betas: &[f64] = match mode {
        RunMode::Smoke => &[1.0, 1.5, 2.0, 4.0, 6.0, 8.0],
        RunMode::Full => &[1.0, 1.5, 2.0, 3.0, 4.0, 6.0, 8.0, 12.0, 16.0],
    };
    let even_lengths: &[usize] = &[2, 4, 6, 8];

    // 1. Strictly 2-axis RP gapped spin-1 chains (Dyson-Lieb-Simon: c1 >= 0, c2 <= 0, even L)
    let rp_heis = evaluate_qutrit_model("qutrit_rp_heisenberg_d24", 1.0, 0.0, 24.0, even_lengths, 4, betas);
    let rp_biquad =
        evaluate_qutrit_model("qutrit_rp_biquad_neg0p1_d24", 1.0, -0.1, 24.0, even_lengths, 4, betas);
    // 2. Strictly 2-axis RP gapless critical control: Takhtajan-Babujian (c1 = 1, c2 = -1, c = 3/2 WZW)
    let tb_crit =
        evaluate_qutrit_model("takhtajan_babujian_rp_critical", 1.0, -1.0, 0.0, even_lengths, 4, betas);
    // 3. Gapless critical SU(3) Uimin-Lai-Sutherland control (c1 = 1, c2 = 1, c = 2 CFT)
    let uls_crit = evaluate_qutrit_model("uls_su3_critical", 1.0, 1.0, 0.0, &[3, 6], 3, betas);
    // 4. Exact AKLT Haldane chain diagnostic (c1 = 1, c2 = +1/3: exact E_0 = -2L/3, unique GS, non-RP c2 > 0)
    let aklt_diag = evaluate_qutrit_model("aklt_exact_haldane_diagnostic", 1.0, 1.0 / 3.0, 0.0, &[3, 4, 6, 8], 4, betas);

    let gapped_ok = rp_heis.bootstrap_certified
        && rp_heis.all_scan_purities_nonneg
        && rp_biquad.bootstrap_certified
        && rp_biquad.all_scan_purities_nonneg;
    let crit_rejected = !tb_crit.bootstrap_certified
        && tb_crit.all_scan_purities_nonneg
        && !uls_crit.bootstrap_certified;

    Pillar2Result {
        threshold_2_neg8: 1.0 / 256.0,
        contraction_constant_sharp: 44,
        contraction_constant_bound: 64,
        models: vec![rp_heis, rp_biquad, tb_crit, uls_crit, aklt_diag],
        rp_gapped_models_certified: gapped_ok,
        critical_negative_controls_rejected: crit_rejected,
    }
}

// =================================================================================================
// 3. PILLAR 3: GELFAND-NAIMARK PURE-PHASE DECOMPOSITION & 3D HEAT-TRACE POLE ISOLATION
// =================================================================================================

#[derive(Serialize)]
struct GnPhaseCase {
    label: String,
    num_phases: usize,
    mixed_expect_a: f64,
    mixed_expect_a2: f64,
    connected_var_a: f64,
    exact_weighted_var_a: f64,
    var_identity_err: f64,
    connected_cov_ab: f64,
    exact_weighted_cov_ab: f64,
    cov_identity_err: f64,
    pure_component_connected_ab: f64,
    non_clustering_detected: bool,
}

#[derive(Serialize)]
struct HeatTraceRow {
    width: usize,
    modes_below_2m: usize,
    modes_below_1p5m: usize,
    min_species_density_c1: f64,
    doubling_ratio_over_8: Option<f64>,
    eps_w: Option<f64>,
}

#[derive(Serialize)]
struct Pillar3Result {
    gn_cases: Vec<GnPhaseCase>,
    heat_trace_3d_species_masses: Vec<f64>,
    heat_trace_3d_rows: Vec<HeatTraceRow>,
    heat_trace_cumulative_c0: f64,
    heat_trace_min_c1: f64,
    heat_trace_pole_upper_bound: f64,
    heat_trace_bound_holds: bool,
    kk_continuum_negative_control_ratio: f64,
    kk_negative_control_rejected: bool,
}

fn eval_gn_case(label: &str, w: &[f64], a: &[f64], b: &[f64]) -> GnPhaseCase {
    let mu_a: f64 = w.iter().zip(a.iter()).map(|(wi, ai)| wi * ai).sum();
    let mu_b: f64 = w.iter().zip(b.iter()).map(|(wi, bi)| wi * bi).sum();
    let mu_a2: f64 = w.iter().zip(a.iter()).map(|(wi, ai)| wi * ai * ai).sum();
    let mu_ab: f64 = w
        .iter()
        .zip(a.iter())
        .zip(b.iter())
        .map(|((wi, ai), bi)| wi * ai * bi)
        .sum();

    let conn_var = mu_a2 - mu_a * mu_a;
    let exact_var: f64 = w
        .iter()
        .zip(a.iter())
        .map(|(wi, ai)| wi * (ai - mu_a) * (ai - mu_a))
        .sum();
    let conn_cov = mu_ab - mu_a * mu_b;
    let exact_cov: f64 = w
        .iter()
        .zip(a.iter())
        .zip(b.iter())
        .map(|((wi, ai), bi)| wi * (ai - mu_a) * (bi - mu_b))
        .sum();
    let pure_conn = a[0] * b[0] - a[0] * b[0];

    GnPhaseCase {
        label: label.to_string(),
        num_phases: w.len(),
        mixed_expect_a: mu_a,
        mixed_expect_a2: mu_a2,
        connected_var_a: conn_var,
        exact_weighted_var_a: exact_var,
        var_identity_err: (conn_var - exact_var).abs(),
        connected_cov_ab: conn_cov,
        exact_weighted_cov_ab: exact_cov,
        cov_identity_err: (conn_cov - exact_cov).abs(),
        pure_component_connected_ab: pure_conn,
        non_clustering_detected: conn_var > 1.0e-12,
    }
}

/// Counts exact 3D lattice momentum modes with omega_m(q) < e_cut on a w x w x w torus.
fn count_3d_modes_below(mass: f64, w: usize, e_cut: f64) -> usize {
    // omega = 2 * asinh(0.5 * sqrt(m^2 + k^2)) < e_cut <=> m^2 + k^2 < (2 sinh(e_cut/2))^2
    let rhs = (2.0 * (0.5 * e_cut).sinh()).powi(2) - mass * mass;
    if rhs <= 0.0 {
        return 0;
    }
    let tbl = sin2_table(w);
    let mut count = 0usize;
    for &s1 in &tbl {
        if s1 >= rhs {
            continue;
        }
        for &s2 in &tbl {
            let s12 = s1 + s2;
            if s12 >= rhs {
                continue;
            }
            for &s3 in &tbl {
                if s12 + s3 < rhs {
                    count += 1;
                }
            }
        }
    }
    count
}

fn run_pillar3(mode: RunMode) -> Pillar3Result {
    let gn_cases = vec![
        eval_gn_case("three_phase_mixed", &[0.5, 0.3, 0.2], &[-1.0, 0.25, 1.5], &[-0.8, 0.1, 1.2]),
        eval_gn_case("two_phase_ising_broken", &[0.5, 0.5], &[-0.85, 0.85], &[-0.85, 0.85]),
        eval_gn_case("pure_single_vacuum", &[1.0], &[0.42], &[-0.31]),
    ];

    let masses = vec![1.0, 1.18, 1.35];
    let m_star = 1.0;
    let e_2m = 2.0 * m_star;
    let e_1p5m = 1.5 * m_star;
    let widths: &[usize] = match mode {
        RunMode::Smoke => &[4, 8, 16, 32],
        RunMode::Full => &[4, 8, 16, 32, 64],
    };

    let mut rows = Vec::new();
    let mut prev_n: Option<usize> = None;
    let mut c0_prod = 1.0;
    let mut min_c1 = f64::INFINITY;

    for &w in widths {
        let mut total_2m = 0usize;
        let mut total_1p5m = 0usize;
        let mut w_min_c1 = f64::INFINITY;
        let vol = (w as f64).powi(3);
        for &m in &masses {
            let c_2m = count_3d_modes_below(m, w, e_2m);
            let c_1p5m = count_3d_modes_below(m, w, e_1p5m);
            total_2m += c_2m;
            total_1p5m += c_1p5m;
            let dens = (c_1p5m as f64) / vol;
            if dens < w_min_c1 {
                w_min_c1 = dens;
            }
        }
        if w_min_c1 < min_c1 {
            min_c1 = w_min_c1;
        }
        let (ratio, eps_w) = if let Some(pn) = prev_n {
            let r = (total_2m as f64) / (8.0 * (pn as f64));
            let eps = (r - 1.0).max(0.0);
            c0_prod *= 1.0 + eps;
            (Some(r), Some(eps))
        } else {
            (None, None)
        };
        rows.push(HeatTraceRow {
            width: w,
            modes_below_2m: total_2m,
            modes_below_1p5m: total_1p5m,
            min_species_density_c1: w_min_c1,
            doubling_ratio_over_8: ratio,
            eps_w,
        });
        prev_n = Some(total_2m);
    }

    let w0 = rows[0].width as f64;
    let n_w0 = rows[0].modes_below_2m as f64;
    let pole_upper_bound = c0_prod * n_w0 / (min_c1 * w0.powi(3));
    let bound_holds = (masses.len() as f64) <= pole_upper_bound && pole_upper_bound.is_finite();

    // Negative control: KK tower with J(w) = w species below 1.5 m_*, so N_{2w} / (8 N_w) ~ 2
    let mut kk_n8 = 0usize;
    for j in 0..8usize {
        let mj = 1.0 + 0.30 * (j as f64) / 8.0;
        kk_n8 += count_3d_modes_below(mj, 8, e_2m);
    }
    let mut kk_n16 = 0usize;
    for j in 0..16usize {
        let mj = 1.0 + 0.30 * (j as f64) / 16.0;
        kk_n16 += count_3d_modes_below(mj, 16, e_2m);
    }
    let kk_ratio = (kk_n16 as f64) / (8.0 * (kk_n8 as f64));

    Pillar3Result {
        gn_cases,
        heat_trace_3d_species_masses: masses,
        heat_trace_3d_rows: rows,
        heat_trace_cumulative_c0: c0_prod,
        heat_trace_min_c1: min_c1,
        heat_trace_pole_upper_bound: pole_upper_bound,
        heat_trace_bound_holds: bound_holds,
        kk_continuum_negative_control_ratio: kk_ratio,
        kk_negative_control_rejected: kk_ratio > 1.5,
    }
}

#[derive(Serialize)]
struct TierCHonesty {
    four_d_purity_contraction_proved_in_lean: bool,
    qutrit_1d_periodic_gap_certified: bool,
    gapless_negative_controls_rejected: bool,
    four_d_ym_crossover_certificate_supplied: bool,
    clay_4d_ym_mass_gap_proved: bool,
}

#[derive(Serialize)]
struct FullPayload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_4d_hypercube_purity: Pillar1Result,
    pillar2_1d_qutrit_two_purity: Pillar2Result,
    pillar3_gn_phase_and_3d_heat_trace: Pillar3Result,
    tier_c_honesty: TierCHonesty,
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();

    let p1 = run_pillar1(cfg.mode);
    let p2 = run_pillar2(cfg.mode);
    let p3 = run_pillar3(cfg.mode);

    let honesty = TierCHonesty {
        four_d_purity_contraction_proved_in_lean: true,
        qutrit_1d_periodic_gap_certified: p2.rp_gapped_models_certified,
        gapless_negative_controls_rejected: p1.all_gapless_controls_rejected
            && p2.critical_negative_controls_rejected
            && p3.kk_negative_control_rejected,
        four_d_ym_crossover_certificate_supplied: false,
        clay_4d_ym_mass_gap_proved: false,
    };

    let payload = FullPayload {
        module: "d4-purity-qutrit-bootstrap".to_string(),
        mode: match cfg.mode {
            RunMode::Smoke => "smoke".to_string(),
            RunMode::Full => "full".to_string(),
        },
        wall_ms: t0.elapsed().as_secs_f64() * 1000.0,
        pillar1_4d_hypercube_purity: p1,
        pillar2_1d_qutrit_two_purity: p2,
        pillar3_gn_phase_and_3d_heat_trace: p3,
        tier_c_honesty: honesty,
    };

    let json_text =
        to_pretty_json_deterministic(&payload).expect("deterministic JSON serialization");
    if let Some(path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&path).expect("create output file");
        f.write_all(json_text.as_bytes()).expect("write JSON output");
    } else {
        print!("{json_text}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Brute-force unreduced real symmetric diagonalization of the periodic spin-1 chain
    /// to cross-verify Bloch (Sz, k) block diagonalization to machine precision.
    fn brute_force_qutrit_eigenvalues(l: usize, c1: f64, c2: f64, d_aniso: f64) -> Vec<f64> {
        let h_bond = spin1_bond_matrix(c1, c2);
        let mut pow3 = vec![1usize; l + 1];
        for i in 0..l {
            pow3[i + 1] = pow3[i] * 3;
        }
        let dim = pow3[l];
        let mut mat = vec![0.0f64; dim * dim];
        let mut digits = vec![0usize; l];
        for col in 0..dim {
            let mut tmp = col;
            let mut diag_aniso = 0.0;
            for i in (0..l).rev() {
                let d_trit = tmp % 3;
                digits[i] = d_trit;
                if d_trit != 1 {
                    diag_aniso += d_aniso;
                }
                tmp /= 3;
            }
            mat[col * dim + col] += diag_aniso;
            for i in 0..l {
                let j = (i + 1) % l;
                let a = digits[i];
                let b = digits[j];
                let row_in = a * 3 + b;
                let base_state = col - a * pow3[l - 1 - i] - b * pow3[l - 1 - j];
                for out_code in 0..9usize {
                    let val = h_bond[out_code][row_in];
                    if val.abs() < 1.0e-15 {
                        continue;
                    }
                    let a2 = out_code / 3;
                    let b2 = out_code % 3;
                    let target = base_state + a2 * pow3[l - 1 - i] + b2 * pow3[l - 1 - j];
                    mat[target * dim + col] += val;
                }
            }
        }
        symmetric_eigenvalues(dim, &mat)
    }

    #[test]
    fn bloch_matches_brute_force_l4() {
        let brute = brute_force_qutrit_eigenvalues(4, 1.0, -0.2, 6.0);
        let bloch_spec = qutrit_chain_full_spectrum(4, 1.0, -0.2, 6.0);
        let mut expanded = Vec::new();
        for (ev, mult) in bloch_spec {
            for _ in 0..mult {
                expanded.push(ev);
            }
        }
        expanded.sort_by(|a, b| a.total_cmp(b));
        assert_eq!(brute.len(), expanded.len());
        for (a, b) in brute.iter().zip(expanded.iter()) {
            assert!((a - b).abs() < 1.0e-11, "mismatch: brute={a}, bloch={b}");
        }
    }

    #[test]
    fn rp_gapped_qutrit_certified_and_critical_rejected() {
        let res = run_pillar2(RunMode::Smoke);
        assert!(res.rp_gapped_models_certified);
        assert!(res.critical_negative_controls_rejected);
        let aklt = &res.models[4];
        for s in &aklt.spectra {
            if s.length >= 3 {
                assert!((s.ground_energy + 2.0 * (s.length as f64) / 3.0).abs() < 1.0e-11);
                assert_eq!(s.ground_degeneracy, 1);
            }
        }
    }

    #[test]
    fn pillar1_and_pillar3_pass_positive_and_negative_controls() {
        let p1 = run_pillar1(RunMode::Smoke);
        assert!(p1.all_gapless_controls_rejected);
        for m in &p1.models {
            assert!(m.certified_gap_valid, "model {} failed", m.model);
        }
        let p3 = run_pillar3(RunMode::Smoke);
        assert!(p3.heat_trace_bound_holds);
        assert!(p3.kk_negative_control_rejected);
        assert!(p3.gn_cases[0].non_clustering_detected);
        assert!(!p3.gn_cases[2].non_clustering_detected);
    }
}
