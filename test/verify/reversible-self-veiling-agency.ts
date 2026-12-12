#!/usr/bin/env tsx
// Fail-closed verifier for Architecture VI: Reversible Epistemic Partitioning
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

interface D4PartitionAudit {
  active_ports: number
  basket_ports: number
  involution_exact: boolean
  delta_norm_sq: number
  delta_sum: number
  delta_d4_momentum: [number, number, number, number]
  local_epoch_bijective: boolean
  local_epoch_delta_norm_sq: number
  reunion_exact: boolean
  cyclotomic_involution_exact: boolean
  cyclotomic_norm_exact: boolean
  cyclotomic_local_epoch_bijective: boolean
  cyclotomic_local_epoch_norm_exact: boolean
  cyclotomic_reunion_exact: boolean
  erased_bits: number
}

interface CausalPointSummary {
  veil_m: number
  veil_h: number
  baseline_live_entropy_bits: number
  baseline_sealed_entropy_bits: number
  pre_decision_entropy_diff: number
  baseline_action_match_fraction: number
  live_flips_bold: number
  live_flips_cautious: number
  live_interventional_flex_bold: number
  live_interventional_flex_cautious: number
  live_interventional_flex: number
  sealed_flips_bold: number
  sealed_flips_cautious: number
  sealed_interventional_flex_bold: number
  sealed_interventional_flex_cautious: number
  sealed_interventional_flex: number
  separation_verified: boolean
}

interface VeilPointSummary {
  m: number
  h: number
  expected_utility: number
  entropy_bits: number
  post_decision_unresolved_legs: number
  pareto_optimal: boolean
}

interface LocalPeakTrapWitness {
  m: number
  h: number
  fitness: number
  max_neighbor_fitness: number
  neighbor_margin: number
  jump_target_m: number
  jump_target_h: number
  jump_target_fitness: number
  coordinated_jump_gain: number
}

interface EvolutionRegimeResult {
  lambda: number
  compute_cost: number
  mismatch_weight: number
  global_optimum_m: number
  global_optimum_h: number
  global_optimum_fitness: number
  full_foresight_fitness: number
  pure_outcome_dominance_verified: boolean
  interior_veil_beats_full: boolean
  local_peak_trap_exists: boolean
  local_peak_traps: LocalPeakTrapWitness[]
}

interface ReversibleSelfVeilingReport {
  mode: string
  architecture: string
  sha256_hex: string
  deterministic_zero_prng: boolean
  all_checks_passed: boolean
  d4_swap_audit: {
    d4_root_count: number
    all_roots_norm_sq_two: boolean
    partitions_tested: number
    all_involutions_exact: boolean
    max_delta_norm_sq: number
    max_delta_sum: number
    all_d4_momentum_conserved: boolean
    all_local_epochs_bijective: boolean
    max_local_epoch_delta_norm_sq: number
    all_reunions_exact: boolean
    all_cyclotomic_involutions_exact: boolean
    all_cyclotomic_norms_conserved: boolean
    all_cyclotomic_local_epochs_bijective: boolean
    all_cyclotomic_local_epoch_norms_conserved: boolean
    all_cyclotomic_reunions_exact: boolean
    erased_bits: number
    partitions: D4PartitionAudit[]
  }
  crossing_sweep: {
    legs: number
    worlds_per_regime: number
    regimes_count: number
    veil_pairs_count: number
    total_crossings: number
    full_foresight: VeilPointSummary
    last_moment: VeilPointSummary
    last_moment_all_legs: {
      name: string
      expected_utility: number
      utility_gap_vs_full: number
      entropy_bits: number
    }
    deep_veil: VeilPointSummary
    full_has_zero_entropy: boolean
    last_moment_matches_full_utility_exact: boolean
    deep_veil_higher_entropy_lower_utility: boolean
    pareto_frontier: VeilPointSummary[]
    grid: VeilPointSummary[]
  }
  causal_test: {
    veil_m: number
    veil_h: number
    worlds_tested: number
    legs: number
    total_decisions: number
    baseline_c: number
    perturbed_c_bold: number
    perturbed_c_cautious: number
    baseline_live_entropy_bits: number
    baseline_sealed_entropy_bits: number
    pre_decision_entropy_diff: number
    baseline_action_match_fraction: number
    live_flips_bold: number
    live_flips_cautious: number
    live_interventional_flex_bold: number
    live_interventional_flex_cautious: number
    live_interventional_flex: number
    sealed_flips_bold: number
    sealed_flips_cautious: number
    sealed_interventional_flex_bold: number
    sealed_interventional_flex_cautious: number
    sealed_interventional_flex: number
    separation_verified: boolean
    all_sweep_points_separated: boolean
    multi_point_sweep: CausalPointSummary[]
  }
  evolution_sweep: {
    grid_size: number
    pure_outcome: EvolutionRegimeResult
    discovery_cost_regime: EvolutionRegimeResult
    parameter_sweep: EvolutionRegimeResult[]
  }
  latency_veil_audit: {
    v_lr_cells_per_beat: number
    depths_tested: number
    all_latency_veils_hold: boolean
    round_trip_strictly_monotone: boolean
    branch_depths_tested: number
    all_branch_counts_strictly_growing: boolean
    max_branch_floor_d6: number
    depth_witnesses: {
      d_ret: number
      round_trip_latency: number
      t_decision: number
      t_epoch: number
      blocks_pre_decision: boolean
      completes_inside_epoch: boolean
      latency_veil_holds: boolean
    }[]
    hyperbolic_branches: {
      depth: number
      branch_floor: number
      strictly_growing: boolean
    }[]
  }
  openness_and_character_audit: {
    regimes_count: number
    boundary_collapse_verified: boolean
    peak_regime_name: string
    peak_openness_f: number
    primitive_openness_f: number
    hyper_predictive_openness_f: number
    ratio_peak_over_primitive: number
    ratio_peak_over_hyper_predictive: number
    interior_peak_strictly_dominates: boolean
    regimes: {
      name: string
      c_pct: number
      u_pct: number
      a_pct: number
      s_pct: number
      scaled_product: number
      openness_f: number
    }[]
    hidden_histories_tested: number
    dispositions_tested: number
    history_dependence_flips: number
    distinct_disposition_pairs_separated: number
    disposition_fidelity_fraction: number
    zero_memory_character_persists: boolean
  }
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

function buildD4Roots24(): [number, number, number, number][] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

interface VeilRegTs {
  active: number[]
  basket: number[]
  record: number
}

function swapRegisterTs(
  s: VeilRegTs,
  mask: boolean[],
  opts?: { eraseMasked?: boolean; flipSign?: boolean },
): VeilRegTs {
  const active = new Array<number>(24)
  const basket = new Array<number>(24)
  for (let i = 0; i < 24; i += 1) {
    if (mask[i]) {
      if (opts?.eraseMasked) {
        active[i] = 0
        basket[i] = s.basket[i]!
      } else {
        const sign = opts?.flipSign ? -1 : 1
        active[i] = sign * s.basket[i]!
        basket[i] = sign * s.active[i]!
      }
    } else {
      active[i] = s.active[i]!
      basket[i] = s.basket[i]!
    }
  }
  return { active, basket, record: s.record }
}

function regSumTs(s: VeilRegTs): number {
  let acc = 0
  for (let i = 0; i < 24; i += 1) acc += s.active[i]! + s.basket[i]!
  return acc
}

function regNormSqTs(s: VeilRegTs): number {
  let acc = 0
  for (let i = 0; i < 24; i += 1) {
    const a = s.active[i]!
    const b = s.basket[i]!
    acc += a * a + b * b
  }
  return acc
}

function regD4MomentumTs(
  s: VeilRegTs,
  roots: readonly [number, number, number, number][],
): [number, number, number, number] {
  const mom: [number, number, number, number] = [0, 0, 0, 0]
  for (let i = 0; i < 24; i += 1) {
    const sum = s.active[i]! + s.basket[i]!
    const r = roots[i]!
    for (let mu = 0; mu < 4; mu += 1) {
      mom[mu] = mom[mu]! + sum * r[mu]!
    }
  }
  return mom
}

function localEpochTs(
  s: VeilRegTs,
  opts?: { corruptBasket?: boolean; singularLocalEpoch?: boolean },
): VeilRegTs {
  const nextActive = new Array<number>(24)
  const nextBasket = s.basket.slice()
  let livedDelta = 0
  for (let i = 0; i < 24; i += 1) {
    if (opts?.singularLocalEpoch) {
      nextActive[i] = s.active[i]! + s.active[(i + 1) % 24]! + 1
    } else {
      nextActive[i] = s.active[(i + 1) % 24]!
    }
    livedDelta += s.active[i]!
  }
  if (opts?.corruptBasket) {
    nextBasket[0] = nextBasket[0]! + 1
  }
  return { active: nextActive, basket: nextBasket, record: s.record + livedDelta }
}

function localEpochInvTs(s: VeilRegTs): VeilRegTs {
  const prevActive = new Array<number>(24)
  let livedDelta = 0
  for (let i = 0; i < 24; i += 1) {
    const v = s.active[(i + 23) % 24]!
    prevActive[i] = v
    livedDelta += v
  }
  return { active: prevActive, basket: s.basket.slice(), record: s.record - livedDelta }
}

function auditD4SwapTs(opts?: {
  eraseMasked?: boolean
  flipSign?: boolean
  corruptBasket?: boolean
  singularLocalEpoch?: boolean
}) {
  const roots = buildD4Roots24()
  const allNorm2 = roots.every((r) => r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3] === 2)
  const active: number[] = []
  const basket: number[] = []
  for (let i = 0; i < 24; i += 1) {
    const r = roots[i]!
    const idx = i + 1
    active.push(r[0] + 2 * r[1] + 3 * r[2] + 5 * r[3] + idx)
    basket.push(-r[0] + r[2] - 2 * idx)
  }
  const s0: VeilRegTs = { active, basket, record: 17 }
  const norm0 = regNormSqTs(s0)
  const sum0 = regSumTs(s0)
  const mom0 = regD4MomentumTs(s0, roots)

