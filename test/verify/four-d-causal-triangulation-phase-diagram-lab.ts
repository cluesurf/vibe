#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verification lab for:
//   - code/compute/physics/four-d-causal-triangulation-phase-diagram-rust/
//   - code/proof/Vibe/FourDCausalTriangulationPhaseDiagram.lean
//
// Zero Math.random(), zero wall-clock timestamps on stdout (bit-identical across runs).

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { parseLeanDeclarations, scanStaticVacuity } from '../../task/check-lean-refuto'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

// ================================================================================================
// PAYLOAD INTERFACES (EXACT RUST SCHEMA)
// ================================================================================================

interface ManifoldAudit {
  passed: boolean
  n0: number
  n1_sl: number
  n1_tl: number
  n2_sl: number
  n2_tl: number
  n3_sl: number
  n3_tl: number
  n41: number
  n32: number
  n4: number
  euler_4d: number
  dehn_sommerville_all_five_exact: boolean
  incremental_drift_zero: boolean
  all_3faces_degree_two: boolean
  neighbor_links_symmetric: boolean
  zero_duplicate_simplices: boolean
  all_spatial_slices_closed_s3_chi_zero: boolean
  min_slice_n3: number
  max_slice_n3: number
  sum_tri_deg_sq: number
}

interface MicroReversibilityCheck {
  move_pair: string
  exact_canonical_restore: boolean
}

interface PartitionSumCheckResult {
  channel: string
  num_excited_states: number
  exact_mean: number
  mc_mean: number
  mc_se: number
  z_score: number
  passed: boolean
}

interface Estimate {
  mean: number
  se: number
  tau_int: number
}

interface MoveAcceptanceRates {
  m28: number
  m82: number
  m46: number
  m64: number
  m24: number
  m42: number
  m33: number
  m44: number
}

interface PhaseGridPoint {
  kappa_0: number
  delta: number
  lambda_r2: number
  seed_label: string
  start_kind: string
  t_slices: number
  n41_target: number
  kappa_4_frozen: number
  mean_n41: number
  mean_n4: number
  o1: Estimate
  o2: Estimate
  o3: Estimate
  o4: Estimate
  max_slice_frac: Estimate
  acceptance_rates: MoveAcceptanceRates
  phase: string
  post_run_manifold_audit_passed: boolean
}

interface HysteresisPair {
  boundary_label: string
  kappa_0: number
  delta: number
  cold_start: PhaseGridPoint
  hot_start: PhaseGridPoint
  delta_o1_sigma: number
  delta_o3_sigma: number
  delta_o4_sigma: number
}

interface SpectralPoint {
  sigma: number
  p_return: number
  ds: number
  ds_se: number
}

interface SpectralDimensionSummary {
  label: string
  num_configs: number
  origins_per_config: number
  sigma_max: number
  ds_uv_mean: number
  ds_uv_se: number
  ds_ir_mean: number
  ds_ir_se: number
  ds_peak: number
  sigma_at_peak: number
  fit_a: number
  fit_b: number
  fit_c: number
  fit_rms_residual: number
  curve_sampled: SpectralPoint[]
}

interface VolumeProfileAndCovariance {
  num_configs: number
  t_slices: number
  mean_profile: number[]
  se_profile: number[]
  fit_profile: number[]
  fit_v_stalk: number
  fit_amplitude: number
  fit_t0: number
  fit_s0: number
  fit_r_squared: number
  fit_rms_residual: number
  top_covariance_eigenvalues: number[]
  minisuperspace_leading_mode_overlap: number
  minisuperspace_top3_subspace_overlap: number
  effective_kinetic_stiffness_gamma: number
}

interface FluctuationStats {
  mean: number
  mean_se: number
  susceptibility: number
  susceptibility_se: number
  binder_b4: number
  binder_b4_se: number
  tau_int: number
}

interface FssCouplingPoint {
  coupling_value: number
  kappa_4_frozen: number
  mean_n41: number
  o1_stats: FluctuationStats
  o2_stats: FluctuationStats
  o3_stats: FluctuationStats
  o4_stats: FluctuationStats
  phase: string
}

interface FssVolumeSlice {
  volume_n41_target: number
  sweep_points: FssCouplingPoint[]
  peak_coupling: number
  peak_is_interior: boolean
  chi_max: number
  chi_max_se: number
  binder_min: number
  binder_min_se: number
}

interface LinearFit {
  slope: number
  slope_se: number
  intercept: number
  r_squared: number
}

interface FssTransitionSummary {
  transition_label: string
  seed_label: string
  scanned_parameter: string
  fixed_parameter: string
  primary_observable: string
  volumes: FssVolumeSlice[]
  chi_scaling_fit_log_v: LinearFit
  binder_extrapolation_inv_v: LinearFit
  binder_min_largest_volume: number
  binder_min_largest_volume_se: number
  order_classification: string
}

interface PhaseDiagramPayload {
  crate_name: string
  mode: string
  master_seed: number
  pillar1_manifold_and_detailed_balance: {
    seed_24_cell_audit: ManifoldAudit
    seed_16_cell_audit: ManifoldAudit
    micro_reversibility_all_five_pairs_exact: boolean
    micro_reversibility_details: MicroReversibilityCheck[]
    mixed_chain_attempted_moves: number
    mixed_chain_post_audit: ManifoldAudit
    exact_boltzmann_checks: PartitionSumCheckResult[]
    all_boltzmann_checks_passed: boolean
  }
  pillar2_phase_diagram_and_universality: {
    phase_grid: PhaseGridPoint[]
    phases_observed: string[]
    hysteresis_checks: HysteresisPair[]
    seed_independence_24cell_vs_16cell: PhaseGridPoint[]
    curvature_squared_universality_probe: PhaseGridPoint[]
  }
  pillar3_spectral_dimension_and_s4_profile: {
    spectral_phase_c: SpectralDimensionSummary
    spectral_phase_a: SpectralDimensionSummary
    spectral_phase_b: SpectralDimensionSummary
    spectral_phase_cb: SpectralDimensionSummary
    spectral_flat_d4_control: SpectralDimensionSummary
    phase_c_s4_profile_and_covariance: VolumeProfileAndCovariance
  }
  pillar4_finite_size_scaling_and_binder: {
    transition_c_to_a: FssTransitionSummary
    transition_c_to_cb_and_b: FssTransitionSummary
  }
}

// ================================================================================================
// INDEPENDENT MATHEMATICAL RECOMPUTATION HELPERS (ZERO SHARED CODE WITH RUST)
// ================================================================================================

interface SimplicialCounts4D {
  readonly n0: number
  readonly n1Sl: number
  readonly n1Tl: number
  readonly n2Sl: number
  readonly n2Tl: number
  readonly n3Sl: number
  readonly n3Tl: number
  readonly n41: number
  readonly n32: number
}

interface SpatialSliceCounts3D {
  readonly vertices: number
  readonly edges: number
  readonly faces: number
  readonly tetrahedra: number
}

const ERGODIC_MOVE_DELTAS: Readonly<Record<string, SimplicialCounts4D>> = {
  move28: { n0: 1, n1Sl: 4, n1Tl: 2, n2Sl: 6, n2Tl: 8, n3Sl: 3, n3Tl: 12, n41: 6, n32: 0 },
  move46: { n0: 0, n1Sl: 1, n1Tl: 0, n2Sl: 2, n2Tl: 2, n3Sl: 1, n3Tl: 4, n41: 2, n32: 0 },
  move24: { n0: 0, n1Sl: 0, n1Tl: 1, n2Sl: 0, n2Tl: 4, n3Sl: 0, n3Tl: 5, n41: 0, n32: 2 },
  move33: { n0: 0, n1Sl: 0, n1Tl: 0, n2Sl: 0, n2Tl: 0, n3Sl: 0, n3Tl: 0, n41: 0, n32: 0 },
  move44: { n0: 0, n1Sl: 0, n1Tl: 0, n2Sl: 0, n2Tl: 0, n3Sl: 0, n3Tl: 0, n41: 0, n32: 0 },
}

function satisfiesAllSixCausalClosure(c: SimplicialCounts4D): boolean {
  return (
    2 * c.n3Sl === c.n41 &&
    2 * c.n3Tl === 4 * c.n41 + 5 * c.n32 &&
    c.n2Sl === c.n41 &&
    c.n2Tl === 2 * c.n0 + c.n41 + 2 * c.n32 &&
    2 * c.n1Sl === 2 * c.n0 + c.n41 &&
    2 * c.n1Tl === 4 * c.n0 + c.n32
  )
}

function alternatingEuler4D(c: SimplicialCounts4D): number {
  return c.n0 - (c.n1Sl + c.n1Tl) + (c.n2Sl + c.n2Tl) - (c.n3Sl + c.n3Tl) + (c.n41 + c.n32)
}

function shiftCounts(base: SimplicialCounts4D, delta: SimplicialCounts4D, scale: number): SimplicialCounts4D {
  return {
    n0: base.n0 + scale * delta.n0,
    n1Sl: base.n1Sl + scale * delta.n1Sl,
    n1Tl: base.n1Tl + scale * delta.n1Tl,
    n2Sl: base.n2Sl + scale * delta.n2Sl,
    n2Tl: base.n2Tl + scale * delta.n2Tl,
    n3Sl: base.n3Sl + scale * delta.n3Sl,
    n3Tl: base.n3Tl + scale * delta.n3Tl,
    n41: base.n41 + scale * delta.n41,
    n32: base.n32 + scale * delta.n32,
  }
}

function causalPrismLift(spatial: SpatialSliceCounts3D, tSlices: number): SimplicialCounts4D {
  return {
    n0: spatial.vertices * tSlices,
    n1Sl: spatial.edges * tSlices,
    n1Tl: (spatial.vertices + spatial.edges) * tSlices,
    n2Sl: spatial.faces * tSlices,
    n2Tl: (2 * spatial.edges + 2 * spatial.faces) * tSlices,
    n3Sl: spatial.tetrahedra * tSlices,
    n3Tl: (3 * spatial.faces + 3 * spatial.tetrahedra) * tSlices,
    n41: 2 * spatial.tetrahedra * tSlices,
    n32: 2 * spatial.tetrahedra * tSlices,
  }
}

/** Exact Gaussian elimination determinant with partial pivoting for a dense N x N matrix. */
function determinantDense(rows: readonly (readonly number[])[]): number {
  const dimension = rows.length
  const work: number[][] = rows.map(r => [...r])
  let sign = 1
  for (let col = 0; col < dimension; col++) {
    let pivotRow = col
    let bestAbs = Math.abs(work[col]![col]!)
    for (let row = col + 1; row < dimension; row++) {
      const candidate = Math.abs(work[row]![col]!)
      if (candidate > bestAbs) {
        bestAbs = candidate
        pivotRow = row
      }
    }
    if (bestAbs < 1e-15) return 0
    if (pivotRow !== col) {
      const tmp = work[col]!
      work[col] = work[pivotRow]!
      work[pivotRow] = tmp
      sign = -sign
    }
    const pivotVal = work[col]![col]!
    for (let row = col + 1; row < dimension; row++) {
      const factor = work[row]![col]! / pivotVal
      for (let k = col; k < dimension; k++) {
        work[row]![k] = work[row]![k]! - factor * work[col]![k]!
      }
    }
  }
  let det = sign
  for (let i = 0; i < dimension; i++) {
    det *= work[i]![i]!
  }
  return det
}

function buildCayleyMenger41(alpha: number): number[][] {
  const mat: number[][] = []
  for (let i = 0; i < 6; i++) {
    const row: number[] = []
    for (let j = 0; j < 6; j++) {
      if (i === 0 && j === 0) row.push(0)
      else if (i === 0 || j === 0) row.push(1)
      else if (i === j) row.push(0)
      else if (i === 5 || j === 5) row.push(alpha)
      else row.push(1)
    }
    mat.push(row)
  }
  return mat
}

function buildCayleyMenger32(alpha: number): number[][] {
  const mat: number[][] = []
  for (let i = 0; i < 6; i++) {
    const row: number[] = []
    for (let j = 0; j < 6; j++) {
      if (i === 0 && j === 0) row.push(0)
      else if (i === 0 || j === 0) row.push(1)
      else if (i === j) row.push(0)
      else if ((i <= 3 && j >= 4) || (i >= 4 && j <= 3)) row.push(alpha)
      else row.push(1)
    }
    mat.push(row)
  }
  return mat
}

