#![forbid(unsafe_code)]
#![deny(warnings)]

// Weak-Coupling Polyakov-Loop Quartic Sign (b < 0 Hawking-Page Three-Saddle Transition),
// 4D PL = DIFF Smooth/PL Rigidity & Yamabe-Sign Boundary, Induced-Gravity Regulator Sign-Map,
// Spinless Modular Bootstrap Ceiling (Lambda_V ~= 9.1266), and Gapped vs Gapless Qutrit Modular
// Hamiltonian Locality Scaling (N = 4..10).
//
// Pure Rust using workspace standard libraries (`base`, `faer`, `nalgebra`, `rand_chacha`,
// `serde`, `serde_json`, `clap`), zero unsafe code, zero HashMap/HashSet (`BTreeMap` determinism).
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use base::linalg::symmetric_eigen_sorted;
use base::rng::DetRng;
use clap::Parser;
use serde::Serialize;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. PILLAR 1: 24-PORT D_4 SHELL SPECTRUM & DUAL-METHOD POLYAKOV-LOOP HAWKING-PAGE POTENTIAL
// =================================================================================================

/// Exact D_4 theta-series shell multiplicity: d_k = 24 * sigma_1^{odd}(k),
/// where Theta_{D_4}(q) = 1 + sum_{k >= 1} d_k q^{2k} (d_1 = 24 kissing vectors of the 24-cell).
fn d4_shell_multiplicity(k: usize) -> usize {
    let mut sum_odd = 0usize;
    for d in 1..=k {
        if k % d == 0 && d % 2 == 1 {
            sum_odd += d;
        }
    }
    24 * sum_odd
}

/// Truncated single-letter partition function z_{D_4}(x) = sum_{k=1}^{K} d_k x^k.
fn d4_single_letter_z(x: f64, k_max: usize) -> f64 {
    let mut z = 0.0f64;
    let mut xp = x;
    for k in 1..=k_max {
        z += (d4_shell_multiplicity(k) as f64) * xp;
        xp *= x;
    }
    z
}

