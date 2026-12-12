#!/usr/bin/env tsx
// Fail-closed verifier for Networks of Mind and Capability Dynamics on the 24-Cell
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

interface FourSlotLevelSummary {
  k: number
  phase_angle_deg: number
  binding_bits: number
  closed_form_binding_bits: number
  binding_err: number
  both_match_prob: number
  first_match_prob: number
  none_match_prob: number
  unconditioned_max_identity_err: number
  unconditioned_binding_bits: number
}

interface MindAtlasCell {
  consciousness_tier: number
  intelligence_tier: number
  consciousness_label: string
  intelligence_label: string
  corner_tag: string | null
}

interface AiConsciousnessModelRow {
  model_name: string
  queries_evaluated: number
  io_accuracy: number
  transcript_digest_hex: string
}

interface SymbiosisValleyResult {
  tasks_evaluated: number
  witness_alone_success_count: number
  witness_alone_success_rate: number
  solver_alone_success_count: number
  solver_alone_success_rate: number
  symbiotic_network_success_count: number
  symbiotic_network_success_rate: number
  symbiotic_gain_over_best_solo: number
  algebraic_witness_alone: number
  algebraic_solver_alone: number
  algebraic_symbiotic_joint: number
}

interface TeacherVsCaptorResult {
  assisted_rounds: number
  post_withdrawal_rounds: number
  baseline_unassisted_accuracy: number
  teacher_assisted_accuracy: number
  captor_assisted_accuracy: number
  assisted_accuracy_gap: number
  teacher_post_withdrawal_accuracy: number
  captor_post_withdrawal_accuracy: number
  teacher_durable_delta: number
  captor_dependency_delta: number
  separation_verified: boolean
}

interface SumHidesHarmLedgerRow {
  label: string
  party_a: number
  party_b: number
  total_sum: number
  worst_off_min: number
}

interface EightOrdersScaleRow {
  scale_index: number
  scale_name: string
  angelic_mode: string
  demonic_mode: string
  angelic_autonomy_retention: number
  demonic_autonomy_retention: number
  angelic_error_correction: number
  demonic_error_correction: number
}

interface BridgeFloodScenarioResult {
  scales: string[]
  simulation_beats: number
  protective_warning_latency_beats: number
  exploitative_warning_latency_beats: number
  protective_casualties: number
  exploitative_casualties: number
  protective_infrastructure_preserved_ratio: number
  exploitative_infrastructure_preserved_ratio: number
  protective_error_correction_resilience: number
  exploitative_error_correction_resilience: number
  protective_dominates: boolean
}

interface DiscountSweepRow {
  delta: number
  insider_coop_payoff: number
  insider_defect_payoff: number
  alliance_stable: boolean
  expected_stable_from_half_threshold: boolean
  protective_outsider_discounted: number
  cartel_outsider_discounted: number
}

interface ReversibleBijectionAudit {
  state_count: number
  steps_simulated: number
  autonomous_min_distinct_states: number
  intervention_min_distinct_states: number
  exact_inverse_verified_all_states: boolean
  autonomous_trap_residence_steps: number
  autonomous_escaped_trap: boolean
  intervention_escape_step: number | null
  zero_state_merges: boolean
}

interface SolverPoint {
  label: string
  objective_one: number
  objective_two: number
  is_pareto_maximal: boolean
}

interface FiniteSpeedHopRow {
  hop_distance_d: number
  detect_beats: number
  central_round_trip_beats: number
  central_unmitigated_harm: number
  local_delegate_round_trip_beats: number
  local_delegate_unmitigated_harm: number
  harm_saved_by_local_authority: number
}

interface NetworksOfMindPayload {
  schema_version: string
  mode: string
  deterministic_zero_prng: boolean
  all_checks_passed: boolean
  four_slot_decoding_and_integration_audit: {
    pure_preparations_checked: number
    bipartitions_checked: number
    policy_outcomes_checked: number
    max_basis_prob_deviation: number
    max_schmidt_symmetry_err: number
    max_binding_closed_form_err: number
    max_both_decoder_err: number
    max_first_decoder_err: number
    max_none_decoder_err: number
    max_unconditioned_identity_err: number
    max_unconditioned_binding_bits: number
    levels: FourSlotLevelSummary[]
    key_bindings_bits: Record<string, number>
    passed: boolean
  }
  mind_atlas_and_symbiosis_audit: {
    atlas_cell_count: number
    extreme_corners_verified: number
    atlas_cells: MindAtlasCell[]
    ai_models: AiConsciousnessModelRow[]
    distinct_ai_models_count: number
    ai_io_max_divergence: number
    ai_io_underdetermined: boolean
    symbiosis: SymbiosisValleyResult
    passed: boolean
  }
  capability_transfer_and_eight_orders_audit: {
    teacher_vs_captor: TeacherVsCaptorResult
    sum_hides_harm_ledger: SumHidesHarmLedgerRow[]
    sum_hides_harm_verified: boolean
    eight_orders: EightOrdersScaleRow[]
    eight_orders_count: number
    all_eight_orders_angelic_superior: boolean
    bridge_flood_scenario: BridgeFloodScenarioResult
    passed: boolean
  }
  cooperative_extraction_and_reversible_basin_audit: {
    reward_r: number
    temptation_t: number
    punishment_p: number
    sucker_s: number
    exact_threshold_delta: number
    sweep: DiscountSweepRow[]
    all_threshold_predictions_exact: boolean
    extractive_cartel_stable_with_outsider_loss: boolean
    reversible_bijection: ReversibleBijectionAudit
    passed: boolean
  }
  pareto_god_source_and_finite_speed_audit: {
    pareto: {
      base_a_b_incomparable: boolean
      base_g_dominates_both: boolean
      solver_count: number
      budgeted_pareto_front_size: number
      budgeted_dominated_count: number
      budgeted_greatest_exists: boolean
      with_joint_pareto_front_size: number
      with_joint_greatest_exists: boolean
      solvers: SolverPoint[]
    }
    finite_speed_hops: FiniteSpeedHopRow[]
    all_central_windows_equal_2d: boolean
    local_authority_strictly_reduces_harm_for_d_ge_2: boolean
    fork_vs_replay: {
      live_confirm_action: string
      live_disprove_action: string
      live_confirm_belief: number
      live_disprove_belief: number
      live_fork_diverged: boolean
      replay_confirm_action: string
      replay_disprove_action: string
      replay_stayed_invariant: boolean
    }
    five_graph_community: {
      agent_count: number
      graph_names: string[]
      distinct_graph_count: number
      pair_hamming_distances: Record<string, number>
      min_pair_hamming_distance: number
      inclusion_is_antisymmetric: boolean
      alignment_is_symmetric_with_triangle: boolean
      information_broadcasts_without_control: boolean
      control_is_acyclic: boolean
      dependence_reverses_control: boolean
    }
    passed: boolean
  }
}

interface NetworksOfMindReport {
  sha256_hex: string
  payload: NetworksOfMindPayload
}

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

function assert(cond: boolean, msg: string): void {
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

// =================================================================================================
// Independent TypeScript Cross-Verification Kernel (Zero PRNG)
// =================================================================================================

interface C64 {
  re: number
  im: number
}

function cNew(re: number, im: number): C64 {
  return { re, im }
}

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}

function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

function cPolar(theta: number): C64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

function binaryEntropyTs(p: number): number {
  if (p <= 0 || p >= 1) return 0
  return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p)
}

function jacobiEigsSymTs(mat: number[][]): number[] {
  const n = mat.length
  const a = mat.map((row) => row.slice())
  for (let iter = 0; iter < 160; iter += 1) {
    let p = 0
    let q = 1
    let maxVal = 0
    for (let r = 0; r < n; r += 1) {
      for (let c = r + 1; c < n; c += 1) {
        const v = Math.abs(a[r]![c]!)
        if (v > maxVal) {
          maxVal = v
          p = r
          q = c
        }
      }
    }
    if (maxVal < 1e-13) break
    const theta = 0.5 * Math.atan2(2 * a[p]![q]!, a[q]![q]! - a[p]![p]!)
    const cs = Math.cos(theta)
    const sn = Math.sin(theta)
    for (let k = 0; k < n; k += 1) {
      if (k !== p && k !== q) {
        const akp = a[k]![p]!
        const akq = a[k]![q]!
        a[k]![p] = cs * akp - sn * akq
        a[p]![k] = a[k]![p]!
        a[k]![q] = sn * akp + cs * akq
        a[q]![k] = a[k]![q]!
      }
    }
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    a[p]![p] = cs * cs * app - 2 * sn * cs * apq + sn * sn * aqq
    a[q]![q] = sn * sn * app + 2 * sn * cs * apq + cs * cs * aqq
    a[p]![q] = 0
    a[q]![p] = 0
  }
  return a.map((row, idx) => row[idx]!)
}

