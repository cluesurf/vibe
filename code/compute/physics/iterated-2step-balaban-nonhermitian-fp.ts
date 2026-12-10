// Independent pure-TypeScript verification engine for 4D D_4 Yang-Mills:
//   1. Non-Hermitian A_fluct != 0 Faddeev-Popov Singular-Value Floor (Ostrowski/Weyl + Fan-Hoffman)
//   2. Exact Nonlinear 16-to-1 Polar/Geodesic Block-Averaging Map Q_block(U) & Jacobian D Q_block(U)
//   3. Explicit 2-Step Iterated Balaban RG Composition (a -> 2a -> 4a) with Zero ln(beta) Double-Spending
//   4. Symanzik-Improved D_4 (Triangular + Minimal Rhombic Plaquettes) + 2-Connected Irreducible
//      Fernandez-Procacci Cluster Strong-Coupling Push
//
// Zero external dependencies, zero PRNG, pure outward-rounded IEEE-754 interval arithmetic.

export const BASE_SU2_KP_BETA_C = 0.054
export const BASE_SU3_KP_BETA_C = 0.075
export const BASE_SU2_UV_HERM_1STEP = 1626.0
export const BASE_SU3_UV_HERM_1STEP = 2595.0
export const C_ALIAS_16_ZERO_IV = 1.2
export const C_FP_ZERO_IV = 2.8
export const GAMMA_GH = 3.0
export const K_GH = 16.5
export const C_FP_QUAD_LO_HERM_UB = 2.903945086404

// =================================================================================================
// 0. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
// =================================================================================================

const OUTWARD_EPS2 = 4.440892098500626e-16
const OUTWARD_TINY = 2.2250738585072014e-308

function fastUp(x: number): number {
  return x + Math.abs(x) * OUTWARD_EPS2 + OUTWARD_TINY
}

function fastDown(x: number): number {
  return x - Math.abs(x) * OUTWARD_EPS2 - OUTWARD_TINY
}

export interface Iv {
  readonly lo: number
  readonly hi: number
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 }
export const IV_ONE: Iv = { lo: 1, hi: 1 }

export function ivNew(lo: number, hi: number): Iv {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi) {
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

export function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo }
}

export function ivAdd(a: Iv, b: Iv): Iv {
  let lo = fastDown(a.lo + b.lo)
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0
  return ivNew(lo, fastUp(a.hi + b.hi))
}

export function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(fastDown(a.lo - b.hi), fastUp(a.hi - b.lo))
}

export function ivMul(a: Iv, b: Iv): Iv {
  if (a.lo >= 0 && b.lo >= 0) {
    let lo = fastDown(a.lo * b.lo)
    if (lo < 0) lo = 0
    return ivNew(lo, fastUp(a.hi * b.hi))
  }
  const p0 = a.lo * b.lo
  const p1 = a.lo * b.hi
  const p2 = a.hi * b.lo
  const p3 = a.hi * b.hi
  return ivNew(fastDown(Math.min(p0, p1, p2, p3)), fastUp(Math.max(p0, p1, p2, p3)))
}

export function ivScalePow2(a: Iv, k: number): Iv {
  return k >= 0 ? { lo: a.lo * k, hi: a.hi * k } : { lo: a.hi * k, hi: a.lo * k }
}

export function ivDiv(a: Iv, b: Iv): Iv {
  if (b.lo <= 0 && b.hi >= 0) {
    throw new Error(`Interval division straddles zero: [${b.lo}, ${b.hi}]`)
  }
  const p0 = a.lo / b.lo
  const p1 = a.lo / b.hi
  const p2 = a.hi / b.lo
  const p3 = a.hi / b.hi
  let lo = fastDown(Math.min(p0, p1, p2, p3))
  if (a.lo >= 0 && b.lo > 0 && lo < 0) lo = 0
  return ivNew(lo, fastUp(Math.max(p0, p1, p2, p3)))
}

export function ivSq(a: Iv): Iv {
  if (a.lo >= 0) return ivNew(Math.max(0, fastDown(a.lo * a.lo)), fastUp(a.hi * a.hi))
  if (a.hi <= 0) return ivNew(Math.max(0, fastDown(a.hi * a.hi)), fastUp(a.lo * a.lo))
  const m = Math.max(-a.lo, a.hi)
  return ivNew(0, fastUp(m * m))
}

export function ivPow(a: Iv, e: number): Iv {
  let base = a
  let acc = IV_ONE
  let k = e
  while (k > 0) {
    if ((k & 1) === 1) acc = ivMul(acc, base)
    k >>= 1
    if (k > 0) base = ivSq(base)
  }
  return acc
}

export function ivSqrt(a: Iv): Iv {
  if (a.lo < 0) throw new Error(`ivSqrt of negative interval [${a.lo}, ${a.hi}]`)
  let lo = a.lo === 0 ? 0 : Math.max(0, fastDown(Math.sqrt(a.lo)))
  while (lo > 0 && fastUp(lo * lo) > a.lo) lo = Math.max(0, fastDown(lo))
  let hi = a.hi === 0 ? 0 : fastUp(Math.sqrt(a.hi))
  while (fastDown(hi * hi) < a.hi) hi = fastUp(hi)
  return ivNew(lo, hi)
}

export function ivCbrtNonneg(a: Iv): Iv {
  if (a.lo < 0) throw new Error(`ivCbrtNonneg of negative interval`)
  if (a.hi === 0) return IV_ZERO
  let lo = a.lo === 0 ? 0 : Math.max(0, fastDown(Math.cbrt(a.lo)))
  while (lo > 0 && ivPow(ivPoint(lo), 3).hi > a.lo) lo = Math.max(0, fastDown(lo))
  let hi = fastUp(Math.cbrt(a.hi))
  while (ivPow(ivPoint(hi), 3).lo < a.hi) hi = fastUp(hi)
  return ivNew(lo, hi)
}

export function piIv(): Iv {
  return ivNew(3.141592653589793, 3.1415926535897936)
}

export function expIvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error(`expIvNonneg requires x >= 0`)
  const evalPt = (s: number): Iv => {
    if (s === 0) return IV_ONE
    let k = 0
    let t = ivPoint(s)
    while (t.hi > 0.25) {
      t = ivScalePow2(t, 0.5)
      k++
    }
    let sum = IV_ONE
    let term = IV_ONE
    for (let n = 1; n <= 18; n++) {
      term = ivDiv(ivMul(term, t), ivPoint(n))
      sum = ivAdd(sum, term)
    }
    const rem = ivDiv(ivMul(term, t), ivSub(ivPoint(19), t))
    let base = ivNew(sum.lo, ivAdd(sum, rem).hi)
    for (let i = 0; i < k; i++) base = ivSq(base)
    return base
  }
  return ivNew(evalPt(x.lo).lo, evalPt(x.hi).hi)
}

export function expIvAny(x: Iv): Iv {
  if (x.lo >= 0) return expIvNonneg(x)
  if (x.hi <= 0) return ivDiv(IV_ONE, expIvNonneg(ivNew(-x.hi, -x.lo)))
  return ivNew(ivDiv(IV_ONE, expIvNonneg(ivPoint(-x.lo))).lo, expIvNonneg(ivPoint(x.hi)).hi)
}

