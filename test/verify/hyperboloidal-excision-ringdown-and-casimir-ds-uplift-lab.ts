// =================================================================================================
// EXECUTABLE VERIFIER: HYPERBOLOIDAL TRAPPED-INTERIOR EXCISION RINGDOWN, CURVED MULTI-VERTEX
// LORENTZIAN D_4 REGGE MULTI-SHEET THIMBLES WITH COUPLED DELTA_FP, AND WARPED {3,3,3,4,3}
// CASIMIR DE SITTER UPLIFT WITH KK-HESSIAN WARP-CONSTRAINT RELAXATION
// =================================================================================================
//
// Run directly:
//   npx tsx test/verify/hyperboloidal-excision-ringdown-and-casimir-ds-uplift-lab.ts
// =================================================================================================

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  MutantCase,
  runMutantSuite,
} from '../../code/verify/mutant'

interface ExcisionResolutionRow {
  label: string
  n_grid: number
  integrator: string
  ell_mode: number
  sigma_excision: number
  r_excision_over_m: number
  delta_tau_over_m: number
  n_steps: number
  min_lapse_rescaled: number
  lapse_clamps_triggered: number
  excision_lambda_in: number
  excision_lambda_out: number
  max_excision_char_speed: number
  outflow_only_verified_every_step: boolean
  scri_lambda_in: number
  scri_lambda_out: number
  m_bh_initial: number
  m_bh_final: number
  m_bondi_initial: number
  m_bondi_final: number
  e_rad_scri: number
  e_abs_horizon: number
  e_ext_initial: number
  e_ext_final: number
  bondi_balance_rel_err: number
  exterior_energy_balance_rel_err: number
  monotone_bondi_mass: boolean
  max_bondi_upward_glitch: number
  scri_peak_abs_psi: number
  scri_late_abs_psi: number
  scri_ringdown_decay_ratio: number
  price_tail_exponent_measured: number
  qnm_omega_re_m: number | null
  qnm_omega_im_m: number | null
}

interface SuperHorizonNegativeControl {
  sigma_excision_bad: number
  r_excision_over_m: number
  excision_lambda_in: number
  excision_lambda_out: number
  outflow_only_causality_violated: boolean
  unconstrained_blew_up: boolean
  unconstrained_max_abs_psi: number
  clamped_boundary_bondi_balance_rel_err: number
  clamped_boundary_spurious_reflection_ratio: number
}

interface CurvedMultiVertexFpThimbleRow {
  dimension: number
  lambda_cc: number
  saddle_z1_re: number
  saddle_grad_norm: number
  max_abs_deficit_angle_at_saddle: number
  crossed_sheet_a_minus_one: boolean
  crossed_sheet_v_minus_one: boolean
  thimble_z_with_fp_re: number
  thimble_z_with_fp_im: number
  contour_z_with_fp_re: number
  contour_z_with_fp_im: number
  dual_method_rel_err_with_fp: number
  principal_branch_control_rel_err: number
  fp_det_ratio_span: number
  fp_slice_separation_max: number
  with_fp_gauge_rel_err_vol: number
  with_fp_gauge_rel_err_area: number
  without_fp_gauge_rel_err_vol: number
  without_fp_gauge_rel_err_area: number
}

interface CasimirDeSitterShellRow {
  l5_shells: number
  phi_target: number
  warp_factor_exp_minus_phi: number
  phi_min: number
  sigma_min: number
  grad_norm_at_min: number
  v_min_rescaled: number
  v_min_physical: number
  v_barrier_top_rescaled: number
  barrier_height_rescaled: number
  hess_bare_h11: number
  hess_bare_h22: number
  hess_bare_det: number
  hess_bare_lambda_min: number
  hess_bare_lambda_max: number
  kk_delta_warp: number
  kk_delta_warp_crit: number
  kk_backreaction_ppm: number
  hess_relaxed_h11: number
  hess_relaxed_det: number
  hess_relaxed_lambda_min: number
  hess_relaxed_lambda_max: number
  metastable_ds_verified: boolean
  no_casimir_min_grad_phi: number
  no_casimir_runaway_verified: boolean
  warp_violated_delta: number
  warp_violated_lambda_min: number
  warp_violated_tachyon_verified: boolean
}

interface FullPayload {
  module: string
  mode: string
  part1_hyperboloidal_excision: {
    strand_sbp42_identity_err: number
    ell0_n128_rk4: ExcisionResolutionRow
    ell0_n256_rk4: ExcisionResolutionRow
    ell0_n512_rk4: ExcisionResolutionRow
    ell0_n256_ssprk54: ExcisionResolutionRow
    bondi_balance_convergence_order: number
    exterior_balance_convergence_order: number
    waveform_convergence_order: number
    dual_integrator_waveform_rel_err: number
    dual_integrator_bondi_rel_err: number
    ell2_qnm_ringdown: ExcisionResolutionRow
    leaver_exact_ell2_omega_re_m: number
    leaver_exact_ell2_omega_im_m: number
    qnm_re_rel_err: number
    qnm_im_rel_err: number
    superhorizon_negative_control: SuperHorizonNegativeControl
  }
  part2_curved_multivertex_regge_fp: {
    zero_regulator_alpha: number
    interior_vertices_in_gauge_orbit: number
    gauge_parameters_dim: number
    d2_rows: CurvedMultiVertexFpThimbleRow[]
    d3_rows: CurvedMultiVertexFpThimbleRow[]
    max_dual_method_rel_err: number
    max_with_fp_gauge_rel_err: number
    min_without_fp_gauge_rel_err: number
    min_principal_branch_failure: number
    min_saddle_deficit_angle: number
  }
  part3_casimir_desitter_uplift: {
    golden_ratio_k: number
    n_bulk_bosons: number
    n_bulk_fermions: number
    kk_modes_summed: number
    c_casimir_finite_kk_sum: number
    c_casimir_exact_zeta: number
    c_casimir_dual_method_rel_err: number
    benchmark_l5: number
    shell_scan: CasimirDeSitterShellRow[]
    all_shells_metastable_ds: boolean
    all_no_casimir_controls_runaway: boolean
    all_warp_violation_controls_tachyonic: boolean
    candid_scope_summary: string
  }
  disclosure: {
    k_continuous: number
    k_discrete: number
    deterministic_prng: string
    unit_system: string
    metric_signature: string
    does_not_prove: string[]
  }
}

