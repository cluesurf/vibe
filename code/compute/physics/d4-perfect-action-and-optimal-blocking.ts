// Independent pure-TypeScript verification engine for:
//   Exact 4D D_4 Hasenfratz-Niedermayer Perfect Action & Convex-Optimized W(F_4) Multi-Path Blocking
//   1. Exact W(F_4)-Covariant 3-Weight Blocking Kernel (w_0, w_1, w_2) Moments, Real-Axis Polar
//      Remainder C_nl(w), 1-Loop Jacobian Bounds, Non-Hermitian Gribov Horizon, & 2-Step Balaban RG
//   2. Exact 49-Site W(F_4)-Symmetric 24-Cell Voronoi Blocking Kernel u_Vor(p) & Dispersion Check
//   3. Exact 3-Loop W(F_4)-Invariant D_4 Action Census (32 Tris + 48 Rhombi + 48 Twisted-6 Chairs,
//      Exact Continuum Normalization c_1 + 6 c_2 + 24 c_3 = 1) & Live Weighted SU(2) Polar Block Audit
//
// Zero external dependencies, zero PRNG, pure outward-rounded IEEE-754 interval arithmetic.

export const V221_SU2_BETA_UV_2STEP = 26989.0
export const V221_SU3_BETA_UV_2STEP = 47422.0
export const V221_SU2_BETA_UV_1STEP_NH = 6850.0
export const V221_SU3_BETA_UV_1STEP_NH = 10809.0
export const GAMMA_BLOCK = 3.0
export const GAMMA_GH = 3.0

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

// =================================================================================================
// 1. EXACT W(F_4)-COVARIANT 3-WEIGHT KERNEL MOMENTS, POLAR REMAINDER & 2-STEP BALABAN RG
// =================================================================================================

export interface KernelRat {
  readonly p0: number
  readonly p1: number
  readonly p2: number
  readonly q: number
}

export interface KernelMoments {
  readonly meanL: Iv
  readonly meanL2: Iv
  readonly bchLead: Iv
  readonly meanL3: Iv
  readonly lMax: number
  readonly eCoeff: Iv
  readonly parsevalW2: Iv
  readonly kBlock2: Iv
  readonly kGh: Iv
  readonly treeLoadCross16: Iv
  readonly treeLoad64: Iv
}

export function computeMuHaarIvTs(): { muHaar: Iv; muAll: Iv; lnMuAll: Iv } {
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
  const lnMuAll = lnIvPos(muAll)
  return { muHaar, muAll, lnMuAll }
}

export function computeKernelMomentsIv(k: KernelRat): KernelMoments {
  if (k.q <= 0 || k.p0 < 0 || k.p1 < 0 || k.p2 < 0 || k.p0 + 12 * k.p1 + 3 * k.p2 !== k.q) {
    throw new Error(`Invalid normalized W(F_4) kernel (${k.p0}, ${k.p1}, ${k.p2}) / ${k.q}`)
  }
  const meanL = ivRat(2 * k.p0 + 48 * k.p1 + 18 * k.p2, k.q)
  const meanL2 = ivRat(4 * k.p0 + 192 * k.p1 + 108 * k.p2, k.q)
  const bchLead = ivRat(k.p0 + 72 * k.p1 + 45 * k.p2, k.q)
  const meanL3 = ivRat(8 * k.p0 + 768 * k.p1 + 648 * k.p2, k.q)
  const lMax = k.p2 > 0 ? 6 : k.p1 > 0 ? 4 : 2
  const eCoeff = ivAdd(meanL2, ivSq(meanL))
  const parsevalW2 = ivRat(16 * (k.p0 * k.p0 + 12 * k.p1 * k.p1 + 3 * k.p2 * k.p2), k.q * k.q)
  const kBlock2 = ivRat(192 * (k.p1 * k.p1 + k.p2 * k.p2), k.q * k.q)
  const kGh = ivAdd(ivPoint(12), ivMul(ivPoint(GAMMA_GH), kBlock2))
  const treeLoadCross16 = ivRat(16 * (k.p1 + 2 * k.p2), k.q)
  const treeLoad64 = ivRat(64 * (k.p1 * k.p1 + 2 * k.p2 * k.p2), k.q * k.q)
  return {
    meanL,
    meanL2,
    bchLead,
    meanL3,
    lMax,
    eCoeff,
    parsevalW2,
    kBlock2,
    kGh,
    treeLoadCross16,
    treeLoad64,
  }
}