export function lnIvPos(x: Iv): Iv {
  if (x.lo <= 0) throw new Error(`lnIvPos requires x > 0`)
  const evalPt = (s: number): Iv => {
    let lo = Math.log(s) - 1e-12
    let hi = Math.log(s) + 1e-12
    while (expIvAny(ivPoint(lo)).hi > s) lo -= 1e-11
    while (expIvAny(ivPoint(hi)).lo < s) hi += 1e-11
    for (let it = 0; it < 50; it++) {
      const mid = 0.5 * (lo + hi)
      if (mid === lo || mid === hi) break
      const e = expIvAny(ivPoint(mid))
      if (e.hi <= s) lo = mid
      else if (e.lo >= s) hi = mid
      else break
    }
    return ivNew(lo, hi)
  }
  return ivNew(evalPt(x.lo).lo, evalPt(x.hi).hi)
}

function cosIvOn0Pi(x: Iv): Iv {
  const evalPt = (t: number): Iv => {
    const x2 = ivSq(ivPoint(t))
    let sum = IV_ONE
    let term = IV_ONE
    for (let k = 1; k <= 14; k++) {
      term = ivNeg(ivDiv(ivMul(term, x2), ivPoint((2 * k - 1) * (2 * k))))
      sum = ivAdd(sum, term)
    }
    const rem = ivDiv(ivMul(ivPoint(Math.max(Math.abs(term.lo), Math.abs(term.hi))), x2), ivPoint(29 * 30))
    return ivNew(Math.max(-1, fastDown(sum.lo - rem.hi)), Math.min(1, fastUp(sum.hi + rem.hi)))
  }
  return ivNew(Math.max(-1, evalPt(x.hi).lo), Math.min(1, evalPt(x.lo).hi))
}

function sinIvOn0Pi(x: Iv): Iv {
  const piV = piIv()
  const halfPi = ivScalePow2(piV, 0.5)
  const evalPt = (t: number): Iv => {
    const xIv = ivPoint(t)
    const x2 = ivSq(xIv)
    let sum = xIv
    let term = xIv
    for (let k = 1; k <= 14; k++) {
      term = ivNeg(ivDiv(ivMul(term, x2), ivPoint(2 * k * (2 * k + 1))))
      sum = ivAdd(sum, term)
    }
    const rem = ivDiv(ivMul(ivPoint(Math.max(Math.abs(term.lo), Math.abs(term.hi))), x2), ivPoint(30 * 31))
    return ivNew(Math.max(-1, fastDown(sum.lo - rem.hi)), Math.min(1, fastUp(sum.hi + rem.hi)))
  }
  const sLo = evalPt(x.lo)
  const sHi = evalPt(x.hi)
  let lo = Math.min(sLo.lo, sHi.lo)
  let hi = Math.max(sLo.hi, sHi.hi)
  if (x.lo <= halfPi.hi && x.hi >= halfPi.lo) hi = 1.0
  if (x.lo === 0 || x.hi >= piV.lo) lo = Math.min(lo, 0)
  return ivNew(Math.max(0, lo), Math.min(1, hi))
}

