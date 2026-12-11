#![forbid(unsafe_code)]
#![deny(warnings)]

use base::cli::RunArgs;
use base::d4::d4_roots_24;
use base::json::to_pretty_json_deterministic;
use base::linalg::symmetric_eigen_sorted;
use clap::Parser;
use serde::Serialize;
use std::f64::consts::PI;
use std::fs;
use std::time::Instant;

// =================================================================================================
// RELATIVISTIC SPIN-ORBIT, BLOCH BANDS, HEISENBERG MAGNONS & EFFECTIVE NUCLEAR BINDING ENGINE
// Strictly deterministic (zero PRNG), fail-closed self-tests included.
// =================================================================================================

// -------------------------------------------------------------------------------------------------
// 0. LINEAR ALGEBRA HELPERS (4x4 MATRICES & REAL SYMMETRIC JACOBI EIGENSOLVER)
// -------------------------------------------------------------------------------------------------

type Mat4 = [[f64; 4]; 4];

fn mat4_mul(a: &Mat4, b: &Mat4) -> Mat4 {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut sum = 0.0;
            for k in 0..4 {
                sum += a[i][k] * b[k][j];
            }
            out[i][j] = sum;
        }
    }
    out
}

fn mat4_transpose(a: &Mat4) -> Mat4 {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat4_ident() -> Mat4 {
    [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

fn mat4_max_diff(a: &Mat4, b: &Mat4) -> f64 {
    let mut m = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let d = (a[i][j] - b[i][j]).abs();
            if d > m {
                m = d;
            }
        }
    }
    m
}

/// Symmetric real eigensolver backed by `base::linalg::symmetric_eigen_sorted` (`faer`).
fn jacobi_symmetric(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    symmetric_eigen_sorted(n, a_in)
}

// -------------------------------------------------------------------------------------------------
// 1. ENGINE 1: THOMAS PRECESSION & DIRAC L.S HYDROGENIC FINE STRUCTURE
// -------------------------------------------------------------------------------------------------

fn boost_x(v: f64) -> Mat4 {
    let g = 1.0 / (1.0 - v * v).sqrt();
    let s = g * v;
    [
        [g, s, 0.0, 0.0],
        [s, g, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

fn boost_y(v: f64) -> Mat4 {
    let g = 1.0 / (1.0 - v * v).sqrt();
    let s = g * v;
    [
        [g, 0.0, s, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [s, 0.0, g, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

fn pure_boost_inv_xy(gamma: f64, ux: f64, uy: f64) -> Mat4 {
    let d = gamma + 1.0;
    [
        [gamma, -ux, -uy, 0.0],
        [-ux, 1.0 + ux * ux / d, ux * uy / d, 0.0],
        [-uy, ux * uy / d, 1.0 + uy * uy / d, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ]
}

#[derive(Serialize)]
struct BoostSweepEntry {
    vx: f64,
    vy: f64,
    theta_num: f64,
    theta_exact: f64,
    theta_err: f64,
    thomas_ratio: f64,
    rot_orthog_err: f64,
}

#[derive(Serialize)]
struct ThomasSpinOrbitResult {
    boost_sweep: Vec<BoostSweepEntry>,
    max_exact_formula_err: f64,
    max_rot_orthog_err: f64,
    small_v_thomas_factor: f64,
    collinear_control_theta: f64,
    ls_eigenvalues: Vec<f64>,
    ls_center_of_gravity: f64,
    ls_doublet_gap_units: f64,
    h_2p_splitting_ev_thomas: f64,
    h_2p_splitting_ghz_thomas: f64,
    h_2p_splitting_ghz_naive: f64,
    naive_to_thomas_ratio: f64,
    codata_2p_ghz_ref: f64,
    codata_rel_diff: f64,
}

fn run_thomas_and_spin_orbit() -> ThomasSpinOrbitResult {
    let velocities = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.4, 0.6, 0.8];
    let mut sweep = Vec::with_capacity(velocities.len());
    let mut max_err = 0.0_f64;
    let mut max_orth = 0.0_f64;

    for &v in &velocities {
        let vx = v;
        let vy = v;
        let bx = boost_x(vx);
        let by = boost_y(vy);
        let prod = mat4_mul(&by, &bx);

        // Extract pure boost parameters from first column prod * e_0 = (gamma, ux, uy, 0)
        let gamma = prod[0][0];
        let ux = prod[1][0];
        let uy = prod[2][0];
        let b_inv = pure_boost_inv_xy(gamma, ux, uy);
        let rot = mat4_mul(&b_inv, &prod);

        let rt_r = mat4_mul(&mat4_transpose(&rot), &rot);
        let orth_err = mat4_max_diff(&rt_r, &mat4_ident());
        if orth_err > max_orth {
            max_orth = orth_err;
        }

        let theta_num = rot[2][1].atan2(rot[1][1]);
        let gx = 1.0 / (1.0 - vx * vx).sqrt();
        let gy = 1.0 / (1.0 - vy * vy).sqrt();
        let sx = gx * vx;
        let sy = gy * vy;
        let theta_exact = (sx * sy / (1.0 + gx * gy)).atan2((gx + gy) / (1.0 + gx * gy));
        let err = (theta_num - theta_exact).abs();
        if err > max_err {
            max_err = err;
        }
        let ratio = theta_num / (vx * vy);
        sweep.push(BoostSweepEntry {
            vx,
            vy,
            theta_num,
            theta_exact,
            theta_err: err,
            thomas_ratio: ratio,
            rot_orthog_err: orth_err,
        });
    }

    // Negative control 1: collinear boosts B_x(0.4) * B_x(0.3) yield zero Wigner rotation
    let col_prod = mat4_mul(&boost_x(0.4), &boost_x(0.3));
    let col_rot = mat4_mul(
        &pure_boost_inv_xy(col_prod[0][0], col_prod[1][0], col_prod[2][0]),
        &col_prod,
    );
    let collinear_control_theta = col_rot[2][1].atan2(col_rot[1][1]).abs();

    // Exact 6x6 Hermitian L . S operator for l = 1, s = 1/2 in |m_l, m_s> basis
    // m_l in {+1, 0, -1} (indices 0, 1, 2), m_s in {+1/2, -1/2} (indices 0, 1)
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    let lx_re = [
        [0.0, inv_sqrt2, 0.0],
        [inv_sqrt2, 0.0, inv_sqrt2],
        [0.0, inv_sqrt2, 0.0],
    ];
    let ly_im = [
        [0.0, -inv_sqrt2, 0.0],
        [inv_sqrt2, 0.0, -inv_sqrt2],
        [0.0, inv_sqrt2, 0.0],
    ];
    let lz_re = [[1.0, 0.0, 0.0], [0.0, 0.0, 0.0], [0.0, 0.0, -1.0]];

    let sx_re = [[0.0, 0.5], [0.5, 0.0]];
    let sy_im = [[0.0, -0.5], [0.5, 0.0]];
    let sz_re = [[0.5, 0.0], [0.0, -0.5]];

    let mut h_re = [[0.0_f64; 6]; 6];
    let mut h_im = [[0.0_f64; 6]; 6];
    for a in 0..3 {
        for b in 0..3 {
            for s1 in 0..2 {
                for s2 in 0..2 {
                    let row = a * 2 + s1;
                    let col = b * 2 + s2;
                    // L_x S_x (real * real) + L_y S_y ((i * ly_im) * (i * sy_im) = -ly_im * sy_im) + L_z S_z
                    h_re[row][col] =
                        lx_re[a][b] * sx_re[s1][s2] - ly_im[a][b] * sy_im[s1][s2] + lz_re[a][b] * sz_re[s1][s2];
                    h_im[row][col] = 0.0;
                }
            }
        }
    }

    // Real symmetric 12x12 embedding [[Re H, -Im H], [Im H, Re H]]
    let mut emb = vec![0.0_f64; 12 * 12];
    for i in 0..6 {
        for j in 0..6 {
            emb[i * 12 + j] = h_re[i][j];
            emb[i * 12 + (j + 6)] = -h_im[i][j];
            emb[(i + 6) * 12 + j] = h_im[i][j];
            emb[(i + 6) * 12 + (j + 6)] = h_re[i][j];
        }
    }
    let (eigs12, _) = jacobi_symmetric(12, &emb);
    let mut ls_eigenvalues = Vec::with_capacity(6);
    for k in 0..6 {
        ls_eigenvalues.push(0.5 * (eigs12[2 * k] + eigs12[2 * k + 1]));
    }
    let ls_center_of_gravity: f64 = ls_eigenvalues.iter().sum();
    let ls_doublet_gap_units = ls_eigenvalues[5] - ls_eigenvalues[0];

    // Physical hydrogen 2P fine-structure splitting (n = 2, l = 1, g_s = 2)
    let alpha = 1.0 / 137.035999084_f64;
    let me_ev = 510998.950_f64;
    let planck_ev_s = 4.135667696e-15_f64;
    let gs = 2.0_f64;
    let r_inv3_factor = 1.0 / (8.0 * 1.0 * 1.5 * 2.0); // 1 / (n^3 l (l + 1/2) (l + 1)) = 1/24
    let xi_thomas = ((gs - 1.0) / 2.0) * alpha.powi(4) * me_ev * r_inv3_factor;
    let xi_naive = (gs / 2.0) * alpha.powi(4) * me_ev * r_inv3_factor;
    let h_2p_splitting_ev_thomas = ls_doublet_gap_units * xi_thomas;
    let h_2p_splitting_ghz_thomas = h_2p_splitting_ev_thomas / planck_ev_s / 1e9;
    let h_2p_splitting_ghz_naive = (ls_doublet_gap_units * xi_naive) / planck_ev_s / 1e9;
    let naive_to_thomas_ratio = h_2p_splitting_ghz_naive / h_2p_splitting_ghz_thomas;
    let codata_2p_ghz_ref = 10.9690416_f64;
    let codata_rel_diff = (h_2p_splitting_ghz_thomas - codata_2p_ghz_ref).abs() / codata_2p_ghz_ref;

    let small_v_thomas_factor = sweep[0].thomas_ratio;

    ThomasSpinOrbitResult {
        boost_sweep: sweep,
        max_exact_formula_err: max_err,
        max_rot_orthog_err: max_orth,
        small_v_thomas_factor,
        collinear_control_theta,
        ls_eigenvalues,
        ls_center_of_gravity,
        ls_doublet_gap_units,
        h_2p_splitting_ev_thomas,
        h_2p_splitting_ghz_thomas,
        h_2p_splitting_ghz_naive,
        naive_to_thomas_ratio,
        codata_2p_ghz_ref,
        codata_rel_diff,
    }
}

// -------------------------------------------------------------------------------------------------
// 2. ENGINE 2: BLOCH BANDS ON {4,3,4}, D3, D4 & PEIERLS / SSH INSULATOR + EDGE MODES
// -------------------------------------------------------------------------------------------------

#[derive(Serialize)]
struct LatticeBandSummary {
    lattice: &'static str,
    coord_z: usize,
    nk: usize,
    e_min: f64,
    e_max: f64,
    bandwidth: f64,
    exact_e_min: f64,
    exact_e_max: f64,
    van_hove_peak_ratio: f64,
}

#[derive(Serialize)]
struct SshSweepEntry {
    t1: f64,
    t2: f64,
    gap_num: f64,
    gap_exact: f64,
    gap_err: f64,
    is_metallic: bool,
}

#[derive(Serialize)]
struct BlochPeierlsResult {
    lattices: Vec<LatticeBandSummary>,
    ssh_sweep: Vec<SshSweepEntry>,
    metallic_control_gap: f64,
    open_chain_cells: usize,
    topo_zero_mode_count: usize,
    topo_min_abs_energy: f64,
    topo_edge_decay_ratio: f64,
    topo_expected_decay_ratio: f64,
    trivial_zero_mode_count: usize,
    trivial_min_abs_energy: f64,
    peierls_3d_insulator_gap: f64,
    peierls_3d_metallic_gap: f64,
}

fn d3_roots() -> [[i32; 3]; 12] {
    [
        [1, 1, 0],
        [1, -1, 0],
        [-1, 1, 0],
        [-1, -1, 0],
        [1, 0, 1],
        [1, 0, -1],
        [-1, 0, 1],
        [-1, 0, -1],
        [0, 1, 1],
        [0, 1, -1],
        [0, -1, 1],
        [0, -1, -1],
    ]
}

fn d4_roots() -> [[i32; 4]; 24] {
    d4_roots_24().try_into().expect("24 D4 roots")
}

fn run_bloch_and_peierls(full: bool) -> BlochPeierlsResult {
    let nk3 = if full { 32 } else { 16 };
    let nk4 = if full { 16 } else { 8 };
    let nk_ssh = if full { 512 } else { 128 };
    let n_cells = if full { 28 } else { 16 };

    // 1. 3D Cubic {4,3,4} (z = 6) with DOS Van Hove check around E = +-2 vs E = 0
    let mut c3_min = f64::INFINITY;
    let mut c3_max = f64::NEG_INFINITY;
    let mut dos_near_2 = 0usize;
    let mut dos_near_0 = 0usize;
    for ix in 0..nk3 {
        let kx = 2.0 * PI * (ix as f64) / (nk3 as f64);
        let cx = kx.cos();
        for iy in 0..nk3 {
            let ky = 2.0 * PI * (iy as f64) / (nk3 as f64);
            let cy = ky.cos();
            for iz in 0..nk3 {
                let kz = 2.0 * PI * (iz as f64) / (nk3 as f64);
                let e = -2.0 * (cx + cy + kz.cos());
                if e < c3_min {
                    c3_min = e;
                }
                if e > c3_max {
                    c3_max = e;
                }
                if (e.abs() - 2.0).abs() <= 0.35 {
                    dos_near_2 += 1;
                }
                if e.abs() <= 0.35 {
                    dos_near_0 += 1;
                }
            }
        }
    }
    // Account for two symmetric peaks (+2 and -2) vs single window around 0
    let vh_ratio = (0.5 * (dos_near_2 as f64)) / (dos_near_0.max(1) as f64);

    // 2. 3D D3 FCC (z = 12) summed directly over exact 12 root vectors
    let roots3 = d3_roots();
    let mut d3_min = f64::INFINITY;
    let mut d3_max = f64::NEG_INFINITY;
    for ix in 0..nk3 {
        let kx = 2.0 * PI * (ix as f64) / (nk3 as f64);
        for iy in 0..nk3 {
            let ky = 2.0 * PI * (iy as f64) / (nk3 as f64);
            for iz in 0..nk3 {
                let kz = 2.0 * PI * (iz as f64) / (nk3 as f64);
                let mut s = 0.0;
                for r in &roots3 {
                    s += ((r[0] as f64) * kx + (r[1] as f64) * ky + (r[2] as f64) * kz).cos();
                }
                let e = -s;
                if e < d3_min {
                    d3_min = e;
                }
                if e > d3_max {
                    d3_max = e;
                }
            }
        }
    }

    // 3. 4D D4 (z = 24) summed directly over exact 24 root vectors
    let roots4 = d4_roots();
    let mut d4_min = f64::INFINITY;
    let mut d4_max = f64::NEG_INFINITY;
    for i0 in 0..nk4 {
        let k0 = 2.0 * PI * (i0 as f64) / (nk4 as f64);
        for i1 in 0..nk4 {
            let k1 = 2.0 * PI * (i1 as f64) / (nk4 as f64);
            for i2 in 0..nk4 {
                let k2 = 2.0 * PI * (i2 as f64) / (nk4 as f64);
                for i3 in 0..nk4 {
                    let k3 = 2.0 * PI * (i3 as f64) / (nk4 as f64);
                    let mut s = 0.0;
                    for r in &roots4 {
                        s += ((r[0] as f64) * k0
                            + (r[1] as f64) * k1
                            + (r[2] as f64) * k2
                            + (r[3] as f64) * k3)
                            .cos();
                    }
                    let e = -s;
                    if e < d4_min {
                        d4_min = e;
                    }
                    if e > d4_max {
                        d4_max = e;
                    }
                }
            }
        }
    }

    let lattices = vec![
        LatticeBandSummary {
            lattice: "cubic_434",
            coord_z: 6,
            nk: nk3,
            e_min: c3_min,
            e_max: c3_max,
            bandwidth: c3_max - c3_min,
            exact_e_min: -6.0,
            exact_e_max: 6.0,
            van_hove_peak_ratio: vh_ratio,
        },
        LatticeBandSummary {
            lattice: "d3_fcc",
            coord_z: 12,
            nk: nk3,
            e_min: d3_min,
            e_max: d3_max,
            bandwidth: d3_max - d3_min,
            exact_e_min: -12.0,
            exact_e_max: 4.0,
            van_hove_peak_ratio: 1.0,
        },
        LatticeBandSummary {
            lattice: "d4_24cell",
            coord_z: 24,
            nk: nk4,
            e_min: d4_min,
            e_max: d4_max,
            bandwidth: d4_max - d4_min,
            exact_e_min: -24.0,
            exact_e_max: 8.0,
            van_hove_peak_ratio: 1.0,
        },
    ];

    // 4. Dimerized SSH / Peierls Bloch spectrum sweep
    let pairs = [(1.0, 1.0), (0.7, 1.3), (1.3, 0.7), (0.4, 1.6)];
    let mut ssh_sweep = Vec::with_capacity(pairs.len());
    let mut metallic_control_gap = 0.0;

    for &(t1, t2) in &pairs {
        let mut min_gap = f64::INFINITY;
        for ik in 0..nk_ssh {
            let k = -PI + 2.0 * PI * (ik as f64) / (nk_ssh as f64);
            // 2x2 Hermitian Bloch matrix [[0, t1 + t2 e^{-ik}], [t1 + t2 e^{ik}, 0]]
            let re = t1 + t2 * k.cos();
            let im = -t2 * k.sin();
            let e_pos = (re * re + im * im).sqrt();
            let gap = 2.0 * e_pos;
            if gap < min_gap {
                min_gap = gap;
            }
        }
        let exact = 2.0 * (t1 - t2).abs();
        let err = (min_gap - exact).abs();
        let is_metallic = min_gap < 1e-10;
        if (t1 - t2).abs() < 1e-12 {
            metallic_control_gap = min_gap;
        }
        ssh_sweep.push(SshSweepEntry {
            t1,
            t2,
            gap_num: min_gap,
            gap_exact: exact,
            gap_err: err,
            is_metallic,
        });
    }

    // 5. Open-boundary finite SSH chain (topological t1 < t2 vs trivial t1 > t2)
    let build_ssh_open = |t1: f64, t2: f64| -> (Vec<f64>, Vec<f64>) {
        let dim = 2 * n_cells;
        let mut h = vec![0.0_f64; dim * dim];
        for c in 0..n_cells {
            let a = 2 * c;
            let b = 2 * c + 1;
            h[a * dim + b] = t1;
            h[b * dim + a] = t1;
            if c + 1 < n_cells {
                let a_next = 2 * (c + 1);
                h[b * dim + a_next] = t2;
                h[a_next * dim + b] = t2;
            }
        }
        jacobi_symmetric(dim, &h)
    };

    let (topo_vals, topo_vecs) = build_ssh_open(0.4, 1.6);
    let dim = 2 * n_cells;
    let topo_zero_mode_count = topo_vals.iter().filter(|&&e| e.abs() < 1e-7).count();
    let topo_min_abs_energy = topo_vals
        .iter()
        .map(|e| e.abs())
        .fold(f64::INFINITY, f64::min);

    // Measure exponential edge-state decay |psi(2)/psi(0)| on the left-edge localized zero mode
    let mut left_mode_col = 0usize;
    let mut best_left_weight = -1.0_f64;
    for (col, &e) in topo_vals.iter().enumerate() {
        if e.abs() < 1e-6 {
            let w0 = topo_vecs[0 * dim + col].abs();
            if w0 > best_left_weight {
                best_left_weight = w0;
                left_mode_col = col;
            }
        }
    }
    let psi_a0 = topo_vecs[0 * dim + left_mode_col].abs();
    let psi_a1 = topo_vecs[2 * dim + left_mode_col].abs();
    let topo_edge_decay_ratio = if psi_a0 > 1e-12 { psi_a1 / psi_a0 } else { 0.0 };

    let (triv_vals, _) = build_ssh_open(1.6, 0.4);
    let trivial_zero_mode_count = triv_vals.iter().filter(|&&e| e.abs() < 1e-7).count();
    let trivial_min_abs_energy = triv_vals
        .iter()
        .map(|e| e.abs())
        .fold(f64::INFINITY, f64::min);

    // 6. 3D {4,3,4} Peierls-dimerized crystal (dimerized along x, transverse ty = tz = 0.25)
    let measure_3d_peierls_gap = |tx1: f64, tx2: f64, ty: f64, tz: f64| -> f64 {
        let mut upper_min = f64::INFINITY;
        let mut lower_max = f64::NEG_INFINITY;
        for ix in 0..nk3 {
            let kx = -PI + 2.0 * PI * (ix as f64) / (nk3 as f64);
            let e_x = (tx1 * tx1 + tx2 * tx2 + 2.0 * tx1 * tx2 * kx.cos()).sqrt();
            for iy in 0..nk3 {
                let ky = -PI + 2.0 * PI * (iy as f64) / (nk3 as f64);
                for iz in 0..nk3 {
                    let kz = -PI + 2.0 * PI * (iz as f64) / (nk3 as f64);
                    let trans = -2.0 * (ty * ky.cos() + tz * kz.cos());
                    let ep = trans + e_x;
                    let em = trans - e_x;
                    if ep < upper_min {
                        upper_min = ep;
                    }
                    if em > lower_max {
                        lower_max = em;
                    }
                }
            }
        }
        (upper_min - lower_max).max(0.0)
    };

    let peierls_3d_insulator_gap = measure_3d_peierls_gap(0.3, 1.7, 0.25, 0.25);
    let peierls_3d_metallic_gap = measure_3d_peierls_gap(1.0, 1.0, 0.25, 0.25);

    BlochPeierlsResult {
        lattices,
        ssh_sweep,
        metallic_control_gap,
        open_chain_cells: n_cells,
        topo_zero_mode_count,
        topo_min_abs_energy,
        topo_edge_decay_ratio,
        topo_expected_decay_ratio: 0.4 / 1.6,
        trivial_zero_mode_count,
        trivial_min_abs_energy,
        peierls_3d_insulator_gap,
        peierls_3d_metallic_gap,
    }
}

// -------------------------------------------------------------------------------------------------
// 3. ENGINE 3: HEISENBERG FM/AFM MAGNONS (LIVE RK4 LANDAU-LIFSHITZ) & MERMIN-WAGNER SCALING
// -------------------------------------------------------------------------------------------------

fn cross3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn ll_rhs(spins: &[[f64; 3]], j_ex: f64) -> Vec<[f64; 3]> {
    let n = spins.len();
    let mut deriv = vec![[0.0_f64; 3]; n];
    for i in 0..n {
        let l = (i + n - 1) % n;
        let r = (i + 1) % n;
        let heff = [
            j_ex * (spins[l][0] + spins[r][0]),
            j_ex * (spins[l][1] + spins[r][1]),
            j_ex * (spins[l][2] + spins[r][2]),
        ];
        deriv[i] = cross3(spins[i], heff);
    }
    deriv
}

fn rk4_step_ll(spins: &mut [[f64; 3]], j_ex: f64, dt: f64) {
    let n = spins.len();
    let k1 = ll_rhs(spins, j_ex);
    let mut tmp = vec![[0.0_f64; 3]; n];
    for i in 0..n {
        for c in 0..3 {
            tmp[i][c] = spins[i][c] + 0.5 * dt * k1[i][c];
        }
    }
    let k2 = ll_rhs(&tmp, j_ex);
    for i in 0..n {
        for c in 0..3 {
            tmp[i][c] = spins[i][c] + 0.5 * dt * k2[i][c];
        }
    }
    let k3 = ll_rhs(&tmp, j_ex);
    for i in 0..n {
        for c in 0..3 {
            tmp[i][c] = spins[i][c] + dt * k3[i][c];
        }
    }
    let k4 = ll_rhs(&tmp, j_ex);
    for i in 0..n {
        for c in 0..3 {
            spins[i][c] += (dt / 6.0) * (k1[i][c] + 2.0 * k2[i][c] + 2.0 * k3[i][c] + k4[i][c]);
        }
    }
}

fn measure_fm_magnon_rk4(n: usize, mode_m: usize, j_ex: f64) -> (f64, f64) {
    let k = 2.0 * PI * (mode_m as f64) / (n as f64);
    let eps = 1e-4_f64;
    let sz = (1.0 - eps * eps).sqrt();
    let mut spins = vec![[0.0_f64; 3]; n];
    for j in 0..n {
        let ang = k * (j as f64);
        spins[j] = [eps * ang.cos(), eps * ang.sin(), sz];
    }

    let fourier_angle = |sp: &[[f64; 3]]| -> f64 {
        let mut re = 0.0;
        let mut im = 0.0;
        for (j, s) in sp.iter().enumerate() {
            let ang = k * (j as f64);
            let ca = ang.cos();
            let sa = ang.sin();
            // (sx + i sy) * e^{-i k j}
            re += s[0] * ca + s[1] * sa;
            im += s[1] * ca - s[0] * sa;
        }
        im.atan2(re)
    };

    let dt = 0.01_f64;
    let steps = 40;
    let mut prev = fourier_angle(&spins);
    let mut total_dphi = 0.0_f64;
    for _ in 0..steps {
        rk4_step_ll(&mut spins, j_ex, dt);
        let cur = fourier_angle(&spins);
        let mut dphi = cur - prev;
        while dphi > PI {
            dphi -= 2.0 * PI;
        }
        while dphi < -PI {
            dphi += 2.0 * PI;
        }
        total_dphi += dphi;
        prev = cur;
    }
    let mut max_norm_err = 0.0_f64;
    for s in &spins {
        let err = ((s[0] * s[0] + s[1] * s[1] + s[2] * s[2]).sqrt() - 1.0).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
    }
    let omega = total_dphi.abs() / ((steps as f64) * dt);
    (omega, max_norm_err)
}

fn measure_afm_magnon_rk4(n: usize, mode_m: usize, j_abs: f64) -> (f64, f64) {
    let k = 2.0 * PI * (mode_m as f64) / (n as f64);
    let eps = 1e-4_f64;
    let amp_a = eps * k.cos();
    let amp_b = -eps * (1.0 + k.sin().abs());
    let mut spins = vec![[0.0_f64; 3]; n];
    for j in 0..n {
        let ang = k * (j as f64);
        if j % 2 == 0 {
            let sx = amp_a * ang.cos();
            let sy = amp_a * ang.sin();
            let sz = (1.0 - sx * sx - sy * sy).sqrt();
            spins[j] = [sx, sy, sz];
        } else {
            let sx = amp_b * ang.cos();
            let sy = amp_b * ang.sin();
            let sz = -(1.0 - sx * sx - sy * sy).sqrt();
            spins[j] = [sx, sy, sz];
        }
    }

    // Measure odd-sublattice B transverse Fourier amplitude
    let sublattice_b_angle = |sp: &[[f64; 3]]| -> f64 {
        let mut re = 0.0;
        let mut im = 0.0;
        for (j, s) in sp.iter().enumerate() {
            if j % 2 == 1 {
                let ang = k * (j as f64);
                let ca = ang.cos();
                let sa = ang.sin();
                re += s[0] * ca + s[1] * sa;
                im += s[1] * ca - s[0] * sa;
            }
        }
        im.atan2(re)
    };

    let dt = 0.01_f64;
    let steps = 40;
    let mut prev = sublattice_b_angle(&spins);
    let mut total_dphi = 0.0_f64;
    for _ in 0..steps {
        // AFM uses H = +J sum S_i . S_{i+1}, so H_eff = -J (S_{i-1} + S_{i+1})
        rk4_step_ll(&mut spins, -j_abs, dt);
        let cur = sublattice_b_angle(&spins);
        let mut dphi = cur - prev;
        while dphi > PI {
            dphi -= 2.0 * PI;
        }
        while dphi < -PI {
            dphi += 2.0 * PI;
        }
        total_dphi += dphi;
        prev = cur;
    }
    let mut max_norm_err = 0.0_f64;
    for s in &spins {
        let err = ((s[0] * s[0] + s[1] * s[1] + s[2] * s[2]).sqrt() - 1.0).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
    }
    let omega = total_dphi.abs() / ((steps as f64) * dt);
    (omega, max_norm_err)
}

#[derive(Serialize)]
struct MagnonModeEntry {
    mode_m: usize,
    k: f64,
    omega_fm_num: f64,
    omega_fm_exact: f64,
    fm_err: f64,
    omega_afm_num: f64,
    omega_afm_exact: f64,
    afm_err: f64,
}

#[derive(Serialize)]
struct MerminWagnerPoint {
    dim: usize,
    lattice: &'static str,
    l: usize,
    fluct_sum: f64,
}

#[derive(Serialize)]
struct HeisenbergMagnonResult {
    ring_n: usize,
    modes: Vec<MagnonModeEntry>,
    max_fm_err: f64,
    max_afm_err: f64,
    max_spin_norm_err: f64,
    fm_log_log_slope: f64,
    afm_log_log_slope: f64,
    zero_j_control_omega: f64,
    mermin_wagner_1d: Vec<MerminWagnerPoint>,
    mermin_wagner_2d: Vec<MerminWagnerPoint>,
    mermin_wagner_3d: Vec<MerminWagnerPoint>,
    mermin_wagner_4d: Vec<MerminWagnerPoint>,
    mw_1d_doubling_ratio: f64,
    mw_2d_log_step_last: f64,
    mw_2d_expected_log_step: f64,
    mw_3d_watson_half_ref: f64,
    mw_3d_converged_val: f64,
    mw_3d_cauchy_step: f64,
    mw_4d_converged_val: f64,
    mw_4d_cauchy_step: f64,
}

fn fit_log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx: f64 = xs.iter().map(|x| x.ln()).sum::<f64>() / n;
    let my: f64 = ys.iter().map(|y| y.ln()).sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x.ln() - mx;
        let dy = y.ln() - my;
        num += dx * dy;
        den += dx * dx;
    }
    num / den
}

fn run_heisenberg_magnons_and_mw(full: bool) -> HeisenbergMagnonResult {
    let ring_n = 64usize;
    let mode_list = [1usize, 2, 3, 4, 6, 8];
    let mut modes = Vec::with_capacity(mode_list.len());
    let mut max_fm_err = 0.0_f64;
    let mut max_afm_err = 0.0_f64;
    let mut max_norm_err = 0.0_f64;

    for &m in &mode_list {
        let k = 2.0 * PI * (m as f64) / (ring_n as f64);
        let (w_fm, n1) = measure_fm_magnon_rk4(ring_n, m, 1.0);
        let (w_afm, n2) = measure_afm_magnon_rk4(ring_n, m, 1.0);
        let w_fm_ex = 2.0 * (1.0 - k.cos());
        let w_afm_ex = 2.0 * k.sin().abs();
        let e_fm = (w_fm - w_fm_ex).abs();
        let e_afm = (w_afm - w_afm_ex).abs();
        if e_fm > max_fm_err {
            max_fm_err = e_fm;
        }
        if e_afm > max_afm_err {
            max_afm_err = e_afm;
        }
        if n1 > max_norm_err {
            max_norm_err = n1;
        }
        if n2 > max_norm_err {
            max_norm_err = n2;
        }
        modes.push(MagnonModeEntry {
            mode_m: m,
            k,
            omega_fm_num: w_fm,
            omega_fm_exact: w_fm_ex,
            fm_err: e_fm,
            omega_afm_num: w_afm,
            omega_afm_exact: w_afm_ex,
            afm_err: e_afm,
        });
    }

    let ks_low: Vec<f64> = modes[0..3].iter().map(|e| e.k).collect();
    let fm_low: Vec<f64> = modes[0..3].iter().map(|e| e.omega_fm_num).collect();
    let afm_low: Vec<f64> = modes[0..3].iter().map(|e| e.omega_afm_num).collect();
    let fm_log_log_slope = fit_log_log_slope(&ks_low, &fm_low);
    let afm_log_log_slope = fit_log_log_slope(&ks_low, &afm_low);

    // Negative control 3: zero exchange coupling J = 0 -> zero magnon frequency
    let (zero_j_control_omega, _) = measure_fm_magnon_rk4(ring_n, 3, 0.0);

    // Mermin-Wagner Brillouin-zone thermal fluctuation sum I_d(L) = (1/L^d) sum_{k != 0} 1 / omega_FM(k)
    let sizes_1d = [16usize, 32, 64, 128, 256];
    let mut mw_1d = Vec::new();
    for &l in &sizes_1d {
        let mut s = 0.0;
        for ix in 1..l {
            let kx = 2.0 * PI * (ix as f64) / (l as f64);
            let w = 2.0 * (1.0 - kx.cos());
            s += 1.0 / w;
        }
        mw_1d.push(MerminWagnerPoint {
            dim: 1,
            lattice: "chain_1d",
            l,
            fluct_sum: s / (l as f64),
        });
    }
    let mw_1d_doubling_ratio =
        mw_1d[mw_1d.len() - 1].fluct_sum / mw_1d[mw_1d.len() - 2].fluct_sum;

    let sizes_2d: &[usize] = if full { &[16, 32, 64, 128, 256] } else { &[16, 32, 64, 128] };
    let mut mw_2d = Vec::new();
    for &l in sizes_2d {
        let c1: Vec<f64> = (0..l)
            .map(|i| 1.0 - (2.0 * PI * (i as f64) / (l as f64)).cos())
            .collect();
        let mut s = 0.0;
        for ix in 0..l {
            for iy in 0..l {
                if ix == 0 && iy == 0 {
                    continue;
                }
                let w = 2.0 * (c1[ix] + c1[iy]);
                s += 1.0 / w;
            }
        }
        mw_2d.push(MerminWagnerPoint {
            dim: 2,
            lattice: "square_44",
            l,
            fluct_sum: s / ((l * l) as f64),
        });
    }
    let mw_2d_log_step_last =
        mw_2d[mw_2d.len() - 1].fluct_sum - mw_2d[mw_2d.len() - 2].fluct_sum;
    let mw_2d_expected_log_step = 2.0_f64.ln() / (2.0 * PI);

    let sizes_3d: &[usize] = if full { &[8, 16, 32, 48] } else { &[8, 16, 24] };
    let mut mw_3d = Vec::new();
    for &l in sizes_3d {
        let c1: Vec<f64> = (0..l)
            .map(|i| 1.0 - (2.0 * PI * (i as f64) / (l as f64)).cos())
            .collect();
        let mut s = 0.0;
        for ix in 0..l {
            for iy in 0..l {
                let cxy = c1[ix] + c1[iy];
                for iz in 0..l {
                    if ix == 0 && iy == 0 && iz == 0 {
                        continue;
                    }
                    let w = 2.0 * (cxy + c1[iz]);
                    s += 1.0 / w;
                }
            }
        }
        mw_3d.push(MerminWagnerPoint {
            dim: 3,
            lattice: "cubic_434",
            l,
            fluct_sum: s / ((l * l * l) as f64),
        });
    }
    let mw_3d_converged_val = mw_3d[mw_3d.len() - 1].fluct_sum;
    let mw_3d_cauchy_step = (mw_3d[mw_3d.len() - 1].fluct_sum - mw_3d[mw_3d.len() - 2].fluct_sum).abs();

    // 4D D4: omega_FM_D4(k) = sum_{r in D4} (1 - cos(r.k)) = 24 - 4 * sum_{mu<nu} cos(k_mu) cos(k_nu)
    let sizes_4d: &[usize] = if full { &[4, 8, 12, 16] } else { &[4, 8, 10] };
    let mut mw_4d = Vec::new();
    for &l in sizes_4d {
        let cs: Vec<f64> = (0..l)
            .map(|i| (2.0 * PI * (i as f64) / (l as f64)).cos())
            .collect();
        let mut s = 0.0;
        for i0 in 0..l {
            let c0 = cs[i0];
            for i1 in 0..l {
                let c1 = cs[i1];
                let p01 = c0 * c1;
                let s01 = c0 + c1;
                for i2 in 0..l {
                    let c2 = cs[i2];
                    let p012 = p01 + s01 * c2;
                    let s012 = s01 + c2;
                    for i3 in 0..l {
                        let c3 = cs[i3];
                        let sum_pairs = p012 + s012 * c3;
                        let w = 24.0 - 4.0 * sum_pairs;
                        if w > 1e-12 {
                            s += 1.0 / w;
                        }
                    }
                }
            }
        }
        let vol = (l * l * l * l) as f64;
        mw_4d.push(MerminWagnerPoint {
            dim: 4,
            lattice: "d4_24cell",
            l,
            fluct_sum: s / vol,
        });
    }
    let mw_4d_converged_val = mw_4d[mw_4d.len() - 1].fluct_sum;
    let mw_4d_cauchy_step = (mw_4d[mw_4d.len() - 1].fluct_sum - mw_4d[mw_4d.len() - 2].fluct_sum).abs();

    HeisenbergMagnonResult {
        ring_n,
        modes,
        max_fm_err,
        max_afm_err,
        max_spin_norm_err: max_norm_err,
        fm_log_log_slope,
        afm_log_log_slope,
        zero_j_control_omega,
        mermin_wagner_1d: mw_1d,
        mermin_wagner_2d: mw_2d,
        mermin_wagner_3d: mw_3d,
        mermin_wagner_4d: mw_4d,
        mw_1d_doubling_ratio,
        mw_2d_log_step_last,
        mw_2d_expected_log_step,
        mw_3d_watson_half_ref: 0.252731009859,
        mw_3d_converged_val,
        mw_3d_cauchy_step,
        mw_4d_converged_val,
        mw_4d_cauchy_step,
    }
}

// -------------------------------------------------------------------------------------------------
// 4. ENGINE 4: TIER-C EFFECTIVE NUCLEAR BINDING CURVE, FUSION & BOHR-WHEELER FISSILITY
// -------------------------------------------------------------------------------------------------

#[derive(Serialize)]
struct NuclideFissility {
    label: &'static str,
    z: usize,
    a: usize,
    binding_per_a_mev: f64,
    z2_over_a: f64,
    fissility_x: f64,
    spontaneous_unstable: bool,
}

#[derive(Serialize)]
struct EffectiveNuclearResult {
    scope_tier: &'static str,
    scope_note: &'static str,
    a_v: f64,
    a_s: f64,
    a_c: f64,
    a_a: f64,
    a_p: f64,
    peak_a: usize,
    peak_z: usize,
    peak_b_per_a_mev: f64,
    fusion_c12_c12_to_mg24_mev: f64,
    fusion_o16_o16_to_s32_mev: f64,
    fission_u235_ba141_kr92_mev: f64,
    fission_u236_sym_pd118_mev: f64,
    z2_over_a_crit: f64,
    nuclides: Vec<NuclideFissility>,
    no_coulomb_peak_a: usize,
    no_coulomb_u235_fission_mev: f64,
    no_coulomb_u235_fissility_x: f64,
}

fn semf_binding(a: usize, z: usize, a_v: f64, a_s: f64, a_c: f64, a_a: f64, a_p: f64) -> f64 {
    let af = a as f64;
    let zf = z as f64;
    let nf = (a - z) as f64;
    let a13 = af.cbrt();
    let vol = a_v * af;
    let surf = a_s * a13 * a13;
    let coul = a_c * zf * (zf - 1.0) / a13;
    let asym = a_a * (nf - zf) * (nf - zf) / af;
    let pair = if a % 2 == 1 {
        0.0
    } else if z % 2 == 0 {
        a_p / af.sqrt()
    } else {
        -a_p / af.sqrt()
    };
    vol - surf - coul - asym + pair
}

fn run_effective_nuclear() -> EffectiveNuclearResult {
    let a_v = 15.75_f64;
    let a_s = 17.80_f64;
    let a_c = 0.711_f64;
    let a_a = 23.70_f64;
    let a_p = 11.18_f64;

    let mut peak_a = 2usize;
    let mut peak_z = 1usize;
    let mut peak_ba = f64::NEG_INFINITY;

    for a in 2..=260 {
        let mut best_b = f64::NEG_INFINITY;
        let mut best_z = 1usize;
        for z in 1..a {
            let b = semf_binding(a, z, a_v, a_s, a_c, a_a, a_p);
            if b > best_b {
                best_b = b;
                best_z = z;
            }
        }
        let ba = best_b / (a as f64);
        if ba > peak_ba {
            peak_ba = ba;
            peak_a = a;
            peak_z = best_z;
        }
    }

    // Light fusion energy release (exothermic below iron-group peak)
    let fusion_c12_c12_to_mg24_mev = semf_binding(24, 12, a_v, a_s, a_c, a_a, a_p)
        - 2.0 * semf_binding(12, 6, a_v, a_s, a_c, a_a, a_p);
    let fusion_o16_o16_to_s32_mev = semf_binding(32, 16, a_v, a_s, a_c, a_a, a_p)
        - 2.0 * semf_binding(16, 8, a_v, a_s, a_c, a_a, a_p);

    // Heavy fission energy release (exothermic above iron-group peak)
    let fission_u235_ba141_kr92_mev = semf_binding(141, 56, a_v, a_s, a_c, a_a, a_p)
        + semf_binding(92, 36, a_v, a_s, a_c, a_a, a_p)
        - semf_binding(235, 92, a_v, a_s, a_c, a_a, a_p);
    let fission_u236_sym_pd118_mev = 2.0 * semf_binding(118, 46, a_v, a_s, a_c, a_a, a_p)
        - semf_binding(236, 92, a_v, a_s, a_c, a_a, a_p);

    let z2_over_a_crit = 2.0 * a_s / a_c;
    let sample_nuclides: [(&'static str, usize, usize); 6] = [
        ("Fe-56", 26, 56),
        ("Pb-208", 82, 208),
        ("U-235", 92, 235),
        ("Pu-239", 94, 239),
        ("Cf-252", 98, 252),
        ("Z120-A280", 120, 280),
    ];
    let mut nuclides = Vec::with_capacity(sample_nuclides.len());
    for &(label, z, a) in &sample_nuclides {
        let ba = semf_binding(a, z, a_v, a_s, a_c, a_a, a_p) / (a as f64);
        let z2a = ((z * z) as f64) / (a as f64);
        let x = z2a / z2_over_a_crit;
        nuclides.push(NuclideFissility {
            label,
            z,
            a,
            binding_per_a_mev: ba,
            z2_over_a: z2a,
            fissility_x: x,
            spontaneous_unstable: x >= 1.0,
        });
    }

    // Negative control 4: switch off Coulomb repulsion (a_C = 0)
    let mut no_coul_peak_a = 2usize;
    let mut no_coul_peak_ba = f64::NEG_INFINITY;
    for a in 2..=260 {
        let mut best_b = f64::NEG_INFINITY;
        for z in 1..a {
            let b = semf_binding(a, z, a_v, a_s, 0.0, a_a, a_p);
            if b > best_b {
                best_b = b;
            }
        }
        let ba = best_b / (a as f64);
        if ba > no_coul_peak_ba {
            no_coul_peak_ba = ba;
            no_coul_peak_a = a;
        }
    }
    let no_coulomb_u235_fission_mev = semf_binding(141, 56, a_v, a_s, 0.0, a_a, a_p)
        + semf_binding(92, 36, a_v, a_s, 0.0, a_a, a_p)
        - semf_binding(235, 92, a_v, a_s, 0.0, a_a, a_p);

    EffectiveNuclearResult {
        scope_tier: "Tier-C",
        scope_note: "Effective semi-empirical liquid-drop nuclear model on top of Q8/SU(2) nucleon isospin, not claimed as an ab-initio lattice QCD derivation",
        a_v,
        a_s,
        a_c,
        a_a,
        a_p,
        peak_a,
        peak_z,
        peak_b_per_a_mev: peak_ba,
        fusion_c12_c12_to_mg24_mev,
        fusion_o16_o16_to_s32_mev,
        fission_u235_ba141_kr92_mev,
        fission_u236_sym_pd118_mev,
        z2_over_a_crit,
        nuclides,
        no_coulomb_peak_a: no_coul_peak_a,
        no_coulomb_u235_fission_mev,
        no_coulomb_u235_fissility_x: 0.0,
    }
}

// -------------------------------------------------------------------------------------------------
// 5. DETERMINISTIC JSON SERIALIZATION
// -------------------------------------------------------------------------------------------------

#[derive(Serialize)]
struct SpinOrbitReport<'a> {
    mode: &'a str,
    elapsed_ms: f64,
    thomas_and_spin_orbit: &'a ThomasSpinOrbitResult,
    bloch_bands_and_peierls: &'a BlochPeierlsResult,
    heisenberg_magnons_and_mermin_wagner: &'a HeisenbergMagnonResult,
    effective_nuclear_binding_and_fission: &'a EffectiveNuclearResult,
}

fn serialize_json(
    mode: &str,
    elapsed_ms: f64,
    tso: &ThomasSpinOrbitResult,
    bp: &BlochPeierlsResult,
    hm: &HeisenbergMagnonResult,
    nuc: &EffectiveNuclearResult,
) -> String {
    let report = SpinOrbitReport {
        mode,
        elapsed_ms,
        thomas_and_spin_orbit: tso,
        bloch_bands_and_peierls: bp,
        heisenberg_magnons_and_mermin_wagner: hm,
        effective_nuclear_binding_and_fission: nuc,
    };
    to_pretty_json_deterministic(&report).expect("Failed to serialize JSON output")
}

// CLI supports --smoke, --full, --mode smoke|full, --out <path>.
fn main() {
    let args = RunArgs::parse();
    let full = !args.is_smoke(true);
    let out_path = args.out;
    let t0 = Instant::now();
    let tso = run_thomas_and_spin_orbit();
    let bp = run_bloch_and_peierls(full);
    let hm = run_heisenberg_magnons_and_mw(full);
    let nuc = run_effective_nuclear();
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode = if full { "full" } else { "smoke" };

    let json = serialize_json(mode, elapsed_ms, &tso, &bp, &hm, &nuc);
    if let Some(path) = out_path {
        fs::write(&path, &json).expect("Failed to write JSON artifact");
        println!(
            "Wrote {} ({} mode) in {:.2} ms",
            path, mode, elapsed_ms
        );
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_thomas_precession_and_dirac_spin_orbit() {
        let r = run_thomas_and_spin_orbit();
        assert!(r.max_exact_formula_err < 1e-13);
        assert!(r.max_rot_orthog_err < 1e-13);
        assert!((r.small_v_thomas_factor - 0.5).abs() < 1e-4);
        assert!(r.collinear_control_theta < 1e-14);
        assert!(r.ls_center_of_gravity.abs() < 1e-13);
        assert!((r.ls_doublet_gap_units - 1.5).abs() < 1e-13);
        assert!((r.naive_to_thomas_ratio - 2.0).abs() < 1e-13);
        // Tree-level g_s = 2 Dirac-Pauli lies within ~0.18% of CODATA (residual is QED a_e + recoil)
        assert!(r.codata_rel_diff < 2.5e-3);
    }

    #[test]
    fn test_bloch_bands_and_peierls_ssh() {
        let r = run_bloch_and_peierls(false);
        assert!((r.lattices[0].e_min - (-6.0)).abs() < 1e-12);
        assert!((r.lattices[0].e_max - 6.0).abs() < 1e-12);
        assert!((r.lattices[1].e_min - (-12.0)).abs() < 1e-12);
        assert!((r.lattices[1].e_max - 4.0).abs() < 1e-12);
        assert!((r.lattices[2].e_min - (-24.0)).abs() < 1e-12);
        assert!((r.lattices[2].e_max - 8.0).abs() < 1e-12);
        assert!(r.metallic_control_gap < 1e-12);
        assert_eq!(r.topo_zero_mode_count, 2);
        assert_eq!(r.trivial_zero_mode_count, 0);
        assert!((r.topo_edge_decay_ratio - 0.25).abs() < 1e-4);
        assert!((r.peierls_3d_insulator_gap - 0.8).abs() < 1e-4);
        assert!(r.peierls_3d_metallic_gap < 1e-12);
    }

    #[test]
    fn test_heisenberg_magnons_and_mermin_wagner() {
        let r = run_heisenberg_magnons_and_mw(false);
        assert!(r.max_fm_err < 1e-4);
        assert!(r.max_afm_err < 1e-4);
        assert!(r.max_spin_norm_err < 1e-10);
        assert!((r.fm_log_log_slope - 2.0).abs() < 0.05);
        assert!((r.afm_log_log_slope - 1.0).abs() < 0.03);
        assert!(r.zero_j_control_omega < 1e-12);
        assert!((r.mw_1d_doubling_ratio - 2.0).abs() < 0.02);
        assert!((r.mw_2d_log_step_last - r.mw_2d_expected_log_step).abs() < 0.005);
        assert!((r.mw_3d_converged_val - r.mw_3d_watson_half_ref).abs() < 0.02);
        assert!(r.mw_4d_cauchy_step < 0.005);
    }

    #[test]
    fn test_effective_nuclear_tier_c() {
        let r = run_effective_nuclear();
        assert_eq!(r.scope_tier, "Tier-C");
        assert!(r.peak_a >= 54 && r.peak_a <= 64);
        assert!(r.fusion_c12_c12_to_mg24_mev > 10.0);
        assert!(r.fusion_o16_o16_to_s32_mev > 10.0);
        assert!(r.fission_u235_ba141_kr92_mev > 150.0);
        assert!(r.fission_u236_sym_pd118_mev > 150.0);
        assert!(!r.nuclides[0].spontaneous_unstable);
        assert!(!r.nuclides[2].spontaneous_unstable);
        assert!(r.nuclides[5].spontaneous_unstable);
        assert_eq!(r.no_coulomb_peak_a, 260);
        assert!(r.no_coulomb_u235_fission_mev < -50.0);
    }
}
