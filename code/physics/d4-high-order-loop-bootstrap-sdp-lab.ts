// High-Order 4D D4 Makeenko-Migdal and Multi-Plane Reflection-Positivity SDP Bootstrap Lab
// Independent pure-TypeScript BigInt rational LDL^T dual verifier, exact D4/Z4 loop DP,
// H_23 self-reflection audit, SU(3) Cayley-Hamilton check, Creutz monotonicity, and Rust bridge.
// Zero external dependencies, zero Math.random, strictly deterministic throughout.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const MODULE_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(MODULE_DIR, '../..')

// ============================================================================
// SECTION 1: PAYLOAD INTERFACES (EXACT RUST JSON SCHEMA)
// ============================================================================

export interface LoopOrbitSummaryPayload {
  length: number
  raw_rooted_nb_loops: number
  dp_cross_check_raw_nb_loops: number
  oriented_orbits: number
  unoriented_orbits: number
  compression_ratio: number
}

export interface CertBlockPayload {
  name: string
  dim: number
  d_num: number[]
  l_num: number[][]
}

export interface RationalDualCertificatePayload {
  bound_num: string
  bound_den: string
  bound_f64: number
  exact_ldlt_verified: boolean
  max_abs_unabsorbed_residual: number
  min_pivot_rat_f64: number
  nu_den: number
  nu_num: number[]
  l_scale: number
  d_scale: number
  blocks: CertBlockPayload[]
}

export interface SparseRatTriplePayload {
  row: number
  col: number
  num: string
  den: string
}

export interface SparseBlockSpecPayload {
  name: string
  dim: number
  f0_entries: SparseRatTriplePayload[]
  fi_entries: [number, SparseRatTriplePayload[]][]
}

export interface SparseProblemSpecPayload {
  n_vars: number
  active_eq_indices: number[]
  eq_rows: [[number, string, string][], string, string][]
  active_block_indices: number[]
  blocks: SparseBlockSpecPayload[]
}

export interface LeanSparseCertificatePairPayload {
  beta_num: number
  beta_den: number
  beta: number
  baseline_l6_lo: number
  baseline_l6_hi: number
  lower_active_block_indices: number[]
  lower_spec: SparseProblemSpecPayload
  lower_cert: RationalDualCertificatePayload
  upper_active_block_indices: number[]
  upper_spec: SparseProblemSpecPayload
  upper_cert: RationalDualCertificatePayload
  full_l8_lower_spec: SparseProblemSpecPayload
  full_l8_lower_cert: RationalDualCertificatePayload
  full_l8_upper_spec: SparseProblemSpecPayload
  full_l8_upper_cert: RationalDualCertificatePayload
  full_l8_upper_active_names: string[]
  su3_upper_active_block_indices: number[]
  su3_upper_spec: SparseProblemSpecPayload
  su3_upper_cert: RationalDualCertificatePayload
}

export interface Su2MonteCarloMeasurement {
  lattice_l: number
  sites: number
  triangles: number
  u_p_cold: number
  u_p_hot: number
  u_p_mean: number
  u_p_err: number
  hot_cold_diff: number
  w4_a: number
  w4_b: number
  w4_rhomb: number
  w_p2: number
  w6_a: number
  w6_b: number
  w6_rhomb: number
  w4_sq: number
  w6_rect_sq: number
  w8_2x2_sq: number
  w6_2x1_rhomb: number
  w8_2x2_rhomb: number
  m2_z: number
  sd_p_residual: number
  creutz_rhomb_22: number | null
  creutz_rhomb_22_err: number | null
}

export interface Su3MonteCarloMeasurement {
  lattice_l: number
  sites: number
  triangles: number
  u_p_cold: number
  u_p_hot: number
  u_p_mean: number
  u_p_err: number
  hot_cold_diff: number
  w4_a: number
  w4_b: number
  w4_rhomb: number
  w_p2: number
  h_pp: number
  d_disc_p: number
  sd_p_residual: number
}