export function certifyCFpQuadLoUbIv(k: KernelRat, gDiagSupHi: number, cFpZero: number): number {
  const m = computeKernelMomentsIv(k)
  const gIv = ivPoint(gDiagSupHi)
  const gamIv = ivPoint(GAMMA_GH)
  const cIv = ivRat(Math.round(cFpZero * 1000), 1000)
  return ivAdd(
    ivAdd(ivMul(ivPoint(4), gIv), ivMul(m.treeLoadCross16, ivSqrt(ivMul(gamIv, gIv)))),
    ivDiv(ivMul(m.treeLoad64, gamIv), cIv),
  ).hi
}

export function certifyCNlWeightedIv(nColors: number, deltaMax: number, k: KernelRat): number | null {
  const m = computeKernelMomentsIv(k)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(ivPoint(3)))
  const dIv = ivPoint(deltaMax)
  const r0Sq = ivSq(r0)
  const dSq = ivSq(dIv)
  const sBar = m.meanL
  const sSq = ivMul(ivMul(ivSq(sBar), r0Sq), dSq)
  const eCoeff = ivMul(m.eCoeff, r0Sq)
  const eIv = ivMul(eCoeff, dSq)
  if (!(eIv.hi < 1.0 && sSq.hi < 1.0)) return null

  const tailExp = ivMul(
    ivMul(ivMul(ivDiv(m.meanL3, ivPoint(6)), r0Sq), dIv),
    expIvNonneg(ivMul(ivMul(ivPoint(m.lMax), r0), dIv)),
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
  return ivAdd(ivAdd(ivAdd(m.bchLead, tailExp), polarSkewTerm), logTerm).hi
}

export function certifyCJacWeightedIv(
  nColors: number,
  deltaMax: number,
  k: KernelRat,
): { cLink: number; c1Loop: number } | null {
  const m = computeKernelMomentsIv(k)
  const dG = nColors * nColors - 1
  const nIv = ivPoint(nColors)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(ivPoint(3)))
  const dIv = ivPoint(deltaMax)
  const s = ivMul(ivMul(m.meanL, r0), dIv)
  if (!(s.hi < 1.0)) return null
  const cG = ivMul(ivDiv(m.meanL2, ivPoint(8)), ivSq(r0))
  const denom = ivSub(ivSq(ivSub(IV_ONE, s)), ivMul(cG, ivSq(dIv)))
  if (!(denom.lo > 0)) return null
  const cLink = ivDiv(ivMul(ivPoint(0.5 * dG), cG), denom)
  const c1Loop = ivDiv(cLink, nIv)
  return { cLink: cLink.hi, c1Loop: c1Loop.hi }
}

export function evalNonHermitianFpBoundsWeightedIv(
  cFpZero: number,
  kGhIv: Iv,
  deltaBg: number,
  deltaF: number,
): { cFpBgLo: number; fhLo: number } {
  const c0 = ivPoint(cFpZero)
  const dbg = ivPoint(deltaBg)
  const df = ivPoint(deltaF)
  const margin = ivSub(ivSqrt(c0), ivMul(ivMul(ivPoint(2), ivSqrt(kGhIv)), dbg))
  if (!(margin.lo > 0)) return { cFpBgLo: -1, fhLo: -1 }
  const cFpBg = ivSq(margin)
  const alphaEven = ivSub(IV_ONE, ivScalePow2(ivSq(df), 0.5))
  const fhLo = ivSub(
    ivMul(alphaEven, cFpBg),
    ivMul(ivMul(ivPoint(4), ivSqrt(ivMul(ivPoint(3), cFpBg))), df),
  ).lo
  return { cFpBgLo: cFpBg.lo, fhLo }
}