/** Independently constructs the triangulated 24-cell S^3 spatial complex from its 24 integer vertices. */
function buildAndAuditSpatial24Cell(): SpatialSliceCounts3D {
  const verts: Array<readonly [number, number, number, number]> = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          verts.push(v)
        }
      }
    }
  }
  const duals: Array<readonly [number, number, number, number]> = []
  for (let k = 0; k < 4; k++) {
    for (const s of [-2, 2]) {
      const d: [number, number, number, number] = [0, 0, 0, 0]
      d[k] = s
      duals.push(d)
    }
  }
  for (const s0 of [-1, 1]) {
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        for (const s3 of [-1, 1]) {
          duals.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const dot4 = (
    a: readonly [number, number, number, number],
    b: readonly [number, number, number, number],
  ): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

  const tets: Array<readonly [number, number, number, number]> = []
  const usedDiagonals = new Set<string>()
  for (const dual of duals) {
    const oct: number[] = []
    for (let idx = 0; idx < verts.length; idx++) {
      if (dot4(verts[idx]!, dual) === 2) oct.push(idx)
    }
    if (oct.length !== 6) {
      throw new Error(`gate_indep_24cell_octahedron: expected 6 vertices per facet, got ${oct.length}`)
    }
    const paired = new Array<boolean>(6).fill(false)
    const pairs: Array<[number, number]> = []
    for (let i = 0; i < 6; i++) {
      if (paired[i]) continue
      let partner = -1
      for (let j = i + 1; j < 6; j++) {
        if (!paired[j] && dot4(verts[oct[i]!]!, verts[oct[j]!]!) === 0) {
          partner = j
          break
        }
      }
      if (partner < 0) throw new Error('gate_indep_24cell_pair: missing opposite vertex')
      paired[i] = true
      paired[partner] = true
      const a = oct[i]!
      const b = oct[partner]!
      pairs.push(a < b ? [a, b] : [b, a])
    }
    pairs.sort((x, y) => (x[0] !== y[0] ? x[0] - y[0] : x[1] - y[1]))
    const [p, q] = pairs[0]!
    const diagKey = `${p},${q}`
    if (usedDiagonals.has(diagKey)) {
      throw new Error(`gate_indep_24cell_diagonal_collision: ${diagKey}`)
    }
    usedDiagonals.add(diagKey)
    const [c0, c2] = pairs[1]!
    const [c1, c3] = pairs[2]!
    const equator = [c0, c1, c2, c3]
    for (let k = 0; k < 4; k++) {
      const tet = [p, q, equator[k]!, equator[(k + 1) % 4]!].sort((x, y) => x - y)
      tets.push([tet[0]!, tet[1]!, tet[2]!, tet[3]!])
    }
  }
  return auditSpatial3SphereComplex(verts.length, tets, '24cell')
}

/** Independently constructs the 16-cell (4D cross-polytope) S^3 spatial complex. */
function buildAndAuditSpatial16Cell(): SpatialSliceCounts3D {
  const tets: Array<readonly [number, number, number, number]> = []
  for (let b0 = 0; b0 < 2; b0++) {
    for (let b1 = 0; b1 < 2; b1++) {
      for (let b2 = 0; b2 < 2; b2++) {
        for (let b3 = 0; b3 < 2; b3++) {
          tets.push([b0, 2 + b1, 4 + b2, 6 + b3])
        }
      }
    }
  }
  return auditSpatial3SphereComplex(8, tets, '16cell')
}

function auditSpatial3SphereComplex(
  numVertices: number,
  tets: readonly (readonly [number, number, number, number])[],
  label: string,
): SpatialSliceCounts3D {
  const edgeSet = new Set<string>()
  const faceCounts = new Map<string, number>()
  const edgePairs: ReadonlyArray<readonly [number, number]> = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  for (const tet of tets) {
    for (const [i, j] of edgePairs) {
      const a = tet[i]!
      const b = tet[j]!
      edgeSet.add(a < b ? `${a},${b}` : `${b},${a}`)
    }
    for (let skip = 0; skip < 4; skip++) {
      const tri: number[] = []
      for (let k = 0; k < 4; k++) {
        if (k !== skip) tri.push(tet[k]!)
      }
      tri.sort((x, y) => x - y)
      const key = `${tri[0]},${tri[1]},${tri[2]}`
      faceCounts.set(key, (faceCounts.get(key) ?? 0) + 1)
    }
  }
  for (const [fKey, deg] of faceCounts) {
    if (deg !== 2) {
      throw new Error(`gate_indep_${label}_face_deg: face ${fKey} has degree ${deg}`)
    }
  }
  // Check every vertex link is a closed connected S^2 (chi = 2).
  for (let v = 0; v < numVertices; v++) {
    const linkVerts = new Set<number>()
    const linkEdges = new Map<string, number[]>()
    const linkTris: Array<readonly [number, number, number]> = []
    for (const tet of tets) {
      const pos = tet.indexOf(v)
      if (pos < 0) continue
      const tri: number[] = []
      for (let k = 0; k < 4; k++) {
        if (k !== pos) tri.push(tet[k]!)
      }
      tri.sort((x, y) => x - y)
      const triIdx = linkTris.length
      linkTris.push([tri[0]!, tri[1]!, tri[2]!])
      for (const u of tri) linkVerts.add(u)
      for (const [a, b] of [
        [0, 1],
        [0, 2],
        [1, 2],
      ] as const) {
        const key = `${tri[a]},${tri[b]}`
        const list = linkEdges.get(key)
        if (list) list.push(triIdx)
        else linkEdges.set(key, [triIdx])
      }
    }
    for (const [, adj] of linkEdges) {
      if (adj.length !== 2) {
        throw new Error(`gate_indep_${label}_link_manifold: vertex ${v} link non-manifold`)
      }
    }
    const chiLink = linkVerts.size - linkEdges.size + linkTris.length
    if (chiLink !== 2) {
      throw new Error(`gate_indep_${label}_link_s2: vertex ${v} chi=${chiLink} != 2`)
    }
    const visited = new Array<boolean>(linkTris.length).fill(false)
    const queue: number[] = [0]
    visited[0] = true
    let seen = 0
    while (queue.length > 0) {
      const cur = queue.shift()!
      seen += 1
      const tri = linkTris[cur]!
      for (const [a, b] of [
        [0, 1],
        [0, 2],
        [1, 2],
      ] as const) {
        const key = `${tri[a]},${tri[b]}`
        for (const nbr of linkEdges.get(key)!) {
          if (!visited[nbr]) {
            visited[nbr] = true
            queue.push(nbr)
          }
        }
      }
    }
    if (seen !== linkTris.length) {
      throw new Error(`gate_indep_${label}_link_connected: vertex ${v} link disconnected`)
    }
  }
  return {
    vertices: numVertices,
    edges: edgeSet.size,
    faces: faceCounts.size,
    tetrahedra: tets.length,
  }
}

/**
 * Exact Fourier-space return probability P(sigma) for the alpha = 0.5 lazy random walk on the
 * static flat periodic D_4 4-torus (even-sum sublattice of Z_L^4, N = L^4 / 2 sites, 24 neighbors).
 * Zero shared code with Rust's real-space diffusion solver; agrees to ~1e-15.
 */
function exactFlatD4TorusReturnProbability(sideL: number, sigmaMax: number): number[] {
  const halfL = sideL / 2
  const distinctCos: number[] = []
  const distinctMult: number[] = []
  for (let k = 0; k <= halfL; k++) {
    distinctCos.push(Math.cos((2 * Math.PI * k) / sideL))
    distinctMult.push(k === 0 || k === halfL ? 1 : 2)
  }
  const m = distinctCos.length
  const totalGrid = sideL * sideL * sideL * sideL

  // Enumerate symmetry-reduced unordered 4-tuples (i0 <= i1 <= i2 <= i3) with exact multinomial weight.
  const eigenvalues: number[] = []
  const weights: number[] = []
  const permCount = (a: number, b: number, c: number, d: number): number => {
    const counts = new Map<number, number>()
    for (const v of [a, b, c, d]) counts.set(v, (counts.get(v) ?? 0) + 1)
    let denom = 1
    for (const cnt of counts.values()) {
      for (let f = 2; f <= cnt; f++) denom *= f
    }
    return 24 / denom
  }

  for (let i0 = 0; i0 < m; i0++) {
    const c0 = distinctCos[i0]!
    const w0 = distinctMult[i0]!
    for (let i1 = i0; i1 < m; i1++) {
      const c1 = distinctCos[i1]!
      const w1 = w0 * distinctMult[i1]!
      for (let i2 = i1; i2 < m; i2++) {
        const c2 = distinctCos[i2]!
        const w2 = w1 * distinctMult[i2]!
        for (let i3 = i2; i3 < m; i3++) {
          const c3 = distinctCos[i3]!
          const w = w2 * distinctMult[i3]! * permCount(i0, i1, i2, i3)
          const pairSum = c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3
          const lambda = 0.5 + (0.5 / 24.0) * (4.0 * pairSum)
          eigenvalues.push(lambda)
          weights.push(w / totalGrid)
        }
      }
    }
  }

  const numModes = eigenvalues.length
  const powers = new Float64Array(numModes)
  powers.fill(1.0)
  const pReturn: number[] = new Array<number>(sigmaMax + 1)
  pReturn[0] = 1.0
  for (let sigma = 1; sigma <= sigmaMax; sigma++) {
    let sum = 0.0
    for (let idx = 0; idx < numModes; idx++) {
      const nextPow = powers[idx]! * eigenvalues[idx]!
      powers[idx] = nextPow
      sum += weights[idx]! * nextPow
    }
    pReturn[sigma] = sum
  }
  return pReturn
}

function spectralDimensionAt(pMinus: number, pPlus: number, sigma: number): number {
  return (-2.0 * (Math.log(pPlus) - Math.log(pMinus))) / (Math.log(sigma + 1) - Math.log(sigma - 1))
}

function classifyCdtPhase(
  o1: number,
  o2: number,
  o3: number,
  o4: number,
  maxSliceFrac: number,
  tSlices: number,
): string {
  const uniformSlice = 1.0 / Math.max(tSlices, 1)
  if (maxSliceFrac > Math.max(0.55, 3.5 * uniformSlice) && o4 > 0.22 && o2 < 0.50) {
    return 'B'
  }
  if (o1 > 0.130 && o2 < 0.38) {
    return 'A'
  }
  if (
    o4 > 0.095 ||
    (maxSliceFrac > Math.max(0.25, 2.2 * uniformSlice) && o2 >= 0.45) ||
    (o3 > 0.003 && o2 >= 0.50)
  ) {
    return 'C_b'
  }
  return 'C'
}

function evaluateS4Profile(
  t: number,
  tSlices: number,
  vStalk: number,
  amplitude: number,
  t0: number,
  s0: number,
): number {
  let dt = (((t - t0) % tSlices) + tSlices) % tSlices
  if (dt > 0.5 * tSlices) dt -= tSlices
  const arg = dt / s0
  if (Math.abs(arg) < 0.5 * Math.PI) {
    const c = Math.cos(arg)
    return vStalk + amplitude * c * c * c
  }
  return vStalk
}

/** Independent dense symmetric Jacobi eigensolver returning sorted eigenvalues (ascending). */
function symmetricEigenvaluesAscending(matInput: readonly number[], dimension: number): number[] {
  const mat = Float64Array.from(matInput)
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < dimension; p++) {
      for (let q = p + 1; q < dimension; q++) {
        maxOff = Math.max(maxOff, Math.abs(mat[p * dimension + q]!))
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < dimension; p++) {
      for (let q = p + 1; q < dimension; q++) {
        const apq = mat[p * dimension + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = mat[p * dimension + p]!
        const aqq = mat[q * dimension + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        mat[p * dimension + p] = app - t * apq
        mat[q * dimension + q] = aqq + t * apq
        mat[p * dimension + q] = 0
        mat[q * dimension + p] = 0
        for (let r = 0; r < dimension; r++) {
          if (r !== p && r !== q) {
            const arp = mat[r * dimension + p]!
            const arq = mat[r * dimension + q]!
            const np = c * arp - s * arq
            const nq = s * arp + c * arq
            mat[r * dimension + p] = np
            mat[p * dimension + r] = np
            mat[r * dimension + q] = nq
            mat[q * dimension + r] = nq
          }
        }
      }
    }
  }
  const vals: number[] = []
  for (let i = 0; i < dimension; i++) vals.push(mat[i * dimension + i]!)
  vals.sort((a, b) => a - b)
  return vals
}

/** Independently constructs the projected discrete minisuperspace kinetic operator P K P and returns its smallest positive eigenvalue. */
function recomputeProjectedMinisuperspaceKineticMinEigenvalue(meanProfile: readonly number[]): number {
  const t = meanProfile.length
  const kOp = new Float64Array(t * t)
  for (let i = 0; i < t; i++) {
    const j = (i + 1) % t
    const w = 2.0 / Math.max(meanProfile[i]! + meanProfile[j]!, 1.0)
    kOp[i * t + i] = kOp[i * t + i]! + w
    kOp[j * t + j] = kOp[j * t + j]! + w
    kOp[i * t + j] = kOp[i * t + j]! - w
    kOp[j * t + i] = kOp[j * t + i]! - w
  }
  const invSqrtT = 1.0 / Math.sqrt(t)
  const u0 = new Float64Array(t).fill(invSqrtT)
  const u1 = new Float64Array(t)
  for (let i = 0; i < t; i++) {
    const prev = (i + t - 1) % t
    const next = (i + 1) % t
    u1[i] = 0.5 * (meanProfile[next]! - meanProfile[prev]!)
  }
  let dot01 = 0
  for (let i = 0; i < t; i++) dot01 += u1[i]! * u0[i]!
  for (let i = 0; i < t; i++) u1[i] = u1[i]! - dot01 * u0[i]!
  let u1Norm = 0
  for (let i = 0; i < t; i++) u1Norm += u1[i]! * u1[i]!
  u1Norm = Math.sqrt(u1Norm)

  const proj = new Float64Array(t * t)
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < t; j++) {
      let val = (i === j ? 1.0 : 0.0) - u0[i]! * u0[j]!
      if (u1Norm > 1e-12) {
        val -= (u1[i]! / u1Norm) * (u1[j]! / u1Norm)
      }
      proj[i * t + j] = val
    }
  }
  const pk = new Float64Array(t * t)
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < t; j++) {
      let s = 0
      for (let k = 0; k < t; k++) s += proj[i * t + k]! * kOp[k * t + j]!
      pk[i * t + j] = s
    }
  }
  const pkp = new Float64Array(t * t)
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < t; j++) {
      let s = 0
      for (let k = 0; k < t; k++) s += pk[i * t + k]! * proj[k * t + j]!
      pkp[i * t + j] = s
    }
  }
  for (let i = 0; i < t; i++) {
    for (let j = i + 1; j < t; j++) {
      const sym = 0.5 * (pkp[i * t + j]! + pkp[j * t + i]!)
      pkp[i * t + j] = sym
      pkp[j * t + i] = sym
    }
  }
  const evals = symmetricEigenvaluesAscending(Array.from(pkp), t)
  const positive = evals.filter(lam => lam > 1e-10)
  if (positive.length === 0) {
    throw new Error('gate_p3_s4_k_proj_no_positive_modes')
  }
  return positive[0]!
}

