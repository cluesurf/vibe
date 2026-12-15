#!/usr/bin/env tsx
// Fail-closed cross-verifier for One-Present Swap Test, Parameter-Free Self Boundaries, and 4D Autonomous Persistence.
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

const EPS = 1e-12

const REQUIRED_OPS_THEOREMS: readonly string[] = [
  'thm_ops_one_present_global_reversibility_and_swap_epiphenomenality',
  'thm_ops_parameter_free_laminar_self_boundary_and_zoom_invariance',
  'thm_ops_bare_3434_ballistic_dispersal_vs_4d_autonomous_persistence',
  'thm_ops_toom_membrane_erosion_and_ternary_pless_holographic_floor',
  'thm_ops_c_odd_valence_neutrality_and_autonomous_sign_preservation',
  'thm_ops_two_model_qualia_and_present_state_scope_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const ANTIPODAL_D4_PAIRS: readonly [number, number][] = [
  [0, 3],
  [1, 2],
  [4, 7],
  [5, 6],
  [8, 11],
  [9, 10],
  [12, 15],
  [13, 14],
  [16, 19],
  [17, 18],
  [20, 23],
  [21, 22],
]

const MESH6_NEIGHBORS: readonly (readonly number[])[] = [
  [1, 3],
  [0, 2],
  [1, 3, 5],
  [0, 2, 4],
  [3, 5],
  [2, 4],
]

// =================================================================================================
// Report Schema Types
// =================================================================================================

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

interface VibePresentObservables {
  self_coherence_a: number
  awareness_ab_coupling: number
  agency_gain_flux_a: number
  c_odd_valence_a: number
}

interface SwapTestConformanceAudit {
  backward_beats: number
  forward_beats: number
  global_reversibility_roundtrip_errors: number
  past_initial_state_diff_count: number
  present_ab_state_diff_count: number
  max_future_ab_diff_across_16_beats: number
  max_observable_diff_across_16_beats: number
  present_observables_shared: VibePresentObservables
  missing_blanket_present_a_diff: number
  missing_blanket_future_a_diff: number
  missing_tone_prev_present_now_diff: number
  missing_tone_prev_future_a_diff: number
  counterfeit_history_metric_a: number
  counterfeit_history_metric_b: number
  counterfeit_history_metric_diff: number
  quantum_ab_match_trace_distance: number
  quantum_future_a_trace_distance_with_blanket: number
  quantum_bare_a_match_trace_distance: number
  quantum_future_a_trace_distance_without_blanket: number
  passed: boolean
}

interface ZoomScaleRow {
  scale_label: string
  dock_count: number
  self_cluster_size: number
  exact_cut_self: number
  exact_volume_self: number
  exact_volume_complement: number
  exact_cheeger_self: number
  gomory_hu_recovers_exact_self: boolean
  gomory_hu_minimum_cheeger: number
  submodularity_checks: number
  submodularity_violations: number
}

interface SnapshotBoundaryAndZoomAudit {
  zoom_scales: ZoomScaleRow[]
  cheeger_zoom_max_drift: number
  cut_zoom_max_drift: number
  volume_zoom_max_drift: number
  adaptive_self_min_cheeger: number
  fixed_fill_uniform_min_cheeger: number
  fixed_fill_ratio_over_adaptive: number
  fixed_fill_isolates_self_cluster: boolean
  grain_control_card_fine_recovers_cluster: boolean
  grain_control_card_coarse_recovers_cluster: boolean
  grain_control_card_fine_min: number
  grain_control_card_coarse_min: number
  grain_control_cheeger_fine_min: number
  grain_control_cheeger_coarse_min: number
  grain_control_cheeger_drift: number
  passed: boolean
}

interface PersistenceComparisonRow {
  linear_size: number
  inverse_temperature: number
  gamma_4d_ratio: number
  tau_4d_qldpc_active: number
  tau_2d_toric_control: number
  tau_supercritical_control: number
  ratio_4d_over_2d: number
  poisson_max_relative_residual: number
}

interface ToomAndPlessSummary {
  toom_2d_shapes_all_eroded: boolean
  toom_2d_max_steps_to_zero: number
  toom_1d_strings_all_frozen: boolean
  pless_self_dual_exact: boolean
  pless_codewords_checked: number
  pless_min_distance_24_12: number
  pless_punctured_23_1_distance: number
  pless_coupled_24_covering_radius_dx: number
}

interface COddValencePersistenceSummary {
  d4_antipodal_pairs_verified: number
  balanced_dipoles_checked: number
  max_abs_net_charge: number
  c_odd_antisymmetry_violations: number
  vacuum_valence: number
  max_abs_neutral_valence: number
  veil_swap_charge_and_reunion_violations: number
  protected_valence_sign_tau_l16_beta2: number
  unprotected_2d_valence_sign_tau_l16_beta2: number
  valence_sign_protection_separation_ratio: number
}

interface AutonomousPersistenceToomPlessValenceAudit {
  hyperbolic_shells_0_to_6: number[]
  hyperbolic_effective_rho_24: number
  hyperbolic_rho_ceiling: number
  persistence_max_poisson_residual: number
  persistence_rows: PersistenceComparisonRow[]
  l16_beta2_separation_4d_over_2d: number
  toom_and_pless: ToomAndPlessSummary
  c_odd_valence: COddValencePersistenceSummary
  passed: boolean
}

interface EpistemicScopeAndSubstrateAudit {
  state_space_cardinality: number
  beats_checked: number
  state_time_points_checked: number
  observable_trajectory_discrepancies: number
  qualia_predicate_differing_states: number
  unified_substrate_cheeger_phi: number
  split_substrate_cheeger_phi: number
  substrate_boundary_separation: number
  abstract_program_discrepancies: number
  passed: boolean
}

interface OnePresentSwapAndAutonomousBoundaryPayload {
  schema_version: string
  mode: string
  deterministic_zero_prng: boolean
  swap_test_conformance_audit: SwapTestConformanceAudit
  snapshot_boundary_and_zoom_audit: SnapshotBoundaryAndZoomAudit
  autonomous_persistence_toom_pless_and_valence_audit: AutonomousPersistenceToomPlessValenceAudit
  epistemic_scope_and_substrate_audit: EpistemicScopeAndSubstrateAudit
  all_checks_passed: boolean
}

interface OnePresentSwapAndAutonomousBoundaryReport {
  payload_sha256: string
  payload: OnePresentSwapAndAutonomousBoundaryPayload
}

// =================================================================================================
// Gate Harness Helpers
// =================================================================================================

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(
  id: string,
  name: string,
  fn: () => string | Promise<string>,
): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

function stripRustComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  assert(/^[0-9a-f]{64}$/.test(expectedHex), `${label}: invalid 64-hex payload_sha256`)
  const lines = rawJson.split('\n')
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: missing canonical "payload": { block`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && (l === '  },' || l === '  }'))
  assert(endIdx > startIdx, `${label}: missing closing payload block`)
  const inner = lines.slice(startIdx + 1, endIdx).map((l) => {
    assert(l.startsWith('  '), `${label}: unexpected indent inside payload block`)
    return l.slice(2)
  })
  const canonicalPayload = ['{', ...inner, '}', ''].join('\n')
  const computedHex = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedHex === expectedHex,
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact payload_sha256 ${expectedHex}`,
  )
}

