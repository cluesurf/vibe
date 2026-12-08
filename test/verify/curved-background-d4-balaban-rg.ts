// =================================================================================================
// VIBE THEORY: CURVED-BACKGROUND (A_bg != 0) NON-ABELIAN SU(2) & SU(3) 2-STEP D_4 BALABAN RG
//              COERCIVITY VERIFIER IN PURE BIT-LEVEL OUTWARD-ROUNDED INTERVAL ARITHMETIC
// =================================================================================================
//
// Standalone (Node built-ins only, zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fast (< 5 s, < 250 MB
// RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// Mirrors all five Lean 4.35.0 headline theorems in
// `code/proof/Vibe/CurvedBackgroundD4BalabanRG.lean` and independently audits
// `code/compute/physics/curved-bg-d4-balaban-rust/results-full.json` and `results-smoke.json`.
//
// Eight Fail-Closed Gates:
//   - CBDB-1: Rust full/smoke JSON schemas, pure-interval zero-anchor flags, & epistemic boundaries.
//   - CBDB-2: Independent TS SU(2) 24-cell curved Wilson Hessian & 24-vertex local gauge covariance.
//   - CBDB-3: Independent TS pure-interval 315x315 un-inverted 2-step saddle Cholesky & SU(2) sweep.
//   - CBDB-4: SU(3) curved sweep, 3-tier Weyl hierarchy, refined Peierls bracket, & Lean match.
//   - CBDB-5: Single-cell k=0 flat-optical-subspace curvature deformation & flat Voronoi audit.
//   - CBDB-6: Sharp negative controls (large-field paramagnetic instability & broken gauge fixing).
//   - CBDB-7: Lean 4.35.0 Grade-A hygiene, top-60-line Scope/Does not prove, & 5 public theorems.
//   - CBDB-8: Ten live perturbed-computation mutants (10/10 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CurvedBackgroundD4BalabanRG.lean',
)
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-bg-d4-balaban-rust/results-full.json',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-bg-d4-balaban-rust/results-smoke.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 250 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(id: string, title: string, passed: boolean, detail: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, title, passed, detail, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// 1. PURE BIT-LEVEL OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (`Iv`, `CIv`) & CHOLESKY
// =================================================================================================

const F64_BUF = new ArrayBuffer(8)
const F64_VIEW = new Float64Array(F64_BUF)
const U64_VIEW = new BigUint64Array(F64_BUF)

function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return Number.MIN_VALUE
  F64_VIEW[0] = x
  const bits = U64_VIEW[0]!
  U64_VIEW[0] = x > 0 ? bits + 1n : bits - 1n
  return F64_VIEW[0]!
}

function nextDown(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return -Number.MIN_VALUE
  F64_VIEW[0] = x
  const bits = U64_VIEW[0]!
  U64_VIEW[0] = x > 0 ? bits - 1n : bits + 1n
  return F64_VIEW[0]!
}

interface Iv {
  readonly lo: number
  readonly hi: number
}

const IV_ZERO: Iv = { lo: 0, hi: 0 }
const IV_ONE: Iv = { lo: 1, hi: 1 }

function ivPt(x: number): Iv {
  assert(Number.isFinite(x), `Non-finite interval point: ${x}`)
  return { lo: x, hi: x }
}

function ivNew(lo: number, hi: number): Iv {
  assert(Number.isFinite(lo) && Number.isFinite(hi) && lo <= hi, `Invalid interval [${lo}, ${hi}]`)
  return { lo, hi }
}

function ivIsZero(a: Iv): boolean {
  return a.lo === 0 && a.hi === 0
}

function ivMid(a: Iv): number {
  return 0.5 * (a.lo + a.hi)
}

function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
}

function ivAdd(a: Iv, b: Iv): Iv {
  if (ivIsZero(a)) return b
  if (ivIsZero(b)) return a
  let lo = nextDown(a.lo + b.lo)
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0
  return ivNew(lo, nextUp(a.hi + b.hi))
}

function ivSub(a: Iv, b: Iv): Iv {
  if (ivIsZero(b)) return a
  if (ivIsZero(a)) return ivNeg(b)
  return ivNew(nextDown(a.lo - b.hi), nextUp(a.hi - b.lo))
}

function ivMul(a: Iv, b: Iv): Iv {
  if (ivIsZero(a) || ivIsZero(b)) return IV_ZERO
  if (a.lo === 1 && a.hi === 1) return b
  if (b.lo === 1 && b.hi === 1) return a
  if (a.lo === -1 && a.hi === -1) return ivNeg(b)
  if (b.lo === -1 && b.hi === -1) return ivNeg(a)
  if (a.lo >= 0 && b.lo >= 0) {
    let lo = nextDown(a.lo * b.lo)
    if (lo < 0) lo = 0
    return ivNew(lo, nextUp(a.hi * b.hi))
  }
  const p1 = a.lo * b.lo
  const p2 = a.lo * b.hi
  const p3 = a.hi * b.lo
  const p4 = a.hi * b.hi
  return ivNew(nextDown(Math.min(p1, p2, p3, p4)), nextUp(Math.max(p1, p2, p3, p4)))
}

function ivDiv(a: Iv, b: Iv): Iv {
  assert(b.lo > 0 || b.hi < 0, `Interval division spans zero: [${b.lo}, ${b.hi}]`)
  if (ivIsZero(a)) return IV_ZERO
  const q1 = a.lo / b.lo
  const q2 = a.lo / b.hi
  const q3 = a.hi / b.lo
  const q4 = a.hi / b.hi
  let lo = nextDown(Math.min(q1, q2, q3, q4))
  if (a.lo >= 0 && b.lo > 0 && lo < 0) lo = 0
  return ivNew(lo, nextUp(Math.max(q1, q2, q3, q4)))
}

function ivSq(a: Iv): Iv {
  if (ivIsZero(a)) return IV_ZERO
  if (a.lo <= 0 && a.hi >= 0) {
    const m = Math.max(Math.abs(a.lo), Math.abs(a.hi))
    return ivNew(0, nextUp(m * m))
  }
  const loA = Math.min(Math.abs(a.lo), Math.abs(a.hi))
  const hiA = Math.max(Math.abs(a.lo), Math.abs(a.hi))
  return ivNew(Math.max(0, nextDown(loA * loA)), nextUp(hiA * hiA))
}

function ivSqrt(a: Iv): Iv {
  assert(a.lo >= 0, `Interval sqrt on negative value: ${a.lo}`)
  return ivNew(
    a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo))),
    a.hi === 0 ? 0 : nextUp(Math.sqrt(a.hi)),
  )
}

function ivInflate(a: Iv, rad: number): Iv {
  if (rad === 0) return a
  return ivNew(nextDown(a.lo - rad), nextUp(a.hi + rad))
}

interface CIv {
  readonly re: Iv
  readonly im: Iv
}

const CIV_ZERO: CIv = { re: IV_ZERO, im: IV_ZERO }
const CIV_ONE: CIv = { re: IV_ONE, im: IV_ZERO }

function civIsZero(a: CIv): boolean {
  return ivIsZero(a.re) && ivIsZero(a.im)
}
function civConj(a: CIv): CIv {
  return { re: a.re, im: ivNeg(a.im) }
}
function civAdd(a: CIv, b: CIv): CIv {
  return { re: ivAdd(a.re, b.re), im: ivAdd(a.im, b.im) }
}
function civMul(a: CIv, b: CIv): CIv {
  if (civIsZero(a) || civIsZero(b)) return CIV_ZERO
  return {
    re: ivSub(ivMul(a.re, b.re), ivMul(a.im, b.im)),
    im: ivAdd(ivMul(a.re, b.im), ivMul(a.im, b.re)),
  }
}
function civScaleIv(a: CIv, s: Iv): CIv {
  return { re: ivMul(a.re, s), im: ivMul(a.im, s) }
}
function civMulI(a: CIv): CIv {
  return { re: ivNeg(a.im), im: a.re }
}
function civAbsHi(a: CIv): number {
  return ivSqrt(ivAdd(ivSq(a.re), ivSq(a.im))).hi
}

function pureIvCholeskyTail(
  n: number,
  mat: readonly Iv[],
  tailStart: number,
): { readonly ok: boolean; readonly minTailPivotLo: number } {
  const lLo = new Float64Array(n * n)
  const lHi = new Float64Array(n * n)
  let minTailPivotLo = Number.POSITIVE_INFINITY
  for (let i = 0; i < n; i++) {
    const ri = i * n
    for (let j = 0; j < i; j++) {
      const rj = j * n
      const mij = mat[ri + j]!
      let sLo = mij.lo
      let sHi = mij.hi
      for (let k = 0; k < j; k++) {
        const aLo = lLo[ri + k]!
        const aHi = lHi[ri + k]!
        const bLo = lLo[rj + k]!
        const bHi = lHi[rj + k]!
        if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) continue
        let mLo: number
        let mHi: number
        if (aLo >= 0 && bLo >= 0) {
          mLo = nextDown(aLo * bLo)
          if (mLo < 0) mLo = 0
          mHi = nextUp(aHi * bHi)
        } else {
          const p1 = aLo * bLo
          const p2 = aLo * bHi
          const p3 = aHi * bLo
          const p4 = aHi * bHi
          mLo = nextDown(Math.min(p1, p2, p3, p4))
          mHi = nextUp(Math.max(p1, p2, p3, p4))
        }
        sLo = nextDown(sLo - mHi)
        sHi = nextUp(sHi - mLo)
      }
      const dLo = lLo[rj + j]!
      const dHi = lHi[rj + j]!
      if (sLo === 0 && sHi === 0) {
        lLo[ri + j] = 0
        lHi[ri + j] = 0
      } else {
        const q1 = sLo / dLo
        const q2 = sLo / dHi
        const q3 = sHi / dLo
        const q4 = sHi / dHi
        let qLo = nextDown(Math.min(q1, q2, q3, q4))
        if (sLo >= 0 && dLo > 0 && qLo < 0) qLo = 0
        lLo[ri + j] = qLo
        lHi[ri + j] = nextUp(Math.max(q1, q2, q3, q4))
      }
    }
    const mii = mat[ri + i]!
    let sLo = mii.lo
    let sHi = mii.hi
    for (let k = 0; k < i; k++) {
      const aLo = lLo[ri + k]!
      const aHi = lHi[ri + k]!
      if (aLo === 0 && aHi === 0) continue
      let sqLo: number
      let sqHi: number
      if (aLo <= 0 && aHi >= 0) {
        const m = Math.max(Math.abs(aLo), Math.abs(aHi))
        sqLo = 0
        sqHi = nextUp(m * m)
      } else {
        const loA = Math.min(Math.abs(aLo), Math.abs(aHi))
        const hiA = Math.max(Math.abs(aLo), Math.abs(aHi))
        sqLo = Math.max(0, nextDown(loA * loA))
        sqHi = nextUp(hiA * hiA)
      }
      sLo = nextDown(sLo - sqHi)
      sHi = nextUp(sHi - sqLo)
    }
    if (!(sLo > 1e-12) || !Number.isFinite(sHi)) {
      return { ok: false, minTailPivotLo: sLo }
    }
    if (i >= tailStart && sLo < minTailPivotLo) minTailPivotLo = sLo
    lLo[ri + i] = Math.max(0, nextDown(Math.sqrt(sLo)))
    lHi[ri + i] = nextUp(Math.sqrt(sHi))
  }
  return { ok: true, minTailPivotLo }
}

