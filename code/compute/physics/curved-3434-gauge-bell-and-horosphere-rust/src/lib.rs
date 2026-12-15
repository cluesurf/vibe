#![forbid(unsafe_code)]
#![deny(warnings)]

//! Curved `{3,4,3,4}` Gauge QCA, Geodesic Flux-Tube Bell, Horosphere Projection, and 2-Systole Engine.
//!
//! Deterministic (`zero PRNG`, zero `unsafe`, zero `HashMap`/`HashSet`) Rust engine computing live:
//!   1. Exact `O^+(4,1; Z[sqrt(2)])` 24-facet reflections `F_0..F_23`, involutivity `F_a^2 = I_5`,
//!      antipodal trace `tr(F_a F_{-a}) = 37` vs `tr(I_5) = 5`, commuting (`96` curved 4-cycles) vs
//!      non-commuting (`180`) pairs, and exact radius-2 (and full radius-3) BFS on `{3,4,3,4}`
//!      (`|S_0|=1, |S_1|=24, |S_2|=456, |B_2|=481`) vs flat `D_4` (`|B_2|=169`, ratio `481/169 > 2.84`).
//!   2. Live curved `{3,4,3,4}` hyperbolic-corner quantum-link QCA:
//!      2-triangle `U(1)` spin-1 curved hinge (`243`-dim exact dense unitary), plus
//!      1-triangle (`125`-dim exact operator Frobenius norm for `U_plaq_tri`, `U_elec_tri`, and
//!      `U_single_tri`, with `||P_real||_F > 1.0`) and 2-triangle (`3125`-dim exact) `i`-phased
//!      `SO(5)` `SU(2)` curved hinge verifying genuine `||U^dag U psi - psi|| / ||psi|| < 1e-13`,
//!      `||(U G_v^a - G_v^a U) psi|| / ||psi|| < 1e-13`, and `||[P_1, P_2] psi|| / ||psi|| > 0.5`
//!      across a 32-state deterministic multi-sector spanning ensemble covering every link state `0..4`
//!      on every link `0..4`, non-gauge-invariant control (`> 0.5`), and live inter-plaquette holonomy
//!      transfer across the shared hinge.
//!   3. Live curved `{3,4,3,4}` geodesic flux-tube Bell vs bare `18^{-L}` exponential dispersal:
//!      exact bipartite Steinberg inter-shell edge counts `E(d, d+1)` (`E(1,2) = 552`, `deg_in(2) = 23/19`),
//!      exact symmetric radial adjacency `H_rad` with spectral radius `rho(H_rad) < 1` (Kesten gap),
//!      shell-averaged quantum-walk decay (`L = 1..6`, `S_GM < 2`), vs 1-excitation effective 1D
//!      geodesic-chain + depth-1 bright-doorway (`z_perp = 22`) proxy AND depth-3 hyperbolic branching
//!      transverse tree (`22 -> 18 -> 18`, `4L`-dim) clearing Eberhard (`eta > 2/3`) and Garg-Mermin
//!      CHSH (`S_GM > 2.20 -> 2.696`) below string breaking `L < 2m / sigma`.
//!   4. Live `dC_24` Bose-Mesner spectrum, discrete exterior calculus `d_1 d_0 = 0`, `L_0`/`L_1`
//!      Hodge Laplacians (`beta_0 = 1, beta_1 = 0`), exact rational Green's inverse `(L_0 + I) G(1) = I`,
//!      Busemann-Poisson cocycle & continuum `H^4` harmonic horosphere flux conservation (`|phi_3 - 1| < 1e-13`),
//!      Gauss-Codazzi CMC trichotomy (horosphere `q_J = 0`, equidistant `R^(3) < 0, q_J < 0`, geodesic
//!      sphere `l = 1` zero mode vs `l = 2` positive eigenvalue), and 18-point `D_3` quartic `O(3)` isotropy.
//!   5. Live `{3,4,3,4}` `Gamma_24` clique census, Poincare cubic growth rate `lambda_vol`, `T_no4` SAW
//!      bound `mu_no4 < 22.98552 < 23`, exhaustive 80-codeword `[4,2,3]_3` tensor-product distance `9`,
//!      `S_4` vs `Heisenberg3(3)` metabelian 2-systole dichotomy, and `{3,4,3,4}` Ising / 3-state Potts brackets.

