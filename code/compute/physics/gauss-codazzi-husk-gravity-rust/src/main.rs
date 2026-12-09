#![forbid(unsafe_code)]

// =================================================================================================
// GAUSS-CODAZZI HUSK GRAVITY, BUSEMANN-DRIFT DE SITTER EMBEDDING, AND SPECTRAL DIMENSION ENGINE
// =================================================================================================
//
// Zero external crate dependencies (pure Rust std), zero PRNG, zero unsafe code, zero warnings.
// Independent implementation mirroring `code/physics/gauss-codazzi-husk-gravity-and-desitter-drift.ts`.
//
// CLI: [--smoke | --full] [--out <path>]

use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

const L_BULK: f64 = 1.0;
const G5: f64 = 1.0;
const G4: f64 = G5 / L_BULK;

fn lambda_r() -> f64 {
    3.0 + 2.0 * SQRT_2
}

fn k_warp() -> f64 {
    lambda_r().ln()
}

fn sigma_0_tension() -> f64 {
    1.0 / (4.0 * PI * G5 * L_BULK)
}

fn fmt_f64(v: f64) -> String {
    assert!(v.is_finite(), "Non-finite float encountered in JSON output");
    if v == 0.0 {
        return "0.0".to_string();
    }
    let abs = v.abs();
    if (1e-4..1e7).contains(&abs) {
        format!("{v:.15}")
    } else {
        format!("{v:.15e}")
    }
}

fn fmt_f64_vec(vals: &[f64]) -> String {
    let items: Vec<String> = vals.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", items.join(", "))
}

// =================================================================================================
// SHARED LINEAR ALGEBRA: HOUSEHOLDER TRIDIAGONALIZATION (TRED2) + IMPLICIT-SHIFTED QL (TQL2)
// =================================================================================================

/// Computes all eigenvalues (sorted ascending) of a real symmetric `n x n` matrix via exact
/// Householder tridiagonalization (`tred2`) followed by implicit-shifted QL (`tql2`), and
/// returns `(eigenvalues, max_residual)` where `max_residual` certifies `||A V - V diag(E)||_F / (||A||_F + 1)`
/// when `certify_vectors = true` (otherwise checks trace & Frobenius norm invariants).
fn symmetric_eigenvalues(matrix: &[Vec<f64>], certify_vectors: bool) -> (Vec<f64>, f64) {
    let n = matrix.len();
    if n == 0 {
        return (Vec::new(), 0.0);
    }
    if n == 1 {
        return (vec![matrix[0][0]], 0.0);
    }

    let mut z = matrix.to_vec();
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];

    // Householder reduction to symmetric tridiagonal form (EISPACK tred2).
    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0_f64;
        let mut scale = 0.0_f64;
        if l > 0 {
            for k in 0..=l {
                scale += z[i][k].abs();
            }
            if scale == 0.0 {
                e[i] = z[i][l];
            } else {
                for k in 0..=l {
                    z[i][k] /= scale;
                    h += z[i][k] * z[i][k];
                }
                let f = z[i][l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                z[i][l] = f - g;
                let mut f_acc = 0.0_f64;
                for j in 0..=l {
                    if certify_vectors {
                        z[j][i] = z[i][j] / h;
                    }
                    let mut g_sum = 0.0_f64;
                    for k in 0..=j {
                        g_sum += z[j][k] * z[i][k];
                    }
                    for k in (j + 1)..=l {
                        g_sum += z[k][j] * z[i][k];
                    }
                    e[j] = g_sum / h;
                    f_acc += e[j] * z[i][j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = z[i][j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        z[j][k] -= f_j * e[k] + g_j * z[i][k];
                    }
                }
            }
        } else {
            e[i] = z[i][l];
        }
        d[i] = h;
    }
    if certify_vectors {
        d[0] = 0.0;
    }
    e[0] = 0.0;

    if certify_vectors {
        for i in 0..n {
            if d[i] != 0.0 {
                for j in 0..i {
                    let mut g = 0.0_f64;
                    for k in 0..i {
                        g += z[i][k] * z[k][j];
                    }
                    for k in 0..i {
                        z[k][j] -= g * z[k][i];
                    }
                }
            }
            d[i] = z[i][i];
            z[i][i] = 1.0;
            for j in 0..i {
                z[j][i] = 0.0;
                z[i][j] = 0.0;
            }
        }
    } else {
        for i in 0..n {
            d[i] = z[i][i];
        }
    }

    // Shift off-diagonal e[1..n] down to e[0..n-1] for tql2.
    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    // Implicit-shifted QL algorithm (EISPACK tql2).
    for l in 0..n {
        let mut iter = 0_usize;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * if dd > 0.0 { dd } else { 1.0 } {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter <= 100, "tql2 failed to converge at l={l}, m={m}");

            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            let signed_r = if g >= 0.0 { r } else { -r };
            g = d[m] - d[l] + e[l] / (g + signed_r);

            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;

            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let t = (d[i] - g) * s + 2.0 * c * b;
                p = s * t;
                d[i + 1] = g + p;
                g = c * t - b;

                if certify_vectors {
                    for row in z.iter_mut().take(n) {
                        let f_k = row[i + 1];
                        row[i + 1] = s * row[i] + c * f_k;
                        row[i] = c * row[i] - s * f_k;
                    }
                }
            }
            if r == 0.0 && m > l {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }

    let residual = if certify_vectors {
        let mut res_sq = 0.0_f64;
        let mut a_norm_sq = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                a_norm_sq += matrix[i][j] * matrix[i][j];
            }
        }
        for col in 0..n {
            let lam = d[col];
            for i in 0..n {
                let mut av = 0.0_f64;
                for k in 0..n {
                    av += matrix[i][k] * z[k][col];
                }
                let diff = av - lam * z[i][col];
                res_sq += diff * diff;
            }
        }
        res_sq.sqrt() / (a_norm_sq.sqrt() + 1.0)
    } else {
        // Certify exact trace and Frobenius norm conservation.
        let mut tr_mat = 0.0_f64;
        let mut frob_sq_mat = 0.0_f64;
        for i in 0..n {
            tr_mat += matrix[i][i];
            for j in 0..n {
                frob_sq_mat += matrix[i][j] * matrix[i][j];
            }
        }
        let tr_eig: f64 = d.iter().sum();
        let frob_sq_eig: f64 = d.iter().map(|&x| x * x).sum();
        let tr_err = (tr_mat - tr_eig).abs() / (tr_mat.abs() + 1.0);
        let f_err = (frob_sq_mat - frob_sq_eig).abs() / (frob_sq_mat + 1.0);
        tr_err.max(f_err)
    };

    d.sort_by(|a, b| a.total_cmp(b));
    (d, residual)
}

fn linear_regression_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        num += (x - mx) * (y - my);
        den += (x - mx) * (x - mx);
    }
    num / den
}

// =================================================================================================
// PART 1: GAUSS-CODAZZI DYNAMIC 3D HUSK EMBEDDING IN RIGID H^4, 1PN OBSERVABLES, AND SPIN-2 WAVES
// =================================================================================================

struct GaussPointEval {
    ricci_intrinsic: [[f64; 3]; 3],
    ricci_gauss: [[f64; 3]; 3],
    einstein_gauss: [[f64; 3]; 3],
    israel_matter: [[f64; 3]; 3],
    k_tr: f64,
    ricci_scalar_intrinsic: f64,
    ricci_scalar_gauss: f64,
    gauss_residual: f64,
    israel_trace_residual: f64,
    normal_unit_err: f64,
    normal_ortho_err: f64,
    metric_inv_err: f64,
}

/// Evaluates exact nonlinear 3D Gauss-Codazzi geometry at a Cartesian point given exact scalar
/// height `z`, gradient `z1[i]`, Hessian `z2[i][j]`, and third derivatives `z3[i][j][k]`
/// inside ambient `H^4` (`ds^2 = dz^2 + exp(-2 z / L) dx^2`, curvature `-1 / L^2`).
fn eval_cartesian_husk_point(
    l_bulk: f64,
    g5: f64,
    z: f64,
    z1: [f64; 3],
    z2: [[f64; 3]; 3],
    z3: [[[f64; 3]; 3]; 3],
) -> GaussPointEval {
    let omega = (-2.0 * z / l_bulk).exp();
    let inv_omega = 1.0 / omega;
    let grad_sq = z1[0] * z1[0] + z1[1] * z1[1] + z1[2] * z1[2];
    let w_sq = 1.0 + inv_omega * grad_sq;
    let w = w_sq.sqrt();

    // Induced metric h_{ij} = omega * delta_{ij} + z_i z_j and exact Sherman-Morrison inverse.
    let mut h = [[0.0_f64; 3]; 3];
    let mut h_inv = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let del = if i == j { 1.0 } else { 0.0 };
            h[i][j] = omega * del + z1[i] * z1[j];
            h_inv[i][j] = inv_omega * del - (inv_omega * inv_omega * z1[i] * z1[j]) / w_sq;
        }
    }

    let mut metric_inv_err = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                s += h[i][k] * h_inv[k][j];
            }
            let del = if i == j { 1.0 } else { 0.0 };
            metric_inv_err = metric_inv_err.max((s - del).abs());
        }
    }

    // Exact unit normal n^A = (1/W, -omega^{-1} z_i / W) in ambient g_{AB} = diag(1, omega, omega, omega).
    let n_up = [1.0 / w, -inv_omega * z1[0] / w, -inv_omega * z1[1] / w, -inv_omega * z1[2] / w];
    let n_norm_sq = n_up[0] * n_up[0]
        + omega * (n_up[1] * n_up[1] + n_up[2] * n_up[2] + n_up[3] * n_up[3]);
    let normal_unit_err = (n_norm_sq - 1.0).abs();
    let mut normal_ortho_err = 0.0_f64;
    for i in 0..3 {
        // Tangent e_i^A = (z_i, delta_i^1, delta_i^2, delta_i^3)
        let dot = n_up[0] * z1[i] + omega * n_up[i + 1];
        normal_ortho_err = normal_ortho_err.max(dot.abs());
    }

    // Exact extrinsic curvature K_{ij} = (1 / W) (z_{ij} + (omega / L) delta_{ij} + (2 / L) z_i z_j).
    let mut k_ten = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let del = if i == j { 1.0 } else { 0.0 };
            k_ten[i][j] = (z2[i][j] + (omega / l_bulk) * del + (2.0 / l_bulk) * z1[i] * z1[j]) / w;
        }
    }

    let mut k_tr = 0.0_f64;
    for a in 0..3 {
        for b in 0..3 {
            k_tr += h_inv[a][b] * k_ten[a][b];
        }
    }

    let mut k_sq = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for a in 0..3 {
                for b in 0..3 {
                    s += k_ten[i][a] * h_inv[a][b] * k_ten[b][j];
                }
            }
            k_sq[i][j] = s;
        }
    }

    // Gauss-Codazzi induced 3D Ricci, scalar, Einstein, and Israel junction stress-energy.
    let mut ricci_gauss = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            ricci_gauss[i][j] = -(2.0 / (l_bulk * l_bulk)) * h[i][j] + k_tr * k_ten[i][j] - k_sq[i][j];
        }
    }
    let mut ricci_scalar_gauss = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            ricci_scalar_gauss += h_inv[i][j] * ricci_gauss[i][j];
        }
    }
    let mut einstein_gauss = [[0.0_f64; 3]; 3];
    let mut israel = [[0.0_f64; 3]; 3];
    let mut israel_matter = [[0.0_f64; 3]; 3];
    let sigma0 = 1.0 / (4.0 * PI * g5 * l_bulk);
    for i in 0..3 {
        for j in 0..3 {
            einstein_gauss[i][j] = ricci_gauss[i][j] - 0.5 * ricci_scalar_gauss * h[i][j];
            israel[i][j] = -(1.0 / (8.0 * PI * g5)) * (k_ten[i][j] - k_tr * h[i][j]);
            israel_matter[i][j] = israel[i][j] - sigma0 * h[i][j];
        }
    }
    let mut tr_israel = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            tr_israel += h_inv[i][j] * israel[i][j];
        }
    }
    let israel_trace_residual = (tr_israel - k_tr / (4.0 * PI * g5)).abs();

    // Exact intrinsic 3D Ricci tensor directly from analytic derivatives of h_{ij} and h^{ij}.
    let mut dh = [[[0.0_f64; 3]; 3]; 3]; // dh[m][i][j] = d_m h_{ij}
    let mut d2h = [[[[0.0_f64; 3]; 3]; 3]; 3]; // d2h[n][m][i][j] = d_n d_m h_{ij}
    for m in 0..3 {
        let d_omega_m = -(2.0 / l_bulk) * omega * z1[m];
        for i in 0..3 {
            for j in 0..3 {
                let del = if i == j { 1.0 } else { 0.0 };
                dh[m][i][j] = d_omega_m * del + z2[i][m] * z1[j] + z1[i] * z2[j][m];
            }
        }
        for n in 0..3 {
            let d2_omega_nm = (4.0 / (l_bulk * l_bulk)) * omega * z1[m] * z1[n]
                - (2.0 / l_bulk) * omega * z2[m][n];
            for i in 0..3 {
                for j in 0..3 {
                    let del = if i == j { 1.0 } else { 0.0 };
                    d2h[n][m][i][j] = d2_omega_nm * del
                        + z3[i][m][n] * z1[j]
                        + z2[i][m] * z2[j][n]
                        + z2[i][n] * z2[j][m]
                        + z1[i] * z3[j][m][n];
                }
            }
        }
    }

    // d_n h^{kl} = -h^{ka} (d_n h_{ab}) h^{bl}
    let mut dh_inv = [[[0.0_f64; 3]; 3]; 3];
    for n in 0..3 {
        for k in 0..3 {
            for l in 0..3 {
                let mut s = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        s -= h_inv[k][a] * dh[n][a][b] * h_inv[b][l];
                    }
                }
                dh_inv[n][k][l] = s;
            }
        }
    }

    // Christoffel symbols Gamma[k][i][j] and derivatives dGamma[n][k][i][j]
    let mut gamma = [[[0.0_f64; 3]; 3]; 3];
    let mut dgamma = [[[[0.0_f64; 3]; 3]; 3]; 3];
    for k in 0..3 {
        for i in 0..3 {
            for j in 0..3 {
                let mut g_val = 0.0;
                for l in 0..3 {
                    g_val += 0.5 * h_inv[k][l] * (dh[i][j][l] + dh[j][i][l] - dh[l][i][j]);
                }
                gamma[k][i][j] = g_val;
                for n in 0..3 {
                    let mut dg_val = 0.0;
                    for l in 0..3 {
                        let bracket = dh[i][j][l] + dh[j][i][l] - dh[l][i][j];
                        let dbracket = d2h[n][i][j][l] + d2h[n][j][i][l] - d2h[n][l][i][j];
                        dg_val += 0.5 * (dh_inv[n][k][l] * bracket + h_inv[k][l] * dbracket);
                    }
                    dgamma[n][k][i][j] = dg_val;
                }
            }
        }
    }

    let mut ricci_intrinsic = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut r_ij = 0.0;
            for k in 0..3 {
                r_ij += dgamma[k][k][i][j] - dgamma[j][k][i][k];
                for l in 0..3 {
                    r_ij += gamma[k][k][l] * gamma[l][i][j] - gamma[k][j][l] * gamma[l][i][k];
                }
            }
            ricci_intrinsic[i][j] = r_ij;
        }
    }

    let mut ricci_scalar_intrinsic = 0.0_f64;
    let mut gauss_residual = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            ricci_scalar_intrinsic += h_inv[i][j] * ricci_intrinsic[i][j];
            gauss_residual = gauss_residual.max((ricci_intrinsic[i][j] - ricci_gauss[i][j]).abs());
        }
    }

    GaussPointEval {
        ricci_intrinsic,
        ricci_gauss,
        einstein_gauss,
        israel_matter,
        k_tr,
        ricci_scalar_intrinsic,
        ricci_scalar_gauss,
        gauss_residual,
        israel_trace_residual,
        normal_unit_err,
        normal_ortho_err,
        metric_inv_err,
    }
}