export interface SweepRowPayload {
  beta_num: number
  beta_den: number
  beta: number
  d4_su2_order1_l4: [number, number]
  d4_su2_order2_l6_baseline: [number, number]
  d4_su2_order3_l8_sdp: [number, number]
  d4_su2_order3_l8_combined: [number, number]
  d4_su2_width_l4: number
  d4_su2_width_l6: number
  d4_su2_width_l8_sdp: number
  d4_su2_width_l8_combined: number
  d4_su2_l8_vs_l6_tightening_pct: number
  d4_su2_w4_rhomb_bracket: [number, number]
  d4_su2_w6_2x1_rhomb_bracket: [number, number]
  d4_su2_w8_2x2_rhomb_bracket: [number, number]
  d4_su2_sigma_plaquette_bracket: [number, number]
  d4_su2_chi_rhomb_11_bracket: [number | null, number | null]
  d4_su2_chi_rhomb_22_bracket: [number | null, number | null]
  d4_su3_high_order_sdp: [number, number]
  d4_su3_high_order_combined: [number, number]
  d4_su3_width_combined: number
  d4_su_inf_high_order: [number, number]
  z4_su2_continuum_beta: number
  z4_su2_continuum_combined: [number, number]
  z4_su2_continuum_width: number
  mc_l4_d4_su2: Su2MonteCarloMeasurement
  mc_l6_d4_su2: Su2MonteCarloMeasurement
  mc_l4_d4_su3: Su3MonteCarloMeasurement
  mc_l6_d4_su3: Su3MonteCarloMeasurement
  su2_mc_l4_inside_l8: boolean
  su2_mc_l6_inside_l8: boolean
  su3_mc_l4_inside_ho: boolean
  su3_mc_l6_inside_ho: boolean
}

export interface NegativeControlRowPayload {
  beta: number
  normal_l8_bracket: [number, number]
  normal_width: number
  drop_rp_bracket: [number, number]
  drop_rp_width: number
  drop_rp_width_inflation: number
  flip_sd_primal_res: number
  flip_sd_bracket: [number, number]
  mc_u_p_l6: number
  flip_sd_violates_mc_or_infeasible: boolean
}

export interface HighOrderBootstrapPayload {
  module: string
  mode: string
  disclosure: {
    k_continuous: number
    k_discrete: number
    zero_random_clamps: boolean
    deterministic_seeds: boolean
    continuum_scope_boundary: string
  }
  part_a_geometry_and_orbits: {
    wf4_order: number
    b4_order: number
    symmetry_ratio: number
    h23_crossing_triangles_audited: number
    h23_self_reflected_exact: boolean
    disjoint_triangle_packing_cell: number
    disjoint_triangle_cell_total: number
    disjoint_triangle_density: number
    d4_loop_orbits_l3_to_l8: LoopOrbitSummaryPayload[]
    z4_loop_orbits_l4_to_l8: LoopOrbitSummaryPayload[]
    d4_dp_raw_nb_l9_l10: [number, number]
    z4_dp_raw_nb_l10: number
    high_order_su2_sdp_vars: number
    high_order_su2_sdp_eqs: number
    high_order_su2_sdp_blocks: number
    z4_expanded_sdp_vars: number
    z4_expanded_sdp_eqs: number
    z4_expanded_sdp_blocks: number
    z2_mandelstam_distinct_orbits: number
    l4_sd_triangle_multiplicities: [number, number, number, number]
  }
  part_b_and_c_sweep: SweepRowPayload[]
  paired_negative_controls: NegativeControlRowPayload[]
  lean_high_order_certificates: LeanSparseCertificatePairPayload[]
  all_mc_inside_brackets: boolean
}

// ============================================================================
// SECTION 2: EXACT BIGINT RATIONAL ARITHMETIC & LDL^T VERIFICATION
// ============================================================================

export interface Rat {
  readonly numerator: bigint
  readonly denominator: bigint
}

function bigintAbs(x: bigint): bigint {
  return x < 0n ? -x : x
}

function bigintGcd(a: bigint, b: bigint): bigint {
  let x = bigintAbs(a)
  let y = bigintAbs(b)
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x === 0n ? 1n : x
}

export function rat(numerator: bigint | number, denominator: bigint | number = 1n): Rat {
  let n = typeof numerator === 'bigint' ? numerator : BigInt(numerator)
  let d = typeof denominator === 'bigint' ? denominator : BigInt(denominator)
  if (d === 0n) throw new Error('Rat zero denominator')
  if (d < 0n) {
    n = -n
    d = -d
  }
  if (n === 0n) return { numerator: 0n, denominator: 1n }
  const g = bigintGcd(n, d)
  return { numerator: n / g, denominator: d / g }
}

export function ratFromStrings(numerator: string, denominator: string): Rat {
  return rat(BigInt(numerator), BigInt(denominator))
}

export const RAT_ZERO: Rat = { numerator: 0n, denominator: 1n }
export const RAT_ONE: Rat = { numerator: 1n, denominator: 1n }

export function ratAdd(a: Rat, b: Rat): Rat {
  if (a.numerator === 0n) return b
  if (b.numerator === 0n) return a
  return rat(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator)
}

export function ratSub(a: Rat, b: Rat): Rat {
  if (b.numerator === 0n) return a
  return rat(a.numerator * b.denominator - b.numerator * a.denominator, a.denominator * b.denominator)
}