function cosIvAny(x: Iv): Iv {
  if (x.hi - x.lo > 4 * Math.PI) {
    throw new Error(`cosIvAny domain guard: interval width must be <= 4*pi`)
  }
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const y = ivSub(x, ivMul(ivPoint(kShift), twoPi))
  let lo = 1.0
  let hi = -1.0
  for (let k = -2; k <= 6; k++) {
    const ps = ivMul(ivPoint(k), piV)
    const pe = ivMul(ivPoint(k + 1), piV)
    const a = Math.max(y.lo, ps.lo)
    const b = Math.min(y.hi, pe.hi)
    if (a <= b) {
      const uLo = Math.max(0, ivSub(ivPoint(a), ps).lo)
      const uHi = Math.min(piV.hi, ivSub(ivPoint(b), ps).hi)
      if (uLo <= uHi) {
        const c = cosIvOn0Pi(ivNew(uLo, uHi))
        const val = (k & 1) === 0 ? c : ivNeg(c)
        lo = Math.min(lo, val.lo)
        hi = Math.max(hi, val.hi)
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

function sinIvAny(x: Iv): Iv {
  if (x.hi - x.lo > 4 * Math.PI) {
    throw new Error(`sinIvAny domain guard: interval width must be <= 4*pi`)
  }
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const kShift = Math.floor(x.lo / (2 * Math.PI))
  const y = ivSub(x, ivMul(ivPoint(kShift), twoPi))
  let lo = 1.0
  let hi = -1.0
  for (let k = -2; k <= 6; k++) {
    const ps = ivMul(ivPoint(k), piV)
    const pe = ivMul(ivPoint(k + 1), piV)
    const a = Math.max(y.lo, ps.lo)
    const b = Math.min(y.hi, pe.hi)
    if (a <= b) {
      const uLo = Math.max(0, ivSub(ivPoint(a), ps).lo)
      const uHi = Math.min(piV.hi, ivSub(ivPoint(b), ps).hi)
      if (uLo <= uHi) {
        const s = sinIvOn0Pi(ivNew(uLo, uHi))
        const val = (k & 1) === 0 ? s : ivNeg(s)
        lo = Math.min(lo, val.lo)
        hi = Math.max(hi, val.hi)
      }
    }
  }
  return ivNew(Math.max(-1, lo), Math.min(1, hi))
}

export function besselISignedIv(kSigned: number, x: Iv): Iv {
  const k = Math.abs(kSigned)
  const evalPt = (s: number): Iv => {
    const negSign = s < 0 && (k & 1) === 1
    const a = Math.abs(s)
    const halfA = ivScalePow2(ivPoint(a), 0.5)
    const q = ivSq(halfA)
    let factK = IV_ONE
    for (let j = 2; j <= k; j++) factK = ivMul(factK, ivPoint(j))
    let term = ivDiv(ivPow(halfA, k), factK)
    let sum = term
    const maxM = 20
    for (let m = 1; m <= maxM; m++) {
      term = ivDiv(ivMul(term, q), ivPoint(m * (m + k)))
      sum = ivAdd(sum, term)
    }
    const r = ivDiv(q, ivPoint((maxM + 1) * (maxM + 1 + k)))
    const rem = ivDiv(ivMul(term, r), ivSub(IV_ONE, r))
    const pos = ivNew(sum.lo, ivAdd(sum, rem).hi)
    return negSign ? ivNeg(pos) : pos
  }
  const vLo = evalPt(x.lo)
  const vHi = evalPt(x.hi)
  let lo = Math.min(vLo.lo, vHi.lo)
  let hi = Math.max(vLo.hi, vHi.hi)
  if (x.lo < 0 && x.hi > 0) {
    const v0 = k === 0 ? 1.0 : 0.0
    lo = Math.min(lo, v0)
    hi = Math.max(hi, v0)
  }
  return ivNew(lo, hi)
}

export function su2C0Iv(betaIv: Iv): Iv {
  const evalPt = (b: number): Iv => {
    const a = Math.abs(b)
    if (a < 1e-6) {
      const a2 = ivSq(ivPoint(a))
      const lo = ivAdd(IV_ONE, ivScalePow2(a2, 0.125))
      const hi = ivAdd(lo, ivDiv(ivSq(a2), ivPoint(190)))
      return ivNew(lo.lo, hi.hi)
    }
    const aIv = ivPoint(a)
    return ivDiv(ivMul(ivPoint(2), besselISignedIv(1, aIv)), aIv)
  }
  const v1 = evalPt(betaIv.lo)
  const v2 = evalPt(betaIv.hi)
  let lo = Math.min(v1.lo, v2.lo)
  const hi = Math.max(v1.hi, v2.hi)
  if (betaIv.lo <= 0 && betaIv.hi >= 0) lo = Math.min(lo, 1.0)
  return ivNew(lo, hi)
}

export function su3C0Iv(betaIv: Iv): Iv {
  const xIv = ivDiv(betaIv, ivPoint(3))
  let sum = IV_ZERO
  const nCut = 7
  for (let n = -nCut; n <= nCut; n++) {
    const a00 = besselISignedIv(n, xIv)
    const a01 = besselISignedIv(n + 1, xIv)
    const a02 = besselISignedIv(n + 2, xIv)
    const a10 = besselISignedIv(n - 1, xIv)
    const a20 = besselISignedIv(n - 2, xIv)
    const det = ivAdd(
      ivSub(
        ivMul(a00, ivSub(ivMul(a00, a00), ivMul(a01, a10))),
        ivMul(a01, ivSub(ivMul(a10, a00), ivMul(a01, a20))),
      ),
      ivMul(a02, ivSub(ivMul(a10, a10), ivMul(a00, a20))),
    )
    sum = ivAdd(sum, det)
  }
  const xmax = ivPoint(Math.max(Math.abs(xIv.lo), Math.abs(xIv.hi)))
  if (xmax.hi > 3.0) {
    throw new Error(`su3C0Iv domain guard: |beta/3| must be <= 3.0`)
  }
  const tailHi = ivMul(ivPoint(24), ivPow(besselISignedIv(nCut - 1, xmax), 3)).hi
  return ivNew(Math.max(1e-12, fastDown(sum.lo - tailHi)), fastUp(sum.hi + tailHi))
}

function ivAbs(v: Iv): Iv {
  if (v.lo >= 0) return v
  if (v.hi <= 0) return ivNeg(v)
  return ivNew(0, Math.max(Math.abs(v.lo), Math.abs(v.hi)))
}

export function su2CenteredLinfNormIv(betaIv: Iv): Iv {
  const c0 = su2C0Iv(betaIv)
  const a1 = ivAbs(ivSub(ivDiv(expIvAny(betaIv), c0), IV_ONE))
  const a2 = ivAbs(ivSub(ivDiv(expIvAny(ivNeg(betaIv)), c0), IV_ONE))
  return ivNew(Math.max(a1.lo, a2.lo), Math.max(a1.hi, a2.hi))
}

export function su3CenteredLinfNormIv(betaIv: Iv): Iv {
  const c0 = su3C0Iv(betaIv)
  const a1 = ivAbs(ivSub(ivDiv(expIvAny(betaIv), c0), IV_ONE))
  const a2 = ivAbs(ivSub(ivDiv(expIvAny(ivScalePow2(betaIv, -0.5)), c0), IV_ONE))
  return ivNew(Math.max(a1.lo, a2.lo), Math.max(a1.hi, a2.hi))
}

export function su2CenteredLpNormsIv(betaIv: Iv, nBins: number): { c0: Iv; l2: Iv; l4: Iv } {
  const piV = piIv()
  const twoOverPi = ivDiv(ivPoint(2), piV)
  const nIv = ivPoint(nBins)
  const c0 = su2C0Iv(betaIv)
  let s2Lo = 0
  let s2Hi = 0
  let s4Lo = 0
  let s4Hi = 0
  for (let i = 0; i < nBins; i++) {
    const ta = i === 0 ? 0 : ivDiv(ivMul(piV, ivPoint(i)), nIv).lo
    const tb = i + 1 === nBins ? piV.hi : ivDiv(ivMul(piV, ivPoint(i + 1)), nIv).hi
    const th = ivNew(ta, tb)
    const dth = ivSub(ivPoint(tb), ivPoint(ta))
    const w = ivMul(ivMul(twoOverPi, ivSq(sinIvOn0Pi(th))), dth)
    const f = ivSub(ivDiv(expIvAny(ivMul(betaIv, cosIvOn0Pi(th))), c0), IV_ONE)
    const f2 = ivSq(f)
    const f4 = ivSq(f2)
    const t2 = ivMul(w, f2)
    const t4 = ivMul(w, f4)
    s2Lo = ivAdd(ivPoint(s2Lo), ivPoint(t2.lo)).lo
    s2Hi = ivAdd(ivPoint(s2Hi), ivPoint(t2.hi)).hi
    s4Lo = ivAdd(ivPoint(s4Lo), ivPoint(t4.lo)).lo
    s4Hi = ivAdd(ivPoint(s4Hi), ivPoint(t4.hi)).hi
  }
  return {
    c0,
    l2: ivSqrt(ivNew(Math.max(0, s2Lo), s2Hi)),
    l4: ivSqrt(ivSqrt(ivNew(Math.max(0, s4Lo), s4Hi))),
  }
}

export function su3CenteredLpNormsIv(betaIv: Iv, nGrid: number): { c0: Iv; l2: Iv; l4: Iv } {
  const piV = piIv()
  const twoPi = ivScalePow2(piV, 2)
  const xIv = ivDiv(betaIv, ivPoint(3))
  const c0 = su3C0Iv(betaIv)
  const wPref = ivDiv(ivPoint(8), ivMul(ivPoint(3), ivSq(piV)))
  const nIv = ivPoint(nGrid)
  const half = ivPoint(0.5)
  const two = ivPoint(2)
  let s2Lo = 0
  let s2Hi = 0
  let s4Lo = 0
  let s4Hi = 0
  for (let i = 0; i < nGrid; i++) {
    const a1 = i === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(i)), nIv).lo
    const b1 = i + 1 === nGrid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(i + 1)), nIv).hi
    const t1 = ivNew(a1, b1)
    const dt1 = ivSub(ivPoint(b1), ivPoint(a1))
    const c1 = cosIvAny(t1)
    for (let j = 0; j < nGrid; j++) {
      const a2 = j === 0 ? 0 : ivDiv(ivMul(twoPi, ivPoint(j)), nIv).lo
      const b2 = j + 1 === nGrid ? twoPi.hi : ivDiv(ivMul(twoPi, ivPoint(j + 1)), nIv).hi
      const t2 = ivNew(a2, b2)
      const dt2 = ivSub(ivPoint(b2), ivPoint(a2))
      const c2 = cosIvAny(t2)
      const c3 = cosIvAny(ivAdd(t1, t2))
      const s12 = ivSq(sinIvAny(ivMul(ivSub(t1, t2), half)))
      const s13 = ivSq(sinIvAny(ivMul(ivAdd(ivMul(two, t1), t2), half)))
      const s23 = ivSq(sinIvAny(ivMul(ivAdd(t1, ivMul(two, t2)), half)))
      const wCell = ivMul(ivMul(ivMul(ivMul(ivMul(wPref, s12), s13), s23), dt1), dt2)
      const f = ivSub(ivDiv(expIvAny(ivMul(xIv, ivAdd(ivAdd(c1, c2), c3))), c0), IV_ONE)
      const f2 = ivSq(f)
      const f4 = ivSq(f2)
      const t2v = ivMul(wCell, f2)
      const t4v = ivMul(wCell, f4)
      s2Lo = ivAdd(ivPoint(s2Lo), ivPoint(t2v.lo)).lo
      s2Hi = ivAdd(ivPoint(s2Hi), ivPoint(t2v.hi)).hi
      s4Lo = ivAdd(ivPoint(s4Lo), ivPoint(t4v.lo)).lo
      s4Hi = ivAdd(ivPoint(s4Hi), ivPoint(t4v.hi)).hi
    }
  }
  return {
    c0,
    l2: ivSqrt(ivNew(Math.max(0, s2Lo), s2Hi)),
    l4: ivSqrt(ivSqrt(ivNew(Math.max(0, s4Lo), s4Hi))),
  }
}