export function certifyGribovNhHorizonWeightedIv(cFpZero: number, kGhIv: Iv): number {
  let lo = 0.005
  let hi = 0.25
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi)
    if (evalNonHermitianFpBoundsWeightedIv(cFpZero, kGhIv, mid, mid).fhLo > 0) lo = mid
    else hi = mid
  }
  return Math.floor(lo * 10000) / 10000
}

export function certifyJacHorizonWeightedIv(nColors: number, k: KernelRat): number {
  const m = computeKernelMomentsIv(k)
  const r0 = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(ivPoint(3)))
  const dPolar = ivDiv(ivSqrt(ivDiv(ivRat(9, 10), m.eCoeff)), r0).lo
  let lo = 0.01
  let hi = dPolar
  for (let i = 0; i < 50; i++) {
    const mid = 0.5 * (lo + hi)
    if (certifyCNlWeightedIv(nColors, mid, k) !== null && certifyCJacWeightedIv(nColors, mid, k) !== null) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return Math.floor(lo * 10000) / 10000
}

export interface Ts2StepWeightedResult {
  readonly ok: boolean
  readonly step1BetaOutLo?: number
  readonly step1ROutHi?: number
  readonly step1PeierlsLo?: number
  readonly step2BetaOutLo?: number
  readonly step2ROutHi?: number
  readonly step2PeierlsLo?: number
}

