// Nonzero-Momentum (k != 0) Curved-Background D_4 2-Step Balaban RG Coercivity (on 4^4 Torus)
// and Extended L = 4, 6, 8 Gauged SU(2)/Spin(7) Chiral-Mirror SMG & Neuberger Overlap Engine
//
// Strictly deterministic (zero PRNG calls), zero external imports, strict TypeScript.
// Independently implements pure bit-level outward-rounded IEEE-754 interval arithmetic (Iv, CIv),
// exact complex Hermitian interval Cholesky & Gershgorin lower-bound certification,
// 4D D_4 / 4 D_4 (256-site 4^4 torus) Bloch-decomposed curved-background SU(2) Wilson Hessian,
// 4-slice local non-Abelian gauge covariance, exact 2D Neuberger overlap operator D_ov on
// L = 4, 6, 8 tori, L_s = 4, 6, 8 domain-wall slabs, and Spin(7) SMG vs Yukawa bilinear checks.

export const CMRG_GAMMA_1 = 8.0
export const CMRG_GAMMA_2 = 8.0
export const CMRG_ALPHA_GF = 1.0
export const CMRG_SU2_DOBRUSHIN_BETA_MAX = 0.325
export const CMRG_SU2_UV_BALABAN_BETA_MIN = 18.563
export const CMRG_SU3_DOBRUSHIN_BETA_MAX = 0.607
export const CMRG_SU3_UV_BALABAN_BETA_MIN = 49.5

export type Vec4 = readonly [number, number, number, number]
export type Vec3 = readonly [number, number, number]

// =================================================================================================
// 1. PURE BIT-LEVEL OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (`Iv`, `CIv`)
// =================================================================================================

const F64_BUF = new ArrayBuffer(8)
const F64_VIEW = new Float64Array(F64_BUF)
const U32_VIEW = new Uint32Array(F64_BUF)
// Verify IEEE-754 little-endian word order once at module load
F64_VIEW[0] = 1.0
if (U32_VIEW[0] !== 0 || U32_VIEW[1] !== 0x3ff00000) {
  throw new Error('Expected IEEE-754 little-endian Float64 layout')
}

export function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return Number.MIN_VALUE
  F64_VIEW[0] = x
  const lo = U32_VIEW[0]!
  if (x > 0) {
    if (lo === 0xffffffff) {
      U32_VIEW[0] = 0
      U32_VIEW[1] = (U32_VIEW[1]! + 1) >>> 0
    } else {
      U32_VIEW[0] = (lo + 1) >>> 0
    }
  } else {
    if (lo === 0) {
      U32_VIEW[0] = 0xffffffff
      U32_VIEW[1] = (U32_VIEW[1]! - 1) >>> 0
    } else {
      U32_VIEW[0] = (lo - 1) >>> 0
    }
  }
  return F64_VIEW[0]!
}

export function nextDown(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return -Number.MIN_VALUE
  F64_VIEW[0] = x
  const lo = U32_VIEW[0]!
  if (x > 0) {
    if (lo === 0) {
      U32_VIEW[0] = 0xffffffff
      U32_VIEW[1] = (U32_VIEW[1]! - 1) >>> 0
    } else {
      U32_VIEW[0] = (lo - 1) >>> 0
    }
  } else {
    if (lo === 0xffffffff) {
      U32_VIEW[0] = 0
      U32_VIEW[1] = (U32_VIEW[1]! + 1) >>> 0
    } else {
      U32_VIEW[0] = (lo + 1) >>> 0
    }
  }
  return F64_VIEW[0]!
}

export interface Iv {
  readonly lo: number
  readonly hi: number
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 }
export const IV_ONE: Iv = { lo: 1, hi: 1 }

export function ivPt(x: number): Iv {
  if (!Number.isFinite(x)) throw new Error(`Non-finite interval point: ${x}`)
  return { lo: x, hi: x }
}

export function ivNew(lo: number, hi: number): Iv {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi) {
    throw new Error(`Invalid interval [${lo}, ${hi}]`)
  }
  return { lo, hi }
}

export function ivIsZero(a: Iv): boolean {
  return a.lo === 0 && a.hi === 0
}

export function ivMid(a: Iv): number {
  return 0.5 * (a.lo + a.hi)
}

export function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
}

export function ivAdd(a: Iv, b: Iv): Iv {
  if (ivIsZero(a)) return b
  if (ivIsZero(b)) return a
  let lo = nextDown(a.lo + b.lo)
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0
  return ivNew(lo, nextUp(a.hi + b.hi))
}

export function ivSub(a: Iv, b: Iv): Iv {
  if (ivIsZero(b)) return a
  if (ivIsZero(a)) return ivNeg(b)
  return ivNew(nextDown(a.lo - b.hi), nextUp(a.hi - b.lo))
}

export function ivMul(a: Iv, b: Iv): Iv {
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

export function ivDiv(a: Iv, b: Iv): Iv {
  if (!(b.lo > 0 || b.hi < 0)) {
    throw new Error(`Interval division spans zero: [${b.lo}, ${b.hi}]`)
  }
  if (ivIsZero(a)) return IV_ZERO
  const q1 = a.lo / b.lo
  const q2 = a.lo / b.hi
  const q3 = a.hi / b.lo
  const q4 = a.hi / b.hi
  let lo = nextDown(Math.min(q1, q2, q3, q4))
  if (a.lo >= 0 && b.lo > 0 && lo < 0) lo = 0
  return ivNew(lo, nextUp(Math.max(q1, q2, q3, q4)))
}

export function ivSq(a: Iv): Iv {
  if (ivIsZero(a)) return IV_ZERO
  if (a.lo <= 0 && a.hi >= 0) {
    const m = Math.max(Math.abs(a.lo), Math.abs(a.hi))
    return ivNew(0, nextUp(m * m))
  }
  const loA = Math.min(Math.abs(a.lo), Math.abs(a.hi))
  const hiA = Math.max(Math.abs(a.lo), Math.abs(a.hi))
  return ivNew(Math.max(0, nextDown(loA * loA)), nextUp(hiA * hiA))
}

export function ivSqrt(a: Iv): Iv {
  if (a.lo < 0) throw new Error(`Interval sqrt on negative value: ${a.lo}`)
  return ivNew(
    a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo))),
    a.hi === 0 ? 0 : nextUp(Math.sqrt(a.hi)),
  )
}

export function ivInflate(a: Iv, rad: number): Iv {
  if (rad === 0) return a
  return ivNew(nextDown(a.lo - rad), nextUp(a.hi + rad))
}

export interface CIv {
  readonly re: Iv
  readonly im: Iv
}

export const CIV_ZERO: CIv = { re: IV_ZERO, im: IV_ZERO }
export const CIV_ONE: CIv = { re: IV_ONE, im: IV_ZERO }

export function civFromReal(re: Iv): CIv {
  return { re, im: IV_ZERO }
}

export function civIsZero(a: CIv): boolean {
  return ivIsZero(a.re) && ivIsZero(a.im)
}

export function civConj(a: CIv): CIv {
  return { re: a.re, im: ivNeg(a.im) }
}

export function civNeg(a: CIv): CIv {
  return { re: ivNeg(a.re), im: ivNeg(a.im) }
}

export function civAdd(a: CIv, b: CIv): CIv {
  return { re: ivAdd(a.re, b.re), im: ivAdd(a.im, b.im) }
}

export function civSub(a: CIv, b: CIv): CIv {
  return { re: ivSub(a.re, b.re), im: ivSub(a.im, b.im) }
}

export function civMul(a: CIv, b: CIv): CIv {
  if (civIsZero(a) || civIsZero(b)) return CIV_ZERO
  return {
    re: ivSub(ivMul(a.re, b.re), ivMul(a.im, b.im)),
    im: ivAdd(ivMul(a.re, b.im), ivMul(a.im, b.re)),
  }
}

export function civScaleIv(a: CIv, s: Iv): CIv {
  return { re: ivMul(a.re, s), im: ivMul(a.im, s) }
}

export function civDivIv(a: CIv, s: Iv): CIv {
  return { re: ivDiv(a.re, s), im: ivDiv(a.im, s) }
}

export function civMulI(a: CIv): CIv {
  return { re: ivNeg(a.im), im: a.re }
}

export function civMulUnitPhase(a: CIv, qMod4: number): CIv {
  const m = ((qMod4 % 4) + 4) % 4
  if (m === 0) return a
  if (m === 1) return civMulI(a)
  if (m === 2) return civNeg(a)
  return civNeg(civMulI(a))
}

export function civNormSqIv(a: CIv): Iv {
  return ivAdd(ivSq(a.re), ivSq(a.im))
}

export function civAbsHi(a: CIv): number {
  return ivSqrt(civNormSqIv(a)).hi
}

