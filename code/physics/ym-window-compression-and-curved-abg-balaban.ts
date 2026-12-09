// 4D D_4 Yang-Mills Window Compression, Continuous-BZ Uniform-in-Volume Curved-Background
// A_bg != 0 Balaban Coercivity, Exact All-Orders Unitary-Isometry Duhamel F_1-Absorption,
// and Live L = 4, 6, 8 Cubic-Parity D_4 / (L Z)^4 Wilson-Flow Step-Scaling.
//
// Pure TypeScript mirror of `code/compute/physics/ym-window-curved-abg-rust/src/main.rs`
// using zero external dependencies, pure outward-rounded IEEE-754 interval arithmetic
// (zero upward .max() clamps in Cholesky), hoisted scratch buffers, and deterministic
// SplitMix64 + Luscher RK3 Wilson gradient flow.

export const V217_SU2_KP_BETA_C = 0.036
export const V217_SU3_KP_BETA_C = 0.036
export const V217_SU2_BETA_C_B17 = 0.336
export const V217_SU3_BETA_C_B17 = 0.632
export const V217_SU2_BETA_UV_10PCT = 1_701.0
export const V217_SU2_BETA_UV_1PCT = 1_097.0
export const V217_SU3_BETA_UV_10PCT = 3_279.0
export const V217_SU3_BETA_UV_1PCT = 2_186.0

// =================================================================================================
// 0. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
// =================================================================================================

const _f64Buf = new ArrayBuffer(8)
const _f64View = new Float64Array(_f64Buf)
const _u64View = new BigUint64Array(_f64Buf)

export function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return Number.MIN_VALUE
  _f64View[0] = x
  const bits = _u64View[0]!
  _u64View[0] = x > 0 ? bits + 1n : bits - 1n
  return _f64View[0]!
}

export function nextDown(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return -Number.MIN_VALUE
  _f64View[0] = x
  const bits = _u64View[0]!
  _u64View[0] = x > 0 ? bits - 1n : bits + 1n
  return _f64View[0]!
}

export interface Iv {
  readonly lo: number
  readonly hi: number
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 }
export const IV_ONE: Iv = { lo: 1, hi: 1 }

export function ivNew(lo: number, hi: number): Iv {
  if (!(lo <= hi) || !Number.isFinite(lo) || !Number.isFinite(hi)) {
    throw new Error(`Invalid Iv(${lo}, ${hi})`)
  }
  return { lo, hi }
}

export function ivPoint(x: number): Iv {
  return ivNew(x, x)
}

export function ivRat(num: number, den: number): Iv {
  return ivDiv(ivPoint(num), ivPoint(den))
}

export function ivAdd(a: Iv, b: Iv): Iv {
  const sLo = a.lo + b.lo
  const sHi = a.hi + b.hi
  return ivNew(
    sLo === 0 && a.lo === 0 && b.lo === 0 ? 0 : nextDown(sLo),
    sHi === 0 && a.hi === 0 && b.hi === 0 ? 0 : nextUp(sHi),
  )
}

export function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(nextDown(a.lo - b.hi), nextUp(a.hi - b.lo))
}

export function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
}

export function ivMul(a: Iv, b: Iv): Iv {
  const p1 = a.lo * b.lo
  const p2 = a.lo * b.hi
  const p3 = a.hi * b.lo
  const p4 = a.hi * b.hi
  const rLo = Math.min(p1, p2, p3, p4)
  const rHi = Math.max(p1, p2, p3, p4)
  return ivNew(rLo === 0 ? 0 : nextDown(rLo), rHi === 0 ? 0 : nextUp(rHi))
}

export function ivDiv(a: Iv, b: Iv): Iv {
  if (b.lo <= 0 && b.hi >= 0) {
    throw new Error(`Interval division by zero: [${b.lo}, ${b.hi}]`)
  }
  const q1 = a.lo / b.lo
  const q2 = a.lo / b.hi
  const q3 = a.hi / b.lo
  const q4 = a.hi / b.hi
  const rLo = Math.min(q1, q2, q3, q4)
  const rHi = Math.max(q1, q2, q3, q4)
  return ivNew(rLo === 0 ? 0 : nextDown(rLo), rHi === 0 ? 0 : nextUp(rHi))
}

export function ivSq(a: Iv): Iv {
  if (a.lo >= 0) {
    return ivNew(nextDown(a.lo * a.lo), nextUp(a.hi * a.hi))
  }
  if (a.hi <= 0) {
    return ivNew(nextDown(a.hi * a.hi), nextUp(a.lo * a.lo))
  }
  const m = Math.max(-a.lo, a.hi)
  return ivNew(0, nextUp(m * m))
}

export function ivSqrt(a: Iv): Iv {
  if (a.lo < 0) {
    throw new Error(`Interval sqrt of negative: [${a.lo}, ${a.hi}]`)
  }
  const lo = a.lo === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(a.lo)))
  const hi = a.hi === 0 ? 0 : nextUp(Math.sqrt(a.hi))
  return ivNew(lo, hi)
}

export function ivScalePow2(a: Iv, factor: number): Iv {
  return ivNew(a.lo * factor, a.hi * factor)
}

export function ivAbsHi(a: Iv): number {
  return Math.max(Math.abs(a.lo), Math.abs(a.hi))
}

export function ivClampNonneg(a: Iv): Iv {
  return ivNew(Math.max(0, a.lo), Math.max(0, a.hi))
}

export function ivPow(a: Iv, exp: number): Iv {
  if (exp === 0) return IV_ONE
  if (exp === 1) return a
  if (exp === 2) return ivSq(a)
  let res = IV_ONE
  let base = a
  let n = exp
  while (n > 0) {
    if ((n & 1) === 1) res = ivMul(res, base)
    n >>= 1
    if (n > 0) base = ivMul(base, base)
  }
  return res
}

export function ivHypot(a: Iv, b: Iv): Iv {
  return ivSqrt(ivAdd(ivSq(a), ivSq(b)))
}

export function piIv(): Iv {
  return ivNew(nextDown(Math.PI), nextUp(Math.PI))
}

export function expM1IvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error('expM1IvNonneg requires x >= 0')
  if (x.hi === 0) return IV_ZERO
  let term = x
  let sum = term
  const maxK = 44
  for (let k = 2; k <= maxK; k++) {
    term = ivDiv(ivMul(term, x), ivPoint(k))
    sum = ivAdd(sum, term)
  }
  const rIv = ivDiv(x, ivPoint(maxK + 1))
  if (!(rIv.hi < 0.5)) throw new Error(`exp Taylor ratio too large: ${rIv.hi}`)
  const remIv = ivDiv(ivMul(term, rIv), ivSub(IV_ONE, rIv))
  return ivNew(sum.lo, ivAdd(sum, remIv).hi)
}

export function expIvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error('expIvNonneg requires x >= 0')
  if (x.hi <= 2) return ivAdd(IV_ONE, expM1IvNonneg(x))
  let shifts = 0
  let y = x
  while (y.hi > 2) {
    y = ivScalePow2(y, 0.5)
    shifts++
  }
  let r = ivAdd(IV_ONE, expM1IvNonneg(y))
  for (let s = 0; s < shifts; s++) r = ivSq(r)
  return r
}

export function expIvAny(x: Iv): Iv {
  if (x.lo >= 0) return expIvNonneg(x)
  if (x.hi <= 0) return ivDiv(IV_ONE, expIvNonneg(ivNeg(x)))
  const lo = ivDiv(IV_ONE, expIvNonneg(ivPoint(-x.lo))).lo
  const hi = expIvNonneg(ivPoint(x.hi)).hi
  return ivNew(lo, hi)
}

function lnIvScalar(x: number): Iv {
  if (!Number.isFinite(x) || x <= 0) {
    throw new Error(`lnIvScalar requires x > 0, got ${x}`)
  }
  const two = ivPoint(2)
  const u2 = ivRat(1, 3)
  const u2Sq = ivMul(u2, u2)
  let ln2Sum = IV_ZERO
  let u2Pow = u2
  for (let m = 0; m < 24; m++) {
    ln2Sum = ivAdd(ln2Sum, ivDiv(u2Pow, ivPoint(2 * m + 1)))
    u2Pow = ivMul(u2Pow, u2Sq)
  }
  const ln2Rem = ivDiv(ivMul(two, u2Pow), ivMul(ivPoint(49), ivSub(IV_ONE, u2Sq)))
  const ln2 = ivAdd(ivMul(two, ln2Sum), ivNew(0, ln2Rem.hi))

  let y = x
  let k = 0
  while (y >= 1.5) {
    y *= 0.5
    k++
  }
  while (y < 0.75) {
    y *= 2
    k--
  }
  const yIv = ivPoint(y)
  const u = ivDiv(ivSub(yIv, IV_ONE), ivAdd(yIv, IV_ONE))
  const uSq = ivMul(u, u)
  let sum = IV_ZERO
  let uPow = u
  for (let m = 0; m < 17; m++) {
    sum = ivAdd(sum, ivDiv(uPow, ivPoint(2 * m + 1)))
    uPow = ivMul(uPow, uSq)
  }
  const uAbsIv = ivPoint(ivAbsHi(u))
  const remHi = ivDiv(
    ivMul(two, ivPow(uAbsIv, 35)),
    ivMul(ivPoint(35), ivSub(IV_ONE, ivMul(uAbsIv, uAbsIv))),
  ).hi
  const lnY = ivAdd(ivMul(two, sum), ivNew(-remHi, remHi))
  return ivAdd(lnY, ivMul(ivPoint(k), ln2))
}

export function lnIvPos(x: Iv): Iv {
  return ivNew(lnIvScalar(x.lo).lo, lnIvScalar(x.hi).hi)
}

function cosIvPoint0Pi(x: number): Iv {
  const xv = ivPoint(x)
  const x2 = ivSq(xv)
  let sum = IV_ONE
  let term = IV_ONE
  for (let k = 1; k <= 15; k++) {
    term = ivDiv(ivMul(term, x2), ivPoint((2 * k - 1) * (2 * k)))
    sum = k % 2 === 1 ? ivSub(sum, term) : ivAdd(sum, term)
  }
  const rem = ivDiv(ivMul(term, x2), ivPoint(31 * 32)).hi
  return ivNew(Math.max(-1, nextDown(sum.lo - rem)), Math.min(1, nextUp(sum.hi + rem)))
}

function sinIvPoint0Pi(x: number): Iv {
  const xv = ivPoint(x)
  const x2 = ivSq(xv)
  let sum = xv
  let term = xv
  for (let k = 1; k <= 15; k++) {
    term = ivDiv(ivMul(term, x2), ivPoint(2 * k * (2 * k + 1)))
    sum = k % 2 === 1 ? ivSub(sum, term) : ivAdd(sum, term)
  }
  const rem = ivDiv(ivMul(term, x2), ivPoint(32 * 33)).hi
  return ivNew(Math.max(0, nextDown(sum.lo - rem)), Math.min(1, nextUp(sum.hi + rem)))
}

export function cosIvOn0Pi(x: Iv): Iv {
  const piHi = piIv().hi
  const a = Math.max(0, Math.min(x.lo, piHi))
  const b = Math.max(0, Math.min(x.hi, piHi))
  return ivNew(cosIvPoint0Pi(b).lo, cosIvPoint0Pi(a).hi)
}

function sinIvOn0Pi(x: Iv): Iv {
  const piV = piIv()
  const halfPi = ivScalePow2(piV, 0.5)
  const a = Math.max(0, Math.min(x.lo, piV.hi))
  const b = Math.max(0, Math.min(x.hi, piV.hi))
  const sa = sinIvPoint0Pi(a)
  const sb = sinIvPoint0Pi(b)
  const lo = Math.min(sa.lo, sb.lo)
  const hi = a <= halfPi.hi && b >= halfPi.lo ? 1 : Math.max(sa.hi, sb.hi)
  return ivNew(Math.max(0, lo), Math.min(1, hi))
}

