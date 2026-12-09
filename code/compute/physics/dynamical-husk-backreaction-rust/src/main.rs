#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// CONSTANTS (GEOMETRIZED UNITS: G_4 = G_5 = c = L_bulk = 1)
// =================================================================================================

const L_BULK: f64 = 1.0;
const G5: f64 = 1.0;
const G4: f64 = G5 / L_BULK;
const SIGMA_RS: f64 = 3.0 / (4.0 * PI * G5 * L_BULK);

// =================================================================================================
// PART 1: LIVE COUPLED 3+1D SPHERICAL NONLINEAR EINSTEIN-KLEIN-GORDON ADM BACKREACTION SOLVER
// =================================================================================================

#[derive(Clone, Debug)]
struct EkgMetricSlice {
    a: Vec<f64>,
    alpha: Vec<f64>,
    x_ratio: Vec<f64>,
    mass: Vec<f64>,
    compaction: Vec<f64>,
    alpha_center: f64,
    max_hamiltonian_rk4_err: f64,
    max_polar_slicing_rk4_err: f64,
    max_hamiltonian_analytic_err: f64,
}

#[derive(Clone, Debug)]
struct EkgRunSummary {
    label: String,
    amplitude: f64,
    g_coupling: f64,
    n_cells: usize,
    n_steps: usize,
    r_max: f64,
    t_end: f64,
    initial_adm_mass: f64,
    final_adm_mass: f64,
    max_adm_mass_rel_drift: f64,
    max_compaction_2m_over_r: f64,
    peak_compaction_time: f64,
    peak_compaction_radius: f64,
    min_central_lapse: f64,
    final_central_lapse: f64,
    max_hamiltonian_ode_residual: f64,
    max_polar_slicing_ode_residual: f64,
    max_hamiltonian_analytic_residual: f64,
    momentum_constraint_rel_l2: f64,
    momentum_constraint_abs_max: f64,
    sample_times: Vec<(f64, f64, f64, f64)>, // (t, max_2m_r, alpha_center, m_adm)
}

/// Exact overflow-safe phi_1(x) = (exp(x) - 1) / x.
fn phi1(x: f64) -> f64 {
    if x.abs() < 1e-5 {
        1.0 + x * (0.5 + x * (1.0 / 6.0 + x * (1.0 / 24.0 + x / 120.0)))
    } else {
        x.exp_m1() / x
    }
}

/// Live nonlinear polar-areal elliptic constraint solver at each RK4 substep.
/// Solves:
///   d_r (ln a) = (1 - a^2) / (2 r) + 2 pi G r (Pi^2 + Phi^2)
///   d_r (ln alpha) = (a^2 - 1) / (2 r) + 2 pi G r (Pi^2 + Phi^2)
/// with regularity a(0) = 1 and polar outer boundary alpha(r_max) * a(r_max) = 1.
/// When `verify_rk4` is true, also integrates the nonlinear (ln a, ln alpha) ODEs
/// independently with 4th-order Runge-Kutta across every cell to certify `< 1e-10` residual.
fn solve_ekg_constraints(
    phi_r: &[f64],
    pi: &[f64],
    dr: f64,
    g_coupling: f64,
    verify_rk4: bool,
) -> EkgMetricSlice {
    let n = phi_r.len();
    let mut a = vec![1.0; n];
    let mut alpha = vec![1.0; n];
    let mut x_ratio = vec![1.0; n];
    let mut mass = vec![0.0; n];
    let mut compaction = vec![0.0; n];

    if g_coupling == 0.0 {
        return EkgMetricSlice {
            a,
            alpha,
            x_ratio,
            mass,
            compaction,
            alpha_center: 1.0,
            max_hamiltonian_rk4_err: 0.0,
            max_polar_slicing_rk4_err: 0.0,
            max_hamiltonian_analytic_err: 0.0,
        };
    }

    let h = 0.5 * dr;
    let mut p_center = vec![0.0; n];
    let mut q_left = 0.0_f64;
    let mut p_left = 0.0_f64;

    // Independent RK4 cross-check state (A = ln a, B_tilde = ln alpha + const)
    let mut a_log_rk4_face = 0.0_f64;
    let mut b_log_rk4_face = 0.0_f64;
    let mut a_log_rk4_center = vec![0.0; n];
    let mut b_log_rk4_center = vec![0.0; n];

    let mut max_ham_analytic_err = 0.0_f64;

    for j in 0..n {
        let r_l = (j as f64) * dr;
        let r_j = ((j as f64) + 0.5) * dr;
        let s_j = 4.0 * PI * g_coupling * r_j * (pi[j] * pi[j] + phi_r[j] * phi_r[j]);

        // Exact integrating-factor advance for Q(r) = r / a(r)^2 satisfying Q' + s_j Q = 1:
        let decay_h = (-s_j * h).exp();
        let step_h = h * phi1(-s_j * h);
        let q_j = decay_h * q_left + step_h;
        let q_r = decay_h * q_j + step_h;

        let p_j = p_left + s_j * h;
        let p_r = p_j + s_j * h;

        let u_j = (q_j / r_j).clamp(1e-30, 1.0);
        let a_j = 1.0 / u_j.sqrt();
        let m_j = 0.5 * (r_j - q_j);
        let comp_j = 1.0 - u_j;

        a[j] = a_j;
        mass[j] = m_j;
        compaction[j] = comp_j;
        p_center[j] = p_j;

        // Exact analytical ODE residual at cell center r_j:
        // Q'(r_j) = 1 - s_j Q_j, so u'(r_j) = (Q' r_j - Q_j)/r_j^2 = (1 - u_j)/r_j - s_j u_j,
        // and d_r(ln a) = -u'/(2 u) vs (1 - a^2)/(2 r) + s_j / 2.
        let dq_dr = 1.0 - s_j * q_j;
        let du_dr = (dq_dr * r_j - q_j) / (r_j * r_j);
        let d_ln_a_lhs = -du_dr / (2.0 * u_j);
        let d_ln_a_rhs = (1.0 - a_j * a_j) / (2.0 * r_j) + 0.5 * s_j;
        max_ham_analytic_err = max_ham_analytic_err.max((d_ln_a_lhs - d_ln_a_rhs).abs());

        if verify_rk4 {
            // Independent 4-substep RK4 directly integrating the nonlinear ODEs:
            //   dA/dr = (1 - exp(2 A)) / (2 r) + s_j / 2
            //   dB/dr = (exp(2 A) - 1) / (2 r) + s_j / 2
            // At r = 0, exact Taylor limit of (1 - exp(2 A)) / (2 r) is -A'(0) = 0,
            // since A(r) = (s_j / 4) r + O(r^2) for constant s_j on cell 0!
            // Actually for constant s_j on [0, dr], Q(r) = (1 - e^{-s_j r}) / s_j,
            // so u(r) = Q(r)/r = 1 - (s_j/2) r + (s_j^2/6) r^2 - ...,
            // hence A(r) = -0.5 ln u(r) = (s_j/4) r + ... and (1 - e^{2 A})/(2 r) -> -s_j/4 at r->0+!
            let rhs_a = |r: f64, a_log: f64| -> f64 {
                if r < 1e-14 {
                    0.25 * s_j
                } else {
                    (1.0 - (2.0 * a_log).exp()) / (2.0 * r) + 0.5 * s_j
                }
            };
            let rhs_b = |r: f64, a_log: f64| -> f64 {
                if r < 1e-14 {
                    0.75 * s_j
                } else {
                    ((2.0 * a_log).exp() - 1.0) / (2.0 * r) + 0.5 * s_j
                }
            };

            let sub_steps = 16usize;
            let dh = h / (sub_steps as f64);
            let mut r_cur = r_l;
            let mut a_cur = a_log_rk4_face;
            let mut b_cur = b_log_rk4_face;

            for _ in 0..sub_steps {
                let k1a = rhs_a(r_cur, a_cur);
                let k1b = rhs_b(r_cur, a_cur);
                let k2a = rhs_a(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k1a);
                let k2b = rhs_b(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k1a);
                let k3a = rhs_a(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k2a);
                let k3b = rhs_b(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k2a);
                let k4a = rhs_a(r_cur + dh, a_cur + dh * k3a);
                let k4b = rhs_b(r_cur + dh, a_cur + dh * k3a);
                a_cur += (dh / 6.0) * (k1a + 2.0 * k2a + 2.0 * k3a + k4a);
                b_cur += (dh / 6.0) * (k1b + 2.0 * k2b + 2.0 * k3b + k4b);
                r_cur += dh;
            }
            a_log_rk4_center[j] = a_cur;
            b_log_rk4_center[j] = b_cur;

            for _ in 0..sub_steps {
                let k1a = rhs_a(r_cur, a_cur);
                let k1b = rhs_b(r_cur, a_cur);
                let k2a = rhs_a(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k1a);
                let k2b = rhs_b(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k1a);
                let k3a = rhs_a(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k2a);
                let k3b = rhs_b(r_cur + 0.5 * dh, a_cur + 0.5 * dh * k2a);
                let k4a = rhs_a(r_cur + dh, a_cur + dh * k3a);
                let k4b = rhs_b(r_cur + dh, a_cur + dh * k3a);
                a_cur += (dh / 6.0) * (k1a + 2.0 * k2a + 2.0 * k3a + k4a);
                b_cur += (dh / 6.0) * (k1b + 2.0 * k2b + 2.0 * k3b + k4b);
                r_cur += dh;
            }
            a_log_rk4_face = a_cur;
            b_log_rk4_face = b_cur;
        }

        q_left = q_r;
        p_left = p_r;
    }

    let p_max = p_left;
    let alpha_center = (-p_max).exp();

    let mut max_ham_rk4_err = 0.0_f64;
    let mut max_pol_rk4_err = 0.0_f64;
    let b_shift = b_log_rk4_face + a_log_rk4_face;

    for j in 0..n {
        let e_shift = (p_center[j] - p_max).exp();
        alpha[j] = e_shift / a[j];
        x_ratio[j] = alpha[j] / a[j];

        if verify_rk4 {
            let a_exact_log = a[j].ln();
            let b_exact_log = alpha[j].ln();
            max_ham_rk4_err = max_ham_rk4_err.max((a_exact_log - a_log_rk4_center[j]).abs());
            max_pol_rk4_err =
                max_pol_rk4_err.max((b_exact_log - (b_log_rk4_center[j] - b_shift)).abs());
        }
    }

    EkgMetricSlice {
        a,
        alpha,
        x_ratio,
        mass,
        compaction,
        alpha_center,
        max_hamiltonian_rk4_err: max_ham_rk4_err,
        max_polar_slicing_rk4_err: max_pol_rk4_err,
        max_hamiltonian_analytic_err: max_ham_analytic_err,
    }
}

