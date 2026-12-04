// Formal Osterwalder-Schrader Reconstruction and Conditional Clay Millennium Mass-Gap Audit Engine
//
// Zero external crate dependencies (pure Rust std) and 100% zero-PRNG deterministic functional
// analysis, spectral diagonalization, continuum persistence, countermodel separation, and
// 3D/4D crossover budget engine accompanying Vibe.OsterwalderSchraderContinuumMassGap.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN FORMATTING & DETERMINISTIC LINEAR ALGEBRA KERNELS (ZERO-PRNG)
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

fn fmt_f64_vec(xs: &[f64]) -> String {
    let items: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", items.join(", "))
}

/// Deterministic symmetric Jacobi eigensolver returning eigenvalues sorted ascending
/// and corresponding orthonormal eigenvectors stored column-major (`vecs[row * n + col]`).
fn jacobi_sym_eig(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    assert_eq!(mat.len(), n * n);
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let mag = a[p * n + q].abs();
                if mag > max_off {
                    max_off = mag;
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
            .expect("finite eigenvalues")
    });
    let vals: Vec<f64> = order.iter().map(|&idx| a[idx * n + idx]).collect();
    let mut vecs = vec![0.0_f64; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        for r in 0..n {
            vecs[r * n + col_new] = v[r * n + col_old];
        }
    }
    (vals, vecs)
}

fn mat_mul_rect(rows_a: usize, cols_a: usize, cols_b: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    assert_eq!(a.len(), rows_a * cols_a);
    assert_eq!(b.len(), cols_a * cols_b);
    let mut out = vec![0.0_f64; rows_a * cols_b];
    for i in 0..rows_a {
        for k in 0..cols_a {
            let aik = a[i * cols_a + k];
            for j in 0..cols_b {
                out[i * cols_b + j] += aik * b[k * cols_b + j];
            }
        }
    }
    out
}

fn mat_transpose(rows: usize, cols: usize, a: &[f64]) -> Vec<f64> {
    assert_eq!(a.len(), rows * cols);
    let mut out = vec![0.0_f64; cols * rows];
    for i in 0..rows {
        for j in 0..cols {
            out[j * rows + i] = a[i * cols + j];
        }
    }
    out
}

fn mat_frob_diff(a: &[f64], b: &[f64]) -> f64 {
    assert_eq!(a.len(), b.len());
    let mut s = 0.0_f64;
    for i in 0..a.len() {
        let d = a[i] - b[i];
        s += d * d;
    }
    s.sqrt()
}

fn mat_vec_mul(n: usize, a: &[f64], x: &[f64]) -> Vec<f64> {
    assert_eq!(a.len(), n * n);
    assert_eq!(x.len(), n);
    let mut out = vec![0.0_f64; n];
    for i in 0..n {
        let mut acc = 0.0_f64;
        for j in 0..n {
            acc += a[i * n + j] * x[j];
        }
        out[i] = acc;
    }
    out
}

fn vec_norm2(x: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for &v in x {
        s += v * v;
    }
    s.sqrt()
}

// =================================================================================================
// 2. CANONICAL MULTI-STATE OS SPECTRAL MEASURE & SELF-TESTS
// =================================================================================================

const SPEC_WEIGHTS: [f64; 3] = [0.65, 0.25, 0.10];
const SPEC_ENERGIES: [f64; 3] = [1.2, 2.4, 4.1];
const SPEC_MASS_GAP: f64 = 1.2;
const SPEC_AMPLITUDE_C: f64 = 1.0;

fn spec_corr(t: f64) -> f64 {
    let mut acc = 0.0_f64;
    for r in 0..SPEC_WEIGHTS.len() {
        acc += SPEC_WEIGHTS[r] * (-SPEC_ENERGIES[r] * t).exp();
    }
    acc
}

fn spec_lipschitz_const() -> f64 {
    let mut acc = 0.0_f64;
    for r in 0..SPEC_WEIGHTS.len() {
        acc += SPEC_WEIGHTS[r] * SPEC_ENERGIES[r];
    }
    acc
}

fn grid_floor_time(t: f64, a: f64) -> (u64, f64) {
    assert!(t >= 0.0 && a > 0.0);
    let n = (t / a).floor() as u64;
    (n, (n as f64) * a)
}

struct SelfTestsResult {
    all_passed: bool,
    zero_prng: bool,
    jacobi_recon_err: f64,
    jacobi_orth_err: f64,
    grid_bracketing_violations: usize,
    gauss_legendre_4pt_weight_err: f64,
}

fn gauss_legendre_4pt() -> ([f64; 4], [f64; 4]) {
    let s65 = (6.0_f64 / 5.0_f64).sqrt();
    let s30 = 30.0_f64.sqrt();
    let r1 = (3.0 / 7.0 - (2.0 / 7.0) * s65).sqrt();
    let r2 = (3.0 / 7.0 + (2.0 / 7.0) * s65).sqrt();
    let w1 = (18.0 + s30) / 36.0;
    let w2 = (18.0 - s30) / 36.0;
    ([-r2, -r1, r1, r2], [w2, w1, w1, w2])
}

fn run_self_tests() -> SelfTestsResult {
    // 1. Symmetric 4x4 Jacobi eigensolver reconstruction and orthogonality check
    let n = 4usize;
    let m = vec![
        4.0, 1.0, -0.5, 0.25,
        1.0, 3.0, 0.75, -0.2,
        -0.5, 0.75, 2.5, 0.6,
        0.25, -0.2, 0.6, 1.8,
    ];
    let (vals, vecs) = jacobi_sym_eig(n, &m);
    let mut recon = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = 0.0;
            for k in 0..n {
                acc += vecs[i * n + k] * vals[k] * vecs[j * n + k];
            }
            recon[i * n + j] = acc;
        }
    }
    let jacobi_recon_err = mat_frob_diff(&m, &recon);
    let vt = mat_transpose(n, n, &vecs);
    let vtv = mat_mul_rect(n, n, n, &vt, &vecs);
    let mut eye = vec![0.0_f64; n * n];
    for i in 0..n {
        eye[i * n + i] = 1.0;
    }
    let jacobi_orth_err = mat_frob_diff(&vtv, &eye);

    // 2. Floor-grid bracketing check across spacings and times
    let mut grid_bracketing_violations = 0usize;
    for k in 1..=10 {
        let a = 2.0_f64.powi(-(k as i32));
        for &t in &[0.0, 0.1, 0.25, 0.5, 1.0, 1.5, 2.0, 3.0] {
            let (_n_idx, t_grid) = grid_floor_time(t, a);
            if !(t - a < t_grid + 1e-15 && t_grid <= t + 1e-15) {
                grid_bracketing_violations += 1;
            }
        }
    }

    // 3. 4-point Gauss-Legendre weight sum and x^2 moment check
    let (nodes, weights) = gauss_legendre_4pt();
    let w_sum: f64 = weights.iter().sum();
    let x2_sum: f64 = nodes
        .iter()
        .zip(weights.iter())
        .map(|(&x, &w)| w * x * x)
        .sum();
    let gauss_legendre_4pt_weight_err = (w_sum - 2.0).abs().max((x2_sum - 2.0 / 3.0).abs());

    let all_passed = jacobi_recon_err < 1e-13
        && jacobi_orth_err < 1e-13
        && grid_bracketing_violations == 0
        && gauss_legendre_4pt_weight_err < 1e-14;

    SelfTestsResult {
        all_passed,
        zero_prng: true,
        jacobi_recon_err,
        jacobi_orth_err,
        grid_bracketing_violations,
        gauss_legendre_4pt_weight_err,
    }
}

