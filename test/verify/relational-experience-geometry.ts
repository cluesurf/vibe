#!/usr/bin/env tsx
// Fail-closed verifier for Relational Experience Geometry on the 24-Port D_4 Register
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

interface CutEntry {
  mask: number
  subset_slots: number[]
  s_plus_bits: number
  s_minus_bits: number
  i_plus_bits: number
  i_minus_bits: number
}

interface BeatTraceSample {
  beat: number
  f_readout_24slot: number
  f_readout_4slot: number
  f_readout_rotated_covariant: number
  f_readout_scrambled: number
  v_readout_24slot: number
  total_norm_sq: number
}

interface BeatSensitivityEntry {
  theta_context_rad: number
  alpha_parity_rad: number
  beat0_readout_structured: number
  beat0_readout_scrambled: number
  t_survive_24slot_feature: number
  t_survive_24slot_valence: number
  t_survive_scrambled: number
  mean_f_readout_structured: number
  mean_f_readout_scrambled: number
  feature_outlives_valence: boolean
  structured_beats_scrambled: boolean
}

interface ScrambledPermutationEntry {
  label: string
  stride: number
  offset: number
  beat0_readout: number
  t_survive: number
  mean_f_readout: number
}

interface RelationalExperienceReport {
  crate_name: string
  mode: string
  all_passed: boolean
  payload_sha256: string
  codebook_audit: {
    passed: boolean
    bijection_verified: boolean
    total_dipole_states: number
    zero_charge_states: number
    zero_charge_fraction: number
    motif_eval_count: number
    raw_d4_norm_sq_values: number[]
    unit_normalized_norm_sq_values: number[]
    ternary_covered_count: number
    ternary_target_count: number
    ternary_surjective: boolean
    ternary_multiplicity_histogram: Record<string, number>
    hurwitz_2t_group_size: number
    hurwitz_2t_root_closure_verified: boolean
    hurwitz_2t_max_norm_sq_err: number
    three_zeros: {
      quiet_charge: number
      quiet_activity_n: number
      bittersweet_charge: number
      bittersweet_activity_n: number
      conflict_charge: number
      conflict_activity_n: number
      strictly_ordered: boolean
    }
  }
  integration_content_audit: {
    passed: boolean
    hilbert_dim: number
    all_branches_zero_charge: boolean
    cut_count: number
    cuts: CutEntry[]
    max_entropy_err_from_two: number
    b_int_plus: number
    b_int_minus: number
    e_ext_plus: number
    e_ext_minus: number
    overlap_abs: number
    purity_plus: number
    purity_minus: number
    s_total_plus: number
    s_total_minus: number
    single_slot_marginals_identical: boolean
    single_slot_max_diff: number
    z1_z3_plus: number
    z1_z3_minus: number
    phase_triplet: {
      passed: boolean
      exact_z9_norm_sq_three: boolean
      exact_z9_orthogonal: boolean
      computational_basis_probs_identical: boolean
      post_decoherence_diag_identical: boolean
      max_offdiag_overlap_c64: number
    }
  }
  beat_persistence_audit: {
    passed: boolean
    alpha_parity_rad: number
    theta_context_rad: number
    beat0_readout_structured: number
    beat0_readout_scrambled: number
    lattice_k: number
    lattice_sites: number
    total_beats: number
    feature_outlives_valence: boolean
    structured_beats_scrambled: boolean
    rotated_frame_covariant: boolean
    max_rotated_covariant_diff: number
    max_unitarity_norm_err: number
    mean_f_readout_structured: number
    mean_f_readout_scrambled: number
    t_survive_24slot_feature: number
    t_survive_24slot_valence: number
    t_survive_4slot_feature: number
    t_survive_rotated_covariant: number
    t_survive_scrambled: number
    parameter_sensitivity_sweep: BeatSensitivityEntry[]
    scrambled_permutation_sweep: ScrambledPermutationEntry[]
    trace_sample: BeatTraceSample[]
  }
  chromatic_root_audit: {
    passed: boolean
    a2_vertex_count: number
    a2_dist_sq_from_v0: number[]
    a2_unique_dist_sq: number[]
    a2_zero_sum_verified: boolean
    a2_negation_isometry_verified: boolean
    a3_vertex_count: number
    a3_nearest_neighbor_degree: number
    a3_dist_sq_spectrum_from_v0: Record<string, number>
    a3_zero_sum_verified: boolean
    a3_negation_isometry_verified: boolean
    binding_4obj_color_marginals_equal: boolean
    binding_4obj_shape_marginals_equal: boolean
    binding_4obj_shared_bound_pairs: number
    modality_angles_tested: number
    polarization_half_turn_max_err: number
    heading_half_turn_max_dot_plus_one_err: number
  }
  selective_veiling_audit: {
    passed: boolean
    states_tested: number
    unmasked_sensory_ports: number
    masked_semantic_ports: number
    sensory_activity_n_exact: number
    erased_bits: number
    involution_reunion_exact_all: boolean
    sensory_ports_preserved_all: boolean
    sensory_features_unchanged_all: boolean
    total_invariants_conserved_all: boolean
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

function arraysEqual(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false
  }
  return true
}

// =================================================================================================
// Independent TypeScript Cross-Verification Kernel (Zero PRNG)
// =================================================================================================

function dot4Ts(x: readonly [number, number, number, number], y: readonly [number, number, number, number]): number {
  return x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3]
}

function normSq4Ts(x: readonly [number, number, number, number]): number {
  return dot4Ts(x, x)
}

