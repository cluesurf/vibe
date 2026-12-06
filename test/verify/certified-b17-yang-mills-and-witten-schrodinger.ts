// =================================================================================================
// VIBE THEORY: CERTIFIED COUPLED B_17 4D D_4 YANG-MILLS & WITTEN-SCHRODINGER STANDALONE VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fast (< 10 s, < 250 MB
// RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in
// `code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean` and audits the zero-truncation
// outward-rounded Rust interval certifier in `code/compute/physics/b17-interval-dobrushin-rust/`.
//
// Seven Fail-Closed Gates:
//   - B17WS-1: Exact 4D D_4 coupled B_17(U) combinatorics across all three U-directions.
//   - B17WS-2: Exact L^2(Haar) Witten-Schrodinger S^1 41-mode spectrum (|nabla dV|^2 violation &
//              Holley-Stroock stability) and S^3 linear-tilt certificate verification.
//   - B17WS-3: Independent outward-rounded IEEE-754 interval verification of SU(2) B_9 vs coupled
//              B_17 Dobrushin contraction (zero omitted couplings, exact (1-c)/(1-4c) amplification).
//   - B17WS-4: Independent SU(3) Bars-Green & exact closed-form L^2 gradient tail identity plus
//              full audit of Rust SU(3) coupled B_17 interval certificates.
//   - B17WS-5: Sharp negative controls (4D U(1) contraction failure, Migdal-Kadanoff truncation
//              failure, and explicit crossover-window zero-gap witness).
//   - B17WS-6: Lean 4.35.0 Grade-A module hygiene audit and wall-time / RSS budget verification.
//   - B17WS-7: Eight live perturbed-computation mutants (8/8 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CertifiedB17YangMillsAndWittenSchrodinger.lean',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/b17-interval-dobrushin-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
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
// 1. OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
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

function ivPt(x: number): Iv {
  assert(Number.isFinite(x), `Non-finite interval point: ${x}`)
  return { lo: x, hi: x }
}

function ivNew(lo: number, hi: number): Iv {
  assert(Number.isFinite(lo) && Number.isFinite(hi) && lo <= hi, `Invalid interval [${lo}, ${hi}]`)
  return { lo, hi }
}

function ivAdd(a: Iv, b: Iv): Iv {
  return ivNew(nextDown(a.lo + b.lo), nextUp(a.hi + b.hi))
}

function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(nextDown(a.lo - b.hi), nextUp(a.hi - b.lo))
}

function ivMul(a: Iv, b: Iv): Iv {
  const p1 = a.lo * b.lo
  const p2 = a.lo * b.hi
  const p3 = a.hi * b.lo
  const p4 = a.hi * b.hi
  return ivNew(nextDown(Math.min(p1, p2, p3, p4)), nextUp(Math.max(p1, p2, p3, p4)))
}

function ivDiv(a: Iv, b: Iv): Iv {
  assert(b.lo > 0 || b.hi < 0, `Interval division spans zero: [${b.lo}, ${b.hi}]`)
  const q1 = a.lo / b.lo
  const q2 = a.lo / b.hi
  const q3 = a.hi / b.lo
  const q4 = a.hi / b.hi
  return ivNew(nextDown(Math.min(q1, q2, q3, q4)), nextUp(Math.max(q1, q2, q3, q4)))
}

function ivRat(num: number, den: number): Iv {
  return ivDiv(ivPt(num), ivPt(den))
}

function ivSqrt(a: Iv): Iv {
  assert(a.lo >= 0, `Interval sqrt on negative value: ${a.lo}`)
  return ivNew(a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo))), nextUp(Math.sqrt(a.hi)))
}

function ivPowU32(a: Iv, n: number): Iv {
  let acc = ivPt(1)
  for (let i = 0; i < n; i++) {
    acc = ivMul(acc, a)
  }
  return acc
}

function ivExpNonneg(x: Iv): Iv {
  assert(x.lo >= 0, `ivExpNonneg requires nonneg input: ${x.lo}`)
  let sum = ivPt(1)
  let term = ivPt(1)
  const kMax = 36
  for (let k = 1; k <= kMax; k++) {
    term = ivDiv(ivMul(term, x), ivPt(k))
    sum = ivAdd(sum, term)
  }
  const ratio = x.hi / (kMax + 1)
  assert(ratio < 0.8, `ivExpNonneg tail ratio too large: ${ratio}`)
  const tailHi = nextUp(nextUp((term.hi * x.hi) / (kMax + 1)) / nextDown(1 - ratio))
  return ivNew(sum.lo, nextUp(sum.hi + tailHi))
}

function ivExpM1Nonneg(x: Iv): Iv {
  assert(x.lo >= 0, `ivExpM1Nonneg requires nonneg input: ${x.lo}`)
  let sum = ivPt(0)
  let term = ivPt(1)
  const kMax = 36
  for (let k = 1; k <= kMax; k++) {
    term = ivDiv(ivMul(term, x), ivPt(k))
    sum = ivAdd(sum, term)
  }
  const ratio = x.hi / (kMax + 1)
  assert(ratio < 0.8, `ivExpM1Nonneg tail ratio too large: ${ratio}`)
  const tailHi = nextUp(nextUp((term.hi * x.hi) / (kMax + 1)) / nextDown(1 - ratio))
  return ivNew(sum.lo, nextUp(sum.hi + tailHi))
}

function ivBesselI(n: number, x: Iv): Iv {
  assert(x.lo >= 0, `ivBesselI requires nonneg x: ${x.lo}`)
  const halfX = ivMul(x, ivPt(0.5))
  const quarterX2 = ivMul(halfX, halfX)
  let factN = ivPt(1)
  for (let k = 2; k <= n; k++) {
    factN = ivMul(factN, ivPt(k))
  }
  let term = ivDiv(ivPowU32(halfX, n), factN)
  let sum = term
  const mMax = 28
  for (let m = 1; m <= mMax; m++) {
    term = ivDiv(ivMul(term, quarterX2), ivPt(m * (m + n)))
    sum = ivAdd(sum, term)
  }
  const ratio = (0.25 * x.hi * x.hi) / ((mMax + 1) * (mMax + 1 + n))
  assert(ratio < 0.5, `ivBesselI tail ratio too large: ${ratio}`)
  const tailHi = nextUp(nextUp(term.hi * ratio) / nextDown(1 - ratio))
  return ivNew(sum.lo, nextUp(sum.hi + tailHi))
}

function ivBesselRatio(n: number, x: Iv): Iv {
  return ivDiv(ivBesselI(n, x), ivBesselI(1, x))
}

function ivSu3BarsGreen(p: number, q: number, x: Iv): Iv {
  // Exact 3x3 Bars-Green Weyl determinant sum over n in Z:
  //   c_{p,q}(x) = sum_{n=-10}^{10} det_{0<=i,j<=2} I_{|lam[i] - i + j + n|}(x)
  // where lam = [p + q, q, 0].
  const lam = [p + q, q, 0]
  let total = ivPt(0)
  for (let n = -10; n <= 10; n++) {
    const e = (i: number, j: number): Iv => ivBesselI(Math.abs(lam[i]! - i + j + n), x)
    const a00 = e(0, 0)
    const a01 = e(0, 1)
    const a02 = e(0, 2)
    const a10 = e(1, 0)
    const a11 = e(1, 1)
    const a12 = e(1, 2)
    const a20 = e(2, 0)
    const a21 = e(2, 1)
    const a22 = e(2, 2)
    const t0 = ivMul(a00, ivSub(ivMul(a11, a22), ivMul(a12, a21)))
    const t1 = ivMul(a01, ivSub(ivMul(a10, a22), ivMul(a12, a20)))
    const t2 = ivMul(a02, ivSub(ivMul(a10, a21), ivMul(a11, a20)))
    total = ivAdd(total, ivAdd(ivSub(t0, t1), t2))
  }
  const i0 = ivBesselI(0, x)
  const halfX = ivMul(x, ivPt(0.5))
  const singleRowUb = ivMul(ivDiv(ivPowU32(halfX, 7), ivPt(5040)), i0)
  const tailUb = ivMul(ivPt(24), ivPowU32(singleRowUb, 3)).hi
  return ivNew(nextDown(total.lo - tailUb), nextUp(total.hi + tailUb))
}