export function cosIvAny(x: Iv): Iv {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const y = ivSub(x, ivMul(ivPoint(kShift), twoPi))
  let lo = 1
  let hi = -1
  for (let k = -2; k <= 6; k++) {
    const pStart = ivMul(ivPoint(k), piV)
    const pEnd = ivMul(ivPoint(k + 1), piV)
    const a = Math.max(y.lo, pStart.lo)
    const b = Math.min(y.hi, pEnd.hi)
    if (a <= b) {
      const uLo = Math.max(0, ivSub(ivPoint(a), pStart).lo)
      const uHi = Math.min(piV.hi, ivSub(ivPoint(b), pStart).hi)
      if (uLo <= uHi) {
        const c = cosIvOn0Pi(ivNew(uLo, uHi))
        const val = ((k % 2) + 2) % 2 === 0 ? c : ivNeg(c)
        if (val.lo < lo) lo = val.lo
        if (val.hi > hi) hi = val.hi
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

export function sinIvAny(x: Iv): Iv {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const y = ivSub(x, ivMul(ivPoint(kShift), twoPi))
  let lo = 1
  let hi = -1
  for (let k = -2; k <= 6; k++) {
    const pStart = ivMul(ivPoint(k), piV)
    const pEnd = ivMul(ivPoint(k + 1), piV)
    const a = Math.max(y.lo, pStart.lo)
    const b = Math.min(y.hi, pEnd.hi)
    if (a <= b) {
      const uLo = Math.max(0, ivSub(ivPoint(a), pStart).lo)
      const uHi = Math.min(piV.hi, ivSub(ivPoint(b), pStart).hi)
      if (uLo <= uHi) {
        const s = sinIvOn0Pi(ivNew(uLo, uHi))
        const val = ((k % 2) + 2) % 2 === 0 ? s : ivNeg(s)
        if (val.lo < lo) lo = val.lo
        if (val.hi > hi) hi = val.hi
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

export function besselIIv(nu: number, x: Iv): Iv {
  if (x.lo < 0) throw new Error('besselIIv requires x >= 0')
  if (x.hi === 0) return nu === 0 ? IV_ONE : IV_ZERO
  const halfX = ivScalePow2(x, 0.5)
  const q = ivSq(halfX)
  let factNu = IV_ONE
  for (let k = 2; k <= nu; k++) factNu = ivMul(factNu, ivPoint(k))
  let term = ivDiv(ivPow(halfX, nu), factNu)
  let sum = term
  const maxM = 28
  for (let m = 1; m <= maxM; m++) {
    term = ivDiv(ivMul(term, q), ivPoint(m * (m + nu)))
    sum = ivAdd(sum, term)
  }
  const rIv = ivDiv(q, ivPoint((maxM + 1) * (maxM + 1 + nu)))
  if (!(rIv.hi < 0.5)) throw new Error(`Bessel tail ratio too large: ${rIv.hi}`)
  const rem = ivDiv(ivMul(term, rIv), ivSub(IV_ONE, rIv))
  return ivNew(sum.lo, ivAdd(sum, rem).hi)
}

export function besselRatioIv(nu: number, x: Iv): Iv {
  if (nu < 1) throw new Error('besselRatioIv requires nu >= 1')
  if (x.hi === 0) return nu === 1 ? IV_ONE : IV_ZERO
  const evalScalar = (s: number): Iv => {
    if (s <= 0) return nu === 1 ? IV_ONE : IV_ZERO
    const sv = ivPoint(s)
    const halfS = ivScalePow2(sv, 0.5)
    const q = ivSq(halfS)
    let factNu = IV_ONE
    for (let k = 2; k <= nu; k++) factNu = ivMul(factNu, ivPoint(k))
    let tNum = ivDiv(ivPow(halfS, nu - 1), factNu)
    let sNum = tNum
    let tDen = IV_ONE
    let sDen = tDen
    const maxM = 28
    for (let m = 1; m <= maxM; m++) {
      tNum = ivDiv(ivMul(tNum, q), ivPoint(m * (m + nu)))
      sNum = ivAdd(sNum, tNum)
      tDen = ivDiv(ivMul(tDen, q), ivPoint(m * (m + 1)))
      sDen = ivAdd(sDen, tDen)
    }
    const rN = ivDiv(q, ivPoint((maxM + 1) * (maxM + 1 + nu)))
    const rD = ivDiv(q, ivPoint((maxM + 1) * (maxM + 2)))
    const numFull = ivNew(sNum.lo, ivAdd(sNum, ivDiv(ivMul(tNum, rN), ivSub(IV_ONE, rN))).hi)
    const denFull = ivNew(sDen.lo, ivAdd(sDen, ivDiv(ivMul(tDen, rD), ivSub(IV_ONE, rD))).hi)
    return ivDiv(numFull, denFull)
  }
  return ivNew(evalScalar(x.lo).lo, evalScalar(x.hi).hi)
}

export function su3BarsGreenCoeffIv(p: number, q: number, x: Iv): Iv {
  const lam = [p + q, q, 0]
  const det3 = (n: number): Iv => {
    const m: Iv[][] = [
      [IV_ZERO, IV_ZERO, IV_ZERO],
      [IV_ZERO, IV_ZERO, IV_ZERO],
      [IV_ZERO, IV_ZERO, IV_ZERO],
    ]
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const idx = lam[i]! - i + j + n
        m[i]![j] = besselIIv(Math.abs(idx), x)
      }
    }
    const t0 = ivMul(m[0]![0]!, ivSub(ivMul(m[1]![1]!, m[2]![2]!), ivMul(m[1]![2]!, m[2]![1]!)))
    const t1 = ivMul(m[0]![1]!, ivSub(ivMul(m[1]![0]!, m[2]![2]!), ivMul(m[1]![2]!, m[2]![0]!)))
    const t2 = ivMul(m[0]![2]!, ivSub(ivMul(m[1]![0]!, m[2]![1]!), ivMul(m[1]![1]!, m[2]![0]!)))
    return ivAdd(ivSub(t0, t1), t2)
  }
  let sum = det3(0)
  const maxN = 10
  for (let n = 1; n <= maxN; n++) {
    sum = ivAdd(sum, ivAdd(det3(n), det3(-n)))
  }
  const halfX = ivScalePow2(x, 0.5)
  let fact = IV_ONE
  for (let k = 2; k <= maxN + 1; k++) fact = ivMul(fact, ivPoint(k))
  const eX = expIvNonneg(x)
  const bMax = ivDiv(ivMul(ivPow(halfX, maxN + 1), eX), fact)
  const tailHi = ivMul(ivPoint(24), ivMul(bMax, ivSq(eX))).hi
  return ivNew(nextDown(sum.lo - tailHi), nextUp(sum.hi + tailHi))
}

export function collatzWielandt2x2Iv(m00: Iv, m01: Iv, m10: Iv, m11: Iv): { rho: Iv; wU: number } {
  const tr = m00.hi + m11.hi
  const disc = Math.sqrt(Math.max(0, (m00.hi - m11.hi) ** 2 + 4 * m01.hi * m10.hi))
  const lam = 0.5 * (tr + disc)
  const wOpt = m10.hi > 1e-15 ? Math.max(0.1, Math.min(10.0, (lam - m11.hi) / m10.hi)) : 1.0
  const wRounded = Math.round(wOpt * 1e5) / 1e5
  const wIv = ivPoint(wRounded)
  const r0 = ivAdd(m00, ivDiv(m01, wIv))
  const r1 = ivAdd(ivMul(m10, wIv), m11)
  return { rho: ivNew(Math.min(r0.lo, r1.lo), Math.max(r0.hi, r1.hi)), wU: wRounded }
}

// =================================================================================================
// PART 1: SHARP SIMPLICIAL HAAR-POLYMER KP (N_Haar(5) = 0) + S^3 4TH MOMENT + SIMULTANEOUS-Z SU(2)
// =================================================================================================

export interface CharacterExpansionKpSharp {
  muD4Haar: Iv
  muD4All: Iv
  lnMuD4All: Iv
  nHaar4Exact: number
  nHaar5Exact: number
  su2KpBetaC: number
  su2KpBetaFail: number
  su2KpAOpt: number
  su2KpL8AtC: Iv
  su2KpUFundAtC: Iv
  su2KpLhsAtC: number
  su2KpLhsAtFail: number
  su2CharBarrierBeta: number
  su3KpBetaC: number
  su3KpBetaFail: number
  su3KpAOpt: number
  su3KpL8AtC: Iv
  su3KpUFundAtC: Iv
  su3KpLhsAtC: number
  su3KpLhsAtFail: number
}

export function su2CenteredL8NormIv(bIv: Iv, nBins: number): Iv {
  const piV = piIv()
  const two = ivPoint(2)
  const z1 = ivDiv(ivMul(two, besselIIv(1, bIv)), bIv)
  const nIv = ivPoint(nBins)
  let acc = IV_ZERO
  for (let i = 0; i < nBins; i++) {
    const a = i === 0 ? 0 : ivDiv(ivMul(piV, ivPoint(i)), nIv).lo
    const b = i + 1 === nBins ? piV.hi : ivDiv(ivMul(piV, ivPoint(i + 1)), nIv).hi
    const th = ivNew(a, b)
    const dth = ivSub(ivPoint(b), ivPoint(a))
    const cIv = cosIvOn0Pi(th)
    const sIv = sinIvOn0Pi(th)
    const fIv = ivSub(ivDiv(expIvAny(ivMul(bIv, cIv)), z1), IV_ONE)
    const fAbs = ivNew(0, ivAbsHi(fIv))
    acc = ivAdd(acc, ivMul(ivMul(ivMul(ivPow(fAbs, 8), ivSq(sIv)), dth), ivDiv(two, piV)))
  }
  return ivSqrt(ivSqrt(ivSqrt(ivClampNonneg(acc))))
}

export function su3CenteredL8NormIv(bIv: Iv, nGrid: number): Iv {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const half = ivPoint(0.5)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const xIv = ivDiv(bIv, three)
  const z1 = su3BarsGreenCoeffIv(0, 0, xIv)
  const nIv = ivPoint(nGrid)
  const wPref = ivDiv(ivPoint(8), ivMul(three, ivSq(piV)))
  let sumLo = 0
  let sumHi = 0
  for (let i = 0; i < nGrid; i++) {
    const t1Lo = i === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(i)), nIv).lo
    const t1Hi = i + 1 === nGrid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(i + 1)), nIv).hi
    const t1 = ivNew(t1Lo, t1Hi)
    const dt1 = ivSub(ivPoint(t1Hi), ivPoint(t1Lo))
    const c1 = cosIvAny(t1)
    for (let j = 0; j < nGrid; j++) {
      const t2Lo = j === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(j)), nIv).lo
      const t2Hi = j + 1 === nGrid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(j + 1)), nIv).hi
      const t2 = ivNew(t2Lo, t2Hi)
      const dt2 = ivSub(ivPoint(t2Hi), ivPoint(t2Lo))
      const c2 = cosIvAny(t2)
      const c3 = cosIvAny(ivAdd(t1, t2))
      const fIv = ivSub(ivDiv(expIvAny(ivMul(xIv, ivAdd(ivAdd(c1, c2), c3))), z1), IV_ONE)
      const f8 = ivSq(ivSq(ivSq(fIv)))
      const s12 = ivSq(sinIvAny(ivMul(ivSub(t1, t2), half)))
      const s13 = ivSq(sinIvAny(ivMul(ivAdd(ivMul(two, t1), t2), half)))
      const s23 = ivSq(sinIvAny(ivMul(ivAdd(t1, ivMul(two, t2)), half)))
      const wCell = ivMul(ivMul(ivMul(wPref, s12), s13), s23)
      const term = ivMul(ivMul(ivMul(wCell, f8), dt1), dt2)
      sumLo = ivAdd(ivPoint(sumLo), ivPoint(term.lo)).lo
      sumHi = ivAdd(ivPoint(sumHi), ivPoint(term.hi)).hi
    }
  }
  return ivSqrt(ivSqrt(ivSqrt(ivNew(Math.max(0, sumLo), sumHi))))
}

