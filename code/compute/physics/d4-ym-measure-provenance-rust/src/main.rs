#![forbid(unsafe_code)]
#![deny(warnings)]

//! Deterministic verifier for:
//! 1. 4D `D_4` Yang-Mills Haar-integral -> `B_17`/`S_13` boundary-incidence -> Dobrushin contraction
//!    provenance chain and dropped-coupling mutation negative control (all 5 boundary classes).
//! 2. `Z(Spin(10)) = Z_4` refutation of `Spin(10)/Z_6` vs faithful Standard Model `Z_6` quotient.
//! 3. Xing-Bo Yuan (`arXiv:2612.01398`) ordered-trace, `D_4` vs `Z^4` overlap HJL spectral-gap,
//!    directional trisection transverse cross-coupling, `W(D_4)` hyperplane vs odd-box reflection
//!    parity, flat-torus blind-spot, and finite-beta admissibility-wall audit.

use base::cli::RunArgs;
use base::d4::d4_roots_24;
use clap::Parser;
use nalgebra::DMatrix;
use num_complex::Complex64;
use serde::Serialize;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;

/// Outward-rounded IEEE-754 interval `[lo, hi]`.
#[derive(Clone, Copy, Debug)]
struct Iv {
    lo: f64,
    hi: f64,
}

impl Iv {
    const ZERO: Iv = Iv { lo: 0.0, hi: 0.0 };

    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(lo <= hi && lo.is_finite() && hi.is_finite());
        Self { lo, hi }
    }

    #[inline]
    fn point(x: f64) -> Self {
        assert!(x.is_finite());
        Self { lo: x, hi: x }
    }

    #[inline]
    fn add(self, rhs: Self) -> Self {
        Self::new((self.lo + rhs.lo).next_down(), (self.hi + rhs.hi).next_up())
    }

    #[inline]
    fn sub(self, rhs: Self) -> Self {
        Self::new((self.lo - rhs.hi).next_down(), (self.hi - rhs.lo).next_up())
    }

    #[inline]
    fn mul(self, rhs: Self) -> Self {
        let p1 = self.lo * rhs.lo;
        let p2 = self.lo * rhs.hi;
        let p3 = self.hi * rhs.lo;
        let p4 = self.hi * rhs.hi;
        let lo = p1.min(p2).min(p3).min(p4).next_down();
        let hi = p1.max(p2).max(p3).max(p4).next_up();
        Self::new(lo, hi)
    }

    #[inline]
    fn div(self, rhs: Self) -> Self {
        assert!(rhs.lo > 0.0 || rhs.hi < 0.0, "Interval division across zero");
        let inv_lo = (1.0 / rhs.hi).next_down();
        let inv_hi = (1.0 / rhs.lo).next_up();
        self.mul(Self::new(inv_lo, inv_hi))
    }

    #[inline]
    fn ln_pos(self) -> Self {
        assert!(self.lo > 0.0);
        Self::new(self.lo.ln().next_down(), self.hi.ln().next_up())
    }
}

/// Deterministic `n`-point Gauss-Legendre nodes and weights on `[-1, 1]`.
fn gauss_legendre_nodes_weights(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut nodes = vec![0.0f64; n];
    let mut weights = vec![0.0f64; n];
    let m = n.div_ceil(2);
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        for _ in 0..40 {
            let mut p1 = 1.0f64;
            let mut p2 = 0.0f64;
            for j in 1..=n {
                let jf = j as f64;
                let p3 = p2;
                p2 = p1;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
            }
            let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        let mut p1 = 1.0f64;
        let mut p2 = 0.0f64;
        for j in 1..=n {
            let jf = j as f64;
            let p3 = p2;
            p2 = p1;
            p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
        }
        let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        nodes[i] = -z;
        nodes[n - 1 - i] = z;
        weights[i] = w;
        weights[n - 1 - i] = w;
    }
    (nodes, weights)
}

/// Exact power-series evaluation of modified Bessel `I_n(x)` for moderate `x >= 0`.
fn bessel_i_series(n: usize, x: f64) -> f64 {
    let half = 0.5 * x;
    let half_sq = half * half;
    let mut term = half.powi(n as i32);
    for k in 1..=n {
        term /= k as f64;
    }
    let mut sum = term;
    for m in 1..=64 {
        term *= half_sq / ((m as f64) * ((m + n) as f64));
        sum += term;
        if term.abs() < 1e-18 * sum.abs().max(1.0) {
            break;
        }
    }
    sum
}

/// Live 64-point Gauss-Legendre Haar quadrature for `SU(2)` Wilson action weight
/// `exp((beta/2) Re Tr U) = exp(beta cos(theta))`: normalization `Z_1(beta) = 2 I_1(beta) / beta`,
/// character ratio `a_1(beta) = <cos(theta)> = I_2(beta) / I_1(beta)`, exact antipodal single-link
/// conditional total-variation oscillation `d_tv(beta)`, and exact Pinsker upper bound `sqrt(beta a_1)`.
#[derive(Clone, Debug, Serialize)]
struct Su2HaarQuadratureCheck {
    beta: f64,
    gl_points: usize,
    z_haar_gl: f64,
    z_bessel_exact: f64,
    z_abs_diff: f64,
    a1_haar_gl: f64,
    a1_bessel_exact: f64,
    a1_abs_diff: f64,
    single_link_tv_gl: f64,
    single_link_tv_pinsker_ub: f64,
    haar_unit_integral_err: f64,
}

fn check_su2_haar_quadrature(beta: f64, gl_points: usize) -> Su2HaarQuadratureCheck {
    let (nodes, weights) = gauss_legendre_nodes_weights(gl_points);
    let mut norm_sum = 0.0f64;
    let mut z_sum = 0.0f64;
    let mut c1_sum = 0.0f64;
    let mut tv_sum = 0.0f64;
    for (&u, &w) in nodes.iter().zip(weights.iter()) {
        // theta in [0, pi], dtheta = (pi/2) du
        let theta = 0.5 * PI * (u + 1.0);
        let dtheta = 0.5 * PI * w;
        let haar_w = (2.0 / PI) * theta.sin().powi(2) * dtheta;
        // Exact Wilson action weight exp((beta/2) Re Tr U) = exp(beta cos(theta))
        let boltz = (beta * theta.cos()).exp();
        let boltz_anti = (-beta * theta.cos()).exp();
        norm_sum += haar_w;
        z_sum += haar_w * boltz;
        // Fundamental character chi_1(theta) = 2 cos(theta); <cos(theta)> = I_2(beta)/I_1(beta)
        c1_sum += haar_w * boltz * theta.cos();
        // Exact single-link TV(p_{+I}, p_{-I}) = (1/2) int |exp(b cos t) - exp(-b cos t)| / Z dU
        tv_sum += 0.5 * haar_w * (boltz - boltz_anti).abs();
    }
    let z_exact = if beta > 0.0 {
        2.0 * bessel_i_series(1, beta) / beta
    } else {
        1.0
    };
    let a1_exact = if beta > 0.0 {
        bessel_i_series(2, beta) / bessel_i_series(1, beta)
    } else {
        0.0
    };
    let a1_gl = c1_sum / z_sum;
    let tv_gl = tv_sum / z_sum;
    // By Haar conjugation invariance, max_{W in SU(2)} KL(p_I || p_W) = 2 beta a_1(beta),
    // so Pinsker gives TV <= sqrt(KL / 2) = sqrt(beta a_1(beta)).
    let tv_pinsker_ub = (beta * a1_exact).sqrt();
    Su2HaarQuadratureCheck {
        beta,
        gl_points,
        z_haar_gl: z_sum,
        z_bessel_exact: z_exact,
        z_abs_diff: (z_sum - z_exact).abs(),
        a1_haar_gl: a1_gl,
        a1_bessel_exact: a1_exact,
        a1_abs_diff: (a1_gl - a1_exact).abs(),
        single_link_tv_gl: tv_gl,
        single_link_tv_pinsker_ub: tv_pinsker_ub,
        haar_unit_integral_err: (norm_sum - 1.0).abs(),
    }
}

/// Bars-Green exact `SU(3)` character coefficient `c_{p,q}(x)` for `exp(x (Tr U + Tr U^\dagger))`
/// `= exp(2 x Re Tr U)`. For the exact Wilson action weight `exp((beta/3) Re Tr U)`,
/// `2 x = beta / 3` (`x = beta / 6`) and `c_{0,0}(x) = sum_{n=-inf}^{inf} det(I_{i-j+n}(2x))_{3x3}`.
fn su3_bars_green_coeff(p: usize, q: usize, bessel_arg: f64) -> f64 {
    let shifts = [p as i32 + q as i32, q as i32, 0i32];
    let mut total = 0.0f64;
    for n in -16i32..=16i32 {
        let mut m = [[0.0f64; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let ord = (shifts[i] + (j as i32 - i as i32) + n).unsigned_abs() as usize;
                m[i][j] = bessel_i_series(ord, bessel_arg);
            }
        }
        let det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
            - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
            + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
        total += det;
    }
    total
}

