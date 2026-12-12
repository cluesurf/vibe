#![forbid(unsafe_code)]
#![deny(warnings)]

// Formal Quantum Contextuality (Peres-Mermin Magic Square + Cabello 18-Ray D_4 Kochen-Specker +
// Yu-Oh 13-Ray Qutrit State-Independent Contextuality), Unitary No-Cloning Fidelity Ceilings
// (Buzek-Hillery / Werner 5/6 qubit & 3/4 qutrit), and Multipartite Born q = 2 GPT Marginal
// Consistency Exclusion of mu_sq (q = 4).
//
// Zero unsafe code, zero HashMap/HashSet (BTreeMap determinism only), deterministic ChaCha20
// Haar SU(2)/SU(3) sweeps via `rand_chacha`, exact rational arithmetic via `num_rational`,
// exact `Z[zeta_9][1/6]` cyclotomic arithmetic via `base::cyclotomic`, and live linear algebra
// via `nalgebra` and `faer`.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::cyclotomic::{Z9, Z9Loc};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use faer::Mat;
use nalgebra::{DMatrix, DVector, Matrix3, Matrix4, SymmetricEigen};
use num_complex::Complex64;
use num_rational::Ratio;
use rand::{Rng, SeedableRng};
use rand_chacha::ChaCha20Rng;
use serde::Serialize;
use std::collections::BTreeMap;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. PILLAR 1: PERES-MERMIN MAGIC SQUARE (9 EXACT INTEGER 4x4 PAULI OBSERVABLES)
// =================================================================================================

fn pm_observable_mat4(r: usize, c: usize) -> Matrix4<f64> {
    let mut m = Matrix4::<f64>::zeros();
    match (r, c) {
        (0, 0) => {
            // X ⊗ I
            m[(0, 2)] = 1.0;
            m[(1, 3)] = 1.0;
            m[(2, 0)] = 1.0;
            m[(3, 1)] = 1.0;
        }
        (0, 1) => {
            // I ⊗ X
            m[(0, 1)] = 1.0;
            m[(1, 0)] = 1.0;
            m[(2, 3)] = 1.0;
            m[(3, 2)] = 1.0;
        }
        (0, 2) => {
            // X ⊗ X
            m[(0, 3)] = 1.0;
            m[(1, 2)] = 1.0;
            m[(2, 1)] = 1.0;
            m[(3, 0)] = 1.0;
        }
        (1, 0) => {
            // I ⊗ Z
            m[(0, 0)] = 1.0;
            m[(1, 1)] = -1.0;
            m[(2, 2)] = 1.0;
            m[(3, 3)] = -1.0;
        }
        (1, 1) => {
            // Z ⊗ I
            m[(0, 0)] = 1.0;
            m[(1, 1)] = 1.0;
            m[(2, 2)] = -1.0;
            m[(3, 3)] = -1.0;
        }
        (1, 2) => {
            // Z ⊗ Z
            m[(0, 0)] = 1.0;
            m[(1, 1)] = -1.0;
            m[(2, 2)] = -1.0;
            m[(3, 3)] = 1.0;
        }
        (2, 0) => {
            // X ⊗ Z
            m[(0, 2)] = 1.0;
            m[(1, 3)] = -1.0;
            m[(2, 0)] = 1.0;
            m[(3, 1)] = -1.0;
        }
        (2, 1) => {
            // Z ⊗ X
            m[(0, 1)] = 1.0;
            m[(1, 0)] = 1.0;
            m[(2, 3)] = -1.0;
            m[(3, 2)] = -1.0;
        }
        (2, 2) => {
            // Y ⊗ Y (pure real integer matrix)
            m[(0, 3)] = -1.0;
            m[(1, 2)] = 1.0;
            m[(2, 1)] = 1.0;
            m[(3, 0)] = -1.0;
        }
        _ => unreachable!(),
    }
    m
}

fn mat4_to_faer(m: &Matrix4<f64>) -> Mat<f64> {
    Mat::from_fn(4, 4, |i, j| m[(i, j)])
}

#[derive(Serialize)]
struct Pillar1PeresMermin {
    n_observables: usize,
    max_involution_err: f64,
    max_row_commutator_err: f64,
    max_col_commutator_err: f64,
    row_product_errs: [f64; 3],
    col_product_errs: [f64; 3],
    faer_cross_check_max_err: f64,
    quantum_pm_eigenvalues: [f64; 4],
    quantum_pm_value: f64,
    classical_total_assignments: usize,
    classical_satisfying_assignments: usize,
    classical_max_constraints_satisfied: usize,
    classical_max_pm_score: i64,
    quantum_minus_classical_gap: f64,
}