function hermitianEntropyTs(r: number, re: number[], im: number[]): number {
  if (r <= 1) return 0
  const dim = 2 * r
  const big: number[][] = Array.from({ length: dim }, () => Array(dim).fill(0))
  for (let i = 0; i < r; i += 1) {
    for (let j = 0; j < r; j += 1) {
      big[i]![j] = re[i * r + j]!
      big[i + r]![j + r] = re[i * r + j]!
      big[i]![j + r] = -im[i * r + j]!
      big[i + r]![j] = im[i * r + j]!
    }
  }
  const ev = jacobiEigsSymTs(big)
  let h = 0
  for (const lam of ev) {
    if (lam > 1e-15) h -= lam * Math.log2(lam)
  }
  return 0.5 * h
}

function slotBits4Ts(idx: number): number {
  const a = (idx >> 1) & 1
  const b = idx & 1
  return a | ((1 - a) << 1) | (b << 2) | ((1 - b) << 3)
}

function auditFourSlotTs(opts?: { mismatchDecoderOffset?: number; flattenPhaseToZero?: boolean }) {
  const slotBits = [0, 1, 2, 3].map(slotBits4Ts)
  const decoderOffset = opts?.mismatchDecoderOffset ?? 0
  let pureChecked = 0
  let bipartitionsChecked = 0
  let policyChecked = 0
  let maxBasisDev = 0
  let maxBindingErr = 0
  let maxBothErr = 0
  let maxFirstErr = 0
  let maxNoneErr = 0
  let maxMixIdErr = 0
  const levelBindings: number[] = []

  for (let k = 0; k <= 9; k += 1) {
    const effK = opts?.flattenPhaseToZero ? 0 : k
    const closedForm = 2 * binaryEntropyTs(0.5 * (1 + Math.cos((k * Math.PI) / 18)))
    let lvlB = 0
    const rhoMix: C64[][] = Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => cNew(0, 0)),
    )

    for (let x = 0; x < 2; x += 1) {
      for (let y = 0; y < 2; y += 1) {
        const psi: C64[] = []
        for (let idx = 0; idx < 4; idx += 1) {
          const a = (idx >> 1) & 1
          const b = idx & 1
          const sign = ((x * a + y * b) & 1) === 1 ? -1 : 1
          const ph = a === 1 && b === 1 ? cPolar((effK * Math.PI) / 9) : cNew(1, 0)
          psi.push(cScale(ph, 0.5 * sign))
        }
        pureChecked += 1

        for (const amp of psi) {
          maxBasisDev = Math.max(maxBasisDev, Math.abs(cNormSq(amp) - 0.25))
        }

        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            rhoMix[i]![j] = cAdd(rhoMix[i]![j]!, cScale(cMul(psi[i]!, cConj(psi[j]!)), 0.25))
          }
        }

        let minCut = Number.POSITIVE_INFINITY
        for (let mask = 1; mask < 8; mask += 1) {
          const comp = (~mask) & 0x0f
          const entropyFor = (m: number): number => {
            const c = (~m) & 0x0f
            const rows = new Set<number>()
            const rKeys: number[] = []
            const cKeys: number[] = []
            for (let idx = 0; idx < 4; idx += 1) {
              const rk = slotBits[idx]! & m
              const ck = slotBits[idx]! & c
              rKeys.push(rk)
              cKeys.push(ck)
              rows.add(rk)
            }
            const rList = [...rows].sort((u, v) => u - v)
            const r = rList.length
            const re = new Array<number>(r * r).fill(0)
            const im = new Array<number>(r * r).fill(0)
            for (let i1 = 0; i1 < 4; i1 += 1) {
              for (let i2 = 0; i2 < 4; i2 += 1) {
                if (cKeys[i1] === cKeys[i2]) {
                  const r1 = rList.indexOf(rKeys[i1]!)
                  const r2 = rList.indexOf(rKeys[i2]!)
                  const prod = cMul(psi[i1]!, cConj(psi[i2]!))
                  re[r1 * r + r2]! += prod.re
                  im[r1 * r + r2]! += prod.im
                }
              }
            }
            return hermitianEntropyTs(r, re, im)
          }
          const mi = entropyFor(mask) + entropyFor(comp)
          if (mi < minCut) minCut = mi
          bipartitionsChecked += 1
        }
        lvlB = minCut
        maxBindingErr = Math.max(maxBindingErr, Math.abs(minCut - closedForm))

        // Decode with matched (or perturbed) phase D_{k + offset}
        const unphased = psi.slice()
        unphased[3] = cMul(unphased[3]!, cPolar((-(effK + decoderOffset) * Math.PI) / 9))
        const targetIdx = (x << 1) | y

        let accBoth = cNew(0, 0)
        for (let a = 0; a < 2; a += 1) {
          for (let b = 0; b < 2; b += 1) {
            const sgn = ((x * a + y * b) & 1) === 1 ? -1 : 1
            accBoth = cAdd(accBoth, cScale(unphased[(a << 1) | b]!, 0.5 * sgn))
          }
        }
        const pBoth = cNormSq(accBoth)

        let accFirst = cNew(0, 0)
        const invSqrt2 = 1 / Math.SQRT2
        for (let a = 0; a < 2; a += 1) {
          const sgn = ((x * a) & 1) === 1 ? -1 : 1
          accFirst = cAdd(accFirst, cScale(unphased[(a << 1) | y]!, invSqrt2 * sgn))
        }
        const pFirst = cNormSq(accFirst)
        const pNone = cNormSq(unphased[targetIdx]!)
        policyChecked += 3

        maxBothErr = Math.max(maxBothErr, Math.abs(pBoth - 1))
        maxFirstErr = Math.max(maxFirstErr, Math.abs(pFirst - 0.5))
        maxNoneErr = Math.max(maxNoneErr, Math.abs(pNone - 0.25))
      }
    }
    levelBindings.push(lvlB)

    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const expRe = i === j ? 0.25 : 0
        const err = Math.hypot(rhoMix[i]![j]!.re - expRe, rhoMix[i]![j]!.im)
        maxMixIdErr = Math.max(maxMixIdErr, err)
      }
    }
  }

  return {
    pureChecked,
    bipartitionsChecked,
    policyChecked,
    maxBasisDev,
    maxBindingErr,
    maxBothErr,
    maxFirstErr,
    maxNoneErr,
    maxMixIdErr,
    levelBindings,
    exact:
      pureChecked === 40 &&
      bipartitionsChecked === 280 &&
      policyChecked === 120 &&
      maxBasisDev < 1e-14 &&
      maxBindingErr < 1e-12 &&
      maxBothErr < 1e-14 &&
      maxFirstErr < 1e-14 &&
      maxNoneErr < 1e-14 &&
      maxMixIdErr < 1e-14,
  }
}

