#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// RENORMALIZED U_* HIERARCHICAL SUBSPACE DECIMATION & MULTISCALE ATOMS ENGINE (PURE RUST, 0 CRATES)
// =================================================================================================
// Part 1: Exact-error certified single-particle (one-excitation) hierarchical subspace decimation
//         (a binary-tree direct-sum block-renormalization structure on the 3N-dimensional
//         single-excitation sector R^N (+) R^3 of microscopic U_* Z_3 link-matter H_0, explicitly
//         distinct from an exponentially large 3^N many-body tensor-product TTN which remains Tier
//         C) on 2^3, 2^4, 2^5 1D blocks and a coupled 2x2x2 3D D_4 cube (t_cov != 0), verifying
//         < 1e-12 full-chi parity, exact Schur-complement / Kato-Temple error certificates
//           0 <= E_decim(chi) - E_exact <= sum_n ||(I - P_n) H_n P_n||_op^2 / Delta_gap(n),
//         honest uncertified e1 handling when dim_kept < 2 (chi = 1), and bad-projector rejection.
// Part 2: Continuous 84-step scale-doubling renormalized operator flow across 25 decades
//         (ell_P = 1.616255e-35 m to a_0 = 5.29177210903e-11 m, 2^84 = 1.934e25) with three
//         explicit certification regimes:
//           1. schur_operator_certified (strictly n = 0..4 from Part 1 block decimation),
//           2. perturbative_rg_window (alpha_s < 0.5 UV-to-QCD n = 5..63 and atomic QED n = 69..84,
//              reporting honest next-loop truncation + RK4 step-halving estimates),
//           3. non_perturbative_qcd_hadronization_seam (alpha_s >= 0.5, n = 64..68, explicitly
//              step_certified = false and eps_step = null).
//         Integrates alpha_s (2-loop QCD RK4), alpha_em (exact piecewise 1-loop QED), and m_eff
//         (1-loop QED mass anomalous dimension d ln m / d ln mu = -3 alpha_em / (2 pi) RK4),
//         distinct from phenomenological t_eff smoothstep and canonical D_4/Z^3 anisotropy scaling.
// Part 3: Live atomic and molecular spectra (H on 3D D_4 periodic lattice with e_atom = 56.0;
//         He, H_2^+, H_2 on a 1D axial-slice tight-binding chain in the 3D D_4 Gauss-law potential
//         with g_mol = 16.0) in disclosed dimensionless lattice units, with zero external Slater,
//         Cornell, or analytical Coulomb formulas, including unbound Pauli ^3 Sigma_u^+ control.
// =================================================================================================

const ELL_PLANCK_M: f64 = 1.616255e-35;
const A_BOHR_M: f64 = 5.29177210903e-11;
const M_PLANCK_GEV: f64 = 1.22089e19;
const ALPHA_EM_IR: f64 = 1.0 / 137.035999084;
const M_ELECTRON_GEV: f64 = 0.00051099895;
const N_RG_STEPS: usize = 84;

// -------------------------------------------------------------------------------------------------
// Dense Symmetric Eigensolver (Householder Tridiagonalization + Implicit QL, Deterministic)
// -------------------------------------------------------------------------------------------------

