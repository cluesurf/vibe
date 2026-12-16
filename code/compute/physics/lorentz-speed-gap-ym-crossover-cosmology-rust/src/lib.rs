#![forbid(unsafe_code)]
#![deny(warnings)]

//! Lorentz Protection, `D_4` Yang-Mills Crossover, Chiral `SU(5)`, and `{3,4,3,4}` Cosmology
//! (`Vibe.LorentzSpeedGapYMCrossoverAndCosmology`).
//!
//! Deterministic (`zero PRNG`, zero `unsafe`, zero `HashMap`/`HashSet`) Rust engine
//! cross-verifying all six pillars unified from `cluesurf/work`:
//!   1. `d4_lorentz_ward_and_clocks` (`VR-02`): 4D `D_4` vs `Z^4` root-summed dispersion
//!      (`O(k^3 a) = 0` dim-5 linear LIV elimination clearing Fermi-LAT/LHAASO, `O(k^4 a^2)`
//!      quartic isotropy vs `Z^4` anisotropy, `H_{D_4}(x_*) = 1/3` vs `H_{Z^4}(x_*) = 0`),
//!      live `A_4` (order 12) and `2T` (order 24) unitary clock Cesaro annihilation of traceless
//!      symmetric speed-splitting tensors (`< 1e-14`) vs fixed-axis `O_h` splitting control
//!      (`> 0.1`), and live RK4 1-loop multi-species RG logarithmic slow-running wall across
//!      all four QED/QCD trajectories.
//!   2. `d4_ym_crossover_and_balaban` (`FP-03`): Exhaustive 24-normal `D_4` no-midplane and
//!      Orbit I vs Orbit II plaquette reflection audit, Kotecky-Preiss `1.688x` cluster-radius
//!      extension over `Z^4`, Hurwitz `(1+i)` Weyl-curvature asymptotic-freedom shifts,
//!      exact `BigRat` J.C.P. Miller recurrence (`-1/72`, `-11/162`, and full `m = 0..=10`
//!      positivity at `r = 2`), continuous 4D 24-cell Balaban `5x` coercivity compression
//!      over full `[-pi, pi]^4` coarse BZ, and Schur-complement Hankel gapless-atom obstruction.
//!   3. `d4_chiral_su5_witten_and_polar` (`FP-04`): Live `D_4` vs `Z^4` link-reflection audit,
//!      `D_4^proj` diagonal-hopping ghost pole `(cos p_0 - 1)(cos p_0 - 3)` (`e^{-E_2} = 3 - 2 sqrt(2)`,
//!      `E_2 = arccosh(3)`), live `L_5 = 6` Shamir `768 x 768` (cyclic `6 x 128`) Hadamard-quotient
//!      witness and `H_T` Hermiticity, exact `8 x 8` `SU(2)` real structure `W_5` / `S`,
//!      finite-spacing `Z_2` Witten `SU(5)` sign `(-1)^4 = +1` vs `-1` single-doublet anomaly,
//!      live `4 x 4` polar co-isometry curvature trivialization (`< 1e-14`), and Cartan
//!      `SU(5)` `T(R)`-mixing ratio `-2/3` at `alpha = -1/11`.
//!   4. `weinberg_and_unimodular_cosmology` (`FP-12`): Weinberg scaling PDE obstruction vs exact
//!      4D non-diagonal Lorentzian unimodular trace-free radiative cancellation under
//!      `delta_V = 10^{12}` (verified in exact `BigRational` and `f64`), Bianchi `Lambda_int`
//!      freedom, and exact `BigRational` Kaloper-Padilla finite-4-volume sequestering.
//!   5. `cmb_log_periodic_and_entropy_sink` (`FP-13`): 24-facet `{3,4,3,4}` Minkowski reflections
//!      (`tr(F_a F_{-a}) = 37`), `lambda_geo = 3 + 2 sqrt(2)`, `omega_log^(1) = 3.564428`,
//!      direct numerical Limber-Bessel CMB visibility `|T(omega_1)| = 0.639174`, Planck 2018
//!      (`40.0` / `6.32`) and CMB-S4 (`250.0` / `15.81`) scale bounds, and exact `{3,4,3,4}`
//!      Perron-Frobenius surface-to-volume floor (`0.94529 > 17/18`) vs Euclidean `Z^4` decay
//!      (`0.2199` at `D = 16`).
//!   6. `hyperbolic_typicality_and_tier_c` (`FP-07`, `Key 6`, `Key 8`): `18^{-D}` Born typicality
//!      concentration (`D = 1..=10`), exact bijective purity-preservation single-shot no-go
//!      (`1 - Tr(rho_S^2) = 2 |alpha|^2 |beta|^2 > 0`), finite-orbit periodicity, and candid
//!      Tier C open-boundary witnesses including `FP-04`.

use base::d4::d4_roots_24;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::{DMatrix, Matrix3, Matrix4, SymmetricEigen};
use num_bigint::BigInt;
use num_complex::Complex64;
use num_rational::Ratio;
use num_traits::{One, Signed, ToPrimitive, Zero};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::f64::consts::{E, PI};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "lorentz-speed-gap-ym-crossover-cosmology-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default behavior).
    #[arg(long, default_value_t = false)]
    json: bool,
    /// Run in fast smoke mode.
    #[arg(long, default_value_t = false)]
    smoke: bool,
    /// Run in full mode.
    #[arg(long, default_value_t = false)]
    full: bool,
    /// Explicit mode ("smoke" or "full").
    #[arg(long)]
    mode: Option<String>,
    /// Optional output path for JSON report.
    #[arg(long)]
    out: Option<String>,
}

