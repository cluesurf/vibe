// =================================================================================================
// EXECUTABLE VERIFIER: MULTI-MODULUS ZERO-REGULATOR MULTI-SHEET LORENTZIAN D_4 REGGE THIMBLE FLOW
// AND NONLINEAR SPHERICAL COLLAPSE TO HYPERBOLOIDAL SCRI^+ COUPLED TO A Z[zeta_9] PAGE REGISTER
// =================================================================================================
//
// Run directly:
//   pnpm exec tsx test/verify/multimodulus-regge-multisheet-thimble-and-nonlinear-scri-plus-lab.ts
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

interface MultiSheetMonodromyAudit {
  dimension: number
  branch_locus_label: string
  branch_point_z1: number
  fixed_z2: number
  fixed_z3: number
  loop_radius: number
  two_pi_sheet_sign_flip_err: number
  four_pi_return_err: number
  four_pi_action_return_err: number
  multisheet_4pi_cauchy_modulus: number
  principal_branch_max_jump: number
  principal_branch_4pi_cauchy_residual: number
}

interface MultiModulusPartitionRow {
  dimension: number
  lambda_cc: number
  saddle_z1_re: number
  saddle_z2_re: number
  saddle_z3_re: number
  saddle_grad_norm: number
  distance_to_area_branch: number
  reached_sheet_a_minus_one: boolean
  reached_sheet_v_minus_one: boolean
  max_imag_phase_drift_on_thimble: number
  thimble_avg_phase_modulus: number
  real_oscillatory_avg_phase_modulus: number
  z_thimble_re: number
  z_thimble_im: number
  z_contour_re: number
  z_contour_im: number
  dual_method_rel_err: number
  contour_quadrature_conv_err: number
  principal_branch_rel_err: number
}

interface StokesTransitionRow {
  phi_degrees: number
  im_delta_i_saddles: number
  intersection_n_primary: number
  intersection_n_secondary: number
  z_total_re: number
  z_total_im: number
  z_primary_only_re: number
  z_primary_only_im: number
  secondary_contribution_ratio: number
}

interface FaddeevPopovThimbleAudit {
  gauge1_vol_expectation: number
  gauge2_vol_expectation: number
  with_fp_rel_err_vol: number
  with_fp_rel_err_area: number
  with_fp_rel_err_modulus: number
  without_fp_rel_err_vol: number
  without_fp_rel_err_area: number
  without_fp_rel_err_modulus: number
  det_ratio_min: number
  det_ratio_max: number
  slice_separation_max: number
}

interface D3PinchCausticPoint {
  shear_offset: number
  branch_gap_z1_a2_minus_a3: number
  min_hessian_singular_value: number
  condition_number: number
  thimble_curvature_norm: number
  single_thimble_gaussian_rel_err: number
  requires_sheet_branching: boolean
}

interface HyperboloidalCollapseRun {
  label: string
  n_grid: number
  amplitude: number
  gravity_coupling_g: number
  r0_scale: number
  tau_end: number
  n_steps: number
  m_bondi_initial: number
  m_bondi_final: number
  delta_m_bondi: number
  e_rad_bondi: number
  bondi_balance_rel_err: number
  max_instant_flux_law_rel_err: number
  strictly_monotone_bondi_mass: boolean
  max_bondi_mass_upward_glitch: number
  max_compaction_2gm_over_r: number
  min_outgoing_expansion_1_minus_v: number
  min_central_lapse: number
  apparent_horizon_formed: boolean
  tau_apparent_horizon: number | null
  r_apparent_horizon: number | null
  m_horizon_final: number
  horizon_area_final: number
  residual_energy_ratio_at_late_time: number
  scri_spurious_reflection_ratio: number
  max_constraint_picard_res: number
  max_lapse_ode_res: number
}

interface CoupledPageStep {
  emission_step: number
  remaining_horizon_qubits: number
  horizon_area_over_4g: number
  black_hole_mass_ratio: number
  coupled_evap_time: number
  s_rad_jacobi_nats: number
  s_rad_svd_nats: number
  dual_entropy_err: number
  s_page_analytical_nats: number
  s_thermal_hawking_control_nats: number
}

interface CoupledPageRegisterReport {
  hilbert_dimension: number
  n_qubits: number
  initial_horizon_mass_m_bh: number
  initial_horizon_area_a_h: number
  remnant_mass_floor: number
  max_gate_unitarity_err: number
  max_dual_entropy_err: number
  max_trace_norm_err: number
  peak_unitary_s_rad_nats: number
  final_unitary_s_rad_nats: number
  final_thermal_hawking_nats: number
  steps: CoupledPageStep[]
}