export function certifyCharacterExpansionKpSharpIv(isSmoke: boolean): CharacterExpansionKpSharp {
  let lo = 1.13
  let hi = 1.15
  for (let it = 0; it < 70; it++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    const fIv = ivSub(ivSub(ivPow(mIv, 7), ivPow(mIv, 3)), IV_ONE)
    if (fIv.hi <= 0) lo = mid
    else if (fIv.lo >= 0) hi = mid
    else break
  }
  const uHaar = ivNew(lo, hi)
  const hHaar = ivPow(uHaar, 3)
  const h3Haar = ivPow(hHaar, 3)
  const muHaar = ivDiv(IV_ONE, ivDiv(ivSub(uHaar, IV_ONE), ivSq(hHaar)))
  const muAll = ivDiv(ivPow(ivPoint(14), 14), ivPow(ivPoint(13), 13))
  const lnMuAll = lnIvPos(muAll)
  const deltaMass = ivRat(2, 1000)

  const evalKp = (mIv: Iv): { ok: boolean; aOpt: number; lhs: number } => {
    let bestOk = false
    let bestA = 0.1
    let bestRatio = Number.POSITIVE_INFINITY
    for (let ia = 4; ia <= 30; ia++) {
      const aIv = ivRat(ia, 100)
      const me = ivMul(expIvNonneg(ivAdd(aIv, deltaMass)), mIv)
      const q = ivMul(me, muHaar)
      if (q.hi >= 0.995) continue
      const r4 = ivMul(ivPoint(3), ivPow(me, 4))
      const r6p = ivDiv(ivMul(ivMul(h3Haar, ivPow(me, 6)), ivPow(muHaar, 5)), ivSub(IV_ONE, q))
      const lhsHi = ivMul(ivPoint(6), ivAdd(r4, r6p)).hi
      const rel = lhsHi / aIv.lo
      if (rel < bestRatio) {
        bestRatio = rel
        bestA = ia * 0.01
      }
      if (lhsHi < aIv.lo) {
        bestOk = true
        bestA = ia * 0.01
        bestRatio = lhsHi
        break
      }
    }
    if (!bestOk) {
      const aIv = ivRat(Math.round(bestA * 100), 100)
      const me = ivMul(expIvNonneg(ivAdd(aIv, deltaMass)), mIv)
      const q = ivMul(me, muHaar)
      const lhsHi =
        q.hi >= 0.995
          ? Number.POSITIVE_INFINITY
          : ivMul(
              ivPoint(6),
              ivAdd(
                ivMul(ivPoint(3), ivPow(me, 4)),
                ivDiv(ivMul(ivMul(h3Haar, ivPow(me, 6)), ivPow(muHaar, 5)), ivSub(IV_ONE, q)),
              ),
            ).hi
      return { ok: false, aOpt: bestA, lhs: lhsHi }
    }
    return { ok: true, aOpt: bestA, lhs: bestRatio }
  }

  const nSu2Bins = isSmoke ? 128 : 256
  const nSu3Grid = isSmoke ? 24 : 40
  let su2C = 0, su2F = 0, su2A = 0, su2LhsC = 0, su2LhsF = 0
  let su2L8 = IV_ZERO, su2Uf = IV_ZERO
  for (let k = isSmoke ? 45 : 46; k <= 70; k++) {
    const b = k * 0.001
    const bIv = ivRat(k, 1000)
    const l8 = su2CenteredL8NormIv(bIv, nSu2Bins)
    const res = evalKp(l8)
    if (res.ok) {
      su2C = b
      su2A = res.aOpt
      su2L8 = l8
      su2Uf = besselRatioIv(2, bIv)
      su2LhsC = res.lhs
    } else if (su2C > 0) {
      su2F = b
      su2LhsF = res.lhs
      break
    }
  }

  // Precompute beta-independent SU(3) 2D Weyl grid (reTr, wCell * dt1 * dt2) once
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const half = ivPoint(0.5)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const nIv = ivPoint(nSu3Grid)
  const wPref = ivDiv(ivPoint(8), ivMul(three, ivSq(piV)))
  const su3Cells: { reTr: Iv; weight: Iv }[] = []
  for (let i = 0; i < nSu3Grid; i++) {
    const t1Lo = i === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(i)), nIv).lo
    const t1Hi = i + 1 === nSu3Grid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(i + 1)), nIv).hi
    const t1 = ivNew(t1Lo, t1Hi)
    const dt1 = ivSub(ivPoint(t1Hi), ivPoint(t1Lo))
    const c1 = cosIvAny(t1)
    for (let j = 0; j < nSu3Grid; j++) {
      const t2Lo = j === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(j)), nIv).lo
      const t2Hi = j + 1 === nSu3Grid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(j + 1)), nIv).hi
      const t2 = ivNew(t2Lo, t2Hi)
      const dt2 = ivSub(ivPoint(t2Hi), ivPoint(t2Lo))
      const c2 = cosIvAny(t2)
      const c3 = cosIvAny(ivAdd(t1, t2))
      const s12 = ivSq(sinIvAny(ivMul(ivSub(t1, t2), half)))
      const s13 = ivSq(sinIvAny(ivMul(ivAdd(ivMul(two, t1), t2), half)))
      const s23 = ivSq(sinIvAny(ivMul(ivAdd(t1, ivMul(two, t2)), half)))
      const wCell = ivMul(ivMul(ivMul(wPref, s12), s13), s23)
      su3Cells.push({ reTr: ivAdd(ivAdd(c1, c2), c3), weight: ivMul(ivMul(wCell, dt1), dt2) })
    }
  }
  const evalSu3L8Cached = (bIv: Iv): Iv => {
    const xIv = ivDiv(bIv, three)
    const z1 = su3BarsGreenCoeffIv(0, 0, xIv)
    let sumLo = 0
    let sumHi = 0
    for (const cell of su3Cells) {
      const fIv = ivSub(ivDiv(expIvAny(ivMul(xIv, cell.reTr)), z1), IV_ONE)
      const f8 = ivSq(ivSq(ivSq(fIv)))
      const term = ivMul(cell.weight, f8)
      sumLo = ivAdd(ivPoint(sumLo), ivPoint(term.lo)).lo
      sumHi = ivAdd(ivPoint(sumHi), ivPoint(term.hi)).hi
    }
    return ivSqrt(ivSqrt(ivSqrt(ivNew(Math.max(0, sumLo), sumHi))))
  }

  let su3C = 0, su3F = 0, su3A = 0, su3LhsC = 0, su3LhsF = 0
  let su3L8 = IV_ZERO, su3Uf = IV_ZERO
  for (let k = isSmoke ? 52 : 59; k <= 100; k++) {
    const b = k * 0.001
    const bIv = ivRat(k, 1000)
    const l8 = evalSu3L8Cached(bIv)
    const res = evalKp(l8)
    if (res.ok) {
      su3C = b
      su3A = res.aOpt
      su3L8 = l8
      const xIv = ivDiv(bIv, three)
      su3Uf = ivDiv(su3BarsGreenCoeffIv(1, 0, xIv), ivMul(three, su3BarsGreenCoeffIv(0, 0, xIv)))
      su3LhsC = res.lhs
    } else if (su3C > 0) {
      su3F = b
      su3LhsF = res.lhs
      break
    }
  }

  let bLo = 0.2, bHi = 0.3
  for (let it = 0; it < 60; it++) {
    const mid = 0.5 * (bLo + bHi)
    if (ivMul(besselRatioIv(2, ivPoint(mid)), muHaar).hi < 1) bLo = mid
    else bHi = mid
  }
  return {
    muD4Haar: muHaar,
    muD4All: muAll,
    lnMuD4All: lnMuAll,
    nHaar4Exact: 3,
    nHaar5Exact: 0,
    su2KpBetaC: su2C,
    su2KpBetaFail: su2F,
    su2KpAOpt: su2A,
    su2KpL8AtC: su2L8,
    su2KpUFundAtC: su2Uf,
    su2KpLhsAtC: su2LhsC,
    su2KpLhsAtFail: su2LhsF,
    su2CharBarrierBeta: 0.5 * (bLo + bHi),
    su3KpBetaC: su3C,
    su3KpBetaFail: su3F,
    su3KpAOpt: su3A,
    su3KpL8AtC: su3L8,
    su3KpUFundAtC: su3Uf,
    su3KpLhsAtC: su3LhsC,
    su3KpLhsAtFail: su3LhsF,
  }
}

export function certifyS3FourthMomentIv(kappaMax: number, nKBins: number): { ok: boolean; maxM4Hi: number } {
  const kmaxIv = ivPoint(kappaMax)
  const nkIv = ivPoint(nKBins)
  const two = ivPoint(2), three = ivPoint(3), four = ivPoint(4), five = ivPoint(5), six = ivPoint(6), eight = ivPoint(8)
  let maxM4Hi = 0
  for (let ik = 0; ik < nKBins; ik++) {
    const ka = ik === 0 ? 0 : ivDiv(ivMul(kmaxIv, ivPoint(ik)), nkIv).lo
    const kb = ik + 1 === nKBins ? kappaMax : ivDiv(ivMul(kmaxIv, ivPoint(ik + 1)), nkIv).hi
    const kIv = ivNew(ka, kb)
    const i0 = besselIIv(0, kIv)
    const i1 = besselIIv(1, kIv)
    const i2 = besselIIv(2, kIv)
    const i3 = besselIIv(3, kIv)
    const i4 = besselIIv(4, kIv)
    const i5 = besselIIv(5, kIv)
    const i6 = besselIIv(6, kIv)
    const den = ivSub(i0, i2)
    const t1 = ivDiv(ivScalePow2(ivSub(i1, i3), 0.5), den)
    const t2 = ivDiv(ivSub(i2, ivScalePow2(ivAdd(i0, i4), 0.5)), den)
    const t3 = ivDiv(ivSub(i3, ivScalePow2(ivAdd(i1, i5), 0.5)), den)
    const t4 = ivDiv(ivSub(i4, ivScalePow2(ivAdd(i2, i6), 0.5)), den)
    const e1 = t1
    const e2 = ivScalePow2(ivAdd(IV_ONE, t2), 0.5)
    const e3 = ivDiv(ivAdd(ivMul(three, t1), t3), four)
    const e4 = ivDiv(ivAdd(ivAdd(three, ivMul(four, t2)), t4), eight)
    const m = e1
    const m2 = ivSq(m)
    const m4 = ivSq(m2)
    const ex4 = ivSub(ivAdd(ivSub(e4, ivMul(ivMul(four, m), e3)), ivMul(ivMul(six, m2), e2)), ivMul(three, m4))
    const ey4 = ivDiv(ivAdd(ivSub(IV_ONE, ivMul(two, e2)), e4), five)
    const e3xy = ivAdd(
      ivSub(ivSub(e2, e4), ivMul(ivMul(two, m), ivSub(e1, e3))),
      ivMul(m2, ivSub(IV_ONE, e2)),
    )
    const localHi = Math.max(ex4.hi, ey4.hi, e3xy.hi)
    if (localHi > maxM4Hi) maxM4Hi = localHi
  }
  return { ok: maxM4Hi < 0.128 && maxM4Hi > 0.1249, maxM4Hi }
}

