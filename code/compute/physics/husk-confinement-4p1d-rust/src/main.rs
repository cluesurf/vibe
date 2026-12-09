#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::f64::consts::{LN_10, PI, SQRT_2};
use std::fs;
use std::path::Path;
use std::time::Instant;

const M_PL_RED_GEV: f64 = 2.43536e18;
const HBAR_C_MEV_UM: f64 = 197.3269804;
const K_EW_DEPTH: i32 = 19;
#[cfg(test)]
const BESSEL_J1_ZERO_1: f64 = 3.8317059702075125;
#[cfg(test)]
const BESSEL_J1_ZERO_2: f64 = 7.015586669815619;

fn lambda_r() -> f64 {
    3.0 + 2.0 * SQRT_2
}

fn compute_lambda_3434() -> f64 {
    let mut x = 18.28_f64;
    for _ in 0..20 {
        let f = ((x - 21.0) * x + 51.0) * x - 23.0;
        let df = (3.0 * x - 42.0) * x + 51.0;
        x -= f / df;
    }
    x
}

// =================================================================================================
// 0. COMPLEX ARITHMETIC, EXACT {3,4,3,4} CUSP SHELLS, AND SELF-CERTIFYING SYMMETRIC EIGENSOLVERS
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

const C_ZERO: C64 = C64 { re: 0.0, im: 0.0 };

#[inline]
fn c_add(a: C64, b: C64) -> C64 {
    C64 {
        re: a.re + b.re,
        im: a.im + b.im,
    }
}

#[inline]
fn c_mul(a: C64, b: C64) -> C64 {
    C64 {
        re: a.re * b.re - a.im * b.im,
        im: a.re * b.im + a.im * b.re,
    }
}

#[inline]
fn c_conj(a: C64) -> C64 {
    C64 {
        re: a.re,
        im: -a.im,
    }
}

#[inline]
fn c_abs_sq(a: C64) -> f64 {
    a.re * a.re + a.im * a.im
}

struct CuspShellInfo {
    initial_shells: Vec<u64>,
    ratios: Vec<f64>,
    all_ge_18: bool,
}

fn exact_cusp_shell_ratios(d_max: usize) -> CuspShellInfo {
    let initial_shells = vec![1, 18, 330, 6034, 110298];
    let mut ratios = Vec::with_capacity(d_max);
    let mut all_ge_18 = true;

    let r_prev2 = 18.0_f64;
    let mut r_prev1 = 330.0_f64 / 18.0_f64;
    let mut r_curr = 6034.0_f64 / 330.0_f64;

    for d in 0..d_max {
        let b = if d == 0 {
            r_prev2
        } else if d == 1 {
            r_prev1
        } else if d == 2 {
            r_curr
        } else {
            let next = 21.0 - 51.0 / r_curr + 23.0 / (r_curr * r_prev1);
            r_prev1 = r_curr;
            r_curr = next;
            next
        };
        if b < 18.0 - 1e-12 {
            all_ge_18 = false;
        }
        ratios.push(b);
    }

    CuspShellInfo {
        initial_shells,
        ratios,
        all_ge_18,
    }
}

struct SymEigenResult {
    eigenvalues: Vec<f64>,
    eigenvectors: Vec<Vec<f64>>,
    eigen_residual: f64,
    orthogonality_error: f64,
}

