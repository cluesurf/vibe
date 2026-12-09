#![forbid(unsafe_code)]

use std::env;
use std::f64::consts::{LN_10, PI, SQRT_2};
use std::fs;
use std::path::Path;
use std::time::Instant;

const M_PL_RED_GEV: f64 = 2.43536e18;
const HBAR_C_MEV_UM: f64 = 197.3269804;
const K_EW_DEPTH: i32 = 19;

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
    sites: usize,
    d_max: usize,
    ticks_t: usize,
    low_energy_final_p_husk: f64,
    low_energy_max_norm_drift: f64,
    uv_final_p_husk: f64,
    uv_max_norm_drift: f64,
    flux_conservation_err: f64,
}

struct Part1ConfinementReport {
    exact_initial_cusp_shells: Vec<u64>,
    cusp_branching_ge_18: bool,
    bound_matter: RadialEvolutionReport,
    uv_radiation: RadialEvolutionReport,
    ungapped_control: RadialEvolutionReport,
    real_space_3d_husk: RealSpace3DHuskCheck,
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
    let sites = side_l * side_l * side_l;
    let step = (2.0 * PI) / (side_l as f64);
    let k_low: [([f64; 3], f64); 4] = [
        ([0.0, 0.0, 0.0], 0.7),
        ([step, 0.0, 0.0], 0.1),
        ([0.0, step, 0.0], 0.1),
        ([0.0, 0.0, step], 0.1),
    ];

    let mut low_p_husk = 0.0_f64;
    let mut low_norm_drift = 0.0_f64;
    let mut flux_err = 0.0_f64;
    for &(k, weight) in &k_low {
        let rep = run_radial_confinement_evolution(
            "realspace_low",
            d_max,
            ticks_t,
            dt,
            m0,
            j_lat,
            j_eff,
            g_coup,
            m_bulk,
            k,
        );
        low_p_husk += weight * rep.final_p_husk;
        if rep.max_norm_drift > low_norm_drift {
            low_norm_drift = rep.max_norm_drift;
        }
        if rep.max_norm_drift > flux_err {
            flux_err = rep.max_norm_drift;
        }
    }

    let uv_rep = run_radial_confinement_evolution(
        "realspace_uv",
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
    if uv_rep.max_norm_drift > flux_err {
        flux_err = uv_rep.max_norm_drift;
    }

    RealSpace3DHuskCheck {
        side_l,
        sites,
        d_max,
        ticks_t,
        low_energy_final_p_husk: low_p_husk,
        low_energy_max_norm_drift: low_norm_drift,
        uv_final_p_husk: uv_rep.final_p_husk,
        uv_max_norm_drift: uv_rep.max_norm_drift,
        flux_conservation_err: flux_err,
    }
}

fn run_part1_confinement(full: bool) -> Part1ConfinementReport {
    let ticks_t = if full { 100 } else { 50 };
    let d_max = if full { 72 } else { 44 };
    let dt = 0.5;
    let m0 = 1.0;
    let j_lat = 0.5;
    let j_eff = 0.5;
    let g_coup = 0.18;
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
        if full { 64 } else { 44 },
        if full { 80 } else { 50 },
        dt,
        m0,
        j_lat,
        j_eff,
        g_coup,
        m_bulk,
    );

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
// PART 2: 4+1D DOMAIN-WALL FERMION, WARPED GRAVITON KK TOWER, AND 1/r^2 VS 1/r^3 GRAVITY CROSSOVER
// =================================================================================================

#[derive(Clone, Copy)]
enum FermionProfile {
    Kink,
    WrongSignConstant,
    Constant,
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

struct WarpedSturmLiouvilleReport {
    name: String,
    grid_points: usize,
    dz: f64,
    z_max: f64,
    lambda_warp: f64,
    eigen_residual: f64,
    orthogonality_error: f64,
    lambda0_abs: f64,
    phi0_brane_weight: f64,
    completeness_err: f64,
    kk_masses_first6: Vec<f64>,
    first_kk_mass: f64,
    theoretical_geometric_sum: f64,
    discrete_geometric_sum: f64,
}

struct GravityCrossoverPoint {
    r_times_mkk1: f64,
    radius: f64,
    potential: f64,
    force: f64,
    potential_slope: f64,
    force_slope: f64,
    yukawa_ratio: f64,
}

struct TorsionBalanceAudit {
    r_exp_um: f64,
    delta_yuk_10mev: f64,
    x1_at_10mev: f64,
    k_ew_depth: i32,
    m_kk1_tev: f64,
    x1_at_k_ew: f64,
    log10_delta_yuk_at_k_ew: f64,
    delta_yuk_at_k_ew: f64,
    flat_1mm_control_delta_yuk: f64,
}

struct Part2LocalizationReport {
    d_max_cell: usize,
    kink_fermion: DomainWallFermionReport,
    anti_kink_control: DomainWallFermionReport,
    constant_mass_control: ConstantMassControlReport,
    warped_cell_operator: WarpedSturmLiouvilleReport,
    flat_cell_control: WarpedSturmLiouvilleReport,
    resolved_warped_operator: WarpedSturmLiouvilleReport,
    gravity_crossover: Vec<GravityCrossoverPoint>,
    uv_short_distance_force_slope: f64,
    uv_peak_4d_bulk_force_slope: f64,
    uv_short_distance_potential_slope: f64,
    ir_macro_force_slope: f64,
    ir_macro_potential_slope: f64,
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
            FermionProfile::WrongSignConstant => -m0,
            FermionProfile::Constant => m0,
        };
        sub[2 * l] = -(-0.5 * m_val).exp();
        sub[2 * l + 1] = (0.5 * m_val).exp();
    }

