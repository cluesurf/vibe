// =================================================================================================
// EXECUTABLE VERIFIER: HYPERBOLOIDAL TRAPPED-INTERIOR EXCISION RINGDOWN (FIXED SCHWARZSCHILD),
// CURVED MULTI-VERTEX LORENTZIAN D_4 REGGE MULTI-SHEET THIMBLES WITH COUPLED 4D DELTA_FP, AND
// WARPED {3,3,3,4,3} 5D CASIMIR DE SITTER UPLIFT WITH NON-CIRCULAR KK-HESSIAN RELAXATION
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
  m_bh_passive_initial: number
  m_bh_passive_final: number
  m_bondi_passive_initial: number
  m_bondi_passive_final: number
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
  price_tail_exponent_measured: number | null
  qnm_omega_re_m: number | null
  qnm_omega_im_m: number | null
}

interface SuperHorizonNegativeControl {
  sigma_excision_bad: number
  r_excision_over_m: number
  excision_lambda_in: number
  excision_lambda_out: number
  outflow_only_causality_violated: boolean
  incoming_mode_admitted_at_cut: boolean
  incoming_drive_pure_energy_balance_rel_err: number
  incoming_drive_final_to_initial_energy_ratio: number
  clamped_dirichlet_pure_energy_balance_rel_err: number
  clamped_dirichlet_rad_fraction: number
  true_schwarzschild_rad_fraction: number
  clamped_dirichlet_rad_fraction_shift: number
  clamped_dirichlet_spurious_reflection_ratio: number
}

interface CurvedMultiVertexFpThimbleRow {
  dimension: number
  lambda_cc: number
  saddle_z1_re: number
  saddle_grad_norm: number
  max_abs_deficit_angle_at_saddle: number
  crossed_sheet_a_minus_one: boolean
  crossed_sheet_v_minus_one: boolean
  fp_evaluated_every_node_both_methods: boolean
  min_fp_offdiag_block_norm: number
  min_fp_blockdiag_det_shift: number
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
  phi_barrier_peak: number
  grad_phi_at_barrier_peak: number
  v_pp_at_barrier_peak: number
  v_barrier_peak_rescaled: number
  barrier_height_rescaled: number
  asymptotic_v_at_infinity: number
  hess_bare_h11: number
  hess_bare_h12: number
  hess_bare_h22: number
  hess_bare_det: number
  hess_bare_lambda_min: number
  hess_bare_lambda_max: number
  kk_s_hat_11: number
  kk_s_hat_12: number
  kk_s_hat_22: number
  kk_g_warp_phys: number
  kk_g_warp_crit: number
  kk_backreaction_ppm: number
  hess_relaxed_h11: number
  hess_relaxed_det: number
  hess_relaxed_lambda_min: number
  hess_relaxed_lambda_max: number
  metastable_ds_verified: boolean
  true_barrier_peak_verified: boolean
  no_casimir_max_grad_phi: number
  no_casimir_runaway_verified: boolean
  warp_violated_g_warp: number
  warp_violated_lambda_min: number
  warp_violated_tachyon_verified: boolean
}