fn diagonalize_sym_tridiagonal(diag: &[f64], sub: &[f64]) -> SymEigenResult {
    let n = diag.len();
    assert_eq!(sub.len(), n.saturating_sub(1));

    let diag_shift = if n > 0 {
        diag.iter().sum::<f64>() / (n as f64)
    } else {
        0.0
    };
    let mut d: Vec<f64> = diag.iter().map(|&v| v - diag_shift).collect();
    let mut e = vec![0.0_f64; n];
    for i in 0..n.saturating_sub(1) {
        e[i] = sub[i];
    }

    let mut z = vec![vec![0.0_f64; n]; n];
    for (i, row) in z.iter_mut().enumerate().take(n) {
        row[i] = 1.0;
    }

    for l in 0..n {
        let mut iter = 0usize;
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
            assert!(iter <= 80, "tql2 failed to converge at l={l}, m={m}");

            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            let signed_r = if g >= 0.0 { r } else { -r };
            g = d[m] - d[l] + e[l] / (g + signed_r);

            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;

            for i in (l..m).rev() {
                let ei = e[i];
                let f = s * ei;
                let b = c * ei;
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

                for row in z.iter_mut().take(n) {
                    let zki = row[i];
                    let zki1 = row[i + 1];
                    row[i + 1] = s * zki + c * zki1;
                    row[i] = c * zki - s * zki1;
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

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| d[a].partial_cmp(&d[b]).unwrap_or(std::cmp::Ordering::Equal));

    let mut eigenvalues = Vec::with_capacity(n);
    let mut eigenvectors = vec![vec![0.0_f64; n]; n];
    for (col, &src) in order.iter().enumerate() {
        eigenvalues.push(d[src] + diag_shift);
        let mut sign = 1.0_f64;
        for row in z.iter().take(n) {
            if row[src].abs() > 1e-12 {
                sign = if row[src] >= 0.0 { 1.0 } else { -1.0 };
                break;
            }
        }
        for row in 0..n {
            eigenvectors[row][col] = sign * z[row][src];
        }
    }

    if n <= 128 {
        for col in 0..n {
            for prev in 0..col {
                let mut dot = 0.0_f64;
                for row in eigenvectors.iter().take(n) {
                    dot += row[prev] * row[col];
                }
                if dot.abs() > 0.0 {
                    for row in eigenvectors.iter_mut().take(n) {
                        row[col] -= dot * row[prev];
                    }
                }
            }
            let mut norm2 = 0.0_f64;
            for row in eigenvectors.iter().take(n) {
                norm2 += row[col] * row[col];
            }
            let inv_norm = 1.0 / norm2.sqrt();
            for row in eigenvectors.iter_mut().take(n) {
                row[col] *= inv_norm;
            }
        }
    }

    let mut eig_err2 = 0.0_f64;
    let mut orth_err2 = 0.0_f64;
    for col in 0..n {
        let ev = eigenvalues[col];
        for row in 0..n {
            let mut tv = diag[row] * eigenvectors[row][col];
            if row > 0 {
                tv += sub[row - 1] * eigenvectors[row - 1][col];
            }
            if row + 1 < n {
                tv += sub[row] * eigenvectors[row + 1][col];
            }
            let diff = tv - ev * eigenvectors[row][col];
            eig_err2 += diff * diff;
        }
    }
    for i in 0..n {
        for j in i..n {
            let mut dot = 0.0_f64;
            for row in eigenvectors.iter().take(n) {
                dot += row[i] * row[j];
            }
            let err = dot - if i == j { 1.0 } else { 0.0 };
            orth_err2 += if i == j { err * err } else { 2.0 * err * err };
        }
    }

    SymEigenResult {
        eigenvalues,
        eigenvectors,
        eigen_residual: eig_err2.sqrt(),
        orthogonality_error: orth_err2.sqrt(),
    }
}

fn diagonalize_dense_symmetric(mat: &[Vec<f64>], max_sweeps: usize) -> SymEigenResult {
    let n = mat.len();
    let mut a = vec![vec![0.0_f64; n]; n];
    let mut v = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        v[i][i] = 1.0;
        for j in 0..n {
            a[i][j] = 0.5 * (mat[i][j] + mat[j][i]);
        }
    }

    for _ in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq <= 1e-15 {
                    continue;
                }
                let app = a[p][p];
                let aqq = a[q][q];
                let tau = (aqq - app) / (2.0 * apq);
                let sign = if tau >= 0.0 { 1.0 } else { -1.0 };
                let t = sign / (tau.abs() + 1.0_f64.hypot(tau));
                let c = 1.0 / 1.0_f64.hypot(t);
                let s = t * c;

                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k][p];
                    let akq = a[k][q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k][p] = nkp;
                    a[p][k] = nkp;
                    a[k][q] = nkq;
                    a[q][k] = nkq;
                }
                for row in v.iter_mut().take(n) {
                    let vkp = row[p];
                    let vkq = row[q];
                    row[p] = c * vkp - s * vkq;
                    row[q] = s * vkp + c * vkq;
                }
            }
        }
        if max_off <= 1e-15 {
            break;
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i][i]
            .partial_cmp(&a[j][j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    let mut eigenvalues = Vec::with_capacity(n);
    let mut eigenvectors = vec![vec![0.0_f64; n]; n];
    for (col, &src) in order.iter().enumerate() {
        eigenvalues.push(a[src][src]);
        for row in 0..n {
            eigenvectors[row][col] = v[row][src];
        }
    }

    let mut eig_err2 = 0.0_f64;
    let mut orth_err2 = 0.0_f64;
    for col in 0..n {
        let ev = eigenvalues[col];
        for row in 0..n {
            let mut av = 0.0_f64;
            for k in 0..n {
                av += mat[row][k] * eigenvectors[k][col];
            }
            let diff = av - ev * eigenvectors[row][col];
            eig_err2 += diff * diff;
        }
    }
    for i in 0..n {
        for j in i..n {
            let mut dot = 0.0_f64;
            for row in eigenvectors.iter().take(n) {
                dot += row[i] * row[j];
            }
            let err = dot - if i == j { 1.0 } else { 0.0 };
            orth_err2 += if i == j { err * err } else { 2.0 * err * err };
        }
    }

    SymEigenResult {
        eigenvalues,
        eigenvectors,
        eigen_residual: eig_err2.sqrt(),
        orthogonality_error: orth_err2.sqrt(),
    }
}

// =================================================================================================
// PART 1: 24 = 6 + 18 FREQUENCY-SELECTIVE IMPEDANCE MISMATCH & MATTER CONFINEMENT
// =================================================================================================

struct RadialEvolutionReport {
    name: String,
    d_max: usize,
    ticks_t: usize,
    dt: f64,
    m_bulk: f64,
    husk_energy: f64,
    bulk_band_min: f64,
    bulk_band_max: f64,
    is_sub_gap: bool,
    exact_kappa: f64,
    eigen_residual: f64,
    unitary_err: f64,
    max_norm_drift: f64,
    final_p_husk: f64,
    min_p_husk: f64,
    max_late_revival: f64,
    bulk_tail_probabilities: Vec<f64>,
    bound_tail_probabilities: Vec<f64>,
    fitted_tail_kappa: f64,
    tail_monotonic: bool,
}

struct TunnelingPoint {
    barrier_depth_db: usize,
    transmission: f64,
    log_transmission: f64,
    step_det_product_err: f64,
    scattering_flux_err: f64,
}

struct ProtonStabilityThreshold {
    nuclear_attempt_rate_hz: f64,
    planck_attempt_rate_hz: f64,
    proton_lifetime_sec: f64,
    min_kappa_db_nuclear: f64,
    min_kappa_db_planck: f64,
    min_shells_nuclear_at_kappa: usize,
    min_shells_planck_at_kappa: usize,
}

struct RealSpace3DHuskCheck {
    side_l: usize,
    husk_sites: usize,
    d_max: usize,
    total_sites: usize,
    ticks_t: usize,
    dt: f64,
    low_energy_final_p_husk: f64,
    low_energy_max_norm_drift: f64,
    low_energy_max_lateral_flux: f64,
    uv_final_p_husk: f64,
    uv_max_norm_drift: f64,
    max_instant_continuity_err: f64,
    max_step_continuity_err: f64,
}

struct BranchingTreeRevivalCase {
    name: String,
    branching_factor: usize,
    depth_d: usize,
    total_sites: usize,
    total_time_t: f64,
    wall_reflection_time: f64,
    max_norm_drift: f64,
    max_post_refl_revival: f64,
    mean_post_refl_revival: f64,
}

struct BranchingTreeRevivalReport {
    tree_b3_d5: BranchingTreeRevivalCase,
    flat_b1_d5: BranchingTreeRevivalCase,
    b3_d5_peak_suppression_ratio: f64,
    b3_d5_mean_suppression_ratio: f64,
    tree_b18_d2: BranchingTreeRevivalCase,
    flat_b1_d2: BranchingTreeRevivalCase,
    b18_d2_peak_suppression_ratio: f64,
    b18_d2_mean_suppression_ratio: f64,
}

struct Part1ConfinementReport {
    exact_initial_cusp_shells: Vec<u64>,
    cusp_branching_ge_18: bool,
    bound_matter: RadialEvolutionReport,
    uv_radiation: RadialEvolutionReport,
    ungapped_control: RadialEvolutionReport,
    real_space_3d_husk: RealSpace3DHuskCheck,
    branching_tree_revival: BranchingTreeRevivalReport,
    tunneling_points: Vec<TunnelingPoint>,
    tunneling_fitted_kappa: f64,
    tunneling_exact_kappa: f64,
    tunneling_kappa_rel_err: f64,
    proton_stability: ProtonStabilityThreshold,
}

fn husk_cubic_dispersion(k: [f64; 3], j_lat: f64) -> f64 {
    2.0 * j_lat * (3.0 - k[0].cos() - k[1].cos() - k[2].cos())
}

#[allow(clippy::too_many_arguments)]
fn run_radial_confinement_evolution(
    name: &str,
    d_max: usize,
    ticks_t: usize,
    dt: f64,
    m0: f64,
    j_lat: f64,
    j_eff: f64,
    g_coup: f64,
    m_bulk: f64,
    husk_momentum: [f64; 3],
) -> RadialEvolutionReport {
    let n = d_max + 1;
    let lam3434 = compute_lambda_3434();
    let cusp = exact_cusp_shell_ratios(d_max);
    let husk_energy = m0 + husk_cubic_dispersion(husk_momentum, j_lat);
    let bulk_band_min = m_bulk;
    let bulk_band_max = m_bulk + 4.0 * j_eff;
    let is_sub_gap = husk_energy < m_bulk;
    let exact_kappa = if is_sub_gap {
        (1.0 + (m_bulk - husk_energy) / (2.0 * j_eff)).acosh()
    } else {
        0.0
    };

    let mut diag = vec![m_bulk + 2.0 * j_eff; n];
    diag[0] = husk_energy;
    let mut sub = vec![0.0_f64; d_max];
    sub[0] = -g_coup;
    for d in 1..d_max {
        sub[d] = -j_eff * (cusp.ratios[d] / lam3434).sqrt();
    }

    let eig = diagonalize_sym_tridiagonal(&diag, &sub);

    let mut phase_re = vec![0.0_f64; n];
    let mut phase_im = vec![0.0_f64; n];
    for j in 0..n {
        let ang = -eig.eigenvalues[j] * dt;
        phase_re[j] = ang.cos();
        phase_im[j] = ang.sin();
    }

    let mut u_mat = vec![vec![C_ZERO; n]; n];
    for a in 0..n {
        for b in a..n {
            let mut re = 0.0_f64;
            let mut im = 0.0_f64;
            for j in 0..n {
                let v_prod = eig.eigenvectors[a][j] * eig.eigenvectors[b][j];
                re += v_prod * phase_re[j];
                im += v_prod * phase_im[j];
            }
            let val = C64 { re, im };
            u_mat[a][b] = val;
            u_mat[b][a] = val;
        }
    }

    let mut unit_err2 = 0.0_f64;
    for a in 0..n {
        for b in a..n {
            let mut sum = C_ZERO;
            for u_row in u_mat.iter().take(n) {
                sum = c_add(sum, c_mul(c_conj(u_row[a]), u_row[b]));
            }
            let dr = sum.re - if a == b { 1.0 } else { 0.0 };
            let di = sum.im;
            let e2 = dr * dr + di * di;
            unit_err2 += if a == b { e2 } else { 2.0 * e2 };
        }
    }
    let unitary_err = unit_err2.sqrt();

    let mut psi = vec![C_ZERO; n];
    psi[0] = C64 { re: 1.0, im: 0.0 };
    let mut p_husk_series = Vec::with_capacity(ticks_t + 1);
    p_husk_series.push(1.0);
    let mut max_norm_drift = 0.0_f64;
    let mut min_p_husk = 1.0_f64;

    for _ in 1..=ticks_t {
        let mut next = vec![C_ZERO; n];
        let mut norm_sq = 0.0_f64;
        for a in 0..n {
            let mut re = 0.0_f64;
            let mut im = 0.0_f64;
            for b in 0..n {
                let uab = u_mat[a][b];
                let pb = psi[b];
                re += uab.re * pb.re - uab.im * pb.im;
                im += uab.re * pb.im + uab.im * pb.re;
            }
            next[a] = C64 { re, im };
            norm_sq += re * re + im * im;
        }
        psi = next;
        let drift = (norm_sq - 1.0).abs();
        if drift > max_norm_drift {
            max_norm_drift = drift;
        }
        let p0 = c_abs_sq(psi[0]);
        if p0 < min_p_husk {
            min_p_husk = p0;
        }
        p_husk_series.push(p0);
    }

    let late_start = ticks_t / 2;
    let mut max_late_revival = 0.0_f64;
    for t in late_start..ticks_t {
        let step_up = p_husk_series[t + 1] - p_husk_series[t];
        if step_up > max_late_revival {
            max_late_revival = step_up;
        }
    }

    let tail_len = n.min(9);
    let mut bulk_tail_probabilities = Vec::with_capacity(tail_len);
    let mut bound_tail_probabilities = Vec::with_capacity(tail_len);
    for d in 0..tail_len {
        bulk_tail_probabilities.push(c_abs_sq(psi[d]));
        let v0d = eig.eigenvectors[d][0];
        bound_tail_probabilities.push(v0d * v0d);
    }

    let mut tail_monotonic = true;
    for d in 1..tail_len.min(7) {
        if bound_tail_probabilities[d] >= bound_tail_probabilities[d - 1] {
            tail_monotonic = false;
        }
    }

    let mut fitted_tail_kappa = 0.0_f64;
    if is_sub_gap && tail_len >= 7 {
        let mut sx = 0.0_f64;
        let mut sy = 0.0_f64;
        let mut sxx = 0.0_f64;
        let mut sxy = 0.0_f64;
        let count = 5.0_f64;
        for (idx, &p) in bound_tail_probabilities.iter().enumerate().take(7).skip(2) {
            let d = idx as f64;
            let y = p.max(1e-300).ln();
            sx += d;
            sy += y;
            sxx += d * d;
            sxy += d * y;
        }
        let slope = (count * sxy - sx * sy) / (count * sxx - sx * sx);
        fitted_tail_kappa = -0.5 * slope;
    }

    RadialEvolutionReport {
        name: name.to_string(),
        d_max,
        ticks_t,
        dt,
        m_bulk,
        husk_energy,
        bulk_band_min,
        bulk_band_max,
        is_sub_gap,
        exact_kappa,
        eigen_residual: eig.eigen_residual,
        unitary_err,
        max_norm_drift,
        final_p_husk: p_husk_series[ticks_t],
        min_p_husk,
        max_late_revival,
        bulk_tail_probabilities,
        bound_tail_probabilities,
        fitted_tail_kappa,
        tail_monotonic,
    }
}

fn compute_finite_barrier_tunneling(
    d_barriers: &[usize],
    energy: f64,
    m_bulk: f64,
    j_eff: f64,
) -> (Vec<TunnelingPoint>, f64, f64, f64) {
    let lam3434 = compute_lambda_3434();
    let cos_q = 1.0 - energy / (2.0 * j_eff);
    let sin_q = (1.0 - cos_q * cos_q).max(0.0).sqrt();
    let exact_kappa = (1.0 + (m_bulk - energy) / (2.0 * j_eff)).acosh();
    let max_d = d_barriers.iter().copied().max().unwrap_or(1) + 2;
    let cusp = exact_cusp_shell_ratios(max_d);

    let mut points = Vec::with_capacity(d_barriers.len());
    for &d_b in d_barriers {
        let mut m00 = 1.0_f64;
        let mut m01 = 0.0_f64;
        let mut m10 = 0.0_f64;
        let mut m11 = 1.0_f64;
        let v_diff = m_bulk + 2.0 * j_eff - energy;
        let mut det_prod = 1.0_f64;

        for d in 1..=d_b {
            let t_left = if d == 1 {
                j_eff
            } else {
                j_eff * (cusp.ratios[d - 1] / lam3434).sqrt()
            };
            let t_right = if d == d_b {
                j_eff
            } else {
                j_eff * (cusp.ratios[d] / lam3434).sqrt()
            };
            let a = v_diff / t_right;
            let b = -t_left / t_right;
            det_prod *= -b;
            let n00 = a * m00 + b * m10;
            let n01 = a * m01 + b * m11;
            let n10 = m00;
            let n11 = m01;
            m00 = n00;
            m01 = n01;
            m10 = n10;
            m11 = n11;
        }

        let denom_re = (m11 - m00) * cos_q + (m10 - m01);
        let denom_im = (m11 + m00) * sin_q;
        let denom_sq = denom_re * denom_re + denom_im * denom_im;
        let transmission = (4.0 * sin_q * sin_q) / denom_sq;
        let num_refl_re = (m00 - m11) + (m01 - m10) * cos_q;
        let num_refl_im = -(m10 + m01) * sin_q;
        let reflection = (num_refl_re * num_refl_re + num_refl_im * num_refl_im) / denom_sq;

        points.push(TunnelingPoint {
            barrier_depth_db: d_b,
            transmission,
            log_transmission: transmission.ln(),
            step_det_product_err: (det_prod - 1.0).abs(),
            scattering_flux_err: (reflection + transmission - 1.0).abs(),
        });
    }

    let mut sx = 0.0_f64;
    let mut sy = 0.0_f64;
    let mut sxx = 0.0_f64;
    let mut sxy = 0.0_f64;
    for pt in &points {
        let d = pt.barrier_depth_db as f64;
        sx += d;
        sy += pt.log_transmission;
        sxx += d * d;
        sxy += d * pt.log_transmission;
    }
    let count = points.len() as f64;
    let slope = (count * sxy - sx * sy) / (count * sxx - sx * sx);
    let fitted_kappa = -0.5 * slope;
    let kappa_rel_err = (fitted_kappa - exact_kappa).abs() / exact_kappa;
    (points, fitted_kappa, exact_kappa, kappa_rel_err)
}

#[allow(clippy::too_many_arguments)]
fn run_real_space_3d_husk_check(
    side_l: usize,
    d_max: usize,
    ticks_t: usize,
    dt: f64,
    m0: f64,
    j_lat: f64,
    j_eff: f64,
    g_coup: f64,
    m_bulk: f64,
) -> RealSpace3DHuskCheck {
    let n_d = d_max + 1;
    let husk_sites = side_l * side_l * side_l;
    let total_sites = husk_sites * n_d;
    let lam3434 = compute_lambda_3434();
    let cusp = exact_cusp_shell_ratios(d_max);
    let mut rad_hop = vec![0.0_f64; d_max];
    rad_hop[0] = -g_coup;
    for d in 1..d_max {
        rad_hop[d] = -j_eff * (cusp.ratios[d] / lam3434).sqrt();
    }

    let diag0 = m0 + 6.0 * j_lat;
    let diag_b = m_bulk + 2.0 * j_eff;
    let e_mid = 0.5 * (diag0 + diag_b);
    let diag0_shift = diag0 - e_mid;
    let diag_b_shift = diag_b - e_mid;

    let site_idx = |x: usize, y: usize, z: usize, d: usize| -> usize {
        ((x * side_l + y) * side_l + z) * n_d + d
    };

    let apply_h = |in_re: &[f64],
                   in_im: &[f64],
                   out_re: &mut [f64],
                   out_im: &mut [f64],
                   shifted: bool| {
        let d0 = if shifted { diag0_shift } else { diag0 };
        let db = if shifted { diag_b_shift } else { diag_b };
        for x in 0..side_l {
            let xp = (x + 1) % side_l;
            let xm = (x + side_l - 1) % side_l;
            for y in 0..side_l {
                let yp = (y + 1) % side_l;
                let ym = (y + side_l - 1) % side_l;
                for z in 0..side_l {
                    let zp = (z + 1) % side_l;
                    let zm = (z + side_l - 1) % side_l;
                    let base = ((x * side_l + y) * side_l + z) * n_d;
                    let mut r0 = d0 * in_re[base] + rad_hop[0] * in_re[base + 1];
                    let mut i0 = d0 * in_im[base] + rad_hop[0] * in_im[base + 1];
                    let nbrs = [
                        site_idx(xp, y, z, 0),
                        site_idx(xm, y, z, 0),
                        site_idx(x, yp, z, 0),
                        site_idx(x, ym, z, 0),
                        site_idx(x, y, zp, 0),
                        site_idx(x, y, zm, 0),
                    ];
                    for nb in nbrs {
                        r0 -= j_lat * in_re[nb];
                        i0 -= j_lat * in_im[nb];
                    }
                    out_re[base] = r0;
                    out_im[base] = i0;

                    for d in 1..=d_max {
                        let u = base + d;
                        let mut rb = db * in_re[u] + rad_hop[d - 1] * in_re[u - 1];
                        let mut ib = db * in_im[u] + rad_hop[d - 1] * in_im[u - 1];
                        if d < d_max {
                            rb += rad_hop[d] * in_re[u + 1];
                            ib += rad_hop[d] * in_im[u + 1];
                        }
                        out_re[u] = rb;
                        out_im[u] = ib;
                    }
                }
            }
        }
    };

    let mut t_re_buf = vec![0.0_f64; total_sites];
    let mut t_im_buf = vec![0.0_f64; total_sites];
    let mut h_re_buf = vec![0.0_f64; total_sites];
    let mut h_im_buf = vec![0.0_f64; total_sites];

    let step_taylor = |psi_re: &[f64],
                       psi_im: &[f64],
                       step_dt: f64,
                       order: usize,
                       t_re: &mut [f64],
                       t_im: &mut [f64],
                       h_re: &mut [f64],
                       h_im: &mut [f64]|
     -> (Vec<f64>, Vec<f64>) {
        let mut out_re = psi_re.to_vec();
        let mut out_im = psi_im.to_vec();
        t_re.copy_from_slice(psi_re);
        t_im.copy_from_slice(psi_im);
        for k in 1..=order {
            apply_h(t_re, t_im, h_re, h_im, true);
            let fac = step_dt / (k as f64);
            for i in 0..total_sites {
                let nr = h_im[i] * fac;
                let ni = -h_re[i] * fac;
                t_re[i] = nr;
                t_im[i] = ni;
                out_re[i] += nr;
                out_im[i] += ni;
            }
        }
        (out_re, out_im)
    };

    let compute_local_divergence = |psi_re: &[f64],
                                    psi_im: &[f64],
                                    div_out: &mut [f64],
                                    h_re: &mut [f64],
                                    h_im: &mut [f64]|
     -> (f64, f64) {
        apply_h(psi_re, psi_im, h_re, h_im, false);
        let mut instant_err = 0.0_f64;
        let mut max_lat_flux = 0.0_f64;
        for x in 0..side_l {
            let xp = (x + 1) % side_l;
            let xm = (x + side_l - 1) % side_l;
            for y in 0..side_l {
                let yp = (y + 1) % side_l;
                let ym = (y + side_l - 1) % side_l;
                for z in 0..side_l {
                    let zp = (z + 1) % side_l;
                    let zm = (z + side_l - 1) % side_l;
                    let base = ((x * side_l + y) * side_l + z) * n_d;
                    let pr0 = psi_re[base];
                    let pi0 = psi_im[base];
                    let drho0 = 2.0 * (pr0 * h_im[base] - pi0 * h_re[base]);
                    let nbrs = [
                        site_idx(xp, y, z, 0),
                        site_idx(xm, y, z, 0),
                        site_idx(x, yp, z, 0),
                        site_idx(x, ym, z, 0),
                        site_idx(x, y, zp, 0),
                        site_idx(x, y, zm, 0),
                    ];
                    let mut div_lat = 0.0_f64;
                    for nb in nbrs {
                        let j_link = 2.0 * j_lat * (pr0 * psi_im[nb] - pi0 * psi_re[nb]);
                        div_lat += j_link;
                        let aj = j_link.abs();
                        if aj > max_lat_flux {
                            max_lat_flux = aj;
                        }
                    }
                    let j_rad0 =
                        -2.0 * rad_hop[0] * (pr0 * psi_im[base + 1] - pi0 * psi_re[base + 1]);
                    let tot_div0 = div_lat + j_rad0;
                    div_out[base] = tot_div0;
                    let e0 = (drho0 + tot_div0).abs();
                    if e0 > instant_err {
                        instant_err = e0;
                    }

                    for d in 1..=d_max {
                        let u = base + d;
                        let pr = psi_re[u];
                        let pi = psi_im[u];
                        let drho = 2.0 * (pr * h_im[u] - pi * h_re[u]);
                        let j_in =
                            -2.0 * rad_hop[d - 1] * (psi_re[u - 1] * pi - psi_im[u - 1] * pr);
                        let j_out = if d < d_max {
                            -2.0 * rad_hop[d] * (pr * psi_im[u + 1] - pi * psi_re[u + 1])
                        } else {
                            0.0
                        };
                        let tot_div = j_out - j_in;
                        div_out[u] = tot_div;
                        let ed = (drho + tot_div).abs();
                        if ed > instant_err {
                            instant_err = ed;
                        }
                    }
                }
            }
        }
        (instant_err, max_lat_flux)
    };

    let gl_a = ((3.0 + 2.0 * (6.0_f64 / 5.0).sqrt()) / 7.0).sqrt();
    let gl_b = ((3.0 - 2.0 * (6.0_f64 / 5.0).sqrt()) / 7.0).sqrt();
    let gl_nodes = [
        0.5 - 0.5 * gl_a,
        0.5 - 0.5 * gl_b,
        0.5 + 0.5 * gl_b,
        0.5 + 0.5 * gl_a,
    ];
    let gl_wa = (18.0 - 30.0_f64.sqrt()) / 72.0;
    let gl_wb = (18.0 + 30.0_f64.sqrt()) / 72.0;
    let gl_weights = [gl_wa, gl_wb, gl_wb, gl_wa];

    let mut evolve_packet = |init_re: &[f64], init_im: &[f64]| -> (f64, f64, f64, f64, f64) {
        let mut psi_re = init_re.to_vec();
        let mut psi_im = init_im.to_vec();
        let mut max_norm_drift = 0.0_f64;
        let mut max_lat_flux = 0.0_f64;
        let mut max_inst_cont = 0.0_f64;
        let mut max_step_cont = 0.0_f64;
        let mut div_work = vec![0.0_f64; total_sites];
        let mut div_int = vec![0.0_f64; total_sites];

        for step in 0..ticks_t {
            let (inst_err, lat_flux) = compute_local_divergence(
                &psi_re,
                &psi_im,
                &mut div_work,
                &mut h_re_buf,
                &mut h_im_buf,
            );
            if inst_err > max_inst_cont {
                max_inst_cont = inst_err;
            }
            if lat_flux > max_lat_flux {
                max_lat_flux = lat_flux;
            }

            let check_step = step < 6 || step % 10 == 0;
            if check_step {
                div_int.fill(0.0);
                for q in 0..4 {
                    let (q_re, q_im) = step_taylor(
                        &psi_re,
                        &psi_im,
                        gl_nodes[q] * dt,
                        18,
                        &mut t_re_buf,
                        &mut t_im_buf,
                        &mut h_re_buf,
                        &mut h_im_buf,
                    );
                    compute_local_divergence(
                        &q_re,
                        &q_im,
                        &mut div_work,
                        &mut h_re_buf,
                        &mut h_im_buf,
                    );
                    let w = gl_weights[q] * dt;
                    for i in 0..total_sites {
                        div_int[i] += w * div_work[i];
                    }
                }
            }

            let (next_re, next_im) = step_taylor(
                &psi_re,
                &psi_im,
                dt,
                20,
                &mut t_re_buf,
                &mut t_im_buf,
                &mut h_re_buf,
                &mut h_im_buf,
            );
            if check_step {
                for i in 0..total_sites {
                    let rho_prev = psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i];
                    let rho_next = next_re[i] * next_re[i] + next_im[i] * next_im[i];
                    let err = (rho_next - rho_prev + div_int[i]).abs();
                    if err > max_step_cont {
                        max_step_cont = err;
                    }
                }
            }

            psi_re = next_re;
            psi_im = next_im;
            let mut norm_sq = 0.0_f64;
            for i in 0..total_sites {
                norm_sq += psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i];
            }
            let drift = (norm_sq - 1.0).abs();
            if drift > max_norm_drift {
                max_norm_drift = drift;
            }
        }

        let mut final_p_husk = 0.0_f64;
        for x in 0..side_l {
            for y in 0..side_l {
                for z in 0..side_l {
                    let u = site_idx(x, y, z, 0);
                    final_p_husk += psi_re[u] * psi_re[u] + psi_im[u] * psi_im[u];
                }
            }
        }
        (
            final_p_husk,
            max_norm_drift,
            max_lat_flux,
            max_inst_cont,
            max_step_cont,
        )
    };

    let mut low_re = vec![0.0_f64; total_sites];
    let mut low_im = vec![0.0_f64; total_sites];
    let mut low_norm2 = 0.0_f64;
    for x in 0..side_l {
        let ax = (2.0 * PI * (x as f64)) / (side_l as f64);
        for y in 0..side_l {
            let ay = (2.0 * PI * (y as f64)) / (side_l as f64);
            for z in 0..side_l {
                let az = (2.0 * PI * (z as f64)) / (side_l as f64);
                let re = 1.0 + 0.4 * ax.cos() + 0.3 * ay.cos() + 0.2 * az.cos();
                let im = 0.4 * ax.sin() + 0.3 * ay.sin() + 0.2 * az.sin();
                let u = site_idx(x, y, z, 0);
                low_re[u] = re;
                low_im[u] = im;
                low_norm2 += re * re + im * im;
            }
        }
    }
    let low_inv = 1.0 / low_norm2.sqrt();
    for i in 0..total_sites {
        low_re[i] *= low_inv;
        low_im[i] *= low_inv;
    }
    let (low_p, low_norm, low_lat, low_inst, low_step) = evolve_packet(&low_re, &low_im);

    let mut uv_re = vec![0.0_f64; total_sites];
    let uv_im = vec![0.0_f64; total_sites];
    let uv_amp = 1.0 / (husk_sites as f64).sqrt();
    for x in 0..side_l {
        for y in 0..side_l {
            for z in 0..side_l {
                let u = site_idx(x, y, z, 0);
                uv_re[u] = if (x + y + z) % 2 == 0 { uv_amp } else { -uv_amp };
            }
        }
    }
    let (uv_p, uv_norm, _, uv_inst, uv_step) = evolve_packet(&uv_re, &uv_im);

    RealSpace3DHuskCheck {
        side_l,
        husk_sites,
        d_max,
        total_sites,
        ticks_t,
        dt,
        low_energy_final_p_husk: low_p,
        low_energy_max_norm_drift: low_norm,
        low_energy_max_lateral_flux: low_lat,
        uv_final_p_husk: uv_p,
        uv_max_norm_drift: uv_norm,
        max_instant_continuity_err: low_inst.max(uv_inst),
        max_step_continuity_err: low_step.max(uv_step),
    }
}