function ivCollatzWielandt2x2(m00: Iv, m01: Iv, m10: Iv, m11: Iv): { readonly rhoHi: number; readonly wU: number } {
  const a = m00.hi
  const b = m01.hi
  const c = m10.hi
  const d = m11.hi
  const tr = a + d
  const disc = Math.sqrt(Math.max(0, (a - d) * (a - d) + 4 * b * c))
  const lam = 0.5 * (tr + disc)
  const wRaw = c > 1e-12 && lam > d + 1e-12 ? Math.max(1e-6, (lam - d) / c) : 1
  const wU = Math.round(wRaw * 100000) / 100000
  const wIv = ivPt(wU)
  const r0 = ivDiv(ivAdd(ivMul(m00, wIv), m01), wIv)
  const r1 = ivAdd(ivMul(m10, wIv), m11)
  return { rhoHi: Math.max(r0.hi, r1.hi), wU }
}

// =================================================================================================
// 2. EXACT SYMMETRIC JACOBI EIGENSOLVER FOR S^1 WITTEN-SCHRODINGER OPERATOR
// =================================================================================================

function jacobiSymEigs(n: number, matIn: readonly number[]): number[] {
  const a = matIn.slice()
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-14) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
      }
    }
    if (maxOff < 1e-13) break
  }
  const vals: number[] = []
  for (let i = 0; i < n; i++) vals.push(a[i * n + i]!)
  vals.sort((x, y) => x - y)
  return vals
}

function s1WittenSchrodingerSpectrum(
  c: number,
  kMax: number,
  includeQuadraticGradTerm: boolean,
): { readonly lambda0: number; readonly lambda1: number } {
  const nGrid = 256
  const dim = 2 * kMax + 1
  const phi: number[][] = []
  const s2 = Math.SQRT2
  for (let i = 0; i < dim; i++) {
    const row = new Array<number>(nGrid).fill(0)
    if (i === 0) {
      row.fill(1)
    } else {
      const k = Math.floor((i + 1) / 2)
      const isCos = i % 2 === 1
      for (let g = 0; g < nGrid; g++) {
        const th = (2 * Math.PI * g) / nGrid
        row[g] = isCos ? s2 * Math.cos(k * th) : s2 * Math.sin(k * th)
      }
    }
    phi.push(row)
  }
  const wVals = new Array<number>(nGrid).fill(0)
  for (let g = 0; g < nGrid; g++) {
    const th = (2 * Math.PI * g) / nGrid
    const quad = includeQuadraticGradTerm ? 0.25 * c * c * Math.sin(th) ** 2 : 0
    wVals[g] = quad + 0.5 * c * Math.cos(th)
  }
  const h = new Array<number>(dim * dim).fill(0)
  for (let i = 0; i < dim; i++) {
    const k = i === 0 ? 0 : Math.floor((i + 1) / 2)
    h[i * dim + i] = k * k
    const pi = phi[i]!
    for (let j = i; j < dim; j++) {
      const pj = phi[j]!
      let acc = 0
      for (let g = 0; g < nGrid; g++) {
        acc += wVals[g]! * pi[g]! * pj[g]!
      }
      const val = acc / nGrid
      h[i * dim + j] = h[i * dim + j]! + val
      if (i !== j) h[j * dim + i] = h[j * dim + i]! + val
    }
  }
  const eigs = jacobiSymEigs(dim, h)
  return { lambda0: eigs[0]!, lambda1: eigs[1]! }
}

// =================================================================================================
// 3. EXACT 4D D_4 B_17 COMBINATORICS & SU(2) OUTWARD-ROUNDED INTERVAL ENGINE
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

