#!/usr/bin/env tsx
// Fail-closed verifier for Higher Consciousness, Multi-Level Integration, and Quantum Entanglement Veiling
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

interface FamilyReadoutRow {
  label: string
  prob_a: number
  prob_b: number
  prob_c: number
  contrast_a: number
}

interface DecoherencePoint {
  lambda: number
  contrast_plus: number
  expected_linear_plus: number
  abs_err: number
}

interface OrderSummaryRow {
  order_name: string
  prob_q1: number
  prob_q_omega: number
  prob_q_omega2: number
  odd_response_d: number
}

interface CavityBeatSample {
  beat: number
  active_dock: number
  open_lattice_local_contrast: number
  cavity_prob_a: number
  cavity_contrast: number
  scrambled_contrast: number
  total_norm_sq: number
}

interface HigherConsciousnessPayload {
  schema_version: string
  mode: string
  all_checks_passed: boolean
  harmonic_resolution_audit: {
    d4_root_count: number
    d4_line_count: number
    gram12_deg2_rank: number
    gram12_deg4_rank: number
    gram24_deg2_rank: number
    gram24_deg4_rank: number
    monomial_cumulative_ranks: number[]
    monomial_degree_increments: number[]
    lagrange_pairs_checked: number
    max_lagrange_err: number
    deg2_family_averages_vs_a: [number, number, number]
    deg4_family_averages_vs_a: [number, number, number]
    deg4_to_deg2_contrast_ratio: number
    passed: boolean
  }
  bare_mixer_mub_audit: {
    mixer_unitarity_err: number
    readouts: FamilyReadoutRow[]
    max_within_triad_overlap_err: number
    max_cross_triad_mub_err: number
    decoherence_sweep: DecoherencePoint[]
    max_decoherence_linear_err: number
    extinction_controls: Record<string, [number, number, number]>
    all_extinction_controls_uniform: boolean
    negative_tone_pair_contrast_diff: number
    role_match_transverse_prob: number
    role_mismatch_transverse_prob: number
    role_match_324_trials_detect_prob: number
    passed: boolean
  }
  su3_pocket_holonomy_audit: {
    combinations_checked: number
    max_per_color_formula_err: number
    max_color_avg_formula_err: number
    central_order_table: OrderSummaryRow[]
    cyclic_shift_spin_plus_prob: number
    cyclic_shift_spin_minus_prob: number
    max_local_gauge_err: number
    passed: boolean
  }
  entanglement_veiling_and_hierarchy_audit: {
    states_audited: number
    max_veiled_rho_err: number
    s3_permutations_tested: number
    max_no_signaling_err: number
    reunion_plus_prob_a: number
    reunion_minus_prob_a: number
    max_reunion_err: number
    bell_3_roles_2: number
    bell_3_roles_9: number
    bell_9_roles_2: number
    bell_9_roles_9: number
    bell_expansion_ratio_9: number
    passed: boolean
  }
  recurrent_cavity_persistence_audit: {
    loop_docks: number
    total_beats: number
    open_lattice_contrast_beat1: number
    open_lattice_contrast_beat2: number
    cavity_beat1_prob_a: number
    cavity_pass6_prob_a: number
    cavity_pass6_contrast: number
    cavity_pass12_minus_prob_a: number
    cavity_pass18_revival_err: number
    cavity_mean_abs_contrast: number
    cavity_max_norm_drift: number
    decoherence_pass6_contrast_by_lambda: Record<string, number>
    scrambled_mean_signed_contrast: number
    scrambled_max_abs_contrast: number
    samples: CavityBeatSample[]
    passed: boolean
  }
}

interface HigherConsciousnessReport {
  sha256_hex: string
  payload: HigherConsciousnessPayload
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

function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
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

function buildD4Roots24Ts(): [number, number, number, number][] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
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

function buildD4PosLines12Ts(): [number, number, number, number][] {
  const lines: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const sj of [1, -1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        lines.push(v)
      }
    }
  }
  return lines
}

function dot4Ts(x: readonly [number, number, number, number], y: readonly [number, number, number, number]): number {
  return x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3]
}

function lagrangeKernelD4Ts(
  t: number,
  opts?: { degree2Only?: boolean; corruptLagrangeCoeff?: boolean },
): number {
  if (opts?.degree2Only) {
    return t * t
  }
  const quadCoeff = opts?.corruptLagrangeCoeff ? 3 : 4
  return ((t + 1) * t * (quadCoeff * t * t - 1)) / 6
}

function auditLagrangeAndFamilyMomentsTs(opts?: {
  degree2Only?: boolean
  corruptLagrangeCoeff?: boolean
}) {
  const roots24 = buildD4Roots24Ts()
  let maxErr = 0
  let pairs = 0
  for (let i = 0; i < roots24.length; i += 1) {
    for (let j = 0; j < roots24.length; j += 1) {
      const t = dot4Ts(roots24[i]!, roots24[j]!) / 2
      const k = lagrangeKernelD4Ts(t, opts)
      const target = i === j ? 1 : 0
      maxErr = Math.max(maxErr, Math.abs(k - target))
      pairs += 1
    }
  }

  const lines12 = buildD4PosLines12Ts()
  const families: readonly (readonly number[])[] = [
    [0, 1, 10, 11],
    [2, 3, 8, 9],
    [4, 5, 6, 7],
  ]
  const refLine = lines12[families[0]![0]!]!
  const deg2Avgs: number[] = []
  const deg4Avgs: number[] = []
  for (const fam of families) {
    let s2 = 0
    let s4 = 0
    for (const idx of fam) {
      const t = dot4Ts(lines12[idx]!, refLine) / 2
      const t2 = t * t
      s2 += t2
      s4 += t2 * t2
    }
    deg2Avgs.push(s2 / 4)
    deg4Avgs.push(s4 / 4)
  }

  return {
    pairs,
    maxErr,
    exactDelta: maxErr < 1e-14,
    deg2Avgs,
    deg4Avgs,
    deg4SplitRatio: deg4Avgs[0]! / deg4Avgs[1]!,
  }
}