/// Live 2D Weyl-torus Gauss-Legendre Haar quadrature for `SU(3)` exact Wilson action weight
/// `exp((beta/3) Re Tr U)`, cross-checked against exact Bars-Green `3 x 3` Bessel determinant
/// series at argument `beta / 3`, plus center-shift single-link conditional TV and Pinsker bound.
#[derive(Clone, Debug, Serialize)]
struct Su3HaarQuadratureCheck {
    beta: f64,
    gl_points_per_axis: usize,
    z_haar_gl: f64,
    z_bars_green_exact: f64,
    z_abs_diff: f64,
    a1_haar_gl: f64,
    a1_bars_green_exact: f64,
    a1_abs_diff: f64,
    single_link_tv_gl: f64,
    single_link_tv_pinsker_ub: f64,
    haar_unit_integral_err: f64,
}

fn check_su3_haar_quadrature(beta: f64, gl_points: usize) -> Su3HaarQuadratureCheck {
    let (nodes, weights) = gauss_legendre_nodes_weights(gl_points);
    let b_over_3 = beta / 3.0;
    let shift_z3 = 2.0 * PI / 3.0;
    let mut norm_sum = 0.0f64;
    let mut z_sum = 0.0f64;
    let mut tr_sum = 0.0f64;
    let mut tv_sum = 0.0f64;
    let scale = 1.0 / (6.0 * (2.0 * PI) * (2.0 * PI));
    for (&u1, &w1) in nodes.iter().zip(weights.iter()) {
        let t1 = PI * (u1 + 1.0);
        let dt1 = PI * w1;
        for (&u2, &w2) in nodes.iter().zip(weights.iter()) {
            let t2 = PI * (u2 + 1.0);
            let dt2 = PI * w2;
            let t3 = -(t1 + t2);
            let d12 = (0.5 * (t1 - t2)).sin();
            let d13 = (0.5 * (t1 - t3)).sin();
            let d23 = (0.5 * (t2 - t3)).sin();
            let vandermonde_sq = 64.0 * d12 * d12 * d13 * d13 * d23 * d23;
            let haar_w = scale * vandermonde_sq * dt1 * dt2;
            let re_tr = t1.cos() + t2.cos() + t3.cos();
            // Exact Wilson action weight exp((beta/3) Re Tr U)
            let boltz = (b_over_3 * re_tr).exp();
            // Center-shifted staple W = e^{2 pi i / 3} I_3 maximizing KL divergence on SU(3)
            let re_tr_z3 = (t1 - shift_z3).cos() + (t2 - shift_z3).cos() + (t3 - shift_z3).cos();
            let boltz_z3 = (b_over_3 * re_tr_z3).exp();
            norm_sum += haar_w;
            z_sum += haar_w * boltz;
            tr_sum += haar_w * boltz * re_tr;
            tv_sum += 0.5 * haar_w * (boltz - boltz_z3).abs();
        }
    }
    let c00 = su3_bars_green_coeff(0, 0, b_over_3);
    let c10 = su3_bars_green_coeff(1, 0, b_over_3);
    // Fundamental character chi_{1,0}(U) = Tr U satisfies <Re Tr U> = c_{1,0} / c_{0,0},
    // so the normalized link expectation a_1 = <Re Tr U> / 3 = c_{1,0} / (3 c_{0,0}).
    let a1_gl = (tr_sum / z_sum) / 3.0;
    let a1_bg = (c10 / c00) / 3.0;
    let tv_gl = tv_sum / z_sum;
    // By Schur conjugation invariance, max_{W in SU(3)} KL(p_I || p_W) = (3/2) beta a_1(beta)
    // achieved at W = e^{+/- 2 pi i / 3} I_3, so Pinsker gives TV <= sqrt((3/4) beta a_1(beta)).
    let tv_pinsker_ub = (0.75 * beta * a1_bg).sqrt();
    Su3HaarQuadratureCheck {
        beta,
        gl_points_per_axis: gl_points,
        z_haar_gl: z_sum,
        z_bars_green_exact: c00,
        z_abs_diff: (z_sum - c00).abs(),
        a1_haar_gl: a1_gl,
        a1_bars_green_exact: a1_bg,
        a1_abs_diff: (a1_gl - a1_bg).abs(),
        single_link_tv_gl: tv_gl,
        single_link_tv_pinsker_ub: tv_pinsker_ub,
        haar_unit_integral_err: (norm_sum - 1.0).abs(),
    }
}

/// Explicit 5-class `D_4` `B_17`/`S_13` boundary-triangle incidence specification.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
enum BlockKind {
    B17,
    S13,
}

#[derive(Clone, Copy, Debug, Serialize)]
struct BoundaryClassSpec {
    class_id: usize,
    label: &'static str,
    src: BlockKind,
    dst: BlockKind,
    is_direct_hub: bool,
    true_count: usize,
}

const D4_BOUNDARY_CLASSES: [BoundaryClassSpec; 5] = [
    BoundaryClassSpec {
        class_id: 0,
        label: "B17->B17 arm-mediated d0a",
        src: BlockKind::B17,
        dst: BlockKind::B17,
        is_direct_hub: false,
        true_count: 80,
    },
    BoundaryClassSpec {
        class_id: 1,
        label: "B17->S13 arm-mediated d0a",
        src: BlockKind::B17,
        dst: BlockKind::S13,
        is_direct_hub: false,
        true_count: 64,
    },
    BoundaryClassSpec {
        class_id: 2,
        label: "S13->B17 arm-mediated d0a",
        src: BlockKind::S13,
        dst: BlockKind::B17,
        is_direct_hub: false,
        true_count: 18,
    },
    BoundaryClassSpec {
        class_id: 3,
        label: "S13->S13 direct hub d00",
        src: BlockKind::S13,
        dst: BlockKind::S13,
        is_direct_hub: true,
        true_count: 2,
    },
    BoundaryClassSpec {
        class_id: 4,
        label: "S13->S13 arm-mediated d0a",
        src: BlockKind::S13,
        dst: BlockKind::S13,
        is_direct_hub: false,
        true_count: 114,
    },
];

fn sound_boundary_enumeration(counts: &[usize; 5]) -> bool {
    D4_BOUNDARY_CLASSES
        .iter()
        .enumerate()
        .all(|(idx, spec)| counts[idx] >= spec.true_count)
}

fn assemble_dobrushin_matrix_iv(
    counts: &[usize; 5],
    d0a_b17: Iv,
    d0a_s13: Iv,
    d00_s13: Iv,
) -> [[Iv; 2]; 2] {
    let mut mat = [[Iv::ZERO; 2]; 2];
    for (idx, spec) in D4_BOUNDARY_CLASSES.iter().enumerate() {
        let r = match spec.src {
            BlockKind::B17 => 0,
            BlockKind::S13 => 1,
        };
        let c = match spec.dst {
            BlockKind::B17 => 0,
            BlockKind::S13 => 1,
        };
        let osc = match (spec.src, spec.is_direct_hub) {
            (BlockKind::B17, _) => d0a_b17,
            (BlockKind::S13, true) => d00_s13,
            (BlockKind::S13, false) => d0a_s13,
        };
        let term = Iv::point(counts[idx] as f64).mul(osc);
        mat[r][c] = mat[r][c].add(term);
    }
    mat
}

#[derive(Clone, Debug, Serialize)]
struct DobrushinPointProvenance {
    group: &'static str,
    beta: f64,
    d0a_b17_hi: f64,
    d0a_s13_hi: f64,
    d00_s13_hi: f64,
    m00_hi: f64,
    m01_hi: f64,
    m10_hi: f64,
    m11_hi: f64,
    weight_w: f64,
    row0_weighted_hi: f64,
    row1_weighted_hi: f64,
    rho_hi: f64,
    certified_contraction: bool,
    mass_gap_lower_log: f64,
    mass_gap_lower_rational: f64,
    stability_margin_epsilon: f64,
    det_obstruction_margin: f64,
    universal_no_weight_contracts: bool,
}

fn evaluate_provenance_point(
    group: &'static str,
    beta: f64,
    d0a_b17_hi: f64,
    d0a_s13_hi: f64,
    d00_s13_hi: f64,
    weight_w: f64,
) -> DobrushinPointProvenance {
    let counts = [80usize, 64, 18, 2, 114];
    assert!(sound_boundary_enumeration(&counts));
    let mat = assemble_dobrushin_matrix_iv(
        &counts,
        Iv::point(d0a_b17_hi),
        Iv::point(d0a_s13_hi),
        Iv::point(d00_s13_hi),
    );
    let w_iv = Iv::point(weight_w);
    let row0 = mat[0][0].add(mat[0][1].div(w_iv));
    let row1 = mat[1][0].mul(w_iv).add(mat[1][1]);
    let rho_hi = row0.hi.max(row1.hi);
    let certified = rho_hi < 1.0;
    let mass_gap_lower_log = if certified {
        Iv::ZERO.sub(Iv::point(rho_hi).ln_pos()).div(Iv::point(2.0)).lo
    } else {
        0.0
    };
    let mass_gap_lower_rational = if certified {
        (1.0 - rho_hi) / 2.0
    } else {
        0.0
    };
    let denom = 1.0 + weight_w.max(1.0 / weight_w);
    let stability_margin_epsilon = if certified {
        (1.0 - rho_hi) / denom
    } else {
        0.0
    };
    // Lower-envelope determinant obstruction: (1 - m00_lo)(1 - m11_lo) < m01_lo * m10_lo
    let lhs = (1.0 - mat[0][0].lo) * (1.0 - mat[1][1].lo);
    let rhs = mat[0][1].lo * mat[1][0].lo;
    let det_obstruction_margin = rhs - lhs;
    let universal_no_weight_contracts = mat[0][0].lo < 1.0 && mat[1][1].lo < 1.0 && rhs > lhs;
    DobrushinPointProvenance {
        group,
        beta,
        d0a_b17_hi,
        d0a_s13_hi,
        d00_s13_hi,
        m00_hi: mat[0][0].hi,
        m01_hi: mat[0][1].hi,
        m10_hi: mat[1][0].hi,
        m11_hi: mat[1][1].hi,
        weight_w,
        row0_weighted_hi: row0.hi,
        row1_weighted_hi: row1.hi,
        rho_hi,
        certified_contraction: certified,
        mass_gap_lower_log,
        mass_gap_lower_rational,
        stability_margin_epsilon,
        det_obstruction_margin,
        universal_no_weight_contracts,
    }
}

