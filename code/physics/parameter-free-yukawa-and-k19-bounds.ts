// =================================================================================================
// PARAMETER-FREE YUKAWA NO-GO BOUNDS, EXACT KOIDE Q = 2/3, MINIMAL |tau - omega| HIERARCHY,
// AND DISCRETE {3,4,3,4} PELL k*_tot = 19 INTEGER-FLUX GOLDBERGER-WISE AUDIT
// =================================================================================================
//
// Strictly deterministic (zero RNG), zero external dependencies, strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
// Independently mirrors `code/compute/physics/parameter-free-yukawa-k19-rust/` and the five
// constructive Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/ParameterFreeYukawaAndK19Bounds.lean`.
// =================================================================================================

export const SQRT2 = Math.SQRT2
export const SQRT3 = Math.sqrt(3)
export const PI = Math.PI
export const TWO_PI = 2 * Math.PI

export const LAMBDA_R = 3 + 2 * SQRT2
export const ETA_0 = Math.log(LAMBDA_R)
export const M_PL_RED_GEV = 2.435_323_2e18
export const V_EW_GEV = 246.22
export const LAMBDA_EW_NDA_GEV = 4 * PI * V_EW_GEV
export const M_KK_GLUON_MIN_GEV = 4000.0
export const LAMBDA_IR_EWPT_MIN_GEV = 3000.0
export const LAMBDA_IR_NAT_MAX_GEV = 15000.0
export const LAMBDA_IR_REF_3742_GEV = 3742.0
export const KK_GLUON_ZERO_RATIO = 2.45
export const K_EW_CANONICAL = 19

// PDG 2024 charged-lepton and quark masses (MeV) and CKM observables
export const PDG_M_E_MEV = 0.510_998_95
export const PDG_M_MU_MEV = 105.658_375_5
export const PDG_M_TAU_BASELINE_MEV = 1776.86
export const PDG_M_TAU_2024_MEV = 1776.93

export const PDG_M_U_MEV = 2.16
export const PDG_M_C_MEV = 1270.0
export const PDG_M_T_MEV = 172_570.0

export const PDG_M_D_MEV = 4.67
export const PDG_M_S_MEV = 93.4
export const PDG_M_B_MEV = 4180.0

export const PDG_V_US = 0.22501
export const PDG_V_CB = 0.04183
export const PDG_V_UB = 0.00373
export const PDG_J_CP = 3.12e-5

// =================================================================================================
// SECTION 0: COMPLEX ARITHMETIC & EXACT 3x3 ONE-SIDED JACOBI SVD
// =================================================================================================

export interface C64 {
  readonly re: number
  readonly im: number
}

export const C_ZERO: C64 = { re: 0, im: 0 }
export const C_ONE: C64 = { re: 1, im: 0 }
export const C_I: C64 = { re: 0, im: 1 }
export const OMEGA: C64 = { re: -0.5, im: 0.5 * SQRT3 }
export const OMEGA2: C64 = { re: -0.5, im: -0.5 * SQRT3 }

export function c64(re: number, im = 0): C64 {
  return { re, im }
}

export function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function cNeg(a: C64): C64 {
  return { re: -a.re, im: -a.im }
}

export function cMul(a: C64, b: C64): C64 {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  }
}

export function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  return {
    re: (a.re * b.re + a.im * b.im) / d,
    im: (a.im * b.re - a.re * b.im) / d,
  }
}

export function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}

export function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

export function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

export function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

export function cExp(z: C64): C64 {
  const er = Math.exp(z.re)
  return { re: er * Math.cos(z.im), im: er * Math.sin(z.im) }
}

export function cSqrtPrincipal(z: C64): C64 {
  const r = cAbs(z)
  const th = 0.5 * Math.atan2(z.im, z.re)
  const sr = Math.sqrt(r)
  return { re: sr * Math.cos(th), im: sr * Math.sin(th) }
}

export function cPowNat(base: C64, exp: number): C64 {
  let res = C_ONE
  let b = base
  let e = exp
  while (e > 0) {
    if ((e & 1) === 1) res = cMul(res, b)
    b = cMul(b, b)
    e >>= 1
  }
  return res
}

export type Vec2C = readonly [C64, C64]
export type Vec3C = readonly [C64, C64, C64]
export type Mat3C = readonly [Vec3C, Vec3C, Vec3C]