/// Evaluates a spherical Plummer bent husk `z(r) = -(G4 * M * L / 3) / sqrt(r^2 + sigma^2)` at
/// `(r, 0, 0)` using exact 3D Cartesian partial derivatives of `z(x, y, z)`.
fn eval_plummer_spherical_point(
    l_bulk: f64,
    g5: f64,
    mass_m: f64,
    sigma: f64,
    r: f64,
) -> (f64, f64, f64, GaussPointEval) {
    let g4 = g5 / l_bulk;
    let amp = -(g4 * mass_m * l_bulk) / 3.0;
    let s2 = r * r + sigma * sigma;
    let s1 = s2.sqrt();
    let s3 = s2 * s1;
    let s5 = s3 * s2;
    let s7 = s5 * s2;

    // z(x) = amp * (x^2 + y^2 + z^2 + sigma^2)^{-1/2} evaluated at (r, 0, 0).
    let z = amp / s1;
    let dz_dr = -amp * r / s3;
    let z1 = [dz_dr, 0.0, 0.0];

    let z_xx = amp * (2.0 * r * r - sigma * sigma) / s5;
    let z_yy = -amp / s3;
    let z2 = [[z_xx, 0.0, 0.0], [0.0, z_yy, 0.0], [0.0, 0.0, z_yy]];

    // Third partials at (r, 0, 0):
    // d_x(s^{-3/2}) = -3 r s^{-5/2}, d_x( (2 x^2 - sigma^2) s^{-5/2} ) = r (9 sigma^2 - 6 r^2) s^{-7/2}
    // Wait: let us check d_x [ (3 x^2 - s^2) s^{-5/2} ] = (6x - 2x) s^{-5/2} - 5 x (3 x^2 - s^2) s^{-7/2}
    //       = x [ 4 s^2 - 15 x^2 + 5 s^2 ] s^{-7/2} = x [ 9 s^2 - 15 x^2 ] s^{-7/2} = x (9 sigma^2 - 6 x^2) s^{-7/2}.
    // And d_x(z_yy) = d_x(-amp s^{-3/2}) = +3 amp r s^{-5/2} = amp * 3 r s^2 / s^7.
    let z_xxx = amp * r * (9.0 * sigma * sigma - 6.0 * r * r) / s7;
    let z_xyy = 3.0 * amp * r / s5;
    let mut z3 = [[[0.0_f64; 3]; 3]; 3];
    z3[0][0][0] = z_xxx;
    // All permutations of (0, 1, 1) and (0, 2, 2)
    z3[0][1][1] = z_xyy;
    z3[1][0][1] = z_xyy;
    z3[1][1][0] = z_xyy;
    z3[0][2][2] = z_xyy;
    z3[2][0][2] = z_xyy;
    z3[2][2][0] = z_xyy;

    let omega = (-2.0 * z / l_bulk).exp();
    let w_factor = (1.0 + dz_dr * dz_dr / omega).sqrt();
    let ev = eval_cartesian_husk_point(l_bulk, g5, z, z1, z2, z3);
    (z, dz_dr, w_factor, ev)
}

/// Evaluates totally geodesic `H^3` hemisphere `z(x) = (L/2) ln((R^2 - |x|^2)/L^2)` at `(x, 0, 0)`.
fn eval_geodesic_hemisphere_control(l_bulk: f64, g5: f64, radius: f64, x: f64) -> (f64, f64, f64) {
    let q = radius * radius - x * x;
    let z = 0.5 * l_bulk * (q / (l_bulk * l_bulk)).ln();
    let z1 = [-l_bulk * x / q, 0.0, 0.0];
    let z_xx = -l_bulk * (radius * radius + x * x) / (q * q);
    let z_yy = -l_bulk / q;
    let z2 = [[z_xx, 0.0, 0.0], [0.0, z_yy, 0.0], [0.0, 0.0, z_yy]];
    let z_xxx = -2.0 * l_bulk * x * (3.0 * radius * radius + x * x) / (q * q * q);
    let z_xyy = -2.0 * l_bulk * x / (q * q);
    let mut z3 = [[[0.0_f64; 3]; 3]; 3];
    z3[0][0][0] = z_xxx;
    z3[0][1][1] = z_xyy;
    z3[1][0][1] = z_xyy;
    z3[1][1][0] = z_xyy;
    z3[0][2][2] = z_xyy;
    z3[2][0][2] = z_xyy;
    z3[2][2][0] = z_xyy;

    let omega = (-2.0 * z / l_bulk).exp();
    let grad_sq = z1[0] * z1[0];
    let w = (1.0 + grad_sq / omega).sqrt();
    let mut max_k = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            let del = if i == j { 1.0 } else { 0.0 };
            let kij = (z2[i][j] + (omega / l_bulk) * del + (2.0 / l_bulk) * z1[i] * z1[j]) / w;
            max_k = max_k.max(kij.abs());
        }
    }
    let ev = eval_cartesian_husk_point(l_bulk, g5, z, z1, z2, z3);
    (max_k, ev.ricci_scalar_intrinsic, ev.gauss_residual)
}

/// Evaluates anisotropic 3D Gaussian bent husk `z(x) = A * exp(-0.5 * sum_i alpha_i x_i^2)`.
fn eval_anisotropic_gaussian_point(
    l_bulk: f64,
    g5: f64,
    amp: f64,
    alpha: [f64; 3],
    x: [f64; 3],
) -> GaussPointEval {
    let quad = 0.5 * (alpha[0] * x[0] * x[0] + alpha[1] * x[1] * x[1] + alpha[2] * x[2] * x[2]);
    let z = amp * (-quad).exp();
    let ax = [alpha[0] * x[0], alpha[1] * x[1], alpha[2] * x[2]];
    let z1 = [-ax[0] * z, -ax[1] * z, -ax[2] * z];
    let mut z2 = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let del = if i == j { 1.0 } else { 0.0 };
            z2[i][j] = (ax[i] * ax[j] - alpha[i] * del) * z;
        }
    }
    let mut z3 = [[[0.0_f64; 3]; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            for k in 0..3 {
                let dij = if i == j { 1.0 } else { 0.0 };
                let djk = if j == k { 1.0 } else { 0.0 };
                let dik = if i == k { 1.0 } else { 0.0 };
                z3[i][j][k] = (-ax[i] * ax[j] * ax[k]
                    + alpha[i] * ax[k] * dij
                    + alpha[j] * ax[i] * djk
                    + alpha[k] * ax[j] * dik)
                    * z;
            }
        }
    }
    eval_cartesian_husk_point(l_bulk, g5, z, z1, z2, z3)
}

#[derive(Clone, Copy)]
enum MetricModel {
    BentHuskGarrigaTanaka,
    Rigid5DBrane,
    ScalarLapsePuthoff,
}

/// Returns isotropic metric components `(A(r) = -g_00, B(r) = g_rr = g_perp)` for a compact
/// mass `gm = G4 * M` with bulk curvature scale `l_kk`.
fn isotropic_metric_ab(model: MetricModel, gm: f64, l_kk: f64, r: f64) -> (f64, f64) {
    let u = gm / r;
    let kk = (l_kk * l_kk) / (r * r);
    match model {
        MetricModel::BentHuskGarrigaTanaka => {
            // Exact Garriga-Tanaka cancellation:
            // h_00 = (8/3 - 2/3) u + (4/3) u kk = 2 u + (4/3) u (L/r)^2
            // h_ss = (4/3 + 2/3) u + (2/3) u kk = 2 u + (2/3) u (L/r)^2
            // Nonlinear 2PN isotropic Schwarzschild completion:
            // A = ((1 - u/2)/(1 + u/2))^2 - (4/3) u (L/r)^2
            // B = (1 + u/2)^4 + (2/3) u (L/r)^2
            let num = 1.0 - 0.5 * u;
            let den = 1.0 + 0.5 * u;
            let a = (num / den) * (num / den) - (4.0 / 3.0) * u * kk;
            let b = den.powi(4) + (2.0 / 3.0) * u * kk;
            (a, b)
        }
        MetricModel::Rigid5DBrane => {
            // Unbent 5D brane (no Gauss-Codazzi bending mode):
            // h_00 = (8/3) u, h_ss = (4/3) u -> effective Newtonian M_eff = (4/3) M, gamma = 1/2!
            // Normalize effective Newtonian mass so Keplerian potential matches (-g_00 = 1 - 2 u),
            // leaving spatial potential h_ss = 2 * (1/2) u = u (gamma_PPN = 1/2).
            let a = 1.0 - 2.0 * u + 2.0 * u * u;
            let b = 1.0 + 1.0 * u + 0.75 * u * u;
            (a, b)
        }
        MetricModel::ScalarLapsePuthoff => {
            // Pure scalar-lapse metric: g_00 = -(1 - 2 u + 2 u^2), g_ij = delta_ij (gamma_PPN = 0).
            let a = 1.0 - 2.0 * u + 2.0 * u * u;
            let b = 1.0;
            (a, b)
        }
    }
}

/// Computes exact null geodesic light deflection `Delta theta` for isotropic metric
/// `ds^2 = -A(r) dt^2 + B(r) (dr^2 + r^2 dphi^2)` at impact parameter `b` using desingularized
/// Simpson quadrature after `u = u_max sin(psi)` substitution.
fn integrate_null_light_deflection(model: MetricModel, gm: f64, l_kk: f64, b: f64) -> f64 {
    // Solve turning point G(u_max) = B(1/u_max)/(A(1/u_max) b^2) - u_max^2 = 0 via Newton/bisection.
    let mut lo = 0.5 / b;
    let mut hi = 1.5 / b;
    let eval_f = |u: f64| -> f64 {
        let r = 1.0 / u;
        let (a, bb) = isotropic_metric_ab(model, gm, l_kk, r);
        bb / (a * b * b) - u * u
    };
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if eval_f(mid) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let u_max = 0.5 * (lo + hi);

    // Exact endpoint limit at psi = pi/2: G(u) - G(u_max) ~ G'(u_max) (u - u_max),
    // u_max^2 - u^2 = (u_max - u)(u_max + u), so ratio -> -G'(u_max) / (2 u_max).
    let g_of_u = |u: f64| -> f64 {
        if u <= 0.0 {
            return 1.0 / (b * b);
        }
        let r = 1.0 / u;
        let (a, bb) = isotropic_metric_ab(model, gm, l_kk, r);
        bb / (a * b * b)
    };
    let du_fd = 1e-7 * u_max;
    let g_prime_max = (g_of_u(u_max + du_fd) - g_of_u(u_max - du_fd)) / (2.0 * du_fd);
    let g_at_max = g_of_u(u_max);

    let n_steps = 400_usize;
    let h_psi = (0.5 * PI) / (n_steps as f64);
    let mut integral = 0.0_f64;
    for k in 0..=n_steps {
        let psi = (k as f64) * h_psi;
        let denom_sq = if k == n_steps {
            1.0 - g_prime_max / (2.0 * u_max)
        } else {
            let s = psi.sin();
            let u = u_max * s;
            let c = psi.cos();
            let diff_sq = u_max * u_max * c * c;
            1.0 + (g_of_u(u) - g_at_max) / diff_sq
        };
        let integrand = 1.0 / denom_sq.sqrt();
        let weight = if k == 0 || k == n_steps {
            1.0
        } else if k % 2 == 1 {
            4.0
        } else {
            2.0
        };
        integral += weight * integrand;
    }
    let phi_total = 2.0 * integral * (h_psi / 3.0);
    phi_total - PI
}

