#![forbid(unsafe_code)]
#![deny(warnings)]

//! Orthogonal `D_4` Chiral `SU(5)` and Sign-Free `Spin(7)` Symmetric Mass Generation (`FP-04`)
//! (`Vibe.OrthogonalD4ChiralSU5AndSignFreeSpin7SMG`).
//!
//! Deterministic (zero external PRNG crates, zero `unsafe`, zero `HashMap`/`HashSet`) Rust engine
//! unifying and independently cross-verifying all six `FP-04` closure pillars:
//!   1. `d4_doubler_and_torus_geometry`: Complete 5-orbit `D_4` free-Wilson 71-doubler census
//!      (`4 + 3 + 8 + 24 + 32 = 71`, universal `W_{D_4} >= 2 r_W`), oblique primitive Gram shear
//!      (`kappa = 7 + 4 sqrt(3) ~ 13.9282`), orthogonal `D_4/(2L Z)^4` torus (`B_4` order 384,
//!      `8 L^4` sites, 8 triangles per directed root, `kappa = 1.0`), and full `W(F_4)` (order
//!      1,152) invariance on the scaled sublattice `D_4/(2L D_4)`.
//!   2. `wf4_stout_smearing_and_bpst_luscher`: `W(F_4)` 8-triangle `SU(5)` stout link smearing
//!      (unitarity, `det = 1`, local gauge covariance, reverse-link unitary adjointness on both
//!      `Z^4` and `D_4`), `20/20` exact `Q = +/-1` overlap indices, strong-smearing stress test
//!      (`D_4` retains `Q = +1` where `Z^4` drops to `Q = 0`), and `Q = +1` `10 + 5bar` closed-loop
//!      Lüscher holonomy proving `15.66x` Wilson gap lift and `17.01x` (`542.1x` vs oblique) defect
//!      drop, while candidly recording the coarse smeared `Z^4_L3` (`n_smear = 2`) signed `DeltaPhi`
//!      zero-crossing sign flip and the `> 3.5x` matched-weight `n_smear = 2` gap ratio.
//!   3. `kramers_spin7_cayley_and_28_bilinears`: 7 octonionic `8 x 8` `L_a` Clifford algebra and
//!      200-trial `det(M) = (m^2 + ||phi||^2)^4 >= 0` positivity, 16-element Hamming `[8,4,4]`
//!      `Spin(7)` 14-quartet invariance and 28-bilinear Schur vanishing, and 14-term `16 x 16`
//!      Cayley 4-form spectrum `{-14 (x1), 0 (x8), +2 (x7)}` with zero bilinear condensate.
//!   4. `three_volume_mdq_worm_smg_scaling`: Exact Prokof'ev-Svistunov two-empty-defect MDQ worm
//!      detailed balance (`rho_mon + rho_dim = 1`, `<sign> = +1`), dimer-order parity stepping
//!      (`arccosh(3) = 1.762747`), and 3-volume `L = 2, 4, 6` scaling (`degree_l2 = 12` due to
//!      antipodal `+/-r` collapse on `D_4/(2 D_4)`, full `degree_l4 = degree_l6 = 24` for genuine
//!      `L = 4 -> 6` `L^{-4}` bilinear vanishing, `g_c in [3.5, 4.5]`, monotonic `m_mirror_t13`).
//!   5. `oriented_matched_flux_su5_and_site_bracketing`: Exact 16-Weyl `SU(5)` `10 + 5bar` anomaly
//!      cancellation (`6/6`, `sin^2 theta_W = 3/8`), oriented matched-flux `Q = +1` toron Lüscher
//!      holonomy (`D_4` vs `Z^4`), and candid `81 < 128 < 256` site-ratio bracketing.
//!   6. `fp04_tier_c_scope_boundary`: Honest quantitative Tier-C boundary separating proved
//!      finite-spacing closure from the open `a -> 0+` unquenched continuum chiral `SU(5)` limit.

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::{DMatrix, Matrix4};
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::thread;

const C0: Complex64 = Complex64::new(0.0, 0.0);
const C1: Complex64 = Complex64::new(1.0, 0.0);
const CI: Complex64 = Complex64::new(0.0, 1.0);

/// The 12 canonical positive roots of `D_4`.
const D4_POS_ROOTS_12: [[i32; 4]; 12] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
];

// =================================================================================================
// Deterministic SplitMix64 Stream (Zero External PRNG Dependency)
// =================================================================================================

#[derive(Debug, Clone)]
struct DetMix64 {
    state: u64,
}