function evalBosonicCoercivityWeightedIv(
  nColors: number,
  cAliasZero: number,
  deltaIv: Iv,
): { c0Quad: Iv; c0NlBoson: Iv; kappaLf: Iv } | null {
  const nIv = ivPoint(nColors)
  const lamIv = ivRat(Math.round(cAliasZero * 1000), 1000)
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

export function evaluate2StepWeightedTs(
  nColors: number,
  k: KernelRat,
  cAliasZero: number,
  cFpZero: number,
  cFpQuadLoUb: number,
  beta0: number,
  delta0: number,
  deltaGribovNh: number,
  deltaJacHorizon: number,
  cJac1LoopRef: number,
  lnMuAllHi = computeMuHaarIvTs().lnMuAll.hi,
  mutateCNlInflation = 1.0,
): Ts2StepWeightedResult {
  const rAdmMax = Math.min(deltaGribovNh, deltaJacHorizon)
  if (!(delta0 > 0 && delta0 < rAdmMax)) return { ok: false }
  const m = computeKernelMomentsIv(k)
  const nIv = ivPoint(nColors)
  const piV = piIv()
  const ln2Iv = lnIvPos(ivPoint(2))
  const b0Iv = ivDiv(ivMul(ivPoint(11), nIv), ivMul(ivPoint(48), ivSq(piV)))
  const b1Iv = ivDiv(
    ivMul(ivPoint(34), ivSq(nIv)),
    ivMul(ivPoint(3), ivSq(ivMul(ivPoint(16), ivSq(piV)))),
  )
  const delta1LoopBeta = ivMul(ivMul(ivMul(ivPoint(4), nIv), b0Iv), ln2Iv)
  const cRemNum = ivAdd(
    ivMul(ivMul(ivMul(ivPoint(8), ivSq(nIv)), b1Iv), ln2Iv),
    ivMul(ivPoint(0.25), nIv),
  )
  const thetaIv = ivRat(1, 10)

  const cNl1Raw = certifyCNlWeightedIv(nColors, delta0, k)
  if (cNl1Raw === null) return { ok: false }
  const cNlStep1Iv = ivMul(ivPoint(mutateCNlInflation), ivPoint(cNl1Raw))

  const b0Step = ivPoint(beta0)
  const d0Iv = ivRat(Math.round(delta0 * 10000), 10000)
  const bos1 = evalBosonicCoercivityWeightedIv(nColors, cAliasZero, d0Iv)
  if (!bos1) return { ok: false }
  const fh1Lo = evalNonHermitianFpBoundsWeightedIv(cFpZero, m.kGh, delta0, delta0).fhLo
  if (!(fh1Lo > 0)) return { ok: false }
  const cFpNh1 = ivMul(ivPoint(cFpQuadLoUb), ivDiv(ivPoint(cFpZero), ivPoint(fh1Lo)))
  const fpShift1 = ivDiv(ivMul(cFpNh1, nIv), b0Step)
  const jac1 = certifyCJacWeightedIv(nColors, delta0, k)
  if (!jac1) return { ok: false }
  const jacShift1 = ivDiv(ivMul(ivPoint(Math.max(jac1.c1Loop, cJac1LoopRef)), nIv), b0Step)
  const cEff1 = ivSub(ivSub(bos1.c0NlBoson, fpShift1), jacShift1)
  const cTarget = ivMul(thetaIv, bos1.c0Quad)
  if (!(cEff1.lo >= cTarget.hi)) return { ok: false }

  const peierls1 = ivSub(
    ivMul(ivMul(ivDiv(b0Step, lnIvPos(b0Step)), bos1.kappaLf), ivSq(d0Iv)),
    ivPoint(lnMuAllHi),
  )
  if (!(peierls1.lo >= 1.0)) return { ok: false }
  const beta1 = ivSub(ivSub(b0Step, delta1LoopBeta), ivDiv(cRemNum, b0Step))
  if (!(beta1.lo > 10.0)) return { ok: false }

  const polyTail1 = ivDiv(ivDiv(IV_ONE, expIvNonneg(ivPoint(peierls1.lo))), b0Step)
  const irr1 = ivMul(ivMul(ivRat(5, 6), bos1.c0Quad), ivSq(d0Iv))
  const loopDistort1 = ivDiv(ivAdd(ivAdd(fpShift1, jacShift1), polyTail1), ivPoint(cEff1.lo))
  const r1Out = ivAdd(
    ivMul(ivMul(d0Iv, ivSqrt(ivDiv(b0Step, beta1))), ivAdd(IV_ONE, loopDistort1)),
    ivMul(cNlStep1Iv, ivSq(d0Iv)),
  )

  const r1Val = r1Out.hi
  if (!(r1Val < rAdmMax)) return { ok: false }
  const b1Step = ivPoint(beta1.lo)
  const r1Iv = ivPoint(r1Val)
  const bos2 = evalBosonicCoercivityWeightedIv(nColors, cAliasZero, r1Iv)
  if (!bos2) return { ok: false }
  const fh2Lo = evalNonHermitianFpBoundsWeightedIv(cFpZero, m.kGh, r1Val, r1Val).fhLo
  if (!(fh2Lo > 0)) return { ok: false }
  const cFpNh2 = ivMul(ivPoint(cFpQuadLoUb), ivDiv(ivPoint(cFpZero), ivPoint(fh2Lo)))
  const fpShift2 = ivDiv(ivMul(cFpNh2, nIv), b1Step)
  const jac2 = certifyCJacWeightedIv(nColors, r1Val, k)
  if (!jac2) return { ok: false }
  const jacShift2 = ivDiv(ivMul(ivPoint(Math.max(jac2.c1Loop, cJac1LoopRef)), nIv), b1Step)
  const inheritedE1 = ivAdd(ivScalePow2(irr1, 0.25), polyTail1)
  const cEff2 = ivSub(ivSub(ivSub(bos2.c0NlBoson, fpShift2), jacShift2), inheritedE1)
  if (!(cEff2.lo >= cTarget.hi)) return { ok: false }

  const peierls2 = ivSub(
    ivMul(ivMul(ivDiv(b1Step, lnIvPos(b1Step)), bos2.kappaLf), ivSq(r1Iv)),
    ivPoint(lnMuAllHi),
  )
  if (!(peierls2.lo >= 1.0)) return { ok: false }
  const beta2 = ivSub(ivSub(b1Step, delta1LoopBeta), ivDiv(cRemNum, b1Step))
  if (!(beta2.lo > 10.0)) return { ok: false }
  const polyTail2 = ivDiv(ivDiv(IV_ONE, expIvNonneg(ivPoint(peierls2.lo))), b1Step)
  const loopDistort2 = ivDiv(ivAdd(ivAdd(fpShift2, jacShift2), polyTail2), ivPoint(cEff2.lo))
  const cNl2Raw = certifyCNlWeightedIv(nColors, r1Val, k)
  if (cNl2Raw === null) return { ok: false }
  const r2Out = ivAdd(
    ivMul(ivMul(r1Iv, ivSqrt(ivDiv(b1Step, beta2))), ivAdd(IV_ONE, loopDistort2)),
    ivMul(ivPoint(cNl2Raw), ivSq(r1Iv)),
  )

  return {
    ok: true,
    step1BetaOutLo: beta1.lo,
    step1ROutHi: r1Out.hi,
    step1PeierlsLo: peierls1.lo,
    step2BetaOutLo: beta2.lo,
    step2ROutHi: r2Out.hi,
    step2PeierlsLo: peierls2.lo,
  }
}

// =================================================================================================
// 2. INDEPENDENT TS SU(2) POLAR BLOCK MAP, VORONOI KERNEL & 3-LOOP NORM AUDITORS
// =================================================================================================

type Quat = [number, number, number, number]

function qMul(a: Quat, b: Quat): Quat {
  // Matches Rust Quat::mul for q = w I + i (x sigma_1 + y sigma_2 + z sigma_3):
  // (i sigma_1)(i sigma_2) = -sigma_1 sigma_2 = -i sigma_3.
  return [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] - a[2] * b[3] + a[3] * b[2],
    a[0] * b[2] + a[1] * b[3] + a[2] * b[0] - a[3] * b[1],
    a[0] * b[3] - a[1] * b[2] + a[2] * b[1] + a[3] * b[0],
  ]
}