export function m3Mul(a: Mat3C, b: Mat3C): Mat3C {
  const rows: [C64, C64, C64][] = []
  for (let i = 0; i < 3; i += 1) {
    const row: [C64, C64, C64] = [C_ZERO, C_ZERO, C_ZERO]
    for (let j = 0; j < 3; j += 1) {
      let s = C_ZERO
      for (let k = 0; k < 3; k += 1) {
        s = cAdd(s, cMul(a[i]![k]!, b[k]![j]!))
      }
      row[j] = s
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

export function m3Dag(a: Mat3C): Mat3C {
  return [
    [cConj(a[0][0]), cConj(a[1][0]), cConj(a[2][0])],
    [cConj(a[0][1]), cConj(a[1][1]), cConj(a[2][1])],
    [cConj(a[0][2]), cConj(a[1][2]), cConj(a[2][2])],
  ]
}

export function m3Sub(a: Mat3C, b: Mat3C): Mat3C {
  return [
    [cSub(a[0][0], b[0][0]), cSub(a[0][1], b[0][1]), cSub(a[0][2], b[0][2])],
    [cSub(a[1][0], b[1][0]), cSub(a[1][1], b[1][1]), cSub(a[1][2], b[1][2])],
    [cSub(a[2][0], b[2][0]), cSub(a[2][1], b[2][1]), cSub(a[2][2], b[2][2])],
  ]
}

export function m3Det(a: Mat3C): C64 {
  const c00 = cSub(cMul(a[1][1], a[2][2]), cMul(a[1][2], a[2][1]))
  const c01 = cSub(cMul(a[1][2], a[2][0]), cMul(a[1][0], a[2][2]))
  const c02 = cSub(cMul(a[1][0], a[2][1]), cMul(a[1][1], a[2][0]))
  return cAdd(cAdd(cMul(a[0][0], c00), cMul(a[0][1], c01)), cMul(a[0][2], c02))
}

export function m3CommutatorDetAbs(h1: Mat3C, h2: Mat3C): number {
  return cAbs(m3Det(m3Sub(m3Mul(h1, h2), m3Mul(h2, h1))))
}

export function m3Vec(m: Mat3C, v: Vec3C): Vec3C {
  const out: [C64, C64, C64] = [C_ZERO, C_ZERO, C_ZERO]
  for (let i = 0; i < 3; i += 1) {
    let s = C_ZERO
    for (let j = 0; j < 3; j += 1) {
      s = cAdd(s, cMul(m[i]![j]!, v[j]!))
    }
    out[i] = s
  }
  return out
}

export function leftSvdMasses(m: Mat3C): {
  readonly masses: readonly [number, number, number]
  readonly uLeft: Mat3C
} {
  const a: [C64, C64, C64][] = [
    [m[0][0], m[0][1], m[0][2]],
    [m[1][0], m[1][1], m[1][2]],
    [m[2][0], m[2][1], m[2][2]],
  ]
  const v: [C64, C64, C64][] = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let iter = 0; iter < 80; iter += 1) {
    let maxRel = 0
    for (const [p, q] of pairs) {
      let app = 0
      let aqq = 0
      let apq = C_ZERO
      for (let k = 0; k < 3; k += 1) {
        const akp = a[k]![p]!
        const akq = a[k]![q]!
        app += cNormSq(akp)
        aqq += cNormSq(akq)
        apq = cAdd(apq, cMul(cConj(akp), akq))
      }
      const mag = cAbs(apq)
      const scale = Math.sqrt(app * aqq)
      if (scale < 1e-300 || mag < 1e-16 * scale) continue
      const rel = mag / scale
      if (rel > maxRel) maxRel = rel
      const u: C64 = { re: apq.re / mag, im: apq.im / mag }
      const uc = cConj(u)
      const tau = (aqq - app) / (2 * mag)
      const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
      const cc = 1 / Math.hypot(1, t)
      const ss = t * cc
      for (let k = 0; k < 3; k += 1) {
        const ak = a[k]!
        const akp = ak[p]!
        const akq = ak[q]!
        ak[p] = cAdd(cScale(akp, cc), cScale(cMul(uc, akq), -ss))
        ak[q] = cAdd(cScale(cMul(u, akp), ss), cScale(akq, cc))
        const vk = v[k]!
        const vkp = vk[p]!
        const vkq = vk[q]!
        vk[p] = cAdd(cScale(vkp, cc), cScale(cMul(uc, vkq), -ss))
        vk[q] = cAdd(cScale(cMul(u, vkp), ss), cScale(vkq, cc))
      }
    }
    if (maxRel < 1e-15) break
  }
  const norms: [number, number, number] = [0, 0, 0]
  for (let c = 0; c < 3; c += 1) {
    let s = 0
    for (let r = 0; r < 3; r += 1) {
      s += cNormSq(a[r]![c]!)
    }
    norms[c] = Math.sqrt(s)
  }
  const ord: number[] = [0, 1, 2]
  ord.sort((i, j) => norms[i]! - norms[j]!)
  const i0 = ord[0]!
  const i1 = ord[1]!
  const i2 = ord[2]!
  return {
    masses: [norms[i0]!, norms[i1]!, norms[i2]!],
    uLeft: [
      [v[0]![i0]!, v[0]![i1]!, v[0]![i2]!],
      [v[1]![i0]!, v[1]![i1]!, v[1]![i2]!],
      [v[2]![i0]!, v[2]![i1]!, v[2]![i2]!],
    ],
  }
}

export interface Mix3 {
  readonly absVus: number
  readonly absVcb: number
  readonly absVub: number
  readonly jCp: number
}

export function extractMix3(u: Mat3C): Mix3 {
  const ue2 = cNormSq(u[0][1])
  const ue3 = cNormSq(u[0][2])
  const um3 = cNormSq(u[1][2])
  const jCp = cMul(cMul(cMul(u[0][1], u[1][2]), cConj(u[0][2])), cConj(u[1][1])).im
  return {
    absVus: Math.sqrt(ue2),
    absVcb: Math.sqrt(um3),
    absVub: Math.sqrt(ue3),
    jCp,
  }
}

// =================================================================================================
// SECTION 1: EXACT DEDEKIND ETA & A_4 / S_4 MODULAR FORMS (WEIGHTS 2, 4, 6)
// =================================================================================================

export function dedekindEta(tau: C64): C64 {
  const q124 = cExp({ re: (-TWO_PI * tau.im) / 24, im: (TWO_PI * tau.re) / 24 })
  const q = cExp({ re: -TWO_PI * tau.im, im: TWO_PI * tau.re })
  if (cAbs(q) < 1e-16) return q124
  let sum = C_ONE
  for (let n = 1; n <= 40; n += 1) {
    const e1 = (n * (3 * n - 1)) / 2
    const e2 = (n * (3 * n + 1)) / 2
    const t1 = cPowNat(q, e1)
    const t2 = cPowNat(q, e2)
    const sign = n % 2 === 1 ? -1 : 1
    sum = cAdd(sum, cScale(cAdd(t1, t2), sign))
    if (cAbs(t1) < 1e-17 && cAbs(t2) < 1e-17) break
  }
  return cMul(q124, sum)
}

export function etaLogDerivNorm(z: C64): C64 {
  const q = cExp({ re: -TWO_PI * z.im, im: TWO_PI * z.re })
  let sum = c64(-1 / 24, 0)
  if (cAbs(q) < 1e-16) return sum
  let qn = q
  for (let n = 1; n <= 600; n += 1) {
    const term = cDiv(cScale(qn, n), cSub(C_ONE, qn))
    sum = cAdd(sum, term)
    if (cAbs(term) < 1e-17) break
    qn = cMul(qn, q)
  }
  return sum
}

export function modularA4Y2(tau: C64): Vec3C {
  const f0 = etaLogDerivNorm(cScale(tau, 1 / 3))
  const f1 = etaLogDerivNorm(cScale(cAdd(tau, C_ONE), 1 / 3))
  const f2 = etaLogDerivNorm(cScale(cAdd(tau, c64(2, 0)), 1 / 3))
  const f3 = etaLogDerivNorm(cScale(tau, 3))
  const y1 = cSub(cAdd(cAdd(f0, f1), f2), cScale(f3, 27))
  const y2 = cScale(cAdd(cAdd(f0, cMul(OMEGA2, f1)), cMul(OMEGA, f2)), -2)
  const y3 = cScale(cAdd(cAdd(f0, cMul(OMEGA, f1)), cMul(OMEGA2, f2)), -2)
  return [y1, y2, y3]
}

export function modularA4Y4(y: Vec3C): {
  readonly y3: Vec3C
  readonly y1: C64
  readonly y1p: C64
} {
  return {
    y3: [
      cSub(cMul(y[0], y[0]), cMul(y[1], y[2])),
      cSub(cMul(y[2], y[2]), cMul(y[0], y[1])),
      cSub(cMul(y[1], y[1]), cMul(y[0], y[2])),
    ],
    y1: cAdd(cMul(y[0], y[0]), cScale(cMul(y[1], y[2]), 2)),
    y1p: cAdd(cMul(y[2], y[2]), cScale(cMul(y[0], y[1]), 2)),
  }
}

export function modularA4Y6(y: Vec3C): {
  readonly y1: C64
  readonly y3_1: Vec3C
  readonly y3_2: Vec3C
} {
  const { y1: y1_4, y1p: y1p_4 } = modularA4Y4(y)
  const y1 = cSub(
    cAdd(
      cAdd(cMul(cMul(y[0], y[0]), y[0]), cMul(cMul(y[1], y[1]), y[1])),
      cMul(cMul(y[2], y[2]), y[2]),
    ),
    cScale(cMul(cMul(y[0], y[1]), y[2]), 3),
  )
  return {
    y1,
    y3_1: [cMul(y1_4, y[0]), cMul(y1_4, y[1]), cMul(y1_4, y[2])],
    y3_2: [cMul(y1p_4, y[2]), cMul(y1p_4, y[0]), cMul(y1p_4, y[1])],
  }
}

export function modularS4Y2(tau: C64): { readonly doublet: Vec2C; readonly triplet: Vec3C } {
  const q = cExp({ re: -TWO_PI * tau.im, im: TWO_PI * tau.re })
  const qQuarter = cExp({ re: -0.5 * PI * tau.im, im: 0.5 * PI * tau.re })
  let th1 = C_ONE
  let th2 = C_ZERO
  for (let n = 1; n <= 25; n += 1) {
    const p = cPowNat(q, n * n)
    th1 = cAdd(th1, cScale(p, 2))
    if (cAbs(p) < 1e-17) break
  }
  for (let n = 0; n <= 25; n += 1) {
    const term = cScale(cMul(qQuarter, cPowNat(q, n * (n + 1))), 2)
    th2 = cAdd(th2, term)
    if (cAbs(term) < 1e-17) break
  }
  const t1_2 = cMul(th1, th1)
  const t2_2 = cMul(th2, th2)
  const t1_4 = cMul(t1_2, t1_2)
  const t2_4 = cMul(t2_2, t2_2)
  return {
    doublet: [cAdd(t1_4, t2_4), cScale(cMul(t1_2, t2_2), 2 * SQRT3)],
    triplet: [
      cScale(cSub(t1_4, t2_4), 1 / SQRT2),
      cScale(cMul(cMul(t1_2, th1), th2), 2),
      cScale(cMul(cMul(th1, t2_2), th2), 2),
    ],
  }
}

export function mobiusS(tau: C64): C64 {
  return cDiv(c64(-1, 0), tau)
}

export function mobiusT(tau: C64): C64 {
  return cAdd(tau, C_ONE)
}

export function rhoA4S(v: Vec3C): Vec3C {
  const t = 1 / 3
  return [
    cScale(cAdd(cAdd(cNeg(v[0]), cScale(v[1], 2)), cScale(v[2], 2)), t),
    cScale(cAdd(cSub(cScale(v[0], 2), v[1]), cScale(v[2], 2)), t),
    cScale(cSub(cAdd(cScale(v[0], 2), cScale(v[1], 2)), v[2]), t),
  ]
}

export function rhoA4T(v: Vec3C): Vec3C {
  return [v[0], cMul(OMEGA, v[1]), cMul(OMEGA2, v[2])]
}

export function a4Circulant(a: readonly [number, number, number], y: Vec3C): Mat3C {
  return [
    [cScale(y[0], a[0]), cScale(y[2], a[0]), cScale(y[1], a[0])],
    [cScale(y[1], a[1]), cScale(y[0], a[1]), cScale(y[2], a[1])],
    [cScale(y[2], a[2]), cScale(y[1], a[2]), cScale(y[0], a[2])],
  ]
}

export function a4Weinberg(y: Vec3C): Mat3C {
  return [
    [cScale(y[0], 2), cNeg(y[2]), cNeg(y[1])],
    [cNeg(y[2]), cScale(y[1], 2), cNeg(y[0])],
    [cNeg(y[1]), cNeg(y[0]), cScale(y[2], 2)],
  ]
}

export function s4DoubletYukawa(d: Vec2C): Mat3C {
  const ya = d[0]
  const yb = d[1]
  return [
    [cScale(ya, 2), C_ZERO, C_ZERO],
    [C_ZERO, cScale(yb, -SQRT3), cNeg(ya)],
    [C_ZERO, cNeg(ya), cScale(yb, -SQRT3)],
  ]
}

export function s4TripletYukawa(t: Vec3C): Mat3C {
  const y3 = t[0]
  const y4 = t[1]
  const y5 = t[2]
  return [
    [C_ZERO, y4, cNeg(y5)],
    [cNeg(y4), C_ZERO, y3],
    [y5, cNeg(y3), C_ZERO],
  ]
}

export type A4SingletRep = '1' | '1p' | '1pp'

export function a4ContractRow(rep: A4SingletRep, y: Vec3C): Vec3C {
  if (rep === '1') return [y[0], y[2], y[1]]
  if (rep === '1pp') return [y[1], y[0], y[2]]
  return [y[2], y[1], y[0]]
}

export function rhoA4SingletT(rep: A4SingletRep): C64 {
  if (rep === '1') return C_ONE
  if (rep === '1p') return OMEGA
  return OMEGA2
}

export function a4Rho3SMat(): Mat3C {
  const t = 1 / 3
  return [
    [c64(-t, 0), c64(2 * t, 0), c64(2 * t, 0)],
    [c64(2 * t, 0), c64(-t, 0), c64(2 * t, 0)],
    [c64(2 * t, 0), c64(2 * t, 0), c64(-t, 0)],
  ]
}

export function a4Rho3TDagMat(): Mat3C {
  return [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, OMEGA2, C_ZERO],
    [C_ZERO, C_ZERO, OMEGA],
  ]
}

function vec3Scale(v: Vec3C, s: number): Vec3C {
  return [cScale(v[0], s), cScale(v[1], s), cScale(v[2], s)]
}

function vec3Add(a: Vec3C, b: Vec3C): Vec3C {
  return [cAdd(a[0], b[0]), cAdd(a[1], b[1]), cAdd(a[2], b[2])]
}

export function applyKahlerWeights(
  m: Mat3C,
  tau: C64,
  weights: readonly [number, number, number],
): Mat3C {
  const twoIm = 2 * tau.im
  return [
    vec3Scale(m[0], Math.pow(twoIm, 0.5 * weights[0])),
    vec3Scale(m[1], Math.pow(twoIm, 0.5 * weights[1])),
    vec3Scale(m[2], Math.pow(twoIm, 0.5 * weights[2])),
  ]
}

export function buildA4W246Hol(
  tau: C64,
  c0: number,
  c1: number,
  c2a: number,
  c2b: number,
): Mat3C {
  const y2 = modularA4Y2(tau)
  const y4 = modularA4Y4(y2).y3
  const y6 = modularA4Y6(y2)
  const y6Comb = vec3Add(vec3Scale(y6.y3_1, c2a), vec3Scale(y6.y3_2, c2b))
  return [
    vec3Scale(a4ContractRow('1', y2), c0),
    vec3Scale(a4ContractRow('1p', y4), c1),
    a4ContractRow('1pp', y6Comb),
  ]
}

export function buildA4W664Hol(
  tau: C64,
  d0a: number,
  d0b: number,
  d1a: number,
  d1b: number,
  d2: number,
): Mat3C {
  const y2 = modularA4Y2(tau)
  const y4 = modularA4Y4(y2).y3
  const y6 = modularA4Y6(y2)
  const row0Y = vec3Add(vec3Scale(y6.y3_1, d0a), vec3Scale(y6.y3_2, d0b))
  const row1Y = vec3Add(vec3Scale(y6.y3_1, d1a), vec3Scale(y6.y3_2, d1b))
  return [
    a4ContractRow('1', row0Y),
    a4ContractRow('1pp', row1Y),
    vec3Scale(a4ContractRow('1p', y4), d2),
  ]
}

export function checkA4MatrixCovariance(
  tau: C64,
  weights: readonly [number, number, number],
  reps: readonly [A4SingletRep, A4SingletRep, A4SingletRep],
  builder: (t: C64) => Mat3C,
): {
  readonly sCovErr: number
  readonly tCovErr: number
  readonly physSvSInvErr: number
  readonly physSvTInvErr: number
} {
  const mT = builder(tau)
  const mS = builder(mobiusS(tau))
  const mP = builder(mobiusT(tau))
  const negTau = cNeg(tau)
  const mTS = m3Mul(mT, a4Rho3SMat())
  const mTT = m3Mul(mT, a4Rho3TDagMat())
  let sCovErr = 0
  let tCovErr = 0
  for (let i = 0; i < 3; i += 1) {
    const facS = cPowNat(negTau, weights[i]!)
    const facT = cConj(rhoA4SingletT(reps[i]!))
    for (let j = 0; j < 3; j += 1) {
      sCovErr = Math.max(sCovErr, cAbs(cSub(mS[i]![j]!, cMul(facS, mTS[i]![j]!))))
      tCovErr = Math.max(tCovErr, cAbs(cSub(mP[i]![j]!, cMul(facT, mTT[i]![j]!))))
    }
  }
  const svT = leftSvdMasses(applyKahlerWeights(mT, tau, weights)).masses
  const svS = leftSvdMasses(applyKahlerWeights(mS, mobiusS(tau), weights)).masses
  const svP = leftSvdMasses(applyKahlerWeights(mP, mobiusT(tau), weights)).masses
  let physSvSInvErr = 0
  let physSvTInvErr = 0
  for (let i = 0; i < 3; i += 1) {
    physSvSInvErr = Math.max(physSvSInvErr, Math.abs(svT[i]! - svS[i]!))
    physSvTInvErr = Math.max(physSvTInvErr, Math.abs(svT[i]! - svP[i]!))
  }
  return { sCovErr, tCovErr, physSvSInvErr, physSvTInvErr }
}

export function couplingMaxOverMin(vals: readonly number[]): number {
  let lo = Number.POSITIVE_INFINITY
  let hi = 0
  for (const v of vals) {
    const a = Math.abs(v)
    if (a > 0) {
      if (a < lo) lo = a
      if (a > hi) hi = a
    }
  }
  return Number.isFinite(lo) && lo > 0 ? hi / lo : Number.POSITIVE_INFINITY
}

export function evaluateZeroParamTexture(
  m: Mat3C,
  partner: Mat3C,
): {
  readonly svRaw: readonly [number, number, number]
  readonly svNorm: readonly [number, number, number]
  readonly detAbs: number
  readonly minGapRatio: number
  readonly rankCollapsed: boolean
  readonly degenerateSpectrum: boolean
  readonly obstructed: boolean
  readonly commDetVsPartner: number
  readonly jCpAbs: number
} {
  const { masses: sv, uLeft: uL } = leftSvdMasses(m)
  const { masses: svP, uLeft: uP } = leftSvdMasses(partner)
  const vMix = m3Mul(m3Dag(uL), uP)
  const mix = extractMix3(vMix)
  const h1 = m3Mul(m3Dag(m), m)
  const h2 = m3Mul(m3Dag(partner), partner)
  const commDet = m3CommutatorDetAbs(h1, h2)
  const detAbs = cAbs(m3Det(m))
  const sMax = sv[2]
  const svNorm: readonly [number, number, number] =
    sMax > 1e-14 ? [sv[0] / sMax, sv[1] / sMax, 1] : [0, 0, 0]
  const minGap = Math.min(Math.abs(svNorm[1] - svNorm[0]), Math.abs(svNorm[2] - svNorm[1]))
  const rankCollapsed = sMax <= 1e-12 || svNorm[0] < 1e-10
  const degenerateSpectrum = sMax <= 1e-12 || minGap < 1e-10
  const delta1 = Math.abs(
    (sv[1] * sv[1] - sv[0] * sv[0]) *
      (sv[2] * sv[2] - sv[0] * sv[0]) *
      (sv[2] * sv[2] - sv[1] * sv[1]),
  )
  const delta2 = Math.abs(
    (svP[1] * svP[1] - svP[0] * svP[0]) *
      (svP[2] * svP[2] - svP[0] * svP[0]) *
      (svP[2] * svP[2] - svP[1] * svP[1]),
  )
  const jCpAbs =
    delta1 > 1e-18 && delta2 > 1e-18
      ? Math.min(commDet / (2 * delta1 * delta2), Math.abs(mix.jCp))
      : 0
  return {
    svRaw: sv,
    svNorm,
    detAbs,
    minGapRatio: minGap,
    rankCollapsed,
    degenerateSpectrum,
    obstructed: rankCollapsed || degenerateSpectrum,
    commDetVsPartner: commDet,
    jCpAbs,
  }
}

export function koideQ(m1: number, m2: number, m3: number): number {
  const denom = Math.sqrt(m1) + Math.sqrt(m2) + Math.sqrt(m3)
  return (m1 + m2 + m3) / (denom * denom)
}

export function koidePredictThird(m1: number, m2: number): number {
  const s = Math.sqrt(m1) + Math.sqrt(m2)
  const x = 2 * s + Math.sqrt(6 * s * s - 3 * (m1 + m2))
  return x * x
}

// =================================================================================================
// SECTION 2: PART 2 MINIMAL |tau - omega| HIERARCHY & FITS
// =================================================================================================

export function unitaryStEigenbasis(): Mat3C {
  const t = 1 / 3
  return [
    [c64(-t, 0), c64(2 * t, 0), c64(2 * t, 0)],
    [cScale(OMEGA, 2 * t), cScale(OMEGA, -t), cScale(OMEGA, 2 * t)],
    [cScale(OMEGA2, 2 * t), cScale(OMEGA2, 2 * t), cScale(OMEGA2, -t)],
  ]
}

export function cayleyUAroundOmega(tau: C64): C64 {
  return cDiv(cSub(tau, OMEGA), cSub(tau, OMEGA2))
}

export function y2InStEigenbasis(tau: C64): { readonly u: C64; readonly yHat: Vec3C } {
  const u = cayleyUAroundOmega(tau)
  const y = modularA4Y2(tau)
  const uSt = unitaryStEigenbasis()
  const yRot = m3Vec(m3Dag(uSt), y)
  const oneMinusU = cSub(C_ONE, u)
  const factor = cMul(oneMinusU, oneMinusU)
  return {
    u,
    yHat: [cDiv(yRot[0], factor), cDiv(yRot[1], factor), cDiv(yRot[2], factor)],
  }
}

export function evalDepartureScaling(eps: number): {
  readonly uAbs: number
  readonly yhat0Abs: number
  readonly yhat1Abs: number
  readonly yhat2Abs: number
  readonly ratioY1OverU: number
  readonly ratioY0OverU2: number
  readonly svRatio1Over3: number
  readonly svRatio2Over3: number
} {
  const dir = c64(Math.cos(1.1), Math.sin(1.1))
  const tau = cAdd(OMEGA, cScale(dir, eps))
  const { u, yHat } = y2InStEigenbasis(tau)
  const uAbs = cAbs(u)
  const gReal: readonly (readonly [number, number, number])[] = [
    [1.1, 0.3, -0.2],
    [0.2, 1.0, 0.4],
    [-0.1, 0.25, 1.05],
  ]
  const mMat: Mat3C = [
    [cScale(yHat[0], gReal[0]![0]), cScale(yHat[0], gReal[0]![1]), cScale(yHat[0], gReal[0]![2])],
    [cScale(yHat[1], gReal[1]![0]), cScale(yHat[1], gReal[1]![1]), cScale(yHat[1], gReal[1]![2])],
    [cScale(yHat[2], gReal[2]![0]), cScale(yHat[2], gReal[2]![1]), cScale(yHat[2], gReal[2]![2])],
  ]
  const { masses: sv } = leftSvdMasses(mMat)
  return {
    uAbs,
    yhat0Abs: cAbs(yHat[0]),
    yhat1Abs: cAbs(yHat[1]),
    yhat2Abs: cAbs(yHat[2]),
    ratioY1OverU: cAbs(yHat[1]) / uAbs,
    ratioY0OverU2: cAbs(yHat[0]) / (uAbs * uAbs),
    svRatio1Over3: sv[0] / sv[2],
    svRatio2Over3: sv[1] / sv[2],
  }
}

export function evalLeptonA4W246(
  tau: C64,
  a1: number,
  a2: number,
): { readonly meOverMtau: number; readonly mmuOverMtau: number; readonly epsFromOmega: number } {
  const mPhys = applyKahlerWeights(buildA4W246Hol(tau, 1.0, a1, a2, 0.0), tau, [2, 4, 6])
  const { masses: sv } = leftSvdMasses(mPhys)
  return {
    meOverMtau: sv[0] / sv[2],
    mmuOverMtau: sv[1] / sv[2],
    epsFromOmega: cAbs(cSub(tau, OMEGA)),
  }
}

export function evalQuarkA4Covariant8Param(p: readonly number[]): {
  readonly muOverMt: number
  readonly mcOverMt: number
  readonly mdOverMb: number
  readonly msOverMb: number
  readonly absVus: number
  readonly absVcb: number
  readonly absVub: number
  readonly jCp: number
  readonly relRmsCkm: number
  readonly relRmsAll8: number
} {
  const tau = c64(p[0]!, p[1]!)
  const mU = applyKahlerWeights(buildA4W246Hol(tau, 1.0, p[2]!, p[3]!, 0.0), tau, [2, 4, 6])
  const mD = applyKahlerWeights(
    buildA4W664Hol(tau, p[4]!, p[5]!, p[6]!, p[7]!, 1.0),
    tau,
    [6, 6, 4],
  )
  const { masses: svU, uLeft: uUL } = leftSvdMasses(mU)
  const { masses: svD, uLeft: uDL } = leftSvdMasses(mD)
  const vCkm = m3Mul(m3Dag(uUL), uDL)
  const mix = extractMix3(vCkm)

  const muOverMt = svU[0] / svU[2]
  const mcOverMt = svU[1] / svU[2]
  const mdOverMb = svD[0] / svD[2]
  const msOverMb = svD[1] / svD[2]

  const eVus = (mix.absVus - PDG_V_US) / PDG_V_US
  const eVcb = (mix.absVcb - PDG_V_CB) / PDG_V_CB
  const eVub = (mix.absVub - PDG_V_UB) / PDG_V_UB
  const eJcp = (Math.abs(mix.jCp) - PDG_J_CP) / PDG_J_CP

  const tMu = PDG_M_U_MEV / PDG_M_T_MEV
  const tMc = PDG_M_C_MEV / PDG_M_T_MEV
  const tMd = PDG_M_D_MEV / PDG_M_B_MEV
  const tMs = PDG_M_S_MEV / PDG_M_B_MEV

  const eMu = (muOverMt - tMu) / tMu
  const eMc = (mcOverMt - tMc) / tMc
  const eMd = (mdOverMb - tMd) / tMd
  const eMs = (msOverMb - tMs) / tMs

  const relRmsCkm = Math.sqrt((eVus * eVus + eVcb * eVcb + eVub * eVub + eJcp * eJcp) / 4)
  const relRmsAll8 = Math.sqrt(
    (eVus * eVus +
      eVcb * eVcb +
      eVub * eVub +
      eJcp * eJcp +
      eMu * eMu +
      eMc * eMc +
      eMd * eMd +
      eMs * eMs) /
      8,
  )

  return {
    muOverMt,
    mcOverMt,
    mdOverMb,
    msOverMb,
    absVus: mix.absVus,
    absVcb: mix.absVcb,
    absVub: mix.absVub,
    jCp: Math.abs(mix.jCp),
    relRmsCkm,
    relRmsAll8,
  }
}

// =================================================================================================
// SECTION 3: PART 3 PELL RECURRENCE & INTEGER-FLUX GOLDBERGER-WISE SCAN
// =================================================================================================

export function pellPairBigInt(n: number): readonly [bigint, bigint] {
  let a = 1n
  let b = 0n
  for (let i = 0; i < n; i += 1) {
    const na = 3n * a + 4n * b
    const nb = 2n * a + 3n * b
    a = na
    b = nb
  }
  return [a, b]
}

export function gcdInt(a: number, b: number): number {
  let x = a
  let y = b
  while (y !== 0) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

export function casimirWarped4dCombined(eta0 = ETA_0, kMax = 30): number[] {
  const specs = [
    { nuEff: 2.0, dof: 1.0, sign: 1.0 },
    { nuEff: 0.5, dof: 4.0, sign: -1.0 },
    { nuEff: 1.0, dof: 3.0, sign: 1.0 },
  ]
  const out = new Array<number>(kMax).fill(0)
  const loopFac = 1 / (16 * PI * PI)
  for (const s of specs) {
    const theta = Math.acosh(1 + 0.5 * eta0 * eta0 * s.nuEff * s.nuEff)
    const cAsymp = (-s.sign * s.dof) / (4 * (1 + s.nuEff * s.nuEff))
    for (let k = 1; k <= kMax; k += 1) {
      const eM2kt = Math.exp(-2 * (k + 1) * theta)
      const vRenUnit = 0.5 * Math.log1p(-eM2kt)
      const a4 = Math.exp(-4 * eta0 * k)
      out[k - 1] = out[k - 1]! + a4 * loopFac * (cAsymp + s.sign * s.dof * vRenUnit)
    }
  }
  return out
}

export function evalDiscreteGwDeltaV(
  k: number,
  eta0: number,
  epsPhi: number,
  v0: number,
  vk: number,
): number {
  const nu = 2 + epsPhi
  const rhoMk = Math.exp(-epsPhi * eta0 * k)
  const deltaK = vk - v0 * rhoMk
  const denom = 1 - Math.exp(-2 * nu * eta0 * k)
  const vIr = 0.5 * (((4 + 2 * epsPhi) / denom) * deltaK * deltaK - epsPhi * vk * vk)
  return Math.exp(-4 * eta0 * k) * vIr
}

export function gwUMin(epsPhi: number): number {
  const mPhi = Math.sqrt(epsPhi * (4 + epsPhi))
  return (4 + epsPhi + mPhi) / (4 + 2 * epsPhi)
}

export function gwXStarCont(eta0: number, epsPhi: number, ratio: number): number {
  return Math.log(ratio / gwUMin(epsPhi)) / (epsPhi * eta0)
}

export function findKMin(vals: readonly number[]): {
  readonly kStar: number
  readonly isInterior: boolean
  readonly vMin: number
  readonly curvature: number
} {
  let bestIdx = 0
  let bestVal = vals[0]!
  for (let i = 1; i < vals.length; i += 1) {
    if (vals[i]! < bestVal) {
      bestVal = vals[i]!
      bestIdx = i
    }
  }
  const isInterior = bestIdx > 0 && bestIdx + 1 < vals.length
  const curvature = isInterior
    ? vals[bestIdx + 1]! - 2 * vals[bestIdx]! + vals[bestIdx - 1]!
    : 0
  return { kStar: bestIdx + 1, isInterior, vMin: bestVal, curvature }
}

export interface IntegerFluxHit {
  readonly nUv: number
  readonly nIr: number
  readonly mBulkNum: number
  readonly coprime: boolean
  readonly kStarGw: number
  readonly kStarTot: number
  readonly curvatureTot: number
}

// Exhaustive integer-flux Goldberger-Wise scan using the postulated discrete quantization ansatz
// m_Phi^2 = m_bulk_num / mBulkDenom (default denominator 24) and fixed IR VEV v_k = 1.0 in
// dimensionless Planck units (v_0 = (n_UV / n_IR) * v_k).
export function runIntegerFluxScan(
  nFluxMax: number,
  mBulkMax: number,
  mBulkDenom = 24,
): {
  readonly nTotal: number
  readonly nUvGtIr: number
  readonly nCoprimeUvGtIr: number
  readonly hitsK19: IntegerFluxHit[]
} {
  const casimir = casimirWarped4dCombined(ETA_0, 30)
  let nTotal = 0
  let nUvGtIr = 0
  let nCoprimeUvGtIr = 0
  const hitsK19: IntegerFluxHit[] = []

  for (let mBulkNum = 1; mBulkNum <= mBulkMax; mBulkNum += 1) {
    const epsPhi = Math.sqrt(4 + mBulkNum / mBulkDenom) - 2
    for (let nUv = 1; nUv <= nFluxMax; nUv += 1) {
      for (let nIr = 1; nIr <= nFluxMax; nIr += 1) {
        nTotal += 1
        const ratio = nUv / nIr
        const coprime = gcdInt(nUv, nIr) === 1
        if (nUv > nIr) {
          nUvGtIr += 1
          if (coprime) nCoprimeUvGtIr += 1
        }
        const vGw = new Array<number>(30)
        const vTot = new Array<number>(30)
        for (let k = 1; k <= 30; k += 1) {
          const g = evalDiscreteGwDeltaV(k, ETA_0, epsPhi, ratio, 1.0)
          vGw[k - 1] = g
          vTot[k - 1] = g + casimir[k - 1]!
        }
        const mGw = findKMin(vGw)
        const mTot = findKMin(vTot)
        if (mTot.kStar === K_EW_CANONICAL && mTot.isInterior && mTot.curvature > 0) {
          hitsK19.push({
            nUv,
            nIr,
            mBulkNum,
            coprime,
            kStarGw: mGw.kStar,
            kStarTot: mTot.kStar,
            curvatureTot: mTot.curvature,
          })
        }
      }
    }
  }

  return { nTotal, nUvGtIr, nCoprimeUvGtIr, hitsK19 }
}