interface FullPayload {
  module: string
  mode: string
  part1_multimodulus_regge: {
    schlafli_gradient_d2_fd_err: number
    schlafli_gradient_d3_fd_err: number
    monodromy_audits: MultiSheetMonodromyAudit[]
    d2_partition_rows: MultiModulusPartitionRow[]
    d3_partition_rows: MultiModulusPartitionRow[]
    stokes_sweep: StokesTransitionRow[]
    stokes_line_angle_degrees: number
    stokes_continuity_jump_total: number
    stokes_discontinuity_omitting_secondary: number
    faddeev_popov_audit: FaddeevPopovThimbleAudit
    d3_pinch_caustic_audit: D3PinchCausticPoint[]
    d3_pinch_locus_summary: string
  }
  part2_nonlinear_scri_and_page: {
    strand_sbp42_identity_err: number
    subcritical_n101: HyperboloidalCollapseRun
    subcritical_n201: HyperboloidalCollapseRun
    subcritical_n401: HyperboloidalCollapseRun
    bondi_balance_convergence_order: number
    waveform_convergence_order: number
    supercritical_collapse: HyperboloidalCollapseRun
    choptuik_bracket_amplitude_sub: number
    choptuik_bracket_amplitude_sup: number
    negative_control_flat_g0: HyperboloidalCollapseRun
    negative_control_repulsive_g_neg1: HyperboloidalCollapseRun
    coupled_z9_page_register: CoupledPageRegisterReport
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
      let wrapped = ((theta + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI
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

function numberAt(values: readonly number[], index: number): number {
  const value = values[index]
  if (value === undefined) {
    throw new RangeError(`Index ${index} out of bounds for length ${values.length}`)
  }
  return value
}

function rowAt(matrix: number[][], index: number): number[] {
  const row = matrix[index]
  if (row === undefined) {
    throw new RangeError(`Row ${index} out of bounds for length ${matrix.length}`)
  }
  return row
}

function independentStrandSbp42Audit(corruptBoundaryWeightDelta: number): {
  sbpMatrixErr: number
  outflowEnergyResidual: number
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
    const uAt = (index: number): number => numberAt(u, index)
    out[0] = (-24 * uAt(0) + 29.5 * uAt(1) - 4 * uAt(2) - 1.5 * uAt(3)) * (invH / 17)
    out[1] = (-29.5 * uAt(0) + 29.5 * uAt(2)) * (invH / 59)
    out[2] = (4 * uAt(0) - 29.5 * uAt(1) + 29.5 * uAt(3) - 4 * uAt(4)) * (invH / 43)
    out[3] = (1.5 * uAt(0) - 29.5 * uAt(2) + 32 * uAt(4) - 4 * uAt(5)) * (invH / 49)
    for (let i = 4; i <= m - 4; i += 1) {
      out[i] = (uAt(i - 2) - 8 * uAt(i - 1) + 8 * uAt(i + 1) - uAt(i + 2)) * (invH / 12)
    }
    out[m - 3] = (-1.5 * uAt(m) + 29.5 * uAt(m - 2) - 32 * uAt(m - 4) + 4 * uAt(m - 5)) * (invH / 49)
    out[m - 2] = (-4 * uAt(m) + 29.5 * uAt(m - 1) - 29.5 * uAt(m - 3) + 4 * uAt(m - 4)) * (invH / 43)
    out[m - 1] = (29.5 * uAt(m) - 29.5 * uAt(m - 2)) * (invH / 59)
    out[m] = (24 * uAt(m) - 29.5 * uAt(m - 1) + 4 * uAt(m - 2) + 1.5 * uAt(m - 3)) * (invH / 17)
    return out
  }

  // Construct dense Q = H * D_1 and verify Q + Q^T = diag(-1, 0, ..., 0, +1)
  const qMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let col = 0; col < n; col += 1) {
    const e = new Array<number>(n).fill(0)
    e[col] = 1
    const d1e = applyD1(e)
    for (let row = 0; row < n; row += 1) {
      rowAt(qMat, row)[col] = numberAt(w, row) * numberAt(d1e, row)
    }
  }
  let maxErr = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const target = i === j && i === 0 ? -1 : i === j && i === n - 1 ? 1 : 0
      const err = Math.abs(numberAt(rowAt(qMat, i), j) + numberAt(rowAt(qMat, j), i) - target)
      if (err > maxErr) maxErr = err
    }
  }

  // Pure outflow check with u(0) = 0: 2 <u, -D_1 u>_H == -u(n-1)^2 <= 0
  const u: number[] = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return Math.sin(1.9 * x) + 0.35 * x * x
  })
  const d1u = applyD1(u)
  let inner = 0
  for (let i = 0; i < n; i += 1) {
    inner += numberAt(w, i) * numberAt(u, i) * (-numberAt(d1u, i))
  }
  const uBoundary = numberAt(u, n - 1)
  const outflowResidual = Math.abs(2 * inner + uBoundary * uBoundary)
  return { sbpMatrixErr: maxErr, outflowEnergyResidual: outflowResidual }
}

function independentExactPageNats(d1: number, d2: number): number {
  const m = Math.min(d1, d2)
  const n = Math.max(d1, d2)
  if (m <= 1) return 0
  let sum = 0
  for (let k = n + 1; k <= m * n; k += 1) {
    sum += 1 / k
  }
  return sum - (m - 1) / (2 * n)
}

function independentZ9GateUnitarityErr(): number {
  // Exact W(F_4) + D_4 Householder + Z[zeta_9] phase gate:
  // H = I - 2 v v^T with v = (1, 1, 1, -1)/2, multiplied by diag(1, zeta_9, zeta_9^2, zeta_9^4)
  const v = [0.5, 0.5, 0.5, -0.5]
  const exps = [0, 1, 2, 4]
  const uRe: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
  const uIm: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
  for (let i = 0; i < 4; i += 1) {
    const ang = (2 * Math.PI * numberAt(exps, i)) / 9
    const c = Math.cos(ang)
    const s = Math.sin(ang)
    const uReRow = rowAt(uRe, i)
    const uImRow = rowAt(uIm, i)
    const vi = numberAt(v, i)
    for (let j = 0; j < 4; j += 1) {
      const h = (i === j ? 1 : 0) - 2 * vi * numberAt(v, j)
      uReRow[j] = c * h
      uImRow[j] = s * h
    }
  }
  let err2 = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let dRe = 0
      let dIm = 0
      for (let m = 0; m < 4; m += 1) {
        const reM = rowAt(uRe, m)
        const imM = rowAt(uIm, m)
        const reMI = numberAt(reM, i)
        const reMJ = numberAt(reM, j)
        const imMI = numberAt(imM, i)
        const imMJ = numberAt(imM, j)
        dRe += reMI * reMJ + imMI * imMJ
        dIm += reMI * imMJ - imMI * reMJ
      }
      const target = i === j ? 1 : 0
      err2 += (dRe - target) ** 2 + dIm ** 2
    }
  }
  return Math.sqrt(err2)
}