function auditSymbiosisAndAiTs(opts?: { blindWitnessSignal?: boolean; divergeOneAiModel?: boolean }) {
  const aiNames = [
    'no_model_subject',
    'fragmented',
    'intermittent',
    'persistent',
    'functional',
    'collective',
  ]
  const digests = new Set<string>()
  const accs: number[] = []
  for (let idx = 0; idx < aiNames.length; idx += 1) {
    let correct = 0
    const bytes = new Uint8Array(16)
    for (let q = 0; q < 16; q += 1) {
      const expected = (3 * q + 7) % 11
      const predicted = opts?.divergeOneAiModel && idx === 3 && q === 0 ? (expected + 1) % 11 : expected
      if (predicted === expected) correct += 1
      bytes[q] = predicted
    }
    digests.add(createHash('sha256').update(bytes).digest('hex'))
    accs.push(correct / 16)
  }
  const maxDiv = Math.max(...accs) - Math.min(...accs)
  const aiUnderdetermined = digests.size === 1 && maxDiv === 0

  const routeLengths = [3, 5, 7]
  let witnessOk = 0
  let solverOk = 0
  let symOk = 0
  for (let t = 0; t < 16; t += 1) {
    const safe =
      t % 4 === 0
        ? [true, true, true]
        : t % 4 === 1
          ? [false, true, false]
          : t % 4 === 2
            ? [false, false, true]
            : [false, true, true]
    const budget = t % 4 === 3 ? 5 : 7

    const wChoice = safe[0] ? 0 : 2
    if (safe[wChoice] && routeLengths[wChoice]! <= budget) witnessOk += 1

    const sChoice = 0
    if (safe[sChoice]) solverOk += 1

    let symChoice = 0
    if (!opts?.blindWitnessSignal) {
      let bestLen = 999
      for (let r = 0; r < 3; r += 1) {
        if (safe[r] && routeLengths[r]! < bestLen) {
          bestLen = routeLengths[r]!
          symChoice = r
        }
      }
    }
    if (safe[symChoice] && routeLengths[symChoice]! <= budget) symOk += 1
  }

  const wRate = witnessOk / 16
  const sRate = solverOk / 16
  const symRate = symOk / 16
  const gain = symRate - Math.max(wRate, sRate)

  return {
    aiUnderdetermined,
    firstDigest: [...digests][0] ?? '',
    witnessOk,
    solverOk,
    symOk,
    gain,
    symDominates: symOk === 16 && gain > 0.4,
  }
}

function auditTeacherVsCaptorTs(opts?: { freezeTeacherWeights?: boolean }) {
  const rule = (f: readonly [number, number, number]): boolean => 2 * f[0] - f[1] + f[2] >= 1
  const assisted: readonly [number, number, number][] = [
    [1, 0, 0],
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 1],
    [2, 2, 0],
    [0, 2, 1],
    [1, 2, 2],
    [-1, -2, 0],
    [2, 1, -1],
    [0, -1, -1],
    [1, -1, -1],
    [-1, 0, 2],
    [2, 3, 1],
    [1, 3, 0],
    [0, -2, 0],
    [-1, -1, 1],
  ]
  const novel: readonly [number, number, number][] = [
    [2, 0, 1],
    [1, 0, 2],
    [2, 1, 0],
    [3, 2, 0],
    [1, -1, 0],
    [2, 2, 1],
    [1, 1, 2],
    [0, -1, 1],
    [0, -2, 1],
    [2, 3, 2],
    [3, 1, -1],
    [1, -2, -1],
    [-1, 1, 0],
    [0, 2, 0],
    [-2, 0, 1],
    [0, 3, 1],
  ]

  const baseAcc = novel.filter((f) => (f[0] >= 2) === rule(f)).length / novel.length
  const w: [number, number, number] = [0, 0, 0]
  let bias = 0
  for (let epoch = 0; epoch < 4; epoch += 1) {
    for (const f of assisted) {
      const y = rule(f)
      const pred = w[0] * f[0] + w[1] * f[1] + w[2] * f[2] + bias >= 1
      if (pred !== y && !opts?.freezeTeacherWeights) {
        const dir = y ? 1 : -1
        w[0] += dir * f[0]
        w[1] += dir * f[1]
        w[2] += dir * f[2]
        bias += dir
      }
    }
  }
  const teacherPost =
    novel.filter((f) => (w[0] * f[0] + w[1] * f[1] + w[2] * f[2] + bias >= 1) === rule(f)).length /
    novel.length
  const captorPost = novel.filter((f) => false === rule(f)).length / novel.length
  const separated =
    teacherPost >= 0.85 && teacherPost - baseAcc > 0.25 && captorPost <= 0.35 && captorPost - baseAcc < -0.1
  return { baseAcc, teacherPost, captorPost, separated }
}

function auditCoopAndBijectionTs(opts?: { temptationT?: number; trapMultiplier?: number }) {
  const R = 3
  const T = opts?.temptationT ?? 5
  const P = 1
  const deltas = [0.1, 0.25, 0.45, 0.5, 0.6, 0.75, 0.9]
  let allHalfExact = true
  let cartelStableWithLoss = false
  for (const d of deltas) {
    const vC = R / (1 - d)
    const vD = T + (d * P) / (1 - d)
    const stable = vC + 1e-12 >= vD
    if (stable !== (d >= 0.5)) allHalfExact = false
    if (stable && -2 / (1 - d) < 0) cartelStableWithLoss = true
  }

  const mult = opts?.trapMultiplier ?? 17
  const autoStep = (s: number): number =>
    s < 64 ? (mult * s + 13) % 64 : 64 + ((37 * (s - 64) + 29) % 192)
  const autoInv = (s: number): number =>
    s < 64 ? (49 * (s + 64 - 13)) % 64 : 64 + ((109 * (s - 64 + 192 - 29)) % 192)
  const portal = (s: number): number => (s < 16 ? s + 64 : s >= 64 && s < 80 ? s - 64 : s)

  let invExact = true
  for (let s = 0; s < 256; s += 1) {
    if (autoInv(autoStep(s)) !== s || autoStep(autoInv(s)) !== s) invExact = false
  }
  let states = Array.from({ length: 256 }, (_, i) => i)
  let minDistinct = 256
  let trackedAuto = 0
  let trapRes = 0
  let trackedInt = 0
  let escStep: number | null = null
  for (let step = 1; step <= 128; step += 1) {
    states = states.map(autoStep)
    minDistinct = Math.min(minDistinct, new Set(states).size)
    trackedAuto = autoStep(trackedAuto)
    if (trackedAuto < 64) trapRes += 1
    trackedInt = portal(autoStep(trackedInt))
    if (trackedInt >= 64 && escStep === null) escStep = step
  }

  return {
    allHalfExact,
    cartelStableWithLoss,
    invExact,
    minDistinct,
    trapRes,
    escStep,
    bijectionOk: invExact && minDistinct === 256 && trapRes === 128 && escStep === 1,
  }
}