// =================================================================================================
// PART 1: NON-HERMITIAN A_fluct != 0 FADDEEV-POPOV SINGULAR-VALUE FLOOR
// =================================================================================================

export interface NonHermitianFpBounds {
  readonly cFpBgLo: number
  readonly ostrowski48PenHi: number
  readonly ostrowskiAnLo: number
  readonly fanHoffmanLo: number
}

export function evalNonHermitianFpBoundsIv(deltaBg: number, deltaF: number): NonHermitianFpBounds {
  const c0 = ivPoint(C_FP_ZERO_IV)
  const kgh = ivPoint(K_GH)
  const dbg = ivPoint(deltaBg)
  const df = ivPoint(deltaF)
  const margin = ivSub(ivSqrt(c0), ivMul(ivMul(ivPoint(2), ivSqrt(kgh)), dbg))
  if (margin.lo <= 0) {
    return { cFpBgLo: -1, ostrowski48PenHi: Infinity, ostrowskiAnLo: -1, fanHoffmanLo: -1 }
  }
  const cFpBg = ivSq(margin)
  const psiHi = ivAdd(df, ivScalePow2(ivPow(df, 3), 0.125)).hi
  const ostPenHi = ivMul(ivPoint(48), ivPoint(psiHi)).hi
  const ostAnLo = ivSub(cFpBg, ivPoint(ostPenHi)).lo
  const alphaEven = ivSub(IV_ONE, ivScalePow2(ivSq(df), 0.5))
  const fhLo = ivSub(
    ivMul(alphaEven, cFpBg),
    ivMul(ivMul(ivPoint(4), ivSqrt(ivMul(ivPoint(3), cFpBg))), df),
  ).lo
  return { cFpBgLo: cFpBg.lo, ostrowski48PenHi: ostPenHi, ostrowskiAnLo: ostAnLo, fanHoffmanLo: fhLo }
}

export function certifyNonHermitianGribovHorizonIv(): { deltaGribovNh: number; deltaGribovHerm: number } {
  let lo = 0.01
  let hi = 0.2
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi)
    if (evalNonHermitianFpBoundsIv(mid, mid).fanHoffmanLo > 0) lo = mid
    else hi = mid
  }
  const deltaGribovNh = Math.floor(lo * 10000) / 10000
  const deltaGribovHerm = ivDiv(ivSqrt(ivPoint(C_FP_ZERO_IV)), ivMul(ivPoint(2), ivSqrt(ivPoint(K_GH)))).lo
  return { deltaGribovNh, deltaGribovHerm }
}

/** Direct SU(2) quaternion exponential & logarithm for independent TS verification of link FD + polar map. */
type Quat = [number, number, number, number] // w + i x + j y + k z

function qMul(a: Quat, b: Quat): Quat {
  return [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]
}

function qConj(a: Quat): Quat {
  return [a[0], -a[1], -a[2], -a[3]]
}

/** Map coordinate vector v in R^3 (||A||_K = 0.5 ||v||_2, exp(i sum v_a T^a)) to unit quaternion. */
function su2ExpCoords(v: [number, number, number]): Quat {
  const nrm = Math.hypot(v[0], v[1], v[2])
  const half = 0.5 * nrm
  if (half < 1e-12) return [1 - 0.5 * half * half, 0.5 * v[0], 0.5 * v[1], 0.5 * v[2]]
  const s = Math.sin(half) / nrm
  return [Math.cos(half), v[0] * s, v[1] * s, v[2] * s]
}

function su2LogCoords(q: Quat): [number, number, number] {
  const vn = Math.hypot(q[1], q[2], q[3])
  if (vn < 1e-14) return [2 * q[1], 2 * q[2], 2 * q[3]]
  const ang = 2 * Math.atan2(vn, q[0])
  const s = ang / vn
  return [q[1] * s, q[2] * s, q[3] * s]
}