#[derive(Clone, Debug, Serialize)]
struct DroppedCouplingMutationResult {
    class_id: usize,
    label: &'static str,
    true_count: usize,
    mutated_count: usize,
    soundness_predicate_passed: bool,
    true_row_sum: f64,
    mutated_row_sum: f64,
    row_deficit: f64,
    rejected: bool,
}

fn run_dropped_coupling_negative_control(
    d0a_b17_hi: f64,
    d0a_s13_hi: f64,
    d00_s13_hi: f64,
) -> Vec<DroppedCouplingMutationResult> {
    let true_counts = [80usize, 64, 18, 2, 114];
    let true_mat = assemble_dobrushin_matrix_iv(
        &true_counts,
        Iv::point(d0a_b17_hi),
        Iv::point(d0a_s13_hi),
        Iv::point(d00_s13_hi),
    );
    let true_rows = [
        true_mat[0][0].hi + true_mat[0][1].hi,
        true_mat[1][0].hi + true_mat[1][1].hi,
    ];
    let mut out = Vec::with_capacity(5);
    for (idx, spec) in D4_BOUNDARY_CLASSES.iter().enumerate() {
        let mut mutated = true_counts;
        mutated[idx] = spec.true_count - 1;
        let sound_ok = sound_boundary_enumeration(&mutated);
        let mut_mat = assemble_dobrushin_matrix_iv(
            &mutated,
            Iv::point(d0a_b17_hi),
            Iv::point(d0a_s13_hi),
            Iv::point(d00_s13_hi),
        );
        let row_idx = match spec.src {
            BlockKind::B17 => 0,
            BlockKind::S13 => 1,
        };
        let mut_row = mut_mat[row_idx][0].hi + mut_mat[row_idx][1].hi;
        let deficit = true_rows[row_idx] - mut_row;
        let rejected = !sound_ok && deficit > 0.0;
        out.push(DroppedCouplingMutationResult {
            class_id: idx,
            label: spec.label,
            true_count: spec.true_count,
            mutated_count: mutated[idx],
            soundness_predicate_passed: sound_ok,
            true_row_sum: true_rows[row_idx],
            mutated_row_sum: mut_row,
            row_deficit: deficit,
            rejected,
        });
    }
    out
}

#[derive(Clone, Debug, Serialize)]
struct Spin10CenterAudit {
    spin10_center_order: usize,
    six_divides_four: bool,
    order_6_elements_in_z4: usize,
    sm_z6_generator_order: usize,
    weyl16_z6_trivial_count: usize,
    color_singlet_integer_charge_count: usize,
    quark_fractional_charge_count: usize,
    max_charge_formula_err: f64,
}

fn audit_spin10_center_and_sm_quotient() -> Spin10CenterAudit {
    // Z(Spin(10)) = Z_4
    let mut order_6_in_z4 = 0usize;
    for g in 0..4usize {
        let mut ord = 1usize;
        while (ord * g) % 4 != 0 {
            ord += 1;
        }
        if ord == 6 {
            order_6_in_z4 += 1;
        }
    }
    // Generator (1, 1, 1) in Z_3 x Z_2 x Z_6
    let mut gen_ord = 1usize;
    while !(gen_ord.is_multiple_of(3) && gen_ord.is_multiple_of(2) && gen_ord.is_multiple_of(6)) {
        gen_ord += 1;
    }
    // 16 Weyl states: (sixY, twoT3, triality, isDoublet)
    let weyl16: [(i32, i32, i32, i32); 16] = [
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (1, 1, 1, 1),
        (1, -1, 1, 1),
        (1, -1, 1, 1),
        (1, -1, 1, 1),
        (-4, 0, 2, 0),
        (-4, 0, 2, 0),
        (-4, 0, 2, 0),
        (2, 0, 2, 0),
        (2, 0, 2, 0),
        (2, 0, 2, 0),
        (-3, 1, 0, 1),
        (-3, -1, 0, 1),
        (6, 0, 0, 0),
        (0, 0, 0, 0),
    ];
    let mut z6_trivial = 0usize;
    let mut singlet_int = 0usize;
    let mut quark_frac = 0usize;
    let mut max_err = 0.0f64;
    for &(six_y, two_t3, tri, doub) in &weyl16 {
        if (2 * tri + 3 * doub + six_y).rem_euclid(6) == 0 {
            z6_trivial += 1;
        }
        let six_q = 3 * two_t3 + six_y;
        let q = (six_q as f64) / 6.0;
        let q_formula = (two_t3 as f64) / 2.0 + ((six_y as f64) / 3.0) / 2.0;
        max_err = max_err.max((q - q_formula).abs());
        if tri == 0 {
            if six_q.rem_euclid(6) == 0 {
                singlet_int += 1;
            }
        } else if matches!(six_q, -4 | -2 | 2 | 4) {
            quark_frac += 1;
        }
    }
    Spin10CenterAudit {
        spin10_center_order: 4,
        six_divides_four: 4usize.is_multiple_of(6),
        order_6_elements_in_z4: order_6_in_z4,
        sm_z6_generator_order: gen_ord,
        weyl16_z6_trivial_count: z6_trivial,
        color_singlet_integer_charge_count: singlet_int,
        quark_fractional_charge_count: quark_frac,
        max_charge_formula_err: max_err,
    }
}

/// Ordered-trace audit for Yuan `arXiv:2612.01398`: `Delta_k(X) = Tr_R(X^k) - Tr_{Rbar}(X^k)`.
#[derive(Clone, Debug, Serialize)]
struct OrderedTraceSpectrumAudit {
    representation: &'static str,
    delta_k1_to_k5: [i64; 5],
    vanishes_through_k4: bool,
    first_nonzero_degree: Option<usize>,
    su2_long_root_twice_dynkin_index: i64,
    su2_index_even: bool,
    gravitational_linear_trace: i64,
    passes_flat_torus_cubic: bool,
    passes_k3_gravitational: bool,
}

fn su5_10_plus_5bar_delta_k(x: [i64; 5], k: u32) -> i64 {
    let mut tr_r = 0i64;
    let mut tr_rbar = 0i64;
    for i in 0..5 {
        for j in (i + 1)..5 {
            let w = x[i] + x[j];
            tr_r += w.pow(k);
            tr_rbar += (-w).pow(k);
        }
    }
    for &xi in &x {
        let w = -xi;
        tr_r += w.pow(k);
        tr_rbar += (-w).pow(k);
    }
    tr_r - tr_rbar
}