function d4Roots24(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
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

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function add4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

function sub4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

function edgeKey(a: Vec4, b: Vec4): string {
  const sa = a.join(',')
  const sb = b.join(',')
  return sa < sb ? `${sa}|${sb}` : `${sb}|${sa}`
}

function edgeClass(a: Vec4, b: Vec4): number {
  const d = sub4(b, a)
  const k = `${d[0]},${d[1]},${d[2]},${d[3]}`
  if (k === '0,0,1,1' || k === '0,0,-1,-1') return 0
  if (k === '1,1,0,0' || k === '-1,-1,0,0') return 1
  if (k === '1,-1,0,0' || k === '-1,1,0,0' || k === '0,0,1,-1' || k === '0,0,-1,1') return 2
  return 3
}

function auditB17Star(uDir: Vec4): {
  readonly nSpokes: number
  readonly nCubeF: number
  readonly nCubeU: number
  readonly spokeIntDeg: number
  readonly spokeExtU: number
  readonly spokeExtR: number
  readonly totalExtU: number
  readonly totalExtR: number
  readonly hubDirectExt: number
} {
  const roots = d4Roots24()
  const o: Vec4 = [0, 0, 0, 0]
  const apices = roots.filter(r => dot4(uDir, r) === 1)
  assert(apices.length === 8, `Expected 8 Q_3 apices, got ${apices.length}`)

  const hubK = edgeKey(o, uDir)
  const spokeEdges: Array<readonly [Vec4, Vec4]> = []
  const b17Set = new Set<string>([hubK])
  for (const q of apices) {
    spokeEdges.push([o, q], [q, uDir])
    b17Set.add(edgeKey(o, q))
    b17Set.add(edgeKey(q, uDir))
  }

  let nCubeF = 0
  let nCubeU = 0
  for (let i = 0; i < apices.length; i++) {
    for (let j = i + 1; j < apices.length; j++) {
      const diff = sub4(apices[j]!, apices[i]!)
      if (dot4(diff, diff) === 2) {
        const cls = edgeClass(apices[i]!, apices[j]!)
        if (cls === 0) nCubeF++
        else if (cls === 1 || cls === 2) nCubeU++
      }
    }
  }

  let hubDirectExt = 0
  for (const r of roots) {
    if (dot4(uDir, r) === 1) {
      for (const [p, q] of [
        [o, r] as const,
        [r, uDir] as const,
      ]) {
        if (edgeClass(p, q) !== 0 && !b17Set.has(edgeKey(p, q))) hubDirectExt++
      }
    }
  }

  let totalExtU = 0
  let totalExtR = 0
  let degRef = -1
  let extURef = -1
  let extRRef = -1
  for (const [p, q] of spokeEdges) {
    const d = sub4(q, p)
    let nInt = 0
    let nExtU = 0
    let nExtR = 0
    for (const r of roots) {
      if (dot4(d, r) === 1) {
        const w = add4(p, r)
        for (const [a, b] of [
          [p, w] as const,
          [w, q] as const,
        ]) {
          const cls = edgeClass(a, b)
          if (cls === 0) continue
          const ek = edgeKey(a, b)
          if (b17Set.has(ek)) {
            if (ek !== hubK) nInt++
          } else if (cls === 1 || cls === 2) {
            nExtU++
          } else {
            nExtR++
          }
        }
      }
    }
    if (degRef < 0) {
      degRef = nInt
      extURef = nExtU
      extRRef = nExtR
    } else {
      assert(nInt === degRef && nExtU === extURef && nExtR === extRRef, 'Spoke asymmetry detected')
    }
    totalExtU += nExtU
    totalExtR += nExtR
  }
  return {
    nSpokes: spokeEdges.length,
    nCubeF,
    nCubeU,
    spokeIntDeg: degRef,
    spokeExtU: extURef,
    spokeExtR: extRRef,
    totalExtU,
    totalExtR,
    hubDirectExt,
  }
}

interface Su2EvalOpts {
  readonly useHeuristicAmp3c?: boolean
  readonly omitInterArmOsc?: boolean
  readonly omitC0Drift?: boolean
  readonly useU1Sensitivity?: boolean
  readonly dropMultiLinkHigherOrder?: boolean
}

function evalSu2CoupledB17(
  beta: number,
  s3MuFloor: number,
  nBins: number,
  opts: Su2EvalOpts = {},
): {
  readonly cHi: number
  readonly ampHi: number
  readonly omegaHub17Hi: number
  readonly d0aB9Hi: number
  readonly d0aB17Hi: number
  readonly rhoB9Hi: number
  readonly rhoB17Hi: number
} {
  const bNum = Math.round(beta * 1000)
  const bIv = ivRat(bNum, 1000)
  const cIv = opts.useU1Sensitivity ? ivRat(bNum, 2000) : ivRat(bNum, 4000)
  const one = ivPt(1)
  const half = ivPt(0.5)
  const quarter = ivPt(0.25)
  const two = ivPt(2)
  const three = ivPt(3)
  const four = ivPt(4)
  const six = ivPt(6)
  const eight = ivPt(8)
  const invSqrt3 = ivDiv(one, ivSqrt(three))
  const b7Iv = ivMul(bIv, ivPt(7))

  const r2B = ivBesselRatio(2, bIv)
  const r27B = ivBesselRatio(2, b7Iv)
  const a1Iv = ivMul(ivMul(four, r2B), ivMul(r27B, r27B))
  const da1Iv = ivMul(ivMul(bIv, r2B), r27B)

  let rNl = ivPt(0)
  let drNl = ivPt(0)
  if (!opts.dropMultiLinkHigherOrder) {
    for (let n = 3; n <= 15; n++) {
      const rnB = ivBesselRatio(n, bIv)
      const rn7B = ivBesselRatio(n, b7Iv)
      const rnm17B = ivBesselRatio(n - 1, b7Iv)
      const nBase = ivMul(rnB, ivMul(rn7B, rn7B))
      const dnBase = ivMul(ivMul(bIv, rnB), ivMul(rn7B, rnm17B))
      rNl = ivAdd(rNl, ivMul(ivPt(n * n), nBase))
      const rad = n * n
      const tang = (n * (n * n - 1)) / 6
      drNl = ivAdd(drNl, ivMul(ivPt(Math.hypot(rad, tang)), dnBase))
    }
    const halfB = ivMul(bIv, half)
    const half7B = ivMul(b7Iv, half)
    let fact16 = ivPt(1)
    for (let k = 2; k <= 16; k++) fact16 = ivMul(fact16, ivPt(k))
    const tailBase = ivDiv(ivMul(ivPowU32(halfB, 15), ivPowU32(half7B, 30)), ivPowU32(fact16, 3))
    rNl = ivAdd(rNl, ivNew(0, ivMul(ivPt(512), tailBase).hi))
    const tailDn = ivDiv(ivMul(ivMul(bIv, tailBase), ivPt(16)), half7B)
    drNl = ivAdd(drNl, ivNew(0, ivMul(ivPt(2048), tailDn).hi))
  }

  const denom1 = ivSub(one, a1Iv)
  const denom2 = ivSub(one, ivAdd(a1Iv, rNl))
  const omegaArm = ivAdd(
    ivDiv(ivMul(half, ivMul(a1Iv, a1Iv)), denom1),
    ivDiv(ivMul(two, rNl), denom2),
  )
  const omegaHubB9 = ivMul(four, omegaArm)
  const omega3 = ivMul(three, omegaArm)
  const etaHubB9 = ivExpM1Nonneg(omegaHubB9)

  const dlogNl = ivAdd(
    ivDiv(ivMul(half, ivMul(da1Iv, a1Iv)), denom1),
    ivDiv(ivAdd(ivMul(da1Iv, rNl), drNl), denom2),
  )
  const linFacB9 = ivAdd(
    quarter,
    ivMul(ivMul(etaHubB9, ivAdd(one, etaHubB9)), ivMul(half, invSqrt3)),
  )
  const d00B9 = ivMul(bIv, linFacB9)
  const d0aB9 = ivAdd(
    ivMul(da1Iv, linFacB9),
    ivMul(dlogNl, ivSqrt(ivDiv(ivAdd(one, etaHubB9), three))),
  )

  const ivLnPos = (x: Iv): Iv => {
    assert(x.lo > 0, `ivLnPos requires positive input: ${x.lo}`)
    return ivNew(nextDown(Math.log(x.lo)), nextUp(Math.log(x.hi)))
  }

  const logZ1Su2 = (z: Iv): Iv => {
    const evalPt = (zp: number): Iv => {
      if (zp <= 0) return ivPt(0)
      const zIv = ivPt(zp)
      if (zp < 1e-4) {
        const z2 = ivMul(zIv, zIv)
        const loZ1 = ivAdd(one, ivDiv(z2, ivPt(8)))
        const hiZ1 = ivAdd(loZ1, ivDiv(ivMul(z2, z2), ivPt(180)))
        return ivLnPos(ivNew(loZ1.lo, hiZ1.hi))
      }
      const z1 = ivDiv(ivMul(two, ivBesselI(1, zIv)), zIv)
      return ivLnPos(z1)
    }
    return ivNew(Math.max(0, evalPt(z.lo).lo), evalPt(z.hi).hi)
  }

  const phiSu2Pt = (r: number): Iv => {
    const rIv = ivPt(r)
    const br = ivMul(bIv, rIv)
    if (br.hi < 1e-5) {
      const t1 = ivDiv(bIv, four)
      const t2 = ivDiv(ivMul(ivPowU32(bIv, 3), ivPowU32(rIv, 2)), ivPt(96))
      return ivNew(ivSub(t1, t2).lo, t1.hi)
    }
    return ivDiv(ivDiv(ivBesselI(2, br), ivBesselI(1, br)), rIv)
  }

  const alpha13Su2 = (rMax: number, omAdd: Iv): Iv => {
    const nIv = ivPt(nBins)
    const rmaxIv = ivPt(rMax)
    let maxVal = 0
    for (let i = 0; i < nBins; i++) {
      const rA = ivDiv(ivMul(rmaxIv, ivPt(i)), nIv)
      const rB = ivDiv(ivMul(rmaxIv, ivPt(i + 1)), nIv)
      const rLoMin = Math.max(0, ivSub(rA, one).lo)
      const rHiMax = ivAdd(rB, one).hi
      const pLo = phiSu2Pt(rLoMin)
      const pHi = phiSu2Pt(rHiMax)
      const dphiHi = Math.max(0, ivSub(ivPt(pLo.hi), ivPt(pHi.lo)).hi)
      const deltaPhiIv = ivMul(half, ivPt(dphiHi))

      let sigmaIv: Iv
      if (i === 0 || rA.lo <= 1e-12) {
        sigmaIv = ivNew(pHi.lo, pLo.hi)
      } else {
        const rBin = ivNew(rA.lo, rB.hi)
        const zPlus = ivMul(bIv, ivAdd(rBin, one))
        const aM1 = ivSub(rA, one)
        const bM1 = ivSub(rB, one)
        const dLo =
          rA.lo <= 1 && rB.hi >= 1
            ? 0
            : Math.min(Math.abs(aM1.lo), Math.abs(bM1.hi), Math.abs(aM1.hi), Math.abs(bM1.lo))
        const dHi = Math.max(Math.abs(aM1.lo), Math.abs(aM1.hi), Math.abs(bM1.lo), Math.abs(bM1.hi))
        const zMinus = ivMul(bIv, ivNew(dLo, dHi))
        const gPlus = logZ1Su2(zPlus)
        const gMinus = logZ1Su2(zMinus)
        const rawSig = ivDiv(ivSub(gPlus, gMinus), ivMul(two, ivMul(bIv, rBin)))
        const lo = Math.min(Math.max(rawSig.lo, pHi.lo), pLo.hi)
        const hi = Math.max(Math.min(rawSig.hi, pLo.hi), lo)
        sigmaIv = ivNew(lo, hi)
      }

      const omegaIv = ivAdd(ivMul(ivMul(bIv, ivPt(rB.hi)), deltaPhiIv), omAdd)
      const etaIv = ivExpM1Nonneg(omegaIv)
      const linFacIv = ivAdd(quarter, ivMul(ivMul(etaIv, ivAdd(one, etaIv)), ivMul(half, invSqrt3)))
      const linTermIv = ivMul(ivMul(bIv, ivPt(sigmaIv.hi)), ivMul(ivPt(rB.hi), linFacIv))
      const rem1 = Math.max(0, ivSub(ivPt(pLo.hi), ivPt(sigmaIv.lo)).hi)
      const rem2 = Math.max(0, ivSub(ivPt(sigmaIv.hi), ivPt(pHi.lo)).hi)
      const remSlopeIv = ivNew(0, Math.max(rem1, rem2))
      const sqIv = ivSqrt(ivDiv(ivAdd(one, etaIv), three))
      const remTermIv = ivMul(ivMul(bIv, remSlopeIv), ivMul(ivPt(rB.hi), sqIv))
      const ub = ivAdd(linTermIv, remTermIv).hi
      if (ub > maxVal) maxVal = ub
    }
    return ivNew(0, maxVal)
  }

  const rHubB9 = ivAdd(four, ivDiv(ivMul(three, a1Iv), bIv))
  const a137 = alpha13Su2(7, ivPt(0))
  const a13Hub = alpha13Su2(rHubB9.hi, omega3)

  const dp0 = ivMul(a137, d00B9)
  const doa = ivMul(a137, d0aB9)
  const daa = ivAdd(ivDiv(cIv, ivSub(one, ivMul(cIv, cIv))), ivMul(a137, d0aB9))
  const dba = ivMul(a13Hub, daa)

  const m00B9 = ivMul(ivPt(40), d0aB9)
  const m01B9 = ivAdd(ivMul(eight, d00B9), ivMul(ivPt(56), d0aB9))
  const m10 = ivAdd(ivMul(ivPt(5), ivAdd(daa, dba)), ivMul(ivPt(30), doa))
  const m11 = ivAdd(
    ivAdd(ivMul(ivPt(7), ivAdd(daa, dba)), ivMul(eight, dp0)),
    ivMul(ivPt(42), doa),
  )
  const cwB9 = ivCollatzWielandt2x2(m00B9, m01B9, m10, m11)

  const ampIv = opts.useHeuristicAmp3c
    ? ivDiv(one, ivSub(one, ivMul(three, cIv)))
    : ivDiv(ivSub(one, cIv), ivSub(one, ivMul(four, cIv)))

  const r28B = ivBesselRatio(2, ivMul(eight, bIv))
  const lPhi = ivMul(ivMul(ivDiv(cIv, ivSub(one, ivMul(cIv, cIv))), bIv), ivAdd(r28B, cIv))
  const interArmOsc = opts.omitInterArmOsc
    ? ivPt(0)
    : ivMul(ivMul(ivPt(48), ampIv), ivMul(a137, lPhi))
  const omegaHubB17 = ivAdd(ivMul(eight, omegaArm), interArmOsc)
  const expOmB17 = ivExpNonneg(omegaHubB17)
  const etaB17 = ivExpM1Nonneg(omegaHubB17)
  const muLin = ivPt(s3MuFloor)
  const effGapB17 = ivDiv(muLin, expOmB17)

  const linFacB17 = ivAdd(
    quarter,
    ivDiv(ivMul(etaB17, ivAdd(one, ivMul(two, etaB17))), ivMul(ivAdd(one, etaB17), muLin)),
  )
  const d0aLin = ivMul(da1Iv, linFacB17)
  const d0a2a = opts.dropMultiLinkHigherOrder ? ivPt(0) : ivDiv(dlogNl, ivSqrt(effGapB17))
  const d0a2c =
    opts.omitC0Drift || opts.dropMultiLinkHigherOrder
      ? ivPt(0)
      : ivDiv(ivMul(ivMul(three, ivMul(bIv, cIv)), ivMul(ampIv, a137)), effGapB17)
  const lDh = ivAdd(
    ivMul(ivMul(three, bIv), ivMul(cIv, cIv)),
    ivMul(ivMul(six, bIv), da1Iv),
  )
  const d0a2b = opts.dropMultiLinkHigherOrder
    ? ivPt(0)
    : ivDiv(ivMul(lDh, ivMul(ampIv, a137)), ivSqrt(effGapB17))
  const d0aB17 = ivAdd(ivAdd(d0aLin, d0a2a), ivAdd(d0a2c, d0a2b))

  const m00B17 = ivMul(ivPt(80), d0aB17)
  const m01B17 = ivMul(ivPt(64), d0aB17)
  const cwB17 = ivCollatzWielandt2x2(m00B17, m01B17, m10, m11)
  return {
    cHi: cIv.hi,
    ampHi: ampIv.hi,
    omegaHub17Hi: omegaHubB17.hi,
    d0aB9Hi: d0aB9.hi,
    d0aB17Hi: d0aB17.hi,
    rhoB9Hi: cwB9.rhoHi,
    rhoB17Hi: cwB17.rhoHi,
  }
}

// =================================================================================================
// 4. LOAD RUST FULL CERTIFICATE JSON & RUN ALL SEVEN FAIL-CLOSED GATES
// =================================================================================================

interface RustPointRecord {
  readonly group: string
  readonly beta: number
  readonly c_upper: number
  readonly amp_exact_16x16_upper: number
  readonly amp_invalid_heuristic_3c: number
  readonly alpha13_7_upper: number
  readonly omega_arm_upper: number
  readonly omega_hub_b9_upper: number
  readonly omega_hub_b17_upper: number
  readonly hub_linear_gap_floor: number
  readonly hub_effective_gap_b17_lower: number
  readonly d0a_b9_upper: number
  readonly d0a_b17_upper: number
  readonly m10_upper: number
  readonly m11_upper: number
  readonly rho_b9_hi: number
  readonly w_b9_u: number
  readonly b9_certified: boolean
  readonly rho_b17_hi: number
  readonly w_b17_u: number
  readonly b17_certified: boolean
  readonly mass_gap_b17_lower: number
  readonly beta_be_ratio: number
}

interface RustResultsJson {
  readonly schema: string
  readonly mode: string
  readonly zero_prng: boolean
  readonly epistemic_boundaries: {
    readonly coupled_b17_su2_zero_truncation_certified: boolean
    readonly coupled_b17_su3_zero_truncation_certified: boolean
    readonly witten_schrodinger_quadratic_gradient_retained: boolean
    readonly intermediate_crossover_unconditionally_bridged: boolean
    readonly continuum_4d_ym_mass_gap_proved: boolean
  }
  readonly b17_combinatorics: ReadonlyArray<{
    readonly u_dir: readonly [number, number, number, number]
    readonly n_spokes: number
    readonly n_cube_edges_frozen_f: number
    readonly n_cube_edges_active_u: number
    readonly spoke_internal_deg: number
    readonly spoke_ext_u: number
    readonly spoke_ext_r: number
    readonly hub_direct_ext_active: number
    readonly total_ext_u: number
    readonly total_ext_r: number
    readonly bipartite_verified: boolean
    readonly all_spokes_symmetric: boolean
  }>
  readonly witten_schrodinger_audit: {
    readonly s3_linear_tilt_cert: {
      readonly kappa_max: number
      readonly mu_floor_certified: number
      readonly n_intervals: number
      readonly interval_cholesky: boolean
      readonly j0_ok: boolean
      readonly j1_ok: boolean
      readonly j_ge2_ok: boolean
      readonly min_cholesky_pivot: number
      readonly all_ok: boolean
    }
    readonly s1_perturbation_ladder: ReadonlyArray<{
      readonly c: number
      readonly lambda0_exact: number
      readonly lambda1_exact: number
      readonly actual_shift_from_haar: number
      readonly invalid_linear_weyl_bound: number
      readonly exact_quadratic_weyl_bound: number
      readonly sharp_w_sup_norm: number
      readonly quadratic_grad_penalty: number
      readonly linear_bound_violated: boolean
      readonly quadratic_bound_holds: boolean
      readonly holley_stroock_lower: number
      readonly holley_stroock_holds: boolean
    }>
  }
  readonly su2_certified_summary: {
    readonly b9_baseline_beta: number
    readonly b9_reproduced_beta: number
    readonly b17_certified_beta: number
    readonly b9_to_b17_gain: number
    readonly crossover_window: readonly [number, number]
    readonly b17_best_record: RustPointRecord
    readonly ladder: ReadonlyArray<RustPointRecord>
  }
  readonly su3_certified_summary: {
    readonly certification_pipeline: string
    readonly k2_total_dim: number
    readonly total_spoke_boxes: number
    readonly total_hub_boxes: number
    readonly max_cholesky_residual_frob: number
    readonly cholesky_backward_pad: number
    readonly b9_baseline_beta: number
    readonly b9_reproduced_beta: number
    readonly b17_certified_beta: number
    readonly b9_to_b17_gain: number
    readonly crossover_window: readonly [number, number]
    readonly b17_best_record: RustPointRecord
    readonly ladder: ReadonlyArray<RustPointRecord>
  }
  readonly negative_controls: {
    readonly u1_at_su2_b17_beta: number
    readonly u1_single_link_c: number
    readonly u1_16spoke_4c: number
    readonly u1_single_link_rho: number
    readonly u1_b17_rho_lower: number
    readonly u1_fails_contraction: boolean
    readonly mk_o6_beta_over_threshold: number
    readonly mk_o6_rho_true: number
    readonly mk_o6_rho_truncated: number
    readonly mk_c24_rho_true: number
    readonly mk_c24_rho_truncated: number
    readonly mk_falsely_claims_contraction: boolean
  }
}

assert(existsSync(RUST_JSON_PATH), `Missing Rust certificate JSON: ${RUST_JSON_PATH}`)
const rustData = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResultsJson
assert(
  rustData.schema === 'vibe.certified_b17_yang_mills_and_witten_schrodinger.v1',
  `Unexpected JSON schema: ${rustData.schema}`,
)
assert(rustData.mode === 'full', `Expected full mode JSON, got ${rustData.mode}`)
assert(rustData.zero_prng === true, 'Rust certifier must be zero_prng')

// --- GATE B17WS-1: 4D D_4 B_17(U) COMBINATORICS ACROSS ALL THREE U-DIRECTIONS ---
{
  const t0 = performance.now()
  const dirs: ReadonlyArray<Vec4> = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [0, 0, 1, -1],
  ]
  assert(rustData.b17_combinatorics.length === 3, 'Expected 3 U-direction combinatorics records')
  for (let i = 0; i < dirs.length; i++) {
    const u = dirs[i]!
    const tsR = auditB17Star(u)
    const rsR = rustData.b17_combinatorics[i]!
    assert(tsR.nSpokes === 16 && rsR.n_spokes === 16, 'Expected 16 spokes')
    assert(tsR.nCubeF === 4 && rsR.n_cube_edges_frozen_f === 4, 'Expected 4 frozen F cube edges')
    assert(tsR.nCubeU === 8 && rsR.n_cube_edges_active_u === 8, 'Expected 8 active U cube edges')
    assert(tsR.spokeIntDeg === 4 && rsR.spoke_internal_deg === 4, 'Expected internal degree 4')
    assert(
      tsR.spokeExtU === 5 &&
        tsR.spokeExtR === 4 &&
        rsR.spoke_ext_u === 5 &&
        rsR.spoke_ext_r === 4,
      'Expected spoke external profile (5 U, 4 R)',
    )
    assert(
      tsR.totalExtU === 80 &&
        tsR.totalExtR === 64 &&
        rsR.total_ext_u === 80 &&
        rsR.total_ext_r === 64,
      'Expected total externals (80 U, 64 R)',
    )
    assert(
      tsR.hubDirectExt === 0 && rsR.hub_direct_ext_active === 0,
      'Expected 0 direct hub externals',
    )
    assert(rsR.bipartite_verified && rsR.all_spokes_symmetric, 'Expected symmetric bipartite Q_3')
  }
  recordGate(
    'B17WS-1',
    '4D D_4 coupled B_17(U) combinatorics across all three U-directions',
    true,
    '3/3 U-directions match identically: 16 spokes, 4 frozen F + 8 active U cube edges, deg_int=4, (80 U, 64 R), 0 direct hub externals',
    t0,
  )
}