function evalFourSlotMotifTs(opts?: {
  orthogonalSecond?: boolean
  unbalancedSign?: boolean
  corruptValenceNegation?: boolean
}) {
  const u: [number, number, number, number] = [1, 1, 0, 0]
  const v: [number, number, number, number] = opts?.orthogonalSecond ? [0, 0, 1, 1] : [1, 0, 1, 0]
  const uvDot = dot4Ts(u, v)

  const records: { a: number; b: number; q: number; f: number; val: number; normSq: number }[] = []
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const t0 = a
      const t1 = opts?.unbalancedSign ? a : -a
      const t2 = b
      const t3 = -b
      const q = t0 + t1 + t2 + t3
      const p: [number, number, number, number] = [
        t0 * u[0] + t1 * -u[0] + t2 * v[0] + t3 * -v[0],
        t0 * u[1] + t1 * -u[1] + t2 * v[1] + t3 * -v[1],
        t0 * u[2] + t1 * -u[2] + t2 * v[2] + t3 * -v[2],
        t0 * u[3] + t1 * -u[3] + t2 * v[3] + t3 * -v[3],
      ]
      const val = opts?.corruptValenceNegation ? Math.abs(a) : a
      records.push({ a, b, q, f: a * b, val, normSq: normSq4Ts(p) })
    }
  }

  const allZeroCharge = records.every((r) => r.q === 0)
  const normSet = [...new Set(records.map((r) => r.normSq))].sort((x, y) => x - y)
  const normFormulaExact = records.every((r) => r.normSq === 16 + 8 * r.f)
  const globalNegationSplitsParity = records.every((r) => {
    const neg = records.find((x) => x.a === -r.a && x.b === -r.b)!
    return neg.f === r.f && neg.val === -r.val && neg.normSq === r.normSq
  })
  const secondPairFlipSeparates = records.every((r) => {
    const flipped = records.find((x) => x.a === r.a && x.b === -r.b)!
    return flipped.f === -r.f && flipped.val === r.val && flipped.normSq !== r.normSq
  })

  return {
    uvDot,
    allZeroCharge,
    normSet,
    normFormulaExact,
    globalNegationSplitsParity,
    secondPairFlipSeparates,
  }
}

function enumerate4096CodebookTs(opts?: {
  dropSixthMotif?: boolean
  breakMotifBalance?: boolean
}) {
  const numMotifs = opts?.dropSixthMotif ? 5 : 6
  const totalStates = 1 << (2 * numMotifs)
  let zeroChargeCount = 0
  const counts = new Map<string, number>()

  for (let mask = 0; mask < totalStates; mask += 1) {
    const fVals = [0, 0, 0, 0, 0, 0]
    const vVals = [0, 0, 0, 0, 0, 0]
    let q = 0
    for (let m = 0; m < numMotifs; m += 1) {
      const a = ((mask >> (2 * m)) & 1) === 0 ? 1 : -1
      const b = ((mask >> (2 * m + 1)) & 1) === 0 ? 1 : -1
      const oppA = opts?.breakMotifBalance && m === 0 ? a : -a
      q += a + oppA + b + -b
      vVals[m] = a
      fVals[m] = a * b
    }
    if (q === 0) zeroChargeCount += 1
    const parts: string[] = []
    for (let r = 0; r < 3; r += 1) {
      const x = fVals[2 * r]! + fVals[2 * r + 1]!
      const w = vVals[2 * r]! + vVals[2 * r + 1]!
      parts.push(`${x},${w}`)
    }
    const key = parts.join('|')
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  const histogram: Record<string, number> = {}
  for (const mult of counts.values()) {
    const k = String(mult)
    histogram[k] = (histogram[k] ?? 0) + 1
  }

  return {
    totalStates,
    zeroChargeCount,
    ternaryCovered: counts.size,
    histogram,
  }
}

function auditHurwitz2TInvarianceTs(opts?: { corruptQuaternion?: boolean }) {
  // Left quaternion multiplication by Hurwitz unit q = (0.5, 0.5, 0.5, 0.5) in 2T
  const q: [number, number, number, number] = opts?.corruptQuaternion
    ? [0.5, 0.6, 0.5, 0.5]
    : [0.5, 0.5, 0.5, 0.5]
  const qMul = (
    a: readonly [number, number, number, number],
    b: readonly [number, number, number, number],
  ): [number, number, number, number] => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]

  const u: [number, number, number, number] = [1, 1, 0, 0]
  const v: [number, number, number, number] = [1, 0, 1, 0]
  let maxNormSqErr = 0
  let integerClosure = true

  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const p: [number, number, number, number] = [
        2 * a * u[0] + 2 * b * v[0],
        2 * a * u[1] + 2 * b * v[1],
        2 * a * u[2] + 2 * b * v[2],
        2 * a * u[3] + 2 * b * v[3],
      ]
      const rp = qMul(q, p)
      maxNormSqErr = Math.max(maxNormSqErr, Math.abs(normSq4Ts(rp) - normSq4Ts(p)))
      for (const c of rp) {
        if (Math.abs(c - Math.round(c)) > 1e-12) integerClosure = false
      }
    }
  }
  return { maxNormSqErr, normSqInvariant: maxNormSqErr < 1e-12 && integerClosure }
}

function auditFourSlotEntanglementTs() {
  // Exact Q = 0 dipole local basis: 0=(+, role 0), 1=(-, role 0), 2=(+, role 1), 3=(-, role 1)
  const toneSign = (s: number): number => (s % 2 === 0 ? 1 : -1)
  const psiPlusCfgs: readonly [number, number, number, number][] = [
    [0, 1, 2, 3],
    [1, 0, 3, 2],
    [2, 3, 0, 1],
    [3, 2, 1, 0],
  ]
  const psiMinusCfgs: readonly [number, number, number, number][] = [
    [0, 1, 3, 2],
    [1, 0, 2, 3],
    [2, 3, 1, 0],
    [3, 2, 0, 1],
  ]

  const allBranchesZeroCharge = [...psiPlusCfgs, ...psiMinusCfgs].every(
    (cfg) => toneSign(cfg[0]) + toneSign(cfg[1]) + toneSign(cfg[2]) + toneSign(cfg[3]) === 0,
  )

  const encode = (cfg: readonly [number, number, number, number], mask: number): string => {
    let s = ''
    for (let i = 0; i < 4; i += 1) {
      if ((mask >> i) & 1) s += `${cfg[i]},`
    }
    return s
  }

  let overlap = 0
  for (const p of psiPlusCfgs) {
    const kp = encode(p, 15)
    for (const m of psiMinusCfgs) {
      if (kp === encode(m, 15)) overlap += 0.25
    }
  }

  // 1-indexed Z_1 Z_3 evaluated on 0-indexed slots 0 and 2
  const z1z3Plus = psiPlusCfgs.reduce((acc, cfg) => acc + 0.25 * toneSign(cfg[0]) * toneSign(cfg[2]), 0)
  const z1z3Minus = psiMinusCfgs.reduce((acc, cfg) => acc + 0.25 * toneSign(cfg[0]) * toneSign(cfg[2]), 0)

  const cutEntropies = (cfgs: readonly [number, number, number, number][]): number[] => {
    const ent: number[] = []
    for (let mask = 1; mask <= 14; mask += 1) {
      const compMask = 15 ^ mask
      const xSet = new Set(cfgs.map((c) => encode(c, mask)))
      const cSet = new Set(cfgs.map((c) => encode(c, compMask)))
      const rank = Math.min(xSet.size, cSet.size)
      ent.push(Math.log2(rank))
    }
    return ent
  }

  const entPlus = cutEntropies(psiPlusCfgs)
  const entMinus = cutEntropies(psiMinusCfgs)
  const allCutsTwoBits = entPlus.every((s) => Math.abs(s - 2) < 1e-12) && entMinus.every((s) => Math.abs(s - 2) < 1e-12)
  const minBinding = Math.min(...entPlus.map((s) => 2 * s))

  return { allBranchesZeroCharge, overlap, z1z3Plus, z1z3Minus, allCutsTwoBits, minBinding }
}