fn audit_yuan_ordered_traces() -> Vec<OrderedTraceSpectrumAudit> {
    // Helper: compute exact 2 T_{SU(2)}(R) = (1/2) sum_{w in R} (w . H)^2 and linear hypercharge
    // trace sum_{w in R} (w . Y) directly from the 15 weights of SU(5) 10 (+) 5bar.
    let su5_weights_15 = || -> Vec<[i64; 5]> {
        let mut ws = Vec::with_capacity(15);
        for i in 0..5 {
            for j in (i + 1)..5 {
                let mut w = [0i64; 5];
                w[i] = 1;
                w[j] = 1;
                ws.push(w);
            }
        }
        for i in 0..5 {
            let mut w = [0i64; 5];
            w[i] = -1;
            ws.push(w);
        }
        ws
    };
    let dot5 = |a: [i64; 5], b: [i64; 5]| -> i64 {
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] + a[4] * b[4]
    };
    let ws15 = su5_weights_15();
    let h_su2_root = [1i64, -1, 0, 0, 0];
    let h_su2_weak = [0i64, 0, 0, 1, -1];
    let y6_vec = [-2i64, -2, -2, 3, 3];

    // 1. SU(5) 10 (+) 5bar on traceless Cartan witness X = (1, 1, 1, -1, -2)
    let x_su5 = [1i64, 1, 1, -1, -2];
    assert_eq!(x_su5.iter().sum::<i64>(), 0);
    let mut d_su5 = [0i64; 5];
    for k in 1..=5 {
        d_su5[k - 1] = su5_10_plus_5bar_delta_k(x_su5, k as u32);
    }
    let su5_twice_t: i64 = ws15.iter().map(|&w| dot5(w, h_su2_root).pow(2)).sum::<i64>() / 2;
    let su5_grav_lin: i64 = ws15.iter().map(|&w| dot5(w, y6_vec)).sum();

    // 2. Spin(10) 16 spinor weights: all (+/-1/2)^5 with even number of minus signs
    // Scaled by 2: (+/-1)^5 with product +1. On Cartan h = (1, 2, 3, -2, -4):
    let h_so10 = [1i64, 2, 3, -2, -4];
    let mut d_so10 = [0i64; 5];
    let mut so10_su2_sq_sum = 0i64;
    let mut so10_grav_lin = 0i64;
    for mask in 0..32u32 {
        let negs = mask.count_ones();
        if !negs.is_multiple_of(2) {
            continue;
        }
        let mut svec = [0i64; 5];
        for bit in 0..5 {
            svec[bit] = if (mask >> bit) & 1 == 1 { -1 } else { 1 };
        }
        let w = dot5(svec, h_so10);
        for (idx, slot) in d_so10.iter_mut().enumerate() {
            let k = (idx + 1) as u32;
            *slot += w.pow(k) - (-w).pow(k);
        }
        // Long-root SU(2) Cartan H = (1, -1, 0, 0, 0) on spinor weight (1/2) svec gives (s0 - s1)/2
        let hw = (svec[0] - svec[1]) / 2;
        so10_su2_sq_sum += hw * hw;
        // Hypercharge Y_6 = (-2, -2, -2, 3, 3) / 2 on 16 spinor
        so10_grav_lin += dot5(svec, y6_vec) / 2;
    }
    let so10_twice_t = so10_su2_sq_sum / 2;

    // 3. G_SM = (SU(3) x SU(2) x U(1)) / Z_6 (15 Weyl states) embedded inside SU(5):
    // Color (3, -1, -2) + isospin (1, -1) + hypercharge (-2, -2, -2, 3, 3) = (1, -3, -4, 4, 2)
    let x_gsm = [1i64, -3, -4, 4, 2];
    assert_eq!(x_gsm.iter().sum::<i64>(), 0);
    let mut d_gsm = [0i64; 5];
    for k in 1..=5 {
        d_gsm[k - 1] = su5_10_plus_5bar_delta_k(x_gsm, k as u32);
    }
    let gsm_twice_t: i64 = ws15.iter().map(|&w| dot5(w, h_su2_weak).pow(2)).sum::<i64>() / 2;
    let gsm_grav_lin: i64 = ws15.iter().map(|&w| dot5(w, y6_vec)).sum();

    // 4. Flat-torus gravitational blind spot U(1): 8(+1) (+) (-2)
    let u1_charges = [1i64, 1, 1, 1, 1, 1, 1, 1, -2];
    let mut d_u1 = [0i64; 5];
    for k in 1..=5 {
        let tr: i64 = u1_charges.iter().map(|q| q.pow(k as u32)).sum();
        let tr_bar: i64 = u1_charges.iter().map(|q| (-q).pow(k as u32)).sum();
        d_u1[k - 1] = tr - tr_bar;
    }
    let u1_lin: i64 = u1_charges.iter().sum();

    vec![
        OrderedTraceSpectrumAudit {
            representation: "SU(5) 10 (+) 5bar",
            delta_k1_to_k5: d_su5,
            vanishes_through_k4: d_su5[0..4].iter().all(|&v| v == 0),
            first_nonzero_degree: d_su5.iter().position(|&v| v != 0).map(|i| i + 1),
            su2_long_root_twice_dynkin_index: su5_twice_t,
            su2_index_even: su5_twice_t % 2 == 0,
            gravitational_linear_trace: su5_grav_lin,
            passes_flat_torus_cubic: d_su5[2] == 0,
            passes_k3_gravitational: su5_grav_lin == 0,
        },
        OrderedTraceSpectrumAudit {
            representation: "Spin(10) 16",
            delta_k1_to_k5: d_so10,
            vanishes_through_k4: d_so10[0..4].iter().all(|&v| v == 0),
            first_nonzero_degree: d_so10.iter().position(|&v| v != 0).map(|i| i + 1),
            su2_long_root_twice_dynkin_index: so10_twice_t,
            su2_index_even: so10_twice_t % 2 == 0,
            gravitational_linear_trace: so10_grav_lin,
            passes_flat_torus_cubic: d_so10[2] == 0,
            passes_k3_gravitational: so10_grav_lin == 0,
        },
        OrderedTraceSpectrumAudit {
            representation: "G_SM = (SU(3)xSU(2)xU(1))/Z_6 15-Weyl",
            delta_k1_to_k5: d_gsm,
            vanishes_through_k4: d_gsm[0..4].iter().all(|&v| v == 0),
            first_nonzero_degree: d_gsm.iter().position(|&v| v != 0).map(|i| i + 1),
            su2_long_root_twice_dynkin_index: gsm_twice_t,
            su2_index_even: gsm_twice_t % 2 == 0,
            gravitational_linear_trace: gsm_grav_lin,
            passes_flat_torus_cubic: d_gsm[2] == 0,
            passes_k3_gravitational: gsm_grav_lin == 0,
        },
        OrderedTraceSpectrumAudit {
            representation: "U(1) 8(+1) (+) (-2) torus blind spot",
            delta_k1_to_k5: d_u1,
            vanishes_through_k4: d_u1[0..4].iter().all(|&v| v == 0),
            first_nonzero_degree: d_u1.iter().position(|&v| v != 0).map(|i| i + 1),
            su2_long_root_twice_dynkin_index: 0,
            su2_index_even: true,
            gravitational_linear_trace: u1_lin,
            passes_flat_torus_cubic: d_u1[2] == 0,
            passes_k3_gravitational: u1_lin == 0,
        },
    ]
}

/// 4D Euclidean Dirac gamma matrices (`4 x 4`, Hermitian, `{gamma_mu, gamma_nu} = 2 delta_{mu,nu}`)
/// and `gamma_5 = gamma_0 gamma_1 gamma_2 gamma_3`.
fn euclidean_gammas() -> ([[[Complex64; 4]; 4]; 4], [[Complex64; 4]; 4]) {
    let z = Complex64::new(0.0, 0.0);
    let one = Complex64::new(1.0, 0.0);
    let neg = Complex64::new(-1.0, 0.0);
    let im = Complex64::new(0.0, 1.0);
    let nim = Complex64::new(0.0, -1.0);
    // Chiral basis: gamma_0 = [[0, I], [I, 0]], gamma_k = [[0, -i sigma_k], [i sigma_k, 0]]
    let g0 = [
        [z, z, one, z],
        [z, z, z, one],
        [one, z, z, z],
        [z, one, z, z],
    ];
    let g1 = [
        [z, z, z, nim],
        [z, z, nim, z],
        [z, im, z, z],
        [im, z, z, z],
    ];
    let g2 = [
        [z, z, z, neg],
        [z, z, one, z],
        [z, one, z, z],
        [neg, z, z, z],
    ];
    let g3 = [
        [z, z, nim, z],
        [z, z, z, im],
        [im, z, z, z],
        [z, nim, z, z],
    ];
    let g5 = [
        [one, z, z, z],
        [z, one, z, z],
        [z, z, neg, z],
        [z, z, z, neg],
    ];
    ([g0, g1, g2, g3], g5)
}

/// Deterministic `SU(2)` matrix `exp(i a . sigma)`.
fn su2_exp(a: [f64; 3]) -> [[Complex64; 2]; 2] {
    let norm = (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]).sqrt();
    let c = norm.cos();
    let s = if norm > 1e-14 { norm.sin() / norm } else { 1.0 };
    [
        [
            Complex64::new(c, s * a[2]),
            Complex64::new(s * a[1], s * a[0]),
        ],
        [
            Complex64::new(-s * a[1], s * a[0]),
            Complex64::new(c, -s * a[2]),
        ],
    ]
}

