#![forbid(unsafe_code)]
#![deny(warnings)]

//! Pillar 5: Discrete `AdS_5` (`ℍ^4`) Breitenlohner-Freedman Stability (`-9/4`), Holographic
//! Scaling Dimension Lock (`λ = 3 + 2√2`), and Live `coxeter-3434` Bare-`U` Unconfined Negative Control.

use coxeter_3434::enumerate_shells;
use nalgebra::DMatrix;
use serde::Serialize;

use crate::interacting_horosphere_rg::{eval_laplacian, horosphere_lambda, Stencil};

fn build_radial_plus_horosphere_matrix(
    n_shells: usize,
    delta: f64,
    z_uv: f64,
    k: [f64; 3],
    mass_sq_l2: f64,
    use_z3: bool,
) -> DMatrix<f64> {
    let q = delta.exp();
    let q_3_2 = q.powf(1.5);
    let q_neg_3_2 = q.powf(-1.5);
    let kappa = (4.0 / 3.0) * (0.75 * delta).sinh();
    let inv_k2 = 1.0 / (kappa * kappa);

    let mut m = DMatrix::<f64>::zeros(n_shells, n_shells);
    for j in 0..n_shells {
        let z_j = z_uv * ((j as f64) * delta).exp();
        let a_j = 0.25 * z_j;
        let lap_k = if use_z3 {
            eval_laplacian(Stencil::Z3, k, a_j)
        } else {
            eval_laplacian(Stencil::D3_18, k, a_j)
        };
        m[(j, j)] = inv_k2 * (q_3_2 + q_neg_3_2) + z_j * z_j * lap_k + mass_sq_l2;
        if j + 1 < n_shells {
            m[(j, j + 1)] = -inv_k2;
            m[(j + 1, j)] = -inv_k2;
        }
    }
    m
}

fn solve_tridiagonal(diag: &[f64], off: &[f64], rhs: &[f64]) -> Vec<f64> {
    let n = diag.len();
    let mut c_prime = vec![0.0; n];
    let mut d_prime = vec![0.0; n];
    c_prime[0] = off[0] / diag[0];
    d_prime[0] = rhs[0] / diag[0];
    for i in 1..n {
        let denom = diag[i] - off[i - 1] * c_prime[i - 1];
        if i + 1 < n {
            c_prime[i] = off[i] / denom;
        }
        d_prime[i] = (rhs[i] - off[i - 1] * d_prime[i - 1]) / denom;
    }
    let mut x = vec![0.0; n];
    x[n - 1] = d_prime[n - 1];
    for i in (0..(n - 1)).rev() {
        x[i] = d_prime[i] - c_prime[i] * x[i + 1];
    }
    x
}

pub fn discrete_scaling_dimension(mass_sq_l2: f64, delta: f64) -> f64 {
    let rhs = (1.0 + (4.0 / 9.0) * mass_sq_l2).max(0.0).sqrt();
    let nu = (2.0 / delta) * (rhs * (0.75 * delta).sinh()).asinh();
    1.5 + nu
}

pub fn continuum_scaling_dimension(mass_sq_l2: f64) -> f64 {
    1.5 + (2.25 + mass_sq_l2).max(0.0).sqrt()
}

fn extract_holographic_boundary_correlator(
    n_shells: usize,
    delta: f64,
    z_uv: f64,
    k: [f64; 3],
    mass_sq_l2: f64,
    use_z3: bool,
) -> f64 {
    let q = delta.exp();
    let q_3_2 = q.powf(1.5);
    let q_neg_3_2 = q.powf(-1.5);
    let kappa = (4.0 / 3.0) * (0.75 * delta).sinh();
    let inv_k2 = 1.0 / (kappa * kappa);

    let mut diag = Vec::with_capacity(n_shells);
    let off = vec![-inv_k2; n_shells.saturating_sub(1)];
    for j in 0..n_shells {
        let z_j = z_uv * ((j as f64) * delta).exp();
        let a_j = 0.25 * z_j;
        let lap_k = if use_z3 {
            eval_laplacian(Stencil::Z3, k, a_j)
        } else {
            eval_laplacian(Stencil::D3_18, k, a_j)
        };
        diag.push(inv_k2 * (q_3_2 + q_neg_3_2) + z_j * z_j * lap_k + mass_sq_l2);
    }
    let mut rhs = vec![0.0; n_shells];
    rhs[0] = 1.0;
    let psi = solve_tridiagonal(&diag, &off, &rhs);
    1.0 / psi[0]
}

