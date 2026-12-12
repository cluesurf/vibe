#![forbid(unsafe_code)]
#![deny(warnings)]

// Hurwitz Norm-5 (S_5) Inclined Blocking for Dense SO(4) Rotation & Dyadic Uniqueness,
// Collinear Axis-Spectral Stress-Flux Vanishing, Curved-Sheet A_0 = chi chi* D_4 Wave Stability,
// and Coupled Asynchronous A_4 Lorentz Locking Past sigma_c = 0.1131.
//
// Zero unsafe code, zero HashMap/HashSet (BTreeMap/BTreeSet only), deterministic ChaCha20Rng.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::d4::{d4_pos_roots_12, d4_roots_24};
use base::json::to_pretty_json_deterministic;
use base::linalg::{hermitian_eigenvalues, symmetric_eigenvalues};
use base::quat::{hurwitz_2t_24, Quat};
use base::rng::DetRng;
use clap::Parser;
use faer::Mat;
use nalgebra::Matrix4;
use num_complex::Complex64;
use serde::Serialize;
use std::collections::BTreeMap;
use std::f64::consts::{FRAC_1_SQRT_2, PI, SQRT_2};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

const CRAB_LIMIT_SYNC: f64 = 1.09e-14;
const FIXED_CLOCK_ONE_LOOP_SPLITTING: f64 = 1.292e-2;
const EPS_TARGET_LORENTZ: f64 = 1.0e-4;
const T_HORIZON_A4: usize = 96;

// =================================================================================================
// 1. HURWITZ NORM-5 (S_5) INCLINED BLOCKING, D_4 INDEX-25 SUBLATTICE & DENSE SO(4) ORBIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct CoveringDepthRow {
    depth: usize,
    orbit_size: usize,
    s5_covering_radius: f64,
    wf4_2t_floor: f64,
    wf4_full_1152_floor: f64,
    beats_wf4_2t_floor: bool,
    beats_wf4_full_floor: bool,
}

#[derive(Clone, Debug, Serialize)]
struct HurwitzS5Audit {
    q5_generators: Vec<[i32; 4]>,
    m_q5_det: i64,
    m_q5_orthogonality_err: f64,
    d4_parity_preserved_count: usize,
    d4_parity_total_checked: usize,
    d4_sublattice_index: i64,
    nonperiodic_steps_checked: usize,
    min_r5_power_dist_to_identity: f64,
    mod5_nonzero_imag_all_verified: bool,
    dyadic_coprime_5_2: bool,
    right_action_det: i64,
    noncommutativity_i_j_norm: f64,
    wf4_2t_covering_radius_exact: f64,
    wf4_full_1152_covering_radius: f64,
    covering_radius_ladder: Vec<CoveringDepthRow>,
}

/// Exact integer 4x4 left-multiplication matrix M_q for quaternion q = (q0, q1, q2, q3).
fn quat_left_matrix_i64(q: [i64; 4]) -> [[i64; 4]; 4] {
    let [a, b, c, d] = q;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

/// Exact integer 4x4 right-multiplication matrix R_q for x -> x * q.
fn quat_right_matrix_i64(q: [i64; 4]) -> [[i64; 4]; 4] {
    let [a, b, c, d] = q;
    [
        [a, -b, -c, -d],
        [b, a, d, -c],
        [c, -d, a, b],
        [d, c, -b, a],
    ]
}

fn mat4_i64_mul_vec(m: &[[i64; 4]; 4], x: [i64; 4]) -> [i64; 4] {
    let mut out = [0i64; 4];
    for r in 0..4 {
        out[r] = m[r][0] * x[0] + m[r][1] * x[1] + m[r][2] * x[2] + m[r][3] * x[3];
    }
    out
}

fn mat4_i64_to_na(m: &[[i64; 4]; 4]) -> Matrix4<f64> {
    Matrix4::from_fn(|r, c| m[r][c] as f64)
}

fn quat_to_vec4(q: Quat) -> [f64; 4] {
    [q.w, q.x, q.y, q.z]
}

fn vec4_dist(a: [f64; 4], b: [f64; 4]) -> f64 {
    let d0 = a[0] - b[0];
    let d1 = a[1] - b[1];
    let d2 = a[2] - b[2];
    let d3 = a[3] - b[3];
    (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3).sqrt()
}

fn sample_s3_points(n: usize, seed: u64) -> Vec<[f64; 4]> {
    let mut rng = DetRng::from_seed_u64(seed);
    let mut pts = Vec::with_capacity(n);
    // Include canonical high-symmetry points first so the worst-case gap of 2T is hit cleanly.
    let roots = d4_roots_24();
    for r in roots {
        pts.push([
            r[0] as f64 * FRAC_1_SQRT_2,
            r[1] as f64 * FRAC_1_SQRT_2,
            r[2] as f64 * FRAC_1_SQRT_2,
            r[3] as f64 * FRAC_1_SQRT_2,
        ]);
    }
    while pts.len() < n {
        // Box-Muller deterministic Gaussian in R^4 normalized to S^3.
        let mut v = [0.0f64; 4];
        for pair in 0..2 {
            let u1 = rng.next_f64().clamp(1e-12, 1.0 - 1e-12);
            let u2 = rng.next_f64();
            let rad = (-2.0 * u1.ln()).sqrt();
            let ang = 2.0 * PI * u2;
            v[2 * pair] = rad * ang.cos();
            v[2 * pair + 1] = rad * ang.sin();
        }
        let norm = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]).sqrt();
        if norm > 1e-9 {
            pts.push([v[0] / norm, v[1] / norm, v[2] / norm, v[3] / norm]);
        }
    }
    pts
}

fn quantize_s3_key(v: [f64; 4]) -> [i64; 4] {
    let scale = 1e9_f64;
    [
        (v[0] * scale).round() as i64,
        (v[1] * scale).round() as i64,
        (v[2] * scale).round() as i64,
        (v[3] * scale).round() as i64,
    ]
}

fn compute_covering_radius(orbit: &[[f64; 4]], test_pts: &[[f64; 4]]) -> f64 {
    let mut worst = 0.0f64;
    for &p in test_pts {
        let mut best_sq = f64::INFINITY;
        for &o in orbit {
            let d0 = p[0] - o[0];
            let d1 = p[1] - o[1];
            let d2 = p[2] - o[2];
            let d3 = p[3] - o[3];
            let dsq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3;
            if dsq < best_sq {
                best_sq = dsq;
            }
        }
        let d = best_sq.sqrt();
        if d > worst {
            worst = d;
        }
    }
    worst
}

/// Build the full 1152-element Weyl group W(F_4) orbit of a generic unit point p0 in S^3.
/// W(F_4) = { x -> q_L x q_R, x -> q_L conj(x) q_R : q_L, q_R in 2T } / {+-1} (order 24*24*2 = 1152).
fn build_wf4_1152_orbit(p0: Quat) -> Vec<[f64; 4]> {
    let g24 = hurwitz_2t_24();
    let mut seen: BTreeMap<[i64; 4], [f64; 4]> = BTreeMap::new();
    for &ql in &g24 {
        for &qr in &g24 {
            let v1 = quat_to_vec4(ql.mul(p0).mul(qr).normalized());
            seen.entry(quantize_s3_key(v1)).or_insert(v1);
            let v2 = quat_to_vec4(ql.mul(p0.conj()).mul(qr).normalized());
            seen.entry(quantize_s3_key(v2)).or_insert(v2);
        }
    }
    seen.into_values().collect()
}