function auditMubAndMixerTs(opts?: {
  collapseOmegaToOne?: boolean
  quadraticDecoherence?: boolean
  phaseOffsetRad?: number
}) {
  const omega = opts?.collapseOmegaToOne ? cNew(1, 0) : cPolar((2 * Math.PI) / 3)
  const omegaSq = opts?.collapseOmegaToOne ? cNew(1, 0) : cPolar((-2 * Math.PI) / 3)
  const invSqrt3 = 1 / Math.sqrt(3)
  const baseTheta = Math.PI / 9 + (opts?.phaseOffsetRad ?? 0)

  const makeState = (fam: number, plus: boolean): [C64, C64, C64] => {
    const p = plus ? omega : omegaSq
    const out: [C64, C64, C64] = [cNew(invSqrt3, 0), cNew(invSqrt3, 0), cNew(invSqrt3, 0)]
    out[fam] = cNew(p.re * invSqrt3, p.im * invSqrt3)
    return out
  }

  const inner3 = (u: readonly [C64, C64, C64], v: readonly [C64, C64, C64]): C64 => {
    let acc = cNew(0, 0)
    for (let k = 0; k < 3; k += 1) {
      acc = cAdd(acc, cMul(cConj(u[k]!), v[k]!))
    }
    return acc
  }

  const plusStates = [0, 1, 2].map((f) => makeState(f, true))
  const minusStates = [0, 1, 2].map((f) => makeState(f, false))

  let maxWithinErr = 0
  let maxCrossErr = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const target = i === j ? 1 : 0
      maxWithinErr = Math.max(maxWithinErr, Math.abs(cNormSq(inner3(plusStates[i]!, plusStates[j]!)) - target))
      maxWithinErr = Math.max(maxWithinErr, Math.abs(cNormSq(inner3(minusStates[i]!, minusStates[j]!)) - target))
      maxCrossErr = Math.max(maxCrossErr, Math.abs(cNormSq(inner3(plusStates[i]!, minusStates[j]!)) - 1 / 3))
    }
  }

  const mixerPass = (plus: boolean, passes: number) => {
    const w = plus ? omega : omegaSq
    const zk = cPolar(passes * baseTheta)
    const d = cMul(cNew((zk.re - 1) / 3, zk.im / 3), cAdd(w, cNew(2, 0)))
    const pA = cNormSq(cAdd(w, d)) / 3
    const pB = cNormSq(cAdd(cNew(1, 0), d)) / 3
    const contrast = pA - pB
    return { pA, pB, contrast }
  }

  const pass1Plus = mixerPass(true, 1)
  const pass1Minus = mixerPass(false, 1)
  const pass6Plus = mixerPass(true, 6)
  const pass12Minus = mixerPass(false, 12)
  const pass18Plus = mixerPass(true, 18)

  const lam = 0.5
  const dilutedA = (1 - lam) * pass1Plus.pA + lam / 3
  const dilutedB = (1 - lam) * pass1Plus.pB + lam / 3
  const actualContrastHalf = dilutedA - dilutedB
  const predictedContrastHalf = opts?.quadraticDecoherence
    ? (1 - lam) * (1 - lam) * pass1Plus.contrast
    : (1 - lam) * pass1Plus.contrast
  const decoherenceErrHalf = Math.abs(actualContrastHalf - predictedContrastHalf)

  return {
    maxWithinErr,
    maxCrossErr,
    mubExact: maxWithinErr < 1e-13 && maxCrossErr < 1e-13,
    pass1Plus,
    pass1Minus,
    pass6Plus,
    pass12Minus,
    pass18Plus,
    pass6UnityLock: Math.abs(pass6Plus.pA - 1.0) < 1e-12,
    pass18RevivalExact: Math.abs(pass18Plus.pA - 1 / 3) < 1e-12,
    decoherenceErrHalf,
    linearDecoherenceExact: decoherenceErrHalf < 1e-14,
  }
}

function stirling2Ts(n: number, k: number): number {
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(k + 1).fill(0))
  dp[0]![0] = 1
  for (let i = 1; i <= n; i += 1) {
    const lim = Math.min(k, i)
    for (let j = 1; j <= lim; j += 1) {
      dp[i]![j] = j * dp[i - 1]![j]! + dp[i - 1]![j - 1]!
    }
  }
  return dp[n]![k]!
}

function boundedBellTs(n: number, maxRoles: number): number {
  let sum = 0
  const lim = Math.min(n, maxRoles)
  for (let k = 0; k <= lim; k += 1) {
    sum += stirling2Ts(n, k)
  }
  return sum
}

function pocketProbFormulaTs(spinSign: number, q: C64, trW: C64): number {
  const prod = cMul(cConj(q), trW)
  return (5 - spinSign * prod.re) / 32
}

function auditSu3FormulaTs() {
  const w = cPolar((2 * Math.PI) / 3)
  const w2 = cPolar((-2 * Math.PI) / 3)
  const probes: [C64, C64, C64] = [cNew(1, 0), w, w2]
  const traces: [C64, C64, C64] = [cNew(3, 0), cNew(3 * w.re, 3 * w.im), cNew(3 * w2.re, 3 * w2.im)]

  const table = traces.map((tr) => {
    const p1 = pocketProbFormulaTs(1, probes[0], tr)
    const pw = pocketProbFormulaTs(1, probes[1], tr)
    const pw2 = pocketProbFormulaTs(1, probes[2], tr)
    return { p1, pw, pw2, oddD: pw2 - pw }
  })

  const spinPlusZeroTr = pocketProbFormulaTs(1, probes[0], cNew(0, 0))
  const spinMinusZeroTr = pocketProbFormulaTs(-1, probes[0], cNew(0, 0))

  return { table, spinPlusZeroTr, spinMinusZeroTr }
}

type Mat3Ts = [[C64, C64, C64], [C64, C64, C64], [C64, C64, C64]]

function mat3MulTs(a: Mat3Ts, b: Mat3Ts): Mat3Ts {
  const out = [0, 1, 2].map(() => [cNew(0, 0), cNew(0, 0), cNew(0, 0)]) as Mat3Ts
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      let acc = cNew(0, 0)
      for (let k = 0; k < 3; k += 1) {
        acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = acc
    }
  }
  return out
}

function mat3DagTs(a: Mat3Ts): Mat3Ts {
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => cConj(a[j]![i]!))) as Mat3Ts
}

function mat3TraceTs(a: Mat3Ts): C64 {
  return cAdd(cAdd(a[0][0], a[1][1]), a[2][2])
}

function deterministicSu3GaugeTs(theta: number, phi: number, psi: number): Mat3Ts {
  const s1 = Math.sin(theta)
  const c1 = Math.cos(theta)
  const ep = cPolar(phi)
  const em = cPolar(-phi)
  const z = cNew(0, 0)
  const o = cNew(1, 0)
  const g1: Mat3Ts = [
    [cNew(ep.re * c1, ep.im * c1), cNew(ep.re * s1, ep.im * s1), z],
    [cNew(-em.re * s1, -em.im * s1), cNew(em.re * c1, em.im * c1), z],
    [z, z, o],
  ]
  const s2 = Math.sin(psi)
  const c2 = Math.cos(psi)
  const e2p = cPolar(0.7 * phi)
  const e2m = cPolar(-0.7 * phi)
  const g2: Mat3Ts = [
    [o, z, z],
    [z, cNew(e2p.re * c2, e2p.im * c2), cNew(e2p.re * s2, e2p.im * s2)],
    [z, cNew(-e2m.re * s2, -e2m.im * s2), cNew(e2m.re * c2, e2m.im * c2)],
  ]
  return mat3MulTs(g1, g2)
}