  let allInvolutions = true
  let maxDeltaNorm = 0
  let maxDeltaSum = 0
  let allMomentum = true
  let allLocalEpochsBijective = true
  let maxLocalEpochDeltaNorm = 0
  let allReunions = true

  for (let activeK = 0; activeK <= 24; activeK += 1) {
    const basketK = 24 - activeK
    const mask = new Array<boolean>(24).fill(false)
    for (let i = 0; i < basketK; i += 1) mask[i] = true

    const veiled = swapRegisterTs(s0, mask, opts)
    const dbl = swapRegisterTs(veiled, mask, opts)
    const invOk =
      dbl.record === s0.record &&
      dbl.active.every((v, i) => v === s0.active[i]) &&
      dbl.basket.every((v, i) => v === s0.basket[i])
    allInvolutions &&= invOk

    const dNorm = Math.abs(regNormSqTs(veiled) - norm0)
    const dSum = Math.abs(regSumTs(veiled) - sum0)
    maxDeltaNorm = Math.max(maxDeltaNorm, dNorm)
    maxDeltaSum = Math.max(maxDeltaSum, dSum)

    const mom = regD4MomentumTs(veiled, roots)
    for (let mu = 0; mu < 4; mu += 1) {
      if (mom[mu] !== mom0[mu]) allMomentum = false
    }

    const epoch = localEpochTs(veiled, opts)
    const invEpoch = localEpochInvTs(epoch)
    const bijOk =
      invEpoch.record === veiled.record &&
      invEpoch.active.every((v, i) => v === veiled.active[i]) &&
      invEpoch.basket.every((v, i) => v === veiled.basket[i])
    allLocalEpochsBijective &&= bijOk
    const dLocalNorm = Math.abs(regNormSqTs(epoch) - regNormSqTs(veiled))
    maxLocalEpochDeltaNorm = Math.max(maxLocalEpochDeltaNorm, dLocalNorm)

    const reunited = swapRegisterTs(epoch, mask, opts)
    let reunionOk = true
    for (let i = 0; i < 24; i += 1) {
      if (mask[i]) {
        if (reunited.active[i] !== s0.active[i]) reunionOk = false
      } else {
        if (reunited.basket[i] !== s0.basket[i]) reunionOk = false
      }
    }
    allReunions &&= reunionOk
  }

  return {
    rootCount: roots.length,
    allNorm2,
    partitionsTested: 25,
    allInvolutions,
    maxDeltaNorm,
    maxDeltaSum,
    allMomentum,
    allLocalEpochsBijective,
    maxLocalEpochDeltaNorm,
    allReunions,
  }
}

interface TideRegimeTs {
  favCenti: number
  roughCenti: number
  safeCenti: number
}

function buildRegimesTs(smoke: boolean): TideRegimeTs[] {
  const favGrid = smoke ? [110, 170] : [110, 130, 150, 170]
  const roughGrid = smoke ? [-30, -90] : [-30, -50, -70, -90]
  const safeGrid = [20, 36]
  const out: TideRegimeTs[] = []
  for (const favCenti of favGrid) {
    for (const roughCenti of roughGrid) {
      for (const safeCenti of safeGrid) {
        out.push({ favCenti, roughCenti, safeCenti })
      }
    }
  }
  return out
}

function veiledLegActionTs(
  world: number,
  leg: number,
  m: number,
  h: number,
  prefC: number,
  opts?: { concealDecisionLeg?: boolean },
): boolean {
  const tide = ((world >> leg) & 1) === 1
  if (leg < m) {
    if (leg < h) {
      if (prefC < 0 && leg === 0) return false
      return tide
    }
    return prefC > 0
  }
  if (leg === m && !opts?.concealDecisionLeg) {
    if (leg < h) return tide
    return prefC > 0
  }
  if (h >= 2) {
    if (prefC > 0) return true
    if (prefC < 0) return false
    return ((world >> (leg - 1)) & 1) === 1
  }
  return prefC > 0
}

function exactConditionalEntropyTs(trajectories: readonly number[], m: number): number {
  const prefixMask = m === 0 ? 0 : (1 << m) - 1
  const numGroups = 1 << m
  const groupSize = 64 / numGroups
  const groups = new Map<number, Map<number, number>>()
  for (let w = 0; w < 64; w += 1) {
    const key = w & prefixMask
    let map = groups.get(key)
    if (!map) {
      map = new Map<number, number>()
      groups.set(key, map)
    }
    const traj = trajectories[w]!
    map.set(traj, (map.get(traj) ?? 0) + 1)
  }
  let hSum = 0
  for (const counts of groups.values()) {
    let hG = 0
    for (const c of counts.values()) {
      const p = c / groupSize
      if (p > 0) hG -= p * Math.log2(p)
    }
    hSum += hG
  }
  return hSum / numGroups
}