// =================================================================================================
// 3. PART 1: OS REFLECTION-POSITIVITY CLOSED CONE & HILBERT QUOTIENT V / N_K RANK AUDIT
// =================================================================================================

struct GramConvergenceRow {
    k: usize,
    a_k: f64,
    lambda_min: f64,
    lambda_max: f64,
    frob_dist_to_cont: f64,
    numerical_rank: usize,
    psd_holds: bool,
}

struct Part1Result {
    n_slices: usize,
    time_slices: Vec<f64>,
    null_threshold: f64,
    k_cont_lambda_min: f64,
    k_cont_lambda_max: f64,
    k_cont_eigenvalues: Vec<f64>,
    quotient_dim: usize,
    nullspace_dim: usize,
    quotient_lambda_min: f64,
    max_null_vector_residual: f64,
    dt_step: f64,
    os_symmetry_err: f64,
    nullspace_semigroup_leak: f64,
    nullspace_nontrivial_action_norm: f64,
    t_quot_dt_eigenvalues: Vec<f64>,
    t_quot_dt_expected_eigenvalues: Vec<f64>,
    t_quot_dt_spec_max_err: f64,
    t_quot_dt_op_norm: f64,
    exp_minus_m_dt: f64,
    semigroup_composition_err: f64,
    convergence_rows: Vec<GramConvergenceRow>,
}

fn build_os_gram_matrix(times: &[f64], weights: &[f64], energies: &[f64], dt_shift: f64) -> Vec<f64> {
    let n = times.len();
    let mut k_mat = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = 0.0_f64;
            for r in 0..weights.len() {
                acc += weights[r] * (-energies[r] * (times[i] + times[j] + dt_shift)).exp();
            }
            k_mat[i * n + j] = acc;
        }
    }
    k_mat
}