/** Independently recomputes OLS linear regression + conservative max(OLS, LOO-jackknife) slope SE. */
function ordinaryLeastSquaresFit(xs: readonly number[], ys: readonly number[]): LinearFit {
  const n = xs.length
  if (n !== ys.length || n < 2) {
    throw new Error(`gate_ols_invalid_length: xs=${xs.length} ys=${ys.length}`)
  }
  const mx = xs.reduce((a, b) => a + b, 0) / n
  const my = ys.reduce((a, b) => a + b, 0) / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx
    const dy = ys[i]! - my
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }
  const slope = sxy / sxx
  const intercept = my - slope * mx
  let rss = 0
  for (let i = 0; i < n; i++) {
    const res = ys[i]! - (intercept + slope * xs[i]!)
    rss += res * res
  }
  const rSquared = syy > 1e-30 ? Math.max(0, Math.min(1, 1 - rss / syy)) : 1
  const olsSe = n > 2 ? Math.sqrt(rss / (n - 2) / sxx) : 0
  let slopeSe = olsSe
  if (n >= 3) {
    const jkSlopes: number[] = []
    for (let drop = 0; drop < n; drop++) {
      let sx = 0
      let sy = 0
      for (let i = 0; i < n; i++) {
        if (i !== drop) {
          sx += xs[i]!
          sy += ys[i]!
        }
      }
      const xbar = sx / (n - 1)
      const ybar = sy / (n - 1)
      let dxx = 0
      let dxy = 0
      for (let i = 0; i < n; i++) {
        if (i !== drop) {
          const dx = xs[i]! - xbar
          const dy = ys[i]! - ybar
          dxx += dx * dx
          dxy += dx * dy
        }
      }
      if (dxx > 1e-30) jkSlopes.push(dxy / dxx)
    }
    if (jkSlopes.length === n) {
      const jmu = jkSlopes.reduce((a, b) => a + b, 0) / n
      const jss = jkSlopes.reduce((acc, v) => acc + (v - jmu) * (v - jmu), 0)
      const jse = Math.sqrt((jss * (n - 1)) / n)
      slopeSe = Math.max(olsSe, jse)
    }
  }
  return { slope, slope_se: slopeSe, intercept, r_squared: rSquared }
}

function bimodalBinderFormula(mu1: number, mu2: number, p: number): number {
  const m2 = p * mu1 * mu1 + (1 - p) * mu2 * mu2
  const m4 = p * Math.pow(mu1, 4) + (1 - p) * Math.pow(mu2, 4)
  return 1 - m4 / (3 * m2 * m2)
}

function bimodalBinderMinimumFormula(mu1: number, mu2: number): number {
  const r = (mu1 * mu1 - mu2 * mu2) / (2 * mu1 * mu2)
  return 2 / 3 - (1 / 3) * r * r
}

// ================================================================================================
// INDEPENDENT ALGEBRA, GEOMETRY, CAYLEY-MENGER, REGGE-TO-CDT, AND CUMULANT AUDIT
// ================================================================================================

function runIndependentMathAudit(): number {
  let checks = 0
  const check = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(msg)
    checks += 1
  }

  // 1. Independently construct and topologically audit both 3D spatial S^3 seeds (24-cell & 16-cell)
  const seed24 = buildAndAuditSpatial24Cell()
  check(
    seed24.vertices === 24 &&
      seed24.edges === 120 &&
      seed24.faces === 192 &&
      seed24.tetrahedra === 96 &&
      seed24.vertices - seed24.edges + seed24.faces - seed24.tetrahedra === 0,
    'gate_indep_24cell_counts: expected (24, 120, 192, 96) with chi_3 = 0',
  )
  const seed16 = buildAndAuditSpatial16Cell()
  check(
    seed16.vertices === 8 &&
      seed16.edges === 24 &&
      seed16.faces === 32 &&
      seed16.tetrahedra === 16 &&
      seed16.vertices - seed16.edges + seed16.faces - seed16.tetrahedra === 0,
    'gate_indep_16cell_counts: expected (8, 24, 32, 16) with chi_3 = 0',
  )

  // Verify T-slab causal prism lift satisfies all 6 closure equations and chi_4 = 0 across T in {3,4,6,10,12}
  for (const tSlices of [3, 4, 6, 10, 12]) {
    const lift24 = causalPrismLift(seed24, tSlices)
    const lift16 = causalPrismLift(seed16, tSlices)
    check(
      satisfiesAllSixCausalClosure(lift24) && alternatingEuler4D(lift24) === 0,
      `gate_indep_prism_lift_24cell_T${tSlices}`,
    )
    check(
      satisfiesAllSixCausalClosure(lift16) && alternatingEuler4D(lift16) === 0,
      `gate_indep_prism_lift_16cell_T${tSlices}`,
    )
  }
  // Negative control: 5-simplex boundary (S^4) has chi_4 = 2 and fails causal closure
  const s4Boundary: SimplicialCounts4D = {
    n0: 6,
    n1Sl: 15,
    n1Tl: 0,
    n2Sl: 20,
    n2Tl: 0,
    n3Sl: 15,
    n3Tl: 0,
    n41: 6,
    n32: 0,
  }
  check(
    alternatingEuler4D(s4Boundary) === 2 && !satisfiesAllSixCausalClosure(s4Boundary),
    'gate_indep_s4_boundary_negative_control',
  )

  // 2. Exact 6x6 Cayley-Menger determinant volumes and strict Wick threshold alpha > 7/12
  const alphaGrid = [0.25, 0.375, 0.5, 7 / 12 - 1e-5, 7 / 12, 7 / 12 + 1e-5, 0.75, 1.0, 1.5, 2.5, 4.0]
  for (const alpha of alphaGrid) {
    const det41 = determinantDense(buildCayleyMenger41(alpha))
    const det32 = determinantDense(buildCayleyMenger32(alpha))
    const v41Sq = -det41 / 9216
    const v32Sq = -det32 / 9216
    const expectedV41Sq = (8 * alpha - 3) / 9216
    const expectedV32Sq = (12 * alpha - 7) / 9216
    check(
      Math.abs(det41 - -(8 * alpha - 3)) < 1e-11 &&
        Math.abs(det32 - -(12 * alpha - 7)) < 1e-11 &&
        Math.abs(v41Sq - expectedV41Sq) < 1e-14 &&
        Math.abs(v32Sq - expectedV32Sq) < 1e-14,
      `gate_indep_cayley_menger_exact: alpha=${alpha}`,
    )
    const bothPositive = v41Sq > 0 && v32Sq > 0
    check(
      bothPositive === alpha > 7 / 12 + 1e-15,
      `gate_indep_wick_threshold_7_12: alpha=${alpha} v41Sq=${v41Sq} v32Sq=${v32Sq}`,
    )
  }
  // Specific constructive witnesses matching Lean Theorem 4: alpha = 1 -> 5/9216; alpha = 1/2 -> +1/9216, -1/9216
  check(
    Math.abs(-determinantDense(buildCayleyMenger41(1.0)) / 9216 - 5 / 9216) < 1e-14 &&
      Math.abs(-determinantDense(buildCayleyMenger32(1.0)) / 9216 - 5 / 9216) < 1e-14 &&
      Math.abs(-determinantDense(buildCayleyMenger41(0.5)) / 9216 - 1 / 9216) < 1e-14 &&
      Math.abs(-determinantDense(buildCayleyMenger32(0.5)) / 9216 - -1 / 9216) < 1e-14,
    'gate_indep_cayley_menger_witnesses',
  )

  // 3. Exact Regge-to-CDT algebraic collapse & all 5 ergodic move pairs' Delta(N_41 - 6 N_0) invariance
  const baseClosed = causalPrismLift(seed24, 6)
  for (const [moveName, deltaVec] of Object.entries(ERGODIC_MOVE_DELTAS)) {
    for (const sign of [1, -1]) {
      const shifted = shiftCounts(baseClosed, deltaVec, sign)
      check(
        satisfiesAllSixCausalClosure(shifted) && alternatingEuler4D(shifted) === 0,
        `gate_indep_move_preserves_closure: ${moveName} sign=${sign}`,
      )
      const excessBefore = baseClosed.n41 - 6 * baseClosed.n0
      const excessAfter = shifted.n41 - 6 * shifted.n0
      const expectedShift = moveName === 'move46' ? 2 * sign : 0
      check(
        excessAfter - excessBefore === expectedShift,
        `gate_indep_move_excess_invariant: ${moveName} sign=${sign} shift=${excessAfter - excessBefore}`,
      )
    }
  }
  // Regge-to-CDT 3-coupling algebraic collapse across distinct geometric parameters and triangulations
  const reggeTrials: ReadonlyArray<{
    aSl: number
    aTl: number
    d41Sl: number
    d32Sl: number
    d41Tl: number
    d32Tl: number
    lam: number
    v41: number
    v32: number
    counts: SimplicialCounts4D
  }> = [
    {
      aSl: Math.sqrt(3) / 4,
      aTl: Math.sqrt(3) / 4,
      d41Sl: 6 * Math.acos(1 / 4),
      d32Sl: 4 * Math.acos(1 / 4),
      d41Tl: 4 * Math.acos(1 / 4),
      d32Tl: 6 * Math.acos(1 / 4),
      lam: 1.25,
      v41: Math.sqrt(5 / 9216),
      v32: Math.sqrt(5 / 9216),
      counts: baseClosed,
    },
    {
      aSl: 0.4330127,
      aTl: 0.6123724,
      d41Sl: 5.1,
      d32Sl: 3.4,
      d41Tl: 4.2,
      d32Tl: 5.7,
      lam: 0.85,
      v41: Math.sqrt((8 * 1.5 - 3) / 9216),
      v32: Math.sqrt((12 * 1.5 - 7) / 9216),
      counts: shiftCounts(
        shiftCounts(shiftCounts(baseClosed, ERGODIC_MOVE_DELTAS.move28!, 7), ERGODIC_MOVE_DELTAS.move46!, 5),
        ERGODIC_MOVE_DELTAS.move24!,
        11,
      ),
    },
  ]
  for (let idx = 0; idx < reggeTrials.length; idx++) {
    const tr = reggeTrials[idx]!
    const c = tr.counts
    const sRegge = -(
      tr.aSl * (2 * Math.PI * c.n2Sl - (tr.d41Sl * c.n41 + tr.d32Sl * c.n32)) +
      tr.aTl * (2 * Math.PI * c.n2Tl - (tr.d41Tl * c.n41 + tr.d32Tl * c.n32)) -
      tr.lam * (tr.v41 * c.n41 + tr.v32 * c.n32)
    )
    const kappa4 = tr.aSl * tr.d32Sl - tr.aTl * (4 * Math.PI - tr.d32Tl) + tr.lam * tr.v32
    const delta =
      -(tr.aSl * (2 * Math.PI - tr.d41Sl + tr.d32Sl)) +
      tr.aTl * (2 * Math.PI + tr.d41Tl - tr.d32Tl) +
      tr.lam * (tr.v41 - tr.v32)
    const kappa0 = 4 * Math.PI * tr.aTl - 6 * delta
    const sCdt = -(kappa0 + 6 * delta) * c.n0 + kappa4 * (c.n41 + c.n32) + delta * c.n41
    check(
      Math.abs(sRegge - sCdt) < 1e-10,
      `gate_indep_regge_to_cdt_collapse: trial=${idx} diff=${Math.abs(sRegge - sCdt)}`,
    )
  }

  // 4. Independent S^4 cos^3 normalization integral & minisuperspace Euler-Lagrange stationarity
  const simpsonSteps = 4000
  const du = Math.PI / simpsonSteps
  let simpsonAcc = 0
  for (let i = 0; i <= simpsonSteps; i++) {
    const u = -0.5 * Math.PI + i * du
    const weight = i === 0 || i === simpsonSteps ? 1 : i % 2 === 1 ? 4 : 2
    const c = Math.cos(u)
    simpsonAcc += weight * c * c * c
  }
  const cosCubeIntegral = (simpsonAcc * du) / 3
  check(
    Math.abs(cosCubeIntegral - 4 / 3) < 1e-12,
    `gate_indep_s4_cos3_integral: got=${cosCubeIntegral}`,
  )
  const v4Test = 2600
  const s0Test = 2.4
  const c1Test = 0.28
  const ampTest = (3 * v4Test) / (4 * s0Test)
  const c2Test = (9 / (4 * c1Test * s0Test * s0Test)) * Math.pow(ampTest, 2 / 3)
  const lamTest = 9 / (4 * c1Test * s0Test * s0Test)
  const h = 1e-5
  for (const tVal of [-2.0, -0.7, 0.0, 1.1, 2.5]) {
    const vAt = (t: number): number => ampTest * Math.pow(Math.cos(t / s0Test), 3)
    const vpAt = (t: number): number =>
      (-(3 * ampTest) / s0Test) * Math.pow(Math.cos(t / s0Test), 2) * Math.sin(t / s0Test)
    const pAt = (t: number): number => vpAt(t) / (2 * c1Test * vAt(t))
    const dpDtNumeric = (pAt(tVal + h) - pAt(tVal - h)) / (2 * h)
    const v = vAt(tVal)
    const vp = vpAt(tVal)
    const forceRhs = -(vp * vp) / (4 * c1Test * v * v) + (c2Test / 3) * Math.pow(v, -2 / 3) - lamTest
    check(
      Math.abs(dpDtNumeric - forceRhs) < 1e-7,
      `gate_indep_s4_euler_lagrange: t=${tVal} diff=${Math.abs(dpDtNumeric - forceRhs)}`,
    )
  }

  // 5. Exact bimodal fourth-order cumulant formula B_4* = 2/3 - (1/3)((mu1^2 - mu2^2)/(2 mu1 mu2))^2
  //    and global optimality over p in [0, 1] + unimodal Gaussian bound
  for (const [mu1, mu2] of [
    [1.0, 2.0],
    [0.055, 0.445],
    [0.06, 0.165],
  ] as const) {
    const pStar = (mu2 * mu2) / (mu1 * mu1 + mu2 * mu2)
    const b4AtStar = bimodalBinderFormula(mu1, mu2, pStar)
    const b4ExactFormula = bimodalBinderMinimumFormula(mu1, mu2)
    check(
      pStar > 0 && pStar < 1 && Math.abs(b4AtStar - b4ExactFormula) < 1e-14 && b4AtStar < 2 / 3,
      `gate_indep_bimodal_b4_formula: mu1=${mu1} mu2=${mu2}`,
    )
    for (let k = 0; k <= 100; k++) {
      const p = k / 100
      check(
        bimodalBinderFormula(mu1, mu2, p) >= b4AtStar - 1e-14,
        `gate_indep_bimodal_b4_global_min: mu1=${mu1} mu2=${mu2} p=${p}`,
      )
    }
  }
  // Exact rational witness from Lean Theorem 4: mu1=1, mu2=2 -> p*=4/5, B_4*=23/48
  check(
    Math.abs(bimodalBinderMinimumFormula(1, 2) - 23 / 48) < 1e-15,
    'gate_indep_bimodal_b4_rational_witness',
  )
  // Unimodal Gaussian closure bound: 0 <= 2/3 - B_4 <= (4/3) (sigma^2 / mu^2)
  for (const [mu, sigma] of [
    [1.0, 0.0],
    [1.0, 0.5],
    [0.12, 0.015],
  ] as const) {
    const m2 = mu * mu + sigma * sigma
    const m4 = Math.pow(mu, 4) + 6 * mu * mu * sigma * sigma + 3 * Math.pow(sigma, 4)
    const b4Gauss = 1 - m4 / (3 * m2 * m2)
    const dip = 2 / 3 - b4Gauss
    check(
      dip >= -1e-15 && dip <= (4 / 3) * ((sigma * sigma) / (mu * mu)) + 1e-15,
      `gate_indep_unimodal_b4_bound: mu=${mu} sigma=${sigma}`,
    )
  }

  return checks
}