/** Independent TS verification of SU(2) non-Hermitian link variation B_-(ad_A) w_x - B_+(ad_A) Ad(U_bg) w_y. */
export function verifySu2NonHermitianLinkFdTs(
  deltaBg: number,
  deltaFluct: number,
  corruptSign = false,
): number {
  const mk = (seed: number, normK: number): [number, number, number] => {
    const raw: [number, number, number] = [
      Math.sin(seed),
      Math.sin(1.13 + seed),
      Math.sin(2.26 + seed),
    ]
    const n = Math.hypot(raw[0], raw[1], raw[2])
    const sc = (2 * normK) / n
    return [raw[0] * sc, raw[1] * sc, raw[2] * sc]
  }
  const vBg = mk(0.41, deltaBg)
  const vFl = mk(1.73, deltaFluct)
  const wx = mk(2.29, 0.35)
  const wy = mk(3.11, 0.31)
  const uBg = su2ExpCoords(vBg)
  const eA = su2ExpCoords(vFl)
  // Ad(uBg) wy: conjugate quaternion (0, wy) by uBg
  const wyQ: Quat = [0, wy[0], wy[1], wy[2]]
  const adWyQ = qMul(qMul(uBg, wyQ), qConj(uBg))
  const adWy: [number, number, number] = [adWyQ[1], adWyQ[2], adWyQ[3]]

  // In quaternion isomorphism q(v) = cos(|v|/2) + (v/|v|) sin(|v|/2), [q_1, q_2] = +2 (v_1 x v_2),
  // so ad_A(u) = +(vFl x u) and B_-(ad_A) u = u_par + (theta/2)/tan(theta/2) u_perp - (1/2) (vFl x u).
  const cross = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
  const applyB = (u: [number, number, number], isPlus: boolean): [number, number, number] => {
    const theta = Math.hypot(vFl[0], vFl[1], vFl[2])
    const sgn = (isPlus ? 1 : -1) * (corruptSign ? -1 : 1)
    const adU = cross(vFl, u)
    if (theta < 1e-12) return [u[0] + 0.5 * sgn * adU[0], u[1] + 0.5 * sgn * adU[1], u[2] + 0.5 * sgn * adU[2]]
    const dot = (vFl[0] * u[0] + vFl[1] * u[1] + vFl[2] * u[2]) / (theta * theta)
    const evenFac = (0.5 * theta) / Math.tan(0.5 * theta)
    const out: [number, number, number] = [0, 0, 0]
    for (let i = 0; i < 3; i++) {
      const uPar = dot * vFl[i]!
      const uPerp = u[i]! - uPar
      out[i] = uPar + evenFac * uPerp + 0.5 * sgn * adU[i]!
    }
    return out
  }
  const bmWx = applyB(wx, false)
  const bpWy = applyB(adWy, true)
  const daAn: [number, number, number] = [bmWx[0] - bpWy[0], bmWx[1] - bpWy[1], bmWx[2] - bpWy[2]]

  const evalAt = (t: number): [number, number, number] => {
    const ex = su2ExpCoords([t * wx[0], t * wx[1], t * wx[2]])
    const ey = su2ExpCoords([-t * adWy[0], -t * adWy[1], -t * adWy[2]])
    return su2LogCoords(qMul(qMul(ex, eA), ey))
  }
  const h1 = 1e-4
  const h2 = 5e-5
  const p1 = evalAt(h1)
  const m1 = evalAt(-h1)
  const p2 = evalAt(h2)
  const m2 = evalAt(-h2)
  let errSq = 0
  let refSq = 0
  for (let i = 0; i < 3; i++) {
    const d1 = (p1[i]! - m1[i]!) / (2 * h1)
    const d2 = (p2[i]! - m2[i]!) / (2 * h2)
    const fd = (4 * d2 - d1) / 3
    errSq += (fd - daAn[i]!) ** 2
    refSq += daAn[i]! ** 2
  }
  return Math.sqrt(errSq) / Math.max(Math.sqrt(refSq), 1e-12)
}

// =================================================================================================
// PART 2: NONLINEAR 16-TO-1 BLOCK-AVERAGING MAP REMAINDER & JACOBIAN BOUNDS
// =================================================================================================

export function certifyCNlUbIv(nColors: number, deltaMax: number): number {
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(ivPoint(3)))
  const dIv = ivPoint(deltaMax)
  const r0Sq = ivSq(r0)
  const dSq = ivSq(dIv)
  const sBar = ivRat(17, 4)
  const sSq = ivMul(ivMul(ivSq(sBar), r0Sq), dSq)
  const eCoeff = ivMul(ivRat(593, 16), r0Sq)
  const eIv = ivMul(eCoeff, dSq)
  if (!(eIv.hi < 1.0 && sSq.hi < 1.0)) {
    throw new Error(`deltaMax=${deltaMax} exceeds real-axis polar invertibility disk e = (593/16) r_0^2 delta^2 < 1`)
  }
  const bchLead = ivRat(59, 8)
  const tailExp = ivMul(
    ivMul(ivMul(ivRat(89, 6), r0Sq), dIv),
    expIvNonneg(ivMul(ivMul(ivPoint(6), r0), dIv)),
  )
  const sqrt1MinusE = ivSqrt(ivSub(IV_ONE, eIv))
  const hErrOverDSq = ivDiv(eCoeff, ivMul(sqrt1MinusE, ivAdd(IV_ONE, sqrt1MinusE)))
  const hErr = ivMul(hErrOverDSq, dSq)
  const polarSkewTerm = ivMul(ivMul(sBar, hErrOverDSq), dIv)
  const oneMinusSSq = ivSub(IV_ONE, sSq)
  const denomLog = ivMul(ivMul(ivPoint(6), oneMinusSSq), ivSqrt(oneMinusSSq))
  const logTerm = ivDiv(
    ivMul(ivMul(ivMul(ivPow(sBar, 3), r0Sq), dIv), ivAdd(IV_ONE, hErr)),
    denomLog,
  )
  return ivAdd(ivAdd(ivAdd(bchLead, tailExp), polarSkewTerm), logTerm).hi
}

export function certifyCJacBoundsIv(nColors: number, deltaMax: number): {
  cJacLinkUb: number
  cJac1LoopUb: number
} {
  const dG = nColors * nColors - 1
  const nIv = ivPoint(nColors)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(ivPoint(3)))
  const dIv = ivPoint(deltaMax)
  const s = ivMul(ivMul(ivRat(17, 4), r0), dIv)
  const cG = ivMul(ivRat(19, 8), ivSq(r0))
  const denom = ivSub(ivSq(ivSub(IV_ONE, s)), ivMul(cG, ivSq(dIv)))
  if (!(denom.lo > 0)) {
    throw new Error(`deltaMax=${deltaMax} exceeds Jacobian Gram positivity radius`)
  }
  const cLink = ivDiv(ivMul(ivPoint(0.5 * dG), cG), denom)
  const c1Loop = ivDiv(cLink, nIv)
  return { cJacLinkUb: cLink.hi, cJac1LoopUb: c1Loop.hi }
}

/** Independent TS verification of SU(2) polar projection Q_block = S / sqrt(det S) on 16 synthetic paths. */
export function verifySu2PolarBlockMapTs(delta: number, skipPolar = false): {
  unitarityErr: number
  nlRemainderK: number
  cNlUb: number
  holds: boolean
} {
  let s: Quat = [0, 0, 0, 0]
  const lin: [number, number, number] = [0, 0, 0]
  for (let j = 0; j < 16; j++) {
    const hops = j === 0 ? 2 : j <= 12 ? 4 : 6
    let p: Quat = [1, 0, 0, 0]
    for (let step = 0; step < hops; step++) {
      const raw: [number, number, number] = [
        Math.sin(0.71 * j + 1.13 * step + 0.2),
        Math.cos(0.43 * j - 0.89 * step + 0.5),
        Math.sin(1.27 * j + 0.37 * step - 0.3),
      ]
      const n = Math.hypot(raw[0], raw[1], raw[2])
      const sc = (2 * delta) / n
      const v: [number, number, number] = [raw[0] * sc, raw[1] * sc, raw[2] * sc]
      p = qMul(p, su2ExpCoords(v))
      lin[0] += v[0] / 16
      lin[1] += v[1] / 16
      lin[2] += v[2] / 16
    }
    for (let k = 0; k < 4; k++) s[k] = s[k]! + p[k]! / 16
  }
  const nrm = Math.hypot(s[0], s[1], s[2], s[3])
  const q: Quat = skipPolar ? s : [s[0] / nrm, s[1] / nrm, s[2] / nrm, s[3] / nrm]
  const unitarityErr = Math.abs(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3] - 1)
  const lg = su2LogCoords(q)
  const nlRemainderK = 0.5 * Math.hypot(lg[0] - lin[0], lg[1] - lin[1], lg[2] - lin[2])
  const cNlUb = certifyCNlUbIv(2, delta)
  return {
    unitarityErr,
    nlRemainderK,
    cNlUb,
    holds: unitarityErr < 1e-12 && nlRemainderK <= cNlUb * delta * delta,
  }
}

