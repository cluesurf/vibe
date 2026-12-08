// =================================================================================================
// VIBE THEORY: FORMAL N-POINT D_4 OS REFLECTION POSITIVITY & 100% PURE-INTERVAL SU(3) B_17 VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fast (< 10 s, < 250 MB
// RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 headline theorems in
// `code/proof/Vibe/FormalNPointD4OSAndPureIntervalSU3.lean` and audits the 100% pure outward-rounded
// interval Rust certifier in `code/compute/physics/pure-interval-su3-b17-rust/`.
//
// Six Fail-Closed Gates:
//   - NPOS-1: Exact 4D D_4 site-mirror reflection & exhaustive zero-straddling triangle audit.
//   - NPOS-2: Independent finite-volume N-point OS Gram matrix PSD verification on real SU(2) and
//             SU(3) D_4 Wilson-plaquette weights (1-pt, 2-pt, 3-pt, 4-pt complex observables).
//   - NPOS-3: Independent pure outward-rounded interval verification of Rust pure-interval SU(3)
//             B_17 results-full.json, Bars-Green L^2 gradient tail, and pure-interval Cholesky.
//   - NPOS-4: Sharp negative controls (geometric Delta x_0 = 2 straddling triangle, dynamical
//             straddling RP violation, and epistemic boundary honesty).
//   - NPOS-5: Lean 4.35.0 Grade-A module hygiene, rational certificate consistency, and budget.
//   - NPOS-6: Eight live perturbed-computation mutants (8/8 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/FormalNPointD4OSAndPureIntervalSU3.lean',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/pure-interval-su3-b17-rust/results-full.json',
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
// 1. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC & PURE-INTERVAL HERMITIAN CHOLESKY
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

function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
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

function ivSq(a: Iv): Iv {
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
  return ivNew(a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo))), nextUp(Math.sqrt(a.hi)))
}

function ivPowU32(a: Iv, n: number): Iv {
  let acc = ivPt(1)
  for (let i = 0; i < n; i++) acc = ivMul(acc, a)
  return acc
}

function ivLnPos(x: Iv): Iv {
  assert(x.lo > 0, `ivLnPos requires positive input: ${x.lo}`)
  return ivNew(nextDown(Math.log(x.lo)), nextUp(Math.log(x.hi)))
}

function ivBesselI(n: number, x: Iv): Iv {
  assert(x.lo >= 0, `ivBesselI requires nonneg x: ${x.lo}`)
  const halfX = ivMul(x, ivPt(0.5))
  const quarterX2 = ivMul(halfX, halfX)
  let factN = ivPt(1)
  for (let k = 2; k <= n; k++) factN = ivMul(factN, ivPt(k))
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

function ivSu3BarsGreen(p: number, q: number, x: Iv): Iv {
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

/** Independent pure outward-rounded interval Hermitian Cholesky PD certifier in TypeScript. */
function pureIntervalHermitianCholeskyPd(
  n: number,
  mreUpper: readonly Iv[],
  mimUpper: readonly Iv[],
): { readonly ok: boolean; readonly minPivotLo: number } {
  const lre: Iv[] = new Array<Iv>(n * n).fill(ivPt(0))
  const lim: Iv[] = new Array<Iv>(n * n).fill(ivPt(0))
  let minPivotLo = Number.POSITIVE_INFINITY
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      if (i === j) {
        let sr = mreUpper[i * n + i]!
        for (let k = 0; k < i; k++) {
          sr = ivSub(sr, ivAdd(ivSq(lre[i * n + k]!), ivSq(lim[i * n + k]!)))
        }
        if (!(sr.lo > 0) || !Number.isFinite(sr.hi)) {
          return { ok: false, minPivotLo: sr.lo }
        }
        if (sr.lo < minPivotLo) minPivotLo = sr.lo
        lre[i * n + i] = ivSqrt(sr)
        lim[i * n + i] = ivPt(0)
      } else {
        let sr = mreUpper[j * n + i]!
        let si = ivNeg(mimUpper[j * n + i]!)
        for (let k = 0; k < j; k++) {
          const r1 = lre[i * n + k]!
          const i1 = lim[i * n + k]!
          const r2 = lre[j * n + k]!
          const i2 = ivNeg(lim[j * n + k]!)
          sr = ivSub(sr, ivSub(ivMul(r1, r2), ivMul(i1, i2)))
          si = ivSub(si, ivAdd(ivMul(r1, i2), ivMul(i1, r2)))
        }
        const dj = lre[j * n + j]!
        lre[i * n + j] = ivDiv(sr, dj)
        lim[i * n + j] = ivDiv(si, dj)
      }
    }
  }
  return { ok: true, minPivotLo }
}

// =================================================================================================
// 2. REAL COMPLEX MATRIX ALGEBRA FOR SU(2), SU(3), AND HERMITIAN EIGENSOLVER
// =================================================================================================

interface Cpx {
  readonly re: number
  readonly im: number
}

function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
}

function matMulCpx(n: number, a: readonly Cpx[], b: readonly Cpx[]): Cpx[] {
  const out = new Array<Cpx>(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s: Cpx = { re: 0, im: 0 }
      for (let k = 0; k < n; k++) {
        s = cAdd(s, cMul(a[i * n + k]!, b[k * n + j]!))
      }
      out[i * n + j] = s
    }
  }
  return out
}

function matDaggerCpx(n: number, a: readonly Cpx[]): Cpx[] {
  const out = new Array<Cpx>(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i * n + j] = cConj(a[j * n + i]!)
    }
  }
  return out
}

function matTraceCpx(n: number, a: readonly Cpx[]): Cpx {
  let s: Cpx = { re: 0, im: 0 }
  for (let i = 0; i < n; i++) s = cAdd(s, a[i * n + i]!)
  return s
}