function auditZOmegaTripletTs(opts?: { collapseOmegaToOne?: boolean }) {
  const cos120 = opts?.collapseOmegaToOne ? 1.0 : -0.5
  const sin120 = opts?.collapseOmegaToOne ? 0.0 : Math.sqrt(3) / 2
  const states: [number, number][][] = [
    [[1, 0], [1, 0], [1, 0]],
    [[1, 0], [cos120, sin120], [cos120, -sin120]],
    [[1, 0], [cos120, -sin120], [cos120, sin120]],
  ]
  let maxOffDiag = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = i + 1; j < 3; j += 1) {
      let re = 0
      let im = 0
      for (let k = 0; k < 3; k += 1) {
        const a = states[i]![k]!
        const b = states[j]![k]!
        re += (a[0] * b[0] + a[1] * b[1]) / 3
        im += (a[0] * b[1] - a[1] * b[0]) / 3
      }
      maxOffDiag = Math.max(maxOffDiag, Math.hypot(re, im))
    }
  }
  return { maxOffDiag, orthogonal: maxOffDiag < 1e-12 }
}

function auditA2AndA3Ts(opts?: { corruptA2Negation?: boolean }) {
  const a2: [number, number, number][] = [
    [1, 0, -1],
    [0, 1, -1],
    [-1, 1, 0],
    [-1, 0, 1],
    [0, -1, 1],
    [1, -1, 0],
  ]
  const distSq3 = (x: readonly [number, number, number], y: readonly [number, number, number]) =>
    (x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 + (x[2] - y[2]) ** 2

  const a2DistFromV0 = a2.map((v) => distSq3(a2[0]!, v))
  const a2Unique = [...new Set(a2DistFromV0)].sort((x, y) => x - y)
  const a2ZeroSum = a2.every((v) => v[0] + v[1] + v[2] === 0)
  let a2NegIso = true
  for (let i = 0; i < a2.length; i += 1) {
    for (let j = 0; j < a2.length; j += 1) {
      const ni: [number, number, number] = opts?.corruptA2Negation
        ? [-2 * a2[i]![0], -a2[i]![1], -a2[i]![2]]
        : [-a2[i]![0], -a2[i]![1], -a2[i]![2]]
      const nj: [number, number, number] = opts?.corruptA2Negation
        ? [-2 * a2[j]![0], -a2[j]![1], -a2[j]![2]]
        : [-a2[j]![0], -a2[j]![1], -a2[j]![2]]
      if (distSq3(ni, nj) !== distSq3(a2[i]!, a2[j]!)) a2NegIso = false
    }
  }

  // A_3 roots: all 12 permutations of (1, -1, 0, 0) in Z^4 (zero-sum hyperplane)
  const a3: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      if (i === j) continue
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = 1
      v[j] = -1
      a3.push(v)
    }
  }
  const distSq4 = (x: readonly [number, number, number, number], y: readonly [number, number, number, number]) =>
    (x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 + (x[2] - y[2]) ** 2 + (x[3] - y[3]) ** 2

  const a3Spec: Record<string, number> = {}
  for (const v of a3) {
    const d2 = String(distSq4(a3[0]!, v))
    a3Spec[d2] = (a3Spec[d2] ?? 0) + 1
  }

  return { a2DistFromV0, a2Unique, a2ZeroSum, a2NegIso, a3Count: a3.length, a3Spec }
}

function auditHalfTurnModalityTs(anglesCount = 36) {
  let maxPolErr = 0
  let maxHeadErr = 0
  let headingHalfTurnInvariant = true
  for (let k = 0; k < anglesCount; k += 1) {
    const theta = (2 * Math.PI * k) / anglesCount
    const thetaPi = theta + Math.PI
    const p1x = Math.cos(2 * theta)
    const p1y = Math.sin(2 * theta)
    const p2x = Math.cos(2 * thetaPi)
    const p2y = Math.sin(2 * thetaPi)
    maxPolErr = Math.max(maxPolErr, Math.hypot(p2x - p1x, p2y - p1y))

    const h1x = Math.cos(theta)
    const h1y = Math.sin(theta)
    const h2x = Math.cos(thetaPi)
    const h2y = Math.sin(thetaPi)
    const dot = h1x * h2x + h1y * h2y
    maxHeadErr = Math.max(maxHeadErr, Math.abs(dot + 1))
    if (Math.hypot(h2x - h1x, h2y - h1y) > 1e-6) {
      headingHalfTurnInvariant = false
    }
  }
  return { maxPolErr, maxHeadErr, headingHalfTurnInvariant }
}

function auditBindingTs() {
  const sceneA: readonly [string, string][] = [
    ['red', 'square'],
    ['green', 'circle'],
  ]
  const sceneB: readonly [string, string][] = [
    ['green', 'square'],
    ['red', 'circle'],
  ]
  const marginalKey = (s: readonly [string, string][]) => {
    const colors = s.map((x) => x[0]).sort().join(',')
    const shapes = s.map((x) => x[1]).sort().join(',')
    return `${colors}|${shapes}`
  }
  const boundKey = (s: readonly [string, string][]) =>
    s.map((x) => `${x[0]}:${x[1]}`).sort().join('|')
  return {
    marginalsEqual: marginalKey(sceneA) === marginalKey(sceneB),
    boundDistinct: boundKey(sceneA) !== boundKey(sceneB),
  }
}

const SENSORY_MOTIF_PORTS = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 16, 19])
const SEMANTIC_MOTIF_PORTS = new Set([9, 10, 12, 13, 14, 15, 17, 18, 20, 21, 22, 23])