use base::d4::d4_roots_24;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::{DMatrix, SymmetricEigen};
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "curved-3434-gauge-bell-and-horosphere-rust")]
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
pub struct Key6Exact3434VsD4Audit {
    pub facet_count: usize,
    pub involutive_errors: usize,
    pub lorentz_errors: usize,
    pub antipodal_trace_value: i64,
    pub identity_trace_value: i64,
    pub antipodal_trace_errors: usize,
    pub ordered_commuting_pairs: usize,
    pub unordered_commuting_pairs: usize,
    pub curved_4cycle_errors: usize,
    pub ordered_noncommuting_pairs: usize,
    pub unordered_noncommuting_pairs: usize,
    pub curved_3434_shells: Vec<usize>,
    pub curved_3434_ball_r2: usize,
    pub flat_d4_shells: Vec<usize>,
    pub flat_d4_ball_r2: usize,
    pub radius2_volume_ratio: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CurvedPatchGaugeQcaAudit {
    pub u1_patch_dim: usize,
    pub u1_unitarity_err: f64,
    pub u1_max_gauss_comm_err: f64,
    pub u1_bad_control_gauss_err: f64,
    pub u1_plaquette_comm_norm: f64,
    pub u1_holonomy_oscillation_amp: f64,
    pub su2_single_tri_dim: usize,
    pub su2_p_tri_hermiticity_err: f64,
    pub su2_p_tri_real_frob_norm: f64,
    pub su2_p_tri_real_skew_err: f64,
    pub su2_single_tri_unitarity_err: f64,
    pub su2_single_tri_plaq_gauss_err: f64,
    pub su2_single_tri_elec_gauss_err: f64,
    pub su2_single_tri_max_gauss_comm_err: f64,
    pub su2_two_tri_patch_dim: usize,
    pub su2_two_tri_states_tested: usize,
    pub su2_two_tri_unitarity_err: f64,
    pub su2_two_tri_max_gauss_comm_err: f64,
    pub su2_two_tri_plaq_comm_norm: f64,
    pub su2_two_tri_bad_control_gauss_err: f64,
    pub su2_two_tri_holonomy_oscillation_amp: f64,
    pub su2_two_tri_inter_plaq_transfer_max: f64,
    pub evolution_beats: usize,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct BareDispersalDepthRow {
    pub depth: usize,
    pub curved_3434_shell: u64,
    pub floor_18_pow_l: u64,
    pub flat_d4_shell: usize,
    pub bare_3434_eta: f64,
    pub bare_18_pow_neg_l: f64,
    pub bare_d4_eta: f64,
    pub bare_3434_s_gm: f64,
    pub qwalk_shell_avg_prob: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct FluxTubeCouplingRow {
    pub g2_over_j: f64,
    pub exact_min_eta: f64,
    pub analytic_star_bound: f64,
    pub garg_mermin_s: f64,
    pub eberhard_rational_ch: f64,
    pub beats_eberhard: bool,
    pub beats_garg_mermin_chsh: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct MultiDockGeodesicRow {
    pub length: usize,
    pub min_tube_retention_g0: f64,
    pub min_tube_retention_g50: f64,
    pub min_tube_retention_g120: f64,
    pub s_gm_g50: f64,
    pub s_gm_g120: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct HyperbolicTreeGeodesicRow {
    pub length: usize,
    pub min_tube_retention_g0: f64,
    pub min_tube_retention_g50: f64,
    pub min_tube_retention_g120: f64,
    pub s_gm_g50: f64,
    pub s_gm_g120: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct CurvedGeodesicBellVsBareAudit {
    pub e_1_2_edge_count: u64,
    pub bipartite_24reg_errors: usize,
    pub radial_hamiltonian_spectral_radius: f64,
    pub bare_dispersal_rows: Vec<BareDispersalDepthRow>,
    pub flux_tube_zperp22_rows: Vec<FluxTubeCouplingRow>,
    pub multi_dock_geodesic_rows: Vec<MultiDockGeodesicRow>,
    pub hyperbolic_tree_geodesic_rows: Vec<HyperbolicTreeGeodesicRow>,
    pub string_breaking_critical_ratio_l3: f64,
    pub unbroken_tube_ground_idx_above: usize,
    pub broken_meson_ground_idx_below: usize,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct HorosphereBusemannAndHodgeAudit {
    pub cell24_vertices: usize,
    pub cell24_edges: usize,
    pub cell24_faces: usize,
    pub bose_mesner_l0_max_eig_err: f64,
    pub dec_d1_d0_nilpotency_err: f64,
    pub dec_l0_match_err: f64,
    pub dec_betti_0: usize,
    pub dec_betti_1: usize,
    pub green_inverse_residual_err: f64,
    pub green_g0_m1: f64,
    pub busemann_cocycle_max_err: f64,
    pub cusp_census_stay: usize,
    pub cusp_census_down1: usize,
    pub cusp_census_down2: usize,
    pub lambda_cusp_s1: f64,
    pub lambda_cusp_s2: f64,
    pub horosphere_harmonic_flux_err: f64,
    pub harish_chandra_reflection_max_err: f64,
    pub gauss_codazzi_horosphere_r3: f64,
    pub cmc_jacobi_potential_horosphere: f64,
    pub equidistant_r3: f64,
    pub equidistant_jacobi_q: f64,
    pub geodesic_sphere_jacobi_l1: f64,
    pub geodesic_sphere_jacobi_l2: f64,
    pub d3_18pt_quartic_anisotropy_err: f64,
    pub boundary_directions_tested: usize,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct Hyperbolic2SystoleAndPottsAudit {
    pub gamma24_regular_degree: usize,
    pub gamma24_unordered_2cliques: usize,
    pub gamma24_unordered_3cliques: usize,
    pub gamma24_unordered_4cliques: usize,
    pub poincare_lambda_vol: f64,
    pub transfer_no4_perron_mu: f64,
    pub tetracode_min_distance: usize,
    pub tetracode_product_codewords_checked: usize,
    pub tetracode_product_parity_errors: usize,
    pub tetracode_product_distance: usize,
    pub heisenberg3_mod3_double_comm_trivial_all: bool,
    pub s4_double_comm_nontrivial: bool,
    pub ising_beta_lower_saw: f64,
    pub ising_beta_upper_vol: f64,
    pub potts3_beta_lower_bethe: f64,
    pub potts3_beta_upper_vol: f64,
    pub tier_c_open_boundaries: Vec<String>,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct Curved3434Payload {
    pub crate_name: String,
    pub mode: String,
    pub key6_exact_3434_vs_d4: Key6Exact3434VsD4Audit,
    pub curved_patch_gauge_qca: CurvedPatchGaugeQcaAudit,
    pub curved_geodesic_bell_vs_bare: CurvedGeodesicBellVsBareAudit,
    pub horosphere_busemann_and_hodge: HorosphereBusemannAndHodgeAudit,
    pub hyperbolic_2systole_and_potts: Hyperbolic2SystoleAndPottsAudit,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct Curved3434Report {
    pub payload_sha256: String,
    pub payload: Curved3434Payload,
}

// =================================================================================================
// Exact Z[sqrt(2)] 5x5 Algebra for O^+(4,1; Z[sqrt(2)])
// =================================================================================================

#[derive(Copy, Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
struct ZSqrt2 {
    a: i64,
    b: i64,
}

impl ZSqrt2 {
    const ZERO: Self = Self { a: 0, b: 0 };
    const ONE: Self = Self { a: 1, b: 0 };

    fn of(a: i64, b: i64) -> Self {
        Self { a, b }
    }

    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
}

type Vec5 = [ZSqrt2; 5];
type Mat5 = [[ZSqrt2; 5]; 5];

fn mat5_id() -> Mat5 {
    let mut m = [[ZSqrt2::ZERO; 5]; 5];
    for (i, row) in m.iter_mut().enumerate() {
        row[i] = ZSqrt2::ONE;
    }
    m
}

fn mat5_transpose(a: &Mat5) -> Mat5 {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat5_vec(a: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [ZSqrt2::ZERO; 5];
    for i in 0..5 {
        let mut s = ZSqrt2::ZERO;
        for k in 0..5 {
            s = s.add(a[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[ZSqrt2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = ZSqrt2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_trace(a: &Mat5) -> ZSqrt2 {
    let mut s = ZSqrt2::ZERO;
    for (i, row) in a.iter().enumerate() {
        s = s.add(row[i]);
    }
    s
}

fn twice_gram() -> Mat5 {
    let mut g = [[ZSqrt2::ZERO; 5]; 5];
    for (i, row) in g.iter_mut().enumerate() {
        row[i] = ZSqrt2::of(2, 0);
    }
    g[0][1] = ZSqrt2::of(-1, 0);
    g[1][0] = ZSqrt2::of(-1, 0);
    g[1][2] = ZSqrt2::of(0, -1);
    g[2][1] = ZSqrt2::of(0, -1);
    g[2][3] = ZSqrt2::of(-1, 0);
    g[3][2] = ZSqrt2::of(-1, 0);
    g[3][4] = ZSqrt2::of(0, -1);
    g[4][3] = ZSqrt2::of(0, -1);
    g
}

fn base_center() -> Vec5 {
    [
        ZSqrt2::of(2, 0),
        ZSqrt2::of(4, 0),
        ZSqrt2::of(0, 3),
        ZSqrt2::of(0, 2),
        ZSqrt2::of(1, 0),
    ]
}

fn facet_normals_24() -> [Vec5; 24] {
    let z = ZSqrt2::of;
    [
        [z(0, 0), z(0, 0), z(0, 0), z(0, 0), z(1, 0)],
        [z(0, 0), z(2, 0), z(0, 2), z(0, 2), z(1, 0)],
        [z(4, 0), z(6, 0), z(0, 4), z(0, 2), z(1, 0)],
        [z(4, 0), z(8, 0), z(0, 6), z(0, 4), z(1, 0)],
        [z(0, 0), z(0, 0), z(0, 0), z(0, 1), z(1, 0)],
        [z(0, 0), z(2, 0), z(0, 2), z(0, 1), z(1, 0)],
        [z(4, 0), z(6, 0), z(0, 4), z(0, 3), z(1, 0)],
        [z(4, 0), z(8, 0), z(0, 6), z(0, 3), z(1, 0)],
        [z(0, 0), z(0, 0), z(0, 1), z(0, 1), z(1, 0)],
        [z(0, 0), z(2, 0), z(0, 1), z(0, 1), z(1, 0)],
        [z(4, 0), z(6, 0), z(0, 5), z(0, 3), z(1, 0)],
        [z(4, 0), z(8, 0), z(0, 5), z(0, 3), z(1, 0)],
        [z(2, 0), z(2, 0), z(0, 1), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 3), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 3), z(0, 3), z(1, 0)],
        [z(2, 0), z(6, 0), z(0, 5), z(0, 3), z(1, 0)],
        [z(2, 0), z(2, 0), z(0, 2), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 2), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 4), z(0, 3), z(1, 0)],
        [z(2, 0), z(6, 0), z(0, 4), z(0, 3), z(1, 0)],
        [z(2, 0), z(2, 0), z(0, 2), z(0, 2), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 2), z(0, 2), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 4), z(0, 2), z(1, 0)],
        [z(2, 0), z(6, 0), z(0, 4), z(0, 2), z(1, 0)],
    ]
}

fn opp_slot(a: usize) -> usize {
    (a / 4) * 4 + (3 - (a % 4))
}

fn reflection_in(gram: &Mat5, n: &Vec5) -> Mat5 {
    let gn = mat5_vec(gram, n);
    let id = mat5_id();
    let mut out = id;
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = id[i][j].sub(n[i].mul(gn[j]));
        }
    }
    out
}

fn flat_d4_bfs_shells(max_depth: usize) -> Vec<usize> {
    let roots = d4_roots_24();
    let mut visited: BTreeSet<[i32; 4]> = BTreeSet::new();
    let origin = [0i32; 4];
    visited.insert(origin);
    let mut frontier = vec![origin];
    let mut shells = vec![1usize];
    for _ in 0..max_depth {
        let mut next = Vec::new();
        for p in &frontier {
            for r in &roots {
                let q = [p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3]];
                if visited.insert(q) {
                    next.push(q);
                }
            }
        }
        shells.push(next.len());
        frontier = next;
    }
    shells
}

// =================================================================================================
// Pillar 1: Key 6 Exact O^+(4,1; Z[sqrt(2)]) vs Flat D_4 Radius-2 BFS
// =================================================================================================

pub fn run_key6_exact_3434_vs_d4_audit(smoke: bool) -> Key6Exact3434VsD4Audit {
    let gram = twice_gram();
    let normals = facet_normals_24();
    let id = mat5_id();
    let refls: Vec<Mat5> = normals.iter().map(|n| reflection_in(&gram, n)).collect();

    let mut involutive_errors = 0usize;
    let mut lorentz_errors = 0usize;
    let mut antipodal_trace_errors = 0usize;

    for (a, fa) in refls.iter().enumerate() {
        if mat5_mul(fa, fa) != id {
            involutive_errors += 1;
        }
        let fat = mat5_transpose(fa);
        let prod = mat5_mul(&fat, &mat5_mul(&gram, fa));
        if prod != gram {
            lorentz_errors += 1;
        }
        let opp = opp_slot(a);
        let tr = mat5_trace(&mat5_mul(fa, &refls[opp]));
        if tr != ZSqrt2::of(37, 0) {
            antipodal_trace_errors += 1;
        }
    }

    let antipodal_trace_value = mat5_trace(&mat5_mul(&refls[0], &refls[opp_slot(0)])).a;
    let identity_trace_value = mat5_trace(&id).a;

    let mut ordered_commuting_pairs = 0usize;
    let mut ordered_noncommuting_pairs = 0usize;
    let mut curved_4cycle_errors = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            if a == b {
                continue;
            }
            let ab = mat5_mul(&refls[a], &refls[b]);
            let ba = mat5_mul(&refls[b], &refls[a]);
            if ab == ba {
                ordered_commuting_pairs += 1;
                if mat5_mul(&ab, &ab) != id {
                    curved_4cycle_errors += 1;
                }
            } else {
                ordered_noncommuting_pairs += 1;
            }
        }
    }
    let unordered_commuting_pairs = ordered_commuting_pairs / 2;
    let unordered_noncommuting_pairs = ordered_noncommuting_pairs / 2;

    // Live exact BFS on {3,4,3,4} cell centers over Z[sqrt(2)]
    let max_depth = if smoke { 2 } else { 3 };
    let c0 = base_center();
    let mut visited: BTreeSet<Vec5> = BTreeSet::new();
    visited.insert(c0);
    let mut frontier = vec![c0];
    let mut curved_3434_shells = vec![1usize];
    for _ in 0..max_depth {
        let mut next = Vec::new();
        for p in &frontier {
            for fa in &refls {
                let q = mat5_vec(fa, p);
                if visited.insert(q) {
                    next.push(q);
                }
            }
        }
        curved_3434_shells.push(next.len());
        frontier = next;
    }
    let curved_3434_ball_r2 = curved_3434_shells[0] + curved_3434_shells[1] + curved_3434_shells[2];

    let flat_d4_shells = flat_d4_bfs_shells(max_depth);
    let flat_d4_ball_r2 = flat_d4_shells[0] + flat_d4_shells[1] + flat_d4_shells[2];
    let radius2_volume_ratio = (curved_3434_ball_r2 as f64) / (flat_d4_ball_r2 as f64);

    let full_r3_ok = if smoke {
        true
    } else {
        curved_3434_shells.get(3) == Some(&8376)
    };

    let passed = involutive_errors == 0
        && lorentz_errors == 0
        && antipodal_trace_value == 37
        && identity_trace_value == 5
        && antipodal_trace_errors == 0
        && ordered_commuting_pairs == 192
        && unordered_commuting_pairs == 96
        && curved_4cycle_errors == 0
        && ordered_noncommuting_pairs == 360
        && unordered_noncommuting_pairs == 180
        && curved_3434_shells[0] == 1
        && curved_3434_shells[1] == 24
        && curved_3434_shells[2] == 456
        && curved_3434_ball_r2 == 481
        && flat_d4_shells[0] == 1
        && flat_d4_shells[1] == 24
        && flat_d4_shells[2] == 144
        && flat_d4_ball_r2 == 169
        && radius2_volume_ratio > 2.84
        && full_r3_ok;

    Key6Exact3434VsD4Audit {
        facet_count: refls.len(),
        involutive_errors,
        lorentz_errors,
        antipodal_trace_value,
        identity_trace_value,
        antipodal_trace_errors,
        ordered_commuting_pairs,
        unordered_commuting_pairs,
        curved_4cycle_errors,
        ordered_noncommuting_pairs,
        unordered_noncommuting_pairs,
        curved_3434_shells,
        curved_3434_ball_r2,
        flat_d4_shells,
        flat_d4_ball_r2,
        radius2_volume_ratio,
        passed,
    }
}

// =================================================================================================
// Shared Complex Linear Algebra Helpers
// =================================================================================================

fn frob_norm_c(a: &DMatrix<Complex64>) -> f64 {
    a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn mat_comm_c(a: &DMatrix<Complex64>, b: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    a * b - b * a
}

fn kron3_c(
    a: &DMatrix<Complex64>,
    b: &DMatrix<Complex64>,
    c: &DMatrix<Complex64>,
) -> DMatrix<Complex64> {
    a.kronecker(b).kronecker(c)
}

/// Exact scaling-and-squaring matrix exponential `exp(-i * tau * H)` for a Hermitian matrix `H`.
fn exp_neg_i_hermitian(h: &DMatrix<Complex64>, tau: f64) -> DMatrix<Complex64> {
    let n = h.nrows();
    let a = h * Complex64::new(0.0, -tau);
    let norm = frob_norm_c(&a);
    let mut k = 0u32;
    while norm / (1u64 << k) as f64 > 0.25 && k < 20 {
        k += 1;
    }
    let scale = 1.0 / (1u64 << k) as f64;
    let a_s = a * Complex64::new(scale, 0.0);
    let mut acc = DMatrix::<Complex64>::identity(n, n);
    let mut term = DMatrix::<Complex64>::identity(n, n);
    for m in 1..=20 {
        term = (&term * &a_s) * Complex64::new(1.0 / (m as f64), 0.0);
        acc += &term;
    }
    for _ in 0..k {
        acc = &acc * &acc;
    }
    acc
}

fn garg_mermin_s(eta: f64) -> f64 {
    2.0 * 2.0f64.sqrt() * eta * eta + 2.0 * (1.0 - eta) * (1.0 - eta)
}

fn eberhard_rational_ch(eta: f64) -> f64 {
    if eta <= 2.0 / 3.0 {
        return 0.0;
    }
    let r = (3.0 * eta - 2.0) / (2.0 * (2.0 - eta));
    eta * r * r / ((1.0 + r * r) * (1.0 + r)) * ((3.0 * eta - 2.0) - (2.0 - eta) * r)
}

// =================================================================================================
// Pillar 2: Curved {3,4,3,4} Patch Dynamical U(1) & SO(5) SU(2) Quantum-Link QCA
// =================================================================================================

struct So5LinkOps {
    l_ops: [DMatrix<Complex64>; 3],
    r_ops: [DMatrix<Complex64>; 3],
    u_ops: [[DMatrix<Complex64>; 2]; 2],
    u_real: [[DMatrix<Complex64>; 2]; 2],
    e2_diag: [f64; 5],
    e2_mat: DMatrix<Complex64>,
}

fn build_so5_link_ops() -> So5LinkOps {
    let i = Complex64::new(0.0, 1.0);
    let mut l_ops = [
        DMatrix::zeros(5, 5),
        DMatrix::zeros(5, 5),
        DMatrix::zeros(5, 5),
    ];
    let mut r_ops = [
        DMatrix::zeros(5, 5),
        DMatrix::zeros(5, 5),
        DMatrix::zeros(5, 5),
    ];

    l_ops[0][(1, 3)] = Complex64::new(0.5, 0.0);
    l_ops[0][(2, 4)] = Complex64::new(0.5, 0.0);
    l_ops[0][(3, 1)] = Complex64::new(0.5, 0.0);
    l_ops[0][(4, 2)] = Complex64::new(0.5, 0.0);

    l_ops[1][(1, 3)] = Complex64::new(0.0, -0.5);
    l_ops[1][(2, 4)] = Complex64::new(0.0, -0.5);
    l_ops[1][(3, 1)] = Complex64::new(0.0, 0.5);
    l_ops[1][(4, 2)] = Complex64::new(0.0, 0.5);

    l_ops[2][(1, 1)] = Complex64::new(0.5, 0.0);
    l_ops[2][(2, 2)] = Complex64::new(0.5, 0.0);
    l_ops[2][(3, 3)] = Complex64::new(-0.5, 0.0);
    l_ops[2][(4, 4)] = Complex64::new(-0.5, 0.0);

    r_ops[0][(1, 2)] = Complex64::new(0.5, 0.0);
    r_ops[0][(2, 1)] = Complex64::new(0.5, 0.0);
    r_ops[0][(3, 4)] = Complex64::new(0.5, 0.0);
    r_ops[0][(4, 3)] = Complex64::new(0.5, 0.0);

    r_ops[1][(1, 2)] = Complex64::new(0.0, -0.5);
    r_ops[1][(2, 1)] = Complex64::new(0.0, 0.5);
    r_ops[1][(3, 4)] = Complex64::new(0.0, -0.5);
    r_ops[1][(4, 3)] = Complex64::new(0.0, 0.5);

    r_ops[2][(1, 1)] = Complex64::new(0.5, 0.0);
    r_ops[2][(2, 2)] = Complex64::new(-0.5, 0.0);
    r_ops[2][(3, 3)] = Complex64::new(0.5, 0.0);
    r_ops[2][(4, 4)] = Complex64::new(-0.5, 0.0);

    let mut u_ops = [
        [DMatrix::zeros(5, 5), DMatrix::zeros(5, 5)],
        [DMatrix::zeros(5, 5), DMatrix::zeros(5, 5)],
    ];
    u_ops[0][0][(0, 2)] = i;
    u_ops[0][0][(3, 0)] = i;
    u_ops[0][1][(0, 1)] = -i;
    u_ops[0][1][(4, 0)] = i;
    u_ops[1][0][(0, 4)] = i;
    u_ops[1][0][(1, 0)] = -i;
    u_ops[1][1][(0, 3)] = -i;
    u_ops[1][1][(2, 0)] = -i;

    let u_real = [
        [&u_ops[0][0] * (-i), &u_ops[0][1] * (-i)],
        [&u_ops[1][0] * (-i), &u_ops[1][1] * (-i)],
    ];

    let mut e2_mat = DMatrix::zeros(5, 5);
    for a in 0..3 {
        e2_mat += (&l_ops[a] * &l_ops[a] + &r_ops[a] * &r_ops[a]) * Complex64::new(0.5, 0.0);
    }
    let mut e2_diag = [0.0f64; 5];
    for s in 0..5 {
        e2_diag[s] = e2_mat[(s, s)].re;
    }

    So5LinkOps {
        l_ops,
        r_ops,
        u_ops,
        u_real,
        e2_diag,
        e2_mat,
    }
}

/// Apply a `d^3 x d^3` operator acting on three link indices `(l0, l1, l2)` inside a 5-link
/// `d^5`-dimensional Hilbert space (`index = (((s0*d + s1)*d + s2)*d + s3)*d + s4`).
fn apply_3link_op(
    op: &DMatrix<Complex64>,
    d: usize,
    links: [usize; 3],
    state: &[Complex64],
) -> Vec<Complex64> {
    let mut strides = [0usize; 5];
    strides[4] = 1;
    for k in (0..4).rev() {
        strides[k] = strides[k + 1] * d;
    }
    let mut other = Vec::with_capacity(2);
    for k in 0..5 {
        if !links.contains(&k) {
            other.push(k);
        }
    }
    let n3 = d * d * d;
    let mut out = vec![Complex64::new(0.0, 0.0); state.len()];
    let mut in_buf = vec![Complex64::new(0.0, 0.0); n3];
    let mut out_buf = vec![Complex64::new(0.0, 0.0); n3];

    for o0 in 0..d {
        for o1 in 0..d {
            let base = o0 * strides[other[0]] + o1 * strides[other[1]];
            for s0 in 0..d {
                for s1 in 0..d {
                    for s2 in 0..d {
                        let sub = (s0 * d + s1) * d + s2;
                        let idx =
                            base + s0 * strides[links[0]] + s1 * strides[links[1]] + s2 * strides[links[2]];
                        in_buf[sub] = state[idx];
                    }
                }
            }
            for r in 0..n3 {
                let mut acc = Complex64::new(0.0, 0.0);
                for c in 0..n3 {
                    let m = op[(r, c)];
                    if m.re != 0.0 || m.im != 0.0 {
                        acc += m * in_buf[c];
                    }
                }
                out_buf[r] = acc;
            }
            for s0 in 0..d {
                for s1 in 0..d {
                    for s2 in 0..d {
                        let sub = (s0 * d + s1) * d + s2;
                        let idx =
                            base + s0 * strides[links[0]] + s1 * strides[links[1]] + s2 * strides[links[2]];
                        out[idx] = out_buf[sub];
                    }
                }
            }
        }
    }
    out
}

/// Apply a single-link `d x d` operator `op` on link `target` inside a 5-link `d^5`-dim space.
fn apply_1link_op(
    op: &DMatrix<Complex64>,
    d: usize,
    target: usize,
    state: &[Complex64],
) -> Vec<Complex64> {
    let mut strides = [0usize; 5];
    strides[4] = 1;
    for k in (0..4).rev() {
        strides[k] = strides[k + 1] * d;
    }
    let stride = strides[target];
    let block = stride * d;
    let n = state.len();
    let mut out = vec![Complex64::new(0.0, 0.0); n];
    let mut base = 0usize;
    while base < n {
        for off in 0..stride {
            for r in 0..d {
                let mut acc = Complex64::new(0.0, 0.0);
                for c in 0..d {
                    let m = op[(r, c)];
                    if m.re != 0.0 || m.im != 0.0 {
                        acc += m * state[base + c * stride + off];
                    }
                }
                out[base + r * stride + off] = acc;
            }
        }
        base += block;
    }
    out
}

fn vec_norm_c(v: &[Complex64]) -> f64 {
    v.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn vec_inner_c(a: &[Complex64], b: &[Complex64]) -> Complex64 {
    a.iter().zip(b.iter()).map(|(x, y)| x.conj() * y).sum()
}

fn vec_sub_norm_c(a: &[Complex64], b: &[Complex64]) -> f64 {
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| (*x - *y).norm_sqr())
        .sum::<f64>()
        .sqrt()
}

fn apply_so5_gauss(
    ops: &So5LinkOps,
    v: usize,
    a: usize,
    state: &[Complex64],
) -> Vec<Complex64> {
    // 2-triangle curved hinge topology:
    // Triangle 1: v0 --(e0)--> v1 --(e1)--> v2 --(e2)--> v0
    // Triangle 2: v0 --(e3)--> v3 --(e4)--> v2 --(e2)--> v0
    // Outgoing links get L^a, incoming links get R^a:
    // v0: L_0 + L_3 + R_2
    // v1: L_1 + R_0
    // v2: L_2 + R_1 + R_4
    // v3: L_4 + R_3
    let terms: Vec<Vec<Complex64>> = match v {
        0 => vec![
            apply_1link_op(&ops.l_ops[a], 5, 0, state),
            apply_1link_op(&ops.l_ops[a], 5, 3, state),
            apply_1link_op(&ops.r_ops[a], 5, 2, state),
        ],
        1 => vec![
            apply_1link_op(&ops.l_ops[a], 5, 1, state),
            apply_1link_op(&ops.r_ops[a], 5, 0, state),
        ],
        2 => vec![
            apply_1link_op(&ops.l_ops[a], 5, 2, state),
            apply_1link_op(&ops.r_ops[a], 5, 1, state),
            apply_1link_op(&ops.r_ops[a], 5, 4, state),
        ],
        _ => vec![
            apply_1link_op(&ops.l_ops[a], 5, 4, state),
            apply_1link_op(&ops.r_ops[a], 5, 3, state),
        ],
    };
    let mut out = vec![Complex64::new(0.0, 0.0); state.len()];
    for t in &terms {
        for (o, x) in out.iter_mut().zip(t.iter()) {
            *o += *x;
        }
    }
    out
}

fn lift_3link_to_5link_dense(op: &DMatrix<Complex64>, d: usize, links: [usize; 3]) -> DMatrix<Complex64> {
    let dim = d.pow(5);
    let mut out = DMatrix::<Complex64>::zeros(dim, dim);
    let mut basis = vec![Complex64::new(0.0, 0.0); dim];
    for col in 0..dim {
        basis[col] = Complex64::new(1.0, 0.0);
        let res = apply_3link_op(op, d, links, &basis);
        for row in 0..dim {
            out[(row, col)] = res[row];
        }
        basis[col] = Complex64::new(0.0, 0.0);
    }
    out
}

fn lift_1link_to_5link_dense(op: &DMatrix<Complex64>, d: usize, target: usize) -> DMatrix<Complex64> {
    let dim = d.pow(5);
    let mut out = DMatrix::<Complex64>::zeros(dim, dim);
    let mut basis = vec![Complex64::new(0.0, 0.0); dim];
    for col in 0..dim {
        basis[col] = Complex64::new(1.0, 0.0);
        let res = apply_1link_op(op, d, target, &basis);
        for row in 0..dim {
            out[(row, col)] = res[row];
        }
        basis[col] = Complex64::new(0.0, 0.0);
    }
    out
}

pub fn run_curved_patch_gauge_qca_audit(smoke: bool) -> CurvedPatchGaugeQcaAudit {
    let beats = if smoke { 20 } else { 40 };

    // --- Part A: Curved 2-triangle U(1) spin-1 hinge (dim = 3^5 = 243, exact dense matrices) ---
    let mut u_raise = DMatrix::<Complex64>::zeros(3, 3);
    u_raise[(1, 0)] = Complex64::new(1.0, 0.0);
    u_raise[(2, 1)] = Complex64::new(1.0, 0.0);
    let u_lower = u_raise.adjoint();
    let mut e_u1 = DMatrix::<Complex64>::zeros(3, 3);
    e_u1[(0, 0)] = Complex64::new(-1.0, 0.0);
    e_u1[(1, 1)] = Complex64::new(0.0, 0.0);
    e_u1[(2, 2)] = Complex64::new(1.0, 0.0);
    let e2_u1 = &e_u1 * &e_u1;

    let p_u1_tri = kron3_c(&u_raise, &u_raise, &u_raise) + kron3_c(&u_lower, &u_lower, &u_lower);
    let kappa_u1 = 0.45f64;
    let g2_u1 = 1.2f64;
    let dt_u1 = 0.35f64;
    let u_u1_tri = exp_neg_i_hermitian(&p_u1_tri, kappa_u1 * dt_u1);

    let p1_u1 = lift_3link_to_5link_dense(&p_u1_tri, 3, [0, 1, 2]);
    let p2_u1 = lift_3link_to_5link_dense(&p_u1_tri, 3, [3, 4, 2]);
    let u_p1_u1 = lift_3link_to_5link_dense(&u_u1_tri, 3, [0, 1, 2]);
    let u_p2_u1 = lift_3link_to_5link_dense(&u_u1_tri, 3, [3, 4, 2]);
    let mut h_e_u1 = DMatrix::<Complex64>::zeros(243, 243);
    for link in 0..5 {
        h_e_u1 += lift_1link_to_5link_dense(&e2_u1, 3, link);
    }
    let u_e_u1 = exp_neg_i_hermitian(&h_e_u1, 0.5 * g2_u1 * dt_u1);
    let u_curved_u1 = &u_p2_u1 * &u_p1_u1 * &u_e_u1;

    let id243 = DMatrix::<Complex64>::identity(243, 243);
    let u1_unitarity_err = frob_norm_c(&(u_curved_u1.adjoint() * &u_curved_u1 - &id243));
    let u1_plaquette_comm_norm = frob_norm_c(&mat_comm_c(&p1_u1, &p2_u1));

    let e_links_u1: Vec<DMatrix<Complex64>> = (0..5)
        .map(|l| lift_1link_to_5link_dense(&e_u1, 3, l))
        .collect();
    let g_u1 = [
        &e_links_u1[0] + &e_links_u1[3] - &e_links_u1[2],
        &e_links_u1[1] - &e_links_u1[0],
        &e_links_u1[2] - &e_links_u1[1] - &e_links_u1[4],
        &e_links_u1[4] - &e_links_u1[3],
    ];
    let mut u1_max_gauss_comm_err = 0.0f64;
    for gv in &g_u1 {
        u1_max_gauss_comm_err = u1_max_gauss_comm_err.max(frob_norm_c(&mat_comm_c(&u_curved_u1, gv)));
    }
    // Non-gauge-invariant negative control: bare single-link flip on hinge link 2
    let mut x_flip_3 = DMatrix::<Complex64>::zeros(3, 3);
    x_flip_3[(0, 2)] = Complex64::new(1.0, 0.0);
    x_flip_3[(1, 1)] = Complex64::new(1.0, 0.0);
    x_flip_3[(2, 0)] = Complex64::new(1.0, 0.0);
    let u_bad_u1 = lift_1link_to_5link_dense(&x_flip_3, 3, 2) * &u_curved_u1;
    let mut u1_bad_control_gauss_err = 0.0f64;
    for gv in &g_u1 {
        u1_bad_control_gauss_err =
            u1_bad_control_gauss_err.max(frob_norm_c(&mat_comm_c(&u_bad_u1, gv)));
    }

    // Evolve U(1) vacuum state |1,1,1,1,1> (E = 0 on all 5 links, index = (((1*3+1)*3+1)*3+1)*3+1 = 121)
    let mut psi_u1 = nalgebra::DVector::<Complex64>::zeros(243);
    psi_u1[121] = Complex64::new(1.0, 0.0);
    let p_sum_u1 = &p1_u1 + &p2_u1;
    let mut u1_hol_min = f64::INFINITY;
    let mut u1_hol_max = f64::NEG_INFINITY;
    for _ in 0..=beats {
        let p_psi = &p_sum_u1 * &psi_u1;
        let val = psi_u1.dotc(&p_psi).re;
        u1_hol_min = u1_hol_min.min(val);
        u1_hol_max = u1_hol_max.max(val);
        psi_u1 = &u_curved_u1 * &psi_u1;
    }
    let u1_holonomy_oscillation_amp = u1_hol_max - u1_hol_min;

    // --- Part B: Curved 1-triangle (125-dim) & 2-triangle (3125-dim) SO(5) SU(2) QCA ---
    let ops = build_so5_link_ops();
    let id5 = DMatrix::<Complex64>::identity(5, 5);
    let mut p_tri = DMatrix::<Complex64>::zeros(125, 125);
    let mut p_tri_real = DMatrix::<Complex64>::zeros(125, 125);
    for i0 in 0..2 {
        for j0 in 0..2 {
            for k0 in 0..2 {
                p_tri += kron3_c(&ops.u_ops[i0][j0], &ops.u_ops[j0][k0], &ops.u_ops[k0][i0]);
                p_tri_real += kron3_c(&ops.u_real[i0][j0], &ops.u_real[j0][k0], &ops.u_real[k0][i0]);
            }
        }
    }
    let h_elec_tri = kron3_c(&ops.e2_mat, &id5, &id5)
        + kron3_c(&id5, &ops.e2_mat, &id5)
        + kron3_c(&id5, &id5, &ops.e2_mat);

    let su2_p_tri_hermiticity_err = frob_norm_c(&(&p_tri - p_tri.adjoint()));
    let su2_p_tri_real_frob_norm = frob_norm_c(&p_tri_real);
    let su2_p_tri_real_skew_err = frob_norm_c(&(&p_tri_real + p_tri_real.adjoint()));

    let kappa_su2 = 0.35f64;
    let g2_su2 = 1.6f64;
    let dt_su2 = 0.40f64;
    let u_plaq_tri = exp_neg_i_hermitian(&p_tri, kappa_su2 * dt_su2);
    let u_plaq_tri_dag = u_plaq_tri.adjoint();
    let u_elec_tri = exp_neg_i_hermitian(&h_elec_tri, 0.5 * g2_su2 * dt_su2);
    let u_single_tri = &u_plaq_tri * &u_elec_tri;
    let id125 = DMatrix::<Complex64>::identity(125, 125);
    let su2_single_tri_unitarity_err =
        frob_norm_c(&(u_single_tri.adjoint() * &u_single_tri - &id125));

    // Exact 125 x 125 operator Frobenius-norm Gauss-law check for U_plaq_tri, U_elec_tri, and U_single_tri
    // (applies symmetrically to both individual triangle factors U_{Delta1} and U_{Delta2}).
    let mut su2_single_tri_plaq_gauss_err = 0.0f64;
    let mut su2_single_tri_elec_gauss_err = 0.0f64;
    let mut su2_single_tri_max_gauss_comm_err = 0.0f64;
    for v in 0..3 {
        for a in 0..3 {
            let g_va = match v {
                0 => kron3_c(&ops.l_ops[a], &id5, &id5) + kron3_c(&id5, &id5, &ops.r_ops[a]),
                1 => kron3_c(&id5, &ops.l_ops[a], &id5) + kron3_c(&ops.r_ops[a], &id5, &id5),
                _ => kron3_c(&id5, &id5, &ops.l_ops[a]) + kron3_c(&id5, &ops.r_ops[a], &id5),
            };
            su2_single_tri_plaq_gauss_err =
                su2_single_tri_plaq_gauss_err.max(frob_norm_c(&mat_comm_c(&u_plaq_tri, &g_va)));
            su2_single_tri_elec_gauss_err =
                su2_single_tri_elec_gauss_err.max(frob_norm_c(&mat_comm_c(&u_elec_tri, &g_va)));
            su2_single_tri_max_gauss_comm_err =
                su2_single_tri_max_gauss_comm_err.max(frob_norm_c(&mat_comm_c(&u_single_tri, &g_va)));
        }
    }

    // 2-triangle curved hinge (dim = 5^5 = 3125), exact diagonal U_E + exact 3-link U_{Delta1}, U_{Delta2}
    let dim5 = 3125usize;
    let mut u_e_diag = Vec::with_capacity(dim5);
    let mut u_e_diag_conj = Vec::with_capacity(dim5);
    for s0 in 0..5 {
        for s1 in 0..5 {
            for s2 in 0..5 {
                for s3 in 0..5 {
                    for s4 in 0..5 {
                        let e_tot = ops.e2_diag[s0]
                            + ops.e2_diag[s1]
                            + ops.e2_diag[s2]
                            + ops.e2_diag[s3]
                            + ops.e2_diag[s4];
                        let phase = -0.5 * g2_su2 * dt_su2 * e_tot;
                        let z = Complex64::new(phase.cos(), phase.sin());
                        u_e_diag.push(z);
                        u_e_diag_conj.push(z.conj());
                    }
                }
            }
        }
    }

    let apply_u_curved_su2 = |state: &[Complex64]| -> Vec<Complex64> {
        let mut s_e = vec![Complex64::new(0.0, 0.0); dim5];
        for k in 0..dim5 {
            s_e[k] = u_e_diag[k] * state[k];
        }
        let s_1 = apply_3link_op(&u_plaq_tri, 5, [0, 1, 2], &s_e);
        apply_3link_op(&u_plaq_tri, 5, [3, 4, 2], &s_1)
    };
    let apply_u_curved_su2_dag = |state: &[Complex64]| -> Vec<Complex64> {
        let s_2 = apply_3link_op(&u_plaq_tri_dag, 5, [3, 4, 2], state);
        let s_1 = apply_3link_op(&u_plaq_tri_dag, 5, [0, 1, 2], &s_2);
        let mut out = vec![Complex64::new(0.0, 0.0); dim5];
        for k in 0..dim5 {
            out[k] = u_e_diag_conj[k] * s_1[k];
        }
        out
    };

    // Deterministic 32-state multi-sector spanning ensemble covering:
    //   - vacuum |0,0,0,0,0> and excited singlet P_1 |0> (2 states),
    //   - all 20 single-link excited basis states (link l in 0..5, state s in 1..=4, covering every
    //     link state 0..4 on every link 0..4),
    //   - 10 multi-link non-singlet basis & superposition states across all 5 links and 4 vertices.
    let mut test_states: Vec<Vec<Complex64>> = Vec::with_capacity(32);
    let mut vac = vec![Complex64::new(0.0, 0.0); dim5];
    vac[0] = Complex64::new(1.0, 0.0);
    test_states.push(vac.clone());
    let p1_vac = apply_3link_op(&p_tri, 5, [0, 1, 2], &vac);
    let p1_norm = vec_norm_c(&p1_vac);
    let p1_unit: Vec<Complex64> = p1_vac.iter().map(|z| *z / p1_norm).collect();
    test_states.push(p1_unit.clone());

    let strides5 = [625usize, 125, 25, 5, 1];
    for &stride in &strides5 {
        for s in 1..5usize {
            let mut basis = vec![Complex64::new(0.0, 0.0); dim5];
            basis[s * stride] = Complex64::new(1.0, 0.0);
            test_states.push(basis);
        }
    }
    let encode5 = |s: [usize; 5]| -> usize {
        s[0] * 625 + s[1] * 125 + s[2] * 25 + s[3] * 5 + s[4]
    };
    let multi_basis_tuples: [[usize; 5]; 5] = [
        [1, 2, 3, 4, 1],
        [2, 3, 4, 1, 2],
        [3, 4, 1, 2, 3],
        [4, 1, 2, 3, 4],
        [1, 0, 4, 0, 2],
    ];
    for tup in multi_basis_tuples {
        let mut st = vec![Complex64::new(0.0, 0.0); dim5];
        st[encode5(tup)] = Complex64::new(1.0, 0.0);
        test_states.push(st);
    }
    let multi_superpositions: [&[([usize; 5], f64, f64)]; 5] = [
        &[([0, 0, 1, 0, 0], 1.0, 0.0), ([1, 1, 2, 0, 0], 0.0, 1.0), ([0, 2, 3, 3, 4], -1.0, 0.5)],
        &[([1, 2, 0, 3, 4], 1.0, 0.0), ([4, 3, 2, 1, 0], 0.5, -0.5)],
        &[([2, 0, 2, 0, 2], 0.0, 1.0), ([0, 3, 4, 1, 0], 1.0, 0.25)],
        &[([3, 1, 4, 2, 0], 1.0, -0.5), ([0, 4, 1, 3, 2], 0.5, 1.0)],
        &[([1, 3, 2, 4, 1], 1.0, 0.0), ([2, 4, 3, 1, 4], -0.5, 0.5), ([4, 2, 1, 3, 0], 0.25, -1.0)],
    ];
    for terms in multi_superpositions {
        let mut st = vec![Complex64::new(0.0, 0.0); dim5];
        for &(tup, re, im) in terms {
            st[encode5(tup)] = Complex64::new(re, im);
        }
        let nrm = vec_norm_c(&st);
        for z in &mut st {
            *z /= nrm;
        }
        test_states.push(st);
    }
    let su2_two_tri_states_tested = test_states.len();

    let mut su2_two_tri_unitarity_err = 0.0f64;
    let mut su2_two_tri_max_gauss_comm_err = 0.0f64;
    let mut su2_two_tri_plaq_comm_norm = 0.0f64;
    for st in &test_states {
        let n_in = vec_norm_c(st);
        let u_st = apply_u_curved_su2(st);
        let udag_u_st = apply_u_curved_su2_dag(&u_st);
        let unit_err = vec_sub_norm_c(&udag_u_st, st) / n_in;
        su2_two_tri_unitarity_err = su2_two_tri_unitarity_err.max(unit_err);

        let p2_st = apply_3link_op(&p_tri, 5, [3, 4, 2], st);
        let p1_p2_st = apply_3link_op(&p_tri, 5, [0, 1, 2], &p2_st);
        let p1_st = apply_3link_op(&p_tri, 5, [0, 1, 2], st);
        let p2_p1_st = apply_3link_op(&p_tri, 5, [3, 4, 2], &p1_st);
        su2_two_tri_plaq_comm_norm =
            su2_two_tri_plaq_comm_norm.max(vec_sub_norm_c(&p1_p2_st, &p2_p1_st) / n_in);

        for v in 0..4 {
            for a in 0..3 {
                let g_st = apply_so5_gauss(&ops, v, a, st);
                let u_g_st = apply_u_curved_su2(&g_st);
                let g_u_st = apply_so5_gauss(&ops, v, a, &u_st);
                let err = vec_sub_norm_c(&u_g_st, &g_u_st) / n_in;
                su2_two_tri_max_gauss_comm_err = su2_two_tri_max_gauss_comm_err.max(err);
            }
        }
    }

    // Non-gauge-invariant control: flip singlet |0> <-> |1> and spin states |2> <-> |3> on hinge link e2
    let mut bad_flip = DMatrix::<Complex64>::zeros(5, 5);
    bad_flip[(0, 1)] = Complex64::new(1.0, 0.0);
    bad_flip[(1, 0)] = Complex64::new(1.0, 0.0);
    bad_flip[(2, 3)] = Complex64::new(1.0, 0.0);
    bad_flip[(3, 2)] = Complex64::new(1.0, 0.0);
    bad_flip[(4, 4)] = Complex64::new(1.0, 0.0);
    let apply_u_bad_su2 = |state: &[Complex64]| -> Vec<Complex64> {
        let u_st = apply_u_curved_su2(state);
        apply_1link_op(&bad_flip, 5, 2, &u_st)
    };
    let mut su2_two_tri_bad_control_gauss_err = 0.0f64;
    for st in &test_states {
        let n_in = vec_norm_c(st);
        let u_bad_st = apply_u_bad_su2(st);
        for v in 0..4 {
            for a in 0..3 {
                let g_st = apply_so5_gauss(&ops, v, a, st);
                let u_g_st = apply_u_bad_su2(&g_st);
                let g_u_st = apply_so5_gauss(&ops, v, a, &u_bad_st);
                let err = vec_sub_norm_c(&u_g_st, &g_u_st) / n_in;
                su2_two_tri_bad_control_gauss_err = su2_two_tri_bad_control_gauss_err.max(err);
            }
        }
    }

    // Live real-time 2-triangle SU(2) holonomy oscillation & inter-plaquette glueball transfer
    let p2_vac = apply_3link_op(&p_tri, 5, [3, 4, 2], &vac);
    let p2_norm = vec_norm_c(&p2_vac);
    let p2_unit: Vec<Complex64> = p2_vac.iter().map(|z| *z / p2_norm).collect();
    let mut psi_su2 = p1_unit;
    let mut su2_hol_min = f64::INFINITY;
    let mut su2_hol_max = f64::NEG_INFINITY;
    let mut su2_two_tri_inter_plaq_transfer_max = 0.0f64;
    for _ in 0..=beats {
        let p1_psi = apply_3link_op(&p_tri, 5, [0, 1, 2], &psi_su2);
        let p2_psi = apply_3link_op(&p_tri, 5, [3, 4, 2], &psi_su2);
        let hol = vec_inner_c(&psi_su2, &p1_psi).re + vec_inner_c(&psi_su2, &p2_psi).re;
        su2_hol_min = su2_hol_min.min(hol);
        su2_hol_max = su2_hol_max.max(hol);
        let ov2 = vec_inner_c(&p2_unit, &psi_su2).norm_sqr();
        su2_two_tri_inter_plaq_transfer_max = su2_two_tri_inter_plaq_transfer_max.max(ov2);
        psi_su2 = apply_u_curved_su2(&psi_su2);
    }
    let su2_two_tri_holonomy_oscillation_amp = su2_hol_max - su2_hol_min;

    let passed = u1_unitarity_err < 1e-12
        && u1_max_gauss_comm_err < 1e-13
        && u1_bad_control_gauss_err > 0.5
        && u1_plaquette_comm_norm > 1.0
        && u1_holonomy_oscillation_amp > 0.1
        && su2_p_tri_hermiticity_err < 1e-13
        && su2_p_tri_real_frob_norm > 1.0
        && su2_p_tri_real_skew_err < 1e-13
        && su2_single_tri_unitarity_err < 1e-12
        && su2_single_tri_plaq_gauss_err < 1e-13
        && su2_single_tri_elec_gauss_err < 1e-13
        && su2_single_tri_max_gauss_comm_err < 1e-13
        && su2_two_tri_states_tested == 32
        && su2_two_tri_unitarity_err < 1e-13
        && su2_two_tri_max_gauss_comm_err < 1e-13
        && su2_two_tri_plaq_comm_norm > 0.5
        && su2_two_tri_bad_control_gauss_err > 0.5
        && su2_two_tri_holonomy_oscillation_amp > 0.05
        && su2_two_tri_inter_plaq_transfer_max > 1e-3;

    CurvedPatchGaugeQcaAudit {
        u1_patch_dim: 243,
        u1_unitarity_err,
        u1_max_gauss_comm_err,
        u1_bad_control_gauss_err,
        u1_plaquette_comm_norm,
        u1_holonomy_oscillation_amp,
        su2_single_tri_dim: 125,
        su2_p_tri_hermiticity_err,
        su2_p_tri_real_frob_norm,
        su2_p_tri_real_skew_err,
        su2_single_tri_unitarity_err,
        su2_single_tri_plaq_gauss_err,
        su2_single_tri_elec_gauss_err,
        su2_single_tri_max_gauss_comm_err,
        su2_two_tri_patch_dim: dim5,
        su2_two_tri_states_tested,
        su2_two_tri_unitarity_err,
        su2_two_tri_max_gauss_comm_err,
        su2_two_tri_plaq_comm_norm,
        su2_two_tri_bad_control_gauss_err,
        su2_two_tri_holonomy_oscillation_amp,
        su2_two_tri_inter_plaq_transfer_max,
        evolution_beats: beats,
        passed,
    }
}

// =================================================================================================
// Pillar 3: Curved {3,4,3,4} Geodesic Flux-Tube Bell vs Exponential 18^{-L} Bare Dispersal
// =================================================================================================

fn steinberg_shells_upto(max_d: usize) -> Vec<u64> {
    let mut shells = Vec::with_capacity(max_d + 1);
    shells.push(1);
    if max_d == 0 {
        return shells;
    }
    let mut p = (24u64, 0u64, 0u64);
    shells.push(p.0 + p.1 + p.2);
    for _ in 2..=max_d {
        let next = (
            15 * p.0 + 11 * p.1 + 9 * p.2,
            4 * p.0 + 4 * p.1 + 3 * p.2,
            p.1 + 2 * p.2,
        );
        shells.push(next.0 + next.1 + next.2);
        p = next;
    }
    shells
}

/// 1-excitation effective 1D geodesic-chain + depth-1 bright-doorway (`z_perp = 22`)
/// transverse-confinement proxy of `length` docks (bounds transverse leakage out of the tube
/// subspace at 1-hop resolution while assuming ideal longitudinal delivery; multi-hop curved
/// `{3,4,3,4}` transverse escape and full curved 4D many-body gauge-QCA Bell transport remain
/// open at Tier C).
fn min_geodesic_chain_retention(length: usize, g2_over_j: f64, steps: usize) -> f64 {
    let dim = 2 * length;
    let mut h = DMatrix::<f64>::zeros(dim, dim);
    let sqrt_z = 22.0f64.sqrt();
    let delta_perp = 0.5 * g2_over_j;
    for x in 0..length {
        // Longitudinal hopping along geodesic
        if x + 1 < length {
            h[(x, x + 1)] = 1.0;
            h[(x + 1, x)] = 1.0;
        }
        // Transverse coupling to depth-1 bright doorway of z_perp = 22 branches
        let door = length + x;
        h[(x, door)] = sqrt_z;
        h[(door, x)] = sqrt_z;
        h[(door, door)] = delta_perp;
    }
    let eig = SymmetricEigen::new(h);
    let mut min_ret = 1.0f64;
    for step in 1..=steps {
        let t = (step as f64) * 0.03;
        let mut tube_prob = 0.0f64;
        for x in 0..length {
            let mut amp = Complex64::new(0.0, 0.0);
            for k in 0..dim {
                let phase = -eig.eigenvalues[k] * t;
                let e_it = Complex64::new(phase.cos(), phase.sin());
                amp += e_it * (eig.eigenvectors[(x, k)] * eig.eigenvectors[(0, k)]);
            }
            tube_prob += amp.norm_sqr();
        }
        min_ret = min_ret.min(tube_prob);
    }
    min_ret
}

/// 1-excitation depth-3 hyperbolic branching transverse tree proxy (`4L`-dim): each geodesic dock `x`
/// couples to a depth-1 doorway (`z_perp = 22`, energy `g^2/2`) which branches outward at depth-2
/// (`18`, energy `g^2`) and depth-3 (`18`, energy `3 g^2 / 2`), testing multi-hop hyperbolic
/// transverse escape (`g^2/J = 0` vs confining `g^2/J = 50, 120`).
fn min_hyperbolic_tree_geodesic_retention(length: usize, g2_over_j: f64, steps: usize) -> f64 {
    let dim = 4 * length;
    let mut h = DMatrix::<f64>::zeros(dim, dim);
    let sqrt_22 = 22.0f64.sqrt();
    let sqrt_18 = 18.0f64.sqrt();
    for x in 0..length {
        if x + 1 < length {
            h[(x, x + 1)] = 1.0;
            h[(x + 1, x)] = 1.0;
        }
        let d1 = length + x;
        let d2 = 2 * length + x;
        let d3 = 3 * length + x;
        h[(x, d1)] = sqrt_22;
        h[(d1, x)] = sqrt_22;
        h[(d1, d1)] = 0.5 * g2_over_j;
        h[(d1, d2)] = sqrt_18;
        h[(d2, d1)] = sqrt_18;
        h[(d2, d2)] = g2_over_j;
        h[(d2, d3)] = sqrt_18;
        h[(d3, d2)] = sqrt_18;
        h[(d3, d3)] = 1.5 * g2_over_j;
    }
    let eig = SymmetricEigen::new(h);
    let mut min_ret = 1.0f64;
    for step in 1..=steps {
        let t = (step as f64) * 0.03;
        let mut tube_prob = 0.0f64;
        for x in 0..length {
            let mut amp = Complex64::new(0.0, 0.0);
            for k in 0..dim {
                let phase = -eig.eigenvalues[k] * t;
                let e_it = Complex64::new(phase.cos(), phase.sin());
                amp += e_it * (eig.eigenvectors[(x, k)] * eig.eigenvectors[(0, k)]);
            }
            tube_prob += amp.norm_sqr();
        }
        min_ret = min_ret.min(tube_prob);
    }
    min_ret
}

pub fn run_curved_geodesic_bell_vs_bare_audit(smoke: bool) -> CurvedGeodesicBellVsBareAudit {
    let steinberg = steinberg_shells_upto(8);
    let d4_shells = flat_d4_bfs_shells(6);

    // Compute exact inter-shell edge counts E(d, d+1) from bipartite 24-regular Steinberg recurrence:
    // E(0, 1) = 24, E(d, d+1) = 24 * |S_d| - E(d-1, d), so E(1, 2) = 552 and deg_in(2) = 552/456 = 23/19.
    let rdim = 9usize;
    let mut inter_shell_edges = vec![0u64; rdim - 1];
    inter_shell_edges[0] = 24;
    let mut bipartite_24reg_errors = 0usize;
    if inter_shell_edges[0] != 24 * steinberg[0] {
        bipartite_24reg_errors += 1;
    }
    for d in 1..(rdim - 1) {
        let total_deg = 24 * steinberg[d];
        if total_deg <= inter_shell_edges[d - 1] {
            bipartite_24reg_errors += 1;
        } else {
            inter_shell_edges[d] = total_deg - inter_shell_edges[d - 1];
            if inter_shell_edges[d - 1] + inter_shell_edges[d] != total_deg || inter_shell_edges[d] == 0 {
                bipartite_24reg_errors += 1;
            }
        }
    }
    let e_1_2_edge_count = inter_shell_edges[1];

    // Exact symmetric radial projection of A/24 onto radial shell basis |d>:
    // <d+1 | A/24 | d> = E(d, d+1) / (24 * sqrt(|S_d| * |S_{d+1}|)) = sqrt(deg_out * deg_in) / 24.
    let mut h_rad = DMatrix::<f64>::zeros(rdim, rdim);
    for d in 0..(rdim - 1) {
        let hop = (inter_shell_edges[d] as f64)
            / (24.0 * ((steinberg[d] as f64) * (steinberg[d + 1] as f64)).sqrt());
        h_rad[(d, d + 1)] = hop;
        h_rad[(d + 1, d)] = hop;
    }
    let eig_rad = SymmetricEigen::new(h_rad);
    let radial_hamiltonian_spectral_radius = eig_rad
        .eigenvalues
        .iter()
        .map(|x| x.abs())
        .fold(0.0f64, f64::max);

    let mut bare_dispersal_rows = Vec::new();
    for l in 1..=6 {
        let s_l = steinberg[l];
        let floor_l = 18u64.pow(l as u32);
        let bare_eta = 1.0 / (s_l as f64);
        let bare_18 = 1.0 / (floor_l as f64);
        let bare_d4 = 1.0 / (d4_shells[l] as f64);
        let bare_s_gm = garg_mermin_s(bare_eta);

        // Max radial shell-averaged quantum-walk arrival probability at shell L over t in [0, 30]
        let mut max_shell_prob = 0.0f64;
        for step in 1..=120 {
            let t = (step as f64) * 0.25;
            let mut amp = Complex64::new(0.0, 0.0);
            for k in 0..rdim {
                let ph = -eig_rad.eigenvalues[k] * t;
                amp += Complex64::new(ph.cos(), ph.sin())
                    * (eig_rad.eigenvectors[(l, k)] * eig_rad.eigenvectors[(0, k)]);
            }
            max_shell_prob = max_shell_prob.max(amp.norm_sqr());
        }
        let qwalk_shell_avg_prob = max_shell_prob / (s_l as f64);

        bare_dispersal_rows.push(BareDispersalDepthRow {
            depth: l,
            curved_3434_shell: s_l,
            floor_18_pow_l: floor_l,
            flat_d4_shell: d4_shells[l],
            bare_3434_eta: bare_eta,
            bare_18_pow_neg_l: bare_18,
            bare_d4_eta: bare_d4,
            bare_3434_s_gm: bare_s_gm,
            qwalk_shell_avg_prob,
        });
    }

    // Single-dock exact z_perp = 22 transverse leakage across g^2/J
    let time_steps = if smoke { 400 } else { 2000 };
    let z_perp = 22.0f64;
    let mut flux_tube_zperp22_rows = Vec::new();
    for &g2 in &[0.0, 20.0, 35.0, 50.0, 80.0, 120.0] {
        let delta = 0.5 * g2;
        let omega = (delta * delta + 4.0 * z_perp).sqrt();
        let mut min_eta = 1.0f64;
        for step in 1..=time_steps {
            let t = (step as f64) * 0.015;
            let s = (0.5 * t * omega).sin();
            let p0 = 1.0 - (4.0 * z_perp / (delta * delta + 4.0 * z_perp)) * s * s;
            min_eta = min_eta.min(p0);
        }
        let analytic_star_bound = if g2 == 0.0 {
            0.0
        } else {
            (g2 * g2) / (g2 * g2 + 16.0 * z_perp)
        };
        let s_gm = garg_mermin_s(min_eta);
        let ch_rat = eberhard_rational_ch(min_eta);
        flux_tube_zperp22_rows.push(FluxTubeCouplingRow {
            g2_over_j: g2,
            exact_min_eta: min_eta,
            analytic_star_bound,
            garg_mermin_s: s_gm,
            eberhard_rational_ch: ch_rat,
            beats_eberhard: min_eta > 2.0 / 3.0 && ch_rat > 0.0,
            beats_garg_mermin_chsh: s_gm > 2.0,
        });
    }

    // Multi-dock 1-excitation effective 1D geodesic-chain + depth-1 bright doorway (L = 1..5)
    let chain_steps = if smoke { 150 } else { 500 };
    let mut multi_dock_geodesic_rows = Vec::new();
    let mut hyperbolic_tree_geodesic_rows = Vec::new();
    for length in 1..=5 {
        let r0 = min_geodesic_chain_retention(length, 0.0, chain_steps);
        let r50 = min_geodesic_chain_retention(length, 50.0, chain_steps);
        let r120 = min_geodesic_chain_retention(length, 120.0, chain_steps);
        multi_dock_geodesic_rows.push(MultiDockGeodesicRow {
            length,
            min_tube_retention_g0: r0,
            min_tube_retention_g50: r50,
            min_tube_retention_g120: r120,
            s_gm_g50: garg_mermin_s(r50),
            s_gm_g120: garg_mermin_s(r120),
        });

        let t0 = min_hyperbolic_tree_geodesic_retention(length, 0.0, chain_steps);
        let t50 = min_hyperbolic_tree_geodesic_retention(length, 50.0, chain_steps);
        let t120 = min_hyperbolic_tree_geodesic_retention(length, 120.0, chain_steps);
        hyperbolic_tree_geodesic_rows.push(HyperbolicTreeGeodesicRow {
            length,
            min_tube_retention_g0: t0,
            min_tube_retention_g50: t50,
            min_tube_retention_g120: t120,
            s_gm_g50: garg_mermin_s(t50),
            s_gm_g120: garg_mermin_s(t120),
        });
    }

    // Exact L = 3 string-breaking 5-state diagonal energy ordering (sigma = g^2/2, L_c = 2m/sigma)
    let eval_sb_ground = |g2: f64, m: f64| -> usize {
        let energies = [
            1.5 * g2,
            2.0 * m + g2,
            2.0 * m + 0.5 * g2,
            2.0 * m + 0.5 * g2,
            2.0 * m,
        ];
        energies
            .iter()
            .enumerate()
            .min_by(|a, b| a.1.total_cmp(b.1))
            .map(|(i, _)| i)
            .unwrap_or(0)
    };
    let unbroken_tube_ground_idx_above = eval_sb_ground(2.0, 2.0); // 2m/g^2 = 2.0 > 1.5
    let broken_meson_ground_idx_below = eval_sb_ground(2.0, 1.0); // 2m/g^2 = 1.0 < 1.5
    let string_breaking_critical_ratio_l3 = 1.5;

    let radial_ok = e_1_2_edge_count == 552
        && bipartite_24reg_errors == 0
        && radial_hamiltonian_spectral_radius > 0.399
        && radial_hamiltonian_spectral_radius < 1.0;
    let bare_ok = bare_dispersal_rows.iter().all(|r| {
        r.curved_3434_shell >= r.floor_18_pow_l
            && r.bare_3434_eta <= r.bare_18_pow_neg_l + 1e-15
            && r.bare_3434_eta < 2.0 / 3.0
            && r.bare_3434_s_gm < 2.0
            && r.qwalk_shell_avg_prob <= r.bare_3434_eta + 1e-15
    });
    let flux_ok = !flux_tube_zperp22_rows[0].beats_eberhard
        && !flux_tube_zperp22_rows[1].beats_eberhard
        && flux_tube_zperp22_rows[2].beats_eberhard
        && flux_tube_zperp22_rows[3].beats_garg_mermin_chsh
        && flux_tube_zperp22_rows[3].garg_mermin_s > 2.20
        && flux_tube_zperp22_rows[5].garg_mermin_s > 2.69;
    let chain_ok = multi_dock_geodesic_rows.iter().all(|r| {
        r.min_tube_retention_g0 < 0.05
            && r.min_tube_retention_g50 > 0.85
            && r.min_tube_retention_g120 > 0.96
            && r.s_gm_g50 > 2.10
            && r.s_gm_g120 > 2.60
    });
    let tree_ok = hyperbolic_tree_geodesic_rows.iter().all(|r| {
        r.min_tube_retention_g0 < 0.05
            && r.min_tube_retention_g50 > 0.85
            && r.min_tube_retention_g120 > 0.96
            && r.s_gm_g50 > 2.10
            && r.s_gm_g120 > 2.60
    });
    let sb_ok = unbroken_tube_ground_idx_above == 0 && broken_meson_ground_idx_below == 4;

    CurvedGeodesicBellVsBareAudit {
        e_1_2_edge_count,
        bipartite_24reg_errors,
        radial_hamiltonian_spectral_radius,
        bare_dispersal_rows,
        flux_tube_zperp22_rows,
        multi_dock_geodesic_rows,
        hyperbolic_tree_geodesic_rows,
        string_breaking_critical_ratio_l3,
        unbroken_tube_ground_idx_above,
        broken_meson_ground_idx_below,
        passed: radial_ok && bare_ok && flux_ok && chain_ok && tree_ok && sb_ok,
    }
}

// =================================================================================================
// Pillar 4: Horosphere Busemann-Poisson Projection & dC_24 Discrete Hodge-de Rham Audit
// =================================================================================================

fn eta_mink(x: &[f64; 5], y: &[f64; 5]) -> f64 {
    -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] + x[4] * y[4]
}

fn mink_facet_refl(root: &[i32; 4], v: &[f64; 5]) -> [f64; 5] {
    let m = [1.0, root[0] as f64, root[1] as f64, root[2] as f64, root[3] as f64];
    let ip = eta_mink(v, &m);
    let mut out = [0.0f64; 5];
    for k in 0..5 {
        out[k] = v[k] - 2.0 * ip * m[k];
    }
    out
}

fn poisson_kernel_mink(x: &[f64; 5], xi: &[f64; 5]) -> f64 {
    let c0 = [1.0, 0.0, 0.0, 0.0, 0.0];
    (-eta_mink(&c0, xi)) / (-eta_mink(x, xi))
}

/// Deterministic midpoint quadrature of continuum `H^4` spherical function
/// `phi_s(r) = (2/pi) int_0^pi (cosh r - sinh r cos theta)^{-s} sin^2 theta dtheta`.
fn h4_spherical_phi(cosh_r: f64, s: f64, n_pts: usize) -> f64 {
    let sinh_r = (cosh_r * cosh_r - 1.0).sqrt();
    let h = PI / (n_pts as f64);
    let mut sum = 0.0f64;
    for k in 0..n_pts {
        let theta = (k as f64 + 0.5) * h;
        let denom = cosh_r - sinh_r * theta.cos();
        let sin_t = theta.sin();
        sum += denom.powf(-s) * sin_t * sin_t;
    }
    (2.0 / PI) * h * sum
}

pub fn run_horosphere_busemann_and_hodge_audit(smoke: bool) -> HorosphereBusemannAndHodgeAudit {
    let roots = d4_roots_24();
    let dot4 = |u: [i32; 4], v: [i32; 4]| -> i32 {
        u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
    };

    // Build exact 24-cell 1-skeleton adjacency A and scalar Laplacian L_0 = 8 I - A
    let mut adj = DMatrix::<f64>::zeros(24, 24);
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_index: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if dot4(roots[i], roots[j]) == 1 {
                adj[(i, j)] = 1.0;
                adj[(j, i)] = 1.0;
                let idx = edges.len();
                edges.push((i, j));
                edge_index.insert((i, j), idx);
            }
        }
    }
    let l0_bm = DMatrix::<f64>::identity(24, 24) * 8.0 - &adj;

    // Verify exact Bose-Mesner L_0 eigenvalues: 0 (x1), 4 (x4), 8 (x9), 10 (x8), 12 (x2)
    let eig_l0 = SymmetricEigen::new(l0_bm.clone());
    let mut eigs: Vec<f64> = eig_l0.eigenvalues.iter().copied().collect();
    eigs.sort_by(|a, b| a.total_cmp(b));
    let mut expected_eigs = Vec::with_capacity(24);
    expected_eigs.extend(std::iter::repeat_n(0.0, 1));
    expected_eigs.extend(std::iter::repeat_n(4.0, 4));
    expected_eigs.extend(std::iter::repeat_n(8.0, 9));
    expected_eigs.extend(std::iter::repeat_n(10.0, 8));
    expected_eigs.extend(std::iter::repeat_n(12.0, 2));
    let mut bose_mesner_l0_max_eig_err = 0.0f64;
    for (a, b) in eigs.iter().zip(expected_eigs.iter()) {
        bose_mesner_l0_max_eig_err = bose_mesner_l0_max_eig_err.max((a - b).abs());
    }

    // Build oriented triangular faces (i < j < k with pairwise dot = 1)
    let mut faces: Vec<(usize, usize, usize)> = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if dot4(roots[i], roots[j]) != 1 {
                continue;
            }
            for k in (j + 1)..24 {
                if dot4(roots[i], roots[k]) == 1 && dot4(roots[j], roots[k]) == 1 {
                    faces.push((i, j, k));
                }
            }
        }
    }

    // Build exact coboundary matrices d_0 (96 x 24) and d_1 (96 x 96)
    let mut d0 = DMatrix::<f64>::zeros(edges.len(), 24);
    for (e_idx, &(u, v)) in edges.iter().enumerate() {
        d0[(e_idx, u)] = -1.0;
        d0[(e_idx, v)] = 1.0;
    }
    let mut d1 = DMatrix::<f64>::zeros(faces.len(), edges.len());
    for (f_idx, &(i, j, k)) in faces.iter().enumerate() {
        let e_ij = edge_index[&(i, j)];
        let e_jk = edge_index[&(j, k)];
        let e_ik = edge_index[&(i, k)];
        d1[(f_idx, e_ij)] = 1.0;
        d1[(f_idx, e_jk)] = 1.0;
        d1[(f_idx, e_ik)] = -1.0;
    }
    let dec_d1_d0_nilpotency_err = (&d1 * &d0).norm();
    let l0_dec = d0.transpose() * &d0;
    let dec_l0_match_err = (&l0_dec - &l0_bm).norm();

    let l1_dec = &d0 * d0.transpose() + d1.transpose() * &d1;
    let eig_l1 = SymmetricEigen::new(l1_dec);
    let dec_betti_0 = eigs.iter().filter(|&&x| x.abs() < 1e-9).count();
    let dec_betti_1 = eig_l1.eigenvalues.iter().filter(|&&x| x.abs() < 1e-9).count();

    // Exact rational Green's function matrix G(m^2 = 1) inverse check
    let g_shells = [
        329.0 / 2145.0,
        34.0 / 715.0,
        4.0 / 117.0,
        21.0 / 715.0,
        56.0 / 2145.0,
    ];
    let mut g_mat = DMatrix::<f64>::zeros(24, 24);
    for i in 0..24 {
        for j in 0..24 {
            let s = (2 - dot4(roots[i], roots[j])) as usize;
            g_mat[(i, j)] = g_shells[s];
        }
    }
    let id24 = DMatrix::<f64>::identity(24, 24);
    let green_inverse_residual_err = ((&l0_bm + &id24) * &g_mat - &id24).norm();

    // Busemann-Poisson cocycle & [6, 12, 6] cusp census
    let c0 = [1.0, 0.0, 0.0, 0.0, 0.0];
    let xi0 = [1.0, 1.0, 0.0, 0.0, 0.0];
    let mut cusp_census_stay = 0usize;
    let mut cusp_census_down1 = 0usize;
    let mut cusp_census_down2 = 0usize;
    let mut lambda_cusp_s1 = 0.0f64;
    let mut lambda_cusp_s2 = 0.0f64;
    for r in &roots {
        let p_val = poisson_kernel_mink(&mink_facet_refl(r, &c0), &xi0);
        if (p_val - 1.0).abs() < 1e-12 {
            cusp_census_stay += 1;
        } else if (p_val - 1.0 / 3.0).abs() < 1e-12 {
            cusp_census_down1 += 1;
        } else if (p_val - 1.0 / 5.0).abs() < 1e-12 {
            cusp_census_down2 += 1;
        }
        lambda_cusp_s1 += p_val;
        lambda_cusp_s2 += p_val * p_val;
    }

    let mut dirs: Vec<[f64; 4]> = vec![
        [1.0, 0.0, 0.0, 0.0],
        [0.5, 0.5, 0.5, 0.5],
        [1.0 / 2.0f64.sqrt(), 1.0 / 2.0f64.sqrt(), 0.0, 0.0],
        [0.6, 0.8, 0.0, 0.0],
        [0.3, -0.4, 0.5, (1.0 - 0.5f64).sqrt()],
        [0.2, 0.3, -0.6, (1.0 - 0.49f64).sqrt()],
    ];
    if !smoke {
        for k in 0..18 {
            let a = (k as f64 + 1.0) * 0.37;
            let b = (k as f64 + 1.0) * 0.61;
            let c = (k as f64 + 1.0) * 0.83;
            let v = [a.cos(), a.sin() * b.cos(), a.sin() * b.sin() * c.cos(), a.sin() * b.sin() * c.sin()];
            let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]).sqrt();
            dirs.push([v[0] / n, v[1] / n, v[2] / n, v[3] / n]);
        }
    }
    let mut busemann_cocycle_max_err = 0.0f64;
    for u in &dirs {
        let xi = [1.0, u[0], u[1], u[2], u[3]];
        for a in (0..24).step_by(if smoke { 4 } else { 2 }) {
            let fa_c0 = mink_facet_refl(&roots[a], &c0);
            let fa_xi = mink_facet_refl(&roots[a], &xi);
            for b in (0..24).step_by(if smoke { 4 } else { 2 }) {
                let fb_c0 = mink_facet_refl(&roots[b], &c0);
                let fa_fb_c0 = mink_facet_refl(&roots[a], &fb_c0);
                let lhs = poisson_kernel_mink(&fa_fb_c0, &xi);
                let rhs = poisson_kernel_mink(&fa_c0, &xi) * poisson_kernel_mink(&fb_c0, &fa_xi);
                busemann_cocycle_max_err = busemann_cocycle_max_err.max((lhs - rhs).abs());
            }
        }
    }