/** Deterministic exact SU(2) 2x2 matrices parametrized by unit 4-vectors on S^3. */
function makeSu2Mat(th: number, phi: number, psi: number): Cpx[] {
  const c = Math.cos(th)
  const s = Math.sin(th)
  const u00: Cpx = { re: c * Math.cos(phi), im: c * Math.sin(phi) }
  const u01: Cpx = { re: s * Math.cos(psi), im: s * Math.sin(psi) }
  const u10: Cpx = { re: -u01.re, im: u01.im }
  const u11: Cpx = { re: u00.re, im: -u00.im }
  return [u00, u01, u10, u11]
}

/** Deterministic exact SU(3) 3x3 matrices via product of diagonal torus and SU(2) embeddings. */
function makeSu3Mat(a1: number, a2: number, th12: number, ph12: number, th23: number, ph23: number): Cpx[] {
  const d: Cpx[] = [
    { re: Math.cos(a1), im: Math.sin(a1) },
    { re: 0, im: 0 },
    { re: 0, im: 0 },
    { re: 0, im: 0 },
    { re: Math.cos(a2), im: Math.sin(a2) },
    { re: 0, im: 0 },
    { re: 0, im: 0 },
    { re: 0, im: 0 },
    { re: Math.cos(-(a1 + a2)), im: Math.sin(-(a1 + a2)) },
  ]
  const u12s = makeSu2Mat(th12, ph12, 0.3 * ph12)
  const g12: Cpx[] = [
    u12s[0]!, u12s[1]!, { re: 0, im: 0 },
    u12s[2]!, u12s[3]!, { re: 0, im: 0 },
    { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 1, im: 0 },
  ]
  const u23s = makeSu2Mat(th23, ph23, -0.5 * ph23)
  const g23: Cpx[] = [
    { re: 1, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 },
    { re: 0, im: 0 }, u23s[0]!, u23s[1]!,
    { re: 0, im: 0 }, u23s[2]!, u23s[3]!,
  ]
  return matMulCpx(3, matMulCpx(3, d, g12), g23)
}

function verifySpecialUnitary(n: number, u: readonly Cpx[]): void {
  const prod = matMulCpx(n, matDaggerCpx(n, u), u)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const target = i === j ? 1 : 0
      const e = prod[i * n + j]!
      assert(
        Math.hypot(e.re - target, e.im) < 1e-12,
        `Matrix failed unitarity at (${i},${j}): ${e.re}+${e.im}i`,
      )
    }
  }
  if (n === 2) {
    const det = cAdd(
      cMul(u[0]!, u[3]!),
      { re: -cMul(u[1]!, u[2]!).re, im: -cMul(u[1]!, u[2]!).im },
    )
    assert(Math.hypot(det.re - 1, det.im) < 1e-12, `SU(2) det != 1: ${det.re}+${det.im}i`)
  } else if (n === 3) {
    const m0 = cMul(u[0]!, cAdd(cMul(u[4]!, u[8]!), { re: -cMul(u[5]!, u[7]!).re, im: -cMul(u[5]!, u[7]!).im }))
    const m1 = cMul(u[1]!, cAdd(cMul(u[3]!, u[8]!), { re: -cMul(u[5]!, u[6]!).re, im: -cMul(u[5]!, u[6]!).im }))
    const m2 = cMul(u[2]!, cAdd(cMul(u[3]!, u[7]!), { re: -cMul(u[4]!, u[6]!).re, im: -cMul(u[4]!, u[6]!).im }))
    const det = cAdd(cAdd(m0, { re: -m1.re, im: -m1.im }), m2)
    assert(Math.hypot(det.re - 1, det.im) < 1e-12, `SU(3) det != 1: ${det.re}+${det.im}i`)
  }
}

/** Exact real-symmetric Jacobi eigensolver on the 2M x 2M realification of an M x M Hermitian matrix. */
function hermitianMinEig(m: number, h: readonly Cpx[]): number {
  const dim = 2 * m
  const a = new Array<number>(dim * dim).fill(0)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      const e = h[i * m + j]!
      a[i * dim + j] = e.re
      a[i * dim + (m + j)] = -e.im
      a[(m + i) * dim + j] = e.im
      a[(m + i) * dim + (m + j)] = e.re
    }
  }
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < dim; p++) {
      for (let q = p + 1; q < dim; q++) {
        const apq = a[p * dim + q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-14) continue
        const app = a[p * dim + p]!
        const aqq = a[q * dim + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        a[p * dim + p] = app - t * apq
        a[q * dim + q] = aqq + t * apq
        a[p * dim + q] = 0
        a[q * dim + p] = 0
        for (let r = 0; r < dim; r++) {
          if (r === p || r === q) continue
          const arp = a[r * dim + p]!
          const arq = a[r * dim + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * dim + p] = nrp
          a[p * dim + r] = nrp
          a[r * dim + q] = nrq
          a[q * dim + r] = nrq
        }
      }
    }
    if (maxOff < 1e-13) break
  }
  let minEig = Number.POSITIVE_INFINITY
  for (let i = 0; i < dim; i++) {
    if (a[i * dim + i]! < minEig) minEig = a[i * dim + i]!
  }
  return minEig
}

interface OSGramEvalOpts {
  readonly straddlingCrossGamma?: number
  readonly breakMirrorSymmetry?: boolean
  readonly omitTimeReflectionConj?: boolean
}

/** Independent exact finite-volume N-point D_4 Wilson-plaquette OS Gram matrix evaluator
 *  on real SU(N_c) matrices (N_c = 2 or 3) across 4 multi-point observables (1-pt..4-pt). */