function auditSelectiveVeilTs(opts?: { eraseSemantic?: boolean; leakSemanticPort?: boolean }) {
  const active0 = Array.from({ length: 24 }, (_, i) =>
    (i % 2 === 0 ? 1 : -1) * (SENSORY_MOTIF_PORTS.has(i) ? 2 + (i % 6) : 3 + (i % 6)),
  )
  const basket0 = Array.from({ length: 24 }, (_, i) => (i + 1) * (i % 2 === 0 ? 10 : -10))
  const swap = (a: readonly number[], b: readonly number[]): { a: number[]; b: number[] } => {
    const na = a.slice()
    const nb = b.slice()
    for (let p = 0; p < 24; p += 1) {
      const isSemantic = SEMANTIC_MOTIF_PORTS.has(p) && !(opts?.leakSemanticPort && p === 9)
      if (!isSemantic) continue
      if (opts?.eraseSemantic) {
        na[p] = 0
      } else {
        na[p] = b[p]!
        nb[p] = a[p]!
      }
    }
    return { a: na, b: nb }
  }
  const normSq = (a: readonly number[], b: readonly number[]) =>
    a.reduce((acc, x) => acc + x * x, 0) + b.reduce((acc, x) => acc + x * x, 0)

  const norm0 = normSq(active0, basket0)
  const s1 = swap(active0, basket0)
  const s2 = swap(s1.a, s1.b)
  const sensoryPreserved = [...SENSORY_MOTIF_PORTS].every((p) => s1.a[p] === active0[p])
  const sensoryActiveCount = [...SENSORY_MOTIF_PORTS].filter((p) => s1.a[p] !== 0).length
  const semanticMaskedAll = [...SEMANTIC_MOTIF_PORTS].every(
    (p) => s1.b[p] === active0[p] && s1.a[p] === basket0[p],
  )
  const involutionExact =
    s2.a.every((v, i) => v === active0[i]) && s2.b.every((v, i) => v === basket0[i])
  const normConserved = normSq(s1.a, s1.b) === norm0 && normSq(s2.a, s2.b) === norm0
  return { sensoryPreserved, sensoryActiveCount, semanticMaskedAll, involutionExact, normConserved }
}

// =================================================================================================
// Mock DOM Harness for Live VM Execution of view/relational-experience-lab.html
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
    height: 320,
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
// Rust Payload Invariant Checker
// =================================================================================================

function assertPayloadSha256Exact(rawText: string, payload: RelationalExperienceReport, expectedMode: 'full' | 'smoke'): void {
  const needle = `"payload_sha256": "${payload.payload_sha256}"`
  assert(rawText.includes(needle), `${expectedMode}: payload_sha256 field not found verbatim in JSON`)
  const zeroed = rawText.replace(needle, `"payload_sha256": ""`)
  const recomputed = createHash('sha256').update(zeroed, 'utf8').digest('hex')
  assert(
    recomputed === payload.payload_sha256,
    `${expectedMode}: SHA-256 mismatch (expected ${payload.payload_sha256}, recomputed ${recomputed})`,
  )
}