/// Computes exact 1PN Shapiro optical path delay `int_{-X}^{X} (sqrt(B(r)/A(r)) - 1) ds` via
/// Simpson quadrature along `r(s) = sqrt(b^2 + s^2)`.
fn integrate_shapiro_delay(model: MetricModel, gm: f64, l_kk: f64, b: f64, x_end: f64) -> f64 {
    let n_steps = 400_usize;
    let ds = x_end / (n_steps as f64);
    let mut sum = 0.0_f64;
    for k in 0..=n_steps {
        let s = (k as f64) * ds;
        let r = b.hypot(s);
        let (a, bb) = isotropic_metric_ab(model, gm, l_kk, r);
        let n_idx = (bb / a).sqrt() - 1.0;
        let w = if k == 0 || k == n_steps {
            1.0
        } else if k % 2 == 1 {
            4.0
        } else {
            2.0
        };
        sum += w * n_idx;
    }
    2.0 * sum * (ds / 3.0)
}

/// Solves the exact radial `l = 1` gravitomagnetic vector Poisson BVP
/// `a''(r) + (2/r) a'(r) - (2/r^2) a(r) = 16 pi G4 j_phi(r)` on `[0, r_max]` with `a(0) = 0`
/// and exact exterior Robin condition `a'(r_max) + (2 / r_max) a(r_max) = 0`.
struct LenseThirringResult {
    max_g0phi_rel_err: f64,
    equatorial_log_slope: f64,
    polar_to_equatorial_ratio: f64,
    static_j0_max_omega: f64,
    sample_rows: Vec<(f64, f64, f64, f64, f64, f64)>,
}

fn solve_lense_thirring_bvp(n_radial: usize, g4: f64, spin_j: f64, r_source: f64, r_max: f64) -> LenseThirringResult {
    let dr = r_max / (n_radial as f64);
    // Unknowns a_1, ..., a_{n_radial} at r_k = k * dr (a_0 = 0).
    let m = n_radial;
    let mut lower = vec![0.0_f64; m];
    let mut diag = vec![0.0_f64; m];
    let mut upper = vec![0.0_f64; m];
    let mut rhs = vec![0.0_f64; m];

    let coeff = 945.0 * spin_j / (64.0 * PI * r_source.powi(5));

    for idx in 0..m {
        let k = idx + 1;
        let r = (k as f64) * dr;
        let j_phi = if r < r_source {
            let u = r / r_source;
            coeff * r * (1.0 - u * u) * (1.0 - u * u)
        } else {
            0.0
        };
        let f_k = 16.0 * PI * g4 * j_phi;

        if idx < m - 1 {
            // Centered second-order discretization of (1/r^3) d/dr [ r^4 d/dr (a/r) ] = f(r)
            // Expand: a'' + (2/r) a' - (2/r^2) a = f_k
            let inv_dr2 = 1.0 / (dr * dr);
            let c_low = inv_dr2 - 1.0 / (r * dr);
            let c_diag = -2.0 * inv_dr2 - 2.0 / (r * r);
            let c_up = inv_dr2 + 1.0 / (r * dr);
            lower[idx] = if idx > 0 { c_low } else { 0.0 };
            diag[idx] = c_diag;
            upper[idx] = c_up;
            rhs[idx] = f_k;
        } else {
            // Exact exterior Robin BC: a'(r_max) + (2 / r_max) a(r_max) = 0
            // Using ghost point a_{m+1} = a_{m-1} - (4 dr / r_max) a_m in interior stencil:
            let inv_dr2 = 1.0 / (dr * dr);
            let c_low = inv_dr2 - 1.0 / (r * dr);
            let c_diag = -2.0 * inv_dr2 - 2.0 / (r * r);
            let c_up = inv_dr2 + 1.0 / (r * dr);
            lower[idx] = c_low + c_up;
            diag[idx] = c_diag - c_up * (4.0 * dr / r);
            upper[idx] = 0.0;
            rhs[idx] = f_k;
        }
    }

    // Thomas tridiagonal elimination.
    for i in 1..m {
        let factor = lower[i] / diag[i - 1];
        diag[i] -= factor * upper[i - 1];
        rhs[i] -= factor * rhs[i - 1];
    }
    let mut a_sol = vec![0.0_f64; m + 1];
    a_sol[m] = rhs[m - 1] / diag[m - 1];
    for i in (0..(m - 1)).rev() {
        a_sol[i + 1] = (rhs[i] - upper[i] * a_sol[i + 2]) / diag[i];
    }

    // Extract exterior observables for r in [2.5, 14.0].
    let mut max_g0phi_rel_err = 0.0_f64;
    let mut log_r = Vec::new();
    let mut log_omega_eq = Vec::new();
    let mut ratio_sum = 0.0_f64;
    let mut ratio_count = 0_usize;

    for k in 2..(m - 1) {
        let r = (k as f64) * dr;
        if (2.5..=14.0).contains(&r) {
            let g0phi_num = r * a_sol[k]; // at theta = pi/2
            let g0phi_exact = -2.0 * g4 * spin_j / r;
            if spin_j.abs() > 0.0 {
                let rel = (g0phi_num - g0phi_exact).abs() / g0phi_exact.abs();
                max_g0phi_rel_err = max_g0phi_rel_err.max(rel);
            }
            // Equatorial Omega_LT = (1 / (2 r)) d/dr (r a(r)) -> +G4 J / r^3 (oriented along -J, wait:
            // r a = -2 G J / r => d(r a)/dr = +2 G J / r^2 => (1/(2r)) d(r a)/dr = +G J / r^3;
            // Polar Omega_LT = -a(r)/r -> +2 G J / r^3, opposite sign to equatorial vector component!)
            let d_ra_dr = ((r + dr) * a_sol[k + 1] - (r - dr) * a_sol[k - 1]) / (2.0 * dr);
            let omega_eq_z = -d_ra_dr / (2.0 * r); // z-component at equator: -G J / r^3
            let omega_pole_z = -a_sol[k] / r; // z-component at pole: +2 G J / r^3
            if spin_j.abs() > 0.0 {
                log_r.push(r.ln());
                log_omega_eq.push(omega_eq_z.abs().ln());
                ratio_sum += omega_pole_z / omega_eq_z;
                ratio_count += 1;
            }
        }
    }

    let equatorial_log_slope = if log_r.len() >= 2 {
        linear_regression_slope(&log_r, &log_omega_eq)
    } else {
        0.0
    };
    let polar_to_equatorial_ratio = if ratio_count > 0 {
        ratio_sum / (ratio_count as f64)
    } else {
        0.0
    };

    let sample_radii = [2.0_f64, 4.0, 6.0, 10.0, 14.0];
    let mut sample_rows = Vec::new();
    for &rt in &sample_radii {
        let k = ((rt / dr).round() as usize).clamp(2, m - 2);
        let r = (k as f64) * dr;
        let g0phi_num = r * a_sol[k];
        let g0phi_exact = -2.0 * g4 * spin_j / r;
        let d_ra_dr = ((r + dr) * a_sol[k + 1] - (r - dr) * a_sol[k - 1]) / (2.0 * dr);
        let omega_eq_num = d_ra_dr / (2.0 * r);
        let omega_eq_exact = g4 * spin_j / (r * r * r);
        let omega_pole_num = -a_sol[k] / r;
        sample_rows.push((r, g0phi_num, g0phi_exact, omega_eq_num, omega_eq_exact, omega_pole_num));
    }

    // Static J = 0 control check.
    let static_j0_max_omega = if spin_j != 0.0 {
        let mut max_w = 0.0_f64;
        // With J = 0, rhs = 0 identically => a_sol = 0 identically; compute explicitly via BVP.
        let zero_res = solve_lense_thirring_bvp(n_radial, g4, 0.0, r_source, r_max);
        for row in &zero_res.sample_rows {
            max_w = max_w.max(row.3.abs()).max(row.5.abs());
        }
        max_w
    } else {
        0.0
    };

    LenseThirringResult {
        max_g0phi_rel_err,
        equatorial_log_slope,
        polar_to_equatorial_ratio,
        static_j0_max_omega,
        sample_rows,
    }
}

/// Evaluates 3D `D_4`-projected 19-point isotropic stencil vs cubic `Z^3` dispersion anisotropy
/// at wavenumber `k_mag = 0.25`.
fn d4_vs_cubic_isotropy_ratio(k_mag: f64) -> f64 {
    let dirs = [
        [1.0, 0.0, 0.0],
        [1.0 / SQRT_2, 1.0 / SQRT_2, 0.0],
        [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt()],
    ];
    let mut lam_d4 = [0.0_f64; 3];
    let mut lam_cub = [0.0_f64; 3];
    for (idx, d) in dirs.iter().enumerate() {
        let k = [k_mag * d[0], k_mag * d[1], k_mag * d[2]];
        let c = [k[0].cos(), k[1].cos(), k[2].cos()];
        let axial = (1.0 - c[0]) + (1.0 - c[1]) + (1.0 - c[2]);
        let diag = (1.0 - c[0] * c[1]) + (1.0 - c[0] * c[2]) + (1.0 - c[1] * c[2]);
        lam_d4[idx] = (2.0 / 3.0) * (axial + diag);
        lam_cub[idx] = 2.0 * axial;
    }
    let spread_d4 = (lam_d4[2] - lam_d4[0]).abs();
    let spread_cub = (lam_cub[2] - lam_cub[0]).abs();
    spread_d4 / spread_cub
}

struct Spin2RippleResult {
    max_transversality_err: f64,
    max_tracelessness_err: f64,
    polarization_orthonormality_err: f64,
    helicity_spin2_rotation_err: f64,
    measured_speed_h_plus: f64,
    measured_speed_h_cross: f64,
    symplectic_energy_drift: f64,
    d4_vs_cubic_dispersion_anisotropy_ratio: f64,
}