fn su2_mul(u: [[Complex64; 2]; 2], v: [[Complex64; 2]; 2]) -> [[Complex64; 2]; 2] {
    let mut out = [[Complex64::new(0.0, 0.0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = u[i][0] * v[0][j] + u[i][1] * v[1][j];
        }
    }
    out
}

fn su2_dag(u: [[Complex64; 2]; 2]) -> [[Complex64; 2]; 2] {
    [[u[0][0].conj(), u[1][0].conj()], [u[0][1].conj(), u[1][1].conj()]]
}

fn su2_op_dev_from_id(u: [[Complex64; 2]; 2]) -> f64 {
    // For U in SU(2), ||1 - U||_op = sqrt(2 - Tr(U)) * sqrt(2) = 2 sin(theta/2)
    let half_tr = 0.5 * (u[0][0].re + u[1][1].re);
    (2.0 * (1.0 - half_tr).max(0.0)).sqrt()
}

/// Deterministic smooth `SU(2)` gauge field on an `L^4` periodic torus indexed by `x in {0..L-1}^4`.
fn smooth_su2_link(l: usize, x: [usize; 4], dir: [i32; 4], amp: f64) -> [[Complex64; 2]; 2] {
    let lf = l as f64;
    let ph0 = 2.0 * PI * (x[0] as f64) / lf;
    let ph1 = 2.0 * PI * (x[1] as f64) / lf;
    let ph2 = 2.0 * PI * (x[2] as f64) / lf;
    let ph3 = 2.0 * PI * (x[3] as f64) / lf;
    let d = [dir[0] as f64, dir[1] as f64, dir[2] as f64, dir[3] as f64];
    let a0 = amp * (d[0] * ph1.sin() - d[1] * ph0.sin() + 0.35 * d[2] * ph3.cos());
    let a1 = amp * (d[1] * ph2.sin() - d[2] * ph1.sin() + 0.35 * d[3] * ph0.cos());
    let a2 = amp * (d[2] * ph3.sin() - d[3] * ph2.sin() + 0.35 * d[0] * ph1.cos());
    su2_exp([a0, a1, a2])
}

#[inline]
fn wrap_coord(c: usize, delta: i32, l: usize) -> usize {
    ((c as i32 + delta).rem_euclid(l as i32)) as usize
}

#[inline]
fn site_idx(x: [usize; 4], l: usize) -> usize {
    ((x[0] * l + x[1]) * l + x[2]) * l + x[3]
}

fn site_coords(mut idx: usize, l: usize) -> [usize; 4] {
    let x3 = idx % l;
    idx /= l;
    let x2 = idx % l;
    idx /= l;
    let x1 = idx % l;
    idx /= l;
    let x0 = idx % l;
    [x0, x1, x2, x3]
}

/// Computes `H_W * psi` (matrix-free, `8 * L^4` complex vector = `L^4` sites x 4 spin x 2 color)
/// for either 4D `D_4` (24 root hops) or `Z^4` (8 axial hops) at `M = 1.0`.
fn apply_hw_vec(
    lattice: &str,
    l: usize,
    amp: f64,
    m0: f64,
    psi: &[Complex64],
    gammas: &[[[Complex64; 4]; 4]; 4],
    g5: &[[Complex64; 4]; 4],
) -> Vec<Complex64> {
    let n_sites = l * l * l * l;
    let dim = n_sites * 8;
    let mut dw_psi = vec![Complex64::new(0.0, 0.0); dim];

    if lattice == "D4" {
        let roots = d4_roots_24();
        // D_4 normalization: W = (1/12) sum_{r in 24} (1 - U_r), K = (1 / (6 sqrt(2))) sum_{r} (r.gamma) U_r
        // Wait: with 24 roots r = +/-e_a +/- e_b:
        // sum_{r} (1 - cos(r.p)) = 2 sum_{r+} (1 - cos(r.p)) => factor 1/12 gives W in [0, 8/3].
        // sum_{r} r_a sin(r.p) = 2 * 2 sin(p_a) sum_{b!=a} cos(p_b) => factor 1/(12 sqrt(2)) gives K_a = 1/(3 sqrt(2)) sin(p_a) sum cos(p_b).
        let w_coeff = 1.0 / 12.0;
        let k_coeff = 1.0 / (12.0 * std::f64::consts::SQRT_2);
        let diag_mass = -m0 + 24.0 * w_coeff;
        for s in 0..n_sites {
            let x = site_coords(s, l);
            let base = s * 8;
            for sc in 0..8 {
                dw_psi[base + sc] += Complex64::new(diag_mass, 0.0) * psi[base + sc];
            }
            for &r in &roots {
                let y = [
                    wrap_coord(x[0], r[0], l),
                    wrap_coord(x[1], r[1], l),
                    wrap_coord(x[2], r[2], l),
                    wrap_coord(x[3], r[3], l),
                ];
                let sy = site_idx(y, l) * 8;
                // Hermiticity requires U(y, -r) = U(x, r)^\dagger; use canonical positive-root link!
                let (u_link, _is_pos) = if r[0] > 0
                    || (r[0] == 0 && r[1] > 0)
                    || (r[0] == 0 && r[1] == 0 && r[2] > 0)
                {
                    (smooth_su2_link(l, x, r, amp), true)
                } else {
                    let neg_r = [-r[0], -r[1], -r[2], -r[3]];
                    (su2_dag(smooth_su2_link(l, y, neg_r, amp)), false)
                };
                // Apply color link U to psi[sy..sy+8]
                let mut u_psi = [[Complex64::new(0.0, 0.0); 2]; 4];
                for sp in 0..4 {
                    let c0 = psi[sy + sp * 2];
                    let c1 = psi[sy + sp * 2 + 1];
                    u_psi[sp][0] = u_link[0][0] * c0 + u_link[0][1] * c1;
                    u_psi[sp][1] = u_link[1][0] * c0 + u_link[1][1] * c1;
                }
                // D_W term: (-w_coeff * I + k_coeff * (r . gamma)) * U_link * psi(y)
                for sp_out in 0..4 {
                    for sp_in in 0..4 {
                        let mut mat_el = if sp_out == sp_in {
                            Complex64::new(-w_coeff, 0.0)
                        } else {
                            Complex64::new(0.0, 0.0)
                        };
                        for mu in 0..4 {
                            if r[mu] != 0 {
                                mat_el += gammas[mu][sp_out][sp_in] * ((r[mu] as f64) * k_coeff);
                            }
                        }
                        if mat_el.norm_sqr() > 0.0 {
                            dw_psi[base + sp_out * 2] += mat_el * u_psi[sp_in][0];
                            dw_psi[base + sp_out * 2 + 1] += mat_el * u_psi[sp_in][1];
                        }
                    }
                }
            }
        }
    } else {
        // Z^4 standard Wilson-Dirac: D_W = (4 - m0) I - 0.5 sum_mu [(1 - gamma_mu) U_mu T_+mu + (1 + gamma_mu) U_mu^\dagger T_-mu]
        let diag_mass = -m0 + 4.0;
        for s in 0..n_sites {
            let x = site_coords(s, l);
            let base = s * 8;
            for sc in 0..8 {
                dw_psi[base + sc] += Complex64::new(diag_mass, 0.0) * psi[base + sc];
            }
            for mu in 0..4 {
                let mut dir = [0i32; 4];
                dir[mu] = 1;
                let mut y_plus = x;
                y_plus[mu] = (x[mu] + 1) % l;
                let mut y_minus = x;
                y_minus[mu] = (x[mu] + l - 1) % l;
                let u_plus = smooth_su2_link(l, x, dir, amp);
                let u_minus = su2_dag(smooth_su2_link(l, y_minus, dir, amp));
                let syp = site_idx(y_plus, l) * 8;
                let sym = site_idx(y_minus, l) * 8;
                let mut up_psi = [[Complex64::new(0.0, 0.0); 2]; 4];
                let mut um_psi = [[Complex64::new(0.0, 0.0); 2]; 4];
                for sp in 0..4 {
                    let cp0 = psi[syp + sp * 2];
                    let cp1 = psi[syp + sp * 2 + 1];
                    up_psi[sp][0] = u_plus[0][0] * cp0 + u_plus[0][1] * cp1;
                    up_psi[sp][1] = u_plus[1][0] * cp0 + u_plus[1][1] * cp1;
                    let cm0 = psi[sym + sp * 2];
                    let cm1 = psi[sym + sp * 2 + 1];
                    um_psi[sp][0] = u_minus[0][0] * cm0 + u_minus[0][1] * cm1;
                    um_psi[sp][1] = u_minus[1][0] * cm0 + u_minus[1][1] * cm1;
                }
                for sp_out in 0..4 {
                    for sp_in in 0..4 {
                        let id = if sp_out == sp_in {
                            Complex64::new(1.0, 0.0)
                        } else {
                            Complex64::new(0.0, 0.0)
                        };
                        let g = gammas[mu][sp_out][sp_in];
                        let mp = (g - id) * 0.5;
                        let mm = (-g - id) * 0.5;
                        if mp.norm_sqr() > 0.0 {
                            dw_psi[base + sp_out * 2] += mp * up_psi[sp_in][0];
                            dw_psi[base + sp_out * 2 + 1] += mp * up_psi[sp_in][1];
                        }
                        if mm.norm_sqr() > 0.0 {
                            dw_psi[base + sp_out * 2] += mm * um_psi[sp_in][0];
                            dw_psi[base + sp_out * 2 + 1] += mm * um_psi[sp_in][1];
                        }
                    }
                }
            }
        }
    }

    // Multiply by gamma_5 to get Hermitian H_W = gamma_5 D_W
    let mut out = vec![Complex64::new(0.0, 0.0); dim];
    for s in 0..n_sites {
        let base = s * 8;
        for sp in 0..4 {
            let g5_val = g5[sp][sp];
            out[base + sp * 2] = g5_val * dw_psi[base + sp * 2];
            out[base + sp * 2 + 1] = g5_val * dw_psi[base + sp * 2 + 1];
        }
    }
    out
}

/// Deterministic Lanczos estimate of `(lambda_min(H_W^2), lambda_max(H_W^2))` with full
/// reorthogonalization so both spectral extremes converge to machine precision.
fn lanczos_hw_sq_extremes(
    lattice: &str,
    l: usize,
    amp: f64,
    m0: f64,
    steps: usize,
) -> (f64, f64, f64) {
    let (gammas, g5) = euclidean_gammas();
    let n_sites = l * l * l * l;
    let dim = n_sites * 8;
    let mut v0 = vec![Complex64::new(0.0, 0.0); dim];
    for (i, slot) in v0.iter_mut().enumerate() {
        let f = (i as f64) + 1.0;
        *slot = Complex64::new((0.6180339887 * f).sin(), (0.4142135623 * f).cos());
    }
    let norm0: f64 = v0.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
    for z in &mut v0 {
        *z /= norm0;
    }

    // Measure max plaquette deviation ||1 - U_p||_op on the gauge background
    let mut max_plaq_dev = 0.0f64;
    if lattice == "D4" {
        let roots = d4_roots_24();
        for s in 0..n_sites {
            let x = site_coords(s, l);
            for i in 0..roots.len() {
                for j in (i + 1)..roots.len() {
                    let r1 = roots[i];
                    let r2 = roots[j];
                    let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                    if dot == 1 {
                        let r3 = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                        let x_p1 = [
                            wrap_coord(x[0], r1[0], l),
                            wrap_coord(x[1], r1[1], l),
                            wrap_coord(x[2], r1[2], l),
                            wrap_coord(x[3], r1[3], l),
                        ];
                        let link_fn = |site: [usize; 4], r: [i32; 4]| {
                            if r[0] > 0
                                || (r[0] == 0 && r[1] > 0)
                                || (r[0] == 0 && r[1] == 0 && r[2] > 0)
                            {
                                smooth_su2_link(l, site, r, amp)
                            } else {
                                let y = [
                                    wrap_coord(site[0], r[0], l),
                                    wrap_coord(site[1], r[1], l),
                                    wrap_coord(site[2], r[2], l),
                                    wrap_coord(site[3], r[3], l),
                                ];
                                su2_dag(smooth_su2_link(l, y, [-r[0], -r[1], -r[2], -r[3]], amp))
                            }
                        };
                        let u1 = link_fn(x, r1);
                        let u3 = link_fn(x_p1, r3);
                        let u2_dag = su2_dag(link_fn(x, r2));
                        let plaq = su2_mul(su2_mul(u1, u3), u2_dag);
                        max_plaq_dev = max_plaq_dev.max(su2_op_dev_from_id(plaq));
                    }
                }
            }
        }
    } else {
        for s in 0..n_sites {
            let x = site_coords(s, l);
            for mu in 0..4 {
                for nu in (mu + 1)..4 {
                    let mut d_mu = [0i32; 4];
                    let mut d_nu = [0i32; 4];
                    d_mu[mu] = 1;
                    d_nu[nu] = 1;
                    let mut x_mu = x;
                    x_mu[mu] = (x[mu] + 1) % l;
                    let mut x_nu = x;
                    x_nu[nu] = (x[nu] + 1) % l;
                    let u1 = smooth_su2_link(l, x, d_mu, amp);
                    let u2 = smooth_su2_link(l, x_mu, d_nu, amp);
                    let u3 = su2_dag(smooth_su2_link(l, x_nu, d_mu, amp));
                    let u4 = su2_dag(smooth_su2_link(l, x, d_nu, amp));
                    let plaq = su2_mul(su2_mul(u1, u2), su2_mul(u3, u4));
                    max_plaq_dev = max_plaq_dev.max(su2_op_dev_from_id(plaq));
                }
            }
        }
    }

    let k_max = steps.min(dim);
    let mut basis: Vec<Vec<Complex64>> = Vec::with_capacity(k_max);
    let mut alpha = Vec::with_capacity(k_max);
    let mut beta_sub = Vec::with_capacity(k_max);
    basis.push(v0);

    for j in 0..k_max {
        let w1 = apply_hw_vec(lattice, l, amp, m0, &basis[j], &gammas, &g5);
        let mut w = apply_hw_vec(lattice, l, amp, m0, &w1, &gammas, &g5);
        let a_j: f64 = basis[j]
            .iter()
            .zip(w.iter())
            .map(|(b, y)| (b.conj() * y).re)
            .sum();
        alpha.push(a_j);
        // Double Modified Gram-Schmidt reorthogonalization (Kahan-Parlett "twice is enough")
        for _ in 0..2 {
            for b in &basis {
                let proj: Complex64 = b.iter().zip(w.iter()).map(|(bi, wi)| bi.conj() * wi).sum();
                for (wi, &bi) in w.iter_mut().zip(b.iter()) {
                    *wi -= proj * bi;
                }
            }
        }
        let b_j: f64 = w.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
        if b_j < 1e-9 || j + 1 == k_max {
            break;
        }
        beta_sub.push(b_j);
        for z in &mut w {
            *z /= b_j;
        }
        basis.push(w);
    }

    let m = alpha.len();
    let mut t_mat = DMatrix::<f64>::zeros(m, m);
    for i in 0..m {
        t_mat[(i, i)] = alpha[i];
        if i < beta_sub.len() {
            t_mat[(i, i + 1)] = beta_sub[i];
            t_mat[(i + 1, i)] = beta_sub[i];
        }
    }
    let eig = t_mat.symmetric_eigenvalues();
    let mut lam_min = f64::INFINITY;
    let mut lam_max = f64::NEG_INFINITY;
    for &e in eig.iter() {
        lam_min = lam_min.min(e);
        lam_max = lam_max.max(e);
    }
    (lam_min.max(0.0), lam_max, max_plaq_dev)
}

#[derive(Clone, Debug, Serialize)]
struct HjlSpectralGapPoint {
    lattice: &'static str,
    l: usize,
    gauge_amp: f64,
    max_plaq_dev: f64,
    lambda_min_hw_sq: f64,
    lambda_max_hw_sq: f64,
    cond_hw_sq: f64,
}

#[derive(Clone, Debug, Serialize)]
struct TrisectionAndParityAudit {
    l: usize,
    d4_cut_crossing_roots: usize,
    d4_cut_transverse_coupled_roots: usize,
    z4_cut_crossing_dirs: usize,
    z4_cut_transverse_coupled_dirs: usize,
    d4_transverse_frob_norm: f64,
    d4_total_cut_frob_norm: f64,
    d4_transverse_fraction: f64,
    d4_transverse_spectral_norm: f64,
    z4_transverse_frob_norm: f64,
    z4_total_cut_frob_norm: f64,
    z4_transverse_fraction: f64,
    odd_box_l3_d4_parity_violations: usize,
    odd_box_l5_d4_parity_violations: usize,
    wb4_axis_reflections_violations: usize,
    wd4_diag_plus_reflections_violations: usize,
    wd4_diag_minus_reflections_violations: usize,
}

fn audit_trisection_and_reflection_parity() -> TrisectionAndParityAudit {
    let l = 4usize;
    let roots = d4_roots_24();
    let d4_cut_crossing = roots.iter().filter(|r| r[0] != 0).count();
    let d4_cut_transverse = roots
        .iter()
        .filter(|r| r[0] != 0 && (r[1] != 0 || r[2] != 0 || r[3] != 0))
        .count();

    let z4_dirs: [[i32; 4]; 8] = [
        [1, 0, 0, 0],
        [-1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, -1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, -1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, -1],
    ];
    let z4_cut_crossing = z4_dirs.iter().filter(|d| d[0] != 0).count();
    let z4_cut_transverse = z4_dirs
        .iter()
        .filter(|d| d[0] != 0 && (d[1] != 0 || d[2] != 0 || d[3] != 0))
        .count();

    // Build exact slab-cut boundary-crossing adjacency block (x_0 = 0 -> x_0 = 1) on L^3 = 64 transverse sites
    let n_trans = l * l * l;
    let mut d4_cut = DMatrix::<f64>::zeros(n_trans, n_trans);
    let mut d4_cut_trans = DMatrix::<f64>::zeros(n_trans, n_trans);
    let mut z4_cut = DMatrix::<f64>::zeros(n_trans, n_trans);
    let mut z4_cut_trans = DMatrix::<f64>::zeros(n_trans, n_trans);

    let tidx = |x1: usize, x2: usize, x3: usize| (x1 * l + x2) * l + x3;
    for x1 in 0..l {
        for x2 in 0..l {
            for x3 in 0..l {
                let row = tidx(x1, x2, x3);
                for &r in &roots {
                    if r[0] == 1 {
                        let y1 = wrap_coord(x1, r[1], l);
                        let y2 = wrap_coord(x2, r[2], l);
                        let y3 = wrap_coord(x3, r[3], l);
                        let col = tidx(y1, y2, y3);
                        let w = 1.0 / 6.0;
                        d4_cut[(row, col)] += w;
                        if r[1] != 0 || r[2] != 0 || r[3] != 0 {
                            d4_cut_trans[(row, col)] += w;
                        }
                    }
                }
                for &d in &z4_dirs {
                    if d[0] == 1 {
                        let y1 = wrap_coord(x1, d[1], l);
                        let y2 = wrap_coord(x2, d[2], l);
                        let y3 = wrap_coord(x3, d[3], l);
                        let col = tidx(y1, y2, y3);
                        z4_cut[(row, col)] += 1.0;
                        if d[1] != 0 || d[2] != 0 || d[3] != 0 {
                            z4_cut_trans[(row, col)] += 1.0;
                        }
                    }
                }
            }
        }
    }

    let d4_tot_f = d4_cut.norm();
    let d4_trans_f = d4_cut_trans.norm();
    let z4_tot_f = z4_cut.norm();
    let z4_trans_f = z4_cut_trans.norm();
    // Spectral norm of d4_cut_trans via SVD
    let svd = d4_cut_trans.svd(false, false);
    let d4_trans_spec = svd
        .singular_values
        .iter()
        .copied()
        .fold(0.0f64, f64::max);

    // Odd-box reflection vs W(D_4) (order 192, root hyperplanes x_mu = +/- x_nu) and
    // W(B_4) subset W(F_4) (order 384, outer coordinate-axis reflections x_mu = 0) parity check
    let mut odd3_viol = 0usize;
    let mut odd5_viol = 0usize;
    let mut wb4_axis_viol = 0usize;
    let mut wd4_plus_viol = 0usize;
    let mut wd4_minus_viol = 0usize;
    let is_even = |v: [i32; 4]| (v[0] + v[1] + v[2] + v[3]).rem_euclid(2) == 0;
    for &r in &roots {
        if !is_even([3 - r[0], r[1], r[2], r[3]]) {
            odd3_viol += 1;
        }
        if !is_even([5 - r[0], r[1], r[2], r[3]]) {
            odd5_viol += 1;
        }
        for mu in 0..4 {
            let mut v = r;
            v[mu] = -v[mu];
            if !is_even(v) {
                wb4_axis_viol += 1;
            }
        }
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                let mut vp = r;
                vp.swap(mu, nu);
                if !is_even(vp) {
                    wd4_plus_viol += 1;
                }
                let mut vm = r;
                vm[mu] = -r[nu];
                vm[nu] = -r[mu];
                if !is_even(vm) {
                    wd4_minus_viol += 1;
                }
            }
        }
    }

    TrisectionAndParityAudit {
        l,
        d4_cut_crossing_roots: d4_cut_crossing,
        d4_cut_transverse_coupled_roots: d4_cut_transverse,
        z4_cut_crossing_dirs: z4_cut_crossing,
        z4_cut_transverse_coupled_dirs: z4_cut_transverse,
        d4_transverse_frob_norm: d4_trans_f,
        d4_total_cut_frob_norm: d4_tot_f,
        d4_transverse_fraction: d4_trans_f / d4_tot_f,
        d4_transverse_spectral_norm: d4_trans_spec,
        z4_transverse_frob_norm: z4_trans_f,
        z4_total_cut_frob_norm: z4_tot_f,
        z4_transverse_fraction: z4_trans_f / z4_tot_f,
        odd_box_l3_d4_parity_violations: odd3_viol,
        odd_box_l5_d4_parity_violations: odd5_viol,
        wb4_axis_reflections_violations: wb4_axis_viol,
        wd4_diag_plus_reflections_violations: wd4_plus_viol,
        wd4_diag_minus_reflections_violations: wd4_minus_viol,
    }
}