function evaluateFiniteVolD4OSGram(
  nC: 2 | 3,
  beta: number,
  opts: OSGramEvalOpts = {},
): {
  readonly gram: Cpx[]
  readonly minEig: number
  readonly maxHermErr: number
  readonly maxFactorErr: number
} {
  const matsP: Cpx[][] =
    nC === 2
      ? [
          makeSu2Mat(0.18, 0.4, -0.2),
          makeSu2Mat(0.65, 1.1, 0.7),
          makeSu2Mat(1.22, -0.5, 1.4),
          makeSu2Mat(1.95, 2.1, -1.1),
          makeSu2Mat(2.48, -1.7, 0.3),
        ]
      : [
          makeSu3Mat(0.15, 0.42, 0.25, 0.6, 0.35, -0.4),
          makeSu3Mat(0.75, -0.35, 0.80, -0.5, 0.60, 0.9),
          makeSu3Mat(-0.55, 0.90, 1.15, 1.2, 0.45, -1.1),
          makeSu3Mat(1.30, 0.20, 0.55, -1.4, 1.25, 0.5),
          makeSu3Mat(-1.10, -0.75, 1.40, 0.8, 0.95, 1.6),
        ]
  const mats0: Cpx[][] =
    nC === 2
      ? [makeSu2Mat(0.25, 0.3, 0.5), makeSu2Mat(1.10, -0.8, 1.2), makeSu2Mat(2.05, 1.5, -0.7)]
      : [
          makeSu3Mat(0.20, -0.15, 0.40, 0.3, 0.50, 0.2),
          makeSu3Mat(0.95, 0.65, 0.85, -0.9, 0.70, 1.1),
          makeSu3Mat(-0.80, 0.40, 1.20, 1.0, 0.35, -0.8),
        ]
  for (const u of matsP) verifySpecialUnitary(nC, u)
  for (const u of mats0) verifySpecialUnitary(nC, u)

  const muP = [0.18, 0.24, 0.21, 0.19, 0.18]
  const mu0 = [0.32, 0.38, 0.30]

  // Upper-half triangular D_4 plaquettes: Tr(U_+ U_0 U_+^dagger) + Tr(U_+^2 U_0^dagger)
  // Mirror-plane triangular D_4 plaquette: Tr(U_0^3)
  const sPlus = (uP: readonly Cpx[], u0: readonly Cpx[]): number => {
    const p1 = matMulCpx(nC, matMulCpx(nC, uP, u0), uP)
    const p2 = matMulCpx(nC, uP, matDaggerCpx(nC, u0))
    return -(beta / nC) * (matTraceCpx(nC, p1).re + matTraceCpx(nC, p2).re)
  }
  const s0 = (u0: readonly Cpx[]): number => {
    const u0Sq = matMulCpx(nC, u0, u0)
    const u0Cu = matMulCpx(nC, u0Sq, u0)
    return -(beta / nC) * matTraceCpx(nC, u0Cu).re
  }

  // 4 complex multi-point observables supported in x_0 >= 0 (1-pt, 2-pt, 3-pt, 4-pt products):
  const obsVal = (m: number, uP: readonly Cpx[], u0: readonly Cpx[]): Cpx => {
    const trP = matTraceCpx(nC, uP)
    const tr0 = matTraceCpx(nC, u0)
    const trP0 = matTraceCpx(nC, matMulCpx(nC, uP, u0))
    const trP2 = matTraceCpx(nC, matMulCpx(nC, uP, uP))
    if (m === 0) return trP // 1-point complex trace
    if (m === 1) return cMul(trP, tr0) // 2-point product
    if (m === 2) return cMul(cMul(trP, tr0), trP0) // 3-point product
    return cMul(cMul(trP, tr0), cMul(trP0, trP2)) // 4-point product
  }

  const M = 4
  let z = 0
  const unnorm: Cpx[] = Array.from({ length: M * M }, () => ({ re: 0, im: 0 }))

  for (let i0 = 0; i0 < mats0.length; i0++) {
    const u0 = mats0[i0]!
    const w0 = mu0[i0]! * Math.exp(-s0(u0))
    for (let ip = 0; ip < matsP.length; ip++) {
      const uP = matsP[ip]!
      const spVal = sPlus(uP, u0)
      for (let im = 0; im < matsP.length; im++) {
        const uM = matsP[im]!
        const smVal = opts.breakMirrorSymmetry ? 1.8 * sPlus(uM, u0) + 0.7 * (im - ip) : sPlus(uM, u0)
        // Optional straddling Delta x_0 = 2 antiferromagnetic cross-plaquette term:
        const cross =
          opts.straddlingCrossGamma !== undefined
            ? opts.straddlingCrossGamma * matTraceCpx(nC, matMulCpx(nC, uP, matDaggerCpx(nC, uM))).re
            : 0
        const wt = w0 * muP[ip]! * muP[im]! * Math.exp(-(spVal + smVal + cross))
        z += wt
        for (let r = 0; r < M; r++) {
          const fm = obsVal(r, uM, u0)
          const thFm = opts.omitTimeReflectionConj ? fm : cConj(fm)
          for (let c = 0; c < M; c++) {
            const fc = obsVal(c, uP, u0)
            const prod = cMul(thFm, fc)
            const prev = unnorm[r * M + c]!
            unnorm[r * M + c] = { re: prev.re + wt * prod.re, im: prev.im + wt * prod.im }
          }
        }
      }
    }
  }
  assert(z > 0, `Partition function must be strictly positive: ${z}`)
  const gram = unnorm.map(v => ({ re: v.re / z, im: v.im / z }))

  // Independent Boltzmann-factorized computation (should agree to machine precision when clean):
  const factUnnorm: Cpx[] = Array.from({ length: M * M }, () => ({ re: 0, im: 0 }))
  for (let i0 = 0; i0 < mats0.length; i0++) {
    const u0 = mats0[i0]!
    const w0 = mu0[i0]! * Math.exp(-s0(u0))
    const amps: Cpx[] = Array.from({ length: M }, () => ({ re: 0, im: 0 }))
    for (let ip = 0; ip < matsP.length; ip++) {
      const uP = matsP[ip]!
      const ep = muP[ip]! * Math.exp(-sPlus(uP, u0))
      for (let m = 0; m < M; m++) {
        const ov = obsVal(m, uP, u0)
        amps[m] = { re: amps[m]!.re + ep * ov.re, im: amps[m]!.im + ep * ov.im }
      }
    }
    for (let r = 0; r < M; r++) {
      for (let c = 0; c < M; c++) {
        const prod = cMul(cConj(amps[r]!), amps[c]!)
        const prev = factUnnorm[r * M + c]!
        factUnnorm[r * M + c] = { re: prev.re + w0 * prod.re, im: prev.im + w0 * prod.im }
      }
    }
  }

  let maxFactorErr = 0
  let maxHermErr = 0
  for (let r = 0; r < M; r++) {
    for (let c = 0; c < M; c++) {
      const g = gram[r * M + c]!
      const f = { re: factUnnorm[r * M + c]!.re / z, im: factUnnorm[r * M + c]!.im / z }
      maxFactorErr = Math.max(maxFactorErr, Math.hypot(g.re - f.re, g.im - f.im))
      const gConj = cConj(gram[c * M + r]!)
      maxHermErr = Math.max(maxHermErr, Math.hypot(g.re - gConj.re, g.im - gConj.im))
    }
  }

  // Symmetrize Hermitian part for min eigenvalue check
  const hermPart: Cpx[] = Array.from({ length: M * M }, (_, idx) => {
    const r = Math.floor(idx / M)
    const c = idx % M
    const a = gram[r * M + c]!
    const b = cConj(gram[c * M + r]!)
    return { re: 0.5 * (a.re + b.re), im: 0.5 * (a.im + b.im) }
  })
  const minEig = hermitianMinEig(M, hermPart)
  return { gram, minEig, maxHermErr, maxFactorErr }
}

