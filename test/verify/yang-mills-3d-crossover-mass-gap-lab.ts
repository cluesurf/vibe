#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verification lab for:
//   - code/compute/physics/yang-mills-3d-crossover-mass-gap-rust/
//   - code/proof/Vibe/YangMills3DCrossoverMassGap.lean
//
// Zero Math.random(), zero wall-clock timestamps on stdout (bit-identical across runs).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { parseLeanDeclarations, scanStaticVacuity } from '../../task/check-lean-refuto'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

// ================================================================================================
// INDEPENDENT MATHEMATICAL RECOMPUTATION HELPERS (ZERO SHARED CODE WITH RUST)
// ================================================================================================

function psiSharp1D(purity: number): number {
  if (purity <= 0) return 0
  const excess = Math.exp(purity) - 1
  if (excess >= 1) return Number.POSITIVE_INFINITY
  const sMax = excess / (1 + Math.sqrt(1 - excess * excess))
  return 2 * Math.log(1 + sMax * sMax)
}

function purityMap3D(u: number): number {
  const x1 = psiSharp1D(u)
  const y1 = 2 * u + x1
  const x2 = psiSharp1D(y1)
  const y2 = 2 * y1 + x2
  return psiSharp1D(y2)
}

function purityMap4D(u: number): number {
  const x1 = psiSharp1D(u)
  const y1 = 2 * u + x1
  const x2 = psiSharp1D(y1)
  const y2 = 2 * y1 + x2
  const x3 = psiSharp1D(y2)
  const y3 = 2 * y2 + x3
  return psiSharp1D(y3)
}

function bisectFixedPoint(mapFn: (u: number) => number, highInit: number): number {
  let lo = 1e-8
  let hi = highInit
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (lo + hi)
    const val = mapFn(mid)
    if (Number.isFinite(val) && val < mid) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return lo
}

function besselI(order: number, x: number): number {
  const half = 0.5 * x
  let term = Math.pow(half, order)
  for (let k = 1; k <= order; k++) term /= k
  let sum = term
  for (let m = 1; m <= 40; m++) {
    term *= (half * half) / (m * (m + order))
    sum += term
    if (Math.abs(term) < 1e-16 * Math.max(Math.abs(sum), 1e-30)) break
  }
  return sum
}

function impliedMassGapLowerBound(purityUpperBound: number, baseThickness: number): number {
  if (!(purityUpperBound > 0 && Number.isFinite(purityUpperBound))) {
    throw new Error(`gate_mlb_positive: invalid upper bound ${purityUpperBound}`)
  }
  const excess = Math.exp(purityUpperBound) - 1
  if (excess >= 1) return 0
  const sMax = excess / (1 + Math.sqrt(1 - excess * excess))
  if (sMax <= 0 || sMax >= 1) return 0
  return -Math.log(sMax) / baseThickness
}