#[allow(clippy::too_many_arguments)]
fn run_unitary_branching_tree_case(
    name: &str,
    branching_factor: usize,
    depth_d: usize,
    total_time_t: f64,
    dt: f64,
    j_eff: f64,
    g_coup: f64,
) -> BranchingTreeRevivalCase {
    let mut depth = vec![0usize];
    let mut parent = vec![usize::MAX];
    let mut child_start = Vec::new();
    let mut child_count = Vec::new();

    let mut queue = vec![0usize];
    for d in 0..depth_d {
        let mut next_queue = Vec::new();
        for &u in &queue {
            let start = depth.len();
            while child_start.len() <= u {
                child_start.push(0);
                child_count.push(0);
            }
            child_start[u] = start;
            child_count[u] = branching_factor;
            for _ in 0..branching_factor {
                let id = depth.len();
                depth.push(d + 1);
                parent.push(u);
                next_queue.push(id);
            }
        }
        queue = next_queue;
    }
    let n = depth.len();
    while child_start.len() < n {
        child_start.push(0);
        child_count.push(0);
    }

    let phi_golden = 0.5 * (5.0_f64.sqrt() - 1.0);
    let mut diag_shift = vec![0.0_f64; n];
    for (i, slot) in diag_shift.iter_mut().enumerate().skip(1) {
        let frac = ((i as f64) * phi_golden) % 1.0;
        *slot = 0.35 * (2.0 * PI * frac).cos();
    }
    let hop0 = -g_coup / (branching_factor as f64).sqrt();
    let hop_b = -j_eff / (branching_factor as f64).sqrt();

    let apply_h = |in_re: &[f64], in_im: &[f64], out_re: &mut [f64], out_im: &mut [f64]| {
        for i in 0..n {
            let di = diag_shift[i];
            let mut r = di * in_re[i];
            let mut im = di * in_im[i];
            let p = parent[i];
            let dep = depth[i];
            if p != usize::MAX {
                let h = if dep == 1 { hop0 } else { hop_b };
                r += h * in_re[p];
                im += h * in_im[p];
            }
            let c_cnt = child_count[i];
            if c_cnt > 0 {
                let c_st = child_start[i];
                let h = if dep == 0 { hop0 } else { hop_b };
                for k in 0..c_cnt {
                    let c = c_st + k;
                    r += h * in_re[c];
                    im += h * in_im[c];
                }
            }
            out_re[i] = r;
            out_im[i] = im;
        }
    };

    let mut t_re_buf = vec![0.0_f64; n];
    let mut t_im_buf = vec![0.0_f64; n];
    let mut h_re_buf = vec![0.0_f64; n];
    let mut h_im_buf = vec![0.0_f64; n];

    let mut psi_re = vec![0.0_f64; n];
    let mut psi_im = vec![0.0_f64; n];
    psi_re[0] = 1.0;

    let steps = (total_time_t / dt).round() as usize;
    let wall_reflection_time = (2.0 * (depth_d as f64)) / (2.0 * j_eff);
    let mut max_norm_drift = 0.0_f64;
    let mut max_post_refl_revival = 0.0_f64;
    let mut sum_post_refl = 0.0_f64;
    let mut post_count = 0usize;

    for s in 1..=steps {
        let mut out_re = psi_re.clone();
        let mut out_im = psi_im.clone();
        t_re_buf.copy_from_slice(&psi_re);
        t_im_buf.copy_from_slice(&psi_im);
        for k in 1..=18 {
            apply_h(&t_re_buf, &t_im_buf, &mut h_re_buf, &mut h_im_buf);
            let fac = dt / (k as f64);
            for i in 0..n {
                let nr = h_im_buf[i] * fac;
                let ni = -h_re_buf[i] * fac;
                t_re_buf[i] = nr;
                t_im_buf[i] = ni;
                out_re[i] += nr;
                out_im[i] += ni;
            }
        }
        psi_re = out_re;
        psi_im = out_im;

        let mut norm_sq = 0.0_f64;
        for i in 0..n {
            norm_sq += psi_re[i] * psi_re[i] + psi_im[i] * psi_im[i];
        }
        let drift = (norm_sq - 1.0).abs();
        if drift > max_norm_drift {
            max_norm_drift = drift;
        }

        let t = (s as f64) * dt;
        let p0 = psi_re[0] * psi_re[0] + psi_im[0] * psi_im[0];
        if t >= wall_reflection_time + 4.0 {
            if p0 > max_post_refl_revival {
                max_post_refl_revival = p0;
            }
            sum_post_refl += p0;
            post_count += 1;
        }
    }

    BranchingTreeRevivalCase {
        name: name.to_string(),
        branching_factor,
        depth_d,
        total_sites: n,
        total_time_t,
        wall_reflection_time,
        max_norm_drift,
        max_post_refl_revival,
        mean_post_refl_revival: if post_count > 0 {
            sum_post_refl / (post_count as f64)
        } else {
            0.0
        },
    }
}

