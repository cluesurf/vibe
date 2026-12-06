// =================================================================================================
// HYPER-OPTIMIZED TERNARY QUANTUM ALGORITHMS VERIFIER
// Native Max-3-Cut QAOA, D4 Spherical 5-Design Split-Step PDE, Exact 7-T3 CCZ3 / 4-T3 RCCX3,
// End-to-End Fault-Tolerant Spacetime Volume Break-Even & 216-Element Clifford 2-Design Shadows
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 15 s), fail-closed (7/7 gates + 8/8 live perturbed-computation negative-control mutants).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  add as nAdd,
  conj as nConj,
  equals as nEquals,
  mul as nMul,
  ONE as N_ONE,
  toComplex as nToComplex,
  zetaPower,
  type Ninth,
} from '../../code/algebra/ninth-field'
import {
  enumerateProjectiveClifford3,
  evalBinaryBK15,
  evalGolay11Qutrit,
} from '../../code/hardware/hyperbolic-qutrit-compiler'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 15_000
const MAX_RSS_MB = 512
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/HyperOptimizedTernaryQuantumAlgorithms.lean',
)
const NOTE_PATH = resolve(REPO_ROOT, 'note/hyper-optimized-ternary-quantum-algorithms.md')
const VERIFIER_PATH = fileURLToPath(import.meta.url)