export function ratMul(a: Rat, b: Rat): Rat {
  if (a.numerator === 0n || b.numerator === 0n) return RAT_ZERO
  return rat(a.numerator * b.numerator, a.denominator * b.denominator)
}

export function ratDiv(a: Rat, b: Rat): Rat {
  if (b.numerator === 0n) throw new Error('Rat division by zero')
  if (a.numerator === 0n) return RAT_ZERO
  return rat(a.numerator * b.denominator, a.denominator * b.numerator)
}

export function ratNeg(a: Rat): Rat {
  return { numerator: -a.numerator, denominator: a.denominator }
}

export function ratEqual(a: Rat, b: Rat): boolean {
  return a.numerator === b.numerator && a.denominator === b.denominator
}

export function ratToNumber(a: Rat): number {
  const numBits = a.numerator === 0n ? 0 : bigintAbs(a.numerator).toString(2).length
  const denBits = a.denominator.toString(2).length
  const shift = Math.max(0, Math.max(numBits, denBits) - 900)
  if (shift === 0) {
    return Number(a.numerator) / Number(a.denominator)
  }
  const s = BigInt(shift)
  return Number(a.numerator >> s) / Number(a.denominator >> s)
}

export interface ExactLdltResult {
  readonly verified: boolean
  readonly pivots: Rat[]
  readonly minPivotNumber: number
  readonly reason: string
}

export function verifyExactRationalLdltTs(matrix: readonly (readonly Rat[])[]): ExactLdltResult {
  const dimension = matrix.length
  if (dimension === 0) {
    return { verified: true, pivots: [], minPivotNumber: Number.POSITIVE_INFINITY, reason: 'empty' }
  }
  for (let i = 0; i < dimension; i++) {
    if (matrix[i]!.length !== dimension) {
      return { verified: false, pivots: [], minPivotNumber: 0, reason: `non-square row ${i}` }
    }
    for (let j = i + 1; j < dimension; j++) {
      if (!ratEqual(matrix[i]![j]!, matrix[j]![i]!)) {
        return { verified: false, pivots: [], minPivotNumber: 0, reason: `asymmetric at (${i},${j})` }
      }
    }
  }

  const lower: Rat[][] = Array.from({ length: dimension }, (_, i) =>
    Array.from({ length: dimension }, (_, j) => (i === j ? RAT_ONE : RAT_ZERO)),
  )
  const pivots: Rat[] = Array.from({ length: dimension }, () => RAT_ZERO)

  for (let j = 0; j < dimension; j++) {
    let sum = matrix[j]![j]!
    for (let k = 0; k < j; k++) {
      const ljk = lower[j]![k]!
      sum = ratSub(sum, ratMul(ratMul(ljk, ljk), pivots[k]!))
    }
    if (sum.numerator <= 0n) {
      return {
        verified: false,
        pivots,
        minPivotNumber: ratToNumber(sum),
        reason: `non-positive pivot at ${j}: ${ratToNumber(sum)}`,
      }
    }
    pivots[j] = sum
    for (let i = j + 1; i < dimension; i++) {
      let s = matrix[i]![j]!
      for (let k = 0; k < j; k++) {
        s = ratSub(s, ratMul(ratMul(lower[i]![k]!, lower[j]![k]!), pivots[k]!))
      }
      lower[i]![j] = ratDiv(s, pivots[j]!)
    }
  }

  for (let i = 0; i < dimension; i++) {
    for (let j = 0; j < dimension; j++) {
      let acc = RAT_ZERO
      const limit = Math.min(i, j)
      for (let k = 0; k <= limit; k++) {
        acc = ratAdd(acc, ratMul(ratMul(lower[i]![k]!, pivots[k]!), lower[j]![k]!))
      }
      if (!ratEqual(acc, matrix[i]![j]!)) {
        return {
          verified: false,
          pivots,
          minPivotNumber: 0,
          reason: `exact LDL^T reconstruction mismatch at (${i},${j})`,
        }
      }
    }
  }

  let minPivotNumber = Number.POSITIVE_INFINITY
  for (const p of pivots) {
    const val = ratToNumber(p)
    if (val < minPivotNumber) minPivotNumber = val
  }
  return { verified: true, pivots, minPivotNumber, reason: 'ok' }
}

export interface DualCertMutantOptions {
  readonly negateFirstPivot?: boolean
  readonly perturbNuZero?: boolean
  readonly perturbLowerEntry?: boolean
  readonly omitBoxAbsorption?: boolean
}

export interface SparseDualVerificationResult {
  readonly verified: boolean
  readonly exactBound: Rat
  readonly reportedBound: Rat
  readonly exactMatch: boolean
  readonly minPivotNumber: number
  readonly maxAbsResidual: number
  readonly reason: string
}