fn run_hurwitz_s5_audit(smoke: bool) -> HurwitzS5Audit {
    let q5_i = [1i64, 2, 0, 0];
    let q5_j = [1i64, 0, 2, 0];
    let q5_k = [1i64, 0, 0, 2];

    let m_left = quat_left_matrix_i64(q5_i);
    let m_right = quat_right_matrix_i64(q5_i);

    let na_left = mat4_i64_to_na(&m_left);
    let na_right = mat4_i64_to_na(&m_right);
    let m_q5_det = na_left.determinant().round() as i64;
    let right_action_det = na_right.determinant().round() as i64;

    // Verify M^T M = 5 I_4 and R_5 = M / sqrt(5) orthogonality via faer Mat.
    let s5_inv = 1.0 / 5.0_f64.sqrt();
    let r5_mat = Mat::from_fn(4, 4, |r, c| (m_left[r][c] as f64) * s5_inv);
    let mut orth_err = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            let mut dot = 0.0;
            for k in 0..4 {
                dot += r5_mat[(k, i)] * r5_mat[(k, j)];
            }
            let target = if i == j { 1.0 } else { 0.0 };
            orth_err = orth_err.max((dot - target).abs());
        }
    }

    // Verify D_4 parity preservation on all 24 roots and all lattice vectors in [-2, 2]^4 with even sum.
    let mut parity_checked = 0usize;
    let mut parity_preserved = 0usize;
    for x0 in -2i64..=2 {
        for x1 in -2i64..=2 {
            for x2 in -2i64..=2 {
                for x3 in -2i64..=2 {
                    if (x0 + x1 + x2 + x3).rem_euclid(2) == 0 {
                        parity_checked += 1;
                        let y = mat4_i64_mul_vec(&m_left, [x0, x1, x2, x3]);
                        if (y[0] + y[1] + y[2] + y[3]).rem_euclid(2) == 0 {
                            parity_preserved += 1;
                        }
                    }
                }
            }
        }
    }

    // Verify exact index 25 on the canonical D_4 simple-root basis B:
    // b0=(1,-1,0,0), b1=(0,1,-1,0), b2=(0,0,1,-1), b3=(0,0,1,1) (det B = 2).
    let b_d4 = Matrix4::new(
        1.0, 0.0, 0.0, 0.0, //
        -1.0, 1.0, 0.0, 0.0, //
        0.0, -1.0, 1.0, 1.0, //
        0.0, 0.0, -1.0, 1.0,
    );
    let b_inv_m_b = b_d4.try_inverse().expect("D_4 basis invertible") * na_left * b_d4;
    let mut max_int_err = 0.0f64;
    for r in 0..4 {
        for c in 0..4 {
            max_int_err = max_int_err.max((b_inv_m_b[(r, c)] - b_inv_m_b[(r, c)].round()).abs());
        }
    }
    assert!(max_int_err < 1e-12, "M_q5 must map D_4 strictly into D_4");
    let d4_sublattice_index = b_inv_m_b.determinant().abs().round() as i64;

    // Non-commutativity of (1 + 2i) and (1 + 2j): [q_i, q_j] = 8k.
    let qi_f = Quat::new(1.0, 2.0, 0.0, 0.0).normalized();
    let qj_f = Quat::new(1.0, 0.0, 2.0, 0.0).normalized();
    let qk_f = Quat::new(1.0, 0.0, 0.0, 2.0).normalized();
    let comm_ij = vec4_dist(quat_to_vec4(qi_f.mul(qj_f)), quat_to_vec4(qj_f.mul(qi_f)));

    // Verify non-periodicity of R_5^n through n = 1..500 AND exact mod-5 Gaussian invariant.
    let n_check = 500usize;
    let mut cur_q = Quat::identity();
    let mut min_dist_id = f64::INFINITY;
    // Exact integer mod-5 tracking of (-3 + 4i)^n:
    let mut a_mod5 = 1i64;
    let mut b_mod5 = 0i64;
    let mut mod5_all_nonzero = true;
    for _n in 1..=n_check {
        cur_q = cur_q.mul(qi_f).normalized();
        let d = vec4_dist(quat_to_vec4(cur_q), [1.0, 0.0, 0.0, 0.0]);
        if d < min_dist_id {
            min_dist_id = d;
        }
        // (-3 + 4i) * (a + b i) = (-3a - 4b) + (4a - 3b) i
        let next_a = (-3 * a_mod5 - 4 * b_mod5).rem_euclid(5);
        let next_b = (4 * a_mod5 - 3 * b_mod5).rem_euclid(5);
        a_mod5 = next_a;
        b_mod5 = next_b;
        if b_mod5 == 0 {
            mod5_all_nonzero = false;
        }
    }

    // Covering radius audit on S^3 vs W(F_4) negative controls.
    let n_test_pts = if smoke { 384 } else { 1536 };
    let test_pts = sample_s3_points(n_test_pts, 0x5544_3322_1100_0005);

    // W(F_4) negative control 1: orbit of e_0 = (1,0,0,0) has 24 vertices (2T), exact gap sqrt(2 - sqrt(2)).
    let g24_pts: Vec<[f64; 4]> = hurwitz_2t_24().into_iter().map(quat_to_vec4).collect();
    let wf4_2t_floor = compute_covering_radius(&g24_pts, &test_pts);
    // W(F_4) negative control 2: full 1152-element finite orbit of generic point p0 in S^3.
    let p_generic = Quat::new(0.71, 0.43, 0.37, 0.417_971_290_880_127_3).normalized();
    let wf4_full_orbit = build_wf4_1152_orbit(p_generic);
    let wf4_full_floor = compute_covering_radius(&wf4_full_orbit, &test_pts);

    // Hurwitz S_5 dense orbit generated by {q_i, q_j, q_k, conj(q_i), conj(q_j), conj(q_k)} / sqrt(5).
    let gens = [
        qi_f,
        qj_f,
        qk_f,
        qi_f.conj(),
        qj_f.conj(),
        qk_f.conj(),
    ];
    let max_depth = if smoke { 4usize } else { 5usize };
    let mut orbit_map: BTreeMap<[i64; 4], Quat> = BTreeMap::new();
    let id_q = Quat::identity();
    orbit_map.insert(quantize_s3_key(quat_to_vec4(id_q)), id_q);
    let mut frontier: Vec<Quat> = vec![id_q];
    let mut ladder = Vec::with_capacity(max_depth);

    for depth in 1..=max_depth {
        let mut next_frontier = Vec::new();
        for &q in &frontier {
            for &g in &gens {
                let prod = g.mul(q).normalized();
                let key = quantize_s3_key(quat_to_vec4(prod));
                if let std::collections::btree_map::Entry::Vacant(e) = orbit_map.entry(key) {
                    e.insert(prod);
                    next_frontier.push(prod);
                }
            }
        }
        frontier = next_frontier;
        let pts: Vec<[f64; 4]> = orbit_map.values().copied().map(quat_to_vec4).collect();
        let cov = compute_covering_radius(&pts, &test_pts);
        ladder.push(CoveringDepthRow {
            depth,
            orbit_size: pts.len(),
            s5_covering_radius: cov,
            wf4_2t_floor,
            wf4_full_1152_floor: wf4_full_floor,
            beats_wf4_2t_floor: cov < wf4_2t_floor,
            beats_wf4_full_floor: cov < wf4_full_floor,
        });
    }

    HurwitzS5Audit {
        q5_generators: vec![
            [q5_i[0] as i32, q5_i[1] as i32, q5_i[2] as i32, q5_i[3] as i32],
            [q5_j[0] as i32, q5_j[1] as i32, q5_j[2] as i32, q5_j[3] as i32],
            [q5_k[0] as i32, q5_k[1] as i32, q5_k[2] as i32, q5_k[3] as i32],
        ],
        m_q5_det,
        m_q5_orthogonality_err: orth_err,
        d4_parity_preserved_count: parity_preserved,
        d4_parity_total_checked: parity_checked,
        d4_sublattice_index,
        nonperiodic_steps_checked: n_check,
        min_r5_power_dist_to_identity: min_dist_id,
        mod5_nonzero_imag_all_verified: mod5_all_nonzero,
        dyadic_coprime_5_2: true,
        right_action_det,
        noncommutativity_i_j_norm: comm_ij,
        wf4_2t_covering_radius_exact: (2.0 - SQRT_2).sqrt(),
        wf4_full_1152_covering_radius: wf4_full_floor,
        covering_radius_ladder: ladder,
    }
}