/**
 * Pure bit-level outward-rounded complex Hermitian interval Cholesky PD certifier.
 * Uses zero inner-loop heap allocations (stack Float64 endpoints with bit-level nextDown/nextUp)
 * so RSS stays minimal while maintaining identical rigorous outward-rounded enclosures.
 * Certifies every pivot 0..n > 1e-12 and returns min tail pivot lower bound over tailStart..n.
 */
export function choleskyHermPdIvTail(
  n: number,
  mat: readonly CIv[],
  tailStart: number,
): { readonly ok: boolean; readonly minTailPivotLo: number } {
  const lReLo = new Float64Array(n * n)
  const lReHi = new Float64Array(n * n)
  const lImLo = new Float64Array(n * n)
  const lImHi = new Float64Array(n * n)
  const dLo = new Float64Array(n)
  const dHi = new Float64Array(n)
  let minTailPivotLo = Number.POSITIVE_INFINITY

  const mulLo = (aLo: number, aHi: number, bLo: number, bHi: number): number => {
    if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) return 0
    if (aLo >= 0 && bLo >= 0) {
      const r = nextDown(aLo * bLo)
      return r < 0 ? 0 : r
    }
    return nextDown(Math.min(aLo * bLo, aLo * bHi, aHi * bLo, aHi * bHi))
  }
  const mulHi = (aLo: number, aHi: number, bLo: number, bHi: number): number => {
    if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) return 0
    if (aLo >= 0 && bLo >= 0) return nextUp(aHi * bHi)
    return nextUp(Math.max(aLo * bLo, aLo * bHi, aHi * bLo, aHi * bHi))
  }

  for (let i = 0; i < n; i++) {
    const ri = i * n
    for (let j = 0; j < i; j++) {
      const rj = j * n
      const mij = mat[ri + j]!
      let sReLo = mij.re.lo
      let sReHi = mij.re.hi
      let sImLo = mij.im.lo
      let sImHi = mij.im.hi
      for (let k = 0; k < j; k++) {
        const aR0 = lReLo[ri + k]!
        const aR1 = lReHi[ri + k]!
        const aI0 = lImLo[ri + k]!
        const aI1 = lImHi[ri + k]!
        if (aR0 === 0 && aR1 === 0 && aI0 === 0 && aI1 === 0) continue
        const bR0 = lReLo[rj + k]!
        const bR1 = lReHi[rj + k]!
        const bI0 = lImLo[rj + k]!
        const bI1 = lImHi[rj + k]!
        if (bR0 === 0 && bR1 === 0 && bI0 === 0 && bI1 === 0) continue
        // lik * conj(ljk) = (aR*bR + aI*bI) + i (aI*bR - aR*bI)
        const pReLo = nextDown(mulLo(aR0, aR1, bR0, bR1) + mulLo(aI0, aI1, bI0, bI1))
        const pReHi = nextUp(mulHi(aR0, aR1, bR0, bR1) + mulHi(aI0, aI1, bI0, bI1))
        const pImLo = nextDown(mulLo(aI0, aI1, bR0, bR1) - mulHi(aR0, aR1, bI0, bI1))
        const pImHi = nextUp(mulHi(aI0, aI1, bR0, bR1) - mulLo(aR0, aR1, bI0, bI1))
        sReLo = nextDown(sReLo - pReHi)
        sReHi = nextUp(sReHi - pReLo)
        sImLo = nextDown(sImLo - pImHi)
        sImHi = nextUp(sImHi - pImLo)
      }
      const dj0 = dLo[j]!
      const dj1 = dHi[j]!
      if (!(sReLo === 0 && sReHi === 0)) {
        const q1 = sReLo / dj0
        const q2 = sReLo / dj1
        const q3 = sReHi / dj0
        const q4 = sReHi / dj1
        let lo = nextDown(Math.min(q1, q2, q3, q4))
        if (sReLo >= 0 && dj0 > 0 && lo < 0) lo = 0
        lReLo[ri + j] = lo
        lReHi[ri + j] = nextUp(Math.max(q1, q2, q3, q4))
      }
      if (!(sImLo === 0 && sImHi === 0)) {
        const q1 = sImLo / dj0
        const q2 = sImLo / dj1
        const q3 = sImHi / dj0
        const q4 = sImHi / dj1
        let lo = nextDown(Math.min(q1, q2, q3, q4))
        if (sImLo >= 0 && dj0 > 0 && lo < 0) lo = 0
        lImLo[ri + j] = lo
        lImHi[ri + j] = nextUp(Math.max(q1, q2, q3, q4))
      }
    }
    const mii = mat[ri + i]!
    let sReLo = mii.re.lo
    let sReHi = mii.re.hi
    for (let k = 0; k < i; k++) {
      const aR0 = lReLo[ri + k]!
      const aR1 = lReHi[ri + k]!
      const aI0 = lImLo[ri + k]!
      const aI1 = lImHi[ri + k]!
      if (aR0 === 0 && aR1 === 0 && aI0 === 0 && aI1 === 0) continue
      let rSqLo = 0
      let rSqHi = 0
      if (!(aR0 === 0 && aR1 === 0)) {
        if (aR0 <= 0 && aR1 >= 0) {
          const m = Math.max(Math.abs(aR0), Math.abs(aR1))
          rSqHi = nextUp(m * m)
        } else {
          const mn = Math.min(Math.abs(aR0), Math.abs(aR1))
          const mx = Math.max(Math.abs(aR0), Math.abs(aR1))
          rSqLo = Math.max(0, nextDown(mn * mn))
          rSqHi = nextUp(mx * mx)
        }
      }
      let iSqLo = 0
      let iSqHi = 0
      if (!(aI0 === 0 && aI1 === 0)) {
        if (aI0 <= 0 && aI1 >= 0) {
          const m = Math.max(Math.abs(aI0), Math.abs(aI1))
          iSqHi = nextUp(m * m)
        } else {
          const mn = Math.min(Math.abs(aI0), Math.abs(aI1))
          const mx = Math.max(Math.abs(aI0), Math.abs(aI1))
          iSqLo = Math.max(0, nextDown(mn * mn))
          iSqHi = nextUp(mx * mx)
        }
      }
      const nSqLo = Math.max(0, nextDown(rSqLo + iSqLo))
      const nSqHi = nextUp(rSqHi + iSqHi)
      sReLo = nextDown(sReLo - nSqHi)
      sReHi = nextUp(sReHi - nSqLo)
    }
    if (!(sReLo > 1e-12) || !Number.isFinite(sReHi)) {
      return { ok: false, minTailPivotLo: sReLo }
    }
    if (i >= tailStart && sReLo < minTailPivotLo) minTailPivotLo = sReLo
    const rtLo = Math.max(0, nextDown(Math.sqrt(sReLo)))
    const rtHi = nextUp(Math.sqrt(sReHi))
    dLo[i] = rtLo
    dHi[i] = rtHi
    lReLo[ri + i] = rtLo
    lReHi[ri + i] = rtHi
  }
  return { ok: true, minTailPivotLo }
}

export function gershgorinLowerBoundIv(n: number, mat: readonly CIv[]): number {
  let minLb = Number.POSITIVE_INFINITY
  for (let i = 0; i < n; i++) {
    let rad = IV_ZERO
    for (let j = 0; j < n; j++) {
      if (j !== i) {
        const a = mat[i * n + j]!
        if (!civIsZero(a)) rad = ivAdd(rad, ivSqrt(civNormSqIv(a)))
      }
    }
    const lb = ivSub(mat[i * n + i]!.re, rad).lo
    if (lb < minLb) minLb = lb
  }
  return minLb
}

// =================================================================================================
// 2. INDEPENDENT SU(2) 4D D_4 / 4 D_4 BLOCH-DECOMPOSED CURVED-MOMENTUM ENGINE IN PURE `CIv`
// =================================================================================================

export interface D4Torus4Data {
  readonly pos12: readonly Vec4[]
  readonly prim12: readonly Vec4[]
  readonly tris32: readonly (readonly [number, number, number])[]
  readonly stepRoot: number
  readonly rootGroups: readonly (readonly [number, number, number])[]
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function remEuclid(a: number, m: number): number {
  return ((a % m) + m) % m
}

export function buildD4Torus4Data(): D4Torus4Data {
  const pos12: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [1, -1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        pos12.push(v)
      }
    }
  }
  const prim12: Vec4[] = pos12.map(v => [
    (v[0] + v[1] + v[2] + v[3]) / 2,
    (v[0] - v[1] - v[2] - v[3]) / 2,
    -(v[2] + v[3]),
    -v[3],
  ])
  const tris32: (readonly [number, number, number])[] = []
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      if (dot4(pos12[a]!, pos12[b]!) === 1) {
        const diff: Vec4 = [
          pos12[b]![0] - pos12[a]![0],
          pos12[b]![1] - pos12[a]![1],
          pos12[b]![2] - pos12[a]![2],
          pos12[b]![3] - pos12[a]![3],
        ]
        for (let c = 0; c < 12; c++) {
          const pc = pos12[c]!
          if (pc[0] === diff[0] && pc[1] === diff[1] && pc[2] === diff[2] && pc[3] === diff[3]) {
            tris32.push([a, c, b])
          } else if (
            pc[0] === -diff[0] &&
            pc[1] === -diff[1] &&
            pc[2] === -diff[2] &&
            pc[3] === -diff[3]
          ) {
            tris32.push([b, c, a])
          }
        }
      }
    }
  }
  return {
    pos12,
    prim12,
    tris32,
    stepRoot: 0,
    rootGroups: [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [9, 10, 11],
    ],
  }
}