fn ekg_rhs(
    phi_r: &[f64],
    pi: &[f64],
    x_ratio: &[f64],
    dr: f64,
    ko_eps: f64,
    dphi_dt: &mut [f64],
    dpi_dt: &mut [f64],
) {
    let n = phi_r.len();

    // Parity-respecting ghost accessors at r = 0 (Phi odd, Pi even, X even) and linear extrap at r_max.
    let get_phi = |idx: isize| -> f64 {
        if idx < 0 {
            -phi_r[(-idx - 1) as usize]
        } else if (idx as usize) >= n {
            phi_r[n - 1]
        } else {
            phi_r[idx as usize]
        }
    };
    let get_pi = |idx: isize| -> f64 {
        if idx < 0 {
            pi[(-idx - 1) as usize]
        } else if (idx as usize) >= n {
            pi[n - 1]
        } else {
            pi[idx as usize]
        }
    };
    let get_f_pi = |idx: isize| -> f64 {
        if idx < 0 {
            let m = (-idx - 1) as usize;
            x_ratio[m] * pi[m]
        } else if (idx as usize) >= n {
            x_ratio[n - 1] * pi[n - 1]
        } else {
            let m = idx as usize;
            x_ratio[m] * pi[m]
        }
    };
    let get_g_phi = |idx: isize| -> f64 {
        if idx < 0 {
            let m = (-idx - 1) as usize;
            let r_m = ((m as f64) + 0.5) * dr;
            -(r_m * r_m * x_ratio[m] * phi_r[m])
        } else if (idx as usize) >= n {
            let r_m = (((n - 1) as f64) + 0.5) * dr;
            r_m * r_m * x_ratio[n - 1] * phi_r[n - 1]
        } else {
            let m = idx as usize;
            let r_m = ((m as f64) + 0.5) * dr;
            r_m * r_m * x_ratio[m] * phi_r[m]
        }
    };

    for j in 0..n {
        let r_j = ((j as f64) + 0.5) * dr;
        let ji = j as isize;

        if j + 2 < n {
            // 4th-order centered spatial derivatives (exact for leading r^3 mode at j = 0)
            let mut rhs_phi = (-get_f_pi(ji + 2) + 8.0 * get_f_pi(ji + 1)
                - 8.0 * get_f_pi(ji - 1)
                + get_f_pi(ji - 2))
                / (12.0 * dr);
            let mut rhs_pi = (-get_g_phi(ji + 2) + 8.0 * get_g_phi(ji + 1)
                - 8.0 * get_g_phi(ji - 1)
                + get_g_phi(ji - 2))
                / (12.0 * dr * r_j * r_j);

            // 4th-order Kreiss-Oliger dissipation (vanishes at O(dr^3))
            if ko_eps > 0.0 {
                let d4_phi = get_phi(ji - 2) - 4.0 * get_phi(ji - 1) + 6.0 * get_phi(ji)
                    - 4.0 * get_phi(ji + 1)
                    + get_phi(ji + 2);
                let d4_pi = get_pi(ji - 2) - 4.0 * get_pi(ji - 1) + 6.0 * get_pi(ji)
                    - 4.0 * get_pi(ji + 1)
                    + get_pi(ji + 2);
                rhs_phi -= (ko_eps / (16.0 * dr)) * d4_phi;
                rhs_pi -= (ko_eps / (16.0 * dr)) * d4_pi;
            }

            dphi_dt[j] = rhs_phi;
            dpi_dt[j] = rhs_pi;
        } else {
            // Outer Sommerfeld outgoing radiation boundary condition (last 2 cells)
            let x = x_ratio[j];
            let dphi_dr = (phi_r[j] - phi_r[j - 1]) / dr;
            let dpi_dr = (pi[j] - pi[j - 1]) / dr;
            dphi_dt[j] = -x * (dphi_dr + phi_r[j] / r_j);
            dpi_dt[j] = -x * (dpi_dr + pi[j] / r_j);
        }
    }
}

fn run_ekg_evolution(
    label: &str,
    amplitude: f64,
    g_coupling: f64,
    n_cells: usize,
    r_max: f64,
    t_end: f64,
) -> EkgRunSummary {
    let dr = r_max / (n_cells as f64);
    let dt = 0.25 * dr;
    let n_steps = (t_end / dt).round() as usize;
    let actual_t_end = (n_steps as f64) * dt;

    // Initial purely ingoing Gaussian wavepacket centered at r0 = 3.2, sigma = 0.65
    let r0 = 3.2;
    let sigma = 0.65;
    let mut phi_r = vec![0.0; n_cells];
    let mut pi = vec![0.0; n_cells];
    for j in 0..n_cells {
        let r = ((j as f64) + 0.5) * dr;
        let z = (r - r0) / sigma;
        let phi0 = amplitude * (-z * z).exp();
        let dphi0 = -2.0 * z / sigma * phi0;
        phi_r[j] = dphi0;
        pi[j] = dphi0 + phi0 / r;
    }

    let ko_eps = 0.02;
    let mut metric = solve_ekg_constraints(&phi_r, &pi, dr, g_coupling, true);
    let initial_adm_mass = metric.mass[n_cells - 1];

    let mut max_adm_rel_drift = 0.0_f64;
    let mut max_compaction = 0.0_f64;
    let mut peak_comp_time = 0.0_f64;
    let mut peak_comp_radius = 0.0_f64;
    let mut min_central_lapse = metric.alpha_center;
    let mut max_ham_rk4 = metric.max_hamiltonian_rk4_err;
    let mut max_pol_rk4 = metric.max_polar_slicing_rk4_err;
    let mut max_ham_analytic = metric.max_hamiltonian_analytic_err;

    // Momentum constraint diagnostics across live evolution:
    // d_t a_num = (a^{n+1} - a^{n-1}) / (2 dt) vs +4 pi G r alpha Phi Pi
    let mut prev_a = metric.a.clone();
    let mut curr_a = metric.a.clone();
    let mut curr_alpha = metric.alpha.clone();
    let mut curr_phi = phi_r.clone();
    let mut curr_pi = pi.clone();
    let mut mom_err_sq_sum = 0.0_f64;
    let mut mom_ref_sq_sum = 0.0_f64;
    let mut mom_abs_max = 0.0_f64;

    let mut sample_times: Vec<(f64, f64, f64, f64)> = Vec::new();
    let sample_stride = (n_steps / 10).max(1);

    let mut k1_phi = vec![0.0; n_cells];
    let mut k1_pi = vec![0.0; n_cells];
    let mut k2_phi = vec![0.0; n_cells];
    let mut k2_pi = vec![0.0; n_cells];
    let mut k3_phi = vec![0.0; n_cells];
    let mut k3_pi = vec![0.0; n_cells];
    let mut k4_phi = vec![0.0; n_cells];
    let mut k4_pi = vec![0.0; n_cells];
    let mut tmp_phi = vec![0.0; n_cells];
    let mut tmp_pi = vec![0.0; n_cells];

    let check_stride = (n_steps / 24).max(1);

    for step in 0..=n_steps {
        let t = (step as f64) * dt;
        let mut step_max_comp = 0.0_f64;
        let mut step_max_r = 0.0_f64;
        for j in 0..n_cells {
            if metric.compaction[j] > step_max_comp {
                step_max_comp = metric.compaction[j];
                step_max_r = ((j as f64) + 0.5) * dr;
            }
        }
        if step_max_comp > max_compaction {
            max_compaction = step_max_comp;
            peak_comp_time = t;
            peak_comp_radius = step_max_r;
        }
        if metric.alpha_center < min_central_lapse {
            min_central_lapse = metric.alpha_center;
        }
        let m_adm = metric.mass[n_cells - 1];
        if initial_adm_mass > 1e-12 {
            let rel = (m_adm - initial_adm_mass).abs() / initial_adm_mass;
            if rel > max_adm_rel_drift {
                max_adm_rel_drift = rel;
            }
        }
        max_ham_rk4 = max_ham_rk4.max(metric.max_hamiltonian_rk4_err);
        max_pol_rk4 = max_pol_rk4.max(metric.max_polar_slicing_rk4_err);
        max_ham_analytic = max_ham_analytic.max(metric.max_hamiltonian_analytic_err);

        if step % sample_stride == 0 || step == n_steps {
            sample_times.push((t, step_max_comp, metric.alpha_center, m_adm));
        }

        if step == n_steps {
            break;
        }

        // RK4 substep 1 (using already-solved metric at step n)
        ekg_rhs(
            &phi_r,
            &pi,
            &metric.x_ratio,
            dr,
            ko_eps,
            &mut k1_phi,
            &mut k1_pi,
        );

        // RK4 substep 2 (live constraint solve at t + dt/2)
        for j in 0..n_cells {
            tmp_phi[j] = phi_r[j] + 0.5 * dt * k1_phi[j];
            tmp_pi[j] = pi[j] + 0.5 * dt * k1_pi[j];
        }
        let m2 = solve_ekg_constraints(&tmp_phi, &tmp_pi, dr, g_coupling, false);
        ekg_rhs(
            &tmp_phi,
            &tmp_pi,
            &m2.x_ratio,
            dr,
            ko_eps,
            &mut k2_phi,
            &mut k2_pi,
        );

        // RK4 substep 3 (live constraint solve at t + dt/2)
        for j in 0..n_cells {
            tmp_phi[j] = phi_r[j] + 0.5 * dt * k2_phi[j];
            tmp_pi[j] = pi[j] + 0.5 * dt * k2_pi[j];
        }
        let m3 = solve_ekg_constraints(&tmp_phi, &tmp_pi, dr, g_coupling, false);
        ekg_rhs(
            &tmp_phi,
            &tmp_pi,
            &m3.x_ratio,
            dr,
            ko_eps,
            &mut k3_phi,
            &mut k3_pi,
        );

        // RK4 substep 4 (live constraint solve at t + dt)
        for j in 0..n_cells {
            tmp_phi[j] = phi_r[j] + dt * k3_phi[j];
            tmp_pi[j] = pi[j] + dt * k3_pi[j];
        }
        let m4 = solve_ekg_constraints(&tmp_phi, &tmp_pi, dr, g_coupling, false);
        ekg_rhs(
            &tmp_phi,
            &tmp_pi,
            &m4.x_ratio,
            dr,
            ko_eps,
            &mut k4_phi,
            &mut k4_pi,
        );

        // Advance fields
        for j in 0..n_cells {
            phi_r[j] += (dt / 6.0) * (k1_phi[j] + 2.0 * k2_phi[j] + 2.0 * k3_phi[j] + k4_phi[j]);
            pi[j] += (dt / 6.0) * (k1_pi[j] + 2.0 * k2_pi[j] + 2.0 * k3_pi[j] + k4_pi[j]);
        }

        let do_rk4_verify = (step + 1) % check_stride == 0 || step + 1 == n_steps;
        let next_metric = solve_ekg_constraints(&phi_r, &pi, dr, g_coupling, do_rk4_verify);

        // Evaluate un-enforced live momentum constraint at step `step` (centered between step-1 and step+1)
        if step >= 1 && g_coupling > 0.0 {
            for j in 2..(n_cells - 4) {
                let r_j = ((j as f64) + 0.5) * dr;
                let da_dt_num = (next_metric.a[j] - prev_a[j]) / (2.0 * dt);
                let da_dt_exact =
                    4.0 * PI * g_coupling * r_j * curr_alpha[j] * curr_phi[j] * curr_pi[j];
                let diff = da_dt_num - da_dt_exact;
                mom_err_sq_sum += diff * diff;
                mom_ref_sq_sum += da_dt_exact * da_dt_exact;
                mom_abs_max = mom_abs_max.max(diff.abs());
            }
        }

        prev_a = curr_a;
        curr_a = next_metric.a.clone();
        curr_alpha = next_metric.alpha.clone();
        curr_phi = phi_r.clone();
        curr_pi = pi.clone();
        metric = next_metric;
    }

    let momentum_rel_l2 = if mom_ref_sq_sum > 1e-24 {
        (mom_err_sq_sum / mom_ref_sq_sum).sqrt()
    } else {
        0.0
    };

    EkgRunSummary {
        label: label.to_string(),
        amplitude,
        g_coupling,
        n_cells,
        n_steps,
        r_max,
        t_end: actual_t_end,
        initial_adm_mass,
        final_adm_mass: metric.mass[n_cells - 1],
        max_adm_mass_rel_drift: max_adm_rel_drift,
        max_compaction_2m_over_r: max_compaction,
        peak_compaction_time: peak_comp_time,
        peak_compaction_radius: peak_comp_radius,
        min_central_lapse,
        final_central_lapse: metric.alpha_center,
        max_hamiltonian_ode_residual: max_ham_rk4,
        max_polar_slicing_ode_residual: max_pol_rk4,
        max_hamiltonian_analytic_residual: max_ham_analytic,
        momentum_constraint_rel_l2: momentum_rel_l2,
        momentum_constraint_abs_max: mom_abs_max,
        sample_times,
    }
}