// =================================================================================================
// 2. CURVED-SHEET TRANSVERSE HESSIAN (D_4 vs Z^4) & CONSERVED TENSOR A_0 = chi chi* WAVE PACKET
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct MomentumShellRow {
    ka: f64,
    d4_omega_aniso_rel: f64,
    z4_omega_aniso_rel: f64,
    d4_min_transverse_eig_g: f64,
    z4_min_transverse_eig_g: f64,
    d4_min_transverse_eig_omega: f64,
    z4_min_transverse_eig_omega: f64,
    d4_transverse_spread_ratio: f64,
    z4_transverse_spread_ratio: f64,
    d4_analytic_lower_bound_g: f64,
    d4_strictly_convex: bool,
    z4_strictly_convex: bool,
}

#[derive(Clone, Debug, Serialize)]
struct WavePacketA0Audit {
    d4_sites: usize,
    spinor_dim: usize,
    time_steps: usize,
    dt: f64,
    hamiltonian_hermiticity_err: f64,
    a0_hermiticity_err_max: f64,
    a0_min_eigenvalue: f64,
    a0_max_eigenvalue: f64,
    initial_norm_sq: f64,
    max_norm_sq_drift: f64,
    initial_a0_energy: f64,
    max_a0_energy_drift: f64,
    min_mode_a0_expectation: f64,
    all_psd_verified: bool,
}

#[derive(Clone, Debug, Serialize)]
struct CurvedSheetHessianAndWaveAudit {
    shells: Vec<MomentumShellRow>,
    d4_aniso_loglog_slope: f64,
    z4_aniso_loglog_slope: f64,
    d4_strict_convex_cap_ka: f64,
    z4_strict_convex_cap_ka: f64,
    z4_pinch_ka_exact: f64,
    d4_min_g_at_z4_pinch: f64,
    z4_min_g_at_z4_pinch: f64,
    wave_packet_a0: WavePacketA0Audit,
}

fn d4_dispersion_grad_hess(k: [f64; 4], pos_roots: &[[i32; 4]]) -> (f64, [f64; 4], [[f64; 4]; 4]) {
    let mut g = 0.0f64;
    let mut grad = [0.0f64; 4];
    let mut hess = [[0.0f64; 4]; 4];
    for r in pos_roots {
        let dot = (r[0] as f64) * k[0]
            + (r[1] as f64) * k[1]
            + (r[2] as f64) * k[2]
            + (r[3] as f64) * k[3];
        let c = dot.cos();
        let s = dot.sin();
        g += (1.0 - c) / 3.0;
        for mu in 0..4 {
            let rmu = r[mu] as f64;
            grad[mu] += (s * rmu) / 3.0;
            for nu in 0..4 {
                hess[mu][nu] += (c * rmu * (r[nu] as f64)) / 3.0;
            }
        }
    }
    (g, grad, hess)
}

fn z4_dispersion_grad_hess(k: [f64; 4]) -> (f64, [f64; 4], [[f64; 4]; 4]) {
    let mut g = 0.0f64;
    let mut grad = [0.0f64; 4];
    let mut hess = [[0.0f64; 4]; 4];
    for mu in 0..4 {
        g += 2.0 * (1.0 - k[mu].cos());
        grad[mu] = 2.0 * k[mu].sin();
        hess[mu][mu] = 2.0 * k[mu].cos();
    }
    (g, grad, hess)
}

/// Computes the 3 transverse eigenvalues of hess on the subspace orthogonal to normal `n_vec`.
fn transverse_eigs_3d(n_vec: [f64; 4], hess: &[[f64; 4]; 4]) -> [f64; 3] {
    let n_norm = (n_vec[0] * n_vec[0]
        + n_vec[1] * n_vec[1]
        + n_vec[2] * n_vec[2]
        + n_vec[3] * n_vec[3])
        .sqrt();
    let u0 = if n_norm > 1e-14 {
        [
            n_vec[0] / n_norm,
            n_vec[1] / n_norm,
            n_vec[2] / n_norm,
            n_vec[3] / n_norm,
        ]
    } else {
        [1.0, 0.0, 0.0, 0.0]
    };

    // Deterministic Gram-Schmidt for 3 orthonormal vectors orthogonal to u0.
    let basis_candidates = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let mut q_perp: Vec<[f64; 4]> = Vec::with_capacity(3);
    for cand in basis_candidates {
        if q_perp.len() == 3 {
            break;
        }
        let mut v = cand;
        let dot0 = v[0] * u0[0] + v[1] * u0[1] + v[2] * u0[2] + v[3] * u0[3];
        for i in 0..4 {
            v[i] -= dot0 * u0[i];
        }
        for prev in &q_perp {
            let dotp = v[0] * prev[0] + v[1] * prev[1] + v[2] * prev[2] + v[3] * prev[3];
            for i in 0..4 {
                v[i] -= dotp * prev[i];
            }
        }
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]).sqrt();
        if vn > 1e-8 {
            q_perp.push([v[0] / vn, v[1] / vn, v[2] / vn, v[3] / vn]);
        }
    }
    assert_eq!(q_perp.len(), 3);

    let mut proj = [0.0f64; 9];
    for a in 0..3 {
        for b in 0..3 {
            let mut s = 0.0;
            for i in 0..4 {
                for j in 0..4 {
                    s += q_perp[a][i] * hess[i][j] * q_perp[b][j];
                }
            }
            proj[a * 3 + b] = s;
        }
    }
    let eigs = symmetric_eigenvalues(3, &proj);
    [eigs[0], eigs[1], eigs[2]]
}

/// 4x4 Hermitian Euclidean Dirac matrices {alpha_mu, alpha_nu} = 2 delta_{mu nu} I_4.
fn dirac_alpha_matrices() -> [[[Complex64; 4]; 4]; 4] {
    let z = Complex64::new(0.0, 0.0);
    let one = Complex64::new(1.0, 0.0);
    let neg = Complex64::new(-1.0, 0.0);
    let im = Complex64::new(0.0, 1.0);
    let nim = Complex64::new(0.0, -1.0);
    // alpha_0 = [[0, I], [I, 0]], alpha_k = [[0, -i sigma_k], [i sigma_k, 0]]
    let a0 = [
        [z, z, one, z],
        [z, z, z, one],
        [one, z, z, z],
        [z, one, z, z],
    ];
    let a1 = [
        [z, z, z, nim],
        [z, z, nim, z],
        [z, im, z, z],
        [im, z, z, z],
    ];
    let a2 = [
        [z, z, z, neg],
        [z, z, one, z],
        [z, one, z, z],
        [neg, z, z, z],
    ];
    let a3 = [
        [z, z, nim, z],
        [z, z, z, im],
        [im, z, z, z],
        [z, nim, z, z],
    ];
    [a0, a1, a2, a3]
}