const SU2_GENS: readonly (readonly CIv[])[] = [
  [CIV_ZERO, { re: ivPt(0.5), im: IV_ZERO }, { re: ivPt(0.5), im: IV_ZERO }, CIV_ZERO],
  [CIV_ZERO, { re: IV_ZERO, im: ivPt(-0.5) }, { re: IV_ZERO, im: ivPt(0.5) }, CIV_ZERO],
  [{ re: ivPt(0.5), im: IV_ZERO }, CIV_ZERO, CIV_ZERO, { re: ivPt(-0.5), im: IV_ZERO }],
]

const SU2_F: readonly number[] = (() => {
  const f = new Array<number>(27).fill(0)
  const set = (a: number, b: number, c: number, v: number): void => {
    f[(a * 3 + b) * 3 + c] = v
  }
  set(0, 1, 2, 1)
  set(1, 2, 0, 1)
  set(2, 0, 1, 1)
  set(1, 0, 2, -1)
  set(0, 2, 1, -1)
  set(2, 1, 0, -1)
  return f
})()

export function su2MulIv(a: readonly CIv[], b: readonly CIv[]): CIv[] {
  return [
    civAdd(civMul(a[0]!, b[0]!), civMul(a[1]!, b[2]!)),
    civAdd(civMul(a[0]!, b[1]!), civMul(a[1]!, b[3]!)),
    civAdd(civMul(a[2]!, b[0]!), civMul(a[3]!, b[2]!)),
    civAdd(civMul(a[2]!, b[1]!), civMul(a[3]!, b[3]!)),
  ]
}

export function su2DagIv(a: readonly CIv[]): CIv[] {
  return [civConj(a[0]!), civConj(a[2]!), civConj(a[1]!), civConj(a[3]!)]
}

export function su2ExpIv(theta: readonly Iv[]): CIv[] {
  const m: CIv[] = [CIV_ZERO, CIV_ZERO, CIV_ZERO, CIV_ZERO]
  for (let a = 0; a < 3; a++) {
    if (ivIsZero(theta[a]!)) continue
    for (let idx = 0; idx < 4; idx++) {
      const g = SU2_GENS[a]![idx]!
      if (!civIsZero(g)) m[idx] = civAdd(m[idx]!, civMulI(civScaleIv(g, theta[a]!)))
    }
  }
  let mu = 0
  for (let i = 0; i < 2; i++) {
    let rs = 0
    for (let j = 0; j < 2; j++) rs = nextUp(rs + civAbsHi(m[i * 2 + j]!))
    if (rs > mu) mu = rs
  }
  if (mu === 0) return [CIV_ONE, CIV_ZERO, CIV_ZERO, CIV_ONE]
  let shifts = 0
  let muS = mu
  while (muS > 0.5) {
    muS *= 0.5
    shifts++
  }
  const sc = ivPt(0.5 ** shifts)
  const aMat = m.map(z => civScaleIv(z, sc))
  let sum: CIv[] = [CIV_ONE, CIV_ZERO, CIV_ZERO, CIV_ONE]
  let term: CIv[] = [CIV_ONE, CIV_ZERO, CIV_ZERO, CIV_ONE]
  const maxK = 22
  for (let k = 1; k <= maxK; k++) {
    const invK = ivDiv(IV_ONE, ivPt(k))
    const prod = su2MulIv(term, aMat)
    term = prod.map(z => civScaleIv(z, invK))
    sum = sum.map((z, idx) => civAdd(z, term[idx]!))
  }
  const muIv = ivPt(muS)
  let tail = IV_ONE
  for (let k = 1; k <= maxK + 1; k++) tail = ivDiv(ivMul(tail, muIv), ivPt(k))
  const remHi = ivDiv(tail, ivSub(IV_ONE, ivDiv(muIv, ivPt(maxK + 2)))).hi
  sum = sum.map(z => ({ re: ivInflate(z.re, remHi), im: ivInflate(z.im, remHi) }))
  for (let s = 0; s < shifts; s++) sum = su2MulIv(sum, sum)
  return sum
}

export function su2AdjointIv(u: readonly CIv[]): Iv[] {
  const uDag = su2DagIv(u)
  const r = new Array<Iv>(9).fill(IV_ZERO)
  for (let b = 0; b < 3; b++) {
    const utb = su2MulIv(u, SU2_GENS[b]!)
    const conj = su2MulIv(utb, uDag)
    for (let a = 0; a < 3; a++) {
      let trRe = IV_ZERO
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const ta = SU2_GENS[a]![i * 2 + j]!
          if (civIsZero(ta)) continue
          const x = conj[j * 2 + i]!
          if (civIsZero(x)) continue
          trRe = ivAdd(trRe, ivSub(ivMul(ta.re, x.re), ivMul(ta.im, x.im)))
        }
      }
      r[a * 3 + b] = ivMul(trRe, ivPt(2))
    }
  }
  return r
}

export function buildSu2CurvedMomentumLinksIv(
  geom: D4Torus4Data,
  mVec: Vec4,
  eps: number,
): CIv[][] {
  const sinTbl = [0, 1, 0, -1]
  const cosTbl = [1, 0, -1, 0]
  const raw: [number, number, number][] = []
  for (let s = 0; s < 4; s++) {
    const sn = sinTbl[s]!
    const cs = cosTbl[s]!
    const aMu: readonly [number, number, number][] = [
      [sn, 0, 0.5 * cs],
      [0, cs, 0.5 * sn],
      [-0.5 * sn, 0, cs],
      [-cs, sn, 0],
    ]
    for (let a = 0; a < 12; a++) {
      const vec: [number, number, number] = [0, 0, 0]
      for (let c = 0; c < 3; c++) {
        let acc = 0
        for (let mu = 0; mu < 4; mu++) acc += geom.pos12[a]![mu]! * aMu[mu]![c]!
        vec[c] = acc
      }
      raw.push(vec)
    }
  }
  let maxLinF2 = 0
  for (let s = 0; s < 4; s++) {
    for (const [e1, e2, e3] of geom.tris32) {
      const sNext = remEuclid(s + dot4(mVec, geom.prim12[e1]!), 4)
      let f2 = 0
      for (let c = 0; c < 3; c++) {
        const fc = raw[s * 12 + e1]![c]! + raw[sNext * 12 + e2]![c]! - raw[s * 12 + e3]![c]!
        f2 += fc * fc
      }
      if (f2 > maxLinF2) maxLinF2 = f2
    }
  }
  const normIv = ivSqrt(ivPt(maxLinF2))
  const epsIv = ivPt(eps)
  const links: CIv[][] = []
  for (let sa = 0; sa < 48; sa++) {
    const th = raw[sa]!.map(x => ivMul(ivDiv(ivPt(x), normIv), epsIv))
    links.push(su2ExpIv(th))
  }
  return links
}

export function buildLocalSu2SliceGaugeIv(): CIv[][] {
  const out: CIv[][] = []
  for (let s = 0; s < 4; s++) {
    const phi: Iv[] = []
    for (let a = 0; a < 3; a++) {
      const val =
        Math.sin((s + 1) * 0.23 + (a + 1) * 0.17) * 0.45 + ((s + a) % 2 === 0 ? 0.15 : -0.11)
      phi.push(ivPt(val))
    }
    out.push(su2ExpIv(phi))
  }
  return out
}

export function applyLocalSu2SliceGaugeIv(
  geom: D4Torus4Data,
  mVec: Vec4,
  links: readonly (readonly CIv[])[],
  gSlice: readonly (readonly CIv[])[],
): CIv[][] {
  const out: CIv[][] = []
  for (let s = 0; s < 4; s++) {
    for (let a = 0; a < 12; a++) {
      const sDst = remEuclid(s + dot4(mVec, geom.prim12[a]!), 4)
      out.push(su2MulIv(su2MulIv(gSlice[s]!, links[s * 12 + a]!), su2DagIv(gSlice[sDst]!)))
    }
  }
  return out
}