fn run_spin2_tt_husk_ripples(n_grid: usize, n_steps: usize) -> Spin2RippleResult {
    // Verify TT polarization tensors along axial (0, 0, 1) and oblique (1, 1, 1)/sqrt(3).
    let wave_dirs = [
        [0.0, 0.0, 1.0],
        [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt()],
    ];

    let mut max_trans = 0.0_f64;
    let mut max_trace = 0.0_f64;
    let mut max_ortho = 0.0_f64;
    let mut max_hel = 0.0_f64;

    for &k_hat in &wave_dirs {
        // Construct orthonormal transverse triad (u, v, k_hat).
        let ref_v = if k_hat[0].abs() < 0.9 {
            [1.0, 0.0, 0.0]
        } else {
            [0.0, 1.0, 0.0]
        };
        let dot_rk = ref_v[0] * k_hat[0] + ref_v[1] * k_hat[1] + ref_v[2] * k_hat[2];
        let u_raw = [
            ref_v[0] - dot_rk * k_hat[0],
            ref_v[1] - dot_rk * k_hat[1],
            ref_v[2] - dot_rk * k_hat[2],
        ];
        let u_norm = (u_raw[0] * u_raw[0] + u_raw[1] * u_raw[1] + u_raw[2] * u_raw[2]).sqrt();
        let u = [u_raw[0] / u_norm, u_raw[1] / u_norm, u_raw[2] / u_norm];
        let v = [
            k_hat[1] * u[2] - k_hat[2] * u[1],
            k_hat[2] * u[0] - k_hat[0] * u[2],
            k_hat[0] * u[1] - k_hat[1] * u[0],
        ];

        let mut e_plus = [[0.0_f64; 3]; 3];
        let mut e_cross = [[0.0_f64; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                e_plus[i][j] = u[i] * u[j] - v[i] * v[j];
                e_cross[i][j] = u[i] * v[j] + v[i] * u[j];
            }
        }

        // Transversality k^i e_{ij} = 0 and tracelessness Tr(e) = 0.
        for j in 0..3 {
            let mut kp = 0.0;
            let mut kc = 0.0;
            for i in 0..3 {
                kp += k_hat[i] * e_plus[i][j];
                kc += k_hat[i] * e_cross[i][j];
            }
            max_trans = max_trans.max(kp.abs()).max(kc.abs());
        }
        let tr_p = e_plus[0][0] + e_plus[1][1] + e_plus[2][2];
        let tr_c = e_cross[0][0] + e_cross[1][1] + e_cross[2][2];
        max_trace = max_trace.max(tr_p.abs()).max(tr_c.abs());

        // Orthonormality Tr(e^+ e^+) = 2, Tr(e^x e^x) = 2, Tr(e^+ e^x) = 0.
        let mut pp = 0.0;
        let mut cc = 0.0;
        let mut pc = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                pp += e_plus[i][j] * e_plus[i][j];
                cc += e_cross[i][j] * e_cross[i][j];
                pc += e_plus[i][j] * e_cross[i][j];
            }
        }
        max_ortho = max_ortho.max((pp - 2.0).abs()).max((cc - 2.0).abs()).max(pc.abs());

        // Spin-2 helicity check: rotate (u, v) by phi = pi/5 around k_hat.
        let phi = PI / 5.0;
        let cp = phi.cos();
        let sp = phi.sin();
        let u_rot = [cp * u[0] + sp * v[0], cp * u[1] + sp * v[1], cp * u[2] + sp * v[2]];
        let v_rot = [-sp * u[0] + cp * v[0], -sp * u[1] + cp * v[1], -sp * u[2] + cp * v[2]];
        let c2 = (2.0 * phi).cos();
        let s2 = (2.0 * phi).sin();
        for i in 0..3 {
            for j in 0..3 {
                let ep_rot = u_rot[i] * u_rot[j] - v_rot[i] * v_rot[j];
                let ec_rot = u_rot[i] * v_rot[j] + v_rot[i] * u_rot[j];
                let ep_exp = c2 * e_plus[i][j] + s2 * e_cross[i][j];
                let ec_exp = -s2 * e_plus[i][j] + c2 * e_cross[i][j];
                max_hel = max_hel.max((ep_rot - ep_exp).abs()).max((ec_rot - ec_exp).abs());
            }
        }
    }

    // Reversible symplectic leapfrog wave propagation for independent h_+ and h_x packets
    // using fourth-order spatial Laplacian with smooth IR zero-DC quadrupole bursts (k*dx ~ 0.26).
    let dx = 1.0_f64;
    let dt = 0.2_f64;
    let center = (n_grid / 2) as f64;
    let burst_steps = 120_usize;
    let t_burst = (burst_steps as f64) * dt;

    // Exact zero-DC-mean quadrupole source waveforms: derivatives of C^2 compactly supported envelopes.
    let quad_sources = |t: f64| -> (f64, f64) {
        if t <= 0.0 || t >= t_burst {
            return (0.0, 0.0);
        }
        let u = PI * t / t_burst;
        let du = PI / t_burst;
        let s = u.sin();
        let c = u.cos();
        // d/dt [ sin^3(u) cos(u) ] = du * sin^2(u) * (3 cos^2(u) - sin^2(u))
        let sp = du * s * s * (3.0 * c * c - s * s);
        // d/dt [ sin^4(u) ] = 4 du * sin^3(u) * cos(u)
        let sx = 4.0 * du * s * s * s * c;
        (sp, sx)
    };

    let mut hp = vec![0.0_f64; n_grid];
    let mut vp = vec![0.0_f64; n_grid];
    let mut hx = vec![0.0_f64; n_grid];
    let mut vx = vec![0.0_f64; n_grid];

    let lap4 = |arr: &[f64], i: usize| -> f64 {
        let im2 = (i + n_grid - 2) % n_grid;
        let im1 = (i + n_grid - 1) % n_grid;
        let ip1 = (i + 1) % n_grid;
        let ip2 = (i + 2) % n_grid;
        (-arr[im2] + 16.0 * arr[im1] - 30.0 * arr[i] + 16.0 * arr[ip1] - arr[ip2]) / (12.0 * dx * dx)
    };

    let source_env = |i: usize| -> f64 {
        let d = (i as f64) - center;
        (-0.5 * (d / 3.0).powi(2)).exp()
    };

    let energy_of = |h: &[f64], v: &[f64]| -> f64 {
        let mut e = 0.0;
        for i in 0..n_grid {
            let ip1 = (i + 1) % n_grid;
            let im1 = (i + n_grid - 1) % n_grid;
            let ip2 = (i + 2) % n_grid;
            let im2 = (i + n_grid - 2) % n_grid;
            let grad_sq = -h[i]
                * (-h[im2] + 16.0 * h[im1] - 30.0 * h[i] + 16.0 * h[ip1] - h[ip2])
                / (12.0 * dx * dx);
            e += 0.5 * (v[i] * v[i] + grad_sq) * dx;
        }
        e
    };

    let right_centroid = |h: &[f64], v: &[f64]| -> f64 {
        let mut num = 0.0;
        let mut den = 0.0;
        let start = n_grid / 2 + 2;
        for i in start..(n_grid - 4) {
            let ip1 = (i + 1) % n_grid;
            let im1 = (i + n_grid - 1) % n_grid;
            let dh = (h[ip1] - h[im1]) / (2.0 * dx);
            let dens = 0.5 * (v[i] * v[i] + dh * dh);
            num += ((i as f64) - center) * dx * dens;
            den += dens;
        }
        if den > 0.0 { num / den } else { 0.0 }
    };

    let mut x_p_early = 0.0_f64;
    let mut x_x_early = 0.0_f64;
    let mut t_early = 0.0_f64;
    let mut e_free_init = 0.0_f64;
    let mut max_e_drift = 0.0_f64;

    let sample_step_early = burst_steps + 80;

    for step in 0..n_steps {
        let t_now = (step as f64) * dt;
        let (sp_t, sx_t) = quad_sources(t_now);

        // Velocity Verlet step: half kick, drift, half kick.
        for i in 0..n_grid {
            let env = source_env(i);
            let ap0 = lap4(&hp, i) + sp_t * env;
            let ax0 = lap4(&hx, i) + sx_t * env;
            vp[i] += 0.5 * dt * ap0;
            vx[i] += 0.5 * dt * ax0;
        }
        for i in 0..n_grid {
            hp[i] += dt * vp[i];
            hx[i] += dt * vx[i];
        }

        let t_next = ((step + 1) as f64) * dt;
        let (sp_next, sx_next) = quad_sources(t_next);

        for i in 0..n_grid {
            let env = source_env(i);
            let ap1 = lap4(&hp, i) + sp_next * env;
            let ax1 = lap4(&hx, i) + sx_next * env;
            vp[i] += 0.5 * dt * ap1;
            vx[i] += 0.5 * dt * ax1;
        }

        if step == burst_steps + 2 {
            e_free_init = energy_of(&hp, &vp) + energy_of(&hx, &vx);
        } else if step > burst_steps + 2 && e_free_init > 0.0 {
            let e_now = energy_of(&hp, &vp) + energy_of(&hx, &vx);
            max_e_drift = max_e_drift.max((e_now - e_free_init).abs() / e_free_init);
        }

        if step == sample_step_early {
            x_p_early = right_centroid(&hp, &vp);
            x_x_early = right_centroid(&hx, &vx);
            t_early = t_next;
        }
    }

    let t_final = (n_steps as f64) * dt;
    let x_p_final = right_centroid(&hp, &vp);
    let x_x_final = right_centroid(&hx, &vx);
    let measured_speed_h_plus = (x_p_final - x_p_early) / (t_final - t_early);
    let measured_speed_h_cross = (x_x_final - x_x_early) / (t_final - t_early);

    Spin2RippleResult {
        max_transversality_err: max_trans,
        max_tracelessness_err: max_trace,
        polarization_orthonormality_err: max_ortho,
        helicity_spin2_rotation_err: max_hel,
        measured_speed_h_plus,
        measured_speed_h_cross,
        symplectic_energy_drift: max_e_drift,
        d4_vs_cubic_dispersion_anisotropy_ratio: d4_vs_cubic_isotropy_ratio(0.25),
    }
}

// =================================================================================================
// PART 2: POSITIVE COSMOLOGICAL CONSTANT VIA BUSEMANN-DRIFT DE SITTER EMBEDDING
// =================================================================================================

struct DriftRow {
    v_d: f64,
    gamma_d: f64,
    hubble_h: f64,
    ricci_scalar_4d: f64,
    lambda_eff: f64,
    horizon_radius: f64,
    deceleration_q: f64,
    max_einstein_desitter_residual: f64,
    is_expanding: bool,
    is_static_minkowski: bool,
    is_contracting: bool,
}

fn eval_desitter_drift_row(v_d: f64, l_bulk: f64) -> DriftRow {
    let gamma_d = 1.0 / (1.0 - v_d * v_d).sqrt();
    let hubble_h = gamma_d * v_d / l_bulk;
    let lambda_eff = 3.0 * hubble_h * hubble_h;

    // Direct 4D FRW Christoffel -> Ricci -> Einstein verification at tau = 0.7:
    // ds^2 = -dtau^2 + a(tau)^2 (dx^2 + dy^2 + dz^2), a(tau) = exp(H tau).
    let tau = 0.7_f64;
    let a = (hubble_h * tau).exp();
    let a1 = hubble_h * a;
    let a2 = hubble_h * hubble_h * a;
    let g_00 = -1.0_f64;
    let g_11 = a * a;
    let r_00 = -3.0 * a2 / a;
    let r_11 = a * a2 + 2.0 * a1 * a1;
    let ricci_scalar_4d = (-r_00) + 3.0 * (r_11 / g_11);
    let ein_00 = r_00 - 0.5 * ricci_scalar_4d * g_00;
    let ein_11 = r_11 - 0.5 * ricci_scalar_4d * g_11;
    let res_00 = (ein_00 + lambda_eff * g_00).abs();
    let res_11 = (ein_11 + lambda_eff * g_11).abs();
    let max_einstein_desitter_residual = res_00.max(res_11);

    let deceleration_q = if hubble_h.abs() > 0.0 {
        -(a * a2) / (a1 * a1)
    } else {
        0.0
    };
    let horizon_radius = if hubble_h > 0.0 { 1.0 / hubble_h } else { 0.0 };

    DriftRow {
        v_d,
        gamma_d,
        hubble_h,
        ricci_scalar_4d,
        lambda_eff,
        horizon_radius,
        deceleration_q,
        max_einstein_desitter_residual,
        is_expanding: v_d > 0.0,
        is_static_minkowski: v_d == 0.0,
        is_contracting: v_d < 0.0,
    }
}

struct DiscreteWarpRow {
    v_eff: f64,
    h_disc: f64,
    step_ratio: f64,
    centered_q_dt1: f64,
    centered_q_dt01: f64,
    log_diff_q: f64,
    horizon_shells: f64,
}

fn eval_discrete_warp_row(v_eff: f64) -> DiscreteWarpRow {
    let kw = k_warp();
    let h_disc = v_eff * kw;
    let step_ratio = h_disc.exp();
    let q_for_dt = |dt: f64| -> f64 {
        let a0 = (h_disc * 5.0).exp();
        let ap = (h_disc * (5.0 + dt)).exp();
        let am = (h_disc * (5.0 - dt)).exp();
        let a1 = (ap - am) / (2.0 * dt);
        let a2 = (ap - 2.0 * a0 + am) / (dt * dt);
        -(a0 * a2) / (a1 * a1)
    };
    let centered_q_dt1 = q_for_dt(1.0);
    let centered_q_dt01 = q_for_dt(0.1);
    let h_n = ((h_disc * 6.0).exp() / (h_disc * 5.0).exp()).ln();
    let h_n1 = ((h_disc * 7.0).exp() / (h_disc * 6.0).exp()).ln();
    let log_diff_q = -1.0 - (h_n1 - h_n) / (h_n * h_n);
    DiscreteWarpRow {
        v_eff,
        h_disc,
        step_ratio,
        centered_q_dt1,
        centered_q_dt01,
        log_diff_q,
        horizon_shells: 1.0 / h_disc,
    }
}

// =================================================================================================
// PART 3: DISCRETE HEAT-KERNEL SPECTRAL DIMENSION d_s(sigma) & PHASE-COLLAPSE EXCLUSION
// =================================================================================================

fn spectral_dim_from_eigs(eigs: &[f64], mults: &[f64], sigma: f64) -> f64 {
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for (&lam, &m) in eigs.iter().zip(mults.iter()) {
        let w = m * (-sigma * lam).exp();
        den += w;
        num += lam * w;
    }
    2.0 * sigma * num / den
}

fn cycle_eigs(l: usize) -> Vec<f64> {
    (0..l)
        .map(|m| 2.0 * (1.0 - (2.0 * PI * (m as f64) / (l as f64)).cos()))
        .collect()
}

fn t3_full_eigs(l: usize) -> Vec<f64> {
    let e1 = cycle_eigs(l);
    let mut out = Vec::with_capacity(l * l * l);
    for &a in &e1 {
        for &b in &e1 {
            for &c in &e1 {
                out.push(a + b + c);
            }
        }
    }
    out
}

/// Exact `W(F_4)`-invariant `D_4 / (L D_4)` Brillouin zone Laplacian eigenvalues
/// normalized by `1/6` so `lambda(k) = ||k||^2 + O(k^4)` identically.
fn d4_torus_eigs(l: usize) -> Vec<f64> {
    let mut out = Vec::with_capacity(l * l * l * l);
    let scale = 2.0 * PI / (l as f64);
    for m0 in 0..l {
        for m1 in 0..l {
            for m2 in 0..l {
                for m3 in 0..l {
                    let f0 = m0 as f64;
                    let f1 = m1 as f64;
                    let f2 = m2 as f64;
                    let f3 = m3 as f64;
                    let k0 = scale * (0.5 * f0 + 0.5 * f1);
                    let k1 = scale * (0.5 * f0 - 0.5 * f1);
                    let k2 = scale * (0.5 * f0 - 0.5 * f1 - f2);
                    let k3 = scale * (0.5 * f0 - 0.5 * f1 - f2 - f3);
                    let c = [k0.cos(), k1.cos(), k2.cos(), k3.cos()];
                    let mut lam = 0.0;
                    for i in 0..4 {
                        for j in (i + 1)..4 {
                            lam += 1.0 - c[i] * c[j];
                        }
                    }
                    out.push((2.0 / 3.0) * lam);
                }
            }
        }
    }
    out
}

/// Builds the exact symmetric normalized Gauss-Codazzi bent-husk Laplace-Beltrami operator on
/// `T^3_L` (`L` even) and extracts ALL `L^3` exact eigenvalues via the exact `P_x, P_y, P_z`
/// parity + `S_3` permutation block decomposition (4 blocks of max size `(L/2 + 1)^3`).
struct BentHuskLaplacian {
    l: usize,
    mu: Vec<f64>,
    // Edge conductances in +x, +y, +z directions from each site idx = (x * L + y) * L + z
    cx: Vec<f64>,
    cy: Vec<f64>,
    cz: Vec<f64>,
}