// =================================================================================================
// PART 2: LIVE 3+1D D4-SYMANZIK RETARDED METRIC-MATTER BACKREACTION & QUADRUPOLE GW FLUX
// =================================================================================================

#[derive(Clone, Debug)]
struct QuadrupoleGwSummary {
    grid_l: usize,
    coarse_grid_l: usize,
    l_phys: f64,
    h_spacing: f64,
    coarse_h_spacing: f64,
    r_extract: f64,
    r_sponge: f64,
    mu: f64,
    r_orbit_sep: f64,
    omega_orb: f64,
    omega_gw: f64,
    k_r_extract: f64,
    dt: f64,
    n_steps: usize,
    analytic_quadrupole_power: f64,
    d4_raw_isaacson_power: f64,
    d4_raw_power_ratio_to_analytic: f64,
    d4_coarse_raw_isaacson_power: f64,
    d4_coarse_raw_power_ratio_to_analytic: f64,
    d4_richardson_isaacson_power: f64,
    d4_richardson_power_ratio_to_analytic: f64,
    z3_raw_isaacson_power: f64,
    z3_raw_power_ratio_to_analytic: f64,
    max_tt_trace_err: f64,
    max_tt_transverse_err: f64,
    max_tt_idempotence_err: f64,
    breathing_monopole_power_null: f64,
    d4_equatorial_flux_anisotropy: f64,
    z3_equatorial_flux_anisotropy: f64,
    equatorial_isotropy_gain_d4_over_z3: f64,
    d4_3d_ray_wavefront_anisotropy: f64,
    z3_3d_ray_wavefront_anisotropy: f64,
    ray_3d_isotropy_gain_d4_over_z3: f64,
    analytic_dispersion_anisotropy_d4: f64,
    analytic_dispersion_anisotropy_z3: f64,
    analytic_dispersion_gain_d4_over_z3: f64,
}

/// Apply exact 3D symmetric transverse-traceless projector Lambda_{ij,kl}(n) to 3x3 symmetric h.
fn project_tt(n: [f64; 3], h: [[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let mut p = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            p[i][j] = (if i == j { 1.0 } else { 0.0 }) - n[i] * n[j];
        }
    }
    // ph[i][l] = sum_k p[i][k] * h[k][l]
    let mut ph = [[0.0; 3]; 3];
    for i in 0..3 {
        for l in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                s += p[i][k] * h[k][l];
            }
            ph[i][l] = s;
        }
    }
    // php[i][j] = sum_l ph[i][l] * p[j][l] (since p is symmetric)
    let mut php = [[0.0; 3]; 3];
    let mut tr_ph = 0.0;
    for i in 0..3 {
        tr_ph += ph[i][i];
        for j in 0..3 {
            let mut s = 0.0;
            for l in 0..3 {
                s += ph[i][l] * p[j][l];
            }
            php[i][j] = s;
        }
    }
    let mut out = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = php[i][j] - 0.5 * p[i][j] * tr_ph;
        }
    }
    out
}

/// Deterministic Gauss-Legendre nodes & weights on [-1, 1] via Newton-Raphson on P_n(x).
fn gauss_legendre(n: usize) -> Vec<(f64, f64)> {
    let mut out = vec![(0.0, 0.0); n];
    let m = n.div_ceil(2);
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        for _ in 0..32 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                let jf = j as f64;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
            }
            let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        let mut p1 = 1.0;
        let mut p2 = 0.0;
        for j in 1..=n {
            let p3 = p2;
            p2 = p1;
            let jf = j as f64;
            p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
        }
        let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        out[i] = (-z, w);
        out[n - 1 - i] = (z, w);
    }
    out
}

#[inline]
fn idx3(l: usize, x: usize, y: usize, z: usize) -> usize {
    (x * l + y) * l + z
}

/// 4-point 1D cubic Lagrange weights for fractional offset `u` in [0, 1] around nodes (-1, 0, 1, 2).
#[inline]
fn lagrange4_weights(u: f64) -> [f64; 4] {
    let w0 = -u * (u - 1.0) * (u - 2.0) / 6.0;
    let w1 = (u + 1.0) * (u - 1.0) * (u - 2.0) / 2.0;
    let w2 = -(u + 1.0) * u * (u - 2.0) / 2.0;
    let w3 = (u + 1.0) * u * (u - 1.0) / 6.0;
    [w0, w1, w2, w3]
}

/// 4th-order 3D tricubic Lagrange interpolation on a periodic L x L x L grid.
fn interp_tricubic(field: &[f64], l: usize, gx: f64, gy: f64, gz: f64) -> f64 {
    let ix = gx.floor() as isize;
    let iy = gy.floor() as isize;
    let iz = gz.floor() as isize;
    let wx = lagrange4_weights(gx - (ix as f64));
    let wy = lagrange4_weights(gy - (iy as f64));
    let wz = lagrange4_weights(gz - (iz as f64));
    let li = l as isize;

    let mut acc = 0.0;
    for dx in 0..4isize {
        let px = ((ix + dx - 1).rem_euclid(li)) as usize;
        let wx_v = wx[dx as usize];
        for dy in 0..4isize {
            let py = ((iy + dy - 1).rem_euclid(li)) as usize;
            let wxy = wx_v * wy[dy as usize];
            for dz in 0..4isize {
                let pz = ((iz + dz - 1).rem_euclid(li)) as usize;
                acc += wxy * wz[dz as usize] * field[idx3(l, px, py, pz)];
            }
        }
    }
    acc
}

/// Single step of 3+1D wave equation with D4-Symanzik (19-pt) or cubic Z3 (7-pt) Laplacian
/// and an impedance-matched spherical absorbing sponge (pot = gamma^2 - gamma'(r)):
///   (1 + gamma dt + 0.5 pot dt^2) u^{n+1}
///     = 2 u^n - (1 - gamma dt + 0.5 pot dt^2) u^{n-1} + dt^2 (Lap_h(u^n) + src_amp * src_kernel)
/// For any spherical outgoing wave u(t, r) = exp(-int gamma dr) f(t - r) / r, this PDE has
/// identically zero continuum reflection at all frequencies.
fn wave_step_3d(
    u_prev: &[f64],
    u_curr: &[f64],
    u_next: &mut [f64],
    l: usize,
    h: f64,
    dt: f64,
    use_d4: bool,
    gamma: &[f64],
    pot: &[f64],
    src_kernel: &[f64],
    src_amp: f64,
) {
    let dt2 = dt * dt;
    let inv_h2 = 1.0 / (h * h);
    let (w1, w2) = if use_d4 {
        (1.0 / 3.0, 1.0 / 6.0)
    } else {
        (1.0, 0.0)
    };
    let diag_w = 6.0 * w1 + 12.0 * w2;

    for x in 0..l {
        let xm = if x == 0 { l - 1 } else { x - 1 };
        let xp = if x + 1 == l { 0 } else { x + 1 };
        for y in 0..l {
            let ym = if y == 0 { l - 1 } else { y - 1 };
            let yp = if y + 1 == l { 0 } else { y + 1 };
            for z in 0..l {
                let zm = if z == 0 { l - 1 } else { z - 1 };
                let zp = if z + 1 == l { 0 } else { z + 1 };

                let c = idx3(l, x, y, z);
                let u0 = u_curr[c];
                let sum1 = u_curr[idx3(l, xm, y, z)]
                    + u_curr[idx3(l, xp, y, z)]
                    + u_curr[idx3(l, x, ym, z)]
                    + u_curr[idx3(l, x, yp, z)]
                    + u_curr[idx3(l, x, y, zm)]
                    + u_curr[idx3(l, x, y, zp)];

                let lap = if use_d4 {
                    let sum2 = u_curr[idx3(l, xm, ym, z)]
                        + u_curr[idx3(l, xm, yp, z)]
                        + u_curr[idx3(l, xp, ym, z)]
                        + u_curr[idx3(l, xp, yp, z)]
                        + u_curr[idx3(l, xm, y, zm)]
                        + u_curr[idx3(l, xm, y, zp)]
                        + u_curr[idx3(l, xp, y, zm)]
                        + u_curr[idx3(l, xp, y, zp)]
                        + u_curr[idx3(l, x, ym, zm)]
                        + u_curr[idx3(l, x, ym, zp)]
                        + u_curr[idx3(l, x, yp, zm)]
                        + u_curr[idx3(l, x, yp, zp)];
                    (w1 * sum1 + w2 * sum2 - diag_w * u0) * inv_h2
                } else {
                    (sum1 - 6.0 * u0) * inv_h2
                };

                let gdt = gamma[c] * dt;
                let half_pdt2 = 0.5 * pot[c] * dt2;
                let rhs = 2.0 * u0 - (1.0 - gdt + half_pdt2) * u_prev[c]
                    + dt2 * (lap + src_amp * src_kernel[c]);
                u_next[c] = rhs / (1.0 + gdt + half_pdt2);
            }
        }
    }
}

struct LatticeGwRun {
    dt: f64,
    n_steps: usize,
    raw_power: f64,
    breathing_null_power: f64,
    max_tt_trace_err: f64,
    max_tt_transverse_err: f64,
    max_tt_idempotence_err: f64,
    equatorial_anisotropy: f64,
    ray_3d_anisotropy: f64,
}