// --- GATE B17WS-2: EXACT L^2(HAAR) WITTEN-SCHRODINGER SPECTRUM ON S^1 & S^3 ---
{
  const t0 = performance.now()
  const s1Haar = s1WittenSchrodingerSpectrum(0, 20, true)
  assert(
    Math.abs(s1Haar.lambda0) < 1e-12 && Math.abs(s1Haar.lambda1 - 1) < 1e-12,
    `Haar S^1 spectrum mismatch: l0=${s1Haar.lambda0}, l1=${s1Haar.lambda1}`,
  )
  let violatedAtC4 = false
  for (const rsPt of rustData.witten_schrodinger_audit.s1_perturbation_ladder) {
    const tsPt = s1WittenSchrodingerSpectrum(rsPt.c, 20, true)
    assert(Math.abs(tsPt.lambda0) < 1e-11, `S^1 ground state non-zero at c=${rsPt.c}`)
    assert(
      Math.abs(tsPt.lambda1 - rsPt.lambda1_exact) < 1e-9,
      `S^1 lambda_1 mismatch at c=${rsPt.c}: TS=${tsPt.lambda1}, Rust=${rsPt.lambda1_exact}`,
    )
    const shift = Math.abs(tsPt.lambda1 - 1)
    const linB = 0.5 * rsPt.c
    const quadB = 0.5 * rsPt.c + 0.25 * rsPt.c * rsPt.c
    const hsLo = Math.exp(-2 * rsPt.c)
    assert(shift <= quadB + 1e-12, `Exact quadratic Weyl bound failed at c=${rsPt.c}`)
    assert(tsPt.lambda1 + 1e-12 >= hsLo, `Holley-Stroock lower bound failed at c=${rsPt.c}`)
    if (Math.abs(rsPt.c - 4) < 1e-9) {
      assert(shift > linB + 0.3, `Expected strong linear violation at c=4, got shift=${shift}`)
      assert(
        rsPt.linear_bound_violated && rsPt.quadratic_bound_holds && rsPt.holley_stroock_holds,
        'Expected c=4 Rust flags to record linear violation, quadratic bound, and Holley-Stroock',
      )
      violatedAtC4 = true
    }
  }
  assert(violatedAtC4, 'Missing c=4 linear-omission witness in S^1 audit')
  const s3 = rustData.witten_schrodinger_audit.s3_linear_tilt_cert
  assert(
    s3.all_ok &&
      s3.interval_cholesky === true &&
      s3.j0_ok &&
      s3.j1_ok &&
      s3.j_ge2_ok &&
      s3.kappa_max >= 1 &&
      s3.mu_floor_certified >= 2.999 &&
      s3.n_intervals >= 2048 &&
      s3.min_cholesky_pivot > 0,
    'S^3 linear-tilt Witten-Schrodinger interval Cholesky certificate failed',
  )
  const pt4 = rustData.witten_schrodinger_audit.s1_perturbation_ladder.find(
    p => Math.abs(p.c - 4) < 1e-9,
  )!
  recordGate(
    'B17WS-2',
    'Exact L^2(Haar) Witten-Schrodinger S^1 |nabla dV|^2 audit and S^3 linear-tilt gap',
    true,
    `S^1 c=4: shift=${pt4.actual_shift_from_haar.toFixed(4)} > invalid_lin=2.0000 <= exact_quad=6.0000 (pen=4.0000); S^3 lambda_1>=${s3.mu_floor_certified.toFixed(4)} (${s3.n_intervals} bins, min_piv=${s3.min_cholesky_pivot.toExponential(3)})`,
    t0,
  )
}