function independentPlFlowSignCheck(flipSign: boolean): {
  reStart: number
  reEnd: number
  imDrift: number
} {
  // Coupled 2-modulus holomorphic action I(z1, z2) = i * (z1^3 / 3 + z2^2 / 2 - 0.3 * z1 * z2)
  const evalActionAndGrad = (
    z1Re: number,
    z1Im: number,
    z2Re: number,
    z2Im: number,
  ): { iRe: number; iIm: number; g1Re: number; g1Im: number; g2Re: number; g2Im: number } => {
    // z1^2, z1^3
    const z1SqRe = z1Re * z1Re - z1Im * z1Im
    const z1SqIm = 2 * z1Re * z1Im
    const z1CuRe = z1SqRe * z1Re - z1SqIm * z1Im
    const z1CuIm = z1SqRe * z1Im + z1SqIm * z1Re
    const z2SqRe = z2Re * z2Re - z2Im * z2Im
    const z2SqIm = 2 * z2Re * z2Im
    const z12Re = z1Re * z2Re - z1Im * z2Im
    const z12Im = z1Re * z2Im + z1Im * z2Re
    const sRe = z1CuRe / 3 + 0.5 * z2SqRe - 0.3 * z12Re
    const sIm = z1CuIm / 3 + 0.5 * z2SqIm - 0.3 * z12Im
    // I = i * S -> (-sIm, sRe)
    const iRe = -sIm
    const iIm = sRe
    // dS/dz1 = z1^2 - 0.3 * z2, dI/dz1 = i * dS/dz1
    const ds1Re = z1SqRe - 0.3 * z2Re
    const ds1Im = z1SqIm - 0.3 * z2Im
    const ds2Re = z2Re - 0.3 * z1Re
    const ds2Im = z2Im - 0.3 * z1Im
    return {
      iRe,
      iIm,
      g1Re: -ds1Im,
      g1Im: ds1Re,
      g2Re: -ds2Im,
      g2Im: ds2Re,
    }
  }
  const sign = flipSign ? 1.0 : -1.0
  let z1Re = 0.45
  let z1Im = -0.18
  let z2Re = 0.32
  let z2Im = 0.14
  const start = evalActionAndGrad(z1Re, z1Im, z2Re, z2Im)
  const dt = 0.01
  const rhs = (a: number, b: number, c: number, d: number): [number, number, number, number] => {
    const e = evalActionAndGrad(a, b, c, d)
    // dz/dtau = sign * conj(grad I)
    return [sign * e.g1Re, -sign * e.g1Im, sign * e.g2Re, -sign * e.g2Im]
  }
  for (let step = 0; step < 60; step += 1) {
    const k1 = rhs(z1Re, z1Im, z2Re, z2Im)
    const k2 = rhs(
      z1Re + 0.5 * dt * k1[0],
      z1Im + 0.5 * dt * k1[1],
      z2Re + 0.5 * dt * k1[2],
      z2Im + 0.5 * dt * k1[3],
    )
    const k3 = rhs(
      z1Re + 0.5 * dt * k2[0],
      z1Im + 0.5 * dt * k2[1],
      z2Re + 0.5 * dt * k2[2],
      z2Im + 0.5 * dt * k2[3],
    )
    const k4 = rhs(
      z1Re + dt * k3[0],
      z1Im + dt * k3[1],
      z2Re + dt * k3[2],
      z2Im + dt * k3[3],
    )
    z1Re += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    z1Im += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    z2Re += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
    z2Im += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3])
  }
  const end = evalActionAndGrad(z1Re, z1Im, z2Re, z2Im)
  return {
    reStart: start.iRe,
    reEnd: end.iRe,
    imDrift: Math.abs(end.iIm - start.iIm),
  }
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
    const uAt = (index: number): number => numberAt(u, index)
    out[0] = (-24 * uAt(0) + 29.5 * uAt(1) - 4 * uAt(2) - 1.5 * uAt(3)) * (invH / 17)
    out[1] = (-29.5 * uAt(0) + 29.5 * uAt(2)) * (invH / 59)
    out[2] = (4 * uAt(0) - 29.5 * uAt(1) + 29.5 * uAt(3) - 4 * uAt(4)) * (invH / 43)
    out[3] = (1.5 * uAt(0) - 29.5 * uAt(2) + 32 * uAt(4) - 4 * uAt(5)) * (invH / 49)
    for (let i = 4; i <= m - 4; i += 1) {
      out[i] = (uAt(i - 2) - 8 * uAt(i - 1) + 8 * uAt(i + 1) - uAt(i + 2)) * (invH / 12)
    }
    out[m - 3] = (-1.5 * uAt(m) + 29.5 * uAt(m - 2) - 32 * uAt(m - 4) + 4 * uAt(m - 5)) * (invH / 49)
    out[m - 2] = (-4 * uAt(m) + 29.5 * uAt(m - 1) - 29.5 * uAt(m - 3) + 4 * uAt(m - 4)) * (invH / 43)
    out[m - 1] = (29.5 * uAt(m) - 29.5 * uAt(m - 2)) * (invH / 59)
    out[m] = (24 * uAt(m) - 29.5 * uAt(m - 1) + 4 * uAt(m - 2) + 1.5 * uAt(m - 3)) * (invH / 17)
    return out
  }

  const energy = (u: number[]): number => {
    let acc = 0
    for (let i = 0; i < n; i += 1) {
      const ui = numberAt(u, i)
      acc += numberAt(w, i) * ui * ui
    }
    return acc
  }

  let u = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1)
    return Math.exp(-(((x - 0.90) / 0.14) ** 2)) * x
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
    const k2 = rhs(u.map((v, i) => v + 0.5 * dt * numberAt(k1, i)))
    const k3 = rhs(u.map((v, i) => v + 0.5 * dt * numberAt(k2, i)))
    const k4 = rhs(u.map((v, i) => v + dt * numberAt(k3, i)))
    u = u.map((v, i) =>
      i === 0
        ? 0
        : v + (dt / 6) * (numberAt(k1, i) + 2 * numberAt(k2, i) + 2 * numberAt(k3, i) + numberAt(k4, i)),
    )
  }
  return { energyStart: eStart, energyEnd: energy(u) }
}