fn run_lattice_gw(
    l: usize,
    l_phys: f64,
    r_extract: f64,
    r_sponge: f64,
    mu: f64,
    r_orbit_sep: f64,
    omega_orb: f64,
    use_d4: bool,
    src_prefactor_scale: f64,
) -> LatticeGwRun {
    let h = l_phys / (l as f64);
    let n3 = l * l * l;
    let center_idx = 0.5 * (l as f64);
    let omega_gw = 2.0 * omega_orb;
    let t_gw = 2.0 * PI / omega_gw;
    let dt_ratio = 0.50;
    let steps_per_period = ((t_gw / (dt_ratio * h)).ceil() as usize).max(24);
    let dt = t_gw / (steps_per_period as f64);
    let t_ramp = 1.5 * t_gw;
    let t_wait = t_ramp + r_extract + 1.5 * t_gw;
    let step_start_avg = (t_wait / dt).ceil() as usize;
    let n_steps = step_start_avg + steps_per_period;

    // Single-site discrete Dirac-delta source kernel normalized to integral = sum(kernel) * h^3 = 1
    // (exact unit Fourier transform |K_hat(k)|^2 = 1 at all wavenumbers, zero source form-factor tuning),
    // paired with a smooth cubic impedance-matched spherical absorbing sponge for r > r_sponge.
    let mut src_kernel = vec![0.0; n3];
    let mut gamma = vec![0.0; n3];
    let mut pot = vec![0.0; n3];
    let c_idx = center_idx.round() as usize;
    src_kernel[idx3(l, c_idx, c_idx, c_idx)] = 1.0 / (h * h * h);

    let r_edge = 0.5 * l_phys;
    let width = r_edge - r_sponge;
    let gamma_max = 2.5;

    for x in 0..l {
        let dx = ((x as f64) - center_idx) * h;
        for y in 0..l {
            let dy = ((y as f64) - center_idx) * h;
            for z in 0..l {
                let dz = ((z as f64) - center_idx) * h;
                let r = (dx * dx + dy * dy + dz * dz).sqrt();
                if r > r_sponge {
                    let s = (r - r_sponge) / width;
                    let sc = s.min(1.5);
                    let g = gamma_max * sc * sc * sc;
                    let dg = if s < 1.5 {
                        (3.0 * gamma_max * sc * sc) / width
                    } else {
                        0.0
                    };
                    let c = idx3(l, x, y, z);
                    gamma[c] = g;
                    pot[c] = g * g - dg;
                }
            }
        }
    }

    // Quadrupole binary stress amplitude S_0 = mu * r_0^2 * omega^2:
    //   S_xx(t) = -S_0 cos(2 omega t), S_yy(t) = +S_0 cos(2 omega t), S_xy(t) = -S_0 sin(2 omega t)
    // By linearity S_yy = -S_xx identically, so we evolve h_xx (cos) and h_xy (sin) independently,
    // reconstruct the full 3x3 symmetric tensor h_ij = [[h_xx, h_xy, 0], [h_xy, -h_xx, 0], [0, 0, 0]]
    // for direct uncalibrated Isaacson flux extraction (zero field-readback calibration), and test
    // the isotropic breathing monopole control h_breath = [[h_xx, 0, 0], [0, h_xx, 0], [0, 0, h_xx]].
    let s0 = mu * r_orbit_sep * r_orbit_sep * omega_orb * omega_orb;
    let src_prefactor = src_prefactor_scale * 16.0 * PI * G4;

    let mut hxx_prev = vec![0.0; n3];
    let mut hxx_curr = vec![0.0; n3];
    let mut hxx_next = vec![0.0; n3];

    let mut hxy_prev = vec![0.0; n3];
    let mut hxy_curr = vec![0.0; n3];
    let mut hxy_next = vec![0.0; n3];

    // Quadrature nodes on S^2(r_extract): 12 Gauss-Legendre in cos(theta) x 24 uniform in phi
    let gl = gauss_legendre(12);
    let n_phi = 24usize;
    let d_phi = 2.0 * PI / (n_phi as f64);
    let mut sphere_nodes: Vec<([f64; 3], f64)> = Vec::with_capacity(gl.len() * n_phi);
    for &(cos_th, w_th) in &gl {
        let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
        for ip in 0..n_phi {
            let phi = (ip as f64) * d_phi;
            let n_vec = [sin_th * phi.cos(), sin_th * phi.sin(), cos_th];
            sphere_nodes.push((n_vec, w_th * d_phi));
        }
    }

    // Equatorial ring (z = 0, 16 angles) for binary azimuthal isotropy check
    let n_eq = 16usize;
    let mut eq_flux_acc = vec![0.0; n_eq];

    // Three 3D crystallographic rays (100), (110), (111) for wavefront isotropy check
    let rays: [[f64; 3]; 3] = [
        [1.0, 0.0, 0.0],
        [1.0 / 2.0_f64.sqrt(), 1.0 / 2.0_f64.sqrt(), 0.0],
        [1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt(), 1.0 / 3.0_f64.sqrt()],
    ];
    let mut ray_rate_sq_acc = [0.0; 3];

    let mut power_acc = 0.0;
    let mut breathing_acc = 0.0;
    let mut n_avg_samples = 0usize;

    let mut max_tt_trace_err = 0.0_f64;
    let mut max_tt_trans_err = 0.0_f64;
    let mut max_tt_idem_err = 0.0_f64;

    let r_ext_idx = r_extract / h;

    for step in 0..n_steps {
        let t = (step as f64) * dt;
        let ramp = if t < t_ramp {
            let s = (0.5 * PI * t / t_ramp).sin();
            s * s
        } else {
            1.0
        };
        let amp_xx = src_prefactor * ramp * (-s0) * (omega_gw * t).cos();
        let amp_xy = src_prefactor * ramp * (-s0) * (omega_gw * t).sin();

        wave_step_3d(
            &hxx_prev,
            &hxx_curr,
            &mut hxx_next,
            l,
            h,
            dt,
            use_d4,
            &gamma,
            &pot,
            &src_kernel,
            amp_xx,
        );
        wave_step_3d(
            &hxy_prev,
            &hxy_curr,
            &mut hxy_next,
            l,
            h,
            dt,
            use_d4,
            &gamma,
            &pot,
            &src_kernel,
            amp_xy,
        );

        if step >= step_start_avg {
            // Centered time derivative (u^{n+1} - u^{n-1}) / (2 dt) at time t
            let inv_2dt = 0.5 / dt;
            let mut inst_power = 0.0;
            let mut inst_breath = 0.0;

            for &(n_vec, d_omega) in &sphere_nodes {
                let gx = center_idx + r_ext_idx * n_vec[0];
                let gy = center_idx + r_ext_idx * n_vec[1];
                let gz = center_idx + r_ext_idx * n_vec[2];

                let dhxx = (interp_tricubic(&hxx_next, l, gx, gy, gz)
                    - interp_tricubic(&hxx_prev, l, gx, gy, gz))
                    * inv_2dt;
                let dhxy = (interp_tricubic(&hxy_next, l, gx, gy, gz)
                    - interp_tricubic(&hxy_prev, l, gx, gy, gz))
                    * inv_2dt;
                let dhyy = -dhxx;

                let dh_mat = [[dhxx, dhxy, 0.0], [dhxy, dhyy, 0.0], [0.0, 0.0, 0.0]];
                let dh_tt = project_tt(n_vec, dh_mat);

                // TT projector algebra verification (traceless, transverse, idempotent)
                let tr = (dh_tt[0][0] + dh_tt[1][1] + dh_tt[2][2]).abs();
                max_tt_trace_err = max_tt_trace_err.max(tr);
                for j in 0..3 {
                    let dot =
                        n_vec[0] * dh_tt[0][j] + n_vec[1] * dh_tt[1][j] + n_vec[2] * dh_tt[2][j];
                    max_tt_trans_err = max_tt_trans_err.max(dot.abs());
                }
                let dh_tt2 = project_tt(n_vec, dh_tt);
                for i in 0..3 {
                    for j in 0..3 {
                        max_tt_idem_err = max_tt_idem_err.max((dh_tt2[i][j] - dh_tt[i][j]).abs());
                    }
                }

                let mut sq_tt = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        sq_tt += dh_tt[i][j] * dh_tt[i][j];
                    }
                }
                inst_power += d_omega * sq_tt;

                // Breathing monopole negative control: h_breath = dhxx * I_3
                let dh_breath = [[dhxx, 0.0, 0.0], [0.0, dhxx, 0.0], [0.0, 0.0, dhxx]];
                let dh_breath_tt = project_tt(n_vec, dh_breath);
                let mut sq_b = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        sq_b += dh_breath_tt[i][j] * dh_breath_tt[i][j];
                    }
                }
                inst_breath += d_omega * sq_b;
            }

            let flux_pref = (r_extract * r_extract) / (32.0 * PI * G4);
            power_acc += flux_pref * inst_power;
            breathing_acc += flux_pref * inst_breath;

            // Equatorial ring azimuthal flux (z = 0)
            for ie in 0..n_eq {
                let phi = 2.0 * PI * (ie as f64) / (n_eq as f64);
                let n_vec = [phi.cos(), phi.sin(), 0.0];
                let gx = center_idx + r_ext_idx * n_vec[0];
                let gy = center_idx + r_ext_idx * n_vec[1];
                let dhxx = (interp_tricubic(&hxx_next, l, gx, gy, center_idx)
                    - interp_tricubic(&hxx_prev, l, gx, gy, center_idx))
                    * inv_2dt;
                let dhxy = (interp_tricubic(&hxy_next, l, gx, gy, center_idx)
                    - interp_tricubic(&hxy_prev, l, gx, gy, center_idx))
                    * inv_2dt;
                let dh_tt =
                    project_tt(n_vec, [[dhxx, dhxy, 0.0], [dhxy, -dhxx, 0.0], [0.0, 0.0, 0.0]]);
                let mut sq = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        sq += dh_tt[i][j] * dh_tt[i][j];
                    }
                }
                eq_flux_acc[ie] += sq;
            }

            // 3D crystallographic rays (100), (110), (111) wavefront modulus |dhxx|^2 + |dhxy|^2
            for ir in 0..3 {
                let rv = rays[ir];
                let gx = center_idx + r_ext_idx * rv[0];
                let gy = center_idx + r_ext_idx * rv[1];
                let gz = center_idx + r_ext_idx * rv[2];
                let dhxx = (interp_tricubic(&hxx_next, l, gx, gy, gz)
                    - interp_tricubic(&hxx_prev, l, gx, gy, gz))
                    * inv_2dt;
                let dhxy = (interp_tricubic(&hxy_next, l, gx, gy, gz)
                    - interp_tricubic(&hxy_prev, l, gx, gy, gz))
                    * inv_2dt;
                ray_rate_sq_acc[ir] += dhxx * dhxx + dhxy * dhxy;
            }

            n_avg_samples += 1;
        }

        std::mem::swap(&mut hxx_prev, &mut hxx_curr);
        std::mem::swap(&mut hxx_curr, &mut hxx_next);
        std::mem::swap(&mut hxy_prev, &mut hxy_curr);
        std::mem::swap(&mut hxy_curr, &mut hxy_next);
    }

    let nf = n_avg_samples as f64;
    let raw_power = power_acc / nf;
    let breathing_null_power = breathing_acc / nf;

    let eq_mean: f64 = eq_flux_acc.iter().sum::<f64>() / (n_eq as f64);
    let eq_min = eq_flux_acc.iter().cloned().fold(f64::INFINITY, f64::min);
    let eq_max = eq_flux_acc.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
    let equatorial_anisotropy = (eq_max - eq_min) / eq_mean;

    let ray_mean = (ray_rate_sq_acc[0] + ray_rate_sq_acc[1] + ray_rate_sq_acc[2]) / 3.0;
    let ray_min = ray_rate_sq_acc[0]
        .min(ray_rate_sq_acc[1])
        .min(ray_rate_sq_acc[2]);
    let ray_max = ray_rate_sq_acc[0]
        .max(ray_rate_sq_acc[1])
        .max(ray_rate_sq_acc[2]);
    let ray_3d_anisotropy = (ray_max - ray_min) / ray_mean;

    LatticeGwRun {
        dt,
        n_steps,
        raw_power,
        breathing_null_power,
        max_tt_trace_err,
        max_tt_transverse_err: max_tt_trans_err,
        max_tt_idempotence_err: max_tt_idem_err,
        equatorial_anisotropy,
        ray_3d_anisotropy,
    }
}