interface FullPayload {
  module: string
  mode: string
  part1_hyperboloidal_excision: {
    background_model: string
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
    architecture_note: string
    zero_regulator_alpha: number
    interior_vertices_in_gauge_orbit: number
    gauge_parameters_dim: number
    d2_rows: CurvedMultiVertexFpThimbleRow[]
    d3_rows: CurvedMultiVertexFpThimbleRow[]
    max_dual_method_rel_err: number
    max_with_fp_gauge_rel_err: number
    min_without_fp_gauge_rel_err_vol: number
    min_without_fp_gauge_rel_err_area: number
    min_fp_offdiag_block_norm: number
    min_fp_blockdiag_det_shift: number
    min_principal_branch_failure: number
    min_saddle_deficit_angle: number
  }
  part3_casimir_desitter_uplift: {
    casimir_5d_formula: string
    golden_ratio_k: number
    n_bulk_bosons: number
    n_bulk_fermions: number
    kk_modes_summed: number
    zeta5_finite_kk_sum: number
    eta5_finite_kk_sum: number
    antiperiodic_factor_15_over_16: number
    c_casimir_5d_finite_kk_sum: number
    c_casimir_5d_exact_zeta: number
    c_casimir_5d_dual_method_rel_err: number
    kk_schur_noncircular: boolean
    benchmark_l5: number
    shell_scan: CasimirDeSitterShellRow[]
    all_shells_metastable_ds: boolean
    all_shells_true_barrier_peak: boolean
    all_no_casimir_controls_runaway: boolean
    all_warp_violation_controls_tachyonic: boolean
    candid_scope_summary: string
  }
  disclosure: {
    k_continuous_fixed: number
    k_continuous_per_shell_tuned: number
    k_discrete: number
    per_part_parameter_breakdown: Record<string, string>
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
  const gtt = -(1 - sigma)
  const gtr = -1 + 2 * sigma * sigma
  const grr = 4 * sigma * sigma * (1 + sigma)
  const metricDet2D = gtt * grr - gtr * gtr
  const lambdaIn = -(sigma * sigma) / (2 * sigmaExc * (1 + sigma))
  const lambdaOut = (1 - sigma) / (2 * sigmaExc)
  const boundaryFluxUnitOutgoing = lambdaOut * 1.0
  return { metricDet2D, lambdaIn, lambdaOut, boundaryFluxUnitOutgoing }
}

function at(arr: readonly number[], i: number): number {
  const v = arr[i]
  if (v === undefined) throw new Error(`Index ${i} out of bounds (length ${arr.length})`)
  return v
}

function rowOf(mat: number[][], i: number): number[] {
  const r = mat[i]
  if (r === undefined) throw new Error(`Row ${i} out of bounds (length ${mat.length})`)
  return r
}

function applyStrandSbp42D1(u: readonly number[], h: number): number[] {
  const m = u.length - 1
  const invH = 1.0 / h
  const out = new Array<number>(u.length).fill(0)
  out[0] = (-24 * at(u, 0) + 29.5 * at(u, 1) - 4 * at(u, 2) - 1.5 * at(u, 3)) * (invH / 17)
  out[1] = (-29.5 * at(u, 0) + 29.5 * at(u, 2)) * (invH / 59)
  out[2] = (4 * at(u, 0) - 29.5 * at(u, 1) + 29.5 * at(u, 3) - 4 * at(u, 4)) * (invH / 43)
  out[3] = (1.5 * at(u, 0) - 29.5 * at(u, 2) + 32 * at(u, 4) - 4 * at(u, 5)) * (invH / 49)
  for (let i = 4; i <= m - 4; i += 1) {
    out[i] = (at(u, i - 2) - 8 * at(u, i - 1) + 8 * at(u, i + 1) - at(u, i + 2)) * (invH / 12)
  }
  out[m - 3] = (-1.5 * at(u, m) + 29.5 * at(u, m - 2) - 32 * at(u, m - 4) + 4 * at(u, m - 5)) * (invH / 49)
  out[m - 2] = (-4 * at(u, m) + 29.5 * at(u, m - 1) - 29.5 * at(u, m - 3) + 4 * at(u, m - 4)) * (invH / 43)
  out[m - 1] = (29.5 * at(u, m) - 29.5 * at(u, m - 2)) * (invH / 59)
  out[m] = (24 * at(u, m) - 29.5 * at(u, m - 1) + 4 * at(u, m - 2) + 1.5 * at(u, m - 3)) * (invH / 17)
  return out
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

  const qMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let col = 0; col < n; col += 1) {
    const e = new Array<number>(n).fill(0)
    e[col] = 1
    const d1e = applyStrandSbp42D1(e, h)
    for (let row = 0; row < n; row += 1) {
      rowOf(qMat, row)[col] = at(w, row) * at(d1e, row)
    }
  }
  let maxErr = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const target = i === j && i === 0 ? -1 : i === j && i === n - 1 ? 1 : 0
      const err = Math.abs(at(rowOf(qMat, i), j) + at(rowOf(qMat, j), i) - target)
      if (err > maxErr) maxErr = err
    }
  }

  const uL = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return (1 - x) * (0.7 + 0.4 * Math.cos(2.1 * x))
  })
  const d1uL = applyStrandSbp42D1(uL, h)
  let inL = 0
  for (let i = 0; i < n; i += 1) inL += at(w, i) * at(uL, i) * (0.5 * at(d1uL, i))
  const leftOutflowResidual = Math.abs(2 * inL - -0.5 * at(uL, 0) * at(uL, 0))

  const uR = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return x * (0.6 + 0.3 * Math.sin(1.8 * x))
  })
  const d1uR = applyStrandSbp42D1(uR, h)
  let inR = 0
  for (let i = 0; i < n; i += 1) inR += at(w, i) * at(uR, i) * (-0.5 * at(d1uR, i))
  const rightOutflowResidual = Math.abs(2 * inR + 0.5 * at(uR, n - 1) * at(uR, n - 1))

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

  const energy = (u: readonly number[]): number => {
    let acc = 0
    for (let i = 0; i < n; i += 1) acc += at(w, i) * at(u, i) * at(u, i)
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
  const rhs = (vec: readonly number[]): number[] => {
    const d1 = applyStrandSbp42D1(vec, h)
    const out = d1.map((v) => sign * v)
    out[0] = 0
    return out
  }
  for (let step = 0; step < 60; step += 1) {
    const k1 = rhs(u)
    const k2 = rhs(u.map((v, i) => v + 0.5 * dt * at(k1, i)))
    const k3 = rhs(u.map((v, i) => v + 0.5 * dt * at(k2, i)))
    const k4 = rhs(u.map((v, i) => v + dt * at(k3, i)))
    u = u.map((v, i) => (i === 0 ? 0 : v + (dt / 6) * (at(k1, i) + 2 * at(k2, i) + 2 * at(k3, i) + at(k4, i))))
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
      let wrapped = ((((theta + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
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

// =================================================================================================
// LIVE TYPESCRIPT COUPLED 4x4 MULTI-VERTEX X_0-X_5 DELTA_FP ORBIT QUADRATURE (FIXES M4!)
// =================================================================================================

function solveLinear4x4(aIn: number[][], bIn: readonly number[]): number[] {
  const a = aIn.map((row) => row.slice())
  const b = bIn.slice()
  for (let col = 0; col < 4; col += 1) {
    let piv = col
    let best = Math.abs(at(rowOf(a, col), col))
    for (let r = col + 1; r < 4; r += 1) {
      const v = Math.abs(at(rowOf(a, r), col))
      if (v > best) {
        best = v
        piv = r
      }
    }
    if (piv !== col) {
      const tmpR = rowOf(a, col)
      a[col] = rowOf(a, piv)
      a[piv] = tmpR
      const tmpB = at(b, col)
      b[col] = at(b, piv)
      b[piv] = tmpB
    }
    const diag = at(rowOf(a, col), col)
    const aCol = rowOf(a, col)
    const bCol = at(b, col)
    for (let r = col + 1; r < 4; r += 1) {
      const aR = rowOf(a, r)
      const fac = at(aR, col) / diag
      for (let c = col + 1; c < 4; c += 1) {
        aR[c] = at(aR, c) - fac * at(aCol, c)
      }
      b[r] = at(b, r) - fac * bCol
    }
  }
  const x = [0, 0, 0, 0]
  for (let i = 3; i >= 0; i -= 1) {
    const aI = rowOf(a, i)
    let s = at(b, i)
    for (let c = i + 1; c < 4; c += 1) s -= at(aI, c) * at(x, c)
    x[i] = s / at(aI, i)
  }
  return x
}

function det4x4(mIn: number[][]): number {
  const a = mIn.map((row) => row.slice())
  let det = 1.0
  for (let col = 0; col < 4; col += 1) {
    let piv = col
    let best = Math.abs(at(rowOf(a, col), col))
    for (let r = col + 1; r < 4; r += 1) {
      const v = Math.abs(at(rowOf(a, r), col))
      if (v > best) {
        best = v
        piv = r
      }
    }
    if (best < 1e-18) return 0
    if (piv !== col) {
      const tmp = rowOf(a, col)
      a[col] = rowOf(a, piv)
      a[piv] = tmp
      det = -det
    }
    const aCol = rowOf(a, col)
    const diag = at(aCol, col)
    det *= diag
    for (let r = col + 1; r < 4; r += 1) {
      const aR = rowOf(a, r)
      const fac = at(aR, col) / diag
      for (let c = col + 1; c < 4; c += 1) {
        aR[c] = at(aR, c) - fac * at(aCol, c)
      }
    }
  }
  return det
}

function evalCoupledTwoVertexSliceTS(
  gaugeId: 1 | 2,
  z1Re: number,
  z2Re: number,
  z3Re: number,
  xi: readonly number[],
  withExpWeights = true,
): { f: number[]; jac: number[][]; det: number; offdiagNorm: number; blockdiagDetShift: number } {
  const tauS = Math.sqrt(Math.max(0.5 - z1Re, 0.18))
  const rS = Math.sqrt(Math.max(0.5 * (z2Re + z3Re), 0.5))
  const aniso = Math.max(-0.25, Math.min(0.25, z3Re - z2Re))
  const verts: number[][] = [
    [tauS, 0, 0, 0],
    [0, rS, 0, 0],
    [0, -0.5 * rS, 0.8660254037844386 * rS, 0],
    [0, 0, 0, rS * (1 + 0.25 * aniso)],
  ]
  const x0: [number, number, number, number] = [0.22 * tauS + at(xi, 0), 0.14 * rS + at(xi, 1), 0.1 * rS, 0.12 * rS]
  const x5: [number, number, number, number] = [-0.24 * tauS + at(xi, 2), -0.16 * rS + at(xi, 3), 0.12 * rS, -0.14 * rS]
  const s = new Array<number>(9).fill(0)
  const ds: number[][] = Array.from({ length: 9 }, () => [0, 0, 0, 0])
  for (let a = 0; a < 4; a += 1) {
    const va = rowOf(verts, a)
    const dt0 = x0[0] - at(va, 0)
    const dx0 = x0[1] - at(va, 1)
    const dy0 = x0[2] - at(va, 2)
    const dz0 = x0[3] - at(va, 3)
    s[a] = -dt0 * dt0 + dx0 * dx0 + dy0 * dy0 + dz0 * dz0
    const dsa = rowOf(ds, a)
    dsa[0] = -2 * dt0
    dsa[1] = 2 * dx0

    const dt5 = x5[0] - at(va, 0)
    const dx5 = x5[1] - at(va, 1)
    const dy5 = x5[2] - at(va, 2)
    const dz5 = x5[3] - at(va, 3)
    s[4 + a] = -dt5 * dt5 + dx5 * dx5 + dy5 * dy5 + dz5 * dz5
    const ds5 = rowOf(ds, 4 + a)
    ds5[2] = -2 * dt5
    ds5[3] = 2 * dx5
  }
  const dt05 = x0[0] - x5[0]
  const dx05 = x0[1] - x5[1]
  const dy05 = x0[2] - x5[2]
  const dz05 = x0[3] - x5[3]
  const s8 = -dt05 * dt05 + dx05 * dx05 + dy05 * dy05 + dz05 * dz05
  s[8] = s8
  const ds8 = rowOf(ds, 8)
  ds8[0] = -2 * dt05
  ds8[1] = 2 * dx05
  ds8[2] = 2 * dt05
  ds8[3] = -2 * dx05

  const s0 = at(s, 0)
  const s1 = at(s, 1)
  const s2 = at(s, 2)
  const s3 = at(s, 3)
  const s4 = at(s, 4)
  const s5 = at(s, 5)
  const s6 = at(s, 6)
  const s7 = at(s, 7)

  const t05 = Math.tanh(0.35 * s8)
  const dt05Ds8 = 0.35 * (1 - t05 * t05)
  const dfDs: number[][] = Array.from({ length: 4 }, () => new Array<number>(9).fill(0))
  const r0 = rowOf(dfDs, 0)
  const r1 = rowOf(dfDs, 1)
  const r2 = rowOf(dfDs, 2)
  const r3 = rowOf(dfDs, 3)
  let f: number[]

  if (gaugeId === 1) {
    f = [
      s0 - s1 + 0.55 * (s4 - s5) + 0.18 * t05 + 0.38,
      s1 - s2 - 0.5 * (s5 - s6) - 0.15 * t05 + 0.28,
      s4 - s5 - 0.55 * (s0 - s1) + 0.16 * t05 - 0.34,
      s5 - s6 + 0.5 * (s1 - s2) - 0.14 * t05 + 0.22,
    ]
    r0[0] = 1
    r0[1] = -1
    r0[4] = 0.55
    r0[5] = -0.55
    r0[8] = 0.18 * dt05Ds8
    r1[1] = 1
    r1[2] = -1
    r1[5] = -0.5
    r1[6] = 0.5
    r1[8] = -0.15 * dt05Ds8
    r2[0] = -0.55
    r2[1] = 0.55
    r2[4] = 1
    r2[5] = -1
    r2[8] = 0.16 * dt05Ds8
    r3[1] = 0.5
    r3[2] = -0.5
    r3[5] = 1
    r3[6] = -1
    r3[8] = -0.14 * dt05Ds8
  } else {
    const l0 = s0 - s3 + 0.3 * (s1 - s2) + 0.55 * (s4 - s7) + 0.18 * t05 - 0.45
    const l1 = s1 - s2 - 0.25 * (s0 - s3) - 0.5 * (s5 - s6) - 0.15 * t05 + 0.52
    const l2 = s4 - s7 + 0.28 * (s5 - s6) - 0.55 * (s0 - s3) - 0.16 * t05 + 0.4
    const l3 = s5 - s6 - 0.22 * (s4 - s7) + 0.5 * (s1 - s2) + 0.14 * t05 - 0.36
    const clamp = (x: number) => Math.max(-35, Math.min(35, x))
    const p0 = withExpWeights ? Math.exp(clamp(3.2 * s0 - 2.4 * s8)) : 1.0
    const p1 = withExpWeights ? Math.exp(clamp(2.8 * s1 - 2.0 * s2)) : 1.0
    const p2 = withExpWeights ? Math.exp(clamp(3.2 * s4 + 2.4 * s8)) : 1.0
    const p3 = withExpWeights ? Math.exp(clamp(2.8 * s5 - 2.0 * s6)) : 1.0
    const kW = withExpWeights ? 1.0 : 0.0
    f = [p0 * l0, p1 * l1, p2 * l2, p3 * l3]

    r0[0] = p0 * (1 + kW * 3.2 * l0)
    r0[1] = p0 * 0.3
    r0[2] = p0 * -0.3
    r0[3] = p0 * -1
    r0[4] = p0 * 0.55
    r0[7] = p0 * -0.55
    r0[8] = p0 * (0.18 * dt05Ds8 - kW * 2.4 * l0)

    r1[0] = p1 * -0.25
    r1[1] = p1 * (1 + kW * 2.8 * l1)
    r1[2] = p1 * (-1 - kW * 2.0 * l1)
    r1[3] = p1 * 0.25
    r1[5] = p1 * -0.5
    r1[6] = p1 * 0.5
    r1[8] = p1 * (-0.15 * dt05Ds8)

    r2[0] = p2 * -0.55
    r2[3] = p2 * 0.55
    r2[4] = p2 * (1 + kW * 3.2 * l2)
    r2[5] = p2 * 0.28
    r2[6] = p2 * -0.28
    r2[7] = p2 * -1
    r2[8] = p2 * (-0.16 * dt05Ds8 + kW * 2.4 * l2)

    r3[1] = p3 * 0.5
    r3[2] = p3 * -0.5
    r3[4] = p3 * -0.22
    r3[5] = p3 * (1 + kW * 2.8 * l3)
    r3[6] = p3 * (-1 - kW * 2.0 * l3)
    r3[7] = p3 * 0.22
    r3[8] = p3 * (0.14 * dt05Ds8)
  }

  const jac: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let p = 0; p < 4; p += 1) {
    const dfP = rowOf(dfDs, p)
    const jP = rowOf(jac, p)
    for (let q = 0; q < 4; q += 1) {
      let acc = 0
      for (let a = 0; a < 9; a += 1) acc += at(dfP, a) * at(rowOf(ds, a), q)
      jP[q] = acc
    }
  }
  const det = det4x4(jac)
  let offSq = 0
  for (let p = 0; p < 2; p += 1) {
    for (let q = 2; q < 4; q += 1) {
      const aPQ = at(rowOf(jac, p), q)
      const aQP = at(rowOf(jac, q), p)
      offSq += aPQ * aPQ + aQP * aQP
    }
  }
  const j0 = rowOf(jac, 0)
  const j1 = rowOf(jac, 1)
  const j2 = rowOf(jac, 2)
  const j3 = rowOf(jac, 3)
  const det00 = at(j0, 0) * at(j1, 1) - at(j0, 1) * at(j1, 0)
  const det11 = at(j2, 2) * at(j3, 3) - at(j2, 3) * at(j3, 2)
  const blockdiagDetShift = Math.abs(det - det00 * det11) / Math.max(Math.abs(det), 1e-30)
  return { f, jac, det, offdiagNorm: Math.sqrt(offSq), blockdiagDetShift }
}

function independentCoupled4DFpOrbitCheck(includeFpDet: boolean): {
  gaugeRelErr: number
  minOffdiagNorm: number
  minBlockdiagDetShift: number
} {
  const ghX = [-1.224744871391589, 0, 1.224744871391589] as const
  const ghW = [1 / 6, 2 / 3, 1 / 6] as const
  const pts: Array<{ z1: number; z2: number; z3: number; obs: number }> = [
    { z1: -0.22, z2: 1.12, z3: 1.15, obs: 0.42 },
    { z1: -0.58, z2: 1.24, z3: 1.19, obs: 0.78 },
  ]
  let minOff = Number.POSITIVE_INFINITY
  let minShift = Number.POSITIVE_INFINITY

  const evalGaugeExp = (gaugeId: 1 | 2): number => {
    let num = 0
    let den = 0
    for (const pt of pts) {
      const xi = [0, 0, 0, 0]
      if (gaugeId === 2) {
        for (let iter = 0; iter < 20; iter += 1) {
          const ev = evalCoupledTwoVertexSliceTS(2, pt.z1, pt.z2, pt.z3, xi, false)
          if (Math.hypot(...ev.f) < 1e-13) break
          const dxi = solveLinear4x4(ev.jac, ev.f)
          const sn = Math.hypot(...dxi)
          const damp = sn > 0.5 ? 0.5 / sn : 1.0
          for (let q = 0; q < 4; q += 1) xi[q] = at(xi, q) - damp * at(dxi, q)
        }
      }
      for (let iter = 0; iter < 24; iter += 1) {
        const ev = evalCoupledTwoVertexSliceTS(gaugeId, pt.z1, pt.z2, pt.z3, xi, true)
        if (Math.hypot(...ev.f) < 1e-13) break
        const dxi = solveLinear4x4(ev.jac, ev.f)
        const sn = Math.hypot(...dxi)
        const damp = sn > 0.5 ? 0.5 / sn : 1.0
        for (let q = 0; q < 4; q += 1) xi[q] = at(xi, q) - damp * at(dxi, q)
      }
      const rootEv = evalCoupledTwoVertexSliceTS(gaugeId, pt.z1, pt.z2, pt.z3, xi, true)
      assertCondition(Math.hypot(...rootEv.f) < 1e-10, `TS coupled slice root failed for gauge ${gaugeId}`)
      if (rootEv.offdiagNorm < minOff) minOff = rootEv.offdiagNorm
      if (rootEv.blockdiagDetShift < minShift) minShift = rootEv.blockdiagDetShift
      const jInv: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (let col = 0; col < 4; col += 1) {
        const e = [0, 0, 0, 0]
        e[col] = 1
        const sol = solveLinear4x4(rootEv.jac, e)
        for (let row = 0; row < 4; row += 1) rowOf(jInv, row)[col] = at(sol, row)
      }
      const eps = 2e-6
      const s2e = Math.SQRT2 * eps
      const invDet = 1 / Math.abs(rootEv.det)
      let wAcc = 0
      for (let i0 = 0; i0 < 3; i0 += 1) {
        const gx0 = at(ghX, i0)
        const gw0 = at(ghW, i0)
        for (let i1 = 0; i1 < 3; i1 += 1) {
          const gx1 = at(ghX, i1)
          const gw1 = gw0 * at(ghW, i1)
          for (let i2 = 0; i2 < 3; i2 += 1) {
            const gx2 = at(ghX, i2)
            const gw2 = gw1 * at(ghW, i2)
            for (let i3 = 0; i3 < 3; i3 += 1) {
              const gx3 = at(ghX, i3)
              const wt = gw2 * at(ghW, i3)
              const y = [s2e * gx0, s2e * gx1, s2e * gx2, s2e * gx3]
              const xq = xi.slice()
              for (let p = 0; p < 4; p += 1) {
                const jInvP = rowOf(jInv, p)
                let acc = at(xq, p)
                for (let q = 0; q < 4; q += 1) acc += at(jInvP, q) * at(y, q)
                xq[p] = acc
              }
              const loc = evalCoupledTwoVertexSliceTS(gaugeId, pt.z1, pt.z2, pt.z3, xq)
              const f2 =
                (at(loc.f, 0) ** 2 + at(loc.f, 1) ** 2 + at(loc.f, 2) ** 2 + at(loc.f, 3) ** 2) / (2 * eps * eps)
              const t2 = gx0 ** 2 + gx1 ** 2 + gx2 ** 2 + gx3 ** 2
              const baseW = wt * Math.exp(t2 - f2) * invDet
              wAcc += includeFpDet ? baseW * Math.abs(loc.det) : baseW
            }
          }
        }
      }
      num += pt.obs * wAcc
      den += wAcc
    }
    return num / den
  }

  const g1 = evalGaugeExp(1)
  const g2 = evalGaugeExp(2)
  return {
    gaugeRelErr: Math.abs(g1 - g2) / Math.max(Math.abs(g1), 1e-30),
    minOffdiagNorm: minOff,
    minBlockdiagDetShift: minShift,
  }
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT 5D CASIMIR (zeta(5), 15/16) + EINSTEIN-FRAME BARRIER + NON-CIRCULAR KK
// =================================================================================================

const ZETA_5_EXACT = 1.03692775514336992633

function independent5DCasimirCoefficient(): {
  zeta5: number
  eta5: number
  cCas5D: number
  dualRelErr: number
} {
  const nModes = 2000
  let sZeta = 0
  let sEta = 0
  for (let n = nModes; n >= 1; n -= 1) {
    const term = n ** -5
    sZeta += term
    sEta += (n % 2 === 1 ? 1 : -1) * term
  }
  const zeta5 = sZeta + 1 / (4 * nModes ** 4) - 1 / (2 * nModes ** 5) + 5 / (12 * nModes ** 6) - 7 / (24 * nModes ** 8)
  const eta5 = sEta + 0.5 / (nModes + 1) ** 5
  const cCasNum = (3 / (64 * Math.PI * Math.PI)) * eta5 * (16 - 4)
  const cCasExact = ((3 * ZETA_5_EXACT) / (64 * Math.PI * Math.PI)) * (15 / 16) * (16 - 4)
  const dualRelErr = Math.max(
    Math.abs(cCasNum - cCasExact) / cCasExact,
    Math.abs(zeta5 - ZETA_5_EXACT) / ZETA_5_EXACT,
    Math.abs(eta5 / zeta5 - 15 / 16),
  )
  return { zeta5, eta5, cCas5D: cCasNum, dualRelErr }
}

function independentCasimirRadionAudit(options: {
  l5: number
  cCasScale: number
  uUpScale: number
  gWarpMultiplier: number
  alphaWarpMix: number
}): {
  vMin: number
  gradPhiAtTarget: number
  phiBarrierPeak: number
  vBarrierPeak: number
  vPpBarrierPeak: number
  h11: number
  detH: number
  lambdaMin: number
  lambdaMax: number
} {
  const kGolden = Math.log(0.5 * (1 + Math.sqrt(5)))
  const phi0 = kGolden * options.l5
  const cCas5D = ((3 * ZETA_5_EXACT) / (64 * Math.PI * Math.PI)) * (15 / 16) * (16 - 4)
  const cCas = cCas5D * options.cCasScale
  const beta = 2.0
  const epsDs = 0.02
  const c4 = cCas5D / phi0 ** 4
  const etaB = (2 - 2 * epsDs + 4 / phi0) / (2 + beta)
  const etaU = 1 + epsDs - etaB
  const bGw = etaB * c4
  const uUp = options.uUpScale * etaU * c4

  const evalPot = (phi: number, sigma: number) => {
    const e2 = Math.exp(-2 * (phi - phi0))
    const e4 = e2 * e2
    const eb = Math.exp(-beta * (phi - phi0))
    const ds = sigma - 1.0
    const fSig = 1 + options.alphaWarpMix * ds + 0.2 * ds * ds
    const dfSig = options.alphaWarpMix + 0.4 * ds
    const d2fSig = 0.4
    const vSig = 0.25 / sigma ** 4 - 0.5 / sigma ** 2 + 0.25
    const dvSig = -1 / sigma ** 5 + 1 / sigma ** 3
    const d2vSig = 5 / sigma ** 6 - 3 / sigma ** 4
    const invP4 = 1 / phi ** 4
    const invP5 = invP4 / phi
    const invP6 = invP5 / phi
    const g = bGw * eb + vSig - cCas * fSig * invP4
    const gP = -beta * bGw * eb + 4 * cCas * fSig * invP5
    const gPP = beta * beta * bGw * eb - 20 * cCas * fSig * invP6
    const gS = dvSig - cCas * dfSig * invP4
    const gSS = d2vSig - cCas * d2fSig * invP4
    const gPS = 4 * cCas * dfSig * invP5
    return {
      val: uUp * e2 + e4 * g,
      dPhi: -2 * uUp * e2 + e4 * (gP - 4 * g),
      h11: 4 * uUp * e2 + e4 * (gPP - 8 * gP + 16 * g),
      h12: e4 * (gPS - 4 * gS),
      h22: e4 * gSS,
    }
  }

  const atMin = evalPot(phi0, 1.0)
  // Locate true Einstein-frame barrier peak phi_bar > phi0
  let phiBar = phi0 + 0.55
  for (let iter = 0; iter < 40; iter += 1) {
    const ev = evalPot(phiBar, 1.0)
    if (Math.abs(ev.dPhi) < 1e-15) break
    const step = Math.max(-0.25, Math.min(0.25, ev.dPhi / ev.h11))
    phiBar -= step
  }
  const atBar = evalPot(phiBar, 1.0)

  // Non-circular physical KK Schur complement S_hat_KK = sum_{n=1}^{64} (C_n C_n^T) / M_{KK,n}^2
  const cPhiScale = Math.sqrt(cCas5D) / (phi0 * phi0)
  const cSigScale = 0.35
  let s11 = 0
  let s12 = 0
  let s22 = 0
  for (let n = 1; n <= 64; n += 1) {
    const mSq = ((Math.PI * n) / options.l5) ** 2
    const sign = n % 2 === 1 ? 1 : -1
    const cPhi = (cPhiScale * sign) / Math.sqrt(n)
    const cSig = cSigScale / Math.sqrt(n)
    s11 += (cPhi * cPhi) / mSq
    s12 += (cPhi * cSig) / mSq
    s22 += (cSig * cSig) / mSq
  }
  const detBare = atMin.h11 * atMin.h22 - atMin.h12 * atMin.h12
  const qa = s11 * s22 - s12 * s12
  const qb = -(atMin.h11 * s22 + atMin.h22 * s11 - 2 * atMin.h12 * s12)
  const disc = Math.sqrt(Math.max(qb * qb - 4 * qa * detBare, 0))
  const deltaCrit = (-qb - disc) / (2 * qa)
  const gCrit = Math.sqrt(Math.max(deltaCrit, 0))
  const gUse = options.gWarpMultiplier * gCrit
  const delta = gUse * gUse

  const h11 = atMin.h11 - delta * s11
  const h12 = atMin.h12 - delta * s12
  const h22 = atMin.h22 - delta * s22
  const detH = h11 * h22 - h12 * h12
  const tr = h11 + h22
  const eigDisc = Math.sqrt((h11 - h22) ** 2 + 4 * h12 * h12)
  return {
    vMin: atMin.val,
    gradPhiAtTarget: atMin.dPhi,
    phiBarrierPeak: phiBar,
    vBarrierPeak: atBar.val,
    vPpBarrierPeak: atBar.h11,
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
  assertCondition(
    payload.disclosure.k_continuous_fixed === 7 && payload.disclosure.k_continuous_per_shell_tuned === 2,
    `${expectedMode}: explicit fixed vs per-shell parameter disclosure`,
  )

  // Part 1 validation
  const p1 = payload.part1_hyperboloidal_excision
  assertCondition(
    p1.background_model.includes('Fixed Schwarzschild') && p1.background_model.includes('no dynamical metric backreaction'),
    `${expectedMode}: explicit fixed-Schwarzschild scope string`,
  )
  assertCondition(p1.strand_sbp42_identity_err < 1e-14, `${expectedMode}: SBP 4-2 identity err`)
  for (const row of [p1.ell0_n128_rk4, p1.ell0_n256_rk4, p1.ell0_n512_rk4, p1.ell0_n256_ssprk54, p1.ell2_qnm_ringdown]) {
    assertCondition(row.outflow_only_verified_every_step, `${expectedMode}: outflow-only failed on ${row.label}`)
    assertCondition(row.excision_lambda_in < 0 && row.excision_lambda_out < 0, `${expectedMode}: excision speeds < 0 on ${row.label}`)
    assertCondition(row.max_excision_char_speed < 0, `${expectedMode}: max excision speed < 0 on ${row.label}`)
    assertCondition(row.scri_lambda_in === 0 && row.scri_lambda_out > 0, `${expectedMode}: scri^+ speeds on ${row.label}`)
    assertCondition(row.lapse_clamps_triggered === 0 && row.min_lapse_rescaled > 0.6, `${expectedMode}: zero lapse clamps on ${row.label}`)
    assertCondition(row.delta_tau_over_m >= 30.0, `${expectedMode}: evolution duration >= 30 M on ${row.label}`)
    assertCondition(row.monotone_bondi_mass, `${expectedMode}: monotone Bondi mass on ${row.label}`)
    assertCondition(row.m_bh_passive_final > row.m_bh_passive_initial, `${expectedMode}: passive horizon absorption on ${row.label}`)
    assertCondition(row.m_bondi_passive_final < row.m_bondi_passive_initial, `${expectedMode}: passive Bondi mass loss on ${row.label}`)
  }
  assertCondition(p1.bondi_balance_convergence_order >= 3.5, `${expectedMode}: Bondi convergence >= 3.5: ${p1.bondi_balance_convergence_order}`)
  assertCondition(p1.waveform_convergence_order >= 3.5, `${expectedMode}: waveform convergence >= 3.5: ${p1.waveform_convergence_order}`)
  assertCondition(p1.ell0_n512_rk4.bondi_balance_rel_err < 1e-7, `${expectedMode}: N=512 Bondi balance < 1e-7`)
  assertCondition(p1.dual_integrator_waveform_rel_err < 1e-6, `${expectedMode}: RK4 vs CK-RK54 waveform agreement`)
  assertCondition(p1.dual_integrator_bondi_rel_err < 1e-9, `${expectedMode}: RK4 vs CK-RK54 Bondi mass agreement`)
  assertCondition(p1.ell0_n512_rk4.scri_ringdown_decay_ratio < 0.05, `${expectedMode}: ell=0 scri^+ decay`)
  assertCondition(
    p1.ell0_n512_rk4.price_tail_exponent_measured !== null &&
      p1.ell0_n512_rk4.price_tail_exponent_measured > 1.5 &&
      p1.ell0_n512_rk4.price_tail_exponent_measured < 2.6,
    `${expectedMode}: ell=0 scri^+ Price tail near u^-2: ${p1.ell0_n512_rk4.price_tail_exponent_measured}`,
  )
  assertCondition(
    p1.ell2_qnm_ringdown.price_tail_exponent_measured === null,
    `${expectedMode}: ell=2 QNM row must use null (no 0.0 sentinel) for price_tail_exponent_measured`,
  )
  assertCondition(p1.qnm_re_rel_err < 0.02 && p1.qnm_im_rel_err < 0.05, `${expectedMode}: ell=2 QNM vs Leaver`)
  const neg = p1.superhorizon_negative_control
  assertCondition(neg.outflow_only_causality_violated && neg.excision_lambda_out > 0.1, `${expectedMode}: super-horizon incoming mode`)
  assertCondition(neg.incoming_mode_admitted_at_cut && neg.incoming_drive_pure_energy_balance_rel_err > 1.0, `${expectedMode}: incoming mode breaks pure energy balance`)
  assertCondition(neg.clamped_dirichlet_rad_fraction_shift > 0.10, `${expectedMode}: clamped mirror distorts radiated fraction`)

  // Part 2 validation
  const p2 = payload.part2_curved_multivertex_regge_fp
  assertCondition(p2.zero_regulator_alpha === 0, `${expectedMode}: zero regulator alpha = 0`)
  assertCondition(p2.interior_vertices_in_gauge_orbit === 2 && p2.gauge_parameters_dim === 4, `${expectedMode}: 2-vertex 4D orbit`)
  assertCondition(p2.min_fp_offdiag_block_norm > 0.1, `${expectedMode}: strictly nonzero X_0-X_5 off-diagonal 2x2 blocks`)
  assertCondition(p2.min_fp_blockdiag_det_shift > 0.05, `${expectedMode}: s_05 + cross coupling shifts det(J) away from block-diagonal`)
  const expectedRows = expectedMode === 'full' ? 5 : 3
  assertCondition(p2.d2_rows.length === expectedRows && p2.d3_rows.length === expectedRows, `${expectedMode}: Lambda row count`)
  for (const row of [...p2.d2_rows, ...p2.d3_rows]) {
    assertCondition(row.fp_evaluated_every_node_both_methods, `${expectedMode}: FP evaluated every node in both methods`)
    assertCondition(row.min_fp_offdiag_block_norm > 0.1 && row.min_fp_blockdiag_det_shift > 0.05, `${expectedMode}: coupled X_0-X_5 blocks d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.saddle_grad_norm < 1e-11, `${expectedMode}: saddle convergence d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.max_abs_deficit_angle_at_saddle > 0.1, `${expectedMode}: nonzero curvature d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.crossed_sheet_a_minus_one && row.crossed_sheet_v_minus_one, `${expectedMode}: sheet crossings d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.dual_method_rel_err_with_fp < 1e-4, `${expectedMode}: dual method with FP < 1e-4 d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.with_fp_gauge_rel_err_vol < 2e-5 && row.with_fp_gauge_rel_err_area < 2e-5, `${expectedMode}: with-FP invariance d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.without_fp_gauge_rel_err_vol > 0.05 && row.without_fp_gauge_rel_err_area > 0.15, `${expectedMode}: without-FP breakdown d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.without_fp_gauge_rel_err_vol > 1000 * row.with_fp_gauge_rel_err_vol, `${expectedMode}: >1000x FP suppression factor d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.principal_branch_control_rel_err > 1e10, `${expectedMode}: principal-branch control failure d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.fp_det_ratio_span > 50, `${expectedMode}: nontrivial 4x4 FP Jacobian span`)
  }

  // Part 3 validation
  const p3 = payload.part3_casimir_desitter_uplift
  assertCondition(p3.kk_schur_noncircular, `${expectedMode}: non-circular KK Schur flag`)
  assertCondition(Math.abs(p3.antiperiodic_factor_15_over_16 - 15 / 16) < 1e-15, `${expectedMode}: 5D anti-periodic factor 15/16`)
  assertCondition(p3.c_casimir_5d_dual_method_rel_err < 1e-12, `${expectedMode}: 5D zeta(5) Casimir sum vs exact`)
  assertCondition(p3.all_shells_metastable_ds, `${expectedMode}: all L_5 shells metastable dS`)
  assertCondition(p3.all_shells_true_barrier_peak, `${expectedMode}: all L_5 shells true Einstein-frame barrier peak`)
  assertCondition(p3.all_no_casimir_controls_runaway, `${expectedMode}: all no-Casimir controls runaway`)
  assertCondition(p3.all_warp_violation_controls_tachyonic, `${expectedMode}: all warp-violation controls tachyonic`)
  assertCondition(p3.shell_scan.length === 5, `${expectedMode}: 5 discrete L_5 shells`)
  for (const s of p3.shell_scan) {
    assertCondition(s.v_min_rescaled > 0 && s.v_min_physical > 0, `${expectedMode}: positive dS minimum at L5=${s.l5_shells}`)
    assertCondition(s.grad_norm_at_min < 1e-12, `${expectedMode}: exact stationary gradient at L5=${s.l5_shells}`)
    assertCondition(
      s.true_barrier_peak_verified &&
        s.phi_barrier_peak > s.phi_min &&
        Math.abs(s.grad_phi_at_barrier_peak) < 1e-14 &&
        s.v_pp_at_barrier_peak < 0 &&
        s.barrier_height_rescaled > 0 &&
        s.asymptotic_v_at_infinity === 0,
      `${expectedMode}: true Einstein-frame barrier peak at L5=${s.l5_shells}`,
    )
    assertCondition(s.hess_relaxed_h11 > 0 && s.hess_relaxed_det > 0 && s.hess_relaxed_lambda_min > 0, `${expectedMode}: PD relaxed Hessian at L5=${s.l5_shells}`)
    assertCondition(s.kk_g_warp_phys < s.kk_g_warp_crit, `${expectedMode}: g_warp_phys < g_warp_crit at L5=${s.l5_shells}`)
    assertCondition(s.kk_backreaction_ppm < 10.0, `${expectedMode}: small ppm KK backreaction at L5=${s.l5_shells}`)
    assertCondition(s.no_casimir_max_grad_phi < 0, `${expectedMode}: runaway gradient without Casimir at L5=${s.l5_shells}`)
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
  console.log('HYPERBOLOIDAL EXCISION RINGDOWN, CURVED MULTI-VERTEX REGGE FP THIMBLES & 5D CASIMIR DS LAB')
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
  assertCondition(
    loopCheck.twoPiFlipErr < 1e-14 && loopCheck.fourPiReturnErr < 1e-14 && loopCheck.cauchyModulus < 1e-14,
    'TS multi-sheet 4pi Cauchy check',
  )

  const liveFpWithDet = independentCoupled4DFpOrbitCheck(true)
  assertCondition(
    liveFpWithDet.minOffdiagNorm > 0.01 && liveFpWithDet.minBlockdiagDetShift > 0.1,
    `TS live coupled 4x4 X_0-X_5 Jacobian coupling: off=${liveFpWithDet.minOffdiagNorm}, shift=${liveFpWithDet.minBlockdiagDetShift}`,
  )
  assertCondition(
    liveFpWithDet.gaugeRelErr < 1e-8,
    `TS live coupled 4D FP gauge-slice invariance: rel_err=${liveFpWithDet.gaugeRelErr}`,
  )

  const cas5D = independent5DCasimirCoefficient()
  assertCondition(cas5D.dualRelErr < 1e-12, `TS 5D zeta(5) Casimir dual rel err=${cas5D.dualRelErr}`)
  assertCondition(
    Math.abs(cas5D.cCas5D - full.part3_casimir_desitter_uplift.c_casimir_5d_exact_zeta) / cas5D.cCas5D < 1e-12,
    'TS vs Rust 5D Casimir coefficient agreement',
  )

  const casBm = independentCasimirRadionAudit({
    l5: 34,
    cCasScale: 1.0,
    uUpScale: 1.0,
    gWarpMultiplier: 0.001,
    alphaWarpMix: 0.08,
  })
  const rustBm = full.part3_casimir_desitter_uplift.shell_scan.find((r) => r.l5_shells === 34)!
  assertCondition(
    Math.abs(casBm.vMin - rustBm.v_min_rescaled) / rustBm.v_min_rescaled < 1e-4,
    `TS vs Rust Casimir V_min agreement: ts=${casBm.vMin}, rust=${rustBm.v_min_rescaled}`,
  )
  assertCondition(
    Math.abs(casBm.phiBarrierPeak - rustBm.phi_barrier_peak) < 1e-4 &&
      casBm.vBarrierPeak > casBm.vMin &&
      casBm.vPpBarrierPeak < 0,
    `TS vs Rust Einstein-frame barrier peak agreement: ts=${casBm.phiBarrierPeak}, rust=${rustBm.phi_barrier_peak}`,
  )
  assertCondition(casBm.vMin > 0 && casBm.h11 > 0 && casBm.detH > 0 && casBm.lambdaMin > 0, 'TS Casimir dS PD Hessian')

  // 3. Static Lean 4.35.0 hygiene + fail-closed note/style audit across all 4 owned files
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

  // Fail closed if the technical note is missing (no try/catch swallow!)
  const noteSrc = readFileSync(notePath, 'utf8')
  assertCondition(noteSrc.length > 500, 'Technical note must exist and be non-trivial')
  const ownedTexts: Array<[string, string]> = [
    ['lean', leanSrc],
    ['rust', readFileSync(rustSrcPath, 'utf8')],
    ['note', noteSrc],
  ]
  const stylePatterns: Array<[RegExp, string]> = [
    [/\b(?:round16|track16|frontier16|r16)\b/i, 'prohibited phase/track identifier'],
    [/\u2014/, 'em-dash character'],
  ]
  for (const [tag, text] of ownedTexts) {
    for (const [re, label] of stylePatterns) {
      assertCondition(!re.test(text), `Style violation in ${tag}: found ${label}`)
    }
  }

  // 4. Live perturbed-computation mutant suite (11 distinct physics/numerical mutants, all live!)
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
        assertCondition(
          full.part1_hyperboloidal_excision.superhorizon_negative_control.incoming_mode_admitted_at_cut,
          'Rust control confirms admitted incoming mode at super-horizon cut',
        )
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
      name: 'Omitting coupled 4x4 multi-vertex Faddeev-Popov |det J| breaks gauge-slice invariance (live TS quadrature)',
      description: 'live 81-node 4D Gauss-Hermite orbit quadrature without |det J| shifts gauge expectation by > 20%',
      run: () => {
        const dropped = independentCoupled4DFpOrbitCheck(false)
        assertNumericMutantRejected(dropped.gaugeRelErr, 0.0, 0.1, 'live_ts_dropped_4d_delta_fp')
      },
    },
    {
      id: 'M6_removed_casimir_stabilization_runaway',
      name: 'Removing 5D bulk Casimir stabilization causes radion runaway',
      description: 'setting c_Cas = 0 makes dV/dphi strictly negative at phi_0 (zero minimum)',
      run: () => {
        const noCas = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 0.0,
          uUpScale: 1.0,
          gWarpMultiplier: 0.001,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => Math.abs(noCas.gradPhiAtTarget) < 1e-12, 'no_casimir_stationarity')
        assertCondition(noCas.gradPhiAtTarget < 0, 'no Casimir must produce negative runaway slope')
      },
    },
    {
      id: 'M7_violated_warp_constraint_tachyon',
      name: 'Violating non-circular KK warp-factor bound produces a tachyonic negative Hessian eigenvalue',
      description: 'setting g_warp = 1.5 * g_crit drives det(H_relaxed) < 0 and lambda_min < 0',
      run: () => {
        const badWarp = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 1.0,
          uUpScale: 1.0,
          gWarpMultiplier: 1.5,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => badWarp.lambdaMin > 0 && badWarp.detH > 0, 'warp_violation_tachyon')
      },
    },
    {
      id: 'M8_removed_tier2_uplift_ads_collapse',
      name: 'Removing Tier-2 Einstein-frame uplift drops minimum from de Sitter (V > 0) into AdS (V < 0)',
      description: 'setting U_up = 0 leaves negative Casimir AdS minimum V_min < 0',
      run: () => {
        const noUplift = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 1.0,
          uUpScale: 0.0,
          gWarpMultiplier: 0.001,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => noUplift.vMin > 0, 'removed_tier2_uplift_ads')
      },
    },
    {
      id: 'M9_flipped_casimir_fermion_sign',
      name: 'Flipping 5D bulk Casimir sign eliminates the stabilizing radion minimum',
      description: 'positive Casimir (c_Cas < 0) breaks stationarity and reverses curvature',
      run: () => {
        const flippedCas = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: -1.0,
          uUpScale: 1.0,
          gWarpMultiplier: 0.001,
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
          uUpScale: 1.0,
          gWarpMultiplier: 0.001,
          alphaWarpMix: 8000.0,
        })
        assertMutantRejected(() => badMix.detH > 0 && badMix.lambdaMin > 0, 'excessive_warp_mixing_tachyon')
      },
    },
    {
      id: 'M11_over_uplifted_barrier_destruction',
      name: 'Over-uplifting U_up beyond the de Sitter window destroys stationarity and the metastable barrier',
      description: 'multiplying U_up by 3.0 eliminates the local dS minimum (dV/dphi < 0 at phi_0)',
      run: () => {
        const overUp = independentCasimirRadionAudit({
          l5: 34,
          cCasScale: 1.0,
          uUpScale: 3.0,
          gWarpMultiplier: 0.001,
          alphaWarpMix: 0.08,
        })
        assertMutantRejected(() => Math.abs(overUp.gradPhiAtTarget) < 1e-12, 'over_uplifted_stationarity')
        assertCondition(overUp.gradPhiAtTarget < 0, 'over-uplift must destabilize toward phi -> infinity')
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

  console.log(`Part 1 | Background scope            : Fixed Schwarzschild linear scalar (passive Bondi accounting)`)
  console.log(`Part 1 | Strand SBP 4-2 err          : ${p1.strand_sbp42_identity_err.toExponential(2)}`)
  console.log(`Part 1 | Excision speeds (in, out)   : (${p1.ell0_n512_rk4.excision_lambda_in.toFixed(6)}, ${p1.ell0_n512_rk4.excision_lambda_out.toFixed(6)}) < 0`)
  console.log(`Part 1 | Bondi balance N=128/256/512 : ${p1.ell0_n128_rk4.bondi_balance_rel_err.toExponential(2)} -> ${p1.ell0_n256_rk4.bondi_balance_rel_err.toExponential(2)} -> ${p1.ell0_n512_rk4.bondi_balance_rel_err.toExponential(2)} (order p=${p1.bondi_balance_convergence_order.toFixed(3)})`)
  console.log(`Part 1 | Waveform conv / RK4-CK54    : order p=${p1.waveform_convergence_order.toFixed(3)}, dual_err=${p1.dual_integrator_waveform_rel_err.toExponential(2)}`)
  console.log(`Part 1 | ell=0 Price tail / ell=2 QNM: p_tail=${p1.ell0_n512_rk4.price_tail_exponent_measured?.toFixed(3)}, QNM=(${p1.ell2_qnm_ringdown.qnm_omega_re_m?.toFixed(5)}, -${p1.ell2_qnm_ringdown.qnm_omega_im_m?.toFixed(5)}i)`)
  console.log(`Part 1 | Super-horizon control       : lambda_out=+${p1.superhorizon_negative_control.excision_lambda_out.toFixed(4)}, incoming_bal_err=${p1.superhorizon_negative_control.incoming_drive_pure_energy_balance_rel_err.toExponential(2)}, clamped_rad_shift=${p1.superhorizon_negative_control.clamped_dirichlet_rad_fraction_shift.toFixed(4)}`)
  console.log(`Part 2 | Coupled X_0-X_5 FP metrics  : min_offdiag=${p2.min_fp_offdiag_block_norm.toFixed(4)}, min_det_shift=${(p2.min_fp_blockdiag_det_shift * 100).toFixed(2)}%`)
  console.log(`Part 2 | Dual method & deficit       : max_dual_err=${p2.max_dual_method_rel_err.toExponential(2)}, min_deficit=${p2.min_saddle_deficit_angle.toFixed(4)} rad`)
  console.log(`Part 2 | Gauge inv w/ FP vs w/o FP   : with_FP=${p2.max_with_fp_gauge_rel_err.toExponential(2)} vs without_FP>=${(p2.min_without_fp_gauge_rel_err_vol * 100).toFixed(2)}% (<V4>) / >=${(p2.min_without_fp_gauge_rel_err_area * 100).toFixed(2)}% (<A_sl>)`)
  console.log(`Part 2 | Principal-branch failure    : min_rel_err=${p2.min_principal_branch_failure.toExponential(2)}`)
  console.log(`Part 3 | 5D zeta(5) Casimir dual err : c_Cas5D=${p3.c_casimir_5d_exact_zeta.toFixed(8)}, rel_err=${p3.c_casimir_5d_dual_method_rel_err.toExponential(2)}`)
  console.log(`Part 3 | L_5=34 dS min & barrier     : V_min=${bm34.v_min_rescaled.toExponential(3)}, phi_bar=${bm34.phi_barrier_peak.toFixed(4)}, V''(bar)=${bm34.v_pp_at_barrier_peak.toExponential(3)} < 0`)
  console.log(`Part 3 | L_5=34 non-circular KK relax: lam_min=${bm34.hess_relaxed_lambda_min.toExponential(3)}, backreaction=${bm34.kk_backreaction_ppm.toFixed(4)} ppm`)
  console.log(`Part 3 | Neg controls (noCas/badWarp): runaway=${p3.all_no_casimir_controls_runaway}, tachyon=${p3.all_warp_violation_controls_tachyonic}`)
  console.log(`Mutants                              : ${mutantSummary.killed}/${mutantSummary.total} KILLED (0 survived)`)
  console.log(`Assertions                           : ${passedAssertions} PASSED`)
  console.log('VERDICT                              : PASS')
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
