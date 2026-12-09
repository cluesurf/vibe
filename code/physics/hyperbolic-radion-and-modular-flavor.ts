// =================================================================================================
// DISCRETE {3,4,3,4} HYPERBOLIC RADION STABILIZATION & 2T / A_4 / S_4 MODULAR FLAVOR AUDIT
// =================================================================================================
//
// Strictly deterministic (zero RNG), zero external dependencies, strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
// Independently mirrors `code/compute/physics/hyperbolic-radion-flavor-rust/` and the five
// constructive Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/HyperbolicRadionAndModularFlavor.lean`.
// =================================================================================================

export const SQRT2 = Math.SQRT2
export const SQRT3 = Math.sqrt(3)
export const PI = Math.PI
export const TWO_PI = 2 * Math.PI

export const LAMBDA_R = 3 + 2 * SQRT2
export const ETA_0 = Math.log(LAMBDA_R)
export const M_PL_RED_GEV = 2.435_323_2e18
export const K_EW_CANONICAL = 19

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

export type Vec2C = readonly [C64, C64]
export type Vec3C = readonly [C64, C64, C64]
export type Mat3C = readonly [Vec3C, Vec3C, Vec3C]

export function m3Mul(a: Mat3C, b: Mat3C): Mat3C {
  const rows: [C64, C64, C64][] = []
  for (let i = 0; i < 3; i += 1) {
    const ai = a[i]!
    const row: [C64, C64, C64] = [C_ZERO, C_ZERO, C_ZERO]
    for (let j = 0; j < 3; j += 1) {
      let s = C_ZERO
      for (let k = 0; k < 3; k += 1) {
        s = cAdd(s, cMul(ai[k]!, b[k]![j]!))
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

export function m3Det(a: Mat3C): C64 {
  const c00 = cSub(cMul(a[1][1], a[2][2]), cMul(a[1][2], a[2][1]))
  const c01 = cSub(cMul(a[1][2], a[2][0]), cMul(a[1][0], a[2][2]))
  const c02 = cSub(cMul(a[1][0], a[2][1]), cMul(a[1][1], a[2][0]))
  return cAdd(cAdd(cMul(a[0][0], c00), cMul(a[0][1], c01)), cMul(a[0][2], c02))
}

export function m3Inv(a: Mat3C): Mat3C | null {
  const c00 = cSub(cMul(a[1][1], a[2][2]), cMul(a[1][2], a[2][1]))
  const c01 = cSub(cMul(a[1][2], a[2][0]), cMul(a[1][0], a[2][2]))
  const c02 = cSub(cMul(a[1][0], a[2][1]), cMul(a[1][1], a[2][0]))
  const det = cAdd(cAdd(cMul(a[0][0], c00), cMul(a[0][1], c01)), cMul(a[0][2], c02))
  if (cAbs(det) < 1e-12) {
    return null
  }
  const c10 = cSub(cMul(a[0][2], a[2][1]), cMul(a[0][1], a[2][2]))
  const c11 = cSub(cMul(a[0][0], a[2][2]), cMul(a[0][2], a[2][0]))
  const c12 = cSub(cMul(a[0][1], a[2][0]), cMul(a[0][0], a[2][1]))
  const c20 = cSub(cMul(a[0][1], a[1][2]), cMul(a[0][2], a[1][1]))
  const c21 = cSub(cMul(a[0][2], a[1][0]), cMul(a[0][0], a[1][2]))
  const c22 = cSub(cMul(a[0][0], a[1][1]), cMul(a[0][1], a[1][0]))
  return [
    [cDiv(c00, det), cDiv(c10, det), cDiv(c20, det)],
    [cDiv(c01, det), cDiv(c11, det), cDiv(c21, det)],
    [cDiv(c02, det), cDiv(c12, det), cDiv(c22, det)],
  ]
}

export function m3CommutatorFrob(a: Mat3C, b: Mat3C): number {
  const ab = m3Mul(a, b)
  const ba = m3Mul(b, a)
  let sum = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      sum += cNormSq(cSub(ab[i]![j]!, ba[i]![j]!))
    }
  }
  return Math.sqrt(sum)
}

export function m3AddScaled(a: Mat3C, b: Mat3C, g: C64): Mat3C {
  const rows: [C64, C64, C64][] = []
  for (let i = 0; i < 3; i += 1) {
    const row: [C64, C64, C64] = [C_ZERO, C_ZERO, C_ZERO]
    for (let j = 0; j < 3; j += 1) {
      row[j] = cAdd(a[i]![j]!, cMul(g, b[i]![j]!))
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

/**
 * Exact one-sided complex Jacobi (Hestenes) SVD on 3x3 M:
 * returns ascending singular values and unitary U_L (columns diagonalize M^dag M)
 * without squaring condition numbers.
 */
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
  readonly s12Sq: number
  readonly s23Sq: number
  readonly s13Sq: number
  readonly absVus: number
  readonly absVcb: number
  readonly absVub: number
  readonly jCp: number
}

export function extractMix3(u: Mat3C): Mix3 {
  const ue2 = cNormSq(u[0][1])
  const ue3 = cNormSq(u[0][2])
  const um3 = cNormSq(u[1][2])
  const c13Sq = Math.max(1 - ue3, 1e-15)
  const s12Sq = Math.min(1, Math.max(0, ue2 / c13Sq))
  const s23Sq = Math.min(1, Math.max(0, um3 / c13Sq))
  const s13Sq = Math.min(1, Math.max(0, ue3))
  const jCp = cMul(cMul(cMul(u[0][1], u[1][2]), cConj(u[0][2])), cConj(u[1][1])).im
  return {
    s12Sq,
    s23Sq,
    s13Sq,
    absVus: Math.sqrt(ue2),
    absVcb: Math.sqrt(um3),
    absVub: Math.sqrt(ue3),
    jCp,
  }
}

// =================================================================================================
// PART 1: DISCRETE {3,4,3,4} CASIMIR + GOLDBERGER-WISE BULK-RADION POTENTIAL (k = 1..30)
// =================================================================================================

export function cuspShellCounts(kMax: number): number[] {
  const n = new Array<number>(kMax + 1).fill(0)
  n[0] = 1
  if (kMax >= 1) n[1] = 18
  if (kMax >= 2) n[2] = 330
  if (kMax >= 3) n[3] = 6034
  for (let d = 0; d + 4 <= kMax; d += 1) {
    n[d + 4] = 21 * n[d + 3]! - 51 * n[d + 2]! + 23 * n[d + 1]!
  }
  return n
}

export interface CasimirSpeciesSpec {
  readonly name: string
  readonly spin: string
  readonly nuEff: number
  readonly dof: number
  readonly fermionSign: number
}

export const CASIMIR_SPECIES: readonly CasimirSpeciesSpec[] = [
  { name: 'minimally_coupled_scalar', spin: '0', nuEff: 2.0, dof: 1.0, fermionSign: 1.0 },
  { name: 'dirac_fermion', spin: '1/2', nuEff: 0.5, dof: 4.0, fermionSign: -1.0 },
  { name: 'gauge_vector', spin: '1', nuEff: 1.0, dof: 3.0, fermionSign: 1.0 },
]

export function tridiagSlabLogDet(
  k: number,
  eta0: number,
  nuEff: number,
): {
  readonly logDet: number
  readonly analyticParityErr: number
  readonly vRenUnit: number
} {
  const b = 1 / (eta0 * eta0)
  const d = 2 * b + nuEff * nuEff
  let ell = d
  let logDet = Math.log(ell)
  for (let j = 1; j < k; j += 1) {
    ell = d - (b * b) / ell
    logDet += Math.log(ell)
  }
  const coshTheta = 1 + 0.5 * eta0 * eta0 * nuEff * nuEff
  const theta = Math.acosh(coshTheta)
  const eM2t = Math.exp(-2 * theta)
  const eM2kt = Math.exp(-2 * (k + 1) * theta)
  const logDetAnalytic =
    k * Math.log(b * Math.exp(theta)) - Math.log1p(-eM2t) + Math.log1p(-eM2kt)
  const vRenUnit = 0.5 * Math.log1p(-eM2kt)
  return {
    logDet,
    analyticParityErr: Math.abs(logDet - logDetAnalytic),
    vRenUnit,
  }
}

export function casimirWarped4d(k: number, eta0: number, spec: CasimirSpeciesSpec): number {
  const { vRenUnit } = tridiagSlabLogDet(k, eta0, spec.nuEff)
  const a4 = Math.pow(LAMBDA_R, -4 * k)
  const loopFac = 1 / (16 * PI * PI)
  const cAsymp = (-spec.fermionSign * spec.dof) / (4 * (1 + spec.nuEff * spec.nuEff))
  const vRenSigned = spec.fermionSign * spec.dof * vRenUnit
  return a4 * loopFac * (cAsymp + vRenSigned)
}

export function computeCombinedCasimir4d(eta0 = ETA_0, kMax = 30): number[] {
  const out = new Array<number>(kMax).fill(0)
  for (const spec of CASIMIR_SPECIES) {
    for (let k = 1; k <= kMax; k += 1) {
      out[k - 1] = out[k - 1]! + casimirWarped4d(k, eta0, spec)
    }
  }
  return out
}

export function solveSpdTridiagToeplitz(
  n: number,
  d: number,
  b: number,
  rhs: readonly number[],
): { readonly x: number[]; readonly maxResidual: number } {
  if (n === 0) return { x: [], maxResidual: 0 }
  const cPrime = new Array<number>(n).fill(0)
  const dPrime = new Array<number>(n).fill(0)
  cPrime[0] = -b / d
  dPrime[0] = rhs[0]! / d
  for (let i = 1; i < n; i += 1) {
    const denom = d + b * cPrime[i - 1]!
    cPrime[i] = i + 1 < n ? -b / denom : 0
    dPrime[i] = (rhs[i]! + b * dPrime[i - 1]!) / denom
  }
  const x = new Array<number>(n).fill(0)
  x[n - 1] = dPrime[n - 1]!
  for (let i = n - 2; i >= 0; i -= 1) {
    x[i] = dPrime[i]! - cPrime[i]! * x[i + 1]!
  }
  let maxRes = 0
  for (let i = 0; i < n; i += 1) {
    let lhs = d * x[i]!
    if (i > 0) lhs -= b * x[i - 1]!
    if (i + 1 < n) lhs -= b * x[i + 1]!
    const res = Math.abs(lhs - rhs[i]!)
    if (res > maxRes) maxRes = res
  }
  return { x, maxResidual: maxRes }
}

export interface GwEvalResult {
  readonly deltaVGw: number
  readonly vIrBracket: number
  readonly vUvConst: number
  readonly closedFormRelErr: number
  readonly bvpLinearResidual: number
}

export function evalDiscreteGw(
  k: number,
  eta0: number,
  epsPhi: number,
  v0: number,
  vk: number,
): GwEvalResult {
  const nu = 2 + epsPhi
  const nuEta = nu * eta0
  const cothNe = Math.cosh(nuEta) / Math.sinh(nuEta)
  const bTilde = nu / Math.sinh(nuEta)
  const a0 = nu * cothNe - 2
  const c0Tilde = nu * cothNe + 2
  const diag = 2 * nu * cothNe

  const rhoMK = Math.pow(LAMBDA_R, -epsPhi * k)
  const deltaK = vk - v0 * rhoMK

  let psiFull: number[]
  let bvpRes = 0
  if (k <= 1) {
    psiFull = [0, deltaK]
  } else {
    const nInt = k - 1
    const rhs = new Array<number>(nInt).fill(0)
    rhs[nInt - 1] = bTilde * deltaK
    const solved = solveSpdTridiagToeplitz(nInt, diag, bTilde, rhs)
    bvpRes = solved.maxResidual
    psiFull = [0, ...solved.x, deltaK]
  }

  let eHat = 0
  for (let z = 0; z < k; z += 1) {
    const p0 = psiFull[z]!
    const p1 = psiFull[z + 1]!
    eHat += 0.5 * (a0 * p0 * p0 - 2 * bTilde * p0 * p1 + c0Tilde * p1 * p1)
  }

  const vIrBracket = eHat + 0.5 * epsPhi * deltaK * deltaK - 0.5 * epsPhi * vk * vk
  const rK = Math.pow(LAMBDA_R, -4 * k)
  const deltaVGw = rK * vIrBracket
  const vUvConst = 0.5 * epsPhi * v0 * v0

  const denom = 1 - Math.exp(-2 * nu * eta0 * k)
  const vIrExact = 0.5 * (((4 + 2 * epsPhi) / denom) * deltaK * deltaK - epsPhi * vk * vk)
  const scale = Math.max(Math.abs(vIrExact), 1e-30)
  const closedFormRelErr = Math.abs(vIrBracket - vIrExact) / scale

  return {
    deltaVGw,
    vIrBracket,
    vUvConst,
    closedFormRelErr,
    bvpLinearResidual: bvpRes,
  }
}

export function evalSubshellFvGwBracket(
  k: number,
  eta0: number,
  epsPhi: number,
  v0: number,
  vk: number,
  mSub: number,
): number {
  const h = eta0 / mSub
  const mSq = epsPhi * (4 + epsPhi)
  const nTotal = k * mSub
  const rStep = Math.exp(-4 * h)
  const bSub = 1 / (h * h)
  const dSub = (Math.sqrt(rStep) + 1 / Math.sqrt(rStep)) * bSub + mSq
  const sumRoots = dSub / bSub / Math.sqrt(rStep)
  const prodRoots = 1 / rStep
  const disc = Math.sqrt(Math.max(0, sumRoots * sumRoots - 4 * prodRoots))
  const rhoSubM = 0.5 * (sumRoots - disc)
  const rhoSubP = 0.5 * (sumRoots + disc)
  const c0Eff = Math.sqrt(rStep) / h
  const rhoK = Math.pow(rhoSubM, nTotal)
  const ratioK = Math.pow(rhoSubM / rhoSubP, nTotal)
  const deltaK = vk - v0 * rhoK
  return (
    0.5 *
    c0Eff *
    (((rhoSubP - rhoSubM) / (1 - ratioK)) * deltaK * deltaK -
      (1 - rhoSubM + (0.5 * h * h * mSq) / Math.sqrt(rStep)) * vk * vk)
  )
}

export function gwUMin(epsPhi: number): number {
  const mPhi = Math.sqrt(epsPhi * (4 + epsPhi))
  return (4 + epsPhi + mPhi) / (4 + 2 * epsPhi)
}

export function gwXStarContinuous(eta0: number, epsPhi: number, ratioV0Vk: number): number {
  return Math.log(ratioV0Vk / gwUMin(epsPhi)) / (epsPhi * eta0)
}

export function gwNaturalnessSensitivities(
  eta0: number,
  epsPhi: number,
  ratioV0Vk: number,
): { readonly sensEps: number; readonly sensRatio: number } {
  const x0 = gwXStarContinuous(eta0, epsPhi, ratioV0Vk)
  const sensRatio = Math.abs(1 / Math.log(ratioV0Vk / gwUMin(epsPhi)))
  const deps = 1e-6 * epsPhi
  const dxDeps =
    (gwXStarContinuous(eta0, epsPhi + deps, ratioV0Vk) -
      gwXStarContinuous(eta0, epsPhi - deps, ratioV0Vk)) /
    (2 * deps)
  const sensEps = Math.abs((epsPhi * dxDeps) / x0)
  return { sensEps, sensRatio }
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

export function findK19BracketForFixedEps(
  eta0: number,
  epsPhi: number,
): { readonly lo: number; readonly hi: number } {
  const vk = 1.0
  const uMin = gwUMin(epsPhi)
  const r18 = uMin * Math.exp(18 * epsPhi * eta0)
  const r19 = uMin * Math.exp(19 * epsPhi * eta0)
  const r20 = uMin * Math.exp(20 * epsPhi * eta0)
  let lo = r18
  let hi = r19
  for (let i = 0; i < 80; i += 1) {
    const mid = 0.5 * (lo + hi)
    const d18 = evalDiscreteGw(18, eta0, epsPhi, mid, vk).deltaVGw
    const d19 = evalDiscreteGw(19, eta0, epsPhi, mid, vk).deltaVGw
    if (d19 < d18) hi = mid
    else lo = mid
  }
  const rLo = 0.5 * (lo + hi)
  let lo2 = r19
  let hi2 = r20
  for (let i = 0; i < 80; i += 1) {
    const mid = 0.5 * (lo2 + hi2)
    const d19 = evalDiscreteGw(19, eta0, epsPhi, mid, vk).deltaVGw
    const d20 = evalDiscreteGw(20, eta0, epsPhi, mid, vk).deltaVGw
    if (d20 < d19) hi2 = mid
    else lo2 = mid
  }
  return { lo: rLo, hi: 0.5 * (lo2 + hi2) }
}

export function findK19BracketForFixedRatio(
  eta0: number,
  ratio: number,
): { readonly lo: number; readonly hi: number } {
  const vk = 1.0
  const solveEps = (targetX: number): number => {
    let a = 1e-4
    let b = 0.8
    for (let i = 0; i < 80; i += 1) {
      const m = 0.5 * (a + b)
      if (gwXStarContinuous(eta0, m, ratio) > targetX) a = m
      else b = m
    }
    return 0.5 * (a + b)
  }
  const e20 = solveEps(20)
  const e19 = solveEps(19)
  const e18 = solveEps(18)
  let lo = e20
  let hi = e19
  for (let i = 0; i < 80; i += 1) {
    const mid = 0.5 * (lo + hi)
    const d19 = evalDiscreteGw(19, eta0, mid, ratio, vk).deltaVGw
    const d20 = evalDiscreteGw(20, eta0, mid, ratio, vk).deltaVGw
    if (d19 < d20) hi = mid
    else lo = mid
  }
  const epsLo = 0.5 * (lo + hi)
  let lo2 = e19
  let hi2 = e18
  for (let i = 0; i < 80; i += 1) {
    const mid = 0.5 * (lo2 + hi2)
    const d18 = evalDiscreteGw(18, eta0, mid, ratio, vk).deltaVGw
    const d19 = evalDiscreteGw(19, eta0, mid, ratio, vk).deltaVGw
    if (d19 < d18) lo2 = mid
    else hi2 = mid
  }
  return { lo: epsLo, hi: 0.5 * (lo2 + hi2) }
}

// =================================================================================================
// PART 2: EXACT 2T / A_4 / S_4 MODULAR FORMS & FIXED-POINT TEXTURE AUDIT
// =================================================================================================

function cPowNat(base: C64, exp: number): C64 {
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
  for (let n = 1; n <= 200; n += 1) {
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

export function modular2tY1Doublet(tau: C64): Vec2C {
  const eTau = dedekindEta(tau)
  const eT3 = dedekindEta(cScale(tau, 1 / 3))
  const e3T = dedekindEta(cScale(tau, 3))
  const eT3Cubed = cMul(cMul(eT3, eT3), eT3)
  const e3TCubed = cMul(cMul(e3T, e3T), e3T)
  const e1 = cDiv(e3TCubed, eTau)
  const e0 = cAdd(cDiv(eT3Cubed, eTau), cScale(e1, 3))
  return [e0, cScale(e1, 3 * SQRT2)]
}

export function modularA4Y4(y: Vec3C): {
  readonly y3: Vec3C
  readonly y1: C64
  readonly y1p: C64
  readonly y1pp: C64
} {
  return {
    y3: [
      cSub(cMul(y[0], y[0]), cMul(y[1], y[2])),
      cSub(cMul(y[2], y[2]), cMul(y[0], y[1])),
      cSub(cMul(y[1], y[1]), cMul(y[0], y[2])),
    ],
    y1: cAdd(cMul(y[0], y[0]), cScale(cMul(y[1], y[2]), 2)),
    y1p: cAdd(cMul(y[2], y[2]), cScale(cMul(y[0], y[1]), 2)),
    y1pp: cAdd(cMul(y[1], y[1]), cScale(cMul(y[0], y[2]), 2)),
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

export function rho2tS(v: Vec2C): Vec2C {
  const c = c64(0, -1 / SQRT3)
  return [cMul(c, cAdd(v[0], cScale(v[1], SQRT2))), cMul(c, cSub(cScale(v[0], SQRT2), v[1]))]
}

export function rho2tT(v: Vec2C): Vec2C {
  return [v[0], cMul(OMEGA, v[1])]
}

export function rhoS4DoubletS(v: Vec2C): Vec2C {
  return [
    cSub(cScale(v[0], -0.5), cScale(v[1], 0.5 * SQRT3)),
    cAdd(cScale(v[0], -0.5 * SQRT3), cScale(v[1], 0.5)),
  ]
}

export function rhoS4DoubletT(v: Vec2C): Vec2C {
  return [v[0], cNeg(v[1])]
}

export function rhoS4TripletS(v: Vec3C): Vec3C {
  const s2 = 1 / SQRT2
  return [
    cScale(cAdd(v[1], v[2]), -s2),
    cAdd(cSub(cScale(v[0], -s2), cScale(v[1], 0.5)), cScale(v[2], 0.5)),
    cSub(cAdd(cScale(v[0], -s2), cScale(v[1], 0.5)), cScale(v[2], 0.5)),
  ]
}

export function rhoS4TripletT(v: Vec3C): Vec3C {
  return [v[0], cMul(C_I, v[1]), cMul(cNeg(C_I), v[2])]
}

export function mobiusS(tau: C64): C64 {
  return cDiv(c64(-1, 0), tau)
}

export function mobiusT(tau: C64): C64 {
  return cAdd(tau, C_ONE)
}

export function vec3MaxErr(a: Vec3C, b: Vec3C): number {
  return Math.max(cAbs(cSub(a[0], b[0])), cAbs(cSub(a[1], b[1])), cAbs(cSub(a[2], b[2])))
}

export function vec2MaxErr(a: Vec2C, b: Vec2C): number {
  return Math.max(cAbs(cSub(a[0], b[0])), cAbs(cSub(a[1], b[1])))
}

export function a4DiagCirc(alphas: readonly [number, number, number], y: Vec3C): Mat3C {
  return [
    [cScale(y[0], alphas[0]), cScale(y[2], alphas[0]), cScale(y[1], alphas[0])],
    [cScale(y[1], alphas[1]), cScale(y[0], alphas[1]), cScale(y[2], alphas[1])],
    [cScale(y[2], alphas[2]), cScale(y[1], alphas[2]), cScale(y[0], alphas[2])],
  ]
}

export function a4NuWeinbergMat(y: Vec3C): Mat3C {
  return [
    [cScale(y[0], 2), cNeg(y[2]), cNeg(y[1])],
    [cNeg(y[2]), cScale(y[1], 2), cNeg(y[0])],
    [cNeg(y[1]), cNeg(y[0]), cScale(y[2], 2)],
  ]
}

export function a4AntisymTripletMat(y: Vec3C): Mat3C {
  return [
    [C_ZERO, y[2], cNeg(y[1])],
    [cNeg(y[2]), C_ZERO, y[0]],
    [y[1], cNeg(y[0]), C_ZERO],
  ]
}

export interface LiveModularCovAudit {
  readonly etaSErr: number
  readonly etaTErr: number
  readonly y2SErr: number
  readonly y2TErr: number
  readonly y2AlgRelErr: number
  readonly y1_2tSErr: number
  readonly y1_2tTErr: number
  readonly veroneseErr: number
  readonly y4_3SErr: number
  readonly y4_3TErr: number
  readonly y6_3_1SErr: number
  readonly y6_3_2SErr: number
  readonly s4_2SErr: number
  readonly s4_2TErr: number
  readonly s4_3pSErr: number
  readonly s4_3pTErr: number
  readonly y2: Vec3C
  readonly y4_1Abs: number
  readonly y6_1Abs: number
}

export function auditModularPoint(tau: C64): LiveModularCovAudit {
  const sTau = mobiusS(tau)
  const tTau = mobiusT(tau)
  const etaTau = dedekindEta(tau)
  const etaS = dedekindEta(sTau)
  const etaT = dedekindEta(tTau)
  const etaSErr = cAbs(cSub(etaS, cMul(cSqrtPrincipal(cMul(cNeg(C_I), tau)), etaTau)))
  const etaTErr = cAbs(cSub(etaT, cMul(cExp({ re: 0, im: PI / 12 }), etaTau)))

  const y = modularA4Y2(tau)
  const yS = modularA4Y2(sTau)
  const yT = modularA4Y2(tTau)
  const tau2 = cMul(tau, tau)
  const rsY = rhoA4S(y)
  const y2SErr = vec3MaxErr(yS, [cMul(tau2, rsY[0]), cMul(tau2, rsY[1]), cMul(tau2, rsY[2])])
  const y2TErr = vec3MaxErr(yT, rhoA4T(y))
  const y2AlgRelErr = cAbs(cAdd(cMul(y[1], y[1]), cScale(cMul(y[0], y[2]), 2)))

  const u = modular2tY1Doublet(tau)
  const uS = modular2tY1Doublet(sTau)
  const uT = modular2tY1Doublet(tTau)
  const r2sU = rho2tS(u)
  const y1_2tSErr = vec2MaxErr(uS, [cMul(tau, r2sU[0]), cMul(tau, r2sU[1])])
  const y1_2tTErr = vec2MaxErr(uT, rho2tT(u))
  const veronese: Vec3C = [
    cMul(u[0], u[0]),
    cScale(cMul(u[0], u[1]), -SQRT2),
    cNeg(cMul(u[1], u[1])),
  ]
  const veroneseErr = vec3MaxErr(veronese, y)

  const y4 = modularA4Y4(y)
  const y4S = modularA4Y4(yS)
  const y4T = modularA4Y4(yT)
  const tau4 = cMul(tau2, tau2)
  const rsY4 = rhoA4S(y4.y3)
  const y4_3SErr = vec3MaxErr(y4S.y3, [
    cMul(tau4, rsY4[0]),
    cMul(tau4, rsY4[1]),
    cMul(tau4, rsY4[2]),
  ])
  const y4_3TErr = vec3MaxErr(y4T.y3, rhoA4T(y4.y3))

  const y6 = modularA4Y6(y)
  const y6S = modularA4Y6(yS)
  const tau6 = cMul(tau4, tau2)
  const rs61 = rhoA4S(y6.y3_1)
  const rs62 = rhoA4S(y6.y3_2)
  const y6_3_1SErr = vec3MaxErr(y6S.y3_1, [
    cMul(tau6, rs61[0]),
    cMul(tau6, rs61[1]),
    cMul(tau6, rs61[2]),
  ])
  const y6_3_2SErr = vec3MaxErr(y6S.y3_2, [
    cMul(tau6, rs62[0]),
    cMul(tau6, rs62[1]),
    cMul(tau6, rs62[2]),
  ])

  const s4 = modularS4Y2(tau)
  const s4S = modularS4Y2(sTau)
  const s4T = modularS4Y2(tTau)
  const rs42 = rhoS4DoubletS(s4.doublet)
  const rs43 = rhoS4TripletS(s4.triplet)
  const s4_2SErr = vec2MaxErr(s4S.doublet, [cMul(tau2, rs42[0]), cMul(tau2, rs42[1])])
  const s4_2TErr = vec2MaxErr(s4T.doublet, rhoS4DoubletT(s4.doublet))
  const s4_3pSErr = vec3MaxErr(s4S.triplet, [
    cMul(tau2, rs43[0]),
    cMul(tau2, rs43[1]),
    cMul(tau2, rs43[2]),
  ])
  const s4_3pTErr = vec3MaxErr(s4T.triplet, rhoS4TripletT(s4.triplet))

  return {
    etaSErr,
    etaTErr,
    y2SErr,
    y2TErr,
    y2AlgRelErr,
    y1_2tSErr,
    y1_2tTErr,
    veroneseErr,
    y4_3SErr,
    y4_3TErr,
    y6_3_1SErr,
    y6_3_2SErr,
    s4_2SErr,
    s4_2TErr,
    s4_3pSErr,
    s4_3pTErr,
    y2: y,
    y4_1Abs: cAbs(y4.y1),
    y6_1Abs: cAbs(y6.y1),
  }
}

export interface LiveTextureMetrics {
  readonly meDetAbs: number
  readonly meMinOverMax: number
  readonly mnuNorm: readonly [number, number, number]
  readonly rNu: number
  readonly commFrob: number
  readonly mix: Mix3
}

export function evalL1WeinbergAt(tau: C64): LiveTextureMetrics {
  const y = modularA4Y2(tau)
  const me = a4DiagCirc([0.0003, 0.06, 1.0], y)
  const mnu = a4NuWeinbergMat(y)
  const eSvd = leftSvdMasses(me)
  const nuSvd = leftSvdMasses(mnu)
  const he = m3Mul(m3Dag(me), me)
  const hnu = m3Mul(m3Dag(mnu), mnu)
  const commFrob = m3CommutatorFrob(he, hnu)
  const mix = extractMix3(m3Mul(m3Dag(eSvd.uLeft), nuSvd.uLeft))
  const nuMax = Math.max(nuSvd.masses[2], 1e-30)
  const dm21 = nuSvd.masses[1] * nuSvd.masses[1] - nuSvd.masses[0] * nuSvd.masses[0]
  const dm31 = Math.max(nuSvd.masses[2] * nuSvd.masses[2] - nuSvd.masses[0] * nuSvd.masses[0], 1e-30)
  return {
    meDetAbs: cAbs(m3Det(me)),
    meMinOverMax: eSvd.masses[0] / Math.max(eSvd.masses[2], 1e-30),
    mnuNorm: [nuSvd.masses[0] / nuMax, nuSvd.masses[1] / nuMax, nuSvd.masses[2] / nuMax],
    rNu: dm21 / dm31,
    commFrob,
    mix,
  }
}

export function evalQuarkCkmAt(tau: C64, includeW4Overparam = false): LiveTextureMetrics {
  const y2 = modularA4Y2(tau)
  const y4 = modularA4Y4(y2).y3
  let mu = a4DiagCirc([0.000013, 0.0074, 1.0], y2)
  let md = a4DiagCirc([0.0011, 0.022, 1.0], y2)
  if (includeW4Overparam) {
    mu = m3AddScaled(mu, a4DiagCirc([0.00002, 0.011, 0.8], y4), c64(0.4, 0.25))
    md = m3AddScaled(md, a4DiagCirc([0.0015, 0.03, 0.9], y4), c64(-0.35, 0.3))
  }
  const uSvd = leftSvdMasses(mu)
  const dSvd = leftSvdMasses(md)
  const hu = m3Mul(m3Dag(mu), mu)
  const hd = m3Mul(m3Dag(md), md)
  const commFrob = m3CommutatorFrob(hu, hd)
  const mix = extractMix3(m3Mul(m3Dag(uSvd.uLeft), dSvd.uLeft))
  const uMax = Math.max(uSvd.masses[2], 1e-30)
  return {
    meDetAbs: cAbs(m3Det(mu)),
    meMinOverMax: uSvd.masses[0] / uMax,
    mnuNorm: [uSvd.masses[0] / uMax, uSvd.masses[1] / uMax, 1.0],
    rNu: 0,
    commFrob,
    mix,
  }
}

export function evalKahlerAmbiguityShift(
  tau: C64,
  cK: number,
): { readonly deltaS12Sq: number; readonly deltaS23Sq: number; readonly deltaS13Sq: number } {
  const y = modularA4Y2(tau)
  const me = a4DiagCirc([0.0003, 0.06, 1.0], y)
  const mnu = a4NuWeinbergMat(y)
  const e0 = leftSvdMasses(me)
  const nu0 = leftSvdMasses(mnu)
  const mix0 = extractMix3(m3Mul(m3Dag(e0.uLeft), nu0.uLeft))

  const invSqrtZ: readonly [number, number, number] = [
    1 / Math.sqrt(1 + cK * cNormSq(y[0])),
    1 / Math.sqrt(1 + cK * cNormSq(y[1])),
    1 / Math.sqrt(1 + cK * cNormSq(y[2])),
  ]
  const scaleCols = (mat: Mat3C, colFactor: readonly [number, number, number]): Mat3C => [
    [
      cScale(mat[0][0], colFactor[0]),
      cScale(mat[0][1], colFactor[1]),
      cScale(mat[0][2], colFactor[2]),
    ],
    [
      cScale(mat[1][0], colFactor[0]),
      cScale(mat[1][1], colFactor[1]),
      cScale(mat[1][2], colFactor[2]),
    ],
    [
      cScale(mat[2][0], colFactor[0]),
      cScale(mat[2][1], colFactor[1]),
      cScale(mat[2][2], colFactor[2]),
    ],
  ]
  const scaleBoth = (mat: Mat3C, f: readonly [number, number, number]): Mat3C => [
    [
      cScale(mat[0][0], f[0] * f[0]),
      cScale(mat[0][1], f[0] * f[1]),
      cScale(mat[0][2], f[0] * f[2]),
    ],
    [
      cScale(mat[1][0], f[1] * f[0]),
      cScale(mat[1][1], f[1] * f[1]),
      cScale(mat[1][2], f[1] * f[2]),
    ],
    [
      cScale(mat[2][0], f[2] * f[0]),
      cScale(mat[2][1], f[2] * f[1]),
      cScale(mat[2][2], f[2] * f[2]),
    ],
  ]

  const e1 = leftSvdMasses(scaleCols(me, invSqrtZ))
  const nu1 = leftSvdMasses(scaleBoth(mnu, invSqrtZ))
  const mix1 = extractMix3(m3Mul(m3Dag(e1.uLeft), nu1.uLeft))
  return {
    deltaS12Sq: Math.abs(mix1.s12Sq - mix0.s12Sq),
    deltaS23Sq: Math.abs(mix1.s23Sq - mix0.s23Sq),
    deltaS13Sq: Math.abs(mix1.s13Sq - mix0.s13Sq),
  }
}