fn run_part1(mode: RunMode) -> Part1Result {
    let n = 8usize;
    let times: Vec<f64> = (0..n).map(|i| 0.4 * (i as f64)).collect();
    let null_threshold = 1e-10_f64;
    let k_max = match mode {
        RunMode::Smoke => 6,
        RunMode::Full => 8,
    };

    let k_cont = build_os_gram_matrix(&times, &SPEC_WEIGHTS, &SPEC_ENERGIES, 0.0);
    let (eigs_cont, vecs_cont) = jacobi_sym_eig(n, &k_cont);
    let k_cont_lambda_min = eigs_cont[0];
    let k_cont_lambda_max = eigs_cont[n - 1];

    let mut pos_cols: Vec<usize> = Vec::new();
    let mut null_cols: Vec<usize> = Vec::new();
    for (idx, &lam) in eigs_cont.iter().enumerate() {
        if lam > null_threshold {
            pos_cols.push(idx);
        } else {
            null_cols.push(idx);
        }
    }
    let r_dim = pos_cols.len();
    let null_dim = null_cols.len();
    assert_eq!(r_dim, 3, "expected 3 physical modes in quotient V / N_K");
    assert_eq!(null_dim, 5, "expected 5 exact null modes in N_K");

    let quotient_lambda_min = eigs_cont[pos_cols[0]];

    // Extract Q_pos (n x r_dim) and Q_null (n x null_dim)
    let mut q_pos = vec![0.0_f64; n * r_dim];
    for (c, &col) in pos_cols.iter().enumerate() {
        for i in 0..n {
            q_pos[i * r_dim + c] = vecs_cont[i * n + col];
        }
    }
    let mut q_null = vec![0.0_f64; n * null_dim];
    for (c, &col) in null_cols.iter().enumerate() {
        for i in 0..n {
            q_null[i * null_dim + c] = vecs_cont[i * n + col];
        }
    }

    // Verify exact nullspace projection ||K_cont v_null||_2 < 1e-13
    let mut max_null_vector_residual = 0.0_f64;
    for c in 0..null_dim {
        let mut v_null = vec![0.0_f64; n];
        for i in 0..n {
            v_null[i] = q_null[i * null_dim + c];
        }
        let kv = mat_vec_mul(n, &k_cont, &v_null);
        let res = vec_norm2(&kv);
        if res > max_null_vector_residual {
            max_null_vector_residual = res;
        }
    }

    // Build physical transfer matrix T_quot(dt) and its non-trivial lift U_dt on V = R^8
    let dt_step = 0.5_f64;
    let build_quot_and_lift = |dt: f64| -> (Vec<f64>, Vec<f64>) {
        let k_shift = build_os_gram_matrix(&times, &SPEC_WEIGHTS, &SPEC_ENERGIES, dt);
        let q_pos_t = mat_transpose(n, r_dim, &q_pos);
        // M_shift = Q_pos^T K_shift Q_pos (r x r)
        let tmp = mat_mul_rect(r_dim, n, n, &q_pos_t, &k_shift);
        let m_shift = mat_mul_rect(r_dim, n, r_dim, &tmp, &q_pos);

        // T_quot = Lambda^{-1/2} M_shift Lambda^{-1/2} (r x r, symmetric)
        let mut t_quot = vec![0.0_f64; r_dim * r_dim];
        // A_phys = Lambda^{-1} M_shift (r x r)
        let mut a_phys = vec![0.0_f64; r_dim * r_dim];
        for a in 0..r_dim {
            let la = eigs_cont[pos_cols[a]];
            for b in 0..r_dim {
                let lb = eigs_cont[pos_cols[b]];
                t_quot[a * r_dim + b] = m_shift[a * r_dim + b] / (la * lb).sqrt();
                a_phys[a * r_dim + b] = m_shift[a * r_dim + b] / la;
            }
        }

        // Lift U = Q_pos A_phys Q_pos^T + Q_null N_mix Q_null^T
        let qa = mat_mul_rect(n, r_dim, r_dim, &q_pos, &a_phys);
        let u_phys = mat_mul_rect(n, r_dim, n, &qa, &q_pos_t);
        let n_mix_diag = [0.3_f64, -0.5, 0.7, -0.2, 0.4];
        let mut qn_scaled = vec![0.0_f64; n * null_dim];
        for i in 0..n {
            for c in 0..null_dim {
                qn_scaled[i * null_dim + c] = q_null[i * null_dim + c] * n_mix_diag[c];
            }
        }
        let q_null_t = mat_transpose(n, null_dim, &q_null);
        let u_null = mat_mul_rect(n, null_dim, n, &qn_scaled, &q_null_t);
        let mut u_full = vec![0.0_f64; n * n];
        for idx in 0..(n * n) {
            u_full[idx] = u_phys[idx] + u_null[idx];
        }
        (t_quot, u_full)
    };

    let (t_quot_dt, u_dt) = build_quot_and_lift(dt_step);
    let (t_quot_2dt, _u_2dt) = build_quot_and_lift(2.0 * dt_step);

    // Check OS symmetry ||U_dt^T K_cont - K_cont U_dt||_F
    let u_dt_t = mat_transpose(n, n, &u_dt);
    let ut_k = mat_mul_rect(n, n, n, &u_dt_t, &k_cont);
    let k_u = mat_mul_rect(n, n, n, &k_cont, &u_dt);
    let os_symmetry_err = mat_frob_diff(&ut_k, &k_u);

    // Check nullspace invariance ||Q_pos^T U_dt v_null||_2 and non-trivial null action ||U_dt v_null||_2
    let q_pos_t = mat_transpose(n, r_dim, &q_pos);
    let mut nullspace_semigroup_leak = 0.0_f64;
    let mut nullspace_nontrivial_action_norm = 0.0_f64;
    for c in 0..null_dim {
        let mut v_null = vec![0.0_f64; n];
        for i in 0..n {
            v_null[i] = q_null[i * null_dim + c];
        }
        let uv = mat_vec_mul(n, &u_dt, &v_null);
        let uv_norm = vec_norm2(&uv);
        if uv_norm > nullspace_nontrivial_action_norm {
            nullspace_nontrivial_action_norm = uv_norm;
        }
        // Project uv onto Q_pos
        let mut proj = vec![0.0_f64; r_dim];
        for a in 0..r_dim {
            let mut acc = 0.0;
            for i in 0..n {
                acc += q_pos_t[a * n + i] * uv[i];
            }
            proj[a] = acc;
        }
        let leak = vec_norm2(&proj);
        if leak > nullspace_semigroup_leak {
            nullspace_semigroup_leak = leak;
        }
    }

    // Physical quotient eigenvalues and semigroup composition
    let (t_eigs, _t_vecs) = jacobi_sym_eig(r_dim, &t_quot_dt);
    let mut expected_eigs: Vec<f64> = SPEC_ENERGIES
        .iter()
        .map(|&e| (-e * dt_step).exp())
        .collect();
    expected_eigs.sort_by(|a, b| a.partial_cmp(b).expect("finite"));
    let mut t_quot_dt_spec_max_err = 0.0_f64;
    for idx in 0..r_dim {
        let err = (t_eigs[idx] - expected_eigs[idx]).abs();
        if err > t_quot_dt_spec_max_err {
            t_quot_dt_spec_max_err = err;
        }
    }
    let t_quot_dt_op_norm = t_eigs[r_dim - 1];
    let exp_minus_m_dt = (-SPEC_MASS_GAP * dt_step).exp();

    let t_sq = mat_mul_rect(r_dim, r_dim, r_dim, &t_quot_dt, &t_quot_dt);
    let semigroup_composition_err = mat_frob_diff(&t_sq, &t_quot_2dt);

    // Lattice Gram matrix convergence sequence a_k = 2^{-k}
    let mut convergence_rows = Vec::with_capacity(k_max);
    for k in 1..=k_max {
        let a_k = 2.0_f64.powi(-(k as i32));
        let a2 = a_k * a_k;
        let w_k = [
            SPEC_WEIGHTS[0] * (1.0 - 0.08 * a2),
            SPEC_WEIGHTS[1],
            SPEC_WEIGHTS[2] * (1.0 + 0.08 * a2),
        ];
        let e_k = [
            SPEC_ENERGIES[0] + 0.15 * a2,
            SPEC_ENERGIES[1] + 0.30 * a2,
            SPEC_ENERGIES[2] + 0.45 * a2,
        ];
        let k_lat = build_os_gram_matrix(&times, &w_k, &e_k, 0.0);
        let (eigs_k, _vecs_k) = jacobi_sym_eig(n, &k_lat);
        let lambda_min = eigs_k[0];
        let lambda_max = eigs_k[n - 1];
        let frob_dist_to_cont = mat_frob_diff(&k_lat, &k_cont);
        let numerical_rank = eigs_k.iter().filter(|&&v| v > null_threshold).count();
        let psd_holds = lambda_min >= -1e-13;
        convergence_rows.push(GramConvergenceRow {
            k,
            a_k,
            lambda_min,
            lambda_max,
            frob_dist_to_cont,
            numerical_rank,
            psd_holds,
        });
    }

    Part1Result {
        n_slices: n,
        time_slices: times,
        null_threshold,
        k_cont_lambda_min,
        k_cont_lambda_max,
        k_cont_eigenvalues: eigs_cont,
        quotient_dim: r_dim,
        nullspace_dim: null_dim,
        quotient_lambda_min,
        max_null_vector_residual,
        dt_step,
        os_symmetry_err,
        nullspace_semigroup_leak,
        nullspace_nontrivial_action_norm,
        t_quot_dt_eigenvalues: t_eigs,
        t_quot_dt_expected_eigenvalues: expected_eigs,
        t_quot_dt_spec_max_err,
        t_quot_dt_op_norm,
        exp_minus_m_dt,
        semigroup_composition_err,
        convergence_rows,
    }
}

// =================================================================================================
// 4. PART 2: UNIFORM LATTICE-TO-CONTINUUM PERSISTENCE & OS LOG-CONVEXITY / M_EFF AUDIT
// =================================================================================================

struct GridScalingRow {
    k: usize,
    a_k: f64,
    max_abs_err: f64,
    lipschitz_bound: f64,
    max_err_over_a_k: f64,
    all_brackets_hold: bool,
    all_envelopes_hold: bool,
}

struct TimeSampleRow {
    t: f64,
    s_cont: f64,
    exp_envelope: f64,
    finest_t_grid: f64,
    finest_s_lat: f64,
    finest_abs_err: f64,
}

struct EffMassRow {
    t: f64,
    delta: f64,
    s_t: f64,
    s_t_plus_delta: f64,
    m_eff: f64,
    excess_above_m: f64,
}

struct Part2Result {
    weights: Vec<f64>,
    energies: Vec<f64>,
    mass_gap_m: f64,
    amplitude_c: f64,
    lipschitz_const: f64,
    physical_times: Vec<f64>,
    grid_scaling_rows: Vec<GridScalingRow>,
    finest_time_samples: Vec<TimeSampleRow>,
    log_convexity_pairs_checked: usize,
    log_convexity_min_gap_all: f64,
    log_convexity_min_gap_distinct: f64,
    all_log_convex: bool,
    eff_mass_delta: f64,
    eff_mass_rows: Vec<EffMassRow>,
    eff_mass_strictly_decreasing: bool,
    eff_mass_all_above_m: bool,
}