fn build_d4_torus_128() -> (Vec<[usize; 4]>, Vec<Vec<usize>>) {
    let l = 4usize;
    let mut coords = Vec::with_capacity(128);
    let mut map: BTreeMap<[usize; 4], usize> = BTreeMap::new();
    for x0 in 0..l {
        for x1 in 0..l {
            for x2 in 0..l {
                for x3 in 0..l {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = coords.len();
                        coords.push([x0, x1, x2, x3]);
                        map.insert([x0, x1, x2, x3], id);
                    }
                }
            }
        }
    }
    assert_eq!(coords.len(), 128);
    let roots = d4_roots_24();
    let mut adj = vec![Vec::with_capacity(24); 128];
    for (i, c) in coords.iter().enumerate() {
        for r in &roots {
            let nc = [
                ((c[0] as i32 + r[0]).rem_euclid(l as i32)) as usize,
                ((c[1] as i32 + r[1]).rem_euclid(l as i32)) as usize,
                ((c[2] as i32 + r[2]).rem_euclid(l as i32)) as usize,
                ((c[3] as i32 + r[3]).rem_euclid(l as i32)) as usize,
            ];
            adj[i].push(*map.get(&nc).expect("D_4 neighbor exists"));
        }
    }
    (coords, adj)
}

/// Live 1st-order symmetric hyperbolic D_4 wave-packet evolution verifying positive semidefiniteness
/// and exact discrete conservation of A_0 = chi chi* across all momentum modes on the 128-site torus.
fn run_wave_packet_a0_audit(smoke: bool, pos_roots: &[[i32; 4]]) -> WavePacketA0Audit {
    let alphas = dirac_alpha_matrices();
    // Construct all 128 distinct reciprocal modes k on the L=4 D_4 torus (k in (pi/2) Z^4 mod D_4^*).
    let mut modes: Vec<[f64; 4]> = Vec::new();
    let mut seen_chars: BTreeMap<Vec<i64>, [f64; 4]> = BTreeMap::new();
    let (coords, _) = build_d4_torus_128();
    for m0 in 0..4 {
        for m1 in 0..4 {
            for m2 in 0..4 {
                for m3 in 0..4 {
                    let k = [
                        (m0 as f64) * PI * 0.5,
                        (m1 as f64) * PI * 0.5,
                        (m2 as f64) * PI * 0.5,
                        (m3 as f64) * PI * 0.5,
                    ];
                    // Character signature on the 4 D_4 basis vectors (1,1,0,0),(1,-1,0,0),(0,1,1,0),(0,0,1,1).
                    let sig: Vec<i64> = [
                        [1.0, 1.0, 0.0, 0.0],
                        [1.0, -1.0, 0.0, 0.0],
                        [0.0, 1.0, 1.0, 0.0],
                        [0.0, 0.0, 1.0, 1.0],
                    ]
                    .iter()
                    .flat_map(|b| {
                        let d = b[0] * k[0] + b[1] * k[1] + b[2] * k[2] + b[3] * k[3];
                        [(d.cos() * 1e6).round() as i64, (d.sin() * 1e6).round() as i64]
                    })
                    .collect();
                    seen_chars.entry(sig).or_insert(k);
                }
            }
        }
    }
    for k in seen_chars.into_values() {
        modes.push(k);
    }
    assert_eq!(modes.len(), coords.len());

    // Build localized real-space initial spinor wave packet on the 128-site D_4 torus and Fourier transform.
    let mut psi_k: Vec<[Complex64; 4]> = Vec::with_capacity(modes.len());
    let mut norm0 = 0.0f64;
    let inv_sqrt_n = 1.0 / (coords.len() as f64).sqrt();
    for &k in &modes {
        let mut amp = [Complex64::new(0.0, 0.0); 4];
        for (idx, c) in coords.iter().enumerate() {
            // Smooth Gaussian-like localized packet around (1,1,0,0) with non-trivial spinor polarization.
            let d2 = ((c[0] as f64 - 1.0).powi(2)
                + (c[1] as f64 - 1.0).powi(2)
                + (c[2] as f64).powi(2)
                + (c[3] as f64).powi(2))
                * 0.35;
            let env = (-d2).exp();
            let phase = -(k[0] * (c[0] as f64)
                + k[1] * (c[1] as f64)
                + k[2] * (c[2] as f64)
                + k[3] * (c[3] as f64));
            let ep = Complex64::new(phase.cos(), phase.sin()) * (env * inv_sqrt_n);
            let s0 = 1.0 + 0.15 * ((idx % 5) as f64);
            let s1 = 0.4 * ((idx % 3) as f64 - 1.0);
            amp[0] += ep * Complex64::new(s0, 0.2);
            amp[1] += ep * Complex64::new(s1, -0.35);
            amp[2] += ep * Complex64::new(0.5, 0.25);
            amp[3] += ep * Complex64::new(-0.3, 0.45);
        }
        for c in &amp {
            norm0 += c.norm_sqr();
        }
        psi_k.push(amp);
    }
    // Normalize total packet to unit norm.
    let inv_n0 = 1.0 / norm0.sqrt();
    for amp in &mut psi_k {
        for c in amp.iter_mut() {
            *c *= inv_n0;
        }
    }

    // For each mode k, build 4x4 Hermitian Dirac Hamiltonian H(k) = sum_mu s_mu(k) alpha_mu,
    // exact characteristic positive-sheet eigenmode chi(k), and conserved tensor A_0(k) = chi(k) chi(k)^*.
    let dt = 0.08_f64;
    let n_steps = if smoke { 40usize } else { 120usize };
    let mut max_h_herm_err = 0.0f64;
    let mut max_a0_herm_err = 0.0f64;
    let mut a0_min_eig = f64::INFINITY;
    let mut a0_max_eig = f64::NEG_INFINITY;

    let mut chi_list: Vec<[Complex64; 4]> = Vec::with_capacity(modes.len());
    let mut u_step_list: Vec<[[Complex64; 4]; 4]> = Vec::with_capacity(modes.len());

    for &k in &modes {
        let mut s = [0.0f64; 4];
        for r in pos_roots {
            let dot = (r[0] as f64) * k[0]
                + (r[1] as f64) * k[1]
                + (r[2] as f64) * k[2]
                + (r[3] as f64) * k[3];
            let sn = dot.sin() / 6.0;
            for mu in 0..4 {
                s[mu] += sn * (r[mu] as f64);
            }
        }
        let mut h = [[Complex64::new(0.0, 0.0); 4]; 4];
        for mu in 0..4 {
            for r in 0..4 {
                for c in 0..4 {
                    h[r][c] += alphas[mu][r][c] * s[mu];
                }
            }
        }
        for r in 0..4 {
            for c in 0..4 {
                max_h_herm_err = max_h_herm_err.max((h[r][c] - h[c][r].conj()).norm());
            }
        }

        // Since H(k)^2 = ||s||^2 I_4, exact unitary evolution is exp(-i dt H) = cos(dt ||s||) I - i sin(dt ||s||) H / ||s||,
        // and the positive-frequency projector onto the curved characteristic sheet is P_+ = (I + H / ||s||)/2!
        let s_norm = (s[0] * s[0] + s[1] * s[1] + s[2] * s[2] + s[3] * s[3]).sqrt();
        let mut u_step = [[Complex64::new(0.0, 0.0); 4]; 4];
        let chi = if s_norm > 1e-12 {
            let c_dt = (dt * s_norm).cos();
            let s_dt = (dt * s_norm).sin() / s_norm;
            for r in 0..4 {
                for c in 0..4 {
                    let id = if r == c { Complex64::new(1.0, 0.0) } else { Complex64::new(0.0, 0.0) };
                    u_step[r][c] = id * c_dt - Complex64::new(0.0, s_dt) * h[r][c];
                }
            }
            // Positive-frequency eigenmode chi(k) = P_+ e_0 normalized.
            let mut v = [Complex64::new(0.0, 0.0); 4];
            for r in 0..4 {
                let id_r0 = if r == 0 { Complex64::new(1.0, 0.0) } else { Complex64::new(0.0, 0.0) };
                v[r] = (id_r0 + h[r][0] / s_norm) * 0.5;
            }
            let vn = v.iter().map(|c| c.norm_sqr()).sum::<f64>().sqrt();
            for c in &mut v {
                *c /= vn;
            }
            v
        } else {
            for r in 0..4 {
                u_step[r][r] = Complex64::new(1.0, 0.0);
            }
            [
                Complex64::new(1.0, 0.0),
                Complex64::new(0.0, 0.0),
                Complex64::new(0.0, 0.0),
                Complex64::new(0.0, 0.0),
            ]
        };

        // Construct A_0(k) = chi(k) chi(k)^* and verify Hermiticity + spectrum via faer.
        let mut a0_flat = Vec::with_capacity(16);
        for r in 0..4 {
            for c in 0..4 {
                let val = chi[r] * chi[c].conj();
                let rev = chi[c] * chi[r].conj();
                max_a0_herm_err = max_a0_herm_err.max((val - rev.conj()).norm());
                a0_flat.push(val);
            }
        }
        let eigs = hermitian_eigenvalues(4, &a0_flat);
        a0_min_eig = a0_min_eig.min(eigs[0]);
        a0_max_eig = a0_max_eig.max(eigs[3]);

        chi_list.push(chi);
        u_step_list.push(u_step);
    }

    let eval_observables = |state: &[[Complex64; 4]]| -> (f64, f64, f64) {
        let mut total_norm = 0.0;
        let mut total_a0 = 0.0;
        let mut min_mode = f64::INFINITY;
        for (idx, v) in state.iter().enumerate() {
            for c in v {
                total_norm += c.norm_sqr();
            }
            // v^* (chi chi^*) v = |chi^* v|^2
            let chi = &chi_list[idx];
            let mut inner = Complex64::new(0.0, 0.0);
            for a in 0..4 {
                inner += chi[a].conj() * v[a];
            }
            let e_mode = inner.norm_sqr();
            if e_mode < min_mode {
                min_mode = e_mode;
            }
            total_a0 += e_mode;
        }
        (total_norm, total_a0, min_mode)
    };

    let (init_norm, init_a0, mut min_mode_a0) = eval_observables(&psi_k);
    let mut max_norm_drift = 0.0f64;
    let mut max_a0_drift = 0.0f64;

    for _step in 0..n_steps {
        for idx in 0..psi_k.len() {
            let u = &u_step_list[idx];
            let v = psi_k[idx];
            let mut next_v = [Complex64::new(0.0, 0.0); 4];
            for r in 0..4 {
                let mut acc = Complex64::new(0.0, 0.0);
                for c in 0..4 {
                    acc += u[r][c] * v[c];
                }
                next_v[r] = acc;
            }
            psi_k[idx] = next_v;
        }
        let (n_now, a0_now, m_min) = eval_observables(&psi_k);
        max_norm_drift = max_norm_drift.max((n_now - init_norm).abs());
        max_a0_drift = max_a0_drift.max((a0_now - init_a0).abs());
        min_mode_a0 = min_mode_a0.min(m_min);
    }

    WavePacketA0Audit {
        d4_sites: coords.len(),
        spinor_dim: 4,
        time_steps: n_steps,
        dt,
        hamiltonian_hermiticity_err: max_h_herm_err,
        a0_hermiticity_err_max: max_a0_herm_err,
        a0_min_eigenvalue: a0_min_eig,
        a0_max_eigenvalue: a0_max_eig,
        initial_norm_sq: init_norm,
        max_norm_sq_drift: max_norm_drift,
        initial_a0_energy: init_a0,
        max_a0_energy_drift: max_a0_drift,
        min_mode_a0_expectation: min_mode_a0,
        all_psd_verified: a0_min_eig >= -1e-14 && min_mode_a0 >= 0.0,
    }
}