fn build_bent_husk_laplacian(l: usize, amp: f64, width: f64, l_bulk: f64) -> BentHuskLaplacian {
    let n = l * l * l;
    let idx = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };
    let coord = |i: usize| -> f64 { (l as f64 / PI) * (PI * (i as f64) / (l as f64)).sin() };

    let mut z_field = vec![0.0_f64; n];
    for x in 0..l {
        let dx = coord(x);
        for y in 0..l {
            let dy = coord(y);
            for z in 0..l {
                let dz = coord(z);
                let r2 = dx * dx + dy * dy + dz * dz;
                z_field[idx(x, y, z)] = amp * (-0.5 * r2 / (width * width)).exp();
            }
        }
    }

    let mut mu = vec![0.0_f64; n];
    let mut hx = vec![0.0_f64; n];
    let mut hy = vec![0.0_f64; n];
    let mut hz = vec![0.0_f64; n];

    for x in 0..l {
        let xp = (x + 1) % l;
        let xm = (x + l - 1) % l;
        for y in 0..l {
            let yp = (y + 1) % l;
            let ym = (y + l - 1) % l;
            for z in 0..l {
                let zp = (z + 1) % l;
                let zm = (z + l - 1) % l;
                let id = idx(x, y, z);
                let gx = 0.5 * (z_field[idx(xp, y, z)] - z_field[idx(xm, y, z)]);
                let gy = 0.5 * (z_field[idx(x, yp, z)] - z_field[idx(x, ym, z)]);
                let gz = 0.5 * (z_field[idx(x, y, zp)] - z_field[idx(x, y, zm)]);
                let omega = (-2.0 * z_field[id] / l_bulk).exp();
                let inv_o = 1.0 / omega;
                let w_sq = 1.0 + inv_o * (gx * gx + gy * gy + gz * gz);
                let w = w_sq.sqrt();
                mu[id] = omega.powf(1.5) * w;
                hx[id] = inv_o * (1.0 - inv_o * gx * gx / w_sq);
                hy[id] = inv_o * (1.0 - inv_o * gy * gy / w_sq);
                hz[id] = inv_o * (1.0 - inv_o * gz * gz / w_sq);
            }
        }
    }

    let mut cx = vec![0.0_f64; n];
    let mut cy = vec![0.0_f64; n];
    let mut cz = vec![0.0_f64; n];
    for x in 0..l {
        let xp = (x + 1) % l;
        for y in 0..l {
            let yp = (y + 1) % l;
            for z in 0..l {
                let zp = (z + 1) % l;
                let u = idx(x, y, z);
                let vx = idx(xp, y, z);
                let vy = idx(x, yp, z);
                let vz = idx(x, y, zp);
                cx[u] = 0.5 * (mu[u] * hx[u] + mu[vx] * hx[vx]);
                cy[u] = 0.5 * (mu[u] * hy[u] + mu[vy] * hy[vy]);
                cz[u] = 0.5 * (mu[u] * hz[u] + mu[vz] * hz[vz]);
            }
        }
    }

    BentHuskLaplacian { l, mu, cx, cy, cz }
}

/// Applies the sparse symmetric normalized Laplace-Beltrami operator `tilde_Delta` to a vector.
fn apply_bent_laplacian(op: &BentHuskLaplacian, v: &[f64]) -> Vec<f64> {
    let l = op.l;
    let n = l * l * l;
    let idx = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };
    let mut out = vec![0.0_f64; n];
    for x in 0..l {
        let xp = (x + 1) % l;
        for y in 0..l {
            let yp = (y + 1) % l;
            for z in 0..l {
                let zp = (z + 1) % l;
                let u = idx(x, y, z);
                let sqrt_mu_u = op.mu[u].sqrt();
                for &(nb, c) in &[
                    (idx(xp, y, z), op.cx[u]),
                    (idx(x, yp, z), op.cy[u]),
                    (idx(x, y, zp), op.cz[u]),
                ] {
                    let sqrt_mu_nb = op.mu[nb].sqrt();
                    let off = c / (sqrt_mu_u * sqrt_mu_nb);
                    out[u] += (c / op.mu[u]) * v[u] - off * v[nb];
                    out[nb] += (c / op.mu[nb]) * v[nb] - off * v[u];
                }
            }
        }
    }
    out
}

/// 1D orthonormal parity basis vectors (each represented as sparse `(index, weight)` pairs).
fn parity_basis_1d(l: usize, even: bool) -> Vec<Vec<(usize, f64)>> {
    let half = l / 2;
    let inv_s2 = 1.0 / SQRT_2;
    let mut basis = Vec::new();
    if even {
        basis.push(vec![(0, 1.0)]);
        for m in 1..half {
            basis.push(vec![(m, inv_s2), (l - m, inv_s2)]);
        }
        basis.push(vec![(half, 1.0)]);
    } else {
        for m in 1..half {
            basis.push(vec![(m, inv_s2), (l - m, -inv_s2)]);
        }
    }
    basis
}

/// Assembles the exact reduced symmetric block `B = Q^T tilde_Delta Q` for a given 3D parity
/// sector `(px, py, pz)` using only the sparse 8-term basis states.
fn build_parity_block(op: &BentHuskLaplacian, px: bool, py: bool, pz: bool) -> Vec<Vec<f64>> {
    let l = op.l;
    let bx = parity_basis_1d(l, px);
    let by = parity_basis_1d(l, py);
    let bz = parity_basis_1d(l, pz);
    let nx = bx.len();
    let ny = by.len();
    let nz = bz.len();
    let dim = nx * ny * nz;
    let idx3 = |x: usize, y: usize, z: usize| -> usize { (x * l + y) * l + z };

    // Map each 3D site to the unique `(mode_index, weight)` contributing to it inside this sector!
    // Because 1D parity orbits partition `0..L` disjointly, every site belongs to AT MOST ONE mode!
    let mut site_mode = vec![usize::MAX; l * l * l];
    let mut site_weight = vec![0.0_f64; l * l * l];
    for ix in 0..nx {
        for iy in 0..ny {
            for iz in 0..nz {
                let mode = (ix * ny + iy) * nz + iz;
                for &(x, wx) in &bx[ix] {
                    for &(y, wy) in &by[iy] {
                        for &(z, wz) in &bz[iz] {
                            let s = idx3(x, y, z);
                            site_mode[s] = mode;
                            site_weight[s] = wx * wy * wz;
                        }
                    }
                }
            }
        }
    }

    let mut mat = vec![vec![0.0_f64; dim]; dim];
    for x in 0..l {
        let xp = (x + 1) % l;
        for y in 0..l {
            let yp = (y + 1) % l;
            for z in 0..l {
                let zp = (z + 1) % l;
                let u = idx3(x, y, z);
                let mu_u = op.mu[u];
                let s_mu_u = mu_u.sqrt();
                let m_u = site_mode[u];
                let w_u = site_weight[u];
                for &(nb, c) in &[
                    (idx3(xp, y, z), op.cx[u]),
                    (idx3(x, yp, z), op.cy[u]),
                    (idx3(x, y, zp), op.cz[u]),
                ] {
                    let mu_v = op.mu[nb];
                    let s_mu_v = mu_v.sqrt();
                    let m_v = site_mode[nb];
                    let w_v = site_weight[nb];
                    let off = c / (s_mu_u * s_mu_v);
                    if m_u != usize::MAX {
                        mat[m_u][m_u] += (c / mu_u) * w_u * w_u;
                    }
                    if m_v != usize::MAX {
                        mat[m_v][m_v] += (c / mu_v) * w_v * w_v;
                    }
                    if m_u != usize::MAX && m_v != usize::MAX {
                        let contrib = -off * w_u * w_v;
                        mat[m_u][m_v] += contrib;
                        mat[m_v][m_u] += contrib;
                    }
                }
            }
        }
    }
    mat
}

/// Computes all `L^3` exact eigenvalues of the bent 3D Gauss-Codazzi husk Laplacian using the
/// 4 unique `P_x, P_y, P_z` + `S_3` parity blocks `(+++, ++-, +--, ---)`.
fn bent_husk_exact_spectrum(l: usize, amp: f64, width: f64, l_bulk: f64) -> (Vec<f64>, Vec<f64>, f64) {
    let op = build_bent_husk_laplacian(l, amp, width, l_bulk);
    let sectors = [
        (true, true, true, 1.0_f64),
        (true, true, false, 3.0_f64),
        (true, false, false, 3.0_f64),
        (false, false, false, 1.0_f64),
    ];
    let mut eigs = Vec::new();
    let mut mults = Vec::new();
    let mut max_res = 0.0_f64;
    for &(px, py, pz, mult) in &sectors {
        let blk = build_parity_block(&op, px, py, pz);
        let (ev, res) = symmetric_eigenvalues(&blk, false);
        max_res = max_res.max(res);
        for lam in ev {
            eigs.push(lam.max(0.0));
            mults.push(mult);
        }
    }
    (eigs, mults, max_res)
}

/// Cross-checks parity-block eigenvalues against full dense `L^3 x L^3` diagonalization at `L = 6`.
fn verify_parity_block_vs_full_l6(amp: f64, width: f64, l_bulk: f64) -> f64 {
    let l = 6_usize;
    let op = build_bent_husk_laplacian(l, amp, width, l_bulk);
    let n = l * l * l;
    let mut dense = vec![vec![0.0_f64; n]; n];
    for j in 0..n {
        let mut ej = vec![0.0_f64; n];
        ej[j] = 1.0;
        let col = apply_bent_laplacian(&op, &ej);
        for i in 0..n {
            dense[i][j] = col[i];
        }
    }
    let (full_eigs, _) = symmetric_eigenvalues(&dense, false);
    let (blk_eigs, blk_mults, _) = bent_husk_exact_spectrum(l, amp, width, l_bulk);
    let mut expanded = Vec::with_capacity(n);
    for (&lam, &m) in blk_eigs.iter().zip(blk_mults.iter()) {
        for _ in 0..(m.round() as usize) {
            expanded.push(lam);
        }
    }
    expanded.sort_by(|a, b| a.total_cmp(b));
    let mut max_diff = 0.0_f64;
    for (a, b) in full_eigs.iter().zip(expanded.iter()) {
        max_diff = max_diff.max((a.max(0.0) - b).abs());
    }
    max_diff
}

/// Deterministic Vicsek fractal branched-polymer tree of generation `gen` (`N = 5^gen` vertices,
/// exact asymptotic spectral dimension `2 ln(5) / ln(15) = 1.1887218755...`).
fn vicsek_branched_polymer_eigs(gen: usize) -> (usize, Vec<f64>, f64) {
    fn corner(level: usize, k: usize) -> usize {
        if level == 0 {
            return 0;
        }
        let sz = 5_usize.pow((level - 1) as u32);
        (k + 1) * sz + corner(level - 1, k)
    }

    let mut n = 1_usize;
    let mut edges: Vec<(usize, usize)> = Vec::new();
    for g in 0..gen {
        let prev_n = n;
        let mut next_edges = Vec::with_capacity(edges.len() * 5 + 4);
        for copy in 0..5 {
            let off = copy * prev_n;
            for &(u, v) in &edges {
                next_edges.push((u + off, v + off));
            }
        }
        for k in 0..4 {
            let u = corner(g, k);
            let opp = (k + 2) % 4;
            let v = (k + 1) * prev_n + corner(g, opp);
            next_edges.push((u, v));
        }
        edges = next_edges;
        n = 5 * prev_n;
    }

    let mut lap = vec![vec![0.0_f64; n]; n];
    for &(u, v) in &edges {
        lap[u][u] += 1.0;
        lap[v][v] += 1.0;
        lap[u][v] = -1.0;
        lap[v][u] = -1.0;
    }
    let (eigs, res) = symmetric_eigenvalues(&lap, true);
    let clean: Vec<f64> = eigs.into_iter().map(|x| x.max(0.0)).collect();
    (n, clean, res)
}

/// Exact Kesten-McKay continuous spectral measure of the infinite `z`-regular hyperbolic Bethe
/// tree (normalized by `1/6` to match `D_4`), exhibiting exact non-amenable spectral gap
/// `lambda_0 = (z - 2 sqrt(z - 1)) / 6 > 0` and linearly diverging `d_s(sigma) ~ 2 lambda_0 sigma + 3`.
fn hyperbolic_tree_ds(z: usize, norm_div: f64, sigma: f64) -> f64 {
    let zf = z as f64;
    let rad = 2.0 * (zf - 1.0).sqrt();
    let m_quad = 500_usize;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for i in 0..m_quad {
        let th = ((i as f64) + 0.5) * PI / (m_quad as f64);
        let raw_lam = zf - rad * th.cos();
        let lam = raw_lam / norm_div;
        let w = (th.sin() * th.sin()) / (raw_lam * (2.0 * zf - raw_lam));
        let ex = (-sigma * lam).exp();
        den += w * ex;
        num += w * lam * ex;
    }
    2.0 * sigma * num / den
}

/// Exact complete graph `K_N` spectral dimension for eigenvalue gap `c`.
fn complete_graph_ds(n: usize, c: f64, sigma: f64) -> f64 {
    let nm1 = (n - 1) as f64;
    let ex = (-sigma * c).exp();
    (2.0 * sigma * c * nm1 * ex) / (1.0 + nm1 * ex)
}

// =================================================================================================
// FULL / SMOKE RUNNER & JSON WRITER
// =================================================================================================