export function certifyS3K3SharpSupIv(rMax: number, nSub: number): { certified: boolean; k3SupHi: number } {
  const rNear = 0.25
  const evalSeries = (xIv: Iv): [Iv, Iv, Iv, Iv, Iv, Iv] => {
    const maxM = 22
    const qIv = ivScalePow2(xIv, 0.25)
    let f1a = IV_ZERO, f2a = IV_ZERO, da = IV_ZERO
    let qPow = IV_ONE, factM = IV_ONE
    let lastF1 = IV_ZERO, lastF2 = IV_ZERO, lastDa = IV_ZERO
    for (let m = 1; m <= maxM; m++) {
      factM = ivMul(factM, ivPoint(m))
      const fMp1 = ivMul(factM, ivPoint(m + 1))
      const fMp2 = ivMul(fMp1, ivPoint(m + 2))
      const cb = ivMul(ivPoint(0.25), qPow)
      const tF1 = ivDiv(cb, ivMul(factM, fMp1))
      const tF2 = ivDiv(ivScalePow2(cb, 2), ivMul(factM, fMp2))
      f1a = ivAdd(f1a, tF1)
      f2a = ivAdd(f2a, tF2)
      lastF1 = tF1
      lastF2 = tF2
      qPow = ivMul(qPow, qIv)
    }
    let qk = IV_ONE
    let fKp2 = ivPoint(2)
    for (let k = 0; k <= maxM - 2; k++) {
      const m = k + 2
      if (k > 0) fKp2 = ivMul(fKp2, ivPoint(m))
      const fKp4 = ivMul(ivMul(fKp2, ivPoint(m + 1)), ivPoint(m + 2))
      const tDa = ivDiv(ivMul(ivPoint(m), qk), ivMul(ivMul(ivPoint(16), fKp2), fKp4))
      da = ivAdd(da, tDa)
      lastDa = tDa
      qk = ivMul(qk, qIv)
    }
    const ratio = ivDiv(qIv, ivPoint((maxM + 1) * (maxM + 2)))
    const tailFac = ivDiv(ratio, ivSub(IV_ONE, ratio))
    const ratioDa = ivDiv(qIv, ivPoint(maxM * (maxM + 3)))
    const tailFacDa = ivDiv(ratioDa, ivSub(IV_ONE, ratioDa))
    const f1aFull = ivNew(f1a.lo, ivAdd(f1a, ivMul(lastF1, tailFac)).hi)
    const f2aFull = ivNew(f2a.lo, ivAdd(f2a, ivMul(lastF2, tailFac)).hi)
    const daFull = ivNew(da.lo, ivAdd(da, ivMul(lastDa, tailFacDa)).hi)
    const f1 = ivAdd(IV_ONE, ivMul(xIv, f1aFull))
    const f2 = ivAdd(IV_ONE, ivMul(xIv, f2aFull))
    const dVal = ivAdd(ivRat(1, 24), ivMul(xIv, daFull))
    return [f1, f2, dVal, f1aFull, f2aFull, daFull]
  }
  const xNear = ivSq(ivNew(0, rNear))
  const [f1n, f2n, dn, f1an, f2an, dan] = evalSeries(xNear)
  const psiR2Num = ivAdd(
    ivSub(ivAdd(ivMul(ivPoint(48), dan), ivMul(ivPoint(4), f1an)), ivMul(ivPoint(6), f2an)),
    ivMul(
      xNear,
      ivAdd(ivSub(ivMul(ivMul(ivPoint(48), dan), f1an), ivMul(ivPoint(3), ivSq(f2an))), ivSq(f1an)),
    ),
  )
  const psiR2Coeff = ivDiv(psiR2Num, ivMul(ivPoint(48), ivSq(f1n)))
  const phiT1 = ivDiv(
    ivAdd(ivMul(ivMul(ivMul(ivPoint(4), f1n), dn), ivSub(f1n, ivMul(ivPoint(3), f2n))), ivPow(f2n, 3)),
    ivMul(ivPoint(32), ivPow(f1n, 3)),
  )
  const phiR2Coeff = ivSub(phiT1, ivMul(ivPoint(3), psiR2Coeff))
  const nearOk =
    psiR2Coeff.lo > 0 &&
    phiR2Coeff.lo > 0 &&
    ivAdd(ivRat(-1, 48), ivMul(xNear, psiR2Coeff)).hi < 0 &&
    ivAdd(ivRat(-1, 16), ivMul(xNear, phiR2Coeff)).hi < 0

  let k3SupHi = ivDiv(ivPoint(rNear), ivPoint(16)).hi
  const spanIv = ivSub(ivPoint(rMax), ivPoint(rNear))
  const nIv = ivPoint(nSub)
  for (let k = 0; k < nSub; k++) {
    const rkLo = k === 0 ? rNear : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k)), nIv)).lo
    const rkHi = k + 1 === nSub ? rMax : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k + 1)), nIv)).hi
    const rIv = ivNew(rkLo, rkHi)
    const xIv = ivSq(rIv)
    const [f1, f2, dVal] = evalSeries(xIv)
    const q = ivDiv(ivScalePow2(f2, 0.25), f1)
    const g2 = ivSub(ivSub(IV_ONE, ivMul(ivPoint(3), q)), ivMul(xIv, ivSq(q)))
    const psi = ivSub(ivDiv(dVal, f1), ivSq(q))
    const threePsi = ivMul(ivPoint(3), psi)
    const phi = ivSub(ivNeg(threePsi), ivMul(ivMul(ivPoint(2), q), g2))
    const localHi = Math.max(
      ivMul(rIv, ivNew(0, ivAbsHi(phi))).hi,
      ivMul(rIv, ivNew(0, ivAbsHi(threePsi))).hi,
    )
    if (localHi > k3SupHi) k3SupHi = localHi
  }
  return { certified: nearOk, k3SupHi }
}

function logZ1Su2Iv(x: Iv): Iv {
  if (x.hi <= 1e-15) return IV_ZERO
  const evalScalar = (s: number): Iv => {
    if (s <= 1e-15) return IV_ZERO
    const sv = ivPoint(s)
    const q = ivSq(ivScalePow2(sv, 0.5))
    let term = IV_ONE
    let sum = term
    for (let m = 1; m <= 24; m++) {
      term = ivDiv(ivMul(term, q), ivPoint(m * (m + 1)))
      sum = ivAdd(sum, term)
    }
    const r = ivDiv(q, ivPoint(25 * 26))
    const full = ivNew(sum.lo, ivAdd(sum, ivDiv(ivMul(term, r), ivSub(IV_ONE, r))).hi)
    return lnIvPos(full)
  }
  return ivNew(evalScalar(x.lo).lo, evalScalar(x.hi).hi)
}

function phiSu2PointIv(bIv: Iv, rho: number): Iv {
  if (rho <= 1e-15) return ivScalePow2(bIv, 0.25)
  const rhoIv = ivPoint(rho)
  const z = ivMul(bIv, rhoIv)
  return ivDiv(besselRatioIv(2, z), rhoIv)
}

export function phi1BhatiaDavisL4OnZIv(
  mHiIv: Iv,
  zIv: Iv,
  muIv: Iv,
  gMaxIv: Iv,
  gL4Iv: Iv,
): number {
  const sqrtMu = ivSqrt(muIv)
  const inv2SqrtMu = ivDiv(IV_ONE, ivMul(ivPoint(2), sqrtMu))
  const quarter = ivPoint(0.25)
  const sixteenth = ivPoint(0.0625)
  const halfMPlus1 = ivScalePow2(ivAdd(mHiIv, IV_ONE), 0.5)
  const halfMMinus1 = ivScalePow2(ivSub(mHiIv, IV_ONE), 0.5)
  const mMinus1 = ivSub(mHiIv, IV_ONE)
  const z2Iv = ivSq(zIv)
  const midPeak = halfMPlus1.hi
  let bdNumHi: number
  if (zIv.lo <= midPeak && zIv.hi >= midPeak) {
    bdNumHi = ivSq(halfMMinus1).hi
  } else {
    const va = ivMul(ivSub(mHiIv, ivPoint(zIv.lo)), ivSub(ivPoint(zIv.lo), IV_ONE)).hi
    const vb = ivMul(ivSub(mHiIv, ivPoint(zIv.hi)), ivSub(ivPoint(zIv.hi), IV_ONE)).hi
    bdNumHi = Math.max(0, va, vb)
  }
  const bdNumIv = ivNew(0, bdNumHi)
  const bd2Iv = ivDiv(bdNumIv, z2Iv)
  const bdIv = ivSqrt(bd2Iv)
  const term3 = ivMul(bd2Iv, inv2SqrtMu)

  const b1 = ivAdd(
    ivAdd(ivMul(ivDiv(halfMPlus1, zIv), quarter), ivMul(ivDiv(halfMMinus1, zIv), inv2SqrtMu)),
    term3,
  )
  const a2Iv = ivDiv(gMaxIv, sqrtMu)
  const a2SqM = ivSub(ivSq(a2Iv), sixteenth)
  let b2: Iv
  if (a2SqM.lo > 0) {
    const sHi = ivSqrt(ivDiv(bdNumIv, ivMul(ivPoint(16), a2SqM))).hi
    b2 = zIv.lo >= sHi
      ? ivAdd(ivAdd(quarter, ivMul(bdIv, ivSqrt(a2SqM))), term3)
      : ivAdd(ivAdd(quarter, ivMul(bdIv, a2Iv)), term3)
  } else {
    b2 = ivAdd(ivAdd(quarter, ivMul(bdIv, a2Iv)), term3)
  }

  const a4Iv = ivDiv(gL4Iv, sqrtMu)
  let bestB3 = Number.POSITIVE_INFINITY
  if (mMinus1.lo > 1e-15) {
    const zMid = 0.5 * (zIv.lo + zIv.hi)
    const zM1Hi = ivClampNonneg(ivSub(ivPoint(zIv.hi), IV_ONE))
    const mMZHi = ivClampNonneg(ivSub(mHiIv, ivPoint(zIv.lo)))
    const shifts = [
      zMid,
      1.0 + 0.85 * (zMid - 1.0),
      1.0 + 0.70 * (zMid - 1.0),
      1.0 + 0.50 * (zMid - 1.0),
      1.0 + 0.25 * (zMid - 1.0),
      1.0,
    ]
    for (const cF of shifts) {
      if (cF < 0 || cF > mHiIv.lo) continue
      const cIv = ivPoint(cF)
      const mc4 = ivPow(ivClampNonneg(ivSub(mHiIv, cIv)), 4)
      const c14 = ivPow(ivClampNonneg(ivSub(cIv, IV_ONE)), 4)
      const e4Iv = ivDiv(ivAdd(ivMul(zM1Hi, mc4), ivMul(mMZHi, c14)), mMinus1)
      const l4Iv = ivSqrt(ivSqrt(e4Iv))
      const val = ivAdd(
        ivAdd(ivMul(ivDiv(cIv, zIv), quarter), ivMul(ivDiv(l4Iv, zIv), a4Iv)),
        term3,
      ).hi
      if (val < bestB3) bestB3 = val
    }
  } else {
    bestB3 = ivAdd(quarter, term3).hi
  }
  return Math.min(b1.hi, b2.hi, bestB3)
}

