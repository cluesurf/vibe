// =================================================================================================
// EXACT Z[zeta_9][1/3] PU(3) O(log(1/eps)) GATE SYNTHESIS & CONSTANT-WEIGHT O(1) 4D qLDPC
// HOMOLOGICAL BRIDGE LATTICE SURGERY VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 10 s), fail-closed (7/7 gates + 10/10 per-equation live negative-control mutants).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildBulk24CodeSpec, sympDotGF3 } from '../../code/hardware/hyperbolic-qutrit-compiler'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 512
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ExactSU3SynthesisAndQLDPCSurgery.lean')
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/su3-synthesis-qldpc-surgery-rust/src/main.rs',
)
const RUST_RESULTS_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/su3-synthesis-qldpc-surgery-rust/results-full.json',
)
const NOTE_PATH = resolve(REPO_ROOT, 'note/exact-su3-synthesis-and-qldpc-surgery.md')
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
// Independent Exact BigInt Z[zeta_9] & Mat3[1/chi] Engine
// =================================================================================================

type Z9 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type Z9Mat = readonly [readonly [Z9, Z9, Z9], readonly [Z9, Z9, Z9], readonly [Z9, Z9, Z9]]

const Z9_ZERO: Z9 = [0n, 0n, 0n, 0n, 0n, 0n]
const Z9_ONE: Z9 = [1n, 0n, 0n, 0n, 0n, 0n]
const Z9_ZETA9: Z9 = [0n, 1n, 0n, 0n, 0n, 0n]
const Z9_OMEGA: Z9 = [0n, 0n, 0n, 1n, 0n, 0n]
const Z9_OMEGA2: Z9 = [-1n, 0n, 0n, -1n, 0n, 0n]
const Z9_CHI: Z9 = [1n, -1n, 0n, 0n, 0n, 0n]
const Z9_THREE_DIV_CHI: Z9 = [2n, 2n, 2n, 1n, 1n, 1n]
const Z9_H3_UNIT: Z9 = [-1n, 1n, -1n, -1n, 2n, -2n]

function z9Of(k: bigint): Z9 {
  return [k, 0n, 0n, 0n, 0n, 0n]
}

function z9Eq(a: Z9, b: Z9): boolean {
  return (
    a[0] === b[0] &&
    a[1] === b[1] &&
    a[2] === b[2] &&
    a[3] === b[3] &&
    a[4] === b[4] &&
    a[5] === b[5]
  )
}

function z9Add(a: Z9, b: Z9): Z9 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}

function z9Sub(a: Z9, b: Z9): Z9 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4], a[5] - b[5]]
}

function z9Neg(a: Z9): Z9 {
  return [-a[0], -a[1], -a[2], -a[3], -a[4], -a[5]]
}

function z9Mul(a: Z9, b: Z9): Z9 {
  const p0 = a[0] * b[0]
  const p1 = a[0] * b[1] + a[1] * b[0]
  const p2 = a[0] * b[2] + a[1] * b[1] + a[2] * b[0]
  const p3 = a[0] * b[3] + a[1] * b[2] + a[2] * b[1] + a[3] * b[0]
  const p4 = a[0] * b[4] + a[1] * b[3] + a[2] * b[2] + a[3] * b[1] + a[4] * b[0]
  const p5 = a[0] * b[5] + a[1] * b[4] + a[2] * b[3] + a[3] * b[2] + a[4] * b[1] + a[5] * b[0]
  const p6 = a[1] * b[5] + a[2] * b[4] + a[3] * b[3] + a[4] * b[2] + a[5] * b[1]
  const p7 = a[2] * b[5] + a[3] * b[4] + a[4] * b[3] + a[5] * b[2]
  const p8 = a[3] * b[5] + a[4] * b[4] + a[5] * b[3]
  const p9 = a[4] * b[5] + a[5] * b[4]
  const p10 = a[5] * b[5]
  return [p0 - p6 + p9, p1 - p7 + p10, p2 - p8, p3 - p6, p4 - p7, p5 - p8]
}

function z9Conj(a: Z9): Z9 {
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

function z9Pow(x: Z9, e: number): Z9 {
  let acc = Z9_ONE
  for (let i = 0; i < e; i++) acc = z9Mul(acc, x)
  return acc
}

function z9ChiSum(x: Z9): bigint {
  return x[0] + x[1] + x[2] + x[3] + x[4] + x[5]
}

function z9IsDivChi(x: Z9): boolean {
  const r = z9ChiSum(x) % 3n
  return r === 0n
}

function z9DivChi(x: Z9): Z9 {
  const s = z9ChiSum(x)
  const m = (s - ((s % 3n) + 3n) % 3n) / 3n
  return [x[0] - m, x[0] + x[1] - m, x[0] + x[1] + x[2] - m, m - x[4] - x[5], m - x[5], m]
}

interface ChiMat3 {
  readonly m: Z9Mat
  readonly s: number
}

function mat3Normalize(m: Z9Mat, s: number): ChiMat3 {
  let curM = m
  let curS = s
  while (curS > 0) {
    let allDiv = true
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (!z9IsDivChi(curM[i]![j]!)) allDiv = false
      }
    }
    if (!allDiv) break
    curM = [
      [z9DivChi(curM[0][0]), z9DivChi(curM[0][1]), z9DivChi(curM[0][2])],
      [z9DivChi(curM[1][0]), z9DivChi(curM[1][1]), z9DivChi(curM[1][2])],
      [z9DivChi(curM[2][0]), z9DivChi(curM[2][1]), z9DivChi(curM[2][2])],
    ]
    curS--
  }
  return { m: curM, s: curS }
}

const MAT_ID: ChiMat3 = {
  m: [
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_ONE, Z9_ZERO],
    [Z9_ZERO, Z9_ZERO, Z9_ONE],
  ],
  s: 0,
}

const MAT_X: ChiMat3 = {
  m: [
    [Z9_ZERO, Z9_ZERO, Z9_ONE],
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_ONE, Z9_ZERO],
  ],
  s: 0,
}