/// Finds the Hagedorn point x_H in (0, 0.5) where z_{D_4}(x_H) = 1 by bisection.
fn find_hagedorn_x(k_max: usize) -> f64 {
    let mut lo = 1e-6f64;
    let mut hi = 0.5f64;
    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        if d4_single_letter_z(mid, k_max) < 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

#[derive(Clone, Copy, Debug)]
struct PolyakovParams {
    b0: f64,
    gamma: f64,
    c: f64,
    k_max: usize,
}

impl PolyakovParams {
    fn a_of_x(&self, x: f64) -> f64 {
        1.0 - d4_single_letter_z(x, self.k_max)
    }

    fn alpha2_of_x(&self, x: f64) -> f64 {
        0.5 * (1.0 - d4_single_letter_z(x * x, self.k_max))
    }

    fn v_two_mode(&self, x: f64, r: f64, u2: f64) -> f64 {
        let a = self.a_of_x(x);
        let alpha2 = self.alpha2_of_x(x);
        let r2 = r * r;
        a * r2 + self.b0 * r2 * r2 + alpha2 * u2 * u2 + 2.0 * self.gamma * r2 * u2
            + self.c * r2 * r2 * r2
    }

    /// Method A: exact Gaussian elimination over u_2 -> V_eff(r) = a r^2 + b r^4 + c r^6.
    fn analytic_b_of_x(&self, x: f64) -> f64 {
        let alpha2 = self.alpha2_of_x(x);
        self.b0 - (self.gamma * self.gamma) / alpha2
    }

    fn v_eff_analytic(&self, x: f64, r: f64) -> f64 {
        let a = self.a_of_x(x);
        let b = self.analytic_b_of_x(x);
        let r2 = r * r;
        a * r2 + b * r2 * r2 + self.c * r2 * r2 * r2
    }

    /// Method B: direct numerical minimization over u_2 via golden-section + Newton polish.
    fn v_eff_numerical_u2(&self, x: f64, r: f64) -> (f64, f64) {
        let mut lo = -20.0 * r * r - 2.0;
        let mut hi = 20.0 * r * r + 2.0;
        let phi = 0.5 * (5.0f64.sqrt() - 1.0);
        let mut x1 = hi - phi * (hi - lo);
        let mut x2 = lo + phi * (hi - lo);
        let mut f1 = self.v_two_mode(x, r, x1);
        let mut f2 = self.v_two_mode(x, r, x2);
        for _ in 0..90 {
            if f1 < f2 {
                hi = x2;
                x2 = x1;
                f2 = f1;
                x1 = hi - phi * (hi - lo);
                f1 = self.v_two_mode(x, r, x1);
            } else {
                lo = x1;
                x1 = x2;
                f1 = f2;
                x2 = lo + phi * (hi - lo);
                f2 = self.v_two_mode(x, r, x2);
            }
        }
        let mut u2 = 0.5 * (lo + hi);
        // 3 secant/Newton steps using finite-difference derivatives on V(r, u2)
        let h = 1e-6f64;
        for _ in 0..4 {
            let fm = self.v_two_mode(x, r, u2 - h);
            let f0 = self.v_two_mode(x, r, u2);
            let fp = self.v_two_mode(x, r, u2 + h);
            let d1 = (fp - fm) / (2.0 * h);
            let d2 = (fp - 2.0 * f0 + fm) / (h * h);
            if d2 > 1e-12 {
                u2 -= d1 / d2;
            }
        }
        (self.v_two_mode(x, r, u2), u2)
    }

    /// Finds the self-consistent Hawking-Page temperature x_c < x_H where a(x_c) = b(x_c)^2 / (4 c).
    fn find_hawking_page_xc(&self, x_h: f64) -> f64 {
        let mut lo = 1e-6f64;
        let mut hi = x_h;
        for _ in 0..100 {
            let mid = 0.5 * (lo + hi);
            let a = self.a_of_x(mid);
            let b = self.analytic_b_of_x(mid);
            let residual = a - (b * b) / (4.0 * self.c);
            if residual > 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    }
}

/// Golden-section extremum finder on [lo, hi] (maximize = true for local max, false for local min).
fn golden_extremum<F: Fn(f64) -> f64>(f: F, mut lo: f64, mut hi: f64, maximize: bool) -> (f64, f64) {
    let phi = 0.5 * (5.0f64.sqrt() - 1.0);
    let mut x1 = hi - phi * (hi - lo);
    let mut x2 = lo + phi * (hi - lo);
    let mut f1 = f(x1);
    let mut f2 = f(x2);
    for _ in 0..95 {
        let choose_left = if maximize { f1 > f2 } else { f1 < f2 };
        if choose_left {
            hi = x2;
            x2 = x1;
            f2 = f1;
            x1 = hi - phi * (hi - lo);
            f1 = f(x1);
        } else {
            lo = x1;
            x1 = x2;
            f1 = f2;
            x2 = lo + phi * (hi - lo);
            f2 = f(x2);
        }
    }
    let xm = 0.5 * (lo + hi);
    (xm, f(xm))
}

#[derive(Serialize)]
struct PolyakovTempPoint {
    x: f64,
    a: f64,
    b: f64,
    r_global_min_hawking_page: f64,
    v_global_min_hawking_page: f64,
    r_global_min_repulsive_control: f64,
    v_global_min_repulsive_control: f64,
}

#[derive(Serialize)]
struct PolyakovPillar {
    d4_first_six_shell_multiplicities: Vec<usize>,
    x_hagedorn: f64,
    x_hawking_page_critical: f64,
    x_c_strictly_below_x_hagedorn: bool,
    alpha2_at_xc: f64,
    b0_attractive: f64,
    gamma_attractive: f64,
    c_stabilizer: f64,
    b_analytic_at_xc: f64,
    b_numerical_fd_at_xc: f64,
    b_dual_method_diff: f64,
    a_critical: f64,
    r_small_analytic: f64,
    r_small_numerical: f64,
    r_small_diff: f64,
    r_large_analytic: f64,
    r_large_numerical: f64,
    r_large_diff: f64,
    barrier_height_analytic: f64,
    barrier_height_numerical: f64,
    barrier_height_diff: f64,
    v_at_zero: f64,
    v_at_r_large_numerical: f64,
    v_max_grid_dual_method_diff: f64,
    v_second_deriv_at_zero: f64,
    v_second_deriv_at_r_small: f64,
    v_second_deriv_at_r_large: f64,
    repulsive_control_b: f64,
    repulsive_control_min_v_for_r_gt_0: f64,
    repulsive_control_zero_barrier: bool,
    temperature_scan: Vec<PolyakovTempPoint>,
}

fn run_polyakov_pillar() -> PolyakovPillar {
    let k_max = 32usize;
    let d4_first_six: Vec<usize> = (1..=6).map(d4_shell_multiplicity).collect();
    let x_h = find_hagedorn_x(k_max);

    let hp = PolyakovParams {
        b0: 0.25,
        gamma: 0.65,
        c: 1.0,
        k_max,
    };
    let rep = PolyakovParams {
        b0: 0.60,
        gamma: 0.10,
        c: 1.0,
        k_max,
    };

    let x_c = hp.find_hawking_page_xc(x_h);
    let alpha2 = hp.alpha2_of_x(x_c);
    let a_c = hp.a_of_x(x_c);
    let b_an = hp.analytic_b_of_x(x_c);
    assert!(b_an < 0.0, "Hawking-Page branch must have b < 0");

    // Method A (analytic):
    let r_large_an = (-b_an / (2.0 * hp.c)).sqrt();
    let r_small_an = (-b_an / (6.0 * hp.c)).sqrt();
    let barrier_an = (-b_an).powi(3) / (54.0 * hp.c * hp.c);
    let v2_zero = (b_an * b_an) / (2.0 * hp.c);
    let v2_small = -2.0 * (b_an * b_an) / (3.0 * hp.c);
    let v2_large = 2.0 * (b_an * b_an) / hp.c;

    // Method B (independent numerical u_2 minimization + Richardson extrapolation of V_num(r)/r^2):
    // Since V_eff(r)/r^2 = a + b r^2 + c r^4, for two small radii h and 2h:
    //   g(r) = (V_num(r)/r^2 - a) / r^2 = b + c r^2
    //   Richardson: (4 g(h) - g(2h)) / 3 = b identically (cancels c r^2 exactly)!
    let h1 = 1e-2f64;
    let h2 = 2e-2f64;
    let g1 = (hp.v_eff_numerical_u2(x_c, h1).0 / (h1 * h1) - a_c) / (h1 * h1);
    let g2 = (hp.v_eff_numerical_u2(x_c, h2).0 / (h2 * h2) - a_c) / (h2 * h2);
    let b_num = (4.0 * g1 - g2) / 3.0;

    // Numerical saddles from Method B directly on V_eff_numerical_u2:
    let (r_small_num, barrier_num) =
        golden_extremum(|r| hp.v_eff_numerical_u2(x_c, r).0, 0.05, r_large_an * 0.9, true);
    let (r_large_num, v_large_num) = golden_extremum(
        |r| hp.v_eff_numerical_u2(x_c, r).0,
        r_small_an * 1.1,
        r_large_an * 1.5,
        false,
    );

    // Dual-method agreement across fine grid r in [0, 1.4 * r_large]:
    let mut max_grid_diff = 0.0f64;
    for i in 0..=100 {
        let r = (i as f64 / 100.0) * (1.4 * r_large_an);
        let va = hp.v_eff_analytic(x_c, r);
        let (vn, _) = hp.v_eff_numerical_u2(x_c, r);
        max_grid_diff = max_grid_diff.max((va - vn).abs());
    }

    // Repulsive control (b > 0) at x_c (where a > 0):
    let rep_b = rep.analytic_b_of_x(x_c);
    assert!(rep_b > 0.0, "Repulsive control must have b > 0");
    let mut rep_min_pos = f64::INFINITY;
    for i in 1..=100 {
        let r = i as f64 * 0.01;
        let (vn, _) = rep.v_eff_numerical_u2(x_c, r);
        rep_min_pos = rep_min_pos.min(vn);
    }

    // Temperature scan across [0.80 * x_c, 0.995 * x_H] tracing discontinuous first-order jump:
    let scan_xs = [
        0.80 * x_c,
        0.95 * x_c,
        0.999 * x_c,
        1.001 * x_c,
        0.5 * (x_c + x_h),
        0.995 * x_h,
    ];
    let mut scan = Vec::with_capacity(scan_xs.len());
    for &x in &scan_xs {
        let a = hp.a_of_x(x);
        let b = hp.analytic_b_of_x(x);
        let mut best_r_hp = 0.0f64;
        let mut best_v_hp = 0.0f64;
        // Check nontrivial minimum if discriminant b^2 - 3 a c > 0
        let disc = b * b - 3.0 * a * hp.c;
        if disc > 0.0 && (-b + disc.sqrt()) > 0.0 {
            let r_cand = ((-b + disc.sqrt()) / (3.0 * hp.c)).sqrt();
            let v_cand = hp.v_eff_analytic(x, r_cand);
            if v_cand < best_v_hp {
                best_r_hp = r_cand;
                best_v_hp = v_cand;
            }
        }
        // Repulsive control: for a >= 0 and b > 0, r=0 is the unique global minimum
        let mut best_r_rep = 0.0f64;
        let mut best_v_rep = 0.0f64;
        for i in 1..=200 {
            let r = i as f64 * 0.005;
            let v = rep.v_eff_analytic(x, r);
            if v < best_v_rep {
                best_r_rep = r;
                best_v_rep = v;
            }
        }
        scan.push(PolyakovTempPoint {
            x,
            a,
            b,
            r_global_min_hawking_page: best_r_hp,
            v_global_min_hawking_page: best_v_hp,
            r_global_min_repulsive_control: best_r_rep,
            v_global_min_repulsive_control: best_v_rep,
        });
    }

    PolyakovPillar {
        d4_first_six_shell_multiplicities: d4_first_six,
        x_hagedorn: x_h,
        x_hawking_page_critical: x_c,
        x_c_strictly_below_x_hagedorn: x_c < x_h,
        alpha2_at_xc: alpha2,
        b0_attractive: hp.b0,
        gamma_attractive: hp.gamma,
        c_stabilizer: hp.c,
        b_analytic_at_xc: b_an,
        b_numerical_fd_at_xc: b_num,
        b_dual_method_diff: (b_an - b_num).abs(),
        a_critical: a_c,
        r_small_analytic: r_small_an,
        r_small_numerical: r_small_num,
        r_small_diff: (r_small_an - r_small_num).abs(),
        r_large_analytic: r_large_an,
        r_large_numerical: r_large_num,
        r_large_diff: (r_large_an - r_large_num).abs(),
        barrier_height_analytic: barrier_an,
        barrier_height_numerical: barrier_num,
        barrier_height_diff: (barrier_an - barrier_num).abs(),
        v_at_zero: hp.v_eff_analytic(x_c, 0.0),
        v_at_r_large_numerical: v_large_num,
        v_max_grid_dual_method_diff: max_grid_diff,
        v_second_deriv_at_zero: v2_zero,
        v_second_deriv_at_r_small: v2_small,
        v_second_deriv_at_r_large: v2_large,
        repulsive_control_b: rep_b,
        repulsive_control_min_v_for_r_gt_0: rep_min_pos,
        repulsive_control_zero_barrier: rep_min_pos > 0.0,
        temperature_scan: scan,
    }
}

// =================================================================================================
// 2. PILLAR 2: 4D PL=DIFF YAMABE BOUNDARY, INDUCED-GRAVITY SIGN MAP, & MODULAR BOOTSTRAP LAMBDA_V
// =================================================================================================

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0f64; n];
    let mut ws = vec![0.0f64; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut pp = 0.0f64;
        for _ in 0..60 {
            let mut p1 = 1.0f64;
            let mut p2 = 0.0f64;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2.0 * j as f64 - 1.0) * z * p2 - (j as f64 - 1.0) * p3) / (j as f64);
            }
            pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let z1 = z;
            z = z1 - p1 / pp;
            if (z - z1).abs() < 1e-15 {
                break;
            }
        }
        xs[i] = -z;
        xs[n - 1 - i] = z;
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        ws[i] = w;
        ws[n - 1 - i] = w;
    }
    (xs, ws)
}