function runCrossingSweepTs(smoke: boolean, opts?: { concealDecisionLeg?: boolean }) {
  const regimes = buildRegimesTs(smoke)
  const grid: { m: number; h: number; expectedUtility: number; entropyBits: number }[] = []
  let totalCrossings = 0

  for (let m = 0; m <= 6; m += 1) {
    for (let h = 0; h <= 6; h += 1) {
      let utilCentiSum = 0
      let entSum = 0
      for (const r of regimes) {
        const trajs: number[] = new Array(64)
        for (let w = 0; w < 64; w += 1) {
          let traj = 0
          for (let leg = 0; leg < 6; leg += 1) {
            const act = veiledLegActionTs(w, leg, m, h, 0, opts)
            if (act) traj |= 1 << leg
            const tide = ((w >> leg) & 1) === 1
            utilCentiSum += act ? (tide ? r.favCenti : r.roughCenti) : r.safeCenti
          }
          trajs[w] = traj
          totalCrossings += 1
        }
        entSum += exactConditionalEntropyTs(trajs, m)
      }
      grid.push({
        m,
        h,
        expectedUtility: utilCentiSum / (regimes.length * 64 * 100),
        entropyBits: entSum / regimes.length,
      })
    }
  }
  return { regimesCount: regimes.length, totalCrossings, grid }
}

function runCausalTestTs(opts?: {
  veilM?: number
  veilH?: number
  freezePrefC?: boolean
  leakPrefCToSealed?: boolean
}) {
  const m = opts?.veilM ?? 2
  const h = opts?.veilH ?? 4
  const totalDecisions = 64 * 6
  const liveBase: number[] = new Array(64)
  const sealedBase: number[] = new Array(64)
  let liveBoldFlips = 0
  let liveCautFlips = 0
  let sealedBoldFlips = 0
  let sealedCautFlips = 0

  for (let w = 0; w < 64; w += 1) {
    let lb = 0
    let sb = 0
    for (let leg = 0; leg < 6; leg += 1) {
      const a0 = veiledLegActionTs(w, leg, m, h, 0)
      const aBold = veiledLegActionTs(w, leg, m, h, opts?.freezePrefC ? 0 : 1)
      const aCaut = veiledLegActionTs(w, leg, m, h, opts?.freezePrefC ? 0 : -1)
      // Sealed playback ignores c and replays a0 unless mutated by leakPrefCToSealed
      const aSealedBold = opts?.leakPrefCToSealed ? aBold : a0
      const aSealedCaut = opts?.leakPrefCToSealed ? aCaut : a0
      if (a0) {
        lb |= 1 << leg
        sb |= 1 << leg
      }
      if (aBold !== a0) liveBoldFlips += 1
      if (aCaut !== a0) liveCautFlips += 1
      if (aSealedBold !== a0) sealedBoldFlips += 1
      if (aSealedCaut !== a0) sealedCautFlips += 1
    }
    liveBase[w] = lb
    sealedBase[w] = sb
  }

  const liveH = exactConditionalEntropyTs(liveBase, m)
  const sealedH = exactConditionalEntropyTs(sealedBase, m)
  const liveFlex = 0.5 * (liveBoldFlips / totalDecisions + liveCautFlips / totalDecisions)
  const sealedFlex = 0.5 * (sealedBoldFlips / totalDecisions + sealedCautFlips / totalDecisions)

  return {
    veilM: m,
    veilH: h,
    liveH,
    sealedH,
    entropyDiff: Math.abs(liveH - sealedH),
    liveBoldFlips,
    liveCautFlips,
    liveFlex,
    sealedBoldFlips,
    sealedCautFlips,
    sealedFlex,
  }
}

function evaluateEvolutionTs(
  grid: readonly { m: number; h: number; expectedUtility: number; entropyBits: number }[],
  lambda: number,
  computeCost: number,
  mismatchWeight: number,
  opts?: { corruptDropMismatch?: boolean },
) {
  const effectiveMismatch = opts?.corruptDropMismatch ? 0 : mismatchWeight
  const surface: number[][] = Array.from({ length: 7 }, () => new Array<number>(7).fill(0))
  for (const p of grid) {
    const dm = p.m - p.h
    surface[p.m]![p.h] =
      p.expectedUtility +
      lambda * p.entropyBits -
      computeCost * p.m * p.h -
      effectiveMismatch * dm * dm
  }
  let bestM = 0
  let bestH = 0
  let bestFit = -Infinity
  for (let m = 0; m <= 6; m += 1) {
    for (let h = 0; h <= 6; h += 1) {
      const v = surface[m]![h]!
      if (v > bestFit + 1e-12 || (Math.abs(v - bestFit) <= 1e-12 && m + h > bestM + bestH)) {
        bestFit = v
        bestM = m
        bestH = h
      }
    }
  }
  const traps: { m: number; h: number; fitness: number }[] = []
  for (let m = 1; m <= 5; m += 1) {
    for (let h = 1; h <= 5; h += 1) {
      const f = surface[m]![h]!
      const maxNbr = Math.max(
        surface[m - 1]![h]!,
        surface[m + 1]![h]!,
        surface[m]![h - 1]!,
        surface[m]![h + 1]!,
      )
      if (f > maxNbr + 1e-12 && bestFit > f + 1e-12) {
        traps.push({ m, h, fitness: f })
      }
    }
  }
  return {
    bestM,
    bestH,
    bestFit,
    fullFit: surface[6]![6]!,
    pureOutcomeDominance: Math.abs(surface[6]![6]! - bestFit) < 1e-12,
    traps,
  }
}

function runLatencyVeilTs(opts?: { decisionExceedsRoundTrip?: boolean }) {
  let allVeilsHold = true
  let roundTripMonotone = true
  let prevRt = 0
  for (let dRet = 1; dRet <= 12; dRet += 1) {
    const roundTrip = 2 * dRet
    const tDecision = opts?.decisionExceedsRoundTrip ? roundTrip : roundTrip - 1
    const tEpoch = 4 * dRet + 4
    let blocksPre = true
    for (let k = 0; k <= tDecision; k += 1) {
      if (!(k < roundTrip)) blocksPre = false
    }
    const completesInEpoch = roundTrip < tEpoch
    const holds = blocksPre && completesInEpoch
    if (roundTrip <= prevRt) roundTripMonotone = false
    prevRt = roundTrip
    allVeilsHold &&= holds
  }
  return { allVeilsHold, roundTripMonotone }
}

function runZeroMemoryCharacterTs(opts?: { leakHiddenHistory?: boolean }) {
  const evalPolicy = (hist: number, cue: boolean, disp: number): boolean => {
    const base = disp === 0 ? false : disp === 1 ? cue : true
    if (opts?.leakHiddenHistory && (hist & 1) === 1) {
      return !base
    }
    return base
  }
  let historyFlips = 0
  let fidelityMatches = 0
  const totalEvals = 64 * 3 * 2
  for (let hist = 0; hist < 64; hist += 1) {
    for (let disp = 0; disp < 3; disp += 1) {
      for (const cue of [false, true]) {
        const act = evalPolicy(hist, cue, disp)
        const refAct = evalPolicy(0, cue, disp)
        const expected = disp === 0 ? false : disp === 1 ? cue : true
        if (act !== refAct) historyFlips += 1
        if (act === expected) fidelityMatches += 1
      }
    }
  }
  let pairsSeparated = 0
  for (let d1 = 0; d1 < 3; d1 += 1) {
    for (let d2 = d1 + 1; d2 < 3; d2 += 1) {
      const sep = [false, true].some((cue) => evalPolicy(0, cue, d1) !== evalPolicy(0, cue, d2))
      if (sep) pairsSeparated += 1
    }
  }
  return {
    historyFlips,
    fidelity: fidelityMatches / totalEvals,
    pairsSeparated,
  }
}