export function verifySparseHighOrderDualCertificateTs(
  spec: SparseProblemSpecPayload,
  certificate: RationalDualCertificatePayload,
  objectiveSign: 1 | -1,
  boxLowerNum2: readonly number[],
  boxUpperNum2: readonly number[],
  mutants: DualCertMutantOptions = {},
): SparseDualVerificationResult {
  const numVars = spec.n_vars
  const numEqs = spec.eq_rows.length
  const numBlocks = spec.blocks.length
  const reportedBound = ratFromStrings(certificate.bound_num, certificate.bound_den)

  if (certificate.nu_num.length !== numEqs) {
    return {
      verified: false,
      exactBound: RAT_ZERO,
      reportedBound,
      exactMatch: false,
      minPivotNumber: 0,
      maxAbsResidual: Number.POSITIVE_INFINITY,
      reason: `nu length mismatch: ${certificate.nu_num.length} vs ${numEqs}`,
    }
  }
  if (certificate.blocks.length !== numBlocks) {
    return {
      verified: false,
      exactBound: RAT_ZERO,
      reportedBound,
      exactMatch: false,
      minPivotNumber: 0,
      maxAbsResidual: Number.POSITIVE_INFINITY,
      reason: `block count mismatch: ${certificate.blocks.length} vs ${numBlocks}`,
    }
  }

  const nuRat: Rat[] = certificate.nu_num.map((n, idx) => {
    const base = rat(n, certificate.nu_den)
    if (mutants.perturbNuZero && idx === 0) {
      return ratAdd(base, rat(1, 20))
    }
    return base
  })

  // Reconstruct exact rational Y_k = L_k D_k L_k^T for every block and re-verify via independent LDL^T
  const yMatrices: Rat[][][] = []
  let globalMinPivot = Number.POSITIVE_INFINITY
  const lScale = BigInt(certificate.l_scale)
  const dScale = BigInt(certificate.d_scale)

  for (let k = 0; k < numBlocks; k++) {
    const blkCert = certificate.blocks[k]!
    const blkSpec = spec.blocks[k]!
    if (blkCert.dim !== blkSpec.dim) {
      return {
        verified: false,
        exactBound: RAT_ZERO,
        reportedBound,
        exactMatch: false,
        minPivotNumber: 0,
        maxAbsResidual: Number.POSITIVE_INFINITY,
        reason: `block ${k} dim mismatch`,
      }
    }
    const dim = blkCert.dim
    const dVec: Rat[] = blkCert.d_num.map((dn, j) => {
      const sign = mutants.negateFirstPivot && k === 0 && j === 0 ? -1n : 1n
      return rat(sign * BigInt(dn), dScale)
    })
    for (let j = 0; j < dim; j++) {
      if (dVec[j]!.numerator <= 0n) {
        return {
          verified: false,
          exactBound: RAT_ZERO,
          reportedBound,
          exactMatch: false,
          minPivotNumber: ratToNumber(dVec[j]!),
          maxAbsResidual: Number.POSITIVE_INFINITY,
          reason: `block ${k} (${blkCert.name}) has non-positive D[${j}]`,
        }
      }
    }
    const lMat: Rat[][] = blkCert.l_num.map((row, p) =>
      row.map((val, q) => {
        if (mutants.perturbLowerEntry && k === 0 && p === 1 && q === 0 && dim >= 2) {
          return rat(BigInt(val) + lScale, lScale)
        }
        return rat(BigInt(val), lScale)
      }),
    )

    const yMat: Rat[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => RAT_ZERO))
    for (let p = 0; p < dim; p++) {
      for (let q = 0; q < dim; q++) {
        let acc = RAT_ZERO
        for (let t = 0; t < dim; t++) {
          const lp = lMat[p]![t]!
          const lq = lMat[q]![t]!
          if (lp.numerator !== 0n && lq.numerator !== 0n) {
            acc = ratAdd(acc, ratMul(ratMul(lp, dVec[t]!), lq))
          }
        }
        yMat[p]![q] = acc
      }
    }

    const ldltCheck = verifyExactRationalLdltTs(yMat)
    if (!ldltCheck.verified) {
      return {
        verified: false,
        exactBound: RAT_ZERO,
        reportedBound,
        exactMatch: false,
        minPivotNumber: ldltCheck.minPivotNumber,
        maxAbsResidual: Number.POSITIVE_INFINITY,
        reason: `block ${k} (${blkCert.name}) failed independent LDL^T: ${ldltCheck.reason}`,
      }
    }
    if (ldltCheck.minPivotNumber < globalMinPivot) {
      globalMinPivot = ldltCheck.minPivotNumber
    }
    yMatrices.push(yMat)
  }

  // Compute exact rational b^T nu
  let exactBound = RAT_ZERO
  for (let r = 0; r < numEqs; r++) {
    const [, bNum, bDen] = spec.eq_rows[r]!
    exactBound = ratAdd(exactBound, ratMul(ratFromStrings(bNum, bDen), nuRat[r]!))
  }

  // Subtract sum_k <F_{0,k}, Y_k>
  for (let k = 0; k < numBlocks; k++) {
    const yMat = yMatrices[k]!
    for (const entry of spec.blocks[k]!.f0_entries) {
      exactBound = ratSub(
        exactBound,
        ratMul(ratFromStrings(entry.num, entry.den), yMat[entry.row]![entry.col]!),
      )
    }
  }

  // Compute exact dual stationarity residuals res_i = c_i - (A^T nu)_i - sum_k <F_{k,i}, Y_k>
  const residuals: Rat[] = Array.from({ length: numVars }, (_, i) =>
    i === 0 ? rat(objectiveSign, 1) : RAT_ZERO,
  )

  for (let r = 0; r < numEqs; r++) {
    const [terms] = spec.eq_rows[r]!
    for (const [varIndex, aNum, aDen] of terms) {
      residuals[varIndex] = ratSub(
        residuals[varIndex]!,
        ratMul(ratFromStrings(aNum, aDen), nuRat[r]!),
      )
    }
  }

  for (let k = 0; k < numBlocks; k++) {
    const yMat = yMatrices[k]!
    for (const [varIndex, entries] of spec.blocks[k]!.fi_entries) {
      let inner = RAT_ZERO
      for (const entry of entries) {
        inner = ratAdd(inner, ratMul(ratFromStrings(entry.num, entry.den), yMat[entry.row]![entry.col]!))
      }
      residuals[varIndex] = ratSub(residuals[varIndex]!, inner)
    }
  }

  // Exact asymmetric box-residual absorption
  let maxAbsResidual = 0
  for (let i = 0; i < numVars; i++) {
    const res = residuals[i]!
    const absRes = Math.abs(ratToNumber(res))
    if (absRes > maxAbsResidual) maxAbsResidual = absRes
    if (!mutants.omitBoxAbsorption) {
      if (res.numerator >= 0n) {
        exactBound = ratAdd(exactBound, ratMul(res, rat(boxLowerNum2[i]!, 2)))
      } else {
        exactBound = ratAdd(exactBound, ratMul(res, rat(boxUpperNum2[i]!, 2)))
      }
    }
  }

  const exactMatch = ratEqual(exactBound, reportedBound)
  return {
    verified: exactMatch,
    exactBound,
    reportedBound,
    exactMatch,
    minPivotNumber: globalMinPivot,
    maxAbsResidual,
    reason: exactMatch
      ? 'ok'
      : `bound mismatch: exact=${exactBound.numerator}/${exactBound.denominator} vs reported=${reportedBound.numerator}/${reportedBound.denominator}`,
  }
}