fn run_branching_tree_revival_comparison(full: bool) -> BranchingTreeRevivalReport {
    let total_time_t = if full { 60.0 } else { 40.0 };
    let dt = 0.2;
    let j_eff = 0.5;
    let g_coup = 0.35;

    let tree_b3_d5 = run_unitary_branching_tree_case(
        "phased_branching_tree_b3_d5",
        3,
        5,
        total_time_t,
        dt,
        j_eff,
        g_coup,
    );
    let flat_b1_d5 = run_unitary_branching_tree_case(
        "equal_depth_flat_1d_chain_d5",
        1,
        5,
        total_time_t,
        dt,
        j_eff,
        g_coup,
    );
    let tree_b18_d2 = run_unitary_branching_tree_case(
        "phased_3434_branching_tree_b18_d2",
        18,
        2,
        total_time_t,
        dt,
        j_eff,
        g_coup,
    );
    let flat_b1_d2 = run_unitary_branching_tree_case(
        "equal_depth_flat_1d_chain_d2",
        1,
        2,
        total_time_t,
        dt,
        j_eff,
        g_coup,
    );

    let b3_d5_peak_suppression_ratio =
        flat_b1_d5.max_post_refl_revival / tree_b3_d5.max_post_refl_revival.max(1e-15);
    let b3_d5_mean_suppression_ratio =
        flat_b1_d5.mean_post_refl_revival / tree_b3_d5.mean_post_refl_revival.max(1e-15);
    let b18_d2_peak_suppression_ratio =
        flat_b1_d2.max_post_refl_revival / tree_b18_d2.max_post_refl_revival.max(1e-15);
    let b18_d2_mean_suppression_ratio =
        flat_b1_d2.mean_post_refl_revival / tree_b18_d2.mean_post_refl_revival.max(1e-15);

    BranchingTreeRevivalReport {
        tree_b3_d5,
        flat_b1_d5,
        b3_d5_peak_suppression_ratio,
        b3_d5_mean_suppression_ratio,
        tree_b18_d2,
        flat_b1_d2,
        b18_d2_peak_suppression_ratio,
        b18_d2_mean_suppression_ratio,
    }
}

fn run_part1_confinement(full: bool) -> Part1ConfinementReport {
    let ticks_t = if full { 100 } else { 50 };
    let d_max = if full { 72 } else { 44 };
    let dt = 0.5;
    let m0 = 0.8;
    let j_lat = 0.55;
    let j_eff = 0.5;
    let g_coup = 0.20;
    let m_bulk = 6.0;

    let cusp_info = exact_cusp_shell_ratios(d_max);
    let bound_matter = run_radial_confinement_evolution(
        "bound_matter_subgap",
        d_max,
        ticks_t,
        dt,
        m0,
        j_lat,
        j_eff,
        g_coup,
        m_bulk,
        [0.0, 0.0, 0.0],
    );
    let uv_radiation = run_radial_confinement_evolution(
        "uv_radiation_continuum",
        d_max,
        ticks_t,
        dt,
        m0,
        j_lat,
        j_eff,
        g_coup,
        m_bulk,
        [PI, PI, PI],
    );
    let ungapped_control = run_radial_confinement_evolution(
        "ungapped_negative_control",
        d_max,
        ticks_t,
        dt,
        m0,
        j_lat,
        j_eff,
        g_coup,
        0.0,
        [0.0, 0.0, 0.0],
    );
    let real_space_3d_husk = run_real_space_3d_husk_check(
        4,
        if full { 10 } else { 8 },
        60,
        0.2,
        m0,
        j_lat,
        j_eff,
        0.28,
        m_bulk,
    );
    let branching_tree_revival = run_branching_tree_revival_comparison(full);

    let (tunneling_points, tunneling_fitted_kappa, tunneling_exact_kappa, tunneling_kappa_rel_err) =
        compute_finite_barrier_tunneling(&[2, 4, 6, 8, 12], m0, m_bulk, j_eff);

    let proton_lifetime_sec: f64 = 2.4e34 * 365.25 * 86400.0;
    let nuclear_attempt_rate_hz: f64 = 1.0e23;
    let planck_attempt_rate_hz: f64 = 1.854858e43;
    let min_kappa_db_nuclear = 0.5 * (nuclear_attempt_rate_hz * proton_lifetime_sec).ln();
    let min_kappa_db_planck = 0.5 * (planck_attempt_rate_hz * proton_lifetime_sec).ln();

    Part1ConfinementReport {
        exact_initial_cusp_shells: cusp_info.initial_shells,
        cusp_branching_ge_18: cusp_info.all_ge_18,
        bound_matter,
        uv_radiation,
        ungapped_control,
        real_space_3d_husk,
        branching_tree_revival,
        tunneling_points,
        tunneling_fitted_kappa,
        tunneling_exact_kappa,
        tunneling_kappa_rel_err,
        proton_stability: ProtonStabilityThreshold {
            nuclear_attempt_rate_hz,
            planck_attempt_rate_hz,
            proton_lifetime_sec,
            min_kappa_db_nuclear,
            min_kappa_db_planck,
            min_shells_nuclear_at_kappa: (min_kappa_db_nuclear / tunneling_exact_kappa).ceil()
                as usize,
            min_shells_planck_at_kappa: (min_kappa_db_planck / tunneling_exact_kappa).ceil()
                as usize,
        },
    }
}

// =================================================================================================
// PART 2: 4+1D DOMAIN-WALL FERMION CHIRALITY INVERSION & GENUINE AdS_5 RANDALL-SUNDRUM GRAVITONS
// =================================================================================================

#[derive(Clone, Copy)]
enum FermionProfile {
    Kink,
    AntiKink,
    ConstantNegative,
    ConstantPositive,
}

struct DomainWallFermionReport {
    name: String,
    d_max: usize,
    matrix_dim: usize,
    eigen_residual: f64,
    orthogonality_error: f64,
    zero_mode_energy_abs: f64,
    zero_mode_chirality: f64,
    zero_mode_husk_fraction_le3: f64,
    plus_chirality_husk_norm: f64,
    minus_chirality_husk_norm: f64,
    first_kk_mass: f64,
    bound_mode_present: bool,
}

struct ConstantMassControlReport {
    d_max: usize,
    open_boundary_husk_fraction_le3: f64,
    periodic_min_abs_energy: f64,
    periodic_exact_gap: f64,
    periodic_eigen_residual: f64,
}

struct AdS5GravitonReport {
    name: String,
    grid_points: usize,
    dy: f64,
    y_c: f64,
    k_warp: f64,
    k_yc: f64,
    eigen_residual: f64,
    orthogonality_error: f64,
    lambda0_abs: f64,
    u0_uniformity_err: f64,
    v0_brane_weight: f64,
    completeness_err: f64,
    kk_masses_first6: Vec<f64>,
    first_kk_mass: f64,
    second_kk_mass: f64,
    rs1_bessel_x1: f64,
    rs1_bessel_x2: f64,
    exact_zero_mode_norm_integral: f64,
    discrete_mass_integral_sum: f64,
}

struct GravityCrossoverPoint {
    k_times_r: f64,
    radius: f64,
    potential: f64,
    force: f64,
    potential_slope: f64,
    force_slope: f64,
    delta_v_over_v0: f64,
    c_rs2_effective: f64,
    flat_control_delta_v: f64,
}

struct TorsionBalanceAudit {
    r_exp_um: f64,
    rs2_min_k_mev: f64,
    rs2_test_k_inv_um: f64,
    rs2_test_k_mev: f64,
    rs2_delta_v_at_50um: f64,
    rs2_effective_coeff_at_kr20: f64,
    k_ew_depth: i32,
    rs1_uv_scale_input_gev: f64,
    rs1_solved_bessel_x1: f64,
    rs1_bare_warp_scale_tev: f64,
    rs1_m_kk1_tev: f64,
    rs1_x1_at_50um: f64,
    rs1_log10_delta_yuk_at_50um: f64,
    rs1_delta_yuk_at_50um: f64,
    flat_1mm_control_delta_v: f64,
}

struct Part2LocalizationReport {
    d_max_cell: usize,
    kink_fermion: DomainWallFermionReport,
    anti_kink_fermion: DomainWallFermionReport,
    constant_negative_mass_control: DomainWallFermionReport,
    constant_mass_control: ConstantMassControlReport,
    rs1_throat_sweep: Vec<AdS5GravitonReport>,
    rs2_large_throat_operator: AdS5GravitonReport,
    flat_unwarped_control: AdS5GravitonReport,
    gravity_crossover: Vec<GravityCrossoverPoint>,
    uv_short_distance_force_slope: f64,
    uv_peak_4d_bulk_force_slope: f64,
    uv_short_distance_potential_slope: f64,
    ir_macro_force_slope: f64,
    ir_macro_potential_slope: f64,
    rs2_asymptotic_coeff_c: f64,
    torsion_balance: TorsionBalanceAudit,
}

fn run_domain_wall_fermion_case(
    name: &str,
    d_max: usize,
    m0: f64,
    width_w: f64,
    profile: FermionProfile,
) -> DomainWallFermionReport {
    let num_verts = 2 * d_max + 1;
    let num_links = num_verts - 1;
    let dim = num_verts + num_links;
    let diag = vec![0.0_f64; dim];
    let mut sub = vec![0.0_f64; dim - 1];

    for l in 0..num_links {
        let z_mid = (l as f64) - (d_max as f64) + 0.5;
        let m_val = match profile {
            FermionProfile::Kink => m0 * (z_mid / width_w).tanh(),
            FermionProfile::AntiKink => -m0 * (z_mid / width_w).tanh(),
            FermionProfile::ConstantNegative => -m0,
            FermionProfile::ConstantPositive => m0,
        };
        sub[2 * l] = -(-0.5 * m_val).exp();
        sub[2 * l + 1] = (0.5 * m_val).exp();
    }

    let eig = diagonalize_sym_tridiagonal(&diag, &sub);

    let mut first_kk_mass = f64::INFINITY;
    let mut min_abs_all = f64::INFINITY;
    let mut best_plus_husk = 0.0_f64;
    let mut best_plus_res = f64::INFINITY;
    let mut best_minus_husk = 0.0_f64;
    let mut best_minus_res = f64::INFINITY;

    for col in 0..dim {
        let abs_ev = eig.eigenvalues[col].abs();
        if abs_ev < min_abs_all {
            min_abs_all = abs_ev;
        }
        if abs_ev >= 1e-6 {
            if abs_ev < first_kk_mass {
                first_kk_mass = abs_ev;
            }
            continue;
        }

        let mut p_norm2 = 0.0_f64;
        let mut m_norm2 = 0.0_f64;
        for (idx, row) in eig.eigenvectors.iter().enumerate().take(dim) {
            let val = row[col];
            if idx % 2 == 0 {
                p_norm2 += val * val;
            } else {
                m_norm2 += val * val;
            }
        }

        if p_norm2 > 1e-12 {
            let inv = 1.0 / p_norm2.sqrt();
            let mut husk = 0.0_f64;
            for v in 0..num_verts {
                let val = eig.eigenvectors[2 * v][col] * inv;
                let z = (v as isize) - (d_max as isize);
                if z.abs() <= 3 {
                    husk += val * val;
                }
            }
            let mut res2 = 0.0_f64;
            for l in 0..num_links {
                let qv = sub[2 * l] * (eig.eigenvectors[2 * l][col] * inv)
                    + sub[2 * l + 1] * (eig.eigenvectors[2 * l + 2][col] * inv);
                res2 += qv * qv;
            }
            if husk > best_plus_husk {
                best_plus_husk = husk;
                best_plus_res = res2.sqrt();
            }
        }

        if m_norm2 > 1e-12 {
            let inv = 1.0 / m_norm2.sqrt();
            let mut husk = 0.0_f64;
            for l in 0..num_links {
                let val = eig.eigenvectors[2 * l + 1][col] * inv;
                let z_mid = (l as f64) - (d_max as f64) + 0.5;
                if z_mid.abs() <= 3.5 {
                    husk += val * val;
                }
            }
            let mut res2 = 0.0_f64;
            for v in 0..num_verts {
                let mut qtv = 0.0_f64;
                if v > 0 {
                    qtv += sub[2 * (v - 1) + 1] * (eig.eigenvectors[2 * (v - 1) + 1][col] * inv);
                }
                if v < num_links {
                    qtv += sub[2 * v] * (eig.eigenvectors[2 * v + 1][col] * inv);
                }
                res2 += qtv * qtv;
            }
            if husk > best_minus_husk {
                best_minus_husk = husk;
                best_minus_res = res2.sqrt();
            }
        }
    }

    let plus_bound = best_plus_husk > 0.99 && best_plus_res < 1e-10;
    let minus_bound = best_minus_husk > 0.99 && best_minus_res < 1e-10;

    let (zero_mode_energy_abs, zero_mode_chirality, zero_mode_husk_fraction_le3) =
        if plus_bound && !minus_bound {
            (best_plus_res, 1.0, best_plus_husk)
        } else if minus_bound && !plus_bound {
            (best_minus_res, -1.0, best_minus_husk)
        } else if best_plus_husk >= best_minus_husk && best_plus_res.is_finite() {
            (best_plus_res, 1.0, best_plus_husk)
        } else {
            (min_abs_all, 0.0, best_plus_husk.max(best_minus_husk))
        };

    DomainWallFermionReport {
        name: name.to_string(),
        d_max,
        matrix_dim: dim,
        eigen_residual: eig.eigen_residual,
        orthogonality_error: eig.orthogonality_error,
        zero_mode_energy_abs,
        zero_mode_chirality,
        zero_mode_husk_fraction_le3,
        plus_chirality_husk_norm: best_plus_husk,
        minus_chirality_husk_norm: best_minus_husk,
        first_kk_mass,
        bound_mode_present: plus_bound || minus_bound,
    }
}