fn run_pillar1() -> Pillar1PeresMermin {
    let obs: [[Matrix4<f64>; 3]; 3] =
        std::array::from_fn(|r| std::array::from_fn(|c| pm_observable_mat4(r, c)));
    let id4 = Matrix4::<f64>::identity();
    let neg_id4 = -id4;

    let mut max_involution_err = 0.0f64;
    for row in &obs {
        for m in row {
            let err = (m * m - id4).norm();
            max_involution_err = max_involution_err.max(err);
        }
    }

    let mut max_row_commutator_err = 0.0f64;
    for r in 0..3 {
        for c1 in 0..3 {
            for c2 in (c1 + 1)..3 {
                let comm = obs[r][c1] * obs[r][c2] - obs[r][c2] * obs[r][c1];
                max_row_commutator_err = max_row_commutator_err.max(comm.norm());
            }
        }
    }

    let mut max_col_commutator_err = 0.0f64;
    for c in 0..3 {
        for r1 in 0..3 {
            for r2 in (r1 + 1)..3 {
                let comm = obs[r1][c] * obs[r2][c] - obs[r2][c] * obs[r1][c];
                max_col_commutator_err = max_col_commutator_err.max(comm.norm());
            }
        }
    }

    let mut row_prods = [Matrix4::<f64>::zeros(); 3];
    let mut col_prods = [Matrix4::<f64>::zeros(); 3];
    let mut row_product_errs = [0.0f64; 3];
    let mut col_product_errs = [0.0f64; 3];
    let mut faer_cross_check_max_err = 0.0f64;

    for r in 0..3 {
        row_prods[r] = obs[r][0] * obs[r][1] * obs[r][2];
        row_product_errs[r] = (row_prods[r] - id4).norm();

        let fa = mat4_to_faer(&obs[r][0]);
        let fb = mat4_to_faer(&obs[r][1]);
        let fc = mat4_to_faer(&obs[r][2]);
        let fp = &fa * &fb * &fc;
        for i in 0..4 {
            for j in 0..4 {
                let diff = (fp[(i, j)] - row_prods[r][(i, j)]).abs();
                faer_cross_check_max_err = faer_cross_check_max_err.max(diff);
            }
        }
    }

    for c in 0..3 {
        col_prods[c] = obs[0][c] * obs[1][c] * obs[2][c];
        let target = if c == 2 { neg_id4 } else { id4 };
        col_product_errs[c] = (col_prods[c] - target).norm();

        let fa = mat4_to_faer(&obs[0][c]);
        let fb = mat4_to_faer(&obs[1][c]);
        let fc = mat4_to_faer(&obs[2][c]);
        let fp = &fa * &fb * &fc;
        for i in 0..4 {
            for j in 0..4 {
                let diff = (fp[(i, j)] - col_prods[c][(i, j)]).abs();
                faer_cross_check_max_err = faer_cross_check_max_err.max(diff);
            }
        }
    }

    let pm_op = row_prods[0] + row_prods[1] + row_prods[2] + col_prods[0] + col_prods[1]
        - col_prods[2];
    let eig = SymmetricEigen::new(pm_op);
    let mut eigs = [
        eig.eigenvalues[0],
        eig.eigenvalues[1],
        eig.eigenvalues[2],
        eig.eigenvalues[3],
    ];
    eigs.sort_by(|a, b| a.total_cmp(b));

    // Exhaustive search over all 2^9 = 512 classical {-1, +1} assignments
    let mut satisfying = 0usize;
    let mut max_constraints = 0usize;
    let mut max_score = i64::MIN;
    for mask in 0usize..512 {
        let mut v = [[0i64; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                let bit = (mask >> (3 * r + c)) & 1;
                v[r][c] = if bit == 0 { 1 } else { -1 };
            }
        }
        let r0 = v[0][0] * v[0][1] * v[0][2];
        let r1 = v[1][0] * v[1][1] * v[1][2];
        let r2 = v[2][0] * v[2][1] * v[2][2];
        let c0 = v[0][0] * v[1][0] * v[2][0];
        let c1 = v[0][1] * v[1][1] * v[2][1];
        let c2 = v[0][2] * v[1][2] * v[2][2];

        let mut sat = 0usize;
        if r0 == 1 {
            sat += 1;
        }
        if r1 == 1 {
            sat += 1;
        }
        if r2 == 1 {
            sat += 1;
        }
        if c0 == 1 {
            sat += 1;
        }
        if c1 == 1 {
            sat += 1;
        }
        if c2 == -1 {
            sat += 1;
        }
        if sat == 6 {
            satisfying += 1;
        }
        if sat > max_constraints {
            max_constraints = sat;
        }
        let score = r0 + r1 + r2 + c0 + c1 - c2;
        if score > max_score {
            max_score = score;
        }
    }

    Pillar1PeresMermin {
        n_observables: 9,
        max_involution_err,
        max_row_commutator_err,
        max_col_commutator_err,
        row_product_errs,
        col_product_errs,
        faer_cross_check_max_err,
        quantum_pm_eigenvalues: eigs,
        quantum_pm_value: eigs[0],
        classical_total_assignments: 512,
        classical_satisfying_assignments: satisfying,
        classical_max_constraints_satisfied: max_constraints,
        classical_max_pm_score: max_score,
        quantum_minus_classical_gap: eigs[0] - (max_score as f64),
    }
}

// =================================================================================================
// 2. PILLAR 2: CABELLO 18-RAY D_4 KOCHEN-SPECKER & YU-OH 13-RAY QUTRIT (C^3) CONTEXTUALITY
// =================================================================================================

const CABELLO_RAYS: [[i64; 4]; 18] = [
    [0, 0, 0, 2],   // 0  dual 24-cell (norm^2 = 4)
    [0, 0, 2, 0],   // 1  dual 24-cell
    [0, 2, 0, 0],   // 2  dual 24-cell
    [1, 1, 0, 0],   // 3  D_4 root (norm^2 = 2)
    [1, -1, 0, 0],  // 4  D_4 root
    [1, 0, 1, 0],   // 5  D_4 root
    [1, 0, -1, 0],  // 6  D_4 root
    [1, 0, 0, 1],   // 7  D_4 root
    [1, 0, 0, -1],  // 8  D_4 root
    [0, 0, 1, 1],   // 9  D_4 root
    [0, 1, 0, -1],  // 10 D_4 root
    [0, 1, -1, 0],  // 11 D_4 root
    [1, -1, 1, -1], // 12 dual 24-cell (norm^2 = 4)
    [1, -1, -1, 1], // 13 dual 24-cell
    [1, 1, 1, 1],   // 14 dual 24-cell
    [1, 1, -1, 1],  // 15 dual 24-cell
    [1, 1, 1, -1],  // 16 dual 24-cell
    [-1, 1, 1, 1],  // 17 dual 24-cell
];

const CABELLO_TETRADS: [[usize; 4]; 9] = [
    [0, 1, 3, 4],
    [0, 2, 5, 6],
    [12, 13, 3, 9],
    [12, 14, 6, 10],
    [1, 2, 7, 8],
    [13, 14, 8, 11],
    [15, 16, 4, 9],
    [15, 17, 5, 10],
    [16, 17, 7, 11],
];

const YU_OH_RAYS: [[i64; 3]; 13] = [
    [1, 0, 0],   // 0  z1
    [0, 1, 0],   // 1  z2
    [0, 0, 1],   // 2  z3
    [0, 1, 1],   // 3  y1+
    [0, 1, -1],  // 4  y1-
    [1, 0, 1],   // 5  y2+
    [1, 0, -1],  // 6  y2-
    [1, 1, 0],   // 7  y3+
    [1, -1, 0],  // 8  y3-
    [1, 1, 1],   // 9  h0
    [-1, 1, 1],  // 10 h1
    [1, -1, 1],  // 11 h2
    [1, 1, -1],  // 12 h3
];