// =================================================================================================
// Independent TypeScript Cross-Check Implementations (Zero PRNG)
// =================================================================================================

function antipodalPort(port: number): number {
  return 4 * Math.floor(port / 4) + (3 - (port % 4))
}

function tritToTone(trit: number): number {
  const m = ((trit % 3) + 3) % 3
  return m === 0 ? 0 : m === 1 ? 1 : -1
}

function balancedDipoleTemplatePort(port: number): number {
  return port % 4 < 2 ? 1 : -1
}

interface DockState24Ts {
  toneNow: number[]
  tonePrev: number[]
  gains: number[]
}

function cloneMesh6(m: DockState24Ts[]): DockState24Ts[] {
  return m.map((d) => ({
    toneNow: [...d.toneNow],
    tonePrev: [...d.tonePrev],
    gains: [...d.gains],
  }))
}

function mesh6StepForwardTs(
  state: DockState24Ts[],
  bathDrive: number[],
  dropPrev = false,
): DockState24Ts[] {
  const mid = cloneMesh6(state)
  for (const d of [0, 2, 4]) {
    for (let p = 0; p < 24; p++) {
      const ap = antipodalPort(p)
      let acc = 0
      for (const nb of MESH6_NEIGHBORS[d]!) acc += state[nb]!.toneNow[ap]!
      if (d === 4) acc += bathDrive[p]!
      const delta = (state[d]!.gains[p]! * acc) % 3
      const prevTerm = dropPrev ? 0 : state[d]!.tonePrev[p]!
      mid[d]!.toneNow[p] = (prevTerm + delta) % 3
      mid[d]!.tonePrev[p] = state[d]!.toneNow[p]!
    }
  }
  const out = cloneMesh6(mid)
  for (const d of [1, 3, 5]) {
    for (let p = 0; p < 24; p++) {
      const ap = antipodalPort(p)
      let acc = 0
      for (const nb of MESH6_NEIGHBORS[d]!) acc += mid[nb]!.toneNow[ap]!
      if (d === 5) acc += bathDrive[ap]!
      const delta = (mid[d]!.gains[p]! * acc) % 3
      const prevTerm = dropPrev ? 0 : mid[d]!.tonePrev[p]!
      out[d]!.toneNow[p] = (prevTerm + delta) % 3
      out[d]!.tonePrev[p] = mid[d]!.toneNow[p]!
    }
  }
  return out
}

function mesh6StepBackwardTs(state: DockState24Ts[], bathDrive: number[]): DockState24Ts[] {
  const mid = cloneMesh6(state)
  for (const d of [1, 3, 5]) {
    for (let p = 0; p < 24; p++) {
      const ap = antipodalPort(p)
      let acc = 0
      for (const nb of MESH6_NEIGHBORS[d]!) acc += state[nb]!.toneNow[ap]!
      if (d === 5) acc += bathDrive[ap]!
      const delta = (state[d]!.gains[p]! * acc) % 3
      mid[d]!.toneNow[p] = state[d]!.tonePrev[p]!
      mid[d]!.tonePrev[p] = (state[d]!.toneNow[p]! + 3 - delta) % 3
    }
  }
  const out = cloneMesh6(mid)
  for (const d of [0, 2, 4]) {
    for (let p = 0; p < 24; p++) {
      const ap = antipodalPort(p)
      let acc = 0
      for (const nb of MESH6_NEIGHBORS[d]!) acc += mid[nb]!.toneNow[ap]!
      if (d === 4) acc += bathDrive[p]!
      const delta = (mid[d]!.gains[p]! * acc) % 3
      out[d]!.toneNow[p] = mid[d]!.tonePrev[p]!
      out[d]!.tonePrev[p] = (mid[d]!.toneNow[p]! + 3 - delta) % 3
    }
  }
  return out
}

function abClosedStepForwardTs(state: DockState24Ts[], extInput: [number[], number[]]): DockState24Ts[] {
  const mid = cloneMesh6(state)
  // Stage 1: update even docks {0, 2} strictly from docks {1, 3} + external input into dock 2 (zero read of docks 4..6)
  for (const d of [0, 2]) {
    for (let p = 0; p < 24; p++) {
      const ap = antipodalPort(p)
      let acc = state[1]!.toneNow[ap]! + state[3]!.toneNow[ap]!
      if (d === 2) acc += extInput[1]![ap]!
      const delta = (state[d]!.gains[p]! * acc) % 3
      mid[d]!.toneNow[p] = (state[d]!.tonePrev[p]! + delta) % 3
      mid[d]!.tonePrev[p] = state[d]!.toneNow[p]!
    }
  }
  // Stage 2: update odd docks {1, 3} strictly from updated docks {0, 2} + external input into dock 3 (zero read of docks 4..6)
  const out = cloneMesh6(mid)
  for (const d of [1, 3]) {
    for (let p = 0; p < 24; p++) {
      const ap = antipodalPort(p)
      let acc = mid[0]!.toneNow[ap]! + mid[2]!.toneNow[ap]!
      if (d === 3) acc += extInput[0]![ap]!
      const delta = (mid[d]!.gains[p]! * acc) % 3
      out[d]!.toneNow[p] = (mid[d]!.tonePrev[p]! + delta) % 3
      out[d]!.tonePrev[p] = mid[d]!.toneNow[p]!
    }
  }
  return out
}

function subsetDiffCountTs(a: DockState24Ts[], b: DockState24Ts[], docks: number[]): number {
  let diff = 0
  for (const d of docks) {
    for (let p = 0; p < 24; p++) {
      if (a[d]!.toneNow[p] !== b[d]!.toneNow[p]) diff++
      if (a[d]!.tonePrev[p] !== b[d]!.tonePrev[p]) diff++
      if (a[d]!.gains[p] !== b[d]!.gains[p]) diff++
    }
  }
  return diff
}

function measureVibeObservablesTs(state: DockState24Ts[]): VibePresentObservables {
  let coh = 0
  for (let p = 0; p < 24; p++) {
    coh += tritToTone(state[0]!.toneNow[p]!) * tritToTone(state[1]!.toneNow[antipodalPort(p)]!)
  }
  let ab = 0
  for (let p = 0; p < 24; p++) {
    const ap = antipodalPort(p)
    ab += tritToTone(state[0]!.toneNow[p]!) * tritToTone(state[3]!.toneNow[ap]!)
    ab += tritToTone(state[1]!.toneNow[p]!) * tritToTone(state[2]!.toneNow[ap]!)
  }
  let flux = 0
  for (let d = 0; d < 2; d++) {
    for (let p = 0; p < 24; p++) {
      flux += state[d]!.gains[p]! * (tritToTone(state[d]!.toneNow[p]!) - tritToTone(state[d]!.tonePrev[p]!))
    }
  }
  let val = 0
  for (let d = 0; d < 2; d++) {
    for (let p = 0; p < 24; p++) {
      val += balancedDipoleTemplatePort(p) * tritToTone(state[d]!.toneNow[p]!)
    }
  }
  return {
    self_coherence_a: coh / 24,
    awareness_ab_coupling: ab / 48,
    agency_gain_flux_a: flux / 48,
    c_odd_valence_a: val,
  }
}