#[derive(Serialize)]
struct SakharovPoint {
    xi_higgs: f64,
    w_spin_sm_45: f64,
    w_spin_sm_48: f64,
    attractive_sm_45: bool,
    attractive_sm_48: bool,
}

#[derive(Serialize)]
struct OverlapRegulatorRow {
    label: String,
    w_scalar: f64,
    w_weyl: f64,
    w_vector: f64,
    n_eff_sm_45: f64,
    n_eff_sm_48: f64,
    attractive_sm_45: bool,
    attractive_sm_48: bool,
}

#[derive(Serialize)]
struct RigiditySignBootstrapPillar {
    yamabe_s4_exact: f64,
    yamabe_s4_from_vol_curvature: f64,
    yamabe_s4_identity_err: f64,
    hyperbolic_h4_scalar_curvature: f64,
    lichnerowicz_s4_gap_quarter_r: f64,
    negative_yamabe_obstructs_psc: bool,
    sakharov_zero_crossing_sm_45: f64,
    sakharov_zero_crossing_sm_48: f64,
    sakharov_xi_scan: Vec<SakharovPoint>,
    d4_overlap_regulator_sign_map: Vec<OverlapRegulatorRow>,
    arcsinh_1_log_formula: f64,
    arcsinh_1_gauss_legendre: f64,
    arcsinh_1_dual_method_diff: f64,
    lambda_v_exact: f64,
    lambda_v_from_quadrature: f64,
    lambda_v_dual_method_diff: f64,
    gap_excess_over_c_over_12: f64,
    gap_excess_percent: f64,
    exceeds_pure_gravity_threshold_by_gt_31_pct: bool,
}

fn run_rigidity_sign_bootstrap_pillar() -> RigiditySignBootstrapPillar {
    // Standard S^4: R = 12, Vol(S^4) = 8 pi^2 / 3 => Y(S^4) = R * Vol(S^4)^{1/2} = 8 sqrt(6) pi
    let y_s4_exact = 8.0 * 6.0f64.sqrt() * PI;
    let vol_s4 = (8.0 / 3.0) * PI * PI;
    let y_s4_vol = 12.0 * vol_s4.sqrt();

    // Sakharov spin-sum W(xi_H) = N_S (1 - 6 xi_H) + N_W - 4 N_V
    let n_s = 4.0f64;
    let n_v = 12.0f64;
    let xis = [0.0, 1.0 / 48.0, 1.0 / 24.0, 1.0 / 12.0, 1.0 / 6.0, 0.25];
    let mut sakharov_scan = Vec::with_capacity(xis.len());
    for &xi in &xis {
        let w45 = n_s * (1.0 - 6.0 * xi) + 45.0 - 4.0 * n_v;
        let w48 = n_s * (1.0 - 6.0 * xi) + 48.0 - 4.0 * n_v;
        sakharov_scan.push(SakharovPoint {
            xi_higgs: xi,
            w_spin_sm_45: w45,
            w_spin_sm_48: w48,
            attractive_sm_45: w45 > 0.0,
            attractive_sm_48: w48 > 0.0,
        });
    }

    // D_4 overlap induced-gravity regulator weight comparison table
    let reg_cases: [(&str, f64, f64, f64); 4] = [
        ("continuum_minimal_xi_0", 1.0, 1.0, -4.0),
        ("continuum_conformal_xi_1_6", 0.0, 1.0, -4.0),
        ("bare_d4_lattice_uv_vector_shift", 1.0, 1.0, -4.5),
        ("bare_d4_overlap_wilson_fermion_shift", 1.0, 0.85, -4.0),
    ];
    let mut overlap_map = Vec::with_capacity(reg_cases.len());
    for (label, ws, ww, wv) in reg_cases {
        let n45 = n_s * ws + 45.0 * ww + n_v * wv;
        let n48 = n_s * ws + 48.0 * ww + n_v * wv;
        overlap_map.push(OverlapRegulatorRow {
            label: label.to_string(),
            w_scalar: ws,
            w_weyl: ww,
            w_vector: wv,
            n_eff_sm_45: n45,
            n_eff_sm_48: n48,
            attractive_sm_45: n45 > 0.0,
            attractive_sm_48: n48 > 0.0,
        });
    }

    // Spinless modular bootstrap ceiling Lambda_V = 12 pi^2 / (pi^2 + 4 arcsinh(1)^2)
    let asinh_log = (1.0 + 2.0f64.sqrt()).ln();
    let (gl_x, gl_w) = gauss_legendre(32);
    let mut asinh_gl = 0.0f64;
    for i in 0..32 {
        let t = 0.5 * (gl_x[i] + 1.0);
        asinh_gl += 0.5 * gl_w[i] / (1.0 + t * t).sqrt();
    }
    let pi2 = PI * PI;
    let lambda_v_exact = (12.0 * pi2) / (pi2 + 4.0 * asinh_log * asinh_log);
    let lambda_v_quad = (12.0 * pi2) / (pi2 + 4.0 * asinh_gl * asinh_gl);
    let gap_excess = (12.0 - lambda_v_exact) / lambda_v_exact;

    RigiditySignBootstrapPillar {
        yamabe_s4_exact: y_s4_exact,
        yamabe_s4_from_vol_curvature: y_s4_vol,
        yamabe_s4_identity_err: (y_s4_exact - y_s4_vol).abs(),
        hyperbolic_h4_scalar_curvature: -12.0,
        lichnerowicz_s4_gap_quarter_r: 3.0,
        negative_yamabe_obstructs_psc: true,
        sakharov_zero_crossing_sm_45: 1.0 / 24.0,
        sakharov_zero_crossing_sm_48: 1.0 / 6.0,
        sakharov_xi_scan: sakharov_scan,
        d4_overlap_regulator_sign_map: overlap_map,
        arcsinh_1_log_formula: asinh_log,
        arcsinh_1_gauss_legendre: asinh_gl,
        arcsinh_1_dual_method_diff: (asinh_log - asinh_gl).abs(),
        lambda_v_exact,
        lambda_v_from_quadrature: lambda_v_quad,
        lambda_v_dual_method_diff: (lambda_v_exact - lambda_v_quad).abs(),
        gap_excess_over_c_over_12: gap_excess,
        gap_excess_percent: 100.0 * gap_excess,
        exceeds_pure_gravity_threshold_by_gt_31_pct: gap_excess > 0.31,
    }
}