// ============================================================================
// SECTION 3: INDEPENDENT TYPESCRIPT GEOMETRY, DP, SU(3) CAYLEY-HAMILTON & CREUTZ
// ============================================================================

export function buildD4RootsTs(): readonly [number, number, number, number][] {
  const positive: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      const plus: [number, number, number, number] = [0, 0, 0, 0]
      plus[mu] = 1
      plus[nu] = 1
      positive.push(plus)
      const minus: [number, number, number, number] = [0, 0, 0, 0]
      minus[mu] = 1
      minus[nu] = -1
      positive.push(minus)
    }
  }
  const all: [number, number, number, number][] = [...positive]
  for (const r of positive) {
    all.push([-r[0], -r[1], -r[2], -r[3]])
  }
  return all
}

export interface GeometryCrossCheckResult {
  readonly rootCount: number
  readonly trianglesPerLink: number
  readonly h23CrossingRootCount: number
  readonly h23CrossingTriangles: number
  readonly h23SelfReflectedTriangles: number
  readonly d4DpClosedCounts: readonly bigint[]
  readonly z4DpClosedCounts: readonly bigint[]
}

function dpCountClosedNonBacktrackingTs(
  directions: readonly [number, number, number, number][],
  maxLength: number,
): bigint[] {
  const numDirections = directions.length
  const half = numDirections / 2
  const negate = (d: number): number => (d < half ? d + half : d - half)

  // Start at step 0 = direction 0; multiply closed count at length L by numDirections
  const encodeState = (x: number, y: number, z: number, w: number, last: number): number =>
    ((((x + 12) * 25 + (y + 12)) * 25 + (z + 12)) * 25 + (w + 12)) * numDirections + last

  let current = new Map<number, bigint>()
  const d0 = directions[0]!
  current.set(encodeState(d0[0], d0[1], d0[2], d0[3], 0), 1n)

  const results: bigint[] = Array.from({ length: maxLength + 1 }, () => 0n)
  for (let step = 2; step <= maxLength; step++) {
    const next = new Map<number, bigint>()
    let closedSum = 0n
    for (const [key, count] of current.entries()) {
      const last = key % numDirections
      let rem = (key - last) / numDirections
      const w = (rem % 25) - 12
      rem = (rem - (w + 12)) / 25
      const z = (rem % 25) - 12
      rem = (rem - (z + 12)) / 25
      const y = (rem % 25) - 12
      const x = (rem - (y + 12)) / 25 - 12
      const forbid = negate(last)
      const remainAfter = maxLength - step

      for (let d = 0; d < numDirections; d++) {
        if (d === forbid) continue
        const vec = directions[d]!
        const nx = x + vec[0]
        const ny = y + vec[1]
        const nz = z + vec[2]
        const nw = w + vec[3]
        if (nx === 0 && ny === 0 && nz === 0 && nw === 0 && d !== negate(0)) {
          closedSum += count
        }
        const l1 = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) + Math.abs(nw)
        if (l1 <= 2 * remainAfter) {
          const nkey = encodeState(nx, ny, nz, nw, d)
          next.set(nkey, (next.get(nkey) ?? 0n) + count)
        }
      }
    }
    results[step] = closedSum * BigInt(numDirections)
    current = next
  }
  return results
}