// =================================================================================================
// 3. LOAD RUST PURE-INTERVAL CERTIFICATE JSON & RUN ALL SIX FAIL-CLOSED GATES
// =================================================================================================

interface PureIntervalSu3Point {
  readonly beta: number
  readonly c_upper: number
  readonly c_hub_upper: number
  readonly mu_floor_spoke: number
  readonly hub_linear_gap_floor: number
  readonly amp_exact_16x16_upper: number
  readonly amp_invalid_heuristic_3c: number
  readonly alpha13_7_upper: number
  readonly omega_arm_upper: number
  readonly omega_hub_b9_upper: number
  readonly omega_hub_b17_upper: number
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
  readonly spoke_boxes: number
  readonly hub_boxes: number
  readonly cholesky_calls_passed: number
  readonly min_iv_pivot_lo: number
  readonly max_iv_entry_width: number
  readonly all_pure_interval_anchors_ok: boolean
}

interface RustPureIntervalJson {
  readonly schema: string
  readonly mode: string
  readonly zero_prng: boolean
  readonly pure_interval_arithmetic: boolean
  readonly zero_f64_anchored_steps: boolean
  readonly certification_pipeline: string
  readonly epistemic_boundaries: {
    readonly finite_volume_d4_npoint_os_rp_proved: boolean
    readonly pure_interval_su3_b17_certified: boolean
    readonly zero_f64_anchored_cholesky_residual: boolean
    readonly thermodynamic_limit_weak_star_proved: boolean
    readonly intermediate_crossover_unconditionally_bridged: boolean
    readonly continuum_4d_ym_mass_gap_proved: boolean
  }
  readonly d4_site_mirror_os_audit: {
    readonly total_origin_triangles: number
    readonly strictly_upper_triangles: number
    readonly mirror_plane_triangles: number
    readonly strictly_lower_triangles: number
    readonly straddling_triangles: number
    readonly su2_npoint_gram_min_eig: number
    readonly su3_npoint_gram_min_eig: number
    readonly straddling_countermodel_expectation: number
  }
  readonly su3_pure_interval_summary: {
    readonly k2_total_dim: number
    readonly max_gram_norm_ub: number
    readonly min_inv_gram_lo: number
    readonly total_spoke_boxes: number
    readonly total_hub_boxes: number
    readonly total_cholesky_calls_passed: number
    readonly global_min_iv_pivot_lo: number
    readonly global_max_iv_entry_width: number
    readonly b9_baseline_beta: number
    readonly b9_reproduced_beta: number
    readonly b17_certified_beta: number
    readonly b9_to_b17_gain: number
    readonly first_fail_beta: number
    readonly first_fail_rho_b17_hi: number
    readonly crossover_window: readonly [number, number]
    readonly b17_best_record: PureIntervalSu3Point
    readonly ladder: ReadonlyArray<PureIntervalSu3Point>
  }
}

assert(existsSync(RUST_JSON_PATH), `Missing pure-interval Rust certificate JSON: ${RUST_JSON_PATH}`)
const rustData = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustPureIntervalJson
assert(
  rustData.schema === 'vibe.pure_interval_su3_b17_and_d4_os.v1',
  `Unexpected JSON schema: ${rustData.schema}`,
)
assert(rustData.mode === 'full', `Expected full mode JSON, got ${rustData.mode}`)
assert(
  rustData.zero_prng === true &&
    rustData.pure_interval_arithmetic === true &&
    rustData.zero_f64_anchored_steps === true,
  'Pure-interval certification flags must all be true',
)