const MAT_Z: ChiMat3 = {
  m: [
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_OMEGA, Z9_ZERO],
    [Z9_ZERO, Z9_ZERO, Z9_OMEGA2],
  ],
  s: 0,
}

const MAT_S: ChiMat3 = {
  m: [
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_ONE, Z9_ZERO],
    [Z9_ZERO, Z9_ZERO, Z9_OMEGA],
  ],
  s: 0,
}

const MAT_T: ChiMat3 = {
  m: [
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_ZETA9, Z9_ZERO],
    [Z9_ZERO, Z9_ZERO, z9Conj(Z9_ZETA9)],
  ],
  s: 0,
}

const MAT_TA: ChiMat3 = {
  m: [
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_ONE, Z9_ZERO],
    [Z9_ZERO, Z9_ZERO, Z9_ZETA9],
  ],
  s: 0,
}

const MAT_SWAP12: ChiMat3 = {
  m: [
    [Z9_ONE, Z9_ZERO, Z9_ZERO],
    [Z9_ZERO, Z9_ZERO, Z9_ONE],
    [Z9_ZERO, Z9_ONE, Z9_ZERO],
  ],
  s: 0,
}

const MAT_H: ChiMat3 = (() => {
  const c = Z9_H3_UNIT
  const cw = z9Mul(c, Z9_OMEGA)
  const cw2 = z9Mul(c, Z9_OMEGA2)
  return mat3Normalize(
    [
      [c, c, c],
      [c, cw, cw2],
      [c, cw2, cw],
    ],
    3,
  )
})()

function chiMatMul(a: ChiMat3, b: ChiMat3): ChiMat3 {
  const rows: Z9[][] = []
  for (let i = 0; i < 3; i++) {
    const row: Z9[] = []
    for (let j = 0; j < 3; j++) {
      let acc = Z9_ZERO
      for (let k = 0; k < 3; k++) {
        acc = z9Add(acc, z9Mul(a.m[i]![k]!, b.m[k]![j]!))
      }
      row.push(acc)
    }
    rows.push(row)
  }
  return mat3Normalize(
    [
      [rows[0]![0]!, rows[0]![1]!, rows[0]![2]!],
      [rows[1]![0]!, rows[1]![1]!, rows[1]![2]!],
      [rows[2]![0]!, rows[2]![1]!, rows[2]![2]!],
    ],
    a.s + b.s,
  )
}

function chiMatDag(a: ChiMat3): ChiMat3 {
  const zPow = z9Pow(Z9_ZETA9, a.s % 9)
  const phase = a.s % 2 === 1 ? z9Neg(zPow) : zPow
  const rows: Z9[][] = []
  for (let i = 0; i < 3; i++) {
    const row: Z9[] = []
    for (let j = 0; j < 3; j++) {
      row.push(z9Mul(z9Conj(a.m[j]![i]!), phase))
    }
    rows.push(row)
  }
  return mat3Normalize(
    [
      [rows[0]![0]!, rows[0]![1]!, rows[0]![2]!],
      [rows[1]![0]!, rows[1]![1]!, rows[1]![2]!],
      [rows[2]![0]!, rows[2]![1]!, rows[2]![2]!],
    ],
    a.s,
  )
}

function chiMatSameProjective(a: ChiMat3, b: ChiMat3): boolean {
  const d = chiMatMul(chiMatDag(a), b)
  if (d.s !== 0) return false
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i !== j && !z9Eq(d.m[i]![j]!, Z9_ZERO)) return false
    }
  }
  const p = d.m[0][0]
  return z9Eq(d.m[1][1], p) && z9Eq(d.m[2][2], p) && z9Eq(z9Mul(p, z9Conj(p)), Z9_ONE)
}

function chiMatIsUnitary(a: ChiMat3): boolean {
  const p = chiMatMul(chiMatDag(a), a)
  if (p.s !== 0) return false
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (!z9Eq(p.m[i]![j]!, i === j ? Z9_ONE : Z9_ZERO)) return false
    }
  }
  return true
}

function buildHouseholder(v: readonly [Z9, Z9, Z9], nrm: Z9, lam: Z9): ChiMat3 {
  const entry = (i: number, j: number): Z9 => {
    const term = z9Mul(lam, z9Mul(v[i]!, z9Conj(v[j]!)))
    return i === j ? z9Sub(nrm, term) : z9Neg(term)
  }
  return {
    m: [
      [entry(0, 0), entry(0, 1), entry(0, 2)],
      [entry(1, 0), entry(1, 1), entry(1, 2)],
      [entry(2, 0), entry(2, 1), entry(2, 2)],
    ],
    s: 0,
  }
}

// =================================================================================================
// Independent GF(3) CKBB Homological Bridge Checker (for live cross-check + mutants)
// =================================================================================================

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