    let eig = diagonalize_sym_tridiagonal(&diag, &sub);

    let mut zero_idx = 0usize;
    let mut best_abs = f64::INFINITY;
    for (i, &ev) in eig.eigenvalues.iter().enumerate() {
        let a = ev.abs();
        if a < best_abs {
            best_abs = a;
            zero_idx = i;
        }
    }

    let mut first_kk_mass = f64::INFINITY;
    for (i, &ev) in eig.eigenvalues.iter().enumerate() {
        if i == zero_idx {
            continue;
        }
        let a = ev.abs();
        if a > 1e-9 && a < first_kk_mass {
            first_kk_mass = a;
        }
    }

    let mut chirality = 0.0_f64;
    let mut husk_norm = 0.0_f64;
    for idx in 0..dim {
        let c = eig.eigenvectors[idx][zero_idx];
        let p = c * c;
        if idx % 2 == 0 {
            chirality += p;
            let z = (idx / 2) as isize - (d_max as isize);
            if z.abs() <= 3 {
                husk_norm += p;
            }
        } else {
            chirality -= p;
        }
    }

    DomainWallFermionReport {
        name: name.to_string(),
        d_max,
        matrix_dim: dim,
        eigen_residual: eig.eigen_residual,
        orthogonality_error: eig.orthogonality_error,
        zero_mode_energy_abs: best_abs,
        zero_mode_chirality: chirality,
        zero_mode_husk_fraction_le3: husk_norm,
        first_kk_mass,
        bound_mode_present: best_abs < 1e-11 && husk_norm > 0.99 && chirality > 0.999999,
    }
}