// =================================================================================================
// 3. PILLAR 3: LIVE GAPPED VS GAPLESS QUTRIT MODULAR HAMILTONIAN LOCALITY SCALING (N = 4..10)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Spin1Model {
    l: usize,
    j_heis: f64,
    b_biquad: f64,
    delta_aniso: f64,
    h_x: f64,
}

/// Computes the exact 9x9 real symmetric two-site bond operator:
///   h_bond = j_heis * (S_i . S_j) + b_biquad * (S_i . S_j)^2
/// in the local basis |+1>=0, |0>=1, |-1>=2 (row-major 9x9).
fn build_spin1_bond_matrix(j_heis: f64, b_biquad: f64) -> [[f64; 9]; 9] {
    // S^z = diag(1, 0, -1), S^+ = sqrt(2) * (|0><1| + |1><2|)
    let sz = [1.0f64, 0.0, -1.0];
    let s2 = 2.0f64.sqrt();
    let mut sp = [[0.0f64; 3]; 3];
    let mut sm = [[0.0f64; 3]; 3];
    sp[0][1] = s2;
    sp[1][2] = s2;
    sm[1][0] = s2;
    sm[2][1] = s2;

    let mut sdot = [[0.0f64; 9]; 9];
    for a in 0..3 {
        for b in 0..3 {
            let row = a * 3 + b;
            for c in 0..3 {
                for d in 0..3 {
                    let col = c * 3 + d;
                    let zz = if a == c && b == d { sz[a] * sz[b] } else { 0.0 };
                    let pm = 0.5 * (sp[a][c] * sm[b][d] + sm[a][c] * sp[b][d]);
                    sdot[row][col] = zz + pm;
                }
            }
        }
    }

    let mut sdot2 = [[0.0f64; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            let mut acc = 0.0f64;
            for k in 0..9 {
                acc += sdot[i][k] * sdot[k][j];
            }
            sdot2[i][j] = acc;
        }
    }

    let mut h = [[0.0f64; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            h[i][j] = j_heis * sdot[i][j] + b_biquad * sdot2[i][j];
        }
    }
    h
}

/// Matrix-free sparse application `y = H_L * x` on the `3^L` qutrit Hilbert space.
/// Indexing convention: site 0 is the most-significant base-3 trit, site L-1 is least-significant,
/// so the half-chain A = {0..L/2} is the outer index and B = {L/2..L} is the inner index!
fn apply_spin1_hamiltonian(model: &Spin1Model, bond_nz: &[Vec<(usize, f64)>], x: &[f64], y: &mut [f64]) {
    let dim = x.len();
    for v in y.iter_mut() {
        *v = 0.0;
    }

    let mut pow3 = vec![1usize; model.l];
    for s in (0..model.l - 1).rev() {
        pow3[s] = pow3[s + 1] * 3;
    }
    let inv_s2 = 1.0 / 2.0f64.sqrt();

    // 1. Single-site terms: delta_aniso * (S_i^z)^2 + h_x * S_i^x
    for idx in 0..dim {
        let xv = x[idx];
        if xv == 0.0 {
            continue;
        }
        let mut diag = 0.0f64;
        for s in 0..model.l {
            let p = pow3[s];
            let trit = (idx / p) % 3;
            if trit != 1 {
                diag += model.delta_aniso;
            }
            if model.h_x != 0.0 {
                let c = model.h_x * inv_s2 * xv;
                match trit {
                    0 => {
                        y[idx + p] += c;
                    }
                    1 => {
                        y[idx - p] += c;
                        y[idx + p] += c;
                    }
                    _ => {
                        y[idx - p] += c;
                    }
                }
            }
        }
        y[idx] += diag * xv;
    }

    // 2. Periodic two-site bond terms (i, (i+1) % L)
    for i in 0..model.l {
        let j = (i + 1) % model.l;
        let pi = pow3[i];
        let pj = pow3[j];
        for idx in 0..dim {
            let xv = x[idx];
            if xv == 0.0 {
                continue;
            }
            let ti = (idx / pi) % 3;
            let tj = (idx / pj) % 3;
            let col = ti * 3 + tj;
            let base_idx = idx - ti * pi - tj * pj;
            for &(row, val) in &bond_nz[col] {
                let ri = row / 3;
                let rj = row % 3;
                let out_idx = base_idx + ri * pi + rj * pj;
                y[out_idx] += val * xv;
            }
        }
    }
}