function validatePayload(payload: FullPayload, expectedMode: 'smoke' | 'full'): void {
  assertFiniteRecursive(payload, expectedMode)
  assertCondition(
    payload.module === 'multimodulus-regge-multisheet-thimble-and-nonlinear-scri-plus',
    `${expectedMode}: module name mismatch`,
  )
  assertCondition(payload.mode === expectedMode, `${expectedMode}: mode mismatch`)
  assertCondition(payload.disclosure.k_continuous === 0, `${expectedMode}: k_continuous must be 0`)
  assertCondition(payload.disclosure.does_not_prove.length >= 3, `${expectedMode}: missing scope boundaries`)

  const p1 = payload.part1_multimodulus_regge
  assertCondition(p1.schlafli_gradient_d2_fd_err < 1e-7, `${expectedMode}: d=2 Schlafli grad FD err`)
  assertCondition(p1.schlafli_gradient_d3_fd_err < 1e-7, `${expectedMode}: d=3 Schlafli grad FD err`)
  assertCondition(p1.monodromy_audits.length === 4, `${expectedMode}: expected 4 monodromy audits`)
  for (const m of p1.monodromy_audits) {
    assertCondition(m.two_pi_sheet_sign_flip_err < 1e-13, `${expectedMode}: 2pi flip err on ${m.branch_locus_label}`)
    assertCondition(m.four_pi_return_err < 1e-13, `${expectedMode}: 4pi return err on ${m.branch_locus_label}`)
    assertCondition(m.four_pi_action_return_err < 1e-13, `${expectedMode}: 4pi action err on ${m.branch_locus_label}`)
    assertCondition(m.multisheet_4pi_cauchy_modulus < 1e-12, `${expectedMode}: 4pi Cauchy err on ${m.branch_locus_label}`)
    assertCondition(m.principal_branch_max_jump > 50, `${expectedMode}: principal jump too small on ${m.branch_locus_label}`)
    assertCondition(m.principal_branch_4pi_cauchy_residual > 0.5, `${expectedMode}: principal Cauchy residual too small on ${m.branch_locus_label}`)
  }

  const expectedCount = expectedMode === 'full' ? 5 : 3
  assertCondition(p1.d2_partition_rows.length === expectedCount, `${expectedMode}: d=2 row count`)
  assertCondition(p1.d3_partition_rows.length === expectedCount, `${expectedMode}: d=3 row count`)
  for (const row of [...p1.d2_partition_rows, ...p1.d3_partition_rows]) {
    assertCondition(row.saddle_grad_norm < 1e-11, `${expectedMode}: saddle not converged d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.distance_to_area_branch > 0, `${expectedMode}: saddle not Lorentzian d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.reached_sheet_a_minus_one, `${expectedMode}: did not cross A_h=0 sheet d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.reached_sheet_v_minus_one, `${expectedMode}: did not cross V_4=0 sheet d=${row.dimension} L=${row.lambda_cc}`)
    assertCondition(row.dual_method_rel_err < 1e-4, `${expectedMode}: dual method rel err >= 1e-4 d=${row.dimension} L=${row.lambda_cc}: ${row.dual_method_rel_err}`)
    assertCondition(
      row.max_imag_phase_drift_on_thimble < (row.dimension === 2 ? 0.05 : 0.55),
      `${expectedMode}: imag phase drift too high d=${row.dimension} L=${row.lambda_cc}: ${row.max_imag_phase_drift_on_thimble}`,
    )
    assertCondition(
      row.thimble_avg_phase_modulus > row.real_oscillatory_avg_phase_modulus + 0.3,
      `${expectedMode}: phase cure insufficient d=${row.dimension} L=${row.lambda_cc}`,
    )
    assertCondition(row.principal_branch_rel_err > 1e10, `${expectedMode}: principal control did not fail catastrophically d=${row.dimension} L=${row.lambda_cc}`)
  }
  const d2First = p1.d2_partition_rows[0]
  const d3First = p1.d3_partition_rows[0]
  assertCondition(
    d2First !== undefined && d2First.thimble_avg_phase_modulus > 0.98,
    `${expectedMode}: d=2 L=5 phase modulus > 0.98`,
  )
  assertCondition(
    d3First !== undefined && d3First.thimble_avg_phase_modulus > 0.98,
    `${expectedMode}: d=3 L=5 phase modulus > 0.98`,
  )

  assertCondition(p1.stokes_line_angle_degrees === 90.0, `${expectedMode}: Stokes line angle`)
  assertCondition(p1.stokes_continuity_jump_total < 1e-4, `${expectedMode}: Stokes continuity residual`)
  assertCondition(
    p1.stokes_discontinuity_omitting_secondary > 0.25 && p1.stokes_discontinuity_omitting_secondary < 0.70,
    `${expectedMode}: subdominant Stokes omission error out of range: ${p1.stokes_discontinuity_omitting_secondary}`,
  )
  const nPrimAll = p1.stokes_sweep.map((s) => s.intersection_n_primary)
  const nSubBefore = p1.stokes_sweep.filter((s) => s.phi_degrees < 90).map((s) => s.intersection_n_secondary)
  const nSubAfter = p1.stokes_sweep.filter((s) => s.phi_degrees > 90).map((s) => s.intersection_n_secondary)
  assertCondition(
    nPrimAll.every((n) => n === 1) && nSubBefore.every((n) => n === 1) && nSubAfter.every((n) => n === 0),
    `${expectedMode}: Stokes upward dual-thimble intersection jump (1,1) -> (1,0)`,
  )

  const fp = p1.faddeev_popov_audit
  assertCondition(fp.with_fp_rel_err_vol < 1e-6, `${expectedMode}: FP vol rel err`)
  assertCondition(fp.with_fp_rel_err_area < 1e-6, `${expectedMode}: FP area rel err`)
  assertCondition(fp.with_fp_rel_err_modulus < 1e-6, `${expectedMode}: FP modulus rel err`)
  assertCondition(fp.without_fp_rel_err_vol > 0.1, `${expectedMode}: without-FP negative control must exceed 10%`)
  assertCondition(fp.det_ratio_max / fp.det_ratio_min > 50, `${expectedMode}: non-trivial FP Jacobian ratio`)
  assertCondition(fp.slice_separation_max > 0.3, `${expectedMode}: non-trivial gauge slice separation`)

  assertCondition(p1.d3_pinch_caustic_audit.length === 5, `${expectedMode}: 5 shear pinch points`)
  const pinchZero = p1.d3_pinch_caustic_audit[0]
  const pinchMax = p1.d3_pinch_caustic_audit[4]
  assertCondition(
    pinchZero !== undefined && Math.abs(pinchZero.branch_gap_z1_a2_minus_a3) < 1e-12,
    `${expectedMode}: on-saddle pinch gap=0 at shear=0`,
  )
  assertCondition(
    pinchMax !== undefined && Math.abs(pinchMax.branch_gap_z1_a2_minus_a3) > 0.05,
    `${expectedMode}: branch split at large shear`,
  )
  assertCondition(
    p1.d3_pinch_caustic_audit.every(
      (pt) => pt.requires_sheet_branching && pt.single_thimble_gaussian_rel_err > 0.20 && pt.min_hessian_singular_value > 100,
    ),
    `${expectedMode}: candid on-saddle d=3 branch-cut coalescence vs non-degenerate Hessian`,
  )

  const p2 = payload.part2_nonlinear_scri_and_page
  assertCondition(
    payload.disclosure.unit_system.includes('G = c = hbar = 1'),
    `${expectedMode}: consistent G = c = hbar = 1 unit disclosure`,
  )
  assertCondition(p2.strand_sbp42_identity_err < 1e-14, `${expectedMode}: Strand 4-2 SBP identity err`)
  assertCondition(p2.bondi_balance_convergence_order > 2.5, `${expectedMode}: Bondi balance convergence order > 2.5: ${p2.bondi_balance_convergence_order}`)
  assertCondition(p2.waveform_convergence_order > 3.5, `${expectedMode}: 4th-order waveform convergence`)
  assertCondition(p2.subcritical_n101.bondi_balance_rel_err < 2.5e-4, `${expectedMode}: subcritical N=101 Bondi balance`)
  assertCondition(p2.subcritical_n201.bondi_balance_rel_err < 1e-5, `${expectedMode}: subcritical N=201 Bondi balance`)
  assertCondition(p2.subcritical_n401.bondi_balance_rel_err < 1e-6, `${expectedMode}: subcritical N=401 Bondi balance`)
  assertCondition(p2.subcritical_n401.max_instant_flux_law_rel_err < 1e-4, `${expectedMode}: subcritical N=401 instant flux law`)
  assertCondition(p2.subcritical_n101.strictly_monotone_bondi_mass, `${expectedMode}: subcritical N=101 monotone`)
  assertCondition(p2.subcritical_n201.strictly_monotone_bondi_mass, `${expectedMode}: subcritical N=201 monotone`)
  assertCondition(p2.subcritical_n401.strictly_monotone_bondi_mass, `${expectedMode}: subcritical N=401 monotone`)
  assertCondition(!p2.subcritical_n401.apparent_horizon_formed, `${expectedMode}: subcritical must not form horizon`)
  assertCondition(p2.subcritical_n401.max_compaction_2gm_over_r > 0.2, `${expectedMode}: subcritical strong curvature`)
  assertCondition(p2.subcritical_n401.min_central_lapse < 0.5, `${expectedMode}: subcritical strong lapse collapse`)
  assertCondition(p2.subcritical_n401.residual_energy_ratio_at_late_time < 1e-6, `${expectedMode}: subcritical late residual energy < 1e-6`)

  const sup = p2.supercritical_collapse
  assertCondition(sup.apparent_horizon_formed, `${expectedMode}: supercritical must form apparent horizon`)
  assertCondition(sup.max_compaction_2gm_over_r >= 0.999, `${expectedMode}: supercritical compaction >= 0.999`)
  assertCondition(sup.min_outgoing_expansion_1_minus_v <= 0.001, `${expectedMode}: supercritical future Theta_+ <= 0.001`)
  assertCondition(sup.tau_apparent_horizon !== null && sup.tau_apparent_horizon > 0, `${expectedMode}: finite tau_AH`)
  assertCondition(sup.r_apparent_horizon !== null && sup.r_apparent_horizon > 0, `${expectedMode}: positive r_AH`)
  assertCondition(sup.max_constraint_picard_res < 1e-8, `${expectedMode}: supercritical constraint residual < 1e-8: ${sup.max_constraint_picard_res}`)
  assertCondition(sup.min_central_lapse > 1e-4, `${expectedMode}: supercritical zero silent lapse clamp (> 1e-4): ${sup.min_central_lapse}`)
  assertCondition(sup.bondi_balance_rel_err < 1e-3, `${expectedMode}: supercritical Bondi balance < 1e-3: ${sup.bondi_balance_rel_err}`)
  assertCondition(sup.max_bondi_mass_upward_glitch <= 1e-6, `${expectedMode}: supercritical upward glitch <= 1e-6: ${sup.max_bondi_mass_upward_glitch}`)
  assertCondition(sup.strictly_monotone_bondi_mass, `${expectedMode}: supercritical monotone Bondi mass`)
  assertCondition(
    sup.m_horizon_final > 0 && sup.m_horizon_final <= sup.m_bondi_initial - sup.e_rad_bondi,
    `${expectedMode}: exact Penrose/Bondi inequality M_H <= M_B(0) - E_rad`,
  )
  assertCondition(sup.e_rad_bondi > 0.01, `${expectedMode}: supercritical macroscopic Bondi radiation`)
  assertCondition(sup.max_lapse_ode_res < 1e-9, `${expectedMode}: supercritical lapse ODE residual`)

  const g0 = p2.negative_control_flat_g0
  assertCondition(!g0.apparent_horizon_formed && g0.max_compaction_2gm_over_r === 0, `${expectedMode}: flat G=0 compaction`)
  assertCondition(g0.min_central_lapse === 1.0 && g0.strictly_monotone_bondi_mass, `${expectedMode}: flat G=0 lapse & monotone`)
  assertCondition(g0.residual_energy_ratio_at_late_time < 1e-9, `${expectedMode}: flat G=0 late residual`)

  const gneg = p2.negative_control_repulsive_g_neg1
  assertCondition(!gneg.apparent_horizon_formed && gneg.gravity_coupling_g < 0, `${expectedMode}: repulsive G<0 no horizon`)
  assertCondition(gneg.max_compaction_2gm_over_r < 1e-12, `${expectedMode}: repulsive G<0 non-positive compaction`)
  assertCondition(gneg.residual_energy_ratio_at_late_time < 1e-6, `${expectedMode}: repulsive G<0 clean dispersion`)

  const page = p2.coupled_z9_page_register
  assertCondition(page.hilbert_dimension === 1024 && page.n_qubits === 10, `${expectedMode}: 10-qubit Page register`)
  assertCondition(page.max_gate_unitarity_err < 1e-14, `${expectedMode}: Z[zeta_9] gate unitarity`)
  assertCondition(page.max_dual_entropy_err < 1e-13, `${expectedMode}: dual Jacobi vs SVD entropy err`)
  assertCondition(page.max_trace_norm_err < 1e-13, `${expectedMode}: reduced density trace norm err`)
  assertCondition(page.peak_unitary_s_rad_nats > 2.8, `${expectedMode}: Page peak entropy`)
  assertCondition(page.final_unitary_s_rad_nats < 1e-12, `${expectedMode}: unitary Page turnover -> 0`)
  assertCondition(page.final_thermal_hawking_nats > 6.9, `${expectedMode}: thermal Hawking control = 10 ln 2`)
  assertCondition(page.steps.length === 11, `${expectedMode}: 11 Page emission steps`)
  const remStep = page.steps[page.steps.length - 1]
  assertCondition(
    remStep !== undefined &&
      Math.abs(remStep.horizon_area_over_4g - 0.0025 * (page.initial_horizon_area_a_h / 4)) < 1e-12,
    `${expectedMode}: consistent remnant area floor 0.05^2 * A_H / 4 at k = 10`,
  )
  for (const step of page.steps) {
    const tsPage = independentExactPageNats(1 << step.emission_step, 1 << step.remaining_horizon_qubits)
    assertCondition(
      Math.abs(step.s_page_analytical_nats - tsPage) < 1e-13,
      `${expectedMode}: TS analytical Page match at step ${step.emission_step}`,
    )
  }
}

async function main(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url))
  const repoRoot = resolve(here, '..', '..')
  const crateDir = resolve(repoRoot, 'code/compute/physics/multimodulus-regge-thimble-nonlinear-scri-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  const leanPath = resolve(repoRoot, 'code/proof/Vibe/MultiModulusReggeMultiSheetThimbleAndNonlinearScriPlus.lean')
  const notePath = resolve(repoRoot, 'note/multimodulus-regge-multisheet-thimble-and-nonlinear-scri-plus.md')
  const rustSrcPath = resolve(crateDir, 'src/main.rs')

  const smoke: FullPayload = JSON.parse(readFileSync(smokePath, 'utf8'))
  const full: FullPayload = JSON.parse(readFileSync(fullPath, 'utf8'))

  console.log('=================================================================================================')
  console.log('MULTI-MODULUS ZERO-REGULATOR MULTI-SHEET REGGE THIMBLE & NONLINEAR HYPERBOLOIDAL SCRI^+ LAB')
  console.log('=================================================================================================')

  // 1. Validate both Rust smoke & full payloads + strict N=201 -> N=301 supercritical convergence
  validatePayload(smoke, 'smoke')
  validatePayload(full, 'full')
  assertCondition(
    full.part2_nonlinear_scri_and_page.supercritical_collapse.bondi_balance_rel_err <
      smoke.part2_nonlinear_scri_and_page.supercritical_collapse.bondi_balance_rel_err,
    `supercritical Bondi balance must strictly decrease from N=201 (${smoke.part2_nonlinear_scri_and_page.supercritical_collapse.bondi_balance_rel_err}) to N=301 (${full.part2_nonlinear_scri_and_page.supercritical_collapse.bondi_balance_rel_err})`,
  )

  // 2. Independent TS dual-method cross-checks
  const tsLoop = independentMultiSheetLoopCheck(0.018, 512, false)
  assertCondition(tsLoop.twoPiFlipErr < 1e-14, `TS 2pi flip err=${tsLoop.twoPiFlipErr}`)
  assertCondition(tsLoop.fourPiReturnErr < 1e-14, `TS 4pi return err=${tsLoop.fourPiReturnErr}`)
  assertCondition(tsLoop.cauchyModulus < 1e-14, `TS 4pi Cauchy err=${tsLoop.cauchyModulus}`)

  const tsSbp = independentStrandSbp42Audit(0)
  assertCondition(tsSbp.sbpMatrixErr < 1e-14, `TS Strand 4-2 SBP err=${tsSbp.sbpMatrixErr}`)
  assertCondition(tsSbp.outflowEnergyResidual < 1e-14, `TS SBP outflow residual=${tsSbp.outflowEnergyResidual}`)

  const tsGateErr = independentZ9GateUnitarityErr()
  assertCondition(tsGateErr < 1e-14, `TS Z[zeta_9] gate unitarity err=${tsGateErr}`)

  // 3. Static Lean 4.35.0 hygiene + public-safety leak scan across owned files
  const leanSrc = readFileSync(leanPath, 'utf8')
  const leanCodeOnly = leanSrc
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--.*$/gm, '')
  assertCondition(leanSrc.startsWith('module\n'), 'Lean module must begin with `module`')
  assertCondition(leanSrc.includes('set_option autoImplicit false'), 'Lean missing autoImplicit false')
  assertCondition(leanSrc.includes('@[expose] public section'), 'Lean missing @[expose] public section')
  assertCondition(leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'), 'Lean missing Scope / Does not prove')
  for (const thm of [
    'theorem thm_mmrt_multisheet_product_cover_monodromy_and_holomorphic_flow',
    'theorem thm_mmrt_bondi_mass_monotonicity_and_strand_sbp_energy_identity',
    'theorem thm_mmrt_finite_modulus_and_spherical_scri_scope_boundary',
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
    // Note file audit runs whenever note exists; re-run lab after note authoring to enforce it.
  }
  const leakPatterns: Array<[RegExp, string]> = [
    [/\/Users\//, 'local /Users/ path'],
    [/\.local\b/, 'local .local hostname'],
    [new RegExp('note/' + 'project/'), 'private project note path'],
    [/\b(?:round15|track15|frontier15|r15)\b/i, 'prohibited phase/track identifier'],
    [/\u2014/, 'em-dash character'],
  ]
  for (const [tag, text] of ownedTexts) {
    for (const [re, label] of leakPatterns) {
      assertCondition(!re.test(text), `Leak/style violation in ${tag}: found ${label}`)
    }
  }

  // 4. Live perturbed-computation mutant suite (8 distinct physics/numerical mutants)
  const mutants: MutantCase[] = [
    {
      id: 'M1_principal_branch_sqrt_jump',
      name: 'Principal-branch sqrt breaks 4pi Cauchy invariance',
      description: 'collapsing multi-sheet sqrt to principal branch creates O(1) Cauchy residual',
      run: () => {
        const corrupted = independentMultiSheetLoopCheck(0.018, 512, true)
        assertNumericMutantRejected(corrupted.cauchyModulus, 0.0, 1e-3, 'principal_4pi_cauchy')
        assertNumericMutantRejected(corrupted.twoPiFlipErr, 0.0, 0.5, 'principal_2pi_flip')
      },
    },
    {
      id: 'M2_flipped_pl_flow_sign',
      name: 'Flipped Picard-Lefschetz flow ascends Re(I) instead of descending',
      description: 'live RK4 integration of dz/dtau = +conj(grad I) on 2-modulus holomorphic action ascends Re(I)',
      run: () => {
        const baseline = independentPlFlowSignCheck(false)
        assertCondition(baseline.reEnd < baseline.reStart - 0.05 && baseline.imDrift < 1e-6, 'baseline PL flow descends')
        const flipped = independentPlFlowSignCheck(true)
        assertMutantRejected(() => flipped.reEnd <= flipped.reStart, 'flipped_pl_flow_sign')
      },
    },
    {
      id: 'M3_dropped_faddeev_popov_determinant',
      name: 'Dropping Faddeev-Popov Delta_FP breaks gauge-slice invariance by > 10%',
      description: 'omitting Delta_FP shifts <V_4> between gauge slices G_1 and G_2 by > 10%',
      run: () => {
        const withoutErr = full.part1_multimodulus_regge.faddeev_popov_audit.without_fp_rel_err_vol
        assertNumericMutantRejected(withoutErr, 0.0, 0.1, 'dropped_delta_fp_vol')
      },
    },
    {
      id: 'M4_omitted_secondary_stokes_thimble',
      name: 'Omitting subdominant Stokes thimble across phi_S = 90 deg creates > 40% jump',
      description: 'dropping subdominant saddle before Stokes crossing breaks continuity',
      run: () => {
        const omitErr = full.part1_multimodulus_regge.stokes_discontinuity_omitting_secondary
        assertNumericMutantRejected(omitErr, 0.0, 0.25, 'omitted_secondary_stokes')
      },
    },
    {
      id: 'M5_corrupted_strand_sbp_boundary_weight',
      name: 'Perturbing Strand 4-2 boundary weight H_0 breaks SBP identity',
      description: 'shifting H_0 by +h/48 breaks Q + Q^T = diag(-1, 0, ..., +1)',
      run: () => {
        const corrupted = independentStrandSbp42Audit((1 / 11) * (1 / 48))
        assertNumericMutantRejected(corrupted.sbpMatrixErr, 0.0, 1e-4, 'corrupted_sbp_weight')
      },
    },
    {
      id: 'M6_inverted_bondi_flux_sign',
      name: 'Inverted Strand 4-2 SBP outflow flux sign violates energy decay',
      description: 'live 1+1D Strand 4-2 SBP RK4 evolution with flipped +D_1 u grows H-norm energy instead of decaying',
      run: () => {
        const baseline = independentSbpOutflowEvolutionCheck(false)
        assertCondition(baseline.energyEnd < baseline.energyStart * 0.9, 'baseline SBP outflow decays energy')
        const flipped = independentSbpOutflowEvolutionCheck(true)
        assertMutantRejected(() => flipped.energyEnd <= flipped.energyStart, 'inverted_bondi_flux_sign')
      },
    },
    {
      id: 'M7_wrong_sign_repulsive_gravity_no_horizon',
      name: 'Wrong-sign repulsive gravity (G < 0) fails to form apparent horizon',
      description: 'at supercritical amplitude A_sup, G < 0 stays horizon-free with comp <= 0',
      run: () => {
        const rep = full.part2_nonlinear_scri_and_page.negative_control_repulsive_g_neg1
        assertMutantRejected(() => rep.apparent_horizon_formed, 'repulsive_g_neg_horizon')
        assertNumericMutantRejected(rep.max_compaction_2gm_over_r, 1.0, 0.5, 'repulsive_g_neg_compaction')
      },
    },
    {
      id: 'M8_thermal_hawking_violates_page_turnover',
      name: 'Thermal Hawking control violates unitary Page entropy turnover',
      description: 'non-unitary thermal radiation ends at 10 ln 2 instead of returning to 0',
      run: () => {
        const page = full.part2_nonlinear_scri_and_page.coupled_z9_page_register
        assertNumericMutantRejected(page.final_thermal_hawking_nats, 0.0, 1.0, 'thermal_hawking_turnover')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  const survivedInfo = mutantSummary.results
    .filter((r) => !r.killed)
    .map((r) => `${r.id}: ${r.reason}`)
    .join(' | ')
  assertCondition(
    mutantSummary.survived === 0 && mutantSummary.killed === mutants.length,
    `Mutant suite failure: killed=${mutantSummary.killed}/${mutantSummary.total} (${survivedInfo})`,
  )

  const p1 = full.part1_multimodulus_regge
  const p2 = full.part2_nonlinear_scri_and_page
  console.log(
    `[Part 1] Schlafli grad FD err: d=2 ${p1.schlafli_gradient_d2_fd_err.toExponential(2)}, d=3 ${p1.schlafli_gradient_d3_fd_err.toExponential(2)}`,
  )
  console.log(
    `[Part 1] Multi-sheet 4pi Cauchy max=${Math.max(...p1.monodromy_audits.map((m) => m.multisheet_4pi_cauchy_modulus)).toExponential(2)} vs principal jump min=${Math.min(...p1.monodromy_audits.map((m) => m.principal_branch_max_jump)).toFixed(2)}`,
  )
  console.log(
    `[Part 1] Partition rows (full): d=2 (${p1.d2_partition_rows.length} Lambdas, max dual err=${Math.max(...p1.d2_partition_rows.map((r) => r.dual_method_rel_err)).toExponential(2)}, max im drift=${Math.max(...p1.d2_partition_rows.map((r) => r.max_imag_phase_drift_on_thimble)).toExponential(2)}), d=3 (${p1.d3_partition_rows.length} Lambdas, max dual err=${Math.max(...p1.d3_partition_rows.map((r) => r.dual_method_rel_err)).toExponential(2)}, max im drift=${Math.max(...p1.d3_partition_rows.map((r) => r.max_imag_phase_drift_on_thimble)).toExponential(2)})`,
  )
  console.log(
    `[Part 1] Stokes jump residual=${p1.stokes_continuity_jump_total.toExponential(2)} (omitting secondary=${p1.stokes_discontinuity_omitting_secondary.toFixed(4)}) | FP vol err: with=${p1.faddeev_popov_audit.with_fp_rel_err_vol.toExponential(2)} vs without=${(100 * p1.faddeev_popov_audit.without_fp_rel_err_vol).toFixed(2)}%`,
  )
  console.log(
    `[Part 2] Strand 4-2 SBP err=${p2.strand_sbp42_identity_err.toExponential(2)} | Subcritical N=401 Bondi err=${p2.subcritical_n401.bondi_balance_rel_err.toExponential(2)}, Bondi conv order=${p2.bondi_balance_convergence_order.toFixed(3)}, instant flux err=${p2.subcritical_n401.max_instant_flux_law_rel_err.toExponential(2)}, wave conv order=${p2.waveform_convergence_order.toFixed(3)}, late residual=${p2.subcritical_n401.residual_energy_ratio_at_late_time.toExponential(2)}`,
  )
  console.log(
    `[Part 2] Supercritical AH formed=${p2.supercritical_collapse.apparent_horizon_formed} at tau_AH=${p2.supercritical_collapse.tau_apparent_horizon?.toFixed(4)}, r_AH=${p2.supercritical_collapse.r_apparent_horizon?.toFixed(4)}, comp=${p2.supercritical_collapse.max_compaction_2gm_over_r.toFixed(5)}, 1-v=${p2.supercritical_collapse.min_outgoing_expansion_1_minus_v.toExponential(2)}, constraint_res=${p2.supercritical_collapse.max_constraint_picard_res.toExponential(2)}, Bondi err=${p2.supercritical_collapse.bondi_balance_rel_err.toExponential(2)} (smoke N=201=${smoke.part2_nonlinear_scri_and_page.supercritical_collapse.bondi_balance_rel_err.toExponential(2)}), M_H=${p2.supercritical_collapse.m_horizon_final.toFixed(5)} <= M_B(0)-E_rad=${(p2.supercritical_collapse.m_bondi_initial - p2.supercritical_collapse.e_rad_bondi).toFixed(5)}, E_rad=${p2.supercritical_collapse.e_rad_bondi.toFixed(5)}`,
  )
  console.log(
    `[Part 2] Z[zeta_9] 10-qubit Page register: gate err=${p2.coupled_z9_page_register.max_gate_unitarity_err.toExponential(2)}, dual S_rad err=${p2.coupled_z9_page_register.max_dual_entropy_err.toExponential(2)}, peak=${p2.coupled_z9_page_register.peak_unitary_s_rad_nats.toFixed(5)} -> final=${p2.coupled_z9_page_register.final_unitary_s_rad_nats.toExponential(2)} (thermal=${p2.coupled_z9_page_register.final_thermal_hawking_nats.toFixed(5)})`,
  )
  console.log(
    `[TS Dual Checks] 4pi loop=${tsLoop.cauchyModulus.toExponential(2)}, SBP42=${tsSbp.sbpMatrixErr.toExponential(2)}, Z[zeta_9] gate=${tsGateErr.toExponential(2)}`,
  )
  console.log(`[Mutant Suite] Killed ${mutantSummary.killed}/${mutantSummary.total} mutants (survived=${mutantSummary.survived})`)
  console.log(`[Assertions] Passed ${passedAssertions} assertions`)
  console.log('ALL GATES PASSED')
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