fn run_engine(smoke: bool) -> String {
    let t0 = Instant::now();

    // --- PART 1: GAUSS-CODAZZI HUSK GRAVITY ---
    // 1a. Flat horosphere control (z === 0)
    let flat_ev = eval_cartesian_husk_point(
        L_BULK,
        G5,
        0.0,
        [0.0; 3],
        [[0.0; 3]; 3],
        [[[0.0; 3]; 3]; 3],
    );
    let mut flat_max_ric = 0.0_f64;
    let mut flat_max_ein = 0.0_f64;
    let mut flat_max_mat = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            flat_max_ric = flat_max_ric
                .max(flat_ev.ricci_intrinsic[i][j].abs())
                .max(flat_ev.ricci_gauss[i][j].abs());
            flat_max_ein = flat_max_ein.max(flat_ev.einstein_gauss[i][j].abs());
            flat_max_mat = flat_max_mat.max(flat_ev.israel_matter[i][j].abs());
        }
    }

    // 1b. Totally geodesic H^3 hemisphere negative control (K_{ij} === 0, R^{(3)} = -6/L^2)
    let (geo_k_err, geo_scalar, geo_gauss_res) = eval_geodesic_hemisphere_control(L_BULK, G5, 3.0, 0.7);

    // 1c. Radial nonlinear Plummer bent husk grid
    let n_radial_husk = if smoke { 160_usize } else { 400_usize };
    let mass_strong = 0.25_f64;
    let sigma_plummer = 0.8_f64;
    let mut max_rad_gauss_res = 0.0_f64;
    let mut max_rad_israel_res = 0.0_f64;
    let mut max_rad_norm_unit = 0.0_f64;
    let mut max_rad_norm_ortho = 0.0_f64;
    let mut max_rad_inv_err = 0.0_f64;
    let mut peak_abs_z = 0.0_f64;
    let mut peak_abs_ricci = 0.0_f64;
    let mut radial_samples = Vec::new();

    for idx in 0..n_radial_husk {
        let r = 0.05 + 10.0 * (idx as f64) / ((n_radial_husk - 1) as f64);
        let (z, dz_dr, w_fac, ev) = eval_plummer_spherical_point(L_BULK, G5, mass_strong, sigma_plummer, r);
        max_rad_gauss_res = max_rad_gauss_res.max(ev.gauss_residual);
        max_rad_israel_res = max_rad_israel_res.max(ev.israel_trace_residual);
        max_rad_norm_unit = max_rad_norm_unit.max(ev.normal_unit_err);
        max_rad_norm_ortho = max_rad_norm_ortho.max(ev.normal_ortho_err);
        max_rad_inv_err = max_rad_inv_err.max(ev.metric_inv_err);
        peak_abs_z = peak_abs_z.max(z.abs());
        peak_abs_ricci = peak_abs_ricci.max(ev.ricci_scalar_intrinsic.abs());
        if idx == 0 || idx == n_radial_husk / 8 || idx == n_radial_husk / 4 || idx == n_radial_husk / 2 || idx == n_radial_husk - 1 {
            radial_samples.push((
                r,
                z,
                dz_dr,
                w_fac,
                ev.k_tr,
                ev.ricci_scalar_intrinsic,
                ev.ricci_scalar_gauss,
                ev.gauss_residual,
                ev.israel_matter[0][0],
            ));
        }
    }

    // 1d. Anisotropic 3D bent husk Gauss-Codazzi tensor verification
    let aniso_side: usize = if smoke { 3 } else { 5 };
    let aniso_amp = 0.18_f64;
    let aniso_alpha = [1.0, 1.3, 0.75];
    let mut aniso_max_gauss = 0.0_f64;
    let mut aniso_max_israel = 0.0_f64;
    let mut aniso_max_ric_frob = 0.0_f64;
    let mut aniso_max_ein_frob = 0.0_f64;
    let aniso_coords: Vec<f64> = if smoke {
        vec![-0.8, 0.0, 0.8]
    } else {
        vec![-1.0, -0.5, 0.0, 0.5, 1.0]
    };
    for &x in &aniso_coords {
        for &y in &aniso_coords {
            for &z_c in &aniso_coords {
                let ev = eval_anisotropic_gaussian_point(L_BULK, G5, aniso_amp, aniso_alpha, [x, y, z_c]);
                aniso_max_gauss = aniso_max_gauss.max(ev.gauss_residual);
                aniso_max_israel = aniso_max_israel.max(ev.israel_trace_residual);
                let mut rf = 0.0;
                let mut ef = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        rf += ev.ricci_intrinsic[i][j] * ev.ricci_intrinsic[i][j];
                        ef += ev.einstein_gauss[i][j] * ev.einstein_gauss[i][j];
                    }
                }
                aniso_max_ric_frob = aniso_max_ric_frob.max(rf.sqrt());
                aniso_max_ein_frob = aniso_max_ein_frob.max(ef.sqrt());
            }
        }
    }

    // 1e. 1PN PPN light deflection & Shapiro delay (bent husk vs rigid 5D brane vs scalar lapse)
    let gm_ppn = 1e-3_f64;
    let l_kk = 0.01_f64;
    let x_shapiro = 100.0_f64;
    let impact_bs = [5.0_f64, 10.0, 20.0, 50.0];
    let mut impact_rows = Vec::new();
    let mut max_g00_sch_err = 0.0_f64;
    let mut max_grr_sch_err = 0.0_f64;
    for &b in &impact_bs {
        let dt_husk = integrate_null_light_deflection(MetricModel::BentHuskGarrigaTanaka, gm_ppn, l_kk, b);
        let dt_rigid = integrate_null_light_deflection(MetricModel::Rigid5DBrane, gm_ppn, l_kk, b);
        let dt_scalar = integrate_null_light_deflection(MetricModel::ScalarLapsePuthoff, gm_ppn, l_kk, b);
        let dt_gr_1pn = 4.0 * gm_ppn / b;
        let gamma_eff_husk = dt_husk / (2.0 * gm_ppn / b) - 1.0;

        let sh_husk = integrate_shapiro_delay(MetricModel::BentHuskGarrigaTanaka, gm_ppn, l_kk, b, x_shapiro);
        let sh_scalar = integrate_shapiro_delay(MetricModel::ScalarLapsePuthoff, gm_ppn, l_kk, b, x_shapiro);

        let (a_h, b_h) = isotropic_metric_ab(MetricModel::BentHuskGarrigaTanaka, gm_ppn, l_kk, b);
        let u = gm_ppn / b;
        let a_sch = ((1.0 - 0.5 * u) / (1.0 + 0.5 * u)).powi(2);
        let b_sch = (1.0 + 0.5 * u).powi(4);
        max_g00_sch_err = max_g00_sch_err.max((a_h - a_sch).abs() / a_sch);
        max_grr_sch_err = max_grr_sch_err.max((b_h - b_sch).abs() / b_sch);

        impact_rows.push((b, dt_husk, dt_gr_1pn, dt_rigid, dt_scalar, gamma_eff_husk, sh_husk, sh_scalar));
    }

    // Use b = 50.0 (asymptotic weak-field ray) for clean PPN extraction.
    let ref_row = impact_rows[impact_rows.len() - 1];
    let b_ref = ref_row.0;
    let bent_husk_gamma_defl = ref_row.1 / (2.0 * gm_ppn / b_ref) - 1.0;
    let rigid_5d_gamma_defl = ref_row.3 / (2.0 * gm_ppn / b_ref) - 1.0;
    let scalar_lapse_gamma_defl = ref_row.4 / (2.0 * gm_ppn / b_ref) - 1.0;
    let xi_ref = (x_shapiro / b_ref).asinh();
    let bent_husk_gamma_shap = ref_row.6 / (2.0 * gm_ppn * xi_ref) - 1.0;
    let defl_ratio_husk_scalar = ref_row.1 / ref_row.4;
    let defl_ratio_husk_rigid = ref_row.1 / ref_row.3;
    let shap_ratio_husk_scalar = ref_row.6 / ref_row.7;

    // 1f. Lense-Thirring frame-dragging BVP + D_4 isotropy check
    let lt_n = if smoke { 160 } else { 400 };
    let lt = solve_lense_thirring_bvp(lt_n, G4, 0.005, 1.0, 20.0);
    let d4_iso_ratio = d4_vs_cubic_isotropy_ratio(0.25);

    // 1g. Spin-2 TT husk ripples
    let gw_grid = if smoke { 256 } else { 384 };
    let gw_steps = if smoke { 360 } else { 480 };
    let gw = run_spin2_tt_husk_ripples(gw_grid, gw_steps);

    // --- PART 2: POSITIVE COSMOLOGICAL CONSTANT VIA BUSEMANN-DRIFT DE SITTER EMBEDDING ---
    let drift_speeds = [-0.25_f64, 0.0, 0.05, 0.25, 0.50, 0.80];
    let drift_rows: Vec<DriftRow> = drift_speeds
        .iter()
        .map(|&vd| eval_desitter_drift_row(vd, L_BULK))
        .collect();
    let static_row = &drift_rows[1];
    let inward_row = &drift_rows[0];

    let warp_speeds = [0.01_f64, 0.05, 0.15, 0.30];
    let warp_rows: Vec<DiscreteWarpRow> = warp_speeds
        .iter()
        .map(|&ve| eval_discrete_warp_row(ve))
        .collect();

    // --- PART 3: DISCRETE HEAT-KERNEL SPECTRAL DIMENSION & PHASE-COLLAPSE EXCLUSION ---
    let sigmas = [
        0.05_f64, 0.1, 0.2, 0.5, 1.0, 1.5, 2.0, 3.0, 3.5, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 16.0,
        20.0, 30.0, 50.0,
    ];

    // Geometry 1: Flat 3D {4,3,4} horosphere torus
    let flat_l_prim = if smoke { 6_usize } else { 10_usize };
    let flat_l_asym = if smoke { 10_usize } else { 20_usize };
    let t3_prim_eigs = t3_full_eigs(flat_l_prim);
    let t3_prim_mults = vec![1.0_f64; t3_prim_eigs.len()];
    let c1_prim_eigs = cycle_eigs(flat_l_prim);
    let c1_prim_mults = vec![1.0_f64; c1_prim_eigs.len()];
    let c1_asym_eigs = cycle_eigs(flat_l_asym);
    let c1_asym_mults = vec![1.0_f64; c1_asym_eigs.len()];

    let mut prod_add_err = 0.0_f64;
    let mut flat_curve_prim = Vec::with_capacity(sigmas.len());
    let mut flat_curve_asym = Vec::with_capacity(sigmas.len());
    for &s in &sigmas {
        let ds_full = spectral_dim_from_eigs(&t3_prim_eigs, &t3_prim_mults, s);
        let ds_prod = 3.0 * spectral_dim_from_eigs(&c1_prim_eigs, &c1_prim_mults, s);
        prod_add_err = prod_add_err.max((ds_full - ds_prod).abs());
        flat_curve_prim.push(ds_full);
        flat_curve_asym.push(3.0 * spectral_dim_from_eigs(&c1_asym_eigs, &c1_asym_mults, s));
    }
    let flat_prim_window_ds = if smoke {
        spectral_dim_from_eigs(&t3_prim_eigs, &t3_prim_mults, 1.5)
    } else {
        spectral_dim_from_eigs(&t3_prim_eigs, &t3_prim_mults, 3.5)
    };
    let flat_asym_plateau_ds = if smoke {
        3.0 * spectral_dim_from_eigs(&c1_asym_eigs, &c1_asym_mults, 3.5)
    } else {
        3.0 * spectral_dim_from_eigs(&c1_asym_eigs, &c1_asym_mults, 10.0)
    };

    // Geometry 2: Dynamically bent Gauss-Codazzi 3D husk
    let bent_l = if smoke { 6_usize } else { 10_usize };
    let bent_amp = 0.12_f64;
    let bent_width = 1.8_f64;
    let (bent_eigs, bent_mults, bent_eig_res) =
        bent_husk_exact_spectrum(bent_l, bent_amp, bent_width, L_BULK);
    let parity_vs_full_err = verify_parity_block_vs_full_l6(bent_amp, bent_width, L_BULK);
    let bent_curve: Vec<f64> = sigmas
        .iter()
        .map(|&s| spectral_dim_from_eigs(&bent_eigs, &bent_mults, s))
        .collect();
    let bent_window_sigma = if smoke { 1.5 } else { 3.5 };
    let bent_window_ds = spectral_dim_from_eigs(&bent_eigs, &bent_mults, bent_window_sigma);
    let delta_ds_bent_vs_flat = (bent_window_ds - flat_prim_window_ds).abs();

    // Geometry 3: 4D D_4 honeycomb local patch
    let d4_l_prim = if smoke { 4_usize } else { 6_usize };
    let d4_l_asym = if smoke { 8_usize } else { 16_usize };
    let d4_prim_eigs = d4_torus_eigs(d4_l_prim);
    let d4_prim_mults = vec![1.0_f64; d4_prim_eigs.len()];
    let d4_asym_eigs = d4_torus_eigs(d4_l_asym);
    let d4_asym_mults = vec![1.0_f64; d4_asym_eigs.len()];
    let d4_curve_prim: Vec<f64> = sigmas
        .iter()
        .map(|&s| spectral_dim_from_eigs(&d4_prim_eigs, &d4_prim_mults, s))
        .collect();
    let d4_curve_asym: Vec<f64> = sigmas
        .iter()
        .map(|&s| spectral_dim_from_eigs(&d4_asym_eigs, &d4_asym_mults, s))
        .collect();
    let d4_prim_window_ds = if smoke {
        spectral_dim_from_eigs(&d4_prim_eigs, &d4_prim_mults, 1.75)
    } else {
        spectral_dim_from_eigs(&d4_prim_eigs, &d4_prim_mults, 3.0)
    };
    let d4_asym_plateau_ds = if smoke {
        spectral_dim_from_eigs(&d4_asym_eigs, &d4_asym_mults, 4.5)
    } else {
        spectral_dim_from_eigs(&d4_asym_eigs, &d4_asym_mults, 12.0)
    };

    // Negative Control A: Vicsek branched polymer tree + hyperbolic z=18 Bethe tree
    let vicsek_gen = if smoke { 2_usize } else { 3_usize };
    let (vicsek_n, vicsek_eigs, vicsek_res) = vicsek_branched_polymer_eigs(vicsek_gen);
    let vicsek_mults = vec![1.0_f64; vicsek_n];
    let vicsek_curve: Vec<f64> = sigmas
        .iter()
        .map(|&s| spectral_dim_from_eigs(&vicsek_eigs, &vicsek_mults, s))
        .collect();
    let vicsek_max_ds = vicsek_curve.iter().copied().fold(0.0_f64, f64::max);
    let vicsek_ir_vals: Vec<f64> = sigmas
        .iter()
        .zip(vicsek_curve.iter())
        .filter(|&(&s, _)| (2.0..=30.0).contains(&s))
        .map(|(_, &d)| d)
        .collect();
    let vicsek_ir_mean_ds = vicsek_ir_vals.iter().sum::<f64>() / (vicsek_ir_vals.len() as f64);
    let vicsek_exact_asymptotic = 2.0 * 5.0_f64.ln() / 15.0_f64.ln();

    let hyp_z = 18_usize;
    let hyp_gap = ((hyp_z as f64) - 2.0 * ((hyp_z - 1) as f64).sqrt()) / 6.0;
    let hyp_curve: Vec<f64> = sigmas
        .iter()
        .map(|&s| hyperbolic_tree_ds(hyp_z, 6.0, s))
        .collect();
    let hyp_ds_10 = hyperbolic_tree_ds(hyp_z, 6.0, 10.0);
    let hyp_ds_50 = hyperbolic_tree_ds(hyp_z, 6.0, 50.0);
    let hyp_tail_x = [10.0_f64, 16.0, 20.0, 30.0, 50.0];
    let hyp_tail_y: Vec<f64> = hyp_tail_x
        .iter()
        .map(|&s| hyperbolic_tree_ds(hyp_z, 6.0, s))
        .collect();
    let hyp_slope = linear_regression_slope(&hyp_tail_x, &hyp_tail_y);

    // Negative Control B: Crumpled complete graph K_N
    let kn_n = if smoke { 64_usize } else { 128_usize };
    let kn_c_norm = (kn_n as f64) / ((kn_n - 1) as f64);
    let kn_curve_norm: Vec<f64> = sigmas
        .iter()
        .map(|&s| complete_graph_ds(kn_n, kn_c_norm, s))
        .collect();
    let mut kn_peak_ds = 0.0_f64;
    let mut kn_sigma_peak = 0.0_f64;
    for k in 1..=2000 {
        let s = (k as f64) * 0.01;
        let d = complete_graph_ds(kn_n, kn_c_norm, s);
        if d > kn_peak_ds {
            kn_peak_ds = d;
            kn_sigma_peak = s;
        }
    }
    let kn_ds_12 = complete_graph_ds(kn_n, kn_c_norm, 12.0);
    let kn_ds_20 = complete_graph_ds(kn_n, kn_c_norm, 20.0);
    let kn_ds_1_unnorm = complete_graph_ds(kn_n, kn_n as f64, 1.0);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode_str = if smoke { "smoke" } else { "full" };

    // Build deterministic JSON output.
    let mut out = String::with_capacity(32768);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{mode_str}\",\n"));
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));
    out.push_str("  \"constants\": {\n");
    out.push_str(&format!("    \"lambda_r\": {},\n", fmt_f64(lambda_r())));
    out.push_str(&format!("    \"k_warp\": {},\n", fmt_f64(k_warp())));
    out.push_str(&format!("    \"l_bulk\": {},\n", fmt_f64(L_BULK)));
    out.push_str(&format!("    \"g5\": {},\n", fmt_f64(G5)));
    out.push_str(&format!("    \"g4\": {},\n", fmt_f64(G4)));
    out.push_str(&format!("    \"sigma_0_tension\": {}\n", fmt_f64(sigma_0_tension())));
    out.push_str("  },\n");

    out.push_str("  \"part_1_gauss_codazzi_husk_gravity\": {\n");
    out.push_str("    \"flat_horosphere_control\": {\n");
    out.push_str(&format!("      \"max_ricci_err\": {},\n", fmt_f64(flat_max_ric)));
    out.push_str(&format!("      \"max_einstein_err\": {},\n", fmt_f64(flat_max_ein)));
    out.push_str(&format!("      \"max_matter_stress_err\": {},\n", fmt_f64(flat_max_mat)));
    out.push_str(&format!("      \"mean_curvature_k\": {},\n", fmt_f64(flat_ev.k_tr)));
    out.push_str(&format!("      \"israel_trace_residual\": {}\n", fmt_f64(flat_ev.israel_trace_residual)));
    out.push_str("    },\n");

    out.push_str("    \"totally_geodesic_h3_control\": {\n");
    out.push_str(&format!("      \"max_extrinsic_k_err\": {},\n", fmt_f64(geo_k_err)));
    out.push_str(&format!("      \"scalar_curvature\": {},\n", fmt_f64(geo_scalar)));
    out.push_str(&format!("      \"max_gauss_residual\": {}\n", fmt_f64(geo_gauss_res)));
    out.push_str("    },\n");

    out.push_str("    \"radial_bent_husk_grid\": {\n");
    out.push_str(&format!("      \"n_points\": {n_radial_husk},\n"));
    out.push_str(&format!("      \"mass_m\": {},\n", fmt_f64(mass_strong)));
    out.push_str(&format!("      \"source_sigma\": {},\n", fmt_f64(sigma_plummer)));
    out.push_str(&format!("      \"max_gauss_equation_residual\": {},\n", fmt_f64(max_rad_gauss_res)));
    out.push_str(&format!("      \"max_israel_trace_residual\": {},\n", fmt_f64(max_rad_israel_res)));
    out.push_str(&format!("      \"max_normal_unit_err\": {},\n", fmt_f64(max_rad_norm_unit)));
    out.push_str(&format!("      \"max_normal_ortho_err\": {},\n", fmt_f64(max_rad_norm_ortho)));
    out.push_str(&format!("      \"max_metric_inv_err\": {},\n", fmt_f64(max_rad_inv_err)));
    out.push_str(&format!("      \"peak_bending_abs_z\": {},\n", fmt_f64(peak_abs_z)));
    out.push_str(&format!("      \"peak_ricci_scalar_abs\": {},\n", fmt_f64(peak_abs_ricci)));
    out.push_str("      \"sample_rows\": [\n");
    for (i, row) in radial_samples.iter().enumerate() {
        let comma = if i + 1 < radial_samples.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"r\": {}, \"z\": {}, \"dz_dr\": {}, \"w_factor\": {}, \"k_tr\": {}, \"ricci_scalar_intrinsic\": {}, \"ricci_scalar_gauss\": {}, \"gauss_residual\": {}, \"matter_stress_rr\": {}}}{comma}\n",
            fmt_f64(row.0), fmt_f64(row.1), fmt_f64(row.2), fmt_f64(row.3),
            fmt_f64(row.4), fmt_f64(row.5), fmt_f64(row.6), fmt_f64(row.7), fmt_f64(row.8),
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    out.push_str("    \"anisotropic_3d_bent_husk\": {\n");
    out.push_str(&format!("      \"n_grid_points\": {},\n", aniso_side * aniso_side * aniso_side));
    out.push_str(&format!("      \"amplitude\": {},\n", fmt_f64(aniso_amp)));
    out.push_str(&format!("      \"max_gauss_tensor_residual\": {},\n", fmt_f64(aniso_max_gauss)));
    out.push_str(&format!("      \"max_israel_trace_residual\": {},\n", fmt_f64(aniso_max_israel)));
    out.push_str(&format!("      \"max_ricci_frob\": {},\n", fmt_f64(aniso_max_ric_frob)));
    out.push_str(&format!("      \"max_einstein_frob\": {}\n", fmt_f64(aniso_max_ein_frob)));
    out.push_str("    },\n");

    out.push_str("    \"ppn_and_geodesics\": {\n");
    out.push_str(&format!("      \"g4_m\": {},\n", fmt_f64(gm_ppn)));
    out.push_str(&format!("      \"l_kk\": {},\n", fmt_f64(l_kk)));
    out.push_str(&format!("      \"x_shapiro\": {},\n", fmt_f64(x_shapiro)));
    out.push_str(&format!("      \"bent_husk_gamma_from_deflection\": {},\n", fmt_f64(bent_husk_gamma_defl)));
    out.push_str(&format!("      \"bent_husk_gamma_from_shapiro\": {},\n", fmt_f64(bent_husk_gamma_shap)));
    out.push_str(&format!("      \"rigid_5d_brane_gamma_from_deflection\": {},\n", fmt_f64(rigid_5d_gamma_defl)));
    out.push_str(&format!("      \"scalar_lapse_gamma_from_deflection\": {},\n", fmt_f64(scalar_lapse_gamma_defl)));
    out.push_str(&format!("      \"deflection_ratio_husk_to_scalar\": {},\n", fmt_f64(defl_ratio_husk_scalar)));
    out.push_str(&format!("      \"deflection_ratio_husk_to_rigid5d\": {},\n", fmt_f64(defl_ratio_husk_rigid)));
    out.push_str(&format!("      \"shapiro_ratio_husk_to_scalar\": {},\n", fmt_f64(shap_ratio_husk_scalar)));
    out.push_str(&format!("      \"max_g00_schwarzschild_rel_err\": {},\n", fmt_f64(max_g00_sch_err)));
    out.push_str(&format!("      \"max_grr_schwarzschild_rel_err\": {},\n", fmt_f64(max_grr_sch_err)));
    out.push_str("      \"impact_rows\": [\n");
    for (i, row) in impact_rows.iter().enumerate() {
        let comma = if i + 1 < impact_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"b\": {}, \"delta_theta_husk\": {}, \"delta_theta_gr_1pn\": {}, \"delta_theta_rigid5d\": {}, \"delta_theta_scalar\": {}, \"gamma_eff_husk\": {}, \"shapiro_husk\": {}, \"shapiro_scalar\": {}}}{comma}\n",
            fmt_f64(row.0), fmt_f64(row.1), fmt_f64(row.2), fmt_f64(row.3),
            fmt_f64(row.4), fmt_f64(row.5), fmt_f64(row.6), fmt_f64(row.7),
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    out.push_str("    \"lense_thirring_frame_dragging\": {\n");
    out.push_str(&format!("      \"n_radial\": {lt_n},\n"));
    out.push_str(&format!("      \"spin_j\": {},\n", fmt_f64(0.005)));
    out.push_str(&format!("      \"source_radius\": {},\n", fmt_f64(1.0)));
    out.push_str(&format!("      \"max_g0phi_dipole_rel_err\": {},\n", fmt_f64(lt.max_g0phi_rel_err)));
    out.push_str(&format!("      \"equatorial_log_slope\": {},\n", fmt_f64(lt.equatorial_log_slope)));
    out.push_str(&format!("      \"polar_to_equatorial_ratio\": {},\n", fmt_f64(lt.polar_to_equatorial_ratio)));
    out.push_str(&format!("      \"static_j0_control_max_omega\": {},\n", fmt_f64(lt.static_j0_max_omega)));
    out.push_str(&format!("      \"d4_stencil_o4_isotropy_ratio_vs_cubic\": {},\n", fmt_f64(d4_iso_ratio)));
    out.push_str("      \"sample_rows\": [\n");
    for (i, row) in lt.sample_rows.iter().enumerate() {
        let comma = if i + 1 < lt.sample_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"r\": {}, \"g0phi_num\": {}, \"g0phi_exact\": {}, \"omega_eq_num\": {}, \"omega_eq_exact\": {}, \"omega_pole_num\": {}}}{comma}\n",
            fmt_f64(row.0), fmt_f64(row.1), fmt_f64(row.2), fmt_f64(row.3), fmt_f64(row.4), fmt_f64(row.5),
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    out.push_str("    \"spin2_tt_husk_ripples\": {\n");
    out.push_str(&format!("      \"n_grid\": {gw_grid},\n"));
    out.push_str(&format!("      \"n_steps\": {gw_steps},\n"));
    out.push_str(&format!("      \"max_transversality_err\": {},\n", fmt_f64(gw.max_transversality_err)));
    out.push_str(&format!("      \"max_tracelessness_err\": {},\n", fmt_f64(gw.max_tracelessness_err)));
    out.push_str(&format!("      \"polarization_orthonormality_err\": {},\n", fmt_f64(gw.polarization_orthonormality_err)));
    out.push_str(&format!("      \"helicity_spin2_rotation_err\": {},\n", fmt_f64(gw.helicity_spin2_rotation_err)));
    out.push_str(&format!("      \"measured_speed_h_plus\": {},\n", fmt_f64(gw.measured_speed_h_plus)));
    out.push_str(&format!("      \"measured_speed_h_cross\": {},\n", fmt_f64(gw.measured_speed_h_cross)));
    out.push_str(&format!("      \"symplectic_energy_drift\": {},\n", fmt_f64(gw.symplectic_energy_drift)));
    out.push_str(&format!("      \"d4_vs_cubic_dispersion_anisotropy_ratio\": {}\n", fmt_f64(gw.d4_vs_cubic_dispersion_anisotropy_ratio)));
    out.push_str("    }\n");
    out.push_str("  },\n");

    out.push_str("  \"part_2_desitter_busemann_drift\": {\n");
    out.push_str(&format!("    \"l_bulk\": {},\n", fmt_f64(L_BULK)));
    out.push_str("    \"drift_rows\": [\n");
    for (i, r) in drift_rows.iter().enumerate() {
        let comma = if i + 1 < drift_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"v_d\": {}, \"gamma_d\": {}, \"hubble_h\": {}, \"ricci_scalar_4d\": {}, \"lambda_eff\": {}, \"horizon_radius\": {}, \"deceleration_q\": {}, \"max_einstein_desitter_residual\": {}, \"is_expanding\": {}, \"is_static_minkowski\": {}, \"is_contracting\": {}}}{comma}\n",
            fmt_f64(r.v_d), fmt_f64(r.gamma_d), fmt_f64(r.hubble_h), fmt_f64(r.ricci_scalar_4d),
            fmt_f64(r.lambda_eff), fmt_f64(r.horizon_radius), fmt_f64(r.deceleration_q),
            fmt_f64(r.max_einstein_desitter_residual), r.is_expanding, r.is_static_minkowski, r.is_contracting,
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!("    \"static_control_lambda_eff\": {},\n", fmt_f64(static_row.lambda_eff)));
    out.push_str(&format!("    \"static_control_ricci_4d\": {},\n", fmt_f64(static_row.ricci_scalar_4d)));
    out.push_str(&format!("    \"inward_control_hubble_h\": {},\n", fmt_f64(inward_row.hubble_h)));
    out.push_str("    \"discrete_warp_shell_rows\": [\n");
    for (i, w) in warp_rows.iter().enumerate() {
        let comma = if i + 1 < warp_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"v_eff\": {}, \"h_disc\": {}, \"step_ratio\": {}, \"centered_q_dt1\": {}, \"centered_q_dt01\": {}, \"log_diff_q\": {}, \"horizon_shells\": {}}}{comma}\n",
            fmt_f64(w.v_eff), fmt_f64(w.h_disc), fmt_f64(w.step_ratio), fmt_f64(w.centered_q_dt1),
            fmt_f64(w.centered_q_dt01), fmt_f64(w.log_diff_q), fmt_f64(w.horizon_shells),
        ));
    }
    out.push_str("    ],\n");
    out.push_str("    \"tier_c_observed_h0_over_mpl_order\": 1e-61,\n");
    out.push_str("    \"tier_c_observed_lambda_over_mpl2_order\": 1e-122\n");
    out.push_str("  },\n");

    out.push_str("  \"part_3_spectral_dimension_phase_collapse\": {\n");
    out.push_str(&format!("    \"sigmas\": {},\n", fmt_f64_vec(&sigmas)));
    out.push_str("    \"flat_3d_horosphere\": {\n");
    out.push_str(&format!("      \"l_primary\": {flat_l_prim},\n"));
    out.push_str(&format!("      \"n_vertices\": {},\n", flat_l_prim * flat_l_prim * flat_l_prim));
    out.push_str(&format!("      \"l_asymptotic\": {flat_l_asym},\n"));
    out.push_str(&format!("      \"product_additivity_max_err\": {},\n", fmt_f64(prod_add_err)));
    out.push_str(&format!("      \"primary_window_ds\": {},\n", fmt_f64(flat_prim_window_ds)));
    out.push_str(&format!("      \"asymptotic_ir_plateau_ds\": {},\n", fmt_f64(flat_asym_plateau_ds)));
    out.push_str(&format!("      \"curve_primary\": {},\n", fmt_f64_vec(&flat_curve_prim)));
    out.push_str(&format!("      \"curve_asymptotic\": {}\n", fmt_f64_vec(&flat_curve_asym)));
    out.push_str("    },\n");

    out.push_str("    \"bent_3d_gauss_codazzi_husk\": {\n");
    out.push_str(&format!("      \"l_grid\": {bent_l},\n"));
    out.push_str(&format!("      \"n_vertices\": {},\n", bent_l * bent_l * bent_l));
    out.push_str(&format!("      \"curvature_amplitude\": {},\n", fmt_f64(bent_amp)));
    out.push_str(&format!("      \"parity_block_vs_full_max_err\": {},\n", fmt_f64(parity_vs_full_err)));
    out.push_str(&format!("      \"eigen_residual_max\": {},\n", fmt_f64(bent_eig_res)));
    out.push_str(&format!("      \"window_ds\": {},\n", fmt_f64(bent_window_ds)));
    out.push_str(&format!("      \"delta_ds_vs_flat\": {},\n", fmt_f64(delta_ds_bent_vs_flat)));
    out.push_str(&format!("      \"curve\": {}\n", fmt_f64_vec(&bent_curve)));
    out.push_str("    },\n");

    out.push_str("    \"d4_4d_honeycomb_patch\": {\n");
    out.push_str(&format!("      \"l_primary\": {d4_l_prim},\n"));
    out.push_str(&format!("      \"n_vertices\": {},\n", d4_l_prim.pow(4)));
    out.push_str(&format!("      \"l_asymptotic\": {d4_l_asym},\n"));
    out.push_str(&format!("      \"primary_window_ds\": {},\n", fmt_f64(d4_prim_window_ds)));
    out.push_str(&format!("      \"asymptotic_ir_plateau_ds\": {},\n", fmt_f64(d4_asym_plateau_ds)));
    out.push_str(&format!("      \"curve_primary\": {},\n", fmt_f64_vec(&d4_curve_prim)));
    out.push_str(&format!("      \"curve_asymptotic\": {}\n", fmt_f64_vec(&d4_curve_asym)));
    out.push_str("    },\n");

    out.push_str("    \"neg_control_a_branched_polymer\": {\n");
    out.push_str(&format!("      \"vicsek_generation\": {vicsek_gen},\n"));
    out.push_str(&format!("      \"vicsek_n_vertices\": {vicsek_n},\n"));
    out.push_str(&format!("      \"vicsek_exact_ds_asymptotic\": {},\n", fmt_f64(vicsek_exact_asymptotic)));
    out.push_str(&format!("      \"vicsek_max_ds\": {},\n", fmt_f64(vicsek_max_ds)));
    out.push_str(&format!("      \"vicsek_ir_mean_ds\": {},\n", fmt_f64(vicsek_ir_mean_ds)));
    out.push_str(&format!("      \"vicsek_eigen_residual\": {},\n", fmt_f64(vicsek_res)));
    out.push_str(&format!("      \"vicsek_curve\": {},\n", fmt_f64_vec(&vicsek_curve)));
    out.push_str(&format!("      \"hyperbolic_tree_degree\": {hyp_z},\n"));
    out.push_str(&format!("      \"hyperbolic_tree_spectral_gap\": {},\n", fmt_f64(hyp_gap)));
    out.push_str(&format!("      \"hyperbolic_tree_ds_sigma10\": {},\n", fmt_f64(hyp_ds_10)));
    out.push_str(&format!("      \"hyperbolic_tree_ds_sigma50\": {},\n", fmt_f64(hyp_ds_50)));
    out.push_str(&format!("      \"hyperbolic_tree_linear_slope\": {},\n", fmt_f64(hyp_slope)));
    out.push_str(&format!("      \"hyperbolic_tree_curve\": {}\n", fmt_f64_vec(&hyp_curve)));
    out.push_str("    },\n");

    out.push_str("    \"neg_control_b_crumpled_complete_graph\": {\n");
    out.push_str(&format!("      \"n_vertices\": {kn_n},\n"));
    out.push_str(&format!("      \"peak_ds_normalized\": {},\n", fmt_f64(kn_peak_ds)));
    out.push_str(&format!("      \"sigma_at_peak_normalized\": {},\n", fmt_f64(kn_sigma_peak)));
    out.push_str(&format!("      \"ds_at_sigma12_normalized\": {},\n", fmt_f64(kn_ds_12)));
    out.push_str(&format!("      \"ds_at_sigma20_normalized\": {},\n", fmt_f64(kn_ds_20)));
    out.push_str(&format!("      \"curve_normalized\": {},\n", fmt_f64_vec(&kn_curve_norm)));
    out.push_str(&format!("      \"ds_at_sigma1_unnormalized\": {}\n", fmt_f64(kn_ds_1_unnorm)));
    out.push_str("    }\n");
    out.push_str("  }\n");
    out.push_str("}\n");

    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--full" => smoke = false,
            "--out" => {
                i += 1;
                assert!(i < args.len(), "--out requires a path argument");
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("Unknown CLI flag: {other}"),
        }
        i += 1;
    }

    let json = run_engine(smoke);
    let target = out_path.unwrap_or_else(|| {
        if smoke {
            PathBuf::from("results-smoke.json")
        } else {
            PathBuf::from("results-full.json")
        }
    });

    let mut f = File::create(&target).expect("Failed to create output JSON file");
    f.write_all(json.as_bytes()).expect("Failed to write JSON output");
    eprintln!(
        "gauss-codazzi-husk-gravity-rust ({}) wrote {} bytes to {}",
        if smoke { "smoke" } else { "full" },
        json.len(),
        target.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_flat_horosphere_and_geodesic_h3_gauss_codazzi() {
        let flat = eval_cartesian_husk_point(
            L_BULK,
            G5,
            0.0,
            [0.0; 3],
            [[0.0; 3]; 3],
            [[[0.0; 3]; 3]; 3],
        );
        assert!(flat.gauss_residual < 1e-15);
        assert!((flat.k_tr - 3.0).abs() < 1e-15);
        assert!(flat.ricci_scalar_intrinsic.abs() < 1e-15);
        assert!(flat.israel_trace_residual < 1e-15);

        let (geo_k, geo_sc, geo_res) = eval_geodesic_hemisphere_control(L_BULK, G5, 3.0, 0.7);
        assert!(geo_k < 1e-14, "Hemisphere K_ij must vanish: {geo_k}");
        assert!((geo_sc + 6.0).abs() < 1e-13, "H^3 scalar must be -6: {geo_sc}");
        assert!(geo_res < 1e-13, "Hemisphere Gauss residual: {geo_res}");
    }

    #[test]
    fn test_nonlinear_radial_and_3d_anisotropic_gauss_equation() {
        let (_, _, _, rad_ev) = eval_plummer_spherical_point(L_BULK, G5, 0.25, 0.8, 0.6);
        assert!(rad_ev.gauss_residual < 1e-13, "Radial Gauss residual: {}", rad_ev.gauss_residual);
        assert!(rad_ev.israel_trace_residual < 1e-14);
        assert!(rad_ev.normal_unit_err < 1e-15);
        assert!(rad_ev.normal_ortho_err < 1e-15);
        assert!(rad_ev.metric_inv_err < 1e-15);
        assert!(rad_ev.ricci_scalar_intrinsic.abs() > 1e-2);

        let aniso_ev = eval_anisotropic_gaussian_point(L_BULK, G5, 0.18, [1.0, 1.3, 0.75], [0.4, -0.5, 0.3]);
        assert!(aniso_ev.gauss_residual < 1e-13, "3D anisotropic Gauss residual: {}", aniso_ev.gauss_residual);
        assert!(aniso_ev.israel_trace_residual < 1e-14);
    }

    #[test]
    fn test_ppn_gamma_one_vs_rigid_and_scalar_controls() {
        let gm = 1e-3;
        let l_kk = 0.01;
        let b = 50.0;
        let d_husk = integrate_null_light_deflection(MetricModel::BentHuskGarrigaTanaka, gm, l_kk, b);
        let d_rigid = integrate_null_light_deflection(MetricModel::Rigid5DBrane, gm, l_kk, b);
        let d_scalar = integrate_null_light_deflection(MetricModel::ScalarLapsePuthoff, gm, l_kk, b);
        let g_husk = d_husk / (2.0 * gm / b) - 1.0;
        let g_rigid = d_rigid / (2.0 * gm / b) - 1.0;
        let g_scalar = d_scalar / (2.0 * gm / b) - 1.0;
        assert!((g_husk - 1.0).abs() < 1e-3, "gamma_husk={g_husk}");
        assert!((g_rigid - 0.5).abs() < 1e-3, "gamma_rigid={g_rigid}");
        assert!(g_scalar.abs() < 1e-3, "gamma_scalar={g_scalar}");
        assert!((d_husk / d_scalar - 2.0).abs() < 1e-3);
    }

    #[test]
    fn test_lense_thirring_and_spin2_ripples() {
        let lt = solve_lense_thirring_bvp(200, G4, 0.005, 1.0, 20.0);
        assert!(lt.max_g0phi_rel_err < 5e-3, "LT rel err={}", lt.max_g0phi_rel_err);
        assert!((lt.equatorial_log_slope + 3.0).abs() < 0.02, "LT slope={}", lt.equatorial_log_slope);
        assert!((lt.polar_to_equatorial_ratio + 2.0).abs() < 0.01, "LT ratio={}", lt.polar_to_equatorial_ratio);
        assert_eq!(lt.static_j0_max_omega, 0.0);

        let gw = run_spin2_tt_husk_ripples(256, 360);
        assert!(gw.max_transversality_err < 1e-14);
        assert!(gw.max_tracelessness_err < 1e-14);
        assert!(gw.polarization_orthonormality_err < 1e-14);
        assert!(gw.helicity_spin2_rotation_err < 1e-14);
        assert!((gw.measured_speed_h_plus - 1.0).abs() < 5e-3, "c_+={}", gw.measured_speed_h_plus);
        assert!((gw.measured_speed_h_cross - 1.0).abs() < 5e-3, "c_x={}", gw.measured_speed_h_cross);
        assert!(gw.d4_vs_cubic_dispersion_anisotropy_ratio < 0.02);
    }

    #[test]
    fn test_desitter_drift_trichotomy_and_discrete_warp() {
        let exp_row = eval_desitter_drift_row(0.25, L_BULK);
        assert!(exp_row.hubble_h > 0.0 && exp_row.lambda_eff > 0.0);
        assert!((exp_row.ricci_scalar_4d - 12.0 * exp_row.hubble_h * exp_row.hubble_h).abs() < 1e-14);
        assert!((exp_row.deceleration_q + 1.0).abs() < 1e-14);
        assert!(exp_row.max_einstein_desitter_residual < 1e-14);

        let stat = eval_desitter_drift_row(0.0, L_BULK);
        assert_eq!(stat.hubble_h, 0.0);
        assert_eq!(stat.lambda_eff, 0.0);
        assert_eq!(stat.ricci_scalar_4d, 0.0);

        let contr = eval_desitter_drift_row(-0.25, L_BULK);
        assert!(contr.hubble_h < 0.0);

        let w = eval_discrete_warp_row(0.05);
        assert!((w.log_diff_q + 1.0).abs() < 1e-12);
        assert!((w.centered_q_dt01 + 1.0).abs() < 1e-4);
    }

    #[test]
    fn test_spectral_dimension_and_parity_block_exactness() {
        let err_l6 = verify_parity_block_vs_full_l6(0.12, 1.8, L_BULK);
        assert!(err_l6 < 1e-12, "Parity block vs full L=6 diff={err_l6}");

        let (vn, veigs, vres) = vicsek_branched_polymer_eigs(3);
        assert_eq!(vn, 125);
        assert!(vres < 1e-12);
        let vmult = vec![1.0; vn];
        let v_ds = spectral_dim_from_eigs(&veigs, &vmult, 4.0);
        assert!(v_ds > 0.9 && v_ds < 1.5, "Vicsek ds(4)={v_ds}");

        let hyp10 = hyperbolic_tree_ds(18, 6.0, 10.0);
        let hyp50 = hyperbolic_tree_ds(18, 6.0, 50.0);
        assert!(hyp50 > 4.0 * hyp10 && hyp10 > 20.0);

        let kn20 = complete_graph_ds(128, 128.0 / 127.0, 20.0);
        assert!(kn20 < 1e-4, "K_128 should collapse by sigma=20: {kn20}");
    }
}