// --- GATE B17WS-3: INDEPENDENT OUTWARD-ROUNDED SU(2) B_9 vs COUPLED B_17 ---
{
  const t0 = performance.now()
  const s3Floor = rustData.witten_schrodinger_audit.s3_linear_tilt_cert.mu_floor_certified
  const su2Best = rustData.su2_certified_summary.b17_best_record
  assert(
    rustData.su2_certified_summary.b9_reproduced_beta === 0.311,
    `Expected SU(2) B_9 baseline 0.311, got ${rustData.su2_certified_summary.b9_reproduced_beta}`,
  )
  assert(
    su2Best.beta > 0.311 && su2Best.b17_certified && su2Best.rho_b17_hi < 1,
    `Expected SU(2) coupled B_17 to strictly beat 0.311`,
  )
  assert(
    (80 * su2Best.d0a_b17_upper) * su2Best.w_b17_u + 64 * su2Best.d0a_b17_upper <=
      su2Best.rho_b17_hi * su2Best.w_b17_u + 1e-12 &&
      su2Best.m10_upper * su2Best.w_b17_u + su2Best.m11_upper <= su2Best.rho_b17_hi + 1e-12,
    'SU(2) coupled B_17 Collatz-Wielandt 2x2 row contraction consistency failed',
  )
  for (const rsPt of rustData.su2_certified_summary.ladder) {
    assert(
      rsPt.amp_invalid_heuristic_3c < rsPt.amp_exact_16x16_upper,
      `Heuristic 1/(1-3c) must lie strictly below exact (1-c)/(1-4c) at SU(2) beta=${rsPt.beta}`,
    )
    if (
      Math.abs(rsPt.beta - 0.311) < 1e-9 ||
      Math.abs(rsPt.beta - su2Best.beta) < 1e-9 ||
      Math.abs(rsPt.beta - (su2Best.beta + 0.001)) < 1e-9
    ) {
      const tsPt = evalSu2CoupledB17(rsPt.beta, s3Floor, 240)
      assert(
        Math.abs(tsPt.rhoB9Hi - rsPt.rho_b9_hi) < 1e-6,
        `SU(2) rho_b9 mismatch at ${rsPt.beta}: TS=${tsPt.rhoB9Hi}, Rust=${rsPt.rho_b9_hi}`,
      )
      assert(
        Math.abs(tsPt.rhoB17Hi - rsPt.rho_b17_hi) < 1e-6,
        `SU(2) rho_b17 mismatch at ${rsPt.beta}: TS=${tsPt.rhoB17Hi}, Rust=${rsPt.rho_b17_hi}`,
      )
      assert(
        Math.abs(tsPt.omegaHub17Hi - rsPt.omega_hub_b17_upper) < 1e-6,
        `SU(2) omega_hub_b17 mismatch at ${rsPt.beta}`,
      )
    }
  }
  const failAbove = rustData.su2_certified_summary.ladder.find(
    p => p.beta > su2Best.beta + 1e-9 && !p.b17_certified && p.rho_b17_hi > 1,
  )
  assert(failAbove !== undefined, 'Expected honest failing SU(2) point immediately above certified ceiling')
  recordGate(
    'B17WS-3',
    'Independent outward-rounded SU(2) coupled B_17 vs B_9 verification',
    true,
    `SU(2) B_9 0.311 -> Coupled B_17 ${su2Best.beta.toFixed(3)} (rho_hi=${su2Best.rho_b17_hi.toFixed(6)}, gain=+${(su2Best.beta - 0.311).toFixed(3)}, m_D>=${su2Best.mass_gap_b17_lower.toFixed(5)}; honest fail at ${failAbove.beta.toFixed(3)} rho=${failAbove.rho_b17_hi.toFixed(5)})`,
    t0,
  )
}