function auditSu3GaugeAndOrderTs(opts?: { breakGaugeInverse?: boolean }) {
  const z = cNew(0, 0)
  const o = cNew(1, 0)
  const w = cPolar((2 * Math.PI) / 3)
  const w2 = cPolar((-2 * Math.PI) / 3)
  const x: Mat3Ts = [
    [z, z, o],
    [o, z, z],
    [z, o, z],
  ]
  const xd = mat3DagTs(x)
  const zMat: Mat3Ts = [
    [o, z, z],
    [z, w, z],
    [z, z, w2],
  ]
  const zd = mat3DagTs(zMat)

  const links: [Mat3Ts, Mat3Ts, Mat3Ts, Mat3Ts] = [x, zMat, xd, zd]
  const wOrig = mat3MulTs(mat3MulTs(links[3], links[2]), mat3MulTs(links[1], links[0]))
  const trOrig = mat3TraceTs(wOrig)

  const g = [
    deterministicSu3GaugeTs(0.41, 0.23, 0.57),
    deterministicSu3GaugeTs(0.83, -0.37, 0.19),
    deterministicSu3GaugeTs(-0.62, 0.51, 0.94),
    deterministicSu3GaugeTs(0.29, 0.77, -0.45),
  ]
  const gInv = g.map((m) => mat3DagTs(m))
  if (opts?.breakGaugeInverse) {
    // Corrupt local vertex gauge inverse g_1^{-1} so g_1^{-1} g_1 != I_3.
    gInv[1] = [
      [o, z, z],
      [z, o, z],
      [z, z, o],
    ]
  }
  const gaugedLinks = [0, 1, 2, 3].map((v) =>
    mat3MulTs(mat3MulTs(g[(v + 1) % 4]!, links[v]!), gInv[v]!),
  )
  const wGauged = mat3MulTs(
    mat3MulTs(gaugedLinks[3]!, gaugedLinks[2]!),
    mat3MulTs(gaugedLinks[1]!, gaugedLinks[0]!),
  )
  const trGauged = mat3TraceTs(wGauged)
  const gaugeTraceErr = Math.sqrt(cNormSq(cSub(trGauged, trOrig)))

  return {
    gaugeTraceErr,
    gaugeTraceInvariant: gaugeTraceErr < 1e-13,
  }
}

function auditEntanglementVeilingTs(opts?: {
  irreversibleErase?: boolean
  leakRecordToPair?: boolean
}) {
  const w = cPolar((2 * Math.PI) / 3)
  const invSqrt3 = 1 / Math.sqrt(3)
  const famVec: [C64, C64, C64] = [
    cNew(w.re * invSqrt3, w.im * invSqrt3),
    cNew(invSqrt3, 0),
    cNew(invSqrt3, 0),
  ]

  // Entangled state |Psi> = sum_p famVec[p] |p>|R_p>
  const psiEnt: C64[][] = [0, 1, 2].map((p) =>
    [0, 1, 2].map((r) => (p === r ? famVec[p]! : cNew(0, 0))),
  )

  const reducedRho = (psi: C64[][]): C64[][] =>
    [0, 1, 2].map((p1) =>
      [0, 1, 2].map((p2) => {
        let acc = cNew(0, 0)
        for (let r = 0; r < 3; r += 1) {
          acc = cAdd(acc, cMul(psi[p1]![r]!, cConj(psi[p2]![r]!)))
        }
        return acc
      }),
    )

  const rhoBase = reducedRho(psiEnt)
  const s3Perms: readonly [number, number, number][] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]

  let maxNoSigDiff = 0
  for (const perm of s3Perms) {
    const psiPerm = [0, 1, 2].map((p) =>
      [0, 1, 2].map((r) => {
        const baseAmp = psiEnt[p]![perm[r]!]!
        if (opts?.leakRecordToPair && perm[0] !== 0 && p === 0 && r === 0) {
          // Non-local pair-record leak corrupting the reduced pair state on record swaps.
          return cAdd(baseAmp, cNew(0.25, 0))
        }
        return baseAmp
      }),
    )
    const rhoPerm = reducedRho(psiPerm)
    for (let p1 = 0; p1 < 3; p1 += 1) {
      for (let p2 = 0; p2 < 3; p2 += 1) {
        const diff = cSub(rhoPerm[p1]![p2]!, rhoBase[p1]![p2]!)
        maxNoSigDiff = Math.max(maxNoSigDiff, Math.sqrt(cNormSq(diff)))
      }
    }
  }

  // Test bijectivity of controlled uncomputation on all 9 (p, r) pairs
  const imageSet = new Set<string>()
  for (let p = 0; p < 3; p += 1) {
    for (let r = 0; r < 3; r += 1) {
      const rOut = opts?.irreversibleErase ? 0 : (r + 3 - p) % 3
      imageSet.add(`${p},${rOut}`)
    }
  }

  return {
    rhoDiagA: rhoBase[0]![0]!.re,
    rhoOffDiagAB: Math.sqrt(cNormSq(rhoBase[0]![1]!)),
    maxNoSigDiff,
    noSignalingExact: maxNoSigDiff < 1e-14,
    bijective: imageSet.size === 9,
  }
}

function auditRecurrentCavityTs(opts?: { corruptRingPhaseRad?: number }) {
  const families: readonly (readonly number[])[] = [
    [0, 1, 10, 11],
    [2, 3, 8, 9],
    [4, 5, 6, 7],
  ]
  const lineFam = (line: number): number => {
    for (let f = 0; f < 3; f += 1) {
      if (families[f]!.includes(line)) return f
    }
    return 0
  }
  const w = cPolar((2 * Math.PI) / 3)
  const invSqrt12 = 1 / Math.sqrt(12)
  const init: C64[] = Array.from({ length: 12 }, (_, line) =>
    lineFam(line) === 0 ? cNew(w.re * invSqrt12, w.im * invSqrt12) : cNew(invSqrt12, 0),
  )
  const z = cPolar(Math.PI / 9 + (opts?.corruptRingPhaseRad ?? 0))
  const off = cNew((z.re - 1) / 12, z.im / 12)
  const stepMixer = (vec: C64[]): C64[] => {
    let sum = cNew(0, 0)
    for (const a of vec) sum = cAdd(sum, a)
    const shift = cMul(off, sum)
    return vec.map((a) => cAdd(a, shift))
  }
  const famProbs = (vec: C64[]): [number, number, number] => {
    const p: [number, number, number] = [0, 0, 0]
    for (let i = 0; i < 12; i += 1) {
      p[lineFam(i)]! += cNormSq(vec[i]!)
    }
    return p
  }

  let cur = init.slice()
  let pass6ProbA = 0
  let pass18RevivalErr = 0
  for (let pass = 1; pass <= 18; pass += 1) {
    cur = stepMixer(cur)
    if (pass === 6) {
      pass6ProbA = famProbs(cur)[0]
    }
    if (pass === 18) {
      for (let i = 0; i < 12; i += 1) {
        pass18RevivalErr = Math.max(pass18RevivalErr, Math.sqrt(cNormSq(cSub(cur[i]!, init[i]!))))
      }
    }
  }
  return {
    pass6ProbA,
    pass18RevivalErr,
    pass6UnityLock: Math.abs(pass6ProbA - 1.0) < 1e-12,
    pass18RevivalExact: pass18RevivalErr < 1e-12,
  }
}