let passedAssertions = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
  passedAssertions += 1
}

function assertFiniteRecursive(value: unknown, pathLabel: string): void {
  if (typeof value === 'number') {
    assertCondition(Number.isFinite(value), `Non-finite number at ${pathLabel}: ${value}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      assertFiniteRecursive(value[i], `${pathLabel}[${i}]`)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      assertFiniteRecursive(v, `${pathLabel}.${k}`)
    }
  }
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT DUAL-METHOD CROSS-CHECKS
// =================================================================================================

function independentHyperboloidalMetricAndSpeeds(sigma: number, sigmaExc: number): {
  metricDet2D: number
  lambdaIn: number
  lambdaOut: number
  boundaryFluxUnitOutgoing: number
} {
  // Exact minimal-gauge hyperboloidal metric components in (tau, r):
  const gtt = -(1 - sigma)
  const gtr = -1 + 2 * sigma * sigma
  const grr = 4 * sigma * sigma * (1 + sigma)
  const metricDet2D = gtt * grr - gtr * gtr
  const lambdaIn = -(sigma * sigma) / (2 * sigmaExc * (1 + sigma))
  const lambdaOut = (1 - sigma) / (2 * sigmaExc)
  // Boundary flux for unit outgoing mode at excision (uOutExc = 1, uInExc = 0, uOutScri = 0)
  const boundaryFluxUnitOutgoing = lambdaOut * 1.0
  return { metricDet2D, lambdaIn, lambdaOut, boundaryFluxUnitOutgoing }
}

function independentStrandSbp42Audit(corruptBoundaryWeightDelta: number): {
  sbpMatrixErr: number
  leftOutflowResidual: number
  rightOutflowResidual: number
} {
  const n = 12
  const h = 1.0 / (n - 1)
  const w = new Array<number>(n).fill(h)
  w[0] = h * (17 / 48) + corruptBoundaryWeightDelta
  w[1] = h * (59 / 48)
  w[2] = h * (43 / 48)
  w[3] = h * (49 / 48)
  w[n - 4] = h * (49 / 48)
  w[n - 3] = h * (43 / 48)
  w[n - 2] = h * (59 / 48)
  w[n - 1] = h * (17 / 48)

  const applyD1 = (u: number[]): number[] => {
    const m = u.length - 1
    const invH = 1.0 / h
    const out = new Array<number>(u.length).fill(0)
    out[0] = (-24 * u[0] + 29.5 * u[1] - 4 * u[2] - 1.5 * u[3]) * (invH / 17)
    out[1] = (-29.5 * u[0] + 29.5 * u[2]) * (invH / 59)
    out[2] = (4 * u[0] - 29.5 * u[1] + 29.5 * u[3] - 4 * u[4]) * (invH / 43)
    out[3] = (1.5 * u[0] - 29.5 * u[2] + 32 * u[4] - 4 * u[5]) * (invH / 49)
    for (let i = 4; i <= m - 4; i += 1) {
      out[i] = (u[i - 2] - 8 * u[i - 1] + 8 * u[i + 1] - u[i + 2]) * (invH / 12)
    }
    out[m - 3] = (-1.5 * u[m] + 29.5 * u[m - 2] - 32 * u[m - 4] + 4 * u[m - 5]) * (invH / 49)
    out[m - 2] = (-4 * u[m] + 29.5 * u[m - 1] - 29.5 * u[m - 3] + 4 * u[m - 4]) * (invH / 43)
    out[m - 1] = (29.5 * u[m] - 29.5 * u[m - 2]) * (invH / 59)
    out[m] = (24 * u[m] - 29.5 * u[m - 1] + 4 * u[m - 2] + 1.5 * u[m - 3]) * (invH / 17)
    return out
  }

  const qMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let col = 0; col < n; col += 1) {
    const e = new Array<number>(n).fill(0)
    e[col] = 1
    const d1e = applyD1(e)
    for (let row = 0; row < n; row += 1) {
      qMat[row][col] = w[row] * d1e[row]
    }
  }
  let maxErr = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const target = i === j && i === 0 ? -1 : i === j && i === n - 1 ? 1 : 0
      const err = Math.abs(qMat[i][j] + qMat[j][i] - target)
      if (err > maxErr) maxErr = err
    }
  }

  // Left-outflow mode uL(1) = 0 with c_in = -0.5: 2 <uL, -c_in D_1 uL>_H == c_in uL(0)^2 <= 0
  const uL = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return (1 - x) * (0.7 + 0.4 * Math.cos(2.1 * x))
  })
  const d1uL = applyD1(uL)
  let inL = 0
  for (let i = 0; i < n; i += 1) inL += w[i] * uL[i] * (0.5 * d1uL[i])
  const leftOutflowResidual = Math.abs(2 * inL - -0.5 * uL[0] * uL[0])

  // Right-outflow mode uR(0) = 0 with c_out = +0.5: 2 <uR, -c_out D_1 uR>_H == -c_out uR(n-1)^2 <= 0
  const uR = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return x * (0.6 + 0.3 * Math.sin(1.8 * x))
  })
  const d1uR = applyD1(uR)
  let inR = 0
  for (let i = 0; i < n; i += 1) inR += w[i] * uR[i] * (-0.5 * d1uR[i])
  const rightOutflowResidual = Math.abs(2 * inR + 0.5 * uR[n - 1] * uR[n - 1])

  return { sbpMatrixErr: maxErr, leftOutflowResidual, rightOutflowResidual }
}

function independentSbpOutflowEvolutionCheck(flipFluxSign: boolean): {
  energyStart: number
  energyEnd: number
} {
  const n = 25
  const h = 1.0 / (n - 1)
  const w = new Array<number>(n).fill(h)
  w[0] = h * (17 / 48)
  w[1] = h * (59 / 48)
  w[2] = h * (43 / 48)
  w[3] = h * (49 / 48)
  w[n - 4] = h * (49 / 48)
  w[n - 3] = h * (43 / 48)
  w[n - 2] = h * (59 / 48)
  w[n - 1] = h * (17 / 48)

  const applyD1 = (u: number[]): number[] => {
    const m = u.length - 1
    const invH = 1.0 / h
    const out = new Array<number>(u.length).fill(0)
    out[0] = (-24 * u[0] + 29.5 * u[1] - 4 * u[2] - 1.5 * u[3]) * (invH / 17)
    out[1] = (-29.5 * u[0] + 29.5 * u[2]) * (invH / 59)
    out[2] = (4 * u[0] - 29.5 * u[1] + 29.5 * u[3] - 4 * u[4]) * (invH / 43)
    out[3] = (1.5 * u[0] - 29.5 * u[2] + 32 * u[4] - 4 * u[5]) * (invH / 49)
    for (let i = 4; i <= m - 4; i += 1) {
      out[i] = (u[i - 2] - 8 * u[i - 1] + 8 * u[i + 1] - u[i + 2]) * (invH / 12)
    }
    out[m - 3] = (-1.5 * u[m] + 29.5 * u[m - 2] - 32 * u[m - 4] + 4 * u[m - 5]) * (invH / 49)
    out[m - 2] = (-4 * u[m] + 29.5 * u[m - 1] - 29.5 * u[m - 3] + 4 * u[m - 4]) * (invH / 43)
    out[m - 1] = (29.5 * u[m] - 29.5 * u[m - 2]) * (invH / 59)
    out[m] = (24 * u[m] - 29.5 * u[m - 1] + 4 * u[m - 2] + 1.5 * u[m - 3]) * (invH / 17)
    return out
  }

  const energy = (u: number[]): number => {
    let acc = 0
    for (let i = 0; i < n; i += 1) acc += w[i] * u[i] * u[i]
    return acc
  }

  let u = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return Math.exp(-(((x - 0.88) / 0.14) ** 2)) * x
  })
  u[0] = 0
  const eStart = energy(u)
  const sign = flipFluxSign ? 1.0 : -1.0
  const dt = 0.005
  const rhs = (vec: number[]): number[] => {
    const d1 = applyD1(vec)
    const out = d1.map((v) => sign * v)
    out[0] = 0
    return out
  }
  for (let step = 0; step < 60; step += 1) {
    const k1 = rhs(u)
    const k2 = rhs(u.map((v, i) => v + 0.5 * dt * k1[i]))
    const k3 = rhs(u.map((v, i) => v + 0.5 * dt * k2[i]))
    const k4 = rhs(u.map((v, i) => v + dt * k3[i]))
    u = u.map((v, i) => (i === 0 ? 0 : v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])))
  }
  return { energyStart: eStart, energyEnd: energy(u) }
}

function independentMultiSheetLoopCheck(
  radius: number,
  steps: number,
  usePrincipalBranch: boolean,
): { twoPiFlipErr: number; fourPiReturnErr: number; cauchyModulus: number } {
  const dth = (4 * Math.PI) / steps
  let sumRe = 0
  let sumIm = 0
  const evalSqrt = (theta: number): [number, number] => {
    const r = Math.sqrt(radius)
    if (usePrincipalBranch) {
      let wrapped = (((theta + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI
      if (wrapped <= -Math.PI) wrapped += 2 * Math.PI
      return [r * Math.cos(0.5 * wrapped), r * Math.sin(0.5 * wrapped)]
    }
    return [r * Math.cos(0.5 * theta), r * Math.sin(0.5 * theta)]
  }
  const [v0Re, v0Im] = evalSqrt(Math.PI)
  const [v2Re, v2Im] = evalSqrt(3 * Math.PI)
  const [v4Re, v4Im] = evalSqrt(5 * Math.PI)
  for (let k = 0; k < steps; k += 1) {
    const thMid = Math.PI + (k + 0.5) * dth
    const [fRe, fIm] = evalSqrt(thMid)
    const dzRe = -radius * Math.sin(thMid) * dth
    const dzIm = radius * Math.cos(thMid) * dth
    sumRe += fRe * dzRe - fIm * dzIm
    sumIm += fRe * dzIm + fIm * dzRe
  }
  const norm0 = Math.hypot(v0Re, v0Im)
  return {
    twoPiFlipErr: Math.hypot(v2Re + v0Re, v2Im + v0Im) / norm0,
    fourPiReturnErr: Math.hypot(v4Re - v0Re, v4Im - v0Im) / norm0,
    cauchyModulus: Math.hypot(sumRe, sumIm),
  }
}

function independentCasimirRadionAudit(options: {
  l5: number
  cCasScale: number
  lambdaUpliftFactor: number
  deltaWarpMultiplier: number
  alphaWarpMix: number
}): {
  vMin: number
  gradPhiAtTarget: number
  h11: number
  detH: number
  lambdaMin: number
  lambdaMax: number
} {
  const kGolden = Math.log(0.5 * (1 + Math.sqrt(5)))
  const phi0 = kGolden * options.l5
  const cCasExact = ((Math.PI * Math.PI) / 1440) * (7 / 8) * (16 - 4)
  const cCas = cCasExact * options.cCasScale
  const beta = 1.0
  const bGw = (4 / (4 + beta)) * (1 + 1 / phi0) * (cCasExact / phi0 ** 4)
  const uWell = bGw - cCasExact / phi0 ** 4
  const lambda1 = options.lambdaUpliftFactor * -uWell

  const invP4 = 1 / phi0 ** 4
  const invP5 = invP4 / phi0
  const invP6 = invP5 / phi0

  const g = bGw - cCas * invP4
  const gP = -beta * bGw + 4 * cCas * invP5
  const gPP = beta * beta * bGw - 20 * cCas * invP6
  const gS = -cCas * options.alphaWarpMix * invP4
  const gSS = 2.0 - cCas * 0.40 * invP4
  const gPS = 4 * cCas * options.alphaWarpMix * invP5

  const vMin = lambda1 + g
  const gradPhiAtTarget = gP - 4 * g
  const h11Bare = gPP - 8 * gP + 16 * g
  const h12Bare = gPS - 4 * gS
  const h22Bare = gSS

  const s11 = Math.abs(h11Bare)
  const s22 = 0.1 * h22Bare
  const s12 = 0.25 * Math.sqrt(Math.max(s11 * s22, 0))
  const detBare = h11Bare * h22Bare - h12Bare * h12Bare
  const qa = s11 * s22 - s12 * s12
  const qb = -(h11Bare * s22 + h22Bare * s11 - 2 * h12Bare * s12)
  const disc = Math.sqrt(Math.max(qb * qb - 4 * qa * detBare, 0))
  const deltaCrit = (-qb - disc) / (2 * qa)
  const delta = options.deltaWarpMultiplier * deltaCrit

  const h11 = h11Bare - delta * s11
  const h12 = h12Bare - delta * s12
  const h22 = h22Bare - delta * s22
  const detH = h11 * h22 - h12 * h12
  const tr = h11 + h22
  const eigDisc = Math.sqrt((h11 - h22) ** 2 + 4 * h12 * h12)
  return {
    vMin,
    gradPhiAtTarget,
    h11,
    detH,
    lambdaMin: 0.5 * (tr - eigDisc),
    lambdaMax: 0.5 * (tr + eigDisc),
  }
}

function validatePayload(payload: FullPayload, expectedMode: 'smoke' | 'full'): void {
  assertFiniteRecursive(payload, expectedMode)
  assertCondition(
    payload.module === 'hyperboloidal-excision-ringdown-and-casimir-ds-uplift',
    `${expectedMode}: module name mismatch`,
  )
  assertCondition(payload.mode === expectedMode, `${expectedMode}: mode mismatch`)
  assertCondition(payload.disclosure.does_not_prove.length >= 3, `${expectedMode}: missing scope boundaries`)

  // Part 1 validation
  const p1 = payload.part1_hyperboloidal_excision
  assertCondition(p1.strand_sbp42_identity_err < 1e-14, `${expectedMode}: SBP 4-2 identity err`)
  for (const row of [p1.ell0_n128_rk4, p1.ell0_n256_rk4, p1.ell0_n512_rk4, p1.ell0_n256_ssprk54, p1.ell2_qnm_ringdown]) {
    assertCondition(row.outflow_only_verified_every_step, `${expectedMode}: outflow-only failed on ${row.label}`)
    assertCondition(row.excision_lambda_in < 0 && row.excision_lambda_out < 0, `${expectedMode}: excision speeds < 0 on ${row.label}`)
    assertCondition(row.max_excision_char_speed < 0, `${expectedMode}: max excision speed < 0 on ${row.label}`)
    assertCondition(row.scri_lambda_in === 0 && row.scri_lambda_out > 0, `${expectedMode}: scri^+ speeds on ${row.label}`)
    assertCondition(row.lapse_clamps_triggered === 0 && row.min_lapse_rescaled > 0.6, `${expectedMode}: zero lapse clamps on ${row.label}`)
    assertCondition(row.delta_tau_over_m >= 30.0, `${expectedMode}: evolution duration >= 30 M on ${row.label}`)
    assertCondition(row.monotone_bondi_mass, `${expectedMode}: monotone Bondi mass on ${row.label}`)
    assertCondition(row.m_bh_final > row.m_bh_initial, `${expectedMode}: horizon mass growth on ${row.label}`)
    assertCondition(row.m_bondi_final < row.m_bondi_initial, `${expectedMode}: Bondi mass loss on ${row.label}`)
  }
  assertCondition(p1.bondi_balance_convergence_order >= 3.5, `${expectedMode}: Bondi convergence >= 3.5: ${p1.bondi_balance_convergence_order}`)
  assertCondition(p1.waveform_convergence_order >= 3.5, `${expectedMode}: waveform convergence >= 3.5: ${p1.waveform_convergence_order}`)
  assertCondition(p1.ell0_n512_rk4.bondi_balance_rel_err < 1e-7, `${expectedMode}: N=512 Bondi balance < 1e-7`)
  assertCondition(p1.dual_integrator_waveform_rel_err < 1e-6, `${expectedMode}: RK4 vs CK-RK54 waveform agreement`)
  assertCondition(p1.dual_integrator_bondi_rel_err < 1e-9, `${expectedMode}: RK4 vs CK-RK54 Bondi mass agreement`)
  assertCondition(p1.ell0_n512_rk4.scri_ringdown_decay_ratio < 0.05, `${expectedMode}: ell=0 scri^+ decay`)
  assertCondition(
    p1.ell0_n512_rk4.price_tail_exponent_measured > 1.5 && p1.ell0_n512_rk4.price_tail_exponent_measured < 2.6,
    `${expectedMode}: ell=0 scri^+ Price tail near u^-2: ${p1.ell0_n512_rk4.price_tail_exponent_measured}`,
  )
  assertCondition(p1.qnm_re_rel_err < 0.02 && p1.qnm_im_rel_err < 0.05, `${expectedMode}: ell=2 QNM vs Leaver`)
  const neg = p1.superhorizon_negative_control
  assertCondition(neg.outflow_only_causality_violated && neg.excision_lambda_out > 0.1, `${expectedMode}: super-horizon incoming mode`)
  assertCondition(neg.unconstrained_blew_up || neg.clamped_boundary_bondi_balance_rel_err > 0.2, `${expectedMode}: super-horizon control failure`)

  // Part 2 validation
  const p2 = payload.part2_curved_multivertex_regge_fp
  assertCondition(p2.zero_regulator_alpha === 0, `${expectedMode}: zero regulator alpha = 0`)
  assertCondition(p2.interior_vertices_in_gauge_orbit === 2 && p2.gauge_parameters_dim === 4, `${expectedMode}: 2-vertex 4D orbit`)
  const expectedRows = expectedMode === 'full' ? 5 : 3
  assertCondition(p2.d2_rows.length === expectedRows && p2.d3_rows.length === expectedRows, `${expectedMode}: Lambda row count`)
  for (const row of [...p2.d2_rows, ...p2.d3_rows]) {
    assertCondition(row.saddle_grad_norm < 1e-11, `${expectedMode}: saddle convergence d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.max_abs_deficit_angle_at_saddle > 0.1, `${expectedMode}: nonzero curvature d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.crossed_sheet_a_minus_one && row.crossed_sheet_v_minus_one, `${expectedMode}: sheet crossings d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.dual_method_rel_err_with_fp < 1e-4, `${expectedMode}: dual method with FP < 1e-4 d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.with_fp_gauge_rel_err_vol < 1e-5 && row.with_fp_gauge_rel_err_area < 1e-5, `${expectedMode}: with-FP invariance d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.without_fp_gauge_rel_err_vol > 0.05 && row.without_fp_gauge_rel_err_area > 0.15, `${expectedMode}: without-FP breakdown d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.without_fp_gauge_rel_err_vol > 1000 * row.with_fp_gauge_rel_err_vol, `${expectedMode}: >1000x FP suppression factor d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.principal_branch_control_rel_err > 1e10, `${expectedMode}: principal-branch control failure d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.fp_det_ratio_span > 50, `${expectedMode}: nontrivial 4x4 FP Jacobian span`)
  }

  // Part 3 validation
  const p3 = payload.part3_casimir_desitter_uplift
  assertCondition(p3.c_casimir_dual_method_rel_err < 1e-10, `${expectedMode}: KK Casimir finite sum vs exact zeta`)
  assertCondition(p3.all_shells_metastable_ds, `${expectedMode}: all L_5 shells metastable dS`)
  assertCondition(p3.all_no_casimir_controls_runaway, `${expectedMode}: all no-Casimir controls runaway`)
  assertCondition(p3.all_warp_violation_controls_tachyonic, `${expectedMode}: all warp-violation controls tachyonic`)
  assertCondition(p3.shell_scan.length === 5, `${expectedMode}: 5 discrete L_5 shells`)
  for (const s of p3.shell_scan) {
    assertCondition(s.v_min_rescaled > 0 && s.v_min_physical > 0, `${expectedMode}: positive dS minimum at L5=${s.l5_shells}`)
    assertCondition(s.grad_norm_at_min < 1e-12, `${expectedMode}: exact stationary gradient at L5=${s.l5_shells}`)
    assertCondition(s.hess_relaxed_h11 > 0 && s.hess_relaxed_det > 0 && s.hess_relaxed_lambda_min > 0, `${expectedMode}: PD relaxed Hessian at L5=${s.l5_shells}`)
    assertCondition(s.kk_delta_warp < s.kk_delta_warp_crit, `${expectedMode}: delta_warp < delta_crit at L5=${s.l5_shells}`)
    assertCondition(s.kk_backreaction_ppm < 20.0, `${expectedMode}: small ppm KK backreaction at L5=${s.l5_shells}`)
    assertCondition(s.no_casimir_min_grad_phi < 0, `${expectedMode}: runaway gradient without Casimir at L5=${s.l5_shells}`)
    assertCondition(s.warp_violated_lambda_min < 0, `${expectedMode}: tachyon on warp violation at L5=${s.l5_shells}`)
  }
}

async function main(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url))
  const repoRoot = resolve(here, '..', '..')
  const crateDir = resolve(repoRoot, 'code/compute/physics/hyperboloidal-excision-ringdown-casimir-ds-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  const leanPath = resolve(repoRoot, 'code/proof/Vibe/HyperboloidalExcisionRingdownAndCasimirDeSitterUplift.lean')
  const notePath = resolve(repoRoot, 'note/hyperboloidal-excision-ringdown-and-casimir-ds-uplift.md')
  const rustSrcPath = resolve(crateDir, 'src/main.rs')

  const smoke: FullPayload = JSON.parse(readFileSync(smokePath, 'utf8'))
  const full: FullPayload = JSON.parse(readFileSync(fullPath, 'utf8'))

  console.log('=================================================================================================')
  console.log('HYPERBOLOIDAL EXCISION RINGDOWN, CURVED MULTI-VERTEX REGGE FP THIMBLES & CASIMIR DE SITTER LAB')
  console.log('=================================================================================================')

  // 1. Validate smoke and full JSON payloads
  validatePayload(smoke, 'smoke')
  validatePayload(full, 'full')

  // 2. Independent TypeScript dual-method cross-checks
  const excCheck = independentHyperboloidalMetricAndSpeeds(4 / 3, 4 / 3)
  assertCondition(Math.abs(excCheck.metricDet2D + 1.0) < 1e-14, 'TS minimal-gauge 2D metric det == -1')
  assertCondition(excCheck.lambdaIn < 0 && excCheck.lambdaOut < 0, 'TS excision speeds strictly < 0')
  const scriCheck = independentHyperboloidalMetricAndSpeeds(0.0, 4 / 3)
  assertCondition(scriCheck.lambdaIn === 0 && scriCheck.lambdaOut > 0, 'TS scri^+ pure outflow')

  const sbpCheck = independentStrandSbp42Audit(0)
  assertCondition(sbpCheck.sbpMatrixErr < 1e-14, `TS Strand 4-2 SBP err=${sbpCheck.sbpMatrixErr}`)
  assertCondition(sbpCheck.leftOutflowResidual < 1e-14, `TS left outflow residual=${sbpCheck.leftOutflowResidual}`)
  assertCondition(sbpCheck.rightOutflowResidual < 1e-14, `TS right outflow residual=${sbpCheck.rightOutflowResidual}`)

  const loopCheck = independentMultiSheetLoopCheck(0.018, 512, false)
  assertCondition(loopCheck.twoPiFlipErr < 1e-14 && loopCheck.fourPiReturnErr < 1e-14 && loopCheck.cauchyModulus < 1e-14, 'TS multi-sheet 4pi Cauchy check')

  const casBm = independentCasimirRadionAudit({
    l5: 34,
    cCasScale: 1.0,
    lambdaUpliftFactor: 1.05,
    deltaWarpMultiplier: 1e-4,
    alphaWarpMix: 0.08,
  })
  const rustBm = full.part3_casimir_desitter_uplift.shell_scan.find((r) => r.l5_shells === 34)!
  assertCondition(
    Math.abs(casBm.vMin - rustBm.v_min_rescaled) / rustBm.v_min_rescaled < 1e-3,
    `TS vs Rust Casimir V_min agreement: ts=${casBm.vMin}, rust=${rustBm.v_min_rescaled}`,
  )
  assertCondition(casBm.vMin > 0 && casBm.h11 > 0 && casBm.detH > 0 && casBm.lambdaMin > 0, 'TS Casimir dS PD Hessian')

  // 3. Static Lean 4.35.0 hygiene + public-safety audit across owned files
  const leanSrc = readFileSync(leanPath, 'utf8')
  const leanCodeOnly = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
  assertCondition(leanSrc.startsWith('module\n'), 'Lean module must begin with `module`')
  assertCondition(leanSrc.includes('set_option autoImplicit false'), 'Lean missing autoImplicit false')
  assertCondition(leanSrc.includes('@[expose] public section'), 'Lean missing @[expose] public section')
  assertCondition(leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'), 'Lean missing Scope / Does not prove')
  for (const thm of [
    'theorem thm_hercd_outflow_excision_energy_monotonicity_and_bondi_balance',
    'theorem thm_hercd_curved_multivertex_regge_fp_invariance_and_multisheet_cover',
    'theorem thm_hercd_casimir_desitter_uplift_and_warp_constraint_stability',
  ]) {
    assertCondition(leanCodeOnly.includes(thm), `Lean missing required headline theorem: ${thm}`)
  }
  const leanBanned: Array<[RegExp, string]> = [
    [/\bsorry\b/, 'sorry'],
    [/\badmit\b/, 'admit'],
    [/\baxiom\b/, 'axiom'],
    [/\bopaque\b/, 'opaque'],
    [/\bnative_decide\b/, 'native_decide'],
    [/\bunsafe\b/, 'unsafe'],
    [/\bimplemented_by\b/, 'implemented_by'],
    [/open\s+Classical/, 'open Classical'],
    [/^\s*(?:public\s+)?import\s+Mathlib\s*$/m, 'bare import Mathlib'],
    [/^\s*(?:private\s+)?lemma\s+/m, 'lemma keyword'],
  ]
  for (const [re, label] of leanBanned) {
    assertCondition(!re.test(leanCodeOnly), `Lean hygiene violation: found ${label}`)
  }

  const ownedTexts: Array<[string, string]> = [
    ['lean', leanSrc],
    ['rust', readFileSync(rustSrcPath, 'utf8')],
  ]
  try {
    ownedTexts.push(['note', readFileSync(notePath, 'utf8')])
  } catch {
    // Note check activates once note is written.
  }
  const stylePatterns: Array<[RegExp, string]> = [
    [/\b(?:round16|track16|frontier16|r16)\b/i, 'prohibited phase/track identifier'],
    [/\u2014/, 'em-dash character'],
  ]
  for (const [tag, text] of ownedTexts) {
    for (const [re, label] of stylePatterns) {
      assertCondition(!re.test(text), `Style violation in ${tag}: found ${label}`)
    }
  }

  // 4. Live perturbed-computation mutant suite (10 distinct physics/numerical mutants)
  const mutants: MutantCase[] = [
    {
      id: 'M1_corrupted_sbp_boundary_weight',
      name: 'Corrupting Strand 4-2 SBP boundary weight destroys SBP energy identity',
      description: 'perturbing H[0] by +0.05 breaks Q + Q^T = diag(-1,...,+1) and outflow energy identity',
      run: () => {
        const corrupted = independentStrandSbp42Audit(0.05)
        assertNumericMutantRejected(corrupted.sbpMatrixErr, 0.0, 1e-3, 'sbp_matrix_err')
      },
    },
    {
      id: 'M2_superhorizon_excision_incoming_mode',
      name: 'Super-horizon excision outside r_AH introduces incoming characteristic & positive inflow',
      description: 'cutting at sigma = 0.75 < 1 yields lambda_out = +1/6 > 0 and breaks outflow-only causality',
      run: () => {
        const bad = independentHyperboloidalMetricAndSpeeds(0.75, 0.75)
        assertMutantRejected(() => bad.lambdaOut <= 0, 'superhorizon_lambda_out')
        assertMutantRejected(() => bad.boundaryFluxUnitOutgoing <= 0, 'superhorizon_boundary_flux')
        assertCondition(full.part1_hyperboloidal_excision.superhorizon_negative_control.outflow_only_causality_violated, 'Rust control confirms causality break')
      },
    },
    {
      id: 'M3_flipped_outflow_flux_sign',
      name: 'Flipped outflow advection sign grows exterior energy instead of dissipating',
      description: 'reversing sign in SBP RK4 outflow evolution causes strictly positive energy growth',
      run: () => {
        const base = independentSbpOutflowEvolutionCheck(false)
        assertCondition(base.energyEnd < base.energyStart * 0.6, 'baseline outflow decays energy')
        const flipped = independentSbpOutflowEvolutionCheck(true)
        assertMutantRejected(() => flipped.energyEnd <= flipped.energyStart, 'flipped_outflow_growth')
      },
    },
    {
      id: 'M4_principal_branch_sqrt_cut_jump',
      name: 'Principal-branch sqrt breaks 4pi Cauchy invariance',
      description: 'collapsing multi-sheet sqrt to principal branch produces O(1) Cauchy residual',
      run: () => {
        const corrupted = independentMultiSheetLoopCheck(0.018, 512, true)
        assertNumericMutantRejected(corrupted.cauchyModulus, 0.0, 1e-3, 'principal_4pi_cauchy')
        assertNumericMutantRejected(corrupted.twoPiFlipErr, 0.0, 0.5, 'principal_2pi_flip')
      },
    },
    {
      id: 'M5_dropped_multivertex_faddeev_popov_det',
      name: 'Omitting 4D multi-vertex Faddeev-Popov Delta_FP breaks gauge-slice invariance',
      description: 'dropping Delta_FP shifts curved multi-vertex <V_4> between gauge slices by > 5% (up to > 120%)',
      run: () => {
        const minBreakdown = full.part2_curved_multivertex_regge_fp.min_without_fp_gauge_rel_err
        assertNumericMutantRejected(minBreakdown, 0.0, 0.05, 'dropped_multivertex_delta_fp')
      },
    },
    {
      id: 'M6_removed_casimir_stabilization_runaway',
      name: 'Removing 1-loop bulk Casimir stabilization causes radion runaway',
      description: 'setting c_Cas = 0 makes dV/dphi strictly negative everywhere (zero minimum)',
      run: () => {
        const noCas = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 0.0,
          lambdaUpliftFactor: 1.05,
          deltaWarpMultiplier: 1e-4,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => Math.abs(noCas.gradPhiAtTarget) < 1e-12, 'no_casimir_stationarity')
        assertCondition(noCas.gradPhiAtTarget < 0, 'no Casimir must produce negative runaway slope')
      },
    },
    {
      id: 'M7_violated_warp_constraint_tachyon',
      name: 'Violating KK warp-factor constraint produces a tachyonic negative Hessian eigenvalue',
      description: 'setting delta_warp = 1.5 * delta_crit drives det(H_relaxed) < 0 and lambda_min < 0',
      run: () => {
        const badWarp = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 1.0,
          lambdaUpliftFactor: 1.05,
          deltaWarpMultiplier: 1.5,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => badWarp.lambdaMin > 0 && badWarp.detH > 0, 'warp_violation_tachyon')
      },
    },
    {
      id: 'M8_removed_tier2_uplift_ads_collapse',
      name: 'Removing Tier-2 uplift drops minimum from de Sitter (V > 0) into AdS (V < 0)',
      description: 'setting Lambda_tier1 = 0 leaves negative Casimir AdS minimum V_min < 0',
      run: () => {
        const noUplift = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 1.0,
          lambdaUpliftFactor: 0.0,
          deltaWarpMultiplier: 1e-4,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => noUplift.vMin > 0, 'removed_tier2_uplift_ads')
      },
    },
    {
      id: 'M9_flipped_casimir_fermion_sign',
      name: 'Flipping bulk Casimir sign eliminates the stabilizing radion minimum',
      description: 'positive Casimir (c_Cas < 0) reverses curvature and breaks stationarity',
      run: () => {
        const flippedCas = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: -1.0,
          lambdaUpliftFactor: 1.05,
          deltaWarpMultiplier: 1e-4,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => Math.abs(flippedCas.gradPhiAtTarget) < 1e-12, 'flipped_casimir_sign')
      },
    },
    {
      id: 'M10_excessive_warp_shape_mixing_tachyon',
      name: 'Excessive off-diagonal warp-shape mixing breaks Sylvester det(H) > 0',
      description: 'inflating alpha_warp to 8000 drives H_12^2 > H_11 H_22 (saddle/tachyon)',
      run: () => {
        const badMix = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 1.0,
          lambdaUpliftFactor: 1.05,
          deltaWarpMultiplier: 1e-4,
          alphaWarpMix: 8000.0,
        })
        assertMutantRejected(() => badMix.detH > 0 && badMix.lambdaMin > 0, 'excessive_warp_mixing_tachyon')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  assertCondition(
    mutantSummary.killed === mutantSummary.total && mutantSummary.survived === 0,
    `Mutant suite failed: killed=${mutantSummary.killed}/${mutantSummary.total}`,
  )

  const p1 = full.part1_hyperboloidal_excision
  const p2 = full.part2_curved_multivertex_regge_fp
  const p3 = full.part3_casimir_desitter_uplift
  const bm34 = p3.shell_scan.find((r) => r.l5_shells === 34)!

  console.log(`Part 1 | Strand SBP 4-2 err          : ${p1.strand_sbp42_identity_err.toExponential(2)}`)
  console.log(`Part 1 | Excision speeds (in, out)   : (${p1.ell0_n512_rk4.excision_lambda_in.toFixed(6)}, ${p1.ell0_n512_rk4.excision_lambda_out.toFixed(6)}) < 0`)
  console.log(`Part 1 | Bondi balance N=128/256/512 : ${p1.ell0_n128_rk4.bondi_balance_rel_err.toExponential(2)} -> ${p1.ell0_n256_rk4.bondi_balance_rel_err.toExponential(2)} -> ${p1.ell0_n512_rk4.bondi_balance_rel_err.toExponential(2)} (order p=${p1.bondi_balance_convergence_order.toFixed(3)})`)
  console.log(`Part 1 | Waveform conv / RK4-CK54    : order p=${p1.waveform_convergence_order.toFixed(3)}, dual_err=${p1.dual_integrator_waveform_rel_err.toExponential(2)}`)
  console.log(`Part 1 | ell=0 Price tail / ell=2 QNM: p_tail=${p1.ell0_n512_rk4.price_tail_exponent_measured.toFixed(3)}, QNM=(${p1.ell2_qnm_ringdown.qnm_omega_re_m?.toFixed(5)}, -${p1.ell2_qnm_ringdown.qnm_omega_im_m?.toFixed(5)}i)`)
  console.log(`Part 1 | Super-horizon control       : lambda_out=+${p1.superhorizon_negative_control.excision_lambda_out.toFixed(4)}, blew_up=${p1.superhorizon_negative_control.unconstrained_blew_up}`)
  console.log(`Part 2 | Curved multi-vertex FP dual : max_dual_err=${p2.max_dual_method_rel_err.toExponential(2)}, min_deficit=${p2.min_saddle_deficit_angle.toFixed(4)} rad`)
  console.log(`Part 2 | Gauge inv w/ FP vs w/o FP   : with_FP=${p2.max_with_fp_gauge_rel_err.toExponential(2)} vs without_FP>=${(p2.min_without_fp_gauge_rel_err * 100).toFixed(2)}%`)
  console.log(`Part 2 | Principal-branch failure    : min_rel_err=${p2.min_principal_branch_failure.toExponential(2)}`)
  console.log(`Part 3 | KK Casimir sum vs exact zeta: rel_err=${p3.c_casimir_dual_method_rel_err.toExponential(2)}`)
  console.log(`Part 3 | L_5=34 dS min & KK relax    : V_min=${bm34.v_min_rescaled.toExponential(3)}, lam_min=${bm34.hess_relaxed_lambda_min.toExponential(3)}, backreaction=${bm34.kk_backreaction_ppm.toFixed(4)} ppm`)
  console.log(`Part 3 | Neg controls (noCas/badWarp): runaway=${p3.all_no_casimir_controls_runaway}, tachyon=${p3.all_warp_violation_controls_tachyonic}`)
  console.log(`Mutants                              : ${mutantSummary.killed}/${mutantSummary.total} KILLED (0 survived)`)
  console.log(`Assertions                           : ${passedAssertions} PASSED`)
  console.log('VERDICT                              : PASS')
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