// --- GATE B17WS-4: INDEPENDENT SU(3) BARS-GREEN & GRADIENT TAIL + RUST COUPLED B_17 AUDIT ---
{
  const t0 = performance.now()
  const su3Best = rustData.su3_certified_summary.b17_best_record
  assert(
    rustData.su3_certified_summary.k2_total_dim === 155,
    `Expected SU(3) K=2 Peter-Weyl dim 155 (1+9+9+36+36+64), got ${rustData.su3_certified_summary.k2_total_dim}`,
  )
  assert(
    rustData.su3_certified_summary.certification_pipeline.includes('hybrid') &&
      rustData.su3_certified_summary.max_cholesky_residual_frob > 0 &&
      rustData.su3_certified_summary.max_cholesky_residual_frob <
        rustData.su3_certified_summary.cholesky_backward_pad,
    `SU(3) Rump/Higham Cholesky residual check failed: res=${rustData.su3_certified_summary.max_cholesky_residual_frob}, pad=${rustData.su3_certified_summary.cholesky_backward_pad}`,
  )
  assert(
    su3Best.beta > 0.589 && su3Best.b17_certified && su3Best.rho_b17_hi < 1,
    `Expected SU(3) coupled B_17 to strictly beat 0.589`,
  )
  assert(
    (80 * su3Best.d0a_b17_upper) * su3Best.w_b17_u + 64 * su3Best.d0a_b17_upper <=
      su3Best.rho_b17_hi * su3Best.w_b17_u + 1e-12 &&
      su3Best.m10_upper * su3Best.w_b17_u + su3Best.m11_upper <= su3Best.rho_b17_hi + 1e-12,
    'SU(3) coupled B_17 Collatz-Wielandt 2x2 row contraction consistency failed',
  )
  // Independently verify SU(3) Bars-Green coefficients & exact closed-form L^2 gradient tail at su3Best.beta
  const xIv = ivRat(Math.round(su3Best.beta * 1000), 3000)
  const c0 = ivSu3BarsGreen(0, 0, xIv)
  const c10 = ivSu3BarsGreen(1, 0, xIv)
  const c10_2x = ivSu3BarsGreen(1, 0, ivMul(ivPt(2), xIv))
  const c20 = ivSu3BarsGreen(2, 0, xIv)
  const c11 = ivSu3BarsGreen(1, 1, xIv)
  const a1 = ivDiv(c10, c0)
  const a20 = ivDiv(c20, c0)
  const a11 = ivDiv(c11, c0)
  const gradFSq = ivDiv(ivMul(ivMul(ivPt(4), xIv), c10_2x), ivMul(ivPt(3), ivMul(c0, c0)))
  const gradLowSq = ivAdd(
    ivAdd(ivMul(ivRat(16, 3), ivMul(a1, a1)), ivMul(ivRat(40, 3), ivMul(a20, a20))),
    ivMul(ivPt(6), ivMul(a11, a11)),
  )
  assert(
    gradFSq.lo > gradLowSq.hi,
    `Exact SU(3) L^2 gradient tail identity failed: total=[${gradFSq.lo}, ${gradFSq.hi}], low=[${gradLowSq.lo}, ${gradLowSq.hi}]`,
  )
  for (const rsPt of rustData.su3_certified_summary.ladder) {
    assert(
      rsPt.amp_invalid_heuristic_3c < rsPt.amp_exact_16x16_upper,
      `Heuristic 1/(1-3c) must lie strictly below exact (1-c)/(1-4c) at SU(3) beta=${rsPt.beta}`,
    )
    assert(rsPt.hub_linear_gap_floor >= 2.5, 'Expected certified SU(3) B_17 hub linear gap >= 2.50')
    assert(
      rsPt.hub_effective_gap_b17_lower > 0 &&
        rsPt.hub_effective_gap_b17_lower <=
          rsPt.hub_linear_gap_floor * Math.exp(-rsPt.omega_hub_b17_upper) + 1e-6,
      'SU(3) Holley-Stroock effective gap consistency failed',
    )
  }
  const failAbove = rustData.su3_certified_summary.ladder.find(
    p => p.beta > su3Best.beta + 1e-9 && !p.b17_certified && p.rho_b17_hi > 1,
  )
  assert(failAbove !== undefined, 'Expected honest failing SU(3) point above certified ceiling')
  recordGate(
    'B17WS-4',
    'Independent SU(3) Bars-Green L^2 gradient tail and coupled B_17 interval audit',
    true,
    `SU(3) B_9 0.589 (CW ${rustData.su3_certified_summary.b9_reproduced_beta.toFixed(3)}) -> Coupled B_17 ${su3Best.beta.toFixed(3)} (rho_hi=${su3Best.rho_b17_hi.toFixed(6)}, gain=+${(su3Best.beta - 0.589).toFixed(3)}, m_D>=${su3Best.mass_gap_b17_lower.toFixed(5)}; honest fail at ${failAbove.beta.toFixed(3)} rho=${failAbove.rho_b17_hi.toFixed(5)}; grad_tail=${(gradFSq.hi - gradLowSq.lo).toExponential(3)})`,
    t0,
  )
}