export function assembleSu2BlochHessianIv(
  geom: D4Torus4Data,
  mVec: Vec4,
  qPerp: Vec3,
  links: readonly (readonly CIv[])[],
  alphaGf: number,
  includeMCurv: boolean,
  mCurvSign = 1,
): { readonly hTot: CIv[]; readonly fMaxHi: number } {
  const d = 3
  const dim = 48 * d
  const n2 = dim * dim
  const reLo = new Float64Array(n2)
  const reHi = new Float64Array(n2)
  const imLo = new Float64Array(n2)
  const imHi = new Float64Array(n2)
  const mulLo = (aLo: number, aHi: number, bLo: number, bHi: number): number => {
    if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) return 0
    if (aLo >= 0 && bLo >= 0) {
      const r = nextDown(aLo * bLo)
      return r < 0 ? 0 : r
    }
    return nextDown(Math.min(aLo * bLo, aLo * bHi, aHi * bLo, aHi * bHi))
  }
  const mulHi = (aLo: number, aHi: number, bLo: number, bHi: number): number => {
    if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) return 0
    if (aLo >= 0 && bLo >= 0) return nextUp(aHi * bHi)
    return nextUp(Math.max(aLo * bLo, aLo * bHi, aHi * bLo, aHi * bHi))
  }
  const addRealPhase = (idx: number, vLo: number, vHi: number, qMod4: number): void => {
    if (vLo === 0 && vHi === 0) return
    const m = ((qMod4 % 4) + 4) % 4
    let r0 = 0
    let r1 = 0
    let i0 = 0
    let i1 = 0
    if (m === 0) {
      r0 = vLo
      r1 = vHi
    } else if (m === 1) {
      i0 = vLo
      i1 = vHi
    } else if (m === 2) {
      r0 = -vHi
      r1 = -vLo
    } else {
      i0 = -vHi
      i1 = -vLo
    }
    if (!(r0 === 0 && r1 === 0)) {
      const a0 = reLo[idx]!
      const a1 = reHi[idx]!
      if (a0 === 0 && a1 === 0) {
        reLo[idx] = r0
        reHi[idx] = r1
      } else {
        let lo = nextDown(a0 + r0)
        if (a0 >= 0 && r0 >= 0 && lo < 0) lo = 0
        reLo[idx] = lo
        reHi[idx] = nextUp(a1 + r1)
      }
    }
    if (!(i0 === 0 && i1 === 0)) {
      const a0 = imLo[idx]!
      const a1 = imHi[idx]!
      if (a0 === 0 && a1 === 0) {
        imLo[idx] = i0
        imHi[idx] = i1
      } else {
        let lo = nextDown(a0 + i0)
        if (a0 >= 0 && i0 >= 0 && lo < 0) lo = 0
        imLo[idx] = lo
        imHi[idx] = nextUp(a1 + i1)
      }
    }
  }
  const adjLinks = links.map(u => su2AdjointIv(u))
  const eye3: readonly Iv[] = [
    IV_ONE, IV_ZERO, IV_ZERO,
    IV_ZERO, IV_ONE, IV_ZERO,
    IV_ZERO, IV_ZERO, IV_ONE,
  ]
  const negEye3: readonly Iv[] = eye3.map(ivNeg)
  let fMaxHi = 0

  for (let s = 0; s < 4; s++) {
    for (const [e1, e2, e3] of geom.tris32) {
      const d1 = geom.prim12[e1]!
      const sNext = remEuclid(s + dot4(mVec, d1), 4)
      const phExp = qPerp[0] * d1[1] + qPerp[1] * d1[2] + qPerp[2] * d1[3]
      const slot1 = s * 12 + e1
      const slot2 = sNext * 12 + e2
      const slot3 = s * 12 + e3

      const wP = su2MulIv(su2MulIv(links[slot1]!, links[slot2]!), su2DagIv(links[slot3]!))
      const halfReTr = ivMul(ivAdd(wP[0]!.re, wP[3]!.re), ivPt(0.5))
      const fP: Iv[] = [0, 1, 2].map(c => {
        let trIm = IV_ZERO
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            const tc = SU2_GENS[c]![i * 2 + j]!
            if (civIsZero(tc)) continue
            const wji = wP[j * 2 + i]!
            if (civIsZero(wji)) continue
            trIm = ivAdd(trIm, ivAdd(ivMul(tc.re, wji.im), ivMul(tc.im, wji.re)))
          }
        }
        return ivMul(trIm, ivPt(2))
      })
      const f2 = ivAdd(ivAdd(ivSq(fP[0]!), ivSq(fP[1]!)), ivSq(fP[2]!))
      fMaxHi = Math.max(fMaxHi, ivSqrt(f2).hi)

      const kP: Iv[] = new Array<Iv>(9).fill(IV_ZERO)
      for (let a = 0; a < 3; a++) {
        for (let b = a + 1; b < 3; b++) {
          let acc = IV_ZERO
          for (let c = 0; c < 3; c++) {
            const fabc = SU2_F[(a * 3 + b) * 3 + c]!
            if (fabc !== 0) acc = ivAdd(acc, ivMul(ivPt(fabc), fP[c]!))
          }
          kP[a * 3 + b] = acc
          kP[b * 3 + a] = ivNeg(acc)
        }
      }

      const r1 = adjLinks[slot1]!
      const terms: readonly (readonly [number, number, readonly Iv[]])[] = [
        [slot1, 0, eye3],
        [slot2, phExp, r1],
        [slot3, 0, negEye3],
      ]
      for (const [si, pi, ci] of terms) {
        for (const [sj, pj, cj] of terms) {
          const pDiff = pj - pi
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              let accLo = 0
              let accHi = 0
              for (let p = 0; p < 3; p++) {
                const cpa = ci[p * 3 + a]!
                const cpb = cj[p * 3 + b]!
                if (!ivIsZero(cpa) && !ivIsZero(cpb)) {
                  const ab0 = mulLo(cpa.lo, cpa.hi, cpb.lo, cpb.hi)
                  const ab1 = mulHi(cpa.lo, cpa.hi, cpb.lo, cpb.hi)
                  const t0 = mulLo(ab0, ab1, halfReTr.lo, halfReTr.hi)
                  const t1 = mulHi(ab0, ab1, halfReTr.lo, halfReTr.hi)
                  if (accLo === 0 && accHi === 0) {
                    accLo = t0
                    accHi = t1
                  } else {
                    accLo = nextDown(accLo + t0)
                    accHi = nextUp(accHi + t1)
                  }
                }
              }
              if (!(accLo === 0 && accHi === 0)) {
                addRealPhase((si * 3 + a) * dim + (sj * 3 + b), accLo, accHi, pDiff)
              }
            }
          }
        }
      }

      if (includeMCurv) {
        const halfK = kP.map(x => ivMul(x, ivPt(0.5 * mCurvSign)))
        const addPair = (
          si: number,
          pi: number,
          li: readonly Iv[],
          sj: number,
          pj: number,
          lj: readonly Iv[],
          sgn: number,
        ): void => {
          const pDiff = pj - pi
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              let accLo = 0
              let accHi = 0
              for (let p = 0; p < 3; p++) {
                const lpa = li[p * 3 + a]!
                if (ivIsZero(lpa)) continue
                for (let q = 0; q < 3; q++) {
                  const kpq = halfK[p * 3 + q]!
                  if (ivIsZero(kpq)) continue
                  const lqb = lj[q * 3 + b]!
                  if (ivIsZero(lqb)) continue
                  const k0 = sgn < 0 ? -kpq.hi : kpq.lo
                  const k1 = sgn < 0 ? -kpq.lo : kpq.hi
                  const kl0 = mulLo(k0, k1, lqb.lo, lqb.hi)
                  const kl1 = mulHi(k0, k1, lqb.lo, lqb.hi)
                  const t0 = mulLo(lpa.lo, lpa.hi, kl0, kl1)
                  const t1 = mulHi(lpa.lo, lpa.hi, kl0, kl1)
                  if (accLo === 0 && accHi === 0) {
                    accLo = t0
                    accHi = t1
                  } else {
                    accLo = nextDown(accLo + t0)
                    accHi = nextUp(accHi + t1)
                  }
                }
              }
              if (!(accLo === 0 && accHi === 0)) {
                const r = si * 3 + a
                const c = sj * 3 + b
                addRealPhase(r * dim + c, accLo, accHi, pDiff)
                addRealPhase(c * dim + r, accLo, accHi, -pDiff)
              }
            }
          }
        }
        addPair(slot3, 0, eye3, slot1, 0, eye3, 1)
        addPair(slot3, 0, eye3, slot2, phExp, r1, 1)
        addPair(slot1, 0, eye3, slot2, phExp, r1, -1)
      }
    }
  }

  if (alphaGf > 0) {
    for (let x = 0; x < 4; x++) {
      const inc: (readonly [number, number, readonly Iv[]])[] = []
      for (let a = 0; a < 12; a++) {
        inc.push([x * 12 + a, 0, eye3])
        const da = geom.prim12[a]!
        const sSrc = remEuclid(x - dot4(mVec, da), 4)
        const phIn = -(qPerp[0] * da[1] + qPerp[1] * da[2] + qPerp[2] * da[3])
        const rSrc = adjLinks[sSrc * 12 + a]!
        const negRt = new Array<Iv>(9).fill(IV_ZERO)
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) negRt[r * 3 + c] = ivNeg(rSrc[c * 3 + r]!)
        }
        inc.push([sSrc * 12 + a, phIn, negRt])
      }
      for (const [si, pi, mi] of inc) {
        for (const [sj, pj, mj] of inc) {
          const pDiff = pj - pi
          for (let aa = 0; aa < 3; aa++) {
            for (let bb = 0; bb < 3; bb++) {
              let accLo = 0
              let accHi = 0
              for (let c = 0; c < 3; c++) {
                const v1 = mi[c * 3 + aa]!
                const v2 = mj[c * 3 + bb]!
                if (!ivIsZero(v1) && !ivIsZero(v2)) {
                  const t0 = mulLo(v1.lo, v1.hi, v2.lo, v2.hi)
                  const t1 = mulHi(v1.lo, v1.hi, v2.lo, v2.hi)
                  if (accLo === 0 && accHi === 0) {
                    accLo = t0
                    accHi = t1
                  } else {
                    accLo = nextDown(accLo + t0)
                    accHi = nextUp(accHi + t1)
                  }
                }
              }
              if (!(accLo === 0 && accHi === 0)) {
                const g0 = mulLo(accLo, accHi, alphaGf, alphaGf)
                const g1 = mulHi(accLo, accHi, alphaGf, alphaGf)
                addRealPhase((si * 3 + aa) * dim + (sj * 3 + bb), g0, g1, pDiff)
              }
            }
          }
        }
      }
    }
  }

  const hTot = new Array<CIv>(n2)
  for (let idx = 0; idx < n2; idx++) {
    const r0 = reLo[idx]!
    const r1 = reHi[idx]!
    const i0 = imLo[idx]!
    const i1 = imHi[idx]!
    hTot[idx] =
      r0 === 0 && r1 === 0 && i0 === 0 && i1 === 0
        ? CIV_ZERO
        : {
            re: r0 === 0 && r1 === 0 ? IV_ZERO : { lo: r0, hi: r1 },
            im: i0 === 0 && i1 === 0 ? IV_ZERO : { lo: i0, hi: i1 },
          }
  }
  for (let i = 0; i < dim; i++) {
    hTot[i * dim + i] = civFromReal(hTot[i * dim + i]!.re)
  }
  return { hTot, fMaxHi }
}