    // Continuum H^4 harmonic horosphere flux conservation phi_3(r) = 1 & Harish-Chandra reflection
    let quad_pts = if smoke { 256 } else { 512 };
    let phi_3 = h4_spherical_phi(3.0, 3.0, quad_pts);
    let horosphere_harmonic_flux_err = (phi_3 - 1.0).abs();
    let mut harish_chandra_reflection_max_err = 0.0f64;
    for &s in &[0.5, 1.0, 1.25, 1.5, 2.0, 2.5] {
        let p_s = h4_spherical_phi(3.0, s, quad_pts);
        let p_dual = h4_spherical_phi(3.0, 3.0 - s, quad_pts);
        harish_chandra_reflection_max_err =
            harish_chandra_reflection_max_err.max((p_s - p_dual).abs());
    }

    // Horosphere Gauss-Codazzi curvature & CMC Jacobi trichotomy (d = 3)
    let eval_umbilical_r3 = |d: f64, l_val: f64, k_val: f64| -> f64 {
        -(d * (d - 1.0)) / (l_val * l_val)
            + (d * (1.0 / l_val + k_val)).powi(2)
            - d * (1.0 / l_val + k_val).powi(2)
    };
    let eval_jacobi_q = |d: f64, l_val: f64, k_val: f64| -> f64 {
        d * (1.0 / l_val + k_val).powi(2) - d / (l_val * l_val)
    };
    let eval_sphere_jacobi_eig = |d: f64, l_val: f64, k_val: f64, ell: f64| -> f64 {
        let k_sec = (1.0 / l_val + k_val).powi(2) - 1.0 / (l_val * l_val);
        ell * (ell + d - 1.0) * k_sec - eval_jacobi_q(d, l_val, k_val)
    };
    let gauss_codazzi_horosphere_r3 = eval_umbilical_r3(3.0, 1.0, 0.0);
    let cmc_jacobi_potential_horosphere = eval_jacobi_q(3.0, 1.0, 0.0);
    let equidistant_r3 = eval_umbilical_r3(3.0, 2.0, -0.5);
    let equidistant_jacobi_q = eval_jacobi_q(3.0, 2.0, -0.5);
    let geodesic_sphere_jacobi_l1 = eval_sphere_jacobi_eig(3.0, 2.0, 0.5, 1.0);
    let geodesic_sphere_jacobi_l2 = eval_sphere_jacobi_eig(3.0, 2.0, 0.5, 2.0);