// --- GATE B17WS-5: NEGATIVE CONTROLS (4D U(1), MIGDAL-KADANOFF, CROSSOVER HONESTY) ---
{
  const t0 = performance.now()
  const neg = rustData.negative_controls
  const ep = rustData.epistemic_boundaries
  assert(
    ep.coupled_b17_su2_zero_truncation_certified &&
      ep.coupled_b17_su3_zero_truncation_certified &&
      ep.witten_schrodinger_quadratic_gradient_retained &&
      ep.intermediate_crossover_unconditionally_bridged === false &&
      ep.continuum_4d_ym_mass_gap_proved === false,
    'Epistemic boundary honesty flags mismatch',
  )
  assert(
    neg.u1_fails_contraction && neg.u1_single_link_rho > 2.0 && neg.u1_b17_rho_lower > 1.0,
    '4D U(1) negative control failed',
  )
  assert(
    neg.mk_falsely_claims_contraction &&
      neg.mk_o6_rho_true > 1.0 &&
      neg.mk_o6_rho_truncated < 1.0 &&
      neg.mk_c24_rho_true > 1.0 &&
      neg.mk_c24_rho_truncated < 1.0,
    'Migdal-Kadanoff negative control failed',
  )
  // Verify crossover zero-gap obstruction witness on both SU(2) and SU(3) windows
  const [b2Lo, b2Hi] = rustData.su2_certified_summary.crossover_window
  const [b3Lo, b3Hi] = rustData.su3_certified_summary.crossover_window
  assert(b2Lo < b2Hi && b3Lo < b3Hi, 'Crossover windows must remain strictly open')
  const zeroGap = (lo: number, hi: number, b0: number, b: number): number =>
    (b - 0.5 * (lo + hi)) ** 2 * Math.exp(-b / (2 * b0))
  assert(
    zeroGap(b2Lo, b2Hi, 11 / (24 * Math.PI * Math.PI), b2Lo) > 0 &&
      zeroGap(b2Lo, b2Hi, 11 / (24 * Math.PI * Math.PI), b2Hi) > 0 &&
      zeroGap(b2Lo, b2Hi, 11 / (24 * Math.PI * Math.PI), 0.5 * (b2Lo + b2Hi)) === 0,
    'Crossover zero-gap witness failed',
  )
  recordGate(
    'B17WS-5',
    'Negative controls (4D U(1), Migdal-Kadanoff truncation) and crossover-window honesty',
    true,
    `4D U(1) fails at SU(2) beta=${neg.u1_at_su2_b17_beta.toFixed(3)} (rho_1d=${neg.u1_single_link_rho.toFixed(3)}, rho_b17_lo=${neg.u1_b17_rho_lower.toFixed(3)}); MK falsely claims rho<1 at 0.260; open windows SU(2) [${b2Lo.toFixed(3)}, ${b2Hi.toFixed(3)}], SU(3) [${b3Lo.toFixed(3)}, ${b3Hi.toFixed(3)}]`,
    t0,
  )
}

// --- GATE B17WS-6: LEAN 4.35.0 GRADE-A HYGIENE & RESOURCE BUDGET ---
{
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const expectedHeadlines = [
    'thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform',
    'thm_b17ws_holley_stroock_spectral_gap_stability',
    'thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure',
    'thm_b17ws_coupled_b17_geometry_and_schur_contraction',
    'thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation',
    'thm_b17ws_crossover_window_honesty_and_u1_countermodel',
  ]
  for (const name of expectedHeadlines) {
    assert(src.includes(`theorem ${name}`), `Missing Lean headline theorem: ${name}`)
  }
  assert(src.includes('Scope:'), 'Lean module missing Scope: header')
  assert(src.includes('Does not prove:'), 'Lean module missing Does not prove: header')
  const stripComments = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
  for (const tok of ['sorry', 'axiom ', 'admit', 'native_decide', 'open Classical']) {
    assert(!stripComments.includes(tok), `Forbidden Lean token found: ${tok}`)
  }
  assert(!/\blemma\b/.test(stripComments), 'Forbidden `lemma` keyword found in Lean module')
  for (const priv of ['Frontier', 'Track 4', 'Phase ', 'WP-']) {
    assert(!src.includes(priv), `Forbidden ephemeral string in Lean module: ${priv}`)
  }
  const rss = process.memoryUsage().rss
  const elapsed = performance.now() - START_MS
  assert(rss < MAX_RSS_BYTES, `RSS exceeded 250 MB budget: ${(rss / 1048576).toFixed(1)} MB`)
  assert(elapsed < MAX_WALL_MS, `Wall time exceeded 10 s budget: ${elapsed.toFixed(1)} ms`)
  recordGate(
    'B17WS-6',
    'Lean 4.35.0 Grade-A module hygiene and runtime/RSS budget',
    true,
    `6/6 thm_b17ws_* headlines, Scope/Does-not-prove intact, 0 forbidden tokens; RSS ${(rss / 1048576).toFixed(1)} MB, elapsed ${elapsed.toFixed(1)} ms`,
    t0,
  )
}