function runSwapTestTs(opts?: {
  perturbBlanket?: boolean
  perturbPrev?: boolean
  dropPrevReversibility?: boolean
}) {
  const shared: DockState24Ts[] = Array.from({ length: 6 }, (_, d) => {
    const toneNow = new Array<number>(24).fill(0)
    const tonePrev = new Array<number>(24).fill(0)
    const gains = Array.from({ length: 24 }, (__, p) => ((d + p) % 3 === 0 ? 2 : 1))
    for (const [pos, neg] of ANTIPODAL_D4_PAIRS) {
      const t = d < 2 ? ((d + pos) % 4 === 0 ? 0 : 1) : (d + pos) % 3
      toneNow[pos] = t
      toneNow[neg] = (3 - t) % 3
      const pt = (2 * d + pos + 1) % 3
      tonePrev[pos] = pt
      tonePrev[neg] = (3 - pt) % 3
    }
    return { toneNow, tonePrev, gains }
  })

  const seqBackA = Array.from({ length: 8 }, (_, step) =>
    Array.from({ length: 24 }, (__, p) => (step + p) % 3),
  )
  const seqBackB = Array.from({ length: 8 }, (_, step) =>
    Array.from({ length: 24 }, (__, p) => (2 * step + p + 1) % 3),
  )

  const sharedB = cloneMesh6(shared)
  for (let p = 0; p < 24; p++) {
    sharedB[4]!.toneNow[p] = (sharedB[4]!.toneNow[p]! + 1) % 3
    sharedB[4]!.tonePrev[p] = (sharedB[4]!.tonePrev[p]! + 2) % 3
    sharedB[4]!.gains[p] = sharedB[4]!.gains[p] === 1 ? 2 : 1
    sharedB[5]!.toneNow[p] = (sharedB[5]!.toneNow[p]! + 2) % 3
    sharedB[5]!.tonePrev[p] = (sharedB[5]!.tonePrev[p]! + 1) % 3
    sharedB[5]!.gains[p] = sharedB[5]!.gains[p] === 1 ? 2 : 1
  }
  if (opts?.perturbBlanket) {
    for (let p = 0; p < 24; p++) {
      sharedB[2]!.toneNow[p] = (sharedB[2]!.toneNow[p]! + 1) % 3
      sharedB[3]!.toneNow[p] = (sharedB[3]!.toneNow[p]! + 2) % 3
    }
  }
  if (opts?.perturbPrev) {
    for (let p = 0; p < 24; p++) {
      sharedB[0]!.tonePrev[p] = (sharedB[0]!.tonePrev[p]! + 1) % 3
    }
  }

  let curA = cloneMesh6(shared)
  let curB = cloneMesh6(sharedB)
  const pastA: DockState24Ts[][] = [cloneMesh6(curA)]
  const pastB: DockState24Ts[][] = [cloneMesh6(curB)]
  let roundtripErrors = 0
  for (let step = 7; step >= 0; step--) {
    const prevA = mesh6StepBackwardTs(curA, seqBackA[step]!)
    const chkA = mesh6StepForwardTs(prevA, seqBackA[step]!, opts?.dropPrevReversibility)
    if (subsetDiffCountTs(chkA, curA, [0, 1, 2, 3, 4, 5]) !== 0) roundtripErrors++
    curA = prevA
    pastA.push(cloneMesh6(curA))

    const prevB = mesh6StepBackwardTs(curB, seqBackB[step]!)
    const chkB = mesh6StepForwardTs(prevB, seqBackB[step]!, opts?.dropPrevReversibility)
    if (subsetDiffCountTs(chkB, curB, [0, 1, 2, 3, 4, 5]) !== 0) roundtripErrors++
    curB = prevB
    pastB.push(cloneMesh6(curB))
  }
  pastA.reverse()
  pastB.reverse()

  const histMetric = (traj: DockState24Ts[][]): number => {
    let total = 0
    for (const st of traj) {
      for (let d = 0; d < 2; d++) {
        for (let p = 0; p < 24; p++) {
          total += st[d]!.toneNow[p]! * (p + 1)
        }
      }
    }
    return total / traj.length
  }

  const fwdInputs: [number[], number[]][] = Array.from({ length: 16 }, (_, step) => [
    Array.from({ length: 24 }, (__, p) => (step + 2 * p) % 3),
    Array.from({ length: 24 }, (__, p) => (3 * step + p + 1) % 3),
  ])

  let fwdA = cloneMesh6(pastA[8]!)
  let fwdB = cloneMesh6(pastB[8]!)
  const sharedObs = measureVibeObservablesTs(fwdA)
  let maxFutureAbDiff = 0
  let maxFutureADiff = 0
  let maxObsDiff = 0
  for (const inp of fwdInputs) {
    fwdA = abClosedStepForwardTs(fwdA, inp)
    fwdB = abClosedStepForwardTs(fwdB, inp)
    maxFutureAbDiff = Math.max(maxFutureAbDiff, subsetDiffCountTs(fwdA, fwdB, [0, 1, 2, 3]))
    maxFutureADiff = Math.max(maxFutureADiff, subsetDiffCountTs(fwdA, fwdB, [0, 1]))
    const oa = measureVibeObservablesTs(fwdA)
    const ob = measureVibeObservablesTs(fwdB)
    maxObsDiff = Math.max(
      maxObsDiff,
      Math.abs(oa.self_coherence_a - ob.self_coherence_a),
      Math.abs(oa.awareness_ab_coupling - ob.awareness_ab_coupling),
      Math.abs(oa.agency_gain_flux_a - ob.agency_gain_flux_a),
      Math.abs(oa.c_odd_valence_a - ob.c_odd_valence_a),
    )
  }

  return {
    roundtripErrors,
    pastInitialDiff: subsetDiffCountTs(pastA[0]!, pastB[0]!, [0, 1, 2, 3]),
    presentAbDiff: subsetDiffCountTs(pastA[8]!, pastB[8]!, [0, 1, 2, 3]),
    maxFutureAbDiff,
    maxFutureADiff,
    maxObsDiff,
    sharedObs,
    counterfeitDiff: Math.abs(histMetric(pastA) - histMetric(pastB)),
  }
}

function cutVolCheegerTs(
  w: number[][],
  side: boolean[],
): { cut: number; volS: number; volC: number; phi: number } {
  const n = w.length
  let cut = 0
  let volS = 0
  let volC = 0
  for (let i = 0; i < n; i++) {
    let rowSum = 0
    for (let j = 0; j < n; j++) rowSum += w[i]![j]!
    if (side[i]) {
      volS += rowSum
      for (let j = 0; j < n; j++) {
        if (!side[j]) cut += w[i]![j]!
      }
    } else {
      volC += rowSum
    }
  }
  const denom = Math.min(volS, volC)
  return { cut, volS, volC, phi: denom > 0 ? cut / denom : Number.POSITIVE_INFINITY }
}

function pairSnapshotWeightTs(
  tonesI: number[],
  gainsI: number[],
  tonesJ: number[],
  gainsJ: number[],
): number {
  let align = 0
  for (let p = 0; p < 24; p++) {
    if (tonesI[p] === tonesJ[p]) align += gainsI[p]! * gainsJ[p]!
  }
  return align / 24
}