interface GateRecord {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier B'
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite (${actual} vs ${expected})`,
  )
  const diff = Math.abs(actual - expected)
  assert(
    diff <= tol,
    `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > ${tol.toExponential(2)}`,
  )
}

function recordGate(
  id: string,
  tier: 'Tier A' | 'Tier B',
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${title}`)
  console.log(`  ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLine = false
  let inStr = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (inStr) {
      out += ch
      if (ch === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (ch === '"') inStr = false
      i++
      continue
    }
    if (ch === '"') {
      inStr = true
      out += ch
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

// =================================================================================================
// Complex Matrix Helpers (Exact Double-Precision Statevector & Superoperator Primitives)
// =================================================================================================

interface CMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function cmatZero(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function cmatId(n: number): CMat {
  const m = cmatZero(n)
  for (let i = 0; i < n; i++) m.re[i * n + i] = 1
  return m
}

function cmatMul(a: CMat, b: CMat): CMat {
  const n = a.n
  assert(b.n === n, 'cmatMul dimension mismatch')
  const out = cmatZero(n)
  for (let i = 0; i < n; i++) {
    const row = i * n
    for (let k = 0; k < n; k++) {
      const ar = a.re[row + k]!
      const ai = a.im[row + k]!
      if (ar === 0 && ai === 0) continue
      const brow = k * n
      for (let j = 0; j < n; j++) {
        const br = b.re[brow + j]!
        const bi = b.im[brow + j]!
        out.re[row + j] = out.re[row + j]! + (ar * br - ai * bi)
        out.im[row + j] = out.im[row + j]! + (ar * bi + ai * br)
      }
    }
  }
  return out
}

function cmatDag(a: CMat): CMat {
  const n = a.n
  const out = cmatZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out.re[j * n + i] = a.re[i * n + j]!
      out.im[j * n + i] = -a.im[i * n + j]!
    }
  }
  return out
}

function cmatKron(a: CMat, b: CMat): CMat {
  const n = a.n * b.n
  const out = cmatZero(n)
  for (let i = 0; i < a.n; i++) {
    for (let j = 0; j < a.n; j++) {
      const ar = a.re[i * a.n + j]!
      const ai = a.im[i * a.n + j]!
      for (let p = 0; p < b.n; p++) {
        for (let q = 0; q < b.n; q++) {
          const br = b.re[p * b.n + q]!
          const bi = b.im[p * b.n + q]!
          const r = i * b.n + p
          const c = j * b.n + q
          out.re[r * n + c] = ar * br - ai * bi
          out.im[r * n + c] = ar * bi + ai * br
        }
      }
    }
  }
  return out
}

function cmatFrobDiff(a: CMat, b: CMat): number {
  assert(a.n === b.n, 'cmatFrobDiff dimension mismatch')
  let s = 0
  for (let i = 0; i < a.re.length; i++) {
    const dr = a.re[i]! - b.re[i]!
    const di = a.im[i]! - b.im[i]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}

function cmatTrace(a: CMat): readonly [number, number] {
  let tr = 0
  let ti = 0
  for (let i = 0; i < a.n; i++) {
    tr += a.re[i * a.n + i]!
    ti += a.im[i * a.n + i]!
  }
  return [tr, ti]
}

// =================================================================================================
// PART 1: Native Qutrit Max-3-Cut QAOA vs Binary 2-Qubit Penalty QAOA
// =================================================================================================

interface GraphSpec {
  readonly name: string
  readonly n: number
  readonly edges: readonly (readonly [number, number])[]
  readonly optCut: number
}

const BENCHMARK_GRAPHS: readonly GraphSpec[] = [
  {
    name: 'K4',
    n: 4,
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ],
    optCut: 5,
  },
  {
    name: 'W5',
    n: 5,
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
    optCut: 8,
  },
  {
    name: 'K222_Octahedron',
    n: 6,
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 2],
      [1, 3],
      [1, 5],
      [2, 4],
      [2, 5],
      [3, 4],
      [3, 5],
      [4, 5],
    ],
    optCut: 12,
  },
]

function buildQutritCuts(g: GraphSpec): Float64Array {
  const dim = Math.pow(3, g.n)
  const cuts = new Float64Array(dim)
  const digits = new Int32Array(g.n)
  for (let s = 0; s < dim; s++) {
    let x = s
    for (let v = 0; v < g.n; v++) {
      digits[v] = x % 3
      x = Math.floor(x / 3)
    }
    let c = 0
    for (const [u, v] of g.edges) {
      if (digits[u]! !== digits[v]!) c++
    }
    cuts[s] = c
  }
  return cuts
}

function buildBinaryCutsAndIllegal(g: GraphSpec): {
  readonly validCuts: Float64Array
  readonly illegalCount: Uint8Array
} {
  const dim = 1 << (2 * g.n)
  const validCuts = new Float64Array(dim)
  const illegalCount = new Uint8Array(dim)
  const colors = new Int32Array(g.n)
  for (let s = 0; s < dim; s++) {
    let ill = 0
    for (let v = 0; v < g.n; v++) {
      const col = (s >> (2 * v)) & 3
      colors[v] = col
      if (col === 3) ill++
    }
    illegalCount[s] = ill
    let c = 0
    for (const [u, v] of g.edges) {
      const cu = colors[u]!
      const cv = colors[v]!
      if (cu < 3 && cv < 3 && cu !== cv) c++
    }
    validCuts[s] = c
  }
  return { validCuts, illegalCount }
}

interface QaoaEval {
  readonly expectedCut: number
  readonly approxRatio: number
  readonly leakageProb: number
  readonly normError: number
}

function evalQutritQaoa(
  g: GraphSpec,
  cuts: Float64Array,
  gammas: readonly number[],
  betas: readonly number[],
): QaoaEval {
  const dim = cuts.length
  const p = gammas.length
  const invSqrtDim = 1 / Math.sqrt(dim)
  const re = new Float64Array(dim)
  const im = new Float64Array(dim)
  re.fill(invSqrtDim)

  const strides = new Int32Array(g.n)
  let st = 1
  for (let v = 0; v < g.n; v++) {
    strides[v] = st
    st *= 3
  }

  for (let layer = 0; layer < p; layer++) {
    const gamma = gammas[layer]!
    for (let s = 0; s < dim; s++) {
      const angle = -gamma * cuts[s]!
      const ca = Math.cos(angle)
      const sa = Math.sin(angle)
      const r0 = re[s]!
      const i0 = im[s]!
      re[s] = r0 * ca - i0 * sa
      im[s] = r0 * sa + i0 * ca
    }
    // Exact single-qutrit ternary mixer exp(-i beta (X + X^dag)):
    // diag a = (e^{-2i beta} + 2 e^{i beta}) / 3, off-diag b = (e^{-2i beta} - e^{i beta}) / 3
    const beta = betas[layer]!
    const c1 = Math.cos(beta)
    const s1 = Math.sin(beta)
    const c2 = Math.cos(-2 * beta)
    const s2 = Math.sin(-2 * beta)
    const ar = (c2 + 2 * c1) / 3
    const ai = (s2 + 2 * s1) / 3
    const br = (c2 - c1) / 3
    const bi = (s2 - s1) / 3

    for (let v = 0; v < g.n; v++) {
      const stride = strides[v]!
      const block = stride * 3
      for (let base = 0; base < dim; base += block) {
        for (let off = 0; off < stride; off++) {
          const i0 = base + off
          const i1 = i0 + stride
          const i2 = i1 + stride
          const r0 = re[i0]!, m0 = im[i0]!
          const r1 = re[i1]!, m1 = im[i1]!
          const r2 = re[i2]!, m2 = im[i2]!
          const s01r = r1 + r2, s01i = m1 + m2
          const s02r = r0 + r2, s02i = m0 + m2
          const s12r = r0 + r1, s12i = m0 + m1
          re[i0] = (ar * r0 - ai * m0) + (br * s01r - bi * s01i)
          im[i0] = (ar * m0 + ai * r0) + (br * s01i + bi * s01r)
          re[i1] = (ar * r1 - ai * m1) + (br * s02r - bi * s02i)
          im[i1] = (ar * m1 + ai * r1) + (br * s02i + bi * s02r)
          re[i2] = (ar * r2 - ai * m2) + (br * s12r - bi * s12i)
          im[i2] = (ar * m2 + ai * r2) + (br * s12i + bi * s12r)
        }
      }
    }
  }

  let expCut = 0
  let norm = 0
  for (let s = 0; s < dim; s++) {
    const prob = re[s]! * re[s]! + im[s]! * im[s]!
    norm += prob
    expCut += prob * cuts[s]!
  }
  return {
    expectedCut: expCut,
    approxRatio: expCut / g.optCut,
    leakageProb: 0,
    normError: Math.abs(norm - 1),
  }
}

function evalBinaryPenaltyQaoa(
  g: GraphSpec,
  validCuts: Float64Array,
  illegalCount: Uint8Array,
  lambdaPen: number,
  gammas: readonly number[],
  betas: readonly number[],
): QaoaEval {
  const nQubits = 2 * g.n
  const dim = validCuts.length
  const p = gammas.length
  const invSqrtDim = 1 / Math.sqrt(dim)
  const re = new Float64Array(dim)
  const im = new Float64Array(dim)
  re.fill(invSqrtDim)

  for (let layer = 0; layer < p; layer++) {
    const gamma = gammas[layer]!
    for (let s = 0; s < dim; s++) {
      const hVal = validCuts[s]! - lambdaPen * illegalCount[s]!
      const angle = -gamma * hVal
      const ca = Math.cos(angle)
      const sa = Math.sin(angle)
      const r0 = re[s]!
      const i0 = im[s]!
      re[s] = r0 * ca - i0 * sa
      im[s] = r0 * sa + i0 * ca
    }
    const beta = betas[layer]!
    const cb = Math.cos(beta)
    const sb = Math.sin(beta)
    for (let q = 0; q < nQubits; q++) {
      const bit = 1 << q
      const step = bit << 1
      for (let base = 0; base < dim; base += step) {
        for (let off = 0; off < bit; off++) {
          const i0 = base + off
          const i1 = i0 + bit
          const r0 = re[i0]!, m0 = im[i0]!
          const r1 = re[i1]!, m1 = im[i1]!
          // exp(-i beta X) = cos(beta) I - i sin(beta) X
          re[i0] = cb * r0 + sb * m1
          im[i0] = cb * m0 - sb * r1
          re[i1] = cb * r1 + sb * m0
          im[i1] = cb * m1 - sb * r0
        }
      }
    }
  }

  let expValidCut = 0
  let leak = 0
  let norm = 0
  for (let s = 0; s < dim; s++) {
    const prob = re[s]! * re[s]! + im[s]! * im[s]!
    norm += prob
    if (illegalCount[s]! > 0) {
      leak += prob
    } else {
      expValidCut += prob * validCuts[s]!
    }
  }
  return {
    expectedCut: expValidCut,
    approxRatio: expValidCut / g.optCut,
    leakageProb: leak,
    normError: Math.abs(norm - 1),
  }
}

// Deterministic coordinate-pattern optimizer (zero Math.random)
function coordinateOptimize(
  objective: (params: readonly number[]) => number,
  init: readonly number[],
  initialStep: number,
  rounds: number,
): { readonly params: number[]; readonly value: number } {
  const x = [...init]
  let best = objective(x)
  let step = initialStep
  for (let r = 0; r < rounds; r++) {
    let improved = false
    for (let k = 0; k < x.length; k++) {
      const orig = x[k]!
      x[k] = orig + step
      const vp = objective(x)
      if (vp > best) {
        best = vp
        improved = true
        continue
      }
      x[k] = orig - step
      const vm = objective(x)
      if (vm > best) {
        best = vm
        improved = true
        continue
      }
      x[k] = orig
    }
    if (!improved) step *= 0.5
  }
  return { params: x, value: best }
}

interface QaoaLayerSummary {
  readonly p: number
  readonly qutritRatio: number
  readonly qutritLeakage: number
  readonly binaryRatio: number
  readonly binaryLeakage: number
}

function optimizeGraphQaoa(g: GraphSpec, lambdaPen: number): readonly QaoaLayerSummary[] {
  const cuts = buildQutritCuts(g)
  const { validCuts, illegalCount } = buildBinaryCutsAndIllegal(g)

  const summaries: QaoaLayerSummary[] = []
  let prevQutrit: number[] = []
  let prevBinary: number[] = []

  // Coarse grid for p = 1, warm-started coordinate refinement for p = 2, 3
  const gammaGrid = [0.25, 0.55, 0.9, 1.35, 1.85, 2.35, 2.8]
  const betaGrid = [0.2, 0.45, 0.75, 1.05, 1.4, 1.8]

  for (let p = 1; p <= 3; p++) {
    const qObj = (params: readonly number[]): number =>
      evalQutritQaoa(g, cuts, params.slice(0, p), params.slice(p)).approxRatio
    const bObj = (params: readonly number[]): number =>
      evalBinaryPenaltyQaoa(g, validCuts, illegalCount, lambdaPen, params.slice(0, p), params.slice(p))
        .approxRatio

    let bestQParams: number[]
    let bestBParams: number[]

    if (p === 1) {
      let bqVal = -1
      bestQParams = [0.5, 0.5]
      let bbVal = -1
      bestBParams = [0.5, 0.5]
      for (const gm of gammaGrid) {
        for (const bt of betaGrid) {
          const qv = qObj([gm, bt])
          if (qv > bqVal) {
            bqVal = qv
            bestQParams = [gm, bt]
          }
          const bv = bObj([gm, bt])
          if (bv > bbVal) {
            bbVal = bv
            bestBParams = [gm, bt]
          }
        }
      }
      bestQParams = coordinateOptimize(qObj, bestQParams, 0.25, 18).params
      bestBParams = coordinateOptimize(bObj, bestBParams, 0.25, 18).params
    } else {
      const qSeeds: number[][] = [
        [...prevQutrit.slice(0, p - 1), 0, ...prevQutrit.slice(p - 1), 0],
        [...prevQutrit.slice(0, p - 1), 0.7, ...prevQutrit.slice(p - 1), 0.45],
        [...prevQutrit.slice(0, p - 1), 1.2, ...prevQutrit.slice(p - 1), 0.85],
      ]
      let bestQOpt = coordinateOptimize(qObj, qSeeds[0]!, 0.22, 16)
      for (let s = 1; s < qSeeds.length; s++) {
        const cand = coordinateOptimize(qObj, qSeeds[s]!, 0.22, 16)
        if (cand.value > bestQOpt.value) bestQOpt = cand
      }
      bestQParams = bestQOpt.params

      const bSeeds: number[][] = [
        [...prevBinary.slice(0, p - 1), 0, ...prevBinary.slice(p - 1), 0],
        [...prevBinary.slice(0, p - 1), 0.65, ...prevBinary.slice(p - 1), 0.45],
        [...prevBinary.slice(0, p - 1), 1.15, ...prevBinary.slice(p - 1), 0.8],
      ]
      let bestBOpt = coordinateOptimize(bObj, bSeeds[0]!, 0.22, 16)
      for (let s = 1; s < bSeeds.length; s++) {
        const cand = coordinateOptimize(bObj, bSeeds[s]!, 0.22, 16)
        if (cand.value > bestBOpt.value) bestBOpt = cand
      }
      bestBParams = bestBOpt.params
    }

    prevQutrit = bestQParams
    prevBinary = bestBParams

    const qRes = evalQutritQaoa(g, cuts, bestQParams.slice(0, p), bestQParams.slice(p))
    const bRes = evalBinaryPenaltyQaoa(
      g,
      validCuts,
      illegalCount,
      lambdaPen,
      bestBParams.slice(0, p),
      bestBParams.slice(p),
    )
    assert(qRes.normError < 1e-12, `Qutrit norm drift ${qRes.normError}`)
    assert(bRes.normError < 1e-12, `Binary norm drift ${bRes.normError}`)

    summaries.push({
      p,
      qutritRatio: qRes.approxRatio,
      qutritLeakage: qRes.leakageProb,
      binaryRatio: bRes.approxRatio,
      binaryLeakage: bRes.leakageProb,
    })
  }
  return summaries
}

// =================================================================================================
// PART 2: D4 Spherical 5-Design Quantum Split-Step PDE / Dirac Simulation vs Hypercubic Z4
// =================================================================================================

function buildD4UnitRoots(): readonly (readonly [number, number, number, number])[] {
  const invSqrt2 = 1 / Math.sqrt(2)
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si * invSqrt2
          v[j] = sj * invSqrt2
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24, 'D4 root count must be 24')
  return roots
}

function buildZ4UnitVecs(): readonly (readonly [number, number, number, number])[] {
  const vecs: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      vecs.push(v)
    }
  }
  return vecs
}

const D4_UNIT_ROOTS = buildD4UnitRoots()
const Z4_UNIT_VECS = buildZ4UnitVecs()

function buildS3TestDirections(): readonly (readonly [number, number, number, number])[] {
  const dirs: [number, number, number, number][] = [
    [1, 0, 0, 0],
    [1 / Math.sqrt(2), 1 / Math.sqrt(2), 0, 0],
    [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
    [0.5, 0.5, 0.5, 0.5],
  ]
  // Deterministic Halton-like quasi-uniform directions on S^3 (zero Math.random)
  const primes = [2, 3, 5, 7]
  const halton = (idx: number, base: number): number => {
    let f = 1
    let r = 0
    let n = idx
    while (n > 0) {
      f /= base
      r += f * (n % base)
      n = Math.floor(n / base)
    }
    return r
  }
  for (let m = 1; m <= 96; m++) {
    const raw: [number, number, number, number] = [
      2 * halton(m, primes[0]!) - 1,
      2 * halton(m, primes[1]!) - 1,
      2 * halton(m, primes[2]!) - 1,
      2 * halton(m, primes[3]!) - 1,
    ]
    const norm = Math.hypot(raw[0], raw[1], raw[2], raw[3])
    if (norm > 1e-6) {
      dirs.push([raw[0] / norm, raw[1] / norm, raw[2] / norm, raw[3] / norm])
    }
  }
  return dirs
}

const S3_DIRS = buildS3TestDirections()

function laplacianD4(ak: number, dir: readonly [number, number, number, number]): number {
  let s = 0
  for (const r of D4_UNIT_ROOTS) {
    const dot = r[0] * dir[0] + r[1] * dir[1] + r[2] * dir[2] + r[3] * dir[3]
    s += 1 - Math.cos(ak * dot)
  }
  return s / 3
}

function laplacianZ4(ak: number, dir: readonly [number, number, number, number]): number {
  let s = 0
  for (const e of Z4_UNIT_VECS) {
    const dot = e[0] * dir[0] + e[1] * dir[1] + e[2] * dir[2] + e[3] * dir[3]
    s += 1 - Math.cos(ak * dot)
  }
  return s
}

/**
 * Exact split-step quantum wave / Dirac dispersion error max_{k_hat in S^3} |omega_lat(k) - |k|| / |k|
 * at normalized momentum ak = a * |k| and Courant ratio tauRatio = tau / a.
 */
function maxSplitStepDispersionError(
  lattice: 'D4' | 'Z4',
  ak: number,
  tauRatio: number,
): number {
  let maxErr = 0
  for (const dir of S3_DIRS) {
    const lapA2 = lattice === 'D4' ? laplacianD4(ak, dir) : laplacianZ4(ak, dir)
    const arg = 1 - 0.5 * tauRatio * tauRatio * lapA2
    assert(arg >= -1 && arg <= 1, `CFL violated on ${lattice}: cos(tau omega) = ${arg}`)
    const omegaA = Math.acos(arg) / tauRatio
    const relErr = Math.abs(omegaA - ak) / ak
    if (relErr > maxErr) maxErr = relErr
  }
  return maxErr
}

function solveAkForTolerance(
  lattice: 'D4' | 'Z4',
  eps: number,
  tauRatio: number,
): number {
  let lo = 1e-5
  let hi = lattice === 'D4' ? 1.8 : 1.5
  for (let iter = 0; iter < 60; iter++) {
    const mid = 0.5 * (lo + hi)
    const err = maxSplitStepDispersionError(lattice, mid, tauRatio)
    if (err <= eps) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return lo
}

interface PdeBenchmarkRow {
  readonly eps: number
  readonly akD4: number
  readonly akZ4: number
  readonly siteRatioZ4OverD4: number
  readonly stencilOpsRatioZ4OverD4: number
  readonly stepRatioZ4OverD4: number
  readonly spacetimeOpsRatioZ4OverD4: number
}

// =================================================================================================
// PART 3: Exact 27 x 27 Z[zeta_9] CCZ3, C2X3 (Ternary Toffoli), and 4-T3 RCCX3 Circuits
// =================================================================================================

function buildQutrit1Gates(): {
  readonly I3: CMat
  readonly T3: CMat
  readonly T3Dag: CMat
  readonly H3: CMat
  readonly H3Dag: CMat
  readonly Z3: CMat
} {
  const I3 = cmatId(3)
  const z1 = nToComplex(zetaPower(1))
  const z8 = nToComplex(zetaPower(8))
  const w1 = nToComplex(zetaPower(3))
  const w2 = nToComplex(zetaPower(6))

  const T3 = cmatZero(3)
  T3.re[0] = 1
  T3.re[4] = z1[0]
  T3.im[4] = z1[1]
  T3.re[8] = z8[0]
  T3.im[8] = z8[1]
  const T3Dag = cmatDag(T3)

  const Z3 = cmatZero(3)
  Z3.re[0] = 1
  Z3.re[4] = w1[0]
  Z3.im[4] = w1[1]
  Z3.re[8] = w2[0]
  Z3.im[8] = w2[1]

  // H3 = (1 / sqrt 3) (omega^{j k})
  const invS3 = 1 / Math.sqrt(3)
  const H3 = cmatZero(3)
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3; k++) {
      const p = nToComplex(zetaPower(3 * ((j * k) % 3)))
      H3.re[j * 3 + k] = p[0] * invS3
      H3.im[j * 3 + k] = p[1] * invS3
    }
  }
  const H3Dag = cmatDag(H3)
  return { I3, T3, T3Dag, H3, H3Dag, Z3 }
}

function lift1On3Qutrits(g: CMat, q: 0 | 1 | 2, I3: CMat): CMat {
  if (q === 0) return cmatKron(cmatKron(g, I3), I3)
  if (q === 1) return cmatKron(cmatKron(I3, g), I3)
  return cmatKron(cmatKron(I3, I3), g)
}

function buildSum3On3Qutrits(ctrl: 0 | 1 | 2, targ: 0 | 1 | 2, sign: 1 | -1): CMat {
  assert(ctrl !== targ, 'SUM3 ctrl and targ must differ')
  const out = cmatZero(27)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        const d = [a, b, c]
        const col = a * 9 + b * 3 + c
        const nextVal = (d[targ]! + (sign === 1 ? d[ctrl]! : 3 - d[ctrl]!)) % 3
        d[targ] = nextVal
        const row = d[0]! * 9 + d[1]! * 3 + d[2]!
        out.re[row * 27 + col] = 1
      }
    }
  }
  return out
}

function buildCCZ3Circuit(flipLastT3Sign: boolean): {
  readonly mat: CMat
  readonly t3Count: number
  readonly sum3Count: number
} {
  const { I3, T3, T3Dag } = buildQutrit1Gates()
  const ops: CMat[] = [
    lift1On3Qutrits(T3Dag, 0, I3),
    lift1On3Qutrits(T3Dag, 1, I3),
    lift1On3Qutrits(T3Dag, 2, I3),
    buildSum3On3Qutrits(1, 2, 1),
    lift1On3Qutrits(T3, 2, I3),
    buildSum3On3Qutrits(0, 2, 1),
    lift1On3Qutrits(T3Dag, 2, I3),
    buildSum3On3Qutrits(1, 2, -1),
    lift1On3Qutrits(T3, 2, I3),
    buildSum3On3Qutrits(0, 2, -1),
    buildSum3On3Qutrits(0, 1, 1),
    lift1On3Qutrits(flipLastT3Sign ? T3Dag : T3, 1, I3),
    buildSum3On3Qutrits(0, 1, -1),
  ]
  let U = cmatId(27)
  for (const op of ops) {
    U = cmatMul(op, U)
  }
  return { mat: U, t3Count: 7, sum3Count: 6 }
}

function buildRCCZ3Circuit(): {
  readonly mat: CMat
  readonly t3Count: number
  readonly sum3Count: number
} {
  const { I3, T3, T3Dag } = buildQutrit1Gates()
  const ops: CMat[] = [
    lift1On3Qutrits(T3Dag, 2, I3),
    buildSum3On3Qutrits(1, 2, 1),
    lift1On3Qutrits(T3, 2, I3),
    buildSum3On3Qutrits(0, 2, 1),
    lift1On3Qutrits(T3Dag, 2, I3),
    buildSum3On3Qutrits(1, 2, -1),
    lift1On3Qutrits(T3, 2, I3),
    buildSum3On3Qutrits(0, 2, -1),
  ]
  let U = cmatId(27)
  for (const op of ops) {
    U = cmatMul(op, U)
  }
  return { mat: U, t3Count: 4, sum3Count: 4 }
}

function buildTargetCCZ3(): CMat {
  const out = cmatZero(27)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        const idx = a * 9 + b * 3 + c
        const w = nToComplex(zetaPower(3 * ((a * b * c) % 3)))
        out.re[idx * 27 + idx] = w[0]
        out.im[idx * 27 + idx] = w[1]
      }
    }
  }
  return out
}

function buildTargetC2X3(): CMat {
  const out = cmatZero(27)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        const col = a * 9 + b * 3 + c
        const cNext = (c + a * b) % 3
        const row = a * 9 + b * 3 + cNext
        out.re[row * 27 + col] = 1
      }
    }
  }
  return out
}

function buildTargetRCCX3(): CMat {
  const out = cmatZero(27)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const relExp = (3 - ((a * b * (a + b)) % 3)) % 3
      const phase = nToComplex(zetaPower(3 * relExp))
      for (let c = 0; c < 3; c++) {
        const col = a * 9 + b * 3 + c
        const cNext = (c + a * b) % 3
        const row = a * 9 + b * 3 + cNext
        out.re[row * 27 + col] = phase[0]
        out.im[row * 27 + col] = phase[1]
      }
    }
  }
  return out
}

function verifyCCZ3ExactNinthField(): boolean {
  const tau = (x: number): Ninth => {
    const r = ((x % 3) + 3) % 3
    if (r === 0) return N_ONE
    if (r === 1) return zetaPower(1)
    return zetaPower(8)
  }
  const tauDag = (x: number): Ninth => nConj(tau(x))
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        const prod = nMul(
          nMul(
            nMul(nMul(tauDag(a), tauDag(b)), nMul(tauDag(c), tau(b + c))),
            nMul(tauDag(a + b + c), tau(a + c)),
          ),
          tau(a + b),
        )
        const expected = zetaPower(3 * ((a * b * c) % 3))
        if (!nEquals(prod, expected)) return false
      }
    }
  }
  return true
}

// =================================================================================================
// PART 4A: Parameterized End-to-End Fault-Tolerant Spacetime Volume Calculator
// =================================================================================================

interface FtWorkload {
  readonly name: string
  readonly binaryLogicalQubits: number
  readonly binaryTCount: number
  readonly binaryDepthLayers: number
  readonly qutritLogicalQutrits: number
  readonly qutritT3Count: number
  readonly qutritDepthLayers: number
}

interface FtStackEstimate {
  readonly distance: number
  readonly distRounds: number
  readonly rawMagicPerT: number
  readonly totalSpacetimeVolume: number
  readonly dataVolume: number
  readonly factoryVolume: number
}

function minCodeDistance(pPhys: number, pTh: number, targetPerCycle: number): number {
  assert(pPhys < pTh, `Physical error ${pPhys} >= threshold ${pTh}`)
  const A = 0.1
  if (targetPerCycle >= A) return 3
  const ratio = pPhys / pTh
  const k = Math.ceil(Math.log(targetPerCycle / A) / Math.log(ratio))
  const d = Math.max(3, 2 * k - 1)
  return d
}

function distillationCost(
  kind: 'binary_bk15' | 'qutrit_golay11',
  pPhys: number,
  targetMagicErr: number,
): { readonly rounds: number; readonly rawMagicStates: number; readonly finalErr: number } {
  let p = pPhys
  let raw = 1
  for (let r = 1; r <= 5; r++) {
    const res = kind === 'binary_bk15' ? evalBinaryBK15(p) : evalGolay11Qutrit(p)
    const n = kind === 'binary_bk15' ? 15 : 11
    assert(res.pOut < p, `${kind} failed to distill at p=${p}`)
    raw *= n / res.pAcc
    p = res.pOut
    if (p <= targetMagicErr) {
      return { rounds: r, rawMagicStates: raw, finalErr: p }
    }
  }
  return { rounds: 5, rawMagicStates: raw, finalErr: p }
}

function estimateBinaryStack(w: FtWorkload, p2: number, epsL: number): FtStackEstimate {
  const pTh2 = 0.01
  const epsMagic = epsL / (2 * w.binaryTCount)
  const dist = distillationCost('binary_bk15', p2, epsMagic)
  const totalQubitCycles = w.binaryLogicalQubits * w.binaryDepthLayers
  const d = minCodeDistance(p2, pTh2, epsL / (2 * totalQubitCycles))
  // 2D surface code: 2 d^2 physical qubits per logical qubit, d syndrome rounds per logical cycle
  const physPerLogical = 2 * d * d
  const roundsPerLogicalCycle = d
  const dataVolume = w.binaryLogicalQubits * physPerLogical * w.binaryDepthLayers * roundsPerLogicalCycle
  // Factory volume: each raw magic state uses a distance-(d/2) injection + distillation round footprint
  const dFact = Math.max(3, 2 * Math.floor(d / 4) + 1)
  const factoryVolume = w.binaryTCount * dist.rawMagicStates * (2 * dFact * dFact) * dFact
  return {
    distance: d,
    distRounds: dist.rounds,
    rawMagicPerT: dist.rawMagicStates,
    totalSpacetimeVolume: dataVolume + factoryVolume,
    dataVolume,
    factoryVolume,
  }
}

function estimateQutritStack(
  w: FtWorkload,
  p3: number,
  epsL: number,
  pTh3 = 0.008,
  singleShotRounds = 2,
): FtStackEstimate {
  const epsMagic = epsL / (2 * w.qutritT3Count)
  const dist = distillationCost('qutrit_golay11', p3, epsMagic)
  const totalQutritCycles = w.qutritLogicalQutrits * w.qutritDepthLayers
  const d = minCodeDistance(p3, pTh3, epsL / (2 * totalQutritCycles))
  // Conservative matched spatial footprint 2 d^2 physical qutrits per logical qutrit,
  // with 4D {3,3,4,3} O(1) single-shot syndrome depth = singleShotRounds (instead of O(d))
  const physPerLogical = 2 * d * d
  const dataVolume =
    w.qutritLogicalQutrits * physPerLogical * w.qutritDepthLayers * singleShotRounds
  const dFact = Math.max(3, 2 * Math.floor(d / 4) + 1)
  const factoryVolume =
    w.qutritT3Count * dist.rawMagicStates * (2 * dFact * dFact) * singleShotRounds
  return {
    distance: d,
    distRounds: dist.rounds,
    rawMagicPerT: dist.rawMagicStates,
    totalSpacetimeVolume: dataVolume + factoryVolume,
    dataVolume,
    factoryVolume,
  }
}

function solveBreakEvenPenaltyRatio(w: FtWorkload, p2: number, epsL: number, pTh3 = 0.008): number {
  const binVol = estimateBinaryStack(w, p2, epsL).totalSpacetimeVolume
  let lo = 1.0
  let hi = Math.min(7.5, (pTh3 * 0.92) / p2)
  if (estimateQutritStack(w, p2 * hi, epsL, pTh3).totalSpacetimeVolume < binVol) {
    return hi
  }
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi)
    const qVol = estimateQutritStack(w, p2 * mid, epsL, pTh3).totalSpacetimeVolume
    if (qVol < binVol) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return lo
}

// =================================================================================================
// PART 4B: 216-Element Single-Qutrit Clifford Unitary 2-Design & Classical Shadows
// =================================================================================================

function buildSwap9(): CMat {
  const S = cmatZero(9)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const col = i * 3 + j
      const row = j * 3 + i
      S.re[row * 9 + col] = 1
    }
  }
  return S
}

function haarTwirl2Qutrit(O: CMat): CMat {
  const d = 3
  const denom = d * d - 1 // 8
  const S = buildSwap9()
  const [trO_r, trO_i] = cmatTrace(O)
  const [trSO_r, trSO_i] = cmatTrace(cmatMul(S, O))
  const cI_r = (trO_r - trSO_r / d) / denom
  const cI_i = (trO_i - trSO_i / d) / denom
  const cS_r = (trSO_r - trO_r / d) / denom
  const cS_i = (trSO_i - trO_i / d) / denom
  const out = cmatZero(9)
  for (let i = 0; i < 9; i++) {
    out.re[i * 9 + i] = out.re[i * 9 + i]! + cI_r
    out.im[i * 9 + i] = out.im[i * 9 + i]! + cI_i
  }
  for (let i = 0; i < 81; i++) {
    out.re[i] = out.re[i]! + cS_r * S.re[i]! - cS_i * S.im[i]!
    out.im[i] = out.im[i]! + cS_r * S.im[i]! + cS_i * S.re[i]!
  }
  return out
}

function cliffordTwirl2(group: readonly CMat[], O: CMat): CMat {
  const acc = cmatZero(9)
  const invN = 1 / group.length
  for (const U of group) {
    const UU = cmatKron(U, U)
    const UUd = cmatDag(UU)
    const conj = cmatMul(cmatMul(UU, O), UUd)
    for (let i = 0; i < 81; i++) {
      acc.re[i] = acc.re[i]! + conj.re[i]! * invN
      acc.im[i] = acc.im[i]! + conj.im[i]! * invN
    }
  }
  return acc
}

function shadowReconstruct(group: readonly CMat[], rho: CMat, invScale: number): CMat {
  const out = cmatZero(3)
  const invN = 1 / group.length
  for (const U of group) {
    const Ud = cmatDag(U)
    const UrhoUd = cmatMul(cmatMul(U, rho), Ud)
    for (let b = 0; b < 3; b++) {
      const prob = UrhoUd.re[b * 3 + b]!
      // U^dag |b><b| U has entry (i, j) = Ud[i, b] * U[b, j]
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const br = Ud.re[i * 3 + b]! * U.re[b * 3 + j]! - Ud.im[i * 3 + b]! * U.im[b * 3 + j]!
          const bi = Ud.re[i * 3 + b]! * U.im[b * 3 + j]! + Ud.im[i * 3 + b]! * U.re[b * 3 + j]!
          const diagShift = i === j ? 1 : 0
          out.re[i * 3 + j] = out.re[i * 3 + j]! + invN * prob * (invScale * br - diagShift)
          out.im[i * 3 + j] = out.im[i * 3 + j]! + invN * prob * (invScale * bi)
        }
      }
    }
  }
  return out
}

function shadowSecondMomentAndVariance(
  group: readonly CMat[],
  rho: CMat,
  obs: CMat,
): { readonly mean: number; readonly secondMoment: number; readonly variance: number; readonly trObsSq: number } {
  const invN = 1 / group.length
  let mean = 0
  let m2 = 0
  for (const U of group) {
    const Ud = cmatDag(U)
    const UrhoUd = cmatMul(cmatMul(U, rho), Ud)
    const UobsUd = cmatMul(cmatMul(U, obs), Ud)
    for (let b = 0; b < 3; b++) {
      const prob = UrhoUd.re[b * 3 + b]!
      const oHat = 4 * UobsUd.re[b * 3 + b]! // Tr(obs) = 0
      mean += invN * prob * oHat
      m2 += invN * prob * oHat * oHat
    }
  }
  const [trSq] = cmatTrace(cmatMul(obs, obs))
  return { mean, secondMoment: m2, variance: m2 - mean * mean, trObsSq: trSq }
}

function buildGellMannObservables(): readonly { readonly name: string; readonly mat: CMat }[] {
  const mk = (entries: readonly (readonly [number, number, number, number])[]): CMat => {
    const m = cmatZero(3)
    for (const [r, c, re, im] of entries) {
      m.re[r * 3 + c] = re
      m.im[r * 3 + c] = im
    }
    return m
  }
  const s3 = 1 / Math.sqrt(3)
  return [
    { name: 'lambda1', mat: mk([[0, 1, 1, 0], [1, 0, 1, 0]]) },
    { name: 'lambda2', mat: mk([[0, 1, 0, -1], [1, 0, 0, 1]]) },
    { name: 'lambda3', mat: mk([[0, 0, 1, 0], [1, 1, -1, 0]]) },
    { name: 'lambda4', mat: mk([[0, 2, 1, 0], [2, 0, 1, 0]]) },
    { name: 'lambda5', mat: mk([[0, 2, 0, -1], [2, 0, 0, 1]]) },
    { name: 'lambda6', mat: mk([[1, 2, 1, 0], [2, 1, 1, 0]]) },
    { name: 'lambda7', mat: mk([[1, 2, 0, -1], [2, 1, 0, 1]]) },
    { name: 'lambda8', mat: mk([[0, 0, s3, 0], [1, 1, s3, 0], [2, 2, -2 * s3, 0]]) },
    { name: 'proj_diag_2_m1_m1', mat: mk([[0, 0, 2, 0], [1, 1, -1, 0], [2, 2, -1, 0]]) },
  ]
}

// =================================================================================================
// MAIN VERIFIER EXECUTION
// =================================================================================================

async function main(): Promise<void> {
  // -----------------------------------------------------------------------------------------------
  // GATE 1: Native Qutrit Max-3-Cut QAOA vs Binary 2-Qubit Penalty QAOA
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    // Verify exact algebraic edge-cut identity 3(1 - delta(a,b)) = 2 - (omega^{a-b} + omega^{b-a})
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const w1 = zetaPower(3 * (((a - b) % 3 + 3) % 3))
        const w2 = zetaPower(3 * (((b - a) % 3 + 3) % 3))
        const sumC = nToComplex(nAdd(w1, w2))
        const cutVal = (2 - sumC[0]) / 3
        assertClose(cutVal, a === b ? 0 : 1, 1e-14, `Max-3-Cut algebraic identity (${a},${b})`)
        assertClose(sumC[1], 0, 1e-14, `Max-3-Cut imag part (${a},${b})`)
      }
    }

    const lambdaPen = 2.0
    const lines: string[] = []
    for (const g of BENCHMARK_GRAPHS) {
      const rows = optimizeGraphQaoa(g, lambdaPen)
      const r1 = rows[0]!
      const r2 = rows[1]!
      const r3 = rows[2]!
      assert(r2.qutritRatio >= r1.qutritRatio - 1e-9, `${g.name}: qutrit p=2 < p=1`)
      assert(r3.qutritRatio >= r2.qutritRatio - 1e-9, `${g.name}: qutrit p=3 < p=2`)
      for (const row of rows) {
        assertClose(row.qutritLeakage, 0, 1e-15, `${g.name} p=${row.p} native leakage`)
        assert(
          row.binaryLeakage > 1e-4,
          `${g.name} p=${row.p} binary leakage expected > 0.01%, got ${(row.binaryLeakage * 100).toFixed(4)}%`,
        )
        assert(
          row.qutritRatio > row.binaryRatio + 0.02,
          `${g.name} p=${row.p}: expected native (${row.qutritRatio.toFixed(4)}) > binary (${row.binaryRatio.toFixed(4)})`,
        )
      }
      const qSumGates = 2 * g.edges.length
      const bCnotGates = 6 * g.edges.length + 2 * g.n
      assert(qSumGates < bCnotGates, `${g.name}: entangling gate reduction failed`)
      const hilbRatio = Math.pow(4 / 3, g.n)
      lines.push(
        `${g.name}(n=${g.n},|E|=${g.edges.length}): ` +
          `qutrit r=[${r1.qutritRatio.toFixed(4)},${r2.qutritRatio.toFixed(4)},${r3.qutritRatio.toFixed(4)}] (leak=0.0000, SUM3=${qSumGates}) vs ` +
          `binary r=[${r1.binaryRatio.toFixed(4)},${r2.binaryRatio.toFixed(4)},${r3.binaryRatio.toFixed(4)}] ` +
          `(leak=[${(r1.binaryLeakage * 100).toFixed(1)}%,${(r2.binaryLeakage * 100).toFixed(1)}%,${(r3.binaryLeakage * 100).toFixed(1)}%], CNOT=${bCnotGates}, (4/3)^n=${hilbRatio.toFixed(2)}x)`,
      )
    }
    recordGate(
      'HOTQ-G1',
      'Tier A',
      'Native Qutrit Max-3-Cut QAOA vs Binary 2-Qubit Penalty QAOA (K4, W5, K222; p=1..3)',
      true,
      lines.join(' | '),
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 2: D4 Spherical 5-Design Quantum Split-Step PDE / Dirac Simulation vs Hypercubic Z4
  // -----------------------------------------------------------------------------------------------
  const pdeRows: PdeBenchmarkRow[] = []
  {
    const t0 = performance.now()
    const tauD4 = 1 / Math.sqrt(2)
    const tauZ4 = 0.5

    // Verify exact convergence order O((ak)^4) on D4 vs O((ak)^2) on Z4
    const errD4a = maxSplitStepDispersionError('D4', 0.2, tauD4)
    const errD4b = maxSplitStepDispersionError('D4', 0.1, tauD4)
    const slopeD4 = Math.log2(errD4a / errD4b)
    const errZ4a = maxSplitStepDispersionError('Z4', 0.2, tauZ4)
    const errZ4b = maxSplitStepDispersionError('Z4', 0.1, tauZ4)
    const slopeZ4 = Math.log2(errZ4a / errZ4b)

    assertClose(slopeD4, 4.0, 0.02, 'D4 split-step convergence slope')
    assertClose(slopeZ4, 2.0, 0.02, 'Z4 split-step convergence slope')

    // Verify asymptotic constants C_D = 1/5760 and C_Z = 1/32
    const cDEmpirical = maxSplitStepDispersionError('D4', 0.05, tauD4) / Math.pow(0.05, 4)
    const cZEmpirical = maxSplitStepDispersionError('Z4', 0.05, tauZ4) / Math.pow(0.05, 2)
    assertClose(cDEmpirical, 1 / 5760, 2e-6, 'D4 asymptotic constant C_D = 1/5760')
    assertClose(cZEmpirical, 1 / 32, 2e-4, 'Z4 asymptotic constant C_Z = 1/32')

    for (const eps of [1e-2, 1e-3, 1e-4, 1e-5]) {
      const akD4 = solveAkForTolerance('D4', eps, tauD4)
      const akZ4 = solveAkForTolerance('Z4', eps, tauZ4)
      // At fixed physical volume L^4 and momentum k:
      // N_Z4 = (k L / akZ4)^4, N_D4 = 2 * (k L / akD4)^4 (2x D4 packing density explicitly charged!)
      const siteRatio = 0.5 * Math.pow(akD4 / akZ4, 4)
      // Total stencil ops per step: 8 * N_Z4 vs 24 * N_D4 (3x D4 connectivity explicitly charged!)
      const stencilRatio = siteRatio / 3
      // Step count ratio: tau_D4 / tau_Z4 = (tauD4 * akD4) / (tauZ4 * akZ4)
      const stepRatio = (tauD4 * akD4) / (tauZ4 * akZ4)
      const spacetimeRatio = stencilRatio * stepRatio
      pdeRows.push({
        eps,
        akD4,
        akZ4,
        siteRatioZ4OverD4: siteRatio,
        stencilOpsRatioZ4OverD4: stencilRatio,
        stepRatioZ4OverD4: stepRatio,
        spacetimeOpsRatioZ4OverD4: spacetimeRatio,
      })
    }

    const r1e2 = pdeRows[0]!
    const r1e3 = pdeRows[1]!
    const r1e4 = pdeRows[2]!
    const r1e5 = pdeRows[3]!
    // Verify asymptotic O(eps^-1) scaling converging to exact 2.8125 / eps
    assert(
      r1e4.siteRatioZ4OverD4 / r1e3.siteRatioZ4OverD4 > 9.5 &&
        r1e4.siteRatioZ4OverD4 / r1e3.siteRatioZ4OverD4 < 11.5,
      `Nonlinear 1e-3->1e-4 decade ratio out of range: ${r1e4.siteRatioZ4OverD4 / r1e3.siteRatioZ4OverD4}`,
    )
    assertClose(r1e5.siteRatioZ4OverD4 / r1e4.siteRatioZ4OverD4, 10.0, 0.35, 'Asymptotic O(eps^-1) decade ratio 1e-4->1e-5')
    assertClose(r1e5.siteRatioZ4OverD4 / (2.8125 / 1e-5), 1.0, 0.03, 'Asymptotic 2.8125/eps at 1e-5')

    recordGate(
      'HOTQ-G2',
      'Tier A',
      'D4 Spherical 5-Design Split-Step PDE / Dirac Dispersion vs Hypercubic Z4',
      true,
      `slopes D4=${slopeD4.toFixed(3)} (C_D=${cDEmpirical.toExponential(4)}~1/5760) vs Z4=${slopeZ4.toFixed(3)} (C_Z=${cZEmpirical.toFixed(5)}~1/32); ` +
        `eps=1e-2: sites=${r1e2.siteRatioZ4OverD4.toFixed(1)}x, netStencil=${r1e2.stencilOpsRatioZ4OverD4.toFixed(1)}x, 5D=${r1e2.spacetimeOpsRatioZ4OverD4.toFixed(0)}x; ` +
        `eps=1e-3: sites=${r1e3.siteRatioZ4OverD4.toFixed(1)}x, netStencil=${r1e3.stencilOpsRatioZ4OverD4.toFixed(1)}x, steps=${r1e3.stepRatioZ4OverD4.toFixed(2)}x, 5D=${r1e3.spacetimeOpsRatioZ4OverD4.toFixed(0)}x; ` +
        `eps=1e-4: sites=${r1e4.siteRatioZ4OverD4.toFixed(1)}x, netStencil=${r1e4.stencilOpsRatioZ4OverD4.toFixed(1)}x, 5D=${r1e4.spacetimeOpsRatioZ4OverD4.toFixed(0)}x`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 3: Exact 27 x 27 Z[zeta_9] CCZ3, Ternary Toffoli (C2X3) & 4-T3 Relative-Phase RCCX3
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assert(verifyCCZ3ExactNinthField(), 'Exact BigInt Z[zeta_9] CCZ3 27-state identity failed')

    const { I3, H3, H3Dag, Z3 } = buildQutrit1Gates()
    const ccz3 = buildCCZ3Circuit(false)
    const targetCCZ3 = buildTargetCCZ3()
    const errCCZ3 = cmatFrobDiff(ccz3.mat, targetCCZ3)
    assert(errCCZ3 < 1e-13, `CCZ3 27x27 Frobenius error ${errCCZ3} >= 1e-13`)

    // Exact Ternary Toffoli C2X3 = (I x I x H3^dag) CCZ3 (I x I x H3)
    const h3Target = lift1On3Qutrits(H3, 2, I3)
    const h3DagTarget = lift1On3Qutrits(H3Dag, 2, I3)
    const c2x3Mat = cmatMul(cmatMul(h3DagTarget, ccz3.mat), h3Target)
    const targetC2X3 = buildTargetC2X3()
    const errC2X3 = cmatFrobDiff(c2x3Mat, targetC2X3)
    assert(errC2X3 < 1e-13, `C2X3 27x27 Frobenius error ${errC2X3} >= 1e-13`)

    // Exact 4-T3 Relative-Phase Ternary Toffoli RCCX3 = (I x I x H3^dag) RCCZ3 (I x I x H3)
    const rccz3 = buildRCCZ3Circuit()
    const rccx3Mat = cmatMul(cmatMul(h3DagTarget, rccz3.mat), h3Target)
    const targetRCCX3 = buildTargetRCCX3()
    const errRCCX3 = cmatFrobDiff(rccx3Mat, targetRCCX3)
    assert(errRCCX3 < 1e-13, `RCCX3 27x27 Frobenius error ${errRCCX3} >= 1e-13`)

    // Verify exact compute-uncompute phase cancellation:
    // RCCX3^dag (I x I x Z3) RCCX3 == C2X3^dag (I x I x Z3) C2X3
    const z3Target = lift1On3Qutrits(Z3, 2, I3)
    const pairExact = cmatMul(cmatMul(cmatDag(c2x3Mat), z3Target), c2x3Mat)
    const pairRel = cmatMul(cmatMul(cmatDag(rccx3Mat), z3Target), rccx3Mat)
    const errPair = cmatFrobDiff(pairExact, pairRel)
    assert(errPair < 1e-13, `RCCX3 compute-uncompute pair mismatch ${errPair}`)

    recordGate(
      'HOTQ-G3',
      'Tier A',
      'Exact 27x27 Z[zeta_9] CCZ3 (7 T3, 6 SUM3), C2X3 & Relative-Phase RCCX3 (4 T3, 4 SUM3)',
      true,
      `BigInt Z[zeta_9] 27/27 exact; ||CCZ3||_F=${errCCZ3.toExponential(2)} (7 T3, 6 SUM3, 0 anc); ` +
        `||C2X3||_F=${errC2X3.toExponential(2)}; ||RCCX3||_F=${errRCCX3.toExponential(2)} (4 T3, 4 SUM3, 42.9% T3 saving); ` +
        `compute-uncompute pair diff=${errPair.toExponential(2)}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 4: End-to-End Fault-Tolerant Spacetime Volume Calculator & Break-Even p3 / p2
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const epsL = 1e-6
    const p2 = 1e-3
    const pde1e3 = pdeRows[1]!

    // Three transparent workloads at eps_L = 10^-6, p_2 = 10^-3:
    // (a) QAE (eps=10^-4): M = 15,708 Grover iterates, 16-bit vs 11-qutrit comparator oracle
    //     Full compute+uncompute pair accounting: 15 binary Gidney temporary-AND pairs * 4 T = 60 T/iter
    //     vs 10 zero-ancilla ternary RCCX3 compute+uncompute pairs * 8 T3 = 80 T3/iter
    // (b) SU(3) Kogut-Susskind (24 color links, 100 Trotter steps):
    //     48 binary qubits (2/link) + 4-body plaquette penalty (360 T/step) vs 24 qutrits (120 T3/step)
    // (c) D4 4D Split-Step PDE (eps=10^-3, kL=8, T=10):
    //     Z4 needs log2(2812)=11.5 extra address qubits and 12.2x more time steps than D4!
    const d4Steps = 120
    const z4Steps = Math.round(d4Steps * pde1e3.stepRatioZ4OverD4)
    const workloads: readonly FtWorkload[] = [
      {
        name: 'QAE_1e-4',
        binaryLogicalQubits: 32,
        binaryTCount: 15_708 * 60,
        binaryDepthLayers: 15_708 * 24,
        qutritLogicalQutrits: 22,
        qutritT3Count: 15_708 * 80,
        qutritDepthLayers: 15_708 * 16,
      },
      {
        name: 'SU3_KogutSusskind_24L',
        binaryLogicalQubits: 56,
        binaryTCount: 100 * 360 * 24,
        binaryDepthLayers: 100 * 48,
        qutritLogicalQutrits: 28,
        qutritT3Count: 100 * 120 * 24,
        qutritDepthLayers: 100 * 24,
      },
      {
        name: 'PDE_4D_D4_vs_Z4_1e-3',
        binaryLogicalQubits: 44, // 4D address + spinor + ancilla for Z4 grid (~2812x more sites)
        binaryTCount: z4Steps * 480,
        binaryDepthLayers: z4Steps * 40,
        qutritLogicalQutrits: 24, // smaller D4 grid address register + 3-level native encoding
        qutritT3Count: d4Steps * 240,
        qutritDepthLayers: d4Steps * 28,
      },
    ]

    const summaries: string[] = []
    for (const w of workloads) {
      const bin = estimateBinaryStack(w, p2, epsL)
      const q1 = estimateQutritStack(w, p2 * 1.0, epsL)
      const q2 = estimateQutritStack(w, p2 * 2.0, epsL)
      const q3 = estimateQutritStack(w, p2 * 3.0, epsL)
      const breakEven = solveBreakEvenPenaltyRatio(w, p2, epsL)

      assert(q1.totalSpacetimeVolume < bin.totalSpacetimeVolume, `${w.name}: qutrit should beat binary at p3=p2`)
      assert(breakEven > 1.8, `${w.name}: expected break-even p3/p2 > 1.8, got ${breakEven}`)
      summaries.push(
        `${w.name}: bin(d=${bin.distance},r=${bin.distRounds},raw=${bin.rawMagicPerT.toFixed(1)},V=${bin.totalSpacetimeVolume.toExponential(2)}) vs ` +
          `qutrit[1x:${(bin.totalSpacetimeVolume / q1.totalSpacetimeVolume).toFixed(1)}x(d=${q1.distance},r=${q1.distRounds},raw=${q1.rawMagicPerT.toFixed(1)}), ` +
          `2x:${(bin.totalSpacetimeVolume / q2.totalSpacetimeVolume).toFixed(1)}x, ` +
          `3x:${(bin.totalSpacetimeVolume / q3.totalSpacetimeVolume).toFixed(1)}x, ` +
          `breakEven_p3/p2=${breakEven.toFixed(2)}x]`,
      )
    }

    recordGate(
      'HOTQ-G4',
      'Tier A',
      'End-to-End Fault-Tolerant Spacetime Volume & Physical Error Break-Even (p3/p2)',
      true,
      summaries.join(' | '),
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 5: Exact 216-Element Single-Qutrit Clifford Unitary 2-Design & Classical Shadows
  // -----------------------------------------------------------------------------------------------
  const cliffordGroup: CMat[] = []
  {
    const t0 = performance.now()
    const exactClifford = enumerateProjectiveClifford3()
    assert(exactClifford.length === 216, `Expected 216 projective Cliffords, got ${exactClifford.length}`)

    for (const entry of exactClifford) {
      const M = entry.mat
      const U = cmatZero(3)
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const z = nToComplex(M[i]![j]!)
          U.re[i * 3 + j] = z[0]
          U.im[i * 3 + j] = z[1]
        }
      }
      const errU = cmatFrobDiff(cmatMul(cmatDag(U), U), cmatId(3))
      assert(errU < 1e-13, `Clifford unitarity error ${errU}`)
      cliffordGroup.push(U)
    }

    // 1. Verify exact 2-design twirl E_{U in C1(3)}[U^{x2} O (U^dag)^{x2}] = T_Haar(O)
    const testOps: CMat[] = []
    {
      // |00><00|
      const o1 = cmatZero(9)
      o1.re[0] = 1
      testOps.push(o1)
      // |01><10|
      const o2 = cmatZero(9)
      o2.re[1 * 9 + 3] = 1
      testOps.push(o2)
      // Non-Hermitian |00><12| + i |21><02|
      const o3 = cmatZero(9)
      o3.re[0 * 9 + 5] = 1
      o3.im[7 * 9 + 2] = 1
      testOps.push(o3)
      // Entangled Bell projector (|00>+|11>+|22>)(<00|+<11|+<22|)/3
      const o4 = cmatZero(9)
      for (const a of [0, 4, 8]) {
        for (const b of [0, 4, 8]) o4.re[a * 9 + b] = 1 / 3
      }
      testOps.push(o4)
    }
    let maxTwirlErr = 0
    for (const O of testOps) {
      const diff = cmatFrobDiff(cliffordTwirl2(cliffordGroup, O), haarTwirl2Qutrit(O))
      if (diff > maxTwirlErr) maxTwirlErr = diff
    }
    assert(maxTwirlErr < 1e-13, `Clifford 2-design twirl error ${maxTwirlErr} >= 1e-13`)

    // 2. Verify exact classical-shadow unbiased state recovery M^-1(M(rho)) = rho
    const testStates: { readonly name: string; readonly rho: CMat }[] = []
    {
      const r0 = cmatZero(3)
      r0.re[0] = 1
      testStates.push({ name: '|0><0|', rho: r0 })

      const rPlus = cmatZero(3)
      for (let i = 0; i < 9; i++) rPlus.re[i] = 1 / 3
      testStates.push({ name: '|+3><+3|', rho: rPlus })

      const { T3 } = buildQutrit1Gates()
      const rMagic = cmatMul(cmatMul(T3, rPlus), cmatDag(T3))
      testStates.push({ name: '|M_T><M_T|', rho: rMagic })

      const rMix = cmatZero(3)
      rMix.re[0] = 1 / 3
      rMix.re[4] = 1 / 3
      rMix.re[8] = 1 / 3
      testStates.push({ name: 'I/3', rho: rMix })
    }
    let maxRecErr = 0
    for (const st of testStates) {
      const rec = shadowReconstruct(cliffordGroup, st.rho, 4)
      const err = cmatFrobDiff(rec, st.rho)
      if (err > maxRecErr) maxRecErr = err
    }
    assert(maxRecErr < 1e-13, `Shadow reconstruction error ${maxRecErr} >= 1e-13`)

    // 3. Verify exact shadow second moment & variance across all Gell-Mann + rank-1 projector observables
    const obsList = buildGellMannObservables()
    let maxVarOverTrSq = 0
    let maxM2OverTrSq = 0
    for (const st of testStates) {
      for (const ob of obsList) {
        const res = shadowSecondMomentAndVariance(cliffordGroup, st.rho, ob.mat)
        const [trueMean] = cmatTrace(cmatMul(st.rho, ob.mat))
        assertClose(res.mean, trueMean, 1e-12, `Shadow mean ${st.name}/${ob.name}`)
        const m2Ratio = res.secondMoment / res.trObsSq
        const varRatio = res.variance / res.trObsSq
        assert(m2Ratio <= 4.0 + 1e-12, `2-design bound violated: ${m2Ratio} > 4`)
        assert(varRatio <= 3.0 + 1e-12, `Shadow variance ratio ${varRatio} > 3`)
        if (m2Ratio > maxM2OverTrSq) maxM2OverTrSq = m2Ratio
        if (varRatio > maxVarOverTrSq) maxVarOverTrSq = varRatio
        if (st.name === 'I/3') {
          assertClose(m2Ratio, 4 / 3, 1e-12, `Max-mixed 2-design moment ${ob.name}`)
        }
      }
    }
    // Verify exact 4-MUB projector values on |0><0| and O0 = diag(2,-1,-1):
    // E[O_hat^2] = 16 = (8/3) Tr(O0^2), Var(O_hat) = 12 = 2 Tr(O0^2)
    // Note: Haar 3-design would give (4/5)(6 + 2*4) = 11.2 = (28/15) Tr(O0^2) != 16,
    // confirming C1(3) is an exact unitary 2-design and NOT a 3-design!
    const projRes = shadowSecondMomentAndVariance(
      cliffordGroup,
      testStates[0]!.rho,
      obsList[obsList.length - 1]!.mat,
    )
    assertClose(projRes.secondMoment, 16.0, 1e-12, 'C1(3) 4-MUB E[O_hat^2] = 16')
    assertClose(projRes.variance, 12.0, 1e-12, 'C1(3) 4-MUB Var(O_hat) = 12 = 2 Tr(O0^2)')
    const haar3DesignVal = (4 / 5) * (6 + 2 * 4) // 11.2
    assert(Math.abs(projRes.secondMoment - haar3DesignVal) > 4.0, 'C1(3) must be separated from Haar 3-design')

    recordGate(
      'HOTQ-G5',
      'Tier A',
      'Exact 216-Element Single-Qutrit Clifford Unitary 2-Design & Classical Shadows',
      true,
      `|C1(3)/U(1)|=216, maxTwirlErr=${maxTwirlErr.toExponential(2)}, maxShadowRecErr=${maxRecErr.toExponential(2)}, ` +
        `max(E[O^2]/Tr(O^2))=${maxM2OverTrSq.toFixed(4)} <= 4.0, max(Var/Tr(O^2))=${maxVarOverTrSq.toFixed(4)} <= 3.0; ` +
        `4-MUB O0=diag(2,-1,-1) gives E[O^2]=16.0 (vs Haar 3-design 11.2, confirming 2-design not 3-design), Var=12.0=2*Tr(O0^2)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 6: Live Perturbed-Computation Negative-Control Mutant Suite (8/8 Mutants Killed)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const { I3, H3, H3Dag, Z3 } = buildQutrit1Gates()
    const h3T = lift1On3Qutrits(H3, 2, I3)
    const h3DT = lift1On3Qutrits(H3Dag, 2, I3)
    const z3T = lift1On3Qutrits(Z3, 2, I3)

    const mutants: readonly MutantCase[] = [
      {
        id: 'HOTQ-M1',
        name: 'flip_last_T3_sign_in_CCZ3',
        description: 'Flipping T3(a+b) to T3^dag(a+b) breaks 27x27 CCZ3 Frobenius identity',
        run: () => {
          const broken = buildCCZ3Circuit(true)
          const err = cmatFrobDiff(broken.mat, buildTargetCCZ3())
          assertNumericMutantRejected(err, 0, 1e-6, 'HOTQ-M1')
        },
      },
      {
        id: 'HOTQ-M2',
        name: 'omit_H3_basis_change_in_C2X3',
        description: 'Omitting target H3 conjugation breaks ternary Toffoli C2X3 permutation',
        run: () => {
          const ccz3Only = buildCCZ3Circuit(false).mat
          const err = cmatFrobDiff(ccz3Only, buildTargetC2X3())
          assertNumericMutantRejected(err, 0, 1e-6, 'HOTQ-M2')
        },
      },
      {
        id: 'HOTQ-M3',
        name: 'unconjugate_RCCX3_uncompute_pair',
        description: 'Applying RCCX3 instead of RCCX3^dag on uncompute leaves uncanceled relative phase',
        run: () => {
          const rccx3 = cmatMul(cmatMul(h3DT, buildRCCZ3Circuit().mat), h3T)
          const c2x3 = cmatMul(cmatMul(h3DT, buildCCZ3Circuit(false).mat), h3T)
          const brokenPair = cmatMul(cmatMul(rccx3, z3T), rccx3)
          const exactPair = cmatMul(cmatMul(cmatDag(c2x3), z3T), c2x3)
          const err = cmatFrobDiff(brokenPair, exactPair)
          assertNumericMutantRejected(err, 0, 1e-6, 'HOTQ-M3')
        },
      },
      {
        id: 'HOTQ-M4',
        name: 'binary_qaoa_zero_penalty_leakage',
        description: 'Removing binary |11> penalty (lambda_pen=0) causes severe illegal-state leakage on K222',
        run: () => {
          const oct = BENCHMARK_GRAPHS[2]!
          const { validCuts, illegalCount } = buildBinaryCutsAndIllegal(oct)
          const res = evalBinaryPenaltyQaoa(oct, validCuts, illegalCount, 0.0, [0.9], [0.5])
          assertNumericMutantRejected(res.leakageProb, 0, 0.1, 'HOTQ-M4')
        },
      },
      {
        id: 'HOTQ-M5',
        name: 'replace_D4_with_Z4_restores_O_a2',
        description: 'Replacing D4 24-root stencil with Z4 8-vector stencil degrades split-step slope from 4 to 2',
        run: () => {
          const e1 = maxSplitStepDispersionError('Z4', 0.2, 0.5)
          const e2 = maxSplitStepDispersionError('Z4', 0.1, 0.5)
          const slope = Math.log2(e1 / e2)
          assertNumericMutantRejected(slope, 4.0, 0.5, 'HOTQ-M5')
        },
      },
      {
        id: 'HOTQ-M6',
        name: 'detune_D4_cfl_timestep_breaks_O_a4',
        description: 'Detuning D4 split-step tau from a/sqrt(2) to a/2 leaves uncanceled isotropic O(a^2) dispersion error',
        run: () => {
          const e1 = maxSplitStepDispersionError('D4', 0.2, 0.5)
          const e2 = maxSplitStepDispersionError('D4', 0.1, 0.5)
          const slope = Math.log2(e1 / e2)
          assertNumericMutantRejected(slope, 4.0, 0.5, 'HOTQ-M6')
        },
      },
      {
        id: 'HOTQ-M7',
        name: 'truncate_clifford_group_breaks_2design',
        description: 'Averaging over only half of C1(3) (108/216 elements) breaks the unitary 2-design twirl',
        run: () => {
          const half = cliffordGroup.slice(0, 108)
          const proj00 = cmatZero(9)
          proj00.re[0] = 1
          const err = cmatFrobDiff(cliffordTwirl2(half, proj00), haarTwirl2Qutrit(proj00))
          assertNumericMutantRejected(err, 0, 1e-2, 'HOTQ-M7')
        },
      },
      {
        id: 'HOTQ-M8',
        name: 'wrong_qubit_shadow_inverse_channel',
        description: 'Using qubit shadow inverse 3X - Tr(X)I instead of qutrit 4X - Tr(X)I biases state reconstruction',
        run: () => {
          const r0 = cmatZero(3)
          r0.re[0] = 1
          const bad = shadowReconstruct(cliffordGroup, r0, 3)
          const err = cmatFrobDiff(bad, r0)
          assertMutantRejected(() => err < 1e-6, 'HOTQ-M8')
        },
      },
    ]

    const suite = await runMutantSuite(mutants)
    for (const r of suite.results) {
      assert(r.killed, `Mutant ${r.id} (${r.name}) survived: ${r.reason}`)
    }
    recordGate(
      'HOTQ-G6',
      'Tier A',
      'Live Perturbed-Computation Negative-Control Mutant Suite',
      suite.survived === 0 && suite.killed === mutants.length,
      `${suite.killed}/${suite.total} live computational mutants killed (0 survived)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 7: Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean module at ${LEAN_PATH}`)
    const leanRaw = readFileSync(LEAN_PATH, 'utf8')
    const leanCode = stripLeanComments(leanRaw)

    assert(leanRaw.startsWith('module\n'), 'Lean module must begin with `module`')
    assert(leanCode.includes('@[expose] public section'), 'Missing `@[expose] public section`')
    assert(leanCode.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')

    const head60 = leanRaw.split('\n').slice(0, 60).join('\n')
    const scopeM = /(?:^|\n)Scope:\s*([^\n]+)/.exec(head60)
    const doesNotM = /(?:^|\n)Does not prove:\s*([^\n]+)/.exec(head60)
    assert(scopeM !== null && scopeM[1]!.trim().length >= 20, 'Lean Scope: >= 20 chars in first 60 lines')
    assert(
      doesNotM !== null && doesNotM[1]!.trim().length >= 20,
      'Lean Does not prove: >= 20 chars in first 60 lines',
    )

    const forbiddenTokens: readonly (readonly [string, RegExp])[] = [
      ['sorry', /\bsorry\b/],
      ['admit', /\badmit\b/],
      ['sorryAx', /\bsorryAx\b/],
      ['axiom', /\baxiom\b/],
      ['opaque', /\bopaque\b/],
      ['native_decide', /\bnative_decide\b/],
      ['open Classical', /\bopen\s+Classical\b/],
      ['classical', /(?:^|\n)[ \t]*classical\b/],
      ['lemma', /\blemma\b/],
      ['unsafe', /\bunsafe\b/],
      ['implemented_by', /\bimplemented_by\b/],
      ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenTokens) {
      assert(!re.test(leanCode), `Forbidden Lean construct found: ${label}`)
    }

    const expectedHeadlines: readonly string[] = [
      'thm_hotq_native_max3cut_hamiltonian_and_zero_leakage',
      'thm_hotq_d4_five_design_quartic_isotropy_and_pde_volume_dominance',
      'thm_hotq_exact_ccz3_seven_t3_and_relative_four_t3_identities',
      'thm_hotq_qutrit_two_design_shadow_channel_and_variance_bound',
    ]
    const publicThmRe = /^[ \t]*theorem[ \t]+([A-Za-z0-9_'.]+)/gm
    const foundPublic: string[] = []
    let tm: RegExpExecArray | null
    while ((tm = publicThmRe.exec(leanCode)) !== null) {
      foundPublic.push(tm[1]!)
    }
    assert(
      foundPublic.length === expectedHeadlines.length &&
        expectedHeadlines.every(h => foundPublic.includes(h)),
      `Headline theorem mismatch: expected [${expectedHeadlines.join(', ')}], found [${foundPublic.join(', ')}]`,
    )

    const privatePatterns: readonly RegExp[] = [
      /\/(Users|home)\/[A-Za-z0-9._-]+\//,
      /\bnote\/project\//,
      /\bbase\/crew\//,
      /\b[A-Za-z0-9_-]+\.worktree\//,
      /\blap[t]ops?\b/i,
    ]
    const scanPaths = [LEAN_PATH, VERIFIER_PATH]
    if (existsSync(NOTE_PATH)) scanPaths.push(NOTE_PATH)
    for (const sp of scanPaths) {
      const txt = readFileSync(sp, 'utf8')
      for (const re of privatePatterns) {
        if (sp === VERIFIER_PATH && txt.includes(re.source)) continue
        assert(!re.test(txt), `Private-path pattern ${re} matched in ${sp}`)
      }
    }

    const wallMs = performance.now() - START_MS
    const mem = process.memoryUsage()
    const rssMb = mem.rss / (1024 * 1024)
    const heapMb = mem.heapUsed / (1024 * 1024)
    assert(wallMs < MAX_WALL_MS, `Runtime ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
    assert(rssMb < MAX_RSS_MB, `RSS ${rssMb.toFixed(1)} MB exceeded ${MAX_RSS_MB} MB`)

    recordGate(
      'HOTQ-G7',
      'Tier A',
      'Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets',
      true,
      `4/4 thm_hotq_* headlines, 0 forbidden Lean constructs, Scope+DoesNotProve valid, 0 private-path hits, wall=${wallMs.toFixed(1)}ms, rss=${rssMb.toFixed(1)}MB`,
      t0,
    )

    const metrics = {
      rssMb: Number(rssMb.toFixed(2)),
      heapMb: Number(heapMb.toFixed(2)),
      ms: Number(wallMs.toFixed(2)),
    }
    console.log(`\nSUMMARY: ${GATES.filter(g => g.passed).length}/${GATES.length} GATES PASSED`)
    console.log(`${METRICS_PREFIX}${JSON.stringify(metrics)}`)
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err))
  process.exit(1)
})