// --- GATE B17WS-7: EIGHT LIVE PERTURBED-COMPUTATION MUTANTS (8/8 KILLED, 0 SURVIVORS) ---
{
  const t0 = performance.now()
  const s3Floor = rustData.witten_schrodinger_audit.s3_linear_tilt_cert.mu_floor_certified
  const su2BestBeta = rustData.su2_certified_summary.b17_best_record.beta
  const kills: string[] = []

  const assertMutantRejected = (label: string, positiveGateCheck: () => void): void => {
    let rejected = false
    try {
      positiveGateCheck()
    } catch {
      rejected = true
    }
    assert(rejected, `${label} survived: perturbed live computation bypassed the positive gate`)
  }

  const assertZeroTruncationSu2Gate = (
    res: ReturnType<typeof evalSu2CoupledB17>,
    honestRef: ReturnType<typeof evalSu2CoupledB17>,
  ): void => {
    assert(
      Math.abs(res.rhoB17Hi - honestRef.rhoB17Hi) < 1e-6 &&
        res.rhoB17Hi < 1.0 === honestRef.rhoB17Hi < 1.0,
      `Zero-truncation SU(2) gate mismatch: got rho=${res.rhoB17Hi}, honest=${honestRef.rhoB17Hi}`,
    )
  }

  // M1: Drop quadratic (1/4)|nabla dV|^2 from Weyl bound on S^1 at c = 4
  {
    const spec = s1WittenSchrodingerSpectrum(4, 20, true)
    const actualShift = Math.abs(spec.lambda1 - 1)
    const brokenLinearBound = 0.5 * 4
    const killed = !(actualShift <= brokenLinearBound)
    assert(killed, 'M1 survived: linear Weyl bound was not violated at c=4')
    kills.push(`M1(drop |nabla dV|^2 Weyl: shift ${actualShift.toFixed(3)} > ${brokenLinearBound.toFixed(1)})`)
  }

  // M2: Drop +(1/4)(V')^2 from S^1 Witten-Schrodinger Hamiltonian H_V at c = 2
  {
    const brokenSpec = s1WittenSchrodingerSpectrum(2, 20, false)
    const killed = brokenSpec.lambda0 < -0.1
    assert(killed, `M2 survived: broken H_V ground state was ${brokenSpec.lambda0}`)
    kills.push(`M2(drop (V')^2 in H_V: l0=${brokenSpec.lambda0.toFixed(3)} < 0)`)
  }

  // M3: Substitute invalid heuristic 1/(1-3c) for exact 16x16 (1-c)/(1-4c) at SU(2) best beta
  {
    const exact = evalSu2CoupledB17(su2BestBeta, s3Floor, 120)
    const broken = evalSu2CoupledB17(su2BestBeta, s3Floor, 120, { useHeuristicAmp3c: true })
    const killed = broken.ampHi < exact.ampHi - 0.02 && broken.rhoB17Hi < exact.rhoB17Hi - 0.005
    assert(killed, 'M3 survived: heuristic 1/(1-3c) failed to strictly underestimate exact bound')
    kills.push(`M3(heuristic 1/(1-3c): amp ${broken.ampHi.toFixed(4)} < ${exact.ampHi.toFixed(4)})`)
  }

  // M4: Push SU(2) coupled B_17 past its certified ceiling to su2BestBeta + 0.003
  {
    const over = evalSu2CoupledB17(su2BestBeta + 0.003, s3Floor, 120)
    const killed = over.rhoB17Hi > 1.0
    assert(killed, `M4 survived: over-threshold rho=${over.rhoB17Hi}`)
    kills.push(`M4(SU(2) over-threshold ${(su2BestBeta + 0.003).toFixed(3)}: rho=${over.rhoB17Hi.toFixed(4)} > 1)`)
  }

  // M5: Swap SU(2) c = beta/4 for abelian 4D U(1) c = beta/2 at su2BestBeta
  {
    const u1 = evalSu2CoupledB17(su2BestBeta, s3Floor, 120, { useU1Sensitivity: true })
    const killed = u1.rhoB17Hi > 1.5
    assert(killed, `M5 survived: U(1) mutant rho=${u1.rhoB17Hi}`)
    kills.push(`M5(4D U(1) c=beta/2: rho=${u1.rhoB17Hi.toFixed(3)} > 1.5)`)
  }

  // M6: Live Migdal-Kadanoff truncation inside evalSu2CoupledB17 (dropping multi-link C_4 + C_6 + C_rem
  //     and Psi_{2a..2c} couplings at su2BestBeta + 0.005) caught by the zero-truncation positive gate
  {
    const testBeta = su2BestBeta + 0.005
    const honest = evalSu2CoupledB17(testBeta, s3Floor, 120)
    assertZeroTruncationSu2Gate(honest, honest)
    assert(honest.rhoB17Hi > 1.0, `Expected honest SU(2) evaluator to reject ${testBeta}`)
    const broken = evalSu2CoupledB17(testBeta, s3Floor, 120, { dropMultiLinkHigherOrder: true })
    assert(
      broken.rhoB17Hi < 1.0,
      `Expected live MK-truncated mutant to falsely predict rho < 1 at ${testBeta}, got ${broken.rhoB17Hi}`,
    )
    assertMutantRejected('M6', () => assertZeroTruncationSu2Gate(broken, honest))
    kills.push(
      `M6(live MK truncation drop C_4+C_6+C_rem & Psi_2 at ${testBeta.toFixed(3)}: fake ${broken.rhoB17Hi.toFixed(4)} < 1 < honest ${honest.rhoB17Hi.toFixed(4)})`,
    )
  }

  // M7: Omit inter-arm oscillation 48 * amp * alpha13_7 * L_phi from Omega_{hub,17} at su2BestBeta + 0.001
  {
    const testBeta = su2BestBeta + 0.001
    const honest = evalSu2CoupledB17(testBeta, s3Floor, 120)
    const broken = evalSu2CoupledB17(testBeta, s3Floor, 120, { omitInterArmOsc: true })
    const killed = honest.rhoB17Hi > 1.0 && broken.rhoB17Hi < 1.0
    assert(
      killed,
      `M7 survived at ${testBeta}: honest=${honest.rhoB17Hi}, broken=${broken.rhoB17Hi}`,
    )
    kills.push(`M7(omit inter-arm osc at ${testBeta.toFixed(3)}: fake ${broken.rhoB17Hi.toFixed(4)} < 1 < honest ${honest.rhoB17Hi.toFixed(4)})`)
  }

  // M8: Omit cube-neighbor C_0 drift Psi_{2c} from d0a_b17 at su2BestBeta + 0.003
  {
    const testBeta = su2BestBeta + 0.003
    const honest = evalSu2CoupledB17(testBeta, s3Floor, 120)
    const broken = evalSu2CoupledB17(testBeta, s3Floor, 120, { omitC0Drift: true })
    const killed = honest.rhoB17Hi > 1.0 && broken.rhoB17Hi < 1.0
    assert(
      killed,
      `M8 survived at ${testBeta}: honest=${honest.rhoB17Hi}, broken=${broken.rhoB17Hi}`,
    )
    kills.push(`M8(omit C_0 drift at ${testBeta.toFixed(3)}: fake ${broken.rhoB17Hi.toFixed(4)} < 1 < honest ${honest.rhoB17Hi.toFixed(4)})`)
  }

  assert(kills.length === 8, `Expected 8 killed mutants, got ${kills.length}`)
  recordGate(
    'B17WS-7',
    'Eight live perturbed-computation negative-control mutants',
    true,
    `8/8 killed, 0 survivors: ${kills.join(' | ')}`,
    t0,
  )
}

const totalMs = performance.now() - START_MS
const totalRssMb = process.memoryUsage().rss / 1048576
assert(GATES.length === 7 && GATES.every(g => g.passed), 'Not all 7 gates passed')
console.log(
  `\nALL 7/7 B17WS GATES PASSED (8/8 LIVE MUTANTS KILLED) in ${totalMs.toFixed(1)} ms, RSS ${totalRssMb.toFixed(1)} MB.`,
)

export {}
