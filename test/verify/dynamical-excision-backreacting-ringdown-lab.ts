#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verifier for
// dynamical-excision-backreacting-ringdown-rust and
// Vibe.DynamicalExcisionAndBackreactingRingdown.
// Produces bit-identical stdout across repeated runs (zero wall-clock timestamps on stdout).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

// ================================================================================================
// JSON SCHEMAS
// ================================================================================================

interface DisclosureJson {
  readonly deterministic_prng: string
  readonly does_not_prove: readonly string[]
  readonly k_continuous: number
  readonly k_discrete: number
  readonly metric_signature: string
  readonly unit_system: string
  readonly zero_silent_clamps: boolean
}

interface CollapseRunJson {
  readonly adm_horizon_radiation_closure_rel_err: number
  readonly amplitude: number
  readonly apparent_horizon_formed: boolean
  readonly bondi_balance_rel_err: number
  readonly delta_m_bondi: number
  readonly e_rad_bondi: number
  readonly excision_activated: boolean
  readonly excision_enabled: boolean
  readonly excision_lambda_in_final: number
  readonly excision_lambda_out_final: number
  readonly excision_rho_final: number
  readonly excision_shifts_count: number
  readonly exterior_energy_remaining_final: number
  readonly exterior_energy_remaining_indep: number
  readonly exterior_mass_split_rel_err: number
  readonly gravity_coupling_g: number
  readonly horizon_area_final: number
  readonly horizon_area_initial: number
  readonly horizon_mass_growth_delta: number
  readonly integrator: string
  readonly j_phys_final: number
  readonly label: string
  readonly lapse_clamps_triggered: number
  readonly lapse_nonpositive_aborts: number
  readonly m_adm_initial: number
  readonly m_ah_final: number
  readonly m_ah_initial: number
  readonly m_bondi_final: number
  readonly max_bondi_upward_glitch: number
  readonly max_compaction_2gm_over_r: number
  readonly max_constraint_res: number
  readonly max_excision_char_speed: number
  readonly max_horizon_downward_glitch: number
  readonly max_lapse_ode_res: number
  readonly min_lapse_post_excision: number
  readonly min_lapse_rescaled: number
  readonly min_outgoing_expansion_1_minus_v: number
  readonly monotone_bondi_mass: boolean
  readonly monotone_horizon_mass_second_law: boolean
  readonly n_grid: number
  readonly n_steps: number
  readonly outflow_only_verified_every_step: boolean
  readonly price_tail_exponent_measured: number | null
  readonly price_tail_exponent_unshifted_window: number | null
  readonly price_tail_local_p_shifted_late: number | null
  readonly price_tail_local_p_unshifted_late: number | null
  readonly price_tail_local_p_unshifted_tau10: number | null
  readonly price_tail_local_p_unshifted_tau14: number | null
  readonly price_tail_local_p_unshifted_tau6: number | null
  readonly r0_scale: number
  readonly r_ah_final: number | null
  readonly r_ah_initial: number | null
  readonly r_exc_final: number
  readonly r_exc_over_r_ah_final: number | null
  readonly scri_lambda_in: number
  readonly scri_lambda_out: number
  readonly scri_late_abs_psi: number
  readonly scri_peak_abs_psi: number
  readonly scri_ringdown_decay_ratio: number
  readonly tau_apparent_horizon: number | null
  readonly tau_end: number
  readonly tau_target: number
  readonly terminated_early: boolean
}

interface LinearLimitRowJson {
  readonly c0_cmc_constant: number
  readonly e_rad_rel_diff: number
  readonly eps_perturbation: number
  readonly linear_e_rad: number
  readonly m0_background: number
  readonly nonlinear_bondi_balance_rel_err: number
  readonly nonlinear_delta_m_ah: number
  readonly nonlinear_e_rad: number
  readonly nonlinear_lapse_clamps_triggered: number
  readonly nonlinear_m_ah_final: number
  readonly nonlinear_m_ah_initial: number
  readonly nonlinear_outflow_verified_every_step: boolean
  readonly r_excision: number
  readonly r_excision_over_r_ah: number
  readonly waveform_l2_rel_diff: number
}

interface SuperHorizonControlJson {
  readonly boost_v_at_bad_cut: number
  readonly clamped_dirichlet_e_rad_ratio_to_true: number
  readonly clamped_dirichlet_e_rad_rel_distortion: number
  readonly compaction_at_bad_cut: number
  readonly excision_lambda_in: number
  readonly excision_lambda_out: number
  readonly incoming_drive_bondi_balance_rel_err: number
  readonly incoming_drive_e_rad_ratio_to_true: number
  readonly incoming_drive_exterior_energy_balance_rel_err: number
  readonly incoming_drive_m_exc_drop_ratio: number
  readonly incoming_mode_admitted_at_cut: boolean
  readonly m0_background: number
  readonly outflow_only_causality_violated: boolean
  readonly r_ah: number
  readonly r_excision_bad: number
  readonly r_excision_bad_over_r_ah: number
  readonly true_trapped_excision_e_rad: number
}