function coarseGrain2To1Ts(w: number[][], dropSelfLoops = false): number[][] {
  const n = w.length
  const nc = n / 2
  const out = Array.from({ length: nc }, () => new Array<number>(nc).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const bi = Math.floor(i / 2)
      const bj = Math.floor(j / 2)
      if (dropSelfLoops && bi === bj) continue
      out[bi]![bj]! += w[i]![j]!
    }
  }
  return out
}

function build64DockSnapshotTs(adaptive: boolean): number[][] {
  const n = 64
  const tones = Array.from({ length: n }, (_, d) =>
    Array.from({ length: 24 }, (__, p) =>
      adaptive && d < 16 ? balancedDipoleTemplatePort(p) : p % 2 === 0 ? 1 : -1,
    ),
  )
  const gains = Array.from({ length: n }, (_, d) =>
    new Array<number>(24).fill(adaptive && d < 16 ? 2.5 : 1.5),
  )
  const w = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  if (adaptive) {
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const wt = pairSnapshotWeightTs(tones[i]!, gains[i]!, tones[j]!, gains[j]!)
        w[i]![j] = wt
        w[j]![i] = wt
      }
    }
    for (let i = 16; i < 64; i++) {
      for (const step of [1, 3, 7, 13, 19, 25]) {
        const j = 16 + ((i - 16 + step) % 48)
        if (i !== j) {
          const wt = pairSnapshotWeightTs(tones[i]!, gains[i]!, tones[j]!, gains[j]!)
          w[i]![j] = wt
          w[j]![i] = wt
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      const u = 4 * k
      const v = 16 + 12 * k
      const wt = pairSnapshotWeightTs(tones[u]!, gains[u]!, tones[v]!, gains[v]!)
      w[u]![v] = wt
      w[v]![u] = wt
    }
  } else {
    for (let i = 0; i < n; i++) {
      for (const step of [1, 3, 7, 13, 19, 27, 31]) {
        const j = (i + step) % n
        if (i !== j) {
          const wt = pairSnapshotWeightTs(tones[i]!, gains[i]!, tones[j]!, gains[j]!)
          w[i]![j] = wt
          w[j]![i] = wt
        }
      }
    }
  }
  return w
}

function buildGrainW6Ts(): number[][] {
  const g6 = Array.from({ length: 6 }, () => new Array<number>(6).fill(0))
  const addE = (u: number, v: number, val: number) => {
    g6[u]![v] = val
    g6[v]![u] = val
  }
  addE(1, 2, 10)
  addE(2, 3, 10)
  addE(1, 3, 10)
  addE(0, 1, 0.7)
  addE(0, 2, 0.7)
  addE(0, 3, 0.8)
  addE(4, 5, 20)
  addE(2, 4, 1.5)
  addE(3, 5, 1.5)
  return g6
}

function buildSplitSubstrateW6Ts(): number[][] {
  const w = Array.from({ length: 6 }, () => new Array<number>(6).fill(0))
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      if (i !== j && ((i < 3 && j < 3) || (i >= 3 && j >= 3))) {
        w[i]![j] = 1.0
      }
    }
  }
  return w
}

function runEpistemicAndSubstrateTs() {
  const g6 = buildGrainW6Ts()
  const split6 = buildSplitSubstrateW6Ts()
  const unifiedPhi = cutVolCheegerTs(g6, [true, true, true, true, false, false]).phi
  const splitPhi = cutVolCheegerTs(split6, [true, true, true, false, false, false]).phi
  let obsDiffs = 0
  let qualiaDiffs = 0
  let abstractProgDiffs = 0
  const qExp = (_s: number): number => 1
  const qZmb = (_s: number): number => 0
  for (let s = 0; s < 4; s++) {
    if (qExp(s) !== qZmb(s)) qualiaDiffs++
    let xExp = s
    let xZmb = s
    let sUnified = s
    let sSplit = s
    for (let b = 0; b < 16; b++) {
      xExp = (xExp + 1) % 4
      xZmb = (xZmb + 1) % 4
      if (xExp !== xZmb) obsDiffs++
      sUnified = (sUnified + 1) % 4
      sSplit = (sSplit + 1) % 4
      if (sUnified !== sSplit) abstractProgDiffs++
    }
  }
  return {
    unifiedPhi,
    splitPhi,
    separation: Math.abs(unifiedPhi - splitPhi),
    obsDiffs,
    qualiaDiffs,
    abstractProgDiffs,
  }
}

function runGrain65ControlTs() {
  const g6 = Array.from({ length: 6 }, () => new Array<number>(6).fill(0))
  const addE = (u: number, v: number, val: number) => {
    g6[u]![v] = val
    g6[v]![u] = val
  }
  addE(1, 2, 10)
  addE(2, 3, 10)
  addE(1, 3, 10)
  addE(0, 1, 0.7)
  addE(0, 2, 0.7)
  addE(0, 3, 0.8)
  addE(4, 5, 20)
  addE(2, 4, 1.5)
  addE(3, 5, 1.5)
  const g5 = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
  const map65 = (i: number) => (i < 5 ? i : 4)
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      g5[map65(i)]![map65(j)]! += g6[i]![j]!
    }
  }
  const exhaust = (w: number[][]) => {
    const n = w.length
    let bestCard = Number.POSITIVE_INFINITY
    let bestCardMask = 0
    let bestPhi = Number.POSITIVE_INFINITY
    let bestPhiMask = 0
    for (let mask = 1; mask < (1 << n) - 1; mask++) {
      const side = Array.from({ length: n }, (_, i) => ((mask >> i) & 1) === 1)
      const { cut, phi } = cutVolCheegerTs(w, side)
      let k = 0
      for (const b of side) if (b) k++
      const cardVal = cut / Math.min(k, n - k)
      if (cardVal < bestCard - 1e-12) {
        bestCard = cardVal
        bestCardMask = mask
      }
      if (phi < bestPhi - 1e-12) {
        bestPhi = phi
        bestPhiMask = mask
      }
    }
    return { bestCard, bestCardMask, bestPhi, bestPhiMask }
  }
  const f6 = exhaust(g6)
  const f5 = exhaust(g5)
  return {
    cardFineMin: f6.bestCard,
    cardFineOk: f6.bestCardMask === 0b001111 || f6.bestCardMask === 0b110000,
    cardCoarseMin: f5.bestCard,
    cardCoarseOk: f5.bestCardMask === 0b01111 || f5.bestCardMask === 0b10000,
    phiFineMin: f6.bestPhi,
    phiFineOk: f6.bestPhiMask === 0b001111 || f6.bestPhiMask === 0b110000,
    phiCoarseMin: f5.bestPhi,
    phiCoarseOk: f5.bestPhiMask === 0b01111 || f5.bestPhiMask === 0b10000,
  }
}

function exactKarlinMcGregorTs(lambda: number[], mu: number[]): number {
  const n = lambda.length
  const delta = new Array<number>(n).fill(0)
  delta[0] = 1 / lambda[0]!
  for (let i = 1; i < n; i++) {
    delta[i] = (1 + mu[i]! * delta[i - 1]!) / lambda[i]!
  }
  let h0 = 0
  for (let i = 0; i < n; i++) h0 += delta[i]!
  return h0
}