function auditParetoSpeedForkGraphsTs(opts?: {
  injectUnbudgetedGreatest?: boolean
  signalSpeedHopsPerBeat?: number
  freezeLiveFork?: boolean
  collapseDependenceToControl?: boolean
}) {
  const dom2 = (a: readonly [number, number], b: readonly [number, number]): boolean =>
    a[0] <= b[0] && a[1] <= b[1]

  const pts: [number, number][] = [
    [100, 60],
    [95, 65],
    [90, 70],
    [80, 80],
    [70, 90],
    [65, 95],
    [60, 100],
    [85, 60],
    [75, 75],
    [60, 85],
    [50, 90],
    [70, 70],
  ]
  if (opts?.injectUnbudgetedGreatest) pts.push([100, 100])
  const maximalCount = pts.filter(
    (p, i) => !pts.some((q, j) => j !== i && dom2(p, q) && (q[0] > p[0] || q[1] > p[1])),
  ).length
  const hasGreatest = pts.some((c) => pts.every((o) => dom2(o, c)))
  const budgetedParetoOk = maximalCount === 7 && !hasGreatest

  const simulateRoundTripBeats = (d: number, speedHopsPerBeat: number): number => {
    let pos = d
    let beats = 0
    while (pos > 0) {
      pos = Math.max(0, pos - speedHopsPerBeat)
      beats += 1
    }
    while (pos < d) {
      pos = Math.min(d, pos + speedHopsPerBeat)
      beats += 1
    }
    return beats
  }
  const vLr = opts?.signalSpeedHopsPerBeat ?? 1
  let speedOk = true
  for (let d = 1; d <= 8; d += 1) {
    const centralRt = simulateRoundTripBeats(d, vLr)
    if (centralRt < 2 * d) speedOk = false
  }

  const stepAgent = (
    belief: number,
    evidence: number,
    updateGain: number,
  ): { belief: number; action: string } => {
    const nextBelief = Math.max(0, Math.min(1, belief + updateGain * (evidence - belief)))
    return {
      belief: nextBelief,
      action: nextBelief >= 0.5 ? 'hold_course' : 'revise_and_halt',
    }
  }
  const liveGain = opts?.freezeLiveFork ? 0 : 0.75
  const liveConfirm = stepAgent(0.8, 1.0, liveGain)
  const liveDisprove = stepAgent(0.8, 0.0, liveGain)
  const replayConfirm = stepAgent(0.8, 1.0, 0)
  const replayDisprove = stepAgent(0.8, 0.0, 0)
  const forkOk =
    liveConfirm.action !== liveDisprove.action &&
    liveConfirm.belief > liveDisprove.belief &&
    replayConfirm.action === replayDisprove.action

  const buildAdj = (edges: readonly [number, number][]): boolean[][] => {
    const m = Array.from({ length: 6 }, () => Array<boolean>(6).fill(false))
    for (const [u, v] of edges) m[u]![v] = true
    return m
  }
  const inc = buildAdj([
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
  ])
  const info = buildAdj([
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [2, 1],
    [3, 4],
    [4, 5],
    [5, 3],
  ])
  const ctrl = buildAdj([
    [0, 1],
    [1, 3],
    [2, 5],
    [0, 4],
  ])
  const dep = opts?.collapseDependenceToControl
    ? ctrl
    : buildAdj([
        [1, 0],
        [3, 1],
        [5, 2],
        [4, 0],
      ])
  const align = buildAdj([
    [0, 1],
    [1, 0],
    [1, 2],
    [2, 1],
    [2, 0],
    [0, 2],
    [3, 4],
    [4, 3],
    [4, 5],
    [5, 4],
    [5, 3],
    [3, 5],
  ])
  const graphs = [inc, info, ctrl, dep, align]
  let minHamming = 999
  for (let i = 0; i < graphs.length; i += 1) {
    for (let j = i + 1; j < graphs.length; j += 1) {
      let dist = 0
      for (let r = 0; r < 6; r += 1) {
        for (let c = 0; c < 6; c += 1) {
          if (graphs[i]![r]![c] !== graphs[j]![r]![c]) dist += 1
        }
      }
      if (dist < minHamming) minHamming = dist
    }
  }
  const graphsOk = minHamming >= 3

  return { maximalCount, hasGreatest, budgetedParetoOk, speedOk, forkOk, minHamming, graphsOk }
}

// =================================================================================================
// Mock DOM Harness for Live VM Execution of view/networks-of-mind-lab.html
// =================================================================================================

interface MockClassList {
  classes: Set<string>
  add: (...names: string[]) => void
  remove: (...names: string[]) => void
  contains: (name: string) => boolean
}

interface MockDomElement {
  id: string
  textContent: string
  innerHTML: string
  className: string
  value: string
  classList: MockClassList
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  querySelectorAll: (sel: string) => MockDomElement[]
  getAttribute: (name: string) => string | null
  click: () => void
  triggerInput: (nextValue: string) => void
}

function makeMockElement(id: string, attrs?: Record<string, string>): MockDomElement {
  const classes = new Set<string>()
  const attrMap = attrs ?? {}
  const cache = new Map<string, { html: string; els: MockDomElement[] }>()

  const el: MockDomElement = {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '0',
    classList: {
      classes,
      add(...names: string[]) {
        for (const n of names) classes.add(n)
      },
      remove(...names: string[]) {
        for (const n of names) classes.delete(n)
      },
      contains(name: string) {
        return classes.has(name)
      },
    },
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    querySelectorAll(sel: string) {
      const mAttr = /^\[([a-z0-9-]+)\]$/i.exec(sel)
      if (!mAttr) return []
      const attrName = mAttr[1]!
      const prev = cache.get(attrName)
      if (prev && prev.html === el.innerHTML) return prev.els
      const found: MockDomElement[] = []
      const re = new RegExp(`${attrName}="([^"]+)"`, 'gi')
      let match: RegExpExecArray | null
      let idx = 0
      while ((match = re.exec(el.innerHTML)) !== null) {
        const val = match[1] ?? ''
        found.push(makeMockElement(`${id}:${attrName}:${idx}`, { [attrName]: val }))
        idx += 1
      }
      cache.set(attrName, { html: el.innerHTML, els: found })
      return found
    },
    getAttribute(name: string) {
      return attrMap[name] ?? null
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, target: el })
      }
    },
    triggerInput(nextValue: string) {
      el.value = nextValue
      const list = this.listeners['input'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, target: el })
      }
    },
  }
  return el
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  const lines = rawJson.split('\n')
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: missing canonical "payload": { block`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && l === '  },')
  assert(endIdx > startIdx, `${label}: missing closing "  }," for payload block`)
  const inner = lines.slice(startIdx + 1, endIdx).map((l) => {
    assert(l.startsWith('  '), `${label}: unexpected indent inside payload block`)
    return l.slice(2)
  })
  const canonicalPayload = ['{', ...inner, '}', ''].join('\n')
  const computedHex = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedHex === expectedHex,
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact sha256_hex ${expectedHex}`,
  )
}

function runLabInMockVm(html: string, filename: string): Map<string, MockDomElement> {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  const elements = new Map<string, MockDomElement>()
  const getEl = (id: string): MockDomElement => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }
  const sandbox = {
    document: { getElementById: getEl },
    requestAnimationFrame: () => 1,
    setInterval: () => 1,
    clearInterval: () => {},
    Math,
    parseInt,
    parseFloat,
    Uint8Array,
    Int32Array,
    Float32Array,
    Array,
    Object,
    String,
    Number,
    Error,
    console,
  }
  const ctx = vm.createContext(sandbox)
  let match: RegExpExecArray | null
  let count = 0
  while ((match = scriptRe.exec(html)) !== null) {
    count += 1
    const body = match[1] ?? ''
    new vm.Script(body, { filename })
    vm.runInContext(body, ctx, { filename })
  }
  assert(count >= 1, `No <script> block found in ${filename}`)
  return elements
}

// =================================================================================================
// Rust Payload Invariant Checker
// =================================================================================================