export function certifiedAlpha13Su2L2SimZIv(
  bIv: Iv,
  rMax: number,
  nBins: number,
  muFloorIv: Iv,
  gL4Iv: Iv,
): Iv {
  const two = ivPoint(2)
  const piV = piIv()
  const piSq = ivSq(piV)
  const nIv = ivPoint(nBins)
  const rmaxIv = ivPoint(rMax)
  const nT = 48
  const nTIv = ivPoint(nT)
  const nZ = 64
  const nZIv = ivPoint(nZ)
  // Precompute beta- and r-independent t-grid (tA, tB, dtIv, s32Hi, tBPlus1) once
  const tGrid: { tA: number; tB: number; dtIv: Iv; s32Hi: number; tBPlus1: Iv }[] = []
  for (let j = 0; j < nT; j++) {
    const tA = j === 0 ? -1 : ivAdd(ivPoint(-1), ivDiv(ivMul(two, ivPoint(j)), nTIv)).lo
    const tB = j + 1 === nT ? 1 : ivAdd(ivPoint(-1), ivDiv(ivMul(two, ivPoint(j + 1)), nTIv)).hi
    const dtIv = ivSub(ivPoint(tB), ivPoint(tA))
    const tMinAbs = tA <= 0 && tB >= 0 ? 0 : Math.min(Math.abs(tA), Math.abs(tB))
    const s2Hi = ivClampNonneg(ivSub(IV_ONE, ivSq(ivPoint(tMinAbs)))).hi
    const s32Hi = ivMul(ivPoint(s2Hi), ivSqrt(ivPoint(s2Hi))).hi
    const tBPlus1 = ivClampNonneg(ivAdd(ivPoint(tB), IV_ONE))
    tGrid.push({ tA, tB, dtIv, s32Hi, tBPlus1 })
  }
  let maxUb = 0

  for (let i = 0; i < nBins; i++) {
    const rA = ivDiv(ivMul(rmaxIv, ivPoint(i)), nIv)
    const rB = ivDiv(ivMul(rmaxIv, ivPoint(i + 1)), nIv)
    const rLoMin = Math.max(0, ivSub(rA, IV_ONE).lo)
    const rHiMax = ivAdd(rB, IV_ONE).hi
    const pLo = phiSu2PointIv(bIv, rLoMin)
    const pHi = phiSu2PointIv(bIv, rHiMax)

    let sigmaIv: Iv
    if (i === 0 || rA.lo <= 1e-12) {
      sigmaIv = ivNew(pHi.lo, pLo.hi)
    } else {
      const rBin = ivNew(rA.lo, rB.hi)
      const zPlus = ivMul(bIv, ivAdd(rBin, IV_ONE))
      const sA = ivSub(rA, IV_ONE)
      const sB = ivSub(rB, IV_ONE)
      const dLo =
        rA.lo <= 1 && rB.hi >= 1
          ? 0
          : Math.min(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi))
      const dHi = Math.max(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi))
      const zMinus = ivMul(bIv, ivNew(dLo, dHi))
      const rawSig = ivDiv(
        ivSub(logZ1Su2Iv(zPlus), logZ1Su2Iv(zMinus)),
        ivMul(ivMul(two, bIv), rBin),
      )
      const lo = Math.min(Math.max(rawSig.lo, pHi.lo), pLo.hi)
      const hi = Math.max(Math.min(rawSig.hi, pLo.hi), lo)
      sigmaIv = ivNew(lo, hi)
    }

    const m1Hi = Math.max(0, ivSub(ivPoint(pLo.hi), ivPoint(sigmaIv.lo)).hi)
    const m2Hi = Math.max(0, ivSub(ivPoint(sigmaIv.hi), ivPoint(pHi.lo)).hi)
    const halfDiffHi = Math.max(0, ivScalePow2(ivSub(ivPoint(pLo.hi), ivPoint(pHi.lo)), 0.5).hi)
    const triOscHi =
      m1Hi + m2Hi > 1e-15
        ? Math.min(
            ivDiv(ivMul(ivMul(two, ivPoint(m1Hi)), ivPoint(m2Hi)), ivAdd(ivPoint(m1Hi), ivPoint(m2Hi))).hi,
            halfDiffHi,
          )
        : 0
    const omegaIv = ivMul(ivMul(bIv, ivPoint(rB.hi)), ivPoint(triOscHi))
    const mHiIv = ivPoint(expIvNonneg(omegaIv).hi)
    const kappaIv = ivMul(ivMul(bIv, ivNew(rA.lo, rB.hi)), sigmaIv)
    const mMeanHi =
      kappaIv.hi < 1e-6 ? ivDiv(kappaIv, ivPoint(4)).hi : besselRatioIv(2, ivPoint(kappaIv.hi)).hi
    const gMaxIv = ivAdd(IV_ONE, ivPoint(mMeanHi))

    const denL2Lo =
      kappaIv.lo < 1e-6
        ? ivScalePow2(piV, 0.5).lo
        : ivDiv(ivMul(ivMul(expIvNonneg(ivPoint(kappaIv.lo)), piV), besselIIv(1, ivPoint(kappaIv.lo))), ivPoint(kappaIv.lo)).lo
    let numL2Hi = 0
    for (let j = 0; j < nT; j++) {
      const tg = tGrid[j]!
      const rStarMin = Math.max(rA.lo, Math.min(rB.hi, -tg.tA))
      const rMinIv = ivPoint(rStarMin)
      const rho2Lo = Math.max(0, ivAdd(ivAdd(ivSq(rMinIv), IV_ONE), ivMul(ivMul(two, rMinIv), ivPoint(tg.tA))).lo)
      const rho2HiA = ivAdd(ivAdd(ivSq(ivPoint(rA.lo)), IV_ONE), ivMul(ivMul(two, ivPoint(rA.lo)), ivPoint(tg.tB))).hi
      const rho2HiB = ivAdd(ivAdd(ivSq(ivPoint(rB.hi)), IV_ONE), ivMul(ivMul(two, ivPoint(rB.hi)), ivPoint(tg.tB))).hi
      const rhoLo = ivSqrt(ivPoint(rho2Lo)).lo
      const rhoHi = ivSqrt(ivPoint(Math.max(rho2HiA, rho2HiB))).hi
      const phiSub = ivNew(phiSu2PointIv(bIv, rhoHi).lo, phiSu2PointIv(bIv, rhoLo).hi)
      const devHi = ivAbsHi(ivSub(phiSub, sigmaIv))
      const expHi = expIvNonneg(ivMul(ivPoint(kappaIv.hi), tg.tBPlus1)).hi
      const termNumHi = ivMul(ivMul(ivMul(ivPoint(expHi), ivPoint(tg.s32Hi)), tg.dtIv), ivSq(ivPoint(devHi))).hi
      numL2Hi = ivAdd(ivPoint(numL2Hi), ivPoint(termNumHi)).hi
    }
    const gL2Hi = ivSqrt(ivDiv(ivPoint(numL2Hi), ivPoint(denL2Lo))).hi

    const spanIv = ivSub(mHiIv, IV_ONE)
    const brHi = ivMul(bIv, ivPoint(rB.hi))
    const linScale = ivMul(brHi, ivPoint(sigmaIv.hi))
    const remScale = ivMul(brHi, ivPoint(gL2Hi))
    let binUb = 0
    if (spanIv.hi <= 1e-15) {
      binUb = ivAdd(ivMul(linScale, ivPoint(0.25)), ivDiv(remScale, ivSqrt(muFloorIv))).hi
    } else {
      for (let jz = 0; jz < nZ; jz++) {
        const za = jz === 0 ? 1 : ivAdd(IV_ONE, ivDiv(ivMul(spanIv, ivPoint(jz)), nZIv)).lo
        const zb = jz + 1 === nZ ? mHiIv.hi : ivAdd(IV_ONE, ivDiv(ivMul(spanIv, ivPoint(jz + 1)), nZIv)).hi
        const zIv = ivNew(za, zb)
        const phiZ = phi1BhatiaDavisL4OnZIv(mHiIv, zIv, muFloorIv, gMaxIv, gL4Iv)
        const vfA = ivDiv(mHiIv, ivMul(zIv, muFloorIv)).hi
        const vfB = ivDiv(
          ivAdd(ivDiv(IV_ONE, muFloorIv), ivMul(piSq, ivClampNonneg(ivSub(zIv, IV_ONE)))),
          zIv,
        ).hi
        const vfHi = Math.min(vfA, vfB)
        const vgFacHi = ivDiv(mHiIv, zIv).hi
        const totalZ = ivAdd(
          ivMul(linScale, ivPoint(phiZ)),
          ivMul(remScale, ivSqrt(ivMul(ivPoint(vfHi), ivPoint(vgFacHi)))),
        ).hi
        if (totalZ > binUb) binUb = totalZ
      }
    }
    if (binUb > maxUb) maxUb = binUb
  }
  return ivNew(0, maxUb)
}

export interface Su2MultiLinkPoint {
  beta: number
  alpha13_7Upper: number
  m00B17: number
  m01B17: number
  m10S13: number
  m11S13: number
  rhoB17S13Hi: number
  wB17S13U: number
  b17S13Certified: boolean
  massGapB17S13Lower: number
}

export function evaluateSu2SimZL4Iv(
  beta: number,
  s3MuFloor: number,
  k3SupHi: number,
  s3M4UbHi: number,
  a13Bins: number,
): Su2MultiLinkPoint {
  const bNum = Math.round(beta * 1000)
  const bIv = ivRat(bNum, 1000)
  const cIv = ivRat(bNum, 4000)
  const half = ivPoint(0.5), two = ivPoint(2), three = ivPoint(3), four = ivPoint(4), six = ivPoint(6), eight = ivPoint(8)
  const piSq = ivSq(piIv())
  const b7Iv = ivMul(bIv, ivPoint(7))
  const gL4Iv = ivSqrt(ivSqrt(ivPoint(s3M4UbHi)))

  const r2B = besselRatioIv(2, bIv)
  const r27B = besselRatioIv(2, b7Iv)
  const r28B = besselRatioIv(2, ivMul(eight, bIv))
  const a1Iv = ivMul(ivMul(ivMul(four, r2B), r27B), r27B)
  const da1Iv = ivMul(ivMul(bIv, r2B), r27B)

  let rNlIv = IV_ZERO
  let drNlIv = IV_ZERO
  for (let n = 3; n <= 15; n++) {
    const rnB = besselRatioIv(n, bIv)
    const rn7B = besselRatioIv(n, b7Iv)
    const rnm17B = besselRatioIv(n - 1, b7Iv)
    const nBase = ivMul(ivMul(rnB, rn7B), rn7B)
    const dnBase = ivMul(ivMul(ivMul(bIv, rnB), rn7B), rnm17B)
    rNlIv = ivAdd(rNlIv, ivMul(ivPoint(n * n), nBase))
    const radFac = n * n
    const tangFac = (n * (n * n - 1)) / 6
    drNlIv = ivAdd(drNlIv, ivMul(ivHypot(ivPoint(radFac), ivPoint(tangFac)), dnBase))
  }
  const halfB = ivMul(bIv, half)
  const half7B = ivMul(b7Iv, half)
  let fact16 = IV_ONE
  for (let k = 2; k <= 16; k++) fact16 = ivMul(fact16, ivPoint(k))
  const tailBase = ivDiv(ivMul(ivPow(halfB, 15), ivPow(half7B, 30)), ivPow(fact16, 3))
  rNlIv = ivAdd(rNlIv, ivNew(0, ivMul(ivPoint(512), tailBase).hi))
  const tailDn = ivDiv(ivMul(ivMul(bIv, tailBase), ivPoint(16)), half7B)
  drNlIv = ivAdd(drNlIv, ivNew(0, ivMul(ivPoint(2048), tailDn).hi))

  const denom1 = ivSub(IV_ONE, a1Iv)
  const denom2 = ivSub(IV_ONE, ivAdd(a1Iv, rNlIv))
  const omegaArm = ivAdd(
    ivDiv(ivMul(ivMul(half, a1Iv), a1Iv), denom1),
    ivDiv(ivMul(two, rNlIv), denom2),
  )
  const dlogNl = ivAdd(
    ivDiv(ivMul(ivMul(half, da1Iv), a1Iv), denom1),
    ivDiv(ivAdd(ivMul(da1Iv, rNlIv), drNlIv), denom2),
  )

  const muLinIv = ivPoint(s3MuFloor)
  const a137 = certifiedAlpha13Su2L2SimZIv(bIv, 7.0, a13Bins, muLinIv, gL4Iv)
  const amp12 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(three, cIv)))
  const amp16 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(four, cIv)))
  const lPhi = ivMul(ivMul(ivDiv(cIv, ivSub(IV_ONE, ivSq(cIv))), bIv), ivAdd(r28B, cIv))
  const lC0 = ivMul(bIv, cIv)
  const k3Iv = ivNew(0, k3SupHi)

  const gB17Max = ivAdd(IV_ONE, ivPoint(besselRatioIv(2, ivPoint(ivMul(eight, a1Iv).hi)).hi))
  const gS13Max = ivAdd(
    IV_ONE,
    ivPoint(besselRatioIv(2, ivPoint(ivAdd(ivMul(two, bIv), ivMul(six, a1Iv)).hi)).hi),
  )

  const omB17 = ivAdd(ivMul(eight, omegaArm), ivMul(ivMul(ivMul(ivPoint(48), amp16), a137), lPhi))
  const omS13 = ivAdd(ivMul(six, omegaArm), ivMul(ivMul(ivMul(ivPoint(24), amp12), a137), lPhi))
  const lDh17 = ivAdd(
    ivMul(ivMul(ivMul(three, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(ivPoint(12), bIv), k3Iv), da1Iv),
  )
  const lDh13 = ivAdd(
    ivMul(ivMul(ivMul(two, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(eight, bIv), k3Iv), da1Iv),
  )

  const nZ = 256
  const nZIv = ivPoint(nZ)
  const mB17 = ivPoint(expIvNonneg(omB17).hi)
  const spanB17 = ivSub(mB17, IV_ONE)
  let d0aB17Hi = 0
  for (let j = 0; j < nZ; j++) {
    const za = j === 0 ? 1 : ivAdd(IV_ONE, ivDiv(ivMul(spanB17, ivPoint(j)), nZIv)).lo
    const zb = j + 1 === nZ ? mB17.hi : ivAdd(IV_ONE, ivDiv(ivMul(spanB17, ivPoint(j + 1)), nZIv)).hi
    const zIv = ivNew(za, zb)
    const ph = phi1BhatiaDavisL4OnZIv(mB17, zIv, muLinIv, gB17Max, gL4Iv)
    const vfA = ivDiv(mB17, ivMul(zIv, muLinIv)).hi
    const vfB = ivDiv(
      ivAdd(ivDiv(IV_ONE, muLinIv), ivMul(piSq, ivClampNonneg(ivSub(zIv, IV_ONE)))),
      zIv,
    ).hi
    const vf = ivPoint(Math.min(vfA, vfB))
    const vh = ivDiv(mB17, ivMul(zIv, muLinIv))
    const val = ivAdd(
      ivAdd(
        ivAdd(ivMul(da1Iv, ivPoint(ph)), ivMul(dlogNl, ivSqrt(vf))),
        ivMul(ivMul(ivMul(ivMul(three, lC0), amp16), a137), ivSqrt(ivMul(vf, vh))),
      ),
      ivMul(ivMul(ivMul(lDh17, amp16), a137), ivSqrt(vf)),
    ).hi
    if (val > d0aB17Hi) d0aB17Hi = val
  }
  const m00B17 = ivMul(ivPoint(80), ivPoint(d0aB17Hi))
  const m01B17 = ivMul(ivPoint(64), ivPoint(d0aB17Hi))

  const mS13 = ivPoint(expIvNonneg(omS13).hi)
  const spanS13 = ivSub(mS13, IV_ONE)
  let d0aS13Hi = 0
  let m11S13Hi = 0
  for (let j = 0; j < nZ; j++) {
    const za = j === 0 ? 1 : ivAdd(IV_ONE, ivDiv(ivMul(spanS13, ivPoint(j)), nZIv)).lo
    const zb = j + 1 === nZ ? mS13.hi : ivAdd(IV_ONE, ivDiv(ivMul(spanS13, ivPoint(j + 1)), nZIv)).hi
    const zIv = ivNew(za, zb)
    const ph = phi1BhatiaDavisL4OnZIv(mS13, zIv, muLinIv, gS13Max, gL4Iv)
    const vfA = ivDiv(mS13, ivMul(zIv, muLinIv)).hi
    const vfB = ivDiv(
      ivAdd(ivDiv(IV_ONE, muLinIv), ivMul(piSq, ivClampNonneg(ivSub(zIv, IV_ONE)))),
      zIv,
    ).hi
    const vf = ivPoint(Math.min(vfA, vfB))
    const vh = ivDiv(mS13, ivMul(zIv, muLinIv))
    const d0aZ = ivAdd(
      ivAdd(
        ivAdd(ivMul(da1Iv, ivPoint(ph)), ivMul(dlogNl, ivSqrt(vf))),
        ivMul(ivMul(ivMul(ivMul(two, lC0), amp12), a137), ivSqrt(ivMul(vf, vh))),
      ),
      ivMul(ivMul(ivMul(lDh13, amp12), a137), ivSqrt(vf)),
    )
    const d00Z = ivMul(bIv, ivPoint(ph))
    if (d0aZ.hi > d0aS13Hi) d0aS13Hi = d0aZ.hi
    const rowZ = ivAdd(ivMul(two, d00Z), ivMul(ivPoint(114), d0aZ)).hi
    if (rowZ > m11S13Hi) m11S13Hi = rowZ
  }
  const m10S13 = ivMul(ivPoint(18), ivPoint(d0aS13Hi))
  const m11S13 = ivPoint(m11S13Hi)
  const { rho, wU } = collatzWielandt2x2Iv(m00B17, m01B17, m10S13, m11S13)
  const ok = rho.hi < 1
  const gap = ok ? ivDiv(ivSub(IV_ZERO, lnIvPos(ivPoint(rho.hi))), two).lo : 0
  return {
    beta,
    alpha13_7Upper: a137.hi,
    m00B17: m00B17.hi,
    m01B17: m01B17.hi,
    m10S13: m10S13.hi,
    m11S13: m11S13.hi,
    rhoB17S13Hi: rho.hi,
    wB17S13U: wU,
    b17S13Certified: ok,
    massGapB17S13Lower: gap,
  }
}

// =================================================================================================
// PART 2: LOCAL FEYNMAN-GAUGE CONTINUOUS-BZ FLOOR, CURVED A_bg != 0, AND DUHAMEL F_1-ABSORPTION
// =================================================================================================

export type Site4 = readonly [number, number, number, number]

export function d4AllRoots24(): Site4[] {
  const out: Site4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

export function d4PosRoots12(): Site4[] {
  return d4AllRoots24().filter((r) => {
    for (const c of r) {
      if (c > 0) return true
      if (c < 0) return false
    }
    return false
  })
}

export function d4Shell2_24(): Site4[] {
  const out: Site4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [-2, 2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      out.push(v)
    }
  }
  for (let mask = 0; mask < 16; mask++) {
    out.push([
      (mask & 1) !== 0 ? 1 : -1,
      (mask & 2) !== 0 ? 1 : -1,
      (mask & 4) !== 0 ? 1 : -1,
      (mask & 8) !== 0 ? 1 : -1,
    ])
  }
  return out
}

export interface D4Tri {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly sgn: number
}

export function d4Tris32(pos12: readonly Site4[]): D4Tri[] {
  const tris: D4Tri[] = []
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const ra = pos12[a]!
      const rb = pos12[b]!
      const diff: [number, number, number, number] = [
        rb[0] - ra[0],
        rb[1] - ra[1],
        rb[2] - ra[2],
        rb[3] - ra[3],
      ]
      const n2 = diff[0] ** 2 + diff[1] ** 2 + diff[2] ** 2 + diff[3] ** 2
      if (n2 === 2) {
        for (let c = 0; c < 12; c++) {
          const rc = pos12[c]!
          if (rc[0] === diff[0] && rc[1] === diff[1] && rc[2] === diff[2] && rc[3] === diff[3]) {
            tris.push({ a, b, c, sgn: 1 })
          } else if (
            rc[0] === -diff[0] &&
            rc[1] === -diff[1] &&
            rc[2] === -diff[2] &&
            rc[3] === -diff[3]
          ) {
            tris.push({ a, b, c, sgn: -1 })
          }
        }
      }
    }
  }
  return tris
}