fn symmetric_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut z = a_in.to_vec();
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];

    if n == 0 {
        return (d, z);
    }
    if n == 1 {
        d[0] = z[0];
        z[0] = 1.0;
        return (d, z);
    }

    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0_f64;
        let mut scale = 0.0_f64;
        if l > 0 {
            for k in 0..=l {
                scale += z[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = z[i * n + l];
            } else {
                for k in 0..=l {
                    z[i * n + k] /= scale;
                    h += z[i * n + k] * z[i * n + k];
                }
                let f = z[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                z[i * n + l] = f - g;
                let mut f_acc = 0.0_f64;
                for j in 0..=l {
                    z[j * n + i] = z[i * n + j] / h;
                    let mut g_acc = 0.0_f64;
                    for k in 0..=j {
                        g_acc += z[j * n + k] * z[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g_acc += z[k * n + j] * z[i * n + k];
                    }
                    e[j] = g_acc / h;
                    f_acc += e[j] * z[i * n + j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = z[i * n + j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        z[j * n + k] -= f_j * e[k] + g_j * z[i * n + k];
                    }
                }
            }
        } else {
            e[i] = z[i * n + l];
        }
        d[i] = h;
    }
    d[0] = 0.0;
    e[0] = 0.0;
    for i in 0..n {
        if d[i] != 0.0 {
            for j in 0..i {
                let mut g = 0.0_f64;
                for k in 0..i {
                    g += z[i * n + k] * z[k * n + j];
                }
                for k in 0..i {
                    z[k * n + j] -= g * z[k * n + i];
                }
            }
        }
        d[i] = z[i * n + i];
        z[i * n + i] = 1.0;
        for j in 0..i {
            z[j * n + i] = 0.0;
            z[i * n + j] = 0.0;
        }
    }

    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    let mut f = 0.0_f64;
    let mut tst1 = 0.0_f64;
    let eps = 2.0_f64.powi(-52);

    for l in 0..n {
        tst1 = tst1.max(d[l].abs() + e[l].abs());
        let mut m = l;
        while m < n {
            if e[m].abs() <= eps * tst1 {
                break;
            }
            m += 1;
        }
        if m > l {
            let mut iter = 0usize;
            loop {
                iter += 1;
                assert!(iter < 250, "QL eigensolver did not converge");
                let mut g = d[l];
                let mut p = (d[l + 1] - g) / (2.0 * e[l]);
                let mut r = p.hypot(1.0);
                if p < 0.0 {
                    r = -r;
                }
                d[l] = e[l] / (p + r);
                d[l + 1] = e[l] * (p + r);
                let dl1 = d[l + 1];
                let mut h = g - d[l];
                for i in (l + 2)..n {
                    d[i] -= h;
                }
                f += h;

                p = d[m];
                let mut c = 1.0_f64;
                let mut c2 = c;
                let mut c3 = c;
                let el1 = e[l + 1];
                let mut s = 0.0_f64;
                let mut s2 = 0.0_f64;
                for i in (l..m).rev() {
                    c3 = c2;
                    c2 = c;
                    s2 = s;
                    g = c * e[i];
                    h = c * p;
                    r = p.hypot(e[i]);
                    e[i + 1] = s * r;
                    s = e[i] / r;
                    c = p / r;
                    p = c * d[i] - s * g;
                    d[i + 1] = h + s * (c * g + s * d[i]);
                    for k in 0..n {
                        h = z[k * n + (i + 1)];
                        z[k * n + (i + 1)] = s * z[k * n + i] + c * h;
                        z[k * n + i] = c * z[k * n + i] - s * h;
                    }
                }
                p = -s * s2 * c3 * el1 * e[l] / dl1;
                e[l] = s * p;
                d[l] = c * p;
                if e[l].abs() <= eps * tst1 {
                    break;
                }
            }
        }
        d[l] += f;
        e[l] = 0.0;
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| d[a].total_cmp(&d[b]));
    let mut d_sorted = vec![0.0_f64; n];
    let mut z_sorted = vec![0.0_f64; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        d_sorted[col_new] = d[col_old];
        for row in 0..n {
            z_sorted[row * n + col_new] = z[row * n + col_old];
        }
    }
    (d_sorted, z_sorted)
}

/// Matrix product C = A^T * B where A is (m x p), B is (m x q) -> C is (p x q)
fn mat_t_mul(a: &[f64], m: usize, p: usize, b: &[f64], q: usize) -> Vec<f64> {
    let mut c = vec![0.0_f64; p * q];
    for i in 0..p {
        for j in 0..q {
            let mut s = 0.0_f64;
            for k in 0..m {
                s += a[k * p + i] * b[k * q + j];
            }
            c[i * q + j] = s;
        }
    }
    c
}

/// Matrix product C = A * B where A is (m x k), B is (k x n) -> C is (m x n)
fn mat_mul(a: &[f64], m: usize, k_dim: usize, b: &[f64], n: usize) -> Vec<f64> {
    let mut c = vec![0.0_f64; m * n];
    for i in 0..m {
        for j in 0..n {
            let mut s = 0.0_f64;
            for k in 0..k_dim {
                s += a[i * k_dim + k] * b[k * n + j];
            }
            c[i * n + j] = s;
        }
    }
    c
}

/// Exact spectral operator norm ||B||_op = sqrt(lambda_max(B^T B)) for (rows x cols) matrix B.
fn spectral_norm(b: &[f64], rows: usize, cols: usize) -> f64 {
    if rows == 0 || cols == 0 {
        return 0.0;
    }
    if cols <= rows {
        let gram = mat_t_mul(b, rows, cols, b, cols);
        let (vals, _) = symmetric_eigen(&gram, cols);
        vals[cols - 1].max(0.0).sqrt()
    } else {
        // Compute B * B^T (rows x rows)
        let mut gram = vec![0.0_f64; rows * rows];
        for i in 0..rows {
            for j in 0..rows {
                let mut s = 0.0_f64;
                for k in 0..cols {
                    s += b[i * cols + k] * b[j * cols + k];
                }
                gram[i * rows + j] = s;
            }
        }
        let (vals, _) = symmetric_eigen(&gram, rows);
        vals[rows - 1].max(0.0).sqrt()
    }
}

/// Exact Frobenius deviation ||W^T W - I||_F for an (m x k) isometry W.
fn isometry_err_frobenius(w: &[f64], m: usize, k: usize) -> f64 {
    let wt_w = mat_t_mul(w, m, k, w, k);
    let mut err_sq = 0.0_f64;
    for i in 0..k {
        for j in 0..k {
            let diff = wt_w[i * k + j] - if i == j { 1.0 } else { 0.0 };
            err_sq += diff * diff;
        }
    }
    err_sq.sqrt()
}

// =================================================================================================
// PART 1: EXACT-ERROR CERTIFIED BLOCK-SPIN / TTN RENORMALIZATION OF MICROSCOPIC U_*
// =================================================================================================

fn z3_casimir(e: usize) -> f64 {
    if e == 0 {
        0.0
    } else {
        4.0 / 3.0
    }
}

/// Build literal microscopic U_* Z_3 link-matter Hamiltonian H_0 on a 1D block of N = 2^k sites
/// with d_loc = 3 local electric-flux states (E in {0, +1, -1}) per site. Zero external formulas.
fn build_microscopic_u_star_1d_block(n_sites: usize) -> Vec<f64> {
    let d_loc = 3usize;
    let dim = n_sites * d_loc;
    let mut h = vec![0.0_f64; dim * dim];

    let g_e_sq = 1.20_f64;
    let t_mag = 0.25_f64;
    let t_hop = 0.45_f64;
    let t_cov = 0.06_f64;
    let t_nnn = 0.08_f64;
    let sigma_str = 0.35_f64;
    let x_center = (n_sites as f64 - 1.0) * 0.5;

    for x in 0..n_sites {
        let dist = ((x as f64) - x_center).abs();
        for e in 0..d_loc {
            let idx = x * d_loc + e;
            // Electric link Casimir + center-anchored link-string tension
            h[idx * dim + idx] += g_e_sq * z3_casimir(e) + sigma_str * dist;
            // Magnetic plaquette flip -(1/g_E^2_eff) (P + P^dagger)
            let ep = (e + 1) % 3;
            let em = (e + 2) % 3;
            h[idx * dim + (x * d_loc + ep)] += -t_mag;
            h[idx * dim + (x * d_loc + em)] += -t_mag;
        }
        // Nearest-neighbor covariant link-matter hopping
        if x + 1 < n_sites {
            for e in 0..d_loc {
                let u = x * d_loc + e;
                let v = (x + 1) * d_loc + e;
                h[u * dim + v] += -t_hop;
                h[v * dim + u] += -t_hop;
            }
            // Flux-assisted covariant hop E=0 <-> E=±1 across adjacent sites
            for e_flux in 1..d_loc {
                let u0 = x * d_loc;
                let vf = (x + 1) * d_loc + e_flux;
                h[u0 * dim + vf] += -t_cov;
                h[vf * dim + u0] += -t_cov;
                let uf = x * d_loc + e_flux;
                let v0 = (x + 1) * d_loc;
                h[uf * dim + v0] += -t_cov;
                h[v0 * dim + uf] += -t_cov;
            }
        }
        // D_4-projected next-nearest-neighbor hopping
        if x + 2 < n_sites {
            for e in 0..d_loc {
                let u = x * d_loc + e;
                let v = (x + 2) * d_loc + e;
                h[u * dim + v] += -t_nnn;
                h[v * dim + u] += -t_nnn;
            }
        }
    }
    h
}

/// Build literal microscopic U_* Z_3 single-excitation link-matter Hamiltonian H_0 on a 3D 2x2x2
/// (N = 2^3 = 8 sites) D_4-projected gauge-invariant block with d_loc = 3 (dim = 24), including
/// nonzero covariant flux-spatial hopping t_cov != 0 so spatial and flux sectors genuinely couple.
fn build_microscopic_u_star_3d_d4_cube() -> Vec<f64> {
    let n_sites = 8usize;
    let d_loc = 3usize;
    let dim = n_sites * d_loc;
    let mut h = vec![0.0_f64; dim * dim];

    let g_e_sq = 1.20_f64;
    let t_mag = 0.25_f64;
    let t_hop = 0.45_f64;
    let t_cov = 0.18_f64;
    let sigma_str = 0.35_f64;

    for s in 0..n_sites {
        let sx = (s & 1) as i32;
        let sy = ((s >> 1) & 1) as i32;
        let sz = ((s >> 2) & 1) as i32;
        let dist = ((sx + sy + sz) as f64) * 0.5;
        for e in 0..d_loc {
            let idx = s * d_loc + e;
            h[idx * dim + idx] += g_e_sq * z3_casimir(e) + sigma_str * dist;
            let ep = (e + 1) % 3;
            let em = (e + 2) % 3;
            h[idx * dim + (s * d_loc + ep)] += -t_mag;
            h[idx * dim + (s * d_loc + em)] += -t_mag;
        }
    }

    // D_4-projected 3D stencil couplings inside the 2x2x2 block:
    // Manhattan distance 1 (axial, weight 1/3), Manhattan distance 2 (face-diagonal, weight 1/6).
    // Includes both flux-preserving hopping (-t_hop * w) and Z_3 covariant flux-shift hopping
    // (-t_cov * w coupling E -> (E + 1) mod 3 across adjacent sites, matching 0.06 on axial links).
    for a in 0..n_sites {
        let ax = (a & 1) as i32;
        let ay = ((a >> 1) & 1) as i32;
        let az = ((a >> 2) & 1) as i32;
        for b in (a + 1)..n_sites {
            let bx = (b & 1) as i32;
            let by = ((b >> 1) & 1) as i32;
            let bz = ((b >> 2) & 1) as i32;
            let manhattan = (ax - bx).abs() + (ay - by).abs() + (az - bz).abs();
            let weight = if manhattan == 1 {
                1.0 / 3.0
            } else if manhattan == 2 {
                1.0 / 6.0
            } else {
                0.0
            };
            if weight > 0.0 {
                for e in 0..d_loc {
                    let u = a * d_loc + e;
                    let v = b * d_loc + e;
                    h[u * dim + v] += -t_hop * weight;
                    h[v * dim + u] += -t_hop * weight;

                    // Chiral Z_3 covariant flux-shift hop coupling all 3 flux sectors to space
                    let e_next = (e + 1) % d_loc;
                    let v_shift = b * d_loc + e_next;
                    h[u * dim + v_shift] += -t_cov * weight;
                    h[v_shift * dim + u] += -t_cov * weight;
                }
            }
        }
    }
    h
}

#[derive(Clone)]
struct TtnLevelCert {
    level: usize,
    dim_in: usize,
    dim_kept: usize,
    dim_discarded: usize,
    isometry_err: f64,
    b_op_norm: f64,
    delta_gap_0: f64,
    delta_gap_1: Option<f64>,
    eps_0: Option<f64>,
    eps_1: Option<f64>,
    e1_certified: bool,
    certified: bool,
}

#[derive(Clone)]
struct TtnRunResult {
    label: String,
    n_sites: usize,
    chi: usize,
    full_dim: usize,
    e0_exact: f64,
    e1_exact: f64,
    gap_exact: f64,
    e0_ttn: f64,
    e1_ttn: Option<f64>,
    gap_ttn: Option<f64>,
    e0_err: f64,
    gap_err: Option<f64>,
    eps_0_sum: Option<f64>,
    eps_1_sum: Option<f64>,
    max_isometry_err: f64,
    min_delta_gap_0: f64,
    e1_certified: bool,
    bound_e0_satisfied: bool,
    bound_gap_satisfied: bool,
    certified: bool,
    levels: Vec<TtnLevelCert>,
}

/// Run exact binary-tree single-particle (one-excitation) hierarchical subspace decimation on H_0
/// (3N-dimensional direct-sum sector, merging blocks by addition d_L + d_R) with exact per-step
/// Schur-complement spectral truncation error certification.
fn run_ttn_decimation(
    label: &str,
    h0: &[f64],
    n_sites: usize,
    d_loc: usize,
    chi: usize,
    keep_highest_bad_control: bool,
) -> TtnRunResult {
    let full_dim = n_sites * d_loc;
    let (exact_vals, _) = symmetric_eigen(h0, full_dim);
    let e0_exact = exact_vals[0];
    let e1_exact = exact_vals[1];
    let gap_exact = e1_exact - e0_exact;

    // Maintain current renormalized Hamiltonian H_curr and per-block dimensions
    let mut h_curr = h0.to_vec();
    let mut block_dims: Vec<usize> = vec![d_loc; n_sites];
    let mut levels: Vec<TtnLevelCert> = Vec::new();
    let mut max_iso_err = 0.0_f64;
    let mut min_delta_gap_0 = f64::INFINITY;
    let mut eps_0_sum: Option<f64> = Some(0.0_f64);
    let mut eps_1_sum: Option<f64> = Some(0.0_f64);
    let mut all_certified = true;
    let mut all_e1_certified = true;
    let mut level_idx = 0usize;

    while block_dims.len() > 1 {
        let n_blocks = block_dims.len();
        assert!(n_blocks % 2 == 0, "Hierarchical decimation block count must be power of 2");
        let n_pairs = n_blocks / 2;
        let dim_in: usize = block_dims.iter().sum();

        // Compute starting offset of each pair block (direct-sum addition d_L + d_R)
        let mut pair_offsets = Vec::with_capacity(n_pairs);
        let mut pair_dims = Vec::with_capacity(n_pairs);
        let mut cur_off = 0usize;
        for p in 0..n_pairs {
            let d_pair = block_dims[2 * p] + block_dims[2 * p + 1];
            pair_offsets.push(cur_off);
            pair_dims.push(d_pair);
            cur_off += d_pair;
        }

        // For each pair, diagonalize local block Hamiltonian and split into kept vs discarded cols
        let mut next_block_dims = Vec::with_capacity(n_pairs);
        let mut kept_local_vecs: Vec<(usize, usize, usize, Vec<f64>)> = Vec::with_capacity(n_pairs);
        let mut disc_local_vecs: Vec<(usize, usize, usize, Vec<f64>)> = Vec::with_capacity(n_pairs);
        let mut dim_kept = 0usize;
        let mut dim_disc = 0usize;

        for p in 0..n_pairs {
            let off = pair_offsets[p];
            let dp = pair_dims[p];
            let mut h_pair = vec![0.0_f64; dp * dp];
            for r in 0..dp {
                for c in 0..dp {
                    h_pair[r * dp + c] = h_curr[(off + r) * dim_in + (off + c)];
                }
            }
            let (_, vecs) = symmetric_eigen(&h_pair, dp);
            let k_keep = chi.min(dp);
            let k_disc = dp - k_keep;

            let mut w_keep = vec![0.0_f64; dp * k_keep];
            let mut w_disc = vec![0.0_f64; dp * k_disc];

            if !keep_highest_bad_control {
                for r in 0..dp {
                    for c in 0..k_keep {
                        w_keep[r * k_keep + c] = vecs[r * dp + c];
                    }
                    for c in 0..k_disc {
                        w_disc[r * k_disc + c] = vecs[r * dp + (k_keep + c)];
                    }
                }
            } else {
                // Bad-projector negative control: keep HIGHEST energy eigenstates, discard lowest!
                for r in 0..dp {
                    for c in 0..k_keep {
                        w_keep[r * k_keep + c] = vecs[r * dp + (dp - 1 - c)];
                    }
                    for c in 0..k_disc {
                        w_disc[r * k_disc + c] = vecs[r * dp + c];
                    }
                }
            }

            next_block_dims.push(k_keep);
            kept_local_vecs.push((off, dp, k_keep, w_keep));
            disc_local_vecs.push((off, dp, k_disc, w_disc));
            dim_kept += k_keep;
            dim_disc += k_disc;
        }

        // Assemble global isometry W (dim_in x dim_kept) and complement W_perp (dim_in x dim_disc)
        let mut w_global = vec![0.0_f64; dim_in * dim_kept];
        let mut col_k = 0usize;
        for (off, dp, k_keep, w_loc) in &kept_local_vecs {
            for r in 0..*dp {
                for c in 0..*k_keep {
                    w_global[(off + r) * dim_kept + (col_k + c)] = w_loc[r * k_keep + c];
                }
            }
            col_k += *k_keep;
        }
        let iso_err = isometry_err_frobenius(&w_global, dim_in, dim_kept);
        max_iso_err = max_iso_err.max(iso_err);

        // Compute H_next = W^T * H_curr * W
        let hw = mat_mul(&h_curr, dim_in, dim_in, &w_global, dim_kept);
        let mut h_next = mat_t_mul(&w_global, dim_in, dim_kept, &hw, dim_kept);
        // Symmetrize numerically to eliminate 1e-16 roundoff asymmetry
        for i in 0..dim_kept {
            for j in (i + 1)..dim_kept {
                let avg = 0.5 * (h_next[i * dim_kept + j] + h_next[j * dim_kept + i]);
                h_next[i * dim_kept + j] = avg;
                h_next[j * dim_kept + i] = avg;
            }
        }

        let (evals_next, _) = symmetric_eigen(&h_next, dim_kept);
        let e0_next = evals_next[0];
        let e1_next: Option<f64> = if dim_kept >= 2 { Some(evals_next[1]) } else { None };

        let (b_op_norm, delta_gap_0, delta_gap_1, eps_0, eps_1, e1_cert, step_cert) = if dim_disc > 0
        {
            let mut w_perp = vec![0.0_f64; dim_in * dim_disc];
            let mut col_d = 0usize;
            for (off, dp, k_disc, w_loc) in &disc_local_vecs {
                for r in 0..*dp {
                    for c in 0..*k_disc {
                        w_perp[(off + r) * dim_disc + (col_d + c)] = w_loc[r * k_disc + c];
                    }
                }
                col_d += *k_disc;
            }
            // B = W_perp^T * H_curr * W = W_perp^T * (H_curr * W)
            let b_mat = mat_t_mul(&w_perp, dim_in, dim_disc, &hw, dim_kept);
            let b_norm = spectral_norm(&b_mat, dim_disc, dim_kept);

            // D = W_perp^T * H_curr * W_perp
            let hw_p = mat_mul(&h_curr, dim_in, dim_in, &w_perp, dim_disc);
            let mut d_mat = mat_t_mul(&w_perp, dim_in, dim_disc, &hw_p, dim_disc);
            for i in 0..dim_disc {
                for j in (i + 1)..dim_disc {
                    let avg = 0.5 * (d_mat[i * dim_disc + j] + d_mat[j * dim_disc + i]);
                    d_mat[i * dim_disc + j] = avg;
                    d_mat[j * dim_disc + i] = avg;
                }
            }
            let (evals_d, _) = symmetric_eigen(&d_mat, dim_disc);
            let lam_min_d = evals_d[0];
            let dg0 = lam_min_d - e0_next;
            let dg1 = e1_next.map(|e1| lam_min_d - e1);
            min_delta_gap_0 = min_delta_gap_0.min(dg0);

            if dg0 > 1e-12 {
                let ep0 = Some((b_norm * b_norm) / dg0);
                let (ep1, e1_ok) = match dg1 {
                    Some(g1) if g1 > 1e-12 => (Some((b_norm * b_norm) / g1), true),
                    _ => (None, false),
                };
                (b_norm, dg0, dg1, ep0, ep1, e1_ok, true)
            } else {
                (b_norm, dg0, dg1, None, None, false, false)
            }
        } else if dim_kept >= 2 {
            (0.0, f64::INFINITY, Some(0.0), Some(0.0), Some(0.0), true, true)
        } else {
            (0.0, f64::INFINITY, None, Some(0.0), None, false, true)
        };

        if !step_cert {
            all_certified = false;
        }
        if !e1_cert {
            all_e1_certified = false;
        }
        eps_0_sum = match (eps_0_sum, eps_0) {
            (Some(s), Some(e)) => Some(s + e),
            _ => None,
        };
        eps_1_sum = match (eps_1_sum, eps_1) {
            (Some(s), Some(e)) => Some(s + e),
            _ => None,
        };

        levels.push(TtnLevelCert {
            level: level_idx,
            dim_in,
            dim_kept,
            dim_discarded: dim_disc,
            isometry_err: iso_err,
            b_op_norm,
            delta_gap_0: if delta_gap_0.is_finite() { delta_gap_0 } else { 0.0 },
            delta_gap_1,
            eps_0,
            eps_1,
            e1_certified: e1_cert,
            certified: step_cert,
        });

        h_curr = h_next;
        block_dims = next_block_dims;
        level_idx += 1;
    }

    let final_dim = block_dims[0];
    let (final_vals, _) = symmetric_eigen(&h_curr, final_dim);
    let e0_ttn = final_vals[0];
    let e1_ttn: Option<f64> = if final_dim >= 2 { Some(final_vals[1]) } else { None };
    let gap_ttn: Option<f64> = e1_ttn.map(|e1| e1 - e0_ttn);
    let e0_err = (e0_ttn - e0_exact).abs();
    let gap_err: Option<f64> = gap_ttn.map(|g| (g - gap_exact).abs());
    let e1_certified = all_e1_certified && final_dim >= 2;

    let bound_e0_satisfied = match eps_0_sum {
        Some(s0) => all_certified && (e0_ttn - e0_exact >= -1e-11) && (e0_err <= s0 + 1e-11),
        None => false,
    };
    let bound_gap_satisfied = match (eps_0_sum, eps_1_sum, gap_err) {
        (Some(s0), Some(s1), Some(ge)) => {
            all_certified && e1_certified && (ge <= s0.max(s1) + 1e-11)
        }
        _ => false,
    };

    TtnRunResult {
        label: label.to_string(),
        n_sites,
        chi,
        full_dim,
        e0_exact,
        e1_exact,
        gap_exact,
        e0_ttn,
        e1_ttn,
        gap_ttn,
        e0_err,
        gap_err,
        eps_0_sum,
        eps_1_sum,
        max_isometry_err: max_iso_err,
        min_delta_gap_0: if min_delta_gap_0.is_finite() { min_delta_gap_0 } else { 0.0 },
        e1_certified,
        bound_e0_satisfied,
        bound_gap_satisfied,
        certified: all_certified,
        levels,
    }
}

struct Part1Result {
    block8_full: TtnRunResult,
    block8_compressed: Vec<TtnRunResult>,
    block16_full: TtnRunResult,
    block16_compressed: Vec<TtnRunResult>,
    block32_full: TtnRunResult,
    block32_compressed: Vec<TtnRunResult>,
    block32_aggressive_chi1_control: TtnRunResult,
    block32_bad_projector_control: TtnRunResult,
    cube3d_d4_full: TtnRunResult,
    cube3d_d4_compressed: Vec<TtnRunResult>,
    max_full_chi_energy_err: f64,
    max_full_chi_gap_err: f64,
    max_isometry_err_all: f64,
    aggressive_error_jump_ratio: f64,
    all_certified_bounds_hold: bool,
}

fn run_part1_exact_ttn_decimation() -> Part1Result {
    let h8 = build_microscopic_u_star_1d_block(8);
    let h16 = build_microscopic_u_star_1d_block(16);
    let h32 = build_microscopic_u_star_1d_block(32);
    let h_cube = build_microscopic_u_star_3d_d4_cube();

    let block8_full = run_ttn_decimation("1d_n8_full", &h8, 8, 3, 24, false);
    let block8_compressed = vec![
        run_ttn_decimation("1d_n8_chi4", &h8, 8, 3, 4, false),
        run_ttn_decimation("1d_n8_chi6", &h8, 8, 3, 6, false),
        run_ttn_decimation("1d_n8_chi8", &h8, 8, 3, 8, false),
    ];

    let block16_full = run_ttn_decimation("1d_n16_full", &h16, 16, 3, 48, false);
    let block16_compressed = vec![
        run_ttn_decimation("1d_n16_chi4", &h16, 16, 3, 4, false),
        run_ttn_decimation("1d_n16_chi6", &h16, 16, 3, 6, false),
        run_ttn_decimation("1d_n16_chi8", &h16, 16, 3, 8, false),
    ];

    let block32_full = run_ttn_decimation("1d_n32_full", &h32, 32, 3, 96, false);
    let block32_compressed = vec![
        run_ttn_decimation("1d_n32_chi4", &h32, 32, 3, 4, false),
        run_ttn_decimation("1d_n32_chi6", &h32, 32, 3, 6, false),
        run_ttn_decimation("1d_n32_chi8", &h32, 32, 3, 8, false),
        run_ttn_decimation("1d_n32_chi12", &h32, 32, 3, 12, false),
    ];

    // Negative controls:
    // 1. Aggressive chi=1 truncation (error jumps massively vs certified chi=12)
    let block32_aggressive_chi1_control =
        run_ttn_decimation("1d_n32_aggressive_chi1", &h32, 32, 3, 1, false);
    // 2. Bad-projector control (keeps highest-energy modes -> Delta_gap <= 0 -> uncertified!)
    let block32_bad_projector_control =
        run_ttn_decimation("1d_n32_bad_projector_chi8", &h32, 32, 3, 8, true);

    let cube3d_d4_full = run_ttn_decimation("3d_d4_2x2x2_full", &h_cube, 8, 3, 24, false);
    let cube3d_d4_compressed = vec![
        run_ttn_decimation("3d_d4_2x2x2_chi4", &h_cube, 8, 3, 4, false),
        run_ttn_decimation("3d_d4_2x2x2_chi6", &h_cube, 8, 3, 6, false),
        run_ttn_decimation("3d_d4_2x2x2_chi8", &h_cube, 8, 3, 8, false),
    ];

    let max_full_chi_energy_err = block8_full
        .e0_err
        .max(block16_full.e0_err)
        .max(block32_full.e0_err)
        .max(cube3d_d4_full.e0_err);
    let max_full_chi_gap_err = block8_full
        .gap_err
        .expect("full chi gap_err")
        .max(block16_full.gap_err.expect("full chi gap_err"))
        .max(block32_full.gap_err.expect("full chi gap_err"))
        .max(cube3d_d4_full.gap_err.expect("full chi gap_err"));

    let mut max_isometry_err_all = 0.0_f64;
    let mut all_certified_bounds_hold = true;
    for r in [&block8_full, &block16_full, &block32_full, &cube3d_d4_full]
        .into_iter()
        .chain(block8_compressed.iter())
        .chain(block16_compressed.iter())
        .chain(block32_compressed.iter())
        .chain(cube3d_d4_compressed.iter())
    {
        max_isometry_err_all = max_isometry_err_all.max(r.max_isometry_err);
        if !r.certified || !r.e1_certified || !r.bound_e0_satisfied {
            all_certified_bounds_hold = false;
        }
    }

    let chi12_err = block32_compressed[3].e0_err.max(1e-15);
    let aggressive_error_jump_ratio = block32_aggressive_chi1_control.e0_err / chi12_err;

    Part1Result {
        block8_full,
        block8_compressed,
        block16_full,
        block16_compressed,
        block32_full,
        block32_compressed,
        block32_aggressive_chi1_control,
        block32_bad_projector_control,
        cube3d_d4_full,
        cube3d_d4_compressed,
        max_full_chi_energy_err,
        max_full_chi_gap_err,
        max_isometry_err_all,
        aggressive_error_jump_ratio,
        all_certified_bounds_hold,
    }
}

// =================================================================================================
// PART 2: CONTINUOUS 84-STEP SCALE-DOUBLING RENORMALIZED OPERATOR FLOW (ELL_P TO A_0)
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq)]
enum StencilKind {
    D4Projected,
    CubicZ3,
}