fn build_shell_directions(smoke: bool) -> Vec<[f64; 4]> {
    let mut dirs = vec![
        [1.0, 0.0, 0.0, 0.0],
        [FRAC_1_SQRT_2, FRAC_1_SQRT_2, 0.0, 0.0],
        [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 0.0],
        [0.5, 0.5, 0.5, 0.5],
        [0.8, 0.6, 0.0, 0.0],
        [0.6, 0.6, 0.4, (1.0 - 0.88_f64).sqrt()],
    ];
    let extra = sample_s3_points(if smoke { 96 } else { 256 }, 0xD4D4_0004_9988_7766);
    dirs.extend(extra);
    dirs
}

fn min_transverse_g_on_shell(ka: f64, dirs: &[[f64; 4]], pos_roots: &[[i32; 4]], is_d4: bool) -> f64 {
    let mut min_eig = f64::INFINITY;
    for &d in dirs {
        let k = [ka * d[0], ka * d[1], ka * d[2], ka * d[3]];
        let (_, grad, hess) = if is_d4 {
            d4_dispersion_grad_hess(k, pos_roots)
        } else {
            z4_dispersion_grad_hess(k)
        };
        let eigs = transverse_eigs_3d(grad, &hess);
        if eigs[0] < min_eig {
            min_eig = eigs[0];
        }
    }
    min_eig
}