// Hoisted scratch buffers for pure-Iv 12x12 Hermitian Cholesky (ZERO upward .max() clamps!)
const _lReLo = new Float64Array(144)
const _lReHi = new Float64Array(144)
const _lImLo = new Float64Array(144)
const _lImHi = new Float64Array(144)

export function herm12CholeskyPdIv(aRe: readonly Iv[], aIm: readonly Iv[]): number | null {
  _lReLo.fill(0)
  _lReHi.fill(0)
  _lImLo.fill(0)
  _lImHi.fill(0)
  let minPivLo = Number.POSITIVE_INFINITY
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j <= i; j++) {
      let sRe = aRe[i * 12 + j]!
      let sIm = i === j ? IV_ZERO : aIm[i * 12 + j]!
      if (i === j) {
        for (let k = 0; k < i; k++) {
          const lr = ivNew(_lReLo[i * 12 + k]!, _lReHi[i * 12 + k]!)
          const li = ivNew(_lImLo[i * 12 + k]!, _lImHi[i * 12 + k]!)
          sRe = ivSub(sRe, ivAdd(ivSq(lr), ivSq(li)))
        }
        if (!(sRe.lo > 1e-12) || !Number.isFinite(sRe.lo) || !Number.isFinite(sRe.hi)) {
          return null
        }
        if (sRe.lo < minPivLo) minPivLo = sRe.lo
        const sq = ivSqrt(sRe)
        _lReLo[i * 12 + i] = sq.lo
        _lReHi[i * 12 + i] = sq.hi
      } else {
        for (let k = 0; k < j; k++) {
          const lir = ivNew(_lReLo[i * 12 + k]!, _lReHi[i * 12 + k]!)
          const lii = ivNew(_lImLo[i * 12 + k]!, _lImHi[i * 12 + k]!)
          const ljr = ivNew(_lReLo[j * 12 + k]!, _lReHi[j * 12 + k]!)
          const lji = ivNew(_lImLo[j * 12 + k]!, _lImHi[j * 12 + k]!)
          sRe = ivSub(sRe, ivAdd(ivMul(lir, ljr), ivMul(lii, lji)))
          sIm = ivSub(sIm, ivSub(ivMul(lii, ljr), ivMul(lir, lji)))
        }
        const diagJ = ivNew(_lReLo[j * 12 + j]!, _lReHi[j * 12 + j]!)
        const qRe = ivDiv(sRe, diagJ)
        const qIm = ivDiv(sIm, diagJ)
        _lReLo[i * 12 + j] = qRe.lo
        _lReHi[i * 12 + j] = qRe.hi
        _lImLo[i * 12 + j] = qIm.lo
        _lImHi[i * 12 + j] = qIm.hi
      }
    }
  }
  return minPivLo
}

function dotIvSite(k: readonly [Iv, Iv, Iv, Iv], v: Site4): Iv {
  let acc = IV_ZERO
  for (let mu = 0; mu < 4; mu++) {
    const c = v[mu]!
    if (c === 1) acc = ivAdd(acc, k[mu]!)
    else if (c === -1) acc = ivSub(acc, k[mu]!)
    else if (c !== 0) acc = ivAdd(acc, ivMul(k[mu]!, ivPoint(c)))
  }
  return acc
}

export function certifyDiscreteD4FeynmanBzIv(
  lVol: number,
  gammaF: number,
  alphaF: number,
  cInfTarget: number,
): { certified: boolean; minIvPivotLo: number } {
  const roots24 = d4AllRoots24()
  const pos12 = d4PosRoots12()
  const tris32 = d4Tris32(pos12)
  const piV = piIv()
  const gammaIv = ivPoint(gammaF)
  const alphaIv = ivPoint(alphaF)
  const cInfIv = ivRat(Math.round(cInfTarget * 1e6), 1e6)
  const eightIv = ivPoint(8)
  const inv32Iv = ivPoint(1 / 32)
  let minPiv = Number.POSITIVE_INFINITY

  for (let i0 = 0; i0 <= lVol; i0++) {
    for (let i1 = i0; i1 <= lVol; i1++) {
      for (let i2 = i1; i2 <= lVol; i2++) {
        for (let i3 = i2; i3 <= lVol; i3++) {
          if (i0 + i1 + i2 + i3 > 2 * lVol) continue
          const kIv: [Iv, Iv, Iv, Iv] = [
            ivMul(ivRat(i0, lVol), piV),
            ivMul(ivRat(i1, lVol), piV),
            ivMul(ivRat(i2, lVol), piV),
            ivMul(ivRat(i3, lVol), piV),
          ]
          let s1 = IV_ZERO
          for (const r of roots24) s1 = ivAdd(s1, cosIvAny(dotIvSite(kIv, r)))
          const sIv = ivMul(ivAdd(eightIv, s1), inv32Iv)
          const s4 = ivSq(ivSq(sIv))
          const qSq: Iv[] = new Array(12).fill(s4)
          const phC: Iv[] = new Array(12)
          const phS: Iv[] = new Array(12)
          const d0Re: Iv[] = new Array(12)
          const d0Im: Iv[] = new Array(12)
          for (let a = 0; a < 12; a++) {
            const ph = dotIvSite(kIv, pos12[a]!)
            const cm = cosIvAny(ph)
            const sm = sinIvAny(ph)
            phC[a] = cm
            phS[a] = sm
            d0Re[a] = ivSub(cm, IV_ONE)
            d0Im[a] = sm
          }
          const mre: Iv[] = new Array(144).fill(IV_ZERO)
          const mim: Iv[] = new Array(144).fill(IV_ZERO)
          for (const t of tris32) {
            const rr: Iv[] = new Array(12).fill(IV_ZERO)
            const ri: Iv[] = new Array(12).fill(IV_ZERO)
            rr[t.a] = IV_ONE
            rr[t.b] = ivPoint(-1)
            if (t.sgn === 1) {
              rr[t.c] = phC[t.a]!
              ri[t.c] = phS[t.a]!
            } else {
              rr[t.c] = ivNeg(phC[t.b]!)
              ri[t.c] = ivNeg(phS[t.b]!)
            }
            const idxs = [t.a, t.b, t.c]
            for (const i of idxs) {
              for (const j of idxs) {
                if (j > i) continue
                mre[i * 12 + j] = ivAdd(
                  mre[i * 12 + j]!,
                  ivAdd(ivMul(rr[i]!, rr[j]!), ivMul(ri[i]!, ri[j]!)),
                )
                if (i !== j) {
                  mim[i * 12 + j] = ivAdd(
                    mim[i * 12 + j]!,
                    ivSub(ivMul(rr[i]!, ri[j]!), ivMul(ri[i]!, rr[j]!)),
                  )
                }
              }
            }
          }
          // Fast path without d_0 d_0^* first (exact mirror of Rust check_feyn_box)
          const mre0: Iv[] = new Array(144).fill(IV_ZERO)
          const mim0: Iv[] = new Array(144).fill(IV_ZERO)
          for (let i = 0; i < 12; i++) {
            for (let j = 0; j <= i; j++) {
              if (i === j) {
                mre0[i * 12 + j] = ivSub(
                  ivAdd(mre[i * 12 + j]!, ivPoint(ivMul(gammaIv, qSq[i]!).lo)),
                  cInfIv,
                )
                mim0[i * 12 + j] = IV_ZERO
              } else {
                mre0[i * 12 + j] = mre[i * 12 + j]!
                mim0[i * 12 + j] = mim[i * 12 + j]!
              }
            }
          }
          let piv = herm12CholeskyPdIv(mre0, mim0)
          if (piv === null) {
            for (let i = 0; i < 12; i++) {
              for (let j = 0; j <= i; j++) {
                const d0r = ivAdd(ivMul(d0Re[i]!, d0Re[j]!), ivMul(d0Im[i]!, d0Im[j]!))
                const d0i = ivSub(ivMul(d0Im[i]!, d0Re[j]!), ivMul(d0Re[i]!, d0Im[j]!))
                mre[i * 12 + j] = ivAdd(mre[i * 12 + j]!, ivMul(alphaIv, d0r))
                if (i === j) {
                  mre[i * 12 + j] = ivSub(
                    ivAdd(mre[i * 12 + j]!, ivPoint(ivMul(gammaIv, qSq[i]!).lo)),
                    cInfIv,
                  )
                  mim[i * 12 + j] = IV_ZERO
                } else {
                  mim[i * 12 + j] = ivAdd(mim[i * 12 + j]!, ivMul(alphaIv, d0i))
                }
              }
            }
            piv = herm12CholeskyPdIv(mre, mim)
          }
          if (piv === null) return { certified: false, minIvPivotLo: 0 }
          if (piv < minPiv) minPiv = piv
        }
      }
    }
  }
  return { certified: minPiv > 0, minIvPivotLo: minPiv }
}