fn laplacian_symbol(kind: StencilKind, kx: f64, ky: f64, kz: f64) -> f64 {
    let cx = kx.cos();
    let cy = ky.cos();
    let cz = kz.cos();
    match kind {
        StencilKind::CubicZ3 => 2.0 * (1.0 - cx) + 2.0 * (1.0 - cy) + 2.0 * (1.0 - cz),
        StencilKind::D4Projected => {
            let axial = (2.0 / 3.0) * ((1.0 - cx) + (1.0 - cy) + (1.0 - cz));
            let diag = (2.0 / 3.0) * ((1.0 - cx * cy) + (1.0 - cy * cz) + (1.0 - cz * cx));
            axial + diag
        }
    }
}

fn bare_stencil_anisotropy(kind: StencilKind, k_mag: f64) -> f64 {
    let lam_axis = laplacian_symbol(kind, k_mag, 0.0, 0.0);
    let kd = k_mag / 3.0_f64.sqrt();
    let lam_diag = laplacian_symbol(kind, kd, kd, kd);
    (lam_axis - lam_diag).abs() / (k_mag * k_mag)
}

fn active_quark_flavors(mu_gev: f64) -> f64 {
    if mu_gev >= 172.5 {
        6.0
    } else if mu_gev >= 4.18 {
        5.0
    } else if mu_gev >= 1.27 {
        4.0
    } else {
        3.0
    }
}

/// 2-loop SU(3) QCD beta function: d alpha_s / d ln(mu)
fn qcd_two_loop_beta(alpha_s: f64, nf: f64) -> f64 {
    let b0 = 11.0 - (2.0 / 3.0) * nf;
    let b1 = 102.0 - (38.0 / 3.0) * nf;
    -(b0 / (2.0 * PI)) * alpha_s * alpha_s - (b1 / (4.0 * PI * PI)) * alpha_s * alpha_s * alpha_s
}

/// Exact piecewise-analytic 1-loop QED U(1) running of 1/alpha_em between mu_start and mu_end:
///   d(1/alpha_em) / d ln(mu) = -(2 / (3 pi)) * sum(N_c Q_f^2)
/// across all charged fermion mass thresholds (exact to machine precision, zero step-discontinuity error).
fn qed_exact_1loop_step(alpha_start: f64, mu_start: f64, mu_end: f64) -> f64 {
    let thresholds: [(f64, f64); 7] = [
        (M_ELECTRON_GEV, 1.0),                           // e
        (0.10566, 1.0),                                  // mu
        (0.30, 3.0 * (4.0 / 9.0 + 1.0 / 9.0 + 1.0 / 9.0)), // u, d, s above confinement
        (1.27, 3.0 * (4.0 / 9.0)),                       // c
        (1.77686, 1.0),                                  // tau
        (4.18, 3.0 * (1.0 / 9.0)),                       // b
        (172.5, 3.0 * (4.0 / 9.0)),                      // t
    ];
    let lo = mu_start.min(mu_end);
    let hi = mu_start.max(mu_end);
    let sign = if mu_end >= mu_start { 1.0 } else { -1.0 };
    let mut delta_inv_alpha = 0.0_f64;
    for &(m_th, weight) in &thresholds {
        if hi > m_th {
            let a = lo.max(m_th);
            delta_inv_alpha -= sign * (2.0 / (3.0 * PI)) * weight * (hi / a).ln();
        }
    }
    let inv_alpha_end = (1.0 / alpha_start) + delta_inv_alpha;
    1.0 / inv_alpha_end
}

/// 1-loop QED electron mass anomalous dimension (active for mu >= m_e; callers freeze below m_e):
///   d ln(m) / d ln(mu) = -gamma_m = -3 alpha_em(mu) / (2 pi)
fn qed_mass_anomalous_rhs(t: f64, m: f64, alpha_em_uv: f64) -> f64 {
    let mu = t.exp().max(M_ELECTRON_GEV);
    let a_em = qed_exact_1loop_step(alpha_em_uv, M_PLANCK_GEV, mu);
    -(3.0 / (2.0 * PI)) * a_em * m
}