// =================================================================================================
// PART 3: EXPLICIT 2-STEP ITERATED BALABAN RG COMPOSITION (a -> 2a -> 4a)
// =================================================================================================

export interface TsRgStep {
  readonly betaIn: number
  readonly gSqIn: number
  readonly rIn: number
  readonly cEffLo: number
  readonly peierlsRateLo: number
  readonly betaOutLo: number
  readonly gSqOutHi: number
  readonly eOutHi: number
  readonly rOutHi: number
}

export interface Ts2StepResult {
  readonly ok: boolean
  readonly step1?: TsRgStep
  readonly step2?: TsRgStep
}

function evalBosonicCoercivityIvTs(nColors: number, deltaIv: Iv): {
  c0Quad: Iv
  c0NlBoson: Iv
  kappaLf: Iv
} | null {
  const nIv = ivPoint(nColors)
  const lamIv = ivRat(Math.round(C_ALIAS_16_ZERO_IV * 1000), 1000)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(ivPoint(3)))
  const xF1 = ivMul(ivMul(ivPoint(3), r0), deltaIv)
  const curvInner = ivSub(IV_ONE, ivDiv(ivSq(xF1), ivPoint(12)))
  if (curvInner.lo <= 0) return null
  const strangPen = ivMul(ivRat(5, 6), ivSq(deltaIv))
  const effSqrtLam = ivMul(ivSub(ivSqrt(curvInner), strangPen), ivSqrt(lamIv))
  const margin = ivSub(effSqrtLam, ivMul(ivSqrt(ivRat(8, 3)), deltaIv))
  if (margin.lo <= 0) return null
  const c0Quad = ivDiv(lamIv, nIv)
  const c0NlBoson = ivDiv(ivSq(margin), nIv)
  const cCurv = ivPoint(nColors === 2 ? 12 : 9)
  const curvLf = ivSub(IV_ONE, ivDiv(ivSq(deltaIv), cCurv))
  if (curvLf.lo <= 0) return null
  return { c0Quad, c0NlBoson, kappaLf: ivDiv(curvLf, nIv) }
}

export function evaluate2StepBalabanTs(
  nColors: number,
  beta0: number,
  delta0: number,
  deltaGribovNh: number,
  deltaJacHorizon: number,
  cJac1LoopUb: number,
  lnMuAllHi: number,
  targetRatio = 0.1,
  mutateRadiusInflation = 1.0,
): Ts2StepResult {
  const rAdmMax = Math.min(deltaGribovNh, deltaJacHorizon)
  if (!(delta0 > 0 && delta0 < rAdmMax)) return { ok: false }
  const nIv = ivPoint(nColors)
  const piV = piIv()
  const ln2Iv = lnIvPos(ivPoint(2))
  const b0Iv = ivDiv(ivMul(ivPoint(11), nIv), ivMul(ivPoint(48), ivSq(piV)))
  const b1Iv = ivDiv(
    ivMul(ivPoint(34), ivSq(nIv)),
    ivMul(ivPoint(3), ivSq(ivMul(ivPoint(16), ivSq(piV)))),
  )
  const delta1LoopBeta = ivMul(ivMul(ivMul(ivPoint(4), nIv), b0Iv), ln2Iv)
  // Exact 2-loop beta shift: Delta(1/g^2) = -2 b_1 g^2 ln 2 => Delta beta = -8 N^2 b_1 ln 2 / beta
  const cRemNum = ivAdd(
    ivMul(ivMul(ivMul(ivPoint(8), ivSq(nIv)), b1Iv), ln2Iv),
    ivMul(ivPoint(0.25), nIv),
  )
  const thetaIv = ivRat(Math.round(targetRatio * 1000), 1000)
  const cNlStep1Iv = ivMul(ivPoint(mutateRadiusInflation), ivPoint(certifyCNlUbIv(nColors, delta0)))

  const b0Step = ivPoint(beta0)
  const d0Iv = ivRat(Math.round(delta0 * 10000), 10000)
  const bos1 = evalBosonicCoercivityIvTs(nColors, d0Iv)
  if (!bos1) return { ok: false }
  const fh1Lo = evalNonHermitianFpBoundsIv(delta0, delta0).fanHoffmanLo
  if (!(fh1Lo > 0)) return { ok: false }
  const cFpNh1 = ivMul(ivPoint(C_FP_QUAD_LO_HERM_UB), ivDiv(ivPoint(C_FP_ZERO_IV), ivPoint(fh1Lo)))
  const fpShift1 = ivDiv(ivMul(cFpNh1, nIv), b0Step)
  const cJac1Ub = certifyCJacBoundsIv(nColors, delta0).cJac1LoopUb
  const jacShift1 = ivDiv(ivMul(ivPoint(Math.max(cJac1Ub, cJac1LoopUb)), nIv), b0Step)
  const cEff1 = ivSub(ivSub(bos1.c0NlBoson, fpShift1), jacShift1)
  const cTarget = ivMul(thetaIv, bos1.c0Quad)
  if (!(cEff1.lo >= cTarget.hi)) return { ok: false }
  const peierls1 = ivSub(
    ivMul(ivMul(ivDiv(b0Step, lnIvPos(b0Step)), bos1.kappaLf), ivSq(d0Iv)),
    ivPoint(lnMuAllHi),
  )
  if (!(peierls1.lo >= 1.0)) return { ok: false }
  const beta1 = ivSub(ivSub(b0Step, delta1LoopBeta), ivDiv(cRemNum, b0Step))
  if (!(beta1.lo > 10)) return { ok: false }
  const gSq0 = ivDiv(ivMul(ivPoint(2), nIv), b0Step)
  const gSq1 = ivDiv(ivMul(ivPoint(2), nIv), beta1)
  const polyTail1 = ivDiv(ivDiv(IV_ONE, expIvNonneg(ivPoint(peierls1.lo))), b0Step)
  const irr1 = ivMul(ivMul(ivRat(5, 6), bos1.c0Quad), ivSq(d0Iv))
  const e1Out = ivAdd(ivAdd(ivAdd(irr1, fpShift1), jacShift1), polyTail1)
  const loopDist1 = ivDiv(ivAdd(ivAdd(fpShift1, jacShift1), polyTail1), ivPoint(cEff1.lo))
  const r1Out = ivAdd(
    ivMul(ivMul(d0Iv, ivSqrt(ivDiv(b0Step, beta1))), ivAdd(IV_ONE, loopDist1)),
    ivMul(cNlStep1Iv, ivSq(d0Iv)),
  )

  const r1Val = r1Out.hi
  if (!(r1Val < rAdmMax)) return { ok: false }
  const b1Step = ivPoint(beta1.lo)
  const r1Iv = ivPoint(r1Val)
  const bos2 = evalBosonicCoercivityIvTs(nColors, r1Iv)
  if (!bos2) return { ok: false }
  const fh2Lo = evalNonHermitianFpBoundsIv(r1Val, r1Val).fanHoffmanLo
  if (!(fh2Lo > 0)) return { ok: false }
  const cFpNh2 = ivMul(ivPoint(C_FP_QUAD_LO_HERM_UB), ivDiv(ivPoint(C_FP_ZERO_IV), ivPoint(fh2Lo)))
  const fpShift2 = ivDiv(ivMul(cFpNh2, nIv), b1Step)
  const cJac2Ub = certifyCJacBoundsIv(nColors, r1Val).cJac1LoopUb
  const jacShift2 = ivDiv(ivMul(ivPoint(Math.max(cJac2Ub, cJac1LoopUb)), nIv), b1Step)
  const inhE1 = ivAdd(ivScalePow2(irr1, 0.25), polyTail1)
  const cEff2 = ivSub(ivSub(ivSub(bos2.c0NlBoson, fpShift2), jacShift2), inhE1)
  if (!(cEff2.lo >= cTarget.hi)) return { ok: false }
  const peierls2 = ivSub(
    ivMul(ivMul(ivDiv(b1Step, lnIvPos(b1Step)), bos2.kappaLf), ivSq(r1Iv)),
    ivPoint(lnMuAllHi),
  )
  if (!(peierls2.lo >= 1.0)) return { ok: false }
  const beta2 = ivSub(ivSub(b1Step, delta1LoopBeta), ivDiv(cRemNum, b1Step))
  if (!(beta2.lo > 10)) return { ok: false }
  const gSq2 = ivDiv(ivMul(ivPoint(2), nIv), beta2)
  const polyTail2 = ivDiv(ivDiv(IV_ONE, expIvNonneg(ivPoint(peierls2.lo))), b1Step)
  const irr2 = ivMul(ivMul(ivRat(5, 6), bos1.c0Quad), ivSq(r1Iv))
  const e2Out = ivAdd(ivAdd(ivAdd(ivAdd(irr2, fpShift2), jacShift2), polyTail2), inhE1)
  const loopDist2 = ivDiv(ivAdd(ivAdd(fpShift2, jacShift2), polyTail2), ivPoint(cEff2.lo))
  const cNlStep2Iv = ivMul(ivPoint(mutateRadiusInflation), ivPoint(certifyCNlUbIv(nColors, r1Val)))
  const r2Out = ivAdd(
    ivMul(ivMul(r1Iv, ivSqrt(ivDiv(b1Step, beta2))), ivAdd(IV_ONE, loopDist2)),
    ivMul(cNlStep2Iv, ivSq(r1Iv)),
  )

  return {
    ok: true,
    step1: {
      betaIn: beta0,
      gSqIn: gSq0.hi,
      rIn: delta0,
      cEffLo: cEff1.lo,
      peierlsRateLo: peierls1.lo,
      betaOutLo: beta1.lo,
      gSqOutHi: gSq1.hi,
      eOutHi: e1Out.hi,
      rOutHi: r1Out.hi,
    },
    step2: {
      betaIn: beta1.lo,
      gSqIn: gSq1.hi,
      rIn: r1Val,
      cEffLo: cEff2.lo,
      peierlsRateLo: peierls2.lo,
      betaOutLo: beta2.lo,
      gSqOutHi: gSq2.hi,
      eOutHi: e2Out.hi,
      rOutHi: r2Out.hi,
    },
  }
}