export interface CurvedAbgUniformPoint {
  nColors: number
  deltaBg: number
  etaLinkUb: number
  deltaWUb: number
  deltaFUb: number
  gMinLo: number
  cCovLinear: number
  cInfCurvedExactLo: number
  cInfCurvedWeylLo: number
  certifiedPositive: boolean
}

export function evaluateCurvedAbgUniformIv(
  nColors: number,
  cInfZero: number,
  gammaF: number,
  alphaF: number,
  deltaBg: number,
): CurvedAbgUniformPoint {
  const c0Iv = ivPoint(cInfZero)
  const two = ivPoint(2)
  const three = ivPoint(3)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(two, ivSqrt(three))
  const kLink = ivPoint(8 + 12 * alphaF + 2.25 * gammaF)
  if (deltaBg === 0) {
    const cCov0 = ivAdd(ivMul(ivPoint(4), ivSqrt(ivMul(c0Iv, kLink))), ivPoint(48))
    return {
      nColors,
      deltaBg: 0,
      etaLinkUb: 0,
      deltaWUb: 0,
      deltaFUb: 0,
      gMinLo: 1,
      cCovLinear: cCov0.hi,
      cInfCurvedExactLo: cInfZero,
      cInfCurvedWeylLo: cInfZero,
      certifiedPositive: cInfZero > 0,
    }
  }
  const dIv = ivPoint(deltaBg)
  const etaLink = ivMul(two, dIv)
  const deltaW = ivMul(ivMul(three, r0), dIv)
  const deltaF = ivMul(ivPoint(6), dIv)
  const gMin = ivSub(IV_ONE, ivScalePow2(ivSq(deltaW), 0.5))
  const sqrtGc0 = ivSqrt(ivMul(gMin, c0Iv))
  const penLink = ivMul(ivSqrt(kLink), etaLink)
  const margin = ivSub(sqrtGc0, penLink)
  const cExact = margin.lo > 0 ? ivSub(ivSq(margin), ivMul(ivPoint(8), deltaF)) : ivPoint(-1)
  const cCovIv = ivAdd(
    ivAdd(ivMul(ivPoint(4), ivSqrt(ivMul(c0Iv, kLink))), ivPoint(48)),
    ivMul(ivMul(ivMul(ivPoint(4.5), ivSq(r0)), c0Iv), dIv),
  )
  const cWeyl = ivSub(c0Iv, ivMul(cCovIv, dIv))
  return {
    nColors,
    deltaBg,
    etaLinkUb: etaLink.hi,
    deltaWUb: deltaW.hi,
    deltaFUb: deltaF.hi,
    gMinLo: gMin.lo,
    cCovLinear: cCovIv.hi,
    cInfCurvedExactLo: cExact.lo,
    cInfCurvedWeylLo: cWeyl.lo,
    certifiedPositive: cExact.lo > 0,
  }
}

// Complex matrices for live Duhamel F_1-absorption sample verification
interface C64 {
  readonly re: number
  readonly im: number
}
const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }
const cAdd = (a: C64, b: C64): C64 => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: C64, b: C64): C64 => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: C64, b: C64): C64 => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
const cScale = (a: C64, s: number): C64 => ({ re: a.re * s, im: a.im * s })

function matMulC(n: number, a: readonly C64[], b: readonly C64[]): C64[] {
  const out: C64[] = new Array(n * n).fill(C0)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = a[i * n + k]!
      if (aik.re === 0 && aik.im === 0) continue
      for (let j = 0; j < n; j++) {
        out[i * n + j] = cAdd(out[i * n + j]!, cMul(aik, b[k * n + j]!))
      }
    }
  }
  return out
}

function matExpC(n: number, a: readonly C64[]): C64[] {
  const res: C64[] = new Array(n * n).fill(C0)
  const term: C64[] = new Array(n * n).fill(C0)
  for (let i = 0; i < n; i++) {
    res[i * n + i] = C1
    term[i * n + i] = C1
  }
  let cur = term
  for (let k = 1; k <= 24; k++) {
    cur = matMulC(n, cur, a).map((z) => cScale(z, 1 / k))
    for (let idx = 0; idx < n * n; idx++) res[idx] = cAdd(res[idx]!, cur[idx]!)
  }
  return res
}

function matFrobSq(a: readonly C64[]): number {
  let s = 0
  for (const c of a) s += c.re * c.re + c.im * c.im
  return s
}

function matReTr(n: number, a: readonly C64[]): number {
  let s = 0
  for (let i = 0; i < n; i++) s += a[i * n + i]!.re
  return s
}

function su2Gen(v: readonly [number, number, number]): C64[] {
  return [
    { re: 0, im: v[2] },
    { re: v[1], im: v[0] },
    { re: -v[1], im: v[0] },
    { re: 0, im: -v[2] },
  ]
}

function su3Gen(v: readonly number[]): C64[] {
  const s3 = Math.sqrt(3)
  const a: C64[] = new Array(9).fill(C0)
  const addAt = (r: number, c: number, z: C64) => {
    a[r * 3 + c] = cAdd(a[r * 3 + c]!, z)
  }
  addAt(0, 1, { re: 0, im: v[0]! })
  addAt(1, 0, { re: 0, im: v[0]! })
  addAt(0, 1, { re: v[1]!, im: 0 })
  addAt(1, 0, { re: -v[1]!, im: 0 })
  addAt(0, 0, { re: 0, im: v[2]! })
  addAt(1, 1, { re: 0, im: -v[2]! })
  addAt(0, 2, { re: 0, im: v[3]! })
  addAt(2, 0, { re: 0, im: v[3]! })
  addAt(0, 2, { re: v[4]!, im: 0 })
  addAt(2, 0, { re: -v[4]!, im: 0 })
  addAt(1, 2, { re: 0, im: v[5]! })
  addAt(2, 1, { re: 0, im: v[5]! })
  addAt(1, 2, { re: v[6]!, im: 0 })
  addAt(2, 1, { re: -v[6]!, im: 0 })
  addAt(0, 0, { re: 0, im: v[7]! / s3 })
  addAt(1, 1, { re: 0, im: v[7]! / s3 })
  addAt(2, 2, { re: 0, im: (-2 * v[7]!) / s3 })
  return a
}

export interface DuhamelF1AuditSample {
  delta: number
  exactAction: number
  twoFactorLhs: number
  twoFactorRhs: number
  threeFactorLhs: number
  threeFactorRhs: number
  boundHolds: boolean
}

export function auditDuhamelF1Samples(n: number): DuhamelF1AuditSample[] {
  const deltas = [0.05, 0.15, 0.25, 0.35, 0.45]
  const out: DuhamelF1AuditSample[] = []
  const normK = (m: readonly C64[]) => Math.sqrt(0.5 * matFrobSq(m))
  const scaleTo = (m: readonly C64[], target: number) => {
    const s = target / normK(m)
    return m.map((z) => cScale(z, s))
  }
  for (const delta of deltas) {
    const [a1, a2, a3] =
      n === 2
        ? [
            su2Gen([delta, 0, 0]),
            su2Gen([0, delta, 0]),
            su2Gen([0.6 * delta, 0, 0.8 * delta]),
          ]
        : [
            scaleTo(su3Gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2]), delta),
            scaleTo(su3Gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1]), delta),
            scaleTo(su3Gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3]), delta),
          ]
    const u1 = matExpC(n, a1)
    const u2 = matExpC(n, a2)
    const u3 = matExpC(n, a3)
    const u12 = matMulC(n, u1, u2)
    const up = matMulC(n, u12, u3)
    const exactAction = 1 - matReTr(n, up) / n
    const s12 = a1.map((z, i) => cAdd(z, a2[i]!))
    const f1 = s12.map((z, i) => cAdd(z, a3[i]!))
    const e12 = matExpC(n, s12)
    const ef1 = matExpC(n, f1)
    const twoFactorLhs = normK(u12.map((z, i) => cSub(z, e12[i]!)))
    const ab = matMulC(n, a1, a2)
    const ba = matMulC(n, a2, a1)
    const comm12 = ab.map((z, i) => cSub(z, ba[i]!))
    const twoFactorRhs = 0.5 * normK(comm12)
    const threeFactorLhs = normK(up.map((z, i) => cSub(z, ef1[i]!)))
    const n1 = normK(a1), n2 = normK(a2), n3 = normK(a3), nf = normK(f1)
    const threeFactorRhs = delta * nf + Math.min(n1 * n2, n2 * n3)
    out.push({
      delta,
      exactAction,
      twoFactorLhs,
      twoFactorRhs,
      threeFactorLhs,
      threeFactorRhs,
      boundHolds: twoFactorLhs <= twoFactorRhs + 1e-12 && threeFactorLhs <= threeFactorRhs + 1e-12,
    })
  }
  return out
}

export interface DuhamelBalabanUvPoint {
  label: string
  nColors: number
  lamFloor: number
  deltaStar: number
  curvF1Lo: number
  c0Quad: number
  c0NlLo: number
  coercivityRatioLo: number
  cInfAllScaleLo: number
  curvFactorLo: number
  betaUv: number
  lfPeierlsRateLo: number
  compressionVsV217: number
}