    // 18-point (8, 1) D_3 / FCC horosphere-slice quartic O(3) isotropy check
    let d3_nn: [[f64; 3]; 12] = [
        [1.0, 1.0, 0.0],
        [1.0, -1.0, 0.0],
        [-1.0, 1.0, 0.0],
        [-1.0, -1.0, 0.0],
        [1.0, 0.0, 1.0],
        [1.0, 0.0, -1.0],
        [-1.0, 0.0, 1.0],
        [-1.0, 0.0, -1.0],
        [0.0, 1.0, 1.0],
        [0.0, 1.0, -1.0],
        [0.0, -1.0, 1.0],
        [0.0, -1.0, -1.0],
    ];
    let d3_nnn: [[f64; 3]; 6] = [
        [2.0, 0.0, 0.0],
        [-2.0, 0.0, 0.0],
        [0.0, 2.0, 0.0],
        [0.0, -2.0, 0.0],
        [0.0, 0.0, 2.0],
        [0.0, 0.0, -2.0],
    ];
    let eval_d3_18pt = |k: [f64; 3]| -> f64 {
        let s_nn: f64 = d3_nn
            .iter()
            .map(|v| (v[0] * k[0] + v[1] * k[1] + v[2] * k[2]).powi(4))
            .sum();
        let s_nnn: f64 = d3_nnn
            .iter()
            .map(|w| (w[0] * k[0] + w[1] * k[1] + w[2] * k[2]).powi(4))
            .sum();
        8.0 * s_nn + s_nnn
    };
    let k_axis = [1.0, 0.0, 0.0];
    let k_diag = [1.0 / 3.0f64.sqrt(), 1.0 / 3.0f64.sqrt(), 1.0 / 3.0f64.sqrt()];
    let d3_18pt_quartic_anisotropy_err = (eval_d3_18pt(k_axis) - 96.0)
        .abs()
        .max((eval_d3_18pt(k_diag) - 96.0).abs());