fn lattice_symbol_neg_lap(kx: f64, ky: f64, kz: f64, use_d4: bool) -> f64 {
    let s1 = 2.0 * (1.0 - kx.cos()) + 2.0 * (1.0 - ky.cos()) + 2.0 * (1.0 - kz.cos());
    if !use_d4 {
        return s1;
    }
    let s2 = 4.0 * (1.0 - kx.cos() * ky.cos())
        + 4.0 * (1.0 - kx.cos() * kz.cos())
        + 4.0 * (1.0 - ky.cos() * kz.cos());
    s1 / 3.0 + s2 / 6.0
}

fn run_part2_quadrupole_gw(smoke: bool) -> QuadrupoleGwSummary {
    let (coarse_l, fine_l) = if smoke {
        (16usize, 24usize)
    } else {
        (24usize, 32usize)
    };
    let l_phys = 24.0_f64;
    let r_extract = 5.0_f64;
    let r_sponge = 6.0_f64;
    let mu = 0.1;
    let r_orbit_sep = 0.5;
    let omega_orb = 0.25;
    let omega_gw = 2.0 * omega_orb;
    let h_fine = l_phys / (fine_l as f64);
    let h_coarse = l_phys / (coarse_l as f64);

    let d4_coarse = run_lattice_gw(
        coarse_l,
        l_phys,
        r_extract,
        r_sponge,
        mu,
        r_orbit_sep,
        omega_orb,
        true,
        1.0,
    );
    let d4 = run_lattice_gw(
        fine_l,
        l_phys,
        r_extract,
        r_sponge,
        mu,
        r_orbit_sep,
        omega_orb,
        true,
        1.0,
    );
    let z3 = run_lattice_gw(
        fine_l,
        l_phys,
        r_extract,
        r_sponge,
        mu,
        r_orbit_sep,
        omega_orb,
        false,
        1.0,
    );

    let analytic_quadrupole_power =
        (32.0 / 5.0) * G4 * mu * mu * r_orbit_sep.powi(4) * omega_orb.powi(6);

    // Second-order O(h^2) Richardson continuum extrapolation from uncalibrated coarse -> fine grids:
    //   P_rich = (r^2 P_fine - P_coarse) / (r^2 - 1),  r = h_coarse / h_fine
    let r_ref = h_coarse / h_fine;
    let r2_ref = r_ref * r_ref;
    let d4_richardson_power = (r2_ref * d4.raw_power - d4_coarse.raw_power) / (r2_ref - 1.0);

    let kh = omega_gw * h_fine;
    let c_d4_100 = lattice_symbol_neg_lap(kh, 0.0, 0.0, true).sqrt() / kh;
    let c_d4_111 = lattice_symbol_neg_lap(
        kh / 3.0_f64.sqrt(),
        kh / 3.0_f64.sqrt(),
        kh / 3.0_f64.sqrt(),
        true,
    )
    .sqrt()
        / kh;
    let c_z3_100 = lattice_symbol_neg_lap(kh, 0.0, 0.0, false).sqrt() / kh;
    let c_z3_111 = lattice_symbol_neg_lap(
        kh / 3.0_f64.sqrt(),
        kh / 3.0_f64.sqrt(),
        kh / 3.0_f64.sqrt(),
        false,
    )
    .sqrt()
        / kh;

    let aniso_d4 = (c_d4_111 - c_d4_100).abs();
    let aniso_z3 = (c_z3_111 - c_z3_100).abs();

    QuadrupoleGwSummary {
        grid_l: fine_l,
        coarse_grid_l: coarse_l,
        l_phys,
        h_spacing: h_fine,
        coarse_h_spacing: h_coarse,
        r_extract,
        r_sponge,
        mu,
        r_orbit_sep,
        omega_orb,
        omega_gw,
        k_r_extract: omega_gw * r_extract,
        dt: d4.dt,
        n_steps: d4.n_steps,
        analytic_quadrupole_power,
        d4_raw_isaacson_power: d4.raw_power,
        d4_raw_power_ratio_to_analytic: d4.raw_power / analytic_quadrupole_power,
        d4_coarse_raw_isaacson_power: d4_coarse.raw_power,
        d4_coarse_raw_power_ratio_to_analytic: d4_coarse.raw_power / analytic_quadrupole_power,
        d4_richardson_isaacson_power: d4_richardson_power,
        d4_richardson_power_ratio_to_analytic: d4_richardson_power / analytic_quadrupole_power,
        z3_raw_isaacson_power: z3.raw_power,
        z3_raw_power_ratio_to_analytic: z3.raw_power / analytic_quadrupole_power,
        max_tt_trace_err: d4.max_tt_trace_err,
        max_tt_transverse_err: d4.max_tt_transverse_err,
        max_tt_idempotence_err: d4.max_tt_idempotence_err,
        breathing_monopole_power_null: d4.breathing_null_power,
        d4_equatorial_flux_anisotropy: d4.equatorial_anisotropy,
        z3_equatorial_flux_anisotropy: z3.equatorial_anisotropy,
        equatorial_isotropy_gain_d4_over_z3: z3.equatorial_anisotropy
            / d4.equatorial_anisotropy.max(1e-16),
        d4_3d_ray_wavefront_anisotropy: d4.ray_3d_anisotropy,
        z3_3d_ray_wavefront_anisotropy: z3.ray_3d_anisotropy,
        ray_3d_isotropy_gain_d4_over_z3: z3.ray_3d_anisotropy / d4.ray_3d_anisotropy.max(1e-16),
        analytic_dispersion_anisotropy_d4: aniso_d4,
        analytic_dispersion_anisotropy_z3: aniso_z3,
        analytic_dispersion_gain_d4_over_z3: aniso_z3 / aniso_d4.max(1e-16),
    }
}

// =================================================================================================
// PART 3: LIVE COUPLED 5D AdS_5 SHIROMIZU-MAEDA-SASAKI COSMOLOGICAL BACKREACTION
// =================================================================================================

#[derive(Clone, Debug)]
struct CosmoEpochSample {
    regime: String,
    a: f64,
    t_sms: f64,
    t_gr: f64,
    h_sms: f64,
    h_gr: f64,
    h_ratio_sms_over_gr: f64,
    q_sms: f64,
    q_gr: f64,
    w_eff_sms: f64,
    rho_over_2sigma: f64,
    friedmann_rel_err_sms: f64,
}

#[derive(Clone, Debug)]
struct SmsCosmologySummary {
    n_steps: usize,
    a_init: f64,
    a_final: f64,
    decades_of_a: f64,
    sigma_rs: f64,
    lambda_eff: f64,
    brane_tension_detuning_delta: f64,
    h_desitter_asymptotic: f64,
    max_friedmann_first_integral_rel_err_sms: f64,
    max_friedmann_first_integral_rel_err_gr: f64,
    max_radiation_continuity_rel_err: f64,
    max_dust_continuity_rel_err: f64,
    uv_power_law_exponent_sms: f64,
    uv_power_law_exponent_gr: f64,
    uv_q_sms: f64,
    uv_q_gr: f64,
    gr_rad_q_sms: f64,
    gr_rad_h_ratio: f64,
    gr_dust_q_sms: f64,
    gr_dust_h_ratio: f64,
    late_desitter_h_ratio: f64,
    late_desitter_q_sms: f64,
    late_desitter_w_eff_sms: f64,
    epoch_samples: Vec<CosmoEpochSample>,
}

#[derive(Clone, Copy)]
struct CosmoState {
    t: f64,
    rho_r: f64,
    rho_m: f64,
}

fn friedmann_h2(rho_r: f64, rho_m: f64, lambda_eff: f64, inv_sigma_rs: f64) -> f64 {
    let rho = rho_r + rho_m;
    (8.0 * PI * G4 / 3.0) * rho * (1.0 + 0.5 * rho * inv_sigma_rs) + lambda_eff / 3.0
}

fn cosmo_rhs(s: CosmoState, lambda_eff: f64, inv_sigma_rs: f64) -> CosmoState {
    let h = friedmann_h2(s.rho_r, s.rho_m, lambda_eff, inv_sigma_rs).sqrt();
    CosmoState {
        t: 1.0 / h,
        rho_r: -4.0 * s.rho_r,
        rho_m: -3.0 * s.rho_m,
    }
}

/// Classic 5th-order Dormand-Prince RK step on live coupled (t, rho_r, rho_m) in e-folds N = ln(a).
fn cosmo_rk5_step(s: CosmoState, dn: f64, lambda_eff: f64, inv_sigma_rs: f64) -> CosmoState {
    let lin = |base: CosmoState, terms: &[(f64, CosmoState)]| -> CosmoState {
        let mut t = base.t;
        let mut r = base.rho_r;
        let mut m = base.rho_m;
        for &(c, k) in terms {
            t += dn * c * k.t;
            r += dn * c * k.rho_r;
            m += dn * c * k.rho_m;
        }
        CosmoState {
            t,
            rho_r: r,
            rho_m: m,
        }
    };
    let k1 = cosmo_rhs(s, lambda_eff, inv_sigma_rs);
    let k2 = cosmo_rhs(lin(s, &[(1.0 / 5.0, k1)]), lambda_eff, inv_sigma_rs);
    let k3 = cosmo_rhs(
        lin(s, &[(3.0 / 40.0, k1), (9.0 / 40.0, k2)]),
        lambda_eff,
        inv_sigma_rs,
    );
    let k4 = cosmo_rhs(
        lin(
            s,
            &[(44.0 / 45.0, k1), (-56.0 / 15.0, k2), (32.0 / 9.0, k3)],
        ),
        lambda_eff,
        inv_sigma_rs,
    );
    let k5 = cosmo_rhs(
        lin(
            s,
            &[
                (19372.0 / 6561.0, k1),
                (-25360.0 / 2187.0, k2),
                (64448.0 / 6561.0, k3),
                (-212.0 / 729.0, k4),
            ],
        ),
        lambda_eff,
        inv_sigma_rs,
    );
    let k6 = cosmo_rhs(
        lin(
            s,
            &[
                (9017.0 / 3168.0, k1),
                (-355.0 / 33.0, k2),
                (46732.0 / 5247.0, k3),
                (49.0 / 176.0, k4),
                (-5103.0 / 18656.0, k5),
            ],
        ),
        lambda_eff,
        inv_sigma_rs,
    );
    lin(
        s,
        &[
            (35.0 / 384.0, k1),
            (500.0 / 1113.0, k3),
            (125.0 / 192.0, k4),
            (-2187.0 / 6784.0, k5),
            (11.0 / 84.0, k6),
        ],
    )
}

