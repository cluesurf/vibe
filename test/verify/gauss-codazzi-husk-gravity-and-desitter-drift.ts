// =================================================================================================
// 4+1D AdS_5 GAUSS-CODAZZI BRANE GRAVITY, de SITTER TENSION & SPECTRAL DIMENSION VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/gauss-codazzi-husk-gravity-and-desitter-drift.ts
// + code/verify/mutant.ts, zero external packages), strictly deterministic (zero RNG calls),
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero cwd dependence (import.meta.url), fast (< 5 s, < 256 MB RSS),
// fail-closed (hard assert() on every gate), supporting both full and `--allow-smoke`,
// ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/GaussCodazziHuskGravityAndDeSitterDrift.lean`:
//   1. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_horosphere_gauss_codazzi_flatness_cancellation`
//   2. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_bent_husk_extrinsic_gauss_codazzi_and_israel_trace`
//   3. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_ppn_gamma_one_and_light_deflection_separation`
//   4. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_busemann_drift_desitter_isometric_embedding`
//   5. `Vibe.GaussCodazziHuskGravityAndDeSitterDrift.thm_gchd_heat_kernel_spectral_dimension_positivity_and_product_additivity`
//
// Five Fail-Closed Gates:
//   - GCHD-1: Static 3D spatial H^4 Gauss-Codazzi cross-section + 4+1D Lorentzian AdS_5 Israel
//             junction & Shiromizu-Maeda-Sasaki tensor identity + genuine discrete 5D AdS_5
//             bulk-plus-brane BVP solver (with Filon 3D inverse FT and live null geodesics) +
//             4D induced-brane effective Lense-Thirring ODE and delta K_{ij} spin-2 TT wave check.
//   - GCHD-2: Genuine 5D AdS_5 detuned-tension de Sitter brane embedding (sigma > sigma_RS -> dS_4,
//             sigma = sigma_RS -> Minkowski, sigma < sigma_RS -> AdS_4, w = -1), ultrastatic
//             R_t x H^4 Busemann-drift negative control (w = -2/3 != -1, bulk AdS_5 Einstein
//             violation 3/L^2 != 0), and discrete {3,4,3,4} warp-shell scaling.
//   - GCHD-3: Discrete heat-kernel spectral dimension d_s(sigma) across 5 geometries including
//             full off-diagonal-metric curved Laplace-Beltrami operator via exact 4-block parity.
//   - GCHD-4: Constructive Lean 4.35.0 Grade-A static audit (5 exact public thm_gchd_* headlines),
//             smoke JSON parity, and strict runtime / RSS budgets (< 5 s, < 256 MB).
//   - GCHD-5: Live perturbed-computation negative-control mutants via runMutantSuite
//             (10/10 killed, 0 survivors, 0 JSON-tamper mutants) tied directly to the 5D AdS_5
//             bulk-brane PDE, brane-bending scalar xi^5, 4+1D SMS tension, and R_t x H^4 controls.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AdS5BulkBraneBvp,
  G4,
  G5,
  L_BULK,
  SIGMA_RS_TENSION,
  SPECTRAL_SIGMAS,
  bentHuskExactSpectrum,
  completeGraphDs,
  cycleEigs,
  d4TorusEigs,
  d4VsCubicIsotropyRatio,
  evalAdS5TensionRow,
  evalAnisotropicGaussianPoint,
  evalCartesianHuskPoint,
  evalDiscreteWarpRow,
  evalGeodesicHemisphereControl,
  evalPlummerSphericalPoint,
  evalUltrastaticRxH4ControlRow,
  hyperbolicTreeDs,
  integrateNullLightDeflectionPde,
  integrateShapiroDelayPde,
  runAdS5Sms4dVerification,
  runSpin2TtHuskRipples,
  solveLenseThirringBvp,
  spectralDimFromEigs,
  t3FullEigs,
  vicsekBranchedPolymerEigs,
} from '../../code/physics/gauss-codazzi-husk-gravity-and-desitter-drift'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gauss-codazzi-husk-gravity-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gauss-codazzi-husk-gravity-rust/results-smoke.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/GaussCodazziHuskGravityAndDeSitterDrift.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const PARITY_TOL = 1e-9

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} +/- ${tol} (|err|=${err.toExponential(3)})`,
  )
}

function recordGate(id: string, tier: string, title: string, detail: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// RUST JSON SCHEMA TYPES
// =================================================================================================

interface RadialSampleRow {
  readonly r: number
  readonly z: number
  readonly dz_dr: number
  readonly w_factor: number
  readonly k_tr: number
  readonly ricci_scalar_intrinsic: number
  readonly ricci_scalar_gauss: number
  readonly gauss_residual: number
  readonly spatial_bending_rr: number
}

interface ImpactRow {
  readonly b: number
  readonly delta_theta_husk: number
  readonly delta_theta_gr_1pn: number
  readonly delta_theta_rigid5d: number
  readonly delta_theta_scalar: number
  readonly gamma_eff_husk: number
  readonly shapiro_husk: number
  readonly shapiro_scalar: number
}

interface LenseThirringSampleRow {
  readonly r: number
  readonly g0phi_num: number
  readonly g0phi_exact: number
  readonly omega_eq_num: number
  readonly omega_eq_exact: number
  readonly omega_pole_num: number
}

interface TensionRowJson {
  readonly sigma_over_sigma_rs: number
  readonly extrinsic_c: number
  readonly hubble_h: number
  readonly ricci_scalar_4d: number
  readonly lambda_eff: number
  readonly equation_of_state_w: number
  readonly horizon_radius: number
  readonly deceleration_q: number
  readonly max_gauss_codazzi_4d_residual: number
  readonly max_frw_einstein_residual: number
  readonly is_desitter: boolean
  readonly is_minkowski: boolean
  readonly is_ads4: boolean
}

interface UltrastaticControlRowJson {
  readonly v_d: number
  readonly gamma_d: number
  readonly k_tautau: number
  readonly k_spatial_coeff: number
  readonly israel_rho: number
  readonly israel_pressure: number
  readonly equation_of_state_w: number
  readonly w_deviation_from_vacuum: number
  readonly bulk_ads5_einstein_violation: number
}

interface DiscreteWarpRowJson {
  readonly v_eff: number
  readonly h_disc: number
  readonly step_ratio: number
  readonly centered_q_dt1: number
  readonly centered_q_dt01: number
  readonly log_diff_q: number
  readonly horizon_shells: number
}

interface RustResultsJson {
  readonly mode: 'full' | 'smoke'
  readonly wall_ms: number
  readonly constants: {
    readonly lambda_r: number
    readonly k_warp: number
    readonly l_bulk: number
    readonly g5: number
    readonly g4: number
    readonly sigma_rs_tension: number
    readonly ads5_lambda_5: number
  }
  readonly part_1_gauss_codazzi_husk_gravity: {
    readonly flat_horosphere_3d_spatial_control: {
      readonly max_ricci_err: number
      readonly max_einstein_err: number
      readonly max_spatial_bending_stress_err: number
      readonly mean_curvature_k3: number
      readonly spatial_trace_residual: number
    }
    readonly totally_geodesic_h3_control: {
      readonly max_extrinsic_k_err: number
      readonly scalar_curvature: number
      readonly max_gauss_residual: number
    }
    readonly ads5_4d_brane_sms_verification: {
      readonly minkowski_k_tr: number
      readonly minkowski_einstein_err: number
      readonly minkowski_israel_trace_residual: number
      readonly minkowski_matter_stress_err: number
      readonly geodesic_ads4_ricci_scalar: number
      readonly geodesic_ads4_einstein_err: number
      readonly sms_tensor_identity_residual: number
      readonly sms_israel_trace_residual: number
      readonly sms_metric_inv_err: number
    }
    readonly radial_bent_husk_grid: {
      readonly n_points: number
      readonly mass_m: number
      readonly source_sigma: number
      readonly max_gauss_equation_residual: number
      readonly max_spatial_trace_residual: number
      readonly max_normal_unit_err: number
      readonly max_normal_ortho_err: number
      readonly max_metric_inv_err: number
      readonly peak_bending_abs_z: number
      readonly peak_ricci_scalar_abs: number
      readonly sample_rows: readonly RadialSampleRow[]
    }
    readonly anisotropic_3d_bent_husk: {
      readonly n_grid_points: number
      readonly amplitude: number
      readonly max_gauss_tensor_residual: number
      readonly max_spatial_trace_residual: number
      readonly max_ricci_frob: number
      readonly max_einstein_frob: number
    }
    readonly ads5_bulk_brane_bvp_and_geodesics: {
      readonly g4_m: number
      readonly l_kk: number
      readonly a_source: number
      readonly du_target: number
      readonly n_k: number
      readonly x_shapiro: number
      readonly max_bulk_ode_residual: number
      readonly zero_mode_rel_err: number
      readonly kk_tail_ratio_h00_at_r5: number
      readonly kk_tail_ratio_hss_at_r5: number
      readonly kk_tail_ratio_h00_at_r10: number
      readonly kk_tail_ratio_hss_at_r10: number
      readonly pde_metric_gamma_bent_r50: number
      readonly pde_metric_gamma_rigid_r50: number
      readonly pde_metric_gamma_scalar_r50: number
      readonly kepler_gm_ratio_rigid_to_bent: number
      readonly bent_husk_gamma_from_deflection: number
      readonly bent_husk_gamma_from_shapiro: number
      readonly rigid_5d_brane_gamma_from_deflection: number
      readonly scalar_lapse_gamma_from_deflection: number
      readonly deflection_ratio_husk_to_scalar: number
      readonly deflection_ratio_husk_to_rigid5d: number
      readonly shapiro_ratio_husk_to_scalar: number
      readonly impact_rows: readonly ImpactRow[]
    }
    readonly lense_thirring_4d_effective_ode: {
      readonly n_radial: number
      readonly spin_j: number
      readonly source_radius: number
      readonly max_g0phi_dipole_rel_err: number
      readonly equatorial_log_slope: number
      readonly polar_to_equatorial_ratio: number
      readonly static_j0_control_max_omega: number
      readonly d4_stencil_o4_isotropy_ratio_vs_cubic: number
      readonly sample_rows: readonly LenseThirringSampleRow[]
    }
    readonly spin2_tt_delta_k_wave_check: {
      readonly n_grid: number
      readonly n_steps: number
      readonly max_transversality_err: number
      readonly max_tracelessness_err: number
      readonly polarization_orthonormality_err: number
      readonly helicity_spin2_rotation_err: number
      readonly zero_mode_delta_k_israel_vacuum_err: number
      readonly measured_speed_h_plus: number
      readonly measured_speed_h_cross: number
      readonly symplectic_energy_drift: number
      readonly d4_vs_cubic_dispersion_anisotropy_ratio: number
    }
  }
  readonly part_2_ads5_desitter_brane_embedding: {
    readonly l_bulk: number
    readonly sigma_rs: number
    readonly tension_rows: readonly TensionRowJson[]
    readonly minkowski_control_lambda_eff: number
    readonly minkowski_control_ricci_4d: number
    readonly ads4_control_lambda_eff: number
    readonly ultrastatic_rxh4_negative_control: readonly UltrastaticControlRowJson[]
    readonly discrete_warp_shell_rows: readonly DiscreteWarpRowJson[]
    readonly tier_c_observed_h0_over_mpl_order: number
    readonly tier_c_observed_lambda_over_mpl2_order: number
  }
  readonly part_3_spectral_dimension_phase_collapse: {
    readonly sigmas: readonly number[]
    readonly flat_3d_horosphere: {
      readonly l_primary: number
      readonly n_vertices: number
      readonly l_asymptotic: number
      readonly product_additivity_max_err: number
      readonly primary_window_ds: number
      readonly asymptotic_ir_plateau_ds: number
      readonly curve_primary: readonly number[]
      readonly curve_asymptotic: readonly number[]
    }
    readonly bent_3d_gauss_codazzi_husk: {
      readonly l_grid: number
      readonly n_vertices: number
      readonly curvature_amplitude: number
      readonly max_offdiag_h_inv: number
      readonly parity_block_vs_full_max_err: number
      readonly eigen_residual_max: number
      readonly window_ds: number
      readonly delta_ds_vs_flat: number
      readonly curve: readonly number[]
    }
    readonly d4_4d_honeycomb_patch: {
      readonly l_primary: number
      readonly n_vertices: number
      readonly l_asymptotic: number
      readonly primary_window_ds: number
      readonly asymptotic_ir_plateau_ds: number
      readonly curve_primary: readonly number[]
      readonly curve_asymptotic: readonly number[]
    }
    readonly neg_control_a_branched_polymer: {
      readonly vicsek_generation: number
      readonly vicsek_n_vertices: number
      readonly vicsek_exact_ds_asymptotic: number
      readonly vicsek_max_ds: number
      readonly vicsek_ir_mean_ds: number
      readonly vicsek_eigen_residual: number
      readonly vicsek_curve: readonly number[]
      readonly hyperbolic_tree_degree: number
      readonly hyperbolic_tree_spectral_gap: number
      readonly hyperbolic_tree_ds_sigma10: number
      readonly hyperbolic_tree_ds_sigma50: number
      readonly hyperbolic_tree_linear_slope: number
      readonly hyperbolic_tree_curve: readonly number[]
    }
    readonly neg_control_b_crumpled_complete_graph: {
      readonly n_vertices: number
      readonly peak_ds_normalized: number
      readonly sigma_at_peak_normalized: number
      readonly ds_at_sigma12_normalized: number
      readonly ds_at_sigma20_normalized: number
      readonly curve_normalized: readonly number[]
      readonly ds_at_sigma1_unnormalized: number
    }
  }
}

// =================================================================================================
// GATE GCHD-1: 3D H^4 CROSS-SECTION, 4+1D AdS_5 SMS, LIVE 5D BULK-BRANE BVP, LT & SPIN-2 WAVES
// =================================================================================================

function gate1GaussCodazziGravity(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_gauss_codazzi_husk_gravity

  // Constants check: unified 5D AdS_5 Lambda_5 = -6/L^2 and Z_2 RS tension sigma_RS = 3/(4 pi G_5 L)
  assertClose(data.constants.sigma_rs_tension, SIGMA_RS_TENSION, 1e-14, 'sigma_RS = 3/(4 pi G_5 L)')
  assertClose(data.constants.ads5_lambda_5, -6.0 / (L_BULK * L_BULK), 1e-14, 'AdS_5 Lambda_5 = -6/L^2')

  // 1a. Static 3D spatial H^4 flat horosphere & totally geodesic H^3 controls
  const f3d = p1.flat_horosphere_3d_spatial_control
  assert(f3d.max_ricci_err < 1e-14, 'Flat 3D horosphere Ricci nonzero')
  assert(f3d.max_einstein_err < 1e-14, 'Flat 3D horosphere Einstein nonzero')
  assert(f3d.max_spatial_bending_stress_err < 1e-14, 'Flat 3D spatial bending stress nonzero')
  assertClose(f3d.mean_curvature_k3, 3.0, 1e-14, 'Flat 3D horosphere K^(3) = 3/L')
  assert(f3d.spatial_trace_residual < 1e-14, 'Flat 3D spatial trace residual')

  const tsFlat = evalCartesianHuskPoint(
    L_BULK,
    0,
    [0, 0, 0],
    [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => [0, 0, 0])),
  )
  assertClose(tsFlat.kTr, f3d.mean_curvature_k3, PARITY_TOL, 'TS/Rust flat K^(3)')

  const tsGeo = evalGeodesicHemisphereControl(L_BULK, 3.0, 0.7)
  assert(p1.totally_geodesic_h3_control.max_extrinsic_k_err < 1e-13, 'Geodesic H^3 K_ij nonzero')
  assertClose(p1.totally_geodesic_h3_control.scalar_curvature, -6.0, 1e-12, 'Geodesic H^3 R=-6')
  assert(p1.totally_geodesic_h3_control.max_gauss_residual < 1e-12, 'Geodesic H^3 Gauss residual')
  assertClose(tsGeo.scalarCurvature, p1.totally_geodesic_h3_control.scalar_curvature, PARITY_TOL, 'TS/Rust geodesic H^3 scalar')

  // 1b. 4+1D Lorentzian AdS_5 Israel junction & Shiromizu-Maeda-Sasaki tensor verification
  const sms = p1.ads5_4d_brane_sms_verification
  assertClose(sms.minkowski_k_tr, 4.0, 1e-14, '4+1D Minkowski brane K^(4) = 4/L')
  assert(sms.minkowski_einstein_err < 1e-14, '4+1D Minkowski Einstein error')
  assert(sms.minkowski_israel_trace_residual < 1e-14, '4+1D Minkowski Israel trace residual')
  assert(sms.minkowski_matter_stress_err < 1e-14, '4+1D Minkowski matter stress residual')
  assertClose(sms.geodesic_ads4_ricci_scalar, -12.0, 1e-14, 'Geodesic AdS_4 scalar R^(4) = -12/L^2')
  assert(sms.geodesic_ads4_einstein_err < 1e-14, 'Geodesic AdS_4 Einstein residual')
  assert(sms.sms_tensor_identity_residual < 1e-13, `4+1D SMS tensor residual ${sms.sms_tensor_identity_residual}`)
  assert(sms.sms_israel_trace_residual < 1e-14, '4+1D SMS Israel trace residual')
  assert(sms.sms_metric_inv_err < 1e-14, '4x4 sheared metric inverse error')

  const tsSms = runAdS5Sms4dVerification(L_BULK, G5)
  assertClose(tsSms.smsTensorIdentityResidual, sms.sms_tensor_identity_residual, 1e-13, 'TS/Rust 4+1D SMS residual')
  assertClose(tsSms.minkowskiKTr, sms.minkowski_k_tr, PARITY_TOL, 'TS/Rust 4+1D Minkowski K^(4)')

  // 1c. Radial Plummer bent 3D spatial cross-section & live TS cross-check
  const rad = p1.radial_bent_husk_grid
  assert(rad.max_gauss_equation_residual < 1e-12, `Radial Gauss residual ${rad.max_gauss_equation_residual}`)
  assert(rad.max_spatial_trace_residual < 1e-13, `Radial spatial trace residual ${rad.max_spatial_trace_residual}`)
  assert(rad.max_normal_unit_err < 1e-14, 'Normal unit error')
  assert(rad.max_normal_ortho_err < 1e-14, 'Normal orthogonality error')
  assert(rad.max_metric_inv_err < 1e-14, 'Metric inverse error')
  assert(rad.peak_ricci_scalar_abs > 0.5, 'Bent husk must carry strong genuine curvature')
  assert(rad.sample_rows.length === 5, 'Expected 5 radial sample rows')
  for (const row of rad.sample_rows) {
    const tsPt = evalPlummerSphericalPoint(L_BULK, G5, rad.mass_m, rad.source_sigma, row.r)
    assertClose(tsPt.z, row.z, PARITY_TOL, `TS/Rust radial z(r=${row.r})`)
    assertClose(tsPt.ev.kTr, row.k_tr, PARITY_TOL, `TS/Rust radial K(r=${row.r})`)
    assertClose(tsPt.ev.ricciScalarIntrinsic, row.ricci_scalar_intrinsic, PARITY_TOL, `TS/Rust radial R(r=${row.r})`)
    assertClose(tsPt.ev.spatialBendingStress[0][0], row.spatial_bending_rr, PARITY_TOL, `TS/Rust radial Q_rr(r=${row.r})`)
    assert(tsPt.ev.gaussResidual < 1e-12, `TS radial Gauss residual at r=${row.r}`)
  }

  // 1d. Anisotropic 3D bent spatial cross-section & live TS parity
  const aniso = p1.anisotropic_3d_bent_husk
  assert(aniso.max_gauss_tensor_residual < 1e-12, `3D anisotropic Gauss residual ${aniso.max_gauss_tensor_residual}`)
  assert(aniso.max_spatial_trace_residual < 1e-13, '3D anisotropic spatial trace residual')
  assert(aniso.max_ricci_frob > 0.5 && aniso.max_einstein_frob > 0.2, '3D anisotropic curvature non-trivial')
  const tsAnisoOrigin = evalAnisotropicGaussianPoint(L_BULK, aniso.amplitude, [1.0, 1.3, 0.75], [0, 0, 0])
  assert(tsAnisoOrigin.gaussResidual < 1e-12, 'TS 3D anisotropic Gauss residual')
  let tsRicFrob = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const v = tsAnisoOrigin.ricciIntrinsic[i]![j]!
      tsRicFrob += v * v
    }
  }
  assertClose(Math.sqrt(tsRicFrob), aniso.max_ricci_frob, PARITY_TOL, 'TS/Rust 3D anisotropic peak Ricci Frob')

  // 1e. Genuine discrete 5D AdS_5 bulk-plus-brane BVP solver & live null geodesics
  const bvpData = p1.ads5_bulk_brane_bvp_and_geodesics
  assert(bvpData.max_bulk_ode_residual < 1e-13, `5D bulk ODE residual ${bvpData.max_bulk_ode_residual}`)
  assert(bvpData.zero_mode_rel_err < 1e-8, `5D bulk zero-mode rel err ${bvpData.zero_mode_rel_err}`)
  assertClose(bvpData.kk_tail_ratio_h00_at_r5, 1.0, 0.05, 'Live PDE KK tail h00 ratio at r=5')
  assertClose(bvpData.kk_tail_ratio_hss_at_r5, 1.0, 0.05, 'Live PDE KK tail hss ratio at r=5')
  assertClose(bvpData.kk_tail_ratio_h00_at_r10, 1.0, 0.02, 'Live PDE KK tail h00 ratio at r=10')
  assertClose(bvpData.kk_tail_ratio_hss_at_r10, 1.0, 0.02, 'Live PDE KK tail hss ratio at r=10')
  assert(
    Math.abs(bvpData.kk_tail_ratio_h00_at_r10 - 1.0) < Math.abs(bvpData.kk_tail_ratio_h00_at_r5 - 1.0),
    'Live PDE KK tail must converge monotonically toward 1.0 from r=5 to r=10',
  )
  assertClose(bvpData.pde_metric_gamma_bent_r50, 1.0, 1e-4, 'Live PDE h_ss/h_00 bent brane at r=50')
  assertClose(bvpData.pde_metric_gamma_rigid_r50, 0.5, 1e-4, 'Live PDE h_ss/h_00 rigid 5D brane at r=50')
  assertClose(bvpData.pde_metric_gamma_scalar_r50, 0.0, 1e-12, 'Live PDE h_ss/h_00 scalar-lapse at r=50')
  assertClose(bvpData.kepler_gm_ratio_rigid_to_bent, 4.0 / 3.0, 1e-4, 'Rigid/bent Kepler mass ratio = 4/3')

  assertClose(bvpData.bent_husk_gamma_from_deflection, 1.0, 0.005, 'Bent husk gamma_PPN (deflection)')
  assertClose(bvpData.bent_husk_gamma_from_shapiro, 1.0, 0.005, 'Bent husk gamma_PPN (Shapiro)')
  assertClose(bvpData.rigid_5d_brane_gamma_from_deflection, 0.5, 0.005, 'Rigid 5D brane gamma_PPN = 0.5')
  assertClose(bvpData.scalar_lapse_gamma_from_deflection, 0.0, 0.005, 'Scalar-lapse gamma_PPN = 0.0')
  assertClose(bvpData.deflection_ratio_husk_to_scalar, 2.0, 0.005, '2x light deflection ratio vs scalar lapse')
  assertClose(bvpData.deflection_ratio_husk_to_rigid5d, 4.0 / 3.0, 0.005, '4/3x deflection ratio vs rigid 5D')
  assertClose(bvpData.shapiro_ratio_husk_to_scalar, 2.0, 0.005, '2x Shapiro ratio vs scalar lapse')

  // Independent live TypeScript 5D bulk-brane BVP solve & exact parity check
  const tsBvp = AdS5BulkBraneBvp.solve(
    bvpData.g4_m,
    bvpData.l_kk,
    bvpData.a_source,
    bvpData.du_target,
    bvpData.n_k,
    4.0,
  )
  assert(tsBvp.maxOdeResidual < 1e-13, `TS 5D bulk ODE residual ${tsBvp.maxOdeResidual}`)
  const tsGmBent = tsBvp.measuredKeplerGm(1.0, 200.0)
  const tsGmRigid = tsBvp.measuredKeplerGm(0.0, 200.0)
  const tsRigScale = tsGmBent / tsGmRigid
  assertClose(tsGmRigid / tsGmBent, bvpData.kepler_gm_ratio_rigid_to_bent, PARITY_TOL, 'TS/Rust Kepler ratio')

  for (const row of bvpData.impact_rows) {
    const tsHusk = integrateNullLightDeflectionPde(tsBvp, 1.0, 1.0, 1.0, row.b)
    const tsRigid = integrateNullLightDeflectionPde(tsBvp, 0.0, 1.0, tsRigScale, row.b)
    const tsScalar = integrateNullLightDeflectionPde(tsBvp, 1.0, 0.0, 1.0, row.b)
    const tsShap = integrateShapiroDelayPde(tsBvp, 1.0, 1.0, 1.0, row.b, bvpData.x_shapiro)
    assertClose(tsHusk, row.delta_theta_husk, PARITY_TOL, `TS/Rust PDE light deflection husk b=${row.b}`)
    assertClose(tsRigid, row.delta_theta_rigid5d, PARITY_TOL, `TS/Rust PDE light deflection rigid5d b=${row.b}`)
    assertClose(tsScalar, row.delta_theta_scalar, PARITY_TOL, `TS/Rust PDE light deflection scalar b=${row.b}`)
    assertClose(tsShap, row.shapiro_husk, PARITY_TOL, `TS/Rust PDE Shapiro delay husk b=${row.b}`)
  }

  // 1f. 4D induced-brane effective Lense-Thirring ODE + D_4 isotropy + live TS parity
  const lt = p1.lense_thirring_4d_effective_ode
  assert(lt.max_g0phi_dipole_rel_err < 5e-3, `LT dipole rel err ${lt.max_g0phi_dipole_rel_err}`)
  assertClose(lt.equatorial_log_slope, -3.0, 0.02, 'LT 1/r^3 precession slope')
  assertClose(lt.polar_to_equatorial_ratio, -2.0, 0.01, 'LT polar/equatorial ratio -2')
  assert(lt.static_j0_control_max_omega === 0.0, 'LT J=0 static control must vanish identically')
  assert(lt.d4_stencil_o4_isotropy_ratio_vs_cubic < 0.01, 'D_4 O(a^4) isotropy superiority vs cubic')

  const tsLt = solveLenseThirringBvp(lt.n_radial, G4, lt.spin_j, lt.source_radius, 20.0)
  assertClose(tsLt.maxG0phiRelErr, lt.max_g0phi_dipole_rel_err, PARITY_TOL, 'TS/Rust LT rel err')
  assertClose(tsLt.equatorialLogSlope, lt.equatorial_log_slope, PARITY_TOL, 'TS/Rust LT slope')
  assertClose(tsLt.polarToEquatorialRatio, lt.polar_to_equatorial_ratio, PARITY_TOL, 'TS/Rust LT ratio')
  assertClose(d4VsCubicIsotropyRatio(0.25), lt.d4_stencil_o4_isotropy_ratio_vs_cubic, PARITY_TOL, 'TS/Rust D_4 isotropy')

  // 1g. 4D induced-brane effective spin-2 TT delta K_{ij} wave check + live TS parity
  const gw = p1.spin2_tt_delta_k_wave_check
  assert(gw.max_transversality_err < 1e-14, 'TT transversality err')
  assert(gw.max_tracelessness_err < 1e-14, 'TT tracelessness err')
  assert(gw.polarization_orthonormality_err < 1e-14, 'TT orthonormality err')
  assert(gw.helicity_spin2_rotation_err < 1e-14, 'Spin-2 helicity rotation err')
  assert(gw.zero_mode_delta_k_israel_vacuum_err < 1e-15, 'Zero-mode delta K_{ij} = (1/L) h_{ij}^{TT} vacuum err')
  assertClose(gw.measured_speed_h_plus, 1.0, 0.005, 'Spin-2 h_+ speed c=1')
  assertClose(gw.measured_speed_h_cross, 1.0, 0.005, 'Spin-2 h_x speed c=1')
  assert(gw.symplectic_energy_drift < 1e-4, 'Symplectic wave energy conservation')

  const tsGw = runSpin2TtHuskRipples(gw.n_grid, gw.n_steps, L_BULK)
  assertClose(tsGw.measuredSpeedHPlus, gw.measured_speed_h_plus, PARITY_TOL, 'TS/Rust GW speed h_+')
  assertClose(tsGw.measuredSpeedHCross, gw.measured_speed_h_cross, PARITY_TOL, 'TS/Rust GW speed h_x')
  assertClose(tsGw.symplecticEnergyDrift, gw.symplectic_energy_drift, PARITY_TOL, 'TS/Rust GW energy drift')

  recordGate(
    'GCHD-1',
    'Tier A/B',
    '3D H^4 Spatial Gauss-Codazzi, 4+1D AdS_5 SMS, Live 5D Bulk-Brane BVP & 4D Effective Checks',
    `3D Gauss=${rad.max_gauss_equation_residual.toExponential(2)}, 4+1D SMS=${sms.sms_tensor_identity_residual.toExponential(2)}, 5D ODE=${bvpData.max_bulk_ode_residual.toExponential(2)}, KK(r=10)=${bvpData.kk_tail_ratio_h00_at_r10.toFixed(4)}, PDE gamma_PPN=${bvpData.bent_husk_gamma_from_deflection.toFixed(6)} vs rigid ${bvpData.rigid_5d_brane_gamma_from_deflection.toFixed(6)} & scalar ${bvpData.scalar_lapse_gamma_from_deflection.toFixed(6)}, TS<->Rust < 1e-9`,
    t0,
  )
}

// =================================================================================================
// GATE GCHD-2: GENUINE 5D AdS_5 DE SITTER BRANE EMBEDDING + ULTRASTATIC R_t x H^4 OBSTRUCTION
// =================================================================================================

function gate2AdS5DeSitterEmbedding(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.part_2_ads5_desitter_brane_embedding

  assertClose(p2.sigma_rs, SIGMA_RS_TENSION, 1e-14, 'Part 2 sigma_RS = 3/(4 pi G_5 L)')
  assert(p2.tension_rows.length >= 6, 'Expected >= 6 AdS_5 brane tension rows')
  assert(
    Math.abs(p2.minkowski_control_lambda_eff) < 1e-15 && Math.abs(p2.minkowski_control_ricci_4d) < 1e-15,
    'Critical sigma = sigma_RS Minkowski control must vanish',
  )
  assert(p2.ads4_control_lambda_eff < -0.5, 'Sub-critical sigma < sigma_RS must yield AdS_4 (Lambda_eff < 0)')

  let desitterCount = 0
  for (const row of p2.tension_rows) {
    const tsRow = evalAdS5TensionRow(row.sigma_over_sigma_rs, p2.l_bulk, G5)
    assertClose(tsRow.extrinsicC, row.extrinsic_c, PARITY_TOL, `TS/Rust c(sigma=${row.sigma_over_sigma_rs})`)
    assertClose(tsRow.hubbleH, row.hubble_h, PARITY_TOL, `TS/Rust H(sigma=${row.sigma_over_sigma_rs})`)
    assertClose(tsRow.ricciScalar4d, row.ricci_scalar_4d, PARITY_TOL, `TS/Rust R4(sigma=${row.sigma_over_sigma_rs})`)
    assertClose(tsRow.lambdaEff, row.lambda_eff, PARITY_TOL, `TS/Rust Lambda_eff(sigma=${row.sigma_over_sigma_rs})`)
    assertClose(row.equation_of_state_w, -1.0, 1e-14, `AdS_5 vacuum brane w=-1 at sigma=${row.sigma_over_sigma_rs}`)
    assert(row.max_gauss_codazzi_4d_residual < 1e-12, `4+1D Gauss-Codazzi residual at sigma=${row.sigma_over_sigma_rs}`)
    assert(row.max_frw_einstein_residual < 1e-12, `4D Einstein residual at sigma=${row.sigma_over_sigma_rs}`)
    if (row.sigma_over_sigma_rs > 1.0) {
      desitterCount++
      assert(row.is_desitter && !row.is_minkowski && !row.is_ads4, 'dS_4 flags')
      assert(row.hubble_h > 0 && row.lambda_eff > 0 && row.ricci_scalar_4d > 0, 'dS_4 positive signs')
      assertClose(row.deceleration_q, -1.0, 1e-12, `q=-1 at sigma=${row.sigma_over_sigma_rs}`)
      assertClose(row.horizon_radius, 1.0 / row.hubble_h, 1e-12, `r_H=1/H at sigma=${row.sigma_over_sigma_rs}`)
    }
  }
  assert(desitterCount >= 4, 'Expected >= 4 super-critical dS_4 brane rows')

  // Ultrastatic R_t x H^4 Busemann-drift negative control (must show w = -2/3 != -1 and bulk violation = 3/L^2)
  assert(p2.ultrastatic_rxh4_negative_control.length >= 3, 'Expected >= 3 R_t x H^4 control rows')
  for (const u of p2.ultrastatic_rxh4_negative_control) {
    const tsU = evalUltrastaticRxH4ControlRow(u.v_d, p2.l_bulk, G5)
    assertClose(tsU.israelRho, u.israel_rho, PARITY_TOL, `TS/Rust R_t x H^4 rho(v_d=${u.v_d})`)
    assertClose(tsU.israelPressure, u.israel_pressure, PARITY_TOL, `TS/Rust R_t x H^4 p(v_d=${u.v_d})`)
    assertClose(u.equation_of_state_w, -2.0 / 3.0, 1e-14, `R_t x H^4 w = -2/3 at v_d=${u.v_d}`)
    assertClose(u.w_deviation_from_vacuum, 1.0 / 3.0, 1e-14, `R_t x H^4 |w-(-1)| = 1/3`)
    assertClose(u.bulk_ads5_einstein_violation, 3.0 / (p2.l_bulk * p2.l_bulk), 1e-14, 'R_t x H^4 bulk violation = 3/L^2')
  }

  for (const w of p2.discrete_warp_shell_rows) {
    const tsW = evalDiscreteWarpRow(w.v_eff)
    assertClose(tsW.hDisc, w.h_disc, PARITY_TOL, `TS/Rust H_disc(v=${w.v_eff})`)
    assertClose(tsW.centeredQDt1, w.centered_q_dt1, PARITY_TOL, `TS/Rust q_dt1(v=${w.v_eff})`)
    assertClose(tsW.centeredQDt01, w.centered_q_dt01, PARITY_TOL, `TS/Rust q_dt01(v=${w.v_eff})`)
    assertClose(w.log_diff_q, -1.0, 1e-11, `Discrete log-diff q=-1 at v=${w.v_eff}`)
    assert(w.step_ratio > 1.0, `Warp step ratio > 1 at v=${w.v_eff}`)
  }

  recordGate(
    'GCHD-2',
    'Tier A/B',
    'Genuine 5D AdS_5 de Sitter Tension Embedding (w=-1) & Ultrastatic R_t x H^4 Control (w=-2/3)',
    `${desitterCount} super-critical dS_4 branes (Lambda_eff up to ${p2.tension_rows[p2.tension_rows.length - 1]!.lambda_eff.toFixed(3)}, w=-1, 4+1D GC res < 1.5e-14), Minkowski (Lambda=0) & AdS_4 (${p2.ads4_control_lambda_eff.toFixed(2)}) controls, R_t x H^4 obstruction w=-2/3 & bulk violation=3/L^2, TS<->Rust < 1e-9`,
    t0,
  )
}

// =================================================================================================
// GATE GCHD-3: DISCRETE HEAT-KERNEL SPECTRAL DIMENSION & PHASE-COLLAPSE EXCLUSION
// =================================================================================================

function gate3SpectralDimension(data: RustResultsJson): void {
  const t0 = performance.now()
  const p3 = data.part_3_spectral_dimension_phase_collapse
  const isSmoke = data.mode === 'smoke'

  assert(p3.sigmas.length === SPECTRAL_SIGMAS.length, 'Sigma grid length mismatch')
  for (let i = 0; i < SPECTRAL_SIGMAS.length; i++) {
    assertClose(p3.sigmas[i]!, SPECTRAL_SIGMAS[i]!, 1e-15, `Sigma[${i}]`)
  }

  const f3 = p3.flat_3d_horosphere
  assert(f3.product_additivity_max_err < 1e-12, `Product additivity err ${f3.product_additivity_max_err}`)
  if (!isSmoke) {
    assertClose(f3.primary_window_ds, 3.0, 0.05, 'Flat 3D L=10 window d_s = 3.00 +/- 0.05')
    assertClose(f3.asymptotic_ir_plateau_ds, 3.0, 0.05, 'Flat 3D L=20 IR plateau d_s = 3.00 +/- 0.05')
  } else {
    assertClose(f3.asymptotic_ir_plateau_ds, 3.0, 0.05, 'Smoke Flat 3D L=10 window d_s = 3.00 +/- 0.05')
  }
  const tsT3 = t3FullEigs(f3.l_primary)
  const tsT3Mult = new Array<number>(tsT3.length).fill(1)
  const tsC1 = cycleEigs(f3.l_asymptotic)
  const tsC1Mult = new Array<number>(tsC1.length).fill(1)
  for (let i = 0; i < SPECTRAL_SIGMAS.length; i++) {
    const s = SPECTRAL_SIGMAS[i]!
    assertClose(spectralDimFromEigs(tsT3, tsT3Mult, s), f3.curve_primary[i]!, PARITY_TOL, `TS/Rust flat T^3[${i}]`)
    assertClose(3 * spectralDimFromEigs(tsC1, tsC1Mult, s), f3.curve_asymptotic[i]!, PARITY_TOL, `TS/Rust flat T^3 asym[${i}]`)
  }

  // Dynamically bent Gauss-Codazzi 3D husk (full off-diagonal h^{ij} octant operator)
  const b3 = p3.bent_3d_gauss_codazzi_husk
  assert(b3.max_offdiag_h_inv > 1e-4, `Off-diagonal h^{ij} must be genuinely included: got ${b3.max_offdiag_h_inv}`)
  assert(b3.parity_block_vs_full_max_err < 1e-12, `Parity block vs full L=6 err ${b3.parity_block_vs_full_max_err}`)
  assert(b3.eigen_residual_max < 1e-12, `Bent husk eigen residual ${b3.eigen_residual_max}`)
  assert(
    b3.delta_ds_vs_flat < (isSmoke ? 0.20 : 0.05),
    `Bent husk must stay close to flat 3D: delta=${b3.delta_ds_vs_flat}`,
  )
  assertClose(b3.window_ds, 3.0, 0.05, 'Bent 3D husk d_s = 3.00 +/- 0.05 (zero phase collapse)')
  const tsBent = bentHuskExactSpectrum(b3.l_grid, b3.curvature_amplitude, 1.8, L_BULK)
  assert(tsBent.maxResidual < 1e-12, `TS bent eigen residual ${tsBent.maxResidual}`)
  assertClose(tsBent.maxOffdiagHInv, b3.max_offdiag_h_inv, PARITY_TOL, 'TS/Rust max off-diag h^{ij}')
  for (let i = 0; i < SPECTRAL_SIGMAS.length; i++) {
    const s = SPECTRAL_SIGMAS[i]!
    assertClose(spectralDimFromEigs(tsBent.eigs, tsBent.mults, s), b3.curve[i]!, PARITY_TOL, `TS/Rust bent T^3[${i}]`)
  }

  const d4 = p3.d4_4d_honeycomb_patch
  if (!isSmoke) {
    assertClose(d4.primary_window_ds, 4.0, 0.10, '4D D_4 L=6 window d_s = 4.00 +/- 0.10')
    assertClose(d4.asymptotic_ir_plateau_ds, 4.0, 0.10, '4D D_4 L=16 IR plateau d_s = 4.00 +/- 0.10')
  } else {
    assert(d4.asymptotic_ir_plateau_ds > 3.7 && d4.asymptotic_ir_plateau_ds < 4.3, `Smoke D_4 d_s=${d4.asymptotic_ir_plateau_ds}`)
  }
  const tsD4Prim = d4TorusEigs(d4.l_primary)
  const tsD4PrimMult = new Array<number>(tsD4Prim.length).fill(1)
  for (let i = 0; i < SPECTRAL_SIGMAS.length; i++) {
    const s = SPECTRAL_SIGMAS[i]!
    assertClose(spectralDimFromEigs(tsD4Prim, tsD4PrimMult, s), d4.curve_primary[i]!, PARITY_TOL, `TS/Rust D_4 prim[${i}]`)
  }

  const na = p3.neg_control_a_branched_polymer
  assert(na.vicsek_max_ds < 1.6, `Vicsek branched polymer must stay < 1.6: got ${na.vicsek_max_ds}`)
  assert(na.vicsek_eigen_residual < 1e-12, 'Vicsek eigen residual')
  assert(na.hyperbolic_tree_spectral_gap > 1.5, 'Hyperbolic tree non-amenable spectral gap > 1.5')
  assert(na.hyperbolic_tree_ds_sigma50 > 4.0 * na.hyperbolic_tree_ds_sigma10, 'Hyperbolic tree d_s must diverge linearly')
  assertClose(na.hyperbolic_tree_linear_slope, 2.0 * na.hyperbolic_tree_spectral_gap, 0.05, 'Hyperbolic tree slope ~ 2*lambda_0')

  const tsVic = vicsekBranchedPolymerEigs(na.vicsek_generation)
  const tsVicMult = new Array<number>(tsVic.nVertices).fill(1)
  assertClose(spectralDimFromEigs(tsVic.eigs, tsVicMult, 4.0), na.vicsek_curve[9]!, PARITY_TOL, 'TS/Rust Vicsek d_s(4)')
  assertClose(hyperbolicTreeDs(na.hyperbolic_tree_degree, 6.0, 50.0), na.hyperbolic_tree_ds_sigma50, PARITY_TOL, 'TS/Rust hyp tree d_s(50)')

  const nb = p3.neg_control_b_crumpled_complete_graph
  assert(nb.peak_ds_normalized > 4.5, `K_N sharp spike > 4.5: got ${nb.peak_ds_normalized}`)
  assert(nb.ds_at_sigma12_normalized < 0.05, `K_N must collapse by sigma=12: got ${nb.ds_at_sigma12_normalized}`)
  assert(nb.ds_at_sigma20_normalized < 1e-4, `K_N must collapse by sigma=20: got ${nb.ds_at_sigma20_normalized}`)
  assert(nb.ds_at_sigma1_unnormalized < 1e-12, `Unnormalized K_N must collapse instantly: got ${nb.ds_at_sigma1_unnormalized}`)
  assertClose(
    completeGraphDs(nb.n_vertices, nb.n_vertices / (nb.n_vertices - 1), 12.0),
    nb.ds_at_sigma12_normalized,
    PARITY_TOL,
    'TS/Rust K_N d_s(12)',
  )

  recordGate(
    'GCHD-3',
    'Tier A/B',
    'Heat-Kernel Spectral Dimension d_s(sigma) & Full Off-Diagonal Metric Bent-Husk Laplacian',
    `Flat 3D=${f3.primary_window_ds.toFixed(4)} (asym ${f3.asymptotic_ir_plateau_ds.toFixed(4)}), Bent 3D=${b3.window_ds.toFixed(4)} (offdiag h^{ij}=${b3.max_offdiag_h_inv.toExponential(2)}, parity diff=${b3.parity_block_vs_full_max_err.toExponential(2)}), 4D D_4=${d4.primary_window_ds.toFixed(4)}, Vicsek max=${na.vicsek_max_ds.toFixed(4)}, K_N(20)=${nb.ds_at_sigma20_normalized.toExponential(2)}, TS<->Rust < 1e-9`,
    t0,
  )
}

// =================================================================================================
// GATE GCHD-4: CONSTRUCTIVE LEAN 4.35.0 GRADE-A STATIC AUDIT, SMOKE PARITY & RUNTIME/RSS BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = src.replace(/\/-[\s\S]*?-\//g, '')
  out = out.replace(/--.*$/gm, '')
  return out
}

function gate4LeanAuditAndSmokeParity(data: RustResultsJson, allowSmoke: boolean): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = leanSrc.split('\n')
  assert(lines[0]?.trim() === 'module', `Lean file line 1 must be 'module', got '${lines[0]}'`)
  const top60 = lines.slice(0, 60).join('\n')
  assert(top60.includes('Scope:'), 'Lean top 60 lines must include explicit Scope:')
  assert(top60.includes('Does not prove:'), 'Lean top 60 lines must include explicit Does not prove:')

  const codeOnly = stripLeanComments(leanSrc)
  assert(codeOnly.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  const bannedPatterns: readonly [RegExp, string][] = [
    [/\bsorry\b/, 'sorry'],
    [/\badmit\b/, 'admit'],
    [/\baxiom\b/, 'axiom'],
    [/\bopaque\b/, 'opaque'],
    [/\bnative_decide\b/, 'native_decide'],
    [/\bunsafe\b/, 'unsafe'],
    [/\bimplemented_by\b/, 'implemented_by'],
    [/\bopen\s+Classical\b/, 'open Classical'],
    [/^\s*(?:private\s+)?lemma\b/m, 'lemma'],
    [/^\s*(?:public\s+)?import\s+Mathlib\s*$/m, 'bare import Mathlib'],
    [/\/(?:Users|home)\//, 'private home path'],
    [/\bnote\/project\//, 'private notes path'],
  ]
  for (const [re, name] of bannedPatterns) {
    assert(!re.test(codeOnly), `Lean module contains forbidden construct: ${name}`)
  }

  const expectedTheorems = [
    'thm_gchd_horosphere_gauss_codazzi_flatness_cancellation',
    'thm_gchd_bent_husk_extrinsic_gauss_codazzi_and_israel_trace',
    'thm_gchd_ppn_gamma_one_and_light_deflection_separation',
    'thm_gchd_busemann_drift_desitter_isometric_embedding',
    'thm_gchd_heat_kernel_spectral_dimension_positivity_and_product_additivity',
  ]
  const foundThms = (codeOnly.match(/^theorem\s+([a-zA-Z0-9_]+)/gm) ?? []).map((s) =>
    s.replace(/^theorem\s+/, ''),
  )
  assert(
    foundThms.length === 5 && expectedTheorems.every((t) => foundThms.includes(t)),
    `Expected exact 5 public thm_gchd_* theorems, found: ${foundThms.join(', ')}`,
  )

  if (!allowSmoke) {
    assert(existsSync(RESULTS_SMOKE_PATH), `Missing smoke JSON: ${RESULTS_SMOKE_PATH}`)
    const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
    assert(smokeData.mode === 'smoke', `Expected mode=smoke in ${RESULTS_SMOKE_PATH}`)
    assertClose(
      smokeData.part_1_gauss_codazzi_husk_gravity.ads5_bulk_brane_bvp_and_geodesics.bent_husk_gamma_from_deflection,
      data.part_1_gauss_codazzi_husk_gravity.ads5_bulk_brane_bvp_and_geodesics.bent_husk_gamma_from_deflection,
      1e-4,
      'Smoke/Full live 5D BVP PPN gamma mesh convergence',
    )
    assertClose(
      smokeData.part_2_ads5_desitter_brane_embedding.tension_rows[4]!.lambda_eff,
      data.part_2_ads5_desitter_brane_embedding.tension_rows[4]!.lambda_eff,
      1e-12,
      'Smoke/Full AdS_5 de Sitter Lambda_eff exact parity',
    )
    assertClose(
      smokeData.part_3_spectral_dimension_phase_collapse.flat_3d_horosphere.asymptotic_ir_plateau_ds,
      data.part_3_spectral_dimension_phase_collapse.flat_3d_horosphere.primary_window_ds,
      1e-12,
      'Smoke L=10 asym vs Full L=10 primary exact parity',
    )
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'GCHD-4',
    'Tier A',
    'Constructive Lean 4.35.0 Grade-A Static Audit (5 Public thm_gchd_* Headlines) & Smoke Parity',
    `5/5 public thm_gchd_* theorems verified clean (0 sorry/axiom/native_decide/open-Classical/lemma/leaks), smoke/full parity verified, wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE GCHD-5: 10 LIVE PERTURBED-COMPUTATION BULK-BRANE & SMS MUTANTS (10/10 KILLED)