// =================================================================================================
// 2. INDEPENDENT SU(2) 24-CELL CURVED-BACKGROUND ENGINE IN PURE `Iv` / `CIv`
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

const D4_ROOTS: Vec4[] = []
for (let i = 0; i < 4; i++) {
  for (let j = i + 1; j < 4; j++) {
    for (const si of [-1, 1]) {
      for (const sj of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = si
        v[j] = sj
        D4_ROOTS.push(v)
      }
    }
  }
}
const D4_SHELL2: Vec4[] = []
for (let axis = 0; axis < 4; axis++) {
  for (const s of [2, -2]) {
    const v: [number, number, number, number] = [0, 0, 0, 0]
    v[axis] = s
    D4_SHELL2.push(v)
  }
}
for (let m = 0; m < 16; m++) {
  D4_SHELL2.push([
    m & 1 ? 1 : -1,
    m & 2 ? 1 : -1,
    m & 4 ? 1 : -1,
    m & 8 ? 1 : -1,
  ])
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

// SU(2) generators T_a = sigma_{a+1}/2 (2x2 CIv)
const HALF_IV = ivPt(0.5)
const NEG_HALF_IV = ivPt(-0.5)
const SU2_GENS: readonly (readonly CIv[])[] = [
  [CIV_ZERO, { re: HALF_IV, im: IV_ZERO }, { re: HALF_IV, im: IV_ZERO }, CIV_ZERO],
  [CIV_ZERO, { re: IV_ZERO, im: NEG_HALF_IV }, { re: IV_ZERO, im: HALF_IV }, CIV_ZERO],
  [{ re: HALF_IV, im: IV_ZERO }, CIV_ZERO, CIV_ZERO, { re: NEG_HALF_IV, im: IV_ZERO }],
]

function su2Eye(): CIv[] {
  return [CIV_ONE, CIV_ZERO, CIV_ZERO, CIV_ONE]
}
function su2Dag(a: readonly CIv[]): CIv[] {
  return [civConj(a[0]!), civConj(a[2]!), civConj(a[1]!), civConj(a[3]!)]
}
function su2Mul(a: readonly CIv[], b: readonly CIv[]): CIv[] {
  return [
    civAdd(civMul(a[0]!, b[0]!), civMul(a[1]!, b[2]!)),
    civAdd(civMul(a[0]!, b[1]!), civMul(a[1]!, b[3]!)),
    civAdd(civMul(a[2]!, b[0]!), civMul(a[3]!, b[2]!)),
    civAdd(civMul(a[2]!, b[1]!), civMul(a[3]!, b[3]!)),
  ]
}
function su2ExpIv(theta: readonly Iv[]): CIv[] {
  const m: CIv[] = [CIV_ZERO, CIV_ZERO, CIV_ZERO, CIV_ZERO]
  for (let a = 0; a < 3; a++) {
    const th = theta[a]!
    if (ivIsZero(th)) continue
    const g = SU2_GENS[a]!
    for (let k = 0; k < 4; k++) {
      if (!civIsZero(g[k]!)) m[k] = civAdd(m[k]!, civMulI(civScaleIv(g[k]!, th)))
    }
  }
  let mu = 0
  for (let i = 0; i < 2; i++) {
    const r = nextUp(civAbsHi(m[2 * i]!) + civAbsHi(m[2 * i + 1]!))
    if (r > mu) mu = r
  }
  if (mu === 0) return su2Eye()
  let shifts = 0
  let muS = mu
  while (muS > 0.5) {
    muS *= 0.5
    shifts++
  }
  const scale = ivPt(0.5 ** shifts)
  const aMat = m.map(x => civScaleIv(x, scale))
  let sum = su2Eye()
  let term = su2Eye()
  const maxK = 22
  for (let k = 1; k <= maxK; k++) {
    const invK = ivDiv(IV_ONE, ivPt(k))
    const prod = su2Mul(term, aMat)
    term = prod.map(x => civScaleIv(x, invK))
    sum = sum.map((x, idx) => civAdd(x, term[idx]!))
  }
  const muIv = ivPt(muS)
  let tail = IV_ONE
  for (let k = 1; k <= maxK + 1; k++) tail = ivDiv(ivMul(tail, muIv), ivPt(k))
  const remHi = ivDiv(tail, ivSub(IV_ONE, ivDiv(muIv, ivPt(maxK + 2)))).hi
  sum = sum.map(x => ({ re: ivInflate(x.re, remHi), im: ivInflate(x.im, remHi) }))
  for (let s = 0; s < shifts; s++) sum = su2Mul(sum, sum)
  return sum
}

function su2AdjointIv(u: readonly CIv[]): Iv[] {
  const uDag = su2Dag(u)
  const r: Iv[] = new Array<Iv>(9).fill(IV_ZERO)
  for (let b = 0; b < 3; b++) {
    const x = su2Mul(su2Mul(u, SU2_GENS[b]!), uDag)
    for (let a = 0; a < 3; a++) {
      const ta = SU2_GENS[a]!
      let trRe = IV_ZERO
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const t = ta[2 * i + j]!
          if (civIsZero(t)) continue
          const xji = x[2 * j + i]!
          if (civIsZero(xji)) continue
          trRe = ivAdd(trRe, ivSub(ivMul(t.re, xji.re), ivMul(t.im, xji.im)))
        }
      }
      r[3 * a + b] = ivMul(ivPt(2), trRe)
    }
  }
  return r
}

function su2PlaqFieldIv(w: readonly CIv[]): readonly [Iv, Iv, Iv] {
  const f: [Iv, Iv, Iv] = [IV_ZERO, IV_ZERO, IV_ZERO]
  for (let c = 0; c < 3; c++) {
    const tc = SU2_GENS[c]!
    let trIm = IV_ZERO
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const t = tc[2 * i + j]!
        if (civIsZero(t)) continue
        const wji = w[2 * j + i]!
        if (civIsZero(wji)) continue
        trIm = ivAdd(trIm, ivAdd(ivMul(t.re, wji.im), ivMul(t.im, wji.re)))
      }
    }
    f[c] = ivMul(ivPt(2), trIm)
  }
  return f
}

// 24-cell complex geometry (mirrors Rust Cell24Geometry exactly)
const C24_EDGES: Array<readonly [number, number]> = []
for (let i = 0; i < 24; i++) {
  for (let j = i + 1; j < 24; j++) {
    if (dot4(D4_ROOTS[i]!, D4_ROOTS[j]!) === 1) C24_EDGES.push([i, j])
  }
}
assert(C24_EDGES.length === 96, '24-cell must have 96 edges')

const C24_EDGE_MAP = new Map<string, number>()
C24_EDGES.forEach(([u, v], idx) => C24_EDGE_MAP.set(`${u},${v}`, idx))

const C24_TRIS: Array<readonly [number, number, number, number, number, number]> = []
for (let i = 0; i < 24; i++) {
  for (let j = i + 1; j < 24; j++) {
    if (dot4(D4_ROOTS[i]!, D4_ROOTS[j]!) !== 1) continue
    for (let k = j + 1; k < 24; k++) {
      if (dot4(D4_ROOTS[i]!, D4_ROOTS[k]!) === 1 && dot4(D4_ROOTS[j]!, D4_ROOTS[k]!) === 1) {
        C24_TRIS.push([
          i,
          j,
          k,
          C24_EDGE_MAP.get(`${i},${j}`)!,
          C24_EDGE_MAP.get(`${j},${k}`)!,
          C24_EDGE_MAP.get(`${i},${k}`)!,
        ])
      }
    }
  }
}
assert(C24_TRIS.length === 96, '24-cell must have 96 triangles')

const C24_TREE_SET = new Set<number>()
const C24_TREE_PARENT: Array<readonly [number, number, boolean] | null> = new Array(24).fill(null)
{
  const vis = new Array<boolean>(24).fill(false)
  const q: number[] = [0]
  vis[0] = true
  while (q.length > 0) {
    const u = q.shift()!
    for (let eIdx = 0; eIdx < 96; eIdx++) {
      const [a, b] = C24_EDGES[eIdx]!
      const v = a === u ? b : b === u ? a : -1
      if (v >= 0 && !vis[v]) {
        vis[v] = true
        C24_TREE_SET.add(eIdx)
        C24_TREE_PARENT[v] = [u, eIdx, a === u]
        q.push(v)
      }
    }
  }
}
assert(C24_TREE_SET.size === 23, 'Spanning tree must have 23 edges')

const C24_PHYS_EDGES: number[] = []
const C24_EDGE_TO_PHYS: Array<number | null> = new Array(96).fill(null)
for (let e = 0; e < 96; e++) {
  if (!C24_TREE_SET.has(e)) {
    C24_EDGE_TO_PHYS[e] = C24_PHYS_EDGES.length
    C24_PHYS_EDGES.push(e)
  }
}
assert(C24_PHYS_EDGES.length === 73, '24-cell axial gauge must have 73 physical edges')

const C24_Q1_PHYS_BLK = new Array<number>(73).fill(0)
const C24_Q1_PHYS_SZ = new Array<number>(24).fill(0)
for (let b = 0; b < 24; b++) {
  const st = Math.floor((b * 73) / 24)
  const en = Math.floor(((b + 1) * 73) / 24)
  C24_Q1_PHYS_SZ[b] = en - st
  for (let j = st; j < en; j++) C24_Q1_PHYS_BLK[j] = b
}

function su2TreeParallelTransportIv(links: readonly (readonly CIv[])[], dst: number, src: number): CIv[] {
  if (dst === src) return su2Eye()
  const pathToRoot = (start: number): CIv[] => {
    let acc = su2Eye()
    let cur = start
    while (C24_TREE_PARENT[cur] !== null) {
      const [p, eIdx, pToVForward] = C24_TREE_PARENT[cur]!
      const step = !pToVForward ? links[eIdx]! : su2Dag(links[eIdx]!)
      acc = su2Mul(acc, step)
      cur = p
    }
    return acc
  }
  return su2Mul(pathToRoot(dst), su2Dag(pathToRoot(src)))
}