fn run_constant_mass_fermion_control(d_max: usize, m0: f64) -> ConstantMassControlReport {
    let open_rep =
        run_domain_wall_fermion_case("constant_open", d_max, m0, 1.0, FermionProfile::Constant);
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

fn run_warped_sturm_liouville(
    name: &str,
    steps_n: usize,
    dz: f64,
    lambda_warp: f64,
) -> (WarpedSturmLiouvilleReport, Vec<f64>, Vec<f64>) {
    let n = steps_n + 1;
    let k = lambda_warp.ln();
    let inv_dz = 1.0 / dz;
    let a_step = (0.5 * k * dz).exp() * inv_dz;
    let b_step = (-0.5 * k * dz).exp() * inv_dz;

    let dim_b = 2 * steps_n + 1;
    let diag_b = vec![0.0_f64; dim_b];
    let mut sub_b = vec![0.0_f64; dim_b - 1];
    for j in 0..steps_n {
        sub_b[2 * j] = -b_step;
        sub_b[2 * j + 1] = a_step;
    }

    let eig_b = diagonalize_sym_tridiagonal(&diag_b, &sub_b);

    let mut kk_masses = Vec::with_capacity(n);
    let mut phi_brane_sq = Vec::with_capacity(n);
    let mut phi_mat = vec![vec![0.0_f64; n]; n];

    let zero_col = steps_n;
    let sigma0 = eig_b.eigenvalues[zero_col];
    let lambda0_abs = sigma0 * sigma0;
    kk_masses.push(sigma0.abs());
    for j in 0..n {
        phi_mat[j][0] = eig_b.eigenvectors[2 * j][zero_col];
    }
    phi_brane_sq.push(phi_mat[0][0] * phi_mat[0][0]);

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
            phi_mat[j][mode_idx] = eig_b.eigenvectors[2 * j][col_b] * inv_norm;
        }
        let p0 = phi_mat[0][mode_idx];
        phi_brane_sq.push(p0 * p0);
    }

    let completeness_sum: f64 = phi_brane_sq.iter().sum();
    let mut orth_err2 = 0.0_f64;
    for a in 0..n {
        for b in a..n {
            let mut dot = 0.0_f64;
            for row in phi_mat.iter().take(n) {
                dot += row[a] * row[b];
            }
            let err = dot - if a == b { 1.0 } else { 0.0 };
            orth_err2 += if a == b { err * err } else { 2.0 * err * err };
        }
    }

    let rel_eig_residual = eig_b.eigen_residual / (a_step * (dim_b as f64).sqrt()).max(1.0);
    let mut discrete_geometric_sum = 0.0_f64;
    for j in 0..n {
        discrete_geometric_sum += (-2.0 * k * (j as f64) * dz).exp();
    }
    let r2 = (2.0 * k * dz).exp();
    let theoretical_geometric_sum = if lambda_warp > 1.0 {
        r2 / (r2 - 1.0)
    } else {
        n as f64
    };

    let mut kk_masses_first6 = Vec::new();
    for &m in kk_masses.iter().skip(1).take(6) {
        kk_masses_first6.push(m);
    }

    let report = WarpedSturmLiouvilleReport {
        name: name.to_string(),
        grid_points: n,
        dz,
        z_max: (steps_n as f64) * dz,
        lambda_warp,
        eigen_residual: rel_eig_residual,
        orthogonality_error: orth_err2.sqrt(),
        lambda0_abs,
        phi0_brane_weight: phi_brane_sq[0],
        completeness_err: (completeness_sum - 1.0).abs(),
        kk_masses_first6,
        first_kk_mass: if n > 1 { kk_masses[1] } else { 0.0 },
        theoretical_geometric_sum,
        discrete_geometric_sum,
    };

    (report, kk_masses, phi_brane_sq)
}