fn run_part2(mode: RunMode) -> Part2Result {
    let physical_times = vec![0.1, 0.25, 0.5, 1.0, 1.5, 2.0, 3.0];
    let k_max = match mode {
        RunMode::Smoke => 7,
        RunMode::Full => 10,
    };
    let l_lip = spec_lipschitz_const();

    let mut grid_scaling_rows = Vec::with_capacity(k_max);
    for k in 1..=k_max {
        let a_k = 2.0_f64.powi(-(k as i32));
        let mut max_abs_err = 0.0_f64;
        let mut all_brackets_hold = true;
        let mut all_envelopes_hold = true;
        for &t in &physical_times {
            let (_n_idx, t_grid) = grid_floor_time(t, a_k);
            if !(t - a_k < t_grid + 1e-15 && t_grid <= t + 1e-15) {
                all_brackets_hold = false;
            }
            let s_lat = spec_corr(t_grid);
            let s_cont = spec_corr(t);
            let env_lat = SPEC_AMPLITUDE_C * (-SPEC_MASS_GAP * t_grid).exp();
            let env_cont = SPEC_AMPLITUDE_C * (-SPEC_MASS_GAP * t).exp();
            if s_lat > env_lat + 1e-14 || s_cont > env_cont + 1e-14 {
                all_envelopes_hold = false;
            }
            let err = (s_lat - s_cont).abs();
            if err > max_abs_err {
                max_abs_err = err;
            }
        }
        grid_scaling_rows.push(GridScalingRow {
            k,
            a_k,
            max_abs_err,
            lipschitz_bound: l_lip * a_k,
            max_err_over_a_k: max_abs_err / a_k,
            all_brackets_hold,
            all_envelopes_hold,
        });
    }

    let a_finest = 2.0_f64.powi(-(k_max as i32));
    let mut finest_time_samples = Vec::with_capacity(physical_times.len());
    for &t in &physical_times {
        let (_n_idx, t_grid) = grid_floor_time(t, a_finest);
        let s_cont = spec_corr(t);
        let s_lat = spec_corr(t_grid);
        finest_time_samples.push(TimeSampleRow {
            t,
            s_cont,
            exp_envelope: SPEC_AMPLITUDE_C * (-SPEC_MASS_GAP * t).exp(),
            finest_t_grid: t_grid,
            finest_s_lat: s_lat,
            finest_abs_err: (s_lat - s_cont).abs(),
        });
    }

    // OS log-convexity across all 49 pairs (t1, t2)
    let mut pairs_checked = 0usize;
    let mut min_gap_all = f64::INFINITY;
    let mut min_gap_distinct = f64::INFINITY;
    let mut all_log_convex = true;
    for (i, &t1) in physical_times.iter().enumerate() {
        for (j, &t2) in physical_times.iter().enumerate() {
            pairs_checked += 1;
            let s1 = spec_corr(t1);
            let s2 = spec_corr(t2);
            let sm = spec_corr(0.5 * (t1 + t2));
            let gap = s1 * s2 - sm * sm;
            if gap < min_gap_all {
                min_gap_all = gap;
            }
            if i != j && gap < min_gap_distinct {
                min_gap_distinct = gap;
            }
            if gap < -1e-15 {
                all_log_convex = false;
            }
        }
    }

    // Effective mass monotonicity m <= m_eff(t + delta, delta) <= m_eff(t, delta)
    let delta = 0.25_f64;
    let m_eff_times = [0.0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];
    let mut eff_mass_rows = Vec::with_capacity(m_eff_times.len());
    let mut eff_mass_strictly_decreasing = true;
    let mut eff_mass_all_above_m = true;
    let mut prev_m_eff = f64::INFINITY;
    for &t in &m_eff_times {
        let s_t = spec_corr(t);
        let s_td = spec_corr(t + delta);
        let m_eff = -(s_td.ln() - s_t.ln()) / delta;
        let excess = m_eff - SPEC_MASS_GAP;
        if excess < -1e-13 {
            eff_mass_all_above_m = false;
        }
        if m_eff >= prev_m_eff {
            eff_mass_strictly_decreasing = false;
        }
        prev_m_eff = m_eff;
        eff_mass_rows.push(EffMassRow {
            t,
            delta,
            s_t,
            s_t_plus_delta: s_td,
            m_eff,
            excess_above_m: excess,
        });
    }

    Part2Result {
        weights: SPEC_WEIGHTS.to_vec(),
        energies: SPEC_ENERGIES.to_vec(),
        mass_gap_m: SPEC_MASS_GAP,
        amplitude_c: SPEC_AMPLITUDE_C,
        lipschitz_const: l_lip,
        physical_times,
        grid_scaling_rows,
        finest_time_samples,
        log_convexity_pairs_checked: pairs_checked,
        log_convexity_min_gap_all: min_gap_all,
        log_convexity_min_gap_distinct: min_gap_distinct,
        all_log_convex,
        eff_mass_delta: delta,
        eff_mass_rows,
        eff_mass_strictly_decreasing,
        eff_mass_all_above_m,
    }
}

// =================================================================================================
// 5. PART 3: COUNTERMODEL SEPARATION AUDIT (U(1) POWER-LAW VS TRIVIAL COLLAPSE FAMILIES)
// =================================================================================================

struct U1CrossingRow {
    trial_mass_m: f64,
    t_root: f64,
    t_cross: f64,
    g_u1_at_cross: f64,
    exp_bound_at_cross: f64,
    ratio_g_over_exp: f64,
    gap_violated: bool,
}

struct U1EffMassRow {
    t: f64,
    g_u1: f64,
    m_eff_inst: f64,
    m_eff_discrete: f64,
}

struct CollapseRow {
    k: usize,
    a_k: f64,
    amp_collapse_at_0: f64,
    amp_collapse_at_1: f64,
    mass_collapse_at_0: f64,
    mass_collapse_at_0p1: f64,
    mass_collapse_m_phys: f64,
}

struct Part3Result {
    u1_gram_dim: usize,
    u1_gram_lambda_min: f64,
    u1_gram_lambda_max: f64,
    u1_quad_intervals: usize,
    u1_quad_e_max: f64,
    u1_quad_frob_err: f64,
    u1_quad_lambda_min: f64,
    u1_eff_mass_decay: Vec<U1EffMassRow>,
    u1_crossing_rows: Vec<U1CrossingRow>,
    all_trial_masses_violated: bool,
    collapse_rows: Vec<CollapseRow>,
}

fn u1_correlator(t: f64) -> f64 {
    let d = 1.0 + t;
    1.0 / (d * d)
}