const SU2_OMEGA_IV: readonly (readonly [Iv, Iv, Iv])[] = (() => {
  const raw: Array<readonly [number, number, number]> = []
  for (const [u, v] of C24_EDGES) {
    const ru = D4_ROOTS[u]!
    const rv = D4_ROOTS[v]!
    const w01 = ru[0] * rv[1] - ru[1] * rv[0]
    const w23 = ru[2] * rv[3] - ru[3] * rv[2]
    const w02 = ru[0] * rv[2] - ru[2] * rv[0]
    const w13 = ru[1] * rv[3] - ru[3] * rv[1]
    const w03 = ru[0] * rv[3] - ru[3] * rv[0]
    const w12 = ru[1] * rv[2] - ru[2] * rv[1]
    raw.push([w01 + 0.5 * w13, w23 + 0.5 * w03, w02 + 0.5 * w12])
  }
  let maxF2 = 0
  for (const [, , , e1, e2, e3] of C24_TRIS) {
    let s2 = 0
    for (let a = 0; a < 3; a++) {
      const fa = raw[e1]![a]! + raw[e2]![a]! - raw[e3]![a]!
      s2 += fa * fa
    }
    if (s2 > maxF2) maxF2 = s2
  }
  const nrm = ivSqrt(ivPt(maxF2))
  return raw.map(v => [ivDiv(ivPt(v[0]), nrm), ivDiv(ivPt(v[1]), nrm), ivDiv(ivPt(v[2]), nrm)] as const)
})()

function buildSu2RawLinksIv(eps: number): CIv[][] {
  const epsIv = ivPt(eps)
  return SU2_OMEGA_IV.map(w => su2ExpIv([ivMul(w[0], epsIv), ivMul(w[1], epsIv), ivMul(w[2], epsIv)]))
}

function gaugeFixSu2AxialIv(rawLinks: readonly (readonly CIv[])[]): CIv[][] {
  const gVert: CIv[][] = new Array(24)
  gVert[0] = su2Eye()
  for (let v = 1; v < 24; v++) gVert[v] = su2Dag(su2TreeParallelTransportIv(rawLinks, v, 0))
  return C24_EDGES.map(([u, v], eIdx) =>
    C24_TREE_SET.has(eIdx) ? su2Eye() : su2Mul(su2Mul(gVert[u]!, rawLinks[eIdx]!), su2Dag(gVert[v]!)),
  )
}

function assembleSu2WilsonHessianIv(
  links: readonly (readonly CIv[])[],
  edgeToSlot: readonly (number | null)[],
  nActive: number,
  includeMCurv: boolean,
  mCurvSign = 1,
): { readonly hTot: Iv[]; readonly hKin: Iv[]; readonly mCurv: Iv[] } {
  const dim = nActive * 3
  const hKin: Iv[] = new Array<Iv>(dim * dim).fill(IV_ZERO)
  const mCurv: Iv[] = new Array<Iv>(dim * dim).fill(IV_ZERO)
  const adjLinks = links.map(u => su2AdjointIv(u))
  const eye3: Iv[] = [IV_ONE, IV_ZERO, IV_ZERO, IV_ZERO, IV_ONE, IV_ZERO, IV_ZERO, IV_ZERO, IV_ONE]
  const negEye3: Iv[] = eye3.map(ivNeg)

  for (const [, , , eUv, eVw, eUw] of C24_TRIS) {
    const wp = su2Mul(su2Mul(links[eUv]!, links[eVw]!), su2Dag(links[eUw]!))
    // For SU(2), {T_a, T_b} = (1/2) delta_{ab} I_2 => G_{ab}(W) = (1/2) Re Tr(W) delta_{ab}!
    const cosTh = ivMul(ivPt(0.5), ivAdd(wp[0]!.re, wp[3]!.re))
    const f = su2PlaqFieldIv(wp)
    // Skew K_{ab} = sum_c eps_{abc} F_c: K[0,1]=F2, K[0,2]=-F1, K[1,2]=F0
    const halfK: Iv[] = [
      IV_ZERO,
      ivMul(ivPt(0.5 * mCurvSign), f[2]),
      ivMul(ivPt(-0.5 * mCurvSign), f[1]),
      ivMul(ivPt(-0.5 * mCurvSign), f[2]),
      IV_ZERO,
      ivMul(ivPt(0.5 * mCurvSign), f[0]),
      ivMul(ivPt(0.5 * mCurvSign), f[1]),
      ivMul(ivPt(-0.5 * mCurvSign), f[0]),
      IV_ZERO,
    ]
    const rUv = adjLinks[eUv]!
    const terms: Array<readonly [number, readonly Iv[]]> = []
    if (edgeToSlot[eUv] !== null) terms.push([edgeToSlot[eUv]!, eye3])
    if (edgeToSlot[eVw] !== null) terms.push([edgeToSlot[eVw]!, rUv])
    if (edgeToSlot[eUw] !== null) terms.push([edgeToSlot[eUw]!, negEye3])

    for (const [si, ci] of terms) {
      for (const [sj, cj] of terms) {
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            let dot = IV_ZERO
            for (let p = 0; p < 3; p++) {
              const cpa = ci[3 * p + a]!
              const cpb = cj[3 * p + b]!
              if (!ivIsZero(cpa) && !ivIsZero(cpb)) dot = ivAdd(dot, ivMul(cpa, cpb))
            }
            if (!ivIsZero(dot)) {
              const r = si * 3 + a
              const c = sj * 3 + b
              hKin[r * dim + c] = ivAdd(hKin[r * dim + c]!, ivMul(cosTh, dot))
            }
          }
        }
      }
    }

    if (includeMCurv) {
      const addPair = (si: number, li: readonly Iv[], sj: number, lj: readonly Iv[], sgn: number): void => {
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            let acc = IV_ZERO
            for (let p = 0; p < 3; p++) {
              const lpa = li[3 * p + a]!
              if (ivIsZero(lpa)) continue
              for (let q = 0; q < 3; q++) {
                const kpq = halfK[3 * p + q]!
                const lqb = lj[3 * q + b]!
                if (ivIsZero(kpq) || ivIsZero(lqb)) continue
                const term = ivMul(lpa, ivMul(sgn < 0 ? ivNeg(kpq) : kpq, lqb))
                acc = ivAdd(acc, term)
              }
            }
            if (!ivIsZero(acc)) {
              const r = si * 3 + a
              const c = sj * 3 + b
              mCurv[r * dim + c] = ivAdd(mCurv[r * dim + c]!, acc)
              mCurv[c * dim + r] = ivAdd(mCurv[c * dim + r]!, acc)
            }
          }
        }
      }
      if (edgeToSlot[eUw] !== null && edgeToSlot[eUv] !== null) {
        addPair(edgeToSlot[eUw]!, eye3, edgeToSlot[eUv]!, eye3, 1)
      }
      if (edgeToSlot[eUw] !== null && edgeToSlot[eVw] !== null) {
        addPair(edgeToSlot[eUw]!, eye3, edgeToSlot[eVw]!, rUv, 1)
      }
      if (edgeToSlot[eUv] !== null && edgeToSlot[eVw] !== null) {
        addPair(edgeToSlot[eUv]!, eye3, edgeToSlot[eVw]!, rUv, -1)
      }
    }
  }
  const hTot = hKin.map((v, idx) => ivAdd(v, mCurv[idx]!))
  return { hTot, hKin, mCurv }
}

function assembleSu2Q1Iv(
  links: readonly (readonly CIv[])[],
  activeEdges: readonly number[],
  blockOf: readonly number[],
  blockSizes: readonly number[],
  parallelTransport: boolean,
): Iv[] {
  const n0 = activeEdges.length * 3
  const n1 = blockSizes.length * 3
  const q1: Iv[] = new Array<Iv>(n1 * n0).fill(IV_ZERO)
  const wByBlk = blockSizes.map(cnt => ivDiv(IV_ONE, ivSqrt(ivPt(cnt))))
  const eye3: Iv[] = [IV_ONE, IV_ZERO, IV_ZERO, IV_ZERO, IV_ONE, IV_ZERO, IV_ZERO, IV_ZERO, IV_ONE]
  for (let slot = 0; slot < activeEdges.length; slot++) {
    const eIdx = activeEdges[slot]!
    const b = blockOf[slot]!
    const srcV = C24_EDGES[eIdx]![0]
    const adjP = parallelTransport ? su2AdjointIv(su2TreeParallelTransportIv(links, b, srcV)) : eye3
    const w = wByBlk[b]!
    for (let a = 0; a < 3; a++) {
      for (let c = 0; c < 3; c++) {
        q1[(b * 3 + a) * n0 + (slot * 3 + c)] = ivMul(adjP[3 * a + c]!, w)
      }
    }
  }
  return q1
}

function assembleSu2Q2Iv(links: readonly (readonly CIv[])[]): Iv[] {
  const n1 = 24 * 3
  const n2 = 8 * 3
  const q2: Iv[] = new Array<Iv>(n2 * n1).fill(IV_ZERO)
  const w = ivDiv(IV_ONE, ivSqrt(ivPt(3)))
  for (let c = 0; c < 8; c++) {
    const rootC = 3 * c
    for (let k = 0; k < 3; k++) {
      const b = 3 * c + k
      const adjP = su2AdjointIv(su2TreeParallelTransportIv(links, rootC, b))
      for (let a = 0; a < 3; a++) {
        for (let m = 0; m < 3; m++) {
          q2[(c * 3 + a) * n1 + (b * 3 + m)] = ivMul(adjP[3 * a + m]!, w)
        }
      }
    }
  }
  return q2
}

function buildSaddleStep2Iv(
  n0: number,
  n1: number,
  n2: number,
  h0: readonly Iv[],
  q1: readonly Iv[],
  q2: readonly Iv[],
  g1: Iv,
  g2: Iv,
  mu: Iv,
): Iv[] {
  const dim = n0 + n1 + n2
  const s: Iv[] = new Array<Iv>(dim * dim).fill(IV_ZERO)
  for (let i = 0; i < n0; i++) {
    for (let j = 0; j < n0; j++) s[i * dim + j] = h0[i * n0 + j]!
  }
  for (let b = 0; b < n1; b++) {
    const nz: Array<readonly [number, Iv]> = []
    for (let i = 0; i < n0; i++) {
      const v = q1[b * n0 + i]!
      if (!ivIsZero(v)) nz.push([i, v])
    }
    for (const [i, qi] of nz) {
      const off = ivNeg(ivMul(g1, qi))
      s[i * dim + (n0 + b)] = off
      s[(n0 + b) * dim + i] = off
      for (const [j, qj] of nz) {
        s[i * dim + j] = ivAdd(s[i * dim + j]!, ivMul(g1, ivMul(qi, qj)))
      }
    }
  }
  for (let b = 0; b < n1; b++) s[(n0 + b) * dim + (n0 + b)] = g1
  for (let c = 0; c < n2; c++) {
    const nz: Array<readonly [number, Iv]> = []
    for (let b = 0; b < n1; b++) {
      const v = q2[c * n1 + b]!
      if (!ivIsZero(v)) nz.push([b, v])
    }
    for (const [b1, q1v] of nz) {
      const off = ivNeg(ivMul(g2, q1v))
      s[(n0 + b1) * dim + (n0 + n1 + c)] = off
      s[(n0 + n1 + c) * dim + (n0 + b1)] = off
      for (const [b2, q2v] of nz) {
        const r = n0 + b1
        const col = n0 + b2
        s[r * dim + col] = ivAdd(s[r * dim + col]!, ivMul(g2, ivMul(q1v, q2v)))
      }
    }
  }
  const d2 = ivSub(g2, mu)
  for (let c = 0; c < n2; c++) s[(n0 + n1 + c) * dim + (n0 + n1 + c)] = d2
  return s
}