export function auditD4GeometryH23AndDpTs(): GeometryCrossCheckResult {
  const roots = buildD4RootsTs()
  const dot = (a: readonly number[], b: readonly number[]): number =>
    a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!

  let trianglesPerLink = 0
  for (let i = 0; i < roots.length; i++) {
    let count = 0
    for (let j = 0; j < roots.length; j++) {
      if (dot(roots[i]!, roots[j]!) === 1) count++
    }
    if (i === 0) trianglesPerLink = count
    else if (count !== trianglesPerLink) {
      throw new Error(`Non-uniform triangle count per link at root ${i}`)
    }
  }

  let h23CrossingRootCount = 0
  let h23CrossingTriangles = 0
  let h23SelfReflectedTriangles = 0
  for (let i = 0; i < roots.length; i++) {
    const r = roots[i]!
    const gap = r[2] - r[3]
    if (Math.abs(gap) === 2) {
      h23CrossingRootCount++
      for (let j = 0; j < roots.length; j++) {
        const s = roots[j]!
        if (dot(r, s) === 1) {
          h23CrossingTriangles++
          const apexGap = s[2] - s[3]
          if (2 * apexGap === gap) {
            h23SelfReflectedTriangles++
          }
        }
      }
    }
  }

  const z4Dirs: [number, number, number, number][] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [-1, 0, 0, 0],
    [0, -1, 0, 0],
    [0, 0, -1, 0],
    [0, 0, 0, -1],
  ]

  const d4DpClosedCounts = dpCountClosedNonBacktrackingTs(roots, 8)
  const z4DpClosedCounts = dpCountClosedNonBacktrackingTs(z4Dirs, 8)

  return {
    rootCount: roots.length,
    trianglesPerLink,
    h23CrossingRootCount,
    h23CrossingTriangles,
    h23SelfReflectedTriangles,
    d4DpClosedCounts,
    z4DpClosedCounts,
  }
}

interface CpxNum {
  readonly re: number
  readonly im: number
}

const cAdd = (a: CpxNum, b: CpxNum): CpxNum => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: CpxNum, b: CpxNum): CpxNum => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: CpxNum, b: CpxNum): CpxNum => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
const cConj = (a: CpxNum): CpxNum => ({ re: a.re, im: -a.im })
const cAbs = (a: CpxNum): number => Math.hypot(a.re, a.im)

function mat3MulC(a: CpxNum[][], b: CpxNum[][]): CpxNum[][] {
  return Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => {
      let acc: CpxNum = { re: 0, im: 0 }
      for (let k = 0; k < 3; k++) acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      return acc
    }),
  )
}

function mat3TraceC(a: CpxNum[][]): CpxNum {
  return cAdd(cAdd(a[0]![0]!, a[1]![1]!), a[2]![2]!)
}

function mat3DetC(a: CpxNum[][]): CpxNum {
  const m0 = cSub(cMul(a[1]![1]!, a[2]![2]!), cMul(a[1]![2]!, a[2]![1]!))
  const m1 = cSub(cMul(a[1]![0]!, a[2]![2]!), cMul(a[1]![2]!, a[2]![0]!))
  const m2 = cSub(cMul(a[1]![0]!, a[2]![1]!), cMul(a[1]![1]!, a[2]![0]!))
  return cAdd(cSub(cMul(a[0]![0]!, m0), cMul(a[0]![1]!, m1)), cMul(a[0]![2]!, m2))
}