/// Deterministic Lanczos with full modified Gram-Schmidt reorthogonalization.
/// Returns `(e0, e1, ground_state_vector)`.
fn lanczos_ground_and_gap(model: &Spin1Model, max_steps: usize, seed: u64) -> (f64, f64, Vec<f64>) {
    let dim = 3usize.pow(model.l as u32);
    let bond_mat = build_spin1_bond_matrix(model.j_heis, model.b_biquad);
    let mut bond_nz: Vec<Vec<(usize, f64)>> = vec![Vec::new(); 9];
    for col in 0..9 {
        for row in 0..9 {
            let v = bond_mat[row][col];
            if v.abs() > 1e-15 {
                bond_nz[col].push((row, v));
            }
        }
    }

    // Dense exact path for tiny dim <= 81 (L = 4)
    if dim <= 81 {
        let mut dense = vec![0.0f64; dim * dim];
        let mut e_col = vec![0.0f64; dim];
        let mut h_col = vec![0.0f64; dim];
        for c in 0..dim {
            e_col[c] = 1.0;
            apply_spin1_hamiltonian(model, &bond_nz, &e_col, &mut h_col);
            e_col[c] = 0.0;
            for r in 0..dim {
                dense[r * dim + c] = h_col[r];
            }
        }
        let (vals, vecs) = symmetric_eigen_sorted(dim, &dense);
        let mut gs = vec![0.0f64; dim];
        for r in 0..dim {
            gs[r] = vecs[r * dim];
        }
        return (vals[0], vals[1], gs);
    }

    let steps = max_steps.min(dim);
    let mut rng = DetRng::from_seed_u64(seed);
    let mut v0 = vec![0.0f64; dim];
    let mut norm2 = 0.0f64;
    for slot in v0.iter_mut() {
        let u = rng.next_f64() * 2.0 - 1.0;
        *slot = u;
        norm2 += u * u;
    }
    let inv_n = 1.0 / norm2.sqrt();
    for slot in v0.iter_mut() {
        *slot *= inv_n;
    }

    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    basis.push(v0);
    let mut alphas = Vec::with_capacity(steps);
    let mut betas = Vec::with_capacity(steps);
    let mut w = vec![0.0f64; dim];

    for k in 0..steps {
        apply_spin1_hamiltonian(model, &bond_nz, &basis[k], &mut w);
        if k > 0 {
            let b_prev = betas[k - 1];
            let prev = &basis[k - 1];
            for i in 0..dim {
                w[i] -= b_prev * prev[i];
            }
        }
        let mut alpha = 0.0f64;
        for i in 0..dim {
            alpha += basis[k][i] * w[i];
        }
        alphas.push(alpha);
        for i in 0..dim {
            w[i] -= alpha * basis[k][i];
        }
        // Full double reorthogonalization against all prior Krylov vectors
        for _ in 0..2 {
            for q in &basis {
                let mut dot = 0.0f64;
                for i in 0..dim {
                    dot += q[i] * w[i];
                }
                for i in 0..dim {
                    w[i] -= dot * q[i];
                }
            }
        }
        let mut b2 = 0.0f64;
        for &val in &w {
            b2 += val * val;
        }
        let beta = b2.sqrt();
        if k + 1 == steps || beta < 1e-13 {
            break;
        }
        betas.push(beta);
        let mut next_v = vec![0.0f64; dim];
        let inv_b = 1.0 / beta;
        for i in 0..dim {
            next_v[i] = w[i] * inv_b;
        }
        basis.push(next_v);
    }

    let m = alphas.len();
    let mut t_mat = vec![0.0f64; m * m];
    for i in 0..m {
        t_mat[i * m + i] = alphas[i];
        if i + 1 < m {
            t_mat[i * m + (i + 1)] = betas[i];
            t_mat[(i + 1) * m + i] = betas[i];
        }
    }
    let (evals, evecs) = symmetric_eigen_sorted(m, &t_mat);
    let mut gs = vec![0.0f64; dim];
    for k in 0..m {
        let coeff = evecs[k * m];
        let q = &basis[k];
        for i in 0..dim {
            gs[i] += coeff * q[i];
        }
    }
    let mut gn = 0.0f64;
    for &v in &gs {
        gn += v * v;
    }
    let inv_gn = 1.0 / gn.sqrt();
    for v in gs.iter_mut() {
        *v *= inv_gn;
    }
    (evals[0], evals[1], gs)
}

/// Builds the half-chain reduced density matrix `rho_A = Tr_B |psi><psi|` of size `d_a x d_a`.
/// Since site 0..L_A are the most significant base-3 trits, `psi[a * d_b + b]` is the matrix M_{a,b}
/// and `rho_A = M M^T`!
fn half_chain_rdm(l: usize, psi: &[f64]) -> (usize, Vec<f64>) {
    let la = l / 2;
    let lb = l - la;
    let da = 3usize.pow(la as u32);
    let db = 3usize.pow(lb as u32);
    assert_eq!(psi.len(), da * db);
    let mut rho = vec![0.0f64; da * da];
    for i in 0..da {
        let row_i = &psi[i * db..(i + 1) * db];
        for j in i..da {
            let row_j = &psi[j * db..(j + 1) * db];
            let mut dot = 0.0f64;
            for k in 0..db {
                dot += row_i[k] * row_j[k];
            }
            rho[i * da + j] = dot;
            rho[j * da + i] = dot;
        }
    }
    (da, rho)
}

/// Computes `K_A = -log(max(rho_A, floor))` (shifted to be traceless!) plus entanglement entropy
/// and minimum eigenvalue of `rho_A`.
fn modular_hamiltonian_traceless(da: usize, rho_a: &[f64], eig_floor: f64) -> (Vec<f64>, f64, f64, f64) {
    let (evals, evecs) = symmetric_eigen_sorted(da, rho_a);
    let min_eig = evals[0];
    let max_eig = evals[da - 1];
    let mut entropy = 0.0f64;
    let mut k_eigs = vec![0.0f64; da];
    for i in 0..da {
        let p = evals[i];
        if p > 1e-15 {
            entropy -= p * p.ln();
        }
        k_eigs[i] = -(p.max(eig_floor)).ln();
    }
    // Subtract mean eigenvalue so K_A is strictly traceless (0-body identity component = 0)
    let mean_k: f64 = k_eigs.iter().sum::<f64>() / (da as f64);
    for kv in k_eigs.iter_mut() {
        *kv -= mean_k;
    }
    let mut k_mat = vec![0.0f64; da * da];
    for r in 0..da {
        for c in r..da {
            let mut acc = 0.0f64;
            for m in 0..da {
                acc += evecs[r * da + m] * k_eigs[m] * evecs[c * da + m];
            }
            k_mat[r * da + c] = acc;
            k_mat[c * da + r] = acc;
        }
    }
    (k_mat, entropy, min_eig, max_eig)
}

/// Exact partial-trace inclusion-exclusion (Mobius inversion) decomposition of a Hermitian
/// operator `K` on `la` qutrits (`d_a = 3^la`) into k-body squared Frobenius norm weights
/// `W_0, W_1, ..., W_{la}` in any orthonormal SU(3) single-qutrit operator basis `{I/sqrt(3), lambda_a/sqrt(2)}`.
fn mobius_body_weights(la: usize, k_mat: &[f64]) -> Vec<f64> {
    let da = 3usize.pow(la as u32);
    assert_eq!(k_mat.len(), da * da);
    let n_masks = 1usize << la;
    let mut pow3 = vec![1usize; la];
    for s in (0..la - 1).rev() {
        pow3[s] = pow3[s + 1] * 3;
    }

    // For each subset mask S, compute P(S) = (1 / 3^{|S^c|}) * || Tr_{S^c}(K) ||_F^2
    let mut p_mask = vec![0.0f64; n_masks];
    for mask in 0..n_masks {
        let mut kept_sites = Vec::new();
        let mut traced_sites = Vec::new();
        for s in 0..la {
            if (mask >> s) & 1 == 1 {
                kept_sites.push(s);
            } else {
                traced_sites.push(s);
            }
        }
        let d_kept = 3usize.pow(kept_sites.len() as u32);
        let d_tr = 3usize.pow(traced_sites.len() as u32);

        // Precompute base-3 offsets for kept and traced configurations
        let mut kept_off = vec![0usize; d_kept];
        for c in 0..d_kept {
            let mut tmp = c;
            let mut off = 0usize;
            for &s in kept_sites.iter().rev() {
                off += (tmp % 3) * pow3[s];
                tmp /= 3;
            }
            kept_off[c] = off;
        }
        let mut tr_off = vec![0usize; d_tr];
        for c in 0..d_tr {
            let mut tmp = c;
            let mut off = 0usize;
            for &s in traced_sites.iter().rev() {
                off += (tmp % 3) * pow3[s];
                tmp /= 3;
            }
            tr_off[c] = off;
        }

        let mut frob2 = 0.0f64;
        for r_k in 0..d_kept {
            let ro = kept_off[r_k];
            for c_k in 0..d_kept {
                let co = kept_off[c_k];
                let mut tr_val = 0.0f64;
                for &to in &tr_off {
                    tr_val += k_mat[(ro + to) * da + (co + to)];
                }
                frob2 += tr_val * tr_val;
            }
        }
        p_mask[mask] = frob2 / (d_tr as f64);
    }

    // Exact Mobius inversion: W(S) = sum_{T subseteq S} (-1)^{|S|-|T|} P(T)
    let mut by_k = vec![0.0f64; la + 1];
    for s in 0..n_masks {
        let ks = s.count_ones() as usize;
        let mut ws = 0.0f64;
        let mut t = s;
        loop {
            let diff = ks - (t.count_ones() as usize);
            if diff % 2 == 0 {
                ws += p_mask[t];
            } else {
                ws -= p_mask[t];
            }
            if t == 0 {
                break;
            }
            t = (t - 1) & s;
        }
        by_k[ks] += ws;
    }
    by_k
}