// ================================================================================================
// PAYLOAD VALIDATOR (PILLARS 1, 2, 3, 4 — SMOKE AND FULL MODES)
// ================================================================================================

function validatePayload(data: PhaseDiagramPayload, isFull: boolean): number {
  let checks = 0
  const check = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(msg)
    checks += 1
  }

  check(
    data.crate_name === 'four-d-causal-triangulation-phase-diagram-rust',
    `gate_crate_name: got=${data.crate_name}`,
  )
  check(data.mode === (isFull ? 'full' : 'smoke'), `gate_mode_match: got=${data.mode}`)
  check(
    typeof data.master_seed === 'number' &&
      Number.isFinite(data.master_seed) &&
      data.master_seed === Number('2649045668219592742'),
    `gate_master_seed: got=${data.master_seed}`,
  )

  // ==============================================================================================
  // PILLAR 1: 4D CAUSAL SIMPLICIAL MANIFOLD, DEHN-SOMMERVILLE, MICRO-REVERSIBILITY, BOLTZMANN
  // ==============================================================================================
  const p1 = data.pillar1_manifold_and_detailed_balance

  const verifyManifoldAudit = (audit: ManifoldAudit, prefix: string): void => {
    const counts: SimplicialCounts4D = {
      n0: audit.n0,
      n1Sl: audit.n1_sl,
      n1Tl: audit.n1_tl,
      n2Sl: audit.n2_sl,
      n2Tl: audit.n2_tl,
      n3Sl: audit.n3_sl,
      n3Tl: audit.n3_tl,
      n41: audit.n41,
      n32: audit.n32,
    }
    check(audit.n4 === audit.n41 + audit.n32, `${prefix}_n4_sum`)
    check(
      satisfiesAllSixCausalClosure(counts) && audit.dehn_sommerville_all_five_exact,
      `${prefix}_dehn_sommerville_closure: closure equations violated`,
    )
    const recompEuler = alternatingEuler4D(counts)
    check(
      recompEuler === 0 && audit.euler_4d === 0,
      `${prefix}_euler_zero: euler_4d=${audit.euler_4d} recomputed=${recompEuler}`,
    )
    check(audit.incremental_drift_zero === true, `${prefix}_incremental_drift_zero`)
    check(
      audit.all_3faces_degree_two === true &&
        audit.neighbor_links_symmetric === true &&
        audit.zero_duplicate_simplices === true &&
        audit.all_spatial_slices_closed_s3_chi_zero === true &&
        audit.passed === true,
      `${prefix}_manifold_flags`,
    )
    check(
      audit.min_slice_n3 >= 5 &&
        audit.min_slice_n3 <= audit.max_slice_n3 &&
        audit.sum_tri_deg_sq > 0,
      `${prefix}_slice_and_hinge_bounds`,
    )
  }

  verifyManifoldAudit(p1.seed_24_cell_audit, 'gate_p1_seed24')
  verifyManifoldAudit(p1.seed_16_cell_audit, 'gate_p1_seed16')
  verifyManifoldAudit(p1.mixed_chain_post_audit, 'gate_p1_mixed')

  // Verify exact seed prism counts against 24-cell (24,120,192,96) and 16-cell (8,24,32,16)
  const expectedSeedSlices = isFull ? 10 : 6
  const ref24 = causalPrismLift({ vertices: 24, edges: 120, faces: 192, tetrahedra: 96 }, expectedSeedSlices)
  const ref16 = causalPrismLift({ vertices: 8, edges: 24, faces: 32, tetrahedra: 16 }, expectedSeedSlices)
  check(
    p1.seed_24_cell_audit.n0 === ref24.n0 &&
      p1.seed_24_cell_audit.n1_sl === ref24.n1Sl &&
      p1.seed_24_cell_audit.n1_tl === ref24.n1Tl &&
      p1.seed_24_cell_audit.n2_sl === ref24.n2Sl &&
      p1.seed_24_cell_audit.n2_tl === ref24.n2Tl &&
      p1.seed_24_cell_audit.n3_sl === ref24.n3Sl &&
      p1.seed_24_cell_audit.n3_tl === ref24.n3Tl &&
      p1.seed_24_cell_audit.n41 === ref24.n41 &&
      p1.seed_24_cell_audit.n32 === ref24.n32 &&
      p1.seed_24_cell_audit.min_slice_n3 === 96 &&
      p1.seed_24_cell_audit.max_slice_n3 === 96,
    'gate_p1_seed24_exact_prism_counts',
  )
  check(
    p1.seed_16_cell_audit.n0 === ref16.n0 &&
      p1.seed_16_cell_audit.n1_sl === ref16.n1Sl &&
      p1.seed_16_cell_audit.n1_tl === ref16.n1Tl &&
      p1.seed_16_cell_audit.n2_sl === ref16.n2Sl &&
      p1.seed_16_cell_audit.n2_tl === ref16.n2Tl &&
      p1.seed_16_cell_audit.n3_sl === ref16.n3Sl &&
      p1.seed_16_cell_audit.n3_tl === ref16.n3Tl &&
      p1.seed_16_cell_audit.n41 === ref16.n41 &&
      p1.seed_16_cell_audit.n32 === ref16.n32 &&
      p1.seed_16_cell_audit.min_slice_n3 === 16 &&
      p1.seed_16_cell_audit.max_slice_n3 === 16,
    'gate_p1_seed16_exact_prism_counts',
  )

  check(
    p1.mixed_chain_attempted_moves >= (isFull ? 250_000 : 60_000),
    `gate_p1_mixed_chain_moves: got=${p1.mixed_chain_attempted_moves}`,
  )
  // Confirm mixed chain actually evolved beyond the bare T=6 24-cell initial state
  check(
    p1.mixed_chain_post_audit.n0 !== 144 ||
      p1.mixed_chain_post_audit.n41 !== 1152 ||
      p1.mixed_chain_post_audit.n32 !== 1152,
    'gate_p1_mixed_chain_nontrivial_evolution',
  )

  // Micro-reversibility across all 5 ergodic move pairs
  const expectedMovePairs = ['m28_m82', 'm46_m64', 'm24_m42', 'm33_self', 'm44_self']
  check(
    p1.micro_reversibility_details.length === 5 &&
      expectedMovePairs.every(pair =>
        p1.micro_reversibility_details.some(d => d.move_pair === pair && d.exact_canonical_restore === true),
      ) &&
      p1.micro_reversibility_all_five_pairs_exact === true,
    'gate_p1_micro_reversibility_all_five',
  )

  // Exact small-system Boltzmann detailed-balance cross-checks on 16-cell T=3 seed (n0=24, n41=96, n32=96)
  const expectedBoltzmann: ReadonlyArray<{
    channel: string
    numExcited: number
    exactMean: number
  }> = [
    {
      channel: 'm28_m82_n0',
      numExcited: 48,
      exactMean: (() => {
        const ds = -(2.0 + 6 * 0.5) * 1 + 1.35 * 6 + 0.5 * 6
        const w1 = 48 * Math.exp(-ds)
        return 24 + w1 / (1 + w1)
      })(),
    },
    {
      channel: 'm46_m64_n41',
      numExcited: 48,
      exactMean: (() => {
        const ds = 1.3 * 2 + 0.4 * 2
        const w1 = 48 * Math.exp(-ds)
        return 96 + (2 * w1) / (1 + w1)
      })(),
    },
    {
      channel: 'm24_m42_n32',
      numExcited: 144,
      exactMean: (() => {
        const ds = 2.2 * 2
        const w1 = 144 * Math.exp(-ds)
        return 96 + (2 * w1) / (1 + w1)
      })(),
    },
  ]
  check(p1.exact_boltzmann_checks.length === 3, 'gate_p1_boltzmann_channel_count')
  for (const exp of expectedBoltzmann) {
    const row = p1.exact_boltzmann_checks.find(r => r.channel === exp.channel)
    check(row !== undefined, `gate_p1_boltzmann_missing_channel: ${exp.channel}`)
    if (!row) continue
    check(
      row.num_excited_states === exp.numExcited && Math.abs(row.exact_mean - exp.exactMean) < 1e-11,
      `gate_p1_boltzmann_exact_mean: ${exp.channel} got=${row.exact_mean} ref=${exp.exactMean}`,
    )
    check(
      Number.isFinite(row.mc_mean) && Number.isFinite(row.mc_se) && row.mc_se > 0,
      `gate_p1_boltzmann_finite_se: ${exp.channel}`,
    )
    const refZ = Math.abs(row.mc_mean - row.exact_mean) / row.mc_se
    check(
      Math.abs(row.z_score - refZ) < 1e-9 && refZ < 2.5 && row.passed === true,
      `gate_p1_boltzmann_z_score: ${exp.channel} z=${row.z_score} refZ=${refZ}`,
    )
  }
  check(p1.all_boltzmann_checks_passed === true, 'gate_p1_boltzmann_all_passed')

  // ==============================================================================================
  // PILLAR 2: 4D CDT PHASE DIAGRAM (A, B, C, C_b), HYSTERESIS, SEED & R^2 UNIVERSALITY
  // ==============================================================================================
  const p2 = data.pillar2_phase_diagram_and_universality

  const verifyEstimate = (est: Estimate, label: string): void => {
    check(
      Number.isFinite(est.mean) &&
        Number.isFinite(est.se) &&
        est.se >= 0 &&
        Number.isFinite(est.tau_int) &&
        est.tau_int >= 0.5 - 1e-12,
      `gate_p2_estimate_valid: ${label}`,
    )
  }

  const verifyPhasePoint = (pt: PhaseGridPoint, context: string): void => {
    check(pt.post_run_manifold_audit_passed === true, `gate_p2_post_run_audit: ${context}`)
    check(
      Number.isFinite(pt.kappa_4_frozen) &&
        pt.kappa_4_frozen > 0 &&
        Number.isFinite(pt.mean_n41) &&
        pt.mean_n41 > 0 &&
        Number.isFinite(pt.mean_n4) &&
        pt.mean_n4 >= pt.mean_n41,
      `gate_p2_point_positive_volume: ${context}`,
    )
    verifyEstimate(pt.o1, `${context}:o1`)
    verifyEstimate(pt.o2, `${context}:o2`)
    verifyEstimate(pt.o3, `${context}:o3`)
    verifyEstimate(pt.o4, `${context}:o4`)
    verifyEstimate(pt.max_slice_frac, `${context}:max_slice_frac`)
    const rates = Object.values(pt.acceptance_rates)
    check(
      rates.length === 8 && rates.every(r => Number.isFinite(r) && r > 0 && r <= 1),
      `gate_p2_acceptance_rates_nonzero: ${context}`,
    )
    const refPhase = classifyCdtPhase(
      pt.o1.mean,
      pt.o2.mean,
      pt.o3.mean,
      pt.o4.mean,
      pt.max_slice_frac.mean,
      pt.t_slices,
    )
    check(
      pt.phase === refPhase,
      `gate_p2_phase_classification_consistent: ${context} got=${pt.phase} ref=${refPhase}`,
    )
  }

  check(p2.phase_grid.length >= (isFull ? 48 : 12), `gate_p2_grid_size: got=${p2.phase_grid.length}`)
  for (let i = 0; i < p2.phase_grid.length; i++) {
    verifyPhasePoint(p2.phase_grid[i]!, `grid[${i}]`)
  }

  const recomputedPhases = Array.from(new Set(p2.phase_grid.map(pt => pt.phase))).sort()
  check(
    JSON.stringify(p2.phases_observed) === JSON.stringify(recomputedPhases),
    'gate_p2_phases_observed_matches_grid',
  )
  check(
    ['A', 'B', 'C'].every(ph => recomputedPhases.includes(ph)),
    `gate_p2_core_three_phases_in_grid: got=${JSON.stringify(recomputedPhases)}`,
  )
  const combinedPhasesSet = new Set<string>(recomputedPhases)
  for (const tr of [
    data.pillar4_finite_size_scaling_and_binder.transition_c_to_a,
    data.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b,
  ]) {
    for (const vol of tr.volumes) {
      for (const spt of vol.sweep_points) {
        combinedPhasesSet.add(spt.phase)
      }
    }
  }
  const combinedPhases = Array.from(combinedPhasesSet).sort()
  check(
    JSON.stringify(recomputedPhases) === JSON.stringify(['A', 'B', 'C', 'C_b']) &&
      JSON.stringify(combinedPhases) === JSON.stringify(['A', 'B', 'C', 'C_b']),
    `gate_p2_all_four_phases_observed: grid=${JSON.stringify(recomputedPhases)} combined=${JSON.stringify(combinedPhases)}`,
  )

  // Phase-specific physical signature gates
  const phaseBPoints = p2.phase_grid.filter(pt => pt.phase === 'B')
  const phaseAPoints = p2.phase_grid.filter(pt => pt.phase === 'A')
  const phaseCPoints = p2.phase_grid.filter(pt => pt.phase === 'C')
  const phaseCbPoints = p2.phase_grid.filter(pt => pt.phase === 'C_b')
  const p4CbPoints = data.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b.volumes
    .flatMap(vol => vol.sweep_points)
    .filter(pt => pt.phase === 'C_b')

  check(
    phaseBPoints.length >= 1 &&
      Math.max(...phaseBPoints.map(pt => pt.max_slice_frac.mean)) > 0.70 &&
      Math.max(...phaseBPoints.map(pt => pt.o4.mean)) > 0.30,
    'gate_p2_phase_b_collapse: expected single-slice collapse > 0.70 and high O_4 > 0.30',
  )
  check(
    phaseAPoints.length >= 1 &&
      Math.max(...phaseAPoints.map(pt => pt.o1.mean)) > 0.14 &&
      Math.min(...phaseAPoints.map(pt => pt.o2.mean)) < 0.25,
    'gate_p2_phase_a_branched_polymer: expected O_1 > 0.14 and low O_2',
  )
  const canonicalC = phaseCPoints.find(
    pt => Math.abs(pt.kappa_0 - 2.2) < 1e-9 && Math.abs(pt.delta - 0.65) < 1e-9,
  )
  check(
    phaseCPoints.length >= 1 &&
      canonicalC !== undefined &&
      canonicalC.o2.mean > 1.0 &&
      canonicalC.o4.mean < 0.095,
    'gate_p2_phase_c_extended: expected extended Phase C with O_2 > 1.0 and low O_4',
  )
  const maxO4PhaseC = Math.max(...phaseCPoints.map(pt => pt.o4.mean))
  const maxO4PhaseB = Math.max(...phaseBPoints.map(pt => pt.o4.mean))
  const cbO4Values = [
    ...phaseCbPoints.map(pt => pt.o4.mean),
    ...p4CbPoints.map(pt => pt.o4_stats.mean),
  ]
  const maxO4PhaseCb = cbO4Values.length > 0 ? Math.max(...cbO4Values) : -1
  check(
    cbO4Values.length >= 1 &&
      phaseCbPoints.every(pt => pt.max_slice_frac.mean < 0.70) &&
      maxO4PhaseC < maxO4PhaseCb &&
      maxO4PhaseCb < maxO4PhaseB,
    'gate_p2_phase_cb_bifurcation: expected intermediate O_4 between Phase C and Phase B',
  )

  // Hysteresis checks
  check(
    p2.hysteresis_checks.length >= (isFull ? 3 : 2),
    `gate_p2_hysteresis_count: got=${p2.hysteresis_checks.length}`,
  )
  for (const hp of p2.hysteresis_checks) {
    verifyPhasePoint(hp.cold_start, `hyst_${hp.boundary_label}_cold`)
    verifyPhasePoint(hp.hot_start, `hyst_${hp.boundary_label}_hot`)
    check(
      Math.abs(hp.cold_start.kappa_0 - hp.kappa_0) < 1e-12 &&
        Math.abs(hp.hot_start.kappa_0 - hp.kappa_0) < 1e-12 &&
        Math.abs(hp.cold_start.delta - hp.delta) < 1e-12 &&
        Math.abs(hp.hot_start.delta - hp.delta) < 1e-12 &&
        hp.cold_start.start_kind !== hp.hot_start.start_kind,
      `gate_p2_hysteresis_pair_matching: ${hp.boundary_label}`,
    )
    const sigmaDiff = (a: Estimate, b: Estimate): number =>
      Math.abs(a.mean - b.mean) / Math.max(Math.hypot(a.se, b.se), 1e-12)
    const refZ1 = sigmaDiff(hp.cold_start.o1, hp.hot_start.o1)
    const refZ3 = sigmaDiff(hp.cold_start.o3, hp.hot_start.o3)
    const refZ4 = sigmaDiff(hp.cold_start.o4, hp.hot_start.o4)
    check(
      Number.isFinite(hp.delta_o1_sigma) &&
        Number.isFinite(hp.delta_o3_sigma) &&
        Number.isFinite(hp.delta_o4_sigma) &&
        Math.abs(hp.delta_o1_sigma - refZ1) < 1e-9 &&
        Math.abs(hp.delta_o3_sigma - refZ3) < 1e-9 &&
        Math.abs(hp.delta_o4_sigma - refZ4) < 1e-9,
      `gate_p2_hysteresis_z_formula: ${hp.boundary_label}`,
    )
  }

  // 24-cell vs 16-cell seed independence comparison
  check(
    p2.seed_independence_24cell_vs_16cell.length === 2,
    'gate_p2_seed_comparison_count',
  )
  const s24Pt = p2.seed_independence_24cell_vs_16cell.find(p => p.seed_label === '24-cell')
  const s16Pt = p2.seed_independence_24cell_vs_16cell.find(p => p.seed_label === '16-cell')
  check(s24Pt !== undefined && s16Pt !== undefined, 'gate_p2_seed_comparison_labels')
  if (s24Pt && s16Pt) {
    verifyPhasePoint(s24Pt, 'seed_compare_24cell')
    verifyPhasePoint(s16Pt, 'seed_compare_16cell')
    check(
      Math.abs(s24Pt.kappa_0 - s16Pt.kappa_0) < 1e-12 &&
        Math.abs(s24Pt.delta - s16Pt.delta) < 1e-12 &&
        s24Pt.o2.mean > 1.0 &&
        s16Pt.o2.mean > 1.0 &&
        Math.abs(s24Pt.kappa_4_frozen - s16Pt.kappa_4_frozen) < 0.10,
      'gate_p2_seed_independence_kappa4',
    )
  }

  // Curvature-squared universality probe: monotonic kappa_4^c shift with lambda_r2
  const r2Probe = p2.curvature_squared_universality_probe
  check(r2Probe.length === 3, 'gate_p2_r2_probe_count')
  for (let i = 0; i < r2Probe.length; i++) {
    verifyPhasePoint(r2Probe[i]!, `r2_probe[${i}]`)
  }
  check(
    r2Probe[0]!.lambda_r2 === 0 &&
      r2Probe[1]!.lambda_r2 > r2Probe[0]!.lambda_r2 &&
      r2Probe[2]!.lambda_r2 > r2Probe[1]!.lambda_r2,
    'gate_p2_r2_lambda_increasing',
  )
  check(
    r2Probe[0]!.kappa_4_frozen > r2Probe[1]!.kappa_4_frozen &&
      r2Probe[1]!.kappa_4_frozen > r2Probe[2]!.kappa_4_frozen &&
      r2Probe[0]!.kappa_4_frozen - r2Probe[2]!.kappa_4_frozen > 0.10,
    'gate_p2_r2_kappa4_monotonic_shift',
  )
  check(
    r2Probe.every(pt => pt.o2.mean > 1.0 && pt.phase === 'C'),
    'gate_p2_r2_probe_stays_in_phase_c',
  )

  // ==============================================================================================
  // PILLAR 3: SPECTRAL DIMENSION FLOW d_s(sigma), FLAT D_4 CONTROL, AND S^4 VOLUME PROFILE
  // ==============================================================================================
  const p3 = data.pillar3_spectral_dimension_and_s4_profile

  const verifySpectralSummary = (
    spec: SpectralDimensionSummary,
    expectedLabel: string,
    isStaticControl: boolean,
  ): void => {
    check(spec.label === expectedLabel, `gate_p3_label: ${spec.label} != ${expectedLabel}`)
    check(
      spec.sigma_max === (isFull ? 280 : 140) &&
        spec.num_configs >= (isStaticControl ? 1 : isFull ? 24 : 10) &&
        spec.origins_per_config >= (isStaticControl ? 1 : isFull ? 16 : 8),
      `gate_p3_config_counts: ${expectedLabel}`,
    )
    check(spec.curve_sampled.length >= 20, `gate_p3_curve_nonempty: ${expectedLabel}`)

    const bySigma = new Map<number, SpectralPoint>()
    for (let i = 0; i < spec.curve_sampled.length; i++) {
      const pt = spec.curve_sampled[i]!
      check(
        Number.isFinite(pt.p_return) &&
          pt.p_return > 0 &&
          pt.p_return <= 1 &&
          Number.isFinite(pt.ds) &&
          Number.isFinite(pt.ds_se) &&
          pt.ds_se >= 0,
        `gate_p3_curve_finite: ${expectedLabel} sigma=${pt.sigma}`,
      )
      if (i > 0) {
        const prev = spec.curve_sampled[i - 1]!
        check(
          pt.sigma > prev.sigma && pt.p_return < prev.p_return,
          `gate_p3_p_return_strictly_decreasing: ${expectedLabel} sigma=${pt.sigma}`,
        )
      }
      bySigma.set(pt.sigma, pt)
    }

    // Independently recompute d_s(sigma) = -2 (ln P(sigma+1) - ln P(sigma-1)) / (ln(sigma+1) - ln(sigma-1))
    // across all consecutive sampled integers sigma = 3..11
    for (let sigma = 3; sigma <= 11; sigma++) {
      const pm = bySigma.get(sigma - 1)
      const p0 = bySigma.get(sigma)
      const pp = bySigma.get(sigma + 1)
      check(
        pm !== undefined && p0 !== undefined && pp !== undefined,
        `gate_p3_dense_uv_points_present: ${expectedLabel} sigma=${sigma}`,
      )
      if (pm && p0 && pp) {
        const refDs = spectralDimensionAt(pm.p_return, pp.p_return, sigma)
        check(
          Math.abs(p0.ds - refDs) < 1e-11,
          `gate_p3_ds_log_deriv_recomputation: ${expectedLabel} sigma=${sigma} got=${p0.ds} ref=${refDs}`,
        )
      }
    }

    // For CDT phases, UV window [2, 8] is completely contained in curve_sampled: independently verify ds_uv_mean
    if (!isStaticControl) {
      let uvSum = 0
      for (let sigma = 2; sigma <= 8; sigma++) {
        uvSum += bySigma.get(sigma)!.ds
      }
      const refUv = uvSum / 7
      check(
        Math.abs(spec.ds_uv_mean - refUv) < 1e-11,
        `gate_p3_ds_uv_mean_recomputation: ${expectedLabel} got=${spec.ds_uv_mean} ref=${refUv}`,
      )
    }

    // Verify coarse secant log-derivative on the tail tracks reported d_s(sigma) (anti-decoupling check)
    for (let i = 1; i + 1 < spec.curve_sampled.length; i++) {
      const prev = spec.curve_sampled[i - 1]!
      const cur = spec.curve_sampled[i]!
      const next = spec.curve_sampled[i + 1]!
      if (cur.sigma >= 20 && next.sigma - cur.sigma === 5 && cur.sigma - prev.sigma === 5) {
        const secantDs =
          (-2.0 * (Math.log(next.p_return) - Math.log(prev.p_return))) /
          (Math.log(next.sigma) - Math.log(prev.sigma))
        check(
          Math.abs(cur.ds - secantDs) < 0.08,
          `gate_p3_ds_tail_secant_consistency: ${expectedLabel} sigma=${cur.sigma} ds=${cur.ds} secant=${secantDs}`,
        )
      }
    }

    check(
      Number.isFinite(spec.ds_uv_mean) &&
        Number.isFinite(spec.ds_ir_mean) &&
        Number.isFinite(spec.ds_peak) &&
        spec.ds_peak >= spec.ds_uv_mean - 1e-9 &&
        spec.sigma_at_peak >= 2 &&
        Number.isFinite(spec.fit_rms_residual) &&
        spec.fit_rms_residual >= 0 &&
        spec.fit_rms_residual < 0.25,
      `gate_p3_summary_fields_valid: ${expectedLabel}`,
    )
  }

  verifySpectralSummary(p3.spectral_phase_c, 'phase_C_de_sitter', false)
  verifySpectralSummary(p3.spectral_phase_a, 'phase_A_branched_polymer', false)
  verifySpectralSummary(p3.spectral_phase_b, 'phase_B_crumpled', false)
  verifySpectralSummary(p3.spectral_phase_cb, 'phase_Cb_bifurcation', false)
  verifySpectralSummary(p3.spectral_flat_d4_control, 'flat_d4_torus_control', true)

  // Phase C UV-to-IR dimensional running: d_s(UV) < d_s(IR)
  const spC = p3.spectral_phase_c
  const flowSe = Math.hypot(spC.ds_uv_se, spC.ds_ir_se)
  check(
    spC.ds_uv_mean < spC.ds_ir_mean &&
      spC.ds_ir_mean - spC.ds_uv_mean > 0.50 &&
      spC.ds_ir_mean - spC.ds_uv_mean > 5 * flowSe &&
      spC.ds_uv_mean > 1.5 &&
      spC.ds_uv_mean < 2.8 &&
      spC.ds_ir_mean > (isFull ? 3.1 : 2.8) &&
      spC.ds_ir_mean < 4.5 &&
      spC.fit_b > 0,
    `gate_p3_phase_c_uv_to_ir_flow: uv=${spC.ds_uv_mean} ir=${spC.ds_ir_mean}`,
  )

  // Phase A branched-polymer limit: d_s(IR) in [1.0, 1.8] and well below Phase C
  const spA = p3.spectral_phase_a
  check(
    spA.ds_ir_mean >= 1.0 && spA.ds_ir_mean <= 1.8 && spA.ds_ir_mean < spC.ds_ir_mean - 0.8,
    `gate_p3_phase_a_branched_polymer_ds: ir=${spA.ds_ir_mean}`,
  )

  // Static flat D_4 4-torus control: d_s(IR) in [3.8, 4.3] AND exact 4D Fourier recomputation match!
  const spFlat = p3.spectral_flat_d4_control
  check(
    spFlat.ds_ir_mean >= 3.8 &&
      spFlat.ds_ir_mean <= 4.3 &&
      spFlat.num_configs === 1 &&
      spFlat.origins_per_config === 1 &&
      spFlat.ds_ir_se === 0,
    `gate_p3_flat_d4_control_four_dim: ir=${spFlat.ds_ir_mean}`,
  )
  const flatSideL = isFull ? 16 : 14
  const refFlatP = exactFlatD4TorusReturnProbability(flatSideL, spFlat.sigma_max)
  let flatIrSum = 0
  let flatIrCount = 0
  for (let sigma = 22; sigma <= 48; sigma++) {
    flatIrSum += spectralDimensionAt(refFlatP[sigma - 1]!, refFlatP[sigma + 1]!, sigma)
    flatIrCount += 1
  }
  const refFlatIrMean = flatIrSum / flatIrCount
  check(
    Math.abs(spFlat.ds_ir_mean - refFlatIrMean) < 1e-10,
    `gate_p3_flat_d4_exact_fourier_match: got=${spFlat.ds_ir_mean} ref=${refFlatIrMean}`,
  )
  for (const pt of spFlat.curve_sampled) {
    const refP = refFlatP[pt.sigma]!
    const refDs = spectralDimensionAt(refFlatP[pt.sigma - 1]!, refFlatP[pt.sigma + 1]!, pt.sigma)
    check(
      Math.abs(pt.p_return - refP) < 1e-11 && Math.abs(pt.ds - refDs) < 1e-10,
      `gate_p3_flat_d4_exact_fourier_curve: sigma=${pt.sigma} pDiff=${Math.abs(pt.p_return - refP)}`,
    )
  }

  // Emergent S^4 cos^3 volume profile and minisuperspace fluctuation covariance
  const s4 = p3.phase_c_s4_profile_and_covariance
  check(
    s4.t_slices === (isFull ? 16 : 10) &&
      s4.num_configs >= (isFull ? 700 : 180) &&
      s4.mean_profile.length === s4.t_slices &&
      s4.se_profile.length === s4.t_slices &&
      s4.fit_profile.length === s4.t_slices,
    'gate_p3_s4_profile_dimensions',
  )
  check(
    s4.fit_amplitude > 0 && s4.fit_s0 > 0 && s4.fit_v_stalk >= 0,
    'gate_p3_s4_fit_params_positive',
  )
  let rssS4 = 0
  const meanY = s4.mean_profile.reduce((a, b) => a + b, 0) / s4.t_slices
  let tssS4 = 0
  for (let i = 0; i < s4.t_slices; i++) {
    const refFit = evaluateS4Profile(i, s4.t_slices, s4.fit_v_stalk, s4.fit_amplitude, s4.fit_t0, s4.fit_s0)
    check(
      Math.abs(s4.fit_profile[i]! - refFit) < 1e-10,
      `gate_p3_s4_fit_profile_formula: slice=${i} got=${s4.fit_profile[i]} ref=${refFit}`,
    )
    const resid = s4.mean_profile[i]! - s4.fit_profile[i]!
    rssS4 += resid * resid
    const centered = s4.mean_profile[i]! - meanY
    tssS4 += centered * centered
    check(s4.mean_profile[i]! > 0 && s4.se_profile[i]! >= 0, `gate_p3_s4_slice_positive: ${i}`)
  }
  const refR2 = tssS4 > 1e-30 ? Math.max(0, Math.min(1, 1 - rssS4 / tssS4)) : 0
  const refRms = Math.sqrt(rssS4 / s4.t_slices)
  check(
    Math.abs(s4.fit_r_squared - refR2) < 1e-10 && Math.abs(s4.fit_rms_residual - refRms) < 1e-10,
    `gate_p3_s4_r2_recomputation: gotR2=${s4.fit_r_squared} refR2=${refR2}`,
  )
  const minS4R2 = isFull ? 0.50 : 0.75
  check(
    s4.fit_r_squared > minS4R2,
    `gate_p3_s4_fit_r_squared: R^2=${s4.fit_r_squared} <= ${minS4R2}`,
  )
  check(
    s4.top_covariance_eigenvalues.length >= 4 &&
      s4.top_covariance_eigenvalues.every((v, idx, arr) => v > 0 && (idx === 0 || v <= arr[idx - 1]! + 1e-12)),
    'gate_p3_s4_covariance_eigenvalues_ordered',
  )
  check(
    s4.minisuperspace_leading_mode_overlap > 0 &&
      s4.minisuperspace_leading_mode_overlap <= 1 + 1e-9 &&
      s4.minisuperspace_top3_subspace_overlap > 0.25 &&
      s4.minisuperspace_top3_subspace_overlap <= 1 + 1e-9,
    'gate_p3_s4_minisuperspace_overlap',
  )
  const refKMin = recomputeProjectedMinisuperspaceKineticMinEigenvalue(s4.mean_profile)
  const refGamma = 1.0 / (s4.top_covariance_eigenvalues[0]! * refKMin)
  check(
    s4.effective_kinetic_stiffness_gamma > 0 &&
      Math.abs(s4.effective_kinetic_stiffness_gamma - refGamma) < 1e-9,
    `gate_p3_s4_kinetic_stiffness_recomputation: got=${s4.effective_kinetic_stiffness_gamma} ref=${refGamma}`,
  )

  // ==============================================================================================
  // PILLAR 4: MULTI-VOLUME FINITE-SIZE SCALING (OLS SLOPE RECOMPUTATION & BINDER CUMULANT)
  // ==============================================================================================
  const p4 = data.pillar4_finite_size_scaling_and_binder

  const pickPrimaryStats = (pt: FssCouplingPoint, primaryObs: string): FluctuationStats => {
    if (primaryObs === 'O_1') return pt.o1_stats
    if (primaryObs === 'O_2') return pt.o2_stats
    if (primaryObs === 'O_3') return pt.o3_stats
    return pt.o4_stats
  }

  const verifyTransition = (tr: FssTransitionSummary, expectedLabel: string, expectedObs: string): void => {
    check(
      tr.transition_label === expectedLabel && tr.primary_observable === expectedObs,
      `gate_p4_transition_meta: ${tr.transition_label}`,
    )
    check(
      tr.volumes.length >= (isFull ? 5 : 3),
      `gate_p4_volume_count: ${expectedLabel} got=${tr.volumes.length}`,
    )

    const lnV: number[] = []
    const lnChi: number[] = []
    const invV: number[] = []
    const b4Mins: number[] = []
    const twoThirds = 2 / 3

    for (let vi = 0; vi < tr.volumes.length; vi++) {
      const slice = tr.volumes[vi]!
      if (vi > 0) {
        check(
          slice.volume_n41_target > tr.volumes[vi - 1]!.volume_n41_target,
          `gate_p4_volumes_strictly_increasing: ${expectedLabel}`,
        )
      }
      check(
        slice.sweep_points.length >= (isFull ? 8 : 5),
        `gate_p4_sweep_point_count: ${expectedLabel} V=${slice.volume_n41_target}`,
      )

      let bestChiIdx = 0
      let bestB4Idx = 0
      for (let ci = 0; ci < slice.sweep_points.length; ci++) {
        const pt = slice.sweep_points[ci]!
        if (ci > 0) {
          check(
            pt.coupling_value > slice.sweep_points[ci - 1]!.coupling_value,
            `gate_p4_couplings_increasing: ${expectedLabel}`,
          )
        }
        check(
          Number.isFinite(pt.kappa_4_frozen) && pt.kappa_4_frozen > 0 && pt.mean_n41 > 0,
          `gate_p4_sweep_point_valid: ${expectedLabel}`,
        )
        for (const [obsName, st] of [
          ['o1', pt.o1_stats],
          ['o2', pt.o2_stats],
          ['o3', pt.o3_stats],
          ['o4', pt.o4_stats],
        ] as const) {
          check(
            Number.isFinite(st.mean) &&
              Number.isFinite(st.mean_se) &&
              st.mean_se >= 0 &&
              Number.isFinite(st.susceptibility) &&
              st.susceptibility >= 0 &&
              Number.isFinite(st.susceptibility_se) &&
              st.susceptibility_se >= 0 &&
              Number.isFinite(st.binder_b4) &&
              Number.isFinite(st.binder_b4_se) &&
              st.binder_b4_se >= 0 &&
              Number.isFinite(st.tau_int) &&
              st.tau_int >= 0.5 - 1e-12,
            `gate_p4_fluctuation_stats_finite: ${expectedLabel} ${obsName}`,
          )
          // Cauchy-Schwarz universal upper bound: E[X^4] >= E[X^2]^2 => B_4 <= 2/3
          check(
            st.binder_b4 <= twoThirds + 1e-9,
            `gate_p4_binder_cauchy_schwarz_upper: ${expectedLabel} ${obsName} B4=${st.binder_b4}`,
          )
        }

        const primary = pickPrimaryStats(pt, expectedObs)
        check(
          primary.binder_b4 > 0 && primary.binder_b4 < twoThirds + 0.02,
          `gate_p4_binder_physical_range: ${expectedLabel} B4=${primary.binder_b4}`,
        )
        if (primary.susceptibility > pickPrimaryStats(slice.sweep_points[bestChiIdx]!, expectedObs).susceptibility) {
          bestChiIdx = ci
        }
        if (primary.binder_b4 < pickPrimaryStats(slice.sweep_points[bestB4Idx]!, expectedObs).binder_b4) {
          bestB4Idx = ci
        }
      }

      const chiBest = pickPrimaryStats(slice.sweep_points[bestChiIdx]!, expectedObs)
      const b4Best = pickPrimaryStats(slice.sweep_points[bestB4Idx]!, expectedObs)
      const expectedInterior = bestChiIdx > 0 && bestChiIdx + 1 < slice.sweep_points.length
      check(
        Math.abs(slice.peak_coupling - slice.sweep_points[bestChiIdx]!.coupling_value) < 1e-12 &&
          slice.peak_is_interior === expectedInterior &&
          Math.abs(slice.chi_max - chiBest.susceptibility) < 1e-12 &&
          Math.abs(slice.chi_max_se - chiBest.susceptibility_se) < 1e-12 &&
          Math.abs(slice.binder_min - b4Best.binder_b4) < 1e-12 &&
          Math.abs(slice.binder_min_se - b4Best.binder_b4_se) < 1e-12 &&
          slice.binder_min > 0 &&
          slice.binder_min < twoThirds + 0.02,
        `gate_p4_volume_slice_extrema: ${expectedLabel} V=${slice.volume_n41_target}`,
      )

      lnV.push(Math.log(slice.volume_n41_target))
      lnChi.push(Math.log(Math.max(slice.chi_max, 1e-12)))
      invV.push(1.0 / slice.volume_n41_target)
      b4Mins.push(slice.binder_min)
    }

    // Independently recompute OLS log-log slope alpha from (ln V, ln chi_max) to < 1e-6
    const refChiFit = ordinaryLeastSquaresFit(lnV, lnChi)
    check(
      Math.abs(tr.chi_scaling_fit_log_v.slope - refChiFit.slope) < 1e-6 &&
        Math.abs(tr.chi_scaling_fit_log_v.intercept - refChiFit.intercept) < 1e-6 &&
        Math.abs(tr.chi_scaling_fit_log_v.slope_se - refChiFit.slope_se) < 1e-6 &&
        Math.abs(tr.chi_scaling_fit_log_v.r_squared - refChiFit.r_squared) < 1e-6,
      `gate_p4_fss_ols_slope_recomputation: ${expectedLabel} got=${tr.chi_scaling_fit_log_v.slope} ref=${refChiFit.slope}`,
    )

    // Independently recompute OLS 1/V Binder extrapolation to < 1e-6
    const refB4Fit = ordinaryLeastSquaresFit(invV, b4Mins)
    check(
      Math.abs(tr.binder_extrapolation_inv_v.slope - refB4Fit.slope) < 1e-6 &&
        Math.abs(tr.binder_extrapolation_inv_v.intercept - refB4Fit.intercept) < 1e-6 &&
        Math.abs(tr.binder_extrapolation_inv_v.slope_se - refB4Fit.slope_se) < 1e-6 &&
        Math.abs(tr.binder_extrapolation_inv_v.r_squared - refB4Fit.r_squared) < 1e-6,
      `gate_p4_binder_extrap_recomputation: ${expectedLabel}`,
    )

    const lastSlice = tr.volumes[tr.volumes.length - 1]!
    check(
      Math.abs(tr.binder_min_largest_volume - lastSlice.binder_min) < 1e-12 &&
        Math.abs(tr.binder_min_largest_volume_se - lastSlice.binder_min_se) < 1e-12,
      `gate_p4_largest_volume_binder_match: ${expectedLabel}`,
    )

    // Independently recompute fail-closed order classification
    const alpha = refChiFit.slope
    const b4Inf = refB4Fit.intercept
    const lastB4 = lastSlice.binder_min
    let expectedOrder: string
    if (alpha >= 0.85 && lastB4 < twoThirds - 0.015 && b4Inf < twoThirds - 0.01) {
      expectedOrder = 'consistent_with_first_order'
    } else if (alpha < 0.85 && (lastB4 >= twoThirds - 0.02 || b4Inf >= twoThirds - 0.015)) {
      expectedOrder = 'consistent_with_second_order_or_continuous'
    } else if (alpha >= 0.85) {
      expectedOrder = 'first_order_susceptibility_scaling_finite_volume_binder_inconclusive'
    } else {
      expectedOrder = 'crossover_or_finite_volume_inconclusive'
    }
    check(
      tr.order_classification === expectedOrder,
      `gate_p4_order_classification_consistent: ${expectedLabel} got=${tr.order_classification} ref=${expectedOrder}`,
    )
  }

  verifyTransition(p4.transition_c_to_a, 'C_to_A', 'O_1')
  verifyTransition(p4.transition_c_to_cb_and_b, 'C_to_Cb_and_B', 'O_4')

  // Verify both FSS sweeps actually cross the targeted phase boundaries
  const caLastVol = p4.transition_c_to_a.volumes[p4.transition_c_to_a.volumes.length - 1]!
  check(
    caLastVol.sweep_points[caLastVol.sweep_points.length - 1]!.phase === 'A' &&
      caLastVol.sweep_points[caLastVol.sweep_points.length - 1]!.o1_stats.mean >
        caLastVol.sweep_points[0]!.o1_stats.mean + 0.03,
    'gate_p4_ca_crosses_into_phase_a',
  )
  const cbLastVol = p4.transition_c_to_cb_and_b.volumes[p4.transition_c_to_cb_and_b.volumes.length - 1]!
  const cbMaxO4 = Math.max(...cbLastVol.sweep_points.map(pt => pt.o4_stats.mean))
  const cbEndPt = cbLastVol.sweep_points[cbLastVol.sweep_points.length - 1]!
  check(
    cbLastVol.sweep_points.some(pt => pt.phase === 'B') &&
      cbEndPt.phase !== 'B' &&
      cbMaxO4 > cbEndPt.o4_stats.mean + 0.15,
    'gate_p4_cb_crosses_out_of_phase_b',
  )
  if (isFull) {
    // Full 5-volume FSS confirms C-A continuous/crossover scaling vs C-C_b-B first-order chi scaling
    // with honest finite-volume Binder cumulant classification (B_4(inf) < 2/3 - 0.01)
    check(
      p4.transition_c_to_a.order_classification === 'consistent_with_second_order_or_continuous' &&
        p4.transition_c_to_cb_and_b.chi_scaling_fit_log_v.slope >= 0.85 &&
        p4.transition_c_to_cb_and_b.binder_extrapolation_inv_v.intercept < 2 / 3 - 0.01 &&
        (p4.transition_c_to_cb_and_b.order_classification ===
          'first_order_susceptibility_scaling_finite_volume_binder_inconclusive' ||
          p4.transition_c_to_cb_and_b.order_classification === 'consistent_with_first_order'),
      'gate_p4_full_order_dichotomy',
    )
  }

  return checks
}