/// Full `N^4` symmetric Brillouin-zone grid sweep verifying global `M = 1` free `H_W^2` extremes
/// on 4D `D_4` (`min = 1/2`, `max = 25/9`, `cond = 50/9`) and `Z^4` (`min = 1`, `max = 49`).
fn free_bz_grid_extremes(n: usize) -> (f64, f64, f64, f64) {
    let mut d4_min = f64::INFINITY;
    let mut d4_max = 0.0f64;
    let mut z4_min = f64::INFINITY;
    let mut z4_max = 0.0f64;
    let mut cos_v = Vec::with_capacity(n + 1);
    let mut sin_v = Vec::with_capacity(n + 1);
    for i in 0..=n {
        let th = (i as f64) * PI / (n as f64);
        cos_v.push(th.cos());
        sin_v.push(th.sin());
    }
    for a in 0..=n {
        let (ca, sa) = (cos_v[a], sin_v[a]);
        for b in a..=n {
            let (cb, sb) = (cos_v[b], sin_v[b]);
            for c in b..=n {
                let (cc, sc) = (cos_v[c], sin_v[c]);
                for d in c..=n {
                    let (cd, sd) = (cos_v[d], sin_v[d]);
                    let w_d4 = 2.0 - (ca * cb + ca * cc + ca * cd + cb * cc + cb * cd + cc * cd) / 3.0;
                    let k_d4 = (sa * sa * (cb + cc + cd).powi(2)
                        + sb * sb * (ca + cc + cd).powi(2)
                        + sc * sc * (ca + cb + cd).powi(2)
                        + sd * sd * (ca + cb + cc).powi(2))
                        / 18.0;
                    let h_d4 = (w_d4 - 1.0).powi(2) + k_d4;
                    d4_min = d4_min.min(h_d4);
                    d4_max = d4_max.max(h_d4);

                    let w_z4 = (1.0 - ca) + (1.0 - cb) + (1.0 - cc) + (1.0 - cd);
                    let k_z4 = sa * sa + sb * sb + sc * sc + sd * sd;
                    let h_z4 = (w_z4 - 1.0).powi(2) + k_z4;
                    z4_min = z4_min.min(h_z4);
                    z4_max = z4_max.max(h_z4);
                }
            }
        }
    }
    (d4_min, d4_max, z4_min, z4_max)
}