function verifyArtifactSha256(rawJson: string, expectedHex: string, label: string): void {
  const trailingRe = /,\r?\n  "sha256_hex": "[0-9a-f]{64}"(?=\r?\n\}\r?\n?$)/
  const leadingOrMidRe = /\r?\n  "sha256_hex": "[0-9a-f]{64}",/
  let canonical: string
  if (trailingRe.test(rawJson)) {
    canonical = rawJson.replace(trailingRe, '')
  } else if (leadingOrMidRe.test(rawJson)) {
    canonical = rawJson.replace(leadingOrMidRe, '')
  } else {
    throw new Error(`${label}: could not locate canonical top-level sha256_hex field`)
  }
  const actualHex = createHash('sha256').update(canonical, 'utf8').digest('hex')
  assert(
    actualHex === expectedHex,
    `${label}: canonical SHA-256 mismatch (computed ${actualHex} != recorded ${expectedHex})`,
  )
}

// =================================================================================================
// Mock DOM Harness for Live VM Execution of view/reversible-self-veiling-lab.html
// =================================================================================================

interface MockDomElement {
  id: string
  textContent: string
  innerHTML: string
  className: string
  value: string
  width: number
  height: number
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  click: () => void
  setSliderValue: (val: string) => void
  getContext: () => Record<string, unknown>
}

function makeMockElement(id: string): MockDomElement {
  const el: MockDomElement = {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '0',
    width: 560,
    height: 330,
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, target: el })
      }
    },
    setSliderValue(val: string) {
      this.value = val
      const list = this.listeners['input'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, target: el })
      }
    },
    getContext() {
      return {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        font: '',
        textAlign: '',
        fillRect: () => {},
        strokeRect: () => {},
        clearRect: () => {},
        beginPath: () => {},
        arc: () => {},
        moveTo: () => {},
        lineTo: () => {},
        stroke: () => {},
        fill: () => {},
        fillText: () => {},
      }
    },
  }
  return el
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
    Math,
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
// Main Verification Runner (G01..G07)
// =================================================================================================