/// Integrate a scalar ODE y'(t) = f(t, y) via deterministic RK4 from t0 to t1.
fn rk4_integrate<F>(mut y: f64, t0: f64, t1: f64, substeps: usize, f: F) -> f64
where
    F: Fn(f64, f64) -> f64,
{
    let h = (t1 - t0) / (substeps as f64);
    let mut t = t0;
    for _ in 0..substeps {
        let k1 = f(t, y);
        let k2 = f(t + 0.5 * h, y + 0.5 * h * k1);
        let k3 = f(t + 0.5 * h, y + 0.5 * h * k2);
        let k4 = f(t + h, y + h * k3);
        y += (h / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
        t += h;
    }
    y
}

/// Integrate a scalar ODE y'(t) = f(t, y) via deterministic RK4 from t0 to t1, splitting cleanly
/// at any threshold knots strictly between t0 and t1 so no fermion-threshold kink sits inside an
/// RK4 step.
fn rk4_integrate_piecewise<F>(
    mut y: f64,
    t0: f64,
    t1: f64,
    substeps: usize,
    knots: &[f64],
    f: F,
) -> f64
where
    F: Fn(f64, f64) -> f64,
{
    let lo = t0.min(t1);
    let hi = t0.max(t1);
    let mut pts: Vec<f64> = Vec::with_capacity(knots.len() + 2);
    pts.push(t0);
    let mut inner: Vec<f64> = knots
        .iter()
        .copied()
        .filter(|&k| k > lo + 1e-15 && k < hi - 1e-15)
        .collect();
    if t1 >= t0 {
        inner.sort_by(|a, b| a.total_cmp(b));
    } else {
        inner.sort_by(|a, b| b.total_cmp(a));
    }
    pts.extend(inner);
    pts.push(t1);
    for w in pts.windows(2) {
        y = rk4_integrate(y, w[0], w[1], substeps, &f);
    }
    y
}

#[derive(Clone)]
struct RgStepRecord {
    n: usize,
    regime_tag: String,
    certification_regime: String,
    error_status: String,
    length_m: f64,
    energy_gev: f64,
    t_eff: f64,
    g_eff: f64,
    alpha_s: f64,
    alpha_em: f64,
    m_eff: f64,
    c_aniso_d4: f64,
    c_aniso_z3: f64,
    eps_step: Option<f64>,
    eps_cum_schur: Option<f64>,
    ode_step_halving_err: Option<f64>,
    perturbative_truncation_est: Option<f64>,
    schur_operator_certified: bool,
    step_certified: bool,
}

struct Part2Result {
    n_rg_steps: usize,
    scale_factor_2_pow_84: f64,
    bohr_over_planck_ratio: f64,
    direct_3d_sites_10_bohr_box: f64,
    algorithmic_compression_vs_steps: f64,
    algorithmic_compression_vs_ttn_dof: f64,
    alpha_s_at_mz: f64,
    alpha_em_uv_planck: f64,
    alpha_em_ir_bohr: f64,
    m_eff_uv_planck: f64,
    t_eff_84: f64,
    g_eff_84: f64,
    m_eff_84: f64,
    c_aniso_d4_0: f64,
    c_aniso_z3_0: f64,
    c_aniso_d4_84: f64,
    c_aniso_z3_84: f64,
    d4_step_contraction_ratio: f64,
    z3_step_contraction_ratio: f64,
    d4_over_z3_anisotropy_advantage_84: f64,
    certified_schur_steps: usize,
    perturbative_rg_steps: usize,
    uncertified_nonperturbative_steps: usize,
    all_85_points_certified: bool,
    eps_cum_schur_0_4: f64,
    eps_sum_perturbative_uv_5_63: f64,
    eps_sum_perturbative_qed_69_84: f64,
    qcd_seam_start_step: usize,
    qcd_seam_end_step: usize,
    qcd_seam_start_length_fm: f64,
    qcd_step_n66_length_fm: f64,
    bohr_step_n84_in_a0: f64,
    steps: Vec<RgStepRecord>,
}

fn run_part2_84_step_rg_flow(p1: &Part1Result) -> Part2Result {
    // Anchor alpha_em(M_Pl) by exact piecewise-analytic 1-loop QED upward integration from
    // alpha_em(m_e) = 1/137.035999084 to M_Pl so downward flow reproduces exact ALPHA_EM_IR.
    let t_pl = M_PLANCK_GEV.ln();
    let t_me = M_ELECTRON_GEV.ln();
    let alpha_em_uv = qed_exact_1loop_step(ALPHA_EM_IR, M_ELECTRON_GEV, M_PLANCK_GEV);

    // Anchor m_eff(M_Pl) by upward piecewise RK4 integration of the 1-loop QED mass anomalous
    // dimension d ln(m) / d ln(mu) = -3 alpha_em(mu) / (2 pi) from m_e to M_Pl.
    let qed_knots: [f64; 6] = [
        0.10566_f64.ln(),
        0.30_f64.ln(),
        1.27_f64.ln(),
        1.77686_f64.ln(),
        4.18_f64.ln(),
        172.5_f64.ln(),
    ];
    let m_eff_uv = rk4_integrate_piecewise(M_ELECTRON_GEV, t_me, t_pl, 64, &qed_knots, |t, m| {
        qed_mass_anomalous_rhs(t, m, alpha_em_uv)
    });

    // Anchor alpha_s(M_Pl) by integrating UPWARD from alpha_s(M_Z = 91.1876 GeV) = 0.1180 to M_Pl
    let m_z_gev = 91.1876_f64;
    let alpha_s_mz_target = 0.1180_f64;
    let alpha_s_uv = rk4_integrate(alpha_s_mz_target, m_z_gev.ln(), t_pl, 640, |t, a| {
        qcd_two_loop_beta(a, active_quark_flavors(t.exp()))
    });

    let c_d4_0 = bare_stencil_anisotropy(StencilKind::D4Projected, 0.5);
    let c_z3_0 = bare_stencil_anisotropy(StencilKind::CubicZ3, 0.5);

    let mut steps: Vec<RgStepRecord> = Vec::with_capacity(N_RG_STEPS + 1);
    let mut alpha_s = alpha_s_uv;
    let mut alpha_em = alpha_em_uv;
    let mut m_eff = m_eff_uv;
    let mut eps_cum_schur_running = 0.0_f64;
    let mut eps_sum_pert_uv = 0.0_f64;
    let mut eps_sum_pert_qed = 0.0_f64;
    let mut certified_schur_steps = 0usize;
    let mut perturbative_rg_steps = 0usize;
    let mut uncertified_nonperturbative_steps = 0usize;
    let mut qcd_seam_entered = false;
    let mut qcd_seam_start_step = 66usize;
    let qcd_seam_end_step = 68usize;

    let ln2 = 2.0_f64.ln();
    let p1_chi12_levels = &p1.block32_compressed[3].levels;

    for n in 0..=N_RG_STEPS {
        let scale_2n = 2.0_f64.powi(n as i32);
        let length_m = ELL_PLANCK_M * scale_2n;
        let energy_gev = M_PLANCK_GEV / scale_2n;

        let mut qcd_ode_err: Option<f64> = Some(0.0);
        let mut m_ode_err = 0.0_f64;

        if n > 0 {
            let mu_prev = M_PLANCK_GEV / 2.0_f64.powi((n - 1) as i32);
            let t_prev = mu_prev.ln();
            let t_curr = t_prev - ln2;
            // Exact piecewise-analytic 1-loop QED step (freezes below electron mass)
            alpha_em = qed_exact_1loop_step(alpha_em, mu_prev, energy_gev);

            // 1-loop QED electron mass anomalous dimension RK4 (8 vs 16 substeps for step-halving residual)
            if mu_prev > M_ELECTRON_GEV {
                let t_end = energy_gev.max(M_ELECTRON_GEV).ln();
                let m_8 = rk4_integrate_piecewise(m_eff, t_prev, t_end, 8, &qed_knots, |t, m| {
                    qed_mass_anomalous_rhs(t, m, alpha_em_uv)
                });
                let m_16 = rk4_integrate_piecewise(m_eff, t_prev, t_end, 16, &qed_knots, |t, m| {
                    qed_mass_anomalous_rhs(t, m, alpha_em_uv)
                });
                m_ode_err = (m_16 - m_8).abs() / (15.0 * m_16.abs().max(1e-30));
                m_eff = m_16;
            }

            // Integrate 2-loop QCD downward until alpha_s crosses the perturbative breakdown boundary 0.5
            if !qcd_seam_entered && n <= qcd_seam_end_step {
                let as_8 = rk4_integrate(alpha_s, t_prev, t_curr, 8, |t, a| {
                    qcd_two_loop_beta(a, active_quark_flavors(t.exp()))
                });
                let as_16 = rk4_integrate(alpha_s, t_prev, t_curr, 16, |t, a| {
                    qcd_two_loop_beta(a, active_quark_flavors(t.exp()))
                });
                if !as_16.is_finite() || as_16 >= 0.5 {
                    qcd_seam_entered = true;
                    qcd_seam_start_step = n;
                    alpha_s = 1.0;
                    qcd_ode_err = None;
                } else {
                    alpha_s = as_16.max(1e-6);
                    qcd_ode_err = Some((as_16 - as_8).abs() / 15.0);
                }
            } else {
                // Explicitly tagged nonperturbative QCD color-singlet confinement saturation
                alpha_s = 1.0;
                qcd_ode_err = None;
            }
        }

        let in_nonpert_seam = n <= qcd_seam_end_step && (qcd_seam_entered || n >= 66);

        let regime_tag = if n <= 4 {
            "exact_microscopic_ttn_block_decimation"
        } else if in_nonpert_seam {
            "nonperturbative_qcd_hadronization_bridge"
        } else if n <= qcd_seam_end_step {
            "perturbative_two_loop_rg_uv_to_qcd"
        } else {
            "atomic_u1_gauss_effective_rg_flow"
        };

        // Phenomenological cubic smoothstep for lattice hopping parameter (disclosed as non-ODE)
        let frac = (n as f64) / (N_RG_STEPS as f64);
        let t_eff = 0.45 + 0.55 * frac * frac * (3.0 - 2.0 * frac);

        // Effective long-range coupling: strong color-link coupling above confinement, handing off
        // across the explicitly tagged hadronization bridge to surviving U(1) alpha_em
        let g_eff = if n <= 65 {
            alpha_s
        } else if n == 66 {
            0.5 * alpha_s + 0.5 * alpha_em
        } else if n == 67 {
            0.1 * alpha_s + 0.9 * alpha_em
        } else {
            alpha_em
        };

        // Canonical irrelevant-operator RG scaling: D_4 O(a^4) (2^{-4n}) vs Z^3 O(a^2) (2^{-2n})
        let c_aniso_d4 = c_d4_0 * 2.0_f64.powi(-4 * (n as i32));
        let c_aniso_z3 = c_z3_0 * 2.0_f64.powi(-2 * (n as i32));

        let (
            certification_regime,
            error_status,
            eps_step,
            eps_cum_schur,
            ode_step_halving_err,
            perturbative_truncation_est,
            schur_operator_certified,
            step_certified,
        ) = if n < p1_chi12_levels.len() {
            // Strictly n = 0..4: live exact Schur-complement bound from Part 1 N=32 chi=12 decimation
            let lvl = &p1_chi12_levels[n];
            let ep = lvl.eps_0.expect("Part 1 chi=12 level eps_0 must be certified");
            eps_cum_schur_running += ep;
            if lvl.certified {
                certified_schur_steps += 1;
            }
            (
                "schur_operator_certified",
                "schur_operator_certified",
                Some(ep),
                Some(eps_cum_schur_running),
                Some(0.0),
                Some(0.0),
                lvl.certified,
                lvl.certified,
            )
        } else if in_nonpert_seam {
            // Non-perturbative QCD hadronization seam (alpha_s >= 0.5): explicitly UNCERTIFIED
            uncertified_nonperturbative_steps += 1;
            (
                "non_perturbative_qcd_hadronization_seam",
                "uncertified_nonperturbative_seam",
                None,
                None,
                None,
                None,
                false,
                false,
            )
        } else if n <= qcd_seam_end_step {
            // Weak-coupling perturbative UV-to-QCD RG window (alpha_s < 0.5):
            // honest next-loop O(alpha_s^3) + O(alpha_em^2) truncation + RK4 step-halving estimate
            perturbative_rg_steps += 1;
            let ode_err = qcd_ode_err.unwrap_or(0.0) + m_ode_err;
            let pert_est = (alpha_s / PI).powi(3) * ln2 + (alpha_em / PI).powi(2) * ln2;
            let total_est = ode_err + pert_est;
            eps_sum_pert_uv += total_est;
            (
                "perturbative_rg_window",
                "perturbative_rg_estimate",
                Some(total_est),
                None,
                Some(ode_err),
                Some(pert_est),
                false,
                false,
            )
        } else {
            // Weak-coupling perturbative QED window below confinement (n = 69..84):
            // 2-loop QED O(alpha_em^2) above m_e, Euler-Heisenberg O(alpha_em^2 (mu/m_e)^2) below m_e
            perturbative_rg_steps += 1;
            let pert_est = if energy_gev > M_ELECTRON_GEV {
                (alpha_em / PI).powi(2) * ln2
            } else {
                let ratio = energy_gev / M_ELECTRON_GEV;
                (alpha_em / PI).powi(2) * ratio * ratio
            };
            let total_est = m_ode_err + pert_est;
            eps_sum_pert_qed += total_est;
            (
                "perturbative_rg_window",
                "perturbative_rg_estimate",
                Some(total_est),
                None,
                Some(m_ode_err),
                Some(pert_est),
                false,
                false,
            )
        };

        steps.push(RgStepRecord {
            n,
            regime_tag: regime_tag.to_string(),
            certification_regime: certification_regime.to_string(),
            error_status: error_status.to_string(),
            length_m,
            energy_gev,
            t_eff,
            g_eff,
            alpha_s,
            alpha_em,
            m_eff,
            c_aniso_d4,
            c_aniso_z3,
            eps_step,
            eps_cum_schur,
            ode_step_halving_err,
            perturbative_truncation_est,
            schur_operator_certified,
            step_certified,
        });
    }

    // Verify alpha_s at M_Z by integrating downward from alpha_s_uv to M_Z
    let alpha_s_at_mz = rk4_integrate(alpha_s_uv, t_pl, m_z_gev.ln(), 640, |t, a| {
        qcd_two_loop_beta(a, active_quark_flavors(t.exp()))
    });

    let scale_factor_2_pow_84 = 2.0_f64.powi(N_RG_STEPS as i32);
    let bohr_over_planck_ratio = A_BOHR_M / ELL_PLANCK_M;
    let direct_3d_sites_10_bohr_box = (10.0 * bohr_over_planck_ratio).powi(3);
    let algorithmic_compression_vs_steps = direct_3d_sites_10_bohr_box / (N_RG_STEPS as f64);
    let algorithmic_compression_vs_ttn_dof =
        direct_3d_sites_10_bohr_box / ((N_RG_STEPS * 12 * 12) as f64);

    let last = &steps[N_RG_STEPS];
    let d4_step_contraction_ratio = steps[1].c_aniso_d4 / steps[0].c_aniso_d4;
    let z3_step_contraction_ratio = steps[1].c_aniso_z3 / steps[0].c_aniso_z3;
    let d4_over_z3_anisotropy_advantage_84 =
        (steps[N_RG_STEPS].c_aniso_z3 / steps[N_RG_STEPS].c_aniso_d4) / (c_z3_0 / c_d4_0);

    Part2Result {
        n_rg_steps: N_RG_STEPS,
        scale_factor_2_pow_84,
        bohr_over_planck_ratio,
        direct_3d_sites_10_bohr_box,
        algorithmic_compression_vs_steps,
        algorithmic_compression_vs_ttn_dof,
        alpha_s_at_mz,
        alpha_em_uv_planck: alpha_em_uv,
        alpha_em_ir_bohr: last.alpha_em,
        m_eff_uv_planck: m_eff_uv,
        t_eff_84: last.t_eff,
        g_eff_84: last.g_eff,
        m_eff_84: last.m_eff,
        c_aniso_d4_0: c_d4_0,
        c_aniso_z3_0: c_z3_0,
        c_aniso_d4_84: last.c_aniso_d4,
        c_aniso_z3_84: last.c_aniso_z3,
        d4_step_contraction_ratio,
        z3_step_contraction_ratio,
        d4_over_z3_anisotropy_advantage_84,
        certified_schur_steps,
        perturbative_rg_steps,
        uncertified_nonperturbative_steps,
        all_85_points_certified: false,
        eps_cum_schur_0_4: eps_cum_schur_running,
        eps_sum_perturbative_uv_5_63: eps_sum_pert_uv,
        eps_sum_perturbative_qed_69_84: eps_sum_pert_qed,
        qcd_seam_start_step,
        qcd_seam_end_step,
        qcd_seam_start_length_fm: steps[qcd_seam_start_step].length_m * 1e15,
        qcd_step_n66_length_fm: steps[66].length_m * 1e15,
        bohr_step_n84_in_a0: last.length_m / A_BOHR_M,
        steps,
    }
}

// =================================================================================================
// PART 3: LIVE RENORMALIZED U_* ATOMIC & MOLECULAR SPECTRA (H, He, H_2^+, H_2) FROM n = 84
// =================================================================================================

fn stencil_neighbors(kind: StencilKind) -> Vec<([i32; 3], f64)> {
    let mut nbrs: Vec<([i32; 3], f64)> = Vec::new();
    match kind {
        StencilKind::CubicZ3 => {
            for &s in &[-1, 1] {
                nbrs.push(([s, 0, 0], 1.0));
                nbrs.push(([0, s, 0], 1.0));
                nbrs.push(([0, 0, s], 1.0));
            }
        }
        StencilKind::D4Projected => {
            for &s in &[-1, 1] {
                nbrs.push(([s, 0, 0], 1.0 / 3.0));
                nbrs.push(([0, s, 0], 1.0 / 3.0));
                nbrs.push(([0, 0, s], 1.0 / 3.0));
            }
            for &sx in &[-1, 1] {
                for &sy in &[-1, 1] {
                    nbrs.push(([sx, sy, 0], 1.0 / 6.0));
                    nbrs.push(([sx, 0, sy], 1.0 / 6.0));
                    nbrs.push(([0, sx, sy], 1.0 / 6.0));
                }
            }
        }
    }
    nbrs
}

/// Exact 3D separable cosine-DFT solver for discrete lattice Gauss-law Poisson equation:
///   (-Delta_lat Phi)(x) = q_core * (delta_{x, 0} - 1 / L^3)
fn solve_3d_lattice_gauss_poisson(l: usize, kind: StencilKind, q_core: f64) -> (Vec<f64>, f64) {
    let n3 = l * l * l;
    let inv_n3 = 1.0 / (n3 as f64);
    let mut cos_tab = vec![0.0_f64; l * l];
    let two_pi_over_l = 2.0 * PI / (l as f64);
    for a in 0..l {
        for b in 0..l {
            cos_tab[a * l + b] = (two_pi_over_l * (a as f64) * (b as f64)).cos();
        }
    }

    let mut g_hat = vec![0.0_f64; n3];
    for kx in 0..l {
        let px = two_pi_over_l * (kx as f64);
        for ky in 0..l {
            let py = two_pi_over_l * (ky as f64);
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_over_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz);
                g_hat[(kx * l + ky) * l + kz] = q_core * inv_n3 / lam;
            }
        }
    }

    let mut t1 = vec![0.0_f64; n3];
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sum = 0.0_f64;
                for kx in 0..l {
                    sum += g_hat[(kx * l + ky) * l + kz] * cos_tab[x * l + kx];
                }
                t1[(x * l + ky) * l + kz] = sum;
            }
        }
    }
    let mut t2 = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for kz in 0..l {
                let mut sum = 0.0_f64;
                for ky in 0..l {
                    sum += t1[(x * l + ky) * l + kz] * cos_tab[y * l + ky];
                }
                t2[(x * l + y) * l + kz] = sum;
            }
        }
    }
    let mut phi = vec![0.0_f64; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let mut sum = 0.0_f64;
                for kz in 0..l {
                    sum += t2[(x * l + y) * l + kz] * cos_tab[z * l + kz];
                }
                phi[(x * l + y) * l + z] = sum;
            }
        }
    }

    let nbrs = stencil_neighbors(kind);
    let mut max_res = 0.0_f64;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = (x * l + y) * l + z;
                let p0 = phi[idx];
                let mut div_e = 0.0_f64;
                for &(d, w) in &nbrs {
                    let nx = ((x as i32 + d[0]).rem_euclid(l as i32)) as usize;
                    let ny = ((y as i32 + d[1]).rem_euclid(l as i32)) as usize;
                    let nz = ((z as i32 + d[2]).rem_euclid(l as i32)) as usize;
                    div_e += w * (p0 - phi[(nx * l + ny) * l + nz]);
                }
                let rho = q_core * ((if x == 0 && y == 0 && z == 0 { 1.0 } else { 0.0 }) - inv_n3);
                max_res = max_res.max((div_e - rho).abs());
            }
        }
    }
    (phi, max_res)
}