function su2ExpCoords(v: [number, number, number]): Quat {
  const n = Math.hypot(v[0], v[1], v[2])
  const half = 0.5 * n
  if (half < 1e-12) return [1 - 0.5 * half * half, 0.5 * v[0], 0.5 * v[1], 0.5 * v[2]]
  const s = Math.sin(half) / n
  return [Math.cos(half), v[0] * s, v[1] * s, v[2] * s]
}

function su2LogCoords(q: Quat): [number, number, number] {
  const vn = Math.hypot(q[1], q[2], q[3])
  if (vn < 1e-14) return [2 * q[1], 2 * q[2], 2 * q[3]]
  const ang = 2 * Math.atan2(vn, q[0])
  const s = ang / vn
  return [q[1] * s, q[2] * s, q[3] * s]
}

export function verifyWeightedSu2PolarBlockMapTs(
  delta: number,
  k: KernelRat,
  skipPolar = false,
): { unitarityErr: number; nlRemainderK: number; cNlUb: number; holds: boolean } {
  const w: number[] = []
  for (let j = 0; j < 16; j++) {
    w.push((j === 0 ? k.p0 : j <= 12 ? k.p1 : k.p2) / k.q)
  }
  let s: Quat = [0, 0, 0, 0]
  const lin: [number, number, number] = [0, 0, 0]
  for (let j = 0; j < 16; j++) {
    const wj = w[j]!
    if (wj === 0) continue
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
      lin[0] += wj * v[0]
      lin[1] += wj * v[1]
      lin[2] += wj * v[2]
    }
    for (let c = 0; c < 4; c++) s[c] = s[c]! + wj * p[c]!
  }
  const nrm = Math.hypot(s[0], s[1], s[2], s[3])
  const q: Quat = skipPolar ? s : [s[0] / nrm, s[1] / nrm, s[2] / nrm, s[3] / nrm]
  const unitarityErr = Math.abs(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3] - 1)
  const lg = su2LogCoords(q)
  const nlRemainderK = 0.5 * Math.hypot(lg[0] - lin[0], lg[1] - lin[1], lg[2] - lin[2])
  const cNlUb = certifyCNlWeightedIv(2, delta, k) ?? Infinity
  return {
    unitarityErr,
    nlRemainderK,
    cNlUb,
    holds: unitarityErr < 1e-12 && nlRemainderK <= cNlUb * delta * delta,
  }
}