#[allow(clippy::too_many_arguments)]
fn compute_renormalized_pi(
    n_shells: usize,
    delta: f64,
    z_uv: f64,
    dir: [f64; 3],
    k_vals: &[f64],
    mass_sq_l2: f64,
    delta_dim: f64,
    use_z3: bool,
) -> Vec<f64> {
    let nu = delta_dim - 1.5;
    let q = delta.exp();
    let q_3_2 = q.powf(1.5);
    let q_neg_3_2 = q.powf(-1.5);
    let kappa = (4.0 / 3.0) * (0.75 * delta).sinh();
    let inv_k2 = 1.0 / (kappa * kappa);

    let diag0 = vec![inv_k2 * (q_3_2 + q_neg_3_2) + mass_sq_l2; n_shells];
    let off = vec![-inv_k2; n_shells.saturating_sub(1)];
    let z_sq: Vec<f64> = (0..n_shells)
        .map(|j| {
            let z = z_uv * ((j as f64) * delta).exp();
            z * z
        })
        .collect();
    let mut e0 = vec![0.0; n_shells];
    e0[0] = 1.0;
    let psi0 = solve_tridiagonal(&diag0, &off, &e0);
    let p0 = psi0[0];
    let c0 = 1.0 / p0;

    let rhs1: Vec<f64> = (0..n_shells).map(|j| -z_sq[j] * psi0[j]).collect();
    let psi1 = solve_tridiagonal(&diag0, &off, &rhs1);
    let p1 = psi1[0];
    let c2 = -p1 / (p0 * p0);

    let d2_coeff = if use_z3 {
        -(dir[0].powi(4) + dir[1].powi(4) + dir[2].powi(4)) / 12.0
    } else {
        -1.0 / 9.0
    };
    let rhs2: Vec<f64> = (0..n_shells)
        .map(|j| {
            let a_sq = 0.0625 * z_sq[j];
            -z_sq[j] * psi1[j] - (z_sq[j] * d2_coeff * a_sq) * psi0[j]
        })
        .collect();
    let psi2 = solve_tridiagonal(&diag0, &off, &rhs2);
    let p2 = psi2[0];
    let c4 = (p1 * p1 - p0 * p2) / (p0 * p0 * p0);

    let pi_at = |k_mag: f64| -> f64 {
        let k = [k_mag * dir[0], k_mag * dir[1], k_mag * dir[2]];
        extract_holographic_boundary_correlator(n_shells, delta, z_uv, k, mass_sq_l2, use_z3)
    };

    k_vals
        .iter()
        .map(|&km| {
            let s = km * km;
            let raw = pi_at(km);
            let sub = if nu < 1.0 {
                c0
            } else if nu < 2.0 {
                c0 + c2 * s
            } else {
                c0 + c2 * s + c4 * s * s
            };
            (raw - sub).abs()
        })
        .collect()
}

fn log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let lx: Vec<f64> = xs.iter().map(|x| x.ln()).collect();
    let ly: Vec<f64> = ys.iter().map(|y| y.ln()).collect();
    let mx = lx.iter().sum::<f64>() / n;
    let my = ly.iter().sum::<f64>() / n;
    let num: f64 = lx
        .iter()
        .zip(ly.iter())
        .map(|(x, y)| (x - mx) * (y - my))
        .sum();
    let den: f64 = lx.iter().map(|x| (x - mx) * (x - mx)).sum();
    num / den
}