fn run_constant_mass_fermion_control(d_max: usize, m0: f64) -> ConstantMassControlReport {
    let open_rep = run_domain_wall_fermion_case(
        "constant_open",
        d_max,
        m0,
        1.0,
        FermionProfile::ConstantPositive,
    );
    let m = 2 * d_max + 1;
    let a = (0.5 * m0).exp();
    let b = (-0.5 * m0).exp();
    let diag_val = a * a + b * b;
    let mut qtq = vec![vec![0.0_f64; m]; m];
    for j in 0..m {
        qtq[j][j] = diag_val;
        qtq[j][(j + 1) % m] = -1.0;
        qtq[j][(j + m - 1) % m] = -1.0;
    }
    let eig = diagonalize_dense_symmetric(&qtq, 120);
    let min_eval = eig.eigenvalues[0].max(0.0);
    let periodic_min_abs_energy = min_eval.sqrt();
    let periodic_exact_gap = 2.0 * (0.5 * m0.abs()).sinh();

    ConstantMassControlReport {
        d_max,
        open_boundary_husk_fraction_le3: open_rep.zero_mode_husk_fraction_le3,
        periodic_min_abs_energy,
        periodic_exact_gap,
        periodic_eigen_residual: eig.eigen_residual,
    }
}

fn run_ads5_graviton_eigenproblem(
    name: &str,
    steps_n: usize,
    k_warp: f64,
    y_c: f64,
) -> (AdS5GravitonReport, Vec<f64>, Vec<f64>) {
    let n = steps_n + 1;
    let dy = y_c / (steps_n as f64);
    let mut mass_diag = Vec::with_capacity(n);
    let mut discrete_mass_integral_sum = 0.0_f64;

    for j in 0..n {
        let a = (((j as f64) - 0.5) * dy).max(0.0);
        let b = (((j as f64) + 0.5) * dy).min(y_c);
        let mj = if k_warp > 1e-12 {
            ((-2.0 * k_warp * a).exp() - (-2.0 * k_warp * b).exp()) / (2.0 * k_warp)
        } else {
            b - a
        };
        mass_diag.push(mj);
        discrete_mass_integral_sum += mj;
    }

    let dim_b = 2 * steps_n + 1;
    let diag_b = vec![0.0_f64; dim_b];
    let mut sub_b = vec![0.0_f64; dim_b - 1];
    let mut max_entry = 1.0_f64;
    for j in 0..steps_n {
        let g_j = (-4.0 * k_warp * ((j as f64) + 0.5) * dy).exp() / dy;
        let beta_j = (g_j / mass_diag[j]).sqrt();
        let alpha_j = (g_j / mass_diag[j + 1]).sqrt();
        sub_b[2 * j] = -beta_j;
        sub_b[2 * j + 1] = alpha_j;
        if beta_j > max_entry {
            max_entry = beta_j;
        }
        if alpha_j > max_entry {
            max_entry = alpha_j;
        }
    }

    let eig_b = diagonalize_sym_tridiagonal(&diag_b, &sub_b);

    let mut kk_masses = Vec::with_capacity(n);
    let mut v0_brane_weights = Vec::with_capacity(n);
    let mut v_mat = vec![vec![0.0_f64; n]; n];

    let zero_col = steps_n;
    let sigma0 = eig_b.eigenvalues[zero_col];
    let lambda0_abs = sigma0 * sigma0;
    kk_masses.push(sigma0.abs());
    for j in 0..n {
        v_mat[j][0] = eig_b.eigenvectors[2 * j][zero_col];
    }
    let v00 = v_mat[0][0];
    v0_brane_weights.push(v00 * v00);

    let u0_at_0 = v00 / mass_diag[0].sqrt();
    let mut u0_uniformity_err = 0.0_f64;
    for j in 0..n {
        let u0j = v_mat[j][0] / mass_diag[j].sqrt();
        let rel = (u0j - u0_at_0).abs() / u0_at_0.abs().max(1e-15);
        if rel > u0_uniformity_err {
            u0_uniformity_err = rel;
        }
    }

    for mode_idx in 1..n {
        let col_b = steps_n + mode_idx;
        let sigma = eig_b.eigenvalues[col_b].abs();
        kk_masses.push(sigma);
        let mut norm2 = 0.0_f64;
        for j in 0..n {
            let val = eig_b.eigenvectors[2 * j][col_b];
            norm2 += val * val;
        }
        let inv_norm = 1.0 / norm2.sqrt();
        for j in 0..n {
            v_mat[j][mode_idx] = eig_b.eigenvectors[2 * j][col_b] * inv_norm;
        }
        let p0 = v_mat[0][mode_idx];
        v0_brane_weights.push(p0 * p0);
    }

    let completeness_sum: f64 = v0_brane_weights.iter().sum();
    let mut orth_err2 = 0.0_f64;
    for a in 0..n {
        for b in a..n {
            let mut dot = 0.0_f64;
            for row in v_mat.iter().take(n) {
                dot += row[a] * row[b];
            }
            let err = dot - if a == b { 1.0 } else { 0.0 };
            orth_err2 += if a == b { err * err } else { 2.0 * err * err };
        }
    }

    let rel_eig_residual = eig_b.eigen_residual / (max_entry * (dim_b as f64).sqrt());
    let exact_zero_mode_norm_integral = if k_warp > 1e-12 {
        (1.0 - (-2.0 * k_warp * y_c).exp()) / (2.0 * k_warp)
    } else {
        y_c
    };
    let k_yc = k_warp * y_c;
    let first_kk_mass = if n > 1 { kk_masses[1] } else { 0.0 };
    let second_kk_mass = if n > 2 { kk_masses[2] } else { 0.0 };
    let redshift_scale = if k_warp > 1e-12 {
        k_warp * (-k_yc).exp()
    } else {
        0.0
    };
    let rs1_bessel_x1 = if redshift_scale > 0.0 {
        first_kk_mass / redshift_scale
    } else {
        0.0
    };
    let rs1_bessel_x2 = if redshift_scale > 0.0 {
        second_kk_mass / redshift_scale
    } else {
        0.0
    };

    let mut kk_masses_first6 = Vec::new();
    for &m in kk_masses.iter().skip(1).take(6) {
        kk_masses_first6.push(m);
    }

    let report = AdS5GravitonReport {
        name: name.to_string(),
        grid_points: n,
        dy,
        y_c,
        k_warp,
        k_yc,
        eigen_residual: rel_eig_residual,
        orthogonality_error: orth_err2.sqrt(),
        lambda0_abs,
        u0_uniformity_err,
        v0_brane_weight: v0_brane_weights[0],
        completeness_err: (completeness_sum - 1.0).abs(),
        kk_masses_first6,
        first_kk_mass,
        second_kk_mass,
        rs1_bessel_x1,
        rs1_bessel_x2,
        exact_zero_mode_norm_integral,
        discrete_mass_integral_sum,
    };

    (report, kk_masses, v0_brane_weights)
}

fn evaluate_kk_static_gravity(
    kk_masses: &[f64],
    v0_brane_weights: &[f64],
    r: f64,
) -> (f64, f64, f64, f64, f64) {
    let w0 = v0_brane_weights[0];
    let mut s0 = w0;
    let mut s1 = 0.0_f64;
    let mut s2 = 0.0_f64;
    let mut yuk_sum = 0.0_f64;

    for n in 1..kk_masses.len() {
        let mr = kk_masses[n] * r;
        if mr > 700.0 {
            continue;
        }
        let we = v0_brane_weights[n] * (-mr).exp();
        s0 += we;
        s1 += we * mr;
        s2 += we * mr * mr;
        yuk_sum += we;
    }

    let potential = -s0 / (w0 * r);
    let force = (s0 + s1) / (w0 * r * r);
    let potential_slope = -(s0 + s1) / s0;
    let force_slope = -(2.0 * s0 + 2.0 * s1 + s2) / (s0 + s1);
    let delta_v_over_v0 = yuk_sum / w0;
    (potential, force, potential_slope, force_slope, delta_v_over_v0)
}

fn run_part2_localization(full: bool) -> Part2LocalizationReport {
    let d_max_cell = if full { 24 } else { 14 };
    let m0_fermion = 2.0;
    let width_w = 1.0;

    let kink_fermion = run_domain_wall_fermion_case(
        "rubakov_shaposhnikov_kink",
        d_max_cell,
        m0_fermion,
        width_w,
        FermionProfile::Kink,
    );
    let anti_kink_fermion = run_domain_wall_fermion_case(
        "rubakov_shaposhnikov_anti_kink",
        d_max_cell,
        m0_fermion,
        width_w,
        FermionProfile::AntiKink,
    );
    let constant_negative_mass_control = run_domain_wall_fermion_case(
        "constant_negative_mass_control",
        d_max_cell,
        m0_fermion,
        width_w,
        FermionProfile::ConstantNegative,
    );
    let constant_mass_control = run_constant_mass_fermion_control(d_max_cell, m0_fermion);

    let lam_r = lambda_r();
    let k_warp = lam_r.ln();

    let rs1_steps = if full { 160 } else { 120 };
    let rs1_kyc_values = [2.0_f64, 3.0, 4.0, 5.0];
    let mut rs1_throat_sweep = Vec::with_capacity(rs1_kyc_values.len());
    let mut rs1_at5_weights: Vec<f64> = Vec::new();
    let mut rs1_solved_bessel_x1 = 0.0_f64;
    for &k_yc in &rs1_kyc_values {
        let label = format!("ads5_rs1_kyc_{:.0}", k_yc);
        let (rep, _, weights) = run_ads5_graviton_eigenproblem(&label, rs1_steps, k_warp, k_yc / k_warp);
        if (k_yc - 5.0).abs() < 1e-9 {
            rs1_solved_bessel_x1 = rep.rs1_bessel_x1;
            rs1_at5_weights = weights;
        }
        rs1_throat_sweep.push(rep);
    }

    let rs2_steps = if full { 200 } else { 150 };
    let rs2_kyc = if full { 6.0 } else { 5.5 };
    let rs2_yc = rs2_kyc / k_warp;
    let (rs2_large_throat_operator, rs2_kk, rs2_weights) =
        run_ads5_graviton_eigenproblem("ads5_rs2_large_throat", rs2_steps, k_warp, rs2_yc);
    let (flat_unwarped_control, flat_kk, flat_weights) =
        run_ads5_graviton_eigenproblem("unwarped_flat_5d_control", rs2_steps, 0.0, rs2_yc);

    let kr_grid = [0.05, 0.1, 0.2, 0.5, 1.0, 2.0, 5.0, 10.0, 15.0, 20.0, 30.0];
    let mut gravity_crossover = Vec::with_capacity(kr_grid.len());
    for &kr in &kr_grid {
        let r = kr / k_warp;
        let (potential, force, potential_slope, force_slope, delta_v_over_v0) =
            evaluate_kk_static_gravity(&rs2_kk, &rs2_weights, r);
        let (_, _, _, _, flat_control_delta_v) =
            evaluate_kk_static_gravity(&flat_kk, &flat_weights, r);
        gravity_crossover.push(GravityCrossoverPoint {
            k_times_r: kr,
            radius: r,
            potential,
            force,
            potential_slope,
            force_slope,
            delta_v_over_v0,
            c_rs2_effective: delta_v_over_v0 * kr * kr,
            flat_control_delta_v,
        });
    }

    let uv_short_distance_force_slope = gravity_crossover[0].force_slope;
    let uv_short_distance_potential_slope = gravity_crossover[0].potential_slope;
    let ir_macro_force_slope = gravity_crossover[gravity_crossover.len() - 1].force_slope;
    let ir_macro_potential_slope = gravity_crossover[gravity_crossover.len() - 1].potential_slope;
    let rs2_asymptotic_coeff_c = gravity_crossover[gravity_crossover.len() - 1].c_rs2_effective;
    let mut uv_peak_4d_bulk_force_slope = uv_short_distance_force_slope;
    for pt in &gravity_crossover {
        if pt.force_slope < uv_peak_4d_bulk_force_slope {
            uv_peak_4d_bulk_force_slope = pt.force_slope;
        }
    }

    let r_exp_um = 50.0;
    let rs2_min_k_mev = HBAR_C_MEV_UM / r_exp_um;
    let rs2_test_k_inv_um = 5.0;
    let rs2_test_k_mev = HBAR_C_MEV_UM / rs2_test_k_inv_um;
    let rs2_delta_v_at_50um = gravity_crossover[7].delta_v_over_v0;
    let rs2_effective_coeff_at_kr20 = gravity_crossover[9].c_rs2_effective;

    let rs1_bare_warp_scale_gev = M_PL_RED_GEV * lam_r.powi(-K_EW_DEPTH);
    let rs1_bare_warp_scale_tev = rs1_bare_warp_scale_gev / 1e3;
    let rs1_m_kk1_gev = rs1_solved_bessel_x1 * rs1_bare_warp_scale_gev;
    let rs1_m_kk1_tev = rs1_m_kk1_gev / 1e3;
    let rs1_m_kk1_mev = rs1_m_kk1_gev * 1e12;
    let rs1_x1_at_50um = (rs1_m_kk1_mev * r_exp_um) / HBAR_C_MEV_UM;
    let rs1_alpha1 = rs1_at5_weights[1] / rs1_at5_weights[0];
    let rs1_log10_delta_yuk_at_50um = (rs1_alpha1.ln() - rs1_x1_at_50um) / LN_10;
    let rs1_delta_yuk_at_50um = if rs1_x1_at_50um > 700.0 {
        0.0
    } else {
        rs1_alpha1 * (-rs1_x1_at_50um).exp()
    };

    let flat_r_physical = (r_exp_um / 1000.0) * flat_unwarped_control.y_c;
    let (_, _, _, _, flat_1mm_control_delta_v) =
        evaluate_kk_static_gravity(&flat_kk, &flat_weights, flat_r_physical);

    Part2LocalizationReport {
        d_max_cell,
        kink_fermion,
        anti_kink_fermion,
        constant_negative_mass_control,
        constant_mass_control,
        rs1_throat_sweep,
        rs2_large_throat_operator,
        flat_unwarped_control,
        gravity_crossover,
        uv_short_distance_force_slope,
        uv_peak_4d_bulk_force_slope,
        uv_short_distance_potential_slope,
        ir_macro_force_slope,
        ir_macro_potential_slope,
        rs2_asymptotic_coeff_c,
        torsion_balance: TorsionBalanceAudit {
            r_exp_um,
            rs2_min_k_mev,
            rs2_test_k_inv_um,
            rs2_test_k_mev,
            rs2_delta_v_at_50um,
            rs2_effective_coeff_at_kr20,
            k_ew_depth: K_EW_DEPTH,
            rs1_uv_scale_input_gev: M_PL_RED_GEV,
            rs1_solved_bessel_x1,
            rs1_bare_warp_scale_tev,
            rs1_m_kk1_tev,
            rs1_x1_at_50um,
            rs1_log10_delta_yuk_at_50um,
            rs1_delta_yuk_at_50um,
            flat_1mm_control_delta_v,
        },
    }
}