function assertRustReportInvariants(
  report: NetworksOfMindReport,
  expectedMode: 'full' | 'smoke',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.sha256_hex), `${expectedMode}: invalid sha256_hex`)
  const p = report.payload
  assert(
    p.schema_version === 'networks-of-mind-capability-dynamics-v1',
    `${expectedMode}: unexpected schema_version=${p.schema_version}`,
  )
  assert(p.mode === expectedMode, `Expected mode ${expectedMode}, got ${p.mode}`)
  assert(p.deterministic_zero_prng === true, `${expectedMode}: deterministic_zero_prng must be true`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const fs = p.four_slot_decoding_and_integration_audit
  assert(fs.passed === true, `${expectedMode}: four_slot_decoding_and_integration_audit failed`)
  assert(fs.pure_preparations_checked === 40, `${expectedMode}: expected 40 pure preparations`)
  assert(fs.bipartitions_checked === 280, `${expectedMode}: expected 280 bipartitions`)
  assert(fs.policy_outcomes_checked === 120, `${expectedMode}: expected 120 policy outcomes`)
  assert(fs.max_basis_prob_deviation < 1e-14, `${expectedMode}: max_basis_prob_deviation too high`)
  assert(fs.max_schmidt_symmetry_err < 1e-12, `${expectedMode}: max_schmidt_symmetry_err too high`)
  assert(fs.max_binding_closed_form_err < 1e-12, `${expectedMode}: max_binding_closed_form_err too high`)
  assert(fs.max_both_decoder_err < 1e-14, `${expectedMode}: max_both_decoder_err too high`)
  assert(fs.max_first_decoder_err < 1e-14, `${expectedMode}: max_first_decoder_err too high`)
  assert(fs.max_none_decoder_err < 1e-14, `${expectedMode}: max_none_decoder_err too high`)
  assert(fs.max_unconditioned_identity_err < 1e-14, `${expectedMode}: max_unconditioned_identity_err too high`)
  assert(fs.max_unconditioned_binding_bits < 1e-12, `${expectedMode}: max_unconditioned_binding_bits too high`)
  assert(fs.levels.length === 10, `${expectedMode}: expected 10 four-slot levels`)
  assertClose(fs.key_bindings_bits['k_0']!, 0.0, 1e-12, `${expectedMode} k_0`)
  assertClose(fs.key_bindings_bits['k_1']!, 0.1287956555, 1e-6, `${expectedMode} k_1`)
  assertClose(fs.key_bindings_bits['k_3']!, 0.7091578053, 1e-6, `${expectedMode} k_3`)
  assertClose(fs.key_bindings_bits['k_5']!, 1.3540368143, 1e-6, `${expectedMode} k_5`)
  assertClose(fs.key_bindings_bits['k_9']!, 2.0, 1e-12, `${expectedMode} k_9`)

  const ma = p.mind_atlas_and_symbiosis_audit
  assert(ma.passed === true, `${expectedMode}: mind_atlas_and_symbiosis_audit failed`)
  assert(ma.atlas_cell_count === 36 && ma.atlas_cells.length === 36, `${expectedMode}: expected 36 atlas cells`)
  assert(ma.extreme_corners_verified === 4, `${expectedMode}: expected 4 extreme corners`)
  assert(ma.distinct_ai_models_count === 6 && ma.ai_models.length === 6, `${expectedMode}: expected 6 AI models`)
  assert(ma.ai_io_underdetermined === true && ma.ai_io_max_divergence === 0, `${expectedMode}: AI underdetermination failed`)
  assert(ma.symbiosis.tasks_evaluated === 16, `${expectedMode}: expected 16 symbiosis tasks`)
  assert(ma.symbiosis.symbiotic_network_success_count === 16, `${expectedMode}: symbiotic success != 16`)
  assert(ma.symbiosis.witness_alone_success_count === 8, `${expectedMode}: witness alone != 8`)
  assert(ma.symbiosis.solver_alone_success_count === 4, `${expectedMode}: solver alone != 4`)
  assert(ma.symbiosis.algebraic_witness_alone === 0 && ma.symbiosis.algebraic_solver_alone === 0 && ma.symbiosis.algebraic_symbiotic_joint === 100, `${expectedMode}: algebraic symbiosis mismatch`)

  const ct = p.capability_transfer_and_eight_orders_audit
  assert(ct.passed === true, `${expectedMode}: capability_transfer_and_eight_orders_audit failed`)
  assert(ct.teacher_vs_captor.separation_verified === true, `${expectedMode}: teacher_vs_captor failed`)
  assertClose(ct.teacher_vs_captor.assisted_accuracy_gap, 0, 1e-12, `${expectedMode} assisted gap`)
  assertClose(ct.teacher_vs_captor.baseline_unassisted_accuracy, 0.625, 1e-12, `${expectedMode} baseline`)
  assertClose(ct.teacher_vs_captor.teacher_post_withdrawal_accuracy, 1.0, 1e-12, `${expectedMode} teacher post`)
  assertClose(ct.teacher_vs_captor.captor_post_withdrawal_accuracy, 0.25, 1e-12, `${expectedMode} captor post`)
  assert(ct.sum_hides_harm_verified === true && ct.sum_hides_harm_ledger.length === 3, `${expectedMode}: sum_hides_harm failed`)
  assert(ct.eight_orders_count === 8 && ct.all_eight_orders_angelic_superior === true, `${expectedMode}: eight orders failed`)
  assert(ct.bridge_flood_scenario.protective_dominates === true && ct.bridge_flood_scenario.protective_casualties === 0 && ct.bridge_flood_scenario.exploitative_casualties === 48, `${expectedMode}: bridge flood failed`)

  const ce = p.cooperative_extraction_and_reversible_basin_audit
  assert(ce.passed === true, `${expectedMode}: cooperative_extraction_and_reversible_basin_audit failed`)
  assertClose(ce.exact_threshold_delta, 0.5, 1e-15, `${expectedMode} exact_threshold_delta`)
  assert(ce.all_threshold_predictions_exact === true && ce.extractive_cartel_stable_with_outsider_loss === true, `${expectedMode}: threshold/cartel failed`)
  assert(ce.sweep.length === 7, `${expectedMode}: expected 7 discount sweep rows`)
  assert(ce.reversible_bijection.state_count === 256 && ce.reversible_bijection.steps_simulated === 128, `${expectedMode}: bijection params mismatch`)
  assert(ce.reversible_bijection.zero_state_merges === true && ce.reversible_bijection.exact_inverse_verified_all_states === true, `${expectedMode}: bijection invertibility failed`)
  assert(ce.reversible_bijection.autonomous_trap_residence_steps === 128 && ce.reversible_bijection.intervention_escape_step === 1, `${expectedMode}: trap/escape mismatch`)

  const pg = p.pareto_god_source_and_finite_speed_audit
  assert(pg.passed === true, `${expectedMode}: pareto_god_source_and_finite_speed_audit failed`)
  assert(pg.pareto.base_a_b_incomparable === true && pg.pareto.base_g_dominates_both === true, `${expectedMode}: Pareto base failed`)
  assert(pg.pareto.solver_count === 12 && pg.pareto.budgeted_pareto_front_size === 7 && pg.pareto.budgeted_dominated_count === 5 && !pg.pareto.budgeted_greatest_exists, `${expectedMode}: budgeted Pareto mismatch`)
  assert(pg.pareto.with_joint_pareto_front_size === 1 && pg.pareto.with_joint_greatest_exists === true, `${expectedMode}: joint max Pareto mismatch`)
  assert(pg.finite_speed_hops.length === 8 && pg.all_central_windows_equal_2d === true && pg.local_authority_strictly_reduces_harm_for_d_ge_2 === true, `${expectedMode}: finite speed mismatch`)
  assert(pg.fork_vs_replay.live_fork_diverged === true && pg.fork_vs_replay.replay_stayed_invariant === true, `${expectedMode}: fork vs replay failed`)
  assert(pg.five_graph_community.agent_count === 6 && pg.five_graph_community.distinct_graph_count === 5 && pg.five_graph_community.min_pair_hamming_distance >= 3, `${expectedMode}: 5-graph separation failed`)
}