function auditOpenLatticeAdvectionTs(opts?: { backReflectFraction?: number }) {
  const families: readonly (readonly number[])[] = [
    [0, 1, 10, 11],
    [2, 3, 8, 9],
    [4, 5, 6, 7],
  ]
  const lineFam = (line: number): number => {
    for (let f = 0; f < 3; f += 1) {
      if (families[f]!.includes(line)) return f
    }
    return 0
  }
  const w = cPolar((2 * Math.PI) / 3)
  const invSqrt12 = 1 / Math.sqrt(12)
  const init: C64[] = Array.from({ length: 12 }, (_, line) =>
    lineFam(line) === 0 ? cNew(w.re * invSqrt12, w.im * invSqrt12) : cNew(invSqrt12, 0),
  )
  const z = cPolar(Math.PI / 9)
  const off = cNew((z.re - 1) / 12, z.im / 12)
  let sum = cNew(0, 0)
  for (const a of init) sum = cAdd(sum, a)
  const shift = cMul(off, sum)
  const mixed = init.map((a) => cAdd(a, shift))

  // Explicit 13-dock open-lattice advection control (dock 0 + 12 outgoing line channels),
  // with optional unitary back-reflection leakage backFrac to dock 0.
  const backFrac = opts?.backReflectFraction ?? 0
  const fwdScale = Math.sqrt(1 - backFrac * backFrac)
  const docks: C64[][] = Array.from({ length: 13 }, () =>
    Array.from({ length: 12 }, () => cNew(0, 0)),
  )
  for (let line = 0; line < 12; line += 1) {
    docks[line + 1]![line] = cNew(mixed[line]!.re * fwdScale, mixed[line]!.im * fwdScale)
    docks[0]![line] = cNew(mixed[line]!.re * backFrac, mixed[line]!.im * backFrac)
  }
  let normSq = 0
  for (let d = 0; d < 13; d += 1) {
    for (let l = 0; l < 12; l += 1) {
      normSq += cNormSq(docks[d]![l]!)
    }
  }
  assert(
    Math.abs(normSq - 1) < 1e-14,
    `Open-lattice 13-dock advection violated ell^2 norm conservation: normSq=${normSq}`,
  )
  const p: [number, number, number] = [0, 0, 0]
  for (let i = 0; i < 12; i += 1) {
    p[lineFam(i)]! += cNormSq(docks[0]![i]!)
  }
  const openBeat2Contrast = p[0] - 0.5 * (p[1] + p[2])
  return {
    openBeat2Contrast,
    beat2ZeroContrast: Math.abs(openBeat2Contrast) < 1e-14,
  }
}