#[derive(Clone, Copy)]
enum OhIrrep {
    A1g,
    T1u,
}

fn solve_atom_irrep(
    l: usize,
    kind: StencilKind,
    t_lat: f64,
    v_pot: &[f64],
    irrep: OhIrrep,
    num_states: usize,
) -> (Vec<f64>, f64) {
    let half = l / 2;
    let n3 = l * l * l;
    let site_idx = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };
    let refl = |u: usize| -> usize { (l - u) % l };

    let mut basis: Vec<Vec<(usize, f64)>> = Vec::new();
    let add_orbit = |basis: &mut Vec<Vec<(usize, f64)>>, terms: &[(usize, usize, usize, f64)]| {
        let mut acc: BTreeMap<usize, f64> = BTreeMap::new();
        for &(x, y, z, w) in terms {
            *acc.entry(site_idx(x, y, z)).or_insert(0.0) += w;
        }
        let mut norm_sq = 0.0_f64;
        for &val in acc.values() {
            norm_sq += val * val;
        }
        if norm_sq > 1e-12 {
            let inv_n = 1.0 / norm_sq.sqrt();
            let vec_t: Vec<(usize, f64)> = acc
                .into_iter()
                .filter(|&(_, v)| v.abs() > 1e-14)
                .map(|(k, v)| (k, v * inv_n))
                .collect();
            basis.push(vec_t);
        }
    };

    match irrep {
        OhIrrep::A1g => {
            for a in 0..=half {
                for b in a..=half {
                    for c in b..=half {
                        let perms = [
                            [a, b, c],
                            [a, c, b],
                            [b, a, c],
                            [b, c, a],
                            [c, a, b],
                            [c, b, a],
                        ];
                        let mut terms = Vec::with_capacity(48);
                        for p in perms {
                            for sx in 0..2 {
                                let x = if sx == 0 { p[0] } else { refl(p[0]) };
                                for sy in 0..2 {
                                    let y = if sy == 0 { p[1] } else { refl(p[1]) };
                                    for sz in 0..2 {
                                        let z = if sz == 0 { p[2] } else { refl(p[2]) };
                                        terms.push((x, y, z, 1.0));
                                    }
                                }
                            }
                        }
                        add_orbit(&mut basis, &terms);
                    }
                }
            }
        }
        OhIrrep::T1u => {
            for a in 1..half {
                for b in 0..=half {
                    for c in b..=half {
                        let mut terms = Vec::with_capacity(16);
                        for &(yy, zz) in &[(b, c), (c, b)] {
                            for &(xx, sgn_x) in &[(a, 1.0), (refl(a), -1.0)] {
                                for sy in 0..2 {
                                    let y = if sy == 0 { yy } else { refl(yy) };
                                    for sz in 0..2 {
                                        let z = if sz == 0 { zz } else { refl(zz) };
                                        terms.push((xx, y, z, sgn_x));
                                    }
                                }
                            }
                        }
                        add_orbit(&mut basis, &terms);
                    }
                }
            }
        }
    }

    let dim = basis.len();
    let nbrs = stencil_neighbors(kind);
    let w_sum: f64 = nbrs.iter().map(|&(_, w)| w).sum();
    let mut site_to_basis = vec![(usize::MAX, 0.0_f64); n3];
    for (b_idx, vec_t) in basis.iter().enumerate() {
        for &(s, c) in vec_t {
            site_to_basis[s] = (b_idx, c);
        }
    }

    let mut h_red = vec![0.0_f64; dim * dim];
    for (col, vec_t) in basis.iter().enumerate() {
        for &(s, c_col) in vec_t {
            let x = s / (l * l);
            let rem = s % (l * l);
            let y = rem / l;
            let z = rem % l;
            h_red[col * dim + col] += (t_lat * w_sum + v_pot[s]) * c_col * c_col;
            for &(d, w) in &nbrs {
                let nx = ((x as i32 + d[0]).rem_euclid(l as i32)) as usize;
                let ny = ((y as i32 + d[1]).rem_euclid(l as i32)) as usize;
                let nz = ((z as i32 + d[2]).rem_euclid(l as i32)) as usize;
                let ns = site_idx(nx, ny, nz);
                let (row, c_row) = site_to_basis[ns];
                if row != usize::MAX {
                    h_red[row * dim + col] += (-t_lat * w) * c_col * c_row;
                }
            }
        }
    }

    let (vals, vecs) = symmetric_eigen(&h_red, dim);
    let mut max_res = 0.0_f64;
    let mut out_vals = Vec::with_capacity(num_states);
    for st in 0..num_states {
        let ev = vals[st];
        out_vals.push(ev);
        let mut psi = vec![0.0_f64; n3];
        for (b_idx, vec_t) in basis.iter().enumerate() {
            let coeff = vecs[b_idx * dim + st];
            if coeff.abs() > 1e-16 {
                for &(s, c) in vec_t {
                    psi[s] += coeff * c;
                }
            }
        }
        let mut r2 = 0.0_f64;
        for s in 0..n3 {
            let x = s / (l * l);
            let rem = s % (l * l);
            let y = rem / l;
            let z = rem % l;
            let mut hpsi = (t_lat * w_sum + v_pot[s]) * psi[s];
            for &(d, w) in &nbrs {
                let nx = ((x as i32 + d[0]).rem_euclid(l as i32)) as usize;
                let ny = ((y as i32 + d[1]).rem_euclid(l as i32)) as usize;
                let nz = ((z as i32 + d[2]).rem_euclid(l as i32)) as usize;
                hpsi += (-t_lat * w) * psi[site_idx(nx, ny, nz)];
            }
            let diff = hpsi - ev * psi[s];
            r2 += diff * diff;
        }
        max_res = max_res.max(r2.sqrt());
    }
    (out_vals, max_res)
}

/// Build 1D lattice kinetic + attraction 1-body matrix h1 (m x m) from the 3D D_4 Green's function.
fn build_1body_matrix(
    m: usize,
    t_mol: f64,
    v_d4: &[f64],
    nuclei: &[(usize, f64)],
) -> Vec<f64> {
    let mut h1 = vec![0.0_f64; m * m];
    for x in 0..m {
        let mut v_nuc = 0.0_f64;
        for &(xn, z_charge) in nuclei {
            let dist = x.abs_diff(xn);
            v_nuc += -z_charge * v_d4[dist];
        }
        // Kinetic diagonal 2 * t_mol (1D discrete Laplacian with Dirichlet boundary)
        h1[x * m + x] = 2.0 * t_mol + v_nuc;
        if x + 1 < m {
            h1[x * m + (x + 1)] = -t_mol;
            h1[(x + 1) * m + x] = -t_mol;
        }
    }
    h1
}

/// Exact 2-electron Fock solver for spin-singlet (spatial symmetric, S=0) and spin-triplet
/// (spatial antisymmetric, S=1) with live lattice Gauss-law e-e Coulomb repulsion +V_D4(|x1-x2|).
fn solve_two_electron_fock(
    m: usize,
    h1: &[f64],
    v_d4: &[f64],
    v_nn: f64,
    include_ee_repulsion: bool,
) -> (f64, f64, f64, f64) {
    // Singlet basis: pairs (i <= j)
    let mut sing_pairs: Vec<(usize, usize)> = Vec::new();
    let mut sing_idx = vec![vec![usize::MAX; m]; m];
    for i in 0..m {
        for j in i..m {
            let idx = sing_pairs.len();
            sing_pairs.push((i, j));
            sing_idx[i][j] = idx;
        }
    }
    let dim_s = sing_pairs.len();
    let mut h_s = vec![0.0_f64; dim_s * dim_s];
    for (col, &(i, j)) in sing_pairs.iter().enumerate() {
        let v_ee = if include_ee_repulsion {
            v_d4[i.abs_diff(j)]
        } else {
            0.0
        };
        h_s[col * dim_s + col] += h1[i * m + i] + h1[j * m + j] + v_ee + v_nn;

        let norm_col = if i == j { 1.0 } else { 2.0_f64.sqrt() };
        // Electron 1 hops i -> k
        for k in 0..m {
            if k == i {
                continue;
            }
            let amp = h1[k * m + i];
            if amp.abs() > 1e-16 {
                let (a, b) = if k <= j { (k, j) } else { (j, k) };
                let row = sing_idx[a][b];
                let norm_row = if a == b { 1.0 } else { 2.0_f64.sqrt() };
                let factor = if i == j {
                    norm_row / norm_col
                } else if a == b {
                    norm_col / norm_row
                } else {
                    1.0
                };
                h_s[row * dim_s + col] += amp * factor;
            }
        }
        // Electron 2 hops j -> k (only distinct when i != j; when i == j both hops give same pair)
        if i != j {
            for k in 0..m {
                if k == j {
                    continue;
                }
                let amp = h1[k * m + j];
                if amp.abs() > 1e-16 {
                    let (a, b) = if i <= k { (i, k) } else { (k, i) };
                    let row = sing_idx[a][b];
                    let norm_row = if a == b { 1.0 } else { 2.0_f64.sqrt() };
                    let factor = if a == b { norm_col / norm_row } else { 1.0 };
                    h_s[row * dim_s + col] += amp * factor;
                }
            }
        }
    }
    let (s_vals, s_vecs) = symmetric_eigen(&h_s, dim_s);
    let e_sing = s_vals[0];
    let mut sing_double_occ = 0.0_f64;
    for (idx, &(i, j)) in sing_pairs.iter().enumerate() {
        if i == j {
            let c = s_vecs[idx * dim_s];
            sing_double_occ += c * c;
        }
    }

    // Triplet basis: pairs (i < j), strictly zero diagonal occupancy!
    let mut trip_pairs: Vec<(usize, usize)> = Vec::new();
    let mut trip_idx = vec![vec![usize::MAX; m]; m];
    for i in 0..m {
        for j in (i + 1)..m {
            let idx = trip_pairs.len();
            trip_pairs.push((i, j));
            trip_idx[i][j] = idx;
        }
    }
    let dim_t = trip_pairs.len();
    let mut h_t = vec![0.0_f64; dim_t * dim_t];
    for (col, &(i, j)) in trip_pairs.iter().enumerate() {
        let v_ee = if include_ee_repulsion {
            v_d4[i.abs_diff(j)]
        } else {
            0.0
        };
        h_t[col * dim_t + col] += h1[i * m + i] + h1[j * m + j] + v_ee + v_nn;

        for k in 0..m {
            if k == i || k == j {
                continue;
            }
            let amp = h1[k * m + i];
            if amp.abs() > 1e-16 {
                let (a, b, sgn) = if k < j { (k, j, 1.0) } else { (j, k, -1.0) };
                let row = trip_idx[a][b];
                h_t[row * dim_t + col] += sgn * amp;
            }
        }
        for k in 0..m {
            if k == j || k == i {
                continue;
            }
            let amp = h1[k * m + j];
            if amp.abs() > 1e-16 {
                let (a, b, sgn) = if i < k { (i, k, 1.0) } else { (k, i, -1.0) };
                let row = trip_idx[a][b];
                h_t[row * dim_t + col] += sgn * amp;
            }
        }
    }
    let (t_vals, _) = symmetric_eigen(&h_t, dim_t);
    let e_trip = t_vals[0];
    let trip_double_occ = 0.0_f64; // Exact antisymmetric Pauli exclusion

    (e_sing, e_trip, sing_double_occ, trip_double_occ)
}

#[derive(Clone)]
struct MolecularCurvePoint {
    r: usize,
    e_h2_plus_bonding: f64,
    e_h2_plus_antibonding: f64,
    e_h2_singlet: f64,
    e_h2_triplet: f64,
    h2_singlet_double_occ: f64,
    h2_triplet_double_occ: f64,
}

struct Part3Result {
    // Disclosed lattice units & solver geometry metadata
    units_convention: String,
    hydrogen_solver_geometry: String,
    helium_and_molecule_solver_geometry: String,
    handoff_alpha_em_84: f64,
    handoff_c_aniso_d4_84: f64,
    e_atom_lattice_units: f64,
    g_mol_lattice_units: f64,

    // Hydrogen 3D D_4 vs Z^3
    lattice_side: usize,
    d4_gauss_residual: f64,
    z3_gauss_residual: f64,
    d4_pot_rel_anisotropy_r3: f64,
    z3_pot_rel_anisotropy_r3: f64,
    d4_isotropy_gain_over_z3: f64,
    h_d4_e_1s: f64,
    h_d4_e_2s: f64,
    h_d4_e_2p: f64,
    h_z3_e_1s: f64,
    h_z3_e_2s: f64,
    h_z3_e_2p: f64,
    h_max_full_lattice_residual: f64,

    // Helium (Z = 2) 2-electron singlet vs Pauli triplet
    green_lattice_side: usize,
    he_chain_sites: usize,
    h_1d_slice_e_1s: f64,
    he_plus_e_1s: f64,
    he_singlet_1s2_energy: f64,
    he_triplet_1s2s_energy: f64,
    he_no_ee_energy: f64,
    he_coulomb_repulsion_shift: f64,
    he_pauli_singlet_triplet_split: f64,
    he_first_ionization_energy: f64,
    h_slice_ionization_energy: f64,
    he_singlet_double_occ: f64,
    he_triplet_double_occ: f64,