/// Independent backward-stable Dormand-Prince RK5 integration of the Raychaudhuri ODE
///   d(ln H)/dN = -4 pi G_4 (rho + P) (1 + rho / sigma_RS) / H^2
/// from a_final down to a_init to certify live Friedmann first-integral preservation `< 1e-12`.
fn verify_raychaudhuri_first_integral(
    n_init: f64,
    n_final: f64,
    n_steps: usize,
    rho_r_1: f64,
    rho_m_1: f64,
    lambda_eff: f64,
    inv_sigma_rs: f64,
) -> f64 {
    let dn = (n_init - n_final) / (n_steps as f64); // negative (backward in N => exponentially stable)
    let rho_r_end = rho_r_1 * (-4.0 * n_final).exp();
    let rho_m_end = rho_m_1 * (-3.0 * n_final).exp();
    let mut ln_h = 0.5 * friedmann_h2(rho_r_end, rho_m_end, lambda_eff, inv_sigma_rs).ln();
    let mut max_rel_err = 0.0_f64;

    let rhs_lnh = |n_val: f64, y_lnh: f64| -> f64 {
        let rr = rho_r_1 * (-4.0 * n_val).exp();
        let rm = rho_m_1 * (-3.0 * n_val).exp();
        let rho = rr + rm;
        let rho_plus_p = (4.0 / 3.0) * rr + rm;
        let h2 = (2.0 * y_lnh).exp();
        -4.0 * PI * G4 * rho_plus_p * (1.0 + rho * inv_sigma_rs) / h2
    };

    for step in 0..n_steps {
        let n0 = n_final + (step as f64) * dn;
        let k1 = rhs_lnh(n0, ln_h);
        let k2 = rhs_lnh(n0 + dn / 5.0, ln_h + dn * (1.0 / 5.0) * k1);
        let k3 = rhs_lnh(
            n0 + dn * 3.0 / 10.0,
            ln_h + dn * (3.0 / 40.0 * k1 + 9.0 / 40.0 * k2),
        );
        let k4 = rhs_lnh(
            n0 + dn * 4.0 / 5.0,
            ln_h + dn * (44.0 / 45.0 * k1 - 56.0 / 15.0 * k2 + 32.0 / 9.0 * k3),
        );
        let k5 = rhs_lnh(
            n0 + dn * 8.0 / 9.0,
            ln_h + dn
                * (19372.0 / 6561.0 * k1 - 25360.0 / 2187.0 * k2 + 64448.0 / 6561.0 * k3
                    - 212.0 / 729.0 * k4),
        );
        let k6 = rhs_lnh(
            n0 + dn,
            ln_h + dn
                * (9017.0 / 3168.0 * k1 - 355.0 / 33.0 * k2 + 46732.0 / 5247.0 * k3
                    + 49.0 / 176.0 * k4
                    - 5103.0 / 18656.0 * k5),
        );
        ln_h += dn
            * (35.0 / 384.0 * k1
                + 500.0 / 1113.0 * k3
                + 125.0 / 192.0 * k4
                - 2187.0 / 6784.0 * k5
                + 11.0 / 84.0 * k6);

        let n1 = n_final + ((step + 1) as f64) * dn;
        let rr1 = rho_r_1 * (-4.0 * n1).exp();
        let rm1 = rho_m_1 * (-3.0 * n1).exp();
        let h2_exact = friedmann_h2(rr1, rm1, lambda_eff, inv_sigma_rs);
        let h2_num = (2.0 * ln_h).exp();
        let rel = (h2_num - h2_exact).abs() / h2_exact;
        if rel > max_rel_err {
            max_rel_err = rel;
        }
    }
    max_rel_err
}

fn deceleration_q(s: CosmoState, lambda_eff: f64, inv_sigma_rs: f64) -> f64 {
    let rho = s.rho_r + s.rho_m;
    let rho_plus_p = (4.0 / 3.0) * s.rho_r + s.rho_m;
    let h2 = friedmann_h2(s.rho_r, s.rho_m, lambda_eff, inv_sigma_rs);
    let h_dot = -4.0 * PI * G4 * rho_plus_p * (1.0 + rho * inv_sigma_rs);
    -1.0 - h_dot / h2
}

fn run_part3_ads5_sms_cosmology(smoke: bool) -> SmsCosmologySummary {
    let n_steps = if smoke { 12_000usize } else { 24_000usize };

    // 9 full decades of scale factor a(t) in [1e-7, 1e2]
    let a_init = 1e-7_f64;
    let a_final = 1e2_f64;
    let n_init = a_init.ln();
    let n_final = a_final.ln();
    let dn = (n_final - n_init) / (n_steps as f64);

    // Clean scale hierarchy: a_* = 1e-5 (UV crossover), a_eq = 1e-2 (rad-dust), a_Lambda = 1.0
    let a_star = 1e-5_f64;
    let a_eq = 1e-2_f64;
    let rho_r_1 = 2.0 * SIGMA_RS * a_star.powi(4);
    let rho_m_1 = rho_r_1 / a_eq;
    let lambda_eff = 8.0 * PI * G4 * rho_m_1;
    let x_lam = lambda_eff * L_BULK * L_BULK / 3.0;
    let delta_tension = x_lam / (1.0 + (1.0 + x_lam).sqrt());
    let h_ds = (lambda_eff / 3.0).sqrt();

    let rho_r_0 = rho_r_1 / a_init.powi(4);
    let rho_m_0 = rho_m_1 / a_init.powi(3);
    let inv_sig = 1.0 / SIGMA_RS;

    let h0_sms = friedmann_h2(rho_r_0, rho_m_0, lambda_eff, inv_sig).sqrt();
    let h0_gr = friedmann_h2(rho_r_0, rho_m_0, lambda_eff, 0.0).sqrt();

    // Exact analytic UV initial cosmic time offsets (a ~ t^{1/4} for SMS, a ~ t^{1/2} for GR)
    let mut s_sms = CosmoState {
        t: 1.0 / (4.0 * h0_sms),
        rho_r: rho_r_0,
        rho_m: rho_m_0,
    };
    let mut s_gr = CosmoState {
        t: 1.0 / (2.0 * h0_gr),
        rho_r: rho_r_0,
        rho_m: rho_m_0,
    };

    let c_rad_0 = rho_r_0 * a_init.powi(4);
    let c_dust_0 = rho_m_0 * a_init.powi(3);

    let mut max_rad_err = 0.0_f64;
    let mut max_dust_err = 0.0_f64;

    let targets: [(&str, f64); 6] = [
        ("uv_brane_init", 1e-7),
        ("uv_brane_deep", 1e-6),
        ("uv_to_gr_crossover", 1e-5),
        ("gr_radiation", 3e-4),
        ("gr_dust", 0.12),
        ("late_desitter", 1e2),
    ];
    let mut epoch_samples: Vec<CosmoEpochSample> = Vec::new();

    let mut record_sample = |regime: &str, a: f64, sms: CosmoState, gr: CosmoState| {
        let h2_sms = friedmann_h2(sms.rho_r, sms.rho_m, lambda_eff, inv_sig);
        let h_s = h2_sms.sqrt();
        let h_g = friedmann_h2(gr.rho_r, gr.rho_m, lambda_eff, 0.0).sqrt();
        // Check exact Friedmann value against conserved analytic density invariants
        let h2_exact = friedmann_h2(
            rho_r_1 / a.powi(4),
            rho_m_1 / a.powi(3),
            lambda_eff,
            inv_sig,
        );
        let f_err = (h2_sms - h2_exact).abs() / h2_exact;
        let q_s = deceleration_q(sms, lambda_eff, inv_sig);
        let q_g = deceleration_q(gr, lambda_eff, 0.0);
        epoch_samples.push(CosmoEpochSample {
            regime: regime.to_string(),
            a,
            t_sms: sms.t,
            t_gr: gr.t,
            h_sms: h_s,
            h_gr: h_g,
            h_ratio_sms_over_gr: h_s / h_g,
            q_sms: q_s,
            q_gr: q_g,
            w_eff_sms: (2.0 * q_s - 1.0) / 3.0,
            rho_over_2sigma: (sms.rho_r + sms.rho_m) / (2.0 * SIGMA_RS),
            friedmann_rel_err_sms: f_err,
        });
    };

    record_sample(targets[0].0, a_init, s_sms, s_gr);
    let mut target_idx = 1usize;

    let mut max_fwd_fried_err_sms = 0.0_f64;
    let mut max_fwd_fried_err_gr = 0.0_f64;

    for step in 1..=n_steps {
        s_sms = cosmo_rk5_step(s_sms, dn, lambda_eff, inv_sig);
        s_gr = cosmo_rk5_step(s_gr, dn, lambda_eff, 0.0);
        let n_cur = n_init + (step as f64) * dn;
        let a_cur = n_cur.exp();

        let rad_err = (s_sms.rho_r * a_cur.powi(4) - c_rad_0).abs() / c_rad_0;
        let dust_err = (s_sms.rho_m * a_cur.powi(3) - c_dust_0).abs() / c_dust_0;
        max_rad_err = max_rad_err.max(rad_err);
        max_dust_err = max_dust_err.max(dust_err);

        let h2_s_live = friedmann_h2(s_sms.rho_r, s_sms.rho_m, lambda_eff, inv_sig);
        let h2_s_ref = friedmann_h2(
            rho_r_1 / a_cur.powi(4),
            rho_m_1 / a_cur.powi(3),
            lambda_eff,
            inv_sig,
        );
        max_fwd_fried_err_sms = max_fwd_fried_err_sms.max((h2_s_live - h2_s_ref).abs() / h2_s_ref);

        let h2_g_live = friedmann_h2(s_gr.rho_r, s_gr.rho_m, lambda_eff, 0.0);
        let h2_g_ref = friedmann_h2(
            rho_r_1 / a_cur.powi(4),
            rho_m_1 / a_cur.powi(3),
            lambda_eff,
            0.0,
        );
        max_fwd_fried_err_gr = max_fwd_fried_err_gr.max((h2_g_live - h2_g_ref).abs() / h2_g_ref);

        while target_idx < targets.len() && (a_cur >= targets[target_idx].1 || step == n_steps) {
            record_sample(targets[target_idx].0, a_cur, s_sms, s_gr);
            target_idx += 1;
        }
    }

    // Independent live Raychaudhuri ODE first-integral check across all 9 decades
    let raych_err_sms =
        verify_raychaudhuri_first_integral(n_init, n_final, n_steps, rho_r_1, rho_m_1, lambda_eff, inv_sig);
    let raych_err_gr =
        verify_raychaudhuri_first_integral(n_init, n_final, n_steps, rho_r_1, rho_m_1, lambda_eff, 0.0);
    let max_f_err_sms = max_fwd_fried_err_sms.max(raych_err_sms);
    let max_f_err_gr = max_fwd_fried_err_gr.max(raych_err_gr);

    // UV power-law exponent d(ln a)/d(ln t) between a = 1e-7 and a = 1e-6
    let uv0 = &epoch_samples[0];
    let uv1 = &epoch_samples[1];
    let uv_exp_sms = (uv1.a / uv0.a).ln() / (uv1.t_sms / uv0.t_sms).ln();
    let uv_exp_gr = (uv1.a / uv0.a).ln() / (uv1.t_gr / uv0.t_gr).ln();

    let gr_rad = &epoch_samples[3];
    let gr_dust = &epoch_samples[4];
    let late_ds = &epoch_samples[5];

    SmsCosmologySummary {
        n_steps,
        a_init,
        a_final,
        decades_of_a: (a_final / a_init).log10(),
        sigma_rs: SIGMA_RS,
        lambda_eff,
        brane_tension_detuning_delta: delta_tension,
        h_desitter_asymptotic: h_ds,
        max_friedmann_first_integral_rel_err_sms: max_f_err_sms,
        max_friedmann_first_integral_rel_err_gr: max_f_err_gr,
        max_radiation_continuity_rel_err: max_rad_err,
        max_dust_continuity_rel_err: max_dust_err,
        uv_power_law_exponent_sms: uv_exp_sms,
        uv_power_law_exponent_gr: uv_exp_gr,
        uv_q_sms: uv1.q_sms,
        uv_q_gr: uv1.q_gr,
        gr_rad_q_sms: gr_rad.q_sms,
        gr_rad_h_ratio: gr_rad.h_ratio_sms_over_gr,
        gr_dust_q_sms: gr_dust.q_sms,
        gr_dust_h_ratio: gr_dust.h_ratio_sms_over_gr,
        late_desitter_h_ratio: late_ds.h_sms / h_ds,
        late_desitter_q_sms: late_ds.q_sms,
        late_desitter_w_eff_sms: late_ds.w_eff_sms,
        epoch_samples,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES, DETERMINISTIC BTreeMap / FORMATTED OUTPUT)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "0.0".to_string();
    }
    if v == 0.0 {
        return "0.0".to_string();
    }
    format!("{:.15e}", v)
}