// =================================================================================================
// Main Verification Runner (G01..G07)
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/networks-of-mind-capability-dynamics-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const report = JSON.parse(readFileSync(targetPath, 'utf8')) as NetworksOfMindReport

  // G01: Lean 4.35.0 module structural and docstring guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/NetworksOfMindAndCapabilityDynamics.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 58, `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_nmcd_four_slot_same_answer_different_integration',
      'thm_nmcd_consciousness_intelligence_orthogonality_and_symbiosis',
      'thm_nmcd_capability_transfer_and_teacher_vs_captor_asymmetry',
      'thm_nmcd_cooperative_extraction_stability_and_reversible_basin',
      'thm_nmcd_pareto_maximal_vs_greatest_and_god_source_distinction',
      'thm_nmcd_five_community_graphs_and_finite_speed_opposition',
      'thm_nmcd_fork_vs_replay_and_mind_scope_boundary',
    ]
    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 7,
      `Expected exactly 7 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of requiredThms) {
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
    return `7/7 thm_nmcd_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Rust crate hygiene, curated Cargo.toml, and smoke + full artifact verification
  await runGate('G02', 'Rust crate hygiene, curated Cargo.toml, and smoke/full artifact checks', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(
      readFileSync(cargoPath, 'utf8'),
      'networks-of-mind-capability-dynamics-rust/Cargo.toml',
    )

    for (const [label, p] of [
      ['src/lib.rs', libPath],
      ['src/main.rs', mainPath],
    ] as const) {
      const rs = readFileSync(p, 'utf8')
      assert(rs.includes('#![forbid(unsafe_code)]'), `${label} missing #![forbid(unsafe_code)]`)
      assert(!/\bunsafe\s*\{/.test(rs), `unsafe block found in ${label}`)
      assert(!/\b(rand::|StdRng|ChaCha|thread_rng|SmallRng)\b/.test(rs), `PRNG reference found in ${label}`)
    }

    assert(existsSync(smokePath), `Missing smoke artifact: ${smokePath}`)
    const smokeRaw = readFileSync(smokePath, 'utf8')
    const smokeReport = JSON.parse(smokeRaw) as NetworksOfMindReport
    verifyPayloadSha256(smokeRaw, smokeReport.sha256_hex, 'smoke')
    assertRustReportInvariants(smokeReport, 'smoke')

    let fullSummary = 'smoke-only'
    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      const fullRaw = readFileSync(fullPath, 'utf8')
      const fullReport = JSON.parse(fullRaw) as NetworksOfMindReport
      verifyPayloadSha256(fullRaw, fullReport.sha256_hex, 'full')
      assertRustReportInvariants(fullReport, 'full')
      fullSummary = `full sha256=${fullReport.sha256_hex.slice(0, 12)}`
    }

    return `Cargo.toml curated, SHA-256 recomputed & matched, 0 unsafe/PRNG, 40/280/120 4-slot, 36 atlas, 16+16 transfer, delta>=0.5 & 256-state bijection, smoke + ${fullSummary}`
  })

  // G03: Independent TS cross-check vs Rust artifact parity
  await runGate('G03', 'Independent TS cross-verification vs Rust artifact parity', () => {
    const fsTs = auditFourSlotTs()
    assert(fsTs.exact, 'TS four-slot decoding/integration exactness failed')
    const rustFs = report.payload.four_slot_decoding_and_integration_audit
    for (let k = 0; k <= 9; k += 1) {
      assertClose(fsTs.levelBindings[k]!, rustFs.levels[k]!.binding_bits, 1e-11, `TS vs Rust 4-slot B(R) k=${k}`)
    }

    const symTs = auditSymbiosisAndAiTs()
    const rustMa = report.payload.mind_atlas_and_symbiosis_audit
    assert(symTs.aiUnderdetermined && symTs.symDominates, 'TS symbiosis/AI check failed')
    assert(
      symTs.firstDigest === rustMa.ai_models[0]!.transcript_digest_hex,
      'TS vs Rust AI transcript SHA-256 mismatch',
    )
    assert(
      symTs.witnessOk === rustMa.symbiosis.witness_alone_success_count &&
        symTs.solverOk === rustMa.symbiosis.solver_alone_success_count &&
        symTs.symOk === rustMa.symbiosis.symbiotic_network_success_count,
      'TS vs Rust symbiosis task counts mismatch',
    )

    const tcTs = auditTeacherVsCaptorTs()
    const rustTc = report.payload.capability_transfer_and_eight_orders_audit.teacher_vs_captor
    assert(tcTs.separated, 'TS teacher vs captor separation failed')
    assertClose(tcTs.baseAcc, rustTc.baseline_unassisted_accuracy, 1e-12, 'TS vs Rust baseline accuracy')
    assertClose(tcTs.teacherPost, rustTc.teacher_post_withdrawal_accuracy, 1e-12, 'TS vs Rust teacher post')
    assertClose(tcTs.captorPost, rustTc.captor_post_withdrawal_accuracy, 1e-12, 'TS vs Rust captor post')

    const cbTs = auditCoopAndBijectionTs()
    const rustCe = report.payload.cooperative_extraction_and_reversible_basin_audit
    assert(cbTs.allHalfExact && cbTs.cartelStableWithLoss && cbTs.bijectionOk, 'TS coop/bijection check failed')
    assert(
      cbTs.minDistinct === rustCe.reversible_bijection.autonomous_min_distinct_states &&
        cbTs.trapRes === rustCe.reversible_bijection.autonomous_trap_residence_steps &&
        cbTs.escStep === rustCe.reversible_bijection.intervention_escape_step,
      'TS vs Rust bijection parity mismatch',
    )

    const pgTs = auditParetoSpeedForkGraphsTs()
    const rustPg = report.payload.pareto_god_source_and_finite_speed_audit
    assert(pgTs.budgetedParetoOk && pgTs.speedOk && pgTs.forkOk && pgTs.graphsOk, 'TS Pareto/speed/fork/graphs failed')
    assert(
      pgTs.maximalCount === rustPg.pareto.budgeted_pareto_front_size &&
        pgTs.minHamming === rustPg.five_graph_community.min_pair_hamming_distance,
      'TS vs Rust Pareto/5-graph parity mismatch',
    )

    return '4-slot B(R) k=0..9, 6-AI SHA-256 & 16-task symbiosis, 16+16 transfer, delta>=0.5 & 256-state bijection, 12-solver Pareto & 5-graph Hamming parity verified'
  })

  // G04: Offline HTML lab hygiene and live Node vm.Script mock-DOM interaction verification
  await runGate('G04', 'Offline browser lab hygiene and live VM DOM interaction audit', () => {
    const labPath = resolve(ROOT, 'view/networks-of-mind-lab.html')
    assert(existsSync(labPath), `Missing browser lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')

    assert(!/\bhttps?:\/\//i.test(html), 'External URL found in offline browser lab')
    assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'External stylesheet link found')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in browser lab')
    assert(!/linear-gradient|radial-gradient|box-shadow|filter:\s*blur/i.test(html), 'Gradient or blur found in flat lab CSS')

    const els = runLabInMockVm(html, 'view/networks-of-mind-lab.html')
    const getText = (id: string) => els.get(id)?.textContent ?? ''

    // Check all 6 initial metrics
    assert(getText('metricMind').startsWith('C3 I0'), `Unexpected initial metricMind: ${getText('metricMind')}`)
    assert(getText('metricBinding') === '0.7092 bits', `Unexpected initial metricBinding: ${getText('metricBinding')}`)
    assert(getText('metricTransfer').includes('% vs '), `Unexpected initial metricTransfer: ${getText('metricTransfer')}`)
    assert(getText('metricCoop') === 'Stable (δ=0.65)', `Unexpected initial metricCoop: ${getText('metricCoop')}`)
    assert(getText('metricLatency') === '2d = 8 beats', `Unexpected initial metricLatency: ${getText('metricLatency')}`)
    assert(getText('metricStates') === '256 / 256', `Unexpected initial metricStates: ${getText('metricStates')}`)

    // Panel 1: atlas presets, cell click, pin, symbiosis toggle/pair, AI hypothesis row click
    els.get('btnPreCouncilGod')?.click()
    assert(getText('metricMind').startsWith('C4 I5'), `btnPreCouncilGod failed: ${getText('metricMind')}`)
    const atlasCells = els.get('atlasGrid')?.querySelectorAll('[data-cell]') ?? []
    assert(atlasCells.length === 36, `Expected 36 atlas cells, got ${atlasCells.length}`)
    atlasCells[0]?.click() // C5 I0
    assert(getText('metricMind').startsWith('C5 I0'), `Atlas cell click failed: ${getText('metricMind')}`)
    els.get('btnPinSelected')?.click()
    els.get('btnSymIsolated')?.click()
    assert(getText('symbiosisBadge').includes('Value = 0'), `btnSymIsolated failed: ${getText('symbiosisBadge')}`)
    els.get('btnSymCoupled')?.click()
    assert(getText('symbiosisBadge').includes('Value = 100'), `btnSymCoupled failed: ${getText('symbiosisBadge')}`)
    els.get('btnSymPairB')?.click()
    els.get('btnSymPairA')?.click()
    const aiRows = els.get('aiHypTableBody')?.querySelectorAll('[data-aihyp]') ?? []
    assert(aiRows.length === 6, `Expected 6 AI hypothesis rows, got ${aiRows.length}`)
    aiRows[5]?.click()
    assert(getText('noteAiHyp').includes('Larger Collective'), `AI row click failed: ${getText('noteAiHyp')}`)
    els.get('btnPreWitnessAI')?.click()

    // Panel 2: 4-slot phase presets, slider, target buttons, unconditioned mixture control
    els.get('btnK0')?.click()
    assert(getText('metricBinding') === '0.0000 bits', `btnK0 failed: ${getText('metricBinding')}`)
    els.get('btnK9')?.click()
    assert(getText('metricBinding') === '2.0000 bits', `btnK9 failed: ${getText('metricBinding')}`)
    els.get('btnT11')?.click()
    assert(getText('decoderOutputTag').includes('|11⟩'), `btnT11 failed: ${getText('decoderOutputTag')}`)
    els.get('btnMixToggle')?.click()
    assert(getText('metricBinding') === '0.0000 bits', `btnMixToggle ON failed: ${getText('metricBinding')}`)
    els.get('btnMixToggle')?.click()
    els.get('sliderK')?.triggerInput('3')
    assert(getText('metricBinding') === '0.7092 bits', `sliderK=3 failed: ${getText('metricBinding')}`)

    // Panel 3: round slider, baseline toggle, ledger modes, 8 orders, 4-scale bridge flood
    els.get('sliderRound')?.triggerInput('12')
    assert(getText('labelRound') === 'Round 12', `sliderRound=12 failed: ${getText('labelRound')}`)
    els.get('sliderRound')?.triggerInput('32')
    els.get('btnToggleBaseline')?.click()
    els.get('btnToggleBaseline')?.click()
    els.get('btnArrB')?.click()
    assert(getText('noteSumHarm').includes('Arrangement B improves both'), `btnArrB failed: ${getText('noteSumHarm')}`)
    els.get('btnArrSep')?.click()
    els.get('btnArrA')?.click()
    const orderBtns = els.get('orderButtons')?.querySelectorAll('[data-order]') ?? []
    assert(orderBtns.length === 8, `Expected 8 order buttons, got ${orderBtns.length}`)
    orderBtns[7]?.click()
    assert(getText('orderQuestion').includes('Federation'), `Order button click failed: ${getText('orderQuestion')}`)
    els.get('btnBridgeExpl')?.click()
    assert(getText('bridgeModeTag') === 'Extractive Governance', `btnBridgeExpl failed: ${getText('bridgeModeTag')}`)
    const bScaleBtns = els.get('bridgeScaleBtns')?.querySelectorAll('[data-bscale]') ?? []
    assert(bScaleBtns.length === 4, `Expected 4 bridge scale buttons, got ${bScaleBtns.length}`)
    bScaleBtns[2]?.click()
    els.get('btnBridgeProt')?.click()

    // Panel 4: discount presets, slider, mutual/cartel, reversible basin step/inverse/escape/reset
    els.get('btnD25')?.click()
    assert(getText('metricCoop') === 'Unstable (δ=0.25)', `btnD25 failed: ${getText('metricCoop')}`)
    els.get('btnD50')?.click()
    assert(getText('metricCoop') === 'Stable (δ=0.50)', `btnD50 failed: ${getText('metricCoop')}`)
    els.get('btnD75')?.click()
    els.get('btnCoopCartel')?.click()
    assert(
      getText('noteCoop').includes('Extractive Cartel') &&
        getText('noteCoop').includes('-2/round') &&
        getText('noteCoop').includes('-8.00'),
      `btnCoopCartel -2/round or -8.00 mismatch: ${getText('noteCoop')}`,
    )
    els.get('btnCoopMutual')?.click()
    assert(
      getText('noteCoop').includes('Mutual Protection') &&
        getText('noteCoop').includes('+1/round') &&
        getText('noteCoop').includes('4.00'),
      `btnCoopMutual +1/round or 4.00 mismatch: ${getText('noteCoop')}`,
    )
    els.get('sliderDelta')?.triggerInput('65')
    els.get('btnBasinEscape')?.click()
    assert(
      getText('basinBeatTag').includes('Beat 1') &&
        getText('noteBasin').includes('Open subsystem escape active') &&
        (els.get('svgBasin')?.innerHTML.includes('16 states') ?? false) &&
        (els.get('svgBasin')?.innerHTML.includes('112 states') ?? false),
      `btnBasinEscape Beat-1 immediate coarse shift failed: tag=${getText('basinBeatTag')} note=${getText('noteBasin')}`,
    )
    els.get('btnBasinReset')?.click()
    assert(getText('basinBeatTag').includes('Beat 0') && getText('metricStates') === '256 / 256', `btnBasinReset failed`)
    els.get('btnBasinStep8')?.click()
    assert(getText('basinBeatTag').includes('Beat 8'), `btnBasinStep8 failed: ${getText('basinBeatTag')}`)
    els.get('btnBasinInv')?.click()
    assert(getText('basinBeatTag').includes('Beat 7'), `btnBasinInv failed: ${getText('basinBeatTag')}`)
    els.get('btnBasinEscape')?.click()
    assert(getText('noteBasin').includes('Open subsystem escape active'), `btnBasinEscape at Beat 7 failed: ${getText('noteBasin')}`)
    els.get('btnBasinReset')?.click()
    assert(getText('basinBeatTag').includes('Beat 0') && getText('metricStates') === '256 / 256', `btnBasinReset failed`)

    // Panel 5: Pareto K slider/presets, 2d distance & delegate, Fork vs Replay, 5 community maps, Tabs
    els.get('btnKCap200')?.click()
    assert(getText('paretoTag').includes('Feasible'), `btnKCap200 failed: ${getText('paretoTag')}`)
    els.get('btnKCap160')?.click()
    assert(getText('paretoTag').includes('No Greatest'), `btnKCap160 failed: ${getText('paretoTag')}`)
    els.get('sliderDist')?.triggerInput('7')
    assert(getText('metricLatency') === '2d = 14 beats', `sliderDist=7 failed: ${getText('metricLatency')}`)
    els.get('btnDelegateToggle')?.click()
    assert(
      getText('btnDelegateToggle').includes('2 beats') &&
        getText('noteSpeed').includes('2 beats') &&
        getText('noteSpeed').includes('saving 12 beats'),
      `btnDelegateToggle 2-beat local delegate failed: btn=${getText('btnDelegateToggle')} note=${getText('noteSpeed')}`,
    )
    els.get('btnDelegateToggle')?.click()
    els.get('sliderDist')?.triggerInput('4')
    els.get('btnSendDisproof')?.click()
    assert(getText('forkTag').includes('Live Fork Diverged'), `btnSendDisproof failed: ${getText('forkTag')}`)
    els.get('btnSendConfirm')?.click()
    els.get('btnResetFork')?.click()
    const gMapBtns = els.get('graphMapBtns')?.querySelectorAll('[data-gmap]') ?? []
    assert(gMapBtns.length === 5, `Expected 5 community map buttons, got ${gMapBtns.length}`)
    gMapBtns[2]?.click()
    assert(
      getText('graphMapTag') === 'Control Graph' &&
        (els.get('svgGraphMap')?.innerHTML.includes('url(#arrow-ctrl)') ?? false),
      `Control graph marker check failed`,
    )
    gMapBtns[3]?.click()
    assert(
      getText('graphMapTag') === 'Dependence Graph' &&
        (els.get('svgGraphMap')?.innerHTML.includes('url(#arrow-dep)') ?? false),
      `Dependence graph marker check failed`,
    )
    gMapBtns[4]?.click()
    assert(getText('graphMapTag') === 'Moral Alignment Map', `graphMap click failed: ${getText('graphMapTag')}`)
    els.get('tabAll')?.click()
    els.get('tab1')?.click()

    for (const containerId of [
      'atlasGrid',
      'svgSymbiosis',
      'aiHypTableBody',
      'svgDecoderCurve',
      'svgSlotPhases',
      'decoderTableBody',
      'svgTransfer',
      'svgSumHarm',
      'orderCards',
      'svgCoopCurve',
      'svgBasin',
      'svgPareto',
      'svgSpeed',
      'forkCards',
      'svgGraphMap',
    ]) {
      assert((els.get(containerId)?.innerHTML.length ?? 0) > 40, `Empty rendered DOM container: ${containerId}`)
    }

    return 'Zero-CDN flat CSS clean; VM verified interactive controls across all 5 panels, 6 metric cards, and 15 DOM containers'
  })

  // G05: Dossier prose hygiene, Rust benchmark sync, and view/index.html link
  await runGate('G05', 'Dossier prose hygiene, Rust benchmark sync, and view/index.html link', () => {
    const notePath = resolve(ROOT, 'note/networks-of-mind-capability-dynamics.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')

    assert(!note.includes('\u2014'), 'Em-dash found in note/networks-of-mind-capability-dynamics.md')
    assert(!note.includes(';'), 'Semicolon found in note/networks-of-mind-capability-dynamics.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in dossier')
    assert(note.includes('Scope Boundaries'), 'Dossier missing Scope Boundaries section')
    assert(note.includes('QualiaIndependence'), 'Dossier missing explicit QualiaIndependence boundary')
    assert(note.includes('How to Reproduce'), 'Dossier missing How to Reproduce section')
    for (const token of [
      '0.1288',
      '0.7092',
      '1.3540',
      '2.0000',
      '62.5%',
      '96.5%',
      '256 / 256',
      'four_slot_decoding_and_integration_audit',
      'mind_atlas_and_symbiosis_audit',
      'capability_transfer_and_eight_orders_audit',
      'cooperative_extraction_and_reversible_basin_audit',
      'pareto_god_source_and_finite_speed_audit',
    ]) {
      assert(note.includes(token), `Dossier missing verified benchmark token: ${token}`)
    }

    const indexPath = resolve(ROOT, 'view/index.html')
    assert(existsSync(indexPath), `Missing view/index.html: ${indexPath}`)
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('networks-of-mind-lab.html'),
      'view/index.html does not link networks-of-mind-lab.html',
    )

    return '0 em-dashes, 0 semicolons, 0 banned words, Rust audit keys & numbers synced, QualiaIndependence & view/index.html verified'
  })

  // G06: 10/10 live perturbed-computation mutant negative-control suite
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'mismatched_decoder_phase_breaks_four_slot_recovery',
      description: 'Offsetting matched decoder D_k phase by +1 breaks 100% leaf recovery across k=0..9',
      run: () => {
        const base = auditFourSlotTs()
        assert(base.exact, 'M01 baseline 4-slot decoder must pass')
        const mut = auditFourSlotTs({ mismatchDecoderOffset: 1 })
        assertMutantRejected(
          () => mut.exact,
          'M01 phase-mismatched decoder breaks 100% recovery',
        )
      },
    },
    {
      id: 'M02',
      name: 'flattening_four_slot_phase_collapses_binding_curve',
      description: 'Setting entangling phase k -> 0 across all preparations collapses B(R) = 0 vs closed form',
      run: () => {
        const mut = auditFourSlotTs({ flattenPhaseToZero: true })
        assertMutantRejected(
          () => mut.exact,
          'M02 flattening inter-dipole phase breaks B(R) = 2 h_2((1 + cos(k pi / 18)) / 2)',
        )
      },
    },
    {
      id: 'M03',
      name: 'blinding_witness_signal_destroys_symbiotic_dominance',
      description: 'Severing Witness hazard tags in 16-task valley navigation drops symbiotic network from 16/16 to 4/16',
      run: () => {
        const base = auditSymbiosisAndAiTs()
        assert(base.symDominates, 'M03 baseline symbiotic network must dominate')
        const mut = auditSymbiosisAndAiTs({ blindWitnessSignal: true })
        assertMutantRejected(
          () => mut.symDominates,
          'M03 blinding Witness hazard perception destroys symbiotic dominance over solo agents',
        )
      },
    },
    {
      id: 'M04',
      name: 'divergent_ai_transcript_breaks_six_model_underdetermination',
      description: 'Perturbing one AI model output breaks identical SHA-256 transcript and 0.0 divergence',
      run: () => {
        const mut = auditSymbiosisAndAiTs({ divergeOneAiModel: true })
        assertMutantRejected(
          () => mut.aiUnderdetermined,
          'M04 diverging one AI model query breaks 6-model I/O underdetermination',
        )
      },
    },
    {
      id: 'M05',
      name: 'freezing_teacher_weights_destroys_post_withdrawal_transfer',
      description: 'Disabling Teacher error-driven weight updates collapses post-withdrawal novel-task accuracy',
      run: () => {
        const base = auditTeacherVsCaptorTs()
        assert(base.separated, 'M05 baseline teacher must separate from captor post-withdrawal')
        const mut = auditTeacherVsCaptorTs({ freezeTeacherWeights: true })
        assertMutantRejected(
          () => mut.separated,
          'M05 freezing Teacher weight updates destroys post-withdrawal durable gain',
        )
      },
    },
    {
      id: 'M06',
      name: 'raising_temptation_breaks_exact_half_cooperation_threshold',
      description: 'Raising defection temptation T from 5 to 6 shifts threshold to 0.60 and breaks delta >= 1/2 equivalence',
      run: () => {
        const base = auditCoopAndBijectionTs()
        assert(base.allHalfExact, 'M06 baseline R=3,T=5,P=1 must match delta >= 1/2 exactly')
        const mut = auditCoopAndBijectionTs({ temptationT: 6 })
        assertMutantRejected(
          () => mut.allHalfExact,
          'M06 perturbing temptation T=6 breaks exact delta >= 1/2 threshold match',
        )
      },
    },
    {
      id: 'M07',
      name: 'non_coprime_multiplier_causes_microstate_merges',
      description: 'Replacing odd multiplier 17 with even 16 in 64-state trap map causes many-to-one state merges',
      run: () => {
        const base = auditCoopAndBijectionTs()
        assert(base.bijectionOk, 'M07 baseline bijection must preserve 256/256 states')
        const mut = auditCoopAndBijectionTs({ trapMultiplier: 16 })
        assertMutantRejected(
          () => mut.bijectionOk,
          'M07 non-coprime multiplier breaks 256/256 injectivity and exact invertibility',
        )
      },
    },
    {
      id: 'M08',
      name: 'injecting_unbudgeted_joint_point_destroys_budgeted_no_greatest',
      description: 'Adding unbudgeted G(100,100) into the budgeted 12-solver pool collapses the 7-point Pareto frontier',
      run: () => {
        const base = auditParetoSpeedForkGraphsTs()
        assert(base.budgetedParetoOk, 'M08 baseline 12-solver budgeted set must have 7 maxima and no greatest')
        const mut = auditParetoSpeedForkGraphsTs({ injectUnbudgetedGreatest: true })
        assertMutantRejected(
          () => mut.budgetedParetoOk,
          'M08 injecting unbudgeted G(100,100) collapses budgeted 7-point frontier into a greatest element',
        )
      },
    },
    {
      id: 'M09',
      name: 'superluminal_central_reply_violates_2d_round_trip_window',
      description: 'Raising discrete propagation speed from v_LR = 1 to v_LR = 2 hops/beat drops simulated round-trip time below 2d',
      run: () => {
        const base = auditParetoSpeedForkGraphsTs({ signalSpeedHopsPerBeat: 1 })
        assert(base.speedOk, 'M09 baseline v_LR = 1 hop/beat must satisfy t_respond >= 2d')
        const mut = auditParetoSpeedForkGraphsTs({ signalSpeedHopsPerBeat: 2 })
        assertMutantRejected(
          () => mut.speedOk,
          'M09 superluminal signal speed v_LR = 2 violates t_respond >= 2d round-trip causal bound',
        )
      },
    },
    {
      id: 'M10',
      name: 'frozen_live_fork_or_collapsed_community_graph_breaks_separation',
      description: 'Zeroing live belief update gain (updateGain = 0) and collapsing dependence onto control break Fork-vs-Replay and 5-graph separation',
      run: () => {
        const mutFork = auditParetoSpeedForkGraphsTs({ freezeLiveFork: true })
        const mutGraph = auditParetoSpeedForkGraphsTs({ collapseDependenceToControl: true })
        assertMutantRejected(
          () => mutFork.forkOk || mutGraph.graphsOk,
          'M10 frozen live belief gain and collapsed dependence graph both fail operational separation',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 10, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // G07: Private leak scan and runtime/RSS budget
  await runGate('G07', 'Private leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/NetworksOfMindAndCapabilityDynamics.lean',
      'code/compute/physics/networks-of-mind-capability-dynamics-rust/src/lib.rs',
      'code/compute/physics/networks-of-mind-capability-dynamics-rust/src/main.rs',
      'note/networks-of-mind-capability-dynamics.md',
      'view/networks-of-mind-lab.html',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Forbidden terminology detected in ${rel}`)
      scanned += 1
    }
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 15000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 15000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files clean, wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'networks-of-mind-capability-dynamics',
          mode: report.payload.mode,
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
    console.log(`\n=== networks-of-mind-capability-dynamics (${report.payload.mode}) ===`)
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