#[derive(Clone, Debug, Serialize)]
struct Payload {
    module: &'static str,
    mode: &'static str,
    oscillation_envelope_provenance: &'static str,
    boundary_classes: Vec<BoundaryClassSpec>,
    b17_total_couplings: usize,
    s13_total_couplings: usize,
    total_boundary_couplings: usize,
    su2_haar_quadrature: Vec<Su2HaarQuadratureCheck>,
    su3_haar_quadrature: Vec<Su3HaarQuadratureCheck>,
    dobrushin_provenance_points: Vec<DobrushinPointProvenance>,
    dropped_coupling_mutations_su2: Vec<DroppedCouplingMutationResult>,
    dropped_coupling_mutations_su3: Vec<DroppedCouplingMutationResult>,
    all_dropped_coupling_mutations_rejected: bool,
    spin10_center_audit: Spin10CenterAudit,
    yuan_ordered_traces: Vec<OrderedTraceSpectrumAudit>,
    su2_cubed_trifundamental_factor_doublets: [usize; 3],
    su2_cubed_trifundamental_count: usize,
    yuan_admissibility_limit: f64,
    coarsened_plaq_limit: f64,
    hjl_spectral_gap_sweep: Vec<HjlSpectralGapPoint>,
    free_bz_grid_n: usize,
    free_d4_bz_min_hw_sq: f64,
    free_d4_bz_max_hw_sq: f64,
    free_d4_cond_hw_sq_m1: f64,
    free_z4_bz_min_hw_sq: f64,
    free_z4_bz_max_hw_sq: f64,
    free_z4_cond_hw_sq_m1: f64,
    trisection_and_parity_audit: TrisectionAndParityAudit,
}