// ================================================================================================
// SMOKE-VS-FULL CROSS-CHECKS (RUN WHENEVER data/results-full.json IS PRESENT)
// ================================================================================================

function validateSmokeVsFullCrossChecks(
  smoke: PhaseDiagramPayload,
  full: PhaseDiagramPayload,
): number {
  let checks = 0
  const check = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(msg)
    checks += 1
  }

  // 1. Deterministic Pillar 1 micro-reversibility records must be bit-identical
  check(
    JSON.stringify(smoke.pillar1_manifold_and_detailed_balance.micro_reversibility_details) ===
      JSON.stringify(full.pillar1_manifold_and_detailed_balance.micro_reversibility_details),
    'gate_cross_p1_micro_reversibility_identical',
  )

  // 2. Pillar 1 exact Boltzmann checks: identical exact_mean & num_excited_states, strictly tighter SE in full
  const sBoltz = smoke.pillar1_manifold_and_detailed_balance.exact_boltzmann_checks
  const fBoltz = full.pillar1_manifold_and_detailed_balance.exact_boltzmann_checks
  check(sBoltz.length === fBoltz.length, 'gate_cross_p1_boltzmann_len')
  for (let i = 0; i < sBoltz.length; i++) {
    const sRow = sBoltz[i]!
    const fRow = fBoltz[i]!
    const zDiff = Math.abs(fRow.mc_mean - sRow.mc_mean) / Math.hypot(fRow.mc_se, sRow.mc_se)
    check(
      sRow.channel === fRow.channel &&
        sRow.num_excited_states === fRow.num_excited_states &&
        Math.abs(sRow.exact_mean - fRow.exact_mean) < 1e-12 &&
        fRow.mc_se < sRow.mc_se &&
        zDiff < 3.5,
      `gate_cross_p1_boltzmann_consistency: ${sRow.channel} zDiff=${zDiff}`,
    )
  }

  // 3. Pillar 1 seed scaling (T=10 full vs T=6 smoke) & mixed chain volume increase
  check(
    full.pillar1_manifold_and_detailed_balance.seed_24_cell_audit.n0 * 6 ===
      smoke.pillar1_manifold_and_detailed_balance.seed_24_cell_audit.n0 * 10 &&
      full.pillar1_manifold_and_detailed_balance.seed_16_cell_audit.n0 * 6 ===
        smoke.pillar1_manifold_and_detailed_balance.seed_16_cell_audit.n0 * 10 &&
      full.pillar1_manifold_and_detailed_balance.mixed_chain_attempted_moves >
        smoke.pillar1_manifold_and_detailed_balance.mixed_chain_attempted_moves,
    'gate_cross_p1_seed_and_chain_scaling',
  )

  // 4. Pillar 2: full phase grid strictly finer (48 vs 12) and full combined dataset resolves all 4 phases
  const fullCombinedPhases = Array.from(
    new Set<string>([
      ...full.pillar2_phase_diagram_and_universality.phases_observed,
      ...full.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b.volumes.flatMap(v =>
        v.sweep_points.map(pt => pt.phase),
      ),
    ]),
  ).sort()
  check(
    full.pillar2_phase_diagram_and_universality.phase_grid.length >
      smoke.pillar2_phase_diagram_and_universality.phase_grid.length &&
      JSON.stringify(fullCombinedPhases) ===
        JSON.stringify(smoke.pillar2_phase_diagram_and_universality.phases_observed),
    'gate_cross_p2_grid_refinement',
  )

  // 5. Pillar 3: full spectral diffusion reaches larger sigma_max, larger Phase C d_s(IR) toward 4D, and tight flat D_4 control
  check(
    full.pillar3_spectral_dimension_and_s4_profile.spectral_flat_d4_control.sigma_max >
      smoke.pillar3_spectral_dimension_and_s4_profile.spectral_flat_d4_control.sigma_max &&
      Math.abs(full.pillar3_spectral_dimension_and_s4_profile.spectral_flat_d4_control.ds_ir_mean - 4.0) < 0.09 &&
      full.pillar3_spectral_dimension_and_s4_profile.spectral_phase_c.ds_ir_mean >
        smoke.pillar3_spectral_dimension_and_s4_profile.spectral_phase_c.ds_ir_mean &&
      full.pillar3_spectral_dimension_and_s4_profile.spectral_phase_c.ds_ir_mean > 3.1 &&
      full.pillar3_spectral_dimension_and_s4_profile.phase_c_s4_profile_and_covariance.fit_r_squared > 0.50 &&
      full.pillar3_spectral_dimension_and_s4_profile.phase_c_s4_profile_and_covariance.num_configs >
        smoke.pillar3_spectral_dimension_and_s4_profile.phase_c_s4_profile_and_covariance.num_configs,
    'gate_cross_p3_full_spectral_and_s4',
  )

  // 6. Pillar 4: full FSS max volume strictly larger than smoke max volume on both transitions
  const sCaMaxV = Math.max(
    ...smoke.pillar4_finite_size_scaling_and_binder.transition_c_to_a.volumes.map(v => v.volume_n41_target),
  )
  const fCaMaxV = Math.max(
    ...full.pillar4_finite_size_scaling_and_binder.transition_c_to_a.volumes.map(v => v.volume_n41_target),
  )
  const sCbMaxV = Math.max(
    ...smoke.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b.volumes.map(v => v.volume_n41_target),
  )
  const fCbMaxV = Math.max(
    ...full.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b.volumes.map(v => v.volume_n41_target),
  )
  check(
    fCaMaxV > sCaMaxV && fCbMaxV > sCbMaxV,
    `gate_cross_p4_full_fss_max_volume: ca=${fCaMaxV}/${sCaMaxV} cb=${fCbMaxV}/${sCbMaxV}`,
  )

  return checks
}