export function assembleSu2CovariantQ1Iv(
  geom: D4Torus4Data,
  links: readonly (readonly CIv[])[],
  parallelTransport = true,
): CIv[] {
  const rows = 24
  const cols = 144
  const q1 = new Array<CIv>(rows * cols).fill(CIV_ZERO)
  const invSqrt6 = ivDiv(IV_ONE, ivSqrt(ivPt(6)))
  const eye3: readonly Iv[] = [
    IV_ONE, IV_ZERO, IV_ZERO,
    IV_ZERO, IV_ONE, IV_ZERO,
    IV_ZERO, IV_ZERO, IV_ONE,
  ]
  for (let b = 0; b < 2; b++) {
    const sRoot = 2 * b
    const adjStep = parallelTransport
      ? su2AdjointIv(links[sRoot * 12 + geom.stepRoot]!)
      : eye3
    for (let g = 0; g < 4; g++) {
      const blk = b * 4 + g
      for (const rIdx of geom.rootGroups[g]!) {
        const slot0 = sRoot * 12 + rIdx
        const slot1 = (sRoot + 1) * 12 + rIdx
        for (let a = 0; a < 3; a++) {
          for (let c = 0; c < 3; c++) {
            const v0 = ivMul(eye3[a * 3 + c]!, invSqrt6)
            if (!ivIsZero(v0)) q1[(blk * 3 + a) * cols + (slot0 * 3 + c)] = civFromReal(v0)
            const v1 = ivMul(adjStep[a * 3 + c]!, invSqrt6)
            if (!ivIsZero(v1)) q1[(blk * 3 + a) * cols + (slot1 * 3 + c)] = civFromReal(v1)
          }
        }
      }
    }
  }
  return q1
}

export function assembleSu2CovariantQ2Iv(
  geom: D4Torus4Data,
  links: readonly (readonly CIv[])[],
): CIv[] {
  const rows = 12
  const cols = 24
  const q2 = new Array<CIv>(rows * cols).fill(CIV_ZERO)
  const invSqrt2 = ivDiv(IV_ONE, ivSqrt(ivPt(2)))
  const eye3: readonly Iv[] = [
    IV_ONE, IV_ZERO, IV_ZERO,
    IV_ZERO, IV_ONE, IV_ZERO,
    IV_ZERO, IV_ZERO, IV_ONE,
  ]
  const p02 = su2MulIv(links[geom.stepRoot]!, links[12 + geom.stepRoot]!)
  const adj02 = su2AdjointIv(p02)
  for (let g = 0; g < 4; g++) {
    const blk0 = g
    const blk1 = 4 + g
    for (let a = 0; a < 3; a++) {
      for (let c = 0; c < 3; c++) {
        const v0 = ivMul(eye3[a * 3 + c]!, invSqrt2)
        if (!ivIsZero(v0)) q2[(g * 3 + a) * cols + (blk0 * 3 + c)] = civFromReal(v0)
        const v1 = ivMul(adj02[a * 3 + c]!, invSqrt2)
        if (!ivIsZero(v1)) q2[(g * 3 + a) * cols + (blk1 * 3 + c)] = civFromReal(v1)
      }
    }
  }
  return q2
}

export function buildSaddleStep2CIv(
  n0: number,
  n1: number,
  n2: number,
  h0: readonly CIv[],
  q1: readonly CIv[],
  q2: readonly CIv[],
  gamma1: Iv,
  gamma2: Iv,
  mu: Iv,
): CIv[] {
  const dim = n0 + n1 + n2
  const s = new Array<CIv>(dim * dim).fill(CIV_ZERO)
  for (let i = 0; i < n0; i++) {
    for (let j = 0; j < n0; j++) s[i * dim + j] = h0[i * n0 + j]!
  }
  for (let b = 0; b < n1; b++) {
    const nz: [number, CIv][] = []
    for (let i = 0; i < n0; i++) {
      const v = q1[b * n0 + i]!
      if (!civIsZero(v)) nz.push([i, v])
    }
    for (const [i, vi] of nz) {
      const viG = civScaleIv(civConj(vi), gamma1)
      for (const [j, vj] of nz) {
        s[i * dim + j] = civAdd(s[i * dim + j]!, civMul(viG, vj))
      }
      const off = civNeg(viG)
      s[i * dim + (n0 + b)] = off
      s[(n0 + b) * dim + i] = civConj(off)
    }
  }
  for (let b = 0; b < n1; b++) s[(n0 + b) * dim + (n0 + b)] = civFromReal(gamma1)
  for (let c = 0; c < n2; c++) {
    const nz: [number, CIv][] = []
    for (let b = 0; b < n1; b++) {
      const v = q2[c * n1 + b]!
      if (!civIsZero(v)) nz.push([b, v])
    }
    for (const [b1, v1] of nz) {
      const v1G = civScaleIv(civConj(v1), gamma2)
      for (const [b2, v2] of nz) {
        const idx = (n0 + b1) * dim + (n0 + b2)
        s[idx] = civAdd(s[idx]!, civMul(v1G, v2))
      }
      const off = civNeg(v1G)
      s[(n0 + b1) * dim + (n0 + n1 + c)] = off
      s[(n0 + n1 + c) * dim + (n0 + b1)] = civConj(off)
    }
  }
  const d2 = civFromReal(ivSub(gamma2, mu))
  for (let c = 0; c < n2; c++) s[(n0 + n1 + c) * dim + (n0 + n1 + c)] = d2
  for (let i = 0; i < dim; i++) s[i * dim + i] = civFromReal(s[i * dim + i]!.re)
  return s
}