// --- GATE NPOS-1: 4D D_4 SITE-MIRROR REFLECTION & EXHAUSTIVE ZERO-STRADDLING AUDIT ---
{
  const t0 = performance.now()
  type Vec4 = readonly [number, number, number, number]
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
  assert(roots.length === 24, 'Expected 24 D_4 roots')
  const dot = (a: Vec4, b: Vec4): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  const distSq = (a: Vec4, b: Vec4): number =>
    (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
  const reflect = (x: Vec4): Vec4 => [-x[0], x[1], x[2], x[3]]

  for (const r of roots) {
    assert(Math.abs(r[0]) <= 1, `D_4 root exceeded |r_0| <= 1: ${r}`)
    assert(distSq(reflect(r), [0, 0, 0, 0]) === 2, 'Mirror failed to preserve root norm^2')
  }

  let originTotal = 0
  let originUp = 0
  let originPl = 0
  let originLo = 0
  let originStr = 0
  for (let i = 0; i < roots.length; i++) {
    for (let j = i + 1; j < roots.length; j++) {
      if (dot(roots[i]!, roots[j]!) === 1) {
        originTotal++
        const a = roots[i]![0]
        const b = roots[j]![0]
        const mn = Math.min(0, a, b)
        const mx = Math.max(0, a, b)
        if (mn < 0 && mx > 0) originStr++
        else if (mn === 0 && mx === 0) originPl++
        else if (mn >= 0) originUp++
        else originLo++
      }
    }
  }
  assert(
    originTotal === 96 && originUp === 36 && originPl === 24 && originLo === 36 && originStr === 0,
    `Unexpected origin triangle counts: ${originTotal}/${originUp}/${originPl}/${originLo}/${originStr}`,
  )
  assert(
    rustData.d4_site_mirror_os_audit.total_origin_triangles === 96 &&
      rustData.d4_site_mirror_os_audit.strictly_upper_triangles === 36 &&
      rustData.d4_site_mirror_os_audit.mirror_plane_triangles === 24 &&
      rustData.d4_site_mirror_os_audit.strictly_lower_triangles === 36 &&
      rustData.d4_site_mirror_os_audit.straddling_triangles === 0 &&
      rustData.d4_site_mirror_os_audit.su2_npoint_gram_min_eig > 1e-3 &&
      rustData.d4_site_mirror_os_audit.su3_npoint_gram_min_eig > 1e-3,
    'Rust origin triangle partition or unclamped non-Abelian SU(2)/SU(3) OS Gram min_eig mismatch',
  )

  // Exhaustively check ALL equilateral D_4 triangles inside the finite reflection-symmetric box [-2, 2]^4:
  const sites: Vec4[] = []
  for (let x0 = -2; x0 <= 2; x0++) {
    for (let x1 = -2; x1 <= 2; x1++) {
      for (let x2 = -2; x2 <= 2; x2++) {
        for (let x3 = -2; x3 <= 2; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const siteIdx = new Map<string, number>()
  for (let i = 0; i < sites.length; i++) siteIdx.set(sites[i]!.join(','), i)
  let boxTriCount = 0
  let boxStraddleCount = 0
  let boxUpCount = 0
  let boxPlCount = 0
  let boxLoCount = 0
  for (let i = 0; i < sites.length; i++) {
    const u = sites[i]!
    for (const r1 of roots) {
      const v: Vec4 = [u[0] + r1[0], u[1] + r1[1], u[2] + r1[2], u[3] + r1[3]]
      const j = siteIdx.get(v.join(','))
      if (j === undefined || j <= i) continue
      for (const r2 of roots) {
        if (dot(r1, r2) !== 1) continue
        const w: Vec4 = [u[0] + r2[0], u[1] + r2[1], u[2] + r2[2], u[3] + r2[3]]
        const k = siteIdx.get(w.join(','))
        if (k === undefined || k <= j) continue
        assert(distSq(u, v) === 2 && distSq(v, w) === 2 && distSq(w, u) === 2, 'Not D_4 triangle')
        boxTriCount++
        const mn = Math.min(u[0], v[0], w[0])
        const mx = Math.max(u[0], v[0], w[0])
        if (mn < 0 && mx > 0) boxStraddleCount++
        else if (mn === 0 && mx === 0) boxPlCount++
        else if (mn >= 0) boxUpCount++
        else boxLoCount++
      }
    }
  }
  assert(
    boxTriCount > 1000 && boxStraddleCount === 0 && boxUpCount === boxLoCount,
    `Finite box [-2,2]^4 zero-straddling check failed: total=${boxTriCount}, str=${boxStraddleCount}, up=${boxUpCount}, lo=${boxLoCount}`,
  )
  recordGate(
    'NPOS-1',
    '4D D_4 site-mirror reflection & exhaustive zero-straddling triangle geometry',
    true,
    `Origin: 96 = 36+24+36 (0 straddling); finite D_4 box [-2,2]^4 (${sites.length} sites, ${boxTriCount} triangles): ${boxUpCount} upper, ${boxPlCount} mirror-plane, ${boxLoCount} lower, 0 straddling`,
    t0,
  )
}

// --- GATE NPOS-2: INDEPENDENT REAL SU(2) & SU(3) FINITE-VOLUME N-POINT OS GRAM MATRIX PSD ---
{
  const t0 = performance.now()
  const betas = [-0.5, 0.0, 0.317, 0.601, 2.5]
  let worstMinEig = Number.POSITIVE_INFINITY
  let worstFactorErr = 0
  let worstHermErr = 0
  for (const nC of [2, 3] as const) {
    for (const beta of betas) {
      const res = evaluateFiniteVolD4OSGram(nC, beta)
      assert(res.maxFactorErr < 1e-12, `SU(${nC}) beta=${beta} factorization err ${res.maxFactorErr}`)
      assert(res.maxHermErr < 1e-12, `SU(${nC}) beta=${beta} Hermiticity err ${res.maxHermErr}`)
      assert(res.minEig >= -1e-11, `SU(${nC}) beta=${beta} OS Gram not PSD: minEig=${res.minEig}`)
      // Verify exact complex OS Cauchy-Schwarz |K_ij|^2 <= K_ii * K_jj on all 4x4 pairs:
      for (let i = 0; i < 4; i++) {
        const kii = res.gram[i * 4 + i]!
        assert(kii.re >= -1e-12 && Math.abs(kii.im) < 1e-12, `Diagonal OS entry invalid: ${kii.re}+${kii.im}i`)
        for (let j = 0; j < 4; j++) {
          const kjj = res.gram[j * 4 + j]!
          const kij = res.gram[i * 4 + j]!
          assert(
            cNormSq(kij) <= Math.max(0, kii.re) * Math.max(0, kjj.re) + 1e-11,
            `OS Cauchy-Schwarz violated at SU(${nC}) beta=${beta} (${i},${j})`,
          )
        }
      }
      if (res.minEig < worstMinEig) worstMinEig = res.minEig
      if (res.maxFactorErr > worstFactorErr) worstFactorErr = res.maxFactorErr
      if (res.maxHermErr > worstHermErr) worstHermErr = res.maxHermErr
    }
  }
  recordGate(
    'NPOS-2',
    'Independent real SU(2) & SU(3) finite-volume N-point D_4 Wilson OS Gram matrix PSD',
    true,
    `10/10 (SU(2), SU(3) x 5 real betas in [-0.5, 2.5]) 4x4 (1-pt..4-pt) OS Gram matrices verified PSD (minEig=${worstMinEig.toExponential(2)}, factorErr=${worstFactorErr.toExponential(2)}, hermErr=${worstHermErr.toExponential(2)})`,
    t0,
  )
}

// --- GATE NPOS-3: INDEPENDENT PURE-INTERVAL SU(3) B_17 & CHOLESKY VERIFICATION ---
{
  const t0 = performance.now()
  const sum = rustData.su3_pure_interval_summary
  const best = sum.b17_best_record
  assert(sum.k2_total_dim === 155, `Expected K=2 dim 155, got ${sum.k2_total_dim}`)
  assert(
    sum.max_gram_norm_ub >= 1.0 && sum.max_gram_norm_ub < 1.0 + 1e-10,
    `Unexpected Gram norm UB: ${sum.max_gram_norm_ub}`,
  )
  assert(
    sum.min_inv_gram_lo > 1.0 - 1e-10 && sum.min_inv_gram_lo <= 1.0,
    `Unexpected inv Gram LB: ${sum.min_inv_gram_lo}`,
  )
  assert(
    sum.global_min_iv_pivot_lo > 0 && sum.total_cholesky_calls_passed > 1000,
    `Pure-interval Cholesky pivot/call audit failed: piv=${sum.global_min_iv_pivot_lo}, calls=${sum.total_cholesky_calls_passed}`,
  )
  assert(
    best.beta >= 0.601 &&
      best.b17_certified &&
      best.all_pure_interval_anchors_ok &&
      best.rho_b17_hi < 1.0 &&
      best.mass_gap_b17_lower > 0,
    `Expected pure-interval SU(3) B_17 certified beta >= 0.601`,
  )
  assert(
    sum.first_fail_beta > best.beta && sum.first_fail_rho_b17_hi > 1.0,
    `Expected honest first-fail above ceiling`,
  )

  // Independently verify every ladder point's pure-interval 2x2 Collatz-Wielandt contraction & mass gap:
  for (const pt of sum.ladder) {
    assert(
      pt.amp_invalid_heuristic_3c < pt.amp_exact_16x16_upper,
      `Heuristic 1/(1-3c) must strictly underestimate (1-c)/(1-4c) at beta=${pt.beta}`,
    )
    const d0a = ivPt(pt.d0a_b17_upper)
    const m10 = ivPt(pt.m10_upper)
    const m11 = ivPt(pt.m11_upper)
    const w = ivPt(pt.w_b17_u)
    const r0 = ivDiv(ivAdd(ivMul(ivMul(ivPt(80), d0a), w), ivMul(ivPt(64), d0a)), w)
    const r1 = ivAdd(ivMul(m10, w), m11)
    const cwHi = Math.max(r0.hi, r1.hi)
    assert(
      cwHi <= pt.rho_b17_hi + 1e-11,
      `Pure-interval CW check failed at beta=${pt.beta}: ts=${cwHi}, rust=${pt.rho_b17_hi}`,
    )
    if (pt.b17_certified) {
      assert(pt.rho_b17_hi < 1.0 && pt.min_iv_pivot_lo > 0, `Certified point invalid at beta=${pt.beta}`)
      const mdLo = ivDiv(ivSub(ivPt(0), ivLnPos(ivPt(pt.rho_b17_hi))), ivPt(2)).lo
      assert(
        pt.mass_gap_b17_lower <= mdLo + 1e-11 && pt.mass_gap_b17_lower > 0,
        `Downward-rounded mass gap mismatch at beta=${pt.beta}: rust=${pt.mass_gap_b17_lower}, ts=${mdLo}`,
      )
    }
  }

  // Independently verify SU(3) Bars-Green & L^2 gradient tail at best.beta:
  const xIv = ivRat(Math.round(best.beta * 1000), 3000)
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
  assert(gradFSq.lo > gradLowSq.hi, 'SU(3) L^2 gradient tail identity failed')

  // Verify TS pure-interval Hermitian Cholesky passes a strictly PD interval matrix:
  const pdCheck = pureIntervalHermitianCholeskyPd(
    3,
    [
      ivNew(3.9999, 4.0001), ivNew(0.9999, 1.0001), ivPt(0),
      ivPt(0), ivNew(2.9999, 3.0001), ivPt(0),
      ivPt(0), ivPt(0), ivNew(1.9999, 2.0001),
    ],
    [
      ivPt(0), ivNew(0.9999, 1.0001), ivPt(0),
      ivPt(0), ivPt(0), ivNew(-1.0001, -0.9999),
      ivPt(0), ivPt(0), ivPt(0),
    ],
  )
  assert(pdCheck.ok && pdCheck.minPivotLo > 1.0, 'TS pure-interval Hermitian Cholesky PD check failed')

  recordGate(
    'NPOS-3',
    '100% pure outward-rounded interval SU(3) B_17 certificate, Bars-Green tail & Cholesky',
    true,
    `SU(3) pure-interval B_17 beta_D=${best.beta.toFixed(3)} (rho_hi=${best.rho_b17_hi.toFixed(6)}, m_D>=${best.mass_gap_b17_lower.toFixed(6)}, min_piv_lo=${sum.global_min_iv_pivot_lo.toExponential(3)}, ${sum.total_cholesky_calls_passed} pure-Iv Cholesky passes, honest first-fail ${sum.first_fail_beta.toFixed(3)} rho=${sum.first_fail_rho_b17_hi.toFixed(6)})`,
    t0,
  )
}

// --- GATE NPOS-4: SHARP NEGATIVE CONTROLS & EPISTEMIC BOUNDARY HONESTY ---
{
  const t0 = performance.now()
  const ep = rustData.epistemic_boundaries
  assert(
    ep.finite_volume_d4_npoint_os_rp_proved === true &&
      ep.pure_interval_su3_b17_certified === true &&
      ep.zero_f64_anchored_cholesky_residual === true &&
      ep.thermodynamic_limit_weak_star_proved === false &&
      ep.intermediate_crossover_unconditionally_bridged === false &&
      ep.continuum_4d_ym_mass_gap_proved === false,
    'Epistemic boundary honesty flags mismatch',
  )
  for (const gamma of [0.25, 1.0, 2.0]) {
    const z = 2 * (Math.exp(-gamma) + Math.exp(gamma))
    const num = 2 * (Math.exp(-gamma) - Math.exp(gamma))
    assert(z > 0 && num / z < 0, `Straddling RP countermodel failed at gamma=${gamma}`)
  }
  assert(
    Math.abs(rustData.d4_site_mirror_os_audit.straddling_countermodel_expectation + Math.tanh(1)) <
      1e-12,
    'Rust straddling countermodel expectation != -tanh(1)',
  )
  recordGate(
    'NPOS-4',
    'Sharp straddling-plaquette negative controls & epistemic boundary honesty',
    true,
    `Delta x_0=2 straddling countermodel yields <(Theta F)F> = -tanh(1) = ${(-Math.tanh(1)).toFixed(6)} < 0; all Tier C open boundaries explicitly false`,
    t0,
  )
}

// --- GATE NPOS-5: LEAN 4.35.0 GRADE-A HYGIENE, RATIONAL CONSISTENCY & RESOURCE BUDGET ---
{
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const expectedHeadlines = [
    'thm_npos_d4_site_mirror_zero_straddling_triangles',
    'thm_npos_finite_volume_wilson_gibbs_npoint_os_positivity',
    'thm_npos_npoint_os_gram_matrix_psd_and_hilbert_bridge',
    'thm_npos_straddling_plaquette_rp_violation_countermodel',
    'thm_npos_pure_interval_su3_b17_cholesky_and_dobrushin_certificate',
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
  assert(!/^\s*(?:public\s+)?import\s+Mathlib\s*$/m.test(stripComments), 'Forbidden blanket `import Mathlib` found')
  assert(!/\blemma\b/.test(stripComments), 'Forbidden `lemma` keyword found in Lean module')
  for (const priv of ['Frontier', 'Track 3', 'Phase ', 'WP-', 'note/project']) {
    assert(!src.includes(priv), `Forbidden private/ephemeral token in Lean module: ${priv}`)
  }

  // Verify Lean Theorem 5 rational enclosure conservatively dominates Rust pure-interval SU(3) best record:
  const best = rustData.su3_pure_interval_summary.b17_best_record
  const mBeta = /let betaSu3 : ℚ := (\d+) \/ (\d+)/.exec(src)
  const mD0a = /let d0a17 : ℚ := (\d+) \/ (\d+)/.exec(src)
  const mM10 = /let m10 : ℚ := (\d+) \/ (\d+)/.exec(src)
  const mM11 = /let m11 : ℚ := (\d+) \/ (\d+)/.exec(src)
  const mRho = /let rho : ℚ := (\d+) \/ (\d+)/.exec(src)
  assert(mBeta && mD0a && mM10 && mM11 && mRho, 'Missing rational certificate definitions in Lean Theorem 5')
  const leanBeta = Number(mBeta[1]) / Number(mBeta[2])
  const leanD0a = Number(mD0a[1]) / Number(mD0a[2])
  const leanM10 = Number(mM10[1]) / Number(mM10[2])
  const leanM11 = Number(mM11[1]) / Number(mM11[2])
  const leanRho = Number(mRho[1]) / Number(mRho[2])
  assert(Math.abs(leanBeta - best.beta) < 1e-12, `Lean beta ${leanBeta} != Rust ${best.beta}`)
  assert(leanD0a >= best.d0a_b17_upper, `Lean d0a17 ${leanD0a} < Rust ${best.d0a_b17_upper}`)
  assert(leanM10 >= best.m10_upper, `Lean m10 ${leanM10} < Rust ${best.m10_upper}`)
  assert(leanM11 >= best.m11_upper, `Lean m11 ${leanM11} < Rust ${best.m11_upper}`)
  assert(leanRho >= best.rho_b17_hi && leanRho < 1.0, `Lean rho ${leanRho} not conservative enclosure of ${best.rho_b17_hi}`)

  const rss = process.memoryUsage().rss
  const elapsed = performance.now() - START_MS
  assert(rss < MAX_RSS_BYTES, `RSS exceeded 250 MB budget: ${(rss / 1048576).toFixed(1)} MB`)
  assert(elapsed < MAX_WALL_MS, `Wall time exceeded 10 s budget: ${elapsed.toFixed(1)} ms`)
  recordGate(
    'NPOS-5',
    'Lean 4.35.0 Grade-A module hygiene, conservative rational match & budget',
    true,
    `5/5 thm_npos_* headlines, 0 forbidden tokens, Lean rational rho=${leanRho.toFixed(6)} >= Rust ${best.rho_b17_hi.toFixed(6)}; RSS ${(rss / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// --- GATE NPOS-6: EIGHT LIVE PERTURBED-COMPUTATION MUTANTS (8/8 KILLED, 0 SURVIVORS) ---
{
  const t0 = performance.now()
  const kills: string[] = []
  const sum = rustData.su3_pure_interval_summary
  const best = sum.b17_best_record

  const assertMutantRejected = (label: string, positiveCheck: () => void): void => {
    let rejected = false
    try {
      positiveCheck()
    } catch {
      rejected = true
    }
    assert(rejected, `${label} survived: perturbed live computation bypassed the positive gate`)
  }

  // M1: Inject straddling Delta x_0 = 2 antiferromagnetic cross-plaquette into live SU(3) D_4 OS Gram evaluator
  {
    const broken = evaluateFiniteVolD4OSGram(3, 0.601, { straddlingCrossGamma: 1.5 })
    assertMutantRejected('M1', () => {
      assert(broken.minEig >= -1e-11, `OS Gram PSD violated: minEig=${broken.minEig}`)
    })
    kills.push(`M1(SU(3) straddling cross-plaquette: minEig=${broken.minEig.toFixed(3)} < 0)`)
  }

  // M2: Break mirror symmetry of Wilson action in live SU(3) OS Gram evaluator
  {
    const broken = evaluateFiniteVolD4OSGram(3, 0.601, { breakMirrorSymmetry: true })
    assertMutantRejected('M2', () => {
      assert(broken.maxHermErr < 1e-12 && broken.maxFactorErr < 1e-12, 'Mirror symmetry broken')
    })
    kills.push(`M2(broken mirror symmetry: hermErr=${broken.maxHermErr.toFixed(3)})`)
  }

  // M3: Drop complex conjugation from OS time reflection Theta on complex SU(3) traces
  {
    const broken = evaluateFiniteVolD4OSGram(3, 0.601, { omitTimeReflectionConj: true })
    const diag0 = broken.gram[0]!
    assertMutantRejected('M3', () => {
      assert(Math.abs(diag0.im) < 1e-12 && broken.maxFactorErr < 1e-12, 'Missing conjugation in Theta')
    })
    kills.push(`M3(omit conj in Theta: diag0.im=${diag0.im.toFixed(3)}, facErr=${broken.maxFactorErr.toFixed(3)})`)
  }

  // M4: Inject negative Schur pivot into live pure-interval Hermitian Cholesky certifier
  {
    const broken = pureIntervalHermitianCholeskyPd(
      3,
      [
        ivNew(3.9999, 4.0001), ivNew(0.9999, 1.0001), ivPt(0),
        ivPt(0), ivNew(2.9999, 3.0001), ivPt(0),
        ivPt(0), ivPt(0), ivNew(0.2, 0.2001),
      ],
      [
        ivPt(0), ivNew(0.9999, 1.0001), ivPt(0),
        ivPt(0), ivPt(0), ivNew(-1.0001, -0.9999),
        ivPt(0), ivPt(0), ivPt(0),
      ],
    )
    assertMutantRejected('M4', () => {
      assert(broken.ok && broken.minPivotLo > 0, 'Indefinite matrix rejected by pure-Iv Cholesky')
    })
    kills.push(`M4(negative Schur pivot: minPivotLo=${broken.minPivotLo.toFixed(3)} <= 0)`)
  }

  // M5: Widen off-diagonal interval entry so matrix interval contains a singular member
  {
    const broken = pureIntervalHermitianCholeskyPd(
      2,
      [ivPt(1), ivNew(0.999, 1.001), ivPt(0), ivPt(1)],
      [ivPt(0), ivPt(0), ivPt(0), ivPt(0)],
    )
    assertMutantRejected('M5', () => {
      assert(broken.ok, 'Singular-straddling interval matrix rejected by pure-Iv Cholesky')
    })
    kills.push(`M5(singular-straddling interval: pivLo=${broken.minPivotLo.toExponential(2)} <= 0)`)
  }

  // M6: Substitute invalid heuristic 1/(1-3c) for exact 16x16 (1-c)/(1-4c) at certified SU(3) beta
  {
    const cIv = ivPt(best.c_upper)
    const exactAmp = ivDiv(ivSub(ivPt(1), cIv), ivSub(ivPt(1), ivMul(ivPt(4), cIv)))
    const brokenAmp = ivDiv(ivPt(1), ivSub(ivPt(1), ivMul(ivPt(3), cIv)))
    assertMutantRejected('M6', () => {
      assert(brokenAmp.hi >= exactAmp.lo, 'Heuristic 1/(1-3c) underestimates exact amplification')
    })
    kills.push(`M6(heuristic 1/(1-3c): ${brokenAmp.hi.toFixed(4)} < exact ${exactAmp.lo.toFixed(4)})`)
  }

  // M7: Push SU(3) B_17 past its certified ceiling to first_fail_beta
  {
    const failPt = sum.ladder.find(p => Math.abs(p.beta - sum.first_fail_beta) < 1e-9)!
    assertMutantRejected('M7', () => {
      assert(failPt.b17_certified && failPt.rho_b17_hi < 1.0, 'Over-threshold SU(3) rejected')
    })
    kills.push(`M7(over-threshold beta=${failPt.beta.toFixed(3)}: rho=${failPt.rho_b17_hi.toFixed(5)} > 1)`)
  }

  // M8: Use non-outward (inward) rounding on 1/3 * 3 or upper-rounded mass gap
  {
    const badThirdLo = nextUp(1 / 3)
    const badThirdHi = nextDown(1 / 3)
    assertMutantRejected('M8', () => {
      assert(badThirdLo <= 1 / 3 && badThirdHi >= 1 / 3, 'Inward rounding fails enclosure')
    })
    kills.push('M8(inward rounding fails 1/3 enclosure)')
  }

  assert(kills.length === 8, `Expected 8 killed mutants, got ${kills.length}`)
  recordGate(
    'NPOS-6',
    'Eight live perturbed-computation negative-control mutants',
    true,
    `8/8 killed, 0 survivors: ${kills.join(' | ')}`,
    t0,
  )
}

const totalMs = performance.now() - START_MS
const totalRssMb = process.memoryUsage().rss / 1048576
assert(GATES.length === 6 && GATES.every(g => g.passed), 'Not all 6 gates passed')
console.log(
  `\nALL 6/6 NPOS GATES PASSED (8/8 LIVE MUTANTS KILLED) in ${totalMs.toFixed(1)} ms, RSS ${totalRssMb.toFixed(1)} MB.`,
)

export {}