function assertRustPayloadInvariants(payload: ReversibleSelfVeilingReport, expectedMode: 'full' | 'smoke'): void {
  assert(payload.mode === expectedMode, `Expected mode ${expectedMode}, got ${payload.mode}`)
  assert(payload.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)
  assert(payload.deterministic_zero_prng === true, `${expectedMode}: deterministic_zero_prng must be true`)
  assert(/^[0-9a-f]{64}$/.test(payload.sha256_hex), `${expectedMode}: invalid sha256_hex`)

  const d4 = payload.d4_swap_audit
  assert(d4.d4_root_count === 24, `${expectedMode}: d4_root_count=${d4.d4_root_count}`)
  assert(d4.all_roots_norm_sq_two === true, `${expectedMode}: all_roots_norm_sq_two must be true`)
  assert(d4.partitions_tested === 25 && d4.partitions.length === 25, `${expectedMode}: expected 25 partitions`)
  assert(d4.erased_bits === 0, `${expectedMode}: erased_bits=${d4.erased_bits}`)
  assert(d4.max_delta_norm_sq === 0, `${expectedMode}: max_delta_norm_sq=${d4.max_delta_norm_sq}`)
  assert(d4.max_delta_sum === 0, `${expectedMode}: max_delta_sum=${d4.max_delta_sum}`)
  assert(d4.all_involutions_exact && d4.all_reunions_exact && d4.all_d4_momentum_conserved, `${expectedMode}: integer swap invariant failed`)
  assert(
    d4.all_local_epochs_bijective && d4.max_local_epoch_delta_norm_sq === 0,
    `${expectedMode}: integer local epoch shift must be bijective and norm-conserving`,
  )
  assert(
    d4.all_cyclotomic_involutions_exact &&
      d4.all_cyclotomic_norms_conserved &&
      d4.all_cyclotomic_local_epochs_bijective &&
      d4.all_cyclotomic_local_epoch_norms_conserved &&
      d4.all_cyclotomic_reunions_exact,
    `${expectedMode}: cyclotomic Z[zeta_9] swap/shift invariant failed`,
  )

  const cs = payload.crossing_sweep
  const expectedRegimes = expectedMode === 'full' ? 32 : 8
  const expectedCrossings = expectedMode === 'full' ? 100352 : 25088
  assert(cs.legs === 6 && cs.worlds_per_regime === 64 && cs.veil_pairs_count === 49, `${expectedMode}: bad sweep dims`)
  assert(cs.regimes_count === expectedRegimes, `${expectedMode}: regimes_count=${cs.regimes_count}`)
  assert(cs.total_crossings === expectedCrossings, `${expectedMode}: total_crossings=${cs.total_crossings}`)
  assert(cs.full_has_zero_entropy === true, `${expectedMode}: full_has_zero_entropy must be true`)
  assert(cs.last_moment_matches_full_utility_exact === true, `${expectedMode}: last_moment_matches_full_utility_exact must be true`)
  assert(cs.deep_veil_higher_entropy_lower_utility === true, `${expectedMode}: deep_veil_higher_entropy_lower_utility must be true`)
  assertClose(cs.full_foresight.expected_utility, 5.04, 1e-12, `${expectedMode} full utility`)
  assertClose(cs.full_foresight.entropy_bits, 0.0, 1e-12, `${expectedMode} full entropy`)
  assertClose(cs.last_moment.expected_utility, 5.04, 1e-12, `${expectedMode} last_moment utility`)
  assertClose(cs.last_moment.entropy_bits, 1.0, 1e-12, `${expectedMode} last_moment entropy`)
  assertClose(cs.last_moment_all_legs.expected_utility, 5.04, 1e-12, `${expectedMode} last_moment_all_legs utility`)
  assertClose(cs.last_moment_all_legs.entropy_bits, 6.0, 1e-12, `${expectedMode} last_moment_all_legs entropy`)
  assertClose(cs.last_moment_all_legs.utility_gap_vs_full, 0.0, 1e-12, `${expectedMode} last_moment_all_legs gap`)
  assertClose(cs.deep_veil.expected_utility, 3.04, 1e-12, `${expectedMode} deep_veil utility`)
  assertClose(cs.deep_veil.entropy_bits, 4.0, 1e-12, `${expectedMode} deep_veil entropy`)

  const ct = payload.causal_test
  assert(ct.separation_verified === true, `${expectedMode}: separation_verified must be true`)
  assert(ct.pre_decision_entropy_diff === 0, `${expectedMode}: pre_decision_entropy_diff=${ct.pre_decision_entropy_diff}`)
  assertClose(ct.baseline_action_match_fraction, 1.0, 1e-12, `${expectedMode} baseline match`)
  assert(ct.live_interventional_flex > 0, `${expectedMode}: live_interventional_flex must be > 0`)
  assertClose(ct.live_interventional_flex, 7 / 24, 1e-12, `${expectedMode} live flex`)
  assert(ct.sealed_interventional_flex === 0, `${expectedMode}: sealed_interventional_flex=${ct.sealed_interventional_flex}`)
  assert(ct.all_sweep_points_separated === true, `${expectedMode}: all_sweep_points_separated must be true`)
  assert(ct.multi_point_sweep.length === 3, `${expectedMode}: expected 3 multi_point_sweep points`)

  const ev = payload.evolution_sweep
  assert(ev.parameter_sweep.length === 4, `${expectedMode}: expected 4 evolution parameter_sweep points`)
  assert(ev.pure_outcome.pure_outcome_dominance_verified === true, `${expectedMode}: pure_outcome_dominance_verified must be true`)
  assert(ev.pure_outcome.global_optimum_m === 6 && ev.pure_outcome.global_optimum_h === 6, `${expectedMode}: pure_outcome opt must be (6,6)`)
  assert(ev.discovery_cost_regime.local_peak_trap_exists === true, `${expectedMode}: local_peak_trap_exists must be true`)
  assert(ev.discovery_cost_regime.interior_veil_beats_full === true, `${expectedMode}: interior_veil_beats_full must be true`)
  assert(ev.discovery_cost_regime.global_optimum_m === 2 && ev.discovery_cost_regime.global_optimum_h === 2, `${expectedMode}: discovery opt must be (2,2)`)
  assertClose(ev.discovery_cost_regime.global_optimum_fitness, 4.69, 1e-12, `${expectedMode} discovery opt fitness`)
  assert(ev.discovery_cost_regime.local_peak_traps.length === 3, `${expectedMode}: expected 3 local peak traps`)

  const lv = payload.latency_veil_audit
  assert(lv.v_lr_cells_per_beat === 1, `${expectedMode}: v_lr_cells_per_beat=${lv.v_lr_cells_per_beat}`)
  assert(lv.depths_tested === 12 && lv.depth_witnesses.length === 12, `${expectedMode}: expected 12 latency depths`)
  assert(lv.all_latency_veils_hold === true, `${expectedMode}: all_latency_veils_hold must be true`)
  assert(lv.round_trip_strictly_monotone === true, `${expectedMode}: round_trip_strictly_monotone must be true`)
  assert(lv.branch_depths_tested === 6 && lv.hyperbolic_branches.length === 6, `${expectedMode}: expected 6 branch depths`)
  assert(lv.all_branch_counts_strictly_growing === true, `${expectedMode}: all_branch_counts_strictly_growing must be true`)
  assert(lv.max_branch_floor_d6 === 34012224, `${expectedMode}: max_branch_floor_d6=${lv.max_branch_floor_d6}`)

  const oc = payload.openness_and_character_audit
  assert(oc.regimes_count === 6 && oc.regimes.length === 6, `${expectedMode}: expected 6 openness regimes`)
  assert(oc.boundary_collapse_verified === true, `${expectedMode}: boundary_collapse_verified must be true`)
  assert(oc.peak_regime_name === 'veiled_interior_peak', `${expectedMode}: unexpected peak_regime_name=${oc.peak_regime_name}`)
  assertClose(oc.peak_openness_f, 0.6904125, 1e-12, `${expectedMode} peak openness`)
  assertClose(oc.primitive_openness_f, 0.00891, 1e-12, `${expectedMode} primitive openness`)
  assertClose(oc.hyper_predictive_openness_f, 0.00891, 1e-12, `${expectedMode} hyper_predictive openness`)
  assertClose(oc.ratio_peak_over_primitive, 69041250 / 891000, 1e-9, `${expectedMode} ratio peak/primitive`)
  assertClose(oc.ratio_peak_over_hyper_predictive, 69041250 / 891000, 1e-9, `${expectedMode} ratio peak/hyper`)
  assert(oc.interior_peak_strictly_dominates === true, `${expectedMode}: interior_peak_strictly_dominates must be true`)
  assert(oc.hidden_histories_tested === 64, `${expectedMode}: expected 64 hidden histories`)
  assert(oc.history_dependence_flips === 0, `${expectedMode}: history_dependence_flips=${oc.history_dependence_flips}`)
  assert(oc.distinct_disposition_pairs_separated === 3, `${expectedMode}: distinct_disposition_pairs_separated=${oc.distinct_disposition_pairs_separated}`)
  assertClose(oc.disposition_fidelity_fraction, 1.0, 1e-12, `${expectedMode} disposition fidelity`)
  assert(oc.zero_memory_character_persists === true, `${expectedMode}: zero_memory_character_persists must be true`)
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/reversible-self-veiling-agency-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as ReversibleSelfVeilingReport

  // G01: Lean 4.35.0 module structural and docstring guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/ReversibleSelfVeilingAgency.lean')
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
      'thm_rsva_d4_swap_involution_and_lossless_reunion',
      'thm_rsva_causal_interventional_separation_live_vs_sealed',
      'thm_rsva_pure_outcome_dominance_and_zero_cost_timing',
      'thm_rsva_evolutionary_local_optimum_trap_and_coordinated_jump',
      'thm_rsva_functional_two_level_agency_and_scope_boundary',
      'thm_rsva_lieb_robinson_latency_veil_and_hyperbolic_branches',
      'thm_rsva_experienced_openness_interior_peak_and_character_persistence',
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
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }
    return `7/7 thm_rsva_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Rust crate hygiene, curated Cargo.toml, and smoke + full artifact verification
  await runGate('G02', 'Rust crate hygiene, curated Cargo.toml, and smoke/full artifact checks', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(readFileSync(cargoPath, 'utf8'), 'reversible-self-veiling-agency-rust/Cargo.toml')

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
    const smokePayload = JSON.parse(smokeRaw) as ReversibleSelfVeilingReport
    verifyArtifactSha256(smokeRaw, smokePayload.sha256_hex, 'results-smoke.json')
    assertRustPayloadInvariants(smokePayload, 'smoke')

    let fullSummary = 'smoke-only'
    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      const fullRaw = readFileSync(fullPath, 'utf8')
      const fullPayload = JSON.parse(fullRaw) as ReversibleSelfVeilingReport
      verifyArtifactSha256(fullRaw, fullPayload.sha256_hex, 'results-full.json')
      assertRustPayloadInvariants(fullPayload, 'full')
      fullSummary = `full=${fullPayload.crossing_sweep.total_crossings} crossings`
    }

    return `Cargo.toml curated, 0 unsafe/PRNG, canonical SHA-256 verified, smoke=${smokePayload.crossing_sweep.total_crossings} + ${fullSummary}, 0 erased bits`
  })

  // G03: Independent TS cross-verification of D_4 swap involution, causal split, sweep & evolution
  await runGate('G03', 'Independent TS cross-verification vs Rust artifact parity', () => {
    const d4Ts = auditD4SwapTs()
    assert(d4Ts.rootCount === 24 && d4Ts.allNorm2, 'TS D4 roots check failed')
    assert(d4Ts.partitionsTested === 25, 'TS expected 25 partitions')
    assert(
      d4Ts.allInvolutions &&
        d4Ts.maxDeltaNorm === 0 &&
        d4Ts.maxDeltaSum === 0 &&
        d4Ts.allMomentum &&
        d4Ts.allLocalEpochsBijective &&
        d4Ts.maxLocalEpochDeltaNorm === 0 &&
        d4Ts.allReunions,
      'TS 48-port bipartite swap/shift involution invariants failed',
    )

    const ctTs = runCausalTestTs()
    const ctRs = payload.causal_test
    assertClose(ctTs.liveH, ctRs.baseline_live_entropy_bits, 1e-12, 'causal live entropy parity')
    assertClose(ctTs.sealedH, ctRs.baseline_sealed_entropy_bits, 1e-12, 'causal sealed entropy parity')
    assert(ctTs.entropyDiff === 0, 'TS pre_decision_entropy_diff must be 0')
    assert(ctTs.liveBoldFlips === ctRs.live_flips_bold, 'causal bold flips parity')
    assert(ctTs.liveCautFlips === ctRs.live_flips_cautious, 'causal cautious flips parity')
    assertClose(ctTs.liveFlex, ctRs.live_interventional_flex, 1e-12, 'causal live flex parity')
    assert(ctTs.sealedFlex === 0 && ctRs.sealed_interventional_flex === 0, 'causal sealed flex must be 0')

    // Multi-point causal sweep parity across (1,3), (2,4), (3,5)
    for (const pt of ctRs.multi_point_sweep) {
      const ptTs = runCausalTestTs({ veilM: pt.veil_m, veilH: pt.veil_h })
      assertClose(ptTs.liveH, pt.baseline_live_entropy_bits, 1e-12, `causal(${pt.veil_m},${pt.veil_h}) live H`)
      assertClose(ptTs.liveFlex, pt.live_interventional_flex, 1e-12, `causal(${pt.veil_m},${pt.veil_h}) live flex`)
      assert(ptTs.sealedFlex === 0 && pt.sealed_interventional_flex === 0, `causal(${pt.veil_m},${pt.veil_h}) sealed flex`)
    }

    const isSmoke = payload.mode === 'smoke'
    const sweepTs = runCrossingSweepTs(isSmoke)
    assert(sweepTs.totalCrossings === payload.crossing_sweep.total_crossings, 'total_crossings parity')
    assert(sweepTs.grid.length === payload.crossing_sweep.grid.length, 'grid length parity')
    for (let i = 0; i < sweepTs.grid.length; i += 1) {
      const t = sweepTs.grid[i]!
      const r = payload.crossing_sweep.grid[i]!
      assert(t.m === r.m && t.h === r.h, `grid coordinate mismatch at ${i}`)
      assertClose(t.expectedUtility, r.expected_utility, 1e-12, `grid(${t.m},${t.h}) utility`)
      assertClose(t.entropyBits, r.entropy_bits, 1e-12, `grid(${t.m},${t.h}) entropy`)
    }

    const pureTs = evaluateEvolutionTs(sweepTs.grid, 0.0, 0.0, 0.0)
    const discTs = evaluateEvolutionTs(sweepTs.grid, 0.65, 0.06, 1.8)
    assert(pureTs.pureOutcomeDominance && pureTs.bestM === 6 && pureTs.bestH === 6, 'TS pure outcome dominance failed')
    assertClose(pureTs.bestFit, payload.evolution_sweep.pure_outcome.global_optimum_fitness, 1e-12, 'pure opt parity')
    assert(discTs.bestM === 2 && discTs.bestH === 2, 'TS discovery opt must be (2,2)')
    assertClose(discTs.bestFit, payload.evolution_sweep.discovery_cost_regime.global_optimum_fitness, 1e-12, 'discovery opt parity')
    assert(discTs.traps.length === 3, `TS expected 3 traps, got ${discTs.traps.length}`)
    const trapCoords = discTs.traps.map((t) => `${t.m},${t.h}`).join(';')
    assert(trapCoords === '3,3;4,4;5,5', `Unexpected trap coords: ${trapCoords}`)

    // Multi-parameter evolution sweep parity across all 4 regimes
    for (const reg of payload.evolution_sweep.parameter_sweep) {
      const regTs = evaluateEvolutionTs(sweepTs.grid, reg.lambda, reg.compute_cost, reg.mismatch_weight)
      assert(regTs.bestM === reg.global_optimum_m && regTs.bestH === reg.global_optimum_h, `evo sweep opt coord mismatch (${reg.lambda},${reg.compute_cost},${reg.mismatch_weight})`)
      assertClose(regTs.bestFit, reg.global_optimum_fitness, 1e-12, `evo sweep opt fitness (${reg.lambda},${reg.compute_cost},${reg.mismatch_weight})`)
      assert(regTs.traps.length === reg.local_peak_traps.length, `evo sweep trap count mismatch (${reg.lambda},${reg.compute_cost},${reg.mismatch_weight})`)
    }

    // Independent TS cross-check of latency_veil_audit (d_ret = 1..12, 18^D for D = 1..6)
    const lvTs = runLatencyVeilTs()
    assert(lvTs.allVeilsHold && lvTs.roundTripMonotone, 'TS latency veil check failed')
    const lvRs = payload.latency_veil_audit
    for (let d = 1; d <= 12; d += 1) {
      const w = lvRs.depth_witnesses[d - 1]!
      assert(w.d_ret === d && w.round_trip_latency === 2 * d, `latency depth ${d} mismatch`)
      assert(w.t_decision < w.round_trip_latency && w.round_trip_latency < w.t_epoch, `latency veil ${d} failed`)
      assert(w.latency_veil_holds === true, `latency_veil_holds false at ${d}`)
    }
    for (let depth = 1; depth <= 6; depth += 1) {
      const b = lvRs.hyperbolic_branches[depth - 1]!
      assert(b.depth === depth && b.branch_floor === 18 ** depth, `18^${depth} branch floor mismatch`)
      assert(b.strictly_growing === true, `branch growth false at ${depth}`)
    }

    // Independent TS cross-check of openness_and_character_audit (6 profiles + 64 hidden histories)
    const ocRs = payload.openness_and_character_audit
    const expectedRegimes: readonly [string, number, number, number, number][] = [
      ['primitive_low_reasoning', 5, 99, 20, 90],
      ['early_reactive', 25, 95, 45, 90],
      ['moderate_deliberative', 65, 80, 75, 90],
      ['veiled_interior_peak', 90, 85, 95, 95],
      ['high_foresight_low_uncertainty', 98, 15, 98, 90],
      ['hyper_predictive_omniscient', 100, 1, 99, 90],
    ]
    for (let i = 0; i < expectedRegimes.length; i += 1) {
      const [name, c, u, a, s] = expectedRegimes[i]!
      const r = ocRs.regimes[i]!
      const prod = c * u * a * s
      assert(r.name === name && r.scaled_product === prod, `openness regime ${name} product mismatch`)
      assertClose(r.openness_f, prod / 1e8, 1e-12, `openness regime ${name} F parity`)
    }
    const charTs = runZeroMemoryCharacterTs()
    assert(charTs.historyFlips === 0 && ocRs.history_dependence_flips === 0, 'zero-memory history flip mismatch')
    assert(charTs.pairsSeparated === 3 && ocRs.distinct_disposition_pairs_separated === 3, 'disposition separation mismatch')
    assert(charTs.fidelity === 1.0 && ocRs.zero_memory_character_persists === true && ocRs.disposition_fidelity_fraction === 1.0, 'character persistence failed')

    return `25/25 D4 swap+shift partitions exact, ${sweepTs.totalCrossings} crossings parity < 1e-12, 3-pt causal sweep + 4-regime evo sweep exact, 12 latency veils, 64-history memoryless policy exact`
  })

  // G04: Offline HTML lab hygiene and live Node vm.Script mock-DOM interaction verification
  await runGate('G04', 'Offline browser lab hygiene and live VM DOM interaction audit', () => {
    const labPath = resolve(ROOT, 'view/reversible-self-veiling-lab.html')
    assert(existsSync(labPath), `Missing browser lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')

    assert(!/\bhttps?:\/\//i.test(html), 'External URL found in offline browser lab')
    assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'External stylesheet link found')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in browser lab')
    assert(!/linear-gradient|radial-gradient|box-shadow|filter:\s*blur/i.test(html), 'Gradient or blur found in flat lab CSS')

    const els = runLabInMockVm(html, 'view/reversible-self-veiling-lab.html')
    const getText = (id: string) => els.get(id)?.textContent ?? ''

    // Initial state: Veiled (1, 2), Live Steering, baseline c = 0.4
    assert(getText('metricMode').includes('Veiled') && getText('metricMode').includes('Live Steering'), `Unexpected initial metricMode: ${getText('metricMode')}`)
    assert(getText('metricEntropy') === '3.188 bits', `Unexpected initial metricEntropy: ${getText('metricEntropy')}`)
    assert(getText('metricScore') === '+2.231', `Unexpected initial metricScore: ${getText('metricScore')}`)
    assert(getText('metricFlex') === '3.984 / 6', `Unexpected initial metricFlex: ${getText('metricFlex')}`)
    assert(getText('metricNormDelta') === '0.00e+0', `Unexpected initial metricNormDelta: ${getText('metricNormDelta')}`)

    // Click btnSwap -> Reunited (S_veil^2 = I), H drops to 0.000, Score rises to +3.319, norm residual stays 0.00e+0
    els.get('btnSwap')?.click()
    assert(getText('metricMode').includes('Reunited'), `Expected Reunited after swap: ${getText('metricMode')}`)
    assert(getText('metricEntropy') === '0.000 bits', `Expected 0.000 bits after reunion: ${getText('metricEntropy')}`)
    assert(getText('metricScore') === '+3.319', `Expected +3.319 after reunion: ${getText('metricScore')}`)
    assert(getText('metricNormDelta') === '0.00e+0', `Norm residual changed after reunion: ${getText('metricNormDelta')}`)

    // Click btnSwap again -> back to Veiled (1, 2)
    els.get('btnSwap')?.click()
    assert(getText('metricMode').includes('Veiled'), `Expected Veiled after second swap: ${getText('metricMode')}`)
    assert(getText('metricEntropy') === '3.188 bits', `Expected 3.188 bits restored: ${getText('metricEntropy')}`)

    // Click btnModeSealed -> Sealed Playback: flex drops to 0.000 / 6 while entropy & score remain identical
    els.get('btnModeSealed')?.click()
    assert(getText('metricMode').includes('Sealed Playback'), `Expected Sealed Playback: ${getText('metricMode')}`)
    assert(getText('metricFlex') === '0.000 / 6', `Expected 0.000 / 6 flex in sealed mode: ${getText('metricFlex')}`)
    assert(getText('metricEntropy') === '3.188 bits', `Entropy shifted in sealed mode: ${getText('metricEntropy')}`)
    assert(getText('metricScore') === '+2.231', `Baseline score shifted in sealed mode: ${getText('metricScore')}`)

    // Click btnPerturb while in Sealed Playback -> score stays locked at +2.231
    els.get('btnPerturb')?.click()
    assert(getText('metricScore') === '+2.231', `Sealed playback score must not shift under perturb: ${getText('metricScore')}`)
    assert(getText('causalSummary').includes('0 / 6 legs'), `Expected 0 / 6 legs in sealed causalSummary: ${getText('causalSummary')}`)

    // Switch to Live Steering while perturbed -> flex restores and score diverges from baseline +2.231
    els.get('btnModeLive')?.click()
    assert(getText('metricMode').includes('Live Steering'), `Expected Live Steering: ${getText('metricMode')}`)
    assert(getText('metricFlex') === '3.984 / 6', `Expected 3.984 / 6 flex in live mode: ${getText('metricFlex')}`)
    const perturbedScore = getText('metricScore')
    assert(perturbedScore !== '+2.231', `Live steering score failed to diverge under perturb: ${perturbedScore}`)
    els.get('btnPerturb')?.click()
    assert(getText('metricScore') === '+2.231', `Baseline score failed to restore: ${getText('metricScore')}`)

    // Update sliders to Zero-Cost Last-Moment (m=5, h=6) and sweep sliderLambda
    els.get('sliderMemory')?.setSliderValue('5')
    els.get('sliderHorizon')?.setSliderValue('6')
    assert(getText('metricScore') === '+3.319', `Zero-cost (5,6) score mismatch: ${getText('metricScore')}`)
    assert(getText('metricEntropy') === '0.375 bits', `Zero-cost (5,6) entropy mismatch: ${getText('metricEntropy')}`)
    assert(getText('metricNormDelta') === '0.00e+0', `Norm residual non-zero after slider update`)

    els.get('sliderLambda')?.setSliderValue('0')
    assert(getText('evoReadout').includes('pure-outcome dominance'), `Expected pure-outcome dominance at lambda=0: ${getText('evoReadout')}`)
    els.get('sliderLambda')?.setSliderValue('1.20')
    assert(getText('evoReadout').includes('Local peak trap'), `Expected Local peak trap at lambda=1.20: ${getText('evoReadout')}`)

    // Exercise preset buttons and world cycling button
    els.get('btnPresetDeepVeil')?.click()
    assert(getText('labelMemory') === 'm = 0 / 6', `btnPresetDeepVeil memory mismatch: ${getText('labelMemory')}`)
    assert(getText('labelHorizon') === 'h = 1 / 6', `btnPresetDeepVeil horizon mismatch: ${getText('labelHorizon')}`)
    assert(getText('metricScore') === '+1.559', `btnPresetDeepVeil score mismatch: ${getText('metricScore')}`)
    assert(getText('metricEntropy') === '3.125 bits', `btnPresetDeepVeil entropy mismatch: ${getText('metricEntropy')}`)

    els.get('btnPresetZeroCost')?.click()
    assert(getText('labelMemory') === 'm = 5 / 6', `btnPresetZeroCost memory mismatch: ${getText('labelMemory')}`)
    assert(getText('labelHorizon') === 'h = 6 / 6', `btnPresetZeroCost horizon mismatch: ${getText('labelHorizon')}`)
    assert(getText('metricScore') === '+3.319', `btnPresetZeroCost score mismatch: ${getText('metricScore')}`)
    assert(getText('metricEntropy') === '0.375 bits', `btnPresetZeroCost entropy mismatch: ${getText('metricEntropy')}`)

    els.get('btnPresetFull')?.click()
    assert(getText('metricMode').includes('Reunited'), `btnPresetFull mode mismatch: ${getText('metricMode')}`)
    assert(getText('metricScore') === '+3.319', `btnPresetFull score mismatch: ${getText('metricScore')}`)
    assert(getText('metricEntropy') === '0.000 bits', `btnPresetFull entropy mismatch: ${getText('metricEntropy')}`)

    const worldBefore = getText('badgeWorld')
    assert(worldBefore.includes('w = 38'), `Expected initial w = 38 in badgeWorld: ${worldBefore}`)
    els.get('btnNextWorld')?.click()
    assert(getText('badgeWorld').includes('w = 49'), `Expected w = 49 after btnNextWorld: ${getText('badgeWorld')}`)
    els.get('btnNextWorld')?.click()
    assert(getText('badgeWorld').includes('w = 60'), `Expected w = 60 after second btnNextWorld: ${getText('badgeWorld')}`)

    return `Zero-CDN flat CSS clean; VM verified swap, live/sealed flex (3.984 vs 0.000), perturb (${perturbedScore}), presets (Deep Veil/Zero-Cost/Full), btnNextWorld (38->49->60), and lambda=0/1.20`
  })

  // G05: Dossier prose hygiene, scope honesty, Rust number sync, and view/index.html link
  await runGate('G05', 'Dossier prose hygiene, Rust benchmark sync, and view/index.html link', () => {
    const notePath = resolve(ROOT, 'note/reversible-self-veiling-agency.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')

    assert(!note.includes('\u2014'), 'Em-dash found in note/reversible-self-veiling-agency.md')
    assert(!note.includes(';'), 'Semicolon found in note/reversible-self-veiling-agency.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in dossier')
    assert(note.includes('Scope and Open Boundaries'), 'Dossier missing Scope and Open Boundaries section')
    assert(note.includes('How to Reproduce'), 'Dossier missing How to Reproduce section')
    assert(note.includes('AxiomE'), 'Dossier missing explicit AxiomE separation')
    for (const token of ['100,352', '5.04', '3.04', '0.2917', '4.69', '0.6904125', '34,012,224']) {
      assert(note.includes(token), `Dossier missing verified Rust benchmark token: ${token}`)
    }

    const indexPath = resolve(ROOT, 'view/index.html')
    assert(existsSync(indexPath), `Missing view/index.html: ${indexPath}`)
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('reversible-self-veiling-lab.html'),
      'view/index.html does not link reversible-self-veiling-lab.html',
    )

    return '0 em-dashes, 0 semicolons, 0 banned words, Rust numbers synced, How to Reproduce & AxiomE boundary & view/index.html link verified'
  })

  // G06: 10/10 live perturbed-computation mutant negative-control suite
  const sweepFullRef = runCrossingSweepTs(false)
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'erase_masked_ports_breaks_involution_and_norm',
      description: 'Zero-resetting masked ports instead of unitary swapping destroys S_veil^2 = I and ell^2 norm',
      run: () => {
        const mut = auditD4SwapTs({ eraseMasked: true })
        assertMutantRejected(
          () => mut.allInvolutions && mut.maxDeltaNorm === 0,
          'M01 unitary swap involution and ell^2 norm conservation',
        )
      },
    },
    {
      id: 'M02',
      name: 'sign_flip_swap_breaks_d4_momentum',
      description: 'Negating amplitudes during swap violates 4D D_4 root-weighted momentum conservation',
      run: () => {
        const mut = auditD4SwapTs({ flipSign: true })
        assertMutantRejected(
          () => mut.allMomentum && mut.maxDeltaSum === 0,
          'M02 exact 4D D_4 momentum and signed charge conservation',
        )
      },
    },
    {
      id: 'M03',
      name: 'local_epoch_corrupting_basket_breaks_reunion',
      description: 'Perturbing the isolated basket during local epoch breaks lossless reunion',
      run: () => {
        const mut = auditD4SwapTs({ corruptBasket: true })
        assertMutantRejected(
          () => mut.allReunions,
          'M03 lossless reunion after active-only local epoch',
        )
      },
    },
    {
      id: 'M04',
      name: 'leaking_pref_c_into_sealed_playback_breaks_separation',
      description: 'Perturbing sealed playback so it leaks prefC produces sealedFlex > 0 and fails live-vs-sealed separation',
      run: () => {
        const mut = runCausalTestTs({ leakPrefCToSealed: true })
        assertMutantRejected(
          () => mut.sealedFlex === 0 && mut.liveFlex > mut.sealedFlex,
          'M04 sealed playback zero interventional flex under live perturbation',
        )
      },
    },
    {
      id: 'M05',
      name: 'freeze_live_preference_destroys_causal_separation',
      description: 'Ignoring local preference weight c inside live steering collapses live flex to 0',
      run: () => {
        const mut = runCausalTestTs({ freezePrefC: true })
        assertMutantRejected(
          () => mut.liveFlex > 0 && mut.liveFlex > mut.sealedFlex,
          'M05 live steering causal separation from sealed playback',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupting_evolution_mismatch_eliminates_diagonal_traps',
      description: 'Perturbing evaluateEvolutionTs by dropping the quadratic mismatch term eliminates the 3 local peak traps and shifts optimum from (2,2)',
      run: () => {
        const mut = evaluateEvolutionTs(sweepFullRef.grid, 0.65, 0.06, 1.8, {
          corruptDropMismatch: true,
        })
        assertMutantRejected(
          () => mut.traps.length === 3 && mut.bestM === 2 && mut.bestH === 2,
          'M06 evolutionary local-peak trap detection on perturbed fitness grid',
        )
      },
    },
    {
      id: 'M07',
      name: 'enlarging_t_decision_breaks_latency_veil',
      description: 'Perturbing tDecision to equal 2 * dRet inside runLatencyVeilTs violates T_decision < 2 * d_ret < T_epoch',
      run: () => {
        const mut = runLatencyVeilTs({ decisionExceedsRoundTrip: true })
        assertMutantRejected(
          () => mut.allVeilsHold,
          'M07 finite-speed latency veil inequality T_decision < 2 * d_ret < T_epoch',
        )
      },
    },
    {
      id: 'M08',
      name: 'concealing_decision_leg_breaks_zero_cost_timing',
      description: 'Perturbing veiledLegActionTs to withhold the decision-instant leg causes (5, 6) utility to fall below full access (5.04)',
      run: () => {
        const mutSweep = runCrossingSweepTs(true, { concealDecisionLeg: true })
        const full = mutSweep.grid.find((p) => p.m === 6 && p.h === 6)!
        const lastMoment = mutSweep.grid.find((p) => p.m === 5 && p.h === 6)!
        assertMutantRejected(
          () => Math.abs(lastMoment.expectedUtility - full.expectedUtility) < 1e-9,
          'M08 zero-cost timing requires disclosure at or before decision instant',
        )
      },
    },
    {
      id: 'M09',
      name: 'singular_local_epoch_breaks_bijectivity_and_norm',
      description: 'Replacing bijective cyclic shift with singular a_i + a_{i+1} + 1 breaks local epoch invertibility and ell^2 norm conservation',
      run: () => {
        const mut = auditD4SwapTs({ singularLocalEpoch: true })
        assertMutantRejected(
          () => mut.allLocalEpochsBijective && mut.maxLocalEpochDeltaNorm === 0,
          'M09 bijective ell^2-norm-conserving local epoch evolution',
        )
      },
    },
    {
      id: 'M10',
      name: 'history_leaking_memoryless_policy_causes_flips',
      description: 'Perturbing the m = 0 character policy to depend on hidden_history causes nonzero history flips and fails memoryless invariance',
      run: () => {
        const mut = runZeroMemoryCharacterTs({ leakHiddenHistory: true })
        assertMutantRejected(
          () => mut.historyFlips === 0 && mut.fidelity === 1.0 && mut.pairsSeparated === 3,
          'M10 memoryless policy invariance across 64 hidden histories',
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
      'code/proof/Vibe/ReversibleSelfVeilingAgency.lean',
      'code/compute/physics/reversible-self-veiling-agency-rust/src/lib.rs',
      'code/compute/physics/reversible-self-veiling-agency-rust/src/main.rs',
      'note/reversible-self-veiling-agency.md',
      'view/reversible-self-veiling-lab.html',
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
          module: 'reversible-self-veiling-agency',
          mode: payload.mode,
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
    console.log(`\n=== reversible-self-veiling-agency (${payload.mode}) ===`)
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