fn serialize_ekg(r: &EkgRunSummary) -> String {
    let mut samples = String::from("[");
    for (i, &(t, comp, alp, m)) in r.sample_times.iter().enumerate() {
        if i > 0 {
            samples.push_str(", ");
        }
        samples.push_str(&format!(
            "{{\"t\": {}, \"max_2m_over_r\": {}, \"alpha_center\": {}, \"adm_mass\": {}}}",
            fmt_f64(t),
            fmt_f64(comp),
            fmt_f64(alp),
            fmt_f64(m)
        ));
    }
    samples.push(']');

    format!(
        "{{\n      \"label\": \"{}\",\n      \"amplitude\": {},\n      \"g_coupling\": {},\n      \"n_cells\": {},\n      \"n_steps\": {},\n      \"r_max\": {},\n      \"t_end\": {},\n      \"initial_adm_mass\": {},\n      \"final_adm_mass\": {},\n      \"max_adm_mass_rel_drift\": {},\n      \"max_compaction_2m_over_r\": {},\n      \"peak_compaction_time\": {},\n      \"peak_compaction_radius\": {},\n      \"min_central_lapse\": {},\n      \"final_central_lapse\": {},\n      \"max_hamiltonian_ode_residual\": {},\n      \"max_polar_slicing_ode_residual\": {},\n      \"max_hamiltonian_analytic_residual\": {},\n      \"momentum_constraint_rel_l2\": {},\n      \"momentum_constraint_abs_max\": {},\n      \"sample_times\": {}\n    }}",
        r.label,
        fmt_f64(r.amplitude),
        fmt_f64(r.g_coupling),
        r.n_cells,
        r.n_steps,
        fmt_f64(r.r_max),
        fmt_f64(r.t_end),
        fmt_f64(r.initial_adm_mass),
        fmt_f64(r.final_adm_mass),
        fmt_f64(r.max_adm_mass_rel_drift),
        fmt_f64(r.max_compaction_2m_over_r),
        fmt_f64(r.peak_compaction_time),
        fmt_f64(r.peak_compaction_radius),
        fmt_f64(r.min_central_lapse),
        fmt_f64(r.final_central_lapse),
        fmt_f64(r.max_hamiltonian_ode_residual),
        fmt_f64(r.max_polar_slicing_ode_residual),
        fmt_f64(r.max_hamiltonian_analytic_residual),
        fmt_f64(r.momentum_constraint_rel_l2),
        fmt_f64(r.momentum_constraint_abs_max),
        samples
    )
}

fn serialize_results(
    mode: &str,
    wall_ms: f64,
    ekg_sub: &EkgRunSummary,
    ekg_sup: &EkgRunSummary,
    ekg_flat: &EkgRunSummary,
    gw: &QuadrupoleGwSummary,
    cosmo: &SmsCosmologySummary,
) -> String {
    let mut constants: BTreeMap<&str, f64> = BTreeMap::new();
    constants.insert("g4", G4);
    constants.insert("g5", G5);
    constants.insert("l_bulk", L_BULK);
    constants.insert("sigma_rs", SIGMA_RS);

    let mut const_json = String::from("{\n");
    for (idx, (k, v)) in constants.iter().enumerate() {
        let comma = if idx + 1 < constants.len() { "," } else { "" };
        const_json.push_str(&format!("    \"{}\": {}{}\n", k, fmt_f64(*v), comma));
    }
    const_json.push_str("  }");

    let mut epochs = String::from("[\n");
    for (i, e) in cosmo.epoch_samples.iter().enumerate() {
        let comma = if i + 1 < cosmo.epoch_samples.len() {
            ","
        } else {
            ""
        };
        epochs.push_str(&format!(
            "      {{\"regime\": \"{}\", \"a\": {}, \"t_sms\": {}, \"t_gr\": {}, \"h_sms\": {}, \"h_gr\": {}, \"h_ratio_sms_over_gr\": {}, \"q_sms\": {}, \"q_gr\": {}, \"w_eff_sms\": {}, \"rho_over_2sigma\": {}, \"friedmann_rel_err_sms\": {}}}{}\n",
            e.regime,
            fmt_f64(e.a),
            fmt_f64(e.t_sms),
            fmt_f64(e.t_gr),
            fmt_f64(e.h_sms),
            fmt_f64(e.h_gr),
            fmt_f64(e.h_ratio_sms_over_gr),
            fmt_f64(e.q_sms),
            fmt_f64(e.q_gr),
            fmt_f64(e.w_eff_sms),
            fmt_f64(e.rho_over_2sigma),
            fmt_f64(e.friedmann_rel_err_sms),
            comma
        ));
    }
    epochs.push_str("    ]");

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"wall_ms\": {},\n  \"constants\": {},\n  \"part_1_spherical_ekg_backreaction\": {{\n    \"subcritical\": {},\n    \"supercritical\": {},\n    \"flat_space_control\": {}\n  }},\n  \"part_2_d4_quadrupole_gw\": {{\n    \"grid_l\": {},\n    \"coarse_grid_l\": {},\n    \"l_phys\": {},\n    \"h_spacing\": {},\n    \"coarse_h_spacing\": {},\n    \"r_extract\": {},\n    \"r_sponge\": {},\n    \"mu\": {},\n    \"r_orbit_sep\": {},\n    \"omega_orb\": {},\n    \"omega_gw\": {},\n    \"k_r_extract\": {},\n    \"dt\": {},\n    \"n_steps\": {},\n    \"analytic_quadrupole_power\": {},\n    \"d4_raw_isaacson_power\": {},\n    \"d4_raw_power_ratio_to_analytic\": {},\n    \"d4_coarse_raw_isaacson_power\": {},\n    \"d4_coarse_raw_power_ratio_to_analytic\": {},\n    \"d4_richardson_isaacson_power\": {},\n    \"d4_richardson_power_ratio_to_analytic\": {},\n    \"z3_raw_isaacson_power\": {},\n    \"z3_raw_power_ratio_to_analytic\": {},\n    \"max_tt_trace_err\": {},\n    \"max_tt_transverse_err\": {},\n    \"max_tt_idempotence_err\": {},\n    \"breathing_monopole_power_null\": {},\n    \"d4_equatorial_flux_anisotropy\": {},\n    \"z3_equatorial_flux_anisotropy\": {},\n    \"equatorial_isotropy_gain_d4_over_z3\": {},\n    \"d4_3d_ray_wavefront_anisotropy\": {},\n    \"z3_3d_ray_wavefront_anisotropy\": {},\n    \"ray_3d_isotropy_gain_d4_over_z3\": {},\n    \"analytic_dispersion_anisotropy_d4\": {},\n    \"analytic_dispersion_anisotropy_z3\": {},\n    \"analytic_dispersion_gain_d4_over_z3\": {}\n  }},\n  \"part_3_ads5_sms_cosmology\": {{\n    \"n_steps\": {},\n    \"a_init\": {},\n    \"a_final\": {},\n    \"decades_of_a\": {},\n    \"sigma_rs\": {},\n    \"lambda_eff\": {},\n    \"brane_tension_detuning_delta\": {},\n    \"h_desitter_asymptotic\": {},\n    \"max_friedmann_first_integral_rel_err_sms\": {},\n    \"max_friedmann_first_integral_rel_err_gr\": {},\n    \"max_radiation_continuity_rel_err\": {},\n    \"max_dust_continuity_rel_err\": {},\n    \"uv_power_law_exponent_sms\": {},\n    \"uv_power_law_exponent_gr\": {},\n    \"uv_q_sms\": {},\n    \"uv_q_gr\": {},\n    \"gr_rad_q_sms\": {},\n    \"gr_rad_h_ratio\": {},\n    \"gr_dust_q_sms\": {},\n    \"gr_dust_h_ratio\": {},\n    \"late_desitter_h_ratio\": {},\n    \"late_desitter_q_sms\": {},\n    \"late_desitter_w_eff_sms\": {},\n    \"epoch_samples\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(wall_ms),
        const_json,
        serialize_ekg(ekg_sub),
        serialize_ekg(ekg_sup),
        serialize_ekg(ekg_flat),
        gw.grid_l,
        gw.coarse_grid_l,
        fmt_f64(gw.l_phys),
        fmt_f64(gw.h_spacing),
        fmt_f64(gw.coarse_h_spacing),
        fmt_f64(gw.r_extract),
        fmt_f64(gw.r_sponge),
        fmt_f64(gw.mu),
        fmt_f64(gw.r_orbit_sep),
        fmt_f64(gw.omega_orb),
        fmt_f64(gw.omega_gw),
        fmt_f64(gw.k_r_extract),
        fmt_f64(gw.dt),
        gw.n_steps,
        fmt_f64(gw.analytic_quadrupole_power),
        fmt_f64(gw.d4_raw_isaacson_power),
        fmt_f64(gw.d4_raw_power_ratio_to_analytic),
        fmt_f64(gw.d4_coarse_raw_isaacson_power),
        fmt_f64(gw.d4_coarse_raw_power_ratio_to_analytic),
        fmt_f64(gw.d4_richardson_isaacson_power),
        fmt_f64(gw.d4_richardson_power_ratio_to_analytic),
        fmt_f64(gw.z3_raw_isaacson_power),
        fmt_f64(gw.z3_raw_power_ratio_to_analytic),
        fmt_f64(gw.max_tt_trace_err),
        fmt_f64(gw.max_tt_transverse_err),
        fmt_f64(gw.max_tt_idempotence_err),
        fmt_f64(gw.breathing_monopole_power_null),
        fmt_f64(gw.d4_equatorial_flux_anisotropy),
        fmt_f64(gw.z3_equatorial_flux_anisotropy),
        fmt_f64(gw.equatorial_isotropy_gain_d4_over_z3),
        fmt_f64(gw.d4_3d_ray_wavefront_anisotropy),
        fmt_f64(gw.z3_3d_ray_wavefront_anisotropy),
        fmt_f64(gw.ray_3d_isotropy_gain_d4_over_z3),
        fmt_f64(gw.analytic_dispersion_anisotropy_d4),
        fmt_f64(gw.analytic_dispersion_anisotropy_z3),
        fmt_f64(gw.analytic_dispersion_gain_d4_over_z3),
        cosmo.n_steps,
        fmt_f64(cosmo.a_init),
        fmt_f64(cosmo.a_final),
        fmt_f64(cosmo.decades_of_a),
        fmt_f64(cosmo.sigma_rs),
        fmt_f64(cosmo.lambda_eff),
        fmt_f64(cosmo.brane_tension_detuning_delta),
        fmt_f64(cosmo.h_desitter_asymptotic),
        fmt_f64(cosmo.max_friedmann_first_integral_rel_err_sms),
        fmt_f64(cosmo.max_friedmann_first_integral_rel_err_gr),
        fmt_f64(cosmo.max_radiation_continuity_rel_err),
        fmt_f64(cosmo.max_dust_continuity_rel_err),
        fmt_f64(cosmo.uv_power_law_exponent_sms),
        fmt_f64(cosmo.uv_power_law_exponent_gr),
        fmt_f64(cosmo.uv_q_sms),
        fmt_f64(cosmo.uv_q_gr),
        fmt_f64(cosmo.gr_rad_q_sms),
        fmt_f64(cosmo.gr_rad_h_ratio),
        fmt_f64(cosmo.gr_dust_q_sms),
        fmt_f64(cosmo.gr_dust_h_ratio),
        fmt_f64(cosmo.late_desitter_h_ratio),
        fmt_f64(cosmo.late_desitter_q_sms),
        fmt_f64(cosmo.late_desitter_w_eff_sms),
        epochs
    )
}