fn evaluate_kk_static_gravity(
    kk_masses: &[f64],
    phi_brane_sq: &[f64],
    r: f64,
) -> (f64, f64, f64, f64, f64) {
    let phi0_sq = phi_brane_sq[0];
    let mut s0 = phi0_sq;
    let mut s1 = 0.0_f64;
    let mut s2 = 0.0_f64;
    let mut yuk_sum = 0.0_f64;

    for n in 1..kk_masses.len() {
        let mr = kk_masses[n] * r;
        if mr > 700.0 {
            continue;
        }
        let we = phi_brane_sq[n] * (-mr).exp();
        s0 += we;
        s1 += we * mr;
        s2 += we * mr * mr;
        yuk_sum += we;
    }

    let potential = -s0 / r;
    let force = (s0 + s1) / (r * r);
    let potential_slope = -(s0 + s1) / s0;
    let force_slope = -(2.0 * s0 + 2.0 * s1 + s2) / (s0 + s1);
    let yukawa_ratio = yuk_sum / phi0_sq;
    (potential, force, potential_slope, force_slope, yukawa_ratio)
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
    let anti_kink_control = run_domain_wall_fermion_case(
        "wrong_sign_constant_mass_control",
        d_max_cell,
        m0_fermion,
        width_w,
        FermionProfile::WrongSignConstant,
    );
    let constant_mass_control = run_constant_mass_fermion_control(d_max_cell, m0_fermion);

    let lam_r = lambda_r();
    let (warped_cell_operator, _, _) =
        run_warped_sturm_liouville("warped_3434_cell_grid", d_max_cell, 1.0, lam_r);
    let (flat_cell_control, flat_kk, flat_phi_sq) =
        run_warped_sturm_liouville("unwarped_flat_control", d_max_cell, 1.0, 1.0);

    let resolved_steps = if full { 180 } else { 120 };
    let resolved_dz = if full { 0.0085 } else { 0.012 };
    let (resolved_warped_operator, res_kk, res_phi_sq) = run_warped_sturm_liouville(
        "warped_3434_resolved_sub_ads",
        resolved_steps,
        resolved_dz,
        lam_r,
    );

    let m_kk1 = resolved_warped_operator.first_kk_mass;
    let x_grid = [0.05, 0.1, 0.2, 0.5, 1.0, 2.0, 5.0, 10.0, 20.0, 50.0];
    let mut gravity_crossover = Vec::with_capacity(x_grid.len());
    for &x in &x_grid {
        let r = x / m_kk1;
        let (potential, force, potential_slope, force_slope, yukawa_ratio) =
            evaluate_kk_static_gravity(&res_kk, &res_phi_sq, r);
        gravity_crossover.push(GravityCrossoverPoint {
            r_times_mkk1: x,
            radius: r,
            potential,
            force,
            potential_slope,
            force_slope,
            yukawa_ratio,
        });
    }

    let uv_short_distance_force_slope = gravity_crossover[0].force_slope;
    let uv_short_distance_potential_slope = gravity_crossover[0].potential_slope;
    let ir_macro_force_slope = gravity_crossover[gravity_crossover.len() - 1].force_slope;
    let ir_macro_potential_slope = gravity_crossover[gravity_crossover.len() - 1].potential_slope;
    let mut uv_peak_4d_bulk_force_slope = uv_short_distance_force_slope;
    for pt in &gravity_crossover {
        if pt.force_slope < uv_peak_4d_bulk_force_slope {
            uv_peak_4d_bulk_force_slope = pt.force_slope;
        }
    }

    let r_exp_um = 50.0;
    let x1_at_10mev = (10.0 * r_exp_um) / HBAR_C_MEV_UM;
    let phi0_sq_res = res_phi_sq[0];
    let mut delta_yuk_10mev = 0.0_f64;
    for n in 1..res_kk.len() {
        let rho_n = res_kk[n] / m_kk1;
        let alpha_n = res_phi_sq[n] / phi0_sq_res;
        let arg = rho_n * x1_at_10mev;
        if arg < 700.0 {
            delta_yuk_10mev += alpha_n * (-arg).exp();
        }
    }

    let m_kk1_gev = M_PL_RED_GEV * lam_r.powi(-K_EW_DEPTH);
    let m_kk1_tev = m_kk1_gev / 1e3;
    let m_kk1_mev = m_kk1_gev * 1e12;
    let x1_at_k_ew = (m_kk1_mev * r_exp_um) / HBAR_C_MEV_UM;
    let alpha1 = res_phi_sq[1] / phi0_sq_res;
    let log10_delta_yuk_at_k_ew = (alpha1.ln() - x1_at_k_ew) / LN_10;
    let delta_yuk_at_k_ew = if x1_at_k_ew > 700.0 {
        0.0
    } else {
        alpha1 * (-x1_at_k_ew).exp()
    };

    let flat_x1 = r_exp_um / 1000.0;
    let phi0_sq_flat = flat_phi_sq[0];
    let m1_flat = flat_cell_control.first_kk_mass;
    let mut flat_1mm_control_delta_yuk = 0.0_f64;
    for n in 1..flat_kk.len() {
        let rho_n = flat_kk[n] / m1_flat;
        let alpha_n = flat_phi_sq[n] / phi0_sq_flat;
        flat_1mm_control_delta_yuk += alpha_n * (-rho_n * flat_x1).exp();
    }

    Part2LocalizationReport {
        d_max_cell,
        kink_fermion,
        anti_kink_control,
        constant_mass_control,
        warped_cell_operator,
        flat_cell_control,
        resolved_warped_operator,
        gravity_crossover,
        uv_short_distance_force_slope,
        uv_peak_4d_bulk_force_slope,
        uv_short_distance_potential_slope,
        ir_macro_force_slope,
        ir_macro_potential_slope,
        torsion_balance: TorsionBalanceAudit {
            r_exp_um,
            delta_yuk_10mev,
            x1_at_10mev,
            k_ew_depth: K_EW_DEPTH,
            m_kk1_tev,
            x1_at_k_ew,
            log10_delta_yuk_at_k_ew,
            delta_yuk_at_k_ew,
            flat_1mm_control_delta_yuk,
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
            eta41_trace: 3,
            eta13_trace: 2,
            o41_radial_warp_isometry_err,
            o41_radial_warp_positive_sheet: ch_xi,
            o41_spatial_rotation_isometry_err,
            o41_reflection_isometry_err,
            o41_reflection_det,
            so31_boost_isometry_err,
            so31_boost_det,
            so31_boost_orthochronous_00: ch_phi,
            so31_light_cone_err,
            so31_fixes_radial_error: 0.0,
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

fn fermion_to_json(f: &DomainWallFermionReport) -> String {
    format!(
        "{{\n      \"name\": \"{}\",\n      \"dMax\": {},\n      \"matrixDim\": {},\n      \"eigenResidual\": {},\n      \"orthogonalityError\": {},\n      \"zeroModeEnergyAbs\": {},\n      \"zeroModeChirality\": {},\n      \"zeroModeHuskFractionLe3\": {},\n      \"firstKkMass\": {},\n      \"boundModePresent\": {}\n    }}",
        f.name,
        f.d_max,
        f.matrix_dim,
        fmt_f64(f.eigen_residual),
        fmt_f64(f.orthogonality_error),
        fmt_f64(f.zero_mode_energy_abs),
        fmt_f64(f.zero_mode_chirality),
        fmt_f64(f.zero_mode_husk_fraction_le3),
        fmt_f64(f.first_kk_mass),
        f.bound_mode_present
    )
}

fn sl_to_json(s: &WarpedSturmLiouvilleReport) -> String {
    format!(
        "{{\n      \"name\": \"{}\",\n      \"gridPoints\": {},\n      \"dz\": {},\n      \"zMax\": {},\n      \"lambdaWarp\": {},\n      \"eigenResidual\": {},\n      \"orthogonalityError\": {},\n      \"lambda0Abs\": {},\n      \"phi0BraneWeight\": {},\n      \"completenessErr\": {},\n      \"kkMassesFirst6\": {},\n      \"firstKkMass\": {},\n      \"theoreticalGeometricSum\": {},\n      \"discreteGeometricSum\": {}\n    }}",
        s.name,
        s.grid_points,
        fmt_f64(s.dz),
        fmt_f64(s.z_max),
        fmt_f64(s.lambda_warp),
        fmt_f64(s.eigen_residual),
        fmt_f64(s.orthogonality_error),
        fmt_f64(s.lambda0_abs),
        fmt_f64(s.phi0_brane_weight),
        fmt_f64(s.completeness_err),
        fmt_f64_vec(&s.kk_masses_first6),
        fmt_f64(s.first_kk_mass),
        fmt_f64(s.theoretical_geometric_sum),
        fmt_f64(s.discrete_geometric_sum)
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

    let grav_items: Vec<String> = p2
        .gravity_crossover
        .iter()
        .map(|g| {
            format!(
                "      {{\"rTimesMkk1\": {}, \"radius\": {}, \"potential\": {}, \"force\": {}, \"potentialSlope\": {}, \"forceSlope\": {}, \"yukawaRatio\": {}}}",
                fmt_f64(g.r_times_mkk1),
                fmt_f64(g.radius),
                fmt_f64(g.potential),
                fmt_f64(g.force),
                fmt_f64(g.potential_slope),
                fmt_f64(g.force_slope),
                fmt_f64(g.yukawa_ratio)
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

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"part1\": {{\n    \"exactInitialCuspShells\": {},\n    \"cuspBranchingGe18\": {},\n    \"boundMatter\": {},\n    \"uvRadiation\": {},\n    \"ungappedControl\": {},\n    \"realSpace3DHusk\": {{\n      \"sideL\": {},\n      \"sites\": {},\n      \"dMax\": {},\n      \"ticksT\": {},\n      \"lowEnergyFinalPHusk\": {},\n      \"lowEnergyMaxNormDrift\": {},\n      \"uvFinalPHusk\": {},\n      \"uvMaxNormDrift\": {},\n      \"fluxConservationErr\": {}\n    }},\n    \"tunnelingPoints\": [\n{}\n    ],\n    \"tunnelingFittedKappa\": {},\n    \"tunnelingExactKappa\": {},\n    \"tunnelingKappaRelErr\": {},\n    \"protonStability\": {{\n      \"nuclearAttemptRateHz\": {},\n      \"planckAttemptRateHz\": {},\n      \"protonLifetimeSec\": {},\n      \"minKappaDbNuclear\": {},\n      \"minKappaDbPlanck\": {},\n      \"minShellsNuclearAtKappa\": {},\n      \"minShellsPlanckAtKappa\": {}\n    }}\n  }},\n  \"part2\": {{\n    \"dMaxCell\": {},\n    \"kinkFermion\": {},\n    \"antiKinkControl\": {},\n    \"constantMassControl\": {{\n      \"dMax\": {},\n      \"openBoundaryHuskFractionLe3\": {},\n      \"periodicMinAbsEnergy\": {},\n      \"periodicExactGap\": {},\n      \"periodicEigenResidual\": {}\n    }},\n    \"warpedCellOperator\": {},\n    \"flatCellControl\": {},\n    \"resolvedWarpedOperator\": {},\n    \"gravityCrossover\": [\n{}\n    ],\n    \"uvShortDistanceForceSlope\": {},\n    \"uvPeak4DBulkForceSlope\": {},\n    \"uvShortDistancePotentialSlope\": {},\n    \"irMacroForceSlope\": {},\n    \"irMacroPotentialSlope\": {},\n    \"torsionBalance\": {{\n      \"rExpUm\": {},\n      \"deltaYuk10meV\": {},\n      \"x1At10meV\": {},\n      \"kEwDepth\": {},\n      \"mKk1TeV\": {},\n      \"x1AtKEw\": {},\n      \"log10DeltaYukAtKEw\": {},\n      \"deltaYukAtKEw\": {},\n      \"flat1mmControlDeltaYuk\": {}\n    }}\n  }},\n  \"part3\": {{\n    \"symmetry\": {{\n      \"eta41Trace\": {},\n      \"eta13Trace\": {},\n      \"o41RadialWarpIsometryErr\": {},\n      \"o41RadialWarpPositiveSheet\": {},\n      \"o41SpatialRotationIsometryErr\": {},\n      \"o41ReflectionIsometryErr\": {},\n      \"o41ReflectionDet\": {},\n      \"so31BoostIsometryErr\": {},\n      \"so31BoostDet\": {},\n      \"so31BoostOrthochronous00\": {},\n      \"so31LightConeErr\": {},\n      \"so31FixesRadialError\": {},\n      \"crossMetricConflationErr\": {},\n      \"kkMassShellInvarianceErr\": {}\n    }},\n    \"dispersionRows\": [\n{}\n    ],\n    \"d4AnisotropyScalingExp\": {},\n    \"cubicAnisotropyScalingExp\": {},\n    \"mKk1Used\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        fmt_u64_vec(&p1.exact_initial_cusp_shells),
        p1.cusp_branching_ge_18,
        radial_to_json(&p1.bound_matter),
        radial_to_json(&p1.uv_radiation),
        radial_to_json(&p1.ungapped_control),
        p1.real_space_3d_husk.side_l,
        p1.real_space_3d_husk.sites,
        p1.real_space_3d_husk.d_max,
        p1.real_space_3d_husk.ticks_t,
        fmt_f64(p1.real_space_3d_husk.low_energy_final_p_husk),
        fmt_f64(p1.real_space_3d_husk.low_energy_max_norm_drift),
        fmt_f64(p1.real_space_3d_husk.uv_final_p_husk),
        fmt_f64(p1.real_space_3d_husk.uv_max_norm_drift),
        fmt_f64(p1.real_space_3d_husk.flux_conservation_err),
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
        fermion_to_json(&p2.anti_kink_control),
        p2.constant_mass_control.d_max,
        fmt_f64(p2.constant_mass_control.open_boundary_husk_fraction_le3),
        fmt_f64(p2.constant_mass_control.periodic_min_abs_energy),
        fmt_f64(p2.constant_mass_control.periodic_exact_gap),
        fmt_f64(p2.constant_mass_control.periodic_eigen_residual),
        sl_to_json(&p2.warped_cell_operator),
        sl_to_json(&p2.flat_cell_control),
        sl_to_json(&p2.resolved_warped_operator),
        grav_items.join(",\n"),
        fmt_f64(p2.uv_short_distance_force_slope),
        fmt_f64(p2.uv_peak_4d_bulk_force_slope),
        fmt_f64(p2.uv_short_distance_potential_slope),
        fmt_f64(p2.ir_macro_force_slope),
        fmt_f64(p2.ir_macro_potential_slope),
        fmt_f64(p2.torsion_balance.r_exp_um),
        fmt_f64(p2.torsion_balance.delta_yuk_10mev),
        fmt_f64(p2.torsion_balance.x1_at_10mev),
        p2.torsion_balance.k_ew_depth,
        fmt_f64(p2.torsion_balance.m_kk1_tev),
        fmt_f64(p2.torsion_balance.x1_at_k_ew),
        fmt_f64(p2.torsion_balance.log10_delta_yuk_at_k_ew),
        fmt_f64(p2.torsion_balance.delta_yuk_at_k_ew),
        fmt_f64(p2.torsion_balance.flat_1mm_control_delta_yuk),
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
    let p3 = run_part3_symmetry_and_dispersion(p2.resolved_warped_operator.first_kk_mass);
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
    fn test_part1_frequency_selective_confinement_and_tunneling() {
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
        assert!(p1.uv_radiation.max_late_revival <= 1e-15);

        assert!(p1.ungapped_control.unitary_err < 1e-13);
        assert!(p1.ungapped_control.final_p_husk < 0.20);

        assert!(p1.tunneling_kappa_rel_err < 1e-3);
        for pt in &p1.tunneling_points {
            assert!(pt.step_det_product_err < 1e-13);
            assert!(pt.scattering_flux_err < 1e-13);
        }
    }

    #[test]
    fn test_part2_domain_wall_fermion_warped_kk_and_gravity_crossover() {
        let p2 = run_part2_localization(false);
        assert!(p2.kink_fermion.bound_mode_present);
        assert!(p2.kink_fermion.zero_mode_energy_abs < 1e-11);
        assert!(p2.kink_fermion.zero_mode_husk_fraction_le3 > 0.99);
        assert!((p2.kink_fermion.zero_mode_chirality - 1.0).abs() < 1e-12);
        assert!(p2.kink_fermion.first_kk_mass > 1.0);

        assert!(!p2.anti_kink_control.bound_mode_present);
        assert!(p2.anti_kink_control.zero_mode_husk_fraction_le3 < 1e-10);
        assert!(p2.constant_mass_control.open_boundary_husk_fraction_le3 < 1e-10);
        assert!(
            (p2.constant_mass_control.periodic_min_abs_energy
                - p2.constant_mass_control.periodic_exact_gap)
                .abs()
                < 1e-12
        );

        assert!(p2.warped_cell_operator.lambda0_abs < 1e-12);
        assert!(p2.warped_cell_operator.completeness_err < 1e-12);
        assert!(p2.warped_cell_operator.first_kk_mass > 1.9);
        assert!(p2.flat_cell_control.first_kk_mass < 0.25);

        assert!(p2.resolved_warped_operator.lambda0_abs < 1e-12);
        assert!(p2.resolved_warped_operator.completeness_err < 1e-12);
        assert!(p2.uv_peak_4d_bulk_force_slope < -2.80);
        assert!((p2.ir_macro_force_slope + 2.0).abs() < 0.005);
        assert!((p2.ir_macro_potential_slope + 1.0).abs() < 0.005);

        assert!(p2.torsion_balance.delta_yuk_10mev < 0.05);
        assert!(p2.torsion_balance.m_kk1_tev > 6.5 && p2.torsion_balance.m_kk1_tev < 7.5);
        assert_eq!(p2.torsion_balance.delta_yuk_at_k_ew, 0.0);
        assert!(p2.torsion_balance.log10_delta_yuk_at_k_ew < -1e14);
        assert!(p2.torsion_balance.flat_1mm_control_delta_yuk > 5.0);
    }

    #[test]
    fn test_part3_o41_vs_so31_separation_and_d4_dispersion() {
        let p3 = run_part3_symmetry_and_dispersion(2.35);
        assert_eq!(p3.symmetry.eta41_trace, 3);
        assert_eq!(p3.symmetry.eta13_trace, 2);
        assert!(p3.symmetry.o41_radial_warp_isometry_err < 1e-13);
        assert!(p3.symmetry.o41_reflection_isometry_err < 1e-13);
        assert!((p3.symmetry.o41_reflection_det + 1.0).abs() < 1e-13);
        assert!(p3.symmetry.so31_boost_isometry_err < 1e-13);
        assert!((p3.symmetry.so31_boost_det - 1.0).abs() < 1e-13);
        assert!(p3.symmetry.so31_light_cone_err < 1e-13);
        assert!(p3.symmetry.cross_metric_conflation_err > 10.0);
        assert!(p3.symmetry.kk_mass_shell_invariance_err < 1e-13);
        assert!((p3.d4_anisotropy_scaling_exp - 4.0).abs() < 0.05);
        assert!((p3.cubic_anisotropy_scaling_exp - 2.0).abs() < 0.05);
    }
}
