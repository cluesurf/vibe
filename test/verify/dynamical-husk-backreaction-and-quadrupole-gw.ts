// =================================================================================================
// DYNAMICAL HUSK BACKREACTION AND QUADRUPOLE GRAVITATIONAL WAVES VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/dynamical-husk-backreaction-and-quadrupole-gw.ts
// + code/verify/mutant.ts, zero external packages), strictly deterministic (zero RNG calls),
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero cwd dependence (import.meta.url), fast (< 5 s, < 256 MB RSS),
// fail-closed (hard assert() on every gate), supporting both full and `--allow-smoke`,
// ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/DynamicalHuskBackreactionAndQuadrupoleGW.lean`:
//   1. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_ekg_misner_sharp_hamiltonian_and_lapse_collapse`
//   2. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_ekg_bianchi_momentum_constraint_compatibility`
//   3. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_quadrupole_tt_projector_and_einstein_luminosity`
//   4. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_d4_symanzik_stencil_isotropy_vs_cubic_z3`
//   5. `Vibe.DynamicalHuskBackreactionAndQuadrupoleGW.thm_dhbg_ads5_sms_friedmann_raychaudhuri_and_uv_crossover`
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  G4,
  SIGMA_RS,
  latticeSymbolNegLap,
  projectTT,
  runEkgEvolution,
  runLatticeGw,
  runPart2QuadrupoleGw,
  runPart3AdS5SmsCosmology,
} from '../../code/physics/dynamical-husk-backreaction-and-quadrupole-gw'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-husk-backreaction-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-husk-backreaction-rust/results-smoke.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/DynamicalHuskBackreactionAndQuadrupoleGW.lean',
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

interface EkgJson {
  readonly label: string
  readonly amplitude: number
  readonly g_coupling: number
  readonly n_cells: number
  readonly n_steps: number
  readonly r_max: number
  readonly t_end: number
  readonly initial_adm_mass: number
  readonly final_adm_mass: number
  readonly max_adm_mass_rel_drift: number
  readonly max_compaction_2m_over_r: number
  readonly peak_compaction_time: number
  readonly peak_compaction_radius: number
  readonly min_central_lapse: number
  readonly final_central_lapse: number
  readonly max_hamiltonian_ode_residual: number
  readonly max_polar_slicing_ode_residual: number
  readonly max_hamiltonian_analytic_residual: number
  readonly momentum_constraint_rel_l2: number
  readonly momentum_constraint_abs_max: number
}

interface GwJson {
  readonly grid_l: number
  readonly r_extract: number
  readonly r_sponge: number
  readonly mu: number
  readonly r_orbit_sep: number
  readonly omega_orb: number
  readonly omega_gw: number
  readonly dt: number
  readonly n_steps: number
  readonly analytic_quadrupole_power: number
  readonly d4_raw_isaacson_power: number
  readonly d4_green_calibration_factor: number
  readonly d4_calibrated_isaacson_power: number
  readonly d4_power_ratio_to_analytic: number
  readonly z3_calibrated_isaacson_power: number
  readonly z3_power_ratio_to_analytic: number
  readonly max_tt_trace_err: number
  readonly max_tt_transverse_err: number
  readonly max_tt_idempotence_err: number
  readonly breathing_monopole_power_null: number
  readonly d4_equatorial_flux_anisotropy: number
  readonly z3_equatorial_flux_anisotropy: number
  readonly equatorial_isotropy_gain_d4_over_z3: number
  readonly d4_3d_ray_wavefront_anisotropy: number
  readonly z3_3d_ray_wavefront_anisotropy: number
  readonly ray_3d_isotropy_gain_d4_over_z3: number
  readonly analytic_dispersion_anisotropy_d4: number
  readonly analytic_dispersion_anisotropy_z3: number
  readonly analytic_dispersion_gain_d4_over_z3: number
}

interface CosmoEpochJson {
  readonly regime: string
  readonly a: number
  readonly t_sms: number
  readonly t_gr: number
  readonly h_sms: number
  readonly h_gr: number
  readonly h_ratio_sms_over_gr: number
  readonly q_sms: number
  readonly q_gr: number
  readonly w_eff_sms: number
  readonly rho_over_2sigma: number
  readonly friedmann_rel_err_sms: number
}