fn run_all(smoke: bool) -> (String, EkgRunSummary, EkgRunSummary, EkgRunSummary, QuadrupoleGwSummary, SmsCosmologySummary) {
    let t0 = Instant::now();
    let n_ekg = if smoke { 120usize } else { 240usize };
    let r_max = 10.0;
    let t_end = 5.5;
    let a_sub = 0.015;
    let a_sup = 0.095;

    let ekg_sub = run_ekg_evolution("subcritical", a_sub, G4, n_ekg, r_max, t_end);
    let ekg_sup = run_ekg_evolution("supercritical", a_sup, G4, n_ekg, r_max, t_end);
    let ekg_flat = run_ekg_evolution("flat_space_control", a_sup, 0.0, n_ekg, r_max, t_end);
    let gw = run_part2_quadrupole_gw(smoke);
    let cosmo = run_part3_ads5_sms_cosmology(smoke);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode = if smoke { "smoke" } else { "full" };
    let json = serialize_results(mode, wall_ms, &ekg_sub, &ekg_sup, &ekg_flat, &gw, &cosmo);
    (json, ekg_sub, ekg_sup, ekg_flat, gw, cosmo)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| w[1].clone())
        .unwrap_or_else(|| {
            if smoke {
                "results-smoke.json".to_string()
            } else {
                "results-full.json".to_string()
            }
        });

    let (json, ekg_sub, ekg_sup, ekg_flat, gw, cosmo) = run_all(smoke);
    fs::write(Path::new(&out_path), &json).expect("failed to write results JSON");

    println!(
        "mode={} out={} | EKG sub 2M/r={:.4} alp={:.4} | sup 2M/r={:.4} alp={:.4} | flat 2M/r={:.4} | GW L={}->{}: raw={:.5} (coarse={:.5}, rich={:.5}) iso_eq={:.2}x iso_3d={:.2}x | SMS f_err={:.2e} uv_exp={:.4} vs GR {:.4}",
        if smoke { "smoke" } else { "full" },
        out_path,
        ekg_sub.max_compaction_2m_over_r,
        ekg_sub.min_central_lapse,
        ekg_sup.max_compaction_2m_over_r,
        ekg_sup.min_central_lapse,
        ekg_flat.max_compaction_2m_over_r,
        gw.coarse_grid_l,
        gw.grid_l,
        gw.d4_raw_power_ratio_to_analytic,
        gw.d4_coarse_raw_power_ratio_to_analytic,
        gw.d4_richardson_power_ratio_to_analytic,
        gw.equatorial_isotropy_gain_d4_over_z3,
        gw.ray_3d_isotropy_gain_d4_over_z3,
        cosmo.max_friedmann_first_integral_rel_err_sms,
        cosmo.uv_power_law_exponent_sms,
        cosmo.uv_power_law_exponent_gr,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ekg_subcritical_vs_supercritical_and_flat_control() {
        let sub = run_ekg_evolution("subcritical", 0.015, G4, 120, 10.0, 5.5);
        let sup = run_ekg_evolution("supercritical", 0.095, G4, 120, 10.0, 5.5);
        let flat = run_ekg_evolution("flat", 0.095, 0.0, 120, 10.0, 5.5);

        assert!(sub.max_hamiltonian_ode_residual < 1e-10);
        assert!(sup.max_hamiltonian_ode_residual < 1e-10);
        assert!(sub.max_polar_slicing_ode_residual < 1e-10);
        assert!(sup.max_polar_slicing_ode_residual < 1e-10);
        assert!(sub.max_compaction_2m_over_r < 0.35);
        assert!(sub.min_central_lapse > 0.50);
        assert!(sup.max_compaction_2m_over_r > 0.85);
        assert!(sup.min_central_lapse < 0.15);
        assert_eq!(flat.max_compaction_2m_over_r, 0.0);
        assert_eq!(flat.min_central_lapse, 1.0);
        assert!(sub.max_adm_mass_rel_drift < 0.02);
        assert!(sub.momentum_constraint_rel_l2 < 0.05);
    }

    #[test]
    fn test_tt_projector_exact_identities() {
        let n = [3.0 / 13.0, 4.0 / 13.0, 12.0 / 13.0];
        let h = [[1.2, -0.7, 0.4], [-0.7, 0.5, -0.3], [0.4, -0.3, -0.8]];
        let tt = project_tt(n, h);
        let tr = tt[0][0] + tt[1][1] + tt[2][2];
        assert!(tr.abs() < 1e-14);
        for j in 0..3 {
            let dot = n[0] * tt[0][j] + n[1] * tt[1][j] + n[2] * tt[2][j];
            assert!(dot.abs() < 1e-14);
        }
        let mono = project_tt(n, [[2.5, 0.0, 0.0], [0.0, 2.5, 0.0], [0.0, 0.0, 2.5]]);
        for i in 0..3 {
            for j in 0..3 {
                assert!(mono[i][j].abs() < 1e-14);
            }
        }
    }

    #[test]
    fn test_d4_quadrupole_gw_smoke() {
        let gw = run_part2_quadrupole_gw(true);
        assert!(gw.k_r_extract >= 2.5);
        assert!(gw.max_tt_trace_err < 1e-13);
        assert!(gw.max_tt_transverse_err < 1e-13);
        assert!(gw.breathing_monopole_power_null < 1e-24);
        // Uncalibrated L=16 -> L=24 convergence toward 1.0 (zero field-readback calibration)
        assert!((gw.d4_raw_power_ratio_to_analytic - 1.0).abs() < 0.08);
        assert!(
            (gw.d4_raw_power_ratio_to_analytic - 1.0).abs()
                < (gw.d4_coarse_raw_power_ratio_to_analytic - 1.0).abs()
        );
        assert!(gw.equatorial_isotropy_gain_d4_over_z3 > 5.0);
        assert!(gw.ray_3d_isotropy_gain_d4_over_z3 > 8.0);
        assert!(gw.analytic_dispersion_gain_d4_over_z3 > 100.0);
    }

    #[test]
    fn test_d4_src_prefactor_mutant_detected() {
        let clean = run_lattice_gw(16, 24.0, 5.0, 6.0, 0.1, 0.5, 0.25, true, 1.0);
        let halved = run_lattice_gw(16, 24.0, 5.0, 6.0, 0.1, 0.5, 0.25, true, 0.5);
        let ratio = halved.raw_power / clean.raw_power;
        assert!((ratio - 0.25).abs() < 1e-12);
    }

    #[test]
    fn test_ads5_sms_cosmology_smoke() {
        let cosmo = run_part3_ads5_sms_cosmology(true);
        assert!(cosmo.decades_of_a >= 6.0);
        assert!(cosmo.max_friedmann_first_integral_rel_err_sms < 1e-12);
        assert!(cosmo.max_friedmann_first_integral_rel_err_gr < 1e-12);
        assert!(cosmo.max_radiation_continuity_rel_err < 1e-12);
        assert!(cosmo.max_dust_continuity_rel_err < 1e-12);
        assert!((cosmo.uv_power_law_exponent_sms - 0.25).abs() < 1e-3);
        assert!((cosmo.uv_power_law_exponent_gr - 0.50).abs() < 1e-3);
        assert!((cosmo.uv_q_sms - 3.0).abs() < 1e-3);
        assert!((cosmo.uv_q_gr - 1.0).abs() < 1e-3);
        assert!((cosmo.gr_rad_h_ratio - 1.0).abs() < 1e-4);
        assert!((cosmo.late_desitter_h_ratio - 1.0).abs() < 1e-4);
        assert!((cosmo.late_desitter_q_sms - (-1.0)).abs() < 1e-4);
    }

    #[test]
    fn test_d4_stencil_exact_o_k4_isotropy() {
        let k = 0.2;
        let d4_100 = lattice_symbol_neg_lap(k, 0.0, 0.0, true);
        let d4_111 = lattice_symbol_neg_lap(k / 3.0_f64.sqrt(), k / 3.0_f64.sqrt(), k / 3.0_f64.sqrt(), true);
        let z3_100 = lattice_symbol_neg_lap(k, 0.0, 0.0, false);
        let z3_111 = lattice_symbol_neg_lap(k / 3.0_f64.sqrt(), k / 3.0_f64.sqrt(), k / 3.0_f64.sqrt(), false);
        assert!((d4_100 - d4_111).abs() * 100.0 < (z3_100 - z3_111).abs());
    }

    #[test]
    fn test_ekg_vacuum_schwarzschild_constraint() {
        // Pure zero scalar field => exact flat metric a = 1, alpha = 1, m = 0
        let phi = vec![0.0; 64];
        let pi = vec![0.0; 64];
        let sl = solve_ekg_constraints(&phi, &pi, 0.1, G4, true);
        assert_eq!(sl.alpha_center, 1.0);
        assert!(sl.max_hamiltonian_rk4_err < 1e-14);
        assert!(sl.max_polar_slicing_rk4_err < 1e-14);
        assert!(sl.mass.iter().all(|&m| m.abs() < 1e-14));
    }
}