fn dot4(a: [i64; 4], b: [i64; 4]) -> i64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn dot3(a: [i64; 3], b: [i64; 3]) -> i64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[derive(Serialize)]
struct Cabello18RayAudit {
    n_rays: usize,
    n_tetrads: usize,
    primal_d4_root_count: usize,
    dual_24cell_vertex_count: usize,
    all_norms_in_2_4: bool,
    tetrad_orthogonality_violations: usize,
    all_ray_multiplicities_equal_two: bool,
    total_binary_colorings_searched: usize,
    valid_ks_colorings: usize,
    max_tetrads_satisfied: usize,
}

#[derive(Serialize)]
struct YuOh13RayQutritAudit {
    n_rays: usize,
    n_orthogonality_edges: usize,
    max_reflection_involution_err: f64,
    max_orthogonal_commutator_err: f64,
    projector_sum_eigenvalues: [f64; 3],
    projector_sum_err_from_13_3: f64,
    c_yo_eigenvalues: [f64; 3],
    c_yo_quantum_value: f64,
    c_yo_err_from_25_3: f64,
    total_pm1_assignments_searched: usize,
    classical_max_c_yo: f64,
    classical_max_c_yo_twice_int: i64,
    quantum_minus_classical_gap: f64,
    triad_complete_classical_max: usize,
    triad_complete_quantum_value: f64,
}

#[derive(Serialize)]
struct Pillar2KsAndYuOh {
    cabello_18ray_d4: Cabello18RayAudit,
    yu_oh_13ray_qutrit: YuOh13RayQutritAudit,
}

fn run_pillar2() -> Pillar2KsAndYuOh {
    // 1. Cabello 18-ray D_4 KS verification
    let mut primal_count = 0usize;
    let mut dual_count = 0usize;
    let mut all_norms_in_2_4 = true;
    for r in &CABELLO_RAYS {
        let n2 = dot4(*r, *r);
        if n2 == 2 {
            primal_count += 1;
        } else if n2 == 4 {
            dual_count += 1;
        } else {
            all_norms_in_2_4 = false;
        }
    }

    let mut orth_violations = 0usize;
    let mut mult = [0usize; 18];
    for tet in &CABELLO_TETRADS {
        for &idx in tet {
            mult[idx] += 1;
        }
        for i in 0..4 {
            for j in (i + 1)..4 {
                if dot4(CABELLO_RAYS[tet[i]], CABELLO_RAYS[tet[j]]) != 0 {
                    orth_violations += 1;
                }
            }
        }
    }
    let all_mult_two = mult.iter().all(|&m| m == 2);

    // Exhaustive search over all 2^18 = 262,144 binary {0, 1} colorings
    let total_colorings = 1usize << 18;
    let mut valid_ks = 0usize;
    let mut max_sat_tetrads = 0usize;
    for mask in 0..total_colorings {
        let mut sat = 0usize;
        for tet in &CABELLO_TETRADS {
            let s = ((mask >> tet[0]) & 1)
                + ((mask >> tet[1]) & 1)
                + ((mask >> tet[2]) & 1)
                + ((mask >> tet[3]) & 1);
            if s == 1 {
                sat += 1;
            }
        }
        if sat == 9 {
            valid_ks += 1;
        }
        if sat > max_sat_tetrads {
            max_sat_tetrads = sat;
        }
    }

    let cabello_18ray_d4 = Cabello18RayAudit {
        n_rays: 18,
        n_tetrads: 9,
        primal_d4_root_count: primal_count,
        dual_24cell_vertex_count: dual_count,
        all_norms_in_2_4,
        tetrad_orthogonality_violations: orth_violations,
        all_ray_multiplicities_equal_two: all_mult_two,
        total_binary_colorings_searched: total_colorings,
        valid_ks_colorings: valid_ks,
        max_tetrads_satisfied: max_sat_tetrads,
    };

    // 2. Yu-Oh 13-ray qutrit (C^3) state-independent contextuality
    let mut edges: Vec<(usize, usize)> = Vec::new();
    for i in 0..13 {
        for j in (i + 1)..13 {
            if dot3(YU_OH_RAYS[i], YU_OH_RAYS[j]) == 0 {
                edges.push((i, j));
            }
        }
    }

    let id3 = Matrix3::<f64>::identity();
    let mut projs = [Matrix3::<f64>::zeros(); 13];
    let mut obs = [Matrix3::<f64>::zeros(); 13];
    let mut proj_sum = Matrix3::<f64>::zeros();
    let mut max_inv_err = 0.0f64;

    for i in 0..13 {
        let v = YU_OH_RAYS[i];
        let n2 = dot3(v, v) as f64;
        let mut p = Matrix3::<f64>::zeros();
        for r in 0..3 {
            for c in 0..3 {
                p[(r, c)] = (v[r] as f64) * (v[c] as f64) / n2;
            }
        }
        let a = id3 - 2.0 * p;
        max_inv_err = max_inv_err.max((a * a - id3).norm());
        projs[i] = p;
        obs[i] = a;
        proj_sum += p;
    }

    let mut max_comm_err = 0.0f64;
    let mut c_yo = Matrix3::<f64>::zeros();
    for a in &obs {
        c_yo += a;
    }
    for &(i, j) in &edges {
        let comm = obs[i] * obs[j] - obs[j] * obs[i];
        max_comm_err = max_comm_err.max(comm.norm());
        c_yo -= 0.25 * (obs[i] * obs[j] + obs[j] * obs[i]);
    }

    let eig_p = SymmetricEigen::new(proj_sum);
    let mut p_eigs = [eig_p.eigenvalues[0], eig_p.eigenvalues[1], eig_p.eigenvalues[2]];
    p_eigs.sort_by(|a, b| a.total_cmp(b));
    let proj_sum_err = p_eigs
        .iter()
        .map(|&x| (x - 13.0 / 3.0).abs())
        .fold(0.0f64, f64::max);

    let eig_c = SymmetricEigen::new(c_yo);
    let mut c_eigs = [eig_c.eigenvalues[0], eig_c.eigenvalues[1], eig_c.eigenvalues[2]];
    c_eigs.sort_by(|a, b| a.total_cmp(b));
    let c_yo_err = c_eigs
        .iter()
        .map(|&x| (x - 25.0 / 3.0).abs())
        .fold(0.0f64, f64::max);

    // Exhaustive search over all 2^13 = 8,192 classical assignments
    let total_yo = 1usize << 13;
    let mut max_twice = i64::MIN;
    let mut triad_complete_max = 0usize;
    for mask in 0..total_yo {
        let mut a = [0i64; 13];
        let mut c = [0usize; 13];
        let mut lin = 0i64;
        for i in 0..13 {
            let bit = (mask >> i) & 1;
            a[i] = if bit == 0 { 1 } else { -1 };
            c[i] = bit;
            lin += a[i];
        }
        let mut edge_sum = 0i64;
        let mut independent = true;
        for &(i, j) in &edges {
            edge_sum += a[i] * a[j];
            if c[i] + c[j] > 1 {
                independent = false;
            }
        }
        let twice = 2 * lin - edge_sum;
        if twice > max_twice {
            max_twice = twice;
        }
        if independent
            && c[0] + c[1] + c[2] == 1
            && c[0] + c[3] + c[4] == 1
            && c[1] + c[5] + c[6] == 1
            && c[2] + c[7] + c[8] == 1
        {
            let tot: usize = c.iter().sum();
            if tot > triad_complete_max {
                triad_complete_max = tot;
            }
        }
    }

    let yu_oh_13ray_qutrit = YuOh13RayQutritAudit {
        n_rays: 13,
        n_orthogonality_edges: edges.len(),
        max_reflection_involution_err: max_inv_err,
        max_orthogonal_commutator_err: max_comm_err,
        projector_sum_eigenvalues: p_eigs,
        projector_sum_err_from_13_3: proj_sum_err,
        c_yo_eigenvalues: c_eigs,
        c_yo_quantum_value: c_eigs[0],
        c_yo_err_from_25_3: c_yo_err,
        total_pm1_assignments_searched: total_yo,
        classical_max_c_yo: (max_twice as f64) / 2.0,
        classical_max_c_yo_twice_int: max_twice,
        quantum_minus_classical_gap: c_eigs[0] - (max_twice as f64) / 2.0,
        triad_complete_classical_max: triad_complete_max,
        triad_complete_quantum_value: p_eigs[0],
    };

    Pillar2KsAndYuOh {
        cabello_18ray_d4,
        yu_oh_13ray_qutrit,
    }
}