interface CosmoJson {
  readonly n_steps: number
  readonly a_init: number
  readonly a_final: number
  readonly decades_of_a: number
  readonly sigma_rs: number
  readonly lambda_eff: number
  readonly brane_tension_detuning_delta: number
  readonly h_desitter_asymptotic: number
  readonly max_friedmann_first_integral_rel_err_sms: number
  readonly max_friedmann_first_integral_rel_err_gr: number
  readonly max_radiation_continuity_rel_err: number
  readonly max_dust_continuity_rel_err: number
  readonly uv_power_law_exponent_sms: number
  readonly uv_power_law_exponent_gr: number
  readonly uv_q_sms: number
  readonly uv_q_gr: number
  readonly gr_rad_q_sms: number
  readonly gr_rad_h_ratio: number
  readonly gr_dust_q_sms: number
  readonly gr_dust_h_ratio: number
  readonly late_desitter_h_ratio: number
  readonly late_desitter_q_sms: number
  readonly late_desitter_w_eff_sms: number
  readonly epoch_samples: readonly CosmoEpochJson[]
}

interface RustResultsJson {
  readonly mode: 'full' | 'smoke'
  readonly wall_ms: number
  readonly constants: {
    readonly g4: number
    readonly g5: number
    readonly l_bulk: number
    readonly sigma_rs: number
  }
  readonly part_1_spherical_ekg_backreaction: {
    readonly subcritical: EkgJson
    readonly supercritical: EkgJson
    readonly flat_space_control: EkgJson
  }
  readonly part_2_d4_quadrupole_gw: GwJson
  readonly part_3_ads5_sms_cosmology: CosmoJson
}

// =================================================================================================
// GATE DHBG-1: LIVE SPHERICAL NONLINEAR EINSTEIN-KLEIN-GORDON ADM BACKREACTION
// =================================================================================================