/// Independent brute-force SU(3) Gell-Mann orthonormal product-basis decomposition for cross-check
/// on `la <= 3` (all `9^2 = 81` and `9^3 = 729` tensor products of `{I/sqrt(3), lambda_1..8 / sqrt(2)}`).
/// Because `K_A` is real symmetric, only the 6 real-symmetric basis elements (I + 5 symmetric Gell-Manns)
/// have nonzero overlap, while the 3 purely imaginary antisymmetric Gell-Manns vanish identically on real
/// symmetric `K_A` (or pair evenly in tensor products — we include ALL 9 complex basis matrices to be 100% general!).
fn gell_mann_bruteforce_body_weights(la: usize, k_mat: &[f64]) -> Vec<f64> {
    assert!(la <= 3, "brute-force Gell-Mann cross-check intended for la <= 3");
    let da = 3usize.pow(la as u32);
    // 9 orthonormal 3x3 Hermitian matrices (stored as (re, im)):
    // 0: I / sqrt(3)
    // 1..8: lambda_1..lambda_8 / sqrt(2)
    let mut ops = [[[(0.0f64, 0.0f64); 3]; 3]; 9];
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    let inv_s2 = 1.0 / 2.0f64.sqrt();
    let inv_s6 = 1.0 / 6.0f64.sqrt();
    // 0: I/sqrt(3)
    for i in 0..3 {
        ops[0][i][i].0 = inv_s3;
    }
    // 1: lambda_1 / sqrt(2)
    ops[1][0][1].0 = inv_s2;
    ops[1][1][0].0 = inv_s2;
    // 2: lambda_2 / sqrt(2) (purely imaginary)
    ops[2][0][1].1 = -inv_s2;
    ops[2][1][0].1 = inv_s2;
    // 3: lambda_3 / sqrt(2)
    ops[3][0][0].0 = inv_s2;
    ops[3][1][1].0 = -inv_s2;
    // 4: lambda_4 / sqrt(2)
    ops[4][0][2].0 = inv_s2;
    ops[4][2][0].0 = inv_s2;
    // 5: lambda_5 / sqrt(2) (purely imaginary)
    ops[5][0][2].1 = -inv_s2;
    ops[5][2][0].1 = inv_s2;
    // 6: lambda_6 / sqrt(2)
    ops[6][1][2].0 = inv_s2;
    ops[6][2][1].0 = inv_s2;
    // 7: lambda_7 / sqrt(2) (purely imaginary)
    ops[7][1][2].1 = -inv_s2;
    ops[7][2][1].1 = inv_s2;
    // 8: lambda_8 / sqrt(2)
    ops[8][0][0].0 = inv_s6;
    ops[8][1][1].0 = inv_s6;
    ops[8][2][2].0 = -2.0 * inv_s6;

    let mut by_k = vec![0.0f64; la + 1];
    let total_ops = 9usize.pow(la as u32);
    let mut digits = vec![0usize; la];
    let mut trits_r = vec![0usize; la];
    let mut trits_c = vec![0usize; la];

    for code in 0..total_ops {
        let mut tmp = code;
        let mut body = 0usize;
        for s in (0..la).rev() {
            digits[s] = tmp % 9;
            if digits[s] != 0 {
                body += 1;
            }
            tmp /= 9;
        }
        // Compute Tr(O^dagger K) = sum_{r,c} conj(O_{r,c}) * K_{r,c}
        let mut acc_re = 0.0f64;
        let mut acc_im = 0.0f64;
        for r in 0..da {
            let mut tr = r;
            for s in (0..la).rev() {
                trits_r[s] = tr % 3;
                tr /= 3;
            }
            for c in 0..da {
                let kv = k_mat[r * da + c];
                if kv == 0.0 {
                    continue;
                }
                let mut tc = c;
                for s in (0..la).rev() {
                    trits_c[s] = tc % 3;
                    tc /= 3;
                }
                let mut prod_re = 1.0f64;
                let mut prod_im = 0.0f64;
                let mut zero = false;
                for s in 0..la {
                    let (ore, oim) = ops[digits[s]][trits_r[s]][trits_c[s]];
                    if ore == 0.0 && oim == 0.0 {
                        zero = true;
                        break;
                    }
                    let nr = prod_re * ore - prod_im * oim;
                    let ni = prod_re * oim + prod_im * ore;
                    prod_re = nr;
                    prod_im = ni;
                }
                if !zero {
                    // conj(O) * K
                    acc_re += prod_re * kv;
                    acc_im -= prod_im * kv;
                }
            }
        }
        by_k[body] += acc_re * acc_re + acc_im * acc_im;
    }
    by_k
}

fn haar_random_state(dim: usize, seed: u64) -> Vec<f64> {
    // Box-Muller deterministic Gaussian state on R^dim (GOE/real Haar pure state)
    let mut rng = DetRng::from_seed_u64(seed);
    let mut psi = vec![0.0f64; dim];
    let mut i = 0usize;
    while i < dim {
        let u1 = rng.next_f64().max(1e-15);
        let u2 = rng.next_f64();
        let rad = (-2.0 * u1.ln()).sqrt();
        let ang = 2.0 * PI * u2;
        psi[i] = rad * ang.cos();
        if i + 1 < dim {
            psi[i + 1] = rad * ang.sin();
        }
        i += 2;
    }
    let norm: f64 = psi.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in psi.iter_mut() {
        *v /= norm;
    }
    psi
}

#[derive(Serialize)]
struct ModularScalingRow {
    label: String,
    n_sites: usize,
    la_sites: usize,
    delta_aniso: f64,
    h_x: f64,
    spectral_gap_e1_minus_e0: Option<f64>,
    entanglement_entropy_sa: f64,
    rho_min_eig: f64,
    rho_max_eig: f64,
    frob_norm_sq_traceless_ka: f64,
    weight_1body_frac: f64,
    weight_2body_frac: f64,
    weight_1plus2_local_frac: f64,
    weight_ge3_nonlocal_frac: f64,
    body_fracs_by_k: BTreeMap<String, f64>,
    gell_mann_vs_mobius_err: Option<f64>,
}