function makeDeterministicSplitMix64(seed: bigint): () => number {
  let state = seed & 0xffff_ffff_ffff_ffffn
  return () => {
    state = (state + 0x9e37_79b9_7f4a_7c15n) & 0xffff_ffff_ffff_ffffn
    let z = state
    z = ((z ^ (z >> 30n)) * 0xbf58_476d_1ce4_e5b9n) & 0xffff_ffff_ffff_ffffn
    z = ((z ^ (z >> 27n)) * 0x94d0_49bb_1331_11ebn) & 0xffff_ffff_ffff_ffffn
    z = z ^ (z >> 31n)
    return Number(z >> 11n) / 9007199254740992
  }
}

function randomDeterministicSu3(nextUniform: () => number): CpxNum[][] {
  // Build a generic 3x3 complex matrix and Gram-Schmidt project onto SU(3)
  const cols: CpxNum[][] = Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => ({
      re: 2 * nextUniform() - 1,
      im: 2 * nextUniform() - 1,
    })),
  )
  const dotCol = (u: CpxNum[], v: CpxNum[]): CpxNum => {
    let acc: CpxNum = { re: 0, im: 0 }
    for (let i = 0; i < 3; i++) acc = cAdd(acc, cMul(cConj(u[i]!), v[i]!))
    return acc
  }
  const normCol = (u: CpxNum[]): number => Math.sqrt(dotCol(u, u).re)
  const scaleCol = (u: CpxNum[], s: number): CpxNum[] => u.map((z) => ({ re: z.re * s, im: z.im * s }))

  const c0 = scaleCol(cols[0]!, 1 / normCol(cols[0]!))
  const p10 = dotCol(c0, cols[1]!)
  const raw1 = cols[1]!.map((z, i) => cSub(z, cMul(p10, c0[i]!)))
  const c1 = scaleCol(raw1, 1 / normCol(raw1))
  // Third column as exact complex cross-product conj(c0 x c1) -> guarantees det = +1!
  const c2: CpxNum[] = [
    cConj(cSub(cMul(c0[1]!, c1[2]!), cMul(c0[2]!, c1[1]!))),
    cConj(cSub(cMul(c0[2]!, c1[0]!), cMul(c0[0]!, c1[2]!))),
    cConj(cSub(cMul(c0[0]!, c1[1]!), cMul(c0[1]!, c1[0]!))),
  ]
  return [
    [c0[0]!, c1[0]!, c2[0]!],
    [c0[1]!, c1[1]!, c2[1]!],
    [c0[2]!, c1[2]!, c2[2]!],
  ]
}

export interface Su3CayleyHamiltonAudit {
  readonly samples: number
  readonly maxDetError: number
  readonly maxCayleyHamiltonError: number
  readonly maxRealTraceCharacterError: number
}

export function auditSu3CayleyHamiltonTs(sampleCount = 64): Su3CayleyHamiltonAudit {
  const nextUniform = makeDeterministicSplitMix64(0x5030_c471_1e70_0001n)
  let maxDetError = 0
  let maxCayleyHamiltonError = 0
  let maxRealTraceCharacterError = 0

  for (let s = 0; s < sampleCount; s++) {
    const u = randomDeterministicSu3(nextUniform)
    const det = mat3DetC(u)
    const detErr = Math.hypot(det.re - 1, det.im)
    if (detErr > maxDetError) maxDetError = detErr

    const u2 = mat3MulC(u, u)
    const u3 = mat3MulC(u2, u)
    const tr1 = mat3TraceC(u)
    const tr1Dag = cConj(tr1)
    const tr2 = mat3TraceC(u2)
    const tr3 = mat3TraceC(u3)

    // Tr(U^3) - Tr(U) Tr(U^2) + Tr(U^dag) Tr(U) - 3 = 0
    const ch = cSub(cAdd(cSub(tr3, cMul(tr1, tr2)), cMul(tr1Dag, tr1)), { re: 3, im: 0 })
    const chErr = cAbs(ch)
    if (chErr > maxCayleyHamiltonError) maxCayleyHamiltonError = chErr

    // Re((Tr(U)/3)^2) = (1/3) Re(Tr(U^2)/3) + (2/3) Re(Tr(U)/3)
    const w1: CpxNum = { re: tr1.re / 3, im: tr1.im / 3 }
    const w2: CpxNum = { re: tr2.re / 3, im: tr2.im / 3 }
    const lhs = cMul(w1, w1).re
    const rhs = (1 / 3) * w2.re + (2 / 3) * w1.re
    const charErr = Math.abs(lhs - rhs)
    if (charErr > maxRealTraceCharacterError) maxRealTraceCharacterError = charErr
  }

  return {
    samples: sampleCount,
    maxDetError,
    maxCayleyHamiltonError,
    maxRealTraceCharacterError,
  }
}