// =================================================================================================
// PART 4: SYMANZIK-IMPROVED D_4 + 2-CONNECTED IRREDUCIBLE CLUSTER STRONG-COUPLING PUSH
// =================================================================================================

export function computeMuHaarIvTs(): { hHaar: Iv; muHaar: Iv; muAll: Iv; lnMuAll: Iv } {
  let lo = 1.13
  let hi = 1.15
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo + hi)
    const mIv = ivPoint(mid)
    const fIv = ivSub(ivSub(ivPow(mIv, 7), ivPow(mIv, 3)), IV_ONE)
    if (fIv.hi <= 0) lo = mid
    else if (fIv.lo >= 0) hi = mid
    else break
  }
  const uHaar = ivNew(lo, hi)
  const hHaar = ivPow(uHaar, 3)
  const muHaar = ivDiv(IV_ONE, ivDiv(ivSub(uHaar, IV_ONE), ivSq(hHaar)))
  const muAll = ivDiv(ivPow(ivPoint(14), 14), ivPow(ivPoint(13), 13))
  return { hHaar, muHaar, muAll, lnMuAll: lnIvPos(muAll) }
}

function solveMixedHaarQTs(zT: Iv, zR: Iv, hHaar: Iv): Iv | null {
  const h2 = ivSq(hHaar)
  const h3 = ivPow(hHaar, 3)
  const rhsLo = ivAdd(IV_ONE, hHaar).lo
  const checkQ = (q: number): boolean => {
    if (q <= 0) return false
    const qIv = ivPoint(q)
    const tBase = ivAdd(IV_ONE, ivDiv(ivMul(zT, h2), qIv))
    const rBase = ivAdd(IV_ONE, ivDiv(ivMul(zR, h3), qIv))
    const triParent = ivMul(ivPow(tBase, 7), ivPow(rBase, 16))
    const rhomParent = ivMul(ivPow(tBase, 8), ivPow(rBase, 15))
    return triParent.hi <= rhsLo && rhomParent.hi <= rhsLo
  }
  if (!checkQ(0.992)) return null
  let lo = 1e-12
  let hi = 0.992
  for (let i = 0; i < 48; i++) {
    const mid = 0.5 * (lo + hi)
    if (checkQ(mid)) hi = mid
    else lo = mid
  }
  return ivNew(lo, hi)
}