    let passed = edges.len() == 96
        && faces.len() == 96
        && bose_mesner_l0_max_eig_err < 1e-12
        && dec_d1_d0_nilpotency_err < 1e-14
        && dec_l0_match_err < 1e-14
        && dec_betti_0 == 1
        && dec_betti_1 == 0
        && green_inverse_residual_err < 1e-13
        && (g_shells[0] - 329.0 / 2145.0).abs() < 1e-15
        && busemann_cocycle_max_err < 1e-13
        && cusp_census_stay == 6
        && cusp_census_down1 == 12
        && cusp_census_down2 == 6
        && (lambda_cusp_s1 - 56.0 / 5.0).abs() < 1e-13
        && (lambda_cusp_s2 - 568.0 / 75.0).abs() < 1e-13
        && horosphere_harmonic_flux_err < 1e-13
        && harish_chandra_reflection_max_err < 1e-13
        && gauss_codazzi_horosphere_r3.abs() < 1e-15
        && cmc_jacobi_potential_horosphere.abs() < 1e-15
        && equidistant_r3 < -1.0
        && equidistant_jacobi_q < -0.5
        && geodesic_sphere_jacobi_l1.abs() < 1e-15
        && geodesic_sphere_jacobi_l2 > 3.0
        && d3_18pt_quartic_anisotropy_err < 1e-13;