function gf3RankDense(rows: readonly (readonly number[])[], nCols: number): number {
  const mat = rows.map(r => r.map(mod3))
  let rk = 0
  for (let col = 0; col < nCols && rk < mat.length; col++) {
    let piv = -1
    for (let r = rk; r < mat.length; r++) {
      if (mat[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    const tmp = mat[rk]!
    mat[rk] = mat[piv]!
    mat[piv] = tmp
    const pRow = mat[rk]!
    if (pRow[col]! === 2) {
      for (let j = col; j < nCols; j++) pRow[j] = (2 * pRow[j]!) % 3
    }
    for (let r = rk + 1; r < mat.length; r++) {
      const f = mat[r]![col]!
      if (f === 0) continue
      const row = mat[r]!
      for (let j = col; j < nCols; j++) row[j] = mod3(row[j]! - f * pRow[j]!)
    }
    rk++
  }
  return rk
}

interface ToyCkbbOptions {
  readonly omitZ0Ext?: boolean
  readonly corruptPathSign?: boolean
  readonly omitLinkRow?: boolean
  readonly omitSpecExt?: boolean
}

function buildToyCkbbWitness(opts: ToyCkbbOptions = {}): {
  readonly nTotal: number
  readonly commDefects: number
  readonly bridgeSumMatchesM: boolean
  readonly bridgeAncillaZero: boolean
  readonly kMerged: number
  readonly specCommDefects: number
  readonly maxHxWt: number
  readonly maxHzWt: number
} {
  // Two disjoint [[4, 2, 2]]_3 blocks (n = 8, k = 4):
  // Block A (0..3): HX0=[1,2,1,2], HZ0=[1,1,1,1]; M_A = [1,2,0,0]
  // Block B (4..7): HX1=[1,2,1,2], HZ1=[1,1,1,1]; M_B = [1,2,0,0]
  // Measure joint M = M_A + M_B (w = 4 sites: 0,1,4,5 with coeffs 1,2,1,2).
  // B has 2 data rows ([1,2,0,0], [0,0,1,2]) + 1 link row ([1,0,2,0]) unless omitted!
  const n = 8
  const hxOrig: number[][] = [
    [1, 2, 1, 2, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 1, 2],
  ]
  const hzOrig: number[][] = [
    [1, 1, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 1, 1, 1],
  ]
  const vSites: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [4, 1],
    [5, 2],
  ]
  const w = vSites.length
  const bRows: number[][] = [
    [1, 2, 0, 0],
    [0, 0, 1, 2],
  ]
  if (!opts.omitLinkRow) {
    bRows.push([1, 0, 2, 0])
  }
  const mB = bRows.length
  const L = 2
  const nAc = L * mB
  const nAv = (L - 1) * w
  const nTotal = n + nAc + nAv
  const acIdx = (t: number, r: number): number => n + t * mB + r
  const avIdx = (e: number, vi: number): number => n + nAc + e * w + vi
  const pSign = opts.corruptPathSign ? 1 : 2

  const hxM: number[][] = hxOrig.map(r => [...r, ...new Array<number>(nAc + nAv).fill(0)])
  const bridgeStart = hxM.length
  for (let t = 0; t < L; t++) {
    for (let vi = 0; vi < w; vi++) {
      const row = new Array<number>(nTotal).fill(0)
      if (t === 0) {
        row[vSites[vi]![0]!] = vSites[vi]![1]!
      }
      for (let r = 0; r < mB; r++) {
        row[acIdx(t, r)] = bRows[r]![vi]!
      }
      if (t === 0) row[avIdx(0, vi)] = 1
      if (t === 1) row[avIdx(0, vi)] = pSign
      hxM.push(row)
    }
  }

  const hzM: number[][] = []
  for (let r = 0; r < 2; r++) {
    const row = [...hzOrig[r]!, ...new Array<number>(nAc + nAv).fill(0)]
    if (!opts.omitZ0Ext) {
      row[acIdx(0, r)] = 2
    }
    hzM.push(row)
  }
  for (let r = 0; r < mB; r++) {
    const row = new Array<number>(nTotal).fill(0)
    row[acIdx(0, r)] = 1
    row[acIdx(1, r)] = pSign
    for (let vi = 0; vi < w; vi++) {
      row[avIdx(0, vi)] = (2 * bRows[r]![vi]!) % 3
    }
    hzM.push(row)
  }

  let commDefects = 0
  for (const xr of hxM) {
    for (const zr of hzM) {
      let s = 0
      for (let c = 0; c < nTotal; c++) s += xr[c]! * zr[c]!
      if (s % 3 !== 0) commDefects++
    }
  }

  const sumB = new Array<number>(nTotal).fill(0)
  for (let i = bridgeStart; i < hxM.length; i++) {
    for (let c = 0; c < nTotal; c++) sumB[c] = (sumB[c]! + hxM[i]![c]!) % 3
  }
  const expectedM = [1, 2, 0, 0, 1, 2, 0, 0]
  const bridgeSumMatchesM = expectedM.every((v, q) => sumB[q] === v)
  const bridgeAncillaZero = sumB.slice(n).every(v => v === 0)

  const rkX = gf3RankDense(hxM, nTotal)
  const rkZ = gf3RankDense(hzM, nTotal)
  const kMerged = nTotal - rkX - rkZ

  // Spectator Z_spec on Block A: [1, 1, 2, 2, 0, 0, 0, 0] extended with u = [2, 0, 0] on A_C[0]
  const spec = new Array<number>(nTotal).fill(0)
  spec[0] = 1
  spec[1] = 1
  spec[2] = 2
  spec[3] = 2
  if (!opts.omitSpecExt) {
    spec[acIdx(0, 0)] = 2
  }
  let specCommDefects = 0
  for (const xr of hxM) {
    let s = 0
    for (let c = 0; c < nTotal; c++) s += xr[c]! * spec[c]!
    if (s % 3 !== 0) specCommDefects++
  }

  const rowWt = (r: readonly number[]): number => r.filter(x => x % 3 !== 0).length
  const maxHxWt = Math.max(...hxM.map(rowWt))
  const maxHzWt = Math.max(...hzM.map(rowWt))

  return {
    nTotal,
    commDefects,
    bridgeSumMatchesM,
    bridgeAncillaZero,
    kMerged,
    specCommDefects,
    maxHxWt,
    maxHzWt,
  }
}

// =================================================================================================
// Rust Results JSON Schema Types
// =================================================================================================

interface SweepEntry {
  readonly eps_target: number
  readonly log3_inv_eps: number
  readonly rz_pi7_t3_count: number
  readonly rz_pi7_projective_err: number
  readonly rz_pi7_exact_bigint_unitary: boolean
  readonly cartan_rz_t3_count: number
  readonly cartan_rz_projective_err: number
  readonly cartan_rz_exact_bigint_unitary: boolean
  readonly arbitrary_su3_t3_count: number
  readonly arbitrary_su3_projective_err: number
  readonly arbitrary_su3_exact_bigint_unitary: boolean
  readonly binary_ross_selinger_3log2: number
  readonly binary_solovay_kitaev_ref: number
}

interface DavisSurgeryCase {
  readonly label: string
  readonly n_data: number
  readonly k_before: number
  readonly target_weight: number
  readonly layers_l: number
  readonly n_ancilla: number
  readonly n_total: number
  readonly m_b_rows: number
  readonly link_rows_added: number
  readonly loop_checks_added: number
  readonly max_hx_before: number
  readonly max_hz_before: number
  readonly max_hx_after: number
  readonly max_hz_after: number
  readonly max_bridge_x_weight: number
  readonly max_bridge_z_weight: number
  readonly max_loop_z_weight: number
  readonly commutation_defects: number
  readonly bridge_sum_exact_match: boolean
  readonly k_after: number
  readonly spectators_tested: number
  readonly spectators_undisturbed: number
  readonly merged_dual_valid: boolean
  readonly distance_proven_lower: number
  readonly distance_preserved: boolean
}

interface RustResults {
  readonly total_elapsed_ms: number
  readonly exact_lde_synthesis: {
    readonly tested_words: number
    readonly recovered_exact: number
    readonly failures: number
    readonly max_input_lde: number
    readonly max_output_t3: number
    readonly avg_input_t3: number
    readonly avg_output_t3: number
    readonly total_strict_drops: number
    readonly total_steps: number
  }
  readonly approximate_su3_synthesis: {
    readonly rz_pi7_fit: { readonly slope_c: number; readonly intercept_b: number; readonly r2: number }
    readonly cartan_rz_fit: { readonly slope_c: number; readonly intercept_b: number; readonly r2: number }
    readonly arbitrary_su3_fit: { readonly slope_c: number; readonly intercept_b: number; readonly r2: number }
    readonly sweep: readonly SweepEntry[]
  }
  readonly ckbb_davis_720_176_6_surgery: {
    readonly cases: readonly DavisSurgeryCase[]
  }
  readonly noncss_24_1_8_bridge_surgery: {
    readonly n_data: number
    readonly k_before: number
    readonly single_block_min_logical_wt: number
    readonly target_weight: number
    readonly layers_l: number
    readonly n_ancilla: number
    readonly n_total: number
    readonly max_orig_stab_weight_before: number
    readonly max_orig_stab_weight_after: number
    readonly max_orig_weight_delta: number
    readonly max_bridge_x_weight: number
    readonly max_bridge_z_weight: number
    readonly max_loop_z_weight: number
    readonly symplectic_defects: number
    readonly bridge_sum_exact_match: boolean
    readonly k_after: number
    readonly merged_dual_valid: boolean
  }
}

function olsLinearFit(xs: readonly number[], ys: readonly number[]): { slope: number; intercept: number; r2: number } {
  const n = xs.length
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
  const r2 = syy > 1e-18 ? (sxy * sxy) / (sxx * syy) : 1
  return { slope, intercept, r2 }
}

function evalTwoLevelRZExactFloat(alpha: number, beta2: number): { diagErr: number; offDiagMax: number; targetPhi: number } {
  const c = Math.cos(alpha)
  const s = Math.sin(alpha)
  const sq3 = Math.sqrt(3)
  // A = c^2 + w^2 s^2 = (1 - 1.5 s^2) - i*(sqrt(3)/2 s^2)
  const ar = 1 - 1.5 * s * s
  const ai = -0.5 * sq3 * s * s
  const psi = Math.atan2(ai, ar)
  // B = (1 - w^2) c s = (1.5 c s) + i*(sqrt(3)/2 c s)
  const br = 1.5 * c * s
  const bi = 0.5 * sq3 * c * s
  // M(alpha, 0) = [[A, B], [-B*, A*]]
  // M(alpha, beta2) = [[A, B e^{-i*beta2}], [-B* e^{i*beta2}, A*]]
  const cb = Math.cos(beta2)
  const sb = Math.sin(beta2)
  // e^{-i*beta2} = (cb, -sb)
  const b2r = br * cb + bi * sb
  const b2i = bi * cb - br * sb
  // Product P = M(alpha, 0) * M(alpha, beta2):
  // P00 = A*A + B * (-B* e^{i*beta2}) = A^2 - |B|^2 e^{i*beta2}
  const bAbs2 = br * br + bi * bi
  const p00r = ar * ar - ai * ai - bAbs2 * cb
  const p00i = 2 * ar * ai - bAbs2 * sb
  // P01 = A * (B e^{-i*beta2}) + B * A*
  const p01r = ar * b2r - ai * b2i + (br * ar + bi * ai)
  const p01i = ar * b2i + ai * b2r + (bi * ar - br * ai)
  const targetPhi = 2 * psi
  const diagErr = Math.hypot(p00r - Math.cos(targetPhi), p00i - Math.sin(targetPhi))
  const offDiagMax = Math.hypot(p01r, p01i)
  return { diagErr, offDiagMax, targetPhi }
}

async function main(): Promise<void> {
  console.log('================================================================================')
  console.log('EXACT Z[zeta_9][1/3] PU(3) SYNTHESIS & CONSTANT-WEIGHT O(1) 4D qLDPC SURGERY')
  console.log('================================================================================')

  assert(existsSync(RUST_RESULTS_PATH), `Missing Rust benchmark results: ${RUST_RESULTS_PATH}`)
  const results = JSON.parse(readFileSync(RUST_RESULTS_PATH, 'utf8')) as RustResults

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G1 (Tier A): Independent BigInt Z[zeta_9] Ramification, T_a & Householder Algebra
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    let normProd = Z9_ONE
    for (const k of [1, 2, 4, 5, 7, 8]) {
      normProd = z9Mul(normProd, z9Sub(Z9_ONE, z9Pow(Z9_ZETA9, k)))
    }
    assert(z9Eq(normProd, z9Of(3n)), 'N(1 - zeta_9) == 3')
    assert(z9Eq(z9Mul(Z9_CHI, Z9_THREE_DIV_CHI), z9Of(3n)), 'chi * (3/chi) == 3')

    const alpha = z9Add(Z9_ZETA9, z9Conj(Z9_ZETA9))
    const cubic = z9Add(z9Sub(z9Pow(alpha, 3), z9Mul(z9Of(3n), alpha)), Z9_ONE)
    assert(z9Eq(cubic, Z9_ZERO), 'alpha^3 - 3*alpha + 1 == 0')
    assert(z9Eq(z9Mul(Z9_CHI, z9Conj(Z9_CHI)), z9Sub(z9Of(2n), alpha)), '|chi|^2 == 2 - alpha')

    assert(chiMatIsUnitary(MAT_H) && chiMatIsUnitary(MAT_T) && chiMatIsUnitary(MAT_TA), 'Exact BigInt unitarity')
    const ta3 = chiMatMul(chiMatMul(MAT_TA, MAT_TA), MAT_TA)
    assert(chiMatSameProjective(ta3, MAT_S), 'T_a^3 == S_3')
    const t3FromTa = chiMatMul(chiMatMul(chiMatMul(MAT_SWAP12, MAT_TA), MAT_SWAP12), chiMatDag(MAT_TA))
    assert(chiMatSameProjective(t3FromTa, MAT_T), 'T_3 == (P12 T_a P12) T_a^dag')

    const hth = chiMatMul(chiMatMul(MAT_H, MAT_T), MAT_H)
    assert(hth.s === 4, `Expected lde_chi(H_3 T_3 H_3) == 4, got ${hth.s}`)
    const hdHth = chiMatMul(chiMatDag(MAT_H), hth)
    assert(hdHth.s === 3, `Expected lde_chi(H_3^dag H_3 T_3 H_3) == 3, got ${hdHth.s}`)

    // Exact BigInt order-3 Householder reflection unitarity on nontrivial unit vector H_3 |0>
    const lam = z9Sub(Z9_ONE, Z9_OMEGA)
    const vH: readonly [Z9, Z9, Z9] = [Z9_H3_UNIT, Z9_H3_UNIT, Z9_H3_UNIT]
    const nrmH = z9Add(z9Add(z9Mul(vH[0], z9Conj(vH[0])), z9Mul(vH[1], z9Conj(vH[1]))), z9Mul(vH[2], z9Conj(vH[2])))
    const rH = buildHouseholder(vH, nrmH, lam)
    const rHProd = chiMatMul(chiMatDag(rH), rH)
    const nrmH2 = z9Mul(nrmH, nrmH)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        assert(z9Eq(rHProd.m[i]![j]!, i === j ? nrmH2 : Z9_ZERO), `Householder R^dag R == nrm^2 I (${i},${j})`)
      }
    }

    // Verify exact 2-level R_Z identity M(alpha, 0) * M(alpha, 2*psi + pi) = diag(e^{2i*psi}, e^{-2i*psi})
    let maxRzErr = 0
    for (let k = 1; k <= 20; k++) {
      const alphaAng = (k * Math.PI) / 42
      const s = Math.sin(alphaAng)
      const psi = Math.atan2(-0.5 * Math.sqrt(3) * s * s, 1 - 1.5 * s * s)
      const chk = evalTwoLevelRZExactFloat(alphaAng, 2 * psi + Math.PI)
      assert(chk.diagErr < 1e-14 && chk.offDiagMax < 1e-14, `2-level R_Z identity failed at k=${k}`)
      maxRzErr = Math.max(maxRzErr, chk.diagErr, chk.offDiagMax)
    }

    recordGate(
      'ESSQ-G1',
      'Tier A',
      'Independent BigInt Z[zeta_9] Ramification, T_a Algebra & Householder R_Z Identity',
      true,
      `N(chi)=3, chi*(3/chi)=3, alpha^3-3alpha+1=0, T_a^3=S_3, lde(H T_3 H)=4->3, Householder exact BigInt unitary, 20/20 R_Z identities maxErr=${maxRzErr.toExponential(1)}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G2 (Tier A): Exact lde_chi Synthesis Engine (520/520 Rust + 15/15 Independent TS)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const ex = results.exact_lde_synthesis
    assert(ex.tested_words >= 500, `Expected >= 500 exact words, got ${ex.tested_words}`)
    assert(ex.recovered_exact === ex.tested_words && ex.failures === 0, 'All exact lde words recovered')
    assert(ex.max_input_lde >= 15 && ex.total_strict_drops > 0, 'Nontrivial lde depth & strict drops')

    // Live independent BigInt TS lde_chi descent on 15 deterministic exact Clifford_3 + T_3 words
    const layers27: ChiMat3[] = []
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        for (const tc of [0, 1, -1]) {
          let m = MAT_H
          for (let i = 0; i < a; i++) m = chiMatMul(m, MAT_Z)
          for (let i = 0; i < b; i++) m = chiMatMul(m, MAT_S)
          if (tc === 1) m = chiMatMul(m, MAT_T)
          else if (tc === -1) m = chiMatMul(m, chiMatDag(MAT_T))
          layers27.push(m)
        }
      }
    }
    const genPool: readonly ChiMat3[] = [MAT_H, MAT_S, MAT_Z, MAT_X, MAT_T, chiMatDag(MAT_T)]
    let tsExactOk = 0
    for (let wi = 0; wi < 15; wi++) {
      let target = MAT_ID
      const depth = 3 + (wi % 5)
      for (let step = 0; step < depth; step++) {
        const g1 = genPool[(wi * 7 + step * 3) % 4]!
        const g2 = (wi + step) % 2 === 0 ? MAT_T : chiMatDag(MAT_T)
        target = chiMatMul(target, chiMatMul(g1, chiMatMul(MAT_H, g2)))
      }
      assert(chiMatIsUnitary(target), `TS exact target ${wi} unitary`)
      let cur = target
      let leftProd = MAT_ID
      let guard = 0
      while (cur.s > 0 && guard < 40) {
        guard++
        let bestS = cur.s
        let bestL: ChiMat3 | null = null
        let bestNext: ChiMat3 | null = null
        for (const l of layers27) {
          const nxt = chiMatMul(l, cur)
          if (nxt.s < bestS) {
            bestS = nxt.s
            bestL = l
            bestNext = nxt
          }
        }
        assert(bestL !== null && bestNext !== null, `TS lde descent stalled on word ${wi} at s=${cur.s}`)
        leftProd = chiMatMul(bestL, leftProd)
        cur = bestNext
      }
      assert(cur.s === 0, `TS lde descent did not reach s=0 on word ${wi}`)
      const recon = chiMatMul(chiMatDag(leftProd), cur)
      assert(chiMatSameProjective(recon, target), `TS exact reconstruction mismatch on word ${wi}`)
      tsExactOk++
    }

    recordGate(
      'ESSQ-G2',
      'Tier A',
      'Exact Z[zeta_9][1/chi] lde_chi Gate Synthesis Engine',
      true,
      `Rust=${ex.recovered_exact}/${ex.tested_words} exact (0 errors, max_lde=${ex.max_input_lde}, avg_T: ${ex.avg_input_t3.toFixed(2)}->${ex.avg_output_t3.toFixed(2)}); independent BigInt TS=${tsExactOk}/15 exact`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G3 (Tier A): O(log_3(1/eps)) Approximate R_Z & Arbitrary SU(3) Scaling (1e-2..1e-6)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const approx = results.approximate_su3_synthesis
    assert(approx.sweep.length === 5, `Expected 5 eps targets (1e-2..1e-6), got ${approx.sweep.length}`)
    const expectedEps = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6]
    for (let i = 0; i < 5; i++) {
      const row = approx.sweep[i]!
      assertClose(row.eps_target, expectedEps[i]!, expectedEps[i]! * 1e-6, `eps[${i}]`)
      assert(
        row.rz_pi7_projective_err < row.eps_target && row.rz_pi7_exact_bigint_unitary,
        `R_Z(pi/7) failed precision/unitarity at eps=${row.eps_target}`,
      )
      assert(
        row.cartan_rz_projective_err < row.eps_target && row.cartan_rz_exact_bigint_unitary,
        `Cartan R_Z failed precision/unitarity at eps=${row.eps_target}`,
      )
      assert(
        row.arbitrary_su3_projective_err < row.eps_target && row.arbitrary_su3_exact_bigint_unitary,
        `Arbitrary SU(3) failed precision/unitarity at eps=${row.eps_target}`,
      )
    }

    const xs = approx.sweep.map(r => Math.log(1 / r.eps_target) / Math.log(3))
    const fitPi7 = olsLinearFit(xs, approx.sweep.map(r => r.rz_pi7_t3_count))
    const fitCartan = olsLinearFit(xs, approx.sweep.map(r => r.cartan_rz_t3_count))
    const fitSu3 = olsLinearFit(xs, approx.sweep.map(r => r.arbitrary_su3_t3_count))

    assertClose(fitPi7.slope, approx.rz_pi7_fit.slope_c, 1e-2, 'OLS slope R_Z(pi/7)')
    assertClose(fitCartan.slope, approx.cartan_rz_fit.slope_c, 1e-2, 'OLS slope Cartan')
    assertClose(fitSu3.slope, approx.arbitrary_su3_fit.slope_c, 1e-2, 'OLS slope SU(3)')

    assert(fitPi7.r2 > 0.98 && fitCartan.r2 > 0.98 && fitSu3.r2 > 0.98, 'Linear O(log_3(1/eps)) R^2 > 0.98')
    const finest = approx.sweep[4]!
    assert(
      finest.arbitrary_su3_t3_count * 100 < finest.binary_solovay_kitaev_ref,
      'Arbitrary SU(3) at 1e-6 beats binary Solovay-Kitaev by >100x',
    )

    recordGate(
      'ESSQ-G3',
      'Tier A',
      'O(log_3(1/eps)) Approximate R_Z & Arbitrary SU(3) Synthesis Scaling (1e-2..1e-6)',
      true,
      `5/5 eps targets exact BigInt unitary & <eps; R_Z(pi/7)=${fitPi7.slope.toFixed(2)}*log3+${fitPi7.intercept.toFixed(1)} (R^2=${fitPi7.r2.toFixed(4)}), Cartan=${fitCartan.slope.toFixed(2)}*log3+${fitCartan.intercept.toFixed(1)} (R^2=${fitCartan.r2.toFixed(4)}), SU(3)=${fitSu3.slope.toFixed(2)}*log3+${fitSu3.intercept.toFixed(1)} (R^2=${fitSu3.r2.toFixed(4)}); at 1e-6: RZ=${finest.rz_pi7_t3_count}, SU(3)=${finest.arbitrary_su3_t3_count} vs SK_bin=${Math.round(finest.binary_solovay_kitaev_ref)}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G4 (Tier A): Constant-Weight O(1) F_3 CKBB Surgery on M_Davis [[720, 176, 6]]_3
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const cases = results.ckbb_davis_720_176_6_surgery.cases
    assert(cases.length === 3, `Expected 3 M_Davis CKBB surgery cases, got ${cases.length}`)
    for (const c of cases) {
      assert(c.n_data === 720 && c.k_before === 176 && c.k_after === 175, `${c.label}: k 176->175`)
      assert(c.commutation_defects === 0, `${c.label}: 0 commutation defects`)
      assert(c.bridge_sum_exact_match && c.merged_dual_valid, `${c.label}: bridge sum & merged dual`)
      assert(
        c.spectators_undisturbed === c.spectators_tested && c.spectators_tested >= 173,
        `${c.label}: all spectators undisturbed`,
      )
      assert(
        c.max_hx_after <= 12 && c.max_hz_after <= 13,
        `${c.label}: strict O(1) weights violated (HX=${c.max_hx_after}, HZ=${c.max_hz_after})`,
      )
      assert(
        c.distance_proven_lower >= 6 && c.distance_preserved,
        `${c.label}: distance preserved d_merged>=6 (got ${c.distance_proven_lower})`,
      )
    }

    // Live independent TS cross-check on disjoint 2x[[4,2,2]]_3 CKBB bridge (k: 4 -> 3)
    const toy = buildToyCkbbWitness()
    assert(
      toy.commDefects === 0 &&
        toy.bridgeSumMatchesM &&
        toy.bridgeAncillaZero &&
        toy.kMerged === 3 &&
        toy.specCommDefects === 0 &&
        toy.maxHxWt <= 4 &&
        toy.maxHzWt <= 5,
      'Live TS CKBB bridge baseline failed',
    )

    const p01 = cases[0]!
    const trp = cases[2]!
    recordGate(
      'ESSQ-G4',
      'Tier A',
      'Constant-Weight O(1) F_3 CKBB Homological Bridge Surgery on M_Davis [[720, 176, 6]]_3',
      true,
      `3/3 M_Davis cases PASS: pair(0,1) w=${p01.target_weight} maxW=(${p01.max_hx_after},${p01.max_hz_after}) spec=${p01.spectators_undisturbed}/${p01.spectators_tested} d>=${p01.distance_proven_lower}; triple(0,1,2) w=${trp.target_weight} maxW=(${trp.max_hx_after},${trp.max_hz_after}) spec=${trp.spectators_undisturbed}/${trp.spectators_tested} d>=${trp.distance_proven_lower}; 0 O(w) growth; live TS CKBB k:4->3 PASS`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G5 (Tier A): Constant-Weight Ternary Bridge Merging Two Non-CSS [[24, 1, 8]]_3 Blocks
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const nc = results.noncss_24_1_8_bridge_surgery
    assert(nc.n_data === 48 && nc.k_before === 2 && nc.k_after === 1, '2x[[24,1,8]]_3 k: 2->1')
    assert(nc.single_block_min_logical_wt === 8 && nc.target_weight === 16, 'wt-8 logicals -> w=16')
    assert(nc.layers_l === 8 && nc.symplectic_defects === 0, 'L=8, 0 symplectic defects')
    assert(nc.max_orig_weight_delta === 1, 'Original stabilizer weight increase strictly <= +1')
    assert(nc.bridge_sum_exact_match && nc.merged_dual_valid, 'Bridge sum & merged dual valid')

    // Independently verify hcXLWt8 weight-8 formula directly against buildBulk24CodeSpec()
    const bulk24 = buildBulk24CodeSpec()
    const xl8 = new Uint8Array(48)
    for (let j = 0; j < 48; j++) {
      xl8[j] = mod3(
        bulk24.xLFrame[j]! +
          bulk24.stabilizers[11]![j]! +
          bulk24.stabilizers[12]![j]! +
          2 * bulk24.stabilizers[13]![j]! +
          2 * bulk24.stabilizers[14]![j]! +
          bulk24.stabilizers[18]![j]!,
      )
    }
    let wt8 = 0
    for (let q = 0; q < 24; q++) {
      if (xl8[q]! !== 0 || xl8[24 + q]! !== 0) wt8++
    }
    assert(wt8 === 8, `Expected hcXLWt8 weight 8, got ${wt8}`)
    assert(
      bulk24.stabilizers.every(s => sympDotGF3(s, xl8, 24) === 0),
      'hcXLWt8 commutes with all 23 stabilizers',
    )
    assert(sympDotGF3(xl8, bulk24.zLFrame, 24) === 1, '<hcXLWt8, zLFrame> == 1')

    recordGate(
      'ESSQ-G5',
      'Tier A',
      'Constant-Weight Ternary Bridge Merging Two Non-CSS [[24, 1, 8]]_3 Blocks',
      true,
      `2x[[24,1,8]]_3 L=${nc.layers_l}: n=${nc.n_data}->${nc.n_total}, k:2->1, w=${nc.target_weight}, orig_wt_delta<=+${nc.max_orig_weight_delta}, bridgeX=${nc.max_bridge_x_weight}, bridgeZ=${nc.max_bridge_z_weight}, loopZ=${nc.max_loop_z_weight}, 0 symplectic defects, hcXLWt8 cross-verified`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G6 (Tier A): Live Perturbed-Computation Negative-Control Mutant Suite (10/10 Killed)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const mutants: readonly MutantCase[] = [
      {
        id: 'ESSQ-M1',
        name: 'Wrong cyclotomic prime 1 - omega breaks N(chi) = 3',
        description: 'Field norm of 1 - omega in Q(zeta_9) is 27, not 3',
        run: () => {
          let prod = Z9_ONE
          for (const k of [1, 2, 4, 5, 7, 8]) {
            prod = z9Mul(prod, z9Sub(Z9_ONE, z9Pow(Z9_ZETA9, (3 * k) % 9)))
          }
          assertMutantRejected(() => z9Eq(prod, z9Of(3n)), 'N(1 - omega) == 3')
        },
      },
      {
        id: 'ESSQ-M2',
        name: 'Corrupted 3/chi cofactor breaks chi * (3/chi) = 3',
        description: 'Perturbing c0 of 3/chi from 2 to 1 breaks exact factorization',
        run: () => {
          const badCof: Z9 = [1n, 2n, 2n, 1n, 1n, 1n]
          assertMutantRejected(() => z9Eq(z9Mul(Z9_CHI, badCof), z9Of(3n)), 'chi * badCof == 3')
        },
      },
      {
        id: 'ESSQ-M3',
        name: 'Non-divisible Z[zeta_9] element fails exact chi-division roundtrip',
        description: 'Element with chi-sum 1 mod 3 cannot satisfy chi * essqDivChi(x) == x',
        run: () => {
          const badX: Z9 = [1n, 0n, 0n, 0n, 0n, 0n]
          assertMutantRejected(() => z9Eq(z9Mul(Z9_CHI, z9DivChi(badX)), badX), 'chi | 1')
        },
      },
      {
        id: 'ESSQ-M4',
        name: 'Corrupted T_a exponent diag(1, 1, zeta_9^2) breaks T_a^3 == S_3',
        description: 'Cubing diag(1, 1, zeta_9^2) gives S_3^2 instead of S_3',
        run: () => {
          const badTa: ChiMat3 = {
            m: [
              [Z9_ONE, Z9_ZERO, Z9_ZERO],
              [Z9_ZERO, Z9_ONE, Z9_ZERO],
              [Z9_ZERO, Z9_ZERO, z9Pow(Z9_ZETA9, 2)],
            ],
            s: 0,
          }
          const cube = chiMatMul(chiMatMul(badTa, badTa), badTa)
          assertMutantRejected(() => chiMatSameProjective(cube, MAT_S), 'badTa^3 == S_3')
        },
      },
      {
        id: 'ESSQ-M5',
        name: 'Non-unit-eigenvalue Householder parameter breaks exact R^dag R == nrm^2 I',
        description: 'Replacing lambda = 1 - omega by 1 - 2*omega destroys Householder unitarity',
        run: () => {
          const badLam = z9Sub(Z9_ONE, z9Add(Z9_OMEGA, Z9_OMEGA))
          const vH: readonly [Z9, Z9, Z9] = [Z9_H3_UNIT, Z9_H3_UNIT, Z9_H3_UNIT]
          const nrmH = z9Add(z9Add(z9Mul(vH[0], z9Conj(vH[0])), z9Mul(vH[1], z9Conj(vH[1]))), z9Mul(vH[2], z9Conj(vH[2])))
          const badR = buildHouseholder(vH, nrmH, badLam)
          const prod = chiMatMul(chiMatDag(badR), badR)
          const nrmH2 = z9Mul(nrmH, nrmH)
          assertMutantRejected(() => z9Eq(prod.m[0][0], nrmH2), 'bad Householder unitary')
        },
      },
      {
        id: 'ESSQ-M6',
        name: 'Shifted azimuth beta_2 = 2*psi (omitting +pi) breaks 2-level R_Z diagonalization',
        description: 'Omitting +pi in M(alpha, 0) * M(alpha, 2*psi + pi) leaves large off-diagonal leakage',
        run: () => {
          const alpha = 0.6
          const s = Math.sin(alpha)
          const psi = Math.atan2(-0.5 * Math.sqrt(3) * s * s, 1 - 1.5 * s * s)
          const bad = evalTwoLevelRZExactFloat(alpha, 2 * psi)
          assertMutantRejected(() => bad.offDiagMax < 1e-6, 'off-diagonal vanishes without +pi')
        },
      },
      {
        id: 'ESSQ-M7',
        name: 'Omitting layer-0 Z_0 ancilla extension breaks CKBB CSS commutation',
        description: 'Without 2*J_C on A_C[0], bridge X-checks anticommute with original Z-checks',
        run: () => {
          const bad = buildToyCkbbWitness({ omitZ0Ext: true })
          assertMutantRejected(() => bad.commDefects === 0, 'CKBB commutes without Z0 extension')
        },
      },
      {
        id: 'ESSQ-M8',
        name: 'Corrupting path boundary sign P_L from 2 to 1 breaks bridge-sum ancilla cancellation',
        description: 'Wrong sign in P_L leaves nonzero ancilla residual in sum(X_bridge) and breaks CSS orthogonality',
        run: () => {
          const bad = buildToyCkbbWitness({ corruptPathSign: true })
          assertMutantRejected(
            () => bad.bridgeAncillaZero && bad.commDefects === 0,
            'corrupted P_L cancels ancillas',
          )
        },
      },
      {
        id: 'ESSQ-M9',
        name: 'Omitting inter-block link row splits ker(B) and measures two logicals instead of one',
        description: 'Without link row connecting disjoint blocks A and B, k drops from 4 to 2 instead of 3',
        run: () => {
          const bad = buildToyCkbbWitness({ omitLinkRow: true })
          assertMutantRejected(() => bad.kMerged === 3, 'disconnected bridge keeps k=3')
        },
      },
      {
        id: 'ESSQ-M10',
        name: 'Omitting spectator layer-0 A_C extension breaks commutation with individual bridge X-checks',
        description: 'Unextended spectator Z_spec anticommutes with layer-0 bridge X-checks',
        run: () => {
          const bad = buildToyCkbbWitness({ omitSpecExt: true })
          assertMutantRejected(() => bad.specCommDefects === 0, 'unextended spectator commutes')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(
      summary.killed === mutants.length && summary.survived === 0,
      `Mutants survived: ${summary.results.filter(r => !r.killed).map(r => r.id).join(', ')}`,
    )

    recordGate(
      'ESSQ-G6',
      'Tier A',
      'Per-Equation Live Perturbed-Computation Negative-Control Mutant Suite',
      true,
      `${summary.killed}/${summary.total} negative-control mutants killed (0 survived)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE ESSQ-G7 (Tier A): Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean module: ${LEAN_PATH}`)
    assert(existsSync(RUST_SRC_PATH), `Missing Rust source: ${RUST_SRC_PATH}`)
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
      'thm_essq_chi_norm_and_ramification_identity',
      'thm_essq_lde_invariance_and_step_reduction',
      'thm_essq_householder_reflection_and_rz_identity',
      'thm_essq_ckbb_homological_bridge_surgery_gf3',
      'thm_essq_noncss_bridge_and_dimension_reduction',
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
    const scanPaths = [LEAN_PATH, RUST_SRC_PATH, VERIFIER_PATH]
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
      'ESSQ-G7',
      'Tier A',
      'Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets',
      true,
      `5/5 thm_essq_* headlines, 0 forbidden Lean constructs, Scope+DoesNotProve valid, 0 private-path hits, wall=${wallMs.toFixed(1)}ms, rss=${rssMb.toFixed(1)}MB`,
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