// =================================================================================================
// PART 3: SPATIAL O+(4,1) VS SPACETIME SO+(3,1) SEPARATION AND TRAPPED 3D HUSK DISPERSION
// =================================================================================================

struct SymmetrySeparationReport {
    eta41_trace: i32,
    eta13_trace: i32,
    o41_radial_warp_isometry_err: f64,
    o41_radial_warp_positive_sheet: f64,
    o41_spatial_rotation_isometry_err: f64,
    o41_reflection_isometry_err: f64,
    o41_reflection_det: f64,
    so31_boost_isometry_err: f64,
    so31_boost_det: f64,
    so31_boost_orthochronous_00: f64,
    so31_light_cone_err: f64,
    so31_block5_isometry_err: f64,
    so31_block5_det: f64,
    so31_fixes_radial_error: f64,
    cross_metric_conflation_err: f64,
    kk_mass_shell_invariance_err: f64,
}

struct DispersionAnisotropyRow {
    k_mag: f64,
    omega0_axis_100: f64,
    omega0_diag_111: f64,
    d4_anisotropy_rel: f64,
    cubic_anisotropy_rel: f64,
    anisotropy_suppression_ratio: f64,
    omega1_axis_100: f64,
    omega1_mass_shell_err: f64,
    omega1_group_vel_axis_100: f64,
}

struct Part3SymmetryAndDispersionReport {
    symmetry: SymmetrySeparationReport,
    dispersion_rows: Vec<DispersionAnisotropyRow>,
    d4_anisotropy_scaling_exp: f64,
    cubic_anisotropy_scaling_exp: f64,
    m_kk1_used: f64,
}