/** Independent symmetric Jacobi eigensolver for the 1-plaquette SU(2) Kogut-Susskind cross-check. */
function singlePlaquetteKsGap(twiceJMax: number, beta: number): number {
  const dim = twiceJMax + 1
  const mat = new Float64Array(dim * dim)
  const electricCoeff = 2 / beta
  const magneticCoeff = 0.5 * beta
  for (let a = 0; a < dim; a++) {
    const casimir = (a * (a + 2)) / 4
    mat[a * dim + a] = electricCoeff * 4 * casimir
    if (a + 1 < dim) {
      mat[a * dim + (a + 1)] = -magneticCoeff
      mat[(a + 1) * dim + a] = -magneticCoeff
    }
  }
  for (let sweep = 0; sweep < 90; sweep++) {
    let maxOff = 0
    for (let p = 0; p < dim; p++) {
      for (let q = p + 1; q < dim; q++) {
        maxOff = Math.max(maxOff, Math.abs(mat[p * dim + q]!))
      }
    }
    if (maxOff < 1e-13) break
    for (let p = 0; p < dim; p++) {
      for (let q = p + 1; q < dim; q++) {
        const apq = mat[p * dim + q]!
        if (Math.abs(apq) < 1e-15) continue
        const app = mat[p * dim + p]!
        const aqq = mat[q * dim + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        mat[p * dim + p] = app - t * apq
        mat[q * dim + q] = aqq + t * apq
        mat[p * dim + q] = 0
        mat[q * dim + p] = 0
        for (let r = 0; r < dim; r++) {
          if (r !== p && r !== q) {
            const arp = mat[r * dim + p]!
            const arq = mat[r * dim + q]!
            const np = c * arp - s * arq
            const nq = s * arp + c * arq
            mat[r * dim + p] = np
            mat[p * dim + r] = np
            mat[r * dim + q] = nq
            mat[q * dim + r] = nq
          }
        }
      }
    }
  }
  const vals: number[] = []
  for (let i = 0; i < dim; i++) vals.push(mat[i * dim + i]!)
  vals.sort((a, b) => a - b)
  return vals[1]! - vals[0]!
}

// ================================================================================================
// PAYLOAD INTERFACES (SCHEMA V2)
// ================================================================================================

interface SwapRow {
  base_thickness: number
  beta: number
  thermalization_sweeps: number
  measurement_sweeps: number
  purity_defect: number
  standard_error: number
  physical_upper_three_sigma: number
  z_margin: number
  clears_threshold_three_sigma: boolean
  clears_lean_basin_three_sigma: boolean
  implied_mass_gap_lower_bound: number
  leading_strong_coupling_tube: number
}

interface CrosscheckEstimate {
  purity_defect: number
  standard_error: number
}

interface U1ControlRow {
  base_thickness: number
  beta: number
  phase: string
  thermalization_sweeps: number
  measurement_sweeps: number
  purity_defect: number
  standard_error: number
  clears_threshold_three_sigma: boolean
  ratio_to_threshold: number
}

interface LottConfigRow {
  label: string
  extent: number
  beta: number
  horizontal_dimension: number
  minimum_plaquette: number
  oneill_2aa_minimum: number
  oneill_2aa_maximum: number
  fiber_tt_minimum: number
  fiber_tt_maximum: number
  quotient_boost_minimum: number
  quotient_boost_maximum: number
  wilson_hessian_minimum: number
  wilson_hessian_maximum: number
  bakry_emery_bare_minimum: number
  bakry_emery_lott_minimum: number
  dual_method_identity_maximum_error: number | null
}

interface ThermalEnsembleRow {
  extent: number
  beta: number
  snapshot_count: number
  boost_min_range: [number, number, number]
  b_bare_range: [number, number, number]
  b_lott_range: [number, number, number]
  positive_lott_count: number
}

interface HorizontalTorusModeRow {
  extent: number
  link_angle_alpha: number
  plaquette_flux_angle_theta: number
  minimum_plaquette: number
  horizontal_dimension: number
  horizontal_wilson_hessian_minimum: number
  quotient_boost_minimum: number
}

interface ParamagneticRow {
  flux_angle_radians: number
  numeric_second_derivative: number
  analytic_second_derivative: number
  absolute_error: number
  normalized_rayleigh_quotient: number
  abelian_u1_second_derivative: number
}

interface ConvexityRow {
  amplitude: number
  h3_energy: number
  h3_hessian_minimum: number
  h3_hessian_maximum: number
  h3_strictly_convex: boolean
  s3_energy: number
  s3_hessian_minimum: number
  s3_hessian_maximum: number
  s3_strictly_convex: boolean
}

interface KsConvergenceRow {
  beta: number
  gap_jmax_3: number
  gap_jmax_4: number
  gap_jmax_5: number
  relative_shift_4_to_5: number
}

interface KsCurveRow {
  beta: number
  coupling_squared: number
  two_plaquette_ground_energy: number
  two_plaquette_first_gap: number
  two_plaquette_second_gap: number
  single_plaquette_first_gap: number
  karabali_nair_bare_mass_m0: number
  gap_to_m0_ratio: number
}

interface LabPayload {
  schema_version: number
  mode: string
  pillar1_sharp_single_slab_purity: {
    threshold_3d: number
    threshold_4d: number
    lean_basin_3d: number
    lean_basin_4d: number
    previous_hypercube_threshold_4d: number
    improvement_factor_3d: number
    improvement_factor_4d: number
    dobrushin_ceiling_3d_z3: number
    dobrushin_ceiling_4d_d4: number
    contraction_orbit_3d: number[]
    contraction_orbit_4d: number[]
    quadrature_gl12_crosscheck_3d_n2_b150: CrosscheckEstimate
    quadrature_gl12_crosscheck_3d_n2_b250: CrosscheckEstimate
    hot_start_crosscheck_3d_n2_b180: CrosscheckEstimate
    su2_3d_antipodal_swap: SwapRow[]
    su2_4d_antipodal_swap: SwapRow[]
    u1_4d_negative_control: U1ControlRow[]
  }
  pillar2_lott_oneill_quotient_curvature: {
    link_space_bakry_emery_ceiling_3d_z3: number
    link_space_plaquette_sum_floor_3d_z3: number
    watson_3d_integral: number
    watson_3d_green_origin: number
    watson_3d_isotropic_boost_reference: number
    abelian_u1_oneill_2aa_maximum: number
    abelian_u1_fiber_tt_maximum: number
    configurations: LottConfigRow[]
    thermal_ensemble_summary: ThermalEnsembleRow[]
    horizontal_torus_paramagnetic_modes: HorizontalTorusModeRow[]
    paramagnetic_commutator_obstruction: ParamagneticRow[]
  }
  pillar3_karabali_nair_wzw_and_spin_network: {
    h3_vs_s3_geodesic_convexity: ConvexityRow[]
    two_plaquette_jmax_3_dimension: number
    two_plaquette_jmax_4_dimension: number
    two_plaquette_jmax_5_dimension: number
    two_plaquette_jmax_3_interior_commutator_norm: number
    two_plaquette_jmax_4_interior_commutator_norm: number
    two_plaquette_jmax_5_interior_commutator_norm: number
    lanczos_max_ritz_residual: number
    two_plaquette_truncation_convergence: KsConvergenceRow[]
    kogut_susskind_crossover_curve: KsCurveRow[]
  }
}

// ================================================================================================
// FAIL-CLOSED PAYLOAD AUDITOR (RETURNS EXACT ASSERTION COUNT)
// ================================================================================================

function validatePayload(data: LabPayload, isFull: boolean): number {
  let checks = 0
  const check = (cond: boolean, message: string): void => {
    if (!cond) throw new Error(message)
    checks += 1
  }

  check(data.schema_version === 2, 'gate_schema_version: expected schema_version === 2')
  check(data.mode === (isFull ? 'full' : 'smoke'), `gate_mode: unexpected mode ${data.mode}`)

  // --- Pillar 1: Sharp Single-Slab Contraction & Antipodal Interface-Swap ---
  const p1 = data.pillar1_sharp_single_slab_purity
  const refU3 = bisectFixedPoint(purityMap3D, 0.2)
  const refU4 = bisectFixedPoint(purityMap4D, 0.1)
  const refLean3 = 1 / 18
  const refLean4 = 1 / 60
  const refOld = 1 / 4096

  check(
    Math.abs(p1.threshold_3d - refU3) < 1e-9,
    `gate_p1_threshold_3d: mismatch ${p1.threshold_3d} vs ${refU3}`,
  )
  check(
    Math.abs(p1.threshold_4d - refU4) < 1e-9,
    `gate_p1_threshold_4d: mismatch ${p1.threshold_4d} vs ${refU4}`,
  )
  check(Math.abs(p1.lean_basin_3d - refLean3) < 1e-11, 'gate_p1_lean_basin_3d')
  check(Math.abs(p1.lean_basin_4d - refLean4) < 1e-11, 'gate_p1_lean_basin_4d')
  check(
    Math.abs(p1.previous_hypercube_threshold_4d - refOld) < 1e-12,
    'gate_p1_old_threshold: mismatch with 2^-12',
  )
  check(
    Math.abs(p1.improvement_factor_3d - refU3 / refOld) < 1e-6 && p1.improvement_factor_3d > 300,
    'gate_p1_improvement_3d: expected > 300x improvement',
  )
  check(
    Math.abs(p1.improvement_factor_4d - refU4 / refOld) < 1e-6 && p1.improvement_factor_4d > 90,
    'gate_p1_improvement_4d: expected > 90x improvement',
  )
  check(
    Math.abs(p1.dobrushin_ceiling_3d_z3 - 0.521) < 1e-9 &&
      Math.abs(p1.dobrushin_ceiling_4d_d4 - 0.346) < 1e-9,
    'gate_p1_dobrushin_ceilings: expected 0.521 (3D Z^3) and 0.346 (4D D_4)',
  )

  // Verify 3D and 4D super-exponential contraction orbits independently
  check(p1.contraction_orbit_3d.length === 7, 'gate_p1_orbit_3d_len')
  let cur3 = 0.07
  for (let i = 0; i < 7; i++) {
    check(
      Math.abs(p1.contraction_orbit_3d[i]! - cur3) < 1e-10,
      `gate_p1_orbit_3d: step ${i} mismatch`,
    )
    cur3 = purityMap3D(cur3)
  }
  check(p1.contraction_orbit_3d[6]! < 1e-6, 'gate_p1_orbit_3d_collapse')

  check(p1.contraction_orbit_4d.length === 7, 'gate_p1_orbit_4d_len')
  let cur4 = 0.02
  for (let i = 0; i < 7; i++) {
    check(
      Math.abs(p1.contraction_orbit_4d[i]! - cur4) < 1e-10,
      `gate_p1_orbit_4d: step ${i} mismatch`,
    )
    cur4 = purityMap4D(cur4)
  }
  check(p1.contraction_orbit_4d[6]! < 1e-8, 'gate_p1_orbit_4d_collapse')

  // Independently verify every 3D SU(2) swap row under physical C_3 >= 0 reflection-positivity clamping
  check(p1.su2_3d_antipodal_swap.length >= (isFull ? 14 : 7), 'gate_p1_3d_row_count')
  for (const row of p1.su2_3d_antipodal_swap) {
    check(
      row.standard_error > 0 && Number.isFinite(row.purity_defect) && row.measurement_sweeps % 16 === 0,
      'gate_p1_3d_finite_and_div16',
    )
    const cPhys = Math.max(row.purity_defect, 0)
    const expectedUpper = cPhys + 3 * row.standard_error
    const expectedZ = (refU3 - cPhys) / row.standard_error
    check(Math.abs(row.physical_upper_three_sigma - expectedUpper) < 1e-9, 'gate_p1_3d_phys_upper')
    check(Math.abs(row.z_margin - expectedZ) < 1e-6, 'gate_p1_3d_z_margin')
    const expectedClears = expectedUpper < refU3
    const expectedClearsLean = expectedUpper < refLean3
    check(
      row.clears_threshold_three_sigma === expectedClears,
      `gate_p1_3d_clears_flag: mismatch at n0=${row.base_thickness} beta=${row.beta}`,
    )
    check(
      row.clears_lean_basin_three_sigma === expectedClearsLean,
      `gate_p1_3d_lean_basin_flag: mismatch at n0=${row.base_thickness} beta=${row.beta}`,
    )
    const uFund = besselI(2, row.beta) / besselI(1, row.beta)
    const expectedTube =
      2 * (2 * row.base_thickness) * (2 * row.base_thickness) * Math.pow(uFund, 4 * row.base_thickness)
    check(
      Math.abs(row.leading_strong_coupling_tube - expectedTube) < 1e-9,
      'gate_p1_3d_tube_formula',
    )
    if (expectedClears) {
      const refGap = impliedMassGapLowerBound(expectedUpper, row.base_thickness)
      check(
        Math.abs(row.implied_mass_gap_lower_bound - refGap) < 1e-8 && row.implied_mass_gap_lower_bound > 0.5,
        'gate_p1_3d_gap_lb',
      )
    } else {
      check(row.implied_mass_gap_lower_bound === 0, 'gate_p1_3d_gap_lb_zero')
    }
  }

  if (isFull) {
    // Full-mode physical C_3 >= 0 clearances past 3D Dobrushin beta_D = 0.521
    for (const beta of [0.5, 1.0, 1.5, 1.8]) {
      const r = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 2 && Math.abs(x.beta - beta) < 1e-9)
      check(
        r !== undefined && r.clears_threshold_three_sigma && r.z_margin > 3.5,
        `gate_p1_3d_n2_clears_past_dobrushin: failed at beta=${beta}`,
      )
    }
    // Lean rational basin 1/18 clearances at n_0 = 2 for beta <= 1.50
    for (const beta of [0.5, 1.0, 1.5]) {
      const r = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 2 && Math.abs(x.beta - beta) < 1e-9)
      check(
        r !== undefined && r.clears_lean_basin_three_sigma,
        `gate_p1_3d_n2_clears_lean_basin: failed at beta=${beta}`,
      )
    }
    // Exact GL12 quadrature cross-checks at beta = 1.50 (cleared) and beta = 2.50 (crossover)
    const r3d15 = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 2 && Math.abs(x.beta - 1.5) < 1e-9)!
    const gl12_15 = p1.quadrature_gl12_crosscheck_3d_n2_b150
    const comb15 = Math.hypot(r3d15.standard_error, gl12_15.standard_error)
    check(
      gl12_15.standard_error > 0 &&
        Math.abs(r3d15.purity_defect - gl12_15.purity_defect) < 3.0 * comb15 &&
        Math.max(gl12_15.purity_defect, 0) + 3 * gl12_15.standard_error < refU3,
      'gate_p1_gl12_quadrature_agreement: GL8 vs GL12 discrepancy at beta=1.50',
    )
    const r3d25 = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 2 && Math.abs(x.beta - 2.5) < 1e-9)!
    const gl12_25 = p1.quadrature_gl12_crosscheck_3d_n2_b250
    const comb25 = Math.hypot(r3d25.standard_error, gl12_25.standard_error)
    check(
      gl12_25.standard_error > 0 && Math.abs(r3d25.purity_defect - gl12_25.purity_defect) < 3.0 * comb25,
      'gate_p1_gl12_crossover_agreement: GL8 vs GL12 discrepancy at beta=2.50',
    )
    // Hot-start vs cold-start thermalization cross-check at n_0 = 2, beta = 1.80
    const r3d18 = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 2 && Math.abs(x.beta - 1.8) < 1e-9)!
    const hot18 = p1.hot_start_crosscheck_3d_n2_b180
    const comb18 = Math.hypot(r3d18.standard_error, hot18.standard_error)
    check(
      hot18.standard_error > 0 && Math.abs(r3d18.purity_defect - hot18.purity_defect) < 3.0 * comb18,
      'gate_p1_hot_start_agreement: hot vs cold start discrepancy at beta=1.80',
    )
    // n_0 = 3 physical clearances of BOTH u_*^(3) and the tighter Lean rational basin 1/18 across beta = 1.50, 2.00, 2.50
    for (const beta of [1.5, 2.0, 2.5]) {
      const r = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 3 && Math.abs(x.beta - beta) < 1e-9)
      const zLean = r ? (refLean3 - Math.max(r.purity_defect, 0)) / r.standard_error : -1
      check(
        r !== undefined &&
          r.clears_threshold_three_sigma &&
          r.clears_lean_basin_three_sigma &&
          r.z_margin > 4.5 &&
          zLean > 3.3,
        `gate_p1_3d_n3_clears_lean_basin_through_b250: failed at beta=${beta} z_u3=${r?.z_margin} z_lean=${zLean}`,
      )
    }
    // n_0 = 3 thickness collapse at beta = 2.50 (physically well below n_0 = 2's ~0.37 defect)
    const r3n3b25 = p1.su2_3d_antipodal_swap.find(x => x.base_thickness === 3 && Math.abs(x.beta - 2.5) < 1e-9)
    check(
      r3n3b25 !== undefined && r3n3b25.standard_error < 0.025 && r3n3b25.purity_defect < 0.1 * r3d25.purity_defect,
      'gate_p1_3d_n3_b25_collapse: expected sharp 3D n0=3 thickness collapse at beta=2.5',
    )
  }

  // Independently verify every 4D SU(2) swap row (including tube formula & m_LB)
  check(p1.su2_4d_antipodal_swap.length >= (isFull ? 11 : 5), 'gate_p1_4d_row_count')
  for (const row of p1.su2_4d_antipodal_swap) {
    check(
      row.standard_error > 0 && Number.isFinite(row.purity_defect) && row.measurement_sweeps % 16 === 0,
      'gate_p1_4d_finite_and_div16',
    )
    const cPhys = Math.max(row.purity_defect, 0)
    const expectedUpper = cPhys + 3 * row.standard_error
    const expectedZ = (refU4 - cPhys) / row.standard_error
    check(Math.abs(row.physical_upper_three_sigma - expectedUpper) < 1e-9, 'gate_p1_4d_phys_upper')
    check(Math.abs(row.z_margin - expectedZ) < 1e-6, 'gate_p1_4d_z_margin')
    const expectedClears = expectedUpper < refU4
    const expectedClearsLean = expectedUpper < refLean4
    check(row.clears_threshold_three_sigma === expectedClears, 'gate_p1_4d_clears_flag')
    check(row.clears_lean_basin_three_sigma === expectedClearsLean, 'gate_p1_4d_lean_basin_flag')
    const uFund = besselI(2, row.beta) / besselI(1, row.beta)
    const expectedTube =
      2 * 3 * Math.pow(2 * row.base_thickness, 3) * Math.pow(uFund, 4 * row.base_thickness)
    check(Math.abs(row.leading_strong_coupling_tube - expectedTube) < 1e-9, 'gate_p1_4d_tube_formula')
    if (expectedClears) {
      const refGap = impliedMassGapLowerBound(expectedUpper, row.base_thickness)
      check(Math.abs(row.implied_mass_gap_lower_bound - refGap) < 1e-8, 'gate_p1_4d_gap_lb')
    } else {
      check(row.implied_mass_gap_lower_bound === 0, 'gate_p1_4d_gap_lb_zero')
    }
  }
  // Verify dramatic 4D SU(2) collapse at crossover beta = 2.2 from n0 = 2 to n0 = 3
  const r4n2b22 = p1.su2_4d_antipodal_swap.find(x => x.base_thickness === 2 && Math.abs(x.beta - 2.2) < 1e-9)
  const r4n3b22 = p1.su2_4d_antipodal_swap.find(x => x.base_thickness === 3 && Math.abs(x.beta - 2.2) < 1e-9)
  check(
    r4n2b22 !== undefined &&
      r4n3b22 !== undefined &&
      r4n2b22.purity_defect > 10.0 &&
      r4n3b22.purity_defect < 0.35 * r4n2b22.purity_defect,
    'gate_p1_4d_su2_crossover_collapse: expected sharp C_4 drop at beta=2.2 from n0=2 to n0=3',
  )

  // Verify 4D U(1) paired negative control: gapless Coulomb NEVER clears u_*^(4) and stays > 200x above
  check(p1.u1_4d_negative_control.length >= (isFull ? 5 : 3), 'gate_p1_u1_row_count')
  for (const row of p1.u1_4d_negative_control) {
    check(
      row.standard_error > 0 && Number.isFinite(row.purity_defect) && row.measurement_sweeps % 16 === 0,
      'gate_p1_u1_finite_and_div16',
    )
    const expectedClears = Math.max(row.purity_defect, 0) + 3 * row.standard_error < refU4
    check(row.clears_threshold_three_sigma === expectedClears, 'gate_p1_u1_clears_consistency')
    check(
      Math.abs(row.ratio_to_threshold - row.purity_defect / refU4) < 1e-6,
      'gate_p1_u1_ratio_formula',
    )
    if (row.phase === 'gapless_coulomb') {
      check(
        !row.clears_threshold_three_sigma && row.purity_defect > 5.0 && row.ratio_to_threshold > 200,
        `gate_p1_u1_coulomb_must_fail_contraction: beta=${row.beta} n0=${row.base_thickness}`,
      )
    } else {
      check(row.purity_defect < 0.5, 'gate_p1_u1_confined_small')
    }
  }

  // --- Pillar 2: Lott-O'Neill Quotient Bakry-Emery & Paramagnetic Obstruction ---
  const p2 = data.pillar2_lott_oneill_quotient_curvature
  check(
    Math.abs(p2.link_space_bakry_emery_ceiling_3d_z3 - 1 / 6) < 1e-10 &&
      Math.abs(p2.link_space_plaquette_sum_floor_3d_z3 - 1 / 8) < 1e-10,
    'gate_p2_3d_link_space_be_ceiling',
  )
  check(
    Math.abs(p2.abelian_u1_oneill_2aa_maximum) < 1e-13 &&
      Math.abs(p2.abelian_u1_fiber_tt_maximum) < 1e-11,
    'gate_p2_u1_zero_boost: Abelian U(1) numerical O-Neill and fiber boost must vanish',
  )
  // Independently recompute Watson's 3D simple-cubic lattice Green function at the origin
  // G_3(0) = W_3 / 2 via Joyce's exact complete elliptic integral formula evaluated by AGM,
  // written in cancellation-free rationalized form (1-ULP IEEE-754 precision):
  //   k_3 = 1 / ((2 + sqrt(3)) * (sqrt(3) + sqrt(2))),
  //   c_J = (18 + 12*sqrt(2)) / (18 + 12*sqrt(2) + 10*sqrt(3) + 7*sqrt(6)),
  //   W_3 = (4 / pi^2) * c_J * K(k_3)^2,   K(k) = pi / (2 * AGM(1, sqrt(1 - k^2))).
  const k3 = 1.0 / ((2.0 + Math.sqrt(3)) * (Math.sqrt(3) + Math.sqrt(2)))
  let agmA = 1.0
  let agmB = Math.sqrt(1.0 - k3 * k3)
  for (let iter = 0; iter < 24; iter++) {
    const nextA = 0.5 * (agmA + agmB)
    const nextB = Math.sqrt(agmA * agmB)
    agmA = nextA
    agmB = nextB
  }
  const ellipticK = Math.PI / (2.0 * agmA)
  const joyceFactor =
    (18.0 + 12.0 * Math.sqrt(2)) /
    (18.0 + 12.0 * Math.sqrt(2) + 10.0 * Math.sqrt(3) + 7.0 * Math.sqrt(6))
  const recomputedW3 = (4.0 / (Math.PI * Math.PI)) * joyceFactor * ellipticK * ellipticK
  const recomputedG3Origin = 0.5 * recomputedW3
  check(
    Math.abs(p2.watson_3d_green_origin - recomputedG3Origin) < 1e-11 &&
      Math.abs(p2.watson_3d_integral - recomputedW3) < 1e-10,
    'gate_p2_watson_factor_two: Watson G_3(0) or W_3 mismatch against elliptic AGM recomputation',
  )
  const expectedWatsonRef = (32 / 3) * (recomputedG3Origin - 1 / 12)
  check(
    Math.abs(p2.watson_3d_isotropic_boost_reference - expectedWatsonRef) < 1e-9,
    'gate_p2_watson_formula',
  )

  const l2Configs = p2.configurations.filter(c => c.extent === 2)
  const l3Configs = p2.configurations.filter(c => c.extent === 3)
  check(l2Configs.length >= 8 && l3Configs.length >= 4, 'gate_p2_config_counts')

  for (const cfg of p2.configurations) {
    check(
      Math.abs(cfg.bakry_emery_bare_minimum - (2.0 + cfg.beta * cfg.wilson_hessian_minimum)) < 1e-10,
      `gate_p2_bare_shift_identity: ${cfg.label} B_bare != 2 + beta * H_W_min`,
    )
  }

  let maxL2ThermalBoostMin = 0
  for (const cfg of l2Configs) {
    if (cfg.label === 'frustrated_antipodal_l2') {
      check(
        cfg.dual_method_identity_maximum_error === null &&
          Math.abs(cfg.minimum_plaquette + 1.0) < 1e-12 &&
          Math.abs(cfg.wilson_hessian_minimum + 12.0) < 1e-5 &&
          cfg.bakry_emery_lott_minimum < -1.0,
        'gate_p2_frustrated_antipodal_minus_12',
      )
      continue
    }
    check(
      cfg.dual_method_identity_maximum_error !== null &&
        cfg.dual_method_identity_maximum_error < 2e-5,
      `gate_p2_lott_dual_method_identity: ${cfg.label} err=${cfg.dual_method_identity_maximum_error}`,
    )
    check(cfg.oneill_2aa_minimum > 0.8 && cfg.fiber_tt_minimum >= -1e-10, 'gate_p2_l2_psd')
    check(
      cfg.bakry_emery_lott_minimum > cfg.bakry_emery_bare_minimum + 1.0,
      'gate_p2_l2_strict_lift',
    )
    maxL2ThermalBoostMin = Math.max(maxL2ThermalBoostMin, cfg.quotient_boost_minimum)
  }
  const l2b05 = l2Configs.find(c => c.label === 'thermal_l2_b0.50')
  const l3b05 = l3Configs.find(c => c.label === 'thermal_l3_b0.50')
  check(
    l2b05 !== undefined && l2b05.bakry_emery_bare_minimum < 0 && l2b05.bakry_emery_lott_minimum > 0,
    'gate_p2_l2_b05_sign_flip: expected B_bare < 0 and B_lott > 0 at beta=0.50',
  )
  check(
    l3b05 !== undefined && l3b05.bakry_emery_bare_minimum < 0 && l3b05.bakry_emery_lott_minimum > 0,
    'gate_p2_l3_b05_sign_flip: expected B_bare < 0 and B_lott > 0 at L=3 beta=0.50',
  )
  const pertToron = l2Configs.find(c => c.label === 'perturbed_toron_l2')
  check(
    pertToron !== undefined && pertToron.oneill_2aa_maximum > 50 && pertToron.fiber_tt_maximum > 20,
    'gate_p2_toron_curvature_barrier: expected large O-Neill barrier near reducible toron',
  )

  for (const cfg of l3Configs) {
    check(
      cfg.dual_method_identity_maximum_error === null,
      `gate_p2_l3_dual_method_null: expected null on skipped L=3 cross-check (${cfg.label})`,
    )
    check(
      cfg.oneill_2aa_minimum > 1.0 &&
        cfg.fiber_tt_minimum >= -1e-10 &&
        cfg.bakry_emery_lott_minimum > cfg.bakry_emery_bare_minimum + 1.4,
      'gate_p2_l3_psd_and_lift',
    )
    check(
      cfg.quotient_boost_minimum > maxL2ThermalBoostMin + 0.2,
      `gate_p2_volume_boost_growth: L=3 boost ${cfg.quotient_boost_minimum} did not exceed L=2 max ${maxL2ThermalBoostMin}`,
    )
  }
  const l3b12 = l3Configs.find(c => c.label === 'thermal_l3_b12.00')
  check(
    l3b12 !== undefined &&
      l3b12.minimum_plaquette > 0.5 &&
      l3b12.wilson_hessian_minimum < -0.3 &&
      l3b12.bakry_emery_lott_minimum < 0,
    'gate_p2_weak_coupling_paramagnetic_obstruction',
  )

  // Verify N-snapshot thermal ensemble summary
  check(p2.thermal_ensemble_summary.length >= (isFull ? 9 : 5), 'gate_p2_ensemble_count')
  for (const ens of p2.thermal_ensemble_summary) {
    check(ens.snapshot_count === (isFull ? 8 : 4), 'gate_p2_ensemble_n')
    check(
      ens.boost_min_range[0] <= ens.boost_min_range[1] && ens.boost_min_range[1] <= ens.boost_min_range[2],
      'gate_p2_ensemble_boost_ordered',
    )
    check(
      ens.b_bare_range[0] <= ens.b_bare_range[1] && ens.b_bare_range[1] <= ens.b_bare_range[2],
      'gate_p2_ensemble_bare_ordered',
    )
    check(
      ens.b_lott_range[0] <= ens.b_lott_range[1] && ens.b_lott_range[1] <= ens.b_lott_range[2],
      'gate_p2_ensemble_lott_ordered',
    )
    if (ens.positive_lott_count === 0) {
      check(ens.b_lott_range[2] <= 0, 'gate_p2_ensemble_zero_positive_consistent')
    } else if (ens.positive_lott_count === ens.snapshot_count) {
      check(ens.b_lott_range[0] > 0, 'gate_p2_ensemble_all_positive_consistent')
    } else {
      check(ens.b_lott_range[0] <= 0 && ens.b_lott_range[2] > 0, 'gate_p2_ensemble_mixed_consistent')
    }
    if (Math.abs(ens.beta - 12.0) < 1e-9) {
      check(
        ens.positive_lott_count === 0 && ens.b_lott_range[2] <= 0,
        'gate_p2_ensemble_b12_all_negative',
      )
    }
    if (Math.abs(ens.beta - 0.5) < 1e-9) {
      check(
        ens.positive_lott_count === ens.snapshot_count &&
          ens.b_bare_range[2] < 0 &&
          ens.b_lott_range[0] > 0,
        `gate_p2_ensemble_b050_flips_all_positive: L=${ens.extent} pos=${ens.positive_lott_count}/${ens.snapshot_count}`,
      )
    }
    if (Math.abs(ens.beta - 0.25) < 1e-9) {
      check(
        ens.positive_lott_count === ens.snapshot_count && ens.b_lott_range[0] > 0,
        'gate_p2_ensemble_b025_all_positive',
      )
    }
  }

  // Verify genuine horizontal (D^dagger X = 0) periodic-torus constant-flux Nielsen-Olesen negative modes
  check(p2.horizontal_torus_paramagnetic_modes.length >= (isFull ? 6 : 3), 'gate_p2_torus_paramag_count')
  for (const mode of p2.horizontal_torus_paramagnetic_modes) {
    const refQ0 = 1.0 - 2.0 * Math.pow(Math.sin(mode.link_angle_alpha), 4)
    const refTheta = Math.acos(Math.max(-1, Math.min(1, refQ0)))
    check(
      Math.abs(mode.minimum_plaquette - refQ0) < 1e-11 &&
        Math.abs(mode.plaquette_flux_angle_theta - refTheta) < 1e-11,
      `gate_p2_torus_flux_formula: L=${mode.extent} alpha=${mode.link_angle_alpha}`,
    )
    check(
      mode.minimum_plaquette > 0.7 &&
        mode.plaquette_flux_angle_theta > 0 &&
        mode.horizontal_wilson_hessian_minimum < -0.02,
      `gate_p2_horizontal_torus_paramagnetic_mode: L=${mode.extent} alpha=${mode.link_angle_alpha} H_min=${mode.horizontal_wilson_hessian_minimum}`,
    )
  }
  // Verify exact L = 2 vs L = 3 horizontal torus Hessian agreement at matched alpha
  const l3TorusModes = p2.horizontal_torus_paramagnetic_modes.filter(m => m.extent === 3)
  if (isFull) {
    check(l3TorusModes.length >= 2, 'gate_p2_torus_l3_nonempty')
  }
  for (const m3 of l3TorusModes) {
    const m2 = p2.horizontal_torus_paramagnetic_modes.find(
      m => m.extent === 2 && Math.abs(m.link_angle_alpha - m3.link_angle_alpha) < 1e-12,
    )
    check(
      m2 !== undefined && Math.abs(m2.horizontal_wilson_hessian_minimum - m3.horizontal_wilson_hessian_minimum) < 1e-10,
      `gate_p2_torus_l2_l3_match: alpha=${m3.link_angle_alpha}`,
    )
  }

  check(p2.paramagnetic_commutator_obstruction.length === 6, 'gate_p2_paramag_count')
  for (const pr of p2.paramagnetic_commutator_obstruction) {
    const exactAnalytic = -4 * Math.sin(pr.flux_angle_radians)
    check(
      Math.abs(pr.analytic_second_derivative - exactAnalytic) < 1e-10,
      'gate_p2_paramag_analytic_formula',
    )
    check(
      Math.abs(pr.numeric_second_derivative - exactAnalytic) < 1e-6 &&
        pr.numeric_second_derivative < 0 &&
        Math.abs(pr.abelian_u1_second_derivative) < 1e-10,
      'gate_p2_paramag_numeric_match',
    )
    check(
      Math.abs(pr.normalized_rayleigh_quotient - pr.numeric_second_derivative / 4) < 1e-10,
      'gate_p2_paramag_rayleigh',
    )
  }

  // --- Pillar 3: Hyperbolic H^3 Dirichlet Convexity & 2+1D Spin-Network Spectrum ---
  const p3 = data.pillar3_karabali_nair_wzw_and_spin_network
  check(p3.h3_vs_s3_geodesic_convexity.length === 4, 'gate_p3_convexity_rows')
  const zeroRow = p3.h3_vs_s3_geodesic_convexity[0]!
  check(
    zeroRow.amplitude === 0 &&
      Math.abs(zeroRow.h3_hessian_minimum - zeroRow.s3_hessian_minimum) < 1e-7 &&
      Math.abs(zeroRow.h3_hessian_minimum - (5 - Math.sqrt(17)) / 2) < 1e-5,
    'gate_p3_zero_amplitude_exact_match',
  )
  for (const cv of p3.h3_vs_s3_geodesic_convexity) {
    check(
      cv.h3_strictly_convex && cv.h3_hessian_minimum > 0.4,
      `gate_p3_h3_strictly_convex: amplitude=${cv.amplitude}`,
    )
    if (cv.amplitude >= 0.5) {
      check(
        !cv.s3_strictly_convex && cv.s3_hessian_minimum < -0.4,
        `gate_p3_s3_negative_control_concave: amplitude=${cv.amplitude}`,
      )
    }
  }
  check(
    p3.h3_vs_s3_geodesic_convexity[3]!.h3_hessian_minimum >
      50 * p3.h3_vs_s3_geodesic_convexity[0]!.h3_hessian_minimum,
    'gate_p3_h3_convexity_stiffens_with_roughness',
  )

  check(
    p3.two_plaquette_jmax_3_dimension === 106 &&
      p3.two_plaquette_jmax_4_dimension === 215 &&
      p3.two_plaquette_jmax_5_dimension === 381,
    'gate_p3_spin_network_dims',
  )
  check(
    p3.two_plaquette_jmax_3_interior_commutator_norm < 1e-13 &&
      p3.two_plaquette_jmax_4_interior_commutator_norm < 1e-13 &&
      p3.two_plaquette_jmax_5_interior_commutator_norm < 2e-14,
    'gate_p3_magnetic_commutator_zero: [P_L, P_R] must vanish to machine precision',
  )
  check(
    p3.lanczos_max_ritz_residual < 1e-10,
    `gate_p3_lanczos_ritz_residual: ${p3.lanczos_max_ritz_residual}`,
  )

  check(p3.two_plaquette_truncation_convergence.length === 3, 'gate_p3_conv_count')
  for (const cv of p3.two_plaquette_truncation_convergence) {
    const refShift = Math.abs(cv.gap_jmax_5 - cv.gap_jmax_4) / cv.gap_jmax_5
    check(Math.abs(cv.relative_shift_4_to_5 - refShift) < 1e-10, 'gate_p3_conv_formula')
    check(cv.relative_shift_4_to_5 < 5e-4, `gate_p3_truncation_converged: beta=${cv.beta}`)
  }

  check(p3.kogut_susskind_crossover_curve.length === 9, 'gate_p3_ks_curve_count')
  let minTwoPlaqGap = Number.POSITIVE_INFINITY
  for (const row of p3.kogut_susskind_crossover_curve) {
    check(Math.abs(row.coupling_squared - 4 / row.beta) < 1e-11, 'gate_p3_ks_g2_formula')
    const refSingleGap = singlePlaquetteKsGap(16, row.beta)
    check(
      Math.abs(row.single_plaquette_first_gap - refSingleGap) < 1e-8,
      `gate_p3_single_plaq_ks_recomputation: beta=${row.beta} got=${row.single_plaquette_first_gap} ref=${refSingleGap}`,
    )
    const refM0 = 4 / (Math.PI * row.beta)
    check(Math.abs(row.karabali_nair_bare_mass_m0 - refM0) < 1e-10, 'gate_p3_kn_m0')
    check(
      Math.abs(row.gap_to_m0_ratio - row.two_plaquette_first_gap / refM0) < 1e-8,
      'gate_p3_gap_to_m0',
    )
    check(row.two_plaquette_first_gap > 2.9, 'gate_p3_ks_gap_strictly_positive')
    minTwoPlaqGap = Math.min(minTwoPlaqGap, row.two_plaquette_first_gap)
  }
  check(minTwoPlaqGap > 2.9 && minTwoPlaqGap < 3.05, 'gate_p3_crossover_minimum_location')
  // Strong-coupling doublet precision gate at beta = 0.25
  const b025 = p3.kogut_susskind_crossover_curve[0]!
  check(
    Math.abs(b025.beta - 0.25) < 1e-9 &&
      Math.abs(b025.two_plaquette_first_gap - 24.00072544) < 1e-5 &&
      Math.abs(b025.two_plaquette_second_gap - 24.00091144) < 1e-5,
    'gate_p3_strong_coupling_doublet_exact',
  )

  return checks
}