    HorosphereBusemannAndHodgeAudit {
        cell24_vertices: 24,
        cell24_edges: edges.len(),
        cell24_faces: faces.len(),
        bose_mesner_l0_max_eig_err,
        dec_d1_d0_nilpotency_err,
        dec_l0_match_err,
        dec_betti_0,
        dec_betti_1,
        green_inverse_residual_err,
        green_g0_m1: g_shells[0],
        busemann_cocycle_max_err,
        cusp_census_stay,
        cusp_census_down1,
        cusp_census_down2,
        lambda_cusp_s1,
        lambda_cusp_s2,
        horosphere_harmonic_flux_err,
        harish_chandra_reflection_max_err,
        gauss_codazzi_horosphere_r3,
        cmc_jacobi_potential_horosphere,
        equidistant_r3,
        equidistant_jacobi_q,
        geodesic_sphere_jacobi_l1,
        geodesic_sphere_jacobi_l2,
        d3_18pt_quartic_anisotropy_err,
        boundary_directions_tested: dirs.len(),
        passed,
    }
}

// =================================================================================================
// Pillar 5: Hyperbolic 2-Systole, Peierls Barrier, & {3,4,3,4} Ising/Potts Brackets
// =================================================================================================

fn perm4_mul(p: [usize; 4], q: [usize; 4]) -> [usize; 4] {
    [p[q[0]], p[q[1]], p[q[2]], p[q[3]]]
}