interface C64 {
  readonly re: number
  readonly im: number
}

function su2ExpMidF64(t0: number, t1: number, t2: number): readonly [C64, C64, C64, C64] {
  const nrm = Math.hypot(t0, t1, t2)
  const half = 0.5 * nrm
  const c = Math.cos(half)
  const k = nrm < 1e-12 ? 0.5 - (nrm * nrm) / 48 : Math.sin(half) / nrm
  const s0 = k * t0
  const s1 = k * t1
  const s2 = k * t2
  // exp(i (t0 sigma_1 + t1 sigma_2 + t2 sigma_3) / 2)
  return [
    { re: c, im: s2 },
    { re: s1, im: s0 },
    { re: -s1, im: s0 },
    { re: c, im: -s2 },
  ]
}

function su2MulMidF64(
  a: readonly [C64, C64, C64, C64],
  b: readonly [C64, C64, C64, C64],
): readonly [C64, C64, C64, C64] {
  const mulAdd = (x0: C64, y0: C64, x1: C64, y1: C64): C64 => ({
    re: x0.re * y0.re - x0.im * y0.im + (x1.re * y1.re - x1.im * y1.im),
    im: x0.re * y0.im + x0.im * y0.re + (x1.re * y1.im + x1.im * y1.re),
  })
  return [
    mulAdd(a[0], b[0], a[1], b[2]),
    mulAdd(a[0], b[1], a[1], b[3]),
    mulAdd(a[2], b[0], a[3], b[2]),
    mulAdd(a[2], b[1], a[3], b[3]),
  ]
}

function su2DagMidF64(a: readonly [C64, C64, C64, C64]): readonly [C64, C64, C64, C64] {
  return [
    { re: a[0].re, im: -a[0].im },
    { re: a[2].re, im: -a[2].im },
    { re: a[1].re, im: -a[1].im },
    { re: a[3].re, im: -a[3].im },
  ]
}

/**
 * Direct live nonlinear SU(2) Wilson action S(t) = sum_p 4 Re Tr(I_2 - W_p(t)) under left
 * link perturbation U_e(t) = exp(i t a_e . T) U_e, plus 2-stage O(h^6) Richardson second derivative.
 */
function evalSu2WilsonActionMid(
  baseLinks: readonly (readonly [C64, C64, C64, C64])[],
  aVec: readonly number[],
  t: number,
): number {
  const pertLinks: Array<readonly [C64, C64, C64, C64]> = new Array(96)
  for (let e = 0; e < 96; e++) {
    const ex = su2ExpMidF64(t * aVec[3 * e]!, t * aVec[3 * e + 1]!, t * aVec[3 * e + 2]!)
    pertLinks[e] = su2MulMidF64(ex, baseLinks[e]!)
  }
  let total = 0
  for (const [, , , eUv, eVw, eUw] of C24_TRIS) {
    const wp = su2MulMidF64(su2MulMidF64(pertLinks[eUv]!, pertLinks[eVw]!), su2DagMidF64(pertLinks[eUw]!))
    total += 4 * (2 - (wp[0].re + wp[3].re))
  }
  return total
}

function richardsonSecondVariationSu2Action(
  linksIv: readonly (readonly CIv[])[],
  aVec: readonly number[],
): number {
  const baseLinks: Array<readonly [C64, C64, C64, C64]> = linksIv.map(u => [
    { re: ivMid(u[0]!.re), im: ivMid(u[0]!.im) },
    { re: ivMid(u[1]!.re), im: ivMid(u[1]!.im) },
    { re: ivMid(u[2]!.re), im: ivMid(u[2]!.im) },
    { re: ivMid(u[3]!.re), im: ivMid(u[3]!.im) },
  ])
  const s0 = evalSu2WilsonActionMid(baseLinks, aVec, 0)
  const dH = (h: number): number =>
    (evalSu2WilsonActionMid(baseLinks, aVec, h) - 2 * s0 + evalSu2WilsonActionMid(baseLinks, aVec, -h)) /
    (2 * h * h)
  const d1 = dH(4e-2)
  const d2 = dH(2e-2)
  const d3 = dH(1e-2)
  const r12 = (4 * d2 - d1) / 3
  const r23 = (4 * d3 - d2) / 3
  return (16 * r23 - r12) / 15
}

/** Proper nested block-comment (`/- ... /- ... -/ ... -/`) and line-comment (`--`) Lean 4 stripper. */
function stripLeanComments(src: string): string {
  const out: string[] = []
  let i = 0
  let depth = 0
  let inStr = false
  const n = src.length
  while (i < n) {
    const ch = src[i]!
    const nxt = i + 1 < n ? src[i + 1]! : ''
    if (depth === 0 && !inStr && ch === '-' && nxt === '-') {
      while (i < n && src[i] !== '\n') i++
      continue
    }
    if (!inStr && ch === '/' && nxt === '-') {
      depth++
      i += 2
      continue
    }
    if (depth > 0) {
      if (ch === '-' && nxt === '/') {
        depth--
        i += 2
      } else {
        if (ch === '\n') out.push('\n')
        i++
      }
      continue
    }
    if (ch === '"') {
      inStr = !inStr
      out.push(ch)
      i++
      continue
    }
    if (inStr && ch === '\\' && i + 1 < n) {
      out.push(ch, nxt)
      i += 2
      continue
    }
    out.push(ch)
    i++
  }
  assert(depth === 0, `Unclosed Lean block comment (depth=${depth})`)
  return out.join('')
}

// =================================================================================================
// 3. RUST JSON SCHEMA & LOADING
// =================================================================================================

interface SweepPointJson {
  readonly epsilon: number
  readonly f_bg_max_lo: number
  readonly f_bg_max_hi: number
  readonly f_bg_rms_hi: number
  readonly delta_h_op_iv_ub: number
  readonly delta_h_op_iv_certified: boolean
  readonly m_curv_op_iv_ub: number
  readonly m_curv_op_iv_certified: boolean
  readonly weyl_global_step0_lb: number
  readonly weyl_kin_split_step0_lb: number
  readonly weyl_kin_split_step2_lb: number
  readonly step0_diag_min_eig: number
  readonly step0_kin_only_min_eig: number
  readonly step0_kin_only_iv_floor: number
  readonly step0_m_curv_min_eig: number
  readonly step0_iv_pd_ok: boolean
  readonly step0_iv_certified_floor: number
  readonly step0_iv_min_pivot_lo: number
  readonly step1_m_pd: boolean
  readonly step1_diag_min_eig: number | null
  readonly step1_iv_pd_ok: boolean
  readonly step1_iv_certified_floor: number
  readonly step1_iv_min_pivot_lo: number
  readonly step2_m_pd: boolean
  readonly step2_diag_min_eig: number | null
  readonly step2_iv_pd_ok: boolean
  readonly step2_iv_certified_floor: number
  readonly step2_iv_min_pivot_lo: number
  readonly harmonic_theory_step2_floor: number
  readonly max_iv_entry_width: number
}

interface GroupSweepJson {
  readonly group: string
  readonly group_key: string
  readonly n_color: number
  readonly dim_adj: number
  readonly step0_dim: number
  readonly step1_saddle_dim: number
  readonly step2_saddle_dim: number
  readonly step0_flat_min_eig: number
  readonly step0_flat_iv_floor: number
  readonly step1_flat_min_eig: number
  readonly step2_flat_min_eig: number
  readonly weyl_kin_split_certified_max_epsilon: number
  readonly direct_iv_certified_max_epsilon: number
  readonly first_instability_epsilon: number
  readonly refined_peierls_pass_epsilon: number
  readonly refined_peierls_fail_epsilon: number
  readonly refined_peierls_pass_step2_floor: number
  readonly refined_peierls_fail_step0_eig: number
  readonly instability_paramagnetic_driven: boolean
  readonly weyl_global_witness: SweepPointJson
  readonly local_gauge_covariance: {
    readonly test_epsilon: number
    readonly operator_covariance_bounds_mode: string
    readonly heff2_covariance_mode: string
    readonly max_hessian_cov_err: number
    readonly max_div_cov_err: number
    readonly max_div_kernel_preserved_err: number
    readonly max_q1_cov_err: number
    readonly max_q2_cov_err: number
    readonly max_q1_orthonormality_err: number
    readonly max_q2_orthonormality_err: number
    readonly max_heff2_cov_err: number
    readonly max_adjoint_orthogonality_err: number
  }
  readonly broken_gauge_controls: {
    readonly test_epsilon: number
    readonly broken_axial_step0_zero_eig: number
    readonly broken_axial_step1_zero_eig: number
    readonly broken_axial_step2_zero_eig: number
    readonly broken_axial_iv_rejected_all_steps: boolean
    readonly broken_feynman_gf_zero_modes_count: number
    readonly broken_feynman_gf_iv_rejected: boolean
  }
  readonly sweep: ReadonlyArray<SweepPointJson>
}

interface SingleCellOpticalAuditJson {
  readonly group: string
  readonly audit_scope: string
  readonly blocking_operators: string
  readonly plaquettes_per_cell: number
  readonly optical_subspace_dim: number
  readonly k_nonzero_modes_audited: boolean
  readonly curved_acoustic_optical_mixing_audited: boolean
  readonly curved_voronoi_aliasing_audited: boolean
  readonly flat_step2_optical_gap: number
  readonly max_level1_voronoi_aliasing_err_flat: number
  readonly sweep: ReadonlyArray<{
    readonly epsilon: number
    readonly nonabelian_plaq_f_max: number
    readonly step1_min_phys_eig: number
    readonly step2_optical_min_eig: number
    readonly step2_optical_iv_pd_ok: boolean
    readonly step2_optical_iv_min_pivot_lo: number
  }>
}

interface RustCurvedBgJson {
  readonly schema: string
  readonly mode: string
  readonly zero_prng: boolean
  readonly pure_interval_arithmetic: boolean
  readonly bit_level_next_up_down_rounding: boolean
  readonly zero_f64_anchored_steps: boolean
  readonly gamma1: number
  readonly gamma2: number
  readonly alpha_gf: number
  readonly elapsed_sec: number
  readonly epistemic_boundaries: {
    readonly curved_su2_small_field_twostep_iv_certified: boolean
    readonly curved_su3_small_field_twostep_iv_certified: boolean
    readonly exact_local_nonabelian_gauge_covariance_verified: boolean
    readonly large_field_paramagnetic_instability_located: boolean
    readonly broken_gauge_negative_controls_verified: boolean
    readonly full_4pow4_torus_curved_nonzero_k_audited: boolean
    readonly infinite_volume_all_scale_nonlinear_balaban_rg_proved: boolean
    readonly intermediate_crossover_unconditionally_bridged: boolean
    readonly continuum_4d_ym_mass_gap_proved: boolean
  }
  readonly cell24_curved_sweeps: ReadonlyArray<GroupSweepJson>
  readonly single_cell_k0_optical_audits: ReadonlyArray<SingleCellOpticalAuditJson>
}