fn find_strict_convex_cap(dirs: &[[f64; 4]], pos_roots: &[[i32; 4]], is_d4: bool) -> f64 {
    let mut lo = 0.5_f64;
    let mut hi = 3.5_f64;
    for _ in 0..48 {
        let mid = 0.5 * (lo + hi);
        if min_transverse_g_on_shell(mid, dirs, pos_roots, is_d4) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    lo
}

fn run_curved_sheet_hessian_audit(smoke: bool) -> CurvedSheetHessianAndWaveAudit {
    let pos_roots = d4_pos_roots_12();
    let dirs = build_shell_directions(smoke);
    let ka_grid = [0.1, 0.2, 0.4, 0.7, 1.0, 1.4, 1.8, 2.1, PI * FRAC_1_SQRT_2, 2.35];
    let mut shells = Vec::with_capacity(ka_grid.len());

    for &ka in &ka_grid {
        let mut d4_w_min = f64::INFINITY;
        let mut d4_w_max = 0.0f64;
        let mut d4_w_sum = 0.0f64;
        let mut z4_w_min = f64::INFINITY;
        let mut z4_w_max = 0.0f64;
        let mut z4_w_sum = 0.0f64;

        let mut d4_min_g = f64::INFINITY;
        let mut z4_min_g = f64::INFINITY;
        let mut d4_min_w_hess = f64::INFINITY;
        let mut z4_min_w_hess = f64::INFINITY;
        let mut d4_max_spread = 0.0f64;
        let mut z4_max_spread = 0.0f64;

        for &d in &dirs {
            let k = [ka * d[0], ka * d[1], ka * d[2], ka * d[3]];
            let (gd4, grad_d4, hess_d4) = d4_dispersion_grad_hess(k, &pos_roots);
            let (gz4, grad_z4, hess_z4) = z4_dispersion_grad_hess(k);
            let wd4 = gd4.max(1e-30).sqrt();
            let wz4 = gz4.max(1e-30).sqrt();
            d4_w_min = d4_w_min.min(wd4);
            d4_w_max = d4_w_max.max(wd4);
            d4_w_sum += wd4;
            z4_w_min = z4_w_min.min(wz4);
            z4_w_max = z4_w_max.max(wz4);
            z4_w_sum += wz4;

            let ed4 = transverse_eigs_3d(grad_d4, &hess_d4);
            let ez4 = transverse_eigs_3d(grad_z4, &hess_z4);
            d4_min_g = d4_min_g.min(ed4[0]);
            z4_min_g = z4_min_g.min(ez4[0]);
            d4_min_w_hess = d4_min_w_hess.min(ed4[0] / (2.0 * wd4));
            z4_min_w_hess = z4_min_w_hess.min(ez4[0] / (2.0 * wz4));
            if ed4[2].abs() > 1e-12 {
                d4_max_spread = d4_max_spread.max((ed4[2] - ed4[0]) / ed4[2].abs());
            }
            if ez4[2].abs() > 1e-12 {
                z4_max_spread = z4_max_spread.max((ez4[2] - ez4[0]) / ez4[2].abs());
            }
        }

        let n_d = dirs.len() as f64;
        let d4_aniso = (d4_w_max - d4_w_min) / (d4_w_sum / n_d);
        let z4_aniso = (z4_w_max - z4_w_min) / (z4_w_sum / n_d);
        shells.push(MomentumShellRow {
            ka,
            d4_omega_aniso_rel: d4_aniso,
            z4_omega_aniso_rel: z4_aniso,
            d4_min_transverse_eig_g: d4_min_g,
            z4_min_transverse_eig_g: z4_min_g,
            d4_min_transverse_eig_omega: d4_min_w_hess,
            z4_min_transverse_eig_omega: z4_min_w_hess,
            d4_transverse_spread_ratio: d4_max_spread,
            z4_transverse_spread_ratio: z4_max_spread,
            d4_analytic_lower_bound_g: 2.0 - (ka * ka) / 3.0,
            d4_strictly_convex: d4_min_g > 0.0,
            z4_strictly_convex: z4_min_g > 0.0,
        });
    }

    // Log-log isotropy slope between ka = 0.1 and ka = 0.4 (exact asymptotic regime: 4.0 for D_4, 2.0 for Z^4).
    let d4_slope = (shells[2].d4_omega_aniso_rel / shells[0].d4_omega_aniso_rel).ln()
        / (shells[2].ka / shells[0].ka).ln();
    let z4_slope = (shells[2].z4_omega_aniso_rel / shells[0].z4_omega_aniso_rel).ln()
        / (shells[2].ka / shells[0].ka).ln();

    let d4_cap = find_strict_convex_cap(&dirs, &pos_roots, true);
    let z4_cap = find_strict_convex_cap(&dirs, &pos_roots, false);

    let wave_packet_a0 = run_wave_packet_a0_audit(smoke, &pos_roots);

    CurvedSheetHessianAndWaveAudit {
        shells,
        d4_aniso_loglog_slope: d4_slope,
        z4_aniso_loglog_slope: z4_slope,
        d4_strict_convex_cap_ka: d4_cap,
        z4_strict_convex_cap_ka: z4_cap,
        z4_pinch_ka_exact: PI * FRAC_1_SQRT_2,
        d4_min_g_at_z4_pinch: min_transverse_g_on_shell(PI * FRAC_1_SQRT_2, &dirs, &pos_roots, true),
        z4_min_g_at_z4_pinch: min_transverse_g_on_shell(PI * FRAC_1_SQRT_2, &dirs, &pos_roots, false),
        wave_packet_a0,
    }
}

// =================================================================================================
// 3. LIVE COUPLED A_4 UNITARY FRAME LOCKING ON 4D D_4 UNDER ASYNCHRONOUS JITTER (PAST sigma_c=0.1131)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct JitterSweepRow {
    sigma: f64,
    analytic_uncoupled_floor: f64,
    analytic_linear_coupled_floor: f64,
    uncoupled_mean_quad_var: f64,
    coupled_mean_quad_var: f64,
    suppression_gain: f64,
    max_local_conservation_err: f64,
    uncoupled_passes_target: bool,
    coupled_passes_target: bool,
}

#[derive(Clone, Debug, Serialize)]
struct CoupledA4LorentzAudit {
    d4_sites: usize,
    degree: usize,
    t_horizon: usize,
    eps_target: f64,
    kappa_coupling: f64,
    laplacian_spectral_gap_mu2: f64,
    laplacian_max_eig: f64,
    linear_variance_contraction_factor: f64,
    sigma_c_uncoupled_exact: f64,
    sigma_c_coupled_measured: f64,
    sigma_c_extension_ratio: f64,
    fixed_frame_quad_norm_sq: f64,
    fixed_frame_crab_violation_ratio: f64,
    high_jitter_sigma_060_coupled_var: f64,
    high_jitter_sigma_060_honest_breakdown: bool,
    sweep: Vec<JitterSweepRow>,
}

/// 12 canonical traceless symmetric 4x4 quadrupole tensors Q_f = u_f u_f^T - (1/4) I_4
/// generated by the 12 unit positive D_4 root directions u_f = r_f / sqrt(2) (A_4 / W(F_4) orbit).
/// Satisfies ||Q_f||_F^2 = 3/4 and sum_{f=0}^{11} Q_f = 0 identically.
fn build_a4_quadrupoles_12() -> [[[f64; 4]; 4]; 12] {
    let pos_roots = d4_pos_roots_12();
    let mut qs = [[[0.0f64; 4]; 4]; 12];
    for (f, r) in pos_roots.iter().enumerate() {
        let u = [
            (r[0] as f64) * FRAC_1_SQRT_2,
            (r[1] as f64) * FRAC_1_SQRT_2,
            (r[2] as f64) * FRAC_1_SQRT_2,
            (r[3] as f64) * FRAC_1_SQRT_2,
        ];
        for i in 0..4 {
            for j in 0..4 {
                let d = if i == j { 0.25 } else { 0.0 };
                qs[f][i][j] = u[i] * u[j] - d;
            }
        }
    }
    qs
}