#[derive(Debug, Clone, Serialize)]
pub struct BfStabilityRow {
    pub mass_sq_l2: f64,
    pub above_bf_bound: bool,
    pub min_eigenvalue_coarse_17: f64,
    pub min_eigenvalue_refined_260: f64,
    pub radial_bottom_exact_shift: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct AdsScalingRow {
    pub mass_sq_l2: f64,
    pub delta_continuum_exact: f64,
    pub expected_power_2delta_minus_3: f64,
    pub delta_discrete_3434: f64,
    pub fitted_power_refined: f64,
    pub fitted_delta_refined: f64,
    pub delta_rel_err_refined: f64,
    pub boundary_isotropy_rel_diff_d3_18: f64,
    pub boundary_isotropy_rel_diff_z3: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct BareUCollapseRow {
    pub depth_l: usize,
    pub shell_3434_count: u64,
    pub floor_18_pow_l: u64,
    pub eta_bare: f64,
    pub eta_18_neg_l: f64,
    pub s_garg_mermin_bare: f64,
    pub violates_bell: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct AdsBfAndBareUControlAudit {
    pub bf_bound_exact: f64,
    pub coarse_shells: usize,
    pub coarse_delta_ln_lambda: f64,
    pub radial_bottom_at_coarse_delta: f64,
    pub refined_shells: usize,
    pub refined_delta: f64,
    pub coxeter_3434_shells_r0_to_r2: Vec<usize>,
    pub coxeter_3434_ball_r2: usize,
    pub bf_stability_scan: Vec<BfStabilityRow>,
    pub scaling_dimension_scan: Vec<AdsScalingRow>,
    pub bare_u_unconfined_control: Vec<BareUCollapseRow>,
    pub tier_c_open_boundaries: Vec<String>,
    pub passed: bool,
}

pub fn run_ads_bf_and_bare_u_control_audit(smoke: bool) -> AdsBfAndBareUControlAudit {
    let lam = horosphere_lambda();
    let delta_coarse = lam.ln();
    let coarse_shells = 17usize;
    let refined_shells = 260usize;
    let delta_refined = 0.05;
    let z_uv = 0.018;

    let kappa_c = (4.0 / 3.0) * (0.75 * delta_coarse).sinh();
    let radial_bottom_at_coarse_delta =
        ((0.75 * delta_coarse).exp() - (-0.75 * delta_coarse).exp()).powi(2) / (kappa_c * kappa_c);

    let bf_masses: &[f64] = if smoke {
        &[-2.35, -2.25, -1.0, 0.0, 4.0]
    } else {
        &[-2.50, -2.35, -2.25, -2.00, -1.75, -1.00, 0.0, 1.0, 2.0, 4.0]
    };
    let mut bf_stability_scan = Vec::with_capacity(bf_masses.len());
    for &m2 in bf_masses {
        let mc = build_radial_plus_horosphere_matrix(coarse_shells, delta_coarse, z_uv, [0.0; 3], m2, false);
        let mr = build_radial_plus_horosphere_matrix(refined_shells, delta_refined, z_uv, [0.0; 3], m2, false);
        let ec = mc
            .symmetric_eigen()
            .eigenvalues
            .iter()
            .copied()
            .fold(f64::INFINITY, f64::min);
        let er = mr
            .symmetric_eigen()
            .eigenvalues
            .iter()
            .copied()
            .fold(f64::INFINITY, f64::min);
        bf_stability_scan.push(BfStabilityRow {
            mass_sq_l2: m2,
            above_bf_bound: m2 >= -2.25,
            min_eigenvalue_coarse_17: ec,
            min_eigenvalue_refined_260: er,
            radial_bottom_exact_shift: 2.25 + m2,
        });
    }

    let scaling_masses: &[f64] = if smoke {
        &[-1.0, 0.0, 4.0]
    } else {
        &[-2.0, -1.75, -1.0, 0.0, 1.0, 4.0]
    };
    let k_fit = [0.25, 0.38, 0.55, 0.78, 1.05, 1.40];
    let dir_ax = [1.0, 0.0, 0.0];
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    let dir_dg = [inv_s3, inv_s3, inv_s3];

    let mut scaling_dimension_scan = Vec::with_capacity(scaling_masses.len());
    for &m2 in scaling_masses {
        let delta_cont = continuum_scaling_dimension(m2);
        let delta_disc_3434 = discrete_scaling_dimension(m2, delta_coarse);
        let expected_pow = 2.0 * delta_cont - 3.0;

        let ys_ax = compute_renormalized_pi(refined_shells, delta_refined, z_uv, dir_ax, &k_fit, m2, delta_cont, false);
        let ys_dg = compute_renormalized_pi(refined_shells, delta_refined, z_uv, dir_dg, &k_fit, m2, delta_cont, false);
        let ys_z3_ax = compute_renormalized_pi(refined_shells, delta_refined, z_uv, dir_ax, &k_fit, m2, delta_cont, true);
        let ys_z3_dg = compute_renormalized_pi(refined_shells, delta_refined, z_uv, dir_dg, &k_fit, m2, delta_cont, true);

        let fitted_pow = log_log_slope(&k_fit, &ys_ax);
        let fitted_delta = 1.5 + 0.5 * fitted_pow;
        let rel_err = (fitted_delta - delta_cont).abs() / delta_cont;

        let last = k_fit.len() - 1;
        let iso_d3 = (ys_ax[last] - ys_dg[last]).abs() / ys_ax[last].max(1e-30);
        let iso_z3 = (ys_z3_ax[last] - ys_z3_dg[last]).abs() / ys_z3_ax[last].max(1e-30);

        scaling_dimension_scan.push(AdsScalingRow {
            mass_sq_l2: m2,
            delta_continuum_exact: delta_cont,
            expected_power_2delta_minus_3: expected_pow,
            delta_discrete_3434: delta_disc_3434,
            fitted_power_refined: fitted_pow,
            fitted_delta_refined: fitted_delta,
            delta_rel_err_refined: rel_err,
            boundary_isotropy_rel_diff_d3_18: iso_d3,
            boundary_isotropy_rel_diff_z3: iso_z3,
        });
    }

    // Live exact Coxeter {3,4,3,4} BFS via coxeter-3434 + Steinberg recurrence for bare-U negative control
    let summary = enumerate_shells(2);
    let coxeter_3434_shells_r0_to_r2 = summary.shell_counts.clone();
    let coxeter_3434_ball_r2 = *summary.cumulative_counts.last().unwrap_or(&0);

    // Exact Steinberg cubic recurrence: S_{n+3} = 21 S_{n+2} - 51 S_{n+1} + 23 S_n for n >= 1
    // Seeds from live Coxeter BFS + exact S_3 = 8376:
    let mut shells: Vec<u64> = vec![
        summary.shell_counts[0] as u64,
        summary.shell_counts[1] as u64,
        summary.shell_counts[2] as u64,
        8_376,
    ];
    while shells.len() <= 6 {
        let k = shells.len();
        let next = 21 * shells[k - 1] - 51 * shells[k - 2] + 23 * shells[k - 3];
        shells.push(next);
    }

    let mut bare_u_unconfined_control = Vec::new();
    for (l, &s_l) in shells.iter().enumerate().skip(1).take(6) {
        let floor_18 = 18u64.pow(l as u32);
        let eta = 1.0 / (s_l as f64);
        let eta_floor = 1.0 / (floor_18 as f64);
        let s_gm = 2.0 * std::f64::consts::SQRT_2 * eta * eta + 2.0 * (1.0 - eta) * (1.0 - eta);
        bare_u_unconfined_control.push(BareUCollapseRow {
            depth_l: l,
            shell_3434_count: s_l,
            floor_18_pow_l: floor_18,
            eta_bare: eta,
            eta_18_neg_l: eta_floor,
            s_garg_mermin_bare: s_gm,
            violates_bell: s_gm > 2.0,
        });
    }

    let bf_ok = bf_stability_scan.iter().all(|r| {
        if r.above_bf_bound {
            r.min_eigenvalue_coarse_17 > 0.0 && r.min_eigenvalue_refined_260 > 0.0
        } else {
            r.min_eigenvalue_refined_260 < 0.0
        }
    });
    let massless_ok = scaling_dimension_scan
        .iter()
        .find(|r| r.mass_sq_l2.abs() < 1e-12)
        .is_some_and(|r| (r.delta_discrete_3434 - 3.0).abs() < 1e-12);
    let scaling_ok = scaling_dimension_scan.iter().all(|r| {
        r.delta_rel_err_refined < 0.02
            && r.boundary_isotropy_rel_diff_d3_18 < 1e-2 * r.boundary_isotropy_rel_diff_z3 + 1e-12
    });
    let bare_ok = coxeter_3434_shells_r0_to_r2 == vec![1, 24, 456]
        && coxeter_3434_ball_r2 == 481
        && bare_u_unconfined_control
            .iter()
            .all(|r| r.shell_3434_count >= r.floor_18_pow_l && r.eta_bare < 2.0 / 3.0 && !r.violates_bell);

    let passed = (radial_bottom_at_coarse_delta - 2.25).abs() < 1e-13
        && bf_ok
        && massless_ok
        && scaling_ok
        && bare_ok;

    let tier_c_open_boundaries = vec![
        "Continuum S -> infinity non-perturbative curved {3,4,3,4} Yang-Mills gauge theory and curved mass gap remain open at Tier C".to_string(),
        "Thermodynamic-limit 4D curved many-body exact diagonalization hits exponential Hilbert walls (2^65536 > 10^19660 Abelian, 4^256 * 5^3072 > 10^2300 SU(2))".to_string(),
        "Non-Abelian SU(2) string-breaking ceiling L_c = 8m/(3g^2) = (2/3) L_c^{U(1)} caps unbroken flux-tube Bell channeling length".to_string(),
        "Full-BZ unsubtracted 2-mass 3D Pauli-Villars tadpole has O(a_D) k^{-4} UV tail whereas fixed-ball and 2-regulator O(k^{-6}) observables reach O(a_D^2)/O(a_D^4)".to_string(),
        "Key 8 Born rule and AxiomE experiential bulk remain posited and independent of third-person curved-husk updates".to_string(),
    ];

    AdsBfAndBareUControlAudit {
        bf_bound_exact: -2.25,
        coarse_shells,
        coarse_delta_ln_lambda: delta_coarse,
        radial_bottom_at_coarse_delta,
        refined_shells,
        refined_delta: delta_refined,
        coxeter_3434_shells_r0_to_r2,
        coxeter_3434_ball_r2,
        bf_stability_scan,
        scaling_dimension_scan,
        bare_u_unconfined_control,
        tier_c_open_boundaries,
        passed,
    }
}