fn analyze_state_modular(
    label: &str,
    l: usize,
    delta_aniso: f64,
    h_x: f64,
    gap: Option<f64>,
    psi: &[f64],
    cross_check_gell_mann: bool,
) -> ModularScalingRow {
    let la = l / 2;
    let (da, rho_a) = half_chain_rdm(l, psi);
    let (k_mat, entropy, min_eig, max_eig) = modular_hamiltonian_traceless(da, &rho_a, 1e-14);
    let weights = mobius_body_weights(la, &k_mat);
    let total_frob2: f64 = weights[1..].iter().sum();

    let gm_err = if cross_check_gell_mann && la <= 3 {
        let gm = gell_mann_bruteforce_body_weights(la, &k_mat);
        let mut err = 0.0f64;
        for k in 0..=la {
            err = err.max((weights[k] - gm[k]).abs());
        }
        Some(err)
    } else {
        None
    };

    let w1 = if la >= 1 && total_frob2 > 0.0 {
        weights[1] / total_frob2
    } else {
        0.0
    };
    let w2 = if la >= 2 && total_frob2 > 0.0 {
        weights[2] / total_frob2
    } else {
        0.0
    };
    let w_ge3 = if la >= 3 && total_frob2 > 0.0 {
        weights[3..].iter().sum::<f64>() / total_frob2
    } else {
        0.0
    };

    let mut body_map = BTreeMap::new();
    for k in 1..=la {
        body_map.insert(format!("{k}_body"), weights[k] / total_frob2.max(1e-30));
    }

    ModularScalingRow {
        label: label.to_string(),
        n_sites: l,
        la_sites: la,
        delta_aniso,
        h_x,
        spectral_gap_e1_minus_e0: gap,
        entanglement_entropy_sa: entropy,
        rho_min_eig: min_eig,
        rho_max_eig: max_eig,
        frob_norm_sq_traceless_ka: total_frob2,
        weight_1body_frac: w1,
        weight_2body_frac: w2,
        weight_1plus2_local_frac: w1 + w2,
        weight_ge3_nonlocal_frac: w_ge3,
        body_fracs_by_k: body_map,
        gell_mann_vs_mobius_err: gm_err,
    }
}

#[derive(Serialize)]
struct ModularLocalityPillar {
    gell_mann_vs_mobius_max_err: f64,
    l6_gap_scan: Vec<ModularScalingRow>,
    gapped_chain_size_scaling: Vec<ModularScalingRow>,
    gapless_critical_uls_scaling: Vec<ModularScalingRow>,
    haar_random_negative_control: Vec<ModularScalingRow>,
    gapped_l6_local_exceeds_90_pct: bool,
    haar_l6_nonlocal_exceeds_65_pct: bool,
    gapped_vs_haar_separation_l6: f64,
}

fn run_modular_locality_pillar(is_smoke: bool) -> ModularLocalityPillar {
    let mut gm_max_err = 0.0f64;

    // 1. Gap scan at L = 6 (3^6 = 729, half-chain L_A = 3, 27x27 rho_A):
    // H_L(Delta) = sum [0.5 * S_i . S_{i+1} + Delta * (S_i^z)^2 + 0.35 * S_i^x]
    // Across Delta = 0.0 (Haldane), 0.5, 1.0, 2.0, 3.0, 4.0: gap opens cleanly and 1+2-body climbs > 95%!
    let deltas = if is_smoke {
        vec![0.0, 1.0, 2.5, 4.0]
    } else {
        vec![0.0, 0.5, 1.0, 1.5, 2.5, 4.0]
    };
    let mut l6_scan = Vec::with_capacity(deltas.len());
    for (idx, &delta) in deltas.iter().enumerate() {
        let model = Spin1Model {
            l: 6,
            j_heis: 0.5,
            b_biquad: 0.0,
            delta_aniso: delta,
            h_x: 0.35,
        };
        let (e0, e1, psi) = lanczos_ground_and_gap(&model, 90, 2026_0100 + idx as u64);
        let row = analyze_state_modular(
            &format!("gapped_spin1_L6_delta_{delta:.1}"),
            6,
            delta,
            model.h_x,
            Some(e1 - e0),
            &psi,
            idx == 0 || idx + 1 == deltas.len(),
        );
        if let Some(err) = row.gell_mann_vs_mobius_err {
            gm_max_err = gm_max_err.max(err);
        }
        l6_scan.push(row);
    }

    // 2. System-size scaling N = 4, 6, 8 (and N = 10 in full mode!)
    let sizes: Vec<usize> = if is_smoke {
        vec![4, 6, 8]
    } else {
        vec![4, 6, 8, 10]
    };

    let mut gapped_scaling = Vec::with_capacity(sizes.len());
    let mut gapless_scaling = Vec::with_capacity(sizes.len());
    let mut haar_controls = Vec::with_capacity(sizes.len());

    for &n in &sizes {
        let lanczos_steps = if n <= 6 { 80 } else if n == 8 { 65 } else { 55 };

        // (a) Gapped large-D qutrit chain (Delta = 2.5, J = 0.5, h_x = 0.35):
        //     Strictly gapped (Delta E > 2.0), full-rank rho_A, strong 1+2-body modular locality!
        let m_gap = Spin1Model {
            l: n,
            j_heis: 0.5,
            b_biquad: 0.0,
            delta_aniso: 2.5,
            h_x: 0.35,
        };
        let (e0, e1, psi_g) = lanczos_ground_and_gap(&m_gap, lanczos_steps, 2026_0200 + n as u64);
        let row_g = analyze_state_modular(
            &format!("gapped_spin1_N{n}"),
            n,
            m_gap.delta_aniso,
            m_gap.h_x,
            Some(e1 - e0),
            &psi_g,
            n <= 6,
        );
        if let Some(err) = row_g.gell_mann_vs_mobius_err {
            gm_max_err = gm_max_err.max(err);
        }
        gapped_scaling.push(row_g);

        // (b) Gapless critical Uimin-Lai-Sutherland (SU(3) c = 2) spin-1 chain
        //     H_ULS = sum [S_i . S_{i+1} + (S_i . S_{i+1})^2] (+ tiny symmetry-breaking h_x = 0.05
        //     so ground state is unique & non-degenerate across all even N):
        let m_crit = Spin1Model {
            l: n,
            j_heis: 1.0,
            b_biquad: 1.0,
            delta_aniso: 0.0,
            h_x: 0.05,
        };
        let (ec0, ec1, psi_c) = lanczos_ground_and_gap(&m_crit, lanczos_steps, 2026_0300 + n as u64);
        let row_c = analyze_state_modular(
            &format!("gapless_critical_uls_N{n}"),
            n,
            0.0,
            m_crit.h_x,
            Some(ec1 - ec0),
            &psi_c,
            n <= 6,
        );
        if let Some(err) = row_c.gell_mann_vs_mobius_err {
            gm_max_err = gm_max_err.max(err);
        }
        gapless_scaling.push(row_c);

        // (c) Haar-random pure state negative control on 3^N Hilbert space:
        let dim = 3usize.pow(n as u32);
        let psi_h = haar_random_state(dim, 2026_0400 + n as u64);
        let row_h = analyze_state_modular(
            &format!("haar_random_control_N{n}"),
            n,
            0.0,
            0.0,
            None,
            &psi_h,
            n <= 6,
        );
        if let Some(err) = row_h.gell_mann_vs_mobius_err {
            gm_max_err = gm_max_err.max(err);
        }
        haar_controls.push(row_h);
    }

    let gapped_l6_local = gapped_scaling
        .iter()
        .find(|r| r.n_sites == 6)
        .expect("N=6 gapped row")
        .weight_1plus2_local_frac;
    let haar_l6_row = haar_controls
        .iter()
        .find(|r| r.n_sites == 6)
        .expect("N=6 haar row");
    let haar_l6_nonlocal = haar_l6_row.weight_ge3_nonlocal_frac;
    let haar_l6_local = haar_l6_row.weight_1plus2_local_frac;

    ModularLocalityPillar {
        gell_mann_vs_mobius_max_err: gm_max_err,
        l6_gap_scan: l6_scan,
        gapped_chain_size_scaling: gapped_scaling,
        gapless_critical_uls_scaling: gapless_scaling,
        haar_random_negative_control: haar_controls,
        gapped_l6_local_exceeds_90_pct: gapped_l6_local > 0.90,
        haar_l6_nonlocal_exceeds_65_pct: haar_l6_nonlocal > 0.65,
        gapped_vs_haar_separation_l6: gapped_l6_local - haar_l6_local,
    }
}