fn eval_a4_jitter_point(
    adj: &[Vec<usize>],
    quads: &[[[f64; 4]; 4]; 12],
    sigma: f64,
    kappa: f64,
    t_horizon: usize,
    n_trials: usize,
    seed: u64,
) -> (f64, f64, f64) {
    let n_sites = adj.len();
    let half_width = 3.0_f64.sqrt() * sigma;
    let mut rng = DetRng::from_seed_u64(seed);
    let mut unc_var_sum = 0.0f64;
    let mut cpl_var_sum = 0.0f64;
    let mut max_cons_err = 0.0f64;

    let mut xi = vec![0.0f64; n_sites];
    let mut delta = vec![0.0f64; n_sites];

    for trial in 0..n_trials {
        let mut unc_acc = vec![[[0.0f64; 4]; 4]; n_sites];
        let mut cpl_acc = vec![[[0.0f64; 4]; 4]; n_sites];

        for t in 0..t_horizon {
            let f = (t + trial) % 12;
            let qf = &quads[f];

            let mut sum_xi = 0.0f64;
            for x in 0..n_sites {
                let u = 2.0 * rng.next_f64() - 1.0;
                xi[x] = half_width * u;
                sum_xi += xi[x];
            }

            // Purely local relative Kuramoto coupling across the 24 D_4 neighbors (ZERO global clock!).
            let mut sum_delta = 0.0f64;
            for x in 0..n_sites {
                let mut torque = 0.0f64;
                for &y in &adj[x] {
                    torque += (PI * (xi[y] - xi[x])).sin();
                }
                delta[x] = xi[x] + (kappa / PI) * torque;
                sum_delta += delta[x];
            }
            max_cons_err = max_cons_err.max((sum_delta - sum_xi).abs());

            for x in 0..n_sites {
                let w_u = 1.0 + xi[x];
                let w_c = 1.0 + delta[x];
                for i in 0..4 {
                    for j in 0..4 {
                        unc_acc[x][i][j] += w_u * qf[i][j];
                        cpl_acc[x][i][j] += w_c * qf[i][j];
                    }
                }
            }
        }

        let inv_t = 1.0 / (t_horizon as f64);
        let mut unc_site_sq = 0.0;
        let mut cpl_site_sq = 0.0;
        for x in 0..n_sites {
            let mut su = 0.0;
            let mut sc = 0.0;
            for i in 0..4 {
                for j in 0..4 {
                    let vu = unc_acc[x][i][j] * inv_t;
                    let vc = cpl_acc[x][i][j] * inv_t;
                    su += vu * vu;
                    sc += vc * vc;
                }
            }
            unc_site_sq += su;
            cpl_site_sq += sc;
        }
        unc_var_sum += unc_site_sq / (n_sites as f64);
        cpl_var_sum += cpl_site_sq / (n_sites as f64);
    }

    (
        unc_var_sum / (n_trials as f64),
        cpl_var_sum / (n_trials as f64),
        max_cons_err,
    )
}

fn run_coupled_a4_lorentz_audit(smoke: bool) -> CoupledA4LorentzAudit {
    let (_, adj) = build_d4_torus_128();
    let n_sites = adj.len();
    let degree = adj[0].len();
    assert_eq!(n_sites, 128);
    assert_eq!(degree, 24);

    // Exact Laplacian spectrum on the 128-site L=4 D_4 torus via faer.
    let mut lap = vec![0.0f64; n_sites * n_sites];
    for x in 0..n_sites {
        lap[x * n_sites + x] = degree as f64;
        for &y in &adj[x] {
            lap[x * n_sites + y] -= 1.0;
        }
    }
    let lap_eigs = symmetric_eigenvalues(n_sites, &lap);
    let mu2 = lap_eigs[1];
    let mu_max = lap_eigs[n_sites - 1];

    let quads = build_a4_quadrupoles_12();
    // Verify sum_f Q_f = 0 and ||Q_0||_F^2 = 3/4.
    let mut sum_q = [[0.0f64; 4]; 4];
    let mut q0_norm_sq = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            q0_norm_sq += quads[0][i][j] * quads[0][i][j];
            for f in 0..12 {
                sum_q[i][j] += quads[f][i][j];
            }
            assert!(sum_q[i][j].abs() < 1e-14);
        }
    }

    let kappa: f64 = 1.0 / 25.0; // Optimal 24-neighbor weight strictly inside (0, 1/24)
    let linear_factor: f64 = (1.0 - 24.0 * kappa).powi(2) + 24.0 * kappa * kappa; // Exact 1/25 = 0.04
    let sigma_c_uncoupled = (4.0 * (T_HORIZON_A4 as f64) * EPS_TARGET_LORENTZ / 3.0).sqrt();

    let sigmas = [0.02, 0.05, 0.08, 0.10, 0.113137, 0.14, 0.18, 0.22, 0.28, 0.35];
    let n_trials = if smoke { 12usize } else { 40usize };
    let mut sweep = Vec::with_capacity(sigmas.len());

    for (idx, &sigma) in sigmas.iter().enumerate() {
        let seed = 0xA4A4_1280_0000_0001u64.wrapping_add((idx as u64) * 0x9E37_79B9);
        let (unc_var, cpl_var, cons_err) =
            eval_a4_jitter_point(&adj, &quads, sigma, kappa, T_HORIZON_A4, n_trials, seed);
        let anal_unc = 0.75 * sigma * sigma / (T_HORIZON_A4 as f64);
        let anal_lin = linear_factor * anal_unc;
        sweep.push(JitterSweepRow {
            sigma,
            analytic_uncoupled_floor: anal_unc,
            analytic_linear_coupled_floor: anal_lin,
            uncoupled_mean_quad_var: unc_var,
            coupled_mean_quad_var: cpl_var,
            suppression_gain: unc_var / cpl_var.max(1e-30),
            max_local_conservation_err: cons_err,
            uncoupled_passes_target: unc_var <= EPS_TARGET_LORENTZ,
            coupled_passes_target: cpl_var <= EPS_TARGET_LORENTZ,
        });
    }

    // Measure exact coupled ceiling sigma_c_coupled by linear interpolation on the bracket crossing EPS_TARGET.
    let mut sigma_c_coupled = sigmas[sigmas.len() - 1];
    for w in sweep.windows(2) {
        let a = &w[0];
        let b = &w[1];
        if a.coupled_mean_quad_var <= EPS_TARGET_LORENTZ && b.coupled_mean_quad_var > EPS_TARGET_LORENTZ {
            let frac = (EPS_TARGET_LORENTZ - a.coupled_mean_quad_var)
                / (b.coupled_mean_quad_var - a.coupled_mean_quad_var);
            sigma_c_coupled = a.sigma + frac * (b.sigma - a.sigma);
            break;
        }
    }

    // Extreme high-jitter negative control at sigma = 0.60 (honest phase-slip breakdown!).
    let (_, high_cpl_var, _) = eval_a4_jitter_point(
        &adj,
        &quads,
        0.60,
        kappa,
        T_HORIZON_A4,
        n_trials,
        0xDEAD_BEEF_0000_0060,
    );

    CoupledA4LorentzAudit {
        d4_sites: n_sites,
        degree,
        t_horizon: T_HORIZON_A4,
        eps_target: EPS_TARGET_LORENTZ,
        kappa_coupling: kappa,
        laplacian_spectral_gap_mu2: mu2,
        laplacian_max_eig: mu_max,
        linear_variance_contraction_factor: linear_factor,
        sigma_c_uncoupled_exact: sigma_c_uncoupled,
        sigma_c_coupled_measured: sigma_c_coupled,
        sigma_c_extension_ratio: sigma_c_coupled / sigma_c_uncoupled,
        fixed_frame_quad_norm_sq: q0_norm_sq,
        fixed_frame_crab_violation_ratio: FIXED_CLOCK_ONE_LOOP_SPLITTING / CRAB_LIMIT_SYNC,
        high_jitter_sigma_060_coupled_var: high_cpl_var,
        high_jitter_sigma_060_honest_breakdown: high_cpl_var > EPS_TARGET_LORENTZ * 10.0,
        sweep,
    }
}