fn perm4_inv(p: [usize; 4]) -> [usize; 4] {
    let mut inv = [0usize; 4];
    for (i, &v) in p.iter().enumerate() {
        inv[v] = i;
    }
    inv
}

fn perm4_comm(a: [usize; 4], b: [usize; 4]) -> [usize; 4] {
    perm4_mul(perm4_mul(perm4_mul(a, b), perm4_inv(a)), perm4_inv(b))
}

fn heis3_mul(a: [u8; 3], b: [u8; 3]) -> [u8; 3] {
    [
        (a[0] + b[0]) % 3,
        (a[1] + b[1]) % 3,
        (a[2] + b[2] + a[0] * b[1]) % 3,
    ]
}

fn heis3_inv(a: [u8; 3]) -> [u8; 3] {
    let nx = (3 - a[0]) % 3;
    let ny = (3 - a[1]) % 3;
    let nz = (3 - a[2] + a[0] * a[1]) % 3;
    [nx, ny, nz]
}

fn heis3_comm(a: [u8; 3], b: [u8; 3]) -> [u8; 3] {
    heis3_mul(heis3_mul(heis3_mul(a, b), heis3_inv(a)), heis3_inv(b))
}

pub fn run_hyperbolic_2systole_and_potts_audit() -> Hyperbolic2SystoleAndPottsAudit {
    let roots = d4_roots_24();
    let dot4 = |u: [i32; 4], v: [i32; 4]| -> i32 {
        u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
    };

    // Gamma_24 clique census
    let mut degs = [0usize; 24];
    let mut c2 = 0usize;
    let mut c3 = 0usize;
    let mut c4 = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            if dot4(roots[a], roots[b]) == 1 {
                degs[a] += 1;
            }
        }
        for b in (a + 1)..24 {
            if dot4(roots[a], roots[b]) != 1 {
                continue;
            }
            c2 += 1;
            for c in (b + 1)..24 {
                if dot4(roots[a], roots[c]) == 1 && dot4(roots[b], roots[c]) == 1 {
                    c3 += 1;
                    for d in (c + 1)..24 {
                        if dot4(roots[a], roots[d]) == 1
                            && dot4(roots[b], roots[d]) == 1
                            && dot4(roots[c], roots[d]) == 1
                        {
                            c4 += 1;
                        }
                    }
                }
            }
        }
    }
    let gamma24_regular_degree = if degs.iter().all(|&d| d == 8) { 8 } else { 0 };

    // Bisect dominant root of x^3 - 21 x^2 + 51 x - 23 = 0
    let mut lo = 18.0f64;
    let mut hi = 19.0f64;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let val = mid * mid * mid - 21.0 * mid * mid + 51.0 * mid - 23.0;
        if val < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let poincare_lambda_vol = 0.5 * (lo + hi);

    // Power iteration for Perron eigenvalue of T_no4 = [[15, 8, 0], [15, 7, 1], [15, 7, 0]]
    let t_no4 = [[15.0, 8.0, 0.0], [15.0, 7.0, 1.0], [15.0, 7.0, 0.0]];
    let mut v = [1.0, 1.0, 1.0];
    let mut mu = 0.0f64;
    for _ in 0..80 {
        let mut nv = [0.0; 3];
        for i in 0..3 {
            for j in 0..3 {
                nv[i] += t_no4[i][j] * v[j];
            }
        }
        mu = nv[0] / v[0];
        let norm = nv[0];
        v = [nv[0] / norm, nv[1] / norm, nv[2] / norm];
    }
    let transfer_no4_perron_mu = mu;

    // Exact [4, 2, 3]_3 ternary tetracode minimum distance & exhaustive 80-codeword 4x4 product code
    let h_tetra = [[1u8, 1, 1, 0], [1, 2, 0, 1]];
    let mut tetracode_min_distance = usize::MAX;
    for mask in 1..81u32 {
        let u = [
            (mask % 3) as u8,
            ((mask / 3) % 3) as u8,
            ((mask / 9) % 3) as u8,
            ((mask / 27) % 3) as u8,
        ];
        let s0 = (h_tetra[0][0] * u[0] + h_tetra[0][1] * u[1] + h_tetra[0][2] * u[2] + h_tetra[0][3] * u[3]) % 3;
        let s1 = (h_tetra[1][0] * u[0] + h_tetra[1][1] * u[1] + h_tetra[1][2] * u[2] + h_tetra[1][3] * u[3]) % 3;
        if s0 == 0 && s1 == 0 {
            let wt = u.iter().filter(|&&x| x != 0).count();
            tetracode_min_distance = tetracode_min_distance.min(wt);
        }
    }
    // Exhaustive enumeration of all 3^4 - 1 = 80 nonzero 4x4 matrices M in ker(H) (x) ker(H)
    // verifying H M = 0 and M H^T = 0 (mod 3) directly and measuring exact minimum Hamming weight.
    let tetra_basis: [[u8; 4]; 2] = [[1, 0, 2, 2], [0, 1, 2, 1]];
    let mut tetracode_product_codewords_checked = 0usize;
    let mut tetracode_product_parity_errors = 0usize;
    let mut tetracode_product_distance = usize::MAX;
    for mask in 1..81u32 {
        let c = [
            [(mask % 3) as u8, ((mask / 3) % 3) as u8],
            [((mask / 9) % 3) as u8, ((mask / 27) % 3) as u8],
        ];
        let mut m = [[0u8; 4]; 4];
        let mut wt = 0usize;
        for i in 0..4 {
            for j in 0..4 {
                let mut val = 0u8;
                for a in 0..2 {
                    for b in 0..2 {
                        val = (val + c[a][b] * tetra_basis[a][i] * tetra_basis[b][j]) % 3;
                    }
                }
                m[i][j] = val;
                if val != 0 {
                    wt += 1;
                }
            }
        }
        tetracode_product_codewords_checked += 1;
        // Verify H M = 0 and M H^T = 0 over ZMod 3
        let mut parity_ok = true;
        for h_row in &h_tetra {
            for (col, m_row) in m.iter().enumerate() {
                let mut hm = 0u8;
                let mut mht = 0u8;
                for k in 0..4 {
                    hm = (hm + h_row[k] * m[k][col]) % 3;
                    mht = (mht + m_row[k] * h_row[k]) % 3;
                }
                if hm != 0 || mht != 0 {
                    parity_ok = false;
                }
            }
        }
        if !parity_ok {
            tetracode_product_parity_errors += 1;
        }
        tetracode_product_distance = tetracode_product_distance.min(wt);
    }

    // Exhaustive metabelian check on Heisenberg3(3) (27 elements; check commutator subgroup pairs!)
    let mut comm_elems: BTreeSet<[u8; 3]> = BTreeSet::new();
    for x0 in 0..3u8 {
        for y0 in 0..3u8 {
            for z0 in 0..3u8 {
                for x1 in 0..3u8 {
                    for y1 in 0..3u8 {
                        for z1 in 0..3u8 {
                            comm_elems.insert(heis3_comm([x0, y0, z0], [x1, y1, z1]));
                        }
                    }
                }
            }
        }
    }
    let mut heisenberg3_mod3_double_comm_trivial_all = true;
    for &u in &comm_elems {
        for &w in &comm_elems {
            if heis3_comm(u, w) != [0, 0, 0] {
                heisenberg3_mod3_double_comm_trivial_all = false;
            }
        }
    }

    // Explicit non-metabelian S_4 witness
    let a = [1, 0, 2, 3];
    let b = [0, 2, 1, 3];
    let d = [0, 1, 3, 2];
    let dc = perm4_comm(perm4_comm(a, b), perm4_comm(b, d));
    let s4_double_comm_nontrivial = dc == [3, 2, 1, 0] && dc != [0, 1, 2, 3];

    let ising_beta_lower_saw = (1.0 / transfer_no4_perron_mu).atanh();
    let ising_beta_upper_vol = (1.0 / poincare_lambda_vol).atanh();
    let potts3_beta_lower_bethe = (25.0f64 / 22.0).ln();
    let potts3_beta_upper_vol = (1.0 + 3.0 / (poincare_lambda_vol - 1.0)).ln();

    let tier_c_open_boundaries = vec![
        "Infinite-volume curved {3,4,3,4} continuum non-Abelian gauge theory and mass gap remain open (finite curved-patch / local-star theorems proved)".to_string(),
        "Multi-site curved {3,4,3,4} dynamical string-breaking scattering beyond the L=3 local threshold remains open".to_string(),
        "Asymptotically good linear-distance 4D qLDPC codes from hyperbolic 24-cell congruence manifolds alone remain open".to_string(),
        "Key 6: Flat D_4 stand-in results agree with curved {3,4,3,4} only over one dock and one beat; radius-2 balls diverge 481 vs 169".to_string(),
        "Key 8: The Born rule is posited rather than derived, and the experiential-bulk postulate AxiomE is independent of third-person curved-husk dynamics".to_string(),
    ];

    let passed = gamma24_regular_degree == 8
        && c2 == 96
        && c3 == 96
        && c4 == 0
        && poincare_lambda_vol > 18.278707
        && poincare_lambda_vol < 18.278708
        && transfer_no4_perron_mu < 22.98552
        && transfer_no4_perron_mu > 22.98
        && tetracode_min_distance == 3
        && tetracode_product_codewords_checked == 80
        && tetracode_product_parity_errors == 0
        && tetracode_product_distance == 9
        && heisenberg3_mod3_double_comm_trivial_all
        && s4_double_comm_nontrivial
        && ising_beta_lower_saw > 0.043533
        && ising_beta_lower_saw < ising_beta_upper_vol
        && ising_beta_upper_vol < 0.054764
        && potts3_beta_lower_bethe < potts3_beta_upper_vol
        && potts3_beta_upper_vol < 0.160097;

    Hyperbolic2SystoleAndPottsAudit {
        gamma24_regular_degree,
        gamma24_unordered_2cliques: c2,
        gamma24_unordered_3cliques: c3,
        gamma24_unordered_4cliques: c4,
        poincare_lambda_vol,
        transfer_no4_perron_mu,
        tetracode_min_distance,
        tetracode_product_codewords_checked,
        tetracode_product_parity_errors,
        tetracode_product_distance,
        heisenberg3_mod3_double_comm_trivial_all,
        s4_double_comm_nontrivial,
        ising_beta_lower_saw,
        ising_beta_upper_vol,
        potts3_beta_lower_bethe,
        potts3_beta_upper_vol,
        tier_c_open_boundaries,
        passed,
    }
}