export function evalSymanzikFp2ConnIvTs(
  nColors: number,
  beta: number,
  cRhom: number,
  isSmoke: boolean,
): { ok: boolean; cWeight: number; lhsHi: number; rhsLo: number } {
  const { hHaar, muHaar } = computeMuHaarIvTs()
  const cTri = 1 - 6 * cRhom
  const bIv = ivRat(Math.round(beta * 1000), 1000)
  const su2Bins = isSmoke ? 512 : 1024
  const su3Grid = isSmoke ? 48 : 72
  const nIv = ivPoint(nColors)
  const deltaMass = ivRat(2, 1000)
  const eD = expIvNonneg(deltaMass)
  const h3 = ivPow(hHaar, 3)
  const h4 = ivPow(hHaar, 4)

  const evalLp = (b: Iv) =>
    nColors === 2 ? su2CenteredLpNormsIv(b, su2Bins) : su3CenteredLpNormsIv(b, su3Grid)

  if (cRhom === 0) {
    const { l2, l4 } = evalLp(bIv)
    const w4 = ivDiv(ivPow(l2, 4), ivSq(nIv))
    const w6 = ivDiv(ivPow(l2, 6), ivPow(nIv, 4))
    let bestOk = false
    let bestC = 1.15
    let bestLhs = Infinity
    let bestRhs = 0
    let bestRatio = Infinity
    for (let ic = 102; ic <= 260; ic++) {
      const cIv = ivRat(ic, 100)
      const rhsIv = ivSub(ivCbrtNonneg(ivSq(cIv)), IV_ONE)
      if (rhsIv.lo <= 0) continue
      const ce = ivMul(cIv, eD)
      const q = ivMul(ivMul(ce, l4), muHaar)
      if (q.hi >= 0.995) continue
      const t4 = ivMul(ivMul(ivPoint(12), ivPow(ce, 4)), w4)
      const t6 = ivMul(ivMul(ivPoint(72), ivPow(ce, 6)), w6)
      const t7p = ivDiv(
        ivMul(ivMul(ivMul(ivMul(ivPoint(4), h3), ivPow(ce, 7)), ivPow(l4, 7)), ivPow(muHaar, 6)),
        ivSub(IV_ONE, q),
      )
      const lhsHi = ivAdd(ivAdd(t4, t6), t7p).hi
      const rel = lhsHi / rhsIv.lo
      if (rel < bestRatio) {
        bestRatio = rel
        bestC = ic / 100
        bestLhs = lhsHi
        bestRhs = rhsIv.lo
      }
      if (lhsHi < rhsIv.lo) {
        bestOk = true
        bestC = ic / 100
        bestLhs = lhsHi
        bestRhs = rhsIv.lo
        break
      }
    }
    return { ok: bestOk, cWeight: bestC, lhsHi: bestLhs, rhsLo: bestRhs }
  }

  const bTri = ivMul(bIv, ivRat(Math.round(cTri * 1000), 1000))
  const bRhom = ivMul(bIv, ivRat(Math.round(cRhom * 1000), 1000))
  const { l2: l2T, l4: l4T } = evalLp(bTri)
  const { l2: l2R } = evalLp(bRhom)
  const linfR = nColors === 2 ? su2CenteredLinfNormIv(bRhom) : su3CenteredLinfNormIv(bRhom)
  const wPillow = ivDiv(ivMul(ivSq(l2T), l2R), nIv)
  const w4T = ivDiv(ivPow(l2T, 4), ivSq(nIv))
  const w6T = ivDiv(ivPow(l2T, 6), ivPow(nIv, 4))

  let bestOk = false
  let bestC = 1.15
  let bestLhs = Infinity
  let bestRhs = 0
  let bestRatio = Infinity
  for (let ic = 102; ic <= 260; ic++) {
    const cIv = ivRat(ic, 100)
    const rhsIv = ivSub(ivCbrtNonneg(ivSq(cIv)), IV_ONE)
    if (rhsIv.lo <= 0) continue
    const ceT = ivMul(cIv, eD)
    const ceR = ivMul(ivCbrtNonneg(ivPow(cIv, 4)), eD)
    const zT = ivMul(ceT, l4T)
    const zR = ivMul(ceR, linfR)
    const qPureT = ivMul(zT, muHaar)
    if (qPureT.hi >= 0.992) continue
    const sPureT = ivAdd(
      ivAdd(
        ivMul(ivMul(ivPoint(12), ivPow(ceT, 4)), w4T),
        ivMul(ivMul(ivPoint(72), ivPow(ceT, 6)), w6T),
      ),
      ivDiv(
        ivMul(ivMul(ivMul(ivMul(ivPoint(4), h3), ivPow(ceT, 7)), ivPow(l4T, 7)), ivPow(muHaar, 6)),
        ivSub(IV_ONE, qPureT),
      ),
    )
    const sPillow = ivMul(ivMul(ivMul(ivPoint(20), ivSq(ceT)), ceR), wPillow)
    const qMix1 = solveMixedHaarQTs(zT, zR, hHaar)
    if (!qMix1) continue
    const sRhomRoot = ivDiv(ivMul(ivMul(ivMul(ivPoint(16), zR), h4), ivPow(qMix1, 3)), ivSub(IV_ONE, qMix1))
    let sTriBestHi = Infinity
    for (const rVal of [1.25, 1.5, 2.0, 3.0, 5.0, 8.0, 12.0]) {
      const rIv = ivPoint(rVal)
      const qR = solveMixedHaarQTs(zT, ivMul(rIv, zR), hHaar)
      if (qR) {
        const cand = ivDiv(
          ivMul(ivMul(ivMul(ivDiv(ivPoint(8), rIv), zT), h3), ivPow(qR, 3)),
          ivSub(IV_ONE, qR),
        )
        if (cand.hi < sTriBestHi) sTriBestHi = cand.hi
      }
    }
    if (!Number.isFinite(sTriBestHi)) continue
    const lhsHi = ivAdd(ivAdd(ivAdd(sPureT, sPillow), sRhomRoot), ivPoint(sTriBestHi)).hi
    const rel = lhsHi / rhsIv.lo
    if (rel < bestRatio) {
      bestRatio = rel
      bestC = ic / 100
      bestLhs = lhsHi
      bestRhs = rhsIv.lo
    }
    if (lhsHi < rhsIv.lo) {
      bestOk = true
      bestC = ic / 100
      bestLhs = lhsHi
      bestRhs = rhsIv.lo
      break
    }
  }
  return { ok: bestOk, cWeight: bestC, lhsHi: bestLhs, rhsLo: bestRhs }
}

/** Independent TS audit of D_4 triangle/rhombus counts and exact 6:1 continuum F^2 normalization. */
export function auditD4SymanzikCountsTs(): {
  nTrisPerSite: number
  nRhombiPerSite: number
  nSquaresPerSite: number
  continuumRatio: number
} {
  const pos12: Array<[number, number, number, number]> = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        pos12.push(v)
      }
    }
  }
  const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!
  let nTris = 0
  let nRhombi = 0
  let nSquares = 0
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const d = dot(pos12[a]!, pos12[b]!)
      if (d === 0) nSquares++
      else if (d === 1 || d === -1) {
        nRhombi++
        if (d === 1) nTris++ // each unordered pair with dot=+1 gives 1 positive-root triangle
      }
    }
  }
  // Exact 32 triangles per site using the root-difference criterion matching Rust d4_tris_32:
  let trisExact = 0
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      if (dot(pos12[a]!, pos12[b]!) === 1) {
        const diff: [number, number, number, number] = [
          pos12[b]![0] - pos12[a]![0],
          pos12[b]![1] - pos12[a]![1],
          pos12[b]![2] - pos12[a]![2],
          pos12[b]![3] - pos12[a]![3],
        ]
        for (let c = 0; c < 12; c++) {
          const p = pos12[c]!
          const eqPos = p[0] === diff[0] && p[1] === diff[1] && p[2] === diff[2] && p[3] === diff[3]
          const eqNeg = p[0] === -diff[0] && p[1] === -diff[1] && p[2] === -diff[2] && p[3] === -diff[3]
          if (eqPos || eqNeg) trisExact++
        }
      }
    }
  }
  // Area(rhombus)^2 = 3, Area(triangle)^2 = 3/4 => continuum ratio = (48 * 3) / (32 * 3/4) = 6
  const continuumRatio = (nRhombi * 3) / (trisExact * 0.75)
  return {
    nTrisPerSite: trisExact,
    nRhombiPerSite: nRhombi,
    nSquaresPerSite: nSquares,
    continuumRatio,
  }
}