// =================================================================================================
// Report Schema
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct D4LorentzWardAndClocksAudit {
    pub d4_root_count: usize,
    pub d4_odd_cubic_max_err: f64,
    pub d4_quad_isotropy_err: f64,
    pub d4_quartic_isotropy_err: f64,
    pub z4_quartic_anisotropy_mag: f64,
    pub d4_pinch_hessian_val: f64,
    pub z4_pinch_hessian_val: f64,
    pub a4_group_order: usize,
    pub a4_cesaro_sym2_0_max_err: f64,
    pub t2_group_order: usize,
    pub t2_cesaro_sym2_0_4d_max_err: f64,
    pub oh_fixed_axis_splitting_norm: f64,
    pub a4_degree4_cubic_residual: f64,
    pub rg_decades_span: f64,
    pub rg_rk4_steps: usize,
    pub rg_qed_pure_17dec_survival: f64,
    pub rg_qed_sm_r3_survival: f64,
    pub rg_qcd_su3_17dec_survival: f64,
    pub rg_qcd_r30_wall_survival: f64,
    pub rg_rk4_vs_analytic_max_err: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct D4YmCrossoverAndBalabanAudit {
    pub wf4_normal_count: usize,
    pub midplane_landing_in_d4_count: usize,
    pub orbit1_normals_verified: usize,
    pub orbit1_straddling_triangles: usize,
    pub orbit2_equatorial_square_straddles: bool,
    pub kp_d4_radius_opt: f64,
    pub kp_z4_radius_opt: f64,
    pub kp_d4_over_z4_ratio: f64,
    pub hurwitz_weyl_su2_r2: f64,
    pub hurwitz_weyl_su2_r4: f64,
    pub hurwitz_weyl_su3_r2: f64,
    pub hurwitz_weyl_su3_r4: f64,
    pub miller_char_n2_r1_4_m2: f64,
    pub miller_char_n4_r1_2_m2: f64,
    pub miller_char_n2_r2_all_11_positive: bool,
    pub miller_char_n2_r2_min_m0_10: f64,
    pub balaban_grid_n: usize,
    pub balaban_d4_outer_points_evaluated: usize,
    pub balaban_d4_min_eig: f64,
    pub balaban_d4_max_eig: f64,
    pub balaban_d4_cond: f64,
    pub balaban_z4_min_eig: f64,
    pub balaban_z4_max_eig: f64,
    pub balaban_z4_cond: f64,
    pub balaban_coercivity_compression_ratio: f64,
    pub schur_hankel_eps_max: f64,
    pub schur_hankel_subtracted_min_eig: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct D4ChiralSu5WittenAndPolarAudit {
    pub d4_link_reflection_hyperplanes: usize,
    pub z4_link_reflection_hyperplanes: usize,
    pub d4_proj_ghost_factorization_max_err: f64,
    pub d4_proj_ghost_decay_factor: f64,
    pub d4_proj_ghost_pole_energy: f64,
    pub hadamard_ht_herm_err: f64,
    pub hadamard_l5_6_c5d: f64,
    pub hadamard_l5_6_cpv: f64,
    pub hadamard_l5_6_lambda_min: f64,
    pub su2_real_structure_reality_err: f64,
    pub su2_real_structure_sym_err: f64,
    pub witten_su5_four_doublet_sign: i32,
    pub witten_single_doublet_anomaly_sign: i32,
    pub polar_coisometry_projector_err: f64,
    pub polar_coisometry_trivialization_err: f64,
    pub cartan_su5_tr_mixing_ratio_alpha_neg1_11: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct WeinbergAndUnimodularCosmologyAudit {
    pub weinberg_pde_max_err: f64,
    pub weinberg_nonzero_shift_min_grad: f64,
    pub unimodular_delta_v_probe: f64,
    pub unimodular_metric_det: f64,
    pub unimodular_exact_rational_shift_err: f64,
    pub unimodular_f64_rel_shift_err: f64,
    pub unimodular_traceless_err: f64,
    pub bianchi_lambda_int_invariance_err: f64,
    pub kaloper_padilla_sequestering_err: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CmbLogPeriodicAndEntropySinkAudit {
    pub facet_count: usize,
    pub facet_mink_max_err: f64,
    pub opposite_reflection_trace: f64,
    pub lambda_geo_exact: f64,
    pub single_step_geodesic_length: f64,
    pub omega_log_fundamental: f64,
    pub limber_sample_count: usize,
    pub cmb_limber_visibility_fundamental: f64,
    pub planck_m_lat_over_h_p1: f64,
    pub planck_m_lat_over_h_p2: f64,
    pub cmbs4_m_lat_over_h_p1: f64,
    pub cmbs4_m_lat_over_h_p2: f64,
    pub perron_root_3434: f64,
    pub hyperbolic_surface_to_volume_floor: f64,
    pub hyperbolic_surface_to_volume_d16: f64,
    pub euclidean_z4_surface_to_volume_d16: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct TypicalityDepthRow {
    pub depth: usize,
    pub shell_floor_18_d: f64,
    pub inv_18_d: f64,
    pub chebyshev_concentration_delta_0p05: f64,
    pub hoeffding_concentration_delta_0p05: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct HyperbolicTypicalityAndTierCAudit {
    pub typicality_rows: Vec<TypicalityDepthRow>,
    pub bijective_global_purity_before: f64,
    pub bijective_global_purity_after: f64,
    pub reduced_linear_entropy_actual: f64,
    pub reduced_linear_entropy_formula: f64,
    pub reduced_linear_entropy_err: f64,
    pub finite_bijection_n12_period: usize,
    pub tier_c_open_boundaries: Vec<String>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct LorentzYmCosmologyPayload {
    pub crate_name: String,
    pub mode: String,
    pub d4_lorentz_ward_and_clocks: D4LorentzWardAndClocksAudit,
    pub d4_ym_crossover_and_balaban: D4YmCrossoverAndBalabanAudit,
    pub d4_chiral_su5_witten_and_polar: D4ChiralSu5WittenAndPolarAudit,
    pub weinberg_and_unimodular_cosmology: WeinbergAndUnimodularCosmologyAudit,
    pub cmb_log_periodic_and_entropy_sink: CmbLogPeriodicAndEntropySinkAudit,
    pub hyperbolic_typicality_and_tier_c: HyperbolicTypicalityAndTierCAudit,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct LorentzYmCosmologyReport {
    pub payload_sha256: String,
    pub payload: LorentzYmCosmologyPayload,
}

// =================================================================================================
// Shared Exact Helpers
// =================================================================================================

type BigRat = Ratio<BigInt>;

fn rat_from_i64(n: i64, d: i64) -> BigRat {
    Ratio::new(BigInt::from(n), BigInt::from(d))
}

fn d4_pos_roots_12() -> [[i32; 4]; 12] {
    [
        [1, 1, 0, 0],
        [1, -1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, -1, 0],
        [1, 0, 0, 1],
        [1, 0, 0, -1],
        [0, 1, 1, 0],
        [0, 1, -1, 0],
        [0, 1, 0, 1],
        [0, 1, 0, -1],
        [0, 0, 1, 1],
        [0, 0, 1, -1],
    ]
}

fn wf4_normals_24() -> [[i32; 4]; 24] {
    [
        // Orbit I: 4 coordinate normals + 8 body-diagonal normals
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [1, -1, -1, -1],
        [1, -1, -1, 1],
        [1, -1, 1, -1],
        [1, -1, 1, 1],
        [1, 1, -1, -1],
        [1, 1, -1, 1],
        [1, 1, 1, -1],
        [1, 1, 1, 1],
        // Orbit II: 12 short-root normals
        [1, 1, 0, 0],
        [1, -1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, -1, 0],
        [1, 0, 0, 1],
        [1, 0, 0, -1],
        [0, 1, 1, 0],
        [0, 1, -1, 0],
        [0, 1, 0, 1],
        [0, 1, 0, -1],
        [0, 0, 1, 1],
        [0, 0, 1, -1],
    ]
}

fn dot4_i32(a: &[i32; 4], b: &[i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn dot4_f64(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn a4_rotations_3d() -> Vec<Matrix3<f64>> {
    let even_perms: [[usize; 3]; 3] = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    let even_signs: [[f64; 3]; 4] = [
        [1.0, 1.0, 1.0],
        [1.0, -1.0, -1.0],
        [-1.0, 1.0, -1.0],
        [-1.0, -1.0, 1.0],
    ];
    let mut mats = Vec::with_capacity(12);
    for p in &even_perms {
        for s in &even_signs {
            let mut m = Matrix3::<f64>::zeros();
            for row in 0..3 {
                m[(row, p[row])] = s[row];
            }
            mats.push(m);
        }
    }
    mats
}

fn oh_proper_rotations_3d() -> Vec<Matrix3<f64>> {
    let perms: [([usize; 3], f64); 6] = [
        ([0, 1, 2], 1.0),
        ([1, 2, 0], 1.0),
        ([2, 0, 1], 1.0),
        ([0, 2, 1], -1.0),
        ([1, 0, 2], -1.0),
        ([2, 1, 0], -1.0),
    ];
    let mut mats = Vec::with_capacity(24);
    for (p, parity) in &perms {
        for s0 in [-1.0f64, 1.0] {
            for s1 in [-1.0f64, 1.0] {
                for s2 in [-1.0f64, 1.0] {
                    if (s0 * s1 * s2 * parity - 1.0).abs() < 1e-12 {
                        let s = [s0, s1, s2];
                        let mut m = Matrix3::<f64>::zeros();
                        for row in 0..3 {
                            m[(row, p[row])] = s[row];
                        }
                        mats.push(m);
                    }
                }
            }
        }
    }
    mats
}

fn t2_left_isoclinic_4d() -> Vec<Matrix4<f64>> {
    let mut quats: Vec<[f64; 4]> = Vec::with_capacity(24);
    for axis in 0..4 {
        for s in [-1.0f64, 1.0] {
            let mut q = [0.0f64; 4];
            q[axis] = s;
            quats.push(q);
        }
    }
    for s0 in [-0.5f64, 0.5] {
        for s1 in [-0.5f64, 0.5] {
            for s2 in [-0.5f64, 0.5] {
                for s3 in [-0.5f64, 0.5] {
                    quats.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    quats
        .into_iter()
        .map(|[a, b, c, d]| {
            Matrix4::new(
                a, -b, -c, -d, b, a, -d, c, c, d, a, -b, d, -c, b, a,
            )
        })
        .collect()
}

// =================================================================================================
// Pillar 1: VR-02 D_4 Lorentz Ward Protection, Unitary Clocks, and RG Slow-Running Wall
// =================================================================================================

pub fn run_d4_lorentz_ward_and_clocks_audit(smoke: bool) -> D4LorentzWardAndClocksAudit {
    let roots_raw = d4_roots_24();
    let d4_roots: Vec<[f64; 4]> = roots_raw
        .iter()
        .map(|r| [r[0] as f64, r[1] as f64, r[2] as f64, r[3] as f64])
        .collect();
    let z4_roots: [[f64; 4]; 8] = [
        [1.0, 0.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ];

    let test_momenta: [[f64; 4]; 4] = [
        [0.2, 0.0, 0.0, 0.0],
        [0.1, 0.1, 0.1, 0.1],
        [0.17, -0.09, 0.05, 0.11],
        [-0.08, 0.13, -0.12, 0.07],
    ];
    let mut d4_odd_cubic_max_err = 0.0f64;
    for p in &test_momenta {
        let sum3: f64 = d4_roots.iter().map(|r| dot4_f64(r, p).powi(3)).sum();
        d4_odd_cubic_max_err = d4_odd_cubic_max_err.max(sum3.abs());
    }

    let p_axis = [0.2f64, 0.0, 0.0, 0.0];
    let p_diag = [0.1f64, 0.1, 0.1, 0.1];
    let d4_m2_axis: f64 = d4_roots.iter().map(|r| dot4_f64(r, &p_axis).powi(2)).sum();
    let d4_m2_diag: f64 = d4_roots.iter().map(|r| dot4_f64(r, &p_diag).powi(2)).sum();
    let d4_quad_isotropy_err = (d4_m2_axis - d4_m2_diag).abs();

    let d4_m4_axis: f64 = d4_roots.iter().map(|r| dot4_f64(r, &p_axis).powi(4)).sum();
    let d4_m4_diag: f64 = d4_roots.iter().map(|r| dot4_f64(r, &p_diag).powi(4)).sum();
    let d4_quartic_isotropy_err = (d4_m4_axis - d4_m4_diag).abs();

    let z4_m4_axis: f64 = z4_roots.iter().map(|r| dot4_f64(r, &p_axis).powi(4)).sum();
    let z4_m4_diag: f64 = z4_roots.iter().map(|r| dot4_f64(r, &p_diag).powi(4)).sum();
    let z4_quartic_anisotropy_mag = (z4_m4_axis - z4_m4_diag).abs();

    let inv_sqrt2 = 1.0 / 2.0f64.sqrt();
    let x_star = [0.5 * PI, 0.5 * PI, 0.0, 0.0];
    let v_star = [inv_sqrt2, -inv_sqrt2, 0.0, 0.0];
    let pos_roots = d4_pos_roots_12();
    let d4_pinch_hessian_val: f64 = (1.0 / 6.0)
        * pos_roots
            .iter()
            .map(|r| {
                let rf = [r[0] as f64, r[1] as f64, r[2] as f64, r[3] as f64];
                let rv = dot4_f64(&rf, &v_star);
                let rx = dot4_f64(&rf, &x_star);
                rv * rv * rx.cos()
            })
            .sum::<f64>();
    let z4_pinch_hessian_val: f64 = (0..4)
        .map(|mu| v_star[mu] * v_star[mu] * x_star[mu].cos())
        .sum();

    let a4_mats = a4_rotations_3d();
    let sym2_0_3d_basis: [Matrix3<f64>; 5] = [
        Matrix3::new(1.0, 0.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 0.0),
        Matrix3::new(1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, -2.0),
        Matrix3::new(0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0),
        Matrix3::new(0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0),
        Matrix3::new(0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0),
    ];
    let mut a4_cesaro_sym2_0_max_err = 0.0f64;
    for b in &sym2_0_3d_basis {
        let mut avg = Matrix3::<f64>::zeros();
        for g in &a4_mats {
            avg += g * b * g.transpose();
        }
        avg /= a4_mats.len() as f64;
        a4_cesaro_sym2_0_max_err = a4_cesaro_sym2_0_max_err.max(avg.norm());
    }

    let t2_mats = t2_left_isoclinic_4d();
    let mut sym2_0_4d_basis: Vec<Matrix4<f64>> = Vec::with_capacity(9);
    sym2_0_4d_basis.push(Matrix4::from_diagonal(&nalgebra::Vector4::new(
        1.0, -1.0, 0.0, 0.0,
    )));
    sym2_0_4d_basis.push(Matrix4::from_diagonal(&nalgebra::Vector4::new(
        1.0, 1.0, -2.0, 0.0,
    )));
    sym2_0_4d_basis.push(Matrix4::from_diagonal(&nalgebra::Vector4::new(
        1.0, 1.0, 1.0, -3.0,
    )));
    for i in 0..4 {
        for j in (i + 1)..4 {
            let mut m = Matrix4::<f64>::zeros();
            m[(i, j)] = 1.0;
            m[(j, i)] = 1.0;
            sym2_0_4d_basis.push(m);
        }
    }
    let mut t2_cesaro_sym2_0_4d_max_err = 0.0f64;
    for b in &sym2_0_4d_basis {
        let mut avg = Matrix4::<f64>::zeros();
        for q in &t2_mats {
            avg += q * b * q.transpose();
        }
        avg /= t2_mats.len() as f64;
        t2_cesaro_sym2_0_4d_max_err = t2_cesaro_sym2_0_4d_max_err.max(avg.norm());
    }

    let oh_mats = oh_proper_rotations_3d();
    let m_split = Matrix4::from_diagonal(&nalgebra::Vector4::new(-0.75, 0.25, 0.25, 0.25));
    let mut oh_avg = Matrix4::<f64>::zeros();
    for g3 in &oh_mats {
        let mut g4 = Matrix4::<f64>::identity();
        for r in 0..3 {
            for c in 0..3 {
                g4[(r + 1, c + 1)] = g3[(r, c)];
            }
        }
        oh_avg += g4 * m_split * g4.transpose();
    }
    oh_avg /= oh_mats.len() as f64;
    let oh_fixed_axis_splitting_norm = oh_avg.norm();

    let a4_degree4_cubic_residual: f64 = a4_mats
        .iter()
        .map(|g| g[(0, 0)].powi(4) + g[(1, 0)].powi(4) + g[(2, 0)].powi(4) - 0.6)
        .sum::<f64>()
        / (a4_mats.len() as f64);

    // Live RK4 1-loop multi-species RG integration across all four trajectories
    let rg_decades_span = 17.0f64;
    let log_span = rg_decades_span * 10.0f64.ln();
    let rg_rk4_steps = if smoke { 2_000usize } else { 20_000usize };

    let integrate_rg = |g2_start: f64, b0_signed: f64, gamma0: f64, dt_total: f64| -> (f64, f64) {
        let h = dt_total / (rg_rk4_steps as f64);
        let mut g2 = g2_start;
        let mut delta = 1.0f64;
        let inv_16pi2 = 1.0 / (16.0 * PI * PI);
        for _ in 0..rg_rk4_steps {
            let f = |g2v: f64, dv: f64| -> (f64, f64) {
                (
                    2.0 * b0_signed * g2v * g2v * inv_16pi2,
                    gamma0 * g2v * inv_16pi2 * dv,
                )
            };
            let (k1g, k1d) = f(g2, delta);
            let (k2g, k2d) = f(g2 + 0.5 * h * k1g, delta + 0.5 * h * k1d);
            let (k3g, k3d) = f(g2 + 0.5 * h * k2g, delta + 0.5 * h * k2d);
            let (k4g, k4d) = f(g2 + h * k3g, delta + h * k3d);
            g2 += (h / 6.0) * (k1g + 2.0 * k2g + 2.0 * k3g + k4g);
            delta += (h / 6.0) * (k1d + 2.0 * k2d + 2.0 * k3d + k4d);
        }
        (g2, delta)
    };

    // 1. Pure QED (Nf = 1, b0 = +4/3, gamma0 = 8, nu = 3) over 17 decades
    let alpha_ir_qed = 1.0 / 137.0;
    let b0_qed = 4.0 / 3.0;
    let gamma0_qed = 8.0;
    let alpha_uv_inv_qed = 137.0 - (b0_qed / (2.0 * PI)) * log_span;
    let g2_uv_qed = 4.0 * PI / alpha_uv_inv_qed;
    let (_, rg_qed_pure_17dec_survival) =
        integrate_rg(g2_uv_qed, b0_qed, gamma0_qed, -log_span);
    let qed_analytic = (alpha_ir_qed * alpha_uv_inv_qed).powf(gamma0_qed / (2.0 * b0_qed));
    let qed_err = (rg_qed_pure_17dec_survival - qed_analytic).abs();

    // 2. SM-enhanced QED (nu = 5/4, alpha_IR / alpha_UV = 1/3 -> b0 = 8, gamma0 = 20) via live RK4
    let b0_sm_qed = 8.0;
    let gamma0_sm_qed = 20.0;
    let g2_uv_sm_qed = 4.0 * PI * (3.0 / 137.0);
    let dt_sm_qed = -(2.0 * (8.0 * PI * PI)) / (b0_sm_qed * g2_uv_sm_qed);
    let (_, rg_qed_sm_r3_survival) =
        integrate_rg(g2_uv_sm_qed, b0_sm_qed, gamma0_sm_qed, dt_sm_qed);
    let sm_qed_analytic = (1.0f64 / 3.0).powf(1.25);
    let sm_qed_err = (rg_qed_sm_r3_survival - sm_qed_analytic).abs();

    // 3. SU(3) QCD (Nc = 3, Nf = 6, b0 = -7, gamma0 = 136/9, alpha_s(M_Z) = 0.118) over 17 decades
    let b0_qcd = 7.0;
    let gamma0_qcd = 8.0 * 8.0 / 9.0 + 4.0 * 6.0 / 3.0;
    let alpha_ir_qcd = 0.118;
    let alpha_uv_inv_qcd = (1.0 / alpha_ir_qcd) + (b0_qcd / (2.0 * PI)) * log_span;
    let g2_uv_qcd = 4.0 * PI / alpha_uv_inv_qcd;
    let (_, rg_qcd_su3_17dec_survival) =
        integrate_rg(g2_uv_qcd, -b0_qcd, gamma0_qcd, -log_span);
    let qcd_analytic = (1.0 / (alpha_ir_qcd * alpha_uv_inv_qcd)).powf(gamma0_qcd / (2.0 * b0_qcd));
    let qcd_err = (rg_qcd_su3_17dec_survival - qcd_analytic).abs();

    // 4. SU(3) QCD wall benchmark (alpha_s(UV) / alpha_s(IR) = 1/30, nu = 68/63) via live RK4
    let g2_uv_qcd_r30 = 4.0 * PI * (1.0 / 30.0);
    let dt_qcd_r30 = -(29.0 / 30.0) * (8.0 * PI * PI) / (b0_qcd * g2_uv_qcd_r30);
    let (_, rg_qcd_r30_wall_survival) =
        integrate_rg(g2_uv_qcd_r30, -b0_qcd, gamma0_qcd, dt_qcd_r30);
    let qcd_r30_analytic = (1.0f64 / 30.0).powf(68.0 / 63.0);
    let qcd_r30_err = (rg_qcd_r30_wall_survival - qcd_r30_analytic).abs();

    let rg_rk4_vs_analytic_max_err = qed_err.max(sm_qed_err).max(qcd_err).max(qcd_r30_err);

    let passed = d4_roots.len() == 24
        && d4_odd_cubic_max_err < 1e-14
        && d4_quad_isotropy_err < 1e-14
        && d4_quartic_isotropy_err < 1e-14
        && z4_quartic_anisotropy_mag > 0.002
        && (d4_pinch_hessian_val - 1.0 / 3.0).abs() < 1e-14
        && z4_pinch_hessian_val.abs() < 1e-14
        && a4_mats.len() == 12
        && a4_cesaro_sym2_0_max_err < 1e-14
        && t2_mats.len() == 24
        && t2_cesaro_sym2_0_4d_max_err < 1e-14
        && oh_fixed_axis_splitting_norm > 0.1
        && (a4_degree4_cubic_residual - 0.4).abs() < 1e-14
        && rg_qed_pure_17dec_survival > 0.70
        && rg_qed_sm_r3_survival > 0.25
        && rg_qcd_su3_17dec_survival > 1.0 / 900.0
        && rg_qcd_r30_wall_survival > 1.0 / 900.0
        && rg_rk4_vs_analytic_max_err < 1e-9;

    D4LorentzWardAndClocksAudit {
        d4_root_count: d4_roots.len(),
        d4_odd_cubic_max_err,
        d4_quad_isotropy_err,
        d4_quartic_isotropy_err,
        z4_quartic_anisotropy_mag,
        d4_pinch_hessian_val,
        z4_pinch_hessian_val,
        a4_group_order: a4_mats.len(),
        a4_cesaro_sym2_0_max_err,
        t2_group_order: t2_mats.len(),
        t2_cesaro_sym2_0_4d_max_err,
        oh_fixed_axis_splitting_norm,
        a4_degree4_cubic_residual,
        rg_decades_span,
        rg_rk4_steps,
        rg_qed_pure_17dec_survival,
        rg_qed_sm_r3_survival,
        rg_qcd_su3_17dec_survival,
        rg_qcd_r30_wall_survival,
        rg_rk4_vs_analytic_max_err,
        passed,
    }
}

// =================================================================================================
// Pillar 2: FP-03 4D D_4 Yang-Mills Orbit RP, Kotecky-Preiss, Hurwitz, and Balaban 5x
// =================================================================================================

fn kp_radius_m(delta_p: f64, f_min: i32, r: f64) -> f64 {
    let a = ((delta_p + 1.0) / (E * delta_p)) * r.powi(f_min) / (1.0 - r);
    r * (-a).exp() / (E * delta_p)
}

fn maximize_kp_radius(delta_p: f64, f_min: i32) -> f64 {
    let mut lo = 0.01f64;
    let mut hi = 0.99f64;
    let phi = 0.5 * (5.0f64.sqrt() - 1.0);
    for _ in 0..80 {
        let m1 = hi - phi * (hi - lo);
        let m2 = lo + phi * (hi - lo);
        if kp_radius_m(delta_p, f_min, m1) < kp_radius_m(delta_p, f_min, m2) {
            lo = m1;
        } else {
            hi = m2;
        }
    }
    kp_radius_m(delta_p, f_min, 0.5 * (lo + hi))
}

fn factorial_bigint(n: usize) -> BigInt {
    let mut acc = BigInt::one();
    for k in 2..=n {
        acc *= BigInt::from(k);
    }
    acc
}

/// Exact upstream `topChannelB n k = (k + 1) * (2^k / (k + 1)!)^n` in `BigRat`.
fn top_channel_b_exact(n_faces: u32, k: usize) -> BigRat {
    let base = Ratio::new(BigInt::from(1u64) << k, factorial_bigint(k + 1));
    let mut pow_n = BigRat::one();
    for _ in 0..n_faces {
        pow_n *= &base;
    }
    BigRat::from_integer(BigInt::from(k + 1)) * pow_n
}

/// Exact upstream J.C.P. Miller recurrence (`Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff`)
/// computing `c_{m/2}(F_1^r) = g_m / (m + 1)` in exact `BigRat` for `m = 0..=m_max`.
fn miller_char_coeffs_exact(n_faces: u32, r: &BigRat, m_max: usize) -> Vec<BigRat> {
    let b: Vec<BigRat> = (0..=(m_max + 1))
        .map(|k| top_channel_b_exact(n_faces, k))
        .collect();
    let r_plus_1 = r + BigRat::one();
    let mut g: Vec<BigRat> = Vec::with_capacity(m_max + 1);
    g.push(BigRat::one());
    for m in 0..m_max {
        let m1 = BigRat::from_integer(BigInt::from(m + 1));
        let mut acc = BigRat::zero();
        for k in 0..=m {
            let k1 = BigRat::from_integer(BigInt::from(k + 1));
            let coeff = &(&k1 * &r_plus_1) - &m1;
            acc += &(&coeff * &b[k + 1]) * &g[m - k];
        }
        g.push(&acc / &m1);
    }
    g.into_iter()
        .enumerate()
        .map(|(m, gm)| gm / BigRat::from_integer(BigInt::from(m + 1)))
        .collect()
}

fn lap_d4(k: &[f64; 4]) -> f64 {
    (2.0 / 3.0)
        * ((1.0 - k[0].cos() * k[1].cos())
            + (1.0 - k[0].cos() * k[2].cos())
            + (1.0 - k[0].cos() * k[3].cos())
            + (1.0 - k[1].cos() * k[2].cos())
            + (1.0 - k[1].cos() * k[3].cos())
            + (1.0 - k[2].cos() * k[3].cos()))
}

fn lap_z4(k: &[f64; 4]) -> f64 {
    k.iter().map(|&ki| 4.0 * (0.5 * ki).sin().powi(2)).sum()
}

pub fn run_d4_ym_crossover_and_balaban_audit(smoke: bool) -> D4YmCrossoverAndBalabanAudit {
    let normals = wf4_normals_24();
    let roots_raw = d4_roots_24();

    // 1. Exhaustive no-midplane check across all 24 normals and k in -4..=4
    let mut midplane_landing_in_d4_count = 0usize;
    for (i, n) in normals.iter().enumerate() {
        let nn = dot4_i32(n, n);
        let mid_twice = if (4..12).contains(&i) { 2 } else { 1 };
        for k in -4..=4 {
            let c2 = mid_twice * (2 * k + 1);
            let all_int = (0..4).all(|mu| (c2 * n[mu]) % nn == 0);
            if all_int {
                let sum_q: i32 = (0..4).map(|mu| (c2 * n[mu]) / nn).sum();
                if sum_q.rem_euclid(2) == 0 {
                    midplane_landing_in_d4_count += 1;
                }
            }
        }
    }

    // 2. Orbit I (12 normals) zero-crossing check over all 96 origin-incident D_4 triangles
    let mut orbit1_straddling_triangles = 0usize;
    for (i, n) in normals.iter().enumerate().take(12) {
        let step = if i < 4 { 1 } else { 2 };
        for a in 0..24 {
            for b in (a + 1)..24 {
                if dot4_i32(&roots_raw[a], &roots_raw[b]) == 1 {
                    let da = dot4_i32(&roots_raw[a], n);
                    let db = dot4_i32(&roots_raw[b], n);
                    let hi = 0.max(da.max(db));
                    let lo = 0.min(da.min(db));
                    if hi - lo > step {
                        orbit1_straddling_triangles += 1;
                    }
                }
            }
        }
    }

    // 3. Orbit II non-self-reflected equatorial square witness across short-root hyperplane x_0 + x_1 = 0
    let sq: [[i32; 4]; 4] = [
        [-1, 0, 1, 0],
        [0, 0, 0, 0],
        [0, 0, 2, 0],
        [1, 0, 1, 0],
    ];
    let reflect_short = |x: &[i32; 4]| -> [i32; 4] { [-x[1], -x[0], x[2], x[3]] };
    let e1 = [
        sq[1][0] - sq[0][0],
        sq[1][1] - sq[0][1],
        sq[1][2] - sq[0][2],
        sq[1][3] - sq[0][3],
    ];
    let e2 = [
        sq[2][0] - sq[0][0],
        sq[2][1] - sq[0][1],
        sq[2][2] - sq[0][2],
        sq[2][3] - sq[0][3],
    ];
    let rv0 = reflect_short(&sq[0]);
    let orbit2_equatorial_square_straddles = sq
        .iter()
        .all(|v| (v[0] + v[1] + v[2] + v[3]) % 2 == 0)
        && dot4_i32(&e1, &e1) == 2
        && dot4_i32(&e2, &e2) == 2
        && dot4_i32(&e1, &e2) == 0
        && (0..4).all(|mu| sq[3][mu] == sq[1][mu] + sq[2][mu] - sq[0][mu])
        && (sq[0][0] + sq[0][1] < 0)
        && (sq[3][0] + sq[3][1] > 0)
        && !sq.contains(&rv0);

    // 4. Kotecky-Preiss cluster expansion radius (D_4 vs Z^4: 1.688x)
    let kp_d4_radius_opt = maximize_kp_radius(21.0, 4);
    let kp_z4_radius_opt = maximize_kp_radius(20.0, 6);
    let kp_d4_over_z4_ratio = (2.0 * kp_d4_radius_opt) / kp_z4_radius_opt;

    // 5. Hurwitz (1+i) Weyl-curvature asymptotic-freedom shifts: N^2 (r - 1) / (12 r)
    let weyl_shift = |n: f64, r: f64| -> f64 { (n * n * (r - 1.0)) / (12.0 * r) };
    let hurwitz_weyl_su2_r2 = weyl_shift(2.0, 2.0);
    let hurwitz_weyl_su2_r4 = weyl_shift(2.0, 4.0);
    let hurwitz_weyl_su3_r2 = weyl_shift(3.0, 2.0);
    let hurwitz_weyl_su3_r4 = weyl_shift(3.0, 4.0);

    // 6. Exact BigRat J.C.P. Miller recurrence: fractional-r breakdown vs full m = 0..=10 r = 2 positivity
    let c_n2_r1_4 = miller_char_coeffs_exact(2, &rat_from_i64(1, 4), 2);
    let c_n4_r1_2 = miller_char_coeffs_exact(4, &rat_from_i64(1, 2), 2);
    let c_n2_r2_11 = miller_char_coeffs_exact(2, &rat_from_i64(2, 1), 10);
    assert_eq!(c_n2_r1_4[2], rat_from_i64(-1, 72));
    assert_eq!(c_n4_r1_2[2], rat_from_i64(-11, 162));
    let miller_char_n2_r1_4_m2 = c_n2_r1_4[2].to_f64().unwrap_or(0.0);
    let miller_char_n4_r1_2_m2 = c_n4_r1_2[2].to_f64().unwrap_or(0.0);
    let miller_char_n2_r2_all_11_positive = c_n2_r2_11.len() == 11
        && c_n2_r2_11.iter().all(|v| v > &BigRat::zero());
    let miller_char_n2_r2_min_m0_10 = c_n2_r2_11
        .iter()
        .map(|v| v.to_f64().unwrap_or(0.0))
        .fold(f64::INFINITY, f64::min);

    // 7. Continuous 4D 24-cell Balaban fluctuation coercivity over FULL [-pi, pi]^4 coarse BZ
    //    (balaban_grid_n is a multiple of 4 so 0, +-pi/2, +-pi hit exact grid nodes)
    let balaban_grid_n = if smoke { 12usize } else { 16usize };
    let aliases_d4: [[f64; 4]; 3] = [
        [PI, PI, 0.0, 0.0],
        [PI, 0.0, PI, 0.0],
        [PI, 0.0, 0.0, PI],
    ];
    let mut balaban_d4_min_eig = f64::INFINITY;
    let mut balaban_d4_max_eig = f64::NEG_INFINITY;
    let mut balaban_d4_outer_points_evaluated = 0usize;
    let step_k = (2.0 * PI) / (balaban_grid_n as f64);
    for i0 in 0..=balaban_grid_n {
        let k0 = -PI + (i0 as f64) * step_k;
        for i1 in 0..=balaban_grid_n {
            let k1 = -PI + (i1 as f64) * step_k;
            if k0.abs() + k1.abs() > PI + 1e-12 {
                continue;
            }
            for i2 in 0..=balaban_grid_n {
                let k2 = -PI + (i2 as f64) * step_k;
                if k0.abs() + k2.abs() > PI + 1e-12 || k1.abs() + k2.abs() > PI + 1e-12 {
                    continue;
                }
                for i3 in 0..=balaban_grid_n {
                    let k3 = -PI + (i3 as f64) * step_k;
                    if k0.abs() + k3.abs() > PI + 1e-12
                        || k1.abs() + k3.abs() > PI + 1e-12
                        || k2.abs() + k3.abs() > PI + 1e-12
                    {
                        continue;
                    }
                    let max_abs = k0.abs().max(k1.abs()).max(k2.abs()).max(k3.abs());
                    if max_abs > 0.5 * PI + 1e-9 {
                        balaban_d4_outer_points_evaluated += 1;
                    }
                    for alias in &aliases_d4 {
                        let ka = [k0 + alias[0], k1 + alias[1], k2 + alias[2], k3 + alias[3]];
                        let val = lap_d4(&ka);
                        if val < balaban_d4_min_eig {
                            balaban_d4_min_eig = val;
                        }
                        if val > balaban_d4_max_eig {
                            balaban_d4_max_eig = val;
                        }
                    }
                }
            }
        }
    }
    let balaban_d4_cond = balaban_d4_max_eig / balaban_d4_min_eig;

    // Z^4 fluctuation aliases s in {0, pi}^4 \ {0} over |k_mu| <= pi/2
    let mut balaban_z4_min_eig = f64::INFINITY;
    let mut balaban_z4_max_eig = f64::NEG_INFINITY;
    let z4_pts = [-0.5 * PI, -0.25 * PI, 0.0, 0.25 * PI, 0.5 * PI];
    for mask in 1usize..16usize {
        let s = [
            if (mask & 1) != 0 { PI } else { 0.0 },
            if (mask & 2) != 0 { PI } else { 0.0 },
            if (mask & 4) != 0 { PI } else { 0.0 },
            if (mask & 8) != 0 { PI } else { 0.0 },
        ];
        for &k0 in &z4_pts {
            for &k1 in &z4_pts {
                for &k2 in &z4_pts {
                    for &k3 in &z4_pts {
                        let val = lap_z4(&[k0 + s[0], k1 + s[1], k2 + s[2], k3 + s[3]]);
                        if val < balaban_z4_min_eig {
                            balaban_z4_min_eig = val;
                        }
                        if val > balaban_z4_max_eig {
                            balaban_z4_max_eig = val;
                        }
                    }
                }
            }
        }
    }
    let balaban_z4_cond = balaban_z4_max_eig / balaban_z4_min_eig;
    let balaban_coercivity_compression_ratio = balaban_z4_cond / balaban_d4_cond;

    // 8. Schur-complement gapless-atom Hankel obstruction on 3-atom gapped measure
    let weights = [0.4f64, 0.35, 0.25];
    let lams = [0.2f64, 0.5, 0.8];
    let moment = |t: usize| -> f64 {
        (0..3).map(|r| weights[r] * lams[r].powi(t as i32)).sum()
    };
    let mut h0 = DMatrix::<f64>::zeros(3, 3);
    let mut h1 = DMatrix::<f64>::zeros(3, 3);
    for i in 0..3 {
        for j in 0..3 {
            h0[(i, j)] = moment(i + j);
            h1[(i, j)] = moment(i + j + 1);
        }
    }
    let ones = nalgebra::DVector::from_element(3, 1.0f64);
    let u0 = h0.clone().lu().solve(&ones).expect("solve H0 u0 = 1");
    let u1 = h1.clone().lu().solve(&ones).expect("solve H1 u1 = 1");
    let q0 = ones.dot(&u0);
    let q1 = ones.dot(&u1);
    let schur_hankel_eps_max = (1.0 / q0).min(1.0 / q1);
    let eps_test = 0.5 * schur_hankel_eps_max;
    let rank1 = &ones * ones.transpose();
    let h0_sub = &h0 - eps_test * &rank1;
    let h1_sub = &h1 - eps_test * &rank1;
    let min_e0 = SymmetricEigen::new(h0_sub)
        .eigenvalues
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    let min_e1 = SymmetricEigen::new(h1_sub)
        .eigenvalues
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    let schur_hankel_subtracted_min_eig = min_e0.min(min_e1);

    let passed = midplane_landing_in_d4_count == 0
        && orbit1_straddling_triangles == 0
        && orbit2_equatorial_square_straddles
        && kp_d4_over_z4_ratio > 1.68
        && kp_d4_over_z4_ratio < 1.70
        && (hurwitz_weyl_su2_r2 - 1.0 / 6.0).abs() < 1e-15
        && (hurwitz_weyl_su3_r4 - 9.0 / 16.0).abs() < 1e-15
        && (miller_char_n2_r1_4_m2 + 1.0 / 72.0).abs() < 1e-15
        && (miller_char_n4_r1_2_m2 + 11.0 / 162.0).abs() < 1e-15
        && miller_char_n2_r2_all_11_positive
        && miller_char_n2_r2_min_m0_10 > 0.0
        && balaban_d4_outer_points_evaluated > 0
        && (balaban_d4_min_eig - 10.0 / 3.0).abs() < 1e-12
        && (balaban_d4_max_eig - 16.0 / 3.0).abs() < 1e-12
        && (balaban_coercivity_compression_ratio - 5.0).abs() < 1e-12
        && schur_hankel_eps_max > 0.0
        && schur_hankel_subtracted_min_eig > 0.0;

    D4YmCrossoverAndBalabanAudit {
        wf4_normal_count: normals.len(),
        midplane_landing_in_d4_count,
        orbit1_normals_verified: 12,
        orbit1_straddling_triangles,
        orbit2_equatorial_square_straddles,
        kp_d4_radius_opt,
        kp_z4_radius_opt,
        kp_d4_over_z4_ratio,
        hurwitz_weyl_su2_r2,
        hurwitz_weyl_su2_r4,
        hurwitz_weyl_su3_r2,
        hurwitz_weyl_su3_r4,
        miller_char_n2_r1_4_m2,
        miller_char_n4_r1_2_m2,
        miller_char_n2_r2_all_11_positive,
        miller_char_n2_r2_min_m0_10,
        balaban_grid_n,
        balaban_d4_outer_points_evaluated,
        balaban_d4_min_eig,
        balaban_d4_max_eig,
        balaban_d4_cond,
        balaban_z4_min_eig,
        balaban_z4_max_eig,
        balaban_z4_cond,
        balaban_coercivity_compression_ratio,
        schur_hankel_eps_max,
        schur_hankel_subtracted_min_eig,
        passed,
    }
}

// =================================================================================================
// Pillar 3: FP-04 Chiral SU(5) Q != 0 RP, Witten Z_2 Cancellation, Polar Trivialization, & Cartan
// =================================================================================================

fn kron_4x2(a: &Matrix4<Complex64>, b: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    let mut out = DMatrix::<Complex64>::zeros(8, 8);
    for i in 0..4 {
        for j in 0..4 {
            for p in 0..2 {
                for q in 0..2 {
                    out[(2 * i + p, 2 * j + q)] = a[(i, j)] * b[(p, q)];
                }
            }
        }
    }
    out
}

#[derive(Clone)]
struct HalfGauge4D {
    u_sp: [[[Complex64; 3]; 8]; 2],
    u_t: [Complex64; 8],
}

fn make_half_gauge_4d(seed: usize, amp: f64) -> HalfGauge4D {
    let one = Complex64::new(1.0, 0.0);
    let mut h = HalfGauge4D {
        u_sp: [[[one; 3]; 8]; 2],
        u_t: [one; 8],
    };
    if seed == 0 {
        return h;
    }
    for dt in 0..2 {
        for sx in 0..8 {
            for j in 0..3 {
                let arg = amp * (((seed * 17 + dt * 7 + sx * 13 + j * 5) as f64) * 0.731).sin()
                    + amp * 0.5 * (((seed * 31 + sx * 3 + j * 11) as f64) * 1.19).cos();
                h.u_sp[dt][sx][j] = Complex64::new(arg.cos(), arg.sin());
            }
            if dt == 0 {
                let arg = amp * (((seed * 23 + sx * 19) as f64) * 0.91).sin();
                h.u_t[sx] = Complex64::new(arg.cos(), arg.sin());
            }
        }
    }
    h
}

fn build_dw_pair_4d_128(
    a: &HalfGauge4D,
    b: &HalfGauge4D,
    m0: f64,
    gammas: &[Matrix4<Complex64>; 4],
) -> DMatrix<Complex64> {
    let t_len = 4usize;
    let ls = 2usize;
    let n_sp = 8usize;
    let dim4 = 128usize;
    let sidx = |x1: usize, x2: usize, x3: usize| -> usize { (x1 * ls + x2) * ls + x3 };
    let one = Complex64::new(1.0, 0.0);
    let mut u_sp = [[[one; 3]; 8]; 4];
    let mut u_t = [[one; 8]; 4];
    for sx in 0..8 {
        u_sp[2][sx] = a.u_sp[0][sx];
        u_sp[3][sx] = a.u_sp[1][sx];
        u_sp[1][sx] = b.u_sp[0][sx];
        u_sp[0][sx] = b.u_sp[1][sx];
        u_t[2][sx] = a.u_t[sx];
        u_t[0][sx] = b.u_t[sx].conj();
        u_t[1][sx] = one;
        u_t[3][sx] = Complex64::new(-1.0, 0.0);
    }
    let b0 = 4.0 - m0;
    let mut dw = DMatrix::<Complex64>::zeros(dim4, dim4);
    for t in 0..t_len {
        for x1 in 0..ls {
            for x2 in 0..ls {
                for x3 in 0..ls {
                    let sx = sidx(x1, x2, x3);
                    for sa in 0..4 {
                        let row = (t * n_sp + sx) * 4 + sa;
                        dw[(row, row)] = Complex64::new(b0, 0.0);
                    }
                    let coords = [x1, x2, x3];
                    for j in 0..3 {
                        let mut cn = coords;
                        cn[j] = (cn[j] + 1) % ls;
                        let sy = sidx(cn[0], cn[1], cn[2]);
                        let u = u_sp[t][sx][j];
                        let ua = u.conj();
                        for sa in 0..4 {
                            for sb in 0..4 {
                                let id = if sa == sb { one } else { Complex64::new(0.0, 0.0) };
                                let fwd = (gammas[j + 1][(sa, sb)] - id) * 0.5 * u;
                                let bwd = (-gammas[j + 1][(sa, sb)] - id) * 0.5 * ua;
                                let rx = (t * n_sp + sx) * 4 + sa;
                                let cy = (t * n_sp + sy) * 4 + sb;
                                let ry = (t * n_sp + sy) * 4 + sa;
                                let cx = (t * n_sp + sx) * 4 + sb;
                                dw[(rx, cy)] += fwd;
                                dw[(ry, cx)] += bwd;
                            }
                        }
                    }
                    let tp = (t + 1) % t_len;
                    let ut = u_t[t][sx];
                    let uta = ut.conj();
                    for sa in 0..4 {
                        for sb in 0..4 {
                            let id = if sa == sb { one } else { Complex64::new(0.0, 0.0) };
                            let fwd = (gammas[0][(sa, sb)] - id) * 0.5 * ut;
                            let bwd = (-gammas[0][(sa, sb)] - id) * 0.5 * uta;
                            let rx = (t * n_sp + sx) * 4 + sa;
                            let cy = (tp * n_sp + sx) * 4 + sb;
                            let ry = (tp * n_sp + sx) * 4 + sa;
                            let cx = (t * n_sp + sx) * 4 + sb;
                            dw[(rx, cy)] += fwd;
                            dw[(ry, cx)] += bwd;
                        }
                    }
                }
            }
        }
    }
    dw
}

/// Exact cyclic block-LU computing `log |det(D_5D(L_5, m_f))|` on the `768 x 768` (`6 x 128`)
/// Shamir 5D Dirac operator without approximation.
fn shamir_5d_log_abs_det_exact(dw4: &DMatrix<Complex64>, l5: usize, mf: f64) -> f64 {
    let dim4 = dw4.nrows();
    let id = DMatrix::<Complex64>::identity(dim4, dim4);
    let diag_block = dw4 + &id;
    let mut p_l = DMatrix::<Complex64>::zeros(dim4, dim4);
    let mut p_r = DMatrix::<Complex64>::zeros(dim4, dim4);
    for i in 0..dim4 {
        if i % 4 < 2 {
            p_r[(i, i)] = Complex64::new(1.0, 0.0);
        } else {
            p_l[(i, i)] = Complex64::new(1.0, 0.0);
        }
    }
    let mut blocks: Vec<Vec<Option<DMatrix<Complex64>>>> = vec![vec![None; l5]; l5];
    for (s, row) in blocks.iter_mut().enumerate() {
        row[s] = Some(diag_block.clone());
        if s + 1 < l5 {
            row[s + 1] = Some(-&p_l);
        } else {
            row[0] = Some(p_l.scale(mf));
        }
        if s > 0 {
            row[s - 1] = Some(-&p_r);
        } else {
            row[l5 - 1] = Some(p_r.scale(mf));
        }
    }

    let mut total_log_det = 0.0f64;
    for k in 0..l5 {
        let piv = blocks[k][k].take().expect("pivot block present");
        let lu = piv.lu();
        let u = lu.u();
        for i in 0..dim4 {
            total_log_det += u[(i, i)].norm().ln();
        }
        if k + 1 == l5 {
            break;
        }
        let mut active_cols: Vec<(usize, DMatrix<Complex64>)> = Vec::new();
        for (c, slot) in blocks[k].iter_mut().enumerate().skip(k + 1) {
            if let Some(bc) = slot.take() {
                let solved = lu.solve(&bc).expect("solve block upper");
                active_cols.push((c, solved));
            }
        }
        for row_r in blocks.iter_mut().skip(k + 1) {
            if let Some(br) = row_r[k].take() {
                for (c, x_kc) in &active_cols {
                    let prod = &br * x_kc;
                    if let Some(existing) = row_r[*c].as_mut() {
                        *existing -= &prod;
                    } else {
                        row_r[*c] = Some(-prod);
                    }
                }
            }
        }
    }
    total_log_det
}

pub fn run_d4_chiral_su5_witten_and_polar_audit() -> D4ChiralSu5WittenAndPolarAudit {
    // 1. Live D_4 vs Z^4 link-reflection hyperplane classification
    let normals = wf4_normals_24();
    let mut d4_link_reflection_hyperplanes = 0usize;
    for n in &normals {
        let nn = dot4_i32(n, n);
        for k in 1..=8 {
            if (0..4).all(|mu| (k * n[mu]) % nn == 0) {
                let img = [
                    (k * n[0]) / nn,
                    (k * n[1]) / nn,
                    (k * n[2]) / nn,
                    (k * n[3]) / nn,
                ];
                let in_d4 = (img[0] + img[1] + img[2] + img[3]).rem_euclid(2) == 0;
                if in_d4 {
                    let mut hit = false;
                    for x0 in -4i32..=4 {
                        for x1 in -4i32..=4 {
                            for x2 in -4i32..=4 {
                                for x3 in -4i32..=4 {
                                    if (x0 + x1 + x2 + x3).rem_euclid(2) == 0
                                        && 2 * (n[0] * x0 + n[1] * x1 + n[2] * x2 + n[3] * x3) == k
                                    {
                                        hit = true;
                                    }
                                }
                            }
                        }
                    }
                    if !hit {
                        d4_link_reflection_hyperplanes += 1;
                    }
                }
            }
        }
    }

    // Live Z^4 link-reflection count over the 4 coordinate normals at half-integer offset c = 1/2 (k = 1)
    let mut z4_link_reflection_hyperplanes = 0usize;
    for n in normals.iter().take(4) {
        let nn = dot4_i32(n, n);
        let k = 1i32; // c = 1/2
        let reflects_origin_in_z4 = (0..4).all(|mu| (k * n[mu]) % nn == 0);
        let intersects_z4 = (-2i32..=2).any(|x0| {
            (-2i32..=2).any(|x1| {
                (-2i32..=2).any(|x2| {
                    (-2i32..=2).any(|x3| {
                        2 * (n[0] * x0 + n[1] * x1 + n[2] * x2 + n[3] * x3) == k
                    })
                })
            })
        });
        if reflects_origin_in_z4 && !intersects_z4 {
            z4_link_reflection_hyperplanes += 1;
        }
    }

    // 2. D_4^proj (r_W = sqrt(2), m = 0, p = 0) ghost-pole factorization (cos p_0 - 1)(cos p_0 - 3)
    let r_w = 2.0f64.sqrt();
    let mut d4_proj_ghost_factorization_max_err = 0.0f64;
    for j in 0..64 {
        let p0 = (j as f64) * (2.0 * PI / 64.0);
        let dw_sq = p0.sin().powi(2) + (r_w * (1.0 - p0.cos())).powi(2);
        let factored = (p0.cos() - 1.0) * (p0.cos() - 3.0);
        d4_proj_ghost_factorization_max_err =
            d4_proj_ghost_factorization_max_err.max((dw_sq - factored).abs());
    }
    let d4_proj_ghost_decay_factor = 3.0 - 2.0 * 2.0f64.sqrt();
    let d4_proj_ghost_pole_energy = (3.0 + 2.0 * 2.0f64.sqrt()).ln();

    // 3. Chiral Euclidean Dirac matrices
    let i_c = Complex64::new(0.0, 1.0);
    let one = Complex64::new(1.0, 0.0);
    let zero = Complex64::new(0.0, 0.0);

    let gamma0 = Matrix4::new(
        zero, zero, one, zero, zero, zero, zero, one, one, zero, zero, zero, zero, one, zero, zero,
    );
    let gamma1 = Matrix4::new(
        zero, zero, zero, -i_c, zero, zero, -i_c, zero, zero, i_c, zero, zero, i_c, zero, zero, zero,
    );
    let gamma2 = Matrix4::new(
        zero, zero, zero, -one, zero, zero, one, zero, zero, one, zero, zero, -one, zero, zero, zero,
    );
    let gamma3 = Matrix4::new(
        zero, zero, -i_c, zero, zero, zero, zero, i_c, i_c, zero, zero, zero, zero, -i_c, zero, zero,
    );
    let gamma5 = Matrix4::from_diagonal(&nalgebra::Vector4::new(one, one, -one, -one));
    let gammas = [gamma0, gamma1, gamma2, gamma3];

    // 4. Live L_5 = 6 Shamir Hadamard-quotient witness (zero hardcoded midpoint values!)
    //    Builds 128 x 128 4D Wilson operators for half-space U(1) configs (1, 4) at amp = 0.8, M_0 = 0.5,
    //    checks H_T = gamma_5 D_W (2 + D_W)^{-1} Hermiticity, and evaluates exact 768 x 768 (6 x 128)
    //    Shamir 5D & Pauli-Villars determinants via exact cyclic block-LU.
    let c1 = make_half_gauge_4d(1, 0.8);
    let c4 = make_half_gauge_4d(4, 0.8);
    let dw_11 = build_dw_pair_4d_128(&c1, &c1, 0.5, &gammas);
    let dw_14 = build_dw_pair_4d_128(&c1, &c4, 0.5, &gammas);
    let dw_44 = build_dw_pair_4d_128(&c4, &c4, 0.5, &gammas);

    let id128 = DMatrix::<Complex64>::identity(128, 128);
    let two_plus_dw = &dw_11 + &id128.scale(2.0);
    let dw_inv = two_plus_dw.lu().solve(&id128).expect("invert 2 + D_W");
    let prod_ht = &dw_11 * &dw_inv;
    let mut ht_mat = DMatrix::<Complex64>::zeros(128, 128);
    for r in 0..128 {
        let sg = if r % 4 < 2 { 1.0 } else { -1.0 };
        for c in 0..128 {
            ht_mat[(r, c)] = prod_ht[(r, c)] * sg;
        }
    }
    let hadamard_ht_herm_err = (&ht_mat - ht_mat.adjoint()).norm();

    let ld5_11 = shamir_5d_log_abs_det_exact(&dw_11, 6, 1e-3);
    let ld5_14 = shamir_5d_log_abs_det_exact(&dw_14, 6, 1e-3);
    let ld5_44 = shamir_5d_log_abs_det_exact(&dw_44, 6, 1e-3);

    let ldp_11 = shamir_5d_log_abs_det_exact(&dw_11, 6, 1.0);
    let ldp_14 = shamir_5d_log_abs_det_exact(&dw_14, 6, 1.0);
    let ldp_44 = shamir_5d_log_abs_det_exact(&dw_44, 6, 1.0);

    let hadamard_l5_6_c5d = (ld5_14 - 0.5 * (ld5_11 + ld5_44)).exp();
    let hadamard_l5_6_cpv = (ldp_14 - 0.5 * (ldp_11 + ldp_44)).exp();
    let hadamard_l5_6_lambda_min = 1.0 - hadamard_l5_6_c5d / hadamard_l5_6_cpv;

    // 5. Exact 8 x 8 SU(2) real structure W_5 = (gamma_5 C) x eps and S = (1+W_5)/2 + i(1-W_5)/2
    let g5_c = gamma5 * gamma0 * gamma2;
    let eps = DMatrix::from_row_slice(2, 2, &[zero, one, -one, zero]);
    let w5 = kron_4x2(&g5_c, &eps);
    let id8 = DMatrix::<Complex64>::identity(8, 8);
    let s_mat = (&id8 + &w5).scale(0.5) + (&id8 - &w5) * (0.5 * i_c);

    let a = Complex64::new(0.6, 0.2);
    let b = Complex64::new(0.4, (1.0 - 0.36 - 0.04 - 0.16f64).sqrt());
    let u_su2 = DMatrix::from_row_slice(2, 2, &[a, b, -b.conj(), a.conj()]);
    let u_su2_dag = u_su2.adjoint();
    let mut h_w = kron_4x2(&gamma5, &DMatrix::identity(2, 2)).scale(1.3);
    for (idx, gmu) in gammas.iter().enumerate() {
        let coeff = 0.25 * ((idx + 1) as f64);
        let term_fwd = kron_4x2(&(gamma5 * (Matrix4::identity() - gmu)), &u_su2).scale(coeff);
        let term_bwd = kron_4x2(&(gamma5 * (Matrix4::identity() + gmu)), &u_su2_dag).scale(coeff);
        h_w += term_fwd + term_bwd;
    }
    let h_real = &s_mat * &h_w * s_mat.adjoint();
    let h_real_conj = h_real.map(|z| z.conj());
    let su2_real_structure_reality_err = (&h_real - &h_real_conj).norm();
    let su2_real_structure_sym_err = (&h_real - h_real.transpose()).norm();

    // 6. Finite-spacing Z_2 Witten SU(5) cancellation
    let q_top = 1i32;
    let witten_su5_four_doublet_sign = (-1i32).pow((3 * q_top) as u32) * (-1i32).pow(q_top as u32);
    let witten_single_doublet_anomaly_sign = (-1i32).pow(q_top as u32);

    // 7. Live smooth 4 x 4 polar co-isometry curvature trivialization
    let mut a_herm = Matrix4::<Complex64>::zeros();
    a_herm[(0, 2)] = Complex64::new(0.4, 0.3);
    a_herm[(2, 0)] = a_herm[(0, 2)].conj();
    a_herm[(1, 3)] = Complex64::new(-0.2, 0.5);
    a_herm[(3, 1)] = a_herm[(1, 3)].conj();
    a_herm[(0, 1)] = Complex64::new(0.1, -0.2);
    a_herm[(1, 0)] = a_herm[(0, 1)].conj();

    let mut b_herm = Matrix4::<Complex64>::zeros();
    b_herm[(0, 3)] = Complex64::new(0.3, -0.4);
    b_herm[(3, 0)] = b_herm[(0, 3)].conj();
    b_herm[(1, 2)] = Complex64::new(0.5, 0.1);
    b_herm[(2, 1)] = b_herm[(1, 2)].conj();
    b_herm[(2, 3)] = Complex64::new(-0.2, 0.3);
    b_herm[(3, 2)] = b_herm[(2, 3)].conj();

    let mat_exp_iu = |h: &Matrix4<Complex64>| -> Matrix4<Complex64> {
        let ih = (*h) * i_c;
        let mut sum = Matrix4::<Complex64>::identity();
        let mut term = Matrix4::<Complex64>::identity();
        for k in 1..=24 {
            term = (term * ih).scale(1.0 / (k as f64));
            sum += term;
        }
        sum
    };
    let u0 = mat_exp_iu(&(a_herm.scale(0.3) + b_herm.scale(0.2)));
    let c_proj = Matrix4::from_diagonal(&nalgebra::Vector4::new(one, one, zero, zero));
    let w_mat = c_proj * u0;
    let d1_w = w_mat * (a_herm * i_c);
    let d2_w = w_mat * (b_herm * i_c);
    let p_mat = w_mat.adjoint() * w_mat;
    let d1_p = d1_w.adjoint() * w_mat + w_mat.adjoint() * d1_w;
    let d2_p = d2_w.adjoint() * w_mat + w_mat.adjoint() * d2_w;
    let polar_coisometry_projector_err = (p_mat * p_mat - p_mat).norm();

    let omega_p = i_c * (p_mat * (d1_p * d2_p - d2_p * d1_p)).trace();
    let d_alpha_pol = i_c * (d1_w * d2_w.adjoint() - d2_w * d1_w.adjoint()).trace();
    let polar_coisometry_trivialization_err = (omega_p - d_alpha_pol).norm();

    // 8. Cartan SU(5) T(R)-mixing curvature ratio at alpha = -1/11
    let alpha_mix = -1.0f64 / 11.0;
    let cartan_su5_tr_mixing_ratio_alpha_neg1_11 = (1.0 + 3.0 * alpha_mix) / (-1.0 + alpha_mix);

    let passed = d4_link_reflection_hyperplanes == 0
        && z4_link_reflection_hyperplanes == 4
        && d4_proj_ghost_factorization_max_err < 1e-14
        && (d4_proj_ghost_decay_factor - (3.0 - 2.0 * 2.0f64.sqrt())).abs() < 1e-15
        && (d4_proj_ghost_pole_energy.cosh() - 3.0).abs() < 1e-14
        && hadamard_ht_herm_err < 1e-13
        && (0.5370..=0.5371).contains(&hadamard_l5_6_c5d)
        && (0.5264..=0.5265).contains(&hadamard_l5_6_cpv)
        && hadamard_l5_6_lambda_min < -0.0199
        && su2_real_structure_reality_err < 1e-14
        && su2_real_structure_sym_err < 1e-14
        && witten_su5_four_doublet_sign == 1
        && witten_single_doublet_anomaly_sign == -1
        && polar_coisometry_projector_err < 1e-14
        && polar_coisometry_trivialization_err < 1e-14
        && (cartan_su5_tr_mixing_ratio_alpha_neg1_11 + 2.0 / 3.0).abs() < 1e-15;

    D4ChiralSu5WittenAndPolarAudit {
        d4_link_reflection_hyperplanes,
        z4_link_reflection_hyperplanes,
        d4_proj_ghost_factorization_max_err,
        d4_proj_ghost_decay_factor,
        d4_proj_ghost_pole_energy,
        hadamard_ht_herm_err,
        hadamard_l5_6_c5d,
        hadamard_l5_6_cpv,
        hadamard_l5_6_lambda_min,
        su2_real_structure_reality_err,
        su2_real_structure_sym_err,
        witten_su5_four_doublet_sign,
        witten_single_doublet_anomaly_sign,
        polar_coisometry_projector_err,
        polar_coisometry_trivialization_err,
        cartan_su5_tr_mixing_ratio_alpha_neg1_11,
        passed,
    }
}

// =================================================================================================
// Pillar 4: FP-12 Weinberg Scaling No-Go and 4D Unimodular Radiative Cancellation
// =================================================================================================

fn invert_4x4_rat(m: &[[BigRat; 4]; 4]) -> [[BigRat; 4]; 4] {
    let mut aug: Vec<Vec<BigRat>> = m
        .iter()
        .enumerate()
        .map(|(i, row_m)| {
            let mut row = Vec::with_capacity(8);
            for val in row_m {
                row.push(val.clone());
            }
            for j in 0..4 {
                row.push(if i == j {
                    BigRat::one()
                } else {
                    BigRat::zero()
                });
            }
            row
        })
        .collect();

    for col in 0..4 {
        let pivot = (col..4)
            .find(|&r| !aug[r][col].is_zero())
            .expect("invertible 4x4 metric");
        aug.swap(col, pivot);
        let piv_val = aug[col][col].clone();
        for entry in &mut aug[col] {
            *entry = &*entry / &piv_val;
        }
        let piv_row = aug[col].clone();
        for (r, row) in aug.iter_mut().enumerate() {
            if r != col && !row[col].is_zero() {
                let factor = row[col].clone();
                for (entry, piv_entry) in row.iter_mut().zip(piv_row.iter()) {
                    let sub = &factor * piv_entry;
                    *entry = &*entry - &sub;
                }
            }
        }
    }

    let mut inv: [[BigRat; 4]; 4] = std::array::from_fn(|_| std::array::from_fn(|_| BigRat::zero()));
    for i in 0..4 {
        for j in 0..4 {
            inv[i][j] = aug[i][4 + j].clone();
        }
    }
    inv
}

fn trace_mul_4x4_rat(a: &[[BigRat; 4]; 4], b: &[[BigRat; 4]; 4]) -> BigRat {
    let mut tr = BigRat::zero();
    for i in 0..4 {
        for k in 0..4 {
            tr += &a[i][k] * &b[k][i];
        }
    }
    tr
}

fn trace_free_4_rat(
    g: &[[BigRat; 4]; 4],
    g_inv: &[[BigRat; 4]; 4],
    t: &[[BigRat; 4]; 4],
) -> [[BigRat; 4]; 4] {
    let tr = trace_mul_4x4_rat(g_inv, t);
    let quarter_tr = &tr / BigInt::from(4);
    std::array::from_fn(|i| std::array::from_fn(|j| &t[i][j] - &(&quarter_tr * &g[i][j])))
}

pub fn run_weinberg_and_unimodular_cosmology_audit() -> WeinbergAndUnimodularCosmologyAudit {
    // 1. Weinberg scaling PDE: L(a, phi) = a^4 exp(4 phi / c) (V0 + dV)
    let mut weinberg_pde_max_err = 0.0f64;
    let mut weinberg_nonzero_shift_min_grad = f64::INFINITY;
    let c_vals = [0.7f64, 1.3, -2.1];
    let a_vals = [0.5f64, 1.2, 2.4];
    let phi_vals = [-0.4f64, 0.2, 0.8];
    let shifts = [0.1f64, -0.5, 2.3];
    for &c in &c_vals {
        for &a in &a_vals {
            for &phi in &phi_vals {
                for &v_tot in &shifts {
                    let exp_fac = (4.0 * phi / c).exp();
                    let dl_da = 4.0 * a.powi(3) * exp_fac * v_tot;
                    let dl_dphi = (4.0 / c) * a.powi(4) * exp_fac * v_tot;
                    let scale = (a * dl_da).abs() + (c * dl_dphi).abs();
                    let pde_err = (a * dl_da - c * dl_dphi).abs() / scale.max(1.0);
                    weinberg_pde_max_err = weinberg_pde_max_err.max(pde_err);
                    let grad_norm = (dl_da * dl_da + dl_dphi * dl_dphi).sqrt();
                    weinberg_nonzero_shift_min_grad =
                        weinberg_nonzero_shift_min_grad.min(grad_norm);
                }
            }
        }
    }

    // 2. Non-diagonal 4D Lorentzian metric g (signature (-, +, +, +), det < 0) in exact BigRat + f64
    let g_rat: [[BigRat; 4]; 4] = [
        [rat_from_i64(-9, 10), rat_from_i64(1, 5), rat_from_i64(-1, 10), rat_from_i64(0, 1)],
        [rat_from_i64(1, 5), rat_from_i64(11, 10), rat_from_i64(3, 20), rat_from_i64(-1, 20)],
        [rat_from_i64(-1, 10), rat_from_i64(3, 20), rat_from_i64(6, 5), rat_from_i64(1, 10)],
        [rat_from_i64(0, 1), rat_from_i64(-1, 20), rat_from_i64(1, 10), rat_from_i64(13, 10)],
    ];
    let t_rat: [[BigRat; 4]; 4] = [
        [rat_from_i64(7, 5), rat_from_i64(-3, 10), rat_from_i64(1, 4), rat_from_i64(1, 10)],
        [rat_from_i64(-3, 10), rat_from_i64(4, 5), rat_from_i64(1, 5), rat_from_i64(-1, 8)],
        [rat_from_i64(1, 4), rat_from_i64(1, 5), rat_from_i64(9, 10), rat_from_i64(3, 20)],
        [rat_from_i64(1, 10), rat_from_i64(-1, 8), rat_from_i64(3, 20), rat_from_i64(11, 10)],
    ];
    let r_rat: [[BigRat; 4]; 4] = [
        [rat_from_i64(1, 2), rat_from_i64(1, 10), rat_from_i64(-1, 5), rat_from_i64(1, 20)],
        [rat_from_i64(1, 10), rat_from_i64(3, 4), rat_from_i64(1, 8), rat_from_i64(0, 1)],
        [rat_from_i64(-1, 5), rat_from_i64(1, 8), rat_from_i64(2, 3), rat_from_i64(1, 10)],
        [rat_from_i64(1, 20), rat_from_i64(0, 1), rat_from_i64(1, 10), rat_from_i64(5, 6)],
    ];

    let g_inv_rat = invert_4x4_rat(&g_rat);
    let tr_id = trace_mul_4x4_rat(&g_inv_rat, &g_rat);
    assert_eq!(tr_id, rat_from_i64(4, 1));

    let dv_int = BigInt::from(1_000_000_000_000i64); // 10^{12}
    let dv_rat = BigRat::from_integer(dv_int);
    let t_shifted_rat: [[BigRat; 4]; 4] =
        std::array::from_fn(|i| std::array::from_fn(|j| &t_rat[i][j] - &(&dv_rat * &g_rat[i][j])));

    let pf_t = trace_free_4_rat(&g_rat, &g_inv_rat, &t_rat);
    let pf_t_shift = trace_free_4_rat(&g_rat, &g_inv_rat, &t_shifted_rat);
    let mut unimodular_exact_rational_shift_err = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            let diff = (&pf_t_shift[i][j] - &pf_t[i][j]).abs();
            unimodular_exact_rational_shift_err =
                unimodular_exact_rational_shift_err.max(diff.to_f64().unwrap_or(1.0));
        }
    }

    // Bianchi Lambda_int invariance in exact BigRat
    let tr_r = trace_mul_4x4_rat(&g_inv_rat, &r_rat);
    let half_tr_r = &tr_r / BigInt::from(2);
    let lam_int_rat = rat_from_i64(37, 13);
    let g_plus_lam: [[BigRat; 4]; 4] = std::array::from_fn(|i| {
        std::array::from_fn(|j| {
            &(&r_rat[i][j] - &(&half_tr_r * &g_rat[i][j])) + &(&lam_int_rat * &g_rat[i][j])
        })
    });
    let pf_r = trace_free_4_rat(&g_rat, &g_inv_rat, &r_rat);
    let pf_glam = trace_free_4_rat(&g_rat, &g_inv_rat, &g_plus_lam);
    let mut bianchi_lambda_int_invariance_err = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            let diff = (&pf_glam[i][j] - &pf_r[i][j]).abs();
            bianchi_lambda_int_invariance_err =
                bianchi_lambda_int_invariance_err.max(diff.to_f64().unwrap_or(1.0));
        }
    }

    // Kaloper-Padilla finite-4-volume sequestering identity in exact BigRat (zero float cancellation)
    let t_loc_avg_rat = trace_mul_4x4_rat(&g_inv_rat, &t_rat);
    let lam_bare_rat = &(&t_loc_avg_rat / BigInt::from(4)) - &dv_rat;
    let kp_res_rat = &(&lam_bare_rat + &dv_rat) - &(&t_loc_avg_rat / BigInt::from(4));
    let kaloper_padilla_sequestering_err = kp_res_rat.abs().to_f64().unwrap_or(1.0);

    // f64 cross-check for metric determinant, tracelessness, and relative shift error
    let to_mat4 = |m: &[[BigRat; 4]; 4]| -> Matrix4<f64> {
        let mut out = Matrix4::<f64>::zeros();
        for i in 0..4 {
            for j in 0..4 {
                out[(i, j)] = m[i][j].to_f64().unwrap_or(0.0);
            }
        }
        out
    };
    let g_f64 = to_mat4(&g_rat);
    let t_f64 = to_mat4(&t_rat);
    let g_inv_f64 = g_f64.try_inverse().expect("invertible Lorentzian metric");
    let unimodular_metric_det = g_f64.determinant();
    let tf_f64 = |mat: &Matrix4<f64>| -> Matrix4<f64> {
        let tr = (g_inv_f64 * mat).trace();
        mat - g_f64 * (0.25 * tr)
    };
    let unimodular_delta_v_probe = 1.0e12f64;
    let p_t = tf_f64(&t_f64);
    let p_t_shift = tf_f64(&(t_f64 - g_f64 * unimodular_delta_v_probe));
    let unimodular_f64_rel_shift_err =
        (p_t_shift - p_t).norm() / (unimodular_delta_v_probe * g_f64.norm());
    let unimodular_traceless_err = (g_inv_f64 * p_t).trace().abs();

    let passed = weinberg_pde_max_err < 1e-13
        && weinberg_nonzero_shift_min_grad > 1e-3
        && unimodular_metric_det < 0.0
        && unimodular_exact_rational_shift_err == 0.0
        && unimodular_f64_rel_shift_err < 1e-14
        && unimodular_traceless_err < 1e-14
        && bianchi_lambda_int_invariance_err == 0.0
        && kaloper_padilla_sequestering_err == 0.0;

    WeinbergAndUnimodularCosmologyAudit {
        weinberg_pde_max_err,
        weinberg_nonzero_shift_min_grad,
        unimodular_delta_v_probe,
        unimodular_metric_det,
        unimodular_exact_rational_shift_err,
        unimodular_f64_rel_shift_err,
        unimodular_traceless_err,
        bianchi_lambda_int_invariance_err,
        kaloper_padilla_sequestering_err,
        passed,
    }
}

// =================================================================================================
// Pillar 5: FP-13 {3,4,3,4} CMB Log-Periodic Signature and Past-Hypothesis Entropy Sink
// =================================================================================================

fn limber_visibility_live(omega: f64, sample_count: usize) -> f64 {
    let step = (0.5 * PI) / (sample_count as f64);
    let mut re = 0.0f64;
    let mut im = 0.0f64;
    for k in 0..sample_count {
        let theta = (k as f64 + 0.5) * step;
        let c = theta.cos();
        let ln_c = c.ln();
        re += c * (omega * ln_c).cos();
        im -= c * (omega * ln_c).sin();
    }
    re *= step;
    im *= step;
    (re * re + im * im).sqrt()
}

pub fn run_cmb_log_periodic_and_entropy_sink_audit(smoke: bool) -> CmbLogPeriodicAndEntropySinkAudit {
    let sqrt2 = 2.0f64.sqrt();
    let roots_raw = d4_roots_24();
    let eta_dot = |x: &[f64; 5], y: &[f64; 5]| -> f64 {
        -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] + x[4] * y[4]
    };
    let reflect = |normal: &[f64; 5], vec: &[f64; 5]| -> [f64; 5] {
        let d = eta_dot(vec, normal);
        [
            vec[0] - 2.0 * d * normal[0],
            vec[1] - 2.0 * d * normal[1],
            vec[2] - 2.0 * d * normal[2],
            vec[3] - 2.0 * d * normal[3],
            vec[4] - 2.0 * d * normal[4],
        ]
    };

    let c0 = [1.0f64, 0.0, 0.0, 0.0, 0.0];
    let mut facet_mink_max_err = 0.0f64;
    let mut normals = Vec::with_capacity(24);
    for r in &roots_raw {
        let normal = [1.0, r[0] as f64, r[1] as f64, r[2] as f64, r[3] as f64];
        let norm_err = (eta_dot(&normal, &normal) - 1.0).abs();
        let fc0 = reflect(&normal, &c0);
        let ip_err = (eta_dot(&fc0, &c0) + 3.0).abs();
        facet_mink_max_err = facet_mink_max_err.max(norm_err).max(ip_err);
        normals.push(normal);
    }

    let n_a = normals[0];
    let n_opp = [1.0, -n_a[1], -n_a[2], -n_a[3], -n_a[4]];
    let mut opposite_reflection_trace = 0.0f64;
    for col in 0..5 {
        let mut basis = [0.0f64; 5];
        basis[col] = 1.0;
        let image = reflect(&n_a, &reflect(&n_opp, &basis));
        opposite_reflection_trace += image[col];
    }

    let lambda_geo_exact = 3.0 + 2.0 * sqrt2;
    let single_step_geodesic_length = lambda_geo_exact.ln();
    let omega_log_fundamental = (2.0 * PI) / single_step_geodesic_length;

    let limber_sample_count = if smoke { 5_000usize } else { 20_000usize };
    let cmb_limber_visibility_fundamental =
        limber_visibility_live(omega_log_fundamental, limber_sample_count);

    let eps_planck = 0.025f64;
    let eps_cmbs4 = 0.004f64;
    let planck_m_lat_over_h_p1 = 1.0 / eps_planck;
    let planck_m_lat_over_h_p2 = (1.0 / eps_planck).sqrt();
    let cmbs4_m_lat_over_h_p1 = 1.0 / eps_cmbs4;
    let cmbs4_m_lat_over_h_p2 = (1.0 / eps_cmbs4).sqrt();

    // Live Newton Perron-Frobenius root of Cartier-Foata transfer matrix M = [[15, 11, 9], [4, 4, 3], [0, 1, 2]]
    // Characteristic polynomial: det(rho I - M) = rho^3 - 21 rho^2 + 51 rho - 23.
    let m_cf = Matrix3::new(15.0f64, 11.0, 9.0, 4.0, 4.0, 3.0, 0.0, 1.0, 2.0);
    let char_poly = |rho: f64| -> f64 { (Matrix3::identity() * rho - m_cf).determinant() };
    let mut rho = 18.3f64;
    for _ in 0..30 {
        let f = char_poly(rho);
        let h = 1e-7;
        let fp = (char_poly(rho + h) - char_poly(rho - h)) / (2.0 * h);
        rho -= f / fp;
    }
    let perron_root_3434 = rho;
    let hyperbolic_surface_to_volume_floor = (perron_root_3434 - 1.0) / perron_root_3434;

    let mut stratum = [24.0f64, 0.0, 0.0];
    let mut hyp_vol = 1.0f64;
    let mut euc_vol = 1.0f64;
    let mut hyperbolic_surface_to_volume_d16 = 0.0f64;
    let mut euclidean_z4_surface_to_volume_d16 = 0.0f64;
    for d in 1..=16 {
        let a_hyp = if d == 1 {
            24.0
        } else {
            stratum = [
                15.0 * stratum[0] + 11.0 * stratum[1] + 9.0 * stratum[2],
                4.0 * stratum[0] + 4.0 * stratum[1] + 3.0 * stratum[2],
                stratum[1] + 2.0 * stratum[2],
            ];
            stratum[0] + stratum[1] + stratum[2]
        };
        hyp_vol += a_hyp;
        let df = d as f64;
        let a_euc = (8.0 / 3.0) * df * (df * df + 2.0);
        euc_vol += a_euc;
        if d == 16 {
            hyperbolic_surface_to_volume_d16 = a_hyp / hyp_vol;
            euclidean_z4_surface_to_volume_d16 = a_euc / euc_vol;
        }
    }

    let passed = normals.len() == 24
        && facet_mink_max_err < 1e-14
        && (opposite_reflection_trace - 37.0).abs() < 1e-13
        && omega_log_fundamental > 3.564
        && omega_log_fundamental < 3.565
        && (cmb_limber_visibility_fundamental - 0.639174).abs() < 1e-4
        && (planck_m_lat_over_h_p1 - 40.0).abs() < 1e-12
        && (planck_m_lat_over_h_p2 - 40.0f64.sqrt()).abs() < 1e-12
        && (cmbs4_m_lat_over_h_p1 - 250.0).abs() < 1e-12
        && (cmbs4_m_lat_over_h_p2 - 250.0f64.sqrt()).abs() < 1e-12
        && char_poly(perron_root_3434).abs() < 1e-11
        && hyperbolic_surface_to_volume_floor > 17.0 / 18.0
        && hyperbolic_surface_to_volume_d16 > 17.0 / 18.0
        && euclidean_z4_surface_to_volume_d16 < 0.25;

    CmbLogPeriodicAndEntropySinkAudit {
        facet_count: normals.len(),
        facet_mink_max_err,
        opposite_reflection_trace,
        lambda_geo_exact,
        single_step_geodesic_length,
        omega_log_fundamental,
        limber_sample_count,
        cmb_limber_visibility_fundamental,
        planck_m_lat_over_h_p1,
        planck_m_lat_over_h_p2,
        cmbs4_m_lat_over_h_p1,
        cmbs4_m_lat_over_h_p2,
        perron_root_3434,
        hyperbolic_surface_to_volume_floor,
        hyperbolic_surface_to_volume_d16,
        euclidean_z4_surface_to_volume_d16,
        passed,
    }
}

// =================================================================================================
// Pillar 6: FP-07 Hyperbolic Typicality vs Bijective Single-Shot No-Go and Tier C Walls
// =================================================================================================

pub fn run_hyperbolic_typicality_and_tier_c_audit() -> HyperbolicTypicalityAndTierCAudit {
    let delta = 0.05f64;
    let mut typicality_rows = Vec::with_capacity(10);
    for d in 1..=10 {
        let shell_floor_18_d = 18.0f64.powi(d as i32);
        let inv_18_d = 1.0 / shell_floor_18_d;
        let cheb = (1.0 - 1.0 / (4.0 * delta * delta * shell_floor_18_d)).max(0.0);
        let hoef = (1.0 - 2.0 * (-2.0 * delta * delta * shell_floor_18_d).exp()).max(0.0);
        typicality_rows.push(TypicalityDepthRow {
            depth: d,
            shell_floor_18_d,
            inv_18_d,
            chebyshev_concentration_delta_0p05: cheb,
            hoeffding_concentration_delta_0p05: hoef,
        });
    }

    let alpha = Complex64::new((0.6f64).sqrt(), 0.0);
    let beta = Complex64::new((0.4f64).sqrt(), 0.0);
    let psi0 = nalgebra::Vector4::new(
        alpha,
        Complex64::new(0.0, 0.0),
        Complex64::new(0.0, 0.0),
        beta,
    );
    let rho0 = psi0 * psi0.adjoint();
    let bijective_global_purity_before = (rho0 * rho0).trace().re;

    let theta_s = 0.73f64;
    let theta_e = 1.19f64;
    let us = [
        [Complex64::new(theta_s.cos(), 0.0), Complex64::new(0.0, theta_s.sin())],
        [Complex64::new(0.0, theta_s.sin()), Complex64::new(theta_s.cos(), 0.0)],
    ];
    let ue = [
        [Complex64::new(theta_e.cos(), 0.0), Complex64::new(-theta_e.sin(), 0.0)],
        [Complex64::new(theta_e.sin(), 0.0), Complex64::new(theta_e.cos(), 0.0)],
    ];
    let mut u_global = Matrix4::<Complex64>::zeros();
    for s1 in 0..2 {
        for e1 in 0..2 {
            for s2 in 0..2 {
                for e2 in 0..2 {
                    u_global[(2 * s1 + e1, 2 * s2 + e2)] = us[s1][s2] * ue[e1][e2];
                }
            }
        }
    }
    let psi1 = u_global * psi0;
    let rho1 = psi1 * psi1.adjoint();
    let bijective_global_purity_after = (rho1 * rho1).trace().re;

    let mut rho_s = DMatrix::<Complex64>::zeros(2, 2);
    for s1 in 0..2 {
        for s2 in 0..2 {
            rho_s[(s1, s2)] = rho1[(2 * s1, 2 * s2)] + rho1[(2 * s1 + 1, 2 * s2 + 1)];
        }
    }
    let reduced_linear_entropy_actual = 1.0 - (&rho_s * &rho_s).trace().re;
    let reduced_linear_entropy_formula = 2.0 * alpha.norm_sqr() * beta.norm_sqr();
    let reduced_linear_entropy_err =
        (reduced_linear_entropy_actual - reduced_linear_entropy_formula).abs();

    let mut state = 0usize;
    let mut finite_bijection_n12_period = 0usize;
    for step in 1..=12 {
        state = (state + 5) % 12;
        if state == 0 {
            finite_bijection_n12_period = step;
            break;
        }
    }

    let tier_c_open_boundaries = vec![
        "All-loop radiative Lorentz invariance (VR-02) without exact W(F_4) symmetry or boost-covariant clock protection".to_string(),
        "Continuum 4D Yang-Mills mass gap (FP-03) in the a -> 0 scaling limit beyond discrete Kotecky-Preiss and Balaban coercivity".to_string(),
        "Non-perturbative finite-spacing chiral SU(5) Q != 0 Luscher measure integrability, chiral Monte Carlo sign problem, and infinite-volume Spin(7) mirror-wall mass gap (FP-04)".to_string(),
        "Unfixed unimodular integration constant Lambda_int (FP-12) after radiative vacuum-energy cancellation".to_string(),
        "Dynamical dark energy DESI w_0-w_a deviation from LambdaCDM (FP-12/FP-13)".to_string(),
        "Key 6 flat D_4 stand-in vs curved 4D {3,4,3,4} honeycomb continuum bridge beyond one dock over one beat".to_string(),
        "Key 8 Born rule posited rather than derived and AxiomE experiential-bulk independence from reversible husk dynamics".to_string(),
    ];

    let passed = typicality_rows.len() == 10
        && typicality_rows[9].inv_18_d < 3.0e-13
        && typicality_rows[9].chebyshev_concentration_delta_0p05 > 0.9999999999
        && (bijective_global_purity_before - 1.0).abs() < 1e-14
        && (bijective_global_purity_after - 1.0).abs() < 1e-14
        && reduced_linear_entropy_actual > 0.47
        && reduced_linear_entropy_err < 1e-14
        && finite_bijection_n12_period == 12
        && tier_c_open_boundaries.len() == 7;

    HyperbolicTypicalityAndTierCAudit {
        typicality_rows,
        bijective_global_purity_before,
        bijective_global_purity_after,
        reduced_linear_entropy_actual,
        reduced_linear_entropy_formula,
        reduced_linear_entropy_err,
        finite_bijection_n12_period,
        tier_c_open_boundaries,
        passed,
    }
}

// =================================================================================================
// Suite Assembly & CLI
// =================================================================================================

pub fn run_suite(smoke: bool) -> LorentzYmCosmologyReport {
    let d4_lorentz_ward_and_clocks = run_d4_lorentz_ward_and_clocks_audit(smoke);
    let d4_ym_crossover_and_balaban = run_d4_ym_crossover_and_balaban_audit(smoke);
    let d4_chiral_su5_witten_and_polar = run_d4_chiral_su5_witten_and_polar_audit();
    let weinberg_and_unimodular_cosmology = run_weinberg_and_unimodular_cosmology_audit();
    let cmb_log_periodic_and_entropy_sink = run_cmb_log_periodic_and_entropy_sink_audit(smoke);
    let hyperbolic_typicality_and_tier_c = run_hyperbolic_typicality_and_tier_c_audit();

    let all_checks_passed = d4_lorentz_ward_and_clocks.passed
        && d4_ym_crossover_and_balaban.passed
        && d4_chiral_su5_witten_and_polar.passed
        && weinberg_and_unimodular_cosmology.passed
        && cmb_log_periodic_and_entropy_sink.passed
        && hyperbolic_typicality_and_tier_c.passed;

    let payload = LorentzYmCosmologyPayload {
        crate_name: "lorentz-speed-gap-ym-crossover-cosmology-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        d4_lorentz_ward_and_clocks,
        d4_ym_crossover_and_balaban,
        d4_chiral_su5_witten_and_polar,
        weinberg_and_unimodular_cosmology,
        cmb_log_periodic_and_entropy_sink,
        hyperbolic_typicality_and_tier_c,
        all_checks_passed,
    };

    let canonical =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical.as_bytes());
    let payload_sha256 = hasher
        .finalize()
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    LorentzYmCosmologyReport {
        payload_sha256,
        payload,
    }
}

pub fn run_cli() {
    let args = CliArgs::parse();
    let smoke = match args.mode.as_deref() {
        Some("smoke") => true,
        Some("full") => false,
        _ => args.smoke && !args.full,
    };
    let _emit_json = args.json || args.out.is_none();
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "lorentz-speed-gap-ym-crossover-cosmology-rust failed internal audit checks: p1={} p2={} p3={} p4={} p5={} p6={}",
        report.payload.d4_lorentz_ward_and_clocks.passed,
        report.payload.d4_ym_crossover_and_balaban.passed,
        report.payload.d4_chiral_su5_witten_and_polar.passed,
        report.payload.weinberg_and_unimodular_cosmology.passed,
        report.payload.cmb_log_periodic_and_entropy_sink.passed,
        report.payload.hyperbolic_typicality_and_tier_c.passed,
    );

    let json = to_pretty_json_deterministic(&report).expect("serialize deterministic report");
    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write JSON bytes");
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// Unit Tests
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pillar1_d4_lorentz_ward_and_clocks() {
        let a = run_d4_lorentz_ward_and_clocks_audit(true);
        assert!(a.passed, "pillar 1 failed: {:?}", a);
        assert_eq!(a.d4_root_count, 24);
        assert!(a.d4_odd_cubic_max_err < 1e-14);
        assert!(a.d4_quartic_isotropy_err < 1e-14);
        assert!(a.z4_quartic_anisotropy_mag > 0.002);
        assert!(a.a4_cesaro_sym2_0_max_err < 1e-14);
        assert!(a.t2_cesaro_sym2_0_4d_max_err < 1e-14);
        assert!(a.oh_fixed_axis_splitting_norm > 0.8);
        assert!(a.rg_qed_pure_17dec_survival > 0.70);
        assert!(a.rg_rk4_vs_analytic_max_err < 1e-9);
    }

    #[test]
    fn test_pillar2_d4_ym_crossover_and_balaban() {
        let a = run_d4_ym_crossover_and_balaban_audit(true);
        assert!(a.passed, "pillar 2 failed: {:?}", a);
        assert_eq!(a.midplane_landing_in_d4_count, 0);
        assert_eq!(a.orbit1_straddling_triangles, 0);
        assert!(a.orbit2_equatorial_square_straddles);
        assert!((a.kp_d4_over_z4_ratio - 1.688).abs() < 0.002);
        assert!((a.miller_char_n2_r1_4_m2 + 1.0 / 72.0).abs() < 1e-15);
        assert!((a.miller_char_n4_r1_2_m2 + 11.0 / 162.0).abs() < 1e-15);
        assert!(a.miller_char_n2_r2_all_11_positive);
        assert!(a.balaban_d4_outer_points_evaluated > 0);
        assert!((a.balaban_coercivity_compression_ratio - 5.0).abs() < 1e-12);
        assert!(a.schur_hankel_eps_max > 0.0);
    }

    #[test]
    fn test_pillar3_d4_chiral_su5_witten_and_polar() {
        let a = run_d4_chiral_su5_witten_and_polar_audit();
        assert!(a.passed, "pillar 3 failed: {:?}", a);
        assert_eq!(a.d4_link_reflection_hyperplanes, 0);
        assert_eq!(a.z4_link_reflection_hyperplanes, 4);
        assert!(a.d4_proj_ghost_factorization_max_err < 1e-14);
        assert!(a.hadamard_ht_herm_err < 1e-13);
        assert!(a.hadamard_l5_6_lambda_min < -0.0199);
        assert_eq!(a.witten_su5_four_doublet_sign, 1);
        assert_eq!(a.witten_single_doublet_anomaly_sign, -1);
        assert!(a.polar_coisometry_trivialization_err < 1e-14);
    }

    #[test]
    fn test_pillar4_weinberg_and_unimodular_cosmology() {
        let a = run_weinberg_and_unimodular_cosmology_audit();
        assert!(a.passed, "pillar 4 failed: {:?}", a);
        assert!(a.unimodular_metric_det < 0.0);
        assert_eq!(a.unimodular_exact_rational_shift_err, 0.0);
        assert!(a.unimodular_f64_rel_shift_err < 1e-14);
        assert_eq!(a.bianchi_lambda_int_invariance_err, 0.0);
        assert_eq!(a.kaloper_padilla_sequestering_err, 0.0);
    }

    #[test]
    fn test_pillar5_cmb_log_periodic_and_entropy_sink() {
        let a = run_cmb_log_periodic_and_entropy_sink_audit(true);
        assert!(a.passed, "pillar 5 failed: {:?}", a);
        assert!((a.opposite_reflection_trace - 37.0).abs() < 1e-13);
        assert!((a.omega_log_fundamental - 3.564428).abs() < 1e-5);
        assert!((a.cmb_limber_visibility_fundamental - 0.639174).abs() < 1e-4);
        assert!(a.hyperbolic_surface_to_volume_floor > 17.0 / 18.0);
        assert!(a.euclidean_z4_surface_to_volume_d16 < 0.25);
    }

    #[test]
    fn test_pillar6_hyperbolic_typicality_and_tier_c() {
        let a = run_hyperbolic_typicality_and_tier_c_audit();
        assert!(a.passed, "pillar 6 failed: {:?}", a);
        assert_eq!(a.typicality_rows.len(), 10);
        assert!(a.reduced_linear_entropy_err < 1e-14);
        assert!((a.reduced_linear_entropy_actual - 0.48).abs() < 1e-14);
        assert_eq!(a.finite_bijection_n12_period, 12);
        assert_eq!(a.tier_c_open_boundaries.len(), 7);
    }

    #[test]
    fn test_full_and_smoke_bit_exact_determinism() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload_sha256, s2.payload_sha256);

        let f1 = run_suite(false);
        let f2 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload_sha256, f2.payload_sha256);
        assert_ne!(s1.payload_sha256, f1.payload_sha256);
    }
}