// ================================================================================================
// MAIN VERIFIER + CROSS-PAYLOAD RAYLEIGH-RITZ CHECK + 16 TARGET-GATE-GUARDED MUTANTS
// ================================================================================================

function clonePayload(p: LabPayload): LabPayload {
  return JSON.parse(JSON.stringify(p)) as LabPayload
}

function assertTargetGateRejected(
  label: string,
  fn: () => void,
  expectedGate: RegExp,
): void {
  assertMutantRejected(() => {
    try {
      fn()
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (!expectedGate.test(msg)) {
        return `wrong_gate:${msg}`
      }
      throw err
    }
    return 'survived_no_throw'
  }, label)
}

async function main(): Promise<void> {
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/yang-mills-3d-crossover-mass-gap-rust')
  const smokePath = resolve(crateDir, 'data/results-smoke.json')
  const fullPath = resolve(crateDir, 'data/results-full.json')
  const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/YangMills3DCrossoverMassGap.lean')

  if (!existsSync(smokePath)) throw new Error(`Missing ${smokePath}`)
  if (!existsSync(fullPath)) throw new Error(`Missing ${fullPath}`)
  if (!existsSync(leanPath)) throw new Error(`Missing ${leanPath}`)

  const smokeData = JSON.parse(readFileSync(smokePath, 'utf8')) as LabPayload
  const fullData = JSON.parse(readFileSync(fullPath, 'utf8')) as LabPayload

  const smokeChecks = validatePayload(smokeData, false)
  let fullChecks = validatePayload(fullData, true)

  // Cross-payload consistency between smoke and full payloads:
  // (a) Rayleigh-Ritz variational monotonicity j_max=5 (full) <= j_max=4 (smoke) at matched beta
  const smokeKs = smokeData.pillar3_karabali_nair_wzw_and_spin_network.kogut_susskind_crossover_curve
  const fullKs = fullData.pillar3_karabali_nair_wzw_and_spin_network.kogut_susskind_crossover_curve
  for (let i = 0; i < fullKs.length; i++) {
    const s = smokeKs[i]!
    const f = fullKs[i]!
    if (Math.abs(s.beta - f.beta) >= 1e-12) {
      throw new Error(`gate_p3_cross_payload_beta_mismatch: idx=${i} smoke=${s.beta} full=${f.beta}`)
    }
    const e0Full = f.two_plaquette_ground_energy
    const e1Full = f.two_plaquette_ground_energy + f.two_plaquette_first_gap
    const e2Full = f.two_plaquette_ground_energy + f.two_plaquette_second_gap
    const e0Smoke = s.two_plaquette_ground_energy
    const e1Smoke = s.two_plaquette_ground_energy + s.two_plaquette_first_gap
    const e2Smoke = s.two_plaquette_ground_energy + s.two_plaquette_second_gap
    if (e0Full > e0Smoke + 1e-10 || e1Full > e1Smoke + 1e-10 || e2Full > e2Smoke + 1e-10) {
      throw new Error(`gate_p3_rayleigh_ritz_monotonicity: beta=${f.beta} violated variational ordering`)
    }
    fullChecks += 1
  }
  // (b) Bit-exact agreement on all identically seeded deterministic Pillar 2 & Pillar 3 shared records
  for (const sCfg of smokeData.pillar2_lott_oneill_quotient_curvature.configurations) {
    const fCfg = fullData.pillar2_lott_oneill_quotient_curvature.configurations.find(c => c.label === sCfg.label)
    if (!fCfg || JSON.stringify(sCfg) !== JSON.stringify(fCfg)) {
      throw new Error(`gate_cross_payload_p2_config_drift: ${sCfg.label}`)
    }
    fullChecks += 1
  }
  for (const sMode of smokeData.pillar2_lott_oneill_quotient_curvature.horizontal_torus_paramagnetic_modes) {
    const fMode = fullData.pillar2_lott_oneill_quotient_curvature.horizontal_torus_paramagnetic_modes.find(
      m => m.extent === sMode.extent && Math.abs(m.link_angle_alpha - sMode.link_angle_alpha) < 1e-12,
    )
    if (!fMode || JSON.stringify(sMode) !== JSON.stringify(fMode)) {
      throw new Error(`gate_cross_payload_p2_torus_drift: L=${sMode.extent} alpha=${sMode.link_angle_alpha}`)
    }
    fullChecks += 1
  }
  if (
    JSON.stringify(smokeData.pillar2_lott_oneill_quotient_curvature.paramagnetic_commutator_obstruction) !==
      JSON.stringify(fullData.pillar2_lott_oneill_quotient_curvature.paramagnetic_commutator_obstruction) ||
    JSON.stringify(smokeData.pillar3_karabali_nair_wzw_and_spin_network.h3_vs_s3_geodesic_convexity) !==
      JSON.stringify(fullData.pillar3_karabali_nair_wzw_and_spin_network.h3_vs_s3_geodesic_convexity) ||
    JSON.stringify(smokeData.pillar3_karabali_nair_wzw_and_spin_network.two_plaquette_truncation_convergence) !==
      JSON.stringify(fullData.pillar3_karabali_nair_wzw_and_spin_network.two_plaquette_truncation_convergence)
  ) {
    throw new Error('gate_cross_payload_deterministic_tables_drift')
  }
  fullChecks += 1
  // (c) Stricter SE(full) < SE(smoke) and statistical compatibility (< 3.5 sigma) across all shared Pillar 1 MC rows
  for (const sRow of smokeData.pillar1_sharp_single_slab_purity.su2_3d_antipodal_swap) {
    const fRow = fullData.pillar1_sharp_single_slab_purity.su2_3d_antipodal_swap.find(
      r => r.base_thickness === sRow.base_thickness && Math.abs(r.beta - sRow.beta) < 1e-9,
    )
    if (!fRow) throw new Error(`gate_cross_payload_3d_missing: n0=${sRow.base_thickness} beta=${sRow.beta}`)
    const zDiff = Math.abs(fRow.purity_defect - sRow.purity_defect) / Math.hypot(fRow.standard_error, sRow.standard_error)
    if (!(fRow.standard_error < sRow.standard_error && zDiff < 3.5)) {
      throw new Error(`gate_cross_payload_3d_consistency: n0=${sRow.base_thickness} beta=${sRow.beta} z=${zDiff}`)
    }
    fullChecks += 1
  }
  for (const sRow of smokeData.pillar1_sharp_single_slab_purity.su2_4d_antipodal_swap) {
    const fRow = fullData.pillar1_sharp_single_slab_purity.su2_4d_antipodal_swap.find(
      r => r.base_thickness === sRow.base_thickness && Math.abs(r.beta - sRow.beta) < 1e-9,
    )
    if (!fRow) throw new Error(`gate_cross_payload_4d_missing: n0=${sRow.base_thickness} beta=${sRow.beta}`)
    const zDiff = Math.abs(fRow.purity_defect - sRow.purity_defect) / Math.hypot(fRow.standard_error, sRow.standard_error)
    if (!(fRow.standard_error < sRow.standard_error && zDiff < 3.5)) {
      throw new Error(`gate_cross_payload_4d_consistency: n0=${sRow.base_thickness} beta=${sRow.beta} z=${zDiff}`)
    }
    fullChecks += 1
  }
  for (const sRow of smokeData.pillar1_sharp_single_slab_purity.u1_4d_negative_control) {
    const fRow = fullData.pillar1_sharp_single_slab_purity.u1_4d_negative_control.find(
      r => r.base_thickness === sRow.base_thickness && Math.abs(r.beta - sRow.beta) < 1e-9,
    )
    if (!fRow) throw new Error(`gate_cross_payload_u1_missing: n0=${sRow.base_thickness} beta=${sRow.beta}`)
    const zDiff = Math.abs(fRow.purity_defect - sRow.purity_defect) / Math.hypot(fRow.standard_error, sRow.standard_error)
    if (!(fRow.standard_error < sRow.standard_error && zDiff < 3.5)) {
      throw new Error(`gate_cross_payload_u1_consistency: n0=${sRow.base_thickness} beta=${sRow.beta} z=${zDiff}`)
    }
    fullChecks += 1
  }
  // (d) Cross-check GL12 and hot-start controls between smoke and full payloads
  const crossControlPairs: Array<[string, { purity_defect: number; standard_error: number }, { purity_defect: number; standard_error: number }]> = [
    [
      'gl12_b150',
      smokeData.pillar1_sharp_single_slab_purity.quadrature_gl12_crosscheck_3d_n2_b150,
      fullData.pillar1_sharp_single_slab_purity.quadrature_gl12_crosscheck_3d_n2_b150,
    ],
    [
      'gl12_b250',
      smokeData.pillar1_sharp_single_slab_purity.quadrature_gl12_crosscheck_3d_n2_b250,
      fullData.pillar1_sharp_single_slab_purity.quadrature_gl12_crosscheck_3d_n2_b250,
    ],
    [
      'hot_start_b180',
      smokeData.pillar1_sharp_single_slab_purity.hot_start_crosscheck_3d_n2_b180,
      fullData.pillar1_sharp_single_slab_purity.hot_start_crosscheck_3d_n2_b180,
    ],
  ]
  for (const [label, sCtrl, fCtrl] of crossControlPairs) {
    const zDiff = Math.abs(fCtrl.purity_defect - sCtrl.purity_defect) / Math.hypot(fCtrl.standard_error, sCtrl.standard_error)
    if (!(fCtrl.standard_error < sCtrl.standard_error && zDiff < 3.5)) {
      throw new Error(`gate_cross_payload_control_consistency: ${label} z=${zDiff}`)
    }
    fullChecks += 1
  }
  // (e) Smoke 4-snapshot thermal ensemble min/max ranges must lie inside full 8-snapshot ranges
  for (const sEns of smokeData.pillar2_lott_oneill_quotient_curvature.thermal_ensemble_summary) {
    const fEns = fullData.pillar2_lott_oneill_quotient_curvature.thermal_ensemble_summary.find(
      e => e.extent === sEns.extent && Math.abs(e.beta - sEns.beta) < 1e-9,
    )
    if (
      !fEns ||
      fEns.boost_min_range[0] > sEns.boost_min_range[0] + 1e-12 ||
      fEns.boost_min_range[2] < sEns.boost_min_range[2] - 1e-12 ||
      fEns.b_bare_range[0] > sEns.b_bare_range[0] + 1e-12 ||
      fEns.b_bare_range[2] < sEns.b_bare_range[2] - 1e-12 ||
      fEns.b_lott_range[0] > sEns.b_lott_range[0] + 1e-12 ||
      fEns.b_lott_range[2] < sEns.b_lott_range[2] - 1e-12
    ) {
      throw new Error(`gate_cross_payload_ensemble_containment: L=${sEns.extent} beta=${sEns.beta}`)
    }
    fullChecks += 1
  }

  // Lean 4 static & declaration bridge audit
  let leanChecks = 0
  const leanSrc = readFileSync(leanPath, 'utf8')
  const parsed = parseLeanDeclarations(leanSrc)
  const expectedTheorems = [
    'thm_ym3d_sharp_single_slab_contraction',
    'thm_ym3d_lott_oneill_quotient_curvature_and_paramagnetic_obstruction',
    'thm_ym3d_karabali_nair_h3_geodesic_convexity_and_bare_gap',
    'thm_ym3d_honest_crossover_scope_boundary',
  ]
  for (const name of expectedTheorems) {
    if (!parsed.theorems.some(t => t.name === name && !t.isPrivate)) {
      throw new Error(`gate_lean_missing_theorem: ${name}`)
    }
    leanChecks += 1
  }
  const vacuityFindings = scanStaticVacuity(
    'YangMills3DCrossoverMassGap',
    leanSrc,
    parsed.defs,
    parsed.theorems,
  )
  const vacuityErrors = vacuityFindings.filter(f => f.severity === 'error')
  if (vacuityErrors.length > 0) {
    throw new Error(`gate_lean_vacuity: ${vacuityErrors.map(e => `${e.rule}:${e.symbol}`).join(', ')}`)
  }
  leanChecks += 1
  if (/\bsorry\b|\badmit\b|^\s*axiom\b/m.test(leanSrc)) {
    throw new Error('gate_lean_forbidden_token: sorry/admit/axiom found')
  }
  leanChecks += 1

  // 16 strictly target-gate-guarded payload mutants
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'M01_corrupted_3d_threshold',
      description: 'Corrupting threshold_3d must trigger gate_p1_threshold_3d',
      run: () =>
        assertTargetGateRejected(
          'M01_corrupted_3d_threshold',
          () => {
            const m = clonePayload(fullData)
            m.pillar1_sharp_single_slab_purity.threshold_3d += 0.01
            validatePayload(m, true)
          },
          /gate_p1_threshold_3d/,
        ),
    },
    {
      id: 'M02',
      name: 'M02_forged_3d_clears_flag',
      description: 'Forging clears_threshold_three_sigma at beta=3.0 must trigger gate_p1_3d_clears_flag',
      run: () =>
        assertTargetGateRejected(
          'M02_forged_3d_clears_flag',
          () => {
            const m = clonePayload(fullData)
            const row = m.pillar1_sharp_single_slab_purity.su2_3d_antipodal_swap.find(
              x => x.base_thickness === 2 && Math.abs(x.beta - 3.0) < 1e-9,
            )!
            row.clears_threshold_three_sigma = true
            validatePayload(m, true)
          },
          /gate_p1_3d_clears_flag/,
        ),
    },
    {
      id: 'M03',
      name: 'M03_gl12_quadrature_disagreement',
      description: 'Corrupting GL12 purity_defect must trigger gate_p1_gl12_quadrature_agreement',
      run: () =>
        assertTargetGateRejected(
          'M03_gl12_quadrature_disagreement',
          () => {
            const m = clonePayload(fullData)
            m.pillar1_sharp_single_slab_purity.quadrature_gl12_crosscheck_3d_n2_b150.purity_defect = 0.25
            validatePayload(m, true)
          },
          /gate_p1_gl12_quadrature_agreement/,
        ),
    },
    {
      id: 'M04',
      name: 'M04_missing_4d_su2_crossover_collapse',
      description: 'Erasing 4D SU(2) n0=3 drop at beta=2.2 must trigger gate_p1_4d_su2_crossover_collapse',
      run: () =>
        assertTargetGateRejected(
          'M04_missing_4d_su2_crossover_collapse',
          () => {
            const m = clonePayload(fullData)
            const row = m.pillar1_sharp_single_slab_purity.su2_4d_antipodal_swap.find(
              x => x.base_thickness === 3 && Math.abs(x.beta - 2.2) < 1e-9,
            )!
            row.purity_defect = 12.5
            row.physical_upper_three_sigma = 12.5 + 3 * row.standard_error
            row.z_margin = (m.pillar1_sharp_single_slab_purity.threshold_4d - 12.5) / row.standard_error
            validatePayload(m, true)
          },
          /gate_p1_4d_su2_crossover_collapse/,
        ),
    },
    {
      id: 'M05',
      name: 'M05_gapless_4d_u1_falsely_clears',
      description: 'Shrinking 4D U(1) Coulomb defect below threshold must trigger gate_p1_u1_coulomb_must_fail_contraction',
      run: () =>
        assertTargetGateRejected(
          'M05_gapless_4d_u1_falsely_clears',
          () => {
            const m = clonePayload(fullData)
            const row = m.pillar1_sharp_single_slab_purity.u1_4d_negative_control.find(
              x => x.phase === 'gapless_coulomb' && x.base_thickness === 2,
            )!
            row.purity_defect = 0.005
            row.standard_error = 0.001
            row.clears_threshold_three_sigma = true
            row.ratio_to_threshold = 0.005 / m.pillar1_sharp_single_slab_purity.threshold_4d
            validatePayload(m, true)
          },
          /gate_p1_u1_coulomb_must_fail_contraction/,
        ),
    },
    {
      id: 'M06',
      name: 'M06_nonzero_abelian_u1_oneill_boost',
      description: 'Setting nonzero Abelian U(1) O-Neill 2A*A must trigger gate_p2_u1_zero_boost',
      run: () =>
        assertTargetGateRejected(
          'M06_nonzero_abelian_u1_oneill_boost',
          () => {
            const m = clonePayload(fullData)
            m.pillar2_lott_oneill_quotient_curvature.abelian_u1_oneill_2aa_maximum = 0.25
            validatePayload(m, true)
          },
          /gate_p2_u1_zero_boost/,
        ),
    },
    {
      id: 'M07',
      name: 'M07_broken_lott_oneill_dual_method_identity',
      description: 'Inflating Lott-O-Neill dual-method error must trigger gate_p2_lott_dual_method_identity',
      run: () =>
        assertTargetGateRejected(
          'M07_broken_lott_oneill_dual_method_identity',
          () => {
            const m = clonePayload(fullData)
            m.pillar2_lott_oneill_quotient_curvature.configurations[0]!.dual_method_identity_maximum_error = 1e-2
            validatePayload(m, true)
          },
          /gate_p2_lott_dual_method_identity/,
        ),
    },
    {
      id: 'M08',
      name: 'M08_inverted_l3_volume_boost_scaling',
      description: 'Dropping L=3 quotient boost below L=2 must trigger gate_p2_volume_boost_growth',
      run: () =>
        assertTargetGateRejected(
          'M08_inverted_l3_volume_boost_scaling',
          () => {
            const m = clonePayload(fullData)
            const l3 = m.pillar2_lott_oneill_quotient_curvature.configurations.find(c => c.extent === 3)!
            l3.quotient_boost_minimum = 0.9
            validatePayload(m, true)
          },
          /gate_p2_volume_boost_growth/,
        ),
    },
    {
      id: 'M09',
      name: 'M09_wrong_sign_paramagnetic_commutator',
      description: 'Flipping sign of paramagnetic second derivative must trigger gate_p2_paramag_numeric_match',
      run: () =>
        assertTargetGateRejected(
          'M09_wrong_sign_paramagnetic_commutator',
          () => {
            const m = clonePayload(fullData)
            const row = m.pillar2_lott_oneill_quotient_curvature.paramagnetic_commutator_obstruction[2]!
            row.numeric_second_derivative = Math.abs(row.numeric_second_derivative)
            validatePayload(m, true)
          },
          /gate_p2_paramag_numeric_match/,
        ),
    },
    {
      id: 'M10',
      name: 'M10_forged_s3_rough_convexity',
      description: 'Forging positive rough S^3 Hessian must trigger gate_p3_s3_negative_control_concave',
      run: () =>
        assertTargetGateRejected(
          'M10_forged_s3_rough_convexity',
          () => {
            const m = clonePayload(fullData)
            const row = m.pillar3_karabali_nair_wzw_and_spin_network.h3_vs_s3_geodesic_convexity[2]!
            row.s3_hessian_minimum = 0.5
            row.s3_strictly_convex = true
            validatePayload(m, true)
          },
          /gate_p3_s3_negative_control_concave/,
        ),
    },
    {
      id: 'M11',
      name: 'M11_broken_two_plaquette_commutator',
      description: 'Inflating interior magnetic commutator norm must trigger gate_p3_magnetic_commutator_zero',
      run: () =>
        assertTargetGateRejected(
          'M11_broken_two_plaquette_commutator',
          () => {
            const m = clonePayload(fullData)
            m.pillar3_karabali_nair_wzw_and_spin_network.two_plaquette_jmax_5_interior_commutator_norm = 1e-4
            validatePayload(m, true)
          },
          /gate_p3_magnetic_commutator_zero/,
        ),
    },
    {
      id: 'M12',
      name: 'M12_corrupted_single_plaquette_ks_gap',
      description: 'Perturbing single-plaquette KS gap must trigger gate_p3_single_plaq_ks_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M12_corrupted_single_plaquette_ks_gap',
          () => {
            const m = clonePayload(fullData)
            m.pillar3_karabali_nair_wzw_and_spin_network.kogut_susskind_crossover_curve[4]!.single_plaquette_first_gap += 0.05
            validatePayload(m, true)
          },
          /gate_p3_single_plaq_ks_recomputation/,
        ),
    },
    {
      id: 'M13',
      name: 'M13_forged_nonnull_l3_dual_method_sentinel',
      description: 'Putting numeric 0.0 sentinel on skipped L=3 dual-method must trigger gate_p2_l3_dual_method_null',
      run: () =>
        assertTargetGateRejected(
          'M13_forged_nonnull_l3_dual_method_sentinel',
          () => {
            const m = clonePayload(fullData)
            const l3 = m.pillar2_lott_oneill_quotient_curvature.configurations.find(c => c.extent === 3)!
            l3.dual_method_identity_maximum_error = 0.0
            validatePayload(m, true)
          },
          /gate_p2_l3_dual_method_null/,
        ),
    },
    {
      id: 'M14',
      name: 'M14_missing_horizontal_torus_paramagnetic_mode',
      description: 'Forcing positive Hessian on periodic-torus constant flux must trigger gate_p2_horizontal_torus_paramagnetic_mode',
      run: () =>
        assertTargetGateRejected(
          'M14_missing_horizontal_torus_paramagnetic_mode',
          () => {
            const m = clonePayload(fullData)
            m.pillar2_lott_oneill_quotient_curvature.horizontal_torus_paramagnetic_modes[0]!.horizontal_wilson_hessian_minimum = 0.25
            validatePayload(m, true)
          },
          /gate_p2_horizontal_torus_paramagnetic_mode/,
        ),
    },
    {
      id: 'M15',
      name: 'M15_n3_lean_basin_clearance_fails',
      description: 'Inflating n0=3 beta=2.50 SE above Lean 1/18 basin must trigger gate_p1_3d_n3_clears_lean_basin_through_b250',
      run: () =>
        assertTargetGateRejected(
          'M15_n3_lean_basin_clearance_fails',
          () => {
            const m = clonePayload(fullData)
            const row = m.pillar1_sharp_single_slab_purity.su2_3d_antipodal_swap.find(
              x => x.base_thickness === 3 && Math.abs(x.beta - 2.5) < 1e-9,
            )!
            row.standard_error = 0.02
            const cPhys = Math.max(row.purity_defect, 0)
            row.physical_upper_three_sigma = cPhys + 3 * row.standard_error
            row.z_margin = (m.pillar1_sharp_single_slab_purity.threshold_3d - cPhys) / row.standard_error
            row.clears_threshold_three_sigma = row.physical_upper_three_sigma < m.pillar1_sharp_single_slab_purity.threshold_3d
            row.clears_lean_basin_three_sigma = row.physical_upper_three_sigma < m.pillar1_sharp_single_slab_purity.lean_basin_3d
            row.implied_mass_gap_lower_bound = impliedMassGapLowerBound(row.physical_upper_three_sigma, row.base_thickness)
            validatePayload(m, true)
          },
          /gate_p1_3d_n3_clears_lean_basin_through_b250/,
        ),
    },
    {
      id: 'M16',
      name: 'M16_beta050_ensemble_fails_flip',
      description: 'Dropping beta=0.50 ensemble positive_lott_count below 8/8 must trigger gate_p2_ensemble_b050_flips_all_positive',
      run: () =>
        assertTargetGateRejected(
          'M16_beta050_ensemble_fails_flip',
          () => {
            const m = clonePayload(fullData)
            const ens = m.pillar2_lott_oneill_quotient_curvature.thermal_ensemble_summary.find(
              e => e.extent === 3 && Math.abs(e.beta - 0.5) < 1e-9,
            )!
            ens.positive_lott_count = 7
            ens.b_lott_range[0] = -0.1
            validatePayload(m, true)
          },
          /gate_p2_ensemble_b050_flips_all_positive/,
        ),
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  if (mutantSummary.survived > 0 || mutantSummary.killed !== mutants.length) {
    const survivors = mutantSummary.results
      .filter(r => !r.killed)
      .map(r => `${r.id}:${r.reason}`)
      .join('; ')
    throw new Error(`gate_mutants_survived: ${survivors}`)
  }

  const totalChecks = smokeChecks + fullChecks + leanChecks
  console.log(
    `PASS yang-mills-3d-crossover-mass-gap-lab: ${totalChecks} deterministic assertions (smoke=${smokeChecks}, full=${fullChecks}, lean=${leanChecks}) + ${mutantSummary.killed}/${mutantSummary.total} target-gate-guarded mutants killed`,
  )
}

void main().catch(err => {
  console.error(err)
  process.exit(1)
})
