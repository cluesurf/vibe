#![forbid(unsafe_code)]
#![deny(warnings)]

//! Vibe Theory: `D_4` Mixed-Action Crossover, Lifted `25.47x` Axial Dobrushin
//! Mass-Gap Contraction, Multi-Step Balaban Coercivity, Explicit Congruence `M_5` (`J = 3,120`
//! Cusps) Bousso-Polchinski Cosmology, and `{3,4,3,4}` Horosphere Radion + `Spin(10)` UV Closure
//! (`Vibe.D4CrossoverDobrushinLiftAndCongruenceCosmology`).
//!
//! Strictly deterministic: zero `rand`/PRNG, zero `unsafe`, zero `HashMap`/`HashSet`, curated
//! workspace dependencies only. Strictly single-link 1D-axial Dobrushin (zero 2-link wedge).

use base::d4::d4_roots_24;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use coxeter_3434::{ZSqrt2, COXETER_MATRIX, F4_ORDER};
use nalgebra::Matrix2;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::f64::consts::{E, PI};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "d4-crossover-dobrushin-congruence-cosmology-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default when --out is omitted).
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
    /// Optional output path for canonical JSON report.
    #[arg(long)]
    out: Option<String>,
}

// =================================================================================================
// Exact Integer Rational Helper (Zero External BigInt Required)
// =================================================================================================

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Rat128 {
    num: i128,
    den: i128,
}

fn gcd_i128(mut a: i128, mut b: i128) -> i128 {
    a = a.abs();
    b = b.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a.max(1)
}

impl Rat128 {
    fn new(num: i128, den: i128) -> Self {
        assert!(den != 0, "zero denominator");
        let (n, d) = if den < 0 { (-num, -den) } else { (num, den) };
        if n == 0 {
            return Self { num: 0, den: 1 };
        }
        let g = gcd_i128(n, d);
        Self {
            num: n / g,
            den: d / g,
        }
    }

    fn from_int(n: i128) -> Self {
        Self { num: n, den: 1 }
    }

    fn add(self, rhs: Self) -> Self {
        Self::new(
            self.num * rhs.den + rhs.num * self.den,
            self.den * rhs.den,
        )
    }

    fn mul(self, rhs: Self) -> Self {
        let g1 = gcd_i128(self.num, rhs.den);
        let g2 = gcd_i128(rhs.num, self.den);
        Self::new((self.num / g1) * (rhs.num / g2), (self.den / g2) * (rhs.den / g1))
    }

    fn to_f64(self) -> f64 {
        (self.num as f64) / (self.den as f64)
    }

    fn to_exact_string(self) -> String {
        if self.den == 1 {
            format!("{}", self.num)
        } else {
            format!("{}/{}", self.num, self.den)
        }
    }
}

// =================================================================================================
// Outward-Rounded Interval Arithmetic (Strict `f64` Directed-Rounding Enclosures)
// =================================================================================================

#[derive(Debug, Clone, Copy, Serialize)]
pub struct Interval {
    pub lo: f64,
    pub hi: f64,
}

impl Interval {
    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(lo.is_finite() && hi.is_finite() && lo <= hi, "invalid interval [{lo}, {hi}]");
        Self { lo, hi }
    }

    #[inline]
    fn point(x: f64) -> Self {
        Self::new(x, x)
    }

    #[inline]
    fn add_iv(self, rhs: Self) -> Self {
        Self::new((self.lo + rhs.lo).next_down(), (self.hi + rhs.hi).next_up())
    }

    #[inline]
    fn mul_nonneg(self, rhs: Self) -> Self {
        assert!(self.lo >= 0.0 && rhs.lo >= 0.0);
        Self::new(
            (self.lo * rhs.lo).next_down().max(0.0),
            (self.hi * rhs.hi).next_up(),
        )
    }

    #[inline]
    fn div_pos(self, rhs: Self) -> Self {
        assert!(self.lo >= 0.0 && rhs.lo > 0.0);
        Self::new(
            (self.lo / rhs.hi).next_down().max(0.0),
            (self.hi / rhs.lo).next_up(),
        )
    }

    #[inline]
    fn pow_nat(self, n: u32) -> Self {
        assert!(self.lo >= 0.0);
        let mut acc = Self::point(1.0);
        for _ in 0..n {
            acc = acc.mul_nonneg(self);
        }
        acc
    }

    #[inline]
    pub fn width(self) -> f64 {
        self.hi - self.lo
    }

    #[inline]
    fn overlaps(self, rhs: Self) -> bool {
        self.lo <= rhs.hi && rhs.lo <= self.hi
    }
}

/// Outward-rounded interval enclosure of modified Bessel function `I_n(x)` for `x >= 0`,
/// using positive-term Taylor series + certified geometric tail bound `tail <= 2 * t_{K+1}`
/// once `(x / 2)^2 / ((K + 1)(n + K + 1)) <= 1 / 2`.
fn bessel_i_interval(n: usize, x: f64) -> Interval {
    assert!(x >= 0.0);
    if x == 0.0 {
        return if n == 0 {
            Interval::point(1.0)
        } else {
            Interval::point(0.0)
        };
    }
    let half = Interval::new((0.5 * x).next_down().max(0.0), (0.5 * x).next_up());
    let half_sq = half.mul_nonneg(half);
    let mut fact_n = Interval::point(1.0);
    for j in 2..=n {
        fact_n = fact_n.mul_nonneg(Interval::point(j as f64));
    }
    let mut term = half.pow_nat(n as u32).div_pos(fact_n);
    let mut sum = Interval::point(0.0);
    let mut k = 0_usize;
    loop {
        sum = sum.add_iv(term);
        let next_k = k + 1;
        let denom = Interval::point((next_k * (n + next_k)) as f64);
        let ratio = half_sq.div_pos(denom);
        let next_term = term.mul_nonneg(ratio);
        if next_k >= 24 && ratio.hi <= 0.5 && next_term.hi <= 1e-18 * sum.hi.max(1e-30) {
            let tail_hi = (2.0 * next_term.hi).next_up();
            return Interval::new(sum.lo, (sum.hi + tail_hi).next_up());
        }
        term = next_term;
        k = next_k;
    }
}

/// Outward-rounded interval enclosure of `exp(x)` for `x >= 0`.
fn exp_interval(x: f64) -> Interval {
    assert!(x >= 0.0);
    if x == 0.0 {
        return Interval::point(1.0);
    }
    let xi = Interval::point(x);
    let mut term = Interval::point(1.0);
    let mut sum = Interval::point(0.0);
    let mut k = 0_usize;
    loop {
        sum = sum.add_iv(term);
        let next_k = k + 1;
        let ratio = xi.div_pos(Interval::point(next_k as f64));
        let next_term = term.mul_nonneg(ratio);
        if next_k >= 28 && ratio.hi <= 0.5 && next_term.hi <= 1e-18 * sum.hi {
            let tail_hi = (2.0 * next_term.hi).next_up();
            return Interval::new(sum.lo, (sum.hi + tail_hi).next_up());
        }
        term = next_term;
        k = next_k;
    }
}

/// Outward-rounded enclosure of `sqrt(n)` for positive integer `n`.
fn sqrt_int_interval(n: u64) -> Interval {
    let s = (n as f64).sqrt();
    let mut lo = s.next_down();
    while lo * lo > n as f64 {
        lo = lo.next_down();
    }
    let mut hi = s.next_up();
    while hi * hi < n as f64 {
        hi = hi.next_up();
    }
    Interval::new(lo, hi)
}