function computePersistenceL16Beta2Ts(beta = 2.0, zeroBarrier2d = false): {
  tau4d: number
  tau2d: number
  tauHot: number
} {
  const l = 16
  const eExt = 3.0 / (1.0 + Math.exp(2.0 * beta))
  const bInt = zeroBarrier2d ? eExt : 1.5 / (1.0 + Math.exp(-2.0 * beta))
  const vol4 = l * l * l * l
  const lam4 = new Array<number>(l).fill(eExt)
  const mu4 = new Array<number>(l).fill(bInt)
  lam4[0] = vol4 * eExt
  mu4[0] = 0
  const tau4d = exactKarlinMcGregorTs(lam4, mu4)

  const vol2 = l * l
  const lam2 = new Array<number>(l).fill(1.0)
  const mu2 = new Array<number>(l).fill(1.0)
  lam2[0] = vol2 / (1.0 + Math.exp(2.0 * beta))
  mu2[0] = 0
  const tau2d = exactKarlinMcGregorTs(lam2, mu2)

  const eHot = 3.0 / (1.0 + Math.exp(2.0 * 0.15))
  const bHot = 1.5 / (1.0 + Math.exp(-2.0 * 0.15))
  const lamH = new Array<number>(l).fill(eHot)
  const muH = new Array<number>(l).fill(bHot)
  lamH[0] = vol4 * eHot
  muH[0] = 0
  const tauHot = exactKarlinMcGregorTs(lamH, muH)

  return { tau4d, tau2d, tauHot }
}

function runToom1DFreezeTs(strLen: number): { weightAfter100: number; strictlyFixed: boolean } {
  const ring = 32
  let st = new Array<number>(ring).fill(0)
  for (let i = 0; i < strLen; i++) st[10 + i] = 1
  const init = [...st]
  for (let step = 0; step < 100; step++) {
    const next = new Array<number>(ring).fill(0)
    for (let i = 0; i < ring; i++) {
      const s = st[(i + ring - 1) % ring]! + st[i]! + st[(i + 1) % ring]!
      next[i] = s >= 2 ? 1 : 0
    }
    st = next
  }
  const weightAfter100 = st.reduce((a, b) => a + b, 0)
  const strictlyFixed = st.every((v, i) => v === init[i])
  return { weightAfter100, strictlyFixed }
}

function runValenceCheckTs(opts?: { unbalanced?: boolean; cEvenSquare?: boolean }) {
  const s = new Array<number>(24).fill(0)
  for (const [pos, neg] of ANTIPODAL_D4_PAIRS) {
    s[pos] = 1
    s[neg] = opts?.unbalanced ? 1 : -1
  }
  const netCharge = s.reduce((a, b) => a + b, 0)
  const evalVal = (cfg: number[]) => {
    let acc = 0
    for (let p = 0; p < 24; p++) {
      const w = balancedDipoleTemplatePort(p)
      acc += opts?.cEvenSquare ? cfg[p]! * cfg[p]! : w * cfg[p]!
    }
    return acc
  }
  const vPos = evalVal(s)
  const vNeg = evalVal(s.map((x) => -x))
  const vVac = evalVal(new Array<number>(24).fill(0))
  return { netCharge, vPos, vNeg, vVac, antisymmetric: vNeg === -vPos }
}