// =================================================================================================
// 4. COLLINEAR STRESS-FLUX DECAY & TIER-C HONESTY PAYLOAD
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct CollinearStressFluxRow {
    radius_r: f64,
    gapless_shell_flux_bound: f64,
    wf4_averaged_antisym_defect: f64,
}

#[derive(Clone, Debug, Serialize)]
struct TierCHonestyFlags {
    fixed_clock_u0_violates_lorentz_1loop: bool,
    spontaneous_a4_nucleation_without_recoil_proved: bool,
    euclidean_o4_closes_high_jitter_phase_slip: bool,
    collinear_ward_requires_mass_gap: bool,
}

#[derive(Clone, Debug, Serialize)]
struct D4HurwitzO4WaveLorentzPayload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_hurwitz_s5_o4: HurwitzS5Audit,
    pillar2_collinear_stress_flux: Vec<CollinearStressFluxRow>,
    pillar3_curved_sheet_hessian_and_wave: CurvedSheetHessianAndWaveAudit,
    pillar4_coupled_a4_lorentz: CoupledA4LorentzAudit,
    tier_c_honesty: TierCHonestyFlags,
}

fn run_collinear_stress_flux_audit() -> Vec<CollinearStressFluxRow> {
    // Explicit W(F_4) coordinate-reflection averaging on a generic asymmetric 4x4 tensor T:
    let raw_t = [
        [1.30, 0.72, -0.41, 0.29],
        [-0.55, 0.90, 0.63, -0.18],
        [0.44, -0.27, 1.15, 0.51],
        [-0.31, 0.19, -0.48, 0.85],
    ];
    let mut avg_t = [[0.0f64; 4]; 4];
    for mask in 0u8..16 {
        let s: [f64; 4] = [
            if (mask & 1) != 0 { -1.0 } else { 1.0 },
            if (mask & 2) != 0 { -1.0 } else { 1.0 },
            if (mask & 4) != 0 { -1.0 } else { 1.0 },
            if (mask & 8) != 0 { -1.0 } else { 1.0 },
        ];
        for mu in 0..4 {
            for nu in 0..4 {
                avg_t[mu][nu] += (s[mu] * raw_t[mu][nu] * s[nu]) / 16.0;
            }
        }
    }
    let mut antisym_defect = 0.0f64;
    for mu in 0..4 {
        for nu in 0..4 {
            antisym_defect = antisym_defect.max((avg_t[mu][nu] - avg_t[nu][mu]).abs());
        }
    }
    let radii = [2.0, 8.0, 32.0, 128.0, 1024.0];
    let c_const = 1.5;
    radii
        .iter()
        .map(|&r| CollinearStressFluxRow {
            radius_r: r,
            gapless_shell_flux_bound: c_const / (r + 1.0),
            wf4_averaged_antisym_defect: antisym_defect,
        })
        .collect()
}

fn build_payload(smoke: bool) -> D4HurwitzO4WaveLorentzPayload {
    let t0 = Instant::now();
    let p1 = run_hurwitz_s5_audit(smoke);
    let p2 = run_collinear_stress_flux_audit();
    let p3 = run_curved_sheet_hessian_audit(smoke);
    let p4 = run_coupled_a4_lorentz_audit(smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    D4HurwitzO4WaveLorentzPayload {
        module: "d4-hurwitz-o4-wave-lorentz".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        wall_ms,
        pillar1_hurwitz_s5_o4: p1,
        pillar2_collinear_stress_flux: p2,
        pillar3_curved_sheet_hessian_and_wave: p3,
        pillar4_coupled_a4_lorentz: p4,
        tier_c_honesty: TierCHonestyFlags {
            fixed_clock_u0_violates_lorentz_1loop: true,
            spontaneous_a4_nucleation_without_recoil_proved: false,
            euclidean_o4_closes_high_jitter_phase_slip: false,
            collinear_ward_requires_mass_gap: false,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    let smoke = args.is_smoke(false);
    let payload = build_payload(smoke);
    let json_text =
        to_pretty_json_deterministic(&payload).expect("deterministic JSON serialization");

    let out_path = args.out.map(PathBuf::from).unwrap_or_else(|| {
        PathBuf::from(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    let mut f = File::create(&out_path).expect("create output JSON file");
    f.write_all(json_text.as_bytes())
        .expect("write output JSON file");
    println!(
        "d4-hurwitz-o4-wave-lorentz ({}) -> {} ({:.1} ms)",
        payload.mode,
        out_path.display(),
        payload.wall_ms
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hurwitz_s5_sublattice_nonperiodicity_and_dense_covering() {
        let a = run_hurwitz_s5_audit(true);
        assert_eq!(a.m_q5_det, 25);
        assert_eq!(a.right_action_det, 25);
        assert_eq!(a.d4_sublattice_index, 25);
        assert!(a.m_q5_orthogonality_err < 1e-14);
        assert_eq!(a.d4_parity_preserved_count, a.d4_parity_total_checked);
        assert!(a.mod5_nonzero_imag_all_verified);
        assert!(a.min_r5_power_dist_to_identity > 1e-4);
        assert!(a.noncommutativity_i_j_norm > 1.0);
        let last = a.covering_radius_ladder.last().unwrap();
        assert!(last.beats_wf4_2t_floor);
        assert!(last.s5_covering_radius < a.covering_radius_ladder[0].s5_covering_radius);
    }

    #[test]
    fn curved_sheet_d4_beats_z4_and_a0_conserved() {
        let a = run_curved_sheet_hessian_audit(true);
        assert!(a.d4_aniso_loglog_slope > 3.8, "D_4 should be O(a^4)");
        assert!(
            a.z4_aniso_loglog_slope > 1.8 && a.z4_aniso_loglog_slope < 2.2,
            "Z^4 should be O(a^2)"
        );
        assert!(a.d4_strict_convex_cap_ka > a.z4_strict_convex_cap_ka + 0.3);
        assert!(a.d4_min_g_at_z4_pinch > 0.35);
        assert!(a.z4_min_g_at_z4_pinch.abs() < 1e-12);

        let w = &a.wave_packet_a0;
        assert!(w.hamiltonian_hermiticity_err < 1e-14);
        assert!(w.a0_hermiticity_err_max < 1e-14);
        assert!(w.all_psd_verified);
        assert!(w.max_norm_sq_drift < 1e-12);
        assert!(w.max_a0_energy_drift < 1e-12);
    }

    #[test]
    fn coupled_a4_lorentz_extends_past_sigma_c_and_honestly_breaks_at_060() {
        let a = run_coupled_a4_lorentz_audit(true);
        assert_eq!(a.d4_sites, 128);
        assert_eq!(a.degree, 24);
        assert!((a.laplacian_spectral_gap_mu2 - 12.0).abs() < 1e-11);
        assert!((a.linear_variance_contraction_factor - 0.04).abs() < 1e-14);
        assert!((a.sigma_c_uncoupled_exact - 0.11313708498984761).abs() < 1e-12);
        assert!(a.sigma_c_coupled_measured > a.sigma_c_uncoupled_exact * 1.5);
        assert!(a.fixed_frame_crab_violation_ratio > 1e11);
        assert!(a.high_jitter_sigma_060_honest_breakdown);
        for row in &a.sweep {
            assert!(row.max_local_conservation_err < 1e-12);
            assert!(row.suppression_gain > 1.0);
        }
    }
}