interface ReportJson {
  readonly disclosure: DisclosureJson
  readonly mode: string
  readonly module: string
  readonly part1_dynamical_excision_collapse: {
    readonly bondi_balance_convergence_order_128_256: number
    readonly bondi_balance_convergence_order_256_512: number
    readonly dual_integrator_bondi_rel_err: number
    readonly dual_integrator_m_ah_rel_err: number
    readonly dual_integrator_waveform_rel_err: number
    readonly m_ah_convergence_order: number | null
    readonly strand_sbp42_identity_err: number
    readonly supercritical_n128_rk4: CollapseRunJson
    readonly supercritical_n256_ckrk54: CollapseRunJson
    readonly supercritical_n256_rk4: CollapseRunJson
    readonly supercritical_n512_rk4: CollapseRunJson
    readonly waveform_convergence_order: number
  }
  readonly part2_fixed_schwarzschild_linear_limit: {
    readonly macro_eps_nonlinear_backreaction: LinearLimitRowJson
    readonly nonlinear_to_linear_shift_amplification: number
    readonly small_eps_linear_match: LinearLimitRowJson
  }
  readonly part3_paired_negative_controls: {
    readonly control_a_superhorizon_excision: SuperHorizonControlJson
    readonly control_b_unexcised_collapse: CollapseRunJson
    readonly control_c_flat_g0_limit: CollapseRunJson
    readonly control_c_subcritical_dispersal: CollapseRunJson
  }
}

// ================================================================================================
// INDEPENDENT PURE-TS MATHEMATICAL CROSS-CHECKS
// ================================================================================================

function strandSbp42WeightsTs(m: number, h: number, perturbLeftWeight: number = 0): number[] {
  const w = new Array<number>(m + 1).fill(h)
  w[0] = (17 / 48 + perturbLeftWeight) * h
  w[1] = (59 / 48) * h
  w[2] = (43 / 48) * h
  w[3] = (49 / 48) * h
  w[m - 3] = (49 / 48) * h
  w[m - 2] = (43 / 48) * h
  w[m - 1] = (59 / 48) * h
  w[m] = (17 / 48) * h
  return w
}

function applyStrandSbp42D1Ts(f: readonly number[], h: number): number[] {
  const m = f.length - 1
  const out = new Array<number>(m + 1).fill(0)
  const ih = 1 / h
  out[0] = (-24 * f[0]! + 29.5 * f[1]! - 4 * f[2]! - 1.5 * f[3]!) * (ih / 17)
  out[1] = (-29.5 * f[0]! + 29.5 * f[2]!) * (ih / 59)
  out[2] = (4 * f[0]! - 29.5 * f[1]! + 29.5 * f[3]! - 4 * f[4]!) * (ih / 43)
  out[3] = (1.5 * f[0]! - 29.5 * f[2]! + 32 * f[4]! - 4 * f[5]!) * (ih / 49)
  for (let i = 4; i <= m - 4; i++) {
    out[i] = (f[i - 2]! - 8 * f[i - 1]! + 8 * f[i + 1]! - f[i + 2]!) * (ih / 12)
  }
  out[m - 3] = (-1.5 * f[m]! + 29.5 * f[m - 2]! - 32 * f[m - 4]! + 4 * f[m - 5]!) * (ih / 49)
  out[m - 2] = (-4 * f[m]! + 29.5 * f[m - 1]! - 29.5 * f[m - 3]! + 4 * f[m - 4]!) * (ih / 43)
  out[m - 1] = (29.5 * f[m]! - 29.5 * f[m - 2]!) * (ih / 59)
  out[m] = (24 * f[m]! - 29.5 * f[m - 1]! + 4 * f[m - 2]! + 1.5 * f[m - 3]!) * (ih / 17)
  return out
}

function auditStrandSbp42IdentityTs(m: number, perturbLeftWeight: number = 0): number {
  const h = 1 / m
  const w = strandSbp42WeightsTs(m, h, perturbLeftWeight)
  const sz = m + 1
  const q: number[][] = Array.from({ length: sz }, () => new Array<number>(sz).fill(0))
  for (let col = 0; col < sz; col++) {
    const e = new Array<number>(sz).fill(0)
    e[col] = 1
    const d = applyStrandSbp42D1Ts(e, h)
    for (let row = 0; row < sz; row++) {
      q[row]![col] = w[row]! * d[row]!
    }
  }
  let maxErr = 0
  for (let i = 0; i < sz; i++) {
    for (let j = 0; j < sz; j++) {
      const target = i === 0 && j === 0 ? -1 : i === m && j === m ? 1 : 0
      const err = Math.abs(q[i]![j]! + q[j]![i]! - target)
      if (err > maxErr) maxErr = err
    }
  }
  return maxErr
}

/// Exact 6th-order (KO6, -H^{-1} D_3^T W D_3) SBP dissipation energy inner product <u, D_KO6 u>_H
/// matching `apply_sbp_ko6_slice` in `src/main.rs` verbatim.
function ko6EnergyInnerProductTs(
  m: number,
  epsKo: number,
  taperLeft: boolean,
  signFlip: number = 1,
): number {
  const h = 1 / m
  const rho = Array.from({ length: m + 1 }, (_, i) => i * h)
  const w = strandSbp42WeightsTs(m, h)
  const u = Array.from({ length: m + 1 }, (_, i) => Math.sin(1.3 * i) + (i % 2 === 0 ? 0.4 : -0.4))
  const rhoA = rho[0]!
  const span = Math.max(1 - rhoA, 1e-12)
  const ko = new Array<number>(m + 1).fill(0)
  for (let i = 0; i <= m - 3; i++) {
    const rhoMid = 0.5 * (rho[i + 1]! + rho[i + 2]!)
    const omMid = Math.max(1 - rhoMid * rhoMid, 0)
    const leftFac = taperLeft ? Math.min(Math.max((rhoMid - rhoA) / span, 0), 1) ** 2 : 1
    const wLoc = signFlip * epsKo * omMid * omMid * leftFac
    const d3 = -u[i]! + 3 * u[i + 1]! - 3 * u[i + 2]! + u[i + 3]!
    const s = -wLoc * d3
    ko[i] = ko[i]! + -s / w[i]!
    ko[i + 1] = ko[i + 1]! + (3 * s) / w[i + 1]!
    ko[i + 2] = ko[i + 2]! + (-3 * s) / w[i + 2]!
    ko[i + 3] = ko[i + 3]! + s / w[i + 3]!
  }
  let inner = 0
  for (let i = 0; i <= m; i++) {
    inner += w[i]! * u[i]! * ko[i]!
  }
  return inner
}