// ================================================================================================
// MAIN VERIFIER + LEAN 4 DECLARATION AUDIT + 20 TARGET-GATE-GUARDED PAYLOAD MUTANTS
// ================================================================================================

function clonePayload(payload: PhaseDiagramPayload): PhaseDiagramPayload {
  return JSON.parse(JSON.stringify(payload)) as PhaseDiagramPayload
}

function assertTargetGateRejected(label: string, fn: () => void, expectedGate: RegExp): void {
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
  const crateDir = resolve(
    REPO_ROOT,
    'code/compute/physics/four-d-causal-triangulation-phase-diagram-rust',
  )
  const smokePath = resolve(crateDir, 'data/results-smoke.json')
  const fullPath = process.env.CDT4D_FULL_JSON_PATH
    ? resolve(process.env.CDT4D_FULL_JSON_PATH)
    : resolve(crateDir, 'data/results-full.json')
  const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/FourDCausalTriangulationPhaseDiagram.lean')

  if (!existsSync(smokePath) || !statSync(smokePath).isFile()) {
    throw new Error(`Missing smoke payload file: ${smokePath}`)
  }
  if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
    throw new Error(`Missing full payload file: ${fullPath}`)
  }
  if (!existsSync(leanPath) || !statSync(leanPath).isFile()) {
    throw new Error(`Missing Lean formalization file: ${leanPath}`)
  }

  const indepChecks = runIndependentMathAudit()

  const smokeRaw = readFileSync(smokePath, 'utf8')
  const fullRaw = readFileSync(fullPath, 'utf8')
  if (!/"master_seed"\s*:\s*2649045668219592742\b/.test(smokeRaw)) {
    throw new Error('gate_master_seed_exact_u64: smoke payload raw JSON master_seed mismatch')
  }
  if (!/"master_seed"\s*:\s*2649045668219592742\b/.test(fullRaw)) {
    throw new Error('gate_master_seed_exact_u64: full payload raw JSON master_seed mismatch')
  }

  const smokeData = JSON.parse(smokeRaw) as PhaseDiagramPayload
  const fullData = JSON.parse(fullRaw) as PhaseDiagramPayload

  const smokeChecks = validatePayload(smokeData, false)
  const fullChecks = validatePayload(fullData, true)
  const crossChecks = validateSmokeVsFullCrossChecks(smokeData, fullData)
  const mutantBase: PhaseDiagramPayload = fullData
  const mutantIsFull = true

  // Lean 4 static & declaration bridge audit
  let leanChecks = 0
  const leanSrc = readFileSync(leanPath, 'utf8')
  const parsed = parseLeanDeclarations(leanSrc)
  const expectedTheorems = [
    'thm_cdt4d_simplicial_closure_action_reduction_and_volume_threshold',
    'thm_cdt4d_ergodic_moves_and_detailed_balance_stationarity',
    'thm_cdt4d_s4_minisuperspace_profile_and_24cell_seed',
    'thm_cdt4d_fourth_order_cumulant_scaling_dichotomy_and_scope_boundary',
  ]
  for (const name of expectedTheorems) {
    if (!parsed.theorems.some(t => t.name === name && !t.isPrivate)) {
      throw new Error(`gate_lean_missing_theorem: ${name}`)
    }
    leanChecks += 1
  }
  const vacuityFindings = scanStaticVacuity(
    'FourDCausalTriangulationPhaseDiagram',
    leanSrc,
    parsed.defs,
    parsed.theorems,
  )
  const vacuityErrors = vacuityFindings.filter(f => f.severity === 'error')
  if (vacuityErrors.length > 0) {
    throw new Error(
      `gate_lean_vacuity: ${vacuityErrors.map(e => `${e.rule}:${e.symbol}`).join(', ')}`,
    )
  }
  leanChecks += 1
  if (/\bsorry\b|\badmit\b|^\s*axiom\b/m.test(leanSrc)) {
    throw new Error('gate_lean_forbidden_token: sorry/admit/axiom found')
  }
  leanChecks += 1

  // 20 strictly target-gate-guarded payload mutants spanning all 4 pillars and independent recomputations
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'M01_broken_dehn_sommerville_closure',
      description: 'Perturbing mixed-chain N_2^{TL} by +2 must trigger gate_p1_mixed_dehn_sommerville_closure',
      run: () =>
        assertTargetGateRejected(
          'M01_broken_dehn_sommerville_closure',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar1_manifold_and_detailed_balance.mixed_chain_post_audit.n2_tl += 2
            validatePayload(m, mutantIsFull)
          },
          /gate_p1_mixed_dehn_sommerville_closure/,
        ),
    },
    {
      id: 'M02',
      name: 'M02_nonzero_euler_characteristic',
      description: 'Setting mixed-chain euler_4d = 2 must trigger gate_p1_mixed_euler_zero',
      run: () =>
        assertTargetGateRejected(
          'M02_nonzero_euler_characteristic',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar1_manifold_and_detailed_balance.mixed_chain_post_audit.euler_4d = 2
            validatePayload(m, mutantIsFull)
          },
          /gate_p1_mixed_euler_zero/,
        ),
    },
    {
      id: 'M03',
      name: 'M03_nonzero_incremental_drift',
      description: 'Setting mixed-chain incremental_drift_zero = false must trigger gate_p1_mixed_incremental_drift_zero',
      run: () =>
        assertTargetGateRejected(
          'M03_nonzero_incremental_drift',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar1_manifold_and_detailed_balance.mixed_chain_post_audit.incremental_drift_zero = false
            validatePayload(m, mutantIsFull)
          },
          /gate_p1_mixed_incremental_drift_zero/,
        ),
    },
    {
      id: 'M04',
      name: 'M04_broken_micro_reversibility',
      description: 'Breaking m24_m42 canonical restore must trigger gate_p1_micro_reversibility_all_five',
      run: () =>
        assertTargetGateRejected(
          'M04_broken_micro_reversibility',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar1_manifold_and_detailed_balance.micro_reversibility_details[2]!.exact_canonical_restore = false
            validatePayload(m, mutantIsFull)
          },
          /gate_p1_micro_reversibility_all_five/,
        ),
    },
    {
      id: 'M05',
      name: 'M05_corrupted_boltzmann_exact_mean',
      description: 'Perturbing m46_m64_n41 exact_mean must trigger gate_p1_boltzmann_exact_mean',
      run: () =>
        assertTargetGateRejected(
          'M05_corrupted_boltzmann_exact_mean',
          () => {
            const m = clonePayload(mutantBase)
            const row = m.pillar1_manifold_and_detailed_balance.exact_boltzmann_checks[1]!
            row.exact_mean += 0.05
            row.z_score = Math.abs(row.mc_mean - row.exact_mean) / row.mc_se
            validatePayload(m, mutantIsFull)
          },
          /gate_p1_boltzmann_exact_mean/,
        ),
    },
    {
      id: 'M06',
      name: 'M06_boltzmann_z_score_violation',
      description: 'Shifting m28_m82_n0 mc_mean by +4.0 sigma must trigger gate_p1_boltzmann_z_score',
      run: () =>
        assertTargetGateRejected(
          'M06_boltzmann_z_score_violation',
          () => {
            const m = clonePayload(mutantBase)
            const row = m.pillar1_manifold_and_detailed_balance.exact_boltzmann_checks[0]!
            row.mc_mean = row.exact_mean + 4.0 * row.mc_se
            row.z_score = 4.0
            validatePayload(m, mutantIsFull)
          },
          /gate_p1_boltzmann_z_score/,
        ),
    },
    {
      id: 'M07',
      name: 'M07_missing_canonical_phase_cb',
      description: 'Erasing Phase C_b across all grids and sweeps must trigger gate_p2_all_four_phases_observed',
      run: () =>
        assertTargetGateRejected(
          'M07_missing_canonical_phase_cb',
          () => {
            const m = clonePayload(mutantBase)
            for (const pt of m.pillar2_phase_diagram_and_universality.phase_grid) {
              if (pt.phase === 'C_b') {
                pt.o1.mean = 0.055
                pt.o2.mean = 1.45
                pt.o3.mean = 0.0002
                pt.o4.mean = 0.06
                pt.max_slice_frac.mean = 1 / pt.t_slices + 0.02
                pt.phase = 'C'
              }
            }
            for (const tr of [
              m.pillar4_finite_size_scaling_and_binder.transition_c_to_a,
              m.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b,
            ]) {
              for (const vol of tr.volumes) {
                for (const spt of vol.sweep_points) {
                  if (spt.phase === 'C_b') spt.phase = 'C'
                }
              }
            }
            m.pillar2_phase_diagram_and_universality.phases_observed = Array.from(
              new Set(m.pillar2_phase_diagram_and_universality.phase_grid.map(pt => pt.phase)),
            ).sort()
            validatePayload(m, mutantIsFull)
          },
          /gate_p2_all_four_phases_observed/,
        ),
    },
    {
      id: 'M08',
      name: 'M08_phase_classification_mismatch',
      description: 'Mislabeling a Phase C grid point as Phase A must trigger gate_p2_phase_classification_consistent',
      run: () =>
        assertTargetGateRejected(
          'M08_phase_classification_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            const pt = m.pillar2_phase_diagram_and_universality.phase_grid.find(p => p.phase === 'C')!
            pt.phase = 'A'
            validatePayload(m, mutantIsFull)
          },
          /gate_p2_phase_classification_consistent/,
        ),
    },
    {
      id: 'M09',
      name: 'M09_phase_b_lacks_single_slice_collapse',
      description: 'Capping Phase B max_slice_frac below 0.70 must trigger gate_p2_phase_b_collapse',
      run: () =>
        assertTargetGateRejected(
          'M09_phase_b_lacks_single_slice_collapse',
          () => {
            const m = clonePayload(mutantBase)
            for (const pt of m.pillar2_phase_diagram_and_universality.phase_grid) {
              if (pt.phase === 'B') {
                pt.max_slice_frac.mean = 0.62
              }
            }
            validatePayload(m, mutantIsFull)
          },
          /gate_p2_phase_b_collapse/,
        ),
    },
    {
      id: 'M10',
      name: 'M10_hysteresis_z_formula_corrupted',
      description: 'Perturbing hysteresis delta_o1_sigma must trigger gate_p2_hysteresis_z_formula',
      run: () =>
        assertTargetGateRejected(
          'M10_hysteresis_z_formula_corrupted',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar2_phase_diagram_and_universality.hysteresis_checks[0]!.delta_o1_sigma += 1.0
            validatePayload(m, mutantIsFull)
          },
          /gate_p2_hysteresis_z_formula/,
        ),
    },
    {
      id: 'M11',
      name: 'M11_nonmonotonic_r2_kappa4_shift',
      description: 'Reversing kappa_4 shift at lambda_r2 = 0.05 must trigger gate_p2_r2_kappa4_monotonic_shift',
      run: () =>
        assertTargetGateRejected(
          'M11_nonmonotonic_r2_kappa4_shift',
          () => {
            const m = clonePayload(mutantBase)
            const probe = m.pillar2_phase_diagram_and_universality.curvature_squared_universality_probe
            probe[2]!.kappa_4_frozen = probe[0]!.kappa_4_frozen + 0.05
            validatePayload(m, mutantIsFull)
          },
          /gate_p2_r2_kappa4_monotonic_shift/,
        ),
    },
    {
      id: 'M12',
      name: 'M12_corrupted_ds_log_derivative',
      description: 'Perturbing Phase C d_s(sigma=5) decoupled from P(sigma) must trigger gate_p3_ds_log_deriv_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M12_corrupted_ds_log_derivative',
          () => {
            const m = clonePayload(mutantBase)
            const pt5 = m.pillar3_spectral_dimension_and_s4_profile.spectral_phase_c.curve_sampled.find(
              p => p.sigma === 5,
            )!
            pt5.ds += 0.15
            validatePayload(m, mutantIsFull)
          },
          /gate_p3_ds_log_deriv_recomputation/,
        ),
    },
    {
      id: 'M13',
      name: 'M13_inverted_phase_c_spectral_flow',
      description: 'Setting Phase C d_s(IR) < d_s(UV) must trigger gate_p3_phase_c_uv_to_ir_flow',
      run: () =>
        assertTargetGateRejected(
          'M13_inverted_phase_c_spectral_flow',
          () => {
            const m = clonePayload(mutantBase)
            const spC = m.pillar3_spectral_dimension_and_s4_profile.spectral_phase_c
            spC.ds_ir_mean = spC.ds_uv_mean - 0.3
            validatePayload(m, mutantIsFull)
          },
          /gate_p3_phase_c_uv_to_ir_flow/,
        ),
    },
    {
      id: 'M14',
      name: 'M14_phase_a_ds_outside_polymer_window',
      description: 'Setting Phase A d_s(IR) = 2.6 outside [1.0, 1.8] must trigger gate_p3_phase_a_branched_polymer_ds',
      run: () =>
        assertTargetGateRejected(
          'M14_phase_a_ds_outside_polymer_window',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar3_spectral_dimension_and_s4_profile.spectral_phase_a.ds_ir_mean = 2.6
            validatePayload(m, mutantIsFull)
          },
          /gate_p3_phase_a_branched_polymer_ds/,
        ),
    },
    {
      id: 'M15',
      name: 'M15_flat_d4_control_fourier_mismatch',
      description: 'Shifting flat D_4 control d_s(IR) to 3.95 must trigger gate_p3_flat_d4_exact_fourier_match',
      run: () =>
        assertTargetGateRejected(
          'M15_flat_d4_control_fourier_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar3_spectral_dimension_and_s4_profile.spectral_flat_d4_control.ds_ir_mean = 3.95
            validatePayload(m, mutantIsFull)
          },
          /gate_p3_flat_d4_exact_fourier_match/,
        ),
    },
    {
      id: 'M16',
      name: 'M16_s4_profile_poor_r_squared',
      description: 'Adding large sawtooth noise to mean_profile (R^2 < threshold) must trigger gate_p3_s4_fit_r_squared',
      run: () =>
        assertTargetGateRejected(
          'M16_s4_profile_poor_r_squared',
          () => {
            const m = clonePayload(mutantBase)
            const s4 = m.pillar3_spectral_dimension_and_s4_profile.phase_c_s4_profile_and_covariance
            for (let i = 0; i < s4.t_slices; i++) {
              s4.mean_profile[i] = s4.mean_profile[i]! + (i % 2 === 0 ? 35.0 : -35.0)
            }
            const mu = s4.mean_profile.reduce((a, b) => a + b, 0) / s4.t_slices
            let rss = 0
            let tss = 0
            for (let i = 0; i < s4.t_slices; i++) {
              const r = s4.mean_profile[i]! - s4.fit_profile[i]!
              const d = s4.mean_profile[i]! - mu
              rss += r * r
              tss += d * d
            }
            s4.fit_r_squared = Math.max(0, Math.min(1, 1 - rss / tss))
            s4.fit_rms_residual = Math.sqrt(rss / s4.t_slices)
            validatePayload(m, mutantIsFull)
          },
          /gate_p3_s4_fit_r_squared/,
        ),
    },
    {
      id: 'M17',
      name: 'M17_s4_kinetic_stiffness_mismatch',
      description: 'Perturbing S^4 effective_kinetic_stiffness_gamma must trigger gate_p3_s4_kinetic_stiffness_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M17_s4_kinetic_stiffness_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar3_spectral_dimension_and_s4_profile.phase_c_s4_profile_and_covariance.effective_kinetic_stiffness_gamma *= 1.5
            validatePayload(m, mutantIsFull)
          },
          /gate_p3_s4_kinetic_stiffness_recomputation/,
        ),
    },
    {
      id: 'M18',
      name: 'M18_fss_ols_slope_mismatch',
      description: 'Perturbing Pillar 4 C-to-Cb-B FSS OLS log-log slope alpha must trigger gate_p4_fss_ols_slope_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M18_fss_ols_slope_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar4_finite_size_scaling_and_binder.transition_c_to_cb_and_b.chi_scaling_fit_log_v.slope += 0.25
            validatePayload(m, mutantIsFull)
          },
          /gate_p4_fss_ols_slope_recomputation/,
        ),
    },
    {
      id: 'M19',
      name: 'M19_binder_exceeds_physical_two_thirds',
      description: 'Setting a primary Binder cumulant to 0.72 (> 2/3) must trigger gate_p4_binder_cauchy_schwarz_upper',
      run: () =>
        assertTargetGateRejected(
          'M19_binder_exceeds_physical_two_thirds',
          () => {
            const m = clonePayload(mutantBase)
            const vol0 = m.pillar4_finite_size_scaling_and_binder.transition_c_to_a.volumes[0]!
            const nonMinPt = vol0.sweep_points.find(
              pt => Math.abs(pt.o1_stats.binder_b4 - vol0.binder_min) > 1e-9,
            )!
            nonMinPt.o1_stats.binder_b4 = 0.72
            validatePayload(m, mutantIsFull)
          },
          /gate_p4_binder_cauchy_schwarz_upper/,
        ),
    },
    {
      id: 'M20',
      name: 'M20_forged_fss_order_classification',
      description: 'Forging inconsistent FSS order_classification must trigger gate_p4_order_classification_consistent',
      run: () =>
        assertTargetGateRejected(
          'M20_forged_fss_order_classification',
          () => {
            const m = clonePayload(mutantBase)
            const tr = m.pillar4_finite_size_scaling_and_binder.transition_c_to_a
            tr.order_classification =
              tr.order_classification === 'consistent_with_first_order'
                ? 'consistent_with_second_order_or_continuous'
                : 'consistent_with_first_order'
            validatePayload(m, mutantIsFull)
          },
          /gate_p4_order_classification_consistent/,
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

  const totalChecks = indepChecks + smokeChecks + fullChecks + crossChecks + leanChecks
  console.log(
    `PASS four-d-causal-triangulation-phase-diagram-lab: ${totalChecks} deterministic assertions (indep=${indepChecks}, smoke=${smokeChecks}, full=${fullChecks}, cross=${crossChecks}, lean=${leanChecks}) + ${mutantSummary.killed}/${mutantSummary.total} target-gate-guarded mutants killed`,
  )
}

void main().catch(err => {
  console.error(err)
  process.exit(1)
})