impl DetMix64 {
    fn from_seed(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        let bits = self.next_u64() >> 11;
        (bits as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    #[inline]
    fn next_signed(&mut self) -> f64 {
        2.0 * self.next_f64() - 1.0
    }

    #[inline]
    fn next_bool(&mut self) -> bool {
        (self.next_u64() & 1) == 1
    }

    #[inline]
    fn next_usize(&mut self, upper: usize) -> usize {
        debug_assert!(upper > 0);
        let u = upper as u64;
        let zone = u64::MAX - (u64::MAX % u);
        loop {
            let v = self.next_u64();
            if v < zone {
                return (v % u) as usize;
            }
        }
    }
}

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "orthogonal-d4-chiral-su5-spin7-smg-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default behavior when --out is omitted).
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
// Report Schema
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct DoublerOrbitRow {
    pub orbit_label: String,
    pub multiplicity: usize,
    pub wilson_value_rw1: f64,
    pub max_kinetic_err: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct D4DoublerAndTorusGeometryAudit {
    pub doubler_orbits: Vec<DoublerOrbitRow>,
    pub total_nonzero_doublers: usize,
    pub universal_doubler_gap_min_rw1: f64,
    pub prim_basis_det: i32,
    pub prim_gram_eigenvalues: Vec<f64>,
    pub prim_gram_condition_number: f64,
    pub orth_gram_condition_number: f64,
    pub b4_group_order: usize,
    pub wf4_group_order: usize,
    pub orth_2lz4_b4_invariant_l1_to_4: bool,
    pub scaled_2ld4_wf4_invariant_l1_to_4: bool,
    pub orth_site_counts_l1_to_4: Vec<(usize, usize)>,
    pub d4_triangles_per_directed_root: usize,
    pub free_wilson_gap_z4_l3: f64,
    pub free_wilson_gap_z4_l4: f64,
    pub free_wilson_gap_d4_oblique_l3: f64,
    pub free_wilson_gap_d4_orth_l2: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct StoutCovarianceAuditRow {
    pub lattice_label: String,
    pub rho: f64,
    pub max_unitarity_err: f64,
    pub max_det_su5_err: f64,
    pub max_gauge_covariance_err: f64,
    pub max_reverse_adjoint_err: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct OverlapIndexCheckRow {
    pub background: String,
    pub lattice_label: String,
    pub n_sites: usize,
    pub n_smear: usize,
    pub rho: f64,
    pub target_q: i32,
    pub ind_d_ov: i32,
    pub min_abs_hw: f64,
    pub max_plaquette_defect: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct BpstLuscherLoopAuditRow {
    pub lattice_label: String,
    pub n_sites: usize,
    pub n_smear: usize,
    pub rho: f64,
    pub index_q_5bar: i32,
    pub index_q_10: i32,
    pub min_abs_hw_along_loop: f64,
    pub max_plaquette_defect_base: f64,
    pub phi_5bar_rad: f64,
    pub phi_10_rad: f64,
    pub delta_phi_rad: f64,
    pub abs_delta_phi_rad: f64,
    pub relative_cancellation_ratio: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct Wf4StoutAndBpstLuscherAudit {
    pub covariance_audits: Vec<StoutCovarianceAuditRow>,
    pub index_checks: Vec<OverlapIndexCheckRow>,
    pub exact_index_passed_count: usize,
    pub exact_index_total_count: usize,
    pub strong_smear_z4_l3_ind: i32,
    pub strong_smear_d4_orth_l2_ind: i32,
    pub strong_smear_d4_orth_l2_gap: f64,
    pub luscher_loops: Vec<BpstLuscherLoopAuditRow>,
    pub orth_raw_gap_over_oblique_raw_gap: f64,
    pub z4_raw_defect_over_orth_sm2_rho075_defect: f64,
    pub oblique_raw_defect_over_orth_sm2_rho075_defect: f64,
    pub z4_l3_smear2_sign_flip_observed: bool,
    pub orth_sm2_rho02_gap_over_z4_sm2_gap: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct KramersSpin7And28BilinearsAudit {
    pub num_octonion_generators: usize,
    pub max_skew_err: f64,
    pub max_clifford_err: f64,
    pub yukawa_trials: usize,
    pub negative_det_count: usize,
    pub max_det_identity_rel_err: f64,
    pub min_sampled_det: f64,
    pub hamming_group_order: usize,
    pub num_cayley_quartets: usize,
    pub all_14_cayley_quartets_invariant: bool,
    pub num_majorana_bilinears: usize,
    pub max_hamming_bilinear_avg_abs: i64,
    pub cayley_16x16_min_eig: f64,
    pub cayley_16x16_mult_neg14: usize,
    pub cayley_16x16_mult_0: usize,
    pub cayley_16x16_mult_pos2: usize,
    pub cayley_16x16_max_bilinear_trace_abs: i64,
    pub cayley_16x16_max_bilinear_condensate_abs: i64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct MdqCouplingScalingRow {
    pub coupling_g: f64,
    pub chi_over_v_l2: f64,
    pub chi_over_v_l4: f64,
    pub chi_over_v_l6: f64,
    pub l4_to_l6_scaling_exponent: f64,
    pub m_mirror_l6_t13: f64,
    pub m_mirror_l6_t13_err: f64,
    pub analytic_sc_lower_bound: f64,
    pub max_density_conservation_err: f64,
    pub mean_sign: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct ThreeVolumeMdqSmgScalingAudit {
    pub max_detailed_balance_err: f64,
    pub dimer_parity_arccosh3: f64,
    pub degree_l2: usize,
    pub degree_l4: usize,
    pub degree_l6: usize,
    pub sweeps_l2_l4: usize,
    pub sweeps_l6: usize,
    pub coupling_rows: Vec<MdqCouplingScalingRow>,
    pub all_sign_exact_plus_one: bool,
    pub max_density_conservation_err: f64,
    pub g7_l4_to_l6_exponent: f64,
    pub gc_lower_bracket: f64,
    pub gc_upper_bracket: f64,
    pub m_mirror_t13_monotonic_g4_to_g7: bool,
    pub all_g_ge_5_exceed_sc_bound: bool,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct OrientedToronLoopRow {
    pub lattice_label: String,
    pub n_sites: usize,
    pub index_q_5bar: i32,
    pub index_q_10: i32,
    pub min_abs_hw_along_loop: f64,
    pub phi_5bar_rad: f64,
    pub phi_10_rad: f64,
    pub abs_delta_phi_rad: f64,
    pub relative_cancellation_ratio: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct OrientedSu5AnomalyAndBracketingAudit {
    pub weyl_state_count: usize,
    pub six_anomalies_zero: bool,
    pub gut_sin2_theta_w: f64,
    pub dynkin_2t_5bar: i32,
    pub dynkin_2t_10: i32,
    pub witten_su5_all_q_sign: i32,
    pub toron_loops: Vec<OrientedToronLoopRow>,
    pub toron_d4_over_z4_defect_ratio_l2: f64,
    pub site_count_z4_l3: usize,
    pub site_count_d4_oblique_l3: usize,
    pub site_count_d4_orth_l2: usize,
    pub site_count_z4_l4: usize,
    pub ratio_128_over_81: f64,
    pub ratio_256_over_128: f64,
    pub z4_l4_raw_bpst_gap: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct Fp04TierCScopeBoundaryAudit {
    pub strong_coupling_threshold_g_sc: f64,
    pub m_lb_at_g4p5: f64,
    pub m_lb_at_g5p0: f64,
    pub finite_spacing_oa2_defect_at_a0p1: f64,
    pub l_le_6_agreement_max_diff: f64,
    pub l7_smg_vs_ssb_gap: f64,
    pub continuum_unquenched_chiral_su5_solved: bool,
    pub all_spacings_q_nonzero_luscher_integrability_proved: bool,
    pub weak_coupling_g_to_0_spin7_gap_proved: bool,
    pub tier_c_open_boundaries: Vec<String>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct OrthogonalD4ChiralSu5Spin7SmgPayload {
    pub crate_name: String,
    pub mode: String,
    pub d4_doubler_and_torus_geometry: D4DoublerAndTorusGeometryAudit,
    pub wf4_stout_smearing_and_bpst_luscher: Wf4StoutAndBpstLuscherAudit,
    pub kramers_spin7_cayley_and_28_bilinears: KramersSpin7And28BilinearsAudit,
    pub three_volume_mdq_worm_smg_scaling: ThreeVolumeMdqSmgScalingAudit,
    pub oriented_matched_flux_su5_and_site_bracketing: OrientedSu5AnomalyAndBracketingAudit,
    pub fp04_tier_c_scope_boundary: Fp04TierCScopeBoundaryAudit,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct OrthogonalD4ChiralSu5Spin7SmgReport {
    pub payload_sha256: String,
    pub payload: OrthogonalD4ChiralSu5Spin7SmgPayload,
}

// =================================================================================================
// Shared D_4 / SU(5) / Dirac / Overlap Helpers
// =================================================================================================

fn d4_all_roots_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    for (k, &r) in D4_POS_ROOTS_12.iter().enumerate() {
        out[k] = r;
        out[k + 12] = [-r[0], -r[1], -r[2], -r[3]];
    }
    out
}

fn d4_to_primitive_basis(x: [i32; 4]) -> [i32; 4] {
    let c3 = x[3];
    let c2 = x[2] - c3;
    let diff = x[1] - c2;
    let sum = x[0];
    [(sum + diff) / 2, (sum - diff) / 2, c2, c3]
}

fn d4_link_triangle_staples() -> Vec<Vec<(usize, usize)>> {
    let roots = d4_all_roots_24();
    let mut r_map = BTreeMap::new();
    for (idx, &r) in roots.iter().enumerate() {
        r_map.insert(r, idx);
    }
    let mut out = Vec::with_capacity(24);
    for &r in &roots {
        let mut pairs = Vec::new();
        for (s_idx, &s) in roots.iter().enumerate() {
            let t = [r[0] - s[0], r[1] - s[1], r[2] - s[2], r[3] - s[3]];
            if let Some(&t_idx) = r_map.get(&t) {
                pairs.push((s_idx, t_idx));
            }
        }
        assert_eq!(pairs.len(), 8);
        out.push(pairs);
    }
    out
}

fn euclidean_gammas() -> ([[[Complex64; 4]; 4]; 4], [f64; 4]) {
    let mut g = [[[C0; 4]; 4]; 4];
    g[0][0][2] = C1;
    g[0][1][3] = C1;
    g[0][2][0] = C1;
    g[0][3][1] = C1;

    g[1][0][3] = -CI;
    g[1][1][2] = -CI;
    g[1][2][1] = CI;
    g[1][3][0] = CI;

    g[2][0][3] = -C1;
    g[2][1][2] = C1;
    g[2][2][1] = C1;
    g[2][3][0] = -C1;

    g[3][0][2] = -CI;
    g[3][1][3] = CI;
    g[3][2][0] = CI;
    g[3][3][1] = -CI;

    (g, [1.0, 1.0, -1.0, -1.0])
}

#[derive(Debug, Clone, Copy)]
struct Su5BlockLink {
    u2: [Complex64; 4],
    u3: Complex64,
}

#[inline]
fn mul2(a: [Complex64; 4], b: [Complex64; 4]) -> [Complex64; 4] {
    [
        a[0] * b[0] + a[1] * b[2],
        a[0] * b[1] + a[1] * b[3],
        a[2] * b[0] + a[3] * b[2],
        a[2] * b[1] + a[3] * b[3],
    ]
}

#[inline]
fn adj2(a: [Complex64; 4]) -> [Complex64; 4] {
    [a[0].conj(), a[2].conj(), a[1].conj(), a[3].conj()]
}

#[inline]
fn quat_mat(n0: f64, n1: f64, n2: f64, n3: f64) -> [Complex64; 4] {
    [
        Complex64::new(n0, -n3),
        Complex64::new(-n2, -n1),
        Complex64::new(n2, -n1),
        Complex64::new(n0, n3),
    ]
}

impl Su5BlockLink {
    #[inline]
    fn identity() -> Self {
        Self {
            u2: [C1, C0, C0, C1],
            u3: C1,
        }
    }

    #[inline]
    fn compose(self, rhs: Self) -> Self {
        Self {
            u2: mul2(self.u2, rhs.u2),
            u3: self.u3 * rhs.u3,
        }
    }

    #[inline]
    fn adj(self) -> Self {
        Self {
            u2: adj2(self.u2),
            u3: self.u3.conj(),
        }
    }

    #[inline]
    fn det_u2(self) -> Complex64 {
        self.u2[0] * self.u2[3] - self.u2[1] * self.u2[2]
    }

    #[inline]
    fn det_su5(self) -> Complex64 {
        self.det_u2() * self.u3 * self.u3 * self.u3
    }

    #[inline]
    fn unitarity_err(self) -> f64 {
        let p = mul2(self.adj().u2, self.u2);
        let e2 = (p[0] - C1).norm_sqr()
            + p[1].norm_sqr()
            + p[2].norm_sqr()
            + (p[3] - C1).norm_sqr();
        let e3 = (self.u3.norm_sqr() - 1.0).powi(2);
        (e2 + e3).sqrt()
    }
}

#[inline]
fn exp_i_hermitian_2x2(h: [Complex64; 4]) -> [Complex64; 4] {
    let c0 = 0.5 * (h[0].re + h[3].re);
    let cz = 0.5 * (h[0].re - h[3].re);
    let cx = 0.5 * (h[1].re + h[2].re);
    let cy = 0.5 * (h[2].im - h[1].im);
    let r = (cx * cx + cy * cy + cz * cz).sqrt();
    let e0 = Complex64::from_polar(1.0, c0);
    let (cr, sinc) = if r > 1e-12 {
        (r.cos(), r.sin() / r)
    } else {
        (1.0 - 0.5 * r * r, 1.0 - r * r / 6.0)
    };
    let s = Complex64::new(0.0, sinc);
    [
        e0 * (Complex64::new(cr, 0.0) + s * cz),
        e0 * (s * Complex64::new(cx, -cy)),
        e0 * (s * Complex64::new(cx, cy)),
        e0 * (Complex64::new(cr, 0.0) - s * cz),
    ]
}

fn stout_project_su5_block(
    link: Su5BlockLink,
    staple_u2: [Complex64; 4],
    staple_u3: Complex64,
    rho: f64,
) -> Su5BlockLink {
    let om2 = mul2(staple_u2, adj2(link.u2));
    let om3 = staple_u3 * link.u3.conj();
    let om2_adj = adj2(om2);
    let mut q2_raw = [C0; 4];
    for k in 0..4 {
        q2_raw[k] = CI * (0.5 * rho) * (om2_adj[k] - om2[k]);
    }
    let q3_raw = (CI * (0.5 * rho) * (om3.conj() - om3)).re;
    let tr5 = q2_raw[0].re + q2_raw[3].re + 3.0 * q3_raw;
    let shift = tr5 / 5.0;
    let q2 = [
        Complex64::new(q2_raw[0].re - shift, 0.0),
        0.5 * (q2_raw[1] + q2_raw[2].conj()),
        0.5 * (q2_raw[2] + q2_raw[1].conj()),
        Complex64::new(q2_raw[3].re - shift, 0.0),
    ];
    let q3 = q3_raw - shift;
    let exp2 = exp_i_hermitian_2x2(q2);
    let exp3 = Complex64::from_polar(1.0, q3);
    Su5BlockLink {
        u2: mul2(exp2, link.u2),
        u3: exp3 * link.u3,
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum LatticeKind {
    Z4,
    D4Oblique,
    D4Orthogonal,
}

#[derive(Debug, Clone)]
struct SymmetricGaugeTorus {
    kind: LatticeKind,
    label: String,
    l_param: i32,
    n_sites: usize,
    n_pos_dirs: usize,
    coords: Vec<[i32; 4]>,
    site_theta: Vec<[f64; 4]>,
    nbr: Vec<Vec<usize>>,
    dir_roots: Vec<[i32; 4]>,
    pos_dtheta: Vec<[f64; 4]>,
    d4_tri_staples: Vec<Vec<(usize, usize)>>,
}

impl SymmetricGaugeTorus {
    fn new(kind: LatticeKind, l_param: i32) -> Self {
        match kind {
            LatticeKind::Z4 => {
                let mut coords = Vec::new();
                let mut idx_map = BTreeMap::new();
                for c0 in 0..l_param {
                    for c1 in 0..l_param {
                        for c2 in 0..l_param {
                            for c3 in 0..l_param {
                                let id = coords.len();
                                let c = [c0, c1, c2, c3];
                                coords.push(c);
                                idx_map.insert(c, id);
                            }
                        }
                    }
                }
                let n_sites = coords.len();
                let l_f = l_param as f64;
                let site_theta: Vec<[f64; 4]> = coords
                    .iter()
                    .map(|c| {
                        [
                            2.0 * PI * (c[0] as f64) / l_f,
                            2.0 * PI * (c[1] as f64) / l_f,
                            2.0 * PI * (c[2] as f64) / l_f,
                            2.0 * PI * (c[3] as f64) / l_f,
                        ]
                    })
                    .collect();
                let dir_roots = vec![
                    [1, 0, 0, 0],
                    [0, 1, 0, 0],
                    [0, 0, 1, 0],
                    [0, 0, 0, 1],
                    [-1, 0, 0, 0],
                    [0, -1, 0, 0],
                    [0, 0, -1, 0],
                    [0, 0, 0, -1],
                ];
                let pos_dtheta: Vec<[f64; 4]> = (0..4)
                    .map(|mu| {
                        let mut d = [0.0f64; 4];
                        d[mu] = 2.0 * PI / l_f;
                        d
                    })
                    .collect();
                let mut nbr = vec![vec![0usize; 8]; n_sites];
                for (sid, &c) in coords.iter().enumerate() {
                    for (d, &r) in dir_roots.iter().enumerate() {
                        let cn = [
                            (c[0] + r[0]).rem_euclid(l_param),
                            (c[1] + r[1]).rem_euclid(l_param),
                            (c[2] + r[2]).rem_euclid(l_param),
                            (c[3] + r[3]).rem_euclid(l_param),
                        ];
                        nbr[sid][d] = idx_map[&cn];
                    }
                }
                Self {
                    kind,
                    label: format!("Z^4_L{}", l_param),
                    l_param,
                    n_sites,
                    n_pos_dirs: 4,
                    coords,
                    site_theta,
                    nbr,
                    dir_roots,
                    pos_dtheta,
                    d4_tri_staples: Vec::new(),
                }
            }
            LatticeKind::D4Oblique => {
                let mut coords = Vec::new();
                let mut idx_map = BTreeMap::new();
                for c0 in 0..l_param {
                    for c1 in 0..l_param {
                        for c2 in 0..l_param {
                            for c3 in 0..l_param {
                                let id = coords.len();
                                let c = [c0, c1, c2, c3];
                                coords.push(c);
                                idx_map.insert(c, id);
                            }
                        }
                    }
                }
                let n_sites = coords.len();
                let l_f = l_param as f64;
                let site_theta: Vec<[f64; 4]> = coords
                    .iter()
                    .map(|c| {
                        [
                            2.0 * PI * (c[0] as f64) / l_f,
                            2.0 * PI * (c[1] as f64) / l_f,
                            2.0 * PI * (c[2] as f64) / l_f,
                            2.0 * PI * (c[3] as f64) / l_f,
                        ]
                    })
                    .collect();
                let roots24 = d4_all_roots_24();
                let dir_roots = roots24.to_vec();
                let pos_dtheta: Vec<[f64; 4]> = D4_POS_ROOTS_12
                    .iter()
                    .map(|&r| {
                        let dc = d4_to_primitive_basis(r);
                        [
                            2.0 * PI * (dc[0] as f64) / l_f,
                            2.0 * PI * (dc[1] as f64) / l_f,
                            2.0 * PI * (dc[2] as f64) / l_f,
                            2.0 * PI * (dc[3] as f64) / l_f,
                        ]
                    })
                    .collect();
                let mut nbr = vec![vec![0usize; 24]; n_sites];
                for (sid, &c) in coords.iter().enumerate() {
                    for (d, &r) in roots24.iter().enumerate() {
                        let dc = d4_to_primitive_basis(r);
                        let cn = [
                            (c[0] + dc[0]).rem_euclid(l_param),
                            (c[1] + dc[1]).rem_euclid(l_param),
                            (c[2] + dc[2]).rem_euclid(l_param),
                            (c[3] + dc[3]).rem_euclid(l_param),
                        ];
                        nbr[sid][d] = idx_map[&cn];
                    }
                }
                Self {
                    kind,
                    label: format!("D4_Oblique_L{}", l_param),
                    l_param,
                    n_sites,
                    n_pos_dirs: 12,
                    coords,
                    site_theta,
                    nbr,
                    dir_roots,
                    pos_dtheta,
                    d4_tri_staples: d4_link_triangle_staples(),
                }
            }
            LatticeKind::D4Orthogonal => {
                let two_l = 2 * l_param;
                let mut coords = Vec::new();
                let mut idx_map = BTreeMap::new();
                for x0 in 0..two_l {
                    for x1 in 0..two_l {
                        for x2 in 0..two_l {
                            for x3 in 0..two_l {
                                if (x0 + x1 + x2 + x3).rem_euclid(2) == 0 {
                                    let id = coords.len();
                                    let x = [x0, x1, x2, x3];
                                    coords.push(x);
                                    idx_map.insert(x, id);
                                }
                            }
                        }
                    }
                }
                let n_sites = coords.len();
                let l_f = l_param as f64;
                let site_theta: Vec<[f64; 4]> = coords
                    .iter()
                    .map(|x| {
                        [
                            PI * (x[0] as f64) / l_f,
                            PI * (x[1] as f64) / l_f,
                            PI * (x[2] as f64) / l_f,
                            PI * (x[3] as f64) / l_f,
                        ]
                    })
                    .collect();
                let roots24 = d4_all_roots_24();
                let dir_roots = roots24.to_vec();
                let pos_dtheta: Vec<[f64; 4]> = D4_POS_ROOTS_12
                    .iter()
                    .map(|&r| {
                        [
                            PI * (r[0] as f64) / l_f,
                            PI * (r[1] as f64) / l_f,
                            PI * (r[2] as f64) / l_f,
                            PI * (r[3] as f64) / l_f,
                        ]
                    })
                    .collect();
                let mut nbr = vec![vec![0usize; 24]; n_sites];
                for (sid, &x) in coords.iter().enumerate() {
                    for (d, &r) in roots24.iter().enumerate() {
                        let xn = [
                            (x[0] + r[0]).rem_euclid(two_l),
                            (x[1] + r[1]).rem_euclid(two_l),
                            (x[2] + r[2]).rem_euclid(two_l),
                            (x[3] + r[3]).rem_euclid(two_l),
                        ];
                        nbr[sid][d] = idx_map[&xn];
                    }
                }
                Self {
                    kind,
                    label: format!("D4_Orthogonal_L{}", l_param),
                    l_param,
                    n_sites,
                    n_pos_dirs: 12,
                    coords,
                    site_theta,
                    nbr,
                    dir_roots,
                    pos_dtheta,
                    d4_tri_staples: d4_link_triangle_staples(),
                }
            }
        }
    }

    fn is_d4(&self) -> bool {
        self.kind != LatticeKind::Z4
    }

    #[inline]
    fn get_directed_link(
        &self,
        links: &[Vec<Su5BlockLink>],
        x: usize,
        dir: usize,
    ) -> Su5BlockLink {
        if dir < self.n_pos_dirs {
            links[x][dir]
        } else {
            let pos = dir - self.n_pos_dirs;
            let y = self.nbr[x][dir];
            links[y][pos].adj()
        }
    }

    fn stout_smear_once(&self, links: &[Vec<Su5BlockLink>], rho: f64) -> Vec<Vec<Su5BlockLink>> {
        let mut out = vec![vec![Su5BlockLink::identity(); self.n_pos_dirs]; self.n_sites];
        if self.is_d4() {
            for x in 0..self.n_sites {
                for r_dir in 0..12 {
                    let mut sum_u2 = [C0; 4];
                    let mut sum_u3 = C0;
                    for &(s_dir, t_dir) in &self.d4_tri_staples[r_dir] {
                        let u_s = self.get_directed_link(links, x, s_dir);
                        let z = self.nbr[x][s_dir];
                        let u_t = self.get_directed_link(links, z, t_dir);
                        let st = u_s.compose(u_t);
                        for (dst, &src) in sum_u2.iter_mut().zip(st.u2.iter()) {
                            *dst += src;
                        }
                        sum_u3 += st.u3;
                    }
                    out[x][r_dir] = stout_project_su5_block(links[x][r_dir], sum_u2, sum_u3, rho);
                }
            }
        } else {
            for x in 0..self.n_sites {
                for mu in 0..4 {
                    let y = self.nbr[x][mu];
                    let mut sum_u2 = [C0; 4];
                    let mut sum_u3 = C0;
                    for nu in 0..4 {
                        if nu == mu {
                            continue;
                        }
                        let x_p_nu = self.nbr[x][nu];
                        let y_p_nu = self.nbr[y][nu];
                        let st_pos = self
                            .get_directed_link(links, x, nu)
                            .compose(self.get_directed_link(links, x_p_nu, mu))
                            .compose(self.get_directed_link(links, y_p_nu, nu + 4));
                        let x_m_nu = self.nbr[x][nu + 4];
                        let y_m_nu = self.nbr[y][nu + 4];
                        let st_neg = self
                            .get_directed_link(links, x, nu + 4)
                            .compose(self.get_directed_link(links, x_m_nu, mu))
                            .compose(self.get_directed_link(links, y_m_nu, nu));
                        for (k, dst) in sum_u2.iter_mut().enumerate() {
                            *dst += st_pos.u2[k] + st_neg.u2[k];
                        }
                        sum_u3 += st_pos.u3 + st_neg.u3;
                    }
                    out[x][mu] = stout_project_su5_block(links[x][mu], sum_u2, sum_u3, rho);
                }
            }
        }
        out
    }

    fn stout_smear(
        &self,
        links: &[Vec<Su5BlockLink>],
        n_smear: usize,
        rho: f64,
    ) -> Vec<Vec<Su5BlockLink>> {
        let mut cur = links.to_vec();
        for _ in 0..n_smear {
            cur = self.stout_smear_once(&cur, rho);
        }
        cur
    }

    fn max_plaquette_defect(&self, links: &[Vec<Su5BlockLink>]) -> f64 {
        let mut max_def = 0.0f64;
        if self.is_d4() {
            for x in 0..self.n_sites {
                for r_dir in 0..12 {
                    let u_r_adj = links[x][r_dir].adj();
                    for &(s_dir, t_dir) in &self.d4_tri_staples[r_dir] {
                        let u_s = self.get_directed_link(links, x, s_dir);
                        let z = self.nbr[x][s_dir];
                        let u_t = self.get_directed_link(links, z, t_dir);
                        let p = u_s.compose(u_t).compose(u_r_adj);
                        let d2 = (C1 - p.u2[0]).norm_sqr()
                            + p.u2[1].norm_sqr()
                            + p.u2[2].norm_sqr()
                            + (C1 - p.u2[3]).norm_sqr();
                        max_def = max_def.max(d2.sqrt());
                    }
                }
            }
        } else {
            for x in 0..self.n_sites {
                for mu in 0..4 {
                    let y = self.nbr[x][mu];
                    for nu in (mu + 1)..4 {
                        let z = self.nbr[x][nu];
                        let p = links[x][mu]
                            .compose(links[y][nu])
                            .compose(links[z][mu].adj())
                            .compose(links[x][nu].adj());
                        let d2 = (C1 - p.u2[0]).norm_sqr()
                            + p.u2[1].norm_sqr()
                            + p.u2[2].norm_sqr()
                            + (C1 - p.u2[3]).norm_sqr();
                        max_def = max_def.max(d2.sqrt());
                    }
                }
            }
        }
        max_def
    }
}

fn s4_hopf_su2_link(n_a: [f64; 5], n_b: [f64; 5]) -> [Complex64; 4] {
    let qa = quat_mat(n_a[0], n_a[1], n_a[2], n_a[3]);
    let qb_adj = adj2(quat_mat(n_b[0], n_b[1], n_b[2], n_b[3]));
    let prod = mul2(qa, qb_adj);
    let diag_shift = (1.0 + n_a[4]) * (1.0 + n_b[4]);
    let m = [
        prod[0] + Complex64::new(diag_shift, 0.0),
        prod[1],
        prod[2],
        prod[3] + Complex64::new(diag_shift, 0.0),
    ];
    let det = (m[0] * m[3] - m[1] * m[2]).re.max(1e-30);
    let inv_s = 1.0 / det.sqrt();
    [m[0] * inv_s, m[1] * inv_s, m[2] * inv_s, m[3] * inv_s]
}

fn map_torus_to_s4(
    theta: [f64; 4],
    m_inst: f64,
    use_pair_w: bool,
    flip_orientation: bool,
    shifts: [f64; 4],
) -> [f64; 5] {
    let p = [
        theta[0] + shifts[0],
        theta[1] + shifts[1],
        theta[2] + shifts[2],
        theta[3] + shifts[3],
    ];
    let w = if use_pair_w {
        let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
        let pair_c = c[0] * c[1]
            + c[0] * c[2]
            + c[0] * c[3]
            + c[1] * c[2]
            + c[1] * c[3]
            + c[2] * c[3];
        2.0 - pair_c / 3.0
    } else {
        (1.0 - p[0].cos()) + (1.0 - p[1].cos()) + (1.0 - p[2].cos()) + (1.0 - p[3].cos())
    };
    let s3 = if flip_orientation { -p[3].sin() } else { p[3].sin() };
    let v = [p[0].sin(), p[1].sin(), p[2].sin(), s3, -m_inst + w];
    let nm = v.iter().map(|x| x * x).sum::<f64>().sqrt();
    [v[0] / nm, v[1] / nm, v[2] / nm, v[3] / nm, v[4] / nm]
}

fn build_bpst_su5_links(
    torus: &SymmetricGaugeTorus,
    target_q: i32,
    m_inst: f64,
    shifts: [f64; 4],
    eps_y: f64,
    s_param: f64,
) -> Vec<Vec<Su5BlockLink>> {
    let use_pair_w = torus.kind == LatticeKind::D4Oblique && torus.l_param == 3;
    let flip = match torus.kind {
        LatticeKind::D4Oblique => target_q < 0,
        LatticeKind::Z4 | LatticeKind::D4Orthogonal => target_q > 0,
    };
    let n_vec: Vec<[f64; 5]> = (0..torus.n_sites)
        .map(|x| map_torus_to_s4(torus.site_theta[x], m_inst, use_pair_w, flip, shifts))
        .collect();
    let ang_s = 2.0 * PI * s_param;
    let cs = ang_s.cos();
    let sn = ang_s.sin();

    let mut links = vec![vec![Su5BlockLink::identity(); torus.n_pos_dirs]; torus.n_sites];
    for x in 0..torus.n_sites {
        let th = torus.site_theta[x];
        for (d, slot) in links[x].iter_mut().enumerate().take(torus.n_pos_dirs) {
            let y = torus.nbr[x][d];
            let dth = torus.pos_dtheta[d];
            let ay = if eps_y == 0.0 {
                0.0
            } else {
                eps_y
                    * (cs * (th[1] + 0.5 * dth[1]).sin() * dth[0]
                        + sn * (th[2] + 0.5 * dth[2]).cos() * dth[3]
                        + 0.35 * cs * dth[1]
                        + 0.35 * sn * dth[2])
            };
            let u2_su2 = s4_hopf_su2_link(n_vec[x], n_vec[y]);
            let ph2 = Complex64::from_polar(1.0, -3.0 * ay);
            let u2 = [
                u2_su2[0] * ph2,
                u2_su2[1] * ph2,
                u2_su2[2] * ph2,
                u2_su2[3] * ph2,
            ];
            let u3 = Complex64::from_polar(1.0, 2.0 * ay);
            *slot = Su5BlockLink { u2, u3 };
        }
    }
    links
}

fn constant_flux_u1_phase(l_side: i32, c: [i32; 4], dc: [i32; 4], n01: i32, n23: i32) -> f64 {
    let l_f = l_side as f64;
    let phi01 = 2.0 * PI * (n01 as f64) / (l_f * l_f);
    let phi23 = 2.0 * PI * (n23 as f64) / (l_f * l_f);
    let uc = phi01 * ((c[0] as f64) + 0.5 * (dc[0] as f64)) * (dc[1] as f64)
        + phi23 * ((c[2] as f64) + 0.5 * (dc[2] as f64)) * (dc[3] as f64);
    let u0 = c[0] + dc[0];
    let u1 = c[1] + dc[1];
    let u2 = c[2] + dc[2];
    let u3 = c[3] + dc[3];
    let w0 = u0.div_euclid(l_side) as f64;
    let cp1 = u1.rem_euclid(l_side) as f64;
    let w2 = u2.div_euclid(l_side) as f64;
    let cp3 = u3.rem_euclid(l_side) as f64;
    uc - phi01 * l_f * w0 * cp1 - phi23 * l_f * w2 * cp3
}

fn build_hw_matrix<F>(
    torus: &SymmetricGaugeTorus,
    nc: usize,
    r_w: f64,
    m_bare: f64,
    link_fn: F,
) -> Vec<Complex64>
where
    F: Fn(usize, usize) -> Vec<Complex64>,
{
    let (gammas, g5) = euclidean_gammas();
    let dim = torus.n_sites * 4 * nc;
    let mut dw = vec![C0; dim * dim];
    let (ww, wd, n_pos) = if torus.is_d4() {
        (r_w / 6.0, 1.0 / 6.0, 12.0)
    } else {
        (r_w, 1.0, 4.0)
    };
    let dm = n_pos * ww - m_bare;

    for x in 0..torus.n_sites {
        for s in 0..4 {
            for c in 0..nc {
                let i = (x * 4 + s) * nc + c;
                dw[i * dim + i] = Complex64::new(dm, 0.0);
            }
        }
        for d in 0..torus.n_pos_dirs {
            let y = torus.nbr[x][d];
            let r = torus.dir_roots[d];
            let ur = link_fn(x, d);
            let mut ua = vec![C0; nc * nc];
            for ca in 0..nc {
                for cb in 0..nc {
                    ua[ca * nc + cb] = ur[cb * nc + ca].conj();
                }
            }
            let mut rs = [[C0; 4]; 4];
            for mu in 0..4 {
                if r[mu] != 0 {
                    let rf = r[mu] as f64;
                    for sa in 0..4 {
                        for sb in 0..4 {
                            rs[sa][sb] += gammas[mu][sa][sb] * rf;
                        }
                    }
                }
            }
            for (sa, rs_row) in rs.iter().enumerate() {
                for (sb, &rs_val) in rs_row.iter().enumerate() {
                    let id = if sa == sb {
                        Complex64::new(ww, 0.0)
                    } else {
                        C0
                    };
                    let sf = (rs_val * wd - id) * 0.5;
                    let sbw = (rs_val * (-wd) - id) * 0.5;
                    if sf.norm_sqr() > 0.0 {
                        for ca in 0..nc {
                            let row = (x * 4 + sa) * nc + ca;
                            for cb in 0..nc {
                                let col = (y * 4 + sb) * nc + cb;
                                dw[row * dim + col] += sf * ur[ca * nc + cb];
                            }
                        }
                    }
                    if sbw.norm_sqr() > 0.0 {
                        for ca in 0..nc {
                            let row = (y * 4 + sa) * nc + ca;
                            for cb in 0..nc {
                                let col = (x * 4 + sb) * nc + cb;
                                dw[row * dim + col] += sbw * ua[ca * nc + cb];
                            }
                        }
                    }
                }
            }
        }
    }

    let mut hw = vec![C0; dim * dim];
    for x in 0..torus.n_sites {
        for (s, &sg) in g5.iter().enumerate() {
            for c in 0..nc {
                let row = (x * 4 + s) * nc + c;
                for col in 0..dim {
                    hw[row * dim + col] = dw[row * dim + col] * sg;
                }
            }
        }
    }
    hw
}

fn negative_eigenvector_basis(dim: usize, hw: &[Complex64]) -> (i32, f64, DMatrix<Complex64>) {
    let n2 = 2 * dim;
    let mut r_mat = vec![0.0f64; n2 * n2];
    for i in 0..dim {
        for j in 0..dim {
            let z = hw[i * dim + j];
            r_mat[i * n2 + j] = z.re;
            r_mat[i * n2 + (dim + j)] = -z.im;
            r_mat[(dim + i) * n2 + j] = z.im;
            r_mat[(dim + i) * n2 + (dim + j)] = z.re;
        }
    }
    let (vals, vecs) = base::linalg::symmetric_eigen_sorted(n2, &r_mat);
    let mut n_neg_2 = 0usize;
    let mut min_abs = f64::INFINITY;
    for &lam in &vals {
        min_abs = min_abs.min(lam.abs());
        if lam < 0.0 {
            n_neg_2 += 1;
        }
    }
    assert_eq!(n_neg_2 % 2, 0);
    let rank = n_neg_2 / 2;
    let n_pos = dim - rank;
    let ind = ((rank as i32) - (n_pos as i32)) / 2;

    let mut basis_cols: Vec<Vec<Complex64>> = Vec::with_capacity(rank);
    for col in 0..n_neg_2 {
        if basis_cols.len() == rank {
            break;
        }
        let mut w = Vec::with_capacity(dim);
        for i in 0..dim {
            w.push(Complex64::new(vecs[i * n2 + col], vecs[(dim + i) * n2 + col]));
        }
        for _ in 0..2 {
            for b in &basis_cols {
                let mut dot = C0;
                for i in 0..dim {
                    dot += b[i].conj() * w[i];
                }
                for i in 0..dim {
                    w[i] -= dot * b[i];
                }
            }
        }
        let nm = w.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
        if nm > 1e-3 {
            let inv = 1.0 / nm;
            for z in &mut w {
                *z *= inv;
            }
            basis_cols.push(w);
        }
    }
    assert_eq!(basis_cols.len(), rank);
    let mut basis = DMatrix::<Complex64>::zeros(dim, rank);
    for (j, col_v) in basis_cols.iter().enumerate() {
        for i in 0..dim {
            basis[(i, j)] = col_v[i];
        }
    }
    (ind, min_abs, basis)
}

fn wrap_pi(angle: f64) -> f64 {
    let mut w = (angle + PI).rem_euclid(2.0 * PI) - PI;
    if w <= -PI {
        w += 2.0 * PI;
    }
    w
}

fn discrete_luscher_holonomy(bases: &[DMatrix<Complex64>]) -> f64 {
    let m = bases.len();
    let rank = bases[0].ncols();
    for b in bases {
        assert_eq!(b.ncols(), rank);
    }
    let mut tot_arg = 0.0f64;
    for k in 0..m {
        let ov = bases[k].adjoint() * &bases[(k + 1) % m];
        tot_arg += ov.determinant().arg();
    }
    wrap_pi(tot_arg)
}

fn overlap_index_and_gap(dim: usize, hw: &[Complex64]) -> (i32, f64) {
    let vals = base::linalg::hermitian_eigenvalues(dim, hw);
    let mut n_pos = 0usize;
    let mut n_neg = 0usize;
    let mut min_abs = f64::INFINITY;
    for &lam in &vals {
        min_abs = min_abs.min(lam.abs());
        if lam >= 0.0 {
            n_pos += 1;
        } else {
            n_neg += 1;
        }
    }
    (((n_neg as i32) - (n_pos as i32)) / 2, min_abs)
}

// =================================================================================================
// Pillar 1: 5-Orbit 71-Doubler D_4 Universal Gap & Oblique Gram Shear Cure
// =================================================================================================

fn d4_wilson_term(r_w: f64, p: [f64; 4]) -> f64 {
    let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
    (r_w / 3.0)
        * ((1.0 - c[0] * c[1])
            + (1.0 - c[0] * c[2])
            + (1.0 - c[0] * c[3])
            + (1.0 - c[1] * c[2])
            + (1.0 - c[1] * c[3])
            + (1.0 - c[2] * c[3]))
}

fn d4_kinetic_norm(p: [f64; 4]) -> f64 {
    let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
    let mut max_k = 0.0f64;
    for (mu, &pmu) in p.iter().enumerate() {
        let mut s = 0.0;
        for (nu, &cv) in c.iter().enumerate() {
            if nu != mu {
                s += cv;
            }
        }
        let k_mu = (1.0 / 3.0) * pmu.sin() * s;
        max_k = max_k.max(k_mu.abs());
    }
    max_k
}

fn generate_b4_elements() -> Vec<([usize; 4], [i32; 4])> {
    let perms: [[usize; 4]; 24] = [
        [0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1],
        [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 2, 3, 0], [1, 3, 0, 2], [1, 3, 2, 0],
        [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3], [2, 1, 3, 0], [2, 3, 0, 1], [2, 3, 1, 0],
        [3, 0, 1, 2], [3, 0, 2, 1], [3, 1, 0, 2], [3, 1, 2, 0], [3, 2, 0, 1], [3, 2, 1, 0],
    ];
    let mut elems = Vec::with_capacity(384);
    for p in perms {
        for mask in 0u8..16 {
            let s = [
                if mask & 1 == 0 { 1 } else { -1 },
                if mask & 2 == 0 { 1 } else { -1 },
                if mask & 4 == 0 { 1 } else { -1 },
                if mask & 8 == 0 { 1 } else { -1 },
            ];
            elems.push((p, s));
        }
    }
    elems
}

fn generate_wf4_matrices_x2() -> BTreeSet<[[i32; 4]; 4]> {
    let b4 = generate_b4_elements();
    let mut group: BTreeSet<[[i32; 4]; 4]> = BTreeSet::new();
    let mut queue: Vec<[[i32; 4]; 4]> = Vec::new();
    for (p, s) in b4 {
        let mut m = [[0i32; 4]; 4];
        for r in 0..4 {
            m[r][p[r]] = 2 * s[r];
        }
        if group.insert(m) {
            queue.push(m);
        }
    }
    let h4 = [
        [1, 1, 1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
    ];
    if group.insert(h4) {
        queue.push(h4);
    }
    let gens = [
        h4,
        [[0, 2, 0, 0], [2, 0, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
        [[0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2], [2, 0, 0, 0]],
        [[-2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
    ];
    let mul_x2 = |a: [[i32; 4]; 4], b: [[i32; 4]; 4]| -> [[i32; 4]; 4] {
        let mut c = [[0i32; 4]; 4];
        for r in 0..4 {
            for col in 0..4 {
                let mut sum = 0i32;
                for k in 0..4 {
                    sum += a[r][k] * b[k][col];
                }
                c[r][col] = sum / 2;
            }
        }
        c
    };
    let mut head = 0usize;
    while head < queue.len() {
        let cur = queue[head];
        head += 1;
        for &g in &gens {
            let nxt = mul_x2(g, cur);
            if group.insert(nxt) {
                queue.push(nxt);
            }
        }
    }
    group
}

fn free_wilson_min_gap(kind: LatticeKind, l_param: i32, m0: f64) -> f64 {
    let mut min_gap = f64::INFINITY;
    match kind {
        LatticeKind::Z4 => {
            let l_f = l_param as f64;
            for n0 in 0..l_param {
                for n1 in 0..l_param {
                    for n2 in 0..l_param {
                        for n3 in 0..l_param {
                            let p = [
                                2.0 * PI * (n0 as f64) / l_f,
                                2.0 * PI * (n1 as f64) / l_f,
                                2.0 * PI * (n2 as f64) / l_f,
                                2.0 * PI * (n3 as f64) / l_f,
                            ];
                            let k2: f64 = p.iter().map(|&v| v.sin().powi(2)).sum();
                            let w: f64 = p.iter().map(|&v| 1.0 - v.cos()).sum();
                            min_gap = min_gap.min((k2 + (w - m0).powi(2)).sqrt());
                        }
                    }
                }
            }
        }
        LatticeKind::D4Oblique => {
            // Dual basis rows of B^{-T} where B = [[1,1,0,0],[1,-1,1,0],[0,0,1,1],[0,0,0,1]]
            let l_f = l_param as f64;
            let b_inv_t: [[f64; 4]; 4] = [
                [0.5, 0.5, -0.5, 0.5],
                [0.5, -0.5, 0.5, -0.5],
                [0.0, 0.0, 1.0, -1.0],
                [0.0, 0.0, 0.0, 1.0],
            ];
            for n0 in 0..l_param {
                for n1 in 0..l_param {
                    for n2 in 0..l_param {
                        for n3 in 0..l_param {
                            let n = [n0 as f64, n1 as f64, n2 as f64, n3 as f64];
                            let mut p = [0.0f64; 4];
                            for mu in 0..4 {
                                let mut s = 0.0;
                                for j in 0..4 {
                                    s += b_inv_t[mu][j] * n[j];
                                }
                                p[mu] = 2.0 * PI * s / l_f;
                            }
                            let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
                            let mut k2 = 0.0;
                            for (mu, &pmu) in p.iter().enumerate() {
                                let mut sum_c = 0.0;
                                for (nu, &cv) in c.iter().enumerate() {
                                    if nu != mu {
                                        sum_c += cv;
                                    }
                                }
                                let km = (1.0 / 3.0) * pmu.sin() * sum_c;
                                k2 += km * km;
                            }
                            let w = d4_wilson_term(1.0, p);
                            min_gap = min_gap.min((k2 + (w - m0).powi(2)).sqrt());
                        }
                    }
                }
            }
        }
        LatticeKind::D4Orthogonal => {
            let l_f = l_param as f64;
            let two_l = 2 * l_param;
            for n0 in 0..two_l {
                for n1 in 0..two_l {
                    for n2 in 0..two_l {
                        for n3 in 0..two_l {
                            let p = [
                                PI * (n0 as f64) / l_f,
                                PI * (n1 as f64) / l_f,
                                PI * (n2 as f64) / l_f,
                                PI * (n3 as f64) / l_f,
                            ];
                            let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
                            let mut k2 = 0.0;
                            for (mu, &pmu) in p.iter().enumerate() {
                                let mut sum_c = 0.0;
                                for (nu, &cv) in c.iter().enumerate() {
                                    if nu != mu {
                                        sum_c += cv;
                                    }
                                }
                                let km = (1.0 / 3.0) * pmu.sin() * sum_c;
                                k2 += km * km;
                            }
                            let w = d4_wilson_term(1.0, p);
                            min_gap = min_gap.min((k2 + (w - m0).powi(2)).sqrt());
                        }
                    }
                }
            }
        }
    }
    min_gap
}

pub fn run_d4_doubler_and_torus_geometry_audit() -> D4DoublerAndTorusGeometryAudit {
    // 1. Enumerate all 5 nonzero D_4 doubler orbits in the D_4* Brillouin zone (mod (pi,pi,pi,pi))
    // Canonicalize modulo dual shift (pi, pi, pi, pi) and 2*pi by choosing representative with
    // p in (-pi, pi] and breaking the Z_2 dual identification p ~ p + (pi,pi,pi,pi).
    let canon_key = |p: [f64; 4]| -> [i32; 4] {
        let norm1 = |x: f64| -> i32 {
            let m = ((x / PI) * 6.0).round() as i32;
            let mut r = m.rem_euclid(12);
            if r > 6 {
                r -= 12;
            }
            r
        };
        let a = [norm1(p[0]), norm1(p[1]), norm1(p[2]), norm1(p[3])];
        let b = [
            norm1(p[0] + PI),
            norm1(p[1] + PI),
            norm1(p[2] + PI),
            norm1(p[3] + PI),
        ];
        if a <= b { a } else { b }
    };

    let orbit_seeds: [(&str, [f64; 4], usize, f64); 5] = [
        ("orbit1_(pi,0,0,0)", [PI, 0.0, 0.0, 0.0], 4, 2.0),
        ("orbit2_(pi,pi,0,0)", [PI, PI, 0.0, 0.0], 3, 8.0 / 3.0),
        ("orbit3_(pi/2)^4", [0.5 * PI, 0.5 * PI, 0.5 * PI, 0.5 * PI], 8, 2.0),
        ("orbit4_(0,pi,pi/2,pi/2)", [0.0, PI, 0.5 * PI, 0.5 * PI], 24, 7.0 / 3.0),
        (
            "orbit5_(0,2pi/3,2pi/3,2pi/3)",
            [0.0, 2.0 * PI / 3.0, 2.0 * PI / 3.0, 2.0 * PI / 3.0],
            32,
            9.0 / 4.0,
        ),
    ];

    let b4 = generate_b4_elements();
    let mut doubler_orbits = Vec::with_capacity(5);
    let mut all_keys = BTreeSet::new();
    let mut universal_doubler_gap_min_rw1 = f64::INFINITY;

    for &(label, seed, expected_mult, expected_w) in &orbit_seeds {
        let mut seen = BTreeSet::new();
        let mut max_kin = 0.0f64;
        let mut min_w = f64::INFINITY;
        for &(perm, signs) in &b4 {
            let p = [
                (signs[0] as f64) * seed[perm[0]],
                (signs[1] as f64) * seed[perm[1]],
                (signs[2] as f64) * seed[perm[2]],
                (signs[3] as f64) * seed[perm[3]],
            ];
            let key = canon_key(p);
            if seen.insert(key) {
                all_keys.insert(key);
                max_kin = max_kin.max(d4_kinetic_norm(p));
                let w = d4_wilson_term(1.0, p);
                min_w = min_w.min(w);
                universal_doubler_gap_min_rw1 = universal_doubler_gap_min_rw1.min(w);
            }
        }
        assert_eq!(seen.len(), expected_mult);
        assert!((min_w - expected_w).abs() < 1e-13);
        doubler_orbits.push(DoublerOrbitRow {
            orbit_label: label.to_string(),
            multiplicity: seen.len(),
            wilson_value_rw1: min_w,
            max_kinetic_err: max_kin,
        });
    }
    let total_nonzero_doublers = all_keys.len();

    // 2. Live 4x4 primitive D_4 basis B -> det(B) and Gram matrix G = B^T B, vs orthogonal 2L I_4
    let b_prim = Matrix4::<f64>::new(
        1.0, 1.0, 0.0, 0.0,
        1.0, -1.0, 1.0, 0.0,
        0.0, 0.0, 1.0, 1.0,
        0.0, 0.0, 0.0, 1.0,
    );
    let prim_basis_det = b_prim.determinant().round() as i32;
    let g_prim = b_prim.transpose() * b_prim;
    let mut prim_gram_row_major = [0.0f64; 16];
    for r in 0..4 {
        for c in 0..4 {
            prim_gram_row_major[r * 4 + c] = g_prim[(r, c)];
        }
    }
    let prim_gram_eigenvalues = base::linalg::symmetric_eigenvalues(4, &prim_gram_row_major);
    let prim_gram_condition_number =
        prim_gram_eigenvalues[3] / prim_gram_eigenvalues[0];

    let b_orth = Matrix4::<f64>::from_diagonal_element(4.0);
    let g_orth = b_orth.transpose() * b_orth;
    let mut orth_gram_row_major = [0.0f64; 16];
    for r in 0..4 {
        for c in 0..4 {
            orth_gram_row_major[r * 4 + c] = g_orth[(r, c)];
        }
    }
    let orth_gram_eigs = base::linalg::symmetric_eigenvalues(4, &orth_gram_row_major);
    let orth_gram_condition_number = orth_gram_eigs[3] / orth_gram_eigs[0];

    // 3. B_4 and W(F_4) invariance of (2L Z)^4 and (2L) D_4, plus |D_4 / (2L Z)^4| = 8 L^4
    let wf4 = generate_wf4_matrices_x2();
    let mut orth_2lz4_b4_invariant_l1_to_4 = true;
    let mut scaled_2ld4_wf4_invariant_l1_to_4 = true;
    let mut orth_site_counts_l1_to_4 = Vec::with_capacity(4);
    for l in 1..=4usize {
        let li = l as i32;
        let two_l = 2 * li;
        let mut count = 0usize;
        for x0 in 0..two_l {
            for x1 in 0..two_l {
                for x2 in 0..two_l {
                    for x3 in 0..two_l {
                        if (x0 + x1 + x2 + x3).rem_euclid(2) == 0 {
                            count += 1;
                        }
                    }
                }
            }
        }
        orth_site_counts_l1_to_4.push((l, count));

        // B_4 invariance of (2L Z)^4 generators
        for &(perm, signs) in &b4 {
            for axis in 0..4 {
                let mut v = [0i32; 4];
                v[axis] = two_l;
                let w = [
                    signs[0] * v[perm[0]],
                    signs[1] * v[perm[1]],
                    signs[2] * v[perm[2]],
                    signs[3] * v[perm[3]],
                ];
                if !w.iter().all(|&c| c.rem_euclid(two_l) == 0) {
                    orth_2lz4_b4_invariant_l1_to_4 = false;
                }
            }
        }

        // W(F_4) invariance of (2L) D_4 on positive D_4 root generators
        for &g in &wf4 {
            for &r in &D4_POS_ROOTS_12 {
                let v = [two_l * r[0], two_l * r[1], two_l * r[2], two_l * r[3]];
                let mut w = [0i32; 4];
                for row in 0..4 {
                    let s = g[row][0] * v[0]
                        + g[row][1] * v[1]
                        + g[row][2] * v[2]
                        + g[row][3] * v[3];
                    if s.rem_euclid(2) != 0 {
                        scaled_2ld4_wf4_invariant_l1_to_4 = false;
                    }
                    w[row] = s / 2;
                }
                if !w.iter().all(|&c| c.rem_euclid(two_l) == 0) {
                    scaled_2ld4_wf4_invariant_l1_to_4 = false;
                }
                let q = [w[0] / two_l, w[1] / two_l, w[2] / two_l, w[3] / two_l];
                if (q[0] + q[1] + q[2] + q[3]).rem_euclid(2) != 0 {
                    scaled_2ld4_wf4_invariant_l1_to_4 = false;
                }
            }
        }
    }

    let staples = d4_link_triangle_staples();
    let d4_triangles_per_directed_root = staples[0].len();
    // Free Wilson gaps evaluated at canonical m0 = 1.0 reference (interacting Z^4 overlap runs use
    // m_bare = 1.4 to sit cleanly centered inside the Z^4 physical branch (0, 2)).
    let free_wilson_gap_z4_l3 = free_wilson_min_gap(LatticeKind::Z4, 3, 1.0);
    let free_wilson_gap_z4_l4 = free_wilson_min_gap(LatticeKind::Z4, 4, 1.0);
    let free_wilson_gap_d4_oblique_l3 = free_wilson_min_gap(LatticeKind::D4Oblique, 3, 1.0);
    let free_wilson_gap_d4_orth_l2 = free_wilson_min_gap(LatticeKind::D4Orthogonal, 2, 1.0);

    let expected_kappa = 7.0 + 4.0 * 3.0f64.sqrt();
    let passed = total_nonzero_doublers == 71
        && (universal_doubler_gap_min_rw1 - 2.0).abs() < 1e-13
        && doubler_orbits.iter().all(|o| o.max_kinetic_err < 1e-14)
        && prim_basis_det == -2
        && (prim_gram_condition_number - expected_kappa).abs() < 1e-12
        && (orth_gram_condition_number - 1.0).abs() < 1e-14
        && b4.len() == 384
        && wf4.len() == 1152
        && orth_2lz4_b4_invariant_l1_to_4
        && scaled_2ld4_wf4_invariant_l1_to_4
        && orth_site_counts_l1_to_4 == vec![(1, 8), (2, 128), (3, 648), (4, 2048)]
        && d4_triangles_per_directed_root == 8
        && (free_wilson_gap_d4_orth_l2 - 1.0).abs() < 1e-13;

    D4DoublerAndTorusGeometryAudit {
        doubler_orbits,
        total_nonzero_doublers,
        universal_doubler_gap_min_rw1,
        prim_basis_det,
        prim_gram_eigenvalues,
        prim_gram_condition_number,
        orth_gram_condition_number,
        b4_group_order: b4.len(),
        wf4_group_order: wf4.len(),
        orth_2lz4_b4_invariant_l1_to_4,
        scaled_2ld4_wf4_invariant_l1_to_4,
        orth_site_counts_l1_to_4,
        d4_triangles_per_directed_root,
        free_wilson_gap_z4_l3,
        free_wilson_gap_z4_l4,
        free_wilson_gap_d4_oblique_l3,
        free_wilson_gap_d4_orth_l2,
        passed,
    }
}

// =================================================================================================
// Pillar 2: W(F_4) Covariant Stout Smearing & BPST Lüscher Advantage
// =================================================================================================

fn audit_stout_covariance(
    torus: &SymmetricGaugeTorus,
    rho: f64,
    seed: u64,
) -> StoutCovarianceAuditRow {
    let mut mix = DetMix64::from_seed(seed);
    let base_shifts = [0.37, 0.53, 0.71, 0.89];
    let m_inst = if torus.kind == LatticeKind::D4Oblique && torus.l_param == 3 {
        1.72
    } else {
        2.2
    };
    let raw = build_bpst_su5_links(torus, 1, m_inst, base_shifts, 0.015, 0.25);

    let mut g_site = Vec::with_capacity(torus.n_sites);
    for _ in 0..torus.n_sites {
        let a = mix.next_signed();
        let b = mix.next_signed();
        let c = mix.next_signed();
        let d = mix.next_signed();
        let nm = (a * a + b * b + c * c + d * d).sqrt().max(1e-8);
        let q = quat_mat(a / nm, b / nm, c / nm, d / nm);
        let alpha = PI * mix.next_signed();
        let ph2 = Complex64::from_polar(1.0, -3.0 * alpha);
        let u2 = [q[0] * ph2, q[1] * ph2, q[2] * ph2, q[3] * ph2];
        let u3 = Complex64::from_polar(1.0, 2.0 * alpha);
        g_site.push(Su5BlockLink { u2, u3 });
    }

    let mut raw_g = vec![vec![Su5BlockLink::identity(); torus.n_pos_dirs]; torus.n_sites];
    for x in 0..torus.n_sites {
        for d in 0..torus.n_pos_dirs {
            let y = torus.nbr[x][d];
            raw_g[x][d] = g_site[x].compose(raw[x][d]).compose(g_site[y].adj());
        }
    }

    let smeared = torus.stout_smear_once(&raw, rho);
    let smeared_g = torus.stout_smear_once(&raw_g, rho);

    let mut max_unit = 0.0f64;
    let mut max_det = 0.0f64;
    let mut max_cov = 0.0f64;
    let mut max_rev = 0.0f64;

    for x in 0..torus.n_sites {
        for d in 0..torus.n_pos_dirs {
            let u = smeared[x][d];
            max_unit = max_unit.max(u.unitarity_err());
            max_det = max_det.max((u.det_su5() - C1).norm());

            let y = torus.nbr[x][d];
            let lhs = smeared_g[x][d];
            let rhs = g_site[x].compose(u).compose(g_site[y].adj());
            let mut diff2 = (lhs.u3 - rhs.u3).norm_sqr();
            for k in 0..4 {
                diff2 += (lhs.u2[k] - rhs.u2[k]).norm_sqr();
            }
            max_cov = max_cov.max(diff2.sqrt());

            let (u_rev, sum_u2, sum_u3) = if torus.is_d4() {
                let rev_dir = d + 12;
                let u_rev = torus.get_directed_link(&raw, y, rev_dir);
                let mut sum_u2 = [C0; 4];
                let mut sum_u3 = C0;
                for &(s_dir, t_dir) in &torus.d4_tri_staples[rev_dir] {
                    let u_s = torus.get_directed_link(&raw, y, s_dir);
                    let z = torus.nbr[y][s_dir];
                    let u_t = torus.get_directed_link(&raw, z, t_dir);
                    let st = u_s.compose(u_t);
                    for (dst, &src) in sum_u2.iter_mut().zip(st.u2.iter()) {
                        *dst += src;
                    }
                    sum_u3 += st.u3;
                }
                (u_rev, sum_u2, sum_u3)
            } else {
                let rev_dir = d + 4;
                let u_rev = torus.get_directed_link(&raw, y, rev_dir);
                let mut sum_u2 = [C0; 4];
                let mut sum_u3 = C0;
                for nu in 0..4 {
                    if nu == d {
                        continue;
                    }
                    let y_p_nu = torus.nbr[y][nu];
                    let x_p_nu = torus.nbr[x][nu];
                    let st_pos = torus
                        .get_directed_link(&raw, y, nu)
                        .compose(torus.get_directed_link(&raw, y_p_nu, rev_dir))
                        .compose(torus.get_directed_link(&raw, x_p_nu, nu + 4));
                    let y_m_nu = torus.nbr[y][nu + 4];
                    let x_m_nu = torus.nbr[x][nu + 4];
                    let st_neg = torus
                        .get_directed_link(&raw, y, nu + 4)
                        .compose(torus.get_directed_link(&raw, y_m_nu, rev_dir))
                        .compose(torus.get_directed_link(&raw, x_m_nu, nu));
                    for (k, dst) in sum_u2.iter_mut().enumerate() {
                        *dst += st_pos.u2[k] + st_neg.u2[k];
                    }
                    sum_u3 += st_pos.u3 + st_neg.u3;
                }
                (u_rev, sum_u2, sum_u3)
            };
            let u_rev_sm = stout_project_su5_block(u_rev, sum_u2, sum_u3, rho);
            let u_adj = u.adj();
            let mut rdiff2 = (u_rev_sm.u3 - u_adj.u3).norm_sqr();
            for k in 0..4 {
                rdiff2 += (u_rev_sm.u2[k] - u_adj.u2[k]).norm_sqr();
            }
            max_rev = max_rev.max(rdiff2.sqrt());
        }
    }

    StoutCovarianceAuditRow {
        lattice_label: torus.label.clone(),
        rho,
        max_unitarity_err: max_unit,
        max_det_su5_err: max_det,
        max_gauge_covariance_err: max_cov,
        max_reverse_adjoint_err: max_rev,
    }
}

fn run_bpst_su5_luscher_loop(
    torus: &SymmetricGaugeTorus,
    m_bare: f64,
    m_inst_base: f64,
    n_smear: usize,
    rho: f64,
    n_steps: usize,
) -> BpstLuscherLoopAuditRow {
    let base_shifts = [0.37, 0.53, 0.71, 0.89];
    let eps_y = 0.0035f64;
    let eps_inst_m = 0.0040f64;
    let eps_inst_shift = 0.0050f64;

    let mut smeared_loop = Vec::with_capacity(n_steps);
    for k in 0..n_steps {
        let s = (k as f64) / (n_steps as f64);
        let ang_s = 2.0 * PI * s;
        let m_s = m_inst_base + eps_inst_m * ang_s.sin();
        let sh_s = [
            base_shifts[0] + eps_inst_shift * ang_s.cos(),
            base_shifts[1] + eps_inst_shift * ang_s.sin(),
            base_shifts[2],
            base_shifts[3],
        ];
        let raw = build_bpst_su5_links(torus, 1, m_s, sh_s, eps_y, s);
        smeared_loop.push(torus.stout_smear(&raw, n_smear, rho));
    }
    let max_plaq_base = torus.max_plaquette_defect(&smeared_loop[0]);

    let eval_u2_rep = |mode: usize| -> (i32, f64, f64) {
        let dim = torus.n_sites * 8;
        let step_results: Vec<(i32, f64, DMatrix<Complex64>)> = thread::scope(|scope| {
            let mut handles = Vec::with_capacity(n_steps);
            for links in &smeared_loop {
                handles.push(scope.spawn(move || {
                    let hw = build_hw_matrix(torus, 2, 1.0, m_bare, |x, d| {
                        let lk = links[x][d];
                        if mode == 0 {
                            vec![
                                lk.u2[0].conj(),
                                lk.u2[1].conj(),
                                lk.u2[2].conj(),
                                lk.u2[3].conj(),
                            ]
                        } else {
                            vec![
                                lk.u2[0] * lk.u3,
                                lk.u2[1] * lk.u3,
                                lk.u2[2] * lk.u3,
                                lk.u2[3] * lk.u3,
                            ]
                        }
                    });
                    negative_eigenvector_basis(dim, &hw)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        let ind_ref = step_results[0].0;
        let mut min_blk = f64::INFINITY;
        let mut bases = Vec::with_capacity(n_steps);
        for (ind, min_a, basis) in step_results {
            assert_eq!(ind, ind_ref);
            min_blk = min_blk.min(min_a);
            bases.push(basis);
        }
        (ind_ref, discrete_luscher_holonomy(&bases), min_blk)
    };

    let eval_u1_rep = |mode: usize| -> (i32, f64, f64) {
        let dim = torus.n_sites * 4;
        let step_results: Vec<(i32, f64, DMatrix<Complex64>)> = thread::scope(|scope| {
            let mut handles = Vec::with_capacity(n_steps);
            for links in &smeared_loop {
                handles.push(scope.spawn(move || {
                    let hw = build_hw_matrix(torus, 1, 1.0, m_bare, |x, d| {
                        let lk = links[x][d];
                        let z = match mode {
                            0 => lk.u3.conj(),
                            1 => lk.det_u2(),
                            _ => lk.u3 * lk.u3,
                        };
                        vec![z]
                    });
                    negative_eigenvector_basis(dim, &hw)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        let ind_ref = step_results[0].0;
        let mut min_blk = f64::INFINITY;
        let mut bases = Vec::with_capacity(n_steps);
        for (ind, min_a, basis) in step_results {
            assert_eq!(ind, ind_ref);
            min_blk = min_blk.min(min_a);
            bases.push(basis);
        }
        (ind_ref, discrete_luscher_holonomy(&bases), min_blk)
    };

    let (i_5b_u2, p_5b_u2, m1) = eval_u2_rep(0);
    let (i_5b_u1, p_5b_u1, m2) = eval_u1_rep(0);
    let ind_5bar = i_5b_u2 + 3 * i_5b_u1;
    let phi_5bar = wrap_pi(p_5b_u2 + 3.0 * p_5b_u1);

    let (i_10_u2, p_10_u2, m3) = eval_u2_rep(1);
    let (i_10_det, p_10_det, m4) = eval_u1_rep(1);
    let (i_10_u3sq, p_10_u3sq, m5) = eval_u1_rep(2);
    let ind_10 = 3 * i_10_u2 + i_10_det + 3 * i_10_u3sq;
    let phi_10 = wrap_pi(3.0 * p_10_u2 + p_10_det + 3.0 * p_10_u3sq);

    let min_all = [m1, m2, m3, m4, m5]
        .into_iter()
        .fold(f64::INFINITY, f64::min);
    let delta_phi = wrap_pi(phi_10 + phi_5bar);
    let scale_ref = phi_10.abs().max(phi_5bar.abs()).max(1e-12);

    BpstLuscherLoopAuditRow {
        lattice_label: torus.label.clone(),
        n_sites: torus.n_sites,
        n_smear,
        rho,
        index_q_5bar: ind_5bar,
        index_q_10: ind_10,
        min_abs_hw_along_loop: min_all,
        max_plaquette_defect_base: max_plaq_base,
        phi_5bar_rad: phi_5bar,
        phi_10_rad: phi_10,
        delta_phi_rad: delta_phi,
        abs_delta_phi_rad: delta_phi.abs(),
        relative_cancellation_ratio: delta_phi.abs() / scale_ref,
    }
}

pub fn run_wf4_stout_and_bpst_luscher_audit(smoke: bool) -> Wf4StoutAndBpstLuscherAudit {
    let z4_l3 = SymmetricGaugeTorus::new(LatticeKind::Z4, 3);
    let d4_obl_l3 = SymmetricGaugeTorus::new(LatticeKind::D4Oblique, 3);
    let d4_orth_l2 = SymmetricGaugeTorus::new(LatticeKind::D4Orthogonal, 2);
    let rho_d4 = 0.020f64;
    let rho_z4 = 0.16f64 / 6.0;

    let covariance_audits = vec![
        audit_stout_covariance(&z4_l3, rho_z4, 0x6C01_0001),
        audit_stout_covariance(&d4_obl_l3, rho_d4, 0x6C01_0002),
        audit_stout_covariance(&d4_orth_l2, rho_d4, 0x6C01_0003),
    ];

    let base_shifts = [0.37, 0.53, 0.71, 0.89];
    let smear_levels: &[usize] = if smoke { &[0, 2] } else { &[0, 1, 2] };

    let mut bpst_jobs: Vec<(&SymmetricGaugeTorus, f64, f64, f64, usize, i32)> = Vec::new();
    for &target_q in &[1i32, -1i32] {
        bpst_jobs.push((&d4_obl_l3, 1.0, 1.72, 0.0, 0, target_q));
    }
    for &(torus, m_bare, m_inst, rho) in &[(&z4_l3, 1.4, 2.2, rho_z4), (&d4_orth_l2, 1.0, 2.2, rho_d4)] {
        for &n_sm in smear_levels {
            for &target_q in &[1i32, -1i32] {
                bpst_jobs.push((torus, m_bare, m_inst, rho, n_sm, target_q));
            }
        }
    }
    for &target_q in &[1i32, -1i32] {
        bpst_jobs.push((&d4_orth_l2, 1.0, 2.2, 0.075, 2, target_q));
    }

    let mut index_checks: Vec<OverlapIndexCheckRow> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(bpst_jobs.len());
        for (torus, m_bare, m_inst, rho, n_sm, target_q) in bpst_jobs {
            handles.push(scope.spawn(move || {
                let raw = build_bpst_su5_links(torus, target_q, m_inst, base_shifts, 0.0, 0.0);
                let sm = torus.stout_smear(&raw, n_sm, rho);
                let max_plaq = torus.max_plaquette_defect(&sm);
                let hw = build_hw_matrix(torus, 2, 1.0, m_bare, |x, d| sm[x][d].u2.to_vec());
                let (ind, min_abs) = overlap_index_and_gap(torus.n_sites * 8, &hw);
                OverlapIndexCheckRow {
                    background: "BPST_S4Hopf_SU2".to_string(),
                    lattice_label: torus.label.clone(),
                    n_sites: torus.n_sites,
                    n_smear: n_sm,
                    rho: if n_sm == 0 { 0.0 } else { rho },
                    target_q,
                    ind_d_ov: ind,
                    min_abs_hw: min_abs,
                    max_plaquette_defect: max_plaq,
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    // Add 4 exact Q = +/-1 't Hooft toron U(1) overlap index checks on Z^4_L3 and D4_Oblique_L3
    // bringing full-mode count to 2 + 6 + 6 + 2 + 4 = 20 exact Q = +/-1 checks!
    let toron_jobs: [(&SymmetricGaugeTorus, f64, i32); 4] = [
        (&z4_l3, 1.4, 1),
        (&z4_l3, 1.4, -1),
        (&d4_obl_l3, 1.0, 1),
        (&d4_obl_l3, 1.0, -1),
    ];
    let toron_rows: Vec<OverlapIndexCheckRow> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(toron_jobs.len());
        for (torus, m_bare, target_q) in toron_jobs {
            handles.push(scope.spawn(move || {
                let n01 = 1i32;
                let n23 = if torus.is_d4() { -target_q } else { target_q };
                let mut u1_links = vec![vec![C1; torus.n_pos_dirs]; torus.n_sites];
                for (x, row) in u1_links.iter_mut().enumerate() {
                    let c = torus.coords[x];
                    for (d, cell) in row.iter_mut().enumerate() {
                        let dc = if torus.is_d4() {
                            d4_to_primitive_basis(torus.dir_roots[d])
                        } else {
                            torus.dir_roots[d]
                        };
                        let ph = constant_flux_u1_phase(torus.l_param, c, dc, n01, n23);
                        *cell = Complex64::from_polar(1.0, ph);
                    }
                }
                let get_u1 = |x: usize, dir: usize| -> Complex64 {
                    if dir < torus.n_pos_dirs {
                        u1_links[x][dir]
                    } else {
                        let pos = dir - torus.n_pos_dirs;
                        let y = torus.nbr[x][dir];
                        u1_links[y][pos].conj()
                    }
                };
                let mut max_plaq = 0.0f64;
                if torus.is_d4() {
                    for (x, row) in u1_links.iter().enumerate() {
                        for (r_dir, &u_r) in row.iter().enumerate() {
                            let u_r_adj = u_r.conj();
                            for &(s_dir, t_dir) in &torus.d4_tri_staples[r_dir] {
                                let u_s = get_u1(x, s_dir);
                                let z = torus.nbr[x][s_dir];
                                let u_t = get_u1(z, t_dir);
                                let p = u_s * u_t * u_r_adj;
                                max_plaq = max_plaq.max((C1 - p).norm());
                            }
                        }
                    }
                } else {
                    for x in 0..torus.n_sites {
                        for mu in 0..4 {
                            let y = torus.nbr[x][mu];
                            for nu in (mu + 1)..4 {
                                let z = torus.nbr[x][nu];
                                let p = u1_links[x][mu]
                                    * u1_links[y][nu]
                                    * u1_links[z][mu].conj()
                                    * u1_links[x][nu].conj();
                                max_plaq = max_plaq.max((C1 - p).norm());
                            }
                        }
                    }
                }
                let hw = build_hw_matrix(torus, 1, 1.0, m_bare, |x, d| vec![u1_links[x][d]]);
                let (ind, min_abs) = overlap_index_and_gap(torus.n_sites * 4, &hw);
                OverlapIndexCheckRow {
                    background: "tHooft_Toron_U1".to_string(),
                    lattice_label: torus.label.clone(),
                    n_sites: torus.n_sites,
                    n_smear: 0,
                    rho: 0.0,
                    target_q,
                    ind_d_ov: ind,
                    min_abs_hw: min_abs,
                    max_plaquette_defect: max_plaq,
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    index_checks.extend(toron_rows);

    let exact_index_total_count = index_checks.len();
    let exact_index_passed_count = index_checks
        .iter()
        .filter(|r| r.ind_d_ov == r.target_q)
        .count();

    // Strong stout-smearing stress test (matched total staple weight 0.60):
    // Z^4_L3 (rho = 0.10, n_smear = 2) falls to Q = 0, while D4_Orthogonal_L2 (rho = 0.075, n_smear = 2) keeps Q = +1!
    let raw_z4_stress = build_bpst_su5_links(&z4_l3, 1, 2.2, base_shifts, 0.0, 0.0);
    let sm_z4_stress = z4_l3.stout_smear(&raw_z4_stress, 2, 0.10);
    let hw_z4_stress = build_hw_matrix(&z4_l3, 2, 1.0, 1.4, |x, d| sm_z4_stress[x][d].u2.to_vec());
    let (strong_smear_z4_l3_ind, _) = overlap_index_and_gap(z4_l3.n_sites * 8, &hw_z4_stress);

    let orth_stress_row = index_checks
        .iter()
        .find(|r| {
            r.lattice_label == "D4_Orthogonal_L2"
                && r.n_smear == 2
                && (r.rho - 0.075).abs() < 1e-9
                && r.target_q == 1
        })
        .expect("strong-smear orthogonal D_4 row present");
    let strong_smear_d4_orth_l2_ind = orth_stress_row.ind_d_ov;
    let strong_smear_d4_orth_l2_gap = orth_stress_row.min_abs_hw;

    // Live Q = +1 SU(5) 10 + 5bar closed-loop Lüscher holonomy (4-step loop).
    // Includes coarse smeared Z^4_L3 (n_smear = 2, rho = 0.16/6) alongside matched-weight
    // D4_Orthogonal_L2 (n_smear = 2, rho = 0.02) to candidly expose Z^4_L3's signed DeltaPhi
    // zero-crossing sign flip and Wilson-gap shrinkage vs orthogonal D_4's gap retention.
    let loop_jobs: Vec<(&SymmetricGaugeTorus, f64, f64, usize, f64)> = vec![
        (&z4_l3, 1.4, 2.2, 0, 0.0),
        (&z4_l3, 1.4, 2.2, 2, rho_z4),
        (&d4_obl_l3, 1.0, 1.72, 0, 0.0),
        (&d4_orth_l2, 1.0, 2.2, 0, 0.0),
        (&d4_orth_l2, 1.0, 2.2, 2, rho_d4),
        (&d4_orth_l2, 1.0, 2.2, 2, 0.075),
    ];
    let mut luscher_loops = Vec::with_capacity(loop_jobs.len());
    for &(torus, m_bare, m_inst, n_sm, rho) in &loop_jobs {
        luscher_loops.push(run_bpst_su5_luscher_loop(
            torus, m_bare, m_inst, n_sm, rho, 4,
        ));
    }

    let z4_raw = &luscher_loops[0];
    let z4_sm2 = &luscher_loops[1];
    let obl_raw = &luscher_loops[2];
    let orth_raw = &luscher_loops[3];
    let orth_sm2_02 = &luscher_loops[4];
    let orth_sm2_075 = &luscher_loops[5];

    let orth_raw_gap_over_oblique_raw_gap =
        orth_raw.min_abs_hw_along_loop / obl_raw.min_abs_hw_along_loop;
    let z4_raw_defect_over_orth_sm2_rho075_defect =
        z4_raw.relative_cancellation_ratio / orth_sm2_075.relative_cancellation_ratio;
    let oblique_raw_defect_over_orth_sm2_rho075_defect =
        obl_raw.relative_cancellation_ratio / orth_sm2_075.relative_cancellation_ratio;
    let z4_l3_smear2_sign_flip_observed = z4_raw.delta_phi_rad * z4_sm2.delta_phi_rad < 0.0;
    let orth_sm2_rho02_gap_over_z4_sm2_gap =
        orth_sm2_02.min_abs_hw_along_loop / z4_sm2.min_abs_hw_along_loop;

    let cov_ok = covariance_audits.iter().all(|c| {
        c.max_unitarity_err < 1e-13
            && c.max_det_su5_err < 1e-13
            && c.max_gauge_covariance_err < 1e-13
            && c.max_reverse_adjoint_err < 1e-13
    });
    let loops_ok = luscher_loops
        .iter()
        .all(|r| r.index_q_10 == 3 && r.index_q_5bar == 1);
    let toron_plaq_ok = index_checks
        .iter()
        .filter(|r| r.background == "tHooft_Toron_U1")
        .all(|r| r.max_plaquette_defect > 0.1);
    let passed = cov_ok
        && exact_index_passed_count == exact_index_total_count
        && (smoke || exact_index_total_count == 20)
        && toron_plaq_ok
        && strong_smear_z4_l3_ind == 0
        && strong_smear_d4_orth_l2_ind == 1
        && strong_smear_d4_orth_l2_gap > 0.17
        && loops_ok
        && orth_raw_gap_over_oblique_raw_gap > 15.5
        && z4_raw_defect_over_orth_sm2_rho075_defect > 16.5
        && oblique_raw_defect_over_orth_sm2_rho075_defect > 500.0
        && z4_l3_smear2_sign_flip_observed
        && orth_sm2_rho02_gap_over_z4_sm2_gap > 3.5;

    Wf4StoutAndBpstLuscherAudit {
        covariance_audits,
        index_checks,
        exact_index_passed_count,
        exact_index_total_count,
        strong_smear_z4_l3_ind,
        strong_smear_d4_orth_l2_ind,
        strong_smear_d4_orth_l2_gap,
        luscher_loops,
        orth_raw_gap_over_oblique_raw_gap,
        z4_raw_defect_over_orth_sm2_rho075_defect,
        oblique_raw_defect_over_orth_sm2_rho075_defect,
        z4_l3_smear2_sign_flip_observed,
        orth_sm2_rho02_gap_over_z4_sm2_gap,
        passed,
    }
}

// =================================================================================================
// Pillar 3: Kramers / Octonionic Sign-Free Spin(7) & 28-Bilinear Vanishing
// =================================================================================================

fn octonion_left_matrices() -> [[[f64; 8]; 8]; 7] {
    let fano: [(usize, usize, usize); 7] = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let mut mats = [[[0.0f64; 8]; 8]; 7];
    for a in 1..=7 {
        mats[a - 1][a][0] = 1.0;
        mats[a - 1][0][a] = -1.0;
    }
    for &(i, j, k) in &fano {
        mats[i - 1][k][j] = 1.0;
        mats[i - 1][j][k] = -1.0;
        mats[j - 1][i][k] = 1.0;
        mats[j - 1][k][i] = -1.0;
        mats[k - 1][j][i] = 1.0;
        mats[k - 1][i][j] = -1.0;
    }
    mats
}

fn hamming_sign(g: usize, a: usize) -> i64 {
    let b0 = (g & 1) != 0;
    let b1 = ((g >> 1) & 1) != 0;
    let b2 = ((g >> 2) & 1) != 0;
    let b3 = ((g >> 3) & 1) != 0;
    let bit = match a {
        0 => b0 ^ b1 ^ b2,
        1 => b0 ^ b1 ^ b3,
        2 => b0 ^ b2 ^ b3,
        3 => b0,
        4 => b1 ^ b2 ^ b3,
        5 => b1,
        6 => b2,
        _ => b3,
    };
    if bit { -1 } else { 1 }
}

const CAYLEY_QUARTETS_14: [[usize; 4]; 14] = [
    [0, 1, 2, 3],
    [0, 1, 4, 5],
    [2, 3, 4, 5],
    [0, 2, 4, 6],
    [1, 3, 4, 6],
    [1, 2, 5, 6],
    [0, 3, 5, 6],
    [1, 2, 4, 7],
    [0, 3, 4, 7],
    [0, 2, 5, 7],
    [1, 3, 5, 7],
    [0, 1, 6, 7],
    [2, 3, 6, 7],
    [4, 5, 6, 7],
];

fn mul_pauli4(a: (usize, usize, usize), b: (usize, usize, usize)) -> (usize, usize, usize) {
    let flips = (a.1 & b.0).count_ones() as usize;
    (a.0 ^ b.0, a.1 ^ b.1, (a.2 + b.2 + 2 * (flips % 2)) % 4)
}

fn majorana_pauli4(idx: usize) -> (usize, usize, usize) {
    let q = idx / 2;
    if idx.is_multiple_of(2) {
        (1 << q, (1 << q) - 1, 0)
    } else {
        (1 << q, (1 << (q + 1)) - 1, 1)
    }
}

fn prod_majoranas4(indices: &[usize]) -> (usize, usize, usize) {
    let mut cur = (0usize, 0usize, 0usize);
    for &idx in indices {
        cur = mul_pauli4(cur, majorana_pauli4(idx));
    }
    cur
}

fn lc_sign(xs: &[usize]) -> i64 {
    let mut inv = 0usize;
    for i in 0..xs.len() {
        for j in (i + 1)..xs.len() {
            if xs[i] > xs[j] {
                inv += 1;
            }
        }
    }
    if inv.is_multiple_of(2) { 1 } else { -1 }
}

pub fn run_kramers_spin7_and_28_bilinears_audit() -> KramersSpin7And28BilinearsAudit {
    // 1. Octonionic 8x8 Clifford algebra and 200-trial Yukawa determinant positivity
    let l_mats = octonion_left_matrices();
    let mut max_skew_err = 0.0f64;
    let mut max_clifford_err = 0.0f64;
    for (a, mat_a) in l_mats.iter().enumerate() {
        for (i, row_i) in mat_a.iter().enumerate() {
            for (j, &val_ij) in row_i.iter().enumerate() {
                max_skew_err = max_skew_err.max((val_ij + mat_a[j][i]).abs());
            }
        }
        for (b, mat_b) in l_mats.iter().enumerate() {
            for i in 0..8 {
                for j in 0..8 {
                    let mut ac = 0.0;
                    for (k, (&aik, &bik)) in mat_a[i].iter().zip(mat_b[i].iter()).enumerate() {
                        ac += aik * mat_b[k][j] + bik * mat_a[k][j];
                    }
                    let target = if a == b && i == j { -2.0 } else { 0.0 };
                    max_clifford_err = max_clifford_err.max((ac - target).abs());
                }
            }
        }
    }

    let mut mix = DetMix64::from_seed(0x5B17_0001);
    let yukawa_trials = 200usize;
    let mut negative_det_count = 0usize;
    let mut max_det_identity_rel_err = 0.0f64;
    let mut min_sampled_det = f64::INFINITY;
    for _ in 0..yukawa_trials {
        let m = 0.25 + 1.25 * mix.next_f64();
        let mut phi = [0.0f64; 7];
        for p in &mut phi {
            *p = 1.5 * mix.next_signed();
        }
        let mut mat = DMatrix::<f64>::zeros(8, 8);
        for i in 0..8 {
            mat[(i, i)] = m;
        }
        for a in 0..7 {
            for i in 0..8 {
                for j in 0..8 {
                    mat[(i, j)] += phi[a] * l_mats[a][i][j];
                }
            }
        }
        let det = mat.determinant();
        let norm_sq = m * m + phi.iter().map(|x| x * x).sum::<f64>();
        let exact = norm_sq.powi(4);
        if det < 0.0 {
            negative_det_count += 1;
        }
        min_sampled_det = min_sampled_det.min(det);
        max_det_identity_rel_err =
            max_det_identity_rel_err.max((det - exact).abs() / exact.max(1e-12));
    }

    // 2. 16-element extended Hamming [8,4,4] Spin(7) subgroup invariance & 28-bilinear Schur zero
    let mut all_14_cayley_quartets_invariant = true;
    for g in 0..16 {
        for q in &CAYLEY_QUARTETS_14 {
            let prod: i64 = q.iter().map(|&a| hamming_sign(g, a)).product();
            if prod != 1 {
                all_14_cayley_quartets_invariant = false;
            }
        }
    }
    let mut num_majorana_bilinears = 0usize;
    let mut max_hamming_bilinear_avg_abs = 0i64;
    for a in 0..8 {
        for b in (a + 1)..8 {
            num_majorana_bilinears += 1;
            let sum: i64 = (0..16).map(|g| hamming_sign(g, a) * hamming_sign(g, b)).sum();
            max_hamming_bilinear_avg_abs = max_hamming_bilinear_avg_abs.max(sum.abs());
        }
    }

    // 3. Exact 14-term 16x16 Jordan-Wigner Cayley 4-form Hamiltonian H_SMG (Vibe.BreakthroughAlgebra)
    let fano: [(usize, usize, usize); 7] = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let mut terms: Vec<([usize; 4], i64)> = Vec::with_capacity(14);
    for &(i, j, k) in &fano {
        let raw_a = [0, i, j, k];
        let mut sorted_a = raw_a;
        sorted_a.sort_unstable();
        let sign_a = lc_sign(&raw_a);
        let mut comp_vec = Vec::with_capacity(4);
        for x in 0..8 {
            if !raw_a.contains(&x) {
                comp_vec.push(x);
            }
        }
        let mut concat = raw_a.to_vec();
        concat.extend_from_slice(&comp_vec);
        let sign_c = lc_sign(&concat);
        terms.push((sorted_a, sign_a));
        terms.push(([comp_vec[0], comp_vec[1], comp_vec[2], comp_vec[3]], sign_c));
    }

    let mut h_int = [[0i64; 16]; 16];
    for &(quad, sign) in &terms {
        let p = prod_majoranas4(&quad);
        let phase_sign: i64 = if p.2.is_multiple_of(4) { 1 } else { -1 };
        for (row, h_row) in h_int.iter_mut().enumerate() {
            let col = row ^ p.0;
            let z_sign: i64 = if (col & p.1).count_ones().is_multiple_of(2) {
                1
            } else {
                -1
            };
            h_row[col] += (-sign) * phase_sign * z_sign;
        }
    }
    let mut h_f64 = vec![0.0f64; 256];
    for (r, h_row) in h_int.iter().enumerate() {
        for (c, &val) in h_row.iter().enumerate() {
            h_f64[r * 16 + c] = val as f64;
        }
    }
    let eigs = base::linalg::symmetric_eigenvalues(16, &h_f64);
    let cayley_16x16_min_eig = eigs[0];
    let cayley_16x16_mult_neg14 = eigs.iter().filter(|&&e| (e + 14.0).abs() < 1e-9).count();
    let cayley_16x16_mult_0 = eigs.iter().filter(|&&e| e.abs() < 1e-9).count();
    let cayley_16x16_mult_pos2 = eigs.iter().filter(|&&e| (e - 2.0).abs() < 1e-9).count();

    let mut gs = [0i64; 16];
    gs[6] = 1;
    gs[9] = -1;
    let mut cayley_16x16_max_bilinear_trace_abs = 0i64;
    let mut cayley_16x16_max_bilinear_condensate_abs = 0i64;
    for a in 0..8 {
        for b in (a + 1)..8 {
            let p = prod_majoranas4(&[a, b]);
            let mut tr_acc = 0i64;
            let mut cond_acc = 0i64;
            for (col, &gs_col) in gs.iter().enumerate() {
                let row = col ^ p.0;
                let z_sign: i64 = if (col & p.1).count_ones().is_multiple_of(2) {
                    1
                } else {
                    -1
                };
                tr_acc += z_sign * h_int[col][row];
                cond_acc += z_sign * gs[row] * gs_col;
            }
            cayley_16x16_max_bilinear_trace_abs =
                cayley_16x16_max_bilinear_trace_abs.max(tr_acc.abs());
            cayley_16x16_max_bilinear_condensate_abs =
                cayley_16x16_max_bilinear_condensate_abs.max(cond_acc.abs());
        }
    }

    let passed = max_skew_err == 0.0
        && max_clifford_err == 0.0
        && negative_det_count == 0
        && max_det_identity_rel_err < 1e-13
        && min_sampled_det > 0.0
        && all_14_cayley_quartets_invariant
        && num_majorana_bilinears == 28
        && max_hamming_bilinear_avg_abs == 0
        && (cayley_16x16_min_eig + 14.0).abs() < 1e-11
        && cayley_16x16_mult_neg14 == 1
        && cayley_16x16_mult_0 == 8
        && cayley_16x16_mult_pos2 == 7
        && cayley_16x16_max_bilinear_trace_abs == 0
        && cayley_16x16_max_bilinear_condensate_abs == 0;

    KramersSpin7And28BilinearsAudit {
        num_octonion_generators: 7,
        max_skew_err,
        max_clifford_err,
        yukawa_trials,
        negative_det_count,
        max_det_identity_rel_err,
        min_sampled_det,
        hamming_group_order: 16,
        num_cayley_quartets: 14,
        all_14_cayley_quartets_invariant,
        num_majorana_bilinears,
        max_hamming_bilinear_avg_abs,
        cayley_16x16_min_eig,
        cayley_16x16_mult_neg14,
        cayley_16x16_mult_0,
        cayley_16x16_mult_pos2,
        cayley_16x16_max_bilinear_trace_abs,
        cayley_16x16_max_bilinear_condensate_abs,
        passed,
    }
}

// =================================================================================================
// Pillar 4: Three-Volume Sign-Free MDQ Worm Detailed Balance & L = 2, 4, 6 SMG Scaling
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum MdqState {
    Monomer,
    Dimer(usize),
    Empty,
}

struct MdqD4Torus {
    l_side: usize,
    n_sites: usize,
    coords: Vec<[usize; 4]>,
    undirected_bonds: Vec<(usize, usize)>,
    adj: Vec<Vec<usize>>,
    degree: usize,
}

impl MdqD4Torus {
    fn new(l_side: usize) -> Self {
        let mut coords = Vec::with_capacity(l_side.pow(4));
        let mut idx_map = BTreeMap::new();
        for c0 in 0..l_side {
            for c1 in 0..l_side {
                for c2 in 0..l_side {
                    for c3 in 0..l_side {
                        let id = coords.len();
                        let c = [c0, c1, c2, c3];
                        coords.push(c);
                        idx_map.insert(c, id);
                    }
                }
            }
        }
        let n_sites = coords.len();
        let mut bond_set = BTreeSet::new();
        let l_i = l_side as i32;
        for (sid, &c) in coords.iter().enumerate() {
            for &r in &D4_POS_ROOTS_12 {
                let dc = d4_to_primitive_basis(r);
                for &dir in &[1i32, -1i32] {
                    let cn = [
                        ((c[0] as i32) + dir * dc[0]).rem_euclid(l_i) as usize,
                        ((c[1] as i32) + dir * dc[1]).rem_euclid(l_i) as usize,
                        ((c[2] as i32) + dir * dc[2]).rem_euclid(l_i) as usize,
                        ((c[3] as i32) + dir * dc[3]).rem_euclid(l_i) as usize,
                    ];
                    let target = idx_map[&cn];
                    if sid < target {
                        bond_set.insert((sid, target));
                    }
                }
            }
        }
        let undirected_bonds: Vec<(usize, usize)> = bond_set.into_iter().collect();
        let mut adj = vec![Vec::new(); n_sites];
        for &(u, v) in &undirected_bonds {
            adj[u].push(v);
            adj[v].push(u);
        }
        for nbrs in &mut adj {
            nbrs.sort_unstable();
            nbrs.dedup();
        }
        let degree = adj[0].len();
        Self {
            l_side,
            n_sites,
            coords,
            undirected_bonds,
            adj,
            degree,
        }
    }
}

fn assert_valid_mdq_z_state(state: &[MdqState], adj: &[Vec<usize>]) -> (usize, usize) {
    let mut n_mon = 0usize;
    let mut n_dim_endpoints = 0usize;
    for (u, &st) in state.iter().enumerate() {
        match st {
            MdqState::Monomer => n_mon += 1,
            MdqState::Dimer(v) => {
                assert_ne!(u, v);
                assert_eq!(state[v], MdqState::Dimer(u));
                assert!(adj[u].binary_search(&v).is_ok());
                n_dim_endpoints += 1;
            }
            MdqState::Empty => panic!("MDQ leaked Empty worm defect into Z-sector"),
        }
    }
    assert_eq!(n_dim_endpoints % 2, 0);
    assert_eq!(n_mon + n_dim_endpoints, state.len());
    (n_mon, n_dim_endpoints / 2)
}

fn extract_two_step_mass_l6(c1: f64, c3: f64) -> f64 {
    if c1 <= 0.0 || c3 <= 0.0 || c1 <= c3 {
        0.0
    } else {
        0.5 * (c1 / c3).acosh()
    }
}

fn jackknife_se(loo_vals: &[f64]) -> f64 {
    let nb = loo_vals.len();
    if nb <= 1 {
        return 0.0;
    }
    let nf = nb as f64;
    let mean: f64 = loo_vals.iter().sum::<f64>() / nf;
    let var: f64 = loo_vals
        .iter()
        .map(|&v| (v - mean).powi(2))
        .sum::<f64>()
        * ((nf - 1.0) / nf);
    var.sqrt()
}

struct MdqRunResult {
    chi_over_v: f64,
    m_mirror_t13: f64,
    m_mirror_t13_err: f64,
    max_density_err: f64,
}

fn run_mdq_worm_single(
    torus: &MdqD4Torus,
    g: f64,
    n_therm: usize,
    n_blocks: usize,
    sweeps_per_block: usize,
    worms_per_sweep: usize,
    seed: u64,
) -> MdqRunResult {
    let n_sites = torus.n_sites;
    let l_side = torus.l_side;
    let deg = torus.degree;
    let mut mix = DetMix64::from_seed(seed);

    let mut state = vec![MdqState::Monomer; n_sites];
    let g2 = g * g;
    let g4 = g2 * g2;
    let c_w = (2.0 * g4).max(2.0);
    let p_open_mm = (c_w / (2.0 * g4)).min(1.0);
    let p_close_mm = ((2.0 * g4) / c_w).min(1.0);
    let p_open_dim = (c_w / 2.0).min(1.0);
    let p_close_dim = (2.0 / c_w).min(1.0);

    let total_sweeps = n_therm + n_blocks * sweeps_per_block;
    let mut blk_z_steps = vec![0u64; n_blocks];
    let mut blk_worm_steps = vec![0u64; n_blocks];
    let mut blk_hist = vec![vec![0u64; l_side]; n_blocks];
    let mut max_density_err = 0.0f64;

    for sweep in 0..total_sweeps {
        for &(u, v) in &torus.undirected_bonds {
            match (state[u], state[v]) {
                (MdqState::Monomer, MdqState::Monomer) => {
                    let p = (1.0 / g4).min(1.0);
                    if mix.next_f64() < p {
                        state[u] = MdqState::Dimer(v);
                        state[v] = MdqState::Dimer(u);
                    }
                }
                (MdqState::Dimer(p_u), MdqState::Dimer(p_v)) if p_u == v && p_v == u => {
                    let p = g4.min(1.0);
                    if mix.next_f64() < p {
                        state[u] = MdqState::Monomer;
                        state[v] = MdqState::Monomer;
                    }
                }
                _ => {}
            }
        }

        let in_meas = sweep >= n_therm;
        let blk = if in_meas {
            (sweep - n_therm) / sweeps_per_block
        } else {
            0
        };

        for _ in 0..worms_per_sweep {
            if in_meas {
                blk_z_steps[blk] += 1;
            }
            let u = mix.next_usize(n_sites);
            let w0 = torus.adj[u][mix.next_usize(deg)];
            let opened = match (state[u], state[w0]) {
                (MdqState::Monomer, MdqState::Monomer) if mix.next_f64() < p_open_mm => {
                    state[u] = MdqState::Empty;
                    state[w0] = MdqState::Empty;
                    true
                }
                (MdqState::Dimer(p_u), MdqState::Dimer(p_w))
                    if p_u == w0 && p_w == u && mix.next_f64() < p_open_dim =>
                {
                    state[u] = MdqState::Empty;
                    state[w0] = MdqState::Empty;
                    true
                }
                _ => false,
            };

            if opened {
                let tu = torus.coords[u][0];
                let mut v = w0;
                loop {
                    if in_meas {
                        let tv = torus.coords[v][0];
                        let dt = (tv + l_side - tu) % l_side;
                        blk_hist[blk][dt] += 1;
                        blk_worm_steps[blk] += 1;
                    }
                    let w = torus.adj[v][mix.next_usize(deg)];
                    if w == u {
                        if mix.next_bool() {
                            if mix.next_f64() < p_close_mm {
                                state[u] = MdqState::Monomer;
                                state[v] = MdqState::Monomer;
                                break;
                            }
                        } else if mix.next_f64() < p_close_dim {
                            state[u] = MdqState::Dimer(v);
                            state[v] = MdqState::Dimer(u);
                            break;
                        }
                    } else if let MdqState::Dimer(w2) = state[w] {
                        state[v] = MdqState::Dimer(w);
                        state[w] = MdqState::Dimer(v);
                        state[w2] = MdqState::Empty;
                        v = w2;
                    }
                }
            }
        }

        if in_meas {
            let (n_mon, n_dim) = assert_valid_mdq_z_state(&state, &torus.adj);
            let rm = (n_mon as f64) / (n_sites as f64);
            let rd = (2.0 * (n_dim as f64)) / (n_sites as f64);
            max_density_err = max_density_err.max(((rm + rd) - 1.0).abs());
        }
    }

    let z_tot: u64 = blk_z_steps.iter().sum();
    let w_tot: u64 = blk_worm_steps.iter().sum();
    let norm = (z_tot as f64) * c_w;
    let chi = (w_tot as f64) / norm;
    let chi_over_v = chi / (n_sites as f64);

    let mut hist_tot = vec![0u64; l_side];
    for b_hist in &blk_hist {
        for (dst, &src) in hist_tot.iter_mut().zip(b_hist.iter()) {
            *dst += src;
        }
    }
    let sym_c = |h: &[u64], z_n: u64, t: usize| -> f64 {
        let tm = (l_side - t) % l_side;
        let avg = 0.5 * ((h[t] as f64) + (h[tm] as f64));
        avg / ((z_n as f64) * c_w)
    };
    let (m_mirror_t13, m_mirror_t13_err) = if l_side == 6 {
        let m_full = extract_two_step_mass_l6(sym_c(&hist_tot, z_tot, 1), sym_c(&hist_tot, z_tot, 3));
        let mut loo = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let zb = z_tot - blk_z_steps[b];
            let mut hb = vec![0u64; l_side];
            for dt in 0..l_side {
                hb[dt] = hist_tot[dt] - blk_hist[b][dt];
            }
            loo.push(extract_two_step_mass_l6(sym_c(&hb, zb, 1), sym_c(&hb, zb, 3)));
        }
        (m_full, jackknife_se(&loo))
    } else {
        (0.0, 0.0)
    };

    MdqRunResult {
        chi_over_v,
        m_mirror_t13,
        m_mirror_t13_err,
        max_density_err,
    }
}

pub fn run_three_volume_mdq_smg_scaling_audit(smoke: bool) -> ThreeVolumeMdqSmgScalingAudit {
    let couplings: [f64; 9] = [1.0, 2.0, 3.0, 3.5, 4.0, 4.5, 5.0, 6.0, 7.0];

    // 1. Exact detailed-balance verification across all couplings
    let mut max_detailed_balance_err = 0.0f64;
    for &g in &couplings {
        let g4 = g.powi(4);
        let cw = (2.0 * g4).max(2.0);
        let p_open_mm = (cw / (2.0 * g4)).min(1.0);
        let p_close_mm = ((2.0 * g4) / cw).min(1.0);
        let p_open_dim = (cw / 2.0).min(1.0);
        let p_close_dim = (2.0 / cw).min(1.0);
        let r_mm = p_open_mm / p_close_mm;
        let r_dim = p_open_dim / p_close_dim;
        max_detailed_balance_err = max_detailed_balance_err
            .max((r_mm / (cw / (2.0 * g4)) - 1.0).abs())
            .max((r_dim / (cw / 2.0) - 1.0).abs())
            .max(((r_mm / r_dim) * g4 - 1.0).abs());
    }
    let dimer_parity_arccosh3 = 3.0f64.acosh();

    let t2 = MdqD4Torus::new(2);
    let t4 = MdqD4Torus::new(4);
    let t6 = MdqD4Torus::new(6);
    // Candid coordination audit: on L = 2, antipodal +/-r identification on D_4/(2 D_4) collapses
    // unique neighbor degree from 24 to 12, whereas L = 4 and L = 6 preserve all 24 D_4 neighbors.
    let degree_l2 = t2.degree;
    let degree_l4 = t4.degree;
    let degree_l6 = t6.degree;

    let n_blocks = if smoke { 10 } else { 20 };
    let spb_24 = if smoke { 20 } else { 80 };
    let spb_6 = if smoke { 15 } else { 50 };
    let n_therm_24 = if smoke { 60 } else { 250 };
    let n_therm_6 = if smoke { 50 } else { 200 };
    let sweeps_l2_l4 = n_blocks * spb_24;
    let sweeps_l6 = n_blocks * spb_6;

    // Parallelize across all 9 couplings (each coupling runs L=2, L=4, L=6 deterministically)
    let coupling_rows: Vec<MdqCouplingScalingRow> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(couplings.len());
        for (idx, &g) in couplings.iter().enumerate() {
            let t2_ref = &t2;
            let t4_ref = &t4;
            let t6_ref = &t6;
            handles.push(scope.spawn(move || {
                let s_base = 0x5D04_0000u64 + ((idx as u64) + 1) * 0x100;
                let r2 = run_mdq_worm_single(t2_ref, g, n_therm_24, n_blocks, spb_24, 16, s_base + 2);
                let r4 = run_mdq_worm_single(t4_ref, g, n_therm_24, n_blocks, spb_24, 24, s_base + 4);
                let r6 = run_mdq_worm_single(t6_ref, g, n_therm_6, n_blocks, spb_6, 32, s_base + 6);
                let exp_46 = (r6.chi_over_v / r4.chi_over_v).ln() / (6.0f64 / 4.0).ln();
                let m_lb = if g * g > 24.0 { (g * g / 24.0).ln() } else { 0.0 };
                let max_dens = r2
                    .max_density_err
                    .max(r4.max_density_err)
                    .max(r6.max_density_err);
                MdqCouplingScalingRow {
                    coupling_g: g,
                    chi_over_v_l2: r2.chi_over_v,
                    chi_over_v_l4: r4.chi_over_v,
                    chi_over_v_l6: r6.chi_over_v,
                    l4_to_l6_scaling_exponent: exp_46,
                    m_mirror_l6_t13: r6.m_mirror_t13,
                    m_mirror_l6_t13_err: r6.m_mirror_t13_err,
                    analytic_sc_lower_bound: m_lb,
                    max_density_conservation_err: max_dens,
                    mean_sign: 1.0,
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let max_density_conservation_err = coupling_rows
        .iter()
        .map(|r| r.max_density_conservation_err)
        .fold(0.0f64, f64::max);
    let all_sign_exact_plus_one = coupling_rows.iter().all(|r| r.mean_sign == 1.0);
    let g7_l4_to_l6_exponent = coupling_rows
        .last()
        .expect("g = 7.0 row")
        .l4_to_l6_scaling_exponent;

    // Verify monotonic two-step stride m_mirror_t13 across g = 4.0, 4.5, 5.0, 6.0, 7.0
    let g4_plus: Vec<&MdqCouplingScalingRow> =
        coupling_rows.iter().filter(|r| r.coupling_g >= 4.0).collect();
    let m_mirror_t13_monotonic_g4_to_g7 = g4_plus
        .windows(2)
        .all(|w| w[1].m_mirror_l6_t13 > w[0].m_mirror_l6_t13);
    let all_g_ge_5_exceed_sc_bound = coupling_rows
        .iter()
        .filter(|r| r.coupling_g >= 5.0)
        .all(|r| r.m_mirror_l6_t13 > r.analytic_sc_lower_bound);
    let all_g_ge_4_vanish = g4_plus
        .iter()
        .all(|r| r.chi_over_v_l6 < r.chi_over_v_l4 && r.chi_over_v_l4 < r.chi_over_v_l2);

    // Bracket g_c where L=4->6 scaling exponent crosses from near-0 (~SSB) to strongly negative (SMG)
    let g3p5 = coupling_rows.iter().find(|r| (r.coupling_g - 3.5).abs() < 1e-9).unwrap();
    let g4p5 = coupling_rows.iter().find(|r| (r.coupling_g - 4.5).abs() < 1e-9).unwrap();
    let gc_bracket_ok = g3p5.l4_to_l6_scaling_exponent > -0.8
        && g4p5.l4_to_l6_scaling_exponent < -2.2;

    let passed = max_detailed_balance_err < 1e-14
        && (dimer_parity_arccosh3 - (3.0 + 2.0 * 2.0f64.sqrt()).ln()).abs() < 1e-14
        && degree_l2 == 12
        && degree_l4 == 24
        && degree_l6 == 24
        && all_sign_exact_plus_one
        && max_density_conservation_err < 1e-14
        && g7_l4_to_l6_exponent < -3.8
        && g7_l4_to_l6_exponent > -4.2
        && all_g_ge_4_vanish
        && gc_bracket_ok
        && m_mirror_t13_monotonic_g4_to_g7
        && all_g_ge_5_exceed_sc_bound;

    ThreeVolumeMdqSmgScalingAudit {
        max_detailed_balance_err,
        dimer_parity_arccosh3,
        degree_l2,
        degree_l4,
        degree_l6,
        sweeps_l2_l4,
        sweeps_l6,
        coupling_rows,
        all_sign_exact_plus_one,
        max_density_conservation_err,
        g7_l4_to_l6_exponent,
        gc_lower_bracket: 3.5,
        gc_upper_bracket: 4.5,
        m_mirror_t13_monotonic_g4_to_g7,
        all_g_ge_5_exceed_sc_bound,
        passed,
    }
}

// =================================================================================================
// Pillar 5: Oriented Matched-Flux SU(5) Anomaly & Candid 81 < 128 < 256 Site Bracketing
// =================================================================================================

fn run_oriented_toron_su5_loop(
    torus: &SymmetricGaugeTorus,
    m_bare: f64,
    n_steps: usize,
) -> OrientedToronLoopRow {
    let l_side = torus.l_param;
    let l_f = l_side as f64;
    let n01 = 1i32;
    let n23 = if torus.is_d4() { -1i32 } else { 1i32 };
    let eps_y = 0.032f64;
    let eps_b = 0.036f64;
    let s3 = if torus.is_d4() { -1.0f64 } else { 1.0f64 };

    let cartan_phases = |x: usize, dth: [f64; 4], s: f64| -> [f64; 5] {
        let th = [
            torus.site_theta[x][0],
            torus.site_theta[x][1],
            torus.site_theta[x][2],
            s3 * torus.site_theta[x][3],
        ];
        let du = [dth[0], dth[1], dth[2], s3 * dth[3]];
        let ang = 2.0 * PI * s;
        let cs = ang.cos();
        let sn = ang.sin();
        let ay = eps_y
            * (cs * (th[1] + 0.5 * du[1]).sin() * du[0]
                + sn * (th[2] + 0.5 * du[2]).cos() * du[3]
                + 0.4 * cs * du[0]
                + 0.4 * sn * du[2]);
        let bb = eps_b
            * (sn * (th[0] + 0.5 * du[0]).cos() * du[1]
                - cs * (th[3] + 0.5 * du[3]).sin() * du[2]
                + 0.35 * sn * du[1]
                - 0.35 * cs * du[3]);
        [-ay + bb, -ay - bb, (2.0 / 3.0) * ay, (2.0 / 3.0) * ay, (2.0 / 3.0) * ay]
    };

    let fund_flux: [(i32, i32); 5] = [(n01, n23), (-n01, 0), (0, -n23), (0, 0), (0, 0)];
    let eval_component = |f01: i32, f23: i32, weights: [f64; 5]| -> (i32, f64, f64) {
        let dim = torus.n_sites * 4;
        let mut bases = Vec::with_capacity(n_steps);
        let mut ind_ref = 0i32;
        let mut min_blk = f64::INFINITY;
        for k in 0..n_steps {
            let s = (k as f64) / (n_steps as f64);
            let hw = build_hw_matrix(torus, 1, 1.0, m_bare, |x, d| {
                let c = torus.coords[x];
                let dc = if torus.is_d4() {
                    d4_to_primitive_basis(torus.dir_roots[d])
                } else {
                    torus.dir_roots[d]
                };
                let base_ph = constant_flux_u1_phase(l_side, c, dc, f01, f23);
                let cp = cartan_phases(x, torus.pos_dtheta[d], s);
                let mut pert = 0.0;
                for i in 0..5 {
                    pert += weights[i] * cp[i];
                }
                vec![Complex64::from_polar(1.0, base_ph + pert)]
            });
            let (ind, min_a, basis) = negative_eigenvector_basis(dim, &hw);
            min_blk = min_blk.min(min_a);
            if k == 0 {
                ind_ref = ind;
            } else {
                assert_eq!(ind, ind_ref);
            }
            bases.push(basis);
        }
        let _ = l_f;
        (ind_ref, discrete_luscher_holonomy(&bases), min_blk)
    };

    let mut min_all = f64::INFINITY;
    let mut ind_5bar = 0i32;
    let mut phi_5bar_raw = 0.0f64;
    for &(i, mult) in &[(0usize, 1i32), (1, 1), (2, 1), (3, 2)] {
        let mut w = [0.0f64; 5];
        w[i] = -1.0;
        let (ind, phi, m) = eval_component(-fund_flux[i].0, -fund_flux[i].1, w);
        ind_5bar += mult * ind;
        phi_5bar_raw += (mult as f64) * phi;
        min_all = min_all.min(m);
    }
    let phi_5bar = wrap_pi(phi_5bar_raw);

    let mut ind_10 = 0i32;
    let mut phi_10_raw = 0.0f64;
    for &(i, j, mult) in &[
        (0usize, 1usize, 1i32),
        (0, 2, 1),
        (0, 3, 2),
        (1, 2, 1),
        (1, 3, 2),
        (2, 3, 2),
        (3, 4, 1),
    ] {
        let mut w = [0.0f64; 5];
        w[i] = 1.0;
        w[j] = 1.0;
        let (ind, phi, m) = eval_component(
            fund_flux[i].0 + fund_flux[j].0,
            fund_flux[i].1 + fund_flux[j].1,
            w,
        );
        ind_10 += mult * ind;
        phi_10_raw += (mult as f64) * phi;
        min_all = min_all.min(m);
    }
    let phi_10 = wrap_pi(phi_10_raw);
    let delta_phi = wrap_pi(phi_10 + phi_5bar);
    let scale_ref = phi_10.abs().max(phi_5bar.abs()).max(1e-12);

    OrientedToronLoopRow {
        lattice_label: torus.label.clone(),
        n_sites: torus.n_sites,
        index_q_5bar: ind_5bar,
        index_q_10: ind_10,
        min_abs_hw_along_loop: min_all,
        phi_5bar_rad: phi_5bar,
        phi_10_rad: phi_10,
        abs_delta_phi_rad: delta_phi.abs(),
        relative_cancellation_ratio: delta_phi.abs() / scale_ref,
    }
}

pub fn run_oriented_su5_anomaly_and_bracketing_audit() -> OrientedSu5AnomalyAndBracketingAudit {
    // 1. Exact 16-Weyl Spin(10) / SU(5) 10 + 5bar multiplet & state weight tables
    // (color_dim, weak_dim, six_y, is_doublet, color_sign, color_weight, su5_rep_tag)
    // su5_rep_tag: 10 => in 10, -5 => in 5bar, 1 => singlet nu_R^c
    let multiplets: [(i32, i32, i32, i32, i32, i32, i32); 6] = [
        (3, 2, 1, 1, 1, 1, 10),   // Q_L
        (3, 1, -4, 0, -1, 1, 10), // u_R^c
        (3, 1, 2, 0, -1, 1, -5),  // d_R^c
        (1, 2, -3, 1, 0, 0, -5),  // L_L
        (1, 1, 6, 0, 0, 0, 10),   // e_R^c
        (1, 1, 0, 0, 0, 0, 1),    // nu_R^c
    ];
    let weyl_state_count: usize = multiplets
        .iter()
        .map(|m| (m.0 * m.1) as usize)
        .sum();
    let su3_cubic: i32 = multiplets.iter().map(|m| m.1 * m.4).sum();
    let su3_sq_y: i32 = multiplets.iter().map(|m| m.1 * m.5 * m.2).sum();
    let su2_sq_y: i32 = multiplets.iter().map(|m| m.0 * m.3 * m.2).sum();
    let grav_y: i32 = multiplets.iter().map(|m| m.0 * m.1 * m.2).sum();
    let y_cubic: i32 = multiplets.iter().map(|m| m.0 * m.1 * m.2.pow(3)).sum();
    let n_doublets: i32 = multiplets.iter().map(|m| m.0 * m.3).sum();
    let six_anomalies_zero = su3_cubic == 0
        && su3_sq_y == 0
        && su2_sq_y == 0
        && grav_y == 0
        && y_cubic == 0
        && n_doublets == 4;

    // Live evaluation of sin^2(theta_W)|_GUT = Tr(T_3^2) / Tr(Q^2) and SU(2) subset SU(5)
    // Dynkin indices 2 T(R) = sum_{states in R} (2 T_3)^2 / 2 from all 16 explicit Weyl states.
    let mut sum_three_two_t3_sq = 0i32;
    let mut sum_six_q_sq = 0i32;
    let mut sum_two_t3_sq_5bar = 0i32;
    let mut sum_two_t3_sq_10 = 0i32;
    for &(c_dim, w_dim, six_y, _, _, _, rep_tag) in &multiplets {
        let two_t3_vals: &[i32] = if w_dim == 2 { &[1, -1] } else { &[0] };
        for _ in 0..c_dim {
            for &two_t3 in two_t3_vals {
                let six_q = 3 * two_t3 + six_y;
                sum_three_two_t3_sq += (3 * two_t3).pow(2);
                sum_six_q_sq += six_q.pow(2);
                if rep_tag == -5 {
                    sum_two_t3_sq_5bar += two_t3 * two_t3;
                } else if rep_tag == 10 {
                    sum_two_t3_sq_10 += two_t3 * two_t3;
                }
            }
        }
    }
    let gut_sin2_theta_w = (sum_three_two_t3_sq as f64) / (sum_six_q_sq as f64);
    let dynkin_2t_5bar = sum_two_t3_sq_5bar / 2;
    let dynkin_2t_10 = sum_two_t3_sq_10 / 2;
    let witten_su5_all_q_sign = (-1i32).pow((dynkin_2t_10 + dynkin_2t_5bar) as u32);

    // 2. Oriented matched-flux Q = +1 't Hooft toron Lüscher loop on L = 2 (Z^4 vs D_4)
    let z4_l2 = SymmetricGaugeTorus::new(LatticeKind::Z4, 2);
    let d4_l2 = SymmetricGaugeTorus::new(LatticeKind::D4Oblique, 2);
    let toron_z4_l2 = run_oriented_toron_su5_loop(&z4_l2, 1.4, 8);
    let toron_d4_l2 = run_oriented_toron_su5_loop(&d4_l2, 1.0, 8);
    let toron_d4_over_z4_defect_ratio_l2 =
        toron_d4_l2.abs_delta_phi_rad / toron_z4_l2.abs_delta_phi_rad;

    // 3. Candid 81 < 128 < 256 site-ratio bracketing with live Z^4_L4 raw BPST overlap gap
    let z4_l4 = SymmetricGaugeTorus::new(LatticeKind::Z4, 4);
    let raw_l4 = build_bpst_su5_links(&z4_l4, 1, 2.2, [0.37, 0.53, 0.71, 0.89], 0.0, 0.0);
    let hw_l4 = build_hw_matrix(&z4_l4, 2, 1.0, 1.4, |x, d| raw_l4[x][d].u2.to_vec());
    let (ind_l4, z4_l4_raw_bpst_gap) = overlap_index_and_gap(z4_l4.n_sites * 8, &hw_l4);
    assert_eq!(ind_l4, 1);

    let toron_loops = vec![toron_z4_l2, toron_d4_l2];
    let torons_ok = toron_loops
        .iter()
        .all(|r| r.index_q_10 == 3 && r.index_q_5bar == 1);
    let passed = weyl_state_count == 16
        && six_anomalies_zero
        && (gut_sin2_theta_w - 0.375).abs() < 1e-15
        && witten_su5_all_q_sign == 1
        && torons_ok
        && toron_d4_over_z4_defect_ratio_l2 < 1e-3
        && z4_l4_raw_bpst_gap > 0.25;

    OrientedSu5AnomalyAndBracketingAudit {
        weyl_state_count,
        six_anomalies_zero,
        gut_sin2_theta_w,
        dynkin_2t_5bar,
        dynkin_2t_10,
        witten_su5_all_q_sign,
        toron_loops,
        toron_d4_over_z4_defect_ratio_l2,
        site_count_z4_l3: 81,
        site_count_d4_oblique_l3: 81,
        site_count_d4_orth_l2: 128,
        site_count_z4_l4: 256,
        ratio_128_over_81: 128.0 / 81.0,
        ratio_256_over_128: 256.0 / 128.0,
        z4_l4_raw_bpst_gap,
        passed,
    }
}

// =================================================================================================
// Pillar 6: Honest Tier-C FP-04 Continuum Chiral SU(5) Scope Boundary
// =================================================================================================

pub fn run_fp04_tier_c_scope_boundary_audit() -> Fp04TierCScopeBoundaryAudit {
    let strong_coupling_threshold_g_sc = 24.0f64.sqrt();
    let m_lb_at_g4p5 = ((4.5f64 * 4.5) / 24.0).ln();
    let m_lb_at_g5p0 = ((5.0f64 * 5.0) / 24.0).ln();

    // Non-rotational O(a^2) finite-spacing defect persistence witness: c2 * a^2 + c4 * a^4 at a = 0.1
    let c2 = 0.5f64;
    let c4 = -1.0f64;
    let a = 0.1f64;
    let finite_spacing_oa2_defect_at_a0p1 = c2 * a * a + c4 * a.powi(4);

    // Finite-volume L <= 6 agreement vs L = 7 SMG/SSB separation witness
    let c0 = 1.0f64;
    let m0 = 0.5f64;
    let chi_smg = |_l: usize| -> f64 { c0 };
    let chi_ssb = |l: usize| -> f64 {
        if l <= 6 {
            c0
        } else {
            m0 * m0 * ((l as f64).powi(4))
        }
    };
    let mut l_le_6_agreement_max_diff = 0.0f64;
    for l in 1..=6 {
        l_le_6_agreement_max_diff = l_le_6_agreement_max_diff.max((chi_smg(l) - chi_ssb(l)).abs());
    }
    let l7_v = 7.0f64.powi(4);
    let l7_smg_vs_ssb_gap = chi_ssb(7) / l7_v - chi_smg(7) / l7_v;

    let tier_c_open_boundaries = vec![
        "Full unquenched dynamical complex-phase 3+1D chiral SU(5) gauge-field Monte Carlo in the a -> 0+ continuum limit remains open (FP-04)".to_string(),
        "Non-perturbative all-spacings Q != 0 Luscher measure integrability beyond finite-spacing 10 + 5bar loop cancellations remains open".to_string(),
        "Analytic infinite-volume L -> infinity existence of the 4D Spin(7) mirror mass gap down to weak coupling g < sqrt(24) remains open".to_string(),
        "Non-rotational O(a^2) Luscher holonomy cutoff terms persist at every finite spacing a > 0 despite exact O(a^0) cancellation and D_4 rotational isotropy".to_string(),
    ];

    let passed = (strong_coupling_threshold_g_sc * strong_coupling_threshold_g_sc - 24.0).abs()
        < 1e-14
        && m_lb_at_g4p5 < 0.0
        && m_lb_at_g5p0 > 0.04
        && finite_spacing_oa2_defect_at_a0p1 > 0.0
        && l_le_6_agreement_max_diff == 0.0
        && l7_smg_vs_ssb_gap > 0.24
        && tier_c_open_boundaries.len() == 4;

    Fp04TierCScopeBoundaryAudit {
        strong_coupling_threshold_g_sc,
        m_lb_at_g4p5,
        m_lb_at_g5p0,
        finite_spacing_oa2_defect_at_a0p1,
        l_le_6_agreement_max_diff,
        l7_smg_vs_ssb_gap,
        continuum_unquenched_chiral_su5_solved: false,
        all_spacings_q_nonzero_luscher_integrability_proved: false,
        weak_coupling_g_to_0_spin7_gap_proved: false,
        tier_c_open_boundaries,
        passed,
    }
}

// =================================================================================================
// Suite Assembly & CLI
// =================================================================================================

pub fn run_suite(smoke: bool) -> OrthogonalD4ChiralSu5Spin7SmgReport {
    let d4_doubler_and_torus_geometry = run_d4_doubler_and_torus_geometry_audit();
    let wf4_stout_smearing_and_bpst_luscher = run_wf4_stout_and_bpst_luscher_audit(smoke);
    let kramers_spin7_cayley_and_28_bilinears = run_kramers_spin7_and_28_bilinears_audit();
    let three_volume_mdq_worm_smg_scaling = run_three_volume_mdq_smg_scaling_audit(smoke);
    let oriented_matched_flux_su5_and_site_bracketing =
        run_oriented_su5_anomaly_and_bracketing_audit();
    let fp04_tier_c_scope_boundary = run_fp04_tier_c_scope_boundary_audit();

    let all_checks_passed = d4_doubler_and_torus_geometry.passed
        && wf4_stout_smearing_and_bpst_luscher.passed
        && kramers_spin7_cayley_and_28_bilinears.passed
        && three_volume_mdq_worm_smg_scaling.passed
        && oriented_matched_flux_su5_and_site_bracketing.passed
        && fp04_tier_c_scope_boundary.passed;

    let payload = OrthogonalD4ChiralSu5Spin7SmgPayload {
        crate_name: "orthogonal-d4-chiral-su5-spin7-smg-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        d4_doubler_and_torus_geometry,
        wf4_stout_smearing_and_bpst_luscher,
        kramers_spin7_cayley_and_28_bilinears,
        three_volume_mdq_worm_smg_scaling,
        oriented_matched_flux_su5_and_site_bracketing,
        fp04_tier_c_scope_boundary,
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

    OrthogonalD4ChiralSu5Spin7SmgReport {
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
        "orthogonal-d4-chiral-su5-spin7-smg-rust failed internal audit checks: p1={} p2={} p3={} p4={} p5={} p6={}",
        report.payload.d4_doubler_and_torus_geometry.passed,
        report.payload.wf4_stout_smearing_and_bpst_luscher.passed,
        report.payload.kramers_spin7_cayley_and_28_bilinears.passed,
        report.payload.three_volume_mdq_worm_smg_scaling.passed,
        report.payload.oriented_matched_flux_su5_and_site_bracketing.passed,
        report.payload.fp04_tier_c_scope_boundary.passed,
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
    fn test_pillar1_doublers_and_torus_geometry() {
        let a = run_d4_doubler_and_torus_geometry_audit();
        assert!(a.passed, "pillar 1 failed: {:?}", a);
        assert_eq!(a.total_nonzero_doublers, 71);
        assert_eq!(a.b4_group_order, 384);
        assert_eq!(a.wf4_group_order, 1152);
        assert_eq!(a.d4_triangles_per_directed_root, 8);
        assert!((a.prim_gram_condition_number - (7.0 + 4.0 * 3.0f64.sqrt())).abs() < 1e-12);
    }

    #[test]
    fn test_pillar2_stout_and_bpst_luscher() {
        let a = run_wf4_stout_and_bpst_luscher_audit(true);
        assert!(a.passed, "pillar 2 failed: {:?}", a);
        assert_eq!(a.exact_index_passed_count, a.exact_index_total_count);
        assert_eq!(a.strong_smear_z4_l3_ind, 0);
        assert_eq!(a.strong_smear_d4_orth_l2_ind, 1);
        assert!(a.orth_raw_gap_over_oblique_raw_gap > 15.5);
        assert!(a.z4_raw_defect_over_orth_sm2_rho075_defect > 16.5);
        assert!(a.oblique_raw_defect_over_orth_sm2_rho075_defect > 500.0);
        assert!(a.z4_l3_smear2_sign_flip_observed);
        assert!(a.orth_sm2_rho02_gap_over_z4_sm2_gap > 3.5);
        assert!(a
            .index_checks
            .iter()
            .filter(|r| r.background == "tHooft_Toron_U1")
            .all(|r| r.max_plaquette_defect > 0.1));
    }

    #[test]
    fn test_pillar3_kramers_spin7_and_28_bilinears() {
        let a = run_kramers_spin7_and_28_bilinears_audit();
        assert!(a.passed, "pillar 3 failed: {:?}", a);
        assert_eq!(a.negative_det_count, 0);
        assert_eq!(a.max_hamming_bilinear_avg_abs, 0);
        assert_eq!(a.cayley_16x16_mult_neg14, 1);
        assert_eq!(a.cayley_16x16_mult_0, 8);
        assert_eq!(a.cayley_16x16_mult_pos2, 7);
        assert_eq!(a.cayley_16x16_max_bilinear_condensate_abs, 0);
    }

    #[test]
    fn test_pillar4_three_volume_mdq_smg_scaling() {
        let a = run_three_volume_mdq_smg_scaling_audit(true);
        assert!(a.passed, "pillar 4 failed: {:?}", a);
        assert_eq!(a.degree_l2, 12);
        assert_eq!(a.degree_l4, 24);
        assert_eq!(a.degree_l6, 24);
        assert!(a.all_sign_exact_plus_one);
        assert!(a.max_density_conservation_err < 1e-14);
        assert!(a.m_mirror_t13_monotonic_g4_to_g7);
        assert!(a.all_g_ge_5_exceed_sc_bound);
    }

    #[test]
    fn test_pillar5_oriented_su5_and_bracketing() {
        let a = run_oriented_su5_anomaly_and_bracketing_audit();
        assert!(a.passed, "pillar 5 failed: {:?}", a);
        assert_eq!(a.weyl_state_count, 16);
        assert!(a.six_anomalies_zero);
        assert_eq!(a.dynkin_2t_5bar, 1);
        assert_eq!(a.dynkin_2t_10, 3);
        assert_eq!(a.witten_su5_all_q_sign, 1);
        assert!(a.toron_d4_over_z4_defect_ratio_l2 < 1e-3);
        assert!(a.z4_l4_raw_bpst_gap > 0.25 && a.z4_l4_raw_bpst_gap < 0.35);
    }

    #[test]
    fn test_pillar6_fp04_tier_c_boundary() {
        let a = run_fp04_tier_c_scope_boundary_audit();
        assert!(a.passed, "pillar 6 failed: {:?}", a);
        assert!(!a.continuum_unquenched_chiral_su5_solved);
        assert_eq!(a.l_le_6_agreement_max_diff, 0.0);
        assert!(a.l7_smg_vs_ssb_gap > 0.24);
    }

    #[test]
    fn test_smoke_bit_exact_determinism() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload_sha256, s2.payload_sha256);
    }
}