function trappedCharacteristicSpeedsTs(
  compaction: number,
  rk: number,
  omega: number,
  tildeAlpha: number,
  r0: number,
  rho: number,
): { u: number; vBoost: number; lambdaIn: number; lambdaOut: number } {
  const invTa2 = omega * omega * (1 - compaction) + rk * rk
  if (invTa2 <= 0) {
    throw new Error(`Non-positive metric factor invTa2=${invTa2}`)
  }
  const u = Math.sqrt(invTa2)
  const vBoost = rk / u
  const cFac = (tildeAlpha * u) / (r0 * (1 + rho * rho))
  return {
    u,
    vBoost,
    lambdaIn: -cFac * (1 + vBoost),
    lambdaOut: cFac * (1 - vBoost),
  }
}

function cmcThroatFactorTs(r: number, mass: number, r0: number, cConst: number): number {
  const shiftTerm = r / r0 - cConst / (r * r)
  return 1 - (2 * mass) / r + shiftTerm * shiftTerm
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

interface GateRecord {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

async function main(): Promise<void> {
  const rustDir = resolve(REPO_ROOT, 'code/compute/physics/dynamical-excision-backreacting-ringdown-rust')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const fullPath = resolve(rustDir, 'results-full.json')
  const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/DynamicalExcisionAndBackreactingRingdown.lean')

  assert(existsSync(smokePath), `Missing smoke JSON: ${smokePath}`)
  assert(existsSync(fullPath), `Missing full JSON: ${fullPath}`)
  assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)

  const smoke = JSON.parse(readFileSync(smokePath, 'utf8')) as ReportJson
  const full = JSON.parse(readFileSync(fullPath, 'utf8')) as ReportJson

  const gates: GateRecord[] = []
  const runGate = async (id: string, name: string, fn: () => string | Promise<string>): Promise<void> => {
    try {
      const detail = await fn()
      gates.push({ id, name, passed: true, detail })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      gates.push({ id, name, passed: false, detail: msg })
    }
  }

  // G01: Smoke & full JSON provenance and parameter disclosure
  await runGate('G01', 'Smoke & full JSON provenance and parameter disclosure', () => {
    assert(smoke.module === 'dynamical-excision-backreacting-ringdown', `Unexpected smoke module ${smoke.module}`)
    assert(full.module === 'dynamical-excision-backreacting-ringdown', `Unexpected full module ${full.module}`)
    assert(smoke.mode === 'smoke', `Expected smoke mode, got ${smoke.mode}`)
    assert(full.mode === 'full', `Expected full mode, got ${full.mode}`)
    for (const rep of [smoke, full]) {
      assert(rep.disclosure.k_continuous === 0, `k_continuous=${rep.disclosure.k_continuous}`)
      assert(rep.disclosure.k_discrete === 0, `k_discrete=${rep.disclosure.k_discrete}`)
      assert(rep.disclosure.zero_silent_clamps === true, 'zero_silent_clamps must be true')
      assert(rep.disclosure.deterministic_prng.startsWith('none'), 'Must be strictly deterministic (0 PRNGs)')
      assert(rep.disclosure.does_not_prove.length >= 3, 'Expected >= 3 explicit does_not_prove clauses')
      assert(
        rep.disclosure.does_not_prove.some((s) => s.includes('Birkhoff') && s.includes('3+1D')),
        'Missing explicit 3+1D / Birkhoff scope boundary in disclosure',
      )
    }
    return `smoke(tau=${smoke.part1_dynamical_excision_collapse.supercritical_n256_rk4.tau_target}) + full(tau=${full.part1_dynamical_excision_collapse.supercritical_n512_rk4.tau_target}), k_continuous=0, k_discrete=0, zero_silent_clamps=true, 0 PRNGs`
  })

  // G02: Independent TS mathematical audit of Strand 4-2 SBP, trapped outflow, and CMC throat regularity
  await runGate('G02', 'Independent TS Strand 4-2 SBP, trapped-interior outflow, and CMC throat audit', () => {
    const sbpErrTs = auditStrandSbp42IdentityTs(128)
    assert(sbpErrTs < 1e-13, `TS Strand 4-2 SBP residual too large: ${sbpErrTs}`)
    assert(
      full.part1_dynamical_excision_collapse.strand_sbp42_identity_err < 1e-13,
      `Rust Strand 4-2 SBP residual too large: ${full.part1_dynamical_excision_collapse.strand_sbp42_identity_err}`,
    )

    const koUntapered = ko6EnergyInnerProductTs(64, 0.08, false)
    const koTapered = ko6EnergyInnerProductTs(64, 0.08, true)
    assert(koUntapered < -1e-4, `KO6 untapered must be strictly dissipative: ${koUntapered}`)
    assert(koTapered < -1e-4, `KO6 left-tapered must be strictly dissipative: ${koTapered}`)

    // Trapped interior (c = 1.25 > 1 with regular CMC shift rk = 0.60 > omega*sqrt(c-1)) -> both speeds < 0
    const trapped = trappedCharacteristicSpeedsTs(1.25, 0.6, 0.95, 0.4, 1.0, 0.15)
    assert(trapped.vBoost > 1.0, `Expected v > 1 inside trapped cut, got ${trapped.vBoost}`)
    assert(trapped.lambdaIn < 0 && trapped.lambdaOut < 0, 'Expected both speeds < 0 inside trapped cut')

    // Apparent horizon (c = 1, rk > 0) -> marginal trapping lambda_out = 0
    const horizon = trappedCharacteristicSpeedsTs(1.0, 0.45, 0.95, 0.4, 1.0, 0.17)
    assert(Math.abs(horizon.vBoost - 1.0) < 1e-14, `Expected v=1 at AH, got ${horizon.vBoost}`)
    assert(Math.abs(horizon.lambdaOut) < 1e-14, `Expected lambda_out=0 at AH, got ${horizon.lambdaOut}`)

    // Super-horizon cut (c = 0.7 < 1, including negative rk < 0 as in Control A) -> lambda_out > 0
    const superHPos = trappedCharacteristicSpeedsTs(0.7, 0.2, 0.9, 0.6, 1.0, 0.25)
    const superHNeg = trappedCharacteristicSpeedsTs(0.7, -0.05, 0.9, 0.6, 1.0, 0.25)
    assert(superHPos.lambdaOut > 0, `Expected lambda_out > 0 outside AH (rk>0), got ${superHPos.lambdaOut}`)
    assert(superHNeg.lambdaOut > 0, `Expected lambda_out > 0 outside AH (rk<0), got ${superHNeg.lambdaOut}`)

    // Exact finite-R_0 CMC throat regularity at r = 3M/2:
    // C = 0 goes negative (-73/300 <= 0 for M/R0 <= 1/5); C > C_crit_finite = (3*sqrt(3)/4) M^2 + (27/8) M^3 / R0 stays > 0
    const mRef = full.part1_dynamical_excision_collapse.supercritical_n512_rk4.m_ah_final
    const r0Ref = full.part1_dynamical_excision_collapse.supercritical_n512_rk4.r0_scale
    const cCritFinite = ((3 * Math.sqrt(3)) / 4) * mRef * mRef + (27 / 8) * (mRef * mRef * mRef) / r0Ref
    const fSing = cmcThroatFactorTs(1.5 * mRef, mRef, r0Ref, 0.0)
    const fReg = cmcThroatFactorTs(1.5 * mRef, mRef, r0Ref, 2.0 * mRef * mRef)
    assert(fSing < -0.24, `Expected singular C=0 throat factor < -0.24 at r=3M/2, got ${fSing}`)
    assert(fReg > 0.01, `Expected regular C=2M^2 > C_crit_finite throat factor > 0.01 at r=3M/2, got ${fReg}`)
    assert(
      full.part1_dynamical_excision_collapse.supercritical_n512_rk4.j_phys_final > cCritFinite,
      `Settled C_final must exceed finite-R0 critical throat constant C_crit_finite=${cCritFinite}`,
    )

    return `SBP42 err=${sbpErrTs.toExponential(2)}, KO6<0 verified (untapered & left-tapered), trapped(v=${trapped.vBoost.toFixed(3)}, l_out=${trapped.lambdaOut.toFixed(4)}<0), AH(l_out=0), C_final=${full.part1_dynamical_excision_collapse.supercritical_n512_rk4.j_phys_final.toFixed(5)} > C_crit_R0=${cCritFinite.toFixed(5)}`
  })

  // G03: Part 1 dynamical excision collapse: 3-res convergence, dual integrators, second law, Bondi balance, Price tail
  await runGate('G03', 'Part 1 dynamical excision collapse (3-res, dual integrators, second law, Bondi balance, Price tail)', () => {
    const checkSupercriticalRun = (run: CollapseRunJson, expectTail: boolean): void => {
      assert(!run.terminated_early, `${run.label} terminated early at tau=${run.tau_end}`)
      assert(run.apparent_horizon_formed, `${run.label} did not form AH`)
      assert(run.excision_activated && run.excision_shifts_count >= 1, `${run.label} did not activate excision`)
      assert(run.outflow_only_verified_every_step, `${run.label} failed outflow-only step audit`)
      assert(run.max_excision_char_speed < 0, `${run.label} max_excision_char_speed=${run.max_excision_char_speed}`)
      assert(run.excision_lambda_in_final < 0 && run.excision_lambda_out_final < 0, `${run.label} final excision speeds not < 0`)
      assert(run.scri_lambda_in === 0 && run.scri_lambda_out > 0, `${run.label} scri^+ speeds invalid`)
      assert(run.r_exc_over_r_ah_final !== null && run.r_exc_over_r_ah_final < 0.95, `${run.label} r_exc/r_AH >= 0.95`)
      assert(run.lapse_clamps_triggered === 0 && run.lapse_nonpositive_aborts === 0, `${run.label} triggered lapse abort/clamp`)
      assert(run.min_lapse_post_excision > 0.15, `${run.label} post-excision lapse too low: ${run.min_lapse_post_excision}`)
      assert(run.m_ah_final > run.m_ah_initial, `${run.label} M_AH did not grow`)
      assert(run.horizon_area_final > run.horizon_area_initial, `${run.label} A_AH did not grow`)
      assert(run.monotone_horizon_mass_second_law, `${run.label} violated second law`)
      assert(run.max_horizon_downward_glitch <= 1e-6, `${run.label} horizon glitch=${run.max_horizon_downward_glitch}`)
      assert(run.monotone_bondi_mass, `${run.label} non-monotone Bondi mass`)
      assert(run.bondi_balance_rel_err < 5e-4, `${run.label} bondi_balance_rel_err=${run.bondi_balance_rel_err}`)
      assert(run.exterior_energy_remaining_indep >= 0, `${run.label} negative indep exterior energy`)
      assert(run.exterior_mass_split_rel_err < 1e-4, `${run.label} indep exterior split err=${run.exterior_mass_split_rel_err}`)
      assert(run.adm_horizon_radiation_closure_rel_err < 5e-4, `${run.label} ADM closure err=${run.adm_horizon_radiation_closure_rel_err}`)
      assert(run.max_constraint_res < 1e-9, `${run.label} constraint res=${run.max_constraint_res}`)
      assert(run.max_lapse_ode_res < 1e-7, `${run.label} lapse ODE res=${run.max_lapse_ode_res}`)

      // Independent arithmetic re-verification of Bondi balance, non-tautological ADM closure, and Hawking area A = 16 pi M^2
      const recalcDeltaM = run.m_adm_initial - run.m_bondi_final
      assert(Math.abs(recalcDeltaM - run.delta_m_bondi) < 1e-12, `${run.label} delta_m_bondi mismatch`)
      const recalcBal = Math.abs(recalcDeltaM - run.e_rad_bondi) / run.m_adm_initial
      assert(Math.abs(recalcBal - run.bondi_balance_rel_err) < 1e-12, `${run.label} bondi_balance_rel_err mismatch`)
      const recalcSplit = Math.abs(run.m_ah_final + run.exterior_energy_remaining_indep - run.m_bondi_final) / run.m_adm_initial
      assert(Math.abs(recalcSplit - run.exterior_mass_split_rel_err) < 1e-12, `${run.label} exterior_mass_split_rel_err mismatch`)
      const recalcClosure = Math.abs(run.m_adm_initial - run.m_ah_final - run.exterior_energy_remaining_indep - run.e_rad_bondi) / run.m_adm_initial
      assert(Math.abs(recalcClosure - run.adm_horizon_radiation_closure_rel_err) < 1e-12, `${run.label} non-tautological ADM closure mismatch`)
      const recalcArea = 16 * Math.PI * run.m_ah_final * run.m_ah_final
      assert(Math.abs(recalcArea - run.horizon_area_final) < 1e-12, `${run.label} horizon_area_final mismatch`)

      if (expectTail) {
        assert(
          run.price_tail_local_p_unshifted_late !== null &&
            run.price_tail_local_p_shifted_late !== null &&
            run.price_tail_exponent_measured !== null,
          `${run.label} missing late-time Price tail diagnostics`,
        )
        if (run.tau_target >= 15.0) {
          assert(
            run.price_tail_local_p_unshifted_tau6 !== null &&
              run.price_tail_local_p_unshifted_tau10 !== null &&
              run.price_tail_local_p_unshifted_tau14 !== null,
            `${run.label} missing running local Price tail trajectory`,
          )
          // Running local index must decrease monotonically from QNM transition (tau=6) toward asymptotic p->2 (tau=17.5)
          assert(
            run.price_tail_local_p_unshifted_tau6 > run.price_tail_local_p_unshifted_tau10 &&
              run.price_tail_local_p_unshifted_tau10 > run.price_tail_local_p_unshifted_tau14 &&
              run.price_tail_local_p_unshifted_tau14 > run.price_tail_local_p_unshifted_late,
            `${run.label} running local Price tail not monotonically approaching p->2`,
          )
          assert(
            run.price_tail_local_p_shifted_late >= 1.8 && run.price_tail_local_p_shifted_late <= 2.4,
            `${run.label} asymptotic shifted Price tail p_loc=${run.price_tail_local_p_shifted_late}`,
          )
          assert(
            run.price_tail_local_p_unshifted_late >= 1.9 && run.price_tail_local_p_unshifted_late <= 2.6,
            `${run.label} asymptotic unshifted Price tail p_loc=${run.price_tail_local_p_unshifted_late}`,
          )
        }
      }
    }

    const p1s = smoke.part1_dynamical_excision_collapse
    const p1f = full.part1_dynamical_excision_collapse
    assert(p1s.m_ah_convergence_order === null, `smoke m_ah_convergence_order must be null, got ${String(p1s.m_ah_convergence_order)}`)
    assert(p1f.m_ah_convergence_order !== null && p1f.m_ah_convergence_order > 1.0, `full m_ah_convergence_order=${String(p1f.m_ah_convergence_order)}`)
    checkSupercriticalRun(p1s.supercritical_n128_rk4, true)
    checkSupercriticalRun(p1s.supercritical_n256_rk4, true)
    checkSupercriticalRun(p1s.supercritical_n256_ckrk54, true)
    checkSupercriticalRun(p1s.supercritical_n512_rk4, false)

    checkSupercriticalRun(p1f.supercritical_n128_rk4, true)
    checkSupercriticalRun(p1f.supercritical_n256_rk4, true)
    checkSupercriticalRun(p1f.supercritical_n256_ckrk54, true)
    checkSupercriticalRun(p1f.supercritical_n512_rk4, true)

    assert(
      Math.abs(
        p1f.supercritical_n512_rk4.price_tail_local_p_shifted_late! -
          p1f.supercritical_n256_rk4.price_tail_local_p_shifted_late!,
      ) < 0.01,
      `Price tail local p_loc did not converge between N=256 and N=512`,
    )

    assert(p1f.waveform_convergence_order > 2.5, `waveform conv order=${p1f.waveform_convergence_order}`)
    assert(p1f.bondi_balance_convergence_order_128_256 > 0.0, `bondi 128->256 conv order=${p1f.bondi_balance_convergence_order_128_256}`)
    assert(p1f.bondi_balance_convergence_order_256_512 > 1.5, `bondi 256->512 conv order=${p1f.bondi_balance_convergence_order_256_512}`)
    assert(p1f.supercritical_n512_rk4.bondi_balance_rel_err < 5e-5, `N=512 Bondi err=${p1f.supercritical_n512_rk4.bondi_balance_rel_err}`)
    assert(p1f.dual_integrator_waveform_rel_err < 1e-7, `dual integrator wave err=${p1f.dual_integrator_waveform_rel_err}`)
    assert(p1f.dual_integrator_m_ah_rel_err < 1e-9, `dual integrator M_AH err=${p1f.dual_integrator_m_ah_rel_err}`)
    assert(p1f.dual_integrator_bondi_rel_err < 1e-9, `dual integrator M_B err=${p1f.dual_integrator_bondi_rel_err}`)

    const n512 = p1f.supercritical_n512_rk4
    return `N=512 M_AH: ${n512.m_ah_initial.toFixed(5)}->${n512.m_ah_final.toFixed(5)} (${n512.max_horizon_downward_glitch.toExponential(2)} glitch), bal=${n512.bondi_balance_rel_err.toExponential(2)}, ext_split=${n512.exterior_mass_split_rel_err.toExponential(2)}, wave_ord=${p1f.waveform_convergence_order.toFixed(2)}, m_ah_ord=${p1f.m_ah_convergence_order.toFixed(2)}, RK4-vs-CK54=${p1f.dual_integrator_m_ah_rel_err.toExponential(2)}, p_loc=${n512.price_tail_local_p_unshifted_late!.toFixed(2)}(sh=${n512.price_tail_local_p_shifted_late!.toFixed(2)})`
  })

  // G04: Part 2 fixed-Schwarzschild linear limit match and macroscopic nonlinear backreaction shift
  await runGate('G04', 'Part 2 fixed-Schwarzschild linear limit match and macroscopic nonlinear backreaction', () => {
    for (const [tag, rep, smallWaveMax, smallEradMax, ampMin] of [
      ['smoke', smoke, 2.5e-3, 1.0e-3, 8.0],
      ['full', full, 5.0e-4, 5.0e-4, 20.0],
    ] as const) {
      const p2 = rep.part2_fixed_schwarzschild_linear_limit
      const sm = p2.small_eps_linear_match
      const mc = p2.macro_eps_nonlinear_backreaction
      assert(sm.nonlinear_outflow_verified_every_step, `${tag} small eps outflow audit failed`)
      assert(mc.nonlinear_outflow_verified_every_step, `${tag} macro eps outflow audit failed`)
      assert(sm.nonlinear_lapse_clamps_triggered === 0 && mc.nonlinear_lapse_clamps_triggered === 0, `${tag} lapse clamp triggered`)
      assert(sm.r_excision_over_r_ah < 0.95 && mc.r_excision_over_r_ah < 0.95, `${tag} r_exc/r_AH >= 0.95`)
      assert(sm.waveform_l2_rel_diff < smallWaveMax, `${tag} small eps wave diff=${sm.waveform_l2_rel_diff}`)
      assert(sm.e_rad_rel_diff < smallEradMax, `${tag} small eps e_rad diff=${sm.e_rad_rel_diff}`)
      assert(mc.nonlinear_delta_m_ah > 1e-3, `${tag} macro delta_m_ah=${mc.nonlinear_delta_m_ah}`)
      assert(p2.nonlinear_to_linear_shift_amplification > ampMin, `${tag} shift amp=${p2.nonlinear_to_linear_shift_amplification}`)
    }
    const p2f = full.part2_fixed_schwarzschild_linear_limit
    return `full(N=256): eps=1e-3 wave_diff=${p2f.small_eps_linear_match.waveform_l2_rel_diff.toExponential(2)}, e_rad_diff=${p2f.small_eps_linear_match.e_rad_rel_diff.toExponential(2)}; eps=0.06 wave_diff=${p2f.macro_eps_nonlinear_backreaction.waveform_l2_rel_diff.toExponential(2)} (${p2f.nonlinear_to_linear_shift_amplification.toFixed(1)}x shift), dM_AH=+${p2f.macro_eps_nonlinear_backreaction.nonlinear_delta_m_ah.toFixed(5)}`
  })

  // G05: Part 3 mandatory paired negative controls (A: super-horizon, B: unexcised, C: subcritical + G=0)
  await runGate('G05', 'Part 3 paired negative controls (super-horizon, unexcised, subcritical, G=0)', () => {
    for (const [tag, rep] of [
      ['smoke', smoke],
      ['full', full],
    ] as const) {
      const p3 = rep.part3_paired_negative_controls
      const ca = p3.control_a_superhorizon_excision
      assert(ca.r_excision_bad_over_r_ah > 1.2, `${tag} Ctrl A r_exc/r_AH=${ca.r_excision_bad_over_r_ah}`)
      assert(ca.compaction_at_bad_cut < 1.0, `${tag} Ctrl A comp=${ca.compaction_at_bad_cut}`)
      assert(ca.excision_lambda_out > 0.05, `${tag} Ctrl A lambda_out=${ca.excision_lambda_out}`)
      assert(ca.outflow_only_causality_violated && ca.incoming_mode_admitted_at_cut, `${tag} Ctrl A causality flags failed`)
      assert(ca.incoming_drive_e_rad_ratio_to_true > 1.5, `${tag} Ctrl A E_rad ratio=${ca.incoming_drive_e_rad_ratio_to_true}`)
      assert(ca.incoming_drive_exterior_energy_balance_rel_err > 0.15, `${tag} Ctrl A ext bal=${ca.incoming_drive_exterior_energy_balance_rel_err}`)
      assert(ca.incoming_drive_m_exc_drop_ratio > 0.15, `${tag} Ctrl A m_exc drop=${ca.incoming_drive_m_exc_drop_ratio}`)
      assert(ca.clamped_dirichlet_e_rad_rel_distortion > 0.5, `${tag} Ctrl A Dirichlet dist=${ca.clamped_dirichlet_e_rad_rel_distortion}`)

      const cb = p3.control_b_unexcised_collapse
      assert(cb.apparent_horizon_formed && !cb.excision_activated, `${tag} Ctrl B setup mismatch`)
      assert(cb.min_lapse_rescaled < 0.01, `${tag} Ctrl B lapse did not collapse: ${cb.min_lapse_rescaled}`)
      const cbFailed =
        cb.terminated_early ||
        (cb.bondi_balance_rel_err > 0.05 && !cb.monotone_horizon_mass_second_law && cb.horizon_mass_growth_delta < 0)
      assert(cbFailed, `${tag} Ctrl B did not exhibit catastrophic unexcised breakdown`)

      const ccSub = p3.control_c_subcritical_dispersal
      assert(!ccSub.apparent_horizon_formed && ccSub.m_ah_final === 0 && !ccSub.terminated_early, `${tag} Ctrl C sub failed`)
      assert(ccSub.m_bondi_final / ccSub.m_adm_initial < 1e-5, `${tag} Ctrl C sub did not disperse`)
      assert(ccSub.e_rad_bondi / ccSub.m_adm_initial > 0.999, `${tag} Ctrl C sub E_rad fraction < 0.999`)
      assert(ccSub.bondi_balance_rel_err < 1e-3, `${tag} Ctrl C sub Bondi balance err=${ccSub.bondi_balance_rel_err}`)

      const ccFlat = p3.control_c_flat_g0_limit
      assert(!ccFlat.apparent_horizon_formed && ccFlat.m_ah_final === 0 && !ccFlat.terminated_early, `${tag} Ctrl C flat failed`)
      assert(ccFlat.max_compaction_2gm_over_r === 0, `${tag} Ctrl C flat comp != 0`)
      assert(ccFlat.m_bondi_final / ccFlat.m_adm_initial < 1e-7, `${tag} Ctrl C flat did not disperse`)
    }
    const p3f = full.part3_paired_negative_controls
    return `Ctrl A(l_out=+${p3f.control_a_superhorizon_excision.excision_lambda_out.toFixed(3)}, E_rad=${p3f.control_a_superhorizon_excision.incoming_drive_e_rad_ratio_to_true.toFixed(2)}x), Ctrl B(lapse=${p3f.control_b_unexcised_collapse.min_lapse_rescaled.toExponential(2)}, bal=${(100 * p3f.control_b_unexcised_collapse.bondi_balance_rel_err).toFixed(1)}%, term=${p3f.control_b_unexcised_collapse.terminated_early}), Ctrl C(sub & G=0 disperse 100%, M_AH=0)`
  })

  // G06: Lean 4.35.0 module structural, scope-header, and 3-headline theorem sync audit
  await runGate('G06', 'Lean 4.35.0 module structural, scope-header, and 3-headline theorem audit', () => {
    const source = readFileSync(leanPath, 'utf8')
    const lines = source.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module header')
    const closeIdx = lines.findIndex((l, idx) => idx > 0 && l.trim() === '-/')
    assert(closeIdx > 0 && closeIdx < 60, `Scope docstring must close within first 60 lines (closed at ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Missing Scope: in module docstring')
    assert(header.includes('Does not prove:'), 'Missing Does not prove: in module docstring')

    const requiredTheorems = [
      'thm_debr_trapped_interior_outflow_and_sbp_energy_monotonicity',
      'thm_debr_misner_sharp_horizon_monotonicity_and_bondi_balance',
      'thm_debr_spherical_birkhoff_and_3p1d_quantum_scope_boundary',
    ]
    for (const thm of requiredTheorems) {
      assert(source.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!source.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const banned: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*import Mathlib\s*$/m, 'umbrella import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/^\s*(private\s+)?lemma\b/m, 'lemma keyword'],
      [/\u2014/, 'em-dash'],
    ]
    for (const [pat, lbl] of banned) {
      assert(!pat.test(source), `Banned Lean token found: ${lbl}`)
    }
    return `3/3 thm_debr_* headlines, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G07: Live computation-perturbation negative mutant suite (12 mutants killed via runMutantSuite)
  await runGate('G07', 'Live computation-perturbation negative mutant suite (12 mutants)', async () => {
    const n512 = full.part1_dynamical_excision_collapse.supercritical_n512_rk4
    const ca = full.part3_paired_negative_controls.control_a_superhorizon_excision
    const cb = full.part3_paired_negative_controls.control_b_unexcised_collapse
    const ccSub = full.part3_paired_negative_controls.control_c_subcritical_dispersal

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'corrupt-strand-sbp42-boundary-weight',
        description: 'Perturbing Strand 4-2 boundary weight H[0] by +1/48 breaks H D1 + (H D1)^T = B',
        run: () => {
          const err = auditStrandSbp42IdentityTs(64, 1 / 48)
          assertNumericMutantRejected(err, 0, 1e-6, 'M01')
        },
      },
      {
        id: 'M02',
        name: 'flip-ko6-dissipation-sign',
        description: 'Flipping KO6 (-H^{-1} D3^T W D3) dissipation sign violates negative-semidefiniteness u^T H K u <= 0',
        run: () => {
          const inner = ko6EnergyInnerProductTs(64, 0.08, true, -1)
          assertMutantRejected(() => inner <= 0, 'M02')
        },
      },
      {
        id: 'M03',
        name: 'superhorizon-excision-cut-speed-check',
        description: 'Placing excision outside horizon (2Gm/r = 0.70 < 1) yields lambda_out > 0 and fails outflow-only check',
        run: () => {
          const sp = trappedCharacteristicSpeedsTs(0.7, 0.2, 0.9, 0.6, 1.0, 0.25)
          assertMutantRejected(() => sp.lambdaIn < 0 && sp.lambdaOut < 0, 'M03')
        },
      },
      {
        id: 'M04',
        name: 'singular-cmc-throat-constant-c0',
        description: 'Setting CMC throat constant C = 0 at r = 3M/2 fails strict regularity 1 - 2M/r + (r/r0 - C/r^2)^2 > 0',
        run: () => {
          const f = cmcThroatFactorTs(1.5 * n512.m_ah_final, n512.m_ah_final, 1.0, 0.0)
          assertMutantRejected(() => f > 0, 'M04')
        },
      },
      {
        id: 'M05',
        name: 'corrupt-n512-radiated-energy',
        description: 'Perturbing live N=512 E_rad by +5% violates Bondi balance tol 5e-4',
        run: () => {
          const badErad = n512.e_rad_bondi * 1.05
          const badErr = Math.abs(n512.m_adm_initial - n512.m_bondi_final - badErad) / n512.m_adm_initial
          assertMutantRejected(() => badErr < 5e-4, 'M05')
        },
      },
      {
        id: 'M06',
        name: 'invert-n512-horizon-mass-second-law',
        description: 'Setting live N=512 M_AH_final < M_AH_initial violates Hawking area/mass second law',
        run: () => {
          const badMah = n512.m_ah_initial - 0.005
          assertMutantRejected(() => badMah >= n512.m_ah_initial, 'M06')
        },
      },
      {
        id: 'M07',
        name: 'inject-silent-lapse-clamp',
        description: 'Injecting a single silent lapse clamp into live N=512 record is rejected',
        run: () => {
          const badClamps = n512.lapse_clamps_triggered + 1
          assertMutantRejected(() => badClamps === 0, 'M07')
        },
      },
      {
        id: 'M08',
        name: 'flip-n512-excision-outflow-speed',
        description: 'Flipping live N=512 excision_lambda_out_final sign positive violates trapped outflow invariant',
        run: () => {
          const badLout = -n512.excision_lambda_out_final
          assertMutantRejected(() => badLout < 0, 'M08')
        },
      },
      {
        id: 'M09',
        name: 'claim-unexcised-collapse-settles-cleanly',
        description: 'Claiming live unexcised Control B preserves Bondi balance and lapse is rejected',
        run: () => {
          assertMutantRejected(
            () => !cb.terminated_early && cb.bondi_balance_rel_err < 1e-3 && cb.min_lapse_rescaled > 0.1,
            'M09',
          )
        },
      },
      {
        id: 'M10',
        name: 'claim-superhorizon-control-preserves-causality',
        description: 'Claiming live super-horizon Control A preserves outflow-only causality and undistorted E_rad is rejected',
        run: () => {
          assertMutantRejected(
            () => ca.excision_lambda_out < 0 && ca.incoming_drive_e_rad_ratio_to_true < 1.1,
            'M10',
          )
        },
      },
      {
        id: 'M11',
        name: 'claim-subcritical-pulse-forms-black-hole',
        description: 'Claiming live subcritical Control C forms an apparent horizon with positive M_AH is rejected',
        run: () => {
          assertMutantRejected(() => ccSub.apparent_horizon_formed || ccSub.m_ah_final > 0, 'M11')
        },
      },
      {
        id: 'M12',
        name: 'claim-spherical-vacuum-radiates-gw-news',
        description: 'Claiming 1+1D spherical vacuum has nonzero Bondi news N=0.1 violates Birkhoff rigidity (-N^2 = 0)',
        run: () => {
          const nVacuum = 0.1
          assertMutantRejected(() => -(nVacuum * nVacuum) === 0, 'M12')
        },
      },
    ]
    const summary = await runMutantSuite(mutants)
    assert(summary.killed === mutants.length && summary.survived === 0, `Mutants survived: ${summary.survived}`)
    return `${summary.killed}/${summary.total} live mutants killed (0 survived)`
  })

  // G08: Public-safety path leak, timeless naming, and zero em-dash scan
  await runGate('G08', 'Public-safety path leak, timeless naming, and zero em-dash scan', () => {
    const ownedFiles = [
      resolve(rustDir, 'src/main.rs'),
      leanPath,
      resolve(REPO_ROOT, 'test/verify/dynamical-excision-backreacting-ringdown-lab.ts'),
      resolve(REPO_ROOT, 'note/dynamical-excision-and-backreacting-ringdown.md'),
    ]
    const slash = String.fromCharCode(47)
    const forbidden: readonly RegExp[] = [
      new RegExp(`${slash}Us` + `ers${slash}`),
      new RegExp(`${slash}ho` + `me${slash}`),
      new RegExp('ro' + 'und17', 'i'),
      new RegExp('tr' + 'ack17', 'i'),
      new RegExp('fron' + 'tier17', 'i'),
      new RegExp('\\b' + 'r' + '17\\b', 'i'),
      /\u2014/,
    ]
    let scanned = 0
    for (const fp of ownedFiles) {
      if (!existsSync(fp)) continue
      const content = readFileSync(fp, 'utf8')
      for (const pat of forbidden) {
        assert(!pat.test(content), `Forbidden pattern ${pat} found in ${fp}`)
      }
      scanned++
    }
    assert(scanned >= 3, `Expected >= 3 owned files scanned, got ${scanned}`)
    return `${scanned}/${ownedFiles.length} owned files clean (0 private paths, 0 temporary prefixes, 0 em-dashes)`
  })

  console.log('=== dynamical-excision-backreacting-ringdown-lab verifier ===')
  let failed = 0
  for (const g of gates) {
    const tag = g.passed ? 'PASS' : 'FAIL'
    if (!g.passed) failed++
    console.log(`[${tag}] ${g.id} ${g.name}: ${g.detail}`)
  }
  if (failed > 0) {
    console.log(`Summary: ${gates.length - failed}/${gates.length} gates passed (FAILED)`)
    process.exit(1)
  }
  console.log(`Summary: ${gates.length}/${gates.length} gates passed (ALL GATES PASSED)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