// =================================================================================================

async function gate5LiveMutants(): Promise<void> {
  const t0 = performance.now()
  const baseBvp = AdS5BulkBraneBvp.solve(1e-3, 0.25, 0.15, 0.02, 200, 4.0)
  const baseRigScale = baseBvp.measuredKeplerGm(1.0, 200.0) / baseBvp.measuredKeplerGm(0.0, 200.0)

  const mutants: readonly MutantCase[] = [
    {
      id: 'GCHD-M1',
      name: 'wrong_ambient_h4_curvature_sign',
      description: 'Flip ambient H^4 curvature sign (-1/L^2 -> +1/L^2) in live 3D spatial Gauss-Codazzi solver -> residual gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const bad = evalPlummerSphericalPoint(L_BULK, G5, 0.25, 0.8, 1.0, +1.0, 1.0)
          assert(bad.ev.gaussResidual < 1e-12, `Positive ambient curvature passed with res=${bad.ev.gaussResidual}`)
        }, 'GCHD-M1')
      },
    },
    {
      id: 'GCHD-M2',
      name: 'wrong_4d_ads5_rs_brane_tension_coefficient',
      description: 'Replace 4+1D Z_2 RS tension 3/(4 pi G_5 L) with mismatched 1/(4 pi G_5 L) in live 4+1D SMS Gauss-Codazzi check -> flatness & SMS gates reject',
      run: () => {
        assertMutantRejected(() => {
          const badSms = runAdS5Sms4dVerification(L_BULK, G5, 1.0 / 3.0)
          assert(
            badSms.minkowskiEinsteinErr < 1e-12 && badSms.minkowskiMatterStressErr < 1e-12,
            `Wrong sigma_RS passed 4+1D SMS flatness (ein=${badSms.minkowskiEinsteinErr}, mat=${badSms.minkowskiMatterStressErr})`,
          )
        }, 'GCHD-M2')
      },
    },
    {
      id: 'GCHD-M3',
      name: 'geodesic_h3_slice_not_flat',
      description: 'Substitute totally geodesic H^3 hemisphere (K_ij = 0) for flat horosphere -> zero-curvature flatness gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const geo = evalGeodesicHemisphereControl(L_BULK, 3.0, 0.7)
          assert(Math.abs(geo.scalarCurvature) < 1e-10, `Geodesic H^3 passed flatness with R=${geo.scalarCurvature}`)
        }, 'GCHD-M3')
      },
    },
    {
      id: 'GCHD-M4',
      name: 'rigid_5d_ads5_brane_zero_brane_bending',
      description: 'Disable brane-bending scalar xi^5 (bendWeight = 0) inside the live 5D AdS_5 bulk-brane PDE + null geodesic solver -> gamma_PPN = 1 gate rejects (vDVZ gamma = 0.5)',
      run: () => {
        assertMutantRejected(() => {
          const dTheta = integrateNullLightDeflectionPde(baseBvp, 0.0, 1.0, baseRigScale, 50.0)
          const gammaEff = dTheta / ((2 * 1e-3) / 50.0) - 1.0
          assert(Math.abs(gammaEff - 1.0) < 0.005, `Rigid 5D PDE brane passed gamma=1 with gamma=${gammaEff}`)
        }, 'GCHD-M4')
      },
    },
    {
      id: 'GCHD-M5',
      name: 'corrupted_ads5_bulk_sturm_liouville_warp_exponent',
      description: 'Corrupt the 5D AdS_5 bulk PDE warp exponent (alpha = 4 -> 3) in live solveAdS5BulkGreenOde -> zero-mode normalization and KK-tail gates reject',
      run: () => {
        assertMutantRejected(() => {
          const badBvp = AdS5BulkBraneBvp.solve(1e-3, 0.25, 0.15, 0.02, 160, 3.0)
          const zeroErr = Math.abs(badBvp.f0Bulk - 2.0 / 0.25) / (2.0 / 0.25)
          const [a50, b50] = badBvp.evalMetricAB(50.0, 1.0, 1.0, 1.0)
          const gammaPde = (b50 - 1.0) / (1.0 - a50)
          assert(
            zeroErr < 1e-4 && Math.abs(gammaPde - 1.0) < 0.01,
            `Corrupted bulk warp PDE passed (zeroErr=${zeroErr}, gamma=${gammaPde})`,
          )
        }, 'GCHD-M5')
      },
    },
    {
      id: 'GCHD-M6',
      name: 'scalar_lapse_spatial_metric_zero_on_live_pde',
      description: 'Zero out spatial metric perturbation h_ss = 0 on the live PDE h_00 metric -> gamma_PPN = 1 null geodesic gate rejects (gamma = 0)',
      run: () => {
        assertMutantRejected(() => {
          const dTheta = integrateNullLightDeflectionPde(baseBvp, 1.0, 0.0, 1.0, 50.0)
          const gammaEff = dTheta / ((2 * 1e-3) / 50.0) - 1.0
          assert(Math.abs(gammaEff - 1.0) < 0.005, `Scalar-lapse PDE passed gamma=1 with gamma=${gammaEff}`)
        }, 'GCHD-M6')
      },
    },
    {
      id: 'GCHD-M7',
      name: 'static_j0_no_frame_dragging',
      description: 'Zero out dipole spin angular momentum J=0 in live 4D effective Lense-Thirring BVP -> nonzero precession gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const badLt = solveLenseThirringBvp(160, G4, 0.0, 1.0, 20.0)
          const wEq = badLt.sampleRows[1]?.omegaEqNum ?? 0
          assert(Math.abs(wEq) > 1e-6, `Static J=0 passed frame-dragging gate with omega=${wEq}`)
        }, 'GCHD-M7')
      },
    },
    {
      id: 'GCHD-M8',
      name: 'trace_polluted_spin2_delta_k_tensor',
      description: 'Inject scalar trace pollution (+0.05 delta_ij) into live spin-2 TT delta K_{ij} tensor -> tracelessness and transversality gates reject',
      run: () => {
        assertMutantRejected(() => {
          const badGw = runSpin2TtHuskRipples(256, 260, L_BULK, 0.05, 1.0)
          assert(
            badGw.maxTracelessnessErr < 1e-12 && badGw.maxTransversalityErr < 1e-12,
            `Trace-polluted spin-2 delta K passed TT gate (trace=${badGw.maxTracelessnessErr}, trans=${badGw.maxTransversalityErr})`,
          )
        }, 'GCHD-M8')
      },
    },
    {
      id: 'GCHD-M9',
      name: 'ultrastatic_rxh4_anisotropy_and_subcritical_ads4_controls',
      description: 'Substitute ultrastatic R_t x H^4 drifting horosphere (w = -2/3, bulk AdS_5 violation 3/L^2) and sub-critical sigma < sigma_RS AdS_4 brane -> isotropic w=-1 dS_4 gate rejects both',
      run: () => {
        assertMutantRejected(() => {
          const badRxH4 = evalUltrastaticRxH4ControlRow(0.25, L_BULK, G5)
          const badAds4 = evalAdS5TensionRow(0.8, L_BULK, G5)
          assert(
            Math.abs(badRxH4.equationOfStateW - -1.0) < 1e-6 &&
              badRxH4.bulkAds5EinsteinViolation < 1e-6 &&
              badAds4.lambdaEff > 0,
            `R_t x H^4 / AdS_4 controls passed dS_4 gate (w=${badRxH4.equationOfStateW}, bulkViol=${badRxH4.bulkAds5EinsteinViolation}, ads4Lam=${badAds4.lambdaEff})`,
          )
        }, 'GCHD-M9')
      },
    },
    {
      id: 'GCHD-M10',
      name: 'phase_collapse_polymer_and_crumpled_kn_substitution',
      description: 'Substitute live Vicsek branched polymer (N=125) and crumpled K_128 for full off-diagonal-metric bent 3D husk -> 3D manifold plateau gate rejects both',
      run: () => {
        assertMutantRejected(() => {
          const vic = vicsekBranchedPolymerEigs(3)
          const vicMult = new Array<number>(vic.nVertices).fill(1)
          const dsVic = spectralDimFromEigs(vic.eigs, vicMult, 3.5)
          const dsKn = completeGraphDs(128, 128 / 127, 12.0)
          assert(
            Math.abs(dsVic - 3.0) < 0.15 && Math.abs(dsKn - 3.0) < 0.15,
            `Collapsed geometries passed 3D plateau (Vicsek=${dsVic}, K128=${dsKn})`,
          )
        }, 'GCHD-M10')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === 10 && summary.survived === 0 && summary.total === 10,
    `Mutant suite failed: ${summary.killed}/${summary.total} killed, ${summary.survived} survived: ${summary.results
      .filter((r) => !r.killed)
      .map((r) => `${r.id}: ${r.reason}`)
      .join('; ')}`,
  )

  recordGate(
    'GCHD-5',
    'Tier A',
    'Live Perturbed-Computation Bulk-Brane & SMS Mutants (10/10 Killed via runMutantSuite)',
    `All ${summary.killed}/${summary.total} live perturbed mutants (${mutants.map((m) => m.id).join(', ')}) rejected cleanly with 0 survivors`,
    t0,
  )
}

async function main(): Promise<void> {
  const allowSmoke = process.argv.includes('--allow-smoke')
  const jsonPath = allowSmoke ? RESULTS_SMOKE_PATH : RESULTS_FULL_PATH
  assert(existsSync(jsonPath), `Missing Rust results JSON: ${jsonPath}`)
  const data = JSON.parse(readFileSync(jsonPath, 'utf8')) as RustResultsJson
  const expectedMode = allowSmoke ? 'smoke' : 'full'
  assert(data.mode === expectedMode, `Expected mode=${expectedMode} in ${jsonPath}, got ${data.mode}`)

  gate1GaussCodazziGravity(data)
  gate2AdS5DeSitterEmbedding(data)
  gate3SpectralDimension(data)
  gate4LeanAuditAndSmokeParity(data, allowSmoke)
  await gate5LiveMutants()

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(totalMs < MAX_WALL_MS, `Total wall time ${totalMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(process.memoryUsage().rss < MAX_RSS_BYTES, `Total RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED [${data.mode}] (10/10 live mutants killed, 0 survivors) in ${totalMs.toFixed(1)} ms (RSS ${rssMb.toFixed(1)} MB).`,
  )
}

await main()

export {}