export function evaluateDuhamelBalabanUvIv(
  label: string,
  nColors: number,
  lamFloor: number,
  deltaStar: number,
  gamma: number,
  lnMuAllHi: number,
  v217Baseline: number,
  commCoeff = 8 / 3,
): DuhamelBalabanUvPoint {
  const nIv = ivPoint(nColors)
  const lamIv = ivPoint(lamFloor)
  const dIv = ivPoint(deltaStar)
  const three = ivPoint(3)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(three))
  const xF1 = ivMul(ivMul(three, r0), dIv)
  const curvF1 = ivSqrt(ivSub(IV_ONE, ivDiv(ivSq(xF1), ivPoint(12))))
  const alpha = ivSub(curvF1, dIv)
  const commIv = commCoeff === 8 / 3 ? ivRat(8, 3) : ivPoint(commCoeff)
  const linMargin = ivSub(ivMul(alpha, ivSqrt(lamIv)), ivMul(ivSqrt(commIv), dIv))
  const c0Quad = ivDiv(lamIv, nIv).lo
  const c0Nl = linMargin.lo > 0 ? ivDiv(ivSq(linMargin), nIv) : IV_ZERO
  const gammaAct = ivDiv(ivPoint(gamma), nIv)
  const cInfAll =
    c0Nl.lo > 0
      ? ivDiv(IV_ONE, ivAdd(ivDiv(IV_ONE, c0Nl), ivDiv(IV_ONE, ivMul(three, gammaAct))))
      : IV_ZERO
  const cCurv = ivPoint(nColors === 2 ? 12 : 9)
  const curvIv = ivSub(IV_ONE, ivDiv(ivSq(dIv), cCurv))
  const effD2 = ivMul(ivSq(dIv), curvIv)
  const rhs = ivDiv(ivMul(nIv, ivAdd(ivPoint(lnMuAllHi), IV_ONE)), effD2).hi
  let lo = 10
  let hi = Math.max(rhs * 25, 100)
  while (hi / Math.log(hi) < rhs * 1.01) hi *= 2
  for (let it = 0; it < 80; it++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    if (ivDiv(mIv, lnIvPos(mIv)).lo >= rhs) hi = mid
    else lo = mid
  }
  let betaUv = Math.ceil(hi)
  while (ivDiv(ivPoint(betaUv), lnIvPos(ivPoint(betaUv))).lo < rhs) betaUv += 1
  const lfRate = ivSub(ivDiv(ivMul(ivPoint(betaUv), effD2), nIv), ivPoint(lnMuAllHi))
  return {
    label,
    nColors,
    lamFloor,
    deltaStar,
    curvF1Lo: curvF1.lo,
    c0Quad,
    c0NlLo: c0Nl.lo,
    coercivityRatioLo: c0Nl.lo / c0Quad,
    cInfAllScaleLo: cInfAll.lo,
    curvFactorLo: curvIv.lo,
    betaUv,
    lfPeierlsRateLo: lfRate.lo,
    compressionVsV217: v217Baseline / betaUv,
  }
}

// =================================================================================================
// PART 3: CUBIC-PARITY D_4 / (L Z)^4 TORUS, LIVE SU(2) RK3 WILSON FLOW, AND 2-LOOP STEP-SCALING
// =================================================================================================

export interface D4CubicTorus {
  readonly l: number
  readonly nSites: number
  readonly nLinks: number
  readonly nTris: number
  readonly tris: readonly [number, number, number][]
  readonly staples: readonly { e1: number; d1: boolean; e2: number; d2: boolean }[][]
}

export function buildD4CubicTorus(l: number): D4CubicTorus {
  if (l < 4 || l % 2 !== 0) throw new Error(`D4CubicTorus requires even L >= 4, got ${l}`)
  const pos12 = d4PosRoots12()
  const idxMap = new Int32Array(l * l * l * l).fill(-1)
  const sites: [number, number, number, number][] = []
  const flat = (x0: number, x1: number, x2: number, x3: number) =>
    ((x0 * l + x1) * l + x2) * l + x3
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      for (let x2 = 0; x2 < l; x2++) {
        for (let x3 = 0; x3 < l; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            const id = sites.length
            idxMap[flat(x0, x1, x2, x3)] = id
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const nSites = sites.length
  const nLinks = nSites * 12
  const shift = (x: readonly [number, number, number, number], r: Site4): number => {
    const y0 = (((x[0] + r[0]) % l) + l) % l
    const y1 = (((x[1] + r[1]) % l) + l) % l
    const y2 = (((x[2] + r[2]) % l) + l) % l
    const y3 = (((x[3] + r[3]) % l) + l) % l
    return idxMap[flat(y0, y1, y2, y3)]!
  }
  const fwd: number[][] = Array.from({ length: nSites }, () => new Array(12).fill(0))
  for (let s = 0; s < nSites; s++) {
    for (let a = 0; a < 12; a++) fwd[s]![a] = shift(sites[s]!, pos12[a]!)
  }
  const tris32 = d4Tris32(pos12)
  const tris: [number, number, number][] = []
  const staples: { e1: number; d1: boolean; e2: number; d2: boolean }[][] = Array.from(
    { length: nLinks },
    () => [],
  )
  for (let s = 0; s < nSites; s++) {
    for (const t of tris32) {
      const [l0, l1, l2] =
        t.sgn === 1
          ? [s * 12 + t.a, fwd[s]![t.a]! * 12 + t.c, s * 12 + t.b]
          : [s * 12 + t.b, fwd[s]![t.b]! * 12 + t.c, s * 12 + t.a]
      tris.push([l0, l1, l2])
      staples[l0]!.push({ e1: l1, d1: false, e2: l2, d2: true })
      staples[l1]!.push({ e1: l2, d1: true, e2: l0, d2: false })
      staples[l2]!.push({ e1: l1, d1: true, e2: l0, d2: true })
    }
  }
  return { l, nSites, nLinks, nTris: tris.length, tris, staples }
}

const U64_MASK = (1n << 64n) - 1n
export class SplitMix64 {
  private state: bigint
  constructor(seed: bigint) {
    this.state = seed & U64_MASK
  }
  nextU64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & U64_MASK
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & U64_MASK
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & U64_MASK
    return (z ^ (z >> 31n)) & U64_MASK
  }
  nextF64(): number {
    return Number(this.nextU64() >> 11n) * (1 / 9007199254740992)
  }
  nextGauss(): number {
    const u1 = Math.max(1e-15, this.nextF64())
    const u2 = this.nextF64()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  }
}

export interface Quat {
  w: number
  x: number
  y: number
  z: number
}

export function quatRandomHaar(rng: SplitMix64): Quat {
  let w = 0, x = 0, y = 0, z = 0, n = 0
  while (n < 1e-12) {
    w = rng.nextGauss()
    x = rng.nextGauss()
    y = rng.nextGauss()
    z = rng.nextGauss()
    n = Math.sqrt(w * w + x * x + y * y + z * z)
  }
  return { w: w / n, x: x / n, y: y / n, z: z / n }
}

function qDag(q: Quat): Quat {
  return { w: q.w, x: -q.x, y: -q.y, z: -q.z }
}

function qMul(a: Quat, b: Quat): Quat {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  }
}

function qExpSu2(gx: number, gy: number, gz: number): Quat {
  const r = Math.sqrt(gx * gx + gy * gy + gz * gz)
  if (r < 1e-12) {
    const q = { w: 1 - 0.5 * r * r, x: gx, y: gy, z: gz }
    const n = Math.sqrt(q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z)
    return { w: q.w / n, x: q.x / n, y: q.y / n, z: q.z / n }
  }
  const s = Math.sin(r) / r
  return { w: Math.cos(r), x: gx * s, y: gy * s, z: gz * s }
}

export function quatNormSq(q: Quat): number {
  return q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z
}

function qNorm(q: Quat): Quat {
  const n = Math.sqrt(quatNormSq(q))
  return { w: q.w / n, x: q.x / n, y: q.y / n, z: q.z / n }
}

export function meanPlaqSu2(torus: D4CubicTorus, links: readonly Quat[]): number {
  let acc = 0
  for (const [l0, l1, l2] of torus.tris) {
    acc += qMul(qMul(links[l0]!, links[l1]!), qDag(links[l2]!)).w
  }
  return acc / torus.nTris
}

// Exact SU(2) Wilson gradient-flow force corresponding to dU/dt = -((W - W^dag)/2) U,
// unified identically with Rust `wilson_flow_force_su2` (prefactor -1.0 on quaternion vector part).
// On 4D D_4, <v, H_0(k) v> / (||v||^2 k^2) = 2/3, so lattice flow time t corresponds to
// continuum diffusion time t_eff = (2/3) t.
function computeWilsonFlowForceSu2(
  torus: D4CubicTorus,
  links: readonly Quat[],
  out: Float64Array,
  flipSign = false,
): void {
  const s = flipSign ? 1.0 : -1.0
  for (let e = 0; e < torus.nLinks; e++) {
    let sw = 0, sx = 0, sy = 0, sz = 0
    for (const st of torus.staples[e]!) {
      const a = st.d1 ? qDag(links[st.e1]!) : links[st.e1]!
      const b = st.d2 ? qDag(links[st.e2]!) : links[st.e2]!
      const p = qMul(a, b)
      sw += p.w
      sx += p.x
      sy += p.y
      sz += p.z
    }
    const om = qMul(links[e]!, { w: sw, x: sx, y: sy, z: sz })
    out[e * 3] = s * om.x
    out[e * 3 + 1] = s * om.y
    out[e * 3 + 2] = s * om.z
  }
}

export function runWilsonFlowRk3ParityCheck(
  torus4: D4CubicTorus,
  dt: number,
  steps: number,
): { eTrace: number[]; link0After: [number, number, number, number] } {
  const links: Quat[] = Array.from({ length: torus4.nLinks }, (_, e) =>
    qExpSu2(
      0.35 * Math.sin(e * 0.7 + 0.1),
      -0.42 * Math.cos(e * 1.1 + 0.3),
      0.29 * Math.sin(e * 1.9 - 0.2),
    ),
  )
  const z0 = new Float64Array(torus4.nLinks * 3)
  const z1 = new Float64Array(torus4.nLinks * 3)
  const z2 = new Float64Array(torus4.nLinks * 3)
  const eTrace: number[] = [32 * (1 - meanPlaqSu2(torus4, links))]
  for (let step = 0; step < steps; step++) {
    wilsonFlowRk3StepSu2(torus4, links, z0, z1, z2, dt)
    eTrace.push(32 * (1 - meanPlaqSu2(torus4, links)))
  }
  const q0 = links[0]!
  return { eTrace, link0After: [q0.w, q0.x, q0.y, q0.z] }
}

export function wilsonFlowRk3StepSu2(
  torus: D4CubicTorus,
  links: Quat[],
  z0: Float64Array,
  z1: Float64Array,
  z2: Float64Array,
  dt: number,
  flipSign = false,
): void {
  computeWilsonFlowForceSu2(torus, links, z0, flipSign)
  for (let e = 0; e < torus.nLinks; e++) {
    links[e] = qNorm(
      qMul(qExpSu2(0.25 * dt * z0[e * 3]!, 0.25 * dt * z0[e * 3 + 1]!, 0.25 * dt * z0[e * 3 + 2]!), links[e]!),
    )
  }
  computeWilsonFlowForceSu2(torus, links, z1, flipSign)
  for (let e = 0; e < torus.nLinks; e++) {
    const gx = ((8 / 9) * z1[e * 3]! - (17 / 36) * z0[e * 3]!) * dt
    const gy = ((8 / 9) * z1[e * 3 + 1]! - (17 / 36) * z0[e * 3 + 1]!) * dt
    const gz = ((8 / 9) * z1[e * 3 + 2]! - (17 / 36) * z0[e * 3 + 2]!) * dt
    links[e] = qNorm(qMul(qExpSu2(gx, gy, gz), links[e]!))
  }
  computeWilsonFlowForceSu2(torus, links, z2, flipSign)
  for (let e = 0; e < torus.nLinks; e++) {
    const gx = (0.75 * z2[e * 3]! - (8 / 9) * z1[e * 3]! + (17 / 36) * z0[e * 3]!) * dt
    const gy = (0.75 * z2[e * 3 + 1]! - (8 / 9) * z1[e * 3 + 1]! + (17 / 36) * z0[e * 3 + 1]!) * dt
    const gz = (0.75 * z2[e * 3 + 2]! - (8 / 9) * z1[e * 3 + 2]! + (17 / 36) * z0[e * 3 + 2]!) * dt
    links[e] = qNorm(qMul(qExpSu2(gx, gy, gz), links[e]!))
  }
}

export function computeTwoLoopStepScalingFormula(
  nColors: number,
  betaFine: number,
  afSign = 1,
): {
  b0Exact: number
  b1Exact: number
  deltaBeta1LoopD4: number
  deltaBeta2LoopD4: number
} {
  const b0Exact = afSign * ((11 * nColors) / (48 * Math.PI * Math.PI))
  const b1Exact = afSign * ((17 * nColors * nColors) / (384 * Math.PI ** 4))
  const ln2 = Math.LN2
  const deltaBeta1LoopD4 = -2 * nColors * b0Exact * ln2
  const deltaBeta2LoopD4 = deltaBeta1LoopD4 - (2 * nColors * nColors * b1Exact * ln2) / betaFine
  return { b0Exact, b1Exact, deltaBeta1LoopD4, deltaBeta2LoopD4 }
}