    // H_2^+ & H_2 Born-Oppenheimer curves
    mol_chain_sites: usize,
    h2_plus_r_eq: usize,
    h2_plus_e_eq: f64,
    h2_plus_e_dissoc: f64,
    h2_plus_dissociation_energy: f64,
    h2_plus_inner_wall_barrier: f64,
    h2_plus_antibond_gap_eq: f64,
    h2_r_eq: usize,
    h2_singlet_e_eq: f64,
    h2_singlet_e_dissoc: f64,
    h2_singlet_dissociation_energy: f64,
    h2_singlet_inner_wall_barrier: f64,
    h2_triplet_e_eq: f64,
    h2_triplet_e_dissoc: f64,
    h2_triplet_is_unbound: bool,
    h2_triplet_min_above_dissoc: f64,
    h2_singlet_triplet_split_eq: f64,
    curve: Vec<MolecularCurvePoint>,
}

/// Run Part 3 in disclosed dimensionless lattice units:
/// Part 2 hands off physical alpha_em(a_0) = 1/137.036 and c_aniso_d4(84); Part 3 rescales to
/// dimensionless lattice couplings e_atom = 56.0 on the 3D D_4 lattice (for Hydrogen) and
/// g_mol = 16.0 on a 1D axial-slice tight-binding chain embedded in the 3D D_4 Gauss-law
/// potential (for He, H_2^+, and H_2) so orbitals resolve cleanly inside the L = 12 box.
fn run_part3_multiscale_atoms_and_molecules(p2: &Part2Result, smoke: bool) -> Part3Result {
    let t_lat = p2.t_eff_84;
    let u1_coupling_active = p2.g_eff_84 > 0.0;

    // 3A. 3D Hydrogen (1s, 2s, 2p) on D_4 vs Z^3 lattice Gauss-law potential (dimensionless lattice units)
    let l = if smoke { 8usize } else { 12usize };
    let e_atom = if u1_coupling_active { 56.0 } else { 0.0 };
    let (phi_d4, d4_gauss_residual) = solve_3d_lattice_gauss_poisson(l, StencilKind::D4Projected, 1.0);
    let (phi_z3, z3_gauss_residual) = solve_3d_lattice_gauss_poisson(l, StencilKind::CubicZ3, 1.0);

    let half = l / 2;
    let idx3 = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };
    let phi_d4_far = phi_d4[idx3(half, half, half)];
    let phi_z3_far = phi_z3[idx3(half, half, half)];

    let d4_on = phi_d4[idx3(3, 0, 0)] - phi_d4_far;
    let d4_off = phi_d4[idx3(2, 2, 1)] - phi_d4_far;
    let d4_pot_rel_anisotropy_r3 = (d4_on - d4_off).abs() / (0.5 * (d4_on.abs() + d4_off.abs()));

    let z3_on = phi_z3[idx3(3, 0, 0)] - phi_z3_far;
    let z3_off = phi_z3[idx3(2, 2, 1)] - phi_z3_far;
    let z3_pot_rel_anisotropy_r3 = (z3_on - z3_off).abs() / (0.5 * (z3_on.abs() + z3_off.abs()));
    let d4_isotropy_gain_over_z3 = z3_pot_rel_anisotropy_r3 / d4_pot_rel_anisotropy_r3;

    let v_d4_3d: Vec<f64> = phi_d4.iter().map(|&p| -e_atom * (p - phi_d4_far)).collect();
    let v_z3_3d: Vec<f64> = phi_z3.iter().map(|&p| -e_atom * (p - phi_z3_far)).collect();

    let (d4_a1g, res_d4_a1g) =
        solve_atom_irrep(l, StencilKind::D4Projected, t_lat, &v_d4_3d, OhIrrep::A1g, 2);
    let (d4_t1u, res_d4_t1u) =
        solve_atom_irrep(l, StencilKind::D4Projected, t_lat, &v_d4_3d, OhIrrep::T1u, 1);
    let (z3_a1g, res_z3_a1g) =
        solve_atom_irrep(l, StencilKind::CubicZ3, t_lat, &v_z3_3d, OhIrrep::A1g, 2);
    let (z3_t1u, res_z3_t1u) =
        solve_atom_irrep(l, StencilKind::CubicZ3, t_lat, &v_z3_3d, OhIrrep::T1u, 1);
    let h_max_full_lattice_residual = res_d4_a1g.max(res_d4_t1u).max(res_z3_a1g).max(res_z3_t1u);

    // 3B. Exact 3D D_4 Gauss-law Green's function sampled along a 1D axial-slice tight-binding
    // chain for Helium (He) & H_2^+ / H_2 (dimensionless lattice units, g_mol = 16.0)
    let l_green = if smoke { 20usize } else { 24usize };
    let (phi_g, _) = solve_3d_lattice_gauss_poisson(l_green, StencilKind::D4Projected, 1.0);
    let g_half = l_green / 2;
    let phi_g_far = phi_g[(g_half * l_green + g_half) * l_green + g_half];
    let g_mol = if u1_coupling_active { 16.0 } else { 0.0 };
    let mut v_d4_slice = vec![0.0_f64; l_green];
    for r in 0..l_green {
        let rr = r.min(l_green - r);
        v_d4_slice[r] = g_mol * (phi_g[rr * l_green * l_green] - phi_g_far);
    }

    // Helium (Z = 2) on M_he sites (1D axial slice embedded in 3D D_4 Gauss-law potential)
    let m_he = if smoke { 10usize } else { 12usize };
    let x_nuc = m_he / 2;
    let h1_h = build_1body_matrix(m_he, t_lat, &v_d4_slice, &[(x_nuc, 1.0)]);
    let (ev_h_slice, _) = symmetric_eigen(&h1_h, m_he);
    let h_1d_slice_e_1s = ev_h_slice[0];

    let h1_he = build_1body_matrix(m_he, t_lat, &v_d4_slice, &[(x_nuc, 2.0)]);
    let (ev_he_plus, _) = symmetric_eigen(&h1_he, m_he);
    let he_plus_e_1s = ev_he_plus[0];

    let (he_singlet_1s2_energy, he_triplet_1s2s_energy, he_singlet_double_occ, he_triplet_double_occ) =
        solve_two_electron_fock(m_he, &h1_he, &v_d4_slice, 0.0, true);
    let he_no_ee_energy = 2.0 * he_plus_e_1s;
    let he_coulomb_repulsion_shift = he_singlet_1s2_energy - he_no_ee_energy;
    let he_pauli_singlet_triplet_split = he_triplet_1s2s_energy - he_singlet_1s2_energy;
    let he_first_ionization_energy = he_plus_e_1s - he_singlet_1s2_energy;
    let h_slice_ionization_energy = -h_1d_slice_e_1s;

    // 3C. H_2^+ & H_2 Born-Oppenheimer Curves E(R) for R = 0..=6 on 1D axial-slice chain
    let m_mol = 14usize;
    let r_max = 6usize;
    let mut curve: Vec<MolecularCurvePoint> = Vec::with_capacity(r_max + 1);
    for r in 0..=r_max {
        let xa = (m_mol - 1 - r) / 2;
        let xb = xa + r;
        let v_nn = v_d4_slice[r];
        let h1_mol = build_1body_matrix(m_mol, t_lat, &v_d4_slice, &[(xa, 1.0), (xb, 1.0)]);
        let (ev_h2p, _) = symmetric_eigen(&h1_mol, m_mol);
        let e_h2_plus_bonding = ev_h2p[0] + v_nn;
        let e_h2_plus_antibonding = ev_h2p[1] + v_nn;

        let (e_h2_singlet, e_h2_triplet, h2_singlet_double_occ, h2_triplet_double_occ) =
            solve_two_electron_fock(m_mol, &h1_mol, &v_d4_slice, v_nn, true);

        curve.push(MolecularCurvePoint {
            r,
            e_h2_plus_bonding,
            e_h2_plus_antibonding,
            e_h2_singlet,
            e_h2_triplet,
            h2_singlet_double_occ,
            h2_triplet_double_occ,
        });
    }

    // Locate H_2^+ and H_2 singlet minima
    let mut h2p_eq_idx = 0usize;
    let mut h2_eq_idx = 0usize;
    for i in 1..curve.len() {
        if curve[i].e_h2_plus_bonding < curve[h2p_eq_idx].e_h2_plus_bonding {
            h2p_eq_idx = i;
        }
        if curve[i].e_h2_singlet < curve[h2_eq_idx].e_h2_singlet {
            h2_eq_idx = i;
        }
    }

    let dissoc = &curve[r_max];
    let h2p_eq = &curve[h2p_eq_idx];
    let h2_eq = &curve[h2_eq_idx];

    // Check Pauli triplet ^3 Sigma_u^+ unboundness across all R < R_max
    let mut min_trip_excess = f64::INFINITY;
    for pt in &curve[0..r_max] {
        min_trip_excess = min_trip_excess.min(pt.e_h2_triplet - dissoc.e_h2_triplet);
    }
    let h2_triplet_is_unbound = min_trip_excess > 0.0;

    Part3Result {
        units_convention: "dimensionless_lattice_units".to_string(),
        hydrogen_solver_geometry: "3d_d4_periodic_lattice".to_string(),
        helium_and_molecule_solver_geometry:
            "1d_axial_slice_tight_binding_in_3d_d4_gauss_potential".to_string(),
        handoff_alpha_em_84: p2.alpha_em_ir_bohr,
        handoff_c_aniso_d4_84: p2.c_aniso_d4_84,
        e_atom_lattice_units: e_atom,
        g_mol_lattice_units: g_mol,
        lattice_side: l,
        d4_gauss_residual,
        z3_gauss_residual,
        d4_pot_rel_anisotropy_r3,
        z3_pot_rel_anisotropy_r3,
        d4_isotropy_gain_over_z3,
        h_d4_e_1s: d4_a1g[0],
        h_d4_e_2s: d4_a1g[1],
        h_d4_e_2p: d4_t1u[0],
        h_z3_e_1s: z3_a1g[0],
        h_z3_e_2s: z3_a1g[1],
        h_z3_e_2p: z3_t1u[0],
        h_max_full_lattice_residual,
        green_lattice_side: l_green,
        he_chain_sites: m_he,
        h_1d_slice_e_1s,
        he_plus_e_1s,
        he_singlet_1s2_energy,
        he_triplet_1s2s_energy,
        he_no_ee_energy,
        he_coulomb_repulsion_shift,
        he_pauli_singlet_triplet_split,
        he_first_ionization_energy,
        h_slice_ionization_energy,
        he_singlet_double_occ,
        he_triplet_double_occ,
        mol_chain_sites: m_mol,
        h2_plus_r_eq: h2p_eq.r,
        h2_plus_e_eq: h2p_eq.e_h2_plus_bonding,
        h2_plus_e_dissoc: dissoc.e_h2_plus_bonding,
        h2_plus_dissociation_energy: dissoc.e_h2_plus_bonding - h2p_eq.e_h2_plus_bonding,
        h2_plus_inner_wall_barrier: curve[0].e_h2_plus_bonding - h2p_eq.e_h2_plus_bonding,
        h2_plus_antibond_gap_eq: h2p_eq.e_h2_plus_antibonding - h2p_eq.e_h2_plus_bonding,
        h2_r_eq: h2_eq.r,
        h2_singlet_e_eq: h2_eq.e_h2_singlet,
        h2_singlet_e_dissoc: dissoc.e_h2_singlet,
        h2_singlet_dissociation_energy: dissoc.e_h2_singlet - h2_eq.e_h2_singlet,
        h2_singlet_inner_wall_barrier: curve[0].e_h2_singlet - h2_eq.e_h2_singlet,
        h2_triplet_e_eq: h2_eq.e_h2_triplet,
        h2_triplet_e_dissoc: dissoc.e_h2_triplet,
        h2_triplet_is_unbound,
        h2_triplet_min_above_dissoc: min_trip_excess,
        h2_singlet_triplet_split_eq: h2_eq.e_h2_triplet - h2_eq.e_h2_singlet,
        curve,
    }
}

// =================================================================================================
// DETERMINISTIC JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{:.15}", v)
    } else {
        format!("{:.15e}", v)
    }
}

fn fmt_opt_f(v: Option<f64>) -> String {
    match v {
        Some(x) => fmt_f(x),
        None => "null".to_string(),
    }
}

fn serialize_ttn_run(r: &TtnRunResult, indent: &str) -> String {
    let mut s = String::new();
    s.push_str(&format!("{}{{\n", indent));
    s.push_str(&format!("{}  \"label\": \"{}\",\n", indent, r.label));
    s.push_str(&format!("{}  \"n_sites\": {},\n", indent, r.n_sites));
    s.push_str(&format!("{}  \"chi\": {},\n", indent, r.chi));
    s.push_str(&format!("{}  \"full_dim\": {},\n", indent, r.full_dim));
    s.push_str(&format!("{}  \"e0_exact\": {},\n", indent, fmt_f(r.e0_exact)));
    s.push_str(&format!("{}  \"e1_exact\": {},\n", indent, fmt_f(r.e1_exact)));
    s.push_str(&format!("{}  \"gap_exact\": {},\n", indent, fmt_f(r.gap_exact)));
    s.push_str(&format!("{}  \"e0_ttn\": {},\n", indent, fmt_f(r.e0_ttn)));
    s.push_str(&format!("{}  \"e1_ttn\": {},\n", indent, fmt_opt_f(r.e1_ttn)));
    s.push_str(&format!("{}  \"gap_ttn\": {},\n", indent, fmt_opt_f(r.gap_ttn)));
    s.push_str(&format!("{}  \"e0_err\": {},\n", indent, fmt_f(r.e0_err)));
    s.push_str(&format!("{}  \"gap_err\": {},\n", indent, fmt_opt_f(r.gap_err)));
    s.push_str(&format!("{}  \"eps_0_sum\": {},\n", indent, fmt_opt_f(r.eps_0_sum)));
    s.push_str(&format!("{}  \"eps_1_sum\": {},\n", indent, fmt_opt_f(r.eps_1_sum)));
    s.push_str(&format!("{}  \"max_isometry_err\": {},\n", indent, fmt_f(r.max_isometry_err)));
    s.push_str(&format!("{}  \"min_delta_gap_0\": {},\n", indent, fmt_f(r.min_delta_gap_0)));
    s.push_str(&format!("{}  \"e1_certified\": {},\n", indent, r.e1_certified));
    s.push_str(&format!("{}  \"bound_e0_satisfied\": {},\n", indent, r.bound_e0_satisfied));
    s.push_str(&format!("{}  \"bound_gap_satisfied\": {},\n", indent, r.bound_gap_satisfied));
    s.push_str(&format!("{}  \"certified\": {},\n", indent, r.certified));
    s.push_str(&format!("{}  \"levels\": [\n", indent));
    for (idx, lv) in r.levels.iter().enumerate() {
        let comma = if idx + 1 < r.levels.len() { "," } else { "" };
        s.push_str(&format!(
            "{}    {{\"level\": {}, \"dim_in\": {}, \"dim_kept\": {}, \"dim_discarded\": {}, \"isometry_err\": {}, \"b_op_norm\": {}, \"delta_gap_0\": {}, \"delta_gap_1\": {}, \"eps_0\": {}, \"eps_1\": {}, \"e1_certified\": {}, \"certified\": {}}}{}\n",
            indent,
            lv.level,
            lv.dim_in,
            lv.dim_kept,
            lv.dim_discarded,
            fmt_f(lv.isometry_err),
            fmt_f(lv.b_op_norm),
            fmt_f(lv.delta_gap_0),
            fmt_opt_f(lv.delta_gap_1),
            fmt_opt_f(lv.eps_0),
            fmt_opt_f(lv.eps_1),
            lv.e1_certified,
            lv.certified,
            comma
        ));
    }
    s.push_str(&format!("{}  ]\n", indent));
    s.push_str(&format!("{}}}", indent));
    s
}