export function auditSu2LocalGaugeCovarianceIv(
  geom: D4Torus4Data,
  mVec: Vec4,
  qPerp: Vec3,
  eps: number,
  parallelTransportQ1 = true,
): { readonly maxHessianCovErrIv: number; readonly maxQ1CovErrIv: number } {
  const links = buildSu2CurvedMomentumLinksIv(geom, mVec, eps)
  const gSlice = buildLocalSu2SliceGaugeIv()
  const adjG = gSlice.map(g => su2AdjointIv(g))
  const linksG = applyLocalSu2SliceGaugeIv(geom, mVec, links, gSlice)
  const { hTot: h } = assembleSu2BlochHessianIv(geom, mVec, qPerp, links, CMRG_ALPHA_GF, true)
  const { hTot: hG } = assembleSu2BlochHessianIv(geom, mVec, qPerp, linksG, CMRG_ALPHA_GF, true)
  const dim = 144

  const mulLo = (aLo: number, aHi: number, bLo: number, bHi: number): number => {
    if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) return 0
    if (aLo >= 0 && bLo >= 0) {
      const r = nextDown(aLo * bLo)
      return r < 0 ? 0 : r
    }
    return nextDown(Math.min(aLo * bLo, aLo * bHi, aHi * bLo, aHi * bHi))
  }
  const mulHi = (aLo: number, aHi: number, bLo: number, bHi: number): number => {
    if ((aLo === 0 && aHi === 0) || (bLo === 0 && bHi === 0)) return 0
    if (aLo >= 0 && bLo >= 0) return nextUp(aHi * bHi)
    return nextUp(Math.max(aLo * bLo, aLo * bHi, aHi * bLo, aHi * bHi))
  }

  let maxHCov = 0
  for (let s1 = 0; s1 < 4; s1++) {
    const r1 = adjG[s1]!
    for (let s2 = 0; s2 < 4; s2++) {
      const r2 = adjG[s2]!
      for (let e1 = 0; e1 < 12; e1++) {
        const slot1 = s1 * 12 + e1
        for (let e2 = 0; e2 < 12; e2++) {
          const slot2 = s2 * 12 + e2
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              let cR0 = 0
              let cR1 = 0
              let cI0 = 0
              let cI1 = 0
              for (let p = 0; p < 3; p++) {
                const r1ap = r1[a * 3 + p]!
                if (r1ap.lo === 0 && r1ap.hi === 0) continue
                for (let q = 0; q < 3; q++) {
                  const r2bq = r2[b * 3 + q]!
                  if (r2bq.lo === 0 && r2bq.hi === 0) continue
                  const hpq = h[(slot1 * 3 + p) * dim + (slot2 * 3 + q)]!
                  if (hpq.re.lo === 0 && hpq.re.hi === 0 && hpq.im.lo === 0 && hpq.im.hi === 0) continue
                  const s0 = mulLo(r1ap.lo, r1ap.hi, r2bq.lo, r2bq.hi)
                  const s1v = mulHi(r1ap.lo, r1ap.hi, r2bq.lo, r2bq.hi)
                  if (!(hpq.re.lo === 0 && hpq.re.hi === 0)) {
                    const t0 = mulLo(hpq.re.lo, hpq.re.hi, s0, s1v)
                    const t1 = mulHi(hpq.re.lo, hpq.re.hi, s0, s1v)
                    if (cR0 === 0 && cR1 === 0) {
                      cR0 = t0
                      cR1 = t1
                    } else {
                      cR0 = nextDown(cR0 + t0)
                      cR1 = nextUp(cR1 + t1)
                    }
                  }
                  if (!(hpq.im.lo === 0 && hpq.im.hi === 0)) {
                    const t0 = mulLo(hpq.im.lo, hpq.im.hi, s0, s1v)
                    const t1 = mulHi(hpq.im.lo, hpq.im.hi, s0, s1v)
                    if (cI0 === 0 && cI1 === 0) {
                      cI0 = t0
                      cI1 = t1
                    } else {
                      cI0 = nextDown(cI0 + t0)
                      cI1 = nextUp(cI1 + t1)
                    }
                  }
                }
              }
              const hg = hG[(slot1 * 3 + a) * dim + (slot2 * 3 + b)]!
              const dR0 = nextDown(hg.re.lo - cR1)
              const dR1 = nextUp(hg.re.hi - cR0)
              const dI0 = nextDown(hg.im.lo - cI1)
              const dI1 = nextUp(hg.im.hi - cI0)
              const mr = Math.max(Math.abs(dR0), Math.abs(dR1))
              const mi = Math.max(Math.abs(dI0), Math.abs(dI1))
              const errHi = nextUp(Math.sqrt(nextUp(nextUp(mr * mr) + nextUp(mi * mi))))
              if (errHi > maxHCov) maxHCov = errHi
            }
          }
        }
      }
    }
  }
  const q1 = assembleSu2CovariantQ1Iv(geom, links, parallelTransportQ1)
  const q1G = assembleSu2CovariantQ1Iv(geom, linksG, parallelTransportQ1)
  let maxQ1Cov = 0
  for (let blk = 0; blk < 8; blk++) {
    const rBlk = adjG[2 * Math.floor(blk / 4)]!
    for (let slot = 0; slot < 48; slot++) {
      const rSlot = adjG[Math.floor(slot / 12)]!
      for (let a = 0; a < 3; a++) {
        for (let c = 0; c < 3; c++) {
          let lR0 = 0
          let lR1 = 0
          let rR0 = 0
          let rR1 = 0
          for (let p = 0; p < 3; p++) {
            const qg = q1G[(blk * 3 + a) * dim + (slot * 3 + p)]!.re
            const rs = rSlot[p * 3 + c]!
            if (!(qg.lo === 0 && qg.hi === 0) && !(rs.lo === 0 && rs.hi === 0)) {
              const t0 = mulLo(qg.lo, qg.hi, rs.lo, rs.hi)
              const t1 = mulHi(qg.lo, qg.hi, rs.lo, rs.hi)
              if (lR0 === 0 && lR1 === 0) {
                lR0 = t0
                lR1 = t1
              } else {
                lR0 = nextDown(lR0 + t0)
                lR1 = nextUp(lR1 + t1)
              }
            }
            const qo = q1[(blk * 3 + p) * dim + (slot * 3 + c)]!.re
            const rb = rBlk[a * 3 + p]!
            if (!(qo.lo === 0 && qo.hi === 0) && !(rb.lo === 0 && rb.hi === 0)) {
              const t0 = mulLo(qo.lo, qo.hi, rb.lo, rb.hi)
              const t1 = mulHi(qo.lo, qo.hi, rb.lo, rb.hi)
              if (rR0 === 0 && rR1 === 0) {
                rR0 = t0
                rR1 = t1
              } else {
                rR0 = nextDown(rR0 + t0)
                rR1 = nextUp(rR1 + t1)
              }
            }
          }
          const d0 = nextDown(lR0 - rR1)
          const d1 = nextUp(lR1 - rR0)
          const errHi = Math.max(Math.abs(d0), Math.abs(d1))
          if (errHi > maxQ1Cov) maxQ1Cov = errHi
        }
      }
    }
  }
  return { maxHessianCovErrIv: maxHCov, maxQ1CovErrIv: maxQ1Cov }
}

// =================================================================================================
// 3. INDEPENDENT NEUBERGER OVERLAP D_ov, DOMAIN-WALL SLABS, AND SPIN(7) DIMER YUKAWA ENGINE
// =================================================================================================

export interface C64 {
  readonly re: number
  readonly im: number
}

const C64_ZERO: C64 = { re: 0, im: 0 }

function c64Add(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function c64Mul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function c64Conj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function c64Scale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function c64NormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function c64Abs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

export function eigRealSym(n: number, mat: readonly number[]): { readonly evals: number[]; readonly evecs: number[] } {
  const a = mat.slice()
  const v = new Array<number>(n * n).fill(0)
  for (let i = 0; i < n; i++) v[i * n + i] = 1
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) maxOff = Math.max(maxOff, Math.abs(a[p * n + q]!))
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        const h = t * apq
        a[p * n + p] = app - h
        a[q * n + q] = aqq + h
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r !== p && r !== q) {
            const arp = a[r * n + p]!
            const arq = a[r * n + q]!
            const np = c * arp - s * arq
            const nq = s * arp + c * arq
            a[r * n + p] = np
            a[p * n + r] = np
            a[r * n + q] = nq
            a[q * n + r] = nq
          }
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const evals = order.map(i => a[i * n + i]!)
  const evecs = new Array<number>(n * n).fill(0)
  for (let col = 0; col < n; col++) {
    const idx = order[col]!
    for (let row = 0; row < n; row++) evecs[row * n + col] = v[row * n + idx]!
  }
  return { evals, evecs }
}