export function computeSu2PlaquetteSdResidualTs(beta: number, mc: Su2MonteCarloMeasurement): number {
  const tPlus = mc.w_p2 + 3 * mc.w6_a + 3 * mc.w6_b + mc.w6_rhomb
  const tMinus = 1 + 3 * mc.w4_a + 3 * mc.w4_b + mc.w4_rhomb
  return 0.75 * mc.u_p_mean + (beta / 8) * (tPlus - tMinus)
}

export function evaluateCreutzRatio22Ts(w11: number, w12: number, w22: number): number {
  return -Math.log((w22 * w11) / (w12 * w12))
}

export function evaluateContinuumScopeCountermodelTs(
  epsilon: number,
  t: number,
): { readonly correlator: number; readonly expDecay: number; readonly absDiff: number } {
  const expDecay = Math.exp(-t)
  const correlator = (1 - epsilon) * expDecay + epsilon
  return { correlator, expDecay, absDiff: Math.abs(correlator - expDecay) }
}

// ============================================================================
// SECTION 4: DETERMINISTIC COMPILED-RUST RUNNER
// ============================================================================

export function locateOrBuildHighOrderRustBinary(): string {
  const envTarget = process.env.CARGO_TARGET_DIR
  const candidates: string[] = []
  if (envTarget) {
    candidates.push(resolve(envTarget, 'release/d4-high-order-loop-bootstrap-rust'))
  }
  candidates.push(resolve(REPO_ROOT, 'target/release/d4-high-order-loop-bootstrap-rust'))
  // When executing inside a sibling git worktree under deck/vibe.worktree/research/<branch>,
  // check the sibling main repository target cache without hardcoding user-specific paths.
  candidates.push(resolve(REPO_ROOT, '../../../vibe/target/release/d4-high-order-loop-bootstrap-rust'))

  for (const path of candidates) {
    if (existsSync(path)) {
      return path
    }
  }

  execFileSync(
    'cargo',
    [
      'build',
      '--release',
      '--manifest-path',
      resolve(REPO_ROOT, 'Cargo.toml'),
      '-p',
      'd4-high-order-loop-bootstrap-rust',
    ],
    { stdio: 'pipe' },
  )
  const built = resolve(REPO_ROOT, 'target/release/d4-high-order-loop-bootstrap-rust')
  if (!existsSync(built)) {
    throw new Error(`Compiled binary missing after cargo build: ${built}`)
  }
  return built
}

export function runHighOrderBootstrapRust(options: {
  readonly mode: 'full' | 'smoke'
  readonly outputJsonPath?: string
  readonly reuseExistingJson?: boolean
}): HighOrderBootstrapPayload {
  const outPath =
    options.outputJsonPath ??
    resolve(REPO_ROOT, `tmp/d4-high-order-loop-bootstrap-${options.mode}.json`)
  mkdirSync(dirname(outPath), { recursive: true })

  if (!options.reuseExistingJson || !existsSync(outPath)) {
    const binary = locateOrBuildHighOrderRustBinary()
    execFileSync(binary, ['--mode', options.mode, '--output', outPath], {
      stdio: 'pipe',
      maxBuffer: 64 * 1024 * 1024,
    })
  }
  const raw = readFileSync(outPath, 'utf8')
  return JSON.parse(raw) as HighOrderBootstrapPayload
}

// ============================================================================
// SECTION 5: BOX BOUND VECTORS FOR SPARSE LEAN CERTIFICATES
// ============================================================================

export function buildSymmetricBoxNum2(dimension: number): {
  readonly lowerNum2: number[]
  readonly upperNum2: number[]
} {
  return {
    lowerNum2: Array.from({ length: dimension }, () => -2),
    upperNum2: Array.from({ length: dimension }, () => 2),
  }
}

export function buildSu3HighOrderBoxNum2(dimension: number): {
  readonly lowerNum2: number[]
  readonly upperNum2: number[]
} {
  const lowerNum2 = Array.from({ length: dimension }, (_, i) => {
    if (i === 0 || i === 9) return 0
    if (i === 10 || i === 17 || i === 18 || i === 19) return -2
    return -1
  })
  const upperNum2 = Array.from({ length: dimension }, () => 2)
  return { lowerNum2, upperNum2 }
}