function assertRustReportInvariants(
  report: OnePresentSwapAndAutonomousBoundaryReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.schema_version === 'one-present-swap-and-autonomous-boundary-v1',
    `${expectedMode}: unexpected schema_version=${p.schema_version}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.deterministic_zero_prng === true, `${expectedMode}: deterministic_zero_prng must be true`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const a1 = p.swap_test_conformance_audit
  assert(
    a1.passed &&
      a1.global_reversibility_roundtrip_errors === 0 &&
      a1.past_initial_state_diff_count > 0 &&
      a1.present_ab_state_diff_count === 0 &&
      a1.max_future_ab_diff_across_16_beats === 0 &&
      a1.max_observable_diff_across_16_beats < EPS &&
      a1.missing_blanket_present_a_diff === 0 &&
      a1.missing_blanket_future_a_diff > 0 &&
      a1.missing_tone_prev_present_now_diff === 0 &&
      a1.missing_tone_prev_future_a_diff > 0 &&
      a1.counterfeit_history_metric_diff > 1.0 &&
      a1.quantum_ab_match_trace_distance < EPS &&
      a1.quantum_future_a_trace_distance_with_blanket < EPS &&
      a1.quantum_bare_a_match_trace_distance < EPS &&
      a1.quantum_future_a_trace_distance_without_blanket > 0.1,
    `${expectedMode}: Audit 1 swap-test invariant failed`,
  )

  const a2 = p.snapshot_boundary_and_zoom_audit
  assert(
    a2.passed &&
      a2.zoom_scales.length === 4 &&
      a2.zoom_scales.every((r) => r.gomory_hu_recovers_exact_self && r.submodularity_violations === 0) &&
      a2.cheeger_zoom_max_drift < EPS &&
      a2.cut_zoom_max_drift < EPS &&
      a2.volume_zoom_max_drift < EPS &&
      !a2.fixed_fill_isolates_self_cluster &&
      a2.fixed_fill_ratio_over_adaptive > 50.0 &&
      a2.grain_control_card_fine_recovers_cluster &&
      !a2.grain_control_card_coarse_recovers_cluster &&
      Math.abs(a2.grain_control_cheeger_fine_min - 3 / 43) < EPS &&
      a2.grain_control_cheeger_drift < EPS,
    `${expectedMode}: Audit 2 snapshot-zoom invariant failed`,
  )

  const a3 = p.autonomous_persistence_toom_pless_and_valence_audit
  assert(
    a3.passed &&
      a3.hyperbolic_effective_rho_24 < a3.hyperbolic_rho_ceiling &&
      a3.persistence_max_poisson_residual < 1e-13 &&
      a3.l16_beta2_separation_4d_over_2d > 2.0e19 &&
      a3.toom_and_pless.toom_2d_shapes_all_eroded &&
      a3.toom_and_pless.toom_1d_strings_all_frozen &&
      a3.toom_and_pless.pless_self_dual_exact &&
      a3.toom_and_pless.pless_min_distance_24_12 === 9 &&
      a3.toom_and_pless.pless_punctured_23_1_distance === 8 &&
      a3.toom_and_pless.pless_coupled_24_covering_radius_dx === 6 &&
      a3.c_odd_valence.d4_antipodal_pairs_verified === 12 &&
      a3.c_odd_valence.max_abs_net_charge === 0 &&
      a3.c_odd_valence.c_odd_antisymmetry_violations === 0 &&
      a3.c_odd_valence.vacuum_valence === 0 &&
      a3.c_odd_valence.max_abs_neutral_valence === 24 &&
      a3.c_odd_valence.veil_swap_charge_and_reunion_violations === 0,
    `${expectedMode}: Audit 3 autonomous persistence / valence invariant failed`,
  )

  const a4 = p.epistemic_scope_and_substrate_audit
  assert(
    a4.passed &&
      a4.observable_trajectory_discrepancies === 0 &&
      a4.qualia_predicate_differing_states === 4 &&
      a4.abstract_program_discrepancies === 0 &&
      Math.abs(a4.substrate_boundary_separation - 3 / 43) < EPS,
    `${expectedMode}: Audit 4 epistemic scope invariant failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Verification Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/one-present-swap-and-autonomous-boundary-rust')
  const binPath = resolve(ROOT, 'target/release/one-present-swap-and-autonomous-boundary-rust')

  const reportBox: {
    smokeRaw: string
    fullRaw: string
    smoke: OnePresentSwapAndAutonomousBoundaryReport | null
    full: OnePresentSwapAndAutonomousBoundaryReport | null
  } = { smokeRaw: '', fullRaw: '', smoke: null, full: null }

  // Gate 1: cargo_and_rust_hygiene
  await runGate('G01', 'cargo_and_rust_hygiene', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(
      readFileSync(cargoPath, 'utf8'),
      'one-present-swap-and-autonomous-boundary-rust/Cargo.toml',
    )

    for (const [label, p] of [
      ['src/lib.rs', libPath],
      ['src/main.rs', mainPath],
    ] as const) {
      const rs = readFileSync(p, 'utf8')
      assert(rs.includes('#![forbid(unsafe_code)]'), `${label} missing #![forbid(unsafe_code)]`)
      assert(rs.includes('#![deny(warnings)]'), `${label} missing #![deny(warnings)]`)
      const codeOnly = stripRustComments(rs)
      assert(!/\bunsafe\s*\{/.test(codeOnly), `unsafe block found in ${label}`)
      assert(
        !/\b(rand::|rand_chacha|rand_distr|StdRng|ChaCha|thread_rng|SmallRng)\b/.test(codeOnly),
        `PRNG reference found in ${label}`,
      )
      assert(!/\bHashMap\b/.test(codeOnly), `HashMap found in ${label}`)
      assert(!/\bHashSet\b/.test(codeOnly), `HashSet found in ${label}`)
    }

    return 'Cargo.toml curated, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet'
  })

  // Gate 2: rust_locked_build_and_canonical_sha256
  await runGate('G02', 'rust_locked_build_and_canonical_sha256', () => {
    const build = spawnSync(
      'cargo',
      [
        'build',
        '--manifest-path',
        resolve(ROOT, 'Cargo.toml'),
        '--locked',
        '--release',
        '-p',
        'one-present-swap-and-autonomous-boundary-rust',
      ],
      { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    )
    assert(build.status === 0, `cargo build --locked --release failed: ${build.stderr}`)
    assert(existsSync(binPath), `Missing compiled binary: ${binPath}`)

    const runSmoke1 = spawnSync(binPath, ['--mode', 'smoke'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(runSmoke1.status === 0, `Live --mode smoke failed: ${runSmoke1.stderr}`)
    const runSmoke2 = spawnSync(binPath, ['--mode', 'smoke'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(runSmoke2.status === 0, `Live --mode smoke repeat failed: ${runSmoke2.stderr}`)
    assert(runSmoke1.stdout === runSmoke2.stdout, 'Smoke mode output is not bit-identical')

    const smokeRep = JSON.parse(runSmoke1.stdout) as OnePresentSwapAndAutonomousBoundaryReport
    verifyPayloadSha256(runSmoke1.stdout, smokeRep.payload_sha256, 'live-smoke')
    assertRustReportInvariants(smokeRep, 'smoke')
    reportBox.smokeRaw = runSmoke1.stdout
    reportBox.smoke = smokeRep

    let fullTag = 'smoke-only'
    if (!ALLOW_SMOKE) {
      const runFull1 = spawnSync(binPath, ['--mode', 'full'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(runFull1.status === 0, `Live --mode full failed: ${runFull1.stderr}`)
      const runFull2 = spawnSync(binPath, ['--mode', 'full'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(runFull2.status === 0, `Live --mode full repeat failed: ${runFull2.stderr}`)
      assert(runFull1.stdout === runFull2.stdout, 'Full mode output is not bit-identical')

      const fullRep = JSON.parse(runFull1.stdout) as OnePresentSwapAndAutonomousBoundaryReport
      verifyPayloadSha256(runFull1.stdout, fullRep.payload_sha256, 'live-full')
      assertRustReportInvariants(fullRep, 'full')
      assert(
        smokeRep.payload_sha256 !== fullRep.payload_sha256,
        'smoke and full payload_sha256 must differ cleanly by mode',
      )
      reportBox.fullRaw = runFull1.stdout
      reportBox.full = fullRep
      fullTag = `full=${fullRep.payload_sha256}`
    }

    return `Locked release binary bit-exact: smoke=${smokeRep.payload_sha256.slice(0, 12)}, ${fullTag}`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload

    // 3.1 Swap Test exact parity (including negative-control divergence counts)
    const tsSwap = runSwapTestTs()
    const tsSwapNoBlanket = runSwapTestTs({ perturbBlanket: true })
    const tsSwapNoPrev = runSwapTestTs({ perturbPrev: true })
    const rSwap = p.swap_test_conformance_audit
    assert(tsSwap.roundtripErrors === 0 && rSwap.global_reversibility_roundtrip_errors === 0, 'Swap roundtrip mismatch')
    assert(tsSwap.pastInitialDiff === rSwap.past_initial_state_diff_count, 'Swap past diff mismatch')
    assert(tsSwap.presentAbDiff === 0 && tsSwap.maxFutureAbDiff === 0, 'Swap future identity mismatch')
    assert(
      tsSwapNoBlanket.maxFutureADiff === rSwap.missing_blanket_future_a_diff,
      `Missing-blanket future diff mismatch: TS=${tsSwapNoBlanket.maxFutureADiff} vs Rust=${rSwap.missing_blanket_future_a_diff}`,
    )
    assert(
      tsSwapNoPrev.maxFutureADiff === rSwap.missing_tone_prev_future_a_diff,
      `Missing-tone-prev future diff mismatch: TS=${tsSwapNoPrev.maxFutureADiff} vs Rust=${rSwap.missing_tone_prev_future_a_diff}`,
    )
    assertClose(tsSwap.sharedObs.self_coherence_a, rSwap.present_observables_shared.self_coherence_a, EPS, 'self_coherence_a')
    assertClose(tsSwap.sharedObs.awareness_ab_coupling, rSwap.present_observables_shared.awareness_ab_coupling, EPS, 'awareness_ab_coupling')
    assertClose(tsSwap.sharedObs.agency_gain_flux_a, rSwap.present_observables_shared.agency_gain_flux_a, EPS, 'agency_gain_flux_a')
    assert(tsSwap.sharedObs.c_odd_valence_a === rSwap.present_observables_shared.c_odd_valence_a, 'c_odd_valence_a mismatch')
    assertClose(tsSwap.counterfeitDiff, rSwap.counterfeit_history_metric_diff, EPS, 'counterfeit_history_metric_diff')

    // 3.2 Snapshot 64 -> 32 -> 16 -> 8 zoom invariance & grain65 control
    let w = build64DockSnapshotTs(true)
    for (let idx = 0; idx < 4; idx++) {
      const n = w.length
      const side = Array.from({ length: n }, (_, i) => i < n / 4)
      const { cut, volS, volC, phi } = cutVolCheegerTs(w, side)
      const row = p.snapshot_boundary_and_zoom_audit.zoom_scales[idx]!
      assertClose(cut, row.exact_cut_self, EPS, `Zoom scale ${idx} cut`)
      assertClose(volS, row.exact_volume_self, EPS, `Zoom scale ${idx} volume self`)
      assertClose(volC, row.exact_volume_complement, EPS, `Zoom scale ${idx} volume complement`)
      assertClose(phi, row.exact_cheeger_self, EPS, `Zoom scale ${idx} Cheeger`)
      if (idx < 3) w = coarseGrain2To1Ts(w)
    }
    const g65 = runGrain65ControlTs()
    assert(g65.cardFineOk && !g65.cardCoarseOk && g65.phiFineOk && g65.phiCoarseOk, 'grain65 TS parity failed')
    assertClose(g65.cardFineMin, p.snapshot_boundary_and_zoom_audit.grain_control_card_fine_min, EPS, 'grain65 card fine')
    assertClose(g65.cardCoarseMin, p.snapshot_boundary_and_zoom_audit.grain_control_card_coarse_min, EPS, 'grain65 card coarse')
    assertClose(g65.phiFineMin, p.snapshot_boundary_and_zoom_audit.grain_control_cheeger_fine_min, EPS, 'grain65 phi fine')
    assertClose(g65.phiCoarseMin, p.snapshot_boundary_and_zoom_audit.grain_control_cheeger_coarse_min, EPS, 'grain65 phi coarse')

    // 3.3 Karlin-McGregor persistence L=16 beta=2.0 & valence parity
    const km = computePersistenceL16Beta2Ts(2.0, false)
    const r3 = p.autonomous_persistence_toom_pless_and_valence_audit
    const sepRel = Math.abs(km.tau4d / km.tau2d - r3.l16_beta2_separation_4d_over_2d) / r3.l16_beta2_separation_4d_over_2d
    assert(sepRel < 1e-12, `Karlin-McGregor separation rel diff ${sepRel}`)
    const valTs = runValenceCheckTs()
    assert(
      valTs.netCharge === 0 && valTs.vPos === 24 && valTs.vNeg === -24 && valTs.vVac === 0 && valTs.antisymmetric,
      'TS C-odd valence check failed',
    )

    // 3.4 Epistemic scope (QualiaIndependence) & substrate-vs-simulation Cheeger parity
    const ts4 = runEpistemicAndSubstrateTs()
    const r4 = p.epistemic_scope_and_substrate_audit
    assert(
      ts4.obsDiffs === r4.observable_trajectory_discrepancies &&
        ts4.qualiaDiffs === r4.qualia_predicate_differing_states &&
        ts4.abstractProgDiffs === r4.abstract_program_discrepancies,
      'Audit 4 discrete discrepancy parity mismatch',
    )
    assertClose(ts4.unifiedPhi, r4.unified_substrate_cheeger_phi, EPS, 'Audit 4 unified substrate phi')
    assertClose(ts4.splitPhi, r4.split_substrate_cheeger_phi, EPS, 'Audit 4 split substrate phi')
    assertClose(ts4.separation, r4.substrate_boundary_separation, EPS, 'Audit 4 substrate separation')

    return `All 4 independent TS cross-checks match Rust (${p.mode}) within 1e-12 (sep=${(km.tau4d / km.tau2d).toExponential(2)}x)`
  })

  // Gate 4: lean4_kernel_and_axiom_crosscheck
  await runGate('G04', 'lean4_kernel_and_axiom_crosscheck', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/OnePresentSwapAndAutonomousBoundary.lean')
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')
    assert(
      src.includes('public import Work.HyperbolicAutonomousQECAndStateBoundaries'),
      'Lean file must directly import Work.HyperbolicAutonomousQECAndStateBoundaries',
    )

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 80, `Top /-! ... -/ must close cleanly (got line ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_OPS_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    // Live #print axioms verification against compiled Lean 4.35.0 kernel
    const checkInput = [
      'import Vibe.OnePresentSwapAndAutonomousBoundary',
      'open Vibe.OnePresentSwapAndAutonomousBoundary',
      ...REQUIRED_OPS_THEOREMS.map((t) => `#print axioms ${t}`),
      '',
    ].join('\n')
    const axRes = spawnSync(
      'elan',
      [
        'run',
        'leanprover/lean4:v4.35.0',
        'lake',
        '--dir',
        resolve(ROOT, 'code/proof'),
        'env',
        'lean',
        '--stdin',
      ],
      { input: checkInput, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 },
    )
    assert(axRes.status === 0, `Lean #print axioms failed: ${axRes.stderr || axRes.stdout}`)
    const out = axRes.stdout
    for (const thm of REQUIRED_OPS_THEOREMS) {
      const re = new RegExp(
        `'Vibe\\.OnePresentSwapAndAutonomousBoundary\\.${thm}' depends on axioms: \\[([^\\]]+)\\]`,
      )
      const m = re.exec(out)
      assert(m !== null, `Missing #print axioms output for ${thm}`)
      const axioms = m[1]!
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      assert(axioms.length > 0, `Empty axiom list for ${thm}`)
      for (const ax of axioms) {
        assert(ALLOWED_LEAN_AXIOMS.has(ax), `Disallowed Lean axiom ${ax} on ${thm}`)
      }
    }

    return '6/6 thm_ops_* theorems verified in Lean 4.35.0 kernel with strictly [propext, Classical.choice, Quot.sound] and 0 forbidden constructs'
  })

  // Gate 5: technical_note_crosscheck
  await runGate('G05', 'technical_note_crosscheck', () => {
    const notePath = resolve(ROOT, 'note/one-present-swap-and-autonomous-boundary.md')
    assert(existsSync(notePath), `Missing technical note: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')
    assert(!note.includes('\u2014'), 'Em-dash found in note/one-present-swap-and-autonomous-boundary.md')
    assert(!note.includes(';'), 'Semicolon found in note/one-present-swap-and-autonomous-boundary.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in note')
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    assert(!leakRe.test(note), 'Private/local path leak detected in note')

    for (const thm of REQUIRED_OPS_THEOREMS) {
      assert(note.includes(thm), `Note missing theorem reference: ${thm}`)
    }
    assert(note.includes('QualiaIndependence'), 'Note missing QualiaIndependence scope boundary')
    if (reportBox.full !== null) {
      assert(
        note.includes(reportBox.full.payload_sha256),
        `Note missing current full payload_sha256 ${reportBox.full.payload_sha256}`,
      )
    }

    return 'All 6 thm_ops_* theorems + full payload_sha256 cited, 0 em-dashes/semicolons/leaks, QualiaIndependence boundary present'
  })

  // Gate 6: live_mutant_negative_controls (12 live computational mutants)
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'missing_blanket_breaks_future_identity',
      description: 'Matching only bare subsystem A while perturbing Markov blanket B causes future divergence on A',
      run: () => {
        const base = runSwapTestTs()
        assert(base.maxFutureADiff === 0, 'M01 baseline must have 0 future diff')
        const mut = runSwapTestTs({ perturbBlanket: true })
        assertMutantRejected(() => mut.maxFutureADiff === 0, 'M01 missing blanket must diverge')
      },
    },
    {
      id: 'M02',
      name: 'missing_tone_prev_breaks_present_state_sufficiency',
      description: 'Perturbing tone_prev while matching (tone_now, gains) breaks future identity (proving Item 4)',
      run: () => {
        const base = runSwapTestTs()
        assert(base.maxFutureADiff === 0, 'M02 baseline must have 0 future diff')
        const mut = runSwapTestTs({ perturbPrev: true })
        assertMutantRejected(() => mut.maxFutureADiff === 0, 'M02 missing tone_prev must diverge')
      },
    },
    {
      id: 'M03',
      name: 'irreversible_rule_breaks_backward_roundtrip',
      description: 'Dropping tone_prev in forward beat breaks exact two-sided reversibility',
      run: () => {
        const base = runSwapTestTs()
        assert(base.roundtripErrors === 0, 'M03 baseline must be exactly reversible')
        const mut = runSwapTestTs({ dropPrevReversibility: true })
        assertMutantRejected(() => mut.roundtripErrors === 0, 'M03 irreversible beat must fail roundtrip')
      },
    },
    {
      id: 'M04',
      name: 'counterfeit_history_functional_caught_by_swap_test',
      description: 'Time-averaged past functional disagrees across histories sharing identical (A, B) present state',
      run: () => {
        const base = runSwapTestTs()
        assert(base.maxObsDiff < EPS, 'M04 present observables must agree')
        assertMutantRejected(() => base.counterfeitDiff < EPS, 'M04 history-leaking metric must fail swap test')
      },
    },
    {
      id: 'M05',
      name: 'cardinality_normalization_flips_under_zoom',
      description: 'Naive cardinality-normalized cut flips minimizer on grainW6 -> grainW5 under 2:1 blocking',
      run: () => {
        const g65 = runGrain65ControlTs()
        assert(g65.phiFineOk && g65.phiCoarseOk, 'M05 Cheeger must stay invariant across zoom')
        assertMutantRejected(
          () => g65.cardFineOk && g65.cardCoarseOk,
          'M05 naive cardinality normalization must flip under coarse-graining',
        )
      },
    },
    {
      id: 'M06',
      name: 'fixed_fill_uniform_bath_yields_no_isolated_self',
      description: 'Uniform fixed-fill 64-dock bath produces Cheeger conductance > 50x higher than adaptive self',
      run: () => {
        const wAdapt = build64DockSnapshotTs(true)
        const wFixed = build64DockSnapshotTs(false)
        const side16 = Array.from({ length: 64 }, (_, i) => i < 16)
        const phiAdapt = cutVolCheegerTs(wAdapt, side16).phi
        const phiFixed = cutVolCheegerTs(wFixed, side16).phi
        assert(phiAdapt < 0.01, 'M06 adaptive self must have ultra-low Cheeger conductance')
        assertMutantRejected(() => phiFixed < 0.05, 'M06 fixed-fill uniform bath must not isolate a low-conductance self')
      },
    },
    {
      id: 'M07',
      name: 'dropping_self_loops_breaks_cheeger_rg_invariance',
      description: 'Coarse-graining 64 -> 32 without preserving internal self-loop volume breaks exact Cheeger invariance',
      run: () => {
        const w64 = build64DockSnapshotTs(true)
        const phi64 = cutVolCheegerTs(w64, Array.from({ length: 64 }, (_, i) => i < 16)).phi
        const w32Good = coarseGrain2To1Ts(w64, false)
        const phi32Good = cutVolCheegerTs(w32Good, Array.from({ length: 32 }, (_, i) => i < 8)).phi
        assert(Math.abs(phi64 - phi32Good) < EPS, 'M07 proper blocking must have 0 Cheeger drift')
        const w32Bad = coarseGrain2To1Ts(w64, true)
        const phi32Bad = cutVolCheegerTs(w32Bad, Array.from({ length: 32 }, (_, i) => i < 8)).phi
        assertMutantRejected(
          () => Math.abs(phi64 - phi32Bad) < EPS,
          'M07 dropping self-loop volume must break Cheeger zoom invariance',
        )
      },
    },
    {
      id: 'M08',
      name: 'zero_barrier_2d_toric_collapses_exponential_persistence',
      description: 'Setting B_int = E_ext (2D zero-barrier) destroys 4D exponential persistence separation',
      run: () => {
        const base = computePersistenceL16Beta2Ts(2.0, false)
        assert(base.tau4d / base.tau2d > 2.0e19, 'M08 baseline 4D active QEC must exceed 2e19x separation')
        const mut = computePersistenceL16Beta2Ts(2.0, true)
        assertMutantRejected(
          () => mut.tau4d / mut.tau2d > 1e6,
          'M08 zero-barrier 2D control must collapse exponential persistence',
        )
      },
    },
    {
      id: 'M09',
      name: 'supercritical_hot_bath_collapses_4d_persistence',
      description: 'Raising temperature to beta = 0.15 (B_int < E_ext) collapses persistence below 2D control',
      run: () => {
        const base = computePersistenceL16Beta2Ts(2.0, false)
        assert(base.tau4d > 1e20, 'M09 cold 4D active persistence must exceed 1e20')
        assertMutantRejected(
          () => base.tauHot > 1e4,
          'M09 hot supercritical bath must collapse persistence',
        )
      },
    },
    {
      id: 'M10',
      name: 'one_dimensional_majority_freezes_string_defects',
      description: '1D symmetric majority fails to erode length-3 string defect over 100 steps',
      run: () => {
        const res = runToom1DFreezeTs(3)
        assert(res.strictlyFixed, 'M10 1D string must stay fixed')
        assertMutantRejected(
          () => res.weightAfter100 === 0,
          'M10 1D majority must fail to erode string defects',
        )
      },
    },
    {
      id: 'M11',
      name: 'unbalanced_dipole_and_c_even_reading_break_key5_valence',
      description: 'Unbalanced dipole breaks Q=0 neutrality, and C-even squared reading breaks V(-s) = -V(s)',
      run: () => {
        const base = runValenceCheckTs()
        assert(base.netCharge === 0 && base.antisymmetric && base.vPos === 24, 'M11 baseline Key 5 must hold')
        const mutCharge = runValenceCheckTs({ unbalanced: true })
        assertMutantRejected(() => mutCharge.netCharge === 0, 'M11a unbalanced dipole must break Q = 0')
        const mutEven = runValenceCheckTs({ cEvenSquare: true })
        assertMutantRejected(() => mutEven.antisymmetric, 'M11b C-even reading must break C-odd antisymmetry')
      },
    },
    {
      id: 'M12',
      name: 'tampered_json_payload_and_scope_mutation_rejected',
      description: 'Flipping one byte in JSON fails canonical SHA-256, and mutating observable discrepancies fails invariants',
      run: () => {
        const smokeRep = reportBox.smoke
        assert(smokeRep !== null && reportBox.smokeRaw.length > 0, 'M12 smoke report required')
        const tampered = reportBox.smokeRaw.replace('"pless_min_distance_24_12": 9', '"pless_min_distance_24_12": 8')
        assert(tampered !== reportBox.smokeRaw, 'M12 tamper must alter JSON')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, smokeRep.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered JSON must fail SHA-256')

        const mutated = JSON.parse(reportBox.smokeRaw) as OnePresentSwapAndAutonomousBoundaryReport
        mutated.payload.epistemic_scope_and_substrate_audit.observable_trajectory_discrepancies = 1
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated observable discrepancy must be rejected')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed across all 4 audits + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'one-present-swap-and-autonomous-boundary',
          mode: activeReport?.payload.mode ?? 'unknown',
          payload_sha256: activeReport?.payload_sha256 ?? null,
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(
      `\n=== one-present-swap-and-autonomous-boundary (${activeReport?.payload.mode ?? 'unknown'}) ===`,
    )
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