export function verifyVoronoiKernelD4Ts(corruptShell4Weight = false): {
  u0Err: number
  maxAliasZeroErr: number
  partitionUnityErr: number
} {
  const pos12: [number, number, number, number][] = []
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
  const shell4: [number, number, number, number][] = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [1, 1, 1, 1],
    [1, 1, 1, -1],
    [1, 1, -1, 1],
    [1, 1, -1, -1],
    [1, -1, 1, 1],
    [1, -1, 1, -1],
    [1, -1, -1, 1],
    [1, -1, -1, -1],
  ]
  const shifts: [number, number, number, number][] = [
    [0, 0, 0, 0],
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
    [2, 2, 0, 0],
    [2, 0, 2, 0],
    [2, 0, 0, 2],
    [1, 1, 1, 1],
    [1, 1, 1, -1],
    [1, 1, -1, 1],
    [1, 1, -1, -1],
    [1, -1, 1, 1],
    [1, -1, 1, -1],
    [1, -1, -1, 1],
    [1, -1, -1, -1],
  ]
  const w4 = corruptShell4Weight ? 0.35 : 0.25
  const uVor = (p: [number, number, number, number]): number => {
    let s2 = 0
    for (const r of pos12) s2 += Math.cos(p[0] * r[0] + p[1] * r[1] + p[2] * r[2] + p[3] * r[3])
    let s4 = 0
    for (const v of shell4) s4 += Math.cos(p[0] * v[0] + p[1] * v[1] + p[2] * v[2] + p[3] * v[3])
    return (1 + s2 + w4 * s4) / 16
  }
  const u0Err = Math.abs(uVor([0, 0, 0, 0]) - 1)
  let maxAliasZeroErr = 0
  for (let al = 1; al < 16; al++) {
    const sh = shifts[al]!
    const p: [number, number, number, number] = [
      0.5 * Math.PI * sh[0],
      0.5 * Math.PI * sh[1],
      0.5 * Math.PI * sh[2],
      0.5 * Math.PI * sh[3],
    ]
    maxAliasZeroErr = Math.max(maxAliasZeroErr, Math.abs(uVor(p)))
  }
  const kTest: [number, number, number, number] = [0.23, -0.41, 0.57, 0.19]
  let pSum = 0
  for (const sh of shifts) {
    pSum += uVor([
      kTest[0] + 0.5 * Math.PI * sh[0],
      kTest[1] + 0.5 * Math.PI * sh[1],
      kTest[2] + 0.5 * Math.PI * sh[2],
      kTest[3] + 0.5 * Math.PI * sh[3],
    ])
  }
  return { u0Err, maxAliasZeroErr, partitionUnityErr: Math.abs(pSum - 1) }
}

export function auditD4ThreeLoopCensusTs(): {
  nTris: number
  nRhombi: number
  nTwisted6: number
  rhomContinuumRatio: number
  tw6ContinuumRatio: number
} {
  const pos12: [number, number, number, number][] = []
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
  const dot = (a: number[], b: number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!
  let nTris = 0
  let nRhombi = 0
  let nTwisted6 = 0
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const d = dot(pos12[a]!, pos12[b]!)
      if (d === 1) nTris++
      if (d === 1 || d === -1) nRhombi++
      if (d === 0) {
        for (let c = b + 1; c < 12; c++) {
          if (dot(pos12[a]!, pos12[c]!) === 0 && dot(pos12[b]!, pos12[c]!) === 0) {
            nTwisted6 += 4
          }
        }
      }
    }
  }
  // Exact bivector squared-area ratios:
  //   32 triangles * (3/4) = 24
  //   48 rhombi    * 3     = 144 => 144 / 24 = 6
  //   48 twisted6  * 12    = 576 => 576 / 24 = 24
  return {
    nTris,
    nRhombi,
    nTwisted6,
    rhomContinuumRatio: (nRhombi * 3) / (nTris * 0.75),
    tw6ContinuumRatio: (nTwisted6 * 12) / (nTris * 0.75),
  }
}