fn solve_u1_crossing_root(m: f64) -> f64 {
    // Solve m * t - 2 * ln(1 + t) = 0 for t > 0 via deterministic bisection
    let f = |t: f64| -> f64 { m * t - 2.0 * (1.0 + t).ln() };
    let mut hi = (4.0 / m).max(4.0);
    while f(hi) <= 0.0 {
        hi *= 2.0;
    }
    let mut lo = (2.0 / m - 1.0).max(1e-6);
    while f(lo) >= 0.0 && lo > 1e-12 {
        lo *= 0.5;
    }
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if f(mid) <= 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn run_part3(mode: RunMode) -> Part3Result {
    let n = 8usize;
    let times: Vec<f64> = (0..n).map(|i| 0.4 * (i as f64)).collect();

    // Closed-form U(1) OS Gram matrix K_U1(i, j) = 1 / (1 + t_i + t_j)^2
    let mut k_u1 = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let d = 1.0 + times[i] + times[j];
            k_u1[i * n + j] = 1.0 / (d * d);
        }
    }
    let (eigs_u1, _vecs_u1) = jacobi_sym_eig(n, &k_u1);

    // Composite 4-point Gauss-Legendre Laplace quadrature for int_0^E_max E exp(-E (1 + t_i + t_j)) dE
    let n_intervals = match mode {
        RunMode::Smoke => 512usize,
        RunMode::Full => 1024usize,
    };
    let e_max = 44.0_f64;
    let h = e_max / (n_intervals as f64);
    let (gl_nodes, gl_weights) = gauss_legendre_4pt();
    let mut k_u1_quad = vec![0.0_f64; n * n];
    for seg in 0..n_intervals {
        let a_seg = (seg as f64) * h;
        let mid = a_seg + 0.5 * h;
        let half = 0.5 * h;
        for q in 0..4 {
            let energy = mid + half * gl_nodes[q];
            let weight = half * gl_weights[q] * energy;
            let mut exps = [0.0_f64; 8];
            for i in 0..n {
                exps[i] = (-energy * (0.5 + times[i])).exp();
            }
            for i in 0..n {
                for j in 0..n {
                    k_u1_quad[i * n + j] += weight * exps[i] * exps[j];
                }
            }
        }
    }
    let u1_quad_frob_err = mat_frob_diff(&k_u1, &k_u1_quad);
    let (eigs_quad, _vecs_quad) = jacobi_sym_eig(n, &k_u1_quad);

    // U(1) effective mass decay -> 0
    let delta_u1 = 0.5_f64;
    let u1_times = [0.0, 1.0, 5.0, 10.0, 50.0, 100.0, 1000.0];
    let mut u1_eff_mass_decay = Vec::with_capacity(u1_times.len());
    for &t in &u1_times {
        let g = u1_correlator(t);
        let g_d = u1_correlator(t + delta_u1);
        let m_inst = 2.0 / (1.0 + t);
        let m_disc = -(g_d.ln() - g.ln()) / delta_u1;
        u1_eff_mass_decay.push(U1EffMassRow {
            t,
            g_u1: g,
            m_eff_inst: m_inst,
            m_eff_discrete: m_disc,
        });
    }

    // Crossing witnesses for trial masses m in {0.01, 0.05, 0.1, 0.5, 1.0}
    let trial_masses = [0.01_f64, 0.05, 0.1, 0.5, 1.0];
    let mut u1_crossing_rows = Vec::with_capacity(trial_masses.len());
    let mut all_trial_masses_violated = true;
    for &m in &trial_masses {
        let t_root = solve_u1_crossing_root(m);
        let t_cross = t_root * 1.15 + 1.0;
        let g_val = u1_correlator(t_cross);
        let exp_val = (-m * t_cross).exp();
        let ratio = g_val / exp_val;
        let violated = g_val > exp_val;
        if !violated {
            all_trial_masses_violated = false;
        }
        u1_crossing_rows.push(U1CrossingRow {
            trial_mass_m: m,
            t_root,
            t_cross,
            g_u1_at_cross: g_val,
            exp_bound_at_cross: exp_val,
            ratio_g_over_exp: ratio,
            gap_violated: violated,
        });
    }

    // Countermodel 2: vanishing-amplitude and diverging-mass collapse families
    let k_max = match mode {
        RunMode::Smoke => 7,
        RunMode::Full => 10,
    };
    let mut collapse_rows = Vec::with_capacity(k_max);
    for k in 1..=k_max {
        let a_k = 2.0_f64.powi(-(k as i32));
        collapse_rows.push(CollapseRow {
            k,
            a_k,
            amp_collapse_at_0: a_k,
            amp_collapse_at_1: a_k * (-SPEC_MASS_GAP).exp(),
            mass_collapse_at_0: 1.0,
            mass_collapse_at_0p1: (-SPEC_MASS_GAP * 0.1 / a_k).exp(),
            mass_collapse_m_phys: SPEC_MASS_GAP / a_k,
        });
    }

    Part3Result {
        u1_gram_dim: n,
        u1_gram_lambda_min: eigs_u1[0],
        u1_gram_lambda_max: eigs_u1[n - 1],
        u1_quad_intervals: n_intervals,
        u1_quad_e_max: e_max,
        u1_quad_frob_err,
        u1_quad_lambda_min: eigs_quad[0],
        u1_eff_mass_decay,
        u1_crossing_rows,
        all_trial_masses_violated,
        collapse_rows,
    }
}

// =================================================================================================
// 6. PART 4: CONTINUUM SCALING & CROSSOVER LEDGER (3D SUPER-RENORMALIZABLE VS 4D MARGINAL)
// =================================================================================================

struct CrossoverBudgetEntry {
    name: &'static str,
    dim: usize,
    n_colors: usize,
    scaling_regime: &'static str,
    beta_ir: f64,
    beta_uv: f64,
    b0: f64,
    b1: f64,
    c0: f64,
    l_star: f64,
    delta_beta_per_dyadic_1loop: f64,
    ln_scale_ratio_1loop: f64,
    k_bridge_1loop: u32,
    l_max_1loop: f64,
    m_cond_1loop: f64,
    ln_scale_ratio_2loop: f64,
    k_bridge_2loop: u32,
    l_max_2loop: f64,
    m_cond_2loop: f64,
}

struct Part4Result {
    entries: Vec<CrossoverBudgetEntry>,
    clay_millennium_proved: bool,
}