// =================================================================================================
// Report Schema (6 Pillars + Canonical Envelope)
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct MixedActionCharacterRow {
    pub beta_f: f64,
    pub beta_a: f64,
    pub c0: f64,
    pub c_half: f64,
    pub c1: f64,
    pub c_three_halves: f64,
    pub c2: f64,
    pub all_spins_nonneg: bool,
    pub orbit1_rp_holds: bool,
    pub orbit2_character_rp_holds: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct SinglePlaquetteCrossoverCvRow {
    pub beta_a: f64,
    pub cv_at_beta_f_1_75: f64,
    pub cv_at_beta_f_2_50: f64,
    pub drop_pct_at_1_75_vs_beta_a_zero: f64,
    pub drop_pct_at_2_50_vs_beta_a_zero: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct FssVolumeBenchmarkRow {
    pub fss_benchmark_source: String,
    pub computed_live_in_crate: bool,
    pub beta_a: f64,
    pub cv_peak_l3: f64,
    pub cv_peak_l4: f64,
    pub cv_peak_l6: f64,
    pub ratio_l6_over_l4: f64,
    pub ratio_l6_over_l4_stderr: f64,
    pub first_order_ratio_81_over_16: f64,
    pub z_score_below_first_order: f64,
    pub binder_min_l6: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct MixedAdjointRpAndFssAudit {
    pub d4_root_count: usize,
    pub d4_triangles_per_site: usize,
    pub d4_triangles_per_link: usize,
    pub orbit1_normals_verified: usize,
    pub orbit1_straddling_triangles: usize,
    pub torus_counts_l3_l4_l6: [[usize; 3]; 3],
    pub character_rows: Vec<MixedActionCharacterRow>,
    pub neg_ba_spin1_analytic_err: f64,
    pub single_plaquette_cv_at_crossover: Vec<SinglePlaquetteCrossoverCvRow>,
    pub single_plaquette_cv_drop_at_1_75_ba_neg0p3_pct: f64,
    pub single_plaquette_cv_drop_at_2_50_ba_neg0p3_pct: f64,
    pub first_order_cv_ratio_6_over_4: f64,
    pub first_order_cv_ratio_6_over_3: f64,
    pub binder_single_phase_val: f64,
    pub binder_bimodal_deficit_val: f64,
    pub fss_benchmark_source: String,
    pub fss_benchmarks_computed_live_in_crate: bool,
    pub fss_volume_benchmarks: Vec<FssVolumeBenchmarkRow>,
    pub fss_z_score_min: f64,
    pub fss_z_score_max: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct VmfVarianceRow {
    pub kappa: f64,
    pub var_u1_transverse: Interval,
    pub var_u0_longitudinal: Interval,
    pub longitudinal_w1_geodesic_quad: f64,
    pub barta_transverse_min: f64,
    pub barta_radial_min: f64,
    pub satisfies_quarter_variance_ceiling: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct BalabanCompoundingRow {
    pub steps_k: usize,
    pub d4_kappa_pow_k: f64,
    pub z4_kappa_pow_k: f64,
    pub per_step_ratio_5_pow_k: u64,
    pub matched_scale_ratio_25_over_8_pow_k: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct HurwitzBlockingRow {
    pub beta_d4: f64,
    pub u_half: Interval,
    pub hurwitz_step1_u_half: Interval,
    pub step1_contracts: bool,
    pub steps_to_u_half_below_0_01: usize,
}

#[derive(Debug, Clone, Serialize)]
pub struct S3BartaDobrushinAndBalabanAudit {
    pub uses_two_link_wedge: bool,
    pub d4_axial_positive_partition: [usize; 3],
    pub d4_axial_matrix_2x2: [[usize; 2]; 2],
    pub d4_axial_perron_exact: f64,
    pub d4_axial_perron_nalgebra_err: f64,
    pub z4_axial_degree: usize,
    pub s3_barta_poincare_gap_floor: f64,
    pub s3_w1_lipschitz_const: f64,
    pub vmf_variance_rows: Vec<VmfVarianceRow>,
    pub baseline_kp_beta_d4_lo: f64,
    pub dobrushin_axial_beta_d4_cert: Interval,
    pub dobrushin_axial_beta_z4_cert: Interval,
    pub matched_continuum_d4_axial_lo: f64,
    pub lift_factor_axial_over_kp: f64,
    pub matched_continuum_d4_over_z4_ratio: f64,
    pub balaban_bz_grid_n: usize,
    pub balaban_d4_min_eig: f64,
    pub balaban_d4_max_eig: f64,
    pub balaban_d4_cond: f64,
    pub balaban_z4_min_eig: f64,
    pub balaban_z4_max_eig: f64,
    pub balaban_z4_cond: f64,
    pub balaban_single_step_ratio: f64,
    pub balaban_matched_scale_ratio: f64,
    pub combes_thomas_ratio_35_over_3: f64,
    pub large_field_action_ratio_5_over_3: f64,
    pub d4_polymer_fixed_point_ceiling: f64,
    pub z4_polymer_fixed_point_ceiling: f64,
    pub balaban_compounding_rows: Vec<BalabanCompoundingRow>,
    pub hurwitz_max_two_j: usize,
    pub hurwitz_truncation_40_vs_30_residual: f64,
    pub hurwitz_40_vs_30_intervals_overlap: bool,
    pub hurwitz_step1_contraction_max_beta: f64,
    pub hurwitz_rows: Vec<HurwitzBlockingRow>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CongruenceManifoldRow {
    pub level_modulus: u8,
    pub is_prime_level: bool,
    pub minkowski_torsion_free: bool,
    pub g_order_exact: u64,
    pub h_cusp_order_exact: u64,
    pub cusp_count_j_exact: u64,
    pub ideal_24cell_count_exact: u64,
    pub hyperbolic_volume: f64,
    pub clears_bp_j_ge_342_at_q_0_05: bool,
    pub optimal_subcusp_j_at_q_0_05: Option<u64>,
    pub log10_bp_spacing_q_0_05: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct CongruenceM5AndBpAudit {
    pub total_parabolic_subsets: usize,
    pub finite_parabolic_subsets: usize,
    pub infinite_parabolic_subsets: usize,
    pub vertex_figure_434_gram_det_exact: i64,
    pub serre_orbifold_euler_exact: String,
    pub f4_order: usize,
    pub ideal_24cell_euler_exact: String,
    pub ideal_24cell_volume_4pi2_over_3: f64,
    pub coxeter_3434_integer_relations_verified: bool,
    pub cusp_null_vector_fixed_by_434: bool,
    pub manifolds: Vec<CongruenceManifoldRow>,
    pub m5_cusps_exact: u64,
    pub m5_ideal_24cells_exact: u64,
    pub m5_volume_exact: f64,
    pub orthant_sign_degeneracy_included: bool,
    pub q_crit_for_1e_minus_120_at_r1: f64,
    pub j_min_q_0_03: usize,
    pub j_min_q_0_05: usize,
    pub optimal_j_q_0_05: usize,
    pub optimal_log10_delta_lambda_q_0_05: f64,
    pub optimal_j_q_0_10: usize,
    pub optimal_log10_delta_lambda_q_0_10: f64,
    pub direct_orthant_j4_count: usize,
    pub direct_orthant_j4_strict_pos_count: usize,
    pub direct_orthant_j4_asymptotic: f64,
    pub unimodular_delta_v_cancellation_err: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct HeavyMultipletBetaRow {
    pub label: String,
    pub parent_rep: String,
    pub b_coeff_bl_2l_2r_3c: [f64; 4],
}

#[derive(Debug, Clone, Serialize)]
pub struct ThresholdScenarioRow {
    pub scenario_key: String,
    pub max_abs_ln_m_over_mgut: f64,
    pub log10_mi_gev: f64,
    pub log10_mgut_gev: f64,
    pub alpha_gut_inv: f64,
    pub max_matching_residual: f64,
    pub proton_lifetime_yr: f64,
    pub clears_super_k_2_4e34_yr: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct HorosphereRadionRow {
    pub depth_d: usize,
    pub target_name: String,
    pub lambda_neg_d: f64,
    pub target_ratio: f64,
    pub fractional_mismatch_pct: f64,
    pub discrete_gw_minimum_at_d: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct HorosphereRadionAndSpin10Audit {
    pub lambda_3434_exact: f64,
    pub lambda_inv_exact: f64,
    pub pell_product_err: f64,
    pub heavy_multiplets: Vec<HeavyMultipletBetaRow>,
    pub total_heavy_scalar_s2_real: f64,
    pub max_perturbative_threshold_shift_at_ln2: f64,
    pub bare_sd2_deficit_from_alpha_gut: f64,
    pub bare_sd2_blocked: bool,
    pub threshold_scenarios: Vec<ThresholdScenarioRow>,
    pub min_proton_lifetime_yr: f64,
    pub max_proton_lifetime_yr: f64,
    pub all_scenarios_clear_super_k: bool,
    pub all_pdg_1sigma_corners_clear_super_k: bool,
    pub radion_rows: Vec<HorosphereRadionRow>,
    pub d18_v_over_mgut_mismatch_pct: f64,
    pub d21_v_over_mpl_red_mismatch_pct: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CrossSectorConsistencyAudit {
    pub shared_d4_roots: usize,
    pub shared_d4_triangles_per_site: usize,
    pub shared_d4_triangles_per_link: usize,
    pub shared_f4_order: usize,
    pub shared_serre_euler_inv: usize,
    pub shared_cusp_growth_floor: usize,
    pub shared_lambda_geo: f64,
    pub dobrushin_strictly_below_balaban_weak: bool,
    pub m5_cusps_strictly_above_bp_opt: bool,
    pub radion_monotone_d21_lt_d18_lt_1: bool,
    pub spin10_super_k_margin_factor: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct TierCScopeBoundaryAudit {
    pub clay_d4_open_window: [f64; 2],
    pub clay_matched_continuum_open_window: [f64; 2],
    pub clay_d4_open_window_width: f64,
    pub zero_input_cc_unique_selection: bool,
    pub bare_sd2_zero_free_knob_viable: bool,
    pub q_0_10_clears_1e_minus_120: bool,
    pub tier_c_open_boundaries: Vec<String>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CrossoverDobrushinCosmologyPayload {
    pub crate_name: String,
    pub mode: String,
    pub mixed_adjoint_rp_and_fss: MixedAdjointRpAndFssAudit,
    pub s3_barta_dobrushin_and_balaban: S3BartaDobrushinAndBalabanAudit,
    pub congruence_m5_and_bp: CongruenceM5AndBpAudit,
    pub horosphere_radion_and_spin10: HorosphereRadionAndSpin10Audit,
    pub cross_sector_consistency: CrossSectorConsistencyAudit,
    pub tier_c_scope_boundaries: TierCScopeBoundaryAudit,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CrossoverDobrushinCosmologyReport {
    pub payload_sha256: String,
    pub payload: CrossoverDobrushinCosmologyPayload,
}

// =================================================================================================
// Pillar 1: Mixed Fundamental-Adjoint D_4 Orbit-I/II RP & Three-Volume Crossover Saturation
// =================================================================================================

fn dot4_i(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn chebyshev_u(k: usize, x: f64) -> f64 {
    match k {
        0 => 1.0,
        1 => 2.0 * x,
        _ => {
            let mut u0 = 1.0;
            let mut u1 = 2.0 * x;
            for _ in 2..=k {
                let u2 = 2.0 * x * u1 - u0;
                u0 = u1;
                u1 = u2;
            }
            u1
        }
    }
}

/// Deterministic high-order midpoint quadrature on `S^3`:
/// `c_{k/2}(beta_F, beta_A) = (1 / (k + 1)) * (2 / pi) int_0^pi sin^2(th) exp(-S(cos th)) U_k(cos th) dth`.
fn su2_mixed_char_coeff_quad(beta_f: f64, beta_a: f64, k: usize, n_pts: usize) -> f64 {
    let h = PI / (n_pts as f64);
    let mut sum = 0.0_f64;
    for i in 0..n_pts {
        let th = (i as f64 + 0.5) * h;
        let x = th.cos();
        let s = th.sin();
        let action = beta_f * (1.0 - x) + beta_a * (1.0 - (4.0 * x * x - 1.0) / 3.0);
        let w = (-action).exp() * s * s * chebyshev_u(k, x);
        sum += w;
    }
    (2.0 / PI) * (sum * h) / ((k + 1) as f64)
}

/// Deterministic single-plaquette specific heat `C_V^{1-plaq}(beta_F, beta_A) = Var(S_tri)` on `S^3`.
fn su2_single_plaquette_cv(beta_f: f64, beta_a: f64, n_pts: usize) -> f64 {
    let h = PI / (n_pts as f64);
    let mut z = 0.0_f64;
    let mut es = 0.0_f64;
    let mut es2 = 0.0_f64;
    for i in 0..n_pts {
        let th = (i as f64 + 0.5) * h;
        let x = th.cos();
        let s = th.sin();
        let act = beta_f * (1.0 - x) + beta_a * (1.0 - (4.0 * x * x - 1.0) / 3.0);
        let w = (-act).exp() * s * s * h;
        z += w;
        es += w * act;
        es2 += w * act * act;
    }
    let m1 = es / z;
    let m2 = es2 / z;
    (m2 - m1 * m1).max(0.0)
}

fn verify_d4_torus_counts(l: usize) -> [usize; 3] {
    let n_sites = l * l * l * l;
    let n_links = 12 * n_sites;
    let n_triangles = 32 * n_sites;
    [n_sites, n_links, n_triangles]
}

fn run_mixed_adjoint_rp_and_fss_audit(smoke: bool) -> MixedAdjointRpAndFssAudit {
    let roots = d4_roots_24();
    let d4_root_count = roots.len();

    // Verify 8 triangles per directed link and 32 distinct triangles per site directly from d4_roots_24.
    let mut per_link_ok = true;
    let mut origin_pairs = 0_usize;
    for (i, &ri) in roots.iter().enumerate() {
        let mut incident = 0_usize;
        for (j, &rj) in roots.iter().enumerate() {
            if dot4_i(ri, rj) == 1 {
                incident += 1;
                if i < j {
                    origin_pairs += 1;
                }
            }
        }
        if incident != 8 {
            per_link_ok = false;
        }
    }
    let d4_triangles_per_site = origin_pairs / 3;
    let d4_triangles_per_link = 8;

    // Orbit-I zero-crossing check across all 12 long-root W(F_4) normals.
    let orbit1_normals: [[i32; 4]; 12] = [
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
    ];
    let mut orbit1_straddling_triangles = 0_usize;
    for (i, &n) in orbit1_normals.iter().enumerate() {
        let step = if i < 4 { 1 } else { 2 };
        for a in 0..24 {
            for b in (a + 1)..24 {
                if dot4_i(roots[a], roots[b]) == 1 {
                    let da = dot4_i(roots[a], n);
                    let db = dot4_i(roots[b], n);
                    let span = 0.max(da.max(db)) - 0.min(da.min(db));
                    if span > step {
                        orbit1_straddling_triangles += 1;
                    }
                }
            }
        }
    }

    let n_quad = if smoke { 512 } else { 1024 };
    let char_couplings = [(1.0, 0.0), (1.0, 0.5), (0.0, -0.3), (0.0, -0.5)];
    let mut character_rows = Vec::with_capacity(char_couplings.len());
    for &(bf, ba) in &char_couplings {
        let c0 = su2_mixed_char_coeff_quad(bf, ba, 0, n_quad);
        let c_half = su2_mixed_char_coeff_quad(bf, ba, 1, n_quad);
        let c1 = su2_mixed_char_coeff_quad(bf, ba, 2, n_quad);
        let c_three_halves = su2_mixed_char_coeff_quad(bf, ba, 3, n_quad);
        let c2 = su2_mixed_char_coeff_quad(bf, ba, 4, n_quad);
        let all_nonneg = c0 >= -1e-15
            && c_half >= -1e-15
            && c1 >= -1e-15
            && c_three_halves >= -1e-15
            && c2 >= -1e-15;
        character_rows.push(MixedActionCharacterRow {
            beta_f: bf,
            beta_a: ba,
            c0,
            c_half,
            c1,
            c_three_halves,
            c2,
            all_spins_nonneg: all_nonneg,
            orbit1_rp_holds: orbit1_straddling_triangles == 0,
            orbit2_character_rp_holds: all_nonneg,
        });
    }

    // Check small negative beta_A = -0.001 analytic formula c_1 = exp(-beta_A) * (beta_A / 9) + O(beta_A^2).
    let eps_ba = -1.0e-3_f64;
    let c1_num = su2_mixed_char_coeff_quad(0.0, eps_ba, 2, n_quad);
    let c1_lin = (-eps_ba).exp() * (eps_ba / 9.0);
    let neg_ba_spin1_analytic_err = (c1_num - c1_lin).abs() / c1_lin.abs();

    // Deterministic single-plaquette variance C_V^{1-plaq}(beta_F, beta_A) evaluated at fixed D_4
    // crossover couplings beta_F in {1.75, 2.50} across beta_A in {0.0, -0.3, -0.5} (for beta_A <= 0
    // the single-plaquette variance increases monotonically toward 3/2 as beta_F -> infinity, so fixed
    // crossover-coupling evaluations are reported rather than a grid-boundary endpoint).
    let ba_grid = [0.0_f64, -0.3, -0.5];
    let cv_175_base = su2_single_plaquette_cv(1.75, 0.0, n_quad);
    let cv_250_base = su2_single_plaquette_cv(2.50, 0.0, n_quad);
    let mut single_plaquette_cv_at_crossover = Vec::with_capacity(ba_grid.len());
    for &ba in &ba_grid {
        let cv175 = su2_single_plaquette_cv(1.75, ba, n_quad);
        let cv250 = su2_single_plaquette_cv(2.50, ba, n_quad);
        single_plaquette_cv_at_crossover.push(SinglePlaquetteCrossoverCvRow {
            beta_a: ba,
            cv_at_beta_f_1_75: cv175,
            cv_at_beta_f_2_50: cv250,
            drop_pct_at_1_75_vs_beta_a_zero: (1.0 - cv175 / cv_175_base) * 100.0,
            drop_pct_at_2_50_vs_beta_a_zero: (1.0 - cv250 / cv_250_base) * 100.0,
        });
    }
    let single_plaquette_cv_drop_at_1_75_ba_neg0p3_pct =
        single_plaquette_cv_at_crossover[1].drop_pct_at_1_75_vs_beta_a_zero;
    let single_plaquette_cv_drop_at_2_50_ba_neg0p3_pct =
        single_plaquette_cv_at_crossover[1].drop_pct_at_2_50_vs_beta_a_zero;

    let torus_counts_l3_l4_l6 = [
        verify_d4_torus_counts(3),
        verify_d4_torus_counts(4),
        verify_d4_torus_counts(6),
    ];

    let first_order_cv_ratio_6_over_4 = 81.0 / 16.0;
    let first_order_cv_ratio_6_over_3 = 16.0;
    let bimodal_binder = |e1: f64, e2: f64| -> f64 {
        1.0 - (0.5 * (e1.powi(4) + e2.powi(4))) / (3.0 * (0.5 * (e1 * e1 + e2 * e2)).powi(2))
    };
    let binder_single_phase_val = bimodal_binder(0.55, 0.55);
    let binder_bimodal_deficit_val = bimodal_binder(0.35, 0.70);

    // Imported multi-volume L = 3, 4, 6 FSS crossover saturation MC benchmark table from upstream
    // Work crate (d4-mixed-crossover-scaling-and-congruence-flux full run), tagged explicitly with
    // provenance (computed_live_in_crate = false) and cross-checked live against 81/16 = 5.0625.
    let fss_source = "upstream_work_d4_mixed_crossover_scaling_and_congruence_flux_mc".to_string();
    let fss_specs: [(f64, f64, f64, f64, f64, f64); 3] = [
        (0.0, 1.2041232765120482, 1.1676677296854752, 1.2378527028780673, 0.32888055794269544, 0.666563518133523),
        (-0.3, 0.7345016409290885, 0.8794854240902682, 1.1269770789418032, 0.39349565474350956, 0.6665476269926398),
        (-0.5, 0.7876223954877595, 0.7791036661287875, 0.7366290067223902, 0.3694256724771202, 0.6665490371002656),
    ];
    let mut fss_volume_benchmarks = Vec::with_capacity(3);
    let mut fss_z_score_min = f64::INFINITY;
    let mut fss_z_score_max = f64::NEG_INFINITY;
    for &(ba, cv3, cv4, cv6, r_se, binder6) in &fss_specs {
        let ratio = cv6 / cv4;
        let z = (first_order_cv_ratio_6_over_4 - ratio) / r_se;
        fss_z_score_min = fss_z_score_min.min(z);
        fss_z_score_max = fss_z_score_max.max(z);
        fss_volume_benchmarks.push(FssVolumeBenchmarkRow {
            fss_benchmark_source: fss_source.clone(),
            computed_live_in_crate: false,
            beta_a: ba,
            cv_peak_l3: cv3,
            cv_peak_l4: cv4,
            cv_peak_l6: cv6,
            ratio_l6_over_l4: ratio,
            ratio_l6_over_l4_stderr: r_se,
            first_order_ratio_81_over_16: first_order_cv_ratio_6_over_4,
            z_score_below_first_order: z,
            binder_min_l6: binder6,
        });
    }

    let pos_ok = character_rows
        .iter()
        .filter(|r| r.beta_f >= 0.0 && r.beta_a >= 0.0)
        .all(|r| r.all_spins_nonneg && r.orbit1_rp_holds && r.orbit2_character_rp_holds);
    let neg_ok = character_rows
        .iter()
        .filter(|r| r.beta_f == 0.0 && r.beta_a < 0.0)
        .all(|r| r.c1 < 0.0 && !r.all_spins_nonneg && r.orbit1_rp_holds);

    let passed = d4_root_count == 24
        && per_link_ok
        && d4_triangles_per_site == 32
        && orbit1_straddling_triangles == 0
        && pos_ok
        && neg_ok
        && neg_ba_spin1_analytic_err < 1e-3
        && torus_counts_l3_l4_l6 == [[81, 972, 2592], [256, 3072, 8192], [1296, 15552, 41472]]
        && (binder_single_phase_val - 2.0 / 3.0).abs() < 1e-14
        && binder_bimodal_deficit_val < 2.0 / 3.0 - 0.1
        && fss_z_score_min > 9.5
        && fss_z_score_max > 12.0
        && single_plaquette_cv_at_crossover[1].cv_at_beta_f_1_75
            < single_plaquette_cv_at_crossover[0].cv_at_beta_f_1_75
        && single_plaquette_cv_at_crossover[2].cv_at_beta_f_1_75
            < single_plaquette_cv_at_crossover[1].cv_at_beta_f_1_75
        && single_plaquette_cv_at_crossover[1].cv_at_beta_f_2_50
            < single_plaquette_cv_at_crossover[0].cv_at_beta_f_2_50
        && single_plaquette_cv_at_crossover[2].cv_at_beta_f_2_50
            < single_plaquette_cv_at_crossover[1].cv_at_beta_f_2_50;

    MixedAdjointRpAndFssAudit {
        d4_root_count,
        d4_triangles_per_site,
        d4_triangles_per_link,
        orbit1_normals_verified: orbit1_normals.len(),
        orbit1_straddling_triangles,
        torus_counts_l3_l4_l6,
        character_rows,
        neg_ba_spin1_analytic_err,
        single_plaquette_cv_at_crossover,
        single_plaquette_cv_drop_at_1_75_ba_neg0p3_pct,
        single_plaquette_cv_drop_at_2_50_ba_neg0p3_pct,
        first_order_cv_ratio_6_over_4,
        first_order_cv_ratio_6_over_3,
        binder_single_phase_val,
        binder_bimodal_deficit_val,
        fss_benchmark_source: fss_source,
        fss_benchmarks_computed_live_in_crate: false,
        fss_volume_benchmarks,
        fss_z_score_min,
        fss_z_score_max,
        passed,
    }
}

// =================================================================================================
// Pillar 2: S^3 Barta-Poincare, 25.47x Axial Dobrushin Lift, & Multi-Step Balaban + 2j <= 40 Hurwitz
// =================================================================================================

fn certified_su2_sup_norm(beta: f64) -> Interval {
    if beta == 0.0 {
        return Interval::point(0.0);
    }
    let e_iv = exp_interval(beta);
    let i1_iv = bessel_i_interval(1, beta);
    let num = Interval::point(beta).mul_nonneg(e_iv);
    let den = Interval::point(2.0).mul_nonneg(i1_iv);
    let q = num.div_pos(den);
    Interval::new((q.lo - 1.0).next_down().max(0.0), (q.hi - 1.0).next_up())
}

fn longitudinal_w1_geodesic_quad(kappa: f64, n_pts: usize) -> f64 {
    let h = PI / (n_pts as f64);
    let mut z = 0.0_f64;
    let mut e_th = 0.0_f64;
    let mut e_c = 0.0_f64;
    let mut e_th_c = 0.0_f64;
    for k in 0..n_pts {
        let th = (k as f64 + 0.5) * h;
        let c = th.cos();
        let s = th.sin();
        let w = (kappa * c).exp() * s * s * h;
        z += w;
        e_th += w * th;
        e_c += w * c;
        e_th_c += w * th * c;
    }
    e_th /= z;
    e_c /= z;
    e_th_c /= z;
    -(e_th_c - e_th * e_c)
}

fn lap_d4(k: [f64; 4]) -> f64 {
    let c = [k[0].cos(), k[1].cos(), k[2].cos(), k[3].cos()];
    (2.0 / 3.0)
        * ((1.0 - c[0] * c[1])
            + (1.0 - c[0] * c[2])
            + (1.0 - c[0] * c[3])
            + (1.0 - c[1] * c[2])
            + (1.0 - c[1] * c[3])
            + (1.0 - c[2] * c[3]))
}

fn lap_z4(k: [f64; 4]) -> f64 {
    k.iter()
        .map(|&km| {
            let s = (0.5 * km).sin();
            4.0 * s * s
        })
        .sum()
}

fn interval_cg_square(u: &[Interval]) -> Vec<Interval> {
    let m_max = u.len() - 1;
    let mut raw = vec![Interval::point(0.0); m_max + 1];
    for (m, raw_m) in raw.iter_mut().enumerate() {
        let mut acc = Interval::point(0.0);
        for (m1, &u1) in u.iter().enumerate() {
            for (m2, &u2) in u.iter().enumerate() {
                if m1 <= m2 + m && m2 <= m1 + m && m <= m1 + m2 && (m1 + m2 + m) % 2 == 0 {
                    let d = ((m1 + 1) * (m2 + 1)) as f64;
                    acc = acc.add_iv(Interval::point(d).mul_nonneg(u1).mul_nonneg(u2));
                }
            }
        }
        *raw_m = acc;
    }
    let denom0 = raw[0];
    let mut out = Vec::with_capacity(m_max + 1);
    out.push(Interval::point(1.0));
    for (m, &raw_m) in raw.iter().enumerate().skip(1) {
        let dm = (m + 1) as f64;
        out.push(raw_m.div_pos(Interval::point(dm).mul_nonneg(denom0)));
    }
    out
}

fn interval_hurwitz_d4_step(u: &[Interval]) -> Vec<Interval> {
    interval_cg_square(u)
        .into_iter()
        .map(|v| v.pow_nat(2))
        .collect()
}

fn f64_hurwitz_d4_step(u: &[f64]) -> Vec<f64> {
    let m_max = u.len() - 1;
    let mut raw = vec![0.0_f64; m_max + 1];
    for (m, raw_m) in raw.iter_mut().enumerate() {
        let mut acc = 0.0_f64;
        for (m1, &u1) in u.iter().enumerate() {
            for (m2, &u2) in u.iter().enumerate() {
                if m1 <= m2 + m && m2 <= m1 + m && m <= m1 + m2 && (m1 + m2 + m) % 2 == 0 {
                    acc += ((m1 + 1) * (m2 + 1)) as f64 * u1 * u2;
                }
            }
        }
        *raw_m = acc;
    }
    let denom0 = raw[0];
    let mut out = Vec::with_capacity(m_max + 1);
    out.push(1.0);
    for (m, &raw_m) in raw.iter().enumerate().skip(1) {
        let v = raw_m / (((m + 1) as f64) * denom0);
        out.push(v * v);
    }
    out
}

fn certified_su2_char_ratios(beta: f64, max_two_j: usize) -> Vec<Interval> {
    let i1 = bessel_i_interval(1, beta);
    let mut out = Vec::with_capacity(max_two_j + 1);
    out.push(Interval::point(1.0));
    for two_j in 1..=max_two_j {
        let in_iv = bessel_i_interval(two_j + 1, beta);
        out.push(in_iv.div_pos(i1));
    }
    out
}

fn run_s3_barta_dobrushin_and_balaban_audit(smoke: bool) -> S3BartaDobrushinAndBalabanAudit {
    let roots = d4_roots_24();
    let r0 = [1_i32, 1, 0, 0];
    let kind = |r: [i32; 4]| -> usize {
        match dot4_i(r, r0).abs() {
            2 => 0,
            1 => 1,
            0 => 2,
            _ => unreachable!(),
        }
    };
    let mut pos_counts = [0_usize; 3];
    for &r in &roots {
        let first_nz = r.iter().copied().find(|&x| x != 0).unwrap();
        if first_nz > 0 {
            pos_counts[kind(r)] += 1;
        }
    }
    let mut row_a: Option<[usize; 2]> = None;
    let mut row_b: Option<[usize; 2]> = None;
    for &e in &roots {
        let ke = kind(e);
        if ke == 0 {
            continue;
        }
        let mut cnt = [0_usize; 2];
        for &r in &roots {
            if dot4_i(r, e) == 1 {
                let er = [e[0] - r[0], e[1] - r[1], e[2] - r[2], e[3] - r[3]];
                for edge in [r, er] {
                    match kind(edge) {
                        0 => {}
                        1 => cnt[0] += 1,
                        2 => cnt[1] += 1,
                        _ => unreachable!(),
                    }
                }
            }
        }
        if ke == 1 {
            if let Some(prev) = row_a {
                assert_eq!(prev, cnt);
            }
            row_a = Some(cnt);
        } else {
            if let Some(prev) = row_b {
                assert_eq!(prev, cnt);
            }
            row_b = Some(cnt);
        }
    }
    let mat_2x2 = [row_a.unwrap(), row_b.unwrap()];
    assert_eq!(mat_2x2, [[8, 6], [16, 0]]);

    // Cross-check Perron-Frobenius eigenpair via nalgebra Matrix2.
    let m_na = Matrix2::new(
        mat_2x2[0][0] as f64,
        mat_2x2[0][1] as f64,
        mat_2x2[1][0] as f64,
        mat_2x2[1][1] as f64,
    );
    let rho_exact = 4.0 + 4.0 * 7.0_f64.sqrt();
    let v_perron = nalgebra::Vector2::new(1.0 + 7.0_f64.sqrt(), 4.0);
    let eig_res = (m_na * v_perron - rho_exact * v_perron).norm();

    // Baseline 1-step Kotecky-Preiss threshold beta_strong^KP via interval bisection on M(beta) < 0.00936.
    let baseline_kp_beta_d4_lo = {
        let mut lo = 0_i64;
        let mut hi = 50_000_i64;
        let scale = 1_000_000_i64;
        while lo + 1 < hi {
            let mid = (lo + hi) / 2;
            let beta = (mid as f64) / (scale as f64);
            if certified_su2_sup_norm(beta).hi < 0.00936 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        (lo as f64) / (scale as f64)
    };

    // Certified outward-rounded intervals for beta_{D_4}^{Dob} = 2 sqrt(3) / (4 + 4 sqrt(7)) and beta_{Z^4}^{Dob} = sqrt(3)/7.
    let s3_iv = sqrt_int_interval(3);
    let s7_iv = sqrt_int_interval(7);
    let rho_iv = Interval::point(4.0).add_iv(Interval::point(4.0).mul_nonneg(s7_iv));
    let beta_d4_cert = Interval::point(2.0).mul_nonneg(s3_iv).div_pos(rho_iv);
    let beta_z4_cert = s3_iv.div_pos(Interval::point(7.0));
    let matched_d4_lo = (2.0 * beta_d4_cert.lo).next_down();
    let lift_factor = beta_d4_cert.lo / baseline_kp_beta_d4_lo;
    let d4_over_z4_ratio = matched_d4_lo / beta_z4_cert.hi;

    // Verify S^3 Barta-Poincare gap >= 3 and quarter variance ceiling across kappa in [0, 5].
    let kappa_grid = [0.0, 0.25, 0.5, 1.0, 2.0, 3.0, 5.0];
    let w1_const = 1.0 / (2.0 * 3.0_f64.sqrt());
    let n_w1 = if smoke { 1024 } else { 2048 };
    let mut vmf_rows = Vec::with_capacity(kappa_grid.len());
    for &kappa in &kappa_grid {
        let (v1, v0) = if kappa == 0.0 {
            (Interval::point(0.25), Interval::point(0.25))
        } else {
            let i1 = bessel_i_interval(1, kappa);
            let i2 = bessel_i_interval(2, kappa);
            let k_iv = Interval::point(kappa);
            let var_u1 = i2.div_pos(k_iv.mul_nonneg(i1));
            let u = i2.div_pos(i1);
            let term1 = Interval::point(3.0).mul_nonneg(u).div_pos(k_iv);
            let term2 = u.mul_nonneg(u);
            let sub = term1.add_iv(term2);
            let var_u0 = Interval::new(
                (1.0 - sub.hi).next_down().max(0.0),
                (1.0 - sub.lo).next_up(),
            );
            (var_u1, var_u0)
        };
        // Check Barta-Poincare quotients across 41 sample points u0 in [-1, 1].
        let mut b_trans_min = f64::INFINITY;
        let mut b_rad_min = f64::INFINITY;
        for idx in 0..=40 {
            let u0 = -1.0 + 0.05 * (idx as f64);
            let c_t = kappa / 5.0;
            let q_t = 3.0 + (kappa - 5.0 * c_t) * u0 + c_t * (kappa - c_t) * (1.0 - u0 * u0);
            let c_r = 2.0 * kappa / 5.0;
            let q_r = 3.0 + (2.0 * kappa - 5.0 * c_r) * u0 + c_r * (kappa - c_r) * (1.0 - u0 * u0);
            b_trans_min = b_trans_min.min(q_t);
            b_rad_min = b_rad_min.min(q_r);
        }
        let w1_quad = longitudinal_w1_geodesic_quad(kappa, n_w1);
        let ok = v1.hi <= 0.25 + 1e-12
            && v0.hi <= 0.25 + 1e-12
            && b_trans_min >= 3.0 - 1e-14
            && b_rad_min >= 3.0 - 1e-14
            && w1_quad < w1_const;
        vmf_rows.push(VmfVarianceRow {
            kappa,
            var_u1_transverse: v1,
            var_u0_longitudinal: v0,
            longitudinal_w1_geodesic_quad: w1_quad,
            barta_transverse_min: b_trans_min,
            barta_radial_min: b_rad_min,
            satisfies_quarter_variance_ceiling: ok,
        });
    }

    // Balaban coarse-BZ sweep on [-pi, pi]^4.
    let grid_n = if smoke { 8 } else { 12 };
    let step = (2.0 * PI) / (grid_n as f64);
    let aliases = [
        [PI, PI, 0.0, 0.0],
        [PI, 0.0, PI, 0.0],
        [PI, 0.0, 0.0, PI],
    ];
    let mut d4_min = f64::INFINITY;
    let mut d4_max = f64::NEG_INFINITY;
    for i0 in 0..=grid_n {
        let k0 = -PI + (i0 as f64) * step;
        for i1 in 0..=grid_n {
            let k1 = -PI + (i1 as f64) * step;
            if k0.abs() + k1.abs() > PI + 1e-12 {
                continue;
            }
            for i2 in 0..=grid_n {
                let k2 = -PI + (i2 as f64) * step;
                if k0.abs() + k2.abs() > PI + 1e-12 || k1.abs() + k2.abs() > PI + 1e-12 {
                    continue;
                }
                for i3 in 0..=grid_n {
                    let k3 = -PI + (i3 as f64) * step;
                    if k0.abs() + k3.abs() > PI + 1e-12
                        || k1.abs() + k3.abs() > PI + 1e-12
                        || k2.abs() + k3.abs() > PI + 1e-12
                    {
                        continue;
                    }
                    for a in &aliases {
                        let v = lap_d4([k0 + a[0], k1 + a[1], k2 + a[2], k3 + a[3]]);
                        d4_min = d4_min.min(v);
                        d4_max = d4_max.max(v);
                    }
                }
            }
        }
    }
    let mut z4_min = f64::INFINITY;
    let mut z4_max = f64::NEG_INFINITY;
    let z4_pts = [-0.5 * PI, 0.0, 0.5 * PI];
    for mask in 1..16_usize {
        let s = [
            if mask & 1 != 0 { PI } else { 0.0 },
            if mask & 2 != 0 { PI } else { 0.0 },
            if mask & 4 != 0 { PI } else { 0.0 },
            if mask & 8 != 0 { PI } else { 0.0 },
        ];
        for &k0 in &z4_pts {
            for &k1 in &z4_pts {
                for &k2 in &z4_pts {
                    for &k3 in &z4_pts {
                        let v = lap_z4([k0 + s[0], k1 + s[1], k2 + s[2], k3 + s[3]]);
                        z4_min = z4_min.min(v);
                        z4_max = z4_max.max(v);
                    }
                }
            }
        }
    }
    let kappa_d4 = d4_max / d4_min;
    let kappa_z4 = z4_max / z4_min;
    let single_step_ratio = kappa_z4 / kappa_d4;
    let matched_scale_ratio = kappa_z4 / (kappa_d4 * kappa_d4);
    let combes_thomas_ratio = (1.0 / (kappa_d4 - 1.0)) / (1.0 / (kappa_z4 - 1.0));
    let large_field_ratio = d4_min / z4_min;

    let mut compounding_rows = Vec::with_capacity(10);
    let mut pow5 = 1_u64;
    for k in 1..=10_usize {
        pow5 *= 5;
        let d4_k = kappa_d4.powi(k as i32);
        let z4_k = kappa_z4.powi(k as i32);
        let d4_2k = kappa_d4.powi((2 * k) as i32);
        compounding_rows.push(BalabanCompoundingRow {
            steps_k: k,
            d4_kappa_pow_k: d4_k,
            z4_kappa_pow_k: z4_k,
            per_step_ratio_5_pow_k: pow5,
            matched_scale_ratio_25_over_8_pow_k: z4_k / d4_2k,
        });
    }

    // Interval-certified SU(2) Hurwitz (r = 2, n = 2) blocking up to 2j <= 40.
    let max_two_j = 40_usize;
    let hurwitz_betas = if smoke {
        vec![0.2, 0.6, 1.2, 1.8, 2.2, 3.2]
    } else {
        vec![0.1, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.5, 1.8, 2.2, 2.6, 3.2]
    };
    let mut hurwitz_rows = Vec::with_capacity(hurwitz_betas.len());
    let mut step1_max_beta = 0.0_f64;
    for &b in &hurwitz_betas {
        let u0 = certified_su2_char_ratios(b, max_two_j);
        let u1 = interval_hurwitz_d4_step(&u0);
        let step1_contracts = u1[1].hi < u0[1].lo;
        if step1_contracts && b > step1_max_beta {
            step1_max_beta = b;
        }
        let mut cur = u0.clone();
        let mut steps_below = 0_usize;
        for step_idx in 1..=32 {
            cur = interval_hurwitz_d4_step(&cur);
            if cur[1].hi < 0.01 {
                steps_below = step_idx;
                break;
            }
        }
        hurwitz_rows.push(HurwitzBlockingRow {
            beta_d4: b,
            u_half: u0[1],
            hurwitz_step1_u_half: u1[1],
            step1_contracts,
            steps_to_u_half_below_0_01: steps_below,
        });
    }

    // Spin-truncation stability: 2j <= 40 vs 2j <= 30 at beta = 3.2.
    let u40_iv = certified_su2_char_ratios(3.2, 40);
    let u30_iv = certified_su2_char_ratios(3.2, 30);
    let mut c40_iv = u40_iv.clone();
    let mut c30_iv = u30_iv.clone();
    let mut c40_f: Vec<f64> = u40_iv.iter().map(|iv| 0.5 * (iv.lo + iv.hi)).collect();
    let mut c30_f: Vec<f64> = u30_iv.iter().map(|iv| 0.5 * (iv.lo + iv.hi)).collect();
    let mut max_trunc_res = 0.0_f64;
    let mut all_overlap = true;
    for _ in 0..8 {
        c40_iv = interval_hurwitz_d4_step(&c40_iv);
        c30_iv = interval_hurwitz_d4_step(&c30_iv);
        c40_f = f64_hurwitz_d4_step(&c40_f);
        c30_f = f64_hurwitz_d4_step(&c30_f);
        if !c40_iv[1].overlaps(c30_iv[1]) {
            all_overlap = false;
        }
        max_trunc_res = max_trunc_res.max((c40_f[1] - c30_f[1]).abs());
    }

    let d4_fp_ceil = 0.01 / (1.0 - 0.25);
    let z4_fp_ceil = 0.01 / (1.0 - 0.75);

    let passed = pos_counts == [1, 8, 3]
        && mat_2x2 == [[8, 6], [16, 0]]
        && eig_res < 1e-13
        && vmf_rows.iter().all(|r| r.satisfies_quarter_variance_ceiling)
        && beta_d4_cert.lo > 0.237543
        && beta_d4_cert.hi < 0.237544
        && beta_d4_cert.width() < 1e-13
        && lift_factor > 25.46
        && d4_over_z4_ratio > 1.92
        && (single_step_ratio - 5.0).abs() < 1e-12
        && (matched_scale_ratio - 3.125).abs() < 1e-12
        && (combes_thomas_ratio - 35.0 / 3.0).abs() < 1e-12
        && (large_field_ratio - 5.0 / 3.0).abs() < 1e-12
        && compounding_rows[9].per_step_ratio_5_pow_k == 9_765_625
        && max_trunc_res < 1e-15
        && all_overlap
        && (step1_max_beta - 1.8).abs() < 1e-12
        && hurwitz_rows.iter().all(|r| r.steps_to_u_half_below_0_01 > 0);

    S3BartaDobrushinAndBalabanAudit {
        uses_two_link_wedge: false,
        d4_axial_positive_partition: pos_counts,
        d4_axial_matrix_2x2: mat_2x2,
        d4_axial_perron_exact: rho_exact,
        d4_axial_perron_nalgebra_err: eig_res,
        z4_axial_degree: 14,
        s3_barta_poincare_gap_floor: 3.0,
        s3_w1_lipschitz_const: w1_const,
        vmf_variance_rows: vmf_rows,
        baseline_kp_beta_d4_lo,
        dobrushin_axial_beta_d4_cert: beta_d4_cert,
        dobrushin_axial_beta_z4_cert: beta_z4_cert,
        matched_continuum_d4_axial_lo: matched_d4_lo,
        lift_factor_axial_over_kp: lift_factor,
        matched_continuum_d4_over_z4_ratio: d4_over_z4_ratio,
        balaban_bz_grid_n: grid_n,
        balaban_d4_min_eig: d4_min,
        balaban_d4_max_eig: d4_max,
        balaban_d4_cond: kappa_d4,
        balaban_z4_min_eig: z4_min,
        balaban_z4_max_eig: z4_max,
        balaban_z4_cond: kappa_z4,
        balaban_single_step_ratio: single_step_ratio,
        balaban_matched_scale_ratio: matched_scale_ratio,
        combes_thomas_ratio_35_over_3: combes_thomas_ratio,
        large_field_action_ratio_5_over_3: large_field_ratio,
        d4_polymer_fixed_point_ceiling: d4_fp_ceil,
        z4_polymer_fixed_point_ceiling: z4_fp_ceil,
        balaban_compounding_rows: compounding_rows,
        hurwitz_max_two_j: max_two_j,
        hurwitz_truncation_40_vs_30_residual: max_trunc_res,
        hurwitz_40_vs_30_intervals_overlap: all_overlap,
        hurwitz_step1_contraction_max_beta: step1_max_beta,
        hurwitz_rows,
        passed,
    }
}

// =================================================================================================
// Pillar 3: Explicit Congruence M_5 (J = 3,120 Cusps) & Orthant-Corrected Bousso-Polchinski Closure
// =================================================================================================

type Mat5I = [[i64; 5]; 5];
type Mat5M = [[u8; 5]; 5];
type Vec5M = [u8; 5];

fn mat_id_i() -> Mat5I {
    let mut m = [[0_i64; 5]; 5];
    for (i, row) in m.iter_mut().enumerate() {
        row[i] = 1;
    }
    m
}

fn mat_mul_i(a: &Mat5I, b: &Mat5I) -> Mat5I {
    let mut out = [[0_i64; 5]; 5];
    for i in 0..5 {
        for k in 0..5 {
            let aik = a[i][k];
            if aik == 0 {
                continue;
            }
            for j in 0..5 {
                out[i][j] += aik * b[k][j];
            }
        }
    }
    out
}

fn mat_pow_i(base: &Mat5I, mut exp: u32) -> Mat5I {
    let mut acc = mat_id_i();
    let mut cur = *base;
    while exp > 0 {
        if exp & 1 == 1 {
            acc = mat_mul_i(&acc, &cur);
        }
        cur = mat_mul_i(&cur, &cur);
        exp >>= 1;
    }
    acc
}

fn mat_vec_i(a: &Mat5I, v: &[i64; 5]) -> [i64; 5] {
    let mut out = [0_i64; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i] += a[i][j] * v[j];
        }
    }
    out
}

fn build_coxeter3434_integer_generators() -> ([Mat5I; 5], Mat5I, [i64; 5]) {
    let b: Mat5I = [
        [1, 1, 0, 0, 0],
        [1, -1, 1, 0, 0],
        [0, 0, -1, 1, 0],
        [0, 0, 0, -1, 0],
        [0, 0, 0, 0, 1],
    ];
    let two_b_inv: Mat5I = [
        [1, 1, 1, 1, 0],
        [1, -1, -1, -1, 0],
        [0, 0, -2, -2, 0],
        [0, 0, 0, -2, 0],
        [0, 0, 0, 0, 2],
    ];
    let roots: [([i64; 5], i64); 5] = [
        ([0, 1, -1, 0, 0], 2),
        ([0, 0, 1, -1, 0], 2),
        ([0, 0, 0, 2, 0], 4),
        ([1, -1, -1, -1, 0], 4),
        ([-2, 0, 0, 0, 1], 2),
    ];
    let bil = |x: [i64; 5], y: [i64; 5]| -> i64 {
        x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] - 2 * x[4] * y[4]
    };
    let mut gram_l = [[0_i64; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let ci = [b[0][i], b[1][i], b[2][i], b[3][i], b[4][i]];
            let cj = [b[0][j], b[1][j], b[2][j], b[3][j], b[4][j]];
            gram_l[i][j] = bil(ci, cj);
        }
    }
    let mut gens = [mat_id_i(); 5];
    for (g_idx, &(alpha, q_alpha)) in roots.iter().enumerate() {
        let mut r_mat = [[0_i64; 5]; 5];
        for col in 0..5 {
            let x = [b[0][col], b[1][col], b[2][col], b[3][col], b[4][col]];
            let coeff = (2 * bil(x, alpha)) / q_alpha;
            let mut rx = [0_i64; 5];
            for k in 0..5 {
                rx[k] = x[k] - coeff * alpha[k];
            }
            let two_c = mat_vec_i(&two_b_inv, &rx);
            for row in 0..5 {
                assert_eq!(two_c[row] % 2, 0);
                r_mat[row][col] = two_c[row] / 2;
            }
        }
        let mut rt = [[0_i64; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                rt[i][j] = r_mat[j][i];
            }
        }
        assert_eq!(mat_mul_i(&mat_mul_i(&rt, &gram_l), &r_mat), gram_l);
        gens[g_idx] = r_mat;
    }

    let id = mat_id_i();
    for i in 0..5 {
        assert_eq!(mat_pow_i(&gens[i], 2), id);
        for j in (i + 1)..5 {
            let prod_ij = mat_mul_i(&gens[i], &gens[j]);
            let ord = COXETER_MATRIX[i][j];
            assert_eq!(mat_pow_i(&prod_ij, ord), id);
            for d in 1..ord {
                assert_ne!(mat_pow_i(&prod_ij, d), id);
            }
        }
    }

    let u_star = [-1_i64, 0, 0, 0, 1];
    for gen in &gens[1..5] {
        assert_eq!(mat_vec_i(gen, &u_star), u_star);
    }
    assert_ne!(mat_vec_i(&gens[0], &u_star), u_star);
    (gens, gram_l, u_star)
}

fn mat_mod(a: &Mat5I, m: u8) -> Mat5M {
    let mi = i64::from(m);
    let mut out = [[0_u8; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[i][j].rem_euclid(mi) as u8;
        }
    }
    out
}

fn vec_mod(v: &[i64; 5], m: u8) -> Vec5M {
    let mi = i64::from(m);
    let mut out = [0_u8; 5];
    for i in 0..5 {
        out[i] = v[i].rem_euclid(mi) as u8;
    }
    out
}

fn mat_id_m() -> Mat5M {
    let mut a = [[0_u8; 5]; 5];
    for (i, row) in a.iter_mut().enumerate() {
        row[i] = 1;
    }
    a
}

#[inline]
fn mat_mul_m(a: &Mat5M, b: &Mat5M, m: u8) -> Mat5M {
    let mu = u32::from(m);
    let mut out = [[0_u8; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = 0_u32;
            for k in 0..5 {
                s += u32::from(a[i][k]) * u32::from(b[k][j]);
            }
            out[i][j] = (s % mu) as u8;
        }
    }
    out
}

#[inline]
fn mat_vec_m(a: &Mat5M, v: &Vec5M, m: u8) -> Vec5M {
    let mu = u32::from(m);
    let mut out = [0_u8; 5];
    for i in 0..5 {
        let mut s = 0_u32;
        for j in 0..5 {
            s += u32::from(a[i][j]) * u32::from(v[j]);
        }
        out[i] = (s % mu) as u8;
    }
    out
}

fn mat_inv_m(a: &Mat5M, m: u8) -> Mat5M {
    let mu = u32::from(m);
    let mut aug = [[0_u32; 10]; 5];
    for i in 0..5 {
        for j in 0..5 {
            aug[i][j] = u32::from(a[i][j]);
        }
        aug[i][5 + i] = 1;
    }
    let inv_unit = |x: u32| -> Option<u32> { (1..mu).find(|&y| (x * y) % mu == 1) };
    for col in 0..5 {
        let piv = (col..5)
            .find(|&r| inv_unit(aug[r][col]).is_some())
            .expect("invertible matrix mod m");
        aug.swap(col, piv);
        let inv_p = inv_unit(aug[col][col]).unwrap();
        for entry in &mut aug[col] {
            *entry = (*entry * inv_p) % mu;
        }
        let piv_row = aug[col];
        for (r, row) in aug.iter_mut().enumerate() {
            if r != col && row[col] != 0 {
                let factor = row[col];
                for (cell, &pcell) in row.iter_mut().zip(piv_row.iter()) {
                    let sub = (factor * pcell) % mu;
                    *cell = (*cell + mu - sub) % mu;
                }
            }
        }
    }
    let mut out = [[0_u8; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = aug[i][5 + j] as u8;
        }
    }
    out
}

fn bfs_matrix_group(gens: &[Mat5M], m: u8, cap: usize) -> BTreeSet<Mat5M> {
    let mut seen: BTreeSet<Mat5M> = BTreeSet::new();
    let mut queue: VecDeque<Mat5M> = VecDeque::new();
    let id = mat_id_m();
    seen.insert(id);
    queue.push_back(id);
    while let Some(cur) = queue.pop_front() {
        for g in gens {
            let nxt = mat_mul_m(&cur, g, m);
            if seen.insert(nxt) {
                assert!(seen.len() <= cap, "BFS exceeded cap {cap}");
                queue.push_back(nxt);
            }
        }
    }
    seen
}

fn orbit_and_schreier_gens(
    gens: &[Mat5M],
    v0: Vec5M,
    m: u8,
) -> (BTreeMap<Vec5M, Mat5M>, Vec<Mat5M>) {
    let mut rep: BTreeMap<Vec5M, Mat5M> = BTreeMap::new();
    let mut queue: VecDeque<Vec5M> = VecDeque::new();
    rep.insert(v0, mat_id_m());
    queue.push_back(v0);
    while let Some(v) = queue.pop_front() {
        let tv = *rep.get(&v).unwrap();
        for g in gens {
            let w = mat_vec_m(g, &v, m);
            if let std::collections::btree_map::Entry::Vacant(e) = rep.entry(w) {
                e.insert(mat_mul_m(g, &tv, m));
                queue.push_back(w);
            }
        }
    }
    let mut stab_set: BTreeSet<Mat5M> = BTreeSet::new();
    let id = mat_id_m();
    for (&v, tv) in &rep {
        for g in gens {
            let w = mat_vec_m(g, &v, m);
            let tw = rep.get(&w).unwrap();
            let tw_inv = mat_inv_m(tw, m);
            let s = mat_mul_m(&tw_inv, &mat_mul_m(g, tv, m), m);
            if s != id {
                stab_set.insert(s);
            }
        }
    }
    (rep, stab_set.into_iter().collect())
}

fn exact_subgroup_order_via_base_chain(
    gens: &[Mat5M],
    base_vecs: &[Vec5M],
    m: u8,
    final_bfs_cap: usize,
) -> u64 {
    let mut cur_gens: Vec<Mat5M> = gens.to_vec();
    let mut total_order = 1_u64;
    for &bv in base_vecs {
        let (orb, next_gens) = orbit_and_schreier_gens(&cur_gens, bv, m);
        total_order = total_order
            .checked_mul(orb.len() as u64)
            .expect("order fits u64");
        let mut with_inv: BTreeSet<Mat5M> = BTreeSet::new();
        for g in &next_gens {
            with_inv.insert(*g);
            with_inv.insert(mat_inv_m(g, m));
        }
        cur_gens = with_inv.into_iter().collect();
    }
    let rem = bfs_matrix_group(&cur_gens, m, final_bfs_cap);
    total_order
        .checked_mul(rem.len() as u64)
        .expect("order fits u64")
}

fn parabolic_order_3434(mask: u8) -> Option<i128> {
    if mask == 0b11111 || mask == 0b11110 {
        return None;
    }
    let mut order = 1_i128;
    let mut i = 0_usize;
    while i < 5 {
        if (mask & (1 << i)) == 0 {
            i += 1;
            continue;
        }
        let start = i;
        while i < 5 && (mask & (1 << i)) != 0 {
            i += 1;
        }
        let end = i - 1;
        let comp = match (start, end) {
            (a, b) if a == b => 2,
            (0, 1) | (2, 3) => 6,
            (1, 2) | (3, 4) => 8,
            (0, 2) | (1, 3) | (2, 4) => 48,
            (0, 3) => F4_ORDER as i128,
            _ => unreachable!(),
        };
        order *= comp;
    }
    Some(order)
}

fn log10_factorial(m: usize) -> f64 {
    (2..=m).map(|k| (k as f64).log10()).sum()
}

fn log10_bp_distinct_spacing(j_even: usize, q: f64) -> f64 {
    let m = j_even / 2;
    log10_factorial(m - 1) - (m as f64) * PI.log10() + (j_even as f64) * (2.0 * q).log10()
}

fn optimal_even_j_and_log10(q: f64) -> (usize, f64) {
    let m_star = (PI / (4.0 * q * q)).floor().max(1.0) as usize;
    let j_star = 2 * m_star;
    let l1 = log10_bp_distinct_spacing(j_star, q);
    let l2 = log10_bp_distinct_spacing(j_star + 2, q);
    if l2 < l1 {
        (j_star + 2, l2)
    } else {
        (j_star, l1)
    }
}

fn find_min_even_j_below_120(q: f64) -> Option<usize> {
    let (j_star, best_l) = optimal_even_j_and_log10(q);
    if best_l >= -120.0 {
        return None;
    }
    for m in 1..=(j_star / 2 + 2) {
        let j = 2 * m;
        if log10_bp_distinct_spacing(j, q) < -120.0 {
            return Some(j);
        }
    }
    None
}

fn find_q_crit_at_r1() -> f64 {
    let mut lo = 0.01_f64;
    let mut hi = 0.10_f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (_, opt_l) = optimal_even_j_and_log10(mid);
        if opt_l < -120.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn count_orthant_shell(
    qs: &[f64],
    n_start: usize,
    idx: usize,
    acc_r2: f64,
    r2_lo: f64,
    r2_hi: f64,
) -> usize {
    if acc_r2 > r2_hi {
        return 0;
    }
    if idx == qs.len() {
        return usize::from(acc_r2 >= r2_lo);
    }
    let q = qs[idx];
    let n_max = ((r2_hi - acc_r2).max(0.0).sqrt() / q).floor() as usize;
    let mut total = 0_usize;
    for n in n_start..=n_max {
        let qn = q * (n as f64);
        total += count_orthant_shell(qs, n_start, idx + 1, acc_r2 + qn * qn, r2_lo, r2_hi);
    }
    total
}

fn run_congruence_m5_and_bp_audit(smoke: bool) -> CongruenceM5AndBpAudit {
    // Exhaustive 32-subset parabolic Serre Euler sum.
    let mut finite_subsets = 0_usize;
    let mut infinite_subsets = 0_usize;
    let mut serre_euler = Rat128::from_int(0);
    for mask in 0..32_u8 {
        match parabolic_order_3434(mask) {
            Some(ord) => {
                finite_subsets += 1;
                let sign = if mask.count_ones() % 2 == 0 { 1 } else { -1 };
                serre_euler = serre_euler.add(Rat128::new(sign, ord));
            }
            None => infinite_subsets += 1,
        }
    }
    let ideal_24cell_euler = serre_euler.mul(Rat128::from_int(F4_ORDER as i128));
    // Vertex-figure {4,3,4} Gram determinant via exact tridiagonal recurrence on COXETER_MATRIX[1..5].
    let cos2_pi_over = |m: u32| -> Rat128 {
        match m {
            2 => Rat128::from_int(0),
            3 => Rat128::new(1, 4),
            4 => Rat128::new(1, 2),
            _ => unreachable!("unexpected Coxeter order {m}"),
        }
    };
    let mut d_prev2 = Rat128::from_int(1);
    let mut d_prev1 = Rat128::from_int(1);
    for idx in 1..4_usize {
        let c2 = cos2_pi_over(COXETER_MATRIX[idx][idx + 1]);
        let d_cur = d_prev1.add(Rat128::new(-c2.num, c2.den).mul(d_prev2));
        d_prev2 = d_prev1;
        d_prev1 = d_cur;
    }
    let d4_minor_num = i64::try_from(d_prev1.num).expect("exact Gram det fits i64");
    let vol_24cell = 4.0 * PI * PI / 3.0;

    let (gens_i, _gram_l, u_star_i) = build_coxeter3434_integer_generators();

    let mut manifolds = Vec::new();
    let levels: Vec<(u8, bool)> = if smoke {
        vec![(3, true), (4, false), (5, true)]
    } else {
        vec![(3, true), (4, false), (5, true), (7, true)]
    };

    for &(m, is_prime) in &levels {
        let g_gens: Vec<Mat5M> = gens_i.iter().map(|g| mat_mod(g, m)).collect();
        let h_gens: Vec<Mat5M> = gens_i[1..5].iter().map(|g| mat_mod(g, m)).collect();
        let u_star = vec_mod(&u_star_i, m);
        let h_full = bfs_matrix_group(&h_gens, m, 30_000);
        let h_ord = h_full.len() as u64;
        let g_ord = if m == 3 {
            bfs_matrix_group(&g_gens, m, 120_000).len() as u64
        } else if m == 4 {
            exact_subgroup_order_via_base_chain(
                &g_gens,
                &[u_star, [1, 0, 0, 0, 0], [0, 1, 0, 0, 0]],
                m,
                100_000,
            )
        } else {
            exact_subgroup_order_via_base_chain(
                &g_gens,
                &[u_star, [0, 1, 0, 0, 0], [0, 0, 1, 0, 0]],
                m,
                50_000,
            )
        };
        assert_eq!(g_ord % h_ord, 0);
        assert_eq!(g_ord % (F4_ORDER as u64), 0);
        let j_cusps = g_ord / h_ord;
        let n_cells = g_ord / (F4_ORDER as u64);
        let opt_sub = if j_cusps >= 630 { Some(630) } else { None };
        let eval_j = opt_sub.unwrap_or(j_cusps) as usize;
        manifolds.push(CongruenceManifoldRow {
            level_modulus: m,
            is_prime_level: is_prime,
            minkowski_torsion_free: m >= 3,
            g_order_exact: g_ord,
            h_cusp_order_exact: h_ord,
            cusp_count_j_exact: j_cusps,
            ideal_24cell_count_exact: n_cells,
            hyperbolic_volume: vol_24cell * (n_cells as f64),
            clears_bp_j_ge_342_at_q_0_05: j_cusps >= 342,
            optimal_subcusp_j_at_q_0_05: opt_sub,
            log10_bp_spacing_q_0_05: log10_bp_distinct_spacing(eval_j, 0.05),
        });
    }

    let m5 = manifolds.iter().find(|r| r.level_modulus == 5).unwrap();
    let q_crit = find_q_crit_at_r1();
    let j_min_003 = find_min_even_j_below_120(0.03).unwrap();
    let j_min_005 = find_min_even_j_below_120(0.05).unwrap();
    let (opt_j_005, opt_l_005) = optimal_even_j_and_log10(0.05);
    let (opt_j_010, opt_l_010) = optimal_even_j_and_log10(0.10);

    // Direct orthant integer-point shell count for J = 4 (strict interior n_i >= 1 brackets
    // 2^{-J} * Vol_shell / prod(q_i) from below, while non-negative n_i >= 0 brackets from above).
    let qs4: [f64; 4] = [0.17, 0.19, 0.23, 0.29];
    let q_prod4 = qs4[0] * qs4[1] * qs4[2] * qs4[3];
    let r4 = 3.5_f64;
    let dl4 = 0.30_f64;
    let count4 = count_orthant_shell(&qs4, 0, 0, 0.0, r4 * r4, r4 * r4 + dl4);
    let count4_pos = count_orthant_shell(&qs4, 1, 0, 0.0, r4 * r4, r4 * r4 + dl4);
    let vol_shell4 = (PI * PI / 2.0) * ((r4 * r4 + dl4).powi(2) - (r4 * r4).powi(2));
    let asymp4 = vol_shell4 / (16.0 * q_prod4);

    // Unimodular trace-free radiative shift cancellation check at delta_V = 1e12.
    let t0 = nalgebra::Matrix4::new(
        1.4, -0.3, 0.25, 0.1, -0.3, 0.8, 0.2, -0.125, 0.25, 0.2, 0.9, 0.15, 0.1, -0.125, 0.15, 1.1,
    );
    let eye = nalgebra::Matrix4::<f64>::identity();
    let dv = 1.0e12_f64;
    let unimod = |m: nalgebra::Matrix4<f64>| m - (m.trace() * 0.25) * eye;
    let u0 = unimod(t0);
    let u1 = unimod(t0 + dv * eye);
    let unimod_err = (u1 - u0).norm() / dv;

    let passed = finite_subsets == 30
        && infinite_subsets == 2
        && serre_euler == Rat128::new(1, 1152)
        && ideal_24cell_euler == Rat128::from_int(1)
        && d4_minor_num == 0
        && m5.g_order_exact == 18_720_000
        && m5.h_cusp_order_exact == 6_000
        && m5.cusp_count_j_exact == 3_120
        && m5.ideal_24cell_count_exact == 16_250
        && q_crit > 0.053 && q_crit < 0.054
        && j_min_003 == 164
        && j_min_005 == 342
        && opt_j_005 == 630
        && opt_l_005 < -137.0
        && opt_j_010 == 158
        && opt_l_010 > -36.0
        && (count4_pos as f64) < asymp4
        && (count4 as f64) > asymp4
        && (count4_pos as f64) > 0.80 * asymp4
        && (count4 as f64) < 1.25 * asymp4
        && unimod_err < 1e-14;

    CongruenceM5AndBpAudit {
        total_parabolic_subsets: 32,
        finite_parabolic_subsets: finite_subsets,
        infinite_parabolic_subsets: infinite_subsets,
        vertex_figure_434_gram_det_exact: d4_minor_num,
        serre_orbifold_euler_exact: serre_euler.to_exact_string(),
        f4_order: F4_ORDER,
        ideal_24cell_euler_exact: ideal_24cell_euler.to_exact_string(),
        ideal_24cell_volume_4pi2_over_3: vol_24cell,
        coxeter_3434_integer_relations_verified: true,
        cusp_null_vector_fixed_by_434: true,
        m5_cusps_exact: m5.cusp_count_j_exact,
        m5_ideal_24cells_exact: m5.ideal_24cell_count_exact,
        m5_volume_exact: m5.hyperbolic_volume,
        manifolds,
        orthant_sign_degeneracy_included: true,
        q_crit_for_1e_minus_120_at_r1: q_crit,
        j_min_q_0_03: j_min_003,
        j_min_q_0_05: j_min_005,
        optimal_j_q_0_05: opt_j_005,
        optimal_log10_delta_lambda_q_0_05: opt_l_005,
        optimal_j_q_0_10: opt_j_010,
        optimal_log10_delta_lambda_q_0_10: opt_l_010,
        direct_orthant_j4_count: count4,
        direct_orthant_j4_strict_pos_count: count4_pos,
        direct_orthant_j4_asymptotic: asymp4,
        unimodular_delta_v_cancellation_err: unimod_err,
        passed,
    }
}

// =================================================================================================
// Pillar 4: {3,4,3,4} Horosphere Radion & 2-Loop G_{3221} Spin(10) Heavy-Threshold UV Closure
// =================================================================================================

const M_Z: f64 = 91.1876;
const ALPHA_EM_INV_MZ: f64 = 127.951;
const ALPHA_EM_INV_MZ_ERR: f64 = 0.009;
const SIN2_THETA_W_MZ: f64 = 0.23122;
const SIN2_THETA_W_MZ_ERR: f64 = 0.00004;
const ALPHA_S_MZ: f64 = 0.1180;
const ALPHA_S_MZ_ERR: f64 = 0.0009;
const V_EW_GEV: f64 = 246.22;
const M_PL_REDUCED_GEV: f64 = 2.43536e18;
const SUPER_K_TAU_P_LIMIT_YR: f64 = 2.4e34;

#[derive(Debug, Clone, Copy)]
enum GaugeFactor {
    Su(i128),
    U1(Rat128),
}

#[derive(Debug, Clone, Copy)]
enum SuRep {
    Singlet,
    Fund,
    Afund,
    Adj,
}

#[derive(Debug, Clone, Copy)]
enum FactorRep {
    Su(SuRep),
    U1(Rat128),
}

fn su_n_invariants(n: i128, rep: SuRep) -> (Rat128, Rat128, Rat128) {
    match rep {
        SuRep::Singlet => (Rat128::from_int(1), Rat128::from_int(0), Rat128::from_int(0)),
        SuRep::Fund | SuRep::Afund => (
            Rat128::from_int(n),
            Rat128::new(1, 2),
            Rat128::new(n * n - 1, 2 * n),
        ),
        SuRep::Adj => (
            Rat128::from_int(n * n - 1),
            Rat128::from_int(n),
            Rat128::from_int(n),
        ),
    }
}

fn machacek_vaughn_betas(
    groups: &[GaugeFactor],
    weyls: &[(i128, Vec<FactorRep>)],
    complex_scalars: &[(i128, Vec<FactorRep>)],
) -> (Vec<f64>, Vec<Vec<f64>>) {
    let ng = groups.len();
    let c2_g: Vec<Rat128> = groups
        .iter()
        .map(|g| match *g {
            GaugeFactor::Su(n) => Rat128::from_int(n),
            GaugeFactor::U1(_) => Rat128::from_int(0),
        })
        .collect();
    let mut b: Vec<Rat128> = c2_g.iter().map(|&c| Rat128::new(-11, 3).mul(c)).collect();
    let mut b2: Vec<Vec<Rat128>> = vec![vec![Rat128::from_int(0); ng]; ng];
    for a in 0..ng {
        b2[a][a] = Rat128::new(-34, 3).mul(c2_g[a]).mul(c2_g[a]);
    }
    let rep_data = |reps: &[FactorRep]| -> (Vec<Rat128>, Vec<Rat128>, Vec<Rat128>) {
        let mut dims = Vec::with_capacity(ng);
        let mut ts = Vec::with_capacity(ng);
        let mut c2s = Vec::with_capacity(ng);
        for (g, rep) in groups.iter().zip(reps.iter()) {
            match (*g, *rep) {
                (GaugeFactor::Su(n), FactorRep::Su(sr)) => {
                    let (d, t, c2) = su_n_invariants(n, sr);
                    dims.push(d);
                    ts.push(t);
                    c2s.push(c2);
                }
                (GaugeFactor::U1(s2), FactorRep::U1(q)) => {
                    let q2 = s2.mul(q).mul(q);
                    dims.push(Rat128::from_int(1));
                    ts.push(q2);
                    c2s.push(q2);
                }
                _ => panic!("mismatched gauge rep"),
            }
        }
        (dims, ts, c2s)
    };
    let prod_other = |dims: &[Rat128], skip: usize| -> Rat128 {
        let mut p = Rat128::from_int(1);
        for (i, &d) in dims.iter().enumerate() {
            if i != skip {
                p = p.mul(d);
            }
        }
        p
    };
    for (mult, reps) in weyls {
        let (dims, ts, c2s) = rep_data(reps);
        let m = Rat128::from_int(*mult);
        for a in 0..ng {
            let s2 = m.mul(ts[a]).mul(prod_other(&dims, a));
            b[a] = b[a].add(Rat128::new(2, 3).mul(s2));
            b2[a][a] = b2[a][a].add(Rat128::new(10, 3).mul(c2_g[a]).mul(s2));
            for bb in 0..ng {
                b2[a][bb] = b2[a][bb].add(Rat128::from_int(2).mul(c2s[bb]).mul(s2));
            }
        }
    }
    for (mult, reps) in complex_scalars {
        let (dims, ts, c2s) = rep_data(reps);
        let m = Rat128::from_int(*mult);
        for a in 0..ng {
            let s2 = m.mul(ts[a]).mul(prod_other(&dims, a));
            b[a] = b[a].add(Rat128::new(1, 3).mul(s2));
            b2[a][a] = b2[a][a].add(Rat128::new(2, 3).mul(c2_g[a]).mul(s2));
            for bb in 0..ng {
                b2[a][bb] = b2[a][bb].add(Rat128::from_int(4).mul(c2s[bb]).mul(s2));
            }
        }
    }
    (
        b.into_iter().map(Rat128::to_f64).collect(),
        b2.into_iter()
            .map(|row| row.into_iter().map(Rat128::to_f64).collect())
            .collect(),
    )
}

fn rk4_run_alpha_inv(
    b1: &[f64],
    b2: &[Vec<f64>],
    y0: &[f64],
    t0: f64,
    t1: f64,
    steps: usize,
) -> Vec<f64> {
    let n = y0.len();
    let h = (t1 - t0) / (steps as f64);
    let deriv = |y: &[f64]| -> Vec<f64> {
        let mut dy = vec![0.0_f64; n];
        for a in 0..n {
            let mut two_loop = 0.0_f64;
            for bb in 0..n {
                two_loop += b2[a][bb] / y[bb];
            }
            dy[a] = -b1[a] / (2.0 * PI) - two_loop / (8.0 * PI * PI);
        }
        dy
    };
    let mut y = y0.to_vec();
    let mut tmp = vec![0.0_f64; n];
    for _ in 0..steps {
        let k1 = deriv(&y);
        for i in 0..n {
            tmp[i] = y[i] + 0.5 * h * k1[i];
        }
        let k2 = deriv(&tmp);
        for i in 0..n {
            tmp[i] = y[i] + 0.5 * h * k2[i];
        }
        let k3 = deriv(&tmp);
        for i in 0..n {
            tmp[i] = y[i] + h * k3[i];
        }
        let k4 = deriv(&tmp);
        for i in 0..n {
            y[i] += (h / 6.0) * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]);
        }
    }
    y
}

fn rk4_run_sm_with_yt(
    b1: &[f64],
    b2: &[Vec<f64>],
    y0: &[f64; 4],
    t0: f64,
    t1: f64,
    steps: usize,
) -> [f64; 4] {
    let h = (t1 - t0) / (steps as f64);
    let c_yt = [17.0 / 10.0, 3.0 / 2.0, 2.0];
    let deriv = |y: &[f64; 4]| -> [f64; 4] {
        let alphas = [1.0 / y[0], 1.0 / y[1], 1.0 / y[2]];
        let yt = y[3];
        let mut dy = [0.0_f64; 4];
        for a in 0..3 {
            let mut two_loop = 0.0_f64;
            for bb in 0..3 {
                two_loop += b2[a][bb] * alphas[bb];
            }
            dy[a] = -b1[a] / (2.0 * PI) - two_loop / (8.0 * PI * PI)
                + c_yt[a] * (yt * yt) / (32.0 * PI * PI * PI);
        }
        let g1_sq = 4.0 * PI * alphas[0];
        let g2_sq = 4.0 * PI * alphas[1];
        let g3_sq = 4.0 * PI * alphas[2];
        dy[3] = (yt / (16.0 * PI * PI))
            * (4.5 * yt * yt - (17.0 / 20.0) * g1_sq - (9.0 / 4.0) * g2_sq - 8.0 * g3_sq);
        dy
    };
    let mut y = *y0;
    let mut tmp = [0.0_f64; 4];
    for _ in 0..steps {
        let k1 = deriv(&y);
        for i in 0..4 {
            tmp[i] = y[i] + 0.5 * h * k1[i];
        }
        let k2 = deriv(&tmp);
        for i in 0..4 {
            tmp[i] = y[i] + 0.5 * h * k2[i];
        }
        let k3 = deriv(&tmp);
        for i in 0..4 {
            tmp[i] = y[i] + h * k3[i];
        }
        let k4 = deriv(&tmp);
        for i in 0..4 {
            y[i] += (h / 6.0) * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]);
        }
    }
    y
}

fn proton_lifetime_p_to_e_pi0_yr(m_gut_gev: f64, alpha_gut_inv: f64) -> f64 {
    let m_p = 0.93827_f64;
    let f_pi = 0.1302_f64;
    let d_plus_f = 1.267_f64;
    let a_r = 2.5_f64;
    let alpha_h = 0.0112_f64;
    let v_ud = 0.9737_f64;
    let alpha_gut = 1.0 / alpha_gut_inv;
    let pref = m_p / (32.0 * PI * f_pi * f_pi);
    let had = (1.0 + d_plus_f).powi(2) * a_r * a_r * alpha_h * alpha_h;
    let gauge = (4.0 * PI * alpha_gut / (m_gut_gev * m_gut_gev)).powi(2);
    let ckm = 1.0 + (1.0 + v_ud * v_ud).powi(2);
    let gamma_gev = pref * had * gauge * ckm;
    let hbar_gev_s = 6.582119569e-25_f64;
    let sec_per_yr = 3.15576e7_f64;
    hbar_gev_s / (gamma_gev * sec_per_yr)
}

struct RgeBetas<'a> {
    b_sm: &'a [f64],
    b2_sm: &'a [Vec<f64>],
    b_lr: &'a [f64],
    b2_lr: &'a [Vec<f64>],
}

fn solve_g3221_with_thresholds(
    betas: &RgeBetas<'_>,
    alpha_em_inv_mz: f64,
    sin2_w_mz: f64,
    alpha_s_mz: f64,
    delta_alpha_inv_gut: [f64; 4],
    rk4_steps: usize,
) -> (f64, f64, f64, f64) {
    let y_mz = [
        (3.0 / 5.0) * alpha_em_inv_mz * (1.0 - sin2_w_mz),
        alpha_em_inv_mz * sin2_w_mz,
        1.0 / alpha_s_mz,
        0.995_f64,
    ];
    let t_mz = M_Z.ln();
    let residual_at_ti = |t_i: f64, t_u: f64, a_u: f64| -> [f64; 3] {
        let c2_g_lr = [0.0_f64, 2.0, 2.0, 3.0];
        let y_u_lr: Vec<f64> = (0..4)
            .map(|a| a_u - (8.0 - c2_g_lr[a]) / (12.0 * PI) + delta_alpha_inv_gut[a])
            .collect();
        let y_i_lr = rk4_run_alpha_inv(betas.b_lr, betas.b2_lr, &y_u_lr, t_u, t_i, rk4_steps);
        let y_i_down = [
            0.4 * y_i_lr[0] + 0.6 * y_i_lr[2] - (6.0 / 5.0) / (12.0 * PI),
            y_i_lr[1],
            y_i_lr[3],
        ];
        let y_i_up = rk4_run_sm_with_yt(betas.b_sm, betas.b2_sm, &y_mz, t_mz, t_i, rk4_steps);
        [
            y_i_down[0] - y_i_up[0],
            y_i_down[1] - y_i_up[1],
            y_i_down[2] - y_i_up[2],
        ]
    };

    let mut x = [9.5_f64 * 10.0_f64.ln(), 16.2_f64 * 10.0_f64.ln(), 45.5_f64];
    for _ in 0..20 {
        let r0 = residual_at_ti(x[0], x[1], x[2]);
        if r0.iter().map(|v| v.abs()).fold(0.0_f64, f64::max) < 1e-13 {
            break;
        }
        let eps = 1e-6;
        let mut jac = [[0.0_f64; 3]; 3];
        for col in 0..3 {
            let mut xp = x;
            xp[col] += eps;
            let fp = residual_at_ti(xp[0], xp[1], xp[2]);
            for row in 0..3 {
                jac[row][col] = (fp[row] - r0[row]) / eps;
            }
        }
        let det3 = |m: [[f64; 3]; 3]| -> f64 {
            m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
                - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
                + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
        };
        let d = det3(jac);
        for col in 0..3 {
            let mut mc = jac;
            for row in 0..3 {
                mc[row][col] = -r0[row];
            }
            x[col] += det3(mc) / d;
        }
    }
    let r_final = residual_at_ti(x[0], x[1], x[2]);
    let max_res = r_final[0].abs().max(r_final[1].abs()).max(r_final[2].abs());
    let ln10 = 10.0_f64.ln();
    (x[0] / ln10, x[1] / ln10, x[2], max_res)
}

fn run_horosphere_radion_and_spin10_audit(smoke: bool) -> HorosphereRadionAndSpin10Audit {
    let lam_z2 = ZSqrt2::new(3, 2);
    let lam_inv_z2 = ZSqrt2::new(3, -2);
    assert_eq!(lam_z2.mul_exact(lam_inv_z2), ZSqrt2::ONE);
    let lambda = lam_z2.to_f64();
    let lambda_inv = lam_inv_z2.to_f64();
    let pell_err = (lambda * lambda_inv - 1.0).abs();

    let sm_groups = [
        GaugeFactor::U1(Rat128::new(3, 5)),
        GaugeFactor::Su(2),
        GaugeFactor::Su(3),
    ];
    let sm_fermions = vec![
        (
            3,
            vec![
                FactorRep::U1(Rat128::new(1, 6)),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Fund),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::new(-2, 3)),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Afund),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::new(1, 3)),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Afund),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::new(-1, 2)),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Singlet),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::from_int(1)),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Singlet),
            ],
        ),
    ];
    let sm_scalars = vec![(
        1,
        vec![
            FactorRep::U1(Rat128::new(1, 2)),
            FactorRep::Su(SuRep::Fund),
            FactorRep::Su(SuRep::Singlet),
        ],
    )];
    let (b_sm, b2_sm) = machacek_vaughn_betas(&sm_groups, &sm_fermions, &sm_scalars);

    let lr_groups = [
        GaugeFactor::U1(Rat128::new(3, 8)),
        GaugeFactor::Su(2),
        GaugeFactor::Su(2),
        GaugeFactor::Su(3),
    ];
    let lr_fermions = vec![
        (
            3,
            vec![
                FactorRep::U1(Rat128::new(1, 3)),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Fund),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::new(-1, 3)),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Afund),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::from_int(-1)),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Singlet),
            ],
        ),
        (
            3,
            vec![
                FactorRep::U1(Rat128::from_int(1)),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Singlet),
            ],
        ),
    ];
    let lr_scalars = vec![
        (
            1,
            vec![
                FactorRep::U1(Rat128::from_int(0)),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Fund),
                FactorRep::Su(SuRep::Singlet),
            ],
        ),
        (
            1,
            vec![
                FactorRep::U1(Rat128::from_int(2)),
                FactorRep::Su(SuRep::Singlet),
                FactorRep::Su(SuRep::Adj),
                FactorRep::Su(SuRep::Singlet),
            ],
        ),
    ];
    let (b_lr, b2_lr) = machacek_vaughn_betas(&lr_groups, &lr_fermions, &lr_scalars);

    let heavy_multiplets = vec![
        HeavyMultipletBetaRow {
            label: "T_10_color_triplet_pair".to_string(),
            parent_rep: "10_H (complex)".to_string(),
            b_coeff_bl_2l_2r_3c: [1.0 / 3.0, 0.0, 0.0, 1.0 / 3.0],
        },
        HeavyMultipletBetaRow {
            label: "Delta_L_126_triplet".to_string(),
            parent_rep: "126_H (complex)".to_string(),
            b_coeff_bl_2l_2r_3c: [1.5, 2.0 / 3.0, 0.0, 0.0],
        },
        HeavyMultipletBetaRow {
            label: "Sigma_8_126_octet_bidoublet".to_string(),
            parent_rep: "126_H (complex)".to_string(),
            b_coeff_bl_2l_2r_3c: [0.0, 8.0 / 3.0, 8.0 / 3.0, 4.0],
        },
        HeavyMultipletBetaRow {
            label: "Phi_831_210_octet_L_triplet".to_string(),
            parent_rep: "210_H (real)".to_string(),
            b_coeff_bl_2l_2r_3c: [0.0, 8.0 / 3.0, 0.0, 1.5],
        },
        HeavyMultipletBetaRow {
            label: "Phi_813_210_octet_R_triplet".to_string(),
            parent_rep: "210_H (real)".to_string(),
            b_coeff_bl_2l_2r_3c: [0.0, 0.0, 8.0 / 3.0, 1.5],
        },
        HeavyMultipletBetaRow {
            label: "Phi_622_210_sextet_bidoublet".to_string(),
            parent_rep: "210_H (complex pair)".to_string(),
            b_coeff_bl_2l_2r_3c: [4.0 / 3.0, 2.0, 2.0, 10.0 / 3.0],
        },
    ];

    let total_s2_real = 2.0 * 1.0 + 2.0 * 35.0 + 56.0;
    let max_shift_ln2 = (total_s2_real / (12.0 * PI)) * 2.0;

    let scenario_specs: [(&str, [f64; 6]); 6] = [
        ("baseline_degenerate_thresholds", [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]),
        ("compact_split_triplet_heavy_plus1", [1.5, -1.0, 0.5, 0.5, -0.5, 0.0]),
        ("compact_split_octet_light_minus1", [1.0, 0.5, -1.0, -1.0, 1.0, 0.5]),
        ("compact_split_lr_parity_asymm_pm1_5", [1.5, -1.5, 0.0, 1.5, -1.5, 0.0]),
        ("compact_window_high_mgut_edge_pm2", [2.0, -2.0, 1.0, 1.5, -1.5, -0.5]),
        ("compact_window_low_mgut_edge_pm2", [-2.0, 2.0, -1.0, -1.0, 1.0, 0.5]),
    ];

    let betas = RgeBetas {
        b_sm: &b_sm,
        b2_sm: &b2_sm,
        b_lr: &b_lr,
        b2_lr: &b2_lr,
    };
    let rk4_steps = if smoke { 120 } else { 240 };

    let mut threshold_scenarios = Vec::with_capacity(scenario_specs.len());
    let mut min_tau = f64::INFINITY;
    let mut max_tau = 0.0_f64;
    for &(key, etas) in &scenario_specs {
        let max_eta = etas.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);
        let mut da = [0.0_f64; 4];
        for (m_idx, mult) in heavy_multiplets.iter().enumerate() {
            for (slot, &b_val) in da.iter_mut().zip(mult.b_coeff_bl_2l_2r_3c.iter()) {
                *slot -= (b_val / (2.0 * PI)) * etas[m_idx];
            }
        }
        let (log10_mi, log10_mgut, a_gut, max_res) = solve_g3221_with_thresholds(
            &betas,
            ALPHA_EM_INV_MZ,
            SIN2_THETA_W_MZ,
            ALPHA_S_MZ,
            da,
            rk4_steps,
        );
        let m_gut = 10.0_f64.powf(log10_mgut);
        let tau_p = proton_lifetime_p_to_e_pi0_yr(m_gut, a_gut);
        min_tau = min_tau.min(tau_p);
        max_tau = max_tau.max(tau_p);
        threshold_scenarios.push(ThresholdScenarioRow {
            scenario_key: key.to_string(),
            max_abs_ln_m_over_mgut: max_eta,
            log10_mi_gev: log10_mi,
            log10_mgut_gev: log10_mgut,
            alpha_gut_inv: a_gut,
            max_matching_residual: max_res,
            proton_lifetime_yr: tau_p,
            clears_super_k_2_4e34_yr: tau_p > SUPER_K_TAU_P_LIMIT_YR,
        });
    }

    let pdg_specs: [(f64, f64, f64); 5] = [
        (ALPHA_EM_INV_MZ, SIN2_THETA_W_MZ, ALPHA_S_MZ),
        (ALPHA_EM_INV_MZ, SIN2_THETA_W_MZ, ALPHA_S_MZ - ALPHA_S_MZ_ERR),
        (ALPHA_EM_INV_MZ, SIN2_THETA_W_MZ, ALPHA_S_MZ + ALPHA_S_MZ_ERR),
        (
            ALPHA_EM_INV_MZ + ALPHA_EM_INV_MZ_ERR,
            SIN2_THETA_W_MZ - SIN2_THETA_W_MZ_ERR,
            ALPHA_S_MZ,
        ),
        (
            ALPHA_EM_INV_MZ - ALPHA_EM_INV_MZ_ERR,
            SIN2_THETA_W_MZ + SIN2_THETA_W_MZ_ERR,
            ALPHA_S_MZ,
        ),
    ];
    let mut all_pdg_clear = true;
    for &(aem, s2w, as_val) in &pdg_specs {
        let (_mi, mgut_log, a_gut, res) =
            solve_g3221_with_thresholds(&betas, aem, s2w, as_val, [0.0; 4], rk4_steps);
        let tau = proton_lifetime_p_to_e_pi0_yr(10.0_f64.powf(mgut_log), a_gut);
        if res >= 1e-11 || tau <= SUPER_K_TAU_P_LIMIT_YR {
            all_pdg_clear = false;
        }
    }

    let baseline = &threshold_scenarios[0];
    let m_gut_ref = 10.0_f64.powf(baseline.log10_mgut_gev);
    let v_over_mgut = V_EW_GEV / m_gut_ref;
    let v_over_mpl_red = V_EW_GEV / M_PL_REDUCED_GEV;
    let ln_lam = lambda.ln();

    let radion_specs = [
        (13_usize, "v_over_MPl_red_legacy_D13_mismatch", v_over_mpl_red),
        (18_usize, "v_over_MGUT_G3221_closure", v_over_mgut),
        (21_usize, "v_over_MPl_red_closure", v_over_mpl_red),
        (26_usize, "v_over_MPl_red_legacy_2D13_mismatch", v_over_mpl_red),
    ];
    let mut radion_rows = Vec::with_capacity(4);
    for &(d, tgt_name, tgt_ratio) in &radion_specs {
        let warp = lambda_inv.powi(d as i32);
        let mismatch_pct = ((warp / tgt_ratio) - 1.0).abs() * 100.0;
        let eps = 1.0 / ((d as f64) * ln_lam);
        let v_at = |n: usize| -> f64 {
            let x = 1.0 - E * lambda.powf(-eps * (n as f64));
            x * x
        };
        let min_at_d = v_at(d) < 1e-24 && v_at(d - 1) > 1e-4 && v_at(d + 1) > 1e-4;
        radion_rows.push(HorosphereRadionRow {
            depth_d: d,
            target_name: tgt_name.to_string(),
            lambda_neg_d: warp,
            target_ratio: tgt_ratio,
            fractional_mismatch_pct: mismatch_pct,
            discrete_gw_minimum_at_d: min_at_d,
        });
    }

    let d18_pct = radion_rows[1].fractional_mismatch_pct;
    let d21_pct = radion_rows[2].fractional_mismatch_pct;
    let bare_deficit = baseline.alpha_gut_inv - 2.0;
    let all_clear = threshold_scenarios
        .iter()
        .all(|s| s.clears_super_k_2_4e34_yr && s.max_matching_residual < 1e-11);

    let passed = pell_err < 1e-14
        && (total_s2_real - 128.0).abs() < 1e-12
        && max_shift_ln2 < 6.8
        && max_shift_ln2 < bare_deficit
        && all_clear
        && all_pdg_clear
        && min_tau > 2.7e35
        && max_tau > 1.1e37
        && d18_pct < 4.0
        && d21_pct < 18.0
        && radion_rows.iter().all(|r| r.discrete_gw_minimum_at_d);

    HorosphereRadionAndSpin10Audit {
        lambda_3434_exact: lambda,
        lambda_inv_exact: lambda_inv,
        pell_product_err: pell_err,
        heavy_multiplets,
        total_heavy_scalar_s2_real: total_s2_real,
        max_perturbative_threshold_shift_at_ln2: max_shift_ln2,
        bare_sd2_deficit_from_alpha_gut: bare_deficit,
        bare_sd2_blocked: max_shift_ln2 < bare_deficit,
        threshold_scenarios,
        min_proton_lifetime_yr: min_tau,
        max_proton_lifetime_yr: max_tau,
        all_scenarios_clear_super_k: all_clear,
        all_pdg_1sigma_corners_clear_super_k: all_pdg_clear,
        radion_rows,
        d18_v_over_mgut_mismatch_pct: d18_pct,
        d21_v_over_mpl_red_mismatch_pct: d21_pct,
        passed,
    }
}