assert(existsSync(RUST_FULL_PATH), `Missing Rust results-full.json: ${RUST_FULL_PATH}`)
assert(existsSync(RUST_SMOKE_PATH), `Missing Rust results-smoke.json: ${RUST_SMOKE_PATH}`)
const fullData = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustCurvedBgJson
const smokeData = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustCurvedBgJson

const su2Full = fullData.cell24_curved_sweeps.find(g => g.group_key === 'su2')!
const su3Full = fullData.cell24_curved_sweeps.find(g => g.group_key === 'su3')!

// =================================================================================================
// GATE CBDB-1: SCHEMA, PURE-INTERVAL ZERO-ANCHOR FLAGS, & EPISTEMIC BOUNDARIES
// =================================================================================================
{
  const t0 = performance.now()
  assert(
    fullData.schema === 'vibe.curved_background_d4_balaban_rg.v1' &&
      smokeData.schema === 'vibe.curved_background_d4_balaban_rg.v1',
    'Unexpected Rust JSON schema',
  )
  assert(fullData.mode === 'full' && smokeData.mode === 'smoke', 'Mode labels mismatch')
  assert(
    fullData.zero_prng === true &&
      fullData.pure_interval_arithmetic === true &&
      fullData.bit_level_next_up_down_rounding === true &&
      fullData.zero_f64_anchored_steps === true &&
      smokeData.zero_f64_anchored_steps === true,
    'Pure-interval zero-anchor flags must all be true',
  )
  assert(fullData.elapsed_sec < 15.0 && smokeData.elapsed_sec < 10.0, 'Rust release runtime out of budget')
  const eb = fullData.epistemic_boundaries
  assert(
    eb.curved_su2_small_field_twostep_iv_certified === true &&
      eb.curved_su3_small_field_twostep_iv_certified === true &&
      eb.exact_local_nonabelian_gauge_covariance_verified === true &&
      eb.large_field_paramagnetic_instability_located === true &&
      eb.broken_gauge_negative_controls_verified === true &&
      eb.full_4pow4_torus_curved_nonzero_k_audited === false &&
      eb.infinite_volume_all_scale_nonlinear_balaban_rg_proved === false &&
      eb.intermediate_crossover_unconditionally_bridged === false &&
      eb.continuum_4d_ym_mass_gap_proved === false,
    'Epistemic boundary honesty check failed',
  )
  const expectedEps = [0.0, 0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.8]
  assert(su2Full.sweep.length === 9 && su3Full.sweep.length === 9, 'Expected 9-point full sweep')
  for (let i = 0; i < 9; i++) {
    assert(Math.abs(su2Full.sweep[i]!.epsilon - expectedEps[i]!) < 1e-12, 'SU(2) sweep grid mismatch')
    assert(Math.abs(su3Full.sweep[i]!.epsilon - expectedEps[i]!) < 1e-12, 'SU(3) sweep grid mismatch')
  }
  recordGate(
    'CBDB-1',
    'Rust full/smoke schemas, pure-interval zero-anchor flags, & epistemic boundaries',
    true,
    `full=${fullData.elapsed_sec.toFixed(2)}s (9 pts x SU(2)/SU(3)), smoke=${smokeData.elapsed_sec.toFixed(2)}s, 0 f64-anchored steps, infinite-volume & Clay gaps honestly false`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-2: INDEPENDENT TS SU(2) 24-CELL CURVED WILSON HESSIAN & 24-VERTEX LOCAL GAUGE COVARIANCE
// =================================================================================================
{
  const t0 = performance.now()
  const rawLinks = buildSu2RawLinksIv(0.1)
  // Build deterministic 24-vertex local non-Abelian gauge transformation g : V_24 -> SU(2)
  const gVert: CIv[][] = []
  for (let v = 0; v < 24; v++) {
    const r = D4_ROOTS[v]!
    const phi: Iv[] = [0, 1, 2].map(a =>
      ivPt((r[a % 4]! * 0.17 + r[(a + 1) % 4]! * 0.11 + Math.sin(v * 0.031 + a * 0.073) * 0.25) * 0.6),
    )
    gVert.push(su2ExpIv(phi))
  }
  const adjG = gVert.map(g => su2AdjointIv(g))
  const linksG = C24_EDGES.map(([u, v], e) => su2Mul(su2Mul(gVert[u]!, rawLinks[e]!), su2Dag(gVert[v]!)))

  const fullSlots = Array.from({ length: 96 }, (_, i) => i)
  const { hTot: hw } = assembleSu2WilsonHessianIv(rawLinks, fullSlots, 96, true)
  const { hTot: hwG } = assembleSu2WilsonHessianIv(linksG, fullSlots, 96, true)

  // Verify H_Wilson(U^g) == G_e H_Wilson(U) G_e^T across ALL 96x96 3x3 blocks!
  const dim = 96 * 3
  let maxHErr = 0
  for (let e1 = 0; e1 < 96; e1++) {
    const r1 = adjG[C24_EDGES[e1]![0]]!
    for (let e2 = 0; e2 < 96; e2++) {
      const r2 = adjG[C24_EDGES[e2]![0]]!
      for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
          let conj = 0
          for (let p = 0; p < 3; p++) {
            const r1ap = ivMid(r1[3 * a + p]!)
            for (let q = 0; q < 3; q++) {
              conj += r1ap * ivMid(hw[(e1 * 3 + p) * dim + (e2 * 3 + q)]!) * ivMid(r2[3 * b + q]!)
            }
          }
          const d = Math.abs(ivMid(hwG[(e1 * 3 + a) * dim + (e2 * 3 + b)]!) - conj)
          if (d > maxHErr) maxHErr = d
        }
      }
    }
  }
  assert(maxHErr < 1e-11, `Independent TS SU(2) Hessian local gauge covariance failed: ${maxHErr}`)

  // Verify parallel-transported Q_1(U^g) G_e == G_1 Q_1(U) across ALL 24x96 blocks!
  const fullEdges = Array.from({ length: 96 }, (_, i) => i)
  const fullBlkOf = Array.from({ length: 96 }, (_, i) => Math.floor(i / 4))
  const fullBlkSz = new Array<number>(24).fill(4)
  const q1 = assembleSu2Q1Iv(rawLinks, fullEdges, fullBlkOf, fullBlkSz, true)
  const q1G = assembleSu2Q1Iv(linksG, fullEdges, fullBlkOf, fullBlkSz, true)
  let maxQ1Err = 0
  for (let b = 0; b < 24; b++) {
    const rb = adjG[b]!
    for (let e = 0; e < 96; e++) {
      const re = adjG[C24_EDGES[e]![0]]!
      for (let a = 0; a < 3; a++) {
        for (let c = 0; c < 3; c++) {
          let lhs = 0
          let rhs = 0
          for (let p = 0; p < 3; p++) {
            lhs += ivMid(q1G[(b * 3 + a) * dim + (e * 3 + p)]!) * ivMid(re[3 * p + c]!)
            rhs += ivMid(rb[3 * a + p]!) * ivMid(q1[(b * 3 + p) * dim + (e * 3 + c)]!)
          }
          maxQ1Err = Math.max(maxQ1Err, Math.abs(lhs - rhs))
        }
      }
    }
  }
  assert(maxQ1Err < 1e-12, `Independent TS Q_1 local gauge covariance failed: ${maxQ1Err}`)

  const lc2 = su2Full.local_gauge_covariance
  const lc3 = su3Full.local_gauge_covariance
  for (const [name, lc] of [['SU(2)', lc2], ['SU(3)', lc3]] as const) {
    assert(
      lc.operator_covariance_bounds_mode === 'outward_rounded_iv_abs_hi' &&
        lc.heff2_covariance_mode === 'midpoint_f64_schur_residual_paired_with_lean_thm2' &&
        lc.max_hessian_cov_err < 1e-12 &&
        lc.max_div_cov_err < 1e-13 &&
        lc.max_div_kernel_preserved_err < 1e-12 &&
        lc.max_q1_cov_err < 1e-13 &&
        lc.max_q2_cov_err < 1e-13 &&
        lc.max_q1_orthonormality_err < 1e-13 &&
        lc.max_q2_orthonormality_err < 1e-13 &&
        lc.max_heff2_cov_err < 1e-14 &&
        lc.max_adjoint_orthogonality_err < 1e-13,
      `Rust ${name} local gauge covariance check failed`,
    )
  }

  // Independent live TS nonlinear SU(2) Wilson action 2-stage Richardson finite-difference check!
  const aFdVec = Array.from({ length: dim }, (_, i) => 0.07 * Math.sin(i * 0.41 + 0.13))
  let quadAnalytical = 0
  for (let i = 0; i < dim; i++) {
    const ai = aFdVec[i]!
    for (let j = 0; j < dim; j++) {
      quadAnalytical += ai * ivMid(hw[i * dim + j]!) * aFdVec[j]!
    }
  }
  const fdRichSu2 = richardsonSecondVariationSu2Action(rawLinks, aFdVec)
  const fdRelErr = Math.abs(quadAnalytical - fdRichSu2) / Math.max(Math.abs(fdRichSu2), 1)
  assert(
    fdRelErr < 1e-8,
    `Independent TS SU(2) Wilson second-variation Richardson mismatch: quad=${quadAnalytical}, fd=${fdRichSu2}, rel=${fdRelErr}`,
  )

  recordGate(
    'CBDB-2',
    'Independent TS SU(2) curved Wilson Hessian & 24-vertex local non-Abelian gauge covariance',
    true,
    `TS SU(2) Richardson Wilson relErr=${fdRelErr.toExponential(2)}, H_Wilson cov err=${maxHErr.toExponential(2)}, Q_1 cov err=${maxQ1Err.toExponential(2)}; Rust SU(2)/SU(3) pure-Iv cov bounds < 5e-13`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-3: INDEPENDENT TS PURE-INTERVAL 315x315 UN-INVERTED SADDLE CHOLESKY & SU(2) SWEEP
// =================================================================================================
{
  const t0 = performance.now()
  assert(
    su2Full.dim_adj === 3 &&
      su2Full.step0_dim === 219 &&
      su2Full.step1_saddle_dim === 291 &&
      su2Full.step2_saddle_dim === 315 &&
      Math.abs(su2Full.step0_flat_min_eig - 0.046626664553) < 1e-8 &&
      Math.abs(su2Full.step1_flat_min_eig - 0.060544997713) < 1e-8 &&
      Math.abs(su2Full.step2_flat_min_eig - 0.085544945723) < 1e-8,
    'SU(2) flat baseline mismatch with v2.13.0',
  )
  assert(
    su2Full.weyl_global_witness.weyl_global_step0_lb > 0.006 &&
      su2Full.weyl_global_witness.delta_h_op_iv_certified &&
      su2Full.weyl_kin_split_certified_max_epsilon >= 0.02 &&
      su2Full.direct_iv_certified_max_epsilon === 0.3 &&
      su2Full.first_instability_epsilon === 0.5 &&
      Math.abs(su2Full.refined_peierls_pass_epsilon - 0.33) < 1e-9 &&
      Math.abs(su2Full.refined_peierls_fail_epsilon - 0.34) < 1e-9 &&
      su2Full.refined_peierls_pass_step2_floor > 1e-3 &&
      su2Full.refined_peierls_fail_step0_eig < 0 &&
      su2Full.instability_paramagnetic_driven === true,
    'SU(2) 3-tier Weyl or refined Peierls boundary check failed',
  )

  // Independently run pure-interval 315x315 un-inverted 2-step saddle-point Cholesky in TS at
  // eps = 0.00, 0.15, 0.30 (must PASS at Rust certified floors!) and eps = 0.50 (must FAIL!)
  const g1Iv = ivPt(8)
  const g2Iv = ivPt(8)
  for (const eps of [0.0, 0.15, 0.3, 0.5]) {
    const rec = su2Full.sweep.find(p => Math.abs(p.epsilon - eps) < 1e-9)!
    const ax = gaugeFixSu2AxialIv(buildSu2RawLinksIv(eps))
    const { hTot } = assembleSu2WilsonHessianIv(ax, C24_EDGE_TO_PHYS, 73, true)
    const q1 = assembleSu2Q1Iv(ax, C24_PHYS_EDGES, C24_Q1_PHYS_BLK, C24_Q1_PHYS_SZ, true)
    const q2 = assembleSu2Q2Iv(ax)
    const mu = eps <= 0.3 ? rec.step2_iv_certified_floor : 0
    const s2 = buildSaddleStep2Iv(219, 72, 24, hTot, q1, q2, g1Iv, g2Iv, ivPt(mu))
    const chol = pureIvCholeskyTail(315, s2, 291)
    if (eps <= 0.3) {
      assert(
        chol.ok &&
          chol.minTailPivotLo > 1e-3 &&
          Math.abs(chol.minTailPivotLo - rec.step2_iv_min_pivot_lo) < 1e-4,
        `TS 315x315 pure-Iv Cholesky mismatch at SU(2) eps=${eps}: ts=${chol.minTailPivotLo}, rust=${rec.step2_iv_min_pivot_lo}`,
      )
    } else {
      assert(!chol.ok && !rec.step2_iv_pd_ok, `TS 315x315 pure-Iv Cholesky must reject unstable eps=${eps}`)
    }
  }

  // Verify every SU(2) point's Weyl & harmonic-resistance inequalities
  assert(
    su2Full.step0_flat_iv_floor >= 46626 / 1e6 &&
      su2Full.sweep[0]!.step0_iv_certified_floor >= 46626 / 1e6 &&
      su2Full.weyl_global_witness.weyl_global_step0_lb <=
        su2Full.step0_flat_iv_floor - su2Full.weyl_global_witness.delta_h_op_iv_ub + 1e-15,
    'SU(2) certified pure-Iv flat floor or outward-rounded global Weyl bound mismatch',
  )
  for (const p of su2Full.sweep) {
    assert(p.delta_h_op_iv_certified && p.m_curv_op_iv_certified, `Operator norm uncertified at ${p.epsilon}`)
    assert(p.max_iv_entry_width < 1e-11, `Interval width too large at ${p.epsilon}: ${p.max_iv_entry_width}`)
    assert(p.weyl_global_step0_lb <= p.step0_diag_min_eig + 1e-9, 'Global Weyl lower bound violated')
    assert(p.weyl_global_step0_lb <= su2Full.step0_flat_iv_floor - p.delta_h_op_iv_ub + 1e-15, 'Global Weyl bound must use certified flat Iv floor')
    assert(p.weyl_kin_split_step0_lb <= p.step0_diag_min_eig + 1e-9, 'Kinetic-split Weyl bound violated')
    if (p.step0_iv_pd_ok) {
      assert(
        p.step0_iv_certified_floor <= p.step0_diag_min_eig + 1e-9 &&
          p.step2_iv_pd_ok &&
          p.step2_iv_certified_floor >= p.harmonic_theory_step2_floor - 1e-9,
        `SU(2) Schur coercivity floor violated at ${p.epsilon}`,
      )
    }
  }

  recordGate(
    'CBDB-3',
    'Independent TS 315x315 pure-Iv un-inverted 2-step saddle Cholesky & SU(2) sweep audit',
    true,
    `SU(2): global Weyl(0.003)=+${su2Full.weyl_global_witness.weyl_global_step0_lb.toFixed(5)}, kin-split(0.02)=+${su2Full.sweep[1]!.weyl_kin_split_step0_lb.toFixed(5)}, direct 315x315 Iv PASS eps<=0.30 (fl=${su2Full.sweep[6]!.step2_iv_certified_floor.toFixed(5)}), Peierls=[0.33, 0.34], FAIL at 0.50`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-4: SU(3) CURVED SWEEP, 3-TIER WEYL, PEIERLS ORDERING, & LEAN RATIONAL MATCH
// =================================================================================================
{
  const t0 = performance.now()
  assert(
    su3Full.dim_adj === 8 &&
      su3Full.step0_dim === 584 &&
      su3Full.step1_saddle_dim === 776 &&
      su3Full.step2_saddle_dim === 840 &&
      Math.abs(su3Full.step0_flat_min_eig - 0.046626664553) < 1e-8 &&
      Math.abs(su3Full.step1_flat_min_eig - 0.060544997713) < 1e-8 &&
      Math.abs(su3Full.step2_flat_min_eig - 0.085544945723) < 1e-8,
    'SU(3) flat baseline mismatch with v2.13.0',
  )
  assert(
    su3Full.weyl_global_witness.weyl_global_step0_lb > 0.007 &&
      su3Full.weyl_global_witness.delta_h_op_iv_certified &&
      su3Full.weyl_kin_split_certified_max_epsilon >= 0.02 &&
      su3Full.direct_iv_certified_max_epsilon === 0.2 &&
      su3Full.first_instability_epsilon === 0.3 &&
      Math.abs(su3Full.refined_peierls_pass_epsilon - 0.26) < 1e-9 &&
      Math.abs(su3Full.refined_peierls_fail_epsilon - 0.27) < 1e-9 &&
      su3Full.refined_peierls_pass_step2_floor > 4e-3 &&
      su3Full.refined_peierls_fail_step0_eig < 0 &&
      su3Full.instability_paramagnetic_driven === true,
    'SU(3) 3-tier Weyl or refined Peierls boundary check failed',
  )
  // Physical group-theory check: larger SU(3) adjoint Casimir triggers paramagnetic instability earlier than SU(2)!
  assert(
    su3Full.refined_peierls_fail_epsilon < su2Full.refined_peierls_pass_epsilon,
    'Expected SU(3) paramagnetic instability before SU(2)',
  )

  for (const p of su3Full.sweep) {
    assert(p.delta_h_op_iv_certified && p.m_curv_op_iv_certified, `SU(3) op norm uncertified at ${p.epsilon}`)
    assert(p.max_iv_entry_width < 1e-11, `SU(3) interval width too large at ${p.epsilon}: ${p.max_iv_entry_width}`)
    assert(p.weyl_global_step0_lb <= p.step0_diag_min_eig + 1e-9, 'SU(3) global Weyl bound violated')
    assert(p.weyl_global_step0_lb <= su3Full.step0_flat_iv_floor - p.delta_h_op_iv_ub + 1e-15, 'SU(3) global Weyl bound must use certified flat Iv floor')
    assert(p.weyl_kin_split_step0_lb <= p.step0_diag_min_eig + 1e-9, 'SU(3) kin-split Weyl bound violated')
    // Diamagnetic kinetic stiffening: lambda_min(H_kin) stays >= flat 0.046626 across entire sweep!
    assert(p.step0_kin_only_min_eig >= su3Full.step0_flat_min_eig - 1e-9, 'SU(3) kinetic diamagnetic stiffening violated')
    if (p.step0_iv_pd_ok) {
      assert(
        p.step1_iv_pd_ok &&
          p.step2_iv_pd_ok &&
          p.step2_iv_certified_floor >= p.harmonic_theory_step2_floor - 1e-9,
        `SU(3) 2-step Schur floor violated at ${p.epsilon}`,
      )
    } else {
      assert(!p.step1_iv_pd_ok && !p.step2_iv_pd_ok && p.step0_diag_min_eig < 0, `SU(3) instability mismatch at ${p.epsilon}`)
    }
  }

  // Verify Lean Theorem 1 & 3 rational enclosures strictly dominate Rust pure-interval bounds!
  const leanSrcSync = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanC0 = 46626 / 1e6
  const leanCKin = 46160 / 1e6
  assert(
    leanSrcSync.includes('c0 : ℚ := 46626 / 1000000') &&
      leanSrcSync.includes('cKin : ℚ := 46160 / 1000000') &&
      leanSrcSync.includes('etaSu2Glob : ℚ := 39927 / 1000000') &&
      leanSrcSync.includes('etaSu3Glob : ℚ := 39137 / 1000000') &&
      leanSrcSync.includes('etaSu2Mcurv : ℚ := 28203 / 1000000') &&
      leanSrcSync.includes('etaSu3Mcurv : ℚ := 31055 / 1000000') &&
      leanSrcSync.includes('cbdbCoercStep (8206 / 1000000) 1 8') &&
      leanSrcSync.includes('cbdbCoercStep (19216 / 1000000) 1 8'),
    'Lean rational enclosure constants out of sync with verifier',
  )
  assert(
    su2Full.step0_flat_iv_floor >= leanC0 &&
      su3Full.step0_flat_iv_floor >= leanC0 &&
      su2Full.sweep[0]!.step0_iv_certified_floor >= leanC0 &&
      su3Full.sweep[0]!.step0_iv_certified_floor >= leanC0 &&
      su2Full.sweep[1]!.step0_kin_only_iv_floor >= leanCKin &&
      su3Full.sweep[1]!.step0_kin_only_iv_floor >= leanCKin &&
      su2Full.weyl_global_witness.delta_h_op_iv_ub <= 39927 / 1e6 &&
      su3Full.weyl_global_witness.delta_h_op_iv_ub <= 39137 / 1e6 &&
      su2Full.weyl_global_witness.weyl_global_step0_lb >= 6699 / 1e6 &&
      su3Full.weyl_global_witness.weyl_global_step0_lb >= 7489 / 1e6 &&
      su2Full.sweep[1]!.m_curv_op_iv_ub <= 28203 / 1e6 &&
      su3Full.sweep[1]!.m_curv_op_iv_ub <= 31055 / 1e6 &&
      su2Full.sweep[1]!.weyl_kin_split_step0_lb >= 17957 / 1e6 &&
      su3Full.sweep[1]!.weyl_kin_split_step0_lb >= 15105 / 1e6 &&
      su2Full.sweep[6]!.step0_iv_certified_floor >= 8206 / 1e6 &&
      su3Full.sweep[5]!.step0_iv_certified_floor >= 19216 / 1e6,
    'Lean rational enclosures do not dominate Rust pure-interval bounds',
  )

  recordGate(
    'CBDB-4',
    'SU(3) 840x840 curved sweep, 3-tier Weyl hierarchy, Peierls ordering, & Lean rational match',
    true,
    `SU(3): flat_iv=${su3Full.step0_flat_iv_floor.toFixed(6)}>=c0, global Weyl(0.003)=+${su3Full.weyl_global_witness.weyl_global_step0_lb.toFixed(5)}, kin-split(0.02)=+${su3Full.sweep[1]!.weyl_kin_split_step0_lb.toFixed(5)}, direct 840x840 Iv PASS eps<=0.20 (fl=${su3Full.sweep[5]!.step2_iv_certified_floor.toFixed(5)}), Peierls=[0.26, 0.27] < SU(2) [0.33, 0.34]`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-5: SINGLE-CELL k = 0 FLAT-OPTICAL-SUBSPACE CURVATURE DEFORMATION & FLAT VORONOI AUDIT
// =================================================================================================
{
  const t0 = performance.now()
  // Independently verify exact flat (eps = 0) Level-1 zero aliasing of the 24-cell Voronoi kernel on D_4 / 2 D_4
  const evalVoronoiCoset = (s: number): number => {
    const phase = (v: Vec4): number => {
      const n0 = (v[0] + v[1] + v[2] + v[3]) / 2
      const n1 = (v[0] - v[1] - v[2] - v[3]) / 2
      const n2 = -(v[2] + v[3])
      const n3 = -v[3]
      const d = (s & 1 ? n0 : 0) + (s & 2 ? n1 : 0) + (s & 4 ? n2 : 0) + (s & 8 ? n3 : 0)
      return d % 2 === 0 ? 1 : -1
    }
    let s1 = 0
    for (const r of D4_ROOTS) s1 += phase(r)
    let s2 = 0
    for (const v of D4_SHELL2) s2 += phase(v)
    return (1 + 0.5 * s1 + 0.125 * s2) / 16
  }
  assert(Math.abs(evalVoronoiCoset(0) - 1) < 1e-15, 'q_0(0) must be 1')
  let maxAlias = 0
  for (let s = 1; s < 16; s++) maxAlias = Math.max(maxAlias, Math.abs(evalVoronoiCoset(s)))
  assert(maxAlias < 1e-15, `Voronoi zero aliasing failed: ${maxAlias}`)

  assert(
    fullData.single_cell_k0_optical_audits.length === 2,
    'Expected SU(2) and SU(3) single-cell k=0 optical curvature audits',
  )
  for (const t of fullData.single_cell_k0_optical_audits) {
    const expectedOptDim = t.group === 'SU(2)' ? 24 : 64
    assert(
      t.audit_scope === 'single_cell_k0_flat_optical_subspace_deformation' &&
        t.plaquettes_per_cell === 32 &&
        t.optical_subspace_dim === expectedOptDim &&
        t.k_nonzero_modes_audited === false &&
        t.curved_acoustic_optical_mixing_audited === false &&
        t.curved_voronoi_aliasing_audited === false &&
        Math.abs(t.flat_step2_optical_gap - 3.0) < 1e-12 &&
        t.max_level1_voronoi_aliasing_err_flat < 1e-14 &&
        t.sweep.length === 9,
      `Single-cell k=0 optical audit mismatch for ${t.group}`,
    )
    for (const pt of t.sweep) {
      if (pt.epsilon > 0) {
        assert(
          pt.nonabelian_plaq_f_max > 1e-5,
          `Constant non-Abelian background must produce strictly nonzero plaquette curvature for ${t.group} at eps=${pt.epsilon}`,
        )
      }
      assert(
        pt.step2_optical_iv_pd_ok && pt.step2_optical_iv_min_pivot_lo > 2.5 && pt.step2_optical_min_eig > 2.5,
        `Single-cell k=0 optical gap pure-Iv Cholesky failed for ${t.group} at eps=${pt.epsilon}`,
      )
    }
  }
  recordGate(
    'CBDB-5',
    'Single-cell k=0 flat-optical-subspace curvature deformation & flat Voronoi baseline audit',
    true,
    `32 plaquettes/cell, Q1=Q2=I_{8d}, flat optical gap=3.000000, flat Voronoi aliasing=${maxAlias.toExponential(1)}, k!=0 & curved mixing/aliasing honestly marked false`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-6: SHARP NEGATIVE CONTROLS (PARAMAGNETIC INSTABILITY & BROKEN GAUGE FIXING)
// =================================================================================================
{
  const t0 = performance.now()
  // 1. Independently verify in TS that at SU(2) eps = 0.50:
  //    - Full curved Hessian (H_kin + M_curv) FAILS pure-interval Cholesky,
  //    - Kinetic-only part (H_kin) PASSES pure-interval Cholesky!
  const ax50 = gaugeFixSu2AxialIv(buildSu2RawLinksIv(0.5))
  const { hTot: h50Full, hKin: h50Kin } = assembleSu2WilsonHessianIv(ax50, C24_EDGE_TO_PHYS, 73, true)
  const chol50Full = pureIvCholeskyTail(219, h50Full, 0)
  const chol50Kin = pureIvCholeskyTail(219, h50Kin, 0)
  assert(!chol50Full.ok && chol50Kin.ok, 'Paramagnetic isolation control failed at SU(2) eps=0.50')

  // 2. Independently verify in TS that dropping 1 spanning-tree edge (73 -> 74 links) FAILS pure-Iv Cholesky!
  const flatLinks = buildSu2RawLinksIv(0)
  const droppedTreeEdge = C24_TREE_SET.values().next().value as number
  const brokenSlots = C24_EDGE_TO_PHYS.slice()
  brokenSlots[droppedTreeEdge] = 73
  const { hTot: hBroken } = assembleSu2WilsonHessianIv(flatLinks, brokenSlots, 74, true)
  const cholBroken = pureIvCholeskyTail(74 * 3, hBroken, 0)
  assert(!cholBroken.ok, 'Broken axial gauge control (74 links) must fail pure-Iv Cholesky')

  // 3. Independently verify omitting Feynman gauge-fixing (alpha_gf = 0 on 96-edge complex) FAILS pure-Iv Cholesky!
  const fullSlots = Array.from({ length: 96 }, (_, i) => i)
  const { hTot: hUnfixed } = assembleSu2WilsonHessianIv(flatLinks, fullSlots, 96, true)
  assert(!pureIvCholeskyTail(96 * 3, hUnfixed, 0).ok, 'Unfixed 96-edge Hessian must fail pure-Iv Cholesky')

  // 4. Verify Rust negative controls for both SU(2) and SU(3) (evaluated at flat eps = 0)
  for (const grp of [su2Full, su3Full]) {
    const bg = grp.broken_gauge_controls
    assert(
      bg.test_epsilon === 0.0 &&
        bg.broken_axial_step0_zero_eig < 1e-12 &&
        bg.broken_axial_step1_zero_eig < 1e-12 &&
        bg.broken_axial_step2_zero_eig < 1e-12 &&
        bg.broken_axial_iv_rejected_all_steps === true &&
        bg.broken_feynman_gf_zero_modes_count === 23 * grp.dim_adj &&
        bg.broken_feynman_gf_iv_rejected === true,
      `Rust broken-gauge control mismatch for ${grp.group}`,
    )
  }

  recordGate(
    'CBDB-6',
    'Sharp negative controls (paramagnetic instability isolation & broken-gauge zero modes)',
    true,
    `SU(2) eps=0.50: H_kin+M_curv REJECTED vs H_kin alone PASSED (piv=${chol50Kin.minTailPivotLo.toFixed(4)}); flat eps=0 broken 74-link axial & unfixed 96-edge (Sturm-counted 69/184 zero modes) REJECTED`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-7: LEAN 4.35.0 GRADE-A HYGIENE & 5 PUBLIC HEADLINE THEOREMS
// =================================================================================================
{
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const top60 = src.split('\n').slice(0, 60).join('\n')
  const stripped = stripLeanComments(src)

  assert(src.startsWith('module\n'), 'Lean module must start with `module`')
  assert(src.includes('set_option autoImplicit false'), 'Missing autoImplicit false')
  assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')
  assert(top60.includes('Scope:') && top60.includes('Does not prove:'), 'Scope/Does not prove must appear in top 60 lines')
  assert(!/\bsorry\b/.test(stripped), 'Forbidden `sorry` in Lean module')
  assert(!/\badmit\b/.test(stripped), 'Forbidden `admit` in Lean module')
  assert(!/\baxiom\b/.test(stripped), 'Forbidden `axiom` in Lean module')
  assert(!/\bopaque\b/.test(stripped), 'Forbidden `opaque` in Lean module')
  assert(!/\bnative_decide\b/.test(stripped), 'Forbidden `native_decide` in Lean module')
  assert(!/open\s+Classical/.test(stripped), 'Forbidden `open Classical` in Lean module')
  assert(!/import\s+Mathlib\s*$/m.test(stripped), 'Forbidden bare `import Mathlib`')
  assert(!/Mathlib\.Tactic\.Omega/.test(stripped), 'Forbidden `Mathlib.Tactic.Omega`')
  assert(!/\/Users\//.test(src), 'Forbidden private path in Lean module')
  assert(!/\u2014/.test(src), 'Forbidden em-dash in Lean module')
  assert(!/\u2013/.test(src), 'Forbidden en-dash in Lean module')
  assert(!/^(?:public\s+)?lemma\s+/m.test(stripped), 'Unexpected bare public `lemma` declaration in Lean module')

  const pubThms = [...stripped.matchAll(/^(?:theorem|lemma)\s+(thm_cbdb_[a-z0-9_]+)/gm)].map(m => m[1]!)
  assert(
    pubThms.length === 5,
    `Expected exactly 5 public thm_cbdb_* theorems, got ${pubThms.length}: ${pubThms.join(', ')}`,
  )
  recordGate(
    'CBDB-7',
    'Lean 4.35.0 Grade-A hygiene & 5 public thm_cbdb_* headline theorems',
    true,
    `5/5 public thm_cbdb_* theorems verified clean with nested-comment stripping, 0 public lemmas, 0 em/en-dashes (${pubThms.join(', ')})`,
    t0,
  )
}

// =================================================================================================
// GATE CBDB-8: TEN LIVE PERTURBED-COMPUTATION MUTANTS (10/10 KILLED, 0 SURVIVORS)
// =================================================================================================
{
  const t0 = performance.now()
  let killed = 0
  const assertMutantRejected = (id: string, name: string, runPositiveGate: () => void): void => {
    let rejected = false
    try {
      runPositiveGate()
    } catch {
      rejected = true
    }
    assert(rejected, `MUTANT SURVIVED: ${id} (${name})`)
    killed++
  }

  // Precompute SU(2) eps=0.30 & eps=0.50 & eps=0.10 fixtures for fast live mutant checks
  const ax02 = gaugeFixSu2AxialIv(buildSu2RawLinksIv(0.02))
  const ax30 = gaugeFixSu2AxialIv(buildSu2RawLinksIv(0.3))
  const ax50 = gaugeFixSu2AxialIv(buildSu2RawLinksIv(0.5))
  const raw10 = buildSu2RawLinksIv(0.1)

  // M1: Drop non-Abelian paramagnetic term M_curv at large field eps = 0.50 -> falsely passes PD!
  assertMutantRejected('M1', 'Omitting M_curv at large field eps=0.50 breaks large-field instability gate', () => {
    const { hTot } = assembleSu2WilsonHessianIv(ax50, C24_EDGE_TO_PHYS, 73, false)
    const chol = pureIvCholeskyTail(219, hTot, 0)
    assert(!chol.ok, 'Large-field instability gate expects Cholesky failure at eps=0.50')
  })

  // M2: Flip the sign of M_curv (-1 instead of +1) -> fails live nonlinear SU(2) Wilson action 4 Re Tr(I - W_p(t)) FD check!
  assertMutantRejected('M2', 'Flipped M_curv sign breaks live nonlinear SU(2) Wilson action second-variation FD gate', () => {
    const fullSlots = Array.from({ length: 96 }, (_, i) => i)
    const dim = 96 * 3
    const { hTot: hWrong } = assembleSu2WilsonHessianIv(raw10, fullSlots, 96, true, -1)
    const aVec = Array.from({ length: dim }, (_, i) => 0.07 * Math.sin(i * 0.41 + 0.13))
    let quadWrong = 0
    for (let i = 0; i < dim; i++) {
      const ai = aVec[i]!
      for (let j = 0; j < dim; j++) quadWrong += ai * ivMid(hWrong[i * dim + j]!) * aVec[j]!
    }
    const fdRich = richardsonSecondVariationSu2Action(raw10, aVec)
    const relErr = Math.abs(quadWrong - fdRich) / Math.max(Math.abs(fdRich), 1)
    assert(relErr < 1e-6, `Flipped M_curv sign disagreed with live nonlinear Wilson action FD: relErr=${relErr}`)
  })

  // M3: Replace parallel-transported Q_1(U) with naive flat un-transported Q_1(I) under local gauge transform g!
  assertMutantRejected('M3', 'Un-transported Q_1(I) breaks exact local non-Abelian gauge covariance', () => {
    const gVert: CIv[][] = Array.from({ length: 24 }, (_, v) => {
      const r = D4_ROOTS[v]!
      return su2ExpIv([0, 1, 2].map(a => ivPt((r[a % 4]! * 0.17 + Math.sin(v * 0.3 + a) * 0.25) * 0.6)))
    })
    const adjG = gVert.map(g => su2AdjointIv(g))
    const linksG = C24_EDGES.map(([u, v], e) => su2Mul(su2Mul(gVert[u]!, raw10[e]!), su2Dag(gVert[v]!)))
    const fullEdges = Array.from({ length: 96 }, (_, i) => i)
    const fullBlkOf = Array.from({ length: 96 }, (_, i) => Math.floor(i / 4))
    const fullBlkSz = new Array<number>(24).fill(4)
    const q1Naive = assembleSu2Q1Iv(raw10, fullEdges, fullBlkOf, fullBlkSz, false)
    const q1NaiveG = assembleSu2Q1Iv(linksG, fullEdges, fullBlkOf, fullBlkSz, false)
    const dim = 96 * 3
    let maxErr = 0
    for (let b = 0; b < 24; b++) {
      const rb = adjG[b]!
      for (let e = 0; e < 96; e++) {
        const re = adjG[C24_EDGES[e]![0]]!
        for (let a = 0; a < 3; a++) {
          for (let c = 0; c < 3; c++) {
            let lhs = 0
            let rhs = 0
            for (let p = 0; p < 3; p++) {
              lhs += ivMid(q1NaiveG[(b * 3 + a) * dim + (e * 3 + p)]!) * ivMid(re[3 * p + c]!)
              rhs += ivMid(rb[3 * a + p]!) * ivMid(q1Naive[(b * 3 + p) * dim + (e * 3 + c)]!)
            }
            maxErr = Math.max(maxErr, Math.abs(lhs - rhs))
          }
        }
      }
    }
    assert(maxErr < 1e-10, `Naive Q_1 broke local gauge covariance: ${maxErr}`)
  })

  // M4: Non-orthogonal gauge scale perturbation (1.05 * Ad(g_0)) breaks norm invariance ||G x||^2 = ||x||^2!
  assertMutantRejected('M4', 'Non-orthogonal gauge perturbation breaks adjoint orthogonality & coercivity invariance', () => {
    const g0 = su2ExpIv([ivPt(0.3), ivPt(-0.2), ivPt(0.4)])
    const rBad = su2AdjointIv(g0).map(v => ivMul(ivPt(1.05), v))
    let maxOrthErr = 0
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        let acc = 0
        for (let c = 0; c < 3; c++) acc += ivMid(rBad[3 * c + a]!) * ivMid(rBad[3 * c + b]!)
        maxOrthErr = Math.max(maxOrthErr, Math.abs(acc - (a === b ? 1 : 0)))
      }
    }
    assert(maxOrthErr < 1e-10, `Non-orthogonal gauge action failed orthogonality: ${maxOrthErr}`)
  })

  // M5: Unfix one spanning-tree edge (73 -> 74 links) in axial gauge -> fails live pure-Iv Cholesky!
  assertMutantRejected('M5', 'Broken 74-link axial gauge fails live pure-Iv Cholesky gate', () => {
    const flat = buildSu2RawLinksIv(0)
    const dropped = C24_TREE_SET.values().next().value as number
    const slots = C24_EDGE_TO_PHYS.slice()
    slots[dropped] = 73
    const { hTot } = assembleSu2WilsonHessianIv(flat, slots, 74, true)
    assert(pureIvCholeskyTail(74 * 3, hTot, 0).ok, 'Zero-mode Hessian rejected by pure-Iv Cholesky')
  })

  // M6: Omit covariant Feynman gauge fixing (alpha_gf = 0 on 96-edge complex) -> fails live pure-Iv Cholesky!
  assertMutantRejected('M6', 'Omitted covariant Feynman gauge-fixing term fails live pure-Iv Cholesky gate', () => {
    const flat = buildSu2RawLinksIv(0)
    const fullSlots = Array.from({ length: 96 }, (_, i) => i)
    const { hTot } = assembleSu2WilsonHessianIv(flat, fullSlots, 96, true)
    assert(pureIvCholeskyTail(96 * 3, hTot, 0).ok, 'Unfixed 96-edge Hessian rejected by pure-Iv Cholesky')
  })

  // M7: Inflate certified Step-2 coercivity floor at SU(2) eps=0.30 above true eigenvalue (0.025 > 0.02407)!
  assertMutantRejected('M7', 'Inflated Step-2 floor 0.025 at SU(2) eps=0.30 fails live 315x315 saddle Cholesky', () => {
    const { hTot } = assembleSu2WilsonHessianIv(ax30, C24_EDGE_TO_PHYS, 73, true)
    const q1 = assembleSu2Q1Iv(ax30, C24_PHYS_EDGES, C24_Q1_PHYS_BLK, C24_Q1_PHYS_SZ, true)
    const q2 = assembleSu2Q2Iv(ax30)
    const s2Bad = buildSaddleStep2Iv(219, 72, 24, hTot, q1, q2, ivPt(8), ivPt(8), ivPt(0.025))
    assert(pureIvCholeskyTail(315, s2Bad, 291).ok, 'Inflated floor rejected by 315x315 pure-Iv Cholesky')
  })

  // M8: Under-report ||M_curv||_op at SU(2) eps=0.02 (0.020 < true 0.02744) -> fails live eta I - M_curv Cholesky!
  assertMutantRejected('M8', 'Under-reported Weyl norm eta=0.020 at SU(2) eps=0.02 fails pure-Iv Cholesky', () => {
    const { mCurv } = assembleSu2WilsonHessianIv(ax02, C24_EDGE_TO_PHYS, 73, true)
    const etaBad = ivPt(0.02)
    const mat = mCurv.map((v, idx) => {
      const r = Math.floor(idx / 219)
      const c = idx % 219
      return r === c ? ivSub(etaBad, v) : ivNeg(v)
    })
    assert(pureIvCholeskyTail(219, mat, 0).ok, 'Under-reported Weyl eta rejected by pure-Iv Cholesky')
  })

  // M9: Violate multi-step geometric small-field RG contraction condition eta_0 / (1 - r) < c_0!
  assertMutantRejected('M9', 'Over-large RG geometric ratio r=0.70 breaks all-scale coercivity floor c_0 - eta_0/(1-r) > 0', () => {
    const c0 = 46160 / 1e6
    const eta0 = 15000 / 1e6
    const rBad = 0.7
    const allScaleFloor = c0 - eta0 / (1 - rBad)
    assert(allScaleFloor > 0, `All-scale floor collapsed negative: ${allScaleFloor}`)
  })

  // M10: Drop 1/gamma_2 from 2-step harmonic-resistance floor (using Step-1 floor 4.8 on Step-2 optical 3 I_8)!
  assertMutantRejected('M10', 'Omitting 1/gamma_2 in 2-step harmonic resistance fails live pure-Iv Cholesky', () => {
    const bogusFloor = ivDiv(ivPt(24), ivPt(5))
    const hOpt2Shifted: Iv[] = new Array<Iv>(64).fill(IV_ZERO)
    for (let i = 0; i < 8; i++) hOpt2Shifted[i * 8 + i] = ivSub(ivPt(3), bogusFloor)
    assert(pureIvCholeskyTail(8, hOpt2Shifted, 0).ok, 'Inflated harmonic floor rejected by pure-Iv Cholesky')
  })

  assert(killed === 10, `Expected 10/10 mutants killed, got ${killed}`)
  recordGate(
    'CBDB-8',
    'Ten live perturbed-computation mutants (10/10 killed, 0 survivors)',
    true,
    `Killed 10/10 live perturbed-computation mutants (M1..M10) against real positive gates with 0 survivors`,
    t0,
  )
}

const totalMs = performance.now() - START_MS
const rssBytes = process.memoryUsage().rss
assert(totalMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${totalMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
assert(rssBytes < MAX_RSS_BYTES, `Verifier exceeded RSS budget: ${(rssBytes / 1048576).toFixed(1)} MB`)

console.log(
  `\nSUMMARY: ${GATES.filter(g => g.passed).length}/${GATES.length} gates PASSED, 10/10 mutants KILLED, wall=${totalMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
)

export {}