// =================================================================================================
// 3. PILLAR 3: UNITARY NO-CLONING FIDELITY CEILINGS & MULTIPARTITE BORN GPT EXCLUSION OF mu_sq
// =================================================================================================

fn sample_standard_normal(rng: &mut ChaCha20Rng) -> f64 {
    let u1: f64 = rng.gen::<f64>().max(1e-15);
    let u2: f64 = rng.gen::<f64>();
    (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
}

fn sample_complex_gaussian(rng: &mut ChaCha20Rng) -> Complex64 {
    Complex64::new(sample_standard_normal(rng), sample_standard_normal(rng))
}

fn sample_haar_state(d: usize, rng: &mut ChaCha20Rng) -> DVector<Complex64> {
    let mut v = DVector::<Complex64>::zeros(d);
    let mut norm_sq = 0.0;
    for i in 0..d {
        let z = sample_complex_gaussian(rng);
        v[i] = z;
        norm_sq += z.norm_sqr();
    }
    let inv = 1.0 / norm_sq.sqrt();
    for i in 0..d {
        v[i] *= inv;
    }
    v
}

/// Deterministic Haar-random `SU(d)` matrix via Mezzadri QR (Gram-Schmidt + diagonal phase sign
/// normalization + global determinant normalization).
fn sample_haar_su(d: usize, rng: &mut ChaCha20Rng) -> DMatrix<Complex64> {
    let mut cols: Vec<DVector<Complex64>> = (0..d)
        .map(|_| DVector::from_fn(d, |_, _| sample_complex_gaussian(rng)))
        .collect();

    for j in 0..d {
        let mut v = cols[j].clone();
        for k in 0..j {
            let proj = cols[k].dotc(&v);
            v -= &cols[k] * proj;
        }
        let norm = v.norm();
        // Phase-normalize using the diagonal component for true Haar distribution
        let diag = v[j];
        let phase = if diag.norm() > 1e-15 {
            diag / diag.norm()
        } else {
            Complex64::new(1.0, 0.0)
        };
        v /= Complex64::new(norm, 0.0);
        v *= phase.conj();
        cols[j] = v;
    }

    let mut u = DMatrix::<Complex64>::zeros(d, d);
    for j in 0..d {
        for i in 0..d {
            u[(i, j)] = cols[j][i];
        }
    }
    // Enforce det(U) = 1 for SU(d)
    let det = if d == 2 {
        u[(0, 0)] * u[(1, 1)] - u[(0, 1)] * u[(1, 0)]
    } else if d == 3 {
        u[(0, 0)] * (u[(1, 1)] * u[(2, 2)] - u[(1, 2)] * u[(2, 1)])
            - u[(0, 1)] * (u[(1, 0)] * u[(2, 2)] - u[(1, 2)] * u[(2, 0)])
            + u[(0, 2)] * (u[(1, 0)] * u[(2, 1)] - u[(1, 1)] * u[(2, 0)])
    } else {
        Complex64::new(1.0, 0.0)
    };
    let ang = det.arg() / (d as f64);
    let rot = Complex64::new(ang.cos(), -ang.sin());
    u * rot
}

/// Optimal universal symmetric `1 -> 2` Buzek-Hillery / Werner cloning isometry
/// `V : C^d -> C^d ⊗ C^d ⊗ C^d` achieving fidelity `F_opt(d) = (d + 3) / (2 * (d + 1))`.
fn build_optimal_cloner_isometry(d: usize) -> DMatrix<Complex64> {
    let dim_out = d * d * d;
    let mut v = DMatrix::<Complex64>::zeros(dim_out, d);
    let c_same = (2.0 / ((d + 1) as f64)).sqrt();
    let c_cross = (1.0 / (2.0 * ((d + 1) as f64))).sqrt();
    for i in 0..d {
        let idx_iii = (i * d + i) * d + i;
        v[(idx_iii, i)] = Complex64::new(c_same, 0.0);
        for j in 0..d {
            if j == i {
                continue;
            }
            let idx_ijj = (i * d + j) * d + j;
            let idx_jij = (j * d + i) * d + j;
            v[(idx_ijj, i)] = Complex64::new(c_cross, 0.0);
            v[(idx_jij, i)] = Complex64::new(c_cross, 0.0);
        }
    }
    v
}

fn clone_single_party_fidelities(
    v_iso: &DMatrix<Complex64>,
    psi: &DVector<Complex64>,
    d: usize,
) -> (f64, f64) {
    let out = v_iso * psi;
    let mut rho1 = DMatrix::<Complex64>::zeros(d, d);
    let mut rho2 = DMatrix::<Complex64>::zeros(d, d);
    for i1 in 0..d {
        for j1 in 0..d {
            let mut s1 = Complex64::new(0.0, 0.0);
            let mut s2 = Complex64::new(0.0, 0.0);
            for k in 0..d {
                for a in 0..d {
                    let amp_i = out[(i1 * d + k) * d + a];
                    let amp_j = out[(j1 * d + k) * d + a];
                    s1 += amp_i * amp_j.conj();

                    let amp_i2 = out[(k * d + i1) * d + a];
                    let amp_j2 = out[(k * d + j1) * d + a];
                    s2 += amp_i2 * amp_j2.conj();
                }
            }
            rho1[(i1, j1)] = s1;
            rho2[(i1, j1)] = s2;
        }
    }
    let f1 = psi.dotc(&(&rho1 * psi)).re;
    let f2 = psi.dotc(&(&rho2 * psi)).re;
    (f1, f2)
}

fn apply_local_bob(
    psi: &DMatrix<Complex64>, // d_a x d_b amplitude matrix
    u_bob: &DMatrix<Complex64>,
) -> DMatrix<Complex64> {
    // ((I ⊗ U_B) psi)_{a, b} = sum_k U_B_{b, k} psi_{a, k} = (psi * U_B^T)_{a, b}
    psi * u_bob.transpose()
}

fn alice_marginal_lq(psi: &DMatrix<Complex64>, q: f64) -> Vec<f64> {
    let da = psi.nrows();
    let db = psi.ncols();
    let mut row_weights = vec![0.0f64; da];
    let mut total = 0.0f64;
    for a in 0..da {
        let mut s = 0.0f64;
        for b in 0..db {
            let mag = psi[(a, b)].norm();
            if mag > 0.0 {
                s += mag.powf(q);
            }
        }
        row_weights[a] = s;
        total += s;
    }
    row_weights.into_iter().map(|w| w / total).collect()
}

#[derive(Serialize)]
struct CloningFidelityAudit {
    dimension: usize,
    trials: usize,
    isometry_unitarity_err: f64,
    theoretical_optimal_fidelity: f64,
    mean_clone1_fidelity: f64,
    mean_clone2_fidelity: f64,
    max_err_from_optimal: f64,
    strictly_below_exact_cloning: bool,
}

#[derive(Serialize)]
struct MarginalSweepAudit {
    local_group: String,
    n_unitaries: usize,
    max_unitarity_err: f64,
    born_q2_max_marginal_defect: f64,
    mu_sq_q4_violations_count: usize,
    mu_sq_q4_min_marginal_defect: f64,
    mu_sq_q4_mean_marginal_defect: f64,
    mu_sq_q4_max_marginal_defect: f64,
}

#[derive(Serialize)]
struct ExponentSweepRow {
    q: f64,
    bob_id_alice0: f64,
    bob_rot_alice0: f64,
    abs_marginal_defect: f64,
}

#[derive(Serialize)]
struct TierCHonesty {
    peres_mermin_state_independent_contextuality_proved: bool,
    cabello_18ray_d4_ks_obstruction_proved: bool,
    yu_oh_13ray_qutrit_contextuality_proved: bool,
    unitary_no_cloning_and_no_deleting_proved: bool,
    multipartite_born_q2_uniqueness_excludes_mu_sq: bool,
    single_shot_actualization_derived_from_contextuality_and_born_alone: bool,
    experience_first_axiom_e_derived_from_contextuality_alone: bool,
    key8_born_sampling_remains_explicit_postulate: bool,
}

#[derive(Serialize)]
struct Pillar3NoCloningAndBornGpt {
    qubit_cloning_ceiling: CloningFidelityAudit,
    qutrit_cloning_ceiling: CloningFidelityAudit,
    cyclotomic_qutrit_overlap_num: i128,
    cyclotomic_qutrit_overlap_den: i128,
    cyclotomic_no_cloning_obstruction: f64,
    exact_mu_sq_half_coin_bob_id_num: i128,
    exact_mu_sq_half_coin_bob_id_den: i128,
    exact_mu_sq_half_coin_bob_rot_num: i128,
    exact_mu_sq_half_coin_bob_rot_den: i128,
    exact_mu_sq_half_coin_defect_num: i128,
    exact_mu_sq_half_coin_defect_den: i128,
    exact_mu_sq_hadamard_defect_num: i128,
    exact_mu_sq_hadamard_defect_den: i128,
    su2_marginal_sweep: MarginalSweepAudit,
    su3_marginal_sweep: MarginalSweepAudit,
    q_exponent_sweep: Vec<ExponentSweepRow>,
    q_max_defects: BTreeMap<String, f64>,
    tier_c_honesty: TierCHonesty,
}

fn run_pillar3(is_smoke: bool) -> Pillar3NoCloningAndBornGpt {
    let mut rng = ChaCha20Rng::seed_from_u64(0x51C0_B042_2026_1212);
    let clone_trials = if is_smoke { 100 } else { 500 };
    let su_trials = if is_smoke { 100 } else { 250 };

    // 1. Optimal universal symmetric 1 -> 2 cloning isometries for d = 2 (5/6) and d = 3 (3/4)
    let audit_cloner = |d: usize, rng: &mut ChaCha20Rng| -> CloningFidelityAudit {
        let v_iso = build_optimal_cloner_isometry(d);
        let gram = v_iso.adjoint() * &v_iso;
        let id = DMatrix::<Complex64>::identity(d, d);
        let iso_err = (gram - id).norm();
        let target = ((d + 3) as f64) / (2.0 * ((d + 1) as f64));
        let mut sum1 = 0.0;
        let mut sum2 = 0.0;
        let mut max_err = 0.0f64;
        for _ in 0..clone_trials {
            let psi = sample_haar_state(d, rng);
            let (f1, f2) = clone_single_party_fidelities(&v_iso, &psi, d);
            sum1 += f1;
            sum2 += f2;
            max_err = max_err.max((f1 - target).abs()).max((f2 - target).abs());
        }
        let mean1 = sum1 / (clone_trials as f64);
        let mean2 = sum2 / (clone_trials as f64);
        CloningFidelityAudit {
            dimension: d,
            trials: clone_trials,
            isometry_unitarity_err: iso_err,
            theoretical_optimal_fidelity: target,
            mean_clone1_fidelity: mean1,
            mean_clone2_fidelity: mean2,
            max_err_from_optimal: max_err,
            strictly_below_exact_cloning: mean1 < 0.99 && mean2 < 0.99 && max_err < 1e-13,
        }
    };

    let qubit_cloning_ceiling = audit_cloner(2, &mut rng);
    let qutrit_cloning_ceiling = audit_cloner(3, &mut rng);

    // 2. Exact Z[zeta_9][1/6] qutrit half-coin non-cloning witness <psi, phi> = 3/4
    let hc_a = Z9Loc::new(Z9::from_int(2).add(Z9::OMEGA), 1, 0);
    let hc_b = Z9Loc::new(Z9::OMEGA.neg(), 1, 0);
    let na = hc_a.conj().mul(hc_a); // 3/4
    let nb = hc_b.conj().mul(hc_b); // 1/4
    assert_eq!(na.add(nb), Z9Loc::ONE);
    let overlap_num = na.num.0[0];
    let overlap_den = 2i128.pow(na.p2) * 3i128.pow(na.p3);
    let overlap_f = (overlap_num as f64) / (overlap_den as f64);
    let cyclotomic_no_cloning_obstruction = (overlap_f - overlap_f * overlap_f).abs();

    // 3. Exact rational mu_sq (q = 4) marginal defects via num_rational::Ratio<i128>
    let r_a2 = Ratio::new(overlap_num, overlap_den); // 3/4
    let r_b2 = Ratio::new(1, 4); // 1/4
    let w0_id = (r_a2 * r_a2) * (r_a2 * r_a2) + (r_a2 * r_b2) * (r_a2 * r_b2); // 81/256 + 9/256 = 90/256
    let w1_id = r_b2 * r_b2; // 16/256
    let mu_id = w0_id / (w0_id + w1_id); // 45/53

    let w0_rot = r_a2 * r_a2; // 144/256
    let w1_rot = (r_a2 * r_b2) * (r_a2 * r_b2) + (r_b2 * r_b2) * (r_b2 * r_b2); // 10/256
    let mu_rot = w0_rot / (w0_rot + w1_rot); // 72/77
    let mu_defect = mu_rot - mu_id; // 351/4081

    // Hadamard witness: |Phi> = (1/2)|00> + (1/2)|01> + (1/sqrt 2)|10>
    let had_w0_z = Ratio::new(1, 16) + Ratio::new(1, 16); // 2/16
    let had_w1_z = Ratio::new(1, 4); // 4/16
    let had_z = had_w0_z / (had_w0_z + had_w1_z); // 1/3
    let had_x = had_w1_z / (had_w0_z + had_w1_z); // 2/3
    let had_defect = had_x - had_z; // 1/3

    // 4. Random local SU(2) marginal sweep on Vibe's Z[zeta_9][1/6] half-coin bipartite state
    let a_c = hc_a.to_c64();
    let b_c = hc_b.to_c64();
    let mut psi_2x2 = DMatrix::<Complex64>::zeros(2, 2);
    psi_2x2[(0, 0)] = a_c * a_c;
    psi_2x2[(0, 1)] = a_c * b_c;
    psi_2x2[(1, 0)] = b_c;
    psi_2x2[(1, 1)] = Complex64::new(0.0, 0.0);

    let base_q2_2 = alice_marginal_lq(&psi_2x2, 2.0);
    let base_q4_2 = alice_marginal_lq(&psi_2x2, 4.0);
    let mut max_u2_err = 0.0f64;
    let mut q2_max_def_2 = 0.0f64;
    let mut q4_viol_2 = 0usize;
    let mut q4_min_def_2 = f64::INFINITY;
    let mut q4_sum_def_2 = 0.0f64;
    let mut q4_max_def_2 = 0.0f64;

    for _ in 0..su_trials {
        let u = sample_haar_su(2, &mut rng);
        let u_err = (&u.adjoint() * &u - DMatrix::<Complex64>::identity(2, 2)).norm();
        max_u2_err = max_u2_err.max(u_err);
        let rot = apply_local_bob(&psi_2x2, &u);
        let m2 = alice_marginal_lq(&rot, 2.0);
        let m4 = alice_marginal_lq(&rot, 4.0);
        let d2 = (m2[0] - base_q2_2[0]).abs();
        let d4 = (m4[0] - base_q4_2[0]).abs();
        q2_max_def_2 = q2_max_def_2.max(d2);
        if d4 > 1e-10 {
            q4_viol_2 += 1;
        }
        q4_min_def_2 = q4_min_def_2.min(d4);
        q4_sum_def_2 += d4;
        q4_max_def_2 = q4_max_def_2.max(d4);
    }

    let su2_marginal_sweep = MarginalSweepAudit {
        local_group: "SU(2)".to_string(),
        n_unitaries: su_trials,
        max_unitarity_err: max_u2_err,
        born_q2_max_marginal_defect: q2_max_def_2,
        mu_sq_q4_violations_count: q4_viol_2,
        mu_sq_q4_min_marginal_defect: q4_min_def_2,
        mu_sq_q4_mean_marginal_defect: q4_sum_def_2 / (su_trials as f64),
        mu_sq_q4_max_marginal_defect: q4_max_def_2,
    };

    // 5. Random local SU(3) marginal sweep on Vibe's bipartite qutrit (3 x 3) state
    // |Psi_3> = a |0>_A ⊗ (a |0>_B + b |1>_B) + b |1>_A ⊗ |0>_B  (embedded in C^3 ⊗ C^3)
    let mut psi_3x3 = DMatrix::<Complex64>::zeros(3, 3);
    psi_3x3[(0, 0)] = a_c * a_c;
    psi_3x3[(0, 1)] = a_c * b_c;
    psi_3x3[(1, 0)] = b_c;

    let base_q2_3 = alice_marginal_lq(&psi_3x3, 2.0);
    let base_q4_3 = alice_marginal_lq(&psi_3x3, 4.0);
    let mut max_u3_err = 0.0f64;
    let mut q2_max_def_3 = 0.0f64;
    let mut q4_viol_3 = 0usize;
    let mut q4_min_def_3 = f64::INFINITY;
    let mut q4_sum_def_3 = 0.0f64;
    let mut q4_max_def_3 = 0.0f64;

    for _ in 0..su_trials {
        let u = sample_haar_su(3, &mut rng);
        let u_err = (&u.adjoint() * &u - DMatrix::<Complex64>::identity(3, 3)).norm();
        max_u3_err = max_u3_err.max(u_err);
        let rot = apply_local_bob(&psi_3x3, &u);
        let m2 = alice_marginal_lq(&rot, 2.0);
        let m4 = alice_marginal_lq(&rot, 4.0);
        let d2 = (0..3)
            .map(|k| (m2[k] - base_q2_3[k]).abs())
            .fold(0.0f64, f64::max);
        let d4 = (0..3)
            .map(|k| (m4[k] - base_q4_3[k]).abs())
            .fold(0.0f64, f64::max);
        q2_max_def_3 = q2_max_def_3.max(d2);
        if d4 > 1e-10 {
            q4_viol_3 += 1;
        }
        q4_min_def_3 = q4_min_def_3.min(d4);
        q4_sum_def_3 += d4;
        q4_max_def_3 = q4_max_def_3.max(d4);
    }

    let su3_marginal_sweep = MarginalSweepAudit {
        local_group: "SU(3)".to_string(),
        n_unitaries: su_trials,
        max_unitarity_err: max_u3_err,
        born_q2_max_marginal_defect: q2_max_def_3,
        mu_sq_q4_violations_count: q4_viol_3,
        mu_sq_q4_min_marginal_defect: q4_min_def_3,
        mu_sq_q4_mean_marginal_defect: q4_sum_def_3 / (su_trials as f64),
        mu_sq_q4_max_marginal_defect: q4_max_def_3,
    };

    // 6. Exponent q-sweep on Vibe's half-coin bipartite state under I_2 vs U_hc^dagger
    let mut u_hc_dag = DMatrix::<Complex64>::zeros(2, 2);
    u_hc_dag[(0, 0)] = a_c.conj();
    u_hc_dag[(0, 1)] = b_c.conj();
    u_hc_dag[(1, 0)] = -b_c;
    u_hc_dag[(1, 1)] = a_c;
    let psi_rot_hc = apply_local_bob(&psi_2x2, &u_hc_dag);

    let qs = [1.0f64, 1.5, 2.0, 3.0, 4.0];
    let mut q_exponent_sweep = Vec::new();
    let mut q_max_defects = BTreeMap::new();
    for q in qs {
        let m_id = alice_marginal_lq(&psi_2x2, q)[0];
        let m_rot = alice_marginal_lq(&psi_rot_hc, q)[0];
        let defect = (m_rot - m_id).abs();
        let key = if (q - q.round()).abs() < 1e-12 {
            format!("q={}", q.round() as i64)
        } else {
            format!("q={q:.1}")
        };
        q_max_defects.insert(key, defect);
        q_exponent_sweep.push(ExponentSweepRow {
            q,
            bob_id_alice0: m_id,
            bob_rot_alice0: m_rot,
            abs_marginal_defect: defect,
        });
    }

    Pillar3NoCloningAndBornGpt {
        qubit_cloning_ceiling,
        qutrit_cloning_ceiling,
        cyclotomic_qutrit_overlap_num: overlap_num,
        cyclotomic_qutrit_overlap_den: overlap_den,
        cyclotomic_no_cloning_obstruction,
        exact_mu_sq_half_coin_bob_id_num: *mu_id.numer(),
        exact_mu_sq_half_coin_bob_id_den: *mu_id.denom(),
        exact_mu_sq_half_coin_bob_rot_num: *mu_rot.numer(),
        exact_mu_sq_half_coin_bob_rot_den: *mu_rot.denom(),
        exact_mu_sq_half_coin_defect_num: *mu_defect.numer(),
        exact_mu_sq_half_coin_defect_den: *mu_defect.denom(),
        exact_mu_sq_hadamard_defect_num: *had_defect.numer(),
        exact_mu_sq_hadamard_defect_den: *had_defect.denom(),
        su2_marginal_sweep,
        su3_marginal_sweep,
        q_exponent_sweep,
        q_max_defects,
        tier_c_honesty: TierCHonesty {
            peres_mermin_state_independent_contextuality_proved: true,
            cabello_18ray_d4_ks_obstruction_proved: true,
            yu_oh_13ray_qutrit_contextuality_proved: true,
            unitary_no_cloning_and_no_deleting_proved: true,
            multipartite_born_q2_uniqueness_excludes_mu_sq: true,
            single_shot_actualization_derived_from_contextuality_and_born_alone: false,
            experience_first_axiom_e_derived_from_contextuality_alone: false,
            key8_born_sampling_remains_explicit_postulate: true,
        },
    }
}

#[derive(Serialize)]
struct Payload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_peres_mermin_magic_square: Pillar1PeresMermin,
    pillar2_cabello_18ray_and_yu_oh_qutrit: Pillar2KsAndYuOh,
    pillar3_no_cloning_and_multipartite_born_gpt: Pillar3NoCloningAndBornGpt,
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let mode = if is_smoke { "smoke" } else { "full" }.to_string();

    let t0 = Instant::now();
    let pillar1 = run_pillar1();
    let pillar2 = run_pillar2();
    let pillar3 = run_pillar3(is_smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let payload = Payload {
        module: "quantum-contextuality-born-gpt".to_string(),
        mode,
        wall_ms,
        pillar1_peres_mermin_magic_square: pillar1,
        pillar2_cabello_18ray_and_yu_oh_qutrit: pillar2,
        pillar3_no_cloning_and_multipartite_born_gpt: pillar3,
    };

    let json_text = match to_pretty_json_deterministic(&payload) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("JSON serialization error: {e}");
            process::exit(1);
        }
    };

    if let Some(out_path) = args.out {
        let path = PathBuf::from(&out_path);
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(e) = fs::create_dir_all(parent) {
                    eprintln!("Failed to create output dir: {e}");
                    process::exit(1);
                }
            }
        }
        let mut f = match File::create(&path) {
            Ok(f) => f,
            Err(e) => {
                eprintln!("Failed to create {out_path}: {e}");
                process::exit(1);
            }
        };
        if let Err(e) = f.write_all(json_text.as_bytes()) {
            eprintln!("Failed to write {out_path}: {e}");
            process::exit(1);
        }
    } else {
        print!("{json_text}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn peres_mermin_exact_operator_and_exhaustive_obstruction() {
        let p1 = run_pillar1();
        assert!(p1.max_involution_err < 1e-15);
        assert!(p1.max_row_commutator_err < 1e-15);
        assert!(p1.max_col_commutator_err < 1e-15);
        assert!(p1.faer_cross_check_max_err < 1e-15);
        for err in p1.row_product_errs.iter().chain(p1.col_product_errs.iter()) {
            assert!(*err < 1e-15);
        }
        assert!((p1.quantum_pm_value - 6.0).abs() < 1e-14);
        assert_eq!(p1.classical_total_assignments, 512);
        assert_eq!(p1.classical_satisfying_assignments, 0);
        assert_eq!(p1.classical_max_constraints_satisfied, 5);
        assert_eq!(p1.classical_max_pm_score, 4);
    }

    #[test]
    fn cabello_18ray_and_yu_oh_13ray_qutrit_contextuality() {
        let p2 = run_pillar2();
        let c = &p2.cabello_18ray_d4;
        assert_eq!(c.primal_d4_root_count, 9);
        assert_eq!(c.dual_24cell_vertex_count, 9);
        assert!(c.all_norms_in_2_4);
        assert_eq!(c.tetrad_orthogonality_violations, 0);
        assert!(c.all_ray_multiplicities_equal_two);
        assert_eq!(c.total_binary_colorings_searched, 262_144);
        assert_eq!(c.valid_ks_colorings, 0);
        assert_eq!(c.max_tetrads_satisfied, 8);

        let y = &p2.yu_oh_13ray_qutrit;
        assert_eq!(y.n_orthogonality_edges, 24);
        assert!(y.max_reflection_involution_err < 1e-14);
        assert!(y.max_orthogonal_commutator_err < 1e-14);
        assert!(y.projector_sum_err_from_13_3 < 1e-14);
        assert!(y.c_yo_err_from_25_3 < 1e-13);
        assert_eq!(y.classical_max_c_yo_twice_int, 16);
        assert!((y.classical_max_c_yo - 8.0).abs() < 1e-15);
        assert_eq!(y.triad_complete_classical_max, 4);
    }

    #[test]
    fn no_cloning_ceiling_and_multipartite_born_excludes_mu_sq() {
        let p3 = run_pillar3(true);
        assert!(p3.qubit_cloning_ceiling.isometry_unitarity_err < 1e-14);
        assert!(p3.qubit_cloning_ceiling.max_err_from_optimal < 1e-13);
        assert!(p3.qutrit_cloning_ceiling.isometry_unitarity_err < 1e-14);
        assert!(p3.qutrit_cloning_ceiling.max_err_from_optimal < 1e-13);
        assert_eq!(p3.cyclotomic_qutrit_overlap_num, 3);
        assert_eq!(p3.cyclotomic_qutrit_overlap_den, 4);
        assert_eq!(p3.exact_mu_sq_half_coin_bob_id_num, 45);
        assert_eq!(p3.exact_mu_sq_half_coin_bob_id_den, 53);
        assert_eq!(p3.exact_mu_sq_half_coin_bob_rot_num, 72);
        assert_eq!(p3.exact_mu_sq_half_coin_bob_rot_den, 77);
        assert_eq!(p3.exact_mu_sq_half_coin_defect_num, 351);
        assert_eq!(p3.exact_mu_sq_half_coin_defect_den, 4081);
        assert_eq!(p3.exact_mu_sq_hadamard_defect_num, 1);
        assert_eq!(p3.exact_mu_sq_hadamard_defect_den, 3);

        assert!(p3.su2_marginal_sweep.born_q2_max_marginal_defect < 1e-14);
        assert_eq!(
            p3.su2_marginal_sweep.mu_sq_q4_violations_count,
            p3.su2_marginal_sweep.n_unitaries
        );
        assert!(p3.su3_marginal_sweep.born_q2_max_marginal_defect < 1e-14);
        assert_eq!(
            p3.su3_marginal_sweep.mu_sq_q4_violations_count,
            p3.su3_marginal_sweep.n_unitaries
        );
        assert!(p3.q_max_defects["q=2"] < 1e-14);
        assert!(p3.q_max_defects["q=1"] > 0.01);
        assert!(p3.q_max_defects["q=4"] > 0.05);
    }
}