function verifyPayloadSha256(rawJson: string, expectedSha: string, label: string): void {
  const lines = rawJson.split(/\r?\n/)
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: could not locate "payload": { block for SHA-256 verification`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && l === '  },')
  assert(endIdx > startIdx, `${label}: could not locate closing "payload" brace for SHA-256 verification`)
  const payloadLines = ['{']
  for (let i = startIdx + 1; i < endIdx; i += 1) {
    const line = lines[i]!
    assert(line.startsWith('  '), `${label}: unexpected payload indentation at line ${i + 1}`)
    payloadLines.push(line.slice(2))
  }
  payloadLines.push('}')
  const canonicalPayload = `${payloadLines.join('\n')}\n`
  const computedSha = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedSha === expectedSha,
    `${label}: SHA-256 mismatch (computed ${computedSha} != recorded ${expectedSha})`,
  )
}

// =================================================================================================
// Mock DOM Harness for Live VM Execution of view/higher-consciousness-lab.html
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
  click: () => void
  triggerInput: (nextValue: string) => void
}

function makeMockElement(id: string): MockDomElement {
  const classes = new Set<string>()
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
    parseInt,
    parseFloat,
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

function assertRustReportInvariants(report: HigherConsciousnessReport, expectedMode: 'full' | 'smoke'): void {
  assert(/^[0-9a-f]{64}$/.test(report.sha256_hex), `${expectedMode}: invalid sha256_hex`)
  const p = report.payload
  assert(p.schema_version === 'higher-consciousness-integration-v1', `${expectedMode}: unexpected schema_version=${p.schema_version}`)
  assert(p.mode === expectedMode, `Expected mode ${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const hr = p.harmonic_resolution_audit
  assert(hr.passed === true, `${expectedMode}: harmonic_resolution_audit failed`)
  assert(hr.d4_root_count === 24 && hr.d4_line_count === 12, `${expectedMode}: unexpected D4 root/line counts`)
  assert(hr.gram12_deg2_rank === 10 && hr.gram12_deg4_rank === 12, `${expectedMode}: expected Gram12 ranks 10/12`)
  assert(hr.gram24_deg2_rank === 10 && hr.gram24_deg4_rank === 12, `${expectedMode}: expected Gram24 ranks 10/12`)
  assert(arraysEqual(hr.monomial_cumulative_ranks, [1, 5, 14, 22, 24]), `${expectedMode}: cumulative ranks mismatch`)
  assert(arraysEqual(hr.monomial_degree_increments, [1, 4, 9, 8, 2]), `${expectedMode}: degree increments mismatch`)
  assert(hr.lagrange_pairs_checked === 576 && hr.max_lagrange_err < 1e-14, `${expectedMode}: Lagrange kernel failed`)
  for (let i = 0; i < 3; i += 1) {
    assertClose(hr.deg2_family_averages_vs_a[i]!, 0.25, 1e-14, `${expectedMode} deg2_avg[${i}]`)
  }
  assertClose(hr.deg4_family_averages_vs_a[0], 0.25, 1e-14, `${expectedMode} deg4_avg[0]`)
  assertClose(hr.deg4_family_averages_vs_a[1], 0.0625, 1e-14, `${expectedMode} deg4_avg[1]`)
  assertClose(hr.deg4_family_averages_vs_a[2], 0.0625, 1e-14, `${expectedMode} deg4_avg[2]`)
  assertClose(hr.deg4_to_deg2_contrast_ratio, 4.0, 1e-14, `${expectedMode} deg4_to_deg2_contrast_ratio`)

  const bm = p.bare_mixer_mub_audit
  assert(bm.passed === true, `${expectedMode}: bare_mixer_mub_audit failed`)
  assert(bm.mixer_unitarity_err < 1e-14, `${expectedMode}: mixer_unitarity_err too high`)
  assert(bm.max_within_triad_overlap_err < 1e-14, `${expectedMode}: within_triad_overlap_err too high`)
  assert(bm.max_cross_triad_mub_err < 1e-14, `${expectedMode}: cross_triad_mub_err too high`)
  assert(bm.max_decoherence_linear_err < 1e-14, `${expectedMode}: decoherence_linear_err too high`)
  assert(bm.all_extinction_controls_uniform === true, `${expectedMode}: extinction controls not uniform`)
  assert(bm.role_mismatch_transverse_prob === 0.0, `${expectedMode}: role mismatch must be 0`)
  assert(bm.role_match_324_trials_detect_prob > 0.95, `${expectedMode}: 324-trial detect prob <= 0.95`)
  const rowPlus = bm.readouts.find((r) => r.label === 'A_plus_120')
  const rowMinus = bm.readouts.find((r) => r.label === 'A_minus_120')
  assert(rowPlus !== undefined && rowMinus !== undefined, `${expectedMode}: missing A_plus_120/A_minus_120 rows`)
  assertClose(rowPlus!.prob_a, 0.4783785877, 1e-10, `${expectedMode} A_plus_120 prob_a`)
  assertClose(rowMinus!.prob_a, 0.2150913586, 1e-10, `${expectedMode} A_minus_120 prob_a`)

  const su3 = p.su3_pocket_holonomy_audit
  assert(su3.passed === true, `${expectedMode}: su3_pocket_holonomy_audit failed`)
  assert(su3.combinations_checked === 252, `${expectedMode}: expected 252 SU(3) combinations, got ${su3.combinations_checked}`)
  assert(su3.max_per_color_formula_err < 1e-13, `${expectedMode}: per-color formula err too high`)
  assert(su3.max_color_avg_formula_err < 1e-13, `${expectedMode}: color-avg formula err too high`)
  assert(su3.max_local_gauge_err < 1e-13, `${expectedMode}: local gauge err too high`)
  assert(su3.central_order_table.length === 3, `${expectedMode}: expected 3 central orders`)
  assertClose(su3.central_order_table[0]!.prob_q1, 4 / 64, 1e-13, `${expectedMode} order0 P(1)`)
  assertClose(su3.central_order_table[0]!.odd_response_d, 0, 1e-13, `${expectedMode} order0 D`)
  assertClose(su3.central_order_table[1]!.prob_q_omega, 4 / 64, 1e-13, `${expectedMode} order1 P(w)`)
  assertClose(su3.central_order_table[1]!.odd_response_d, 9 / 64, 1e-13, `${expectedMode} order1 D`)
  assertClose(su3.central_order_table[2]!.prob_q_omega2, 4 / 64, 1e-13, `${expectedMode} order2 P(w^2)`)
  assertClose(su3.central_order_table[2]!.odd_response_d, -9 / 64, 1e-13, `${expectedMode} order2 D`)
  assertClose(su3.cyclic_shift_spin_plus_prob, 5 / 32, 1e-13, `${expectedMode} cyclic shift spin+`)
  assertClose(su3.cyclic_shift_spin_minus_prob, 5 / 32, 1e-13, `${expectedMode} cyclic shift spin-`)

  const ev = p.entanglement_veiling_and_hierarchy_audit
  assert(ev.passed === true, `${expectedMode}: entanglement_veiling_and_hierarchy_audit failed`)
  assert(ev.states_audited === 6 && ev.s3_permutations_tested === 6, `${expectedMode}: expected 6 states and 6 S3 perms`)
  assert(ev.max_veiled_rho_err < 1e-14, `${expectedMode}: max_veiled_rho_err too high`)
  assert(ev.max_no_signaling_err < 1e-14, `${expectedMode}: max_no_signaling_err too high`)
  assert(ev.max_reunion_err < 1e-14, `${expectedMode}: max_reunion_err too high`)
  assertClose(ev.reunion_plus_prob_a, 0.4783785877, 1e-10, `${expectedMode} reunion_plus_prob_a`)
  assertClose(ev.reunion_minus_prob_a, 0.2150913586, 1e-10, `${expectedMode} reunion_minus_prob_a`)
  assert(ev.bell_3_roles_2 === 4 && ev.bell_3_roles_9 === 5, `${expectedMode}: bell_3 mismatch`)
  assert(ev.bell_9_roles_2 === 256 && ev.bell_9_roles_9 === 21147, `${expectedMode}: bell_9 mismatch`)
  assert(ev.bell_expansion_ratio_9 > 82.0, `${expectedMode}: bell_expansion_ratio_9 <= 82`)

  const rc = p.recurrent_cavity_persistence_audit
  const expectedDocks = expectedMode === 'full' ? 6 : 4
  const expectedBeats = expectedMode === 'full' ? 64 : 24
  assert(rc.passed === true, `${expectedMode}: recurrent_cavity_persistence_audit failed`)
  assert(rc.loop_docks === expectedDocks && rc.total_beats === expectedBeats, `${expectedMode}: unexpected loop_docks/total_beats`)
  assert(rc.cavity_pass6_contrast > 0.999 && rc.cavity_pass6_prob_a > 0.999, `${expectedMode}: M^6 cavity contrast must exceed 0.999`)
  assert(rc.cavity_pass12_minus_prob_a > 0.999, `${expectedMode}: M^12 minus prob_a must exceed 0.999`)
  assert(rc.cavity_pass18_revival_err < 1e-13, `${expectedMode}: M^18 revival err too high`)
  assert(rc.open_lattice_contrast_beat2 === 0.0, `${expectedMode}: open_lattice_contrast_beat2 must be 0.0`)
  assert(rc.cavity_max_norm_drift < 1e-12, `${expectedMode}: cavity_max_norm_drift too high`)
  assert(rc.scrambled_max_abs_contrast < 0.5, `${expectedMode}: scrambled control exceeded 0.5`)
}

// =================================================================================================
// Main Verification Runner (G01..G07)
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/higher-consciousness-integration-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const report = JSON.parse(readFileSync(targetPath, 'utf8')) as HigherConsciousnessReport

  // G01: Lean 4.35.0 module structural and docstring guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/HigherConsciousnessIntegration.lean')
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
      'thm_hci_d4_degree4_lagrange_kernel_and_family_blindness',
      'thm_hci_mub_six_phase_states_and_linear_decoherence',
      'thm_hci_entanglement_veiling_local_collapse_and_reunion_necessity',
      'thm_hci_nested_observer_distinction_refinement_lattice',
      'thm_hci_su3_nonabelian_holonomy_order_sensitivity_and_gauge_invariance',
      'thm_hci_nine_role_bell_partition_explosion_and_zero_false_positive_matcher',
      'thm_hci_higher_consciousness_scope_and_qualia_bridge_independence',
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
    return `7/7 thm_hci_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Rust crate hygiene, curated Cargo.toml, and smoke + full artifact verification
  await runGate('G02', 'Rust crate hygiene, curated Cargo.toml, and smoke/full artifact checks', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(readFileSync(cargoPath, 'utf8'), 'higher-consciousness-integration-rust/Cargo.toml')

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
    const smokeReport = JSON.parse(smokeRaw) as HigherConsciousnessReport
    verifyPayloadSha256(smokeRaw, smokeReport.sha256_hex, 'smoke')
    assertRustReportInvariants(smokeReport, 'smoke')

    let fullSummary = 'smoke-only'
    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      const fullRaw = readFileSync(fullPath, 'utf8')
      const fullReport = JSON.parse(fullRaw) as HigherConsciousnessReport
      verifyPayloadSha256(fullRaw, fullReport.sha256_hex, 'full')
      assertRustReportInvariants(fullReport, 'full')
      fullSummary = `full=${fullReport.payload.recurrent_cavity_persistence_audit.loop_docks} docks/${fullReport.payload.recurrent_cavity_persistence_audit.total_beats} beats`
    }

    return `Cargo.toml curated, 0 unsafe/PRNG, SHA-256 recomputed, rank 10->12, 252 SU(3) cases, B_9=21147, M^6=1.000, smoke + ${fullSummary}`
  })

  // G03: Independent TS cross-check of Lagrange K(t), deg-2/4 averages, boundedBell, and SU(3) P(q)
  await runGate('G03', 'Independent TS cross-verification vs Rust artifact parity', () => {
    const lag = auditLagrangeAndFamilyMomentsTs()
    assert(lag.pairs === 576 && lag.exactDelta, `TS Lagrange kernel failed on 576 pairs (err=${lag.maxErr})`)
    for (let i = 0; i < 3; i += 1) {
      assertClose(lag.deg2Avgs[i]!, report.payload.harmonic_resolution_audit.deg2_family_averages_vs_a[i]!, 1e-14, `deg2Avg[${i}]`)
      assertClose(lag.deg4Avgs[i]!, report.payload.harmonic_resolution_audit.deg4_family_averages_vs_a[i]!, 1e-14, `deg4Avg[${i}]`)
    }
    assertClose(lag.deg4SplitRatio, 4.0, 1e-14, 'TS deg4 split ratio')

    const mub = auditMubAndMixerTs()
    assert(mub.mubExact && mub.linearDecoherenceExact, 'TS MUB or linear decoherence check failed')
    assertClose(mub.pass1Plus.pA, report.payload.entanglement_veiling_and_hierarchy_audit.reunion_plus_prob_a, 1e-12, 'TS pass1Plus vs Rust')
    assertClose(mub.pass1Minus.pA, report.payload.entanglement_veiling_and_hierarchy_audit.reunion_minus_prob_a, 1e-12, 'TS pass1Minus vs Rust')
    assertClose(mub.pass6Plus.pA, 1.0, 1e-13, 'TS M^6 plus lock')
    assertClose(mub.pass12Minus.pA, 1.0, 1e-13, 'TS M^12 minus lock')
    assertClose(mub.pass18Plus.pA, 1 / 3, 1e-13, 'TS M^18 revival')

    const b32 = boundedBellTs(3, 2)
    const b39 = boundedBellTs(3, 9)
    const b92 = boundedBellTs(9, 2)
    const b99 = boundedBellTs(9, 9)
    assert(b32 === 4 && b39 === 5 && b92 === 256 && b99 === 21147, `TS boundedBell mismatch: ${b32}/${b39}/${b92}/${b99}`)
    assert(
      b99 === report.payload.entanglement_veiling_and_hierarchy_audit.bell_9_roles_9 &&
        b92 === report.payload.entanglement_veiling_and_hierarchy_audit.bell_9_roles_2,
      'TS boundedBell vs Rust mismatch',
    )

    const su3Ts = auditSu3FormulaTs()
    const rustOrders = report.payload.su3_pocket_holonomy_audit.central_order_table
    for (let i = 0; i < 3; i += 1) {
      assertClose(su3Ts.table[i]!.p1, rustOrders[i]!.prob_q1, 1e-13, `SU(3) order ${i} P(1)`)
      assertClose(su3Ts.table[i]!.pw, rustOrders[i]!.prob_q_omega, 1e-13, `SU(3) order ${i} P(w)`)
      assertClose(su3Ts.table[i]!.pw2, rustOrders[i]!.prob_q_omega2, 1e-13, `SU(3) order ${i} P(w^2)`)
      assertClose(su3Ts.table[i]!.oddD, rustOrders[i]!.odd_response_d, 1e-13, `SU(3) order ${i} D`)
    }
    assertClose(su3Ts.spinPlusZeroTr, 5 / 32, 1e-14, 'TS zero-trace spin+')
    assertClose(su3Ts.spinMinusZeroTr, 5 / 32, 1e-14, 'TS zero-trace spin-')

    const veilTs = auditEntanglementVeilingTs()
    assertClose(veilTs.rhoDiagA, 1 / 3, 1e-14, 'TS veiled rho diag')
    assertClose(veilTs.rhoOffDiagAB, 0, 1e-14, 'TS veiled rho offdiag')
    assert(veilTs.noSignalingExact, 'TS S3 no-signaling failed')
    assert(veilTs.bijective, 'TS controlled reunion bijectivity failed')

    const su3GaugeTs = auditSu3GaugeAndOrderTs()
    assert(su3GaugeTs.gaugeTraceInvariant, `TS SU(3) gauge trace failed (err=${su3GaugeTs.gaugeTraceErr})`)

    const cavTs = auditRecurrentCavityTs()
    assert(cavTs.pass6UnityLock && cavTs.pass18RevivalExact, 'TS recurrent cavity M^6/M^18 check failed')

    const openTs = auditOpenLatticeAdvectionTs()
    assert(openTs.beat2ZeroContrast, 'TS open-lattice beat-2 zero contrast check failed')

    return 'Lagrange K(t) 576/576, deg2/4 parity, MUB+M^6+M^18, B_9=21147 vs 256, SU(3) P(q)+gauge, S3 veil & open-lattice parity verified'
  })

  // G04: Offline HTML lab hygiene and live Node vm.Script mock-DOM interaction verification
  await runGate('G04', 'Offline browser lab hygiene and live VM DOM interaction audit', () => {
    const labPath = resolve(ROOT, 'view/higher-consciousness-lab.html')
    assert(existsSync(labPath), `Missing browser lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')

    assert(!/\bhttps?:\/\//i.test(html), 'External URL found in offline browser lab')
    assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'External stylesheet link found')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in browser lab')
    assert(!/linear-gradient|radial-gradient|box-shadow|filter:\s*blur/i.test(html), 'Gradient or blur found in flat lab CSS')

    const els = runLabInMockVm(html, 'view/higher-consciousness-lab.html')
    const getText = (id: string) => els.get(id)?.textContent ?? ''

    // Check all 6 initial metrics
    assert(getText('metricRank') === '24 / 24', `Unexpected initial metricRank: ${getText('metricRank')}`)
    assert(getText('metricContrast') === '+0.2176', `Unexpected initial metricContrast: ${getText('metricContrast')}`)
    assert(getText('metricOddD') === '+9/64', `Unexpected initial metricOddD: ${getText('metricOddD')}`)
    assert(getText('metricLocalFamilyA') === '33.33%', `Unexpected initial metricLocalFamilyA: ${getText('metricLocalFamilyA')}`)
    assert(getText('metricJointFidelity') === '1.0000', `Unexpected initial metricJointFidelity: ${getText('metricJointFidelity')}`)
    assert(getText('metricBell9') === '21,147', `Unexpected initial metricBell9: ${getText('metricBell9')}`)

    // sliderDegree: sweep 2 -> 0 -> 4
    els.get('sliderDegree')?.triggerInput('2')
    assert(getText('metricRank') === '14 / 24', `sliderDegree=2 failed: ${getText('metricRank')}`)
    els.get('sliderDegree')?.triggerInput('0')
    assert(getText('metricRank') === '1 / 24', `sliderDegree=0 failed: ${getText('metricRank')}`)
    els.get('sliderDegree')?.triggerInput('4')
    assert(getText('metricRank') === '24 / 24', `sliderDegree=4 restore failed: ${getText('metricRank')}`)

    // btnPhaseMinus & btnPhasePlus
    els.get('btnPhaseMinus')?.click()
    assert(getText('metricContrast') === '-0.1774', `btnPhaseMinus contrast mismatch: ${getText('metricContrast')}`)
    els.get('btnPhasePlus')?.click()
    assert(getText('metricContrast') === '+0.2176', `btnPhasePlus contrast mismatch: ${getText('metricContrast')}`)

    // sliderLambda: 50 -> 100 -> 0
    els.get('sliderLambda')?.triggerInput('50')
    assert(getText('metricContrast') === '+0.1088', `sliderLambda=50 mismatch: ${getText('metricContrast')}`)
    els.get('sliderLambda')?.triggerInput('100')
    assert(getText('metricContrast') === '+0.0000', `sliderLambda=100 mismatch: ${getText('metricContrast')}`)
    els.get('sliderLambda')?.triggerInput('0')
    assert(getText('metricContrast') === '+0.2176', `sliderLambda=0 restore mismatch: ${getText('metricContrast')}`)

    // sliderPass: 6 (unity lock) -> 18 (revival) -> 1
    els.get('sliderPass')?.triggerInput('6')
    assert(getText('metricContrast') === '+1.0000', `sliderPass=6 lock mismatch: ${getText('metricContrast')}`)
    els.get('sliderPass')?.triggerInput('18')
    assert(getText('metricContrast') === '+0.0000', `sliderPass=18 revival mismatch: ${getText('metricContrast')}`)
    els.get('sliderPass')?.triggerInput('1')
    assert(getText('metricContrast') === '+0.2176', `sliderPass=1 restore mismatch: ${getText('metricContrast')}`)

    // btnOrderId, btnOrderOmega, btnOrderOmega2
    els.get('btnOrderId')?.click()
    assert(getText('metricOddD') === '0', `btnOrderId mismatch: ${getText('metricOddD')}`)
    els.get('btnOrderOmega2')?.click()
    assert(getText('metricOddD') === '-9/64', `btnOrderOmega2 mismatch: ${getText('metricOddD')}`)
    els.get('btnOrderOmega')?.click()
    assert(getText('metricOddD') === '+9/64', `btnOrderOmega mismatch: ${getText('metricOddD')}`)

    // btnLocalRecordPermute (S3 no-signaling), btnJointReunion, btnEntangleVeil
    for (let k = 0; k < 6; k += 1) {
      els.get('btnLocalRecordPermute')?.click()
      assert(getText('metricLocalFamilyA') === '33.33%', `S3 permute ${k} changed local P(A): ${getText('metricLocalFamilyA')}`)
      assert(getText('metricJointFidelity') === '1.0000', `S3 permute ${k} changed joint fidelity`)
    }
    els.get('btnJointReunion')?.click()
    assert(getText('metricLocalFamilyA') === '47.84%', `btnJointReunion failed: ${getText('metricLocalFamilyA')}`)
    assert(getText('metricJointFidelity') === '1.0000', `Joint fidelity changed after reunion`)
    els.get('btnEntangleVeil')?.click()
    assert(getText('metricLocalFamilyA') === '33.33%', `btnEntangleVeil re-engage failed: ${getText('metricLocalFamilyA')}`)

    for (const svgId of ['svgLadder', 'svgMixer', 'svgHolonomy', 'svgVeil', 'bellTableBody']) {
      assert((els.get(svgId)?.innerHTML.length ?? 0) > 40, `Empty rendered DOM container: ${svgId}`)
    }

    return 'Zero-CDN flat CSS clean; VM verified all 11 interactive controls across all 6 metric cards and 5 DOM views'
  })

  // G05: Dossier prose hygiene, Rust benchmark sync, and view/index.html link
  await runGate('G05', 'Dossier prose hygiene, Rust benchmark sync, and view/index.html link', () => {
    const notePath = resolve(ROOT, 'note/higher-consciousness-integration.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')

    assert(!note.includes('\u2014'), 'Em-dash found in note/higher-consciousness-integration.md')
    assert(!note.includes(';'), 'Semicolon found in note/higher-consciousness-integration.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in dossier')
    assert(note.includes('Scope and Open Boundaries'), 'Dossier missing Scope and Open Boundaries section')
    assert(note.includes('AxiomE'), 'Dossier missing explicit AxiomE phenomenal bridge boundary')
    for (const token of ['47.84%', '21.51%', '21,147', '252', '100.00%', '576', '+9/64', '-9/64']) {
      assert(note.includes(token), `Dossier missing verified benchmark token: ${token}`)
    }

    const indexPath = resolve(ROOT, 'view/index.html')
    assert(existsSync(indexPath), `Missing view/index.html: ${indexPath}`)
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('higher-consciousness-lab.html'),
      'view/index.html does not link higher-consciousness-lab.html',
    )

    return '0 em-dashes, 0 semicolons, 0 banned words, Rust numbers synced, AxiomE boundary & view/index.html link verified'
  })

  // G06: 10/10 live perturbed-computation mutant negative-control suite
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'degree2_kernel_fails_24port_lagrange_reconstruction',
      description: 'Downgrading Lagrange kernel K(t) from degree 4 to degree 2 t^2 destroys exact delta_ij on D_4 roots',
      run: () => {
        const mut = auditLagrangeAndFamilyMomentsTs({ degree2Only: true })
        assertMutantRejected(
          () => mut.exactDelta,
          'M01 degree-4 Lagrange kernel delta_ij reconstruction on 576 D_4 root pairs',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupted_lagrange_coefficient_fails_exact_delta24',
      description: 'Perturbing Lagrange kernel factor (4 t^2 - 1) to (3 t^2 - 1) destroys exact delta_ij on D_4 roots',
      run: () => {
        const mut = auditLagrangeAndFamilyMomentsTs({ corruptLagrangeCoeff: true })
        assertMutantRejected(
          () => mut.exactDelta,
          'M02 degree-4 Lagrange kernel coefficient uniqueness on 576 D_4 root pairs',
        )
      },
    },
    {
      id: 'M03',
      name: 'collapsing_omega_to_one_destroys_mub_orthogonality',
      description: 'Replacing omega = exp(2pi i/3) with 1 destroys within-triad orthogonality and 1/3 cross-triad MUB overlap',
      run: () => {
        const mut = auditMubAndMixerTs({ collapseOmegaToOne: true })
        assertMutantRejected(
          () => mut.mubExact,
          'M03 exact Z[omega] Mutually Unbiased Bases overlap law',
        )
      },
    },
    {
      id: 'M04',
      name: 'quadratic_decoherence_law_fails_against_exact_linear_visibility',
      description: 'Claiming C(lambda) = (1 - lambda)^2 C(0) fails against exact linear dilution C(lambda) = (1 - lambda) C(0)',
      run: () => {
        const mut = auditMubAndMixerTs({ quadraticDecoherence: true })
        assertMutantRejected(
          () => mut.linearDecoherenceExact,
          'M04 exact linear decoherence visibility C(lambda) = (1 - lambda) C(0)',
        )
      },
    },
    {
      id: 'M05',
      name: 'shifted_mixer_phase_breaks_m6_lock_and_m18_revival',
      description: 'Shifting bare mixer phase z from pi/9 to pi/9 + 0.15 destroys M^6 unity lock and M^18 revival',
      run: () => {
        const mut = auditMubAndMixerTs({ phaseOffsetRad: 0.15 })
        assertMutantRejected(
          () => mut.pass6UnityLock && mut.pass18RevivalExact,
          'M05 exact z = exp(i pi/9) M^6 unity lock and M^18 revival',
        )
      },
    },
    {
      id: 'M06',
      name: 'irreversible_record_erasure_breaks_reunion_bijectivity',
      description: 'Replacing controlled uncomputation (p, (r - p) mod 3) with irreversible reset (p, 0) fails bijectivity on Fin 3 x Fin 3',
      run: () => {
        const mut = auditEntanglementVeilingTs({ irreversibleErase: true })
        assertMutantRejected(
          () => mut.bijective,
          'M06 bijective controlled uncomputation |p,r> -> |p,r-p>',
        )
      },
    },
    {
      id: 'M07',
      name: 'nonlocal_record_pair_leak_breaks_s3_no_signaling',
      description: 'Injecting a non-local pair-record coupling during S_3 record swaps breaks reduced pair rho invariance',
      run: () => {
        const mut = auditEntanglementVeilingTs({ leakRecordToPair: true })
        assertMutantRejected(
          () => mut.noSignalingExact,
          'M07 exact S_3 local record-permutation no-signaling invariance',
        )
      },
    },
    {
      id: 'M08',
      name: 'broken_local_su3_gauge_inverse_violates_loop_trace_invariance',
      description: 'Corrupting local vertex gauge inverse g_1^{-1} to I_3 violates 4-link SU(3) Wilson-loop trace invariance',
      run: () => {
        const mut = auditSu3GaugeAndOrderTs({ breakGaugeInverse: true })
        assertMutantRejected(
          () => mut.gaugeTraceInvariant,
          'M08 exact 4-link SU(3) local gauge trace invariance',
        )
      },
    },
    {
      id: 'M09',
      name: 'corrupted_ring_phase_breaks_cavity_m6_lock_and_m18_revival',
      description: 'Perturbing the recurrent ring mixer phase by +0.20 rad per pass breaks M^6 unity lock and M^18 revival',
      run: () => {
        const mut = auditRecurrentCavityTs({ corruptRingPhaseRad: 0.2 })
        assertMutantRejected(
          () => mut.pass6UnityLock && mut.pass18RevivalExact,
          'M09 recurrent cavity M^6 unity amplification and M^18 Poincare revival',
        )
      },
    },
    {
      id: 'M10',
      name: 'nonzero_open_lattice_back_leakage_violates_beat2_zero_contrast',
      description: 'Injecting 25% open-lattice back-reflection into dock 0 breaks exact zero beat-2 open-lattice contrast',
      run: () => {
        const mut = auditOpenLatticeAdvectionTs({ backReflectFraction: 0.25 })
        assertMutantRejected(
          () => mut.beat2ZeroContrast,
          'M10 open-lattice 1-beat advection zero beat-2 dock-0 contrast',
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
      'code/proof/Vibe/HigherConsciousnessIntegration.lean',
      'code/compute/physics/higher-consciousness-integration-rust/src/lib.rs',
      'code/compute/physics/higher-consciousness-integration-rust/src/main.rs',
      'note/higher-consciousness-integration.md',
      'view/higher-consciousness-lab.html',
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
          module: 'higher-consciousness-integration',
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
    console.log(`\n=== higher-consciousness-integration (${report.payload.mode}) ===`)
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