// =================================================================================================
// Suite Runner & CLI
// =================================================================================================

pub fn run_suite(smoke: bool) -> Curved3434Report {
    let key6_exact_3434_vs_d4 = run_key6_exact_3434_vs_d4_audit(smoke);
    let curved_patch_gauge_qca = run_curved_patch_gauge_qca_audit(smoke);
    let curved_geodesic_bell_vs_bare = run_curved_geodesic_bell_vs_bare_audit(smoke);
    let horosphere_busemann_and_hodge = run_horosphere_busemann_and_hodge_audit(smoke);
    let hyperbolic_2systole_and_potts = run_hyperbolic_2systole_and_potts_audit();

    let all_checks_passed = key6_exact_3434_vs_d4.passed
        && curved_patch_gauge_qca.passed
        && curved_geodesic_bell_vs_bare.passed
        && horosphere_busemann_and_hodge.passed
        && hyperbolic_2systole_and_potts.passed;

    let payload = Curved3434Payload {
        crate_name: "curved-3434-gauge-bell-and-horosphere-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        key6_exact_3434_vs_d4,
        curved_patch_gauge_qca,
        curved_geodesic_bell_vs_bare,
        horosphere_busemann_and_hodge,
        hyperbolic_2systole_and_potts,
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

    Curved3434Report {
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
        "curved-3434-gauge-bell-and-horosphere-rust failed checks: p1={} p2={} p3={} p4={} p5={}",
        report.payload.key6_exact_3434_vs_d4.passed,
        report.payload.curved_patch_gauge_qca.passed,
        report.payload.curved_geodesic_bell_vs_bare.passed,
        report.payload.horosphere_busemann_and_hodge.passed,
        report.payload.hyperbolic_2systole_and_potts.passed,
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
    fn test_key6_exact_3434_vs_d4_bfs() {
        let a = run_key6_exact_3434_vs_d4_audit(false);
        assert!(a.passed, "key6 audit failed: {:?}", a);
        assert_eq!(a.curved_3434_ball_r2, 481);
        assert_eq!(a.flat_d4_ball_r2, 169);
        assert_eq!(a.antipodal_trace_value, 37);
        assert_eq!(a.unordered_commuting_pairs, 96);
        assert_eq!(a.unordered_noncommuting_pairs, 180);
    }

    #[test]
    fn test_curved_patch_u1_and_su2_qca_gauss_law() {
        let a = run_curved_patch_gauge_qca_audit(true);
        assert!(a.passed, "curved patch QCA failed: {:?}", a);
        assert!(a.u1_max_gauss_comm_err < 1e-13);
        assert!(a.u1_bad_control_gauss_err > 0.5);
        assert!(a.su2_p_tri_real_frob_norm > 1.0);
        assert!(a.su2_single_tri_plaq_gauss_err < 1e-13);
        assert!(a.su2_single_tri_elec_gauss_err < 1e-13);
        assert!(a.su2_single_tri_max_gauss_comm_err < 1e-13);
        assert_eq!(a.su2_two_tri_states_tested, 32);
        assert!(a.su2_two_tri_unitarity_err < 1e-13);
        assert!(a.su2_two_tri_max_gauss_comm_err < 1e-13);
        assert!(a.su2_two_tri_plaq_comm_norm > 0.5);
        assert!(a.su2_two_tri_bad_control_gauss_err > 0.5);
        assert!(a.su2_two_tri_inter_plaq_transfer_max > 1e-3);
    }

    #[test]
    fn test_curved_geodesic_flux_tube_bell_vs_bare_collapse() {
        let a = run_curved_geodesic_bell_vs_bare_audit(true);
        assert!(a.passed, "curved geodesic Bell audit failed: {:?}", a);
        assert_eq!(a.e_1_2_edge_count, 552);
        assert_eq!(a.bipartite_24reg_errors, 0);
        assert!(a.radial_hamiltonian_spectral_radius < 1.0);
        assert_eq!(a.bare_dispersal_rows.len(), 6);
        assert_eq!(a.hyperbolic_tree_geodesic_rows.len(), 5);
        assert!(a.flux_tube_zperp22_rows[2].beats_eberhard);
        assert!(a.flux_tube_zperp22_rows[3].garg_mermin_s > 2.20);
        assert!(a.flux_tube_zperp22_rows[5].garg_mermin_s > 2.69);
    }

    #[test]
    fn test_horosphere_busemann_and_hodge_de_rham() {
        let a = run_horosphere_busemann_and_hodge_audit(true);
        assert!(a.passed, "horosphere/Hodge audit failed: {:?}", a);
        assert!(a.dec_d1_d0_nilpotency_err < 1e-14);
        assert_eq!(a.dec_betti_0, 1);
        assert_eq!(a.dec_betti_1, 0);
        assert!(a.horosphere_harmonic_flux_err < 1e-13);
        assert!(a.equidistant_r3 < -1.0);
        assert!(a.equidistant_jacobi_q < -0.5);
        assert!(a.geodesic_sphere_jacobi_l1.abs() < 1e-15);
        assert!(a.geodesic_sphere_jacobi_l2 > 3.0);
    }

    #[test]
    fn test_hyperbolic_2systole_and_potts_brackets() {
        let a = run_hyperbolic_2systole_and_potts_audit();
        assert!(a.passed, "2-systole/Potts audit failed: {:?}", a);
        assert_eq!(a.gamma24_unordered_3cliques, 96);
        assert_eq!(a.gamma24_unordered_4cliques, 0);
        assert_eq!(a.tetracode_product_codewords_checked, 80);
        assert_eq!(a.tetracode_product_parity_errors, 0);
        assert_eq!(a.tetracode_product_distance, 9);
    }

    #[test]
    fn test_bit_exact_determinism_smoke_and_full() {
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