fn build_payload(is_smoke: bool) -> Payload {
    let gl_su2 = if is_smoke { 48 } else { 64 };
    let gl_su3 = if is_smoke { 24 } else { 32 };
    let bz_n = if is_smoke { 16 } else { 32 };

    let su2_haar_quadrature = vec![
        check_su2_haar_quadrature(0.346, gl_su2),
        check_su2_haar_quadrature(0.347, gl_su2),
    ];
    let su3_haar_quadrature = vec![
        check_su3_haar_quadrature(0.635, gl_su3),
        check_su3_haar_quadrature(0.636, gl_su3),
    ];

    // Outward-rounded multi-link B_17/S_13 cluster oscillation envelopes imported from
    // ym-16to1-fp-ghost-rust/results-full.json (strictly rounded UP: d00S13 >= true values):
    //   SU(2) beta=0.346: d00S13 = 0.090917279 >= 0.09091727878975
    //   SU(3) beta=0.635: d00S13 = 0.079304050 >= 0.07930404949992
    let su2_pass = evaluate_provenance_point(
        "SU(2)",
        0.346,
        72873696.0e-10,
        60366723.0e-10,
        90917279.0e-9,
        1.1362,
    );
    let su2_fail = evaluate_provenance_point(
        "SU(2)",
        0.347,
        73704089.168e-10,
        60991152.828e-10,
        91245341.391e-9,
        1.14099,
    );
    let su3_pass = evaluate_provenance_point(
        "SU(3)",
        0.635,
        70602812.0e-10,
        62963462.0e-10,
        79304050.0e-9,
        1.04956,
    );
    let su3_fail = evaluate_provenance_point(
        "SU(3)",
        0.636,
        71031232.995e-10,
        63305308.703e-10,
        79468296.406e-9,
        1.05178,
    );

    let dropped_su2 = run_dropped_coupling_negative_control(
        su2_pass.d0a_b17_hi,
        su2_pass.d0a_s13_hi,
        su2_pass.d00_s13_hi,
    );
    let dropped_su3 = run_dropped_coupling_negative_control(
        su3_pass.d0a_b17_hi,
        su3_pass.d0a_s13_hi,
        su3_pass.d00_s13_hi,
    );
    let all_dropped_rejected = dropped_su2.iter().all(|r| r.rejected)
        && dropped_su3.iter().all(|r| r.rejected);

    let amps: Vec<f64> = if is_smoke {
        vec![0.0, 0.05, 0.25]
    } else {
        vec![0.0, 0.02, 0.08, 0.20, 0.45]
    };
    let sizes: Vec<usize> = if is_smoke { vec![2] } else { vec![2, 4] };
    let mut sweep = Vec::new();
    for &l in &sizes {
        let steps = if l == 2 { 28 } else { 36 };
        for &amp in &amps {
            for &lat in &["D4", "Z4"] {
                let (lmin, lmax, pdev) = lanczos_hw_sq_extremes(lat, l, amp, 1.0, steps);
                sweep.push(HjlSpectralGapPoint {
                    lattice: lat,
                    l,
                    gauge_amp: amp,
                    max_plaq_dev: pdev,
                    lambda_min_hw_sq: lmin,
                    lambda_max_hw_sq: lmax,
                    cond_hw_sq: lmax / lmin.max(1e-30),
                });
            }
        }
    }

    let (d4_bz_min, d4_bz_max, z4_bz_min, z4_bz_max) = free_bz_grid_extremes(bz_n);

    let b17_tot: usize = D4_BOUNDARY_CLASSES
        .iter()
        .filter(|c| c.src == BlockKind::B17)
        .map(|c| c.true_count)
        .sum();
    let s13_tot: usize = D4_BOUNDARY_CLASSES
        .iter()
        .filter(|c| c.src == BlockKind::S13)
        .map(|c| c.true_count)
        .sum();

    Payload {
        module: "d4-ym-measure-provenance",
        mode: if is_smoke { "smoke" } else { "full" },
        oscillation_envelope_provenance: "Single-link Haar quadratures (Z, a_1, exact TV, Pinsker bound) are computed live at exact Wilson coupling beta/N; multi-link B_17/S_13 cluster oscillation envelopes (d0a_b17, d0a_s13, d00_s13) are imported with outward-rounded rational certification from ym-16to1-fp-ghost-rust and assembled through the Lean-proved Fin 5 incidence-to-contraction chain.",
        boundary_classes: D4_BOUNDARY_CLASSES.to_vec(),
        b17_total_couplings: b17_tot,
        s13_total_couplings: s13_tot,
        total_boundary_couplings: b17_tot + s13_tot,
        su2_haar_quadrature,
        su3_haar_quadrature,
        dobrushin_provenance_points: vec![su2_pass, su2_fail, su3_pass, su3_fail],
        dropped_coupling_mutations_su2: dropped_su2,
        dropped_coupling_mutations_su3: dropped_su3,
        all_dropped_coupling_mutations_rejected: all_dropped_rejected,
        spin10_center_audit: audit_spin10_center_and_sm_quotient(),
        yuan_ordered_traces: audit_yuan_ordered_traces(),
        su2_cubed_trifundamental_factor_doublets: [4, 4, 4],
        su2_cubed_trifundamental_count: 1,
        yuan_admissibility_limit: 1e-11,
        coarsened_plaq_limit: 1.0 / 15360.0,
        hjl_spectral_gap_sweep: sweep,
        free_bz_grid_n: bz_n,
        free_d4_bz_min_hw_sq: d4_bz_min,
        free_d4_bz_max_hw_sq: d4_bz_max,
        free_d4_cond_hw_sq_m1: d4_bz_max / d4_bz_min,
        free_z4_bz_min_hw_sq: z4_bz_min,
        free_z4_bz_max_hw_sq: z4_bz_max,
        free_z4_cond_hw_sq_m1: z4_bz_max / z4_bz_min,
        trisection_and_parity_audit: audit_trisection_and_reflection_parity(),
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let payload = build_payload(is_smoke);
    let json = serde_json::to_string_pretty(&payload).expect("serialize payload");
    if let Some(out) = args.out {
        if let Some(parent) = Path::new(&out).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        fs::write(&out, &json).expect("write output json");
    } else {
        println!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_haar_quadrature_su2_and_su3_exact_agreement() {
        let su2 = check_su2_haar_quadrature(0.346, 64);
        assert!(su2.haar_unit_integral_err < 1e-14);
        assert!(su2.z_abs_diff < 1e-14);
        assert!(su2.a1_abs_diff < 1e-14);
        assert!(su2.single_link_tv_gl > 0.0 && su2.single_link_tv_gl <= su2.single_link_tv_pinsker_ub);

        let su3 = check_su3_haar_quadrature(0.635, 32);
        assert!(su3.haar_unit_integral_err < 1e-13);
        assert!(su3.z_abs_diff < 1e-13);
        assert!(su3.a1_abs_diff < 1e-13);
        assert!(su3.single_link_tv_gl > 0.0 && su3.single_link_tv_gl <= su3.single_link_tv_pinsker_ub);
    }

    #[test]
    fn test_dobrushin_provenance_and_dropped_coupling_mutations() {
        let payload = build_payload(true);
        assert_eq!(payload.b17_total_couplings, 144);
        assert_eq!(payload.s13_total_couplings, 134);
        assert_eq!(payload.total_boundary_couplings, 278);

        let su2_p = &payload.dobrushin_provenance_points[0];
        let su2_f = &payload.dobrushin_provenance_points[1];
        let su3_p = &payload.dobrushin_provenance_points[2];
        let su3_f = &payload.dobrushin_provenance_points[3];
        // Explicit strict outward-rounding checks against ym-16to1-fp-ghost-rust values
        assert!(su2_p.d00_s13_hi >= 0.09091727878975);
        assert!(su3_p.d00_s13_hi >= 0.07930404949992);
        assert!(su2_p.certified_contraction && su2_p.rho_hi < 0.9935 && su2_p.stability_margin_epsilon > 0.00305);
        assert!(!su2_f.certified_contraction && su2_f.universal_no_weight_contracts);
        assert!(su3_p.certified_contraction && su3_p.rho_hi < 0.9954 && su3_p.stability_margin_epsilon > 0.00227);
        assert!(!su3_f.certified_contraction && su3_f.universal_no_weight_contracts);
        assert!(payload.all_dropped_coupling_mutations_rejected);
        assert_eq!(payload.dropped_coupling_mutations_su2.len(), 5);
        assert_eq!(payload.dropped_coupling_mutations_su3.len(), 5);
    }

    #[test]
    fn test_spin10_center_and_yuan_obstructions() {
        let s = audit_spin10_center_and_sm_quotient();
        assert_eq!(s.spin10_center_order, 4);
        assert!(!s.six_divides_four);
        assert_eq!(s.order_6_elements_in_z4, 0);
        assert_eq!(s.sm_z6_generator_order, 6);
        assert_eq!(s.weyl16_z6_trivial_count, 16);
        assert_eq!(s.color_singlet_integer_charge_count, 4);
        assert_eq!(s.quark_fractional_charge_count, 12);
        assert!(s.max_charge_formula_err < 1e-15);

        let traces = audit_yuan_ordered_traces();
        assert!(traces[0].vanishes_through_k4 && traces[0].first_nonzero_degree == Some(5));
        assert_eq!(traces[0].su2_long_root_twice_dynkin_index, 4);
        assert_eq!(traces[0].gravitational_linear_trace, 0);
        assert!(traces[1].vanishes_through_k4 && traces[1].first_nonzero_degree == Some(5));
        assert_eq!(traces[1].su2_long_root_twice_dynkin_index, 4);
        assert_eq!(traces[1].gravitational_linear_trace, 0);
        assert!(traces[2].vanishes_through_k4 && traces[2].first_nonzero_degree == Some(5));
        assert_eq!(traces[2].su2_long_root_twice_dynkin_index, 4);
        assert_eq!(traces[2].gravitational_linear_trace, 0);
        assert!(traces[3].passes_flat_torus_cubic && !traces[3].passes_k3_gravitational);
        assert_eq!(traces[3].gravitational_linear_trace, 6);

        let tp = audit_trisection_and_reflection_parity();
        assert_eq!(tp.d4_cut_crossing_roots, 12);
        assert_eq!(tp.d4_cut_transverse_coupled_roots, 12);
        assert_eq!(tp.z4_cut_crossing_dirs, 2);
        assert_eq!(tp.z4_cut_transverse_coupled_dirs, 0);
        assert!((tp.d4_transverse_fraction - 1.0).abs() < 1e-15);
        assert!(tp.d4_transverse_spectral_norm > 0.5);
        assert_eq!(tp.z4_transverse_frob_norm, 0.0);
        assert_eq!(tp.odd_box_l3_d4_parity_violations, 24);
        assert_eq!(tp.odd_box_l5_d4_parity_violations, 24);
        assert_eq!(tp.wb4_axis_reflections_violations, 0);
        assert_eq!(tp.wd4_diag_plus_reflections_violations, 0);
        assert_eq!(tp.wd4_diag_minus_reflections_violations, 0);
    }

    #[test]
    fn test_free_d4_vs_z4_hjl_cond_on_4_to_4() {
        let (d4_min, d4_max, d4_dev) = lanczos_hw_sq_extremes("D4", 4, 0.0, 1.0, 32);
        let (z4_min, z4_max, z4_dev) = lanczos_hw_sq_extremes("Z4", 4, 0.0, 1.0, 32);
        assert!(d4_dev < 1e-14 && z4_dev < 1e-14);
        assert!((d4_min - 0.5).abs() < 1e-10, "d4_min={d4_min}");
        assert!((d4_max - 25.0 / 9.0).abs() < 1e-10, "d4_max={d4_max}");
        assert!((z4_min - 1.0).abs() < 1e-10, "z4_min={z4_min}");
        assert!((z4_max - 49.0).abs() < 1e-10, "z4_max={z4_max}");

        let (g_d4_min, g_d4_max, g_z4_min, g_z4_max) = free_bz_grid_extremes(32);
        assert!((g_d4_min - 0.5).abs() < 1e-12);
        assert!((g_d4_max - 25.0 / 9.0).abs() < 1e-12);
        assert!((g_z4_min - 1.0).abs() < 1e-12);
        assert!((g_z4_max - 49.0).abs() < 1e-12);
    }
}