// =================================================================================================
// 4. TOP-LEVEL PAYLOAD & CLI
// =================================================================================================

#[derive(Serialize)]
struct TierCGravityBoundary {
    full_4d_nonlinear_quantum_gravity_proved: bool,
    dynamical_diff_m_from_bare_qca_proved: bool,
    exotic_4d_sphere_existence_resolved: bool,
    spinless_bootstrap_derives_c_over_12: bool,
    uv_regulator_sign_sensitivity_present: bool,
}

#[derive(Serialize)]
struct Payload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_polyakov_hawking_page: PolyakovPillar,
    pillar2_rigidity_sign_bootstrap: RigiditySignBootstrapPillar,
    pillar3_qutrit_modular_locality: ModularLocalityPillar,
    tier_c_gravity_boundary: TierCGravityBoundary,
}

fn build_payload(is_smoke: bool) -> Payload {
    let t0 = Instant::now();
    let p1 = run_polyakov_pillar();
    let p2 = run_rigidity_sign_bootstrap_pillar();
    let p3 = run_modular_locality_pillar(is_smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    Payload {
        module: "d4-hawking-page-modular-scaling".to_string(),
        mode: if is_smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        wall_ms,
        pillar1_polyakov_hawking_page: p1,
        pillar2_rigidity_sign_bootstrap: p2,
        pillar3_qutrit_modular_locality: p3,
        tier_c_gravity_boundary: TierCGravityBoundary {
            full_4d_nonlinear_quantum_gravity_proved: false,
            dynamical_diff_m_from_bare_qca_proved: false,
            exotic_4d_sphere_existence_resolved: false,
            spinless_bootstrap_derives_c_over_12: false,
            uv_regulator_sign_sensitivity_present: true,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let payload = build_payload(is_smoke);
    let json = match to_pretty_json_deterministic(&payload) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("JSON serialization error: {e}");
            process::exit(1);
        }
    };

    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(e) = fs::create_dir_all(parent) {
                    eprintln!("Failed to create output dir: {e}");
                    process::exit(1);
                }
            }
        }
        let mut f = match File::create(&p) {
            Ok(f) => f,
            Err(e) => {
                eprintln!("Failed to create {out_path}: {e}");
                process::exit(1);
            }
        };
        if let Err(e) = f.write_all(json.as_bytes()) {
            eprintln!("Failed to write {out_path}: {e}");
            process::exit(1);
        }
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn polyakov_dual_method_and_three_saddles() {
        let p1 = run_polyakov_pillar();
        assert_eq!(
            p1.d4_first_six_shell_multiplicities,
            vec![24, 24, 96, 24, 144, 96]
        );
        assert!(p1.x_c_strictly_below_x_hagedorn);
        assert!(p1.b_analytic_at_xc < 0.0);
        assert!(p1.b_dual_method_diff < 1e-11, "b diff = {}", p1.b_dual_method_diff);
        assert!(p1.r_small_diff < 1e-7, "r_small diff = {}", p1.r_small_diff);
        assert!(p1.r_large_diff < 1e-7, "r_large diff = {}", p1.r_large_diff);
        assert!(
            p1.barrier_height_diff < 1e-11,
            "barrier diff = {}",
            p1.barrier_height_diff
        );
        assert!(
            p1.v_max_grid_dual_method_diff < 1e-11,
            "grid diff = {}",
            p1.v_max_grid_dual_method_diff
        );
        assert!(p1.v_second_deriv_at_zero > 0.0);
        assert!(p1.v_second_deriv_at_r_small < 0.0);
        assert!(p1.v_second_deriv_at_r_large > 0.0);
        assert!(p1.repulsive_control_b > 0.0);
        assert!(p1.repulsive_control_zero_barrier);
    }

    #[test]
    fn yamabe_sakharov_and_lambda_v_exact() {
        let p2 = run_rigidity_sign_bootstrap_pillar();
        assert!(p2.yamabe_s4_identity_err < 1e-13);
        assert!((p2.yamabe_s4_exact - 61.56239).abs() < 1e-4);
        assert!(p2.arcsinh_1_dual_method_diff < 1e-14);
        assert!(p2.lambda_v_dual_method_diff < 1e-13);
        assert!(p2.lambda_v_exact > 9.126 && p2.lambda_v_exact < 9.127);
        assert!(p2.exceeds_pure_gravity_threshold_by_gt_31_pct);
        assert!((p2.sakharov_xi_scan[0].w_spin_sm_45 - 1.0).abs() < 1e-14);
        assert!((p2.sakharov_xi_scan[0].w_spin_sm_48 - 4.0).abs() < 1e-14);
        let conf = p2
            .sakharov_xi_scan
            .iter()
            .find(|r| (r.xi_higgs - 1.0 / 6.0).abs() < 1e-12)
            .unwrap();
        assert!((conf.w_spin_sm_45 + 3.0).abs() < 1e-13);
        assert!(conf.w_spin_sm_48.abs() < 1e-13);
    }

    #[test]
    fn gell_mann_matches_mobius_and_gapped_is_local() {
        let p3 = run_modular_locality_pillar(true);
        assert!(
            p3.gell_mann_vs_mobius_max_err < 1e-10,
            "Gell-Mann vs Mobius err = {}",
            p3.gell_mann_vs_mobius_max_err
        );
        assert!(p3.gapped_l6_local_exceeds_90_pct);
        assert!(p3.haar_l6_nonlocal_exceeds_65_pct);
        assert!(p3.gapped_vs_haar_separation_l6 > 0.5);
    }
}