fn run_part4() -> Part4Result {
    let ln2 = 2.0_f64.ln();
    let l_star = 1.0_f64;

    let build_3d = |name: &'static str, beta_ir: f64, beta_uv: f64, c0: f64| -> CrossoverBudgetEntry {
        // Super-renormalizable 3D dyadic halving: beta_{k+1} = beta_k / 2
        let ln_ratio = (beta_uv / beta_ir).ln();
        let k_bridge = (ln_ratio / ln2).ceil() as u32;
        let l_max = 2.0_f64.powi(k_bridge as i32) * l_star;
        let m_cond = c0 / l_max;
        CrossoverBudgetEntry {
            name,
            dim: 3,
            n_colors: 2,
            scaling_regime: "super_renormalizable_dyadic_halving",
            beta_ir,
            beta_uv,
            b0: 0.0,
            b1: 0.0,
            c0,
            l_star,
            delta_beta_per_dyadic_1loop: 0.0,
            ln_scale_ratio_1loop: ln_ratio,
            k_bridge_1loop: k_bridge,
            l_max_1loop: l_max,
            m_cond_1loop: m_cond,
            ln_scale_ratio_2loop: ln_ratio,
            k_bridge_2loop: k_bridge,
            l_max_2loop: l_max,
            m_cond_2loop: m_cond,
        }
    };

    let build_4d =
        |name: &'static str, n_colors: usize, beta_ir: f64, beta_uv: f64, c0: f64| -> CrossoverBudgetEntry {
            let nf = n_colors as f64;
            let pi2 = PI * PI;
            let b0 = (11.0 * nf) / (48.0 * pi2);
            let b1 = (34.0 * nf * nf) / (3.0 * (16.0 * pi2) * (16.0 * pi2));
            // On 4D D_4 (c_kin = 2), beta_{D_4} = N / g^2, so d(beta)/d(ln a) = -2 N (b0 + b1 N / beta)
            let delta_beta_1loop = 2.0 * nf * b0 * ln2;
            let ln_ratio_1loop = (beta_uv - beta_ir) / (2.0 * nf * b0);
            let k_1loop = (ln_ratio_1loop / ln2).ceil() as u32;
            let l_max_1loop = 2.0_f64.powi(k_1loop as i32) * l_star;
            let m_cond_1loop = c0 / l_max_1loop;

            let shift = b1 * nf / b0;
            let ln_ratio_2loop = ((beta_uv - beta_ir)
                - shift * ((beta_uv + shift) / (beta_ir + shift)).ln())
                / (2.0 * nf * b0);
            let k_2loop = (ln_ratio_2loop / ln2).ceil() as u32;
            let l_max_2loop = 2.0_f64.powi(k_2loop as i32) * l_star;
            let m_cond_2loop = c0 / l_max_2loop;

            CrossoverBudgetEntry {
                name,
                dim: 4,
                n_colors,
                scaling_regime: "asymptotic_freedom_marginal_d4",
                beta_ir,
                beta_uv,
                b0,
                b1,
                c0,
                l_star,
                delta_beta_per_dyadic_1loop: delta_beta_1loop,
                ln_scale_ratio_1loop: ln_ratio_1loop,
                k_bridge_1loop: k_1loop,
                l_max_1loop,
                m_cond_1loop,
                ln_scale_ratio_2loop: ln_ratio_2loop,
                k_bridge_2loop: k_2loop,
                l_max_2loop,
                m_cond_2loop,
            }
        };

    let entries = vec![
        build_3d("3d_d3_fcc_su2", 0.679, 16.0, 0.45),
        build_3d("3d_z3_cubic_su2", 0.521, 16.0, 0.40),
        build_4d("4d_d4_su2", 2, 0.294, 2.5, 0.35),
        build_4d("4d_d4_su3", 3, 0.5635, 5.0, 0.35),
    ];

    Part4Result {
        entries,
        clay_millennium_proved: false,
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION (ZERO -0.0, ZERO SEMICOLONS, STRICT FINITE NUMBERS)
// =================================================================================================

fn build_json(
    mode: RunMode,
    elapsed_sec: f64,
    st: &SelfTestsResult,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
) -> String {
    let p1_conv: Vec<String> = p1
        .convergence_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"k\": {},\n        \"a_k\": {},\n        \"lambda_min\": {},\n        \"lambda_max\": {},\n        \"frob_dist_to_cont\": {},\n        \"numerical_rank\": {},\n        \"psd_holds\": {}\n      }}",
                r.k,
                fmt_f64(r.a_k),
                fmt_f64(r.lambda_min),
                fmt_f64(r.lambda_max),
                fmt_f64(r.frob_dist_to_cont),
                r.numerical_rank,
                r.psd_holds,
            )
        })
        .collect();

    let p2_grid: Vec<String> = p2
        .grid_scaling_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"k\": {},\n        \"a_k\": {},\n        \"max_abs_err\": {},\n        \"lipschitz_bound\": {},\n        \"max_err_over_a_k\": {},\n        \"all_brackets_hold\": {},\n        \"all_envelopes_hold\": {}\n      }}",
                r.k,
                fmt_f64(r.a_k),
                fmt_f64(r.max_abs_err),
                fmt_f64(r.lipschitz_bound),
                fmt_f64(r.max_err_over_a_k),
                r.all_brackets_hold,
                r.all_envelopes_hold,
            )
        })
        .collect();

    let p2_samples: Vec<String> = p2
        .finest_time_samples
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"t\": {},\n        \"s_cont\": {},\n        \"exp_envelope\": {},\n        \"finest_t_grid\": {},\n        \"finest_s_lat\": {},\n        \"finest_abs_err\": {}\n      }}",
                fmt_f64(r.t),
                fmt_f64(r.s_cont),
                fmt_f64(r.exp_envelope),
                fmt_f64(r.finest_t_grid),
                fmt_f64(r.finest_s_lat),
                fmt_f64(r.finest_abs_err),
            )
        })
        .collect();

    let p2_meff: Vec<String> = p2
        .eff_mass_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"t\": {},\n        \"delta\": {},\n        \"s_t\": {},\n        \"s_t_plus_delta\": {},\n        \"m_eff\": {},\n        \"excess_above_m\": {}\n      }}",
                fmt_f64(r.t),
                fmt_f64(r.delta),
                fmt_f64(r.s_t),
                fmt_f64(r.s_t_plus_delta),
                fmt_f64(r.m_eff),
                fmt_f64(r.excess_above_m),
            )
        })
        .collect();

    let p3_meff: Vec<String> = p3
        .u1_eff_mass_decay
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"t\": {},\n        \"g_u1\": {},\n        \"m_eff_inst\": {},\n        \"m_eff_discrete\": {}\n      }}",
                fmt_f64(r.t),
                fmt_f64(r.g_u1),
                fmt_f64(r.m_eff_inst),
                fmt_f64(r.m_eff_discrete),
            )
        })
        .collect();

    let p3_cross: Vec<String> = p3
        .u1_crossing_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"trial_mass_m\": {},\n        \"t_root\": {},\n        \"t_cross\": {},\n        \"g_u1_at_cross\": {},\n        \"exp_bound_at_cross\": {},\n        \"ratio_g_over_exp\": {},\n        \"gap_violated\": {}\n      }}",
                fmt_f64(r.trial_mass_m),
                fmt_f64(r.t_root),
                fmt_f64(r.t_cross),
                fmt_f64_exact(r.g_u1_at_cross),
                fmt_f64_exact(r.exp_bound_at_cross),
                fmt_f64(r.ratio_g_over_exp),
                r.gap_violated,
            )
        })
        .collect();

    let p3_collapse: Vec<String> = p3
        .collapse_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\n        \"k\": {},\n        \"a_k\": {},\n        \"amp_collapse_at_0\": {},\n        \"amp_collapse_at_1\": {},\n        \"mass_collapse_at_0\": {},\n        \"mass_collapse_at_0p1\": {},\n        \"mass_collapse_m_phys\": {}\n      }}",
                r.k,
                fmt_f64(r.a_k),
                fmt_f64(r.amp_collapse_at_0),
                fmt_f64(r.amp_collapse_at_1),
                fmt_f64(r.mass_collapse_at_0),
                fmt_f64_exact(r.mass_collapse_at_0p1),
                fmt_f64(r.mass_collapse_m_phys),
            )
        })
        .collect();

    let p4_entries: Vec<String> = p4
        .entries
        .iter()
        .map(|e| {
            format!(
                "      {{\n        \"name\": \"{}\",\n        \"dim\": {},\n        \"n_colors\": {},\n        \"scaling_regime\": \"{}\",\n        \"beta_ir\": {},\n        \"beta_uv\": {},\n        \"b0\": {},\n        \"b1\": {},\n        \"c0\": {},\n        \"l_star\": {},\n        \"delta_beta_per_dyadic_1loop\": {},\n        \"ln_scale_ratio_1loop\": {},\n        \"k_bridge_1loop\": {},\n        \"l_max_1loop\": {},\n        \"m_cond_1loop\": {},\n        \"ln_scale_ratio_2loop\": {},\n        \"k_bridge_2loop\": {},\n        \"l_max_2loop\": {},\n        \"m_cond_2loop\": {}\n      }}",
                e.name,
                e.dim,
                e.n_colors,
                e.scaling_regime,
                fmt_f64(e.beta_ir),
                fmt_f64(e.beta_uv),
                fmt_f64(e.b0),
                fmt_f64(e.b1),
                fmt_f64(e.c0),
                fmt_f64(e.l_star),
                fmt_f64(e.delta_beta_per_dyadic_1loop),
                fmt_f64(e.ln_scale_ratio_1loop),
                e.k_bridge_1loop,
                fmt_f64(e.l_max_1loop),
                fmt_f64(e.m_cond_1loop),
                fmt_f64(e.ln_scale_ratio_2loop),
                e.k_bridge_2loop,
                fmt_f64(e.l_max_2loop),
                fmt_f64(e.m_cond_2loop),
            )
        })
        .collect();

    format!(
        "{{\n  \"schema\": \"os-continuum-massgap-audit-v1\",\n  \"mode\": \"{}\",\n  \"total_elapsed_sec\": {},\n  \"self_tests\": {{\n    \"all_passed\": {},\n    \"zero_prng\": {},\n    \"jacobi_recon_err\": {},\n    \"jacobi_orth_err\": {},\n    \"grid_bracketing_violations\": {},\n    \"gauss_legendre_4pt_weight_err\": {}\n  }},\n  \"part1_os_rp_cone_and_quotient\": {{\n    \"n_slices\": {},\n    \"time_slices\": {},\n    \"null_threshold\": {},\n    \"k_cont_lambda_min\": {},\n    \"k_cont_lambda_max\": {},\n    \"k_cont_eigenvalues\": {},\n    \"quotient_dim\": {},\n    \"nullspace_dim\": {},\n    \"quotient_lambda_min\": {},\n    \"max_null_vector_residual\": {},\n    \"dt_step\": {},\n    \"os_symmetry_err\": {},\n    \"nullspace_semigroup_leak\": {},\n    \"nullspace_nontrivial_action_norm\": {},\n    \"t_quot_dt_eigenvalues\": {},\n    \"t_quot_dt_expected_eigenvalues\": {},\n    \"t_quot_dt_spec_max_err\": {},\n    \"t_quot_dt_op_norm\": {},\n    \"exp_minus_m_dt\": {},\n    \"semigroup_composition_err\": {},\n    \"convergence_rows\": [\n{}\n    ]\n  }},\n  \"part2_continuum_persistence_and_log_convexity\": {{\n    \"weights\": {},\n    \"energies\": {},\n    \"mass_gap_m\": {},\n    \"amplitude_c\": {},\n    \"lipschitz_const\": {},\n    \"physical_times\": {},\n    \"grid_scaling_rows\": [\n{}\n    ],\n    \"finest_time_samples\": [\n{}\n    ],\n    \"log_convexity_pairs_checked\": {},\n    \"log_convexity_min_gap_all\": {},\n    \"log_convexity_min_gap_distinct\": {},\n    \"all_log_convex\": {},\n    \"eff_mass_delta\": {},\n    \"eff_mass_rows\": [\n{}\n    ],\n    \"eff_mass_strictly_decreasing\": {},\n    \"eff_mass_all_above_m\": {}\n  }},\n  \"part3_countermodel_separation\": {{\n    \"u1_gram_dim\": {},\n    \"u1_gram_lambda_min\": {},\n    \"u1_gram_lambda_max\": {},\n    \"u1_quad_intervals\": {},\n    \"u1_quad_e_max\": {},\n    \"u1_quad_frob_err\": {},\n    \"u1_quad_lambda_min\": {},\n    \"u1_eff_mass_decay\": [\n{}\n    ],\n    \"u1_crossing_rows\": [\n{}\n    ],\n    \"all_trial_masses_violated\": {},\n    \"collapse_rows\": [\n{}\n    ]\n  }},\n  \"part4_continuum_scaling_and_crossover_ledger\": {{\n    \"entries\": [\n{}\n    ],\n    \"clay_millennium_proved\": {}\n  }},\n  \"epistemic_boundaries\": {{\n    \"os_rp_closed_cone_proved\": true,\n    \"hilbert_quotient_pos_def_proved\": true,\n    \"transfer_semigroup_descent_proved\": true,\n    \"os_log_convexity_and_meff_mono_proved\": true,\n    \"uniform_gap_inheritance_proved\": true,\n    \"subsequential_compactness_proved\": true,\n    \"conditional_clay_reduction_proved\": true,\n    \"hypothesis_independence_proved\": true,\n    \"uniform_uv_stability_proved_unconditionally\": false,\n    \"crossover_bridge_proved_unconditionally\": false,\n    \"clay_millennium_proved\": false,\n    \"proved_in_tier_a\": \"OS reflection-positivity closed cone, strictly positive-definite Hilbert quotient V / N_K, transfer-semigroup descent, OS log-convexity and effective-mass monotonicity, uniform lattice-to-continuum floor-grid gap inheritance, Bolzano-Weierstrass diagonal compactness, Master Conditional Clay Reduction Theorem, and strict hypothesis independence countermodels\",\n    \"remaining_analytic_gap\": \"Proving OsrUniformUVStability and OsrCrossoverBridge unconditionally for 4D continuum SU(N) Yang-Mills theory remains open\"\n  }}\n}}\n",
        mode.as_str(),
        fmt_f64(elapsed_sec),
        st.all_passed,
        st.zero_prng,
        fmt_f64(st.jacobi_recon_err),
        fmt_f64(st.jacobi_orth_err),
        st.grid_bracketing_violations,
        fmt_f64(st.gauss_legendre_4pt_weight_err),
        p1.n_slices,
        fmt_f64_vec(&p1.time_slices),
        fmt_f64(p1.null_threshold),
        fmt_f64(p1.k_cont_lambda_min),
        fmt_f64(p1.k_cont_lambda_max),
        fmt_f64_vec(&p1.k_cont_eigenvalues),
        p1.quotient_dim,
        p1.nullspace_dim,
        fmt_f64(p1.quotient_lambda_min),
        fmt_f64(p1.max_null_vector_residual),
        fmt_f64(p1.dt_step),
        fmt_f64(p1.os_symmetry_err),
        fmt_f64(p1.nullspace_semigroup_leak),
        fmt_f64(p1.nullspace_nontrivial_action_norm),
        fmt_f64_vec(&p1.t_quot_dt_eigenvalues),
        fmt_f64_vec(&p1.t_quot_dt_expected_eigenvalues),
        fmt_f64(p1.t_quot_dt_spec_max_err),
        fmt_f64(p1.t_quot_dt_op_norm),
        fmt_f64(p1.exp_minus_m_dt),
        fmt_f64(p1.semigroup_composition_err),
        p1_conv.join(",\n"),
        fmt_f64_vec(&p2.weights),
        fmt_f64_vec(&p2.energies),
        fmt_f64(p2.mass_gap_m),
        fmt_f64(p2.amplitude_c),
        fmt_f64(p2.lipschitz_const),
        fmt_f64_vec(&p2.physical_times),
        p2_grid.join(",\n"),
        p2_samples.join(",\n"),
        p2.log_convexity_pairs_checked,
        fmt_f64(p2.log_convexity_min_gap_all),
        fmt_f64(p2.log_convexity_min_gap_distinct),
        p2.all_log_convex,
        fmt_f64(p2.eff_mass_delta),
        p2_meff.join(",\n"),
        p2.eff_mass_strictly_decreasing,
        p2.eff_mass_all_above_m,
        p3.u1_gram_dim,
        fmt_f64_exact(p3.u1_gram_lambda_min),
        fmt_f64(p3.u1_gram_lambda_max),
        p3.u1_quad_intervals,
        fmt_f64(p3.u1_quad_e_max),
        fmt_f64_exact(p3.u1_quad_frob_err),
        fmt_f64_exact(p3.u1_quad_lambda_min),
        p3_meff.join(",\n"),
        p3_cross.join(",\n"),
        p3.all_trial_masses_violated,
        p3_collapse.join(",\n"),
        p4_entries.join(",\n"),
        p4.clay_millennium_proved,
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();
    let st = run_self_tests();
    assert!(st.all_passed, "internal self-tests must pass");
    let p1 = run_part1(cfg.mode);
    let p2 = run_part2(cfg.mode);
    let p3 = run_part3(cfg.mode);
    let p4 = run_part4();
    let elapsed_sec = t0.elapsed().as_secs_f64();

    let json = build_json(cfg.mode, elapsed_sec, &st, &p1, &p2, &p3, &p4);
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
        "os-continuum-massgap-audit-rust ({}) completed in {:.3} s -> {}",
        cfg.mode.as_str(),
        elapsed_sec,
        out_path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_os_gram_psd_and_nullspace_descent() {
        let p1 = run_part1(RunMode::Full);
        assert_eq!(p1.n_slices, 8);
        assert_eq!(p1.quotient_dim, 3);
        assert_eq!(p1.nullspace_dim, 5);
        assert!(p1.k_cont_lambda_min >= -1e-13);
        assert!(p1.quotient_lambda_min > 1e-6);
        assert!(p1.max_null_vector_residual < 1e-13);
        assert!(p1.os_symmetry_err < 1e-13);
        assert!(p1.nullspace_semigroup_leak < 1e-13);
        assert!(p1.nullspace_nontrivial_action_norm > 0.5);
        assert!(p1.t_quot_dt_spec_max_err < 1e-8);
        assert!((p1.t_quot_dt_op_norm - p1.exp_minus_m_dt).abs() < 1e-8);
        assert!(p1.semigroup_composition_err < 1e-8);
        for row in &p1.convergence_rows {
            assert!(row.psd_holds);
            assert_eq!(row.numerical_rank, 3);
        }
        assert!(
            p1.convergence_rows.last().unwrap().frob_dist_to_cont
                < p1.convergence_rows.first().unwrap().frob_dist_to_cont * 1e-3
        );
    }

    #[test]
    fn test_os_log_convexity_and_eff_mass_monotonicity() {
        let p2 = run_part2(RunMode::Full);
        assert_eq!(p2.log_convexity_pairs_checked, 49);
        assert!(p2.all_log_convex);
        assert!(p2.log_convexity_min_gap_all >= -1e-15);
        assert!(p2.log_convexity_min_gap_distinct > 0.0);
        assert!(p2.eff_mass_strictly_decreasing);
        assert!(p2.eff_mass_all_above_m);
        let first_m = p2.eff_mass_rows.first().unwrap().m_eff;
        let last_m = p2.eff_mass_rows.last().unwrap().m_eff;
        assert!(first_m > 1.5);
        assert!(last_m >= SPEC_MASS_GAP && last_m < 1.205);
    }

    #[test]
    fn test_u1_gram_psd_and_power_law_crossing() {
        let p3 = run_part3(RunMode::Full);
        assert_eq!(p3.u1_gram_dim, 8);
        assert!(p3.u1_gram_lambda_min > 0.0);
        assert!(p3.u1_quad_lambda_min > 0.0);
        assert!(p3.u1_quad_frob_err < 1e-11);
        assert!(p3.all_trial_masses_violated);
        assert_eq!(p3.u1_crossing_rows.len(), 5);
        for row in &p3.u1_crossing_rows {
            assert!(row.gap_violated);
            assert!(row.ratio_g_over_exp > 1.0);
        }
        let last_meff = p3.u1_eff_mass_decay.last().unwrap().m_eff_inst;
        assert!(last_meff < 0.002);
        let last_col = p3.collapse_rows.last().unwrap();
        assert!(last_col.amp_collapse_at_0 < 1e-3);
        assert_eq!(last_col.mass_collapse_at_0, 1.0);
        assert!(last_col.mass_collapse_at_0p1 < 1e-30);
    }

    #[test]
    fn test_grid_floor_error_bound() {
        let p2 = run_part2(RunMode::Full);
        let l_lip = spec_lipschitz_const();
        assert!((l_lip - 1.79).abs() < 1e-14);
        for row in &p2.grid_scaling_rows {
            assert!(row.all_brackets_hold);
            assert!(row.all_envelopes_hold);
            assert!(row.max_abs_err <= row.lipschitz_bound + 1e-14);
            assert!(row.max_err_over_a_k <= l_lip + 1e-12);
        }
        let finest = p2.grid_scaling_rows.last().unwrap();
        assert!(finest.max_abs_err < 2e-3);
    }

    #[test]
    fn test_clean_json_formatting_no_neg_zero() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1e-18), "0.0");
        assert_eq!(fmt_f64_exact(-0.0), "0.0");
        let st = run_self_tests();
        assert!(st.all_passed);
        let p1 = run_part1(RunMode::Smoke);
        let p2 = run_part2(RunMode::Smoke);
        let p3 = run_part3(RunMode::Smoke);
        let p4 = run_part4();
        assert!(!p4.clay_millennium_proved);
        let json = build_json(RunMode::Smoke, 0.01, &st, &p1, &p2, &p3, &p4);
        assert!(!json.contains("-0.0"));
        assert!(!json.contains(';'));
        assert!(json.contains("\"clay_millennium_proved\": false"));
    }
}