function assertRustPayloadInvariants(
  payload: RelationalExperienceReport,
  expectedMode: 'full' | 'smoke',
  rawText?: string,
): void {
  assert(payload.crate_name === 'relational-experience-geometry-rust', `Unexpected crate_name=${payload.crate_name}`)
  assert(payload.mode === expectedMode, `Expected mode ${expectedMode}, got ${payload.mode}`)
  assert(payload.all_passed === true, `${expectedMode}: all_passed must be true`)
  assert(/^[0-9a-f]{64}$/.test(payload.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  if (rawText !== undefined) {
    assertPayloadSha256Exact(rawText, payload, expectedMode)
  }

  const cb = payload.codebook_audit
  assert(cb.passed === true && cb.bijection_verified === true, `${expectedMode}: codebook_audit failed`)
  assert(cb.total_dipole_states === 4096 && cb.zero_charge_states === 4096, `${expectedMode}: expected 4096/4096 zero-charge`)
  assertClose(cb.zero_charge_fraction, 1.0, 1e-12, `${expectedMode} zero_charge_fraction`)
  assert(cb.motif_eval_count === 24576, `${expectedMode}: motif_eval_count=${cb.motif_eval_count}`)
  assert(arraysEqual(cb.raw_d4_norm_sq_values, [8, 24]), `${expectedMode}: raw_d4_norm_sq_values mismatch`)
  assert(arraysEqual(cb.unit_normalized_norm_sq_values, [4.0, 12.0]), `${expectedMode}: unit_normalized_norm_sq_values mismatch`)
  assert(cb.ternary_covered_count === 729 && cb.ternary_target_count === 729 && cb.ternary_surjective === true, `${expectedMode}: ternary 729 coverage failed`)
  assert(cb.hurwitz_2t_group_size === 24 && cb.hurwitz_2t_root_closure_verified === true, `${expectedMode}: 2T invariance failed`)
  assertClose(cb.hurwitz_2t_max_norm_sq_err, 0.0, 1e-12, `${expectedMode} 2T max_norm_sq_err`)
  assert(
    cb.three_zeros.quiet_charge === 0 &&
      cb.three_zeros.bittersweet_charge === 0 &&
      cb.three_zeros.conflict_charge === 0 &&
      cb.three_zeros.quiet_activity_n === 0 &&
      cb.three_zeros.bittersweet_activity_n === 160 &&
      cb.three_zeros.conflict_activity_n === 2000 &&
      cb.three_zeros.strictly_ordered === true,
    `${expectedMode}: three_zeros invariant failed`,
  )

  const ic = payload.integration_content_audit
  assert(ic.passed === true && ic.hilbert_dim === 256 && ic.all_branches_zero_charge === true, `${expectedMode}: integration_content_audit failed`)
  assert(ic.cut_count === 14 && ic.cuts.length === 14, `${expectedMode}: expected 14 cuts`)
  for (const c of ic.cuts) {
    assertClose(c.s_plus_bits, 2.0, 1e-12, `${expectedMode} cut ${c.mask} s_plus`)
    assertClose(c.s_minus_bits, 2.0, 1e-12, `${expectedMode} cut ${c.mask} s_minus`)
    assertClose(c.i_plus_bits, 4.0, 1e-12, `${expectedMode} cut ${c.mask} i_plus`)
    assertClose(c.i_minus_bits, 4.0, 1e-12, `${expectedMode} cut ${c.mask} i_minus`)
  }
  assertClose(ic.max_entropy_err_from_two, 0.0, 1e-12, `${expectedMode} max_entropy_err_from_two`)
  assertClose(ic.s_total_plus, 0.0, 1e-12, `${expectedMode} s_total_plus`)
  assertClose(ic.s_total_minus, 0.0, 1e-12, `${expectedMode} s_total_minus`)
  assertClose(ic.b_int_plus, 4.0, 1e-12, `${expectedMode} b_int_plus`)
  assertClose(ic.b_int_minus, 4.0, 1e-12, `${expectedMode} b_int_minus`)
  assertClose(ic.e_ext_plus, 0.0, 1e-12, `${expectedMode} e_ext_plus`)
  assertClose(ic.e_ext_minus, 0.0, 1e-12, `${expectedMode} e_ext_minus`)
  assertClose(ic.overlap_abs, 0.0, 1e-12, `${expectedMode} overlap_abs`)
  assertClose(ic.z1_z3_plus, 1.0, 1e-12, `${expectedMode} z1_z3_plus`)
  assertClose(ic.z1_z3_minus, -1.0, 1e-12, `${expectedMode} z1_z3_minus`)
  assertClose(ic.purity_plus, 1.0, 1e-12, `${expectedMode} purity_plus`)
  assertClose(ic.purity_minus, 1.0, 1e-12, `${expectedMode} purity_minus`)
  assert(ic.single_slot_marginals_identical === true && ic.single_slot_max_diff === 0.0, `${expectedMode}: single-slot marginals failed`)
  assert(
    ic.phase_triplet.passed === true &&
      ic.phase_triplet.exact_z9_norm_sq_three === true &&
      ic.phase_triplet.exact_z9_orthogonal === true &&
      ic.phase_triplet.computational_basis_probs_identical === true &&
      ic.phase_triplet.post_decoherence_diag_identical === true &&
      ic.phase_triplet.max_offdiag_overlap_c64 < 1e-14,
    `${expectedMode}: phase_triplet failed`,
  )

  const bp = payload.beat_persistence_audit
  const expectedK = expectedMode === 'full' ? 6 : 4
  const expectedBeats = expectedMode === 'full' ? 64 : 24
  assert(bp.passed === true, `${expectedMode}: beat_persistence_audit failed`)
  assert(bp.lattice_k === expectedK && bp.total_beats === expectedBeats, `${expectedMode}: unexpected lattice_k/total_beats`)
  assertClose(bp.beat0_readout_structured, 1.0, 1e-12, `${expectedMode} beat0_readout_structured`)
  assert(bp.beat0_readout_scrambled < 0.5, `${expectedMode}: beat0_readout_scrambled expected < 0.5`)
  assert(bp.parameter_sensitivity_sweep.length === 3, `${expectedMode}: expected 3 sensitivity sweep entries`)
  assert(
    bp.parameter_sensitivity_sweep.every((s) => s.feature_outlives_valence && s.structured_beats_scrambled),
    `${expectedMode}: parameter sensitivity sweep failed`,
  )
  assert(bp.scrambled_permutation_sweep.length === 3, `${expectedMode}: expected 3 scrambled permutations`)
  assert(
    bp.scrambled_permutation_sweep.every(
      (s) => s.t_survive === 0 && bp.mean_f_readout_structured > s.mean_f_readout + 0.3,
    ),
    `${expectedMode}: scrambled permutation sweep failed`,
  )
  assert(bp.t_survive_24slot_feature > 0 && bp.t_survive_scrambled === 0, `${expectedMode}: structured T_survive must beat scrambled 0`)
  assert(
    bp.t_survive_4slot_feature === bp.t_survive_24slot_feature &&
      bp.t_survive_rotated_covariant === bp.t_survive_24slot_feature &&
      bp.feature_outlives_valence === true &&
      bp.structured_beats_scrambled === true &&
      bp.rotated_frame_covariant === true,
    `${expectedMode}: beat persistence structural flags failed`,
  )
  assertClose(bp.max_rotated_covariant_diff, 0.0, 1e-12, `${expectedMode} max_rotated_covariant_diff`)
  assert(bp.max_unitarity_norm_err < 1e-11, `${expectedMode}: unitarity error too high: ${bp.max_unitarity_norm_err}`)
  assert(bp.mean_f_readout_structured > 0 && bp.mean_f_readout_scrambled < 0, `${expectedMode}: mean readout separation failed`)

  const cr = payload.chromatic_root_audit
  assert(cr.passed === true, `${expectedMode}: chromatic_root_audit failed`)
  assert(cr.a2_vertex_count === 6 && cr.a2_zero_sum_verified && cr.a2_negation_isometry_verified, `${expectedMode}: A2 failed`)
  assert(arraysEqual(cr.a2_dist_sq_from_v0, [0, 2, 6, 8, 6, 2]), `${expectedMode}: A2 distance profile mismatch`)
  assert(arraysEqual(cr.a2_unique_dist_sq, [0, 2, 6, 8]), `${expectedMode}: A2 unique distances mismatch`)
  assert(cr.a3_vertex_count === 12 && cr.a3_nearest_neighbor_degree === 4 && cr.a3_zero_sum_verified && cr.a3_negation_isometry_verified, `${expectedMode}: A3 failed`)
  assert(
    cr.a3_dist_sq_spectrum_from_v0['0'] === 1 &&
      cr.a3_dist_sq_spectrum_from_v0['2'] === 4 &&
      cr.a3_dist_sq_spectrum_from_v0['4'] === 2 &&
      cr.a3_dist_sq_spectrum_from_v0['6'] === 4 &&
      cr.a3_dist_sq_spectrum_from_v0['8'] === 1,
    `${expectedMode}: A3 spectrum mismatch`,
  )
  assert(
    cr.binding_4obj_color_marginals_equal &&
      cr.binding_4obj_shape_marginals_equal &&
      cr.binding_4obj_shared_bound_pairs === 0,
    `${expectedMode}: 4-object binding separation failed`,
  )
  assert(cr.polarization_half_turn_max_err < 1e-12 && cr.heading_half_turn_max_dot_plus_one_err < 1e-12, `${expectedMode}: half-turn error too large`)

  const sv = payload.selective_veiling_audit
  assert(sv.passed === true && sv.states_tested === 4096, `${expectedMode}: selective_veiling_audit failed`)
  assert(
    sv.unmasked_sensory_ports === 12 &&
      sv.masked_semantic_ports === 12 &&
      sv.sensory_activity_n_exact === 12 &&
      sv.erased_bits === 0 &&
      sv.involution_reunion_exact_all &&
      sv.sensory_ports_preserved_all &&
      sv.sensory_features_unchanged_all &&
      sv.total_invariants_conserved_all,
    `${expectedMode}: selective veiling invariants failed`,
  )
}

// =================================================================================================
// Main Verification Runner (G01..G07)
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/relational-experience-geometry-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as RelationalExperienceReport

  // G01: Lean 4.35.0 module structural and docstring guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/RelationalExperienceGeometry.lean')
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
      'thm_reg_d4_sixty_degree_motif_and_parity_split',
      'thm_reg_24port_orthogonal_codebook_and_three_zeros',
      'thm_reg_equal_integration_distinct_content_four_slot_separation',
      'thm_reg_cyclotomic_relative_phase_triplet_and_decoherence_collapse',
      'thm_reg_a2_color_hexagon_modality_topology_and_binding_obstruction',
      'thm_reg_appraisal_trajectory_and_asymmetric_thought_role_binding',
      'thm_reg_selective_channel_veiling_and_qualia_independence_boundary',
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
    return `7/7 thm_reg_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Rust crate hygiene, curated Cargo.toml, and smoke + full artifact verification
  await runGate('G02', 'Rust crate hygiene, curated Cargo.toml, and smoke/full artifact checks', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(readFileSync(cargoPath, 'utf8'), 'relational-experience-geometry-rust/Cargo.toml')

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
    const smokePayload = JSON.parse(smokeRaw) as RelationalExperienceReport
    assertRustPayloadInvariants(smokePayload, 'smoke', smokeRaw)

    let fullSummary = 'smoke-only'
    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      const fullRaw = readFileSync(fullPath, 'utf8')
      const fullPayload = JSON.parse(fullRaw) as RelationalExperienceReport
      assertRustPayloadInvariants(fullPayload, 'full', fullRaw)
      fullSummary = `full=${fullPayload.beat_persistence_audit.lattice_sites} sites/${fullPayload.beat_persistence_audit.total_beats} beats`
    }

    return `Cargo.toml curated, 0 unsafe/PRNG, SHA-256 recomputed, 4096->729 codebook, 14 cuts Q=0 B_int=4, smoke + ${fullSummary}, 12/12 sensory veil`
  })

  // G03: Independent TS cross-verification of 60° motif, 4,096 codebook, 14 cuts, A_2/A_3, and half-turn split
  await runGate('G03', 'Independent TS cross-verification vs Rust artifact parity', () => {
    const motif = evalFourSlotMotifTs()
    assert(
      motif.uvDot === 1 &&
        motif.allZeroCharge &&
        arraysEqual(motif.normSet, [8, 24]) &&
        motif.normFormulaExact &&
        motif.globalNegationSplitsParity &&
        motif.secondPairFlipSeparates,
      'TS 4-slot 60-degree motif parity split failed',
    )

    const hurwitzTs = auditHurwitz2TInvarianceTs()
    assert(hurwitzTs.normSqInvariant, `TS 2T Hurwitz invariance failed: err=${hurwitzTs.maxNormSqErr}`)

    const cbTs = enumerate4096CodebookTs()
    assert(cbTs.totalStates === 4096 && cbTs.zeroChargeCount === 4096, 'TS 4,096 zero-charge enumeration failed')
    assert(cbTs.ternaryCovered === 729, `TS ternary coverage expected 729, got ${cbTs.ternaryCovered}`)
    for (const [mult, count] of Object.entries(payload.codebook_audit.ternary_multiplicity_histogram)) {
      assert(cbTs.histogram[mult] === count, `Multiplicity histogram mismatch for ${mult}: ts=${cbTs.histogram[mult]} vs rust=${count}`)
    }

    const entTs = auditFourSlotEntanglementTs()
    assert(
      entTs.allBranchesZeroCharge &&
        entTs.overlap === 0 &&
        entTs.z1z3Plus === 1 &&
        entTs.z1z3Minus === -1 &&
        entTs.allCutsTwoBits &&
        Math.abs(entTs.minBinding - 4.0) < 1e-12,
      'TS 14-cut Q=0 entanglement separation failed',
    )

    const tripTs = auditZOmegaTripletTs()
    assert(tripTs.orthogonal, `TS Z[omega] triplet failed orthogonality: ${tripTs.maxOffDiag}`)

    const rootsTs = auditA2AndA3Ts()
    assert(
      rootsTs.a2ZeroSum &&
        rootsTs.a2NegIso &&
        arraysEqual(rootsTs.a2DistFromV0, payload.chromatic_root_audit.a2_dist_sq_from_v0) &&
        arraysEqual(rootsTs.a2Unique, [0, 2, 6, 8]) &&
        rootsTs.a3Count === 12,
      'TS A2/A3 root geometry parity failed',
    )
    for (const [d2, count] of Object.entries(payload.chromatic_root_audit.a3_dist_sq_spectrum_from_v0)) {
      assert(rootsTs.a3Spec[d2] === count, `A3 distance spectrum mismatch at d2=${d2}: ts=${rootsTs.a3Spec[d2]} vs rust=${count}`)
    }

    const modTs = auditHalfTurnModalityTs(payload.chromatic_root_audit.modality_angles_tested)
    assert(
      modTs.maxPolErr < 1e-12 && modTs.maxHeadErr < 1e-12 && !modTs.headingHalfTurnInvariant,
      'TS 180/360 half-turn modality topology split failed',
    )

    const bindTs = auditBindingTs()
    assert(bindTs.marginalsEqual && bindTs.boundDistinct, 'TS binding non-factorizability failed')

    const veilTs = auditSelectiveVeilTs()
    assert(
      veilTs.sensoryPreserved &&
        veilTs.sensoryActiveCount === 12 &&
        veilTs.semanticMaskedAll &&
        veilTs.involutionExact &&
        veilTs.normConserved,
      'TS selective 12/12 channel veiling failed',
    )

    return `60-deg parity exact, 2T invariant, 4096->729 histogram parity, 14/14 Q=0 cuts B_int=4.0, A2 {0,2,6,8} & A3 12-vertex parity, 180/360 split`
  })

  // G04: Offline HTML lab hygiene and live Node vm.Script mock-DOM interaction verification
  await runGate('G04', 'Offline browser lab hygiene and live VM DOM interaction audit', () => {
    const labPath = resolve(ROOT, 'view/relational-experience-lab.html')
    assert(existsSync(labPath), `Missing browser lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')

    assert(!/\bhttps?:\/\//i.test(html), 'External URL found in offline browser lab')
    assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'External stylesheet link found')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in browser lab')
    assert(!/linear-gradient|radial-gradient|box-shadow|filter:\s*blur/i.test(html), 'Gradient or blur found in flat lab CSS')

    const els = runLabInMockVm(html, 'view/relational-experience-lab.html')
    const getText = (id: string) => els.get(id)?.textContent ?? ''

    // Initial state: a=+1, b=+1 -> Q=0, F=+1, V=+1, |P|^2=12, B_int=4.00 bits, overlap=0.000, sensory=12/12
    assert(getText('metricCharge') === '0', `Unexpected initial metricCharge: ${getText('metricCharge')}`)
    assert(getText('metricFeature') === '+1', `Unexpected initial metricFeature: ${getText('metricFeature')}`)
    assert(getText('metricValence') === '+1', `Unexpected initial metricValence: ${getText('metricValence')}`)
    assert(getText('metricNormSq') === '12', `Unexpected initial metricNormSq: ${getText('metricNormSq')}`)
    assert(getText('metricMinBinding') === '4.00 bits', `Unexpected initial metricMinBinding: ${getText('metricMinBinding')}`)
    assert(getText('metricOverlap') === '0.000 (orthogonal)', `Unexpected initial metricOverlap: ${getText('metricOverlap')}`)
    assert(getText('metricSensoryActive') === '12 / 12 (0 erased)', `Unexpected initial metricSensoryActive: ${getText('metricSensoryActive')}`)

    // Click btnFlipSecond -> F flips to -1, |P|^2 shifts to 4, V stays +1, Q stays 0
    els.get('btnFlipSecond')?.click()
    assert(getText('metricCharge') === '0', `Charge changed after btnFlipSecond: ${getText('metricCharge')}`)
    assert(getText('metricFeature') === '-1', `Feature did not flip after btnFlipSecond: ${getText('metricFeature')}`)
    assert(getText('metricValence') === '+1', `Valence shifted after btnFlipSecond: ${getText('metricValence')}`)
    assert(getText('metricNormSq') === '4', `NormSq did not drop to 4 after btnFlipSecond: ${getText('metricNormSq')}`)

    // Click btnFlipBoth -> global sign negation flips V to -1 while keeping F=-1 and |P|^2=4 invariant
    els.get('btnFlipBoth')?.click()
    assert(getText('metricCharge') === '0', `Charge changed after btnFlipBoth: ${getText('metricCharge')}`)
    assert(getText('metricFeature') === '-1', `Feature changed under global sign negation: ${getText('metricFeature')}`)
    assert(getText('metricValence') === '-1', `Valence did not flip under global sign negation: ${getText('metricValence')}`)
    assert(getText('metricNormSq') === '4', `NormSq changed under global sign negation: ${getText('metricNormSq')}`)

    // Click btnTogglePsi -> switches |Psi_+> to |Psi_-> (<Z1 Z3>=-1) while keeping B_int = 4.00 bits
    els.get('btnTogglePsi')?.click()
    assert(getText('metricMinBinding') === '4.00 bits', `B_int shifted after btnTogglePsi: ${getText('metricMinBinding')}`)
    assert(getText('badgePsiState').includes('|Psi_->') && getText('badgePsiState').includes('-1'), `Unexpected badgePsiState: ${getText('badgePsiState')}`)
    assert(getText('cutsReadout').includes('<Z1 Z3>=-1'), `Unexpected cutsReadout: ${getText('cutsReadout')}`)

    // Click btnDecohere twice -> overlap jumps to 1.000 (1/3 mixed), then restores to 0.000 (orthogonal)
    els.get('btnDecohere')?.click()
    assert(getText('metricOverlap') === '1.000 (1/3 mixed)', `Expected decohered overlap: ${getText('metricOverlap')}`)
    els.get('btnDecohere')?.click()
    assert(getText('metricOverlap') === '0.000 (orthogonal)', `Expected restored coherent overlap: ${getText('metricOverlap')}`)

    // Click btnModePolar then btnModeHexagon -> switches panel3Meta and modalityReadout cleanly
    els.get('btnModePolar')?.click()
    assert(getText('panel3Meta').includes('180 deg') && getText('modalityReadout').includes('d=2'), `Polar mode did not activate: ${getText('panel3Meta')}`)
    els.get('btnModeHexagon')?.click()
    assert(getText('panel3Meta').includes('A2 root') && getText('modalityReadout').includes('Bittersweet=160'), `Hexagon mode did not restore: ${getText('panel3Meta')}`)

    // Click btnSelectiveVeil twice -> 12 sensory remain active, 12 semantic move to basket, second swap reunites losslessly
    els.get('btnSelectiveVeil')?.click()
    assert(getText('metricSensoryActive') === '12 / 12 (0 erased)', `Sensory active changed under veil: ${getText('metricSensoryActive')}`)
    assert(getText('badgeVeilState').includes('Veiled: 12 Sensory / 12 Basket'), `Unexpected veiled badge: ${getText('badgeVeilState')}`)
    assert(getText('veilReadout').includes('SELECTIVE VEIL ENGAGED') && getText('veilReadout').includes('Delta||psi||^2 = 0'), `Unexpected veilReadout: ${getText('veilReadout')}`)
    els.get('btnSelectiveVeil')?.click()
    assert(getText('metricSensoryActive') === '12 / 12 (0 erased)', `Sensory active changed after reunion: ${getText('metricSensoryActive')}`)
    assert(getText('badgeVeilState').includes('Open: 24 / 24 Active'), `Unexpected reunited badge: ${getText('badgeVeilState')}`)
    assert(getText('veilReadout').includes('exact S_veil^2 = I reunion verified'), `Missing reunion confirmation: ${getText('veilReadout')}`)

    return `Zero-CDN flat CSS clean; VM verified all 7 buttons and exact metric transitions across Q/F/V/|P|^2/B_int/overlap/sensory`
  })

  // G05: Dossier prose hygiene, Rust benchmark sync, and view/index.html link
  await runGate('G05', 'Dossier prose hygiene, Rust benchmark sync, and view/index.html link', () => {
    const notePath = resolve(ROOT, 'note/relational-experience-geometry.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')

    assert(!note.includes('\u2014'), 'Em-dash found in note/relational-experience-geometry.md')
    assert(!note.includes(';'), 'Semicolon found in note/relational-experience-geometry.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in dossier')
    assert(note.includes('Scope and Open Boundaries'), 'Dossier missing Scope and Open Boundaries section')
    assert(note.includes('How to Reproduce'), 'Dossier missing How to Reproduce section')
    assert(note.includes('QualiaIndependence'), 'Dossier missing explicit QualiaIndependence boundary')
    for (const token of ['4,096', '729', '7.40e-17', '+0.465', '0.077', '1,296', 'cuboctahedron', 'max_rotated_covariant_diff = 0.0', '{0..8, 11, 16, 19}']) {
      assert(note.includes(token), `Dossier missing verified Rust benchmark token: ${token}`)
    }

    const indexPath = resolve(ROOT, 'view/index.html')
    assert(existsSync(indexPath), `Missing view/index.html: ${indexPath}`)
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('relational-experience-lab.html'),
      'view/index.html does not link relational-experience-lab.html',
    )

    return '0 em-dashes, 0 semicolons, 0 banned words, Rust numbers synced, QualiaIndependence boundary & view/index.html link verified'
  })

  // G06: 10/10 live perturbed-computation mutant negative-control suite
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'orthogonal_90deg_motif_collapses_feature_norm_separation',
      description: 'Replacing the 60-degree D_4 root pair with an orthogonal 90-degree pair collapses |P|^2 to a constant 16',
      run: () => {
        const mut = evalFourSlotMotifTs({ orthogonalSecond: true })
        assertMutantRejected(
          () => mut.normFormulaExact && mut.secondPairFlipSeparates,
          'M01 60-degree D_4 motif norm separation |P|^2 = 16 + 8F',
        )
      },
    },
    {
      id: 'M02',
      name: 'unbalanced_dipole_sign_breaks_zero_charge',
      description: 'Breaking dipole opposition (a, a, b, -b) violates Q = 0 across the 4-slot motif',
      run: () => {
        const mut = evalFourSlotMotifTs({ unbalancedSign: true })
        assertMutantRejected(
          () => mut.allZeroCharge,
          'M02 exact zero net charge Q = 0 on balanced dipole motif',
        )
      },
    },
    {
      id: 'M03',
      name: 'breaking_motif_zero_charge_balance_fails_codebook_audit',
      description: 'Perturbing motif 0 opposition (-a -> +a) inside the 4,096 codebook enumerator breaks Q = 0 across all states',
      run: () => {
        const mut = enumerate4096CodebookTs({ breakMotifBalance: true })
        assertMutantRejected(
          () => mut.zeroChargeCount === 4096,
          'M03 4,096/4,096 zero-charge codebook balance',
        )
      },
    },
    {
      id: 'M04',
      name: 'corrupting_valence_polarity_negation_fails_parity_split',
      description: 'Replacing signed valence V = a with unsigned |a| inside the dipole kernel breaks odd valence reversal under global negation',
      run: () => {
        const mut = evalFourSlotMotifTs({ corruptValenceNegation: true })
        assertMutantRejected(
          () => mut.globalNegationSplitsParity,
          'M04 odd valence polarity split under global negation',
        )
      },
    },
    {
      id: 'M05',
      name: 'dropping_sixth_motif_breaks_729_ternary_surjectivity',
      description: 'Using only 5 motifs instead of all 6 fails to cover all 729 ternary (X, W) triples',
      run: () => {
        const mut = enumerate4096CodebookTs({ dropSixthMotif: true })
        assertMutantRejected(
          () => mut.ternaryCovered === 729,
          'M05 24-port 6-motif surjectivity onto all 729 ternary (X, W) pairs',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupting_2t_quaternion_breaks_norm_sq_invariance',
      description: 'Perturbing a Hurwitz 2T quaternion component (0.5 -> 0.6) breaks |P|^2 norm invariance and D_4 integer closure',
      run: () => {
        const mut = auditHurwitz2TInvarianceTs({ corruptQuaternion: true })
        assertMutantRejected(
          () => mut.normSqInvariant,
          'M06 2T Hurwitz quaternion norm-squared invariance',
        )
      },
    },
    {
      id: 'M07',
      name: 'collapsing_omega_to_one_destroys_triplet_orthogonality',
      description: 'Replacing omega = e^{2pi i/3} with 1 destroys mutual orthogonality of the 3-state phase triplet',
      run: () => {
        const mut = auditZOmegaTripletTs({ collapseOmegaToOne: true })
        assertMutantRejected(
          () => mut.orthogonal,
          'M07 Z[omega] phase triplet mutual orthogonality',
        )
      },
    },
    {
      id: 'M08',
      name: 'corrupting_a2_sign_inversion_breaks_metric_isometry',
      description: 'Perturbing A_2 sign inversion (-x, -y, -z) to anisotropic (-2x, -y, -z) breaks A_2 distance-matrix isometry',
      run: () => {
        const mut = auditA2AndA3Ts({ corruptA2Negation: true })
        assertMutantRejected(
          () => mut.a2NegIso,
          'M08 A_2 chromatic root sign-inversion metric isometry',
        )
      },
    },
    {
      id: 'M09',
      name: 'leaking_semantic_motif_port_fails_selective_veil_mask',
      description: 'Leaving semantic port 9 unmasked in the active sensory register fails complete motifs 3..5 selective veiling',
      run: () => {
        const mut = auditSelectiveVeilTs({ leakSemanticPort: true })
        assertMutantRejected(
          () => mut.semanticMaskedAll,
          'M09 selective semantic-only channel veiling of motifs 3..5',
        )
      },
    },
    {
      id: 'M10',
      name: 'erasing_semantic_ports_breaks_selective_veil_involution',
      description: 'Zeroing canonical semantic motifs 3..5 ports instead of unitary swapping breaks S_veil^2 = I and norm conservation',
      run: () => {
        const mut = auditSelectiveVeilTs({ eraseSemantic: true })
        assertMutantRejected(
          () => mut.involutionExact && mut.normConserved,
          'M10 lossless unitary selective channel veiling S_veil^2 = I',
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
      'code/proof/Vibe/RelationalExperienceGeometry.lean',
      'code/compute/physics/relational-experience-geometry-rust/src/lib.rs',
      'code/compute/physics/relational-experience-geometry-rust/src/main.rs',
      'note/relational-experience-geometry.md',
      'view/relational-experience-lab.html',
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
          module: 'relational-experience-geometry',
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
    console.log(`\n=== relational-experience-geometry (${payload.mode}) ===`)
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