export function eigHermitian(n: number, hIn: readonly C64[]): { readonly evals: number[]; readonly evecs: C64[] } {
  const aRe = new Float64Array(n * n)
  const aIm = new Float64Array(n * n)
  const vRe = new Float64Array(n * n)
  const vIm = new Float64Array(n * n)
  for (let i = 0; i < n * n; i++) {
    aRe[i] = hIn[i]!.re
    aIm[i] = hIn[i]!.im
  }
  for (let i = 0; i < n; i++) vRe[i * n + i] = 1

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      const rp = p * n
      for (let q = p + 1; q < n; q++) {
        const mag = Math.hypot(aRe[rp + q]!, aIm[rp + q]!)
        if (mag > maxOff) maxOff = mag
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      const rp = p * n
      for (let q = p + 1; q < n; q++) {
        const apqRe = aRe[rp + q]!
        const apqIm = aIm[rp + q]!
        const rAbs = Math.hypot(apqRe, apqIm)
        if (rAbs < 1e-16) continue
        const phRe = apqRe / rAbs
        const phIm = apqIm / rAbs
        const app = aRe[rp + p]!
        const aqq = aRe[q * n + q]!
        const tau = (aqq - app) / (2 * rAbs)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        const h = t * rAbs
        const spRe = phRe * s
        const spIm = phIm * s
        const spcRe = phRe * s
        const spcIm = -phIm * s
        aRe[rp + p] = app - h
        aIm[rp + p] = 0
        aRe[q * n + q] = aqq + h
        aIm[q * n + q] = 0
        aRe[rp + q] = 0
        aIm[rp + q] = 0
        aRe[q * n + p] = 0
        aIm[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          const rr = r * n
          if (r !== p && r !== q) {
            const arpR = aRe[rr + p]!
            const arpI = aIm[rr + p]!
            const arqR = aRe[rr + q]!
            const arqI = aIm[rr + q]!
            const npR = arpR * c - (arqR * spcRe - arqI * spcIm)
            const npI = arpI * c - (arqR * spcIm + arqI * spcRe)
            const nqR = (arpR * spRe - arpI * spIm) + arqR * c
            const nqI = (arpR * spIm + arpI * spRe) + arqI * c
            aRe[rr + p] = npR
            aIm[rr + p] = npI
            aRe[rp + r] = npR
            aIm[rp + r] = -npI
            aRe[rr + q] = nqR
            aIm[rr + q] = nqI
            aRe[q * n + r] = nqR
            aIm[q * n + r] = -nqI
          }
          const vrpR = vRe[rr + p]!
          const vrpI = vIm[rr + p]!
          const vrqR = vRe[rr + q]!
          const vrqI = vIm[rr + q]!
          vRe[rr + p] = vrpR * c - (vrqR * spcRe - vrqI * spcIm)
          vIm[rr + p] = vrpI * c - (vrqR * spcIm + vrqI * spcRe)
          vRe[rr + q] = (vrpR * spRe - vrpI * spIm) + vrqR * c
          vIm[rr + q] = (vrpR * spIm + vrpI * spRe) + vrqI * c
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => aRe[i * n + i]! - aRe[j * n + j]!)
  const evals = order.map(i => aRe[i * n + i]!)
  const evecs = new Array<C64>(n * n)
  for (let col = 0; col < n; col++) {
    const idx = order[col]!
    for (let row = 0; row < n; row++) {
      evecs[row * n + col] = { re: vRe[row * n + idx]!, im: vIm[row * n + idx]! }
    }
  }
  return { evals, evecs }
}

export interface OverlapAuditResult {
  readonly lSpatial: number
  readonly gwIdentityErr: number
  readonly zeroModeMinEig: number
  readonly zeroModeChirality: number
  readonly exactIndex: number
}

export function auditNeubergerOverlap2D(
  lSpatial: number,
  qCharge: number,
  corruptSignScale = 1.0,
): OverlapAuditResult {
  const dim = 2 * lSpatial * lSpatial
  const hw = new Array<C64>(dim * dim).fill(C64_ZERO)
  const siteIdx = (x: number, y: number): number => x * lSpatial + y
  const add2 = (rs: number, cs: number, b: readonly (readonly [C64, C64])[]): void => {
    for (let a = 0; a < 2; a++) {
      for (let bb = 0; bb < 2; bb++) {
        const idx = (2 * rs + a) * dim + (2 * cs + bb)
        hw[idx] = c64Add(hw[idx]!, b[a]![bb]!)
      }
    }
  }
  for (let x = 0; x < lSpatial; x++) {
    for (let y = 0; y < lSpatial; y++) {
      const s0 = siteIdx(x, y)
      const sx = siteIdx((x + 1) % lSpatial, y)
      const sy = siteIdx(x, (y + 1) % lSpatial)
      const angX = x + 1 === lSpatial ? (2 * Math.PI * qCharge * y) / lSpatial : 0
      const angY = (-2 * Math.PI * qCharge * x) / (lSpatial * lSpatial)
      const uX: C64 = { re: Math.cos(angX), im: Math.sin(angX) }
      const uY: C64 = { re: Math.cos(angY), im: Math.sin(angY) }
      add2(s0, s0, [
        [{ re: 1, im: 0 }, C64_ZERO],
        [C64_ZERO, { re: -1, im: 0 }],
      ])
      const uxh = c64Scale(uX, -0.5)
      add2(s0, sx, [
        [uxh, c64Scale(uxh, -1)],
        [uxh, c64Scale(uxh, -1)],
      ])
      const uxhc = c64Scale(c64Conj(uX), -0.5)
      add2(sx, s0, [
        [uxhc, uxhc],
        [c64Scale(uxhc, -1), c64Scale(uxhc, -1)],
      ])
      const uyh = c64Scale(uY, -0.5)
      const iUyh: C64 = { re: -uyh.im, im: uyh.re }
      add2(s0, sy, [
        [uyh, iUyh],
        [iUyh, c64Scale(uyh, -1)],
      ])
      const uyhc = c64Scale(c64Conj(uY), -0.5)
      const iUyhc: C64 = { re: -uyhc.im, im: uyhc.re }
      add2(sy, s0, [
        [uyhc, c64Scale(iUyhc, -1)],
        [c64Scale(iUyhc, -1), c64Scale(uyhc, -1)],
      ])
    }
  }
  const { evals, evecs } = eigHermitian(dim, hw)
  let trSgn = 0
  for (const lam of evals) trSgn += lam > 0 ? 1 : -1
  const exactIndex = -trSgn / 2

  const eRe = new Float64Array(dim * dim)
  const eIm = new Float64Array(dim * dim)
  for (let i = 0; i < dim * dim; i++) {
    eRe[i] = evecs[i]!.re
    eIm[i] = evecs[i]!.im
  }
  let sgnRe = new Float64Array(dim * dim)
  let sgnIm = new Float64Array(dim * dim)
  for (let k = 0; k < dim; k++) {
    const sg = (evals[k]! > 0 ? 1 : -1) * corruptSignScale
    for (let r = 0; r < dim; r++) {
      const vr = eRe[r * dim + k]! * sg
      const vi = eIm[r * dim + k]! * sg
      const rr = r * dim
      for (let c = 0; c < dim; c++) {
        const cr = eRe[c * dim + k]!
        const ci = -eIm[c * dim + k]!
        sgnRe[rr + c] = sgnRe[rr + c]! + (vr * cr - vi * ci)
        sgnIm[rr + c] = sgnIm[rr + c]! + (vr * ci + vi * cr)
      }
    }
  }
  // 1 Newton-Schulz polish when uncorrupted (zero heap allocation!)
  if (corruptSignScale === 1.0) {
    const s2Re = new Float64Array(dim * dim)
    const s2Im = new Float64Array(dim * dim)
    for (let r = 0; r < dim; r++) {
      const rr = r * dim
      for (let k = 0; k < dim; k++) {
        const ar = sgnRe[rr + k]!
        const ai = sgnIm[rr + k]!
        const rk = k * dim
        for (let c = 0; c < dim; c++) {
          const br = sgnRe[rk + c]!
          const bi = sgnIm[rk + c]!
          s2Re[rr + c] = s2Re[rr + c]! + (ar * br - ai * bi)
          s2Im[rr + c] = s2Im[rr + c]! + (ar * bi + ai * br)
        }
      }
    }
    const polRe = new Float64Array(dim * dim)
    const polIm = new Float64Array(dim * dim)
    for (let r = 0; r < dim; r++) {
      const rr = r * dim
      for (let c = 0; c < dim; c++) {
        let s3r = 0
        let s3i = 0
        for (let k = 0; k < dim; k++) {
          const ar = sgnRe[rr + k]!
          const ai = sgnIm[rr + k]!
          const br = s2Re[k * dim + c]!
          const bi = s2Im[k * dim + c]!
          s3r += ar * br - ai * bi
          s3i += ar * bi + ai * br
        }
        polRe[rr + c] = 1.5 * sgnRe[rr + c]! - 0.5 * s3r
        polIm[rr + c] = 1.5 * sgnIm[rr + c]! - 0.5 * s3i
      }
    }
    sgnRe = polRe
    sgnIm = polIm
  }

  const g5 = (i: number): number => (i % 2 === 0 ? 1 : -1)
  const dovRe = new Float64Array(dim * dim)
  const dovIm = new Float64Array(dim * dim)
  const hov = new Array<C64>(dim * dim)
  for (let r = 0; r < dim; r++) {
    const g5r = g5(r)
    const rr = r * dim
    for (let c = 0; c < dim; c++) {
      dovRe[rr + c] = (r === c ? 1 : 0) + sgnRe[rr + c]! * g5r
      dovIm[rr + c] = sgnIm[rr + c]! * g5r
      hov[rr + c] = { re: (r === c ? g5r : 0) + sgnRe[rr + c]!, im: sgnIm[rr + c]! }
    }
  }
  let gwErrSq = 0
  for (let r = 0; r < dim; r++) {
    const g5r = g5(r)
    const rr = r * dim
    for (let c = 0; c < dim; c++) {
      const sc = g5r + g5(c)
      const lhsR = dovRe[rr + c]! * sc
      const lhsI = dovIm[rr + c]! * sc
      let rhsR = 0
      let rhsI = 0
      for (let k = 0; k < dim; k++) {
        const g5k = g5(k)
        const ar = dovRe[rr + k]! * g5k
        const ai = dovIm[rr + k]! * g5k
        const br = dovRe[k * dim + c]!
        const bi = dovIm[k * dim + c]!
        rhsR += ar * br - ai * bi
        rhsI += ar * bi + ai * br
      }
      const dr = lhsR - rhsR
      const di = lhsI - rhsI
      gwErrSq += dr * dr + di * di
    }
  }
  const { evals: hEvals, evecs: hEvecs } = eigHermitian(dim, hov)
  let bestIdx = 0
  let bestAbs = Number.POSITIVE_INFINITY
  for (let k = 0; k < dim; k++) {
    if (Math.abs(hEvals[k]!) < bestAbs) {
      bestAbs = Math.abs(hEvals[k]!)
      bestIdx = k
    }
  }
  let chi = 0
  for (let r = 0; r < dim; r++) chi += g5(r) * c64NormSq(hEvecs[r * dim + bestIdx]!)
  return {
    lSpatial,
    gwIdentityErr: Math.sqrt(gwErrSq),
    zeroModeMinEig: bestAbs,
    zeroModeChirality: chi,
    exactIndex,
  }
}

export interface DomainWallSlabResult {
  readonly lSlab: number
  readonly matrixDim: number
  readonly physicalModeEnergy: number
  readonly physicalModeWall0Weight: number
  readonly physicalModeChirality: number
  readonly mirrorModeEnergy: number
  readonly wallToWallMixing: number
  readonly zeroModeWall0Weight: number
  readonly zeroModeAuxWeight: number
}

/**
 * Single-particle effective Luttinger-pole auxiliary-site domain-wall slab proxy at FIXED
 * odd matrix dimension `2 * lSlab + 1` across all `deltaMirror >= 0` (zero dimension-jump `if`
 * branch). As `deltaMirror -> 0`, the bipartite `E = 0` mode continuously delocalizes onto
 * `|aux>` (`zeroModeWall0Weight -> 0`, `zeroModeAuxWeight -> 1`) while physical-wall weight
 * transfers smoothly to the vector-like `+-E_free` Dirac pair (`chi -> 0`, `mixing -> O(1)`).
 */
export function solveDomainWallSlab(
  lSlab: number,
  deltaMirror: number,
  m5 = 0.6,
): DomainWallSlabResult {
  const dim = 2 * lSlab + 1
  const h = new Array<number>(dim * dim).fill(0)
  const onSite = 1 - m5
  for (let s = 0; s < lSlab; s++) {
    const il = 2 * s
    const ir = 2 * s + 1
    h[il * dim + ir] = onSite
    h[ir * dim + il] = onSite
    if (s + 1 < lSlab) {
      const ilNext = 2 * (s + 1)
      h[ir * dim + ilNext] = -1
      h[ilNext * dim + ir] = -1
    }
  }
  const irMir = 2 * (lSlab - 1) + 1
  const iAux = 2 * lSlab
  h[irMir * dim + iAux] = deltaMirror
  h[iAux * dim + irMir] = deltaMirror

  const { evals, evecs } = eigRealSym(dim, h)

  let zeroK = 0
  let zeroAbs = Number.POSITIVE_INFINITY
  for (let k = 0; k < dim; k++) {
    if (Math.abs(evals[k]!) < zeroAbs) {
      zeroAbs = Math.abs(evals[k]!)
      zeroK = k
    }
  }
  const zeroModeWall0Weight = evecs[zeroK]! ** 2
  const zeroModeAuxWeight = evecs[iAux * dim + zeroK]! ** 2

  let bestPhys = 0
  let bestW0 = -1
  for (let k = 0; k < dim; k++) {
    const w0 = evecs[k]! ** 2
    if (w0 > bestW0) {
      bestW0 = w0
      bestPhys = k
    }
  }
  const physE = Math.abs(evals[bestPhys]!)
  let chiPhys = 0
  let wMirLeak = 0
  for (let s = 0; s < lSlab; s++) {
    const wl = evecs[(2 * s) * dim + bestPhys]! ** 2
    const wr = evecs[(2 * s + 1) * dim + bestPhys]! ** 2
    chiPhys += -wl + wr
    if (s === lSlab - 1) wMirLeak = wl + wr
  }
  let maxWrMir = 0
  for (let k = 0; k < dim; k++) {
    const wrMir = evecs[irMir * dim + k]! ** 2
    if (wrMir > maxWrMir) maxWrMir = wrMir
  }
  const wrThresh = Math.max(0.25 * maxWrMir, 1e-6)
  let mirE = Number.POSITIVE_INFINITY
  for (let k = 0; k < dim; k++) {
    const wrMir = evecs[irMir * dim + k]! ** 2
    if (wrMir >= wrThresh) mirE = Math.min(mirE, Math.abs(evals[k]!))
  }
  if (!Number.isFinite(mirE)) mirE = physE
  return {
    lSlab,
    matrixDim: dim,
    physicalModeEnergy: physE,
    physicalModeWall0Weight: bestW0,
    physicalModeChirality: chiPhys,
    mirrorModeEnergy: mirE,
    wallToWallMixing: Math.sqrt(wMirLeak),
    zeroModeWall0Weight,
    zeroModeAuxWeight,
  }
}

/**
 * Exact 16-state single-site Spin(7) Cayley SMG vs symmetry-breaking Yukawa bilinear condensate
 * cross-check measuring all 28 on-site Majorana bilinears i gamma_a gamma_b.
 */
export function auditSingleSiteSpin7BilinearCondensate(
  gSmg: number,
  mYukawa: number,
): { readonly e0: number; readonly gap1f: number; readonly max28BilinearCondensate: number } {
  const h = new Array<number>(16 * 16).fill(0)
  for (let s = 0; s < 16; s++) {
    const pop = ((s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1) + ((s >> 3) & 1)) % 2
    if (pop === 0) {
      if (s === 6 || s === 9) {
        h[s * 16 + s] = -6 * gSmg
        const partner = s === 6 ? 9 : 6
        h[partner * 16 + s] = 8 * gSmg
      } else {
        h[s * 16 + s] = 2 * gSmg
      }
    }
    // Yukawa bilinear mass mYukawa * (2 n_0 - 1)
    h[s * 16 + s]! += mYukawa * ((s & 1) !== 0 ? 1 : -1)
  }
  const { evals, evecs } = eigRealSym(16, h)
  const e0 = evals[0]!
  const gs = Array.from({ length: 16 }, (_, r) => evecs[r * 16]!)
  let oddMin = Number.POSITIVE_INFINITY
  for (let k = 0; k < 16; k++) {
    let oddW = 0
    for (let s = 0; s < 16; s++) {
      const pop = ((s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1) + ((s >> 3) & 1)) % 2
      if (pop === 1) oddW += evecs[s * 16 + k]! ** 2
    }
    if (oddW > 0.5) oddMin = Math.min(oddMin, evals[k]!)
  }
  const fockOp = (st: number, bit: number, create: boolean): [number, number] | null => {
    const mask = 1 << bit
    const occ = (st & mask) !== 0
    if (create === occ) return null
    let below = st & (mask - 1)
    let cnt = 0
    while (below > 0) {
      cnt += below & 1
      below >>= 1
    }
    return [st ^ mask, cnt % 2 === 0 ? 1 : -1]
  }
  const gam: C64[][][] = Array.from({ length: 8 }, () =>
    Array.from({ length: 16 }, () => new Array<C64>(16).fill(C64_ZERO)),
  )
  for (let m = 0; m < 8; m++) {
    const bit = Math.floor(m / 2)
    const odd = m % 2 === 1
    for (let f = 0; f < 16; f++) {
      const a = fockOp(f, bit, false)
      if (a) gam[m]![a[0]]![f] = c64Add(gam[m]![a[0]]![f]!, odd ? { re: 0, im: -a[1] } : { re: a[1], im: 0 })
      const c = fockOp(f, bit, true)
      if (c) gam[m]![c[0]]![f] = c64Add(gam[m]![c[0]]![f]!, odd ? { re: 0, im: c[1] } : { re: c[1], im: 0 })
    }
  }
  let maxCond = 0
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      let acc = C64_ZERO
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 16; c++) {
          let prod = C64_ZERO
          for (let k = 0; k < 16; k++) prod = c64Add(prod, c64Mul(gam[a]![r]![k]!, gam[b]![k]![c]!))
          const iProd: C64 = { re: -prod.im, im: prod.re }
          acc = c64Add(acc, c64Scale(iProd, gs[r]! * gs[c]!))
        }
      }
      maxCond = Math.max(maxCond, c64Abs(acc))
    }
  }
  return { e0, gap1f: oddMin - e0, max28BilinearCondensate: maxCond }
}