fn mat_mul(a: &[Vec<f64>], b: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut out = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            let mut s = 0.0_f64;
            for k in 0..n {
                s += a[i][k] * b[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat_transpose(a: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut out = vec![vec![0.0_f64; n]; n];
    for i in 0..n {
        for j in 0..n {
            out[j][i] = a[i][j];
        }
    }
    out
}

fn frob_diff(a: &[Vec<f64>], b: &[Vec<f64>]) -> f64 {
    let n = a.len();
    let mut s = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let d = a[i][j] - b[i][j];
            s += d * d;
        }
    }
    s.sqrt()
}

fn diag_matrix(vals: &[f64]) -> Vec<Vec<f64>> {
    let n = vals.len();
    let mut m = vec![vec![0.0_f64; n]; n];
    for (i, &val) in vals.iter().enumerate() {
        m[i][i] = val;
    }
    m
}

fn mat_det_small(a: &[Vec<f64>]) -> f64 {
    let n = a.len();
    let mut m = a.to_vec();
    let mut det = 1.0_f64;
    for col in 0..n {
        let mut piv = col;
        for r in (col + 1)..n {
            if m[r][col].abs() > m[piv][col].abs() {
                piv = r;
            }
        }
        if piv != col {
            m.swap(col, piv);
            det = -det;
        }
        let d = m[col][col];
        det *= d;
        if d.abs() < 1e-15 {
            return 0.0;
        }
        for r in (col + 1)..n {
            let f = m[r][col] / d;
            for c in (col + 1)..n {
                m[r][c] -= f * m[col][c];
            }
        }
    }
    det
}

fn mat_vec_mul(a: &[Vec<f64>], v: &[f64]) -> Vec<f64> {
    let n = a.len();
    let mut out = vec![0.0_f64; n];
    for i in 0..n {
        let mut s = 0.0_f64;
        for j in 0..n {
            s += a[i][j] * v[j];
        }
        out[i] = s;
    }
    out
}

fn mat_trace(a: &[Vec<f64>]) -> i32 {
    let mut s = 0.0_f64;
    for (i, row) in a.iter().enumerate() {
        s += row[i];
    }
    s.round() as i32
}

fn build_d4_roots() -> Vec<[f64; 4]> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for si in [-1.0_f64, 1.0_f64] {
                for sj in [-1.0_f64, 1.0_f64] {
                    let mut v = [0.0_f64; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    roots
}

fn d4_projected_symbol(roots: &[[f64; 4]], k: [f64; 3]) -> f64 {
    let mut sum = 0.0_f64;
    for r in roots {
        let dot = k[0] * r[0] + k[1] * r[1] + k[2] * r[2];
        sum += 1.0 - dot.cos();
    }
    sum / 6.0
}

fn cubic_symbol(k: [f64; 3]) -> f64 {
    2.0 * (3.0 - k[0].cos() - k[1].cos() - k[2].cos())
}

fn run_part3_symmetry_and_dispersion(m_kk1: f64) -> Part3SymmetryAndDispersionReport {
    let eta41 = diag_matrix(&[1.0, 1.0, 1.0, 1.0, -1.0]);
    let eta13 = diag_matrix(&[-1.0, 1.0, 1.0, 1.0]);

    let ch_xi = 3.0_f64;
    let sh_xi = 2.0 * SQRT_2;
    let b41_warp = vec![
        vec![1.0, 0.0, 0.0, 0.0, 0.0],
        vec![0.0, 1.0, 0.0, 0.0, 0.0],
        vec![0.0, 0.0, 1.0, 0.0, 0.0],
        vec![0.0, 0.0, 0.0, ch_xi, sh_xi],
        vec![0.0, 0.0, 0.0, sh_xi, ch_xi],
    ];
    let o41_radial_warp_isometry_err =
        frob_diff(&mat_mul(&mat_mul(&mat_transpose(&b41_warp), &eta41), &b41_warp), &eta41);

    let theta = 0.7_f64;
    let rot12 = vec![
        vec![theta.cos(), -theta.sin(), 0.0, 0.0, 0.0],
        vec![theta.sin(), theta.cos(), 0.0, 0.0, 0.0],
        vec![0.0, 0.0, 1.0, 0.0, 0.0],
        vec![0.0, 0.0, 0.0, 1.0, 0.0],
        vec![0.0, 0.0, 0.0, 0.0, 1.0],
    ];
    let o41_spatial_rotation_isometry_err =
        frob_diff(&mat_mul(&mat_mul(&mat_transpose(&rot12), &eta41), &rot12), &eta41);

    let refl41 = diag_matrix(&[-1.0, 1.0, 1.0, 1.0, 1.0]);
    let o41_reflection_isometry_err =
        frob_diff(&mat_mul(&mat_mul(&mat_transpose(&refl41), &eta41), &refl41), &eta41);
    let o41_reflection_det = mat_det_small(&refl41);

    let phi = 0.65_f64;
    let ch_phi = phi.cosh();
    let sh_phi = phi.sinh();
    let lam31 = vec![
        vec![ch_phi, sh_phi, 0.0, 0.0],
        vec![sh_phi, ch_phi, 0.0, 0.0],
        vec![0.0, 0.0, 1.0, 0.0],
        vec![0.0, 0.0, 0.0, 1.0],
    ];
    let so31_boost_isometry_err =
        frob_diff(&mat_mul(&mat_mul(&mat_transpose(&lam31), &eta13), &lam31), &eta13);
    let so31_boost_det = mat_det_small(&lam31);

    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let null_v = [1.0, inv_s3, inv_s3, inv_s3];
    let b0 = ch_phi * null_v[0] + sh_phi * null_v[1];
    let b1 = sh_phi * null_v[0] + ch_phi * null_v[1];
    let b2 = null_v[2];
    let b3 = null_v[3];
    let so31_light_cone_err = (-(b0 * b0) + b1 * b1 + b2 * b2 + b3 * b3).abs();

    let eta5_block = diag_matrix(&[-1.0, 1.0, 1.0, 1.0, 1.0]);
    let lam5_block = vec![
        vec![ch_phi, sh_phi, 0.0, 0.0, 0.0],
        vec![sh_phi, ch_phi, 0.0, 0.0, 0.0],
        vec![0.0, 0.0, 1.0, 0.0, 0.0],
        vec![0.0, 0.0, 0.0, 1.0, 0.0],
        vec![0.0, 0.0, 0.0, 0.0, 1.0],
    ];
    let so31_block5_isometry_err = frob_diff(
        &mat_mul(
            &mat_mul(&mat_transpose(&lam5_block), &eta5_block),
            &lam5_block,
        ),
        &eta5_block,
    );
    let so31_block5_det = mat_det_small(&lam5_block);
    let e5 = [0.0_f64, 0.0, 0.0, 0.0, 1.0];
    let lam5_e5 = mat_vec_mul(&lam5_block, &e5);
    let mut fix_err2 = 0.0_f64;
    for i in 0..5 {
        let diff = lam5_e5[i] - e5[i];
        fix_err2 += diff * diff;
    }
    let so31_fixes_radial_error = fix_err2.sqrt();

    let wrong_block = vec![
        vec![1.0, 0.0, 0.0, 0.0],
        vec![0.0, 1.0, 0.0, 0.0],
        vec![0.0, 0.0, ch_xi, sh_xi],
        vec![0.0, 0.0, sh_xi, ch_xi],
    ];
    let cross_metric_conflation_err = frob_diff(
        &mat_mul(&mat_mul(&mat_transpose(&wrong_block), &eta13), &wrong_block),
        &eta13,
    );

    let k_sample = 0.8_f64;
    let omega_sample = m_kk1.hypot(k_sample);
    let omega_p = ch_phi * omega_sample + sh_phi * k_sample;
    let k_p = sh_phi * omega_sample + ch_phi * k_sample;
    let kk_mass_shell_invariance_err = (omega_p * omega_p - k_p * k_p - m_kk1 * m_kk1).abs();

    let roots = build_d4_roots();
    let k_mags = [0.05, 0.1, 0.2, 0.4];
    let mut dispersion_rows = Vec::with_capacity(k_mags.len());
    for &k_mag in &k_mags {
        let k_axis = [k_mag, 0.0, 0.0];
        let s = k_mag / 3.0_f64.sqrt();
        let k_diag = [s, s, s];

        let sym_d4_axis = d4_projected_symbol(&roots, k_axis);
        let sym_d4_diag = d4_projected_symbol(&roots, k_diag);
        let omega0_axis_100 = sym_d4_axis.sqrt();
        let omega0_diag_111 = sym_d4_diag.sqrt();
        let d4_anisotropy_rel = (omega0_axis_100 - omega0_diag_111).abs() / omega0_axis_100;

        let omega_cub_axis = cubic_symbol(k_axis).sqrt();
        let omega_cub_diag = cubic_symbol(k_diag).sqrt();
        let cubic_anisotropy_rel = (omega_cub_axis - omega_cub_diag).abs() / omega_cub_axis;

        let omega1_axis_100 = (m_kk1 * m_kk1 + sym_d4_axis).sqrt();
        let omega1_mass_shell_err =
            (omega1_axis_100 * omega1_axis_100 - omega0_axis_100 * omega0_axis_100 - m_kk1 * m_kk1)
                .abs();
        let omega1_group_vel_axis_100 = k_mag.sin() / omega1_axis_100;

        dispersion_rows.push(DispersionAnisotropyRow {
            k_mag,
            omega0_axis_100,
            omega0_diag_111,
            d4_anisotropy_rel,
            cubic_anisotropy_rel,
            anisotropy_suppression_ratio: cubic_anisotropy_rel / d4_anisotropy_rel.max(1e-30),
            omega1_axis_100,
            omega1_mass_shell_err,
            omega1_group_vel_axis_100,
        });
    }

    let log_ratio_k = (dispersion_rows[2].k_mag / dispersion_rows[0].k_mag).ln();
    let d4_anisotropy_scaling_exp =
        (dispersion_rows[2].d4_anisotropy_rel / dispersion_rows[0].d4_anisotropy_rel).ln()
            / log_ratio_k;
    let cubic_anisotropy_scaling_exp = (dispersion_rows[2].cubic_anisotropy_rel
        / dispersion_rows[0].cubic_anisotropy_rel)
        .ln()
        / log_ratio_k;

    Part3SymmetryAndDispersionReport {
        symmetry: SymmetrySeparationReport {
            eta41_trace: mat_trace(&eta41),
            eta13_trace: mat_trace(&eta13),
            o41_radial_warp_isometry_err,
            o41_radial_warp_positive_sheet: ch_xi,
            o41_spatial_rotation_isometry_err,
            o41_reflection_isometry_err,
            o41_reflection_det,
            so31_boost_isometry_err,
            so31_boost_det,
            so31_boost_orthochronous_00: ch_phi,
            so31_light_cone_err,
            so31_block5_isometry_err,
            so31_block5_det,
            so31_fixes_radial_error,
            cross_metric_conflation_err,
            kk_mass_shell_invariance_err,
        },
        dispersion_rows,
        d4_anisotropy_scaling_exp,
        cubic_anisotropy_scaling_exp,
        m_kk1_used: m_kk1,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "null".to_string();
    }
    if v == 0.0 {
        return "0".to_string();
    }
    let abs = v.abs();
    if !(1e-6..1e15).contains(&abs) {
        format!("{v:.17e}")
    } else {
        format!("{v:.17}")
    }
}

fn fmt_f64_vec(arr: &[f64]) -> String {
    let parts: Vec<String> = arr.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_u64_vec(arr: &[u64]) -> String {
    let parts: Vec<String> = arr.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn radial_to_json(r: &RadialEvolutionReport) -> String {
    format!(
        "{{\n      \"name\": \"{}\",\n      \"dMax\": {},\n      \"ticksT\": {},\n      \"dt\": {},\n      \"mBulk\": {},\n      \"huskEnergy\": {},\n      \"bulkBandMin\": {},\n      \"bulkBandMax\": {},\n      \"isSubGap\": {},\n      \"exactKappa\": {},\n      \"eigenResidual\": {},\n      \"unitaryErr\": {},\n      \"maxNormDrift\": {},\n      \"finalPHusk\": {},\n      \"minPHusk\": {},\n      \"maxLateRevival\": {},\n      \"bulkTailProbabilities\": {},\n      \"boundTailProbabilities\": {},\n      \"fittedTailKappa\": {},\n      \"tailMonotonic\": {}\n    }}",
        r.name,
        r.d_max,
        r.ticks_t,
        fmt_f64(r.dt),
        fmt_f64(r.m_bulk),
        fmt_f64(r.husk_energy),
        fmt_f64(r.bulk_band_min),
        fmt_f64(r.bulk_band_max),
        r.is_sub_gap,
        fmt_f64(r.exact_kappa),
        fmt_f64(r.eigen_residual),
        fmt_f64(r.unitary_err),
        fmt_f64(r.max_norm_drift),
        fmt_f64(r.final_p_husk),
        fmt_f64(r.min_p_husk),
        fmt_f64(r.max_late_revival),
        fmt_f64_vec(&r.bulk_tail_probabilities),
        fmt_f64_vec(&r.bound_tail_probabilities),
        fmt_f64(r.fitted_tail_kappa),
        r.tail_monotonic
    )
}

fn tree_case_to_json(c: &BranchingTreeRevivalCase) -> String {
    format!(
        "{{\n        \"name\": \"{}\",\n        \"branchingFactor\": {},\n        \"depthD\": {},\n        \"totalSites\": {},\n        \"totalTimeT\": {},\n        \"wallReflectionTime\": {},\n        \"maxNormDrift\": {},\n        \"maxPostReflRevival\": {},\n        \"meanPostReflRevival\": {}\n      }}",
        c.name,
        c.branching_factor,
        c.depth_d,
        c.total_sites,
        fmt_f64(c.total_time_t),
        fmt_f64(c.wall_reflection_time),
        fmt_f64(c.max_norm_drift),
        fmt_f64(c.max_post_refl_revival),
        fmt_f64(c.mean_post_refl_revival)
    )
}

fn fermion_to_json(f: &DomainWallFermionReport) -> String {
    format!(
        "{{\n      \"name\": \"{}\",\n      \"dMax\": {},\n      \"matrixDim\": {},\n      \"eigenResidual\": {},\n      \"orthogonalityError\": {},\n      \"zeroModeEnergyAbs\": {},\n      \"zeroModeChirality\": {},\n      \"zeroModeHuskFractionLe3\": {},\n      \"plusChiralityHuskNorm\": {},\n      \"minusChiralityHuskNorm\": {},\n      \"firstKkMass\": {},\n      \"boundModePresent\": {}\n    }}",
        f.name,
        f.d_max,
        f.matrix_dim,
        fmt_f64(f.eigen_residual),
        fmt_f64(f.orthogonality_error),
        fmt_f64(f.zero_mode_energy_abs),
        fmt_f64(f.zero_mode_chirality),
        fmt_f64(f.zero_mode_husk_fraction_le3),
        fmt_f64(f.plus_chirality_husk_norm),
        fmt_f64(f.minus_chirality_husk_norm),
        fmt_f64(f.first_kk_mass),
        f.bound_mode_present
    )
}

fn ads5_to_json(s: &AdS5GravitonReport) -> String {
    format!(
        "{{\n      \"name\": \"{}\",\n      \"gridPoints\": {},\n      \"dy\": {},\n      \"yC\": {},\n      \"kWarp\": {},\n      \"kYc\": {},\n      \"eigenResidual\": {},\n      \"orthogonalityError\": {},\n      \"lambda0Abs\": {},\n      \"u0UniformityErr\": {},\n      \"v0BraneWeight\": {},\n      \"completenessErr\": {},\n      \"kkMassesFirst6\": {},\n      \"firstKkMass\": {},\n      \"secondKkMass\": {},\n      \"rs1BesselX1\": {},\n      \"rs1BesselX2\": {},\n      \"exactZeroModeNormIntegral\": {},\n      \"discreteMassIntegralSum\": {}\n    }}",
        s.name,
        s.grid_points,
        fmt_f64(s.dy),
        fmt_f64(s.y_c),
        fmt_f64(s.k_warp),
        fmt_f64(s.k_yc),
        fmt_f64(s.eigen_residual),
        fmt_f64(s.orthogonality_error),
        fmt_f64(s.lambda0_abs),
        fmt_f64(s.u0_uniformity_err),
        fmt_f64(s.v0_brane_weight),
        fmt_f64(s.completeness_err),
        fmt_f64_vec(&s.kk_masses_first6),
        fmt_f64(s.first_kk_mass),
        fmt_f64(s.second_kk_mass),
        fmt_f64(s.rs1_bessel_x1),
        fmt_f64(s.rs1_bessel_x2),
        fmt_f64(s.exact_zero_mode_norm_integral),
        fmt_f64(s.discrete_mass_integral_sum)
    )
}

fn suite_to_json(
    mode: &str,
    elapsed_ms: f64,
    p1: &Part1ConfinementReport,
    p2: &Part2LocalizationReport,
    p3: &Part3SymmetryAndDispersionReport,
) -> String {
    let tun_items: Vec<String> = p1
        .tunneling_points
        .iter()
        .map(|t| {
            format!(
                "      {{\"barrierDepthDb\": {}, \"transmission\": {}, \"logTransmission\": {}, \"stepDetProductErr\": {}, \"scatteringFluxErr\": {}}}",
                t.barrier_depth_db,
                fmt_f64(t.transmission),
                fmt_f64(t.log_transmission),
                fmt_f64(t.step_det_product_err),
                fmt_f64(t.scattering_flux_err)
            )
        })
        .collect();

    let rs1_items: Vec<String> = p2
        .rs1_throat_sweep
        .iter()
        .map(|r| format!("      {}", ads5_to_json(r)))
        .collect();

    let grav_items: Vec<String> = p2
        .gravity_crossover
        .iter()
        .map(|g| {
            format!(
                "      {{\"kTimesR\": {}, \"radius\": {}, \"potential\": {}, \"force\": {}, \"potentialSlope\": {}, \"forceSlope\": {}, \"deltaVOverV0\": {}, \"cRs2Effective\": {}, \"flatControlDeltaV\": {}}}",
                fmt_f64(g.k_times_r),
                fmt_f64(g.radius),
                fmt_f64(g.potential),
                fmt_f64(g.force),
                fmt_f64(g.potential_slope),
                fmt_f64(g.force_slope),
                fmt_f64(g.delta_v_over_v0),
                fmt_f64(g.c_rs2_effective),
                fmt_f64(g.flat_control_delta_v)
            )
        })
        .collect();

    let disp_items: Vec<String> = p3
        .dispersion_rows
        .iter()
        .map(|d| {
            format!(
                "      {{\"kMag\": {}, \"omega0Axis100\": {}, \"omega0Diag111\": {}, \"d4AnisotropyRel\": {}, \"cubicAnisotropyRel\": {}, \"anisotropySuppressionRatio\": {}, \"omega1Axis100\": {}, \"omega1MassShellErr\": {}, \"omega1GroupVelAxis100\": {}}}",
                fmt_f64(d.k_mag),
                fmt_f64(d.omega0_axis_100),
                fmt_f64(d.omega0_diag_111),
                fmt_f64(d.d4_anisotropy_rel),
                fmt_f64(d.cubic_anisotropy_rel),
                fmt_f64(d.anisotropy_suppression_ratio),
                fmt_f64(d.omega1_axis_100),
                fmt_f64(d.omega1_mass_shell_err),
                fmt_f64(d.omega1_group_vel_axis_100)
            )
        })
        .collect();

    let btr = &p1.branching_tree_revival;
    let tb = &p2.torsion_balance;

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"part1\": {{\n    \"exactInitialCuspShells\": {},\n    \"cuspBranchingGe18\": {},\n    \"boundMatter\": {},\n    \"uvRadiation\": {},\n    \"ungappedControl\": {},\n    \"realSpace3DHusk\": {{\n      \"sideL\": {},\n      \"huskSites\": {},\n      \"dMax\": {},\n      \"totalSites\": {},\n      \"ticksT\": {},\n      \"dt\": {},\n      \"lowEnergyFinalPHusk\": {},\n      \"lowEnergyMaxNormDrift\": {},\n      \"lowEnergyMaxLateralFlux\": {},\n      \"uvFinalPHusk\": {},\n      \"uvMaxNormDrift\": {},\n      \"maxInstantContinuityErr\": {},\n      \"maxStepContinuityErr\": {}\n    }},\n    \"branchingTreeRevival\": {{\n      \"treeB3D5\": {},\n      \"flatB1D5\": {},\n      \"b3D5PeakSuppressionRatio\": {},\n      \"b3D5MeanSuppressionRatio\": {},\n      \"treeB18D2\": {},\n      \"flatB1D2\": {},\n      \"b18D2PeakSuppressionRatio\": {},\n      \"b18D2MeanSuppressionRatio\": {}\n    }},\n    \"tunnelingPoints\": [\n{}\n    ],\n    \"tunnelingFittedKappa\": {},\n    \"tunnelingExactKappa\": {},\n    \"tunnelingKappaRelErr\": {},\n    \"protonStability\": {{\n      \"nuclearAttemptRateHz\": {},\n      \"planckAttemptRateHz\": {},\n      \"protonLifetimeSec\": {},\n      \"minKappaDbNuclear\": {},\n      \"minKappaDbPlanck\": {},\n      \"minShellsNuclearAtKappa\": {},\n      \"minShellsPlanckAtKappa\": {}\n    }}\n  }},\n  \"part2\": {{\n    \"dMaxCell\": {},\n    \"kinkFermion\": {},\n    \"antiKinkFermion\": {},\n    \"constantNegativeMassControl\": {},\n    \"constantMassControl\": {{\n      \"dMax\": {},\n      \"openBoundaryHuskFractionLe3\": {},\n      \"periodicMinAbsEnergy\": {},\n      \"periodicExactGap\": {},\n      \"periodicEigenResidual\": {}\n    }},\n    \"rs1ThroatSweep\": [\n{}\n    ],\n    \"rs2LargeThroatOperator\": {},\n    \"flatUnwarpedControl\": {},\n    \"gravityCrossover\": [\n{}\n    ],\n    \"uvShortDistanceForceSlope\": {},\n    \"uvPeak4DBulkForceSlope\": {},\n    \"uvShortDistancePotentialSlope\": {},\n    \"irMacroForceSlope\": {},\n    \"irMacroPotentialSlope\": {},\n    \"rs2AsymptoticCoeffC\": {},\n    \"torsionBalance\": {{\n      \"rExpUm\": {},\n      \"rs2MinKMeV\": {},\n      \"rs2TestKInvUm\": {},\n      \"rs2TestKMeV\": {},\n      \"rs2DeltaVAt50um\": {},\n      \"rs2EffectiveCoeffAtKr20\": {},\n      \"kEwDepth\": {},\n      \"rs1UvScaleInputGeV\": {},\n      \"rs1SolvedBesselX1\": {},\n      \"rs1BareWarpScaleTeV\": {},\n      \"rs1Mkk1TeV\": {},\n      \"rs1X1At50um\": {},\n      \"rs1Log10DeltaYukAt50um\": {},\n      \"rs1DeltaYukAt50um\": {},\n      \"flat1mmControlDeltaV\": {}\n    }}\n  }},\n  \"part3\": {{\n    \"symmetry\": {{\n      \"eta41Trace\": {},\n      \"eta13Trace\": {},\n      \"o41RadialWarpIsometryErr\": {},\n      \"o41RadialWarpPositiveSheet\": {},\n      \"o41SpatialRotationIsometryErr\": {},\n      \"o41ReflectionIsometryErr\": {},\n      \"o41ReflectionDet\": {},\n      \"so31BoostIsometryErr\": {},\n      \"so31BoostDet\": {},\n      \"so31BoostOrthochronous00\": {},\n      \"so31LightConeErr\": {},\n      \"so31Block5IsometryErr\": {},\n      \"so31Block5Det\": {},\n      \"so31FixesRadialError\": {},\n      \"crossMetricConflationErr\": {},\n      \"kkMassShellInvarianceErr\": {}\n    }},\n    \"dispersionRows\": [\n{}\n    ],\n    \"d4AnisotropyScalingExp\": {},\n    \"cubicAnisotropyScalingExp\": {},\n    \"mKk1Used\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        fmt_u64_vec(&p1.exact_initial_cusp_shells),
        p1.cusp_branching_ge_18,
        radial_to_json(&p1.bound_matter),
        radial_to_json(&p1.uv_radiation),
        radial_to_json(&p1.ungapped_control),
        p1.real_space_3d_husk.side_l,
        p1.real_space_3d_husk.husk_sites,
        p1.real_space_3d_husk.d_max,
        p1.real_space_3d_husk.total_sites,
        p1.real_space_3d_husk.ticks_t,
        fmt_f64(p1.real_space_3d_husk.dt),
        fmt_f64(p1.real_space_3d_husk.low_energy_final_p_husk),
        fmt_f64(p1.real_space_3d_husk.low_energy_max_norm_drift),
        fmt_f64(p1.real_space_3d_husk.low_energy_max_lateral_flux),
        fmt_f64(p1.real_space_3d_husk.uv_final_p_husk),
        fmt_f64(p1.real_space_3d_husk.uv_max_norm_drift),
        fmt_f64(p1.real_space_3d_husk.max_instant_continuity_err),
        fmt_f64(p1.real_space_3d_husk.max_step_continuity_err),
        tree_case_to_json(&btr.tree_b3_d5),
        tree_case_to_json(&btr.flat_b1_d5),
        fmt_f64(btr.b3_d5_peak_suppression_ratio),
        fmt_f64(btr.b3_d5_mean_suppression_ratio),
        tree_case_to_json(&btr.tree_b18_d2),
        tree_case_to_json(&btr.flat_b1_d2),
        fmt_f64(btr.b18_d2_peak_suppression_ratio),
        fmt_f64(btr.b18_d2_mean_suppression_ratio),
        tun_items.join(",\n"),
        fmt_f64(p1.tunneling_fitted_kappa),
        fmt_f64(p1.tunneling_exact_kappa),
        fmt_f64(p1.tunneling_kappa_rel_err),
        fmt_f64(p1.proton_stability.nuclear_attempt_rate_hz),
        fmt_f64(p1.proton_stability.planck_attempt_rate_hz),
        fmt_f64(p1.proton_stability.proton_lifetime_sec),
        fmt_f64(p1.proton_stability.min_kappa_db_nuclear),
        fmt_f64(p1.proton_stability.min_kappa_db_planck),
        p1.proton_stability.min_shells_nuclear_at_kappa,
        p1.proton_stability.min_shells_planck_at_kappa,
        p2.d_max_cell,
        fermion_to_json(&p2.kink_fermion),
        fermion_to_json(&p2.anti_kink_fermion),
        fermion_to_json(&p2.constant_negative_mass_control),
        p2.constant_mass_control.d_max,
        fmt_f64(p2.constant_mass_control.open_boundary_husk_fraction_le3),
        fmt_f64(p2.constant_mass_control.periodic_min_abs_energy),
        fmt_f64(p2.constant_mass_control.periodic_exact_gap),
        fmt_f64(p2.constant_mass_control.periodic_eigen_residual),
        rs1_items.join(",\n"),
        ads5_to_json(&p2.rs2_large_throat_operator),
        ads5_to_json(&p2.flat_unwarped_control),
        grav_items.join(",\n"),
        fmt_f64(p2.uv_short_distance_force_slope),
        fmt_f64(p2.uv_peak_4d_bulk_force_slope),
        fmt_f64(p2.uv_short_distance_potential_slope),
        fmt_f64(p2.ir_macro_force_slope),
        fmt_f64(p2.ir_macro_potential_slope),
        fmt_f64(p2.rs2_asymptotic_coeff_c),
        fmt_f64(tb.r_exp_um),
        fmt_f64(tb.rs2_min_k_mev),
        fmt_f64(tb.rs2_test_k_inv_um),
        fmt_f64(tb.rs2_test_k_mev),
        fmt_f64(tb.rs2_delta_v_at_50um),
        fmt_f64(tb.rs2_effective_coeff_at_kr20),
        tb.k_ew_depth,
        fmt_f64(tb.rs1_uv_scale_input_gev),
        fmt_f64(tb.rs1_solved_bessel_x1),
        fmt_f64(tb.rs1_bare_warp_scale_tev),
        fmt_f64(tb.rs1_m_kk1_tev),
        fmt_f64(tb.rs1_x1_at_50um),
        fmt_f64(tb.rs1_log10_delta_yuk_at_50um),
        fmt_f64(tb.rs1_delta_yuk_at_50um),
        fmt_f64(tb.flat_1mm_control_delta_v),
        p3.symmetry.eta41_trace,
        p3.symmetry.eta13_trace,
        fmt_f64(p3.symmetry.o41_radial_warp_isometry_err),
        fmt_f64(p3.symmetry.o41_radial_warp_positive_sheet),
        fmt_f64(p3.symmetry.o41_spatial_rotation_isometry_err),
        fmt_f64(p3.symmetry.o41_reflection_isometry_err),
        fmt_f64(p3.symmetry.o41_reflection_det),
        fmt_f64(p3.symmetry.so31_boost_isometry_err),
        fmt_f64(p3.symmetry.so31_boost_det),
        fmt_f64(p3.symmetry.so31_boost_orthochronous_00),
        fmt_f64(p3.symmetry.so31_light_cone_err),
        fmt_f64(p3.symmetry.so31_block5_isometry_err),
        fmt_f64(p3.symmetry.so31_block5_det),
        fmt_f64(p3.symmetry.so31_fixes_radial_error),
        fmt_f64(p3.symmetry.cross_metric_conflation_err),
        fmt_f64(p3.symmetry.kk_mass_shell_invariance_err),
        disp_items.join(",\n"),
        fmt_f64(p3.d4_anisotropy_scaling_exp),
        fmt_f64(p3.cubic_anisotropy_scaling_exp),
        fmt_f64(p3.m_kk1_used)
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mut out_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(args[i + 1].clone());
            i += 2;
        } else {
            i += 1;
        }
    }

    let t0 = Instant::now();
    let p1 = run_part1_confinement(!smoke);
    let p2 = run_part2_localization(!smoke);
    let p3 = run_part3_symmetry_and_dispersion(p2.rs1_throat_sweep[0].first_kk_mass);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode = if smoke { "smoke" } else { "full" };

    let json = suite_to_json(mode, elapsed_ms, &p1, &p2, &p3);
    if let Some(path) = out_path {
        fs::write(Path::new(&path), &json).expect("failed to write output json");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_frequency_selective_confinement_3d_realspace_and_branching_trees() {
        let p1 = run_part1_confinement(false);
        assert!(p1.cusp_branching_ge_18);
        assert!(p1.bound_matter.unitary_err < 1e-13);
        assert!(p1.bound_matter.max_norm_drift < 1e-13);
        assert!(p1.bound_matter.final_p_husk > 0.995);
        assert!(p1.bound_matter.min_p_husk > 0.995);
        assert!(p1.bound_matter.tail_monotonic);
        assert!((p1.bound_matter.fitted_tail_kappa - p1.bound_matter.exact_kappa).abs() < 1e-2);

        assert!(p1.uv_radiation.unitary_err < 1e-13);
        assert!(p1.uv_radiation.max_norm_drift < 1e-13);
        assert!(p1.uv_radiation.final_p_husk < 0.05);

        assert!(p1.ungapped_control.unitary_err < 1e-13);
        assert!(p1.ungapped_control.final_p_husk < 0.20);
        // Verify UV radiation and ungapped IR control are genuinely distinct Hamiltonians
        assert!((p1.uv_radiation.final_p_husk - p1.ungapped_control.final_p_husk).abs() > 1e-4);

        let rs3 = &p1.real_space_3d_husk;
        assert_eq!(rs3.husk_sites, 64);
        assert_eq!(rs3.total_sites, 64 * (rs3.d_max + 1));
        assert!(rs3.low_energy_final_p_husk > 0.995);
        assert!(rs3.low_energy_max_norm_drift < 1e-13);
        assert!(rs3.low_energy_max_lateral_flux > 1e-2);
        assert!(rs3.uv_final_p_husk < 0.05);
        assert!(rs3.uv_max_norm_drift < 1e-13);
        assert!(rs3.max_instant_continuity_err < 1e-13);
        assert!(rs3.max_step_continuity_err < 1e-11);

        let btr = &p1.branching_tree_revival;
        assert_eq!(btr.tree_b3_d5.total_sites, 364);
        assert_eq!(btr.tree_b18_d2.total_sites, 343);
        assert!(btr.tree_b3_d5.max_norm_drift < 1e-13);
        assert!(btr.tree_b18_d2.max_norm_drift < 1e-13);
        assert!(btr.b3_d5_peak_suppression_ratio > 8.0);
        assert!(btr.b3_d5_mean_suppression_ratio > 15.0);
        assert!(btr.b18_d2_peak_suppression_ratio > 3.0);
        assert!(btr.b18_d2_mean_suppression_ratio > 20.0);

        assert!(p1.tunneling_kappa_rel_err < 1e-3);
        for pt in &p1.tunneling_points {
            assert!(pt.step_det_product_err < 1e-13);
            assert!(pt.scattering_flux_err < 1e-13);
        }
    }

    #[test]
    fn test_part2_domain_wall_chirality_and_ads5_rs1_rs2_gravitons() {
        let p2 = run_part2_localization(false);
        assert!(p2.kink_fermion.bound_mode_present);
        assert!(p2.kink_fermion.zero_mode_energy_abs < 1e-11);
        assert!(p2.kink_fermion.zero_mode_husk_fraction_le3 > 0.99);
        assert!((p2.kink_fermion.zero_mode_chirality - 1.0).abs() < 1e-12);
        assert!(p2.kink_fermion.first_kk_mass > 1.0);

        assert!(p2.anti_kink_fermion.bound_mode_present);
        assert!(p2.anti_kink_fermion.zero_mode_energy_abs < 1e-10);
        assert!(p2.anti_kink_fermion.minus_chirality_husk_norm > 0.99);
        assert!(p2.anti_kink_fermion.plus_chirality_husk_norm < 1e-10);
        assert!((p2.anti_kink_fermion.zero_mode_chirality + 1.0).abs() < 1e-12);

        assert!(!p2.constant_negative_mass_control.bound_mode_present);
        assert!(p2.constant_negative_mass_control.zero_mode_husk_fraction_le3 < 1e-10);
        assert!(p2.constant_mass_control.open_boundary_husk_fraction_le3 < 1e-10);
        assert!(
            (p2.constant_mass_control.periodic_min_abs_energy
                - p2.constant_mass_control.periodic_exact_gap)
                .abs()
                < 1e-12
        );

        assert_eq!(p2.rs1_throat_sweep.len(), 4);
        for (i, row) in p2.rs1_throat_sweep.iter().enumerate() {
            assert!(row.lambda0_abs < 1e-20);
            assert!(row.u0_uniformity_err < 1e-10);
            assert!(row.completeness_err < 1e-12);
            if i > 0 {
                assert!(row.first_kk_mass < p2.rs1_throat_sweep[i - 1].first_kk_mass);
            }
        }
        let rs1_5 = &p2.rs1_throat_sweep[3];
        assert!((rs1_5.rs1_bessel_x1 - BESSEL_J1_ZERO_1).abs() / BESSEL_J1_ZERO_1 < 5e-3);
        assert!((rs1_5.rs1_bessel_x2 - BESSEL_J1_ZERO_2).abs() / BESSEL_J1_ZERO_2 < 5e-3);

        assert!(p2.rs2_large_throat_operator.lambda0_abs < 1e-20);
        assert!(p2.rs2_large_throat_operator.completeness_err < 1e-12);
        assert!(p2.uv_peak_4d_bulk_force_slope < -2.80);
        assert!((p2.ir_macro_force_slope + 2.0).abs() < 0.02);
        assert!(p2.rs2_asymptotic_coeff_c > 0.40 && p2.rs2_asymptotic_coeff_c < 0.55);

        let tb = &p2.torsion_balance;
        assert!(tb.rs2_delta_v_at_50um < 0.01);
        assert!(tb.rs1_m_kk1_tev > 25.0 && tb.rs1_m_kk1_tev < 28.0);
        assert_eq!(tb.rs1_delta_yuk_at_50um, 0.0);
        assert!(tb.rs1_log10_delta_yuk_at_50um < -1e15);
        assert!(tb.flat_1mm_control_delta_v > 5.0);
    }

    #[test]
    fn test_part3_o41_vs_so31_separation_and_d4_dispersion() {
        let p3 = run_part3_symmetry_and_dispersion(1.0);
        assert_eq!(p3.symmetry.eta41_trace, 3);
        assert_eq!(p3.symmetry.eta13_trace, 2);
        assert!(p3.symmetry.o41_radial_warp_isometry_err < 1e-13);
        assert!(p3.symmetry.o41_reflection_isometry_err < 1e-13);
        assert!((p3.symmetry.o41_reflection_det + 1.0).abs() < 1e-13);
        assert!(p3.symmetry.so31_boost_isometry_err < 1e-13);
        assert!((p3.symmetry.so31_boost_det - 1.0).abs() < 1e-13);
        assert!(p3.symmetry.so31_light_cone_err < 1e-13);
        assert!(p3.symmetry.so31_block5_isometry_err < 1e-13);
        assert!((p3.symmetry.so31_block5_det - 1.0).abs() < 1e-13);
        assert!(p3.symmetry.so31_fixes_radial_error < 1e-15);
        assert!(p3.symmetry.cross_metric_conflation_err > 10.0);
        assert!(p3.symmetry.kk_mass_shell_invariance_err < 1e-13);
        assert!((p3.d4_anisotropy_scaling_exp - 4.0).abs() < 0.05);
        assert!((p3.cubic_anisotropy_scaling_exp - 2.0).abs() < 0.05);
    }
}