fn serialize_ttn_vec(arr: &[TtnRunResult], indent: &str) -> String {
    let mut s = String::from("[\n");
    let item_indent = format!("{}  ", indent);
    for (idx, r) in arr.iter().enumerate() {
        s.push_str(&serialize_ttn_run(r, &item_indent));
        if idx + 1 < arr.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str(&format!("{}]", indent));
    s
}

fn serialize_results(
    mode: &str,
    wall_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.renormalized_u_star_ttn_and_multiscale_atoms.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));

    // Part 1
    s.push_str("  \"part1_exact_ttn\": {\n");
    s.push_str("    \"hilbert_space_structure\": \"single_particle_direct_sum_3N_binary_tree_subspace_decimation\",\n");
    s.push_str("    \"many_body_3_pow_n_tensor_product\": false,\n");
    s.push_str(&format!("    \"max_full_chi_energy_err\": {},\n", fmt_f(p1.max_full_chi_energy_err)));
    s.push_str(&format!("    \"max_full_chi_gap_err\": {},\n", fmt_f(p1.max_full_chi_gap_err)));
    s.push_str(&format!("    \"max_isometry_err_all\": {},\n", fmt_f(p1.max_isometry_err_all)));
    s.push_str(&format!("    \"aggressive_error_jump_ratio\": {},\n", fmt_f(p1.aggressive_error_jump_ratio)));
    s.push_str(&format!("    \"all_certified_bounds_hold\": {},\n", p1.all_certified_bounds_hold));
    s.push_str(&format!("    \"block8_full\": {},\n", serialize_ttn_run(&p1.block8_full, "    ").trim_start()));
    s.push_str(&format!("    \"block8_compressed\": {},\n", serialize_ttn_vec(&p1.block8_compressed, "    ")));
    s.push_str(&format!("    \"block16_full\": {},\n", serialize_ttn_run(&p1.block16_full, "    ").trim_start()));
    s.push_str(&format!("    \"block16_compressed\": {},\n", serialize_ttn_vec(&p1.block16_compressed, "    ")));
    s.push_str(&format!("    \"block32_full\": {},\n", serialize_ttn_run(&p1.block32_full, "    ").trim_start()));
    s.push_str(&format!("    \"block32_compressed\": {},\n", serialize_ttn_vec(&p1.block32_compressed, "    ")));
    s.push_str(&format!(
        "    \"block32_aggressive_chi1_control\": {},\n",
        serialize_ttn_run(&p1.block32_aggressive_chi1_control, "    ").trim_start()
    ));
    s.push_str(&format!(
        "    \"block32_bad_projector_control\": {},\n",
        serialize_ttn_run(&p1.block32_bad_projector_control, "    ").trim_start()
    ));
    s.push_str(&format!("    \"cube3d_d4_full\": {},\n", serialize_ttn_run(&p1.cube3d_d4_full, "    ").trim_start()));
    s.push_str(&format!("    \"cube3d_d4_compressed\": {}\n", serialize_ttn_vec(&p1.cube3d_d4_compressed, "    ")));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_rg_flow_84\": {\n");
    s.push_str(&format!("    \"n_rg_steps\": {},\n", p2.n_rg_steps));
    s.push_str(&format!("    \"scale_factor_2_pow_84\": {},\n", fmt_f(p2.scale_factor_2_pow_84)));
    s.push_str(&format!("    \"bohr_over_planck_ratio\": {},\n", fmt_f(p2.bohr_over_planck_ratio)));
    s.push_str(&format!("    \"direct_3d_sites_10_bohr_box\": {},\n", fmt_f(p2.direct_3d_sites_10_bohr_box)));
    s.push_str(&format!("    \"algorithmic_compression_vs_steps\": {},\n", fmt_f(p2.algorithmic_compression_vs_steps)));
    s.push_str(&format!("    \"algorithmic_compression_vs_ttn_dof\": {},\n", fmt_f(p2.algorithmic_compression_vs_ttn_dof)));
    s.push_str(&format!("    \"alpha_s_at_mz\": {},\n", fmt_f(p2.alpha_s_at_mz)));
    s.push_str(&format!("    \"alpha_em_uv_planck\": {},\n", fmt_f(p2.alpha_em_uv_planck)));
    s.push_str(&format!("    \"alpha_em_ir_bohr\": {},\n", fmt_f(p2.alpha_em_ir_bohr)));
    s.push_str(&format!("    \"m_eff_uv_planck\": {},\n", fmt_f(p2.m_eff_uv_planck)));
    s.push_str(&format!("    \"t_eff_84\": {},\n", fmt_f(p2.t_eff_84)));
    s.push_str(&format!("    \"g_eff_84\": {},\n", fmt_f(p2.g_eff_84)));
    s.push_str(&format!("    \"m_eff_84\": {},\n", fmt_f(p2.m_eff_84)));
    s.push_str(&format!("    \"c_aniso_d4_0\": {},\n", fmt_f(p2.c_aniso_d4_0)));
    s.push_str(&format!("    \"c_aniso_z3_0\": {},\n", fmt_f(p2.c_aniso_z3_0)));
    s.push_str(&format!("    \"c_aniso_d4_84\": {},\n", fmt_f(p2.c_aniso_d4_84)));
    s.push_str(&format!("    \"c_aniso_z3_84\": {},\n", fmt_f(p2.c_aniso_z3_84)));
    s.push_str(&format!("    \"d4_step_contraction_ratio\": {},\n", fmt_f(p2.d4_step_contraction_ratio)));
    s.push_str(&format!("    \"z3_step_contraction_ratio\": {},\n", fmt_f(p2.z3_step_contraction_ratio)));
    s.push_str(&format!("    \"d4_over_z3_anisotropy_advantage_84\": {},\n", fmt_f(p2.d4_over_z3_anisotropy_advantage_84)));
    s.push_str(&format!("    \"certified_schur_steps\": {},\n", p2.certified_schur_steps));
    s.push_str(&format!("    \"perturbative_rg_steps\": {},\n", p2.perturbative_rg_steps));
    s.push_str(&format!("    \"uncertified_nonperturbative_steps\": {},\n", p2.uncertified_nonperturbative_steps));
    s.push_str(&format!("    \"all_85_points_certified\": {},\n", p2.all_85_points_certified));
    s.push_str(&format!("    \"eps_cum_schur_0_4\": {},\n", fmt_f(p2.eps_cum_schur_0_4)));
    s.push_str(&format!("    \"eps_sum_perturbative_uv_5_63\": {},\n", fmt_f(p2.eps_sum_perturbative_uv_5_63)));
    s.push_str(&format!("    \"eps_sum_perturbative_qed_69_84\": {},\n", fmt_f(p2.eps_sum_perturbative_qed_69_84)));
    s.push_str(&format!("    \"qcd_seam_start_step\": {},\n", p2.qcd_seam_start_step));
    s.push_str(&format!("    \"qcd_seam_end_step\": {},\n", p2.qcd_seam_end_step));
    s.push_str(&format!("    \"qcd_seam_start_length_fm\": {},\n", fmt_f(p2.qcd_seam_start_length_fm)));
    s.push_str(&format!("    \"qcd_step_n66_length_fm\": {},\n", fmt_f(p2.qcd_step_n66_length_fm)));
    s.push_str(&format!("    \"bohr_step_n84_in_a0\": {},\n", fmt_f(p2.bohr_step_n84_in_a0)));
    s.push_str("    \"curve_provenance\": {\n");
    s.push_str("      \"alpha_s\": \"integrated_ode_2loop_su3_qcd_rk4_until_alpha_s_ge_0p5\",\n");
    s.push_str("      \"alpha_em\": \"integrated_ode_exact_piecewise_1loop_qed_thresholds\",\n");
    s.push_str("      \"m_eff\": \"integrated_ode_1loop_qed_mass_anomalous_dimension_rk4\",\n");
    s.push_str("      \"t_eff\": \"phenomenological_cubic_smoothstep_0p45_to_1p0\",\n");
    s.push_str("      \"c_aniso_d4\": \"irrelevant_operator_rg_scaling_2_pow_minus_4n\",\n");
    s.push_str("      \"c_aniso_z3\": \"irrelevant_operator_rg_scaling_2_pow_minus_2n\"\n");
    s.push_str("    },\n");
    s.push_str("    \"steps\": [\n");
    for (idx, st) in p2.steps.iter().enumerate() {
        let comma = if idx + 1 < p2.steps.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"n\": {}, \"regime_tag\": \"{}\", \"certification_regime\": \"{}\", \"error_status\": \"{}\", \"length_m\": {}, \"energy_gev\": {}, \"t_eff\": {}, \"g_eff\": {}, \"alpha_s\": {}, \"alpha_em\": {}, \"m_eff\": {}, \"c_aniso_d4\": {}, \"c_aniso_z3\": {}, \"eps_step\": {}, \"eps_cum_schur\": {}, \"ode_step_halving_err\": {}, \"perturbative_truncation_est\": {}, \"schur_operator_certified\": {}, \"step_certified\": {}}}{}\n",
            st.n,
            st.regime_tag,
            st.certification_regime,
            st.error_status,
            fmt_f(st.length_m),
            fmt_f(st.energy_gev),
            fmt_f(st.t_eff),
            fmt_f(st.g_eff),
            fmt_f(st.alpha_s),
            fmt_f(st.alpha_em),
            fmt_f(st.m_eff),
            fmt_f(st.c_aniso_d4),
            fmt_f(st.c_aniso_z3),
            fmt_opt_f(st.eps_step),
            fmt_opt_f(st.eps_cum_schur),
            fmt_opt_f(st.ode_step_halving_err),
            fmt_opt_f(st.perturbative_truncation_est),
            st.schur_operator_certified,
            st.step_certified,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_atoms_and_molecules\": {\n");
    s.push_str(&format!("    \"units_convention\": \"{}\",\n", p3.units_convention));
    s.push_str(&format!("    \"hydrogen_solver_geometry\": \"{}\",\n", p3.hydrogen_solver_geometry));
    s.push_str(&format!(
        "    \"helium_and_molecule_solver_geometry\": \"{}\",\n",
        p3.helium_and_molecule_solver_geometry
    ));
    s.push_str(&format!("    \"handoff_alpha_em_84\": {},\n", fmt_f(p3.handoff_alpha_em_84)));
    s.push_str(&format!("    \"handoff_c_aniso_d4_84\": {},\n", fmt_f(p3.handoff_c_aniso_d4_84)));
    s.push_str(&format!("    \"e_atom_lattice_units\": {},\n", fmt_f(p3.e_atom_lattice_units)));
    s.push_str(&format!("    \"g_mol_lattice_units\": {},\n", fmt_f(p3.g_mol_lattice_units)));
    s.push_str(&format!("    \"lattice_side\": {},\n", p3.lattice_side));
    s.push_str(&format!("    \"d4_gauss_residual\": {},\n", fmt_f(p3.d4_gauss_residual)));
    s.push_str(&format!("    \"z3_gauss_residual\": {},\n", fmt_f(p3.z3_gauss_residual)));
    s.push_str(&format!("    \"d4_pot_rel_anisotropy_r3\": {},\n", fmt_f(p3.d4_pot_rel_anisotropy_r3)));
    s.push_str(&format!("    \"z3_pot_rel_anisotropy_r3\": {},\n", fmt_f(p3.z3_pot_rel_anisotropy_r3)));
    s.push_str(&format!("    \"d4_isotropy_gain_over_z3\": {},\n", fmt_f(p3.d4_isotropy_gain_over_z3)));
    s.push_str(&format!("    \"h_d4_e_1s\": {},\n", fmt_f(p3.h_d4_e_1s)));
    s.push_str(&format!("    \"h_d4_e_2s\": {},\n", fmt_f(p3.h_d4_e_2s)));
    s.push_str(&format!("    \"h_d4_e_2p\": {},\n", fmt_f(p3.h_d4_e_2p)));
    s.push_str(&format!("    \"h_z3_e_1s\": {},\n", fmt_f(p3.h_z3_e_1s)));
    s.push_str(&format!("    \"h_z3_e_2s\": {},\n", fmt_f(p3.h_z3_e_2s)));
    s.push_str(&format!("    \"h_z3_e_2p\": {},\n", fmt_f(p3.h_z3_e_2p)));
    s.push_str(&format!("    \"h_max_full_lattice_residual\": {},\n", fmt_f(p3.h_max_full_lattice_residual)));
    s.push_str(&format!("    \"green_lattice_side\": {},\n", p3.green_lattice_side));
    s.push_str(&format!("    \"he_chain_sites\": {},\n", p3.he_chain_sites));
    s.push_str(&format!("    \"h_1d_slice_e_1s\": {},\n", fmt_f(p3.h_1d_slice_e_1s)));
    s.push_str(&format!("    \"he_plus_e_1s\": {},\n", fmt_f(p3.he_plus_e_1s)));
    s.push_str(&format!("    \"he_singlet_1s2_energy\": {},\n", fmt_f(p3.he_singlet_1s2_energy)));
    s.push_str(&format!("    \"he_triplet_1s2s_energy\": {},\n", fmt_f(p3.he_triplet_1s2s_energy)));
    s.push_str(&format!("    \"he_no_ee_energy\": {},\n", fmt_f(p3.he_no_ee_energy)));
    s.push_str(&format!("    \"he_coulomb_repulsion_shift\": {},\n", fmt_f(p3.he_coulomb_repulsion_shift)));
    s.push_str(&format!("    \"he_pauli_singlet_triplet_split\": {},\n", fmt_f(p3.he_pauli_singlet_triplet_split)));
    s.push_str(&format!("    \"he_first_ionization_energy\": {},\n", fmt_f(p3.he_first_ionization_energy)));
    s.push_str(&format!("    \"h_slice_ionization_energy\": {},\n", fmt_f(p3.h_slice_ionization_energy)));
    s.push_str(&format!("    \"he_singlet_double_occ\": {},\n", fmt_f(p3.he_singlet_double_occ)));
    s.push_str(&format!("    \"he_triplet_double_occ\": {},\n", fmt_f(p3.he_triplet_double_occ)));
    s.push_str(&format!("    \"mol_chain_sites\": {},\n", p3.mol_chain_sites));
    s.push_str(&format!("    \"h2_plus_r_eq\": {},\n", p3.h2_plus_r_eq));
    s.push_str(&format!("    \"h2_plus_e_eq\": {},\n", fmt_f(p3.h2_plus_e_eq)));
    s.push_str(&format!("    \"h2_plus_e_dissoc\": {},\n", fmt_f(p3.h2_plus_e_dissoc)));
    s.push_str(&format!("    \"h2_plus_dissociation_energy\": {},\n", fmt_f(p3.h2_plus_dissociation_energy)));
    s.push_str(&format!("    \"h2_plus_inner_wall_barrier\": {},\n", fmt_f(p3.h2_plus_inner_wall_barrier)));
    s.push_str(&format!("    \"h2_plus_antibond_gap_eq\": {},\n", fmt_f(p3.h2_plus_antibond_gap_eq)));
    s.push_str(&format!("    \"h2_r_eq\": {},\n", p3.h2_r_eq));
    s.push_str(&format!("    \"h2_singlet_e_eq\": {},\n", fmt_f(p3.h2_singlet_e_eq)));
    s.push_str(&format!("    \"h2_singlet_e_dissoc\": {},\n", fmt_f(p3.h2_singlet_e_dissoc)));
    s.push_str(&format!("    \"h2_singlet_dissociation_energy\": {},\n", fmt_f(p3.h2_singlet_dissociation_energy)));
    s.push_str(&format!("    \"h2_singlet_inner_wall_barrier\": {},\n", fmt_f(p3.h2_singlet_inner_wall_barrier)));
    s.push_str(&format!("    \"h2_triplet_e_eq\": {},\n", fmt_f(p3.h2_triplet_e_eq)));
    s.push_str(&format!("    \"h2_triplet_e_dissoc\": {},\n", fmt_f(p3.h2_triplet_e_dissoc)));
    s.push_str(&format!("    \"h2_triplet_is_unbound\": {},\n", p3.h2_triplet_is_unbound));
    s.push_str(&format!("    \"h2_triplet_min_above_dissoc\": {},\n", fmt_f(p3.h2_triplet_min_above_dissoc)));
    s.push_str(&format!("    \"h2_singlet_triplet_split_eq\": {},\n", fmt_f(p3.h2_singlet_triplet_split_eq)));
    s.push_str("    \"curve\": [\n");
    for (idx, pt) in p3.curve.iter().enumerate() {
        let comma = if idx + 1 < p3.curve.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"r\": {}, \"e_h2_plus_bonding\": {}, \"e_h2_plus_antibonding\": {}, \"e_h2_singlet\": {}, \"e_h2_triplet\": {}, \"h2_singlet_double_occ\": {}, \"h2_triplet_double_occ\": {}}}{}\n",
            pt.r,
            fmt_f(pt.e_h2_plus_bonding),
            fmt_f(pt.e_h2_plus_antibonding),
            fmt_f(pt.e_h2_singlet),
            fmt_f(pt.e_h2_triplet),
            fmt_f(pt.h2_singlet_double_occ),
            fmt_f(pt.h2_triplet_double_occ),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Epistemic Ledger
    s.push_str("  \"epistemic_ledger\": {\n");
    s.push_str("    \"zero_external_cornell_or_coulomb_formula\": true,\n");
    s.push_str("    \"zero_external_slater_fit\": true,\n");
    s.push_str("    \"part1_single_particle_direct_sum_not_many_body_3_pow_n\": true,\n");
    s.push_str("    \"exact_schur_complement_restricted_to_part1_n0_to_n4\": true,\n");
    s.push_str("    \"part2_nonperturbative_qcd_seam_explicitly_uncertified\": true,\n");
    s.push_str("    \"part3_dimensionless_lattice_units_and_1d_axial_slice_disclosed\": true,\n");
    s.push_str("    \"every_rg_regime_explicitly_tagged\": true,\n");
    s.push_str("    \"qcd_confinement_step_derived_analytically_from_scratch\": false,\n");
    s.push_str("    \"direct_planck_to_bohr_single_tick_simulation_possible\": false\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mode = if smoke { "smoke" } else { "full" };

    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| PathBuf::from(&w[1]))
        .unwrap_or_else(|| {
            PathBuf::from(if smoke {
                "results-smoke.json"
            } else {
                "results-full.json"
            })
        });

    let t0 = Instant::now();
    let p1 = run_part1_exact_ttn_decimation();
    let p2 = run_part2_84_step_rg_flow(&p1);
    let p3 = run_part3_multiscale_atoms_and_molecules(&p2, smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_results(mode, wall_ms, &p1, &p2, &p3);
    fs::write(&out_path, &json).expect("write results JSON");
    println!(
        "[renormalized-u-star-ttn-rust] mode={} wall={:.1} ms wrote {}",
        mode,
        wall_ms,
        out_path.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_exact_ttn_and_negative_controls() {
        let p1 = run_part1_exact_ttn_decimation();
        assert!(p1.max_full_chi_energy_err < 1e-12);
        assert!(p1.max_full_chi_gap_err < 1e-12);
        assert!(p1.max_isometry_err_all < 1e-13);
        assert!(p1.all_certified_bounds_hold);
        assert!(p1.aggressive_error_jump_ratio > 10.0);
        // chi = 1 must NOT fabricate e1 certification when dim_kept < 2
        assert!(!p1.block32_aggressive_chi1_control.e1_certified);
        assert!(p1.block32_aggressive_chi1_control.e1_ttn.is_none());
        assert!(p1.block32_aggressive_chi1_control.eps_1_sum.is_none());
        assert!(!p1.block32_aggressive_chi1_control.bound_gap_satisfied);
        assert!(!p1.block32_aggressive_chi1_control.levels[4].e1_certified);
        assert!(p1.block32_aggressive_chi1_control.levels[4].eps_1.is_none());
        // Bad-projector control must fail certification
        assert!(!p1.block32_bad_projector_control.certified);
        // Coupled 3D 2x2x2 D_4 cube (t_cov != 0): non-trivial monotonic convergence chi = 4 -> 6 -> 8 -> full
        let c4 = &p1.cube3d_d4_compressed[0];
        let c6 = &p1.cube3d_d4_compressed[1];
        let c8 = &p1.cube3d_d4_compressed[2];
        assert!(c4.e0_err > 1e-6, "3D cube chi=4 must be non-trivial with t_cov != 0");
        assert!(c4.e0_err > c6.e0_err && c6.e0_err > c8.e0_err && c8.e0_err > p1.cube3d_d4_full.e0_err);
    }

    #[test]
    fn test_part2_84_step_rg_flow_and_anisotropy_decay() {
        let p1 = run_part1_exact_ttn_decimation();
        let p2 = run_part2_84_step_rg_flow(&p1);
        assert_eq!(p2.n_rg_steps, 84);
        assert_eq!(p2.steps.len(), 85);
        assert!(!p2.all_85_points_certified);
        assert_eq!(p2.certified_schur_steps, 5);
        assert_eq!(p2.qcd_seam_start_step, 64);
        assert_eq!(p2.qcd_seam_end_step, 68);
        assert_eq!(p2.uncertified_nonperturbative_steps, 5);
        assert_eq!(p2.perturbative_rg_steps, 75);
        assert!((p2.alpha_s_at_mz - 0.1180).abs() < 1e-6);
        assert!((p2.alpha_em_ir_bohr - ALPHA_EM_IR).abs() < 1e-9);
        assert!((p2.m_eff_84 - M_ELECTRON_GEV).abs() < 1e-11);
        assert!(p2.m_eff_uv_planck < M_ELECTRON_GEV);
        assert!((p2.d4_step_contraction_ratio - 0.0625).abs() < 1e-14);
        assert!((p2.z3_step_contraction_ratio - 0.25).abs() < 1e-14);
        assert!(p2.d4_over_z3_anisotropy_advantage_84 > 1e50);
        assert!(p2.algorithmic_compression_vs_steps > 1e74);
        assert!(p2.direct_3d_sites_10_bohr_box > 3.5e76);
        assert!(p2.eps_cum_schur_0_4 > 0.0 && p2.eps_cum_schur_0_4 < 1.0);
    }

    #[test]
    fn test_part3_h_he_h2plus_h2_spectra() {
        let p1 = run_part1_exact_ttn_decimation();
        let p2 = run_part2_84_step_rg_flow(&p1);
        let p3 = run_part3_multiscale_atoms_and_molecules(&p2, false);
        assert_eq!(p3.units_convention, "dimensionless_lattice_units");
        assert_eq!(p3.e_atom_lattice_units, 56.0);
        assert_eq!(p3.g_mol_lattice_units, 16.0);
        assert!(p3.d4_gauss_residual < 1e-14);
        assert!(p3.z3_gauss_residual < 1e-14);
        assert!(p3.h_max_full_lattice_residual < 1e-12);
        assert!(p3.d4_isotropy_gain_over_z3 > 8.0);
        assert!(p3.h_d4_e_1s < p3.h_d4_e_2s && p3.h_d4_e_2s < p3.h_d4_e_2p && p3.h_d4_e_2p < 0.0);

        assert!(p3.he_coulomb_repulsion_shift > 0.5);
        assert!(p3.he_pauli_singlet_triplet_split > 1.0);
        assert!(p3.he_first_ionization_energy > p3.h_slice_ionization_energy);
        assert!(p3.he_singlet_double_occ > 0.1);
        assert_eq!(p3.he_triplet_double_occ, 0.0);

        assert!(p3.h2_plus_r_eq >= 1 && p3.h2_plus_r_eq < 6);
        assert!(p3.h2_plus_dissociation_energy > 0.05);
        assert!(p3.h2_plus_inner_wall_barrier > 0.1);
        assert!(p3.h2_plus_antibond_gap_eq > 0.1);

        assert!(p3.h2_r_eq >= 1 && p3.h2_r_eq < 6);
        assert!(p3.h2_singlet_dissociation_energy > 0.1);
        assert!(p3.h2_singlet_inner_wall_barrier > 0.1);
        assert!(p3.h2_triplet_is_unbound);
        assert!(p3.h2_singlet_triplet_split_eq > 0.5);
    }

    #[test]
    fn test_part3_smoke_mode_invariants() {
        let p1 = run_part1_exact_ttn_decimation();
        let p2 = run_part2_84_step_rg_flow(&p1);
        let p3 = run_part3_multiscale_atoms_and_molecules(&p2, true);
        assert_eq!(p3.lattice_side, 8);
        assert!(p3.d4_gauss_residual < 1e-14);
        assert!(p3.z3_gauss_residual < 1e-14);
        assert!(p3.h_max_full_lattice_residual < 1e-12);
        assert!(p3.d4_isotropy_gain_over_z3 > 2.0);
        assert!(p3.he_pauli_singlet_triplet_split > 1.0);
        assert!(p3.h2_singlet_dissociation_energy > 0.1);
        assert!(p3.h2_triplet_is_unbound);
    }

    #[test]
    fn test_explicit_three_regime_certification_boundaries() {
        let p1 = run_part1_exact_ttn_decimation();
        let p2 = run_part2_84_step_rg_flow(&p1);
        for st in &p2.steps {
            if st.n <= 4 {
                assert_eq!(st.regime_tag, "exact_microscopic_ttn_block_decimation");
                assert_eq!(st.certification_regime, "schur_operator_certified");
                assert!(st.schur_operator_certified);
                assert!(st.step_certified);
                assert!(st.eps_step.is_some());
                assert!(st.eps_cum_schur.is_some());
            } else if st.n <= 63 {
                assert_eq!(st.regime_tag, "perturbative_two_loop_rg_uv_to_qcd");
                assert_eq!(st.certification_regime, "perturbative_rg_window");
                assert!(!st.schur_operator_certified);
                assert!(!st.step_certified);
                assert!(st.alpha_s < 0.5);
                assert!(st.eps_step.is_some());
                assert!(st.eps_cum_schur.is_none());
            } else if st.n <= 68 {
                assert_eq!(st.regime_tag, "nonperturbative_qcd_hadronization_bridge");
                assert_eq!(st.certification_regime, "non_perturbative_qcd_hadronization_seam");
                assert!(!st.schur_operator_certified);
                assert!(!st.step_certified);
                assert!(st.eps_step.is_none());
                assert!(st.eps_cum_schur.is_none());
            } else {
                assert_eq!(st.regime_tag, "atomic_u1_gauss_effective_rg_flow");
                assert_eq!(st.certification_regime, "perturbative_rg_window");
                assert!(!st.schur_operator_certified);
                assert!(!st.step_certified);
                assert!(st.eps_step.is_some());
                assert!(st.eps_cum_schur.is_none());
            }
        }
        for i in 1..p2.steps.len() {
            assert!(p2.steps[i].length_m > p2.steps[i - 1].length_m);
        }
        for i in 1..=4 {
            assert!(p2.steps[i].eps_cum_schur.unwrap() >= p2.steps[i - 1].eps_cum_schur.unwrap());
        }
    }
}