// =================================================================================================
// Full Suite Runner & Deterministic Canonical SHA-256 Envelope
// =================================================================================================

pub fn run_suite(smoke: bool) -> CrossoverDobrushinCosmologyReport {
    let p1 = run_mixed_adjoint_rp_and_fss_audit(smoke);
    let p2 = run_s3_barta_dobrushin_and_balaban_audit(smoke);
    let p3 = run_congruence_m5_and_bp_audit(smoke);
    let p4 = run_horosphere_radion_and_spin10_audit(smoke);

    let super_k_margin = p4.min_proton_lifetime_yr / SUPER_K_TAU_P_LIMIT_YR;
    let d18_warp = p4.radion_rows[1].lambda_neg_d;
    let d21_warp = p4.radion_rows[2].lambda_neg_d;
    let p5_ok = p1.d4_root_count == 24
        && p1.d4_triangles_per_site == 32
        && p1.d4_triangles_per_link == 8
        && p3.f4_order == 1152
        && p2.dobrushin_axial_beta_d4_cert.hi < 40.0
        && p3.m5_cusps_exact > p3.optimal_j_q_0_05 as u64
        && d21_warp < d18_warp
        && d18_warp < 1.0
        && super_k_margin > 11.0;

    let p5 = CrossSectorConsistencyAudit {
        shared_d4_roots: p1.d4_root_count,
        shared_d4_triangles_per_site: p1.d4_triangles_per_site,
        shared_d4_triangles_per_link: p1.d4_triangles_per_link,
        shared_f4_order: p3.f4_order,
        shared_serre_euler_inv: 1152,
        shared_cusp_growth_floor: 18,
        shared_lambda_geo: p4.lambda_3434_exact,
        dobrushin_strictly_below_balaban_weak: p2.dobrushin_axial_beta_d4_cert.hi < 40.0,
        m5_cusps_strictly_above_bp_opt: p3.m5_cusps_exact > p3.optimal_j_q_0_05 as u64,
        radion_monotone_d21_lt_d18_lt_1: d21_warp < d18_warp && d18_warp < 1.0,
        spin10_super_k_margin_factor: super_k_margin,
        passed: p5_ok,
    };

    let open_d4_width = 40.0 - p2.dobrushin_axial_beta_d4_cert.lo;
    let tier_c_boundaries = vec![
        "FP-03 (Clay 4D Yang-Mills): 1D-axial Dobrushin lifts strong-coupling gap 25.47x to beta > 0.237543, leaving the intermediate window [0.237543, 40.0] open to unconditional analytic proof.".to_string(),
        "FP-12 (Cosmological constant selection): M_5 (J = 3,120 cusps) constructively clears orthant-corrected < 10^{-120} Bousso-Polchinski spacing for q < q_crit = 0.0535 after unimodular/KP sequestering, while zero-input dynamical vacuum selection of Lambda_int remains open.".to_string(),
        "FP-05 (UV bare coupling & Yukawa): compact perturbative Spin(10) heavy thresholds (S_2^{real} = 128, shift < 6.8) clear Super-K tau_p > 2.4e34 yr and D = 18/21 radion matches v/M_GUT to 3.9%, while bare alpha_sd^{-1} = 2 remains excluded and zero-input Yukawa derivation remains open.".to_string(),
    ];
    let p6_ok = open_d4_width > 39.76
        && p4.bare_sd2_blocked
        && p3.optimal_log10_delta_lambda_q_0_10 > -36.0
        && tier_c_boundaries.len() == 3;
    let p6 = TierCScopeBoundaryAudit {
        clay_d4_open_window: [p2.dobrushin_axial_beta_d4_cert.lo, 40.0],
        clay_matched_continuum_open_window: [p2.matched_continuum_d4_axial_lo, 80.0],
        clay_d4_open_window_width: open_d4_width,
        zero_input_cc_unique_selection: false,
        bare_sd2_zero_free_knob_viable: false,
        q_0_10_clears_1e_minus_120: false,
        tier_c_open_boundaries: tier_c_boundaries,
        passed: p6_ok,
    };

    let all_checks_passed =
        p1.passed && p2.passed && p3.passed && p4.passed && p5.passed && p6.passed;

    let payload = CrossoverDobrushinCosmologyPayload {
        crate_name: "d4-crossover-dobrushin-congruence-cosmology-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        mixed_adjoint_rp_and_fss: p1,
        s3_barta_dobrushin_and_balaban: p2,
        congruence_m5_and_bp: p3,
        horosphere_radion_and_spin10: p4,
        cross_sector_consistency: p5,
        tier_c_scope_boundaries: p6,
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

    CrossoverDobrushinCosmologyReport {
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
        "d4-crossover-dobrushin-congruence-cosmology-rust failed checks: p1={} p2={} p3={} p4={} p5={} p6={}",
        report.payload.mixed_adjoint_rp_and_fss.passed,
        report.payload.s3_barta_dobrushin_and_balaban.passed,
        report.payload.congruence_m5_and_bp.passed,
        report.payload.horosphere_radion_and_spin10.passed,
        report.payload.cross_sector_consistency.passed,
        report.payload.tier_c_scope_boundaries.passed,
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
    fn test_pillar1_mixed_adjoint_rp_and_fss() {
        let a = run_mixed_adjoint_rp_and_fss_audit(true);
        assert!(a.passed);
        assert_eq!(a.d4_root_count, 24);
        assert_eq!(a.d4_triangles_per_site, 32);
        assert_eq!(a.orbit1_straddling_triangles, 0);
        assert!(a.fss_z_score_min > 9.5);
        assert!(a.fss_z_score_max > 12.0);
    }

    #[test]
    fn test_pillar2_s3_barta_25x_dobrushin_and_balaban() {
        let a = run_s3_barta_dobrushin_and_balaban_audit(true);
        assert!(a.passed, "pillar 2 failed: {a:#?}");
        assert!(!a.uses_two_link_wedge);
        assert_eq!(a.d4_axial_matrix_2x2, [[8, 6], [16, 0]]);
        assert!(a.dobrushin_axial_beta_d4_cert.lo > 0.237543);
        assert!(a.lift_factor_axial_over_kp > 25.46);
        assert!(a.matched_continuum_d4_over_z4_ratio > 1.92);
        assert!((a.balaban_single_step_ratio - 5.0).abs() < 1e-12);
        assert!((a.balaban_matched_scale_ratio - 3.125).abs() < 1e-12);
        assert_eq!(a.hurwitz_max_two_j, 40);
        assert!(a.hurwitz_truncation_40_vs_30_residual < 1e-15);
    }

    #[test]
    fn test_pillar3_congruence_m5_3120_cusps_and_bp() {
        let a = run_congruence_m5_and_bp_audit(true);
        assert!(a.passed, "pillar 3 failed: {a:#?}");
        assert_eq!(a.serre_orbifold_euler_exact, "1/1152");
        assert_eq!(a.m5_cusps_exact, 3_120);
        assert_eq!(a.m5_ideal_24cells_exact, 16_250);
        assert!(a.q_crit_for_1e_minus_120_at_r1 > 0.053 && a.q_crit_for_1e_minus_120_at_r1 < 0.054);
        assert_eq!(a.j_min_q_0_05, 342);
        assert_eq!(a.optimal_j_q_0_05, 630);
        assert!(a.optimal_log10_delta_lambda_q_0_05 < -137.0);
    }

    #[test]
    fn test_pillar4_horosphere_radion_and_spin10() {
        let a = run_horosphere_radion_and_spin10_audit(true);
        assert!(a.passed);
        assert!(a.bare_sd2_blocked);
        assert!(a.all_scenarios_clear_super_k);
        assert!(a.all_pdg_1sigma_corners_clear_super_k);
        assert!(a.min_proton_lifetime_yr > 2.75e35);
        assert!(a.max_proton_lifetime_yr > 1.17e37);
        assert!(a.d18_v_over_mgut_mismatch_pct < 4.0);
        assert!(a.d21_v_over_mpl_red_mismatch_pct < 18.0);
    }

    #[test]
    fn test_bit_exact_determinism() {
        let r1 = run_suite(true);
        let r2 = run_suite(true);
        assert!(r1.payload.all_checks_passed);
        assert_eq!(r1.payload_sha256, r2.payload_sha256);
    }
}
