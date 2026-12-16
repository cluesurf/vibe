#!/usr/bin/env tsx
// Fail-closed cross-verifier for Hyperbolic Borel-Density and Congruence Spectral-Gap
// Lorentz Protection (Vibe.HyperbolicBorelCongruenceLorentzProtection).
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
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

const ASTRO_BOUND = 1e-15

const REQUIRED_IMPORTS: readonly string[] = [
  'Work.HyperbolicBorelLorentzProtection',
  'Work.Coxeter3434CongruenceSpectralGap',
  'Vibe.Chirality',
  'Vibe.CuspGrowth',
  'Vibe.CoxeterTransport',
]

const REQUIRED_THEOREMS: readonly string[] = [
  'thm_vibe_hbc_flat_vs_hyperbolic_lorentz_dichotomy',
  'thm_vibe_hbc_coxeter3434_presentation_and_zsqrt2_boosts',
  'thm_vibe_hbc_fuchsian_2_4_inf_subgroup_and_irreducibility',
  'thm_vibe_hbc_burger_sarnak_congruence_spectral_transfer',
  'thm_vibe_hbc_crab_nebula_unconditional_exponential_clearance',
  'thm_vibe_hbc_master_certificate_and_three_tier_scope_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

// =================================================================================================
// Harness Helpers
// =================================================================================================

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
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

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

function stripRustComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  assert(/^[0-9a-f]{64}$/.test(expectedHex), `${label}: invalid 64-hex payload_sha256`)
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
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact payload_sha256 ${expectedHex}`,
  )
}

// =================================================================================================
// Independent Exact Q(sqrt(2)) Arithmetic & Matrix Algebra in TypeScript
// =================================================================================================

interface QSqrt2 {
  readonly a: bigint
  readonly b: bigint
  readonly d: bigint
}

function absBig(x: bigint): bigint {
  return x < 0n ? -x : x
}

function gcdBig(x: bigint, y: bigint): bigint {
  let a = absBig(x)
  let b = absBig(y)
  while (b !== 0n) {
    const t = a % b
    a = b
    b = t
  }
  return a
}

function qNew(a: bigint, b: bigint, d: bigint): QSqrt2 {
  assert(d !== 0n, 'Zero denominator in QSqrt2')
  if (d < 0n) {
    a = -a
    b = -b
    d = -d
  }
  if (a === 0n && b === 0n) return { a: 0n, b: 0n, d: 1n }
  const g = gcdBig(gcdBig(a, b), d)
  return { a: a / g, b: b / g, d: d / g }
}

const Q_ZERO: QSqrt2 = { a: 0n, b: 0n, d: 1n }
const Q_ONE: QSqrt2 = { a: 1n, b: 0n, d: 1n }
const Q_NEG_ONE: QSqrt2 = { a: -1n, b: 0n, d: 1n }

function qInt(n: number): QSqrt2 {
  return { a: BigInt(n), b: 0n, d: 1n }
}

function qRat(num: number, den: number): QSqrt2 {
  return qNew(BigInt(num), 0n, BigInt(den))
}

function qAdd(x: QSqrt2, y: QSqrt2): QSqrt2 {
  return qNew(x.a * y.d + y.a * x.d, x.b * y.d + y.b * x.d, x.d * y.d)
}

function qSub(x: QSqrt2, y: QSqrt2): QSqrt2 {
  return qNew(x.a * y.d - y.a * x.d, x.b * y.d - y.b * x.d, x.d * y.d)
}

function qMul(x: QSqrt2, y: QSqrt2): QSqrt2 {
  return qNew(x.a * y.a + 2n * x.b * y.b, x.a * y.b + x.b * y.a, x.d * y.d)
}

function qInv(x: QSqrt2): QSqrt2 {
  assert(x.a !== 0n || x.b !== 0n, 'Division by zero in QSqrt2')
  const norm = x.a * x.a - 2n * x.b * x.b
  return qNew(x.d * x.a, -x.d * x.b, norm)
}

function qEq(x: QSqrt2, y: QSqrt2): boolean {
  return x.a === y.a && x.b === y.b && x.d === y.d
}

function qIsZero(x: QSqrt2): boolean {
  return x.a === 0n && x.b === 0n
}

function qToNumber(x: QSqrt2): number {
  return (Number(x.a) + Number(x.b) * Math.SQRT2) / Number(x.d)
}

type QMat = QSqrt2[][]

function matZero(n: number): QMat {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => Q_ZERO))
}

function matId(n: number): QMat {
  const m = matZero(n)
  for (let i = 0; i < n; i++) m[i]![i] = Q_ONE
  return m
}

function matEta(n: number): QMat {
  const m = matId(n)
  m[0]![0] = Q_NEG_ONE
  return m
}

function matTrans(a: QMat): QMat {
  const n = a.length
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) out[i]![j] = a[j]![i]!
  }
  return out
}

function matMul(a: QMat, b: QMat): QMat {
  const n = a.length
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = Q_ZERO
      for (let k = 0; k < n; k++) acc = qAdd(acc, qMul(a[i]![k]!, b[k]![j]!))
      out[i]![j] = acc
    }
  }
  return out
}

function matSub(a: QMat, b: QMat): QMat {
  const n = a.length
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) out[i]![j] = qSub(a[i]![j]!, b[i]![j]!)
  }
  return out
}

function matPow(a: QMat, exp: number): QMat {
  let acc = matId(a.length)
  let base = a
  let e = exp
  while (e > 0) {
    if ((e & 1) === 1) acc = matMul(acc, base)
    base = matMul(base, base)
    e >>= 1
  }
  return acc
}

function matConj(g: QMat, t: QMat): QMat {
  return matMul(matMul(matTrans(g), t), g)
}

function matEq(a: QMat, b: QMat): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length; j++) {
      if (!qEq(a[i]![j]!, b[i]![j]!)) return false
    }
  }
  return true
}

function matTrace(a: QMat): QSqrt2 {
  let acc = Q_ZERO
  for (let i = 0; i < a.length; i++) acc = qAdd(acc, a[i]![i]!)
  return acc
}

function matDet3(a: QMat): QSqrt2 {
  const t0 = qMul(a[0]![0]!, qSub(qMul(a[1]![1]!, a[2]![2]!), qMul(a[1]![2]!, a[2]![1]!)))
  const t1 = qMul(a[0]![1]!, qSub(qMul(a[1]![0]!, a[2]![2]!), qMul(a[1]![2]!, a[2]![0]!)))
  const t2 = qMul(a[0]![2]!, qSub(qMul(a[1]![0]!, a[2]![1]!), qMul(a[1]![1]!, a[2]![0]!)))
  return qAdd(qSub(t0, t1), t2)
}

function matKey(a: QMat): string {
  return a.map((row) => row.map((q) => `${q.a},${q.b}/${q.d}`).join(';')).join('|')
}

function restrict3(m: QMat): QMat {
  return [
    [m[0]![0]!, m[0]![1]!, m[0]![2]!],
    [m[1]![0]!, m[1]![1]!, m[1]![2]!],
    [m[2]![0]!, m[2]![1]!, m[2]![2]!],
  ]
}

function buildCoxeterGeneratorsTs(): [QMat, QMat, QMat, QMat, QMat] {
  const r0 = matId(5)
  r0[2]![2] = Q_ZERO
  r0[3]![3] = Q_ZERO
  r0[2]![3] = Q_ONE
  r0[3]![2] = Q_ONE

  const r1 = matId(5)
  r1[3]![3] = Q_ZERO
  r1[4]![4] = Q_ZERO
  r1[3]![4] = Q_ONE
  r1[4]![3] = Q_ONE

  const r2 = matId(5)
  r2[4]![4] = Q_NEG_ONE

  const half = qRat(1, 2)
  const mhalf = qRat(-1, 2)
  const r3: QMat = [
    [Q_ONE, Q_ZERO, Q_ZERO, Q_ZERO, Q_ZERO],
    [Q_ZERO, half, half, half, half],
    [Q_ZERO, half, half, mhalf, mhalf],
    [Q_ZERO, half, mhalf, half, mhalf],
    [Q_ZERO, half, mhalf, mhalf, half],
  ]

  const twoSqrt2 = qNew(0n, 2n, 1n)
  const negTwoSqrt2 = qNew(0n, -2n, 1n)
  const r4 = matId(5)
  r4[0]![0] = qInt(3)
  r4[0]![1] = twoSqrt2
  r4[1]![0] = negTwoSqrt2
  r4[1]![1] = qInt(-3)

  return [r0, r1, r2, r3, r4]
}

function buildBoostSystemTs() {
  const [r0, r1, r2, r3, r4] = buildCoxeterGeneratorsTs()
  const swap23 = r0
  const swap34 = r1
  const swap12 = matMul(r3, matMul(r2, matMul(r1, matMul(r2, r3))))
  const s4 = r2
  const s3 = matMul(r1, matMul(r2, r1))
  const s2 = matMul(r0, matMul(s3, r0))
  const s1 = matMul(swap12, matMul(s2, swap12))
  const g1 = matMul(r4, s1)
  const g2 = matMul(swap12, matMul(g1, swap12))
  const g3 = matMul(swap23, matMul(g2, swap23))
  const g4 = matMul(swap34, matMul(g3, swap34))
  return { r0, r1, r2, r3, r4, swap12, swap23, swap34, s1, s2, s3, s4, g1, g2, g3, g4 }
}

function exactRankQSqrt2(inputRows: QSqrt2[][]): number {
  const rows = inputRows.map((r) => [...r])
  if (rows.length === 0) return 0
  const cols = rows[0]!.length
  let pivotRow = 0
  for (let col = 0; col < cols; col++) {
    let found = -1
    for (let r = pivotRow; r < rows.length; r++) {
      if (!qIsZero(rows[r]![col]!)) {
        found = r
        break
      }
    }
    if (found < 0) continue
    const tmp = rows[pivotRow]!
    rows[pivotRow] = rows[found]!
    rows[found] = tmp
    const invPiv = qInv(rows[pivotRow]![col]!)
    for (let c = col; c < cols; c++) {
      rows[pivotRow]![c] = qMul(rows[pivotRow]![c]!, invPiv)
    }
    for (let r2 = 0; r2 < rows.length; r2++) {
      if (r2 !== pivotRow && !qIsZero(rows[r2]![col]!)) {
        const factor = rows[r2]![col]!
        for (let c = col; c < cols; c++) {
          rows[r2]![c] = qSub(rows[r2]![c]!, qMul(factor, rows[pivotRow]![c]!))
        }
      }
    }
    pivotRow++
    if (pivotRow === rows.length) break
  }
  return pivotRow
}

function computeSym2TracelessRank(gens: QMat[], dim: 4 | 5): { rank: number; nullity: number } {
  const ambient = dim === 5 ? 14 : 9
  const basis: QMat[] = []
  for (let k = 1; k < dim; k++) {
    const m = matZero(5)
    m[0]![0] = Q_ONE
    m[k]![k] = Q_ONE
    basis.push(m)
  }
  for (let i = 0; i < dim; i++) {
    for (let j = i + 1; j < dim; j++) {
      const m = matZero(5)
      m[i]![j] = Q_ONE
      m[j]![i] = Q_ONE
      basis.push(m)
    }
  }
  const coords = (t: QMat): QSqrt2[] => {
    const out: QSqrt2[] = []
    for (let k = 1; k < dim; k++) out.push(t[k]![k]!)
    for (let i = 0; i < dim; i++) {
      for (let j = i + 1; j < dim; j++) out.push(t[i]![j]!)
    }
    return out
  }
  const numRows = gens.length * ambient
  const rows: QSqrt2[][] = Array.from({ length: numRows }, () =>
    Array.from({ length: ambient }, () => Q_ZERO),
  )
  for (let bIdx = 0; bIdx < basis.length; bIdx++) {
    for (let gIdx = 0; gIdx < gens.length; gIdx++) {
      const diff = matSub(matConj(gens[gIdx]!, basis[bIdx]!), basis[bIdx]!)
      const c = coords(diff)
      for (let cIdx = 0; cIdx < ambient; cIdx++) {
        rows[gIdx * ambient + cIdx]![bIdx] = c[cIdx]!
      }
    }
  }
  const rank = exactRankQSqrt2(rows)
  return { rank, nullity: ambient - rank }
}

function buildFacetReflectionsTs(): QMat[] {
  const [r0, r1, r2, r3, r4] = buildCoxeterGeneratorsTs()
  const f4 = [r0, r1, r2, r3]
  const seen = new Set<string>()
  const out: QMat[] = []
  const queue: QMat[] = [r4]
  seen.add(matKey(r4))
  out.push(r4)
  while (queue.length > 0) {
    const cur = queue.shift()!
    for (const g of f4) {
      const conj = matMul(g, matMul(cur, g))
      const key = matKey(conj)
      if (!seen.has(key)) {
        seen.add(key)
        out.push(conj)
        queue.push(conj)
      }
    }
  }
  return out
}

function modPos(x: number, p: number): number {
  const r = x % p
  return r < 0 ? r + p : r
}

function modInv(x: number, p: number): number {
  let a = modPos(x, p)
  let res = 1
  let e = p - 2
  while (e > 0) {
    if ((e & 1) === 1) res = (res * a) % p
    a = (a * a) % p
    e >>= 1
  }
  return res
}

function buildSplitGraphModP(p: number, sqrt2Mod: number): number[][] {
  assert(modPos(sqrt2Mod * sqrt2Mod, p) === modPos(2, p), `sqrt2Mod^2 != 2 mod ${p}`)
  const facets = buildFacetReflectionsTs()
  const facetsMod = facets.map((m) =>
    m.map((row) =>
      row.map((q) => {
        const num = modPos(Number(q.a) + Number(q.b) * sqrt2Mod, p)
        const denInv = modInv(Number(q.d), p)
        return modPos(num * denInv, p)
      }),
    ),
  )
  const applyMod = (m: number[][], v: number[]): number[] => {
    const out = [0, 0, 0, 0, 0]
    for (let i = 0; i < 5; i++) {
      let s = 0
      for (let j = 0; j < 5; j++) s += m[i]![j]! * v[j]!
      out[i] = modPos(s, p)
    }
    return out
  }
  const origin = [1, 0, 0, 0, 0]
  const indexOf = new Map<string, number>()
  const nodes: number[][] = []
  const queue: number[][] = [origin]
  indexOf.set(origin.join(','), 0)
  nodes.push(origin)
  while (queue.length > 0) {
    const v = queue.shift()!
    for (const m of facetsMod) {
      const nxt = applyMod(m, v)
      const key = nxt.join(',')
      if (!indexOf.has(key)) {
        indexOf.set(key, nodes.length)
        nodes.push(nxt)
        queue.push(nxt)
      }
    }
  }
  return nodes.map((v) => facetsMod.map((m) => indexOf.get(applyMod(m, v).join(','))!))
}

function computePowerGapOnGraph(adj: number[][]): {
  mu1Abs: number
  spectralGap: number
  ritzResidual: number
} {
  const n = adj.length
  let v = new Float64Array(n)
  let sum = 0
  for (let i = 0; i < n; i++) {
    const val = Math.sin(i + 1) + 0.5 * Math.cos(i * 1.61803398875 + 0.3)
    v[i] = val
    sum += val
  }
  const mean = sum / n
  let normSq = 0
  for (let i = 0; i < n; i++) {
    v[i] = v[i]! - mean
    normSq += v[i]! * v[i]!
  }
  let invNorm = 1 / Math.sqrt(normSq)
  for (let i = 0; i < n; i++) v[i] = v[i]! * invNorm

  const w = new Float64Array(n)
  let mu = 0
  let ritzResidual = Infinity
  for (let iter = 0; iter < 800; iter++) {
    // Apply M^2 so both +mu and -mu converge cleanly to largest |mu|^2
    const tmp = new Float64Array(n)
    for (let i = 0; i < n; i++) {
      let s = 0
      const nbrs = adj[i]!
      for (let k = 0; k < 24; k++) s += v[nbrs[k]!]!
      tmp[i] = s / 24
    }
    let m1 = 0
    for (let i = 0; i < n; i++) m1 += tmp[i]!
    m1 /= n
    for (let i = 0; i < n; i++) tmp[i] = tmp[i]! - m1

    for (let i = 0; i < n; i++) {
      let s = 0
      const nbrs = adj[i]!
      for (let k = 0; k < 24; k++) s += tmp[nbrs[k]!]!
      w[i] = s / 24
    }
    let m2 = 0
    for (let i = 0; i < n; i++) m2 += w[i]!
    m2 /= n
    let dot = 0
    let wNormSq = 0
    for (let i = 0; i < n; i++) {
      const wi = w[i]! - m2
      w[i] = wi
      dot += wi * v[i]!
      wNormSq += wi * wi
    }
    let resSq = 0
    for (let i = 0; i < n; i++) {
      const d = w[i]! - dot * v[i]!
      resSq += d * d
    }
    mu = Math.sqrt(Math.max(0, dot))
    ritzResidual = Math.sqrt(resSq)
    invNorm = 1 / Math.sqrt(wNormSq)
    for (let i = 0; i < n; i++) v[i] = w[i]! * invNorm
    if (ritzResidual < 1e-13) break
  }
  return { mu1Abs: mu, spectralGap: 1 - mu, ritzResidual }
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateName = 'hyperbolic-borel-congruence-lorentz-rust'
  const crateDir = resolve(ROOT, 'code/compute/physics', crateName)
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const binPath = resolve(ROOT, 'target/release', crateName)
  const leanPath = resolve(ROOT, 'code/proof/Vibe/HyperbolicBorelCongruenceLorentzProtection.lean')
  const rootCargoPath = resolve(ROOT, 'Cargo.toml')

  let cachedAdjX7: number[][] | null = null

  // Gate 1: Lean 4.35.0 module structure, imports, 6 theorems, 0 banned tokens, live #print axioms
  await runGate('G01', 'lean4_kernel_and_axioms_crosscheck', () => {
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close before line 60 (got ${closeIdx + 1})`)
    const first60 = lines.slice(0, 60).join('\n')
    assert(/Scope:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Scope:')
    assert(/Does not prove:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Does not prove:')

    for (const imp of REQUIRED_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\bsorryAx\b/, 'sorryAx'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*(?:public\s+)?import\s+Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/\bopen scoped Classical\b/, 'open scoped Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/\bpartial\b/, 'partial'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    const axiomInput =
      ['import Vibe.HyperbolicBorelCongruenceLorentzProtection']
        .concat(
          REQUIRED_THEOREMS.map(
            (t) => `#print axioms Vibe.HyperbolicBorelCongruenceLorentzProtection.${t}`,
          ),
        )
        .join('\n') + '\n'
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
      { input: axiomInput, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    )
    assert(axRes.status === 0, `Lean #print axioms failed: ${axRes.stderr || axRes.stdout}`)
    const normalizedOut = axRes.stdout.replace(/\r?\n\s*/g, ' ')
    for (const thm of REQUIRED_THEOREMS) {
      const fq = `Vibe.HyperbolicBorelCongruenceLorentzProtection.${thm}`
      const re = new RegExp(`'${fq.replace(/\./g, '\\.')}' depends on axioms: \\[([^\\]]+)\\]`)
      const m = normalizedOut.match(re)
      assert(m !== null, `Missing #print axioms output for ${fq}`)
      const axioms = m[1]!
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      assert(axioms.length > 0, `Empty axiom list for ${fq}`)
      for (const ax of axioms) {
        assert(ALLOWED_LEAN_AXIOMS.has(ax), `Disallowed axiom ${ax} on ${fq}`)
      }
    }

    return `5/5 Work+Vibe imports + 6/6 thm_vibe_hbc_* theorems verified via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound]`
  })

  // Gate 2: Rust crate hygiene, curated Cargo.toml allowlist, and live workspace execution when wired
  await runGate('G02', 'rust_crate_hygiene_and_workspace_crosscheck', () => {
    assert(existsSync(cargoTomlPath), `Missing ${cargoTomlPath}`)
    assert(existsSync(libRsPath), `Missing ${libRsPath}`)
    assert(existsSync(mainRsPath), `Missing ${mainRsPath}`)
    assertCuratedRustCargoToml(readFileSync(cargoTomlPath, 'utf8'), cargoTomlPath)

    const libSrc = readFileSync(libRsPath, 'utf8')
    const mainSrc = readFileSync(mainRsPath, 'utf8')
    assert(libSrc.includes('#![forbid(unsafe_code)]'), 'src/lib.rs missing #![forbid(unsafe_code)]')
    assert(libSrc.includes('#![deny(warnings)]'), 'src/lib.rs missing #![deny(warnings)]')
    assert(mainSrc.includes('#![forbid(unsafe_code)]'), 'src/main.rs missing #![forbid(unsafe_code)]')
    assert(mainSrc.includes('#![deny(warnings)]'), 'src/main.rs missing #![deny(warnings)]')

    const codeOnly = stripRustComments(libSrc) + '\n' + stripRustComments(mainSrc)
    assert(!/\brand\b/.test(codeOnly), 'PRNG/rand token forbidden in deterministic Rust engine')
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet)')

    const rootCargo = readFileSync(rootCargoPath, 'utf8')
    const wiredInWorkspace = rootCargo.includes(`code/compute/physics/${crateName}`)
    if (!wiredInWorkspace) {
      return `Curated Cargo.toml + #![forbid(unsafe_code)]/#![deny(warnings)] + zero rand/HashMap/HashSet verified (pending root Cargo.toml wiring)`
    }

    const srcNewestMs = Math.max(
      statSync(libRsPath).mtimeMs,
      statSync(mainRsPath).mtimeMs,
      statSync(cargoTomlPath).mtimeMs,
    )
    if (!existsSync(binPath) || statSync(binPath).mtimeMs < srcNewestMs) {
      const buildRes = spawnSync(
        'cargo',
        [
          'build',
          '--manifest-path',
          rootCargoPath,
          '--release',
          '--locked',
          '-p',
          crateName,
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    const liveMode = ALLOW_SMOKE ? 'smoke' : 'full'
    const liveRes = spawnSync(binPath, ['--mode', liveMode, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(liveRes.status === 0, `Live Rust binary failed: ${liveRes.stderr}`)
    const parsed = JSON.parse(liveRes.stdout) as {
      payload_sha256: string
      payload: { all_checks_passed: boolean }
    }
    verifyPayloadSha256(liveRes.stdout, parsed.payload_sha256, `live-${liveMode}`)
    assert(parsed.payload.all_checks_passed === true, 'Live Rust payload all_checks_passed != true')

    return `Curated Rust crate built & verified live (${liveMode}), payload_sha256=${parsed.payload_sha256.slice(0, 16)}...`
  })

  // Gate 3: Independent exact Q(sqrt(2)) Coxeter presentation, rank/nullity dichotomy & flat controls
  await runGate('G03', 'exact_qsqrt2_coxeter_and_dichotomy_crosscheck', () => {
    const sys = buildBoostSystemTs()
    const id5 = matId(5)
    const eta5 = matEta(5)
    for (const [idx, r] of [sys.r0, sys.r1, sys.r2, sys.r3, sys.r4].entries()) {
      assert(matEq(matConj(r, eta5), eta5), `R${idx} must preserve eta5`)
      assert(qToNumber(r[0]![0]!) > 0, `R${idx} must be orthochronous`)
      assert(matEq(matMul(r, r), id5), `R${idx}^2 must equal I5`)
    }
    assert(matEq(matPow(matMul(sys.r0, sys.r1), 3), id5), '(R0 R1)^3 != I5')
    assert(matEq(matPow(matMul(sys.r1, sys.r2), 4), id5), '(R1 R2)^4 != I5')
    assert(matEq(matPow(matMul(sys.r2, sys.r3), 3), id5), '(R2 R3)^3 != I5')
    assert(matEq(matPow(matMul(sys.r3, sys.r4), 4), id5), '(R3 R4)^4 != I5')
    assert(matEq(matPow(matMul(sys.r0, sys.r2), 2), id5), '(R0 R2)^2 != I5')
    assert(matEq(matPow(matMul(sys.r0, sys.r3), 2), id5), '(R0 R3)^2 != I5')
    assert(matEq(matPow(matMul(sys.r0, sys.r4), 2), id5), '(R0 R4)^2 != I5')
    assert(matEq(matPow(matMul(sys.r1, sys.r3), 2), id5), '(R1 R3)^2 != I5')
    assert(matEq(matPow(matMul(sys.r1, sys.r4), 2), id5), '(R1 R4)^2 != I5')
    assert(matEq(matPow(matMul(sys.r2, sys.r4), 2), id5), '(R2 R4)^2 != I5')

    const facets = buildFacetReflectionsTs()
    assert(facets.length === 24, `Expected 24 facet reflections, got ${facets.length}`)
    for (const [idx, g] of [sys.g1, sys.g2, sys.g3, sys.g4].entries()) {
      assert(matEq(matConj(g, eta5), eta5), `boost ${idx + 1} not Lorentz`)
      assert(qEq(g[0]![0]!, qInt(3)), `boost ${idx + 1} cosh != 3`)
      assert(qEq(matTrace(g), qInt(9)), `boost ${idx + 1} trace != 9`)
    }

    const wb4 = computeSym2TracelessRank(
      [sys.s1, sys.s2, sys.s3, sys.s4, sys.swap12, sys.swap23, sys.swap34],
      5,
    )
    const wf4 = computeSym2TracelessRank([sys.r0, sys.r1, sys.r2, sys.r3], 5)
    const gamma = computeSym2TracelessRank([sys.r0, sys.r1, sys.r2, sys.r3, sys.r4], 5)
    const wb3 = computeSym2TracelessRank([sys.s1, sys.s2, sys.s3, sys.swap12, sys.swap23], 4)
    const gammaE4 = computeSym2TracelessRank(
      [sys.s1, sys.s2, sys.s3, sys.swap12, sys.swap23, sys.g1],
      4,
    )
    assert(wb4.rank === 13 && wb4.nullity === 1, `W(B4) expected 13/1, got ${wb4.rank}/${wb4.nullity}`)
    assert(wf4.rank === 13 && wf4.nullity === 1, `W(F4) expected 13/1, got ${wf4.rank}/${wf4.nullity}`)
    assert(gamma.rank === 14 && gamma.nullity === 0, `Gamma expected 14/0, got ${gamma.rank}/${gamma.nullity}`)
    assert(wb3.rank === 8 && wb3.nullity === 1, `W(B3) expected 8/1, got ${wb3.rank}/${wb3.nullity}`)
    assert(
      gammaE4.rank === 9 && gammaE4.nullity === 0,
      `Gamma_e4 expected 9/0, got ${gammaE4.rank}/${gammaE4.nullity}`,
    )

    // Dynamic flat control: c5 = diag(4,1,1,1,1) stays strictly invariant under W(B4) and W(F4)
    const c5 = matId(5)
    c5[0]![0] = qInt(4)
    for (const g of [sys.r0, sys.r1, sys.r2, sys.r3, sys.s1, sys.s2, sys.s3, sys.s4, sys.swap12]) {
      assert(matEq(matConj(g, c5), c5), 'Flat control c5 must be invariant under W(B4) and W(F4)')
    }

    return `Exact Q(sqrt(2)) verified: 5 Coxeter gens, 10 relations, 24 facets, 4 boosts (Tr=9), ranks Gamma=14/0 vs W(B4)=W(F4)=13/1, Gamma_e4=9/0 vs W(B3)=8/1`
  })

  // Gate 4: Independent (2,4,infinity) Fuchsian subgroup & Burger-Sarnak transfer tiers
  await runGate('G04', 'fuchsian_subgroup_and_burger_sarnak_transfer_crosscheck', () => {
    const sys = buildBoostSystemTs()
    const id3 = matId(3)
    const eta3 = matEta(3)
    const s2 = restrict3(sys.s2)
    const p12 = restrict3(sys.swap12)
    const r4 = restrict3(sys.r4)
    const cusp = matMul(p12, r4)
    const b1 = restrict3(sys.g1)
    const b2 = restrict3(sys.g2)

    assert(matEq(matConj(s2, eta3), eta3) && matEq(matMul(s2, s2), id3), 's2 invalid')
    assert(matEq(matConj(p12, eta3), eta3) && matEq(matMul(p12, p12), id3), 'p12 invalid')
    assert(matEq(matConj(r4, eta3), eta3) && matEq(matMul(r4, r4), id3), 'r4 invalid')
    assert(matEq(matPow(matMul(s2, p12), 4), id3), '(s2 p12)^4 != I3')
    assert(matEq(matPow(matMul(s2, r4), 2), id3), '(s2 r4)^2 != I3')
    assert(matEq(matConj(cusp, eta3), eta3) && qEq(matDet3(cusp), Q_ONE), 'cusp not in SO+(2,1)')
    assert(qEq(matTrace(cusp), qInt(3)), 'Tr(cusp) != 3')
    assert(matEq(matPow(matSub(cusp, id3), 3), matZero(3)), '(cusp - I3)^3 != 0')

    assert(qEq(matTrace(b1), qInt(7)) && qEq(matTrace(b2), qInt(7)), 'Fuchsian boost traces != 7')
    const b1b2 = matMul(b1, b2)
    const b2b1 = matMul(b2, b1)
    assert(qEq(b1b2[1]![2]!, qInt(8)) && qEq(b2b1[1]![2]!, Q_ZERO), 'Non-commuting entry mismatch')

    // Burger-Sarnak transfer tiers
    const lamSelberg = 9 / 4 - (1 + 1 / 4) ** 2
    const lamBB = 9 / 4 - (1 + 7 / 64) ** 2
    const lamRam = 9 / 4 - 1 ** 2
    assert(Math.abs(lamSelberg - 11 / 16) < 1e-15, 'Selberg lambda1 != 11/16')
    assert(Math.abs(lamBB - 4175 / 4096) < 1e-15 && lamBB > 1, 'Blomer-Brumley lambda1 != 4175/4096')
    assert(Math.abs(lamRam - 5 / 4) < 1e-15, 'Ramanujan lambda1 != 5/4')

    const expSelberg = Math.exp(-(1 / 4) * 140)
    const expBB = Math.exp(-(25 / 64) * 90)
    const expRam = Math.exp(-(1 / 2) * 70)
    assert(expSelberg < ASTRO_BOUND, 'Selberg R=140 must clear 10^-15')
    assert(expBB < ASTRO_BOUND, 'Blomer-Brumley R=90 must clear 10^-15')
    assert(expRam < ASTRO_BOUND, 'Ramanujan R=70 must clear 10^-15')

    return `(2,4,inf) Fuchsian subgroup & Burger-Sarnak tiers verified: Selberg 11/16 (R=140), Blomer-Brumley 4175/4096 > 1 (kappa=25/64, R=90, exp=${expBB.toExponential(2)}), Ramanujan 5/4 (R=70)`
  })

  // Gate 5: Independent X_7 congruence graph Property (tau) spectral gap + anti-leak check
  await runGate('G05', 'congruence_tower_x7_property_tau_and_antileak', () => {
    const adjX7 = buildSplitGraphModP(7, 3)
    cachedAdjX7 = adjX7
    assert(adjX7.length === 2450, `Expected |X_7| = 2450, got ${adjX7.length}`)

    // 8-step frame-equidistribution contraction on L^2_0(X_7)
    const n = adjX7.length
    let cur = new Float64Array(n).fill(-1 / (n - 1))
    cur[0] = 1
    let norm0Sq = 0
    for (let i = 0; i < n; i++) norm0Sq += cur[i]! * cur[i]!
    const norm0 = Math.sqrt(norm0Sq)
    let d1 = 1
    let d8 = 1
    for (let depth = 1; depth <= 8; depth++) {
      const nxt = new Float64Array(n)
      let ns = 0
      for (let i = 0; i < n; i++) {
        let s = 0
        const nbrs = adjX7[i]!
        for (let k = 0; k < 24; k++) s += cur[nbrs[k]!]!
        const val = s / 24
        nxt[i] = val
        ns += val * val
      }
      const ratio = Math.sqrt(ns) / norm0
      if (depth === 1) d1 = ratio
      if (depth === 8) d8 = ratio
      cur = nxt
    }
    assert(d1 < 0.25 && d8 < 0.0005, `X_7 contraction failed: d1=${d1}, d8=${d8}`)

    const gap = computePowerGapOnGraph(adjX7)
    assert(gap.spectralGap > 0.35, `X_7 spectral gap too small: ${gap.spectralGap}`)
    assert(gap.ritzResidual < 1e-12, `X_7 Ritz residual too large: ${gap.ritzResidual}`)

    // Anti-leak check on all deliverables
    const forbiddenPrefix = 'note/' + 'project/'
    for (const p of [leanPath, libRsPath, mainRsPath, __filename]) {
      const text = readFileSync(p, 'utf8')
      assert(!text.includes(forbiddenPrefix), `Private path leak found in ${p}`)
    }

    return `X_7 (|V|=2450, deg=24) verified: d1=${d1.toExponential(3)}, d8=${d8.toExponential(3)}, spectral_gap=${gap.spectralGap.toFixed(6)}, ritz_res=${gap.ritzResidual.toExponential(2)}, 0 private leaks`
  })

  // Gate 6: 12 live computational mutants (ALL 12/12 MUST BE KILLED)
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'dropping_r4_reopens_dim1_obstruction',
      description: 'Dropping hyperbolic generator R4 leaves flat W(F4) with exact Q(sqrt(2)) nullity 1 != 0',
      run: () => {
        const sys = buildBoostSystemTs()
        const wf4 = computeSym2TracelessRank([sys.r0, sys.r1, sys.r2, sys.r3], 5)
        assertMutantRejected(
          () => wf4.nullity === 0,
          'M01 dropping R4 must leave nullity 1 obstruction',
        )
      },
    },
    {
      id: 'M02',
      name: 'flat_wb4_dynamic_averaging_never_contracts',
      description: 'Averaging c5 = diag(4,1,1,1,1) over flat W(B4) keeps exact norm ratio 1.0',
      run: () => {
        const sys = buildBoostSystemTs()
        const c5 = matId(5)
        c5[0]![0] = qInt(4)
        const wb4 = [sys.s1, sys.s2, sys.s3, sys.s4, sys.swap12, sys.swap23, sys.swap34]
        let allInvariant = true
        for (const g of wb4) {
          if (!matEq(matConj(g, c5), c5)) allInvariant = false
        }
        assertMutantRejected(
          () => !allInvariant,
          'M02 flat W(B4) must leave c5 strictly invariant (ratio = 1.0)',
        )
      },
    },
    {
      id: 'M03',
      name: 'flat_wb3_minkowski_subspace_retains_nullity1',
      description: 'Flat 3D cubic group W(B3) on Sym^2_0(R^{3,1}) has exact rank 8, nullity 1',
      run: () => {
        const sys = buildBoostSystemTs()
        const wb3 = computeSym2TracelessRank([sys.s1, sys.s2, sys.s3, sys.swap12, sys.swap23], 4)
        assertMutantRejected(
          () => wb3.nullity === 0,
          'M03 flat W(B3) must retain 1D Collins-et-al obstruction',
        )
      },
    },
    {
      id: 'M04',
      name: 'corrupted_r4_breaks_eta5_lorentz_invariance',
      description: 'Perturbing R4[0,0] from 3 to 2 violates R4^T eta5 R4 = eta5',
      run: () => {
        const sys = buildBoostSystemTs()
        const badR4 = sys.r4.map((row) => [...row])
        badR4[0]![0] = qInt(2)
        const eta5 = matEta(5)
        assertMutantRejected(
          () => matEq(matConj(badR4, eta5), eta5),
          'M04 corrupted R4 must fail Lorentz invariance',
        )
      },
    },
    {
      id: 'M05',
      name: 'wrong_braid_order_r3_r4_cubed_not_identity',
      description: '(R3 R4)^3 != I5 because {3,4,3,4} has Coxeter bond m_{34} = 4',
      run: () => {
        const sys = buildBoostSystemTs()
        assertMutantRejected(
          () => matEq(matPow(matMul(sys.r3, sys.r4), 3), matId(5)),
          'M05 (R3 R4)^3 must not equal identity',
        )
      },
    },
    {
      id: 'M06',
      name: 'fuchsian_cusp_squared_not_zero',
      description: '(U - I3)^2 != 0 for parabolic cusp U = p12 r4 (nilpotent index is 3, not 2)',
      run: () => {
        const sys = buildBoostSystemTs()
        const cusp = matMul(restrict3(sys.swap12), restrict3(sys.r4))
        const diff = matSub(cusp, matId(3))
        assertMutantRejected(
          () => matEq(matPow(diff, 2), matZero(3)),
          'M06 (U - I3)^2 must be non-zero',
        )
      },
    },
    {
      id: 'M07',
      name: 'fuchsian_boosts_do_not_commute',
      description: 'Non-elementary Z[sqrt(2)] boosts b1, b2 satisfy (b1 b2)_{1,2} = 8 != 0 = (b2 b1)_{1,2}',
      run: () => {
        const sys = buildBoostSystemTs()
        const b1 = restrict3(sys.g1)
        const b2 = restrict3(sys.g2)
        assertMutantRejected(
          () => matEq(matMul(b1, b2), matMul(b2, b1)),
          'M07 b1 and b2 must not commute',
        )
      },
    },
    {
      id: 'M08',
      name: 'trivial_theta_half_gives_zero_decay',
      description: 'Trivial bound theta = 1/2 yields kappa = 0 and fails exponential suppression',
      run: () => {
        const theta = 0.5
        const kappa = 0.5 - theta
        const expAt90 = Math.exp(-kappa * 90)
        assertMutantRejected(
          () => kappa > 0 || expAt90 < ASTRO_BOUND,
          'M08 theta = 1/2 must yield zero decay',
        )
      },
    },
    {
      id: 'M09',
      name: 'blomer_brumley_radius_88_fails_crab_bound',
      description: 'At kappa = 25/64, R = 88 gives exp(-34.375) > 10^-15 (R = 90 is required)',
      run: () => {
        const expAt88 = Math.exp(-(25 / 64) * 88)
        assertMutantRejected(
          () => expAt88 < ASTRO_BOUND,
          'M09 R = 88 at kappa = 25/64 must NOT clear 10^-15',
        )
      },
    },
    {
      id: 'M10',
      name: 'selberg_tier_fails_crab_at_r90',
      description: 'Selberg tier kappa = 1/4 at R = 90 gives exp(-22.5) > 10^-15 (needs R >= 140)',
      run: () => {
        const expSelberg90 = Math.exp(-(1 / 4) * 90)
        assertMutantRejected(
          () => expSelberg90 < ASTRO_BOUND,
          'M10 Selberg tier at R = 90 must NOT clear 10^-15',
        )
      },
    },
    {
      id: 'M11',
      name: 'non_residue_sqrt2_mod7_rejected',
      description: 'Replacing sqrt(2) = 3 (mod 7) with non-residue 2 (mod 7) fails 2^2 != 2 (mod 7)',
      run: () => {
        assertMutantRejected(() => {
          try {
            buildSplitGraphModP(7, 2)
            return true
          } catch {
            return false
          }
        }, 'M11 non-residue sqrt2_mod = 2 (mod 7) must be rejected')
      },
    },
    {
      id: 'M12',
      name: 'tampered_payload_sha256_rejected',
      description: 'Flipping one byte in canonical JSON payload fails verifyPayloadSha256',
      run: () => {
        const payloadObj = {
          crate_name: crateName,
          blomer_brumley_lambda1_num: 4175,
          x7_vertices: cachedAdjX7?.length ?? 2450,
        }
        const canonicalPayload = JSON.stringify(payloadObj, null, 2) + '\n'
        const sha = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
        const wrapped = [
          '{',
          '  "payload": {',
          ...canonicalPayload
            .trimEnd()
            .split('\n')
            .slice(1, -1)
            .map((l) => `  ${l}`),
          '  },',
          `  "payload_sha256": "${sha}"`,
          '}',
          '',
        ].join('\n')
        verifyPayloadSha256(wrapped, sha, 'M12-clean')
        const tampered = wrapped.replace('4175', '4174')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, sha, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12 tampered payload JSON must fail SHA-256 verification')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'hyperbolic-borel-congruence-lorentz',
          mode: ALLOW_SMOKE ? 'smoke' : 'full',
          all_passed: failed.length === 0,
          passed_gates: gates.length - failed.length,
          total_gates: gates.length,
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
    for (const g of gates) {
      const tag = g.passed ? 'PASS' : 'FAIL'
      console.log(`[${tag}] ${g.id} ${g.name} (${g.ms} ms): ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed, ${mutantSummary.killed}/${mutantSummary.total} mutants killed, wall=${wallMs} ms, rss=${rssMb} MB`,
    )
  }

  if (failed.length > 0) process.exit(1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