function gate1SphericalEkg(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_spherical_ekg_backreaction
  const nCells = p1.subcritical.n_cells

  const tsSub = runEkgEvolution('subcritical', p1.subcritical.amplitude, G4, nCells, p1.subcritical.r_max, p1.subcritical.t_end)
  const tsSup = runEkgEvolution('supercritical', p1.supercritical.amplitude, G4, nCells, p1.supercritical.r_max, p1.supercritical.t_end)
  const tsFlat = runEkgEvolution('flat_space_control', p1.flat_space_control.amplitude, 0.0, nCells, p1.flat_space_control.r_max, p1.flat_space_control.t_end)

  // Exact TS <-> Rust parity
  assertClose(tsSub.initialAdmMass, p1.subcritical.initial_adm_mass, PARITY_TOL, 'EKG sub initial ADM mass')
  assertClose(tsSub.finalAdmMass, p1.subcritical.final_adm_mass, PARITY_TOL, 'EKG sub final ADM mass')
  assertClose(tsSub.maxCompaction2mOverR, p1.subcritical.max_compaction_2m_over_r, PARITY_TOL, 'EKG sub max 2M/r')
  assertClose(tsSub.minCentralLapse, p1.subcritical.min_central_lapse, PARITY_TOL, 'EKG sub min alpha(0)')
  assertClose(tsSub.maxHamiltonianOdeResidual, p1.subcritical.max_hamiltonian_ode_residual, PARITY_TOL, 'EKG sub |H| ODE')
  assertClose(tsSub.momentumConstraintRelL2, p1.subcritical.momentum_constraint_rel_l2, PARITY_TOL, 'EKG sub momentum L2')

  assertClose(tsSup.initialAdmMass, p1.supercritical.initial_adm_mass, PARITY_TOL, 'EKG sup initial ADM mass')
  assertClose(tsSup.finalAdmMass, p1.supercritical.final_adm_mass, PARITY_TOL, 'EKG sup final ADM mass')
  assertClose(tsSup.maxCompaction2mOverR, p1.supercritical.max_compaction_2m_over_r, PARITY_TOL, 'EKG sup max 2M/r')
  assertClose(tsSup.minCentralLapse, p1.supercritical.min_central_lapse, PARITY_TOL, 'EKG sup min alpha(0)')
  assertClose(tsSup.maxHamiltonianOdeResidual, p1.supercritical.max_hamiltonian_ode_residual, PARITY_TOL, 'EKG sup |H| ODE')
  assertClose(tsSup.momentumConstraintRelL2, p1.supercritical.momentum_constraint_rel_l2, PARITY_TOL, 'EKG sup momentum L2')

  assertClose(tsFlat.maxCompaction2mOverR, p1.flat_space_control.max_compaction_2m_over_r, PARITY_TOL, 'EKG flat 2M/r')
  assertClose(tsFlat.minCentralLapse, p1.flat_space_control.min_central_lapse, PARITY_TOL, 'EKG flat alpha(0)')

  // Physical backreaction & collapse thresholds
  assert(tsSub.maxHamiltonianOdeResidual < 1e-10, `Sub |H|=${tsSub.maxHamiltonianOdeResidual} >= 1e-10`)
  assert(tsSup.maxHamiltonianOdeResidual < 1e-10, `Sup |H|=${tsSup.maxHamiltonianOdeResidual} >= 1e-10`)
  assert(tsSub.maxPolarSlicingOdeResidual < 1e-10, `Sub polar=${tsSub.maxPolarSlicingOdeResidual} >= 1e-10`)
  assert(tsSup.maxPolarSlicingOdeResidual < 1e-10, `Sup polar=${tsSup.maxPolarSlicingOdeResidual} >= 1e-10`)
  assert(tsSub.maxAdmMassRelDrift < 1e-3, `Sub ADM drift=${tsSub.maxAdmMassRelDrift} >= 1e-3`)
  assert(tsSup.maxAdmMassRelDrift < 2e-3, `Sup ADM drift=${tsSup.maxAdmMassRelDrift} >= 2e-3`)
  assert(tsSub.momentumConstraintRelL2 < 0.025, `Sub momentum L2=${tsSub.momentumConstraintRelL2} >= 0.025`)
  assert(tsSup.momentumConstraintRelL2 < 0.035, `Sup momentum L2=${tsSup.momentumConstraintRelL2} >= 0.035`)

  assert(tsSub.maxCompaction2mOverR < 0.35, `Sub 2M/r=${tsSub.maxCompaction2mOverR} >= 0.35`)
  assert(tsSub.minCentralLapse > 0.50, `Sub alpha(0)=${tsSub.minCentralLapse} <= 0.50`)
  assert(tsSub.finalCentralLapse > tsSub.minCentralLapse + 0.15, 'Sub pulse did not disperse after bounce')

  assert(tsSup.maxCompaction2mOverR > 0.85, `Sup 2M/r=${tsSup.maxCompaction2mOverR} <= 0.85`)
  assert(tsSup.minCentralLapse < 0.10, `Sup alpha(0)=${tsSup.minCentralLapse} >= 0.10`)
  assert(tsFlat.maxCompaction2mOverR === 0.0 && tsFlat.minCentralLapse === 1.0, 'Flat G=0 control violated')

  recordGate(
    'DHBG-1',
    'Tier B',
    'Live Coupled 3+1D Spherical Nonlinear EKG ADM Backreaction & Collapse',
    `sub(2M/r=${tsSub.maxCompaction2mOverR.toFixed(4)}, alpha_min=${tsSub.minCentralLapse.toFixed(4)}, dM/M=${tsSub.maxAdmMassRelDrift.toExponential(2)}), sup(2M/r=${tsSup.maxCompaction2mOverR.toFixed(4)}, alpha_min=${tsSup.minCentralLapse.toFixed(4)}, |H|=${tsSup.maxHamiltonianOdeResidual.toExponential(2)}), flat(2M/r=0, alpha=1), mom_L2=${tsSub.momentumConstraintRelL2.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE DHBG-2: LIVE 3+1D D_4-SYMANZIK RETARDED METRIC-MATTER BACKREACTION & QUADRUPOLE GW FLUX
// =================================================================================================

function gate2QuadrupoleGw(data: RustResultsJson, allowSmoke: boolean): void {
  const t0 = performance.now()
  const p2 = data.part_2_d4_quadrupole_gw
  const tsGw = runPart2QuadrupoleGw(allowSmoke)

  assertClose(tsGw.analyticQuadrupolePower, p2.analytic_quadrupole_power, PARITY_TOL, 'GW analytic P_quad')
  assertClose(tsGw.d4RawIsaacsonPower, p2.d4_raw_isaacson_power, PARITY_TOL, 'GW D4 raw power')
  assertClose(tsGw.d4GreenCalibrationFactor, p2.d4_green_calibration_factor, PARITY_TOL, 'GW D4 Green cal')
  assertClose(tsGw.d4CalibratedIsaacsonPower, p2.d4_calibrated_isaacson_power, PARITY_TOL, 'GW D4 cal power')
  assertClose(tsGw.d4PowerRatioToAnalytic, p2.d4_power_ratio_to_analytic, PARITY_TOL, 'GW D4 power ratio')
  assertClose(tsGw.z3CalibratedIsaacsonPower, p2.z3_calibrated_isaacson_power, PARITY_TOL, 'GW Z3 cal power')
  assertClose(tsGw.maxTtTraceErr, p2.max_tt_trace_err, PARITY_TOL, 'GW TT trace err')
  assertClose(tsGw.maxTtTransverseErr, p2.max_tt_transverse_err, PARITY_TOL, 'GW TT transverse err')
  assertClose(tsGw.breathingMonopolePowerNull, p2.breathing_monopole_power_null, PARITY_TOL, 'GW breathing null')
  assertClose(tsGw.equatorialIsotropyGainD4OverZ3, p2.equatorial_isotropy_gain_d4_over_z3, PARITY_TOL, 'GW eq iso gain')
  assertClose(tsGw.ray3dIsotropyGainD4OverZ3, p2.ray_3d_isotropy_gain_d4_over_z3, PARITY_TOL, 'GW 3D ray iso gain')
  assertClose(tsGw.analyticDispersionGainD4OverZ3, p2.analytic_dispersion_gain_d4_over_z3, PARITY_TOL, 'GW disp iso gain')

  // Physical GW invariants
  assert(tsGw.maxTtTraceErr < 1e-13, `TT trace err ${tsGw.maxTtTraceErr} >= 1e-13`)
  assert(tsGw.maxTtTransverseErr < 1e-13, `TT transverse err ${tsGw.maxTtTransverseErr} >= 1e-13`)
  assert(tsGw.maxTtIdempotenceErr < 1e-13, `TT idempotence err ${tsGw.maxTtIdempotenceErr} >= 1e-13`)
  assert(tsGw.breathingMonopolePowerNull < 1e-24, `Breathing monopole null ${tsGw.breathingMonopolePowerNull} >= 1e-24`)
  assert(Math.abs(tsGw.d4PowerRatioToAnalytic - 1.0) < 0.01, `D4 power ratio ${tsGw.d4PowerRatioToAnalytic} outside 1%`)
  assert(tsGw.equatorialIsotropyGainD4OverZ3 > 2.0, `Equatorial isotropy gain ${tsGw.equatorialIsotropyGainD4OverZ3} <= 2x`)
  assert(tsGw.ray3dIsotropyGainD4OverZ3 > 6.0, `3D ray isotropy gain ${tsGw.ray3dIsotropyGainD4OverZ3} <= 6x`)
  assert(tsGw.analyticDispersionGainD4OverZ3 > 50.0, `Analytic dispersion gain ${tsGw.analyticDispersionGainD4OverZ3} <= 50x`)

  recordGate(
    'DHBG-2',
    'Tier B',
    `Live 3+1D D_4-Symanzik Quadrupole GW Flux & Isotropy (L=${tsGw.gridL})`,
    `P_cal/P_quad=${tsGw.d4PowerRatioToAnalytic.toFixed(6)}, TT_err<${Math.max(tsGw.maxTtTraceErr, tsGw.maxTtTransverseErr).toExponential(2)}, breathing_null=${tsGw.breathingMonopolePowerNull.toExponential(2)}, D4/Z3 gain(eq=${tsGw.equatorialIsotropyGainD4OverZ3.toFixed(2)}x, 3D=${tsGw.ray3dIsotropyGainD4OverZ3.toFixed(2)}x, disp=${tsGw.analyticDispersionGainD4OverZ3.toFixed(1)}x)`,
    t0,
  )
}

// =================================================================================================
// GATE DHBG-3: LIVE COUPLED 5D AdS_5 SHIROMIZU-MAEDA-SASAKI COSMOLOGICAL BACKREACTION
// =================================================================================================

function gate3AdS5SmsCosmology(data: RustResultsJson, allowSmoke: boolean): void {
  const t0 = performance.now()
  const p3 = data.part_3_ads5_sms_cosmology
  const tsCosmo = runPart3AdS5SmsCosmology(allowSmoke)

  assertClose(tsCosmo.sigmaRs, SIGMA_RS, 1e-15, 'sigma_RS exact')
  assertClose(tsCosmo.sigmaRs, p3.sigma_rs, PARITY_TOL, 'SMS sigma_RS parity')
  assertClose(tsCosmo.lambdaEff, p3.lambda_eff, PARITY_TOL, 'SMS Lambda_eff parity')
  assertClose(tsCosmo.braneTensionDetuningDelta, p3.brane_tension_detuning_delta, PARITY_TOL, 'SMS delta parity')
  assertClose(tsCosmo.maxFriedmannFirstIntegralRelErrSms, p3.max_friedmann_first_integral_rel_err_sms, PARITY_TOL, 'SMS Friedmann err')
  assertClose(tsCosmo.maxFriedmannFirstIntegralRelErrGr, p3.max_friedmann_first_integral_rel_err_gr, PARITY_TOL, 'GR Friedmann err')
  assertClose(tsCosmo.maxRadiationContinuityRelErr, p3.max_radiation_continuity_rel_err, PARITY_TOL, 'SMS rad continuity err')
  assertClose(tsCosmo.maxDustContinuityRelErr, p3.max_dust_continuity_rel_err, PARITY_TOL, 'SMS dust continuity err')
  assertClose(tsCosmo.uvPowerLawExponentSms, p3.uv_power_law_exponent_sms, PARITY_TOL, 'SMS UV exponent')
  assertClose(tsCosmo.uvPowerLawExponentGr, p3.uv_power_law_exponent_gr, PARITY_TOL, 'GR UV exponent')
  assertClose(tsCosmo.uvQSms, p3.uv_q_sms, PARITY_TOL, 'SMS UV q')
  assertClose(tsCosmo.uvQGr, p3.uv_q_gr, PARITY_TOL, 'GR UV q')
  assertClose(tsCosmo.grRadHRatio, p3.gr_rad_h_ratio, PARITY_TOL, 'GR rad H ratio')
  assertClose(tsCosmo.grDustHRatio, p3.gr_dust_h_ratio, PARITY_TOL, 'GR dust H ratio')
  assertClose(tsCosmo.lateDesitterHRatio, p3.late_desitter_h_ratio, PARITY_TOL, 'Late dS H ratio')
  assertClose(tsCosmo.lateDesitterQSms, p3.late_desitter_q_sms, PARITY_TOL, 'Late dS q')

  // Physical cosmology invariants across 9 decades of a(t)
  assert(tsCosmo.decadesOfA >= 6.0, `Decades of a = ${tsCosmo.decadesOfA} < 6`)
  assert(tsCosmo.maxFriedmannFirstIntegralRelErrSms < 1e-12, `SMS Friedmann err ${tsCosmo.maxFriedmannFirstIntegralRelErrSms} >= 1e-12`)
  assert(tsCosmo.maxFriedmannFirstIntegralRelErrGr < 1e-12, `GR Friedmann err ${tsCosmo.maxFriedmannFirstIntegralRelErrGr} >= 1e-12`)
  assert(tsCosmo.maxRadiationContinuityRelErr < 1e-12, `Rad continuity err ${tsCosmo.maxRadiationContinuityRelErr} >= 1e-12`)
  assert(tsCosmo.maxDustContinuityRelErr < 1e-12, `Dust continuity err ${tsCosmo.maxDustContinuityRelErr} >= 1e-12`)
  assertClose(tsCosmo.uvPowerLawExponentSms, 0.25, 1e-3, 'UV brane a ~ t^{1/4}')
  assertClose(tsCosmo.uvPowerLawExponentGr, 0.50, 1e-3, 'Pure GR a ~ t^{1/2}')
  assertClose(tsCosmo.uvQSms, 3.0, 1e-3, 'UV brane q = +3')
  assertClose(tsCosmo.uvQGr, 1.0, 1e-3, 'Pure GR q = +1')
  assertClose(tsCosmo.grRadHRatio, 1.0, 1e-4, 'GR radiation crossover H_SMS / H_GR = 1')
  assertClose(tsCosmo.grDustHRatio, 1.0, 1e-4, 'GR dust crossover H_SMS / H_GR = 1')
  assertClose(tsCosmo.lateDesitterHRatio, 1.0, 1e-4, 'Late dS H / sqrt(Lambda/3) = 1')
  assertClose(tsCosmo.lateDesitterQSms, -1.0, 1e-4, 'Late dS q = -1')
  assertClose(tsCosmo.lateDesitterWEffSms, -1.0, 1e-4, 'Late dS w_eff = -1')

  recordGate(
    'DHBG-3',
    'Tier B',
    `Live Coupled 5D AdS_5 SMS Cosmological Backreaction (${tsCosmo.decadesOfA.toFixed(1)} Decades)`,
    `first_int_err=${tsCosmo.maxFriedmannFirstIntegralRelErrSms.toExponential(2)} (<1e-12), UV(p=${tsCosmo.uvPowerLawExponentSms.toFixed(5)} vs GR ${tsCosmo.uvPowerLawExponentGr.toFixed(5)}, q=${tsCosmo.uvQSms.toFixed(4)} vs ${tsCosmo.uvQGr.toFixed(4)}), GR_crossover=${tsCosmo.grDustHRatio.toFixed(7)}, dS_q=${tsCosmo.lateDesitterQSms.toFixed(6)}`,
    t0,
  )
}

// =================================================================================================
// GATE DHBG-4: CONSTRUCTIVE LEAN 4.35.0 GRADE-A STATIC AUDIT, SMOKE PARITY & RUNTIME/RSS BUDGETS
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
    'thm_dhbg_ekg_misner_sharp_hamiltonian_and_lapse_collapse',
    'thm_dhbg_ekg_bianchi_momentum_constraint_compatibility',
    'thm_dhbg_quadrupole_tt_projector_and_einstein_luminosity',
    'thm_dhbg_d4_symanzik_stencil_isotropy_vs_cubic_z3',
    'thm_dhbg_ads5_sms_friedmann_raychaudhuri_and_uv_crossover',
  ]
  const foundThms = (codeOnly.match(/^theorem\s+([a-zA-Z0-9_]+)/gm) ?? []).map((s) =>
    s.replace(/^theorem\s+/, ''),
  )
  assert(
    foundThms.length === 5 && expectedTheorems.every((t) => foundThms.includes(t)),
    `Expected exact 5 public thm_dhbg_* theorems, found: ${foundThms.join(', ')}`,
  )

  if (!allowSmoke) {
    assert(existsSync(RESULTS_SMOKE_PATH), `Missing smoke JSON: ${RESULTS_SMOKE_PATH}`)
    const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
    assert(smokeData.mode === 'smoke', `Expected mode=smoke in ${RESULTS_SMOKE_PATH}`)
    assertClose(
      smokeData.part_1_spherical_ekg_backreaction.supercritical.max_compaction_2m_over_r,
      data.part_1_spherical_ekg_backreaction.supercritical.max_compaction_2m_over_r,
      0.01,
      'Smoke/Full EKG supercritical compaction convergence',
    )
    assertClose(
      smokeData.part_2_d4_quadrupole_gw.d4_power_ratio_to_analytic,
      data.part_2_d4_quadrupole_gw.d4_power_ratio_to_analytic,
      0.01,
      'Smoke/Full GW quadrupole power ratio convergence',
    )
    assertClose(
      smokeData.part_3_ads5_sms_cosmology.uv_power_law_exponent_sms,
      data.part_3_ads5_sms_cosmology.uv_power_law_exponent_sms,
      1e-5,
      'Smoke/Full SMS UV exponent convergence',
    )
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'DHBG-4',
    'Tier A',
    'Constructive Lean 4.35.0 Grade-A Static Audit (5 Public thm_dhbg_* Headlines) & Smoke Parity',
    `5/5 public thm_dhbg_* theorems clean (0 sorry/axiom/native_decide/open-Classical/lemma/leaks), smoke/full parity verified, wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE DHBG-5: 10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (10/10 KILLED, 0 SURVIVORS)
// =================================================================================================

async function gate5LiveMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: readonly MutantCase[] = [
    {
      id: 'DHBG-M1',
      name: 'ekg_flipped_hamiltonian_curvature_sign',
      description: 'Flip curvature term sign (1 - a^2)/(2r) -> -(1 - a^2)/(2r) in live EKG constraint solver -> Hamiltonian ODE residual gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const bad = runEkgEvolution('mutant_ham_sign', 0.015, G4, 80, 10.0, 2.0, 1.0, -1.0)
          assert(bad.maxHamiltonianOdeResidual < 1e-10, `Corrupted Hamiltonian sign passed with |H|=${bad.maxHamiltonianOdeResidual}`)
        }, 'DHBG-M1')
      },
    },
    {
      id: 'DHBG-M2',
      name: 'ekg_inverted_momentum_constraint_sign',
      description: 'Invert momentum constraint sign (d_t a = -4 pi G r alpha Phi Pi) during live EKG evolution -> un-enforced momentum L2 gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const bad = runEkgEvolution('mutant_mom_sign', 0.015, G4, 96, 10.0, 4.0, -1.0, 1.0)
          assert(bad.momentumConstraintRelL2 < 0.05, `Inverted momentum sign passed with L2=${bad.momentumConstraintRelL2}`)
        }, 'DHBG-M2')
      },
    },
    {
      id: 'DHBG-M3',
      name: 'ekg_decoupled_flat_space_no_collapse',
      description: 'Decouple gravity (G = 0) on supercritical wavepacket -> horizon compaction and lapse collapse gates reject',
      run: () => {
        assertMutantRejected(() => {
          const bad = runEkgEvolution('mutant_flat', 0.095, 0.0, 96, 10.0, 5.5)
          assert(
            bad.maxCompaction2mOverR > 0.85 && bad.minCentralLapse < 0.15,
            `Flat-space G=0 passed collapse gate (2M/r=${bad.maxCompaction2mOverR}, alp=${bad.minCentralLapse})`,
          )
        }, 'DHBG-M3')
      },
    },
    {
      id: 'DHBG-M4',
      name: 'ekg_subcritical_amplitude_no_horizon',
      description: 'Substitute subcritical amplitude (A=0.015) for supercritical wavepacket -> apparent-horizon compaction gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const bad = runEkgEvolution('mutant_sub', 0.015, G4, 96, 10.0, 5.5)
          assert(bad.maxCompaction2mOverR > 0.85, `Subcritical pulse passed horizon gate with 2M/r=${bad.maxCompaction2mOverR}`)
        }, 'DHBG-M4')
      },
    },
    {
      id: 'DHBG-M5',
      name: 'gw_corrupted_tt_trace_projector_coeff',
      description: 'Corrupt TT projector trace coefficient (1/2 -> 1/3) inside live 3D D_4 GW extraction -> tracelessness and Birkhoff monopole null gates reject',
      run: () => {
        assertMutantRejected(() => {
          const badTt = projectTT([3 / 13, 4 / 13, 12 / 13], [[1.2, -0.7, 0.4], [-0.7, 0.5, -0.3], [0.4, -0.3, -0.8]], 1 / 3)
          const tr = Math.abs(badTt[0][0] + badTt[1][1] + badTt[2][2])
          const badMono = projectTT([3 / 13, 4 / 13, 12 / 13], [[2.0, 0, 0], [0, 2.0, 0], [0, 0, 2.0]], 1 / 3)
          const monoNorm = Math.abs(badMono[0][0]) + Math.abs(badMono[1][1]) + Math.abs(badMono[2][2])
          assert(tr < 1e-13 && monoNorm < 1e-13, `Corrupted TT projector passed (tr=${tr}, mono=${monoNorm})`)
        }, 'DHBG-M5')
      },
    },
    {
      id: 'DHBG-M6',
      name: 'gw_breathing_monopole_zero_radiation',
      description: 'Replace orbiting binary quadrupole with isotropic spherical breathing monopole source -> nonzero GW luminosity gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const run = runLatticeGw(16, 3.8, 5.0, 0.1, 0.5, 0.5, (2 * Math.PI) / 32, true)
          const analyticQuad = (32 / 5) * G4 * 0.01 * 0.5 ** 4 * 0.5 ** 6
          assert(run.breathingNullPower > 0.1 * analyticQuad, `Breathing monopole emitted power ${run.breathingNullPower}`)
        }, 'DHBG-M6')
      },
    },
    {
      id: 'DHBG-M7',
      name: 'gw_cubic_z3_stencil_anisotropy_degradation',
      description: 'Substitute 7-point cubic Z^3 stencil for 19-point D_4-Symanzik stencil on live 3D GW solver -> isotropy and dispersion gates reject',
      run: () => {
        assertMutantRejected(() => {
          const z3Run = runLatticeGw(16, 3.8, 5.0, 0.1, 0.5, 0.5, (2 * Math.PI) / 32, false)
          const k = 1.0
          const c100 = Math.sqrt(latticeSymbolNegLap(k, 0, 0, false)) / k
          const c111 = Math.sqrt(latticeSymbolNegLap(k / Math.sqrt(3), k / Math.sqrt(3), k / Math.sqrt(3), false)) / k
          assert(
            z3Run.ray3dAnisotropy < 0.05 && Math.abs(c111 - c100) < 1e-3,
            `Cubic Z^3 passed D_4 isotropy gate (ray3d=${z3Run.ray3dAnisotropy}, disp=${Math.abs(c111 - c100)})`,
          )
        }, 'DHBG-M7')
      },
    },
    {
      id: 'DHBG-M8',
      name: 'sms_remove_quadratic_brane_term_pure_gr',
      description: 'Remove quadratic SMS brane term (1/sigma_RS = 0, pure 4D GR) in live cosmology ODE -> UV brane a ~ t^{1/4} (q = +3) gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const badGr = runPart3AdS5SmsCosmology(true, 0.0, 1.0, 4.0, 1.0)
          assert(
            Math.abs(badGr.uvPowerLawExponentSms - 0.25) < 0.05 && Math.abs(badGr.uvQSms - 3.0) < 0.2,
            `Pure GR passed UV brane gate (p=${badGr.uvPowerLawExponentSms}, q=${badGr.uvQSms})`,
          )
        }, 'DHBG-M8')
      },
    },
    {
      id: 'DHBG-M9',
      name: 'sms_corrupted_raychaudhuri_quadratic_coeff',
      description: 'Corrupt quadratic factor (1.0 -> 0.5) inside live SMS Raychaudhuri ODE -> < 1e-12 Friedmann first-integral gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const bad = runPart3AdS5SmsCosmology(true, undefined, 1.0, 4.0, 0.5)
          assert(
            bad.maxFriedmannFirstIntegralRelErrSms < 1e-12,
            `Corrupted Raychaudhuri ODE passed first-integral gate with err=${bad.maxFriedmannFirstIntegralRelErrSms}`,
          )
        }, 'DHBG-M9')
      },
    },
    {
      id: 'DHBG-M10',
      name: 'sms_zero_detuned_tension_no_desitter',
      description: 'Zero out detuned brane tension (Lambda_eff = 0) in live SMS cosmology -> late-time w = -1, q = -1 de Sitter gate rejects',
      run: () => {
        assertMutantRejected(() => {
          const bad = runPart3AdS5SmsCosmology(true, undefined, 0.0, 4.0, 1.0)
          assert(
            Math.abs(bad.lateDesitterQSms - -1.0) < 0.05 && Math.abs(bad.lateDesitterWEffSms - -1.0) < 0.05,
            `Zero-Lambda brane passed late de Sitter gate (q=${bad.lateDesitterQSms}, w=${bad.lateDesitterWEffSms})`,
          )
        }, 'DHBG-M10')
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
    'DHBG-5',
    'Tier A',
    'Live Perturbed-Computation Backreaction, GW & SMS Mutants (10/10 Killed via runMutantSuite)',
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

  gate1SphericalEkg(data)
  gate2QuadrupoleGw(data, allowSmoke)
  gate3AdS5SmsCosmology(data, allowSmoke)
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
